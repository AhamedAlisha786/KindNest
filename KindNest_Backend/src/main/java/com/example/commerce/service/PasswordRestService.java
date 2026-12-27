package com.example.commerce.service;

import java.time.Duration;

import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.example.commerce.entity.OrphanageRegistration;
import com.example.commerce.repository.OrphanageRegistrationRepository;

@Service
public class PasswordRestService {
	private final OrphanageRegistrationRepository userRepository;
	private final StringRedisTemplate redisTemplate;
	private final JavaMailSender mailSender;
	private final PasswordEncoder passwordEncoder;
	
	public PasswordRestService(OrphanageRegistrationRepository userRepository, StringRedisTemplate redisTemplate, JavaMailSender mailSender, PasswordEncoder passwordEncoder) {
		this.userRepository = userRepository;
		this.redisTemplate = redisTemplate;
		this.mailSender = mailSender;
		this.passwordEncoder = passwordEncoder;
	}

	public void sendOtp(String email) {
		OrphanageRegistration user = userRepository.findByOfficialWorkEmailIgnoreCase(email);
		if(user == null) {
			throw new IllegalArgumentException("User not found");
		}
		
		String otp = generateOtp();
		String redisKey = getOtpKey(email);
		redisTemplate.opsForValue().set(redisKey, otp,Duration.ofMinutes(5));
		
		sendOtpEmail(email, otp);
	}
	
	public void verifyOtp(String email, String otp) {
		String redisKey = getOtpKey(email);
		String storedOtp = redisTemplate.opsForValue().get(redisKey);
		
		if(storedOtp == null || !storedOtp.equals(otp)) {
			throw new IllegalArgumentException("Invalid or expired OTP");
		}
		
		redisTemplate.delete(redisKey);
	}
	
	public void resetPassword(String email, String newPassword) {
		OrphanageRegistration user = userRepository.findByOfficialWorkEmailIgnoreCase(email);
		if(user == null) {
			throw new IllegalArgumentException("User not found");
		}
		
		String encodedPassword = passwordEncoder.encode(newPassword);
		user.setPasswordHash(encodedPassword);
		userRepository.save(user);
	}
	
	private String generateOtp() {
		int otpLength = 6;
		StringBuilder otp = new StringBuilder();
		for(int i = 0; i < otpLength; i++) {
			otp.append((int)(Math.random() * 10));
		}
		return otp.toString();
	}
	
	private String getOtpKey(String email) {
		return "otp:" + email.toLowerCase();
	}
	
	private void sendOtpEmail(String email, String otp) {
		SimpleMailMessage message = new SimpleMailMessage();
		message.setTo(email);
		message.setSubject("Your OTP Code");
		message.setText("Your OTP code is: " + otp + ". It will expire in 5 minutes.");
		mailSender.send(message);
	}

	
}
