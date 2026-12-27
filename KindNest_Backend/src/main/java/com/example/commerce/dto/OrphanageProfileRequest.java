package com.example.commerce.dto;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import com.example.commerce.enums.ProfileStatus;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class OrphanageProfileRequest {

    @NotNull(message = "registrationId is required")
    private UUID registrationId;

    @NotBlank(message = "displayName is required")
    private String displayName;

    @Size(max = 160, message = "shortDescription must be 160 characters or fewer")
    private String shortDescription;

    private String aboutUs;

    private String mission;

    private String vision;

    @Email(message = "publicEmail must be a valid email address")
    private String publicEmail;

    private String publicPhone;

    private String websiteUrl;

    private Integer totalCapacity;

    private Integer currentChildrenCount;

    private Integer minimumAge;

    private Integer maximumAge;

    private String primarySpecialization;

    private Boolean publicVisibility;
    
    private String profilePhotoUrl;
    
    private String logoUrl;

    private Integer foundedYear;
    private Double campusAcreage;
    private String campusSetting;
    private String residentAgeRange;

    private String directorPhotoUrl;
    private String directorQuote;
    private String directorTitle;
    private String directorCredentials;

    private String licenseAgency;
    private LocalDate licenseIssueDate;
    private LocalDate licenseRenewalDate;
    private String taxId;
    private String registeredLegalEntityName;

    private Boolean volunteerProgramEnabled;
    private String volunteerProgramUrl;

    private List<OrphanageStaffRequest> teamMembers;

    // Only honored on update by an authorized reviewer; ignored on create
    // (new profiles always start as DRAFT).
    private ProfileStatus profileStatus;

    // =========================
    // Getters and Setters
    // =========================

    public UUID getRegistrationId() {
        return registrationId;
    }

    public void setRegistrationId(UUID registrationId) {
        this.registrationId = registrationId;
    }

    public String getDisplayName() {
        return displayName;
    }

    public void setDisplayName(String displayName) {
        this.displayName = displayName;
    }

    public String getShortDescription() {
        return shortDescription;
    }

    public void setShortDescription(String shortDescription) {
        this.shortDescription = shortDescription;
    }

    public String getAboutUs() {
        return aboutUs;
    }

    public void setAboutUs(String aboutUs) {
        this.aboutUs = aboutUs;
    }

    public String getMission() {
        return mission;
    }

    public void setMission(String mission) {
        this.mission = mission;
    }

    public String getVision() {
        return vision;
    }

    public void setVision(String vision) {
        this.vision = vision;
    }

    public String getPublicEmail() {
        return publicEmail;
    }

    public void setPublicEmail(String publicEmail) {
        this.publicEmail = publicEmail;
    }

    public String getPublicPhone() {
        return publicPhone;
    }

    public void setPublicPhone(String publicPhone) {
        this.publicPhone = publicPhone;
    }

    public String getWebsiteUrl() {
        return websiteUrl;
    }

    public void setWebsiteUrl(String websiteUrl) {
        this.websiteUrl = websiteUrl;
    }

    public Integer getTotalCapacity() {
        return totalCapacity;
    }

    public void setTotalCapacity(Integer totalCapacity) {
        this.totalCapacity = totalCapacity;
    }

    public Integer getCurrentChildrenCount() {
        return currentChildrenCount;
    }

    public void setCurrentChildrenCount(Integer currentChildrenCount) {
        this.currentChildrenCount = currentChildrenCount;
    }

    public Integer getMinimumAge() {
        return minimumAge;
    }

    public void setMinimumAge(Integer minimumAge) {
        this.minimumAge = minimumAge;
    }

    public Integer getMaximumAge() {
        return maximumAge;
    }

    public void setMaximumAge(Integer maximumAge) {
        this.maximumAge = maximumAge;
    }

    public String getPrimarySpecialization() {
        return primarySpecialization;
    }

    public void setPrimarySpecialization(String primarySpecialization) {
        this.primarySpecialization = primarySpecialization;
    }

    public Boolean getPublicVisibility() {
        return publicVisibility;
    }

    public void setPublicVisibility(Boolean publicVisibility) {
        this.publicVisibility = publicVisibility;
    }

    public ProfileStatus getProfileStatus() {
        return profileStatus;
    }

    public void setProfileStatus(ProfileStatus profileStatus) {
        this.profileStatus = profileStatus;
    }
    
    public String getProfilePhotoUrl() {
		return profilePhotoUrl;
	}
    
    public void setProfilePhotoUrl(String profilePhotoUrl) {
    			this.profilePhotoUrl = profilePhotoUrl;
    }
    
    public String getLogoUrl() {
    			return logoUrl;
    }
    
    public void setLogoUrl(String logoUrl) {
				this.logoUrl = logoUrl;
	}

    public Integer getFoundedYear() {
        return foundedYear;
    }

    public void setFoundedYear(Integer foundedYear) {
        this.foundedYear = foundedYear;
    }

    public Double getCampusAcreage() {
        return campusAcreage;
    }

    public void setCampusAcreage(Double campusAcreage) {
        this.campusAcreage = campusAcreage;
    }

    public String getCampusSetting() {
        return campusSetting;
    }

    public void setCampusSetting(String campusSetting) {
        this.campusSetting = campusSetting;
    }

    public String getResidentAgeRange() {
        return residentAgeRange;
    }

    public void setResidentAgeRange(String residentAgeRange) {
        this.residentAgeRange = residentAgeRange;
    }

    public String getDirectorPhotoUrl() {
        return directorPhotoUrl;
    }

    public void setDirectorPhotoUrl(String directorPhotoUrl) {
        this.directorPhotoUrl = directorPhotoUrl;
    }

    public String getDirectorQuote() {
        return directorQuote;
    }

    public void setDirectorQuote(String directorQuote) {
        this.directorQuote = directorQuote;
    }

    public String getDirectorTitle() {
        return directorTitle;
    }

    public void setDirectorTitle(String directorTitle) {
        this.directorTitle = directorTitle;
    }

    public String getDirectorCredentials() {
        return directorCredentials;
    }

    public void setDirectorCredentials(String directorCredentials) {
        this.directorCredentials = directorCredentials;
    }

    public String getLicenseAgency() {
        return licenseAgency;
    }

    public void setLicenseAgency(String licenseAgency) {
        this.licenseAgency = licenseAgency;
    }

    public LocalDate getLicenseIssueDate() {
        return licenseIssueDate;
    }

    public void setLicenseIssueDate(LocalDate licenseIssueDate) {
        this.licenseIssueDate = licenseIssueDate;
    }

    public LocalDate getLicenseRenewalDate() {
        return licenseRenewalDate;
    }

    public void setLicenseRenewalDate(LocalDate licenseRenewalDate) {
        this.licenseRenewalDate = licenseRenewalDate;
    }

    public String getTaxId() {
        return taxId;
    }

    public void setTaxId(String taxId) {
        this.taxId = taxId;
    }

    public String getRegisteredLegalEntityName() {
        return registeredLegalEntityName;
    }

    public void setRegisteredLegalEntityName(String registeredLegalEntityName) {
        this.registeredLegalEntityName = registeredLegalEntityName;
    }

    public Boolean getVolunteerProgramEnabled() {
        return volunteerProgramEnabled;
    }

    public void setVolunteerProgramEnabled(Boolean volunteerProgramEnabled) {
        this.volunteerProgramEnabled = volunteerProgramEnabled;
    }

    public String getVolunteerProgramUrl() {
        return volunteerProgramUrl;
    }

    public void setVolunteerProgramUrl(String volunteerProgramUrl) {
        this.volunteerProgramUrl = volunteerProgramUrl;
    }

    public List<OrphanageStaffRequest> getTeamMembers() {
        return teamMembers;
    }

    public void setTeamMembers(List<OrphanageStaffRequest> teamMembers) {
        this.teamMembers = teamMembers;
    }
    
}