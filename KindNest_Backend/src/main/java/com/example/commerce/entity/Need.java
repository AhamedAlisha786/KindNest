package com.example.commerce.entity;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.util.UUID;

import com.example.commerce.enums.NeedCategory;
import com.example.commerce.enums.NeedRequestType;
import com.example.commerce.enums.NeedStatus;
import com.example.commerce.enums.NeedUrgency;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonProperty;

@Entity
@Table(name = "needs")
public class Need {

	@Id
	@GeneratedValue(strategy = GenerationType.UUID)
	private UUID id;

	@JsonBackReference
	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "orphanage_registration_id", nullable = false)
	private OrphanageRegistration orphanage;

	@JsonProperty("physicalFacilityAddress")
	public String getPhysicalFacilityAddress() {
		return orphanage != null ? orphanage.getPhysicalFacilityAddress() : null;
	}

	@Enumerated(EnumType.STRING)
	@Column(name = "request_type", nullable = false)
	private NeedRequestType requestType;

	@Column(name = "title", nullable = false, length = 255)
	private String title;

	@Enumerated(EnumType.STRING)
	@Column(name = "category", nullable = false)
	private NeedCategory category;

	@Column(name = "target_budget", nullable = false, precision = 12, scale = 2)
	private BigDecimal targetBudget;

	@Enumerated(EnumType.STRING)
	@Column(name = "urgency", nullable = false)
	private NeedUrgency urgency;

	@Column(name = "impact_statement", nullable = false, columnDefinition = "TEXT")
	private String impactStatement;

	@Column(name = "invoice_original_file_name")
	private String invoiceOriginalFileName;

	@Column(name = "invoice_stored_file_name")
	private String invoiceStoredFileName;

	@Column(name = "invoice_storage_path", columnDefinition = "TEXT")
	private String invoiceStoragePath;

	@Column(name = "invoice_content_type")
	private String invoiceContentType;

	@Column(name = "invoice_file_size")
	private Long invoiceFileSize;

	@Enumerated(EnumType.STRING)
	@Column(name = "status", nullable = false)
	private NeedStatus status = NeedStatus.PENDING;

	@Column(name = "created_at", nullable = false)
	private LocalDateTime createdAt;

	@Column(name = "updated_at")
	private OffsetDateTime updatedAt;

	@PrePersist
	public void onCreate() {
		this.createdAt = LocalDateTime.now();
		this.updatedAt = OffsetDateTime.now();
	}

	public Need() {

	}

	public void SetUUID(UUID id) {
		this.id = id;
	}

	public UUID getId() {
		return id;
	}

	public void setRequestType(NeedRequestType requestType) {
		this.requestType = requestType;
	}

	public NeedRequestType getRequestType() {
		return requestType;
	}

	public void setTitle(String title) {
		this.title = title;
	}

	public String getTitle() {
		return title;
	}

	public void SetinvoiceOriginalFileName(String invoiceOriginalFileName) {
		this.invoiceOriginalFileName = invoiceOriginalFileName;
	}

	public String getInvoiceOriginalFileName() {
		return invoiceOriginalFileName;
	}

	public void SetinvoiceStoredFileName(String invoiceStoredFileName) {
		this.invoiceStoredFileName = invoiceStoredFileName;
	}

	public String getInvoiceStoredFileName() {
		return invoiceStoredFileName;
	}

	public void SetinvoiceStoragePath(String invoiceStoragePath) {
		this.invoiceStoragePath = invoiceStoragePath;
	}

	public String getInvoiceStoragePath() {
		return invoiceStoragePath;
	}

	public void SetinvoiceContentType(String invoiceContentType) {
		this.invoiceContentType = invoiceContentType;
	}

	public String getInvoiceContentType() {
		return invoiceContentType;
	}

	public void SetinvoiceFileSize(Long invoiceFileSize) {
		this.invoiceFileSize = invoiceFileSize;
	}

	public Long getInvoiceFileSize() {
		return invoiceFileSize;
	}

	public void setStatus(NeedStatus status) {
		this.status = status;
	}

	public NeedStatus getStatus() {
		return status;
	}

	public void setCreatedAt(LocalDateTime createdAt) {
		this.createdAt = createdAt;
	}

	public LocalDateTime getCreatedAt() {
		return createdAt;
	}

	public void setUpdatedAt(OffsetDateTime updatedAt) {
		this.updatedAt = updatedAt;
	}

	public OffsetDateTime getUpdatedAt() {
		return updatedAt;
	}

	public void setOrphanage(OrphanageRegistration orphanage) {
		this.orphanage = orphanage;
	}

	public OrphanageRegistration getOrphanage() {
		return orphanage;
	}

	public void setTargetBudget(BigDecimal targetBudget) {
		this.targetBudget = targetBudget;
	}

	public BigDecimal getTargetBudget() {
		return targetBudget;
	}

	public void setUrgency(NeedUrgency urgency) {
		this.urgency = urgency;
	}

	public NeedUrgency getUrgency() {
		return urgency;
	}

	public void setImpactStatement(String impactStatement) {
		this.impactStatement = impactStatement;
	}

	public String getImpactStatement() {
		return impactStatement;
	}

	public void setCategory(NeedCategory category) {
		this.category = category;
	}

	public NeedCategory getCategory() {
		return category;
	}

}
