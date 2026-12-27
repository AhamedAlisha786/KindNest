package com.example.commerce.controller;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.commerce.dto.CreateDonationRequest;
import com.example.commerce.dto.DonationPaymentResponse;
import com.example.commerce.dto.VerifyDonationPaymentRequest;
import com.example.commerce.entity.Donation;
import com.example.commerce.service.DonationService;
import com.example.commerce.dto.DonorDonationResponse;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/donations")
public class DonationController {

        private final DonationService donationService;

        public DonationController(DonationService donationService) {
                this.donationService = donationService;
        }

        @PostMapping
        public ResponseEntity<DonationPaymentResponse> createDonation(
                        @Valid @RequestBody CreateDonationRequest request) throws Exception {
                DonationPaymentResponse response = donationService.createDonation(
                                request.getDonorId(),
                                request.getNeedId(),
                                request.getAmount());

                return ResponseEntity.status(HttpStatus.CREATED).body(response);
        }

        @PostMapping("/verify-payment")
        public ResponseEntity<String> verifyPayment(
                        @Valid @RequestBody VerifyDonationPaymentRequest request) throws Exception {
                String response = donationService.verifyPayment(
                                request.getDonationId(),
                                request.getRazorpayOrderId(),
                                request.getRazorpayPaymentId(),
                                request.getRazorpaySignature());

                return ResponseEntity.ok(response);
        }

        @PostMapping("/{donationId}/demo")
        public ResponseEntity<Map<String, Object>> recordDemoDonation(
                        @PathVariable UUID donationId) {
                if (!donationService.isDemoDonationsEnabled()) {
                        return ResponseEntity.notFound().build();
                }

                donationService.recordDemoDonation(donationId);
                return ResponseEntity.ok(Map.of(
                                "status", "PENDING",
                                "demo", true,
                                "message", "Demo record saved. No payment was made."));
        }

        @GetMapping("/{donationId}")
        public ResponseEntity<Donation> getDonationById(
                        @PathVariable UUID donationId) {
                Donation donation = donationService.getDonationById(donationId);
                return donation == null
                                ? ResponseEntity.notFound().build()
                                : ResponseEntity.ok(donation);
        }

        @GetMapping("/donor/{donorId}")
        public ResponseEntity<List<DonorDonationResponse>> getDonationsByDonor(
                        @PathVariable UUID donorId) {
                return ResponseEntity.ok(
                                donationService.getDonationsByDonor(donorId));
        }

        @GetMapping("/donor/{donorId}/total")
        public ResponseEntity<BigDecimal> getTotalSuccessfulAmountByDonor(
                        @PathVariable UUID donorId) {
                return ResponseEntity.ok(
                                donationService.getTotalSuccessfulAmountByDonor(donorId));
        }

        @GetMapping("/need/{needId}")
        public ResponseEntity<List<Donation>> getDonationsByNeed(
                        @PathVariable UUID needId) {
                return ResponseEntity.ok(
                                donationService.getDonationsByNeed(needId));
        }

        @GetMapping("/need/{needId}/successful")
        public ResponseEntity<List<Donation>> getSuccessfulDonationsByNeed(
                        @PathVariable UUID needId) {
                return ResponseEntity.ok(
                                donationService.getSuccessfulDonationsByNeed(needId));
        }

        @GetMapping("/need/{needId}/total")
        public ResponseEntity<BigDecimal> getTotalSuccessfulAmount(
                        @PathVariable UUID needId) {
                return ResponseEntity.ok(
                                donationService.getTotalSuccessfulAmount(needId));
        }

        @ExceptionHandler(IllegalArgumentException.class)
        public ResponseEntity<Map<String, String>> handleIllegalArgument(
                        IllegalArgumentException ex) {
                return ResponseEntity.badRequest().body(Map.of("message", ex.getMessage()));
        }
}
