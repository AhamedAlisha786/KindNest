package com.example.commerce.controller;

import java.util.List;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.example.commerce.dto.FacilityRequest;
import com.example.commerce.dto.FacilityResponse;
import com.example.commerce.enums.FacilityType;
import com.example.commerce.service.FacilityService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/facilities")
public class FacilityController {

    private final FacilityService facilityService;

    public FacilityController(FacilityService facilityService) {
        this.facilityService = facilityService;
    }

    @PostMapping("/{registrationId}")
    public ResponseEntity<FacilityResponse> createFacility(
            @PathVariable UUID registrationId,
            @Valid @RequestBody FacilityRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(facilityService.create(registrationId, request));
    }

    @PostMapping(
            value = "/{registrationId}/upload",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<FacilityResponse> createFacilityWithPhoto(
            @PathVariable UUID registrationId,
            @RequestParam("name") String name,
            @RequestParam(value = "description", required = false) String description,
            @RequestParam(value = "facilityType", required = false) FacilityType facilityType,
            @RequestParam(value = "file", required = false) MultipartFile file) {
        FacilityRequest request = new FacilityRequest();
        request.setName(name);
        request.setDescription(description);
        request.setFacilityType(facilityType);

        FacilityResponse created = facilityService.create(registrationId, request);
        if (file != null && !file.isEmpty()) {
            created = facilityService.uploadPhoto(registrationId, created.getId(), file);
        }
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping("/registration/{registrationId}")
    public ResponseEntity<List<FacilityResponse>> getFacilitiesByRegistrationId(
            @PathVariable UUID registrationId) {
        return ResponseEntity.ok(facilityService.getByRegistrationId(registrationId));
    }

    @GetMapping("/{facilityId}")
    public ResponseEntity<FacilityResponse> getFacilityById(
            @PathVariable UUID facilityId) {
        return ResponseEntity.ok(facilityService.getById(facilityId));
    }

    @PutMapping("/{registrationId}/{facilityId}")
    public ResponseEntity<FacilityResponse> updateFacility(
            @PathVariable UUID registrationId,
            @PathVariable UUID facilityId,
            @Valid @RequestBody FacilityRequest request) {
        return ResponseEntity.ok(facilityService.update(registrationId, facilityId, request));
    }

    @DeleteMapping("/{registrationId}/{facilityId}")
    public ResponseEntity<Void> deleteFacility(
            @PathVariable UUID registrationId,
            @PathVariable UUID facilityId) {
        facilityService.delete(registrationId, facilityId);
        return ResponseEntity.noContent().build();
    }

    @PostMapping(
            value = "/{registrationId}/{facilityId}/photo",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<FacilityResponse> uploadFacilityPhoto(
            @PathVariable UUID registrationId,
            @PathVariable UUID facilityId,
            @RequestParam("file") MultipartFile file) {
        return ResponseEntity.ok(facilityService.uploadPhoto(registrationId, facilityId, file));
    }

    @DeleteMapping("/{registrationId}/{facilityId}/photo")
    public ResponseEntity<FacilityResponse> deleteFacilityPhoto(
            @PathVariable UUID registrationId,
            @PathVariable UUID facilityId) {
        return ResponseEntity.ok(facilityService.deletePhoto(registrationId, facilityId));
    }
}
