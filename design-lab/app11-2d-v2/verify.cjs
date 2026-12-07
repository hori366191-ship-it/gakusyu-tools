#!/usr/bin/env node
/*
 * design-lab/app11-2d-v2 総合検証（Node 単体・ブラウザ不要）
 *   node design-lab/app11-2d-v2/verify.cjs
 *
 * 1. 4 構造モジュール統合 = 158 物質（重複なし・data.js 接続 ID と一致）
 * 2. data.js の全 162 反応が edge / chip の reactionIds に収録
 * 3. 幾何: 島枠・ノード・エッジ交差/貫通・ラベル衝突・チップ衝突 = すべて 0
 * 4. 全 158 構造式 SVG（xmlns 付き・エラーなし）＋ 高分子 26 の括弧座標
 * 5. 平均辺長・屈曲数・キャンバス寸法を出力
 */
'use strict';

const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '../..');
const OS = require(path.join(ROOT, 'site/shared/organic-structure.js')).canonical;
const D = require(path.join(ROOT, 'site/app11/data.js'));
const MAP = require('./map-data.js');

const MODULES = ['structures-core.js', 'structures-arom-poly.js', 'structures-sec-core.js', 'structures-sec-bio-poly.js']
  .map(f => require('./' + f));
const SVG_NS = 'http://www.w3.org/2000/svg';
let failures = [];
let checks = 0;
function check(ok, label, detail) {
  checks++;
  if (!ok) failures.push(label + (detail ? ' — ' + detail : ''));
  return !!ok;
}

/* ---------------- normalize structures ---------------- */
const merged = {};
const perModule = [];
for (const mod of MODULES) {
  const ids = Object.keys(mod);
  perModule.push(ids);
  for (const id of ids) {
    const v = mod[id];
    const spec = v && v.structure ? v.structure : v;
    if (merged[id]) failures.push('structure duplicate: ' + id);
    merged[id] = spec;
  }
}
const structIds = Object.keys(merged);
const connected = new Set();
for (const r of D.reactions) {
  r.substrates.forEach(id => connected.add(id));
  r.products.forEach(id => connected.add(id));
}
check(structIds.length === 158, '構造モジュール統合は 158 物質', String(structIds.length));
check(connected.size === 158, 'data.js 接続物質は 158', String(connected.size));
const missingStruct = [...connected].filter(id => !merged[id]);
const extraStruct = structIds.filter(id => !connected.has(id));
check(missingStruct.length === 0, '接続 158 の構造式が漏れなく存在', missingStruct.join(','));
check(extraStruct.length === 0, '接続外の構造式が混入していない', extraStruct.join(','));
check(new Set(structIds).size === structIds.length, '構造 ID に重複なし');
perModule.forEach((ids, i) => check(ids.length > 0, 'モジュール ' + (i + 1) + ' が空でない'));

/* ---------------- map completeness ---------------- */
const mapNodeIds = new Set(MAP.nodes.map(n => n.id));
check(MAP.nodes.length === 158, 'map ノードは 158', String(MAP.nodes.length));
check(mapNodeIds.size === 158, 'map ノード ID 重複なし');
check([...connected].every(id => mapNodeIds.has(id)), 'map ノード = data.js 接続 158');
check([...mapNodeIds].every(id => connected.has(id)), 'map に余剰ノードなし');
check(MAP.islands.length === 6, '島は 6', String(MAP.islands.length));
const islandOf = {};
MAP.islands.forEach(isl => { check(isl.w > 0 && isl.h > 0, '島寸法が正: ' + isl.id); });
MAP.nodes.forEach(n => {
  if (!MAP.islands.some(i => i.id === n.island)) failures.push('unknown island ' + n.id);
  islandOf[n.id] = n.island;
});
check(MAP.isolated.length === 269, '孤立物質は 269', String(MAP.isolated.length));
check(MAP.isolated.length + MAP.nodes.length === 427, '全 427 物質を網羅');

