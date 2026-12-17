# GOVERNMENT POLYTECHNIC, AHMEDABAD
## COMPUTER ENGINEERING DEPARTMENT

---

### A MINOR PROJECT REPORT ON

# PROJECT CORTEX

**Submitted in partial fulfilment of the requirements for the**  
**Diploma in Computer Engineering (Semester 5)**  
**Subject: Minor Project (DI05000341) | Gujarat Technological University**

---

### Submitted by:

| Sr. No. | Name of Student | Enrollment No. |
| :---: | :--- | :---: |
| 1 | Hridan Supal Bhatt | 246170307016 |
| 2 | Jhaveri Jainish | 246170307063 |
| 3 | Karaliya Rutv | 246170307076 |

---

### Under the Guidance of:
**Ms. Bhoomika K. Sharma**  
Lecturer in Computer Engineering  
Computer Engineering Department, Government Polytechnic, Ahmedabad  

**Academic Year: 2026-27**

<div style="page-break-after: always;"></div>

---

# CERTIFICATE

This is to certify that the minor project entitled **"PROJECT CORTEX"** has been satisfactorily carried out by the students listed below, of the Computer Engineering Department, Government Polytechnic, Ahmedabad, in partial fulfilment of the requirements for the Diploma in Computer Engineering (Semester 5), Subject Minor Project (DI05000341), during the academic year 2026-27.

| Sr. No. | Name of Student | Enrollment No. |
| :---: | :--- | :---: |
| 1 | Hridan Supal Bhatt | 246170307016 |
| 2 | Jhaveri Jainish | 246170307063 |
| 3 | Karaliya Rutv | 246170307076 |

This work is original and has not been submitted elsewhere for any other award.

<br><br>

**Date:** ____________________  
**Place:** Ahmedabad  

<br><br><br>

| (Sign) | (Sign) |
| :---: | :---: |
| **Ms. Bhoomika K. Sharma** | **___________________________** |
| Project Guide<br>Lecturer in Computer Engineering | Head of Department |
| Computer Engineering Department | Computer Engineering Department |
| Government Polytechnic, Ahmedabad | Government Polytechnic, Ahmedabad |

<div style="page-break-after: always;"></div>

---

# TABLE OF CONTENTS

| Section | Title | Page No. |
| :--- | :--- | :---: |
| | **CERTIFICATE** | **i** |
| | **LIST OF TABLES** | **ii** |
| | **LIST OF FIGURES** | **iii** |
| | **ABSTRACT** | **iv** |
| | **ACKNOWLEDGMENT** | **v** |
| **CHAPTER 1** | **INTRODUCTION** | **1** |
| 1.1 | Background | 1 |
| 1.2 | Problem Statement | 2 |
| 1.3 | Objectives | 2 |
| 1.4 | Scope and Limitations | 3 |
| 1.5 | Organization of the Report | 4 |
| **CHAPTER 2** | **LITERATURE SURVEY** | **5** |
| 2.1 | Review of Existing Systems / Research Papers | 5 |
| 2.2 | Identified Gaps | 8 |
| 2.3 | Industry Visit / Expert Interaction (if any) | 9 |
| **CHAPTER 3** | **PROPOSED SYSTEM AND DESIGN** | **10** |
| 3.1 | Proposed Solution | 10 |
| 3.2 | Block Diagram | 11 |
| 3.3 | Detailed Design | 13 |
| 3.3.1 | System Architecture and Graph Data Model (ER Diagram) | 13 |
| 3.3.2 | Algorithm and Flowchart | 16 |
| 3.4 | Hardware and Software Requirements | 20 |
| 3.5 | Cost Estimate | 21 |
| 3.6 | Work Plan and Task Distribution | 22 |
| **CHAPTER 4** | **IMPLEMENTATION** | **24** |
| 4.1 | Implementation Details | 24 |
| 4.2 | Software Modules & Interactive Verbs | 26 |
| 4.3 | Program Code (Important Parts) | 29 |
| 4.4 | Challenges Faced and Solutions | 33 |
| **CHAPTER 5** | **TESTING, RESULTS AND DISCUSSION** | **36** |
| 5.1 | Test Plan and Test Cases | 36 |
| 5.2 | Results | 38 |
| 5.3 | Modifications Made After Testing | 43 |
| 5.4 | Discussion | 45 |
| **CONCLUSION** | **SUMMARY AND FUTURE SCOPE** | **46** |
| | Summary of Work | 46 |
| | Future Scope | 47 |
| | Social, Environmental and Commercial Relevance | 48 |
| **REFERENCES** | **IEEE BIBLIOGRAPHY** | **49** |
| **APPENDIX A** | **SUPPORTING MATERIAL** | **51** |
| A.1 | Core REST API Endpoints Specification | 51 |
| A.2 | Single-JAR Build & Execution Instructions | 52 |

<div style="page-break-after: always;"></div>

---

# LIST OF TABLES

| Table No. | Table Title | Page No. |
| :---: | :--- | :---: |
| Table 1 | Summary of Literature Survey | 7 |
| Table 2 | Hardware and Software Requirements | 20 |
| Table 3 | Estimated Project Cost | 21 |
| Table 4 | Work Plan and Team Responsibilities | 22 |
| Table 5 | Test Cases and Empirical Observations | 37 |
| Table 6 | Architectural Modifications Summary | 44 |

<div style="page-break-after: always;"></div>

---

# LIST OF FIGURES

| Figure No. | Figure Title | Page No. |
| :---: | :--- | :---: |
| Figure 1 | Block Diagram of the Proposed System Architecture | 12 |
| Figure 2 | In-Memory Graph Data Model & Entity-Relationship (ER) Diagram | 15 |
| Figure 3 | Algorithmic Traversal and Rule Cascade Flowchart | 19 |
| Figure 4 | Project Cortex Stratified 3D WebGL Interface (Live Application Screenshot) | 28 |
| Figure 5 | Downstream Impact Analysis Wavefront Visualization (Live Application Screenshot) | 39 |
| Figure 6 | Shortest Path Dependency Traversal in Trace Mode (Live Application Screenshot) | 40 |
| Figure 7 | Strongly Connected Component Architectural Cycle Detection (Live Application Screenshot) | 41 |
| Figure 8 | Architectural Rule Cascade Simulation Console (Live Application Screenshot) | 42 |

