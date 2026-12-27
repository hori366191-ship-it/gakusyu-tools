/**
 * app19 ジムノペディ第1番（フェルトピアノ音源エンジン＋単独試聴ページ）回帰テスト
 * - 全78小節・455ノート・33ユニーク鍵盤・声部数の原典整合
 * - 冒頭フェードイン無し（m.1 G2 即時非ゼロ開始）・1番D major終止・2番D minor終結
 * - ルバート込みタイムマップの総演奏時間と単調増加
 * - 低音/中音/高音 PCM 合成およびステレオ書斎 IR の品質（NaN無し・クリップ無し・末尾減衰）
 * - プレイヤー API 状態遷移・試聴HTMLの非module読込および構文検証
 *
 * 実行: node --test scripts/tests/app19-gymnopedie.test.cjs
 */
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..', '..');
const ENGINE_PATH = path.join(ROOT, 'site-src', 'app19', 'web', 'gymnopedie.js');
const PREVIEW_PATH = path.join(ROOT, 'design-lab', 'app19-gymnopedie-preview.html');

const engine = require(ENGINE_PATH);

test('楽譜メタと全455ノートが原典（78小節・33鍵盤・声部数）と完全一致する', () => {
  const { SCORE_META, SCORE_NOTES } = engine;
  assert.equal(SCORE_META.bars, 78);
  assert.equal(SCORE_META.beats, 234);
  assert.equal(SCORE_NOTES.length, 455);
  assert.equal(SCORE_META.uniqueMidis.length, 33);
  assert.equal(Math.min(...SCORE_META.uniqueMidis), 33);
  assert.equal(Math.max(...SCORE_META.uniqueMidis), 81);
  assert.deepEqual(SCORE_META.voiceCounts, { bass: 82, chord: 257, melody: 116 });

  for (const n of SCORE_NOTES) {
    assert.equal(Array.isArray(n), true);
    assert.equal(n.length, 4);
    assert.ok(n[0] >= 0 && n[0] < 234, 'beat 範囲内');
    assert.ok(n[1] >= 1 && n[1] <= 9, 'dur 範囲内');
    assert.ok(n[2] >= 33 && n[2] <= 81, 'midi 範囲内');
    assert.ok(n[3] === 0 || n[3] === 1 || n[3] === 2, 'voiceCode 範囲内');
  }
});

test('冒頭フェードイン無しのm.1 G2開始、1番D major終止、最終m.78 D minor終結', () => {
  const tl = engine.buildTimeline(72);
  const first = tl.events[0];
  assert.equal(first.bar, 1);
  assert.equal(first.beat, 0);
  assert.equal(first.midi, 43); // G2
  assert.equal(first.voice, 0); // bass
  assert.ok(first.startSec >= 0 && first.startSec <= 0.02, `1音目開始時刻が0付近: ${first.startSec}`);
  assert.ok(first.gain >= 0.25, `冒頭フェードイン無しの明瞭なゲイン: ${first.gain}`);

  // 1番括弧終止 m.39（beat 114）は D major（F#4=66 を含み F4=65 を含まない）
  const bar39Midis = new Set(engine.SCORE_NOTES.filter(n => n[0] >= 114 && n[0] < 117).map(n => n[2]));
  assert.equal(bar39Midis.has(66), true, 'm.39 に F#4(66) が含まれる');
  assert.equal(bar39Midis.has(65), false, 'm.39 に F4(65) は含まれない');

  // 最終小節 m.78（beat 231）は D minor（F4=65 を含み F#4=66 を含まない）
  const bar78Midis = new Set(engine.SCORE_NOTES.filter(n => n[0] >= 231).map(n => n[2]));
  assert.equal(bar78Midis.has(65), true, 'm.78 に F4(65) が含まれる');
  assert.equal(bar78Midis.has(66), false, 'm.78 に F#4(66) は含まれない');
  assert.equal(bar78Midis.has(38), true, 'm.78 に低音 D2(38) が含まれる');
  assert.equal(bar78Midis.has(74), true, 'm.78 に主旋律 D5(74) が含まれる');

  // タイ持続音（m.9 F#4, m.19 E4, m.25 D5, m.30 D5）が小節跨ぎで途切れず伸びる
  const tiedTargets = [
    { beat: 24, midi: 66, minEndBeat: 36 },  // m.9-12 F#4
    { beat: 54, midi: 64, minEndBeat: 63 },  // m.19-21 E4
    { beat: 72, midi: 74, minEndBeat: 77 },  // m.25-26 D5
    { beat: 87, midi: 74, minEndBeat: 92 },  // m.30-31 D5
    { beat: 141, midi: 66, minEndBeat: 153 }, // m.48-51 F#4
    { beat: 171, midi: 64, minEndBeat: 180 }, // m.58-60 E4
  ];
  for (const t of tiedTargets) {
    const ev = tl.events.find(e => e.beat === t.beat && e.midi === t.midi && e.voice === 2);
    assert.ok(ev, `タイ対象イベント存在: beat=${t.beat}, midi=${t.midi}`);
    assert.ok(
      ev.sustainEndSec >= tl.beatToSec(t.minEndBeat) - 0.01,
      `タイ持続が小節跨ぎで保持される: beat=${t.beat}`
    );
  }
});

