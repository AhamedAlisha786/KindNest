package com.example.commerce.dto;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

public class AdminRegistrationResponse {
	 
    private UUID id;
    private String officialLegalName;
    private String registrationNumber;
    private Integer licensedChildCapacity;
    private String physicalFacilityAddress;
    private String directorFullName;
    private String officialWorkEmail;
    private String directPhoneNumber;
    private Boolean safeguardingPolicyAccepted;
    private OffsetDateTime safeguardingPolicyAcceptedAt;
    private String status;
    private List<DocumentResponse> documents;
 
    public static class DocumentResponse {
        private UUID id;
        private String documentType;
        private String originalFileName;
        private String contentType;
        private long fileSize;
        private String status;
        private String url; // e.g. http://localhost:8080/files/<storedFileName>
 
        public DocumentResponse(UUID id, String documentType, String originalFileName,
                                String contentType, long fileSize, String status, String url) {
            this.id = id;
            this.documentType = documentType;
            this.originalFileName = originalFileName;
            this.contentType = contentType;
            this.fileSize = fileSize;
            this.status = status;
            this.url = url;
        }
 
        public UUID getId() { return id; }
        public String getDocumentType() { return documentType; }
        public String getOriginalFileName() { return originalFileName; }
        public String getContentType() { return contentType; }
        public long getFileSize() { return fileSize; }
        public String getStatus() { return status; }
        public String getUrl() { return url; }
    }
 
    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public String getOfficialLegalName() { return officialLegalName; }
    public void setOfficialLegalName(String v) { this.officialLegalName = v; }
    public String getRegistrationNumber() { return registrationNumber; }
    public void setRegistrationNumber(String v) { this.registrationNumber = v; }
    public Integer getLicensedChildCapacity() { return licensedChildCapacity; }
    public void setLicensedChildCapacity(Integer v) { this.licensedChildCapacity = v; }
    public String getPhysicalFacilityAddress() { return physicalFacilityAddress; }
    public void setPhysicalFacilityAddress(String v) { this.physicalFacilityAddress = v; }
    public String getDirectorFullName() { return directorFullName; }
    public void setDirectorFullName(String v) { this.directorFullName = v; }
    public String getOfficialWorkEmail() { return officialWorkEmail; }
    public void setOfficialWorkEmail(String v) { this.officialWorkEmail = v; }
    public String getDirectPhoneNumber() { return directPhoneNumber; }
    public void setDirectPhoneNumber(String v) { this.directPhoneNumber = v; }
    public Boolean getSafeguardingPolicyAccepted() { return safeguardingPolicyAccepted; }
    public void setSafeguardingPolicyAccepted(Boolean v) { this.safeguardingPolicyAccepted = v; }
    public OffsetDateTime getSafeguardingPolicyAcceptedAt() { return safeguardingPolicyAcceptedAt; }
    public void setSafeguardingPolicyAcceptedAt(OffsetDateTime v) { this.safeguardingPolicyAcceptedAt = v; }
    public String getStatus() { return status; }
    public void setStatus(String v) { this.status = v; }
    public List<DocumentResponse> getDocuments() { return documents; }
    public void setDocuments(List<DocumentResponse> v) { this.documents = v; }
}
