#!/usr/bin/env node
/*
 * 統一 2D 有機反応マップ v2 — 前半 37 物質（補助経路）構造式の Node 単体検証
 *
 *   node design-lab/app11-2d-v2/verify-structures-sec-core.cjs
 *
 * 検証項目:
 *  1) 37 物質がそろい、すべて type=custom / mode=expanded / 全原子 h=0 / 明示座標
 *  2) 原子価（checkValence）37/37 合格
 *  3) 非長鎖 32 物質の分子式が完全一致
 *  4) ベンゼン環の二重結合は ring:true + ringCenter を明示
 *  5) 原子間最小距離 >= 18px
 *  6) 共有描画器で SVG を生成でき、エラー SVG（data-error / 未登録）にならない
 */
'use strict';

const path = require('path');
const shared = require(path.join(__dirname, '..', '..', 'site', 'shared', 'organic-structure.js')).canonical;
const STRUCTURES = require(path.join(__dirname, 'structures-sec-core.js'));

const MIN_ATOM_DIST = 18;

let failures = 0;
const lines = [];
function ok(msg) { lines.push('  ok  ' + msg); }
function ng(msg) { failures++; lines.push('  NG  ' + msg); }
function check(cond, label, detail) {
  if (cond) ok(label); else ng(label + (detail ? '  -> ' + detail : ''));
}

// [id, 分子式（長鎖は null）, 長鎖フラグ, 環結合数, 環の二重結合数]
const EXPECTED = [
  ['1,1,2,2-tetrabromoethane', 'C2H2Br4', false, 0, 0],
  ['1,2-dibromoethene', 'C2H2Br2', false, 0, 0],
  ['2-chloro-2-methylpropane', 'C4H9Cl', false, 0, 0],
  ['cyclohexane', 'C6H12', false, 6, 0],
  ['iodoform', 'CHI3', false, 0, 0],
  ['isobutene', 'C4H8', false, 0, 0],
  ['propyne', 'C3H4', false, 0, 0],
  ['2-methylpropan-2-ol', 'C4H10O', false, 0, 0],
  ['3-methylbutan-1-ol', 'C5H12O', false, 0, 0],
  ['butan-1-ol', 'C4H10O', false, 0, 0],
  ['propan-1-ol', 'C3H8O', false, 0, 0],
  ['o-xylene', 'C8H10', false, 6, 3],
  ['toluene', 'C7H8', false, 6, 3],
  ['sodium-benzenesulfonate', 'C6H5NaO3S', false, 6, 3],
  ['sodium-salicylate', 'C7H5NaO3', false, 6, 3],
  ['adipoyl-chloride', 'C6H8Cl2O2', false, 0, 0],
  ['butanal', 'C4H8O', false, 0, 0],
  ['butanoic-acid', 'C4H8O2', false, 0, 0],
  ['oxalic-acid', 'C2H2O4', false, 0, 0],
  ['propanal', 'C3H6O', false, 0, 0],
  ['propionic-acid', 'C3H6O2', false, 0, 0],
  ['butyl-acetate', 'C6H12O2', false, 0, 0],
  ['dimethyl-oxalate', 'C4H6O4', false, 0, 0],
  ['ethyl-butyrate', 'C6H12O2', false, 0, 0],
  ['ethyl-formate', 'C3H6O2', false, 0, 0],
  ['ethyl-propionate', 'C5H10O2', false, 0, 0],
  ['isoamyl-acetate', 'C7H14O2', false, 0, 0],
  ['methyl-acetate', 'C3H6O2', false, 0, 0],
  ['methyl-formate', 'C2H4O2', false, 0, 0],
  ['methyl-propionate', 'C4H8O2', false, 0, 0],
  ['phenyl-acetate', 'C8H8O2', false, 6, 3],
  ['triacetin', 'C9H14O6', false, 0, 0],
  ['palmitic-acid', null, true, 0, 0],
  ['sodium-palmitate', null, true, 0, 0],
  ['linoleic-acid', null, true, 0, 0],
  ['tripalmitin', null, true, 0, 0],
  ['trilinolein', null, true, 0, 0]
];

const ALLOWED_ELEMENTS = new Set(['C', 'H', 'O', 'Br', 'Cl', 'I', 'Na', 'S']);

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

function connectivity(g) {
  const adj = g.atoms.map(() => []);
  g.bonds.forEach((b) => { adj[b.a].push(b.b); adj[b.b].push(b.a); });
  const seen = new Set([0]);
  const stack = [0];
  while (stack.length) {
    const cur = stack.pop();
    adj[cur].forEach((n) => { if (!seen.has(n)) { seen.add(n); stack.push(n); } });
  }
  return { seen, adj };
}

// 1) 収録 ID の一致
const ids = Object.keys(STRUCTURES);
check(ids.length === EXPECTED.length, '構造 spec が 37 物質', 'count=' + ids.length);
EXPECTED.forEach(([id]) => check(!!STRUCTURES[id], id + ': 登録あり'));

