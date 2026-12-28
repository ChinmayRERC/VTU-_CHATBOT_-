<div align="center">

# 🛡️ VTU CSE Vault AI

### A personal, 100% offline AI tutor & RAG study vault for VTU B.E./B.Tech CSE — Semesters 1–8 (2022 CBCS Scheme)

![100% Offline](https://img.shields.io/badge/100%25-offline-0ea5e9?style=for-the-badge)
![Zero Telemetry](https://img.shields.io/badge/telemetry-none-22c55e?style=for-the-badge)
![VTU 2022 CBCS](https://img.shields.io/badge/VTU-2022%20CBCS-7c3aed?style=for-the-badge)
![React · Express · Vite](https://img.shields.io/badge/stack-React%20%7C%20Express%20%7C%20Vite-61dafb?style=for-the-badge)

**Everything stays on your machine by default.** Browser, API, model, documents, embeddings and notes all talk over `localhost` / `127.0.0.1`, with no analytics. NVIDIA chat and NVIDIA Cloud OCR are optional and off until you turn them on in Settings.

</div>

---

## 📊 At a glance

| 📚 8 semesters | 🧠 35 subjects | 🧩 163 syllabus chunks | 📝 9 built-in exam guides | 🎯 4 exam modes | 🔌 Live streaming answers |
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

Exam prep for VTU CSE is repetitive: the same syllabus, the same 10-mark formats, the same reference books — and most AI tutors send your questions to a cloud server. This project flips that. It packages the **official 2022 scheme syllabus**, high-yield exam guides, your own PDFs and previous-year papers into one local application backed by **your own LM Studio / llama.cpp model**.

The result: ask a question about *Banker's Algorithm*, get an answer shaped like a real SEE 10-marker, with **clickable source citations** from the syllabus or your uploaded textbook — and the entire request never leaves your computer.

---

## 🏗️ System architecture

![VTU CSE Vault AI system architecture](docs/architecture.svg)

Every box above lives on the same machine. By default, answers come from the LM Studio URL **you** configure (default `http://localhost:1234/v1`). The app goes online only for things you choose: NVIDIA chat, NVIDIA Cloud OCR, and downloading question papers.

```mermaid
flowchart LR
  subgraph browser["Browser · 127.0.0.1:5173"]
    UI["React UI<br/>Map · Lessons · Rounds · Exam Predictor · Papers and notes"]
    LS[("localStorage<br/>chats · settings · game progress")]
  end

  subgraph server["Express API · 127.0.0.1:3456"]
    API["REST routes + SSE chat"]
    PROMPT["buildVtuSystemPrompt()<br/>exam mode + syllabus + citations"]
    RAG["OfflineRagEngine<br/>BM25 + metadata boosts + embeddings"]
  end

  subgraph local["On-machine runtime"]
    LLM["LM Studio / llama.cpp<br/>localhost:1234/v1"]
    DATA[("data/*.json<br/>documents · vector cache")]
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

---

## ✨ Key features

### 🔐 Privacy by construction
- UI on `127.0.0.1:5173`, API bound to `127.0.0.1:3456`, model on `localhost:1234`. **No third-party service unless you turn one on.**
- Chat sessions, uploaded documents and embeddings are all stored locally (browser `localStorage` and `data/*.json`).
- Auto-detects loaded models via `GET /models`: chat model by default `openai/gpt-oss-20b`, embedding model by default `text-embedding-nomic-embed-text-v1.5`.

### 🎯 Four VTU exam answer modes
| Mode | What it produces |
|---|---|
| **10-Mark SEE Answer** | Subject/module header, formal definition, ASCII diagram, derivation or algorithm, worked example, exam takeaways |
| **2M / 5M Viva & Short** | Crisp definitions, bullet points and comparison tables |
| **Lab Code & Algorithm** | Compilable C / Java / Python / SQL / Verilog / ARM / OpenMP / MPI with complexity and dry-run |
| **Step-by-Step Numerical** | Formulae plus step-wise substitution for full step marks |

### 📚 Complete 2022-scheme syllabus
All eight semesters, 35 subjects with modules, topics and sample questions — shown as a map: one key per subject, then one key per module. The search field on the home page finds any subject, module or topic. Subjects range from `BMATS101` Mathematics-I in Semester 1 to `BCS801` Major Project and `BCSI802` Internship in Semester 8.

### 📎 Offline document vault
Upload `.pdf`, `.txt` or `.md` (or paste notes directly) and let the vault organize it. Semester, subject, document type, exam session and modules are read from the file itself: the subject code in the file name wins, then the code printed on the paper, then the form. Any upload is filed as a **question paper** (exam/model/MCQ), **textbook**, **notes** or **syllabus**, and text is split at `Module N` headings so every chunk is module-tagged. Scanned PDFs with no text layer are detected automatically and read page by page by a local vision model in LM Studio (pick it under Settings > OCR model, for example Gemma 4 E4B or olmOCR 2). You can select many files at once: scanned PDFs wait in a queue and are read one after another in the background, with progress and Cancel per file. While the queue runs, every other model is unloaded so only the OCR model is in memory, and chat is paused. When you next ask a question, the OCR model is unloaded and your chat and embedding models are loaded again. Text is extracted, chunked, indexed and cited back to you. Answers include a **Sources** panel showing the exact module or document used.

### 🧠 Hybrid retrieval
BM25 lexical scoring with VTU-aware boosts, optionally reranked by cosine similarity from a local embedding model. No external vector database — just a compact on-disk cache.

### 💬 Streaming chat with sessions
Token-by-token answers rendered as Markdown, with collapsible reasoning and citations. Multiple local chat sessions, auto-titled from the first question, with **Stop**, copy and delete controls.

---

## 🕸️ Knowledge graphs

This repository ships **two complementary, locally generated maps** of the codebase. Neither required sending source code to a service.

| Artifact | Generated by | Contents | View |
|---|---|---|---|
| [`.ua/knowledge-graph.json`](.ua/knowledge-graph.json) | **Understand-Anything** methodology | 76 nodes, 72 edges, 7 layers, 7-step guided tour | raw JSON |
| [`graphify-out/graph.json`](graphify-out/graph.json) | **Graphify** (deterministic tree-sitter AST, no LLM) | 201 nodes, 322 edges, 12 communities | [`graph.html`](graphify-out/graph.html) · [`GRAPH_REPORT.md`](graphify-out/GRAPH_REPORT.md) |

The Understand-Anything graph models services, files, functions, classes, endpoints and concepts, with layers such as *UI / Presentation*, *API / Server*, *Intelligence / RAG* and *Data / Persistence*. The Graphify graph resolves cross-file `calls`/`imports` links directly from syntax trees.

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
| `POST` | `/api/chat` | **SSE** chat: `status`, `sources`, `reasoning`, `token`, `error`, `[DONE]` |
| `GET` / `DELETE` | `/api/ocr`, `/api/ocr/:id` | Progress of, and cancel for, scanned-PDF reading jobs |
| `POST` | `/api/models/{load,unload}` | Load or unload any model downloaded in LM Studio (needs LM Studio 0.4+); loading frees the other loaded model of the same type |

---

## 🚀 Quick start

**Requirements**
- Node.js 18+ and npm
- [LM Studio](https://lmstudio.ai/) (or any OpenAI-compatible local server) with the Local Server enabled on port `1234` and a chat model loaded
- Optional: a local embedding model for semantic reranking

```bash
git clone <your-private-repo-url>
cd chatbot
npm install

# 1. Start LM Studio and load a chat model (e.g. openai/gpt-oss-20b)
# 2. Run the dev app (API on :3456, UI on :5173)
npm run dev
```

Open **http://127.0.0.1:5173**. If the local model is not found, the line above the question box says what to start. Open **Settings** from the level button to change the LM Studio URL, see every model downloaded on the PC, load or unload them, pick the chat and embedding models, and set the answer length.

**Use NVIDIA instead of LM Studio (optional)**

1. Create a key at [build.nvidia.com](https://build.nvidia.com).
2. In the app, open **Settings**, pick **NVIDIA** and paste it under **NVIDIA key**.

LM Studio stays the default. The key is saved in this browser's `localStorage`. While NVIDIA is on, your question, the last few messages of the chat and the parts of your notes used to answer are sent to NVIDIA. The search of your notes still runs on your machine.

**Production build**

```bash
npm run build     # emits dist/
npm start         # Express serves dist/ on http://127.0.0.1:3456
```

**Using the app**
1. Pick a semester at the top. Each one is a circuit board, and each subject is a tower on it. Press a tower, then press a floor: that is a module. Drag to spin the board.
2. Press **Learn it** for a lesson, or type any question below. The exam answer mode is beside the question box.
3. Press **Practise it** or **Start a blackout** to answer five past questions on paper against VTU's clock, and mark yourself. Your marks bring the city's lights back.
4. Open **Exam predictor** on a subject's page to see repeated questions, likely papers and the papers you uploaded.
5. Add your own textbooks, notes and question papers in **Papers and notes**.

**Lights and XP** (`src/game.js`): a module's first light is for its lesson, the second for full marks on one of its past questions, and the whole floor lights up after three.

**Mac app**: `VTU CSE Vault AI.app` starts the server and opens the Vault in its own Chrome window. Quit it from the Dock to close both. Its script is `Contents/Resources/vault.sh`. It can be copied to Applications; it then looks for this folder in `~/Downloads/chatbot`.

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
| Lights, XP and streak | browser `localStorage` | `vtu_vault_game_v1` |
| Chat provider, NVIDIA key and model | Settings modal (saved in `localStorage`) | LM Studio, no key, `nvidia/nemotron-3-ultra-550b-a55b` |
| LM Studio API token | `LM_API_TOKEN` env var (only if LM Studio requires one) | none |
| Chat / embedding model, max tokens | Settings modal (saved in `localStorage`) | loaded model, auto, 3072 |

---

## 📁 Project structure

```text
chatbot/
├── src/                          React frontend
│   ├── App.jsx, Hud.jsx          Shell and top bar
│   ├── city.js, City.jsx         The 3D city, drawn on a canvas without a library, and its buttons
│   ├── Semester.jsx, Subject.jsx The words beside the city, and the card for a module
│   ├── Lesson.jsx, chats.js      Lesson and chat, saved chats, SSE reader
│   ├── maths.js                  LaTeX in answers, drawn as MathML by KaTeX (bundled, offline)
│   ├── Round.jsx, game.js        Blackouts, and the rules for lights, XP and goals
│   ├── Predictor.jsx             Repeated questions, papers, module-wise views
│   ├── Papers.jsx, Settings.jsx  Papers and notes, settings
│   ├── vault.js, state.js        What the server knows, and what this browser saves
│   ├── style.css                 All styles; one board colour for each semester
│   └── main.jsx                  React entry point
├── server/                       Express backend (loopback only)
│   ├── index.js                  REST + SSE routes, prompt builder, LM Studio proxy
│   ├── nvidia.js                 Optional NVIDIA chat (off by default)
│   ├── ragEngine.js              BM25 index, chunking, embeddings, hybrid retrieval
│   ├── autoOrganize.js           Automatic subject/semester/type/module tagging
│   ├── predictor.js              Question extraction, paper matching, exam guide
│   ├── vtuSyllabus.js            Official 2022 scheme data + syllabus chunks
│   └── vtuStudyGuides.js         9 built-in high-yield exam guides
├── data/                         Local vault, vector cache, downloaded papers
├── .ua/knowledge-graph.json      Understand-Anything graph
├── graphify-out/                 Graphify AST graph + interactive HTML report
├── docs/architecture.svg         Architecture diagram rendered above
└── vite.config.js                Dev server + /api proxy
```

---

## 🔒 Privacy & honest notes

- **No telemetry, and no cloud calls unless you ask for them.** By default the app talks only to loopback addresses and the LM Studio URL you configure. NVIDIA chat, NVIDIA Cloud OCR and question paper downloads go online, and only when you use them. The server binds to `127.0.0.1` and rejects requests whose Host or Origin is not localhost, so other websites open in your browser cannot call it. Only localhost LM Studio URLs are accepted.
- **Run `npm run build` before `npm start`** — the production server serves `dist/`, which is intentionally not committed.

---

Built for offline, private, exam-focused studying. Unless you turn on NVIDIA, everything you ask stays on your machine. 🛡️

## Exam Predictor

The **Exam predictor**, opened from a subject's page, reads the question papers in your Vault and shows which VTU questions repeat.

- **All question papers**: every stored paper for the subject, oldest first, with its session, exam/model/MCQ type, sub-question count and the modules it covers. Duplicate uploads of the same paper are listed under the copy that was kept.
- **Important questions**: *Must prepare* (asked in 3+ exams, or 2 exams and the VTU model paper), *Repeated* (2 papers), *From the VTU model paper*, *Asked once*. Each question shows where it was asked and its other wordings.
- **Module-wise**: in the 2022 scheme Q1–Q2 are Module 1, Q3–Q4 Module 2 … Q9–Q10 Module 5, so every past question's module comes from its number.
- **External (SEE) paper**: the most repeated questions arranged as a 10-question, 100-mark paper.
- **Internal tests**: the same for your college's module split (IA1 M1–2 / IA2 M3–5, three-test splits, or half modules).
- **Not asked yet**: built-in syllabus topics no paper has asked (the built-in syllabus' module order does not always match VTU's, so check it).

Ranking is counting plus text similarity; no model is asked, so it never makes questions up. Papers are recognized automatically: the subject code in the file name wins, then the code printed on the paper, then the form value. A file name like `BCS501-June-July2025.pdf` is still the clearest, but a scan called `scan_0001.pdf` is filed correctly from its header. Two papers of the same session count once.

At every start the server organizes the vault (`server/cleanVault.mjs`): it removes exact duplicate uploads, re-reads every stored document to set subject, semester, document type, session and module tags, and adds the official VTU model papers in `data/vtu-model-papers/` (text taken from vtu.ac.in/pdf/QP/). It backs up `data/custom_documents.json` first.

`data/paper-sources.json` lists past papers on vtucircle.com (Google Drive). *Download & read* fetches the ones your vault lacks through `POST /api/documents/import-url` (https only; vtu.ac.in, vtucircle.com and Google Drive; PDF only, 30 MB max); scans join the OCR queue.

| Endpoint | Purpose |
|---|---|
| `GET /api/predict` | subjects with readable papers |
| `GET /api/predict/:code?ia=1-2\|3-5` | the guide for one subject |
| `GET /api/predict/sources` | known online papers and whether the vault has them |
| `POST /api/documents/import-url` | download a paper PDF and index it |

Self-checks: `node server/predictor.test.mjs`, `node server/autoOrganize.test.mjs` and `node --test src/game.test.mjs`.

## Diagrams

The Exam Predictor's **Diagrams** view lists the questions that ask you to draw ("with a neat diagram", draw, sketch, architecture, automata design) or that print a figure, most repeated first.

- **Diagram library** (`server/vtuDiagrams.js`): 67 Mermaid diagrams for Semester 5 subjects (BCS501, BCS502, BCS503, BCS508, BCS515A/B/C). Each follows the prescribed textbook figure from the official VTU syllabus (same boxes, labels and arrow order), names its textbook, and says what examiners look for. Every diagram is checked to parse.
- **Exact page images**: uploaded PDFs are now kept in `data/pdfs/` (not committed), and `GET /api/documents/:id/page/:n` renders any page. A question shows the page it was printed on, so a figure in a question (a graph for A*, a Wumpus grid) is seen exactly as in the paper. Text PDFs and OCR output both carry `[Page n]` markers. Papers uploaded before this change kept only their text: upload them again to get their pages.
- **RAG**: diagrams are indexed as sources. A chat answer about a diagram question shows the matching library diagram and the printed pages it came from, and the tutor is told to draw diagrams as Mermaid blocks that follow the textbook figure (chat answers render ```mermaid blocks).
- Generated diagrams are redraws: for a guaranteed match with the textbook, keep the textbook PDF in the vault and use the page image.

Semester 5 module lists were corrected against the official VTU syllabus PDF (`server/officialSem5.js`): the old BCS501, BCS502, BCS503 and BCS515B module orders were wrong, and BCS508, BCS515A, BCS515C and BCS515D were missing. The file-name subject code now wins over the form at upload time. The download list (`data/paper-sources.json`) includes the official VTU model-paper PDFs, which the app reads as text, so their wording is VTU's own.
