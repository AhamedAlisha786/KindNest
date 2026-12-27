package com.example.commerce.service;

import java.io.IOException;
import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.example.commerce.dto.CreateImpactRequest;
import com.example.commerce.dto.ImpactResponse;
import com.example.commerce.entity.Impact;
import com.example.commerce.entity.Need;
import com.example.commerce.enums.NeedStatus;
import com.example.commerce.repository.ImpactRepository;
import com.example.commerce.repository.NeedRepository;

@Service
public class ImpactService {
    private static final long MAX_PHOTO_SIZE = 15L * 1024 * 1024;

    private final ImpactRepository impactRepository;
    private final NeedRepository needRepository;
    private final FileStorageService fileStorageService;

    public ImpactService(ImpactRepository impactRepository, NeedRepository needRepository,
                         FileStorageService fileStorageService) {
        this.impactRepository = impactRepository;
        this.needRepository = needRepository;
        this.fileStorageService = fileStorageService;
    }

    @Transactional
    public ImpactResponse create(UUID needId, UUID orphanageId, CreateImpactRequest request,
                                 MultipartFile photo) throws IOException {
        Need need = needRepository.findByIdAndOrphanage_Id(needId, orphanageId)
                .orElseThrow(() -> new IllegalArgumentException("Need was not found for this orphanage."));
        if (need.getStatus() != NeedStatus.FULFILLED) {
            throw new IllegalStateException("Impact updates can only be published for fulfilled needs.");
        }
        if (impactRepository.existsByNeed_Id(needId)) {
            throw new IllegalStateException("An impact update already exists for this need.");
        }

        Impact impact = new Impact();
        impact.setNeed(need);
        impact.setTitle(request.getTitle().trim());
        impact.setBody(request.getBody().trim());
        if (photo != null && !photo.isEmpty()) {
            validatePhoto(photo);
            FileStorageService.StoredFile stored = fileStorageService.store(photo);
            impact.setPhotoUrl("/uploads/" + stored.getStoredFileName());
        }

        return toResponse(impactRepository.save(impact));
    }

    @Transactional(readOnly = true)
    public List<ImpactResponse> getPublicImpacts() {
        return impactRepository.findAllByOrderByCreatedAtDesc().stream()
                .filter(impact -> impact.getNeed().getStatus() == NeedStatus.FULFILLED)
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ImpactResponse> getPublicImpactsForNeed(UUID needId) {
        return impactRepository.findByNeed_IdOrderByCreatedAtDesc(needId).stream()
                .filter(impact -> impact.getNeed().getStatus() == NeedStatus.FULFILLED)
                .map(this::toResponse)
                .toList();
    }

    private void validatePhoto(MultipartFile photo) {
        if (photo.getSize() > MAX_PHOTO_SIZE) {
            throw new IllegalArgumentException("Impact photo must be 15 MB or smaller.");
        }
        String contentType = photo.getContentType();
        if (!List.of("image/jpeg", "image/png", "image/webp").contains(contentType)) {
            throw new IllegalArgumentException("Impact photo must be JPG, PNG, or WEBP.");
        }
    }

    private ImpactResponse toResponse(Impact impact) {
        Need need = impact.getNeed();
        return new ImpactResponse(
                impact.getId(), need.getId(), need.getTitle(),
                need.getOrphanage().getDirectorFullName(),
                need.getOrphanage().getPhysicalFacilityAddress(),
                impact.getTitle(), impact.getBody(), impact.getPhotoUrl(), impact.getCreatedAt());
    }
}
