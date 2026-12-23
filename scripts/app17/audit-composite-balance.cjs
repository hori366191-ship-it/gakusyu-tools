#!/usr/bin/env node
'use strict';

/**
 * app17 v2 部品古文字バランス監査スクリプト（全265字）
 *
 * - site/app17 の v2 データ＋engine.js を VM 上で読み込み、Stage 1（部品古文字）を実際に描画
 * - 各 nested <svg> の実効描画 BBox（tight crop + ソフトフィット後）を実測
 * - 全体サイズ・部品面積比・枠外はみ出し・box 未充足を判定し、要注意フラグを付与
 * - 元漢字（KanjiVG s2 ストローク）の実インク BBox と比較し、配置・大きさの整合を出力
 * - 出力: 既定は JSON を標準出力、--md <path> で Markdown も出力（--md - で標準出力）
 *
 * 使い方:
 *   node scripts/app17/audit-composite-balance.cjs
 *   node scripts/app17/audit-composite-balance.cjs --md report.md
 *   node scripts/app17/audit-composite-balance.cjs --md - --json-out report.json
 *   node scripts/app17/audit-composite-balance.cjs --fail-on-issues
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { measureMarkupBBox, parseViewBox } = require('./svg-bbox.cjs');

const ROOT = path.resolve(__dirname, '..', '..');
const APP_DIR = path.join(ROOT, 'site', 'app17');

const THIN_STROKE_REFS = new Set(['一', '丨', '十', '丿', '丶', '乙']);
const ENCLOSURE_REFS = new Set(['广', '辶', '門', '囗', '冂', '疒', '厂', '勹', '穴', '弋', '匚', '匸', '行', '氣', '气', '廴', '走']);
const MIN_WHOLE_W = 72;
const MIN_WHOLE_H = 90;
const MAX_TWO_PART_AREA_RATIO = 8;
const BOUND_MIN = -2;
const BOUND_MAX = 202;
const MIN_FILL = 0.85;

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
    createElement(tag) { return new FakeElement(tag); }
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
    Math, Number, String, Array, Object, JSON, Set, Map, RegExp, parseFloat, parseInt, isNaN, isFinite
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

function measureRenderedNestedSvg(svgEl) {
  const x = parseFloat(svgEl.getAttribute('x')) || 0;
  const y = parseFloat(svgEl.getAttribute('y')) || 0;
  const w = parseFloat(svgEl.getAttribute('width')) || 0;
  const h = parseFloat(svgEl.getAttribute('height')) || 0;
  const vb = parseViewBox(svgEl.getAttribute('viewBox'));
  const par = svgEl.getAttribute('preserveAspectRatio') || 'xMidYMid meet';
  let markup = svgEl.innerHTML || '';
  if (!markup && svgEl.children.length) {
    markup = svgEl.children.map((c) => c.innerHTML || '').join('');
  }
  const ink = measureMarkupBBox(markup);
  if (!ink) return null;
  const ix0 = Math.max(ink.x, vb.x);
  const iy0 = Math.max(ink.y, vb.y);
  const ix1 = Math.min(ink.x + ink.w, vb.x + vb.w);
  const iy1 = Math.min(ink.y + ink.h, vb.y + vb.h);
  const clipped = (ix1 > ix0 && iy1 > iy0) ? { x: ix0, y: iy0, w: ix1 - ix0, h: iy1 - iy0 } : ink;
  if (par === 'none') {
    const sx = w / vb.w, sy = h / vb.h;
    return {
      box: { x, y, w, h },
      eff: { x: x + (clipped.x - vb.x) * sx, y: y + (clipped.y - vb.y) * sy, w: clipped.w * sx, h: clipped.h * sy }
    };
  }
  const s = Math.min(w / vb.w, h / vb.h);
  const ox = x + (w - vb.w * s) / 2;
  const oy = y + (h - vb.h * s) / 2;
  return {
    box: { x, y, w, h },
    eff: { x: ox + (clipped.x - vb.x) * s, y: oy + (clipped.y - vb.y) * s, w: clipped.w * s, h: clipped.h * s }
  };
}

function getCompositeStageNestedSvgs(win, doc, char, v1ByChar) {
  const engine = win.APP17V2Engine;
  const entry = engine.getV2Entry(char);
  const plan = engine.buildStagePlan(entry);
  const svg = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const renderer = engine.createStageRenderer(svg, entry, v1ByChar[char]);
  renderer.draw(plan.stops[1]);
  const stage1Cells = findAll(svg, (n) => n.getAttribute('data-stage') === '1');
  const nested = [];
  for (const cell of stage1Cells) {
    findAll(cell, (n) => n.tagName === 'svg', nested);
  }
  return nested;
}

// Stage 1 の描画順（赤=意符セル → 青=音符セル）に対応する部品順
function getStage1OrderedParts(win, char, parts) {
  const engine = win.APP17V2Engine;
  const entry = engine.getV2Entry(char);
  const plan = engine.buildStagePlan(entry);
  const item = plan && plan.items && plan.items[1];
  if (!item || item.colorMode !== 'composite') return parts;
  const sem = [];
  const pho = [];
  parts.forEach((p, i) => {
    let role = null;
    try { role = engine.resolvePhonoPartRole(char, Object.assign({}, p, { index: i })); } catch (e) { role = null; }
    if (role === 'semantic') sem.push(p);
    else if (role === 'phonetic') pho.push(p);
    else sem.push(p);
  });
  return sem.concat(pho);
}

function strokeBBox(item, roleFilter) {
  const pts = [];
  const s2 = item && item.s2;
  if (Array.isArray(s2)) {
    for (const stroke of s2) {
      if (!Array.isArray(stroke)) continue;
      for (const p of stroke) {
        if (Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1])) pts.push(p);
      }
    }
  }
  const strokes = item && Array.isArray(item.strokes) ? item.strokes : [];
  for (const stroke of strokes) {
    if (!stroke) continue;
    if (roleFilter && !roleFilter(stroke.role)) continue;
    const arr = Array.isArray(stroke.s2) ? stroke.s2 : (Array.isArray(stroke.s1) ? stroke.s1 : null);
    if (!arr) continue;
    for (const p of arr) {
      if (Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1])) pts.push(p);
    }
  }
  if (!pts.length) return null;
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const p of pts) {
    if (p[0] < minX) minX = p[0];
    if (p[0] > maxX) maxX = p[0];
    if (p[1] < minY) minY = p[1];
    if (p[1] > maxY) maxY = p[1];
  }
  return { x: minX, y: minY, w: Math.max(0.1, maxX - minX), h: Math.max(0.1, maxY - minY) };
}

function r2(v) { return Math.round(v * 100) / 100; }

function auditAll() {
  const { win, doc } = loadV2InVm();
  const engine = win.APP17V2Engine;
  const glyphs = win.APP17_V2_ANCIENT_GLYPHS;
  const items = win.APP17_V2_ITEMS;
  const v1ByChar = Object.fromEntries(win.KANJI_ORIGIN_DATA.items.map((it) => [it.char, it]));

  const records = [];
  const summary = {
    totalComposite: 0,
    outOfBounds: 0,
    lowFill: 0,
    narrowWhole: 0,
    badTwoPartRatio: 0,
    overStretched: 0,
    badOverlaps: 0,
    partCountMismatch: 0,
    missingInkBoxRefs: 0
  };
  const flaggedChars = [];

  for (const item of items) {
    const char = item.char;
    const g = glyphs[char];
    if (!g) continue;
    const era0 = (g.eras && g.eras[0]) || g;
    const parts = era0.parts || g.parts;
    if (!parts || !parts.length) continue;
    summary.totalComposite++;

    const nested = getCompositeStageNestedSvgs(win, doc, char, v1ByChar);
    const measured = [];
    for (const el of nested) {
      const m = measureRenderedNestedSvg(el);
      if (m) measured.push(Object.assign({ el }, m));
    }
    if (measured.length !== parts.length) summary.partCountMismatch++;
    const orderedParts = getStage1OrderedParts(win, char, parts);

    const flags = [];
    let ux0 = Infinity, uy0 = Infinity, ux1 = -Infinity, uy1 = -Infinity;
    const hasClip = parts.some((p) => p.clipRect);
    const partRecords = [];

    for (let i = 0; i < measured.length; i++) {
      const m = measured[i];
      const e = m.eff;
      if (e.x < ux0) ux0 = e.x;
      if (e.y < uy0) uy0 = e.y;
      if (e.x + e.w > ux1) ux1 = e.x + e.w;
      if (e.y + e.h > uy1) uy1 = e.y + e.h;
      const oob = (e.x < BOUND_MIN || e.y < BOUND_MIN || e.x + e.w > BOUND_MAX || e.y + e.h > BOUND_MAX);
      if (oob) { summary.outOfBounds++; }
      const fill = Math.max(e.w / Math.max(1, m.box.w), e.h / Math.max(1, m.box.h));
      const low = !hasClip && fill < MIN_FILL;
      if (low) summary.lowFill++;
      if (oob) flags.push(`part${i}:outOfBounds`);
      if (low) flags.push(`part${i}:lowFill`);
      // 過度な縦横引き伸ばし（ペシャンコ歪み > 2.3x、clip パーツは対象外）
      if (!m.el.getAttribute('clip-path')) {
        const vb = parseViewBox(m.el.getAttribute('viewBox'));
        const srcAr = vb.w / Math.max(0.1, vb.h);
        if (!(srcAr > 4.0 || srcAr < 0.25)) {
          const effAr = e.w / Math.max(0.1, e.h);
          const stretch = Math.max(effAr / srcAr, srcAr / effAr);
          if (stretch > 2.3) {
            summary.overStretched++;
            flags.push(`part${i}:overStretch(${stretch.toFixed(2)}x)`);
          }
        }
      }
      const p = orderedParts[i] || parts[i] || {};
      let partRole = p.role || null;
      try {
        if (engine.resolvePhonoPartRole) {
          const rr = engine.resolvePhonoPartRole(char, Object.assign({}, p, { index: i }));
          if (rr) partRole = rr;
        }
      } catch (e) { /* ignore */ }
      const srcGlyph = p.glyphRef ? glyphs[p.glyphRef] : null;
      if (p.glyphRef && srcGlyph && !p.clipRect) {
        const eraSrc = Number.isInteger(p.eraIndex) && Array.isArray(srcGlyph.eras) ? srcGlyph.eras[p.eraIndex] : srcGlyph;
        if (eraSrc && typeof eraSrc.markup === 'string' && !Array.isArray(eraSrc.inkBox)) summary.missingInkBoxRefs++;
      }
      partRecords.push({
        index: i,
        glyphRef: p.glyphRef || null,
        role: partRole,
        clip: Boolean(p.clipRect),
        box: { x: r2(m.box.x), y: r2(m.box.y), w: r2(m.box.w), h: r2(m.box.h) },
        eff: { x: r2(e.x), y: r2(e.y), w: r2(e.w), h: r2(e.h) },
        area: r2(e.w * e.h),
        fill: r2(fill)
      });
    }
    const uw = measured.length ? (ux1 - ux0) : 0;
    const uh = measured.length ? (uy1 - uy0) : 0;
    if (uw < MIN_WHOLE_W || uh < MIN_WHOLE_H) {
      summary.narrowWhole++;
      flags.push('whole:narrowOrSmall');
    }
    let areaRatio = null;
    if (parts.length === 2 && measured.length === 2 && !parts.some((p) => THIN_STROKE_REFS.has(p.glyphRef))) {
      const a0 = measured[0].eff.w * measured[0].eff.h;
      const a1 = measured[1].eff.w * measured[1].eff.h;
      areaRatio = Math.max(a0, a1) / Math.max(1, Math.min(a0, a1));
      if (areaRatio > MAX_TWO_PART_AREA_RATIO) {
        summary.badTwoPartRatio++;
        flags.push(`twoPartAreaRatio:${r2(areaRatio)}`);
      }
    }
    // 非囲み部品同士の重なり（>25%）
    const hasEnclosure = parts.some((p) => ENCLOSURE_REFS.has(p.glyphRef));
    const hasThinStroke = parts.some((p) => THIN_STROKE_REFS.has(p.glyphRef));
    if (!hasEnclosure && !hasThinStroke) {
      for (let i = 0; i < measured.length; i++) {
        for (let j = i + 1; j < measured.length; j++) {
          const a = measured[i].eff;
          const b = measured[j].eff;
          const ox = Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x));
          const oy = Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
          const ov = (ox * oy) / Math.max(1, Math.min(a.w * a.h, b.w * b.h));
          if (ov > 0.25) {
            summary.badOverlaps++;
            flags.push(`overlap:${Math.round(ov * 100)}%`);
          }
        }
      }
    }

    // 元漢字（KanjiVG s2）との比較（座標系 0..100 → 200x200 へ ×2 換算）
    const kbRaw = strokeBBox(v1ByChar[char]);
    const kb = kbRaw ? { x: kbRaw.x * 2, y: kbRaw.y * 2, w: kbRaw.w * 2, h: kbRaw.h * 2 } : null;
    const roleBBoxes = {};
    for (const roleName of ['semantic', 'phonetic', 'main']) {
      const rb = strokeBBox(v1ByChar[char], (r) => r === roleName);
      if (rb) roleBBoxes[roleName] = { x: r2(rb.x * 2), y: r2(rb.y * 2), w: r2(rb.w * 2), h: r2(rb.h * 2) };
    }
    for (const pr of partRecords) {
      const rb = pr.role && roleBBoxes[pr.role];
      if (!rb) continue;
      const ecx = pr.eff.x + pr.eff.w / 2;
      const ecy = pr.eff.y + pr.eff.h / 2;
      const tcx = rb.x + rb.w / 2;
      const tcy = rb.y + rb.h / 2;
      pr.kanjiRole = {
        target: rb,
        centerDelta: [r2(ecx - tcx), r2(ecy - tcy)],
        sizeRatio: { w: r2(pr.eff.w / Math.max(1, rb.w)), h: r2(pr.eff.h / Math.max(1, rb.h)) }
      };
    }
    let kanjiCompare = null;
    if (kb) {
      kanjiCompare = {
        bbox: { x: r2(kb.x), y: r2(kb.y), w: r2(kb.w), h: r2(kb.h) },
        aspect: r2(kb.w / kb.h),
        unionAspect: uh > 0 ? r2(uw / uh) : null,
        centerDelta: [r2((ux0 + ux1) / 2 - (kb.x + kb.w / 2)), r2((uy0 + uy1) / 2 - (kb.y + kb.h / 2))],
        unionSizeRatio: { w: r2(uw / Math.max(1, kb.w)), h: r2(uh / Math.max(1, kb.h)) },
        roleBBoxes
      };
      if (uw / Math.max(1, uh) > 3.2 || uh / Math.max(1, uw) > 3.2) flags.push('kanji:extremeAspect');
    }

    if (flags.length) flaggedChars.push(`${char}(${flags.join(',')})`);

    records.push({
      char,
      mode: item.mode || null,
      eras: Array.isArray(g.eras) ? g.eras.map((e) => e.script) : (g.script ? [g.script] : []),
      partCount: parts.length,
      parts: partRecords,
      union: { x: r2(ux0), y: r2(uy0), w: r2(uw), h: r2(uh) },
      areaRatio: areaRatio === null ? null : r2(areaRatio),
      kanji: kanjiCompare,
      flags
    });
  }

  return { summary, flaggedChars, records };
}

