package com.cortex.backend.adapter;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.w3c.dom.Document;
import org.w3c.dom.Element;
import org.w3c.dom.NodeList;

import javax.xml.parsers.DocumentBuilderFactory;
import java.io.File;
import java.nio.file.Files;
import java.time.Instant;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Shared two-pass Java / Maven AST-like source scanner used by codebase adapters.
 */
final class JavaSourceScanner {

    private static final Logger log = LoggerFactory.getLogger(JavaSourceScanner.class);

    private static final Set<String> IGNORED_DIRS = Set.of("target", "build", "node_modules", "out", "dist");
    private static final Pattern PKG_PATTERN = Pattern.compile("\\bpackage\\s+([a-zA-Z0-9_.]+)\\s*;");
    private static final Pattern TYPE_DECL_PATTERN = Pattern.compile(
            "(?:public|protected|private)?\\s*(?:static\\s+)?(?:final\\s+)?(?:abstract\\s+)?" +
            "(class|interface|enum|record)\\s+([a-zA-Z_][a-zA-Z0-9_]*)");
    private static final Pattern IMPORT_PATTERN = Pattern.compile(
            "^import\\s+(?:static\\s+)?([a-zA-Z0-9_.*]+)\\s*;");
    private static final Pattern ENDPOINT_PATTERN = Pattern.compile(
            "@(GetMapping|PostMapping|PutMapping|DeleteMapping|PatchMapping|RequestMapping)" +
            "(?:\\s*\\((?:[^)]*?(?:value|path)\\s*=\\s*|\\s*)?[\"']([^\"']*)[\"'][^)]*\\))?");
    private static final Pattern FIELD_PATTERN = Pattern.compile(
            "(?:@Autowired\\s+)?(?:private|protected|public)?\\s*(?:static\\s+)?(?:final\\s+)?" +
            "([A-Z][a-zA-Z0-9_]*)\\s+[a-zA-Z_][a-zA-Z0-9_]*\\s*[;=]");
    private static final Pattern GENERIC_PATTERN = Pattern.compile(
            "(?:List|Set|Collection|Map|Optional|ResponseEntity|CompletableFuture)<(?:[^<>]*,\\s*)?" +
            "([A-Z][a-zA-Z0-9_]*)>");
    private static final Pattern EXTENDS_PATTERN = Pattern.compile("\\bextends\\s+([A-Z][a-zA-Z0-9_,\\s]+?)(?=\\bimplements\\b|\\{|$)");
    private static final Pattern IMPLEMENTS_PATTERN = Pattern.compile("\\bimplements\\s+([A-Z][a-zA-Z0-9_,\\s]+?)(?=\\{|$)");
    private static final Pattern TYPE_REF_PATTERN = Pattern.compile("\\b([A-Z][a-zA-Z0-9_]*)\\b");

    private JavaSourceScanner() {
    }

    static final class ScanResult {
        final List<Map<String, Object>> entities;
        final List<Map<String, Object>> relationships;
        final List<Map<String, Object>> events;

        ScanResult(List<Map<String, Object>> entities,
                   List<Map<String, Object>> relationships,
                   List<Map<String, Object>> events) {
            this.entities = entities;
            this.relationships = relationships;
            this.events = events;
        }
    }

    private static final class ParsedSource {
        final File file;
        final String cleanContent;
        final String pkg;
        final String className;
        final String fullClassId;
        final String initialType;

        ParsedSource(File file, String cleanContent, String pkg, String className, String fullClassId, String initialType) {
            this.file = file;
            this.cleanContent = cleanContent;
            this.pkg = pkg;
            this.className = className;
            this.fullClassId = fullClassId;
            this.initialType = initialType;
        }
    }

