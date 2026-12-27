package com.example.commerce.repository;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import com.example.commerce.entity.OrphanageAddress;

public interface OrphanageAddressRepository extends JpaRepository<OrphanageAddress,UUID> {

	List<OrphanageAddress> findByProfile_Id(UUID id);

}
