package com.cortex.backend.adapter;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.io.File;
import java.util.List;
import java.util.Map;

/**
 * VaultX Codebase Adapter.
 * Parses the built-in VaultX Java/Spring Boot codebase (pom.xml + .java files)
 * into normalized Cortex entities, dependency relationships, and scan events.
 */
public class VaultXAdapter implements DomainAdapter {

    private static final Logger log = LoggerFactory.getLogger(VaultXAdapter.class);

    private final String rootPath;

    private List<Map<String, Object>> parsedEntities;
    private List<Map<String, Object>> parsedRelationships;
    private List<Map<String, Object>> parsedEvents;
    private boolean isParsed = false;

    public VaultXAdapter() {
        this(null);
    }

    public VaultXAdapter(String rootPath) {
        this.rootPath = rootPath;
    }

    private synchronized void parseCodebase() {
        if (isParsed) return;

        File root = resolveRoot();
        JavaSourceScanner.ScanResult result = JavaSourceScanner.scan(
                root,
                "vaultx",
                "com.vaultx.VaultX",
                "com.vaultx.VaultXApplication",
                "VaultXApplication"
        );

        this.parsedEntities = result.entities;
        this.parsedRelationships = result.relationships;
        this.parsedEvents = result.events;
        this.isParsed = true;

        log.info("VaultXAdapter: Parsed {} entities, {} relationships, {} events from '{}'",
                parsedEntities.size(), parsedRelationships.size(), parsedEvents.size(), root.getPath());
    }

    private File resolveRoot() {
        File root = rootPath != null ? new File(rootPath) : new File("../adapter/VaultX");
        if (!root.exists()) {
            for (String fallback : List.of("../adapter/VaultX", "adapter/VaultX", "../../adapter/VaultX")) {
                File f = new File(fallback);
                if (f.exists()) {
                    return f;
                }
            }
        }
        return root;
    }

    @Override
    public String getId() {
        return "vaultx";
    }

    @Override
    public String getName() {
        return "VaultX Codebase Adapter";
    }

    @Override
    public String getDescription() {
        return "Parses Java / Spring Boot codebase into normalized Cortex entities, dependency relationships, and scan events";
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