    static ScanResult scan(File root,
                           String adapterId,
                           String defaultPkgFallback,
                           String defaultAppId,
                           String defaultAppName) {
        List<File> javaFiles = new ArrayList<>();
        findFiles(root, ".java", javaFiles);
        javaFiles.sort(Comparator.comparing(File::getPath));

        Map<String, Map<String, Object>> entitiesMap = new LinkedHashMap<>();
        Map<String, Map<String, Object>> relsMap = new LinkedHashMap<>();
        List<Map<String, Object>> events = new ArrayList<>();

        List<ParsedSource> parsedSources = new ArrayList<>();
        Map<String, String> fullIdToType = new HashMap<>();
        Map<String, List<String>> simpleToFullIds = new HashMap<>();
        Map<String, Set<String>> pkgToClasses = new HashMap<>();

        String appCandidateId = null;
        String appCandidateName = null;
        String commonPkg = "";

        // Pass 1: strip comments, extract declarations, build full two-pass symbol table
        for (File jFile : javaFiles) {
            try {
                String raw = Files.readString(jFile.toPath());
                String clean = stripCommentsPreservingLines(raw);

                Matcher pkgMatcher = PKG_PATTERN.matcher(clean);
                String pkg = pkgMatcher.find() ? pkgMatcher.group(1) : defaultPkgFallback;
                if (pkg == null) pkg = "";
                if (!pkg.isEmpty() && commonPkg.isEmpty()) {
                    commonPkg = pkg;
                }

                String fileBase = jFile.getName().replace(".java", "");
                TypeSelection typeSel = selectPrimaryType(clean, fileBase);
                String className = typeSel.className;
                String declKind = typeSel.declKind;
                String fullClassId = pkg.isEmpty() ? className : pkg + "." + className;
                String entityType = detectEntityType(clean, declKind);

                parsedSources.add(new ParsedSource(jFile, clean, pkg, className, fullClassId, entityType));
                fullIdToType.put(fullClassId, entityType);
                simpleToFullIds.computeIfAbsent(className, k -> new ArrayList<>()).add(fullClassId);
                pkgToClasses.computeIfAbsent(pkg, k -> new HashSet<>()).add(className);

                if (clean.contains("@SpringBootApplication")) {
                    appCandidateId = fullClassId;
                    appCandidateName = className;
                } else if (appCandidateId == null && (className.endsWith("Application") || clean.contains("public static void main"))) {
                    appCandidateId = fullClassId;
                    appCandidateName = className;
                }
            } catch (Exception e) {
                log.warn("{}: Error reading Java source '{}': {}", adapterId, jFile.getPath(), e.getMessage());
            }
        }

        // Determine canonical Application node
        String appEntityId = appCandidateId;
        String appEntityName = appCandidateName;
        if (appEntityId == null) {
            if (defaultAppId != null && defaultAppName != null) {
                appEntityId = defaultAppId;
                appEntityName = defaultAppName;
            } else {
                String dirClean = root.getName().replaceAll("[^a-zA-Z0-9_]", "");
                if (dirClean.isEmpty()) dirClean = "Project";
                appEntityName = dirClean + "Application";
                appEntityId = (commonPkg.isEmpty() ? "app" : commonPkg) + "." + appEntityName;
            }
        }
        Map<String, Object> appProps = new HashMap<>();
        appProps.put("framework", appCandidateId != null ? "Spring Boot" : "Java / Spring Boot");
        if (!commonPkg.isEmpty()) {
            appProps.put("package", commonPkg);
        }
        entitiesMap.put(appEntityId, entity("Application", appEntityId, appEntityName, appProps));
        fullIdToType.put(appEntityId, "Application");

        // Parse Maven pom.xml dependencies
        List<File> pomFiles = new ArrayList<>();
        findFiles(root, "pom.xml", pomFiles);
        for (File pomFile : pomFiles) {
            try {
                Document doc = DocumentBuilderFactory.newInstance().newDocumentBuilder().parse(pomFile);
                doc.getDocumentElement().normalize();
                NodeList deps = doc.getElementsByTagName("dependency");
                for (int i = 0; i < deps.getLength(); i++) {
                    Element dep = (Element) deps.item(i);
                    String groupId = textOf(dep, "groupId", "org");
                    String artifactId = textOf(dep, "artifactId", null);
                    if (artifactId == null || artifactId.isBlank()) continue;

                    String libId = "maven:" + groupId + ":" + artifactId;
                    entitiesMap.putIfAbsent(libId, entity("Library", libId, artifactId,
                            Map.of("group_id", groupId, "artifact_id", artifactId)));
                    addRel(relsMap, "Application", appEntityId, "Library", libId,
                            "DEPENDS_ON", 1.0, "pom.xml:" + pomFile.getName(),
                            Map.of("dependency_source", "pom.xml"));
                }
            } catch (Exception e) {
                log.warn("{}: Error parsing pom.xml '{}': {}", adapterId, pomFile.getPath(), e.getMessage());
            }
        }

        // Pass 2: resolve entities, endpoints, and cross-file dependencies (order-independent)
        for (ParsedSource src : parsedSources) {
            String entityType = src.fullClassId.equals(appEntityId) ? "Application" : src.initialType;
            entitiesMap.put(src.fullClassId, entity(entityType, src.fullClassId, src.className,
                    Map.of("package", src.pkg, "file_path", src.file.getPath())));

            if (!src.fullClassId.equals(appEntityId)) {
                addRel(relsMap, "Application", appEntityId, entityType, src.fullClassId,
                        "OWNS", 1.0, src.className + ".java:L1",
                        Map.of("container", appEntityName));
            }

            // Collect per-file imports so same-simple-name classes resolve cleanly
            Map<String, String> importedSimpleToFull = new HashMap<>();
            List<String> wildcardPkgs = new ArrayList<>();
            String[] lines = src.cleanContent.split("\\r?\\n", -1);

            for (int lineIdx = 0; lineIdx < lines.length; lineIdx++) {
                String line = lines[lineIdx].trim();
                Matcher impMatcher = IMPORT_PATTERN.matcher(line);
                if (impMatcher.find()) {
                    String imported = impMatcher.group(1);
                    if (imported.endsWith(".*")) {
                        wildcardPkgs.add(imported.substring(0, imported.length() - 2));
                    } else {
                        String impSimple = imported.substring(imported.lastIndexOf('.') + 1);
                        if (fullIdToType.containsKey(imported)) {
                            importedSimpleToFull.put(impSimple, imported);
                            if (!imported.equals(src.fullClassId)) {
                                String targetType = fullIdToType.getOrDefault(imported, "Class");
                                addRel(relsMap, entityType, src.fullClassId, targetType, imported,
                                        "DEPENDS_ON", 0.9, src.className + ".java:L" + (lineIdx + 1),
                                        Map.of("dependency_type", "import"));
                            }
                        } else if (simpleToFullIds.containsKey(impSimple)) {
                            String resolved = resolveByImportsOrPackage(impSimple, src.pkg, importedSimpleToFull, wildcardPkgs, simpleToFullIds);
                            if (resolved != null && !resolved.equals(src.fullClassId)) {
                                importedSimpleToFull.put(impSimple, resolved);
                                String targetType = fullIdToType.getOrDefault(resolved, "Class");
                                addRel(relsMap, entityType, src.fullClassId, targetType, resolved,
                                        "DEPENDS_ON", 0.9, src.className + ".java:L" + (lineIdx + 1),
                                        Map.of("dependency_type", "import"));
                            }
                        }
                    }
                }
            }

            // Controller endpoints (class-level prefix + method-level mapping)
            if ("Controller".equals(entityType)) {
                extractEndpoints(src, lines, entitiesMap, relsMap);
            }

            // Inheritance, fields, generics, and type references on cleaned code lines
            for (int lineIdx = 0; lineIdx < lines.length; lineIdx++) {
                String line = lines[lineIdx].trim();
                if (line.isEmpty() || line.startsWith("package ") || line.startsWith("import ")) {
                    continue;
                }

                // Class extends / implements
                if (line.contains("extends ") && (line.contains("class ") || line.contains("interface "))) {
                    Matcher extMatcher = EXTENDS_PATTERN.matcher(line);
                    if (extMatcher.find()) {
                        for (String rawParent : extMatcher.group(1).split(",")) {
                            String simple = stripGenerics(rawParent);
                            String targetFull = resolveByImportsOrPackage(simple, src.pkg, importedSimpleToFull, wildcardPkgs, simpleToFullIds);
                            if (targetFull != null && !targetFull.equals(src.fullClassId)) {
                                String relKind = "Interface".equals(fullIdToType.get(targetFull)) && "class".equals(selectPrimaryType(src.cleanContent, src.className).declKind)
                                        ? "IMPLEMENTS" : "DEPENDS_ON";
                                addRel(relsMap, entityType, src.fullClassId,
                                        fullIdToType.getOrDefault(targetFull, "Class"), targetFull,
                                        relKind, 1.0, src.className + ".java:L" + (lineIdx + 1),
                                        Map.of("dependency_type", "inheritance"));
                            }
                        }
                    }
                }
                if (line.contains("implements ") && line.contains("class ")) {
                    Matcher implMatcher = IMPLEMENTS_PATTERN.matcher(line);
                    if (implMatcher.find()) {
                        for (String rawIface : implMatcher.group(1).split(",")) {
                            String simple = stripGenerics(rawIface);
                            String targetFull = resolveByImportsOrPackage(simple, src.pkg, importedSimpleToFull, wildcardPkgs, simpleToFullIds);
                            if (targetFull != null && !targetFull.equals(src.fullClassId)) {
                                addRel(relsMap, entityType, src.fullClassId,
                                        fullIdToType.getOrDefault(targetFull, "Interface"), targetFull,
                                        "IMPLEMENTS", 1.0, src.className + ".java:L" + (lineIdx + 1),
                                        Map.of("dependency_type", "implements"));
                            }
                        }
                    }
                }

                // Field injections and direct member references
                Matcher fieldMatcher = FIELD_PATTERN.matcher(line);
                if (fieldMatcher.find()) {
                    String targetSimple = fieldMatcher.group(1);
                    String targetFull = resolveByImportsOrPackage(targetSimple, src.pkg, importedSimpleToFull, wildcardPkgs, simpleToFullIds);
                    if (targetFull != null && !targetFull.equals(src.fullClassId)) {
                        addRel(relsMap, entityType, src.fullClassId,
                                fullIdToType.getOrDefault(targetFull, "Service"), targetFull,
                                "DEPENDS_ON", 1.0, src.className + ".java:L" + (lineIdx + 1),
                                Map.of("dependency_type", "@Autowired_field"));
                    }
                }

                // Generic type references (List<T>, Optional<T>, etc.)
                Matcher genMatcher = GENERIC_PATTERN.matcher(line);
                while (genMatcher.find()) {
                    String targetSimple = genMatcher.group(1);
                    String targetFull = resolveByImportsOrPackage(targetSimple, src.pkg, importedSimpleToFull, wildcardPkgs, simpleToFullIds);
                    if (targetFull != null && !targetFull.equals(src.fullClassId)) {
                        addRel(relsMap, entityType, src.fullClassId,
                                fullIdToType.getOrDefault(targetFull, "Entity"), targetFull,
                                "DEPENDS_ON", 0.95, src.className + ".java:L" + (lineIdx + 1),
                                Map.of("dependency_type", "field_generic"));
                    }
                }

                // Parameter / constructor / local type references to known internal classes
                Matcher refMatcher = TYPE_REF_PATTERN.matcher(line);
                while (refMatcher.find()) {
                    String cand = refMatcher.group(1);
                    if (!cand.equals(src.className) && simpleToFullIds.containsKey(cand)) {
                        String targetFull = resolveByImportsOrPackage(cand, src.pkg, importedSimpleToFull, wildcardPkgs, simpleToFullIds);
                        if (targetFull != null && !targetFull.equals(src.fullClassId)) {
                            addRel(relsMap, entityType, src.fullClassId,
                                    fullIdToType.getOrDefault(targetFull, "Class"), targetFull,
                                    "DEPENDS_ON", 0.85, src.className + ".java:L" + (lineIdx + 1),
                                    Map.of("dependency_type", "type_reference"));
                        }
                    }
                }
            }
        }

        events.add(Map.of(
                "type", "SourceSnapshot",
                "entity_id", appEntityId,
                "timestamp", Instant.now().toString(),
                "source", "scanner:" + adapterId,
                "details", Map.of(
                        "root_dir", root.getName(),
                        "java_files", parsedSources.size(),
                        "pom_files", pomFiles.size(),
                        "entities_discovered", entitiesMap.size()
                )
        ));

        return new ScanResult(
                new ArrayList<>(entitiesMap.values()),
                new ArrayList<>(relsMap.values()),
                events
        );
    }

