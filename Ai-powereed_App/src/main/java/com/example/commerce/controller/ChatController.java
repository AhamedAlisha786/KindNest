package com.example.commerce.controller;

import java.util.List;
import java.util.Objects;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.client.advisor.MessageChatMemoryAdvisor;
import org.springframework.ai.chat.memory.ChatMemory;
import org.springframework.ai.chat.memory.MessageWindowChatMemory;
import org.springframework.ai.chat.messages.Message;
import org.springframework.ai.document.Document;
import org.springframework.ai.vectorstore.SearchRequest;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import com.example.commerce.orphanage.OrphanageTools;

@RestController
@CrossOrigin(origins = "http://localhost:5173")
public class ChatController {

    public record ChatRequest(String conversationId, String question) {}
    public record ChatResponse(String conversationId, String answer, List<String> sources) {}

    private static final String SYSTEM_PROMPT = """
            You are the KindNest assistant.

            1. LIVE ORPHANAGE DATA:
               - For questions about how many approved orphanages are registered,
                 ALWAYS call countApprovedOrphanages.
               - For requests to list approved orphanages, their names, addresses,
                 or cities, ALWAYS call listApprovedOrphanages.
               - Use the tool results as the source of truth for these questions.
               - Never use PDF context to answer live orphanage count or listing questions.
               - Never invent counts, names, addresses, or approval statuses.

            2. KNOWLEDGE-BASE QUESTIONS:
               - For KindNest policies, donation procedures, registration requirements,
                 and platform information, answer only from the provided context.
               - If the answer is not in the context, say you don't have that information
                 and suggest checking the live KindNest website or support.

            3. SAFETY:
               - Never invent donation links, bank details, refund policies,
                 or verification outcomes.
            """;

    private final ChatClient plainClient;   // no memory: only rewrites follow-up questions
    private final ChatClient chatClient;    // with memory: gives the answers
    private final ChatMemory chatMemory;
    private final VectorStore vectorStore;
    private final OrphanageTools tools;

    public ChatController(ChatClient.Builder builder, VectorStore vectorStore, OrphanageTools tools) {
        this.chatMemory = MessageWindowChatMemory.builder().maxMessages(10).build();
        this.plainClient = builder.clone().build();
        this.chatClient = builder
                .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory).build())
                .build();
        this.vectorStore = vectorStore;
        this.tools = tools;
    }

    @PostMapping("/api/chat")
    public ChatResponse chat(@RequestBody ChatRequest request) {
        String conversationId = (request.conversationId() == null || request.conversationId().isBlank())
                ? UUID.randomUUID().toString()
                : request.conversationId();
        String question = request.question();

        // 1. If this chat has history, turn the new question into a standalone one
        String searchQuery = question;
        List<Message> history = chatMemory.get(conversationId);
        if (!history.isEmpty()) {
            String transcript = history.stream()
                    .map(m -> m.getMessageType() + ": " + m.getText())
                    .collect(Collectors.joining("\n"));
            String rewritten = plainClient.prompt()
                    .user("Conversation so far:\n" + transcript
                            + "\n\nNew question: " + question
                            + "\n\nRewrite the new question so it can be understood on its own. "
                            + "Reply with ONLY the rewritten question.")
                    .call().content();
            if (rewritten != null && !rewritten.isBlank()) {
                searchQuery = rewritten.trim();
            }
        }

        // 2. Find the closest chunks in pgvector
        List<Document> matches = vectorStore.similaritySearch(
                SearchRequest.builder()
                        .query(searchQuery)
                        .topK(4)
                        .similarityThreshold(0.4)
                        .build());

        String context = matches.stream()
                .map(Document::getText)
                .collect(Collectors.joining("\n\n---\n\n"));

        List<String> sources = matches.stream()
                .map(d -> d.getMetadata().get("source"))
                .filter(Objects::nonNull)
                .map(Object::toString)
                .distinct()
                .toList();

        // 3. Answer. Context is in the system message so memory only stores plain questions and answers
        String answer = chatClient.prompt()
                .system(SYSTEM_PROMPT + "\n\nContext:\n" + context)
                .user(question)
                .tools(tools)
                .advisors(a -> a.param(ChatMemory.CONVERSATION_ID, conversationId))
                .call()
                .content();

        return new ChatResponse(conversationId, answer, sources);
    }

    @GetMapping("/api/chat/test-count")
    public String testCount() {
        long count = tools.countApprovedOrphanages();
        return "Approved orphanages: " + count;
    }
}