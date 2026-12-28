import * as mupdf from 'mupdf';

const PROMPT =
  'Transcribe all text on this page exactly as written, in reading order. Keep code, formulas and tables as plain text or Markdown. Do not summarize, translate or add commentary. If the page has no text, reply with exactly: [blank page]';

/**
 * olmOCR writes tables as verbose HTML (<tr><td>...). Turn each row into one compact "a | b | c"
 * line: far fewer chunks, and a question is never cut away from its Q number.
 */
export function tablesToText(text) {
  return text.replace(/<table[\s\S]*?<\/table>/gi, (table) => {
    let lastQ = '';
    return table
      .split(/<\/tr>/i)
      .map((row) => {
        const cells = [...row.matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi)].map((m) =>
          m[1]
            .replace(/<li[^>]*>/gi, ' - ')
            .replace(/<br\s*\/?>/gi, ' ')
            .replace(/<[^>]+>/g, '')
            .replace(/&nbsp;/g, ' ')
            .replace(/&lt;/g, '<')
            .replace(/&gt;/g, '>')
            .replace(/&amp;/g, '&')
            .replace(/\s+/g, ' ')
            .trim()
        );
        if (/^Q\.?\s*\d+/i.test(cells[0] || '')) lastQ = cells[0];
        else if (cells[0] === '' && /^[a-z]\.$/i.test(cells[1] || '')) cells[0] = lastQ; // "b." rows inherit their Q number
        return cells.filter(Boolean).join(' | ');
      })
      .filter(Boolean)
      .join('\n');
  });
}

/**
 * One page image -> text. Local mode: LM Studio's OpenAI-compatible vision input.
 * Cloud mode (`cloud` = {url, key}): an NVIDIA Nemotron OCR endpoint (POST {input:[{type,url}]}).
 */
async function ocrPage(img, mime, { base, model, headers, signal, cloud }) {
  // Per-page timeout that also follows the job's cancel signal
  const ctrl = new AbortController();
  const stop = () => ctrl.abort();
  const timer = setTimeout(stop, 240000);
  signal.addEventListener('abort', stop, { once: true });
  try {
    const dataUrl = `data:${mime};base64,${Buffer.from(img).toString('base64')}`;
    // A cloud URL ending in /chat/completions is a vision chat model (Nemotron Omni...), else NVIDIA's /v1/ocr
    const chat = !cloud || /\/chat\/completions$/.test(cloud.url);
    const r = cloud && !chat
      ? await fetch(cloud.url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            ...(cloud.key && { Authorization: `Bearer ${cloud.key}` })
          },
          signal: ctrl.signal,
          body: JSON.stringify({ input: [{ type: 'image_url', url: dataUrl }], merge_levels: ['paragraph'] })
        })
      : await fetch(cloud ? cloud.url : `${base}/chat/completions`, {
          method: 'POST',
          headers: cloud ? { 'Content-Type': 'application/json', ...(cloud.key && { Authorization: `Bearer ${cloud.key}` }) } : headers,
          signal: ctrl.signal,
          body: JSON.stringify({
            model: cloud ? cloud.model : model,
            temperature: 0,
            // A reasoning model spends tokens thinking before it writes the page
            max_tokens: cloud ? 16000 : 3000,
            messages: [{ role: 'user', content: [{ type: 'text', text: PROMPT }, { type: 'image_url', image_url: { url: dataUrl } }] }]
          })
        });
    if (!r.ok) throw new Error(`HTTP ${r.status}: ${(await r.text()).slice(0, 200)}`);
    const json = await r.json();
    if (cloud && !chat) {
      // One text region per paragraph, already in reading order
      return (json.data?.[0]?.text_detections || []).map((d) => d.text_prediction?.text).filter(Boolean).join('\n');
    }
    const choice = json.choices?.[0];
    const text = (choice?.message?.content || '')
      .trim()
      .replace(/^```[a-z]*\n/i, '')
      .replace(/\n```$/, '')
      .trim();
    // Reasoning models can spend the whole token budget thinking and return nothing
    if (!text && choice?.finish_reason === 'length') throw new Error('the model ran out of tokens before answering');
    return tablesToText(text);
  } finally {
    clearTimeout(timer);
    signal.removeEventListener('abort', stop);
  }
}

/**
 * OCR a scanned PDF page by page with a local vision model.
 * onProgress({ total, done, skipped }) after each page; stops quietly when `signal` aborts.
 * Returns the text read so far, each page prefixed with "[Page n]".
 */
export async function ocrPdf(buffer, { base, model, headers, signal, cloud, onProgress }) {
  const doc = mupdf.Document.openDocument(buffer, 'application/pdf');
  const total = doc.countPages();
  const parts = [];
  let done = 0;
  let skipped = 0;
  onProgress({ total, done, skipped });

  for (let i = 0; i < total && !signal.aborted; i++) {
    const page = doc.loadPage(i);
    // 2x = about 144 dpi: sharp enough for print, small enough to keep each request fast
    const pixmap = page.toPixmap(mupdf.Matrix.scale(2, 2), mupdf.ColorSpace.DeviceRGB, false, true);
    try {
      // Hosted endpoints cap the request size, so cloud pages go as JPEG
      const text = cloud
        ? await ocrPage(pixmap.asJPEG(75, false), 'image/jpeg', { signal, cloud })
        : await ocrPage(pixmap.asPNG(), 'image/png', { base, model, headers, signal });
      if (text && !/^\[blank page\]\.?$/i.test(text)) parts.push(`[Page ${i + 1}]\n${text}`);
    } catch (err) {
      if (signal.aborted) break;
      // Nothing worked yet: the setup is wrong (not a vision model, bad request), so fail loudly
      if (done === 0) throw new Error(`${cloud ? 'The OCR service' : 'LM Studio'} could not read page ${i + 1}: ${err.message}`);
      skipped++;
    } finally {
      pixmap.destroy();
      page.destroy();
    }
    done = i + 1;
    onProgress({ total, done, skipped });
  }
  return { text: parts.join('\n\n'), done, total, skipped };
}

/** One PDF page as PNG (for showing a question exactly as printed). Returns null for a missing page. */
export function renderPage(buffer, pageNumber) {
  const doc = mupdf.Document.openDocument(buffer, 'application/pdf');
  if (pageNumber < 1 || pageNumber > doc.countPages()) return null;
  const page = doc.loadPage(pageNumber - 1);
  const pixmap = page.toPixmap(mupdf.Matrix.scale(2, 2), mupdf.ColorSpace.DeviceRGB, false, true);
  try {
    return Buffer.from(pixmap.asPNG());
  } finally {
    pixmap.destroy();
    page.destroy();
  }
}
