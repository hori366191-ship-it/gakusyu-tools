#!/usr/bin/env node
/*
 * app16「学問小話」エピソード静的検証（動画制作ガイドライン ゲート1〜2 の自動点検）
 *
 *   node scripts/app16/check-episodes.cjs
 *
 * 点検項目:
 *   1. site/app16/src/episodes/*.js の構文チェック
 *   2. ステップ ID の重複チェック
 *   3. audio/<id>.mp3 の実在確認
 *   4. audioMs と docs/app16-scripts/*-pauses.json の実測乖離 ±300ms 以内（全エピソード自動読込）
 *   5. ms <= audioMs（末尾無音フリーズ 0 件）
 *   6. msOnly = 0（各ステップ描画が実音声進捗 p を参照し、Cue の二重イージングがない）
 *   7. node site/app16/build.mjs --check の整合（exit 0）
 *   8. スモーク実行: 各ステップの enter/tick/draw をダミー Canvas で p=0.05/0.50/0.93 実行
 *
 * 異常があれば非ゼロ終了する。
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { spawnSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..', '..');
const EP_DIR = path.join(ROOT, 'site', 'app16', 'src', 'episodes');
const AUDIO_DIR = path.join(ROOT, 'site', 'app16', 'audio');
const PAUSES_DIR = path.join(ROOT, 'docs', 'app16-scripts');
const BUILD_MJS = path.join(ROOT, 'site', 'app16', 'build.mjs');

const failures = [];
function fail(msg) { failures.push(msg); }
function ok(msg) { console.log('  OK  ' + msg); }

function makeFakeCtx() {
  const grad = { addColorStop() {} };
  const base = {
    globalAlpha: 1,
    measureText(s) { return { width: String(s).length * 19 }; },
    createLinearGradient() { return grad; },
    createRadialGradient() { return grad; },
    createPattern() { return null; }
  };
  return new Proxy(base, {
    get(target, prop) {
      if (prop in target) return target[prop];
      if (typeof prop === 'string' && prop.startsWith('create')) return () => grad;
      return function () {};
    },
    set(target, prop, value) { target[prop] = value; return true; }
  });
}

function main() {
  console.log('[check-episodes] app16 episode static checks');

  if (!fs.existsSync(EP_DIR)) {
    fail('episodes dir not found: ' + EP_DIR);
    return finish();
  }
  const files = fs.readdirSync(EP_DIR, { withFileTypes: true })
    .filter((d) => d.isFile() && d.name.endsWith('.js'))
    .map((d) => d.name)
    .sort();
  if (!files.length) {
    fail('no episode files in ' + EP_DIR);
    return finish();
  }

  const pauseMap = {};
  if (fs.existsSync(PAUSES_DIR)) {
    const pauseFiles = fs.readdirSync(PAUSES_DIR)
      .filter((f) => f.endsWith('-pauses.json'))
      .sort();
    for (const pf of pauseFiles) {
      try {
        const pz = JSON.parse(fs.readFileSync(path.join(PAUSES_DIR, pf), 'utf8'));
        if (pz && Array.isArray(pz.steps)) {
          for (const s of pz.steps) pauseMap[s.id] = s;
        }
      } catch (e) {
        fail('failed to parse pauses json ' + pf + ': ' + (e && e.message ? e.message : String(e)));
      }
    }
  }
  const hasPauseData = Object.keys(pauseMap).length > 0;

  const allIds = [];
  const episodes = [];

  for (const name of files) {
    const file = path.join(EP_DIR, name);
    const src = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');

    /* 1. 構文チェック */
    try {
      new Function(src);
      ok(name + ': syntax');
    } catch (e) {
      fail(name + ': syntax error: ' + (e && e.message ? e.message : String(e)));
      continue;
    }

    /* 6. 静的: 描画関数が p を参照（msOnly=0）／Cue 二重イージング禁止 */
    const drawFns = [...src.matchAll(/function\s+(d_[A-Za-z0-9_]+)\s*\(\s*ctx\s*,\s*p\b/g)];
    if (!drawFns.length) {
      fail(name + ': no draw functions (function d_...(ctx, p))');
    }
    let msOnly = 0;
    for (const m of drawFns) {
      const from = m.index;
      const next = src.indexOf('\n  function ', from + 10);
      const body = src.slice(from, next < 0 ? src.length : next);
      if (!/\bCue\s*\(\s*p\b/.test(body) && !/[^A-Za-z_]p\b/.test(body.replace(m[0], ''))) {
        msOnly++;
        fail(name + ': draw function ' + m[1] + ' does not use progress p (msOnly)');
      }
    }
    if (msOnly === 0) ok(name + ': msOnly = 0 (' + drawFns.length + ' draw fns use p)');

    const doubleEase = [...src.matchAll(/Cue\s*\(\s*ease(?:OutCubic|InOutCubic|Out|In)?\s*\(\s*Cue\s*\(/g)];
    if (doubleEase.length) {
      fail(name + ': double-eased Cue found (' + doubleEase.length + ')');
    } else {
      ok(name + ': no double-eased Cue');
    }
    if (/\bms\s*\/\s*(?:dur|DUR|duration|fakeDur)\b/.test(src)) {
      fail(name + ': ms / 仮尺 fallback found');
    }

    /* 実行して登録内容を取得 */
    let registered = null;
    const sandbox = {
      registerEpisode(ep) { registered = ep; },
      window: {},
      clamp(v, a, b) { return v < a ? a : (v > b ? b : v); },
      lerp(a, b, t) { return a + (b - a) * t; },
      easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); },
      easeInOutCubic(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; },
      FONT: 'sans-serif',
      TITLE_FONT: 'serif',
      REDUCED: true,
      LOGICAL_W: 1280,
      LOGICAL_H: 720,
      fsAxis() { return 18; },
      fsNote() { return 19; },
      fsValue() { return 23; },
      fsTitle() { return 27; },
      performance: { now() { return 0; } }
    };
    sandbox.window = sandbox;
    try {
      vm.runInNewContext(src, sandbox, { filename: name });
    } catch (e) {
      fail(name + ': runtime error on load: ' + (e && e.stack ? e.stack : String(e)));
      continue;
    }
    if (!registered) {
      fail(name + ': registerEpisode was not called');
      continue;
    }
    episodes.push({ name, src, ep: registered });

    const steps = Array.isArray(registered.steps) ? registered.steps : [];
    if (!steps.length) { fail(name + ': no steps'); continue; }

    /* 2. ID 重複 */
    const ids = steps.map((s) => String(s.id || ''));
    const seen = new Set();
    for (const id of ids) {
      if (!id) { fail(name + ': step with empty id'); continue; }
      if (seen.has(id)) fail(name + ': duplicate step id ' + id);
      seen.add(id);
      allIds.push(id);
    }
    ok(name + ': ' + steps.length + ' steps, unique ids');

    const audioMs = registered.audioMs || {};
    let missingAudio = 0, msOver = 0, drift = 0, missingHook = 0, drawMissing = 0;

    /* KG_DRAW マップに描画関数があるか */
    for (const s of steps) {
      if (!ids.includes(s.id)) continue;
      /* 3. mp3 実在 */
      const mp3 = path.join(AUDIO_DIR, s.id + '.mp3');
      if (!fs.existsSync(mp3)) {
        missingAudio++;
        fail(name + ': missing audio file audio/' + s.id + '.mp3');
      }
      /* audioMs が整数で登録済み */
      const am = audioMs[s.id];
      if (!(Number.isInteger(am) && am > 0)) {
        fail(name + ': audioMs missing/invalid for ' + s.id);
      } else if (pauseMap[s.id]) {
        /* 4. 実測値との乖離 ±300ms */
        const d = Math.abs(am - pauseMap[s.id].audio_ms);
        if (d > 300) {
          drift++;
          fail(name + ': audioMs drift ' + d + 'ms for ' + s.id + ' (ep=' + am + ', pauses=' + pauseMap[s.id].audio_ms + ')');
        }
      } else if (hasPauseData) {
        fail(name + ': ' + s.id + ' not found in pauses json');
      }
      /* 5. ms <= audioMs */
      if (!(typeof s.ms === 'number' && s.ms > 0)) {
        fail(name + ': ms missing/invalid for ' + s.id);
      } else if (Number.isInteger(am) && s.ms > am) {
        msOver++;
        fail(name + ': ms (' + s.ms + ') > audioMs (' + am + ') for ' + s.id);
      }
      /* enter/tick 定義 */
      if (typeof s.enter !== 'function' || typeof s.tick !== 'function') {
        missingHook++;
        fail(name + ': step lacks enter()/tick() for ' + s.id);
      }
    }
    /* KG_DRAW のキー網羅 */
    const drawKeys = new Set([...src.matchAll(/'([A-Za-z0-9_-]+)'\s*:\s*(d_[A-Za-z0-9_]+)/g)].map((m) => m[1]));
    for (const s of steps) {
      if (!drawKeys.has(s.id)) {
        drawMissing++;
        fail(name + ': no KG_DRAW entry for ' + s.id);
      }
    }
    if (!missingAudio) ok(name + ': all audio/<id>.mp3 exist');
    if (!msOver) ok(name + ': ms <= audioMs for all steps');
    if (!drift && hasPauseData) ok(name + ': audioMs within ±300ms of pauses json');
    if (!missingHook) ok(name + ': all steps define enter()/tick()');
    if (!drawMissing) ok(name + ': all steps have draw entry');

    /* 8. スモーク実行 */
    if (typeof registered.draw !== 'function') {
      fail(name + ': episode has no draw(ctx, ds)');
    } else {
      const ctx = makeFakeCtx();
      let drawErrors = 0;
      for (const s of steps) {
        try {
          if (s.enter) s.enter();
          for (const p of [0.05, 0.5, 0.93]) {
            s.tick(p, p * s.ms);
            registered.draw(ctx, {
              p, elapsed: p * s.ms, ms: p * s.ms, step: s, stepId: s.id,
              stepIndex: 0, episode: registered, ep: registered, total: 7,
              state: null, voiceScale: 1, mode: 'playing'
            });
          }
        } catch (e) {
          drawErrors++;
          fail(name + ': smoke draw error at ' + s.id + ': ' + (e && e.message ? e.message : String(e)));
        }
      }
      if (!drawErrors) ok(name + ': smoke draw (p=0.05/0.50/0.93) no runtime errors');
    }
  }

  /* 全ファイル横断の ID 重複 */
  const globalSeen = new Set();
  for (const id of allIds) {
    if (globalSeen.has(id)) fail('cross-file duplicate step id ' + id);
    globalSeen.add(id);
  }

  /* 7. build.mjs --check */
  const build = spawnSync(process.execPath, [BUILD_MJS, '--check'], { cwd: ROOT, encoding: 'utf8' });
  if (build.status !== 0) {
    fail('build.mjs --check failed: ' + ((build.stderr || '') + (build.stdout || '')).trim());
  } else {
    ok('build.mjs --check up to date');
  }

  console.log('[check-episodes] episodes: ' + episodes.length + ' / steps: ' + allIds.length);
  return finish();
}

function finish() {
  if (failures.length) {
    console.error('\n[check-episodes] FAILED (' + failures.length + ')');
    for (const f of failures) console.error('  NG  ' + f);
    process.exit(1);
  }
  console.log('\n[check-episodes] PASSED');
  process.exit(0);
}

main();
