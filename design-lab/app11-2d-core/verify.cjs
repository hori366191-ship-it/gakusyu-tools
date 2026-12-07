#!/usr/bin/env node
/*
 * 2D 構造最適化プロトタイプ（脂肪族コア）の Node 単体検証
 *
 *   node design-lab/app11-2d-core/verify.cjs
 *
 * 1) 24 物質の完全展開構造式: custom / expanded、全原子に明示座標・h=0、
 *    原子価合格、分子式（組成）完全一致、原子間最小距離（重なり 0）
 * 2) 25 変換: 交差 0・ノード貫通 0・ラベル衝突 0・ラベル自エッジ距離 ≤ 55px
 * 3) 平均辺長・屈曲数を計測して出力
 * 4) SVG 名前空間（xmlns）補完の確認
 */
'use strict';

const path = require('path');
const shared = require(path.join(__dirname, '..', '..', 'site', 'shared', 'organic-structure.js')).canonical;
const D = require(path.join(__dirname, 'data.js'));

const MIN_ATOM_DIST = 20;      // 構造式内の原子間最小距離（重なり 0）
const MAX_LABEL_DIST = 55;     // ラベル中心 ↔ 自エッジまでの距離上限
const LABEL_LINE_H = 15;       // ラベルの 1 行あたり高さ（当たり判定用）
const LABEL_CHAR_W = 11;       // 全角 1 文字の幅（当たり判定用）
const LABEL_PAD = 4;

let failures = 0;
const notes = [];

function ok(label) {
  notes.push('  ok  ' + label);
}
function fail(label, detail) {
  failures++;
  notes.push('  NG  ' + label + (detail ? '  -> ' + detail : ''));
}
function check(cond, label, detail) {
  if (cond) ok(label); else fail(label, detail);
}

/* ------------------------------------------------------------------
 * 1) 構造式
 * ------------------------------------------------------------------ */
function countComposition(atoms) {
  const counts = {};
  atoms.forEach((a) => { counts[a.el] = (counts[a.el] || 0) + 1; });
  return counts;
}

function formulaFromCounts(counts) {
  const order = [];
  if (counts.C) order.push('C');
  if (counts.H) order.push('H');
  Object.keys(counts).sort().forEach((el) => {
    if (el !== 'C' && el !== 'H' && counts[el]) order.push(el);
  });
  return order.map((el) => el + (counts[el] === 1 ? '' : counts[el])).join('');
}

function minAtomDistance(atoms) {
  let min = Infinity;
  for (let i = 0; i < atoms.length; i++) {
    for (let j = i + 1; j < atoms.length; j++) {
      const d = Math.hypot(atoms[i].x - atoms[j].x, atoms[i].y - atoms[j].y);
      if (d < min) min = d;
    }
  }
  return min;
}

const report = { structures: [], avgEdge: 0, bends: 0, edges: 0, straight: 0 };

