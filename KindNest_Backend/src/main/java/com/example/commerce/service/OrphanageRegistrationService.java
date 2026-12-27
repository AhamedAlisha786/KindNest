package com.example.commerce.service;

import java.io.IOException;
import java.time.OffsetDateTime;
import java.util.UUID;
import java.util.List;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.example.commerce.dto.CreateOrphanageRegistrationRequest;
import com.example.commerce.entity.OrphanageDocument;
import com.example.commerce.entity.OrphanageRegistration;
import com.example.commerce.enums.DocumentType;
import com.example.commerce.enums.RegistrationStatus;
import com.example.commerce.repository.OrphanageRegistrationRepository;

import jakarta.transaction.Transactional;

@Service
public class OrphanageRegistrationService {

    private final OrphanageRegistrationRepository registrationRepository;
    private final FileStorageService fileStorageService;
    private final PasswordEncoder passwordEncoder;

    public OrphanageRegistrationService(
            OrphanageRegistrationRepository registrationRepository,
            FileStorageService fileStorageService,PasswordEncoder passwordEncoder
    ) {
        this.registrationRepository = registrationRepository;
        this.fileStorageService = fileStorageService;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public UUID createRegistration(
            CreateOrphanageRegistrationRequest request,
            MultipartFile operatingLicense,
            MultipartFile taxExemptionLetter,
            MultipartFile facilitySafetyReport
    ) throws IOException {

        validateRequiredFile(
            operatingLicense,
            "Operating license is required"
        );

        validateRequiredFile(
            taxExemptionLetter,
            "Tax exemption letter is required"
        );

        if (registrationRepository.existsByOfficialWorkEmail(
                request.getOfficialWorkEmail()
        )) {
            throw new IllegalArgumentException(
                "A registration already exists for this email"
            );
        }

        if (registrationRepository.existsByRegistrationNumber(
                request.getRegistrationNumber()
        )) {
            throw new IllegalArgumentException(
                "A registration already exists for this registration number"
            );
        }

        OrphanageRegistration registration =
            new OrphanageRegistration();

        registration.setOfficialLegalName(
            request.getOfficialLegalName()
        );

        registration.setRegistrationNumber(
            request.getRegistrationNumber()
        );

        registration.setLicensedChildCapacity(
            request.getLicensedChildCapacity()
        );

        registration.setPhysicalFacilityAddress(
            request.getPhysicalFacilityAddress()
        );

        registration.setDirectorFullName(
            request.getDirectorFullName()
        );

        registration.setOfficialWorkEmail(
            request.getOfficialWorkEmail()
        );

        registration.setDirectPhoneNumber(
            request.getDirectPhoneNumber()
        );

        registration.setSafeguardingPolicyAccepted(
            request.getSafeguardingPolicyAccepted()
        );

        registration.setSafeguardingPolicyAcceptedAt(
            OffsetDateTime.now()
        );
        
        registration.setPasswordHash(
			passwordEncoder.encode(request.getPassword())
		);

        registration.setStatus(RegistrationStatus.UNDER_REVIEW);

        addDocument(
            registration,
            operatingLicense,
            DocumentType.OPERATING_LICENSE
        );

        addDocument(
            registration,
            taxExemptionLetter,
            DocumentType.TAX_EXEMPTION_LETTER
        );

        if (facilitySafetyReport != null &&
                !facilitySafetyReport.isEmpty()) {

            addDocument(
                registration,
                facilitySafetyReport,
                DocumentType.FACILITY_SAFETY_REPORT
            );
        }

        OrphanageRegistration savedRegistration =
            registrationRepository.save(registration);

        return savedRegistration.getId();
    }

    private void validateRequiredFile(
            MultipartFile file,
            String message
    ) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException(message);
        }
    }

    private void addDocument(
            OrphanageRegistration registration,
            MultipartFile file,
            DocumentType documentType
    ) throws IOException {

        validateFile(file);

        FileStorageService.StoredFile storedFile =
            fileStorageService.store(file);

        OrphanageDocument document =
            new OrphanageDocument();

        document.setDocumentType(documentType);
        document.setOriginalFileName(
            storedFile.getOriginalFileName()
        );
        document.setStoredFileName(
            storedFile.getStoredFileName()
        );
        document.setStoragePath(
            storedFile.getPath().toString()
        );
        document.setContentType(
            storedFile.getContentType()
        );
        document.setFileSize(
            storedFile.getSize()
        );
        document.setFileHash(
            storedFile.getHash()
        );

        registration.addDocument(document);
    }

    private void validateFile(MultipartFile file) {
        long maxFileSize = 10 * 1024 * 1024;

        if (file.getSize() > maxFileSize) {
            throw new IllegalArgumentException(
                "Each document must be smaller than 10 MB"
            );
        }

        String contentType = file.getContentType();

        boolean supported =
            "application/pdf".equals(contentType) ||
            "image/jpeg".equals(contentType) ||
            "image/png".equals(contentType);

        if (!supported) {
            throw new IllegalArgumentException(
                "Only PDF, JPG, JPEG, and PNG files are supported"
            );
        }
    }
    
    public OrphanageRegistration getRegistrationById(UUID id) {
		return registrationRepository.findById(id)
				.orElse(null);
	}
    
    
    public List<OrphanageRegistration> getAllRegistrations() {
        return registrationRepository.findByStatus(RegistrationStatus.APPROVED);
    }

    public Long getTotalChildrenCount() {
        return registrationRepository.getTotalChildCapacity();
    }   
    
    
    
}
