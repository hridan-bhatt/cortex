package com.cortex.backend.adapter;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.io.File;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/**
 * Java Project Codebase Adapter.
 * Analyzes an arbitrary Java project directory using two-pass source and Maven scanning,
 * extracting entities, dependency relationships, and scan events into the Cortex graph.
 */
public class JavaProjectAdapter implements DomainAdapter {

    private static final Logger log = LoggerFactory.getLogger(JavaProjectAdapter.class);

    private final String rootPath;
    private List<Map<String, Object>> parsedEntities;
    private List<Map<String, Object>> parsedRelationships;
    private List<Map<String, Object>> parsedEvents;
    private boolean isParsed = false;

    public JavaProjectAdapter(String rootPath) {
        this.rootPath = rootPath;
    }

    private synchronized void parseCodebase() {
        if (isParsed) return;

        File root = new File(rootPath);
        if (!root.exists() || !root.isDirectory()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Directory does not exist: " + rootPath);
        }

        List<File> javaFiles = new ArrayList<>();
        JavaSourceScanner.findFiles(root, ".java", javaFiles);
        if (javaFiles.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "No Java sources found at path: " + rootPath);
        }

        JavaSourceScanner.ScanResult result = JavaSourceScanner.scan(
                root,
                "java",
                "",
                null,
                null
        );

        this.parsedEntities = result.entities;
        this.parsedRelationships = result.relationships;
        this.parsedEvents = result.events;
        this.isParsed = true;

        log.info("JavaProjectAdapter: Parsed {} entities, {} relationships, {} events from '{}'",
                parsedEntities.size(), parsedRelationships.size(), parsedEvents.size(), rootPath);
    }

    @Override
    public String getId() {
        return "java";
    }

    @Override
    public String getName() {
        return "Java Project Codebase Adapter";
    }

    @Override
    public String getDescription() {
        return "Parses arbitrary Java codebase into normalized Cortex entities, dependency relationships, and scan events";
    }

    @Override
    public String getSupportedDomain() {
        return "Java / Spring Boot";
    }

    @Override
    public List<Map<String, Object>> extractEntities() {
        parseCodebase();
        return parsedEntities;
    }

    @Override
    public List<Map<String, Object>> extractRelationships() {
        parseCodebase();
        return parsedRelationships;
    }

    @Override
    public List<Map<String, Object>> extractEvents() {
        parseCodebase();
        return parsedEvents;
    }
}
