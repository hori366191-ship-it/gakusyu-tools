/* 漢字の成り立ち（app17）— 3段階ストローク補間・往復タイムラインエンジン
 * ブラウザ（window.KanjiMorph）と Node CommonJS（module.exports）の両対応。
 * p = 0.0: 原形イラスト (s0) / p = 0.5: 古代文字 (s1) / p = 1.0: 現代漢字 (s2)
 */
(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.KanjiMorph = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this), function () {
  'use strict';

  // 往復1周期（現代漢字 → 古文字 → 原形 → 古文字 → 現代漢字）の長さ
  const CYCLE_MS = 6800;

  // タイムライン区間（合計 6800ms）
  const SEGMENTS = [
    { start: 0,    end: 700,  from: 1.0, to: 1.0 }, // 現代漢字ホールド
    { start: 700,  end: 1900, from: 1.0, to: 0.5 }, // 現代漢字 → 古代文字
    { start: 1900, end: 2550, from: 0.5, to: 0.5 }, // 古代文字ホールド
    { start: 2550, end: 3750, from: 0.5, to: 0.0 }, // 古代文字 → 原形イラスト
    { start: 3750, end: 4600, from: 0.0, to: 0.0 }, // 原形イラストホールド
    { start: 4600, end: 5500, from: 0.0, to: 0.5 }, // 原形イラスト → 古代文字
    { start: 5500, end: 5950, from: 0.5, to: 0.5 }, // 古代文字ホールド（戻り）
    { start: 5950, end: 6800, from: 0.5, to: 1.0 }  // 古代文字 → 現代漢字
  ];

  function clamp01(v) {
    if (!Number.isFinite(v)) return 0;
    if (v <= 0) return 0;
    if (v >= 1) return 1;
    return v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function easeInOutCubic(t) {
    const x = clamp01(t);
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  }

  function easeOutCubic(t) {
    const x = clamp01(t);
    return 1 - Math.pow(1 - x, 3);
  }

  function round2(v) {
    return Math.round(v * 100) / 100;
  }

  // 可変段階（N>=4）用タイムライン区間キャッシュ
  const MULTI_SEGMENTS = {};

  function getStageCount(itemOrStroke) {
    if (!itemOrStroke) return 3;
    if (Array.isArray(itemOrStroke.stageLabels) && itemOrStroke.stageLabels.length >= 3) {
      return itemOrStroke.stageLabels.length;
    }
    if (Array.isArray(itemOrStroke.strokes) && itemOrStroke.strokes.length > 0) {
      const first = itemOrStroke.strokes[0];
      if (first && Array.isArray(first.stages) && first.stages.length >= 3) {
        return first.stages.length;
      }
    }
    if (Array.isArray(itemOrStroke.stages) && itemOrStroke.stages.length >= 3) {
      return itemOrStroke.stages.length;
    }
    return 3;
  }

  function cycleDuration(stageCount) {
    const n = Number.isFinite(stageCount) ? stageCount : 3;
    if (n <= 3) return CYCLE_MS;
    if (n === 4) return 8600;
    return 8600 + (n - 4) * 1800;
  }

  function buildMultiSegments(n) {
    if (MULTI_SEGMENTS[n]) return MULTI_SEGMENTS[n];
    const duration = cycleDuration(n);
    const holdStart = Math.min(700, duration * 0.08);
    const holdZero = Math.min(800, duration * 0.09);
    const midHoldTotal = duration * 0.18;
    const midCount = 2 * (n - 2);
    const midHold = midCount > 0 ? midHoldTotal / midCount : 0;
    const transitionTotal = duration - holdStart - holdZero - midHoldTotal;
    const trans = transitionTotal / (2 * (n - 1));
    const anchors = [];
    for (let k = 0; k < n; k++) {
      anchors.push(1 - k / (n - 1));
    }
    const segs = [];
    let t = 0;
    function addHold(p, dur) {
      if (dur <= 0) return;
      segs.push({ start: t, end: t + dur, from: p, to: p });
      t += dur;
    }
    function addMove(from, to, dur) {
      if (dur <= 0) return;
      segs.push({ start: t, end: t + dur, from: from, to: to });
      t += dur;
    }
    addHold(anchors[0], holdStart);
    for (let i = 0; i < n - 1; i++) {
      addMove(anchors[i], anchors[i + 1], trans);
      if (i === n - 2) addHold(anchors[n - 1], holdZero);
      else addHold(anchors[i + 1], midHold);
    }
    for (let i = n - 1; i > 0; i--) {
      addMove(anchors[i], anchors[i - 1], trans);
      if (i - 1 > 0) addHold(anchors[i - 1], midHold);
    }
    if (segs.length > 0) segs[segs.length - 1].end = duration;
    MULTI_SEGMENTS[n] = segs;
    return segs;
  }

  // 時刻 tMs から進行度 p ∈ [0, 1] を返す（ベースは t=0 で現代漢字 p=1.0 から開始）
  function timelineProgress(tMs, stageCount) {
    const raw = Number.isFinite(tMs) ? tMs : 0;
    const n = Number.isFinite(stageCount) ? stageCount : 3;
    if (n <= 3) {
      let t = raw % CYCLE_MS;
      if (t < 0) t += CYCLE_MS;
      for (let i = 0; i < SEGMENTS.length; i++) {
        const seg = SEGMENTS[i];
        if (t >= seg.start && t <= seg.end) {
          if (seg.from === seg.to) return seg.from;
          const u = (t - seg.start) / (seg.end - seg.start);
          return clamp01(lerp(seg.from, seg.to, easeInOutCubic(u)));
        }
      }
      return 1.0;
    }
    const duration = cycleDuration(n);
    let t = raw % duration;
    if (t < 0) t += duration;
    const segs = buildMultiSegments(n);
    for (let i = 0; i < segs.length; i++) {
      const seg = segs[i];
      if (t >= seg.start && t <= seg.end) {
        if (seg.from === seg.to) return seg.from;
        const span = seg.end - seg.start;
        const u = span > 0 ? (t - seg.start) / span : 1;
        return clamp01(lerp(seg.from, seg.to, easeInOutCubic(u)));
      }
    }
    return 1.0;
  }

  function getStageWidths(stroke, n) {
    if (Array.isArray(stroke.widths) && stroke.widths.length === n) {
      return stroke.widths;
    }
    const w0 = stroke.w0 !== undefined ? stroke.w0 : 3.2;
    const w1 = stroke.w1 !== undefined ? stroke.w1 : 4.2;
    const w2 = stroke.w2 !== undefined ? stroke.w2 : 5.4;
    if (n <= 3) return [w0, w1, w2];
    const widths = [];
    for (let i = 0; i < n; i++) {
      if (i === 0) widths.push(w0);
      else if (i === 1) widths.push(w1);
      else if (i === n - 1) widths.push(w2);
      else if (i === 2 && typeof stroke.w1b === 'number') widths.push(stroke.w1b);
      else widths.push(lerp(w1, w2, (i - 1) / (n - 2)));
    }
    return widths;
  }

  // 進行度 p に対する主ストロークの補間結果（座標列と線幅）を返す
  function interpolateStroke(stroke, pRaw) {
    const p = clamp01(pRaw);
    const stages = (Array.isArray(stroke.stages) && stroke.stages.length >= 3)
      ? stroke.stages
      : [stroke.s0, stroke.s1, stroke.s2];
    const n = stages.length;
    const widths = getStageWidths(stroke, n);
    const x = p * (n - 1);
    let idx = Math.floor(x);
    if (idx < 0) idx = 0;
    if (idx > n - 2) idx = n - 2;
    const u = Math.min(1, Math.max(0, x - idx));
    const fromPts = stages[idx];
    const toPts = stages[idx + 1];
    const width = lerp(widths[idx], widths[idx + 1], u);

    const len = fromPts.length;
    const points = new Array(len);
    for (let i = 0; i < len; i++) {
      points[i] = [
        lerp(fromPts[i][0], toPts[i][0], u),
        lerp(fromPts[i][1], toPts[i][1], u)
      ];
    }

    return {
      points,
      width: round2(width),
      role: stroke.role
    };
  }

  // 点列を SVG パス文字列（M / L）へ変換する
  // 28点の等弧長座標列のため、折れ角をシャープに保ったまま round 線端で滑らかに描画される
  function pointsToSvgPath(points) {
    if (!points || points.length === 0) return '';
    let d = `M ${round2(points[0][0])} ${round2(points[0][1])}`;
    for (let i = 1; i < points.length; i++) {
      d += ` L ${round2(points[i][0])} ${round2(points[i][1])}`;
    }
    return d;
  }

  function stageScale(stageCount) {
    const n = Number.isFinite(stageCount) && stageCount >= 3 ? stageCount : 3;
    return 2 / (n - 1);
  }

  // 収束補助ストローク（原形側 p: 0.42 → 0.04 でアンカーからじわっと伸びて出現）の進捗を計算
  function auxStrokeReveal(pRaw, delay, stageCount) {
    const scale = stageScale(stageCount);
    const p = clamp01(pRaw);
    const startP = Math.max(0.12 * scale, 0.42 * scale - (delay || 0) * scale);
    if (p >= startP) return 0;
    const t = clamp01((startP - p) / Math.max(0.14 * scale, startP - 0.04 * scale));
    // 中間が伸長途中に見えるよう滑らかな S 字補間にする
    return easeInOutCubic(t);
  }

  // 補助ストローク点列をアンカー側から reveal (0..1) だけ切り出す
  function slicePointsByReveal(points, reveal, anchor) {
    const r = clamp01(reveal);
    if (!points || points.length < 2 || r <= 0.01) return [];
    if (r >= 0.999) return points;

    const totalSegs = points.length - 1;
    const exact = totalSegs * r;
    const fullCount = Math.floor(exact);
    const frac = exact - fullCount;

    if (anchor === 'end') {
      const rev = points.slice().reverse();
      return slicePointsByReveal(rev, r, 'start');
    }

    const out = points.slice(0, fullCount + 1);
    if (fullCount < totalSegs && frac > 0.001) {
      const a = points[fullCount];
      const b = points[fullCount + 1];
      out.push([lerp(a[0], b[0], frac), lerp(a[1], b[1], frac)]);
    }
    return out;
  }

  // 原形淡塗りシルエット（fills）の出現係数を返す（p: 0.42 → 0.06 でふんわり浮かぶ）
  function fillReveal(pRaw, stageCount) {
    const scale = stageScale(stageCount);
    const p = clamp01(pRaw);
    const startP = 0.42 * scale;
    if (p >= startP) return 0;
    return easeInOutCubic(clamp01((startP - p) / (0.36 * scale)));
  }

  // 書道マス目の淡いガイド線（現代漢字付近 p: 0.65 → 1.0 でさりげなく現れる）
  function guideOpacity(pRaw, stageCount) {
    const scale = stageScale(stageCount);
    const p = clamp01(pRaw);
    const span = 0.45 * scale;
    const startP = 1 - span;
    if (p <= startP) return 0;
    return clamp01((p - startP) / span);
  }

  return {
    CYCLE_MS,
    getStageCount,
    cycleDuration,
    timelineProgress,
    interpolateStroke,
    pointsToSvgPath,
    auxStrokeReveal,
    slicePointsByReveal,
    fillReveal,
    guideOpacity,
    clamp01,
    easeInOutCubic
  };
});
