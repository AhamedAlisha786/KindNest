package com.example.commerce.entity;

import java.util.UUID;

import com.example.commerce.enums.FacilityType;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "facilities")
public class Facility {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    // Many facilities belong to one orphanage profile
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "profile_id", nullable = false)
    private OrphanageProfile profile;

    @Column(nullable = false)
    private String name;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(name = "facility_type", nullable = false)
    private FacilityType facilityType;

    private Integer capacity;

    @Column(name = "age_group")
    private String ageGroup;

    // Facility's own photo
    @Column(name = "photo_url")
    private String photoUrl;

    @Column(name = "is_accessible", nullable = false)
    private Boolean isAccessible = false;

    @Column(name = "is_published", nullable = false)
    private Boolean isPublished = false;

    // No-argument constructor
    public Facility() {
    }

    // All-argument constructor
    public Facility(
            UUID id,
            OrphanageProfile profile,
            String name,
            String description,
            FacilityType facilityType,
            Integer capacity,
            String ageGroup,
            String photoUrl,
            Boolean isAccessible,
            Boolean isPublished) {

        this.id = id;
        this.profile = profile;
        this.name = name;
        this.description = description;
        this.facilityType = facilityType;
        this.capacity = capacity;
        this.ageGroup = ageGroup;
        this.photoUrl = photoUrl;
        this.isAccessible = isAccessible;
        this.isPublished = isPublished;
    }

    // Getters and Setters

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public OrphanageProfile getProfile() {
        return profile;
    }

    public void setProfile(OrphanageProfile profile) {
        this.profile = profile;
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

    public String getPhotoUrl() {
        return photoUrl;
    }

    public void setPhotoUrl(String photoUrl) {
        this.photoUrl = photoUrl;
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
}

