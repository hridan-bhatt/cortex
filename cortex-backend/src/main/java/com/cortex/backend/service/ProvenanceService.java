package com.cortex.backend.service;

import com.cortex.backend.dto.GraphDtos;
import com.cortex.backend.dto.ReasonDtos;
import com.cortex.backend.entity.*;
import com.cortex.backend.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;


@Service
public class ProvenanceService {

    private static final Pattern EDGE_REF_PATTERN = Pattern.compile("edge:([^\\s|,]+)");

    private final FactRepository factRepo;
    private final ProvenanceRepository provRepo;
    private final RuleRepository ruleRepo;
    private final EdgeRepository edgeRepo;
    private final NodeRepository nodeRepo;

    public ProvenanceService(FactRepository factRepo, ProvenanceRepository provRepo,
                              RuleRepository ruleRepo, EdgeRepository edgeRepo,
                              NodeRepository nodeRepo) {
        this.factRepo = factRepo;
        this.provRepo = provRepo;
        this.ruleRepo = ruleRepo;
        this.edgeRepo = edgeRepo;
        this.nodeRepo = nodeRepo;
    }

    @Transactional(readOnly = true)
    public GraphDtos.EvidenceResponse getEvidenceForFact(String factId) {
        GraphDtos.EvidenceResponse response = new GraphDtos.EvidenceResponse();
        response.setEvidenceChain(List.of());
        response.setConsumedFacts(List.of());

        Optional<FactEntity> factOpt = factRepo.findById(factId);
        if (factOpt.isEmpty()) {
            return response; // fact is null
        }

        FactEntity fact = factOpt.get();
        response.setFact(toFactDto(fact));

        Optional<ProvenanceEntity> provOpt = provRepo.findByFactId(factId);
        Map<String, Object> sourceDataDetails = new HashMap<>();
        sourceDataDetails.put("source_ref", fact.getSourceData());

        if (provOpt.isPresent()) {
            ProvenanceEntity prov = provOpt.get();
            response.setEvidenceChain(prov.getEvidenceChain() != null ? prov.getEvidenceChain() : List.of());

            //get rule info if present
            if (fact.getRuleId() != null) {
                Optional<RuleEntity> ruleOpt = ruleRepo.findById(fact.getRuleId());
                if (ruleOpt.isPresent()) {
                    RuleEntity rule = ruleOpt.get();
                    Map<String, Object> ruleInfo = new LinkedHashMap<>();
                    ruleInfo.put("id", rule.getId());
                    ruleInfo.put("rule_name", rule.getRuleName());
                    ruleInfo.put("condition_vocab", rule.getConditionVocab());
                    ruleInfo.put("action_type", rule.getActionType());
                    ruleInfo.put("firing_order", rule.getFiringOrder());
                    response.setRuleFired(ruleInfo);
                }
            }


            String sourceData = fact.getSourceData();
            if (sourceData != null && sourceData.contains("edge:")) {
                List<Map<String, Object>> edgeList = new ArrayList<>();
                Matcher matcher = EDGE_REF_PATTERN.matcher(sourceData);
                while (matcher.find()) {
                    String edgeIdStr = matcher.group(1);
                    edgeRepo.findById(edgeIdStr).ifPresent(edge -> {
                        Optional<NodeEntity> sNode = nodeRepo.findById(edge.getSourceId());
                        Optional<NodeEntity> tNode = nodeRepo.findById(edge.getTargetId());
                        Map<String, Object> edgeDetails = new LinkedHashMap<>();
                        edgeDetails.put("id", edge.getId());
                        edgeDetails.put("relationship_type", edge.getRelationshipType());
                        edgeDetails.put("confidence", edge.getConfidence());
                        edgeDetails.put("evidence_ref", edge.getEvidenceRef());
                        edgeDetails.put("source_entity", sNode.map(NodeEntity::getEntityId).orElse(null));
                        edgeDetails.put("target_entity", tNode.map(NodeEntity::getEntityId).orElse(null));
                        edgeList.add(edgeDetails);
                    });
                }
                if (!edgeList.isEmpty()) {
                    sourceDataDetails.put("edge_details", edgeList.get(0));
                    sourceDataDetails.put("edges", edgeList);
                }
            }

            List<ReasonDtos.FactDto> consumed = resolveConsumedFacts(fact);
            response.setConsumedFacts(consumed);
        }

        response.setSourceData(sourceDataDetails);
        return response;
    }

    private List<ReasonDtos.FactDto> resolveConsumedFacts(FactEntity fact) {
        Map<String, Object> data = fact.getFactData();
        if (data == null || data.isEmpty()) {
            return List.of();
        }

        Set<String> targetEntityIds = new LinkedHashSet<>();
        Object causedBy = data.get("caused_by");
        if (causedBy != null) targetEntityIds.add(causedBy.toString());
        Object entityA = data.get("entity_a");
        if (entityA != null) targetEntityIds.add(entityA.toString());
        Object entityB = data.get("entity_b");
        if (entityB != null) targetEntityIds.add(entityB.toString());
        Object targetEntityId = data.get("target_entity_id");
        if (targetEntityId != null) targetEntityIds.add(targetEntityId.toString());
        Object viaEntityId = data.get("via_entity_id");
        if (viaEntityId != null) targetEntityIds.add(viaEntityId.toString());

        if (targetEntityIds.isEmpty()) {
            return List.of();
        }

        List<FactEntity> allFacts = factRepo.findAll();
        List<ReasonDtos.FactDto> consumed = new ArrayList<>();
        Set<String> seenIds = new HashSet<>();
        for (FactEntity f : allFacts) {
            if (f.getId().equals(fact.getId()) || !seenIds.add(f.getId())) continue;
            Map<String, Object> fData = f.getFactData();
            if (fData == null) continue;
            Object fEnt = fData.get("entity_id");
            if (fEnt == null) fEnt = fData.get("medication_id");
            if (fEnt != null && targetEntityIds.contains(fEnt.toString())) {
                consumed.add(toFactDto(f));
            }
        }
        return consumed;
    }

    private ReasonDtos.FactDto toFactDto(FactEntity f) {
        ReasonDtos.FactDto dto = new ReasonDtos.FactDto();
        dto.setId(f.getId());
        dto.setFactType(f.getFactType());
        dto.setFactData(f.getFactData());
        dto.setInferred(Boolean.TRUE.equals(f.getInferred()));
        dto.setRuleId(f.getRuleId());
        dto.setSourceData(f.getSourceData());
        dto.setCreatedAt(f.getCreatedAt());
        return dto;
    }
}
