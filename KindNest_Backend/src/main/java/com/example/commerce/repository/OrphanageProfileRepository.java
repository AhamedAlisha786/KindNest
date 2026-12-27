package com.example.commerce.repository;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.commerce.entity.OrphanageProfile;


public interface OrphanageProfileRepository extends JpaRepository<OrphanageProfile,UUID> {

	OrphanageProfile findByRegistration_Id(UUID registrationId);

	 boolean existsByRegistration_Id(UUID registrationId);
	
}
