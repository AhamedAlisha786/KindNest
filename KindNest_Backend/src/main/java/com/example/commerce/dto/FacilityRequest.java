package com.example.commerce.dto;

import com.example.commerce.enums.FacilityType;

import jakarta.validation.constraints.NotBlank;

public class FacilityRequest {

    @NotBlank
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
    public void setPhotoUrl(String photoUrl) {
    	this.photoUrl = photoUrl;
    }
    
    public String getPhotoUrl() {
		return photoUrl;
	}
}
