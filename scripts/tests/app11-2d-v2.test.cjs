/*
 * 有機反応マップ 完全構造式 6島マップ（site/app11/2d）の本番回帰テスト
 *
 * 実行: node --test scripts/tests/app11-2d-v2.test.cjs
 *
 * 外部API・ブラウザ・GAS に接続しない。site/app11/2d の静的な成果物だけを読む。
 *   1. 4 構造式モジュール + map-data.js が全 158 物質・162 反応を 100% カバーし data.js と整合
 *   2. 逆向き実線 0 / 実線 ≥ 100 / 交差 0 / ノード貫通 0 / ラベル衝突 0 / チップ重なり 0 / 島枠重複 0
 *   3. 金属 12 物質の最終 SVG に Na / Ag / Cu が残り、高分子 26 物質のダミー端点 C は除去
 *   4. design-lab 参照ゼロ・相互リンク・app10 ビルダーリンクの解決
 */
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '../..');
const APP = path.join(ROOT, 'site', 'app11');
const D2D = path.join(APP, '2d');
const OS = require(path.join(ROOT, 'site', 'shared', 'organic-structure.js')).canonical;
const D = require(path.join(APP, 'data.js'));
const MAP = require(path.join(D2D, 'map-data.js'));

const STRUCT_MODULES = [
  'structures-core.js',
  'structures-arom-poly.js',
  'structures-sec-core.js',
  'structures-sec-bio-poly.js'
];
const SVG_NS = 'http://www.w3.org/2000/svg';

function read(file) {
  return fs.readFileSync(path.join(D2D, file), 'utf8');
}

/* ---------------- 構造式レジストリ ---------------- */
const modules = STRUCT_MODULES.map((f) => require(path.join(D2D, f)));
const merged = {};
for (const mod of modules) {
  for (const id of Object.keys(mod)) {
    const v = mod[id];
    merged[id] = v && v.structure ? v.structure : v;
  }
}
const structIds = Object.keys(merged);

/* ==================================================================
 * 1. データ完全性・data.js 整合
 * ================================================================== */

test('[data] 4 構造式モジュール統合は 158 物質で重複なし', () => {
  assert.equal(structIds.length, 158);
  assert.equal(new Set(structIds).size, structIds.length);
  for (const mod of modules) assert.ok(Object.keys(mod).length > 0);
});

test('[data] data.js の接続 158 物質と過不足なく一致する', () => {
  const connected = new Set();
  for (const r of D.reactions) {
    r.substrates.forEach((id) => connected.add(id));
    r.products.forEach((id) => connected.add(id));
  }
  assert.equal(connected.size, 158);
  assert.deepEqual([...connected].filter((id) => !merged[id]), []);
  assert.deepEqual(structIds.filter((id) => !connected.has(id)), []);
});

test('[data] map-data は 158 ノード・6 島・269 孤立・全 427 物質を網羅', () => {
  assert.equal(MAP.nodes.length, 158);
  assert.equal(new Set(MAP.nodes.map((n) => n.id)).size, 158);
  assert.equal(MAP.islands.length, 6);
  assert.equal(MAP.isolated.length, 269);
  assert.equal(MAP.isolated.length + MAP.nodes.length, 427);
});

test('[data] 全 162 反応が実線エッジ／チップに収録され、data.js と一致する', () => {
  assert.equal(D.reactions.length, 162);
  assert.equal(MAP.meta.reactionCount, 162);
  const covered = new Set();
  for (const e of MAP.edges) e.reactionIds.forEach((id) => covered.add(id));
  for (const c of MAP.chips) c.reactionIds.forEach((id) => covered.add(id));
  const known = new Set(D.reactions.map((r) => r.id));
  assert.deepEqual(D.reactions.filter((r) => !covered.has(r.id)).map((r) => r.id), []);
  assert.deepEqual([...covered].filter((id) => !known.has(id)), []);
});

test('[data] ノード ID・名前・示性式が data.js と一致する', () => {
  const byId = new Map();
  for (const c of D.compounds || []) byId.set(c.id, c);
  const nodeIds = new Set(MAP.nodes.map((n) => n.id));
  for (const n of MAP.nodes) {
    assert.ok(nodeIds.has(n.id));
    const src = byId.get(n.id);
    if (src) {
      assert.equal(n.name, src.name, n.id + ' の名称');
      assert.equal(n.formula, src.formula, n.id + ' の分子式');
    }
  }
});

test('[data] ビルダー focus 経路は ../app10/index.html?... 形式を保つ', () => {
  const withBuilder = [...MAP.nodes, ...MAP.isolated].filter((c) => typeof c.builder === 'string' && c.builder);
  assert.ok(withBuilder.length > 300, String(withBuilder.length));
  for (const c of withBuilder) {
    assert.ok(c.builder.startsWith('../app10/index.html?'), c.id + ' の href');
  }
});

/* ==================================================================
 * 2. レイアウト幾何（重なり・交差ゼロ）
 * ================================================================== */

const EPS = 0.01;
function overlapRect(a, b, pad) {
  pad = pad || 0;
  return a.x + pad < b.x + b.w && a.x + a.w - pad > b.x && a.y + pad < b.y + b.h && a.y + a.h - pad > b.y;
}
function rectOf(n) {
  return { x: n.x, y: n.y, w: n.w, h: n.h };
}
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
  if ((p[0] < x0 && q[0] < x0) || (p[0] > x1 && q[0] > x1) ||
    (p[1] < y0 && q[1] < y0) || (p[1] > y1 && q[1] > y1)) return false;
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

test('[geom] 逆向き実線エッジ 0・実線エッジ 100 本以上', () => {
  assert.ok(MAP.edges.length >= 100, String(MAP.edges.length));
  const wrong = [];
  for (const e of MAP.edges) {
    for (const rid of e.reactionIds) {
      const r = D.reactions.find((x) => x.id === rid);
      if (!r || !r.substrates.includes(e.from) || !r.products.includes(e.to)) {
        wrong.push(e.from + '->' + e.to + ' (' + rid + ')');
      }
    }
  }
  assert.deepEqual(wrong, []);
});

test('[geom] 島枠の重複 0', () => {
  const bad = [];
  for (let i = 0; i < MAP.islands.length; i++) {
    for (let j = i + 1; j < MAP.islands.length; j++) {
      if (overlapRect(MAP.islands[i], MAP.islands[j], 0)) bad.push(MAP.islands[i].id + '/' + MAP.islands[j].id);
    }
  }
  assert.deepEqual(bad, []);
});

test('[geom] ノードの重なり 0・島枠外へのはみ出し 0', () => {
  const rects = MAP.nodes.map(rectOf);
  const overlaps = [];
  const outside = [];
  for (let i = 0; i < MAP.nodes.length; i++) {
    for (let j = i + 1; j < MAP.nodes.length; j++) {
      if (overlapRect(rects[i], rects[j], 0)) overlaps.push(MAP.nodes[i].id + '/' + MAP.nodes[j].id);
    }
    const isl = MAP.islands.find((x) => x.id === MAP.nodes[i].island);
    const r = rects[i];
    if (!isl || r.x < isl.x || r.y < isl.y || r.x + r.w > isl.x + isl.w || r.y + r.h > isl.y + isl.h) {
      outside.push(MAP.nodes[i].id);
    }
  }
  assert.deepEqual(overlaps, []);
  assert.deepEqual(outside, []);
});

test('[geom] 実線エッジの交差 0・ノード貫通 0', () => {
  const crossings = [];
  for (let i = 0; i < MAP.edges.length; i++) {
    for (let j = i + 1; j < MAP.edges.length; j++) {
      const a = MAP.edges[i], b = MAP.edges[j];
      if (segSeg([a.points[0], a.points[1]], [b.points[0], b.points[1]])) crossings.push(a.id + 'x' + b.id);
    }
  }
  const penetrations = [];
  for (const e of MAP.edges) {
    for (const n of MAP.nodes) {
      if (n.id === e.from || n.id === e.to) continue;
      if (segHitsRect(e.points[0], e.points[1], rectOf(n), 1)) penetrations.push(e.id + '/' + n.id);
    }
  }
  assert.deepEqual(crossings, []);
  assert.deepEqual(penetrations, []);
});

test('[geom] ラベル相互衝突 0・ラベルとノードの重なり 0・チップ重なり 0', () => {
  function labelRect(e) {
    const w = String(e.label || '').length * 9 + 10;
    return { x: e.labelPos.x - w / 2, y: e.labelPos.y - 7, w: w, h: 14 };
  }
  const labels = MAP.edges.filter((e) => e.labelPos && e.label)
    .map((e) => ({ id: e.id, r: labelRect(e) }));
  const labelHits = [];
  for (let i = 0; i < labels.length; i++) {
    for (let j = i + 1; j < labels.length; j++) {
      if (overlapRect(labels[i].r, labels[j].r, 0)) labelHits.push(labels[i].id + '/' + labels[j].id);
    }
    for (const n of MAP.nodes) {
      if (overlapRect(labels[i].r, rectOf(n), 0)) labelHits.push(labels[i].id + '/' + n.id);
    }
  }
  const chipHits = [];
  for (let i = 0; i < MAP.chips.length; i++) {
    const c = MAP.chips[i];
    const cr = { x: c.x, y: c.y, w: c.w, h: c.h };
    for (let j = i + 1; j < MAP.chips.length; j++) {
      const d = MAP.chips[j];
      if (overlapRect(cr, { x: d.x, y: d.y, w: d.w, h: d.h }, 0)) chipHits.push(c.id + '/' + d.id);
    }
    for (const n of MAP.nodes) {
      if (overlapRect(cr, rectOf(n), 0)) chipHits.push(c.id + '/' + n.id);
    }
  }
  assert.deepEqual(labelHits, []);
  assert.deepEqual(chipHits, []);
});

/* ==================================================================
 * 3. 構造式 SVG（金属表記の残存・高分子ダミー C の除去）
 * ================================================================== */

function isDummyEndpoint(spec, a) {
  return Boolean(spec && spec.polymerBracket) && a.el === 'C' &&
    a.skipValence === true && a.label === '' && !a.charge;
}
function bracketGeometry(spec) {
  const pb = spec.polymerBracket;
  if (!pb) return null;
  const dummies = (spec.atoms || []).filter((a) => isDummyEndpoint(spec, a));
  const mids = [];
  dummies.forEach((a) => {
    const idx = spec.atoms.indexOf(a);
    (spec.bonds || []).forEach((b) => {
      if (b.a !== idx && b.b !== idx) return;
      if ((b.order || 1) !== 1) return;
      const o = spec.atoms[b.a === idx ? b.b : b.a];
      if (o) mids.push((a.x + o.x) / 2);
    });
  });
  const ys = spec.atoms.map((a) => a.y);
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
  const dummies = (spec.atoms || []).filter((a) => isDummyEndpoint(spec, a));
  if (!dummies.length) return svg;
  return svg.replace(/<text\b[^>]*>[\s\S]*?<\/text>/g, (tag) => {
    const mx = tag.match(/\bx="([-\d.]+)"/), my = tag.match(/\by="([-\d.]+)"/);
    if (!mx || !my) return tag;
    const x = parseFloat(mx[1]), y = parseFloat(my[1]);
    return dummies.some((d) => Math.abs(d.x - x) < 0.75 && Math.abs(d.y - y) < 0.75) ? '' : tag;
  });
}
function dummyTextCount(svg, spec) {
  const dummies = (spec.atoms || []).filter((a) => isDummyEndpoint(spec, a));
  let n = 0;
  for (const m of svg.matchAll(/<text\b[^>]*>[\s\S]*?<\/text>/g)) {
    const mx = m[0].match(/\bx="([-\d.]+)"/), my = m[0].match(/\by="([-\d.]+)"/);
    if (mx && my && dummies.some((d) => Math.abs(d.x - parseFloat(mx[1])) < 0.75 &&
      Math.abs(d.y - parseFloat(my[1])) < 0.75)) n++;
  }
  return n;
}
function finalSvg(id) {
  const spec = merged[id];
  const name = (MAP.nodes.find((n) => n.id === id) || {}).name || id;
  let svg = OS.renderStructure(spec, name);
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
    svg = svg.replace('</svg>', '<path d="' + d + '" fill="none"/><text x="' + (b.right + 6) +
      '" y="' + (b.yBottom + 4) + '">n</text></svg>');
  }
  return svg;
}

