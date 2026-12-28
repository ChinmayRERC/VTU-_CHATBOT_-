// The city. A semester is a circuit board, a subject is a tower on it, and a module is a floor whose windows light up as
// it is learned. Drawn on a plain canvas with a small projector of its own: no 3D library.
// World: x and y lie on the board, z goes up, and one unit is about half the width of a tower.
import { calm } from './lib.js';

const TURN = Math.PI * 2, YAW = 0.62, FLAT = 0.56, TALL = 0.83; // how far the board is turned, and how a tilted view squeezes depth and height
const FLOOR = 0.46, SLIT = 0.06;
const FONT = "'Anybody Variable', system-ui, sans-serif";

/* ---------- springs: everything that moves is one of these ---------- */
const spring = (x, k = 120, c = 19) => ({ x, to: x, v: 0, k, c });
const snap = (s) => { s.x = s.to; s.v = 0; };
function step(s, dt) {
  if (s.x === s.to && !s.v) return false;
  s.v += ((s.to - s.x) * s.k - s.v * s.c) * dt;
  s.x += s.v * dt;
  if (Math.abs(s.to - s.x) < 0.0008 && Math.abs(s.v) < 0.008) snap(s);
  return true;
}

/* ---------- eight kinds of tower. Each gives the outline of floor i ---------- */
const ring = (n, r, turn = 0) => Array.from({ length: n }, (_, i) => [Math.cos(turn + (i / n) * TURN) * r, Math.sin(turn + (i / n) * TURN) * r]);
const SHAPES = [
  () => ring(4, 1.28, TURN / 8), // a block
  (i) => ring(6, 1.06, i * 0.17), // a hexagon that twists
  (i) => ring(4, 1.42 - i * 0.15, TURN / 8), // steps
  () => ring(18, 1), // a drum
  (i) => ring(4, 1.2, TURN / 8 + i * 0.2), // a block that twists
  (i) => ring(8, 0.84 + i * 0.08, TURN / 16), // wider at the top
  (i) => ring(4, 1.18, TURN / 8).map(([x, y]) => [x + (i % 2 ? 0.17 : -0.17), y + (i % 2 ? -0.12 : 0.12)]), // shelves
  (i) => ring(3, 1.36, 0.42 + i * 0.09), // a wedge
];
const chance = (a, b, c, d) => { const x = Math.sin(a * 127.1 + b * 311.7 + c * 74.7 + d * 19.3) * 43758.5453; return x - Math.floor(x); }; // the same window gets the same number every time
const room = (p) => Math.min(...p.map(([x, y], i) => { const [a, b] = p[(i + 1) % p.length]; return Math.abs(x * b - y * a) / Math.hypot(a - x, b - y); })); // from the middle of a roof to its nearest edge
const inside = (x, y, p) => { let hit = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > y !== p[j][1] > y && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) hit = !hit; return hit; };

const dark = matchMedia('(prefers-color-scheme: dark)');
const LIT = 'oklch(.9 .17 95)';

export class City {
  /** towers: { id, sign, hue, floors, credits, lit: [0..1 for each floor], ghost, next }. onFrame gets the places for the labels. */
  constructor(canvas, onFrame = () => {}) {
    Object.assign(this, { canvas, onFrame, ctx: canvas.getContext('2d'), towers: [], numeral: '', focus: null, pick: null, hover: null, w: 0, h: 0, faces: [], last: 0, clock: 0 });
    this.yaw = spring(YAW, 70, 9); this.scale = spring(40); this.ax = spring(0); this.ay = spring(0); this.cx = spring(0); this.cy = spring(0);
    this.apart = spring(0, 90, 15); this.board = spring(1); this.power = null; // power: null, or how much of the city is lit during a blackout
    this.wake = this.wake.bind(this);
    this.redraw = () => { this.ink = null; this.wake(); };
    dark.addEventListener('change', this.redraw);
    document.addEventListener('visibilitychange', this.wake);
    document.fonts?.load(`900 40px ${FONT}`).then(this.wake, () => {});
  }
  destroy() {
    cancelAnimationFrame(this.frame); this.frame = 0; this.gone = true;
    dark.removeEventListener('change', this.redraw);
    document.removeEventListener('visibilitychange', this.wake);
  }

