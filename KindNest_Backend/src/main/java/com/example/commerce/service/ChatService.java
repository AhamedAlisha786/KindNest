package com.example.commerce.service;

import java.util.List;
import java.util.UUID;

import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import com.example.commerce.dto.ChatMessageResponse;
import com.example.commerce.dto.SendMessageRequest;
import com.example.commerce.entity.Conversation;
import com.example.commerce.entity.Message;
import com.example.commerce.enums.SenderType;
import com.example.commerce.repository.ConversationRepository;
import com.example.commerce.repository.MessageRepository;

import jakarta.transaction.Transactional;

@Service
public class ChatService {

    private final ConversationRepository conversationRepository;

    private final MessageRepository messageRepository;

    private final SimpMessagingTemplate messagingTemplate;

    public ChatService(
            ConversationRepository conversationRepository,
            MessageRepository messageRepository,
            SimpMessagingTemplate messagingTemplate
    ) {

        this.conversationRepository =
                conversationRepository;

        this.messageRepository =
                messageRepository;

        this.messagingTemplate =
                messagingTemplate;
    }

    @Transactional
    public void sendMessage(
            SendMessageRequest request,
            UUID authenticatedUserId
    ) {
        if (request == null
                || request.getConversationId() == null
                || request.getContent() == null
                || request.getContent().isBlank()) {
            throw new IllegalArgumentException("A conversation ID and message are required.");
        }

        Conversation conversation =
                conversationRepository
                        .findById(request.getConversationId())
                        .orElseThrow(
                            () -> new RuntimeException(
                                "Conversation not found"
                            )
                        );

        boolean donorIsSender =
                conversation.getDonor().getId().equals(authenticatedUserId);
        boolean orphanageIsSender =
                conversation.getOrphanage().getId().equals(authenticatedUserId);
        if (!donorIsSender && !orphanageIsSender) {
            throw new AccessDeniedException("You are not a participant in this conversation.");
        }

        UUID receiverId = donorIsSender
                ? conversation.getOrphanage().getId()
                : conversation.getDonor().getId();
        SenderType senderType = donorIsSender
                ? SenderType.DONOR
                : SenderType.ORPHANAGE;

        Message message = new Message();

        message.setConversation(conversation);

        message.setSenderId(authenticatedUserId);
        message.setSenderType(senderType);

        message.setContent(request.getContent().trim());

        Message savedMessage =
                messageRepository.save(message);

        ChatMessageResponse response =
                new ChatMessageResponse(
                        savedMessage.getId(),
                        conversation.getId(),
                        savedMessage.getSenderId(),
                        savedMessage.getSenderType(),
                        savedMessage.getContent(),
                        savedMessage.getSentAt()
                );

        /*
         * Send to the specific receiver
         */
        messagingTemplate.convertAndSendToUser(
                receiverId.toString(),
                "/queue/messages",
                response
        );
    }

    @Transactional
    public List<ChatMessageResponse> getMessages(
            UUID conversationId,
            UUID authenticatedUserId
    ) {
        Conversation conversation = conversationRepository
                .findById(conversationId)
                .orElseThrow(() -> new IllegalArgumentException("Conversation not found."));
        if (!conversation.getDonor().getId().equals(authenticatedUserId)
                && !conversation.getOrphanage().getId().equals(authenticatedUserId)) {
            throw new AccessDeniedException("You are not a participant in this conversation.");
        }

        return messageRepository
                .findByConversation_IdOrderBySentAtAsc(conversationId)
                .stream()
                .map(message -> new ChatMessageResponse(
                        message.getId(),
                        message.getConversation().getId(),
                        message.getSenderId(),
                        message.getSenderType(),
                        message.getContent(),
                        message.getSentAt()
                ))
                .toList();
    }
}