test('buildTimeline(72) の総演奏時間が 185〜220 秒の範囲で厳密単調増加する', () => {
  const tl = engine.buildTimeline(72);
  assert.ok(
    tl.totalTimeSec >= 185 && tl.totalTimeSec <= 220,
    `総演奏時間が範囲内 (185〜220s): ${tl.totalTimeSec}`
  );
  assert.equal(tl.beatTimes.length, 235);
  assert.equal(tl.beatTimes[0], 0);

  for (let i = 1; i < tl.beatTimes.length; i++) {
    assert.ok(
      tl.beatTimes[i] > tl.beatTimes[i - 1],
      `beatTimes[${i}] が単調増加: ${tl.beatTimes[i - 1]} -> ${tl.beatTimes[i]}`
    );
  }

  assert.equal(tl.events.length, 455);
  for (let i = 1; i < tl.events.length; i++) {
    assert.ok(
      tl.events[i].startSec >= tl.events[i - 1].startSec,
      `events[${i}].startSec が単調非減少`
    );
  }

  // プリセット既定値の確認
  assert.deepEqual(
    { bpm: engine.PRESETS.felt.bpm, reverb: engine.PRESETS.felt.reverb, softness: engine.PRESETS.felt.softness },
    { bpm: 72, reverb: 0.34, softness: 0.58 }
  );
  assert.deepEqual(
    { bpm: engine.PRESETS.upright.bpm, reverb: engine.PRESETS.upright.reverb, softness: engine.PRESETS.upright.softness },
    { bpm: 74, reverb: 0.28, softness: 0.28 }
  );
  assert.deepEqual(
    { bpm: engine.PRESETS.soft.bpm, reverb: engine.PRESETS.soft.reverb, softness: engine.PRESETS.soft.softness },
    { bpm: 68, reverb: 0.42, softness: 0.80 }
  );
});

