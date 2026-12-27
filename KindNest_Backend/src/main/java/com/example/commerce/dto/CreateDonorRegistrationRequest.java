package com.example.commerce.dto;

import java.util.HashSet;
import java.util.Set;

import com.example.commerce.enums.DonorCause;
import com.example.commerce.enums.GivingType;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class CreateDonorRegistrationRequest {

    @NotBlank(message = "First name is required")
    @Size(max = 100)
    private String firstName;

    @NotBlank(message = "Last name is required")
    @Size(max = 100)
    private String lastName;

    @NotBlank(message = "Email is required")
    @Email(message = "Please enter a valid email address")
    @Size(max = 255)
    private String email;

    @NotBlank(message = "Password is required")
    @Size(min = 8, max = 100)
    private String password;

    @NotBlank(message = "Password confirmation is required")
    private String confirmPassword;

    private Set<DonorCause> supportedCauses = new HashSet<>();

    @NotNull(message = "Giving preference is required")
    private GivingType givingType = GivingType.ONETIME;

    private Boolean taxReceiptsEnabled = true;

    private Boolean photoUpdatesEnabled = true;

    @AssertTrue(message = "You must accept the terms and policies")
    private Boolean termsAccepted;

    public CreateDonorRegistrationRequest() {
    }

    public String getFirstName() {
        return firstName;
    }

    public void setFirstName(String firstName) {
        this.firstName = firstName;
    }

    public String getLastName() {
        return lastName;
    }

    public void setLastName(String lastName) {
        this.lastName = lastName;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public String getConfirmPassword() {
        return confirmPassword;
    }

    public void setConfirmPassword(String confirmPassword) {
        this.confirmPassword = confirmPassword;
    }

    public Set<DonorCause> getSupportedCauses() {
        return supportedCauses;
    }

    public void setSupportedCauses(Set<DonorCause> supportedCauses) {
        this.supportedCauses = supportedCauses;
    }

    public GivingType getGivingType() {
        return givingType;
    }

    public void setGivingType(GivingType givingType) {
        this.givingType = givingType;
    }

    public Boolean getTaxReceiptsEnabled() {
        return taxReceiptsEnabled;
    }

    public void setTaxReceiptsEnabled(Boolean taxReceiptsEnabled) {
        this.taxReceiptsEnabled = taxReceiptsEnabled;
    }

    public Boolean getPhotoUpdatesEnabled() {
        return photoUpdatesEnabled;
    }

    public void setPhotoUpdatesEnabled(Boolean photoUpdatesEnabled) {
        this.photoUpdatesEnabled = photoUpdatesEnabled;
    }

    public Boolean getTermsAccepted() {
        return termsAccepted;
    }

    public void setTermsAccepted(Boolean termsAccepted) {
        this.termsAccepted = termsAccepted;
    }
}
