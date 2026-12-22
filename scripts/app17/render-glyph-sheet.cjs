#!/usr/bin/env node
'use strict';

/**
 * app17 v2 古文字シート HTML 出力ヘルパー
 *
 * 使い方:
 *   node scripts/app17/render-glyph-sheet.cjs --chars=山,川 --out=out.html
 *   node scripts/app17/render-glyph-sheet.cjs --grade=1
 *   node scripts/app17/render-glyph-sheet.cjs --chars=山 --out=C:\temp\sheet.html
 *
 * - site/app17/v2/ancient-glyphs*.js（および scripts/app17/ancient-svgs/selected*.json）を読み、
 *   指定文字の本物の古文字 SVG を 200×200 座標グリッド（20px間隔・座標ラベル付き）付きカード一覧で HTML 出力する
 * - --out 省略時は os.tmpdir()/app17-glyph-sheet.html（リポジトリを汚さない）
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..', '..');
const V2_DIR = path.join(ROOT, 'site', 'app17', 'v2');
const SVGS_DIR = path.join(__dirname, 'ancient-svgs');
const KANJI_DATA_PATH = path.join(ROOT, 'site', 'app17', 'kanji-data.js');

const SCRIPT_LABELS = {
  oracle: '甲骨文',
  bronze: '金文',
  seal: '小篆',
  bigseal: '大篆',
  silk: '楚文字',
  slip: '簡牘',
  composite: '部品合成',
};

function parseArgs(argv) {
  const out = { chars: null, grade: null, out: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--chars' && argv[i + 1] !== undefined) { out.chars = argv[++i]; continue; }
    if (a.startsWith('--chars=')) { out.chars = a.slice('--chars='.length); continue; }
    if (a === '--grade' && argv[i + 1] !== undefined) { out.grade = argv[++i]; continue; }
    if (a.startsWith('--grade=')) { out.grade = a.slice('--grade='.length); continue; }
    if (a === '--out' && argv[i + 1] !== undefined) { out.out = argv[++i]; continue; }
    if (a.startsWith('--out=')) { out.out = a.slice('--out='.length); continue; }
  }
  return out;
}

function escapeHtml(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function loadGlyphLibraries() {
  const ctx = { window: {}, console };
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  let files = [];
  if (fs.existsSync(V2_DIR)) {
    files = fs.readdirSync(V2_DIR).filter((f) => /^ancient-glyphs.*\.js$/.test(f));
  }
  files.sort((a, b) => {
    if (a === 'ancient-glyphs.js') return -1;
    if (b === 'ancient-glyphs.js') return 1;
    return a.localeCompare(b);
  });
  for (const file of files) {
    const code = fs.readFileSync(path.join(V2_DIR, file), 'utf8');
    vm.runInContext(code, ctx, { filename: file });
  }
  return (ctx.window && ctx.window.APP17_V2_ANCIENT_GLYPHS) || {};
}

function loadSelectedManifests() {
  const meta = new Map();
  if (!fs.existsSync(SVGS_DIR)) return meta;
  const files = fs.readdirSync(SVGS_DIR).filter((f) => /^selected.*\.json$/.test(f));
  for (const file of files) {
    try {
      const parsed = JSON.parse(fs.readFileSync(path.join(SVGS_DIR, file), 'utf8'));
      if (!Array.isArray(parsed)) continue;
      for (const item of parsed) {
        if (item && typeof item.key === 'string' && !meta.has(item.key)) {
          meta.set(item.key, { manifest: file, entry: item });
        }
      }
    } catch (err) {
      console.warn('WARN: failed to load', file, err.message);
    }
  }
  return meta;
}

function parseViewBox(vb) {
  const parts = String(vb || '0 0 300 300').trim().split(/[\s,]+/).map(Number);
  if (parts.length === 4 && parts.every(Number.isFinite) && parts[2] > 0 && parts[3] > 0) {
    return { x: parts[0], y: parts[1], w: parts[2], h: parts[3] };
  }
  return { x: 0, y: 0, w: 300, h: 300 };
}

function buildGridSvg(markup, viewBoxStr) {
  const vb = parseViewBox(viewBoxStr);
  const size = 200;
  const scale = size / Math.max(vb.w, vb.h);
  const tx = (size - vb.w * scale) / 2 - vb.x * scale;
  const ty = (size - vb.h * scale) / 2 - vb.y * scale;

  const gridLines = [];
  const labels = [];
  for (let g = 0; g <= size; g += 20) {
    const major = g % 100 === 0;
    const stroke = major ? '#c7b8a3' : '#e6ddd0';
    const sw = major ? 1 : 0.6;
    gridLines.push('<line x1="' + g + '" y1="0" x2="' + g + '" y2="' + size + '" stroke="' + stroke + '" stroke-width="' + sw + '"/>');
    gridLines.push('<line x1="0" y1="' + g + '" x2="' + size + '" y2="' + g + '" stroke="' + stroke + '" stroke-width="' + sw + '"/>');
    labels.push('<text x="' + g + '" y="-6" text-anchor="middle" font-size="7" fill="#7a6a58">' + g + '</text>');
    labels.push('<text x="-4" y="' + g + '" text-anchor="end" dominant-baseline="middle" font-size="7" fill="#7a6a58">' + g + '</text>');
  }

  const transform = 'translate(' + tx.toFixed(3) + ' ' + ty.toFixed(3) + ') scale(' + scale.toFixed(6) + ')';
  return [
    '<svg class="sheet-svg" viewBox="-18 -18 236 236" width="236" height="236" xmlns="http://www.w3.org/2000/svg">',
    '<rect x="0" y="0" width="200" height="200" fill="#fffdf8" stroke="#b8a892" stroke-width="1"/>',
    gridLines.join(''),
    '<g transform="' + transform + '">' + markup + '</g>',
    labels.join(''),
    '</svg>',
  ].join('');
}

function resolveStageGlyph(glyphLib, glyph, era) {
  if (era && typeof era.markup === 'string' && era.markup.trim()) {
    return {
      label: era.scriptLabel || SCRIPT_LABELS[era.script] || era.script || '古文字',
      originalForm: era.originalForm || '',
      markup: era.markup,
      viewBox: era.viewBox || glyph.viewBox,
      note: era.note || '',
    };
  }
  if (era && typeof era.radicalRef === 'string') {
    const ref = glyphLib[era.radicalRef];
    if (ref && typeof ref.markup === 'string') {
      return {
        label: '参照 ' + era.radicalRef + (ref.scriptLabel ? '（' + ref.scriptLabel + '）' : ''),
        originalForm: ref.originalForm || '',
        markup: ref.markup,
        viewBox: ref.viewBox,
        note: 'radicalRef: ' + era.radicalRef,
      };
    }
    return { label: '参照 ' + era.radicalRef, missing: true };
  }
  if (era && Array.isArray(era.parts) && era.parts.length > 0) {
    return {
      label: era.scriptLabel || SCRIPT_LABELS.composite,
      composite: true,
      note: '部品合成ステージ（parts ' + era.parts.length + ' 点）',
    };
  }
  return null;
}

function collectStagesForChar(glyphLib, glyph) {
  const stages = [];
  if (!glyph || typeof glyph !== 'object') return stages;
  if (Array.isArray(glyph.eras) && glyph.eras.length > 0) {
    for (const era of glyph.eras) {
      const stage = resolveStageGlyph(glyphLib, glyph, era);
      if (stage) stages.push(stage);
    }
  } else if (typeof glyph.markup === 'string' && glyph.markup.trim()) {
    stages.push({
      label: glyph.scriptLabel || SCRIPT_LABELS[glyph.script] || glyph.script || '古文字',
      originalForm: glyph.originalForm || '',
      markup: glyph.markup,
      viewBox: glyph.viewBox,
      note: glyph.note || '',
    });
  }
  return stages;
}

function resolveTargetChars(args) {
  const keys = [];
  const seen = new Set();
  const add = (c) => {
    if (typeof c !== 'string') return;
    const t = c.trim();
    if (!t || seen.has(t)) return;
    seen.add(t);
    keys.push(t);
  };
  if (typeof args.chars === 'string' && args.chars.trim()) {
    args.chars.split(',').forEach(add);
    return keys;
  }
  if (args.grade !== null && args.grade !== undefined && args.grade !== '') {
    const data = require(KANJI_DATA_PATH);
    const items = Array.isArray(data.items) ? data.items : [];
    const grades = String(args.grade).toLowerCase() === 'all'
      ? [1, 2, 3]
      : String(args.grade).split(',').map(Number).filter((n) => Number.isInteger(n));
    items.forEach((it) => {
      if (it && grades.includes(Number(it.grade))) add(it.char);
    });
    return keys;
  }
  return null;
}

function renderGlyphSheet(options) {
  const opts = options || {};
  const glyphLib = loadGlyphLibraries();
  const selectedMeta = loadSelectedManifests();
  let chars = resolveTargetChars(opts);
  if (!chars || chars.length === 0) {
    chars = Object.keys(glyphLib);
  }

  const cards = [];
  for (const ch of chars) {
    const glyph = glyphLib[ch] || null;
    const meta = selectedMeta.get(ch) || null;
    const stages = collectStagesForChar(glyphLib, glyph);
    const parts = [];
    parts.push('<section class="card">');
    parts.push('<h2 class="card-title">' + escapeHtml(ch) + '</h2>');
    if (!glyph) {
      parts.push('<p class="missing">古文字データなし</p>');
      if (meta && meta.entry) {
        parts.push('<p class="meta">' + escapeHtml(meta.manifest) + ': ' + escapeHtml(meta.entry.script || '') + '</p>');
      }
    } else if (stages.length === 0) {
      parts.push('<p class="missing">表示可能な SVG ステージがありません</p>');
    } else {
      parts.push('<div class="stages">');
      for (const stage of stages) {
        parts.push('<figure class="stage">');
        const cap = stage.label + (stage.originalForm && stage.originalForm !== ch ? '（' + stage.originalForm + '）' : '');
        parts.push('<figcaption>' + escapeHtml(cap) + '</figcaption>');
        if (stage.markup) {
          parts.push(buildGridSvg(stage.markup, stage.viewBox));
        } else if (stage.missing) {
          parts.push('<p class="missing">参照データなし</p>');
        } else if (stage.composite) {
          parts.push('<p class="missing">' + escapeHtml(stage.note || '部品合成ステージ') + '</p>');
        }
        if (stage.note && !stage.composite) {
          parts.push('<p class="note">' + escapeHtml(stage.note) + '</p>');
        }
        parts.push('</figure>');
      }
      parts.push('</div>');
      const gvb = glyph.viewBox ? ' / mount vb ' + glyph.viewBox : '';
      parts.push('<p class="meta">' + escapeHtml((glyph.script || '') + ' ' + (glyph.scriptLabel || '') + gvb) + '</p>');
    }
    parts.push('</section>');
    cards.push(parts.join('\n'));
  }

  const html = [
    '<!DOCTYPE html>',
    '<html lang="ja">',
    '<head>',
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    '<title>app17 古文字シート（200×200 座標グリッド）</title>',
    '<style>',
    'body{margin:0;padding:16px;background:#f6f1e7;color:#2a241c;font-family:"Yu Mincho","Hiragino Mincho ProN",serif;}',
    'h1{font-size:18px;margin:0 0 12px;}',
    '.cards{display:flex;flex-wrap:wrap;gap:14px;align-items:flex-start;}',
    '.card{background:#fffaf0;border:1px solid #d8cbb6;border-radius:8px;padding:10px 12px;box-shadow:0 1px 2px rgba(0,0,0,.06);}',
    '.card-title{margin:0 0 8px;font-size:20px;line-height:1;}',
    '.stages{display:flex;flex-wrap:wrap;gap:10px;}',
    '.stage{margin:0;display:flex;flex-direction:column;align-items:center;}',
    '.stage figcaption{font-size:12px;margin-bottom:4px;color:#5c4b37;}',
    '.sheet-svg{display:block;color:#1e1a15;background:#fffdf8;border-radius:4px;}',
    '.missing{font-size:12px;color:#a04232;margin:4px 0;}',
    '.note{font-size:10px;color:#7a6a58;max-width:236px;margin:4px 0 0;}',
    '.meta{font-size:10px;color:#8a7a64;margin:6px 0 0;font-family:Consolas,monospace;}',
    '</style>',
    '</head>',
    '<body>',
    '<h1>app17 古文字シート（200×200 座標グリッド・20px間隔）</h1>',
    '<div class="cards">',
    cards.join('\n'),
    '</div>',
    '</body>',
    '</html>',
    '',
  ].join('\n');

  const outPath = opts.out ? path.resolve(opts.out) : path.join(os.tmpdir(), 'app17-glyph-sheet.html');
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, html, 'utf8');
  return { outPath, chars, html };
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const result = renderGlyphSheet(args);
  console.log('WROTE', result.outPath, 'chars=' + result.chars.length, 'bytes=' + Buffer.byteLength(result.html, 'utf8'));
}

module.exports = {
  renderGlyphSheet,
  parseArgs,
  buildGridSvg,
  loadGlyphLibraries,
  loadSelectedManifests,
  collectStagesForChar,
};

if (require.main === module) {
  try {
    main();
  } catch (err) {
    console.error('FATAL:', err && err.stack ? err.stack : err);
    process.exitCode = 1;
  }
}
