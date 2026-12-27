package com.example.commerce.repository;

import java.util.Optional;
import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.commerce.entity.Conversation;

public interface ConversationRepository extends JpaRepository<Conversation,UUID> {
	  Optional<Conversation> findByDonor_IdAndOrphanage_Id(
	            UUID donorId,
	            UUID orphanageId
	    );

    List<Conversation> findByOrphanage_IdOrderByCreatedAtDesc(UUID orphanageId);

	  List<Conversation> findByDonor_IdOrderByUpdatedAtDesc(UUID donorId);
}
