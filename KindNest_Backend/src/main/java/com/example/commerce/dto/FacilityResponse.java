package com.example.commerce.dto;

import java.util.UUID;

import com.example.commerce.enums.FacilityType;

public class FacilityResponse {

    private UUID id;

    private UUID profileId;

    private String name;

    private String description;

    private FacilityType facilityType;

    private Integer capacity;

    private String ageGroup;

    private Boolean isAccessible;

    private Boolean isPublished;
    
    private String photoUrl;

    // =========================
    // Getters and Setters
    // =========================

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public UUID getProfileId() {
        return profileId;
    }

    public void setProfileId(UUID profileId) {
        this.profileId = profileId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public FacilityType getFacilityType() {
        return facilityType;
    }

    public void setFacilityType(FacilityType facilityType) {
        this.facilityType = facilityType;
    }

    public Integer getCapacity() {
        return capacity;
    }

    public void setCapacity(Integer capacity) {
        this.capacity = capacity;
    }

    public String getAgeGroup() {
        return ageGroup;
    }

    public void setAgeGroup(String ageGroup) {
        this.ageGroup = ageGroup;
    }

    public Boolean getIsAccessible() {
        return isAccessible;
    }

    public void setIsAccessible(Boolean isAccessible) {
        this.isAccessible = isAccessible;
    }

    public Boolean getIsPublished() {
        return isPublished;
    }

    public void setIsPublished(Boolean isPublished) {
        this.isPublished = isPublished;
    }
    public String getPhotoUrl() {
		return photoUrl;
	}
    
    public void setPhotoUrl(String photoUrl) {
    			this.photoUrl = photoUrl;
    }
}
