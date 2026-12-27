package com.example.commerce.service;

import java.time.Duration;
import java.util.Date;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

import com.example.commerce.config.KindNestUserDetails;
import com.example.commerce.dto.LoginRequest;
import com.example.commerce.dto.LoginResponse;
import com.example.commerce.enums.LoginRole;
import com.example.commerce.security.JwtService;

import jakarta.servlet.http.Cookie;

@Service
public class AuthenticationService {
	
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final StringRedisTemplate redisTemplate;
    private final long accessTokenExpiration;
    private final long refreshTokenExpiration;

    public AuthenticationService(
			AuthenticationManager authenticationManager,
			JwtService jwtService,
			@Value("${jwt.expiration}") long accessTokenExpiration,
			@Value("${jwt.refresh-expiration}") long refreshTokenExpiration
	) {
		this(authenticationManager, jwtService, null, accessTokenExpiration, refreshTokenExpiration);
	}

    @Autowired
    public AuthenticationService(
			AuthenticationManager authenticationManager,
			JwtService jwtService,
			StringRedisTemplate redisTemplate,
			@Value("${jwt.expiration}") long accessTokenExpiration,
			@Value("${jwt.refresh-expiration}") long refreshTokenExpiration
	) {
		this.authenticationManager = authenticationManager;
		this.jwtService = jwtService;
		this.redisTemplate = redisTemplate;
		this.accessTokenExpiration = accessTokenExpiration;
		this.refreshTokenExpiration = refreshTokenExpiration;
	}
    
    public LoginResponse login(LoginRequest request,LoginRole role) {
    	String email = request.getEmail().trim().toLowerCase();
    	
    	String authenticationUsername = role.name() + ":" + email;
    	
    	Authentication authentication = authenticationManager.authenticate(
				new UsernamePasswordAuthenticationToken(
						authenticationUsername,
						request.getPassword()
				));
				
		KindNestUserDetails userDetails = (KindNestUserDetails) authentication.getPrincipal();
		
		String accessToken = jwtService.generateAccessToken(
				userDetails,
				userDetails.getUserId().toString(),
				role
		);
		
		String refreshToken = jwtService.generateRefreshToken(
				userDetails,
				userDetails.getUserId().toString(),
				role
		);
		
		Cookie refreshTokenCookie = new Cookie("refreshToken", refreshToken);
		refreshTokenCookie.setHttpOnly(true);
		refreshTokenCookie.setSecure(true);
		refreshTokenCookie.setPath("/");
		refreshTokenCookie.setMaxAge((int) (refreshTokenExpiration / 1000));
		// Add the cookie to the response
		
		return new LoginResponse(
				userDetails.getUserId(),
				role,
				accessToken,
				refreshToken,
				accessTokenExpiration,
				refreshTokenExpiration
		);
    	
    	
    }

    public void logout(String accessToken, String refreshToken) {
        blacklistToken(accessToken);
        blacklistToken(refreshToken);
    }

    private void blacklistToken(String token) {
        if (redisTemplate == null || token == null || token.isBlank()) {
            return;
        }
        try {
            Date expiration = jwtService.extractAllClaims(token).getExpiration();
            long ttlMillis = expiration.getTime() - System.currentTimeMillis();
            if (ttlMillis > 0) {
                redisTemplate.opsForValue().set(
                        "blacklist:" + token,
                        "true",
                        Duration.ofMillis(ttlMillis)
                );
            }
        } catch (Exception ignored) {
            // Invalid or already-expired tokens do not need blacklisting.
        }
    }

}
