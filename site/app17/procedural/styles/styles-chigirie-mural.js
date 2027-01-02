/* ============================================================================
 * 漢字の成り立ち（app17）次世代プロシージャル描画ラボ
 * 共通造形 DSL（SceneDoc）対応 2 画風 Canvas 2D エンジン
 *
 * - 画風 ⑤：和紙ちぎり絵・コラージュ風（id: 'chigirie'）
 *     染め雲竜和紙・手ちぎり輪郭・白い楮繊維フリンジ・2.2D 紙厚落ち影
 * - 画風 ⑥：古代壁画・鉱物顔料風（id: 'ancient_mural'）
 *     天然岩絵具パレット自動変換・鉱物結晶グレイン・時代クラック・金石煤墨線
 *
 * - 背景は colorCanvas / inkCanvas ともに必ず完全透過 rgba(0,0,0,0) を厳守
 * - renderScene 中の getImageData / putImageData ピクセル走査は一切行わない
 * - ブラウザ（window.App17StyleChigirieEngine / App17StyleMuralEngine /
 *   window.App17StyleEngines）および Node（module.exports）両対応
 * ============================================================================ */
(function (global) {
  'use strict';

  var LOGICAL_SIZE = 200;
  var TILE_SIZE = 256;
  var NOISE_TABLE_SIZE = 256;
  var INK_COLOR_DEEP = '#1c1917';
  var INK_COLOR_MID = '#292524';
  var MURAL_INK_COLOR = '#211c18';

  // 共通ノイズキャッシュと各エンジン固有テクスチャキャッシュ
  var sharedNoiseCache = null;
  var chigirieCache = null;
  var muralCache = null;

  /* --------------------------------------------------------------------------
   * 時間計測・数学・決定論ハッシュ／PRNG・2D 周期ノイズユーティリティ
   * -------------------------------------------------------------------------- */
  function nowMs() {
    if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
      return performance.now();
    }
    return Date.now();
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function smoothstep(t) {
    var x = clamp(t, 0, 1);
    return x * x * (3 - 2 * x);
  }

  // FNV-1a 32bit 決定論ハッシュ
  function hashString(str) {
    var s = String(str == null ? '' : str);
    var h = 2166136261 >>> 0;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  }

  // Mulberry32 決定論擬似乱数生成器（[0, 1)）
  function createRng(seed) {
    var a = (seed >>> 0) || 1;
    return function next() {
      a = (a + 0x6d2b79f5) >>> 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // 256 周期バリューノイズテーブル構築
  function buildNoiseTables(seedVal) {
    var rng = createRng(seedVal || 0x43484947);
    var perm = new Uint8Array(NOISE_TABLE_SIZE * 2);
    var vals = new Float32Array(NOISE_TABLE_SIZE);
    var i;
    for (i = 0; i < NOISE_TABLE_SIZE; i++) {
      perm[i] = i;
      vals[i] = rng();
    }
    for (i = NOISE_TABLE_SIZE - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var tmp = perm[i];
      perm[i] = perm[j];
      perm[j] = tmp;
    }
    for (i = 0; i < NOISE_TABLE_SIZE; i++) {
      perm[i + NOISE_TABLE_SIZE] = perm[i];
    }
    return { perm: perm, vals: vals };
  }

  function getSharedNoise() {
    if (!sharedNoiseCache) {
      sharedNoiseCache = buildNoiseTables(0x43484947);
    }
    return sharedNoiseCache;
  }

  // 2D バリューノイズ（[0, 1]）
  function valueNoise2D(x, y, tables) {
    var t = tables || getSharedNoise();
    var perm = t.perm;
    var vals = t.vals;
    var xi = Math.floor(x);
    var yi = Math.floor(y);
    var xf = x - xi;
    var yf = y - yi;
    var u = smoothstep(xf);
    var v = smoothstep(yf);

    var x0 = xi & 255;
    var y0 = yi & 255;
    var x1 = (x0 + 1) & 255;
    var y1 = (y0 + 1) & 255;

    var v00 = vals[perm[perm[x0] + y0]];
    var v10 = vals[perm[perm[x1] + y0]];
    var v01 = vals[perm[perm[x0] + y1]];
    var v11 = vals[perm[perm[x1] + y1]];

    return lerp(lerp(v00, v10, u), lerp(v01, v11, u), v);
  }

  // シームレス周期 2D バリューノイズ
  function tileNoise2D(x, y, period, tables) {
    var t = tables || getSharedNoise();
    var perm = t.perm;
    var vals = t.vals;
    var p = Math.max(1, Math.floor(period));
    var xi = Math.floor(x);
    var yi = Math.floor(y);
    var xf = x - xi;
    var yf = y - yi;
    var u = smoothstep(xf);
    var v = smoothstep(yf);

    var x0 = ((xi % p) + p) % p;
    var y0 = ((yi % p) + p) % p;
    var x1 = (x0 + 1) % p;
    var y1 = (y0 + 1) % p;

    var v00 = vals[perm[(perm[x0 & 255] + (y0 & 255)) & 255]];
    var v10 = vals[perm[(perm[x1 & 255] + (y0 & 255)) & 255]];
    var v01 = vals[perm[(perm[x0 & 255] + (y1 & 255)) & 255]];
    var v11 = vals[perm[(perm[x1 & 255] + (y1 & 255)) & 255]];

    return lerp(lerp(v00, v10, u), lerp(v01, v11, u), v);
  }

  /* --------------------------------------------------------------------------
   * 色解析・HSL 変換・ブレンドユーティリティ
   * -------------------------------------------------------------------------- */
  function parseColor(input, fallbackHex) {
    var s = typeof input === 'string' ? input.trim() : '';
    if (!s || s === 'none' || s === 'transparent') {
      if (!fallbackHex) return null;
      s = fallbackHex;
    }
    if (s.charAt(0) === '#') {
      var hex = s.slice(1);
      if (hex.length === 3) {
        return {
          r: parseInt(hex.charAt(0) + hex.charAt(0), 16) || 0,
          g: parseInt(hex.charAt(1) + hex.charAt(1), 16) || 0,
          b: parseInt(hex.charAt(2) + hex.charAt(2), 16) || 0
        };
      }
      if (hex.length >= 6) {
        return {
          r: parseInt(hex.slice(0, 2), 16) || 0,
          g: parseInt(hex.slice(2, 4), 16) || 0,
          b: parseInt(hex.slice(4, 6), 16) || 0
        };
      }
    }
    var m = s.match(/rgba?\s*\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i);
    if (m) {
      return {
        r: clamp(Math.round(Number(m[1])), 0, 255),
        g: clamp(Math.round(Number(m[2])), 0, 255),
        b: clamp(Math.round(Number(m[3])), 0, 255)
      };
    }
    return fallbackHex ? parseColor(fallbackHex, null) : { r: 64, g: 54, b: 44 };
  }

  function rgbToHsl(c) {
    var r = c.r / 255;
    var g = c.g / 255;
    var b = c.b / 255;
    var max = Math.max(r, g, b);
    var min = Math.min(r, g, b);
    var h = 0;
    var s = 0;
    var l = (max + min) * 0.5;
    if (max !== min) {
      var d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h *= 60;
    }
    return { h: h, s: s, l: l };
  }

  function hslToRgb(h, s, l) {
    var hh = ((h % 360) + 360) % 360;
    var ss = clamp(s, 0, 1);
    var ll = clamp(l, 0, 1);
    var c = (1 - Math.abs(2 * ll - 1)) * ss;
    var x = c * (1 - Math.abs(((hh / 60) % 2) - 1));
    var m = ll - c * 0.5;
    var r1 = 0, g1 = 0, b1 = 0;
    if (hh < 60) { r1 = c; g1 = x; }
    else if (hh < 120) { r1 = x; g1 = c; }
    else if (hh < 180) { g1 = c; b1 = x; }
    else if (hh < 240) { g1 = x; b1 = c; }
    else if (hh < 300) { r1 = x; b1 = c; }
    else { r1 = c; b1 = x; }
    return {
      r: clamp(Math.round((r1 + m) * 255), 0, 255),
      g: clamp(Math.round((g1 + m) * 255), 0, 255),
      b: clamp(Math.round((b1 + m) * 255), 0, 255)
    };
  }

  function shiftColor(rgb, dh, ds, dl) {
    var hsl = rgbToHsl(rgb);
    return hslToRgb(hsl.h + dh, hsl.s + ds, hsl.l + dl);
  }

  function mixRgb(a, b, t) {
    var u = clamp(t, 0, 1);
    return {
      r: Math.round(lerp(a.r, b.r, u)),
      g: Math.round(lerp(a.g, b.g, u)),
      b: Math.round(lerp(a.b, b.b, u))
    };
  }

  function rgbaStr(rgb, alpha) {
    var a = clamp(alpha == null ? 1 : alpha, 0, 1);
    return 'rgba(' + rgb.r + ',' + rgb.g + ',' + rgb.b + ',' + a.toFixed(4) + ')';
  }

  /* --------------------------------------------------------------------------
   * Canvas 生成・タイル描画ヘルパー（ブラウザ / Node モック両対応）
   * -------------------------------------------------------------------------- */
  function createCanvasElement(width, height, options) {
    if (options && typeof options.createCanvas === 'function') {
      return options.createCanvas(width, height);
    }
    if (typeof document !== 'undefined' && typeof document.createElement === 'function') {
      var canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      return canvas;
    }
    return null;
  }

  // 指定バウンディングボックス領域へタイル Canvas を高速敷き詰め
  function drawTiled(ctx, tileCanvas, minX, minY, maxX, maxY, tileDrawSize, offX, offY) {
    if (!tileCanvas) return;
    var step = tileDrawSize || TILE_SIZE;
    var ox = offX || 0;
    var oy = offY || 0;
    var startX = Math.floor((minX - ox) / step) * step + ox;
    var startY = Math.floor((minY - oy) / step) * step + oy;
    for (var y = startY; y < maxY; y += step) {
      for (var x = startX; x < maxX; x += step) {
        ctx.drawImage(tileCanvas, x, y, step, step);
      }
    }
  }

  /* --------------------------------------------------------------------------
   * 共通ジオメトリ処理：バウンディング・曲線リサンプリング・パス構築
   * -------------------------------------------------------------------------- */
  function computeBounds(points) {
    var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    var sumX = 0, sumY = 0;
    var n = points.length;
    for (var i = 0; i < n; i++) {
      var x = points[i][0];
      var y = points[i][1];
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
      sumX += x;
      sumY += y;
    }
    var w = Math.max(0.001, maxX - minX);
    var h = Math.max(0.001, maxY - minY);
    return {
      minX: minX,
      minY: minY,
      maxX: maxX,
      maxY: maxY,
      w: w,
      h: h,
      cx: n > 0 ? sumX / n : 0,
      cy: n > 0 ? sumY / n : 0,
      radius: Math.hypot(w, h) * 0.5
    };
  }

  function signedArea(pts) {
    var sum = 0;
    var n = pts.length;
    for (var i = 0; i < n; i++) {
      var p = pts[i];
      var q = pts[(i + 1) % n];
      sum += p[0] * q[1] - q[0] * p[1];
    }
    return sum * 0.5;
  }

  // 多角形を直線接続で閉じる（ちぎり和紙のギザギザ断面を際立たせる用）
  function tracePolygonPath(ctx, pts) {
    var n = pts.length;
    if (n < 3) return false;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < n; i++) {
      ctx.lineTo(pts[i][0], pts[i][1]);
    }
    ctx.closePath();
    return true;
  }

  // 中点二次ベジェによる滑らか閉パス（壁画・墨線用）
  function traceSmoothClosedPath(ctx, pts) {
    var n = pts.length;
    if (n < 3) return false;
    var firstMidX = (pts[n - 1][0] + pts[0][0]) * 0.5;
    var firstMidY = (pts[n - 1][1] + pts[0][1]) * 0.5;
    ctx.beginPath();
    ctx.moveTo(firstMidX, firstMidY);
    for (var i = 0; i < n; i++) {
      var curr = pts[i];
      var next = pts[(i + 1) % n];
      var midX = (curr[0] + next[0]) * 0.5;
      var midY = (curr[1] + next[1]) * 0.5;
      ctx.quadraticCurveTo(curr[0], curr[1], midX, midY);
    }
    ctx.closePath();
    return true;
  }

  // Catmull-Rom 補間による開・閉曲線リサンプリング
  function resampleCurve(points, closed, targetStep, maxSamples) {
    var n = points.length;
    if (n < 2) return [];

    var clean = [points[0]];
    for (var i = 1; i < n; i++) {
      var prev = clean[clean.length - 1];
      if (Math.hypot(points[i][0] - prev[0], points[i][1] - prev[1]) > 0.05) {
        clean.push(points[i]);
      }
    }
    if (closed && clean.length > 2) {
      var dClose = Math.hypot(
        clean[clean.length - 1][0] - clean[0][0],
        clean[clean.length - 1][1] - clean[0][1]
      );
      if (dClose < 0.05) clean.pop();
    }
    var m = clean.length;
    if (m < 2) return [];

    var segCount = closed ? m : m - 1;
    var totalLen = 0;
    var segLens = new Float32Array(segCount);
    for (var s = 0; s < segCount; s++) {
      var a = clean[s];
      var b = clean[(s + 1) % m];
      var l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      segLens[s] = l;
      totalLen += l;
    }
    if (totalLen < 0.1) return [];

    var step = targetStep || 3.0;
    var upper = maxSamples || (closed ? 104 : 76);
    var sampleCount = clamp(Math.ceil(totalLen / step), 8, upper);
    var out = [];

    function getPt(idx) {
      if (closed) return clean[((idx % m) + m) % m];
      return clean[clamp(idx, 0, m - 1)];
    }

    var accum = 0;
    var segIdx = 0;
    var totalSamples = closed ? sampleCount : sampleCount + 1;
    for (var k = 0; k < totalSamples; k++) {
      var u = k / sampleCount;
      var dist = u * totalLen;
      while (segIdx < segCount - 1 && accum + segLens[segIdx] < dist) {
        accum += segLens[segIdx];
        segIdx++;
      }
      var segL = segLens[segIdx] || 1;
      var localT = clamp((dist - accum) / segL, 0, 1);

      var p0 = getPt(segIdx - 1);
      var p1 = getPt(segIdx);
      var p2 = getPt(segIdx + 1);
      var p3 = getPt(segIdx + 2);

      var t2 = localT * localT;
      var t3 = t2 * localT;
      var x = 0.5 * (
        (2 * p1[0]) +
        (-p0[0] + p2[0]) * localT +
        (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 +
        (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3
      );
      var y = 0.5 * (
        (2 * p1[1]) +
        (-p0[1] + p2[1]) * localT +
        (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 +
        (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3
      );
      out.push({ x: x, y: y, u: u });
    }
    return out;
  }

  /* --------------------------------------------------------------------------
   * 共通毛筆・古拙煤墨ブラシ描画（inkCanvas ＆ 古代壁画の主線用）
   * -------------------------------------------------------------------------- */
  function drawCalligraphyStroke(ctx, rawPoints, opts) {
    var closed = Boolean(opts.closed);
    var baseWidth = Math.max(0.45, opts.width || 2.0);
    var colorRgb = opts.colorRgb || { r: 28, g: 25, b: 23 };
    var opacity = clamp(opts.opacity == null ? 1 : opts.opacity, 0, 1);
    if (opacity <= 0.01) return;

    var archaic = Boolean(opts.archaic); // true: 古代金石・竹簡の蔵鋒（重厚な入り）と渋いかすれ
    var taper = Array.isArray(opts.taper) && opts.taper.length >= 2
      ? opts.taper
      : (closed ? [1, 1] : (archaic ? [0.68, 0.52] : [0.38, 0.24]));
    var seed = opts.seed || 1;
    var noiseTables = opts.noiseTables || getSharedNoise();
    var bristles = opts.bristles == null ? 2 : opts.bristles;
    var radiusProfile = opts.radiusProfile || null;

    var samples = resampleCurve(rawPoints, closed, closed ? 3.2 : 2.6, closed ? 96 : 72);
    var n = samples.length;
    if (n < 2) return;

    var seedOff = (seed & 4095) * 0.137;
    var leftPts = new Array(n);
    var rightPts = new Array(n);
    var widths = new Float32Array(n);
    var normalsX = new Float32Array(n);
    var normalsY = new Float32Array(n);

    var i;
    for (i = 0; i < n; i++) {
      var prev = closed ? samples[(i - 1 + n) % n] : samples[Math.max(0, i - 1)];
      var curr = samples[i];
      var next = closed ? samples[(i + 1) % n] : samples[Math.min(n - 1, i + 1)];

      var tx = next.x - prev.x;
      var ty = next.y - prev.y;
      var tLen = Math.hypot(tx, ty) || 1;
      tx /= tLen;
      ty /= tLen;
      var nx = -ty;
      var ny = tx;
      normalsX[i] = nx;
      normalsY[i] = ny;

      var d1x = curr.x - prev.x;
      var d1y = curr.y - prev.y;
      var d2x = next.x - curr.x;
      var d2y = next.y - curr.y;
      var l1 = Math.hypot(d1x, d1y) || 1;
      var l2 = Math.hypot(d2x, d2y) || 1;
      var dot = clamp((d1x * d2x + d1y * d2y) / (l1 * l2), -1, 1);
      var bend = 1 - dot;

      var nPressure = valueNoise2D(curr.x * (archaic ? 0.11 : 0.085) + seedOff, curr.y * (archaic ? 0.11 : 0.085) + seedOff * 0.7, noiseTables);
      var nGrit = valueNoise2D(curr.x * 0.31 - seedOff, curr.y * 0.31 + seedOff, noiseTables) - 0.5;

      var profile = 1.0;
      if (radiusProfile) {
        profile = radiusProfile(curr.u);
      } else if (!closed) {
        var u = curr.u;
        var sScale = clamp(archaic ? Math.max(taper[0], 0.58) : taper[0], 0.08, 1.5);
        var eScale = clamp(archaic ? Math.max(taper[1], 0.42) : taper[1], 0.08, 1.5);
        if (u < 0.15) {
          profile = lerp(sScale, archaic ? 1.12 : 1.05, smoothstep(u / 0.15));
        } else if (u > 0.84) {
          profile = lerp(1.04, eScale, smoothstep((u - 0.84) / 0.16));
        } else {
          profile = archaic
            ? (0.94 + 0.16 * Math.sin(u * Math.PI))
            : (0.96 + 0.10 * Math.sin(u * Math.PI));
        }
      } else {
        // 閉輪郭：左上を少し細く・右下を重厚に
        var lightDot = (nx * -0.707 + ny * -0.707);
        profile = 1.0 - lightDot * (archaic ? 0.18 : 0.22);
      }

      var w = baseWidth * profile * (
        archaic
          ? (0.76 + nPressure * 0.50 + Math.min(bend, 0.7) * 0.26)
          : (0.82 + nPressure * 0.38 + Math.min(bend, 0.7) * 0.20)
      );
      w = Math.max(0.32, w);
      widths[i] = w;

      var jitter = nGrit * Math.min(archaic ? 0.65 : 0.42, baseWidth * (archaic ? 0.24 : 0.15));
      var cx = curr.x + nx * jitter;
      var cy = curr.y + ny * jitter;
      var half = w * 0.5;
      leftPts[i] = [cx + nx * half, cy + ny * half];
      rightPts[i] = [cx - nx * half, cy - ny * half];
    }

    ctx.save();
    ctx.fillStyle = rgbaStr(colorRgb, opacity * (archaic ? 0.90 : 0.94));
    ctx.beginPath();
    if (closed) {
      ctx.moveTo(leftPts[0][0], leftPts[0][1]);
      for (i = 1; i < n; i++) ctx.lineTo(leftPts[i][0], leftPts[i][1]);
      ctx.closePath();

      ctx.moveTo(rightPts[n - 1][0], rightPts[n - 1][1]);
      for (i = n - 2; i >= 0; i--) ctx.lineTo(rightPts[i][0], rightPts[i][1]);
      ctx.closePath();
      ctx.fill('nonzero');
    } else {
      ctx.moveTo(leftPts[0][0], leftPts[0][1]);
      for (i = 1; i < n; i++) ctx.lineTo(leftPts[i][0], leftPts[i][1]);
      for (i = n - 1; i >= 0; i--) ctx.lineTo(rightPts[i][0], rightPts[i][1]);
      ctx.closePath();
      ctx.fill();

      // 始筆の蔵鋒（丸く重厚な入り）
      if (archaic || taper[0] >= 0.22) {
        var sr = Math.max(0.5, widths[0] * (archaic ? 0.62 : 0.52));
        ctx.beginPath();
        ctx.arc(samples[0].x, samples[0].y, sr, 0, Math.PI * 2);
        ctx.fill();
      }
      // 終筆の止め
      if (archaic || taper[1] >= 0.28) {
        var er = Math.max(0.45, widths[n - 1] * (archaic ? 0.58 : 0.50));
        ctx.beginPath();
        ctx.arc(samples[n - 1].x, samples[n - 1].y, er, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 乾筆・獣毛のかすれ毛束ストローク
    if (bristles > 0 && baseWidth >= 0.85) {
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      var dryThreshold = archaic ? 0.42 : 0.36;
      for (var b = 0; b < bristles; b++) {
        var side = b % 2 === 0 ? 1 : -1;
        var offF = (archaic ? 0.40 : 0.34) + b * 0.14;
        var bSeed = seedOff + (b + 1) * 23.7;
        ctx.strokeStyle = rgbaStr(colorRgb, opacity * ((archaic ? 0.36 : 0.26) - b * 0.06));
        ctx.lineWidth = Math.max(0.35, baseWidth * ((archaic ? 0.28 : 0.22) - b * 0.04));

        var drawing = false;
        ctx.beginPath();
        var loopMax = closed ? n + 1 : n;
        for (var k = 0; k < loopMax; k++) {
          var idx = closed ? k % n : k;
          var pt = samples[idx];
          var dry = valueNoise2D(pt.x * (archaic ? 0.22 : 0.16) + bSeed, pt.y * (archaic ? 0.22 : 0.16) - bSeed, noiseTables);
          if (dry > dryThreshold) {
            var ox = pt.x + normalsX[idx] * widths[idx] * offF * side;
            var oy = pt.y + normalsY[idx] * widths[idx] * offF * side;
            if (!drawing) {
              ctx.moveTo(ox, oy);
              drawing = true;
            } else {
              ctx.lineTo(ox, oy);
            }
          } else {
            drawing = false;
          }
        }
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // 共通の墨レイヤー（inkCanvas）ポリゴン骨格＋輪郭描画（黒塊化防止：面塗りなし）
  function renderInkPolygonCommon(ctx, shape, contourPts, seed, noiseTables, archaic) {
    if (shape.inkRole === 'glow') return;
    var opacity = clamp(shape.opacity == null ? 1 : shape.opacity, 0, 1);
    if (opacity <= 0.01) return;

    var inkDeepRgb = parseColor(INK_COLOR_DEEP, INK_COLOR_DEEP);
    var inkMidRgb = parseColor(INK_COLOR_MID, INK_COLOR_MID);
    var bounds = computeBounds(contourPts);
    var hasSpine = Array.isArray(shape.spine) && shape.spine.length >= 2;

    // 1) inkRole === 'main' の骨格芯線（メタボール墨変身時に古文字の画線へ繋がる核）
    if (shape.inkRole === 'main') {
      if (hasSpine) {
        var spinePts = new Array(shape.spine.length);
        var spineRadii = new Float32Array(shape.spine.length);
        var maxR = 1;
        for (var i = 0; i < shape.spine.length; i++) {
          spinePts[i] = [shape.spine[i][0], shape.spine[i][1]];
          var rv = Number.isFinite(shape.spine[i][2]) ? shape.spine[i][2] : 3;
          spineRadii[i] = rv;
          if (rv > maxR) maxR = rv;
        }
        var spineBaseW = clamp(maxR * 0.92, 2.2, 9.2);
        drawCalligraphyStroke(ctx, spinePts, {
          closed: false,
          width: spineBaseW,
          colorRgb: inkDeepRgb,
          opacity: 0.92 * opacity,
          taper: archaic ? [0.60, 0.48] : [0.44, 0.34],
          seed: seed ^ 0x51a9,
          noiseTables: noiseTables,
          archaic: archaic,
          bristles: 2,
          radiusProfile: function (u) {
            var idxF = u * (spineRadii.length - 1);
            var i0 = Math.floor(idxF);
            var i1 = Math.min(spineRadii.length - 1, i0 + 1);
            var r = lerp(spineRadii[i0], spineRadii[i1], idxF - i0);
            var edgeFade = u < 0.08 ? lerp(0.58, 1, u / 0.08) : (u > 0.92 ? lerp(1, 0.48, (u - 0.92) / 0.08) : 1);
            return clamp((r / maxR) * edgeFade, 0.28, 1.15);
          }
        });
      } else {
        // spine がない main パーツは黒塊化防止のため面塗りせず長軸の細い芯線のみ描く
        ctx.save();
        if (traceSmoothClosedPath(ctx, contourPts)) {
          ctx.clip();
          var ang = Number.isFinite(shape.textureAngle)
            ? shape.textureAngle
            : (bounds.h >= bounds.w ? Math.PI * 0.5 : 0);
          var halfSpan = bounds.radius * 0.44;
          var corePts = [
            [bounds.cx - Math.cos(ang) * halfSpan, bounds.cy - Math.sin(ang) * halfSpan],
            [bounds.cx, bounds.cy],
            [bounds.cx + Math.cos(ang) * halfSpan, bounds.cy + Math.sin(ang) * halfSpan]
          ];
          drawCalligraphyStroke(ctx, corePts, {
            closed: false,
            width: clamp(Math.min(bounds.w, bounds.h) * 0.08, 1.4, 3.2),
            colorRgb: inkMidRgb,
            opacity: 0.72 * opacity,
            taper: [0.26, 0.22],
            seed: seed ^ 0x3b77,
            noiseTables: noiseTables,
            archaic: archaic,
            bristles: 1
          });
        }
        ctx.restore();
      }
    }

    // 2) 濃墨の輪郭主線（ちぎり絵でも inkCanvas 側ではシルエット輪郭を明確に描く）
    var hasStroke = Boolean(shape.stroke && shape.stroke !== 'none' && (shape.strokeWidth || 0) > 0);
    if (hasStroke || shape.inkRole === 'main' || shape.inkRole === 'detail') {
      var baseW = hasStroke ? shape.strokeWidth : clamp(bounds.radius * 0.08, 1.7, 3.1);
      var inkW = clamp(baseW * (shape.inkRole === 'detail' ? 1.22 : 1.52), 2.1, 5.0);
      drawCalligraphyStroke(ctx, contourPts, {
        closed: true,
        width: inkW,
        colorRgb: inkDeepRgb,
        opacity: (shape.inkRole === 'detail' ? 0.86 : 0.97) * opacity,
        seed: seed ^ 0x77c1,
        noiseTables: noiseTables,
        archaic: archaic,
        bristles: 2
      });
    }
  }

  /* ==========================================================================
   * 画風 ⑤：和紙ちぎり絵・コラージュ風（id: 'chigirie'）
   * ========================================================================== */

  // 事前生成テクスチャ（256x256 シームレス雲竜和紙繊維・紙漉き目・和紙かすれマスク）
  function buildChigirieTextures(noiseTables, options) {
    var tile = TILE_SIZE;
    var grainCanvas = createCanvasElement(tile, tile, options);
    var unryuCanvas = createCanvasElement(tile, tile, options);
    var toothCanvas = createCanvasElement(tile, tile, options);
    if (!grainCanvas || !unryuCanvas || !toothCanvas) {
      return null;
    }

    var gCtx = grainCanvas.getContext('2d');
    var uCtx = unryuCanvas.getContext('2d');
    var tCtx = toothCanvas.getContext('2d');
    if (!gCtx || !uCtx || !tCtx) {
      return null;
    }

    // 1) 手漉き和紙の紙漉き目グレイン（multiply 用：高輝度 220..255 で色を濁らせない）
    if (typeof gCtx.createImageData === 'function' && typeof gCtx.putImageData === 'function') {
      var gImg = gCtx.createImageData(tile, tile);
      var gData = gImg.data;
      var tImg = tCtx.createImageData(tile, tile);
      var tData = tImg.data;
      var inv = 1 / tile;

      for (var y = 0; y < tile; y++) {
        var ny = y * inv;
        for (var x = 0; x < tile; x++) {
          var nx = x * inv;
          // 簀桁（すけた）の横流し漉き目＋紙厚ムラ＋繊維粒状
          var nCloud = tileNoise2D(nx * 6, ny * 6, 6, noiseTables);
          var nLay = tileNoise2D(nx * 14, ny * 42, 42, noiseTables);
          var nMesh = tileNoise2D(nx * 48, ny * 22, 48, noiseTables);
          var nFine = tileNoise2D(nx * 64, ny * 64, 64, noiseTables);
          var v = nCloud * 0.28 + nLay * 0.32 + nMesh * 0.22 + nFine * 0.18;

          var lum = clamp(Math.round(220 + v * 35), 216, 255);
          var idx = (y * tile + x) * 4;
          gData[idx] = lum;
          gData[idx + 1] = clamp(lum - 2, 212, 255);
          gData[idx + 2] = clamp(lum - 7, 206, 255);
          gData[idx + 3] = 255;

          // inkCanvas 用の繊細な和紙かすれ抜け（0..32）
          var tooth = v > 0.64 ? Math.round((v - 0.64) / 0.36 * 32) : 0;
          tData[idx] = 0;
          tData[idx + 1] = 0;
          tData[idx + 2] = 0;
          tData[idx + 3] = clamp(tooth, 0, 34);
        }
      }
      gCtx.putImageData(gImg, 0, 0);
      tCtx.putImageData(tImg, 0, 0);
    }

    // 2) 雲竜和紙の長い漉き込み楮・三椏繊維（透過ベース：シームレス 3x3 ラップ描画）
    uCtx.clearRect(0, 0, tile, tile);
    var rng = createRng(0x554e5259);
    uCtx.lineCap = 'round';
    uCtx.lineJoin = 'round';

    // 2a) 微細な短繊維メッシュ（紙の柔らかな起毛感）
    for (var sf = 0; sf < 210; sf++) {
      var sx = rng() * tile;
      var sy = rng() * tile;
      var sLen = 6 + rng() * 14;
      var sAng = rng() * Math.PI * 2;
      var sBend = (rng() - 0.5) * 6;
      var sex = sx + Math.cos(sAng) * sLen;
      var sey = sy + Math.sin(sAng) * sLen;
      var scx = (sx + sex) * 0.5 - Math.sin(sAng) * sBend;
      var scy = (sy + sey) * 0.5 + Math.cos(sAng) * sBend;
      var isBright = rng() > 0.32;

      uCtx.strokeStyle = isBright
        ? 'rgba(255,251,240,' + (0.10 + rng() * 0.12).toFixed(4) + ')'
        : 'rgba(130,110,86,' + (0.05 + rng() * 0.07).toFixed(4) + ')';
      uCtx.lineWidth = 0.5 + rng() * 0.65;

      for (var wx = -1; wx <= 1; wx++) {
        for (var wy = -1; wy <= 1; wy++) {
          var ox = wx * tile;
          var oy = wy * tile;
          if (Math.max(sx, sex) + ox < -6 || Math.min(sx, sex) + ox > tile + 6 ||
              Math.max(sy, sey) + oy < -6 || Math.min(sy, sey) + oy > tile + 6) {
            continue;
          }
          uCtx.beginPath();
          uCtx.moveTo(sx + ox, sy + oy);
          uCtx.quadraticCurveTo(scx + ox, scy + oy, sex + ox, sey + oy);
          uCtx.stroke();
        }
      }
    }

    // 2b) 雲竜紙の主役：長くうねる白い楮（こうぞ）の太細繊維（S字・C字カーブ）
    for (var lf = 0; lf < 42; lf++) {
      var lx0 = rng() * tile;
      var ly0 = rng() * tile;
      var lLen = 24 + rng() * 44;
      var lAng = rng() * Math.PI * 2;
      var bend1 = (rng() - 0.5) * 26;
      var bend2 = (rng() - 0.5) * 26;
      var cosA = Math.cos(lAng);
      var sinA = Math.sin(lAng);
      var lx3 = lx0 + cosA * lLen;
      var ly3 = ly0 + sinA * lLen;
      var lx1 = lx0 + cosA * lLen * 0.34 - sinA * bend1;
      var ly1 = ly0 + sinA * lLen * 0.34 + cosA * bend1;
      var lx2 = lx0 + cosA * lLen * 0.68 - sinA * bend2;
      var ly2 = ly0 + sinA * lLen * 0.68 + cosA * bend2;

      var lw = 0.8 + rng() * 1.35;
      var brightAlpha = 0.18 + rng() * 0.18;

      for (var ux = -1; ux <= 1; ux++) {
        for (var uy = -1; uy <= 1; uy++) {
          var ox2 = ux * tile;
          var oy2 = uy * tile;
          var minFx = Math.min(lx0, lx1, lx2, lx3) + ox2;
          var maxFx = Math.max(lx0, lx1, lx2, lx3) + ox2;
          var minFy = Math.min(ly0, ly1, ly2, ly3) + oy2;
          var maxFy = Math.max(ly0, ly1, ly2, ly3) + oy2;
          if (maxFx < -8 || minFx > tile + 8 || maxFy < -8 || minFy > tile + 8) {
            continue;
          }
          // 繊維のほんのり下影
          uCtx.strokeStyle = 'rgba(105,88,68,' + (brightAlpha * 0.25).toFixed(4) + ')';
          uCtx.lineWidth = lw + 0.55;
          uCtx.beginPath();
          uCtx.moveTo(lx0 + ox2 + 0.6, ly0 + oy2 + 0.7);
          uCtx.bezierCurveTo(lx1 + ox2 + 0.6, ly1 + oy2 + 0.7, lx2 + ox2 + 0.6, ly2 + oy2 + 0.7, lx3 + ox2 + 0.6, ly3 + oy2 + 0.7);
          uCtx.stroke();

          // 輝く生成り楮繊維本体
          uCtx.strokeStyle = 'rgba(255,252,242,' + brightAlpha.toFixed(4) + ')';
          uCtx.lineWidth = lw;
          uCtx.beginPath();
          uCtx.moveTo(lx0 + ox2, ly0 + oy2);
          uCtx.bezierCurveTo(lx1 + ox2, ly1 + oy2, lx2 + ox2, ly2 + oy2, lx3 + ox2, ly3 + oy2);
          uCtx.stroke();
        }
      }
    }

    // 2c) 手漉き和紙の楮皮チリ（ごく小さな茶色の天然繊維片アクセント）
    for (var ch = 0; ch < 34; ch++) {
      var cx = rng() * tile;
      var cy = rng() * tile;
      var crx = 0.8 + rng() * 1.9;
      var cry = 0.45 + rng() * 0.85;
      var cAng = rng() * Math.PI;
      uCtx.fillStyle = 'rgba(116,92,66,' + (0.09 + rng() * 0.11).toFixed(4) + ')';
      uCtx.save();
      uCtx.translate(cx, cy);
      uCtx.rotate(cAng);
      uCtx.beginPath();
      uCtx.ellipse(0, 0, crx, cry, 0, 0, Math.PI * 2);
      uCtx.fill();
      uCtx.restore();
    }

    return {
      grainCanvas: grainCanvas,
      unryuCanvas: unryuCanvas,
      toothCanvas: toothCanvas
    };
  }

  // 草木染め和紙トーンへの色調整（デジタル原色を温かみのある手染め和紙へ）
  function toWashiDyeColor(rgb, material) {
    var hsl = rgbToHsl(rgb);
    var paperWarm = { r: 250, g: 244, b: 230 };

    // 墨・髪などの極暗色は真っ黒にせず、墨染め・藍鉄染め和紙の優しい深みに
    if (hsl.l < 0.22) {
      return mixRgb(hslToRgb(hsl.h, Math.min(hsl.s + 0.06, 0.32), Math.max(hsl.l, 0.19)), paperWarm, 0.06);
    }

    // 炎・太陽・金は草木染めの鮮やかな紅花・鬱金・山吹トーンを保つ
    var warmMix = (material === 'flame' || material === 'ember' || material === 'gold') ? 0.08 : 0.12;
    var satAdjust = (material === 'flame' || material === 'ember') ? 0.03 : -0.04;
    var litAdjust = hsl.l > 0.78 ? -0.01 : 0.035;
    var dyed = hslToRgb(hsl.h, clamp(hsl.s + satAdjust, 0.06, 0.86), clamp(hsl.l + litAdjust, 0.18, 0.94));
    return mixRgb(dyed, paperWarm, warmMix);
  }

  // 手でちぎった和紙輪郭・白い楮フリンジ輪郭・飛び出し極細繊維リストを一括生成
  function buildTornWashiGeometry(points, seed, maxRadius, noiseTables) {
    var bounds = computeBounds(points);
    var minDim = Math.min(bounds.w, bounds.h);
    var isTiny = minDim < 9.5;
    var areaSign = signedArea(points) >= 0 ? 1 : -1;

    // 辺を程よく細分化して手ちぎりギザギザの解像度を確保（上限 116 点で高速化）
    var stepLen = isTiny ? 1.8 : clamp(bounds.radius * 0.075, 2.2, 3.6);
    var samples = resampleCurve(points, true, stepLen, isTiny ? 40 : 112);
    var n = samples.length;
    if (n < 6) {
      return {
        tornPts: points,
        fringePts: points,
        wisps: [],
        bounds: bounds
      };
    }

    var rng = createRng(seed ^ 0x70524e31);
    var seedOffX = (seed & 1023) * 0.193;
    var seedOffY = ((seed >>> 10) & 1023) * 0.251;

    // 手ちぎり振幅（極小パーツは破綻しないよう抑える）
    var tearAmp = isTiny
      ? clamp(minDim * 0.055, 0.22, 0.55)
      : clamp((maxRadius || bounds.radius * 0.25) * 0.09, 0.65, 1.85);
    var fringeBase = isTiny
      ? clamp(minDim * 0.08, 0.35, 0.72)
      : clamp(bounds.radius * 0.042, 0.85, 1.85);

    var tornPts = new Array(n);
    var fringePts = new Array(n);
    var wisps = [];
    // 外向き法線方向を統一（スクリーン座標で時計回り areaSign > 0 なら左法線が外側）
    var outSign = areaSign > 0 ? 1 : -1;

    for (var i = 0; i < n; i++) {
      var prev = samples[(i - 1 + n) % n];
      var curr = samples[i];
      var next = samples[(i + 1) % n];

      var tx = next.x - prev.x;
      var ty = next.y - prev.y;
      var tLen = Math.hypot(tx, ty) || 1;
      tx /= tLen;
      ty /= tLen;
      // 外向き法線
      var nx = (ty / 1) * outSign;
      var ny = (-tx / 1) * outSign;
      // 念のため重心方向との内積が負ばかりにならないよう安定化済みだが、複雑な凹部でも法線基準を維持

      // 3帯域のちぎり変位（大きな引き裂きうねり＋中波の段差＋繊維引き裂きギザギザ）
      var nSlow = valueNoise2D(curr.x * 0.09 + seedOffX, curr.y * 0.09 + seedOffY, noiseTables) - 0.5;
      var nMid = valueNoise2D(curr.x * 0.28 + seedOffY, curr.y * 0.28 - seedOffX, noiseTables) - 0.5;
      var jag = (rng() - 0.5) * 2;
      // 繊維がたまに深く・高く裂ける非対称感
      var spike = Math.abs(jag) > 0.72 ? jag * 0.65 : jag * 0.28;
      var disp = (nSlow * 1.1 + nMid * 0.7 + spike) * tearAmp;

      var px = curr.x + nx * disp;
      var py = curr.y + ny * disp;
      tornPts[i] = [px, py];

      // 白い楮フリンジ断面（色和紙のすぐ外側に不規則幅で覗く未晒し和紙層）
      var fNoise = valueNoise2D(curr.x * 0.22 - seedOffX, curr.y * 0.22 + seedOffY, noiseTables);
      var fWidth = fringeBase * (0.42 + fNoise * 0.95 + rng() * 0.45);
      fringePts[i] = [px + nx * fWidth, py + ny * fWidth];

      // 輪郭から外へ飛び出す極細の白い楮繊維毛（ちぎり和紙の決定的なリアリティ）
      var wispChance = isTiny ? 0.20 : 0.40;
      if (wisps.length < (isTiny ? 14 : 46) && rng() < wispChance) {
        var wLen = (isTiny ? 0.7 : 1.35) + rng() * (isTiny ? 1.1 : 2.65);
        var wAng = Math.atan2(ny, nx) + (rng() - 0.5) * 1.15;
        var wBend = (rng() - 0.5) * wLen * 0.75;
        var ex = px + Math.cos(wAng) * wLen;
        var ey = py + Math.sin(wAng) * wLen;
        var cx = (px + ex) * 0.5 - Math.sin(wAng) * wBend;
        var cy = (py + ey) * 0.5 + Math.cos(wAng) * wBend;
        wisps.push({
          x0: px - nx * 0.25,
          y0: py - ny * 0.25,
          cx: cx,
          cy: cy,
          x1: ex,
          y1: ey,
          w: (isTiny ? 0.28 : 0.36) + rng() * 0.36,
          a: 0.46 + rng() * 0.36
        });
      }
    }

    return {
      tornPts: tornPts,
      fringePts: fringePts,
      wisps: wisps,
      bounds: computeBounds(fringePts)
    };
  }

  // 和紙ちぎり絵の材質別ディテール（クリップ内で描画・黒線なし）
  function drawChigirieMaterialDetail(ctx, shape, bounds, dyedRgb, shadeRgb, rng) {
    var mat = shape.material || 'cloth';
    var angle = Number.isFinite(shape.textureAngle) ? shape.textureAngle : 0;
    var cosA = Math.cos(angle);
    var sinA = Math.sin(angle);
    var perpX = -sinA;
    var perpY = cosA;
    var scaleHint = clamp(Math.sqrt(bounds.w * bounds.h) / 48, 0.35, 1.7);

    ctx.save();
    ctx.lineCap = 'round';

    if (mat === 'wood') {
      // 樹皮和紙の板締め縦染め筋（濃淡の繊維帯）
      var darkBark = shiftColor(shadeRgb, -3, 0.04, -0.14);
      var lightBark = shiftColor(dyedRgb, 6, -0.05, 0.14);
      var bands = clamp(Math.round(5 + scaleHint * 5), 4, 12);
      for (var i = 0; i < bands; i++) {
        var frac = (i + 0.5) / bands - 0.5;
        var off = frac * bounds.radius * 1.45 + (rng() - 0.5) * 2.5;
        var mx = bounds.cx + perpX * off;
        var my = bounds.cy + perpY * off;
        var span = bounds.radius * 1.1;
        ctx.strokeStyle = rgbaStr(i % 3 === 0 ? lightBark : darkBark, i % 3 === 0 ? 0.24 : 0.22);
        ctx.lineWidth = (1.4 + rng() * 2.2) * clamp(scaleHint, 0.6, 1.25);
        ctx.beginPath();
        ctx.moveTo(mx - cosA * span, my - sinA * span);
        ctx.quadraticCurveTo(
          mx + perpX * (rng() - 0.5) * 5,
          my + perpY * (rng() - 0.5) * 5,
          mx + cosA * span,
          my + sinA * span
        );
        ctx.stroke();
      }
    } else if (mat === 'foliage') {
      // 草木染め和紙のぼかし葉斑＋折り目ハイライト
      var sprout = shiftColor(dyedRgb, -16, 0.12, 0.16);
      var moss = shiftColor(shadeRgb, 12, 0.06, -0.13);
      var dabs = clamp(Math.round(5 + scaleHint * 6), 4, 14);
      for (var d = 0; d < dabs; d++) {
        var dx = bounds.minX + bounds.w * (0.15 + rng() * 0.7);
        var dy = bounds.minY + bounds.h * (0.15 + rng() * 0.7);
        var dr = bounds.radius * (0.16 + rng() * 0.24);
        var isLit = ((dx - bounds.minX) / bounds.w + (dy - bounds.minY) / bounds.h) < 0.95;
        var dg = ctx.createRadialGradient(dx, dy, dr * 0.1, dx, dy, dr);
        var c = isLit ? sprout : moss;
        dg.addColorStop(0, rgbaStr(c, 0.30));
        dg.addColorStop(1, rgbaStr(c, 0));
        ctx.fillStyle = dg;
        ctx.fillRect(bounds.minX, bounds.minY, bounds.w, bounds.h);
      }
      // 紙を軽く折ったような淡い中心折り目（白筋）
      ctx.strokeStyle = 'rgba(255,252,240,0.26)';
      ctx.lineWidth = Math.max(0.8, 1.3 * scaleHint);
      ctx.beginPath();
      ctx.moveTo(bounds.cx - cosA * bounds.radius * 0.6, bounds.cy - sinA * bounds.radius * 0.6);
      ctx.lineTo(bounds.cx + cosA * bounds.radius * 0.6, bounds.cy + sinA * bounds.radius * 0.6);
      ctx.stroke();
    } else if (mat === 'flame' || mat === 'ember') {
      // 透かし染め和紙の鮮やかな内ぼかし（山吹〜生成りの温かな透け感）
      var fireCore = { r: 255, g: 245, b: 196 };
      var fx = bounds.cx;
      var fy = bounds.minY + bounds.h * 0.62;
      var fr = Math.max(bounds.w, bounds.h) * 0.65;
      var fg = ctx.createRadialGradient(fx, fy, fr * 0.05, fx, fy, fr);
      fg.addColorStop(0, rgbaStr(fireCore, 0.56));
      fg.addColorStop(0.5, rgbaStr(shiftColor(dyedRgb, 8, 0.10, 0.12), 0.24));
      fg.addColorStop(1, rgbaStr(shadeRgb, 0));
      ctx.fillStyle = fg;
      ctx.fillRect(bounds.minX, bounds.minY, bounds.w, bounds.h);
    } else if (mat === 'feather') {
      // 羽和紙の繊細な白筋と染め羽弁パターン
      var fLight = { r: 254, g: 250, b: 240 };
      var fDark = shiftColor(shadeRgb, 5, 0.04, -0.14);
      ctx.strokeStyle = rgbaStr(fLight, 0.36);
      ctx.lineWidth = Math.max(0.8, 1.2 * scaleHint);
      ctx.beginPath();
      ctx.moveTo(bounds.cx - cosA * bounds.radius * 0.78, bounds.cy - sinA * bounds.radius * 0.78);
      ctx.lineTo(bounds.cx + cosA * bounds.radius * 0.78, bounds.cy + sinA * bounds.radius * 0.78);
      ctx.stroke();

      var barbs = clamp(Math.round(6 + scaleHint * 7), 5, 16);
      for (var k = 0; k < barbs; k++) {
        var along = ((k + 0.5) / barbs - 0.5) * bounds.radius * 1.4;
        var side = k % 2 === 0 ? 1 : -1;
        var bx = bounds.cx + cosA * along;
        var by = bounds.cy + sinA * along;
        var bAng = angle + side * 0.42;
        var bLen = (3.5 + rng() * 6.5) * clamp(scaleHint, 0.55, 1.2);
        ctx.strokeStyle = rgbaStr(k % 3 === 0 ? fLight : fDark, 0.22);
        ctx.lineWidth = 0.75 + rng() * 0.55;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(bAng) * bLen, by + Math.sin(bAng) * bLen);
        ctx.stroke();
      }
    } else if (mat === 'cloth') {
      // 絞り染め・揉み和紙の柔らかな布ドレープ斑
      var cDark = shiftColor(shadeRgb, 8, 0.06, -0.14);
      var cLight = shiftColor(dyedRgb, -4, -0.06, 0.16);
      var folds = clamp(Math.round(3 + scaleHint * 3), 3, 7);
      for (var f = 0; f < folds; f++) {
        var x0 = bounds.minX + bounds.w * (0.16 + rng() * 0.68);
        var y0 = bounds.minY + bounds.h * 0.10;
        var x1 = x0 + (rng() - 0.5) * bounds.w * 0.42;
        var y1 = bounds.maxY - bounds.h * 0.08;
        ctx.strokeStyle = rgbaStr(f % 2 === 0 ? cDark : cLight, 0.18);
        ctx.lineWidth = (2.2 + rng() * 2.8) * clamp(scaleHint, 0.6, 1.15);
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.quadraticCurveTo((x0 + x1) * 0.5 + (rng() - 0.5) * 8, (y0 + y1) * 0.5, x1, y1);
        ctx.stroke();
      }
    } else if (mat === 'skin') {
      // 温かみのある紅花頬ぼかし和紙
      var blush = mixRgb(dyedRgb, { r: 236, g: 138, b: 124 }, 0.42);
      var bx = bounds.cx + bounds.w * 0.06;
      var by = bounds.cy + bounds.h * 0.08;
      var br = Math.max(bounds.w, bounds.h) * 0.44;
      var bg = ctx.createRadialGradient(bx, by, 0, bx, by, br);
      bg.addColorStop(0, rgbaStr(blush, 0.28));
      bg.addColorStop(1, rgbaStr(blush, 0));
      ctx.fillStyle = bg;
      ctx.fillRect(bounds.minX, bounds.minY, bounds.w, bounds.h);
    } else if (mat === 'gold' || mat === 'beak') {
      // 揉み金紙・切り箔散らしのアクセント（小さな不規則金箔片）
      var foilCount = clamp(Math.round(3 + scaleHint * 4), 3, 9);
      for (var g = 0; g < foilCount; g++) {
        var gx = bounds.minX + bounds.w * (0.16 + rng() * 0.68);
        var gy = bounds.minY + bounds.h * (0.16 + rng() * 0.68);
        var gs = (1.6 + rng() * 2.8) * clamp(scaleHint, 0.5, 1.2);
        ctx.save();
        ctx.translate(gx, gy);
        ctx.rotate(rng() * Math.PI);
        ctx.fillStyle = g % 2 === 0 ? 'rgba(255,248,205,0.44)' : 'rgba(235,190,78,0.34)';
        ctx.fillRect(-gs * 0.5, -gs * 0.4, gs, gs * 0.8);
        ctx.restore();
      }
    }

    ctx.restore();
  }

  // 和紙ちぎり絵のポリゴン描画本体（黒輪郭ゼロ・白フリンジ・落ち影・雲竜和紙）
  function renderChigiriePolygon(ctx, shape, geom, seed, textures, logicalTileSize, scaleAvg) {
    var opacity = clamp(shape.opacity == null ? 1 : shape.opacity, 0, 1);
    if (opacity <= 0.01) return;

    var tornPts = geom.tornPts;
    var fringePts = geom.fringePts;
    var wisps = geom.wisps;
    var bounds = geom.bounds;
    var z = clamp(Number.isFinite(shape.z) ? shape.z : 0.5, 0, 1);
    var rng = createRng(seed ^ 0x4b1d2e3f);

    var rawFill = parseColor(shape.fill, '#7a6a58');
    var rawFill2 = parseColor(shape.fill2, null) || shiftColor(rawFill, 8, 0.04, -0.14);
    var dyedRgb = toWashiDyeColor(rawFill, shape.material);
    var shadeRgb = toWashiDyeColor(rawFill2, shape.material);

    // 発光レイヤー（inkRole === 'glow'）は透かし典具帖和紙のちぎりベールとして淡く表現
    if (shape.inkRole === 'glow') {
      ctx.save();
      if (tracePolygonPath(ctx, fringePts)) {
        var gRad = Math.max(bounds.w, bounds.h) * 0.62;
        var gGrad = ctx.createRadialGradient(bounds.cx, bounds.cy, gRad * 0.06, bounds.cx, bounds.cy, gRad);
        gGrad.addColorStop(0, rgbaStr(shiftColor(dyedRgb, 0, 0.06, 0.14), opacity * 0.46));
        gGrad.addColorStop(0.68, rgbaStr(dyedRgb, opacity * 0.22));
        gGrad.addColorStop(1, rgbaStr(dyedRgb, opacity * 0.04));
        ctx.fillStyle = gGrad;
        ctx.fill();
      }
      ctx.restore();
      return;
    }

    var paperWhite = { r: 251, g: 247, b: 238 };

    // --- 第1層: 紙の重なり落ち影（2.2D レイヤー感） ---
    // ※ 外周へ広がりすぎないコンパクトな shadowBlur・控えめアルファを厳守
    var shadowOffX = (0.75 + z * 0.75) * scaleAvg;
    var shadowOffY = (0.95 + z * 0.90) * scaleAvg;
    var shadowBlurPx = clamp((1.0 + z * 0.95) * scaleAvg, 1.4, 5.2);
    var shadowAlpha = opacity * (0.14 + z * 0.08);

    ctx.save();
    if (tracePolygonPath(ctx, fringePts)) {
      ctx.shadowColor = 'rgba(44, 31, 18, ' + shadowAlpha.toFixed(4) + ')';
      ctx.shadowOffsetX = shadowOffX;
      ctx.shadowOffsetY = shadowOffY;
      ctx.shadowBlur = shadowBlurPx;
      // 本体下の白い楮ちぎり断面フリンジ（これが黒線なしでパーツ同士をくっきり分離する）
      ctx.fillStyle = rgbaStr(paperWhite, opacity * 0.92);
      ctx.fill();
    }
    ctx.restore();

    // --- 第2層: ちぎり断面から外へ飛び出す白い楮の極細繊維毛（毛羽立ち） ---
    if (wisps.length > 0) {
      ctx.save();
      ctx.lineCap = 'round';
      for (var w = 0; w < wisps.length; w++) {
        var wp = wisps[w];
        ctx.strokeStyle = rgbaStr(paperWhite, opacity * wp.a);
        ctx.lineWidth = wp.w;
        ctx.beginPath();
        ctx.moveTo(wp.x0, wp.y0);
        ctx.quadraticCurveTo(wp.cx, wp.cy, wp.x1, wp.y1);
        ctx.stroke();
      }
      ctx.restore();
    }

    // --- 第3層: 染め和紙本体（ちぎり輪郭クリップ内部のみに描画） ---
    ctx.save();
    if (!tracePolygonPath(ctx, tornPts)) {
      ctx.restore();
      return;
    }
    ctx.clip();

    // 3a) 板締め染め・ぼかし染めの柔らかなベースグラデーション
    var litDye = mixRgb(shiftColor(dyedRgb, -5, -0.04, 0.11), paperWhite, 0.22);
    var deepDye = shiftColor(shadeRgb, 6, 0.04, -0.07);
    var gradAngle = Number.isFinite(shape.textureAngle) ? shape.textureAngle * 0.35 + 0.65 : 0.78;
    var gx0 = bounds.cx - Math.cos(gradAngle) * bounds.radius * 0.95;
    var gy0 = bounds.cy - Math.sin(gradAngle) * bounds.radius * 0.95;
    var gx1 = bounds.cx + Math.cos(gradAngle) * bounds.radius * 0.95;
    var gy1 = bounds.cy + Math.sin(gradAngle) * bounds.radius * 0.95;

    var baseGrad = ctx.createLinearGradient(gx0, gy0, gx1, gy1);
    baseGrad.addColorStop(0, rgbaStr(litDye, opacity));
    baseGrad.addColorStop(0.50, rgbaStr(dyedRgb, opacity));
    baseGrad.addColorStop(1, rgbaStr(deepDye, opacity));
    ctx.fillStyle = baseGrad;
    ctx.fillRect(bounds.minX - 2, bounds.minY - 2, bounds.w + 4, bounds.h + 4);

    // 3b) 手染め和紙の色むら（にじみ染めブロブ）
    var blotches = bounds.radius > 14 ? 3 : 2;
    for (var b = 0; b < blotches; b++) {
      var bx = bounds.minX + bounds.w * (0.16 + rng() * 0.68);
      var by = bounds.minY + bounds.h * (0.16 + rng() * 0.68);
      var br = bounds.radius * (0.36 + rng() * 0.44);
      var bCol = b % 2 === 0
        ? shiftColor(dyedRgb, -9, 0.06, 0.10)
        : shiftColor(shadeRgb, 9, 0.05, -0.09);
      var bGrad = ctx.createRadialGradient(bx, by, br * 0.06, bx, by, br);
      bGrad.addColorStop(0, rgbaStr(bCol, opacity * 0.28));
      bGrad.addColorStop(0.7, rgbaStr(bCol, opacity * 0.10));
      bGrad.addColorStop(1, rgbaStr(bCol, 0));
      ctx.fillStyle = bGrad;
      ctx.fillRect(bounds.minX - 2, bounds.minY - 2, bounds.w + 4, bounds.h + 4);
    }

    // 3c) 材質別の和紙ディテール
    drawChigirieMaterialDetail(ctx, shape, bounds, dyedRgb, shadeRgb, rng);

    // 3d) パーツごとにオフセットをずらして貼る手漉き紙目＋雲竜繊維（別々の紙片感）
    var patOffX = ((seed & 255) / 255) * logicalTileSize;
    var patOffY = (((seed >>> 8) & 255) / 255) * logicalTileSize;

    if (textures && textures.grainCanvas) {
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.globalAlpha = 0.62;
      drawTiled(ctx, textures.grainCanvas, bounds.minX - 2, bounds.minY - 2, bounds.maxX + 2, bounds.maxY + 2, logicalTileSize, patOffX, patOffY);
      ctx.restore();
    }

    if (textures && textures.unryuCanvas) {
      ctx.save();
      ctx.globalAlpha = 0.92;
      drawTiled(ctx, textures.unryuCanvas, bounds.minX - 2, bounds.minY - 2, bounds.maxX + 2, bounds.maxY + 2, logicalTileSize * 0.9, patOffX * 1.3, patOffY * 0.8);
      ctx.restore();
    }

    // 3e) 和紙の紙厚エッジ表現（内縁の極細ハイライト＆ぼかし白縁でちぎり馴染み）
    tracePolygonPath(ctx, tornPts);
    ctx.strokeStyle = rgbaStr(paperWhite, opacity * 0.34);
    ctx.lineWidth = clamp(bounds.radius * 0.032, 0.7, 1.45);
    ctx.lineJoin = 'round';
    ctx.stroke();

    // 右下内縁のごく淡い紙の陰影
    ctx.save();
    ctx.translate(-0.75, -0.85);
    tracePolygonPath(ctx, tornPts);
    ctx.strokeStyle = rgbaStr(shiftColor(deepDye, 0, 0.06, -0.16), opacity * 0.18);
    ctx.lineWidth = clamp(bounds.radius * 0.045, 0.9, 1.8);
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  // 和紙ちぎり絵のポリライン：「細くちぎって貼った色和紙テープ／こより紐」表現
  function renderChigirieRibbon(ctx, shape, seed, noiseTables, scaleAvg) {
    var opacity = clamp(shape.opacity == null ? 1 : shape.opacity, 0, 1);
    if (opacity <= 0.01) return;

    var samples = resampleCurve(shape.points, false, 2.4, 68);
    var n = samples.length;
    if (n < 2) return;

    var baseW = Math.max(0.85, (shape.strokeWidth || 1.6) * 1.15);
    var taper = Array.isArray(shape.taper) && shape.taper.length >= 2 ? shape.taper : [0.45, 0.35];
    var rawCol = parseColor(shape.stroke, '#5c4b3b');
    var tapeCol = toWashiDyeColor(rawCol, shape.material || 'cloth');
    var tapeHi = mixRgb(tapeCol, { r: 252, g: 248, b: 238 }, 0.38);
    var paperWhite = { r: 251, g: 247, b: 238 };
    var rng = createRng(seed ^ 0x2277a1);
    var seedOff = (seed & 1023) * 0.17;

    var leftTape = new Array(n);
    var rightTape = new Array(n);
    var leftFringe = new Array(n);
    var rightFringe = new Array(n);

    for (var i = 0; i < n; i++) {
      var prev = samples[Math.max(0, i - 1)];
      var curr = samples[i];
      var next = samples[Math.min(n - 1, i + 1)];
      var tx = next.x - prev.x;
      var ty = next.y - prev.y;
      var len = Math.hypot(tx, ty) || 1;
      var nx = -ty / len;
      var ny = tx / len;

      var u = curr.u;
      var prof = 1.0;
      if (u < 0.14) prof = lerp(clamp(taper[0], 0.32, 1.1), 1.0, smoothstep(u / 0.14));
      else if (u > 0.86) prof = lerp(1.0, clamp(taper[1], 0.28, 1.1), smoothstep((u - 0.86) / 0.14));

      var nL = (valueNoise2D(curr.x * 0.26 + seedOff, curr.y * 0.26, noiseTables) - 0.5) * 0.55;
      var nR = (valueNoise2D(curr.x * 0.26 - seedOff, curr.y * 0.26 + 9.1, noiseTables) - 0.5) * 0.55;
      var halfW = Math.max(0.45, baseW * prof * 0.5);
      var wL = Math.max(0.32, halfW * (1 + nL + (rng() - 0.5) * 0.22));
      var wR = Math.max(0.32, halfW * (1 + nR + (rng() - 0.5) * 0.22));
      var fPad = clamp(baseW * 0.28, 0.32, 0.72);

      leftTape[i] = [curr.x + nx * wL, curr.y + ny * wL];
      rightTape[i] = [curr.x - nx * wR, curr.y - ny * wR];
      leftFringe[i] = [curr.x + nx * (wL + fPad), curr.y + ny * (wL + fPad)];
      rightFringe[i] = [curr.x - nx * (wR + fPad), curr.y - ny * (wR + fPad)];
    }

    function traceRibbon(lArr, rArr) {
      ctx.beginPath();
      ctx.moveTo(lArr[0][0], lArr[0][1]);
      for (var a = 1; a < n; a++) ctx.lineTo(lArr[a][0], lArr[a][1]);
      for (var b = n - 1; b >= 0; b--) ctx.lineTo(rArr[b][0], rArr[b][1]);
      ctx.closePath();
    }

    // 1) 細テープのコンパクトな紙厚落ち影＋白いちぎり和紙フチ
    ctx.save();
    traceRibbon(leftFringe, rightFringe);
    ctx.shadowColor = 'rgba(44, 31, 18, ' + (opacity * 0.16).toFixed(4) + ')';
    ctx.shadowOffsetX = 0.85 * scaleAvg;
    ctx.shadowOffsetY = 1.05 * scaleAvg;
    ctx.shadowBlur = clamp(1.3 * scaleAvg, 1.2, 4.0);
    ctx.fillStyle = rgbaStr(paperWhite, opacity * 0.88);
    ctx.fill();
    ctx.restore();

    // 2) 草木染め和紙テープ本体
    ctx.save();
    traceRibbon(leftTape, rightTape);
    ctx.fillStyle = rgbaStr(tapeCol, opacity * 0.96);
    ctx.fill();

    // 3) こより紐・細和紙の中央ハイライト繊維筋
    ctx.strokeStyle = rgbaStr(tapeHi, opacity * 0.42);
    ctx.lineWidth = Math.max(0.32, baseW * 0.24);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(samples[0].x, samples[0].y);
    for (var s = 1; s < n; s++) {
      ctx.lineTo(samples[s].x, samples[s].y);
    }
    ctx.stroke();
    ctx.restore();
  }

  // 画風 ⑤ 初期化
  function initChigirie(options) {
    var opts = options || {};
    var t0 = nowMs();
    if (opts.force === true) {
      chigirieCache = null;
    }
    if (!chigirieCache) {
      var noiseTables = getSharedNoise();
      var textures = buildChigirieTextures(noiseTables, opts);
      chigirieCache = {
        noise: noiseTables,
        textures: textures
      };
    }
    var initMs = nowMs() - t0;
    return {
      ok: true,
      initMs: Number(initMs.toFixed(3)),
      backend: 'Canvas 2D Procedural Washi Chigirie'
    };
  }

  // 画風 ⑤ 描画
  function renderChigirieScene(sceneDoc, options) {
    var opts = options || {};
    if (!chigirieCache) {
      initChigirie(opts);
    } else if (!chigirieCache.textures && (typeof opts.createCanvas === 'function' || typeof document !== 'undefined')) {
      // Node で init 後にモック createCanvas を渡された場合もテクスチャを補完
      chigirieCache.textures = buildChigirieTextures(chigirieCache.noise, opts);
    }

    var tStart = nowMs();
    var size = clamp(Math.round(opts.size || 512), 32, 2048);
    var exportDataUrl = opts.exportDataUrl !== false;

    var colorCanvas = createCanvasElement(size, size, opts);
    var inkCanvas = createCanvasElement(size, size, opts);
    if (!colorCanvas || !inkCanvas) {
      throw new Error('Canvas を生成できない環境です（document または options.createCanvas が必要です）');
    }

    var colorCtx = colorCanvas.getContext('2d');
    var inkCtx = inkCanvas.getContext('2d');
    if (!colorCtx || !inkCtx) {
      throw new Error('Canvas 2D コンテキストを取得できませんでした');
    }

    // 背景は必ず完全透過でクリア
    colorCtx.clearRect(0, 0, size, size);
    inkCtx.clearRect(0, 0, size, size);

    var doc = sceneDoc || {};
    var docW = doc.width > 0 ? doc.width : LOGICAL_SIZE;
    var docH = doc.height > 0 ? doc.height : LOGICAL_SIZE;
    var scaleX = size / docW;
    var scaleY = size / docH;
    var scaleAvg = (scaleX + scaleY) * 0.5;
    var sceneKey = String(doc.key || 'scene');
    var shapes = Array.isArray(doc.shapes) ? doc.shapes : [];
    var noiseTables = chigirieCache.noise;
    var textures = chigirieCache.textures;
    var logicalTileSize = docW * 0.58;
    var inkDeepRgb = parseColor(INK_COLOR_DEEP, INK_COLOR_DEEP);

    colorCtx.save();
    colorCtx.scale(scaleX, scaleY);

    inkCtx.save();
    inkCtx.scale(scaleX, scaleY);

    for (var i = 0; i < shapes.length; i++) {
      var shape = shapes[i];
      if (!shape || !Array.isArray(shape.points) || shape.points.length < 2) continue;
      var seed = hashString('chigirie::' + sceneKey + '::' + (shape.id || ('shape_' + i)));

      if (shape.kind === 'polygon') {
        if (shape.points.length < 3) continue;
        var geom = buildTornWashiGeometry(shape.points, seed, shape.maxRadius, noiseTables);

        // カラーレイヤー：黒輪郭線ゼロの和紙ちぎり絵パーツ
        renderChigiriePolygon(colorCtx, shape, geom, seed, textures, logicalTileSize, scaleAvg);

        // 墨レイヤー：メタボール変身用シルエット輪郭＋骨格芯線
        renderInkPolygonCommon(inkCtx, shape, geom.tornPts, seed, noiseTables, false);
      } else if (shape.kind === 'polyline') {
        // カラーレイヤー：細くちぎって貼った色和紙テープ／こより紐
        renderChigirieRibbon(colorCtx, shape, seed, noiseTables, scaleAvg);

        // 墨レイヤー：glow 以外を濃墨毛筆線で描画
        if (shape.inkRole !== 'glow') {
          var lineOpacity = clamp(shape.opacity == null ? 1 : shape.opacity, 0, 1);
          if (lineOpacity > 0.01) {
            var lineW = Math.max(0.5, shape.strokeWidth || 1.7);
            var inkMult = shape.inkRole === 'detail' ? 1.22 : 1.35;
            drawCalligraphyStroke(inkCtx, shape.points, {
              closed: false,
              width: lineW * inkMult,
              colorRgb: inkDeepRgb,
              opacity: (shape.inkRole === 'detail' ? 0.86 : 0.96) * lineOpacity,
              taper: Array.isArray(shape.taper) ? shape.taper : [0.35, 0.22],
              seed: seed ^ 0x9bdf,
              noiseTables: noiseTables,
              archaic: false,
              bristles: 2
            });
          }
        }
      }
    }

    // 全体仕上げ（墨レイヤー）：和紙の繊維目によるごく軽い墨かすれ
    if (textures && textures.toothCanvas) {
      inkCtx.save();
      inkCtx.globalCompositeOperation = 'destination-out';
      inkCtx.globalAlpha = 0.50;
      drawTiled(inkCtx, textures.toothCanvas, 0, 0, docW, docH, logicalTileSize);
      inkCtx.restore();
    }

    colorCtx.restore();
    inkCtx.restore();

    var renderMs = nowMs() - tStart;
    var colorDataUrl = '';
    var inkDataUrl = '';
    if (exportDataUrl && typeof colorCanvas.toDataURL === 'function' && typeof inkCanvas.toDataURL === 'function') {
      colorDataUrl = colorCanvas.toDataURL('image/png');
      inkDataUrl = inkCanvas.toDataURL('image/png');
    }
    var totalMs = nowMs() - tStart;

    return {
      renderMs: Number(renderMs.toFixed(3)),
      totalMs: Number(totalMs.toFixed(3)),
      size: size,
      colorCanvas: colorCanvas,
      inkCanvas: inkCanvas,
      colorDataUrl: colorDataUrl,
      inkDataUrl: inkDataUrl,
      inkBBox: doc.inkBBox || null
    };
  }

  /* ==========================================================================
   * 画風 ⑥：古代壁画・鉱物顔料風（id: 'ancient_mural'）
   * ========================================================================== */

  // 古代東洋天然鉱物顔料（岩絵具）アンカーパレット
  var MINERAL_PALETTE = {
    cinnabar: { r: 184, g: 58, b: 38 },    // 朱砂・辰砂（深い朱赤）
    minium: { r: 198, g: 94, b: 48 },      // 丹・鉛丹（古代朱橙）
    ochre: { r: 198, g: 148, b: 64 },      // 雄黄・黄土（重厚な黄金土）
    goldMud: { r: 204, g: 162, b: 74 },    // 金泥（古色金）
    malachite: { r: 64, g: 118, b: 88 },   // 緑青・孔雀石
    byakuroku: { r: 122, g: 158, b: 126 }, // 白緑（明るい岩緑青）
    azurite: { r: 48, g: 86, b: 120 },     // 群青・藍銅鉱
    hanada: { r: 92, g: 126, b: 148 },     // 縹・浅葱岩絵具
    taisha: { r: 138, g: 84, b: 54 },      // 代赭・赤土
    taishaDark: { r: 86, g: 52, b: 34 },   // 暗代赭
    skinOchre: { r: 214, g: 188, b: 150 }, // 胡粉混じり黄土（古代壁画の肌）
    gofun: { r: 228, g: 216, b: 190 },     // 胡粉（経年貝殻白）
    soot: { r: 35, g: 30, b: 25 }          // 松煙煤墨
  };

  // 現代デジタル原色を古代東洋鉱物顔料トーンへ自動マッピング
  function toMineralPigment(rgb, material) {
    var hsl = rgbToHsl(rgb);
    var h = hsl.h;
    var s = hsl.s;
    var l = hsl.l;

    // 1) 無彩色・低彩度（白〜灰〜黒）は胡粉〜古漆喰〜松煙煤墨へ
    if (s < 0.14) {
      if (l > 0.72) {
        return mixRgb(rgb, MINERAL_PALETTE.gofun, 0.72);
      }
      if (l < 0.25) {
        return mixRgb(rgb, MINERAL_PALETTE.soot, 0.76);
      }
      return mixRgb(rgb, mixRgb(MINERAL_PALETTE.gofun, MINERAL_PALETTE.soot, 1 - l), 0.65);
    }

    // 2) 材質優先の鉱物ターゲット決定
    var target = null;
    var strength = 0.58;

    if (material === 'skin') {
      target = MINERAL_PALETTE.skinOchre;
      strength = 0.62;
    } else if (material === 'hair') {
      target = MINERAL_PALETTE.soot;
      strength = 0.72;
    } else if (material === 'gold' || material === 'beak') {
      target = l > 0.74 ? MINERAL_PALETTE.gofun : MINERAL_PALETTE.goldMud;
      strength = 0.64;
    } else if (material === 'wood') {
      target = l < 0.42 ? MINERAL_PALETTE.taishaDark : MINERAL_PALETTE.taisha;
      strength = 0.65;
    } else if (material === 'flame' || material === 'ember') {
      if (l > 0.80) {
        target = mixRgb(MINERAL_PALETTE.gofun, MINERAL_PALETTE.ochre, 0.45);
        strength = 0.56;
      } else if (h < 18 || h >= 340) {
        target = MINERAL_PALETTE.cinnabar;
        strength = 0.66;
      } else if (h < 38) {
        target = MINERAL_PALETTE.minium;
        strength = 0.62;
      } else {
        target = MINERAL_PALETTE.ochre;
        strength = 0.60;
      }
    } else {
      // 色相環ベースで最適鉱物顔料へ自動マッピング
      if (h < 18 || h >= 342) {
        target = MINERAL_PALETTE.cinnabar;
        strength = 0.64;
      } else if (h < 36) {
        // 茶系は代赭、鮮やかな橙は丹
        target = (s < 0.52 || l < 0.48) ? MINERAL_PALETTE.taisha : MINERAL_PALETTE.minium;
        strength = 0.62;
      } else if (h < 68) {
        target = l > 0.76 ? mixRgb(MINERAL_PALETTE.gofun, MINERAL_PALETTE.ochre, 0.35) : MINERAL_PALETTE.ochre;
        strength = 0.62;
      } else if (h < 168) {
        target = l > 0.58 ? MINERAL_PALETTE.byakuroku : MINERAL_PALETTE.malachite;
        strength = 0.64;
      } else if (h < 252) {
        target = l > 0.60 ? MINERAL_PALETTE.hanada : MINERAL_PALETTE.azurite;
        strength = 0.66;
      } else {
        // 紫〜臙脂系は古代の蘇芳・紫土トーン
        target = { r: 122, g: 68, b: 84 };
        strength = 0.60;
      }
    }

    // 元の明暗差を活かしつつ岩絵具の落ち着いた彩度・重厚な明度帯へ整える
    var blended = mixRgb(rgb, target, strength);
    var bhsl = rgbToHsl(blended);
    var finalS = clamp(bhsl.s * 0.84, 0.12, 0.68);
    var finalL = clamp(lerp(bhsl.l, l, 0.28) * 0.94, 0.15, 0.86);
    var mineral = hslToRgb(bhsl.h, finalS, finalL);
    // ごくわずかに古漆喰の温かみを混ぜて経年感を統一
    return mixRgb(mineral, MINERAL_PALETTE.gofun, 0.06);
  }

  // 事前生成テクスチャ（鉱物結晶グレイン・岩絵具スペックル・時代クラック網目・石肌かすれ）
  function buildMuralTextures(noiseTables, options) {
    var tile = TILE_SIZE;
    var grainCanvas = createCanvasElement(tile, tile, options);
    var speckleCanvas = createCanvasElement(tile, tile, options);
    var crackCanvas = createCanvasElement(tile, tile, options);
    var stoneToothCanvas = createCanvasElement(tile, tile, options);
    if (!grainCanvas || !speckleCanvas || !crackCanvas || !stoneToothCanvas) {
      return null;
    }

    var gCtx = grainCanvas.getContext('2d');
    var sCtx = speckleCanvas.getContext('2d');
    var cCtx = crackCanvas.getContext('2d');
    var tCtx = stoneToothCanvas.getContext('2d');
    if (!gCtx || !sCtx || !cCtx || !tCtx) {
      return null;
    }

    // 1) 岩絵具の粗い鉱物粒子グレイン＋漆喰石肌（multiply 用 184..255）＆石肌かすれマスク
    if (typeof gCtx.createImageData === 'function' && typeof gCtx.putImageData === 'function') {
      var gImg = gCtx.createImageData(tile, tile);
      var gData = gImg.data;
      var tImg = tCtx.createImageData(tile, tile);
      var tData = tImg.data;
      var inv = 1 / tile;
      var pRng = createRng(0x4d555241);

      for (var y = 0; y < tile; y++) {
        var ny = y * inv;
        for (var x = 0; x < tile; x++) {
          var nx = x * inv;
          var nPlaster = tileNoise2D(nx * 6, ny * 6, 6, noiseTables);
          var nStone = tileNoise2D(nx * 18, ny * 18, 18, noiseTables);
          var nCrystal = tileNoise2D(nx * 56, ny * 56, 56, noiseTables);
          var micro = pRng(); // 鉱物粒子の鋭いざらつき
          var combined = nPlaster * 0.28 + nStone * 0.30 + nCrystal * 0.24 + micro * 0.18;

          var lum = clamp(Math.round(182 + combined * 73), 178, 255);
          var idx = (y * tile + x) * 4;
          gData[idx] = lum;
          gData[idx + 1] = clamp(lum - 4, 174, 255);
          gData[idx + 2] = clamp(lum - 11, 168, 255);
          gData[idx + 3] = 255;

          // 拓本・石壁風の粗い墨抜けマスク（0..48）
          var pore = (nStone * 0.55 + nCrystal * 0.45);
          var tooth = pore > 0.59 ? Math.round((pore - 0.59) / 0.41 * 48) : 0;
          tData[idx] = 0;
          tData[idx + 1] = 0;
          tData[idx + 2] = 0;
          tData[idx + 3] = clamp(tooth, 0, 50);
        }
      }
      gCtx.putImageData(gImg, 0, 0);
      tCtx.putImageData(tImg, 0, 0);
    }

    // 2) 岩絵具の鉱物粒子・石英微光・古色パティナ斑（透過ベース）
    sCtx.clearRect(0, 0, tile, tile);
    var sRng = createRng(0x524f434b);

    // 2a) 経年の風化・漆喰しみ斑（ごく淡い暖灰〜暗土）
    for (var p = 0; p < 46; p++) {
      var px = sRng() * tile;
      var py = sRng() * tile;
      var pr = 4 + sRng() * 14;
      var isChalk = sRng() > 0.46;
      sCtx.fillStyle = isChalk
        ? 'rgba(232,218,188,' + (0.04 + sRng() * 0.06).toFixed(4) + ')'
        : 'rgba(62,48,34,' + (0.04 + sRng() * 0.06).toFixed(4) + ')';
      for (var ox = -1; ox <= 1; ox++) {
        for (var oy = -1; oy <= 1; oy++) {
          var tx = px + ox * tile;
          var ty = py + oy * tile;
          if (tx >= -pr && tx <= tile + pr && ty >= -pr && ty <= tile + pr) {
            sCtx.beginPath();
            sCtx.arc(tx, ty, pr, 0, Math.PI * 2);
            sCtx.fill();
          }
        }
      }
    }

    // 2b) 砕いた鉱物結晶の細かな明暗スペックル粒子（胡粉・雲母・酸化鉄粒）
    for (var d = 0; d < 460; d++) {
      var dx = sRng() * tile;
      var dy = sRng() * tile;
      var dr = 0.55 + sRng() * 1.45;
      var kind = sRng();
      if (kind < 0.44) {
        // 暗い鉱物粒・石壁の微細孔
        sCtx.fillStyle = 'rgba(42,32,22,' + (0.10 + sRng() * 0.14).toFixed(4) + ')';
      } else if (kind < 0.84) {
        // 胡粉・石粒のマット明粒
        sCtx.fillStyle = 'rgba(236,224,196,' + (0.10 + sRng() * 0.14).toFixed(4) + ')';
      } else {
        // 雲母・金鉱の微細なきらめき粒
        sCtx.fillStyle = 'rgba(246,228,176,' + (0.16 + sRng() * 0.18).toFixed(4) + ')';
      }
      sCtx.fillRect(dx, dy, dr, dr * (0.75 + sRng() * 0.5));
    }

    // 3) 時代クラック（シームレス風化ひび割れ網目＋胡粉下地覗き・透過ベース）
    cCtx.clearRect(0, 0, tile, tile);
    var cRng = createRng(0x43524143);
    cCtx.lineCap = 'round';
    cCtx.lineJoin = 'round';

    // 18 本の屈曲・分岐する繊細な古色ひび割れをシームレスラップ描画
    for (var c = 0; c < 18; c++) {
      var cx0 = cRng() * tile;
      var cy0 = cRng() * tile;
      var cAng = cRng() * Math.PI * 2;
      var segs = 5 + Math.floor(cRng() * 6);
      var pts = [[cx0, cy0]];
      var curX = cx0;
      var curY = cy0;

      for (var s = 0; s < segs; s++) {
        cAng += (cRng() - 0.5) * 0.95;
        var segLen = 9 + cRng() * 18;
        curX += Math.cos(cAng) * segLen;
        curY += Math.sin(cAng) * segLen;
        pts.push([curX, curY]);
      }

      // 分岐する小枝クラック
      var branchPts = null;
      if (pts.length > 3 && cRng() > 0.35) {
        var bIdx = 1 + Math.floor(cRng() * (pts.length - 2));
        var bx = pts[bIdx][0];
        var by = pts[bIdx][1];
        var bAng = cAng + (cRng() > 0.5 ? 1 : -1) * (0.55 + cRng() * 0.75);
        branchPts = [[bx, by]];
        for (var bs = 0; bs < 3; bs++) {
          bAng += (cRng() - 0.5) * 0.7;
          bx += Math.cos(bAng) * (6 + cRng() * 11);
          by += Math.sin(bAng) * (6 + cRng() * 11);
          branchPts.push([bx, by]);
        }
      }

      var crackW = 0.55 + cRng() * 0.65;
      var crackAlpha = 0.24 + cRng() * 0.20;

      for (var wx = -1; wx <= 1; wx++) {
        for (var wy = -1; wy <= 1; wy++) {
          var ox2 = wx * tile;
          var oy2 = wy * tile;
          // 範囲外スキップ
          var anyIn = false;
          for (var pi = 0; pi < pts.length; pi++) {
            var qx = pts[pi][0] + ox2;
            var qy = pts[pi][1] + oy2;
            if (qx >= -18 && qx <= tile + 18 && qy >= -18 && qy <= tile + 18) {
              anyIn = true;
              break;
            }
          }
          if (!anyIn) continue;

          // ひびの縁に極薄く覗く古漆喰・胡粉の明るい段差
          cCtx.strokeStyle = 'rgba(232,218,186,' + (crackAlpha * 0.68).toFixed(4) + ')';
          cCtx.lineWidth = crackW + 0.55;
          cCtx.beginPath();
          cCtx.moveTo(pts[0][0] + ox2 + 0.65, pts[0][1] + oy2 + 0.65);
          for (var k1 = 1; k1 < pts.length; k1++) {
            cCtx.lineTo(pts[k1][0] + ox2 + 0.65, pts[k1][1] + oy2 + 0.65);
          }
          cCtx.stroke();

          // 暗い古色ひび割れ溝本体
          cCtx.strokeStyle = 'rgba(34,25,18,' + crackAlpha.toFixed(4) + ')';
          cCtx.lineWidth = crackW;
          cCtx.beginPath();
          cCtx.moveTo(pts[0][0] + ox2, pts[0][1] + oy2);
          for (var k2 = 1; k2 < pts.length; k2++) {
            cCtx.lineTo(pts[k2][0] + ox2, pts[k2][1] + oy2);
          }
          cCtx.stroke();

          if (branchPts) {
            cCtx.strokeStyle = 'rgba(34,25,18,' + (crackAlpha * 0.78).toFixed(4) + ')';
            cCtx.lineWidth = Math.max(0.42, crackW * 0.75);
            cCtx.beginPath();
            cCtx.moveTo(branchPts[0][0] + ox2, branchPts[0][1] + oy2);
            for (var bk = 1; bk < branchPts.length; bk++) {
              cCtx.lineTo(branchPts[bk][0] + ox2, branchPts[bk][1] + oy2);
            }
            cCtx.stroke();
          }
        }
      }
    }

    return {
      grainCanvas: grainCanvas,
      speckleCanvas: speckleCanvas,
      crackCanvas: crackCanvas,
      stoneToothCanvas: stoneToothCanvas
    };
  }

  // 古代壁画の風化輪郭（石肌の手描き感＋ごくわずかな顔料剥落凹凸）
  function buildMuralPolygon(points, seed, maxRadius, noiseTables) {
    var n = points.length;
    if (n < 3) return points;

    var count = n;
    if (Math.hypot(points[n - 1][0] - points[0][0], points[n - 1][1] - points[0][1]) < 0.05 && n > 3) {
      count = n - 1;
    }

    var bounds = computeBounds(points);
    var baseAmp = clamp((maxRadius || bounds.radius * 0.28) * 0.055, 0.30, 1.25);
    if (bounds.w < 10 && bounds.h < 10) baseAmp *= 0.35;

    var seedOffX = (seed & 1023) * 0.163;
    var seedOffY = ((seed >>> 10) & 1023) * 0.227;
    var out = new Array(count);

    for (var i = 0; i < count; i++) {
      var prev = points[(i - 1 + count) % count];
      var curr = points[i];
      var next = points[(i + 1) % count];
      var dx = next[0] - prev[0];
      var dy = next[1] - prev[1];
      var len = Math.hypot(dx, dy) || 1;
      var nx = -dy / len;
      var ny = dx / len;

      var n1 = valueNoise2D(curr[0] * 0.085 + seedOffX, curr[1] * 0.085 + seedOffY, noiseTables) - 0.5;
      var n2 = valueNoise2D(curr[0] * 0.24 - seedOffY, curr[1] * 0.24 + seedOffX, noiseTables) - 0.5;
      var disp = (n1 * 1.25 + n2 * 0.65) * baseAmp;
      out[i] = [curr[0] + nx * disp, curr[1] + ny * disp];
    }
    return out;
  }

  // 古代壁画・彩色漆絵の材質別ディテール（クリップ内）
  function drawMuralMaterialDetail(ctx, shape, bounds, minRgb, shadeRgb, rng) {
    var mat = shape.material || 'cloth';
    var angle = Number.isFinite(shape.textureAngle) ? shape.textureAngle : 0;
    var cosA = Math.cos(angle);
    var sinA = Math.sin(angle);
    var perpX = -sinA;
    var perpY = cosA;
    var scaleHint = clamp(Math.sqrt(bounds.w * bounds.h) / 48, 0.35, 1.7);

    ctx.save();
    ctx.lineCap = 'round';

    if (mat === 'wood') {
      // 漢代漆絵・壁画風の重厚な樹皮筋と代赭・煤の節目
      var barkDark = mixRgb(shadeRgb, MINERAL_PALETTE.soot, 0.42);
      var barkLight = mixRgb(minRgb, MINERAL_PALETTE.gofun, 0.26);
      var lines = clamp(Math.round(5 + scaleHint * 6), 4, 13);
      for (var i = 0; i < lines; i++) {
        var frac = (i + 0.5) / lines - 0.5;
        var off = frac * bounds.radius * 1.5 + (rng() - 0.5) * 2.4;
        var mx = bounds.cx + perpX * off;
        var my = bounds.cy + perpY * off;
        var span = bounds.radius * 1.05;
        ctx.strokeStyle = rgbaStr(i % 3 === 0 ? barkLight : barkDark, i % 3 === 0 ? 0.24 : 0.30);
        ctx.lineWidth = (0.9 + rng() * 1.2) * clamp(scaleHint, 0.6, 1.25);
        ctx.beginPath();
        ctx.moveTo(mx - cosA * span, my - sinA * span);
        ctx.quadraticCurveTo(
          mx + perpX * (rng() - 0.5) * 4.5,
          my + perpY * (rng() - 0.5) * 4.5,
          mx + cosA * span,
          my + sinA * span
        );
        ctx.stroke();
      }
    } else if (mat === 'foliage') {
      // 緑青・白緑の岩絵具点描斑＋古壁画の装飾葉脈
      var lightMal = mixRgb(minRgb, MINERAL_PALETTE.byakuroku, 0.45);
      var darkMal = mixRgb(shadeRgb, MINERAL_PALETTE.soot, 0.28);
      var dabs = clamp(Math.round(8 + scaleHint * 10), 6, 20);
      for (var d = 0; d < dabs; d++) {
        var dx = bounds.minX + rng() * bounds.w;
        var dy = bounds.minY + rng() * bounds.h;
        var rad = (2.2 + rng() * 4.6) * clamp(scaleHint, 0.6, 1.25);
        var isLit = ((dx - bounds.minX) / bounds.w + (dy - bounds.minY) / bounds.h) < 0.92;
        ctx.fillStyle = rgbaStr(isLit ? lightMal : darkMal, 0.24);
        ctx.beginPath();
        ctx.ellipse(dx, dy, rad, rad * 0.68, angle + (rng() - 0.5) * 0.8, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (mat === 'flame' || mat === 'ember') {
      // 古代漆絵の雲気・火焔文を思わせる雄黄〜金泥の内芯光
      var goldCore = mixRgb(MINERAL_PALETTE.gofun, MINERAL_PALETTE.goldMud, 0.55);
      var gx = bounds.cx;
      var gy = bounds.minY + bounds.h * 0.62;
      var gr = Math.max(bounds.w, bounds.h) * 0.62;
      var fg = ctx.createRadialGradient(gx, gy, gr * 0.06, gx, gy, gr);
      fg.addColorStop(0, rgbaStr(goldCore, 0.54));
      fg.addColorStop(0.48, rgbaStr(MINERAL_PALETTE.ochre, 0.26));
      fg.addColorStop(1, rgbaStr(MINERAL_PALETTE.cinnabar, 0));
      ctx.fillStyle = fg;
      ctx.fillRect(bounds.minX, bounds.minY, bounds.w, bounds.h);

      // 朱砂・金泥の装飾的なうねり火筋
      var streaks = clamp(Math.round(3 + scaleHint * 3), 3, 7);
      for (var f = 0; f < streaks; f++) {
        var sx = bounds.minX + bounds.w * (0.22 + rng() * 0.56);
        var sy = bounds.maxY - bounds.h * (0.12 + rng() * 0.22);
        var ex = sx + (bounds.cx - sx) * 0.35 + (rng() - 0.5) * 7;
        var ey = bounds.minY + bounds.h * (0.12 + rng() * 0.28);
        ctx.strokeStyle = rgbaStr(f % 2 === 0 ? goldCore : MINERAL_PALETTE.cinnabar, 0.32);
        ctx.lineWidth = (1.0 + rng() * 1.3) * clamp(scaleHint, 0.55, 1.15);
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo((sx + ex) * 0.5 + (rng() - 0.5) * 8, (sy + ey) * 0.5, ex, ey);
        ctx.stroke();
      }
    } else if (mat === 'feather') {
      // 古代壁画の瑞鳥・鳳凰風の整然とした羽弁と金泥・胡粉の羽軸
      var shaftCol = mixRgb(MINERAL_PALETTE.gofun, MINERAL_PALETTE.goldMud, 0.35);
      var barbDark = mixRgb(shadeRgb, MINERAL_PALETTE.soot, 0.36);
      ctx.strokeStyle = rgbaStr(shaftCol, 0.38);
      ctx.lineWidth = Math.max(0.85, 1.25 * scaleHint);
      ctx.beginPath();
      ctx.moveTo(bounds.cx - cosA * bounds.radius * 0.82, bounds.cy - sinA * bounds.radius * 0.82);
      ctx.lineTo(bounds.cx + cosA * bounds.radius * 0.82, bounds.cy + sinA * bounds.radius * 0.82);
      ctx.stroke();

      var barbs = clamp(Math.round(7 + scaleHint * 8), 6, 18);
      for (var k = 0; k < barbs; k++) {
        var along = ((k + 0.5) / barbs - 0.5) * bounds.radius * 1.45;
        var side = k % 2 === 0 ? 1 : -1;
        var bx = bounds.cx + cosA * along;
        var by = bounds.cy + sinA * along;
        var bAng = angle + side * 0.38;
        var bLen = (3.8 + rng() * 7.0) * clamp(scaleHint, 0.55, 1.2);
        ctx.strokeStyle = rgbaStr(k % 3 === 0 ? shaftCol : barbDark, 0.28);
        ctx.lineWidth = 0.72 + rng() * 0.45;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(bAng) * bLen, by + Math.sin(bAng) * bLen);
        ctx.stroke();
      }
    } else if (mat === 'cloth') {
      // 高松塚・漢代壁画風の重厚な衣紋と岩絵具の濃淡
      var clothShade = mixRgb(shadeRgb, MINERAL_PALETTE.soot, 0.32);
      var clothGofun = mixRgb(minRgb, MINERAL_PALETTE.gofun, 0.30);
      var folds = clamp(Math.round(3 + scaleHint * 3), 3, 7);
      for (var c = 0; c < folds; c++) {
        var fx0 = bounds.minX + bounds.w * (0.18 + rng() * 0.64);
        var fy0 = bounds.minY + bounds.h * 0.12;
        var fx1 = fx0 + (rng() - 0.5) * bounds.w * 0.4;
        var fy1 = bounds.maxY - bounds.h * 0.10;
        ctx.strokeStyle = rgbaStr(c % 2 === 0 ? clothShade : clothGofun, 0.24);
        ctx.lineWidth = (1.6 + rng() * 2.0) * clamp(scaleHint, 0.6, 1.15);
        ctx.beginPath();
        ctx.moveTo(fx0, fy0);
        ctx.quadraticCurveTo((fx0 + fx1) * 0.5 + (rng() - 0.5) * 7, (fy0 + fy1) * 0.5, fx1, fy1);
        ctx.stroke();
      }
    } else if (mat === 'skin') {
      // 胡粉下地に朱砂のほのかな頬紅
      var rouge = mixRgb(minRgb, MINERAL_PALETTE.cinnabar, 0.32);
      var bx = bounds.cx + bounds.w * 0.08;
      var by = bounds.cy + bounds.h * 0.10;
      var br = Math.max(bounds.w, bounds.h) * 0.40;
      var bg = ctx.createRadialGradient(bx, by, 0, bx, by, br);
      bg.addColorStop(0, rgbaStr(rouge, 0.24));
      bg.addColorStop(1, rgbaStr(rouge, 0));
      ctx.fillStyle = bg;
      ctx.fillRect(bounds.minX, bounds.minY, bounds.w, bounds.h);
    } else if (mat === 'gold' || mat === 'beak') {
      // 古金泥の鈍く上品な光沢帯
      var goldHi = mixRgb(MINERAL_PALETTE.goldMud, MINERAL_PALETTE.gofun, 0.55);
      ctx.strokeStyle = rgbaStr(goldHi, 0.40);
      ctx.lineWidth = Math.max(1.2, Math.min(bounds.w, bounds.h) * 0.13);
      ctx.beginPath();
      ctx.moveTo(bounds.minX + bounds.w * 0.18, bounds.minY + bounds.h * 0.26);
      ctx.quadraticCurveTo(bounds.cx, bounds.minY + bounds.h * 0.20, bounds.minX + bounds.w * 0.72, bounds.minY + bounds.h * 0.44);
      ctx.stroke();
    }

    ctx.restore();
  }

  // パーツ固有の決定論プロシージャル時代ひび（大きいパーツに 1〜2 本の繊細な古色クラック）
  function drawLocalMuralCracks(ctx, bounds, rng, opacity) {
    if (bounds.radius < 14) return;
    var crackCount = bounds.radius > 34 ? 2 : 1;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (var i = 0; i < crackCount; i++) {
      // 端寄りから内側へ走るひび割れ
      var edgeAng = rng() * Math.PI * 2;
      var x = bounds.cx + Math.cos(edgeAng) * bounds.w * 0.42;
      var y = bounds.cy + Math.sin(edgeAng) * bounds.h * 0.42;
      var dir = edgeAng + Math.PI + (rng() - 0.5) * 0.85;
      var steps = 4 + Math.floor(rng() * 3);
      var segLen = clamp(bounds.radius * 0.22, 3.5, 9.5);
      var pts = [[x, y]];
      for (var s = 0; s < steps; s++) {
        dir += (rng() - 0.5) * 0.78;
        x += Math.cos(dir) * segLen * (0.7 + rng() * 0.6);
        y += Math.sin(dir) * segLen * (0.7 + rng() * 0.6);
        pts.push([x, y]);
      }

      // 下地胡粉の微細な明エッジ
      ctx.strokeStyle = 'rgba(232,218,186,' + (opacity * 0.26).toFixed(4) + ')';
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      ctx.moveTo(pts[0][0] + 0.45, pts[0][1] + 0.45);
      for (var a = 1; a < pts.length; a++) ctx.lineTo(pts[a][0] + 0.45, pts[a][1] + 0.45);
      ctx.stroke();

      // 暗い古色ひび割れ溝
      ctx.strokeStyle = 'rgba(34,24,16,' + (opacity * 0.34).toFixed(4) + ')';
      ctx.lineWidth = 0.62;
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (var b = 1; b < pts.length; b++) ctx.lineTo(pts[b][0], pts[b][1]);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 古代壁画のポリゴン描画本体（背景透過厳守・クリップ内鉱物顔料＋時代クラック）
  function renderMuralPolygon(ctx, shape, muralPts, seed, textures, logicalTileSize) {
    var opacity = clamp(shape.opacity == null ? 1 : shape.opacity, 0, 1);
    if (opacity <= 0.01) return;

    var bounds = computeBounds(muralPts);
    var rawFill = parseColor(shape.fill, '#8a5a3a');
    var rawFill2 = parseColor(shape.fill2, null) || shiftColor(rawFill, 6, 0.04, -0.14);
    var minRgb = toMineralPigment(rawFill, shape.material);
    var shadeRgb = toMineralPigment(rawFill2, shape.material);
    var rng = createRng(seed ^ 0x616e6369);

    // 発光レイヤー（inkRole === 'glow'）は古代壁画の金泥・朱砂光背ぼかしとして表現
    if (shape.inkRole === 'glow') {
      ctx.save();
      var gRad = Math.max(bounds.w, bounds.h) * 0.62;
      var gCol = mixRgb(minRgb, MINERAL_PALETTE.goldMud, 0.45);
      var gGrad = ctx.createRadialGradient(bounds.cx, bounds.cy, gRad * 0.06, bounds.cx, bounds.cy, gRad);
      gGrad.addColorStop(0, rgbaStr(gCol, opacity * 0.42));
      gGrad.addColorStop(0.55, rgbaStr(shadeRgb, opacity * 0.18));
      gGrad.addColorStop(1, rgbaStr(shadeRgb, 0));
      ctx.fillStyle = gGrad;
      ctx.beginPath();
      ctx.arc(bounds.cx, bounds.cy, gRad, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    ctx.save();
    if (!traceSmoothClosedPath(ctx, muralPts)) {
      ctx.restore();
      return;
    }
    ctx.clip();

    // --- 第1層: 天然鉱物顔料のマット重厚ベースグラデーション ---
    var litMin = mixRgb(shiftColor(minRgb, -4, -0.05, 0.10), MINERAL_PALETTE.gofun, 0.20);
    var deepMin = mixRgb(shiftColor(shadeRgb, 5, 0.04, -0.09), MINERAL_PALETTE.soot, 0.12);

    var baseGrad = ctx.createLinearGradient(bounds.minX, bounds.minY, bounds.maxX, bounds.maxY);
    baseGrad.addColorStop(0, rgbaStr(litMin, opacity * 0.96));
    baseGrad.addColorStop(0.48, rgbaStr(minRgb, opacity * 0.97));
    baseGrad.addColorStop(1, rgbaStr(deepMin, opacity * 0.98));
    ctx.fillStyle = baseGrad;
    ctx.fillRect(bounds.minX - 2, bounds.minY - 2, bounds.w + 4, bounds.h + 4);

    // --- 第2層: 岩絵具の塗りムラ・経年の褪色＆胡粉下地透け斑 ---
    var blotches = bounds.radius > 15 ? 4 : 2;
    for (var b = 0; b < blotches; b++) {
      var bx = bounds.minX + bounds.w * (0.14 + rng() * 0.72);
      var by = bounds.minY + bounds.h * (0.14 + rng() * 0.72);
      var br = bounds.radius * (0.34 + rng() * 0.46);
      var bCol = b % 2 === 0
        ? mixRgb(minRgb, MINERAL_PALETTE.gofun, 0.34)
        : mixRgb(shadeRgb, MINERAL_PALETTE.soot, 0.26);
      var bGrad = ctx.createRadialGradient(bx, by, br * 0.05, bx, by, br);
      bGrad.addColorStop(0, rgbaStr(bCol, opacity * (b % 2 === 0 ? 0.24 : 0.22)));
      bGrad.addColorStop(0.68, rgbaStr(bCol, opacity * 0.08));
      bGrad.addColorStop(1, rgbaStr(bCol, 0));
      ctx.fillStyle = bGrad;
      ctx.fillRect(bounds.minX - 2, bounds.minY - 2, bounds.w + 4, bounds.h + 4);
    }

    // --- 第3層: 材質別の古代壁画ディテール ---
    drawMuralMaterialDetail(ctx, shape, bounds, minRgb, shadeRgb, rng);

    // --- 第4層: 鉱物結晶グレイン（石肌・岩絵具のざらつき） ---
    var patOffX = ((seed & 255) / 255) * logicalTileSize;
    var patOffY = (((seed >>> 8) & 255) / 255) * logicalTileSize;

    if (textures && textures.grainCanvas) {
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.globalAlpha = 0.74;
      drawTiled(ctx, textures.grainCanvas, bounds.minX - 2, bounds.minY - 2, bounds.maxX + 2, bounds.maxY + 2, logicalTileSize, patOffX, patOffY);
      ctx.restore();
    }

    // --- 第5層: 岩絵具の鉱物粒子スペックル＆石英粉 ---
    if (textures && textures.speckleCanvas) {
      ctx.save();
      ctx.globalAlpha = 0.85;
      drawTiled(ctx, textures.speckleCanvas, bounds.minX - 2, bounds.minY - 2, bounds.maxX + 2, bounds.maxY + 2, logicalTileSize * 0.85, patOffX * 0.7, patOffY * 1.1);
      ctx.restore();
    }

    // --- 第6層: 時代クラック（網目ひび割れタイル＋パーツ固有プロシージャルひび） ---
    if (textures && textures.crackCanvas) {
      ctx.save();
      ctx.globalAlpha = 0.82;
      drawTiled(ctx, textures.crackCanvas, bounds.minX - 2, bounds.minY - 2, bounds.maxX + 2, bounds.maxY + 2, logicalTileSize * 1.05, patOffX * 1.2, patOffY * 0.6);
      ctx.restore();
    }
    drawLocalMuralCracks(ctx, bounds, rng, opacity);

    // --- 第7層: 輪郭際の顔料風化かすれ＆古色縁沈着 ---
    var edgeW = clamp(bounds.radius * 0.08, 1.2, 3.6);
    traceSmoothClosedPath(ctx, muralPts);
    ctx.strokeStyle = rgbaStr(mixRgb(deepMin, MINERAL_PALETTE.soot, 0.35), opacity * 0.28);
    ctx.lineWidth = edgeW * 1.5;
    ctx.stroke();

    // ごくわずかな胡粉下地覗き（顔料端の擦れ）
    traceSmoothClosedPath(ctx, muralPts);
    ctx.setLineDash([3.5, 5.5, 2.0, 7.0]);
    ctx.strokeStyle = rgbaStr(MINERAL_PALETTE.gofun, opacity * 0.24);
    ctx.lineWidth = clamp(edgeW * 0.65, 0.8, 1.8);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.restore();
  }

  // 画風 ⑥ 初期化
  function initMural(options) {
    var opts = options || {};
    var t0 = nowMs();
    if (opts.force === true) {
      muralCache = null;
    }
    if (!muralCache) {
      var noiseTables = getSharedNoise();
      var textures = buildMuralTextures(noiseTables, opts);
      muralCache = {
        noise: noiseTables,
        textures: textures
      };
    }
    var initMs = nowMs() - t0;
    return {
      ok: true,
      initMs: Number(initMs.toFixed(3)),
      backend: 'Canvas 2D Procedural Ancient Mineral Mural'
    };
  }

  // 画風 ⑥ 描画
  function renderMuralScene(sceneDoc, options) {
    var opts = options || {};
    if (!muralCache) {
      initMural(opts);
    } else if (!muralCache.textures && (typeof opts.createCanvas === 'function' || typeof document !== 'undefined')) {
      muralCache.textures = buildMuralTextures(muralCache.noise, opts);
    }

    var tStart = nowMs();
    var size = clamp(Math.round(opts.size || 512), 32, 2048);
    var exportDataUrl = opts.exportDataUrl !== false;

    var colorCanvas = createCanvasElement(size, size, opts);
    var inkCanvas = createCanvasElement(size, size, opts);
    if (!colorCanvas || !inkCanvas) {
      throw new Error('Canvas を生成できない環境です（document または options.createCanvas が必要です）');
    }

    var colorCtx = colorCanvas.getContext('2d');
    var inkCtx = inkCanvas.getContext('2d');
    if (!colorCtx || !inkCtx) {
      throw new Error('Canvas 2D コンテキストを取得できませんでした');
    }

    // 背景は必ず完全透過でクリア
    colorCtx.clearRect(0, 0, size, size);
    inkCtx.clearRect(0, 0, size, size);

    var doc = sceneDoc || {};
    var docW = doc.width > 0 ? doc.width : LOGICAL_SIZE;
    var docH = doc.height > 0 ? doc.height : LOGICAL_SIZE;
    var scaleX = size / docW;
    var scaleY = size / docH;
    var sceneKey = String(doc.key || 'scene');
    var shapes = Array.isArray(doc.shapes) ? doc.shapes : [];
    var noiseTables = muralCache.noise;
    var textures = muralCache.textures;
    var logicalTileSize = docW * 0.56;
    var muralSootRgb = parseColor(MURAL_INK_COLOR, MURAL_INK_COLOR);
    var inkDeepRgb = parseColor(INK_COLOR_DEEP, INK_COLOR_DEEP);

    colorCtx.save();
    colorCtx.scale(scaleX, scaleY);

    inkCtx.save();
    inkCtx.scale(scaleX, scaleY);

    for (var i = 0; i < shapes.length; i++) {
      var shape = shapes[i];
      if (!shape || !Array.isArray(shape.points) || shape.points.length < 2) continue;
      var seed = hashString('mural::' + sceneKey + '::' + (shape.id || ('shape_' + i)));

      if (shape.kind === 'polygon') {
        if (shape.points.length < 3) continue;
        var muralPts = buildMuralPolygon(shape.points, seed, shape.maxRadius, noiseTables);

        // 1) カラーレイヤー：天然鉱物顔料＋岩絵具粒子＋時代クラック
        renderMuralPolygon(colorCtx, shape, muralPts, seed, textures, logicalTileSize);

        // 2) カラーレイヤー：金石・竹簡調の古拙な煤墨輪郭線
        var hasExplicitStroke = Boolean(shape.stroke && shape.stroke !== 'none' && (shape.strokeWidth || 0) > 0);
        if (shape.inkRole !== 'glow' && (hasExplicitStroke || shape.inkRole === 'main')) {
          var strokeBaseW = hasExplicitStroke ? shape.strokeWidth * 1.12 : 1.55;
          var strokeCol = hasExplicitStroke
            ? mixRgb(toMineralPigment(parseColor(shape.stroke, MURAL_INK_COLOR), 'hair'), muralSootRgb, 0.72)
            : muralSootRgb;
          drawCalligraphyStroke(colorCtx, muralPts, {
            closed: true,
            width: clamp(strokeBaseW, 1.1, 4.4),
            colorRgb: strokeCol,
            opacity: clamp((shape.opacity == null ? 1 : shape.opacity) * 0.90, 0, 1),
            seed: seed ^ 0x2468,
            noiseTables: noiseTables,
            archaic: true,
            bristles: 2
          });
        }

        // 3) 墨レイヤー：拓本・金石墨書風の濃墨輪郭＋骨格芯線
        renderInkPolygonCommon(inkCtx, shape, muralPts, seed, noiseTables, true);
      } else if (shape.kind === 'polyline') {
        var lineOpacity = clamp(shape.opacity == null ? 1 : shape.opacity, 0, 1);
        if (lineOpacity <= 0.01) continue;
        var rawLineCol = parseColor(shape.stroke, MURAL_INK_COLOR);
        var lineHsl = rgbToHsl(rawLineCol);
        // 暗い線は松煙煤墨寄り、明るい装飾線は鉱物顔料・金泥寄りへ
        var muralLineCol = lineHsl.l < 0.45
          ? mixRgb(toMineralPigment(rawLineCol, 'hair'), muralSootRgb, 0.68)
          : toMineralPigment(rawLineCol, shape.material || 'gold');
        var lineW = Math.max(0.65, (shape.strokeWidth || 1.8) * 1.08);
        var lineTaper = Array.isArray(shape.taper) ? shape.taper : [0.62, 0.48];

        // 1) カラーレイヤー：蔵鋒・かすれを持つ古拙な煤墨・鉱物筆線
        drawCalligraphyStroke(colorCtx, shape.points, {
          closed: false,
          width: lineW,
          colorRgb: muralLineCol,
          opacity: lineOpacity * 0.94,
          taper: lineTaper,
          seed: seed ^ 0x1357,
          noiseTables: noiseTables,
          archaic: true,
          bristles: shape.inkRole === 'detail' ? 1 : 2
        });

        // 2) 墨レイヤー：glow 以外を力強い古代墨線で描画
        if (shape.inkRole !== 'glow') {
          var inkLineMult = shape.inkRole === 'detail' ? 1.24 : 1.38;
          drawCalligraphyStroke(inkCtx, shape.points, {
            closed: false,
            width: lineW * inkLineMult,
            colorRgb: inkDeepRgb,
            opacity: (shape.inkRole === 'detail' ? 0.88 : 0.96) * lineOpacity,
            taper: lineTaper,
            seed: seed ^ 0x9bdf,
            noiseTables: noiseTables,
            archaic: true,
            bristles: 2
          });
        }
      }
    }

    // 全体仕上げ（カラーレイヤー）：線と塗りを石肌に馴染ませる微細鉱物粒子（source-atop で背景透過完全保持）
    if (textures && textures.speckleCanvas) {
      colorCtx.save();
      colorCtx.globalCompositeOperation = 'source-atop';
      colorCtx.globalAlpha = 0.36;
      drawTiled(colorCtx, textures.speckleCanvas, 0, 0, docW, docH, logicalTileSize);
      colorCtx.restore();
    }

    // 全体仕上げ（墨レイヤー）：拓本・石壁の凹凸かすれを destination-out で軽く付与
    if (textures && textures.stoneToothCanvas) {
      inkCtx.save();
      inkCtx.globalCompositeOperation = 'destination-out';
      inkCtx.globalAlpha = 0.46;
      drawTiled(inkCtx, textures.stoneToothCanvas, 0, 0, docW, docH, logicalTileSize);
      inkCtx.restore();
    }

    colorCtx.restore();
    inkCtx.restore();

    var renderMs = nowMs() - tStart;
    var colorDataUrl = '';
    var inkDataUrl = '';
    if (exportDataUrl && typeof colorCanvas.toDataURL === 'function' && typeof inkCanvas.toDataURL === 'function') {
      colorDataUrl = colorCanvas.toDataURL('image/png');
      inkDataUrl = inkCanvas.toDataURL('image/png');
    }
    var totalMs = nowMs() - tStart;

    return {
      renderMs: Number(renderMs.toFixed(3)),
      totalMs: Number(totalMs.toFixed(3)),
      size: size,
      colorCanvas: colorCanvas,
      inkCanvas: inkCanvas,
      colorDataUrl: colorDataUrl,
      inkDataUrl: inkDataUrl,
      inkBBox: doc.inkBBox || null
    };
  }

  /* ==========================================================================
   * 公開オブジェクト構築・ブラウザ／Node 両対応エクスポート
   * ========================================================================== */
  var chigirieEngine = {
    id: 'chigirie',
    name: 'chigirie',
    label: '⑤ 和紙ちぎり絵・コラージュ',
    shortLabel: '和紙ちぎり絵',
    init: initChigirie,
    renderScene: renderChigirieScene,
    _internal: {
      hashString: hashString,
      createRng: createRng,
      toWashiDyeColor: toWashiDyeColor,
      buildTornWashiGeometry: buildTornWashiGeometry
    }
  };

  var muralEngine = {
    id: 'ancient_mural',
    name: 'ancient_mural',
    label: '⑥ 古代壁画・鉱物顔料',
    shortLabel: '古代壁画・岩絵具',
    init: initMural,
    renderScene: renderMuralScene,
    _internal: {
      hashString: hashString,
      createRng: createRng,
      toMineralPigment: toMineralPigment,
      buildMuralPolygon: buildMuralPolygon
    }
  };

  if (global) {
    global.App17StyleChigirieEngine = chigirieEngine;
    global.App17StyleMuralEngine = muralEngine;
    global.App17StyleEngines = global.App17StyleEngines || {};
    global.App17StyleEngines.chigirie = chigirieEngine;
    global.App17StyleEngines.ancient_mural = muralEngine;
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      chigirie: chigirieEngine,
      ancient_mural: muralEngine
    };
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
