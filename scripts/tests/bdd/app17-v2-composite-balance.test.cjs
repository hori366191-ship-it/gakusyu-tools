'use strict';

/**
 * BDD 受け入れテスト: app17 v2 部品古文字の実インクBBoxフィットと全265字バランス品質保証
 *
 * Red -> Green 検証用（親エージェント管理・サブエージェント改変禁止）
 * - 元古文字SVGの余白ではなく実インクBBox（inkBox）基準で part.box に配置すること
 * - 「値」をはじめ部品間の極端なサイズ崩壊・細長化・枠外はみ出しを全265字で解消すること
 * - 部品の位置・大きさが元となった漢字（KanjiVG）の配置バランスと整合していること
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { execFileSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '../../..');
const APP_DIR = path.join(ROOT, 'site', 'app17');
const CHECK_V2 = path.join(ROOT, 'scripts', 'app17', 'check-v2.cjs');

// 最小限の DOM モック（nested SVG 属性読み取り用）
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
    removeAttribute(name) { delete this.attributes[name]; }
    appendChild(child) { child.parentNode = this; this.children.push(child); return child; }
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
    createElement(tag) { return new FakeElement(tag); },
  };
}

function loadV2InVm() {
  const indexHtml = fs.readFileSync(path.join(APP_DIR, 'index.html'), 'utf8');
  const scriptRegex = /<script\s+src="\.\/((?:data\/[^"]+|kanji-data|morph|v2\/[^"]+)\.js)"><\/script>/g;
  const matched = [];
  let m;
  while ((m = scriptRegex.exec(indexHtml)) !== null) matched.push(m[1]);
  const doc = createFakeDocument();
  const ctx = {
    window: {}, document: doc, console,
    Math, Number, String, Array, Object, JSON, Set, Map, RegExp, parseFloat, parseInt, isNaN, isFinite,
  };
  ctx.globalThis = ctx;
  ctx.self = ctx.window;
  vm.createContext(ctx);
  for (const rel of matched) {
    vm.runInContext(fs.readFileSync(path.join(APP_DIR, rel), 'utf8'), ctx, { filename: rel });
  }
  return { win: ctx.window, doc };
}

function findAll(node, pred, out = []) {
  if (!node) return out;
  if (pred(node)) out.push(node);
  if (Array.isArray(node.children)) {
    for (const ch of node.children) findAll(ch, pred, out);
  }
  return out;
}

// 2D アフィン行列と SVG パス実インク計測（独立検証用）
const ID = [1, 0, 0, 1, 0, 0];
function mul(m1, m2) {
  return [
    m1[0] * m2[0] + m1[2] * m2[1], m1[1] * m2[0] + m1[3] * m2[1],
    m1[0] * m2[2] + m1[2] * m2[3], m1[1] * m2[2] + m1[3] * m2[3],
    m1[0] * m2[4] + m1[2] * m2[5] + m1[4], m1[1] * m2[4] + m1[3] * m2[5] + m1[5],
  ];
}
function pt(mat, x, y) { return [mat[0] * x + mat[2] * y + mat[4], mat[1] * x + mat[3] * y + mat[5]]; }
function parseTransform(str) {
  if (!str) return ID;
  let res = ID;
  const re = /(matrix|translate|scale|rotate|skewX|skewY)\s*\(([^)]*)\)/g;
  let mm;
  while ((mm = re.exec(str)) !== null) {
    const fn = mm[1], nums = mm[2].trim().split(/[\s,]+/).filter(Boolean).map(Number);
    let t = ID;
    if (fn === 'matrix' && nums.length === 6) t = nums;
    else if (fn === 'translate') t = [1, 0, 0, 1, nums[0] || 0, nums[1] || 0];
    else if (fn === 'scale') t = [nums[0], 0, 0, nums.length > 1 ? nums[1] : nums[0], 0, 0];
    else if (fn === 'rotate') {
      const a = (nums[0] || 0) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
      if (nums.length >= 3) t = mul(mul([1, 0, 0, 1, nums[1], nums[2]], [c, s, -s, c, 0, 0]), [1, 0, 0, 1, -nums[1], -nums[2]]);
      else t = [c, s, -s, c, 0, 0];
    } else if (fn === 'skewX') t = [1, 0, Math.tan((nums[0] || 0) * Math.PI / 180), 1, 0, 0];
    else if (fn === 'skewY') t = [1, Math.tan((nums[0] || 0) * Math.PI / 180), 0, 1, 0, 0];
    res = mul(res, t);
  }
  return res;
}
function samplePath(d, mat, onPt) {
  const tokens = d.match(/[a-zA-Z]|[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?/g);
  if (!tokens) return;
  let i = 0, cmd = '', cx = 0, cy = 0, sx = 0, sy = 0, pcx = 0, pcy = 0, lastCmd = '';
  const num = () => Number(tokens[i++]);
  const emit = (x, y) => { const p = pt(mat, x, y); onPt(p[0], p[1]); };
  while (i < tokens.length) {
    if (/^[a-zA-Z]$/.test(tokens[i])) cmd = tokens[i++];
    const rel = cmd === cmd.toLowerCase(), C = cmd.toUpperCase();
    if (C === 'M') {
      let x = num(), y = num(); if (rel) { x += cx; y += cy; }
      cx = sx = x; cy = sy = y; emit(cx, cy); cmd = rel ? 'l' : 'L';
    } else if (C === 'L') {
      let x = num(), y = num(); if (rel) { x += cx; y += cy; }
      for (let k = 1; k <= 4; k++) emit(cx + (x - cx) * k / 4, cy + (y - cy) * k / 4);
      cx = x; cy = y;
    } else if (C === 'H') {
      let x = num(); if (rel) x += cx;
      emit((cx + x) / 2, cy); emit(x, cy); cx = x;
    } else if (C === 'V') {
      let y = num(); if (rel) y += cy;
      emit(cx, (cy + y) / 2); emit(cx, y); cy = y;
    } else if (C === 'C') {
      let x1 = num(), y1 = num(), x2 = num(), y2 = num(), x = num(), y = num();
      if (rel) { x1 += cx; y1 += cy; x2 += cx; y2 += cy; x += cx; y += cy; }
      for (let k = 1; k <= 6; k++) {
        const t = k / 6, u = 1 - t;
        emit(u * u * u * cx + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x,
             u * u * u * cy + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y);
      }
      pcx = x2; pcy = y2; cx = x; cy = y;
    } else if (C === 'S') {
      let x2 = num(), y2 = num(), x = num(), y = num();
      if (rel) { x2 += cx; y2 += cy; x += cx; y += cy; }
      const x1 = (lastCmd === 'C' || lastCmd === 'S') ? 2 * cx - pcx : cx;
      const y1 = (lastCmd === 'C' || lastCmd === 'S') ? 2 * cy - pcy : cy;
      for (let k = 1; k <= 6; k++) {
        const t = k / 6, u = 1 - t;
        emit(u * u * u * cx + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x,
             u * u * u * cy + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y);
      }
      pcx = x2; pcy = y2; cx = x; cy = y;
    } else if (C === 'Q') {
      let x1 = num(), y1 = num(), x = num(), y = num();
      if (rel) { x1 += cx; y1 += cy; x += cx; y += cy; }
      for (let k = 1; k <= 5; k++) {
        const t = k / 5, u = 1 - t;
        emit(u * u * cx + 2 * u * t * x1 + t * t * x, u * u * cy + 2 * u * t * y1 + t * t * y);
      }
      pcx = x1; pcy = y1; cx = x; cy = y;
    } else if (C === 'T') {
      let x = num(), y = num(); if (rel) { x += cx; y += cy; }
      const x1 = (lastCmd === 'Q' || lastCmd === 'T') ? 2 * cx - pcx : cx;
      const y1 = (lastCmd === 'Q' || lastCmd === 'T') ? 2 * cy - pcy : cy;
      for (let k = 1; k <= 5; k++) {
        const t = k / 5, u = 1 - t;
        emit(u * u * cx + 2 * u * t * x1 + t * t * x, u * u * cy + 2 * u * t * y1 + t * t * y);
      }
      pcx = x1; pcy = y1; cx = x; cy = y;
    } else if (C === 'A') {
      num(); num(); num(); num(); num();
      let x = num(), y = num(); if (rel) { x += cx; y += cy; }
      emit((cx + x) / 2, (cy + y) / 2); emit(x, y); cx = x; cy = y;
    } else if (C === 'Z') {
      cx = sx; cy = sy; emit(cx, cy);
    } else break;
    lastCmd = C;
  }
}
function parseAttrs(s) {
  const out = {};
  const re = /([a-zA-Z0-9:_-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
  let mm; while ((mm = re.exec(s)) !== null) out[mm[1]] = mm[2] !== undefined ? mm[2] : mm[3];
  return out;
}
function measureMarkupBBox(markup) {
  if (!markup) return null;
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  const onPt = (x, y) => {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    if (x < minX) minX = x; if (x > maxX) maxX = x;
    if (y < minY) minY = y; if (y > maxY) maxY = y;
  };
  const stack = [ID];
  const tagRe = /<\/?([a-zA-Z0-9:_-]+)([^>]*?)(\/?)>/g;
  let mm;
  while ((mm = tagRe.exec(markup)) !== null) {
    const full = mm[0], tag = mm[1].toLowerCase(), attrStr = mm[2], selfClose = mm[3] === '/';
    if (full.startsWith('</')) { if (stack.length > 1) stack.pop(); continue; }
    const attrs = parseAttrs(attrStr);
    const curM = mul(stack[stack.length - 1], parseTransform(attrs.transform));
    if (!selfClose) stack.push(curM);
    if (tag === 'path' && attrs.d) samplePath(attrs.d, curM, onPt);
    else if (tag === 'circle') {
      const cx = +attrs.cx || 0, cy = +attrs.cy || 0, r = +attrs.r || 0;
      for (let a = 0; a < 8; a++) { const ang = a * Math.PI / 4; const p = pt(curM, cx + r * Math.cos(ang), cy + r * Math.sin(ang)); onPt(p[0], p[1]); }
    } else if (tag === 'ellipse') {
      const cx = +attrs.cx || 0, cy = +attrs.cy || 0, rx = +attrs.rx || 0, ry = +attrs.ry || 0;
      for (let a = 0; a < 8; a++) { const ang = a * Math.PI / 4; const p = pt(curM, cx + rx * Math.cos(ang), cy + ry * Math.sin(ang)); onPt(p[0], p[1]); }
    } else if (tag === 'rect') {
      const x = +attrs.x || 0, y = +attrs.y || 0, w = +attrs.width || 0, h = +attrs.height || 0;
      [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].forEach(([px, py]) => { const p = pt(curM, px, py); onPt(p[0], p[1]); });
    }
  }
  if (!Number.isFinite(minX)) return null;
  return { x: minX, y: minY, w: Math.max(0.1, maxX - minX), h: Math.max(0.1, maxY - minY) };
}

function parseVb(vb) {
  const ns = String(vb || '0 0 300 300').trim().split(/[\s,]+/).map(Number);
  return { x: ns[0] || 0, y: ns[1] || 0, w: ns[2] || 300, h: ns[3] || 300 };
}

// 実際に engine.js が生成した nested <svg> 要素から実効描画BBoxを計算
function measureRenderedNestedSvg(svgEl) {
  const x = parseFloat(svgEl.getAttribute('x')) || 0;
  const y = parseFloat(svgEl.getAttribute('y')) || 0;
  const w = parseFloat(svgEl.getAttribute('width')) || 0;
  const h = parseFloat(svgEl.getAttribute('height')) || 0;
  const vb = parseVb(svgEl.getAttribute('viewBox'));
  const par = svgEl.getAttribute('preserveAspectRatio') || 'xMidYMid meet';
  // innerHTML を直接持つか、ラッパー <g> が持つ
  let markup = svgEl.innerHTML || '';
  if (!markup && svgEl.children.length) {
    markup = svgEl.children.map((c) => c.innerHTML || '').join('');
  }
  const ink = measureMarkupBBox(markup);
  if (!ink) return null;
  // overflow="hidden" のため viewBox 範囲にクリップしたインク範囲を計算
  const ix0 = Math.max(ink.x, vb.x);
  const iy0 = Math.max(ink.y, vb.y);
  const ix1 = Math.min(ink.x + ink.w, vb.x + vb.w);
  const iy1 = Math.min(ink.y + ink.h, vb.y + vb.h);
  const clipped = (ix1 > ix0 && iy1 > iy0)
    ? { x: ix0, y: iy0, w: ix1 - ix0, h: iy1 - iy0 }
    : ink;

  if (par === 'none') {
    const sx = w / vb.w, sy = h / vb.h;
    return {
      box: { x, y, w, h },
      eff: { x: x + (clipped.x - vb.x) * sx, y: y + (clipped.y - vb.y) * sy, w: clipped.w * sx, h: clipped.h * sy },
    };
  }
  const s = Math.min(w / vb.w, h / vb.h);
  const ox = x + (w - vb.w * s) / 2;
  const oy = y + (h - vb.h * s) / 2;
  return {
    box: { x, y, w, h },
    eff: { x: ox + (clipped.x - vb.x) * s, y: oy + (clipped.y - vb.y) * s, w: clipped.w * s, h: clipped.h * s },
  };
}

function getCompositeStageNestedSvgs(win, doc, char, v1ByChar) {
  const engine = win.APP17V2Engine;
  const entry = engine.getV2Entry(char);
  const plan = engine.buildStagePlan(entry);
  const compIdx = Math.max(0, plan.items.findIndex((it) => it.kind === 'ancient'));
  const svg = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const renderer = engine.createStageRenderer(svg, entry, v1ByChar[char]);
  renderer.draw(plan.stops[compIdx]); // 先頭古文字ステージ (部品古文字)
  const stageCells = findAll(svg, (n) => n.getAttribute('data-stage') === String(compIdx));
  const nested = [];
  for (const cell of stageCells) {
    findAll(cell, (n) => n.tagName === 'svg', nested);
  }
  return nested;
}

test('Scenario: 全単一古文字データに実インクBBox（inkBox）が付与されている', () => {
  const { win } = loadV2InVm();
  const glyphs = win.APP17_V2_ANCIENT_GLYPHS;
  let checked = 0;
  const missing = [];
  for (const [key, g] of Object.entries(glyphs)) {
    if (g && typeof g.markup === 'string' && g.markup.length > 0) {
      checked++;
      if (!Array.isArray(g.inkBox) || g.inkBox.length !== 4 || !(g.inkBox[2] > 0 && g.inkBox[3] > 0)) {
        missing.push(key);
      }
    }
    if (g && Array.isArray(g.eras)) {
      for (let i = 0; i < g.eras.length; i++) {
        const era = g.eras[i];
        if (era && typeof era.markup === 'string' && era.markup.length > 0) {
          checked++;
          if (!Array.isArray(era.inkBox) || era.inkBox.length !== 4 || !(era.inkBox[2] > 0 && era.inkBox[3] > 0)) {
            missing.push(`${key}#era${i}`);
          }
        }
      }
    }
  }
  assert.ok(checked >= 900, `単一古文字の計測件数が十分であること (${checked})`);
  assert.deepEqual(missing.slice(0, 20), [], `inkBox が欠落している古文字がある (計 ${missing.length} 件)`);
});

test('Scenario: 「値」の部品古文字で 亻 と 直 のサイズ崩壊が解消され、元漢字と整合した左右バランスになっている', () => {
  const { win, doc } = loadV2InVm();
  const v1ByChar = Object.fromEntries(win.KANJI_ORIGIN_DATA.items.map((it) => [it.char, it]));
  const nested = getCompositeStageNestedSvgs(win, doc, '値', v1ByChar);
  assert.equal(nested.length, 2, '「値」の部品古文字は 2 部品（亻・直）で構成されること');

  const measured = nested.map(measureRenderedNestedSvg).filter(Boolean).sort((a, b) => a.eff.x - b.eff.x);
  assert.equal(measured.length, 2, '両部品の実効描画BBoxが計測できること');
  const [left, right] = measured;

  assert.ok(left.eff.w >= 28, `「値」左(亻)の実効幅が 28px 以上であること (実測: ${left.eff.w.toFixed(1)})`);
  assert.ok(left.eff.h >= 110, `「値」左(亻)の実効高さが 110px 以上であること (実測: ${left.eff.h.toFixed(1)})`);
  const heightRatio = left.eff.h / right.eff.h;
  assert.ok(heightRatio >= 0.65 && heightRatio <= 1.35, `「値」左右の高さ比が 0.65〜1.35 であること (実測: ${heightRatio.toFixed(2)})`);
  const areaRatio = Math.max(left.eff.w * left.eff.h, right.eff.w * right.eff.h) /
    Math.max(1, Math.min(left.eff.w * left.eff.h, right.eff.w * right.eff.h));
  assert.ok(areaRatio <= 6.0, `「値」の部品面積比が 6 倍以下であること (実測: ${areaRatio.toFixed(2)}x)`);
  assert.ok(left.eff.x + left.eff.w <= right.eff.x + 12, '「値」の 亻 と 直 が大きく重ならないこと');
});

test('Scenario: 全265字の部品古文字で枠外はみ出し・box未充足・全体細長化・代表字の極端な崩壊が解消されている', () => {
  const { win, doc } = loadV2InVm();
  const v1ByChar = Object.fromEntries(win.KANJI_ORIGIN_DATA.items.map((it) => [it.char, it]));
  const glyphs = win.APP17_V2_ANCIENT_GLYPHS;
  const items = win.APP17_V2_ITEMS;

  let totalComposite = 0;
  const outOfBounds = [];
  const lowFill = [];
  const narrowWhole = [];
  const badTwoPartRatio = [];

  // 単一画・極細線部品を含む字（面積比チェックで別扱い）
  const THIN_STROKE_REFS = new Set(['一', '丨', '十', '丿', '丶', '乙']);

  for (const item of items) {
    const g = glyphs[item.char];
    if (!g) continue;
    const era0 = (g.eras && g.eras[0]) || g;
    const parts = era0.parts || g.parts;
    if (!parts || !parts.length) continue;
    totalComposite++;

    const nested = getCompositeStageNestedSvgs(win, doc, item.char, v1ByChar);
    const measured = nested.map(measureRenderedNestedSvg).filter(Boolean);
    assert.ok(measured.length === parts.length, `「${item.char}」の全パーツ(${parts.length})が描画されること (実測: ${measured.length})`);

    let ux0 = Infinity, uy0 = Infinity, ux1 = -Infinity, uy1 = -Infinity;
    for (let i = 0; i < measured.length; i++) {
      const m = measured[i];
      const e = m.eff;
      if (e.x < ux0) ux0 = e.x;
      if (e.y < uy0) uy0 = e.y;
      if (e.x + e.w > ux1) ux1 = e.x + e.w;
      if (e.y + e.h > uy1) uy1 = e.y + e.h;

      if (e.x < -2 || e.y < -2 || e.x + e.w > 202 || e.y + e.h > 202) {
        outOfBounds.push(`${item.char}#${i}(${e.x.toFixed(0)},${e.y.toFixed(0)},${e.w.toFixed(0)}x${e.h.toFixed(0)})`);
      }
      const hasClip = parts.some((p) => p.clipRect);
      if (!hasClip) {
        const fill = Math.max(e.w / Math.max(1, m.box.w), e.h / Math.max(1, m.box.h));
        if (fill < 0.85) {
          lowFill.push(`${item.char}#${i}(fill=${fill.toFixed(2)})`);
        }
      }
    }
    const uw = ux1 - ux0, uh = uy1 - uy0;
    if (uw < 72 || uh < 90) {
      narrowWhole.push(`${item.char}(${uw.toFixed(0)}x${uh.toFixed(0)})`);
    }
    if (parts.length === 2 && !parts.some((p) => THIN_STROKE_REFS.has(p.glyphRef))) {
      const a0 = measured[0].eff.w * measured[0].eff.h;
      const a1 = measured[1].eff.w * measured[1].eff.h;
      const ratio = Math.max(a0, a1) / Math.max(1, Math.min(a0, a1));
      if (ratio > 8.0) {
        badTwoPartRatio.push(`${item.char}(${ratio.toFixed(1)}x)`);
      }
    }
  }

  assert.ok(totalComposite >= 260, `部品古文字の検証対象が 260 字以上であること (${totalComposite})`);
  assert.deepEqual(outOfBounds, [], `200x200 枠外にはみ出す部品古文字がある (${outOfBounds.length}件)`);
  assert.deepEqual(lowFill.slice(0, 20), [], `box未充足(長辺比<0.85)の部品がある (計${lowFill.length}件)`);
  assert.deepEqual(narrowWhole.slice(0, 20), [], `全体が細長/極小(w<72 または h<90)な部品古文字がある (計${narrowWhole.length}件)`);
  assert.deepEqual(badTwoPartRatio.slice(0, 20), [], `2部品間で面積比>8倍の崩れがある (計${badTwoPartRatio.length}件)`);
});

test('Scenario: 全265字の部品古文字で過度なペシャンコ歪み（>2.3倍）や非囲み部品同士の重なり（姉・湖・暗等）がない', () => {
  const { win, doc } = loadV2InVm();
  const v1ByChar = Object.fromEntries(win.KANJI_ORIGIN_DATA.items.map((it) => [it.char, it]));
  const glyphs = win.APP17_V2_ANCIENT_GLYPHS;
  const items = win.APP17_V2_ITEMS;

  const ALIASES = {
    示: ['礻'], 水: ['氵'], 言: ['訁'], 糸: ['糹'], 金: ['釒'], 手: ['扌'], 心: ['忄'],
    火: ['灬'], 犬: ['犭'], 玉: ['王'], 肉: ['月'], 辵: ['辶'], 衣: ['衤'], 食: ['飠'],
    刀: ['刂'], 人: ['亻'], 竹: ['⺮'], 攵: ['攴'], 阜: ['阝'], 邑: ['阝'], 艸: ['艹'],
  };
  const resolvePartGlyph = (p) => {
    let g = glyphs[p.glyphRef];
    if (!g) {
      for (const [k, vs] of Object.entries(ALIASES)) {
        if (k === p.glyphRef) { for (const v of vs) if (glyphs[v]) { g = glyphs[v]; break; } }
        else if (vs.includes(p.glyphRef) && glyphs[k]) { g = glyphs[k]; break; }
      }
    }
    if (!g) return null;
    if (typeof p.eraIndex === 'number' && g.eras && g.eras[p.eraIndex]) return g.eras[p.eraIndex];
    return g;
  };

  const ENCLOSURES = new Set(['广', '辶', '門', '囗', '冂', '疒', '厂', '勹', '穴', '弋', '匚', '匸', '行', '氣', '气', '廴', '走']);
  const THIN_STROKE_REFS = new Set(['一', '丨', '十', '丿', '丶', '乙']);

  const overStretched = [];
  const badOverlaps = [];

  for (const item of items) {
    const g = glyphs[item.char];
    if (!g) continue;
    const era0 = (g.eras && g.eras[0]) || g;
    const parts = era0.parts || g.parts;
    if (!parts || !parts.length) continue;

    const nested = getCompositeStageNestedSvgs(win, doc, item.char, v1ByChar);
    const measured = nested.map((el) => {
      const m = measureRenderedNestedSvg(el);
      return m ? { ...m, el } : null;
    }).filter(Boolean);

    // 1. 歪みチェック（nested <svg> の viewBox 比率 vs 実効描画比率で直接比較するため順序に依存しない）
    for (let i = 0; i < measured.length; i++) {
      const m = measured[i];
      const vb = parseVb(m.el.getAttribute('viewBox'));
      // clipRect 付きパーツは元 viewBox 切り抜きなので対象外
      if (m.el.getAttribute('clip-path')) continue;
      // 1画極細線（vb の縦横比が 4倍以上極端なもの）は除外
      const srcAr = vb.w / Math.max(0.1, vb.h);
      if (srcAr > 4.0 || srcAr < 0.25) continue;
      const effAr = m.eff.w / Math.max(0.1, m.eff.h);
      const stretch = Math.max(effAr / srcAr, srcAr / effAr);
      if (stretch > 2.3) {
        overStretched.push(`${item.char}#${i}(${stretch.toFixed(2)}x, srcAr=${srcAr.toFixed(2)}, effAr=${effAr.toFixed(2)})`);
      }
    }

    // 2. 非囲み部品の重なりチェック（囲み部首を含まない字のみ）
    const hasEnclosure = parts.some((p) => ENCLOSURES.has(p.glyphRef));
    const hasThinStroke = parts.some((p) => THIN_STROKE_REFS.has(p.glyphRef));
    if (!hasEnclosure && !hasThinStroke) {
      for (let i = 0; i < measured.length; i++) {
        for (let j = i + 1; j < measured.length; j++) {
          const a = measured[i].eff, b = measured[j].eff;
          const ox = Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x));
          const oy = Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
          const ratio = (ox * oy) / Math.max(1, Math.min(a.w * a.h, b.w * b.h));
          if (ratio > 0.25) {
            badOverlaps.push(`${item.char}(${Math.round(ratio * 100)}%)`);
          }
        }
      }
    }
  }

  assert.deepEqual(overStretched.slice(0, 20), [], `過度な縦横引き伸ばし(>2.3x)がある部品古文字 (計${overStretched.length}件)`);
  assert.deepEqual(badOverlaps.slice(0, 20), [], `非囲み部品同士の大きな重なり(>25%)がある部品古文字 (計${badOverlaps.length}件)`);

  // 3. 「姉」「湖」「暗」の赤青分離確認 & 「町」の左右高さバランス確認
  for (const ch of ['姉', '湖', '暗']) {
    const nested = getCompositeStageNestedSvgs(win, doc, ch, v1ByChar);
    const ms = nested.map(measureRenderedNestedSvg).filter(Boolean).sort((a, b) => a.eff.x - b.eff.x);
    assert.equal(ms.length, 2, `「${ch}」が2部品で描画されること`);
    const ox = Math.max(0, Math.min(ms[0].eff.x + ms[0].eff.w, ms[1].eff.x + ms[1].eff.w) - Math.max(ms[0].eff.x, ms[1].eff.x));
    const oy = Math.max(0, Math.min(ms[0].eff.y + ms[0].eff.h, ms[1].eff.y + ms[1].eff.h) - Math.max(ms[0].eff.y, ms[1].eff.y));
    const ratio = (ox * oy) / Math.max(1, Math.min(ms[0].eff.w * ms[0].eff.h, ms[1].eff.w * ms[1].eff.h));
    assert.ok(ratio <= 0.15, `「${ch}」の左右部品重なりが 15% 以下であること (実測: ${Math.round(ratio * 100)}%)`);
  }

  const machi = getCompositeStageNestedSvgs(win, doc, '町', v1ByChar).map(measureRenderedNestedSvg).filter(Boolean);
  const machiHR = Math.max(machi[0].eff.h, machi[1].eff.h) / Math.max(1, Math.min(machi[0].eff.h, machi[1].eff.h));
  assert.ok(machiHR <= 1.35, `「町」の田・丁の高さ比が 1.35 以下であること (実測: ${machiHR.toFixed(2)})`);
});

test('Scenario: 検品チェッカー check-v2.cjs が部品古文字バランス検証を含め成功（exit 0）する', () => {
  const out = execFileSync(process.execPath, [CHECK_V2], { cwd: ROOT, encoding: 'utf8', stdio: 'pipe' });
  assert.ok(out.length > 0, 'check-v2.cjs が出力を返して正常終了すること');
});
