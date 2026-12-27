package com.example.commerce.service;

import java.util.List;
import java.util.UUID;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import com.example.commerce.dto.ConversationRequest;
import com.example.commerce.dto.ConversationResponse;
import com.example.commerce.entity.Conversation;
import com.example.commerce.entity.Donor;
import com.example.commerce.entity.OrphanageRegistration;
import com.example.commerce.repository.ConversationRepository;
import com.example.commerce.repository.DonorRepository;
import com.example.commerce.repository.OrphanageRegistrationRepository;

import jakarta.transaction.Transactional;

@Service
public class ConversationService {
	private final ConversationRepository converstionRepository;
	
	private final DonorRepository donorRepository;
	
	private final OrphanageRegistrationRepository orphanageRegistrationRepository;
	
	public ConversationService(ConversationRepository conversationRepository,DonorRepository donorRepository,OrphanageRegistrationRepository orphanageRegistrationRepository) {
		this.converstionRepository = conversationRepository;
		this.donorRepository = donorRepository;
		this.orphanageRegistrationRepository = orphanageRegistrationRepository;
	}
	
	@Transactional
	public ConversationResponse getOrCreateConversation(
            ConversationRequest request,
            UUID authenticatedUserId
    ) {
        if (request == null
                || request.getDonorId() == null
                || request.getOrphanageId() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Donor and orphanage IDs are required. Send the other participant's ID; your own ID is taken from authentication."
            );
        }
        requireParticipant(
                authenticatedUserId,
                request.getDonorId(),
                request.getOrphanageId()
        );

		Conversation conversation = converstionRepository
                .findByDonor_IdAndOrphanage_Id(
                        request.getDonorId(),
                        request.getOrphanageId()
                )
                .orElse(null);
		
		if (conversation != null) {

            return toResponse(conversation);
        }
		 conversation = new Conversation();
		 Donor donor =
	                donorRepository
		                 .findById(request.getDonorId())
	                        .orElseThrow(
	                                () -> new RuntimeException(
	                                        "Donor not found"
	                                )
	                        );


	        OrphanageRegistration orphanage =
	        		orphanageRegistrationRepository
	                        .findById(request.getOrphanageId())
	                        .orElseThrow(
	                                () -> new RuntimeException(
	                                        "Orphanage not found"
	                                )
	                        );


	        conversation.setDonor(donor);
	        
	        conversation.setOrphanage(orphanage);


	        conversation =
	        		converstionRepository.save(conversation);
	        return toResponse(conversation);
	    }

    @Transactional
    public List<ConversationResponse> getConversationsForOrphanage(
            UUID orphanageId,
            UUID authenticatedUserId
    ) {
        if (orphanageId == null || !orphanageId.equals(authenticatedUserId)) {
            throw new AccessDeniedException("You can only view your own conversations.");
        }

        return converstionRepository
                .findByOrphanage_IdOrderByCreatedAtDesc(orphanageId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public List<ConversationResponse> getConversationsForDonor(
            UUID donorId,
            UUID authenticatedUserId
    ) {
        if (donorId == null || !donorId.equals(authenticatedUserId)) {
            throw new AccessDeniedException("You can only view your own conversations.");
        }

        return converstionRepository
                .findByDonor_IdOrderByUpdatedAtDesc(donorId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    private void requireParticipant(
            UUID authenticatedUserId,
            UUID donorId,
            UUID orphanageId
    ) {
        if (authenticatedUserId == null
                || (!authenticatedUserId.equals(donorId)
                && !authenticatedUserId.equals(orphanageId))) {
            throw new AccessDeniedException("You are not a participant in this conversation.");
        }
    }

	    private ConversationResponse toResponse(Conversation conversation) {

	        ConversationResponse response = new ConversationResponse();
	        response.setId(conversation.getId());
	        response.setDonorId(conversation.getDonor().getId());
	        response.setOrphanageId(conversation.getOrphanage().getId());
	        response.setOrphanageName(
                    conversation.getOrphanage().getOfficialLegalName()
            );
			return response;
	    }
}	
		

