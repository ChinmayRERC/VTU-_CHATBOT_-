/**
 * Pull the printed figures out of an uploaded PDF, so a diagram question can show the real
 * diagram exactly as it appears in the textbook or notes, not a redrawn approximation.
 *
 * Two sources of figures:
 *  - captions: a line like "FIGURE 1.2 Failure curves for software"; the figure is the free
 *    space above or below that caption, up to the next full paragraph of body text;
 *  - embedded images: large picture blocks (common in hand-written / slide-style notes).
 *
 * Each figure is rendered straight from the page at 2x, so labels stay sharp and nothing is
 * re-drawn or re-typeset.
 */

import * as mupdf from 'mupdf';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const FIGURE_ROOT = fileURLToPath(new URL('../data/figures/', import.meta.url));

// "FIGURE 1.2", "Fig. 3.1: Waterfall model", "Figure 2.2."
const CAPTION_START = /^\s*(?:fig(?:ure)?|diagram)\.?\s*[:\-–—]?\s*(\d+(?:[.\-]\d+)*)\s*(.*)$/i;

// A paragraph of body text, used as the boundary of a figure's free space
const isBodyBlock = (b) =>
  b.lines.length >= 3 && b.bbox.w >= 280 && b.bbox.x >= 95 && b.bbox.x <= 190 && b.bbox.w >= b.bbox.h * 1.5;

// PDF text is often one block per line, so body text is recognised per line too. Body lines start
// at the text column and span it; figure labels are short or sit in narrow boxes ("Modeling").
const isBodyLine = (line) =>
  line.bbox.w >= 280 && line.bbox.x >= 95 && line.bbox.x <= 190 && line.text.trim().length > 25;

/** Bump when extraction improves; stored documents are re-read once on the next start. */
export const FIGURE_VERSION = 3;

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

function captionLine(line) {
  const m = line.text.match(CAPTION_START);
  if (!m) return false;
  const rest = (m[2] || '').trim();
  // "Figure 1.1 depicts ..." is a sentence about a figure, not its caption
  if (rest && /^[a-z]/.test(rest)) return false;
  return line.text.trim().length <= 140;
}

/** Render one rectangle of a page (PDF points) to a PNG at 2x. */
function cropPage(page, zoom, [x0, y0, x1, y1]) {
  const width = Math.max(1, Math.round((x1 - x0) * zoom));
  const height = Math.max(1, Math.round((y1 - y0) * zoom));
  const pixmap = new mupdf.Pixmap(mupdf.ColorSpace.DeviceRGB, [0, 0, width, height], false);
  pixmap.clear(255);
  const matrix = [zoom, 0, 0, zoom, -x0 * zoom, -y0 * zoom];
  const device = new mupdf.DrawDevice(mupdf.Matrix.identity, pixmap);
  try {
    page.run(device, matrix);
  } finally {
    device.close();
  }

  // Reject white space: a figure needs some ink to be worth showing
  const pixels = pixmap.getPixels();
  const stride = pixmap.getStride();
  const components = pixmap.getNumberOfComponents();
  let ink = 0;
  let sampled = 0;
  for (let y = 0; y < height; y += 3) {
    for (let x = 0; x < width; x += 3) {
      const i = y * stride + x * components;
      const lum = (pixels[i] + pixels[i + 1] + pixels[i + 2]) / 3;
      sampled++;
      if (lum < 235) ink++;
    }
  }
  const png = Buffer.from(pixmap.asPNG());
  pixmap.destroy();
  return { png, width, height, inkRatio: sampled ? ink / sampled : 0 };
}

function overlaps(a, b) {
  const x0 = Math.max(a[0], b[0]);
  const y0 = Math.max(a[1], b[1]);
  const x1 = Math.min(a[2], b[2]);
  const y1 = Math.min(a[3], b[3]);
  if (x1 <= x0 || y1 <= y0) return 0;
  const inter = (x1 - x0) * (y1 - y0);
  const area = (r) => Math.max(1, (r[2] - r[0]) * (r[3] - r[1]));
  return inter / Math.min(area(a), area(b));
}

/**
 * All figures in a PDF buffer.
 * @returns {Array<{id,page,caption,bbox,width,height,png}>}
 */
