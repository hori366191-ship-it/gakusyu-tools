/* 漢字の成り立ち v2 — 共通ステージ描画・タイムライン補間・モーダル再生エンジン */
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

  // 強メタボール墨汁ゲージ（実機目視で追い込み済み）
  const GOO = {
    disp: 18,
    blur: 4.6,
    gain: 26,
    bias: -10.5
  };

  // Stage 0 → 1（線画化したイラスト → 古文字）は線を溶かしすぎないよう少し繊細に
  const GOO_STAGE0 = {
    disp: 11,
    blur: 2.0,
    gain: 30,
    bias: -12.2
  };

  // 線画化時の線幅上限（原形イラストの太い下塗りストロークを墨線の太さへ均す）
  const LINE_ART_MAX_WIDTH = 3.2;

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
  // 往路・復路とも全区間で同一速度・同一イージング（easeInOutSine）
  const END_HOLD_MS = 1000; // 両端（漢字 1.0 と原形 0.0）のホールド
  const MID_HOLD_MS = 900;  // 中間駅ホールド（往路・復路とも）
  const TRANS_MS = 1200;    // 全遷移区間共通

  function easeInOutSine(t) {
    const x = clamp01(t);
    return 0.5 - 0.5 * Math.cos(Math.PI * x);
  }

  function invEaseInOutSine(y) {
    return Math.acos(1 - 2 * clamp01(y)) / Math.PI;
  }

  const cycleCache = Object.create(null);

  function cycleForStageCount(n) {
    const N = Math.max(3, n | 0);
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
    push(END_HOLD_MS, anchors[0], anchors[0], -1);
    for (let k = 0; k < N - 1; k++) {
      push(TRANS_MS, anchors[k], anchors[k + 1], -1);
      if (k === N - 2) push(END_HOLD_MS, anchors[k + 1], anchors[k + 1], 1);
      else push(MID_HOLD_MS, anchors[k + 1], anchors[k + 1], -1);
    }

    // 復路（原形 0.0 → 現代漢字 1.0）: dir = +1
    for (let k = N - 1; k >= 1; k--) {
      push(TRANS_MS, anchors[k], anchors[k - 1], 1);
      if (k - 1 > 0) push(MID_HOLD_MS, anchors[k - 1], anchors[k - 1], 1);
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
    return (g && typeof g === 'object' && typeof g.markup === 'string' && g.markup.trim()) ? g : null;
  }

  function resolveEraGlyph(era) {
    if (!era) return null;
    if (typeof era.radicalRef === 'string') {
      const rg = getAncientGlyph(era.radicalRef);
      if (rg) return rg;
    }
    return (typeof era.markup === 'string' && era.markup.trim()) ? era : null;
  }

  function eraLabel(era) {
    const g = resolveEraGlyph(era);
    if (!g) return '古文字';
    let label = g.scriptLabel || (era && era.scriptLabel) || '古文字';
    if (g.originalForm) label += '（' + g.originalForm + '）';
    return label;
  }

  // 可変ステージ配列（原形 → 時代1 → 時代2 … → 漢字）を構築する
  function buildStagePlan(entry) {
    const isPhono = entry.mode === 'phono' && entry.phonoConfig && typeof entry.phonoConfig === 'object';
    const phono = isPhono ? entry.phonoConfig : null;
    const g = getAncientGlyph(entry.char);
    let eras = [];
    if (g && Array.isArray(g.eras) && g.eras.length) {
      eras = g.eras.slice();
    } else if (g) {
      eras = [g];
    }
    const items = [{ kind: 'origin', label: '原形' }];
    eras.forEach(function (era, i) {
      if (isPhono) {
        if (i === 0) {
          items.push({ kind: 'radicalAncient', era: era, glyph: resolveEraGlyph(era), label: eraLabel(era) });
        } else {
          items.push({ kind: 'combinedAncient', era: era, glyph: resolveEraGlyph(era), label: eraLabel(era) });
        }
      } else {
        items.push({ kind: 'ancient', era: era, glyph: resolveEraGlyph(era), label: eraLabel(era) });
      }
    });
    items.push({ kind: 'kanji', label: '漢字' });
    const N = items.length;
    const stops = items.map(function (_, i) { return i / (N - 1); });
    return { items: items, stops: stops, N: N, isPhono: isPhono, phono: phono, hasGlyph: Boolean(g) };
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

  function updateInkFilter(f, u, inkTarget, inkMix, goo) {
    const g = goo || GOO;
    const wave = Math.sin(Math.PI * clamp01(u));
    f.turb.setAttribute('baseFrequency', round3(0.018 + 0.016 * u) + ' ' + round3(0.026 - 0.010 * u));
    f.disp.setAttribute('scale', String(round3(g.disp * wave)));
    f.blur.setAttribute('stdDeviation', String(round3(g.blur * wave)));
    const gGain = 1 + (g.gain - 1) * wave;
    const gBias = g.bias * wave;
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
    if (u <= 0.82) return 1 - (u - 0.48) / 0.34;
    return 0;
  }

  function toLayerOpacity(u) {
    if (u <= 0.18) return 0;
    if (u <= 0.52) return (u - 0.18) / 0.34;
    return 1;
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
    const dx = (toGeo.cx - fromGeo.cx) * 0.42 * phase;
    const dy = (toGeo.cy - fromGeo.cy) * 0.42 * phase;
    let sx = 1 + (toGeo.w / Math.max(1, fromGeo.w) - 1) * 0.38 * phase;
    let sy = 1 + (toGeo.h / Math.max(1, fromGeo.h) - 1) * 0.38 * phase;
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

  function buildNestedGlyph(parent, glyph, box, color, clipId) {
    const nested = svgNode('svg', {
      x: round2(box.x), y: round2(box.y),
      width: round2(box.w), height: round2(box.h),
      viewBox: glyph.viewBox || '0 0 300 300',
      preserveAspectRatio: 'xMidYMid meet',
      overflow: 'hidden'
    }, parent);
    nested.style.color = color;
    const inner = clipId
      ? '<g clip-path="url(#' + clipId + ')">' + glyph.markup + '</g>'
      : glyph.markup;
    nested.innerHTML = inner;
    return nested;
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
    function walk(el, ctx) {
      const st = parseInlineStyle(el.getAttribute ? el.getAttribute('style') : '');
      function pick(name, fallback) {
        if (Object.prototype.hasOwnProperty.call(st, name)) return st[name];
        const a = el.getAttribute ? el.getAttribute(name) : null;
        if (a !== null && a !== '') return a;
        return fallback;
      }
      const next = {
        fill: pick('fill', ctx.fill),
        fillOpacity: pick('fill-opacity', ctx.fillOpacity),
        stroke: pick('stroke', ctx.stroke),
        strokeWidth: pick('stroke-width', ctx.strokeWidth)
      };
      const tag = String(el.tagName || '').toLowerCase();
      if (LINE_ART_SHAPES[tag]) {
        const hasFill = !isNone(next.fill);
        const hasStroke = !isNone(next.stroke);
        if (hasFill || hasStroke) {
          const fo = parseFloat(next.fillOpacity);
          const sw = parseFloat(next.strokeWidth);
          items.push({
            el: el,
            hasFill: hasFill,
            hasStroke: hasStroke,
            origFillOpacity: Number.isFinite(fo) ? fo : 1,
            origStrokeWidth: (hasStroke && Number.isFinite(sw) && sw > 0) ? sw : 1.6,
            origFillStyle: el.style ? el.style.fillOpacity : '',
            origStrokeStyle: el.style ? el.style.strokeWidth : '',
            dirty: false
          });
        }
      }
      const kids = el.children || [];
      for (let i = 0; i < kids.length; i++) walk(kids[i], next);
    }
    walk(root, { fill: 'rgb(0,0,0)', fillOpacity: '1', stroke: 'none', strokeWidth: '1' });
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
    // u 0.02 → 0.26 でカラー塗りを抜き、線画へ
    const fade = smooth01((activeU - 0.02) / 0.24);
    const wave = Math.sin(Math.PI * clamp01(activeU));
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      if (it.hasFill) {
        it.el.style.fillOpacity = String(round3(clamp01(it.origFillOpacity * (1 - fade))));
        it.dirty = true;
      }
      if (it.hasStroke) {
        const base = lerp(it.origStrokeWidth, Math.min(it.origStrokeWidth, LINE_ART_MAX_WIDTH), wave);
        const boost = Math.max(base * 0.15, 0.6) * wave;
        it.el.style.strokeWidth = String(round3(base + boost));
        it.dirty = true;
      }
    }
  }

  function drawInkEntity(cfg) {
    const cells = cfg.cells;
    const k = cfg.k;
    const u = cfg.u;
    const N = cfg.N;
    for (let i = 0; i < N; i++) {
      const c = cells[i];
      if (!c) continue;
      updateLineArt(c, (i === 0 && k === 0) ? u : null);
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

    if (k === 0) {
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
    const inkMix = (cfg.inkifyK === k) ? clamp01(u / 0.28) : 0;
    updateInkFilter(cfg.filter, u, cfg.inkTarget, inkMix, k === 0 ? GOO_STAGE0 : GOO);
  }

  function buildInkRenderer(svg, entry, v1Item, models, plan) {
    const uid = 'v2-' + (++stageUid);
    svg.setAttribute('viewBox', '0 0 200 200');
    while (svg.firstChild) svg.removeChild(svg.firstChild);

    const defs = svgNode('defs', null, svg);
    const guideLayer = buildGuideLayer(svg);
    const N = plan.N;

    if (!plan.isPhono) {
      const filter = createInkFilter(defs, 'ink-goo-' + uid);
      const group = svgNode('g', { 'data-layer': 'ink', 'data-entity': 'ink' }, svg);
      const cells = new Array(N).fill(null);
      plan.items.forEach(function (item, i) {
        const cellEl = svgNode('g', { 'data-cell': String(i), 'data-kind': item.kind, opacity: '0' }, group);
        const info = { el: cellEl, bdx: 0, bdy: 0, geo: { cx: 100, cy: 100, w: 168, h: 168 } };
        if (item.kind === 'origin') {
          if (typeof entry.illustrationSvg === 'string' && entry.illustrationSvg.trim()) {
            cellEl.innerHTML = entry.illustrationSvg;
          }
          info.geo = { cx: 100, cy: 100, w: 194, h: 194 };
          info.lineArt = prepareLineArt(cellEl);
        } else if (item.kind === 'ancient') {
          if (item.glyph) {
            buildNestedGlyph(cellEl, item.glyph, { x: 16, y: 16, w: 168, h: 168 }, ANCIENT_INK_COLOR, null);
          }
          info.geo = { cx: 100, cy: 100, w: 168, h: 168 };
        } else if (item.kind === 'kanji') {
          buildModernCell(cellEl, models, null, ANCIENT_INK_COLOR);
          info.geo = modelsGeo(models, null);
        }
        cells[i] = info;
      });

      function draw(pRaw) {
        const p = clamp01(pRaw);
        setOpacity(guideLayer, guideOpacity(p));
        const seg = locateStageSegment(p, plan.stops);
        drawInkEntity({
          cells: cells, group: group, filter: filter, N: N,
          k: seg.k, u: seg.u,
          inkTarget: INK_TARGETS.ink, inkifyK: 0
        });
      }
      draw(0);
      return { draw: draw, entry: entry, v1Item: v1Item, models: models, plan: plan };
    }

    // ---- 形声：赤（意味）・青（音のひびき）の2色独立メタボール ----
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

    const redGroup = svgNode('g', { 'data-layer': 'ink', 'data-entity': 'semantic' }, svg);
    const blueGroup = svgNode('g', { 'data-layer': 'ink', 'data-entity': 'phonetic' }, svg);
    const redCells = new Array(N).fill(null);
    const blueCells = new Array(N).fill(null);

    const combinedBox = { x: 16, y: 16, w: 168, h: 168 };
    const leftGeo = { cx: 16 + 168 * splitX * 0.5, cy: 100, w: 168 * splitX, h: 168 };
    const rightGeo = { cx: 16 + 168 * (1 + splitX) * 0.5, cy: 100, w: 168 * (1 - splitX), h: 168 };
    const isSemantic = function (m) { return m.role === 'semantic'; };
    const isPhoneticRole = function (m) { return m.role !== 'semantic'; };

    plan.items.forEach(function (item, i) {
      // --- 赤（意味側） ---
      const rEl = svgNode('g', { 'data-cell': String(i), 'data-kind': item.kind, opacity: '0' }, redGroup);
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
      const bEl = svgNode('g', { 'data-cell': String(i), 'data-kind': item.kind, opacity: '0' }, blueGroup);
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

  function createStageRenderer(svg, entry, v1Item) {
    const models = buildStrokeModels(entry, v1Item);
    const plan = buildStagePlan(entry);
    if (plan.hasGlyph) {
      return buildInkRenderer(svg, entry, v1Item, models, plan);
    }
    return buildLegacyStrokeStage(svg, entry, v1Item);
  }

  function buildLegacyStrokeStage(svg, entry, v1Item) {
    const mode = entry.mode || 'pictograph';
    const isPhono = mode === 'phono' && entry.phonoConfig && typeof entry.phonoConfig === 'object';
    const phono = isPhono ? entry.phonoConfig : null;
    const models = buildStrokeModels(entry, v1Item);

    svg.setAttribute('viewBox', '0 0 200 200');
    while (svg.firstChild) svg.removeChild(svg.firstChild);

    const guideLayer = buildGuideLayer(svg);
    let illoLayer = null;
    let semanticGroup = null;
    let radicalArtLayer = null;
    let phoneticCardLayer = null;
    let phoneticGroup = null;
    let strokeViews = [];

    if (!isPhono) {
      illoLayer = svgNode('g', { 'data-layer': 'illustration', opacity: '1' }, svg);
      if (typeof entry.illustrationSvg === 'string' && entry.illustrationSvg.trim()) {
        illoLayer.innerHTML = entry.illustrationSvg;
      }
      // 形声以外では音札層は空
      svgNode('g', { 'data-layer': 'phono-card' }, svg);
      const strokesLayer = svgNode('g', { 'data-layer': 'strokes', transform: 'scale(2)' }, svg);
      strokeViews = models.map(function (m) { return createStrokeView(strokesLayer, m, mode); });
    } else {
      // 意味側（部首イラスト＋意味ストローク）は同一 <g> で同じ shift を共有する
      semanticGroup = svgNode('g', { 'data-layer': 'illustration', 'data-group': 'semantic' }, svg);
      radicalArtLayer = svgNode('g', { 'data-role': 'radical-art', opacity: '1' }, semanticGroup);
      buildRadicalSvg(radicalArtLayer, phono);

      const semStrokeWrap = svgNode('g', { transform: 'scale(2)', 'data-role': 'semantic-strokes' }, semanticGroup);
      models.forEach(function (m) {
        if (m.role === 'semantic') strokeViews.push(createStrokeView(semStrokeWrap, m, mode));
      });

      phoneticCardLayer = svgNode('g', { 'data-layer': 'phono-card', opacity: '1' }, svg);
      buildPhonoCard(phoneticCardLayer, phono);

      phoneticGroup = svgNode('g', { 'data-layer': 'strokes', 'data-group': 'phonetic' }, svg);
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
      }, svg);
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
      }, svg);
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
      }, svg);
    });
  }

  // ---------- カタログ UI ----------

  const v1ByChar = new Map();
  (Array.isArray(DATA.items) ? DATA.items : []).forEach(function (it) {
    if (it && typeof it.char === 'string') v1ByChar.set(it.char, it);
  });

  function getV1(char) {
    return v1ByChar.get(char) || null;
  }

  function memoOf(entry) {
    const v1 = getV1(entry.char);
    if (v1 && typeof v1.memo === 'string' && v1.memo) return v1.memo;
    if (typeof entry.memo === 'string' && entry.memo) return entry.memo;
    if (v1 && Array.isArray(v1.memoParts)) {
      return v1.memoParts.map(function (m) { return m.text || ''; }).join('');
    }
    return '';
  }

  function tagsOf(entry) {
    const v1 = getV1(entry.char);
    const tags = [];
    if (v1 && v1.grade) tags.push('小' + v1.grade);
    const cat = (v1 && v1.category) || MODE_LABEL[entry.mode] || '';
    if (cat) tags.push(cat);
    return tags;
  }

  function buildChips(entry) {
    if (!Array.isArray(entry.components) || !entry.components.length) return null;
    const row = document.createElement('div');
    row.className = 'v2-chips';
    entry.components.forEach(function (c, i) {
      if (i > 0) {
        const plus = document.createElement('span');
        plus.className = 'v2-chips__plus';
        plus.textContent = '＋';
        row.appendChild(plus);
      }
      const chip = document.createElement('span');
      chip.className = 'v2-chip';
      if (c && c.glyph) {
        const g = document.createElement('b');
        g.className = 'v2-chip__glyph';
        g.textContent = c.glyph;
        chip.appendChild(g);
      }
      if (c && c.label) {
        const l = document.createElement('span');
        l.className = 'v2-chip__label';
        l.textContent = c.label;
        chip.appendChild(l);
      }
      row.appendChild(chip);
    });
    return row;
  }

  function makeFrame(label, kind) {
    const fig = document.createElement('figure');
    fig.className = 'v2-frame';
    fig.setAttribute('data-kind', kind);
    const wrap = document.createElement('div');
    wrap.className = 'v2-frame__stage';
    const svg = svgNode('svg', { class: 'v2-svg', viewBox: '0 0 200 200', 'aria-hidden': 'true' });
    wrap.appendChild(svg);
    const cap = document.createElement('figcaption');
    cap.textContent = label;
    fig.appendChild(wrap);
    fig.appendChild(cap);
    return { fig: fig, svg: svg };
  }

  function buildCard(entry) {
    const card = document.createElement('article');
    card.className = 'v2-card';
    card.setAttribute('data-char', entry.char);
    card.setAttribute('data-mode', entry.mode || 'pictograph');
    card.tabIndex = 0;
    card.setAttribute('role', 'button');

    const head = document.createElement('div');
    head.className = 'v2-card__head';

    const charEl = document.createElement('div');
    charEl.className = 'v2-card__char';
    charEl.textContent = entry.char;
    head.appendChild(charEl);

    const meta = document.createElement('div');
    meta.className = 'v2-card__meta';
    tagsOf(entry).forEach(function (t) {
      const tag = document.createElement('span');
      tag.className = 'v2-tag';
      tag.textContent = t;
      meta.appendChild(tag);
    });
    head.appendChild(meta);

    const memo = document.createElement('p');
    memo.className = 'v2-card__memo';
    memo.textContent = memoOf(entry);
    head.appendChild(memo);
    card.appendChild(head);

    const frames = document.createElement('div');
    frames.className = 'v2-frames';
    const v1Item = getV1(entry.char);

    // v1 比較コマ（比較トグルON時のみ表示・常に先頭）
    const v1frame = makeFrame('現行 v1', 'v1');
    v1frame.fig.classList.add('v2-frame--v1');
    if (v1Item) renderV1Mini(v1frame.svg, v1Item);
    frames.appendChild(v1frame.fig);

    const plan = buildStagePlan(entry);
    const frameDefs = buildFrameDefs(plan);
    frameDefs.forEach(function (def) {
      const f = makeFrame(def.label, def.kind);
      const renderer = createStageRenderer(f.svg, entry, v1Item);
      renderer.draw(def.p);
      frames.appendChild(f.fig);
    });
    card.appendChild(frames);

    const chips = buildChips(entry);
    if (chips) card.appendChild(chips);

    card.addEventListener('click', function () {
      openModal(entry.char, { p: 1, dir: -1, playing: !REDUCED_MOTION });
    });
    card.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter' || (ev.key === ' ' && !ev.target.closest('button'))) {
        ev.preventDefault();
        ev.stopPropagation();
        openModal(entry.char, { p: 1, dir: -1, playing: !REDUCED_MOTION });
      }
    });

    return card;
  }

  // ---------- 補足ダイアログ ----------

  function collectNoteKeys(entry) {
    const keys = [];
    function add(k) {
      if (typeof k === 'string' && k && keys.indexOf(k) < 0) keys.push(k);
    }
    add(entry.noteKey);
    add(entry.char);
    if (entry.phonoConfig) {
      add(entry.phonoConfig.phoneticChar);
      add(entry.phonoConfig.radicalKey);
    }
    if (Array.isArray(entry.components)) {
      entry.components.forEach(function (c) { if (c) add(c.glyph); });
    }
    return keys;
  }

  function appendNoteObject(container, note) {
    const article = document.createElement('article');
    article.className = 'v2-note';
    if (note.title) {
      const h = document.createElement('h3');
      h.className = 'v2-note__title';
      h.textContent = note.title;
      article.appendChild(h);
    }
    const sections = Array.isArray(note.sections) ? note.sections : [];
    sections.forEach(function (sec) {
      if (!sec) return;
      const s = document.createElement('section');
      s.className = 'v2-note__section';
      if (sec.heading) {
        const h = document.createElement('h4');
        h.textContent = sec.heading;
        s.appendChild(h);
      }
      if (sec.body) {
        const p = document.createElement('p');
        p.textContent = sec.body;
        s.appendChild(p);
      }
      if (Array.isArray(sec.items) && sec.items.length) {
        const ul = document.createElement('ul');
        sec.items.forEach(function (txt) {
          const li = document.createElement('li');
          li.textContent = txt;
          ul.appendChild(li);
        });
        s.appendChild(ul);
      }
      article.appendChild(s);
    });
    container.appendChild(article);
  }

  function buildNoteContent(entry) {
    noteBody.innerHTML = '';
    const notes = DATA.originNotes || {};
    const keys = collectNoteKeys(entry);
    let count = 0;
    keys.forEach(function (k) {
      if (Object.prototype.hasOwnProperty.call(notes, k)) {
        const n = notes[k];
        if (n && typeof n === 'object' && Array.isArray(n.sections) && n.sections.length) {
          appendNoteObject(noteBody, n);
          count++;
        }
      }
    });

    if (count === 0) {
      const origins = DATA.componentOrigins || {};
      let added = 0;
      const article = document.createElement('article');
      article.className = 'v2-note';
      const h = document.createElement('h3');
      h.className = 'v2-note__title';
      h.textContent = entry.char + ' の成り立ち';
      article.appendChild(h);
      keys.forEach(function (k) {
        if (Object.prototype.hasOwnProperty.call(origins, k)) {
          const row = document.createElement('p');
          row.className = 'v2-note__origin';
          const b = document.createElement('b');
          b.textContent = k + '：';
          row.appendChild(b);
          row.appendChild(document.createTextNode(origins[k]));
          article.appendChild(row);
          added++;
        }
      });
      const memo = memoOf(entry);
      if (memo) {
        const p = document.createElement('p');
        p.className = 'v2-note__memo';
        p.textContent = memo;
        article.appendChild(p);
        added++;
      }
      if (added > 0) noteBody.appendChild(article);
    }

    // 古文字一次資料の注記（例：姉＝本字「姊」）
    const ancientKeys = [entry.char];
    if (entry.phonoConfig && entry.phonoConfig.radicalKey) ancientKeys.push(entry.phonoConfig.radicalKey);
    const existingText = noteBody.textContent || '';
    ancientKeys.forEach(function (k) {
      const g = getAncientGlyph(k);
      if (!g || typeof g.note !== 'string' || !g.note.trim()) return;
      if (existingText.indexOf(g.note.trim()) >= 0) return;
      const article = document.createElement('article');
      article.className = 'v2-note v2-note--ancient';
      const h = document.createElement('h3');
      h.className = 'v2-note__title';
      let label = g.scriptLabel || '古文字';
      if (g.originalForm) label += '（' + g.originalForm + '）';
      h.textContent = '古文字メモ（' + label + '）';
      article.appendChild(h);
      const p = document.createElement('p');
      p.className = 'v2-note__memo';
      p.textContent = g.note;
      article.appendChild(p);
      noteBody.appendChild(article);
    });
  }

  // ---------- モーダル・再生制御 ----------

  const state = {
    filter: 'all',
    hide: false,
    compare: false,
    items: [],
    currentEntry: null,
    navList: [],
    openIndex: -1,
    renderer: null,
    p: 1,
    dir: -1,
    cycleT: 0,
    stageCount: 3,
    speed: 1,
    playing: false,
    lastTs: 0,
    rafId: 0,
    noteWasPlaying: false
  };

  let catalogEl, modalEl, modalSvg, modalChar, modalMeta, modalMemo;
  let sliderEl, ticksEl, tickBtns, btnPlay, btnPrev, btnNext, btnSpeed, btnNote;
  let noteModal, noteBody, noteClose, noteBackdrop;
  let toggleHide, toggleCompare, emptyEl;

  function visibleItems() {
    if (state.filter === 'all') return state.items;
    return state.items.filter(function (e) { return e.mode === state.filter; });
  }

  function applyFilter() {
    const sections = catalogEl.querySelectorAll('.v2-section');
    let visibleCount = 0;
    sections.forEach(function (sec) {
      const show = state.filter === 'all' || sec.getAttribute('data-mode') === state.filter;
      sec.hidden = !show;
      if (show) visibleCount++;
    });
    if (emptyEl) {
      emptyEl.hidden = visibleCount > 0;
      emptyEl.textContent = state.items.length === 0 ? 'まだデータが登録されていません' : '該当する字がありません';
    }
    if (state.currentEntry) {
      const vis = visibleItems();
      const has = vis.indexOf(state.currentEntry) >= 0;
      state.navList = has ? vis : state.items;
      const idx = state.navList.indexOf(state.currentEntry);
      if (idx >= 0) state.openIndex = idx;
    }
  }

  function updateToggleButtons() {
    if (toggleHide) {
      toggleHide.classList.toggle('is-active', state.hide);
      toggleHide.setAttribute('aria-pressed', state.hide ? 'true' : 'false');
    }
    if (toggleCompare) {
      toggleCompare.classList.toggle('is-active', state.compare);
      toggleCompare.setAttribute('aria-pressed', state.compare ? 'true' : 'false');
    }
    if (catalogEl) {
      catalogEl.classList.toggle('is-hide', state.hide);
      catalogEl.classList.toggle('is-compare', state.compare);
    }
  }

  function updateFilterButtons() {
    document.querySelectorAll('.v2-filter__btn').forEach(function (btn) {
      const active = btn.getAttribute('data-filter') === state.filter;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  function sampleCycle(tRaw) {
    const cyc = cycleForStageCount(state.stageCount || 3);
    const total = cyc.total;
    let tMs = tRaw % total;
    if (tMs < 0) tMs += total;
    const segs = cyc.segments;
    for (let i = 0; i < segs.length; i++) {
      const s = segs[i];
      if (tMs >= s.t0 && tMs <= s.t1) {
        if (s.from === s.to) return { p: s.from, dir: s.dir };
        const u = (tMs - s.t0) / Math.max(1e-6, s.t1 - s.t0);
        return { p: clamp01(lerp(s.from, s.to, easeInOutSine(u))), dir: s.dir };
      }
    }
    return { p: 1, dir: -1 };
  }

  // p と希望方向から往復周期内の時刻を逆算する
  // preferredDir: -1 = 往路（漢字→原形）, +1 = 復路（原形→漢字）
  function cycleTimeForP(p, stageCount, preferredDir) {
    const cyc = cycleForStageCount(stageCount || state.stageCount || 3);
    const target = clamp01(p);
    const segs = cyc.segments;
    if (target >= 0.999) return 0; // 漢字ホールド開始（dir = -1）
    if (target <= 0.001) {
      for (let i = 0; i < segs.length; i++) {
        if (segs[i].from === 0 && segs[i].to === 0) return segs[i].t0; // 原形ホールド開始（dir = +1）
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
        const u = invEaseInOutSine(ratio);
        return s.t0 + u * (s.t1 - s.t0);
      }
    }
    return 0;
  }

  function buildFrameDefs(plan) {
    const N = plan.N;
    const stops = plan.stops;
    if (N >= 4) {
      return [
        { label: '原形', kind: 'p0', p: 0 },
        { label: plan.items[1].label, kind: 'p033', p: stops[1] },
        { label: plan.items[2].label, kind: 'p067', p: stops[2] },
        { label: '変身', kind: 'p083', p: 0.83 },
        { label: '漢字', kind: 'p1', p: 1 }
      ];
    }
    const midLabel = (plan.items[1] && plan.items[1].label) || '古文字';
    return [
      { label: '原形', kind: 'p0', p: 0 },
      { label: '変身', kind: 'p025', p: 0.25 },
      { label: midLabel, kind: 'p05', p: 0.5 },
      { label: '変身', kind: 'p075', p: 0.75 },
      { label: '漢字', kind: 'p1', p: 1 }
    ];
  }

  function rebuildTicks(plan) {
    if (!ticksEl) return;
    ticksEl.innerHTML = '';
    tickBtns = [];
    plan.items.forEach(function (item, i) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'v2-tick';
      btn.setAttribute('data-snap', String(round3(plan.stops[i])));
      btn.textContent = item.label;
      ticksEl.appendChild(btn);
      tickBtns.push(btn);
    });
  }

  function updatePlayButton() {
    if (!btnPlay) return;
    btnPlay.textContent = state.playing ? '一時停止' : '再生';
    btnPlay.setAttribute('aria-pressed', state.playing ? 'true' : 'false');
  }

  function updateSpeedButton() {
    if (!btnSpeed) return;
    btnSpeed.textContent = state.speed === 1 ? '速度 標準' : '速度 0.5x';
  }

  function drawCurrent() {
    if (state.renderer) state.renderer.draw(state.p);
    if (sliderEl) {
      sliderEl.value = String(state.p);
      sliderEl.style.setProperty('--v2-progress', (state.p * 100).toFixed(1) + '%');
    }
    if (tickBtns) {
      let bestIdx = 0;
      let bestDiff = Infinity;
      tickBtns.forEach(function (btn, i) {
        const snap = parseFloat(btn.getAttribute('data-snap'));
        const diff = Math.abs(snap - state.p);
        if (diff < bestDiff) { bestDiff = diff; bestIdx = i; }
      });
      tickBtns.forEach(function (btn, i) {
        btn.classList.toggle('is-active', i === bestIdx && bestDiff < 0.02);
      });
    }
  }

  function tick(ts) {
    if (!state.playing) return;
    if (!state.lastTs) state.lastTs = ts;
    const dt = Math.min(120, ts - state.lastTs);
    state.lastTs = ts;
    const cycTotal = cycleForStageCount(state.stageCount || 3).total;
    state.cycleT = (state.cycleT + dt * state.speed) % cycTotal;
    if (state.cycleT < 0) state.cycleT += cycTotal;
    const sampled = sampleCycle(state.cycleT);
    state.p = sampled.p;
    state.dir = sampled.dir;
    drawCurrent();
    state.rafId = window.requestAnimationFrame(tick);
  }

  function pausePlayback() {
    state.playing = false;
    if (state.rafId) {
      window.cancelAnimationFrame(state.rafId);
      state.rafId = 0;
    }
    updatePlayButton();
  }

  function startPlayback() {
    if (state.playing || modalEl.hidden) return;
    state.playing = true;
    state.lastTs = 0;
    if (state.p >= 0.999) state.dir = -1;
    state.cycleT = cycleTimeForP(state.p, state.stageCount || 3, state.dir);
    state.rafId = window.requestAnimationFrame(tick);
    updatePlayButton();
  }

  function setP(p, opts) {
    state.p = clamp01(p);
    if (state.p >= 0.999) state.dir = -1;
    else if (state.p <= 0.001) state.dir = 1;
    state.cycleT = cycleTimeForP(state.p, state.stageCount || 3, state.dir);
    if (opts && opts.restartClock) state.lastTs = 0;
    drawCurrent();
  }

  function setModalItem(index, opts) {
    if (!state.navList.length) return;
    const n = state.navList.length;
    const i = ((index % n) + n) % n;
    state.openIndex = i;
    const entry = state.navList[i];
    state.currentEntry = entry;
    const v1 = getV1(entry.char);

    modalEl.setAttribute('data-char', entry.char);
    modalEl.setAttribute('data-mode', entry.mode || 'pictograph');
    modalEl.setAttribute('data-grade', v1 && v1.grade ? String(v1.grade) : '');
    modalChar.textContent = entry.char;

    modalMeta.innerHTML = '';
    tagsOf(entry).forEach(function (t) {
      const tag = document.createElement('span');
      tag.className = 'v2-tag';
      tag.textContent = t;
      modalMeta.appendChild(tag);
    });
    const modalPlan = buildStagePlan(entry);
    state.stageCount = modalPlan.N;
    stageLabelsOf(entry).forEach(function (lb) {
      const scriptTag = document.createElement('span');
      scriptTag.className = 'v2-tag v2-tag--script';
      scriptTag.textContent = lb;
      modalMeta.appendChild(scriptTag);
    });
    rebuildTicks(modalPlan);

    modalMemo.textContent = memoOf(entry);
    const noteHas = collectNoteKeys(entry).some(function (k) {
      const notes = DATA.originNotes || {};
      const n2 = notes[k];
      return n2 && typeof n2 === 'object' && Array.isArray(n2.sections) && n2.sections.length;
    }) || Boolean(memoOf(entry));
    btnNote.hidden = !noteHas;

    state.renderer = createStageRenderer(modalSvg, entry, v1);
    const p = opts && Number.isFinite(opts.p) ? clamp01(opts.p) : state.p;
    const dir = opts && (opts.dir === 1 || opts.dir === -1) ? opts.dir : state.dir;
    state.p = p;
    state.dir = dir === 1 ? 1 : -1;
    if (p >= 0.999) state.dir = -1;
    else if (p <= 0.001) state.dir = 1;
    state.cycleT = cycleTimeForP(p, state.stageCount || 3, state.dir);
    state.lastTs = 0;
    drawCurrent();
  }

  function openModal(char, opts) {
    const target = state.items.find(function (e) { return e.char === char; });
    if (!target) return;

    let list = visibleItems();
    if (list.indexOf(target) < 0) list = state.items;
    state.navList = list;
    const idx = list.indexOf(target);
    if (idx < 0) return;

    modalEl.hidden = false;
    document.body.classList.add('v2-modal-open');
    const optsP = opts && Number.isFinite(opts.p) ? opts.p : 1;
    const optsDir = opts && opts.dir === 1 ? 1 : -1;
    setModalItem(idx, { p: optsP, dir: optsDir });
    if (opts && opts.playing === false) {
      pausePlayback();
    } else {
      startPlayback();
    }
  }

  function closeModal() {
    pausePlayback();
    closeNote();
    state.renderer = null;
    state.currentEntry = null;
    modalEl.hidden = true;
    document.body.classList.remove('v2-modal-open');
  }

  function closeNote() {
    if (noteModal.hidden) return;
    noteModal.hidden = true;
    if (state.noteWasPlaying) {
      state.noteWasPlaying = false;
      startPlayback();
    }
  }

  function openNote() {
    if (state.currentEntry) buildNoteContent(state.currentEntry);
    state.noteWasPlaying = state.playing;
    pausePlayback();
    noteModal.hidden = false;
    noteBody.scrollTop = 0;
    if (noteClose) noteClose.focus({ preventScroll: true });
  }

  function navigateModal(delta) {
    if (!state.currentEntry || !state.navList.length) return;
    const idx = state.navList.indexOf(state.currentEntry);
    if (idx < 0) return;
    const next = (idx + delta + state.navList.length) % state.navList.length;
    // 前後ナビでは漢字スタートにリセット
    setModalItem(next, { p: 1, dir: -1 });
    if (REDUCED_MOTION) {
      pausePlayback();
    } else {
      startPlayback();
    }
  }

  function togglePlayback() {
    if (!state.currentEntry || modalEl.hidden) return;
    if (noteModal && !noteModal.hidden) return;
    if (state.playing) pausePlayback();
    else startPlayback();
  }

  function bindModalEvents() {
    sliderEl.addEventListener('input', function () {
      pausePlayback();
      setP(parseFloat(sliderEl.value));
    });
    if (ticksEl) {
      ticksEl.addEventListener('click', function (ev) {
        const btn = ev.target && ev.target.closest ? ev.target.closest('.v2-tick') : null;
        if (!btn) return;
        pausePlayback();
        const snap = parseFloat(btn.getAttribute('data-snap'));
        if (Number.isFinite(snap)) setP(snap);
      });
    }
    btnPlay.addEventListener('click', function () { togglePlayback(); });
    if (modalSvg) {
      modalSvg.addEventListener('click', function () { togglePlayback(); });
    }
    btnSpeed.addEventListener('click', function () {
      state.speed = state.speed === 1 ? 0.5 : 1;
      updateSpeedButton();
    });
    btnPrev.addEventListener('click', function () { navigateModal(-1); });
    btnNext.addEventListener('click', function () { navigateModal(1); });
    btnNote.addEventListener('click', openNote);

    modalEl.addEventListener('click', function (ev) {
      if (ev.target.closest('[data-close]')) closeModal();
    });
    noteClose.addEventListener('click', closeNote);
    noteBackdrop.addEventListener('click', closeNote);

    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') {
        if (!noteModal.hidden) {
          ev.preventDefault();
          closeNote();
        } else if (!modalEl.hidden) {
          ev.preventDefault();
          closeModal();
        }
      } else if (!modalEl.hidden && noteModal.hidden && ev.key === 'ArrowLeft') {
        if (document.activeElement === sliderEl) return;
        navigateModal(-1);
      } else if (!modalEl.hidden && noteModal.hidden && ev.key === 'ArrowRight') {
        if (document.activeElement === sliderEl) return;
        navigateModal(1);
      } else if (!modalEl.hidden && noteModal.hidden && (ev.key === ' ' || ev.key === 'Spacebar')) {
        const tag = document.activeElement ? document.activeElement.tagName : '';
        if (tag === 'BUTTON' || tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        ev.preventDefault();
        togglePlayback();
      }
    });
  }

  function buildCatalog() {
    catalogEl.innerHTML = '';
    emptyEl = document.createElement('div');
    emptyEl.className = 'v2-empty';
    emptyEl.textContent = 'まだデータが登録されていません';
    emptyEl.hidden = state.items.length > 0;

    SECTION_LIST.forEach(function (meta) {
      const items = state.items.filter(function (e) { return e.mode === meta.mode; });
      if (!items.length) return;

      const section = document.createElement('section');
      section.className = 'v2-section';
      section.setAttribute('data-mode', meta.mode);

      const h2 = document.createElement('h2');
      h2.className = 'v2-section__title';
      h2.textContent = meta.title;
      const count = document.createElement('span');
      count.className = 'v2-section__count';
      count.textContent = String(items.length);
      h2.appendChild(count);
      section.appendChild(h2);

      const grid = document.createElement('div');
      grid.className = 'v2-cards';
      items.forEach(function (entry) {
        grid.appendChild(buildCard(entry));
      });
      section.appendChild(grid);
      catalogEl.appendChild(section);
    });

    catalogEl.appendChild(emptyEl);
  }

  function init() {
    catalogEl = document.getElementById('catalog');
    modalEl = document.getElementById('modal');
    modalSvg = document.getElementById('modalSvg');
    modalChar = document.getElementById('modalChar');
    modalMeta = document.getElementById('modalMeta');
    modalMemo = document.getElementById('modalMemo');
    sliderEl = document.getElementById('morphSlider');
    ticksEl = document.querySelector('.v2-ticks');
    tickBtns = Array.prototype.slice.call(document.querySelectorAll('.v2-tick'));
    btnPlay = document.getElementById('btnPlay');
    btnPrev = document.getElementById('btnPrev');
    btnNext = document.getElementById('btnNext');
    btnSpeed = document.getElementById('btnSpeed');
    btnNote = document.getElementById('btnNote');
    noteModal = document.getElementById('noteModal');
    noteBody = document.getElementById('noteBody');
    noteClose = document.getElementById('noteClose');
    noteBackdrop = document.getElementById('noteBackdrop');
    toggleHide = document.getElementById('toggleHide');
    toggleCompare = document.getElementById('toggleCompare');

    state.items = (Array.isArray(window.APP17_V2_ITEMS) ? window.APP17_V2_ITEMS : [])
      .filter(function (e) { return e && typeof e.char === 'string' && e.char; })
      .map(function (e) {
        const mode = (e.mode === 'ideograph' || e.mode === 'phono' || e.mode === 'pictograph')
          ? e.mode
          : 'pictograph';
        return Object.assign({}, e, { mode: mode });
      });

    // URL クエリ初期状態
    let params;
    try {
      params = new URLSearchParams(window.location.search);
    } catch (e) {
      params = new URLSearchParams('');
    }
    const modeParam = params.get('mode');
    if (modeParam === 'pictograph' || modeParam === 'ideograph' || modeParam === 'phono') {
      state.filter = modeParam;
    }
    state.hide = params.get('hide') === '1';
    state.compare = params.get('compare') === '1';

    buildCatalog();
    bindModalEvents();

    document.querySelectorAll('.v2-filter__btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.filter = btn.getAttribute('data-filter') || 'all';
        updateFilterButtons();
        applyFilter();
      });
    });
    updateFilterButtons();

    toggleHide.addEventListener('click', function () {
      state.hide = !state.hide;
      updateToggleButtons();
    });
    toggleCompare.addEventListener('click', function () {
      state.compare = !state.compare;
      updateToggleButtons();
    });
    updateToggleButtons();
    applyFilter();
    updateSpeedButton();
    updatePlayButton();

    const openChar = params.get('open');
    if (openChar) {
      const pRaw = params.get('p');
      const hasP = pRaw !== null && pRaw !== '' && Number.isFinite(parseFloat(pRaw));
      if (hasP) {
        openModal(openChar, {
          p: parseFloat(pRaw),
          dir: -1,
          playing: false
        });
      } else {
        openModal(openChar, {
          p: 1,
          dir: -1,
          playing: !REDUCED_MOTION
        });
      }
    }
  }

  // 公開 API（検品・将来移行用）
  window.APP17V2Engine = {
    createStageRenderer: createStageRenderer,
    renderV1Mini: renderV1Mini,
    illustrationOpacity: illustrationOpacity,
    ancientStrokeOpacity: ancientStrokeOpacity,
    guideOpacity: guideOpacity,
    phonoCardOpacity: phonoCardOpacity,
    buildStrokeModels: buildStrokeModels,
    openModal: openModal,
    closeModal: closeModal,
    state: state
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
