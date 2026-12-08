#!/usr/bin/env node
/*
 * site/app14 のビルド。
 *
 *   正本: src/template.html と src/units/*.js
 *   生成物: index.html（直接編集しない）
 *
 * src/units/*.js は「独立した断片」で、それぞれが registerExternalUnit({...}) を
 * 呼ぶだけのコードを書く。このスクリプトがファイル名順にテンプレートの
 * マーカー行 `/*__EXTERNAL_UNITS__*\/` へ差し込み、index.html を書き出す。
 *
 * 使い方:
 *   node site/app14/build.mjs           # index.html を生成
 *   node site/app14/build.mjs --check   # 生成結果が index.html と一致するか確認（不一致は exit 1）
 */
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const TEMPLATE = join(HERE, 'src', 'template.html');
const UNITS_DIR = join(HERE, 'src', 'units');
const GLOSSARY_DATA = join(HERE, 'src', 'glossary-data.js');
const ENHANCEMENTS = join(HERE, 'src', 'enhancements.js');
const OUTPUT = join(HERE, 'index.html');

const MARKER = '/*__EXTERNAL_UNITS__*/';
const GLOSSARY_MARKER = '/*__GLOSSARY_DATA__*/';
const ENH_MARKER = '/*__ENHANCEMENTS__*/';
const checkOnly = process.argv.includes('--check');

function fail(msg) {
  console.error('[app14 build] ' + msg);
  process.exit(1);
}

if (!existsSync(TEMPLATE)) fail('template not found: ' + TEMPLATE);

const template = readFileSync(TEMPLATE, 'utf8').replace(/\r\n/g, '\n');

const markerLines = template.split('\n').filter((l) => l.includes(MARKER));
if (markerLines.length !== 1) {
  fail('template must contain exactly one ' + MARKER + ' line (found ' + markerLines.length + ')');
}

/* src/units/*.js をファイル名順に読む（独立した断片のみ。サブディレクトリは見ない） */
const unitFiles = existsSync(UNITS_DIR)
  ? readdirSync(UNITS_DIR, { withFileTypes: true })
      .filter((d) => d.isFile() && d.name.endsWith('.js'))
      .map((d) => d.name)
      .sort()
  : [];

/* ------------------------------------------------------------------ */
/* 標準版（std-*.js）は「音声が完備した単元だけ」本番 index.html に結合する */
/*   判定:                                                              */
/*     (a) ファイル内の全ステップID（id と speech を持つもの）が          */
/*         STD_AUDIO_MS / audioMs に正の整数で登録されている            */
/*     (b) audio/nemo/<id>.mp3 がすべて実在する                         */
/*   どちらかを満たさないファイルは構文検証だけ通して結合をスキップする。 */
/* ------------------------------------------------------------------ */
const AUDIO_DIR = join(HERE, 'audio', 'nemo');

/* 波括弧ブロックの終端を返す簡易スキャナ（文字列・コメントを読み飛ばす） */
function matchBrace(src, openIdx) {
  let depth = 0;
  let i = openIdx;
  while (i < src.length) {
    const ch = src[i];
    if (ch === '"' || ch === "'" || ch === '`') {
      const q = ch;
      i++;
      while (i < src.length) {
        if (src[i] === '\\') { i += 2; continue; }
        if (src[i] === q) { i++; break; }
        i++;
      }
      continue;
    }
    if (ch === '/' && src[i + 1] === '/') {
      const nl = src.indexOf('\n', i);
      i = nl < 0 ? src.length : nl + 1;
      continue;
    }
    if (ch === '/' && src[i + 1] === '*') {
      const end = src.indexOf('*/', i + 2);
      i = end < 0 ? src.length : end + 2;
      continue;
    }
    if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) return i;
    }
    i++;
  }
  return -1;
}

/* ステップID（id: '...' を持ち、次の id までに speech: があるもの）を抽出 */
function extractStepIds(src) {
  const marks = [];
  const re = /\bid:\s*'([^']+)'/g;
  let m;
  while ((m = re.exec(src))) marks.push({ id: m[1], at: m.index });
  const ids = [];
  for (let i = 0; i < marks.length; i++) {
    const from = marks[i].at;
    const to = i + 1 < marks.length ? marks[i + 1].at : src.length;
    if (/\bspeech\s*:/.test(src.slice(from, to))) ids.push(marks[i].id);
  }
  return ids;
}

