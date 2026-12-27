package com.example.commerce.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class ResetPasswordRequest {
	
	@Email(message = "Invalid email format")
	@NotBlank(message = "Email is required")
	private String email;
	
//	@NotBlank(message = "OTP is required")
//	private String Otp;
	
	@Size(min = 8, message = "Password must be at least 8 characters long")
	@NotBlank(message = "New password is required")
	private String newPassword;
	
	@NotBlank(message = "Confirm password is required")
	private String confirmPassword;

	public String getEmail() {
		return email;
	}
	
	public void setEmail(String email) {
		this.email = email;
	}
//	public String getOtp() {
//		return Otp;
//	}
	
//	public void setOtp(String otp) {
//		Otp = otp;
//	}
	public String getNewPassword() {
		return newPassword;
	}
	
	public void setNewPassword(String newPassword) {
		this.newPassword = newPassword;
	}
	public String getConfirmPassword() {
		return confirmPassword;
	}
	public void setConfirmPassword(String confirmPassword) {
		this.confirmPassword = confirmPassword;
	}


}
