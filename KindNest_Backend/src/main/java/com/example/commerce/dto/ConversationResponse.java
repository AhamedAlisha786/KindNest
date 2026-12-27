package com.example.commerce.dto;

import java.time.OffsetDateTime;
import java.util.UUID;

public class ConversationResponse {
	
	private UUID id;
	
	private UUID donorId;
	
	private UUID orphanageId;

	private String orphanageName;
	
	private OffsetDateTime createdAt;
	
	private OffsetDateTime updateAt;
	
	public void setId(UUID id) {
		this.id = id;
	}
	
	public UUID getId() {
		return id;
	}
	
	public void setDonorId(UUID donorId) {
		this.donorId = donorId;
	}
	
	public UUID getDonorId() {
		return donorId;
	}
	
	public void setOrphanageId(UUID orphanageId) {
		this.orphanageId = orphanageId;
	}
	public UUID getOrphanageId() {
		return orphanageId;
	}

	public void setOrphanageName(String orphanageName) {
		this.orphanageName = orphanageName;
	}

	public String getOrphanageName() {
		return orphanageName;
	}
	
	public void SetCreatedId(OffsetDateTime createdAt) {
		this.createdAt = createdAt;
	}
	
	public OffsetDateTime createdAt() {
		return createdAt;
	}

	public void SetUpdatedAt(OffsetDateTime updatedAt) {
		this.updateAt = updatedAt;
	}
	
	public OffsetDateTime updatedAt() {
		return updateAt;
	}
}
