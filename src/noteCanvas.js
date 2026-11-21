export const MAX_NOTE_POINTS = 4096;
export const HUION_MAX_PRESSURE = 8192;

export function normalizedPressure(value, maxPressure = HUION_MAX_PRESSURE) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric) || numeric <= 0) return 0;
  return Math.min(1, numeric / Math.max(1, Number(maxPressure) || HUION_MAX_PRESSURE));
}

export function appendStrokePoint(stroke, point) {
  if (!stroke || !Number.isFinite(point?.x) || !Number.isFinite(point?.y)) return stroke;
  return {
    ...stroke,
    points: [...stroke.points, point]
  };
}

/** Commit an immutable copy. Resetting a live input ref can never clear this stroke. */
export function commitStroke(strokes, stroke) {
  if (!stroke || !stroke.points?.length) return strokes;
  const committed = {
    ...stroke,
    points: stroke.points.map((p) => ({ ...p }))
  };
  return [...strokes, committed];
}

export function undoStroke(strokes, redoStack) {
  if (!strokes.length) return { strokes, redoStack };
  return {
    strokes: strokes.slice(0, -1),
    redoStack: [...redoStack, strokes[strokes.length - 1]]
  };
}

export function redoStroke(strokes, redoStack) {
  if (!redoStack.length) return { strokes, redoStack };
  return {
    strokes: [...strokes, redoStack[redoStack.length - 1]],
    redoStack: redoStack.slice(0, -1)
  };
}

export function parseStoredStrokes(raw, maxPoints = MAX_NOTE_POINTS) {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.slice(0, 400).flatMap((s) => {
      if (!s || typeof s.id !== 'string' || !Array.isArray(s.points)) return [];
      const points = s.points.filter(
        (p) =>
          p &&
          Number.isFinite(p.x) &&
          Number.isFinite(p.y) &&
          Math.abs(p.x) < 1_000_000 &&
          Math.abs(p.y) < 1_000_000
      );
      if (!points.length) return [];
      return [{
        id: s.id,
        source: s.source === 'huion' ? 'huion' : 'pointer',
        color: typeof s.color === 'string' ? s.color.slice(0, 30) : '#0f172a',
        width: Number.isFinite(s.width) ? Math.min(48, Math.max(0.5, s.width)) : 2,
        penType: typeof s.penType === 'string' ? s.penType : 'fountain',
        speed: Number.isFinite(s.speed) ? Math.min(10, Math.max(1, Math.round(s.speed))) : 5,
        points: points.slice(-maxPoints).map((p) => ({
          x: p.x,
          y: p.y,
          pressure: Number.isFinite(p.pressure) ? p.pressure : 4096,
          ...(Number.isFinite(p.t) ? { t: p.t } : {})
        }))
      }];
    });
  } catch {
    return [];
  }
}

export function configureCanvas(canvas, width, height, dpr) {
  const pixelWidth = Math.max(1, Math.round(width * dpr));
  const pixelHeight = Math.max(1, Math.round(height * dpr));
  if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
  if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  const ctx = canvas.getContext('2d');
  // setTransform resets any scale left by an earlier resize; scale() would accumulate.
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

export function drawStroke(ctx, stroke, penStyles, maxPressure = HUION_MAX_PRESSURE) {
  if (!stroke?.points?.length) return 0;
  const style = penStyles[stroke.penType] || penStyles.fountain || Object.values(penStyles)[0];
  const points = stroke.points;

  ctx.save();
  ctx.globalAlpha = stroke.penType === 'eraser' ? 1 : style.opacity;
  ctx.fillStyle = stroke.color;
  ctx.strokeStyle = stroke.color;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.setLineDash(stroke.penType === 'dashed' ? [8, 5] : []);

  if (points.length === 1) {
    const p = points[0];
    const width = stroke.width * (0.6 + normalizedPressure(p.pressure, maxPressure) * 1.4);
    ctx.beginPath();
    ctx.arc(p.x, p.y, Math.max(0.5, width / 2), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return 1;
  }

  for (let i = 1; i < points.length; i++) {
    const previous = points[i - 1];
    const current = points[i];
    ctx.lineWidth = stroke.width * (0.6 + normalizedPressure(current.pressure, maxPressure) * 1.4);
    ctx.beginPath();
    ctx.moveTo(previous.x, previous.y);
    ctx.lineTo(current.x, current.y);
    ctx.stroke();
  }
  ctx.restore();
  return points.length - 1;
}

export function renderStrokeHistory(canvas, strokes, rectangle, dpr, penStyles, penTypes) {
  if (rectangle.width <= 0 || rectangle.height <= 0) return 0;
  const ctx = configureCanvas(canvas, rectangle.width, rectangle.height, dpr);
  ctx.clearRect(0, 0, rectangle.width, rectangle.height);
  let segments = 0;
  for (const stroke of strokes) segments += drawStroke(ctx, stroke, penStyles, penTypes);
  return segments;
}
