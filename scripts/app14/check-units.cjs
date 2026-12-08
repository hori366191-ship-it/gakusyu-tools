#!/usr/bin/env node
/*
 * app14（数学：微分・積分）のステップ定義を静的に点検するスクリプト。
 * テストではなく、単元を増やすときの手元チェック用。
 *
 *   node scripts/app14/check-units.cjs
 *
 * 見るもの:
 *   - ステップIDの重複が0か
 *   - 各ステップの dur が正の整数か
 *   - AUDIO_MS とステップIDの対応（音声が未登録のIDは警告のみ）
 *   - 24事例ラベル（*_EX_LABELS）が各24件・表示幅5以内か
 *   - 標準版（*_std）単元も同様に点検（src/units/std-*.js と index.html の両方から収集）
 *   - 単元ごとのステップ数と設計尺（m:ss）
 * 失敗時は exit 1、成功時は exit 0。
 */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');
const TARGET = path.join(ROOT, 'site', 'app14', 'index.html');

const errors = [];
const warnings = [];
const notes = [];

function fail(msg) { errors.push(msg); }
function warn(msg) { warnings.push(msg); }

/* ---- 文字列・コメントを読み飛ばしながらブロックを取り出す ---- */
function matchBracket(src, openIdx) {
  const open = src[openIdx];
  const close = open === '[' ? ']' : '}';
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
    if (ch === open) depth++;
    else if (ch === close) {
      depth--;
      if (depth === 0) return i;
    }
    i++;
  }
  return -1;
}

function blockOf(src, marker, openCh) {
  const at = src.indexOf(marker);
  if (at < 0) return null;
  const openIdx = src.indexOf(openCh, at + marker.length);
  if (openIdx < 0) return null;
  const end = matchBracket(src, openIdx);
  if (end < 0) return null;
  return { start: openIdx, end, text: src.slice(openIdx, end + 1) };
}

/* 配列リテラルを、要素オブジェクト単位に切り分ける（ネストした {} も追う） */
function splitArrayObjects(text) {
  const out = [];
  let i = 1; /* text[0] === '[' */
  while (i < text.length - 1) {
    const ch = text[i];
    if (ch === '"' || ch === "'" || ch === '`') {
      const q = ch;
      i++;
      while (i < text.length) {
        if (text[i] === '\\') { i += 2; continue; }
        if (text[i] === q) { i++; break; }
        i++;
      }
      continue;
    }
    if (ch === '/' && text[i + 1] === '/') {
      const nl = text.indexOf('\n', i);
      i = nl < 0 ? text.length : nl + 1;
      continue;
    }
    if (ch === '/' && text[i + 1] === '*') {
      const end = text.indexOf('*/', i + 2);
      i = end < 0 ? text.length : end + 2;
      continue;
    }
    if (ch === '{') {
      const end = matchBracket(text, i);
      if (end < 0) break;
      out.push(text.slice(i, end + 1));
      i = end + 1;
      continue;
    }
    i++;
  }
  return out;
}

function parseSteps(src, marker) {
  const b = blockOf(src, marker, '[');
  if (!b) { fail(marker + ' が見つかりません'); return []; }
  return splitArrayObjects(b.text).map((obj) => {
    const idm = obj.match(/\bid:\s*'([^']*)'/);
    const dur = obj.match(/\bdur:\s*([0-9.]+)/);
    const scene = obj.match(/\bscene:\s*([0-9]+)/);
    const voiceAt = obj.match(/\bvoiceAt:\s*([0-9.]+)/);
    const minSlot = obj.match(/\bminSlot:\s*([0-9]+)/);
    return {
      id: idm ? idm[1] : null,
      dur: dur ? Number(dur[1]) : null,
      scene: scene ? Number(scene[1]) : null,
      voiceAt: voiceAt ? Number(voiceAt[1]) : 0,
      minSlot: minSlot ? Number(minSlot[1]) : 0,
      /* 標準版ファイルでは各ステップが unit: 'diff_std' を持つ（標準版単元キーの判定に使う） */
      unit: (obj.match(/\bunit:\s*'([^']*)'/) || [])[1] || null
    };
  });
}

