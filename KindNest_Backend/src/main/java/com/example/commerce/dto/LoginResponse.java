package com.example.commerce.dto;

import com.example.commerce.enums.LoginRole;

public class LoginResponse {
	
	private String userId;
	private LoginRole role;
	private String accessToken;
	private String refreshToken;
	private long accessTokenExpiration;
	private long refreshTokenExpiration;

	public LoginResponse(String accessToken, String refreshToken, long accessTokenExpiration, long refreshTokenExpiration) {
		this(null, null, accessToken, refreshToken, accessTokenExpiration, refreshTokenExpiration);
	}

	public LoginResponse(String userId, LoginRole role, String accessToken, String refreshToken, long accessTokenExpiration, long refreshTokenExpiration) {
		this.userId = userId;
		this.role = role;
		this.accessToken = accessToken;
		this.refreshToken = refreshToken;
		this.accessTokenExpiration = accessTokenExpiration;
		this.refreshTokenExpiration = refreshTokenExpiration;
	}

	public String getUserId() {
		return userId;
	}

	public void setUserId(String userId) {
		this.userId = userId;
	}

	public LoginRole getRole() {
		return role;
	}

	public void setRole(LoginRole role) {
		this.role = role;
	}

	public String getAccessToken() {
		return accessToken;
	}

	public void setAccessToken(String accessToken) {
		this.accessToken = accessToken;
	}

	public String getRefreshToken() {
		return refreshToken;
	}

	public void setRefreshToken(String refreshToken) {
		this.refreshToken = refreshToken;
	}

	public long getAccessTokenExpiration() {
		return accessTokenExpiration;
	}

	public void setAccessTokenExpiration(long accessTokenExpiration) {
		this.accessTokenExpiration = accessTokenExpiration;
	}

	public long getRefreshTokenExpiration() {
		return refreshTokenExpiration;
	}

	public void setRefreshTokenExpiration(long refreshTokenExpiration) {
		this.refreshTokenExpiration = refreshTokenExpiration;
	}

}
