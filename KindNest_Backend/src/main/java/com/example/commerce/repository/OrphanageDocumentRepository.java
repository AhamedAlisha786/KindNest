package com.example.commerce.repository;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.commerce.entity.OrphanageDocument;

public interface OrphanageDocumentRepository extends JpaRepository<OrphanageDocument, UUID> {
}
