package com.example.commerce.service;

import java.util.Locale;
import java.util.Map;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

import com.example.commerce.config.KindNestUserDetails;
import com.example.commerce.dto.LoginResponse;
import com.example.commerce.entity.Donor;
import com.example.commerce.entity.OrphanageRegistration;
import com.example.commerce.enums.LoginRole;
import com.example.commerce.enums.RegistrationStatus;
import com.example.commerce.repository.DonorRepository;
import com.example.commerce.repository.OrphanageRegistrationRepository;
import com.example.commerce.security.JwtService;

@Service
public class GoogleOAuthService {

    private static final String GOOGLE_AUTH_URI = "https://accounts.google.com/o/oauth2/v2/auth";
    private static final String GOOGLE_TOKEN_URI = "https://oauth2.googleapis.com/token";
    private static final String GOOGLE_USERINFO_URI = "https://www.googleapis.com/oauth2/v3/userinfo";

    private final DonorRepository donorRepository;
    private final OrphanageRegistrationRepository orphanageRegistrationRepository;
    private final JwtService jwtService;
    private final RestTemplate restTemplate;

    private final String clientId;
    private final String clientSecret;
    private final String redirectUri;
    private final long accessTokenExpiration;
    private final long refreshTokenExpiration;

    public GoogleOAuthService(
            DonorRepository donorRepository,
            OrphanageRegistrationRepository orphanageRegistrationRepository,
            JwtService jwtService,
            @Value("${google.oauth.client-id:}") String clientId,
            @Value("${google.oauth.client-secret:}") String clientSecret,
            @Value("${google.oauth.redirect-uri:http://localhost:8080/api/auth/google/callback}") String redirectUri,
            @Value("${jwt.expiration}") long accessTokenExpiration,
            @Value("${jwt.refresh-expiration}") long refreshTokenExpiration) {
        this.donorRepository = donorRepository;
        this.orphanageRegistrationRepository = orphanageRegistrationRepository;
        this.jwtService = jwtService;
        this.restTemplate = new RestTemplate();
        this.clientId = clientId;
        this.clientSecret = clientSecret;
        this.redirectUri = redirectUri;
        this.accessTokenExpiration = accessTokenExpiration;
        this.refreshTokenExpiration = refreshTokenExpiration;
    }

    public String buildAuthorizationUrl(String roleHint) {
        ensureConfigured();

        UriComponentsBuilder builder = UriComponentsBuilder.fromUriString(GOOGLE_AUTH_URI)
                .queryParam("client_id", clientId)
                .queryParam("redirect_uri", redirectUri)
                .queryParam("response_type", "code")
                .queryParam("scope", "openid email profile")
                .queryParam("access_type", "offline")
                .queryParam("prompt", "select_account");

        if (roleHint != null && !roleHint.isBlank()) {
            builder.queryParam(
                    "state",
                    roleHint.trim().toUpperCase(Locale.ROOT));
        }

        return builder.build().encode().toUriString();
    }

    public LoginResponse authenticateWithCode(String code, String roleHint) {
        ensureConfigured();
        if (code == null || code.isBlank()) {
            throw new IllegalArgumentException("Authorization code is required.");
        }

        String googleAccessToken = exchangeCodeForAccessToken(code);
        String email = fetchVerifiedEmail(googleAccessToken);

        LoginRole requestedRole = parseRoleHint(roleHint);
        KindNestUserDetails userDetails = resolveAccount(email, requestedRole);

        String accessToken = jwtService.generateAccessToken(
                userDetails,
                userDetails.getUserId(),
                userDetails.getRole());
        String refreshToken = jwtService.generateRefreshToken(
                userDetails,
                userDetails.getUserId(),
                userDetails.getRole());

        return new LoginResponse(
                userDetails.getUserId(),
                userDetails.getRole(),
                accessToken,
                refreshToken,
                accessTokenExpiration,
                refreshTokenExpiration);
    }

