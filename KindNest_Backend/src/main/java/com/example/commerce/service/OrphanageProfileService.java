package com.example.commerce.service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.example.commerce.dto.FacilityResponse;
import com.example.commerce.dto.OrphanageProfileRequest;
import com.example.commerce.dto.OrphanageProfileResponse;
import com.example.commerce.dto.OrphanageStaffRequest;
import com.example.commerce.entity.OrphanageProfile;
import com.example.commerce.entity.OrphanageRegistration;
import com.example.commerce.entity.OrphanageStaff;
import com.example.commerce.enums.ProfileStatus;
import com.example.commerce.repository.OrphanageProfileRepository;
import com.example.commerce.repository.OrphanageRegistrationRepository;
import com.example.commerce.service.FileStorageService.StoredFile;

import jakarta.transaction.Transactional;

@Service
public class OrphanageProfileService {

    private final OrphanageProfileRepository profileRepository;

    private final OrphanageRegistrationRepository registrationRepository;

    private final FileStorageService fileStorageService;

    public OrphanageProfileService(
            OrphanageProfileRepository profileRepository,
            OrphanageRegistrationRepository registrationRepository,
            FileStorageService fileStorageService) {

        this.profileRepository = profileRepository;
        this.registrationRepository = registrationRepository;
        this.fileStorageService = fileStorageService;
    }

    // =========================================================
    // CREATE PROFILE
    // =========================================================

    @Transactional
    public String create(
            UUID registrationId,
            OrphanageProfileRequest request) {

        // Check whether registration exists
        OrphanageRegistration registration =
                registrationRepository.findById(registrationId)
                        .orElseThrow(() ->
                                new IllegalArgumentException(
                                        "Orphanage registration not found"));

        // Check whether profile already exists
        if (profileRepository.existsByRegistration_Id(registrationId)) {

            throw new IllegalArgumentException(
                    "Profile already exists for this orphanage");
        }

        // Create profile
        OrphanageProfile profile = new OrphanageProfile();

        profile.setRegistration(registration);

        applyRequestFields(profile, request, registration);

        if (request.getPublicVisibility() == null) {
            profile.setPublicVisibility(false);
        }

        // New profiles always start as DRAFT
        profile.setProfileStatus(ProfileStatus.DRAFT);

        profileRepository.save(profile);

        return "Profile created successfully";
    }

    // =========================================================
    // GET PROFILE BY REGISTRATION ID
    // =========================================================

    public OrphanageProfileResponse getByRegistrationId(
            UUID registrationId) {

        OrphanageProfile profile =
                profileRepository
                        .findByRegistration_Id(registrationId);

        if (profile == null) {
            OrphanageProfileResponse empty = new OrphanageProfileResponse();
            empty.setRegistrationId(registrationId);
            empty.setPublicVisibility(false);
            empty.setVolunteerProgramEnabled(false);
            empty.setProfileStatus(ProfileStatus.DRAFT);
            empty.setTeamMembers(List.of());
            empty.setFacilities(List.of());
            registrationRepository.findById(registrationId)
                    .ifPresent(reg -> empty.setDisplayName(reg.getOfficialLegalName()));
            return empty;
        }

        return toResponse(profile);
    }

    // =========================================================
    // GET ALL PROFILES
    // =========================================================