const ringsFound = [];

EXPECTED.forEach(([id, formula, longChain, ringBondCount, ringDoubleCount]) => {
  const spec = STRUCTURES[id];
  if (!spec) return;
  check(spec.type === 'custom', id + ': type=custom', spec.type);
  check(spec.mode === 'expanded', id + ': mode=expanded', spec.mode);
  check(spec.atoms.length > 0 && spec.bonds.length > 0, id + ': atoms/bonds 非空');

  const g = shared.buildStructure(spec);
  check(g.atoms.every((a) => a.h === 0), id + ': 全原子 h=0');
  check(g.atoms.every((a) => Number.isFinite(a.x) && Number.isFinite(a.y)), id + ': 全原子に明示座標');

  const unknownEl = [...new Set(g.atoms.map((a) => a.el))].filter((el) => !ALLOWED_ELEMENTS.has(el));
  check(unknownEl.length === 0, id + ': 元素は既知のみ', unknownEl.join(','));

  const valence = shared._internal.checkValence(g);
  check(valence.ok, id + ': 原子価合格', valence.errors.join(' / '));

  const bondsOk = g.bonds.every((b) => g.atoms[b.a] && g.atoms[b.b] && b.order >= 1 && b.order <= 3);
  check(bondsOk, id + ': 結合インデックス整合');

  if (!longChain) {
    const computed = shared.formulaOfGraph(g);
    check(computed === formula, id + ': 分子式一致 (' + formula + ')', computed);
  }

  // 環（ring:true + ringCenter。ベンゼン環は二重結合 3 本）
  const ringBonds = g.bonds.filter((b) => b.ring);
  if (ringBondCount > 0) {
    check(ringBonds.length === ringBondCount, id + ': 環結合数 ' + ringBondCount, String(ringBonds.length));
    check(ringBonds.every((b) => b.ringCenter && Number.isFinite(b.ringCenter.x) && Number.isFinite(b.ringCenter.y)),
      id + ': 環結合に ringCenter 明示');
    check(ringBonds.filter((b) => b.order === 2).length === ringDoubleCount,
      id + ': 環の二重結合 ' + ringDoubleCount + ' 本');
    ringsFound.push(id);
  } else {
    check(ringBonds.length === 0, id + ': 環結合なし', String(ringBonds.length));
  }

  // 連結（Na+ は無結合の対イオンとして除外）
  const { seen } = connectivity(g);
  const isolated = g.atoms.filter((a, i) => !seen.has(i) && a.el !== 'Na');
  check(isolated.length === 0, id + ': 構造が連結（孤立原子なし）');

  // Na+ は無結合・電荷付き・原子価検証対象外
  const naIdx = g.atoms.findIndex((a) => a.el === 'Na');
  if (naIdx >= 0) {
    const na = g.atoms[naIdx];
    const naBonded = g.bonds.some((b) => b.a === naIdx || b.b === naIdx);
    check(na.charge === '+' && !naBonded && na.skipValence === true, id + ': Na⁺ は無結合の電荷原子');
    check(g.atoms.filter((a) => a.el === 'O' && a.charge === '-').length === 1, id + ': アニオン O⁻ が 1 個');
  }

  // 省略ノードは skipValence
  if (longChain) {
    const omitted = g.atoms.filter((a) => a.skipValence && a.el === 'C');
    check(omitted.length >= 1, id + ': 長鎖の中間は省略ノード（skipValence）');
    check(omitted.every((a) => !!a.label), id + ': 省略ノードにラベルあり');
  }

  // 原子間最小距離
  const minD = minAtomDistance(g.atoms);
  check(minD >= MIN_ATOM_DIST, id + ': 原子間最小距離 ' + minD.toFixed(1) + 'px >= ' + MIN_ATOM_DIST);

  // 共有描画器で SVG 生成
  const svg = shared.renderStructure(spec, id + 'の構造式');
  check(typeof svg === 'string' && svg.indexOf('<svg') === 0, id + ': SVG を生成');
  check(svg.indexOf('data-error') === -1, id + ': SVG エラーなし');
  check(svg.indexOf('構造データ未登録') === -1, id + ': 未登録フォールバックでない');
  check(/viewBox="[-\d. ]+"/.test(svg), id + ': viewBox あり');
  check(svg.indexOf('NaN') === -1, id + ': 座標 NaN なし');
});

lines.push('');
check(ringsFound.length === 6, '環（シクロヘキサン＋ベンゼン環 5）を含む物質が 6 物質', ringsFound.join(', '));
check(failures === 0, '合計: 全 ' + EXPECTED.length + ' 物質 PASS');

console.log(lines.join('\n'));
if (failures > 0) {
  console.error('\nFAILED: ' + failures + ' 件');
  process.exit(1);
}
console.log('\nPASS: 全 ' + EXPECTED.length + ' 物質（原子価・分子式・環・距離・SVG）');
