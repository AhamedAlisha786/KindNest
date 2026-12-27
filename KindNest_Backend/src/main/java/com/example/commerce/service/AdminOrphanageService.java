package com.example.commerce.service;

import java.io.IOException;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.util.HtmlUtils;

import com.example.commerce.dto.AdminRegistrationResponse;
import com.example.commerce.entity.OrphanageDocument;
import com.example.commerce.entity.OrphanageRegistration;
import com.example.commerce.enums.DocumentVerificationStatus;
import com.example.commerce.enums.RegistrationStatus;
import com.example.commerce.repository.OrphanageRegistrationRepository;

import jakarta.mail.internet.MimeMessage;

@Service
public class AdminOrphanageService {

    private static final Logger log = LoggerFactory.getLogger(AdminOrphanageService.class);

    private final OrphanageRegistrationRepository registrationRepository;
    private final FileStorageService fileStorageService;
    private final JavaMailSender mailSender;
    private final String baseUrl;
    private final String loginUrl;

    public AdminOrphanageService(
            OrphanageRegistrationRepository registrationRepository,
            FileStorageService fileStorageService,
            JavaMailSender mailSender,
            @Value("${kindnest.storage.public-base-url:http://localhost:8080/uploads}") String baseUrl,
            @Value("${kindnest.frontend.login-url:http://localhost:8080/login}") String loginUrl) {
        this.registrationRepository = registrationRepository;
        this.fileStorageService = fileStorageService;
        this.mailSender = mailSender;
        this.baseUrl = baseUrl.endsWith("/")
                ? baseUrl.substring(0, baseUrl.length() - 1)
                : baseUrl;
        this.loginUrl = loginUrl;
    }

