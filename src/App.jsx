import React, { useState, useEffect, useRef, useMemo } from 'react';
import { marked } from 'marked';
import NoteStudio from './NoteStudio.jsx';
import {
  ShieldCheck,
  BookOpen,
  GraduationCap,
  Cpu,
  Upload,
  FileText,
  Trash2,
  Send,
  Square,
  Sparkles,
  Search,
  ChevronRight,
  ChevronDown,
  Layers,
  Database,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Terminal,
  Copy,
  Check,
  MessageSquare,
  Plus,
  Settings,
  Award,
  Code2,
  Calculator,
  Zap,
  FolderOpen,
  X,
  PenTool as PenToolIcon
} from 'lucide-react';

// Configure marked for clean rendering
marked.setOptions({
  breaks: true,
  gfm: true
});

const EXAM_MODES = [
  {
    id: '10mark',
    label: '10-Mark SEE Answer',
    desc: 'Definition + Diagram + Derivation/Steps + Example',
    icon: Award
  },
  {
    id: 'short',
    label: '2M / 5M Viva & Short',
    desc: 'Crisp definition, bullet points & comparison',
    icon: Zap
  },
  {
    id: 'code',
    label: 'Lab Code & Algorithm',
    desc: 'Complete C / Java / Python / SQL / Verilog + trace',
    icon: Code2
  },
  {
    id: 'numerical',
    label: 'Step-by-Step Numerical',
    desc: 'Formulae + step-wise substitution for full marks',
    icon: Calculator
  }
];

const QUICK_STARTER_QUESTIONS = [
  {
    sem: 3,
    code: 'BCS303',
    question: "Explain Banker's Algorithm for Deadlock Avoidance in Operating Systems with a 5-process safety sequence example."
  },
  {
    sem: 3,
    code: 'BCS302',
    question: 'Compare Direct, Associative, and Set-Associative Cache Memory Mapping techniques with tag/index/offset diagrams.'
  },
  {
    sem: 3,
    code: 'BCS304',
    question: 'Write a C function to convert an Infix expression to Postfix using a Stack and trace it on A + (B * C - D / E).'
  },
  {
    sem: 4,
    code: 'BCS401',
    question: "Explain Floyd's All-Pairs Shortest Path Dynamic Programming algorithm and compare Prim's vs Kruskal's MST."
  },
  {
    sem: 4,
    code: 'BCS403',
    question: 'Explain 1NF, 2NF, 3NF, and BCNF Normalization in DBMS with functional dependency examples and lossless-join decomposition.'
  },
  {
    sem: 5,
    code: 'BCS502',
    question: 'Explain TCP 3-Way Handshake and TCP Congestion Control (Slow Start, Congestion Avoidance, Fast Recovery) with diagrams.'
  },
  {
    sem: 5,
    code: 'BCS503',
    question: 'State and prove the Pumping Lemma for Regular Languages and show that L = {a^n b^n | n >= 0} is not regular.'
  },
  {
    sem: 6,
    code: 'BCS602',
    question: 'Explain the ID3 Decision Tree algorithm (Entropy & Information Gain) and derive the Backpropagation weight update rule.'
  },
  {
    sem: 7,
    code: 'BCS701',
    question: 'Explain the 4 round transformations of AES (SubBytes, ShiftRows, MixColumns, AddRoundKey) and solve an RSA encryption example.'
  }
];

