package com.example.commerce.controller;

import java.io.IOException;
import java.util.List;
import java.util.Map;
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

import com.example.commerce.dto.OrphanageProfileRequest;
import com.example.commerce.dto.OrphanageProfileResponse;
import com.example.commerce.service.OrphanageProfileService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/orphanage-profiles")
public class OrphanageProfileController {

    private final OrphanageProfileService profileService;

    public OrphanageProfileController(OrphanageProfileService profileService) {
        this.profileService = profileService;
    }

    @PostMapping("/{registrationId}")
    public ResponseEntity<Map<String, String>> createProfile(
            @PathVariable UUID registrationId,
            @Valid @RequestBody OrphanageProfileRequest request) {
        String message = profileService.create(registrationId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("message", message));
    }

    @GetMapping("/{registrationId}")
    public ResponseEntity<OrphanageProfileResponse> getProfileByRegistrationId(
            @PathVariable UUID registrationId) {
        return ResponseEntity.ok(profileService.getByRegistrationId(registrationId));
    }

    @GetMapping
    public ResponseEntity<List<OrphanageProfileResponse>> getAllProfiles() {
        return ResponseEntity.ok(profileService.getAll());
    }

    @PutMapping("/{registrationId}")
    public ResponseEntity<Map<String, String>> updateProfile(
            @PathVariable UUID registrationId,
            @RequestBody OrphanageProfileRequest request) {
        String message = profileService.update(registrationId, request);
        return ResponseEntity.ok(Map.of("message", message));
    }

    @DeleteMapping("/{registrationId}")
    public ResponseEntity<Void> deleteProfile(@PathVariable UUID registrationId) {
        profileService.delete(registrationId);
        return ResponseEntity.noContent().build();
    }

    @PostMapping(
            value = "/{registrationId}/profile-photo",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Map<String, String>> uploadProfilePhoto(
            @PathVariable UUID registrationId,
            @RequestParam("file") MultipartFile file) throws IOException {
        String photoUrl = profileService.uploadProfilePhoto(registrationId, file);
        return ResponseEntity.ok(Map.of("url", photoUrl));
    }

    @PostMapping(
            value = "/{registrationId}/logo",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Map<String, String>> uploadLogo(
            @PathVariable UUID registrationId,
            @RequestParam("file") MultipartFile file) throws IOException {
        String logoUrl = profileService.uploadLogo(registrationId, file);
        return ResponseEntity.ok(Map.of("url", logoUrl));
    }

    @PostMapping(
            value = "/{registrationId}/director-photo",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Map<String, String>> uploadDirectorPhoto(
            @PathVariable UUID registrationId,
            @RequestParam("file") MultipartFile file) throws IOException {
        String photoUrl = profileService.uploadDirectorPhoto(registrationId, file);
        return ResponseEntity.ok(Map.of("url", photoUrl));
    }

    @DeleteMapping("/{registrationId}/profile-photo")
    public ResponseEntity<Void> deleteProfilePhoto(@PathVariable UUID registrationId) {
        profileService.deleteProfilePhoto(registrationId);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{registrationId}/logo")
    public ResponseEntity<Void> deleteLogo(@PathVariable UUID registrationId) {
        profileService.deleteLogo(registrationId);
        return ResponseEntity.noContent().build();
    }
}
