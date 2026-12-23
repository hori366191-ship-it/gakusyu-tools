#!/usr/bin/env node
'use strict';

/**
 * app17 v2 古文字一次資料（Wikimedia Commons / Public domain）の正規化・生成スクリプト
 *
 * 使い方:
 *   node scripts/app17/generate-ancient-glyphs.cjs
 *   node scripts/app17/generate-ancient-glyphs.cjs --src <dir> --selected <path> --out <path>
 *
 * - selected.json の各エントリ（単一書体 / eras 配列による多時代）を正規化し、
 *   window.APP17_V2_ANCIENT_GLYPHS を定義する JS を出力する
 * - 正規化: コメント・<metadata>・sodipodi:*・inkscape:*・id 除去、
 *   fill/stroke の固定色を currentColor 化、viewBox 抽出
 * - eras 内の { radicalRef: "..." } はそのまま維持する
 */
const fs = require('fs');
const path = require('path');
const { measureInkBox } = require('./svg-bbox.cjs');

const DEFAULT_SRC = path.join(__dirname, 'ancient-svgs');
const DEFAULT_SELECTED = path.join(DEFAULT_SRC, 'selected.json');
const DEFAULT_OUT = path.join(__dirname, '..', '..', 'site', 'app17', 'v2', 'ancient-glyphs.js');

function parseArgs(argv) {
  const out = { src: DEFAULT_SRC, selected: DEFAULT_SELECTED, out: DEFAULT_OUT, all: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--all') { out.all = true; continue; }
    if (a === '--src' && argv[i + 1]) { out.src = argv[++i]; continue; }
    if (a === '--selected' && argv[i + 1]) { out.selected = argv[++i]; continue; }
    if (a === '--out' && argv[i + 1]) { out.out = argv[++i]; continue; }
    if (a.startsWith('--src=')) { out.src = a.slice(6); continue; }
    if (a.startsWith('--selected=')) { out.selected = a.slice(11); continue; }
    if (a.startsWith('--out=')) { out.out = a.slice(6); continue; }
  }
  return out;
}

function parseRoot(raw) {
  const m = raw.match(/<svg\b([^>]*)>/i);
  if (!m) throw new Error('no svg root');
  const attrs = m[1];
  const get = (name) => {
    const r = attrs.match(new RegExp('(?:^|\\s)' + name + '\\s*=\\s*"([^"]*)"', 'i'));
    return r ? r[1] : '';
  };
  let viewBox = get('viewBox').trim();
  if (!viewBox) {
    const w = parseFloat(get('width')) || 300;
    const h = parseFloat(get('height')) || 300;
    viewBox = `0 0 ${w} ${h}`;
  }
  return { viewBox, openEnd: m.index + m[0].length };
}

