package com.example.commerce.entity;

import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "orphanage_staff")
public class OrphanageStaff {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    // Many staff members belong to one orphanage profile
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "profile_id", nullable = false)
    private OrphanageProfile profile;

    // Optional link to the platform user account
    @Column(name = "user_id")
    private UUID userId;

    @Column(name = "first_name", nullable = false)
    private String firstName;

    @Column(name = "last_name")
    private String lastName;

    private String designation;

    private String qualification;

    private String compliance;

    @Column(name = "photo_url")
    private String photoUrl;

    @Column(name = "is_leadership", nullable = false)
    private Boolean isLeadership = false;

    @Column(name = "is_active", nullable = false)
    private Boolean isActive = true;

    // No-argument constructor
    public OrphanageStaff() {
    }

    // All-argument constructor
    public OrphanageStaff(
            UUID id,
            OrphanageProfile profile,
            UUID userId,
            String firstName,
            String lastName,
            String designation,
            String qualification,
            String photoUrl,
            Boolean isLeadership,
            Boolean isActive) {

        this.id = id;
        this.profile = profile;
        this.userId = userId;
        this.firstName = firstName;
        this.lastName = lastName;
        this.designation = designation;
        this.qualification = qualification;
        this.photoUrl = photoUrl;
        this.isLeadership = isLeadership;
        this.isActive = isActive;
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

    public UUID getUserId() {
        return userId;
    }

    public void setUserId(UUID userId) {
        this.userId = userId;
    }

    public String getFirstName() {
        return firstName;
    }

    public void setFirstName(String firstName) {
        this.firstName = firstName;
    }

    public String getLastName() {
        return lastName;
    }

    public void setLastName(String lastName) {
        this.lastName = lastName;
    }

    public String getDesignation() {
        return designation;
    }

    public void setDesignation(String designation) {
        this.designation = designation;
    }

    public String getQualification() {
        return qualification;
    }

    public void setQualification(String qualification) {
        this.qualification = qualification;
    }

    public String getCompliance() {
        return compliance;
    }

    public void setCompliance(String compliance) {
        this.compliance = compliance;
    }

    public String getPhotoUrl() {
        return photoUrl;
    }

    public void setPhotoUrl(String photoUrl) {
        this.photoUrl = photoUrl;
    }

    public Boolean getIsLeadership() {
        return isLeadership;
    }

    public void setIsLeadership(Boolean isLeadership) {
        this.isLeadership = isLeadership;
    }

    public Boolean getIsActive() {
        return isActive;
    }

    public void setIsActive(Boolean isActive) {
        this.isActive = isActive;
    }
}