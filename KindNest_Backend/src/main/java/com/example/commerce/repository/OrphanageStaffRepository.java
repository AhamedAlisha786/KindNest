package com.example.commerce.repository;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.commerce.entity.OrphanageStaff;

public interface OrphanageStaffRepository extends JpaRepository<OrphanageStaff, UUID> {

    List<OrphanageStaff> findByProfile_Id(UUID profileId);

    List<OrphanageStaff> findByProfile_Registration_Id(UUID registrationId);

    void deleteByProfile_Id(UUID profileId);

}