function stripBlocks(inner) {
  let s = inner;
  // コメント
  s = s.replace(/<!--[\s\S]*?-->/g, '');
  // metadata / sodipodi:namedview / inkscape:* 要素（自己終了・通常の両方）
  s = s.replace(/<metadata\b[\s\S]*?<\/metadata>/gi, '');
  s = s.replace(/<metadata\b[^>]*\/>/gi, '');
  s = s.replace(/<sodipodi:namedview\b[\s\S]*?<\/sodipodi:namedview>/gi, '');
  s = s.replace(/<sodipodi:namedview\b[^>]*\/>/gi, '');
  s = s.replace(/<inkscape:[a-zA-Z-]+\b[\s\S]*?<\/inkscape:[a-zA-Z-]+>/gi, '');
  s = s.replace(/<inkscape:[a-zA-Z-]+\b[^>]*\/>/gi, '');
  // defs は url(#...) 参照が無い場合のみ除去
  if (!/url\(#/.test(s)) {
    s = s.replace(/<defs\b[\s\S]*?<\/defs>/gi, '');
    s = s.replace(/<defs\b[^>]*\/>/gi, '');
  }
  return s;
}

function cleanAttrs(s) {
  let out = s;
  // inkscape:* / sodipodi:* 属性を除去
  out = out.replace(/\s+(?:inkscape|sodipodi):[a-zA-Z-]+\s*=\s*"[^"]*"/gi, '');
  // id 属性は重複回避のため除去（url(#...) 参照は対象外）
  if (!/url\(#/.test(out)) {
    out = out.replace(/\s+id\s*=\s*"[^"]*"/gi, '');
  }
  // style 内の固定色を currentColor に
  out = out.replace(/style="([^"]*)"/gi, (m, style) => {
    const cleaned = style
      .split(';')
      .map(part => part.trim())
      .filter(Boolean)
      .map(part => {
        const idx = part.indexOf(':');
        if (idx < 0) return part;
        const prop = part.slice(0, idx).trim();
        let val = part.slice(idx + 1).trim();
        if (prop === 'fill' || prop === 'stroke' || prop === 'color') {
          const lower = val.toLowerCase();
          if (lower !== 'none' && lower !== 'currentcolor' && lower !== 'transparent') {
            val = 'currentColor';
          }
        }
        return prop + ':' + val;
      })
      .join(';');
    return 'style="' + cleaned + '"';
  });
  // fill / stroke 属性の固定色を currentColor に
  out = out.replace(/(\s(?:fill|stroke)\s*=\s*")([^"]*)(")/gi, (m, pre, val, post) => {
    const lower = val.trim().toLowerCase();
    if (lower === 'none' || lower === 'currentcolor' || lower === 'transparent' || lower === '') {
      return pre + val + post;
    }
    return pre + 'currentColor' + post;
  });
  // Inkscape 由来の style に残る固定黒（#000 / #000000）を currentColor に（color / text-decoration-color / solid-color 等）
  out = out.replace(/#000(?:000)?\b/gi, 'currentColor');
  return out;
}

