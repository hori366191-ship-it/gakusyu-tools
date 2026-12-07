#!/usr/bin/env node
/*
 * design-lab/app11-2d-v2 後半 45 物質（島②芳香族 30 / 島⑥高分子・単量体 15）の単体検証。
 *
 *   1. 45 ID がすべて存在し、type:"custom" / mode:"expanded" / 全原子 h:0
 *   2. 共有描画器（../../site/shared/organic-structure.js）の checkValence 合格
 *   3. renderStructure が data-error なしの SVG を生成
 *   4. 原子間最小距離 >= 18px（24px 未満は参考表示）
 *   5. 低分子 35 物質は分子式（元素組成）が完全一致
 *   6. 高分子 10 物質は polymerBracket が有効な座標を持つ
 *
 * 使い方: node design-lab/app11-2d-v2/verify-structures-arom-poly.cjs
 */
'use strict';

const path = require('path');
const lib = require(path.join(__dirname, '../../site/shared/organic-structure.js'));
const renderer = lib.canonical;
const map = require('./structures-arom-poly.js');

const AROMATIC_30 = [
  /* 既存 14 */
  'hexachlorocyclohexane', 'benzene', 'chlorobenzene', 'benzenesulfonic-acid', 'cumene',
  'phenol', 'sodium-phenoxide', 'salicylic-acid', 'nitrobenzene', 'aniline',
  'acetanilide', 'benzenediazonium-chloride', 'p-hydroxyazobenzene', 'benzoic-acid',
  /* 新規 16 */
  'cumene-hydroperoxide', '2,4,6-tribromophenol', 'picric-acid', 'methyl-salicylate',
  'aspirin', 'phenolphthalein', 'aniline-hydrochloride', 'benzyl-alcohol', 'benzaldehyde',
  'sodium-benzoate', 'phthalic-acid', 'phthalic-anhydride', 'p-xylene',
  'terephthalic-acid', 'ethylbenzene', 'styrene'
];

const MONOMERS_5 = [
  'vinyl-chloride', 'caprolactam', 'adipic-acid', 'hexamethylenediamine', 'ethylene-glycol'
];

const POLYMERS_10 = [
  'polyethylene', 'polypropylene', 'polystyrene', 'pvc', 'polyacetylene',
  'pva', 'vinylon', 'nylon6', 'nylon66', 'pet'
];

const ALL = AROMATIC_30.concat(MONOMERS_5, POLYMERS_10);
const POLYMER_SET = new Set(POLYMERS_10);
const MIN_DIST = 18;
const COMFORT_DIST = 24;

/* 宣言した分子式（元素組成）。高分子は繰り返し単位の組成。 */
const EXPECTED_FORMULA = {
  'hexachlorocyclohexane': 'C6H6Cl6',
  'benzene': 'C6H6',
  'chlorobenzene': 'C6H5Cl',
  'benzenesulfonic-acid': 'C6H6O3S',
  'cumene': 'C9H12',
  'phenol': 'C6H6O',
  'sodium-phenoxide': 'C6H5NaO',
  'salicylic-acid': 'C7H6O3',
  'nitrobenzene': 'C6H5NO2',
  'aniline': 'C6H7N',
  'acetanilide': 'C8H9NO',
  'benzenediazonium-chloride': 'C6H5ClN2',
  'p-hydroxyazobenzene': 'C12H10N2O',
  'benzoic-acid': 'C7H6O2',
  'cumene-hydroperoxide': 'C9H12O2',
  '2,4,6-tribromophenol': 'C6H3Br3O',
  'picric-acid': 'C6H3N3O7',
  'methyl-salicylate': 'C8H8O3',
  'aspirin': 'C9H8O4',
  'phenolphthalein': 'C20H14O4',
  'aniline-hydrochloride': 'C6H8ClN',
  'benzyl-alcohol': 'C7H8O',
  'benzaldehyde': 'C7H6O',
  'sodium-benzoate': 'C7H5NaO2',
  'phthalic-acid': 'C8H6O4',
  'phthalic-anhydride': 'C8H4O3',
  'p-xylene': 'C8H10',
  'terephthalic-acid': 'C8H6O4',
  'ethylbenzene': 'C8H10',
  'styrene': 'C8H8',
  'vinyl-chloride': 'C2H3Cl',
  'caprolactam': 'C6H11NO',
  'adipic-acid': 'C6H10O4',
  'hexamethylenediamine': 'C6H16N2',
  'ethylene-glycol': 'C2H6O2',
  'polyethylene': 'C2H4',
  'polypropylene': 'C3H6',
  'polystyrene': 'C8H8',
  'pvc': 'C2H3Cl',
  'polyacetylene': 'C2H2',
  'pva': 'C2H4O',
  'vinylon': 'C5H8O2',
  'nylon6': 'C6H11NO',
  'nylon66': 'C12H22N2O2',
  'pet': 'C10H8O4'
};

