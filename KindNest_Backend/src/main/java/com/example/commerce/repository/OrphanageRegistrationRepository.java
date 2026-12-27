package com.example.commerce.repository;


import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;


import com.example.commerce.entity.OrphanageRegistration;
import com.example.commerce.enums.RegistrationStatus;

public interface OrphanageRegistrationRepository extends JpaRepository<OrphanageRegistration, UUID> {

boolean existsByOfficialWorkEmail(String officialWorkEmail);

boolean existsByRegistrationNumber(String registrationNumber);

OrphanageRegistration findByOfficialWorkEmailIgnoreCase(String officialWorkEmail);
List<OrphanageRegistration> findByStatus(RegistrationStatus status);

@Query("SELECT COALESCE(SUM(o.licensedChildCapacity), 0) FROM OrphanageRegistration o")
Long getTotalChildCapacity();


}
