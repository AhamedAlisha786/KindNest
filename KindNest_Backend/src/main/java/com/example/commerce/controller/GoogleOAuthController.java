package com.example.commerce.controller;

import java.net.URI;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.util.UriComponentsBuilder;

import com.example.commerce.dto.LoginResponse;
import com.example.commerce.service.GoogleOAuthService;

@RestController
@RequestMapping("/api/auth/google")
public class GoogleOAuthController {

    private final GoogleOAuthService googleOAuthService;
    private final String frontendRedirectUrl;

    public GoogleOAuthController(
            GoogleOAuthService googleOAuthService,
            @Value("${kindnest.frontend.oauth-redirect-url:http://localhost:5173/oauth/callback}")
            String frontendRedirectUrl) {
        this.googleOAuthService = googleOAuthService;
        this.frontendRedirectUrl = frontendRedirectUrl;
    }

    @GetMapping("/login")
    public ResponseEntity<Void> redirectToGoogle(
            @RequestParam(required = false) String role) {
        String authUrl = googleOAuthService.buildAuthorizationUrl(role);
        return ResponseEntity.status(HttpStatus.FOUND)
                .location(URI.create(authUrl))
                .build();
    }

    @GetMapping("/callback")
    public ResponseEntity<?> handleGoogleCallback(
            @RequestParam(required = false) String code,
            @RequestParam(required = false) String state,
            @RequestParam(required = false) String error,
            @RequestParam(required = false) String mode) {

        if (error != null && !error.isBlank()) {
            if ("json".equalsIgnoreCase(mode)) {
                return ResponseEntity.badRequest().body(error);
            }
            return redirectWithError(error);
        }

        try {
            LoginResponse loginResponse = googleOAuthService.authenticateWithCode(code, state);
            if ("json".equalsIgnoreCase(mode)) {
                return ResponseEntity.ok(loginResponse);
            }

            String targetUrl = UriComponentsBuilder.fromUriString(frontendRedirectUrl)
                    .queryParam("accessToken", loginResponse.getAccessToken())
                    .queryParam("refreshToken", loginResponse.getRefreshToken())
                    .queryParam("userId", loginResponse.getUserId())
                    .queryParam("role", loginResponse.getRole())
                    .queryParam("accessTokenExpiration", loginResponse.getAccessTokenExpiration())
                    .queryParam("refreshTokenExpiration", loginResponse.getRefreshTokenExpiration())
                    .build()
                    .toUriString();

            return ResponseEntity.status(HttpStatus.FOUND)
                    .location(URI.create(targetUrl))
                    .build();
        } catch (Exception ex) {
            if ("json".equalsIgnoreCase(mode)) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(ex.getMessage());
            }
            return redirectWithError(ex.getMessage());
        }
    }

    @PostMapping("/exchange")
    public ResponseEntity<LoginResponse> exchangeCode(
            @RequestParam String code,
            @RequestParam(required = false) String role) {
        return ResponseEntity.ok(googleOAuthService.authenticateWithCode(code, role));
    }

    private ResponseEntity<Void> redirectWithError(String message) {
        String targetUrl = UriComponentsBuilder.fromUriString(frontendRedirectUrl)
                .queryParam("error", message != null ? message : "Google authentication failed")
                .build()
                .encode()
                .toUriString();
        return ResponseEntity.status(HttpStatus.FOUND)
                .location(URI.create(targetUrl))
                .build();
    }
}
