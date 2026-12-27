package com.example.commerce.repository;

import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.commerce.entity.Donor;

public interface DonorRepository extends JpaRepository<Donor, UUID> {

	boolean existsByEmailIgnoreCase(String email);

	Optional<Donor> findByEmailIgnoreCase(String email);
}