export function extractFigures(buffer, { maxFigures = 80 } = {}) {
  const doc = mupdf.Document.openDocument(buffer, 'application/pdf');
  const figures = [];
  const totalPages = Math.min(doc.countPages(), 400);
  const zoom = 2;

  const add = (page, rect, caption, png, width, height) => {
    const box = rect.map((v) => Math.round(v * 10) / 10);
    const samePage = figures.filter((f) => f.page === page);
    if (samePage.some((f) => overlaps(f.bbox, box) > 0.55)) return;
    const n = samePage.length + 1;
    figures.push({
      id: `p${page}-f${n}`,
      page,
      caption: (caption || '').replace(/\s+/g, ' ').trim().slice(0, 180),
      bbox: box,
      width,
      height,
      png
    });
  };

  for (let p = 1; p <= totalPages && figures.length < maxFigures; p++) {
    const page = doc.loadPage(p - 1);
    const bounds = page.getBounds();
    const [px0, py0, px1, py1] = bounds;
    const pageW = px1 - px0;
    const pageH = py1 - py0;
    const st = page.toStructuredText('preserve-whitespace,preserve-images');
    const blocks = JSON.parse(st.asJSON()).blocks || [];
    const text = blocks.filter((b) => b.type === 'text');
    const body = [
      ...text.filter(isBodyBlock).map((b) => b.bbox),
      ...text.flatMap((b) => b.lines.filter(isBodyLine).map((l) => l.bbox))
    ];
    const allLines = text.flatMap((b) => b.lines.map((l) => ({ ...l, block: b })));
    const captions = allLines.filter(captionLine);

    // 1. Caption + the free space next to it
    for (const line of captions) {
      const block = line.block;
      const capTop = line.bbox.y;
      const capBottom = block.bbox.y + block.bbox.h;
      let prevBottom = py0 + 20;
      let nextTop = py1 - 20;
      for (const r of body) {
        if (r.y + r.h <= capTop) prevBottom = Math.max(prevBottom, r.y + r.h);
        else if (r.y >= capBottom) nextTop = Math.min(nextTop, r.y);
      }
      const gapAbove = capTop - prevBottom;
      const gapBelow = nextTop - capBottom;
      if (Math.max(gapAbove, gapBelow) < 40) continue;

      const below = gapBelow >= gapAbove;
      const y0 = below ? capTop - 5 : prevBottom + 3;
      const y1 = below ? Math.min(py1 - 20, nextTop - 3) : capBottom + 5;
      const rect = [px0 + 24, clamp(y0, py0 + 18, py1 - 40), px1 - 24, clamp(y1, py0 + 60, py1 - 18)];
      if (rect[3] - rect[1] < 50 || rect[2] - rect[0] < 120) continue;

      const shot = cropPage(page, zoom, rect);
      if (shot.inkRatio < 0.002) continue;
      add(p, rect, block.lines.map((l) => l.text).join(' '), shot.png, shot.width, shot.height);
    }

    // 2. Large embedded pictures (notes, slide-style PDFs)
    for (const block of blocks) {
      if (block.type !== 'image') continue;
      const b = block.bbox;
      if (b.w < 70 || b.h < 50 || b.w * b.h < 12000) continue;
      if (b.w * b.h > pageW * pageH * 0.62) continue; // a scanned page, not a figure

      // Nearest caption within a short distance above or below the picture
      let caption = '';
      let best = Infinity;
      for (const line of captions) {
        const d =
          line.bbox.y < b.y
            ? b.y - (line.bbox.y + line.bbox.h)
            : line.bbox.y > b.y + b.h
              ? line.bbox.y - (b.y + b.h)
              : 0;
        if (d < best && d <= 90) {
          best = d;
          caption = line.block.lines.map((l) => l.text).join(' ');
        }
      }

      const rect = [
        clamp(b.x - 6, px0 + 10, px1 - 60),
        clamp(b.y - 6, py0 + 10, py1 - 60),
        clamp(b.x + b.w + 6, px0 + 60, px1 - 10),
        clamp(b.y + b.h + 6, py0 + 60, py1 - 10)
      ];
      const shot = cropPage(page, zoom, rect);
      if (shot.inkRatio < 0.002) continue;
      add(p, rect, caption, shot.png, shot.width, shot.height);
    }
  }

  doc.destroy();
  return figures;
}

/** Write extracted figures to data/figures/<docId>/ and return their metadata (no PNG bytes). */
export function saveFigures(docId, figures) {
  if (!figures?.length) return [];
  const dir = path.join(FIGURE_ROOT, docId);
  fs.mkdirSync(dir, { recursive: true });
  const saved = [];
  for (const f of figures) {
    const file = path.join(dir, `${f.id}.png`);
    try {
      fs.writeFileSync(file, f.png);
      const { png, ...meta } = f;
      saved.push({ ...meta, file: path.relative(FIGURE_ROOT, file) });
    } catch (err) {
      console.error(`Could not save figure ${f.id}:`, err.message);
    }
  }
  return saved;
}

export function figurePath(docId, figureId) {
  if (!/^[\w-]+$/.test(docId) || !/^[\w-]+$/.test(figureId)) return null;
  return path.join(FIGURE_ROOT, docId, `${figureId}.png`);
}

export function deleteFigures(docId) {
  if (!/^[\w-]+$/.test(docId)) return;
  fs.rmSync(path.join(FIGURE_ROOT, docId), { recursive: true, force: true });
}

/** Captions of the figures that belong to a chunk's page range, for the prompt and the UI. */
export function figuresForPages(figures, pageStart, pageEnd) {
  return (figures || []).filter((f) => f.page >= pageStart && f.page <= pageEnd);
}

const STOP = new Set('a an the of for and or to in on with by from as is are was were be this that these those it its figure fig diagram explain draw neat describe discuss write short note notes'.split(' '));
const words = (text) => (String(text || '').toLowerCase().match(/[a-z0-9]{3,}/g) || []).filter((w) => !STOP.has(w));

/**
 * Pick the printed figures that the question is actually about. Captions are short, so a couple
 * of matching words ("waterfall", "bathtub", "architecture") is a strong signal. Questions that
 * ask for a drawing still get the nearby figures even when their captions are bare ("FIGURE 2.4").
 */
export function selectFigures(figures, query, { limit = 3, context = '' } = {}) {
  if (!figures?.length) return [];
  const qWords = new Set(words(query));
  const contextHit = words(context).some((w) => qWords.has(w));
  const wantsDiagram = /\b(diagram|draw|sketch|illustrate|figure|architecture|model|flowchart|block)\b/i.test(query || '');
  const ranked = figures.map((f) => {
    const capWords = words(f.caption);
    const hits = capWords.filter((w) => qWords.has(w)).length;
    const overlap = capWords.length ? hits / Math.sqrt(capWords.length) : 0;
    const named = /figure|fig\./i.test(f.caption) ? 0.15 : 0;
    return { figure: f, hits, score: overlap + named + (f.caption ? 0.1 : 0) + (contextHit ? 0.3 : 0) };
  });
  ranked.sort((a, b) => b.score - a.score);
  // Outside diagram questions only an explicit caption match is worth showing
  const useful = wantsDiagram ? ranked : ranked.filter((r) => r.hits > 0);
  return useful.slice(0, limit).map((r) => r.figure);
}