    private static void extractEndpoints(ParsedSource src,
                                         String[] lines,
                                         Map<String, Map<String, Object>> entitiesMap,
                                         Map<String, Map<String, Object>> relsMap) {
        String classBasePath = "";
        boolean insideTypeBody = false;

        for (int i = 0; i < lines.length; i++) {
            String line = lines[i].trim();
            if (!insideTypeBody && TYPE_DECL_PATTERN.matcher(line).find()) {
                insideTypeBody = true;
            }
            Matcher ep = ENDPOINT_PATTERN.matcher(line);
            if (!ep.find()) continue;

            String mappingAnn = ep.group(1);
            String pathVal = ep.group(2) != null ? ep.group(2) : "";

            if (!insideTypeBody && "RequestMapping".equals(mappingAnn)) {
                classBasePath = pathVal;
                continue;
            }

            String fullPath = combinePaths(classBasePath, pathVal);
            String methodUpper = mappingAnn.toUpperCase();
            String apiId = "API:" + methodUpper + ":" + fullPath;
            entitiesMap.putIfAbsent(apiId, entity("API", apiId, methodUpper + " " + fullPath,
                    Map.of("endpoint", fullPath, "http_method", methodUpper)));
            addRel(relsMap, "Controller", src.fullClassId, "API", apiId,
                    "IMPLEMENTS", 1.0, src.className + ".java:L" + (i + 1),
                    Map.of("endpoint", fullPath));
        }
    }