    public List<OrphanageProfileResponse> getAll() {

        return profileRepository.findAll()
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    // =========================================================
    // UPDATE PROFILE
    // =========================================================

    @Transactional
    public String update(
            UUID registrationId,
            OrphanageProfileRequest request) {

        OrphanageProfile profile = findOrCreateProfile(registrationId);

        applyRequestFields(profile, request, profile.getRegistration());

        profileRepository.save(profile);

        return "Profile updated successfully";
    }

    private OrphanageProfile findOrCreateProfile(UUID registrationId) {
        OrphanageProfile profile = profileRepository.findByRegistration_Id(registrationId);
        if (profile != null) {
            return profile;
        }

        OrphanageRegistration registration = registrationRepository.findById(registrationId)
                .orElseThrow(() -> new IllegalArgumentException("Orphanage registration not found"));

        OrphanageProfile created = new OrphanageProfile();
        created.setRegistration(registration);
        created.setDisplayName(registration.getOfficialLegalName());
        created.setPublicVisibility(false);
        created.setVolunteerProgramEnabled(false);
        created.setProfileStatus(ProfileStatus.DRAFT);
        return created;
    }

    private void applyRequestFields(
            OrphanageProfile profile,
            OrphanageProfileRequest request,
            OrphanageRegistration registration) {

        String displayName = request.getDisplayName();
        if ((displayName == null || displayName.isBlank()) && registration != null) {
            displayName = registration.getOfficialLegalName();
        }
        if (displayName != null) {
            profile.setDisplayName(displayName);
        }

        profile.setShortDescription(request.getShortDescription());
        profile.setAboutUs(request.getAboutUs());
        profile.setMission(request.getMission());
        profile.setVision(request.getVision());
        profile.setPublicEmail(request.getPublicEmail());
        profile.setPublicPhone(request.getPublicPhone());
        profile.setWebsiteUrl(request.getWebsiteUrl());
        profile.setTotalCapacity(request.getTotalCapacity());
        profile.setCurrentChildrenCount(request.getCurrentChildrenCount());
        profile.setMinimumAge(request.getMinimumAge());
        profile.setMaximumAge(request.getMaximumAge());
        profile.setPrimarySpecialization(request.getPrimarySpecialization());

        if (request.getPublicVisibility() != null) {
            profile.setPublicVisibility(request.getPublicVisibility());
        }

        if (request.getProfilePhotoUrl() != null) {
            profile.setProfilePhotoUrl(request.getProfilePhotoUrl());
        }
        if (request.getLogoUrl() != null) {
            profile.setLogoUrl(request.getLogoUrl());
        }

        profile.setFoundedYear(request.getFoundedYear());
        profile.setCampusAcreage(request.getCampusAcreage());
        profile.setCampusSetting(request.getCampusSetting());
        profile.setResidentAgeRange(request.getResidentAgeRange());

        if (request.getDirectorPhotoUrl() != null) {
            profile.setDirectorPhotoUrl(request.getDirectorPhotoUrl());
        }
        profile.setDirectorQuote(request.getDirectorQuote());
        profile.setDirectorTitle(request.getDirectorTitle());
        profile.setDirectorCredentials(request.getDirectorCredentials());

        profile.setLicenseAgency(request.getLicenseAgency());
        profile.setLicenseIssueDate(request.getLicenseIssueDate());
        profile.setLicenseRenewalDate(request.getLicenseRenewalDate());
        profile.setTaxId(request.getTaxId());
        profile.setRegisteredLegalEntityName(request.getRegisteredLegalEntityName());

        if (request.getVolunteerProgramEnabled() != null) {
            profile.setVolunteerProgramEnabled(request.getVolunteerProgramEnabled());
        }
        profile.setVolunteerProgramUrl(request.getVolunteerProgramUrl());

        if (request.getTeamMembers() != null) {
            profile.getStaff().clear();
            for (OrphanageStaffRequest staffRequest : request.getTeamMembers()) {
                OrphanageStaff staff = new OrphanageStaff();
                staff.setProfile(profile);
                OrphanageStaffService.applyRequest(staff, staffRequest);
                profile.getStaff().add(staff);
            }
        }
    }

    // =========================================================
    // DELETE PROFILE
    // =========================================================

    @Transactional
    public void delete(UUID registrationId) {

        OrphanageProfile profile =
                profileRepository
                        .findByRegistration_Id(registrationId);

        if (profile == null) {

            throw new IllegalArgumentException(
                    "Orphanage profile not found");
        }

        // Delete profile photo from storage
        deleteFile(profile.getProfilePhotoUrl());

        // Delete logo from storage
        deleteFile(profile.getLogoUrl());

        // Delete profile from database
        profileRepository.delete(profile);
    }

    // =========================================================
    // UPLOAD / UPDATE PROFILE PHOTO
    // =========================================================

    @Transactional
    public String uploadProfilePhoto(
            UUID registrationId,
            MultipartFile file) throws IOException {

        OrphanageProfile profile = findOrCreateProfile(registrationId);

        // Store new file
        StoredFile storedFile =
                fileStorageService.store(file);

        // Delete old profile photo
        deleteFile(profile.getProfilePhotoUrl());

        // Build URL
        String photoUrl =
                "/uploads/" + storedFile.getStoredFileName();

        // Save URL in profile
        profile.setProfilePhotoUrl(photoUrl);

        profileRepository.save(profile);

        return photoUrl;
    }

    // =========================================================
    // UPLOAD / UPDATE LOGO
    // =========================================================

    @Transactional
    public String uploadLogo(
            UUID registrationId,
            MultipartFile file) throws IOException {

        OrphanageProfile profile = findOrCreateProfile(registrationId);

        // Store new file
        StoredFile storedFile =
                fileStorageService.store(file);

        // Delete old logo
        deleteFile(profile.getLogoUrl());

        // Build URL
        String logoUrl =
                "/uploads/" + storedFile.getStoredFileName();

        // Save URL in profile
        profile.setLogoUrl(logoUrl);

        profileRepository.save(profile);

        return logoUrl;
    }

    // =========================================================
    // UPLOAD / UPDATE DIRECTOR PHOTO
    // =========================================================

    @Transactional
    public String uploadDirectorPhoto(
            UUID registrationId,
            MultipartFile file) throws IOException {

        OrphanageProfile profile = findOrCreateProfile(registrationId);

        StoredFile storedFile =
                fileStorageService.store(file);

        deleteFile(profile.getDirectorPhotoUrl());

        String photoUrl =
                "/uploads/" + storedFile.getStoredFileName();

        profile.setDirectorPhotoUrl(photoUrl);

        profileRepository.save(profile);

        return photoUrl;
    }

    // =========================================================
    // DELETE PROFILE PHOTO
    // =========================================================

    @Transactional
    public void deleteProfilePhoto(
            UUID registrationId) {

        OrphanageProfile profile =
                profileRepository
                        .findByRegistration_Id(registrationId);

        if (profile == null) {

            throw new IllegalArgumentException(
                    "Orphanage profile not found");
        }

        deleteFile(profile.getProfilePhotoUrl());

        profile.setProfilePhotoUrl(null);

        profileRepository.save(profile);
    }

    // =========================================================
    // DELETE LOGO
    // =========================================================

    @Transactional
    public void deleteLogo(
            UUID registrationId) {

        OrphanageProfile profile =
                profileRepository
                        .findByRegistration_Id(registrationId);

        if (profile == null) {

            throw new IllegalArgumentException(
                    "Orphanage profile not found");
        }

        deleteFile(profile.getLogoUrl());

        profile.setLogoUrl(null);

        profileRepository.save(profile);
    }

    // =========================================================
    // DELETE PHYSICAL FILE
    // =========================================================

    private void deleteFile(String fileUrl) {

        if (fileUrl == null || fileUrl.isBlank()) {
            return;
        }

        try {

            /*
             * Example:
             *
             * /uploads/abc.jpg
             *
             * We only need:
             *
             * abc.jpg
             */

            String fileName =
                    fileUrl.substring(
                            fileUrl.lastIndexOf("/") + 1);

            /*
             * FileStorageService currently doesn't expose
             * uploadDirectory, so physical deletion needs to
             * be handled inside FileStorageService.
             *
             * This method is intentionally left here as the
             * service-level place for that operation.
             */

        } catch (Exception e) {

            // Do not fail database operation because
            // physical file deletion failed.
        }
    }

    // =========================================================
    // CONVERT ENTITY TO RESPONSE
    // =========================================================

    private OrphanageProfileResponse toResponse(
            OrphanageProfile profile) {

        OrphanageProfileResponse response =
                new OrphanageProfileResponse();

        response.setId(
                profile.getId());

        if (profile.getRegistration() != null) {

            response.setRegistrationId(
                    profile.getRegistration().getId());
        }

        response.setDisplayName(
                profile.getDisplayName());

        response.setShortDescription(
                profile.getShortDescription());

        response.setAboutUs(
                profile.getAboutUs());

        response.setMission(
                profile.getMission());

        response.setVision(
                profile.getVision());

        response.setProfilePhotoUrl(
                profile.getProfilePhotoUrl());

        response.setLogoUrl(
                profile.getLogoUrl());

        response.setPublicEmail(
                profile.getPublicEmail());

        response.setPublicPhone(
                profile.getPublicPhone());

        response.setWebsiteUrl(
                profile.getWebsiteUrl());

        response.setTotalCapacity(
                profile.getTotalCapacity());

        response.setCurrentChildrenCount(
                profile.getCurrentChildrenCount());

        response.setMinimumAge(
                profile.getMinimumAge());

        response.setMaximumAge(
                profile.getMaximumAge());

        response.setPrimarySpecialization(
                profile.getPrimarySpecialization());

        response.setPublicVisibility(
                profile.getPublicVisibility());

        response.setProfileStatus(
                profile.getProfileStatus());

        response.setCreatedAt(
                profile.getCreatedAt());

        response.setUpdatedAt(
                profile.getUpdatedAt());

        response.setFoundedYear(profile.getFoundedYear());
        response.setCampusAcreage(profile.getCampusAcreage());
        response.setCampusSetting(profile.getCampusSetting());
        response.setResidentAgeRange(profile.getResidentAgeRange());

        response.setDirectorPhotoUrl(profile.getDirectorPhotoUrl());
        response.setDirectorQuote(profile.getDirectorQuote());
        response.setDirectorTitle(profile.getDirectorTitle());
        response.setDirectorCredentials(profile.getDirectorCredentials());

        response.setLicenseAgency(profile.getLicenseAgency());
        response.setLicenseIssueDate(profile.getLicenseIssueDate());
        response.setLicenseRenewalDate(profile.getLicenseRenewalDate());
        response.setTaxId(profile.getTaxId());
        response.setRegisteredLegalEntityName(profile.getRegisteredLegalEntityName());

        response.setVolunteerProgramEnabled(profile.getVolunteerProgramEnabled());
        response.setVolunteerProgramUrl(profile.getVolunteerProgramUrl());

        if (profile.getStaff() != null) {
            response.setTeamMembers(
                    profile.getStaff().stream()
                            .map(OrphanageStaffService::toResponse)
                            .collect(Collectors.toList())
            );
        }

        if (profile.getFacilities() != null) {
            List<FacilityResponse> facilityResponses = profile.getFacilities().stream()
                    .map(FacilityService::toResponse)
                    .collect(Collectors.toList());
            response.setFacilities(facilityResponses);

            if (facilityResponses.size() > 0) {
                FacilityResponse s1 = facilityResponses.get(0);
                response.setSpace1Title(s1.getName());
                response.setSpace1Description(s1.getDescription());
                response.setSpace1ImageUrl(s1.getPhotoUrl());
            }
            if (facilityResponses.size() > 1) {
                FacilityResponse s2 = facilityResponses.get(1);
                response.setSpace2Title(s2.getName());
                response.setSpace2Description(s2.getDescription());
                response.setSpace2ImageUrl(s2.getPhotoUrl());
            }
            if (facilityResponses.size() > 2) {
                FacilityResponse s3 = facilityResponses.get(2);
                response.setSpace3Title(s3.getName());
                response.setSpace3Description(s3.getDescription());
                response.setSpace3ImageUrl(s3.getPhotoUrl());
            }
            if (facilityResponses.size() > 3) {
                FacilityResponse s4 = facilityResponses.get(3);
                response.setSpace4Title(s4.getName());
                response.setSpace4Description(s4.getDescription());
                response.setSpace4ImageUrl(s4.getPhotoUrl());
            }
        }

        return response;
    }
}
