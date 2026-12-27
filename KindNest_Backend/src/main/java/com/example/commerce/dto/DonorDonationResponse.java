package com.example.commerce.dto;

import java.math.BigDecimal;
import java.util.UUID;
import com.example.commerce.enums.PaymentStatus;

public class DonorDonationResponse {
    private UUID donationId;
    private UUID donorId;
    private UUID needId;
    private String needTitle;
    private BigDecimal amount;
    private String currency;
    private PaymentStatus paymentStatus;

    public DonorDonationResponse(UUID donationId, UUID donorId, UUID needId, String needTitle, BigDecimal amount,
            String currency, PaymentStatus paymentStatus) {
        this.donationId = donationId;
        this.donorId = donorId;
        this.needId = needId;
        this.needTitle = needTitle;
        this.amount = amount;
        this.currency = currency;
        this.paymentStatus = paymentStatus;
    }

    public DonorDonationResponse() {

    }

    public UUID getDonationId() {
        return donationId;
    }

    public void setDonationId(UUID donationId) {
        this.donationId = donationId;
    }

    public UUID getDonorId() {
        return donorId;
    }

    public void setDonorId(UUID donorId) {
        this.donorId = donorId;
    }

    public UUID getNeedId() {
        return needId;
    }

    public void setNeedId(UUID needId) {
        this.needId = needId;
    }

    public String getNeedTitle() {
        return needTitle;
    }

    public void setNeedTitle(String needTitle) {
        this.needTitle = needTitle;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public void setAmount(BigDecimal amount) {
        this.amount = amount;
    }

    public String getCurrency() {
        return currency;
    }

    public void setCurrency(String currency) {
        this.currency = currency;
    }

    public PaymentStatus getPaymentStatus() {
        return paymentStatus;
    }

    public void setPaymentStatus(PaymentStatus paymentStatus) {
        this.paymentStatus = paymentStatus;
    }

}
