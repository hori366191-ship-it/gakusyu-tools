#!/usr/bin/env node
/*
 * design-lab/app11-2d-v2 後半 33 物質（島④糖類 7 / 島⑤ アミノ酸 6 / 島⑥ 高分子 20）の
 * Node 単体検証。
 *
 *   node design-lab/app11-2d-v2/verify-structures-sec-bio-poly.cjs
 *
 * 1) type=custom / mode=expanded、全原子 h=0・明示座標
 * 2) 共有描画器で buildStructure でき、checkValence が全 33 物質で合格
 * 3) 原子間最小距離 >= 16px
 * 4) SVG がエラーなく描画（data-error なし・viewBox あり）
 * 5) 非高分子 18 物質の分子式が完全一致
 * 6) 高分子 15 物質に polymerBracket と左右ダミー端点がある
 */
'use strict';

const path = require('path');
const shared = require(path.join(__dirname, '..', '..', 'site', 'shared', 'organic-structure.js')).canonical;
const S = require(path.join(__dirname, 'structures-sec-bio-poly.js'));

const MIN_ATOM_DIST = 16;

const NON_POLYMER = {
  'galactose': 'C6H12O6',
  'mannose': 'C6H12O6',
  'sorbitol': 'C6H14O6',
  'lactose': 'C12H22O11',
  '6-aminohexanoic-acid': 'C6H13NO2',
  'glycylglycine': 'C4H8N2O3',
  'alanylglycine': 'C5H10N2O3',
  'cysteine': 'C3H7NO2S',
  'cystine': 'C6H12N2O4S2',
  'tetrafluoroethylene': 'C2F4',
  'vinyl-acetate': 'C4H6O2',
  'methyl-methacrylate': 'C5H8O2',
  'acrylonitrile': 'C3H3N',
  'butadiene': 'C4H6',
  'chloroprene': 'C4H5Cl',
  'isoprene': 'C5H8',
  'urea': 'CH4N2O',
  'melamine': 'C3H6N6'
};

const POLYMERS = [
  'cellulose', 'cellulose-acetate', 'cellulose-nitrate', 'protein',
  'ptfe', 'pvac', 'pmma', 'pan', 'br', 'chloroprene-rubber',
  'sbr', 'iir', 'phenol-resin', 'urea-resin', 'melamine-resin'
];

const IDS = Object.keys(NON_POLYMER).concat(POLYMERS);

let failures = 0;
const lines = [];

function check(cond, label, detail) {
  if (cond) {
    lines.push('  ok  ' + label);
  } else {
    failures++;
    lines.push('  NG  ' + label + (detail ? '  -> ' + detail : ''));
  }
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

function closestPair(atoms) {
  let min = Infinity;
  let pair = null;
  for (let i = 0; i < atoms.length; i++) {
    for (let j = i + 1; j < atoms.length; j++) {
      const d = Math.hypot(atoms[i].x - atoms[j].x, atoms[i].y - atoms[j].y);
      if (d < min) { min = d; pair = [i, j]; }
    }
  }
  return { min, pair };
}

function bondDegree(g, idx) {
  return g.bonds.filter((b) => b.a === idx || b.b === idx).length;
}

console.log('=== 2D 構造モジュール（後半 33 物質）検証 ===\n');

const keys = Object.keys(S);
check(keys.length === 33, '登録数 33', String(keys.length));
IDS.forEach((id) => {
  check(!!S[id], id + ': 登録あり');
});

let valenceOk = 0;
let minDistWorst = Infinity;

IDS.forEach((id) => {
  const entry = S[id];
  if (!entry) return;
  const spec = entry.structure;
  const isPoly = POLYMERS.indexOf(id) >= 0;

  check(spec.type === 'custom', id + ': type=custom', spec.type);
  check(spec.mode === 'expanded', id + ': mode=expanded', spec.mode);

  let g;
  try {
    g = shared.buildStructure(spec);
  } catch (e) {
    check(false, id + ': buildStructure', e.message);
    return;
  }

  check(g.atoms.every((a) => a.h === 0), id + ': 全原子 h=0');
  check(g.atoms.every((a) => Number.isFinite(a.x) && Number.isFinite(a.y)), id + ': 全原子に明示座標');

  const valence = shared._internal.checkValence(g);
  if (valence.ok) valenceOk++;
  check(valence.ok, id + ': 原子価合格', valence.errors.join(' / '));

  const cp = closestPair(g.atoms);
  minDistWorst = Math.min(minDistWorst, cp.min);
  check(
    cp.min >= MIN_ATOM_DIST,
    id + ': 原子間最小距離 ' + cp.min.toFixed(1) + 'px >= ' + MIN_ATOM_DIST,
    cp.pair ? ('原子' + cp.pair[0] + '-' + cp.pair[1]) : ''
  );

  if (!isPoly) {
    const computed = shared.formulaOfGraph(g);
    check(computed === NON_POLYMER[id], id + ': 分子式一致 (' + NON_POLYMER[id] + ')', computed);
    const counts = {};
    g.atoms.forEach((a) => { counts[a.el] = (counts[a.el] || 0) + 1; });
    check(formulaFromCounts(counts) === NON_POLYMER[id], id + ': 元素組成一致', JSON.stringify(counts));
  } else {
    const pb = spec.polymerBracket;
    const bracketOk = !!pb &&
      Number.isFinite(pb.x1) && Number.isFinite(pb.x2) &&
      Number.isFinite(pb.yTop) && Number.isFinite(pb.yBottom) &&
      pb.x1 < pb.x2 && pb.yTop < pb.yBottom && pb.sub === 'n';
    check(bracketOk, id + ': polymerBracket 正常', JSON.stringify(pb));

    const dummies = [];
    g.atoms.forEach((a, i) => {
      if (a.el === 'C' && a.skipValence === true && a.label === '' && bondDegree(g, i) === 1) {
        dummies.push(i);
      }
    });
    check(dummies.length >= 2, id + ': 左右ダミー端点 >= 2', String(dummies.length));
    if (pb && bracketOk) {
      const inBracket = g.atoms.every((a) =>
        a.x >= pb.x1 - 0.01 && a.x <= pb.x2 + 0.01 &&
        a.y >= pb.yTop - 0.01 && a.y <= pb.yBottom + 0.01);
      check(inBracket, id + ': 全原子が polymerBracket 内');
    }
  }

  let svg;
  try {
    svg = shared.renderStructure(spec, id + ' の構造式');
  } catch (e) {
    check(false, id + ': SVG 描画', e.message);
    return;
  }
  check(!/data-error="1"/.test(svg), id + ': SVG エラーなし');
  check(/viewBox="[-\d.]+ [-\d.]+ [\d.]+ [\d.]+"/.test(svg), id + ': SVG viewBox あり');
});

check(valenceOk === 33, '原子価 33/33 合格', String(valenceOk));

console.log(lines.join('\n'));
console.log('\n=== 計測 ===');
console.log('登録物質数: ' + keys.length + ' / 原子価合格: ' + valenceOk + '/33 / 全体最小原子間距離: ' + minDistWorst.toFixed(1) + 'px');
console.log('\n=== 結果: ' + (failures === 0 ? 'PASS' : 'FAIL (' + failures + ')') + ' ===');
process.exit(failures === 0 ? 0 : 1);
