package com.example.commerce.orphanage;

import java.util.List;

import org.springframework.ai.tool.annotation.Tool;
import org.springframework.stereotype.Component;



@Component
public class OrphanageTools {
	private final orphanageRepository orphanageRepository;
	
	public OrphanageTools(orphanageRepository orphanageRepository) {
		this.orphanageRepository = orphanageRepository;
	}
	
	@Tool(description = "return the number of approved orphanages")
	public long countApprovedOrphanages() {
		return orphanageRepository.countApproved();
	}
	
	@Tool(description = "Lists the name, address and city of every approved orphanage registered on KindNest. "
            + "Use it when the user asks which orphanages are on KindNest or asks for the list.")
	public List<orphanageRepository.Orphanage> listApprovedOrphanages() {
		return orphanageRepository.findAllApproved();
	}

	
}
