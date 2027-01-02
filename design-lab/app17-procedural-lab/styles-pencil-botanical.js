/* ============================================================================
 * 漢字の成り立ち（app17）次世代プロシージャル描画ラボ
 * 【画風 ③】色鉛筆・クレパス絵本エンジン（id: 'colored_pencil'）
 * 【画風 ④】博物誌・細密ペン水彩エンジン（id: 'botanical_pen'）
 *
 * - 共通造形 DSL（SceneDoc）を入力とし、外部画像・外部ライブラリゼロで
 *   標準水彩とは明確に異なる 2 種類の本格画風を Canvas 2D で高速描画する
 * - 背景は colorCanvas / inkCanvas ともに必ず完全透過（rgba(0,0,0,0)）を維持し、
 *   app17 v2 の SVG メタボール墨フィルターと安全に接続する
 * - ブラウザ（window.App17StylePencilEngine / window.App17StyleBotanicalEngine /
 *   window.App17StyleEngines）および Node（module.exports）両対応
 * ============================================================================ */
(function (global) {
  'use strict';

  var LOGICAL_SIZE = 200;
  var TILE_SIZE = 256;
  var NOISE_TABLE_SIZE = 256;
  var INK_COLOR_DEEP = '#1c1917';
  var INK_COLOR_MID = '#292524';
  var BOTANICAL_SEPIA = '#2b211b';
  var PENCIL_CHARCOAL = '#47362a';

  // 各エンジン専用の事前計算リソースキャッシュ（init() で構築、options.force で再構築）
  var pencilCache = null;
  var botanicalCache = null;

  /* --------------------------------------------------------------------------
   * 共通時間計測・数値・決定論的ノイズユーティリティ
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
    return t * t * (3 - 2 * t);
  }

  // FNV-1a による決定論的 32bit ハッシュ
  function hashString(str) {
    var s = String(str == null ? '' : str);
    var h = 2166136261 >>> 0;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  }

  // Mulberry32 決定論的擬似乱数生成器（[0, 1)）
  function createRng(seed) {
    var a = (seed >>> 0) || 1;
    return function next() {
      a = (a + 0x6d2b79f5) >>> 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // 256 周期ノイズテーブル構築
  function buildNoiseTables(seed) {
    var rng = createRng(seed || 0x50454e43);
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

  // 2D バリューノイズ（[0, 1]）
  function valueNoise2D(x, y, tables) {
    var perm = tables.perm;
    var vals = tables.vals;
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

  // シームレス周期 2D バリューノイズ（period は正整数）
  function tileNoise2D(x, y, period, tables) {
    var perm = tables.perm;
    var vals = tables.vals;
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
   * 色解析・HSL 変換・パレット変換ユーティリティ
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
    return fallbackHex ? parseColor(fallbackHex, null) : { r: 60, g: 52, b: 44 };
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
    return {
      r: Math.round(lerp(a.r, b.r, t)),
      g: Math.round(lerp(a.g, b.g, t)),
      b: Math.round(lerp(a.b, b.b, t))
    };
  }

  function rgbaStr(rgb, alpha) {
    var a = clamp(alpha == null ? 1 : alpha, 0, 1);
    return 'rgba(' + rgb.r + ',' + rgb.g + ',' + rgb.b + ',' + a.toFixed(4) + ')';
  }

  /* --------------------------------------------------------------------------
   * Canvas 生成・タイル描画ヘルパー（ブラウザ / テストモック両対応）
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

  function drawTiled(ctx, tileCanvas, minX, minY, maxX, maxY, tileDrawSize) {
    if (!tileCanvas) return;
    var step = tileDrawSize || TILE_SIZE;
    var startX = Math.floor(minX / step) * step;
    var startY = Math.floor(minY / step) * step;
    for (var y = startY; y < maxY; y += step) {
      for (var x = startX; x < maxX; x += step) {
        ctx.drawImage(tileCanvas, x, y, step, step);
      }
    }
  }

  /* --------------------------------------------------------------------------
   * ジオメトリ処理：バウンディングボックス・有機揺らぎ・パス・リサンプリング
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

  // 極小アクセント（目・瞳・ハイライト・火の粉など）の判定
  function isTinyAccent(shape, bounds) {
    if (bounds.w < 9.5 && bounds.h < 9.5) return true;
    var id = String(shape.id || '').toLowerCase();
    return id.indexOf('eye') >= 0 || id.indexOf('pupil') >= 0 || id.indexOf('glint') >= 0;
  }

  // ポリゴン輪郭に画風に応じた手描き揺らぎを付与（ampScale: 色鉛筆 1.15 / 博物誌 0.34）
  function buildStyledPolygon(points, seed, maxRadius, noiseTables, ampScale) {
    var n = points.length;
    if (n < 3) return points;

    var count = n;
    if (Math.hypot(points[n - 1][0] - points[0][0], points[n - 1][1] - points[0][1]) < 0.05 && n > 3) {
      count = n - 1;
    }

    var bounds = computeBounds(points);
    var baseAmp = clamp((maxRadius || bounds.radius * 0.28) * 0.042, 0.22, 1.1) * (ampScale == null ? 1 : ampScale);
    if (bounds.w < 10 && bounds.h < 10) {
      baseAmp *= 0.28;
    }
    var seedOffX = (seed & 1023) * 0.173;
    var seedOffY = ((seed >>> 10) & 1023) * 0.219;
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

      var n1 = valueNoise2D(curr[0] * 0.08 + seedOffX, curr[1] * 0.08 + seedOffY, noiseTables) - 0.5;
      var n2 = valueNoise2D(curr[0] * 0.22 + seedOffY, curr[1] * 0.22 + seedOffX, noiseTables) - 0.5;
      var disp = (n1 * 1.35 + n2 * 0.65) * baseAmp;
      out[i] = [curr[0] + nx * disp, curr[1] + ny * disp];
    }
    return out;
  }

  // 滑らかな閉曲線パスをコンテキストに構築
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

  // 点列を Catmull-Rom スプラインで等間隔リサンプリング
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
      if (Math.hypot(clean[clean.length - 1][0] - clean[0][0], clean[clean.length - 1][1] - clean[0][1]) < 0.05) {
        clean.pop();
      }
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

    var step = targetStep || 2.8;
    var cap = maxSamples || (closed ? 104 : 76);
    var sampleCount = clamp(Math.ceil(totalLen / step), 8, cap);
    var out = [];

    function getPt(idx) {
      return closed ? clean[((idx % m) + m) % m] : clean[clamp(idx, 0, m - 1)];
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

  /* ==========================================================================
   * 【画風 ③】色鉛筆・クレパス絵本エンジン（id: 'colored_pencil'）
   * ========================================================================== */

  // 絵本パレット変換：温かく彩度豊かなクレパス・色鉛筆トーン（真っ黒を避け焦茶・濃紺へ）
  function toPencilColor(rgb, material) {
    var hsl = rgbToHsl(rgb);
    var h = hsl.h;
    var s = hsl.s;
    var l = hsl.l;

    // 真っ黒〜極暗色は温かみのある焦茶または深いインディゴ紺へ寄せる
    if (l < 0.16 && s < 0.25) {
      if (material === 'hair' || material === 'cloth') {
        return { r: 44, g: 52, b: 74 };
      }
      return { r: 74, g: 56, b: 43 };
    }

    // 色相をわずかに暖色・絵本寄りへ調律
    if (h >= 75 && h <= 165) {
      // 緑系：新芽のように明るく元気な色鉛筆グリーンへ
      h -= 8;
      s = clamp(s * 1.16 + 0.05, 0, 0.78);
      l = clamp(l + 0.04, 0.22, 0.86);
    } else if (h >= 175 && h <= 255) {
      // 青系：絵本の優しい空色・クレパスブルーへ
      h -= 6;
      s = clamp(s * 1.14 + 0.04, 0, 0.76);
      l = clamp(l + 0.05, 0.24, 0.88);
    } else if (h >= 18 && h <= 55) {
      // 茶・黄土・金色：温かなハニー＆キャラメルクレパスへ
      s = clamp(s * 1.12 + 0.05, 0, 0.82);
      l = clamp(l + 0.045, 0.24, 0.90);
    } else {
      // 赤・朱・肌色など
      s = clamp(s * 1.10 + 0.04, 0, 0.86);
      l = clamp(l + 0.035, 0.22, 0.92);
    }

    // ワックスチョークのほのかな温白を 7% 混ぜてマットな絵本感にする
    var warmed = hslToRgb(h, s, l);
    return mixRgb(warmed, { r: 254, g: 247, b: 232 }, 0.06);
  }

  // 色鉛筆の影色（黒ではなく補色寄り・青紫／赤茶系に少し振った絵本の締め色）
  function toPencilShadow(baseRgb, shadeRgb) {
    var hsl = rgbToHsl(shadeRgb || baseRgb);
    var dh = (hsl.h > 40 && hsl.h < 170) ? 26 : (hsl.h >= 170 && hsl.h < 270) ? 18 : -16;
    var shifted = hslToRgb(hsl.h + dh, clamp(hsl.s + 0.08, 0.18, 0.82), clamp(hsl.l - 0.16, 0.16, 0.62));
    return mixRgb(shifted, { r: 62, g: 48, b: 68 }, 0.18);
  }

  // 色鉛筆のハイライト色（光側の明るい黄み・クリーム寄り色鉛筆）
  function toPencilHighlight(baseRgb) {
    var hsl = rgbToHsl(baseRgb);
    var dh = (hsl.h > 70 && hsl.h < 175) ? -22 : (hsl.h >= 175 && hsl.h < 260) ? -14 : 10;
    var lifted = hslToRgb(hsl.h + dh, clamp(hsl.s * 0.95 + 0.06, 0.12, 0.85), clamp(hsl.l + 0.19, 0.45, 0.95));
    return mixRgb(lifted, { r: 255, g: 248, b: 214 }, 0.24);
  }

  // 画風 ③ 事前テクスチャ生成（コールドプレス画用紙トゥース・ワックス粒子・ドライかすれマスク）
  function buildPencilTextures(noiseTables, options) {
    var tile = TILE_SIZE;
    // 1) 画用紙の白い谷間抜け＋ワックス山粒（クリップ内 source-over 用：背景透過を壊さない）
    var toothCanvas = createCanvasElement(tile, tile, options);
    // 2) クレパス粒子感の濃淡グレイン（クリップ内 multiply 用）
    var waxMulCanvas = createCanvasElement(tile, tile, options);
    // 3) 輪郭・inkCanvas・エッジ仕上げ用のドライ紙目抜き（destination-out 用）
    var dryOutCanvas = createCanvasElement(tile, tile, options);

    if (!toothCanvas || !waxMulCanvas || !dryOutCanvas) {
      return null;
    }

    var tCtx = toothCanvas.getContext('2d');
    var mCtx = waxMulCanvas.getContext('2d');
    var oCtx = dryOutCanvas.getContext('2d');
    if (!tCtx || !mCtx || !oCtx) {
      return null;
    }

    var tImg = tCtx.createImageData(tile, tile);
    var mImg = mCtx.createImageData(tile, tile);
    var oImg = oCtx.createImageData(tile, tile);
    var tData = tImg.data;
    var mData = mImg.data;
    var oData = oImg.data;

    var invTile = 1 / tile;
    var x, y, idx;
    for (y = 0; y < tile; y++) {
      var ny = y * invTile;
      for (x = 0; x < tile; x++) {
        var nx = x * invTile;
        // 粗めの画用紙コールドプレス凹凸（紙の山の凸と谷の凹をシャープに分離）
        var nCoarse = tileNoise2D(nx * 14, ny * 14, 14, noiseTables);
        var nMid = tileNoise2D(nx * 36, ny * 36, 36, noiseTables);
        var nFine = tileNoise2D(nx * 84, ny * 84, 84, noiseTables);
        var nMicro = tileNoise2D(nx * 128, ny * 128, 128, noiseTables);
        // わずかな画用紙の織り目
        var nWeave = tileNoise2D(nx * 48, ny * 24, 48, noiseTables);

        var h = nCoarse * 0.22 + nMid * 0.34 + nFine * 0.28 + nMicro * 0.10 + nWeave * 0.06;
        idx = (y * tile + x) * 4;

        // 紙の谷間（h < 0.48）を温かみのある画用紙白で抜く粒子マスク
        // クレヨン・色鉛筆の顔料が届かない「紙の白いポツポツ」をはっきり表現
        if (h < 0.47) {
          var depth = (0.47 - h) / 0.47;
          var whiteAlpha = clamp(Math.round(Math.pow(depth, 0.72) * 218), 0, 224);
          tData[idx] = 253;
          tData[idx + 1] = 248;
          tData[idx + 2] = 236;
          tData[idx + 3] = whiteAlpha;
        } else if (h > 0.68) {
          // 紙の山の頂上は顔料が濃く引っかかる粒子感
          var peak = (h - 0.68) / 0.32;
          tData[idx] = 94;
          tData[idx + 1] = 74;
          tData[idx + 2] = 58;
          tData[idx + 3] = clamp(Math.round(peak * 44), 0, 48);
        } else {
          tData[idx] = 0;
          tData[idx + 1] = 0;
          tData[idx + 2] = 0;
          tData[idx + 3] = 0;
        }

        // ワックス粒 multiply タイル（輝度 196..255 で粗い画用紙の陰影を作る）
        var mulLum = clamp(Math.round(196 + h * 59), 192, 255);
        mData[idx] = mulLum;
        mData[idx + 1] = clamp(mulLum - 2, 188, 255);
        mData[idx + 2] = clamp(mulLum - 6, 184, 255);
        mData[idx + 3] = 255;

        // ドライかすれ（destination-out 用：紙の谷間をピンポイントで抜く）
        var outAlpha = h < 0.42 ? clamp(Math.round(((0.42 - h) / 0.42) * 142), 0, 148) : 0;
        oData[idx] = 0;
        oData[idx + 1] = 0;
        oData[idx + 2] = 0;
        oData[idx + 3] = outAlpha;
      }
    }

    tCtx.putImageData(tImg, 0, 0);
    mCtx.putImageData(mImg, 0, 0);
    oCtx.putImageData(oImg, 0, 0);

    return {
      toothCanvas: toothCanvas,
      waxMulCanvas: waxMulCanvas,
      dryOutCanvas: dryOutCanvas
    };
  }

  // 色鉛筆の平行ストローク群（1 パス一括描画で超高速＆手首スナップ感）
  function strokePencilHatchBatch(ctx, bounds, angle, opts) {
    var spacing = Math.max(1.25, opts.spacing || 2.8);
    var colorRgb = opts.colorRgb;
    var opacity = clamp(opts.opacity == null ? 0.5 : opts.opacity, 0, 1);
    if (opacity <= 0.01) return;

    var lineWidth = Math.max(0.4, opts.lineWidth || 1.25);
    var rng = opts.rng;
    var region = opts.region || 'all'; // 'all' | 'light' | 'shadow'
    var maxLines = opts.maxLines || 46;
    var jitterAmp = opts.jitterAmp == null ? 1.1 : opts.jitterAmp;

    var cosA = Math.cos(angle);
    var sinA = Math.sin(angle);
    var perpX = -sinA;
    var perpY = cosA;

    var diag = Math.hypot(bounds.w, bounds.h);
    var halfSpan = diag * 0.58;
    var rawCount = Math.ceil((diag * 1.08) / spacing);
    var count = clamp(rawCount, 4, maxLines);
    var actualStep = (diag * 1.08) / count;

    ctx.save();
    ctx.strokeStyle = rgbaStr(colorRgb, opacity);
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();

    for (var i = 0; i < count; i++) {
      var off = ((i + 0.5) / count - 0.5) * diag * 1.08 + (rng() - 0.5) * actualStep * 0.45;
      var mx = bounds.cx + perpX * off;
      var my = bounds.cy + perpY * off;

      // 光側・影側フィルタ（左上 (-0.707, -0.707) を明部、右下を暗部とする）
      if (region !== 'all') {
        var normX = (mx - bounds.cx) / (bounds.w * 0.5 || 1);
        var normY = (my - bounds.cy) / (bounds.h * 0.5 || 1);
        var lightScore = (normX + normY) * 0.5; // -1(左上) .. +1(右下)
        if (region === 'light' && lightScore > 0.22 + (rng() - 0.5) * 0.24) continue;
        if (region === 'shadow' && lightScore < -0.14 + (rng() - 0.5) * 0.24) continue;
      }

      // 手首のスナップによるストローク長とわずかな弧（1〜2分割で手描き揺らぎ）
      var lenMul = 0.72 + rng() * 0.46;
      var shiftAlong = (rng() - 0.5) * diag * 0.16;
      var s0 = -halfSpan * lenMul + shiftAlong;
      var s1 = halfSpan * lenMul + shiftAlong;

      // 光・影領域ではストローク自体を片側寄りへ寄せる
      if (region === 'light') {
        var dotL = cosA * -0.707 + sinA * -0.707;
        var biasL = dotL >= 0 ? 0.26 : -0.26;
        s0 += diag * biasL * 0.4;
        s1 += diag * biasL * 0.4;
      } else if (region === 'shadow') {
        var dotS = cosA * 0.707 + sinA * 0.707;
        var biasS = dotS >= 0 ? 0.28 : -0.28;
        s0 += diag * biasS * 0.42;
        s1 += diag * biasS * 0.42;
      }

      var x0 = mx + cosA * s0;
      var y0 = my + sinA * s0;
      var x1 = mx + cosA * s1;
      var y1 = my + sinA * s1;
      var bend = (rng() - 0.5) * 2.4 * jitterAmp;
      var cx = (x0 + x1) * 0.5 + perpX * bend;
      var cy = (y0 + y1) * 0.5 + perpY * bend;

      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(cx, cy, x1, y1);
    }

    ctx.stroke();
    ctx.restore();
  }

  // 色鉛筆の材質別アクセントストローク（クリップ内で実行）
  function drawPencilMaterialDetails(ctx, shape, bounds, baseRgb, lightRgb, shadowRgb, rng) {
    var mat = shape.material || 'cloth';
    var baseAng = Number.isFinite(shape.textureAngle) ? shape.textureAngle : -0.52;
    var scaleHint = clamp(bounds.radius / 26, 0.35, 1.8);

    ctx.save();
    ctx.lineCap = 'round';

    if (mat === 'wood') {
      // 樹皮のクレパス縦筋＋ほのかな節の弧
      var cosA = Math.cos(baseAng);
      var sinA = Math.sin(baseAng);
      var perpX = -sinA;
      var perpY = cosA;
      var darkBark = mixRgb(shadowRgb, { r: 72, g: 46, b: 30 }, 0.35);
      var grainCount = clamp(Math.round(5 + scaleHint * 6), 4, 14);
      ctx.strokeStyle = rgbaStr(darkBark, 0.48);
      ctx.lineWidth = clamp(1.15 * scaleHint, 0.75, 1.8);
      ctx.beginPath();
      for (var i = 0; i < grainCount; i++) {
        var frac = (i + 0.5) / grainCount - 0.5;
        var off = frac * bounds.radius * 1.45 + (rng() - 0.5) * 2.4;
        var mx = bounds.cx + perpX * off;
        var my = bounds.cy + perpY * off;
        var span = bounds.radius * (0.65 + rng() * 0.45);
        var x0 = mx - cosA * span;
        var y0 = my - sinA * span;
        var x1 = mx + cosA * span;
        var y1 = my + sinA * span;
        var wave = (rng() - 0.5) * 4.2;
        ctx.moveTo(x0, y0);
        ctx.quadraticCurveTo(mx + perpX * wave, my + perpY * wave, x1, y1);
      }
      ctx.stroke();
    } else if (mat === 'foliage') {
      // 葉のくるくる色鉛筆タッチ（新芽の明るい黄緑＋深い緑の丸みストローク）
      var loops = clamp(Math.round(6 + scaleHint * 10), 5, 22);
      ctx.lineWidth = clamp(1.45 * scaleHint, 0.9, 2.2);
      // 明るい黄緑くるくる
      ctx.strokeStyle = rgbaStr(lightRgb, 0.46);
      ctx.beginPath();
      for (var a = 0; a < loops; a++) {
        var lx = bounds.minX + bounds.w * (0.12 + rng() * 0.58);
        var ly = bounds.minY + bounds.h * (0.10 + rng() * 0.56);
        var lr = (2.2 + rng() * 3.8) * clamp(scaleHint, 0.6, 1.25);
        var sa = rng() * Math.PI * 2;
        ctx.moveTo(lx + Math.cos(sa) * lr, ly + Math.sin(sa) * lr);
        ctx.arc(lx, ly, lr, sa, sa + Math.PI * (1.2 + rng() * 0.65));
      }
      ctx.stroke();

      // 影側の深緑タッチ
      ctx.strokeStyle = rgbaStr(shadowRgb, 0.40);
      ctx.beginPath();
      for (var b = 0; b < Math.ceil(loops * 0.75); b++) {
        var dx = bounds.minX + bounds.w * (0.34 + rng() * 0.58);
        var dy = bounds.minY + bounds.h * (0.38 + rng() * 0.54);
        var dr = (2.0 + rng() * 3.4) * clamp(scaleHint, 0.6, 1.2);
        var sb = rng() * Math.PI * 2;
        ctx.moveTo(dx + Math.cos(sb) * dr, dy + Math.sin(sb) * dr);
        ctx.arc(dx, dy, dr, sb, sb + Math.PI * (1.1 + rng() * 0.6));
      }
      ctx.stroke();
    } else if (mat === 'flame' || mat === 'ember') {
      // クレパスで勢いよく上向きに擦り上げた炎の黄・朱・白熱タッチ
      var yellowWax = { r: 255, g: 232, b: 118 };
      var coralWax = { r: 242, g: 94, b: 56 };
      var rays = clamp(Math.round(5 + scaleHint * 6), 4, 14);
      ctx.lineWidth = clamp(1.6 * scaleHint, 1.0, 2.5);
      ctx.strokeStyle = rgbaStr(yellowWax, 0.58);
      ctx.beginPath();
      for (var f = 0; f < rays; f++) {
        var sx = bounds.minX + bounds.w * (0.22 + rng() * 0.56);
        var sy = bounds.maxY - bounds.h * (0.08 + rng() * 0.25);
        var ex = sx + (bounds.cx - sx) * 0.42 + (rng() - 0.5) * 6;
        var ey = bounds.minY + bounds.h * (0.14 + rng() * 0.36);
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo((sx + ex) * 0.5 + (rng() - 0.5) * 7, (sy + ey) * 0.5, ex, ey);
      }
      ctx.stroke();

      ctx.lineWidth = clamp(1.15 * scaleHint, 0.8, 1.8);
      ctx.strokeStyle = rgbaStr(coralWax, 0.44);
      ctx.beginPath();
      for (var f2 = 0; f2 < Math.ceil(rays * 0.7); f2++) {
        var sx2 = bounds.minX + bounds.w * (0.14 + rng() * 0.72);
        var sy2 = bounds.maxY - bounds.h * (0.15 + rng() * 0.3);
        var ex2 = sx2 + (rng() - 0.5) * 6;
        var ey2 = bounds.minY + bounds.h * (0.08 + rng() * 0.32);
        ctx.moveTo(sx2, sy2);
        ctx.quadraticCurveTo((sx2 + ex2) * 0.5 + (rng() - 0.5) * 6, (sy2 + ey2) * 0.5, ex2, ey2);
      }
      ctx.stroke();
    } else if (mat === 'feather') {
      // 色鉛筆のやわらかな羽枝ストローク＋クリーム白鉛筆の羽軸
      var cosF = Math.cos(baseAng);
      var sinF = Math.sin(baseAng);
      var fPerpX = -sinF;
      var fPerpY = cosF;
      var barbs = clamp(Math.round(8 + scaleHint * 9), 6, 20);

      ctx.strokeStyle = rgbaStr(lightRgb, 0.52);
      ctx.lineWidth = clamp(1.2 * scaleHint, 0.8, 1.8);
      ctx.beginPath();
      ctx.moveTo(bounds.cx - cosF * bounds.radius * 0.82, bounds.cy - sinF * bounds.radius * 0.82);
      ctx.lineTo(bounds.cx + cosF * bounds.radius * 0.82, bounds.cy + sinF * bounds.radius * 0.82);
      ctx.stroke();

      ctx.strokeStyle = rgbaStr(shadowRgb, 0.38);
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      for (var k = 0; k < barbs; k++) {
        var along = ((k + 0.5) / barbs - 0.5) * bounds.radius * 1.45;
        var side = k % 2 === 0 ? 1 : -1;
        var bx = bounds.cx + cosF * along + fPerpX * (rng() - 0.5) * bounds.radius * 0.2;
        var by = bounds.cy + sinF * along + fPerpY * (rng() - 0.5) * bounds.radius * 0.2;
        var bAng = baseAng + side * (0.34 + rng() * 0.22);
        var bLen = (4.5 + rng() * 7) * clamp(scaleHint, 0.55, 1.25);
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(bAng) * bLen, by + Math.sin(bAng) * bLen);
      }
      ctx.stroke();
    } else if (mat === 'skin') {
      // パステル色鉛筆のほんのり桃色チーク（細かい斜線塗り）
      var cheekRgb = { r: 238, g: 138, b: 122 };
      ctx.strokeStyle = rgbaStr(cheekRgb, 0.34);
      ctx.lineWidth = clamp(1.3 * scaleHint, 0.8, 1.8);
      ctx.beginPath();
      var cx = bounds.cx + bounds.w * 0.08;
      var cy = bounds.cy + bounds.h * 0.12;
      var cr = Math.min(bounds.w, bounds.h) * 0.24;
      for (var c = -3; c <= 3; c++) {
        var offC = c * (cr * 0.3);
        var lenC = Math.sqrt(Math.max(0.1, cr * cr - offC * offC));
        ctx.moveTo(cx - lenC * 0.72 + offC * 0.45, cy - lenC * 0.45 - offC * 0.72);
        ctx.lineTo(cx + lenC * 0.72 + offC * 0.45, cy + lenC * 0.45 - offC * 0.72);
      }
      ctx.stroke();
    } else if (mat === 'cloth') {
      // クロス方向の色鉛筆織り目タッチ（布地のあたたかみ）
      strokePencilHatchBatch(ctx, bounds, baseAng + Math.PI * 0.48, {
        spacing: clamp(bounds.radius * 0.16, 2.8, 5.2),
        colorRgb: shadowRgb,
        opacity: 0.24,
        lineWidth: 0.95,
        rng: rng,
        region: 'all',
        maxLines: 22
      });
    } else if (mat === 'gold' || mat === 'beak') {
      // クリーム白鉛筆のきらめきハイライト筋
      ctx.strokeStyle = rgbaStr({ r: 255, g: 250, b: 222 }, 0.65);
      ctx.lineWidth = clamp(1.6 * scaleHint, 1.0, 2.4);
      ctx.beginPath();
      ctx.moveTo(bounds.minX + bounds.w * 0.20, bounds.minY + bounds.h * 0.26);
      ctx.quadraticCurveTo(
        bounds.minX + bounds.w * 0.45,
        bounds.minY + bounds.h * 0.18,
        bounds.minX + bounds.w * 0.68,
        bounds.minY + bounds.h * 0.40
      );
      ctx.stroke();
    }

    ctx.restore();
  }

  // ドライな色鉛筆／チャコールペンシル主線（芯の粒子がかすれ、ラフに2度なぞった手描き感）
  function drawPencilStroke(ctx, rawPoints, opts) {
    var closed = Boolean(opts.closed);
    var baseWidth = Math.max(0.55, opts.width || 1.9);
    var colorRgb = opts.colorRgb || parseColor(PENCIL_CHARCOAL, PENCIL_CHARCOAL);
    var opacity = clamp(opts.opacity == null ? 1 : opts.opacity, 0, 1);
    if (opacity <= 0.01) return;

    var seed = opts.seed || 1;
    var noiseTables = opts.noiseTables;
    var isInkMode = Boolean(opts.isInkMode);
    var samples = resampleCurve(rawPoints, closed, closed ? 2.5 : 2.2, closed ? 96 : 72);
    var n = samples.length;
    if (n < 2) return;

    var seedOff = (seed & 4095) * 0.171;
    var loopMax = closed ? n + 1 : n;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // 1) メイン色鉛筆／チャコール芯線（紙目による微細な途切れ＆ざらつき幅）
    // ※ 色・太さを変えずに2パス（主芯＋粒子かすれ芯）へまとめることで高速かつドライな質感を実現
    ctx.strokeStyle = rgbaStr(colorRgb, opacity * (isInkMode ? 0.92 : 0.84));
    ctx.lineWidth = baseWidth * (isInkMode ? 1.02 : 0.92);
    ctx.beginPath();
    var drawing = false;
    for (var i = 0; i < loopMax; i++) {
      var idx = closed ? i % n : i;
      var prev = closed ? samples[(idx - 1 + n) % n] : samples[Math.max(0, idx - 1)];
      var curr = samples[idx];
      var next = closed ? samples[(idx + 1) % n] : samples[Math.min(n - 1, idx + 1)];
      var tx = next.x - prev.x;
      var ty = next.y - prev.y;
      var tl = Math.hypot(tx, ty) || 1;
      var nx = -ty / tl;
      var ny = tx / tl;

      var nGrain = valueNoise2D(curr.x * 0.42 + seedOff, curr.y * 0.42 - seedOff, noiseTables);
      var nShake = valueNoise2D(curr.x * 0.18 - seedOff, curr.y * 0.18 + seedOff, noiseTables) - 0.5;
      var jAmp = Math.min(0.65, baseWidth * 0.24);
      var px = curr.x + nx * nShake * jAmp;
      var py = curr.y + ny * nShake * jAmp;

      // 稀に芯が紙の谷を飛び越えるドライかすれ（inkCanvas では途切れすぎないよう閾値を低く）
      var gapThresh = isInkMode ? 0.10 : 0.16;
      if (nGrain > gapThresh || i === 0 || i === loopMax - 1) {
        if (!drawing) {
          ctx.moveTo(px, py);
          drawing = true;
        } else {
          ctx.lineTo(px, py);
        }
      } else {
        drawing = false;
      }
    }
    ctx.stroke();

    // 2) 手描きスケッチの「2度なぞり」ラフ補助線（わずかにオフセットして色鉛筆らしい揺らぎ）
    var roughColor = isInkMode ? colorRgb : shiftColor(colorRgb, 4, 0.06, -0.05);
    ctx.strokeStyle = rgbaStr(roughColor, opacity * (isInkMode ? 0.56 : 0.46));
    ctx.lineWidth = Math.max(0.45, baseWidth * 0.56);
    ctx.beginPath();
    var draw2 = false;
    for (var k = 0; k < loopMax; k++) {
      var idx2 = closed ? k % n : k;
      var prev2 = closed ? samples[(idx2 - 1 + n) % n] : samples[Math.max(0, idx2 - 1)];
      var curr2 = samples[idx2];
      var next2 = closed ? samples[(idx2 + 1) % n] : samples[Math.min(n - 1, idx2 + 1)];
      var tx2 = next2.x - prev2.x;
      var ty2 = next2.y - prev2.y;
      var tl2 = Math.hypot(tx2, ty2) || 1;
      var nx2 = -ty2 / tl2;
      var ny2 = tx2 / tl2;

      var nSkip = valueNoise2D(curr2.x * 0.25 + seedOff * 1.7, curr2.y * 0.25 + seedOff, noiseTables);
      if (nSkip > 0.26) {
        var off2 = (valueNoise2D(curr2.x * 0.13 + seedOff, curr2.y * 0.13, noiseTables) - 0.5) * Math.min(1.35, baseWidth * 0.65);
        var ox = curr2.x + nx2 * (off2 + 0.28);
        var oy = curr2.y + ny2 * (off2 - 0.22);
        if (!draw2) {
          ctx.moveTo(ox, oy);
          draw2 = true;
        } else {
          ctx.lineTo(ox, oy);
        }
      } else {
        draw2 = false;
      }
    }
    ctx.stroke();

    // 3) 紙の山に擦れたクレパス・チャコール微細粉粒（ドライ粒子感の決め手）
    if (baseWidth >= 1.1) {
      ctx.fillStyle = rgbaStr(colorRgb, opacity * (isInkMode ? 0.50 : 0.42));
      ctx.beginPath();
      var stepDot = closed ? 2 : 2;
      for (var d = 0; d < n; d += stepDot) {
        var pt = samples[d];
        var nDust = valueNoise2D(pt.x * 0.65 + seedOff, pt.y * 0.65 - seedOff, noiseTables);
        if (nDust > 0.46) {
          var ang = nDust * Math.PI * 6;
          var dist = (nDust - 0.42) * baseWidth * 1.15;
          var rx = pt.x + Math.cos(ang) * dist;
          var ry = pt.y + Math.sin(ang) * dist;
          var rad = 0.35 + (nDust - 0.46) * baseWidth * 0.45;
          ctx.moveTo(rx + rad, ry);
          ctx.arc(rx, ry, rad, 0, Math.PI * 2);
        }
      }
      ctx.fill();
    }

    ctx.restore();
  }

  // 画風 ③ ポリゴン描画本体（ドライクレパス下地＋画用紙白抜き＋多色色鉛筆ハッチング）
  function renderPencilPolygon(ctx, shape, styledPts, seed, noiseTables, textures, logicalTileSize) {
    var opacity = clamp(shape.opacity == null ? 1 : shape.opacity, 0, 1);
    if (opacity <= 0.01) return;

    var bounds = computeBounds(styledPts);
    var rawFill = parseColor(shape.fill, '#7a6a58');
    var rawFill2 = parseColor(shape.fill2, null) || shiftColor(rawFill, 8, 0.04, -0.14);
    var tiny = isTinyAccent(shape, bounds);

    // 極小の目・白目ハイライトは元の明暗を保ち、通常パーツは絵本クレパス色へ変換
    var baseRgb = tiny ? rawFill : toPencilColor(rawFill, shape.material);
    var shadeBase = tiny ? rawFill2 : toPencilColor(rawFill2, shape.material);
    var lightRgb = toPencilHighlight(baseRgb);
    var shadowRgb = toPencilShadow(baseRgb, shadeBase);
    var rng = createRng(seed ^ 0x51a7b3);

    // glow レイヤーは輪郭線・点描・ハッチングを描かず、ごく淡く上品な楕円放射ウォッシュのみを描画
    if (shape.inkRole === 'glow') {
      ctx.save();
      var gRx = Math.max(1.5, bounds.w * 0.56);
      var gRy = Math.max(1.5, bounds.h * 0.56);
      ctx.translate(bounds.cx, bounds.cy);
      ctx.scale(gRx, gRy);
      var glowGrad = ctx.createRadialGradient(0, 0, 0.06, 0, 0, 1);
      glowGrad.addColorStop(0, rgbaStr(lightRgb, opacity * 0.36));
      glowGrad.addColorStop(0.55, rgbaStr(baseRgb, opacity * 0.16));
      glowGrad.addColorStop(1, rgbaStr(baseRgb, 0));
      ctx.fillStyle = glowGrad;
      ctx.beginPath();
      ctx.arc(0, 0, 1, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    ctx.save();
    if (!traceSmoothClosedPath(ctx, styledPts)) {
      ctx.restore();
      return;
    }
    ctx.clip();

    // --- 第1層：ドライ・クレパス下地（水彩の透明にじみではなく、マットなワックス顔料塗り） ---
    var waxGrad = ctx.createLinearGradient(bounds.minX, bounds.minY, bounds.maxX, bounds.maxY);
    waxGrad.addColorStop(0, rgbaStr(mixRgb(baseRgb, lightRgb, 0.38), opacity * 0.94));
    waxGrad.addColorStop(0.52, rgbaStr(baseRgb, opacity * 0.95));
    waxGrad.addColorStop(1, rgbaStr(mixRgb(shadeBase, shadowRgb, 0.35), opacity * 0.96));
    ctx.fillStyle = waxGrad;
    ctx.fillRect(bounds.minX - 2, bounds.minY - 2, bounds.w + 4, bounds.h + 4);

    // 粗め画用紙トゥース（紙の谷間が白くザラッと残るクレパス下地の粒子感！）
    if (textures && textures.toothCanvas && !tiny) {
      ctx.save();
      ctx.globalAlpha = 0.68;
      drawTiled(ctx, textures.toothCanvas, bounds.minX - 2, bounds.minY - 2, bounds.maxX + 2, bounds.maxY + 2, logicalTileSize);
      ctx.restore();
    }

    // --- 第2層：方向性色鉛筆ハッチング（多色ストロークのシャッシャッ重ね塗り） ---
    if (!tiny) {
      var hatchAngle = Number.isFinite(shape.textureAngle) ? shape.textureAngle : -0.62;
      // 葉や布など方向が水平すぎる場合は、絵本らしい軽快な斜めストロークへ少し傾ける
      if (shape.material === 'foliage' || shape.material === 'skin') {
        hatchAngle = -0.68 + (rng() - 0.5) * 0.25;
      } else if (shape.material === 'flame' || shape.material === 'ember') {
        hatchAngle = -Math.PI * 0.5 + (rng() - 0.5) * 0.22;
      }

      var baseSpacing = clamp(bounds.radius * 0.11, 2.0, 3.8);
      var strokeW = clamp(bounds.radius * 0.055, 0.95, 2.1);

      // 2a) ベース色鉛筆ストローク（少し色相をずらした2色の平行タッチ）
      strokePencilHatchBatch(ctx, bounds, hatchAngle, {
        spacing: baseSpacing,
        colorRgb: shiftColor(baseRgb, -7, 0.08, -0.04),
        opacity: opacity * 0.56,
        lineWidth: strokeW,
        rng: rng,
        region: 'all',
        maxLines: 44
      });
      strokePencilHatchBatch(ctx, bounds, hatchAngle + 0.12, {
        spacing: baseSpacing * 1.35,
        colorRgb: shiftColor(baseRgb, 9, 0.06, 0.03),
        opacity: opacity * 0.44,
        lineWidth: strokeW * 0.85,
        rng: rng,
        region: 'all',
        maxLines: 32
      });

      // 2b) 光側ハイライト色鉛筆（明るく暖かな色鉛筆を重ね塗り）
      strokePencilHatchBatch(ctx, bounds, hatchAngle - 0.16, {
        spacing: baseSpacing * 1.15,
        colorRgb: lightRgb,
        opacity: opacity * 0.58,
        lineWidth: strokeW * 0.95,
        rng: rng,
        region: 'light',
        maxLines: 28
      });

      // 2c) 影側シャドウ色鉛筆（角度を少し交差させた補色寄りの締め色ストローク）
      strokePencilHatchBatch(ctx, bounds, hatchAngle + 0.42, {
        spacing: baseSpacing * 1.1,
        colorRgb: shadowRgb,
        opacity: opacity * 0.54,
        lineWidth: strokeW * 0.9,
        rng: rng,
        region: 'shadow',
        maxLines: 30
      });

      // 2d) 材質別プロシージャル絵本タッチ
      drawPencilMaterialDetails(ctx, shape, bounds, baseRgb, lightRgb, shadowRgb, rng);

      // --- 第3層：ストロークの上からもう一度画用紙トゥースとワックス粒を重ねてドライ質感を定着 ---
      if (textures && textures.waxMulCanvas) {
        ctx.save();
        ctx.globalCompositeOperation = 'multiply';
        ctx.globalAlpha = 0.46;
        drawTiled(ctx, textures.waxMulCanvas, bounds.minX - 2, bounds.minY - 2, bounds.maxX + 2, bounds.maxY + 2, logicalTileSize);
        ctx.restore();
      }
      if (textures && textures.toothCanvas) {
        ctx.save();
        ctx.globalAlpha = 0.42;
        drawTiled(ctx, textures.toothCanvas, bounds.minX - 2, bounds.minY - 2, bounds.maxX + 2, bounds.maxY + 2, logicalTileSize);
        ctx.restore();
      }
    }

    ctx.restore();
  }

  // 画風 ③ inkCanvas 用ポリゴン描画（ドライな木炭・鉛筆デッサン骨格：黒塊化防止）
  function renderPencilInkPolygon(ctx, shape, styledPts, seed, noiseTables) {
    if (shape.inkRole === 'glow') return;
    var opacity = clamp(shape.opacity == null ? 1 : shape.opacity, 0, 1);
    if (opacity <= 0.01) return;

    var inkDeepRgb = parseColor(INK_COLOR_DEEP, INK_COLOR_DEEP);
    var inkMidRgb = parseColor(INK_COLOR_MID, INK_COLOR_MID);
    var bounds = computeBounds(styledPts);
    var hasSpine = Array.isArray(shape.spine) && shape.spine.length >= 2;
    var rng = createRng(seed ^ 0x33c5a1);

    // 1) inkRole === 'main' の骨格芯線（ベタ塗りは厳禁、ドライ木炭線＋粗めハッチで構成）
    if (shape.inkRole === 'main') {
      if (hasSpine) {
        var spinePts = new Array(shape.spine.length);
        var maxR = 1;
        for (var i = 0; i < shape.spine.length; i++) {
          spinePts[i] = [shape.spine[i][0], shape.spine[i][1]];
          var rv = Number.isFinite(shape.spine[i][2]) ? shape.spine[i][2] : 3;
          if (rv > maxR) maxR = rv;
        }
        var spineW = clamp(maxR * 0.72, 2.0, 6.2);
        drawPencilStroke(ctx, spinePts, {
          closed: false,
          width: spineW,
          colorRgb: inkDeepRgb,
          opacity: 0.90 * opacity,
          seed: seed ^ 0x5101,
          noiseTables: noiseTables,
          isInkMode: true
        });
      } else if (!isTinyAccent(shape, bounds)) {
        // spine なしの main パーツは粗めの木炭デッサン斜線（間隔広めでメタボール黒塊化を防止）
        ctx.save();
        if (traceSmoothClosedPath(ctx, styledPts)) {
          ctx.clip();
          var ang = Number.isFinite(shape.textureAngle) ? shape.textureAngle : -0.65;
          strokePencilHatchBatch(ctx, bounds, ang, {
            spacing: clamp(bounds.radius * 0.28, 5.8, 9.5),
            colorRgb: inkMidRgb,
            opacity: 0.76 * opacity,
            lineWidth: 1.55,
            rng: rng,
            region: 'shadow',
            maxLines: 10
          });
        }
        ctx.restore();
      }
    }

    // 2) ドライなチャコール濃墨輪郭線
    var hasStroke = Boolean(shape.stroke && shape.stroke !== 'none' && (shape.strokeWidth || 0) > 0);
    if (hasStroke || shape.inkRole === 'main') {
      var baseW = hasStroke ? shape.strokeWidth : clamp(bounds.radius * 0.08, 1.8, 3.0);
      var inkW = clamp(baseW * (shape.inkRole === 'detail' ? 1.18 : 1.42), 2.0, 4.6);
      drawPencilStroke(ctx, styledPts, {
        closed: true,
        width: inkW,
        colorRgb: inkDeepRgb,
        opacity: (shape.inkRole === 'detail' ? 0.86 : 0.96) * opacity,
        seed: seed ^ 0x7719,
        noiseTables: noiseTables,
        isInkMode: true
      });
    }
  }

  function initPencil(options) {
    var opts = options || {};
    var t0 = nowMs();
    if (opts.force === true) {
      pencilCache = null;
    }
    if (!pencilCache) {
      var noiseTables = buildNoiseTables(0x43524159); // 'CRAY'
      var textures = buildPencilTextures(noiseTables, opts);
      pencilCache = {
        noise: noiseTables,
        textures: textures
      };
    }
    var initMs = nowMs() - t0;
    return {
      ok: true,
      initMs: Number(initMs.toFixed(3)),
      backend: 'Canvas 2D Colored Pencil & Crayon'
    };
  }

  function renderPencilScene(sceneDoc, options) {
    var opts = options || {};
    if (!pencilCache) {
      initPencil(opts);
    } else if (!pencilCache.textures && (opts.createCanvas || typeof document !== 'undefined')) {
      pencilCache.textures = buildPencilTextures(pencilCache.noise, opts);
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
    var noiseTables = pencilCache.noise;
    var textures = pencilCache.textures;
    var logicalTileSize = docW * 0.42; // 粗め画用紙の粒子が絵本らしく視認できるスケール
    var charcoalRgb = parseColor(PENCIL_CHARCOAL, PENCIL_CHARCOAL);
    var inkDeepRgb = parseColor(INK_COLOR_DEEP, INK_COLOR_DEEP);

    colorCtx.save();
    colorCtx.scale(scaleX, scaleY);
    inkCtx.save();
    inkCtx.scale(scaleX, scaleY);

    for (var i = 0; i < shapes.length; i++) {
      var shape = shapes[i];
      if (!shape || !Array.isArray(shape.points) || shape.points.length < 2) continue;
      var seed = hashString('pencil::' + sceneKey + '::' + (shape.id || ('shape_' + i)));

      if (shape.kind === 'polygon') {
        if (shape.points.length < 3) continue;
        // 色鉛筆・絵本らしい温かな手描き輪郭揺らぎ
        var styledPts = buildStyledPolygon(shape.points, seed, shape.maxRadius, noiseTables, 1.12);

        // 1) カラーレイヤー：ドライクレパス＋多色色鉛筆ハッチング塗り
        renderPencilPolygon(colorCtx, shape, styledPts, seed, noiseTables, textures, logicalTileSize);

        // 2) カラーレイヤー：固有色ブレンドの色鉛筆／チャコール輪郭線（glow には輪郭線を描かない）
        if (shape.inkRole !== 'glow' && shape.stroke && shape.stroke !== 'none' && (shape.strokeWidth || 0) > 0) {
          var rawStroke = parseColor(shape.stroke, PENCIL_CHARCOAL);
          var rawFill = parseColor(shape.fill, PENCIL_CHARCOAL);
          var tintedOutline = mixRgb(
            shiftColor(toPencilColor(rawFill, shape.material), 4, 0.08, -0.32),
            mixRgb(rawStroke, charcoalRgb, 0.55),
            0.62
          );
          drawPencilStroke(colorCtx, styledPts, {
            closed: true,
            width: clamp(shape.strokeWidth * 0.98, 0.9, 3.4),
            colorRgb: tintedOutline,
            opacity: clamp((shape.opacity == null ? 1 : shape.opacity) * 0.92, 0, 1),
            seed: seed ^ 0x2468,
            noiseTables: noiseTables,
            isInkMode: false
          });
        }

        // 3) 墨レイヤー：ドライ木炭デッサン骨格
        renderPencilInkPolygon(inkCtx, shape, styledPts, seed, noiseTables);
      } else if (shape.kind === 'polyline') {
        if (shape.inkRole === 'glow') continue;
        var lineOp = clamp(shape.opacity == null ? 1 : shape.opacity, 0, 1);
        if (lineOp <= 0.01) continue;
        var rawLineCol = parseColor(shape.stroke, PENCIL_CHARCOAL);
        var pencilLineCol = mixRgb(toPencilColor(rawLineCol, shape.material), charcoalRgb, 0.35);
        var lineW = Math.max(0.6, shape.strokeWidth || 1.7);

        drawPencilStroke(colorCtx, shape.points, {
          closed: false,
          width: lineW,
          colorRgb: pencilLineCol,
          opacity: lineOp,
          seed: seed ^ 0x1357,
          noiseTables: noiseTables,
          isInkMode: false
        });

        if (shape.inkRole !== 'glow') {
          drawPencilStroke(inkCtx, shape.points, {
            closed: false,
            width: lineW * (shape.inkRole === 'detail' ? 1.15 : 1.28),
            colorRgb: inkDeepRgb,
            opacity: (shape.inkRole === 'detail' ? 0.85 : 0.95) * lineOp,
            seed: seed ^ 0x9bdf,
            noiseTables: noiseTables,
            isInkMode: true
          });
        }
      }
    }

    // 全体仕上げ（カラーレイヤー）：輪郭含め描画済みアルファ内部のみに極薄ドライ紙目かすれを付与
    // ※ destination-out は既存アルファを減らすだけなので背景透過 100% 維持
    if (textures && textures.dryOutCanvas) {
      colorCtx.save();
      colorCtx.globalCompositeOperation = 'destination-out';
      colorCtx.globalAlpha = 0.24;
      drawTiled(colorCtx, textures.dryOutCanvas, 0, 0, docW, docH, logicalTileSize);
      colorCtx.restore();

      inkCtx.save();
      inkCtx.globalCompositeOperation = 'destination-out';
      inkCtx.globalAlpha = 0.38;
      drawTiled(inkCtx, textures.dryOutCanvas, 0, 0, docW, docH, logicalTileSize);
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
   * 【画風 ④】博物誌・細密ペン水彩エンジン（id: 'botanical_pen'）
   * ========================================================================== */

  // 19世紀博物図譜の透明水彩顔料パレットへ調律（澄んだ上品な天然顔料トーン）
  function toBotanicalColor(rgb, material) {
    var hsl = rgbToHsl(rgb);
    var h = hsl.h;
    var s = hsl.s;
    var l = hsl.l;

    // 濃い黒・髪・瞳はセピア〜アイアンゴール系へ上品にまとめる
    if (l < 0.16 && s < 0.25) {
      return { r: 49, g: 39, b: 33 };
    }

    if (material === 'foliage' || (h >= 75 && h <= 165)) {
      // ボタニカルグリーン（少し青み・品のある植物図鑑緑、明度を澄ませる）
      h += 10;
      s = clamp(s * 0.78, 0.14, 0.56);
      l = clamp(l + 0.08, 0.30, 0.84);
    } else if (material === 'wood') {
      // バーントシェンナ＆アンバー
      h = clamp(h - 3, 18, 38);
      s = clamp(s * 0.80, 0.18, 0.54);
      l = clamp(l + 0.07, 0.30, 0.80);
    } else if (material === 'flame' || material === 'ember') {
      // 透明バーミリオン＆イエローオーカー（澄み切った図鑑の発色）
      s = clamp(s * 0.84, 0.32, 0.76);
      l = clamp(l + 0.06, 0.38, 0.92);
    } else if (h >= 175 && h <= 255) {
      // プルシアンブルー・インディゴの透明グレーズ
      h += 6;
      s = clamp(s * 0.76, 0.18, 0.58);
      l = clamp(l + 0.09, 0.32, 0.86);
    } else if (material === 'gold' || material === 'beak') {
      // イエローオーカー＆ネイプルズイエロー
      h = clamp(h - 2, 34, 52);
      s = clamp(s * 0.82, 0.25, 0.66);
      l = clamp(l + 0.06, 0.40, 0.90);
    } else {
      // 肌・羽根・赤系など全般：彩度を少し抑えて透明水彩グレーズらしく澄ませる
      s = clamp(s * 0.78, 0.08, 0.62);
      l = clamp(l + 0.08, 0.28, 0.92);
    }

    var classical = hslToRgb(h, s, l);
    // 博物図譜の羊皮紙・コットン紙の透明感をほのかに宿す
    return mixRgb(classical, { r: 252, g: 247, b: 236 }, 0.10);
  }

  // 画風 ④ 事前テクスチャ生成（19世紀レイド紙の極めて繊細な紙目）
  function buildBotanicalTextures(noiseTables, options) {
    var tile = TILE_SIZE;
    var laidCanvas = createCanvasElement(tile, tile, options);
    if (!laidCanvas) return null;

    var ctx = laidCanvas.getContext('2d');
    if (!ctx) return null;

    var img = ctx.createImageData(tile, tile);
    var data = img.data;
    var invTile = 1 / tile;
    var x, y, idx;
    for (y = 0; y < tile; y++) {
      var ny = y * invTile;
      // 銅版画・博物図譜用紙の微細な横簀の目（laid lines）
      var laidLine = Math.sin(ny * Math.PI * 2 * 48) * 0.5 + 0.5;
      for (x = 0; x < tile; x++) {
        var nx = x * invTile;
        var nBroad = tileNoise2D(nx * 10, ny * 10, 10, noiseTables);
        var nFine = tileNoise2D(nx * 48, ny * 48, 48, noiseTables);
        var chainLine = (x % 64 === 0 || x % 64 === 1) ? 0.85 : 1.0;
        var val = (nBroad * 0.38 + nFine * 0.44 + laidLine * 0.18) * chainLine;

        // 輝度 232..255 の極めて上品で濁りのない上質紙グレイン
        var lum = clamp(Math.round(232 + val * 23), 230, 255);
        idx = (y * tile + x) * 4;
        data[idx] = lum;
        data[idx + 1] = clamp(lum - 2, 228, 255);
        data[idx + 2] = clamp(lum - 6, 224, 255);
        data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);

    return {
      laidCanvas: laidCanvas
    };
  }

  // カリグラフィック Gペン／丸ペン線（極めてシャープ・かすれなし・光側 0.55x / 影側 1.35x）
  function drawDipPenStroke(ctx, rawPoints, opts) {
    var closed = Boolean(opts.closed);
    var baseWidth = Math.max(0.35, opts.width || 1.25);
    var colorRgb = opts.colorRgb || parseColor(BOTANICAL_SEPIA, BOTANICAL_SEPIA);
    var opacity = clamp(opts.opacity == null ? 1 : opts.opacity, 0, 1);
    if (opacity <= 0.01) return;

    var taper = Array.isArray(opts.taper) && opts.taper.length >= 2
      ? opts.taper
      : (closed ? [1, 1] : [0.16, 0.12]);
    var lightBias = opts.lightBias !== false;
    var seed = opts.seed || 1;
    var noiseTables = opts.noiseTables;
    var radiusProfile = opts.radiusProfile || null;

    var samples = resampleCurve(rawPoints, closed, closed ? 2.4 : 2.0, closed ? 112 : 84);
    var n = samples.length;
    if (n < 2) return;

    var seedOff = (seed & 4095) * 0.113;
    var leftPts = new Array(n);
    var rightPts = new Array(n);

    for (var i = 0; i < n; i++) {
      var prev = closed ? samples[(i - 1 + n) % n] : samples[Math.max(0, i - 1)];
      var curr = samples[i];
      var next = closed ? samples[(i + 1) % n] : samples[Math.min(n - 1, i + 1)];

      var tx = next.x - prev.x;
      var ty = next.y - prev.y;
      var tl = Math.hypot(tx, ty) || 1;
      tx /= tl;
      ty /= tl;
      var nx = -ty;
      var ny = tx;

      // つけペン特有のわずかなペン圧リズム（毛筆より格段に精密でブレが少ない）
      var nFlex = valueNoise2D(curr.x * 0.07 + seedOff, curr.y * 0.07 - seedOff, noiseTables);
      var profile = 1.0;

      if (radiusProfile) {
        profile = radiusProfile(curr.u);
      } else if (!closed) {
        // 開曲線：針のようにシャープな入り抜き＋Gペンのカリグラフィックな中腹抑揚
        var u = curr.u;
        var sScale = clamp(taper[0] * 0.45, 0.06, 0.9);
        var eScale = clamp(taper[1] * 0.45, 0.06, 0.9);
        if (u < 0.18) {
          profile = lerp(sScale, 1.08, smoothstep(u / 0.18));
        } else if (u > 0.80) {
          profile = lerp(1.04, eScale, smoothstep((u - 0.80) / 0.20));
        } else {
          // ペン先角度（右斜め下ストロークでスリットが開き太くなる Gペン物理特性）
          var nibFlex = Math.abs(tx * 0.55 + ty * 0.83);
          profile = 0.72 + nibFlex * 0.48;
        }
      } else if (lightBias) {
        // 閉じた輪郭：左上光側は極細 0.55x、右下影側は締まった 1.35x
        var lightDot = nx * -0.707 + ny * -0.707; // +1(左上) .. -1(右下)
        profile = lerp(1.35, 0.55, (lightDot + 1) * 0.5);
      }

      var w = Math.max(0.24, baseWidth * profile * (0.90 + nFlex * 0.20));
      var half = w * 0.5;
      leftPts[i] = [curr.x + nx * half, curr.y + ny * half];
      rightPts[i] = [curr.x - nx * half, curr.y - ny * half];
    }

    ctx.save();
    ctx.fillStyle = rgbaStr(colorRgb, opacity);
    ctx.beginPath();
    if (closed) {
      ctx.moveTo(leftPts[0][0], leftPts[0][1]);
      for (var a = 1; a < n; a++) ctx.lineTo(leftPts[a][0], leftPts[a][1]);
      ctx.closePath();

      ctx.moveTo(rightPts[n - 1][0], rightPts[n - 1][1]);
      for (var b = n - 2; b >= 0; b--) ctx.lineTo(rightPts[b][0], rightPts[b][1]);
      ctx.closePath();
      ctx.fill('nonzero');
    } else {
      ctx.moveTo(leftPts[0][0], leftPts[0][1]);
      for (var c = 1; c < n; c++) ctx.lineTo(leftPts[c][0], leftPts[c][1]);
      for (var d = n - 1; d >= 0; d--) ctx.lineTo(rightPts[d][0], rightPts[d][1]);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // 細密ペン・平行ハッチング／クロスハッチング（1 パス一括描画）
  function drawFinePenHatching(ctx, bounds, angle, opts) {
    var spacing = Math.max(1.4, opts.spacing || 2.8);
    var colorRgb = opts.colorRgb;
    var opacity = clamp(opts.opacity == null ? 0.65 : opts.opacity, 0, 1);
    if (opacity <= 0.01) return;

    var lineWidth = Math.max(0.28, opts.lineWidth || 0.48);
    var minShadow = opts.minShadow == null ? 0.36 : opts.minShadow; // 0(左上明部) .. 1(右下暗部)
    var curveAmp = opts.curveAmp == null ? 0.12 : opts.curveAmp;
    var maxLines = opts.maxLines || 52;
    var rng = opts.rng;

    var cosA = Math.cos(angle);
    var sinA = Math.sin(angle);
    var perpX = -sinA;
    var perpY = cosA;

    var diag = Math.hypot(bounds.w, bounds.h);
    var count = clamp(Math.ceil((diag * 1.1) / spacing), 5, maxLines);

    ctx.save();
    ctx.strokeStyle = rgbaStr(colorRgb, opacity);
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';
    ctx.beginPath();

    for (var i = 0; i < count; i++) {
      var off = ((i + 0.5) / count - 0.5) * diag * 1.1;
      var mx = bounds.cx + perpX * off;
      var my = bounds.cy + perpY * off;

      // このハッチライン沿いに 2 点間の影区間を解析的に決定（左上→右下軸への射影）
      // lightProj(s) = ((mx + cosA*s - cx)/w + (my + sinA*s - cy)/h) * 0.5 + 0.5  in [0..1]
      var invW = 1 / Math.max(1, bounds.w);
      var invH = 1 / Math.max(1, bounds.h);
      var baseShadow = ((mx - bounds.cx) * invW + (my - bounds.cy) * invH) * 0.5 + 0.5;
      var slope = (cosA * invW + sinA * invH) * 0.5;

      var halfL = diag * 0.58;
      var sStart = -halfL;
      var sEnd = halfL;

      if (minShadow > 0) {
        // 微細な揺らぎを付けて機械的な直線の境界線にならないようにする
        var thresh = minShadow + (rng() - 0.5) * 0.08;
        if (Math.abs(slope) < 1e-4) {
          if (baseShadow < thresh) continue;
        } else {
          var sCut = (thresh - baseShadow) / slope;
          if (slope > 0) {
            sStart = Math.max(sStart, sCut);
          } else {
            sEnd = Math.min(sEnd, sCut);
          }
        }
      }

      if (sEnd - sStart < 1.8) continue;

      var x0 = mx + cosA * sStart;
      var y0 = my + sinA * sStart;
      var x1 = mx + cosA * sEnd;
      var y1 = my + sinA * sEnd;

      // 曲面をなぞる銅版画のわずかな等高線カーブ
      var segLen = sEnd - sStart;
      var bend = (off >= 0 ? 1 : -1) * Math.min(5.5, segLen * curveAmp);
      var cx = (x0 + x1) * 0.5 + perpX * bend;
      var cy = (y0 + y1) * 0.5 + perpY * bend;

      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(cx, cy, x1, y1);
    }

    ctx.stroke();
    ctx.restore();
  }

  // 細密点描（スティップリング）陰影（1 パス一括 fill で高速）
  function drawStippling(ctx, bounds, colorRgb, opacity, density, minShadow, maxShadow, rng) {
    var area = bounds.w * bounds.h;
    var count = clamp(Math.round(Math.sqrt(area) * density), 12, 95);
    if (count <= 0 || opacity <= 0.01) return;

    ctx.save();
    ctx.fillStyle = rgbaStr(colorRgb, opacity);
    ctx.beginPath();

    // 黄金角＋決定論ジッターで均質かつ自然な手打ち点描分布を作る
    for (var i = 0; i < count; i++) {
      var u = rng();
      var v = rng();
      var px = bounds.minX + u * bounds.w;
      var py = bounds.minY + v * bounds.h;
      var shadow = (u + v) * 0.5;
      if (shadow < minShadow || shadow > maxShadow) continue;

      // 暗部ほど採用確率とドット径がわずかに増す
      var t = (shadow - minShadow) / Math.max(0.05, maxShadow - minShadow);
      if (rng() > 0.28 + t * 0.72) continue;
      var r = 0.30 + t * 0.32;
      ctx.moveTo(px + r, py);
      ctx.arc(px, py, r, 0, Math.PI * 2);
    }

    ctx.fill();
    ctx.restore();
  }

  // 材質別・博物図鑑プロシージャル細密ペン描写（クリップ内で実行）
  function drawBotanicalMaterialPenwork(ctx, shape, bounds, sepiaRgb, deepTintRgb, rng) {
    var mat = shape.material || 'cloth';
    var angle = Number.isFinite(shape.textureAngle) ? shape.textureAngle : 0.65;
    var scaleHint = clamp(bounds.radius / 26, 0.4, 1.8);
    var penInk = mixRgb(sepiaRgb, deepTintRgb, 0.22);

    if (mat === 'feather') {
      // 羽根：極細二本線羽軸＋精密な羽枝平行細線＋羽先影のクロスハッチ
      var cosF = Math.cos(angle);
      var sinF = Math.sin(angle);
      var pX = -sinF;
      var pY = cosF;
      var barbs = clamp(Math.round(14 + scaleHint * 14), 10, 34);

      ctx.save();
      ctx.lineCap = 'round';
      // 二本線の繊細な羽軸
      ctx.strokeStyle = rgbaStr(penInk, 0.66);
      ctx.lineWidth = 0.42;
      ctx.beginPath();
      var halfAxis = bounds.radius * 0.88;
      ctx.moveTo(bounds.cx - cosF * halfAxis + pX * 0.45, bounds.cy - sinF * halfAxis + pY * 0.45);
      ctx.lineTo(bounds.cx + cosF * halfAxis + pX * 0.45, bounds.cy + sinF * halfAxis + pY * 0.45);
      ctx.moveTo(bounds.cx - cosF * halfAxis - pX * 0.45, bounds.cy - sinF * halfAxis - pY * 0.45);
      ctx.lineTo(bounds.cx + cosF * halfAxis - pX * 0.45, bounds.cy + sinF * halfAxis - pY * 0.45);
      ctx.stroke();

      // 整然と並ぶ精密な羽枝（バーブ）
      ctx.strokeStyle = rgbaStr(penInk, 0.56);
      ctx.lineWidth = 0.40;
      ctx.beginPath();
      for (var k = 0; k < barbs; k++) {
        var frac = (k + 0.5) / barbs - 0.5;
        var along = frac * bounds.radius * 1.65;
        var bx = bounds.cx + cosF * along;
        var by = bounds.cy + sinF * along;
        for (var side = -1; side <= 1; side += 2) {
          var bAng = angle + side * 0.46;
          var bLen = bounds.radius * (0.38 + (1 - Math.abs(frac) * 1.4) * 0.34);
          var ex = bx + Math.cos(bAng) * bLen;
          var ey = by + Math.sin(bAng) * bLen;
          var cx = (bx + ex) * 0.5 + cosF * 1.4;
          var cy = (by + ey) * 0.5 + sinF * 1.4;
          ctx.moveTo(bx, by);
          ctx.quadraticCurveTo(cx, cy, ex, ey);
        }
      }
      ctx.stroke();
      ctx.restore();

      // 羽根の影側に細密クロスハッチ
      drawFinePenHatching(ctx, bounds, angle + 0.85, {
        spacing: clamp(bounds.radius * 0.11, 2.2, 3.6),
        colorRgb: sepiaRgb,
        opacity: 0.48,
        lineWidth: 0.42,
        minShadow: 0.52,
        curveAmp: 0.08,
        maxLines: 36,
        rng: rng
      });
    } else if (mat === 'wood') {
      // 樹皮の精密縦刻線ハッチ＋暗部クロスハッチ
      var cosW = Math.cos(angle);
      var sinW = Math.sin(angle);
      var wPerpX = -sinW;
      var wPerpY = cosW;
      var barkLines = clamp(Math.round(12 + scaleHint * 12), 10, 32);

      ctx.save();
      ctx.lineCap = 'round';
      ctx.strokeStyle = rgbaStr(penInk, 0.62);
      ctx.lineWidth = 0.48;
      ctx.beginPath();
      for (var w = 0; w < barkLines; w++) {
        var wOff = ((w + 0.5) / barkLines - 0.5) * bounds.radius * 1.7;
        var wx = bounds.cx + wPerpX * wOff;
        var wy = bounds.cy + wPerpY * wOff;
        // 樹皮らしい不連続な刻線（1本あたり 2〜3 セグメント）
        var segs = 2 + (w % 2);
        for (var sg = 0; sg < segs; sg++) {
          var s0 = (-0.9 + (sg / segs) * 1.8 + rng() * 0.18) * bounds.radius;
          var s1 = s0 + (0.45 + rng() * 0.55) * bounds.radius;
          var x0 = wx + cosW * s0;
          var y0 = wy + sinW * s0;
          var x1 = wx + cosW * s1;
          var y1 = wy + sinW * s1;
          var bendW = (rng() - 0.5) * 2.2;
          ctx.moveTo(x0, y0);
          ctx.quadraticCurveTo((x0 + x1) * 0.5 + wPerpX * bendW, (y0 + y1) * 0.5 + wPerpY * bendW, x1, y1);
        }
      }
      ctx.stroke();
      ctx.restore();

      // 影側の斜めクロスハッチ（幹の円柱立体感）
      drawFinePenHatching(ctx, bounds, angle + 1.05, {
        spacing: clamp(bounds.radius * 0.10, 2.0, 3.2),
        colorRgb: sepiaRgb,
        opacity: 0.58,
        lineWidth: 0.45,
        minShadow: 0.46,
        curveAmp: 0.14,
        maxLines: 44,
        rng: rng
      });
      drawFinePenHatching(ctx, bounds, angle - 0.72, {
        spacing: clamp(bounds.radius * 0.12, 2.4, 3.6),
        colorRgb: sepiaRgb,
        opacity: 0.44,
        lineWidth: 0.40,
        minShadow: 0.68,
        curveAmp: 0.10,
        maxLines: 34,
        rng: rng
      });
    } else if (mat === 'foliage') {
      // ボタニカルアート王道：繊細な葉脈＋縁の平行ハッチ＋点描（スティップリング）陰影
      var cosL = Math.cos(angle);
      var sinL = Math.sin(angle);
      var lPerpX = -sinL;
      var lPerpY = cosL;
      var veins = clamp(Math.round(5 + scaleHint * 5), 4, 12);

      ctx.save();
      ctx.lineCap = 'round';
      ctx.strokeStyle = rgbaStr(penInk, 0.58);
      ctx.lineWidth = 0.50;
      ctx.beginPath();
      // 主脈
      ctx.moveTo(bounds.cx - cosL * bounds.radius * 0.72, bounds.cy - sinL * bounds.radius * 0.72);
      ctx.quadraticCurveTo(
        bounds.cx + lPerpX * 1.5,
        bounds.cy + lPerpY * 1.5,
        bounds.cx + cosL * bounds.radius * 0.74,
        bounds.cy + sinL * bounds.radius * 0.74
      );
      // 側脈
      for (var v = 0; v < veins; v++) {
        var vf = ((v + 0.5) / veins - 0.5) * bounds.radius * 1.25;
        var vx = bounds.cx + cosL * vf;
        var vy = bounds.cy + sinL * vf;
        var sideV = v % 2 === 0 ? 1 : -1;
        var vAng = angle + sideV * 0.62;
        var vLen = bounds.radius * (0.28 + rng() * 0.24);
        ctx.moveTo(vx, vy);
        ctx.quadraticCurveTo(
          vx + Math.cos(vAng) * vLen * 0.55 + cosL * 1.2,
          vy + Math.sin(vAng) * vLen * 0.55 + sinL * 1.2,
          vx + Math.cos(vAng) * vLen,
          vy + Math.sin(vAng) * vLen
        );
      }
      ctx.stroke();
      ctx.restore();

      // 影側の精密平行ハッチ＆クロスハッチ
      drawFinePenHatching(ctx, bounds, angle + 0.78, {
        spacing: clamp(bounds.radius * 0.11, 2.2, 3.4),
        colorRgb: penInk,
        opacity: 0.54,
        lineWidth: 0.44,
        minShadow: 0.42,
        curveAmp: 0.12,
        maxLines: 40,
        rng: rng
      });
      drawFinePenHatching(ctx, bounds, angle - 0.55, {
        spacing: clamp(bounds.radius * 0.14, 2.6, 4.0),
        colorRgb: sepiaRgb,
        opacity: 0.42,
        lineWidth: 0.38,
        minShadow: 0.66,
        curveAmp: 0.10,
        maxLines: 30,
        rng: rng
      });
      // 葉の中間〜影部のボタニカル点描
      drawStippling(ctx, bounds, penInk, 0.55, 1.35, 0.26, 0.88, rng);
    } else if (mat === 'flame' || mat === 'ember') {
      // 銅版画エングレーヴィング風の流麗な炎曲線ハッチ＋外縁刻線
      var curves = clamp(Math.round(7 + scaleHint * 8), 6, 20);
      ctx.save();
      ctx.lineCap = 'round';
      ctx.strokeStyle = rgbaStr(penInk, 0.54);
      ctx.lineWidth = 0.44;
      ctx.beginPath();
      for (var fl = 0; fl < curves; fl++) {
        var fracF = (fl + 0.5) / curves;
        var sx = bounds.minX + bounds.w * (0.12 + fracF * 0.76);
        var sy = bounds.maxY - bounds.h * (0.04 + Math.abs(fracF - 0.5) * 0.36);
        var ex = bounds.cx + (sx - bounds.cx) * 0.32;
        var ey = bounds.minY + bounds.h * (0.06 + Math.abs(fracF - 0.5) * 0.45);
        var sway = (fracF < 0.5 ? -1 : 1) * bounds.w * 0.16;
        ctx.moveTo(sx, sy);
        ctx.bezierCurveTo(
          sx + sway,
          lerp(sy, ey, 0.34),
          ex - sway * 0.75,
          lerp(sy, ey, 0.68),
          ex,
          ey
        );
      }
      ctx.stroke();
      ctx.restore();

      // 外縁影側に繊細な銅版画斜めハッチ
      drawFinePenHatching(ctx, bounds, -0.45, {
        spacing: clamp(bounds.radius * 0.12, 2.3, 3.6),
        colorRgb: penInk,
        opacity: 0.42,
        lineWidth: 0.38,
        minShadow: 0.54,
        curveAmp: 0.15,
        maxLines: 32,
        rng: rng
      });
    } else if (mat === 'skin') {
      // 肌は強い黒線を避け、繊細な点描（スティップリング）＋極淡い1次ハッチのみ
      drawStippling(ctx, bounds, penInk, 0.52, 1.5, 0.34, 0.96, rng);
      drawFinePenHatching(ctx, bounds, 0.72, {
        spacing: clamp(bounds.radius * 0.12, 2.3, 3.4),
        colorRgb: penInk,
        opacity: 0.36,
        lineWidth: 0.36,
        minShadow: 0.62,
        curveAmp: 0.14,
        maxLines: 28,
        rng: rng
      });
    } else if (mat === 'hair') {
      // 髪：毛流れに沿う精密な平行ペン彫り線
      drawFinePenHatching(ctx, bounds, angle, {
        spacing: clamp(bounds.radius * 0.09, 1.7, 2.8),
        colorRgb: sepiaRgb,
        opacity: 0.68,
        lineWidth: 0.48,
        minShadow: 0.18,
        curveAmp: 0.16,
        maxLines: 44,
        rng: rng
      });
      drawFinePenHatching(ctx, bounds, angle + 0.58, {
        spacing: clamp(bounds.radius * 0.12, 2.3, 3.4),
        colorRgb: sepiaRgb,
        opacity: 0.48,
        lineWidth: 0.40,
        minShadow: 0.64,
        curveAmp: 0.10,
        maxLines: 30,
        rng: rng
      });
    } else if (mat === 'gold' || mat === 'beak') {
      // 金属・太陽・くちばし：銅版画の鏡面光沢表現（明部白抜き＋影側の精密平行ハッチ＆点描）
      drawFinePenHatching(ctx, bounds, 0.68, {
        spacing: clamp(bounds.radius * 0.10, 2.0, 3.2),
        colorRgb: penInk,
        opacity: 0.58,
        lineWidth: 0.44,
        minShadow: 0.44,
        curveAmp: 0.12,
        maxLines: 38,
        rng: rng
      });
      drawFinePenHatching(ctx, bounds, -0.42, {
        spacing: clamp(bounds.radius * 0.13, 2.5, 3.8),
        colorRgb: sepiaRgb,
        opacity: 0.44,
        lineWidth: 0.38,
        minShadow: 0.68,
        curveAmp: 0.10,
        maxLines: 28,
        rng: rng
      });
      drawStippling(ctx, bounds, penInk, 0.44, 0.95, 0.30, 0.72, rng);
    } else {
      // cloth その他：等高線ハッチング＋暗部クロスハッチ＋点描
      drawFinePenHatching(ctx, bounds, angle + 0.62, {
        spacing: clamp(bounds.radius * 0.10, 2.0, 3.3),
        colorRgb: penInk,
        opacity: 0.56,
        lineWidth: 0.45,
        minShadow: 0.38,
        curveAmp: 0.15,
        maxLines: 44,
        rng: rng
      });
      drawFinePenHatching(ctx, bounds, angle - 0.48, {
        spacing: clamp(bounds.radius * 0.13, 2.4, 3.8),
        colorRgb: sepiaRgb,
        opacity: 0.46,
        lineWidth: 0.40,
        minShadow: 0.64,
        curveAmp: 0.11,
        maxLines: 34,
        rng: rng
      });
      drawStippling(ctx, bounds, penInk, 0.45, 0.9, 0.28, 0.68, rng);
    }
  }

  // 画風 ④ ポリゴン描画本体（澄んだ透明水彩グレーズ＋細密ペンハッチング＆点描）
  function renderBotanicalPolygon(ctx, shape, styledPts, seed, textures, logicalTileSize) {
    var opacity = clamp(shape.opacity == null ? 1 : shape.opacity, 0, 1);
    if (opacity <= 0.01) return;

    var bounds = computeBounds(styledPts);
    var rawFill = parseColor(shape.fill, '#7a6a58');
    var rawFill2 = parseColor(shape.fill2, null) || shiftColor(rawFill, 6, 0.04, -0.14);
    var tiny = isTinyAccent(shape, bounds);

    var glazeRgb = tiny ? rawFill : toBotanicalColor(rawFill, shape.material);
    var glazeDeep = tiny ? rawFill2 : toBotanicalColor(rawFill2, shape.material);
    var sepiaRgb = parseColor(BOTANICAL_SEPIA, BOTANICAL_SEPIA);
    var paperWhite = { r: 253, g: 250, b: 242 };
    var rng = createRng(seed ^ 0x82b41f);

    // glow レイヤーはペン線・ハッチング・点描を一切描かず、ごく淡く上品な透明水彩ウォッシュのみを描画
    if (shape.inkRole === 'glow') {
      ctx.save();
      var gRx = Math.max(1.5, bounds.w * 0.56);
      var gRy = Math.max(1.5, bounds.h * 0.56);
      ctx.translate(bounds.cx, bounds.cy);
      ctx.scale(gRx, gRy);
      var glowGrad = ctx.createRadialGradient(0, 0, 0.05, 0, 0, 1);
      glowGrad.addColorStop(0, rgbaStr(glazeRgb, opacity * 0.34));
      glowGrad.addColorStop(0.55, rgbaStr(glazeDeep, opacity * 0.14));
      glowGrad.addColorStop(1, rgbaStr(glazeDeep, 0));
      ctx.fillStyle = glowGrad;
      ctx.beginPath();
      ctx.arc(0, 0, 1, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    ctx.save();
    if (!traceSmoothClosedPath(ctx, styledPts)) {
      ctx.restore();
      return;
    }
    ctx.clip();

    // --- 第1層：澄み切った淡い透明水彩グレーズ下塗り（左上ハイライトを大きく抜く） ---
    var litGlaze = mixRgb(glazeRgb, paperWhite, tiny ? 0.12 : 0.54);
    var midGlaze = mixRgb(glazeRgb, paperWhite, tiny ? 0.04 : 0.18);
    var shadowGlaze = shiftColor(glazeDeep, 4, 0.05, -0.08);

    var washGrad = ctx.createLinearGradient(bounds.minX, bounds.minY, bounds.maxX, bounds.maxY);
    washGrad.addColorStop(0, rgbaStr(litGlaze, opacity * (tiny ? 0.96 : 0.80)));
    washGrad.addColorStop(0.45, rgbaStr(midGlaze, opacity * (tiny ? 0.98 : 0.84)));
    washGrad.addColorStop(1, rgbaStr(shadowGlaze, opacity * (tiny ? 0.98 : 0.88)));
    ctx.fillStyle = washGrad;
    ctx.fillRect(bounds.minX - 2, bounds.minY - 2, bounds.w + 4, bounds.h + 4);

    if (!tiny) {
      // 左上の清冽な水彩ハイライト抜き
      var hx = bounds.minX + bounds.w * 0.25;
      var hy = bounds.minY + bounds.h * 0.22;
      var hr = bounds.radius * 0.58;
      var hiGrad = ctx.createRadialGradient(hx, hy, hr * 0.04, hx, hy, hr);
      hiGrad.addColorStop(0, rgbaStr(paperWhite, opacity * 0.46));
      hiGrad.addColorStop(0.6, rgbaStr(paperWhite, opacity * 0.14));
      hiGrad.addColorStop(1, rgbaStr(paperWhite, 0));
      ctx.fillStyle = hiGrad;
      ctx.fillRect(bounds.minX - 2, bounds.minY - 2, bounds.w + 4, bounds.h + 4);

      // 繊細な透明水彩ウェットエッジ（細く上品な顔料縁取り）
      traceSmoothClosedPath(ctx, styledPts);
      ctx.strokeStyle = rgbaStr(shiftColor(glazeDeep, 4, 0.10, -0.14), opacity * 0.26);
      ctx.lineWidth = clamp(bounds.radius * 0.055, 0.8, 2.2);
      ctx.stroke();

      // 19世紀レイド紙の極薄グレイン（クリップ内 multiply）
      if (textures && textures.laidCanvas) {
        ctx.save();
        ctx.globalCompositeOperation = 'multiply';
        ctx.globalAlpha = 0.34;
        drawTiled(ctx, textures.laidCanvas, bounds.minX - 2, bounds.minY - 2, bounds.maxX + 2, bounds.maxY + 2, logicalTileSize);
        ctx.restore();
      }

      // --- 第2層：プロシージャル細密ペン・ハッチング＆クロスハッチング＆点描 ---
      drawBotanicalMaterialPenwork(ctx, shape, bounds, sepiaRgb, shadowGlaze, rng);
    }

    ctx.restore();
  }

  // 画風 ④ inkCanvas 用ポリゴン描画（シャープなつけペン銅版画図譜・黒塊化防止）
  function renderBotanicalInkPolygon(ctx, shape, styledPts, seed, noiseTables) {
    if (shape.inkRole === 'glow') return;
    var opacity = clamp(shape.opacity == null ? 1 : shape.opacity, 0, 1);
    if (opacity <= 0.01) return;

    var inkDeepRgb = parseColor(INK_COLOR_DEEP, INK_COLOR_DEEP);
    var inkMidRgb = parseColor(INK_COLOR_MID, INK_COLOR_MID);
    var bounds = computeBounds(styledPts);
    var hasSpine = Array.isArray(shape.spine) && shape.spine.length >= 2;
    var rng = createRng(seed ^ 0x62d911);

    // 1) inkRole === 'main' の骨格線または適度な間隔の陰影ハッチ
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
        var spineW = clamp(maxR * 0.68, 1.7, 5.6);
        drawDipPenStroke(ctx, spinePts, {
          closed: false,
          width: spineW,
          colorRgb: inkDeepRgb,
          opacity: 0.94 * opacity,
          taper: [0.35, 0.28],
          seed: seed ^ 0x4121,
          noiseTables: noiseTables,
          radiusProfile: function (u) {
            var idxF = u * (spineRadii.length - 1);
            var i0 = Math.floor(idxF);
            var i1 = Math.min(spineRadii.length - 1, i0 + 1);
            var r = lerp(spineRadii[i0], spineRadii[i1], idxF - i0);
            var edgeFade = u < 0.08 ? lerp(0.45, 1, u / 0.08) : (u > 0.92 ? lerp(1, 0.35, (u - 0.92) / 0.08) : 1);
            return clamp((r / maxR) * edgeFade, 0.22, 1.08);
          }
        });
      } else if (!isTinyAccent(shape, bounds)) {
        // メタボールで潰れない線間隔（5.4 以上）のシャープな銅版画陰影ハッチ
        ctx.save();
        if (traceSmoothClosedPath(ctx, styledPts)) {
          ctx.clip();
          var hAng = Number.isFinite(shape.textureAngle) ? shape.textureAngle + 0.65 : 0.72;
          drawFinePenHatching(ctx, bounds, hAng, {
            spacing: clamp(bounds.radius * 0.26, 5.4, 8.8),
            colorRgb: inkMidRgb,
            opacity: 0.84 * opacity,
            lineWidth: 1.05,
            minShadow: 0.42,
            curveAmp: 0.12,
            maxLines: 12,
            rng: rng
          });
        }
        ctx.restore();
      }
    }

    // 2) シャープなカリグラフィック Gペン輪郭線（かすれなし）
    var hasStroke = Boolean(shape.stroke && shape.stroke !== 'none' && (shape.strokeWidth || 0) > 0);
    if (hasStroke || shape.inkRole === 'main') {
      var baseW = hasStroke ? shape.strokeWidth : clamp(bounds.radius * 0.065, 1.3, 2.4);
      var inkW = clamp(baseW * (shape.inkRole === 'detail' ? 1.08 : 1.30), 1.65, 3.8);
      drawDipPenStroke(ctx, styledPts, {
        closed: true,
        width: inkW,
        colorRgb: inkDeepRgb,
        opacity: (shape.inkRole === 'detail' ? 0.90 : 0.98) * opacity,
        seed: seed ^ 0x89ab,
        noiseTables: noiseTables,
        lightBias: true
      });
    }
  }

  function initBotanical(options) {
    var opts = options || {};
    var t0 = nowMs();
    if (opts.force === true) {
      botanicalCache = null;
    }
    if (!botanicalCache) {
      var noiseTables = buildNoiseTables(0x424f5441); // 'BOTA'
      var textures = buildBotanicalTextures(noiseTables, opts);
      botanicalCache = {
        noise: noiseTables,
        textures: textures
      };
    }
    var initMs = nowMs() - t0;
    return {
      ok: true,
      initMs: Number(initMs.toFixed(3)),
      backend: 'Canvas 2D Botanical Dip-Pen & Watercolor'
    };
  }

  function renderBotanicalScene(sceneDoc, options) {
    var opts = options || {};
    if (!botanicalCache) {
      initBotanical(opts);
    } else if (!botanicalCache.textures && (opts.createCanvas || typeof document !== 'undefined')) {
      botanicalCache.textures = buildBotanicalTextures(botanicalCache.noise, opts);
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
    var noiseTables = botanicalCache.noise;
    var textures = botanicalCache.textures;
    var logicalTileSize = docW * 0.58;
    var sepiaRgb = parseColor(BOTANICAL_SEPIA, BOTANICAL_SEPIA);
    var inkDeepRgb = parseColor(INK_COLOR_DEEP, INK_COLOR_DEEP);

    colorCtx.save();
    colorCtx.scale(scaleX, scaleY);
    inkCtx.save();
    inkCtx.scale(scaleX, scaleY);

    for (var i = 0; i < shapes.length; i++) {
      var shape = shapes[i];
      if (!shape || !Array.isArray(shape.points) || shape.points.length < 2) continue;
      var seed = hashString('botanical::' + sceneKey + '::' + (shape.id || ('shape_' + i)));

      if (shape.kind === 'polygon') {
        if (shape.points.length < 3) continue;
        // 博物図鑑らしい精密・端正な輪郭（揺らぎを極めて小さく抑える）
        var styledPts = buildStyledPolygon(shape.points, seed, shape.maxRadius, noiseTables, 0.32);

        // 1) カラーレイヤー：澄んだ透明水彩グレーズ＋細密ペンハッチング＆点描
        renderBotanicalPolygon(colorCtx, shape, styledPts, seed, textures, logicalTileSize);

        // 2) カラーレイヤー：カリグラフィック Gペン／丸ペン輪郭線（glow には輪郭線を描かない）
        var hasStroke = Boolean(shape.stroke && shape.stroke !== 'none' && (shape.strokeWidth || 0) > 0);
        if (shape.inkRole !== 'glow' && (hasStroke || shape.inkRole === 'main')) {
          var penBaseW = hasStroke ? shape.strokeWidth * 0.66 : 0.72;
          var penColor = hasStroke
            ? mixRgb(sepiaRgb, parseColor(shape.stroke, BOTANICAL_SEPIA), 0.25)
            : sepiaRgb;
          drawDipPenStroke(colorCtx, styledPts, {
            closed: true,
            width: clamp(penBaseW, 0.58, 2.05),
            colorRgb: penColor,
            opacity: clamp((shape.opacity == null ? 1 : shape.opacity) * 0.96, 0, 1),
            seed: seed ^ 0x2468,
            noiseTables: noiseTables,
            lightBias: true
          });
        }

        // 3) 墨レイヤー：シャープなつけペン図譜線画
        renderBotanicalInkPolygon(inkCtx, shape, styledPts, seed, noiseTables);
      } else if (shape.kind === 'polyline') {
        if (shape.inkRole === 'glow') continue;
        var lineOp = clamp(shape.opacity == null ? 1 : shape.opacity, 0, 1);
        if (lineOp <= 0.01) continue;
        var rawCol = parseColor(shape.stroke, BOTANICAL_SEPIA);
        // 明るい装飾ハイライト線は上品な薄色に保ち、暗いディテール線はアイアンゴールインクへ
        var rawHsl = rgbToHsl(rawCol);
        var penLineRgb = rawHsl.l > 0.68
          ? toBotanicalColor(rawCol, shape.material)
          : mixRgb(sepiaRgb, rawCol, 0.28);
        var lineW = clamp((shape.strokeWidth || 1.4) * 0.68, 0.45, 2.1);
        var lineTaper = Array.isArray(shape.taper) ? shape.taper : [0.22, 0.16];

        drawDipPenStroke(colorCtx, shape.points, {
          closed: false,
          width: lineW,
          colorRgb: penLineRgb,
          opacity: lineOp * 0.96,
          taper: lineTaper,
          seed: seed ^ 0x1357,
          noiseTables: noiseTables,
          lightBias: false
        });

        if (shape.inkRole !== 'glow') {
          drawDipPenStroke(inkCtx, shape.points, {
            closed: false,
            width: clamp((shape.strokeWidth || 1.5) * (shape.inkRole === 'detail' ? 0.92 : 1.12), 0.9, 3.2),
            colorRgb: inkDeepRgb,
            opacity: (shape.inkRole === 'detail' ? 0.88 : 0.96) * lineOp,
            taper: lineTaper,
            seed: seed ^ 0x9bdf,
            noiseTables: noiseTables,
            lightBias: false
          });
        }
      }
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

  /* --------------------------------------------------------------------------
   * 公開オブジェクト構築・グローバル／Node エクスポート
   * -------------------------------------------------------------------------- */
  var pencilApi = {
    id: 'colored_pencil',
    name: 'colored_pencil',
    label: '③ 色鉛筆・クレパス絵本',
    shortLabel: '色鉛筆・クレパス',
    init: initPencil,
    renderScene: renderPencilScene,
    _internal: {
      hashString: hashString,
      createRng: createRng,
      toPencilColor: toPencilColor,
      toPencilShadow: toPencilShadow,
      toPencilHighlight: toPencilHighlight
    }
  };

  var botanicalApi = {
    id: 'botanical_pen',
    name: 'botanical_pen',
    label: '④ 博物誌・細密ペン水彩',
    shortLabel: '博物誌ペン水彩',
    init: initBotanical,
    renderScene: renderBotanicalScene,
    _internal: {
      hashString: hashString,
      createRng: createRng,
      toBotanicalColor: toBotanicalColor
    }
  };

  if (global && typeof global === 'object') {
    global.App17StylePencilEngine = pencilApi;
    global.App17StyleBotanicalEngine = botanicalApi;
    global.App17StyleEngines = global.App17StyleEngines || {};
    global.App17StyleEngines.colored_pencil = pencilApi;
    global.App17StyleEngines.botanical_pen = botanicalApi;
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      colored_pencil: pencilApi,
      botanical_pen: botanicalApi
    };
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