function verifyStructures() {
  const ids = D.SUBSTANCES.map((s) => s.id);
  check(ids.length === 24, '24 物質が登録されている', 'count=' + ids.length);

  D.SUBSTANCES.forEach((item) => {
    const spec = item.spec;
    const label = item.id;
    if (!spec) return fail(label, '構造データなし');
    check(spec.type === 'custom', label + ': type=custom', spec.type);
    check(spec.mode === 'expanded', label + ': mode=expanded', spec.mode);

    let g;
    try {
      g = shared.buildStructure(spec);
    } catch (e) {
      return fail(label, 'buildStructure: ' + e.message);
    }

    const allExplicitH = g.atoms.every((a) => a.h === 0 || a.h == null);
    check(allExplicitH, label + ': 全原子は h=0（水素は明示原子）');

    const coordsOk = g.atoms.every((a) => Number.isFinite(a.x) && Number.isFinite(a.y));
    check(coordsOk, label + ': 全原子に明示座標');

    const elements = new Set(g.atoms.map((a) => a.el));
    const allowed = new Set(['C', 'H', 'O', 'Br', 'Cl', 'Na']);
    const unknown = [...elements].filter((el) => !allowed.has(el));
    check(unknown.length === 0, label + ': 元素は C/H/O/Br/Cl/Na のみ', unknown.join(','));

    const valence = shared._internal.checkValence(g);
    check(valence.ok, label + ': 原子価合格', valence.errors.join(' / '));

    const computed = shared.formulaOfGraph(g);
    check(computed === item.formula, label + ': 分子式一致 (' + item.formula + ')', computed);

    const counts = countComposition(g.atoms);
    check(formulaFromCounts(counts) === item.formula, label + ': 元素組成一致', JSON.stringify(counts));

    const bondsOk = g.bonds.every((b) => g.atoms[b.a] && g.atoms[b.b] && b.order >= 1 && b.order <= 3);
    check(bondsOk, label + ': 結合インデックス整合');

    // 全結合がグラフとして連結（Na+ は無結合の対イオンなので除外）
    const seen = new Set([0]);
    const stack = [0];
    const adj = g.atoms.map(() => []);
    g.bonds.forEach((b) => { adj[b.a].push(b.b); adj[b.b].push(b.a); });
    while (stack.length) {
      const cur = stack.pop();
      adj[cur].forEach((n) => { if (!seen.has(n)) { seen.add(n); stack.push(n); } });
    }
    const isolated = g.atoms.filter((a, i) => !seen.has(i) && a.el !== 'Na');
    check(isolated.length === 0, label + ': 構造が連結（孤立原子なし）');

    if (item.formula.indexOf('Na') !== -1) {
      const naIndex = g.atoms.findIndex((a) => a.el === 'Na');
      const na = g.atoms[naIndex];
      const naBonded = g.bonds.some((b) => b.a === naIndex || b.b === naIndex);
      check(na && na.charge === '+' && !naBonded && na.skipValence === true, label + ': Na+ は無結合の電荷付き原子');
      const anionO = g.atoms.filter((a) => a.el === 'O' && a.charge === '-');
      check(anionO.length === 1, label + ': -O- の負電荷');
    }

    const minD = minAtomDistance(g.atoms);
    check(minD >= MIN_ATOM_DIST, label + ': 原子間最小距離 ' + minD.toFixed(1) + 'px >= ' + MIN_ATOM_DIST);
    report.structures.push({ id: item.id, atoms: g.atoms.length, bonds: g.bonds.length, minDist: minD });
  });
}

/* ------------------------------------------------------------------
 * 2) エッジ幾何
 * ------------------------------------------------------------------ */
function rectOf(n, inset) {
  const k = inset || 0;
  return { x1: n.x - n.w / 2 + k, y1: n.y - n.h / 2 + k, x2: n.x + n.w / 2 - k, y2: n.y + n.h / 2 - k };
}

function segmentIntersectsRect(a, b, rect) {
  let t0 = 0, t1 = 1;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const p = [-dx, dx, -dy, dy];
  const q = [a.x - rect.x1, rect.x2 - a.x, a.y - rect.y1, rect.y2 - a.y];
  for (let i = 0; i < 4; i++) {
    if (p[i] === 0) {
      if (q[i] < 0) return false;
    } else {
      const r = q[i] / p[i];
      if (p[i] < 0) { if (r > t1) return false; if (r > t0) t0 = r; }
      else { if (r < t0) return false; if (r < t1) t1 = r; }
    }
  }
  return t1 - t0 > 0;
}