    private String exchangeCodeForAccessToken(String code) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_FORM_URLENCODED);

        MultiValueMap<String, String> form = new LinkedMultiValueMap<>();
        form.add("code", code);
        form.add("client_id", clientId);
        form.add("client_secret", clientSecret);
        form.add("redirect_uri", redirectUri);
        form.add("grant_type", "authorization_code");

        HttpEntity<MultiValueMap<String, String>> entity = new HttpEntity<>(form, headers);
        ResponseEntity<Map<String, Object>> response = restTemplate.exchange(
                GOOGLE_TOKEN_URI,
                HttpMethod.POST,
                entity,
                new ParameterizedTypeReference<>() {
                });

        Map<String, Object> body = response.getBody();
        if (body == null || body.get("access_token") == null) {
            throw new IllegalStateException("Failed to obtain access token from Google.");
        }
        return body.get("access_token").toString();
    }

    private String fetchVerifiedEmail(String googleAccessToken) {
        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(googleAccessToken);

        ResponseEntity<Map<String, Object>> response = restTemplate.exchange(
                GOOGLE_USERINFO_URI,
                HttpMethod.GET,
                new HttpEntity<>(headers),
                new ParameterizedTypeReference<>() {
                });

        Map<String, Object> profile = response.getBody();
        if (profile == null || profile.get("email") == null) {
            throw new IllegalStateException("Google account email could not be retrieved.");
        }
        Object verified = profile.get("email_verified");
        if (verified instanceof Boolean isVerified && !isVerified) {
            throw new IllegalArgumentException("Google email is not verified.");
        }

        return profile.get("email").toString().trim().toLowerCase(Locale.ROOT);
    }

    private KindNestUserDetails resolveAccount(String email, LoginRole requestedRole) {
        if (requestedRole == LoginRole.DONOR) {
            return findDonor(email)
                    .orElseThrow(() -> new IllegalArgumentException(
                            "No registered Donor account found for " + email));
        }
        if (requestedRole == LoginRole.ORPHANAGE) {
            return findOrphanage(email)
                    .orElseThrow(() -> new IllegalArgumentException(
                            "No registered Orphanage account found for " + email));
        }

        return findDonor(email)
                .or(() -> findOrphanage(email))
                .orElseThrow(() -> new IllegalArgumentException(
                        "No registered Donor or Orphanage account found for " + email));
    }

    private Optional<KindNestUserDetails> findDonor(String email) {
        return donorRepository.findByEmailIgnoreCase(email)
                .map(donor -> new KindNestUserDetails(
                        donor.getId(),
                        donor.getEmail(),
                        donor.getPasswordHash(),
                        LoginRole.DONOR));
    }

    private Optional<KindNestUserDetails> findOrphanage(String email) {
        OrphanageRegistration registration = orphanageRegistrationRepository.findByOfficialWorkEmailIgnoreCase(email);
        if (registration == null) {
            return Optional.empty();
        }
        if (registration.getStatus() != RegistrationStatus.APPROVED) {
            throw new IllegalStateException(
                    "Orphanage account is not approved yet (status: " + registration.getStatus() + ").");
        }
        return Optional.of(new KindNestUserDetails(
                registration.getId(),
                registration.getOfficialWorkEmail(),
                registration.getPasswordHash(),
                LoginRole.ORPHANAGE));
    }

    private LoginRole parseRoleHint(String roleHint) {
        if (roleHint == null || roleHint.isBlank()) {
            return null;
        }
        try {
            LoginRole role = LoginRole.valueOf(roleHint.trim().toUpperCase(Locale.ROOT));
            if (role == LoginRole.DONOR || role == LoginRole.ORPHANAGE) {
                return role;
            }
            return null;
        } catch (IllegalArgumentException ex) {
            return null;
        }
    }

    private void ensureConfigured() {
        if (clientId == null || clientId.isBlank() || clientSecret == null || clientSecret.isBlank()) {
            throw new IllegalStateException(
                    "Google OAuth credentials are missing. Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET.");
        }
    }
}
