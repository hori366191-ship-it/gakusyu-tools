#!/usr/bin/env node
'use strict';

/**
 * app17 v2 絵と古文字の乖離監査（Stage 0 原形絵 vs Stage 1 直後の古文字・全1026字）
 *
 * - site/app17 の v2 データ＋engine.js を VM 上で読み込み、全1026字について
 *   Stage 0（原形絵: illustrationSvg / illustrationParts）・
 *   Stage 1（直後の古文字: 単一761 + 部品古文字265）・後段階（次時代 eras[1] / 現代漢字 s2）を
 *   200×200 空間で実インク計測する。
 * - シルエット類似度（24×24 グリッドへ点を投影→セル被覆を二値化→3×3 平滑化し、
 *   位置維持グリッド（200×200 空間）と BBox 正規化グリッドの合成コサイン類似度）と
 *   BBox 指標（IoU / 幅比 / 高比 / 縦横比差 / 中心距離 / 枠外はみ出し）を算出し、
 *   S（描き直し必須）/ A（座標・サイズ調整で解消可能）/ OK に分類する。
 * - キャリブレーション確認（2026-12）: 復・暴・視・往・務 → S（後段階寄り）、気・奏・尊・化・値・姉・湖・暗 → OK、
 *   山・木・月 → OK、日 → A、十・一 → S（thinStage1）。復の sim1≈0.33 / laterBias≈+0.23、
 *   良好な象形の sim1≈0.66〜0.75 が確認できる境界。
 *
 * 使い方:
 *   node scripts/app17/audit-origin-stage1.cjs --json-out scripts/app17/origin-stage1-audit.json --md docs/app17-絵と古文字の乖離監査.md
 *   node scripts/app17/audit-origin-stage1.cjs --json-out out.json --md -
 *   node scripts/app17/audit-origin-stage1.cjs --md docs/app17-絵と古文字の乖離監査.md
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const {
  parseViewBox, samplePath, parseTransform, parseAttrs, mul, pt, IDENTITY
} = require('./svg-bbox.cjs');

const ROOT = path.resolve(__dirname, '..', '..');
const APP_DIR = path.join(ROOT, 'site', 'app17');
const NS = 'http://www.w3.org/2000/svg';

const STAGE_BOX = { x: 16, y: 16, w: 168, h: 168 };
const SPACE = 200;
const GRID = 24;
const GRID_CELL = SPACE / GRID;
const MAX_POINTS_PER_SOURCE = 24000;

// ---------- ランク分類のしきい値 ----------
const RANK_TH = {
  laterBiasA: 0.08,
  silLtForLater: 0.65,
  laterBiasB: 0.14,
  silLtForLaterB: 0.60,
  slimWidthRatio: 0.48,
  slimAspectDiff: 2.0,
  slimLaterBias: 0.02,
  shapeSilLt: 0.30,
  shapeSilLtAsp: 0.42,
  shapeAspectDiff: 2.3,
  oobLt: 4,
  centerDistLt: 18,
  iouLt: 0.48,
  widthRatioLo: 0.58,
  widthRatioHi: 1.55,
  heightRatioLo: 0.65,
  heightRatioHi: 1.45,
  aspectDiffLt: 1.75
};

const REPRESENTATIVE_CHARS = ['復', '暴', '視', '往', '務', '気', '奏', '尊', '化', '年', '十', '値', '姉', '湖', '暗', '山', '木', '日', '月'];

// ---------- 数値ユーティリティ ----------
function r2(v) { return Math.round(v * 100) / 100; }
function r3(v) { return Math.round(v * 1000) / 1000; }
function r4(v) { return Math.round(v * 10000) / 10000; }
function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
function numOr(v, fallback) { return (typeof v === 'number' && Number.isFinite(v)) ? v : fallback; }
function fmt(v, digits) {
  const d = (typeof digits === 'number') ? digits : 2;
  return (typeof v === 'number' && Number.isFinite(v)) ? v.toFixed(d) : '-';
}

// ---------- VM 上の site/app17 読み込み ----------
function createFakeDocument() {
  class FakeElement {
    constructor(tagName) {
      this.tagName = tagName;
      this.attributes = Object.create(null);
      this.children = [];
      this.parentNode = null;
      this._innerHTML = '';
    }
    setAttribute(name, value) { this.attributes[name] = String(value); }
    getAttribute(name) { return Object.prototype.hasOwnProperty.call(this.attributes, name) ? this.attributes[name] : null; }
    hasAttribute(name) { return Object.prototype.hasOwnProperty.call(this.attributes, name); }
    removeAttribute(name) { delete this.attributes[name]; }
    appendChild(child) { if (child) { child.parentNode = this; this.children.push(child); } return child; }
    get innerHTML() { return this._innerHTML; }
    set innerHTML(v) { this._innerHTML = String(v); }
    get firstChild() { return this.children[0] || null; }
    removeChild(child) {
      const idx = this.children.indexOf(child);
      if (idx >= 0) { this.children.splice(idx, 1); child.parentNode = null; }
      return child;
    }
    querySelectorAll() { return []; }
  }
  return {
    createElementNS(ns, tag) { return new FakeElement(tag); },
    createElement(tag) { return new FakeElement(tag); }
  };
}

let cachedApp = null;

function loadApp() {
  if (cachedApp) return cachedApp;
  const indexHtml = fs.readFileSync(path.join(APP_DIR, 'index.html'), 'utf8');
  const scriptRegex = /<script\s+src="\.\/((?:data\/[^"]+|kanji-data|morph|v2\/[^"]+)\.js)"><\/script>/g;
  const matched = [];
  let m;
  while ((m = scriptRegex.exec(indexHtml)) !== null) matched.push(m[1]);
  const doc = createFakeDocument();
  const ctx = {
    window: {}, document: doc, console,
    Math, Number, String, Array, Object, JSON, Set, Map, RegExp, parseFloat, parseInt, isNaN, isFinite
  };
  ctx.globalThis = ctx;
  ctx.self = ctx.window;
  vm.createContext(ctx);
  for (const rel of matched) {
    vm.runInContext(fs.readFileSync(path.join(APP_DIR, rel), 'utf8'), ctx, { filename: rel });
  }
  const win = ctx.window;
  const engine = win.APP17V2Engine;
  const items = win.KANJI_ORIGIN_DATA.items;
  const v1ByChar = Object.create(null);
  for (const it of items) v1ByChar[it.char] = it;
  cachedApp = {
    win, doc, engine,
    items,
    glyphs: win.APP17_V2_ANCIENT_GLYPHS || {},
    v1ByChar,
    scriptFiles: matched
  };
  return cachedApp;
}

// ---------- DOM 探索 ----------
function findAll(node, pred, out) {
  const acc = out || [];
  if (!node) return acc;
  if (pred(node)) acc.push(node);
  if (Array.isArray(node.children)) {
    for (const ch of node.children) findAll(ch, pred, acc);
  }
  return acc;
}

// ---------- 配置（placement） ----------
// { markup, viewBox, x, y, w, h, par, matrix, clip }
function placementFromEl(el, matrix) {
  const x = Number(el.getAttribute('x')) || 0;
  const y = Number(el.getAttribute('y')) || 0;
  const w = Number(el.getAttribute('width')) || 0;
  const h = Number(el.getAttribute('height')) || 0;
  const viewBox = el.getAttribute('viewBox') || '0 0 200 200';
  const par = el.getAttribute('preserveAspectRatio') || 'xMidYMid meet';
  let markup = el.innerHTML || '';
  if (!markup && el.children && el.children.length) {
    markup = el.children.map((c) => c.innerHTML || '').join('');
  }
  return { markup, viewBox, x, y, w, h, par, matrix: matrix || IDENTITY, clip: true };
}

function collectSvgPlacements(node, matrix, out) {
  const acc = out || [];
  const m = matrix || IDENTITY;
  const children = node && Array.isArray(node.children) ? node.children : [];
  for (const ch of children) {
    const tag = String(ch.tagName || '').toLowerCase();
    const tr = ch.getAttribute ? ch.getAttribute('transform') : null;
    const cm = tr ? mul(m, parseTransform(tr)) : m;
    if (tag === 'svg') {
      acc.push(placementFromEl(ch, cm));
    } else {
      collectSvgPlacements(ch, cm, acc);
    }
  }
  return acc;
}

// Stage 指定のセル（data-stage）配下の nested <svg> を、祖先 transform 込みで収集
function collectStagePlacements(rootEl, stageIndex, out) {
  const acc = out || [];
  const target = String(stageIndex);
  const walk = (node, mat, inStage) => {
    const children = node && Array.isArray(node.children) ? node.children : [];
    for (const ch of children) {
      const tag = String(ch.tagName || '').toLowerCase();
      const tr = ch.getAttribute ? ch.getAttribute('transform') : null;
      const cm = tr ? mul(mat, parseTransform(tr)) : mat;
      const ds = ch.getAttribute ? ch.getAttribute('data-stage') : null;
      const inS = inStage || (ds !== null && ds === target);
      if (tag === 'svg') {
        if (inS) acc.push(placementFromEl(ch, cm));
        continue;
      }
      walk(ch, cm, inS);
    }
  };
  walk(rootEl, IDENTITY, false);
  return acc;
}

// ---------- Stage 0（原形絵） ----------
function getStage0Placements(app, entry) {
  if (!entry) return null;
  if (typeof entry.illustrationSvg === 'string' && entry.illustrationSvg.trim()) {
    return [{
      markup: entry.illustrationSvg,
      viewBox: '0 0 200 200',
      x: 0, y: 0, w: SPACE, h: SPACE,
      par: 'none',
      matrix: IDENTITY,
      clip: false
    }];
  }
  if (Array.isArray(entry.illustrationParts) && entry.illustrationParts.length) {
    const container = app.doc.createElementNS(NS, 'g');
    try {
      app.engine.buildIllustrationParts(container, entry.illustrationParts);
    } catch (e) {
      return null;
    }
    const out = collectSvgPlacements(container, IDENTITY, []);
    return out.length ? out : null;
  }
  return null;
}

// ---------- Stage 1 / 後段階（古文字） ----------
function singleEraPlacements(era, fallbackViewBox) {
  const markup = (era && typeof era.markup === 'string') ? era.markup : '';
  const viewBox = (era && era.viewBox) || fallbackViewBox || '0 0 300 300';
  return [{
    markup,
    viewBox,
    x: STAGE_BOX.x, y: STAGE_BOX.y, w: STAGE_BOX.w, h: STAGE_BOX.h,
    par: 'xMidYMid meet',
    matrix: IDENTITY,
    clip: true
  }];
}

function renderStagePlacements(app, char, stageIndex) {
  const { engine, doc, v1ByChar } = app;
  const entry = engine.getV2Entry(char);
  if (!entry) return null;
  let plan;
  try { plan = engine.buildStagePlan(entry); } catch (e) { return null; }
  if (!plan || !Array.isArray(plan.stops) || !plan.stops.length) return null;
  const p = plan.stops[Math.min(stageIndex, plan.stops.length - 1)];
  const svg = doc.createElementNS(NS, 'svg');
  let renderer;
  try {
    renderer = engine.createStageRenderer(svg, entry, v1ByChar[char]);
  } catch (e) { return null; }
  if (!renderer || typeof renderer.draw !== 'function') return null;
  try { renderer.draw(p); } catch (e) { return null; }
  const out = collectStagePlacements(svg, stageIndex, []);
  return out.length ? out : null;
}

function eraPlacements(app, char, era, eraIndex, fallbackViewBox) {
  if (!era) return null;
  const isComposite = Array.isArray(era.parts) && era.parts.length > 0;
  if (isComposite) {
    const pl = renderStagePlacements(app, char, eraIndex + 1);
    if (pl) return pl;
  }
  if (typeof era.markup === 'string' && era.markup.trim()) {
    return singleEraPlacements(era, fallbackViewBox);
  }
  return null;
}

// ---------- 現代漢字（KanjiVG s2: 0..100 → 16..184） ----------
function modernPlacement(v1Item) {
  if (!v1Item || !Array.isArray(v1Item.strokes)) return null;
  const s = STAGE_BOX.w / 100;
  const out = [];
  for (const st of v1Item.strokes) {
    if (!st || !Array.isArray(st.s2)) continue;
    for (const p of st.s2) {
      if (!Array.isArray(p) || !Number.isFinite(p[0]) || !Number.isFinite(p[1])) continue;
      out.push([STAGE_BOX.x + p[0] * s, STAGE_BOX.y + p[1] * s]);
    }
  }
  return out.length ? out : null;
}

// ---------- SVG マークアップの点サンプリング ----------
function sampleMarkupPoints(markup, onPt) {
  if (!markup) return;
  const stack = [IDENTITY];
  const tagRe = /<\/?([a-zA-Z0-9:_-]+)([^>]*?)(\/?)>/g;
  let mm;
  const lineStep = 3;
  const emitSeg = (fn, x0, y0, x1, y1) => {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.sqrt(dx * dx + dy * dy);
    const n = Math.max(1, Math.ceil(len / lineStep));
    for (let i = 0; i <= n; i++) {
      fn(x0 + dx * (i / n), y0 + dy * (i / n));
    }
  };
  while ((mm = tagRe.exec(markup)) !== null) {
    const full = mm[0];
    const tag = String(mm[1]).toLowerCase();
    const attrStr = mm[2];
    const selfClose = mm[3] === '/';
    if (full.startsWith('</')) {
      if (stack.length > 1) stack.pop();
      continue;
    }
    const attrs = parseAttrs(attrStr);
    const curM = mul(stack[stack.length - 1], parseTransform(attrs.transform));
    if (!selfClose) stack.push(curM);
    const emit = (x, y) => {
      if (!Number.isFinite(x) || !Number.isFinite(y)) return;
      const p = pt(curM, x, y);
      onPt(p[0], p[1]);
    };
    if (tag === 'path' && attrs.d) {
      samplePath(attrs.d, curM, onPt);
    } else if (tag === 'circle') {
      const cx = +attrs.cx || 0, cy = +attrs.cy || 0, r = +attrs.r || 0;
      const n = Math.max(16, Math.min(160, Math.ceil((2 * Math.PI * r) / lineStep)));
      for (let a = 0; a < n; a++) {
        const ang = (a / n) * Math.PI * 2;
        emit(cx + r * Math.cos(ang), cy + r * Math.sin(ang));
      }
    } else if (tag === 'ellipse') {
      const cx = +attrs.cx || 0, cy = +attrs.cy || 0, rx = +attrs.rx || 0, ry = +attrs.ry || 0;
      const per = Math.PI * (rx + ry);
      const n = Math.max(16, Math.min(160, Math.ceil(per / lineStep)));
      for (let a = 0; a < n; a++) {
        const ang = (a / n) * Math.PI * 2;
        emit(cx + rx * Math.cos(ang), cy + ry * Math.sin(ang));
      }
    } else if (tag === 'rect') {
      const x = +attrs.x || 0, y = +attrs.y || 0;
      const w = +attrs.width || 0, h = +attrs.height || 0;
      emitSeg(emit, x, y, x + w, y);
      emitSeg(emit, x + w, y, x + w, y + h);
      emitSeg(emit, x + w, y + h, x, y + h);
      emitSeg(emit, x, y + h, x, y);
    } else if (tag === 'line') {
      emitSeg(emit, +attrs.x1 || 0, +attrs.y1 || 0, +attrs.x2 || 0, +attrs.y2 || 0);
    } else if (tag === 'polygon' || tag === 'polyline') {
      const nums = String(attrs.points || '').trim().split(/[\s,]+/).filter(Boolean).map(Number);
      for (let k = 0; k + 3 < nums.length; k += 2) {
        emitSeg(emit, nums[k], nums[k + 1], nums[k + 2], nums[k + 3]);
      }
      if (tag === 'polygon' && nums.length >= 4) {
        emitSeg(emit, nums[nums.length - 2], nums[nums.length - 1], nums[0], nums[1]);
      }
    }
  }
}

function samplePlacementPoints(pl, onPt) {
  const vb = parseViewBox(pl.viewBox);
  const par = pl.par || 'xMidYMid meet';
  let sx, sy, ox, oy;
  if (par === 'none') {
    sx = vb.w > 0 ? pl.w / vb.w : 1;
    sy = vb.h > 0 ? pl.h / vb.h : 1;
    ox = pl.x - vb.x * sx;
    oy = pl.y - vb.y * sy;
  } else {
    const s = Math.min(vb.w > 0 ? pl.w / vb.w : 1, vb.h > 0 ? pl.h / vb.h : 1);
    sx = s; sy = s;
    ox = pl.x + (pl.w - vb.w * s) / 2 - vb.x * s;
    oy = pl.y + (pl.h - vb.h * s) / 2 - vb.y * s;
  }
  const matrix = pl.matrix || IDENTITY;
  const clip = pl.clip !== false;
  sampleMarkupPoints(pl.markup, (px, py) => {
    if (clip && (px < vb.x || px > vb.x + vb.w || py < vb.y || py > vb.y + vb.h)) return;
    const X = ox + px * sx;
    const Y = oy + py * sy;
    const q = pt(matrix, X, Y);
    if (!Number.isFinite(q[0]) || !Number.isFinite(q[1])) return;
    onPt(q[0], q[1]);
  });
}

// ---------- グリッド・シルエット類似度 ----------
function blur3(vec) {
  const out = new Float64Array(GRID * GRID);
  for (let y = 0; y < GRID; y++) {
    for (let x = 0; x < GRID; x++) {
      let sum = 0;
      for (let dy = -1; dy <= 1; dy++) {
        const yy = y + dy;
        if (yy < 0 || yy >= GRID) continue;
        for (let dx = -1; dx <= 1; dx++) {
          const xx = x + dx;
          if (xx < 0 || xx >= GRID) continue;
          sum += vec[yy * GRID + xx];
        }
      }
      out[y * GRID + x] = sum;
    }
  }
  return out;
}

function cosine(a, b) {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) {
    const va = a[i], vb = b[i];
    dot += va * vb;
    na += va * va;
    nb += vb * vb;
  }
  if (na <= 0 || nb <= 0) return 0;
  return dot / Math.sqrt(na * nb);
}

function pointsBBox(pts) {
  if (!pts || !pts.length) return null;
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const p of pts) {
    if (p[0] < minX) minX = p[0];
    if (p[0] > maxX) maxX = p[0];
    if (p[1] < minY) minY = p[1];
    if (p[1] > maxY) maxY = p[1];
  }
  return { x: minX, y: minY, w: Math.max(0.1, maxX - minX), h: Math.max(0.1, maxY - minY) };
}

function buildShape(pts) {
  if (!pts || !pts.length) return null;
  const bbox = pointsBBox(pts);
  const pos = new Float64Array(GRID * GRID);
  const norm = new Float64Array(GRID * GRID);
  for (const p of pts) {
    const x = p[0], y = p[1];
    const gx = Math.floor(x / GRID_CELL);
    const gy = Math.floor(y / GRID_CELL);
    if (gx >= 0 && gx < GRID && gy >= 0 && gy < GRID) pos[gy * GRID + gx] += 1;
    const nx = bbox.w > 0 ? (x - bbox.x) / bbox.w : 0.5;
    const ny = bbox.h > 0 ? (y - bbox.y) / bbox.h : 0.5;
    const sx = clamp(Math.floor(nx * GRID), 0, GRID - 1);
    const sy = clamp(Math.floor(ny * GRID), 0, GRID - 1);
    norm[sy * GRID + sx] += 1;
  }
  // セル被覆（0/1）へ二値化してから 3×3 平滑化する（サンプリング密度差・線の太さ差を吸収）
  for (let i = 0; i < pos.length; i++) {
    if (pos[i] > 0) pos[i] = 1;
    if (norm[i] > 0) norm[i] = 1;
  }
  return { bbox, pos: blur3(pos), norm: blur3(norm), pointCount: pts.length };
}

function silhouetteSim(a, b) {
  if (!a || !b) return 0;
  const cp = cosine(a.pos, b.pos);
  const cn = cosine(a.norm, b.norm);
  return clamp(0.5 * cp + 0.5 * cn, 0, 1);
}

function bboxIoU(a, b) {
  if (!a || !b) return 0;
  const ax1 = a.x, ay1 = a.y, ax2 = a.x + a.w, ay2 = a.y + a.h;
  const bx1 = b.x, by1 = b.y, bx2 = b.x + b.w, by2 = b.y + b.h;
  const ix = Math.max(0, Math.min(ax2, bx2) - Math.max(ax1, bx1));
  const iy = Math.max(0, Math.min(ay2, by2) - Math.max(ay1, by1));
  const inter = ix * iy;
  const union = Math.max(1e-9, a.w * a.h + b.w * b.h - inter);
  return clamp(inter / union, 0, 1);
}

function bboxCenterDist(a, b) {
  if (!a || !b) return 0;
  const ax = a.x + a.w / 2, ay = a.y + a.h / 2;
  const bx = b.x + b.w / 2, by = b.y + b.h / 2;
  return Math.sqrt((ax - bx) * (ax - bx) + (ay - by) * (ay - by));
}

function outOfBounds(b) {
  if (!b) return 0;
  return Math.max(0, -b.x, -b.y, b.x + b.w - SPACE, b.y + b.h - SPACE);
}

function aspectDiff(a, b) {
  if (!a || !b) return 1;
  const ar0 = a.w / Math.max(1e-6, a.h);
  const ar1 = b.w / Math.max(1e-6, b.h);
  if (!(ar0 > 0) || !(ar1 > 0)) return 1;
  return Math.max(ar0 / ar1, ar1 / ar0);
}

function isThinStage1(b) {
  if (!b) return false;
  const shortSide = Math.min(b.w, b.h);
  const longSide = Math.max(b.w, b.h);
  if (shortSide >= 22) return false;
  return (longSide / Math.max(1e-6, shortSide)) >= 5.5;
}

function collectPoints(placements) {
  if (!placements || !placements.length) return null;
  let pts = [];
  for (const pl of placements) {
    if (!pl || !pl.markup) continue;
    samplePlacementPoints(pl, (x, y) => pts.push([x, y]));
    if (pts.length > MAX_POINTS_PER_SOURCE) {
      const stride = Math.ceil(pts.length / MAX_POINTS_PER_SOURCE);
      const sub = [];
      for (let i = 0; i < pts.length; i += stride) sub.push(pts[i]);
      pts = sub;
    }
  }
  return pts.length ? pts : null;
}

// ---------- ランク分類 ----------
function classifyMetrics(metrics) {
  const m = metrics || {};
  const reasons = [];
  if (m.missingOrigin === true) {
    reasons.push('原形絵欠損');
    return { rank: 'S', reasons };
  }
  const sil = numOr(m.silSimStage1, 1);
  const laterBias = numOr(m.laterBias, 0);
  const asp = numOr(m.aspectRatioDiff, 1);
  const wr = numOr(m.widthRatio, 1);
  const hr = numOr(m.heightRatio, 1);
  const iou = numOr(m.bboxIoU, 1);
  const oob = numOr(m.outOfBounds0, 0);
  const cdist = numOr(m.centerDist, 0);
  const thin = m.thinStage1 === true;
  const hasLater = m.hasLaterEra === true;

  // --- S: 後段階寄り ---
  let laterS = false;
  if (hasLater && laterBias >= RANK_TH.laterBiasA && sil < RANK_TH.silLtForLater) laterS = true;
  if (laterBias >= RANK_TH.laterBiasB && sil < RANK_TH.silLtForLaterB) laterS = true;
  if (hasLater && wr < RANK_TH.slimWidthRatio && asp >= RANK_TH.slimAspectDiff && laterBias >= RANK_TH.slimLaterBias) laterS = true;
  if (laterS) reasons.push('後段階寄り');

  // --- S: 形状不一致 ---
  let shapeS = false;
  if (!thin) {
    if (sil < RANK_TH.shapeSilLt) shapeS = true;
    if (sil < RANK_TH.shapeSilLtAsp && asp >= RANK_TH.shapeAspectDiff) shapeS = true;
  }
  if (shapeS) reasons.push('形状不一致');

  if (laterS || shapeS) return { rank: 'S', reasons };

  // --- A: 座標・サイズ・位置・縦横比・枠外ズレ ---
  if (oob > RANK_TH.oobLt) reasons.push('枠外はみ出し');
  if (cdist >= RANK_TH.centerDistLt) reasons.push('中心ズレ');
  if (!thin) {
    if (iou < RANK_TH.iouLt || wr < RANK_TH.widthRatioLo || wr > RANK_TH.widthRatioHi ||
      hr < RANK_TH.heightRatioLo || hr > RANK_TH.heightRatioHi || asp >= RANK_TH.aspectDiffLt) {
      reasons.push('サイズ・縦横比ズレ');
    }
  }
  if (reasons.length) return { rank: 'A', reasons };
  return { rank: 'OK', reasons };
}

// ---------- 1字の計測 ----------
function analyzeChar(app, item) {
  const { engine, glyphs, v1ByChar } = app;
  const char = item.char;
  const grade = Number(item.grade) || 0;
  const entry = engine.getV2Entry(char);
  const g = glyphs[char] || null;

  let eras = [];
  if (g && Array.isArray(g.eras) && g.eras.length) eras = g.eras.slice();
  else if (g && typeof g.markup === 'string' && g.markup.trim()) eras = [g];
  const era0 = eras[0] || null;
  const isComposite = Boolean(era0 && Array.isArray(era0.parts) && era0.parts.length > 0);
  const stage1Kind = isComposite ? 'composite' : 'single';
  const glyphViewBox = (g && g.viewBox) || (era0 && era0.viewBox) || '0 0 300 300';

  // Stage 0
  const stage0Pl = getStage0Placements(app, entry);
  const stage0Pts = collectPoints(stage0Pl);
  const stage0 = stage0Pts ? buildShape(stage0Pts) : null;

  // Stage 1
  const stage1Pl = eraPlacements(app, char, era0, 0, glyphViewBox);
  const stage1Pts = collectPoints(stage1Pl);
  const stage1 = stage1Pts ? buildShape(stage1Pts) : null;

  // 後段階（次時代 eras[1]）
  let laterShape = null;
  let hasLaterEra = false;
  let laterEra = null;
  if (eras.length >= 2 && eras[1]) {
    laterEra = eras[1];
    hasLaterEra = true;
    const laterPl = eraPlacements(app, char, laterEra, 1, glyphViewBox);
    const laterPts = collectPoints(laterPl);
    laterShape = laterPts ? buildShape(laterPts) : null;
  }

  // 現代漢字（KanjiVG s2）
  const modernPts = modernPlacement(v1ByChar[char]);
  const modernShape = modernPts ? buildShape(modernPts) : null;

  const s0Box = stage0 ? stage0.bbox : null;
  const s1Box = stage1 ? stage1.bbox : null;

  const stage1Script = (era0 && era0.script) || (isComposite ? 'composite' : '') || '';
  const stage1ScriptLabel = (era0 && era0.scriptLabel) || (isComposite ? '部品古文字' : '古文字');

  const missingOrigin = !stage0;

  const metrics = {
    missingOrigin,
    hasLaterEra,
    thinStage1: isThinStage1(s1Box),
    stage0BBox: s0Box ? { x: r2(s0Box.x), y: r2(s0Box.y), w: r2(s0Box.w), h: r2(s0Box.h) } : null,
    stage1BBox: s1Box ? { x: r2(s1Box.x), y: r2(s1Box.y), w: r2(s1Box.w), h: r2(s1Box.h) } : null,
    laterBBox: laterShape ? { x: r2(laterShape.bbox.x), y: r2(laterShape.bbox.y), w: r2(laterShape.bbox.w), h: r2(laterShape.bbox.h) } : null,
    modernBBox: modernShape ? { x: r2(modernShape.bbox.x), y: r2(modernShape.bbox.y), w: r2(modernShape.bbox.w), h: r2(modernShape.bbox.h) } : null,
    outOfBounds0: r2(outOfBounds(s0Box)),
    outOfBounds1: r2(outOfBounds(s1Box)),
    bboxIoU: 0,
    widthRatio: 1,
    heightRatio: 1,
    aspectRatioDiff: 1,
    centerDist: 0,
    silSimStage1: 0,
    silSimLater: 0,
    laterBias: 0
  };

  if (stage1) {
    metrics.silSimStage1 = r4(stage0 ? silhouetteSim(stage0, stage1) : 0);
    const simModern = stage0 && modernShape ? silhouetteSim(stage0, modernShape) : 0;
    const simLaterEra = stage0 && laterShape ? silhouetteSim(stage0, laterShape) : 0;
    metrics.silSimLater = r4(hasLaterEra ? Math.max(simLaterEra, simModern) : simModern);
    metrics.laterBias = r4(metrics.silSimLater - metrics.silSimStage1);
  }

  if (stage0 && stage1) {
    metrics.bboxIoU = r4(bboxIoU(s0Box, s1Box));
    metrics.widthRatio = r3(s1Box.w / Math.max(1e-6, s0Box.w));
    metrics.heightRatio = r3(s1Box.h / Math.max(1e-6, s0Box.h));
    metrics.aspectRatioDiff = r3(aspectDiff(s0Box, s1Box));
    metrics.centerDist = r2(bboxCenterDist(s0Box, s1Box));
  }

  const cls = classifyMetrics(metrics);
  const severity = r3(
    (missingOrigin ? 2 : 0) +
    Math.max(0, 1 - metrics.silSimStage1) +
    Math.max(0, metrics.laterBias) +
    (metrics.bboxIoU < 0.5 ? (0.5 - metrics.bboxIoU) : 0)
  );

  return {
    char,
    grade,
    rank: cls.rank,
    reasons: cls.reasons,
    stage1Kind,
    stage1Script,
    stage1ScriptLabel,
    hasLaterEra,
    severity,
    metrics
  };
}

// ---------- 全1026字の監査 ----------
function auditAll() {
  const app = loadApp();
  const records = [];
  const byRank = { S: 0, A: 0, OK: 0 };
  const byStage1Kind = { single: 0, composite: 0 };
  const byGrade = {};
  for (let g = 1; g <= 6; g++) byGrade[g] = { total: 0, S: 0, A: 0, OK: 0 };

  for (const item of app.items) {
    const rec = analyzeChar(app, item);
    records.push(rec);
    byRank[rec.rank] = (byRank[rec.rank] || 0) + 1;
    byStage1Kind[rec.stage1Kind] = (byStage1Kind[rec.stage1Kind] || 0) + 1;
    const bk = byGrade[rec.grade];
    if (bk) {
      bk.total += 1;
      bk[rec.rank] = (bk[rec.rank] || 0) + 1;
    }
  }

  const summary = {
    total: records.length,
    byStage1Kind,
    byRank,
    byGrade
  };
  return {
    generatedAt: new Date().toISOString(),
    summary,
    records
  };
}

// ---------- Markdown レポート ----------
const GRADE_LABELS = { 1: '小1', 2: '小2', 3: '小3', 4: '小4', 5: '小5', 6: '小6' };

function sortBySeverity(list) {
  return list.slice().sort((a, b) => {
    if (b.severity !== a.severity) return b.severity - a.severity;
    if (a.char < b.char) return -1;
    if (a.char > b.char) return 1;
    return 0;
  });
}

function buildMarkdown(report) {
  const s = report.summary;
  const recs = report.records;
  const lines = [];
  const total = s.total || 0;
  const pct = (n, d) => (d > 0 ? ((n / d) * 100).toFixed(1) + '%' : '-');

  lines.push('# app17 絵と古文字の乖離監査（Stage 0 原形絵 vs Stage 1 直後の古文字）');
  lines.push('');
  lines.push('`scripts/app17/audit-origin-stage1.cjs` による機械監査レポート（全 ' + total + ' 字）。');
  lines.push('');
  lines.push('- 生成日時: ' + report.generatedAt);
  lines.push('- 対象: 教育漢字 ' + total + ' 字（小1:' + s.byGrade[1].total + ' / 小2:' + s.byGrade[2].total + ' / 小3:' + s.byGrade[3].total +
    ' / 小4:' + s.byGrade[4].total + ' / 小5:' + s.byGrade[5].total + ' / 小6:' + s.byGrade[6].total + '）');
  lines.push('- Stage 1（直後の古文字）の内訳: 単一古文字 ' + s.byStage1Kind.single + ' 字 / 部品古文字 ' + s.byStage1Kind.composite + ' 字');
  lines.push('- ランク定義: **S** = 描き直し必須（原形絵欠損・後段階寄り・形状不一致） / **A** = 座標・サイズ・位置・縦横比・枠外ズレの調整で解消可能 / **OK** = 良好');
  lines.push('- 指標: `sim1` = Stage 0 vs Stage 1 シルエット類似度（0..1）、`simLater` = Stage 0 vs 後段階（次時代/現代漢字）の最大類似度、`laterBias` = simLater − sim1、`IoU` = BBox 重なり、`幅比` = Stage1幅 / 原形幅、`高比` = Stage1高 / 原形高、`縦横比` = 縦横比の乖離倍率、`枠外` = 原形絵の 200×200 枠外はみ出し px、`中心` = 重心（BBox中心）距離 px');
  lines.push('');
  lines.push('## 学年別サマリー');
  lines.push('');
  lines.push('| 学年 | 総数 | S | A | OK | S率 | A率 |');
  lines.push('|---|---:|---:|---:|---:|---:|---:|');
  for (let g = 1; g <= 6; g++) {
    const b = s.byGrade[g];
    lines.push('| ' + GRADE_LABELS[g] + ' | ' + b.total + ' | ' + b.S + ' | ' + b.A + ' | ' + b.OK + ' | ' + pct(b.S, b.total) + ' | ' + pct(b.A, b.total) + ' |');
  }
  lines.push('| 合計 | ' + total + ' | ' + s.byRank.S + ' | ' + s.byRank.A + ' | ' + s.byRank.OK +
    ' | ' + pct(s.byRank.S, total) + ' | ' + pct(s.byRank.A, total) + ' |');
  lines.push('');
  lines.push('## Stage 1 の内訳（単一古文字 vs 部品古文字）');
  lines.push('');
  lines.push('| 種別 | 総数 | S | A | OK | S率 |');
  lines.push('|---|---:|---:|---:|---:|---:|');
  for (const kind of ['single', 'composite']) {
    const list = recs.filter((r) => r.stage1Kind === kind);
    const nS = list.filter((r) => r.rank === 'S').length;
    const nA = list.filter((r) => r.rank === 'A').length;
    const nOK = list.filter((r) => r.rank === 'OK').length;
    lines.push('| ' + (kind === 'single' ? '単一古文字' : '部品古文字') + ' | ' + list.length + ' | ' + nS + ' | ' + nA + ' | ' + nOK + ' | ' + pct(nS, list.length) + ' |');
  }
  lines.push('');

  // --- Sランク ---
  const sRecs = recs.filter((r) => r.rank === 'S');
  lines.push('## Sランク（描き直し必須）: ' + sRecs.length + ' 字');
  lines.push('');
  lines.push('深刻度順（`深刻度` = 類似度の低さ・後段階バイアス・IoU不足の合成）。');
  lines.push('');
  for (let g = 1; g <= 6; g++) {
    const list = sortBySeverity(sRecs.filter((r) => r.grade === g));
    lines.push('### ' + GRADE_LABELS[g] + '（' + list.length + ' 字）');
    lines.push('');
    if (!list.length) { lines.push('なし'); lines.push(''); continue; }
    lines.push('| # | 字 | 深刻度 | Stage1書体 | 種別 | sim1 | simLater | laterBias | IoU | 幅比 | 高比 | 縦横比 | 枠外 | 中心 | 理由 |');
    lines.push('|---:|---|---:|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|');
    list.forEach((r, i) => {
      const m = r.metrics;
      lines.push('| ' + (i + 1) + ' | ' + r.char + ' | ' + fmt(r.severity, 2) + ' | ' + r.stage1ScriptLabel + ' | ' +
        (r.stage1Kind === 'composite' ? '部品' : '単一') + ' | ' +
        fmt(m.silSimStage1, 3) + ' | ' + fmt(m.silSimLater, 3) + ' | ' + fmt(m.laterBias, 3) + ' | ' +
        fmt(m.bboxIoU, 2) + ' | ' + fmt(m.widthRatio, 2) + ' | ' + fmt(m.heightRatio, 2) + ' | ' +
        fmt(m.aspectRatioDiff, 2) + ' | ' + fmt(m.outOfBounds0, 1) + ' | ' + fmt(m.centerDist, 1) + ' | ' +
        (r.reasons.length ? r.reasons.join(' / ') : '-') + ' |');
    });
    lines.push('');
  }

  // --- Aランク ---
  const aRecs = recs.filter((r) => r.rank === 'A');
  lines.push('## Aランク（調整で解消可能）: ' + aRecs.length + ' 字');
  lines.push('');
  for (let g = 1; g <= 6; g++) {
    const list = sortBySeverity(aRecs.filter((r) => r.grade === g));
    lines.push('### ' + GRADE_LABELS[g] + '（' + list.length + ' 字）');
    lines.push('');
    if (!list.length) { lines.push('なし'); lines.push(''); continue; }
    lines.push('| # | 字 | Stage1書体 | 種別 | 枠外 | 中心 | IoU | 幅比 | 高比 | 縦横比 | sim1 | ズレ内容 |');
    lines.push('|---:|---|---|---|---:|---:|---:|---:|---:|---:|---:|---|');
    list.forEach((r, i) => {
      const m = r.metrics;
      lines.push('| ' + (i + 1) + ' | ' + r.char + ' | ' + r.stage1ScriptLabel + ' | ' +
        (r.stage1Kind === 'composite' ? '部品' : '単一') + ' | ' +
        fmt(m.outOfBounds0, 1) + ' | ' + fmt(m.centerDist, 1) + ' | ' + fmt(m.bboxIoU, 2) + ' | ' +
        fmt(m.widthRatio, 2) + ' | ' + fmt(m.heightRatio, 2) + ' | ' + fmt(m.aspectRatioDiff, 2) + ' | ' +
        fmt(m.silSimStage1, 3) + ' | ' + r.reasons.join(' / ') + ' |');
    });
    lines.push('');
  }

  // --- 代表字チェック ---
  const byChar = Object.create(null);
  for (const r of recs) byChar[r.char] = r;
  lines.push('## 代表字の判定');
  lines.push('');
  lines.push('| 字 | 学年 | 種別 | Stage1書体 | ランク | sim1 | simLater | laterBias | IoU | 枠外 | 中心 | 理由 |');
  lines.push('|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---|');
  for (const ch of REPRESENTATIVE_CHARS) {
    const r = byChar[ch];
    if (!r) continue;
    const m = r.metrics;
    lines.push('| ' + r.char + ' | ' + GRADE_LABELS[r.grade] + ' | ' + (r.stage1Kind === 'composite' ? '部品' : '単一') + ' | ' +
      r.stage1ScriptLabel + ' | ' + r.rank + ' | ' + fmt(m.silSimStage1, 3) + ' | ' + fmt(m.silSimLater, 3) + ' | ' +
      fmt(m.laterBias, 3) + ' | ' + fmt(m.bboxIoU, 2) + ' | ' + fmt(m.outOfBounds0, 1) + ' | ' + fmt(m.centerDist, 1) + ' | ' +
      (r.reasons.length ? r.reasons.join(' / ') : '-') + ' |');
  }
  lines.push('');

  return lines.join('\n');
}

// ---------- CLI ----------
function parseArgs(argv) {
  const args = { jsonOut: null, md: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--json-out') args.jsonOut = argv[++i] || null;
    else if (a === '--md') args.md = argv[++i] || null;
  }
  return args;
}

function writeOut(filePath, text) {
  if (filePath === '-') { process.stdout.write(text); return; }
  const abs = path.isAbsolute(filePath) ? filePath : path.join(process.cwd(), filePath);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  fs.writeFileSync(abs, text, 'utf8');
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const report = auditAll();
  const jsonText = JSON.stringify(report, null, 1);
  const mdText = buildMarkdown(report);

  if (args.jsonOut) writeOut(args.jsonOut, jsonText);
  if (args.md) writeOut(args.md, mdText);
  if (!args.jsonOut && !args.md) process.stdout.write(jsonText + '\n');

  const s = report.summary;
  process.stderr.write('audit-origin-stage1: total=' + s.total +
    ' S=' + s.byRank.S + ' A=' + s.byRank.A + ' OK=' + s.byRank.OK +
    ' single=' + s.byStage1Kind.single + ' composite=' + s.byStage1Kind.composite + '\n');
}

if (require.main === module) main();

module.exports = {
  loadApp,
  auditAll,
  analyzeChar,
  buildMarkdown,
  classifyMetrics,
  RANK_TH,
  STAGE_BOX,
  SPACE,
  GRID,
  // シート生成スクリプト共有用
  createFakeDocument,
  findAll,
  placementFromEl,
  collectSvgPlacements,
  collectStagePlacements,
  getStage0Placements,
  singleEraPlacements,
  renderStagePlacements,
  eraPlacements,
  modernPlacement,
  sampleMarkupPoints,
  samplePlacementPoints,
  collectPoints,
  pointsBBox,
  buildShape,
  silhouetteSim,
  bboxIoU,
  outOfBounds
};
