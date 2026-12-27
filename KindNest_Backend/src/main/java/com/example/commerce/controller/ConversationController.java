package com.example.commerce.controller;

import java.util.List;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.example.commerce.dto.ConversationRequest;
import com.example.commerce.dto.ConversationResponse;
import com.example.commerce.config.KindNestUserDetails;
import com.example.commerce.dto.ChatMessageResponse;
import com.example.commerce.enums.LoginRole;
import com.example.commerce.service.ChatService;
import com.example.commerce.service.ConversationService;

@RestController
@RequestMapping("/api/conservation")
public class ConversationController {
	private final ConversationService conversationService;
	private final ChatService chatService;
	
	public ConversationController(ConversationService conversationService,ChatService chatService) {
		this.conversationService = conversationService;
		this.chatService = chatService;
	}
	
	@PostMapping("/create")
	public ConversationResponse createConversation(
            @RequestBody ConversationRequest request,
            @AuthenticationPrincipal KindNestUserDetails userDetails
    ) {
		if (request != null && userDetails != null) {
			UUID authenticatedUserId = requireUserId(userDetails);
			// The caller should only need to send the other participant's ID.
			if (userDetails.getRole() == LoginRole.DONOR
					&& request.getDonorId() == null) {
				request.setDonorId(authenticatedUserId);
			} else if (userDetails.getRole() == LoginRole.ORPHANAGE
					&& request.getOrphanageId() == null) {
				request.setOrphanageId(authenticatedUserId);
			}
		}
		return conversationService.getOrCreateConversation(
                request,
                requireUserId(userDetails)
        );
	}
	
	@GetMapping("/{conversationId}/messages")
	public List<ChatMessageResponse> getMessages(
            @PathVariable UUID conversationId,
            @AuthenticationPrincipal KindNestUserDetails userDetails
    ){
		return chatService.getMessages(
                conversationId,
                requireUserId(userDetails)
        );
	}

    @GetMapping("/orphanage/{orphanageId}")
    public List<ConversationResponse> getConversationsForOrphanage(
            @PathVariable UUID orphanageId,
            @AuthenticationPrincipal KindNestUserDetails userDetails
    ) {
        return conversationService.getConversationsForOrphanage(
                orphanageId,
                requireUserId(userDetails)
        );
    }

    @GetMapping("/donor/{donorId}")
    public List<ConversationResponse> getConversationsForDonor(
            @PathVariable UUID donorId,
            @AuthenticationPrincipal KindNestUserDetails userDetails
    ) {
        return conversationService.getConversationsForDonor(
                donorId,
                requireUserId(userDetails)
        );
    }

    private UUID requireUserId(KindNestUserDetails userDetails) {
        if (userDetails == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Authentication required"
            );
        }
        return UUID.fromString(userDetails.getUserId());
    }
}
