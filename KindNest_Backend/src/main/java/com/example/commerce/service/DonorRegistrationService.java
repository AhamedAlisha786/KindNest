package com.example.commerce.service;

import java.time.OffsetDateTime;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.example.commerce.dto.CreateDonorRegistrationRequest;
import com.example.commerce.entity.Donor;
import com.example.commerce.repository.DonorRepository;

import jakarta.transaction.Transactional;

@Service
public class DonorRegistrationService {

    private final DonorRepository donorRepository;
    private final PasswordEncoder passwordEncoder;

    public DonorRegistrationService(
            DonorRepository donorRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.donorRepository = donorRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public UUID createDonor(
            CreateDonorRegistrationRequest request
    ) {
        String normalizedEmail =
                request.getEmail()
                        .trim()
                        .toLowerCase(Locale.ROOT);

        if (donorRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new IllegalArgumentException(
                    "An account already exists with this email"
            );
        }

        if (!request.getPassword().equals(
                request.getConfirmPassword()
        )) {
            throw new IllegalArgumentException(
                    "Password and confirm password do not match"
            );
        }

        Donor donor = new Donor();

        donor.setFirstName(
                request.getFirstName().trim()
        );

        donor.setLastName(
                request.getLastName().trim()
        );

        donor.setEmail(normalizedEmail);

        donor.setPasswordHash(
        		passwordEncoder.encode(request.getPassword())
        );

        if (request.getSupportedCauses() != null) {
            donor.setSupportedCauses(
                    new HashSet<>(request.getSupportedCauses())
            );
        }

        donor.setGivingType(
                request.getGivingType()
        );

        donor.setTaxReceiptsEnabled(
                Boolean.TRUE.equals(
                        request.getTaxReceiptsEnabled()
                )
        );

        donor.setPhotoUpdatesEnabled(
                Boolean.TRUE.equals(
                        request.getPhotoUpdatesEnabled()
                )
        );

        donor.setTermsAccepted(
                Boolean.TRUE.equals(
                        request.getTermsAccepted()
                )
        );

        donor.setTermsAcceptedAt(
                OffsetDateTime.now()
        );

        Donor savedDonor =
                donorRepository.save(donor);

        return savedDonor.getId();
    }
    
    public List<Donor> getAllDonor(){
    	return donorRepository.findAll();
    }
    
    public Donor getDonorById(UUID id) {
		return donorRepository.findById(id).orElse(null);
	}
}

