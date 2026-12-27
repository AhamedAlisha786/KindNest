package com.example.commerce.dto;

import java.util.UUID;

import com.example.commerce.entity.OrphanageRegistration;

public class OrphanageDirectoryResponse {

    private UUID id;
    private String officialLegalName;
    private String registrationNumber;
    private Integer licensedChildCapacity;
    private String physicalFacilityAddress;
    private String directorFullName;
    private String officialWorkEmail;
    private String directPhoneNumber;

    public OrphanageDirectoryResponse(OrphanageRegistration registration) {
        this.id = registration.getId();
        this.officialLegalName = registration.getOfficialLegalName();
        this.registrationNumber = registration.getRegistrationNumber();
        this.licensedChildCapacity = registration.getLicensedChildCapacity();
        this.physicalFacilityAddress = registration.getPhysicalFacilityAddress();
        this.directorFullName = registration.getDirectorFullName();
        this.officialWorkEmail = registration.getOfficialWorkEmail();
        this.directPhoneNumber = registration.getDirectPhoneNumber();
    }

    public UUID getId() {
        return id;
    }

    public String getOfficialLegalName() {
        return officialLegalName;
    }

    public String getRegistrationNumber() {
        return registrationNumber;
    }

    public Integer getLicensedChildCapacity() {
        return licensedChildCapacity;
    }

    public String getPhysicalFacilityAddress() {
        return physicalFacilityAddress;
    }

    public String getDirectorFullName() {
        return directorFullName;
    }

    public String getOfficialWorkEmail() {
        return officialWorkEmail;
    }

    public String getDirectPhoneNumber() {
        return directPhoneNumber;
    }
}
