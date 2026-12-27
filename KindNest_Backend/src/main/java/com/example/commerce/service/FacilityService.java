package com.example.commerce.service;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.example.commerce.dto.FacilityRequest;
import com.example.commerce.dto.FacilityResponse;
import com.example.commerce.entity.Facility;
import com.example.commerce.entity.OrphanageProfile;
import com.example.commerce.enums.FacilityType;
import com.example.commerce.repository.FacilityRepository;
import com.example.commerce.repository.OrphanageProfileRepository;

import jakarta.transaction.Transactional;

@Service
@Transactional
public class FacilityService {

    private final FacilityRepository facilityRepository;
    private final OrphanageProfileRepository profileRepository;
    private final FileStorageService fileStorageService;

    public FacilityService(
            FacilityRepository facilityRepository,
            OrphanageProfileRepository profileRepository,
            FileStorageService fileStorageService) {

        this.facilityRepository = facilityRepository;
        this.profileRepository = profileRepository;
        this.fileStorageService = fileStorageService;
    }

    // =========================================================
    // CREATE FACILITY
    // =========================================================

    public FacilityResponse create(
            UUID registrationId,
            FacilityRequest request) {

        // Find orphanage profile using registration ID
        OrphanageProfile profile =
                profileRepository
                        .findByRegistration_Id(registrationId);

        if (profile == null) {
            throw new IllegalArgumentException(
                    "Orphanage profile not found");
        }

        // Create facility
        Facility facility = new Facility();

        // Attach facility to profile
        facility.setProfile(profile);

        facility.setName(request.getName());
        facility.setDescription(request.getDescription());
        facility.setFacilityType(
                request.getFacilityType() != null
                        ? request.getFacilityType()
                        : FacilityType.LIVING_SPACE);
        facility.setCapacity(request.getCapacity());
        facility.setAgeGroup(request.getAgeGroup());
        if (request.getPhotoUrl() != null) {
            facility.setPhotoUrl(request.getPhotoUrl());
        }

        if (request.getIsAccessible() != null) {
            facility.setIsAccessible(
                    request.getIsAccessible());
        } else {
            facility.setIsAccessible(false);
        }

        if (request.getIsPublished() != null) {
            facility.setIsPublished(
                    request.getIsPublished());
        } else {
            facility.setIsPublished(false);
        }

        Facility savedFacility =
                facilityRepository.save(facility);

        return toResponse(savedFacility);
    }

    // =========================================================
    // GET FACILITY BY ID
    // =========================================================

    public FacilityResponse getById(
            UUID facilityId) {

        Facility facility =
                findOrThrow(facilityId);

        return toResponse(facility);
    }

    // =========================================================
    // GET ALL FACILITIES BY REGISTRATION ID
    // =========================================================

    public List<FacilityResponse> getByRegistrationId(
            UUID registrationId) {

        // Find orphanage profile
        OrphanageProfile profile =
                profileRepository
                        .findByRegistration_Id(registrationId);

        if (profile == null) {
            return List.of();
        }

        // Find facilities belonging to this profile
        List<Facility> facilities =
                facilityRepository
                        .findByProfile_Id(profile.getId());

        List<FacilityResponse> responses =
                new ArrayList<>();

        for (Facility facility : facilities) {

            FacilityResponse response =
                    toResponse(facility);

            responses.add(response);
        }

        return responses;
    }

    // =========================================================
    // UPDATE FACILITY
    // =========================================================

    public FacilityResponse update(
            UUID registrationId,
            UUID facilityId,
            FacilityRequest request) {

        // Find orphanage profile
        OrphanageProfile profile =
                profileRepository
                        .findByRegistration_Id(registrationId);

        if (profile == null) {
            throw new IllegalArgumentException(
                    "Orphanage profile not found");
        }

        // Find facility
        Facility facility =
                findOrThrow(facilityId);

        // Make sure facility belongs to this orphanage
        if (!facility.getProfile()
                .getId()
                .equals(profile.getId())) {

            throw new IllegalArgumentException(
                    "Facility does not belong to this orphanage");
        }

        // Update facility details
        facility.setName(request.getName());
        facility.setDescription(request.getDescription());
        facility.setFacilityType(
                request.getFacilityType() != null
                        ? request.getFacilityType()
                        : FacilityType.LIVING_SPACE);
        facility.setCapacity(request.getCapacity());
        facility.setAgeGroup(request.getAgeGroup());
        if (request.getPhotoUrl() != null) {
            facility.setPhotoUrl(request.getPhotoUrl());
        }

        if (request.getIsAccessible() != null) {
            facility.setIsAccessible(
                    request.getIsAccessible());
        }

        if (request.getIsPublished() != null) {
            facility.setIsPublished(
                    request.getIsPublished());
        }

        Facility updatedFacility =
                facilityRepository.save(facility);

        return toResponse(updatedFacility);
    }

    // =========================================================
    // DELETE FACILITY
    // =========================================================

