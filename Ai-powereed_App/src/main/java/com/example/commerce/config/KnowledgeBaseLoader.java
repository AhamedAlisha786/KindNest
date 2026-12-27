package com.example.commerce.config;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.ai.document.Document;
import org.springframework.ai.reader.pdf.PagePdfDocumentReader;
import org.springframework.ai.transformer.splitter.TokenTextSplitter;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.io.Resource;
import org.springframework.core.io.support.PathMatchingResourcePatternResolver;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

@Component
public class KnowledgeBaseLoader implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(KnowledgeBaseLoader.class);

    private final VectorStore vectorStore;
    private final JdbcTemplate jdbc;

    public KnowledgeBaseLoader(VectorStore vectorStore, JdbcTemplate jdbc) {
        this.vectorStore = vectorStore;
        this.jdbc = jdbc;
    }

    @Override
    public void run(ApplicationArguments args) throws Exception {
        Integer count = jdbc.queryForObject("SELECT COUNT(*) FROM vector_store", Integer.class);
        if (count != null && count > 0) {
            log.info("Knowledge base already loaded ({} chunks), skipping ingestion", count);
            return;
        }

        Resource[] pdfs = new PathMatchingResourcePatternResolver()
                .getResources("classpath:knowledge-base/*.pdf");
        TokenTextSplitter splitter = new TokenTextSplitter();

        for (Resource pdf : pdfs) {
            List<Document> pages = new PagePdfDocumentReader(pdf).get();

            // 1. Join the pages and clean the text
            String text = pages.stream()
                    .map(Document::getText)
                    .collect(Collectors.joining("\n"))
                    .replaceAll("KindNest\\s+Knowledge\\s+Base\\s*•\\s*Draft\\s+content\\s+for\\s+RAG(\\s+Page\\s+\\d+)?", " ")
                    .replaceAll("[ \\t]+", " ")
                    .trim();

            // 2. Split at numbered section headings like "3. Frequently asked questions"
            String[] sections = text.split("(?m)(?=^\\s*\\d+\\.\\s+[A-Z])");

            String title = pdf.getFilename().replace(".pdf", "").replace("_", " ");
            List<Document> docs = new ArrayList<>();

            for (String section : sections) {
                String body = section.trim();
                if (body.length() < 120) {
                    continue; // skip tiny leftovers
                }
                docs.add(new Document(title + "\n" + body,
                        Map.of("source", pdf.getFilename())));
            }

            // 3. Safety net: split any section that is still too long
            List<Document> chunks = splitter.apply(docs);
            vectorStore.add(chunks);
            log.info("Loaded {} chunks from {}", chunks.size(), pdf.getFilename());
        }
    }
}