function cross(o, a, b) {
  return (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
}

function segmentsCross(a, b, c, d) {
  const d1 = cross(c, d, a);
  const d2 = cross(c, d, b);
  const d3 = cross(a, b, c);
  const d4 = cross(a, b, d);
  const eps = 1e-9;
  return ((d1 > eps && d2 < -eps) || (d1 < -eps && d2 > eps)) &&
         ((d3 > eps && d4 < -eps) || (d3 < -eps && d4 > eps));
}

function distPointSegment(p, a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len2 = dx * dx + dy * dy;
  let t = len2 === 0 ? 0 : ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(p.x - (a.x + dx * t), p.y - (a.y + dy * t));
}

function distPointPolyline(p, points) {
  let min = Infinity;
  for (let i = 1; i < points.length; i++) min = Math.min(min, distPointSegment(p, points[i - 1], points[i]));
  return min;
}

function labelBox(label) {
  const lines = label.lines || [];
  const w = Math.max.apply(null, lines.map((t) => t.length * LABEL_CHAR_W)) + LABEL_PAD * 2;
  const h = lines.length * LABEL_LINE_H + LABEL_PAD * 2;
  return { x1: label.x - w / 2, y1: label.y - h / 2, x2: label.x + w / 2, y2: label.y + h / 2, w: w, h: h };
}

function chipBox(chip) {
  if (!chip) return null;
  const w = chip.label.length * 10 + 16;
  return { x1: chip.x - w / 2, y1: chip.y - 9, x2: chip.x + w / 2, y2: chip.y + 9, w: w, h: 18 };
}

function boxesOverlap(a, b) {
  return a.x1 < b.x2 - 0.5 && b.x1 < a.x2 - 0.5 && a.y1 < b.y2 - 0.5 && b.y1 < a.y2 - 0.5;
}

function verifyMap() {
  const map = D.buildMap();
  check(map.nodes.length === 24, '24 ノード', String(map.nodes.length));
  check(map.edges.length === 25, '25 変換', String(map.edges.length));
  check(D.REACTIONS.filter((r) => r.chip).length === 2, '相手試薬チップは 2 本');

  const colGap = map.colX[1] - map.colX[0] - D.NODE_W;
  const rowGap = map.rowY[1] - map.rowY[0] - D.NODE_H;
  check(colGap >= 100 && colGap <= 116, '列間 ' + colGap + 'px（100〜116）');
  check(rowGap >= 88 && rowGap <= 104, '行間 ' + rowGap + 'px（88〜104）');

  let nodeOverlap = 0;
  for (let i = 0; i < map.nodes.length; i++) {
    for (let j = i + 1; j < map.nodes.length; j++) {
      if (boxesOverlap(rectOf(map.nodes[i]), rectOf(map.nodes[j]))) nodeOverlap++;
    }
  }
  check(nodeOverlap === 0, 'ノード重なり 0', String(nodeOverlap));

  const expect = { 'propane': [0, 0], 'ethyl-acetate': [5, 2], 'chloromethane': [5, 4], 'methane': [4, 4], 'acetic-anhydride': [4, 1] };
  Object.keys(expect).forEach((id) => {
    const n = map.byId[id];
    check(n && n.col === expect[id][0] && n.row === expect[id][1],
      '配置 ' + id + ' = col' + expect[id][0] + '/row' + expect[id][1]);
  });

  const primary = map.nodes.filter((n) => n.tier === 'primary').length;
  check(primary === 17, '主要骨格 17 物質', String(primary));

  let crossings = 0;
  let penetration = 0;
  let totalLen = 0;
  let totalBends = 0;

  map.edges.forEach((e) => {
    totalLen += e.length;
    totalBends += e.bends;
    if (e.bends === 0) report.straight++;

    map.nodes.forEach((n) => {
      const isOwn = n.id === e.from || n.id === e.to;
      const rect = rectOf(n, isOwn ? 2 : 0);
      for (let i = 1; i < e.points.length; i++) {
        if (segmentIntersectsRect(e.points[i - 1], e.points[i], rect)) {
          penetration++;
          fail('貫通 ' + e.id + ' x ' + n.id, 'segment ' + i);
          return;
        }
      }
    });
  });

  for (let i = 0; i < map.edges.length; i++) {
    for (let j = i + 1; j < map.edges.length; j++) {
      const A = map.edges[i];
      const B = map.edges[j];
      let crossed = false;
      for (let a = 1; a < A.points.length; a++) {
        for (let b = 1; b < B.points.length; b++) {
          if (segmentsCross(A.points[a - 1], A.points[a], B.points[b - 1], B.points[b])) crossed = true;
        }
      }
      if (crossed) { crossings++; fail('交差 ' + A.id + ' x ' + B.id); }
    }
  }
  check(crossings === 0, 'エッジ交差 0', String(crossings));
  check(penetration === 0, 'ノード貫通 0', String(penetration));

  const avg = totalLen / map.edges.length;
  report.avgEdge = avg;
  report.edges = map.edges.length;
  report.bends = totalBends;
  check(avg <= 105, '平均辺長 ' + avg.toFixed(1) + 'px <= 105px', avg.toFixed(2));

  let labelOverlapLabel = 0;
  let labelOverlapNode = 0;
  let labelFar = 0;
  let chipOnLine = 0;
  map.edges.forEach((e) => {
    const box = labelBox(e.label);
    const dist = distPointPolyline({ x: e.label.x, y: e.label.y }, e.points);
    if (dist > MAX_LABEL_DIST) { labelFar++; fail('ラベル距離 ' + e.id, dist.toFixed(1)); }
    map.nodes.forEach((n) => {
      if (boxesOverlap(box, rectOf(n, 1))) { labelOverlapNode++; fail('ラベルxノード ' + e.id + ' x ' + n.id); }
    });
    map.edges.forEach((other) => {
      if (other.id <= e.id) return;
      if (boxesOverlap(box, labelBox(other.label))) { labelOverlapLabel++; fail('ラベル衝突 ' + e.id + ' x ' + other.id); }
    });
    const cb = chipBox(e.chip);
    if (cb) {
      if (boxesOverlap(cb, box)) { labelOverlapLabel++; fail('チップxラベル ' + e.id); }
      map.nodes.forEach((n) => {
        if (boxesOverlap(cb, rectOf(n, 1))) { labelOverlapNode++; fail('チップxノード ' + e.id + ' x ' + n.id); }
      });
      // チップは矢印線に重ならない（2px の余白を確保）
      const inset = 2;
      const cbIn = { x1: cb.x1 + inset, y1: cb.y1 + inset, x2: cb.x2 - inset, y2: cb.y2 - inset };
      map.edges.forEach((other) => {
        for (let i = 1; i < other.points.length; i++) {
          if (segmentIntersectsRect(other.points[i - 1], other.points[i], cbIn)) {
            chipOnLine++;
            fail('チップxエッジ線 ' + e.id + ' x ' + other.id);
          }
        }
      });
      map.edges.forEach((other) => {
        if (other.id <= e.id || !other.chip) return;
        if (boxesOverlap(cb, chipBox(other.chip))) { chipOnLine++; fail('チップ同士 ' + e.id + ' x ' + other.id); }
      });
    }
  });
  check(labelOverlapLabel === 0, 'ラベル衝突 0', String(labelOverlapLabel));
  check(labelOverlapNode === 0, 'ラベルxノード重なり 0', String(labelOverlapNode));
  check(chipOnLine === 0, 'チップは矢印線・他チップと非重なり', String(chipOnLine));
  check(labelFar === 0, '全ラベル自エッジ距離 <= ' + MAX_LABEL_DIST + 'px');

  return map;
}

/* ------------------------------------------------------------------
 * 3) SVG（xmlns 補完）
 * ------------------------------------------------------------------ */
function verifySvg() {
  let missing = 0;
  D.SUBSTANCES.forEach((item) => {
    const raw = shared.renderStructure(item.spec, item.name + ' の構造式');
    const out = D.ensureXmlns(raw);
    if (!/^<svg[^>]*xmlns="http:\/\/www\.w3\.org\/2000\/svg"/.test(out)) {
      missing++; fail('xmlns ' + item.id);
    }
    if (/data-error="1"/.test(out)) fail('描画 ' + item.id, 'renderer returned error svg');
    if (!/viewBox="[-\d.]+ [-\d.]+ [\d.]+ [\d.]+"/.test(out)) fail('viewBox ' + item.id);
  });
  check(missing === 0, '全 24 構造式に xmlns を補完');
  const again = D.ensureXmlns(D.ensureXmlns(shared.renderStructure(D.SUBSTANCES[0].spec, 'x')));
  check((again.match(/xmlns=/g) || []).length === 1, 'xmlns を二重付与しない');
}

/* ------------------------------------------------------------------
 * 実行
 * ------------------------------------------------------------------ */
console.log('=== 2D 構造最適化プロトタイプ（脂肪族コア）検証 ===\n');
verifyStructures();
console.log('[構造式]');
console.log(notes.splice(0).join('\n'));

console.log('\n[マップ]');
const map = verifyMap();
console.log(notes.splice(0).join('\n'));

console.log('\n[SVG]');
verifySvg();
console.log(notes.splice(0).join('\n'));

console.log('\n=== 計測値 ===');
console.log('物質数: ' + D.SUBSTANCES.length + ' / 変換数: ' + map.edges.length);
console.log('平均辺長: ' + report.avgEdge.toFixed(1) + 'px（可視エッジ = ノード境界間）');
console.log('屈曲数合計: ' + report.bends + '（直線 ' + report.straight + ' 本 / 折れ ' + (report.edges - report.straight) + ' 本）');
const atomStats = report.structures.reduce((acc, s) => {
  acc.atoms += s.atoms; acc.bonds += s.bonds; acc.min = Math.min(acc.min, s.minDist); return acc;
}, { atoms: 0, bonds: 0, min: Infinity });
console.log('明示原子: 合計 ' + atomStats.atoms + ' / 結合: 合計 ' + atomStats.bonds + ' / 最小原子間距離: ' + atomStats.min.toFixed(1) + 'px');

console.log('\n=== 結果: ' + (failures === 0 ? 'PASS' : 'FAIL (' + failures + ')') + ' ===');
process.exit(failures === 0 ? 0 : 1);
