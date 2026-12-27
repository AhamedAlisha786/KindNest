
package com.example.commerce.controller;

import java.util.List;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import com.example.commerce.config.KindNestUserDetails;
import com.example.commerce.dto.NeedRequestDTO;
import com.example.commerce.entity.Need;
import com.example.commerce.enums.LoginRole;
import com.example.commerce.service.NeedService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/needs")
public class NeedRequestController {

	private final NeedService needService;

	public NeedRequestController(NeedService needService) {
		this.needService = needService;
	}

	// CREATE NEED
	@PostMapping(value = "/{orphanageId}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
	public ResponseEntity<String> createNeed(
			@PathVariable UUID orphanageId,
			@Valid @RequestPart("request") NeedRequestDTO request,
			@RequestPart(value = "invoice", required = false) MultipartFile invoice) {

		try {
			String response = needService.createNeed(
					orphanageId, request, invoice);

			return ResponseEntity.ok(response);

		} catch (IllegalArgumentException e) {
			return ResponseEntity
					.badRequest()
					.body(e.getMessage());

		} catch (Exception e) {
			return ResponseEntity
					.status(HttpStatus.INTERNAL_SERVER_ERROR)
					.body(e.getMessage());
		}
	}

	// GET ALL NEEDS
	@GetMapping("/Allneeds")
	public ResponseEntity<Page<Need>> getAllNeeds(
			@PageableDefault(size = 9, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {

		Page<Need> needs = needService.getNeedsAll(pageable);

		return ResponseEntity.ok(needs);
	}

	// GET ALL NEEDS BY ORPHANAGE ID
	@GetMapping("/need/{orphanageId}")
	public ResponseEntity<Page<Need>> getNeedsByOrphanageId(
			@PathVariable UUID orphanageId,
			@PageableDefault(size = 10, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {

		Page<Need> needs = needService.getNeedsByOrphanageId(orphanageId, pageable);

		return ResponseEntity.ok(needs);
	}

	// GET SINGLE NEED BY NEED ID
	@GetMapping("/{needId}")
	public ResponseEntity<Need> getNeedById(
			@PathVariable UUID needId) {

		Need need = needService.getNeedById(needId);

		return ResponseEntity.ok(need);
	}

	// UPDATE NEED OWNED BY THE AUTHENTICATED ORPHANAGE
	@PutMapping(value = "/{needId}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
	public ResponseEntity<Void> updateNeed(
			@PathVariable UUID needId,
			@Valid @RequestPart("request") NeedRequestDTO request,
			@RequestPart(value = "invoice", required = false) MultipartFile invoice,
			Authentication authentication) throws java.io.IOException {

		UUID orphanageId = authenticatedOrphanageId(authentication);
		if (!needService.updateNeed(needId, orphanageId, request, invoice)) {
			return ResponseEntity.notFound().build();
		}

		return ResponseEntity.noContent().build();
	}

	// DELETE NEED OWNED BY THE AUTHENTICATED ORPHANAGE
	@DeleteMapping("/{needId}")
	public ResponseEntity<Void> deleteNeed(
			@PathVariable UUID needId,
			Authentication authentication) throws java.io.IOException {

		UUID orphanageId = authenticatedOrphanageId(authentication);
		if (!needService.deleteNeed(needId, orphanageId)) {
			return ResponseEntity.notFound().build();
		}

		return ResponseEntity.noContent().build();
	}

	private UUID authenticatedOrphanageId(Authentication authentication) {
		if (authentication == null
				|| !authentication.isAuthenticated()
				|| !(authentication.getPrincipal() instanceof KindNestUserDetails userDetails)) {
			throw new ResponseStatusException(
					HttpStatus.UNAUTHORIZED,
					"An authenticated orphanage account is required");
		}

		if (userDetails.getRole() != LoginRole.ORPHANAGE) {
			throw new ResponseStatusException(
					HttpStatus.FORBIDDEN,
					"Only the owning orphanage can manage this need");
		}

		return UUID.fromString(userDetails.getUserId());
	}
}