    public void delete(
            UUID registrationId,
            UUID facilityId) {

        // Find orphanage profile
        OrphanageProfile profile =
                profileRepository
                        .findByRegistration_Id(registrationId);

        if (profile == null) {
            throw new IllegalArgumentException(
                    "Orphanage profile not found");
        }

        // Find facility
        Facility facility =
                findOrThrow(facilityId);

        // Make sure facility belongs to this orphanage
        if (!facility.getProfile()
                .getId()
                .equals(profile.getId())) {

            throw new IllegalArgumentException(
                    "Facility does not belong to this orphanage");
        }

        // Delete facility photo from storage
        if (facility.getPhotoUrl() != null) {

            String storedFileName =
                    extractFileName(
                            facility.getPhotoUrl());

            try {
                fileStorageService.delete(
                        storedFileName);
            } catch (IOException e) {
                throw new IllegalStateException(
                        "Failed to delete facility photo",
                        e);
            }
        }

        // Delete facility from database
        facilityRepository.delete(facility);
    }

    // =========================================================
    // UPLOAD / UPDATE FACILITY PHOTO
    // =========================================================

    public FacilityResponse uploadPhoto(
            UUID registrationId,
            UUID facilityId,
            MultipartFile file) {

        // Find orphanage profile
        OrphanageProfile profile =
                profileRepository
                        .findByRegistration_Id(registrationId);

        if (profile == null) {
            throw new IllegalArgumentException(
                    "Orphanage profile not found");
        }

        // Find facility
        Facility facility =
                findOrThrow(facilityId);

        // Make sure facility belongs to this orphanage
        if (!facility.getProfile()
                .getId()
                .equals(profile.getId())) {

            throw new IllegalArgumentException(
                    "Facility does not belong to this orphanage");
        }

        // Store old photo URL
        String oldPhotoUrl =
                facility.getPhotoUrl();

        try {

            // Store new photo
            FileStorageService.StoredFile storedFile =
                    fileStorageService.store(file);

            // Store relative URL in database
            String photoUrl =
                    "/uploads/"
                            + storedFile.getStoredFileName();

            facility.setPhotoUrl(photoUrl);

            Facility updatedFacility =
                    facilityRepository.save(facility);

            // Delete old photo after successful update
            if (oldPhotoUrl != null) {

                String oldFileName =
                        extractFileName(oldPhotoUrl);

                fileStorageService.delete(
                        oldFileName);
            }

            return toResponse(updatedFacility);

        } catch (IOException e) {

            throw new IllegalStateException(
                    "Failed to upload facility photo",
                    e);
        }
    }

    // =========================================================
    // DELETE FACILITY PHOTO
    // =========================================================

    public FacilityResponse deletePhoto(
            UUID registrationId,
            UUID facilityId) {

        // Find orphanage profile
        OrphanageProfile profile =
                profileRepository
                        .findByRegistration_Id(registrationId);

        if (profile == null) {
            throw new IllegalArgumentException(
                    "Orphanage profile not found");
        }

        // Find facility
        Facility facility =
                findOrThrow(facilityId);

        // Make sure facility belongs to this orphanage
        if (!facility.getProfile()
                .getId()
                .equals(profile.getId())) {

            throw new IllegalArgumentException(
                    "Facility does not belong to this orphanage");
        }

        // Delete physical file
        if (facility.getPhotoUrl() != null) {

            String storedFileName =
                    extractFileName(
                            facility.getPhotoUrl());

            try {
                fileStorageService.delete(
                        storedFileName);

            } catch (IOException e) {

                throw new IllegalStateException(
                        "Failed to delete facility photo",
                        e);
            }
        }

        // Remove URL from database
        facility.setPhotoUrl(null);

        Facility updatedFacility =
                facilityRepository.save(facility);

        return toResponse(updatedFacility);
    }

    // =========================================================
    // FIND FACILITY
    // =========================================================

    private Facility findOrThrow(
            UUID facilityId) {

        return facilityRepository
                .findById(facilityId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Facility not found"));
    }

    // =========================================================
    // EXTRACT FILE NAME FROM URL
    // =========================================================

    private String extractFileName(
            String photoUrl) {

        if (photoUrl == null ||
                photoUrl.isBlank()) {

            return null;
        }

        int lastSlash =
                photoUrl.lastIndexOf("/");

        if (lastSlash >= 0) {
            return photoUrl.substring(
                    lastSlash + 1);
        }

        return photoUrl;
    }

    // =========================================================
    // ENTITY -> RESPONSE
    // =========================================================

    public static FacilityResponse toResponse(
            Facility facility) {

        FacilityResponse response =
                new FacilityResponse();

        response.setId(
                facility.getId());

        if (facility.getProfile() != null) {

            response.setProfileId(
                    facility.getProfile().getId());
        }

        response.setName(
                facility.getName());

        response.setDescription(
                facility.getDescription());

        response.setFacilityType(
                facility.getFacilityType());

        response.setCapacity(
                facility.getCapacity());

        response.setAgeGroup(
                facility.getAgeGroup());

        response.setPhotoUrl(
                facility.getPhotoUrl());

        response.setIsAccessible(
                facility.getIsAccessible());

        response.setIsPublished(
                facility.getIsPublished());

        return response;
    }
}

