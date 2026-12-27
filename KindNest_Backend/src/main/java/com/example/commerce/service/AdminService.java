package com.example.commerce.service;

import java.util.Locale;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

import com.example.commerce.config.KindNestUserDetails;
import com.example.commerce.dto.LoginRequest;
import com.example.commerce.dto.LoginResponse;
import com.example.commerce.enums.LoginRole;
import com.example.commerce.security.JwtService;

@Service
public class AdminService {

    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final long accessTokenExpiration;
    private final long refreshTokenExpiration;

    public AdminService(
            AuthenticationManager authenticationManager,
            JwtService jwtService,
            @Value("${jwt.expiration}") long accessTokenExpiration,
            @Value("${jwt.refresh-expiration}") long refreshTokenExpiration
    ) {
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.accessTokenExpiration = accessTokenExpiration;
        this.refreshTokenExpiration = refreshTokenExpiration;
    }

    public LoginResponse login(LoginRequest request) {
        if (request == null
                || request.getEmail() == null
                || request.getEmail().isBlank()
                || request.getPassword() == null) {
            throw new BadCredentialsException("Invalid email or password");
        }

        String email = request.getEmail().trim().toLowerCase(Locale.ROOT);
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        LoginRole.ADMIN.name() + ":" + email,
                        request.getPassword()
                )
        );

        KindNestUserDetails admin =
                (KindNestUserDetails) authentication.getPrincipal();
        String userId = admin.getUserId().toString();

        return new LoginResponse(
                userId,
                LoginRole.ADMIN,
                jwtService.generateAccessToken(admin, userId, LoginRole.ADMIN),
                jwtService.generateRefreshToken(admin, userId, LoginRole.ADMIN),
                accessTokenExpiration,
                refreshTokenExpiration
        );
    }
}
