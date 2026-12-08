#!/usr/bin/env node
/*
 * design-lab/app14-v2 のビルド（ローカル試作版）。
 *
 *   正本: src/template.html と src/units/*.js
 *   生成物: index.html（直接編集しない）
 *
 * site/app14/build.mjs をベースに、出力先だけを design-lab/app14-v2/index.html に変えたもの。
 * src/units/*.js は「独立した断片」で、それぞれが registerExternalUnit({...}) を
 * 呼ぶだけのコードを書く。このスクリプトがファイル名順にテンプレートの
 * マーカー行 `/*__EXTERNAL_UNITS__*\/` へ差し込み、index.html を書き出す。
 *
 * 使い方:
 *   node design-lab/app14-v2/build.mjs           # index.html を生成
 *   node design-lab/app14-v2/build.mjs --check   # 生成結果が index.html と一致するか確認（不一致は exit 1）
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
  console.error('[app14-v2 build] ' + msg);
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

const blocks = [];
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
  const body = src.replace(/\s+$/, '');
  blocks.push('  // ==== units/' + name + ' ====\n' + body);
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
    fail('index.html is out of date (run: node design-lab/app14-v2/build.mjs)');
  }
  console.log('[app14-v2 build] index.html is up to date (' + unitFiles.length + ' unit file(s))');
  process.exit(0);
}

writeFileSync(OUTPUT, out, 'utf8');
console.log(
  '[app14-v2 build] wrote ' + resolve(OUTPUT) + ' (' + unitFiles.length + ' unit file(s))'
);
