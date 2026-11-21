# Graph Report - chatbot  (2026-11-21)

## Corpus Check
- 18 files · ~78,715 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: (none) 2, .css 1)

## Summary
- 201 nodes · 322 edges · 12 communities (7 shown, 5 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 1 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- package.json
- HuionDelegate
- index.js
- NoteStudio
- HuionBridgeManager
- App
- OfflineRagEngine
- scripts
- 🛡️ VTU CSE Vault AI — 100% Offline B.E./B.Tech Personal Tutor (2022 Scheme)

## God Nodes (most connected - your core abstractions)
1. `HuionDelegate` - 37 edges
2. `NoteStudio()` - 22 edges
3. `App()` - 16 edges
4. `HuionBridgeManager` - 14 edges
5. `OfflineRagEngine` - 13 edges
6. `-phasedetail` - 9 edges
7. `-resetConnection` - 6 edges
8. `drawStroke()` - 6 edges
9. `-init` - 5 edges
10. `-peripheraldidUpdateValueForCharacteristicerror` - 5 edges

## Surprising Connections (you probably didn't know these)
- `App()` --calls--> `NoteStudio()`  [EXTRACTED]
  src/App.jsx → src/NoteStudio.jsx
- `buildVtuSystemPrompt()` --calls--> `getAllSubjects()`  [EXTRACTED]
  server/index.js → server/vtuSyllabus.js
- `readStoredNoteStrokes()` --calls--> `parseStoredStrokes()`  [EXTRACTED]
  src/NoteStudio.jsx → src/noteCanvas.js
- `NoteStudio()` --calls--> `appendStrokePoint()`  [EXTRACTED]
  src/NoteStudio.jsx → src/noteCanvas.js
- `NoteStudio()` --calls--> `commitStroke()`  [EXTRACTED]
  src/NoteStudio.jsx → src/noteCanvas.js

## Import Cycles
- None detected.

## Communities (12 total, 5 thin omitted)

### Community 0 - "package.json"
Cohesion: 0.06
Nodes (42): dependencies, cors@^2.8.5, express@^4.21.2, lucide-react@^0.475.0, marked@^15.0.7, multer@^1.4.5-lts.1, pdf-parse@^1.1.1, react@^18.3.1 (+34 more)

### Community 1 - "HuionDelegate"
Cohesion: 0.10
Nodes (26): HuionDelegate, -centralManagerdidConnectPeripheral, -centralManagerdidDisconnectPeripheralerror, -centralManagerdidDiscoverPeripheraladvertisementDataRSSI, -centralManagerdidFailToConnectPeripheralerror, -centralManagerDidUpdateState, -checkGattReady, -connect (+18 more)

### Community 2 - "index.js"
Cohesion: 0.09
Nodes (19): BRIDGE_PATH, app, buildVtuSystemPrompt(), __dirname, distCandidates, distPath, __filename, huionBridge (+11 more)

### Community 3 - "NoteStudio"
Cohesion: 0.13
Nodes (25): appendStrokePoint(), commitStroke(), configureCanvas(), drawStroke(), HUION_MAX_PRESSURE, MAX_NOTE_POINTS, normalizedPressure(), parseStoredStrokes() (+17 more)

### Community 5 - "App"
Cohesion: 0.18
Nodes (5): App(), fetchDocuments(), handleDeleteDoc(), handleFileUpload(), handlePasteNoteSubmit()

### Community 7 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, build, dev, preview, start

### Community 9 - "🛡️ VTU CSE Vault AI — 100% Offline B.E./B.Tech Personal Tutor (2022 Scheme)"
Cohesion: 0.50
Nodes (3): ✨ Key Features, 🚀 Quick Start, 🛡️ VTU CSE Vault AI — 100% Offline B.E./B.Tech Personal Tutor (2022 Scheme)

## Knowledge Gaps
- **1 isolated node(s):** `-peripheraldidUpdateNotificationStateForCharacteristicerror`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 67 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `package.json` to `NoteStudio`?**
  _High betweenness centrality (0.109) - this node is a cross-community bridge._
- **What connects `-peripheraldidUpdateNotificationStateForCharacteristicerror` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.061979648473635525 - nodes in this community are weakly interconnected._
- **Why does `App()` connect `App` to `package.json`, `NoteStudio`?**
  _High betweenness centrality (0.096) - this node is a cross-community bridge._
- **Should `HuionDelegate` be split into smaller, more focused modules?**
  _Cohesion score 0.1021021021021021 - nodes in this community are weakly interconnected._
- **Why does `NoteStudio()` connect `NoteStudio` to `package.json`, `App`?**
  _High betweenness centrality (0.091) - this node is a cross-community bridge._
- **Should `index.js` be split into smaller, more focused modules?**
  _Cohesion score 0.0896551724137931 - nodes in this community are weakly interconnected._