package com.example.commerce.controller;

import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.commerce.dto.LoginRequest;
import com.example.commerce.dto.LoginResponse;
import com.example.commerce.enums.LoginRole;
import com.example.commerce.service.AuthenticationService;

import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletResponse;

@RestController
@RequestMapping("/api/login")
public class LoginController {
	
	private final AuthenticationService authenticationService;
	
	public LoginController(AuthenticationService authenticationService) {
		this.authenticationService = authenticationService;
	}
	
	@PostMapping("/authenticate")
	public LoginResponse Login(@RequestBody LoginRequest request,@RequestParam(required = false) String role) {
		return authenticationService.login(request, role != null ? LoginRole.valueOf(role) : null);
	}

	@PostMapping("/logout")
	public ResponseEntity<Map<String, String>> logout(
			@RequestHeader(value = "Authorization", required = false) String authorizationHeader,
			@RequestBody(required = false) Map<String, String> body,
			@CookieValue(value = "refreshToken", required = false) String refreshTokenCookie,
			HttpServletResponse response
	) {
		String accessToken = (authorizationHeader != null && authorizationHeader.startsWith("Bearer "))
				? authorizationHeader.substring(7).trim()
				: null;

		String refreshToken = (body != null && body.get("refreshToken") != null)
				? body.get("refreshToken")
				: refreshTokenCookie;

		authenticationService.logout(accessToken, refreshToken);

		Cookie clearCookie = new Cookie("refreshToken", "");
		clearCookie.setHttpOnly(true);
		clearCookie.setSecure(true);
		clearCookie.setPath("/");
		clearCookie.setMaxAge(0);
		response.addCookie(clearCookie);

		SecurityContextHolder.clearContext();

		return ResponseEntity.ok(Map.of("message", "Logged out successfully"));
	}

}
