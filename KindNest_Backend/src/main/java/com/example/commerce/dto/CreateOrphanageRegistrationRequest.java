package com.example.commerce.dto;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public class CreateOrphanageRegistrationRequest {

    @NotBlank(message = "Official legal name is required")
    @Size(max = 255)
    private String officialLegalName;

    @NotBlank(message = "Government registration or EIN number is required")
    @Size(max = 100)
    private String registrationNumber;

    @NotNull(message = "Licensed child capacity is required")
    @Positive(message = "Licensed child capacity must be greater than zero")
    private Integer licensedChildCapacity;

    @NotBlank(message = "Physical facility address is required")
    private String physicalFacilityAddress;

    @NotBlank(message = "Director name is required")
    @Size(max = 255)
    private String directorFullName;

    @NotBlank(message = "Official work email is required")
    @Email(message = "Enter a valid work email")
    private String officialWorkEmail;

    @NotBlank(message = "Phone number is required")
    @Size(max = 50)
    private String directPhoneNumber;

    @AssertTrue(message = "You must accept the child safeguarding policy")
    private Boolean safeguardingPolicyAccepted;
    
    private String password;

    public CreateOrphanageRegistrationRequest() {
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
            Boolean safeguardingPolicyAccepted
    ) {
        this.safeguardingPolicyAccepted = safeguardingPolicyAccepted;
    }
    
    public String getPassword() {
		return password;
	}
}