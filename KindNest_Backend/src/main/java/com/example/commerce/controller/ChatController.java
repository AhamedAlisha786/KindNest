package com.example.commerce.controller;

import java.security.Principal;
import java.util.UUID;

import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.stereotype.Controller;

import com.example.commerce.dto.SendMessageRequest;
import com.example.commerce.service.ChatService;

@Controller
public class ChatController {
	private ChatService chatService;
	public ChatController(ChatService chatService) {
		this.chatService = chatService;
	}

	@MessageMapping("/chat.send")
	public void sendMessage(SendMessageRequest request, Principal principal) {
		chatService.sendMessage(
                request,
                UUID.fromString(principal.getName())
        );
	}
	
}
