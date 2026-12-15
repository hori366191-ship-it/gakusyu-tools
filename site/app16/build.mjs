#!/usr/bin/env node
/*
 * site/app16（学問小話）のビルド。
 *
 *   正本: src/template.html と src/episodes/*.js
 *   生成物: index.html（直接編集しない）
 *
 * src/episodes/*.js は「独立した断片」で、それぞれが registerEpisode({...}) を
 * 呼ぶだけのコードを書く。このスクリプトがファイル名順にテンプレートの
 * マーカー行 `/*__EXTERNAL_EPISODES__*\/` へ差し込み、index.html を書き出す。
 *
 * 使い方:
 *   node site/app16/build.mjs                     # index.html を生成
 *   node site/app16/build.mjs --check             # 生成結果が index.html と一致するか確認（不一致は exit 1）
 *   node site/app16/build.mjs --include-drafts    # 音声未完のエピソードも結合する
 *
 * 音声完備の判定（--include-drafts なしの既定）:
 *   (a) ファイル内の全ステップID（id と speech を持つもの）が audioMs / AUDIO_MS に
 *       正の整数で登録されている
 *   (b) audio/<id>.mp3 がすべて実在する
 *   どちらかを満たさないファイルは構文検証だけ通して結合をスキップする。
 *   src/episodes/ が空でもエラー終了せず、正常に index.html を生成する。
 */
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const TEMPLATE = join(HERE, 'src', 'template.html');
const EPISODES_DIR = join(HERE, 'src', 'episodes');
const AUDIO_DIR = join(HERE, 'audio');
const OUTPUT = join(HERE, 'index.html');

const MARKER = '/*__EXTERNAL_EPISODES__*/';
const checkOnly = process.argv.includes('--check');
const includeDrafts = process.argv.includes('--include-drafts');

function fail(msg) {
  console.error('[app16 build] ' + msg);
  process.exit(1);
}

if (!existsSync(TEMPLATE)) fail('template not found: ' + TEMPLATE);

const template = readFileSync(TEMPLATE, 'utf8').replace(/\r\n/g, '\n');

const markerLines = template.split('\n').filter((l) => l.includes(MARKER));
if (markerLines.length !== 1) {
  fail('template must contain exactly one ' + MARKER + ' line (found ' + markerLines.length + ')');
}

/* src/episodes/*.js をファイル名順に読む（独立した断片のみ。サブディレクトリは見ない） */
const episodeFiles = existsSync(EPISODES_DIR)
  ? readdirSync(EPISODES_DIR, { withFileTypes: true })
      .filter((d) => d.isFile() && d.name.endsWith('.js'))
      .map((d) => d.name)
      .sort()
  : [];

/* 波括弧ブロックの終端を返す簡易スキャナ（文字列・コメントを読み飛ばす） */
function matchBrace(src, openIdx) {
  let depth = 0;
  let i = openIdx;
  while (i < src.length) {
    const ch = src[i];
    if (ch === '"' || ch === "'" || ch === '`') {
      const quote = ch;
      i++;
      while (i < src.length) {
        if (src[i] === '\\') { i += 2; continue; }
        if (src[i] === quote) { i++; break; }
        i++;
      }
      continue;
    }
    if (ch === '/' && src[i + 1] === '/') {
      const nl = src.indexOf('\n', i + 2);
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

/* audioMs / AUDIO_MS: { ... } の実測値（ms）をまとめて拾う */
function extractAudioMs(src) {
  const map = {};
  const re = /(?:\baudioMs\s*:\s*|\b[A-Z0-9_]*AUDIO_MS\s*[:=]\s*)\{/g;
  let bm;
  while ((bm = re.exec(src))) {
    const openIdx = src.indexOf('{', bm.index);
    const end = matchBrace(src, openIdx);
    if (end < 0) continue;
    const text = src.slice(openIdx, end + 1);
    const pair = /['"]?([A-Za-z0-9_-]+)['"]?\s*:\s*([0-9]+)/g;
    let m;
    while ((m = pair.exec(text))) map[m[1]] = Number(m[2]);
  }
  return map;
}

/* エピソードが「公開可能（音声完備）」かを判定する。不足があれば理由も返す */
function judgeEpisodeFile(src) {
  const ids = extractStepIds(src);
  if (!ids.length) return { ok: true, ids, missing: [] };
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
let skippedDrafts = 0;
const skippedNames = [];
let includedCount = 0;
let draftIncluded = 0;

for (const name of episodeFiles) {
  const path = join(EPISODES_DIR, name);
  const src = readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
  if (src.includes(MARKER)) fail(name + ': fragment must not contain ' + MARKER);
  /* 構文検証のみ（実行しない）。失敗したらファイル名付きで止める */
  try {
    new Function(src);
  } catch (e) {
    fail(name + ': syntax error: ' + (e && e.message ? e.message : String(e)));
  }
  const verdict = judgeEpisodeFile(src);
  if (!verdict.ok) {
    if (!includeDrafts) {
      skippedDrafts++;
      skippedNames.push(name + '（' + verdict.missing.slice(0, 3).join(', ') +
        (verdict.missing.length > 3 ? ' ほか' : '') + '）');
      continue;
    }
    draftIncluded++;
    console.log('[app16 build] --include-drafts: 結合 ' + name +
      '（音声未完: ' + verdict.missing.slice(0, 3).join(', ') +
      (verdict.missing.length > 3 ? ' ほか' : '') + '）');
  }
  includedCount++;
  const body = src.replace(/\s+$/, '');
  blocks.push('  // ==== episodes/' + name + ' ====\n' + body);
}

if (skippedDrafts) {
  console.log('[app16 build] 音声未完スキップ ' + skippedDrafts + ' 件 / 結合 ' + includedCount + ' 件');
  for (const s of skippedNames) console.log('  - skip ' + s);
} else {
  console.log('[app16 build] 結合 ' + includedCount + ' 件 / 音声未完スキップ 0 件' +
    (draftIncluded ? '（--include-drafts で下書き ' + draftIncluded + ' 件を含む）' : ''));
}

const replacement = blocks.length ? blocks.join('\n\n') : null;
const out = template
  .split('\n')
  .map((line) => {
    if (line.includes(MARKER)) return replacement;
    return line;
  })
  .filter((line) => line !== null)
  .join('\n');

if (out.includes(MARKER)) fail('marker was not replaced');

if (checkOnly) {
  if (!existsSync(OUTPUT)) fail('index.html not found (run build first)');
  const current = readFileSync(OUTPUT, 'utf8').replace(/\r\n/g, '\n');
  if (current !== out) {
    fail('index.html is out of date (run: node site/app16/build.mjs)');
  }
  console.log('[app16 build] index.html is up to date（結合 ' + includedCount +
    ' 件 / 音声未完スキップ ' + skippedDrafts + ' 件）');
  process.exit(0);
}

writeFileSync(OUTPUT, out, 'utf8');
console.log('[app16 build] wrote ' + resolve(OUTPUT) + '（結合 ' + includedCount +
  ' 件 / 音声未完スキップ ' + skippedDrafts + ' 件）');