  /* ---------- what stands on the board ---------- */
  set({ towers, focus = null, pick = null, numeral = '', power = null }) {
    const old = new Map(this.towers.map((t) => [t.id, t])), fresh = towers.some((t) => !old.has(t.id)), first = !this.towers.length;
    const next = towers.map((t, i) => {
      const was = old.get(t.id);
      old.delete(t.id);
      const out = was || { ...t, x: null, rise: spring(0, 130, 14), lift: spring(0, 200, 13), hop: t.lit.map(() => spring(0, 260, 12)), slide: t.lit.map(() => spring(0, 160, 17)), wait: first || calm() ? i * 0.05 : 0.22 + i * 0.05 };
      t.lit.forEach((n, k) => { if (was && n > was.lit[k]) { out.hop[k].v = 5; } }); // a floor jumps when more of its windows light up
      return Object.assign(out, t, { leaving: false, i });
    });
    old.forEach((t) => { t.leaving = true; }); // the last semester's towers sink into the board first
    this.towers = [...next, ...old.values()];
    this.numeral = numeral; this.focus = focus; this.pick = pick; this.ink = null;
    for (const t of this.towers) {
      t.rise.to = t.leaving || (focus && t.id !== focus) ? 0 : 1;
      t.slide.forEach((s, k) => { s.to = t.id === focus && k === pick ? 1 : 0; });
    }
    this.apart.to = focus ? 1 : 0; this.board.to = focus ? 0 : 1;
    if (power === null) this.power = null; else if (this.power) this.power.to = power; else this.power = Object.assign(spring(1, 14, 7), { to: power });
    if (this.w) this.place(first);
    if (fresh && this.w) this.settled = false;
    this.wake();
  }

  /** How tall the drawing has to be at this width. `free` is false when the height is given (a wide window). */
  measure(w, n, floors, focus) {
    if (focus) return floors * (w < 480 ? 104 : 94) + 70;
    const { rows, row, drop } = this.grid(w, n, floors);
    return rows * row + drop + 8;
  }
  grid(w, n, floors, h) {
    const names = this.fixed ? 6 : 96, high = (s) => s * (FLAT * 2.7 + floors * (FLOOR + SLIT) * TALL) + 12;
    const make = (cols, s) => { const row = high(s) + names; return { cols, rows: Math.ceil(n / cols), cell: w / cols, s, row, drop: n > 1 ? row * 0.2 : 0, names }; };
    if (!h) { const cols = Math.min(n, Math.max(2, Math.min(6, Math.floor(w / (w < 600 ? 116 : 140))))); return make(cols, Math.min((w / cols) * 0.32, 58)); }
    let best;
    for (let cols = 1; cols <= n; cols++) { // the number of columns that makes the towers biggest
      const rows = Math.ceil(n / cols), s = Math.min((w / cols) * 0.3, ((h - 8) / (rows + 0.2) - names - 12) / (FLAT * 2.7 + floors * (FLOOR + SLIT) * TALL), 78);
      if (!best || s > best.s) best = make(cols, s);
    }
    return best;
  }