/* ---------------- reaction coverage ---------------- */
const covered = new Set();
MAP.edges.forEach(e => e.reactionIds.forEach(id => covered.add(id)));
MAP.chips.forEach(c => c.reactionIds.forEach(id => covered.add(id)));
const missingReactions = D.reactions.filter(r => !covered.has(r.id)).map(r => r.id);
check(missingReactions.length === 0, '全 162 反応が edge/chip に収録', missingReactions.join(','));
const extraReactions = [...covered].filter(id => !D.reactions.some(r => r.id === id));
check(extraReactions.length === 0, '未知の反応 ID が混入していない', extraReactions.join(','));
check(D.reactions.length === 162, 'data.js 反応数は 162', String(D.reactions.length));

let wrongDir = 0;
for (const e of MAP.edges) {
  for (const rid of e.reactionIds) {
    const r = D.reactions.find(x => x.id === rid);
    if (!r || !r.substrates.includes(e.from) || !r.products.includes(e.to)) {
      wrongDir++;
      failures.push('reverse edge: ' + e.from + ' -> ' + e.to + ' (' + rid + ')');
    }
  }
}
check(wrongDir === 0, '逆向き実線エッジ 0', String(wrongDir));
check(MAP.edges.length >= 105, '実線エッジ ≥ 105', String(MAP.edges.length));
const PRIMARY_EXTRA = ['ethyne', 'oleic-acid', 'sodium-oleate', 'pva'];
const primaryVisible = MAP.nodes.filter(n => n.tier === 'primary' || PRIMARY_EXTRA.includes(n.id));
check(primaryVisible.length === 88, '主要表示は 88 物質', String(primaryVisible.length));
const edgeKeys = new Set(MAP.edges.map(e => e.from + '>' + e.to));
['ethyne>ethene', 'pva>vinylon', 'ethanol>ethanal', 'ethanal>acetic-acid', 'benzene>nitrobenzene',
  'nitrobenzene>aniline', 'vinyl-chloride>pvc', 'vinyl-acetate>pvac', 'pvac>pva'].forEach(k => {
  check(edgeKeys.has(k), '主要スパインが実線: ' + k);
});

/* ---------------- geometry helpers ---------------- */
const EPS = 0.01;
function overlapRect(a, b, pad) {
  pad = pad || 0;
  return a.x + pad < b.x + b.w && a.x + a.w - pad > b.x && a.y + pad < b.y + b.h && a.y + a.h - pad > b.y;
}
function rectOf(n) { return { x: n.x, y: n.y, w: n.w, h: n.h }; }
function segSeg(a, b) {
  const p1 = a[0], p2 = a[1], p3 = b[0], p4 = b[1];
  const cross = (ax, ay, bx, by) => ax * by - ay * bx;
  const d1 = cross(p4[0] - p3[0], p4[1] - p3[1], p1[0] - p3[0], p1[1] - p3[1]);
  const d2 = cross(p4[0] - p3[0], p4[1] - p3[1], p2[0] - p3[0], p2[1] - p3[1]);
  const d3 = cross(p2[0] - p1[0], p2[1] - p1[1], p3[0] - p1[0], p3[1] - p1[1]);
  const d4 = cross(p2[0] - p1[0], p2[1] - p1[1], p4[0] - p1[0], p4[1] - p1[1]);
  return ((d1 > EPS && d2 < -EPS) || (d1 < -EPS && d2 > EPS)) &&
    ((d3 > EPS && d4 < -EPS) || (d3 < -EPS && d4 > EPS));
}
function segHitsRect(p, q, r, shrink) {
  shrink = shrink || 0;
  const x0 = r.x + shrink, y0 = r.y + shrink, x1 = r.x + r.w - shrink, y1 = r.y + r.h - shrink;
  // both endpoints outside on same side
  if ((p[0] < x0 && q[0] < x0) || (p[0] > x1 && q[0] > x1) || (p[1] < y0 && q[1] < y0) || (p[1] > y1 && q[1] > y1)) return false;
  // horizontal / vertical fast path
  if (Math.abs(p[1] - q[1]) < 1e-9) {
    const y = p[1];
    if (y <= y0 || y >= y1) return false;
    return Math.max(Math.min(p[0], q[0]), x0) < Math.min(Math.max(p[0], q[0]), x1);
  }
  if (Math.abs(p[0] - q[0]) < 1e-9) {
    const x = p[0];
    if (x <= x0 || x >= x1) return false;
    return Math.max(Math.min(p[1], q[1]), y0) < Math.min(Math.max(p[1], q[1]), y1);
  }
  const edges = [[[x0, y0], [x1, y0]], [[x1, y0], [x1, y1]], [[x1, y1], [x0, y1]], [[x0, y1], [x0, y0]]];
  for (const e of edges) {
    const d1x = q[0] - p[0], d1y = q[1] - p[1];
    const d2x = e[1][0] - e[0][0], d2y = e[1][1] - e[0][1];
    const den = d1x * d2y - d1y * d2x;
    if (Math.abs(den) < 1e-9) continue;
    const t = ((e[0][0] - p[0]) * d2y - (e[0][1] - p[1]) * d2x) / den;
    const u = ((e[0][0] - p[0]) * d1y - (e[0][1] - p[1]) * d1x) / den;
    if (t >= 0 && t <= 1 && u >= 0 && u <= 1) return true;
  }
  return false;
}

