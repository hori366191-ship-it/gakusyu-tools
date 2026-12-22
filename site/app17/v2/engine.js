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

  function eraLabel(era) {
    const g = resolveEraGlyph(era);
    if (!g) return '古文字';
    let label = g.scriptLabel || (era && era.scriptLabel) || (Array.isArray(g.compositeParts) ? '部品古文字' : '古文字');
    if (g.originalForm) label += '（' + g.originalForm + '）';
    return label;
  }

  // パーツのSVGマークアップを解決する（共通部首 → 単体漢字エントリの illustrationSvg）
  function resolvePartMarkup(part) {
    if (typeof part !== 'string' || part.length === 0) return '';
    const lib = window.APP17_V2_RADICALS || {};
    const direct = lib[part];
    if (typeof direct === 'string' && direct.trim().length > 0) return direct;
    const entry = getV2Entry(part);
    if (entry && typeof entry.illustrationSvg === 'string' && entry.illustrationSvg.trim().length > 0) {
      return entry.illustrationSvg;
    }
    return '';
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
    items.push({ kind: 'origin', label: '原形' });
    eras.forEach(function (era, i) {
      if (isPhono) {
        if (i === 0) {
          items.push({ kind: 'radicalAncient', era: era, glyph: resolveEraGlyph(era), label: eraLabel(era) });
        } else {
          items.push({ kind: 'combinedAncient', era: era, glyph: resolveEraGlyph(era), label: eraLabel(era) });
        }
      } else {
        items.push({ kind: 'ancient', era: era, eraIndex: i, glyph: resolveEraGlyph(era), label: eraLabel(era) });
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

  function buildNestedGlyph(parent, glyph, box, color, clipId, preserveAspectRatio, wrapKind) {
    const nested = svgNode('svg', {
      x: round2(box.x), y: round2(box.y),
      width: round2(box.w), height: round2(box.h),
      viewBox: glyph.viewBox || '0 0 300 300',
      preserveAspectRatio: preserveAspectRatio || 'xMidYMid meet',
      overflow: 'hidden'
    }, parent);
    nested.style.color = color;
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
    nested.style.color = color;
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
      buildNestedGlyph(parent, glyph, { x: bx, y: by, w: bw, h: bh }, color, clipId, part.preserveAspectRatio);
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
      const x = Number(b.x);
      const y = Number(b.y);
      const w = Number(b.w);
      const h = Number(b.h);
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
        const sc = (Number.isFinite(it.effScale) && it.effScale > 0) ? it.effScale : 1;
        const maxUserWidth = LINE_ART_MAX_WIDTH / sc;
        const base = lerp(it.origStrokeWidth, Math.min(it.origStrokeWidth, maxUserWidth), wave);
        const boost = Math.max(base * 0.15, 0.6 / sc) * wave;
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

    const inkGroup = svgNode('g', { 'data-layer': 'ink', 'data-entity': 'ink' }, root);
    const redGroup = svgNode('g', { 'data-layer': 'ink', 'data-entity': 'semantic' }, root);
    const blueGroup = svgNode('g', { 'data-layer': 'ink', 'data-entity': 'phonetic' }, root);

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
      return svgNode('g', { 'data-cell': String(i), 'data-kind': item.kind, opacity: '0' }, group);
    }

    plan.items.forEach(function (item, i) {
      if (item.kind === 'origin') {
        const el = makeCell(inkGroup, item, i);
        if (typeof entry.illustrationSvg === 'string' && entry.illustrationSvg.trim()) {
          el.innerHTML = entry.illustrationSvg;
        } else if (Array.isArray(entry.illustrationParts) && entry.illustrationParts.length) {
          buildIllustrationParts(el, entry.illustrationParts);
        }
        const info = { el: el, bdx: 0, bdy: 0, geo: { cx: 100, cy: 100, w: 194, h: 194 } };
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
      for (let i = 0; i < N; i++) {
        const c = cells[i];
        if (!c) continue;
        updateLineArt(c, (i === 0 && k === 0) ? u : null);
        setOpacity(c.el, 0);
        applyCellTransform(c, 0, 0, 1, 1);
      }
      const cF = cells[k];
      const cT = cells[k + 1];
      if (cF && cT) {
        drawInkEntity({
          cells: cells, group: group, filter: filter, N: N, k: k, u: u,
          inkTarget: inkTarget, inkifyK: opts ? opts.inkifyK : -1
        });
        return;
      }
      if (!cF && !cT) {
        group.removeAttribute('filter');
        return;
      }
      // 片側のみ: ink ↔ 赤・青 のクロスフェード
      const crossFilter = Boolean(opts && opts.crossfadeFilterK === k);
      if (crossFilter) {
        group.setAttribute('filter', 'url(#' + filter.id + ')');
        const inkMix = (opts && opts.inkifyK === k) ? clamp01(u / 0.28) : 0;
        updateInkFilter(filter, u, inkTarget, inkMix, k === 0 ? GOO_STAGE0 : GOO);
      } else {
        group.removeAttribute('filter');
      }
      if (cF) {
        const op = (u <= 0.015) ? 1 : (k === 0 ? fromFirstLayerOpacity(u) : fromLayerOpacity(u));
        setOpacity(cF.el, op);
      } else {
        const op = (u >= 0.985) ? 1 : (k === 0 ? toFirstLayerOpacity(u) : toLayerOpacity(u));
        setOpacity(cT.el, op);
      }
    }

    function draw(pRaw) {
      const p = clamp01(pRaw);
      setOpacity(guideLayer, guideOpacity(p));
      const seg = locateStageSegment(p, plan.stops);
      const k = seg.k;
      const u = seg.u;
      drawEntity(inkCells, inkGroup, inkFilter, INK_TARGETS.ink, k, u, { inkifyK: 0, crossfadeFilterK: 0 });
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
        const cellEl = svgNode('g', { 'data-cell': String(i), 'data-kind': item.kind, opacity: '0' }, group);
        const info = { el: cellEl, bdx: 0, bdy: 0, geo: { cx: 100, cy: 100, w: 168, h: 168 } };
        if (item.kind === 'origin') {
          if (typeof entry.illustrationSvg === 'string' && entry.illustrationSvg.trim()) {
            cellEl.innerHTML = entry.illustrationSvg;
          } else if (Array.isArray(entry.illustrationParts) && entry.illustrationParts.length) {
            buildIllustrationParts(cellEl, entry.illustrationParts);
          }
          info.geo = { cx: 100, cy: 100, w: 194, h: 194 };
          info.lineArt = prepareLineArt(cellEl);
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
        return clamp01(lerp(s.from, s.to, easeInOutSine(u)));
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
        return { p: clamp01(lerp(s.from, s.to, easeInOutSine(u))), dir: s.dir };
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
        const u = invEaseInOutSine(ratio);
        return s.t0 + u * (s.t1 - s.t0);
      }
    }
    return 0;
  }

  // 公開 API（本番ハイブリッド統合・検品用）
  window.APP17V2Engine = {
    hasV2Entry: hasV2Entry,
    getV2Entry: getV2Entry,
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
    buildStrokeModels: buildStrokeModels
  };
})();