function parseComposition(text) {
  const counts = {};
  const src = String(text || '').replace(/[()]/g, '').replace(/n$/, '');
  const re = /([A-Z][a-z]?)(\d*)/g;
  let m;
  while ((m = re.exec(src))) {
    counts[m[1]] = (counts[m[1]] || 0) + (m[2] ? Number(m[2]) : 1);
  }
  return counts;
}

function compositionOf(graph, includeSkipped) {
  const counts = {};
  graph.atoms.forEach(function (a) {
    if (!includeSkipped && a.skipValence) return;
    counts[a.el] = (counts[a.el] || 0) + 1;
    if (a.h) counts.H = (counts.H || 0) + a.h;
  });
  return counts;
}

function sameComposition(a, b) {
  const keys = Object.keys(a).sort();
  const keys2 = Object.keys(b).sort();
  if (keys.join(',') !== keys2.join(',')) return false;
  return keys.every(function (k) { return a[k] === b[k]; });
}

function fmtCounts(counts) {
  const order = [];
  if (counts.C) order.push('C');
  if (counts.H) order.push('H');
  Object.keys(counts).sort().forEach(function (el) {
    if (el !== 'C' && el !== 'H' && counts[el]) order.push(el);
  });
  return order.map(function (el) { return el + (counts[el] === 1 ? '' : counts[el]); }).join('');
}

function minAtomDistance(graph) {
  let min = Infinity;
  let where = '';
  for (let i = 0; i < graph.atoms.length; i++) {
    for (let j = i + 1; j < graph.atoms.length; j++) {
      const a = graph.atoms[i];
      const b = graph.atoms[j];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < min) {
        min = d;
        where = a.el + i + ' / ' + b.el + j;
      }
    }
  }
  return { min: min, where: where };
}

function checkBracket(structure, graph) {
  const errors = [];
  const pb = structure.polymerBracket;
  if (!pb) return ['polymerBracket がない'];
  ['x1', 'x2', 'yTop', 'yBottom'].forEach(function (k) {
    if (typeof pb[k] !== 'number' || !isFinite(pb[k])) errors.push('polymerBracket.' + k + ' が数値でない');
  });
  if (pb.sub !== 'n') errors.push('polymerBracket.sub が "n" でない');
  if (!(pb.x1 < pb.x2)) errors.push('polymerBracket.x1 >= x2');
  if (!(pb.yTop < pb.yBottom)) errors.push('polymerBracket.yTop >= yBottom');

  const dummies = [];
  graph.atoms.forEach(function (a, i) { if (a.skipValence) dummies.push(i); });
  if (dummies.length !== 2) {
    errors.push('ダミー端点が2個でない（' + dummies.length + '）');
    return errors;
  }
  const ends = dummies.map(function (idx) {
    const bonded = graph.bonds.filter(function (b) { return b.a === idx || b.b === idx; });
    if (bonded.length !== 1) return null;
    const other = bonded[0].a === idx ? bonded[0].b : bonded[0].a;
    return { dummy: graph.atoms[idx], other: graph.atoms[other] };
  });
  if (!ends[0] || !ends[1]) {
    errors.push('ダミー端点の開放単結合が1本でない');
    return errors;
  }
  const left = ends[0].dummy.x <= ends[1].dummy.x ? ends[0] : ends[1];
  const right = left === ends[0] ? ends[1] : ends[0];
  const lo = Math.min(left.dummy.x, left.other.x);
  const hi = Math.max(left.dummy.x, left.other.x);
  if (!(pb.x1 > lo && pb.x1 < hi)) errors.push('x1 が左の開放結合を横切っていない');
  const lo2 = Math.min(right.dummy.x, right.other.x);
  const hi2 = Math.max(right.dummy.x, right.other.x);
  if (!(pb.x2 > lo2 && pb.x2 < hi2)) errors.push('x2 が右の開放結合を横切っていない');

  let yMin = Infinity;
  let yMax = -Infinity;
  graph.atoms.forEach(function (a) {
    if (a.skipValence) return;
    yMin = Math.min(yMin, a.y);
    yMax = Math.max(yMax, a.y);
  });
  if (pb.yTop > yMin + 40) errors.push('yTop が繰り返し単位の上端より低すぎる');
  if (pb.yBottom < yMax - 40) errors.push('yBottom が繰り返し単位の下端より高すぎる');
  return errors;
}

const failures = [];
const warnings = [];
const rows = [];

