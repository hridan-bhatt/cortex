package com.cortex.backend.service;

import com.cortex.backend.adapter.DomainAdapter;
import com.cortex.backend.entity.EdgeEntity;
import com.cortex.backend.entity.FactEntity;
import com.cortex.backend.entity.NodeEntity;
import com.cortex.backend.repository.EdgeRepository;
import com.cortex.backend.repository.FactRepository;
import com.cortex.backend.repository.NodeRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;


import com.cortex.backend.repository.ProvenanceRepository;

@Service
public class IngestionService {

    private static final Logger log = LoggerFactory.getLogger(IngestionService.class);

    private final NodeRepository nodeRepo;
    private final EdgeRepository edgeRepo;
    private final FactRepository factRepo;
    private final ProvenanceRepository provRepo;

    public IngestionService(NodeRepository nodeRepo, EdgeRepository edgeRepo, FactRepository factRepo, ProvenanceRepository provRepo) {
        this.nodeRepo = nodeRepo;
        this.edgeRepo = edgeRepo;
        this.factRepo = factRepo;
        this.provRepo = provRepo;
    }

    private final Object ingestLock = new Object();

    @Transactional
    public Map<String, Integer> ingest(DomainAdapter adapter) {
        synchronized (ingestLock) {
            provRepo.deleteAllInBatch();
            factRepo.deleteAllInBatch();
            edgeRepo.deleteAllInBatch();
            nodeRepo.deleteAllInBatch();

            List<Map<String, Object>> entities = adapter.extractEntities();
            List<Map<String, Object>> relationships = adapter.extractRelationships();
            List<Map<String, Object>> events = adapter.extractEvents();

            Map<String, NodeEntity> nodesByKey = new LinkedHashMap<>();
            for (Map<String, Object> ent : entities) {
                String eType = str(ent, "type");
                String eId = str(ent, "id");
                if (eType == null || eId == null) continue;

                String eName;
                if (ent.get("name") != null && !ent.get("name").toString().isBlank()) {
                    eName = ent.get("name").toString();
                } else {
                    int lastDot = eId.lastIndexOf('.');
                    eName = (lastDot >= 0 && lastDot < eId.length() - 1) ? eId.substring(lastDot + 1) : eId;
                }
                @SuppressWarnings("unchecked")
                Map<String, Object> props = (Map<String, Object>) ent.getOrDefault("properties", new HashMap<>());

                String key = eType + ":" + eId;
                NodeEntity node = nodesByKey.get(key);
                if (node == null) {
                    node = new NodeEntity();
                    node.setEntityType(eType);
                    node.setEntityId(eId);
                    nodesByKey.put(key, node);
                }
                node.setEntityName(eName);
                node.setProperties(props);
            }

            List<NodeEntity> savedNodes = nodeRepo.saveAllAndFlush(nodesByKey.values());
            int entitiesCount = savedNodes.size();

            Map<String, String> nodeMap = new HashMap<>(savedNodes.size() * 2);
            for (NodeEntity n : savedNodes) {
                nodeMap.put(n.getEntityType() + ":" + n.getEntityId(), n.getId());
            }

            Map<String, EdgeEntity> edgesByKey = new LinkedHashMap<>();
            for (Map<String, Object> rel : relationships) {
                String sKey = str(rel, "source_type") + ":" + str(rel, "source_id");
                String tKey = str(rel, "target_type") + ":" + str(rel, "target_id");
                String sDbId = nodeMap.get(sKey);
                String tDbId = nodeMap.get(tKey);
                if (sDbId == null || tDbId == null) continue;

                String relType = str(rel, "type");
                if (relType == null) continue;
                double conf = rel.containsKey("confidence") ? ((Number) rel.get("confidence")).doubleValue() : 1.0;

                String edgeKey = sDbId + "->" + tDbId + ":" + relType;
                EdgeEntity existing = edgesByKey.get(edgeKey);
                if (existing != null && existing.getConfidence() >= conf) {
                    continue;
                }

                EdgeEntity edge = existing != null ? existing : new EdgeEntity();
                edge.setSourceId(sDbId);
                edge.setTargetId(tDbId);
                edge.setRelationshipType(relType);
                edge.setConfidence(conf);
                edge.setEvidenceRef(str(rel, "evidence_ref"));
                @SuppressWarnings("unchecked")
                Map<String, Object> meta = (Map<String, Object>) rel.getOrDefault("metadata", new HashMap<>());
                edge.setMetadataJson(meta);
                edgesByKey.put(edgeKey, edge);
            }

            edgeRepo.saveAll(edgesByKey.values());
            int relationshipsCount = edgesByKey.size();

            List<FactEntity> factsToSave = new ArrayList<>(events.size() + 1);
            for (Map<String, Object> ev : events) {
                FactEntity fact = new FactEntity();
                String evType = str(ev, "type");
                fact.setFactType(evType != null ? evType : "EVENT");
                fact.setFactData(ev);
                fact.setInferred(false);
                fact.setSourceData(ev.containsKey("source") ? str(ev, "source") : "adapter");
                factsToSave.add(fact);
            }

            FactEntity memoryFact = new FactEntity();
            memoryFact.setFactType("MEMORY_EVENT_DOMAIN_INGESTED");
            memoryFact.setFactData(Map.of(
                    "event_type", "domain_ingested",
                    "payload", Map.of(
                            "entities", entitiesCount,
                            "relationships", relationshipsCount,
                            "events", events.size()
                    ),
                    "timestamp", LocalDateTime.now().toString()
            ));
            memoryFact.setInferred(false);
            memoryFact.setSourceData(adapter.getId() != null ? adapter.getId() : adapter.getClass().getSimpleName());
            factsToSave.add(memoryFact);

            factRepo.saveAll(factsToSave);

            log.info("Ingestion complete: {} entities, {} relationships, {} events",
                    entitiesCount, relationshipsCount, events.size());

            return Map.of(
                    "entities_ingested", entitiesCount,
                    "relationships_ingested", relationshipsCount,
                    "events_ingested", events.size()
            );
        }
    }

    private String str(Map<String, Object> m, String key) {
        Object v = m.get(key);
        return v == null ? null : v.toString();
    }
}
