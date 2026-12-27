package com.example.commerce.controller;

import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.commerce.dto.AdminRegistrationResponse;
import com.example.commerce.service.AdminOrphanageService;

@RestController
@RequestMapping("/api/admin/registrations")
public class Adminorphanagecontroller {
	private final AdminOrphanageService adminService;
	
	 public Adminorphanagecontroller(AdminOrphanageService adminService) {
	        this.adminService = adminService;
	    }
	 
	    // GET /api/admin/registrations/under-review
	    @GetMapping("/under-review")
	    public ResponseEntity<List<AdminRegistrationResponse>> getUnderReview() {
	        return ResponseEntity.ok(adminService.getUnderReviewRegistrations());
	    }
	 
	    // PUT /api/admin/registrations/{id}/approve
	    @PutMapping("/{id}/approve")
	    public ResponseEntity<AdminRegistrationResponse> approve(@PathVariable UUID id) {
	        return ResponseEntity.ok(adminService.approve(id));
	    }
	 
	    // DELETE /api/admin/registrations/{id}/decline
	    @DeleteMapping("/{id}/decline")
	    public ResponseEntity<Map<String, String>> decline(@PathVariable UUID id)
	            throws IOException {
	        adminService.decline(id);
	        return ResponseEntity.ok(Map.of("message", "Registration declined and deleted"));
	    }
	 

	

}
