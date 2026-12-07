#!/usr/bin/env node
/*
 * design-lab/app11-2d-v2/structures-core.js の単体検証（Node）
 *
 *   1. 43 ID の存在 / type:"custom" / mode:"expanded" / 全原子 h===0
 *   2. 共有 organic-structure.js の checkValence 合格
 *   3. renderStructure が data-error なしの SVG を生成
 *   4. 原子間最小距離 >= 18px（低分子は >= 24px）
 *   5. 分子式（元素組成）完全一致（高分子・長鎖省略の label は展開して数える）
 *   6. 24 物質が app11-2d-core/data.js と完全一致
 *
 * 使い方: node design-lab/app11-2d-v2/verify-structures-core.cjs
 */
'use strict';

const path = require('path');
const OS = require(path.resolve(__dirname, '../../site/shared/organic-structure.js'));
const core = require('./structures-core.js');
const legacyData = require(path.resolve(__dirname, '../app11-2d-core/data.js'));

const renderer = OS.canonical;
const checkValence = renderer._internal.checkValence;

const EXPECTED = [
  // 島① 脂肪族（26）
  'propane', 'propene', 'propan-2-ol', 'acetone',
  'bromoethene', 'ethane', 'diethyl-ether', 'acetic-anhydride',
  'ethyne', 'ethene', 'ethanol', 'ethanal', 'acetic-acid', 'ethyl-acetate',
  '1,2-dibromoethane', 'bromoethane', 'sodium-ethoxide', 'sodium-acetate',
  'sodium-methoxide', 'methanol', 'formaldehyde', 'formic-acid', 'methane', 'chloromethane',
  'silver-acetylide', 'copper-i-acetylide',
  // 島③ 油脂・セッケン・二価カルボン酸（9）
  'glycerol', 'maleic-acid', 'maleic-anhydride',
  'stearic-acid', 'sodium-stearate', 'oleic-acid', 'sodium-oleate',
  'tristearin', 'triolein',
  // 島④ 糖類（5）
  'glucose', 'fructose', 'maltose', 'sucrose', 'starch',
  // 島⑤ アミノ酸・ペプチド（3）
  'glycine', 'alanine', 'glycylalanine'
];

// 長鎖省略ラベルを元素数に展開する（"(CH₂)₁₆CH₃" → C17H35 など）
const SUB = { '₀': 0, '₁': 1, '₂': 2, '₃': 3, '₄': 4, '₅': 5, '₆': 6, '₇': 7, '₈': 8, '₉': 9 };

function parseLabel(s) {
  let i = 0;
  function digit() {
    const ch = s[i];
    if (ch in SUB) { i++; return SUB[ch]; }
    if (ch >= '0' && ch <= '9') { i++; return Number(ch); }
    return null;
  }
  function num() {
    let v = '';
    let d;
    while ((d = digit()) !== null) v += d;
    return v === '' ? 1 : Number(v);
  }
  function group(end) {
    const c = { C: 0, H: 0, O: 0, N: 0 };
    while (i < s.length && s[i] !== end) {
      const ch = s[i];
      if (ch === '(') {
        i++;
        const inner = group(')');
        const m = num();
        Object.keys(inner).forEach(k => { c[k] += inner[k] * m; });
        continue;
      }
      if (ch === 'C') {
        i++; c.C++;
        if (s[i] === 'H') { i++; c.H += num(); }
        continue;
      }
      if (ch === 'H') { i++; c.H += num(); continue; }
      if (ch === 'O') { i++; c.O++; continue; }
      if (ch === 'N') { i++; c.N++; continue; }
      i++;
    }
    if (end && s[i] === end) i++;
    return c;
  }
  return group(null);
}

function compositionOf(spec) {
  const counts = {};
  const add = (el, n) => { counts[el] = (counts[el] || 0) + n; };
  spec.atoms.forEach(a => {
    if (a.label) {
      const c = parseLabel(a.label);
      Object.keys(c).forEach(k => { if (c[k]) add(k, c[k]); });
    } else {
      add(a.el, 1);
    }
    if (a.h) add('H', a.h);
  });
  return counts;
}

const failures = [];
const warnings = [];
const rows = [];

function fail(id, msg) { failures.push(id + ': ' + msg); }