/* 3a islands */
let islandOverlaps = 0;
for (let i = 0; i < MAP.islands.length; i++) {
  for (let j = i + 1; j < MAP.islands.length; j++) {
    const a = MAP.islands[i], b = MAP.islands[j];
    if (overlapRect(a, b, 0)) { islandOverlaps++; failures.push('island overlap: ' + a.id + ' / ' + b.id); }
    // minimum separation
    const dx = Math.max(0, Math.max(a.x - (b.x + b.w), b.x - (a.x + a.w)));
    const dy = Math.max(0, Math.max(a.y - (b.y + b.h), b.y - (a.y + a.h)));
    if (Math.max(dx, dy) < 60) failures.push('island gap < 60: ' + a.id + '/' + b.id + ' = ' + Math.max(dx, dy));
  }
}
check(islandOverlaps === 0, '島枠の重なり 0');

/* 3b nodes */
let nodeOverlaps = 0, outside = 0;
const nodeRects = MAP.nodes.map(rectOf);
for (let i = 0; i < MAP.nodes.length; i++) {
  for (let j = i + 1; j < MAP.nodes.length; j++) {
    if (overlapRect(nodeRects[i], nodeRects[j], 0)) { nodeOverlaps++; failures.push('node overlap: ' + MAP.nodes[i].id + '/' + MAP.nodes[j].id); }
  }
  const isl = MAP.islands.find(x => x.id === MAP.nodes[i].island);
  const r = nodeRects[i];
  if (r.x < isl.x || r.y < isl.y || r.x + r.w > isl.x + isl.w || r.y + r.h > isl.y + isl.h) {
    outside++; failures.push('node outside island: ' + MAP.nodes[i].id);
  }
}
check(nodeOverlaps === 0, '全 158 ノードの重なり 0', String(nodeOverlaps));
check(outside === 0, '島枠外はみ出し 0', String(outside));

/* 3c edges */
let crossings = 0, penetrations = 0, tooLong = 0;
const edgeSegs = MAP.edges.map(e => ({ id: e.id, a: e.points[0], b: e.points[1] }));
for (const e of MAP.edges) {
  for (const n of MAP.nodes) {
    if (n.id === e.from || n.id === e.to) continue;
    if (segHitsRect(e.points[0], e.points[1], rectOf(n), 1)) {
      penetrations++; failures.push('edge penetrates node: ' + e.id + ' / ' + n.id);
    }
  }
  const len = Math.abs(e.points[1][0] - e.points[0][0]) + Math.abs(e.points[1][1] - e.points[0][1]);
  if (len > 400) { tooLong++; failures.push('edge too long: ' + e.id + ' ' + len); }
}
for (let i = 0; i < edgeSegs.length; i++) {
  for (let j = i + 1; j < edgeSegs.length; j++) {
    if (segSeg([edgeSegs[i].a, edgeSegs[i].b], [edgeSegs[j].a, edgeSegs[j].b])) {
      crossings++; failures.push('edge crossing: ' + edgeSegs[i].id + ' x ' + edgeSegs[j].id);
    }
  }
}
check(penetrations === 0, 'エッジのノード貫通 0', String(penetrations));
check(crossings === 0, 'エッジ交差 0', String(crossings));
check(tooLong === 0, 'エッジ長が 400px 以下');