  /** left: how much of the canvas is under the text column of a wide window */
  resize(w, h, left = 0, wide = false) {
    if (w === this.w && h === this.h && left === this.left && wide === this.wide) return;
    const first = !this.w;
    Object.assign(this, { w, h, left, wide });
    const dpr = Math.min(devicePixelRatio || 1, 2);
    this.dpr = dpr;
    this.canvas.width = Math.round(w * dpr); this.canvas.height = Math.round(h * dpr);
    this.place(first);
    if (first && !calm()) this.towers.forEach((t) => { t.rise.x = 0; });
    this.draw(); // now, or the canvas would be blank for one frame
    this.wake();
  }
  /** Works out where everything belongs. Springs take it there. */
  place(now) {
    const stay = this.towers.filter((t) => !t.leaving), { w, h, wide } = this, rim = this.fixed ? 14 : 0, left = this.left + rim, area = w - left - rim;
    if (!stay.length) return;
    const most = Math.max(...stay.map((t) => t.lit.length)), g = this.grid(area, stay.length, most, wide || this.fixed ? h : 0);
    const mx = left + area / 2, my = h / 2, cos = Math.cos(YAW), sin = Math.sin(YAW);
    stay.forEach((t, i) => {
      const r = Math.floor(i / g.cols), c = i % g.cols, inRow = Math.min(g.cols, stay.length - r * g.cols);
      const sx = left + (c + 0.5 + (g.cols - inRow) / 2) * g.cell, top = wide || this.fixed ? (h - g.rows * g.row - g.drop) / 2 : 4;
      const sy = top + (r + 1) * g.row - g.names - g.s * FLAT * 1.35 + (c % 2 ? g.drop : 0);
      const X = (sx - mx) / g.s, Y = (sy - my) / (g.s * FLAT);
      const at = [X * cos + Y * sin, Y * cos - X * sin];
      if (t.x) { t.x.to = at[0]; t.y.to = at[1]; if (now) { snap(t.x); snap(t.y); } } else { t.x = spring(at[0], 90, 17); t.y = spring(at[1], 90, 17); }
    });
    const f = stay.find((t) => t.id === this.focus);
    let cam = { scale: g.s, ax: mx, ay: my, cx: 0, cy: 0 };
    this.cell = g.cell;
    if (f) {
      const n = f.lit.length, row = wide ? Math.min(140, (h - 24) / (n + 1.3)) : (h - 70) / n, s = wide ? Math.min(area * 0.13, row * 1.08, 124) : Math.min(area * 0.155, row * 0.92);
      cam = { scale: s, ax: left + area * (wide ? 0.29 : 0.235), ay: (h + (n - 1) * row + 2.13 * s) / 2 - 1.08 * s, cx: f.x.to, cy: f.y.to };
      this.row = row; this.pitch = row / (s * TALL); this.namesAt = left + area * (wide ? 0.53 : 0.45);
    }
    for (const [k, v] of Object.entries(cam)) { this[k].to = v; if (now) snap(this[k]); }
  }

  /* ---------- turning it by hand ---------- */
  drag(dx) { this.yaw.to = YAW + Math.max(-1.1, Math.min(1.1, dx * 0.006)); this.yaw.k = 400; this.yaw.c = 40; this.wake(); }
  drop(v) { this.yaw.to = YAW; this.yaw.k = 46; this.yaw.c = 5; this.yaw.v = Math.max(-9, Math.min(9, v * 0.006)); this.wake(); } // it swings back like a toy
  lean(part) { if (!calm() && this.yaw.k !== 400) { this.yaw.to = YAW + part * 0.16; this.wake(); } }
  point(id) { if (this.hover === id) return; this.hover = id; this.towers.forEach((t) => { t.lift.to = t.id === id && !this.focus ? 0.3 : 0; }); this.wake(); }
  at(x, y) { return this.faces.findLast((f) => inside(x, y, f.p)); }

  /* ---------- the loop runs only while something moves ---------- */
  wake() { if (!this.frame && !this.gone && this.w) this.frame = requestAnimationFrame((t) => this.tick(t)); }
  tick(now) {
    this.frame = 0;
    if (document.hidden) { this.last = 0; return; }
    const still = calm(), dt = this.last ? Math.min(0.05, (now - this.last) / 1000) : 1 / 60;
    let moving = false;
    const all = [this.yaw, this.scale, this.ax, this.ay, this.cx, this.cy, this.apart, this.board, ...(this.power ? [this.power] : [])];
    for (const t of this.towers) {
      if (t.wait > 0 && !still) { t.wait -= dt; moving = true; } else all.push(t.rise);
      all.push(t.lift, ...t.hop, ...t.slide, ...(t.x ? [t.x, t.y] : []));
    }
    if (still) all.forEach(snap);
    else for (let left = dt; left > 0.0001; left -= 1 / 120) for (const s of all) if (step(s, Math.min(left, 1 / 120))) moving = true;
    this.towers = this.towers.filter((t) => !(t.leaving && t.rise.x < 0.02));
    const ambient = !still && !this.focus && this.towers.some((t) => t.next) && this.power === null;
    this.clock += dt;
    if (moving || still || now - (this.drawn || 0) > 30) { this.draw(); this.drawn = now; } // the marker alone is drawn 30 times a second at most
    if (moving || ambient) { this.last = now; this.wake(); } else this.last = 0;
  }