    private static String combinePaths(String base, String sub) {
        String b = base == null ? "" : base.trim();
        String s = sub == null ? "" : sub.trim();
        if (b.isEmpty() && s.isEmpty()) return "/";
        if (b.isEmpty()) return s.startsWith("/") ? s : "/" + s;
        if (s.isEmpty()) return b.startsWith("/") ? b : "/" + b;
        String bNorm = b.endsWith("/") ? b.substring(0, b.length() - 1) : b;
        String sNorm = s.startsWith("/") ? s : "/" + s;
        String combined = bNorm + sNorm;
        return combined.startsWith("/") ? combined : "/" + combined;
    }

    private static String resolveByImportsOrPackage(String simpleName,
                                                    String currentPkg,
                                                    Map<String, String> importedSimpleToFull,
                                                    List<String> wildcardPkgs,
                                                    Map<String, List<String>> simpleToFullIds) {
        String directImport = importedSimpleToFull.get(simpleName);
        if (directImport != null) return directImport;

        List<String> candidates = simpleToFullIds.get(simpleName);
        if (candidates == null || candidates.isEmpty()) return null;

        if (!currentPkg.isEmpty()) {
            String samePkg = currentPkg + "." + simpleName;
            if (candidates.contains(samePkg)) return samePkg;
        }
        for (String wp : wildcardPkgs) {
            String wildMatch = wp + "." + simpleName;
            if (candidates.contains(wildMatch)) return wildMatch;
        }
        return candidates.size() == 1 ? candidates.get(0) : null;
    }

