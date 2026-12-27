package com.example.commerce;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import org.junit.jupiter.api.Test;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import com.example.commerce.config.KindNestUserDetails;
import com.example.commerce.dto.LoginRequest;
import com.example.commerce.dto.LoginResponse;
import com.example.commerce.enums.LoginRole;
import com.example.commerce.repository.DonorRepository;
import com.example.commerce.repository.OrphanageRegistrationRepository;
import com.example.commerce.security.JwtService;
import com.example.commerce.security.KindNestUserDetailsService;
import com.example.commerce.service.AuthenticationService;

class AdminLoginTest {

    @Test
    void successfulAdminLoginReturnsAccessAndRefreshTokens() {
        BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();
        KindNestUserDetailsService userDetailsService =
                new KindNestUserDetailsService(
                        mock(DonorRepository.class),
                        mock(OrphanageRegistrationRepository.class),
                        passwordEncoder,
                        "admin@kindnest.com",
                        "Admin@123",
                        true
                );
        KindNestUserDetails admin = (KindNestUserDetails)
                userDetailsService.loadUserByUsername(
                        "ADMIN:ADMIN@KINDNEST.COM"
                );
        org.junit.jupiter.api.Assertions.assertTrue(
                passwordEncoder.matches("Admin@123", admin.getPassword())
        );

        AuthenticationManager authenticationManager =
                mock(AuthenticationManager.class);
        Authentication authentication = mock(Authentication.class);
        when(authenticationManager.authenticate(any(
                UsernamePasswordAuthenticationToken.class
        ))).thenReturn(authentication);
        when(authentication.getPrincipal()).thenReturn(admin);

        JwtService jwtService = new JwtService(
                "A sufficiently long test-only secret for signing JWTs",
                3_600_000,
                86_400_000
        );
        AuthenticationService authenticationService =
                new AuthenticationService(
                        authenticationManager,
                        jwtService,
                        3_600_000,
                        86_400_000
                );
        LoginRequest request = new LoginRequest();
        request.setEmail(" ADMIN@KINDNEST.COM ");
        request.setPassword("Admin@123");

        LoginResponse response = authenticationService.login(
                request,
                LoginRole.ADMIN
        );

        assertNotNull(response.getAccessToken());
        assertNotNull(response.getRefreshToken());
        assertEquals("1", response.getUserId());
        assertEquals(LoginRole.ADMIN, response.getRole());
        assertEquals(
                "ACCESS",
                jwtService.extractAllClaims(response.getAccessToken())
                        .get("tokenType", String.class)
        );
        assertEquals(
                "REFRESH",
                jwtService.extractAllClaims(response.getRefreshToken())
                        .get("tokenType", String.class)
        );
        assertEquals(
                "ADMIN",
                jwtService.extractAllClaims(response.getAccessToken())
                        .get("role", String.class)
        );
    }

    @Test
    void inactiveAdminIsDisabled() {
        KindNestUserDetailsService userDetailsService =
                new KindNestUserDetailsService(
                        mock(DonorRepository.class),
                        mock(OrphanageRegistrationRepository.class),
                        new BCryptPasswordEncoder(),
                        "admin@kindnest.com",
                        "Admin@123",
                        false
                );

        KindNestUserDetails admin = (KindNestUserDetails)
                userDetailsService.loadUserByUsername(
                        "ADMIN:admin@kindnest.com"
                );

        assertFalse(admin.isEnabled());
        JwtService jwtService = new JwtService(
                "A sufficiently long test-only secret for signing JWTs",
                3_600_000,
                86_400_000
        );
        String accessToken = jwtService.generateAccessToken(
                admin,
                admin.getUserId().toString(),
                LoginRole.ADMIN
        );

        assertFalse(jwtService.isTokenValid(accessToken, admin));
    }
}