test('synthesizePianoNotePcm が低音(38)・中音(62)・高音(81)すべてで品質基準を満たす', () => {
  const sr = 48000;
  const targets = [
    { midi: 38, name: 'D2(低音)' },
    { midi: 62, name: 'D4(中音)' },
    { midi: 81, name: 'A5(高音)' },
  ];

  const lengths = [];
  for (const t of targets) {
    const pcm = engine.synthesizePianoNotePcm(t.midi, sr, 0.58);
    assert.ok(pcm instanceof Float32Array, `${t.name}: Float32Array`);
    assert.ok(pcm.length > sr * 3.0, `${t.name}: 十分な余韻長`);
    lengths.push(pcm.length);

    let peak = 0;
    let sumSq = 0;
    for (let i = 0; i < pcm.length; i++) {
      const v = pcm[i];
      assert.equal(Number.isFinite(v), true, `${t.name}: NaN/Infinity 無し (idx=${i})`);
      const a = Math.abs(v);
      if (a > peak) peak = a;
      sumSq += v * v;
    }
    const rms = Math.sqrt(sumSq / pcm.length);
    assert.ok(peak >= 0.5 && peak <= 1.0, `${t.name}: ピーク非無音かつクリップ無し (${peak})`);
    assert.ok(rms > 0.015, `${t.name}: 実効RMS非無音 (${rms})`);
    assert.ok(Math.abs(pcm[0]) < 1e-4, `${t.name}: 冒頭クリック無し (${pcm[0]})`);

    // 末尾 250ms の RMS が十分減衰していること
    const tailN = Math.round(sr * 0.25);
    let tailSq = 0;
    for (let i = pcm.length - tailN; i < pcm.length; i++) {
      tailSq += pcm[i] * pcm[i];
    }
    const tailRms = Math.sqrt(tailSq / tailN);
    assert.ok(tailRms < peak * 0.05, `${t.name}: 末尾が十分減衰 (tailRms=${tailRms}, peak=${peak})`);
    assert.ok(Math.abs(pcm[pcm.length - 1]) < 1e-3, `${t.name}: 最終サンプルが0付近`);
  }

  // 低音ほど長く伸び、高音ほど短い
  assert.ok(lengths[0] > lengths[1] && lengths[1] > lengths[2], '低音 > 中音 > 高音の減衰長');
});

test('generateRoomImpulseResponseData が無相関ステレオの暖かい書斎 IR を生成する', () => {
  const ir = engine.generateRoomImpulseResponseData(48000, 2.2);
  assert.equal(ir.length, Math.round(48000 * 2.2));
  assert.ok(ir.left instanceof Float32Array && ir.right instanceof Float32Array);

  let peakL = 0, peakR = 0, diffSum = 0;
  for (let i = 0; i < ir.length; i++) {
    assert.equal(Number.isFinite(ir.left[i]) && Number.isFinite(ir.right[i]), true);
    peakL = Math.max(peakL, Math.abs(ir.left[i]));
    peakR = Math.max(peakR, Math.abs(ir.right[i]));
    diffSum += Math.abs(ir.left[i] - ir.right[i]);
  }
  assert.ok(peakL > 0.01 && peakL <= 1.0);
  assert.ok(peakR > 0.01 && peakR <= 1.0);
  assert.ok(diffSum > 10, '左右チャンネルが無相関である');
});

test('createPlayer がフェイク AudioContext で prepare/play/seek/setOptions/pause/stop/dispose を完走する', async () => {
  function makeParam(initial = 0) {
    return {
      value: initial,
      setValueAtTime(v) { this.value = v; },
      setTargetAtTime(v) { this.value = v; },
      exponentialRampToValueAtTime() {},
      cancelScheduledValues() {},
    };
  }
  function makeNode() {
    return {
      connect() {},
      disconnect() {},
    };
  }
  const startedNotes = [];
  const fakeCtx = {
    sampleRate: 24000,
    currentTime: 0,
    state: 'running',
    destination: makeNode(),
    resume: () => Promise.resolve(),
    createGain: () => ({ ...makeNode(), gain: makeParam(1) }),
    createBiquadFilter: () => ({ ...makeNode(), type: 'lowpass', frequency: makeParam(1000), gain: makeParam(0), Q: makeParam(1) }),
    createConvolver: () => ({ ...makeNode(), buffer: null }),
    createStereoPanner: () => ({ ...makeNode(), pan: makeParam(0) }),
    createBuffer: (ch, len, sr) => {
      const chans = Array.from({ length: ch }, () => new Float32Array(len));
      return {
        duration: len / sr,
        getChannelData: (idx) => chans[idx],
      };
    },
    createBufferSource: () => ({
      ...makeNode(),
      buffer: null,
      start(t) { startedNotes.push(t); },
      stop() {},
      onended: null,
    }),
  };

  const progressLog = [];
  const player = engine.createPlayer(fakeCtx, fakeCtx.destination);
  try {
    await player.prepare((info) => progressLog.push(info));

    assert.equal(player.getState().ready, true);
    assert.equal(progressLog[progressLog.length - 1].done, 33);

    await player.play();
    assert.equal(player.getState().playing, true);
    assert.ok(startedNotes.length >= 1, '再生開始で冒頭ノートがスケジュールされる');

    // 再生中・停止中ともに seekToBar 直後の現在小節表示（currentBar / bar）が1小節もズレないこと
    for (const targetBar of [1, 5, 22, 32, 71, 78]) {
      player.seekToBar(targetBar);
      const sPlay = player.getState();
      assert.equal(sPlay.currentBar, targetBar, `再生中 seekToBar(${targetBar}) 直後の currentBar`);
      assert.equal(sPlay.bar, targetBar, `再生中 seekToBar(${targetBar}) 直後の bar`);
    }

    player.setOptions({ preset: 'soft' });
    const st = player.getState();
    assert.equal(st.preset, 'soft');
    assert.equal(st.bpm, 68);

    player.pause();
    assert.equal(player.getState().playing, false);
    assert.equal(player.getState().paused, true);

    for (const targetBar of [5, 32, 71]) {
      player.seekToBar(targetBar);
      const sPause = player.getState();
      assert.equal(sPause.currentBar, targetBar, `一時停止中 seekToBar(${targetBar}) 直後の currentBar`);
      assert.equal(sPause.bar, targetBar, `一時停止中 seekToBar(${targetBar}) 直後の bar`);
    }

    player.stop();
    assert.equal(player.getState().currentBar, 1);
    assert.equal(player.getState().bar, 1);
  } finally {
    player.dispose();
  }
});

