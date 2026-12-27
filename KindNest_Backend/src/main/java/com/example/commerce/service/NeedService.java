
package com.example.commerce.service;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.example.commerce.dto.NeedRequestDTO;
import com.example.commerce.entity.Need;
import com.example.commerce.entity.OrphanageRegistration;
import com.example.commerce.enums.NeedStatus;
import com.example.commerce.repository.NeedRepository;
import com.example.commerce.repository.OrphanageRegistrationRepository;

import jakarta.transaction.Transactional;

@Service
public class NeedService {

        private final NeedRepository needRepository;
        private final OrphanageRegistrationRepository orphanageRegistrationRepository;
        private final FileStorageService fileStorageService;

        public NeedService(
                        NeedRepository needRepository,
                        OrphanageRegistrationRepository orphanageRegistrationRepository,
                        FileStorageService fileStorageService) {

                this.needRepository = needRepository;
                this.orphanageRegistrationRepository = orphanageRegistrationRepository;
                this.fileStorageService = fileStorageService;
        }

        // CREATE NEED
        @Transactional
        public String createNeed(
                        UUID orphanageId,
                        NeedRequestDTO request,
                        MultipartFile invoice) throws java.io.IOException {

                // Find orphanage
                OrphanageRegistration orphanage = orphanageRegistrationRepository.findById(orphanageId)
                                .orElseThrow(() -> new IllegalArgumentException("Orphanage was not found"));

                // Create Need entity
                Need need = new Need();

                // Connect orphanage with need
                need.setOrphanage(orphanage);

                // Copy request fields
                need.setRequestType(request.getRequestType());
                need.setTitle(request.getTitle().trim());
                need.setCategory(request.getCategory());
                need.setTargetBudget(request.getTargetBudget());
                need.setUrgency(request.getUrgency());
                need.setImpactStatement(request.getImpactStatement().trim());

                // Default status
                need.setStatus(NeedStatus.PENDING);

                // Invoice is optional
                if (invoice != null && !invoice.isEmpty()) {
                        saveInvoiceInformation(need, invoice);
                }

                needRepository.save(need);

                return "The Request is created successfully";
        }

        @Transactional
        public boolean updateNeed(
                        UUID needId,
                        UUID orphanageId,
                        NeedRequestDTO request,
                        MultipartFile invoice) throws java.io.IOException {

                Optional<Need> matchingNeed = needRepository
                                .findByIdAndOrphanage_Id(needId, orphanageId);
                if (matchingNeed.isEmpty()) {
                        return false;
                }

                Need need = matchingNeed.get();
                String previousInvoice = need.getInvoiceStoredFileName();

                need.setRequestType(request.getRequestType());
                need.setTitle(request.getTitle().trim());
                need.setCategory(request.getCategory());
                need.setTargetBudget(request.getTargetBudget());
                need.setUrgency(request.getUrgency());
                need.setImpactStatement(request.getImpactStatement().trim());

                if (invoice != null && !invoice.isEmpty()) {
                        saveInvoiceInformation(need, invoice);
                }

                needRepository.save(need);

                String currentInvoice = need.getInvoiceStoredFileName();
                if (invoice != null && !invoice.isEmpty()
                                && previousInvoice != null
                                && !previousInvoice.equals(currentInvoice)) {
                        fileStorageService.delete(previousInvoice);
                }

                return true;
        }

        @Transactional
        public boolean deleteNeed(UUID needId, UUID orphanageId) throws java.io.IOException {
                Optional<Need> matchingNeed = needRepository
                                .findByIdAndOrphanage_Id(needId, orphanageId);
                if (matchingNeed.isEmpty()) {
                        return false;
                }

                Need need = matchingNeed.get();
                String invoiceFile = need.getInvoiceStoredFileName();
                needRepository.delete(need);

                if (invoiceFile != null && !invoiceFile.isBlank()) {
                        fileStorageService.delete(invoiceFile);
                }

                return true;
        }

        // SAVE INVOICE INFORMATION
        private void saveInvoiceInformation(
                        Need need,
                        MultipartFile invoice) throws java.io.IOException {

                validateInvoice(invoice);

                FileStorageService.StoredFile storedFile = fileStorageService.store(invoice);

                need.SetinvoiceOriginalFileName(
                                storedFile.getOriginalFileName());

                need.SetinvoiceStoredFileName(
                                storedFile.getStoredFileName());

                need.SetinvoiceStoragePath(
                                "/uploads/" + storedFile.getStoredFileName());

                need.SetinvoiceContentType(
                                storedFile.getContentType());

                need.SetinvoiceFileSize(
                                storedFile.getSize());
        }

        // VALIDATE INVOICE
        private void validateInvoice(MultipartFile invoice) {

                long maxFileSize = 15 * 1024 * 1024;

                if (invoice.getSize() > maxFileSize) {
                        throw new IllegalArgumentException(
                                        "Invoice must be smaller than 15 MB");
                }

                String contentType = invoice.getContentType();

                boolean supported = "application/pdf".equals(contentType) ||
                                "image/jpeg".equals(contentType) ||
                                "image/png".equals(contentType);

                if (!supported) {
                        throw new IllegalArgumentException(
                                        "Invoice must be a PDF, JPG, JPEG, or PNG file");
                }
        }

        // GET ALL NEEDS
        public List<Need> getNeedsAll() {
                return needRepository.findAll();
        }

        public Page<Need> getNeedsAll(Pageable pageable) {
                return needRepository.findAll(pageable);
        }

        // GET NEED BY NEED ID
        public Need getNeedById(UUID needId) {

                return needRepository.findById(needId)
                                .orElseThrow(() -> new IllegalArgumentException("Need not found"));
        }

        // GET ALL NEEDS BY ORPHANAGE ID
        public List<Need> getNeedsByOrphanageId(UUID orphanageId) {

                return needRepository.findByOrphanage_Id(orphanageId);
        }

        public Page<Need> getNeedsByOrphanageId(UUID orphanageId, Pageable pageable) {

                return needRepository.findByOrphanage_Id(orphanageId, pageable);
        }
}
