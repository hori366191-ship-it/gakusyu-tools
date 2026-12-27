/**
 * エリック・サティ：ジムノペディ第1番（全78小節・原典完全版）
 * Web Audio 物理ベース・フェルトピアノ音源エンジン（外部音声ファイルゼロ・自己完結型）
 *
 * 楽譜データ出典: Mutopia Project (Dover Edition 準拠 / Public Domain)
 * ブラウザでは window.App19Gymnopedie、Node.js では module.exports として公開。
 */
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module === 'object' && module && typeof module.exports === 'object') {
    module.exports = api;
  }
  if (root && typeof root === 'object') {
    root.App19Gymnopedie = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this), function () {
  'use strict';

  // 声部コード定義（0=低音ベース, 1=伴奏和音, 2=主旋律）
  var VOICE_NAMES = ['bass', 'chord', 'melody'];

  // 音色プリセット定義
  var PRESETS = {
    felt: {
      id: 'felt',
      label: '書斎フェルト',
      bpm: 72,
      reverb: 0.34,
      softness: 0.58,
    },
    upright: {
      id: 'upright',
      label: 'アップライト',
      bpm: 74,
      reverb: 0.28,
      softness: 0.28,
    },
    soft: {
      id: 'soft',
      label: '弱音フェルト',
      bpm: 68,
      reverb: 0.42,
      softness: 0.80,
    },
  };

  // 主要セクション定義（1-based 小節番号）
  var SECTIONS = [
    { id: 'intro', label: '前奏 (m.1)', bar: 1 },
    { id: 'theme', label: '主題 (m.5)', bar: 5 },
    { id: 'dev', label: '展開 (m.22)', bar: 22 },
    { id: 'ending1', label: '1番終止 (m.32)', bar: 32 },
    { id: 'ending2', label: 'D短調終結 (m.71)', bar: 71 },
  ];

  // 原典展開済み 全455ノート: [beat, dur, midi, voiceCode]
  // voiceCode: 0=bass, 1=chord, 2=melody
  var SCORE_NOTES = [
    [0,3,43,0],[1,2,59,1],[1,2,62,1],[1,2,66,1],
    [3,3,38,0],[4,2,57,1],[4,2,61,1],[4,2,66,1],
    [6,3,43,0],[7,2,59,1],[7,2,62,1],[7,2,66,1],
    [9,3,38,0],[10,2,57,1],[10,2,61,1],[10,2,66,1],
    [12,3,43,0],[13,2,59,1],[13,2,62,1],[13,2,66,1],[13,1,78,2],[14,1,81,2],
    [15,3,38,0],[15,1,79,2],[16,2,57,1],[16,2,61,1],[16,2,66,1],[16,1,78,2],[17,1,73,2],
    [18,3,43,0],[18,1,71,2],[19,2,59,1],[19,2,62,1],[19,2,66,1],[19,1,73,2],[20,1,74,2],
    [21,3,38,0],[21,3,69,2],[22,2,57,1],[22,2,61,1],[22,2,66,1],
    [24,3,43,0],[24,3,66,2],[25,2,59,1],[25,2,62,1],[25,2,66,1],
    [27,3,38,0],[28,2,57,1],[28,2,61,1],[28,2,66,1],
    [30,3,43,0],[31,2,59,1],[31,2,62,1],[31,2,66,1],
    [33,3,38,0],[34,2,57,1],[34,2,61,1],[34,2,66,1],
    [36,3,43,0],[37,2,59,1],[37,2,62,1],[37,2,66,1],[37,1,78,2],[38,1,81,2],
    [39,3,38,0],[39,1,79,2],[40,2,57,1],[40,2,61,1],[40,2,66,1],[40,1,78,2],[41,1,73,2],
    [42,3,43,0],[42,1,71,2],[43,2,59,1],[43,2,62,1],[43,2,66,1],[43,1,73,2],[44,1,74,2],
    [45,3,38,0],[45,3,69,2],[46,2,57,1],[46,2,61,1],[46,2,66,1],
    [48,3,42,0],[48,3,73,2],[49,2,57,1],[49,2,61,1],[49,2,66,1],
    [51,3,35,0],[51,3,78,2],[52,2,59,1],[52,2,62,1],[52,2,66,1],
    [54,3,40,0],[54,9,64,2],[55,2,55,1],[55,2,59,1],
    [57,3,40,0],[58,2,59,1],[58,2,62,1],[58,2,67,1],
    [60,3,38,0],[61,2,53,1],[61,2,57,1],[61,2,62,1],
    [63,3,33,0],[63,1,69,2],[64,2,57,1],[64,2,60,1],[64,2,64,1],[64,1,71,2],[65,1,72,2],
    [66,3,38,0],[66,1,76,2],[67,2,55,1],[67,2,59,1],[67,2,64,1],[67,1,74,2],[68,1,71,2],
    [69,3,38,0],[69,1,74,2],[70,2,50,1],[70,2,55,1],[70,2,59,1],[70,2,64,1],[70,1,72,2],[71,1,71,2],
    [72,3,38,0],[72,5,74,2],[73,2,48,1],[73,2,52,1],[73,2,57,1],[73,2,62,1],
    [75,3,38,0],[76,2,48,1],[76,2,54,1],[76,2,57,1],[76,2,62,1],[77,1,74,2],
    [78,3,38,0],[78,1,76,2],[79,2,57,1],[79,2,60,1],[79,2,65,1],[79,1,77,2],[80,1,79,2],
    [81,3,38,0],[81,1,81,2],[82,2,57,1],[82,2,60,1],[82,2,64,1],[82,1,72,2],[83,1,74,2],
    [84,3,38,0],[84,1,76,2],[85,2,50,1],[85,2,55,1],[85,2,59,1],[85,2,64,1],[85,1,74,2],[86,1,71,2],
    [87,3,38,0],[87,5,74,2],[88,2,48,1],[88,2,52,1],[88,2,57,1],[88,2,62,1],
    [90,3,38,0],[91,2,48,1],[91,2,54,1],[91,2,57,1],[91,2,62,1],[92,1,74,2],
    [93,3,40,0],[93,3,79,2],[94,2,59,1],[94,2,64,1],[94,2,67,1],
    [96,3,42,0],[96,3,78,2],[97,2,57,1],[97,2,61,1],[97,2,66,1],
    [99,3,35,0],[99,1,71,2],[100,2,59,1],[100,2,62,1],[100,2,66,1],[100,1,69,2],[101,1,71,2],
    [102,3,40,0],[102,1,73,2],[103,2,61,1],[103,2,64,1],[103,2,69,1],[103,1,74,2],[104,1,76,2],
    [105,3,40,0],[105,1,73,2],[106,2,57,1],[106,2,61,1],[106,2,66,1],[106,2,69,1],[106,1,74,2],[107,1,76,2],
    [108,3,40,0],[108,3,66,2],[109,1,47,1],[109,1,57,1],[109,1,62,1],[110,1,52,1],[110,1,59,1],[110,1,62,1],[110,1,67,1],
    [111,3,45,0],[111,3,55,1],[111,3,60,1],[111,3,64,1],[111,3,69,1],[111,3,72,2],
    [114,3,38,0],[114,3,45,0],[114,3,50,0],[114,3,62,1],[114,3,66,1],[114,3,69,1],[114,3,74,2],
    [117,3,43,0],[118,2,59,1],[118,2,62,1],[118,2,66,1],
    [120,3,38,0],[121,2,57,1],[121,2,61,1],[121,2,66,1],
    [123,3,43,0],[124,2,59,1],[124,2,62,1],[124,2,66,1],
    [126,3,38,0],[127,2,57,1],[127,2,61,1],[127,2,66,1],
    [129,3,43,0],[130,2,59,1],[130,2,62,1],[130,2,66,1],[130,1,78,2],[131,1,81,2],
    [132,3,38,0],[132,1,79,2],[133,2,57,1],[133,2,61,1],[133,2,66,1],[133,1,78,2],[134,1,73,2],
    [135,3,43,0],[135,1,71,2],[136,2,59,1],[136,2,62,1],[136,2,66,1],[136,1,73,2],[137,1,74,2],
    [138,3,38,0],[138,3,69,2],[139,2,57,1],[139,2,61,1],[139,2,66,1],
    [141,3,43,0],[141,3,66,2],[142,2,59,1],[142,2,62,1],[142,2,66,1],
    [144,3,38,0],[145,2,57,1],[145,2,61,1],[145,2,66,1],
    [147,3,43,0],[148,2,59,1],[148,2,62,1],[148,2,66,1],
    [150,3,38,0],[151,2,57,1],[151,2,61,1],[151,2,66,1],
    [153,3,43,0],[154,2,59,1],[154,2,62,1],[154,2,66,1],[154,1,78,2],[155,1,81,2],
    [156,3,38,0],[156,1,79,2],[157,2,57,1],[157,2,61,1],[157,2,66,1],[157,1,78,2],[158,1,73,2],
    [159,3,43,0],[159,1,71,2],[160,2,59,1],[160,2,62,1],[160,2,66,1],[160,1,73,2],[161,1,74,2],
    [162,3,38,0],[162,3,69,2],[163,2,57,1],[163,2,61,1],[163,2,66,1],
    [165,3,42,0],[165,3,73,2],[166,2,57,1],[166,2,61,1],[166,2,66,1],
    [168,3,35,0],[168,3,78,2],[169,2,59,1],[169,2,62,1],[169,2,66,1],
    [171,3,40,0],[171,9,64,2],[172,2,55,1],[172,2,59,1],
    [174,3,40,0],[175,2,59,1],[175,2,62,1],[175,2,67,1],
    [177,3,38,0],[178,2,53,1],[178,2,57,1],[178,2,62,1],
    [180,3,33,0],[180,1,69,2],[181,2,57,1],[181,2,60,1],[181,2,64,1],[181,1,71,2],[182,1,72,2],
    [183,3,38,0],[183,1,76,2],[184,2,55,1],[184,2,59,1],[184,2,64,1],[184,1,74,2],[185,1,71,2],
    [186,3,38,0],[186,1,74,2],[187,2,50,1],[187,2,55,1],[187,2,59,1],[187,2,64,1],[187,1,72,2],[188,1,71,2],
    [189,3,38,0],[189,5,74,2],[190,2,48,1],[190,2,52,1],[190,2,57,1],[190,2,62,1],
    [192,3,38,0],[193,2,48,1],[193,2,54,1],[193,2,57,1],[193,2,62,1],[194,1,74,2],
    [195,3,38,0],[195,1,76,2],[196,2,57,1],[196,2,60,1],[196,2,65,1],[196,1,77,2],[197,1,79,2],
    [198,3,38,0],[198,1,81,2],[199,2,57,1],[199,2,60,1],[199,2,64,1],[199,1,72,2],[200,1,74,2],
    [201,3,38,0],[201,1,76,2],[202,2,50,1],[202,2,55,1],[202,2,59,1],[202,2,64,1],[202,1,74,2],[203,1,71,2],
    [204,3,38,0],[204,5,74,2],[205,2,48,1],[205,2,52,1],[205,2,57,1],[205,2,62,1],
    [207,3,38,0],[208,2,48,1],[208,2,54,1],[208,2,57,1],[208,2,62,1],[209,1,74,2],
    [210,3,40,0],[210,3,79,2],[211,2,59,1],[211,2,64,1],[211,2,67,1],
    [213,3,40,0],[213,3,77,2],[214,2,57,1],[214,2,62,1],[214,2,65,1],[214,2,69,1],
    [216,3,40,0],[216,1,71,2],[217,2,57,1],[217,2,60,1],[217,2,65,1],[217,1,72,2],[218,1,77,2],
    [219,3,40,0],[219,1,76,2],[220,2,60,1],[220,2,64,1],[220,2,69,1],[220,1,74,2],[221,1,72,2],
    [222,3,40,0],[222,1,76,2],[223,2,57,1],[223,2,60,1],[223,2,65,1],[223,2,69,1],[223,1,74,2],[224,1,72,2],
    [225,3,40,0],[225,3,65,2],[226,1,47,1],[226,1,57,1],[226,1,62,1],[227,1,52,1],[227,1,59,1],[227,1,62,1],[227,1,67,1],
    [228,3,45,0],[228,3,55,1],[228,3,60,1],[228,3,64,1],[228,3,69,1],[228,3,72,2],
    [231,3,38,0],[231,3,45,0],[231,3,50,0],[231,3,62,1],[231,3,65,1],[231,3,69,1],[231,3,74,2]
  ];

  // 楽譜メタデータ（全78小節・234拍・33ユニーク鍵盤・MIDI 33〜81）
  var SCORE_META = (function buildMeta() {
    var midiSet = {};
    var uniqueMidis = [];
    var voiceCounts = { bass: 0, chord: 0, melody: 0 };
    for (var i = 0; i < SCORE_NOTES.length; i++) {
      var n = SCORE_NOTES[i];
      var m = n[2];
      var vc = n[3];
      if (!midiSet[m]) {
        midiSet[m] = true;
        uniqueMidis.push(m);
      }
      var vName = VOICE_NAMES[vc];
      if (vName) voiceCounts[vName]++;
    }
    uniqueMidis.sort(function (a, b) { return a - b; });
    return {
      title: 'Gymnopédie No. 1',
      titleJa: 'ジムノペディ第1番',
      composer: 'Erik Satie',
      composerJa: 'エリック・サティ',
      source: 'Mutopia Project (Dover Edition)',
      license: 'Public Domain',
      bars: 78,
      beats: 234,
      beatsPerBar: 3,
      noteCount: SCORE_NOTES.length,
      uniqueMidis: uniqueMidis,
      voiceCounts: voiceCounts,
    };
  })();

  function clamp(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  // 決定論的疑似乱数（Mulberry32）
  function createPrng(seed) {
    var a = seed >>> 0;
    return function nextRand() {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // ノートインデックス依存の決定論的ハッシュ（-1.0 〜 +1.0）
  function deterministicSigned(idx, salt) {
    var x = Math.imul((idx + 1) ^ (salt || 0x9e3779b9), 0x45d9f3b);
    x = Math.imul(x ^ (x >>> 16), 0x45d9f3b);
    x = x ^ (x >>> 16);
    return ((x >>> 0) / 2147483648) - 1.0;
  }

  function midiToFreq(midi) {
    // ピアノ特有の極わずかなストレッチチューニング（±0.7 cent 未満で和声の純度を維持）
    var stretchCents = ((midi - 60) / 24) * 0.45;
    return 440.0 * Math.pow(2, (midi - 69 + stretchCents / 100) / 12);
  }

  /**
   * 物理ベース・フェルトピアノ単音 PCM 合成（モノラル Float32Array）
   * - 弦のインハーモニシティ f_n = n * f_0 * sqrt(1 + B * n^2)
   * - ユニゾン 2〜3 本弦の微小デチューン＆二重減衰（prompt + aftersound）
   * - フェルトハンマーの柔らかい打鍵ノイズ（180〜1400Hz / 15〜35ms）
   * - 響板の温かみ・クリックノイズゼロのソフトアタック・クリップ防止正規化
   *
   * @param {number} midi MIDIノート番号 (33〜81)
   * @param {number} sampleRate サンプリング周波数 (既定 48000)
   * @param {number} softness 柔らかさ (0.0=明瞭アップライト 〜 1.0=極弱音フェルト、既定 0.58)
   * @returns {Float32Array}
   */
  function synthesizePianoNotePcm(midi, sampleRate, softness) {
    var sr = (typeof sampleRate === 'number' && sampleRate >= 8000) ? sampleRate : 48000;
    var soft = clamp(typeof softness === 'number' ? softness : 0.58, 0, 1);

    // 音域正規化位置（0=A1(33) 〜 1=A5(81)）
    var reg = clamp((midi - 33) / 48, 0, 1);
    var f0 = midiToFreq(midi);

    // 低音ほど長く伸び（最大7.5秒）、高音ほど澄んで短め（約3.8〜4.5秒）
    var durationSec = lerp(7.5, 3.85, Math.pow(reg, 0.85));
    var totalSamples = Math.max(1, Math.round(durationSec * sr));
    var buf = new Float32Array(totalSamples);

    // 弦のインハーモニシティ係数 B（アップライトピアノ実測域）
    var B = 0.00011 * Math.pow(2, (midi - 36) / 14);
    var nyquistLimit = sr * 0.43;

    // 音域に応じた最大倍音数（低音は豊か、高音は澄んだ倍音構成）
    var maxPartials = Math.round(lerp(22, 9, reg));

    // ユニゾン本数（低音巻線は2本、中高音は3本）
    var unisonCount = midi <= 40 ? 2 : 3;
    var rng = createPrng((midi * 2654435761 + Math.round(soft * 997)) >>> 0);

    // 弦ごとの微小デチューン（cent）と振幅・減衰比（主弦＝prompt、副弦＝aftersound寄り）
    var stringCents = unisonCount === 2
      ? [-0.75 - rng() * 0.35, 0.80 + rng() * 0.35]
      : [-1.10 - rng() * 0.45, (rng() - 0.5) * 0.25, 1.15 + rng() * 0.45];
    var stringWeights = unisonCount === 2
      ? [0.56, 0.44]
      : [0.34, 0.40, 0.26];
    // 副弦をわずかに長く減衰させることで自然な二重減衰（prompt→aftersound）を生成
    var stringDecayScale = unisonCount === 2
      ? [0.82, 1.16]
      : [0.76, 1.00, 1.24];

    // フェルトハンマーによる高次倍音ロールオフ特性
    var rolloffPower = lerp(1.32, 2.28, soft);
    var hammerCutoffHz = lerp(5200, 1650, soft) * lerp(0.86, 1.22, reg);

    // 基音の基本減衰時定数（秒）
    var baseTau = lerp(2.95, 1.12, Math.pow(reg, 0.82));
    var twoPiOverSr = (2 * Math.PI) / sr;

    // 各倍音 × 各ユニゾン弦を複素フェーザ漸化式で高速・高精度に合成
    for (var n = 1; n <= maxPartials; n++) {
      var fnBase = n * f0 * Math.sqrt(1 + B * n * n);
      if (fnBase >= nyquistLimit) break;

      // ハンマー打弦位置（弦長の約1/7.6）による自然な倍音陰影
      var strikeFactor = 0.70 + 0.30 * Math.abs(Math.sin((Math.PI * n) / 7.55));

      // 低音ピアノ特有の基音放射特性（低音域は第2・3倍音が基音よりわずかに充実）
      var lowBodyBoost = 1.0;
      if (reg < 0.45) {
        var lowAmt = (0.45 - reg) / 0.45;
        if (n === 1) lowBodyBoost = 1.0 - 0.24 * lowAmt;
        else if (n === 2) lowBodyBoost = 1.0 + 0.34 * lowAmt;
        else if (n === 3) lowBodyBoost = 1.0 + 0.16 * lowAmt;
      }

      // フェルトハンマーの高域ロールオフ
      var harmonicAmp =
        (1.0 / Math.pow(n, rolloffPower)) *
        Math.exp(-Math.pow(fnBase / hammerCutoffHz, 1.45)) *
        strikeFactor *
        lowBodyBoost;

      if (harmonicAmp < 0.00045) continue;

      // 高次倍音ほど速く減衰する物理特性
      var freqDamp = 1.0 + Math.pow(n - 1, 1.38) * lerp(0.28, 0.58, reg) + (fnBase / 3200) * 0.45;
      var partialTau = baseTau / freqDamp;

      // アタック直後の prompt 成分（第1〜6倍音にきらめきと芯を付与）
      var promptRatio = n <= 6 ? lerp(0.32, 0.14, soft) : 0.12;
      var promptTau = Math.max(0.06, partialTau * 0.24);

      for (var s = 0; s < unisonCount; s++) {
        var detuneRatio = Math.pow(2, stringCents[s] / 1200);
        var freq = fnBase * detuneRatio;
        if (freq >= nyquistLimit) continue;

        var w = twoPiOverSr * freq;
        var cosW = Math.cos(w);
        var sinW = Math.sin(w);

        // aftersound 主減衰成分
        var tauMain = partialTau * stringDecayScale[s];
        var dampMain = Math.exp(-1.0 / (tauMain * sr));
        var ampMain = harmonicAmp * stringWeights[s] * (1.0 - promptRatio);

        // 初期位相はわずかに分散させ、立ち上がり位相干渉を自然にする
        var phase = (rng() - 0.5) * 0.42 + s * 0.28;
        var re = ampMain * Math.sin(phase);
        var im = ampMain * Math.cos(phase);

        // -84dB 相当まで減衰したら残りはスキップ（音質無劣化のまま高速化）
        var activeSamples = Math.min(totalSamples, Math.ceil(tauMain * 9.6 * sr));
        for (var i = 0; i < activeSamples; i++) {
          buf[i] += re;
          var nr = re * cosW - im * sinW;
          var ni = re * sinW + im * cosW;
          re = nr * dampMain;
          im = ni * dampMain;
        }

        // prompt 速減衰成分（打鍵直後の生き生きとした倍音変化）
        if (s === 0 && promptRatio > 0.05) {
          var ampP = harmonicAmp * promptRatio * 0.72;
          var dampP = Math.exp(-1.0 / (promptTau * sr));
          var reP = ampP * Math.sin(phase + 0.15);
          var imP = ampP * Math.cos(phase + 0.15);
          var activeP = Math.min(totalSamples, Math.ceil(promptTau * 9.0 * sr));
          for (var j = 0; j < activeP; j++) {
            buf[j] += reP;
            var nrP = reP * cosW - imP * sinW;
            var niP = reP * sinW + imP * cosW;
            reP = nrP * dampP;
            imP = niP * dampP;
          }
        }
      }
    }

    // フェルトハンマーの柔らかい打鍵ノイズ（180〜1400Hz帯域、15〜35ms）
    var noiseDurSec = lerp(0.022, 0.036, soft);
    var noiseSamples = Math.min(totalSamples, Math.ceil(noiseDurSec * sr));
    var hpCut = 180;
    var lpCut = lerp(1380, 720, soft);
    var hpAlpha = 1.0 / (1.0 + (2 * Math.PI * hpCut) / sr);
    var lpAlpha = (2 * Math.PI * lpCut) / (2 * Math.PI * lpCut + sr);
    var hpY = 0;
    var prevX = 0;
    var lp1 = 0;
    var lp2 = 0;
    var hammerGain = lerp(0.055, 0.038, soft) * lerp(1.12, 0.75, reg);
    var noisePeakT = lerp(0.0032, 0.0068, soft);

    // 響板の極微かな木質共鳴（135〜230Hz、約24ms）
    var bodyFreq = lerp(132, 225, reg);
    var bodyW = twoPiOverSr * bodyFreq;
    var bodyTau = 0.011;
    var bodyGain = lerp(0.026, 0.012, reg) * lerp(0.9, 1.15, soft);

    for (var k = 0; k < noiseSamples; k++) {
      var tSec = k / sr;
      var white = rng() * 2 - 1;
      hpY = hpAlpha * (hpY + white - prevX);
      prevX = white;
      lp1 += lpAlpha * (hpY - lp1);
      lp2 += lpAlpha * (lp1 - lp2);

      // 柔らかいベル型打鍵エンベロープ（0から滑らかに立ち上がり20〜35msで消える）
      var u = tSec / noisePeakT;
      var env = u * Math.exp(1.0 - u);
      var tailFade = k > noiseSamples * 0.65
        ? Math.cos(((k - noiseSamples * 0.65) / (noiseSamples * 0.35)) * Math.PI * 0.5)
        : 1.0;

      var bodyThump = Math.sin(bodyW * k) * Math.exp(-tSec / bodyTau) * bodyGain;
      buf[k] += (lp2 * hammerGain * env + bodyThump) * tailFade;
    }

    // クリックノイズゼロのフェルトらしいソフトアタック（4.5〜10.5ms）
    var attackSec = lerp(0.0045, 0.0102, soft) + (1.0 - reg) * 0.0018;
    var attackSamples = Math.min(totalSamples, Math.max(8, Math.round(attackSec * sr)));
    for (var a = 0; a < attackSamples; a++) {
      var r = a / attackSamples;
      // 半コサイン立ち上がり（微分連続でクリック完全ゼロ）
      buf[a] *= 0.5 - 0.5 * Math.cos(Math.PI * r);
    }

    // 末尾 150ms を滑らかに 0 へ着地させる
    var tailSamples = Math.min(totalSamples, Math.round(0.15 * sr));
    var tailStart = totalSamples - tailSamples;
    for (var z = 0; z < tailSamples; z++) {
      var tz = z / tailSamples;
      buf[tailStart + z] *= 0.5 + 0.5 * Math.cos(Math.PI * tz);
    }

    // 響板の温かみ補正（軽い1次ローシェルフ相当）＋ピーク正規化
    var warmAlpha = (2 * Math.PI * 240) / (2 * Math.PI * 240 + sr);
    var warmLp = 0;
    var warmBoost = lerp(0.14, 0.24, soft);
    var peak = 0;
    for (var p = 0; p < totalSamples; p++) {
      var x = buf[p];
      warmLp += warmAlpha * (x - warmLp);
      var out = x + warmLp * warmBoost;
      if (!isFinite(out)) out = 0;
      buf[p] = out;
      var absV = out < 0 ? -out : out;
      if (absV > peak) peak = absV;
    }

    // クリッピング防止の適切なヘッドルーム正規化（ターゲットピーク 0.84、絶対に <= 0.90）
    if (peak > 1e-6) {
      var targetPeak = 0.84;
      var norm = targetPeak / peak;
      for (var q = 0; q < totalSamples; q++) {
        buf[q] *= norm;
      }
    }

    return buf;
  }

  // フェーズ7 P7-7：33鍵のフェルトピアノ PCM 合成を Blob Web Worker で実行するための自己完結スクリプトを生成
  // （純粋関数群を toString で埋め込み、Worker 環境でも同一の PCM をゼロコピー Transferable で返却する）
  function buildPianoWorkerSource() {
    var fns = [
      ['clamp', clamp],
      ['lerp', lerp],
      ['createPrng', createPrng],
      ['deterministicSigned', deterministicSigned],
      ['midiToFreq', midiToFreq],
      ['synthesizePianoNotePcm', synthesizePianoNotePcm],
    ];
    var lines = ["'use strict';"];
    for (var i = 0; i < fns.length; i++) {
      lines.push('var ' + fns[i][0] + ' = ' + fns[i][1].toString() + ';');
    }
    lines.push(
      'self.onmessage = function (ev) {',
      '  var d = ev && ev.data ? ev.data : null;',
      "  if (!d || d.type !== 'synth') return;",
      '  var midis = d.midis || [];',
      '  var sr = d.sampleRate || 48000;',
      '  try {',
      '    for (var i = 0; i < midis.length; i++) {',
      '      var m = midis[i];',
      '      var pcm = synthesizePianoNotePcm(m, sr, d.softness);',
      "      self.postMessage({ type: 'note', index: i, midi: m, pcm: pcm }, [pcm.buffer]);",
      '    }',
      "    self.postMessage({ type: 'done', total: midis.length });",
      '  } catch (err) {',
      "    self.postMessage({ type: 'error', message: String((err && err.message) || err) });",
      '  }',
      '};'
    );
    return lines.join('\n');
  }

  // Worker / Blob / ObjectURL が利用可能な環境かを判定（Node 等ではメインスレッド合成へフォールバック）
  function canUseSynthWorker() {
    try {
      var g = typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : null);
      if (!g) return false;
      if (typeof g.Worker !== 'function') return false;
      if (typeof g.Blob !== 'function') return false;
      if (typeof g.URL === 'undefined' || typeof g.URL.createObjectURL !== 'function') return false;
      if (typeof g.URL.revokeObjectURL !== 'function') return false;
      return true;
    } catch (_) {
      return false;
    }
  }

  /**
   * 書斎ルームリバーブ IR（ステレオ無相関 Float32Array[2]）の純粋データ生成
   * - 木造書斎の初期反射（10〜64ms）
   * - 滑らかな立ち上がり＋時間依存の高域ダンピング（金属的・お風呂場響きを防止）
   *
   * @param {number} sampleRate
   * @param {number} durationSec 既定 2.2秒
   * @returns {{ left: Float32Array, right: Float32Array, sampleRate: number, length: number }}
   */
  function generateRoomImpulseResponseData(sampleRate, durationSec) {
    var sr = (typeof sampleRate === 'number' && sampleRate >= 8000) ? sampleRate : 48000;
    var dur = clamp(typeof durationSec === 'number' ? durationSec : 2.2, 0.5, 5.0);
    var len = Math.round(sr * dur);
    var left = new Float32Array(len);
    var right = new Float32Array(len);

    // 木造書斎の初期反射タップ（到着秒, 左ゲイン, 右ゲイン）
    var earlyTaps = [
      [0.0115, 0.34, 0.14],
      [0.0158, 0.15, 0.32],
      [0.0214, -0.25, 0.19],
      [0.0269, 0.18, -0.24],
      [0.0326, 0.21, 0.14],
      [0.0389, -0.15, 0.20],
      [0.0452, 0.16, -0.14],
      [0.0528, -0.13, 0.14],
      [0.0604, 0.11, -0.11],
    ];

    for (var t = 0; t < earlyTaps.length; t++) {
      var tap = earlyTaps[t];
      var idx = Math.round(tap[0] * sr);
      if (idx >= 0 && idx < len - 3) {
        // 単一インパルスではなく短い3サンプル拡散で金属的コムフィルタを回避
        left[idx] += tap[1] * 0.65;
        left[idx + 1] += tap[1] * 0.25;
        left[idx + 2] += tap[1] * 0.10;
        right[idx] += tap[2] * 0.65;
        right[idx + 1] += tap[2] * 0.25;
        right[idx + 2] += tap[2] * 0.10;
      }
    }

    // 左右独立シードの後期残響（温かい木造吸収ダンピング）
    var rngL = createPrng(0x51a7e101);
    var rngR = createPrng(0x93c4f209);
    var rt60 = dur * 0.80;
    var decayRate = 6.907755 / rt60; // ln(1000) / RT60

    var lpL = 0, lpR = 0;
    var hpL = 0, prevL = 0;
    var hpR = 0, prevR = 0;
    var hpAlpha = 1.0 / (1.0 + (2 * Math.PI * 105) / sr);
    var fadeTail = Math.round(0.18 * sr);

    for (var i = 0; i < len; i++) {
      var sec = i / sr;

      // 18ms〜60ms にかけて滑らかに立ち上がる拡散残響エンベロープ
      var onset = 0;
      if (sec > 0.016) {
        onset = Math.min(1.0, (sec - 0.016) / 0.046);
        onset = onset * onset * (3 - 2 * onset);
      }
      var env = onset * Math.exp(-decayRate * sec);
      if (i > len - fadeTail) {
        var r = (len - i) / fadeTail;
        env *= 0.5 - 0.5 * Math.cos(Math.PI * r);
      }

      // 時間経過とともに高域が自然に吸収される（4100Hz → 820Hz）
      var cutHz = lerp(4100, 820, Math.min(1.0, sec / (dur * 0.72)));
      var lpA = (2 * Math.PI * cutHz) / (2 * Math.PI * cutHz + sr);

      var nL = (rngL() * 2 - 1) * env;
      var nR = (rngR() * 2 - 1) * env;

      lpL += lpA * (nL - lpL);
      lpR += lpA * (nR - lpR);

      hpL = hpAlpha * (hpL + lpL - prevL);
      prevL = lpL;
      hpR = hpAlpha * (hpR + lpR - prevR);
      prevR = lpR;

      left[i] += hpL * 0.46;
      right[i] += hpR * 0.46;
    }

    // RMS ベースの穏やかな正規化（過剰なウェット音量を防止）
    var sumSq = 0;
    for (var m = 0; m < len; m++) {
      sumSq += left[m] * left[m] + right[m] * right[m];
    }
    var rms = Math.sqrt(sumSq / (2 * len));
    if (rms > 1e-6) {
      var scale = 0.042 / rms;
      // ピークガード
      var maxAbs = 0;
      for (var c = 0; c < len; c++) {
        var al = Math.abs(left[c] * scale);
        var ar = Math.abs(right[c] * scale);
        if (al > maxAbs) maxAbs = al;
        if (ar > maxAbs) maxAbs = ar;
      }
      if (maxAbs > 0.85) scale *= 0.85 / maxAbs;
      for (var k = 0; k < len; k++) {
        left[k] *= scale;
        right[k] *= scale;
      }
    }

    return { left: left, right: right, sampleRate: sr, length: len };
  }

  /**
   * 1拍ごとのルバート係数（>1 でゆったり、<1 でごく軽やかに進む）
   * @param {number} beatIndex 0..233
   */
  function getBeatRubatoMultiplier(beatIndex) {
    var bar = Math.floor(beatIndex / 3) + 1; // 1..78
    var posInBar = beatIndex % 3;            // 0, 1, 2
    var mult = 1.0;

    // 3/4拍子のわずかな自然な呼吸（1拍目をほんの少し支え、2拍目を軽やかに）
    if (posInBar === 0) mult *= 1.018;
    else if (posInBar === 1) mult *= 0.986;
    else mult *= 0.996;

    // 前半・後半共通のフレーズ区切り呼吸（barLocal: 1..31）
    var localBar = bar <= 39 ? bar : (bar - 39);
    if (localBar <= 31) {
      if ((localBar === 4 || localBar === 8 || localBar === 12 || localBar === 16 || localBar === 21) && posInBar === 2) {
        mult *= 1.065;
      }
      if (localBar === 18 && posInBar === 2) mult *= 1.055; // m.18 F#5 頂点の呼吸
      if ((localBar === 25 || localBar === 30) && posInBar === 2) mult *= 1.04;
      if (localBar === 28 && posInBar === 0) mult *= 1.035; // A5 頂点の歌い込み
      if (localBar === 31 && posInBar === 2) mult *= 1.055;
    }

    // 1番括弧（m.32〜39）の終止感と反復前の間合い
    if (bar === 37 && posInBar === 2) mult *= 1.05;
    if (bar === 38) mult *= (posInBar === 2 ? 1.12 : 1.07);
    if (bar === 39) mult *= (posInBar === 2 ? 1.24 : 1.14);

    // 後半反復の冒頭（m.40）はごくわずかに内省的に落ち着く
    if (bar === 40 && posInBar === 0) mult *= 1.03;

    // 2番括弧（m.71〜78）D minor 終結の丁寧なリタルダンド
    if (bar === 75 && posInBar === 2) mult *= 1.06;
    if (bar === 76) mult *= lerp(1.06, 1.13, posInBar / 2);
    if (bar === 77) mult *= lerp(1.15, 1.26, posInBar / 2);
    if (bar === 78) mult *= lerp(1.30, 1.44, posInBar / 2);

    return mult;
  }

  /**
   * 原典（gymnopedie_1.ly）準拠の音楽的ダイナミクス評価（0.35〜0.88）
   * @param {number} beat
   * @param {number} voiceCode 0=bass, 1=chord, 2=melody
   */
  function getMusicalDynamic(beat, voiceCode) {
    var bar = Math.floor(beat / 3) + 1;
    var pos = beat % 3;
    var isSecondHalf = bar >= 40;
    var localBar = isSecondHalf ? (bar - 39) : bar;

    var base = 0.50;

    if (bar >= 71) {
      // 2番括弧（m.71〜78）: D minor 終結
      var end2Curve = {
        71: 0.62,
        72: 0.67, // 切ない F5
        73: 0.59,
        74: 0.64,
        75: 0.58,
        76: 0.50,
        77: 0.45,
        78: 0.43, // 静かに消え入る D minor 終結和音
      };
      base = end2Curve[bar] || 0.50;
    } else if (bar >= 32 && bar <= 39) {
      // 1番括弧（m.32〜39）: D major 終止
      var end1Curve = {
        32: 0.62,
        33: 0.68,
        34: 0.59,
        35: 0.66,
        36: 0.61,
        37: 0.53,
        38: 0.48,
        39: 0.53, // 温かい D major 終止和音
      };
      base = end1Curve[bar] || 0.54;
    } else {
      // 前半（m.1〜31）および後半反復（m.40〜70）
      if (localBar <= 4) {
        // m.1〜4: pp（冒頭フェードインなし・最初から静かに明瞭）
        base = 0.46;
      } else if (localBar <= 8) {
        // m.5〜8: pp \< (m.5-7) → \> (m.8)
        var t58 = (beat - (isSecondHalf ? 129 : 12)) / 11;
        base = t58 < 0.62
          ? lerp(0.48, 0.64, t58 / 0.62)
          : lerp(0.64, 0.50, (t58 - 0.62) / 0.38);
      } else if (localBar <= 12) {
        // m.9〜12: 伴奏の深い温もり（原典 \f だがフェルトらしく豊かに）
        var t912 = (localBar - 9) / 3;
        base = voiceCode === 2
          ? lerp(0.62, 0.54, t912)
          : lerp(0.69, 0.53, t912);
      } else if (localBar <= 18) {
        // m.13〜18: 再び pp から m.17-18 (C#5→F#5) へ膨らむ
        var c1318 = {
          13: 0.47,
          14: 0.56,
          15: 0.60,
          16: 0.53,
          17: 0.64,
          18: 0.71,
        };
        base = c1318[localBar] || 0.55;
      } else if (localBar <= 21) {
        // m.19〜21: 静かな E4 余韻
        base = lerp(0.48, 0.44, (localBar - 19) / 2);
      } else if (localBar <= 26) {
        // m.22〜26: p から \< (m.22-24) → \> (m.25-26)
        var c2226 = { 22: 0.54, 23: 0.63, 24: 0.66, 25: 0.56, 26: 0.50 };
        base = c2226[localBar] || 0.56;
        if (localBar === 26 && pos === 2) base = 0.56; // アウフタクト D5 へ次フレーズの息遣い
      } else {
        // m.27〜31: m.27-28 (A5 頂点) へ膨らみ、m.29-31 で沈む
        var c2731 = { 27: 0.69, 28: 0.78, 29: 0.64, 30: 0.54, 31: 0.49 };
        base = c2731[localBar] || 0.56;
        if (localBar === 31 && pos === 2) base = 0.55;
      }

      // 後半反復（m.40〜70）はごく繊細に内省的な陰影をつける
      if (isSecondHalf) {
        base *= (localBar >= 27 && localBar <= 28) ? 0.98 : 0.94;
      }
    }

    return clamp(base, 0.34, 0.86);
  }

  /**
   * テンポ（BPM）に基づき全78小節・455ノートの演奏タイムラインを構築（純粋関数）
   * @param {number} bpm 基準テンポ（既定 72）
   */
  function buildTimeline(bpm) {
    var safeBpm = clamp(typeof bpm === 'number' && isFinite(bpm) ? bpm : PRESETS.felt.bpm, 40, 120);
    var baseBeatSec = 60.0 / safeBpm;
    var totalBeats = SCORE_META.beats; // 234

    // 各拍境界の累積時刻 beatTimes[0..234]（厳密単調増加）
    var beatTimes = new Array(totalBeats + 1);
    beatTimes[0] = 0.0;
    for (var b = 0; b < totalBeats; b++) {
      beatTimes[b + 1] = beatTimes[b] + baseBeatSec * getBeatRubatoMultiplier(b);
    }

    function beatToSec(beatVal) {
      if (beatVal <= 0) return 0.0;
      if (beatVal >= totalBeats) {
        return beatTimes[totalBeats] + (beatVal - totalBeats) * baseBeatSec;
      }
      var idx = Math.floor(beatVal);
      var frac = beatVal - idx;
      return lerp(beatTimes[idx], beatTimes[idx + 1], frac);
    }

    // 同一拍の和音構成音をグルーピングしてロール順と音数バランスを決定
    var chordGroups = {};
    for (var i = 0; i < SCORE_NOTES.length; i++) {
      var raw = SCORE_NOTES[i];
      if (raw[3] === 1) {
        var key = String(raw[0]);
        if (!chordGroups[key]) chordGroups[key] = [];
        chordGroups[key].push(raw[2]);
      }
    }
    for (var gk in chordGroups) {
      if (Object.prototype.hasOwnProperty.call(chordGroups, gk)) {
        chordGroups[gk].sort(function (a, b) { return a - b; });
      }
    }

    // 声部別バランス係数（melodyが歌い、bassが支え、chordが控えめに寄り添う）
    var voiceScale = [0.76, 0.49, 1.00];

    var events = new Array(SCORE_NOTES.length);
    for (var n = 0; n < SCORE_NOTES.length; n++) {
      var item = SCORE_NOTES[n];
      var beat = item[0];
      var dur = item[1];
      var midi = item[2];
      var voice = item[3];
      var bar = Math.floor(beat / 3) + 1;

      var startSec = beatToSec(beat);

      // 和音の極微小アルペジオ・ロール（下から上へ 8〜12ms）
      var rollSec = 0;
      var chordSizeNorm = 1.0;
      if (voice === 1) {
        var grp = chordGroups[String(beat)];
        if (grp && grp.length > 1) {
          var rank = grp.indexOf(midi);
          var stepSec = grp.length >= 4 ? 0.0085 : 0.011;
          rollSec = Math.max(0, rank) * stepSec;
          // 4〜5音同時和音でも音が突出しすぎないよう微調整
          chordSizeNorm = 1.0 / Math.pow(grp.length / 3.0, 0.30);
        }
      }

      // 決定論的な人間的マイクロタイミング（m.1 の 1 音目は 0 固定で即開始）
      var humanTimingSec = (beat === 0 && n === 0)
        ? 0
        : deterministicSigned(n, 0x13579bdf) * (voice === 2 ? 0.0055 : 0.0045);

      var finalStartSec = Math.max(0, startSec + rollSec + humanTimingSec);

      // ダンパーペダル挙動：原則小節終わりで静かに踏み替え。
      // タイ持続音（dur > 3 および原典 m.9 / m.48 の F#4 タイ）は小節跨ぎでも途切れず伸ばす。
      var barEndBeat = bar * 3;
      var sustainEndBeat = Math.max(beat + dur, barEndBeat);
      var isTiedLong = dur > 3;
      if (voice === 2 && midi === 66 && (beat === 24 || beat === 141)) {
        // 原典 m.9〜12 / m.48〜51 の F#4 タイ持続（4小節分）
        sustainEndBeat = beat + 12;
        isTiedLong = true;
      }

      var sustainEndSec = beatToSec(sustainEndBeat);
      // リリース時間（ペダル踏み替え時の自然な減衰 0.40〜0.52秒、終結和音は余韻たっぷり）
      var releaseSec = (bar === 78) ? 3.8 : (bar === 39 ? 0.72 : (isTiedLong ? 0.54 : 0.44));

      // 原典ダイナミクス × 声部バランス × 音高表現 × 決定論的微小タッチ揺らぎ
      var dyn = getMusicalDynamic(beat, voice);
      var melodyLift = voice === 2 ? lerp(0.95, 1.08, clamp((midi - 64) / 17, 0, 1)) : 1.0;
      var humanVel = 1.0 + deterministicSigned(n, 0x2468ace1) * 0.032;
      var velocity = clamp(dyn * melodyLift * humanVel, 0.22, 0.95);
      var gain = clamp(velocity * voiceScale[voice] * chordSizeNorm, 0.12, 0.98);

      events[n] = {
        index: n,
        beat: beat,
        dur: dur,
        bar: bar,
        midi: midi,
        voice: voice,
        voiceName: VOICE_NAMES[voice],
        startSec: finalStartSec,
        sustainEndSec: sustainEndSec,
        releaseSec: releaseSec,
        endSec: sustainEndSec + releaseSec,
        velocity: velocity,
        gain: gain,
        isTiedLong: isTiedLong,
      };
    }

    // 開始時刻順に軽く整列（同時拍の和音ロールで前後しないよう）
    events.sort(function (a, b) {
      if (a.startSec !== b.startSec) return a.startSec - b.startSec;
      return a.index - b.index;
    });

    // 最終余韻を含めた総再生時間
    var musicEndSec = beatTimes[totalBeats];
    var totalTimeSec = musicEndSec + 3.4;

    return {
      bpm: safeBpm,
      totalBeats: totalBeats,
      totalBars: SCORE_META.bars,
      beatTimes: beatTimes,
      musicEndSec: musicEndSec,
      totalTimeSec: totalTimeSec,
      events: events,
      beatToSec: beatToSec,
      secToBeat: function secToBeat(sec) {
        if (sec <= 0) return 0;
        if (sec >= musicEndSec) return totalBeats;
        // 二分探索で現在拍を算出
        var lo = 0;
        var hi = totalBeats;
        while (lo + 1 < hi) {
          var mid = (lo + hi) >> 1;
          if (beatTimes[mid] <= sec) lo = mid;
          else hi = mid;
        }
        var span = beatTimes[lo + 1] - beatTimes[lo];
        return span > 0 ? lo + (sec - beatTimes[lo]) / span : lo;
      },
    };
  }

  /**
   * プレイヤーインスタンス生成
   * @param {AudioContext} audioCtx
   * @param {AudioNode} [destinationNode] 接続先ノード（省略時は audioCtx.destination）
   * @param {Object} [initialOptions]
   */
  function createPlayer(audioCtx, destinationNode, initialOptions) {
    if (!audioCtx) {
      throw new Error('App19Gymnopedie.createPlayer requires an AudioContext');
    }

    var opts = initialOptions || {};
    var initPresetId = (opts.preset && PRESETS[opts.preset]) ? opts.preset : 'felt';
    var initPreset = PRESETS[initPresetId];

    var state = {
      ready: false,
      preparing: false,
      progress: 0,
      playing: false,
      paused: false,
      preset: initPresetId,
      volume: clamp(typeof opts.volume === 'number' ? opts.volume : 0.85, 0, 1.5),
      bpm: clamp(typeof opts.bpm === 'number' ? opts.bpm : initPreset.bpm, 40, 120),
      reverb: clamp(typeof opts.reverb === 'number' ? opts.reverb : initPreset.reverb, 0, 1),
      softness: clamp(typeof opts.softness === 'number' ? opts.softness : initPreset.softness, 0, 1),
      offsetSec: 0, // 曲頭からの現在再生位置（秒）
      disposed: false,
    };

    var onStateChange = typeof opts.onStateChange === 'function' ? opts.onStateChange : null;
    var onEnded = typeof opts.onEnded === 'function' ? opts.onEnded : null;

    var timeline = buildTimeline(state.bpm);

    // オーディオグラフ構築
    var dest = destinationNode || audioCtx.destination;
    var voiceBus = audioCtx.createGain();
    voiceBus.gain.value = 0.82;

    var dryGain = audioCtx.createGain();
    var wetGain = audioCtx.createGain();
    var convolver = audioCtx.createConvolver();

    // 響板・書斎の温かみ EQ（低中域の支え＋高域の柔らかさリアルタイム制御）
    var warmthLowShelf = audioCtx.createBiquadFilter();
    warmthLowShelf.type = 'lowshelf';
    warmthLowShelf.frequency.value = 230;
    warmthLowShelf.gain.value = 1.8;

    var warmthHighShelf = audioCtx.createBiquadFilter();
    warmthHighShelf.type = 'highshelf';
    warmthHighShelf.frequency.value = 2600;

    var warmthLowPass = audioCtx.createBiquadFilter();
    warmthLowPass.type = 'lowpass';
    warmthLowPass.Q.value = 0.55;

    var masterGain = audioCtx.createGain();
    // 冒頭フェードインなし：最初から目標ボリュームを設定
    masterGain.gain.value = state.volume;

    voiceBus.connect(dryGain);
    voiceBus.connect(convolver);
    convolver.connect(wetGain);

    dryGain.connect(warmthLowShelf);
    wetGain.connect(warmthLowShelf);
    warmthLowShelf.connect(warmthHighShelf);
    warmthHighShelf.connect(warmthLowPass);
    warmthLowPass.connect(masterGain);

    // フェーズ7 P7-4：BGM 停止中は 2.2 秒 IR Convolver の無音処理を止めるため
    // masterGain → dest を切り離しておき、play() 開始・再開時にだけ再接続する
    var isOutputConnected = false;
    function connectOutput() {
      if (state.disposed || isOutputConnected) return;
      try {
        masterGain.connect(dest);
        isOutputConnected = true;
      } catch (_) {}
    }
    function disconnectOutput() {
      if (!isOutputConnected) return;
      try { masterGain.disconnect(); } catch (_) {}
      isOutputConnected = false;
    }

    function applyAudioParams(immediate) {
      if (state.disposed) return;
      var now = audioCtx.currentTime;
      var tau = immediate ? 0.001 : 0.04;

      var wet = state.reverb * 0.85;
      var dry = 1.0 - state.reverb * 0.24;
      var highShelfDb = lerp(2.2, -7.8, state.softness);
      var masterLpHz = lerp(11500, 2650, Math.pow(state.softness, 1.15));

      if (immediate) {
        dryGain.gain.setValueAtTime(dry, now);
        wetGain.gain.setValueAtTime(wet, now);
        warmthHighShelf.gain.setValueAtTime(highShelfDb, now);
        warmthLowPass.frequency.setValueAtTime(masterLpHz, now);
        masterGain.gain.setValueAtTime(state.volume, now);
      } else {
        dryGain.gain.setTargetAtTime(dry, now, tau);
        wetGain.gain.setTargetAtTime(wet, now, tau);
        warmthHighShelf.gain.setTargetAtTime(highShelfDb, now, tau);
        warmthLowPass.frequency.setTargetAtTime(masterLpHz, now, tau);
        masterGain.gain.setTargetAtTime(state.volume, now, tau);
      }
    }

    applyAudioParams(true);

    // 鍵盤サンプルキャッシュ（midi -> AudioBuffer）
    var sampleCache = {};
    var preparePromise = null;
    var prepareListeners = [];
    // フェーズ7 P7-7：合成 Worker と準備中断用の参照
    var synthWorker = null;
    var synthWorkerUrl = null;
    var prepareCancel = null;

    function cleanupSynthWorker() {
      if (synthWorker) {
        var w = synthWorker;
        synthWorker = null;
        try { w.onmessage = null; } catch (_) {}
        try { w.onerror = null; } catch (_) {}
        try { w.terminate(); } catch (_) {}
      }
      if (synthWorkerUrl) {
        var u = synthWorkerUrl;
        synthWorkerUrl = null;
        try { URL.revokeObjectURL(u); } catch (_) {}
      }
    }

    // スケジューラ状態
    var LOOKAHEAD_SEC = 0.25;
    var SCHEDULER_MS = 50;
    var schedulerTimer = null;
    var playStartCtxTime = 0; // songTime = audioCtx.currentTime - playStartCtxTime
    var playStartWallSec = 0; // AudioContext クロック停止環境（ヘッドレス等）向けフォールバック基準
    var startCtxSnapshot = 0;
    var nextEventIdx = 0;
    var playSessionId = 0;

    // 発音中ボイス管理（強制停止＋鍵盤ビジュアライザ表示用）
    var activeVoices = [];

    function wallNowSec() {
      if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
        return performance.now() / 1000;
      }
      return Date.now() / 1000;
    }

    function isAudioClockAdvancing() {
      return audioCtx.state === 'running' && (audioCtx.currentTime > startCtxSnapshot + 0.0005);
    }

    function getCurrentSongSec() {
      if (state.playing) {
        var rawSec = isAudioClockAdvancing()
          ? (audioCtx.currentTime - playStartCtxTime)
          : (wallNowSec() - playStartWallSec);
        return clamp(Math.max(state.offsetSec, rawSec), 0, timeline.totalTimeSec);
      }
      return clamp(state.offsetSec, 0, timeline.totalTimeSec);
    }

    function getState() {
      var curSec = getCurrentSongSec();
      var curBeat = timeline.secToBeat(curSec);
      var curBar = clamp(Math.floor(curBeat / 3) + 1, 1, SCORE_META.bars);
      var ratio = timeline.totalTimeSec > 0 ? clamp(curSec / timeline.totalTimeSec, 0, 1) : 0;
      return {
        ready: state.ready,
        preparing: state.preparing,
        progress: state.progress,
        playing: state.playing,
        paused: state.paused,
        currentBeat: curBeat,
        currentBar: curBar,
        bar: curBar,
        totalBars: SCORE_META.bars,
        totalBeats: SCORE_META.beats,
        currentTimeSec: curSec,
        totalTimeSec: timeline.totalTimeSec,
        ratio: ratio,
        preset: state.preset,
        volume: state.volume,
        bpm: state.bpm,
        reverb: state.reverb,
        softness: state.softness,
        outputConnected: isOutputConnected,
      };
    }

    function emitState() {
      if (onStateChange && !state.disposed) {
        try {
          onStateChange(getState());
        } catch (_) {}
      }
    }

    /**
     * 全33鍵の AudioBuffer と書斎リバーブ IR をチャンク非同期合成してキャッシュ
     */
    function prepare(onProgress) {
      if (state.disposed) return Promise.reject(new Error('Player is disposed'));
      if (typeof onProgress === 'function') {
        prepareListeners.push(onProgress);
      }
      if (state.ready) {
        if (typeof onProgress === 'function') {
          onProgress({ done: SCORE_META.uniqueMidis.length, total: SCORE_META.uniqueMidis.length, ratio: 1, midi: null });
        }
        return Promise.resolve();
      }
      if (preparePromise) {
        return preparePromise;
      }

      state.preparing = true;
      state.progress = 0;
      emitState();

      var midis = SCORE_META.uniqueMidis;
      var total = midis.length;
      var sr = audioCtx.sampleRate || 48000;
      // 合成ベースは中庸なフェルト音色（再生時 EQ/LPF で 0〜1 へリアルタイム可変）
      var baseSynthSoftness = 0.44;

      preparePromise = new Promise(function (resolve, reject) {
        var settled = false;
        var mainThreadStarted = false;

        function notify(done, midi) {
          state.progress = total > 0 ? done / total : 1;
          var info = { done: done, total: total, ratio: state.progress, midi: midi };
          for (var i = 0; i < prepareListeners.length; i++) {
            try { prepareListeners[i](info); } catch (_) {}
          }
        }

        // 書斎リバーブ IR（2.2秒）は初回のみ生成
        function ensureReverbIr() {
          if (convolver.buffer) return;
          var irData = generateRoomImpulseResponseData(sr, 2.2);
          var irBuf = audioCtx.createBuffer(2, irData.length, sr);
          irBuf.getChannelData(0).set(irData.left);
          irBuf.getChannelData(1).set(irData.right);
          convolver.buffer = irBuf;
        }

        function finish() {
          if (settled) return;
          try {
            ensureReverbIr();
          } catch (err) {
            fail(err);
            return;
          }
          settled = true;
          prepareCancel = null;
          cleanupSynthWorker();
          state.ready = true;
          state.preparing = false;
          state.progress = 1;
          prepareListeners = [];
          emitState();
          resolve();
        }

        function fail(err) {
          if (settled) return;
          settled = true;
          prepareCancel = null;
          cleanupSynthWorker();
          state.preparing = false;
          preparePromise = null;
          reject(err);
        }

        // メインスレッド 1鍵ずつ setTimeout(0) 合成（Worker 非対応・起動失敗時のフォールバック）
        function startMainThreadSynth() {
          if (mainThreadStarted || settled) return;
          mainThreadStarted = true;
          var cursor = 0;

          function processChunk() {
            if (settled) return;
            if (state.disposed) {
              fail(new Error('Player is disposed'));
              return;
            }
            try {
              // 最初のチャンクでリバーブ IR を生成
              if (cursor === 0) ensureReverbIr();

              // UIブロックを避けるため1チャンクあたり1鍵ずつ生成（平均約30ms）
              var chunkEnd = Math.min(total, cursor + 1);
              var lastMidi = null;
              for (; cursor < chunkEnd; cursor++) {
                var m = midis[cursor];
                lastMidi = m;
                if (!sampleCache[m]) {
                  var pcm = synthesizePianoNotePcm(m, sr, baseSynthSoftness);
                  var ab = audioCtx.createBuffer(1, pcm.length, sr);
                  ab.getChannelData(0).set(pcm);
                  sampleCache[m] = ab;
                }
              }

              notify(cursor, lastMidi);

              if (cursor < total) {
                setTimeout(processChunk, 0);
              } else {
                finish();
              }
            } catch (err) {
              fail(err);
            }
          }

          setTimeout(processChunk, 0);
        }

        // フェーズ7 P7-7：33鍵を Blob Web Worker でバックグラウンド合成し Transferable で返却
        function startWorkerSynth() {
          var blob = null;
          var url = null;
          try {
            var g = typeof globalThis !== 'undefined' ? globalThis : window;
            var source = buildPianoWorkerSource();
            blob = new g.Blob([source], { type: 'text/javascript' });
            url = g.URL.createObjectURL(blob);
            var worker = new g.Worker(url);
            synthWorker = worker;
            synthWorkerUrl = url;
            var done = 0;

            worker.onmessage = function (ev) {
              if (settled || synthWorker !== worker) return;
              var msg = ev && ev.data ? ev.data : null;
              if (!msg) return;
              if (msg.type === 'note') {
                if (state.disposed) {
                  fail(new Error('Player is disposed'));
                  return;
                }
                try {
                  var pcm = msg.pcm;
                  if (pcm && typeof pcm.length === 'number' && pcm.length > 0) {
                    var ab = audioCtx.createBuffer(1, pcm.length, sr);
                    ab.getChannelData(0).set(pcm);
                    sampleCache[msg.midi] = ab;
                  }
                  done++;
                  notify(done, msg.midi);
                } catch (_) {
                  // AudioBuffer 格納に失敗した場合はメインスレッド合成へフォールバック
                  cleanupSynthWorker();
                  startMainThreadSynth();
                }
              } else if (msg.type === 'done') {
                finish();
              } else if (msg.type === 'error') {
                cleanupSynthWorker();
                startMainThreadSynth();
              }
            };
            worker.onerror = function () {
              if (settled || synthWorker !== worker) return;
              cleanupSynthWorker();
              startMainThreadSynth();
            };
            worker.postMessage({
              type: 'synth',
              midis: midis.slice(),
              sampleRate: sr,
              softness: baseSynthSoftness,
            });
          } catch (_) {
            cleanupSynthWorker();
            if (url) { try { URL.revokeObjectURL(url); } catch (_) {} }
            startMainThreadSynth();
          }
        }

        prepareCancel = function () {
          fail(new Error('Player is disposed'));
        };

        if (canUseSynthWorker()) startWorkerSynth();
        else startMainThreadSynth();
      });

      return preparePromise;
    }

    function stopAllActiveVoices(fadeSec) {
      var now = audioCtx.currentTime;
      var fade = typeof fadeSec === 'number' ? fadeSec : 0.055;
      for (var i = 0; i < activeVoices.length; i++) {
        var v = activeVoices[i];
        try {
          v.envGain.gain.cancelScheduledValues(now);
          v.envGain.gain.setValueAtTime(Math.max(0.0001, v.envGain.gain.value), now);
          v.envGain.gain.exponentialRampToValueAtTime(0.0001, now + fade);
          v.src.stop(now + fade + 0.02);
        } catch (_) {}
      }
      activeVoices = [];
    }

    function pruneFinishedVoices(now) {
      if (activeVoices.length === 0) return;
      var kept = [];
      for (var i = 0; i < activeVoices.length; i++) {
        if (activeVoices[i].stopAt > now) {
          kept.push(activeVoices[i]);
        }
      }
      activeVoices = kept;
    }

    function scheduleNoteEvent(ev, whenCtxTime) {
      var buf = sampleCache[ev.midi];
      if (!buf) return;

      var src = audioCtx.createBufferSource();
      src.buffer = buf;

      // 音域・ベロシティ・softness 連動の個別ローパスフィルタ
      var filter = audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.Q.value = 0.65;
      var reg = clamp((ev.midi - 33) / 48, 0, 1);
      var openCut = lerp(950, 4800, ev.velocity) * lerp(0.75, 1.38, reg) * lerp(1.48, 0.44, state.softness);
      openCut = clamp(openCut, 480, 12500);
      var closedCut = clamp(openCut * 0.48, 360, 4200);
      filter.frequency.setValueAtTime(openCut, whenCtxTime);
      filter.frequency.exponentialRampToValueAtTime(closedCut, whenCtxTime + Math.min(1.6, buf.duration * 0.5));

      // ノートエンベロープ（冒頭フェードイン無し・即座に明瞭に立ち上がり、ペダル解除で静かに減衰）
      var envGain = audioCtx.createGain();
      var peakGain = Math.max(0.001, ev.gain);
      var sustainDur = Math.max(0.05, ev.sustainEndSec - ev.startSec);
      var releaseStart = whenCtxTime + sustainDur;
      var stopAt = Math.min(whenCtxTime + buf.duration, releaseStart + ev.releaseSec + 0.05);

      envGain.gain.setValueAtTime(peakGain, whenCtxTime);
      if (releaseStart < whenCtxTime + buf.duration) {
        envGain.gain.setValueAtTime(peakGain, releaseStart);
        envGain.gain.exponentialRampToValueAtTime(0.0001, releaseStart + ev.releaseSec);
      }

      // 鍵盤位置連動ステレオパン（低音 -0.28 〜 高音 +0.28）
      var panVal = lerp(-0.28, 0.28, reg);
      src.connect(filter);
      filter.connect(envGain);
      if (typeof audioCtx.createStereoPanner === 'function') {
        var panner = audioCtx.createStereoPanner();
        panner.pan.setValueAtTime(panVal, whenCtxTime);
        envGain.connect(panner);
        panner.connect(voiceBus);
      } else {
        envGain.connect(voiceBus);
      }

      src.start(whenCtxTime);
      src.stop(stopAt + 0.02);

      // 鍵盤ビジュアライザ用の点灯時間（最低 0.18s、最長 sustainEnd まで）
      var visualEndAt = whenCtxTime + Math.max(0.18, Math.min(sustainDur, buf.duration * 0.85));

      var voiceEntry = {
        midi: ev.midi,
        voice: ev.voice,
        voiceName: ev.voiceName,
        velocity: ev.velocity,
        songStartSec: ev.startSec,
        songVisualEndSec: ev.startSec + Math.max(0.18, Math.min(sustainDur, buf.duration * 0.85)),
        startedAt: whenCtxTime,
        endsAt: visualEndAt,
        stopAt: stopAt,
        src: src,
        envGain: envGain,
      };
      activeVoices.push(voiceEntry);

      src.onended = function () {
        try { src.disconnect(); } catch (_) {}
        try { filter.disconnect(); } catch (_) {}
        try { envGain.disconnect(); } catch (_) {}
      };
    }

    function findFirstEventIndex(songSec) {
      var evs = timeline.events;
      var lo = 0;
      var hi = evs.length;
      while (lo < hi) {
        var mid = (lo + hi) >> 1;
        if (evs[mid].startSec < songSec - 0.005) lo = mid + 1;
        else hi = mid;
      }
      return lo;
    }

    function schedulerTick(sessionId) {
      if (state.disposed || !state.playing || sessionId !== playSessionId) return;

      var now = audioCtx.currentTime;
      var useAudioClock = isAudioClockAdvancing();
      var songNow = useAudioClock
        ? (now - playStartCtxTime)
        : (wallNowSec() - playStartWallSec);

      // 再生開始後に AudioContext が後から走り出した場合は基準を同期
      if (useAudioClock) {
        pruneFinishedVoices(now);
      } else {
        if (activeVoices.length > 0) {
          var kept = [];
          for (var k = 0; k < activeVoices.length; k++) {
            if (activeVoices[k].songVisualEndSec + 0.5 > songNow) {
              kept.push(activeVoices[k]);
            }
          }
          activeVoices = kept;
        }
      }

      var horizonSongSec = songNow + LOOKAHEAD_SEC;
      var evs = timeline.events;

      while (nextEventIdx < evs.length && evs[nextEventIdx].startSec <= horizonSongSec) {
        var ev = evs[nextEventIdx];
        nextEventIdx++;
        if (useAudioClock) {
          var when = playStartCtxTime + ev.startSec;
          if (when >= now - 0.025) {
            scheduleNoteEvent(ev, Math.max(now, when));
          }
        } else {
          // AudioContext クロック未進行時は即時点または先読み差分でスケジュール
          var delta = ev.startSec - songNow;
          if (delta >= -0.025) {
            scheduleNoteEvent(ev, now + Math.max(0, delta));
          }
        }
      }

      // 曲の末尾（最終余韻まで）到達チェック
      if (songNow >= timeline.totalTimeSec) {
        clearScheduler();
        state.playing = false;
        state.paused = false;
        state.offsetSec = 0;
        activeVoices = [];
        // フェーズ7 P7-4：自然終了時も出力を切り離して無音コンボルバ処理を停止する
        disconnectOutput();
        emitState();
        if (onEnded && !state.disposed) {
          try { onEnded(); } catch (_) {}
        }
      }
    }

    function clearScheduler() {
      if (schedulerTimer !== null) {
        clearInterval(schedulerTimer);
        schedulerTimer = null;
      }
    }

    function startPlaybackFromSec(songSec, sessionId) {
      if (state.disposed || sessionId !== playSessionId) return;
      clearScheduler();
      stopAllActiveVoices(0.045);
      // フェーズ7 P7-4：再生開始・再開時に出力を再接続
      connectOutput();

      var clampedSec = clamp(songSec, 0, Math.max(0, timeline.totalTimeSec - 0.1));
      state.offsetSec = clampedSec;
      state.playing = true;
      state.paused = false;

      // 冒頭（0秒）開始時はごく小さな安全リード（12ms）で 1 音目のアタック欠けを防止しつつ即時発音
      var lead = 0.012;
      startCtxSnapshot = audioCtx.currentTime;
      playStartCtxTime = startCtxSnapshot + lead - clampedSec;
      playStartWallSec = wallNowSec() + lead - clampedSec;
      nextEventIdx = findFirstEventIndex(clampedSec);

      schedulerTick(sessionId);
      schedulerTimer = setInterval(function () {
        schedulerTick(sessionId);
      }, SCHEDULER_MS);

      emitState();
    }

    function play(fromBeat) {
      if (state.disposed) return Promise.resolve();
      var targetSec = (typeof fromBeat === 'number' && isFinite(fromBeat))
        ? timeline.beatToSec(clamp(fromBeat, 0, SCORE_META.beats))
        : (state.playing ? getCurrentSongSec() : state.offsetSec);

      var mySession = ++playSessionId;
      // フェーズ7 P7-4：play() 開始時に出力を自動再接続（停止中の切り離しから復帰）
      connectOutput();

      // AudioContext.resume() はユーザージェスチャ同期内で即呼出（未応答環境で詰まらないよう上限 120ms で保護）
      var resumeP = Promise.resolve();
      if (audioCtx.state === 'suspended' && typeof audioCtx.resume === 'function') {
        var rawResume = null;
        try {
          rawResume = audioCtx.resume();
        } catch (_) {}
        if (rawResume && typeof rawResume.then === 'function') {
          resumeP = Promise.race([
            rawResume.catch(function () {}),
            new Promise(function (resolve) { setTimeout(resolve, 120); }),
          ]);
        }
      }

      var prepP = state.ready ? Promise.resolve() : prepare();

      return Promise.all([resumeP, prepP]).then(function () {
        startPlaybackFromSec(targetSec, mySession);
      });
    }

    function pause() {
      if (state.disposed || !state.playing) return;
      playSessionId++;
      state.offsetSec = getCurrentSongSec();
      state.playing = false;
      state.paused = true;
      clearScheduler();
      stopAllActiveVoices(0.06);
      // フェーズ7 P7-4：一時停止時は 2.2 秒 IR Convolver の無音処理を止めるため出力を切り離す
      disconnectOutput();
      emitState();
    }

    function stop() {
      if (state.disposed) return;
      playSessionId++;
      clearScheduler();
      stopAllActiveVoices(0.055);
      state.playing = false;
      state.paused = false;
      state.offsetSec = 0;
      nextEventIdx = 0;
      // フェーズ7 P7-4：停止時は出力を切り離す（次回 play() で自動再接続）
      disconnectOutput();
      emitState();
    }

    function seekToSec(targetSec) {
      if (state.disposed) return;
      var clamped = clamp(targetSec, 0, timeline.totalTimeSec);
      if (state.playing) {
        var mySession = ++playSessionId;
        startPlaybackFromSec(clamped, mySession);
      } else {
        state.offsetSec = clamped;
        nextEventIdx = findFirstEventIndex(clamped);
        emitState();
      }
    }

    function seekToBar(bar1Based) {
      var bar = clamp(Math.round(bar1Based || 1), 1, SCORE_META.bars);
      var beat = (bar - 1) * 3;
      seekToSec(timeline.beatToSec(beat));
    }

    function seekToRatio(ratio) {
      var r = clamp(typeof ratio === 'number' ? ratio : 0, 0, 1);
      seekToSec(r * timeline.totalTimeSec);
    }

    function setOptions(patch) {
      if (state.disposed || !patch || typeof patch !== 'object') return getState();

      var prevBpm = state.bpm;

      if (patch.preset && PRESETS[patch.preset]) {
        var p = PRESETS[patch.preset];
        state.preset = p.id;
        state.bpm = p.bpm;
        state.reverb = p.reverb;
        state.softness = p.softness;
      }

      if (typeof patch.volume === 'number' && isFinite(patch.volume)) {
        state.volume = clamp(patch.volume, 0, 1.5);
      }
      if (typeof patch.bpm === 'number' && isFinite(patch.bpm)) {
        state.bpm = clamp(patch.bpm, 40, 120);
      }
      if (typeof patch.reverb === 'number' && isFinite(patch.reverb)) {
        state.reverb = clamp(patch.reverb, 0, 1);
      }
      if (typeof patch.softness === 'number' && isFinite(patch.softness)) {
        state.softness = clamp(patch.softness, 0, 1);
      }

      applyAudioParams(false);

      // テンポ変更時は現在拍位置を保ったままタイムラインを再構築
      if (state.bpm !== prevBpm) {
        var curBeat = timeline.secToBeat(getCurrentSongSec());
        timeline = buildTimeline(state.bpm);
        var mappedSec = timeline.beatToSec(curBeat);
        if (state.playing) {
          var mySession = ++playSessionId;
          startPlaybackFromSec(mappedSec, mySession);
          return getState();
        } else {
          state.offsetSec = mappedSec;
        }
      }

      emitState();
      return getState();
    }

    function getActiveNotes() {
      if (!state.playing || state.disposed) return [];
      var useAudioClock = isAudioClockAdvancing();
      var now = audioCtx.currentTime;
      var songNow = getCurrentSongSec();
      if (useAudioClock) {
        pruneFinishedVoices(now);
      }
      var out = [];
      for (var i = 0; i < activeVoices.length; i++) {
        var v = activeVoices[i];
        var isActive = useAudioClock
          ? (v.startedAt <= now + 0.015 && v.endsAt >= now)
          : (v.songStartSec <= songNow + 0.015 && v.songVisualEndSec >= songNow);
        if (isActive) {
          out.push({
            midi: v.midi,
            voice: v.voice,
            voiceName: v.voiceName,
            velocity: v.velocity,
            startedAt: v.startedAt,
            endsAt: v.endsAt,
          });
        }
      }
      return out;
    }

    function dispose() {
      if (state.disposed) return;
      state.disposed = true;
      playSessionId++;
      clearScheduler();
      stopAllActiveVoices(0.02);
      if (prepareCancel) {
        try { prepareCancel(); } catch (_) {}
        prepareCancel = null;
      }
      cleanupSynthWorker();
      try { voiceBus.disconnect(); } catch (_) {}
      try { dryGain.disconnect(); } catch (_) {}
      try { convolver.disconnect(); } catch (_) {}
      try { wetGain.disconnect(); } catch (_) {}
      try { warmthLowShelf.disconnect(); } catch (_) {}
      try { warmthHighShelf.disconnect(); } catch (_) {}
      try { warmthLowPass.disconnect(); } catch (_) {}
      try { masterGain.disconnect(); } catch (_) {}
      isOutputConnected = false;
      sampleCache = {};
    }

    return {
      prepare: prepare,
      play: play,
      pause: pause,
      stop: stop,
      seekToBar: seekToBar,
      seekToRatio: seekToRatio,
      setOptions: setOptions,
      getState: getState,
      getActiveNotes: getActiveNotes,
      dispose: dispose,
    };
  }

  return {
    SCORE_META: SCORE_META,
    SCORE_NOTES: SCORE_NOTES,
    VOICE_NAMES: VOICE_NAMES,
    PRESETS: PRESETS,
    SECTIONS: SECTIONS,
    buildTimeline: buildTimeline,
    synthesizePianoNotePcm: synthesizePianoNotePcm,
    generateRoomImpulseResponseData: generateRoomImpulseResponseData,
    createPlayer: createPlayer,
  };
});
