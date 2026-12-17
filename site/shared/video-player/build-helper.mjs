#!/usr/bin/env node
/*
 * 共有動画プレイヤー基盤（site/shared/video-player）の共通ビルダー。
 *
 *   正本: player-shell.html + player-base.css + player-core.js + player-ui.js
 *         + アプリ固有 src/theme.css, src/app-config.js, src/plugin.js(任意),
 *           src/episodes/*.js
 *   生成物: <appDir>/index.html（直接編集しない）
 *
 * アプリ側 build.mjs は本モジュールの buildApp({...}) を呼ぶ薄いスクリプトにする。
 * CLI オプションは従来どおり --check / --include-drafts に対応する。
 */
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SHARED_DIR = dirname(fileURLToPath(import.meta.url));

export const CSS_MARKERS = ['/*__PLAYER_BASE_CSS__*/', '/*__APP_THEME_CSS__*/'];
export const JS_MARKERS = [
  '/*__APP_CONFIG_JS__*/',
  '/*__PLAYER_CORE_JS__*/',
  '/*__PLAYER_UI_JS__*/',
  '/*__APP_PLUGIN_JS__*/',
  '/*__APP_CONTENT_JS__*/'
];
const ANY_MARKER_RE = /\/\*__[A-Z0-9_]+__\*\//;

