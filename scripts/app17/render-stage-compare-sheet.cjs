#!/usr/bin/env node
'use strict';

/**
 * app17 v2 4枚並置チェックシート生成（Stage 0 原形絵 / Stage 1 直後の古文字 / 後段階 / 現代漢字）
 *
 * - 1字につき 4コマ（①原形絵 Stage 0 / ②直後の古文字 Stage 1 / ③後段階［次時代あれば次時代、無ければ「後段階なし」］ / ④現代漢字）を
 *   200×200 のガイド枠 + 実インク BBox 点線枠（青＝原形絵 / 赤＝Stage 1）+ ランクバッジ + 主要数値付きで並べる
 *   スタンドアロン HTML を出力する。
 * - VM 読み込み・実描画・計測ロジックは審査スクリプト `audit-origin-stage1.cjs` のものを共有する。
 *
 * 使い方:
 *   node scripts/app17/render-stage-compare-sheet.cjs --chars 復,年,気,値 --out sheet.html
 *   node scripts/app17/render-stage-compare-sheet.cjs --grade 1 --rank S,A --limit 30 --out sheet.html
 *   node scripts/app17/render-stage-compare-sheet.cjs --rank A --out -   （--out - で標準出力）
 */
const fs = require('fs');
const path = require('path');
const audit = require('./audit-origin-stage1.cjs');

function parseArgs(argv) {
  const args = { chars: null, grade: null, rank: null, limit: null, out: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--chars') {
      const v = argv[++i] || '';
      args.chars = v.split(/[\s,、]+/).map((s) => s.trim()).filter(Boolean);
    } else if (a === '--grade') {
      const v = parseInt(argv[++i], 10);
      if (Number.isFinite(v)) args.grade = v;
    } else if (a === '--rank') {
      const v = argv[++i] || '';
      args.rank = v.split(/[\s,]+/).map((s) => s.trim().toUpperCase()).filter(Boolean);
    } else if (a === '--limit') {
      const v = parseInt(argv[++i], 10);
      if (Number.isFinite(v)) args.limit = v;
    } else if (a === '--out') {
      args.out = argv[++i] || null;
    }
  }
  return args;
}

const RANK_ORDER = { S: 0, A: 1, OK: 2 };
const GRADE_LABELS = { 1: '小1', 2: '小2', 3: '小3', 4: '小4', 5: '小5', 6: '小6' };

