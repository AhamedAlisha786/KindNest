package com.example.commerce.dto;

import java.time.OffsetDateTime;
import java.util.UUID;

import com.example.commerce.enums.SenderType;

public class ChatMessageResponse {
	private UUID id;

    private UUID conversationId;

    private UUID senderId;

    private SenderType senderType;

    private String content;

    private OffsetDateTime sentAt;

    public ChatMessageResponse() {
    }

    public ChatMessageResponse(
            UUID id,
            UUID conversationId,
            UUID senderId,
            SenderType senderType,
            String content,
            OffsetDateTime sentAt
    ) {
        this.id = id;
        this.conversationId = conversationId;
        this.senderId = senderId;
        this.senderType = senderType;
        this.content = content;
        this.sentAt = sentAt;
    }

    public UUID getId() {
        return id;
    }

    public UUID getConversationId() {
        return conversationId;
    }

    public UUID getSenderId() {
        return senderId;
    }

    public SenderType getSenderType() {
        return senderType;
    }

    public String getContent() {
        return content;
    }

    public OffsetDateTime getSentAt() {
        return sentAt;
    }

}
