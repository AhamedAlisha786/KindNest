package com.example.commerce.entity;

import java.time.OffsetDateTime;
import java.util.HashSet;
import java.util.Set;
import java.util.UUID;

import com.example.commerce.enums.DonorCause;
import com.example.commerce.enums.GivingType;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

@Entity
@Table(
        name = "donors",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_donor_email",
                        columnNames = "email"
                )
        }
)
public class Donor {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "first_name", nullable = false, length = 100)
    private String firstName;

    @Column(name = "last_name", nullable = false, length = 100)
    private String lastName;

    @Column(name = "email", nullable = false, length = 255)
    private String email;

    @Column(name = "password_hash", nullable = false)
    private String passwordHash;

    @ElementCollection
    @CollectionTable(
            name = "donor_supported_causes",
            joinColumns = @JoinColumn(name = "donor_id")
    )
    @Column(name = "cause", nullable = false)
    @Enumerated(EnumType.STRING)
    private Set<DonorCause> supportedCauses = new HashSet<>();

    @Enumerated(EnumType.STRING)
    @Column(name = "giving_type", nullable = false)
    private GivingType givingType = GivingType.ONETIME;

    @Column(name = "tax_receipts_enabled", nullable = false)
    private Boolean taxReceiptsEnabled = true;

    @Column(name = "photo_updates_enabled", nullable = false)
    private Boolean photoUpdatesEnabled = true;

    @Column(name = "terms_accepted", nullable = false)
    private Boolean termsAccepted = false;

    @Column(name = "terms_accepted_at")
    private OffsetDateTime termsAcceptedAt;

    @Column(name = "created_at", nullable = false)
    private OffsetDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private OffsetDateTime updatedAt;

    public Donor() {
    }

    @PrePersist
    protected void onCreate() {
        OffsetDateTime now = OffsetDateTime.now();

        this.createdAt = now;
        this.updatedAt = now;

        if (Boolean.TRUE.equals(this.termsAccepted)) {
            this.termsAcceptedAt = now;
        }
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = OffsetDateTime.now();
    }

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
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

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPasswordHash() {
        return passwordHash;
    }

    public void setPasswordHash(String passwordHash) {
        this.passwordHash = passwordHash;
    }

    public Set<DonorCause> getSupportedCauses() {
        return supportedCauses;
    }

    public void setSupportedCauses(Set<DonorCause> supportedCauses) {
        this.supportedCauses = supportedCauses;
    }

    public GivingType getGivingType() {
        return givingType;
    }

    public void setGivingType(GivingType givingType) {
        this.givingType = givingType;
    }

    public Boolean getTaxReceiptsEnabled() {
        return taxReceiptsEnabled;
    }

    public void setTaxReceiptsEnabled(Boolean taxReceiptsEnabled) {
        this.taxReceiptsEnabled = taxReceiptsEnabled;
    }

    public Boolean getPhotoUpdatesEnabled() {
        return photoUpdatesEnabled;
    }

    public void setPhotoUpdatesEnabled(Boolean photoUpdatesEnabled) {
        this.photoUpdatesEnabled = photoUpdatesEnabled;
    }

    public Boolean getTermsAccepted() {
        return termsAccepted;
    }

    public void setTermsAccepted(Boolean termsAccepted) {
        this.termsAccepted = termsAccepted;
    }

    public OffsetDateTime getTermsAcceptedAt() {
        return termsAcceptedAt;
    }

    public void setTermsAcceptedAt(OffsetDateTime termsAcceptedAt) {
        this.termsAcceptedAt = termsAcceptedAt;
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
}