package com.example.commerce.repository;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.commerce.entity.Message;

public interface MessageRepository extends JpaRepository<Message,UUID> {
	List<Message> findByConversation_IdOrderBySentAtAsc(
            UUID conversationId
    );
}
