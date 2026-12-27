package com.example.commerce.entity;

import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import com.example.commerce.enums.RegistrationStatus;
import com.fasterxml.jackson.annotation.JsonManagedReference;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.PrePersist;
//import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;

@Entity
@Table(name = "orphanage_registrations")
public class OrphanageRegistration {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "official_legal_name", nullable = false)
    private String officialLegalName;

    @Column(name = "registration_number", nullable = false, unique = true)
    private String registrationNumber;

    @Column(name = "licensed_child_capacity", nullable = false)
    private Integer licensedChildCapacity;

    @Column(name = "physical_facility_address", nullable = false, columnDefinition = "TEXT")
    private String physicalFacilityAddress;

    @Column(name = "director_full_name", nullable = false)
    private String directorFullName;

    @Column(name = "official_work_email", nullable = false, unique = true)
    private String officialWorkEmail;

    @Column(name = "direct_phone_number", nullable = false)
    private String directPhoneNumber;

    @Column(name = "safeguarding_policy_accepted", nullable = false)
    private Boolean safeguardingPolicyAccepted = false;

    @Column(name = "safeguarding_policy_accepted_at")
    private OffsetDateTime safeguardingPolicyAcceptedAt;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private RegistrationStatus status = RegistrationStatus.UNDER_REVIEW;

    @Column(name = "submitted_at")
    private OffsetDateTime submittedAt;

    @Column(name = "verified_at")
    private OffsetDateTime verifiedAt;

    @Column(name = "created_at", nullable = false)
    private OffsetDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private OffsetDateTime updatedAt;

    @Column(name = "password_hash", nullable = false)
    private String passwordHash;

    @OneToMany(mappedBy = "registration", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<OrphanageDocument> documents = new ArrayList<>();

    public OrphanageRegistration() {
    }

    @JsonManagedReference
    @OneToMany(mappedBy = "orphanage", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Need> needs = new ArrayList<>();

    @PrePersist
    protected void onCreate() {
        OffsetDateTime now = OffsetDateTime.now();

        this.createdAt = now;
        this.updatedAt = now;
        this.submittedAt = now;
    }

    // @PreUpdate
    // protected void onUpdate() {
    // this.updatedAt = OffsetDateTime.now();
    // }
    //
    // public void addDocument(OrphanageDocument document) {
    // this.documents.add(document);
    // document.setRegistration(this);
    // }
    //
    // public void removeDocument(OrphanageDocument document) {
    // this.documents.remove(document);
    // document.setRegistration(null);
    // }

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public String getOfficialLegalName() {
        return officialLegalName;
    }

    public void setOfficialLegalName(String officialLegalName) {
        this.officialLegalName = officialLegalName;
    }

    public String getRegistrationNumber() {
        return registrationNumber;
    }

    public void setRegistrationNumber(String registrationNumber) {
        this.registrationNumber = registrationNumber;
    }

    public Integer getLicensedChildCapacity() {
        return licensedChildCapacity;
    }

    public void setLicensedChildCapacity(Integer licensedChildCapacity) {
        this.licensedChildCapacity = licensedChildCapacity;
    }

    public String getPhysicalFacilityAddress() {
        return physicalFacilityAddress;
    }

    public void setPhysicalFacilityAddress(String physicalFacilityAddress) {
        this.physicalFacilityAddress = physicalFacilityAddress;
    }

    public String getDirectorFullName() {
        return directorFullName;
    }

    public void setDirectorFullName(String directorFullName) {
        this.directorFullName = directorFullName;
    }

    public String getOfficialWorkEmail() {
        return officialWorkEmail;
    }

    public void setOfficialWorkEmail(String officialWorkEmail) {
        this.officialWorkEmail = officialWorkEmail;
    }

    public String getDirectPhoneNumber() {
        return directPhoneNumber;
    }

    public void setDirectPhoneNumber(String directPhoneNumber) {
        this.directPhoneNumber = directPhoneNumber;
    }

    public Boolean getSafeguardingPolicyAccepted() {
        return safeguardingPolicyAccepted;
    }

    public void setSafeguardingPolicyAccepted(
            Boolean safeguardingPolicyAccepted) {
        this.safeguardingPolicyAccepted = safeguardingPolicyAccepted;
    }

    public OffsetDateTime getSafeguardingPolicyAcceptedAt() {
        return safeguardingPolicyAcceptedAt;
    }

    public void setSafeguardingPolicyAcceptedAt(
            OffsetDateTime safeguardingPolicyAcceptedAt) {
        this.safeguardingPolicyAcceptedAt = safeguardingPolicyAcceptedAt;
    }

    public RegistrationStatus getStatus() {
        return status;
    }

    public void setStatus(RegistrationStatus status) {
        this.status = status;
    }

    public OffsetDateTime getSubmittedAt() {
        return submittedAt;
    }

    public void setSubmittedAt(OffsetDateTime submittedAt) {
        this.submittedAt = submittedAt;
    }

    public OffsetDateTime getVerifiedAt() {
        return verifiedAt;
    }

    public void setVerifiedAt(OffsetDateTime verifiedAt) {
        this.verifiedAt = verifiedAt;
    }

    public OffsetDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(OffsetDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public OffsetDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(OffsetDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

    public List<OrphanageDocument> getDocuments() {
        return documents;
    }

    public void setDocuments(List<OrphanageDocument> documents) {
        this.documents = documents;
    }

    public void addDocument(OrphanageDocument document) {
        this.documents.add(document);
        document.setRegistration(this);
    }

    public void removeDocument(OrphanageDocument document) {
        this.documents.remove(document);
        document.setRegistration(null);
    }

    public void setPasswordHash(String passwordHash) {
        this.passwordHash = passwordHash;
    }

    public String getPasswordHash() {
        return passwordHash;
    }

    public List<Need> getNeeds() {
        return needs;
    }

}