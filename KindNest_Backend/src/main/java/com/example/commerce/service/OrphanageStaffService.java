package com.example.commerce.service;

import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;

import com.example.commerce.dto.OrphanageStaffRequest;
import com.example.commerce.dto.OrphanageStaffResponse;
import com.example.commerce.entity.OrphanageProfile;
import com.example.commerce.entity.OrphanageStaff;
import com.example.commerce.repository.OrphanageProfileRepository;
import com.example.commerce.repository.OrphanageStaffRepository;

import jakarta.transaction.Transactional;

@Service
public class OrphanageStaffService {

    private final OrphanageStaffRepository staffRepository;
    private final OrphanageProfileRepository profileRepository;

    public OrphanageStaffService(
            OrphanageStaffRepository staffRepository,
            OrphanageProfileRepository profileRepository) {
        this.staffRepository = staffRepository;
        this.profileRepository = profileRepository;
    }

    public List<OrphanageStaffResponse> getStaffByProfileId(UUID profileId) {
        return staffRepository.findByProfile_Id(profileId).stream()
                .map(OrphanageStaffService::toResponse)
                .toList();
    }

    public List<OrphanageStaffResponse> getStaffByRegistrationId(UUID registrationId) {
        return staffRepository.findByProfile_Registration_Id(registrationId).stream()
                .map(OrphanageStaffService::toResponse)
                .toList();
    }

    @Transactional
    public OrphanageStaffResponse addStaffToProfile(UUID profileId, OrphanageStaffRequest request) {
        OrphanageProfile profile = profileRepository.findById(profileId)
                .orElseThrow(() -> new IllegalArgumentException("Orphanage profile not found"));

        OrphanageStaff staff = new OrphanageStaff();
        staff.setProfile(profile);
        applyRequest(staff, request);

        return toResponse(staffRepository.save(staff));
    }

    @Transactional
    public OrphanageStaffResponse addStaffToRegistration(UUID registrationId, OrphanageStaffRequest request) {
        OrphanageProfile profile = profileRepository.findByRegistration_Id(registrationId);
        if (profile == null) {
            throw new IllegalArgumentException("Orphanage profile not found");
        }

        OrphanageStaff staff = new OrphanageStaff();
        staff.setProfile(profile);
        applyRequest(staff, request);

        return toResponse(staffRepository.save(staff));
    }

    @Transactional
    public OrphanageStaffResponse updateStaff(UUID staffId, OrphanageStaffRequest request) {
        OrphanageStaff staff = staffRepository.findById(staffId)
                .orElseThrow(() -> new IllegalArgumentException("Staff member not found"));

        applyRequest(staff, request);
        return toResponse(staffRepository.save(staff));
    }

    @Transactional
    public void deleteStaff(UUID staffId) {
        OrphanageStaff staff = staffRepository.findById(staffId)
                .orElseThrow(() -> new IllegalArgumentException("Staff member not found"));
        staffRepository.delete(staff);
    }

    public static void applyRequest(OrphanageStaff staff, OrphanageStaffRequest request) {
        if (request.getFirstName() != null && !request.getFirstName().isBlank()) {
            staff.setFirstName(request.getFirstName().trim());
            staff.setLastName(request.getLastName() != null ? request.getLastName().trim() : "");
        } else if (request.getName() != null && !request.getName().isBlank()) {
            String trimmed = request.getName().trim();
            int lastSpace = trimmed.lastIndexOf(' ');
            if (lastSpace > 0) {
                staff.setFirstName(trimmed.substring(0, lastSpace).trim());
                staff.setLastName(trimmed.substring(lastSpace + 1).trim());
            } else {
                staff.setFirstName(trimmed);
                staff.setLastName("");
            }
        } else if (staff.getFirstName() == null) {
            staff.setFirstName("");
            staff.setLastName("");
        }

        String roleValue = request.getDesignation() != null ? request.getDesignation() : request.getRole();
        if (roleValue != null) {
            staff.setDesignation(roleValue.trim());
        }

        String credentialsValue = request.getQualification() != null
                ? request.getQualification()
                : request.getCredentials();
        if (credentialsValue != null) {
            staff.setQualification(credentialsValue.trim());
        }

        if (request.getCompliance() != null) {
            staff.setCompliance(request.getCompliance().trim());
        }
        if (request.getUserId() != null) {
            staff.setUserId(request.getUserId());
        }
        if (request.getPhotoUrl() != null) {
            staff.setPhotoUrl(request.getPhotoUrl());
        }
        if (request.getIsLeadership() != null) {
            staff.setIsLeadership(request.getIsLeadership());
        }
        if (request.getIsActive() != null) {
            staff.setIsActive(request.getIsActive());
        }
    }

    public static OrphanageStaffResponse toResponse(OrphanageStaff staff) {
        OrphanageStaffResponse response = new OrphanageStaffResponse();
        response.setId(staff.getId());
        if (staff.getProfile() != null) {
            response.setProfileId(staff.getProfile().getId());
        }
        response.setUserId(staff.getUserId());
        response.setFirstName(staff.getFirstName());
        response.setLastName(staff.getLastName());

        String fullName = (staff.getFirstName() != null ? staff.getFirstName() : "")
                + (staff.getLastName() != null && !staff.getLastName().isBlank() ? " " + staff.getLastName() : "");
        response.setName(fullName.trim());

        response.setDesignation(staff.getDesignation());
        response.setRole(staff.getDesignation());
        response.setQualification(staff.getQualification());
        response.setCredentials(staff.getQualification());
        response.setCompliance(staff.getCompliance());
        response.setPhotoUrl(staff.getPhotoUrl());
        response.setIsLeadership(staff.getIsLeadership());
        response.setIsActive(staff.getIsActive());
        return response;
    }
}
