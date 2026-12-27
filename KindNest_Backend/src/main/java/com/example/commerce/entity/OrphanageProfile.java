package com.example.commerce.entity;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import com.example.commerce.enums.ProfileStatus;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OneToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;

@Entity
@Table(name = "orphanage_profiles")
public class OrphanageProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    // 1:1 relationship with OrphanageRegistration
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(
        name = "registration_id",
        nullable = false,
        unique = true
    )
    private OrphanageRegistration registration;

    // Basic profile information
    @Column(name = "display_name", nullable = false)
    private String displayName;

    @Column(name = "short_description", length = 160)
    private String shortDescription;

    @Column(name = "about_us", columnDefinition = "TEXT")
    private String aboutUs;

    @Column(columnDefinition = "TEXT")
    private String mission;

    @Column(columnDefinition = "TEXT")
    private String vision;

    // Profile images
    @Column(name = "profile_photo_url")
    private String profilePhotoUrl;

    @Column(name = "logo_url")
    private String logoUrl;

    // Public contact information
    @Column(name = "public_email")
    private String publicEmail;

    @Column(name = "public_phone")
    private String publicPhone;

    @Column(name = "website_url")
    private String websiteUrl;

    // Children information
    @Column(name = "total_capacity")
    private Integer totalCapacity;

    @Column(name = "current_children_count")
    private Integer currentChildrenCount;

    @Column(name = "minimum_age")
    private Integer minimumAge;

    @Column(name = "maximum_age")
    private Integer maximumAge;

    @Column(name = "primary_specialization")
    private String primarySpecialization;

    @Column(name = "founded_year")
    private Integer foundedYear;

    @Column(name = "campus_acreage")
    private Double campusAcreage;

    @Column(name = "campus_setting")
    private String campusSetting;

    @Column(name = "resident_age_range")
    private String residentAgeRange;

    // Executive Director / Leadership card
    @Column(name = "director_photo_url")
    private String directorPhotoUrl;

    @Column(name = "director_quote", columnDefinition = "TEXT")
    private String directorQuote;

    @Column(name = "director_title")
    private String directorTitle;

    @Column(name = "director_credentials")
    private String directorCredentials;

    // Licensing & Compliance
    @Column(name = "license_agency")
    private String licenseAgency;

    @Column(name = "license_issue_date")
    private LocalDate licenseIssueDate;

    @Column(name = "license_renewal_date")
    private LocalDate licenseRenewalDate;

    @Column(name = "tax_id")
    private String taxId;

    @Column(name = "registered_legal_entity_name")
    private String registeredLegalEntityName;

    // Volunteer program
    @Column(name = "volunteer_program_enabled", nullable = false)
    private Boolean volunteerProgramEnabled = false;

    @Column(name = "volunteer_program_url")
    private String volunteerProgramUrl;

    // Profile visibility and status
    @Column(name = "public_visibility", nullable = false)
    private Boolean publicVisibility = false;

    @Enumerated(EnumType.STRING)
    @Column(name = "profile_status", nullable = false)
    private ProfileStatus profileStatus = ProfileStatus.DRAFT;

    // Timestamps
    @Column(name = "created_at", nullable = false)
    private OffsetDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private OffsetDateTime updatedAt;

    // 1:N relationship with addresses
    @OneToMany(
        mappedBy = "profile",
        cascade = CascadeType.ALL,
        orphanRemoval = true
    )
    private List<OrphanageAddress> addresses = new ArrayList<>();

    // 1:N relationship with facilities
    @OneToMany(
        mappedBy = "profile",
        cascade = CascadeType.ALL,
        orphanRemoval = true
    )
    private List<Facility> facilities = new ArrayList<>();

    // 1:N relationship with staff
    @OneToMany(
        mappedBy = "profile",
        cascade = CascadeType.ALL,
        orphanRemoval = true
    )
    private List<OrphanageStaff> staff = new ArrayList<>();

    // 1:1 relationship with logistics
    @OneToOne(
        mappedBy = "profile",
        cascade = CascadeType.ALL,
        orphanRemoval = true
    )
    private OrphanageLogistics logistics;

    // No-argument constructor
    public OrphanageProfile() {
    }

    // Getters and Setters

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public OrphanageRegistration getRegistration() {
        return registration;
    }

    public void setRegistration(OrphanageRegistration registration) {
        this.registration = registration;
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

    public List<OrphanageAddress> getAddresses() {
        return addresses;
    }

    public void setAddresses(List<OrphanageAddress> addresses) {
        this.addresses = addresses;
    }

    public List<Facility> getFacilities() {
        return facilities;
    }

    public void setFacilities(List<Facility> facilities) {
        this.facilities = facilities;
    }

    public List<OrphanageStaff> getStaff() {
        return staff;
    }

    public void setStaff(List<OrphanageStaff> staff) {
        this.staff = staff;
    }

    public OrphanageLogistics getLogistics() {
        return logistics;
    }

    public void setLogistics(OrphanageLogistics logistics) {
        this.logistics = logistics;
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

    // Lifecycle methods

    @PrePersist
    protected void onCreate() {
        OffsetDateTime now = OffsetDateTime.now();
        this.createdAt = now;
        this.updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = OffsetDateTime.now();
    }

}