    private static final class TypeSelection {
        final String declKind;
        final String className;

        TypeSelection(String declKind, String className) {
            this.declKind = declKind;
            this.className = className;
        }
    }

    private static TypeSelection selectPrimaryType(String cleanContent, String fileBase) {
        Matcher m = TYPE_DECL_PATTERN.matcher(cleanContent);
        String firstKind = "class";
        String firstName = null;
        while (m.find()) {
            String kind = m.group(1);
            String name = m.group(2);
            if (name.equals(fileBase)) {
                return new TypeSelection(kind, name);
            }
            if (firstName == null) {
                firstKind = kind;
                firstName = name;
            }
        }
        return new TypeSelection(firstKind, firstName != null ? firstName : fileBase);
    }

    private static String detectEntityType(String clean, String declKind) {
        if (clean.contains("@RestController") || clean.contains("@Controller")) return "Controller";
        if (clean.contains("@Service")) return "Service";
        if (clean.contains("@Repository")) return "Repository";
        if (clean.contains("@Entity")) return "Entity";
        if (clean.contains("@Configuration")) return "Configuration";
        if (clean.contains("@Component")) return "Component";
        if ("interface".equals(declKind)) return "Interface";
        return "Class";
    }

    private static String stripGenerics(String typeToken) {
        String trimmed = typeToken.trim();
        int idx = trimmed.indexOf('<');
        return idx >= 0 ? trimmed.substring(0, idx).trim() : trimmed;
    }

