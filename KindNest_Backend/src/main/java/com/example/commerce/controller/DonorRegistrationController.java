package com.example.commerce.controller;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.example.commerce.dto.CreateDonorRegistrationRequest;
import com.example.commerce.entity.Donor;
import com.example.commerce.service.DonorRegistrationService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/donors")
public class DonorRegistrationController {

        private final DonorRegistrationService donorRegistrationService;

        public DonorRegistrationController(
                        DonorRegistrationService donorRegistrationService) {
                this.donorRegistrationService = donorRegistrationService;
        }

        @PostMapping("/register")
        public ResponseEntity<Map<String, Object>> registerDonor(
                        @Valid @RequestBody CreateDonorRegistrationRequest request) {
                Map<String, Object> response = new HashMap<>();

                try {
                        UUID donorId = donorRegistrationService.createDonor(request);

                        response.put("id", donorId);
                        response.put("status", "REGISTERED");
                        response.put(
                                        "message",
                                        "Donor account created successfully");

                        return ResponseEntity
                                        .status(HttpStatus.CREATED)
                                        .body(response);

                } catch (IllegalArgumentException exception) {
                        response.put("message", exception.getMessage());

                        return ResponseEntity
                                        .badRequest()
                                        .body(response);
                }
        }

        @GetMapping("/allDonors")
        public ResponseEntity<List<Donor>> getAllDonors() {
                List<Donor> donors = donorRegistrationService.getAllDonor();
                return ResponseEntity.ok(donors);
        }

        @GetMapping("/getDonorById/{id}")
        public ResponseEntity<Donor> getDonorById(@PathVariable UUID id) {

                Donor donor = donorRegistrationService.getDonorById(id);
                if (donor != null) {
                        return ResponseEntity.ok(donor);
                } else {
                        return ResponseEntity.notFound().build();
                }
        }
}