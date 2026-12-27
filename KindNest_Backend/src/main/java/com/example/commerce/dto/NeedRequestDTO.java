package com.example.commerce.dto;


import java.math.BigDecimal;

import com.example.commerce.enums.NeedCategory;
import com.example.commerce.enums.NeedRequestType;
import com.example.commerce.enums.NeedUrgency;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class NeedRequestDTO {

    @NotNull(message = "Request type is required")
    private NeedRequestType requestType;

    @NotBlank(message = "Title is required")
    @Size(max = 255, message = "Title must not exceed 255 characters")
    private String title;

    @NotNull(message = "Category is required")
    private NeedCategory category;

    @NotNull(message = "Target budget is required")
    @DecimalMin(value = "0.01", message = "Target budget must be greater than 0")
    @Digits(
        integer = 10,
        fraction = 2,
        message = "Target budget must have up to 10 integer digits and 2 decimal places"
    )
    private BigDecimal targetBudget;

    @NotNull(message = "Urgency is required")
    private NeedUrgency urgency;

    @NotBlank(message = "Impact statement is required")
    @Size(max = 5000, message = "Impact statement must not exceed 5000 characters")
    private String impactStatement;


    // Getters and Setters

    public NeedRequestType getRequestType() {
        return requestType;
    }

    public void setRequestType(NeedRequestType requestType) {
        this.requestType = requestType;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public NeedCategory getCategory() {
        return category;
    }

    public void setCategory(NeedCategory category) {
        this.category = category;
    }

    public BigDecimal getTargetBudget() {
        return targetBudget;
    }

    public void setTargetBudget(BigDecimal targetBudget) {
        this.targetBudget = targetBudget;
    }

    public NeedUrgency getUrgency() {
        return urgency;
    }

    public void setUrgency(NeedUrgency urgency) {
        this.urgency = urgency;
    }

    public String getImpactStatement() {
        return impactStatement;
    }

    public void setImpactStatement(String impactStatement) {
        this.impactStatement = impactStatement;
    }
}
