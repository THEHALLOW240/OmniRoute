/* Records canvas2d ops from the jsdom harness and rasterizes them to PNG
   so frames can be visually inspected without a browser. Supports the op
   subset the game uses: transforms (translate/scale/flip), rects, paths,
   arcs, strokes, fills, gradients (vertical), fillText (layout ticks). */
'use strict';
const zlib = require('zlib');

function parseColor(s, fallback = [0, 0, 0, 255]) {
  if (typeof s !== 'string') return fallback;
  if (s[0] === '#') {
    let h = s.slice(1);
    if (h.length === 3) h = h.split('').map(c => c + c).join('');
    const n = parseInt(h.slice(0, 6), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255, h.length === 8 ? parseInt(h.slice(6, 8), 16) : 255];
  }
  const m = s.match(/rgba?\(([^)]+)\)/);
  if (m) {
    const p = m[1].split(',').map(Number);
    return [p[0] | 0, p[1] | 0, p[2] | 0, p.length > 3 ? Math.round(p[3] * 255) : 255];
  }
  return fallback;
}

class RecCtx {
  constructor(w, h) {
    this.W = w; this.H = h;
    this.ops = [];
    this.stack = [];
    this.m = [1, 0, 0, 1, 0, 0]; // a b c d e f
    this.fillStyle = '#000'; this.strokeStyle = '#000'; this.lineWidth = 1;
    this.font = '10px monospace'; this.textAlign = 'left';
    this.path = []; this.pathType = null;
  }
  _t(x, y) { const m = this.m; return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; }
  _sr() { return { fs: this.fillStyle, ss: this.strokeStyle, lw: this.lineWidth, font: this.font, ta: this.textAlign }; }
  save() { this.stack.push({ m: this.m.slice(), fs: this._fs, ss: this._ss, lw: this._lw, font: this._f, ta: this._ta }); this.ops.push(['save']); }
  restore() { const st = this.stack.pop(); if (st) { this.m = st.m; this._fs = st.fs; this._ss = st.ss; this._lw = st.lw; this._f = st.font; this._ta = st.ta; } this.ops.push(['restore']); }
  translate(x, y) { const m = this.m; m[4] += m[0] * x + m[2] * y; m[5] += m[1] * x + m[3] * y; }
  scale(x, y) { const m = this.m; m[0] *= x; m[1] *= x; m[2] *= y; m[3] *= y; }
  set fillStyle(v) { this._fs = v; } get fillStyle() { return this._fs; }
  set strokeStyle(v) { this._ss = v; } get strokeStyle() { return this._ss; }
  set lineWidth(v) { this._lw = v; } get lineWidth() { return this._lw; }
  set font(v) { this._f = v; } get font() { return this._f; }
  set textAlign(v) { this._ta = v; } get textAlign() { return this._ta; }
  clearRect(x, y, w, h) { const [x0, y0] = this._t(x, y); const [x1, y1] = this._t(x + w, y + h); this.ops.push(['clear', Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0), Math.abs(y1 - y0)]); }
  fillRect(x, y, w, h) {
    const [x0, y0] = this._t(x, y); const [x1, y1] = this._t(x + w, y + h);
    this.ops.push(['rect', Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0), Math.abs(y1 - y0), this._fs, this.m.slice()]);
  }
  strokeRect(x, y, w, h) {
    const p = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]].map(([a, b]) => this._t(a, b));
    this.ops.push(['polyline', p, this._ss, this._lw, true]);
  }
  beginPath() { this.path = []; this.pathType = null; }
  closePath() { if (this.path.length) this.path.push(this.path[0]); }
  moveTo(x, y) { this.path.push({ t: 'M', p: this._t(x, y) }); }
  lineTo(x, y) { this.path.push({ t: 'L', p: this._t(x, y) }); }
  arc(cx, cy, r, a0, a1) {
    const [X, Y] = this._t(cx, cy);
    const sc = Math.hypot(this.m[0], this.m[1]);
    this.path.push({ t: 'A', c: [X, Y], r: r * sc, a0, a1 });
  }
  fill() {
    // build subpaths; arcs → polygon approximation
    const subs = [[]];
    for (const n of this.path) {
      if (n.t === 'M') { subs.push([n.p]); continue; }
      const cur = subs[subs.length - 1];
      if (n.t === 'L') cur.push(n.p);
      else if (n.t === 'A') {
        const steps = Math.max(8, Math.ceil(Math.abs(n.a1 - n.a0) * n.r / 2));
        for (let i = 0; i <= steps; i++) { const a = n.a0 + (n.a1 - n.a0) * i / steps; cur.push([n.c[0] + Math.cos(a) * n.r, n.c[1] + Math.sin(a) * n.r]); }
      }
    }
    for (const s of subs) if (s.length > 2) this.ops.push(['poly', s, this._fs, this.m.slice()]);
  }
  stroke() {
    const segs = []; let last = null;
    for (const n of this.path) {
      if (n.t === 'M') last = n.p;
      else if (n.t === 'L') { if (last) segs.push([last, n.p]); last = n.p; }
      else if (n.t === 'A') {
        const steps = Math.max(6, Math.ceil(Math.abs(n.a1 - n.a0) * n.r / 3));
        let prev = last || [n.c[0] + Math.cos(n.a0) * n.r, n.c[1] + Math.sin(n.a0) * n.r];
        for (let i = 1; i <= steps; i++) { const a = n.a0 + (n.a1 - n.a0) * i / steps; const p = [n.c[0] + Math.cos(a) * n.r, n.c[1] + Math.sin(a) * n.r]; segs.push([prev, p]); prev = p; }
        last = prev;
      }
    }
    this.ops.push(['lines', segs, this._ss, this._lw]);
  }
  fillText(text, x, y) { const [X, Y] = this._t(x, y); this.ops.push(['text', String(text), X, Y, this._fs, this.font, this.ta]); }
  createLinearGradient(x0, y0, x1, y1) {
    const stops = [];
    const g = { addColorStop(o, c) { stops.push([o, c]); }, _stops: stops, _p0: this._t(x0, y0), _p1: this._t(x1, y1) };
    return g;
  }
}