function parseAudioMs(src, quiet) {
  const b = blockOf(src, 'var AUDIO_MS =', '{');
  if (!b) { if (!quiet) fail('AUDIO_MS が見つかりません'); return {}; }
  const map = {};
  const re = /'([A-Za-z0-9_-]+)'\s*:\s*([0-9]+)/g;
  let m;
  while ((m = re.exec(b.text))) map[m[1]] = Number(m[2]);
  return map;
}

/* 表示幅: 全角=1、半角=0.5（'CTスキャン' は5.0として扱う） */
function labelWidth(s) {
  let w = 0;
  for (const ch of s) {
    const cp = ch.codePointAt(0);
    const wide =
      (cp >= 0x1100 && cp <= 0x115f) ||
      (cp >= 0x2e80 && cp <= 0xa4cf) ||
      (cp >= 0xac00 && cp <= 0xd7a3) ||
      (cp >= 0xf900 && cp <= 0xfaff) ||
      (cp >= 0xfe30 && cp <= 0xfe6f) ||
      (cp >= 0xff00 && cp <= 0xff60) ||
      (cp >= 0xffe0 && cp <= 0xffe6) ||
      (cp >= 0x20000 && cp <= 0x3fffd);
    w += wide ? 1 : 0.5;
  }
  return w;
}

function parseLabels(src, marker) {
  const b = blockOf(src, marker, '[');
  if (!b) { fail(marker + ' が見つかりません'); return []; }
  const out = [];
  const re = /'([^']*)'/g;
  let m;
  while ((m = re.exec(b.text))) out.push(m[1]);
  return out;
}

function clock(ms) {
  const total = Math.round(ms / 1000);
  const mm = Math.floor(total / 60);
  const ss = total % 60;
  return mm + ':' + (ss < 10 ? '0' : '') + ss;
}

