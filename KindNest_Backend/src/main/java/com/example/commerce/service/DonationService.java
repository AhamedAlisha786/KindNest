package com.example.commerce.service;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import com.example.commerce.dto.DonationPaymentResponse;
import com.example.commerce.entity.Donation;
import com.example.commerce.entity.Donor;
import com.example.commerce.entity.Need;
import com.example.commerce.enums.PaymentStatus;
import com.example.commerce.repository.DonationRepository;
import com.example.commerce.repository.DonorRepository;
import com.example.commerce.repository.NeedRepository;
import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import com.razorpay.Utils;
import jakarta.transaction.Transactional;
import com.example.commerce.dto.DonorDonationResponse;

@Service
@Transactional
public class DonationService {

        private final DonationRepository donationRepository;
        private final DonorRepository donorRepository;
        private final NeedRepository needRepository;

        private final String razorpayKeyId;
        private final String razorpayKeySecret;
        private final boolean demoDonationsEnabled;

        public DonationService(
                        DonationRepository donationRepository,
                        DonorRepository donorRepository,
                        NeedRepository needRepository,
                        @Value("${razorpay.key-id}") String razorpayKeyId,
                        @Value("${razorpay.key-secret}") String razorpayKeySecret,
                        @Value("${kindnest.donations.demo-mode:false}") boolean demoDonationsEnabled) {

                this.donationRepository = donationRepository;
                this.donorRepository = donorRepository;
                this.needRepository = needRepository;
                this.razorpayKeyId = razorpayKeyId;
                this.razorpayKeySecret = razorpayKeySecret;
                this.demoDonationsEnabled = demoDonationsEnabled;
        }

        // =========================================================
        // CREATE DONATION + CREATE RAZORPAY ORDER
        // =========================================================

        public DonationPaymentResponse createDonation(
                        UUID donorId,
                        UUID needId,
                        BigDecimal amount) throws Exception {

                // -----------------------------------------------------
                // 1. Validate amount
                // -----------------------------------------------------

                if (amount == null) {
                        throw new IllegalArgumentException(
                                        "Donation amount is required");
                }

                if (amount.compareTo(BigDecimal.ZERO) <= 0) {
                        throw new IllegalArgumentException(
                                        "Donation amount must be greater than zero");
                }

                // -----------------------------------------------------
                // 2. Find donor
                // -----------------------------------------------------

                Donor donor = donorRepository.findById(donorId).orElse(null);

                // -----------------------------------------------------
                // 3. Find need
                // -----------------------------------------------------

                Need need = needRepository.findById(needId).orElse(null);

                // -----------------------------------------------------
                // -----------------------------------------------------
                // 5. Convert rupees to paise
                //
                // ₹100 = 10000 paise
                // -----------------------------------------------------

                int amountInPaise = amount
                                .multiply(BigDecimal.valueOf(100))
                                .intValueExact();

                if (amountInPaise < 100) {
                        throw new IllegalArgumentException(
                                        "Minimum donation amount is ₹1 (100 paise)");
                }

                // -----------------------------------------------------
                // 6. Create Razorpay order request
                // -----------------------------------------------------

                JSONObject orderRequest = new JSONObject();

                orderRequest.put(
                                "amount",
                                amountInPaise);

                orderRequest.put(
                                "currency",
                                "INR");

                orderRequest.put(
                                "receipt",
                                "donation_" + UUID.randomUUID());

                // -----------------------------------------------------
                // 7. Create Razorpay order
                // -----------------------------------------------------

                String razorpayOrderId;
                if (isDemoDonationsEnabled()) {
                        // Demo donations must not call Razorpay or imply that a payment occurred.
                        razorpayOrderId = "demo_order_" + UUID.randomUUID();
                } else {
                        if (razorpayKeyId.isBlank() || razorpayKeySecret.isBlank()) {
                                throw new IllegalStateException(
                                                "Razorpay credentials are missing. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET.");
                        }

                        RazorpayClient razorpayClient = new RazorpayClient(razorpayKeyId, razorpayKeySecret);
                        Order razorpayOrder = razorpayClient.orders.create(orderRequest);
                        razorpayOrderId = razorpayOrder.get("id");
                }

                // -----------------------------------------------------
                // 8. Create Donation entity
                // -----------------------------------------------------

                Donation donation = new Donation();

                donation.setDonor(donor);
                donation.setNeed(need);
                donation.setOrphanageId(need.getOrphanage().getId());
                donation.setAmount(amount);
                donation.setCurrency("INR");

                donation.setRazorpayOrderId(
                                razorpayOrderId);

                donation.setPaymentStatus(
                                PaymentStatus.CREATED);

                // -----------------------------------------------------
                // 9. Save Donation
                // -----------------------------------------------------

                Donation savedDonation = donationRepository.save(donation);

                // -----------------------------------------------------
                // 10. Prepare response for frontend
                // -----------------------------------------------------

                DonationPaymentResponse response = new DonationPaymentResponse();

                response.setDonationId(
                                savedDonation.getId());

                response.setRazorpayOrderId(
                                razorpayOrderId);

                response.setAmount(
                                amountInPaise);

                response.setCurrency("INR");

                response.setRazorpayKeyId(
                                razorpayKeyId);

                return response;
        }