    /**
     * Removes // and /* *\/ comments while keeping string/char literals intact and preserving all newlines
     * so extracted evidence line numbers match the physical file.
     */
    static String stripCommentsPreservingLines(String src) {
        StringBuilder out = new StringBuilder(src.length());
        int n = src.length();
        int i = 0;
        while (i < n) {
            char c = src.charAt(i);
            // String or text block
            if (c == '"') {
                if (i + 2 < n && src.charAt(i + 1) == '"' && src.charAt(i + 2) == '"') {
                    out.append("\"\"\"");
                    i += 3;
                    while (i < n) {
                        char tc = src.charAt(i);
                        out.append(tc);
                        if (tc == '\\' && i + 1 < n) {
                            out.append(src.charAt(i + 1));
                            i += 2;
                            continue;
                        }
                        if (tc == '"' && i + 2 < n && src.charAt(i + 1) == '"' && src.charAt(i + 2) == '"') {
                            out.append("\"\"");
                            i += 3;
                            break;
                        }
                        i++;
                    }
                    continue;
                }
                out.append(c);
                i++;
                while (i < n) {
                    char sc = src.charAt(i);
                    out.append(sc);
                    if (sc == '\\' && i + 1 < n) {
                        out.append(src.charAt(i + 1));
                        i += 2;
                        continue;
                    }
                    i++;
                    if (sc == '"' || sc == '\n') break;
                }
                continue;
            }
            // Char literal
            if (c == '\'') {
                out.append(c);
                i++;
                while (i < n) {
                    char cc = src.charAt(i);
                    out.append(cc);
                    if (cc == '\\' && i + 1 < n) {
                        out.append(src.charAt(i + 1));
                        i += 2;
                        continue;
                    }
                    i++;
                    if (cc == '\'' || cc == '\n') break;
                }
                continue;
            }
            // Single-line comment
            if (c == '/' && i + 1 < n && src.charAt(i + 1) == '/') {
                out.append("  ");
                i += 2;
                while (i < n && src.charAt(i) != '\n' && src.charAt(i) != '\r') {
                    out.append(' ');
                    i++;
                }
                continue;
            }
            // Block comment
            if (c == '/' && i + 1 < n && src.charAt(i + 1) == '*') {
                out.append("  ");
                i += 2;
                while (i < n) {
                    char bc = src.charAt(i);
                    if (bc == '*' && i + 1 < n && src.charAt(i + 1) == '/') {
                        out.append("  ");
                        i += 2;
                        break;
                    }
                    out.append((bc == '\n' || bc == '\r') ? bc : ' ');
                    i++;
                }
                continue;
            }
            out.append(c);
            i++;
        }
        return out.toString();
    }

    static void findFiles(File dir, String suffix, List<File> result) {
        if (dir == null || !dir.exists()) return;
        File[] children = dir.listFiles();
        if (children == null) return;
        for (File child : children) {
            if (child.isDirectory()) {
                String name = child.getName();
                if (!name.startsWith(".") && !IGNORED_DIRS.contains(name)) {
                    findFiles(child, suffix, result);
                }
            } else if (child.getName().endsWith(suffix)) {
                result.add(child);
            }
        }
    }

    private static Map<String, Object> entity(String type, String id, String name, Map<String, Object> props) {
        Map<String, Object> m = new HashMap<>();
        m.put("type", type);
        m.put("id", id);
        m.put("name", name);
        m.put("properties", new HashMap<>(props));
        return m;
    }

    private static void addRel(Map<String, Map<String, Object>> relsMap,
                               String srcType, String srcId,
                               String tgtType, String tgtId,
                               String type, double confidence, String evidenceRef,
                               Map<String, Object> metadata) {
        if (srcId == null || tgtId == null || srcId.equals(tgtId)) return;
        String key = srcId + "->" + tgtId + ":" + type;
        Map<String, Object> existing = relsMap.get(key);
        if (existing != null) {
            double existingConf = existing.get("confidence") instanceof Number n ? n.doubleValue() : 0.0;
            if (existingConf >= confidence) {
                return;
            }
        }
        Map<String, Object> m = new HashMap<>();
        m.put("source_type", srcType);
        m.put("source_id", srcId);
        m.put("target_type", tgtType);
        m.put("target_id", tgtId);
        m.put("type", type);
        m.put("confidence", confidence);
        m.put("evidence_ref", evidenceRef);
        m.put("metadata", metadata != null ? new HashMap<>(metadata) : new HashMap<>());
        relsMap.put(key, m);
    }

    private static String textOf(Element parent, String tagName, String defaultVal) {
        NodeList nl = parent.getElementsByTagName(tagName);
        if (nl.getLength() > 0 && nl.item(0).getTextContent() != null) {
            return nl.item(0).getTextContent().trim();
        }
        return defaultVal;
    }
}