const METAL_SUBSTANCES = {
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

test('[svg] 金属 12 物質の最終 SVG に Na / Ag / Cu が残る', () => {
  for (const id of Object.keys(METAL_SUBSTANCES)) {
    const sym = METAL_SUBSTANCES[id];
    assert.ok(merged[id], id + ' の構造式がある');
    const svg = finalSvg(id);
    const re = new RegExp('<text\\b[^>]*>\\s*' + sym + '\\s*</text>', 'g');
    assert.ok((svg.match(re) || []).length > 0, id + ' に ' + sym + ' 表記が残る');
  }
});

test('[svg] 高分子 26 物質のダミー端点 C テキストは除去される', () => {
  const polys = structIds.filter((id) => merged[id].polymerBracket);
  assert.equal(polys.length, 26);
  for (const id of polys) {
    const spec = merged[id];
    const b = bracketGeometry(spec);
    assert.ok(b && b.dummyCount >= 2 && b.mids.length >= 2, id + ' の開放結合を検出');
    assert.equal(dummyTextCount(finalSvg(id), spec), 0, id + ' にダミー C が残らない');
  }
});

test('[svg] 全 158 構造式がエラーなく xmlns/viewBox を持つ', () => {
  for (const id of structIds) {
    const svg = finalSvg(id);
    assert.ok(svg.includes('xmlns="' + SVG_NS + '"'), id + ' の xmlns');
    assert.ok(!/data-error="1"/.test(svg), id + ' がエラーでない');
    assert.ok(/viewBox="[-\d. ]+"/.test(svg), id + ' の viewBox');
    assert.ok(/<svg[\s>]/.test(svg) && /<\/svg>$/.test(svg), id + ' の整形式');
  }
});

test('[svg] app.js のダミー判定は高分子 C に限定されている', () => {
  const js = read('app.js');
  assert.ok(/a\.el === 'C'/.test(js), '元素 C に限定');
  assert.ok(/a\.skipValence === true/.test(js), 'skipValence を要求');
  assert.ok(/a\.label === ''/.test(js), 'label 空を要求');
  assert.ok(/!a\.charge/.test(js), '電荷なしを要求');
  assert.ok(/polymerBracket/.test(js), '高分子に限定');
});

/* ==================================================================
 * 4. 本番自己完結性・相互リンク
 * ================================================================== */

test('[link] site/app11/2d 配下に design-lab 参照がない', () => {
  const files = fs.readdirSync(D2D).filter((f) => fs.statSync(path.join(D2D, f)).isFile());
  assert.ok(files.length >= 8, String(files.length));
  for (const f of files) {
    const text = fs.readFileSync(path.join(D2D, f), 'utf8');
    assert.equal(text.includes('design-lab'), false, f + ' に design-lab 文字列');
  }
});

function resolveUrl(fromFile, href) {
  const out = path.posix.normalize(path.posix.join(path.posix.dirname(fromFile), href.split('?')[0]));
  return out.length > 1 ? out.replace(/\/+$/, '') : out;
}

test('[link] 2d/index.html の参照先が本番の相対パスで実在する', () => {
  const html = read('index.html');
  const rel = 'site/app11/2d/index.html';
  const refs = [...html.matchAll(/(?:src|href)="([^"#][^"]*)"/g)].map((m) => m[1]);
  for (const href of refs) {
    if (/^(?:https?:|data:|mailto:)/.test(href)) continue;
    const resolved = resolveUrl(rel, href);
    assert.ok(fs.existsSync(path.join(ROOT, resolved)) ||
      fs.existsSync(path.join(ROOT, resolved, 'index.html')),
      href + ' -> ' + resolved);
  }
  assert.ok(html.includes('../../themes/theme.js'));
  assert.ok(html.includes('../../themes/pop.css'));
  assert.ok(html.includes('../../themes/forest.css'));
  assert.ok(html.includes('../../shared/organic-structure.js'));
  assert.ok(html.includes('../data.js'));
  assert.ok(html.includes('../favicon.svg'));
});

test('[link] app11 本家と 2d は相互リンクでつながる', () => {
  const main = fs.readFileSync(path.join(APP, 'index.html'), 'utf8');
  assert.ok(main.includes('href="./2d/"'), '本家から 2d へのリンク');
  assert.match(main, /class="rp-header__links"[\s\S]*?href="\.\/2d\/"/, 'リンクはヘッダー内');

  const two = read('index.html');
  assert.ok(two.includes('href="../3d/"'), '2d からアカデミック（3D）へのリンク');
  assert.equal(resolveUrl('site/app11/2d/index.html', '../3d/'), 'site/app11/3d');
  assert.equal(/href="\.\.\/"/.test(two), false, '2d から旧 2D（../）へのリンクを持たない');
  assert.ok(two.includes('href="../../app10/"'), '2d からビルダーへのリンク');
  assert.equal(resolveUrl('site/app11/2d/index.html', '../../app10/'), 'site/app10');
});

test('[link] builder.href は 2d から ../../app10/ に解決される', () => {
  const js = read('app.js');
  assert.ok(js.includes("return '../../app10/index.html'"), '本番用のビルダー基点');
  assert.equal(js.includes("../../site/app10"), false, 'design-lab 用の基点が残らない');

  const fromFile = 'site/app11/2d/index.html';
  for (const c of [...MAP.nodes, ...MAP.isolated]) {
    if (typeof c.builder !== 'string' || !c.builder) continue;
    const rest = c.builder.replace(/^\.\.\/app10\/index\.html/, '');
    // app.js は ../data.js 基準の href に ../ を 1 段足して解決する
    const pageHref = '../../app10/index.html' + rest;
    const resolved = resolveUrl(fromFile, pageHref);
    assert.equal(resolved, 'site/app10/index.html', c.id + ' の遷移先');
  }
});

/* ==================================================================
 * 5. 操作系（文字選択の抑止・ドラッグパン・ピンチ・ジャンプ導線）
 * ================================================================== */

const CSS = read('app.css');
const JS = read('app.js');
const HTML = read('index.html');

test('[css] 地図描画層の文字選択を抑止し、詳細カード等は選択可能なまま', () => {
  const layers = ['.stage', '.world', '.island', '.island__head', '.island__title',
    '.island__note', '.wires', '.node', '.elabel', '.chip'];
  const block = CSS.match(/[^{}]*\{[^}]*user-select:\s*none[^}]*\}/g) || [];
  const joined = block.map((b) => b.split('{')[0]).join(',');
  for (const sel of layers) {
    assert.ok(joined.includes(sel), sel + ' に user-select: none');
  }
  assert.ok(/-webkit-user-select:\s*none/.test(CSS), '-webkit-user-select: none');

  for (const sel of ['.card', '.searchbox__input', '.drawer__input', '.drawer__search']) {
    const re = new RegExp(sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '[^{}]*\\{[^}]*user-select');
    assert.equal(re.test(CSS), false, sel + ' は user-select を上書きしない');
  }
});

test('[css] グラブ/グラビングのカーソルとチップ・ラベルの操作性', () => {
  assert.match(CSS, /\.stage\s*\{[^}]*cursor:\s*grab/, '.stage は grab');
  assert.match(CSS, /\.stage\.is-dragging[^{]*\{[^}]*cursor:\s*grabbing/, 'ドラッグ中は grabbing');
  assert.match(CSS, /\.chip__text\s*\{[^}]*text-overflow:\s*ellipsis[^}]*\}/, 'チップ文字は語中で切らず省略記号');
  assert.match(CSS, /\.chip__text\s*\{[^}]*overflow:\s*hidden/, 'チップ文字は overflow hidden');
  assert.match(CSS, /\.elabel\s*\{[^}]*pointer-events:\s*auto/, 'ラベルはクリック可能');
  assert.match(CSS, /\.elabel\s*\{[^}]*cursor:\s*pointer/, 'ラベルは pointer カーソル');
  assert.match(CSS, /\.wire:hover\s+\.wire__line\s*\{[^}]*stroke:\s*var\(--accent\)/, 'エッジのホバー強調');
  assert.match(CSS, /\.chip--cross\s*\{/, '他島ジャンプチップのスタイル');
  assert.match(CSS, /\.node\.is-arrived\s*\{/, '到着ノードのパルス');
  assert.match(CSS, /\.chip__no\s*\{/, '島番号バッジ');
  assert.match(CSS, /\.routebar\s*\{/, '全経路ボタンのフローティングバー');
  assert.match(CSS, /\.viewbadge\s*\{/, '現在位置バッジ');
  assert.match(CSS, /\.islandchip\.is-active/, '島チップのアクティブ状態');
});

test('[js] ノード・チップ・ワイヤ上からもドラッグパンできる', () => {
  const downStart = JS.indexOf("stage.addEventListener('pointerdown'");
  const down = JS.slice(downStart, JS.indexOf("window.addEventListener('pointermove'"));
  assert.ok(downStart > 0, 'stage の pointerdown');
  assert.equal(/closest\('\.node, \.chip, \.wire'\)\s*\)\s*return/.test(down), false,
    'ノード等でドラッグ開始を止める早期 return が残っていない');
  assert.ok(/isUiTarget\(ev\.target\)/.test(down), 'カード・ドロワー・入力だけを除外');
  assert.ok(/ev\.preventDefault\(\)/.test(down), '押下時の選択開始を抑止');
  assert.match(JS, /DRAG_THRESHOLD\s*=\s*5/, '5px しきい値');
  assert.ok(/suppressClick/.test(JS), 'suppressClick ガード');
  assert.ok(/addEventListener\('click', handler, true\)/.test(JS), 'ドラッグ後のクリック抑止（キャプチャ）');
  assert.ok(/clearClickGuard/.test(JS), '新しい操作でガードを解除');
  assert.ok(/removeAllRanges/.test(JS), '選択開始の解除');
  assert.match(JS, /ev\.button !== 0/, '主ボタン判定');
  assert.ok(/pinchStart/.test(JS) && /pointers\s*=\s*new Map\(\)/.test(JS), 'Pointer Events でピンチ追跡');
});

test('[click] ドラッグ直後のガードがツールバー等の本物のタップを殺さない', () => {
  const fnStart = JS.indexOf('function suppressClick');
  const block = JS.slice(fnStart, JS.indexOf('function islandNo'));
  assert.ok(fnStart > 0, 'suppressClick');
  // 1) 握り潰すのは stage 内のクリックだけ
  assert.ok(/if \(!stage\.contains\(ev\.target\)\) \{ clearClickGuard\(\); return; \}/.test(block),
    'stage 外のクリックは握り潰さない');
  // 2) どこで操作が始まっても古いガードを解除する
  assert.ok(/document\.addEventListener\('pointerdown', clearClickGuard, true\)/.test(JS),
    'document の pointerdown でガード解除');
  // 3) ガード寿命は 80ms（タッチスワイプ後に本物のタップを殺さない）
  assert.match(JS, /SUPPRESS_CLICK_MS\s*=\s*80/, 'ガード寿命は 80ms');
  assert.ok(/setTimeout\(clearClickGuard, SUPPRESS_CLICK_MS\)/.test(block), '80ms で自動解除');
  assert.equal(/setTimeout\(clearClickGuard, 400\)/.test(JS), false, '400ms の旧寿命が残っていない');
});

test('[js] ホイールズーム・矢印パンがアニメーションを止める', () => {
  assert.ok(/function cancelAnim/.test(JS), 'cancelAnim');
  const wheel = JS.slice(JS.indexOf("addEventListener('wheel'"), JS.indexOf("addEventListener('wheel'") + 400);
  assert.ok(wheel.includes('cancelAnim()'), 'ホイールで進行中アニメーションをキャンセル');
  for (const key of ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']) {
    const idx = JS.indexOf("'" + key + "'");
    assert.ok(idx > 0, key + ' のパン');
    const seg = JS.slice(idx - 60, idx + 160);
    assert.ok(seg.includes('preventDefault()'), key + ' で二重スクロール防止');
  }
  assert.ok(/closest\('\.card, \.drawer'\)/.test(JS), 'カード・ドロワー内では地図パンしない');
});

test('[js] 他島ジャンプは維持し、旧「元の物質へ戻る」バーは撤去済み', () => {
  assert.ok(/function jumpToNode/.test(JS), 'jumpToNode');
  assert.ok(/function focusNode/.test(JS), 'フォーカス移動は維持');
  assert.match(JS, /372 \+ 28/, 'カード幅を避けて左寄りにセンタリング');
  assert.ok(/function pulseNode/.test(JS) && /is-arrived/.test(JS), '到着パルスは維持');
  assert.ok(/chip__no/.test(JS), 'チップの島番号バッジ');
  assert.ok(/chipTitle/.test(JS), 'チップ title の生成');
  assert.ok(/へ移動：/.test(JS) && /から移動：/.test(JS), 'title に島名と移動方向');
  assert.ok(/linkbtn__island/.test(JS), 'カード相手ボタンの島番号バッジ');
  // 撤去済み: 履歴・戻る処理・戻るボタン文言・DOM 参照
  assert.equal(/jumpHistory/.test(JS), false, 'ジャンプ履歴は残さない');
  assert.equal(/function jumpBack/.test(JS), false, '戻る処理は残さない');
  assert.equal(/function renderBackbar/.test(JS), false, '戻るバー描画は残さない');
  assert.equal(JS.includes('元の物質（'), false, '「元の物質へ戻る」文言は残さない');
  assert.equal(JS.includes('backbarEl'), false, 'backbar の DOM 参照は残さない');
  assert.equal(JS.includes('.backbar'), false, 'パン除外セレクタに .backbar を残さない');
  assert.equal(/'backbar'/.test(JS), false, 'backbar の getElementById は残さない');
});

test('[html/css/js] キーボード操作とダイアログ', () => {
  assert.match(JS, /setAttribute\('tabindex', '0'\)/g, 'tabindex=0');
  assert.ok(JS.includes("el.setAttribute('tabindex', '0')"), 'ノードの tabindex');
  assert.ok(/g\.setAttribute\('tabindex', '0'\)/.test(JS), 'ワイヤの tabindex');
  assert.ok(/ev\.key === 'Enter'/.test(JS) && /ev\.key === ' '/.test(JS), 'Enter / Space で選択');
  assert.match(HTML, /id="card"[^>]*role="dialog"/, 'カードは role="dialog"');
  assert.equal(HTML.includes('id="backbar"'), false, '旧「元の物質へ戻る」バーは無い');
  assert.equal(CSS.includes('.backbar'), false, 'backbar のスタイルは無い');
  assert.ok(HTML.includes('id="viewbadge"'), '現在位置バッジ');
});

test('[js] バグ修正: ドロワー・反応選択・件数の動的生成', () => {
  const drawerFn = JS.slice(JS.indexOf('function openDrawerFor'), JS.indexOf('function closeDrawer'));
  assert.ok(drawerFn.includes('drawerEl.hidden = false'), 'openDrawerFor が実際に開く');
  assert.ok(drawerFn.includes("classList.add('is-open')"), 'openDrawerFor が is-open を付ける');

  const cardClick = JS.slice(JS.indexOf("cardEl.addEventListener('click'"), JS.indexOf('検索（全 427）'));
  assert.ok(/x\.from === cur \|\| x\.to === cur/.test(cardClick), '現在ノードのエッジを優先');
  assert.ok(/x\.from === cur \|\| x\.targetId === cur/.test(cardClick), '現在ノードのチップを優先');

  assert.equal(JS.includes('158 接続物質'), false, '未接続カードの件数はハードコードしない');
  assert.ok(/D\.isolated\.length/.test(JS), '件数はデータから生成');
  assert.ok(/function syncCounts/.test(JS), '件数の動的同期');
  assert.ok(/state\.selectedId = c\.from/.test(JS), 'selectChip も選択状態を持つ');
});

test('[data] チップ: 他島判定・正確な略称・高分子への入口', () => {
  for (const c of MAP.chips) {
    if (!c.targetId) continue;
    const tgt = MAP.nodes.find((n) => n.id === c.targetId);
    if (!tgt) continue;
    const src = MAP.nodes.find((n) => n.id === c.from);
    assert.equal(c.targetIsland, tgt.island, c.id + ' の targetIsland');
    assert.equal(c.isCrossIsland, tgt.island !== src.island, c.id + ' の isCrossIsland');
  }
  const pet = MAP.chips.filter((c) => c.targetId === 'pet');
  assert.ok(pet.length > 0, 'pet への導線');
  for (const c of pet) {
    assert.equal(/ポリエチレン/.test(c.label), false, 'pet に「ポリエチレン」を使わない');
    assert.ok(/PET/.test(c.label), 'pet は PET');
  }
  const entry = [
    ['polyethylene', 'ethene'], ['polypropylene', 'propene'], ['polystyrene', 'styrene'],
    ['polyacetylene', 'ethyne'], ['phenol-resin', 'phenol']
  ];
  for (const [poly, mono] of entry) {
    const c = MAP.chips.find((x) => x.from === poly && x.targetId === mono && x.direction === 'in');
    assert.ok(c, poly + ' への入口チップ');
    assert.ok(c.isCrossIsland, poly + ' の入口は他島');
    assert.equal(c.h, 18, poly + ' のチップ高さ');
  }
  assert.equal(MAP.chips.length, 80, 'チップは 80 本');
});

test('[data] 縦エッジ 58 本の反応ラベルが衝突 0・自エッジ 65px 以内', () => {
  const vs = MAP.edges.filter((e) => e.orientation === 'v');
  assert.equal(vs.length, 58);
  const rectOfLabel = (e) => {
    const w = String(e.label || '').length * 9 + 10;
    return { x: e.labelPos.x - w / 2, y: e.labelPos.y - 7, w, h: 14 };
  };
  const placed = MAP.edges.filter((e) => e.labelPos && e.label).map((e) => ({ id: e.id, r: rectOfLabel(e) }));
  const hits = [];
  for (let i = 0; i < placed.length; i++) {
    for (let j = i + 1; j < placed.length; j++) {
      if (overlapRect(placed[i].r, placed[j].r, 0)) hits.push(placed[i].id + '/' + placed[j].id);
    }
    for (const n of MAP.nodes) {
      if (overlapRect(placed[i].r, rectOf(n), 0)) hits.push(placed[i].id + '/' + n.id);
    }
  }
  assert.deepEqual(hits, []);
  for (const e of vs) {
    assert.ok(e.label && e.labelPos, e.id + ' のラベル');
    assert.ok(Math.abs(e.labelPos.y - e.points[0][1]) <= 65, e.id + ' のラベル距離');
  }
});

test('[data] 高分子 5 物質の入口チップは島内・重なり 0 を保つ', () => {
  const polys = ['polyethylene', 'polypropylene', 'polystyrene', 'polyacetylene', 'phenol-resin'];
  for (const id of polys) {
    const n = MAP.nodes.find((x) => x.id === id);
    const isl = MAP.islands.find((x) => x.id === n.island);
    const chips = MAP.chips.filter((c) => c.from === id);
    assert.ok(chips.length >= 1, id + ' のチップ');
    for (const c of chips) {
      assert.ok(c.x >= isl.x && c.y >= isl.y && c.x + c.w <= isl.x + isl.w && c.y + c.h <= isl.y + isl.h,
        c.id + ' は島枠内');
      for (const other of MAP.nodes) {
        assert.equal(overlapRect({ x: c.x, y: c.y, w: c.w, h: c.h }, rectOf(other), 0), false,
          c.id + ' と ' + other.id);
      }
    }
  }
});

/* ==================================================================
 * 6. 現行 site/app11 とのパリティ（ヘッダー導線・about・eq・特別図・学術）
 * ================================================================== */

const ACADEMIC = require(path.join(APP, 'academic-data.js'));
const GROUPS = require(path.join(APP, 'reaction-groups.js'));
const SHARED = require(path.join(ROOT, 'site', 'shared', 'organic-structure.js'));
const RENDERER = SHARED.createRenderer({ structurePrefix: 'rp-struct-', equationPrefix: 'rp-eq-' });
const CORE = require(path.join(APP, 'map-core.js'));

test('[parity] index.html が structure.css と app11 の全モジュールを所定順で読み込む', () => {
  assert.ok(HTML.includes('href="../structure.css"'), 'structure.css');
  const order = [
    'src="../data.js"',
    'src="../reaction-groups.js"',
    'src="../map-core.js"',
    'src="../../shared/organic-structure.js"',
    'src="../structure-draw.js"',
    'src="./structures-core.js"',
    'src="./structures-arom-poly.js"',
    'src="./structures-sec-core.js"',
    'src="./structures-sec-bio-poly.js"',
    'src="./map-data.js"',
    'src="./app.js"'
  ];
  let last = -1;
  for (const needle of order) {
    const idx = HTML.indexOf(needle);
    assert.ok(idx > last, needle + ' の読み込み順');
    last = idx;
  }
});

test('[parity] スキップリンク・noscript・試験版バッジ・全ヘッダー導線・about/eq ダイアログ', () => {
  assert.match(HTML, /<a class="rp-skip" href="#stage">/, 'スキップリンク');
  assert.ok(HTML.includes('<noscript>'), 'noscript');
  assert.ok(HTML.includes('brand__pill'), '試験版バッジ');
  for (const needle of ['href="../3d/"', 'href="../../app10/"', 'href="../../app10/ledger.html"', 'href="../../credits.html"']) {
    assert.ok(HTML.includes(needle), needle);
  }
  assert.match(HTML, /id="rp-about-open"[\s\S]*?aria-haspopup="dialog"[\s\S]*?aria-controls="rp-about"/, 'about 起動ボタン');
  assert.match(HTML, /<dialog class="rp-about" id="rp-about" aria-labelledby="rp-about-title">/, 'about ダイアログ');
  for (const id of ['rp-data-notice', 'rp-data-summary', 'rp-data-note', 'rp-academic-note',
    'rp-list', 'rp-list-status', 'rp-list-results', 'rp-list-all', 'rp-states',
    'rp-academic-scope', 'rp-classmap-note', 'rp-aromap-note', 'rp-scope-note',
    'rp-data-note-long', 'rp-region-legend', 'rp-data-status']) {
    assert.ok(HTML.includes('id="' + id + '"'), id);
  }
  assert.match(HTML, /<dialog class="rp-eq-dialog" id="rp-eq-dialog" aria-labelledby="rp-eq-dialog-title">/, 'eq ダイアログ');
  assert.ok(HTML.includes('id="rp-eq-dialog-body"'), 'eq body');
});

test('[parity] ツールバー・検索・現在位置・特別図ジャンプの id がそろう', () => {
  assert.ok(/class="btn is-active" id="rp-mode-normal"[^>]*aria-pressed="true"/.test(HTML), '通常は強調表示');
  assert.ok(/<a class="btn" id="rp-mode-academic" href="\.\.\/3d\/">アカデミック<\/a>/.test(HTML), 'アカデミックは 3D へのリンク');
  assert.equal(/id="rp-mode-academic"[^>]*(?:disabled|aria-disabled)/.test(HTML), false, '学術リンクは無効化しない');
  assert.equal(HTML.includes('academic-data.js'), false, '2D は学術配置データを読み込まない');
  assert.match(HTML, /id="search-status"[^>]*role="status"[^>]*aria-live="polite"/, '検索ステータス');
  assert.match(HTML, /id="rp-position-trigger"[^>]*aria-expanded="false"[^>]*aria-controls="rp-position-popover"/, '現在位置トリガー');
  assert.ok(HTML.includes('id="rp-position-popover"') && HTML.includes('id="rp-position-live"'), 'ポップオーバー・live');
  assert.ok(HTML.includes('id="rp-classmap-jump"') && HTML.includes('id="rp-aromap-jump"'), 'クイックジャンプ');
  assert.ok(HTML.includes('id="special-maps"') && HTML.includes('id="academic-overlay"'), '特別図・学術オーバーレイ層');
});

test('[parity] app.css が --rp-* を 3 テーマで別名定義する', () => {
  const vars = ['--rp-panel', '--rp-panel-2', '--rp-line', '--rp-ink', '--rp-node-ink',
    '--rp-muted', '--rp-accent', '--rp-accent-2', '--rp-focus', '--rp-font-mono'];
  for (const v of vars) {
    const count = (CSS.match(new RegExp(v.replace(/[-]/g, '\\-') + '\\s*:', 'g')) || []).length;
    assert.ok(count >= 3, v + ' は 3 テーマ分（実測 ' + count + '）');
  }
  assert.ok(CSS.includes('@media (prefers-reduced-motion: reduce)'), 'prefers-reduced-motion');
});

test('[parity] 学術データの fail-closed 検証（hash・版・件数・layout v2）', () => {
  assert.ok(JS.includes('function academicBaseHash'), 'academicBaseHash');
  assert.match(JS, /ACADEMIC_LAYOUT_VERSION\s*=\s*2/, 'layout version 2');
  for (const key of ['normalVersion', 'compoundCount', 'reactionCount', 'heldReactionCount', 'nodeHash']) {
    assert.ok(JS.includes('A.base.' + key), 'A.base.' + key);
  }
  assert.match(JS, /hash\s*=\s*Math\.imul\(hash, 0x01000193\)/, 'FNV-1a 32bit');
  // 実データでも hash が一致し、通常 162 + 大学 152 = 314 になる。
  assert.equal(ACADEMIC.layout.version, 2);
  assert.equal(ACADEMIC.base.nodeHash, '08d4c2f0');
  assert.equal(D.reactions.length + ACADEMIC.reactions.length, 314);
});

test('[parity] RPReactionGroups で条件別にグループ化し、学術 314 反応を扱う', () => {
  const built = GROUPS.build(D.reactions.concat(ACADEMIC.reactions));
  assert.equal(built.reactionCount, 314);
  assert.ok(built.groupCount < 314, '条件別に集約される');
  assert.ok(JS.includes('Groups.build'), 'Groups.build を利用');
  assert.ok(JS.includes('Groups.getGroup'), 'Groups.getGroup を利用');
  assert.ok(JS.includes('条件別の反応'), 'グループカード見出し');
  assert.ok(/academicAll\s*=/.test(JS) && JS.includes('academicReactions.concat(DATA.reactions)'), '通常＋大学を統合');
});

test('[parity] 構造式反応式 SVG（renderEquation / 2段 stack / 600px しきい値）', () => {
  assert.ok(JS.includes('SD.renderEquation'), 'renderEquation');
  assert.ok(JS.includes('REACTION_EQUATION_OPTS'), '行高オプション');
  assert.match(JS, /row:\s*200,\s*maxWidth:\s*300,\s*minScale:\s*0\.55/, '共通オプション');
  assert.match(JS, /EQUATION_STACK_MIN_WIDTH\s*=\s*600/, '600px で 2 段');
  assert.ok(JS.includes('stack: true'), 'stack オプション');
  assert.ok(JS.includes('data-eq-open'), '式ボタン');
  assert.ok(JS.includes('openEquationDialog') && JS.includes('prepareEquationDialogSvg'), '拡大ダイアログ');
  assert.ok(JS.includes('data-action="fit-reaction"'), '端点フィット');
});

test('[parity] 孤立 269 物質も構造図・投影式を表示する', () => {
  assert.ok(JS.includes('structureView'), 'structureView');
  assert.ok(JS.includes('structureFigureBlock'), 'structureFigureBlock');
  assert.ok(/structureFigureBlock\(c,\s*connected\)/.test(JS), '接続/孤立を分岐');
  assert.ok(JS.includes('孤立 269 物質も構造図'), '孤立物質の構造表示');
  let missing = 0;
  for (const c of D.compounds) {
    const view = RENDERER.structureView(c);
    if (!view || !view.figures || !view.figures.length) missing++;
  }
  assert.equal(missing, 0, '全 427 物質が構造図/投影式を持つ');
  // 代表的な投影式つき物質
  const glucose = D.compounds.find((c) => c.id === 'glucose');
  assert.ok(RENDERER.structureView(glucose).figures.length >= 2, 'グルコースの複数投影式');
});

test('[parity] 特別図は 6 島の下帯に独立描画し、6 島座標を変えない', () => {
  assert.ok(JS.includes('MAP.meta.worldH + 70'), '6 島の下帯');
  assert.ok(JS.includes('Core.classConnector'), '一般図 connector');
  assert.ok(JS.includes('Core.aromaticBranchConnector'), '芳香族の合流枝');
  assert.ok(JS.includes('Core.routePath') && JS.includes('Core.arrowHeadPath'), '経路・矢印');
  assert.ok(JS.includes('ensureSvgNamespace'), 'SVG 名前空間の補完');
  assert.ok(JS.includes('translate('), 'ローカル平行移動');
  assert.ok(JS.includes('fitSpecialMap'), 'ジャンプフィット');
  assert.match(JS, /function buildClassMap/, '一般図の描画');
  assert.match(JS, /function buildAromaticMap/, '芳香族図の描画');
  assert.equal(D.classMap.nodes.length, 12);
  assert.equal(D.classMap.edges.length, 16);
  assert.equal(D.aromaticMap.nodes.length, 17);
  assert.equal(D.aromaticMap.edges.length, 20);
  assert.ok(D.aromaticMap.edges.some((e) => e.coFrom && e.junction), 'ジアゾカップリング合流枝');
});

test('[parity] 学術接続 97 物質と未接続 172 の動的件数', () => {
  const isolated = D.compounds.filter((c) => c.incoming + c.outgoing === 0);
  assert.equal(isolated.length, 269);
  const touched = new Set();
  for (const r of ACADEMIC.reactions) {
    r.substrates.concat(r.products).forEach((id) => touched.add(id));
  }
  const newly = isolated.filter((c) => touched.has(c.id));
  assert.equal(newly.length, 97);
  assert.ok(JS.includes('academicNewlyConnectedIds'), '学術接続の集合');
  assert.ok(JS.includes('学術接続'), '学術接続バッジ');
  assert.ok(JS.includes('data-drawer-academic'), 'ドロワーの学術接続フィルタ');
  assert.ok(JS.includes("'未接続 ' + (isolated - newly)"), 'ツールバー件数の動的更新');
});

test('[parity] ?mode=academic と ?focus= の厳密検証', () => {
  assert.ok(JS.includes("value === 'academic'"), 'academic クエリ');
  assert.match(JS, /FOCUS_PARAM_MAX\s*=\s*256/, 'focus 最大長 256');
  assert.ok(JS.includes('Object.prototype.hasOwnProperty.call(fullById, id)'), 'プロトタイプ汚染の排除');
  assert.ok(JS.includes('readFocusParam'), 'focus 読み取り');
  assert.ok(JS.includes('applyInitialFocus'), 'focus 適用');
  assert.ok(JS.includes('setDisplayMode'), 'モード切替');
  assert.ok(JS.includes('updateModeButtons') && JS.includes('aria-disabled'), 'モードボタン');
});

test('[parity] prefers-reduced-motion を JS/CSS の両方で尊重する', () => {
  assert.ok(JS.includes("matchMedia('(prefers-reduced-motion: reduce)')"), 'JS の判定');
  assert.ok(JS.includes('function prefersReduce'), 'prefersReduce');
  const animate = JS.slice(JS.indexOf('function animateTo'), JS.indexOf('function fitAll'));
  assert.ok(animate.includes('prefersReduce()'), 'カメラアニメーションを省略');
  assert.ok(CSS.includes('@media (prefers-reduced-motion: reduce)'), 'CSS のアニメーション停止');
});

test('[parity] Escape の優先順位と起点フォーカス復帰', () => {
  const escIdx = JS.indexOf("if (ev.key === 'Escape')");
  assert.ok(escIdx > 0);
  const block = JS.slice(escIdx, escIdx + 700);
  const order = ['eqDialogEl.open', 'aboutEl.open', 'positionPopover.hidden', 'drawerEl.hidden', 'cardEl.hidden'];
  let last = -1;
  for (const needle of order) {
    const idx = block.indexOf(needle);
    assert.ok(idx > last, 'Escape 順序: ' + needle);
    last = idx;
  }
  assert.ok(JS.includes('function closeCard(restore)') && JS.includes('returnFocus.focus'), '起点フォーカス復帰');
  assert.ok(JS.includes('closePositionPopover') && JS.includes('closeDrawer'), '各モーダルの終了処理');
});

test('[parity] キーボード: Home/0・/・+/- と入力中の奪取防止', () => {
  assert.match(JS, /ev\.key === '0' \|\| ev\.key === 'Home'/, 'Home/0 で全体表示');
  assert.ok(/ev\.key === '\/'/.test(JS), '/ で検索フォーカス');
  assert.ok(JS.includes("ev.key === '+' || ev.key === '='") && JS.includes("ev.key === '-' || ev.key === '_'"), '+/- ズーム');
  assert.ok(JS.includes('isTypingTarget') && JS.includes('isOverlayTarget'), '入力・オーバーレイ中は奪わない');
});

test('[parity] 芳香族図のネスト構造式に rp-struct-svg が付き、結合線スタイルが当たる', () => {
  // 結合線が消える回帰: ネスト SVG に rp-struct-svg が無いと stroke が適用されない。
  assert.match(JS, /nestedStructureGroup\(n\.structure, n\.name,\s*'aromap__struct rp-aromap__struct rp-struct-svg'/, 'ネスト SVG のクラス');
  assert.match(CSS, /\.aromap__struct \.rp-struct-bond,\s*\.classmap__struct \.rp-struct-bond\s*\{[^}]*stroke:\s*var\(--rp-node-ink\)/, '結合線');
  assert.match(CSS, /\.aromap__struct \.rp-struct-bond--h,\s*\.classmap__struct \.rp-struct-bond--h\s*\{[^}]*stroke:\s*var\(--rp-muted\)/, '水素結合線');
  assert.match(CSS, /\.aromap__struct \.rp-struct-atom,\s*\.classmap__struct \.rp-struct-atom\s*\{[^}]*fill:\s*var\(--rp-node-ink\)/, '原子文字');
  assert.match(CSS, /\.aromap__struct \.rp-struct-h,\s*\.classmap__struct \.rp-struct-h\s*\{[^}]*fill:\s*var\(--rp-muted\)/, '水素文字');
  assert.match(CSS, /\.aromap__struct \.rp-struct-charge,\s*\.classmap__struct \.rp-struct-charge\s*\{/, '電荷');
  for (const theme of ['', 'html[data-theme="pop"]', 'html[data-theme="forest"]']) {
    if (theme) assert.ok(CSS.includes(theme), theme);
  }
  // カード内の単体ボタンは枠線つき
  assert.match(CSS, /\.card \.btn\s*\{[^}]*border:\s*1px solid var\(--line\)/, 'カード内ボタンの枠線');
  assert.match(CSS, /\.card \.btn\s*\{[^}]*border-radius:\s*8px/, 'カード内ボタンの角丸');
});

test('[parity] 芳香族 17 物質の構造式は結合を持つ（描画対象）', () => {
  assert.equal(D.aromaticMap.nodes.length, 17);
  let withBonds = 0;
  for (const n of D.aromaticMap.nodes) {
    assert.ok(n.structure, n.id + ' の構造');
    assert.ok(Array.isArray(n.structure.bonds) && n.structure.bonds.length > 0, n.id + ' の結合');
    withBonds++;
  }
  assert.equal(withBonds, 17);
});

/* ==================================================================
 * 7. パン境界（引き戻し撤廃）・接続ピル・フォーカス経路
 * ================================================================== */

function extractFn(src, name) {
  const start = src.indexOf('function ' + name + '(');
  assert.ok(start >= 0, name + ' が app.js にある');
  let depth = 0;
  for (let i = src.indexOf('{', start); i < src.length; i++) {
    if (src[i] === '{') depth++;
    else if (src[i] === '}') { depth--; if (!depth) return src.slice(start, i + 1); }
  }
  throw new Error(name + ' の終端が見つからない');
}

function makeClamp(windowInnerWidth) {
  const src = extractFn(JS, 'clampWithin');
  return new Function('window', src + '\nreturn clampWithin;')({ innerWidth: windowInnerWidth });
}

test('[view] clampWithin はズームアウト時に画面中央へ引き戻さない', () => {
  const rect = { width: 1280, height: 900 };
  const clamp = makeClamp(1280);
  const worldW = MAP.meta.worldW;
  const worldH = MAP.meta.worldH;
  const k = 0.1;
  const w = worldW * k;

  // 任意の位置（全体表示の中央ではない）がそのまま保持される
  const kept = clamp(k, -300, -50, rect, worldW, worldH);
  assert.equal(kept.k, k);
  assert.equal(kept.tx, -300, '置いた tx を保持');
  assert.equal(kept.ty, -50, '置いた ty を保持');
  assert.notEqual(kept.tx, (rect.width - w) / 2, '中央へ強制しない');

  // 右端は画面端から keep だけ残る位置まで戻せる
  const far = clamp(k, 5000, 5000, rect, worldW, worldH);
  assert.equal(far.tx, rect.width - 120);
  assert.equal(far.ty, rect.height - 120);

  // 左端も keep だけ残る位置で止まる（中央へは寄せない）
  const neg = clamp(k, -99999, -99999, rect, worldW, worldH);
  assert.ok(Math.abs(neg.tx - (120 - w)) < 1e-9, 'minTx = keep - worldW * k');
  assert.ok(Math.abs(neg.ty - (120 - worldH * k)) < 1e-9, 'minTy = keepH - worldH * k');
});

test('[view] 右カード回避の左寄せ位置が保持される（400px の余裕）', () => {
  const rect = { width: 1280, height: 900 };
  const clamp = makeClamp(1280);
  const worldW = MAP.meta.worldW;
  const worldH = MAP.meta.worldH;
  const k = 0.1;
  const w = worldW * k;
  // 地図の右端を詳細カードの左（1280 - 400 = 880）に合わせる位置
  const tx = (rect.width - 400) - w;
  const r = clamp(k, tx, 0, rect, worldW, worldH);
  assert.ok(Math.abs(r.tx - tx) < 1e-9, '右端をカード手前まで寄せた位置を保持');
  // モバイル（<= 760px）では右パッドを取らないので下限は同じ考え方
  const mobile = makeClamp(500);
  const m = mobile(k, -99999, 0, rect, worldW, worldH);
  assert.ok(Math.abs(m.tx - (120 - w)) < 1e-9, 'モバイルの下限');
});

test('[view] extendedWorldW / MIN_K / 丸めの配線', () => {
  assert.match(JS, /var MIN_K = 0\.08/, 'MIN_K は 0.08');
  assert.ok(JS.includes('extendedWorldW = Math.max(MAP.meta.worldW, bandW)'), 'bandW を extendedWorldW に保持');
  assert.ok(JS.includes('Math.max(MAP.meta.worldW, extendedWorldW)'), 'clampCoords が extendedWorldW を反映');
  assert.ok(JS.includes('Math.max(MAP.meta.worldH, extendedWorldH)'), 'clampCoords が extendedWorldH を反映');
  assert.match(JS, /function clampCoords\(/, 'clampCoords');
  assert.match(JS, /function clampWithin\(/, '純粋関数 clampWithin');
});

test('[view] pointerup の後出し引き戻しが無く、lostpointercapture を安全に扱う', () => {
  const endStart = JS.indexOf('function endPointer');
  const end = JS.slice(endStart, JS.indexOf('function resetPointers'));
  assert.ok(end.length > 0, 'endPointer');
  assert.equal(/clampView\(\)/.test(end), false, 'pointerup で clampView しない');
  assert.equal(/clampCoords\(/.test(end), false, 'pointerup で clampCoords しない');

  const moveStart = JS.indexOf("window.addEventListener('pointermove'");
  const move = JS.slice(moveStart, JS.indexOf('function endPointer'));
  assert.ok(moveStart > 0, 'window の pointermove');
  assert.ok((move.match(/clampCoords\(/g) || []).length >= 2, 'パン・ピンチ中に毎フレーム丸める');

  // lostpointercapture は登録していても、子要素からのバブルを必ず無視すること
  assert.ok(/addEventListener\('lostpointercapture'/.test(JS), 'lostpointercapture を安全に扱う');
  assert.ok(/if \(ev\.target !== stage\) return;/.test(JS), '子要素バブルの lostpointercapture を無視');

  const anim = JS.slice(JS.indexOf('function animateTo'), JS.indexOf('function fitAll'));
  assert.ok(/var dest = clampCoords\(/.test(anim), '補間前に目標を丸める');
  assert.equal(/clampView\(\)/.test(anim), false, '完了フレームで丸め直さない');
});

test('[pan] タッチの暗黙 Pointer Capture と衝突せず、5px 超でもパンが継続する', () => {
  // setPointerCapture を呼ばない（呼ぶとタッチ時に子要素の暗黙キャプチャが外れ、
  // lostpointercapture がバブルしてパンが 5px で強制終了する）
  assert.equal(/\.setPointerCapture\(/.test(JS), false, 'setPointerCapture を呼ばない');
  assert.equal(/releasePointerCapture/.test(JS), false, 'releasePointerCapture も呼ばない');

  // stage ではなく window で move / up / cancel を追跡する
  assert.ok(/window\.addEventListener\('pointermove'/.test(JS), 'window の pointermove');
  assert.ok(/window\.addEventListener\('pointerup', endPointer\)/.test(JS), 'window の pointerup');
  assert.ok(/window\.addEventListener\('pointercancel', endPointer\)/.test(JS), 'window の pointercancel');

  // パン開始時は毎フレーム rAF 集約で反映する（同期 DOM 書き換えを避ける）
  const move = JS.slice(JS.indexOf("window.addEventListener('pointermove'"), JS.indexOf('function endPointer'));
  assert.ok(/applyTransform\(\{ gesture: true \}\)/.test(move), 'ジェスチャー中は rAF 集約で反映');
  assert.equal(/function scheduleGestureLOD/.test(JS), false, 'ズーム中の LOD 割り込みを廃止');
  assert.ok(/function scheduleZoomSettle/.test(JS), '停止後に 1 回だけ確定する');
});

test('[pan] 2 本指ピンチから 1 本指を離しても残りの指でパンが継続する', () => {
  assert.ok(/function rebasePointers/.test(JS), 'rebasePointers');
  const start = JS.indexOf('function rebasePointers');
  const block = JS.slice(start, JS.indexOf("stage.addEventListener('pointerdown'") > start
    ? JS.indexOf("stage.addEventListener('pointerdown'") : start + 1200);
  assert.ok(block.length > 0, 'rebasePointers 本体');
  assert.ok(/pointers\.size >= 2/.test(block), '2 本以上ならピンチを張り直す');
  assert.ok(/pointers\.size === 1/.test(block), '1 本ならパンを再生成する');
  assert.ok(/pinch = null/.test(block), 'パン再生成時にピンチを解除する');
  assert.ok(/id: remainId/.test(block), '残った指の id でパンを組み直す');
  assert.ok(/pointers\.size === 0|stage\.classList\.remove\('is-dragging'\)/.test(block), '全指離脱でドラッグ解除');

  // endPointer が「常に pan = null」で終わらせない（旧バグの再発防止）
  const end = JS.slice(JS.indexOf('function endPointer'), JS.indexOf('function resetPointers'));
  assert.ok(/rebasePointers\(\)/.test(end), 'endPointer が rebasePointers を呼ぶ');
  assert.equal(/^\s*pan = null;$/m.test(end), false, 'endPointer で無条件に pan = null しない');
});

test('[pan] window blur でポインタ状態がリセットされる', () => {
  assert.ok(/window\.addEventListener\('blur', resetPointers\)/.test(JS), 'blur でリセット');
  const start = JS.indexOf('function resetPointers');
  const block = JS.slice(start, JS.indexOf("window.addEventListener('pointerup', endPointer)"));
  assert.ok(/pointers\.clear\(\)/.test(block), 'pointers を空にする');
  assert.ok(/pan = null/.test(block) && /pinch = null/.test(block), 'pan / pinch を破棄');
  assert.ok(/remove\('is-dragging'\)/.test(block), 'is-dragging を外す');
});

test('[pan] Safari 独自ジェスチャー（ページピンチ）を抑止する', () => {
  assert.ok(/addEventListener\('gesturestart', function \(ev\) \{ ev\.preventDefault\(\); \}, \{ passive: false \}\)/.test(JS),
    'gesturestart を preventDefault');
  assert.ok(/addEventListener\('gesturechange'/.test(JS), 'gesturechange も抑止');
});

test('[css] モバイルでスクロール／ピンチに奪われない', () => {
  assert.match(CSS, /html,\s*body\s*\{[^}]*overscroll-behavior:\s*none/, 'html, body に overscroll-behavior: none');
  assert.match(CSS, /\.stage\s*,\s*\.stage\s+\.world\s*,\s*\.stage\s+\.world\s+\*\s*\{[^}]*touch-action:\s*none/, '.stage 配下は touch-action: none');
  assert.ok(/\.stage\s*\{[^}]*touch-action:\s*none/.test(CSS), '.stage 自身も touch-action: none');
  // 操作パネルは縦スクロールを維持する
  const panel = (CSS.match(/\.card,\s*\.drawer__body,\s*\.rp-position__popover\s*\{[^}]*\}/) || [''])[0];
  assert.ok(/touch-action:\s*pan-y/.test(panel), 'カード・ドロワー・ポップオーバーは縦スクロール維持');
});

/* ---------------- 接続サマリーピル ---------------- */

const chipOwners = new Map();
for (const c of MAP.chips) {
  if (!chipOwners.has(c.from)) chipOwners.set(c.from, []);
  chipOwners.get(c.from).push(c);
}

test('[chip] 1 ノード最大 2 個の方向付きピルへ集約する', () => {
  assert.equal(MAP.chips.length, 80);
  assert.equal(chipOwners.size, 43, 'ピルを持つノードは 43');
  for (const [owner, list] of chipOwners) {
    const ins = list.filter((c) => c.direction === 'in');
    const outs = list.filter((c) => c.direction !== 'in');
    assert.equal(ins.length + outs.length, list.length, owner + ' の向き別集約');
    assert.ok(ins.length <= 1, owner + ' の入口は 1 グループ');
    assert.ok(outs.length >= 1 || ins.length >= 1);
  }
  assert.ok(JS.includes('chipsByOwner[c.from]'), 'オーナー別にチップを集約');
  assert.ok(JS.includes("['in', function (c) { return c.direction === 'in'; }]"), '向き別に 2 ピルへ');
  assert.ok(JS.includes("dir === 'in' ? '↙' : '↗'"), '向きを矢印で明示');
  assert.ok(JS.includes("'入口 ' + list.length + '件'"), '入口の件数表記');
  assert.ok(JS.includes("'他経路 ' + list.length + '件'"), '出口の他経路表記');
});

test('[chip] 省略なし・ツールチップ・クリックでつながり全体を強調', () => {
  assert.ok(JS.includes('chipPillTitle'), 'ツールチップ生成');
  assert.ok(JS.includes('&apos;') === false);
  assert.ok(JS.includes("ownerLabel + 'への入口（' + list.length + '件）'"), '入口ツールチップ見出し');
  assert.ok(JS.includes("ownerLabel + 'から他への経路（' + list.length + '件）'"), '出口ツールチップ見出し');
  assert.ok(JS.includes("el.title = title") && JS.includes("el.setAttribute('aria-label', title)"), 'title/aria-label');
  assert.ok(JS.includes("CHIP_PILL_NAME_MAX = 10"), '長い名前のしきい値');
  assert.ok(JS.includes("no + 'へ 1件'"), '長い名前はぶつ切りせず件数＋ツールチップ');
  assert.ok(/selectNode\(ownerId\)/.test(JS), 'ピルクリックは選択物質のフォーカスへ');

  const pillRule = (CSS.match(/\.chip-pill\s*\{[^}]*\}/) || [''])[0];
  assert.ok(pillRule.length > 0, '.chip-pill の定義');
  assert.equal(pillRule.includes('text-overflow'), false, 'ピルは省略記号を使わない');
  assert.equal(pillRule.includes('overflow: hidden'), false, 'ピルは切り取らない');
  assert.match(CSS, /\.chip-pill--in\s*\{[^}]*dashed/, '入口は破線');
  assert.match(CSS, /\.chip-pill--out\s*\{[^}]*#d96b27/, '出口はオレンジ');
  assert.match(CSS, /\.chip-group\.is-hidden\s*\{[^}]*display:\s*none/, '表示切替に同期');
});

test('[chip] 既存 mode 切替は表示中ノードのピルだけを残す', () => {
  assert.ok(JS.includes('Object.keys(chipGroupEls).forEach'), 'ピルグループの表示同期');
  assert.ok(JS.includes('chipGroupEls[ownerId].classList.toggle'), 'グループの is-hidden 切替');
});

/* ---------------- フォーカス（隠れていた経路線） ---------------- */

test('[html] #focus-routes / #focus-labels を #wires と #nodes の間に置く', () => {
  const iWires = HTML.indexOf('id="wires"');
  const iRoutes = HTML.indexOf('id="focus-routes"');
  const iLabels = HTML.indexOf('id="focus-labels"');
  const iNodes = HTML.indexOf('id="nodes"');
  assert.ok(iWires > 0 && iRoutes > iWires, 'focus-routes は wires の後');
  assert.ok(iLabels > iRoutes, 'focus-labels は focus-routes の後');
  assert.ok(iNodes > iLabels, 'focus-labels は nodes より前（z-index で最前面）');
  assert.match(HTML, /<svg class="layer layer--focus-routes" id="focus-routes" aria-hidden="false"/, 'routes は読み上げ対象');
  assert.match(HTML, /<div class="layer layer--focus-labels" id="focus-labels"><\/div>/, 'labels 層');
});

test('[css] フォーカス層・強調・トーンダウン・スケール非依存のスタイル', () => {
  assert.match(CSS, /\.layer--focus-routes\s*\{[^}]*z-index:\s*5/, 'routes は wires より上');
  assert.match(CSS, /\.layer--focus-labels\s*\{[^}]*z-index:\s*10/, 'labels は最前面');
  assert.match(CSS, /\.focus-route\s*\{[^}]*vector-effect:\s*non-scaling-stroke/, '線幅はスケール非依存');
  assert.match(CSS, /\.focus-route--in\s*\{[^}]*#1f7ab8/, '入口は青');
  assert.match(CSS, /\.focus-route--out\s*\{[^}]*#d96b27/, '出口はオレンジ');
  assert.match(CSS, /\.focus-route--acad\s*\{[^}]*dasharray/, '学術は破線');
  assert.match(CSS, /\.focus-pill\s*\{[^}]*var\(--focus-inv/, 'ラベルは逆スケール');
  assert.match(CSS, /\.node\.is-rel-in\s*\{[^}]*#1f7ab8/, '原料ノード');
  assert.match(CSS, /\.node\.is-rel-out\s*\{[^}]*#d96b27/, '生成物ノード');
  assert.match(CSS, /\.node\.is-rel-both\s*\{/, '双方向ノード');
  assert.match(CSS, /\.node__dir\s*\{/, '方向バッジ');
  assert.match(CSS, /\.world\.has-focus[^{]*\{[^}]*opacity:\s*0\.22/, '無関係要素のトーンダウン');
  assert.match(CSS, /\.world\.is-lod-min\.has-focus \.node\.is-rel-in \.node__name/, '俯瞰でも名称が読める');
  assert.match(CSS, /\.world\.is-lod-min \.elabel\.is-rel-in/, '強調ラベルは LOD でも残る');
  // 俯瞰時のノード名・方向バッジはノード幅内に収め、重なりを抑える
  const lodName = (CSS.match(/\.world\.is-lod-min\.has-focus \.node\.is-active \.node__name,[\s\S]*?\{[^}]*\}/) || [''])[0];
  assert.ok(lodName.includes('white-space: normal'), '名称は折り返す');
  assert.ok(lodName.includes('max-width: 100%'), 'ノード幅からはみ出さない');
  assert.ok(lodName.includes('transform: none'), '名称を拡大しない');
  const dirRule = (CSS.match(/\.node__dir \{[^}]*\}/) || [''])[0];
  assert.ok(dirRule.includes('font-size: 9px') && dirRule.includes('padding: 1px 5px'), '方向バッジをコンパクトに');
  assert.ok(dirRule.includes('var(--focus-ui-inv'), '方向バッジは控えめな倍率');
  assert.ok(JS.includes('Math.min(2.2, Math.max(1, 0.42 /'), '--focus-ui-inv の上限は控えめ');
});

test('[js] renderFocusNetwork は向き別に実線・ラベル・オーバーレイを強調する', () => {
  const fn = extractFn(JS, 'renderFocusNetwork');
  assert.ok(fn.includes("if (e.to === nodeId) cls = 'is-rel-in';"), '入ってくる実線');
  assert.ok(fn.includes("else if (e.from === nodeId) cls = 'is-rel-out';"), '出ていく実線');
  assert.ok(fn.includes("edgeEls[e.id].classList.add(cls)"), '実線の強調');
  assert.ok(fn.includes("labelEls[e.id].classList.add(cls)"), 'エッジラベルの強調');
  assert.ok(fn.includes("world.classList.add('has-focus')"), 'has-focus');
  assert.ok(fn.includes('drawFocusRoute'), 'オーバーレイ描画');
  assert.ok(fn.includes("both[pid] ? 'both'"), '双方向の判定');
  assert.ok(JS.includes('function clearFocusNetwork'), '解除処理');
  const clear = extractFn(JS, 'clearFocusNetwork');
  assert.ok(clear.includes("world.classList.remove('has-focus')"), 'has-focus を外す');
  assert.ok(clear.includes('node__dir'), '方向バッジを消す');
  assert.ok(clear.includes('focusLabelsEl.innerHTML'), 'ラベルを消す');

  const route = extractFn(JS, 'drawFocusRoute');
  assert.ok(route.includes("'M ' + p1.x + ',' + p1.y + ' Q ' + cx + ',' + cy + ' ' + p2.x + ',' + p2.y"), '2 次ベジェ');
  assert.ok(route.includes("'url(#focus-arrow-' + kind + ')'"), '向きの矢印マーカー');
  assert.ok(route.includes('nodeBorderPoint'), '枠外周の交点から伸ばす');
  assert.ok(route.includes('pickFocusLabelPoint'), 'ラベル位置は衝突回避で選ぶ');
  assert.ok(route.includes('spot.x'), '選んだ位置にラベルを置く');
  assert.equal(route.includes('newBounds') === false, true);

  // 並行する曲線ラベルの衝突回避（t 候補を順に試す）
  const pick = extractFn(JS, 'pickFocusLabelPoint');
  assert.ok(JS.includes('FOCUS_LABEL_T = [0.5, 0.38, 0.62, 0.3, 0.7, 0.44, 0.56]'), 't 候補の順序');
  assert.ok(/FOCUS_LABEL_MIN_GAP = \d+/.test(JS), '最小間隔');
  assert.ok(pick.includes('focusLabelPoints.push'), '配置済みラベルを記録');
  assert.ok(pick.includes('kOverride'), '目標倍率で距離判定できる');
  assert.ok(JS.includes('function layoutFocusLabels'), '最終倍率で再配置');
  assert.ok(extractFn(JS, 'clearFocusNetwork').includes('focusLabelRecords = []'), '解除時に記録をリセット');
});

test('[js] 物質選択では自動ズームアウトせず、視点はユーザー操作に任せる', () => {
  const select = extractFn(JS, 'selectNode');
  assert.equal(/fitFocusedNetwork\(/.test(select), false, 'selectNode から fitFocusedNetwork を呼ばない');
  assert.ok(select.includes('renderFocusNetwork(id)'), '関連物質・経路線の強調は行う');
  assert.ok(select.includes('syncRoutebar()'), 'フローティングボタンを同期する');
  const focus = extractFn(JS, 'focusNode');
  assert.ok(focus.includes('opts.center'), '検索・他島ジャンプは現在の倍率のまま中央へ寄せる');
  assert.ok(focus.includes('opts.fitNetwork === false'), '「選択物質に戻る」などは拡大して戻る');
  assert.ok(JS.includes('focusNode(targetId, { fitNetwork: false })'), '「この物質へズーム」は単体拡大');
  assert.ok(JS.includes('focusNode(c.id, { center: true })'), '検索結果ジャンプはフォーカス移動');
});

test('[js] fitFocusedNetwork はカード高さを避けて全経路を収める', () => {
  const fn = extractFn(JS, 'fitFocusedNetwork');
  assert.ok(fn.includes('rect.width - 400'), 'デスクトップはカード幅 400 を除く');
  assert.ok(fn.includes('cardEl.offsetHeight + 16'), 'モバイルは開いているカードの実高さを差し引く');
  assert.ok(fn.includes('Math.min(0.85'), '寄りすぎない上限 0.85');
  assert.ok(fn.includes('MIN_K'), '下限は MIN_K');
  assert.ok(fn.includes('pad = 56'), '余白 56px');
  assert.match(fn, /animateTo\([^)]*,\s*340\)/, '滑らかに 340ms で移動');
});

test('[js/html] フローティングボタン「全経路を表示」⇔「選択物質に戻る」', () => {
  assert.match(HTML, /<div class="routebar" id="routebar" hidden>/, 'routebar の器');
  assert.match(HTML, /id="routebar-btn"[^>]*>全経路を表示<\/button>/, '初期ラベルは全経路を表示');
  const show = extractFn(JS, 'showAllRoutes');
  assert.ok(show.includes('state.showingAllRoutes = true'), '全経路表示の状態を持つ');
  assert.ok(show.includes('fitFocusedNetwork(state.selectedId'), '全経路を可視領域へ収める');
  const back = extractFn(JS, 'returnToSelectedNode');
  assert.ok(back.includes('state.showingAllRoutes = false'));
  assert.ok(back.includes("focusNode(state.selectedId, { fitNetwork: false"), '選択物質へズームインして戻る');
  const sync = extractFn(JS, 'syncRoutebar');
  assert.ok(sync.includes("state.showingAllRoutes ? '選択物質に戻る' : '全経路を表示'"), 'ラベルを状態で切り替える');
  assert.ok(sync.includes('focusedRouteCount(focusInfo) > 0'), '関連物質を持つ選択中だけ表示');
  const reset = extractFn(JS, 'resetShowingAllRoutes');
  assert.ok(reset.includes('state.showingAllRoutes = false'), '手動操作・別選択で解除');
  assert.ok(JS.includes('function focusedRouteCount'), '関連物質の有無を数える');
  // 手動パン・ズーム・島切替・全体表示でリセットする
  for (const fnName of ['zoomBy', 'fitAll', 'fitIsland', 'fitSpecialMap', 'setMode']) {
    assert.ok(extractFn(JS, fnName).includes('resetShowingAllRoutes'), fnName + ' でリセット');
  }
  assert.ok(JS.includes("pan.moved = true;\n      resetShowingAllRoutes();"), 'ドラッグでリセット');
  assert.match(CSS, /\.routebar\s*\{[^}]*position:\s*absolute/, 'routebar はステージ上に浮かせる');
  assert.match(CSS, /\.routebar\[hidden\]\s*\{[^}]*display:\s*none/, '非選択時は隠す');
  assert.match(CSS, /\.routebar__btn\s*\{[^}]*border-radius:\s*999px/, 'ピル状のボタン');
});

test('[css/html/js] モバイルの物質カードは圧縮し、広げる／たたむで展開する', () => {
  assert.match(CSS, /@media \(max-width: 760px\)[\s\S]*?\.card\s*\{[^}]*max-height:\s*min\(34vh,\s*270px\)/, '通常時は 34vh / 270px');
  assert.match(CSS, /@media \(max-width: 420px\)[\s\S]*?\.card\s*\{[^}]*max-height:\s*min\(34vh,\s*260px\)/, '420px 以下も 34vh');
  assert.match(CSS, /\.card\.is-expanded\s*\{[^}]*max-height:\s*68vh/, '展開時は 68vh');
  assert.match(CSS, /\.card__expand\s*\{[^}]*display:\s*none/, 'PC では非表示');
  assert.match(CSS, /@media \(max-width: 760px\)[\s\S]*?\.card__expand\s*\{[^}]*display:\s*inline-flex/, 'モバイルで表示');
  assert.ok(JS.includes("btn.textContent = expanded ? 'たたむ' : '広げる'"), 'ラベルを切替');
  assert.ok(JS.includes("btn.setAttribute('aria-expanded', expanded ? 'true' : 'false')"), 'aria-expanded を更新');
  assert.ok(JS.includes('data-expand') && JS.includes('setCardExpanded('), '展開トグルの配線');
  assert.ok(JS.includes("cardEl.classList.toggle('is-expanded'"), 'is-expanded を切り替える');
  assert.ok(JS.includes('resetCardExpand()'), '別物質選択・閉じるときに戻す');
  assert.match(CSS, /\.card \.rp-struct:not\(\.rp-eq-fig\) \.rp-struct__canvas \.oc-svg,[\s\S]*?max-height:\s*156px/, '構造式は 156px');
  assert.match(CSS, /\.card\.is-expanded \.rp-struct:not\(\.rp-eq-fig\)[\s\S]*?max-height:\s*156px/, '展開時も 156px');
  assert.match(CSS, /\.card \.rp-struct:not\(\.rp-eq-fig\) \.rp-struct__canvas \.oc-svg,[\s\S]*?max-height:\s*100px/, 'モバイル通常は 100px');
  assert.match(CSS, /body\.card-open \.specialnav,[\s\S]*?body\.card-open \.rp-position\s*\{[^}]*display:\s*none/, 'カード表示中は補助 UI を隠す');
  assert.ok(JS.includes("document.body.classList.add('card-open')"), 'カード表示の body クラス');
});

test('[data] 実線に無い経路が存在し、オーバーレイ描画の対象になる', () => {
  const nodeById = new Map(MAP.nodes.map((n) => [n.id, n]));
  const edgeSet = new Set(MAP.edges.map((e) => e.from + '->' + e.to));
  function relations(id) {
    const rel = { in: new Map(), out: new Map() };
    for (const r of D.reactions) {
      if (r.products.includes(id)) {
        r.substrates.forEach((s) => {
          if (s !== id && nodeById.has(s)) {
            if (!rel.in.has(s)) rel.in.set(s, []);
            rel.in.get(s).push(r.id);
          }
        });
      }
      if (r.substrates.includes(id)) {
        r.products.forEach((p) => {
          if (p !== id && nodeById.has(p)) {
            if (!rel.out.has(p)) rel.out.set(p, []);
            rel.out.get(p).push(r.id);
          }
        });
      }
    }
    return rel;
  }
  // エチン: 10 本の出口のうち 6 本は実線が無い
  const ethyne = relations('ethyne');
  const overlayOut = [...ethyne.out.keys()].filter((p) => !edgeSet.has('ethyne->' + p));
  assert.ok(overlayOut.length >= 5, 'エチンのオーバーレイ出口（' + overlayOut.length + '）');
  // エタノール: 入口・出口の両方に実線の無い相手がいる
  const ethanol = relations('ethanol');
  assert.ok([...ethanol.in.keys()].some((p) => !edgeSet.has(p + '->ethanol')), '入口のオーバーレイ');
  assert.ok([...ethanol.out.keys()].some((p) => !edgeSet.has('ethanol->' + p)), '出口のオーバーレイ');
  // 双方向の関連（酢酸 ⇄ 酢酸エチル 等）が存在する
  const acetic = relations('acetic-acid');
  const both = [...acetic.in.keys()].filter((p) => acetic.out.has(p));
  assert.ok(both.length > 0, 'is-rel-both の対象が実在');
});

/* ==================================================================
 * 8. 特別図の構造式・改称・軽量化・UI 統一・カードサイズ
 * ================================================================== */

test('[classmap] 一般図は縦レイアウトを拡張し、一般構造式と分類名を重ねず描く', () => {
  assert.ok(JS.includes('CLASS_DISPLAY_SCALE_Y'), '縦倍率を持つ');
  assert.ok(JS.includes('CLASS_DISPLAY_NODE_H'), 'ノード高さを持つ');
  const fn = extractFn(JS, 'buildClassMap');
  assert.ok(fn.includes('classDisplayY('), 'Y 座標を一貫スケーリング');
  assert.ok(fn.includes('viewFrame'), 'フレーム高さもスケーリング');
  assert.ok(fn.includes('nestedStructureGroup(n.structure'), '一般構造式を埋め込む');
  assert.ok(fn.includes("'classmap__struct rp-classmap__struct rp-struct-svg'"), 'クラス名（3 テーマ用）');
  assert.ok(fn.includes('bn.y + vn.h - 9') || fn.includes('vn.y + vn.h - 9'), '分類名を下部に置く');
  assert.ok(fn.includes('classmap__node-label--lod'), 'LOD 用の中央ラベル');
  // 拡張後もノード同士・ラベルとノードが重ならない（Y ピッチ 130 × 1.62、高さ 90）
  const S = 1.62, H = 90;
  const ys = [...new Set(D.classMap.nodes.map((n) => n.y))].sort((a, b) => a - b);
  for (let i = 1; i < ys.length; i++) assert.ok((ys[i] - ys[i - 1]) * S >= H + 8, '行間 ' + ys[i]);
  const rows = ys.map((y) => ({ y: D.classMap.frame.y + (y - D.classMap.frame.y) * S, h: H }));
  for (const e of D.classMap.edges) {
    const ly = D.classMap.frame.y + (e.labelPos.y - D.classMap.frame.y) * S;
    for (const row of rows) {
      const inside = ly > row.y && ly < row.y + row.h;
      if (inside) {
        // ラベルの左端がノード領域より左にあること（横方向に重ならない）
        const left = e.labelPos.anchor === 'middle' ? e.labelPos.x - 80 : e.labelPos.x;
        assert.ok(left < 4470 - 20, e.id + ' のラベルが行 ' + row.y + ' のノードと重なる');
      }
    }
  }
});

test('[classmap] 一般図の構造式は芳香族図と共通の描画関数を使い、3 テーマで R ラベルも読める', () => {
  assert.ok(/function nestedStructureGroup/.test(JS), '汎用のネスト構造式');
  const fn = extractFn(JS, 'aromaticStructureGroup');
  assert.ok(fn.includes('nestedStructureGroup('), '芳香族図は共通関数を使う');
  for (const theme of ['', 'html[data-theme="pop"]', 'html[data-theme="forest"]']) {
    if (theme) assert.ok(CSS.includes(theme), theme);
  }
  assert.match(CSS, /\.aromap__struct \.rp-struct-atom, \.classmap__struct \.rp-struct-atom/, '原子文字は共通');
  assert.match(CSS, /\.aromap__struct \.rp-struct-bond, \.classmap__struct \.rp-struct-bond/, '結合線は共通');
  assert.match(CSS, /\.rp-struct-r, \.classmap__struct \.rp-struct-r|\.classmap__struct \.rp-struct-r/, 'R ラベル');
  assert.match(CSS, /\.classmap__struct \.rp-struct-bond--h/, '水素結合線');
});

test('[rename] 芳香族の反応経路(簡易版) にデータ・HTML・JS の表示文言を統一', () => {
  const AM = D.aromaticMap;
  assert.equal(AM.title, '芳香族の反応経路(簡易版)');
  assert.equal(AM.nodeCount, 17);
  assert.equal(AM.edgeCount, 20);
  assert.ok(HTML.includes('芳香族の反応経路(簡易版)'), 'HTML の文言');
  assert.ok(JS.includes("special = '芳香族の反応経路(簡易版)'"), '現在位置の文言');
  assert.ok(/\[\[.*aromap-jump.*芳香族の反応経路\(簡易版\)/.test(JS), '島バーチップの文言');
  assert.ok(JS.includes('captionBox(frame, ox, oy, md.title, md.note, 330)') ||
    /captionBox\(frame, ox, oy, md\.title, md\.note, 330\)/.test(JS), '見出し帯を 330 に広げる');
  assert.equal(JS.includes('芳香族化合物の反応経路'), false, '旧称を残さない');
});

test('[perf] CSS 変数の毎フレーム書込を廃止し、必要要素だけ・同値時に書かない', () => {
  assert.equal(/world\.style\.setProperty\('--focus-inv'/.test(JS), false, 'world に書かない');
  assert.ok(/focusLabelsEl\.style\.setProperty\('--focus-inv'/.test(JS), '#focus-labels にだけ書く');
  assert.ok(JS.includes('lastFocusInv'), '同値ガード');
  assert.ok(JS.includes('focusDirEls'), '方向バッジは参照リスト');
  assert.ok(/focusDirEls\.push\(/.test(JS), '生成時にリストへ追加');
  assert.equal(JS.includes("querySelectorAll('.node__dir')"), false, '都度の全走査をしない');
  assert.ok(JS.includes('badge.__uiInv === uiInv'), '同値時は書かない');
});

test('[perf] ホイールとアニメーションは rAF 集約し、LOD は停止・完了時に 1 回だけ確定', () => {
  const wheel = JS.slice(JS.indexOf("stage.addEventListener('wheel'"), JS.indexOf("stage.addEventListener('wheel'") + 1400);
  assert.ok(wheel.includes('requestAnimationFrame(flushWheel)'), 'rAF 集約');
  assert.ok(wheel.includes('scheduleZoomSettle()'), '停止デバウンス');
  assert.ok(extractFn(JS, 'flushWheel').includes('zoomBy(acc.factor, acc.cx, acc.cy, { gesture: true })'), 'ジェスチャー経路でズーム');
  const settle = extractFn(JS, 'scheduleZoomSettle');
  assert.ok(settle.includes('syncLodClass()'), '停止後に is-lod-min を確定');
  assert.ok(settle.includes('updateLOD()'), '停止後に LOD を確定');
  assert.ok(settle.includes('scheduleViewBadge(true)'), '停止後にバッジを確定');
  const anim = extractFn(JS, 'animateTo');
  assert.ok(anim.includes('writeTransform(true)'), 'アニメ中は transform のみ');
  assert.equal(/updateLOD\(/.test(anim), false, 'アニメ中の毎フレーム LOD をしない');
  assert.ok(anim.includes('applyTransform()'), '完了時に 1 回確定');
});

test('[perf] 構造式 SVG は破棄せず保持し、LOD は表示切替だけ', () => {
  const lod = extractFn(JS, 'updateLOD');
  assert.equal(/innerHTML = ''/.test(lod), false, 'SVG を破棄しない');
  assert.ok(lod.includes('svgMounted'), '保持フラグ');
  assert.ok(lod.includes("classList.add('is-empty')"), '表示切替のみ');
  assert.ok(lod.includes('is-offscreen'), '画面外の特別図をスキップ');
});

test('[perf] stage 矩形キャッシュ・will-change 常時付与・contain の安全な指定', () => {
  assert.ok(/function measureStageRect/.test(JS) && /function cachedStageRect/.test(JS), '矩形キャッシュ');
  for (const fnName of ['clampCoords', 'updateLOD', 'zoomBy', 'updateViewBadge']) {
    assert.ok(extractFn(JS, fnName).includes('cachedStageRect'), fnName + ' はキャッシュを使う');
  }
  assert.ok(JS.includes("world.classList.add('is-moving')"), '移動中の軽量モード');
  assert.ok(JS.includes("world.classList.remove('is-moving')"));
  // レイヤー昇格・降格スパイクを防ぐため will-change は常時付与する
  assert.match(CSS, /\.world\s*\{[^}]*will-change:\s*transform/, '.world は常時 will-change');
  assert.match(CSS, /\.node__fig\s*\{[^}]*contain:\s*layout paint/, '.node__fig は layout paint');
  assert.match(CSS, /\.island\s*\{[^}]*contain:\s*layout paint/, '.island は layout paint');
  const nodeRule = (CSS.match(/\.node\s*\{[^}]*contain:[^}]*\}/) || [''])[0];
  assert.ok(nodeRule.includes('contain: layout style'), '.node は layout style');
  assert.equal(nodeRule.includes('paint'), false, '.node に paint を付けない');
});

test('[perf] 一覧は初回 openAbout まで遅延し、バッジは 100ms 間引き・live は確定時のみ', () => {
  const init = extractFn(JS, 'init');
  assert.equal(/buildLists\(\);/.test(init), false, '起動時に buildLists しない');
  assert.ok(/function ensureLists/.test(JS), 'ensureLists');
  const about = extractFn(JS, 'openAbout');
  assert.ok(about.includes('ensureLists()'), '初回 openAbout で生成');
  assert.match(JS, /VIEW_BADGE_MS\s*=\s*100/, '100ms 間引き');
  const badge = extractFn(JS, 'scheduleViewBadge');
  assert.ok(badge.includes('setTimeout'), 'requestAnimationFrame ではなく間引き');
  assert.ok(extractFn(JS, 'updatePositionInfo').includes('if (live && positionLive'), 'live は確定時のみ');
});

test('[ui] 特別図も選択時に強調・トーンダウンし、LOD で構造式を隠す', () => {
  assert.ok(/specialSvg\.querySelectorAll\('\.classmap, \.aromap'\)/.test(JS), '図ごとに has-focus');
  assert.ok(JS.includes("layer.classList.add('has-focus')"), '選択で has-focus');
  assert.ok(JS.includes("classList.add('is-selected')"), '選択ノード');
  assert.ok(JS.includes("classList.add('is-rel-in')") && JS.includes("classList.add('is-rel-out')"), '原料・生成物');
  assert.ok(JS.includes("classList.add('is-rel-both')"), '両方向');
  assert.match(CSS, /\.classmap\.has-focus \.classmap__node-group:not\(\.is-selected\)[\s\S]*?opacity:\s*0\.22/, 'トーンダウン');
  assert.match(CSS, /\.aromap\.has-focus \.aromap__node-group:not\(\.is-selected\)[\s\S]*?opacity:\s*0\.22/, '芳香族もトーンダウン');
  assert.match(CSS, /\.classmap__node-group\.is-rel-in \.classmap__node-box[\s\S]*?#1f7ab8/, '原料は青');
  assert.match(CSS, /\.classmap__node-group\.is-rel-out \.classmap__node-box[\s\S]*?#d96b27/, '生成物はオレンジ');
  assert.match(CSS, /\.classmap__node-group\.is-rel-both \.classmap__node-box[\s\S]*?#2a9d8f/, '両方向は緑');
  assert.match(CSS, /\.classmap__node-group:hover \.classmap__node-box, \.aromap__node-group:hover \.aromap__node-box/, 'ホバー統一');
  assert.match(CSS, /\.classmap__node-group\.is-arrived \.classmap__node-box/, '到着パルス');
  assert.match(CSS, /\.world\.is-lod-min \.classmap__struct,[\s\S]*?\.world\.is-lod-min \.aromap__struct\s*\{[^}]*display:\s*none/, 'LOD で構造式を隠す');
  assert.match(CSS, /\.world\.is-lod-min \.classmap__node-label--lod[\s\S]*?font-size:\s*15px/, 'LOD で分類名を拡大');
});

test('[ui] 島バーの特別図チップも現在位置に同期する', () => {
  const sync = extractFn(JS, 'syncIslandActive');
  assert.ok(sync.includes('classmap-jump') && sync.includes('aromap-jump'), '特別図チップ');
  assert.ok(sync.includes("b.classList.toggle('is-active', want)"), 'is-active を同期');
  assert.ok(sync.includes("b.setAttribute('aria-pressed', want ? 'true' : 'false')"), 'aria-pressed を同期');
  assert.ok(JS.includes('syncIslandActive(found ? found.id : null, specialKind)'), '現在位置から判定');
});

test('[card] 構造式は自然幅を上限に中央寄せし、PC 156px / モバイル 100px・展開 156px に統一', () => {
  assert.ok(JS.includes("'--rp-struct-natural:'"), 'viewBox 由来の自然幅');
  const fig = extractFn(JS, 'structureFigure');
  assert.ok(fig.includes("'--rp-struct-natural:'"), 'カード埋め込み時に付与');
  assert.match(CSS, /\.card \.rp-struct:not\(\.rp-eq-fig\) \.rp-struct__canvas\s*\{[^}]*display:\s*flex[^}]*justify-content:\s*center[^}]*align-items:\s*center/, '中央寄せ');
  const cardSvg = (CSS.match(/\.card \.rp-struct:not\(\.rp-eq-fig\) \.rp-struct__canvas \.oc-svg,\n\.card \.rp-struct:not\(\.rp-eq-fig\) \.rp-struct__canvas \.rp-struct-svg:not\(\.rp-eq-svg\) \{[^}]*\}/) || [''])[0];
  assert.ok(cardSvg, 'PC は 156px');
  assert.ok(cardSvg.includes('width: auto') && cardSvg.includes('max-width: min(100%, var(--rp-struct-natural, 100%))'), '自然幅');
  assert.ok(cardSvg.includes('max-height: 156px'), 'PC の上限 156px');
  assert.match(CSS, /\.card \.rp-struct--wide:not\(\.rp-eq-fig\) \.rp-struct__canvas \.rp-struct-svg:not\(\.rp-eq-svg\),[\s\S]*?max-height:\s*156px/, 'wide も同じ上限');
  assert.match(CSS, /@media \(max-width: 760px\)[\s\S]*?max-height:\s*100px/, 'モバイル通常 100px');
});

test('[card] 反応式カード（.rp-eq-fig / .rp-eq-svg）は単体構造式の縮小対象外', () => {
  // 単体構造式の縮小セレクタは :not(.rp-eq-fig) / :not(.rp-eq-svg) で厳密に除外する
  const shrinkSelectors = CSS.match(/[^{}]*max-height:\s*(?:100px|156px)[^{}]*\{/g) || [];
  for (const block of shrinkSelectors) {
    if (/\.rp-struct__canvas|rp-struct-svg|\.oc-svg/.test(block)) {
      assert.ok(block.includes(':not(.rp-eq-fig)'), 'e.q. 除外: ' + block.trim().slice(0, 80));
    }
  }
  // 反応式は横幅いっぱい・縦は自然サイズを明示的に復元する
  assert.match(CSS, /\.card \.rp-eq-fig \.rp-struct__canvas\s*\{[^}]*display:\s*block[^}]*overflow:\s*hidden/, 'eq canvas は block');
  const eqRule = (CSS.match(/\.card \.rp-eq-fig \.rp-struct__canvas svg,\n\.card \.rp-eq-fig \.rp-struct__canvas \.rp-eq-svg \{[^}]*\}/) || [''])[0];
  assert.ok(eqRule, '反応式 SVG の保護ルール');
  for (const decl of ['width: 100%', 'max-width: 100%', 'height: auto', 'max-height: none', 'overflow: visible']) {
    assert.ok(eqRule.includes(decl), decl);
  }
  // 反応式の SVG は .rp-eq-svg クラスを持ち、単体構造式とは別扱いになる
  assert.ok(JS.includes('renderEquation'), '反応式 SVG の生成');
});



test('[ui] メイン 6 島と特別図の選択は相互排他で、#routebar が残留しない', () => {
  const special = extractFn(JS, 'selectSpecial');
  assert.ok(special.includes('clearFocusNetwork()'), '特別図選択でメインのフォーカスをクリア');
  assert.ok(special.includes('clearHighlight()'), 'メインの強調をクリア');
  assert.ok(special.includes('state.showingAllRoutes = false'), '全経路表示の状態を戻す');
  for (const fnName of ['selectNode', 'selectEdge', 'selectChip', 'selectReactionById']) {
    assert.ok(extractFn(JS, fnName).includes('clearSpecialSelection()'), fnName + ' で特別図の強調をクリア');
  }
  const clear = extractFn(JS, 'clearSpecialFocus');
  assert.ok(clear.includes("layer.classList.remove('has-focus')"), 'has-focus を外す');
  assert.ok(/clearSpecialSelection\(\)/.test(JS), 'clearSpecialSelection は clearSpecialFocus を呼ぶ');
  assert.ok(extractFn(JS, 'syncRoutebar').includes("state.selectedKind === 'compound'"), 'routebar は compound 選択時だけ表示');
});

test('[css] 島バーの特別図チップは通常時は白基調、アクティブ時だけ強調', () => {
  const normal = (CSS.match(/\.islandchip--special\s*\{[^}]*\}/) || [''])[0];
  assert.ok(normal.includes('background: var(--surf)'), '通常時は surface');
  assert.ok(normal.includes('color: var(--ink)'), '通常時は通常文字色');
  assert.match(CSS, /\.islandchip--special::before\s*\{[^}]*background:\s*var\(--accent\)/, '特別図のドット');
  const active = (CSS.match(/\.islandchip--special\.is-active\s*\{[^}]*\}/) || [''])[0];
  assert.ok(active.includes('background: var(--accent)'), 'アクティブ時はアクセント背景');
  assert.ok(active.includes('color: #fff'), 'アクティブ時は白文字');
  assert.match(CSS, /\.islandchip--special\.is-active::before\s*\{[^}]*background:\s*#fff/, 'アクティブ時のドット');
  assert.equal(/\.islandchip--special\s*\{[^}]*background:\s*var\(--accent-soft\)/.test(CSS), false, '通常時に青背景を当てない');
});

test('[hover] 経路線・ラベル・両端ノードの双方向ホバーと当たり判定', () => {
  assert.match(CSS, /\.wire__hit\s*\{[^}]*stroke-width:\s*18[^}]*vector-effect:\s*non-scaling-stroke/, '線は画面 18px で当たる');
  assert.match(CSS, /\.focus-route__hit\s*\{[^}]*stroke-width:\s*20[^}]*vector-effect:\s*non-scaling-stroke/, 'カーブ線は 20px');
  assert.equal(/id="wires"[^>]*aria-hidden="true"/.test(HTML), false, '#wires に aria-hidden を付けない');
  assert.equal(/id="labels"[^>]*aria-hidden="true"/.test(HTML), false, '#labels に aria-hidden を付けない');
  // ホバー専用マーカー
  assert.ok(JS.includes("hoverMarker.setAttribute('id', 'arr-hover')"), '#arr-hover マーカー');
  assert.ok(JS.includes("'url(#arr-hover)'"), 'ホバー時にマーカーを差し替え');
  // 双方向ホバー
  for (const fnName of ['setWireHover', 'setFocusHover', 'setPillHover', 'clearAllHover']) {
    assert.ok(new RegExp('function ' + fnName).test(JS), fnName);
  }
  assert.ok(JS.includes("g.addEventListener('pointerenter', function (ev) { if (ev.pointerType === 'touch') return; setWireHover(e, true); })"), '線のホバー開始');
  assert.ok(JS.includes("lab.addEventListener('pointerenter', function (ev) { if (ev.pointerType === 'touch') return; setWireHover(e, true); })"), 'ラベルのホバー開始');
  assert.ok(JS.includes("setFocusHover(g, true)") && JS.includes("setPillHover(pill, true)"), 'カーブ線とピルの連動');
  assert.ok(JS.includes("classList.toggle('is-edge-hover', on)"), '両端ノードの連動');
  assert.ok(JS.includes("classList.toggle('is-hover', on)"), '.is-hover の付与');
  assert.ok(JS.includes("g.addEventListener('pointerleave'"), 'ホバー解除');
  const gesture = extractFn(JS, 'applyTransform');
  assert.ok(gesture.includes('clearAllHover()'), 'ズーム・パン開始でホバー解除');
  // クリックで反応カードを開く
  assert.ok(JS.includes('selectEdge(e)'), '線クリックで selectEdge');
  assert.ok(JS.includes('selectReactionById(rids[0], partnerId)'), 'カーブ線で反応詳細');
  assert.match(CSS, /\.wire\.is-hover \.wire__line\s*\{[^}]*stroke:\s*var\(--accent\)/, 'ホバーでアクセント色');
  assert.match(CSS, /\.elabel\.is-hover\s*\{/, 'ラベルのホバー');
  assert.match(CSS, /\.node\.is-edge-hover\s*\{/, 'ノードの連動ハイライト');
  assert.match(CSS, /\.focus-pill\.is-hover\s*\{/, 'ピルのホバー');
});

test('[layer] 透過レイヤーが経路線のホバー・クリックを塞がず、移動中は HitTest を止める', () => {
  // コンテナ層はすべて pointer-events: none
  for (const sel of ['.layer', '.layer--islands', '.layer--wires', '.layer--focus-routes', '.layer--nodes', '.layer--chips', '.layer--labels', '.layer--focus-labels']) {
    const re = new RegExp(sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*\\{[^}]*pointer-events:\\s*none');
    assert.ok(re.test(CSS), sel + ' は透過する');
  }
  // 操作を受ける子要素だけが auto / stroke
  assert.match(CSS, /\.node\s*\{[^}]*pointer-events:\s*auto/, '.node は操作可能');
  assert.match(CSS, /\.chip\s*\{[^}]*pointer-events:\s*auto/, '.chip は操作可能');
  assert.match(CSS, /\.elabel\s*\{[^}]*pointer-events:\s*auto/, '.elabel は操作可能');
  assert.match(CSS, /\.focus-pill\s*\{[^}]*pointer-events:\s*auto/, '.focus-pill は操作可能');
  assert.match(CSS, /\.wire__hit\s*\{[^}]*pointer-events:\s*stroke/, '線は stroke で受ける');
  assert.match(CSS, /\.focus-route__hit\s*\{[^}]*pointer-events:\s*stroke/, 'カーブ線は stroke で受ける');
  // 移動中は子要素も含めて HitTest を止める（auto の再 enabling を打ち消す）
  const moving = CSS.slice(CSS.indexOf('.world.is-moving .node,'), CSS.indexOf('.world.is-moving .focus-route__hit'));
  for (const sel of ['.node', '.chip', '.elabel', '.focus-pill', '.wire__hit', '.focus-route__hit']) {
    assert.ok(CSS.includes('.world.is-moving ' + sel), '移動中 ' + sel + ' を無効化');
  }
  assert.ok(moving.length > 0);
  // 空クリックの選択解除・ドラッグパンは stage 側で受ける（レイヤー透過で target が stage に届く）
  assert.ok(JS.includes("stage.addEventListener('click'"), 'stage の空クリック処理');
  assert.ok(JS.includes("stage.addEventListener('pointerdown'"), 'stage のパン開始');
});

test('[perf] マップ構造式は高解像度ビットマップ（.oc-img）キャッシュで描画する', () => {
  assert.ok(JS.includes("img.className = 'oc-img'"), '.oc-img への差し替え');
  assert.ok(JS.includes('new Blob(') && JS.includes('createObjectURL'), '自己完結 SVG の Blob');
  assert.ok(JS.includes("toDataURL('image/png')"), 'PNG 化');
  assert.ok(JS.includes('getContext(\'2d\')') || JS.includes('getContext("2d")'), 'オフスクリーン Canvas');
  assert.ok(JS.includes('OC_BITMAP_MAX') && JS.includes('OC_BITMAP_SCALE'), '高解像度スケール');
  assert.ok(JS.includes('OC_BITMAP_SCALE = 2.5') && JS.includes('OC_BITMAP_MAX = 440'), '2.5 倍・最大 440px');
  assert.ok(JS.includes('bitmapTheme()') && JS.includes("getAttribute('data-theme')"), 'テーマをキャッシュキーに含む');
  assert.ok(JS.includes('--svg-ink') && JS.includes('--svg-muted') && JS.includes('--nd-bg'), 'テーマ実色を取得');
  assert.ok(JS.includes('MutationObserver'), 'テーマ切替を監視');
  assert.ok(JS.includes('invalidateNodeBitmaps'), 'テーマ切替で再生成');
  assert.ok(JS.includes('revokeObjectURL'), 'Blob URL を解放');
  assert.ok(JS.includes('requestIdleCallback'), 'アイドル時プリレンダ');
  assert.ok(JS.includes('prefetchNodeBitmaps'), '分散プリレンダ');
  assert.ok(JS.includes('ocBitmapCache[bitmapKey(n.id)]'), 'LOD はビットマップを優先');
  assert.match(CSS, /\.node__fig \.oc-img\s*\{[^}]*object-fit:\s*contain/, 'oc-img の CSS');
  assert.match(CSS, /\.node__fig \.oc-img\s*\{[^}]*pointer-events:\s*none/, 'oc-img は HitTest 対象外');
});

test('[perf] .world.is-moving は重いペイントと HitTest を停止する', () => {
  const block = CSS.slice(CSS.indexOf('.world.is-moving'), CSS.indexOf('.world.is-moving') + 2200);
  assert.ok(block.includes('box-shadow: none'), 'ノード等の影を停止');
  assert.ok(block.includes('transition: none'), 'トランジションを停止');
  assert.ok(block.includes('filter: none'), 'フィルターを停止');
  assert.ok(block.includes('stroke: none') && block.includes('paint-order: normal'), '構造式の縁取りを停止');
  for (const id of ['#wires', '#nodes', '#labels', '#focus-routes', '#chips', '#special-maps']) {
    assert.ok(block.includes(id), id + ' の HitTest 停止');
  }
  assert.match(block, /pointer-events:\s*none/, '移動中はポインターを無効化');
  assert.ok(JS.includes("world.classList.add('is-moving')") && JS.includes("world.classList.remove('is-moving')"));
});

test('[perf] clearAllHover はホバー無しで早期リターンし、全エッジ走査・無条件 marker-end 書換をしない', () => {
  const fn = extractFn(JS, 'clearAllHover');
  assert.ok(fn.includes('if (!hoveredEdgeId && !hoveredFocusKey) return;'), 'ホバー無しは即リターン');
  assert.equal(/MAP\.edges\.forEach/.test(fn), false, '全エッジを走査しない');
  assert.equal(/Object\.keys\(nodeEls\)/.test(fn), false, '全ノードを走査しない');
  assert.ok(JS.includes('var hoveredEdgeId = null;') && JS.includes('var hoveredFocusKey = null;'), 'ホバー状態を追跡する');
  const wire = extractFn(JS, 'setWireHover');
  assert.ok(wire.includes("line.getAttribute('marker-end') !== nextMarker"), 'marker-end は同値ガード付き');
  assert.ok(wire.includes('hoveredEdgeId = on ? e.id'), 'ホバー開始・解除で追跡を更新する');
  // ピンチ中の pointermove はキャッシュ矩形を使い、毎フレームの同期レイアウトを起こさない
  const move = JS.slice(JS.indexOf("window.addEventListener('pointermove'"), JS.indexOf('function endPointer'));
  assert.ok(move.includes('getStageRect()'), 'pointermove は getStageRect を使う');
  assert.equal(/stage\.getBoundingClientRect\(\)/.test(move), false, 'pointermove 内に getBoundingClientRect は無い');
  assert.ok(extractFn(JS, 'getStageRect').includes('cachedStageRect'), 'getStageRect はキャッシュ矩形を返す');
  assert.ok(extractFn(JS, 'pinchStart').includes('getStageRect()'), 'pinchStart もキャッシュ矩形を使う');
});

test('[perf] settle 競合の解消・is-lod-min ヒステリシス・特別図マージン・resize デバウンス・丸め', () => {
  assert.ok(extractFn(JS, 'cancelZoomSettle').includes('clearTimeout(zoomSettleTimer)'), 'settle キャンセル本体');
  assert.ok(extractFn(JS, 'applyTransform').includes('cancelZoomSettle()'), 'applyTransform gesture でキャンセル');
  const down = JS.slice(JS.indexOf("stage.addEventListener('pointerdown'"), JS.indexOf("window.addEventListener('pointermove'"));
  assert.ok(down.includes('cancelZoomSettle()'), '新規操作開始（pointerdown）でキャンセル');
  assert.ok(extractFn(JS, 'animateTo').includes('cancelZoomSettle()'), 'アニメーション開始でキャンセル');

  const lod = extractFn(JS, 'syncLodClass');
  assert.ok(lod.includes('state.k < 0.32'), '縮小時は 0.32 で is-lod-min ON');
  assert.ok(lod.includes('state.k > 0.36'), '拡大時は 0.36 で is-lod-min OFF');
  assert.ok(lod.includes('state.k < LOD_SCALE'), '初期起動時は 0.34 基準');

  const upd = extractFn(JS, 'updateLOD');
  assert.ok(upd.includes('Math.max(VIEW_MARGIN, Math.round(240 / Math.max(state.k, MIN_K)))'), '特別図マージンは画面基準');
  assert.ok(upd.includes('specialOffscreen === false'), '表示中はさらに余裕を持たせるヒステリシス');

  const resize = JS.slice(JS.indexOf("window.addEventListener('resize'"), JS.indexOf("window.addEventListener('resize'") + 700);
  assert.ok(resize.includes('clearTimeout(resizeTimer)'), 'resize はデバウンスする');
  assert.ok(resize.includes('}, 100);'), 'デバウンスは 100ms');
  assert.ok(resize.includes('requestAnimationFrame'), 'resize は rAF 集約する');

  const write = extractFn(JS, 'writeTransform');
  assert.ok(write.includes('Math.round(state.tx)') && write.includes('Math.round(state.ty)'), 'tx / ty を整数丸めする');
  assert.ok(write.includes("!world.classList.contains('has-focus')"), 'フォーカス無し時は変数書込をスキップ');
  assert.ok(write.indexOf("contains('has-focus')") < write.indexOf("setProperty('--focus-inv'"), 'ガード後にだけ --focus-inv を書く');
  assert.ok(write.indexOf("contains('has-focus')") < write.indexOf("setProperty('--focus-ui-inv'"), 'ガード後にだけ --focus-ui-inv を書く');
});

test('[css] モバイルの will-change 除外と .world.is-moving:not(.is-lod-min) の限定', () => {
  assert.match(CSS, /@media \(max-width: 760px\), \(pointer: coarse\) \{\s*\.world \{[^}]*will-change:\s*auto/, 'モバイルでは will-change: auto');
  assert.match(CSS, /\.world \{[^}]*will-change:\s*transform/, 'PC 基準の will-change: transform は維持');
  assert.ok(CSS.includes('.world.is-moving:not(.is-lod-min) .node'), '影・トランジション停止は is-lod-min 時は限定');
  assert.ok(CSS.includes('.world.is-moving:not(.is-lod-min) .focus-route'), 'フィルタ停止は is-lod-min 時は限定');
  assert.ok(CSS.includes('.world.is-moving:not(.is-lod-min) .classmap__struct .rp-struct-atom'), '縁取り停止は is-lod-min 時は限定');
  // 移動中の pointer-events 無効化は is-lod-min でも維持する（HitTest 防止）
  assert.match(CSS, /\.world\.is-moving \.node,[\s\S]*?pointer-events:\s*none/, 'is-lod-min でも HitTest を止める');
  assert.equal(/\.world\.is-moving:not\(\.is-lod-min\)[^{}]*pointer-events/.test(CSS), false, 'pointer-events 側に :not(.is-lod-min) を付けない');
});

test('[perf] ビットマップ差し替えは decode() / replaceChildren で無閃光化し、is-lod-min 中は DOM を触らない', () => {
  const fn = extractFn(JS, 'applyNodeBitmap');
  assert.ok(fn.includes('img.decode().then'), 'decode() 完了後に差し替える');
  assert.ok(fn.includes('ref.fig.replaceChildren(img)'), 'replaceChildren でアトミックに差し替える');
  assert.equal(/ref\.fig\.innerHTML/.test(fn), false, '先に空にする innerHTML 差し替えはしない');
  assert.ok(/img\.onload = swap/.test(fn) && /img\.complete/.test(fn), '非対応環境は onload / complete で差し替える');
  assert.ok(fn.includes("world.classList.contains('is-lod-min')"), 'is-lod-min 中は DOM 差し替えを抑止する');
  assert.ok(extractFn(JS, 'applyBitmapsFor').includes("!world.classList.contains('is-lod-min')"), 'applyBitmapsFor でも is-lod-min 中は抑止する');
});

test('[perf] タッチ時の疑似ホバー閃光を抑止し、is-moving 付与に重複ガードがある', () => {
  // .wire / .elabel / .focus-route-group / .focus-pill の enter・leave 全 8 ハンドラでタッチを即リターンする
  assert.equal((JS.match(/if \(ev\.pointerType === 'touch'\) return;/g) || []).length, 8, 'タッチガードは enter / leave の全 8 ハンドラにある');
  for (const needle of [
    "g.addEventListener('pointerenter', function (ev) { if (ev.pointerType === 'touch') return; setWireHover(e, true); })",
    "g.addEventListener('pointerleave', function (ev) { if (ev.pointerType === 'touch') return; setWireHover(e, false); })",
    "lab.addEventListener('pointerenter', function (ev) { if (ev.pointerType === 'touch') return; setWireHover(e, true); })",
    "lab.addEventListener('pointerleave', function (ev) { if (ev.pointerType === 'touch') return; setWireHover(e, false); })",
    "g.addEventListener('pointerenter', function (ev) { if (ev.pointerType === 'touch') return; setFocusHover(g, true); })",
    "g.addEventListener('pointerleave', function (ev) { if (ev.pointerType === 'touch') return; setFocusHover(g, false); })",
    "pill.addEventListener('pointerenter', function (ev) { if (ev.pointerType === 'touch') return; setPillHover(pill, true); })",
    "pill.addEventListener('pointerleave', function (ev) { if (ev.pointerType === 'touch') return; setPillHover(pill, false); })"
  ]) {
    assert.ok(JS.includes(needle), needle);
  }
  // マウス・ペンのホバー連動はそのまま維持される（touch 以外は即リターンしない）
  assert.ok(JS.includes('setWireHover(e, true)') && JS.includes('setFocusHover(g, true)') && JS.includes('setPillHover(pill, true)'), 'マウス・ペンのホバーは維持');

  // applyTransform gesture では is-moving を重複付与しない（パン・ピンチ中の class Mutation を防ぐ）
  const apply = extractFn(JS, 'applyTransform');
  assert.ok(apply.includes("if (!world.classList.contains('is-moving')) world.classList.add('is-moving');"), 'is-moving 付与に重複ガードがある');
  const gesture = apply.slice(apply.indexOf('opts.gesture'), apply.indexOf('return;'));
  assert.equal((gesture.match(/world\.classList\.add\('is-moving'\)/g) || []).length, 1, 'gesture 中の無条件 add は残っていない');
});

test('[sync] design-lab ミラーは本番と同一（builderHref の基点のみ差）', () => {
  const LAB = path.join(ROOT, 'design-lab', 'app11-2d-v2');
  const labJs = fs.readFileSync(path.join(LAB, 'app.js'), 'utf8');
  const labCss = fs.readFileSync(path.join(LAB, 'app.css'), 'utf8');
  const labHtml = fs.readFileSync(path.join(LAB, 'index.html'), 'utf8');
  const expectedJs = JS.replace("return '../../app10/index.html'",
    "return '../../site/app10/index.html'");
  assert.equal(labJs, expectedJs, 'app.js は基点以外一致');
  assert.equal(labCss, CSS, 'app.css は完全一致');
  for (const id of ['focus-routes', 'focus-labels']) {
    assert.ok(labHtml.includes('id="' + id + '"'), 'design-lab の ' + id);
  }
});