/* ---- 実行 ---- */
if (!fs.existsSync(TARGET)) {
  console.error('見つかりません: ' + TARGET);
  process.exit(1);
}
const src = fs.readFileSync(TARGET, 'utf8');
/* 外部単元の audioMs ブロックおよび *_AUDIO_MS 変数もすべてマージして点検する */
function parseAllAudioMs(src, quiet) {
  const map = parseAudioMs(src, quiet);
  const reBlock = /(?:\baudioMs:\s*|\bvar\s+[A-Z0-9_]*AUDIO[A-Z0-9_]*\s*=\s*)\{/g;
  let bm;
  while ((bm = reBlock.exec(src))) {
    const openIdx = src.indexOf('{', bm.index);
    const end = matchBracket(src, openIdx);
    if (end < 0) continue;
    const text = src.slice(openIdx, end + 1);
    const re = /'([A-Za-z0-9_-]+)'\s*:\s*([0-9]+)/g;
    let m;
    while ((m = re.exec(text))) map[m[1]] = Number(m[2]);
  }
  return map;
}

const audioMs = parseAllAudioMs(src);

const units = [
  { key: 'diff', label: '微分', steps: parseSteps(src, 'var STEPS_DIFF =') },
  { key: 'integ', label: '積分', steps: parseSteps(src, 'var STEPS_INTEG =') },
  { key: 'quad', label: '二次関数', steps: parseSteps(src, 'var STEPS_QUAD =') },
  { key: 'trig', label: '三角関数', steps: parseSteps(src, 'var STEPS_TRIG =') },
  { key: 'explog', label: '指数・対数', steps: parseSteps(src, 'var STEPS_EXPLOG =') },
  { key: 'seq', label: '数列', steps: parseSteps(src, 'var STEPS_SEQ =') },
  { key: 'limit', label: '極限', steps: parseSteps(src, 'var STEPS_LIMIT =') },
  { key: 'napier', label: 'ネイピア数 e', steps: parseSteps(src, 'var STEPS_NAPIER =') },
  { key: 'prob', label: '確率', steps: parseSteps(src, 'var STEPS_PROB =') },
  { key: 'stat', label: '統計', steps: parseSteps(src, 'var STEPS_STAT =') },
  { key: 'num', label: '整数・暗号', steps: parseSteps(src, 'var STEPS_NUM =') },
  { key: 'logic', label: '論理', steps: parseSteps(src, 'var STEPS_LOGIC =') },
  { key: 'geom', label: '図形と式', steps: parseSteps(src, 'var STEPS_GEOM =') },
  { key: 'vec', label: 'ベクトル', steps: parseSteps(src, 'var STEPS_VEC =') },
  { key: 'conic', label: '2次曲線', steps: parseSteps(src, 'var STEPS_CONIC =') },
  { key: 'complex', label: '複素数', steps: parseSteps(src, 'var STEPS_COMPLEX =') },
  { key: 'matnet', label: '行列・網', steps: parseSteps(src, 'var STEPS_MATNET =') }
];

const seen = new Map();
for (const unit of units) {
  if (!unit.steps.length) { fail(unit.label + ': ステップを1件も読めません'); continue; }
  let total = 0;
  let noAudio = 0;
  for (const st of unit.steps) {
    if (!st.id) { fail(unit.label + ': id の無いステップがあります'); continue; }
    if (seen.has(st.id)) {
      fail('ステップIDが重複: ' + st.id + '（' + seen.get(st.id) + ' と ' + unit.label + '）');
    } else {
      seen.set(st.id, unit.label);
    }
    if (typeof st.dur !== 'number' || !isFinite(st.dur) || st.dur <= 0 ||
      Math.floor(st.dur) !== st.dur) {
      fail(unit.label + ' / ' + st.id + ': dur が正の整数ではありません（' + st.dur + '）');
    }
    if (!Object.prototype.hasOwnProperty.call(audioMs, st.id)) {
      noAudio++;
      warn(unit.label + ' / ' + st.id + ': AUDIO_MS に未登録（音声未生成の可能性）');
    }
    const dur = st.dur || 0;
    let slot = Math.max(dur, (st.voiceAt || 0) * 1000 + (audioMs[st.id] || 0) + 260);
    if (st.minSlot && slot < st.minSlot) slot = st.minSlot;
    total += slot;
  }
  notes.push(
    unit.label + ': ' + unit.steps.length + 'ステップ / 設計尺 ' + clock(total) +
    '（' + Math.round(total / 1000) + '秒）' +
    (noAudio ? ' / 音声未登録 ' + noAudio + '件' : '')
  );
}

/* ---- 標準版（*_std）単元の点検 ---- */
/* 標準版はビルド前の site/app14/src/units/std-*.js に分かれている。
   index.html 側にも取り込まれている分があるため、まず src/units から拾い、
   そこに無いキーだけ index.html から補充する（同じ単元を二重に点検しない）。 */
const UNITS_DIR = path.join(ROOT, 'site', 'app14', 'src', 'units');
const AUDIO_DIR = path.join(ROOT, 'site', 'app14', 'audio', 'nemo');

let audioFiles = null;
function mp3Exists(id) {
  if (!audioFiles) {
    audioFiles = new Set();
    try {
      for (const f of fs.readdirSync(AUDIO_DIR)) {
        if (/\.mp3$/i.test(f)) audioFiles.add(f);
      }
    } catch (e) {
      /* 音声フォルダが無い環境でも点検自体は続ける（欠落は警告で報告） */
    }
  }
  return audioFiles.has(id + '.mp3');
}

function collectStdUnits(text, collected) {
  const re = /var\s+(STEPS_[A-Z0-9_]+_STD)\s*=/g;
  /* STD_AUDIO_MS などの *_AUDIO_MS 変数と audioMs: {...} をまとめて拾う
     （標準版ファイルは var AUDIO_MS を持たないので、その欠落はエラーにしない） */
  const audio = parseAllAudioMs(text, true);
  let m;
  while ((m = re.exec(text))) {
    const steps = parseSteps(text, 'var ' + m[1] + ' =');
    if (!steps.length) continue;
    const km = text.slice(m.index).match(/\bkey:\s*'([A-Za-z0-9_]+_std)'/);
    const key = (steps[0] && steps[0].unit) || (km ? km[1] : m[1].toLowerCase());
    if (collected.has(key)) continue;
    collected.set(key, { key, steps, audio });
  }
}

const stdUnits = new Map();
if (fs.existsSync(UNITS_DIR)) {
  for (const name of fs.readdirSync(UNITS_DIR).sort()) {
    if (!/^std-.*\.js$/.test(name)) continue;
    collectStdUnits(fs.readFileSync(path.join(UNITS_DIR, name), 'utf8'), stdUnits);
  }
}
/* index.html に実際に組み込まれている標準版のキーを集める。
   ビルドは「音声完備」の std-*.js だけを結合するため、src に在っても
   未結合（音声生成待ち）の単元はここに入らない。 */
const bundledStdKeys = new Set();
const indexStd = new Map();
collectStdUnits(src, indexStd);
for (const k of indexStd.keys()) bundledStdKeys.add(k);
for (const unit of stdUnits.values()) unit.bundled = bundledStdKeys.has(unit.key);

if (!stdUnits.size) {
  notes.push('標準版（*_std）単元: 見つかりませんでした');
}
let pendingStd = 0;
for (const unit of stdUnits.values()) {
  let total = 0;
  const noAudio = [];
  const missingMp3 = [];
  for (const st of unit.steps) {
    if (!st.id) { fail(unit.key + ': id の無いステップがあります'); continue; }
    if (seen.has(st.id)) {
      fail('ステップIDが重複: ' + st.id + '（' + seen.get(st.id) + ' と ' + unit.key + '）');
    } else {
      seen.set(st.id, unit.key);
    }
    if (typeof st.dur !== 'number' || !isFinite(st.dur) || st.dur <= 0 ||
      Math.floor(st.dur) !== st.dur) {
      fail(unit.key + ' / ' + st.id + ': dur が正の整数ではありません（' + st.dur + '）');
    }
    const hasLocal = Object.prototype.hasOwnProperty.call(unit.audio, st.id);
    const hasGlobal = Object.prototype.hasOwnProperty.call(audioMs, st.id);
    if (!hasLocal && !hasGlobal) noAudio.push(st.id);
    const audioLen = hasLocal ? unit.audio[st.id] : (hasGlobal ? audioMs[st.id] : 0);
    if (!mp3Exists(st.id)) missingMp3.push(st.id);
    const dur = st.dur || 0;
    let slot = Math.max(dur, (st.voiceAt || 0) * 1000 + audioLen + 260);
    if (st.minSlot && slot < st.minSlot) slot = st.minSlot;
    total += slot;
  }
  if (!unit.bundled) {
    /* index.html に未結合＝音声生成待ち。重複・dur だけ点検し、警告には混ぜない */
    pendingStd++;
    notes.push(
      unit.key + ': 未公開（音声生成待ち）' + unit.steps.length + 'ステップ' +
      (noAudio.length ? ' / AUDIO_MS 未登録 ' + noAudio.length + '件' : '') +
      (missingMp3.length ? ' / MP3 未配置 ' + missingMp3.length + '件' : '')
    );
    continue;
  }
  /* 本番公開分（index.html に結合済み）は厳密版と同じく警告対象にする */
  if (noAudio.length) {
    warn(unit.key + ': AUDIO_MS 未登録 ' + noAudio.length + '件（例: ' +
      noAudio.slice(0, 3).join(', ') + '）');
  }
  if (missingMp3.length) {
    warn(unit.key + ': MP3 未配置 ' + missingMp3.length + '件（例: ' +
      missingMp3.slice(0, 3).join(', ') + '）');
  }
  notes.push(
    unit.key + ': ' + unit.steps.length + 'ステップ / 設計尺 ' + clock(total) +
    '（' + Math.round(total / 1000) + '秒）' +
    (noAudio.length ? ' / 音声未登録 ' + noAudio.length + '件' : '')
  );
}
notes.push('標準版: 本番公開 ' + bundledStdKeys.size + ' 件 / 未公開（音声生成待ち）' + pendingStd + ' 件');

/* AUDIO_MS 側にしか無いID（ステップ未登録）は情報として出す */
const stepIds = new Set(seen.keys());
const audioOnly = Object.keys(audioMs).filter((id) => !stepIds.has(id));
if (audioOnly.length) {
  notes.push('AUDIO_MS のみ（ステップ未登録）: ' + audioOnly.length + '件');
}

/* 24事例ラベル（全16単元） */
const labelSets = [
  { name: 'S6_EX_LABELS（微分）', marker: 'var S6_EX_LABELS =', expect: 24 },
  { name: 'I6_EX_LABELS（積分）', marker: 'var I6_EX_LABELS =', expect: 24 },
  { name: 'Q6_EX_LABELS（二次関数）', marker: 'var Q6_EX_LABELS =', expect: 24 },
  { name: 'TR6_EX_LABELS（三角関数）', marker: 'var TR6_EX_LABELS =', expect: 24 },
  { name: 'EL6_EX_LABELS（指数・対数）', marker: 'var EL6_EX_LABELS =', expect: 24 },
  { name: 'SQ6_EX_LABELS（数列）', marker: 'var SQ6_EX_LABELS =', expect: 24 },
  { name: 'LM6_EX_LABELS（極限）', marker: 'var LM6_EX_LABELS =', expect: 24 },
  { name: 'NP6_EX_LABELS（ネイピア数 e）', marker: 'var NP6_EX_LABELS =', expect: 24 },
  { name: 'PR6_EX_LABELS（確率）', marker: 'var PR6_EX_LABELS =', expect: 24 },
  { name: 'ST6_EX_LABELS（統計）', marker: 'var ST6_EX_LABELS =', expect: 24 },
  { name: 'NM6_EX_LABELS（整数・暗号）', marker: 'var NM6_EX_LABELS =', expect: 24 },
  { name: 'LG6_EX_LABELS（論理）', marker: 'var LG6_EX_LABELS =', expect: 24 },
  { name: 'GM6_EX_LABELS（図形と式）', marker: 'var GM6_EX_LABELS =', expect: 24 },
  { name: 'VC6_EX_LABELS（ベクトル）', marker: 'var VC6_EX_LABELS =', expect: 24 },
  { name: 'CN6_EX_LABELS（2次曲線）', marker: 'var CN6_EX_LABELS =', expect: 24 },
  { name: 'CX6_EX_LABELS（複素数）', marker: 'var CX6_EX_LABELS =', expect: 24 },
  { name: 'MN6_EX_LABELS（行列・網）', marker: 'var MN6_EX_LABELS =', expect: 24 }
];
for (const set of labelSets) {
  const labels = parseLabels(src, set.marker);
  if (labels.length !== set.expect) {
    fail(set.name + ': ' + labels.length + '件（' + set.expect + '件のはず）');
  }
  for (const lb of labels) {
    if (labelWidth(lb) > 5) {
      fail(set.name + ': 「' + lb + '」が表示幅5を超えています（' + labelWidth(lb) + '）');
    }
  }
  notes.push(set.name + ': ' + labels.length + '件');
}

/* ---- 結果 ---- */
const out = [];
for (const n of notes) out.push('  ' + n);
if (warnings.length) {
  out.push('');
  out.push('警告 ' + warnings.length + '件:');
  for (const w of warnings) out.push('  ! ' + w);
}
if (errors.length) {
  out.push('');
  out.push('エラー ' + errors.length + '件:');
  for (const e of errors) out.push('  x ' + e);
}
console.log('app14 ステップ点検 (' + path.relative(ROOT, TARGET) + ')');
console.log(out.join('\n'));
console.log('');
console.log(errors.length ? 'NG（' + errors.length + '件）' : 'OK');
process.exit(errors.length ? 1 : 0);