    // ---------------------------------------------------------
    // GET all UNDER_REVIEW registrations with their documents
    // ---------------------------------------------------------
    @Transactional(readOnly = true)
    public List<AdminRegistrationResponse> getUnderReviewRegistrations() {
        return registrationRepository
                .findByStatus(RegistrationStatus.UNDER_REVIEW)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // ---------------------------------------------------------
    // PUT approve: registration -> APPROVED, documents -> APPROVED
    // ---------------------------------------------------------
    @Transactional
    public AdminRegistrationResponse approve(UUID id) {
        OrphanageRegistration registration = findUnderReview(id);

        registration.setStatus(RegistrationStatus.APPROVED);

        OffsetDateTime now = OffsetDateTime.now();
        registration.setVerifiedAt(now);
        for (OrphanageDocument document : registration.getDocuments()) {
            document.setVerificationStatus(DocumentVerificationStatus.APPROVED);
            document.setVerifiedAt(now);
        }

        OrphanageRegistration saved = registrationRepository.save(registration);
        sendApprovalEmail(saved);
        return toResponse(saved);
    }

    private void sendApprovalEmail(OrphanageRegistration registration) {
        String recipient = registration.getOfficialWorkEmail();
        if (recipient == null || recipient.isBlank()) {
            return;
        }

        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, "UTF-8");
            helper.setTo(recipient);
            helper.setSubject("KindNest: Your Orphanage Registration Has Been Approved");

            String orgName = HtmlUtils.htmlEscape(
                    registration.getOfficialLegalName() != null
                            ? registration.getOfficialLegalName()
                            : "Partner Orphanage");
            String directorName = HtmlUtils.htmlEscape(
                    registration.getDirectorFullName() != null
                            ? registration.getDirectorFullName()
                            : "Partner");
            String safeLoginUrl = HtmlUtils.htmlEscape(loginUrl);

            String html = """
                    <!DOCTYPE html>
                    <html>
                    <body style="font-family: Arial, sans-serif; background-color: #f6f8f7; margin: 0; padding: 24px; color: #1f2937;">
                      <div style="max-width: 560px; margin: 0 auto; background: #ffffff; border-radius: 12px; padding: 32px; border: 1px solid #e5e7eb;">
                        <h2 style="margin-top: 0; color: #0f766e;">Registration Approved</h2>
                        <p>Hello %s,</p>
                        <p>Great news! Your registration for <strong>%s</strong> has been reviewed and <strong>approved</strong> by the KindNest admin team.</p>
                        <p>You can now sign in to your Orphanage Portal using your registered work email and password to manage your sanctuary profile and post verified needs.</p>
                        <p style="margin: 28px 0;">
                          <a href="%s" style="background-color: #0f766e; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; display: inline-block;">
                            Log In to KindNest
                          </a>
                        </p>
                        <p style="font-size: 13px; color: #6b7280; margin-bottom: 0;">
                          If the button above doesn't work, copy and paste this link into your browser:<br />
                          <a href="%s" style="color: #0f766e;">%s</a>
                        </p>
                      </div>
                    </body>
                    </html>
                    """
                    .formatted(directorName, orgName, safeLoginUrl, safeLoginUrl, safeLoginUrl);

            helper.setText(html, true);
            mailSender.send(message);
        } catch (Exception ex) {
            log.warn("Failed to send approval email to {}", recipient, ex);
        }
    }

    // ---------------------------------------------------------
    // DELETE decline: remove registration, documents and files
    // ---------------------------------------------------------
    @Transactional
    public void decline(UUID id) throws IOException {
        OrphanageRegistration registration = findUnderReview(id);

        // Copy the file names first, then delete the DB rows
        List<String> storedFileNames = new ArrayList<>();
        for (OrphanageDocument document : registration.getDocuments()) {
            storedFileNames.add(document.getStoredFileName());
        }

        // Documents are removed too (needs cascade = ALL / orphanRemoval = true
        // on OrphanageRegistration.documents)
        registrationRepository.delete(registration);
        registrationRepository.flush();

        // Only remove files from disk once the DB delete succeeded
        for (String storedFileName : storedFileNames) {
            fileStorageService.delete(storedFileName);
        }
    }

    // ---------------------------------------------------------
    // Helpers
    // ---------------------------------------------------------
    private OrphanageRegistration findUnderReview(UUID id) {
        OrphanageRegistration registration = registrationRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Registration not found: " + id));

        if (registration.getStatus() != RegistrationStatus.UNDER_REVIEW) {
            throw new IllegalStateException(
                    "Registration is not under review (current status: "
                            + registration.getStatus() + ")");
        }
        return registration;
    }

    private AdminRegistrationResponse toResponse(OrphanageRegistration r) {
        AdminRegistrationResponse res = new AdminRegistrationResponse();
        res.setId(r.getId());
        res.setOfficialLegalName(r.getOfficialLegalName());
        res.setRegistrationNumber(r.getRegistrationNumber());
        res.setLicensedChildCapacity(r.getLicensedChildCapacity());
        res.setPhysicalFacilityAddress(r.getPhysicalFacilityAddress());
        res.setDirectorFullName(r.getDirectorFullName());
        res.setOfficialWorkEmail(r.getOfficialWorkEmail());
        res.setDirectPhoneNumber(r.getDirectPhoneNumber());
        res.setSafeguardingPolicyAccepted(r.getSafeguardingPolicyAccepted());
        res.setSafeguardingPolicyAcceptedAt(r.getSafeguardingPolicyAcceptedAt());
        res.setStatus(r.getStatus().name());

        List<AdminRegistrationResponse.DocumentResponse> docs = new ArrayList<>();
        for (OrphanageDocument d : r.getDocuments()) {
            docs.add(new AdminRegistrationResponse.DocumentResponse(
                    d.getId(),
                    d.getDocumentType().name(),
                    d.getOriginalFileName(),
                    d.getContentType(),
                    d.getFileSize(),
                    d.getVerificationStatus() == null
                            ? null
                            : d.getVerificationStatus().name(),
                    documentUrl(d)));
        }
        res.setDocuments(docs);
        return res;
    }

    /**
     * storage_path is a server filesystem path, not a URL. Use its stored
     * filename to build the public URL served by WebMvcConfig at /files/**.
     */
    private String documentUrl(OrphanageDocument document) {
        String storagePath = document.getStoragePath();
        String storedFileName = document.getStoredFileName();

        if (storagePath != null && !storagePath.isBlank()) {
            String normalizedPath = storagePath.replace('\\', '/');
            int lastSeparator = normalizedPath.lastIndexOf('/');
            if (lastSeparator >= 0 && lastSeparator < normalizedPath.length() - 1) {
                storedFileName = normalizedPath.substring(lastSeparator + 1);
            }
        }

        if (storedFileName == null || storedFileName.isBlank()) {
            throw new IllegalStateException("Stored document has no usable file path");
        }
        return baseUrl + "/" + storedFileName;
    }
}