/* 波括弧ブロックの終端を返す簡易スキャナ（文字列・コメントを読み飛ばす） */
export function matchBrace(src, openIdx) {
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
export function extractStepIds(src) {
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
export function extractAudioMs(src) {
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
export function judgeEpisodeFile(src, audioDir) {
  const ids = extractStepIds(src);
  if (!ids.length) return { ok: true, ids, missing: [] };
  const audio = extractAudioMs(src);
  const missing = [];
  for (const id of ids) {
    const ms = audio[id];
    if (!(Number.isInteger(ms) && ms > 0)) {
      missing.push(id + '(AUDIO_MS)');
    } else if (!existsSync(join(audioDir, id + '.mp3'))) {
      missing.push(id + '(mp3)');
    }
  }
  return { ok: missing.length === 0, ids, missing };
}

function readText(path) {
  return readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
}

function replaceMarkerOnce(text, marker, content, fail) {
  const parts = text.split(marker);
  if (parts.length !== 2) {
    fail('shell must contain exactly one ' + marker + ' marker (found ' + (parts.length - 1) + ')');
  }
  return parts[0] + '\n' + content + '\n' + parts[1];
}

export function buildApp(opts) {
  const {
    appDir,
    srcDir = join(appDir, 'src'),
    output = join(appDir, 'index.html'),
    audioDir = join(appDir, 'audio'),
    episodesDir = join(srcDir, 'episodes'),
    episodeLabel = 'episodes',
    themeCssPath = join(srcDir, 'theme.css'),
    appConfigPath = join(srcDir, 'app-config.js'),
    pluginPath = join(srcDir, 'plugin.js'),
    pluginFiles = null,
    extraContentFiles = [],
    skipIncompleteIf = null,
    allowMarkersInEpisodes = false,
    notify = null,
    shellPath = join(SHARED_DIR, 'player-shell.html'),
    baseCssPath = join(SHARED_DIR, 'player-base.css'),
    coreJsPath = join(SHARED_DIR, 'player-core.js'),
    uiJsPath = join(SHARED_DIR, 'player-ui.js'),
    slots = {},
    logPrefix = '[app build]',
    argv = process.argv
  } = opts || {};

  function fail(msg) {
    console.error(logPrefix + ' ' + msg);
    process.exit(1);
  }
  function emit(kind, info) {
    if (typeof notify === 'function') {
      try { notify(kind, info); } catch (e) { /* noop */ }
      return;
    }
    if (kind === 'progress') {
      if (info.skippedDrafts) {
        console.log(logPrefix + ' 音声未完スキップ ' + info.skippedDrafts + ' 件 / 結合 ' + info.includedCount + ' 件');
        for (const s of info.skippedNames) console.log('  - skip ' + s);
      } else {
        console.log(logPrefix + ' 結合 ' + info.includedCount + ' 件 / 音声未完スキップ 0 件' +
          (info.draftIncluded ? '（--include-drafts で下書き ' + info.draftIncluded + ' 件を含む）' : ''));
      }
    } else if (kind === 'up-to-date') {
      console.log(logPrefix + ' index.html is up to date（結合 ' + info.includedCount +
        ' 件 / 音声未完スキップ ' + info.skippedDrafts + ' 件）');
    } else if (kind === 'written') {
      console.log(logPrefix + ' wrote ' + resolve(info.output) + '（結合 ' + info.includedCount +
        ' 件 / 音声未完スキップ ' + info.skippedDrafts + ' 件）');
    }
  }

  const checkOnly = argv.includes('--check');
  const includeDrafts = argv.includes('--include-drafts');

  for (const [label, p] of [
    ['shell', shellPath], ['player-base.css', baseCssPath], ['player-core.js', coreJsPath],
    ['player-ui.js', uiJsPath], ['theme.css', themeCssPath], ['app-config.js', appConfigPath]
  ]) {
    if (!existsSync(p)) fail(label + ' not found: ' + p);
  }

  let shell = readText(shellPath);
  const baseCss = readText(baseCssPath);
  const themeCss = readText(themeCssPath);
  const appConfig = readText(appConfigPath);
  const coreJs = readText(coreJsPath);
  const uiJs = readText(uiJsPath);
  let pluginJs = '';
  if (Array.isArray(pluginFiles) && pluginFiles.length) {
    pluginJs = pluginFiles.map((p, idx) => {
      if (!existsSync(p)) fail('plugin file not found: ' + p);
      return '  /* ==== plugin: ' + p.split(/[\\/]/).pop() + ' ==== */\n' + readText(p).replace(/\s+$/, '');
    }).join('\n\n');
  } else {
    pluginJs = existsSync(pluginPath) ? readText(pluginPath) : '';
  }

  /* アプリ固有 JS の構文検証（実行しない） */
  for (const [name, src] of [['app-config.js', appConfig], ['plugin.js', pluginJs]]) {
    if (!src.trim()) continue;
    try {
      new Function(src);
    } catch (e) {
      fail(name + ': syntax error: ' + (e && e.message ? e.message : String(e)));
    }
  }

  /* src/episodes/*.js をファイル名順に読む（独立した断片のみ。サブディレクトリは見ない） */
  const episodeFiles = existsSync(episodesDir)
    ? readdirSync(episodesDir, { withFileTypes: true })
        .filter((d) => d.isFile() && d.name.endsWith('.js'))
        .map((d) => d.name)
        .sort()
    : [];

  const blocks = [];
  let skippedDrafts = 0;
  const skippedNames = [];
  let includedCount = 0;
  let draftIncluded = 0;

  for (const name of episodeFiles) {
    const path = join(episodesDir, name);
    const src = readText(path);
    if (!allowMarkersInEpisodes && ANY_MARKER_RE.test(src)) fail(name + ': fragment must not contain build markers');
    /* 構文検証のみ（実行しない）。失敗したらファイル名付きで止める */
    try {
      new Function(src);
    } catch (e) {
      fail(name + ': syntax error: ' + (e && e.message ? e.message : String(e)));
    }
    const verdict = judgeEpisodeFile(src, audioDir);
    if (!verdict.ok) {
      const shouldSkip = (typeof skipIncompleteIf === 'function') ? !!skipIncompleteIf(name, verdict) : true;
      if (shouldSkip && !includeDrafts) {
        skippedDrafts++;
        skippedNames.push(name + '（' + verdict.missing.slice(0, 3).join(', ') +
          (verdict.missing.length > 3 ? ' ほか' : '') + '）');
        continue;
      }
      if (shouldSkip && includeDrafts) {
        draftIncluded++;
        if (typeof notify !== 'function') {
          console.log(logPrefix + ' --include-drafts: 結合 ' + name +
            '（音声未完: ' + verdict.missing.slice(0, 3).join(', ') +
            (verdict.missing.length > 3 ? ' ほか' : '') + '）');
        }
      }
    }
    includedCount++;
    const body = src.replace(/\s+$/, '');
    blocks.push('  // ==== ' + episodeLabel + '/' + name + ' ====\n' + body);
  }

  for (const extraPath of (extraContentFiles || [])) {
    if (!extraPath || !existsSync(extraPath)) fail('extra content file not found: ' + extraPath);
    const exSrc = readText(extraPath);
    if (ANY_MARKER_RE.test(exSrc)) fail(extraPath.split(/[\\/]/).pop() + ': fragment must not contain build markers');
    try {
      new Function(exSrc);
    } catch (e) {
      fail(extraPath.split(/[\\/]/).pop() + ': syntax error: ' + (e && e.message ? e.message : String(e)));
    }
    blocks.push('  // ==== ' + extraPath.split(/[\\/]/).pop() + ' ====\n' + exSrc.replace(/\s+$/, ''));
  }

  emit('progress', {
    includedCount: includedCount, skippedDrafts: skippedDrafts, skippedNames: skippedNames,
    draftIncluded: draftIncluded, output: output, blocks: blocks, episodeFiles: episodeFiles
  });

  const contentJs = blocks.length ? blocks.join('\n\n') : '';

  /* CSS / JS マーカー結合 */
  shell = replaceMarkerOnce(shell, CSS_MARKERS[0], baseCss, fail);
  shell = replaceMarkerOnce(shell, CSS_MARKERS[1], themeCss, fail);
  shell = replaceMarkerOnce(shell, JS_MARKERS[0], appConfig, fail);
  shell = replaceMarkerOnce(shell, JS_MARKERS[1], coreJs, fail);
  shell = replaceMarkerOnce(shell, JS_MARKERS[2], uiJs, fail);
  shell = replaceMarkerOnce(shell, JS_MARKERS[3], pluginJs, fail);
  shell = replaceMarkerOnce(shell, JS_MARKERS[4], contentJs, fail);

  /* 結合後スクリプト全体の構文検証 */
  const scriptBody = [appConfig, coreJs, uiJs, pluginJs, contentJs].join('\n');
  try {
    new Function("(function () {\n'use strict';\n" + scriptBody + '\n})');
  } catch (e) {
    fail('combined script: syntax error: ' + (e && e.message ? e.message : String(e)));
  }

  /* スロット置換 */
  let out = shell.replace(/\{\{([A-Z0-9_]+)\}\}/g, (all, key) => {
    if (Object.prototype.hasOwnProperty.call(slots, key)) {
      return String(slots[key] == null ? '' : slots[key]);
    }
    fail('slot value missing for ' + all);
    return all;
  });
  if (out.includes('{{') && /\{\{[A-Z0-9_]+\}\}/.test(out)) fail('unreplaced slot placeholder remains');

  if (checkOnly) {
    if (!existsSync(output)) fail('index.html not found (run build first)');
    const current = readText(output);
    if (current !== out) {
      fail('index.html is out of date (run: node ' + resolve(process.argv[1]).replace(/\\/g, '/') + ')');
    }
    emit('up-to-date', {
      includedCount: includedCount, skippedDrafts: skippedDrafts, skippedNames: skippedNames,
      draftIncluded: draftIncluded, output: output, blocks: blocks, episodeFiles: episodeFiles
    });
    process.exit(0);
  }

  writeFileSync(output, out, 'utf8');
  emit('written', {
    includedCount: includedCount, skippedDrafts: skippedDrafts, skippedNames: skippedNames,
    draftIncluded: draftIncluded, output: output, blocks: blocks, episodeFiles: episodeFiles
  });
  process.exit(0);
}