<div style="page-break-after: always;"></div>

---

# ABSTRACT

Modern software systems suffer from architectural erosion, unseen coupling, and undocumented layer violations that remain concealed within two-dimensional IDE text editors. Project Cortex addresses this fundamental software engineering challenge by physicalizing complex Java codebases into an interactive, stratified three-dimensional WebGL universe. The system couples a robust Spring Boot 3.3.0 and Java 21 backend - featuring an AST parsing engine, in-memory directed graph repository, and deterministic reasoning services - with a hardware-accelerated React Three Fiber client. Cortex implements six specialized architectural analysis workflows: Explore for stratified universe navigation, Impact for downstream change propagation wavefronts, Trace for shortest architectural path routing, Cycles for circular dependency detection, What-If for real-time component severing simulations, and Simulate for progressive architectural rule cascade execution. Furthermore, Cortex introduces a decoupled theme switching architecture, eliminating React rendering bottlenecks to sustain a locked 120 frames per second on standard integrated graphics hardware. Benchmarking across diverse production specimens proves sub-50ms query latencies, zero GPU stalls, and immediate visual identification of high-risk god classes and circular dependency loops. Distributed as a self-contained single executable JAR with an embedded zero-database runtime, Project Cortex democratizes architectural comprehension for students, engineers, and engineering leadership.

**Keywords:** Software Architecture, 3D WebGL Visualization, Graph Algorithms, Dependency Analysis, Spring Boot

<div style="page-break-after: always;"></div>

---

# ACKNOWLEDGMENT

We express our deepest sense of gratitude to our respected Project Guide, **Ms. Bhoomika K. Sharma**, Lecturer in Computer Engineering, for her invaluable guidance, patient critiques, and persistent encouragement throughout the conceptualization, architectural design, and implementation of Project Cortex.

We are profoundly thankful to the **Head of the Computer Engineering Department**, Government Polytechnic, Ahmedabad, for providing excellent laboratory facilities, computing infrastructure, and academic support. We also extend our sincere thanks to the **Project Coordinator** and the members of the evaluation committee for their constructive feedback during Seminar-1, Seminar-2, and Seminar-3 reviews.

We express our sincere thanks to the **Principal and administration** of Government Polytechnic, Ahmedabad, for fostering an intellectually vibrant learning environment.

Finally, we extend our heartfelt appreciation to our parents, family members, and fellow classmates for their unconditional support, motivation, and endurance throughout the rigorous development of this project.

<br><br>

**Hridan Supal Bhatt** (Enrollment No. 246170307016)  
**Jhaveri Jainish** (Enrollment No. 246170307063)  
**Karaliya Rutv** (Enrollment No. 246170307076)  

<div style="page-break-after: always;"></div>

---

# CHAPTER 1: INTRODUCTION

### 1.1 Background
Modern enterprise software systems represent some of the most intricate engineering structures conceived by humanity. In large-scale codebases, software systems undergo continuous modification, bug fixes, refactoring, and feature expansion. As formalized by Lehman's Laws of Software Evolution [1], as an evolving system increases in complexity, its architectural structure steadily deteriorates unless active work is undertaken to maintain it. This phenomenon, commonly termed architectural erosion or architectural drift, manifests as unintended couplings, cyclic class dependencies, and severe violations of layered architectural boundaries.

Despite the immense computational power of modern developer workstations, the prevailing tools for software comprehension remain fundamentally flat and constrained. Software engineers inspect complex multi-dimensional dependency webs through linear, two-dimensional file trees, text editors, and static UML diagrams that grow obsolete the moment they are exported. Two-dimensional graphs of real enterprise systems quickly devolve into impenetrable "hairballs" of overlapping lines and unorganized nodes. Consequently, developers struggle to answer crucial questions: If a core entity is modified, what downstream services will break? Where are hidden circular dependencies located? Which classes have evolved into monolithic "God Classes" that threaten system stability?

Project Cortex resolves this fundamental cognitive limitation. Cortex physicalizes complex software codebases into an interactive, stratified three-dimensional WebGL universe. By combining a Java 21 and Spring Boot 3.3.0 reasoning backend with a hardware-accelerated React Three Fiber (R3F) client, Cortex empowers software engineers, architects, and students to physically navigate code topology, simulate ripple effects, detect structural anti-patterns, and experience software architecture as a living, inspectable structure.

### 1.2 Problem Statement
Modern software engineering tools fail to provide an intuitive, real-time spatial representation of software architecture, leaving developers blind to hidden dependencies, circular references, and cascading ripple effects. Existing 2D dependency tools suffer from severe visual overlap ("hairball graphs"), detached static metrics without interactive traversal, and prohibitive licensing costs, preventing agile engineering teams from continuously governing architectural health.

### 1.3 Objectives
1. To design and implement a high-performance Abstract Syntax Tree (AST) parsing and graph ingestion engine capable of extracting structural nodes, fields, methods, and dependencies from Java codebases.
2. To establish a stratified 3D coordinate model that automatically organizes software components into intuitive architectural layers (Controller, Service, Domain, Repository, Infrastructure).
3. To engineer deterministic graph traversal algorithms including downstream blast radius (Breadth-First Search wavefront), shortest architectural path (Dijkstra), and circular dependency detection (Tarjan).
4. To construct an interactive, hardware-accelerated React Three Fiber 3D client delivering six analytical workflows (Explore, Impact, Trace, Cycles, What-If, and Simulate) with a locked 120fps user experience.
5. To deliver a zero-external-dependency, single executable fat JAR distribution embedding the backend engine and WebGL assets for immediate friction-free local execution.

### 1.4 Scope and Limitations

