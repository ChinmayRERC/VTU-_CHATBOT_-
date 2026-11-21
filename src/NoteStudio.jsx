import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  commitStroke,
  undoStroke,
  redoStroke,
  appendStrokePoint,
  parseStoredStrokes,
  configureCanvas,
  renderStrokeHistory,
  drawStroke,
  normalizedPressure,
  HUION_MAX_PRESSURE
} from './noteCanvas.js';
import {
  Bluetooth,
  BluetoothConnected,
  BluetoothOff,
  PenTool,
  Highlighter,
  Eraser,
  Undo2,
  Redo2,
  Trash2,
  Download,
  ScanLine,
  Battery,
  Radio,
  Sparkles,
  Grid3x3,
  Square,
  ZoomIn,
  ZoomOut,
  RefreshCw,
  Play,
  Send,
  FileText
} from 'lucide-react';

const PAPER_PATTERNS = ['blank', 'ruled', 'grid', 'dots', 'cornell'];

const PEN_TYPES = [
  { id: 'fountain', label: 'Fountain Pen', width: 2.0, opacity: 1.0, color: '#0f172a' },
  { id: 'ballpoint', label: 'Ball-point Pen', width: 1.4, opacity: 1.0, color: '#1e40af' },
  { id: 'highlighter', label: 'Highlighter Pen', width: 16.0, opacity: 0.35, color: '#facc15' },
  { id: 'dashed', label: 'Dashed Line', width: 2.4, opacity: 1.0, color: '#0ea5e9' }
];

const PEN_STYLE_MAP = Object.fromEntries(PEN_TYPES.map((p) => [p.id, p]));
const LOCAL_STORAGE_KEY = 'vtu_note_studio_strokes_v2';

export function readStoredNoteStrokes() {
  if (typeof localStorage === 'undefined') return [];
  return parseStoredStrokes(localStorage.getItem(LOCAL_STORAGE_KEY));
}

