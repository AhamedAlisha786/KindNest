package com.example.commerce.entity;

import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "orphanage_logistics")
public class OrphanageLogistics {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "profile_id", nullable = false, unique = true)
    private OrphanageProfile profile;

    @Column(name = "receiving_hours")
    private String receivingHours;

    @Column(name = "drop_off_hours")
    private String dropOffHours;

    @Column(name = "contact_name")
    private String contactName;

    @Column(name = "contact_phone")
    private String contactPhone;

    @Column(columnDefinition = "TEXT")
    private String instructions;


    // No-argument constructor
    public OrphanageLogistics() {
    }


    // All-argument constructor
    public OrphanageLogistics(
            UUID id,
            OrphanageProfile profile,
            String receivingHours,
            String dropOffHours,
            String contactName,
            String contactPhone,
            String instructions) {

        this.id = id;
        this.profile = profile;
        this.receivingHours = receivingHours;
        this.dropOffHours = dropOffHours;
        this.contactName = contactName;
        this.contactPhone = contactPhone;
        this.instructions = instructions;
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

    public String getReceivingHours() {
        return receivingHours;
    }

    public void setReceivingHours(String receivingHours) {
        this.receivingHours = receivingHours;
    }

    public String getDropOffHours() {
        return dropOffHours;
    }

    public void setDropOffHours(String dropOffHours) {
        this.dropOffHours = dropOffHours;
    }

    public String getContactName() {
        return contactName;
    }

    public void setContactName(String contactName) {
        this.contactName = contactName;
    }

    public String getContactPhone() {
        return contactPhone;
    }

    public void setContactPhone(String contactPhone) {
        this.contactPhone = contactPhone;
    }

    public String getInstructions() {
        return instructions;
    }

    public void setInstructions(String instructions) {
        this.instructions = instructions;
    }
}
