package com.example.commerce.security;

import java.nio.charset.StandardCharsets;
import java.security.Key;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;

import javax.crypto.SecretKey;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import com.example.commerce.enums.LoginRole;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

@Service
public class JwtService {

    private final Key signingKey;
    private final long accessTokenExpiration;
    private final long refreshTokenExpiration;

    public JwtService(
            @Value("${jwt.secret}") String secret,
            @Value("${jwt.expiration}") long accessTokenExpiration,
            @Value("${jwt.refresh-expiration}") long refreshTokenExpiration
    ) {

        this.signingKey = Keys.hmacShaKeyFor(
                secret.getBytes(StandardCharsets.UTF_8)
        );

        this.accessTokenExpiration = accessTokenExpiration;
        this.refreshTokenExpiration = refreshTokenExpiration;
    }

    // Generate Access Token
    public String generateAccessToken(
            UserDetails userDetails,
            String userId,
            LoginRole role
    ) {

        Map<String, Object> claims = new HashMap<>();

        claims.put("userId", userId);
        claims.put("role", role.name());
        claims.put("tokenType", "ACCESS");

        return buildToken(
                claims,
                userDetails.getUsername(),
                accessTokenExpiration
        );
    }

    // Generate Refresh Token
    public String generateRefreshToken(
            UserDetails userDetails,
            String userId,
            LoginRole role
    ) {

        Map<String, Object> claims = new HashMap<>();

        claims.put("userId", userId);
        claims.put("role", role.name());
        claims.put("tokenType", "REFRESH");

        return buildToken(
                claims,
                userDetails.getUsername(),
                refreshTokenExpiration
        );
    }

    // Common method for building JWT
    private String buildToken(
            Map<String, Object> claims,
            String subject,
            long expiration
    ) {

        Date issuedAt = new Date();

        Date expiresAt = new Date(
                issuedAt.getTime() + expiration
        );

        return Jwts.builder()
                .claims(claims)
                .subject(subject)
                .issuedAt(issuedAt)
                .expiration(expiresAt)
                .signWith(signingKey)
                .compact();
    }

    // Extract all claims from token
    public Claims extractAllClaims(String token) {

        return Jwts.parser()
                .verifyWith((SecretKey) signingKey)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    // Extract username
    public String extractUsername(String token) {

        return extractAllClaims(token)
                .getSubject();
    }

    public String extractUserId(String token) {
        return extractAllClaims(token)
                .get("userId", String.class);
    }

    // Extract token type
    public String extractTokenType(String token) {

        return extractAllClaims(token)
                .get("tokenType", String.class);
    }

    // Validate Access Token
    public boolean isTokenValid(
            String token,
            UserDetails userDetails
    ) {

        try {

            String username = extractUsername(token);

            return username.equals(userDetails.getUsername())
                    && userDetails.isEnabled()
                    && !isExpired(token)
                    && "ACCESS".equals(extractTokenType(token));

        } catch (Exception exception) {

            return false;
        }
    }

    // Validate Refresh Token
    public boolean isRefreshTokenValid(String token) {

        try {

            return !isExpired(token)
                    && "REFRESH".equals(extractTokenType(token));

        } catch (Exception exception) {

            return false;
        }
    }

    // Check token expiration
    private boolean isExpired(String token) {

        Date expiration = extractAllClaims(token)
                .getExpiration();

        return expiration.before(new Date());
    }
}