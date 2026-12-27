package com.example.commerce.dto;

import java.util.UUID;

public class ConversationRequest {
	private UUID donorId;
	
	private UUID orphanageId;
	
	public void setDonorId(UUID donorId) {
		this.donorId = donorId;
	}
	
	public void setOrphanageId(UUID orphanageId) {
		this.orphanageId = orphanageId;
	}
	
	public UUID getDonorId() {
		return donorId;
	}
	
	public UUID getOrphanageId() {
		return orphanageId;
	}
	
}
