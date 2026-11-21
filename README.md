<div align="center">

# 🛡️ VTU CSE Vault AI

### A personal, 100% offline AI tutor & RAG study vault for VTU B.E./B.Tech CSE — Semesters 1–8 (2022 CBCS Scheme)

![100% Offline](https://img.shields.io/badge/100%25-offline-0ea5e9?style=for-the-badge)
![Zero Telemetry](https://img.shields.io/badge/telemetry-none-22c55e?style=for-the-badge)
![VTU 2022 CBCS](https://img.shields.io/badge/VTU-2022%20CBCS-7c3aed?style=for-the-badge)
![React · Express · Vite](https://img.shields.io/badge/stack-React%20%7C%20Express%20%7C%20Vite-61dafb?style=for-the-badge)
![Huion X10](https://img.shields.io/badge/Huion%20Note%20X10-macOS-111827?style=for-the-badge)

**Everything stays on your machine.** Browser, API, model, documents, embeddings and notes all talk over `localhost` / `127.0.0.1`. No cloud API, no analytics, no external calls.

</div>

---

## 📊 At a glance

| 📚 8 semesters | 🧠 35 subjects | 🧩 163 syllabus chunks | 📝 9 built-in exam guides | 🎯 4 exam modes | 🔌 2 live SSE streams |
|:---:|:---:|:---:|:---:|:---:|:---:|

---

## 📑 Contents

- [Why this exists](#-why-this-exists)
- [System architecture](#-system-architecture)
- [How the flows work](#-how-the-flows-work)
- [Key features](#-key-features)
- [Knowledge graphs](#-knowledge-graphs)
- [API reference](#-api-reference)
- [Quick start](#-quick-start)
- [Configuration](#-configuration)
- [Project structure](#-project-structure)
- [Privacy & honest notes](#-privacy--honest-notes)

---

## 💡 Why this exists

Exam prep for VTU CSE is repetitive: the same syllabus, the same 10-mark formats, the same reference books — and most AI tutors send your questions to a cloud server. This project flips that. It packages the **official 2022 scheme syllabus**, high-yield exam guides, your own PDFs and previous-year papers, and a handwriting studio into one local application backed by **your own LM Studio / llama.cpp model**.

The result: ask a question about *Banker's Algorithm*, get an answer shaped like a real SEE 10-marker, with **clickable source citations** from the syllabus or your uploaded textbook — and the entire request never leaves your computer.

---

## 🏗️ System architecture

![VTU CSE Vault AI system architecture](docs/architecture.svg)

Every box above lives on the same machine. The only outbound HTTP the app makes is to the LM Studio URL **you** configure (default `http://localhost:1234/v1`).

```mermaid
flowchart LR
  subgraph browser["Browser · 127.0.0.1:5173"]
    UI["React UI<br/>AI Tutor · Syllabus · Vault · Note Studio"]
    LS[("localStorage<br/>sessions · strokes · model URL")]
  end

  subgraph server["Express API · 127.0.0.1:3456"]
    API["REST routes + two SSE channels"]
    PROMPT["buildVtuSystemPrompt()<br/>exam mode + syllabus + citations"]
    RAG["OfflineRagEngine<br/>BM25 + metadata boosts + embeddings"]
    BRIDGE["HuionBridgeManager<br/>child-process + events"]
  end

  subgraph local["On-machine runtime"]
    LLM["LM Studio / llama.cpp<br/>localhost:1234/v1"]
    DATA[("data/*.json<br/>documents · vector cache")]
  end

  subgraph hardware["Optional · macOS"]
    NATIVE["CoreBluetooth helper<br/>HuionBridge.mm"]
    X10["Huion Note X10<br/>BLE pen + notebook"]
  end

  UI -->|"POST /api/chat"| API
  UI -->|"upload / status / syllabus"| API
  API -->|"retrieve top-5 chunks"| RAG
  RAG <-->|"read / write"| DATA
  RAG -->|"optional /embeddings"| LLM
  API --> PROMPT
  PROMPT -->|"stream: true"| LLM
  LLM -->|"delta tokens + reasoning"| API
  API -->|"SSE: sources → reasoning → tokens"| UI
  UI <--> LS
  UI -->|"POST /api/huion/*"| API
  API <-->|"JSON-lines stdin/stdout"| BRIDGE
  BRIDGE <-->|"BLE GATT"| NATIVE
  NATIVE <-->|"ink · pressure · battery"| X10
  BRIDGE -->|"stroke-point SSE"| UI
```

---

## 🔄 How the flows work

### 1. Question → cited answer (chat pipeline)

```mermaid
sequenceDiagram
  participant You
  participant App as App.jsx
  participant API as Express /api/chat
  participant RAG as OfflineRagEngine
  participant LLM as LM Studio

  You->>App: Type a question / pick a preset
  App->>App: Append user + placeholder assistant message
  App->>API: POST /api/chat (messages, semester, subject, examMode, model)
  API->>LLM: GET /models (detect chat + embedding models)
  API->>RAG: retrieveRelevantChunks(topK=5)
  RAG-->>API: Ranked syllabus / guide / uploaded-doc chunks
  API->>API: buildVtuSystemPrompt(exam format + syllabus + citations)
  API-->>App: SSE "sources"
  API->>LLM: POST /chat/completions (stream: true)
  LLM-->>API: delta content + reasoning
  API-->>App: SSE "reasoning" → "token" → [DONE]
  App-->>You: Markdown answer with collapsible citations
```

The browser uses `AbortController`, so **Stop** cancels the stream mid-answer.

### 2. PDF / notes → searchable vault (RAG pipeline)

```mermaid
flowchart LR
  A["Upload .pdf / .txt / .md<br/>or paste text"] --> B["POST /api/documents/upload<br/>(multer, 50 MB limit)"]
  B --> C{"PDF?"}
  C -->|yes| D["extractPdfText()<br/>pdf-parse"]
  C -->|no| E["UTF-8 / rawText"]
  D --> F["chunkDocumentText()<br/>900 chars, 180 overlap"]
  E --> F
  F --> G["addCustomDocument()<br/>save custom_documents.json"]
  G --> H["rebuildIndex()<br/>tokenize + BM25 IDF"]
  H --> I["retrieveRelevantChunks()<br/>BM25 + VTU boosts"]
  J["Local embedding model"] -->|"cosine rerank (optional)"| I
  I --> K["Top-5 cited chunks → prompt"]
```

Index sources are merged: **163 official syllabus chunks + 9 built-in exam guides + your uploads**. Retrieval boosts exact subject/semester/module matches, course codes mentioned in the question, and user uploads. Embeddings are cached in `data/embeddings_cache.json`, so reranking gets cheaper over time — and it gracefully falls back to lexical BM25 when no embedding model is loaded.

### 3. Huion Note X10 → live ink → canvas

```mermaid
flowchart LR
  X["Huion Note X10<br/>BLE peripheral"] -->|"GATT notifications"| N["HuionBridge.mm<br/>CoreBluetooth · CD81/CD95 handshake"]
  N -->|"JSON lines on stdout"| H["HuionBridgeManager<br/>event translation + state"]
  H -->|"GET /api/huion/stream"| S["SSE: snapshot · gatt-ready ·<br/>stroke-point · battery · raw-packet"]
  S --> B["NoteStudio.jsx<br/>handleHuionStrokePoint()"]
  B --> C["Calibrate x/maxX · y/maxY<br/>pressure × penSpeed gain"]
  C --> D["drawStroke()<br/>variable-width segments"]
  D --> E["commitStroke() → immutable history<br/>→ localStorage"]
```

The ink decoder is **experimental and opt-in**. Link/connected state is deliberately kept distinct from `channelVerified` and `inkLive`, so the UI never claims ink is working just because Bluetooth connected.

---

## ✨ Key features

### 🔐 Privacy by construction
- UI on `127.0.0.1:5173`, API bound to `127.0.0.1:3456`, model on `localhost:1234`. **Zero third-party services.**
- Chat sessions, note strokes, uploaded documents and embeddings are all stored locally (browser `localStorage` and `data/*.json`).
- Auto-detects loaded models via `GET /models`: chat model by default `openai/gpt-oss-20b`, embedding model by default `text-embedding-nomic-embed-text-v1.5`.

### 🎯 Four VTU exam answer modes
| Mode | What it produces |
|---|---|
| **10-Mark SEE Answer** | Subject/module header, formal definition, ASCII diagram, derivation or algorithm, worked example, exam takeaways |
| **2M / 5M Viva & Short** | Crisp definitions, bullet points and comparison tables |
| **Lab Code & Algorithm** | Compilable C / Java / Python / SQL / Verilog / ARM / OpenMP / MPI with complexity and dry-run |
| **Step-by-Step Numerical** | Formulae plus step-wise substitution for full step marks |

### 📚 Complete 2022-scheme syllabus
All eight semesters, 35 subjects with modules, topics and sample questions — browsable in the **Syllabus** tab, where any topic has an **Ask AI** shortcut. Subjects range from `BMATS101` Mathematics-I in Semester 1 to `BCS801` Major Project and `BCSI802` Internship in Semester 8.

### 📎 Offline document vault
Upload `.pdf`, `.txt` or `.md` (or paste notes directly) with semester/subject metadata. Text is extracted, chunked, indexed and cited back to you. Answers include a **Sources** panel showing the exact module or document used.

### 🧠 Hybrid retrieval
BM25 lexical scoring with VTU-aware boosts, optionally reranked by cosine similarity from a local embedding model. No external vector database — just a compact on-disk cache.

### 💬 Streaming chat with sessions
Token-by-token answers rendered as Markdown, with collapsible reasoning and citations. Multiple local chat sessions, auto-titled from the first question, with **Stop**, copy and delete controls.

### ✍️ Note Studio
A pressure-sensitive handwriting canvas with fountain pen, ballpoint, highlighter and dashed pen; eraser, pan/zoom, five paper patterns (blank, ruled, grid, dots, Cornell), undo/redo and PNG export. Strokes persist in `localStorage` with validation and bounds.

### 📡 Huion Note X10 live ink
A native macOS CoreBluetooth bridge — reverse-engineered from the Huion app's BLE services (`180A`, `180F`, `FFE0/FFE1/FFE2`, Nordic UART, `FE00/FE01/FE02`) — streams real pen coordinates, pressure and battery straight into the canvas. The **Ask AI** button serializes your strokes into a transcript and sends it into the chat pipeline for summarization or 10-mark expansion.

---

## 🕸️ Knowledge graphs

This repository ships **two complementary, locally generated maps** of the codebase. Neither required sending source code to a service.

| Artifact | Generated by | Contents | View |
|---|---|---|---|
| [`.ua/knowledge-graph.json`](.ua/knowledge-graph.json) | **Understand-Anything** methodology | 76 nodes, 72 edges, 7 layers, 7-step guided tour | raw JSON |
| [`graphify-out/graph.json`](graphify-out/graph.json) | **Graphify** (deterministic tree-sitter AST, no LLM) | 201 nodes, 322 edges, 12 communities | [`graph.html`](graphify-out/graph.html) · [`GRAPH_REPORT.md`](graphify-out/GRAPH_REPORT.md) |

The Understand-Anything graph models services, files, functions, classes, endpoints and concepts, with layers such as *UI / Presentation*, *API / Server*, *Intelligence / RAG*, *Native / Hardware* and *Data / Persistence*. The Graphify graph resolves cross-file `calls`/`imports` links directly from syntax trees — its god nodes are `HuionDelegate`, `NoteStudio()`, `App()`, `HuionBridgeManager` and `OfflineRagEngine`.

Rebuild or query the deterministic graph locally:

```bash
python3 -m pip install graphifyy      # one-time install
GRAPHIFY_BACKEND=none graphify update .   # rebuild graphify-out/ (no LLM, no network)

graphify explain "OfflineRagEngine" --graph graphify-out/graph.json
graphify path "sendQuestion" "chat/completions" --graph graphify-out/graph.json
graphify query "hybrid retrieval" --graph graphify-out/graph.json
```

> Open [`graphify-out/graph.html`](graphify-out/graph.html) in a browser for an interactive, zoomable view of the 201-node graph.

---

## 🌐 API reference

All routes are served from `127.0.0.1:3456` (in dev, Vite proxies `/api` to it).

| Method | Route | Purpose |
|---|---|---|
| `GET` | `/api/status` | Privacy statement, LM Studio connectivity, detected models, RAG stats |
| `GET` | `/api/syllabus` | Full VTU 2022 CSE syllabus (8 semesters) |
| `GET` | `/api/documents` | Indexed documents + total chunk count |
| `POST` | `/api/documents/upload` | Upload `.pdf` / `.txt` / `.md` or paste `rawText` with VTU metadata |
| `DELETE` | `/api/documents/:id` | Remove a document and rebuild the index |
| `POST` | `/api/rag/search` | Inspect ranked retrieval results for a query |
| `POST` | `/api/chat` | **SSE** chat: `sources`, `reasoning`, `token`, `error`, `[DONE]` |
| `GET` | `/api/huion/status` | Bridge/device state snapshot |
| `POST` | `/api/huion/{start,stop,scan,connect,disconnect,probe,read-status,ink-decoder,write}` | Bridge lifecycle and BLE commands |
| `GET` | `/api/huion/diagnostics` | Snapshot + packet history + protocol notes |
| `GET` | `/api/huion/stream` | **SSE** live ink, device state, battery, packets |

---

## 🚀 Quick start

**Requirements**
- Node.js 18+ and npm
- [LM Studio](https://lmstudio.ai/) (or any OpenAI-compatible local server) with the Local Server enabled on port `1234` and a chat model loaded
- Optional: a local embedding model for semantic reranking
- Optional (live ink): macOS on Apple silicon and a Huion Note X10

```bash
git clone <your-private-repo-url>
cd chatbot
npm install

# 1. Start LM Studio and load a chat model (e.g. openai/gpt-oss-20b)
# 2. Run the dev app (API on :3456, UI on :5173)
npm run dev
```

Open **http://127.0.0.1:5173**. The status pill in the sidebar tells you whether the local model was detected. Use the **Settings** button to change the LM Studio URL, pick a model or toggle semantic embeddings.

**Production build**

```bash
npm run build     # emits dist/
npm start         # Express serves dist/ on http://127.0.0.1:3456
```

**Using the app**
1. Pick your **semester → subject → module** in the sidebar.
2. Choose an **exam answer mode** and ask a question (or click a syllabus topic's *Ask AI*).
3. Add your own textbooks/PYQs in the **PDF Vault** tab.
4. Write by hand in **Note Studio**; on macOS with an X10, click **Start BLE Bridge**, scan, connect, then enable live ink.

---

## ⚙️ Configuration

| Setting | Where | Default |
|---|---|---|
| API port | `PORT` env var | `3456` |
| LM Studio endpoint | `LM_STUDIO_URL` env var or Settings modal | `http://localhost:1234/v1` |
| Chat model | auto-detected via `/models`, overridable in Settings | `openai/gpt-oss-20b` |
| Embedding model | auto-detected (model id containing `embed`) | `text-embedding-nomic-embed-text-v1.5` |
| Session storage | browser `localStorage` | `vtu_cse_chat_sessions_v1` |
| Model URL storage | browser `localStorage` | `vtu_lm_studio_url` |
| Note strokes storage | browser `localStorage` | `vtu_note_studio_strokes_v2` |

---

## 📁 Project structure

```text
chatbot/
├── src/                          React frontend
│   ├── App.jsx                   Shell, chat, syllabus, vault, sessions, SSE reader
│   ├── NoteStudio.jsx            Handwriting canvas + Huion BLE UI + note transcript
│   ├── noteCanvas.js             Pure stroke helpers (undo/redo, DPR, drawing)
│   ├── index.css                 Tailwind + dark markdown styles
│   └── main.jsx                  React entry point
├── server/                       Express backend (loopback only)
│   ├── index.js                  REST + SSE routes, prompt builder, LM Studio proxy
│   ├── ragEngine.js              BM25 index, chunking, embeddings, hybrid retrieval
│   ├── vtuSyllabus.js            Official 2022 scheme data + syllabus chunks
│   ├── vtuStudyGuides.js         9 built-in high-yield exam guides
│   └── huionBridge.js            Native helper lifecycle + SSE event fan-out
├── native/huion-bridge/          CoreBluetooth source + prebuilt arm64 helper
├── data/                         Local vault, vector cache, BLE protocol references
├── .ua/knowledge-graph.json      Understand-Anything graph
├── graphify-out/                 Graphify AST graph + interactive HTML report
├── docs/architecture.svg         Architecture diagram rendered above
└── vite.config.js                Dev server + /api proxy
```

---

## 🔒 Privacy & honest notes

- **No telemetry, no cloud calls.** The only network destinations are loopback addresses and the LM Studio URL you configure. `cors()` is permissive, but the server binds to `127.0.0.1`, so it isn't reachable from your LAN.
- **"Ask AI" from Note Studio** sends a structured stroke transcript into the chat pipeline so the model can summarize or expand it. It does **not** automatically write to the document vault — use the **PDF Vault** upload/paste to persist notes as indexed source documents.
- **Huion ink decoding is experimental.** Handshake (`CD 81`) is verified before any canvas-info command is sent; the short-frame ink decoder is off until you explicitly enable it in the Note Studio panel.
- **The bundled Huion helper is an arm64 macOS binary.** Other platforms can use everything except live BLE ink.
- **Run `npm run build` before `npm start`** — the production server serves `dist/`, which is intentionally not committed.

---

Built for offline, private, exam-focused studying. Everything you ask stays yours. 🛡️
