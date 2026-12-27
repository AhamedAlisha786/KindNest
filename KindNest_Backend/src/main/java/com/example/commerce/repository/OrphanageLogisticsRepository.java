package com.example.commerce.repository;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.commerce.entity.OrphanageLogistics;

public interface OrphanageLogisticsRepository extends JpaRepository<OrphanageLogistics,UUID> {

}
