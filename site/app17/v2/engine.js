/* 漢字の成り立ち v2 — 純粋エンジン（古文字一次資料＋強メタボール墨変身・線画化・形声・タイムライン） */
(function () {
  'use strict';

  const NS = 'http://www.w3.org/2000/svg';
  const CORE = window.KanjiOriginCore;
  const MORPH = window.KanjiMorph;
  const DATA = window.KANJI_ORIGIN_DATA || {};
  const SAMPLE_COUNT = 28;
  const REDUCED_MOTION = Boolean(
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  const ANCIENT_INK_COLOR = '#3a332c';
  const ANCIENT_SEMANTIC_COLOR = '#b83a2b';
  const ANCIENT_PHONETIC_COLOR = '#285987';

  // 墨アニメーション調整（?tune=1 の隠し調整パネルからリアルタイム変更可能）
  const DEFAULT_INK_TUNE = {
    transMs: 2400,        // 遷移1区間の時間（400..6000）
    endHoldMs: 2000,      // 両端（漢字 1.0 と原形 0.0）の静止ホールド（200..6000）
    midHoldMs: 1800,      // 中間駅の静止ホールド（200..6000）
    easing: 'sine',       // 'sine' | 'cubic' | 'linear'
    gooDisp: 26,          // 通常メタボール: 変位（0..40）
    gooBlur: 6.4,         // 通常メタボール: ぼかし（0..12）
    gooGain: 34,          // 通常メタボール: アルファゲイン（4..50）
    gooBias: -12.5,       // 通常メタボール: アルファバイアス（-24..0）
    goo0Disp: 16,         // Stage 0（絵→古文字）: 変位（0..40）
    goo0Blur: 3,          // Stage 0: ぼかし（0..10）
    goo0Gain: 38,         // Stage 0: アルファゲイン（4..50）
    goo0Bias: -14.5,      // Stage 0: アルファバイアス（-24..0）
    noiseFreq: 0.014,     // ノイズ周波数（基準 0.014、0.004..0.08）
    noiseOctaves: 3,      // ノイズオクターブ数（1..4）
    wavePower: 0.85,      // 波形 sin(pi*u) のべき乗（0.4..3.0）
    overlapSpan: 0.44,    // 前後レイヤーの重なり幅（0.08..0.60）
    pullPos: 0.5,         // 重心の引き寄せ係数（0..0.9）
    pullScale: 0.46,      // 縦横比の引き寄せ係数（0..0.8）
    lineArtEnd: 0.32,     // 線画化が完了する u（0.10..0.60）
    lineArtMaxWidth: 4.2, // 線画の線幅上限（1.0..8.0）
    inkMixEnd: 0.34       // 墨色ミックス完了 u（0.10..0.60）
  };

  const INK_TUNE_NUM_RANGES = {
    transMs: [400, 6000],
    endHoldMs: [200, 6000],
    midHoldMs: [200, 6000],
    gooDisp: [0, 40],
    gooBlur: [0, 12],
    gooGain: [4, 50],
    gooBias: [-24, 0],
    goo0Disp: [0, 40],
    goo0Blur: [0, 10],
    goo0Gain: [4, 50],
    goo0Bias: [-24, 0],
    noiseFreq: [0.004, 0.08],
    noiseOctaves: [1, 4],
    wavePower: [0.4, 3.0],
    overlapSpan: [0.08, 0.6],
    pullPos: [0, 0.9],
    pullScale: [0, 0.8],
    lineArtEnd: [0.1, 0.6],
    lineArtMaxWidth: [1.0, 8.0],
    inkMixEnd: [0.1, 0.6]
  };
  const INK_TUNE_EASINGS = ['sine', 'cubic', 'linear'];
  const inkTune = Object.assign({}, DEFAULT_INK_TUNE);
  const cycleCache = Object.create(null);

  let stageUid = 0;

  const COLORS = {
    ink: '#3a332c',
    inkStrong: '#221e1a',
    inkSoft: '#63584d',
    water: '#5fa8cc',
    waterDeep: '#357396',
    indigo: '#4d7ea8',
    indigoLine: '#2b6496',
    indigoDeep: '#2d5478',
    vermilion: '#c4452b',
    vermilionSoft: '#e36846',
    paperStage: '#fdfaf3'
  };

  const V1_FILL_COLORS = {
    main: '#25221d',
    semantic: '#c4452b',
    phonetic: '#2b6496',
    foliage: '#5c7d52',
    mountain: '#4c6472',
    horse: '#7d6245',
    water: '#3f7f95',
    sun: '#cf6242',
    gold: '#b8892f',
    earth: '#8a6a45',
    sky: '#5b7fa6'
  };

  const V1_STROKE_COLORS = {
    main: '#25221d',
    semantic: '#c4452b',
    phonetic: '#2b6496'
  };

  const SECTION_LIST = [
    { mode: 'pictograph', title: '象形・指事' },
    { mode: 'ideograph', title: '会意' },
    { mode: 'phono', title: '形声' }
  ];

  const MODE_LABEL = {
    pictograph: '象形・指事',
    ideograph: '会意',
    phono: '形声'
  };

  // 往復（ピンポン）ループ: 現代漢字(1.0) → 時代… → 原形(0.0) → 時代… → 現代漢字(1.0)
  // 往路・復路とも全区間で同一速度・同一イージング（既定 easeInOutSine）

  function easeInOutSine(t) {
    const x = clamp01(t);
    return 0.5 - 0.5 * Math.cos(Math.PI * x);
  }

  function invEaseInOutSine(y) {
    return Math.acos(1 - 2 * clamp01(y)) / Math.PI;
  }

  function easeInkBy(t) {
    const x = clamp01(t);
    if (inkTune.easing === 'linear') return x;
    if (inkTune.easing === 'cubic') return easeInOutCubic(x);
    return easeInOutSine(x);
  }

  function invEaseInOutCubic(y) {
    const t = clamp01(y);
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 40; i++) {
      const mid = (lo + hi) * 0.5;
      if (easeInOutCubic(mid) < t) lo = mid;
      else hi = mid;
    }
    return (lo + hi) * 0.5;
  }

  function invEaseInkBy(y) {
    const t = clamp01(y);
    if (inkTune.easing === 'linear') return t;
    if (inkTune.easing === 'cubic') return invEaseInOutCubic(t);
    return invEaseInOutSine(t);
  }

  function clearCycleCache() {
    for (const key in cycleCache) {
      if (Object.prototype.hasOwnProperty.call(cycleCache, key)) delete cycleCache[key];
    }
  }

  function clampTuneNumber(v, lo, hi) {
    if (!Number.isFinite(v)) return lo;
    return Math.min(hi, Math.max(lo, v));
  }

  function getInkTuneConfig() {
    return Object.assign({}, inkTune);
  }

  function getDefaultInkTuneConfig() {
    return Object.assign({}, DEFAULT_INK_TUNE);
  }

  function setInkTuneConfig(partial) {
    if (!partial || typeof partial !== 'object') return getInkTuneConfig();
    let timingChanged = false;
    for (const key in partial) {
      if (!Object.prototype.hasOwnProperty.call(partial, key)) continue;
      const val = partial[key];
      if (key === 'easing') {
        const s = String(val == null ? '' : val);
        if (INK_TUNE_EASINGS.indexOf(s) >= 0 && s !== inkTune.easing) {
          inkTune.easing = s;
          timingChanged = true;
        }
        continue;
      }
      if (!Object.prototype.hasOwnProperty.call(INK_TUNE_NUM_RANGES, key)) continue;
      const num = Number(val);
      if (!Number.isFinite(num)) continue;
      const range = INK_TUNE_NUM_RANGES[key];
      let clamped = clampTuneNumber(num, range[0], range[1]);
      if (key === 'noiseOctaves') clamped = Math.round(clamped);
      if (clamped !== inkTune[key]) {
        inkTune[key] = clamped;
        if (key === 'transMs' || key === 'endHoldMs' || key === 'midHoldMs') timingChanged = true;
      }
    }
    if (timingChanged) clearCycleCache();
    return getInkTuneConfig();
  }

  function resetInkTuneConfig() {
    for (const key in DEFAULT_INK_TUNE) {
      if (Object.prototype.hasOwnProperty.call(DEFAULT_INK_TUNE, key)) inkTune[key] = DEFAULT_INK_TUNE[key];
    }
    clearCycleCache();
    return getInkTuneConfig();
  }

  function cycleForStageCount(n) {
    const N = Math.max(2, n | 0);
    if (cycleCache[N]) return cycleCache[N];
    const segments = [];
    let t = 0;
    function push(dur, from, to, dir) {
      segments.push({ t0: t, t1: t + dur, from: from, to: to, dir: dir });
      t += dur;
    }
    const anchors = [];
    for (let k = 0; k < N; k++) anchors.push(1 - k / (N - 1));

    // 往路（現代漢字 1.0 → 原形 0.0）: dir = -1
    push(inkTune.endHoldMs, anchors[0], anchors[0], -1);
    for (let k = 0; k < N - 1; k++) {
      push(inkTune.transMs, anchors[k], anchors[k + 1], -1);
      if (k === N - 2) push(inkTune.endHoldMs, anchors[k + 1], anchors[k + 1], 1);
      else push(inkTune.midHoldMs, anchors[k + 1], anchors[k + 1], -1);
    }

    // 復路（原形 0.0 → 現代漢字 1.0）: dir = +1
    for (let k = N - 1; k >= 1; k--) {
      push(inkTune.transMs, anchors[k], anchors[k - 1], 1);
      if (k - 1 > 0) push(inkTune.midHoldMs, anchors[k - 1], anchors[k - 1], 1);
    }
    const cyc = { segments: segments, total: t };
    cycleCache[N] = cyc;
    return cyc;
  }

  // ---------- 基本ユーティリティ ----------

  function clamp01(v) {
    if (!Number.isFinite(v)) return 0;
    if (v < 0) return 0;
    if (v > 1) return 1;
    return v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function round2(v) {
    return Math.round(v * 100) / 100;
  }

  function round3(v) {
    return Math.round(v * 1000) / 1000;
  }

  function easeInOutCubic(t) {
    const x = clamp01(t);
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  }

  function svgNode(tag, attrs, parent) {
    const el = document.createElementNS(NS, tag);
    if (attrs) {
      for (const k in attrs) {
        if (Object.prototype.hasOwnProperty.call(attrs, k) && attrs[k] !== undefined && attrs[k] !== null) {
          el.setAttribute(k, String(attrs[k]));
        }
      }
    }
    if (parent) parent.appendChild(el);
    return el;
  }

  function setOpacity(el, v) {
    if (!el) return;
    el.setAttribute('opacity', String(round3(clamp01(v))));
  }

  function pointsToPath(points) {
    if (!points || points.length === 0) return '';
    if (MORPH && typeof MORPH.pointsToSvgPath === 'function') {
      return MORPH.pointsToSvgPath(points);
    }
    let d = 'M ' + round2(points[0][0]) + ' ' + round2(points[0][1]);
    for (let i = 1; i < points.length; i++) {
      d += ' L ' + round2(points[i][0]) + ' ' + round2(points[i][1]);
    }
    return d;
  }

  function resamplePath(d, count) {
    if (CORE && typeof CORE.resamplePath === 'function') {
      return CORE.resamplePath(d, count);
    }
    return [];
  }

  function normalizePoints(points, count) {
    const n = count || SAMPLE_COUNT;
    if (!Array.isArray(points) || points.length === 0) return [];
    if (points.length === n) return points;
    if (points.length >= 2) {
      const re = resamplePath(pointsToPath(points), n);
      if (re && re.length) return re;
    }
    const out = [];
    const last = points[points.length - 1];
    for (let i = 0; i < n; i++) {
      out.push(points[i] || last);
    }
    return out;
  }

  // ---------- 古文字ストロークの読み込み ----------

  function distributeCounts(total, parts) {
    const base = Math.floor(total / parts);
    const rem = total - base * parts;
    const out = [];
    for (let i = 0; i < parts; i++) out.push(base + (i < rem ? 1 : 0));
    return out;
  }

  function normalizeCounts(counts, total) {
    const out = counts.map(function (n) {
      const v = Math.round(Number(n));
      return Number.isFinite(v) && v >= 1 ? v : 1;
    });
    let sum = out.reduce(function (s, n) { return s + n; }, 0);
    if (sum < total) {
      out[out.length - 1] += total - sum;
    } else if (sum > total) {
      let over = sum - total;
      // 大きい要素から削る（各要素は最低1点を維持）
      const order = out
        .map(function (n, i) { return { n: n, i: i }; })
        .sort(function (a, b) { return b.n - a.n; });
      for (let k = 0; k < order.length && over > 0; k++) {
        const idx = order[k].i;
        const can = out[idx] - 1;
        const take = Math.min(can, over);
        out[idx] -= take;
        over -= take;
      }
      if (over > 0) return distributeCounts(total, out.length);
    }
    return out;
  }

  function resampleAncient(a) {
    if (!a) return null;

    if (Array.isArray(a.parts) && a.parts.length > 0) {
      const parts = a.parts;
      let counts;
      if (Array.isArray(a.counts) && a.counts.length === parts.length) {
        counts = normalizeCounts(a.counts, SAMPLE_COUNT);
      } else {
        counts = distributeCounts(SAMPLE_COUNT, parts.length);
      }
      const pts = [];
      for (let i = 0; i < parts.length; i++) {
        if (typeof parts[i] !== 'string' || !parts[i].trim()) continue;
        const sub = resamplePath(parts[i], counts[i]);
        if (!sub || !sub.length) continue;
        for (let j = 0; j < sub.length; j++) {
          pts.push([sub[j][0], sub[j][1]]);
        }
      }
      if (pts.length === SAMPLE_COUNT) return pts;
      if (pts.length > 0) return normalizePoints(pts, SAMPLE_COUNT);
    }

    if (typeof a.d === 'string' && a.d.trim()) {
      const p = resamplePath(a.d, SAMPLE_COUNT);
      if (p && p.length) return p;
    }

    return null;
  }

  function buildStrokeModels(entry, v1Item) {
    const v1Strokes = v1Item && Array.isArray(v1Item.strokes) ? v1Item.strokes : [];
    const ancient = Array.isArray(entry.ancientStrokes) && entry.ancientStrokes.length === v1Strokes.length
      ? entry.ancientStrokes
      : null;

    return v1Strokes.map(function (v1s, i) {
      const a = ancient ? (ancient[i] || null) : null;
      let s1 = resampleAncient(a);
      if (!s1) {
        const fallback = v1s.s1 || (Array.isArray(v1s.stages) && v1s.stages[Math.min(1, v1s.stages.length - 1)]);
        s1 = normalizePoints(fallback || [], SAMPLE_COUNT);
      }
      const s2raw = v1s.s2 || (Array.isArray(v1s.stages) && v1s.stages[v1s.stages.length - 1]) || s1;
      const s2 = normalizePoints(s2raw, SAMPLE_COUNT);
      const role = (a && a.role) ? a.role : (v1s.role || 'main');
      const w1 = (a && Number.isFinite(Number(a.w1))) ? Number(a.w1) : 3.8;
      const w2 = Number.isFinite(Number(v1s.w2)) ? Number(v1s.w2) : 4.9;
      return { role: role, s1: s1, s2: s2, w1: w1, w2: w2 };
    });
  }

  function strokeColor(role, mode) {
    if (role === 'semantic') return COLORS.vermilion;
    if (role === 'phonetic') return COLORS.indigoLine;
    if (mode === 'phono') return COLORS.indigoLine;
    return COLORS.ink;
  }

  // ---------- タイムライン補間関数 ----------

  function illustrationOpacity(p) {
    if (p <= 0.14) return 1;
    if (p <= 0.26) return lerp(1, 0.72, (p - 0.14) / 0.12);
    if (p <= 0.46) return lerp(0.72, 0, (p - 0.26) / 0.20);
    return 0;
  }

  function ancientStrokeOpacity(p) {
    if (p <= 0.14) return lerp(0, 0.92, p / 0.14);
    if (p <= 0.26) return lerp(0.92, 1, (p - 0.14) / 0.12);
    return 1;
  }

  function guideOpacity(p) {
    if (p < 0.985) return 0;
    return easeInOutCubic(clamp01((p - 0.985) / 0.015));
  }

  function morphAmount(p) {
    if (p <= 0.5) return 0;
    return easeInOutCubic(clamp01((p - 0.5) / 0.5));
  }

  function phonoCardOpacity(p) {
    if (p <= 0) return 1;
    if (p >= 0.36) return 0;
    return 1 - easeInOutCubic(p / 0.36);
  }

  function interpolatePoints(s1, s2, u) {
    if (u <= 0) return s1;
    if (u >= 1) return s2;
    const n = Math.min(s1.length, s2.length);
    const out = new Array(n);
    for (let i = 0; i < n; i++) {
      out[i] = [lerp(s1[i][0], s2[i][0], u), lerp(s1[i][1], s2[i][1], u)];
    }
    return out;
  }

  // ---------- ステージ描画コア（200x200 空間） ----------

  function buildGuideLayer(parent) {
    const g = svgNode('g', { 'data-layer': 'guide', opacity: '0' }, parent);
    svgNode('rect', {
      x: 10, y: 10, width: 180, height: 180, rx: 4, ry: 4,
      fill: 'none', stroke: COLORS.ink, 'stroke-width': '1.2', 'stroke-opacity': '0.16'
    }, g);
    const dash = { stroke: COLORS.ink, 'stroke-width': '0.8', 'stroke-opacity': '0.15', 'stroke-dasharray': '5 6', 'stroke-linecap': 'round' };
    svgNode('line', Object.assign({ x1: 100, y1: 10, x2: 100, y2: 190 }, dash), g);
    svgNode('line', Object.assign({ x1: 10, y1: 100, x2: 190, y2: 100 }, dash), g);
    const diag = Object.assign({}, dash, { 'stroke-opacity': '0.10', 'stroke-dasharray': '3 7' });
    svgNode('line', Object.assign({ x1: 10, y1: 10, x2: 190, y2: 190 }, diag), g);
    svgNode('line', Object.assign({ x1: 190, y1: 10, x2: 10, y2: 190 }, diag), g);
    return g;
  }

  function buildPhonoCard(parent, phono) {
    const b = phono.phoneticBox || { x: 102, y: 26, w: 86, h: 148 };
    const x = Number(b.x) || 0;
    const y = Number(b.y) || 0;
    const w = Number(b.w) || 80;
    const h = Number(b.h) || 140;
    const char = typeof phono.phoneticChar === 'string' ? phono.phoneticChar : '';
    const reading = typeof phono.phoneticReading === 'string' ? phono.phoneticReading : '';

    svgNode('rect', {
      x: x, y: y, width: w, height: h, rx: 12, ry: 12,
      fill: '#fbf7ee', stroke: COLORS.indigo, 'stroke-width': '2.4'
    }, parent);
    svgNode('rect', {
      x: x + 5, y: y + 5, width: Math.max(0, w - 10), height: Math.max(0, h - 10), rx: 8, ry: 8,
      fill: 'none', stroke: COLORS.indigo, 'stroke-width': '0.9', 'stroke-opacity': '0.4', 'stroke-dasharray': '2 4'
    }, parent);

    const serif = '"Yu Mincho", "Hiragino Mincho ProN", "Noto Serif JP", serif';
    if (char) {
      const t = svgNode('text', {
        x: round2(x + w / 2),
        y: round2(y + h * 0.46),
        'text-anchor': 'middle',
        'dominant-baseline': 'central',
        'font-family': serif,
        'font-size': round2(Math.min(w * 0.62, h * 0.42)),
        'font-weight': '700',
        fill: COLORS.inkStrong
      }, parent);
      t.textContent = char;
    }
    if (reading) {
      svgNode('line', {
        x1: round2(x + w * 0.22), y1: round2(y + h * 0.68),
        x2: round2(x + w * 0.78), y2: round2(y + h * 0.68),
        stroke: COLORS.indigo, 'stroke-width': '0.9', 'stroke-opacity': '0.35'
      }, parent);
      const r = svgNode('text', {
        x: round2(x + w / 2),
        y: round2(y + h * 0.82),
        'text-anchor': 'middle',
        'dominant-baseline': 'central',
        'font-family': serif,
        'font-size': round2(Math.min(w * 0.26, 25)),
        'font-weight': '700',
        'letter-spacing': '0.08em',
        fill: COLORS.indigoLine
      }, parent);
      r.textContent = reading;
    }
  }

  function buildRadicalSvg(parent, phono) {
    const b = phono.radicalBox || { x: 10, y: 18, w: 72, h: 164 };
    const nested = svgNode('svg', {
      x: b.x, y: b.y, width: b.w, height: b.h,
      viewBox: '0 0 200 200',
      preserveAspectRatio: 'xMidYMid meet',
      overflow: 'hidden'
    }, parent);

    const lib = window.APP17_V2_RADICALS || {};
    const key = phono.radicalKey;
    const markup = key && typeof lib[key] === 'string' ? lib[key] : '';
    if (markup.trim()) {
      nested.innerHTML = markup;
    } else {
      // 未登録時の安全なフォールバック（部首名のみ静かに表示）
      const t = svgNode('text', {
        x: 100, y: 112, 'text-anchor': 'middle', 'dominant-baseline': 'central',
        'font-family': '"Yu Mincho", "Hiragino Mincho ProN", serif',
        'font-size': '96', 'font-weight': '700', fill: COLORS.inkSoft, opacity: '0.42'
      }, nested);
      t.textContent = key || '';
    }
    return nested;
  }

  function createStrokeView(parent, model, mode) {
    const el = svgNode('path', {
      fill: 'none',
      stroke: strokeColor(model.role, mode),
      'stroke-width': String(model.w1),
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      opacity: '0'
    }, parent);
    return { el: el, model: model };
  }

  function drawStrokeView(view, opacity, morphU) {
    const m = view.model;
    const pts = interpolatePoints(m.s1, m.s2, morphU);
    view.el.setAttribute('d', pointsToPath(pts));
    view.el.setAttribute('stroke-width', String(round2(lerp(m.w1, m.w2, morphU))));
    setOpacity(view.el, opacity);
  }

  // ---------- 一次資料の古文字SVG＋強メタボール墨汁・モーフ（統一エンジン） ----------

  function getAncientGlyph(key) {
    const lib = window.APP17_V2_ANCIENT_GLYPHS || {};
    const g = key && lib[key];
    if (!g || typeof g !== 'object') return null;
    if (typeof g.markup === 'string' && g.markup.trim()) return g;
    // 単体 SVG が無い部品古文字（top-level composite / eras のみ）も解決可能にする
    if (Array.isArray(g.eras) && g.eras.length > 0) return g;
    if (Array.isArray(g.parts) && g.parts.length > 0) return g;
    return null;
  }

  function resolveEraGlyph(era) {
    if (!era) return null;
    // 部品古文字合成ステージ: 複数の古文字/部首を parts で合成して1グリフとして扱う
    if (Array.isArray(era.parts) && era.parts.length > 0) {
      return {
        compositeParts: era.parts,
        script: era.script,
        scriptLabel: era.scriptLabel,
        originalForm: era.originalForm,
        note: era.note
      };
    }
    if (typeof era.radicalRef === 'string') {
      const rg = getAncientGlyph(era.radicalRef);
      if (rg) return rg;
    }
    return (typeof era.markup === 'string' && era.markup.trim()) ? era : null;
  }

  function eraLabel(era, originalFormOverride) {
    const g = resolveEraGlyph(era);
    const originalForm = (typeof originalFormOverride === 'string' && originalFormOverride)
      ? originalFormOverride
      : (g && g.originalForm);
    if (!g) {
      let baseLabel = (era && era.scriptLabel) || '古文字';
      if (originalForm) baseLabel += '（' + originalForm + '）';
      return baseLabel;
    }
    let label = g.scriptLabel || (era && era.scriptLabel) || (Array.isArray(g.compositeParts) ? '部品古文字' : '古文字');
    if (originalForm) label += '（' + originalForm + '）';
    return label;
  }

  const MAX_PART_MARKUP_DEPTH = 4;

  function round4(v) {
    return Math.round(v * 10000) / 10000;
  }

  // パーツのSVGマークアップを再帰解決する
  // 優先順: 1. 共通部首(APP17_V2_RADICALS) → 2. 単体漢字の illustrationSvg → 3. 入れ子 illustrationParts の合成
  function resolvePartMarkupInner(part, depth, seen) {
    if (typeof part !== 'string' || part.length === 0) return '';
    if (seen && seen.has(part)) return '';
    const lib = window.APP17_V2_RADICALS || {};
    const direct = lib[part];
    if (typeof direct === 'string' && direct.trim().length > 0) return direct;
    const entry = getV2Entry(part);
    if (!entry) return '';
    if (typeof entry.illustrationSvg === 'string' && entry.illustrationSvg.trim().length > 0) {
      return entry.illustrationSvg;
    }
    const parts = entry.illustrationParts;
    if (!Array.isArray(parts) || parts.length === 0) return '';
    if (depth >= MAX_PART_MARKUP_DEPTH) return '';

    const nextSeen = seen ? new Set(seen) : new Set();
    nextSeen.add(part);

    const chunks = [];
    for (let i = 0; i < parts.length; i++) {
      const spec = parts[i];
      if (!spec || typeof spec !== 'object' || typeof spec.part !== 'string' || !spec.part) return '';
      const box = spec.box;
      if (!box || typeof box !== 'object') return '';
      const bx = box.x, by = box.y, bw = box.w, bh = box.h;
      if (typeof bx !== 'number' || typeof by !== 'number' ||
        typeof bw !== 'number' || typeof bh !== 'number' ||
        !Number.isFinite(bx) || !Number.isFinite(by) || !Number.isFinite(bw) || !Number.isFinite(bh) ||
        !(bw > 0) || !(bh > 0)) {
        return '';
      }
      const sub = resolvePartMarkupInner(spec.part, depth + 1, nextSeen);
      if (typeof sub !== 'string' || sub.trim().length === 0) return '';

      const par = spec.preserveAspectRatio || 'xMidYMid meet';
      let sx, sy, ox, oy;
      if (par === 'none') {
        sx = bw / 200;
        sy = bh / 200;
        ox = bx;
        oy = by;
      } else {
        const s = Math.min(bw / 200, bh / 200);
        sx = s;
        sy = s;
        ox = bx + (bw - 200 * s) / 2;
        oy = by + (bh - 200 * s) / 2;
      }

      const cx = bx + bw / 2;
      const cy = by + bh / 2;
      const rot = Number(spec.rotate);
      const hasRot = Number.isFinite(rot) && rot !== 0;
      const flipX = Boolean(spec.flipX);

      const trParts = [];
      if (hasRot || flipX) {
        trParts.push('translate(' + round3(cx) + ',' + round3(cy) + ')');
        if (hasRot) trParts.push('rotate(' + round3(rot) + ')');
        if (flipX) trParts.push('scale(-1,1)');
        trParts.push('translate(' + round3(-cx) + ',' + round3(-cy) + ')');
      }
      trParts.push('translate(' + round3(ox) + ',' + round3(oy) + ')');
      trParts.push('scale(' + round4(sx) + ',' + round4(sy) + ')');

      chunks.push('<g transform="' + trParts.join(' ') + '">' + sub + '</g>');
    }
    return chunks.join('');
  }

  // パーツのSVGマークアップを解決する（共通部首 → 単体漢字の illustrationSvg → 入れ子 illustrationParts）
  function resolvePartMarkup(part, depth) {
    const d = (typeof depth === 'number' && Number.isFinite(depth) && depth >= 0) ? depth : 0;
    return resolvePartMarkupInner(part, d, null);
  }

  // 部品古文字の参照元を解決する（eraIndex 指定時は該当時代のみ。存在しなければ null）
  function resolveGlyphPartSource(partSpec) {
    if (!partSpec || typeof partSpec !== 'object' || typeof partSpec.glyphRef !== 'string') return null;
    const g = getAncientGlyph(partSpec.glyphRef);
    if (!g) return null;
    if (Number.isInteger(partSpec.eraIndex)) {
      if (Array.isArray(g.eras) && g.eras[partSpec.eraIndex]) {
        return resolveEraGlyph(g.eras[partSpec.eraIndex]);
      }
      return null;
    }
    return g;
  }

  // 原形イラスト（専用1枚絵または共通パーツ合成）が有効に定義されているか判定する
  function hasWholeIllustration(entry) {
    if (!entry || typeof entry !== 'object') return false;
    if (typeof entry.illustrationSvg === 'string' && entry.illustrationSvg.trim().length > 0) return true;
    const parts = entry.illustrationParts;
    if (!Array.isArray(parts) || parts.length === 0) return false;
    for (let i = 0; i < parts.length; i++) {
      const spec = parts[i];
      if (!spec || typeof spec !== 'object' || typeof spec.part !== 'string') return false;
      if (!resolvePartMarkup(spec.part)) return false;
      const box = spec.box;
      if (!box || typeof box !== 'object') return false;
      const nums = [box.x, box.y, box.w, box.h];
      for (let j = 0; j < nums.length; j++) {
        if (typeof nums[j] !== 'number' || !Number.isFinite(nums[j])) return false;
      }
      if (!(box.w > 0 && box.h > 0)) return false;
    }
    return true;
  }

  // ---------- 形声文字の赤（意符）・青（音符）色分け支援 ----------

  // 部首・異体字の等価テーブル（v1 の semanticPart / phoneticPart と複合パーツ glyphRef の照合用）
  const PHONO_RADICAL_EQUIV_GROUPS = [
    ['艹', '艸', '⺿', '⺾'],
    ['水', '氵', '氺'],
    ['言', '訁', '讠'],
    ['糸', '糹', '纟'],
    ['金', '釒', '钅'],
    ['手', '扌', '龵'],
    ['心', '忄', '㣺'],
    ['火', '灬'],
    ['犬', '犭'],
    ['玉', '王', '𤣩'],
    ['肉', '月'],
    ['辵', '辶', '⻌', '⻍'],
    ['示', '礻'],
    ['衣', '衤'],
    ['食', '飠', '饣'],
    ['刀', '刂'],
    ['人', '亻'],
    ['竹', '⺮'],
    ['攵', '攴'],
    ['阜', '阝', '⻖'],
    ['邑', '阝', '⻏'],
    ['老', '耂'],
    ['爪', '爫'],
    ['牛', '牜'],
    ['欠', '⺈']
  ];

  function normalizePhonoRadical(value) {
    const str = String(value == null ? '' : value).trim();
    if (!str) return '';
    for (let i = 0; i < PHONO_RADICAL_EQUIV_GROUPS.length; i++) {
      const group = PHONO_RADICAL_EQUIV_GROUPS[i];
      if (group.indexOf(str) >= 0) return group[0];
    }
    return str;
  }

  function samePhonoRadical(a, b) {
    const na = normalizePhonoRadical(a);
    const nb = normalizePhonoRadical(b);
    return Boolean(na && nb && na === nb);
  }

  let v1ItemIndexCache = null;

  function getV1PhonoItem(char) {
    if (!v1ItemIndexCache) {
      v1ItemIndexCache = Object.create(null);
      const items = Array.isArray(DATA.items) ? DATA.items : [];
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        if (it && typeof it.char === 'string') v1ItemIndexCache[it.char] = it;
      }
    }
    return v1ItemIndexCache[char] || null;
  }

  function getPhonoCompositePartsForChar(char) {
    const g = getAncientGlyph(char);
    if (!g) return null;
    const eras = (Array.isArray(g.eras) && g.eras.length) ? g.eras : [g];
    for (let i = 0; i < eras.length; i++) {
      const era = eras[i];
      if (era && Array.isArray(era.parts) && era.parts.length) return era.parts;
    }
    return null;
  }

  function getPhonoSplitsData() {
    const splits = window.APP17_V2_PHONO_SPLITS;
    return splits && typeof splits === 'object' ? splits : null;
  }

  function isValidPhonoRole(role) {
    return role === 'semantic' || role === 'phonetic';
  }

  // APP17_V2_PHONO_SPLITS.compositeRoles[char] からの役割解決
  // 対応形式: { glyphRef: role } / [role, ...]（index 順）/ [{ glyphRef?, index?, role }, ...]
  function roleFromCompositeRoles(char, partSpec) {
    const splits = getPhonoSplitsData();
    if (!splits || !splits.compositeRoles) return null;
    const table = splits.compositeRoles[char];
    if (!table) return null;
    const ref = typeof partSpec.glyphRef === 'string' ? partSpec.glyphRef : null;
    const idx = Number.isInteger(partSpec.index) ? partSpec.index : null;
    if (Array.isArray(table)) {
      // [{ glyphRef?, index?, role }]
      for (let i = 0; i < table.length; i++) {
        const e = table[i];
        if (typeof e === 'string') {
          if (idx !== null && idx === i && isValidPhonoRole(e)) return e;
          continue;
        }
        if (!e || typeof e !== 'object') continue;
        const eIdx = Number.isInteger(e.index) ? e.index : i;
        const eRef = typeof e.glyphRef === 'string' ? e.glyphRef : null;
        const matchRef = Boolean(ref && eRef && (ref === eRef || samePhonoRadical(ref, eRef)));
        const matchIdx = idx !== null && idx === eIdx;
        if (matchRef || matchIdx) {
          if (isValidPhonoRole(e.role)) return e.role;
        }
      }
      return null;
    }
    if (typeof table === 'object') {
      if (ref) {
        if (isValidPhonoRole(table[ref])) return table[ref];
        for (const key in table) {
          if (Object.prototype.hasOwnProperty.call(table, key) && typeof key === 'string' &&
            isValidPhonoRole(table[key]) && samePhonoRadical(key, ref)) {
            return table[key];
          }
        }
      }
      if (idx !== null && isValidPhonoRole(table[String(idx)])) return table[String(idx)];
    }
    return null;
  }

  // v1 データ（semanticPart / phoneticPart）との照合による直接判定
  function v1DirectPartRole(v1Item, glyphRef) {
    if (!v1Item || typeof glyphRef !== 'string' || !glyphRef) return null;
    if (v1Item.semanticPart && samePhonoRadical(v1Item.semanticPart, glyphRef)) return 'semantic';
    if (v1Item.phoneticPart && samePhonoRadical(v1Item.phoneticPart, glyphRef)) return 'phonetic';
    return null;
  }

  // パーツの静的な役割（role プロパティ / compositeRoles / v1 照合）
  function staticPhonoPartRole(char, partSpec, v1Item, index) {
    if (!partSpec || typeof partSpec !== 'object') return null;
    if (isValidPhonoRole(partSpec.role)) return partSpec.role;
    const withIdx = (Number.isInteger(index) && !Number.isInteger(partSpec.index))
      ? Object.assign({}, partSpec, { index: index })
      : partSpec;
    const fromSplits = roleFromCompositeRoles(char, withIdx);
    if (fromSplits) return fromSplits;
    return v1DirectPartRole(v1Item || getV1PhonoItem(char), partSpec.glyphRef);
  }

  // 形声文字のパーツ役割（semantic=意符 / phonetic=音符）を解決する
  function resolvePhonoPartRole(char, partSpec) {
    if (!partSpec || typeof partSpec !== 'object') return null;
    if (isValidPhonoRole(partSpec.role)) return partSpec.role;
    const v1Item = getV1PhonoItem(char);
    const direct = staticPhonoPartRole(char, partSpec, v1Item, partSpec.index);
    if (direct) return direct;
    // 2パーツ / 3パーツ構成: 片方の役割が確定していれば残余を補完する
    const parts = getPhonoCompositePartsForChar(char);
    if (Array.isArray(parts) && parts.length >= 2) {
      let pos = Number.isInteger(partSpec.index) ? partSpec.index : -1;
      if (pos < 0 && typeof partSpec.glyphRef === 'string') {
        for (let i = 0; i < parts.length; i++) {
          const p = parts[i];
          if (p && p.glyphRef === partSpec.glyphRef) { pos = i; break; }
        }
      }
      if (pos >= 0 && pos < parts.length) {
        const roles = parts.map(function (p, i) {
          return staticPhonoPartRole(char, p, v1Item, i);
        });
        let semIdx = -1;
        let phoIdx = -1;
        let semCount = 0;
        let phoCount = 0;
        for (let i = 0; i < roles.length; i++) {
          if (roles[i] === 'semantic') { semCount++; semIdx = i; }
          else if (roles[i] === 'phonetic') { phoCount++; phoIdx = i; }
        }
        if (semCount === 1 && semIdx !== pos) return 'phonetic';
        if (phoCount === 1 && phoIdx !== pos) return 'semantic';
      }
    }
    return null;
  }

  function isValidPhonoColorSplit(def) {
    if (!def || typeof def !== 'object') return false;
    const type = def.type;
    if (type === 'lr') {
      return Number.isFinite(def.x) && def.x > 0 && def.x < 1.2 &&
        (def.semantic === 'left' || def.semantic === 'right');
    }
    if (type === 'tb') {
      return Number.isFinite(def.y) && def.y > 0 && def.y < 1.2 &&
        (def.semantic === 'top' || def.semantic === 'bottom');
    }
    if (type === 'rect') {
      const r = def.rect;
      if (!r || typeof r !== 'object') return false;
      if (![r.x, r.y, r.w, r.h].every(function (v) { return typeof v === 'number' && Number.isFinite(v); })) return false;
      if (!(r.w > 0 && r.h > 0)) return false;
      return def.semantic === 'inside' || def.semantic === 'outside';
    }
    if (type === 'paths') {
      if (!Array.isArray(def.semantic) || def.semantic.length === 0) return false;
      return def.semantic.every(function (v) { return Number.isInteger(v) && v >= 0; });
    }
    return false;
  }

  // 単一 SVG 古文字の分割定義を解決する（era.colorSplit → APP17_V2_PHONO_SPLITS.eras[char]）
  function resolvePhonoColorSplit(char, era, eraIndex, glyph) {
    if (era && isValidPhonoColorSplit(era.colorSplit)) return era.colorSplit;
    const splits = getPhonoSplitsData();
    const table = splits && splits.eras ? splits.eras[char] : null;
    if (!table) return null;
    let def = null;
    if (Array.isArray(table)) {
      if (Number.isInteger(eraIndex) && isValidPhonoColorSplit(table[eraIndex])) {
        def = table[eraIndex];
      } else {
        for (let i = 0; i < table.length; i++) {
          const e = table[i];
          if (!e || typeof e !== 'object') continue;
          if (e.script && era && e.script === era.script) {
            const cand = e.split || e.colorSplit || e;
            if (isValidPhonoColorSplit(cand)) { def = cand; break; }
          }
        }
      }
    } else if (typeof table === 'object') {
      if (Number.isInteger(eraIndex) && Object.prototype.hasOwnProperty.call(table, String(eraIndex))) {
        def = table[String(eraIndex)];
      } else if (era && typeof era.script === 'string' && Object.prototype.hasOwnProperty.call(table, era.script)) {
        def = table[era.script];
      }
      if (def && typeof def === 'object' && !isValidPhonoColorSplit(def) && isValidPhonoColorSplit(def.split)) {
        def = def.split;
      }
    }
    return isValidPhonoColorSplit(def) ? def : null;
  }

  // 可変ステージ配列（原形 → 時代1 → 時代2 … → 漢字）を構築する
  function buildStagePlan(entry) {
    const g = getAncientGlyph(entry.char);
    let eras = [];
    if (g && Array.isArray(g.eras) && g.eras.length) {
      eras = g.eras.slice();
    } else if (g) {
      eras = [g];
    }
    // 形声でも「文字全体のイラスト（1枚絵またはパーツ合成）＋部首単体参照なしの全体古文字」なら
    // 象形・会意と同じ統一全体描画経路へ
    const hasWhole = hasWholeIllustration(entry);
    const hasRadicalRefEra = eras.some(function (era) { return era && era.radicalRef; });
    const isPhono = Boolean(entry.mode === 'phono' && entry.phonoConfig && typeof entry.phonoConfig === 'object' &&
      !(hasWhole && !hasRadicalRefEra));
    const phono = isPhono ? entry.phonoConfig : null;
    const isPhonoColor = !isPhono && entry.mode === 'phono';
    const items = new Array();
    // 小3以降（または skipOrigin: true）は Stage 0 原形イラストを省き、古文字⇔現代漢字で構成する
    const v1Meta = getV1PhonoItem(entry.char);
    const includeOrigin = entry.skipOrigin !== true && !(v1Meta && Number(v1Meta.grade) >= 3);
    if (includeOrigin) {
      items.push({ kind: 'origin', label: '原形' });
    }
    // 歴史ジャンプ定義の eraOriginalForms（例: 四の甲骨文「亖」・小篆「四」）を該当時代ラベルへ反映
    const historyJump = getHistoryJump(entry.char);
    const eraOriginalForms = (historyJump && historyJump.eraOriginalForms && typeof historyJump.eraOriginalForms === 'object')
      ? historyJump.eraOriginalForms
      : null;
    function labelForEra(era, idx) {
      const override = eraOriginalForms && Object.prototype.hasOwnProperty.call(eraOriginalForms, idx)
        ? eraOriginalForms[idx]
        : null;
      return eraLabel(era, override);
    }
    eras.forEach(function (era, i) {
      if (isPhono) {
        if (i === 0) {
          items.push({ kind: 'radicalAncient', era: era, glyph: resolveEraGlyph(era), label: labelForEra(era, i) });
        } else {
          items.push({ kind: 'combinedAncient', era: era, glyph: resolveEraGlyph(era), label: labelForEra(era, i) });
        }
      } else {
        items.push({ kind: 'ancient', era: era, eraIndex: i, glyph: resolveEraGlyph(era), label: labelForEra(era, i) });
      }
    });
    if (isPhonoColor) {
      items.forEach(function (it) {
        if (it.kind !== 'ancient') return;
        const gl = it.glyph;
        if (gl && Array.isArray(gl.compositeParts) && gl.compositeParts.length > 0) {
          let hasSemantic = false;
          let hasPhonetic = false;
          gl.compositeParts.forEach(function (p, idx) {
            const role = resolvePhonoPartRole(entry.char, Object.assign({}, p, { index: idx }));
            if (role === 'semantic') hasSemantic = true;
            else if (role === 'phonetic') hasPhonetic = true;
          });
          it.colorMode = (hasSemantic && hasPhonetic) ? 'composite' : 'ink';
          return;
        }
        const splitDef = (gl && typeof gl.markup === 'string' && gl.markup.trim())
          ? resolvePhonoColorSplit(entry.char, it.era, it.eraIndex, gl)
          : null;
        if (splitDef) {
          it.colorMode = 'split';
          it.colorSplit = splitDef;
        } else {
          it.colorMode = 'ink';
        }
      });
    }
    items.push({ kind: 'kanji', label: '漢字' });
    const N = items.length;
    const stops = items.map(function (_, i) { return i / (N - 1); });
    return {
      items: items, stops: stops, N: N, isPhono: isPhono, isPhonoColor: isPhonoColor,
      phono: phono, hasGlyph: Boolean(g)
    };
  }

  function stageLabelsOf(entry) {
    const plan = buildStagePlan(entry);
    return plan.items.filter(function (it) {
      return it.kind !== 'origin' && it.kind !== 'kanji';
    }).map(function (it) { return it.label; });
  }

  function scriptLabelOf(entry) {
    const labels = stageLabelsOf(entry);
    return labels.length ? labels.join(' / ') : '古文字';
  }

  function parseViewBox(vb) {
    const parts = String(vb || '0 0 300 300').trim().split(/[\s,]+/).map(Number);
    if (parts.length === 4 && parts.every(Number.isFinite) && parts[2] > 0 && parts[3] > 0) {
      return { x: parts[0], y: parts[1], w: parts[2], h: parts[3] };
    }
    return { x: 0, y: 0, w: 300, h: 300 };
  }

  // ---------- Stage 0 原形絵の実インク BBox 計測（scripts/app17/svg-bbox.cjs と同等の軽量ロジック） ----------

  const OM_IDENTITY = [1, 0, 0, 1, 0, 0];

  function omMul(m1, m2) {
    return [
      m1[0] * m2[0] + m1[2] * m2[1], m1[1] * m2[0] + m1[3] * m2[1],
      m1[0] * m2[2] + m1[2] * m2[3], m1[1] * m2[2] + m1[3] * m2[3],
      m1[0] * m2[4] + m1[2] * m2[5] + m1[4], m1[1] * m2[4] + m1[3] * m2[5] + m1[5]
    ];
  }

  function omPt(mat, x, y) {
    return [mat[0] * x + mat[2] * y + mat[4], mat[1] * x + mat[3] * y + mat[5]];
  }

  function omParseTransform(str) {
    if (!str) return OM_IDENTITY;
    let res = OM_IDENTITY;
    const re = /(matrix|translate|scale|rotate|skewX|skewY)\s*\(([^)]*)\)/g;
    let mm;
    while ((mm = re.exec(str)) !== null) {
      const fn = mm[1];
      const nums = mm[2].trim().split(/[\s,]+/).filter(Boolean).map(Number);
      let t = OM_IDENTITY;
      if (fn === 'matrix' && nums.length === 6) t = nums;
      else if (fn === 'translate') t = [1, 0, 0, 1, nums[0] || 0, nums[1] || 0];
      else if (fn === 'scale') t = [nums[0], 0, 0, nums.length > 1 ? nums[1] : nums[0], 0, 0];
      else if (fn === 'rotate') {
        const a = (nums[0] || 0) * Math.PI / 180;
        const c = Math.cos(a);
        const s = Math.sin(a);
        if (nums.length >= 3) {
          t = omMul(omMul([1, 0, 0, 1, nums[1], nums[2]], [c, s, -s, c, 0, 0]), [1, 0, 0, 1, -nums[1], -nums[2]]);
        } else {
          t = [c, s, -s, c, 0, 0];
        }
      } else if (fn === 'skewX') {
        t = [1, 0, Math.tan((nums[0] || 0) * Math.PI / 180), 1, 0, 0];
      } else if (fn === 'skewY') {
        t = [1, Math.tan((nums[0] || 0) * Math.PI / 180), 0, 1, 0, 0];
      }
      res = omMul(res, t);
    }
    return res;
  }

  function omParseAttrs(s) {
    const out = {};
    const re = /([a-zA-Z0-9:_-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
    let mm;
    while ((mm = re.exec(s)) !== null) out[mm[1]] = mm[2] !== undefined ? mm[2] : mm[3];
    return out;
  }

  function omSamplePath(d, mat, onPt) {
    const tokens = String(d || '').match(/[a-zA-Z]|[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?/g);
    if (!tokens) return;
    let i = 0;
    let cmd = '';
    let cx = 0;
    let cy = 0;
    let sx = 0;
    let sy = 0;
    let pcx = 0;
    let pcy = 0;
    let lastCmd = '';
    const num = function () { return Number(tokens[i++]); };
    const emit = function (x, y) {
      const p = omPt(mat, x, y);
      onPt(p[0], p[1]);
    };
    while (i < tokens.length) {
      if (/^[a-zA-Z]$/.test(tokens[i])) cmd = tokens[i++];
      const rel = cmd === cmd.toLowerCase();
      const C = cmd.toUpperCase();
      if (C === 'M') {
        let x = num();
        let y = num();
        if (rel) { x += cx; y += cy; }
        cx = sx = x;
        cy = sy = y;
        emit(cx, cy);
        cmd = rel ? 'l' : 'L';
      } else if (C === 'L') {
        let x = num();
        let y = num();
        if (rel) { x += cx; y += cy; }
        for (let k = 1; k <= 4; k++) emit(cx + (x - cx) * k / 4, cy + (y - cy) * k / 4);
        cx = x;
        cy = y;
      } else if (C === 'H') {
        let x = num();
        if (rel) x += cx;
        emit((cx + x) / 2, cy);
        emit(x, cy);
        cx = x;
      } else if (C === 'V') {
        let y = num();
        if (rel) y += cy;
        emit(cx, (cy + y) / 2);
        emit(cx, y);
        cy = y;
      } else if (C === 'C') {
        let x1 = num();
        let y1 = num();
        let x2 = num();
        let y2 = num();
        let x = num();
        let y = num();
        if (rel) { x1 += cx; y1 += cy; x2 += cx; y2 += cy; x += cx; y += cy; }
        for (let k = 1; k <= 6; k++) {
          const t = k / 6;
          const u = 1 - t;
          emit(
            u * u * u * cx + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x,
            u * u * u * cy + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y
          );
        }
        pcx = x2; pcy = y2; cx = x; cy = y;
      } else if (C === 'S') {
        let x2 = num();
        let y2 = num();
        let x = num();
        let y = num();
        if (rel) { x2 += cx; y2 += cy; x += cx; y += cy; }
        const x1 = (lastCmd === 'C' || lastCmd === 'S') ? 2 * cx - pcx : cx;
        const y1 = (lastCmd === 'C' || lastCmd === 'S') ? 2 * cy - pcy : cy;
        for (let k = 1; k <= 6; k++) {
          const t = k / 6;
          const u = 1 - t;
          emit(
            u * u * u * cx + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x,
            u * u * u * cy + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y
          );
        }
        pcx = x2; pcy = y2; cx = x; cy = y;
      } else if (C === 'Q') {
        let x1 = num();
        let y1 = num();
        let x = num();
        let y = num();
        if (rel) { x1 += cx; y1 += cy; x += cx; y += cy; }
        for (let k = 1; k <= 5; k++) {
          const t = k / 5;
          const u = 1 - t;
          emit(u * u * cx + 2 * u * t * x1 + t * t * x, u * u * cy + 2 * u * t * y1 + t * t * y);
        }
        pcx = x1; pcy = y1; cx = x; cy = y;
      } else if (C === 'T') {
        let x = num();
        let y = num();
        if (rel) { x += cx; y += cy; }
        const x1 = (lastCmd === 'Q' || lastCmd === 'T') ? 2 * cx - pcx : cx;
        const y1 = (lastCmd === 'Q' || lastCmd === 'T') ? 2 * cy - pcy : cy;
        for (let k = 1; k <= 5; k++) {
          const t = k / 5;
          const u = 1 - t;
          emit(u * u * cx + 2 * u * t * x1 + t * t * x, u * u * cy + 2 * u * t * y1 + t * t * y);
        }
        pcx = x1; pcy = y1; cx = x; cy = y;
      } else if (C === 'A') {
        num(); num(); num(); num(); num();
        let x = num();
        let y = num();
        if (rel) { x += cx; y += cy; }
        emit((cx + x) / 2, (cy + y) / 2);
        emit(x, y);
        cx = x; cy = y;
      } else if (C === 'Z') {
        cx = sx; cy = sy; emit(cx, cy);
      } else {
        break;
      }
      lastCmd = C;
    }
  }

  function omEmitMarkupPoints(markup, onPt) {
    if (!markup) return;
    const clean = String(markup).replace(/<!--[\s\S]*?-->/g, '');
    const stack = [OM_IDENTITY];
    const tagRe = /<\/?([a-zA-Z0-9:_-]+)([^>]*?)(\/?)>/g;
    let mm;
    while ((mm = tagRe.exec(clean)) !== null) {
      const full = mm[0];
      const tag = mm[1].toLowerCase();
      const attrStr = mm[2];
      const selfClose = mm[3] === '/';
      if (full.startsWith('</')) {
        if (stack.length > 1) stack.pop();
        continue;
      }
      const attrs = omParseAttrs(attrStr);
      const curM = omMul(stack[stack.length - 1], omParseTransform(attrs.transform));
      if (!selfClose) stack.push(curM);
      if (tag === 'path' && attrs.d) {
        omSamplePath(attrs.d, curM, onPt);
      } else if (tag === 'circle') {
        const cx = +attrs.cx || 0, cy = +attrs.cy || 0, r = +attrs.r || 0;
        for (let a = 0; a < 16; a++) {
          const ang = a * Math.PI / 8;
          const p = omPt(curM, cx + r * Math.cos(ang), cy + r * Math.sin(ang));
          onPt(p[0], p[1]);
        }
      } else if (tag === 'ellipse') {
        const cx = +attrs.cx || 0, cy = +attrs.cy || 0, rx = +attrs.rx || 0, ry = +attrs.ry || 0;
        for (let a = 0; a < 16; a++) {
          const ang = a * Math.PI / 8;
          const p = omPt(curM, cx + rx * Math.cos(ang), cy + ry * Math.sin(ang));
          onPt(p[0], p[1]);
        }
      } else if (tag === 'rect') {
        const x = +attrs.x || 0, y = +attrs.y || 0, w = +attrs.width || 0, h = +attrs.height || 0;
        [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].forEach(function (c) {
          const p = omPt(curM, c[0], c[1]);
          onPt(p[0], p[1]);
        });
      } else if (tag === 'line') {
        const x1 = +attrs.x1 || 0, y1 = +attrs.y1 || 0, x2 = +attrs.x2 || 0, y2 = +attrs.y2 || 0;
        [[x1, y1], [x2, y2]].forEach(function (c) {
          const p = omPt(curM, c[0], c[1]);
          onPt(p[0], p[1]);
        });
      } else if (tag === 'polygon' || tag === 'polyline') {
        const nums = String(attrs.points || '').trim().split(/[\s,]+/).filter(Boolean).map(Number);
        for (let k = 0; k + 1 < nums.length; k += 2) {
          const p = omPt(curM, nums[k], nums[k + 1]);
          onPt(p[0], p[1]);
        }
      }
    }
  }

  function omMeasureMarkupBBox(markup) {
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    let found = false;
    omEmitMarkupPoints(markup, function (x, y) {
      if (!Number.isFinite(x) || !Number.isFinite(y)) return;
      found = true;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    });
    if (!found) return null;
    return { x: minX, y: minY, w: Math.max(0.01, maxX - minX), h: Math.max(0.01, maxY - minY) };
  }

  function omMeasurePartsBBox(parts) {
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    let found = false;
    const onPt = function (x, y) {
      if (!Number.isFinite(x) || !Number.isFinite(y)) return;
      found = true;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    };
    for (let pi = 0; pi < parts.length; pi++) {
      const spec = parts[pi];
      if (!spec || typeof spec.part !== 'string') continue;
      const markup = resolvePartMarkup(spec.part);
      const box = spec.box;
      if (!markup || !box || typeof box !== 'object') continue;
      const bx = Number(box.x), by = Number(box.y), bw = Number(box.w), bh = Number(box.h);
      if (!Number.isFinite(bx) || !Number.isFinite(by) || !Number.isFinite(bw) || !Number.isFinite(bh) || !(bw > 0) || !(bh > 0)) continue;
      const par = spec.preserveAspectRatio || 'xMidYMid meet';
      let sx, sy, ox, oy;
      if (par === 'none') {
        sx = bw / 200;
        sy = bh / 200;
        ox = bx;
        oy = by;
      } else {
        const s = Math.min(bw / 200, bh / 200);
        sx = s;
        sy = s;
        ox = bx + (bw - 200 * s) / 2;
        oy = by + (bh - 200 * s) / 2;
      }
      const cx = bx + bw / 2;
      const cy = by + bh / 2;
      let wrapM = OM_IDENTITY;
      const rot = Number(spec.rotate);
      const hasRot = Number.isFinite(rot) && rot !== 0;
      const flipX = Boolean(spec.flipX);
      if (hasRot || flipX) {
        let tr = 'translate(' + cx + ' ' + cy + ')';
        if (hasRot) tr += ' rotate(' + rot + ')';
        if (flipX) tr += ' scale(-1 1)';
        tr += ' translate(' + (-cx) + ' ' + (-cy) + ')';
        wrapM = omParseTransform(tr);
      }
      omEmitMarkupPoints(markup, function (px, py) {
        if (px < 0 || px > 200 || py < 0 || py > 200) return;
        const X = ox + px * sx;
        const Y = oy + py * sy;
        const q = omPt(wrapM, X, Y);
        onPt(q[0], q[1]);
      });
    }
    if (!found) return null;
    return { x: minX, y: minY, w: Math.max(0.01, maxX - minX), h: Math.max(0.01, maxY - minY) };
  }

  const originGeoCache = new Map();

  // Stage 0 (origin) の実インク BBox から { cx, cy, w, h } を返す（entry.char 単位でキャッシュ）
  function measureOriginGeo(entry) {
    const fallback = { cx: 100, cy: 100, w: 194, h: 194 };
    if (!entry || typeof entry.char !== 'string') return { cx: fallback.cx, cy: fallback.cy, w: fallback.w, h: fallback.h };
    if (originGeoCache.has(entry.char)) return originGeoCache.get(entry.char);
    let bbox = null;
    if (typeof entry.illustrationSvg === 'string' && entry.illustrationSvg.trim()) {
      bbox = omMeasureMarkupBBox(entry.illustrationSvg);
    } else if (Array.isArray(entry.illustrationParts) && entry.illustrationParts.length) {
      bbox = omMeasurePartsBBox(entry.illustrationParts);
    }
    const geo = (bbox && Number.isFinite(bbox.x) && Number.isFinite(bbox.y) && bbox.w > 0 && bbox.h > 0)
      ? {
        cx: round2(bbox.x + bbox.w / 2),
        cy: round2(bbox.y + bbox.h / 2),
        w: round2(bbox.w),
        h: round2(bbox.h)
      }
      : { cx: fallback.cx, cy: fallback.cy, w: fallback.w, h: fallback.h };
    originGeoCache.set(entry.char, geo);
    return geo;
  }

  function centerScaleTransform(s) {
    return 'translate(100 100) scale(' + round3(s) + ') translate(-100 -100)';
  }

  function ancientGlyphOpacity(p) {
    if (p <= 0.14) return lerp(0, 0.88, p / 0.14);
    if (p <= 0.26) return lerp(0.88, 1, (p - 0.14) / 0.12);
    return 1;
  }

  // ---------- 強メタボール墨汁フィルタ ----------

  const INK_TARGETS = {
    ink: [58 / 255, 51 / 255, 44 / 255],
    semantic: [184 / 255, 58 / 255, 43 / 255],
    phonetic: [40 / 255, 89 / 255, 135 / 255]
  };

  const IDENTITY_MTX = '1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0';

  function inkMatrixString(mix, target) {
    const c = clamp01(mix);
    const k = round3(1 - c);
    return [
      k, 0, 0, round3(c * target[0]), 0,
      0, k, 0, round3(c * target[1]), 0,
      0, 0, k, round3(c * target[2]), 0,
      0, 0, 0, 1, 0
    ].join(' ');
  }

  function createInkFilter(defs, id) {
    const filter = svgNode('filter', {
      id: id,
      filterUnits: 'userSpaceOnUse',
      x: '-34', y: '-34', width: '268', height: '268',
      'color-interpolation-filters': 'sRGB'
    }, defs);
    const turb = svgNode('feTurbulence', {
      type: 'fractalNoise',
      baseFrequency: '0.018 0.026',
      numOctaves: '2',
      seed: '5',
      result: 'noise'
    }, filter);
    const ink = svgNode('feColorMatrix', {
      in: 'SourceGraphic', type: 'matrix',
      values: IDENTITY_MTX, result: 'inked'
    }, filter);
    const disp = svgNode('feDisplacementMap', {
      in: 'inked', in2: 'noise', scale: '0',
      xChannelSelector: 'R', yChannelSelector: 'G', result: 'warped'
    }, filter);
    const blur = svgNode('feGaussianBlur', { in: 'warped', stdDeviation: '0', result: 'blurred' }, filter);
    const matrix = svgNode('feColorMatrix', {
      in: 'blurred', type: 'matrix',
      values: IDENTITY_MTX, result: 'goo'
    }, filter);
    const matrix2 = svgNode('feColorMatrix', {
      in: 'goo', type: 'matrix',
      values: IDENTITY_MTX, result: 'goo2'
    }, filter);
    return { id: id, filter: filter, turb: turb, ink: ink, disp: disp, blur: blur, matrix: matrix, matrix2: matrix2 };
  }

  // 案A の原形線画を墨色へ寄せるだけの軽量フィルター（ぼかし・変位なし）
  function createInkTintFilter(defs, id) {
    const filter = svgNode('filter', {
      id: id,
      filterUnits: 'userSpaceOnUse',
      x: '-34', y: '-34', width: '268', height: '268',
      'color-interpolation-filters': 'sRGB'
    }, defs);
    const ink = svgNode('feColorMatrix', {
      in: 'SourceGraphic', type: 'matrix',
      values: IDENTITY_MTX, result: 'inked'
    }, filter);
    return { id: id, filter: filter, ink: ink };
  }

  function updateInkFilter(f, u, inkTarget, inkMix, isStage0) {
    const disp = isStage0 ? inkTune.goo0Disp : inkTune.gooDisp;
    const blur = isStage0 ? inkTune.goo0Blur : inkTune.gooBlur;
    const gain = isStage0 ? inkTune.goo0Gain : inkTune.gooGain;
    const bias = isStage0 ? inkTune.goo0Bias : inkTune.gooBias;
    const wave = Math.pow(Math.sin(Math.PI * clamp01(u)), Math.max(0.01, inkTune.wavePower));
    const scale = inkTune.noiseFreq / 0.018;
    f.turb.setAttribute('baseFrequency', round3((0.018 + 0.016 * u) * scale) + ' ' + round3((0.026 - 0.010 * u) * scale));
    f.turb.setAttribute('numOctaves', String(inkTune.noiseOctaves));
    f.disp.setAttribute('scale', String(round3(disp * wave)));
    f.blur.setAttribute('stdDeviation', String(round3(blur * wave)));
    const gGain = 1 + (gain - 1) * wave;
    const gBias = bias * wave;
    const alphaMtx = '1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 ' + round3(gGain) + ' ' + round3(gBias);
    f.matrix.setAttribute('values', alphaMtx);
    f.matrix2.setAttribute('values', alphaMtx);
    if (inkTarget && inkMix > 0) {
      f.ink.setAttribute('values', inkMatrixString(inkMix, inkTarget));
    } else {
      f.ink.setAttribute('values', IDENTITY_MTX);
    }
  }

  // 駅間ローカル進捗 u に対する高密度オーバーラップ（中央 u≈0.5 で両者が濃墨融合）
  function fromLayerOpacity(u) {
    if (u <= 0.48) return 1;
    const end = Math.min(0.99, 0.48 + inkTune.overlapSpan);
    if (u >= end) return 0;
    return 1 - (u - 0.48) / Math.max(1e-4, end - 0.48);
  }

  function toLayerOpacity(u) {
    const start = Math.max(0.01, 0.52 - inkTune.overlapSpan);
    if (u <= start) return 0;
    if (u >= 0.52) return 1;
    return (u - start) / Math.max(1e-4, 0.52 - start);
  }

  // Stage 0 → 1 専用: 線画スケッチ（イラストの輪郭線）を早めに墨へ溶かし、古文字の線を主役にする
  // （線画と古文字の重なりを長く残すとメタボール融合でベタ塊になるため、u≈0.4 で交代させる）
  function fromFirstLayerOpacity(u) {
    if (u <= 0.32) return 1;
    if (u <= 0.43) return 1 - smooth01((u - 0.32) / 0.11);
    return 0;
  }

  function toFirstLayerOpacity(u) {
    if (u <= 0.27) return 0;
    if (u <= 0.45) return smooth01((u - 0.27) / 0.18);
    return 1;
  }

  function locateStageSegment(p, stops) {
    const N = stops.length;
    if (p <= 0) return { k: 0, u: 0 };
    if (p >= 1) return { k: N - 2, u: 1 };
    for (let k = 0; k < N - 1; k++) {
      if (p >= stops[k] - 1e-9 && p <= stops[k + 1] + 1e-9) {
        return { k: k, u: clamp01((p - stops[k]) / (stops[k + 1] - stops[k])) };
      }
    }
    return { k: N - 2, u: 1 };
  }

  function smooth01(t) {
    const x = clamp01(t);
    return x * x * (3 - 2 * x);
  }

  // 重心・縦横比の差へ引き寄せる変形（phase 0 = 自形 / 1 = 相手へ最大）
  function pullTransform(fromGeo, toGeo, phase) {
    if (phase <= 0) return { dx: 0, dy: 0, sx: 1, sy: 1 };
    const dx = (toGeo.cx - fromGeo.cx) * inkTune.pullPos * phase;
    const dy = (toGeo.cy - fromGeo.cy) * inkTune.pullPos * phase;
    let sx = 1 + (toGeo.w / Math.max(1, fromGeo.w) - 1) * inkTune.pullScale * phase;
    let sy = 1 + (toGeo.h / Math.max(1, fromGeo.h) - 1) * inkTune.pullScale * phase;
    sx = Math.max(0.6, Math.min(1.7, sx));
    sy = Math.max(0.6, Math.min(1.7, sy));
    return { dx: dx, dy: dy, sx: sx, sy: sy };
  }

  function applyCellTransform(cell, dx, dy, sx, sy) {
    if (!cell || !cell.el) return;
    const t = [];
    if (cell.bdx || cell.bdy) {
      t.push('translate(' + round2(cell.bdx) + ' ' + round2(cell.bdy) + ')');
    }
    if (Math.abs(dx) > 1e-4 || Math.abs(dy) > 1e-4 || Math.abs(sx - 1) > 1e-4 || Math.abs(sy - 1) > 1e-4) {
      t.push('translate(' + round2(dx) + ' ' + round2(dy) + ')');
      t.push('translate(' + round2(cell.geo.cx) + ' ' + round2(cell.geo.cy) + ')');
      t.push('scale(' + round3(sx) + ' ' + round3(sy) + ')');
      t.push('translate(' + round2(-cell.geo.cx) + ' ' + round2(-cell.geo.cy) + ')');
    }
    if (t.length) cell.el.setAttribute('transform', t.join(' '));
    else cell.el.removeAttribute('transform');
  }

  // セルの合成外接枠（形声の赤・青セルを一体として扱うための補助）
  function cellUnionBounds(cell) {
    const g = (cell && cell.geo) || { cx: 100, cy: 100, w: 120, h: 120 };
    const cx = g.cx + ((cell && cell.bdx) || 0);
    const cy = g.cy + ((cell && cell.bdy) || 0);
    const w = Math.max(1, g.w || 120);
    const h = Math.max(1, g.h || 120);
    return { minX: cx - w / 2, maxX: cx + w / 2, minY: cy - h / 2, maxY: cy + h / 2 };
  }

  function unionGeo(cellA, cellB) {
    const bA = cellA ? cellUnionBounds(cellA) : null;
    const bB = cellB ? cellUnionBounds(cellB) : null;
    if (!bA && !bB) return { cx: 100, cy: 100, w: 120, h: 120 };
    if (!bA) return { cx: (bB.minX + bB.maxX) / 2, cy: (bB.minY + bB.maxY) / 2, w: bB.maxX - bB.minX, h: bB.maxY - bB.minY };
    if (!bB) return { cx: (bA.minX + bA.maxX) / 2, cy: (bA.minY + bA.maxY) / 2, w: bA.maxX - bA.minX, h: bA.maxY - bA.minY };
    const minX = Math.min(bA.minX, bB.minX);
    const maxX = Math.max(bA.maxX, bB.maxX);
    const minY = Math.min(bA.minY, bB.minY);
    const maxY = Math.max(bA.maxY, bB.maxY);
    return {
      cx: (minX + maxX) / 2,
      cy: (minY + maxY) / 2,
      w: Math.max(1, maxX - minX),
      h: Math.max(1, maxY - minY)
    };
  }

  // 共通ピボット（赤青合成枠の重心）まわりに同一変形を適用し、相対位置を保つ
  function applyCellTransformAround(cell, pivot, dx, dy, sx, sy) {
    if (!cell || !cell.el) return;
    const t = [];
    if (cell.bdx || cell.bdy) {
      t.push('translate(' + round2(cell.bdx) + ' ' + round2(cell.bdy) + ')');
    }
    if (Math.abs(dx) > 1e-4 || Math.abs(dy) > 1e-4 || Math.abs(sx - 1) > 1e-4 || Math.abs(sy - 1) > 1e-4) {
      const px = pivot ? pivot.cx : cell.geo.cx;
      const py = pivot ? pivot.cy : cell.geo.cy;
      t.push('translate(' + round2(dx) + ' ' + round2(dy) + ')');
      t.push('translate(' + round2(px) + ' ' + round2(py) + ')');
      t.push('scale(' + round3(sx) + ' ' + round3(sy) + ')');
      t.push('translate(' + round2(-px) + ' ' + round2(-py) + ')');
    }
    if (t.length) cell.el.setAttribute('transform', t.join(' '));
    else cell.el.removeAttribute('transform');
  }

  function modelsGeo(models, includeFn, scale) {
    const sc = scale || 2;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    models.forEach(function (m) {
      if (includeFn && !includeFn(m)) return;
      const pts = m.s2 || [];
      for (let i = 0; i < pts.length; i++) {
        const x = pts[i][0] * sc;
        const y = pts[i][1] * sc;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    });
    if (!Number.isFinite(minX)) return { cx: 100, cy: 100, w: 120, h: 120 };
    return {
      cx: (minX + maxX) / 2,
      cy: (minY + maxY) / 2,
      w: Math.max(24, maxX - minX),
      h: Math.max(24, maxY - minY)
    };
  }

  function setNestedColor(el, color) {
    if (!el) return;
    if (el.style) el.style.color = color;
    else el.setAttribute('color', String(color));
  }

  function buildNestedGlyph(parent, glyph, box, color, clipId, preserveAspectRatio, wrapKind, viewBoxOverride) {
    const nested = svgNode('svg', {
      x: round2(box.x), y: round2(box.y),
      width: round2(box.w), height: round2(box.h),
      viewBox: viewBoxOverride || glyph.viewBox || '0 0 300 300',
      preserveAspectRatio: preserveAspectRatio || 'xMidYMid meet',
      overflow: 'hidden'
    }, parent);
    setNestedColor(nested, color);
    let inner;
    if (clipId) {
      const attrName = wrapKind === 'mask' ? 'mask' : 'clip-path';
      inner = '<g ' + attrName + '="url(#' + clipId + ')">' + glyph.markup + '</g>';
    } else {
      inner = glyph.markup;
    }
    nested.innerHTML = inner;
    return nested;
  }

  // マークアップ断片（paths 分割用）を直接流し込む（viewBox / box は buildNestedGlyph と同一）
  function buildNestedMarkup(parent, markup, viewBox, box, color, preserveAspectRatio) {
    const nested = svgNode('svg', {
      x: round2(box.x), y: round2(box.y),
      width: round2(box.w), height: round2(box.h),
      viewBox: viewBox || '0 0 300 300',
      preserveAspectRatio: preserveAspectRatio || 'xMidYMid meet',
      overflow: 'hidden'
    }, parent);
    setNestedColor(nested, color);
    nested.innerHTML = markup;
    return nested;
  }

  // 共通パーツ（window.APP17_V2_RADICALS / 単体漢字イラスト）を box 配置で合成する（200x200 座標空間）
  function buildIllustrationParts(parent, parts) {
    if (!Array.isArray(parts) || parts.length === 0) return 0;
    let built = 0;
    parts.forEach(function (spec) {
      if (!spec || typeof spec.part !== 'string') return;
      const markup = resolvePartMarkup(spec.part);
      if (!markup) return;
      const box = spec.box;
      if (!box || typeof box !== 'object') return;
      const bx = Number(box.x), by = Number(box.y), bw = Number(box.w), bh = Number(box.h);
      if (!Number.isFinite(bx) || !Number.isFinite(by) || !Number.isFinite(bw) || !Number.isFinite(bh) ||
        !(bw > 0) || !(bh > 0)) return;
      const cx = bx + bw / 2;
      const cy = by + bh / 2;
      const wrap = svgNode('g', { 'data-part': spec.part }, parent);
      const rot = Number(spec.rotate);
      const hasRot = Number.isFinite(rot) && rot !== 0;
      const flipX = Boolean(spec.flipX);
      if (hasRot || flipX) {
        let tr = 'translate(' + round3(cx) + ' ' + round3(cy) + ')';
        if (hasRot) tr += ' rotate(' + round3(rot) + ')';
        if (flipX) tr += ' scale(-1 1)';
        tr += ' translate(' + round3(-cx) + ' ' + round3(-cy) + ')';
        wrap.setAttribute('transform', tr);
      }
      const nested = svgNode('svg', {
        x: round2(bx), y: round2(by),
        width: round2(bw), height: round2(bh),
        viewBox: '0 0 200 200',
        preserveAspectRatio: spec.preserveAspectRatio || 'xMidYMid meet',
        overflow: 'hidden'
      }, wrap);
      nested.innerHTML = markup;
      built++;
    });
    return built;
  }

  // 部品古文字の実効配置計算: 参照元 inkBox（実インク範囲）へ tight crop し、
  // 縦横比の歪みを最大 maxStretch 倍に抑えたソフトフィットで part.box 内へ中央配置する
  const PART_SOFT_FIT_MAX_STRETCH = 2.0;

  function computeCompositePartPlacement(part, glyph, box) {
    const bx = Number(box.x), by = Number(box.y), bw = Number(box.w), bh = Number(box.h);
    const glyphViewBox = (glyph && glyph.viewBox) || '0 0 300 300';
    const hasClip = Boolean(part && part.clipRect && typeof part.clipRect === 'object');
    if (hasClip) {
      return {
        x: bx, y: by, w: bw, h: bh,
        viewBox: glyphViewBox,
        preserveAspectRatio: (part && part.preserveAspectRatio) || 'xMidYMid meet'
      };
    }
    const ib = glyph && glyph.inkBox;
    if (Array.isArray(ib) && ib.length === 4) {
      let ix = Number(ib[0]), iy = Number(ib[1]), iw = Number(ib[2]), ih = Number(ib[3]);
      if ([ix, iy, iw, ih].every(Number.isFinite) && iw > 0 && ih > 0) {
        const vb = parseViewBox(glyphViewBox);
        const x0 = Math.max(vb.x, ix), y0 = Math.max(vb.y, iy);
        const x1 = Math.min(vb.x + vb.w, ix + iw), y1 = Math.min(vb.y + vb.h, iy + ih);
        if (x1 - x0 > 0.05 && y1 - y0 > 0.05) { ix = x0; iy = y0; iw = x1 - x0; ih = y1 - y0; }
        const tightViewBox = round2(ix) + ' ' + round2(iy) + ' ' + round2(iw) + ' ' + round2(ih);
        if (part && part.preserveAspectRatio === 'none') {
          return { x: bx, y: by, w: bw, h: bh, viewBox: tightViewBox, preserveAspectRatio: 'none' };
        }
        const inkAspect = iw / ih;
        let ew, eh;
        if (inkAspect > bw / bh) {
          ew = bw;
          const h0 = bw / inkAspect;
          eh = h0 * Math.min(bh / Math.max(1e-6, h0), PART_SOFT_FIT_MAX_STRETCH);
        } else {
          eh = bh;
          const w0 = bh * inkAspect;
          ew = w0 * Math.min(bw / Math.max(1e-6, w0), PART_SOFT_FIT_MAX_STRETCH);
        }
        return {
          x: bx + (bw - ew) / 2,
          y: by + (bh - eh) / 2,
          w: ew, h: eh,
          viewBox: tightViewBox,
          preserveAspectRatio: 'none'
        };
      }
    }
    return {
      x: bx, y: by, w: bw, h: bh,
      viewBox: glyphViewBox,
      preserveAspectRatio: (part && part.preserveAspectRatio) || 'xMidYMid meet'
    };
  }

  // 部品古文字合成ステージ（古文字/部首の parts を box 配置＋クリップで合成する・200x200 座標空間）
  function buildCompositeAncientGlyph(parent, parts, defs, uid, color, roleFilter) {
    if (!Array.isArray(parts) || parts.length === 0) return 0;
    let built = 0;
    parts.forEach(function (part, idx) {
      if (!part || typeof part.glyphRef !== 'string') return;
      if (roleFilter && !roleFilter(part, idx)) return;
      const glyph = resolveGlyphPartSource(part);
      if (!glyph) return;
      const box = part.box;
      if (!box || typeof box !== 'object') return;
      const bx = Number(box.x), by = Number(box.y), bw = Number(box.w), bh = Number(box.h);
      if (!Number.isFinite(bx) || !Number.isFinite(by) || !Number.isFinite(bw) || !Number.isFinite(bh) ||
        !(bw > 0) || !(bh > 0)) return;
      let clipId = null;
      if (part.clipRect && typeof part.clipRect === 'object' && defs) {
        const cr = part.clipRect;
        const cx = Number(cr.x), cy = Number(cr.y), cw = Number(cr.w), ch = Number(cr.h);
        if (Number.isFinite(cx) && Number.isFinite(cy) && Number.isFinite(cw) && Number.isFinite(ch) && cw > 0 && ch > 0) {
          const vb = parseViewBox(glyph.viewBox || '0 0 300 300');
          clipId = 'ink-part-clip-' + uid + '-' + idx;
          const cp = svgNode('clipPath', { id: clipId, clipPathUnits: 'userSpaceOnUse' }, defs);
          svgNode('rect', {
            x: round2(vb.x + vb.w * cx),
            y: round2(vb.y + vb.h * cy),
            width: round2(vb.w * cw),
            height: round2(vb.h * ch)
          }, cp);
        }
      }
      const placement = computeCompositePartPlacement(part, glyph, box);
      buildNestedGlyph(parent, glyph, { x: placement.x, y: placement.y, w: placement.w, h: placement.h }, color, clipId, placement.preserveAspectRatio, undefined, placement.viewBox);
      built++;
    });
    return built;
  }

  // ---------- 単一 SVG 古文字の赤青分割描画 ----------

  const PATH_CMD_ARGS = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };

  function formatPathNumber(v) {
    if (!Number.isFinite(v)) return '0';
    return String(Math.round(v * 1000) / 1000);
  }

  // パス d をサブパス（M/m ごと）に分割し、各サブパスの先頭 moveto を絶対 M へ正規化する
  function splitPathDataSubpaths(d) {
    const toks = String(d == null ? '' : d).match(/[a-zA-Z]|[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/g) || [];
    const out = [];
    let cur = '';
    let hasDraw = false;
    let cx = 0;
    let cy = 0;
    let sx = 0;
    let sy = 0;
    let i = 0;
    let cmd = null;
    function flush() {
      if (cur && hasDraw) out.push(cur.trim());
      cur = '';
      hasDraw = false;
    }
    while (i < toks.length) {
      const tk = toks[i];
      let C;
      if (/^[a-zA-Z]$/.test(tk)) {
        C = tk;
        i++;
        cmd = C;
      } else {
        if (!cmd) break;
        C = cmd;
        if (C === 'M') C = 'L';
        else if (C === 'm') C = 'l';
      }
      const up = C.toUpperCase();
      const rel = C !== up;
      const need = PATH_CMD_ARGS[up];
      if (need === undefined) break;
      if (need === 0) {
        cur += ' ' + C;
        cx = sx;
        cy = sy;
        continue;
      }
      if (i + need > toks.length) break;
      const args = toks.slice(i, i + need);
      i += need;
      if (up === 'M') {
        const nx = rel ? cx + Number(args[0]) : Number(args[0]);
        const ny = rel ? cy + Number(args[1]) : Number(args[1]);
        flush();
        cur = 'M ' + formatPathNumber(nx) + ' ' + formatPathNumber(ny);
        hasDraw = false;
        cx = nx;
        cy = ny;
        sx = nx;
        sy = ny;
        continue;
      }
      cur += ' ' + C + ' ' + args.join(' ');
      hasDraw = true;
      if (up === 'H') {
        const nx = Number(args[0]);
        cx = rel ? cx + nx : nx;
      } else if (up === 'V') {
        const ny = Number(args[0]);
        cy = rel ? cy + ny : ny;
      } else if (up === 'L' || up === 'T' || up === 'A') {
        const nx = Number(args[need - 2]);
        const ny = Number(args[need - 1]);
        cx = rel ? cx + nx : nx;
        cy = rel ? cy + ny : ny;
      } else if (up === 'C' || up === 'S' || up === 'Q') {
        const nx = Number(args[need - 2]);
        const ny = Number(args[need - 1]);
        cx = rel ? cx + nx : nx;
        cy = rel ? cy + ny : ny;
      }
    }
    flush();
    return out;
  }

  // markup 内の <path> のサブパスをソース順に平坦化して、keepFn(flatIndex) で絞り込んだ markup を返す
  function filterMarkupSubpaths(markup, keepFn) {
    if (typeof markup !== 'string' || !markup) return '';
    let flatIndex = 0;
    let out = '';
    let last = 0;
    const re = /<path\b([^>]*?)(\/?)>/g;
    let m;
    while ((m = re.exec(markup)) !== null) {
      out += markup.slice(last, m.index);
      const tagText = m[0];
      const attrs = m[1];
      const selfClosing = m[2] === '/';
      let consumedEnd = m.index + tagText.length;
      let tail = '';
      if (!selfClosing) {
        const close = /^\s*<\/path>/.exec(markup.slice(consumedEnd));
        if (close) {
          tail = '</path>';
          consumedEnd += close[0].length;
        }
      }
      last = consumedEnd;
      re.lastIndex = consumedEnd;
      const dm = /\sd\s*=\s*"([^"]*)"/.exec(attrs);
      if (!dm) {
        out += tagText + tail;
        continue;
      }
      const subs = splitPathDataSubpaths(dm[1]);
      const kept = [];
      for (let k = 0; k < subs.length; k++) {
        if (!keepFn || keepFn(flatIndex)) kept.push(subs[k]);
        flatIndex++;
      }
      if (!kept.length) continue;
      const newD = kept.join(' ');
      const replaced = tagText.replace(/(\sd\s*=\s*")[^"]*(")/, function (_all, p1, p2) {
        return p1 + newD + p2;
      });
      out += replaced + tail;
    }
    out += markup.slice(last);
    return out;
  }

  // 分割定義（lr / tb / rect / paths）から赤側・青側の古文字を parent へ描画する
  function buildSplitAncientGlyph(parent, glyph, def, defs, uid, color, wantSemantic) {
    const vb = parseViewBox(glyph.viewBox || '0 0 300 300');
    const box = { x: 16, y: 16, w: 168, h: 168 };
    const type = def && def.type;
    if (type === 'paths') {
      const semSet = Object.create(null);
      (def.semantic || []).forEach(function (i) { semSet[i] = true; });
      const markup = filterMarkupSubpaths(glyph.markup, function (i) {
        return wantSemantic ? Boolean(semSet[i]) : !semSet[i];
      });
      if (!markup || !markup.trim()) return null;
      buildNestedMarkup(parent, markup, glyph.viewBox || '0 0 300 300', box, color, glyph.preserveAspectRatio);
      return { cx: 100, cy: 100, w: 168, h: 168 };
    }
    if (type === 'lr' || type === 'tb') {
      const raw = type === 'lr' ? def.x : def.y;
      const norm = raw <= 1 ? raw : raw / (type === 'lr' ? vb.w : vb.h);
      if (!(norm > 0 && norm < 1)) return null;
      const semIsLow = type === 'lr' ? def.semantic === 'left' : def.semantic === 'top';
      const wantLow = wantSemantic ? semIsLow : !semIsLow;
      const clipId = 'ink-split-' + uid;
      const cp = svgNode('clipPath', { id: clipId, clipPathUnits: 'userSpaceOnUse' }, defs);
      if (type === 'lr') {
        const cut = vb.x + vb.w * norm;
        const rx = wantLow ? vb.x : cut;
        const rw = wantLow ? cut - vb.x : vb.x + vb.w - cut;
        svgNode('rect', { x: round2(rx), y: round2(vb.y), width: round2(rw), height: round2(vb.h) }, cp);
        buildNestedGlyph(parent, glyph, box, color, clipId, glyph.preserveAspectRatio);
        return {
          cx: 16 + 168 * (wantLow ? norm * 0.5 : (1 + norm) * 0.5),
          cy: 100,
          w: 168 * (wantLow ? norm : 1 - norm),
          h: 168
        };
      }
      const cut = vb.y + vb.h * norm;
      const ry = wantLow ? vb.y : cut;
      const rh = wantLow ? cut - vb.y : vb.y + vb.h - cut;
      svgNode('rect', { x: round2(vb.x), y: round2(ry), width: round2(vb.w), height: round2(rh) }, cp);
      buildNestedGlyph(parent, glyph, box, color, clipId, glyph.preserveAspectRatio);
      return {
        cx: 100,
        cy: 16 + 168 * (wantLow ? norm * 0.5 : (1 + norm) * 0.5),
        w: 168,
        h: 168 * (wantLow ? norm : 1 - norm)
      };
    }
    if (type === 'rect') {
      const r = def.rect;
      const rx = vb.x + vb.w * r.x;
      const ry = vb.y + vb.h * r.y;
      const rw = vb.w * r.w;
      const rh = vb.h * r.h;
      const semInside = def.semantic === 'inside';
      const wantInside = wantSemantic ? semInside : !semInside;
      const id = 'ink-split-rect-' + uid;
      if (wantInside) {
        const cp = svgNode('clipPath', { id: id, clipPathUnits: 'userSpaceOnUse' }, defs);
        svgNode('rect', { x: round2(rx), y: round2(ry), width: round2(rw), height: round2(rh) }, cp);
        buildNestedGlyph(parent, glyph, box, color, id, glyph.preserveAspectRatio);
        return {
          cx: 16 + 168 * (r.x + r.w / 2),
          cy: 16 + 168 * (r.y + r.h / 2),
          w: 168 * r.w,
          h: 168 * r.h
        };
      }
      const mk = svgNode('mask', {
        id: id, maskUnits: 'userSpaceOnUse',
        x: round2(vb.x), y: round2(vb.y), width: round2(vb.w), height: round2(vb.h)
      }, defs);
      svgNode('rect', { x: round2(vb.x), y: round2(vb.y), width: round2(vb.w), height: round2(vb.h), fill: '#ffffff' }, mk);
      svgNode('rect', { x: round2(rx), y: round2(ry), width: round2(rw), height: round2(rh), fill: '#000000' }, mk);
      buildNestedGlyph(parent, glyph, box, color, id, glyph.preserveAspectRatio, 'mask');
      return { cx: 100, cy: 100, w: 168, h: 168 };
    }
    return null;
  }

  // 複合パーツから役割別の外接矩形（200x200 空間）を求める
  function compositePartsGeo(parts, includeFn) {
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    (parts || []).forEach(function (p, idx) {
      if (includeFn && !includeFn(p, idx)) return;
      const b = p && p.box;
      if (!b) return;
      const bx = Number(b.x);
      const by = Number(b.y);
      const bw = Number(b.w);
      const bh = Number(b.h);
      if (![bx, by, bw, bh].every(Number.isFinite)) return;
      const glyph = (typeof p.glyphRef === 'string') ? resolveGlyphPartSource(p) : null;
      const placement = glyph ? computeCompositePartPlacement(p, glyph, b) : { x: bx, y: by, w: bw, h: bh };
      const x = placement.x;
      const y = placement.y;
      const w = placement.w;
      const h = placement.h;
      if (![x, y, w, h].every(Number.isFinite)) return;
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x + w > maxX) maxX = x + w;
      if (y + h > maxY) maxY = y + h;
    });
    if (!Number.isFinite(minX) || !Number.isFinite(minY)) return { cx: 100, cy: 100, w: 168, h: 168 };
    const w = Math.max(1, maxX - minX);
    const h = Math.max(1, maxY - minY);
    return { cx: (minX + maxX) / 2, cy: (minY + maxY) / 2, w: w, h: h };
  }

  // 現代漢字ストローク（セル内に直接描く）
  function buildModernCell(parent, models, includeFn, color) {
    const inner = svgNode('g', { transform: 'scale(2)' }, parent);
    models.forEach(function (m) {
      if (includeFn && !includeFn(m)) return;
      svgNode('path', {
        d: pointsToPath(m.s2),
        fill: 'none',
        stroke: color,
        'stroke-width': '5.2',
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round'
      }, inner);
    });
    return inner;
  }

  // 形声「音のひびき」: 吹き出し＋音波アーク＋カタカナ読み＋音符アクセント
  function buildSoundRipple(parent, phono, box) {
    const x = Number(box.x) || 0;
    const y = Number(box.y) || 0;
    const w = Number(box.w) || 72;
    const h = Number(box.h) || 130;
    const reading = typeof phono.phoneticReading === 'string' ? phono.phoneticReading : '';
    const g = svgNode('g', { 'data-role': 'sound-ripple' }, parent);

    const bx = x + 19;
    const bw = Math.max(24, w - 24);
    const by = y + h * 0.2;
    const bh = h * 0.6;
    const cx = bx + bw / 2;

    // 音波アーク
    const waveG = svgNode('g', { fill: 'none', stroke: COLORS.indigo, 'stroke-linecap': 'round' }, g);
    svgNode('path', {
      d: 'M ' + round2(x + 12) + ' ' + round2(by - 2) +
        ' C ' + round2(x + 5) + ' ' + round2(by + 12) + ' ' +
        round2(x + 5) + ' ' + round2(by + bh - 12) + ' ' +
        round2(x + 12) + ' ' + round2(by + bh + 2),
      'stroke-width': '2.6', 'stroke-opacity': '0.7'
    }, waveG);
    svgNode('path', {
      d: 'M ' + round2(x + 18) + ' ' + round2(by + 8) +
        ' C ' + round2(x + 13) + ' ' + round2(by + 18) + ' ' +
        round2(x + 13) + ' ' + round2(by + bh - 18) + ' ' +
        round2(x + 18) + ' ' + round2(by + bh - 8),
      'stroke-width': '1.9', 'stroke-opacity': '0.45'
    }, waveG);

    // 吹き出し本体＋しっぽ
    svgNode('rect', {
      x: round2(bx), y: round2(by), width: round2(bw), height: round2(bh),
      rx: 16, ry: 16,
      fill: 'none', stroke: COLORS.indigo, 'stroke-width': '2.4'
    }, g);
    svgNode('path', {
      d: 'M ' + round2(bx + 1) + ' ' + round2(by + bh * 0.62) +
        ' L ' + round2(bx - 10) + ' ' + round2(by + bh * 0.74) +
        ' L ' + round2(bx + 1) + ' ' + round2(by + bh * 0.84) + ' Z',
      fill: 'none', stroke: COLORS.indigo, 'stroke-width': '2.4', 'stroke-linejoin': 'round'
    }, g);

    if (reading) {
      const t = svgNode('text', {
        x: round2(cx),
        y: round2(by + bh * 0.52),
        'text-anchor': 'middle',
        'dominant-baseline': 'central',
        'font-family': '"Yu Gothic", "Hiragino Sans", "Noto Sans JP", sans-serif',
        'font-size': round2(Math.min(bw * 0.46, 26)),
        'font-weight': '700',
        'letter-spacing': '0.04em',
        fill: COLORS.indigoLine
      }, g);
      t.textContent = reading;
    }

    // 小さな音符アクセント
    const nx = bx + bw - 8;
    const ny = by + 16;
    const note = svgNode('g', {
      transform: 'translate(' + round2(nx) + ' ' + round2(ny) + ') rotate(8)',
      fill: COLORS.indigo, stroke: COLORS.indigo
    }, g);
    svgNode('ellipse', { cx: '0', cy: '0', rx: '4.4', ry: '3.2', transform: 'rotate(-18)', stroke: 'none' }, note);
    svgNode('path', {
      d: 'M 3.6 -1.2 L 3.6 -14 Q 8 -13 10 -9',
      fill: 'none', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round'
    }, note);
    return g;
  }

  // ---------- 原形イラストの線画化（Stage 0 → 1 で塗りを抜き輪郭線だけ残す） ----------

  const LINE_ART_SHAPES = { path: 1, circle: 1, ellipse: 1, rect: 1, polygon: 1, polyline: 1, line: 1 };

  function parseInlineStyle(str) {
    const out = {};
    if (typeof str !== 'string' || !str) return out;
    str.split(';').forEach(function (part) {
      const idx = part.indexOf(':');
      if (idx < 0) return;
      const key = part.slice(0, idx).trim().toLowerCase();
      const val = part.slice(idx + 1).trim();
      if (key) out[key] = val;
    });
    return out;
  }

  function prepareLineArt(root) {
    const items = [];
    function isNone(v) {
      if (v === null || v === undefined) return false;
      const s = String(v).trim().toLowerCase();
      return s === '' || s === 'none' || s === 'transparent' || s === 'rgba(0, 0, 0, 0)';
    }
    function parseTransformScale(str) {
      const out = { sx: 1, sy: 1 };
      if (typeof str !== 'string' || !str) return out;
      const re = /scale\(\s*([^) ,]+)(?:[ ,]+([^)]+))?\s*\)/g;
      let m;
      while ((m = re.exec(str)) !== null) {
        const sx = parseFloat(m[1]);
        const sy = m[2] !== undefined ? parseFloat(m[2]) : sx;
        if (Number.isFinite(sx) && Number.isFinite(sy) && sx !== 0 && sy !== 0) {
          out.sx *= Math.abs(sx);
          out.sy *= Math.abs(sy);
        }
      }
      return out;
    }
    function walk(el, ctx) {
      const st = parseInlineStyle(el.getAttribute ? el.getAttribute('style') : '');
      function pick(name, fallback) {
        if (Object.prototype.hasOwnProperty.call(st, name)) return st[name];
        const a = el.getAttribute ? el.getAttribute(name) : null;
        if (a !== null && a !== '') return a;
        return fallback;
      }
      const tag = String(el.tagName || '').toLowerCase();
      // パーツ合成（data-part）配下のみ、ネスト SVG・transform の実効スケールを追跡する
      let scaleActive = ctx.scaleActive;
      let scaleX = ctx.scaleX;
      let scaleY = ctx.scaleY;
      if (el.getAttribute && el.getAttribute('data-part') !== null) scaleActive = true;
      if (scaleActive) {
        const tr = el.getAttribute ? el.getAttribute('transform') : null;
        if (tr) {
          const ts = parseTransformScale(tr);
          scaleX *= ts.sx;
          scaleY *= ts.sy;
        }
        if (tag === 'svg') {
          const vb = parseViewBox(el.getAttribute('viewBox') || '');
          const w = parseFloat(el.getAttribute('width'));
          const h = parseFloat(el.getAttribute('height'));
          if (vb.w > 0 && vb.h > 0 && Number.isFinite(w) && w > 0 && Number.isFinite(h) && h > 0) {
            const par = String(el.getAttribute('preserveAspectRatio') || 'xMidYMid meet');
            if (par.indexOf('none') !== -1) {
              scaleX *= w / vb.w;
              scaleY *= h / vb.h;
            } else {
              const s = Math.min(w / vb.w, h / vb.h);
              scaleX *= s;
              scaleY *= s;
            }
          }
        }
      }
      const next = {
        fill: pick('fill', ctx.fill),
        fillOpacity: pick('fill-opacity', ctx.fillOpacity),
        stroke: pick('stroke', ctx.stroke),
        strokeWidth: pick('stroke-width', ctx.strokeWidth),
        scaleActive: scaleActive,
        scaleX: scaleX,
        scaleY: scaleY
      };
      if (LINE_ART_SHAPES[tag]) {
        const hasFill = !isNone(next.fill);
        const hasStroke = !isNone(next.stroke);
        if (hasFill || hasStroke) {
          const fo = parseFloat(next.fillOpacity);
          const sw = parseFloat(next.strokeWidth);
          const effScale = scaleActive ? Math.sqrt(Math.max(1e-4, scaleX * scaleY)) : 1;
          items.push({
            el: el,
            hasFill: hasFill,
            hasStroke: hasStroke,
            origFillOpacity: Number.isFinite(fo) ? fo : 1,
            origStrokeWidth: (hasStroke && Number.isFinite(sw) && sw > 0) ? sw : 1.6,
            effScale: effScale,
            origFillStyle: el.style ? el.style.fillOpacity : '',
            origStrokeStyle: el.style ? el.style.strokeWidth : '',
            dirty: false
          });
        }
      }
      const kids = el.children || [];
      for (let i = 0; i < kids.length; i++) walk(kids[i], next);
    }
    walk(root, { fill: 'rgb(0,0,0)', fillOpacity: '1', stroke: 'none', strokeWidth: '1', scaleActive: false, scaleX: 1, scaleY: 1 });
    return items.length ? items : null;
  }

  function updateLineArt(cell, activeU) {
    const items = cell && cell.lineArt;
    if (!items) return;
    const active = Number.isFinite(activeU) && activeU > 0.015 && activeU < 0.985;
    if (!active) {
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        if (!it.dirty) continue;
        it.el.style.fillOpacity = it.origFillStyle;
        it.el.style.strokeWidth = it.origStrokeStyle;
        it.dirty = false;
      }
      return;
    }
    // u 0.02 → lineArtEnd でカラー塗りを抜き、線画へ
    const fadeEnd = Math.max(0.06, inkTune.lineArtEnd);
    const fade = smooth01((activeU - 0.02) / Math.max(0.01, fadeEnd - 0.02));
    const wave = Math.sin(Math.PI * clamp01(activeU));
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      if (it.hasFill) {
        it.el.style.fillOpacity = String(round3(clamp01(it.origFillOpacity * (1 - fade))));
        it.dirty = true;
      }
      if (it.hasStroke) {
        const sc = (Number.isFinite(it.effScale) && it.effScale > 0) ? it.effScale : 1;
        const maxUserWidth = inkTune.lineArtMaxWidth / sc;
        const base = lerp(it.origStrokeWidth, Math.min(it.origStrokeWidth, maxUserWidth), wave);
        const boost = Math.max(base * 0.15, 0.6 / sc) * wave;
        it.el.style.strokeWidth = String(round3(base + boost));
        it.dirty = true;
      }
    }
  }

  // ---------- プロシージャル Stage 0 統合ヘルパー（未登録字・Node VM では null で既存 SVG へ透過フォールバック） ----------

  function getProceduralProvider() {
    const p = window.App17Procedural;
    if (!p || typeof p.canRender !== 'function' || typeof p.hasChar !== 'function' || typeof p.renderStage0 !== 'function') {
      return null;
    }
    return p.canRender() ? p : null;
  }

  function procBBoxToGeo(bb) {
    if (bb && Number.isFinite(bb.x) && Number.isFinite(bb.y) && Number.isFinite(bb.w) && Number.isFinite(bb.h) && bb.w > 0 && bb.h > 0) {
      return {
        cx: round2(bb.x + bb.w / 2),
        cy: round2(bb.y + bb.h / 2),
        w: round2(bb.w),
        h: round2(bb.h)
      };
    }
    return { cx: 100, cy: 100, w: 164, h: 168 };
  }

  function appendProceduralImagePair(parent, data, colorLayers, inkLayers) {
    const bb = (data && data.inkBBox) || { x: 18, y: 16, w: 164, h: 168 };
    svgNode('rect', {
      class: 'proc-bbox-anchor',
      x: round2(bb.x),
      y: round2(bb.y),
      width: round2(Math.max(1, bb.w)),
      height: round2(Math.max(1, bb.h)),
      fill: 'none',
      stroke: 'none'
    }, parent);
    const colorImg = svgNode('image', {
      class: 'proc-color-layer',
      x: '0',
      y: '0',
      width: '200',
      height: '200',
      preserveAspectRatio: 'none',
      opacity: '1',
      href: data.colorDataUrl || ''
    }, parent);
    const inkImg = svgNode('image', {
      class: 'proc-ink-layer',
      x: '0',
      y: '0',
      width: '200',
      height: '200',
      preserveAspectRatio: 'none',
      opacity: '0',
      href: data.inkDataUrl || ''
    }, parent);
    colorLayers.push(colorImg);
    inkLayers.push(inkImg);
  }

  function buildProceduralOriginCell(cellEl, char, wantPhonoParts, semanticOnly) {
    const provider = getProceduralProvider();
    if (!provider || !provider.hasChar(char)) return null;
    const rendered = provider.renderStage0(char, { size: 512 });
    if (!rendered) return null;

    const colorLayers = [];
    const inkLayers = [];

    if (rendered.isPhonoParts && Array.isArray(rendered.parts) && rendered.parts.length > 0) {
      if (semanticOnly) {
        let semGroup = null;
        let minX = Infinity;
        let minY = Infinity;
        let maxX = -Infinity;
        let maxY = -Infinity;
        let foundSem = false;
        for (let i = 0; i < rendered.parts.length; i++) {
          const part = rendered.parts[i];
          if (part.role === 'phonetic') continue;
          const g = svgNode('g', {
            class: 'proc-phono-part',
            'data-phono-role': 'semantic',
            'data-part': part.part || ''
          }, cellEl);
          appendProceduralImagePair(g, part, colorLayers, inkLayers);
          if (!semGroup) semGroup = g;
          const bb = part && part.inkBBox;
          if (bb && Number.isFinite(bb.x) && Number.isFinite(bb.y) && Number.isFinite(bb.w) && Number.isFinite(bb.h) && bb.w > 0 && bb.h > 0) {
            foundSem = true;
            if (bb.x < minX) minX = bb.x;
            if (bb.y < minY) minY = bb.y;
            if (bb.x + bb.w > maxX) maxX = bb.x + bb.w;
            if (bb.y + bb.h > maxY) maxY = bb.y + bb.h;
          }
        }
        if (foundSem) {
          const semBBox = { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
          return {
            isPhonoParts: false,
            semanticOnly: true,
            geo: procBBoxToGeo(semBBox),
            colorLayers: colorLayers,
            inkLayers: inkLayers,
            partGroups: { semantic: semGroup, phonetic: null }
          };
        }
      }
      const partGroups = { semantic: null, phonetic: null };
      for (let i = 0; i < rendered.parts.length; i++) {
        const part = rendered.parts[i];
        const role = part.role === 'phonetic' ? 'phonetic' : 'semantic';
        const g = svgNode('g', {
          class: 'proc-phono-part',
          'data-phono-role': role,
          'data-part': part.part || ''
        }, cellEl);
        appendProceduralImagePair(g, part, colorLayers, inkLayers);
        if (wantPhonoParts && !partGroups[role]) {
          partGroups[role] = g;
        }
      }
      return {
        isPhonoParts: Boolean(wantPhonoParts && partGroups.semantic && partGroups.phonetic),
        semanticOnly: false,
        geo: procBBoxToGeo(rendered.inkBBox),
        colorLayers: colorLayers,
        inkLayers: inkLayers,
        partGroups: wantPhonoParts ? partGroups : null
      };
    }

    appendProceduralImagePair(cellEl, rendered, colorLayers, inkLayers);
    return {
      isPhonoParts: false,
      semanticOnly: false,
      geo: procBBoxToGeo(rendered.inkBBox),
      colorLayers: colorLayers,
      inkLayers: inkLayers,
      partGroups: null
    };
  }

  function updateProceduralOriginLayers(cell, activeU) {
    const proc = cell && cell.procLayers;
    if (!proc) return;
    let colorOp = 1;
    let inkOp = 0;
    if (Number.isFinite(activeU)) {
      if (activeU <= 0.02) {
        colorOp = 1;
        inkOp = 0;
      } else if (activeU >= 0.34) {
        colorOp = 0;
        inkOp = 1;
      } else {
        const fade = smooth01((activeU - 0.02) / 0.32);
        colorOp = 1 - fade;
        inkOp = fade;
      }
    }
    for (let i = 0; i < proc.colorLayers.length; i++) {
      setOpacity(proc.colorLayers[i], colorOp);
    }
    for (let j = 0; j < proc.inkLayers.length; j++) {
      setOpacity(proc.inkLayers[j], inkOp);
    }
  }

  function drawInkEntity(cfg) {
    const cells = cfg.cells;
    const k = cfg.k;
    const u = cfg.u;
    const N = cfg.N;
    const hasOrigin = cfg.hasOrigin !== false;
    const isStage0Trans = hasOrigin && k === 0;
    for (let i = 0; i < N; i++) {
      const c = cells[i];
      if (!c) continue;
      updateLineArt(c, (i === 0 && isStage0Trans) ? u : null);
      updateProceduralOriginLayers(c, (i === 0 && isStage0Trans) ? u : null);
      setOpacity(c.el, 0);
      applyCellTransform(c, 0, 0, 1, 1);
    }
    const cF = cells[k];
    const cT = cells[k + 1];

    if (u <= 0.015 || u >= 0.985) {
      const c = (u <= 0.015) ? cF : cT;
      if (c) setOpacity(c.el, 1);
      if (cfg.group) cfg.group.removeAttribute('filter');
      return;
    }
    if (!cF || !cT) {
      const c = cF || cT;
      if (c) setOpacity(c.el, 1);
      if (cfg.group) cfg.group.removeAttribute('filter');
      return;
    }

    if (isStage0Trans) {
      setOpacity(cF.el, fromFirstLayerOpacity(u));
      setOpacity(cT.el, toFirstLayerOpacity(u));
    } else {
      setOpacity(cF.el, fromLayerOpacity(u));
      setOpacity(cT.el, toLayerOpacity(u));
    }

    const gF = { cx: cF.geo.cx + (cF.bdx || 0), cy: cF.geo.cy + (cF.bdy || 0), w: cF.geo.w, h: cF.geo.h };
    const gT = { cx: cT.geo.cx + (cT.bdx || 0), cy: cT.geo.cy + (cT.bdy || 0), w: cT.geo.w, h: cT.geo.h };
    const phaseFrom = smooth01((u - 0.06) / 0.72);
    const phaseTo = 1 - smooth01((u - 0.22) / 0.62);
    const tF = pullTransform(gF, gT, phaseFrom);
    const tT = pullTransform(gT, gF, phaseTo);
    applyCellTransform(cF, tF.dx, tF.dy, tF.sx, tF.sy);
    applyCellTransform(cT, tT.dx, tT.dy, tT.sx, tT.sy);

    cfg.group.setAttribute('filter', 'url(#' + cfg.filter.id + ')');
    const inkMix = (cfg.inkifyK === k) ? clamp01(u / Math.max(0.04, inkTune.inkMixEnd)) : 0;
    updateInkFilter(cfg.filter, u, cfg.inkTarget, inkMix, isStage0Trans);
  }

  // CSS 変数 --v2-semantic / --v2-phonetic を参照（Node VM 等ではフォールバック色）
  function readV2CssColor(name, fallback) {
    try {
      if (typeof window !== 'undefined' && window && typeof window.getComputedStyle === 'function' &&
        typeof document !== 'undefined' && document && document.documentElement) {
        const cs = window.getComputedStyle(document.documentElement);
        if (cs && typeof cs.getPropertyValue === 'function') {
          const v = String(cs.getPropertyValue(name) || '').trim();
          if (v) return v;
        }
      }
    } catch (e) {
      // フォールバック
    }
    return fallback;
  }

  // 統一全体経路の形声文字: 赤（意符）・青（音符）の色分け＋ink フォールバック描画
  function buildPhonoColorRenderer(host, entry, v1Item, models, plan) {
    const uid = 'v2p-' + (++stageUid);
    const root = host.root;
    const defs = host.defs;
    const guideLayer = buildGuideLayer(root);
    const N = plan.N;
    const semanticColor = readV2CssColor('--v2-semantic', ANCIENT_SEMANTIC_COLOR);
    const phoneticColor = readV2CssColor('--v2-phonetic', ANCIENT_PHONETIC_COLOR);

    const inkFilter = createInkFilter(defs, 'ink-goo-' + uid + '-ink');
    const redFilter = createInkFilter(defs, 'ink-goo-' + uid + '-sem');
    const blueFilter = createInkFilter(defs, 'ink-goo-' + uid + '-pho');
    const mergeFilter = createInkFilter(defs, 'ink-goo-' + uid + '-merge');
    const inkTintFilter = createInkTintFilter(defs, 'ink-tint-' + uid);
    let procSemTintFilter = null;
    let procPhoTintFilter = null;

    const mergeGroup = svgNode('g', { 'data-layer': 'phono-merge' }, root);
    const semMergeGroup = svgNode('g', { 'data-layer': 'phono-sem-merge' }, mergeGroup);
    const inkGroup = svgNode('g', { 'data-layer': 'ink', 'data-entity': 'ink' }, semMergeGroup);
    const redGroup = svgNode('g', { 'data-layer': 'ink', 'data-entity': 'semantic' }, semMergeGroup);
    const blueGroup = svgNode('g', { 'data-layer': 'ink', 'data-entity': 'phonetic' }, mergeGroup);

    const hasOrigin = Boolean(plan.items[0] && plan.items[0].kind === 'origin');
    let keepBlueAtStage0 = false;

    const inkCells = new Array(N).fill(null);
    const redCells = new Array(N).fill(null);
    const blueCells = new Array(N).fill(null);

    const isSemanticModel = function (m) { return Boolean(m && m.role === 'semantic'); };
    const isPhoneticModel = function (m) { return Boolean(m && m.role !== 'semantic'); };

    // 現代漢字ストロークの意符・音符ロール。ロール情報が無い形声字は重心クラスタで左右/上下分割する
    function resolveModelRoles() {
      const hasRoles = models.some(function (m) {
        return m && (m.role === 'semantic' || m.role === 'phonetic');
      });
      if (hasRoles) return { sem: isSemanticModel, pho: isPhoneticModel };
      const list = models.filter(function (m) { return m && Array.isArray(m.s2) && m.s2.length > 0; });
      if (list.length < 2) return { sem: isSemanticModel, pho: isPhoneticModel };
      const cen = list.map(function (m) {
        let sx = 0;
        let sy = 0;
        for (let i = 0; i < m.s2.length; i++) {
          sx += m.s2[i][0];
          sy += m.s2[i][1];
        }
        return { m: m, cx: sx / m.s2.length, cy: sy / m.s2.length };
      });
      function lowGroup(axisKey) {
        const sorted = cen.slice().sort(function (a, b) { return a[axisKey] - b[axisKey]; });
        let best = -1;
        let gap = -Infinity;
        for (let i = 1; i < sorted.length; i++) {
          const g = sorted[i][axisKey] - sorted[i - 1][axisKey];
          if (g > gap) { gap = g; best = i; }
        }
        if (best < 0 || !(gap > 0)) return null;
        const low = new Set();
        for (let i = 0; i < best; i++) low.add(sorted[i].m);
        return low;
      }
      let lowSet = lowGroup('cx');
      if (!lowSet || lowSet.size === 0 || lowSet.size === cen.length) lowSet = lowGroup('cy');
      if (!lowSet || lowSet.size === 0 || lowSet.size === cen.length) {
        return { sem: isSemanticModel, pho: isPhoneticModel };
      }
      return {
        sem: function (m) { return lowSet.has(m); },
        pho: function (m) { return !lowSet.has(m); }
      };
    }
    const modelRoles = resolveModelRoles();

    function makeCell(group, item, i) {
      return svgNode('g', { 'data-cell': String(i), 'data-stage': String(i), 'data-kind': item.kind, opacity: '0' }, group);
    }

    plan.items.forEach(function (item, i) {
      if (item.kind === 'origin') {
        const el = makeCell(inkGroup, item, i);
        const stage1IsColor = Boolean(plan.items[1] && (plan.items[1].colorMode === 'composite' || plan.items[1].colorMode === 'split'));
        const proc = buildProceduralOriginCell(el, entry.char, stage1IsColor, stage1IsColor);
        if (proc) {
          if (proc.semanticOnly) {
            keepBlueAtStage0 = true;
            procSemTintFilter = createInkTintFilter(defs, 'proc-sem-tint-' + uid);
          } else if (proc.isPhonoParts) {
            procSemTintFilter = createInkTintFilter(defs, 'proc-sem-tint-' + uid);
            procPhoTintFilter = createInkTintFilter(defs, 'proc-pho-tint-' + uid);
          }
          inkCells[i] = { el: el, bdx: 0, bdy: 0, geo: proc.geo, lineArt: null, procLayers: proc };
          return;
        }
        if (typeof entry.illustrationSvg === 'string' && entry.illustrationSvg.trim()) {
          el.innerHTML = entry.illustrationSvg;
        } else if (Array.isArray(entry.illustrationParts) && entry.illustrationParts.length) {
          buildIllustrationParts(el, entry.illustrationParts);
        }
        const info = { el: el, bdx: 0, bdy: 0, geo: measureOriginGeo(entry) };
        info.lineArt = prepareLineArt(el);
        inkCells[i] = info;
        return;
      }
      if (item.kind === 'ancient') {
        const gl = item.glyph;
        const mode = item.colorMode || 'ink';
        if (mode === 'composite' && gl && Array.isArray(gl.compositeParts) && gl.compositeParts.length > 0) {
          const parts = gl.compositeParts;
          const semTest = function (p, idx) {
            return resolvePhonoPartRole(entry.char, { glyphRef: p.glyphRef, role: p.role, index: idx }) === 'semantic';
          };
          const phoTest = function (p, idx) {
            return resolvePhonoPartRole(entry.char, { glyphRef: p.glyphRef, role: p.role, index: idx }) === 'phonetic';
          };
          const rEl = makeCell(redGroup, item, i);
          buildCompositeAncientGlyph(rEl, parts, defs, uid + '-cs' + i, semanticColor, semTest);
          redCells[i] = { el: rEl, bdx: 0, bdy: 0, geo: compositePartsGeo(parts, semTest) };
          const bEl = makeCell(blueGroup, item, i);
          buildCompositeAncientGlyph(bEl, parts, defs, uid + '-cp' + i, phoneticColor, phoTest);
          blueCells[i] = { el: bEl, bdx: 0, bdy: 0, geo: compositePartsGeo(parts, phoTest) };
          return;
        }
        if (mode === 'split' && gl && item.colorSplit) {
          const rEl = makeCell(redGroup, item, i);
          const rGeo = buildSplitAncientGlyph(rEl, gl, item.colorSplit, defs, uid + '-ss' + i, semanticColor, true);
          if (rGeo) redCells[i] = { el: rEl, bdx: 0, bdy: 0, geo: rGeo };
          else redGroup.removeChild(rEl);
          const bEl = makeCell(blueGroup, item, i);
          const bGeo = buildSplitAncientGlyph(bEl, gl, item.colorSplit, defs, uid + '-sp' + i, phoneticColor, false);
          if (bGeo) blueCells[i] = { el: bEl, bdx: 0, bdy: 0, geo: bGeo };
          else blueGroup.removeChild(bEl);
          return;
        }
        // 墨色フォールバック（綺麗に分離できない単一 SVG 古文字）
        const el = makeCell(inkGroup, item, i);
        if (gl) {
          if (Array.isArray(gl.compositeParts) && gl.compositeParts.length > 0) {
            buildCompositeAncientGlyph(el, gl.compositeParts, defs, uid + '-ci' + i, ANCIENT_INK_COLOR);
          } else {
            buildNestedGlyph(el, gl, { x: 16, y: 16, w: 168, h: 168 }, ANCIENT_INK_COLOR, null);
          }
        }
        inkCells[i] = { el: el, bdx: 0, bdy: 0, geo: { cx: 100, cy: 100, w: 168, h: 168 } };
        return;
      }
      if (item.kind === 'kanji') {
        const rEl = makeCell(redGroup, item, i);
        buildModernCell(rEl, models, modelRoles.sem, semanticColor);
        redCells[i] = { el: rEl, bdx: 0, bdy: 0, geo: modelsGeo(models, modelRoles.sem) };
        const bEl = makeCell(blueGroup, item, i);
        buildModernCell(bEl, models, modelRoles.pho, phoneticColor);
        blueCells[i] = { el: bEl, bdx: 0, bdy: 0, geo: modelsGeo(models, modelRoles.pho) };
      }
    });

    function drawEntity(cells, group, filter, inkTarget, k, u, opts) {
      const isStage0Trans = hasOrigin && k === 0;
      for (let i = 0; i < N; i++) {
        const c = cells[i];
        if (!c) continue;
        updateLineArt(c, (i === 0 && isStage0Trans) ? u : null);
        updateProceduralOriginLayers(c, (i === 0 && isStage0Trans) ? u : null);
        setOpacity(c.el, 0);
        applyCellTransform(c, 0, 0, 1, 1);
      }
      const cF = cells[k];
      const cT = cells[k + 1];
      if (cF && cT) {
        drawInkEntity({
          cells: cells, group: group, filter: filter, N: N, k: k, u: u,
          hasOrigin: hasOrigin,
          inkTarget: inkTarget, inkifyK: opts ? opts.inkifyK : -1
        });
        return;
      }
      if (!cF && !cT) {
        group.removeAttribute('filter');
        return;
      }
      // 片側のみ: ink ↔ 赤・青 のクロスフェード
      const atEndpoint = (u <= 0.015 || u >= 0.985);
      const crossFilter = !atEndpoint && Boolean(opts && opts.crossfadeFilterK === k);
      if (crossFilter) {
        group.setAttribute('filter', 'url(#' + filter.id + ')');
        const inkMix = (opts && opts.inkifyK === k) ? clamp01(u / Math.max(0.04, inkTune.inkMixEnd)) : 0;
        updateInkFilter(filter, u, inkTarget, inkMix, isStage0Trans);
      } else {
        group.removeAttribute('filter');
      }
      if (cF) {
        const op = (u <= 0.015) ? 1 : (isStage0Trans ? fromFirstLayerOpacity(u) : fromLayerOpacity(u));
        setOpacity(cF.el, op);
      } else {
        const op = (u >= 0.985) ? 1 : (isStage0Trans ? toFirstLayerOpacity(u) : toLayerOpacity(u));
        setOpacity(cT.el, op);
      }
    }

    function resetPhonoCells(k, u) {
      const lists = [inkCells, redCells, blueCells];
      for (let li = 0; li < lists.length; li++) {
        const cells = lists[li];
        for (let i = 0; i < N; i++) {
          const c = cells[i];
          if (!c) continue;
          updateLineArt(c, null);
          updateProceduralOriginLayers(c, null);
          if (c.procLayers && c.procLayers.partGroups) {
            if (c.procLayers.partGroups.semantic) c.procLayers.partGroups.semantic.removeAttribute('filter');
            if (c.procLayers.partGroups.phonetic) c.procLayers.partGroups.phonetic.removeAttribute('filter');
          }
          setOpacity(c.el, 0);
          applyCellTransform(c, 0, 0, 1, 1);
        }
      }
      if (hasOrigin && inkCells[0]) {
        updateLineArt(inkCells[0], k === 0 ? u : null);
        updateProceduralOriginLayers(inkCells[0], k === 0 ? u : null);
      }
    }

    function applyColorPivotTransform(rCell, bCell, pivot, t) {
      applyCellTransformAround(rCell, pivot, t.dx, t.dy, t.sx, t.sy);
      applyCellTransformAround(bCell, pivot, t.dx, t.dy, t.sx, t.sy);
    }

    // Stage 0 意味イラスト + Stage 1 青古文字固定（非フィルタ）→ 赤側のみメタボール融合
    function drawStage0KeepBlue(u) {
      resetPhonoCells(0, u);
      mergeGroup.removeAttribute('filter');
      inkGroup.removeAttribute('filter');
      redGroup.removeAttribute('filter');
      blueGroup.removeAttribute('filter');

      const inkCell = inkCells[0];
      const rCell = redCells[1];
      const bCell = blueCells[1];

      // 青古文字（Stage 1）は全域で無フィルタ・恒等transform・opacity=1 固定表示
      if (bCell) {
        setOpacity(bCell.el, 1);
        applyCellTransform(bCell, 0, 0, 1, 1);
      }

      if (u <= 0.015) {
        semMergeGroup.removeAttribute('filter');
        if (inkCell) setOpacity(inkCell.el, 1);
        return;
      }
      if (u >= 0.985) {
        semMergeGroup.removeAttribute('filter');
        if (rCell) setOpacity(rCell.el, 1);
        return;
      }

      const inkGeo = inkCell ? {
        cx: inkCell.geo.cx + (inkCell.bdx || 0),
        cy: inkCell.geo.cy + (inkCell.bdy || 0),
        w: inkCell.geo.w,
        h: inkCell.geo.h
      } : { cx: 100, cy: 100, w: 120, h: 120 };
      const redGeo = rCell ? {
        cx: rCell.geo.cx + (rCell.bdx || 0),
        cy: rCell.geo.cy + (rCell.bdy || 0),
        w: rCell.geo.w,
        h: rCell.geo.h
      } : inkGeo;

      const phaseFrom = smooth01((u - 0.06) / 0.72);
      const phaseTo = 1 - smooth01((u - 0.22) / 0.62);
      const inkT = pullTransform(inkGeo, redGeo, phaseFrom);
      const redT = pullTransform(redGeo, inkGeo, phaseTo);

      if (inkCell) {
        applyCellTransform(inkCell, inkT.dx, inkT.dy, inkT.sx, inkT.sy);
        setOpacity(inkCell.el, fromFirstLayerOpacity(u));
      }
      if (rCell) {
        applyCellTransform(rCell, redT.dx, redT.dy, redT.sx, redT.sy);
        setOpacity(rCell.el, toFirstLayerOpacity(u));
      }

      // semMergeGroup（inkGroup + redGroup のみ）にメタボール融合を掛け、blueGroup は完全に無フィルタ維持
      semMergeGroup.setAttribute('filter', 'url(#' + mergeFilter.id + ')');
      const procParts = inkCell && inkCell.procLayers && inkCell.procLayers.partGroups
        ? inkCell.procLayers.partGroups
        : null;
      if (procParts && procParts.semantic && procSemTintFilter) {
        inkGroup.removeAttribute('filter');
        const mix = clamp01(u / Math.max(0.04, inkTune.inkMixEnd));
        procSemTintFilter.ink.setAttribute('values', inkMatrixString(mix, INK_TARGETS.semantic));
        procParts.semantic.setAttribute('filter', 'url(#' + procSemTintFilter.id + ')');
      } else {
        inkGroup.setAttribute('filter', 'url(#' + inkTintFilter.id + ')');
        inkTintFilter.ink.setAttribute('values', inkMatrixString(clamp01(u / Math.max(0.04, inkTune.inkMixEnd)), INK_TARGETS.ink));
      }
      updateInkFilter(mergeFilter, u, INK_TARGETS.ink, 0, true);
    }

    // 墨 ↔ 赤青 のクロスレイヤー遷移（案A: 色保持の親ラッパー墨メタボール）
    function drawCrossLayerMerge(k, u) {
      resetPhonoCells(k, u);
      semMergeGroup.removeAttribute('filter');
      inkGroup.removeAttribute('filter');
      redGroup.removeAttribute('filter');
      blueGroup.removeAttribute('filter');

      const isStage0Trans = hasOrigin && k === 0;

      // 端点（静止画）は完全に無フィルターで本来のステージだけ表示
      if (u <= 0.015 || u >= 0.985) {
        mergeGroup.removeAttribute('filter');
        const idx = (u <= 0.015) ? k : k + 1;
        const ends = [inkCells[idx], redCells[idx], blueCells[idx]];
        for (let i = 0; i < ends.length; i++) {
          if (ends[i]) setOpacity(ends[i].el, 1);
        }
        return;
      }

      const hasInkF = Boolean(inkCells[k]);
      const fromOp = isStage0Trans ? fromFirstLayerOpacity(u) : fromLayerOpacity(u);
      const toOp = isStage0Trans ? toFirstLayerOpacity(u) : toLayerOpacity(u);

      const inkIdx = hasInkF ? k : k + 1;
      const colorIdx = hasInkF ? k + 1 : k;
      const inkCell = inkCells[inkIdx];
      const rCell = redCells[colorIdx];
      const bCell = blueCells[colorIdx];
      const inkGeo = {
        cx: inkCell.geo.cx + (inkCell.bdx || 0),
        cy: inkCell.geo.cy + (inkCell.bdy || 0),
        w: inkCell.geo.w,
        h: inkCell.geo.h
      };
      const colorGeo = unionGeo(rCell, bCell);

      const phaseFrom = smooth01((u - 0.06) / 0.72);
      const phaseTo = 1 - smooth01((u - 0.22) / 0.62);
      let inkT;
      let colorT;
      if (hasInkF) {
        inkT = pullTransform(inkGeo, colorGeo, phaseFrom);
        colorT = pullTransform(colorGeo, inkGeo, phaseTo);
      } else {
        colorT = pullTransform(colorGeo, inkGeo, phaseFrom);
        inkT = pullTransform(inkGeo, colorGeo, phaseTo);
      }
      applyCellTransform(inkCell, inkT.dx, inkT.dy, inkT.sx, inkT.sy);
      applyColorPivotTransform(rCell, bCell, colorGeo, colorT);

      const inkOp = (inkIdx === k) ? fromOp : toOp;
      const colorOp = (colorIdx === k) ? fromOp : toOp;
      setOpacity(inkCell.el, inkOp);
      if (rCell) setOpacity(rCell.el, colorOp);
      if (bCell) setOpacity(bCell.el, colorOp);

      mergeGroup.setAttribute('filter', 'url(#' + mergeFilter.id + ')');

      // 案A: 原形線画だけ墨色化し、親フィルターは恒等のまま赤青の色を保持
      if (isStage0Trans) {
        const procParts = inkCells[0] && inkCells[0].procLayers && inkCells[0].procLayers.isPhonoParts
          ? inkCells[0].procLayers.partGroups
          : null;
        if (procParts && procSemTintFilter && procPhoTintFilter) {
          inkGroup.removeAttribute('filter');
          const mix = clamp01(u / Math.max(0.04, inkTune.inkMixEnd));
          procSemTintFilter.ink.setAttribute('values', inkMatrixString(mix, INK_TARGETS.semantic));
          procPhoTintFilter.ink.setAttribute('values', inkMatrixString(mix, INK_TARGETS.phonetic));
          if (procParts.semantic) procParts.semantic.setAttribute('filter', 'url(#' + procSemTintFilter.id + ')');
          if (procParts.phonetic) procParts.phonetic.setAttribute('filter', 'url(#' + procPhoTintFilter.id + ')');
        } else {
          inkGroup.setAttribute('filter', 'url(#' + inkTintFilter.id + ')');
          inkTintFilter.ink.setAttribute('values', inkMatrixString(clamp01(u / Math.max(0.04, inkTune.inkMixEnd)), INK_TARGETS.ink));
        }
      } else {
        inkGroup.removeAttribute('filter');
      }
      updateInkFilter(mergeFilter, u, INK_TARGETS.ink, 0, isStage0Trans);
    }

    function draw(pRaw) {
      const p = clamp01(pRaw);
      setOpacity(guideLayer, guideOpacity(p));
      const seg = locateStageSegment(p, plan.stops);
      const k = seg.k;
      const u = seg.u;

      if (hasOrigin && keepBlueAtStage0 && k === 0) {
        drawStage0KeepBlue(u);
        return;
      }

      const hasInkF = Boolean(inkCells[k]);
      const hasInkT = Boolean(inkCells[k + 1]);
      const hasColorF = Boolean(redCells[k] || blueCells[k]);
      const hasColorT = Boolean(redCells[k + 1] || blueCells[k + 1]);
      const isCrossLayer = (hasInkF && !hasColorF && !hasInkT && hasColorT) ||
        (!hasInkF && hasColorF && hasInkT && !hasColorT);

      if (isCrossLayer) {
        drawCrossLayerMerge(k, u);
        return;
      }

      mergeGroup.removeAttribute('filter');
      semMergeGroup.removeAttribute('filter');
      const originK = hasOrigin ? 0 : -1;
      drawEntity(inkCells, inkGroup, inkFilter, INK_TARGETS.ink, k, u, { inkifyK: originK, crossfadeFilterK: originK });
      drawEntity(redCells, redGroup, redFilter, INK_TARGETS.semantic, k, u, { inkifyK: -1 });
      drawEntity(blueCells, blueGroup, blueFilter, INK_TARGETS.phonetic, k, u, { inkifyK: -1 });
    }
    draw(0);
    return { draw: draw, entry: entry, v1Item: v1Item, models: models, plan: plan };
  }

  function buildInkRenderer(host, entry, v1Item, models, plan) {
    const uid = 'v2-' + (++stageUid);
    const root = host.root;
    const defs = host.defs;
    const N = plan.N;

    if (!plan.isPhono) {
      if (plan.isPhonoColor === true) {
        return buildPhonoColorRenderer(host, entry, v1Item, models, plan);
      }
      const guideLayer = buildGuideLayer(root);
      const filter = createInkFilter(defs, 'ink-goo-' + uid);
      const group = svgNode('g', { 'data-layer': 'ink', 'data-entity': 'ink' }, root);
      const cells = new Array(N).fill(null);
      plan.items.forEach(function (item, i) {
        const cellEl = svgNode('g', { 'data-cell': String(i), 'data-stage': String(i), 'data-kind': item.kind, opacity: '0' }, group);
        const info = { el: cellEl, bdx: 0, bdy: 0, geo: { cx: 100, cy: 100, w: 168, h: 168 } };
        if (item.kind === 'origin') {
          const proc = buildProceduralOriginCell(cellEl, entry.char, false);
          if (proc) {
            info.geo = proc.geo;
            info.procLayers = proc;
            info.lineArt = null;
          } else {
            if (typeof entry.illustrationSvg === 'string' && entry.illustrationSvg.trim()) {
              cellEl.innerHTML = entry.illustrationSvg;
            } else if (Array.isArray(entry.illustrationParts) && entry.illustrationParts.length) {
              buildIllustrationParts(cellEl, entry.illustrationParts);
            }
            info.geo = measureOriginGeo(entry);
            info.lineArt = prepareLineArt(cellEl);
          }
        } else if (item.kind === 'ancient') {
          if (item.glyph) {
            if (Array.isArray(item.glyph.compositeParts) && item.glyph.compositeParts.length > 0) {
              buildCompositeAncientGlyph(cellEl, item.glyph.compositeParts, defs, uid + '-c' + i, ANCIENT_INK_COLOR);
            } else {
              buildNestedGlyph(cellEl, item.glyph, { x: 16, y: 16, w: 168, h: 168 }, ANCIENT_INK_COLOR, null);
            }
          }
          info.geo = { cx: 100, cy: 100, w: 168, h: 168 };
        } else if (item.kind === 'kanji') {
          buildModernCell(cellEl, models, null, ANCIENT_INK_COLOR);
          info.geo = modelsGeo(models, null);
        }
        cells[i] = info;
      });

      const hasOrigin = Boolean(plan.items[0] && plan.items[0].kind === 'origin');

      function draw(pRaw) {
        const p = clamp01(pRaw);
        setOpacity(guideLayer, guideOpacity(p));
        const seg = locateStageSegment(p, plan.stops);
        drawInkEntity({
          cells: cells, group: group, filter: filter, N: N,
          k: seg.k, u: seg.u,
          hasOrigin: hasOrigin,
          inkTarget: INK_TARGETS.ink, inkifyK: hasOrigin ? 0 : -1
        });
      }
      draw(0);
      return { draw: draw, entry: entry, v1Item: v1Item, models: models, plan: plan };
    }

    // ---- 形声：赤（意味）・青（音のひびき）の2色独立メタボール ----
    const guideLayer = buildGuideLayer(root);
    const phono = plan.phono;
    const rb = phono.radicalBox || { x: 10, y: 18, w: 72, h: 164 };
    const pb = phono.phoneticBox || { x: 102, y: 26, w: 86, h: 148 };
    const rs = phono.radicalShift || { dx: 0, dy: 0 };
    const ps = phono.phoneticShift || { dx: 0, dy: 0 };
    const rdx = Number(rs.dx) || 0;
    const rdy = Number(rs.dy) || 0;
    const pdx = Number(ps.dx) || 0;
    const pdy = Number(ps.dy) || 0;

    let combinedGlyph = null;
    plan.items.forEach(function (it) {
      if (it.kind === 'combinedAncient' && it.glyph) combinedGlyph = it.glyph;
    });
    if (!combinedGlyph) {
      plan.items.forEach(function (it) {
        if (!combinedGlyph && it.glyph) combinedGlyph = it.glyph;
      });
    }
    const fallbackGlyph = getAncientGlyph(entry.char) || combinedGlyph;
    if (!combinedGlyph) combinedGlyph = fallbackGlyph;

    const vb = parseViewBox(combinedGlyph ? combinedGlyph.viewBox : '0 0 300 300');
    let splitX = combinedGlyph ? Number(combinedGlyph.splitX) : 0.5;
    if (!Number.isFinite(splitX) || splitX <= 0.05 || splitX >= 0.95) splitX = 0.5;
    const splitPos = vb.x + vb.w * splitX;
    const clipLId = 'ink-clip-l-' + uid;
    const clipRId = 'ink-clip-r-' + uid;
    const clipL = svgNode('clipPath', { id: clipLId, clipPathUnits: 'userSpaceOnUse' }, defs);
    svgNode('rect', {
      x: round2(vb.x), y: round2(vb.y),
      width: round2(splitPos - vb.x), height: round2(vb.h)
    }, clipL);
    const clipR = svgNode('clipPath', { id: clipRId, clipPathUnits: 'userSpaceOnUse' }, defs);
    svgNode('rect', {
      x: round2(splitPos), y: round2(vb.y),
      width: round2(vb.x + vb.w - splitPos), height: round2(vb.h)
    }, clipR);

    const redFilter = createInkFilter(defs, 'ink-goo-' + uid + '-sem');
    const blueFilter = createInkFilter(defs, 'ink-goo-' + uid + '-phon');

    const redGroup = svgNode('g', { 'data-layer': 'ink', 'data-entity': 'semantic' }, root);
    const blueGroup = svgNode('g', { 'data-layer': 'ink', 'data-entity': 'phonetic' }, root);
    const redCells = new Array(N).fill(null);
    const blueCells = new Array(N).fill(null);

    const combinedBox = { x: 16, y: 16, w: 168, h: 168 };
    const leftGeo = { cx: 16 + 168 * splitX * 0.5, cy: 100, w: 168 * splitX, h: 168 };
    const rightGeo = { cx: 16 + 168 * (1 + splitX) * 0.5, cy: 100, w: 168 * (1 - splitX), h: 168 };
    const isSemantic = function (m) { return m.role === 'semantic'; };
    const isPhoneticRole = function (m) { return m.role !== 'semantic'; };

    plan.items.forEach(function (item, i) {
      // --- 赤（意味側） ---
      const rEl = svgNode('g', { 'data-cell': String(i), 'data-stage': String(i), 'data-kind': item.kind, opacity: '0' }, redGroup);
      const rInfo = {
        el: rEl, bdx: rdx, bdy: rdy,
        geo: { cx: rb.x + rb.w / 2, cy: rb.y + rb.h / 2, w: rb.w, h: rb.h }
      };
      if (item.kind === 'origin') {
        buildRadicalSvg(rEl, phono);
        rInfo.lineArt = prepareLineArt(rEl);
      } else if (item.kind === 'radicalAncient') {
        if (item.glyph) {
          buildNestedGlyph(rEl, item.glyph, { x: rb.x, y: rb.y, w: rb.w, h: rb.h }, ANCIENT_SEMANTIC_COLOR, null);
        } else if (typeof entry.illustrationSvg === 'string') {
          rEl.innerHTML = entry.illustrationSvg;
          rInfo.bdx = 0; rInfo.bdy = 0;
          rInfo.geo = { cx: 100, cy: 100, w: 194, h: 194 };
        }
      } else if (item.kind === 'combinedAncient') {
        if (item.glyph) {
          buildNestedGlyph(rEl, item.glyph, combinedBox, ANCIENT_SEMANTIC_COLOR, clipLId);
        }
        rInfo.bdx = 0; rInfo.bdy = 0;
        rInfo.geo = leftGeo;
      } else if (item.kind === 'kanji') {
        buildModernCell(rEl, models, isSemantic, ANCIENT_SEMANTIC_COLOR);
        rInfo.bdx = 0; rInfo.bdy = 0;
        rInfo.geo = modelsGeo(models, isSemantic);
      }
      redCells[i] = rInfo;

      // --- 青（音のひびき） ---
      const bEl = svgNode('g', { 'data-cell': String(i), 'data-stage': String(i), 'data-kind': item.kind, opacity: '0' }, blueGroup);
      const bInfo = {
        el: bEl, bdx: pdx, bdy: pdy,
        geo: { cx: pb.x + pb.w / 2, cy: pb.y + pb.h / 2, w: pb.w, h: pb.h }
      };
      if (item.kind === 'origin' || item.kind === 'radicalAncient') {
        buildSoundRipple(bEl, phono, pb);
      } else if (item.kind === 'combinedAncient') {
        if (item.glyph) {
          buildNestedGlyph(bEl, item.glyph, combinedBox, ANCIENT_PHONETIC_COLOR, clipRId);
        }
        bInfo.bdx = 0; bInfo.bdy = 0;
        bInfo.geo = rightGeo;
      } else if (item.kind === 'kanji') {
        buildModernCell(bEl, models, isPhoneticRole, ANCIENT_PHONETIC_COLOR);
        bInfo.bdx = 0; bInfo.bdy = 0;
        bInfo.geo = modelsGeo(models, isPhoneticRole);
      }
      blueCells[i] = bInfo;
    });

    function draw(pRaw) {
      const p = clamp01(pRaw);
      setOpacity(guideLayer, guideOpacity(p));
      const seg = locateStageSegment(p, plan.stops);
      const k = seg.k;
      const u = seg.u;

      drawInkEntity({
        cells: redCells, group: redGroup, filter: redFilter, N: N,
        k: k, u: u, inkTarget: INK_TARGETS.semantic, inkifyK: 0
      });

      if (k === 0) {
        // 音のひびきは静かに待機（ほのかな共鳴のみ・メタボール変形しない）
        for (let i = 0; i < N; i++) {
          const c = blueCells[i];
          if (!c) continue;
          setOpacity(c.el, 0);
          applyCellTransform(c, 0, 0, 1, 1);
        }
        blueGroup.removeAttribute('filter');
        if (u <= 0.015) {
          setOpacity(blueCells[0].el, 1);
        } else if (u >= 0.985) {
          setOpacity(blueCells[1].el, 1);
        } else {
          const w = Math.sin(Math.PI * u);
          setOpacity(blueCells[0].el, fromLayerOpacity(u));
          setOpacity(blueCells[1].el, toLayerOpacity(u));
          const sc = 1 + 0.028 * w;
          applyCellTransform(blueCells[0], 0, 0, sc, sc);
          applyCellTransform(blueCells[1], 0, 0, sc, sc);
        }
      } else {
        drawInkEntity({
          cells: blueCells, group: blueGroup, filter: blueFilter, N: N,
          k: k, u: u, inkTarget: INK_TARGETS.phonetic, inkifyK: -1
        });
      }
    }
    draw(0);
    return { draw: draw, entry: entry, v1Item: v1Item, models: models, plan: plan };
  }

  function prepareV2Host(svg) {
    if (!svg) return null;
    clearStageLayers(svg);
    svg.setAttribute('viewBox', '0 0 200 200');
    const defs = svgNode('defs', { 'data-v2-defs': '1' }, svg);
    const root = svgNode('g', { 'data-v2-root': '1' }, svg);
    return { defs: defs, root: root, svg: svg };
  }

  function clearStageLayers(svg) {
    if (!svg || typeof svg.querySelectorAll !== 'function') return;
    const stale = svg.querySelectorAll('[data-v2-defs],[data-v2-root]');
    for (let i = stale.length - 1; i >= 0; i--) {
      const n = stale[i];
      if (n && n.parentNode) n.parentNode.removeChild(n);
    }
  }

  function createStageRenderer(svg, entry, v1Item) {
    const models = buildStrokeModels(entry, v1Item);
    const plan = buildStagePlan(entry);
    const host = prepareV2Host(svg);
    if (!host) return null;
    if (plan.hasGlyph) {
      return buildInkRenderer(host, entry, v1Item, models, plan);
    }
    return buildLegacyStrokeStage(host, entry, v1Item);
  }

  function buildLegacyStrokeStage(host, entry, v1Item) {
    const mode = entry.mode || 'pictograph';
    const isPhono = mode === 'phono' && entry.phonoConfig && typeof entry.phonoConfig === 'object';
    const phono = isPhono ? entry.phonoConfig : null;
    const models = buildStrokeModels(entry, v1Item);
    const root = host.root;
    const guideLayer = buildGuideLayer(root);
    let illoLayer = null;
    let semanticGroup = null;
    let radicalArtLayer = null;
    let phoneticCardLayer = null;
    let phoneticGroup = null;
    let strokeViews = [];

    if (!isPhono) {
      illoLayer = svgNode('g', { 'data-layer': 'illustration', opacity: '1' }, root);
      if (typeof entry.illustrationSvg === 'string' && entry.illustrationSvg.trim()) {
        illoLayer.innerHTML = entry.illustrationSvg;
      } else if (Array.isArray(entry.illustrationParts) && entry.illustrationParts.length) {
        buildIllustrationParts(illoLayer, entry.illustrationParts);
      }
      // 形声以外では音札層は空
      svgNode('g', { 'data-layer': 'phono-card' }, root);
      const strokesLayer = svgNode('g', { 'data-layer': 'strokes', transform: 'scale(2)' }, root);
      strokeViews = models.map(function (m) { return createStrokeView(strokesLayer, m, mode); });
    } else {
      // 意味側（部首イラスト＋意味ストローク）は同一 <g> で同じ shift を共有する
      semanticGroup = svgNode('g', { 'data-layer': 'illustration', 'data-group': 'semantic' }, root);
      radicalArtLayer = svgNode('g', { 'data-role': 'radical-art', opacity: '1' }, semanticGroup);
      buildRadicalSvg(radicalArtLayer, phono);

      const semStrokeWrap = svgNode('g', { transform: 'scale(2)', 'data-role': 'semantic-strokes' }, semanticGroup);
      models.forEach(function (m) {
        if (m.role === 'semantic') strokeViews.push(createStrokeView(semStrokeWrap, m, mode));
      });

      phoneticCardLayer = svgNode('g', { 'data-layer': 'phono-card', opacity: '1' }, root);
      buildPhonoCard(phoneticCardLayer, phono);

      phoneticGroup = svgNode('g', { 'data-layer': 'strokes', 'data-group': 'phonetic' }, root);
      const phonStrokeWrap = svgNode('g', { transform: 'scale(2)', 'data-role': 'phonetic-strokes' }, phoneticGroup);
      models.forEach(function (m) {
        if (m.role !== 'semantic') strokeViews.push(createStrokeView(phonStrokeWrap, m, mode));
      });
    }

    function draw(pRaw) {
      const p = clamp01(pRaw);
      const illoOp = illustrationOpacity(p);
      const strokeOp = ancientStrokeOpacity(p);
      const morphU = morphAmount(p);

      setOpacity(guideLayer, guideOpacity(p));

      if (!isPhono) {
        setOpacity(illoLayer, illoOp);
        for (let i = 0; i < strokeViews.length; i++) {
          drawStrokeView(strokeViews[i], strokeOp, morphU);
        }
        return;
      }

      const mergeT = easeInOutCubic(clamp01(p / 0.46));
      const remain = 1 - mergeT;
      const rs = phono.radicalShift || { dx: 0, dy: 0 };
      const ps = phono.phoneticShift || { dx: 0, dy: 0 };
      const rdx = Number(rs.dx) || 0;
      const rdy = Number(rs.dy) || 0;
      const pdx = Number(ps.dx) || 0;
      const pdy = Number(ps.dy) || 0;

      semanticGroup.setAttribute('transform',
        'translate(' + round2(remain * rdx) + ' ' + round2(remain * rdy) + ')');
      setOpacity(radicalArtLayer, illoOp);

      phoneticCardLayer.setAttribute('transform',
        'translate(' + round2(remain * pdx) + ' ' + round2(remain * pdy) + ')');
      setOpacity(phoneticCardLayer, phonoCardOpacity(p));

      phoneticGroup.setAttribute('transform',
        'translate(' + round2(remain * pdx) + ' ' + round2(remain * pdy) + ')');

      for (let i = 0; i < strokeViews.length; i++) {
        drawStrokeView(strokeViews[i], strokeOp, morphU);
      }
    }

    draw(0);
    return { draw: draw, entry: entry, v1Item: v1Item, models: models };
  }

  // ---------- v1 比較ミニ描画（p = 0 の再現・viewBox 0 0 100 100） ----------

  function renderV1Mini(svg, v1Item) {
    if (!svg || !v1Item) return;
    svg.setAttribute('viewBox', '0 0 100 100');
    while (svg.firstChild) svg.removeChild(svg.firstChild);

    const fills = Array.isArray(v1Item.fills) ? v1Item.fills : [];
    fills.forEach(function (f) {
      if (!f || typeof f.d !== 'string') return;
      svgNode('path', {
        d: f.d,
        fill: V1_FILL_COLORS[f.role] || V1_FILL_COLORS.main,
        stroke: 'none',
        opacity: String(f.opacity !== undefined ? f.opacity : 0.16)
      }, root);
    });

    const aux = Array.isArray(v1Item.auxStrokes) ? v1Item.auxStrokes : [];
    aux.forEach(function (a) {
      if (!a || !Array.isArray(a.points) || !a.points.length) return;
      svgNode('path', {
        d: pointsToPath(a.points),
        fill: 'none',
        stroke: V1_STROKE_COLORS[a.role] || V1_STROKE_COLORS.main,
        'stroke-width': String(a.width !== undefined ? a.width : 2.2),
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
        opacity: String(a.opacity !== undefined ? a.opacity : 0.92)
      }, root);
    });

    const strokes = Array.isArray(v1Item.strokes) ? v1Item.strokes : [];
    strokes.forEach(function (s) {
      const s0 = s.s0 || (Array.isArray(s.stages) && s.stages[0]);
      if (!Array.isArray(s0) || !s0.length) return;
      svgNode('path', {
        d: pointsToPath(s0),
        fill: 'none',
        stroke: V1_STROKE_COLORS[s.role] || V1_STROKE_COLORS.main,
        'stroke-width': String(s.w0 !== undefined ? s.w0 : 2.9),
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round'
      }, root);
    });
  }
  // ---------- v2 エントリ索引（代表9字のみ本番移行・未移行字は v1 へ自動フォールバック） ----------

  const v2EntryIndex = Object.create(null);

  function ensureV2Index() {
    const items = Array.isArray(window.APP17_V2_ITEMS) ? window.APP17_V2_ITEMS : [];
    for (let i = 0; i < items.length; i++) {
      const e = items[i];
      if (e && typeof e.char === 'string' && !v2EntryIndex[e.char]) v2EntryIndex[e.char] = e;
    }
  }

  function getV2Entry(char) {
    ensureV2Index();
    return (typeof char === 'string' && v2EntryIndex[char]) ? v2EntryIndex[char] : null;
  }

  function hasV2Entry(char) {
    return Boolean(getV2Entry(char));
  }

  // 歴史ジャンプ定義（entry.historyJump 優先、無ければ APP17_V2_HISTORY_JUMPS の正本マップ）
  function getHistoryJump(char) {
    if (typeof char !== 'string' || !char) return null;
    const entry = getV2Entry(char);
    if (entry && entry.historyJump) return entry.historyJump;
    const map = window.APP17_V2_HISTORY_JUMPS;
    if (map && Object.prototype.hasOwnProperty.call(map, char) && map[char]) return map[char];
    return null;
  }

  function getAncientNote(key) {
    const g = getAncientGlyph(key);
    if (!g || typeof g.note !== 'string' || !g.note.trim()) return null;
    let label = g.scriptLabel || '古文字';
    if (g.originalForm) label += '（' + g.originalForm + '）';
    return { title: '古文字メモ（' + label + '）', note: g.note.trim() };
  }

  // ---------- 往復タイムライン補間（純粋関数・stageCount を引数で受ける） ----------

  function sampleCycle(tRaw, stageCount) {
    const cyc = cycleForStageCount(stageCount || 3);
    const total = cyc.total;
    let tMs = tRaw % total;
    if (tMs < 0) tMs += total;
    const segs = cyc.segments;
    for (let i = 0; i < segs.length; i++) {
      const s = segs[i];
      if (tMs >= s.t0 && tMs <= s.t1) {
        if (s.from === s.to) return s.from;
        const u = (tMs - s.t0) / Math.max(1e-6, s.t1 - s.t0);
        return clamp01(lerp(s.from, s.to, easeInkBy(u)));
      }
    }
    return 1;
  }

  // 方向付きサンプル（アニメーション再生補助用）
  function sampleCycleInfo(tRaw, stageCount) {
    const cyc = cycleForStageCount(stageCount || 3);
    const total = cyc.total;
    let tMs = tRaw % total;
    if (tMs < 0) tMs += total;
    const segs = cyc.segments;
    for (let i = 0; i < segs.length; i++) {
      const s = segs[i];
      if (tMs >= s.t0 && tMs <= s.t1) {
        if (s.from === s.to) return { p: s.from, dir: s.dir };
        const u = (tMs - s.t0) / Math.max(1e-6, s.t1 - s.t0);
        return { p: clamp01(lerp(s.from, s.to, easeInkBy(u))), dir: s.dir };
      }
    }
    return { p: 1, dir: -1 };
  }

  // p と希望方向から往復周期内の時刻を逆算する
  // preferredDir: -1 = 往路（漢字→原形）, +1 = 復路（原形→漢字）
  function cycleTimeForP(p, stageCount, preferredDir) {
    const cyc = cycleForStageCount(stageCount || 3);
    const target = clamp01(p);
    const segs = cyc.segments;
    if (target >= 0.999) return 0;
    if (target <= 0.001) {
      for (let i = 0; i < segs.length; i++) {
        if (segs[i].from === 0 && segs[i].to === 0) return segs[i].t0;
      }
      return 0;
    }
    const dir = preferredDir === 1 ? 1 : -1;
    for (let i = 0; i < segs.length; i++) {
      const s = segs[i];
      if (s.dir !== dir) continue;
      if (s.from === s.to) continue;
      const lo = Math.min(s.from, s.to);
      const hi = Math.max(s.from, s.to);
      if (target >= lo - 1e-6 && target <= hi + 1e-6) {
        const ratio = clamp01((target - s.from) / (s.to - s.from));
        const u = invEaseInkBy(ratio);
        return s.t0 + u * (s.t1 - s.t0);
      }
    }
    return 0;
  }

  // 公開 API（本番ハイブリッド統合・検品用）
  window.APP17V2Engine = {
    hasV2Entry: hasV2Entry,
    getV2Entry: getV2Entry,
    getHistoryJump: getHistoryJump,
    getAncientGlyph: getAncientGlyph,
    resolveEraGlyph: resolveEraGlyph,
    resolveGlyphPartSource: resolveGlyphPartSource,
    resolvePartMarkup: resolvePartMarkup,
    eraLabel: eraLabel,
    getAncientNote: getAncientNote,
    hasWholeIllustration: hasWholeIllustration,
    buildIllustrationParts: buildIllustrationParts,
    buildStagePlan: buildStagePlan,
    resolvePhonoPartRole: resolvePhonoPartRole,
    resolvePhonoColorSplit: resolvePhonoColorSplit,
    isValidPhonoColorSplit: isValidPhonoColorSplit,
    stageLabelsOf: stageLabelsOf,
    scriptLabelOf: scriptLabelOf,
    createStageRenderer: createStageRenderer,
    getInkTuneConfig: getInkTuneConfig,
    getDefaultInkTuneConfig: getDefaultInkTuneConfig,
    setInkTuneConfig: setInkTuneConfig,
    resetInkTuneConfig: resetInkTuneConfig,
    clearStageLayers: clearStageLayers,
    cycleForStageCount: cycleForStageCount,
    sampleCycle: sampleCycle,
    sampleCycleInfo: sampleCycleInfo,
    cycleTimeForP: cycleTimeForP,
    renderV1Mini: renderV1Mini,
    illustrationOpacity: illustrationOpacity,
    ancientStrokeOpacity: ancientStrokeOpacity,
    guideOpacity: guideOpacity,
    phonoCardOpacity: phonoCardOpacity,
    buildStrokeModels: buildStrokeModels,
    measureOriginGeo: measureOriginGeo
  };

  // APP17_V2_ENTRIES / APP17_V2._internal（Stage 0 geo 計測関数の公開）
  window.APP17_V2_ENTRIES = Array.isArray(window.APP17_V2_ITEMS) ? window.APP17_V2_ITEMS : [];
  window.APP17_V2 = window.APP17_V2 || {};
  window.APP17_V2._internal = window.APP17_V2._internal || {};
  window.APP17_V2._internal.measureOriginGeo = measureOriginGeo;
})();
