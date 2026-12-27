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