test('design-lab/app19-gymnopedie-preview.html が非moduleスクリプト読込かつ構文エラー無し', () => {
  const html = fs.readFileSync(PREVIEW_PATH, 'utf8');
  assert.match(
    html,
    /<script\s+src="\.\.\/site-src\/app19\/web\/gymnopedie\.js"><\/script>/,
    '非 module の script タグで gymnopedie.js を読み込んでいる'
  );
  assert.doesNotMatch(html, /type\s*=\s*["']module["']/i, 'file:// 互換のため module を使わない');

  // インラインスクリプトの構文チェック
  const inlineMatch = html.match(/<script>\s*([\s\S]*?)<\/script>/);
  assert.ok(inlineMatch, 'インラインスクリプトが存在する');
  assert.doesNotThrow(() => {
    new vm.Script(inlineMatch[1], { filename: 'app19-gymnopedie-preview.inline.js' });
  }, 'インラインスクリプトに構文エラーがない');

  // 必須 UI 要素 ID の存在チェック
  for (const id of [
    'btn-play', 'btn-reset', 'seek-slider', 'bar-readout', 'time-readout',
    'section-row', 'preset-group', 'btn-copy',
    'sl-volume', 'sl-bpm', 'sl-reverb', 'sl-softness', 'piano-svg',
  ]) {
    assert.ok(html.includes(`id="${id}"`), `必須要素 #${id} が存在する`);
  }
});

// ===== フェーズ7 Stage 2（P7-4 / P7-7）回帰テスト =====

function makeFakeCtxWithDestTracking() {
  function makeParam(initial = 0) {
    return {
      value: initial,
      setValueAtTime(v) { this.value = v; },
      setTargetAtTime(v) { this.value = v; },
      exponentialRampToValueAtTime() {},
      cancelScheduledValues() {},
    };
  }
  const dest = { _isDest: true };
  function makeNode() {
    return {
      _targets: new Set(),
      connect(target) { this._targets.add(target); },
      disconnect() { this._targets.clear(); },
    };
  }
  const nodes = [];
  function trackedGain() {
    const n = { ...makeNode(), gain: makeParam(1) };
    nodes.push(n);
    return n;
  }
  const fakeCtx = {
    sampleRate: 24000,
    currentTime: 0,
    state: 'running',
    destination: dest,
    nodes,
    resume: () => Promise.resolve(),
    createGain: trackedGain,
    createBiquadFilter: () => ({ ...makeNode(), type: 'lowpass', frequency: makeParam(1000), gain: makeParam(0), Q: makeParam(1) }),
    createConvolver: () => ({ ...makeNode(), buffer: null }),
    createStereoPanner: () => ({ ...makeNode(), pan: makeParam(0) }),
    createBuffer: (ch, len, sr) => {
      const chans = Array.from({ length: ch }, () => new Float32Array(len));
      return { duration: len / sr, getChannelData: (idx) => chans[idx] };
    },
    createBufferSource: () => ({
      ...makeNode(),
      buffer: null,
      start() {},
      stop() {},
      onended: null,
    }),
  };
  return fakeCtx;
}

function countDestConnections(fakeCtx) {
  let n = 0;
  for (const node of fakeCtx.nodes) {
    if (node._targets && node._targets.has(fakeCtx.destination)) n++;
  }
  return n;
}

test('P7-4 BGM 出力接続管理: 初期未接続→play 再接続→pause/stop/自然終了で切り離し', async () => {
  const fakeCtx = makeFakeCtxWithDestTracking();
  const player = engine.createPlayer(fakeCtx, fakeCtx.destination);
  try {
    assert.equal(player.getState().outputConnected, false, '初期生成直後は未接続（コンボルバ無音処理停止）');
    assert.equal(countDestConnections(fakeCtx), 0);

    await player.prepare();
    assert.equal(player.getState().outputConnected, false, 'prepare だけでは未接続のまま');

    await player.play();
    assert.equal(player.getState().outputConnected, true, 'play() で masterGain を出力へ自動接続');
    assert.equal(countDestConnections(fakeCtx), 1);

    player.pause();
    assert.equal(player.getState().outputConnected, false, 'pause() で出力を切り離す');
    assert.equal(countDestConnections(fakeCtx), 0);

    await player.play();
    assert.equal(player.getState().outputConnected, true, '再開 play() で再接続');
    player.stop();
    assert.equal(player.getState().outputConnected, false, 'stop() で切り離す');

    // 曲の自然終了でも切り離される（末尾へシーク後、スケジューラの終了検知を待つ）
    await player.play();
    const totalSec = player.getState().totalTimeSec;
    player.seekToRatio(1);
    // 末尾到達まで実時間で待つ（wall clock フォールバック：最大 0.3 秒程度）
    const deadline = Date.now() + 2500;
    while (player.getState().playing && Date.now() < deadline) {
      await new Promise((r) => setTimeout(r, 40));
    }
    assert.equal(player.getState().playing, false, '最終小節到達で再生終了');
    assert.equal(player.getState().outputConnected, false, '自然終了でも出力を切り離す');
    assert.equal(countDestConnections(fakeCtx), 0);
    assert.ok(totalSec > 100);
  } finally {
    player.dispose();
  }
});

test('P7-7 ジムノペディ 33 鍵合成の Blob Web Worker 化: Transferable 返却・PCM 整合・terminate/revoke', async () => {
  const vmMod = vm;
  const fakeCtx = makeFakeCtxWithDestTracking();

  const blobSources = new Map();
  let createdUrls = 0;
  let revokedUrls = 0;
  const receivedNotes = [];
  let transferredZeroCopy = true;

  const origWorker = Object.getOwnPropertyDescriptor(globalThis, 'Worker');
  const origCreate = URL.createObjectURL;
  const origRevoke = URL.revokeObjectURL;

  // Worker モック：Blob URL から実スクリプトを VM 実行し、self.postMessage を onmessage へ配信
  const workers = [];
  class TestWorker {
    constructor(url) {
      this.url = url;
      this.onmessage = null;
      this.onerror = null;
      this.terminated = false;
      this._ready = false;
      this._queue = [];
      workers.push(this);
      Promise.resolve(blobSources.get(url)).then((src) => {
        if (!src) return;
        const selfObj = {
          postMessage: (data, transfer) => {
            if (this.terminated) return;
            if (data && data.type === 'note') {
              receivedNotes.push(data);
              if (!Array.isArray(transfer) || transfer.length !== 1 || transfer[0] !== data.pcm.buffer) {
                transferredZeroCopy = false;
              }
            }
            if (this.onmessage) this.onmessage({ data });
          },
        };
        this._self = selfObj;
        const sandbox = { self: selfObj, Math, Float32Array, isFinite, Number, Object, Array, String };
        vmMod.runInNewContext(src, sandbox);
        this._ready = true;
        const q = this._queue;
        this._queue = [];
        for (const msg of q) selfObj.onmessage({ data: msg });
      });
    }
    postMessage(msg) {
      if (this._ready && this._self && typeof this._self.onmessage === 'function') {
        this._self.onmessage({ data: msg });
      } else {
        this._queue.push(msg);
      }
    }
    terminate() { this.terminated = true; }
  }

  const blobSourceMap = blobSources;
  globalThis.Worker = TestWorker;
  URL.createObjectURL = (blob) => {
    const url = 'blob:mock-' + (++createdUrls);
    blobSourceMap.set(url, blob.text());
    return url;
  };
  URL.revokeObjectURL = (url) => {
    revokedUrls++;
    blobSourceMap.delete(url);
  };

  const progress = [];
  const player = engine.createPlayer(fakeCtx, fakeCtx.destination);
  try {
    await player.prepare((info) => progress.push(info));
    assert.equal(player.getState().ready, true, 'Worker 経由でも prepare 完了');
    assert.equal(progress[progress.length - 1].done, 33);
    assert.equal(createdUrls, 1, 'Blob URL を 1 回生成');
    assert.equal(revokedUrls, 1, '完了後に URL.revokeObjectURL を確実に実行');
    assert.equal(workers.length, 1, 'Worker を 1 回起動');
    assert.equal(workers[0].terminated, true, '完了後に worker.terminate を確実に実行');
    assert.equal(receivedNotes.length, 33, '33 鍵すべてが Transferable で返却される');
    assert.equal(transferredZeroCopy, true, 'Float32Array.buffer を Transferable リストでゼロコピー送信');

    // 合成整合：Worker が返した PCM がメインスレッド合成関数と完全一致する
    const sr = fakeCtx.sampleRate;
    for (const midi of [33, 62, 81]) {
      const got = receivedNotes.find((n) => n.midi === midi);
      assert.ok(got, `midi=${midi} の PCM を受信`);
      const expected = engine.synthesizePianoNotePcm(midi, sr, 0.44);
      assert.equal(got.pcm.length, expected.length, `midi=${midi} 長さ一致`);
      for (let i = 0; i < expected.length; i += 97) {
        assert.equal(got.pcm[i], expected[i], `midi=${midi} サンプル一致 (i=${i})`);
      }
    }
    // 生成された AudioBuffer を再生へ使えること
    await player.play();
    assert.equal(player.getState().playing, true);
    player.stop();
  } finally {
    player.dispose();
    URL.createObjectURL = origCreate;
    URL.revokeObjectURL = origRevoke;
    if (origWorker) Object.defineProperty(globalThis, 'Worker', origWorker);
    else delete globalThis.Worker;
  }
});

test('P7-7 Worker 起動失敗時はメインスレッド合成へシームレスにフォールバック', async () => {
  const fakeCtx = makeFakeCtxWithDestTracking();
  const origWorkerDesc = Object.getOwnPropertyDescriptor(globalThis, 'Worker');
  let revokeCount = 0;
  URL.createObjectURL = () => 'blob:mock-fail';
  URL.revokeObjectURL = () => { revokeCount++; };
  globalThis.Worker = class {
    constructor() { throw new Error('worker unavailable'); }
  };
  const player = engine.createPlayer(fakeCtx, fakeCtx.destination);
  try {
    await player.prepare();
    assert.equal(player.getState().ready, true, 'Worker 失敗時もフォールバックで準備完了');
    assert.ok(revokeCount >= 1, '失敗時も Blob URL を revoke する');
    await player.play();
    assert.equal(player.getState().playing, true);
    player.stop();
  } finally {
    player.dispose();
    if (origWorkerDesc) Object.defineProperty(globalThis, 'Worker', origWorkerDesc);
    else delete globalThis.Worker;
  }
});

test('gymnopedie.js に </script 文字列が含まれない（単一 HTML 埋め込み契約）', () => {
  const src = fs.readFileSync(ENGINE_PATH, 'utf8');
  assert.doesNotMatch(src, /<\/script/i);
});
