
package com.example.commerce.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.commerce.entity.Need;

@Repository
public interface NeedRepository extends JpaRepository<Need, UUID> {

    @Override
    @EntityGraph(attributePaths = "orphanage")
    Page<Need> findAll(Pageable pageable);

    // Fetch all needs belonging to a particular orphanage
    List<Need> findByOrphanage_Id(UUID orphanageId);

    @EntityGraph(attributePaths = "orphanage")
    Page<Need> findByOrphanage_Id(UUID orphanageId, Pageable pageable);

    Optional<Need> findByIdAndOrphanage_Id(UUID id, UUID orphanageId);
}