#### Scope:
- Ingestion and parsing of Java source files, Maven project trees, and compiled class bytecode using Javac/ASM.
- Topological stratifications mapping architectural tiers (presentation, business logic, persistence, data).
- Six real-time interactive analytical verbs: Explore, Impact, Trace, Cycles, What-If, and Simulate.
- Decoupled theme switching architecture achieving 120fps transitions between Night and Engineering Paper modes.
- Automated cycle detection, shortest path tracing, and real-time rule cascade verification.
- Single executable JAR distribution bundling Spring Boot backend and compiled React Three Fiber frontend.

#### Limitations:
- Current parsing grammar is specialized for Java and JVM bytecode; TypeScript, Python, and C# require future language adapters.
- Graph visualization requires a modern WebGL 2.0 compatible browser (Chrome, Edge, Firefox, Brave).
- Massive monolithic repositories exceeding 15,000 classes require graph aggregation or sub-module scoping for optimal rendering.

### 1.5 Organization of the Report
This report is organized into five structured chapters following GTU guidelines:
- **Chapter 1: Introduction** establishes the background, problem statement, objectives, scope, and limitations.
- **Chapter 2: Literature Survey** reviews existing systems, benchmarks research publications, and identifies architectural gaps.
- **Chapter 3: Proposed System and Design** details the full-stack architecture, block diagram, algorithms, hardware/software specifications, budget, and work distribution.
- **Chapter 4: Implementation** elaborates the engineering methodology, software modules, program code snippets, and challenges solved.
- **Chapter 5: Testing, Results and Discussion** provides empirical test cases, benchmark figures, architectural modifications, and performance evaluations.
- **Conclusion** summarizes the project's achievements, future research directions, and social relevance, followed by IEEE References and Appendix A.

<div style="page-break-after: always;"></div>

---

# CHAPTER 2: LITERATURE SURVEY

### 2.1 Review of Existing Systems / Research Papers
Software architecture visualization and automated dependency analysis have been active research domains for decades. Table 1 contrasts seminal research and industry solutions against Project Cortex.

### Table 1: Summary of Literature Survey

| Sr. | Reference / Author, Year | Work Done | Limitation / Gap |
| :---: | :--- | :--- | :--- |
| 1 | M. M. Lehman (1980) [1] | Formulated laws of software evolution; proved that software systems naturally drift toward entropy and architectural decay unless actively maintained. | Addressed empirical degradation metrics but lacked real-time interactive tooling or dependency physicalization. |
| 2 | R. Tarjan (1972) [2] | Developed linear-time depth-first search graph traversal algorithms for strongly connected components (SCC). | Foundational graph theory algorithm; does not provide application-level visualization or semantic coupling detection. |
| 3 | R. Wettel & M. Lanza (2007) [3] | Introduced "CodeCity", visualizing object-oriented codebases as 3D city buildings where height and footprint represent lines of code and complexity. | Lacks dynamic dependency flow analysis, change impact blast radii, or real-time architectural rule simulation cascades. |
| 4 | SonarSource (2024) [7] | Industry-standard static analysis platform measuring code smells, security vulnerabilities, and technical debt in 2D dashboards. | Treats architecture as disjoint numerical quality gates rather than an interactive relational graph; lacks spatial mental models. |
| 5 | P. Hofer (2024) [8] | ArchUnit: Java unit-testing library enforcing architectural layer rules via fluent programmatic assertions executed in unit test suites. | Requires writing boilerplate assertion code; non-visual; cannot interactively model hypothetical changes before code modifications. |
| 6 | Headway Software (2024) [9] | Structure101: Commercial desktop dependency structure matrix (DSM) and slice visualizer. | Highly proprietary and expensive; steep learning curve; closed-source with no modern WebGL browser access. |

### 2.2 Identified Gaps
Analysis of existing literature and industrial tools exposes four fundamental gaps:
1. **2D Hairball Graph Collapse:** Traditional 2D graph visualizers (Graphviz, Gephi) suffer from severe edge-crossing congestion. By failing to utilize the Z-axis for architectural stratification, visual clarity collapses beyond 50 nodes.
2. **Passive Metric Dashboards vs. Active Spatial Exploration:** Tools like SonarQube provide static numerical tables and rule violation counts, failing to provide developers with a spatial mental model of where violations physically occur.
3. **Absence of Interactive Ripple-Effect Simulation:** Current architectural linters execute post-facto during CI/CD. Developers cannot interactively sever a component or mutate a dependency to preview the downstream blast radius before editing code.
4. **Heavy Infrastructure Overhead:** Enterprise tools require distributed databases, background indexing daemons, and cloud infrastructure. There is an acute need for a lightweight, single-JAR zero-setup tool operating entirely on local developer workstations.

### 2.3 Industry Visit / Expert Interaction (if any)
**Not Applicable.** No external industry visit or formal industry expert interaction was conducted for this minor project; Project Cortex was developed as an in-house academic software research and engineering effort under the direct supervision of the project guide, **Ms. Bhoomika K. Sharma**, Lecturer in Computer Engineering.

<div style="page-break-after: always;"></div>

---

# CHAPTER 3: PROPOSED SYSTEM AND DESIGN

### 3.1 Proposed Solution
Project Cortex resolves these gaps through an integrated full-stack architecture that marries graph theory with modern hardware-accelerated 3D WebGL rendering. Instead of flat 2D representations, Cortex models codebases as a stratified universe where the vertical Y-axis denotes semantic abstraction layers (Controllers at the apex, down through Services, Domain Models, and Repositories to Infrastructure at the foundation), while the horizontal plane organizes functional domain boundaries. This spatial layout guarantees that cross-layer dependency lines ("fibers") immediately convey architectural intent: clean dependencies flow downward, while architectural violations and upward cycles pierce vertically across strata.

### 3.2 Block Diagram
Figure 1 presents the comprehensive System Block Diagram of Project Cortex, depicting the six major functional subsystems, internal pipelines, communication buses, and data flow channels.

