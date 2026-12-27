package com.example.commerce.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import com.example.commerce.entity.Impact;

public interface ImpactRepository extends JpaRepository<Impact, UUID> {
    @EntityGraph(attributePaths = {"need", "need.orphanage"})
    List<Impact> findAllByOrderByCreatedAtDesc();

    @EntityGraph(attributePaths = {"need", "need.orphanage"})
    List<Impact> findByNeed_IdOrderByCreatedAtDesc(UUID needId);

    boolean existsByNeed_Id(UUID needId);

    @Override
    @EntityGraph(attributePaths = {"need", "need.orphanage"})
    Optional<Impact> findById(UUID id);
}
