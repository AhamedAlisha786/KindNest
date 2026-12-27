package com.example.commerce.dto;

import java.util.UUID;

public class DonationPaymentResponse {
	
	private UUID donationId;

    private String razorpayOrderId;

    private int amount;

    private String currency;

    private String razorpayKeyId;
    
    public void setDonationId(UUID donationId) {
		this.donationId = donationId;
	}
    
    public UUID getDonationId() {
    			return donationId;
    }
    
    public void setRazorpayOrderId(String razorpayOrderId) {
    			this.razorpayOrderId = razorpayOrderId;
    }
    
    public String getRazorpayOrderId() {
				return razorpayOrderId;
	}
    
    public void setAmount(int amount) {
				this.amount = amount;
	}
	
	public int getAmount() {
				return amount;
	}
	
	public void setCurrency(String currency) {
				this.currency = currency;
	}
	
	public String getCurrency() {
				return currency;
	}
	
	public void setRazorpayKeyId(String razorpayKeyId) {
				this.razorpayKeyId = razorpayKeyId;
	}
	
	public String getRazorpayKeyId() {
				return razorpayKeyId;
	}
	
	

}
