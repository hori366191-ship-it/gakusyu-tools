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
  assert.ok(/href="\.\.\/"/.test(two), '2d から従来の地図へ戻る');
  assert.equal(resolveUrl('site/app11/2d/index.html', '../'), 'site/app11');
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