/* 3d labels */
function labelRect(e) {
  const text = String(e.label || '');
  const w = text.length * 9 + 10;
  const h = 14;
  return { x: e.labelPos.x - w / 2, y: e.labelPos.y - h / 2, w, h };
}
let labelCollisions = 0, labelNodeHits = 0, labelFar = 0;
const labelRects = MAP.edges.filter(e => e.labelPos && e.label).map(e => ({ id: e.id, r: labelRect(e) }));
for (const e of MAP.edges) {
  if (!e.labelPos || !e.label) continue;
  const r = labelRect(e);
  for (const n of MAP.nodes) {
    if (overlapRect(r, rectOf(n), 0)) { labelNodeHits++; failures.push('label overlaps node: ' + e.id + ' / ' + n.id); }
  }
  const dist = Math.abs(e.labelPos.y - e.points[0][1]);
  if (dist > 65) { labelFar++; failures.push('label far from own edge: ' + e.id + ' ' + dist); }
}
for (let i = 0; i < labelRects.length; i++) {
  for (let j = i + 1; j < labelRects.length; j++) {
    if (overlapRect(labelRects[i].r, labelRects[j].r, 0)) {
      labelCollisions++; failures.push('label collision: ' + labelRects[i].id + ' / ' + labelRects[j].id);
    }
  }
}
check(labelCollisions === 0, 'ラベル相互衝突 0', String(labelCollisions));
check(labelNodeHits === 0, 'ラベルとノードの重なり 0', String(labelNodeHits));
check(labelFar === 0, 'ラベルは自エッジから 65px 以内', String(labelFar));

/* 3e chips */
let chipChip = 0, chipNode = 0, chipWire = 0, chipOutside = 0, chipFar = 0;
for (let i = 0; i < MAP.chips.length; i++) {
  const c = MAP.chips[i];
  const cr = { x: c.x, y: c.y, w: c.w, h: c.h };
  for (let j = i + 1; j < MAP.chips.length; j++) {
    const d = MAP.chips[j];
    if (overlapRect(cr, { x: d.x, y: d.y, w: d.w, h: d.h }, 0)) { chipChip++; failures.push('chip overlap: ' + c.id + ' / ' + d.id); }
  }
  for (const n of MAP.nodes) {
    if (overlapRect(cr, rectOf(n), 0)) { chipNode++; failures.push('chip overlaps node: ' + c.id + ' / ' + n.id); }
  }
  for (const e of MAP.edges) {
    if (segHitsRect(e.points[0], e.points[1], cr, 0)) { chipWire++; failures.push('chip overlaps wire: ' + c.id + ' / ' + e.id); }
  }
  const isl = MAP.islands.find(x => x.id === islandOf[c.from]);
  if (!isl || c.x < isl.x || c.y < isl.y || c.x + c.w > isl.x + isl.w || c.y + c.h > isl.y + isl.h) {
    chipOutside++; failures.push('chip outside island: ' + c.id);
  }
  const src = MAP.nodes.find(n => n.id === c.from);
  if (!src) { failures.push('chip source missing: ' + c.id); continue; }
  const dx = Math.max(0, src.x - (c.x + c.w), c.x - (src.x + src.w));
  const dy = Math.max(0, src.y - (c.y + c.h), c.y - (src.y + src.h));
  const dist = Math.hypot(dx, dy);
  if (dist > 90) { chipFar++; failures.push('chip too far from node: ' + c.id + ' ' + Math.round(dist)); }
}
check(chipChip === 0, 'チップ相互の重なり 0', String(chipChip));
check(chipNode === 0, 'チップとノードの重なり 0', String(chipNode));
check(chipWire === 0, 'チップと矢印線の重なり 0', String(chipWire));
check(chipOutside === 0, 'チップは島枠内', String(chipOutside));
check(chipFar === 0, 'チップは対応ノードから 90px 以内', String(chipFar));

/* ---------------- チップのラベル・他島導線 ---------------- */
const chipByTarget = new Map();
MAP.chips.forEach(c => {
  if (c.targetId) {
    if (!chipByTarget.has(c.targetId)) chipByTarget.set(c.targetId, []);
    chipByTarget.get(c.targetId).push(c);
  }
});
/* 誤誘導ラベル: pet は PET（ポリエチレンではない） */
const petChips = chipByTarget.get('pet') || [];
check(petChips.length > 0, 'pet への移動チップが存在');
check(petChips.every(c => !/ポリエチレン/.test(c.label)), 'pet のラベルに「ポリエチレン」を使わない', petChips.map(c => c.label).join(','));
check(petChips.every(c => /PET/.test(c.label)), 'pet のラベルは PET', petChips.map(c => c.label).join(','));