/* STD_AUDIO_MS / audioMs: { ... } の実測値（ms）をまとめて拾う */
function extractAudioMs(src) {
  const map = {};
  const re = /(?:\baudioMs\s*:\s*|\bvar\s+[A-Z0-9_]*AUDIO[A-Z0-9_]*\s*=\s*)\{/g;
  let bm;
  while ((bm = re.exec(src))) {
    const openIdx = src.indexOf('{', bm.index);
    const end = matchBrace(src, openIdx);
    if (end < 0) continue;
    const text = src.slice(openIdx, end + 1);
    const pair = /'([A-Za-z0-9_-]+)'\s*:\s*([0-9]+)/g;
    let m;
    while ((m = pair.exec(text))) map[m[1]] = Number(m[2]);
  }
  return map;
}

/* std-*.js が「公開可能（音声完備）」かを判定する。不足があれば理由も返す */
function judgeStdFile(src) {
  const ids = extractStepIds(src);
  if (!ids.length) return { ok: false, ids, missing: ['ステップIDを抽出できません'] };
  const audio = extractAudioMs(src);
  const missing = [];
  for (const id of ids) {
    const ms = audio[id];
    if (!(Number.isInteger(ms) && ms > 0)) {
      missing.push(id + '(AUDIO_MS)');
    } else if (!existsSync(join(AUDIO_DIR, id + '.mp3'))) {
      missing.push(id + '(mp3)');
    }
  }
  return { ok: missing.length === 0, ids, missing };
}

const blocks = [];
let publishedStd = 0;
let skippedStd = 0;
const skippedNames = [];
for (const name of unitFiles) {
  const path = join(UNITS_DIR, name);
  const src = readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
  if (src.includes(MARKER)) fail(name + ': fragment must not contain ' + MARKER);
  /* 構文検証のみ（実行しない）。失敗したらファイル名付きで止める */
  try {
    new Function(src);
  } catch (e) {
    fail(name + ': syntax error: ' + (e && e.message ? e.message : String(e)));
  }
  /* 標準版は音声完備のものだけ結合する（未完は構文検証のみでスキップ） */
  if (/^std-.*\.js$/.test(name)) {
    const verdict = judgeStdFile(src);
    if (!verdict.ok) {
      skippedStd++;
      skippedNames.push(name + '（' + verdict.missing.slice(0, 3).join(', ') +
        (verdict.missing.length > 3 ? ' ほか' : '') + '）');
      continue;
    }
    publishedStd++;
  }
  const body = src.replace(/\s+$/, '');
  blocks.push('  // ==== units/' + name + ' ====\n' + body);
}

if (skippedStd) {
  console.log('[app14 build] 標準版: 公開済み ' + publishedStd + ' 件 / 音声未完スキップ ' + skippedStd + ' 件');
  for (const s of skippedNames) console.log('  - skip ' + s);
} else {
  console.log('[app14 build] 標準版: 公開済み ' + publishedStd + ' 件 / 音声未完スキップ 0 件');
}

let glossaryBlock = null;
if (existsSync(GLOSSARY_DATA)) {
  const gsrc = readFileSync(GLOSSARY_DATA, 'utf8').replace(/\r\n/g, '\n');
  try {
    new Function(gsrc);
  } catch (e) {
    fail('glossary-data.js: syntax error: ' + (e && e.message ? e.message : String(e)));
  }
  glossaryBlock = '  // ==== glossary-data.js ====\n' + gsrc.replace(/\s+$/, '');
}

let enhBlock = null;
if (existsSync(ENHANCEMENTS)) {
  const esrc = readFileSync(ENHANCEMENTS, 'utf8').replace(/\r\n/g, '\n');
  try {
    new Function(esrc);
  } catch (e) {
    fail('enhancements.js: syntax error: ' + (e && e.message ? e.message : String(e)));
  }
  enhBlock = '  // ==== enhancements.js ====\n' + esrc.replace(/\s+$/, '');
}

const replacement = blocks.length ? blocks.join('\n\n') : null;
const out = template
  .split('\n')
  .map((line) => {
    if (line.includes(MARKER)) return replacement;
    if (line.includes(GLOSSARY_MARKER)) return glossaryBlock;
    if (line.includes(ENH_MARKER)) return enhBlock;
    return line;
  })
  .filter((line) => line !== null)
  .join('\n');

if (out.includes(MARKER)) fail('marker was not replaced');
if (out.includes(GLOSSARY_MARKER)) fail('glossary marker was not replaced');
if (out.includes(ENH_MARKER)) fail('enhancements marker was not replaced');

if (checkOnly) {
  if (!existsSync(OUTPUT)) fail('index.html not found (run build first)');
  const current = readFileSync(OUTPUT, 'utf8').replace(/\r\n/g, '\n');
  if (current !== out) {
    fail('index.html is out of date (run: node site/app14/build.mjs)');
  }
  console.log(
    '[app14 build] index.html is up to date（厳密版' +
    (blocks.length - publishedStd) + '＋公開標準版' + publishedStd +
    '＝計' + blocks.length + '外部ファイル / 音声未完スキップ' + skippedStd + '本）'
  );
  process.exit(0);
}

writeFileSync(OUTPUT, out, 'utf8');
console.log(
  '[app14 build] wrote ' + resolve(OUTPUT) + '（厳密版' +
  (blocks.length - publishedStd) + '＋公開標準版' + publishedStd +
  '＝計' + blocks.length + '外部ファイル / 音声未完スキップ' + skippedStd + '本）'
);