function t2(v) { return (typeof v === 'number' && Number.isFinite(v)) ? (Math.round(v * 100) / 100) : 0; }
function f2(v) { return (typeof v === 'number' && Number.isFinite(v)) ? v.toFixed(2) : '-'; }
function f3(v) { return (typeof v === 'number' && Number.isFinite(v)) ? v.toFixed(3) : '-'; }
function escAttr(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function escText(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

function isIdentityMatrix(m) {
  if (!m) return true;
  return m[0] === 1 && m[1] === 0 && m[2] === 0 && m[3] === 1 && m[4] === 0 && m[5] === 0;
}

// placement を nested <svg> として直列化（matrix は <g transform> で包む）
function placementsToSvg(placements) {
  if (!placements || !placements.length) return '';
  return placements.map((pl) => {
    const attrs = 'x="' + t2(pl.x) + '" y="' + t2(pl.y) + '" width="' + t2(pl.w) + '" height="' + t2(pl.h) +
      '" viewBox="' + escAttr(pl.viewBox) + '" preserveAspectRatio="' + escAttr(pl.par) + '" overflow="hidden"';
    const inner = '<svg ' + attrs + '>' + (pl.markup || '') + '</svg>';
    if (isIdentityMatrix(pl.matrix)) return inner;
    const m = pl.matrix.map((v) => (Math.round(v * 10000) / 10000));
    return '<g transform="matrix(' + m.join(' ') + ')">' + inner + '</g>';
  }).join('\n');
}

// 現代漢字（KanjiVG s2: 0..100 → scale(2) で 200 空間）— engine.buildModernCell と同じ描き方
function modernSvg(v1Item) {
  if (!v1Item || !Array.isArray(v1Item.strokes)) return '';
  const paths = [];
  for (const st of v1Item.strokes) {
    if (!st || !Array.isArray(st.s2) || !st.s2.length) continue;
    let d = 'M ' + t2(st.s2[0][0]) + ' ' + t2(st.s2[0][1]);
    for (let i = 1; i < st.s2.length; i++) d += ' L ' + t2(st.s2[i][0]) + ' ' + t2(st.s2[i][1]);
    paths.push('<path d="' + d + '" fill="none" stroke="#3a332c" stroke-width="5.2" stroke-linecap="round" stroke-linejoin="round"/>');
  }
  if (!paths.length) return '';
  return '<g transform="scale(2)">' + paths.join('') + '</g>';
}

function erasOf(g) {
  if (g && Array.isArray(g.eras) && g.eras.length) return g.eras.slice();
  if (g && typeof g.markup === 'string' && g.markup.trim()) return [g];
  return [];
}

function glyphViewBoxOf(g, eras) {
  return (g && g.viewBox) || (eras[0] && eras[0].viewBox) || '0 0 300 300';
}

function boxRect(box, cls) {
  if (!box) return '';
  return '<rect class="' + cls + '" x="' + t2(box.x) + '" y="' + t2(box.y) + '" width="' + t2(box.w) + '" height="' + t2(box.h) + '"/>';
}

function panelSvg(content, s0Box, s1Box) {
  return [
    '<svg class="panel__svg" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">',
    '<rect class="frame" x="0" y="0" width="200" height="200"/>',
    '<line class="guide" x1="100" y1="0" x2="100" y2="200"/>',
    '<line class="guide" x1="0" y1="100" x2="200" y2="100"/>',
    content || '',
    boxRect(s0Box, 'box box--s0'),
    boxRect(s1Box, 'box box--s1'),
    '</svg>'
  ].join('');
}

function buildCard(app, rec) {
  const char = rec.char;
  const m = rec.metrics;
  const entry = app.engine.getV2Entry(char);
  const g = app.glyphs[char] || null;
  const eras = erasOf(g);
  const vb = glyphViewBoxOf(g, eras);

  const stage0 = audit.getStage0Placements(app, entry);
  const stage1 = audit.eraPlacements(app, char, eras[0], 0, vb);
  const later = (eras.length >= 2 && eras[1]) ? audit.eraPlacements(app, char, eras[1], 1, vb) : null;
  const v1Item = app.v1ByChar[char] || null;

  const s0Box = m.stage0BBox;
  const s1Box = m.stage1BBox;

  const p0 = panelSvg(placementsToSvg(stage0), s0Box, null);
  const p1 = panelSvg(placementsToSvg(stage1), s0Box, s1Box);
  const p2 = later
    ? panelSvg(placementsToSvg(later), s0Box, s1Box)
    : '<div class="panel__none">後段階なし</div>';
  const p3 = panelSvg(modernSvg(v1Item), s0Box, s1Box);

  const laterLabel = later && eras[1]
    ? ('③ 後段階（' + escText(eras[1].scriptLabel || '次時代') + '）')
    : '③ 後段階（次時代なし）';

  const reasons = rec.reasons && rec.reasons.length ? rec.reasons.join(' / ') : 'なし';
  const kindLabel = rec.stage1Kind === 'composite' ? '部品古文字' : '単一古文字';

  const info = [
    '<div class="metrics">',
    '<span><b>IoU</b> ' + f2(m.bboxIoU) + '</span>',
    '<span><b>laterBias</b> ' + (m.laterBias >= 0 ? '+' : '') + f3(m.laterBias) + '</span>',
    '<span><b>sim1</b> ' + f3(m.silSimStage1) + '</span>',
    '<span><b>simLater</b> ' + f3(m.silSimLater) + '</span>',
    '<span><b>oob</b> ' + f2(m.outOfBounds0) + '</span>',
    '<span><b>centerDist</b> ' + f2(m.centerDist) + '</span>',
    '<span><b>widthRatio</b> ' + f3(m.widthRatio) + '</span>',
    '<span><b>aspectDiff</b> ' + f3(m.aspectRatioDiff) + '</span>',
    '</div>',
    '<div class="reasons"><b>reasons</b>: ' + escText(reasons) + '</div>'
  ].join('');

  return [
    '<section class="card card--' + rec.rank + '">',
    '<header class="card__head">',
    '<span class="card__char">' + char + '</span>',
    '<span class="card__meta">' + (GRADE_LABELS[rec.grade] || ('小' + rec.grade)) + ' / ' + kindLabel + ' / ' + escText(rec.stage1ScriptLabel || '') + '</span>',
    '<span class="badge badge--' + rec.rank + '">' + rec.rank + '</span>',
    '</header>',
    '<div class="panels">',
    '<figure class="panel"><figcaption>① 原形絵（Stage 0）</figcaption>' + p0 + '</figure>',
    '<figure class="panel"><figcaption>② 直後の古文字（Stage 1）</figcaption>' + p1 + '</figure>',
    '<figure class="panel"><figcaption>' + laterLabel + '</figcaption>' + p2 + '</figure>',
    '<figure class="panel"><figcaption>④ 現代漢字</figcaption>' + p3 + '</figure>',
    '</div>',
    info,
    '</section>'
  ].join('\n');
}

const SHEET_CSS = [
  ':root { color-scheme: light; }',
  '* { box-sizing: border-box; }',
  'body { margin: 0; padding: 20px 24px 48px; background: #f4f1ea; color: #2b2620; font-family: "Hiragino Sans", "Yu Gothic", "Meiryo", system-ui, sans-serif; }',
  'h1 { font-size: 20px; margin: 0 0 6px; }',
  '.sub { font-size: 12px; color: #6c6255; margin: 0 0 18px; line-height: 1.6; }',
  '.legend { display: inline-flex; gap: 12px; align-items: center; font-size: 12px; }',
  '.legend i { display: inline-block; width: 22px; border-top: 2px dashed; vertical-align: middle; margin-right: 4px; }',
  '.legend .l0 { border-color: #2f6fd6; }',
  '.legend .l1 { border-color: #d33a2c; }',
  '.cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(860px, 1fr)); gap: 16px; }',
  '.card { background: #fff; border: 1px solid #ddd5c6; border-radius: 10px; padding: 12px 14px 10px; box-shadow: 0 1px 2px rgba(0,0,0,.05); }',
  '.card__head { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; }',
  '.card__char { font-size: 26px; font-weight: 700; line-height: 1; }',
  '.card__meta { font-size: 12px; color: #6c6255; }',
  '.badge { margin-left: auto; font-weight: 700; font-size: 13px; padding: 3px 10px; border-radius: 999px; color: #fff; }',
  '.badge--S { background: #c0392b; }',
  '.badge--A { background: #c98a12; }',
  '.badge--OK { background: #3d8b52; }',
  '.panels { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }',
  '.panel { margin: 0; }',
  '.panel figcaption { font-size: 11px; color: #5a5145; margin-bottom: 3px; min-height: 15px; }',
  '.panel__svg { width: 100%; aspect-ratio: 1 / 1; display: block; background: #fdfbf6; border: 1px solid #e2dac9; border-radius: 6px; }',
  '.panel__none { width: 100%; aspect-ratio: 1 / 1; display: flex; align-items: center; justify-content: center; background: #f6f2e9; border: 1px dashed #cfc5b3; border-radius: 6px; font-size: 12px; color: #9a8e7c; }',
  '.frame { fill: none; stroke: #d8cfbd; stroke-width: 1; }',
  '.guide { stroke: #eee7d9; stroke-width: 1; }',
  '.box { fill: none; stroke-width: 1.4; stroke-dasharray: 5 3; vector-effect: non-scaling-stroke; }',
  '.box--s0 { stroke: #2f6fd6; }',
  '.box--s1 { stroke: #d33a2c; }',
  '.metrics { display: flex; flex-wrap: wrap; gap: 4px 14px; font-size: 11px; color: #4a4339; margin-top: 8px; }',
  '.metrics b { font-weight: 600; color: #7a6f5f; }',
  '.reasons { font-size: 11px; color: #8a3a2c; margin-top: 3px; }',
  '.reasons b { color: #7a6f5f; font-weight: 600; }'
].join('\n');

function buildHtml(records, title) {
  const cards = records.map((r) => r.__card || '').join('\n');
  return [
    '<!DOCTYPE html>',
    '<html lang="ja">',
    '<head>',
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    '<title>' + escText(title) + '</title>',
    '<style>',
    SHEET_CSS,
    '</style>',
    '</head>',
    '<body>',
    '<h1>' + escText(title) + '</h1>',
    '<p class="sub">app17 v2 4枚並置チェックシート（' + records.length + ' 字） — ①原形絵（Stage 0）／②直後の古文字（Stage 1）／③後段階（次時代。無い字は「後段階なし」）／④現代漢字。' +
      '点線枠: <span class="legend"><span><i class="l0"></i>原形絵の実インクBBox</span><span><i class="l1"></i>Stage 1 の実インクBBox</span></span>（200×200 座標）</p>',
    '<div class="cards">',
    cards,
    '</div>',
    '</body>',
    '</html>'
  ].join('\n');
}

function selectRecords(records, args) {
  if (args.chars && args.chars.length) {
    const byChar = new Map(records.map((r) => [r.char, r]));
    const out = [];
    for (const c of args.chars) {
      const r = byChar.get(c);
      if (r) out.push(r);
    }
    return out;
  }
  let list = records.slice();
  if (args.grade != null) list = list.filter((r) => r.grade === args.grade);
  if (args.rank && args.rank.length) list = list.filter((r) => args.rank.includes(r.rank));
  if (args.grade == null && (!args.rank || !args.rank.length)) list = list.filter((r) => r.rank === 'S');
  list.sort((a, b) => (RANK_ORDER[a.rank] - RANK_ORDER[b.rank]) || (b.severity - a.severity) || (a.grade - b.grade));
  if (args.limit != null) list = list.slice(0, args.limit);
  return list;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const report = audit.auditAll();
  const app = audit.loadApp();
  const selected = selectRecords(report.records, args);
  for (const rec of selected) rec.__card = buildCard(app, rec);

  const titleParts = ['app17 絵と古文字 4枚並置チェックシート'];
  if (args.chars && args.chars.length) titleParts.push('指定字: ' + args.chars.join(' '));
  if (args.grade != null) titleParts.push(GRADE_LABELS[args.grade] || ('小' + args.grade));
  if (args.rank && args.rank.length) titleParts.push('ランク: ' + args.rank.join('/'));
  const html = buildHtml(selected, titleParts.join(' ／ '));

  if (!args.out || args.out === '-') {
    process.stdout.write(html);
  } else {
    const abs = path.isAbsolute(args.out) ? args.out : path.join(process.cwd(), args.out);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, html, 'utf8');
  }
  process.stderr.write('render-stage-compare-sheet: chars=' + selected.length + ' (' + selected.map((r) => r.char).join('') + ')\n');
}

if (require.main === module) main();

module.exports = { buildCard, buildHtml, selectRecords, parseArgs, placementsToSvg, modernSvg };