const SHORT_ABBR = { pvc: 'PVC', pmma: 'PMMA', ptfe: 'PTFE', sbr: 'SBR', iir: 'IIR', pan: 'PAN', br: 'BR', pvac: 'PVAc', pva: 'PVA' };
let abbrBad = 0;
for (const id of Object.keys(SHORT_ABBR)) {
  for (const c of chipByTarget.get(id) || []) {
    if (!check(c.label.indexOf(SHORT_ABBR[id]) >= 0, '略称ラベルが正確: ' + id, c.label)) abbrBad++;
  }
}
check(abbrBad === 0, '紛らわしい略称ラベル 0', String(abbrBad));

let crossBad = 0;
for (const c of MAP.chips) {
  if (!c.targetId) continue;
  const tgt = MAP.nodes.find(n => n.id === c.targetId);
  if (!tgt) continue;
  const srcIsland = islandOf[c.from];
  const cross = tgt.island !== srcIsland;
  if (c.targetIsland !== tgt.island) { crossBad++; failures.push('chip targetIsland mismatch: ' + c.id); }
  if (!!c.isCrossIsland !== cross) { crossBad++; failures.push('chip isCrossIsland mismatch: ' + c.id); }
}
check(crossBad === 0, '他島ジャンプ判定が正しい', String(crossBad));

/* 受信側（高分子）への入口チップ */
const ENTRY = [
  ['polyethylene', 'ethene'],
  ['polypropylene', 'propene'],
  ['polystyrene', 'styrene'],
  ['polyacetylene', 'ethyne'],
  ['phenol-resin', 'phenol']
];
let entryMissing = 0;
for (const [polyId, monomerId] of ENTRY) {
  const found = MAP.chips.find(c => c.from === polyId && c.targetId === monomerId && c.direction === 'in');
  if (!found) { entryMissing++; failures.push('entry chip missing: ' + polyId + ' -> ' + monomerId); continue; }
  check(found.isCrossIsland === true, '入口チップは他島ジャンプ: ' + polyId, String(found.isCrossIsland));
}
check(entryMissing === 0, '高分子への入口チップが 5 本そろう', String(entryMissing));

/* ---------------- 縦エッジの反応ラベル ---------------- */
let vNoLabel = 0, vFar = 0;
for (const e of MAP.edges.filter(x => x.orientation === 'v')) {
  if (!e.label || !e.labelPos) { vNoLabel++; failures.push('vertical edge without label: ' + e.id); continue; }
  const dist = Math.abs(e.labelPos.y - e.points[0][1]);
  if (dist > 65) { vFar++; failures.push('vertical label far from edge: ' + e.id + ' ' + dist); }
}
check(vNoLabel === 0, '縦エッジ 58 本に反応ラベル', String(vNoLabel));
check(vFar === 0, '縦ラベルは自エッジから 65px 以内', String(vFar));

/* ---------------- SVG generation ---------------- */
/* 高分子ダミー端点 C の厳密判定（app.js と同一条件）
 * Na⁺ / Ag / Cu など金属表記を除去対象に巻き込まない。 */