// SVG 内の4桁以上の過剰な小数（数値トークンのみ）を小数点以下2桁に丸める軽量化
function roundExcessiveDecimals(s) {
  return s.replace(/(^|[^A-Za-z0-9_.#])(-?\d+)\.(\d{4,})([eE][+-]?\d+)?(?=$|[^A-Za-z0-9_.])/g, function (m, pre, intPart, frac, exp) {
    const num = Number(intPart + '.' + frac + (exp || ''));
    if (!Number.isFinite(num)) return m;
    const rounded = Math.round(num * 100) / 100;
    let out = String(rounded);
    if (/e/i.test(out)) out = rounded.toFixed(2).replace(/\.?0+$/, '');
    return pre + out;
  });
}

// 高明度（白〜オフホワイト）の塗り判定: R,G,B すべて >= 224（#e0e0e0 以上）
function parseRgbColor(value) {
  const v = String(value || '').trim().toLowerCase().replace(/\s+/g, ' ');
  if (!v) return null;
  if (v === 'white') return [255, 255, 255];
  let m = v.match(/^#([0-9a-f]{3})$/);
  if (m) {
    return [
      parseInt(m[1][0] + m[1][0], 16),
      parseInt(m[1][1] + m[1][1], 16),
      parseInt(m[1][2] + m[1][2], 16)
    ];
  }
  m = v.match(/^#([0-9a-f]{6})$/);
  if (m) {
    return [
      parseInt(m[1].slice(0, 2), 16),
      parseInt(m[1].slice(2, 4), 16),
      parseInt(m[1].slice(4, 6), 16)
    ];
  }
  m = v.match(/^rgb\(\s*([0-9]+(?:\.[0-9]+)?)\s*,\s*([0-9]+(?:\.[0-9]+)?)\s*,\s*([0-9]+(?:\.[0-9]+)?)\s*\)$/);
  if (m) return [Number(m[1]), Number(m[2]), Number(m[3])];
  return null;
}

function isWhiteFillAttrs(attrStr) {
  const s = String(attrStr || '');
  const fillMatch = s.match(/\bfill\s*=\s*"([^"]*)"/i) || s.match(/\bfill\s*=\s*'([^']*)'/i);
  if (fillMatch) {
    const rgb = parseRgbColor(fillMatch[1]);
    if (rgb && rgb[0] >= 224 && rgb[1] >= 224 && rgb[2] >= 224) return true;
  }
  const styleMatch = s.match(/\bstyle\s*=\s*"([^"]*)"/i) || s.match(/\bstyle\s*=\s*'([^']*)'/i);
  if (styleMatch) {
    const fm = styleMatch[1].match(/(?:^|;)\s*fill\s*:\s*([^;]+)/i);
    if (fm) {
      const rgb = parseRgbColor(fm[1]);
      if (rgb && rgb[0] >= 224 && rgb[1] >= 224 && rgb[2] >= 224) return true;
    }
  }
  return false;
}

// 白背景・白透かし（高明度 fill の path/rect/polygon と空になった g）を除去する
// ※ cleanAttrs で fill を currentColor に置換する前に実行すること（白が黒ベタに化けるのを防ぐ）
function stripWhiteShapes(inner) {
  let s = String(inner || '');
  const elemRe = /<(path|rect|polygon)\b([^>]*?)(?:\/>|>\s*<\/\1>)/gi;
  s = s.replace(elemRe, (m, tag, attrs) => (isWhiteFillAttrs(attrs) ? '' : m));
  let prev;
  do {
    prev = s;
    s = s.replace(/<g\b[^>]*>\s*<\/g>/gi, '');
    s = s.replace(/<g\b[^>]*\/>/gi, '');
  } while (s !== prev);
  return s;
}

function normalize(raw) {
  const { viewBox, openEnd } = parseRoot(raw);
  const closeIdx = raw.lastIndexOf('</svg>');
  let inner = raw.slice(openEnd, closeIdx);
  inner = stripBlocks(inner);
  inner = stripWhiteShapes(inner);
  inner = cleanAttrs(inner);
  inner = roundExcessiveDecimals(inner);
  inner = inner.replace(/\s+/g, ' ').trim();
  // 継承ベース色（fill 未指定の path も着色可能に）
  const markup = '<g fill="currentColor">' + inner + '</g>';
  return { viewBox, markup };
}

function readGlyph(srcDir, file) {
  const raw = fs.readFileSync(path.join(srcDir, file), 'utf8');
  return normalize(raw);
}

function buildEntry(srcDir, item) {
  let entry;
  if (item && typeof item.file === 'string' && item.file) {
    const { viewBox, markup } = readGlyph(srcDir, item.file);
    entry = { viewBox: viewBox, markup: markup, inkBox: measureInkBox(markup, viewBox) };
  } else if (item && Array.isArray(item.parts) && item.parts.length > 0) {
    // 単体 SVG の一次資料が無い「部品古文字」エントリ（top-level composite）
    entry = { viewBox: typeof item.viewBox === 'string' && item.viewBox ? item.viewBox : '0 0 200 200' };
    entry.parts = JSON.parse(JSON.stringify(item.parts));
  } else {
    throw new Error('selected entry has neither file nor parts: ' + (item && item.key));
  }
  if (item.script !== undefined) entry.script = item.script;
  if (item.scriptLabel !== undefined) entry.scriptLabel = item.scriptLabel;
  if (item.originalForm !== undefined) entry.originalForm = item.originalForm;
  if (item.sourceTitle !== undefined) entry.sourceTitle = item.sourceTitle;
  if (item.license !== undefined) entry.license = item.license;
  if (item.splitX !== undefined) entry.splitX = item.splitX;
  if (item.note !== undefined) entry.note = item.note;
  if (item.isRadical) entry.isRadical = true;
  return entry;
}

function buildEra(srcDir, era) {
  if (typeof era.radicalRef === 'string') return { radicalRef: era.radicalRef };
  // 部品古文字合成ステージ（既存の古文字/部首を parts で合成する定義）はそのまま保持
  if (Array.isArray(era.parts) && era.parts.length > 0) {
    const composite = {};
    if (era.script !== undefined) composite.script = era.script;
    if (era.scriptLabel !== undefined) composite.scriptLabel = era.scriptLabel;
    if (era.originalForm !== undefined) composite.originalForm = era.originalForm;
    if (era.note !== undefined) composite.note = era.note;
    if (era.sourceTitle !== undefined) composite.sourceTitle = era.sourceTitle;
    if (era.license !== undefined) composite.license = era.license;
    composite.parts = JSON.parse(JSON.stringify(era.parts));
    return composite;
  }
  return buildEntry(srcDir, era);
}

function generateFile(args) {
  const sel = JSON.parse(fs.readFileSync(args.selected, 'utf8'));

  const entries = {};
  const report = [];
  for (const item of sel) {
    const entry = buildEntry(args.src, item);
    if (Array.isArray(item.eras) && item.eras.length > 0) {
      entry.eras = item.eras.map(era => buildEra(args.src, era));
    }
    entries[item.key] = entry;
    const markup = typeof entry.markup === 'string' ? entry.markup : '';
    const fillsLeft = [...new Set([...markup.matchAll(/fill[:=]\s*["']?([^"';\s>]+)/gi)].map(m => m[1]))];
    const strokesLeft = [...new Set([...markup.matchAll(/stroke[:=]\s*["']?([^"';\s>]+)/gi)].map(m => m[1]))];
    report.push(`${item.key}: vb="${entry.viewBox}" markup=${markup.length} fills=${JSON.stringify(fillsLeft)} strokes=${JSON.stringify(strokesLeft)} hasBlack=${/#000|black/i.test(markup)} hasInkscape=${/inkscape|sodipodi/i.test(markup)} hasMeta=${/metadata/i.test(markup)} hasId=${/\bid="/i.test(markup)}`);
  }

  const lines = [];
  lines.push('/* app17 v2 古文字一次資料（Wikimedia Commons / Public Domain） — 自動生成 */');
  lines.push('window.APP17_V2_ANCIENT_GLYPHS = window.APP17_V2_ANCIENT_GLYPHS || {};');
  for (const key of Object.keys(entries)) {
    lines.push('window.APP17_V2_ANCIENT_GLYPHS[' + JSON.stringify(key) + '] = ' + JSON.stringify(entries[key]) + ';');
  }
  // inkBox は配列 [x, y, w, h] のまま、x/y/w/h の名前付きプロパティも付与（検品・監査の双方が参照できるように）
  lines.push('(function () {');
  lines.push('  var G = window.APP17_V2_ANCIENT_GLYPHS;');
  lines.push('  function hydrate(g) {');
  lines.push('    if (!g || typeof g !== "object") return;');
  lines.push('    if (Array.isArray(g.inkBox) && g.inkBox.length === 4) {');
  lines.push('      g.inkBox.x = g.inkBox[0]; g.inkBox.y = g.inkBox[1]; g.inkBox.w = g.inkBox[2]; g.inkBox.h = g.inkBox[3];');
  lines.push('    }');
  lines.push('    if (Array.isArray(g.eras)) { for (var i = 0; i < g.eras.length; i++) hydrate(g.eras[i]); }');
  lines.push('  }');
  lines.push('  for (var k in G) { if (Object.prototype.hasOwnProperty.call(G, k)) hydrate(G[k]); }');
  lines.push('})();');
  lines.push('');

  fs.mkdirSync(path.dirname(args.out), { recursive: true });
  fs.writeFileSync(args.out, lines.join('\n'), 'utf8');
  console.log(report.join('\n'));
  console.log('WROTE', args.out, fs.statSync(args.out).size, 'bytes');
  return entries;
}

const MANIFESTS = [
  { selected: 'selected.json', out: 'ancient-glyphs.js' },
  { selected: 'selected-grade1.json', out: 'ancient-glyphs-g1.js' },
  { selected: 'selected-grade2.json', out: 'ancient-glyphs-g2.js' },
  { selected: 'selected-grade3.json', out: 'ancient-glyphs-g3.js' },
  { selected: 'selected-grade4.json', out: 'ancient-glyphs-g4.js' },
  { selected: 'selected-grade5.json', out: 'ancient-glyphs-g5.js' },
  { selected: 'selected-grade6.json', out: 'ancient-glyphs-g6.js' },
];

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.all) {
    const outDir = args.out !== DEFAULT_OUT
      ? path.dirname(args.out)
      : path.join(__dirname, '..', '..', 'site', 'app17', 'v2');
    for (const manifest of MANIFESTS) {
      const selected = path.join(args.src, manifest.selected);
      if (!fs.existsSync(selected)) {
        console.log('SKIP (missing manifest):', selected);
        continue;
      }
      generateFile({ src: args.src, selected: selected, out: path.join(outDir, manifest.out) });
    }
    return;
  }
  generateFile(args);
}

module.exports = {
  normalize,
  parseRoot,
  buildEntry,
  buildEra,
  generateFile,
  parseArgs,
};

if (require.main === module) main();