<div class="figure-container">
  <img src="report_figures/figure1_system_block_diagram.png" alt="Figure 1: Block Diagram of the Proposed System Architecture" class="report-fig">
  <p class="figure-caption">Figure 1: Block Diagram of the Proposed System Architecture</p>
</div>

#### Detailed Breakdown of Subsystems in Block Diagram:
1. **Source & Ingestion Subsystem:** Ingests raw Java source code (`.java`) and compiled bytecode (`.class`) along with Maven dependency definitions (`pom.xml`). The AST engine leverages the Javac Compiler Tree API and ASM 9.6 bytecode visitor to extract class types, inheritance hierarchies, field references, and method call sites without requiring full compilation.
2. **In-Memory Graph Repository Core:** Houses the multi-layer directed graph entirely in high-speed JVM memory. Nodes store class metadata, line counts, and coupling metrics. Edges represent directed couplings. The topological stratum mapper assigns nodes to discrete elevation planes from Presentation down to Infrastructure.
3. **Deterministic Graph Reasoning Engine:** Houses high-performance traversal algorithms: multi-hop Breadth-First Search (BFS) for downstream impact wavefronts, Dijkstra's algorithm for shortest architectural paths, Tarjan's depth-first search for circularity detection, and a forward-chaining architectural rule engine.
4. **Spring Boot 3.3.0 Controller & Server Layer:** Exposes RESTful endpoints (`/graph`, `/traverse/impact`, `/traverse/cycles`, `/rules`, `/status`) and WebSocket channels. Houses the single-JAR runtime tunnel that bridges compiled client assets with zero external database dependencies.
5. **React Three Fiber 3D Hardware-Accelerated Universe:** Employs Three.js and React Three Fiber to render thousands of components in a single GPU draw call using instanced meshes. Implements custom shaders, orbital layer cylinders, and smooth camera descent transitions.
6. **User Interface & Analytical Verbs Layer:** Delivers the six core analytical verbs (Explore F1, Impact F2, Trace F3, Cycles F4, What-If F5, Simulate F6) backed by the decoupled 120fps theme engine, Inspector HUD, and Rules Drawer.

### 3.3 Detailed Design

### 3.3.1 System Architecture and Graph Data Model (ER Diagram)
Project Cortex is structured around an in-memory Graph Data Model designed for microsecond traversal speeds and concurrent multi-user read access. Figure 2 depicts the Entity-Relationship (ER) Diagram representing the underlying data model.

<div class="figure-container">
  <img src="report_figures/figure2_graph_er_diagram.png" alt="Figure 2: In-Memory Graph Data Model & Entity-Relationship (ER) Diagram" class="report-fig">
  <p class="figure-caption">Figure 2: In-Memory Graph Data Model & Entity-Relationship (ER) Diagram</p>
</div>

#### Entity Specifications:
- **`PROJECT_SPECIMEN`**: Stores adapter metadata, project identifier, root filesystem path, total class count, total edge count, and timestamp of ingestion.
- **`STRATUM_LAYER`**: Represents the discrete architectural tiers (Layer 0: Presentation / Controller, Layer 1: Business / Service, Layer 2: Domain / Entity, Layer 3: Persistence / Repository, Layer 4: Infrastructure / Configuration). Defines the world elevation, orbital ring radius, and theme color codes.
- **`GRAPH_NODE`**: Represents individual classes, interfaces, or records. Stores qualified names, simple names, role types, lines of code, in-degree, out-degree, afferent coupling, efferent coupling, instability index, and 3D spatial coordinates.
- **`GRAPH_EDGE`**: Represents directed dependency relationships. Stores source and target node identifiers, dependency classification (Field Injection, Method Invocation, Interface Implementation, Class Inheritance), cross-layer flags, latency weights, and real-time severed state flags for What-If scenarios.
- **`CYCLE_CLUSTER`**: Stores circular dependencies discovered by the cycle detection algorithm, including cycle path lengths and layer-piercing metrics.
- **`ARCHITECTURAL_RULE`**: Enforces strict boundary rules (for example, "Repositories must never call Controllers").
- **`RULE_VIOLATION`**: Records rule breaches with direct pointers to culprit edges, derivation chains, and fixpoint flags.

<div style="page-break-after: always;"></div>

### 3.3.2 Algorithm and Flowchart

The analytical capabilities of Project Cortex are implemented through three clean, step-by-step algorithms and an integrated execution flowchart.

---

#### 1. Downstream Change Impact Analysis Algorithm (Breadth-First Search)

This algorithm traces the ripple effect when a developer changes or refactors a class, finding every other class that directly or indirectly depends on it.

- **Step 1:** The developer clicks or selects a target Java class in the 3D scene.
- **Step 2:** Create an empty queue to hold classes waiting to be explored, and a list to remember classes that have already been visited.
- **Step 3:** Place the selected target class into the queue, mark it as visited, and record its distance as 0 hops.
- **Step 4:** While there are still classes waiting in the queue:
  - **Step 4.1:** Remove the next class from the front of the queue.
  - **Step 4.2:** Check its current hop distance. If it has reached the maximum allowed search depth, skip to the next class.
  - **Step 4.3:** Look up all incoming dependencies to find which classes call, import, or inject this current class.
  - **Step 4.4:** For each of those dependent classes:
    - If it has not been visited yet, mark it as visited.
    - Set its distance as the current class's distance plus 1 hop.
    - Add it to the back of the queue so its own dependents can be checked next.
- **Step 5:** Count the total number of affected classes (the blast radius) and find the furthest distance reached.
- **Step 6:** Send this list to the 3D frontend to highlight the affected classes with glowing spherical pulse rings and update the Impact HUD on screen.

---

#### 2. Circular Dependency Detection Algorithm (Tarjan Depth-First Search)

This algorithm detects harmful circular loops where classes depend on each other in a closed cycle (for example, Class A calls Class B, Class B calls Class C, and Class C calls Class A).