ALL.forEach(function (id) {
  const problems = [];
  const entry = map[id];
  if (!entry) {
    failures.push(id + ': モジュールに存在しない');
    rows.push([id, '-', 'MISSING', '-']);
    return;
  }
  const structure = entry.structure;
  if (!structure || structure.type !== 'custom') problems.push('type が custom でない');
  if (!structure || structure.mode !== 'expanded') problems.push('mode が expanded でない');
  if (!Array.isArray(structure.atoms) || !Array.isArray(structure.bonds)) {
    failures.push(id + ': atoms/bonds がない');
    return;
  }
  if (structure.atoms.filter(function (a) { return a.h !== 0; }).length) {
    problems.push('h が 0 でない原子がある');
  }
  const badCoord = structure.atoms.some(function (a) {
    return typeof a.x !== 'number' || typeof a.y !== 'number' || !isFinite(a.x) || !isFinite(a.y);
  });
  if (badCoord) problems.push('座標が未指定の原子がある');
  const badBond = structure.bonds.some(function (b) {
    return !(b.a >= 0 && b.a < structure.atoms.length && b.b >= 0 && b.b < structure.atoms.length);
  });
  if (badBond) problems.push('結合の参照インデックスが不正');

  let graph;
  try {
    graph = renderer.buildStructure(structure);
  } catch (e) {
    failures.push(id + ': buildStructure 失敗 ' + e.message);
    return;
  }

  const valence = renderer._internal.checkValence(graph);
  if (!valence.ok) problems.push('原子価: ' + valence.errors.join(' / '));

  let svg = '';
  try {
    svg = renderer.renderStructure(structure, id + 'の構造式');
  } catch (e2) {
    problems.push('renderStructure 例外: ' + e2.message);
  }
  if (!svg || svg.indexOf('data-error') !== -1) problems.push('SVG が data-error');
  if (!svg || svg.indexOf('<svg') === -1) problems.push('SVG が生成されない');

  const dist = minAtomDistance(graph);
  if (dist.min < MIN_DIST) problems.push('原子間最小距離 ' + dist.min.toFixed(1) + 'px (' + dist.where + ')');
  else if (dist.min < COMFORT_DIST) warnings.push(id + ': 原子間最小距離 ' + dist.min.toFixed(1) + 'px (' + dist.where + ')');

  const expected = EXPECTED_FORMULA[id];
  if (!expected) problems.push('期待分子式が未定義');
  if (POLYMER_SET.has(id)) {
    checkBracket(structure, graph).forEach(function (e) { problems.push('polymerBracket: ' + e); });
    /* 高分子はダミー端点を除いた繰り返し単位の組成で照合する */
    const unit = compositionOf(graph, false);
    if (expected && !sameComposition(unit, parseComposition(expected))) {
      problems.push('繰り返し単位の組成不一致: ' + fmtCounts(unit) + ' != ' + expected);
    }
  } else {
    const actual = compositionOf(graph, true);
    if (expected && !sameComposition(actual, parseComposition(expected))) {
      problems.push('分子式不一致: ' + fmtCounts(actual) + ' != ' + expected);
    }
  }

  const formulaLabel = POLYMER_SET.has(id)
    ? '(' + (expected || '?') + ')n'
    : (expected || '-');
  rows.push([id, formulaLabel, dist.min.toFixed(1) + 'px', structure.atoms.length + '原子']);

  if (problems.length) failures.push(id + ': ' + problems.join(' / '));
});

/* 出力 */
const pad = function (s, n) { s = String(s); while (s.length < n) s += ' '; return s; };
console.log('=== app11-2d-v2 構造モジュール検証（後半 45 物質） ===');
rows.forEach(function (r) {
  console.log('  ' + pad(r[0], 28) + pad(r[1], 16) + pad(r[2], 10) + r[3]);
});
if (warnings.length) {
  console.log('\n[参考] 原子間最小距離が 24px 未満（18px 以上なので合格）:');
  warnings.forEach(function (w) { console.log('  - ' + w); });
}
if (failures.length) {
  console.log('\n[FAIL] ' + failures.length + ' 件');
  failures.forEach(function (f) { console.log('  - ' + f); });
  process.exit(1);
}

const extra = Object.keys(map).filter(function (id) { return ALL.indexOf(id) === -1; });
console.log('\nPASS: ' + ALL.length + '/45 物質（芳香族 30 / 単量体 5 / 高分子 10）');
console.log('  type=custom・mode=expanded・全原子 h=0・原子価・SVG・最小距離>=18px・組成・polymerBracket を確認');
if (extra.length) console.log('  参考: モジュール内の追加ID ' + extra.join(', '));