function buildMarkdown(report) {
  const lines = [];
  lines.push('# app17 v2 部品古文字バランス監査');
  lines.push('');
  const s = report.summary;
  lines.push(`- 対象部品古文字: ${s.totalComposite} 字`);
  lines.push(`- 枠外はみ出し: ${s.outOfBounds} 件`);
  lines.push(`- box 未充足(fill<${MIN_FILL}): ${s.lowFill} 件`);
  lines.push(`- 全体細長/極小(w<${MIN_WHOLE_W} または h<${MIN_WHOLE_H}): ${s.narrowWhole} 件`);
  lines.push(`- 2部品面積比>${MAX_TWO_PART_AREA_RATIO}倍: ${s.badTwoPartRatio} 件`);
  lines.push(`- 過度な引き伸ばし(>2.3x): ${s.overStretched} 件`);
  lines.push(`- 非囲み部品同士の重なり(>25%): ${s.badOverlaps} 件`);
  lines.push(`- 描画部品数不一致: ${s.partCountMismatch} 件`);
  lines.push(`- inkBox 欠落参照: ${s.missingInkBoxRefs} 件`);
  lines.push(`- 要注意字数: ${report.flaggedChars.length}`);
  lines.push('');
  lines.push('## 要注意字一覧');
  lines.push('');
  lines.push(report.flaggedChars.length ? report.flaggedChars.join(' ') : '（なし）');
  lines.push('');
  lines.push('## 全字詳細');
  lines.push('');
  lines.push('| 字 | 部品数 | 全体 w×h | 面積比 | 全体/元漢字(幅,高) | 部品 eff | フラグ |');
  lines.push('|---|---|---|---|---|---|---|');
  for (const rec of report.records) {
    const partsTxt = rec.parts.map((p) =>
      `${p.glyphRef}${p.clip ? '(clip)' : ''}: x${p.eff.x} y${p.eff.y} ${p.eff.w}×${p.eff.h}`
    ).join(' / ');
    const kr = rec.kanji ? `${rec.kanji.unionSizeRatio.w},${rec.kanji.unionSizeRatio.h}` : '-';
    lines.push(`| ${rec.char} | ${rec.partCount} | ${rec.union.w}×${rec.union.h} | ${rec.areaRatio === null ? '-' : rec.areaRatio} | ${kr} | ${partsTxt} | ${rec.flags.join(' ') || '-'} |`);
  }
  lines.push('');
  return lines.join('\n');
}

