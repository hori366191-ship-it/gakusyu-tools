#!/usr/bin/env node
'use strict';

/**
 * app17 小4〜小6 KanjiVG ストロークデータ（d100 パス辞書）生成スクリプト
 *
 * 使い方:
 *   node scripts/app17/build-kvg-grades.cjs
 *   node scripts/app17/build-kvg-grades.cjs --grades=4,5,6 --concurrency=10
 *   node scripts/app17/build-kvg-grades.cjs --grades=4 --cache=path/to/cache --out-dir=site/app17/data
 *
 * - scripts/app17/kyouiku-kanji.json の小4〜小6の配当漢字を対象に、
 *   KanjiVG 公式リポジトリ（https://raw.githubusercontent.com/KanjiVG/kanjivg/master/kanji/<5桁小文字hex>.svg）
 *   から SVG を取得する（並列 8〜12、ローカルキャッシュ再利用）
 * - 0..109 -> 0..100 正規化・小数2桁丸めは
 *   scripts/tests/bdd/fixtures/build-kanjivg-ref.cjs と同じロジックに準拠する
 * - 出力は site/app17/data/kvg-gradeN.js（site/app17/data/kvg-grade3.js と完全同形式）
 * - 欠損 0 字・全字 d100.length >= 1 を検証する
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');
const KYOUIKU_PATH = path.join(__dirname, 'kyouiku-kanji.json');
const DEFAULT_OUT_DIR = path.join(ROOT, 'site', 'app17', 'data');
const DEFAULT_CACHE_DIR = path.join(__dirname, '.cache', 'kanjivg');
const DEFAULT_BASE_URL = 'https://raw.githubusercontent.com/KanjiVG/kanjivg/master/kanji/';
const USER_AGENT = 'GakusyuToolsApp17/2.0 (https://github.com/hori366191-ship-it/gakusyu-tools; educational)';

const DEFAULT_GRADES = [4, 5, 6];
const SCALE = 100 / 109;
const MAX_RETRIES = 4;

function round2(v) {
  return Math.round(v * 100) / 100;
}

// SVG d 属性トークナイザ（M/L/H/V/C/S/Q/T/Z 大文字小文字すべて対応）
function tokenizeSvgPath(d) {
  return String(d || '').match(/[MLHVCSQTAZmlhvcsqtaz]|-?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?/gi) || [];
}

// 任意の SVG パスを絶対座標の M / L / C / Q のみ＆ 0..100 スケールへ正規化したパス文字列と細密折れ線に変換
function parseAndNormalizeSvgPath(d, scale = SCALE, stepsPerCurve = 32) {
  const tokens = tokenizeSvgPath(d);
  let i = 0;
  let cmd = '';
  let cx = 0;
  let cy = 0;
  let sx = 0;
  let sy = 0;
  let prevCmd = '';
  let lastCtrlX = 0;
  let lastCtrlY = 0;

  const normOps = [];
  const pts = [];

  function nextNum() {
    return parseFloat(tokens[i++]);
  }

  function pushPt(x, y) {
    const nx = x * scale;
    const ny = y * scale;
    if (pts.length === 0) {
      pts.push([nx, ny]);
    } else {
      const last = pts[pts.length - 1];
      if (Math.hypot(nx - last[0], ny - last[1]) > 1e-4) {
        pts.push([nx, ny]);
      }
    }
  }

  while (i < tokens.length) {
    if (/^[A-Za-z]$/.test(tokens[i])) {
      cmd = tokens[i++];
    }
    const upper = cmd.toUpperCase();
    const rel = cmd !== upper;

    if (upper === 'M') {
      const x = (rel ? cx : 0) + nextNum();
      const y = (rel ? cy : 0) + nextNum();
      cx = sx = x;
      cy = sy = y;
      pushPt(cx, cy);
      normOps.push(`M ${round2(cx * scale)} ${round2(cy * scale)}`);
      prevCmd = 'M';
      cmd = rel ? 'l' : 'L';
    } else if (upper === 'L') {
      const x = (rel ? cx : 0) + nextNum();
      const y = (rel ? cy : 0) + nextNum();
      cx = x;
      cy = y;
      pushPt(cx, cy);
      normOps.push(`L ${round2(cx * scale)} ${round2(cy * scale)}`);
      prevCmd = 'L';
    } else if (upper === 'H') {
      const x = (rel ? cx : 0) + nextNum();
      cx = x;
      pushPt(cx, cy);
      normOps.push(`L ${round2(cx * scale)} ${round2(cy * scale)}`);
      prevCmd = 'H';
    } else if (upper === 'V') {
      const y = (rel ? cy : 0) + nextNum();
      cy = y;
      pushPt(cx, cy);
      normOps.push(`L ${round2(cx * scale)} ${round2(cy * scale)}`);
      prevCmd = 'V';
    } else if (upper === 'C') {
      const x1 = (rel ? cx : 0) + nextNum();
      const y1 = (rel ? cy : 0) + nextNum();
      const x2 = (rel ? cx : 0) + nextNum();
      const y2 = (rel ? cy : 0) + nextNum();
      const x = (rel ? cx : 0) + nextNum();
      const y = (rel ? cy : 0) + nextNum();
      for (let s = 1; s <= stepsPerCurve; s++) {
        const t = s / stepsPerCurve;
        const u = 1 - t;
        const px = u * u * u * cx + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x;
        const py = u * u * u * cy + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y;
        pushPt(px, py);
      }
      normOps.push(
        `C ${round2(x1 * scale)} ${round2(y1 * scale)} ${round2(x2 * scale)} ${round2(y2 * scale)} ${round2(x * scale)} ${round2(y * scale)}`
      );
      lastCtrlX = x2;
      lastCtrlY = y2;
      cx = x;
      cy = y;
      prevCmd = 'C';
    } else if (upper === 'S') {
      const x1 = (prevCmd === 'C' || prevCmd === 'S') ? (2 * cx - lastCtrlX) : cx;
      const y1 = (prevCmd === 'C' || prevCmd === 'S') ? (2 * cy - lastCtrlY) : cy;
      const x2 = (rel ? cx : 0) + nextNum();
      const y2 = (rel ? cy : 0) + nextNum();
      const x = (rel ? cx : 0) + nextNum();
      const y = (rel ? cy : 0) + nextNum();
      for (let s = 1; s <= stepsPerCurve; s++) {
        const t = s / stepsPerCurve;
        const u = 1 - t;
        const px = u * u * u * cx + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x;
        const py = u * u * u * cy + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y;
        pushPt(px, py);
      }
      normOps.push(
        `C ${round2(x1 * scale)} ${round2(y1 * scale)} ${round2(x2 * scale)} ${round2(y2 * scale)} ${round2(x * scale)} ${round2(y * scale)}`
      );
      lastCtrlX = x2;
      lastCtrlY = y2;
      cx = x;
      cy = y;
      prevCmd = 'S';
    } else if (upper === 'Q') {
      const x1 = (rel ? cx : 0) + nextNum();
      const y1 = (rel ? cy : 0) + nextNum();
      const x = (rel ? cx : 0) + nextNum();
      const y = (rel ? cy : 0) + nextNum();
      for (let s = 1; s <= stepsPerCurve; s++) {
        const t = s / stepsPerCurve;
        const u = 1 - t;
        const px = u * u * cx + 2 * u * t * x1 + t * t * x;
        const py = u * u * cy + 2 * u * t * y1 + t * t * y;
        pushPt(px, py);
      }
      normOps.push(`Q ${round2(x1 * scale)} ${round2(y1 * scale)} ${round2(x * scale)} ${round2(y * scale)}`);
      lastCtrlX = x1;
      lastCtrlY = y1;
      cx = x;
      cy = y;
      prevCmd = 'Q';
    } else if (upper === 'T') {
      const x1 = (prevCmd === 'Q' || prevCmd === 'T') ? (2 * cx - lastCtrlX) : cx;
      const y1 = (prevCmd === 'Q' || prevCmd === 'T') ? (2 * cy - lastCtrlY) : cy;
      const x = (rel ? cx : 0) + nextNum();
      const y = (rel ? cy : 0) + nextNum();
      for (let s = 1; s <= stepsPerCurve; s++) {
        const t = s / stepsPerCurve;
        const u = 1 - t;
        const px = u * u * cx + 2 * u * t * x1 + t * t * x;
        const py = u * u * cy + 2 * u * t * y1 + t * t * y;
        pushPt(px, py);
      }
      normOps.push(`Q ${round2(x1 * scale)} ${round2(y1 * scale)} ${round2(x * scale)} ${round2(y * scale)}`);
      lastCtrlX = x1;
      lastCtrlY = y1;
      cx = x;
      cy = y;
      prevCmd = 'T';
    } else if (upper === 'Z') {
      cx = sx;
      cy = sy;
      pushPt(cx, cy);
      normOps.push(`L ${round2(cx * scale)} ${round2(cy * scale)}`);
      prevCmd = 'Z';
    } else {
      throw new Error(`Unsupported SVG command "${cmd}" in path: ${d}`);
    }
  }

  return {
    d100: normOps.join(' '),
    densePoints: pts,
  };
}

function parseArgs(argv) {
  const out = {
    grades: DEFAULT_GRADES.slice(),
    outDir: DEFAULT_OUT_DIR,
    cache: DEFAULT_CACHE_DIR,
    concurrency: 10,
    baseUrl: DEFAULT_BASE_URL,
  };
  const parseGrades = (value) => {
    const list = String(value || '').split(',').map((s) => Number(s.trim())).filter((n) => Number.isInteger(n) && n >= 1 && n <= 6);
    if (list.length > 0) out.grades = Array.from(new Set(list));
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--grades' && argv[i + 1] !== undefined) { parseGrades(argv[++i]); continue; }
    if (a.startsWith('--grades=')) { parseGrades(a.slice('--grades='.length)); continue; }
    if (a === '--out-dir' && argv[i + 1]) { out.outDir = argv[++i]; continue; }
    if (a.startsWith('--out-dir=')) { out.outDir = a.slice('--out-dir='.length); continue; }
    if (a === '--cache' && argv[i + 1]) { out.cache = argv[++i]; continue; }
    if (a.startsWith('--cache=')) { out.cache = a.slice('--cache='.length); continue; }
    if (a === '--concurrency' && argv[i + 1]) { out.concurrency = Number(argv[++i]); continue; }
    if (a.startsWith('--concurrency=')) { out.concurrency = Number(a.slice('--concurrency='.length)); continue; }
    if (a === '--base-url' && argv[i + 1]) { out.baseUrl = argv[++i]; continue; }
    if (a.startsWith('--base-url=')) { out.baseUrl = a.slice('--base-url='.length); continue; }
  }
  if (!Number.isFinite(out.concurrency)) out.concurrency = 10;
  out.concurrency = Math.max(1, Math.min(16, Math.floor(out.concurrency)));
  if (!out.baseUrl.endsWith('/')) out.baseUrl += '/';
  return out;
}

function charToHex(ch) {
  return ch.codePointAt(0).toString(16).padStart(5, '0');
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchSvgText(url) {
  let lastErr = null;
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': USER_AGENT },
      });
      if (res.status === 404) {
        const err = new Error('404 Not Found: ' + url);
        err.notFound = true;
        throw err;
      }
      if (res.status === 429 || res.status >= 500) {
        lastErr = new Error('HTTP ' + res.status + ': ' + url);
        if (attempt < MAX_RETRIES) {
          await sleep(500 * Math.pow(2, attempt));
          continue;
        }
        throw lastErr;
      }
      if (!res.ok) {
        throw new Error('HTTP ' + res.status + ': ' + url);
      }
      return await res.text();
    } catch (err) {
      if (err && err.notFound) throw err;
      lastErr = err;
      if (attempt < MAX_RETRIES) {
        await sleep(500 * Math.pow(2, attempt));
        continue;
      }
      throw lastErr;
    }
  }
  throw lastErr || new Error('fetch failed: ' + url);
}

function parseKvgStrokes(svg) {
  // StrokePaths グループ内の <path ... d="..."> を順に抽出（fixture と同一ロジック）
  const pathsSection = String(svg).split('<g id="kvg:StrokeNumbers')[0];
  const regex = /<path\b[^>]*\bid="kvg:[0-9a-f]+-s(\d+)"[^>]*\bd="([^"]+)"/gi;
  const strokes = [];
  let m;
  while ((m = regex.exec(pathsSection)) !== null) {
    const idx = parseInt(m[1], 10);
    const rawD = m[2];
    const parsed = parseAndNormalizeSvgPath(rawD, SCALE, 36);
    strokes.push({ index: idx, d100: parsed.d100 });
  }
  strokes.sort((a, b) => a.index - b.index);
  return strokes.map((s) => s.d100);
}

function renderGradeFile(grade, d100Map) {
  const chars = Object.keys(d100Map);
  const header =
    '/* 漢字の成り立ち（app17）— 小学' + grade + '年生（教育漢字' + chars.length + '字）の KanjiVG 現代字形 d100 パス辞書\n' +
    ' * 現代漢字のストローク・筆順データ: KanjiVG (http://kanjivg.tagaini.net), Copyright (C) 2009-2023 Ulrich Apel, CC BY-SA 3.0\n' +
    ' */\n' +
    "(function () {\n" +
    "  'use strict';\n" +
    "  const Core = (typeof window !== 'undefined' && window.KanjiOriginCore) || require('./core.js');\n" +
    '  const KANJIVG_D100 = ' + JSON.stringify(d100Map) + ';\n' +
    '  Core.registerKvg(KANJIVG_D100);\n' +
    '})();\n';
  return header;
}