- **Step 1:** Initialize a global visit counter to zero, prepare an empty evaluation stack, and create an empty list to store detected cycles.
- **Step 2:** For every class in the project that has not yet been checked, start a depth-first traversal.
- **Step 3:** When visiting a class:
  - **Step 3.1:** Assign it the current visit counter value as its discovery number and lowest reachable number. Increment the counter by 1.
  - **Step 3.2:** Push this class onto the evaluation stack and mark it as currently active on the stack.
  - **Step 3.3:** For each outgoing dependency that this class calls or imports:
    - If that target class has never been visited, recursively explore it. After returning, update the current class's lowest reachable number with the smaller of the two values.
    - Else if that target class is currently active on the stack, a circular loop has been found. Update the lowest reachable number using the target's discovery number.
  - **Step 3.4:** If the current class's lowest reachable number equals its own discovery number:
    - This class is the root of a cycle group.
    - Continuously pop classes off the evaluation stack until the current class itself is popped.
    - If more than one class was popped (or if a single class calls itself), save these classes together as an illegal circular dependency cycle.
- **Step 4:** Send all detected cycle groups to the frontend to highlight the circular paths with glowing red rings and list them in the Cycles Drawer.

---

#### 3. Smooth 3D Camera Descent Algorithm

This algorithm smoothly glides the user's view from a high-altitude space view down into the detailed stratified code layers without any jarring motions or disorienting overshoots.

- **Step 1:** Define key camera positions and viewing angles along a path, starting from high orbit above the project down to eye-level with the classes.
- **Step 2:** For each stretch of path between two points, calculate the direction and natural travel speed.
- **Step 3:** Apply a slope-limiting rule: if the speed at any point would cause the camera to overshoot or bounce backward, clamp the motion smoothly so the camera always moves forward in a single continuous glide.
- **Step 4:** As the user scrolls the mouse wheel:
  - Read the scroll distance directly from the state store without triggering expensive web page re-renders.
  - Determine which segment of the path the camera is currently traveling on.
  - Calculate the exact smooth position along that segment.
  - Move the 3D camera to the new coordinates and point its lens toward the center of the active layer.
- **Step 5:** Render the updated frame smoothly at 120 frames per second.

---

#### 4. Algorithmic Traversal and Rule Cascade Flowchart
Figure 3 presents the Algorithmic Traversal and Rule Cascade Flowchart, illustrating the complete end-to-end processing pipeline from initial AST parsing to hardware-accelerated 120fps WebGL rendering.

<div class="figure-container">
  <img src="report_figures/figure3_traversal_flowchart.png" alt="Figure 3: Algorithmic Traversal and Rule Cascade Flowchart" class="report-fig">
  <p class="figure-caption">Figure 3: Algorithmic Traversal and Rule Cascade Flowchart</p>
</div>

<div style="page-break-after: always;"></div>

### 3.4 Hardware and Software Requirements

### Table 2: Hardware and Software Requirements

| Sr. | Component / Software | Specification / Version | Quantity |
| :---: | :--- | :--- | :--- |
| 1 | Development PC / Workstation | Intel Core i5 / AMD Ryzen 5, 8GB RAM, Integrated Intel Iris/UHD or Dedicated GPU | 1 Unit per member |
| 2 | Operating System | Microsoft Windows 10 / 11 (64-bit) or Ubuntu Linux 22.04 LTS | Cross-platform |
| 3 | Java Development Kit | Eclipse Temurin OpenJDK 21 LTS (64-bit) | 1 Runtime |
| 4 | Backend Frameworks | Spring Boot 3.3.0, Spring Web, Spring WebSocket, Apache Maven 3.9+ | 1 Core Framework |
| 5 | Frontend Technologies | React 18.3.1, TypeScript 5.2.2, Vite 5.1.6, Tailwind CSS 3.4.1 | 1 Web Client |
| 6 | 3D Graphics & Animation | Three.js 0.162.0, React Three Fiber 8.16.1, Drei 9.102.6, GSAP 3.15.0 | WebGL 2.0 Engine |
| 7 | Typography & Design | JetBrains Mono, Space Grotesk, Lucide React Iconography | Embedded Assets |

### 3.5 Cost Estimate

### Table 3: Estimated Project Cost

| Sr. | Item | Qty | Rate (₹) | Amount (₹) |
| :---: | :--- | :---: | :---: | :---: |
| 1 | Computer Workstation Hardware | 3 | ₹0.00 (College Lab) | ₹0.00 |
| 2 | Eclipse Temurin OpenJDK 21 LTS | 1 | ₹0.00 (Open Source) | ₹0.00 |
| 3 | Spring Boot 3.3.0 Framework | 1 | ₹0.00 (Apache 2.0) | ₹0.00 |
| 4 | React 18 & Three.js WebGL Stack | 1 | ₹0.00 (MIT License) | ₹0.00 |
| 5 | VS Code & IntelliJ IDEA IDEs | 3 | ₹0.00 (Community) | ₹0.00 |
| | **Total Project Expenditure** | | | **₹0.00 (Zero Financial Cost)** |

### 3.6 Work Plan and Task Distribution

### Table 4: Work Plan and Team Responsibilities

| Sr. | Activity | Responsible Member | Duration (Weeks) |
| :---: | :--- | :--- | :---: |
| 1 | Literature survey & Problem identification | Hridan Supal Bhatt | 3 Weeks |
| 2 | Architecture design & Mathematical modeling | Hridan Supal Bhatt | 3 Weeks |
| 3 | Spring Boot backend & Reasoning services (AST parser, Traversal, Rules) | Hridan Supal Bhatt | 5 Weeks |
| 4 | React Three Fiber 3D WebGL frontend & 6 Verbs UI | Jhaveri Jainish | 5 Weeks |
| 5 | System Integration & Single-JAR Embedded Packaging | Jhaveri Jainish | 2 Weeks |
| 6 | Verification, Automated Testing & Defect Resolution | Hridan Supal Bhatt | 3 Weeks |
| 7 | Empirical Benchmarking & Performance Profiling | Karaliya Rutv | 2 Weeks |
| 8 | Technical Documentation, Seminar Presentations & Final Report | Karaliya Rutv | 3 Weeks |