function isDummyEndpoint(spec, a) {
  return Boolean(spec && spec.polymerBracket) && a.el === 'C' &&
    a.skipValence === true && a.label === '' && !a.charge;
}
function bracketGeometry(spec) {
  const pb = spec.polymerBracket;
  if (!pb) return null;
  const dummies = (spec.atoms || []).filter(a => isDummyEndpoint(spec, a));
  const mids = [];
  dummies.forEach(a => {
    const idx = spec.atoms.indexOf(a);
    (spec.bonds || []).forEach(b => {
      if (b.a !== idx && b.b !== idx) return;
      if ((b.order || 1) !== 1) return;
      const o = spec.atoms[b.a === idx ? b.b : b.a];
      if (!o) return;
      mids.push((a.x + o.x) / 2);
    });
  });
  const ys = spec.atoms.map(a => a.y);
  let yTop = typeof pb.yTop === 'number' ? pb.yTop : Math.min(...ys) - 14;
  let yBottom = typeof pb.yBottom === 'number' ? pb.yBottom : Math.max(...ys) + 14;
  if (yTop > yBottom) { const t = yTop; yTop = yBottom; yBottom = t; }
  return {
    left: mids.length ? Math.min(...mids) : pb.x1,
    right: mids.length ? Math.max(...mids) : pb.x2,
    yTop, yBottom, mids, dummyCount: dummies.length
  };
}
function stripDummyLabels(svg, spec) {
  const dummies = (spec.atoms || []).filter(a => isDummyEndpoint(spec, a));
  if (!dummies.length) return svg;
  return svg.replace(/<text\b[^>]*>[\s\S]*?<\/text>/g, tag => {
    const mx = tag.match(/\bx="([-\d.]+)"/), my = tag.match(/\by="([-\d.]+)"/);
    if (!mx || !my) return tag;
    const x = parseFloat(mx[1]), y = parseFloat(my[1]);
    return dummies.some(d => Math.abs(d.x - x) < 0.75 && Math.abs(d.y - y) < 0.75) ? '' : tag;
  });
}
function dummyTexts(svg, spec) {
  const dummies = (spec.atoms || []).filter(a => isDummyEndpoint(spec, a));
  let n = 0;
  svg.replace(/<text\b[^>]*>[\s\S]*?<\/text>/g, tag => {
    const mx = tag.match(/\bx="([-\d.]+)"/), my = tag.match(/\by="([-\d.]+)"/);
    if (mx && my && dummies.some(d => Math.abs(d.x - parseFloat(mx[1])) < 0.75 && Math.abs(d.y - parseFloat(my[1])) < 0.75)) n++;
    return tag;
  });
  return n;
}
function buildSvg(id, name) {
  const spec = merged[id];
  let svg = OS.renderStructure(spec, name || id);
  if (!/xmlns=/.test(svg)) svg = svg.replace('<svg ', '<svg xmlns="' + SVG_NS + '" ');
  svg = stripDummyLabels(svg, spec);
  const b = bracketGeometry(spec);
  if (b) {
    const m = svg.match(/viewBox="([^"]+)"/);
    if (m) {
      const v = m[1].split(/[\s,]+/).map(Number);
      const x0 = Math.min(v[0], b.left - 12), x1 = Math.max(v[0] + v[2], b.right + 24);
      const y0 = Math.min(v[1], b.yTop - 10), y1 = Math.max(v[1] + v[3], b.yBottom + 10);
      svg = svg.replace(m[0], 'viewBox="' + x0 + ' ' + y0 + ' ' + (x1 - x0) + ' ' + (y1 - y0) + '"');
    }
    const hook = 8;
    const d = ['M', b.left + hook, b.yTop, 'H', b.left, 'V', b.yBottom, 'H', b.left + hook,
      'M', b.right - hook, b.yTop, 'H', b.right, 'V', b.yBottom, 'H', b.right - hook].join(' ');
    svg = svg.replace('</svg>', '<path d="' + d + '" fill="none"/><text x="' + (b.right + 6) + '" y="' + (b.yBottom + 4) + '">n</text></svg>');
  }
  return svg;
}
function bracketFitsViewBox(svg, b) {
  const m = svg.match(/viewBox="([^"]+)"/);
  if (!m) return false;
  const v = m[1].split(/\s+/).map(Number);
  return b.left >= v[0] && b.right <= v[0] + v[2] && b.yTop >= v[1] && b.yBottom <= v[1] + v[3];
}
let svgBad = 0, noXmlns = 0, errorSvg = 0, vbBad = 0;
const polyIds = [];
for (const id of structIds) {
  const name = (MAP.nodes.find(n => n.id === id) || {}).name || id;
  const spec = merged[id];
  const svg = buildSvg(id, name);
  if (svg.indexOf('xmlns="' + SVG_NS + '"') < 0) { noXmlns++; failures.push('xmlns missing: ' + id); }
  if (/data-error="1"/.test(svg)) { errorSvg++; failures.push('structure error: ' + id); }
  if (!/viewBox="[-\d. ]+"/.test(svg)) { vbBad++; failures.push('viewBox missing: ' + id); }
  if (!/<svg[\s>]/.test(svg) || !/<\/svg>$/.test(svg)) { svgBad++; failures.push('svg malformed: ' + id); }
  if (spec.polymerBracket) {
    polyIds.push(id);
    const b = bracketGeometry(spec);
    if (!(b && isFinite(b.left) && isFinite(b.right) && isFinite(b.yTop) && isFinite(b.yBottom) && b.left < b.right && b.yTop < b.yBottom)) {
      failures.push('bracket invalid: ' + id);
    }
    if (!(b.dummyCount >= 2 && b.mids.length >= 2)) failures.push('bracket open bonds not detected: ' + id);
    const xs = spec.atoms.map(a => a.x);
    const minX = Math.min(...xs), maxX = Math.max(...xs);
    if (b.left <= minX - 40 || b.right >= maxX + 40) failures.push('bracket outside atom bounds: ' + id);
    if (!bracketFitsViewBox(svg, b)) failures.push('bracket clipped by viewBox: ' + id);
    if (dummyTexts(svg, spec) !== 0) failures.push('dummy endpoint C text remains: ' + id);
  }
}
check(noXmlns === 0, '全 158 SVG に xmlns', String(noXmlns));
check(errorSvg === 0, '全 158 SVG がエラーなし', String(errorSvg));
check(vbBad === 0, '全 158 SVG に viewBox', String(vbBad));
check(svgBad === 0, '全 158 SVG が整形式', String(svgBad));
check(polyIds.length === 26, '高分子括弧は 26 物質', String(polyIds.length));