async function buildGrade(grade, chars, args) {
  const cacheDir = path.resolve(process.cwd(), args.cache);
  fs.mkdirSync(cacheDir, { recursive: true });
  const outDir = path.resolve(process.cwd(), args.outDir);
  fs.mkdirSync(outDir, { recursive: true });

  const d100Map = {};
  const missing = [];
  const failed = [];
  let fromCache = 0;
  let fetched = 0;

  const processChar = async (ch) => {
    const hex = charToHex(ch);
    const cacheFile = path.join(cacheDir, hex + '.svg');
    let svg = null;
    if (fs.existsSync(cacheFile)) {
      const cached = fs.readFileSync(cacheFile, 'utf8');
      if (cached && cached.length > 0) {
        svg = cached;
        fromCache++;
      }
    }
    if (svg === null) {
      try {
        svg = await fetchSvgText(args.baseUrl + hex + '.svg');
        fs.writeFileSync(cacheFile, svg, 'utf8');
        fetched++;
      } catch (err) {
        failed.push(ch + '(' + err.message + ')');
        return;
      }
    }
    let d100;
    try {
      d100 = parseKvgStrokes(svg);
    } catch (err) {
      failed.push(ch + '(' + err.message + ')');
      return;
    }
    if (!Array.isArray(d100) || d100.length < 1) {
      missing.push(ch);
      return;
    }
    d100Map[ch] = d100;
  };

  for (let i = 0; i < chars.length; i += args.concurrency) {
    const chunk = chars.slice(i, i + args.concurrency);
    await Promise.all(chunk.map((ch) => processChar(ch)));
  }

  // 入力順（kyouiku-kanji.json の配当順）でキーを揃える
  const ordered = {};
  for (const ch of chars) {
    if (Object.prototype.hasOwnProperty.call(d100Map, ch)) ordered[ch] = d100Map[ch];
  }
  const outPath = path.join(outDir, 'kvg-grade' + grade + '.js');
  fs.writeFileSync(outPath, renderGradeFile(grade, ordered), 'utf8');

  const count = Object.keys(ordered).length;
  console.log(
    'grade=' + grade + ' chars=' + chars.length + ' written=' + count +
    ' missing=' + missing.length + ' failed=' + failed.length +
    ' cache=' + fromCache + ' fetched=' + fetched
  );
  if (missing.length > 0) console.error('MISSING(' + missing.length + '): ' + missing.join(' '));
  if (failed.length > 0) console.error('FAILED(' + failed.length + '): ' + failed.join(' '));
  console.log('WROTE', outPath);
  return { grade, outPath, count, total: chars.length, missing, failed };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const kyouiku = JSON.parse(fs.readFileSync(KYOUIKU_PATH, 'utf8'));
  const gradesMap = kyouiku && kyouiku.grades ? kyouiku.grades : {};
  const results = [];
  for (const grade of args.grades) {
    const chars = Array.isArray(gradesMap[String(grade)]) ? gradesMap[String(grade)].slice() : [];
    if (chars.length === 0) {
      throw new Error('学年 ' + grade + ' の配当漢字が kyouiku-kanji.json にありません');
    }
    results.push(await buildGrade(grade, chars, args));
  }
  const bad = results.filter((r) => r.count !== r.total || r.missing.length > 0 || r.failed.length > 0);
  if (bad.length > 0) {
    throw new Error('KanjiVG データの欠損があります: ' + bad.map((r) => 'grade' + r.grade + '(' + (r.total - r.count) + ')').join(', '));
  }
  console.log('OK ' + results.map((r) => 'g' + r.grade + '=' + r.count).join(' '));
}

module.exports = {
  parseArgs,
  charToHex,
  parseKvgStrokes,
  renderGradeFile,
  parseAndNormalizeSvgPath,
  tokenizeSvgPath,
  round2,
  SCALE,
};

if (require.main === module) {
  main().catch((err) => {
    console.error('FATAL:', err && err.stack ? err.stack : err);
    process.exitCode = 1;
  });
}
