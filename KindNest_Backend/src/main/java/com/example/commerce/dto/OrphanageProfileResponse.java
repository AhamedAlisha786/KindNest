package com.example.commerce.dto;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

import com.example.commerce.enums.ProfileStatus;

public class OrphanageProfileResponse {

    private UUID id;
    private UUID registrationId;
    private String displayName;
    private String shortDescription;
    private String aboutUs;
    private String mission;
    private String vision;
    private String publicEmail;
    private String publicPhone;
    private String websiteUrl;
    private Integer totalCapacity;
    private Integer currentChildrenCount;
    private Integer minimumAge;
    private Integer maximumAge;
    private String primarySpecialization;
    private Boolean publicVisibility;
    private ProfileStatus profileStatus;
    private OffsetDateTime createdAt;
    private OffsetDateTime updatedAt;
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

    private List<OrphanageStaffResponse> teamMembers;

    private List<FacilityResponse> facilities;

    private String space1Title;
    private String space1Description;
    private String space1ImageUrl;
    private String space2Title;
    private String space2Description;
    private String space2ImageUrl;
    private String space3Title;
    private String space3Description;
    private String space3ImageUrl;
    private String space4Title;
    private String space4Description;
    private String space4ImageUrl;

    // =========================
    // Getters and Setters
    // =========================

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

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

    public List<OrphanageStaffResponse> getTeamMembers() {
        return teamMembers;
    }

    public void setTeamMembers(List<OrphanageStaffResponse> teamMembers) {
        this.teamMembers = teamMembers;
    }

    public List<FacilityResponse> getFacilities() {
        return facilities;
    }

    public void setFacilities(List<FacilityResponse> facilities) {
        this.facilities = facilities;
    }

    public String getSpace1Title() {
        return space1Title;
    }

    public void setSpace1Title(String space1Title) {
        this.space1Title = space1Title;
    }

    public String getSpace1Description() {
        return space1Description;
    }

    public void setSpace1Description(String space1Description) {
        this.space1Description = space1Description;
    }

    public String getSpace1ImageUrl() {
        return space1ImageUrl;
    }

    public void setSpace1ImageUrl(String space1ImageUrl) {
        this.space1ImageUrl = space1ImageUrl;
    }

    public String getSpace2Title() {
        return space2Title;
    }

    public void setSpace2Title(String space2Title) {
        this.space2Title = space2Title;
    }

    public String getSpace2Description() {
        return space2Description;
    }

    public void setSpace2Description(String space2Description) {
        this.space2Description = space2Description;
    }

    public String getSpace2ImageUrl() {
        return space2ImageUrl;
    }

    public void setSpace2ImageUrl(String space2ImageUrl) {
        this.space2ImageUrl = space2ImageUrl;
    }

    public String getSpace3Title() {
        return space3Title;
    }

    public void setSpace3Title(String space3Title) {
        this.space3Title = space3Title;
    }

    public String getSpace3Description() {
        return space3Description;
    }

    public void setSpace3Description(String space3Description) {
        this.space3Description = space3Description;
    }

    public String getSpace3ImageUrl() {
        return space3ImageUrl;
    }

    public void setSpace3ImageUrl(String space3ImageUrl) {
        this.space3ImageUrl = space3ImageUrl;
    }

    public String getSpace4Title() {
        return space4Title;
    }

    public void setSpace4Title(String space4Title) {
        this.space4Title = space4Title;
    }

    public String getSpace4Description() {
        return space4Description;
    }

    public void setSpace4Description(String space4Description) {
        this.space4Description = space4Description;
    }

    public String getSpace4ImageUrl() {
        return space4ImageUrl;
    }

    public void setSpace4ImageUrl(String space4ImageUrl) {
        this.space4ImageUrl = space4ImageUrl;
    }
}