export default function NoteStudio({ onAskAi }) {
  // Canvas refs
  const containerRef = useRef(null);
  const bgCanvasRef = useRef(null);
  const drawCanvasRef = useRef(null);
  const tempCanvasRef = useRef(null);

  // Drawing state
  const [penType, setPenType] = useState('fountain');
  const [penColor, setPenColor] = useState('#0f172a');
  const [penWidth, setPenWidth] = useState(2.0);
  const [penSpeed, setPenSpeed] = useState(5); // 1-10: pointer/mouse cursor movement sensitivity (gain) while writing
  const [tool, setTool] = useState('pen'); // 'pen' | 'eraser'
  const [paperPattern, setPaperPattern] = useState('ruled');
  const [paperColor, setPaperColor] = useState('#fdfcf7');

  // Zoom & pan (Freeform-style)
  const [zoom, setZoom] = useState(1.0);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const isPanningRef = useRef(false);
  const panStartRef = useRef({ x: 0, y: 0 });

  // Stroke history is the source of truth, not pixels. Completed strokes survive releases, tabs and resizes.
  const [strokes, setStrokes] = useState(readStoredNoteStrokes);
  const [redoStack, setRedoStack] = useState([]);
  const strokesRef = useRef(strokes);
  const currentStrokeRef = useRef(null);
  const isDrawingRef = useRef(false);
  const canvasSizeRef = useRef({ width: 1, height: 1 });

  const applyStrokes = useCallback((next) => {
    const value = typeof next === 'function' ? next(strokesRef.current) : next;
    strokesRef.current = value;
    setStrokes(value);
  }, []);

  useEffect(() => {
    strokesRef.current = strokes;
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(strokes));
    } catch {
      // Drawing still works when storage is full or disabled.
    }
  }, [strokes]);

  // Huion BLE state
  const [huion, setHuion] = useState({
    available: false,
    running: false,
    bleState: 'unknown',
    scanning: false,
    connected: false,
    gattReady: false,
    channelVerified: false,
    syncReady: false,
    inkLive: false,
    connectionPhase: 'disconnected',
    connectionDetail: 'No connected Huion notebook',
    notificationsEnabled: [],
    writeChannel: null,
    experimentalInkDecoder: false,
    deviceName: null,
    battery: null,
    devices: [],
    characteristics: [],
    lastError: null,
    packetCount: 0,
    strokePointCount: 0
  });
  const [bridgeLog, setBridgeLog] = useState([]);
  const esRef = useRef(null);
  const lastPointRef = useRef(null);
  const huionStrokeRef = useRef(null);
  const huionFinishTimerRef = useRef(null);
  const [maxX, setMaxX] = useState(16800);
  const [maxY, setMaxY] = useState(11500);
  const [maxPressure, setMaxPressure] = useState(HUION_MAX_PRESSURE);

  const inkSettingsRef = useRef(null);
  inkSettingsRef.current = { maxX, maxY, maxPressure, penColor, penWidth, penType, penSpeed };

  const finishHuionStroke = useCallback(() => {
    if (huionFinishTimerRef.current) clearTimeout(huionFinishTimerRef.current);
    huionFinishTimerRef.current = null;
    const active = huionStrokeRef.current;
    if (active?.points?.length) {
      applyStrokes((previous) => commitStroke(previous, active));
      setRedoStack([]);
    }
    huionStrokeRef.current = null;
    lastPointRef.current = null;
  }, [applyStrokes]);

  const log = useCallback((msg) => {
    setBridgeLog((prev) => [`${new Date().toLocaleTimeString()} ${msg}`, ...prev].slice(0, 40));
  }, []);

  // Initialize SSE subscription to backend Huion bridge
  useEffect(() => {
    fetch('/api/huion/status')
      .then((r) => r.json())
      .then((s) => setHuion(s))
      .catch(() => {});

    const es = new EventSource('/api/huion/stream');
    esRef.current = es;
    es.onmessage = (e) => {
      try {
        const evt = JSON.parse(e.data);
        if (evt.event === 'snapshot') {
          setHuion(evt);
          return;
        }
        if (evt.event === 'ble-state') {
          setHuion((h) => ({ ...h, bleState: evt.state }));
          log(`Bluetooth: ${evt.state}`);
        } else if (evt.event === 'scan-start') {
          setHuion((h) => ({ ...h, scanning: true }));
          log('Scanning for Huion Note X10...');
        } else if (evt.event === 'scan-stop') {
          setHuion((h) => ({ ...h, scanning: false }));
        } else if (evt.event === 'device-found') {
          setHuion((h) => {
            const exists = h.devices.find((d) => d.id === evt.id);
            const devices = exists
              ? h.devices.map((d) => (d.id === evt.id ? evt : d))
              : [...h.devices, evt];
            return { ...h, devices };
          });
          if (evt.isHuion) log(`Found Huion device: ${evt.name} (RSSI ${evt.rssi})`);
        } else if (evt.event === 'link-connected') {
          setHuion((h) => ({ ...h, connected: true, deviceName: evt.name, inkLive: false }));
          log(`BLE link established for ${evt.name}. Waiting for GATT and Huion handshake.`);
        } else if (evt.event === 'connection-state') {
          setHuion((h) => ({
            ...h,
            connectionPhase: evt.phase,
            connectionDetail: evt.detail || h.connectionDetail,
            connected: evt.phase === 'disconnected' ? false : h.connected,
            syncReady: evt.phase === 'channel-verified'
          }));
        } else if (evt.event === 'gatt-ready') {
          setHuion((h) => ({ ...h, gattReady: true, writeChannel: evt.writeChannel }));
          log(`GATT ready: ${evt.count} characteristics; command channel: ${evt.writeChannel || 'unknown'}`);
        } else if (evt.event === 'handshake-response') {
          setHuion((h) => ({ ...h, channelVerified: true, syncReady: true }));
          log('Huion acknowledged the CD81 app-level handshake');
        } else if (evt.event === 'sync-timeout') {
          setHuion((h) => ({ ...h, lastError: evt.error, syncReady: false, channelVerified: false }));
          log(evt.error);
        } else if (evt.event === 'disconnected') {
          setHuion((h) => ({ ...h, connected: false, gattReady: false, syncReady: false, inkLive: false }));
          log('Huion Note disconnected');
          finishHuionStroke();
        } else if (evt.event === 'notify-state') {
          log(`${evt.enabled ? 'Notifications enabled' : 'Notifications disabled'}: ${evt.uuid}`);
        } else if (evt.event === 'ink-candidate') {
          log(`Raw ink candidate captured (${evt.bytes} bytes). Decoder not assumed.`);
        } else if (evt.event === 'experimental-ink') {
          setHuion((h) => ({ ...h, experimentalInkDecoder: true }));
          log('Experimental short-frame decoder enabled (not yet protocol verified)');
        } else if (evt.event === 'bridge-started') {
          setHuion((h) => ({ ...h, running: true }));
          log('Native BLE bridge started');
        } else if (evt.event === 'bridge-stopped' || evt.event === 'bridge-exit') {
          setHuion((h) => ({ ...h, running: false, connected: false, syncReady: false, inkLive: false }));
        }
        if (evt.event === 'battery') {
          setHuion((h) => ({ ...h, battery: evt.percent }));
        } else if (evt.event === 'raw-packet') {
          setHuion((h) => ({ ...h, packetCount: h.packetCount + 1 }));
        } else if (evt.event === 'stroke-point') {
          setHuion((h) => ({ ...h, strokePointCount: h.strokePointCount + 1, inkLive: true }));
          handleHuionStrokePoint(evt);
        } else if (evt.event === 'connect-error' || evt.event === 'write-error' || evt.event === 'bridge-error') {
          setHuion((h) => ({ ...h, lastError: evt.error }));
          log(`Error: ${evt.error}`);
        }
      } catch {
        // ignore malformed event
      }
    };
    return () => {
      es.close();
    };
  }, [log, finishHuionStroke]);

  // Decode coordinates in the latest calibration; commit when released or after packet inactivity.
  const handleHuionStrokePoint = (pt) => {
    const settings = inkSettingsRef.current;
    if (!settings || !drawCanvasRef.current) return;
    const { width, height } = canvasSizeRef.current;
    const x = Math.max(0, Math.min(1, pt.x / Math.max(1, settings.maxX))) * width;
    const y = Math.max(0, Math.min(1, pt.y / Math.max(1, settings.maxY))) * height;
    const ctx = drawCanvasRef.current.getContext('2d');

    if (Number(pt.pressure) === 0) {
      finishHuionStroke();
      return;
    }

    if (!huionStrokeRef.current) {
      huionStrokeRef.current = {
        id: `huion_${Date.now()}`,
        source: 'huion',
        color: settings.penColor,
        width: settings.penWidth,
        penType: settings.penType,
        speed: settings.penSpeed,
        points: []
      };
      lastPointRef.current = null;
    }

    const sens = Math.min(10, Math.max(1, Number(settings.penSpeed) || 5));
    const k = 0.25 + ((sens - 1) / 9) * 1.75;
    const adjPressure = Math.max(1, Math.min(settings.maxPressure, 2048 + (Number(pt.pressure) - 2048) * k));
    const point = { x, y, pressure: adjPressure, t: performance.now() };
    const prevPt = huionStrokeRef.current.points[huionStrokeRef.current.points.length - 1];
    const active = appendStrokePoint(huionStrokeRef.current, point);
    huionStrokeRef.current = active;
    if (prevPt && active.points.length >= 2) {
      const tail = {
        ...active,
        points: [prevPt, point]
      };
      drawStroke(ctx, tail, PEN_STYLE_MAP, settings.maxPressure);
    }
    lastPointRef.current = { x: point.x, y: point.y };

    if (huionFinishTimerRef.current) clearTimeout(huionFinishTimerRef.current);
    // Some X10 firmware revisions omit an explicit pen-up packet. Preserve the completed
    // stroke after transport becomes idle, rather than losing it on the next redraw.
    huionFinishTimerRef.current = setTimeout(finishHuionStroke, 450);
  };

  const renderAll = useCallback(() => {
    const container = containerRef.current;
    const bg = bgCanvasRef.current;
    const draw = drawCanvasRef.current;
    const temp = tempCanvasRef.current;
    if (!container || !bg || !draw || !temp) return;
    const rect = container.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvasSizeRef.current = { width: rect.width, height: rect.height };

    // configureCanvas resets transforms (setTransform) so resize never accumulates scale.
    const bgCtx = configureCanvas(bg, rect.width, rect.height, dpr);
    configureCanvas(draw, rect.width, rect.height, dpr);
    configureCanvas(temp, rect.width, rect.height, dpr);

    bgCtx.fillStyle = paperColor;
    bgCtx.fillRect(0, 0, rect.width, rect.height);
    bgCtx.save();
    if (paperPattern === 'ruled') {
      bgCtx.strokeStyle = '#d7dfec';
      bgCtx.lineWidth = 1;
      for (let y = 60; y < rect.height; y += 40) {
        bgCtx.beginPath();
        bgCtx.moveTo(0, y);
        bgCtx.lineTo(rect.width, y);
        bgCtx.stroke();
      }
      bgCtx.strokeStyle = '#f2b8b8';
      bgCtx.beginPath();
      bgCtx.moveTo(80, 0);
      bgCtx.lineTo(80, rect.height);
      bgCtx.stroke();
    } else if (paperPattern === 'grid') {
      bgCtx.strokeStyle = '#dbe3ef';
      bgCtx.lineWidth = 0.7;
      for (let x = 0; x < rect.width; x += 32) {
        bgCtx.beginPath();
        bgCtx.moveTo(x, 0);
        bgCtx.lineTo(x, rect.height);
        bgCtx.stroke();
      }
      for (let y = 0; y < rect.height; y += 32) {
        bgCtx.beginPath();
        bgCtx.moveTo(0, y);
        bgCtx.lineTo(rect.width, y);
        bgCtx.stroke();
      }
    } else if (paperPattern === 'dots') {
      bgCtx.fillStyle = '#cbd5e1';
      for (let x = 16; x < rect.width; x += 28) {
        for (let y = 16; y < rect.height; y += 28) {
          bgCtx.beginPath();
          bgCtx.arc(x, y, 1.1, 0, Math.PI * 2);
          bgCtx.fill();
        }
      }
    } else if (paperPattern === 'cornell') {
      bgCtx.strokeStyle = '#d7dfec';
      bgCtx.lineWidth = 1;
      for (let y = 60; y < rect.height; y += 38) {
        bgCtx.beginPath();
        bgCtx.moveTo(0, y);
        bgCtx.lineTo(rect.width, y);
        bgCtx.stroke();
      }
      bgCtx.strokeStyle = '#f0a5a5';
      bgCtx.lineWidth = 1.5;
      bgCtx.beginPath();
      bgCtx.moveTo(rect.width * 0.3, 0);
      bgCtx.lineTo(rect.width * 0.3, rect.height);
      bgCtx.stroke();
      bgCtx.beginPath();
      bgCtx.moveTo(0, rect.height * 0.78);
      bgCtx.lineTo(rect.width, rect.height * 0.78);
      bgCtx.stroke();
    }
    bgCtx.restore();

    // Redraw committed stroke history (survives pen-up, pointer-leave, tab changes, resize).
    const drawCtx = draw.getContext('2d');
    drawCtx.clearRect(0, 0, rect.width, rect.height);
    for (const s of strokesRef.current) {
      drawStroke(drawCtx, s, PEN_STYLE_MAP, HUION_MAX_PRESSURE);
    }
  }, [paperPattern, paperColor]);

  useEffect(() => {
    renderAll();
    const ro = new ResizeObserver(renderAll);
    if (containerRef.current) ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, [renderAll]);

  useEffect(() => {
    renderAll();
  }, [strokes, renderAll]);

  // Pointer drawing (mouse / trackpad / Apple Pencil sidecar) - 1:1 cursor-to-ink sync
  function getCanvasPoint(e) {
    const rect = tempCanvasRef.current.getBoundingClientRect();
    const rawPressure = e.pressure && e.pressure > 0 ? e.pressure * 4096 : 2048;
    const sens = Math.min(10, Math.max(1, Number(penSpeed) || 5));
    const k = 0.25 + ((sens - 1) / 9) * 1.75; // pressure sensitivity (cursor position stays 1:1)
    const pressure = Math.max(1, Math.min(4096, 2048 + (rawPressure - 2048) * k));
    return {
      x: (e.clientX - rect.left - pan.x) / zoom,
      y: (e.clientY - rect.top - pan.y) / zoom,
      pressure,
      t: e.timeStamp || performance.now()
    };
  }

  function commitPointerStroke() {
    if (!isDrawingRef.current || !currentStrokeRef.current) return;
    isDrawingRef.current = false;
    const stroke = currentStrokeRef.current;
    currentStrokeRef.current = null;
    if (stroke.points.length > 0) {
      applyStrokes((prev) => commitStroke(prev, stroke));
      setRedoStack([]);
    }
  }

  function onPointerDown(e) {
    if (e.button === 1 || e.shiftKey || tool === 'pan') {
      isPanningRef.current = true;
      panStartRef.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
      return;
    }
    tempCanvasRef.current?.setPointerCapture(e.pointerId);
    const pt = getCanvasPoint(e);
    isDrawingRef.current = true;

    const stroke = {
      id: `stroke_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      source: 'pointer',
      color: tool === 'eraser' ? paperColor : penColor,
      width: tool === 'eraser' ? 24 : penWidth,
      penType: tool === 'eraser' ? 'eraser' : penType,
      speed: penSpeed,
      points: [pt]
    };
    currentStrokeRef.current = stroke;

    const ctx = drawCanvasRef.current.getContext('2d');
    ctx.save();
    ctx.fillStyle = stroke.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, Math.max(0.5, stroke.width / 2), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function onPointerMove(e) {
    if (isPanningRef.current) {
      setPan({ x: e.clientX - panStartRef.current.x, y: e.clientY - panStartRef.current.y });
      return;
    }
    if (!isDrawingRef.current || !currentStrokeRef.current) return;
    const pt = getCanvasPoint(e);
    const s = currentStrokeRef.current;
    const prev = s.points[s.points.length - 1];
    if (!prev) return;

    // Real-speed sync: draw exactly at pointer/cursor position
    const sp = { x: pt.x, y: pt.y, pressure: pt.pressure, t: pt.t };
    s.points.push(sp);
    const ctx = drawCanvasRef.current.getContext('2d');
    drawStroke(ctx, { ...s, points: [prev, sp] }, PEN_STYLE_MAP, HUION_MAX_PRESSURE);
  }

  function onPointerUp() {
    if (isPanningRef.current) {
      isPanningRef.current = false;
      return;
    }
    commitPointerStroke();
  }

  function undo() {
    setRedoStack((redoPrev) => {
      const result = undoStroke(strokesRef.current, redoPrev);
      applyStrokes(result.strokes);
      return result.redoStack;
    });
  }

  function redo() {
    setRedoStack((redoPrev) => {
      const result = redoStroke(strokesRef.current, redoPrev);
      applyStrokes(result.strokes);
      return result.redoStack;
    });
  }

  function clearCanvas() {
    applyStrokes([]);
    setRedoStack([]);
  }

  function exportPng() {
    const bg = bgCanvasRef.current;
    const dr = drawCanvasRef.current;
    const out = document.createElement('canvas');
    out.width = bg.width;
    out.height = bg.height;
    const ctx = out.getContext('2d');
    ctx.drawImage(bg, 0, 0);
    ctx.drawImage(dr, 0, 0);
    const a = document.createElement('a');
    a.download = `vtu-notes-${Date.now()}.png`;
    a.href = out.toDataURL('image/png');
    a.click();
  }

  // Serialize strokes to SVG / plain-text description for AI RAG indexing
  function buildNoteTranscript() {
    const lines = [
      `VTU Note Studio Handwritten Canvas Export — ${new Date().toISOString()}`,
      `Total strokes: ${strokes.length}`,
      `Paper pattern: ${paperPattern}, Pen used: ${penType}`
    ];
    strokes.forEach((s, i) => {
      if (!s.points?.length) return;
      const xs = s.points.map((p) => p.x);
      const ys = s.points.map((p) => p.y);
      const minX = Math.min(...xs).toFixed(0);
      const maxX = Math.max(...xs).toFixed(0);
      const minY = Math.min(...ys).toFixed(0);
      const maxY = Math.max(...ys).toFixed(0);
      lines.push(
        `Stroke ${i + 1} [${s.source}/${s.penType}/${s.color}] bounding-box (${minX},${minY})→(${maxX},${maxY}), ${s.points.length} points`
      );
    });
    return lines.join('\n');
  }

  function sendNotesToAi() {
    onAskAi?.(
      `Here is my handwritten Note Studio canvas export. Summarize key VTU CSE concepts, expand into 10-mark exam notes, and index these handwritten strokes into my offline RAG vault:\n\n${buildNoteTranscript()}`
    );
  }

  // BLE actions
  async function huionAction(action, body) {
    try {
      const res = await fetch(`/api/huion/${action}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: body ? JSON.stringify(body) : undefined
      });
      const data = await res.json();
      if (!data.ok && data.error) log(`Error: ${data.error}`);
      return data;
    } catch (err) {
      log(`Error: ${err.message}`);
    }
  }

  return (
    <div className="flex-1 flex overflow-hidden bg-slate-950">
      {/* Left: Canvas Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Toolbar */}
        <div className="h-12 border-b border-slate-800 bg-slate-900/80 px-4 flex items-center gap-2 overflow-x-auto">
          <button
            onClick={() => setTool('pen')}
            className={`px-2.5 py-1 rounded-md text-xs font-medium flex items-center gap-1 ${
              tool === 'pen' ? 'bg-sky-600 text-white' : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <PenTool className="h-3.5 w-3.5" /> Pen
          </button>
          <button
            onClick={() => setTool('eraser')}
            className={`px-2.5 py-1 rounded-md text-xs font-medium flex items-center gap-1 ${
              tool === 'eraser' ? 'bg-sky-600 text-white' : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Eraser className="h-3.5 w-3.5" /> Eraser
          </button>
          <button
            onClick={() => setTool('pan')}
            className={`px-2.5 py-1 rounded-md text-xs font-medium flex items-center gap-1 ${
              tool === 'pan' ? 'bg-sky-600 text-white' : 'text-slate-300 hover:bg-slate-800'
            }`}
            title="Pan (or Shift+Drag)"
          >
            <Square className="h-3.5 w-3.5" /> Pan
          </button>

          <div className="w-px h-5 bg-slate-700 mx-1" />

          {/* Pen Type Selector */}
          <select
            value={penType}
            onChange={(e) => {
              const t = e.target.value;
              setPenType(t);
              const p = PEN_TYPES.find((x) => x.id === t);
              if (p) {
                setPenWidth(p.width);
                setPenColor(p.color);
              }
            }}
            className="bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs text-slate-100"
          >
            {PEN_TYPES.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>

          {/* Color swatches */}
          <div className="flex items-center gap-1">
            {['#0f172a', '#1e40af', '#dc2626', '#16a34a', '#facc15', '#9333ea', '#ffffff'].map(
              (c) => (
                <button
                  key={c}
                  onClick={() => setPenColor(c)}
                  style={{ backgroundColor: c }}
                  className={`h-5 w-5 rounded-full border-2 ${
                    penColor === c ? 'border-sky-400 scale-110' : 'border-slate-600'
                  }`}
                  title={c}
                />
              )
            )}
          </div>

          {/* Width slider */}
          <div className="flex items-center gap-1.5 text-[11px] text-slate-300">
            <span>W</span>
            <input
              type="range"
              min="1"
              max="24"
              step="0.5"
              value={penWidth}
              onChange={(e) => setPenWidth(Number(e.target.value))}
              className="w-16 accent-sky-500"
            />
            <span className="w-6">{penWidth}</span>
          </div>

          {/* Sensitivity 1-10: pressure/stroke response (cursor follows at real speed) */}
          <div className="flex items-center gap-1.5 text-[11px] text-slate-300" title="Sensitivity 1-10: pen pressure/stroke response while writing. Cursor/ink tracks your pointer at real 1:1 speed.">
            <span>Sensitivity</span>
            <input
              type="range"
              min="1"
              max="10"
              step="1"
              value={penSpeed}
              onChange={(e) => setPenSpeed(Number(e.target.value))}
              className="w-14 accent-sky-500"
            />
            <span className="w-4 text-sky-300 font-medium">{penSpeed}</span>
          </div>

          <div className="w-px h-5 bg-slate-700 mx-1" />

          {/* Paper pattern */}
          <select
            value={paperPattern}
            onChange={(e) => setPaperPattern(e.target.value)}
            className="bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs text-slate-100"
            title="Paper Pattern"
          >
            {PAPER_PATTERNS.map((p) => (
              <option key={p} value={p}>
                {p.charAt(0).toUpperCase() + p.slice(1)}
              </option>
            ))}
          </select>

          <div className="w-px h-5 bg-slate-700 mx-1" />

          {/* Undo/Redo/Clear */}
          <button onClick={undo} className="p-1.5 rounded hover:bg-slate-800 text-slate-300" title="Undo">
            <Undo2 className="h-4 w-4" />
          </button>
          <button onClick={redo} className="p-1.5 rounded hover:bg-slate-800 text-slate-300" title="Redo">
            <Redo2 className="h-4 w-4" />
          </button>
          <button
            onClick={clearCanvas}
            className="p-1.5 rounded hover:bg-slate-800 text-rose-400"
            title="Clear Canvas"
          >
            <Trash2 className="h-4 w-4" />
          </button>

          <div className="flex-1" />

          {/* Zoom controls */}
          <button
            onClick={() => setZoom((z) => Math.max(0.25, z - 0.1))}
            className="p-1.5 rounded hover:bg-slate-800 text-slate-300"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <span className="text-[11px] text-slate-300 w-10 text-center">{Math.round(zoom * 100)}%</span>
          <button
            onClick={() => setZoom((z) => Math.min(4, z + 0.1))}
            className="p-1.5 rounded hover:bg-slate-800 text-slate-300"
          >
            <ZoomIn className="h-4 w-4" />
          </button>

          <div className="w-px h-5 bg-slate-700 mx-1" />

          <button
            onClick={exportPng}
            className="px-2.5 py-1 rounded-md text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-100 flex items-center gap-1"
          >
            <Download className="h-3.5 w-3.5" /> PNG
          </button>
          <button
            onClick={sendNotesToAi}
            className="px-2.5 py-1 rounded-md text-xs font-medium bg-sky-600 hover:bg-sky-500 text-white flex items-center gap-1"
            title="Send canvas to VTU AI for analysis & RAG indexing"
          >
            <Sparkles className="h-3.5 w-3.5" /> Ask AI
          </button>
        </div>

        {/* Freeform Canvas Area */}
        <div
          ref={containerRef}
          className="flex-1 relative overflow-hidden bg-slate-800"
          style={{
            cursor: tool === 'pan' ? 'grab' : tool === 'eraser' ? 'crosshair' : 'crosshair'
          }}
        >
          <div
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              transformOrigin: '0 0',
              position: 'absolute',
              inset: 0
            }}
          >
            <canvas ref={bgCanvasRef} className="absolute inset-0 rounded-none" />
            <canvas ref={drawCanvasRef} className="absolute inset-0" />
            <canvas
              ref={tempCanvasRef}
              className="absolute inset-0 touch-none"
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              onPointerLeave={onPointerUp}
            />
          </div>

          {/* Status overlays */}
          <div className="absolute top-3 left-3 bg-slate-950/85 border border-slate-700 rounded-lg px-3 py-1.5 text-[11px] text-slate-200 flex items-center gap-2 pointer-events-none">
            <PenTool className="h-3.5 w-3.5 text-sky-400" />
            <span>{strokes.length} strokes</span>
            <span>•</span>
            <span className="capitalize">{paperPattern} paper</span>
          </div>

          {huion.inkLive ? (
            <div className="absolute top-3 right-3 bg-emerald-950/90 border border-emerald-500/50 rounded-lg px-3 py-1.5 text-[11px] text-emerald-200 flex items-center gap-2 pointer-events-none">
              <Radio className="h-3.5 w-3.5 text-emerald-400 animate-pulse" />
              <span>Live ink stream — {huion.strokePointCount} points</span>
            </div>
          ) : huion.connected ? (
            <div className="absolute top-3 right-3 bg-sky-950/90 border border-sky-500/40 rounded-lg px-3 py-1.5 text-[11px] text-sky-200 flex items-center gap-2 pointer-events-none">
              <BluetoothConnected className="h-3.5 w-3.5 text-sky-400" />
              <span>{huion.channelVerified ? 'Huion channel verified (awaiting ink)' : 'BLE link only — not live ink'}</span>
            </div>
          ) : null}
        </div>
      </div>

      {/* Right: Huion Note X10 BLE Connection Panel */}
      <aside className="w-80 flex-shrink-0 border-l border-slate-800 bg-slate-900/70 flex flex-col">
        <div className="p-4 border-b border-slate-800">
          <div className="flex items-center gap-2 mb-2">
            <Bluetooth className="h-5 w-5 text-sky-400" />
            <h3 className="text-sm font-bold text-white">Huion Note X10 Link</h3>
          </div>
          <p className="text-[11px] text-slate-400">
            Native macOS CoreBluetooth bridge. Streams real-time pen strokes (X, Y, pressure, flags) from your Huion Note smart notebook into this canvas.
          </p>

          <div className="mt-3 flex items-center justify-between text-xs px-3 py-2 rounded-lg bg-slate-950/80 border border-slate-800">
            <div className="flex items-center gap-2">
              <span
                className={`h-2 w-2 rounded-full ${
                  huion.inkLive
                    ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]'
                    : huion.channelVerified
                    ? 'bg-sky-400'
                    : huion.connected
                    ? 'bg-amber-400'
                    : huion.running
                    ? 'bg-slate-400'
                    : 'bg-slate-600'
                }`}
              />
              <span className="text-slate-200">
                {huion.inkLive
                  ? `Live ink: ${huion.deviceName || 'Huion Note'}`
                  : huion.channelVerified
                  ? `Channel verified: ${huion.deviceName || 'Huion Note'}`
                  : huion.connected
                  ? `BLE link only: ${huion.deviceName || 'Huion Note'}`
                  : huion.running
                  ? `Bridge running (${huion.bleState})`
                  : 'Bridge stopped'}
              </span>
            </div>
            {huion.battery !== null && (
              <span className="flex items-center gap-1 text-emerald-400 text-[11px]">
                <Battery className="h-3.5 w-3.5" />
                {huion.battery}%
              </span>
            )}
          </div>
          <div className="mt-2 text-[11px] text-slate-400 px-1 leading-relaxed">
            <span className="text-slate-300">Phase:</span> {huion.connectionPhase || 'disconnected'} — {huion.connectionDetail}
          </div>

          {/* Bridge control buttons */}
          <div className="mt-2 grid grid-cols-2 gap-2">
            {!huion.running ? (
              <button
                onClick={() => huionAction('start')}
                className="col-span-2 px-3 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                <Play className="h-3.5 w-3.5" /> Start BLE Bridge
              </button>
            ) : (
              <>
                <button
                  onClick={() => huionAction('scan')}
                  className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-medium flex items-center justify-center gap-1.5"
                >
                  <ScanLine className="h-3.5 w-3.5" />
                  {huion.scanning ? 'Scanning...' : 'Scan'}
                </button>
                <button
                  onClick={() => huionAction('disconnect')}
                  className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-rose-300 text-xs font-medium flex items-center justify-center gap-1.5"
                >
                  <BluetoothOff className="h-3.5 w-3.5" /> Disconnect
                </button>
                <button
                  onClick={() => huionAction('probe')}
                  disabled={!huion.connected || !huion.gattReady}
                  className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-100 text-xs font-medium"
                  title="Send Huion CD81 handshake and wait for CD81 response"
                >
                  Probe handshake
                </button>
                <button
                  onClick={() => huionAction('read-status')}
                  disabled={!huion.connected || !huion.gattReady}
                  className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-100 text-xs font-medium"
                >
                  Read status
                </button>
                <button
                  onClick={() => huionAction('ink-decoder', { enabled: !huion.experimentalInkDecoder })}
                  className={`col-span-2 px-3 py-1.5 rounded-lg text-[11px] border ${
                    huion.experimentalInkDecoder
                      ? 'bg-amber-950/50 border-amber-500/40 text-amber-200'
                      : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800'
                  }`}
                  title="Experimental X10 short-frame decoder. Off by default because live packet layout is not yet verified."
                >
                  {huion.experimentalInkDecoder ? 'Experimental ink decoder ON (unverified)' : 'Enable experimental ink decoder'}
                </button>
                <button
                  onClick={async () => {
                    const res = await fetch('/api/huion/diagnostics').then((r) => r.json()).catch(() => null);
                    if (res) log(`Diagnostics: phase=${res.connectionPhase}, packets=${res.packetCount}, verified=${res.channelVerified}`);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-400 text-[11px] border border-slate-800"
                >
                  Diagnostics
                </button>
                <button
                  onClick={() => huionAction('stop')}
                  className="px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-400 text-[11px] border border-slate-800"
                >
                  Stop Bridge
                </button>
              </>
            )}
          </div>
        </div>

        {/* Device List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Discovered Devices ({huion.devices.length})
            </span>
            {huion.scanning && <RefreshCw className="h-3.5 w-3.5 text-sky-400 animate-spin" />}
          </div>

          {huion.devices.length === 0 ? (
            <p className="text-[11px] text-slate-500 px-1">
              Start the bridge to discover Huion Note X10, Huion Stylus Pen, or HiNote devices advertising BLE services (180A, 180F, FFE0, 6E400001-B5A3-F393-E0A9-E50E24DCCA9E).
            </p>
          ) : (
            huion.devices.map((d) => (
              <div
                key={d.id}
                className={`p-2.5 rounded-xl border text-xs ${
                  d.isHuion
                    ? 'bg-sky-950/40 border-sky-500/40'
                    : 'bg-slate-950/60 border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-white truncate">
                    {d.isHuion && <BluetoothConnected className="h-3.5 w-3.5 inline text-sky-400 mr-1" />}
                    {d.name || 'Unknown Device'}
                  </span>
                  <span className="text-[10px] text-slate-400">{d.rssi} dBm</span>
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5 truncate">{d.id}</div>
                {d.isHuion && !huion.connected && (
                  <button
                    onClick={() => huionAction('connect', { id: d.id })}
                    className="mt-2 w-full px-2 py-1 rounded-md bg-sky-600 hover:bg-sky-500 text-white text-[11px] font-medium"
                  >
                    Connect & Start Live Ink
                  </button>
                )}
              </div>
            ))
          )}

          {/* Discovered characteristics (info) */}
          {huion.characteristics.length > 0 && (
            <details className="mt-2 text-[11px] bg-slate-950/70 rounded-lg border border-slate-800 p-2">
              <summary className="text-sky-300 cursor-pointer">
                {huion.characteristics.length} GATT Characteristics
              </summary>
              <div className="mt-2 space-y-1 max-h-32 overflow-y-auto">
                {huion.characteristics.map((c) => (
                  <div key={`${c.service}-${c.uuid}`} className="text-[10px] text-slate-400">
                    <span className="text-slate-300">{c.service}</span> / {c.uuid}
                    <span className="text-slate-500"> [{c.properties}]</span>
                  </div>
                ))}
              </div>
            </details>
          )}

          {/* Live packet counters */}
          <div className="grid grid-cols-2 gap-2 mt-2">
            <div className="p-2 rounded-lg bg-slate-950/70 border border-slate-800">
              <div className="text-[10px] text-slate-400">BLE Packets</div>
              <div className="text-lg font-bold text-white">{huion.packetCount}</div>
            </div>
            <div className="p-2 rounded-lg bg-slate-950/70 border border-slate-800">
              <div className="text-[10px] text-slate-400">Decoded Points</div>
              <div className="text-lg font-bold text-sky-400">{huion.strokePointCount}</div>
            </div>
          </div>

          <div className="p-2 rounded-lg bg-slate-950/70 border border-slate-800 text-[10px] text-slate-400 space-y-1">
            <div><span className="text-slate-300">GATT ready:</span> {huion.gattReady ? 'yes' : 'no'} · <span className="text-slate-300">Channel verified:</span> {huion.channelVerified ? 'yes' : 'no'}</div>
            <div><span className="text-slate-300">Notifications:</span> {(huion.notificationsEnabled || []).length} · <span className="text-slate-300">Write:</span> {huion.writeChannel || 'unknown'}</div>
            <div className="text-slate-500">Green (device): offline, &gt;20% battery. Blue (device): linked to Huion Note app. Blue cloud: offline notes pending upload. A BLE link in this app is not the same as verified live-ink sync.</div>
          </div>

          {/* Coordinate Calibration */}
          <div className="p-2 rounded-lg bg-slate-950/70 border border-slate-800 space-y-1.5">
            <div className="text-[10px] text-slate-400 font-semibold">
              Huion Coordinate Calibration (max_X / max_Y)
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                value={maxX}
                onChange={(e) => setMaxX(Number(e.target.value) || 1)}
                className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-[11px] text-slate-100"
                title="max_X"
              />
              <input
                type="number"
                value={maxY}
                onChange={(e) => setMaxY(Number(e.target.value) || 1)}
                className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-[11px] text-slate-100"
                title="max_Y"
              />
            </div>
          </div>
        </div>

        {/* Bridge log */}
        <div className="border-t border-slate-800 p-3 max-h-40 overflow-y-auto">
          <div className="text-[10px] uppercase tracking-wider text-slate-400 mb-1">Bridge Log</div>
          <div className="space-y-0.5">
            {bridgeLog.length === 0 ? (
              <p className="text-[10px] text-slate-500">No events yet.</p>
            ) : (
              bridgeLog.map((l, i) => (
                <div key={i} className="text-[10px] text-slate-400 font-mono">
                  {l}
                </div>
              ))
            )}
          </div>
        </div>

        {huion.lastError && (
          <div className="px-3 py-2 text-[11px] bg-rose-950/60 border-t border-rose-500/40 text-rose-200">
            {huion.lastError}
          </div>
        )}
      </aside>
    </div>
  );
}