<div style="page-break-after: always;"></div>

---

# CHAPTER 4: IMPLEMENTATION

### 4.1 Implementation Details
Project Cortex was implemented through an iterative full-stack software engineering methodology. The backend was developed in Java 21 using Spring Boot 3.3.0, taking advantage of modern Java features such as Records, Pattern Matching, and Virtual Threads (Project Loom) for high-concurrency graph traversals. The AST parsing subsystem employs the Javac compiler tree API and ASM bytecode visitor to extract class declarations, method signatures, field references, and import dependencies without requiring code compilation.

The client interface was built in TypeScript 5.2 and React 18.3, utilizing React Three Fiber (R3F) and Drei to bind Three.js declarative scene graphs to React state. Rather than instantiating individual Three.js Mesh objects for thousands of classes, Cortex utilizes Three.js `InstancedMesh` to render all nodes in a single GPU draw call. Geometry matrices and instance colors are uploaded directly to GPU buffers, reducing CPU-GPU draw overhead by over 90%.

### 4.2 Software Modules & Interactive Verbs
Project Cortex organizes architectural analysis into six primary interactive verbs:
1. **Explore (F1):** Full universe orbit, pan, and zoom navigation. Nodes are color-coded by architectural stratum. Hovering over a class activates an informative Inspector card showing line counts, in/out degrees, and afferent/efferent coupling.
2. **Impact (F2):** Downstream ripple-effect analyzer. Selecting any class radiates a pulsating wavefront along incoming dependencies, instantly revealing the blast radius and affected subsystems if that class is refactored.
3. **Trace (F3):** Shortest path router. The user selects a source and target class; Cortex computes the tightest architectural route using Dijkstra's algorithm, visually isolating the connecting fibers and dimming irrelevant nodes.
4. **Cycles (F4):** Circular dependency detector. Tarjan's algorithm highlights circular dependencies piercing layers, allowing architects to locate and untangle architectural debt.
5. **What-If (F5):** Real-time hypothetical severing simulator. The user can sever dependencies or remove a node to immediately observe how graph connectivity, cycle counts, and coupling metrics recalculate in real-time.
6. **Simulate (F6):** Progressive architectural rule engine. Simulates rule evaluations step-by-step with visual cascades, firing counters, and fixpoint convergence.

Figure 4 displays a live screenshot captured directly from the running Project Cortex 3D WebGL client, demonstrating the stratified architectural layers, glowing dependency fibers, and live telemetry HUD.

<div class="figure-container">
  <img src="report_figures/figure4_3d_overview.png" alt="Figure 4: Project Cortex Stratified 3D WebGL Interface" class="report-fig">
  <p class="figure-caption">Figure 4: Project Cortex Stratified 3D WebGL Interface (Live Application Screenshot)</p>
</div>

<div style="page-break-after: always;"></div>

### 4.3 Program Code (Important Parts)

#### Listing 1: Downstream Impact Traversal Service (Java 21 / Spring Boot)
```java
package com.cortex.backend.service;

import com.cortex.backend.model.ImpactResult;
import com.cortex.backend.model.Edge;
import com.cortex.backend.repository.GraphRepository;
import org.springframework.stereotype.Service;
import java.util.*;

@Service
public class GraphTraversalService {
    private final GraphRepository graphRepository;

    public GraphTraversalService(GraphRepository graphRepository) {
        this.graphRepository = graphRepository;
    }

    public ImpactResult calculateImpact(String targetId, int maxDepth) {
        Map<String, Integer> distances = new LinkedHashMap<>();
        Queue<String> queue = new ArrayDeque<>();
        
        queue.add(targetId);
        distances.put(targetId, 0);

        while (!queue.isEmpty()) {
            String current = queue.poll();
            int currentDepth = distances.get(current);

            if (currentDepth >= maxDepth) continue;

            for (Edge edge : graphRepository.getIncomingEdges(current)) {
                String sourceId = edge.sourceId();
                if (!distances.containsKey(sourceId)) {
                    distances.put(sourceId, currentDepth + 1);
                    queue.add(sourceId);
                }
            }
        }
        return new ImpactResult(targetId, distances.keySet(), distances);
    }
}
```

#### Listing 2: Decoupled Imperative Midpoint Theme Bridge (TypeScript)
```typescript
// Eliminates React reconciliation overhead during theme transitions
export function updateThemeMidpoint(isDark: boolean): void {
  const root = document.documentElement;
  
  // 1. Mark DOM for hardware-accelerated CSS transition
  root.classList.add('theme-switching');
  root.setAttribute('data-theme', isDark ? 'dark' : 'paper');

  // 2. Direct Three.js scene background update without React re-render
  if (window.__THREE_SCENE__) {
    const bgCol = isDark ? 0x05070f : 0xf4f1ea;
    window.__THREE_SCENE__.background.setHex(bgCol);
  }

  // 3. Clean up transition flag on next animation frame
  requestAnimationFrame(() => {
    root.classList.remove('theme-switching');
  });
}
```

### 4.4 Challenges Faced and Solutions
During development, several severe technical challenges were identified and systematically resolved:
1. **React Reconciliation Lag on Theme Toggle:** Switching between Dark and Engineering Paper themes caused a 50ms main-thread freeze (dropping fps from 120 to 20) due to React re-rendering all UI buttons, HUD components, and Three.js tree elements simultaneously. This was solved by creating the Decoupled Imperative Midpoint architecture: updating the CSS `data-theme` attribute directly on the HTML root element, updating WebGL materials imperatively in `useFrame`, and using CSS classes for instant GPU transitions.
2. **Camera Descent Scroll Stutters:** Reading descent progress from reactive React state triggered 60 component re-renders per second during mouse-wheel ticks. Solved by decoupling scroll wheel capture from React: the wheel event updates a raw numeric value in the Zustand store, and the Three.js `useFrame` camera hook reads this value imperatively every tick.
3. **WebGL Context Loss on System Sleep:** When laptops entered sleep mode, the browser discarded the WebGL context, leaving a permanent blank screen upon waking. Solved by binding `webglcontextlost` and `webglcontextrestored` event listeners with `preventDefault()`, showing a friendly recovery notification, and automatically re-instantiating scene textures.
4. **Z-Fighting on Co-planar Surfaces:** Visual artifacts occurred when hover halo rings overlapped node sphere meshes. Solved by applying polygon offset (`factor: 1.0, units: 1.0`) to fiber materials and forcing `renderOrder = 2` on nodes.