  /* ---------- drawing ---------- */
  to(x, y, z = 0) { // world -> screen
    const X = x - this.cx.x, Y = y - this.cy.x, c = this.cos, s = this.sin, k = this.scale.x;
    return [this.ax.x + (X * c - Y * s) * k, this.ay.x + (X * s + Y * c) * k * FLAT - z * k * TALL];
  }
  poly(p, fill, stroke) {
    const { ctx } = this;
    ctx.beginPath();
    p.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.stroke(); }
  }
  line(points, width, style) {
    const { ctx } = this;
    ctx.beginPath();
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.lineWidth = width; ctx.strokeStyle = style; ctx.stroke();
  }
  /** Text lying on the board or on a roof */
  flat(text, x, y, z, size, style, wide = 110) {
    const { ctx, dpr } = this, [sx, sy] = this.to(x, y, z), k = (this.scale.x * size) / 100;
    ctx.save();
    ctx.setTransform(dpr * this.cos * k, dpr * this.sin * k * FLAT, -dpr * this.sin * k, dpr * this.cos * k * FLAT, dpr * sx, dpr * sy);
    ctx.font = `900 100px ${FONT}`; ctx.fontStretch = wide > 120 ? 'ultra-expanded' : 'normal';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = style;
    ctx.fillText(text, 0, 6);
    ctx.restore();
  }

  draw() {
    const { ctx, dpr, w, h } = this;
    if (!w) return;
    this.night = dark.matches || this.power !== null;
    this.ink ||= getComputedStyle(this.canvas).color;
    this.cos = Math.cos(this.yaw.x); this.sin = Math.sin(this.yaw.x);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.lineJoin = 'miter'; ctx.lineCap = 'butt';
    this.faces = [];
    const seen = this.towers.filter((t) => t.x);
    if (this.board.x > 0.01) this.ground(seen);
    const deep = (t) => t.x.x * this.sin + t.y.x * this.cos;
    seen.filter((t) => t.rise.x > 0.01).sort((a, b) => deep(a) - deep(b)).forEach((t) => this.tower(t));
    this.names(seen);
  }

  ground(seen) {
    const { ctx } = this, k = this.scale.x, stay = seen.filter((t) => !t.leaving), fade = this.board.x;
    ctx.globalAlpha = 0.14 * fade;
    if (this.numeral) { const X = ((this.left + (this.w - this.left) * 0.5) - this.ax.to) / k; this.flat(this.numeral, X * Math.cos(YAW), -X * Math.sin(YAW), 0, Math.min(this.h, (this.w - this.left) * 0.9) / k * 1.05, this.ink, 150); }
    // Copper traces from each tower to the next, in 45 degree steps as on a real board
    const route = (a, b) => { const dx = b.x.x - a.x.x, dy = b.y.x - a.y.x, d = Math.min(Math.abs(dx), Math.abs(dy)); return [[a.x.x, a.y.x], [a.x.x + Math.sign(dx) * d, a.y.x + Math.sign(dy) * d], [b.x.x, b.y.x]]; };
    stay.slice(1).forEach((b, i) => {
      const a = stay[i], on = a.lit.some((n) => n) && b.lit.some((n) => n), path = route(a, b);
      const across = (p, q) => { const x = p[1] - q[1], y = q[0] - p[0], n = Math.hypot(x, y); return n ? [x / n, y / n] : null; }, one = across(path[0], path[1]) || across(path[1], path[2]) || [0, 0], two = across(path[1], path[2]) || one, bend = 1 + one[0] * two[0] + one[1] * two[1];
      const aside = [one, [(one[0] + two[0]) / bend, (one[1] + two[1]) / bend], two]; // three parallel traces keep their distance around the corner
      for (const off of [-0.24, 0, 0.24]) { ctx.globalAlpha = (on ? 1 : 0.34) * fade; this.line(path.map(([x, y], n) => this.to(x + aside[n][0] * off, y + aside[n][1] * off)), Math.max(1.5, k * 0.055), on ? LIT : this.ink); }
      if (b.next && !calm()) { // current runs to the tower that is up next
        ctx.globalAlpha = fade; ctx.setLineDash([k * 0.35, k * 2.4]); ctx.lineDashOffset = -this.clock * k * 1.7;
        this.line(path.map(([x, y]) => this.to(x, y)), Math.max(2.5, k * 0.085), this.ink); ctx.setLineDash([]);
      }
    });
    // Short traces that end in a hole
    stay.forEach((t, i) => [[1, 0], [0, 1], [-1, 0], [0, -1]].forEach(([dx, dy], n) => {
      if (chance(i, n, 3, 1) > 0.55) return;
      const long = 2 + chance(i, n, 5, 2) * 1.1, end = [t.x.x + dx * long + dy * 0.5, t.y.x + dy * long + dx * 0.5], [x, y] = this.to(...end);
      ctx.globalAlpha = 0.34 * fade;
      this.line([this.to(t.x.x, t.y.x), this.to(t.x.x + dx * (long - 0.5), t.y.x + dy * (long - 0.5)), [x, y]], Math.max(1.5, k * 0.055), this.ink);
      ctx.beginPath(); ctx.ellipse(x, y, k * 0.12, k * 0.12 * FLAT, 0, 0, TURN); ctx.lineWidth = Math.max(1.5, k * 0.06); ctx.stroke();
    }));
    ctx.globalAlpha = 1;
  }

  paint(hue, shade, ghost) { // shade: 0 for a face turned away from the light, 1 for a roof
    if (ghost) return null;
    const s = Math.round(shade * 14) / 14;
    return this.night ? `oklch(${(0.29 + 0.25 * s).toFixed(3)} ${(0.09 + 0.05 * s).toFixed(3)} ${hue})` : `oklch(${(0.5 + 0.3 * s).toFixed(3)} ${(0.18 - 0.03 * s).toFixed(3)} ${hue})`;
  }
  prism(points, x, y, z, high, side, top, own) {
    const low = points.map(([px, py]) => this.to(x + px, y + py, z)), up = points.map(([px, py]) => this.to(x + px, y + py, z + high));
    points.forEach(([px, py], i) => {
      const j = (i + 1) % points.length, nx = points[j][1] - py, ny = px - points[j][0], len = Math.hypot(nx, ny);
      const right = (nx * this.cos - ny * this.sin) / len, near = (nx * this.sin + ny * this.cos) / len;
      if (near <= 0.001) return;
      const face = [low[i], low[j], up[j], up[i]];
      side(face, 0.42 - right * 0.38 + near * 0.12, i, len);
      if (own) this.faces.push({ p: face, ...own });
    });
    top(up);
    if (own) this.faces.push({ p: up, ...own });
  }

  tower(t) {
    const { ctx } = this, k = this.scale.x, here = t.id === this.focus, grow = Math.max(0, t.rise.x), base = t.lift.x, X = t.x.x, Y = t.y.x;
    const apart = here ? this.apart.x : 0, gap = FLOOR + SLIT, lift = gap + ((this.pitch || gap) - gap) * apart;
    // The chip it stands on: one leg on each side for every credit
    const legs = Math.max(1, Math.min(4, t.credits || 3)), chip = 1.24 * Math.min(1, grow);
    ctx.globalAlpha = Math.min(1, grow * 7);
    for (const [ux, uy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
      for (let n = 0; n < legs; n++) {
        const off = (n - (legs - 1) / 2) * 0.5, q = [[chip, off - 0.09], [chip + 0.26, off - 0.09], [chip + 0.26, off + 0.09], [chip, off + 0.09]].map(([a, b]) => this.to(X + ux * a - uy * b, Y + uy * a + ux * b));
        this.poly(q, this.ink);
      }
    }
    this.prism(ring(4, chip * Math.SQRT2, TURN / 8), X, Y, 0, 0.1, (f) => this.poly(f, 'oklch(.13 .01 285)'), (f) => this.poly(f, 'oklch(.24 .015 285)'), { id: t.id, floor: null });
    const lit = this.power ? this.power.x : null;
    t.lit.forEach((mine, i) => {
      const tall = FLOOR * Math.min(1, Math.max(0, grow * t.lit.length - i)) * (grow > 1 ? grow : 1); // it grows floor by floor
      if (tall < 0.01) return;
      const z = 0.1 + base + i * lift + t.hop[i].x * 0.35, chosen = t.slide[i].x, share = lit ?? mine, gold = mine >= 1 && t.most > 1 && lit === null;
      // a chosen floor slides out towards the reader's left
      const x = X - chosen * 0.42 * this.cos - chosen * 0.1 * this.sin, y = Y + chosen * 0.42 * this.sin - chosen * 0.1 * this.cos;
      ctx.lineWidth = Math.max(1, k * 0.03);
      this.prism(SHAPES[t.shape % SHAPES.length](i), x, y, z, tall, (f, shade, n, len) => {
        this.poly(f, this.paint(t.hue, Math.max(0, Math.min(0.9, shade)), t.ghost) || this.faint(0.08), t.ghost ? this.ink : null);
        const cells = Math.max(1, Math.round(len / 0.44)), on = (u, v) => { const a = [f[0][0] + (f[1][0] - f[0][0]) * u, f[0][1] + (f[1][1] - f[0][1]) * u], b = [f[3][0] + (f[2][0] - f[3][0]) * u, f[3][1] + (f[2][1] - f[3][1]) * u]; return [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v]; };
        if (tall < FLOOR * 0.8) return;
        for (let c = 0; c < cells; c++) {
          const a = (c + 0.17) / cells, b = (c + 0.83) / cells, bright = chance(t.i + 1, i, n, c) < share;
          if (t.ghost && !bright) continue;
          this.poly([on(a, 0.27), on(b, 0.27), on(b, 0.75), on(a, 0.75)], bright ? LIT : this.night ? `oklch(.17 .04 ${t.hue})` : `oklch(.33 .11 ${t.hue})`);
        }
      }, (f) => this.poly(f, gold ? LIT : this.paint(t.hue, chosen > 0.5 ? 1 : 0.94, t.ghost) || this.faint(0.14), t.ghost ? this.ink : null), { id: t.id, floor: here ? i : null });
      const last = i === t.lit.length - 1, under = t.ghost ? this.ink : gold ? 'oklch(.24 .05 60)' : this.night ? `oklch(.93 .05 ${t.hue})` : `oklch(.25 .09 ${t.hue})`;
      const size = Math.min(1.02, room(SHAPES[t.shape % SHAPES.length](i)) * Math.min(1.45, 2.9 / [...String(t.sign)].length));
      if (here && apart > 0.4) { ctx.globalAlpha = Math.min(1, (apart - 0.4) * 2.5); this.flat(String(i + 1), x, y, z + tall, 1.1, under); ctx.globalAlpha = 1; } else if (last && grow > 0.9) this.flat(t.sign, x, y, z + tall, size, under);
      if (here && apart > 0.5) { // a trace leads from the floor to its name
        const [fx, fy] = this.to(x, y, z + FLOOR / 2);
        ctx.globalAlpha = (apart - 0.5) * 2;
        this.line([[fx + k * 1.4, fy], [this.namesAt - 6, fy]], 2, this.ink);
        ctx.beginPath(); ctx.arc(fx + k * 1.4, fy, 4, 0, TURN); ctx.fillStyle = this.ink; ctx.fill();
        ctx.globalAlpha = 1;
      }
    });
    if (t.next && !here && grow > 0.95 && this.board.x > 0.5) this.marker(X, Y, 0.1 + base + t.lit.length * gap + 0.95 + (calm() ? 0 : Math.sin(this.clock * 2.2) * 0.1));
    ctx.globalAlpha = 1;
  }
  faint(a) { return `color-mix(in srgb, ${this.ink} ${a * 100}%, transparent)`; }
  /** The spinning marker over the subject that is up next */
  marker(x, y, z) {
    const mid = ring(4, 0.3, calm() ? 0.3 : this.clock * 1.5), top = this.to(x, y, z + 0.5), low = this.to(x, y, z - 0.5);
    mid.forEach(([px, py], i) => {
      const [qx, qy] = mid[(i + 1) % 4], nx = qy - py, ny = px - qx, near = nx * this.sin + ny * this.cos, right = nx * this.cos - ny * this.sin;
      if (near <= 0) return;
      const a = this.to(x + px, y + py, z), b = this.to(x + qx, y + qy, z), L = right < 0 ? 0.97 : 0.8;
      this.poly([top, a, b], `oklch(${L} .15 95)`); this.poly([low, a, b], `oklch(${L - 0.16} .15 85)`);
    });
  }

  names(seen) {
    const k = this.scale.x, out = [];
    for (const t of seen) {
      if (t.leaving) continue;
      const [x, y] = this.to(t.x.x, t.y.x);
      out.push({ id: t.id, x, y: y + k * FLAT * 1.35 + 14, show: this.board.x * Math.min(1, t.rise.x) });
      if (t.id === this.focus) t.lit.forEach((_, i) => { const [, fy] = this.to(t.x.x, t.y.x, 0.1 + i * (FLOOR + SLIT + ((this.pitch || 0) - FLOOR - SLIT) * this.apart.x) + FLOOR / 2); out.push({ id: t.id, floor: i, x: this.namesAt, y: fy, show: Math.max(0, this.apart.x * 2 - 1) }); });
    }
    this.onFrame(out, this);
  }
}