export default function App() {
  // Syllabus & Server state
  const [syllabus, setSyllabus] = useState(null);
  const [status, setStatus] = useState({
    connected: false,
    baseUrl: 'http://localhost:1234/v1',
    models: [],
    chatModels: [],
    embeddingModels: [],
    defaultChatModel: 'openai/gpt-oss-20b',
    defaultEmbeddingModel: 'text-embedding-nomic-embed-text-v1.5'
  });
  const [ragStats, setRagStats] = useState({
    totalIndexedChunks: 0,
    customDocumentsCount: 0
  });

  // Active Navigation Tab: 'chat' | 'syllabus' | 'vault'
  const [activeTab, setActiveTab] = useState('chat');

  // VTU Filters
  const [selectedSemester, setSelectedSemester] = useState('ALL');
  const [selectedSubject, setSelectedSubject] = useState('ALL');
  const [selectedModule, setSelectedModule] = useState('ALL');
  const [examMode, setExamMode] = useState('10mark');

  // Local LM Studio Runtime Settings
  const [lmStudioUrl, setLmStudioUrl] = useState(() => {
    return localStorage.getItem('vtu_lm_studio_url') || 'http://localhost:1234/v1';
  });
  const [selectedModel, setSelectedModel] = useState('');
  const [useSemanticEmbeddings, setUseSemanticEmbeddings] = useState(true);
  const [showSettingsModal, setShowSettingsModal] = useState(false);

  // Chat Sessions stored 100% locally in browser localStorage
  const [sessions, setSessions] = useState(() => {
    try {
      const saved = localStorage.getItem('vtu_cse_chat_sessions_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return [
      {
        id: 'session_default',
        title: 'VTU CSE Study Session',
        createdAt: new Date().toISOString(),
        messages: []
      }
    ];
  });
  const [activeSessionId, setActiveSessionId] = useState(() => {
    return sessions[0]?.id || 'session_default';
  });

  const [inputPrompt, setInputPrompt] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [copiedMsgId, setCopiedMsgId] = useState(null);
  const abortControllerRef = useRef(null);
  const messagesEndRef = useRef(null);

  // Syllabus Explorer Search & Expansion
  const [syllabusSearch, setSyllabusSearch] = useState('');
  const [expandedSubjectCode, setExpandedSubjectCode] = useState('BCS303');

  // Offline RAG Document Vault state
  const [customDocs, setCustomDocs] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState('');
  const [pasteNoteTitle, setPasteNoteTitle] = useState('');
  const [pasteNoteText, setPasteNoteText] = useState('');
  const [uploadSem, setUploadSem] = useState('3');
  const [uploadSubjCode, setUploadSubjCode] = useState('BCS303');

  // Save sessions to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('vtu_cse_chat_sessions_v1', JSON.stringify(sessions));
    } catch (e) {
      console.error('Failed to persist chat sessions locally:', e);
    }
  }, [sessions]);

  // Save LM Studio URL locally
  useEffect(() => {
    localStorage.setItem('vtu_lm_studio_url', lmStudioUrl);
  }, [lmStudioUrl]);

  // Initial fetch of syllabus, status, and custom RAG documents
  useEffect(() => {
    fetchSyllabus();
    fetchStatus(lmStudioUrl);
    fetchDocuments();
  }, []);

  // Scroll to bottom when messages update
  const activeSession = useMemo(() => {
    return sessions.find((s) => s.id === activeSessionId) || sessions[0];
  }, [sessions, activeSessionId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeSession?.messages?.length, isStreaming]);

  async function fetchSyllabus() {
    try {
      const res = await fetch('/api/syllabus');
      const data = await res.json();
      setSyllabus(data);
    } catch (err) {
      console.error('Failed to load VTU syllabus:', err);
    }
  }

  async function fetchStatus(url = lmStudioUrl) {
    try {
      const res = await fetch(`/api/status?baseUrl=${encodeURIComponent(url)}`);
      const data = await res.json();
      if (data.lmStudio) {
        setStatus(data.lmStudio);
        if (!selectedModel && data.lmStudio.defaultChatModel) {
          setSelectedModel(data.lmStudio.defaultChatModel);
        }
      }
      if (data.ragStats) {
        setRagStats(data.ragStats);
      }
    } catch (err) {
      console.error('Status check failed:', err);
    }
  }

  async function fetchDocuments() {
    try {
      const res = await fetch('/api/documents');
      const data = await res.json();
      setCustomDocs(data.documents || []);
      if (data.totalChunks) {
        setRagStats((prev) => ({
          ...prev,
          totalIndexedChunks: data.totalChunks,
          customDocumentsCount: (data.documents || []).length
        }));
      }
    } catch (err) {
      console.error('Failed to load documents:', err);
    }
  }

  // Compute filtered subjects based on selectedSemester
  const availableSubjects = useMemo(() => {
    if (!syllabus) return [];
    const list = [];
    for (const sem of syllabus.semesters) {
      if (selectedSemester === 'ALL' || Number(selectedSemester) === sem.semester) {
        for (const subj of sem.subjects) {
          list.push({ ...subj, semester: sem.semester });
        }
      }
    }
    return list;
  }, [syllabus, selectedSemester]);

  const activeSubjectObj = useMemo(() => {
    if (selectedSubject === 'ALL') return null;
    return availableSubjects.find((s) => s.code === selectedSubject) || null;
  }, [availableSubjects, selectedSubject]);

  // Reset subject/module when semester changes
  function handleSemesterChange(semValue) {
    setSelectedSemester(semValue);
    setSelectedSubject('ALL');
    setSelectedModule('ALL');
  }

  function handleSubjectChange(subjValue) {
    setSelectedSubject(subjValue);
    setSelectedModule('ALL');
  }

  function createNewSession() {
    const newId = `session_${Date.now()}`;
    const newSession = {
      id: newId,
      title:
        selectedSubject !== 'ALL'
          ? `${selectedSubject} Study Chat`
          : 'New VTU CSE Session',
      createdAt: new Date().toISOString(),
      messages: []
    };
    setSessions((prev) => [newSession, ...prev]);
    setActiveSessionId(newId);
    setActiveTab('chat');
  }

  function deleteSession(id, e) {
    e.stopPropagation();
    const remaining = sessions.filter((s) => s.id !== id);
    if (remaining.length === 0) {
      const fallback = {
        id: `session_${Date.now()}`,
        title: 'VTU CSE Study Session',
        createdAt: new Date().toISOString(),
        messages: []
      };
      setSessions([fallback]);
      setActiveSessionId(fallback.id);
    } else {
      setSessions(remaining);
      if (activeSessionId === id) {
        setActiveSessionId(remaining[0].id);
      }
    }
  }

  function stopStreaming() {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsStreaming(false);
  }

  async function sendQuestion(customQuestionText = null, overrideFilter = null) {
    const questionText = (customQuestionText ?? inputPrompt).trim();
    if (!questionText || isStreaming) return;

    const semToUse = overrideFilter?.semester ?? selectedSemester;
    const subjToUse = overrideFilter?.subjectCode ?? selectedSubject;
    const modToUse = overrideFilter?.moduleNumber ?? selectedModule;

    if (overrideFilter?.semester) setSelectedSemester(String(overrideFilter.semester));
    if (overrideFilter?.subjectCode) setSelectedSubject(overrideFilter.subjectCode);
    if (overrideFilter?.moduleNumber) setSelectedModule(String(overrideFilter.moduleNumber));

    setActiveTab('chat');
    setInputPrompt('');

    const userMsg = {
      id: `msg_${Date.now()}_user`,
      role: 'user',
      content: questionText,
      timestamp: new Date().toISOString(),
      meta: {
        semester: semToUse,
        subjectCode: subjToUse,
        moduleNumber: modToUse,
        examMode
      }
    };

    const assistantMsgId = `msg_${Date.now() + 1}_ai`;
    const placeholderAiMsg = {
      id: assistantMsgId,
      role: 'assistant',
      content: '',
      reasoning: '',
      sources: [],
      model: selectedModel || status.defaultChatModel,
      timestamp: new Date().toISOString(),
      error: null
    };

    const updatedHistory = [...(activeSession?.messages || []), userMsg];

    // Update session messages and auto-title on first message
    setSessions((prev) =>
      prev.map((s) => {
        if (s.id !== activeSession.id) return s;
        const isFirst = s.messages.length === 0;
        const shortTitle =
          subjToUse !== 'ALL'
            ? `${subjToUse}: ${questionText.slice(0, 32)}`
            : questionText.slice(0, 40);
        return {
          ...s,
          title: isFirst ? shortTitle : s.title,
          messages: [...updatedHistory, placeholderAiMsg]
        };
      })
    );

    setIsStreaming(true);
    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: updatedHistory.map((m) => ({
            role: m.role,
            content: m.content
          })),
          semester: semToUse,
          subjectCode: subjToUse,
          moduleNumber: modToUse,
          examMode,
          lmStudioBaseUrl: lmStudioUrl,
          model: selectedModel,
          useSemanticEmbeddings
        }),
        signal: controller.signal
      });

      if (!res.ok || !res.body) {
        throw new Error(`Server returned HTTP ${res.status}`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed.startsWith('data:')) continue;
          const payload = trimmed.slice(5).trim();
          if (payload === '[DONE]') continue;

          try {
            const event = JSON.parse(payload);
            setSessions((prev) =>
              prev.map((s) => {
                if (s.id !== activeSession.id) return s;
                return {
                  ...s,
                  messages: s.messages.map((m) => {
                    if (m.id !== assistantMsgId) return m;
                    if (event.type === 'sources') {
                      return {
                        ...m,
                        sources: event.sources || [],
                        model: event.model || m.model
                      };
                    }
                    if (event.type === 'reasoning') {
                      return {
                        ...m,
                        reasoning: (m.reasoning || '') + event.text
                      };
                    }
                    if (event.type === 'token') {
                      return {
                        ...m,
                        content: m.content + event.text
                      };
                    }
                    if (event.type === 'error') {
                      return {
                        ...m,
                        error: event.error
                      };
                    }
                    return m;
                  })
                };
              })
            );
          } catch {
            // ignore incomplete SSE chunks
          }
        }
      }
    } catch (err) {
      if (err.name !== 'AbortError') {
        setSessions((prev) =>
          prev.map((s) => {
            if (s.id !== activeSession.id) return s;
            return {
              ...s,
              messages: s.messages.map((m) =>
                m.id === assistantMsgId
                  ? { ...m, error: err.message || 'Failed to stream response' }
                  : m
              )
            };
          })
        );
      }
    } finally {
      setIsStreaming(false);
      abortControllerRef.current = null;
    }
  }

  // Handle PDF / TXT / MD file upload for offline RAG
  async function handleFileUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadError('');
    setUploadSuccess('');

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('semester', uploadSem);
      formData.append('subjectCode', uploadSubjCode);

      const allSubjs = syllabus?.semesters?.flatMap((s) => s.subjects) || [];
      const matchedSubj = allSubjs.find((s) => s.code === uploadSubjCode);
      formData.append('subjectTitle', matchedSubj?.title || 'VTU CSE Custom Note');

      const res = await fetch('/api/documents/upload', {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Upload failed');
      }
      setUploadSuccess(
        `Indexed "${data.document.filename}" into ${data.document.chunkCount} searchable offline RAG chunks!`
      );
      fetchDocuments();
    } catch (err) {
      setUploadError(err.message);
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  }

  // Handle pasting custom VTU notes or previous year question bank text
  async function handlePasteNoteSubmit(e) {
    e.preventDefault();
    if (!pasteNoteText.trim()) return;

    setIsUploading(true);
    setUploadError('');
    setUploadSuccess('');

    try {
      const allSubjs = syllabus?.semesters?.flatMap((s) => s.subjects) || [];
      const matchedSubj = allSubjs.find((s) => s.code === uploadSubjCode);

      const res = await fetch('/api/documents/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: pasteNoteTitle.trim() || `${uploadSubjCode}_Notes.txt`,
          rawText: pasteNoteText,
          semester: uploadSem,
          subjectCode: uploadSubjCode,
          subjectTitle: matchedSubj?.title || 'VTU CSE Custom Note'
        })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to save note');
      }
      setUploadSuccess(
        `Saved & indexed "${data.document.filename}" (${data.document.chunkCount} chunks) into your local RAG Vault!`
      );
      setPasteNoteTitle('');
      setPasteNoteText('');
      fetchDocuments();
    } catch (err) {
      setUploadError(err.message);
    } finally {
      setIsUploading(false);
    }
  }

  async function handleDeleteDoc(docId) {
    try {
      await fetch(`/api/documents/${docId}`, { method: 'DELETE' });
      fetchDocuments();
    } catch (err) {
      console.error('Failed to delete doc:', err);
    }
  }

  function copyToClipboard(text, msgId) {
    navigator.clipboard.writeText(text);
    setCopiedMsgId(msgId);
    setTimeout(() => setCopiedMsgId(null), 2000);
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-950 text-slate-100">
      {/* =====================================================================
          LEFT SIDEBAR: Privacy Shield, Navigation, VTU Subject Filter & History
      ====================================================================== */}
      <aside className="w-80 flex-shrink-0 border-r border-slate-800/80 bg-slate-900/70 flex flex-col justify-between">
        {/* Top Brand & Offline Guarantee Badge */}
        <div className="p-4 border-b border-slate-800/80">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-sky-500 to-blue-700 flex items-center justify-center shadow-lg shadow-sky-500/20">
                <GraduationCap className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="font-bold text-sm tracking-tight text-white flex items-center gap-1.5">
                  VTU CSE Vault AI
                  <span className="text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-500/30">
                    2022 Scheme
                  </span>
                </h1>
                <p className="text-[11px] text-slate-400">B.E. / B.Tech CSE • Sem 1 to 8</p>
              </div>
            </div>
            <button
              onClick={() => setShowSettingsModal(true)}
              title="Local LM Studio Settings"
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
            >
              <Settings className="h-4 w-4" />
            </button>
          </div>

          {/* 100% Offline Zero-Data-Share Shield */}
          <div className="mt-3 rounded-lg bg-emerald-950/50 border border-emerald-500/30 px-3 py-2 flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-400 flex-shrink-0" />
            <div className="text-[11px] leading-tight">
              <span className="font-semibold text-emerald-300 block">
                100% Offline • Zero Data Share
              </span>
              <span className="text-emerald-400/80">
                Bound to 127.0.0.1 • {ragStats.totalIndexedChunks} VTU chunks
              </span>
            </div>
          </div>

          {/* LM Studio Live Connection Status Pill */}
          <div className="mt-2 rounded-lg bg-slate-950/90 border border-slate-800 px-3 py-2 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 truncate">
              <span
                className={`h-2 w-2 rounded-full flex-shrink-0 ${
                  status.connected
                    ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]'
                    : 'bg-amber-400 animate-pulse'
                }`}
              />
              <div className="truncate">
                <div className="font-medium text-slate-200 truncate">
                  {status.connected ? 'LM Studio Connected' : 'LM Studio Offline'}
                </div>
                <div className="text-[10px] text-slate-400 truncate">
                  {selectedModel || status.defaultChatModel || 'localhost:1234/v1'}
                </div>
              </div>
            </div>
            <button
              onClick={() => fetchStatus(lmStudioUrl)}
              title="Refresh LM Studio Connection"
              className="p-1 text-slate-400 hover:text-sky-400 transition"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="px-3 pt-3 grid grid-cols-4 gap-1.5">
          <button
            onClick={() => setActiveTab('chat')}
            className={`flex flex-col items-center justify-center py-2 px-1 rounded-lg text-[11px] font-medium border transition ${
              activeTab === 'chat'
                ? 'bg-sky-500/15 border-sky-500/40 text-sky-300'
                : 'bg-slate-900/60 border-slate-800/80 text-slate-400 hover:text-slate-200'
            }`}
          >
            <MessageSquare className="h-4 w-4 mb-1" />
            AI Tutor
          </button>
          <button
            onClick={() => setActiveTab('syllabus')}
            className={`flex flex-col items-center justify-center py-2 px-1 rounded-lg text-[11px] font-medium border transition ${
              activeTab === 'syllabus'
                ? 'bg-sky-500/15 border-sky-500/40 text-sky-300'
                : 'bg-slate-900/60 border-slate-800/80 text-slate-400 hover:text-slate-200'
            }`}
          >
            <BookOpen className="h-4 w-4 mb-1" />
            Syllabus
          </button>
          <button
            onClick={() => setActiveTab('notes')}
            className={`flex flex-col items-center justify-center py-2 px-1 rounded-lg text-[11px] font-medium border transition ${
              activeTab === 'notes'
                ? 'bg-sky-500/15 border-sky-500/40 text-sky-300'
                : 'bg-slate-900/60 border-slate-800/80 text-slate-400 hover:text-slate-200'
            }`}
          >
            <PenToolIcon className="h-4 w-4 mb-1" />
            Note Studio
          </button>
          <button
            onClick={() => setActiveTab('vault')}
            className={`flex flex-col items-center justify-center py-2 px-1 rounded-lg text-[11px] font-medium border transition ${
              activeTab === 'vault'
                ? 'bg-sky-500/15 border-sky-500/40 text-sky-300'
                : 'bg-slate-900/60 border-slate-800/80 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Database className="h-4 w-4 mb-1" />
            PDF Vault
          </button>
        </div>

        {/* VTU Semester / Subject / Module Context Filter */}
        <div className="p-3 m-3 rounded-xl bg-slate-950/70 border border-slate-800/90 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-sky-400 flex items-center gap-1.5">
              <Layers className="h-3.5 w-3.5" />
              VTU Syllabus Scope
            </span>
            {(selectedSemester !== 'ALL' || selectedSubject !== 'ALL') && (
              <button
                onClick={() => {
                  setSelectedSemester('ALL');
                  setSelectedSubject('ALL');
                  setSelectedModule('ALL');
                }}
                className="text-[10px] text-slate-400 hover:text-sky-300 underline"
              >
                Reset All
              </button>
            )}
          </div>

          {/* Semester Selector */}
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Semester (1 to 8)</label>
            <select
              value={selectedSemester}
              onChange={(e) => handleSemesterChange(e.target.value)}
              className="w-full rounded-lg bg-slate-900 border border-slate-700/80 px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-sky-500"
            >
              <option value="ALL">All Semesters (Sem 1 – Sem 8)</option>
              {syllabus?.semesters?.map((sem) => (
                <option key={sem.semester} value={sem.semester}>
                  Semester {sem.semester} — {sem.subjects.length} Subjects
                </option>
              ))}
            </select>
          </div>

          {/* Subject Selector */}
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Subject (Course Code)</label>
            <select
              value={selectedSubject}
              onChange={(e) => handleSubjectChange(e.target.value)}
              className="w-full rounded-lg bg-slate-900 border border-slate-700/80 px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-sky-500"
            >
              <option value="ALL">All CSE Subjects (Auto-Detect)</option>
              {availableSubjects.map((subj) => (
                <option key={subj.code} value={subj.code}>
                  {subj.code} — {subj.title}
                </option>
              ))}
            </select>
          </div>

          {/* Module Selector (when a specific subject is selected) */}
          {activeSubjectObj && (
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Module Filter</label>
              <select
                value={selectedModule}
                onChange={(e) => setSelectedModule(e.target.value)}
                className="w-full rounded-lg bg-slate-900 border border-slate-700/80 px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-sky-500"
              >
                <option value="ALL">All 5 Modules</option>
                {activeSubjectObj.modules.map((m) => (
                  <option key={m.number} value={m.number}>
                    Module {m.number}: {m.title}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Local Chat Sessions List */}
        <div className="flex-1 overflow-y-auto px-3 space-y-1">
          <div className="flex items-center justify-between px-1 py-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Personal Study Chats
            </span>
            <button
              onClick={createNewSession}
              className="flex items-center gap-1 text-[11px] font-medium text-sky-400 hover:text-sky-300 bg-sky-500/10 hover:bg-sky-500/20 px-2 py-0.5 rounded-md border border-sky-500/30 transition"
            >
              <Plus className="h-3 w-3" />
              New Chat
            </button>
          </div>

          {sessions.map((sess) => (
            <div
              key={sess.id}
              onClick={() => {
                setActiveSessionId(sess.id);
                setActiveTab('chat');
              }}
              className={`group flex items-center justify-between px-2.5 py-2 rounded-lg text-xs cursor-pointer transition border ${
                sess.id === activeSession?.id
                  ? 'bg-slate-800/90 border-slate-700 text-white font-medium'
                  : 'border-transparent text-slate-400 hover:bg-slate-800/40 hover:text-slate-200'
              }`}
            >
              <div className="flex items-center gap-2 truncate">
                <MessageSquare className="h-3.5 w-3.5 text-sky-400 flex-shrink-0" />
                <span className="truncate">{sess.title}</span>
              </div>
              <button
                onClick={(e) => deleteSession(sess.id, e)}
                title="Delete local chat"
                className="opacity-0 group-hover:opacity-100 p-1 text-slate-500 hover:text-rose-400 transition"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>

        {/* Footer Info */}
        <div className="p-3 border-t border-slate-800/80 text-[11px] text-slate-500 flex items-center justify-between">
          <span>VTU Belagavi • B.E. CSE</span>
          <span className="text-emerald-400/90 font-medium">Local Storage Only</span>
        </div>
      </aside>

      {/* =====================================================================
          MAIN WORKSPACE AREA (Chat / Syllabus Explorer / Offline PDF Vault)
      ====================================================================== */}
      <main className="flex-1 flex flex-col h-full overflow-hidden bg-slate-950">
        {/* Top Header Bar */}
        <header className="h-14 border-b border-slate-800/80 bg-slate-900/40 px-6 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            {activeTab === 'chat' && (
              <>
                <span className="text-sm font-semibold text-white">
                  {activeSubjectObj
                    ? `${activeSubjectObj.code}: ${activeSubjectObj.title}`
                    : selectedSemester !== 'ALL'
                    ? `Semester ${selectedSemester} CSE Tutor`
                    : 'All Semesters (1–8) VTU CSE Tutor'}
                </span>
                {selectedModule !== 'ALL' && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-300 border border-sky-500/30">
                    Module {selectedModule}
                  </span>
                )}
              </>
            )}
            {activeTab === 'syllabus' && (
              <span className="text-sm font-semibold text-white flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-sky-400" />
                Official VTU B.E./B.Tech CSE Syllabus Explorer (2022 CBCS Scheme • Semesters 1 to 8)
              </span>
            )}
            {activeTab === 'vault' && (
              <span className="text-sm font-semibold text-white flex items-center gap-2">
                <Database className="h-4 w-4 text-sky-400" />
                Offline PDF Notes, Textbooks & Previous Year Question Paper (PYQ) RAG Vault
              </span>
            )}
            {activeTab === 'notes' && (
              <span className="text-sm font-semibold text-white flex items-center gap-2">
                <PenToolIcon className="h-4 w-4 text-sky-400" />
                Note Studio — Freeform Handwriting Canvas + Huion Note X10 Bluetooth Live Ink
              </span>
            )}
          </div>

          {/* Answer Format Selector Pills */}
          {activeTab === 'chat' && (
            <div className="flex items-center gap-1.5 bg-slate-900 p-1 rounded-xl border border-slate-800">
              {EXAM_MODES.map((m) => {
                const Icon = m.icon;
                const active = examMode === m.id;
                return (
                  <button
                    key={m.id}
                    onClick={() => setExamMode(m.id)}
                    title={m.desc}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition ${
                      active
                        ? 'bg-sky-600 text-white shadow-sm'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span className="hidden xl:inline">{m.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </header>

        {/* ===================================================================
            TAB 1: AI CHAT TUTOR VIEW
        ==================================================================== */}
        {activeTab === 'chat' && (
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Messages Scroll Area */}
            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
              {activeSession?.messages?.length === 0 ? (
                <div className="max-w-4xl mx-auto py-6">
                  {/* Hero Welcome Card */}
                  <div className="rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-sky-950/40 border border-slate-800 p-6 shadow-xl">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-medium mb-3">
                          <ShieldCheck className="h-3.5 w-3.5" />
                          100% Offline • Personal LM Studio Engine ({selectedModel || status.defaultChatModel})
                        </div>
                        <h2 className="text-xl font-bold text-white">
                          Ask any VTU B.E./B.Tech CSE Question (Semesters 1 to 8)
                        </h2>
                        <p className="text-sm text-slate-300 mt-1.5 leading-relaxed">
                          Pre-loaded with the official VTU 2022 Scheme syllabus across all 8 semesters (Mathematics, Physics, Chemistry, C, Python, Java, DDCO, OS, DSA, ADA, Microcontrollers, DBMS, DMS, SEPM, Computer Networks, TOC, AI, Cloud, Machine Learning, Compiler Design, Cryptography, Parallel Computing & Deep Learning).
                        </p>
                      </div>
                    </div>

                    {/* Active Subject Quick Topic Buttons if a subject is selected */}
                    {activeSubjectObj ? (
                      <div className="mt-5 pt-5 border-t border-slate-800/80">
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-xs font-semibold uppercase tracking-wider text-sky-400">
                            {activeSubjectObj.code} — {activeSubjectObj.title} Exam Questions
                          </span>
                          <button
                            onClick={() => {
                              setExpandedSubjectCode(activeSubjectObj.code);
                              setActiveTab('syllabus');
                            }}
                            className="text-xs text-sky-400 hover:underline flex items-center gap-1"
                          >
                            View all 5 Modules <ChevronRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                          {(activeSubjectObj.sampleQuestions || []).map((q, i) => (
                            <button
                              key={i}
                              onClick={() => sendQuestion(q)}
                              className="text-left p-3 rounded-xl bg-slate-950/80 hover:bg-slate-800/80 border border-slate-800 hover:border-sky-500/40 transition group"
                            >
                              <div className="text-xs font-semibold text-sky-400 mb-1 flex items-center justify-between">
                                <span>{activeSubjectObj.code} SEE Question</span>
                                <Send className="h-3 w-3 opacity-0 group-hover:opacity-100 transition text-sky-400" />
                              </div>
                              <p className="text-xs text-slate-200 line-clamp-2">{q}</p>
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : (
                      /* Default Starter Questions across Semesters */
                      <div className="mt-5 pt-5 border-t border-slate-800/80">
                        <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
                          Click a VTU CSE Question to Test Offline Exam Answer Mode:
                        </span>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                          {QUICK_STARTER_QUESTIONS.map((item, idx) => (
                            <button
                              key={idx}
                              onClick={() =>
                                sendQuestion(item.question, {
                                  semester: item.sem,
                                  subjectCode: item.code
                                })
                              }
                              className="text-left p-3 rounded-xl bg-slate-950/80 hover:bg-slate-800/90 border border-slate-800/90 hover:border-sky-500/40 transition group flex flex-col justify-between"
                            >
                              <div>
                                <div className="flex items-center justify-between gap-2 mb-1.5">
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-sky-500/15 text-sky-300 border border-sky-500/30">
                                    Sem {item.sem} • {item.code}
                                  </span>
                                  <Sparkles className="h-3.5 w-3.5 text-slate-500 group-hover:text-sky-400 transition" />
                                </div>
                                <p className="text-xs text-slate-200 leading-relaxed line-clamp-3">
                                  {item.question}
                                </p>
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="max-w-4xl mx-auto space-y-6">
                  {activeSession.messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${
                        msg.role === 'user' ? 'items-end' : 'items-start'
                      }`}
                    >
                      {/* Message Bubble */}
                      <div
                        className={`max-w-3xl w-full rounded-2xl p-4 border ${
                          msg.role === 'user'
                            ? 'bg-sky-600/20 border-sky-500/40 text-slate-100 ml-auto'
                            : 'bg-slate-900/90 border-slate-800 text-slate-100'
                        }`}
                      >
                        {/* Header Bar of Message */}
                        <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-slate-800/80 text-xs">
                          <div className="flex items-center gap-2">
                            {msg.role === 'user' ? (
                              <span className="font-semibold text-sky-300">You (VTU Student)</span>
                            ) : (
                              <span className="font-semibold text-emerald-300 flex items-center gap-1.5">
                                <GraduationCap className="h-4 w-4 text-sky-400" />
                                VTU CSE Vault AI
                                {msg.model && (
                                  <span className="text-[10px] font-normal px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                                    {msg.model}
                                  </span>
                                )}
                              </span>
                            )}
                            {msg.meta?.subjectCode && msg.meta.subjectCode !== 'ALL' && (
                              <span className="text-[10px] px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-500/30">
                                {msg.meta.subjectCode}
                              </span>
                            )}
                          </div>

                          {msg.content && (
                            <button
                              onClick={() => copyToClipboard(msg.content, msg.id)}
                              className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-white transition"
                            >
                              {copiedMsgId === msg.id ? (
                                <>
                                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                                  <span className="text-emerald-400">Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3.5 w-3.5" />
                                  <span>Copy</span>
                                </>
                              )}
                            </button>
                          )}
                        </div>

                        {/* Retrieved Offline VTU Syllabus & Notes Citations */}
                        {msg.role === 'assistant' && msg.sources && msg.sources.length > 0 && (
                          <details className="mb-3 rounded-xl bg-slate-950/80 border border-slate-800/90 px-3 py-2 text-xs">
                            <summary className="cursor-pointer font-medium text-sky-300 flex items-center justify-between">
                              <span>
                                Matched {msg.sources.length} Official VTU Syllabus & Offline RAG Sources
                              </span>
                              <span className="text-[10px] text-slate-400">Click to inspect</span>
                            </summary>
                            <div className="mt-2.5 space-y-2 border-t border-slate-800 pt-2">
                              {msg.sources.map((src, idx) => (
                                <div
                                  key={src.id || idx}
                                  className="p-2 rounded-lg bg-slate-900/90 border border-slate-800/70"
                                >
                                  <div className="flex items-center justify-between text-[11px] font-semibold text-sky-400">
                                    <span>
                                      [{idx + 1}] {src.sourceName}
                                      {src.moduleNumber ? ` • Module ${src.moduleNumber}` : ''}
                                    </span>
                                    <span className="text-[10px] text-slate-400">
                                      Sem {src.semester || 'CSE'} • Score: {src.score}
                                    </span>
                                  </div>
                                  <p className="text-[11px] text-slate-300 mt-1 line-clamp-3 whitespace-pre-line">
                                    {src.text}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </details>
                        )}

                        {/* Optional Reasoning / Chain-of-Thought Collapsible (for gpt-oss-20b / reasoning models) */}
                        {msg.role === 'assistant' && msg.reasoning && (
                          <details className="mb-3 rounded-xl bg-slate-950/60 border border-slate-800/80 px-3 py-2 text-xs">
                            <summary className="cursor-pointer text-slate-400 hover:text-slate-200 font-medium">
                              Model Reasoning Process (Local Chain-of-Thought)
                            </summary>
                            <pre className="mt-2 text-[11px] text-slate-400 whitespace-pre-wrap font-mono leading-relaxed">
                              {msg.reasoning}
                            </pre>
                          </details>
                        )}

                        {/* Main Message Body */}
                        {msg.role === 'user' ? (
                          <div className="text-sm whitespace-pre-wrap leading-relaxed">
                            {msg.content}
                          </div>
                        ) : (
                          <>
                            {msg.content ? (
                              <div
                                className="vtu-markdown text-sm"
                                dangerouslySetInnerHTML={{
                                  __html: marked.parse(msg.content)
                                }}
                              />
                            ) : !msg.error ? (
                              <div className="flex items-center gap-2 text-xs text-sky-400 py-2">
                                <RefreshCw className="h-4 w-4 animate-spin" />
                                <span>
                                  Generating offline VTU answer from local LM Studio ({msg.model})...
                                </span>
                              </div>
                            ) : null}

                            {msg.error && (
                              <div className="mt-2 p-3 rounded-xl bg-rose-950/60 border border-rose-500/40 text-xs text-rose-200 flex items-start gap-2">
                                <AlertCircle className="h-4 w-4 text-rose-400 flex-shrink-0 mt-0.5" />
                                <div>
                                  <div className="font-semibold">Local Inference Error</div>
                                  <p className="mt-0.5">{msg.error}</p>
                                </div>
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>
              )}
            </div>

            {/* Bottom Prompt Input Box */}
            <div className="p-4 border-t border-slate-800/80 bg-slate-900/60">
              <div className="max-w-4xl mx-auto">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    sendQuestion();
                  }}
                  className="relative flex items-end gap-2 rounded-2xl bg-slate-950 border border-slate-700/80 focus-within:border-sky-500 p-2 shadow-lg"
                >
                  <textarea
                    rows={2}
                    value={inputPrompt}
                    onChange={(e) => setInputPrompt(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        sendQuestion();
                      }
                    }}
                    placeholder={
                      activeSubjectObj
                        ? `Ask any VTU question on ${activeSubjectObj.code} (${activeSubjectObj.title})... (Press Enter to send, Shift+Enter for new line)`
                        : 'Ask any VTU B.E./B.Tech CSE question across Semesters 1 to 8... (e.g., "Explain Banker\'s Algorithm", "Derive Backpropagation", "Write C program for Binary Search Tree")'
                    }
                    className="flex-1 bg-transparent px-3 py-1.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none resize-none"
                  />

                  {isStreaming ? (
                    <button
                      type="button"
                      onClick={stopStreaming}
                      className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold transition flex-shrink-0"
                    >
                      <Square className="h-3.5 w-3.5 fill-current" />
                      Stop
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={!inputPrompt.trim()}
                      className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-40 disabled:hover:bg-sky-600 text-white text-xs font-semibold transition flex-shrink-0"
                    >
                      <Send className="h-3.5 w-3.5" />
                      Ask VTU AI
                    </button>
                  )}
                </form>

                <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400 px-1">
                  <div className="flex items-center gap-3">
                    <span>
                      Mode: <strong className="text-sky-300">{EXAM_MODES.find((m) => m.id === examMode)?.label}</strong>
                    </span>
                    <span>•</span>
                    <span>
                      Scope:{' '}
                      <strong className="text-slate-200">
                        {activeSubjectObj
                          ? `${activeSubjectObj.code}${
                              selectedModule !== 'ALL' ? ` (Module ${selectedModule})` : ''
                            }`
                          : selectedSemester !== 'ALL'
                          ? `Semester ${selectedSemester}`
                          : 'All 8 Semesters'}
                      </strong>
                    </span>
                  </div>
                  <span className="text-emerald-400/90">
                    100% Local Inference via {lmStudioUrl}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ===================================================================
            TAB 2: BUILT-IN OFFICIAL VTU CSE SYLLABUS EXPLORER (SEM 1 TO 8)
        ==================================================================== */}
        {activeTab === 'syllabus' && (
          <div className="flex-1 overflow-y-auto p-6">
            <div className="max-w-5xl mx-auto space-y-6">
              {/* Search & Semester Quick Pills */}
              <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-slate-900/80 border border-slate-800 p-4 rounded-2xl">
                <div className="relative flex-1">
                  <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={syllabusSearch}
                    onChange={(e) => setSyllabusSearch(e.target.value)}
                    placeholder="Search any VTU CSE course code (e.g. BCS303, BCS401, BCS602) or topic (e.g. Deadlock, K-Map, Backpropagation, RSA)..."
                    className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-500"
                  />
                </div>
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
                  <button
                    onClick={() => handleSemesterChange('ALL')}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition ${
                      selectedSemester === 'ALL'
                        ? 'bg-sky-600 text-white'
                        : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                    }`}
                  >
                    All Sems
                  </button>
                  {syllabus?.semesters?.map((sem) => (
                    <button
                      key={sem.semester}
                      onClick={() => handleSemesterChange(String(sem.semester))}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition ${
                        Number(selectedSemester) === sem.semester
                          ? 'bg-sky-600 text-white'
                          : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                      }`}
                    >
                      Sem {sem.semester}
                    </button>
                  ))}
                </div>
              </div>

              {/* Semesters & Subjects Accordion */}
              {syllabus?.semesters
                ?.filter(
                  (sem) =>
                    selectedSemester === 'ALL' || Number(selectedSemester) === sem.semester
                )
                .map((sem) => {
                  const filteredSubjects = sem.subjects.filter((subj) => {
                    if (!syllabusSearch.trim()) return true;
                    const q = syllabusSearch.toLowerCase();
                    const inHeader =
                      subj.code.toLowerCase().includes(q) ||
                      subj.title.toLowerCase().includes(q);
                    const inModules = subj.modules.some(
                      (m) =>
                        m.title.toLowerCase().includes(q) ||
                        m.topics.some((t) => t.toLowerCase().includes(q))
                    );
                    return inHeader || inModules;
                  });

                  if (filteredSubjects.length === 0) return null;

                  return (
                    <div
                      key={sem.semester}
                      className="rounded-2xl bg-slate-900/50 border border-slate-800/90 overflow-hidden"
                    >
                      <div className="px-5 py-3.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
                        <div>
                          <h3 className="text-sm font-bold text-white">{sem.title}</h3>
                          <p className="text-xs text-slate-400">
                            VTU 2022 CBCS Scheme • {sem.subjects.length} Core & Elective Courses
                          </p>
                        </div>
                        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-sky-500/10 text-sky-300 border border-sky-500/20">
                          {sem.credits} Credits
                        </span>
                      </div>

                      <div className="divide-y divide-slate-800/70">
                        {filteredSubjects.map((subj) => {
                          const isExpanded =
                            expandedSubjectCode === subj.code || syllabusSearch.trim().length > 0;
                          return (
                            <div key={subj.code} className="p-4">
                              <div
                                onClick={() =>
                                  setExpandedSubjectCode(isExpanded ? '' : subj.code)
                                }
                                className="flex items-center justify-between cursor-pointer group"
                              >
                                <div className="flex items-center gap-3">
                                  <span className="px-2.5 py-1 rounded-lg bg-sky-500/15 border border-sky-500/30 text-sky-300 font-mono text-xs font-bold">
                                    {subj.code}
                                  </span>
                                  <div>
                                    <h4 className="text-sm font-semibold text-white group-hover:text-sky-300 transition">
                                      {subj.title}
                                    </h4>
                                    <p className="text-xs text-slate-400">
                                      {subj.category} • {subj.credits} Credits • CIE: {subj.cieMarks} | SEE: {subj.seeMarks}
                                    </p>
                                  </div>
                                </div>

                                <div className="flex items-center gap-2">
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setSelectedSemester(String(sem.semester));
                                      setSelectedSubject(subj.code);
                                      setSelectedModule('ALL');
                                      setActiveTab('chat');
                                    }}
                                    className="px-3 py-1.5 rounded-lg bg-sky-600/20 hover:bg-sky-600 text-sky-300 hover:text-white border border-sky-500/30 text-xs font-medium transition"
                                  >
                                    Study {subj.code} in Chat
                                  </button>
                                  {isExpanded ? (
                                    <ChevronDown className="h-4 w-4 text-slate-400" />
                                  ) : (
                                    <ChevronRight className="h-4 w-4 text-slate-400" />
                                  )}
                                </div>
                              </div>

                              {/* Expanded 5 Modules + Clickable Topic Study Triggers */}
                              {isExpanded && (
                                <div className="mt-4 space-y-3 pl-2 border-l-2 border-sky-500/30">
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    {subj.modules.map((mod) => (
                                      <div
                                        key={mod.number}
                                        className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800/90 flex flex-col justify-between"
                                      >
                                        <div>
                                          <div className="flex items-center justify-between gap-2 mb-2">
                                            <span className="text-xs font-bold text-sky-400">
                                              Module {mod.number}: {mod.title}
                                            </span>
                                            <button
                                              onClick={() =>
                                                sendQuestion(
                                                  `Provide complete VTU exam notes and key questions for ${subj.code} (${subj.title}) - Module ${mod.number}: ${mod.title}. Cover: ${mod.topics.join(', ')}.`,
                                                  {
                                                    semester: sem.semester,
                                                    subjectCode: subj.code,
                                                    moduleNumber: mod.number
                                                  }
                                                )
                                              }
                                              className="text-[11px] px-2 py-0.5 rounded bg-sky-500/15 hover:bg-sky-500 text-sky-300 hover:text-white transition flex-shrink-0"
                                            >
                                              Explain Module {mod.number}
                                            </button>
                                          </div>

                                          <ul className="space-y-1.5 text-xs text-slate-300">
                                            {mod.topics.map((topic, tIdx) => (
                                              <li
                                                key={tIdx}
                                                className="flex items-start justify-between gap-2 group/topic"
                                              >
                                                <span className="leading-relaxed">• {topic}</span>
                                                <button
                                                  onClick={() =>
                                                    sendQuestion(
                                                      `Explain "${topic}" from VTU ${subj.code} (${subj.title}, Module ${mod.number}) as a structured VTU 10-mark exam answer with diagrams/examples.`,
                                                      {
                                                        semester: sem.semester,
                                                        subjectCode: subj.code,
                                                        moduleNumber: mod.number
                                                      }
                                                    )
                                                  }
                                                  className="opacity-0 group-hover/topic:opacity-100 text-[10px] px-1.5 py-0.5 rounded bg-slate-800 hover:bg-sky-600 text-sky-300 hover:text-white transition flex-shrink-0"
                                                >
                                                  Ask AI
                                                </button>
                                              </li>
                                            ))}
                                          </ul>
                                        </div>
                                      </div>
                                    ))}
                                  </div>

                                  {/* Sample SEE Exam Questions for this Subject */}
                                  {subj.sampleQuestions?.length > 0 && (
                                    <div className="p-3 rounded-xl bg-sky-950/20 border border-sky-500/20">
                                      <span className="block text-[11px] font-semibold uppercase tracking-wider text-sky-400 mb-2">
                                        Model VTU SEE Questions for {subj.code} (Click to Solve):
                                      </span>
                                      <div className="space-y-1.5">
                                        {subj.sampleQuestions.map((sq, sqIdx) => (
                                          <button
                                            key={sqIdx}
                                            onClick={() =>
                                              sendQuestion(sq, {
                                                semester: sem.semester,
                                                subjectCode: subj.code
                                              })
                                            }
                                            className="w-full text-left text-xs text-slate-200 hover:text-sky-300 py-1 px-2 rounded hover:bg-slate-900/80 transition flex items-center justify-between"
                                          >
                                            <span>
                                              Q{sqIdx + 1}. {sq}
                                            </span>
                                            <span className="text-[10px] text-sky-400 font-medium ml-2 flex-shrink-0">
                                              Solve →
                                            </span>
                                          </button>
                                        ))}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        )}

        {/* ===================================================================
            TAB 3: OFFLINE PDF NOTES & PREVIOUS YEAR QUESTION PAPER RAG VAULT
        ==================================================================== */}
        {activeTab === 'vault' && (
          <div className="flex-1 overflow-y-auto p-6">
            <div className="max-w-5xl mx-auto space-y-6">
              {/* Top Stats Banner */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
                  <div className="text-xs text-slate-400">Total Indexed Offline Chunks</div>
                  <div className="text-2xl font-bold text-white mt-1">
                    {ragStats.totalIndexedChunks}
                  </div>
                  <div className="text-[11px] text-emerald-400 mt-1">
                    Official VTU Syllabus + Built-in Notes + Your Uploads
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
                  <div className="text-xs text-slate-400">Your Uploaded PDFs / Notes</div>
                  <div className="text-2xl font-bold text-sky-400 mt-1">
                    {customDocs.length} Documents
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">
                    Stored in ./data/custom_documents.json
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
                  <div className="text-xs text-slate-400">Local Hybrid RAG Engine</div>
                  <div className="text-sm font-bold text-emerald-300 mt-1.5">
                    BM25 + {status.defaultEmbeddingModel || 'Local Embeddings'}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">
                    Zero cloud vector DB • 100% On-Device
                  </div>
                </div>
              </div>

              {/* Alerts */}
              {uploadError && (
                <div className="p-3.5 rounded-xl bg-rose-950/60 border border-rose-500/40 text-xs text-rose-200 flex items-center justify-between">
                  <span>{uploadError}</span>
                  <button onClick={() => setUploadError('')}>
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}
              {uploadSuccess && (
                <div className="p-3.5 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-xs text-emerald-200 flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    {uploadSuccess}
                  </span>
                  <button onClick={() => setUploadSuccess('')}>
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}

              {/* Upload PDF or Paste Notes Section */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Upload File Card */}
                <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4">
                  <div className="flex items-center gap-2.5">
                    <Upload className="h-5 w-5 text-sky-400" />
                    <div>
                      <h3 className="text-sm font-bold text-white">
                        Upload VTU PDF Notes, Textbooks or Question Papers
                      </h3>
                      <p className="text-xs text-slate-400">
                        Parsed 100% locally on your Mac. Supports .pdf, .txt, and .md files.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">
                        Tag Semester
                      </label>
                      <select
                        value={uploadSem}
                        onChange={(e) => setUploadSem(e.target.value)}
                        className="w-full rounded-lg bg-slate-950 border border-slate-800 px-2.5 py-1.5 text-xs text-slate-100"
                      >
                        {syllabus?.semesters?.map((s) => (
                          <option key={s.semester} value={s.semester}>
                            Semester {s.semester}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">
                        Tag Subject Code
                      </label>
                      <select
                        value={uploadSubjCode}
                        onChange={(e) => setUploadSubjCode(e.target.value)}
                        className="w-full rounded-lg bg-slate-950 border border-slate-800 px-2.5 py-1.5 text-xs text-slate-100"
                      >
                        <option value="ALL">General / Multiple Subjects</option>
                        {syllabus?.semesters
                          ?.flatMap((s) => s.subjects)
                          .map((subj) => (
                            <option key={subj.code} value={subj.code}>
                              {subj.code} — {subj.title}
                            </option>
                          ))}
                      </select>
                    </div>
                  </div>

                  <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-700 hover:border-sky-500/60 rounded-xl p-6 cursor-pointer bg-slate-950/50 hover:bg-slate-950 transition">
                    <FileText className="h-8 w-8 text-sky-400 mb-2" />
                    <span className="text-xs font-semibold text-slate-200">
                      {isUploading ? 'Indexing document locally...' : 'Click to select PDF, TXT, or Markdown file'}
                    </span>
                    <span className="text-[11px] text-slate-500 mt-1">
                      Automatic chunking + local BM25 & embedding indexing
                    </span>
                    <input
                      type="file"
                      accept=".pdf,.txt,.md"
                      onChange={handleFileUpload}
                      disabled={isUploading}
                      className="hidden"
                    />
                  </label>
                </div>

                {/* Direct Paste Notes / PYQ Bank Card */}
                <form
                  onSubmit={handlePasteNoteSubmit}
                  className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-center gap-2.5">
                      <FileText className="h-5 w-5 text-emerald-400" />
                      <div>
                        <h3 className="text-sm font-bold text-white">
                          Quick-Paste VTU Lecture Notes or Question Bank
                        </h3>
                        <p className="text-xs text-slate-400">
                          Paste module summaries, formulas, or previous year questions directly.
                        </p>
                      </div>
                    </div>

                    <input
                      type="text"
                      value={pasteNoteTitle}
                      onChange={(e) => setPasteNoteTitle(e.target.value)}
                      placeholder="Document Title (e.g. BCS303_Module3_Deadlocks_Notes.txt)"
                      className="w-full rounded-lg bg-slate-950 border border-slate-800 px-3 py-1.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-500"
                    />

                    <textarea
                      rows={5}
                      value={pasteNoteText}
                      onChange={(e) => setPasteNoteText(e.target.value)}
                      placeholder="Paste VTU notes, textbook excerpts, or question paper text here..."
                      className="w-full rounded-lg bg-slate-950 border border-slate-800 p-3 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-500 resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isUploading || !pasteNoteText.trim()}
                    className="w-full py-2 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-40 text-white text-xs font-semibold transition"
                  >
                    {isUploading ? 'Indexing...' : 'Save & Index into Local RAG Vault'}
                  </button>
                </form>
              </div>

              {/* List of Indexed User Documents */}
              <div className="rounded-2xl bg-slate-900/60 border border-slate-800 overflow-hidden">
                <div className="px-5 py-3.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
                  <h3 className="text-sm font-bold text-white">
                    Your Indexed Personal Documents ({customDocs.length})
                  </h3>
                  <span className="text-xs text-slate-400">
                    Automatically cited during AI answers
                  </span>
                </div>

                {customDocs.length === 0 ? (
                  <div className="p-8 text-center text-xs text-slate-400">
                    No custom PDFs or notes uploaded yet. The chatbot is currently using the built-in official VTU 2022 Scheme CSE syllabus (Semesters 1–8) and built-in VTU study guides. Upload any PDF or paste notes above to expand your personal vault!
                  </div>
                ) : (
                  <div className="divide-y divide-slate-800">
                    {customDocs.map((doc) => (
                      <div
                        key={doc.id}
                        className="px-5 py-3.5 flex items-center justify-between hover:bg-slate-900/40"
                      >
                        <div className="flex items-center gap-3">
                          <FileText className="h-5 w-5 text-sky-400" />
                          <div>
                            <div className="text-xs font-semibold text-white">
                              {doc.filename}
                            </div>
                            <div className="text-[11px] text-slate-400">
                              Sem {doc.semester || 'All'} • {doc.subjectCode} ({doc.subjectTitle}) •{' '}
                              {doc.chunkCount} chunks ({Math.round(doc.charCount / 1024)} KB)
                            </div>
                          </div>
                        </div>

                        <button
                          onClick={() => handleDeleteDoc(doc.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-400 transition"
                          title="Remove from local index"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
        {/* ===================================================================
            TAB 4: FREEFORM NOTE STUDIO + HUION NOTE X10 BLUETOOTH LIVE INK
        ==================================================================== */}
        {activeTab === 'notes' && (
          <NoteStudio
            onAskAi={(text) => {
              sendQuestion(text);
            }}
          />
        )}
      </main>

      {/* =====================================================================
          LOCAL LM STUDIO SETTINGS MODAL
      ====================================================================== */}
      {showSettingsModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl bg-slate-900 border border-slate-700 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Cpu className="h-5 w-5 text-sky-400" />
                <h3 className="text-base font-bold text-white">
                  Local LM Studio / llama.cpp Runtime Settings
                </h3>
              </div>
              <button
                onClick={() => setShowSettingsModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-medium mb-1">
                  Local OpenAI-Compatible Base URL
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={lmStudioUrl}
                    onChange={(e) => setLmStudioUrl(e.target.value)}
                    placeholder="http://localhost:1234/v1"
                    className="flex-1 rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-slate-100 focus:outline-none focus:border-sky-500"
                  />
                  <button
                    onClick={() => fetchStatus(lmStudioUrl)}
                    className="px-3 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-semibold"
                  >
                    Test & Detect
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">
                  Active Local Chat LLM Model
                </label>
                {status.chatModels?.length > 0 ? (
                  <select
                    value={selectedModel}
                    onChange={(e) => setSelectedModel(e.target.value)}
                    className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-slate-100"
                  >
                    {status.chatModels.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    value={selectedModel}
                    onChange={(e) => setSelectedModel(e.target.value)}
                    placeholder="openai/gpt-oss-20b"
                    className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-slate-100"
                  />
                )}
              </div>

              <div className="flex items-center justify-between pt-2">
                <div>
                  <div className="font-medium text-slate-200">
                    Use Local Embedding Model for Semantic RAG Reranking
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Detected: {status.defaultEmbeddingModel || 'BM25 Lexical Only'}
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={useSemanticEmbeddings}
                  onChange={(e) => setUseSemanticEmbeddings(e.target.checked)}
                  className="h-4 w-4 accent-sky-500"
                />
              </div>

              <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-[11px] text-emerald-300 space-y-1">
                <div className="font-semibold">Zero Telemetry & Offline Guarantee</div>
                <p className="text-emerald-400/80">
                  All chat requests, syllabus lookups, and PDF embeddings strictly stay between your browser (`127.0.0.1:5173`), the local Express server (`127.0.0.1:3456`), and your local LM Studio instance (`localhost:1234`). No external API requests or analytics exist anywhere in the codebase.
                </p>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setShowSettingsModal(false)}
                className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