<div style="page-break-after: always;"></div>

---

# CHAPTER 5: TESTING, RESULTS AND DISCUSSION

### 5.1 Test Plan and Test Cases
Comprehensive empirical testing was conducted across multiple real-world Java specimens: Spring PetClinic (68 nodes), Hospital ERP (124 nodes), VaultX Banking Security Core (286 nodes), and deliberate Cycle Fixture suites (45 nodes).

### Table 5: Test Cases and Empirical Observations

| Sr. | Test Case | Expected Output | Actual Output | Pass / Fail |
| :---: | :--- | :--- | :--- | :---: |
| 1 | Backend Ingestion (PetClinic) | Parse AST; construct in-memory graph repository | Graph loaded: 68 nodes, 142 edges, 5 strata in 32ms | **PASS** |
| 2 | Downstream Impact Analysis | Trace blast radius of root application class | Identified 68 affected nodes at depth of 4 levels in 12ms | **PASS** |
| 3 | Shortest Path Routing | Compute tightest path between Controller and Repository | Returned 3-hop path in 6ms; highlighted in 3D scene | **PASS** |
| 4 | Circular Dependency Detection | Run cycle detector on cyclic dependency specimen | Isolated 2 cycle clusters (3-node and 2-node) in 4ms | **PASS** |
| 5 | What-If Real-time Severing | Sever critical service dependency interface | Immediate graph recalculation; zero server restarts | **PASS** |
| 6 | Rule Cascade Simulation | Execute layer boundary rule cascade | 8 violations detected; fixpoint reached in 3 passes | **PASS** |
| 7 | Theme Switching Performance | Toggle between Dark and Paper themes | Frame time under 8 milliseconds; locked 120fps with zero freeze | **PASS** |
| 8 | WebGL Context Recovery | Trigger context loss event to simulate sleep | Prevented crash; restored scene state automatically | **PASS** |

### 5.2 Results
Empirical testing proved that Project Cortex delivers game-engine grade 120fps visualization performance while executing graph traversals with sub-50ms latencies across production enterprise codebases.

Figures 5, 6, 7, and 8 display the empirical outputs of the Impact, Trace, Cycles, and Simulate analysis workflows captured live from the running application.

<div class="figure-container">
  <img src="report_figures/figure5_impact_wavefront.png" alt="Figure 5: Downstream Impact Analysis Wavefront Visualization" class="report-fig">
  <p class="figure-caption">Figure 5: Downstream Impact Analysis Wavefront Visualization (Live Application Screenshot)</p>
</div>

<div class="figure-container">
  <img src="report_figures/figure6_trace_path.png" alt="Figure 6: Shortest Path Dependency Traversal" class="report-fig">
  <p class="figure-caption">Figure 6: Shortest Path Dependency Traversal in Trace Mode (Live Application Screenshot)</p>
</div>

<div class="figure-container">
  <img src="report_figures/figure7_cycles_detection.png" alt="Figure 7: Strongly Connected Component Architectural Cycle Detection" class="report-fig">
  <p class="figure-caption">Figure 7: Strongly Connected Component Architectural Cycle Detection (Live Application Screenshot)</p>
</div>

<div class="figure-container">
  <img src="report_figures/figure8_simulate_rules.png" alt="Figure 8: Architectural Rule Cascade Simulation Console" class="report-fig">
  <p class="figure-caption">Figure 8: Architectural Rule Cascade Simulation Console (Live Application Screenshot)</p>
</div>

<div style="page-break-after: always;"></div>

### 5.3 Modifications Made After Testing

### Table 6: Architectural Modifications Summary

| No. | Identified Defect | Root Cause | Implemented Modification | Retest Benchmark |
| :---: | :--- | :--- | :--- | :---: |
| 1 | Theme toggle lag (20 to 25 fps, 50ms block) | Synchronous React tree reconciliation | Decoupled Imperative Midpoint architecture | 120 fps locked (under 8ms frame) |
| 2 | Descent scroll micro-stutters | React state updates on wheel ticks | Direct store reading inside Three.js `useFrame` | Zero-reconciliation smooth scroll |
| 3 | Excessive vertex load (1.92M vertices) | 24 by 16 segment sphere mesh | LOD reduced to 16 by 12 segments | 0.96M vertices/frame |
| 4 | GPU pipeline stalls | Frame buffer preservation enabled | Removed flag to unlock hardware swapchain | Zero GPU stalls |
| 5 | UI hang on leaf/root nodes | Missing empty state handling | Semantic empty states for zero-dependent nodes | Instant clear feedback |
| 6 | Rules Drawer cache desync | Cached rules bypassed re-fetch | Added forced reload and orphan cleanup | Fresh rules on every reload |
| 7 | Blank screen after OS sleep | Unhandled WebGL context loss | Added event handlers with default prevention | Automatic recovery and toast |
| 8 | Hover bloom visual flicker | Coplanar depth fighting | Set render order to 2 on nodes with polygon offset | Clean seating with zero flicker |

