package com.example.commerce.controller;

import java.util.HashMap;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.commerce.dto.ForgotPasswordRequest;
import com.example.commerce.dto.ResetPasswordRequest;
import com.example.commerce.dto.VerifyOtpRequest;
import com.example.commerce.service.PasswordRestService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/password")
public class PasswordRestController {
	private final PasswordRestService passwordService;

	public PasswordRestController(PasswordRestService passwordService) {
		this.passwordService = passwordService;
	}

	// Add your password-related endpoints here
	@PostMapping("/forgot")
	public ResponseEntity<Map<String,String>> forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
		Map<String,String> response = new HashMap<>();
		try {
			passwordService.sendOtp(request.getEmail());
			response.put("message", "Otp has been send to You.");
			return ResponseEntity.ok(response);
		} catch (Exception e) {
			response.put("error", e.getMessage());
			return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
		}
	}
	
	@PostMapping("/verify-otp")
	public ResponseEntity<Map<String,String>> verifyOtp(@Valid @RequestBody VerifyOtpRequest request) {
		Map<String,String> response = new HashMap<>();
		try {
			passwordService.verifyOtp(request.getEmail(), request.getOtp());
			response.put("message", "Otp has been verified successfully.");
			return ResponseEntity.ok(response);
		} catch (Exception e) {
			response.put("error", e.getMessage());
			return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
		}
	}
	
	@PostMapping("/reset")
	public ResponseEntity<Map<String,String>> resetPassword(@Valid @RequestBody ResetPasswordRequest request){
		Map<String,String> response = new HashMap<>();
		try {
			if(!request.getNewPassword().equals(request.getConfirmPassword())) {
				response.put("error", "New password and confirm password do not match.");
				return ResponseEntity.badRequest().body(response);
			}
			passwordService.resetPassword(request.getEmail(), request.getNewPassword());
			response.put("message", "Password has been reset successfully.");
			return ResponseEntity.ok(response);
		} catch (Exception e) {
			response.put("error", e.getMessage());
			return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
		}
	}

}
