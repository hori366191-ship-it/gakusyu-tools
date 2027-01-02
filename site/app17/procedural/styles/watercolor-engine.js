/* ============================================================================
 * 漢字の成り立ち（app17）次世代プロシージャル描画ラボ
 * 【案 1】プロシージャル水彩・毛筆絵本エンジン（Canvas 2D）
 *
 * - 外部画像・外部ライブラリゼロで、児童書・学習図鑑品質の手描き水彩＋毛筆表現を生成
 * - 背景は完全透過（app17 v2 の SVG メタボール墨フィルターとの安全な接続を保証）
 * - ブラウザ（window.App17WatercolorEngine）および Node（module.exports）両対応
 * ============================================================================ */
(function (global) {
  'use strict';

  var ENGINE_NAME = 'watercolor';
  var ENGINE_LABEL = '案1：水彩・毛筆絵本 (Canvas 2D)';
  var BACKEND_NAME = 'Canvas 2D Procedural Watercolor';
  var LOGICAL_SIZE = 200;
  var PAPER_TILE_SIZE = 256;
  var NOISE_TABLE_SIZE = 256;
  var INK_COLOR_DEEP = '#1c1917';
  var INK_COLOR_MID = '#292524';

  // 事前計算リソースのキャッシュ（init() で構築、options.force で再構築）
  var cache = null;

  /* --------------------------------------------------------------------------
   * 時間計測ユーティリティ（ブラウザ / Node 両対応）
   * -------------------------------------------------------------------------- */
  function nowMs() {
    if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
      return performance.now();
    }
    return Date.now();
  }

  /* --------------------------------------------------------------------------
   * 決定論的ハッシュ・擬似乱数・2D バリューノイズ / FBM
   * -------------------------------------------------------------------------- */

  // 文字列から 32bit 符号なし整数シードを生成（FNV-1a）
  function hashString(str) {
    var s = String(str == null ? '' : str);
    var h = 2166136261 >>> 0;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  }

  // Mulberry32 決定論的擬似乱数生成器（[0, 1) を返す）
  function createRng(seed) {
    var a = (seed >>> 0) || 1;
    return function next() {
      a = (a + 0x6d2b79f5) >>> 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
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

  // 事前計算ノイズテーブル（256x256 周期テーブル）を構築
  function buildNoiseTables() {
    var rng = createRng(0x57415445); // 固定決定論シード
    var perm = new Uint8Array(NOISE_TABLE_SIZE * 2);
    var vals = new Float32Array(NOISE_TABLE_SIZE);
    var i;
    for (i = 0; i < NOISE_TABLE_SIZE; i++) {
      perm[i] = i;
      vals[i] = rng();
    }
    // Fisher-Yates シャッフル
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

  // 2D 周期バリューノイズ（戻り値: [0, 1]）
  function valueNoise2D(x, y, tables) {
    var t = tables || (cache && cache.noise) || buildNoiseTables();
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

    var ix0 = lerp(v00, v10, u);
    var ix1 = lerp(v01, v11, u);
    return lerp(ix0, ix1, v);
  }

  // シームレス周期 2D バリューノイズ（period は 2 のべき乗または正整数）
  function tileNoise2D(x, y, period, tables) {
    var t = tables || (cache && cache.noise) || buildNoiseTables();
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

  // 2D フラクタルブラウン運動（FBM、戻り値: [0, 1]）
  function fbm2D(x, y, octaves, tables) {
    var oct = octaves || 3;
    var sum = 0;
    var amp = 0.5;
    var norm = 0;
    var freq = 1;
    for (var i = 0; i < oct; i++) {
      sum += valueNoise2D(x * freq, y * freq, tables) * amp;
      norm += amp;
      amp *= 0.5;
      freq *= 2.03;
    }
    return norm > 0 ? sum / norm : 0.5;
  }

  /* --------------------------------------------------------------------------
   * 色解析・水彩カラーハーモニー変換ユーティリティ
   * -------------------------------------------------------------------------- */
  function parseColor(input, fallbackHex) {
    var s = typeof input === 'string' ? input.trim() : '';
    if (!s || s === 'none' || s === 'transparent') {
      if (!fallbackHex) return null;
      s = fallbackHex;
    }
    // #rgb または #rrggbb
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
    // rgb(...) / rgba(...)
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
   * Canvas 生成ヘルパー（ブラウザ / テストモック対応）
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

  /* --------------------------------------------------------------------------
   * 事前計算テクスチャ生成（和紙グレイン・和紙繊維・紙目かすれマスク）
   * -------------------------------------------------------------------------- */
  function buildPaperTextures(noiseTables, options) {
    var tile = PAPER_TILE_SIZE;
    var grainCanvas = createCanvasElement(tile, tile, options);
    var fiberCanvas = createCanvasElement(tile, tile, options);
    var inkToothCanvas = createCanvasElement(tile, tile, options);
    if (!grainCanvas || !fiberCanvas || !inkToothCanvas) {
      return null;
    }

    var gCtx = grainCanvas.getContext('2d');
    var fCtx = fiberCanvas.getContext('2d');
    var tCtx = inkToothCanvas.getContext('2d');
    if (!gCtx || !fCtx || !tCtx) {
      return null;
    }

    // 1) 和紙グレイン（multiply 用：白〜極淡い暖灰の紙目凹凸。色を濁らせない高輝度設計）
    var gImg = gCtx.createImageData(tile, tile);
    var gData = gImg.data;

    // 2) 墨のかすれ用（destination-out で紙目の凸部を極薄く抜く透過粒子）
    var tImg = tCtx.createImageData(tile, tile);
    var tData = tImg.data;

    var invTile = 1 / tile;
    var x, y, idx;
    for (y = 0; y < tile; y++) {
      var ny = y * invTile;
      for (x = 0; x < tile; x++) {
        var nx = x * invTile;
        // シームレス周期ノイズの3層合成（和紙のうねり＋中目の凹凸＋微細粒状）
        var nCoarse = tileNoise2D(nx * 8, ny * 8, 8, noiseTables);
        var nMid = tileNoise2D(nx * 24, ny * 24, 24, noiseTables);
        var nFine = tileNoise2D(nx * 64, ny * 64, 64, noiseTables);
        // 紙漉きの横方向繊維感をわずかに付与
        var nWeave = tileNoise2D(nx * 16, ny * 48, 48, noiseTables);
        var paper = nCoarse * 0.30 + nMid * 0.34 + nFine * 0.24 + nWeave * 0.12;

        // 輝度 216〜255 の範囲に収め、水彩の彩度を保ちつつ紙の凹凸だけを表現
        var lum = clamp(Math.round(218 + paper * 37), 214, 255);
        idx = (y * tile + x) * 4;
        gData[idx] = lum;
        gData[idx + 1] = clamp(lum - 2, 210, 255);
        gData[idx + 2] = clamp(lum - 6, 206, 255);
        gData[idx + 3] = 255;

        // 紙の凸部分のみ極薄く墨を抜くアルファ（0〜28 程度の繊細な紙目）
        var tooth = paper > 0.62 ? Math.round((paper - 0.62) / 0.38 * 34) : 0;
        tData[idx] = 0;
        tData[idx + 1] = 0;
        tData[idx + 2] = 0;
        tData[idx + 3] = clamp(tooth, 0, 36);
      }
    }
    gCtx.putImageData(gImg, 0, 0);
    tCtx.putImageData(tImg, 0, 0);

    // 3) 透過ベース和紙繊維＋紙目オーバーレイ（source-atop で背景透過を一切壊さず合成）
    fCtx.clearRect(0, 0, tile, tile);
    var rng = createRng(0x57415348);

    // 紙目の微細な明暗ドット（透過ベース）
    for (var d = 0; d < 260; d++) {
      var dx = rng() * tile;
      var dy = rng() * tile;
      var dr = 0.7 + rng() * 2.2;
      var isLight = rng() > 0.48;
      fCtx.fillStyle = isLight
        ? 'rgba(255,252,244,' + (0.045 + rng() * 0.055).toFixed(4) + ')'
        : 'rgba(110,95,78,' + (0.03 + rng() * 0.045).toFixed(4) + ')';
      // シームレス化のため端をラップ描画
      for (var ox = -1; ox <= 1; ox++) {
        for (var oy = -1; oy <= 1; oy++) {
          var px = dx + ox * tile;
          var py = dy + oy * tile;
          if (px >= -dr && px <= tile + dr && py >= -dr && py <= tile + dr) {
            fCtx.beginPath();
            fCtx.arc(px, py, dr, 0, Math.PI * 2);
            fCtx.fill();
          }
        }
      }
    }

    // 和紙の有機的な楮（こうぞ）繊維（極細のカーブ繊維をラップ描画）
    fCtx.lineCap = 'round';
    for (var f = 0; f < 95; f++) {
      var fx = rng() * tile;
      var fy = rng() * tile;
      var len = 7 + rng() * 19;
      var ang = rng() * Math.PI * 2;
      var bend = (rng() - 0.5) * 7;
      var ex = fx + Math.cos(ang) * len;
      var ey = fy + Math.sin(ang) * len;
      var cx = (fx + ex) * 0.5 - Math.sin(ang) * bend;
      var cy = (fy + ey) * 0.5 + Math.cos(ang) * bend;
      var brightFiber = rng() > 0.42;

      fCtx.strokeStyle = brightFiber
        ? 'rgba(255,251,240,' + (0.08 + rng() * 0.09).toFixed(4) + ')'
        : 'rgba(128,110,88,' + (0.05 + rng() * 0.07).toFixed(4) + ')';
      fCtx.lineWidth = 0.55 + rng() * 0.65;

      for (var wx = -1; wx <= 1; wx++) {
        for (var wy = -1; wy <= 1; wy++) {
          var sx = fx + wx * tile;
          var sy = fy + wy * tile;
          var tex = ex + wx * tile;
          var tey = ey + wy * tile;
          if (
            Math.max(sx, tex) < -4 || Math.min(sx, tex) > tile + 4 ||
            Math.max(sy, tey) < -4 || Math.min(sy, tey) > tile + 4
          ) {
            continue;
          }
          fCtx.beginPath();
          fCtx.moveTo(sx, sy);
          fCtx.quadraticCurveTo(cx + wx * tile, cy + wy * tile, tex, tey);
          fCtx.stroke();
        }
      }
    }

    return {
      grainCanvas: grainCanvas,
      fiberCanvas: fiberCanvas,
      inkToothCanvas: inkToothCanvas
    };
  }

  // タイル Canvas を指定領域へ高速に敷き詰める
  function drawTiled(ctx, tileCanvas, minX, minY, maxX, maxY, tileDrawSize) {
    var step = tileDrawSize || PAPER_TILE_SIZE;
    var startX = Math.floor(minX / step) * step;
    var startY = Math.floor(minY / step) * step;
    for (var y = startY; y < maxY; y += step) {
      for (var x = startX; x < maxX; x += step) {
        ctx.drawImage(tileCanvas, x, y, step, step);
      }
    }
  }

  /* --------------------------------------------------------------------------
   * ジオメトリ処理：バウンディングボックス・重心・有機手描き揺らぎ・リサンプリング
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

  // ポリゴン輪郭に微細な有機的手描き揺らぎを与える（決定論的）
  function buildOrganicPolygon(points, seed, maxRadius, noiseTables) {
    var n = points.length;
    if (n < 3) return points;

    // 末尾が先頭と重複している場合は取り除く
    var last = points[n - 1];
    var first = points[0];
    var count = n;
    if (Math.hypot(last[0] - first[0], last[1] - first[1]) < 0.05 && n > 3) {
      count = n - 1;
    }

    var bounds = computeBounds(points);
    var baseAmp = clamp((maxRadius || bounds.radius * 0.28) * 0.045, 0.28, 1.15);
    // 極小パーツ（目・火の粉など）は形が崩れないよう揺らぎを抑える
    if (bounds.w < 10 && bounds.h < 10) {
      baseAmp *= 0.35;
    }
    var seedOffX = ((seed & 1023) * 0.173);
    var seedOffY = (((seed >>> 10) & 1023) * 0.219);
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

      var n1 = valueNoise2D(curr[0] * 0.075 + seedOffX, curr[1] * 0.075 + seedOffY, noiseTables) - 0.5;
      var n2 = valueNoise2D(curr[0] * 0.19 + seedOffY, curr[1] * 0.19 + seedOffX, noiseTables) - 0.5;
      var disp = (n1 * 1.4 + n2 * 0.6) * baseAmp;
      out[i] = [curr[0] + nx * disp, curr[1] + ny * disp];
    }
    return out;
  }

  // 滑らかな閉曲線パスをコンテキストに構築（中点二次ベジェ）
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

  // 開いた点列・閉じた点列を滑らかにリサンプリングして毛筆用サンプル配列を返す
  function resampleCurve(points, closed, targetStep) {
    var n = points.length;
    if (n < 2) return [];

    // 重複連続点を除去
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

    // 全長を計算してリサンプリング総点数を決定（計算量の上限を確保）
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
    var sampleCount = clamp(Math.ceil(totalLen / step), 8, closed ? 96 : 72);
    var out = [];

    // Catmull-Rom スプライン補間で等間隔に近い滑らかな点列を生成
    function getPt(idx) {
      if (closed) {
        return clean[((idx % m) + m) % m];
      }
      return clean[clamp(idx, 0, m - 1)];
    }

    var accum = 0;
    var segIdx = 0;
    var totalSamples = closed ? sampleCount : sampleCount + 1;
    for (var k = 0; k < totalSamples; k++) {
      var u = closed ? k / sampleCount : k / sampleCount;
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
   * プロシージャル毛筆ブラシ（可変線幅リボン＋墨だまり＋多条毛束かすれ）
   * -------------------------------------------------------------------------- */
  function drawBrushStroke(ctx, rawPoints, opts) {
    var closed = Boolean(opts.closed);
    var baseWidth = Math.max(0.45, opts.width || 2.0);
    var colorRgb = opts.colorRgb || { r: 28, g: 25, b: 23 };
    var opacity = clamp(opts.opacity == null ? 1 : opts.opacity, 0, 1);
    if (opacity <= 0.01) return;

    var taper = Array.isArray(opts.taper) && opts.taper.length >= 2
      ? opts.taper
      : (closed ? [1, 1] : [0.35, 0.2]);
    var seed = opts.seed || 1;
    var noiseTables = opts.noiseTables;
    var lightBias = opts.lightBias !== false; // 左上光源で線を細く・右下を太く
    var bristles = opts.bristles == null ? 2 : opts.bristles;
    var radiusProfile = opts.radiusProfile || null; // spine 由来の半径プロファイル関数

    var samples = resampleCurve(rawPoints, closed, closed ? 3.2 : 2.6);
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

      // 局所曲率（曲がり角でわずかに筆圧が乗る）
      var d1x = curr.x - prev.x;
      var d1y = curr.y - prev.y;
      var d2x = next.x - curr.x;
      var d2y = next.y - curr.y;
      var l1 = Math.hypot(d1x, d1y) || 1;
      var l2 = Math.hypot(d2x, d2y) || 1;
      var dot = clamp((d1x * d2x + d1y * d2y) / (l1 * l2), -1, 1);
      var bend = 1 - dot; // 0..2

      // 筆圧ノイズ（有機的な太細のリズム）
      var nPressure = valueNoise2D(curr.x * 0.085 + seedOff, curr.y * 0.085 + seedOff * 0.7, noiseTables);
      var nTremor = valueNoise2D(curr.x * 0.24 - seedOff, curr.y * 0.24 + seedOff, noiseTables) - 0.5;

      // 入り抜き（taper）または輪郭の明暗抑揚
      var profile = 1.0;
      if (radiusProfile) {
        profile = radiusProfile(curr.u);
      } else if (!closed) {
        var u = curr.u;
        var sScale = clamp(taper[0], 0.05, 1.5);
        var eScale = clamp(taper[1], 0.05, 1.5);
        if (u < 0.16) {
          profile = lerp(sScale, 1.06, smoothstep(u / 0.16));
        } else if (u > 0.82) {
          profile = lerp(1.03, eScale, smoothstep((u - 0.82) / 0.18));
        } else {
          // 中間部の自然な抑揚
          profile = 0.96 + 0.12 * Math.sin(u * Math.PI);
        }
      } else if (lightBias) {
        // 閉じた輪郭では左上側（法線が左上向き）を繊細に、右下側（影側）を力強く
        var lightDot = (nx * -0.707 + ny * -0.707); // 左上向きで +1、右下向きで -1
        profile = 1.0 - lightDot * 0.22;
      }

      var w = baseWidth * profile * (0.80 + nPressure * 0.42 + Math.min(bend, 0.7) * 0.22);
      w = Math.max(0.28, w);
      widths[i] = w;

      // 穂先のわずかな左右ブレ
      var jitter = nTremor * Math.min(0.45, baseWidth * 0.16);
      var cx = curr.x + nx * jitter;
      var cy = curr.y + ny * jitter;
      var half = w * 0.5;
      leftPts[i] = [cx + nx * half, cy + ny * half];
      rightPts[i] = [cx - nx * half, cy - ny * half];
    }

    ctx.save();

    // 1) メイン墨身リボン（可変線幅ポリゴン塗りつぶし）
    ctx.fillStyle = rgbaStr(colorRgb, opacity * 0.94);
    ctx.beginPath();
    if (closed) {
      // 外周（左縁・順方向）→ 内周（右縁・逆方向）を nonzero で塗りつぶし
      // ※ evenodd ではなく nonzero にすることで、炎の先端など鋭角で内周が自己交差しても穴が空かない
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

      // 始筆の墨だまり（打ち込みの自然な丸み）
      if (taper[0] >= 0.22) {
        var sr = Math.max(0.45, widths[0] * 0.54);
        ctx.beginPath();
        ctx.arc(samples[0].x, samples[0].y, sr, 0, Math.PI * 2);
        ctx.fill();
      }
      // 終筆の墨だまり（止め表現のときのみ）
      if (taper[1] >= 0.30) {
        var er = Math.max(0.45, widths[n - 1] * 0.52);
        ctx.beginPath();
        ctx.arc(samples[n - 1].x, samples[n - 1].y, er, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 2) 多条毛束のかすれストローク（筆の穂先が紙目を擦る手描き感）
    if (bristles > 0 && baseWidth >= 0.9) {
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (var b = 0; b < bristles; b++) {
        var side = b % 2 === 0 ? 1 : -1;
        var offsetFactor = (0.34 + b * 0.14) * side;
        var bSeed = seedOff + (b + 1) * 19.3;
        ctx.strokeStyle = rgbaStr(colorRgb, opacity * (0.28 - b * 0.05));
        ctx.lineWidth = Math.max(0.35, baseWidth * (0.24 - b * 0.04));

        var drawing = false;
        ctx.beginPath();
        var loopMax = closed ? n + 1 : n;
        for (var k = 0; k < loopMax; k++) {
          var idx = closed ? k % n : k;
          var pt = samples[idx];
          // かすれの途切れ判定（ノイズが閾値を超えた区間だけ穂先が紙に触れる）
          var dry = valueNoise2D(pt.x * 0.16 + bSeed, pt.y * 0.16 - bSeed, noiseTables);
          if (dry > 0.34) {
            var ox = pt.x + normalsX[idx] * widths[idx] * offsetFactor;
            var oy = pt.y + normalsY[idx] * widths[idx] * offsetFactor;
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

  /* --------------------------------------------------------------------------
   * 材質別プロシージャル筆致（クリップ内で実行）
   * -------------------------------------------------------------------------- */
  function drawMaterialTexture(ctx, shape, bounds, baseRgb, shadeRgb, rng, noiseTables) {
    var mat = shape.material || 'cloth';
    var angle = Number.isFinite(shape.textureAngle) ? shape.textureAngle : 0;
    var cosA = Math.cos(angle);
    var sinA = Math.sin(angle);
    var area = bounds.w * bounds.h;
    var scaleHint = clamp(Math.sqrt(area) / 48, 0.35, 1.8);

    ctx.save();
    ctx.lineCap = 'round';

    if (mat === 'wood') {
      // 木目・樹皮の乾いた筆致筋（textureAngle に沿って波打つ筋）
      var darkWood = shiftColor(shadeRgb, -4, 0.06, -0.16);
      var lightWood = shiftColor(baseRgb, 8, -0.04, 0.15);
      var lineCount = clamp(Math.round(6 + scaleHint * 7), 5, 16);
      var perpX = -sinA;
      var perpY = cosA;
      var spanAlong = bounds.radius * 1.15;
      var spanAcross = bounds.radius * 0.85;

      for (var i = 0; i < lineCount; i++) {
        var frac = (i + 0.5) / lineCount - 0.5;
        var off = frac * spanAcross * 2 + (rng() - 0.5) * 3.0;
        var mx = bounds.cx + perpX * off;
        var my = bounds.cy + perpY * off;
        var isHighlight = i % 3 === 0;
        ctx.strokeStyle = rgbaStr(isHighlight ? lightWood : darkWood, isHighlight ? 0.22 : 0.28);
        ctx.lineWidth = (0.7 + rng() * 1.2) * clamp(scaleHint, 0.6, 1.3);

        ctx.beginPath();
        var steps = 6;
        for (var s = 0; s <= steps; s++) {
          var t = (s / steps) * 2 - 1;
          var px = mx + cosA * t * spanAlong;
          var py = my + sinA * t * spanAlong;
          var wave = (valueNoise2D(px * 0.08 + i * 2.1, py * 0.08, noiseTables) - 0.5) * 4.5;
          var wx = px + perpX * wave;
          var wy = py + perpY * wave;
          if (s === 0) ctx.moveTo(wx, wy);
          else ctx.lineTo(wx, wy);
        }
        ctx.stroke();
      }
    } else if (mat === 'foliage') {
      // 葉の瑞々しい黄緑〜深緑の点描・水彩濃淡斑
      var sunLeaf = shiftColor(baseRgb, -14, 0.14, 0.16);
      var deepLeaf = shiftColor(shadeRgb, 12, 0.08, -0.14);
      var dabCount = clamp(Math.round(10 + scaleHint * 14), 8, 28);
      for (var d = 0; d < dabCount; d++) {
        var rx = bounds.minX + rng() * bounds.w;
        var ry = bounds.minY + rng() * bounds.h;
        // 左上に明るい新芽タッチ、右下に深い葉影タッチを配置
        var lightWeight = ((rx - bounds.minX) / bounds.w + (ry - bounds.minY) / bounds.h) * 0.5;
        var isBright = lightWeight < 0.48 + (rng() - 0.5) * 0.28;
        var col = isBright ? sunLeaf : deepLeaf;
        var radX = (2.4 + rng() * 5.2) * clamp(scaleHint, 0.65, 1.35);
        var radY = radX * (0.45 + rng() * 0.45);
        var rot = angle + (rng() - 0.5) * 1.4;

        ctx.save();
        ctx.translate(rx, ry);
        ctx.rotate(rot);
        ctx.fillStyle = rgbaStr(col, isBright ? 0.28 : 0.26);
        ctx.beginPath();
        ctx.ellipse(0, 0, radX, radY, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    } else if (mat === 'flame' || mat === 'ember') {
      // 内側から発光するような鮮やかな山吹〜朱赤のブレンド＋揺らめき筋
      var coreGlow = { r: 255, g: 244, b: 176 };
      var midFire = shiftColor(baseRgb, 6, 0.15, 0.12);
      var tipRed = shiftColor(shadeRgb, -8, 0.15, -0.06);

      // 下部中央寄りの強い内発光
      var gx = bounds.cx - bounds.w * 0.04;
      var gy = bounds.minY + bounds.h * 0.64;
      var gr = Math.max(bounds.w, bounds.h) * 0.62;
      var fg = ctx.createRadialGradient(gx, gy, gr * 0.06, gx, gy, gr);
      fg.addColorStop(0, rgbaStr(coreGlow, mat === 'ember' ? 0.72 : 0.58));
      fg.addColorStop(0.45, rgbaStr(midFire, 0.28));
      fg.addColorStop(1, rgbaStr(tipRed, 0));
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = fg;
      ctx.fillRect(bounds.minX, bounds.minY, bounds.w, bounds.h);

      // 立ち上る炎の光の筋
      ctx.globalCompositeOperation = 'source-over';
      var wisps = clamp(Math.round(3 + scaleHint * 4), 3, 9);
      for (var f = 0; f < wisps; f++) {
        var sx = bounds.minX + bounds.w * (0.2 + rng() * 0.6);
        var sy = bounds.maxY - bounds.h * (0.1 + rng() * 0.25);
        var ex = sx + (bounds.cx - sx) * 0.35 + (rng() - 0.5) * 8;
        var ey = bounds.minY + bounds.h * (0.08 + rng() * 0.35);
        var cx1 = (sx + ex) * 0.5 + (rng() - 0.5) * 10;
        var cy1 = (sy + ey) * 0.5;
        ctx.strokeStyle = rgbaStr(f % 2 === 0 ? coreGlow : tipRed, f % 2 === 0 ? 0.34 : 0.24);
        ctx.lineWidth = (1.1 + rng() * 1.6) * clamp(scaleHint, 0.5, 1.2);
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo(cx1, cy1, ex, ey);
        ctx.stroke();
      }
    } else if (mat === 'feather') {
      // textureAngle に沿う繊細な羽毛タッチ＋淡い羽軸ハイライト
      var barbDark = shiftColor(shadeRgb, 6, 0.05, -0.15);
      var barbLight = shiftColor(baseRgb, -4, -0.05, 0.20);
      var barbCount = clamp(Math.round(8 + scaleHint * 10), 6, 22);
      var fPerpX = -sinA;
      var fPerpY = cosA;

      // 淡い羽軸（中心線）
      ctx.strokeStyle = rgbaStr(barbLight, 0.30);
      ctx.lineWidth = Math.max(0.8, 1.2 * scaleHint);
      ctx.beginPath();
      ctx.moveTo(bounds.cx - cosA * bounds.radius * 0.85, bounds.cy - sinA * bounds.radius * 0.85);
      ctx.lineTo(bounds.cx + cosA * bounds.radius * 0.85, bounds.cy + sinA * bounds.radius * 0.85);
      ctx.stroke();

      // 斜めに並ぶ繊細な羽枝ストローク
      for (var k = 0; k < barbCount; k++) {
        var along = ((k + 0.5) / barbCount - 0.5) * bounds.radius * 1.5;
        var side = k % 2 === 0 ? 1 : -1;
        var bx = bounds.cx + cosA * along + fPerpX * (rng() - 0.5) * bounds.radius * 0.3;
        var by = bounds.cy + sinA * along + fPerpY * (rng() - 0.5) * bounds.radius * 0.3;
        var bAng = angle + side * (0.28 + rng() * 0.25);
        var bLen = (4 + rng() * 8) * clamp(scaleHint, 0.55, 1.3);
        ctx.strokeStyle = rgbaStr(k % 3 === 0 ? barbLight : barbDark, k % 3 === 0 ? 0.26 : 0.24);
        ctx.lineWidth = 0.65 + rng() * 0.55;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(bAng) * bLen, by + Math.sin(bAng) * bLen);
        ctx.stroke();
      }
    } else if (mat === 'cloth') {
      // 藍衣・布の柔らかな染めムラとドレープ陰影
      var dyeDark = shiftColor(shadeRgb, 10, 0.08, -0.14);
      var dyeLight = shiftColor(baseRgb, -6, -0.06, 0.16);
      var foldCount = clamp(Math.round(3 + scaleHint * 4), 3, 8);
      for (var c = 0; c < foldCount; c++) {
        var fx0 = bounds.minX + bounds.w * (0.15 + rng() * 0.7);
        var fy0 = bounds.minY + bounds.h * (0.08 + rng() * 0.28);
        var fx1 = fx0 + (rng() - 0.5) * bounds.w * 0.45;
        var fy1 = bounds.maxY - bounds.h * (0.05 + rng() * 0.25);
        var fcx = (fx0 + fx1) * 0.5 + (rng() - 0.5) * 10;
        var fcy = (fy0 + fy1) * 0.5;
        ctx.strokeStyle = rgbaStr(c % 2 === 0 ? dyeDark : dyeLight, 0.18);
        ctx.lineWidth = (2.0 + rng() * 3.0) * clamp(scaleHint, 0.6, 1.2);
        ctx.beginPath();
        ctx.moveTo(fx0, fy0);
        ctx.quadraticCurveTo(fcx, fcy, fx1, fy1);
        ctx.stroke();
      }
    } else if (mat === 'skin') {
      // 肌の温かみのある頬染め・柔らかな立体ハイライト
      var blush = mixRgb(baseRgb, { r: 235, g: 132, b: 118 }, 0.42);
      var bx = bounds.cx + bounds.w * 0.08;
      var by = bounds.cy + bounds.h * 0.1;
      var br = Math.max(bounds.w, bounds.h) * 0.42;
      var bg = ctx.createRadialGradient(bx, by, 0, bx, by, br);
      bg.addColorStop(0, rgbaStr(blush, 0.28));
      bg.addColorStop(1, rgbaStr(blush, 0));
      ctx.fillStyle = bg;
      ctx.fillRect(bounds.minX, bounds.minY, bounds.w, bounds.h);
    } else if (mat === 'hair') {
      // 髪の艶と毛流れストローク
      var sheen = shiftColor(baseRgb, 12, -0.05, 0.28);
      var strandCount = clamp(Math.round(5 + scaleHint * 5), 4, 12);
      for (var h = 0; h < strandCount; h++) {
        var hx0 = bounds.minX + bounds.w * ((h + 0.5) / strandCount);
        var hy0 = bounds.minY + bounds.h * 0.12;
        var hx1 = hx0 + cosA * bounds.h * 0.35 + (rng() - 0.5) * 4;
        var hy1 = bounds.maxY - bounds.h * 0.1;
        ctx.strokeStyle = rgbaStr(sheen, h % 2 === 0 ? 0.22 : 0.12);
        ctx.lineWidth = 0.8 + rng() * 0.8;
        ctx.beginPath();
        ctx.moveTo(hx0, hy0);
        ctx.quadraticCurveTo((hx0 + hx1) * 0.5 - 3, (hy0 + hy1) * 0.5, hx1, hy1);
        ctx.stroke();
      }
    } else if (mat === 'gold' || mat === 'beak') {
      // 金属・くちばしの暖かな光沢ハイライト帯
      var spec = { r: 255, g: 250, b: 224 };
      var sx0 = bounds.minX + bounds.w * 0.18;
      var sy0 = bounds.minY + bounds.h * 0.24;
      var sx1 = bounds.minX + bounds.w * 0.68;
      var sy1 = bounds.minY + bounds.h * 0.42;
      ctx.strokeStyle = rgbaStr(spec, mat === 'gold' ? 0.46 : 0.36);
      ctx.lineWidth = Math.max(1.2, Math.min(bounds.w, bounds.h) * 0.14);
      ctx.beginPath();
      ctx.moveTo(sx0, sy0);
      ctx.quadraticCurveTo((sx0 + sx1) * 0.5, sy0 - 2, sx1, sy1);
      ctx.stroke();
    }

    ctx.restore();
  }

  /* --------------------------------------------------------------------------
   * 多層水彩ウォッシュ塗り（polygon 描画本体）
   * -------------------------------------------------------------------------- */
  function renderWatercolorPolygon(ctx, shape, organicPts, seed, noiseTables, textures, logicalTileSize) {
    var opacity = clamp(shape.opacity == null ? 1 : shape.opacity, 0, 1);
    if (opacity <= 0.01) return;

    var bounds = computeBounds(organicPts);
    var fillRgb = parseColor(shape.fill, '#7a6a58');
    var fill2Rgb = parseColor(shape.fill2, null) || shiftColor(fillRgb, 8, 0.05, -0.14);
    var rng = createRng(seed ^ 0x9e3779b9);

    // 発光レイヤー（inkRole === 'glow'）は柔らかな放射にじみとして描画
    if (shape.inkRole === 'glow') {
      ctx.save();
      var gRadius = Math.max(bounds.w, bounds.h) * 0.68;
      var glowGrad = ctx.createRadialGradient(bounds.cx, bounds.cy, gRadius * 0.05, bounds.cx, bounds.cy, gRadius);
      glowGrad.addColorStop(0, rgbaStr(shiftColor(fillRgb, 0, 0.1, 0.15), opacity * 0.55));
      glowGrad.addColorStop(0.55, rgbaStr(fill2Rgb, opacity * 0.24));
      glowGrad.addColorStop(1, rgbaStr(fill2Rgb, 0));
      ctx.fillStyle = glowGrad;
      ctx.beginPath();
      ctx.arc(bounds.cx, bounds.cy, gRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    // --- 第0層: 和紙へのごく微細な水彩にじみ（デジタル切り抜き感を消す 1px 程度の淡いブリード） ---
    ctx.save();
    if (traceSmoothClosedPath(ctx, organicPts)) {
      ctx.strokeStyle = rgbaStr(mixRgb(fillRgb, fill2Rgb, 0.4), opacity * 0.14);
      ctx.lineWidth = clamp(bounds.radius * 0.06, 1.0, 2.6);
      ctx.lineJoin = 'round';
      ctx.stroke();
    }
    ctx.restore();

    ctx.save();
    // 有機揺らぎ輪郭をクリップ領域に設定（背景透過を厳格に保護）
    if (!traceSmoothClosedPath(ctx, organicPts)) {
      ctx.restore();
      return;
    }
    ctx.clip();

    // --- 第1層: 左上光源を意識したベース水彩ウォッシュ ---
    var paperWarm = { r: 253, g: 249, b: 240 };
    var litRgb = mixRgb(shiftColor(fillRgb, -5, -0.04, 0.14), paperWarm, 0.26);
    var deepRgb = shape.material === 'flame' || shape.material === 'ember'
      ? shiftColor(fill2Rgb, -6, 0.10, -0.05)
      : shiftColor(fill2Rgb, 8, 0.06, -0.08);

    var baseGrad = ctx.createLinearGradient(bounds.minX, bounds.minY, bounds.maxX, bounds.maxY);
    baseGrad.addColorStop(0, rgbaStr(litRgb, opacity * 0.92));
    baseGrad.addColorStop(0.46, rgbaStr(fillRgb, opacity * 0.94));
    baseGrad.addColorStop(1, rgbaStr(deepRgb, opacity * 0.96));
    ctx.fillStyle = baseGrad;
    ctx.fillRect(bounds.minX - 2, bounds.minY - 2, bounds.w + 4, bounds.h + 4);

    // --- 第2層: 水彩のにじみムラ（色温度を振ったソフトブロブの重ね塗り） ---
    var blobCount = bounds.radius > 16 ? 4 : 2;
    var hasSpine = Array.isArray(shape.spine) && shape.spine.length > 0;
    for (var b = 0; b < blobCount; b++) {
      var bx, by;
      if (hasSpine) {
        var sp = shape.spine[Math.floor((b + 0.5) / blobCount * shape.spine.length)];
        bx = sp[0] + (rng() - 0.5) * bounds.w * 0.25;
        by = sp[1] + (rng() - 0.5) * bounds.h * 0.25;
      } else {
        bx = bounds.minX + bounds.w * (0.18 + rng() * 0.64);
        by = bounds.minY + bounds.h * (0.18 + rng() * 0.64);
      }
      var br = bounds.radius * (0.38 + rng() * 0.42);
      var warmShift = (b % 2 === 0 ? -10 : 12);
      var lightShift = (b % 2 === 0 ? 0.11 : -0.10);
      var blobRgb = shiftColor(b % 2 === 0 ? fillRgb : fill2Rgb, warmShift, 0.08, lightShift);
      var blobAlpha = opacity * (b % 2 === 0 ? 0.24 : 0.22);

      var bGrad = ctx.createRadialGradient(bx, by, br * 0.08, bx, by, br);
      bGrad.addColorStop(0, rgbaStr(blobRgb, blobAlpha));
      bGrad.addColorStop(0.68, rgbaStr(blobRgb, blobAlpha * 0.55));
      bGrad.addColorStop(1, rgbaStr(blobRgb, 0));
      ctx.fillStyle = bGrad;
      ctx.fillRect(bounds.minX - 2, bounds.minY - 2, bounds.w + 4, bounds.h + 4);
    }

    // 左上の水彩白抜きハイライト（紙の白がふんわり透ける明るい光）
    var hx = bounds.minX + bounds.w * 0.28;
    var hy = bounds.minY + bounds.h * 0.24;
    var hr = bounds.radius * 0.62;
    var hiGrad = ctx.createRadialGradient(hx, hy, hr * 0.05, hx, hy, hr);
    hiGrad.addColorStop(0, rgbaStr(paperWarm, opacity * 0.36));
    hiGrad.addColorStop(0.55, rgbaStr(paperWarm, opacity * 0.12));
    hiGrad.addColorStop(1, rgbaStr(paperWarm, 0));
    ctx.fillStyle = hiGrad;
    ctx.fillRect(bounds.minX - 2, bounds.minY - 2, bounds.w + 4, bounds.h + 4);

    // --- 第3層: 材質別プロシージャル筆致 ---
    drawMaterialTexture(ctx, shape, bounds, fillRgb, deepRgb, rng, noiseTables);

    // --- 第4層: 和紙グレインの顔料沈着（クリップ内 multiply なので背景透過を汚さない） ---
    if (textures && textures.grainCanvas) {
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.globalAlpha = 0.55;
      drawTiled(
        ctx,
        textures.grainCanvas,
        bounds.minX - 2,
        bounds.minY - 2,
        bounds.maxX + 2,
        bounds.maxY + 2,
        logicalTileSize
      );
      ctx.restore();
    }

    // --- 第5層: ウェットエッジ効果（水彩境界の顔料だまり） ---
    var edgeRgb = shiftColor(deepRgb, 6, 0.14, -0.16);
    var edgeBaseW = clamp(bounds.radius * 0.11, 1.4, 5.2);
    // 内側への柔らかな顔料のにじみ帯
    traceSmoothClosedPath(ctx, organicPts);
    ctx.strokeStyle = rgbaStr(edgeRgb, opacity * 0.16);
    ctx.lineWidth = edgeBaseW * 2.1;
    ctx.lineJoin = 'round';
    ctx.stroke();

    // 輪郭直下の濃い顔料溜まりリング
    traceSmoothClosedPath(ctx, organicPts);
    ctx.strokeStyle = rgbaStr(edgeRgb, opacity * 0.34);
    ctx.lineWidth = edgeBaseW * 0.72;
    ctx.stroke();

    ctx.restore();
  }

  /* --------------------------------------------------------------------------
   * 墨レイヤー（inkCanvas）用のポリゴン・骨格描画
   * -------------------------------------------------------------------------- */
  function renderInkPolygon(ctx, shape, organicPts, seed, noiseTables) {
    if (shape.inkRole === 'glow') return;
    var inkDeepRgb = parseColor(INK_COLOR_DEEP, INK_COLOR_DEEP);
    var inkMidRgb = parseColor(INK_COLOR_MID, INK_COLOR_MID);
    var opacity = clamp(shape.opacity == null ? 1 : shape.opacity, 0, 1);
    if (opacity <= 0.01) return;

    var bounds = computeBounds(organicPts);
    var hasSpine = Array.isArray(shape.spine) && shape.spine.length >= 2;

    // 1) inkRole === 'main' の骨格芯（メタボール墨変身時に古文字の画線へ繋がる核）
    if (shape.inkRole === 'main') {
      if (hasSpine) {
        // spine [[x, y, r], ...] の座標列と半径プロファイルから力強い毛筆骨格を描く
        var spinePts = new Array(shape.spine.length);
        var spineRadii = new Float32Array(shape.spine.length);
        var maxR = 1;
        for (var i = 0; i < shape.spine.length; i++) {
          spinePts[i] = [shape.spine[i][0], shape.spine[i][1]];
          var rVal = Number.isFinite(shape.spine[i][2]) ? shape.spine[i][2] : 3;
          spineRadii[i] = rVal;
          if (rVal > maxR) maxR = rVal;
        }
        // 太すぎて黒塊にならないよう適度な骨格太さに整える
        var spineBaseW = clamp(maxR * 0.95, 2.2, 9.5);
        drawBrushStroke(ctx, spinePts, {
          closed: false,
          width: spineBaseW,
          colorRgb: inkDeepRgb,
          opacity: 0.92 * opacity,
          taper: [0.45, 0.35],
          seed: seed ^ 0x51a9,
          noiseTables: noiseTables,
          bristles: 2,
          radiusProfile: function (u) {
            var idxF = u * (spineRadii.length - 1);
            var i0 = Math.floor(idxF);
            var i1 = Math.min(spineRadii.length - 1, i0 + 1);
            var r = lerp(spineRadii[i0], spineRadii[i1], idxF - i0);
            var edgeFade = u < 0.08 ? lerp(0.55, 1, u / 0.08) : (u > 0.92 ? lerp(1, 0.45, (u - 0.92) / 0.08) : 1);
            return clamp((r / maxR) * edgeFade, 0.25, 1.15);
          }
        });
      } else {
        // spine がない main パーツ（葉クラウン・炎・胴など）は、メタボール変身時の黒塊化を防ぐため
        // 面塗りは行わず、長軸方向の細い骨格筆致のみを内側に描く
        ctx.save();
        if (traceSmoothClosedPath(ctx, organicPts)) {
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
          drawBrushStroke(ctx, corePts, {
            closed: false,
            width: clamp(Math.min(bounds.w, bounds.h) * 0.08, 1.4, 3.2),
            colorRgb: inkMidRgb,
            opacity: 0.72 * opacity,
            taper: [0.22, 0.18],
            seed: seed ^ 0x3b77,
            noiseTables: noiseTables,
            bristles: 1
          });
        }
        ctx.restore();
      }
    }

    // 2) 力強い毛筆の輪郭主線（メタボール変身時にも途切れない太さ）
    var hasStroke = Boolean(shape.stroke && shape.stroke !== 'none' && (shape.strokeWidth || 0) > 0);
    if (hasStroke || shape.inkRole === 'main') {
      var baseW = hasStroke ? shape.strokeWidth : clamp(bounds.radius * 0.08, 1.8, 3.2);
      var inkW = clamp(baseW * (shape.inkRole === 'detail' ? 1.25 : 1.55), 2.2, 5.2);
      drawBrushStroke(ctx, organicPts, {
        closed: true,
        width: inkW,
        colorRgb: inkDeepRgb,
        opacity: (shape.inkRole === 'detail' ? 0.88 : 0.98) * opacity,
        seed: seed ^ 0x77c1,
        noiseTables: noiseTables,
        lightBias: true,
        bristles: 2
      });
    }
  }

  /* --------------------------------------------------------------------------
   * 公開 API: init(options)
   * -------------------------------------------------------------------------- */
  function init(options) {
    var opts = options || {};
    var t0 = nowMs();

    if (opts.force === true) {
      cache = null;
    }

    if (!cache) {
      var noiseTables = buildNoiseTables();
      var textures = buildPaperTextures(noiseTables, opts);
      cache = {
        noise: noiseTables,
        textures: textures
      };
    }

    var initMs = nowMs() - t0;
    return {
      ok: true,
      initMs: Number(initMs.toFixed(3)),
      backend: BACKEND_NAME
    };
  }

  /* --------------------------------------------------------------------------
   * 公開 API: renderScene(sceneDoc, options)
   * -------------------------------------------------------------------------- */
  function renderScene(sceneDoc, options) {
    var opts = options || {};
    if (!cache) {
      init(opts);
    }

    var tStart = nowMs();
    var size = clamp(Math.round(opts.size || 512), 32, 2048);
    var exportDataUrl = opts.exportDataUrl !== false;

    // 毎回新規の独立した HTMLCanvasElement を生成（複数文字の同時表示で上書きされない）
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
    var noiseTables = cache.noise;
    var textures = cache.textures;
    // 論理空間（200x200）基準での和紙タイルサイズ（画面上の紙目が常に一定の細かさになるよう調整）
    var logicalTileSize = docW * 0.55;
    var inkDeepRgb = parseColor(INK_COLOR_DEEP, INK_COLOR_DEEP);

    colorCtx.save();
    colorCtx.scale(scaleX, scaleY);

    inkCtx.save();
    inkCtx.scale(scaleX, scaleY);

    // 描画ループ：z 昇順（奥 -> 手前）にソート済みのシェイプを順番に描く
    for (var i = 0; i < shapes.length; i++) {
      var shape = shapes[i];
      if (!shape || !Array.isArray(shape.points) || shape.points.length < 2) continue;
      var seed = hashString(sceneKey + '::' + (shape.id || ('shape_' + i)));

      if (shape.kind === 'polygon') {
        if (shape.points.length < 3) continue;
        var organicPts = buildOrganicPolygon(shape.points, seed, shape.maxRadius, noiseTables);

        // 1) カラーレイヤー：多層水彩ウォッシュ塗り
        renderWatercolorPolygon(colorCtx, shape, organicPts, seed, noiseTables, textures, logicalTileSize);

        // 2) カラーレイヤー：輪郭の毛筆主線（stroke がある場合）
        if (shape.stroke && shape.stroke !== 'none' && (shape.strokeWidth || 0) > 0) {
          var strokeRgb = parseColor(shape.stroke, INK_COLOR_MID);
          drawBrushStroke(colorCtx, organicPts, {
            closed: true,
            width: shape.strokeWidth,
            colorRgb: strokeRgb,
            opacity: clamp((shape.opacity == null ? 1 : shape.opacity) * 0.92, 0, 1),
            seed: seed ^ 0x2468,
            noiseTables: noiseTables,
            lightBias: true,
            bristles: 2
          });
        }

        // 3) 墨レイヤー：メタボール変身接続用の濃墨輪郭＋骨格芯
        renderInkPolygon(inkCtx, shape, organicPts, seed, noiseTables);
      } else if (shape.kind === 'polyline') {
        var lineOpacity = clamp(shape.opacity == null ? 1 : shape.opacity, 0, 1);
        if (lineOpacity <= 0.01) continue;
        var lineColorRgb = parseColor(shape.stroke, INK_COLOR_MID);
        var lineW = Math.max(0.45, shape.strokeWidth || 1.8);
        var lineTaper = Array.isArray(shape.taper) ? shape.taper : [0.35, 0.2];

        // 1) カラーレイヤー：入り抜き付きプロシージャル毛筆線
        drawBrushStroke(colorCtx, shape.points, {
          closed: false,
          width: lineW,
          colorRgb: lineColorRgb,
          opacity: lineOpacity,
          taper: lineTaper,
          seed: seed ^ 0x1357,
          noiseTables: noiseTables,
          lightBias: false,
          bristles: shape.inkRole === 'detail' ? 1 : 2
        });

        // 2) 墨レイヤー：glow 以外を力強い濃墨毛筆線で描画（通常より 1.25〜1.38 倍）
        if (shape.inkRole !== 'glow') {
          var inkLineMult = shape.inkRole === 'detail' ? 1.22 : 1.35;
          drawBrushStroke(inkCtx, shape.points, {
            closed: false,
            width: lineW * inkLineMult,
            colorRgb: inkDeepRgb,
            opacity: (shape.inkRole === 'detail' ? 0.86 : 0.96) * lineOpacity,
            taper: lineTaper,
            seed: seed ^ 0x9bdf,
            noiseTables: noiseTables,
            lightBias: false,
            bristles: 2
          });
        }
      }
    }

    // 全体仕上げ（カラーレイヤー）：透過ベースの和紙繊維テクスチャを source-atop で合成
    // ※ source-atop は描画済みアルファ内部にのみ合成するため、背景の完全透過が 100% 維持される
    if (textures && textures.fiberCanvas) {
      colorCtx.save();
      colorCtx.globalCompositeOperation = 'source-atop';
      colorCtx.globalAlpha = 0.85;
      drawTiled(colorCtx, textures.fiberCanvas, 0, 0, docW, docH, logicalTileSize);
      colorCtx.restore();
    }

    // 全体仕上げ（墨レイヤー）：和紙の紙目による繊細な墨のかすれを destination-out でごく薄く付与
    if (textures && textures.inkToothCanvas) {
      inkCtx.save();
      inkCtx.globalCompositeOperation = 'destination-out';
      inkCtx.globalAlpha = 0.55;
      drawTiled(inkCtx, textures.inkToothCanvas, 0, 0, docW, docH, logicalTileSize);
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

  // 公開オブジェクト（API 契約準拠）
  var api = {
    id: ENGINE_NAME,
    name: ENGINE_NAME,
    label: ENGINE_LABEL,
    init: init,
    renderScene: renderScene,
    // テスト・デバッグ用の内部決定論ユーティリティ参照
    _internal: {
      hashString: hashString,
      createRng: createRng,
      valueNoise2D: valueNoise2D,
      fbm2D: fbm2D,
      parseColor: parseColor,
      buildOrganicPolygon: buildOrganicPolygon,
      resampleCurve: resampleCurve
    }
  };

  if (global) {
    global.App17WatercolorEngine = api;
    global.App17StyleEngines = global.App17StyleEngines || {};
    global.App17StyleEngines.watercolor = api;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