        public boolean isDemoDonationsEnabled() {
                return demoDonationsEnabled;
        }

        public void recordDemoDonation(UUID donationId) {
                if (!isDemoDonationsEnabled()) {
                        throw new IllegalStateException("Demo donations are disabled.");
                }

                Donation donation = donationRepository.findById(donationId)
                                .orElseThrow(() -> new IllegalArgumentException("Donation order was not found."));

                if (donation.getPaymentStatus() != PaymentStatus.CREATED) {
                        throw new IllegalStateException("Only an unpaid donation order can be recorded as demo.");
                }

                donation.setPaymentStatus(PaymentStatus.PENDING);
                donationRepository.save(donation);
        }

        // =========================================================
        // VERIFY RAZORPAY PAYMENT
        // =========================================================

        public String verifyPayment(
                        UUID donationId,
                        String razorpayOrderId,
                        String razorpayPaymentId,
                        String razorpaySignature) throws Exception {

                // -----------------------------------------------------
                // 1. Find donation
                // -----------------------------------------------------

                Donation donation = donationRepository.findById(donationId)
                                .orElseThrow(() -> new IllegalArgumentException("Donation order was not found"));

                // -----------------------------------------------------
                // 2. Make sure order ID matches our donation
                // -----------------------------------------------------

                if (!donation.getRazorpayOrderId()
                                .equals(razorpayOrderId)) {

                        throw new IllegalArgumentException(
                                        "Razorpay order ID does not match donation");
                }

                // -----------------------------------------------------
                // 3. Create signature data
                //
                // Razorpay uses:
                //
                // order_id + "|" + payment_id
                // -----------------------------------------------------

                String signatureData = razorpayOrderId
                                + "|"
                                + razorpayPaymentId;

                // -----------------------------------------------------
                // 4. Verify Razorpay signature
                // -----------------------------------------------------

                boolean signatureValid = Utils.verifySignature(
                                signatureData,
                                razorpaySignature,
                                razorpayKeySecret);

                // -----------------------------------------------------
                // 5. Payment failed / invalid signature
                // -----------------------------------------------------

                if (!signatureValid) {

                        donation.setPaymentStatus(
                                        PaymentStatus.FAILED);

                        donationRepository.save(donation);

                        throw new IllegalArgumentException(
                                        "Razorpay payment verification failed");
                }

                // -----------------------------------------------------
                // 6. Payment successful
                // -----------------------------------------------------

                donation.setRazorpayPaymentId(
                                razorpayPaymentId);

                donation.setRazorpaySignature(
                                razorpaySignature);

                donation.setPaymentStatus(
                                PaymentStatus.SUCCESS);

                Donation updatedDonation = donationRepository.save(donation);

                // -----------------------------------------------------
                // 7. Return response
                // -----------------------------------------------------

                return "it is successful payment and donation is updated with payment details";
        }

        // =========================================================
        // GET DONATION BY ID
        // =========================================================

        @Transactional
        public Donation getDonationById(UUID donationId) {

                return donationRepository.findById(donationId).orElse(null);
        }

        // =========================================================
        // GET ALL DONATIONS BY DONOR
        // =========================================================

        @Transactional
        public List<DonorDonationResponse> getDonationsByDonor(
                        UUID donorId) {

                return donationRepository.findByDonor_Id(donorId)
                                .stream()
                                .map(d -> new DonorDonationResponse(
                                                d.getId(),
                                                d.getDonor().getId(),
                                                d.getNeed().getId(),
                                                d.getNeed().getTitle(),
                                                d.getAmount(),
                                                d.getCurrency(),
                                                d.getPaymentStatus()))
                                .toList();

        }

        // =========================================================
        // GET ALL DONATIONS FOR A NEED
        // =========================================================

        @Transactional
        public List<Donation> getDonationsByNeed(
                        UUID needId) {

                return donationRepository
                                .findByNeed_Id(needId);
        }

        // =========================================================
        // GET SUCCESSFUL DONATIONS FOR A NEED
        // =========================================================

        @Transactional
        public List<Donation> getSuccessfulDonationsByNeed(
                        UUID needId) {

                return donationRepository
                                .findByNeed_IdAndPaymentStatus(
                                                needId,
                                                PaymentStatus.SUCCESS);
        }

        // =========================================================
        // CALCULATE TOTAL SUCCESSFUL DONATIONS
        // =========================================================

        @Transactional
        public BigDecimal getTotalSuccessfulAmount(
                        UUID needId) {

                BigDecimal total = donationRepository
                                .sumSuccessfulDonationsByNeed(
                                                needId,
                                                PaymentStatus.SUCCESS);

                if (total == null) {
                        return BigDecimal.ZERO;
                }

                return total;
        }

        // =========================================================
        // CALCULATE TOTAL SUCCESSFUL DONATIONS BY DONOR
        // =========================================================

        @Transactional
        public BigDecimal getTotalSuccessfulAmountByDonor(UUID donorId) {
                return donationRepository.sumSuccessfulDonationsByDonor(
                                donorId,
                                PaymentStatus.SUCCESS);
        }
}
