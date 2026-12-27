package com.example.commerce.controller;

import java.util.List;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.commerce.dto.OrphanageStaffRequest;
import com.example.commerce.dto.OrphanageStaffResponse;
import com.example.commerce.service.OrphanageStaffService;

@RestController
@RequestMapping("/api/orphanage-staff")
public class OrphanageStaffController {

    private final OrphanageStaffService staffService;

    public OrphanageStaffController(OrphanageStaffService staffService) {
        this.staffService = staffService;
    }

    @GetMapping("/profile/{profileId}")
    public ResponseEntity<List<OrphanageStaffResponse>> getStaffByProfileId(
            @PathVariable UUID profileId) {
        return ResponseEntity.ok(staffService.getStaffByProfileId(profileId));
    }

    @GetMapping("/registration/{registrationId}")
    public ResponseEntity<List<OrphanageStaffResponse>> getStaffByRegistrationId(
            @PathVariable UUID registrationId) {
        return ResponseEntity.ok(staffService.getStaffByRegistrationId(registrationId));
    }

    @PostMapping("/profile/{profileId}")
    public ResponseEntity<OrphanageStaffResponse> addStaffToProfile(
            @PathVariable UUID profileId,
            @RequestBody OrphanageStaffRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(staffService.addStaffToProfile(profileId, request));
    }

    @PostMapping("/registration/{registrationId}")
    public ResponseEntity<OrphanageStaffResponse> addStaffToRegistration(
            @PathVariable UUID registrationId,
            @RequestBody OrphanageStaffRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(staffService.addStaffToRegistration(registrationId, request));
    }

    @PutMapping("/{staffId}")
    public ResponseEntity<OrphanageStaffResponse> updateStaff(
            @PathVariable UUID staffId,
            @RequestBody OrphanageStaffRequest request) {
        return ResponseEntity.ok(staffService.updateStaff(staffId, request));
    }

    @DeleteMapping("/{staffId}")
    public ResponseEntity<Void> deleteStaff(@PathVariable UUID staffId) {
        staffService.deleteStaff(staffId);
        return ResponseEntity.noContent().build();
    }
}