function parseArgs(argv) {
  const out = { md: null, jsonOut: null, failOnIssues: false, pretty: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--md' && argv[i + 1]) { out.md = argv[++i]; continue; }
    if (a.startsWith('--md=')) { out.md = a.slice(5); continue; }
    if (a === '--json-out' && argv[i + 1]) { out.jsonOut = argv[++i]; continue; }
    if (a.startsWith('--json-out=')) { out.jsonOut = a.slice(11); continue; }
    if (a === '--fail-on-issues') { out.failOnIssues = true; continue; }
    if (a === '--pretty') { out.pretty = true; continue; }
  }
  return out;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const report = auditAll();
  const json = JSON.stringify(report, null, args.pretty ? 2 : 0);
  if (args.jsonOut) {
    fs.mkdirSync(path.dirname(path.resolve(args.jsonOut)), { recursive: true });
    fs.writeFileSync(args.jsonOut, json + '\n', 'utf8');
  }
  const md = buildMarkdown(report);
  if (args.md && args.md !== '-') {
    fs.mkdirSync(path.dirname(path.resolve(args.md)), { recursive: true });
    fs.writeFileSync(args.md, md + '\n', 'utf8');
  }
  if (args.md === '-') {
    process.stdout.write(md + '\n');
  } else if (!args.jsonOut) {
    process.stdout.write(json + '\n');
  } else {
    process.stdout.write(JSON.stringify(report.summary) + '\n');
  }
  const s = report.summary;
  const issues = s.outOfBounds + s.lowFill + s.narrowWhole + s.badTwoPartRatio + s.overStretched + s.badOverlaps + s.partCountMismatch + s.missingInkBoxRefs;
  if (args.failOnIssues && issues > 0) process.exitCode = 1;
}

if (require.main === module) main();

module.exports = { auditAll, buildMarkdown, measureRenderedNestedSvg, loadV2InVm };