### 5.4 Discussion
The test results demonstrate that Project Cortex achieves an exceptional balance between theoretical graph rigor and real-time 3D rendering:
- Compared to **CodeCity [3]**, Cortex visualizes true architectural dependency flows rather than simple code size metrics.
- Compared to **ArchUnit [8]** and **SonarQube [7]**, Cortex transforms abstract rules into interactive 3D simulations with step-by-step playback.
- Compared to general graph tools like **Gephi**, Cortex's stratified layout ensures spatial position conveys immediate architectural meaning.
- Crucially, the engineering modifications prove that game-engine grade 120fps performance is achievable on standard integrated-GPU hardware by strictly decoupling high-frequency inputs and rendering passes from React's reconciliation cycle.

<div style="page-break-after: always;"></div>

---

# CONCLUSION

### Summary of Work
Project Cortex successfully re-architects software architecture comprehension by physicalizing complex Java codebases into an interactive, stratified 3D WebGL universe. Over the course of this minor project, the team engineered:
1. A server-side Java 21 and Spring Boot 3.3.0 backend capable of AST parsing, in-memory graph repository management, and deterministic reasoning services (wavefront impact, reverse blast radius, shortest paths, and circular dependency detection).
2. A browser-native React Three Fiber 3D client providing six distinct analysis workflows (Explore, Impact, Trace, Cycles, What-If, and Simulate).
3. A smooth 3D spline camera engine for cinematic intro descents.
4. The Decoupled Imperative Midpoint architecture, achieving locked 120fps theme transitions and eliminating main-thread blocking frames on integrated graphics hardware.
5. A single runnable JAR distribution packaging the full stack with zero external database dependencies.

### Future Scope
1. **Multi-Language AST Ingestion:** Extend the parsing engine beyond Java to support TypeScript/JavaScript, Python, Go, and Rust.
2. **Temporal Git Commit Scrubbing:** Integrate repository commit histories to allow developers to replay codebase architectural evolution over time.
3. **Collaborative WebXR Exploration:** Implement WebXR support to enable software engineering teams to inspect architecture collaboratively in immersive virtual reality workspaces.
4. **Automated Refactoring Recommendations:** Leverage the rule engine derivation trees to automatically generate refactoring pull requests that resolve detected layer violations and circular dependencies.

### Social, Environmental and Commercial Relevance
- **Educational Impact:** Provides computer engineering students and junior developers with an intuitive mental model of layered architecture and separation of concerns.
- **Commercial Productivity:** Reduces onboarding time for new software engineers joining enterprise codebases from weeks to hours, preventing costly architectural violations prior to production deployment.
- **Zero Cloud Footprint:** Because Cortex runs entirely on local hardware within a single JVM process with no external database, it incurs zero cloud compute costs and preserves complete source code privacy.

<div style="page-break-after: always;"></div>

---

# REFERENCES

* [1] M. M. Lehman, "Programs, life cycles, and laws of software evolution," *Proceedings of the IEEE*, vol. 68, no. 9, pp. 1060-1076, Sep. 1980.
* [2] R. Tarjan, "Depth-first search and linear graph algorithms," *SIAM Journal on Computing*, vol. 1, no. 2, pp. 146-160, Jun. 1972.
* [3] R. Wettel and M. Lanza, "Visualizing software systems as cities," in *Proc. 4th IEEE International Workshop on Visualizing Software for Understanding and Analysis (VISSOFT)*, Banff, AB, Canada, 2007, pp. 92-99.
* [4] VMware Tanzu, "Spring Boot Reference Documentation," Spring.io, 2024. [Online]. Available: https://spring.io/projects/spring-boot
* [5] Mr.doob and Three.js Contributors, "Three.js JavaScript 3D Library," Threejs.org, 2024. [Online]. Available: https://threejs.org
* [6] Poimandres, "React Three Fiber Documentation," Docs.pmnd.rs, 2024. [Online]. Available: https://docs.pmnd.rs/react-three-fiber
* [7] SonarSource, "SonarQube Code Quality and Code Security," SonarQube.org, 2024. [Online]. Available: https://www.sonarqube.org
* [8] P. Hofer, "ArchUnit: Unit testing architecture rules in Java," Archunit.org, 2024. [Online]. Available: https://www.archunit.org
* [9] Headway Software, "Structure101: Software Architecture and Dependency Management," Structure101.com, 2024. [Online]. Available: https://structure101.com
* [10] M. Clark, "JDepend: Design quality metrics generator for Java packages," Github.com, 2024. [Online]. Available: https://github.com/clarkware/jdepend

<div style="page-break-after: always;"></div>

---

# APPENDIX A: SUPPORTING MATERIAL

### A.1 Core REST API Endpoints Specification

- **`GET /status`**: Returns health, version, node count, and edge count.
- **`GET /adapters`**: Enumerates available built-in specimens and custom project adapters.
- **`GET /graph?adapter={adapter}`**: Returns complete graph topology, nodes, edges, degrees, and strata metadata.
- **`GET /traverse/impact?target={nodeId}`**: Returns downstream change impact wavefront chain.
- **`GET /traverse/path?source={srcId}&target={tgtId}`**: Returns shortest path route with confidence scoring.
- **`GET /traverse/cycles?adapter={adapter}`**: Returns circular dependency cycles.
- **`GET /rules`**: Returns formal architectural rule definitions.
- **`POST /ingest`**: Ingests an arbitrary Java directory (`{"path": "..."}`).

### A.2 Single-JAR Build & Execution Instructions

Follow the step-by-step commands below to build and launch Project Cortex. Each command is executed as an individual terminal line.

#### Step 1: Navigate to the frontend project directory
```bash
cd frontend
```

#### Step 2: Install client dependencies
```bash
npm install
```

#### Step 3: Compile TypeScript and build production WebGL bundle
```bash
npm run build
```

#### Step 4: Navigate to the Spring Boot backend directory
```bash
cd ../cortex-backend
```

#### Step 5: Clean and package the single executable fat JAR
```bash
mvn clean package -DskipTests
```

#### Step 6: Launch Project Cortex standalone server (Zero database setup required)
```bash
java -jar target/cortex.jar
```

#### Step 7: Access the interactive 3D universe in your web browser
```
Open web browser and navigate to: http://localhost:8080
```