function rasterize(ops, W, H) {
  const buf = Buffer.alloc(W * H * 4, 0);
  const blend = (i, r, g, b, a) => {
    if (a <= 0) return;
    const na = a / 255, oa = buf[i + 3] / 255;
    const ra = na + oa * (1 - na);
    if (ra <= 0) return;
    buf[i] = Math.round((r * na + buf[i] * oa * (1 - na)) / ra);
    buf[i + 1] = Math.round((g * na + buf[i + 1] * oa * (1 - na)) / ra);
    buf[i + 2] = Math.round((b * na + buf[i + 2] * oa * (1 - na)) / ra);
    buf[i + 3] = Math.round(ra * 255);
  };
  const px = (x, y, c) => { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H) return; blend((y * W + x) * 4, c[0], c[1], c[2], c[3]); };
  const col = (fs) => parseColor(typeof fs === 'string' ? fs : (fs && fs._stops && fs._stops.length ? fs._stops[0][1] : '#000'));
  const rect = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); };
  const poly = (pts, c) => {
    let minY = 1e9, maxY = -1e9;
    for (const p of pts) { minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); }
    minY = Math.max(0, Math.ceil(minY)); maxY = Math.min(H - 1, Math.floor(maxY));
    for (let y = minY; y <= maxY; y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % pts.length];
        if ((y1 <= y && y2 > y) || (y2 <= y && y1 > y)) xs.push(x1 + (y - y1) / (y2 - y1) * (x2 - x1));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) px(x, y, c);
    }
  };
  const line = (x0, y0, x1, y1, c, w) => {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const r = Math.max(0, w / 2 - .4);
    for (let i = 0; i <= steps; i++) {
      const x = x0 + (x1 - x0) * i / steps, y = y0 + (y1 - y0) * i / steps;
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) if (dx * dx + dy * dy <= r * r + .5) px(x + dx, y + dy, c);
    }
  };
  for (const op of ops) {
    switch (op[0]) {
      case 'clear': rect(op[1], op[2], op[3], op[4], [0, 0, 0, 255]); break;
      case 'rect': {
        const c = col(op[5]);
        if (typeof op[5] !== 'string' && op[5] && op[5]._stops) { // vertical gradient fill
          const fs = op[5];
          const g = fs, [gx0, gy0] = g._p0, [gx1, gy1] = g._p1;
          const stops = g._stops;
          for (let y = 0; y < op[4]; y++) {
            const yy = op[2] + y;
            const t = Math.max(0, Math.min(1, (gy1 !== gy0) ? (yy - gy0) / (gy1 - gy0) : 0));
            let cc = parseColor(stops[0][1]);
            for (let s = 1; s < stops.length; s++) {
              if (t >= stops[s - 1][0] && t <= stops[s][0]) {
                const f = (t - stops[s - 1][0]) / Math.max(1e-6, stops[s][0] - stops[s - 1][0]);
                const A = parseColor(stops[s - 1][1]), B = parseColor(stops[s][1]);
                cc = [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f, A[2] + (B[2] - A[2]) * f, 255];
                break;
              }
            }
            for (let x = 0; x < op[3]; x++) px(op[1] + x, yy, cc);
          }
        } else rect(op[1], op[2], op[3], op[4], c);
        break;
      }
      case 'poly': poly(op[1], col(op[2])); break;
      case 'polyline': { const pts = op[1]; const c = col(op[2]); for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; line(a[0], a[1], b[0], b[1], c, op[3]); } break; }
      case 'lines': { const c = col(op[2]); for (const [a, b] of op[1]) line(a[0], a[1], b[0], b[1], c, op[3]); break; }
      case 'text': { /* layout tick only */ const c = col(op[4]); const w = Math.min(140, String(op[1]).length * 6); rect(Math.round(op[2]), Math.round(op[3]) - 7, w, 7, [c[0], c[1], c[2], 200]); break; }
      default: break;
    }
  }
  return buf;
}

function pngEncode(rgba, W, H) {
  const raw = Buffer.alloc((W * 4 + 1) * H);
  for (let y = 0; y < H; y++) { raw[y * (W * 4 + 1)] = 0; rgba.copy(raw, y * (W * 4 + 1) + 1, y * W * 4, (y + 1) * W * 4); }
  const idat = zlib.deflateSync(raw, { level: 6 });
  const crcT = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; crcT[n] = c >>> 0; }
  const crc = b => { let c = 0xffffffff; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const cc = Buffer.alloc(4); cc.writeUInt32BE(crc(td)); return Buffer.concat([len, td, cc]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))]);
}

module.exports = { RecCtx, rasterize, pngEncode };
