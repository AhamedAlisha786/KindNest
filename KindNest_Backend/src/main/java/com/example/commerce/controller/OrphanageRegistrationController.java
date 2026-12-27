 package com.example.commerce.controller;

import java.util.List;
import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;

import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.example.commerce.dto.CreateOrphanageRegistrationRequest;
import com.example.commerce.dto.OrphanageDirectoryResponse;
import com.example.commerce.entity.OrphanageRegistration;
import com.example.commerce.service.OrphanageRegistrationService;

import java.io.IOException;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/orphanage-registrations")
public class OrphanageRegistrationController {

    private final OrphanageRegistrationService registrationService;

    public OrphanageRegistrationController(
            OrphanageRegistrationService registrationService
    ) {
        this.registrationService = registrationService;
    }

    @PostMapping(
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<Map<String, Object>> createRegistration(

            @Valid
            @RequestPart("registration")
            CreateOrphanageRegistrationRequest request,

            @RequestPart("operatingLicense")
            MultipartFile operatingLicense,

            @RequestPart("taxExemptionLetter")
            MultipartFile taxExemptionLetter,

            @RequestPart(
                    value = "facilitySafetyReport",
                    required = false
            )
            MultipartFile facilitySafetyReport

    ) throws IOException {

        UUID registrationId =
                registrationService.createRegistration(
                        request,
                        operatingLicense,
                        taxExemptionLetter,
                        facilitySafetyReport
                );

        Map<String, Object> response =
                new HashMap<>();

        response.put("id", registrationId);
        response.put("status", "SUBMITTED");
        response.put(
                "message",
                "Your institution has been submitted for verification."
        );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }
    
    @GetMapping("/getOrphanageById/{id}")
    public ResponseEntity<OrphanageRegistration> getOrphanageById(@PathVariable UUID id){
    	OrphanageRegistration orphanage = registrationService.getRegistrationById(id);
    	return ResponseEntity.status(HttpStatus.ACCEPTED).body(orphanage);
				
    }

    @GetMapping("/allOrphanages")
    public ResponseEntity<List<OrphanageDirectoryResponse>> getAllOrphanages() {
        List<OrphanageDirectoryResponse> orphanages =
                registrationService.getAllRegistrations().stream()
                        .map(OrphanageDirectoryResponse::new)
                        .toList();
        return ResponseEntity.ok(orphanages);
    }

    @GetMapping("/total-children")
    public ResponseEntity<Map<String, Long>> getTotalChildren() {
        return ResponseEntity.ok(
                Map.of("totalChildren", registrationService.getTotalChildrenCount())
        );
    }
}
