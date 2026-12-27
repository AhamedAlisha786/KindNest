package com.example.commerce.repository;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.commerce.entity.Facility;

public interface FacilityRepository extends JpaRepository<Facility,UUID> {
	
	List<Facility> findByProfile_Id(UUID profileId);

}
