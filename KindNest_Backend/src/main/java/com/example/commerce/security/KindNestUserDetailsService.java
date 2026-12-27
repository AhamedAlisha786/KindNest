package com.example.commerce.security;

import java.util.Locale;
//import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import com.example.commerce.config.KindNestUserDetails;
import com.example.commerce.entity.Admin;
import com.example.commerce.entity.Donor;
import com.example.commerce.entity.OrphanageRegistration;
import com.example.commerce.enums.LoginRole;
import com.example.commerce.repository.AdminRepository;
import com.example.commerce.repository.DonorRepository;
import com.example.commerce.repository.OrphanageRegistrationRepository;

@Service
public class KindNestUserDetailsService
        implements UserDetailsService {

    private final DonorRepository donorRepository;
    private final OrphanageRegistrationRepository
            orphanageRegistrationRepository;
    private final AdminRepository adminRepository;
    private final Admin fallbackAdmin;

    @Autowired
    public KindNestUserDetailsService(
            DonorRepository donorRepository,
            OrphanageRegistrationRepository
                    orphanageRegistrationRepository,
            AdminRepository adminRepository
    ) {
        this.donorRepository = donorRepository;
        this.orphanageRegistrationRepository =
                orphanageRegistrationRepository;
        this.adminRepository = adminRepository;
        this.fallbackAdmin = null;
    }

    public KindNestUserDetailsService(
            DonorRepository donorRepository,
            OrphanageRegistrationRepository
                    orphanageRegistrationRepository,
            PasswordEncoder passwordEncoder,
            String adminEmail,
            String adminPassword,
            boolean adminActive
    ) {
        this.donorRepository = donorRepository;
        this.orphanageRegistrationRepository =
                orphanageRegistrationRepository;
        this.adminRepository = null;
        this.fallbackAdmin = new Admin(
                1,
                adminEmail.trim().toLowerCase(Locale.ROOT),
                passwordEncoder.encode(adminPassword),
                adminActive
        );
    }

    @Override
    public UserDetails loadUserByUsername(String username)
            throws UsernameNotFoundException {

        String[] values = username.split(":", 2);

        if (values.length != 2) {
            throw new UsernameNotFoundException(
                    "Invalid login identity"
            );
        }

        LoginRole role;

        try {
            role = LoginRole.valueOf(values[0]);
        } catch (IllegalArgumentException exception) {
            throw new UsernameNotFoundException(
                    "Invalid login role"
            );
        }

        String email = values[1]
                .trim()
                .toLowerCase(Locale.ROOT);

        if (role == LoginRole.ADMIN) {
            Admin admin = adminRepository != null
                    ? adminRepository.findByEmailIgnoreCase(email)
                            .orElseThrow(() ->
                                    new UsernameNotFoundException(
                                            "User not found"
                                    )
                            )
                    : fallbackAdmin;

            return new KindNestUserDetails(
                    admin.getId(),
                    admin.getEmail(),
                    admin.getPassword(),
                    LoginRole.ADMIN,
                    admin.isActive()
            );
        }

        if (role == LoginRole.DONOR) {
            Donor donor = donorRepository
                    .findByEmailIgnoreCase(email)
                    .orElseThrow(() ->
                            new UsernameNotFoundException(
                                    "User not found"
                            )
                    );

            return new KindNestUserDetails(
                    donor.getId(),
                    donor.getEmail(),
                    donor.getPasswordHash(),
                    LoginRole.DONOR
            );
        }

        if (role == LoginRole.ORPHANAGE) {

            OrphanageRegistration registration =
                    orphanageRegistrationRepository
                            .findByOfficialWorkEmailIgnoreCase(email);

            return new KindNestUserDetails(
                    registration.getId(),
                    registration.getOfficialWorkEmail(),
                    registration.getPasswordHash(),
                    LoginRole.ORPHANAGE
            );
        }

        throw new UsernameNotFoundException(
                "Unsupported login role"
        );
    }
}