/* ---------------- 金属表記（Na⁺ / Ag / Cu）の残存 ---------------- */
const METAL_TEXT = {
  'sodium-methoxide': 'Na',
  'sodium-ethoxide': 'Na',
  'sodium-acetate': 'Na',
  'sodium-phenoxide': 'Na',
  'sodium-salicylate': 'Na',
  'sodium-benzoate': 'Na',
  'sodium-benzenesulfonate': 'Na',
  'sodium-stearate': 'Na',
  'sodium-palmitate': 'Na',
  'sodium-oleate': 'Na',
  'silver-acetylide': 'Ag',
  'copper-i-acetylide': 'Cu'
};
let metalMissing = 0;
for (const id of Object.keys(METAL_TEXT)) {
  const sym = METAL_TEXT[id];
  const spec = merged[id];
  if (!check(spec, '金属物質の構造式が存在: ' + id)) { metalMissing++; continue; }
  const svg = buildSvg(id, (MAP.nodes.find(n => n.id === id) || {}).name || id);
  const re = new RegExp('<text\\b[^>]*>\\s*' + sym + '\\s*</text>', 'g');
  const hits = (svg.match(re) || []).length;
  if (!check(hits > 0, '最終 SVG に ' + sym + ' 表記が残存: ' + id)) metalMissing++;
}
check(metalMissing === 0, '金属 12 物質の元素表記が消えていない', String(metalMissing));

/* ---------------- metrics ---------------- */
let sumLen = 0, bends = 0;
for (const e of MAP.edges) {
  sumLen += Math.hypot(e.points[1][0] - e.points[0][0], e.points[1][1] - e.points[0][1]);
  bends += Math.max(0, e.points.length - 2);
}
const avgLen = MAP.edges.length ? sumLen / MAP.edges.length : 0;
const report = {
  structures: structIds.length,
  nodes: MAP.nodes.length,
  islands: MAP.islands.length,
  reactions: D.reactions.length,
  solidEdges: MAP.edges.length,
  chips: MAP.chips.length,
  avgEdgeLength: Math.round(avgLen * 10) / 10,
  totalBends: bends,
  canvas: MAP.meta.worldW + ' x ' + MAP.meta.worldH,
  primaryNodes: MAP.meta.primaryCount,
  isolated: MAP.isolated.length
};

if (failures.length) {
  console.error('FAIL (' + failures.length + ' / ' + checks + ' checks)');
  failures.slice(0, 40).forEach(f => console.error(' - ' + f));
  if (failures.length > 40) console.error(' ... and ' + (failures.length - 40) + ' more');
  process.exit(1);
}
console.log('PASS — all ' + checks + ' checks');
console.log(JSON.stringify(report, null, 2));
process.exit(0);