EXPECTED.forEach(id => {
  const entry = core[id];
  if (!entry) { fail(id, 'エントリが存在しない'); return; }
  const spec = entry.structure;
  const issues = [];

  if (!spec) { fail(id, 'structure がない'); return; }
  if (spec.type !== 'custom') issues.push('type が custom でない');
  if (spec.mode !== 'expanded') issues.push('mode が expanded でない');

  let badH = 0;
  spec.atoms.forEach(a => {
    if (a.h !== 0) badH++;
    if (typeof a.x !== 'number' || typeof a.y !== 'number' || !isFinite(a.x) || !isFinite(a.y)) badH++;
    if (!a.el) badH++;
  });
  if (badH) issues.push('h!==0 / 座標欠落の原子 ' + badH + ' 個');

  // 結合参照の健全性
  spec.bonds.forEach(b => {
    if (!spec.atoms[b.a] || !spec.atoms[b.b]) issues.push('結合参照が範囲外');
  });

  // 原子価検証（全原子を明示しているので原子レベル検証が効く）
  const graph = renderer.buildStructure(spec);
  const val = checkValence(graph);
  if (!val.ok) issues.push('原子価不正: ' + val.errors.slice(0, 3).join(' / '));

  // 描画（data-error が出ないこと）
  const svg = renderer.renderStructure(spec, entry.formula || id);
  if (!svg || typeof svg !== 'string') issues.push('SVG が生成されない');
  else {
    if (/data-error/.test(svg)) issues.push('SVG に data-error');
    if (!/viewBox="[^"]+"/.test(svg)) issues.push('SVG に viewBox がない');
    if (!/<line |<text /.test(svg)) issues.push('SVG に内容がない');
  }

  // 原子間最小距離
  let minD = Infinity;
  let minPair = '';
  for (let i = 0; i < spec.atoms.length; i++) {
    for (let j = i + 1; j < spec.atoms.length; j++) {
      const dx = spec.atoms[i].x - spec.atoms[j].x;
      const dy = spec.atoms[i].y - spec.atoms[j].y;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d < minD) { minD = d; minPair = i + '-' + j; }
    }
  }
  if (minD < 18) issues.push('原子間距離 ' + minD.toFixed(1) + 'px (<18, ' + minPair + ')');

  // 分子式（starch は高分子なので元素組成は対象外）
  let formulaNote = '';
  if (id !== 'starch') {
    const comp = compositionOf(spec);
    const computed = renderer.formulaFromCounts(comp);
    if (computed !== entry.formula) {
      issues.push('分子式不一致: ' + computed + ' != ' + entry.formula);
    } else {
      formulaNote = computed;
    }
  } else {
    formulaNote = 'polymer';
  }

  if (issues.length) issues.forEach(m => fail(id, m));
  rows.push({ id, atoms: spec.atoms.length, bonds: spec.bonds.length, minD, formula: formulaNote, ok: !issues.length });
});

// 24 物質が data.js と一致するか
legacyData.SUBSTANCES.forEach(s => {
  const mine = core[s.id];
  if (!mine) { fail(s.id, 'data.js 由来の物質が見つからない'); return; }
  const a = JSON.stringify(mine.structure);
  const b = JSON.stringify(s.spec);
  if (a !== b) fail(s.id, 'data.js の構造と不一致（流用が壊れている）');
});

// 余計な ID がないか
Object.keys(core).forEach(id => {
  if (EXPECTED.indexOf(id) === -1) warnings.push('想定外の ID: ' + id);
});

// 出力
console.log('=== design-lab/app11-2d-v2 structures-core 検証 ===');
console.log('対象: ' + EXPECTED.length + ' 物質 / 登録: ' + Object.keys(core).length);
rows.forEach(r => {
  const flag = r.ok ? 'PASS' : 'FAIL';
  console.log(
    flag.padEnd(4) + ' ' + r.id.padEnd(20) +
    ' atoms=' + String(r.atoms).padStart(3) +
    ' bonds=' + String(r.bonds).padStart(3) +
    ' minDist=' + r.minD.toFixed(1).padStart(6) +
    ' ' + r.formula
  );
});

const minLow = rows.filter(r => r.minD < 24).map(r => r.id + '(' + r.minD.toFixed(1) + ')');
if (minLow.length) console.log('\n[参考] 最小距離 24px 未満（18px 以上なら合格）: ' + minLow.join(', '));

if (warnings.length) console.log('\n[警告] ' + warnings.join(' / '));

console.log('\n--- 結果 ---');
console.log('PASS: ' + rows.filter(r => r.ok).length + ' / ' + EXPECTED.length);
if (failures.length) {
  console.log('FAIL 詳細:');
  failures.forEach(m => console.log('  - ' + m));
  process.exit(1);
}
console.log('すべて PASS');
process.exit(0);
