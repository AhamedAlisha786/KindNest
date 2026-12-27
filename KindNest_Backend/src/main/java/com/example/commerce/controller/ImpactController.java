package com.example.commerce.controller;

import java.io.IOException;
import java.util.List;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import com.example.commerce.config.KindNestUserDetails;
import com.example.commerce.dto.CreateImpactRequest;
import com.example.commerce.dto.ImpactResponse;
import com.example.commerce.enums.LoginRole;
import com.example.commerce.service.ImpactService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/impacts")
public class ImpactController {
    private final ImpactService impactService;

    public ImpactController(ImpactService impactService) {
        this.impactService = impactService;
    }

    @GetMapping("/public")
    public List<ImpactResponse> getPublicImpacts() {
        return impactService.getPublicImpacts();
    }

    @GetMapping("/public/need/{needId}")
    public List<ImpactResponse> getPublicImpactsForNeed(@PathVariable UUID needId) {
        return impactService.getPublicImpactsForNeed(needId);
    }

    @PostMapping(value = "/needs/{needId}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ImpactResponse> createImpact(
            @PathVariable UUID needId,
            @Valid @RequestPart("request") CreateImpactRequest request,
            @RequestPart(value = "photo", required = false) MultipartFile photo,
            Authentication authentication) throws IOException {
        UUID orphanageId = authenticatedOrphanageId(authentication);
        try {
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(impactService.create(needId, orphanageId, request, photo));
        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, e.getMessage(), e);
        } catch (IllegalStateException e) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, e.getMessage(), e);
        }
    }

    private UUID authenticatedOrphanageId(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()
                || !(authentication.getPrincipal() instanceof KindNestUserDetails userDetails)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,
                    "An authenticated orphanage account is required.");
        }
        if (userDetails.getRole() != LoginRole.ORPHANAGE) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "Only the owning orphanage can publish an impact update.");
        }
        return UUID.fromString(userDetails.getUserId());
    }
}
