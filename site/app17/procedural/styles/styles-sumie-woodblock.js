/* ============================================================================
 * 漢字の成り立ち（app17）次世代プロシージャル描画ラボ
 * 画風エンジン集（Canvas 2D）：
 *   ① 淡彩・墨絵巻風（id: 'sumie'）      — 日本画・鳥獣戯画・絵巻物調
 *   ② 木版画・彫り摺り絵本風（id: 'woodblock'）— 『モチモチの木』・浮世絵多色木版画調
 *
 * 共通契約:
 *   - 共通造形 DSL（SceneDoc / 200x200 論理空間）を入力とし、
 *     watercolor-engine.js と完全互換の init / renderScene API を提供
 *   - colorCanvas / inkCanvas ともに背景は完全透過（rgba(0,0,0,0)）を厳守
 *   - 紙目・木目・馬連擦れは必ず clip / source-atop / destination-out で
 *     シェイプの描画アルファ内部のみに合成
 *   - inkCanvas はメタボール墨フィルターでの黒塊化を防ぐため線画＋骨格芯で構成
 *   - ブラウザ（App17StyleSumieEngine / App17StyleWoodblockEngine / App17StyleEngines）
 *     および Node（module.exports = { sumie, woodblock }）両対応
 * ============================================================================ */
(function (global) {
  'use strict';

  var LOGICAL_SIZE = 200;
  var TILE_SIZE = 256;
  var NOISE_SIZE = 256;

  /* ==========================================================================
   * 1. 共通ユーティリティ（時間・ハッシュ・擬似乱数・周期ノイズ・色空間）
   * ========================================================================== */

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

  // FNV-1a 32bit 決定論的ハッシュ
  function hashString(str) {
    var s = String(str == null ? '' : str);
    var h = 2166136261 >>> 0;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  }

  // Mulberry32 決定論的擬似乱数（[0, 1)）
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
  function buildNoiseTables(seed) {
    var rng = createRng(seed || 0x53554d49);
    var perm = new Uint8Array(NOISE_SIZE * 2);
    var vals = new Float32Array(NOISE_SIZE);
    var i;
    for (i = 0; i < NOISE_SIZE; i++) {
      perm[i] = i;
      vals[i] = rng();
    }
    for (i = NOISE_SIZE - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var tmp = perm[i];
      perm[i] = perm[j];
      perm[j] = tmp;
    }
    for (i = 0; i < NOISE_SIZE; i++) {
      perm[i + NOISE_SIZE] = perm[i];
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
    var u = xf * xf * (3 - 2 * xf);
    var v = yf * yf * (3 - 2 * yf);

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
  function tileNoise2D(x, y, periodX, periodY, tables) {
    var perm = tables.perm;
    var vals = tables.vals;
    var px = Math.max(1, Math.floor(periodX));
    var py = Math.max(1, Math.floor(periodY));
    var xi = Math.floor(x);
    var yi = Math.floor(y);
    var xf = x - xi;
    var yf = y - yi;
    var u = xf * xf * (3 - 2 * xf);
    var v = yf * yf * (3 - 2 * yf);

    var x0 = ((xi % px) + px) % px;
    var y0 = ((yi % py) + py) % py;
    var x1 = (x0 + 1) % px;
    var y1 = (y0 + 1) % py;

    var v00 = vals[perm[(perm[x0 & 255] + (y0 & 255)) & 255]];
    var v10 = vals[perm[(perm[x1 & 255] + (y0 & 255)) & 255]];
    var v01 = vals[perm[(perm[x0 & 255] + (y1 & 255)) & 255]];
    var v11 = vals[perm[(perm[x1 & 255] + (y1 & 255)) & 255]];

    return lerp(lerp(v00, v10, u), lerp(v01, v11, u), v);
  }

  // 色文字列パーサ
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
    return fallbackHex ? parseColor(fallbackHex, null) : { r: 64, g: 58, b: 50 };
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

  // タイル Canvas を指定バウンディング領域へ高速描画
  function drawTiled(ctx, tileCanvas, minX, minY, maxX, maxY, tileDrawSize, offsetX, offsetY) {
    if (!tileCanvas) return;
    var step = tileDrawSize || TILE_SIZE;
    var ox = offsetX || 0;
    var oy = offsetY || 0;
    var startX = Math.floor((minX - ox) / step) * step + ox;
    var startY = Math.floor((minY - oy) / step) * step + oy;
    for (var y = startY; y < maxY; y += step) {
      for (var x = startX; x < maxX; x += step) {
        ctx.drawImage(tileCanvas, x, y, step, step);
      }
    }
  }

  /* ==========================================================================
   * 2. 共通ジオメトリ処理（バウンディング・曲線補間・パス構築）
   * ========================================================================== */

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
      ctx.quadraticCurveTo(curr[0], curr[1], (curr[0] + next[0]) * 0.5, (curr[1] + next[1]) * 0.5);
    }
    ctx.closePath();
    return true;
  }

  function traceFacetClosedPath(ctx, pts, offsetX, offsetY) {
    var n = pts.length;
    if (n < 3) return false;
    var ox = offsetX || 0;
    var oy = offsetY || 0;
    ctx.beginPath();
    ctx.moveTo(pts[0][0] + ox, pts[0][1] + oy);
    for (var i = 1; i < n; i++) {
      ctx.lineTo(pts[i][0] + ox, pts[i][1] + oy);
    }
    ctx.closePath();
    return true;
  }

  // 点列の Catmull-Rom 等間隔リサンプリング
  function resampleCurve(points, closed, targetStep, maxClosed, maxOpen) {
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

    var step = targetStep || 3.0;
    var capMax = closed ? (maxClosed || 84) : (maxOpen || 64);
    var sampleCount = clamp(Math.ceil(totalLen / step), 8, capMax);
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

  /* ==========================================================================
   * 3. 画風 ①：淡彩・墨絵巻風（id: 'sumie'）
   *    日本画・鳥獣戯画・淡彩絵巻調
   * ========================================================================== */

  var SUMIE_INK_DEEP = { r: 23, g: 21, b: 19 };     // 濡れた艶のある濃墨 (#171513)
  var SUMIE_INK_MID = { r: 53, g: 50, b: 46 };      // 松煙墨・中墨 (#35322e)
  var SUMIE_INK_LIGHT = { r: 96, g: 92, b: 86 };    // 淡墨（滲み・暈し用）
  var SUMIE_GOFUN = { r: 251, g: 247, b: 236 };     // 胡粉（和紙の白抜き光）

  var sumieCache = null;

  // 入力色を日本画の顔彩（藍・岱赭・黄土・緑青・朱・胡粉）へ自動調色
  function toGansaiColor(rgb) {
    var hsl = rgbToHsl(rgb);
    var h = hsl.h;
    var s = hsl.s;
    var l = hsl.l;

    // 極めて暗い色（髪・墨など）は松煙墨系へ寄せる
    if (l < 0.23) {
      return hslToRgb(30, clamp(s * 0.28, 0.03, 0.14), clamp(l * 0.95 + 0.04, 0.10, 0.26));
    }
    // 極めて白・淡い色は胡粉〜生成り和色へ
    if (l > 0.88 && s < 0.25) {
      return mixRgb(rgb, SUMIE_GOFUN, 0.45);
    }

    var targetH = h;
    var satMult = 0.60;
    var lightAdd = 0.11;

    if (h >= 340 || h < 24) {
      // 赤・朱系 → 朱・弁柄
      targetH = h >= 340 ? lerp(h, 358, 0.35) : lerp(h, 12, 0.30);
      satMult = 0.66;
      lightAdd = 0.09;
    } else if (h >= 24 && h < 52) {
      // 橙・茶系 → 岱赭（たいしゃ）・黄土
      targetH = lerp(h, 28, 0.25);
      satMult = 0.58;
      lightAdd = 0.11;
    } else if (h >= 52 && h < 82) {
      // 黄・金系 → 黄土・雌黄
      targetH = lerp(h, 46, 0.30);
      satMult = 0.60;
      lightAdd = 0.10;
    } else if (h >= 82 && h < 168) {
      // 緑系 → 緑青（ろくしょう）・若草（わずかに青みを含み気品ある和緑）
      targetH = lerp(h, 134, 0.28);
      satMult = 0.56;
      lightAdd = 0.11;
    } else if (h >= 168 && h < 252) {
      // 青系 → 藍・浅葱・群青
      targetH = lerp(h, 206, 0.22);
      satMult = 0.58;
      lightAdd = 0.10;
    } else {
      // 紫系 → 古代紫・藤紫
      targetH = lerp(h, 275, 0.20);
      satMult = 0.55;
      lightAdd = 0.12;
    }

    var newS = clamp(s * satMult, 0.12, 0.68);
    var newL = clamp(l + lightAdd, 0.26, 0.87);
    return hslToRgb(targetH, newS, newL);
  }

  // 墨絵巻用事前キャッシュテクスチャ生成（巻子和紙目・たらし込み沈着・渇筆かすれマスク）
  function buildSumieTextures(noiseTables, options) {
    var tile = TILE_SIZE;
    var washiGrainCanvas = createCanvasElement(tile, tile, options);
    var washiFiberCanvas = createCanvasElement(tile, tile, options);
    var kappitsuMaskCanvas = createCanvasElement(tile, tile, options);
    if (!washiGrainCanvas || !washiFiberCanvas || !kappitsuMaskCanvas) {
      return null;
    }

    var gCtx = washiGrainCanvas.getContext('2d');
    var fCtx = washiFiberCanvas.getContext('2d');
    var kCtx = kappitsuMaskCanvas.getContext('2d');
    if (!gCtx || !fCtx || !kCtx) {
      return null;
    }

    // createImageData が使える環境ではシームレス周期ノイズのピクセルテクスチャを生成
    if (typeof gCtx.createImageData === 'function' && typeof gCtx.putImageData === 'function') {
      var gImg = gCtx.createImageData(tile, tile);
      var gData = gImg.data;
      var kImg = kCtx.createImageData(tile, tile);
      var kData = kImg.data;
      var inv = 1 / tile;

      for (var y = 0; y < tile; y++) {
        var ny = y * inv;
        for (var x = 0; x < tile; x++) {
          var nx = x * inv;
          // 巻子和紙の横漉き繊維とうねり
          var nWave = tileNoise2D(nx * 6, ny * 6, 6, 6, noiseTables);
          var nLaid = tileNoise2D(nx * 10, ny * 44, 10, 44, noiseTables);
          var nFine = tileNoise2D(nx * 48, ny * 48, 48, 48, noiseTables);
          var paper = nWave * 0.34 + nLaid * 0.36 + nFine * 0.30;

          // 顔彩沈着グレイン（multiply 用：220..255 の高輝度和紙目）
          var lum = clamp(Math.round(220 + paper * 35), 216, 255);
          var idx = (y * tile + x) * 4;
          gData[idx] = lum;
          gData[idx + 1] = clamp(lum - 2, 212, 255);
          gData[idx + 2] = clamp(lum - 7, 206, 255);
          gData[idx + 3] = 255;

          // 渇筆かすれ抜きマスク（destination-out 用：紙の凸と横繊維に沿って白抜け）
          var dryRidge = tileNoise2D(nx * 14, ny * 36, 14, 36, noiseTables) * 0.55 + nFine * 0.45;
          var alpha = dryRidge > 0.58 ? Math.round(((dryRidge - 0.58) / 0.42) * 82) : 0;
          kData[idx] = 0;
          kData[idx + 1] = 0;
          kData[idx + 2] = 0;
          kData[idx + 3] = clamp(alpha, 0, 88);
        }
      }
      gCtx.putImageData(gImg, 0, 0);
      kCtx.putImageData(kImg, 0, 0);
    }

    // 透過ベースの巻子和紙楮繊維オーバーレイ（source-atop 用）
    fCtx.clearRect(0, 0, tile, tile);
    var rng = createRng(0x454d414b); // "EMAK"
    fCtx.lineCap = 'round';
    // 横方向に流れる長めの楮（こうぞ）繊維
    for (var i = 0; i < 110; i++) {
      var fx = rng() * tile;
      var fy = rng() * tile;
      var len = 12 + rng() * 28;
      var ang = (rng() - 0.5) * 0.48 + (i % 5 === 0 ? Math.PI * 0.5 : 0);
      var bend = (rng() - 0.5) * 6;
      var ex = fx + Math.cos(ang) * len;
      var ey = fy + Math.sin(ang) * len;
      var cx = (fx + ex) * 0.5 - Math.sin(ang) * bend;
      var cy = (fy + ey) * 0.5 + Math.cos(ang) * bend;
      var isBright = rng() > 0.45;

      fCtx.strokeStyle = isBright
        ? 'rgba(255,250,238,' + (0.07 + rng() * 0.08).toFixed(4) + ')'
        : 'rgba(122,108,90,' + (0.04 + rng() * 0.055).toFixed(4) + ')';
      fCtx.lineWidth = 0.5 + rng() * 0.65;

      for (var wx = -1; wx <= 1; wx++) {
        for (var wy = -1; wy <= 1; wy++) {
          var sx = fx + wx * tile;
          var sy = fy + wy * tile;
          var tex = ex + wx * tile;
          var tey = ey + wy * tile;
          if (Math.max(sx, tex) < -4 || Math.min(sx, tex) > tile + 4 ||
              Math.max(sy, tey) < -4 || Math.min(sy, tey) > tile + 4) {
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
      washiGrainCanvas: washiGrainCanvas,
      washiFiberCanvas: washiFiberCanvas,
      kappitsuMaskCanvas: kappitsuMaskCanvas
    };
  }

  // 絵巻用の柔らかな筆運び揺らぎポリゴン
  function buildSumiePolygon(points, seed, maxRadius, noiseTables) {
    var n = points.length;
    if (n < 3) return points;
    var count = n;
    if (Math.hypot(points[n - 1][0] - points[0][0], points[n - 1][1] - points[0][1]) < 0.05 && n > 3) {
      count = n - 1;
    }
    var bounds = computeBounds(points);
    var amp = clamp((maxRadius || bounds.radius * 0.25) * 0.04, 0.22, 0.95);
    if (bounds.w < 10 && bounds.h < 10) amp *= 0.35;
    var sx = (seed & 1023) * 0.191;
    var sy = ((seed >>> 10) & 1023) * 0.233;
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
      var n1 = valueNoise2D(curr[0] * 0.07 + sx, curr[1] * 0.07 + sy, noiseTables) - 0.5;
      var disp = n1 * 1.5 * amp;
      out[i] = [curr[0] + nx * disp, curr[1] + ny * disp];
    }
    return out;
  }

  // 鳥獣戯画調・躍動する墨毛筆ストローク（付立筆リボン＋転折墨だまり＋多条渇筆かすれ）
  function drawSumieBrushStroke(ctx, rawPoints, opts) {
    var closed = Boolean(opts.closed);
    var baseWidth = Math.max(0.45, opts.width || 2.1);
    var inkRgb = opts.colorRgb || SUMIE_INK_DEEP;
    var opacity = clamp(opts.opacity == null ? 1 : opts.opacity, 0, 1);
    if (opacity <= 0.01) return;

    var taper = Array.isArray(opts.taper) && opts.taper.length >= 2
      ? opts.taper
      : (closed ? [1, 1] : [0.28, 0.10]);
    var seed = opts.seed || 1;
    var noiseTables = opts.noiseTables;
    var kappitsu = opts.kappitsu == null ? 0.55 : opts.kappitsu; // 渇筆強度 0..1
    var radiusProfile = opts.radiusProfile || null;
    var bristles = opts.bristles == null ? 3 : opts.bristles;

    var samples = resampleCurve(rawPoints, closed, closed ? 3.0 : 2.4, 76, 56);
    var n = samples.length;
    if (n < 2) return;

    var seedOff = (seed & 4095) * 0.163;
    var leftPts = new Array(n);
    var rightPts = new Array(n);
    var widths = new Float32Array(n);
    var normalsX = new Float32Array(n);
    var normalsY = new Float32Array(n);
    var bends = new Float32Array(n);
    var speeds = new Float32Array(n); // 0(遅い・墨濃い) .. 1(速い・かすれやすい)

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

      // 局所曲率（転折で筆が止まり、グッと墨が乗る）
      var d1x = curr.x - prev.x;
      var d1y = curr.y - prev.y;
      var d2x = next.x - curr.x;
      var d2y = next.y - curr.y;
      var l1 = Math.hypot(d1x, d1y) || 1;
      var l2 = Math.hypot(d2x, d2y) || 1;
      var dot = clamp((d1x * d2x + d1y * d2y) / (l1 * l2), -1, 1);
      var bend = clamp(1 - dot, 0, 1.5);
      bends[i] = bend;

      // 筆致のダイナミックな緩急ノイズ
      var nPress = valueNoise2D(curr.x * 0.08 + seedOff, curr.y * 0.08 - seedOff * 0.6, noiseTables);
      var nRhythm = Math.sin(curr.u * Math.PI * (closed ? 4 : 2.5) + (seed & 31) * 0.4);
      var speed = clamp(0.62 - bend * 0.95 + (0.5 - nPress) * 0.45, 0, 1);
      speeds[i] = speed;

      var profile = 1.0;
      if (radiusProfile) {
        profile = radiusProfile(curr.u);
      } else if (!closed) {
        var u = curr.u;
        var sScale = clamp(taper[0], 0.08, 1.5);
        var eScale = clamp(taper[1], 0.05, 1.4);
        if (u < 0.14) {
          // 打ち込み（頓筆）：一瞬くっと膨らんでから入る
          var su = smoothstep(u / 0.14);
          profile = lerp(sScale * 0.9, 1.32, su);
        } else if (u > 0.76) {
          // 払い・抜き：終端に向かって鋭く伸びやかに抜く
          var eu = smoothstep((u - 0.76) / 0.24);
          profile = lerp(1.02, eScale * 0.65, eu);
          speeds[i] = clamp(speeds[i] + eu * 0.4, 0, 1);
        } else {
          // 運筆の緩急（鳥獣戯画特有の強い肥痩リズム）
          profile = 0.84 + 0.28 * Math.sin((u - 0.14) / 0.62 * Math.PI) + nRhythm * 0.14;
        }
      } else {
        // 閉曲線輪郭：左上（光側）を極繊細に抜き、右下（腹・影側）を力強く太らせる
        var lightDot = (nx * -0.707 + ny * -0.707); // 左上向きで +1、右下向きで -1
        profile = 1.02 - lightDot * 0.44 + nRhythm * 0.12;
        if (lightDot > 0.35) {
          speeds[i] = clamp(speeds[i] + 0.32, 0, 1);
        }
      }

      // 曲率（転折）による強い太り＋速度による絞り込み
      var w = baseWidth * profile * (0.66 + nPress * 0.52 + Math.min(bend, 0.85) * 0.68);
      w = Math.max(0.24, w);
      widths[i] = w;

      // 穂先のわずかなしなりオフセット
      var sway = (nPress - 0.5) * Math.min(0.42, baseWidth * 0.16);
      var cx = curr.x + nx * sway;
      var cy = curr.y + ny * sway;
      var half = w * 0.5;
      leftPts[i] = [cx + nx * half, cy + ny * half];
      rightPts[i] = [cx - nx * half, cy - ny * half];
    }

    ctx.save();

    // 1) 濡れた墨の極薄滲みハロー（濃墨の瑞々しさ・和紙への染み込み）
    if (baseWidth >= 1.2 && opacity >= 0.45) {
      ctx.strokeStyle = rgbaStr(SUMIE_INK_LIGHT, opacity * 0.16);
      ctx.lineWidth = baseWidth * 1.48;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(samples[0].x, samples[0].y);
      for (i = 1; i < n; i++) ctx.lineTo(samples[i].x, samples[i].y);
      if (closed) ctx.closePath();
      ctx.stroke();
    }

    // 2) メイン付立筆リボン（可変線幅ポリゴン）
    ctx.fillStyle = rgbaStr(inkRgb, opacity * 0.96);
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

      // 始筆の斜め打ち込み墨だまり（頓筆）
      if (taper[0] >= 0.18) {
        var sr = Math.max(0.5, widths[0] * 0.62);
        var sAng = Math.atan2(samples[1].y - samples[0].y, samples[1].x - samples[0].x) - 0.35;
        ctx.save();
        ctx.translate(samples[0].x, samples[0].y);
        ctx.rotate(sAng);
        ctx.beginPath();
        ctx.ellipse(0, 0, sr * 1.18, sr * 0.82, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      // 終筆の墨だまり（止め表現のときのみ）
      if (taper[1] >= 0.28) {
        var er = Math.max(0.45, widths[n - 1] * 0.56);
        ctx.beginPath();
        ctx.arc(samples[n - 1].x, samples[n - 1].y, er, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 3) 転折点の墨だまり（筆が折り返す箇所に濃い墨が溜まる）
    ctx.fillStyle = rgbaStr(inkRgb, opacity * 0.62);
    for (i = 1; i < n - 1; i++) {
      if (bends[i] > 0.24) {
        var poolR = widths[i] * clamp(0.42 + bends[i] * 0.22, 0.42, 0.72);
        ctx.beginPath();
        ctx.arc(samples[i].x, samples[i].y, poolR, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 4) 渇筆（かっぴつ）の多条かすれ毛束ストローク（穂先が割れて紙を擦る躍動感）
    if (bristles > 0 && baseWidth >= 0.75) {
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (var b = 0; b < bristles; b++) {
        var side = b % 2 === 0 ? 1 : -1;
        var offsetFactor = (0.36 + b * 0.17) * side;
        var bSeed = seedOff + (b + 1) * 23.7;
        ctx.strokeStyle = rgbaStr(inkRgb, opacity * clamp(0.44 - b * 0.08, 0.16, 0.44));
        ctx.lineWidth = Math.max(0.28, baseWidth * clamp(0.26 - b * 0.04, 0.10, 0.26));

        var drawing = false;
        ctx.beginPath();
        var loopMax = closed ? n + 1 : n;
        for (var k = 0; k < loopMax; k++) {
          var idx = closed ? k % n : k;
          var pt = samples[idx];
          var dry = valueNoise2D(pt.x * 0.18 + bSeed, pt.y * 0.18 - bSeed, noiseTables);
          // 速度が速い区間ほどかすれ毛束が際立って現れる
          var threshold = 0.56 - speeds[idx] * 0.26 * kappitsu;
          if (dry > threshold) {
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

    // 5) 高速区間の「白筋かすれ（飛白）」：太めの線で穂先中央がわずかに割れて紙が覗く
    if (kappitsu > 0.25 && baseWidth >= 1.8) {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(0,0,0,' + (0.28 * kappitsu).toFixed(3) + ')';
      ctx.lineWidth = Math.max(0.32, baseWidth * 0.16);
      var kDraw = false;
      ctx.beginPath();
      for (i = 0; i < n; i++) {
        var sp = samples[i];
        var kn = valueNoise2D(sp.x * 0.21 - seedOff, sp.y * 0.21 + seedOff, noiseTables);
        if (speeds[i] > 0.52 && kn > 0.44) {
          var kx = sp.x + normalsX[i] * (kn - 0.5) * widths[i] * 0.35;
          var ky = sp.y + normalsY[i] * (kn - 0.5) * widths[i] * 0.35;
          if (!kDraw) {
            ctx.moveTo(kx, ky);
            kDraw = true;
          } else {
            ctx.lineTo(kx, ky);
          }
        } else {
          kDraw = false;
        }
      }
      ctx.stroke();
    }

    ctx.restore();
  }

  // 墨絵巻の材質別水墨・顔彩筆致（クリップ内で実行）
  function drawSumieMaterialDetail(ctx, shape, bounds, gansaiRgb, gansai2Rgb, rng, noiseTables) {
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
      // 皴法（しゅんぽう）：中墨と岱赭の乾いた樹皮筋
      var count = clamp(Math.round(5 + scaleHint * 6), 4, 13);
      var spanA = bounds.radius * 1.05;
      var spanP = bounds.radius * 0.72;
      for (var i = 0; i < count; i++) {
        var frac = (i + 0.5) / count - 0.5;
        var off = frac * spanP * 2 + (rng() - 0.5) * 2.5;
        var mx = bounds.cx + perpX * off;
        var my = bounds.cy + perpY * off;
        var useInk = i % 2 === 0;
        ctx.strokeStyle = rgbaStr(useInk ? SUMIE_INK_MID : shiftColor(gansai2Rgb, 4, 0.05, -0.14), useInk ? 0.24 : 0.26);
        ctx.lineWidth = (0.65 + rng() * 1.05) * clamp(scaleHint, 0.55, 1.25);
        ctx.beginPath();
        for (var s = 0; s <= 5; s++) {
          var t = (s / 5) * 2 - 1;
          var px = mx + cosA * t * spanA;
          var py = my + sinA * t * spanA;
          var wv = (valueNoise2D(px * 0.09 + i * 1.9, py * 0.09, noiseTables) - 0.5) * 3.8;
          if (s === 0) ctx.moveTo(px + perpX * wv, py + perpY * wv);
          else ctx.lineTo(px + perpX * wv, py + perpY * wv);
        }
        ctx.stroke();
      }
    } else if (mat === 'foliage') {
      // 米点・胡椒点（点苔）：淡墨と緑青の横楕円筆タッチ
      var deepG = shiftColor(gansai2Rgb, 10, 0.04, -0.14);
      var dabs = clamp(Math.round(7 + scaleHint * 10), 6, 20);
      for (var d = 0; d < dabs; d++) {
        // 飛白（左上余白）を残すためやや右下寄りに点苔を配す
        var rx = bounds.minX + bounds.w * (0.22 + rng() * 0.72);
        var ry = bounds.minY + bounds.h * (0.20 + rng() * 0.74);
        var radX = (2.2 + rng() * 4.4) * clamp(scaleHint, 0.6, 1.3);
        var radY = radX * (0.38 + rng() * 0.34);
        var col = d % 3 === 0 ? SUMIE_INK_LIGHT : (d % 2 === 0 ? deepG : gansaiRgb);
        ctx.save();
        ctx.translate(rx, ry);
        ctx.rotate(angle + (rng() - 0.5) * 0.9);
        ctx.fillStyle = rgbaStr(col, d % 3 === 0 ? 0.22 : 0.26);
        ctx.beginPath();
        ctx.ellipse(0, 0, radX, radY, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    } else if (mat === 'flame' || mat === 'ember') {
      // 絵巻物の火焔（伴大納言絵詞風）：朱・黄土のたなびく筋と胡粉の白抜き芯
      var vermilion = { r: 214, g: 78, b: 50 };
      var ochre = { r: 236, g: 184, b: 86 };
      var wisps = clamp(Math.round(3 + scaleHint * 4), 3, 8);
      for (var f = 0; f < wisps; f++) {
        var sx = bounds.minX + bounds.w * (0.22 + rng() * 0.56);
        var sy = bounds.maxY - bounds.h * (0.08 + rng() * 0.24);
        var ex = sx + (bounds.cx - sx) * 0.4 + (rng() - 0.5) * 7;
        var ey = bounds.minY + bounds.h * (0.08 + rng() * 0.34);
        ctx.strokeStyle = rgbaStr(f % 3 === 0 ? SUMIE_GOFUN : (f % 2 === 0 ? ochre : vermilion), f % 3 === 0 ? 0.48 : 0.34);
        ctx.lineWidth = (1.0 + rng() * 1.6) * clamp(scaleHint, 0.55, 1.2);
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo((sx + ex) * 0.5 + (rng() - 0.5) * 9, (sy + ey) * 0.5, ex, ey);
        ctx.stroke();
      }
    } else if (mat === 'feather') {
      // 日本画の繊細な毛描き（中墨＋胡粉の羽軸）
      var barbs = clamp(Math.round(7 + scaleHint * 8), 5, 18);
      ctx.strokeStyle = rgbaStr(SUMIE_GOFUN, 0.45);
      ctx.lineWidth = Math.max(0.7, 1.0 * scaleHint);
      ctx.beginPath();
      ctx.moveTo(bounds.cx - cosA * bounds.radius * 0.8, bounds.cy - sinA * bounds.radius * 0.8);
      ctx.lineTo(bounds.cx + cosA * bounds.radius * 0.8, bounds.cy + sinA * bounds.radius * 0.8);
      ctx.stroke();

      for (var k = 0; k < barbs; k++) {
        var along = ((k + 0.5) / barbs - 0.5) * bounds.radius * 1.4;
        var side = k % 2 === 0 ? 1 : -1;
        var bx = bounds.cx + cosA * along + perpX * (rng() - 0.5) * bounds.radius * 0.22;
        var by = bounds.cy + sinA * along + perpY * (rng() - 0.5) * bounds.radius * 0.22;
        var bAng = angle + side * (0.28 + rng() * 0.22);
        var bLen = (3.5 + rng() * 7.5) * clamp(scaleHint, 0.55, 1.25);
        ctx.strokeStyle = rgbaStr(k % 3 === 0 ? SUMIE_INK_MID : gansai2Rgb, k % 3 === 0 ? 0.28 : 0.24);
        ctx.lineWidth = 0.55 + rng() * 0.5;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(bAng) * bLen, by + Math.sin(bAng) * bLen);
        ctx.stroke();
      }
    } else if (mat === 'cloth') {
      // 淡墨の衣文陰影
      var folds = clamp(Math.round(3 + scaleHint * 3), 2, 7);
      for (var c = 0; c < folds; c++) {
        var fx0 = bounds.minX + bounds.w * (0.2 + rng() * 0.65);
        var fy0 = bounds.minY + bounds.h * (0.12 + rng() * 0.25);
        var fx1 = fx0 + (rng() - 0.5) * bounds.w * 0.35;
        var fy1 = bounds.maxY - bounds.h * (0.08 + rng() * 0.22);
        ctx.strokeStyle = rgbaStr(c % 2 === 0 ? SUMIE_INK_LIGHT : gansai2Rgb, 0.20);
        ctx.lineWidth = (1.4 + rng() * 2.0) * clamp(scaleHint, 0.55, 1.1);
        ctx.beginPath();
        ctx.moveTo(fx0, fy0);
        ctx.quadraticCurveTo((fx0 + fx1) * 0.5 + (rng() - 0.5) * 8, (fy0 + fy1) * 0.5, fx1, fy1);
        ctx.stroke();
      }
    } else if (mat === 'gold' || mat === 'beak') {
      // 金泥（きんでい）の上品な輝き
      var kindei = { r: 242, g: 222, b: 158 };
      ctx.strokeStyle = rgbaStr(kindei, 0.42);
      ctx.lineWidth = Math.max(1.0, Math.min(bounds.w, bounds.h) * 0.12);
      ctx.beginPath();
      ctx.moveTo(bounds.minX + bounds.w * 0.22, bounds.minY + bounds.h * 0.28);
      ctx.quadraticCurveTo(bounds.cx, bounds.minY + bounds.h * 0.22, bounds.minX + bounds.w * 0.72, bounds.minY + bounds.h * 0.42);
      ctx.stroke();
    }

    ctx.restore();
  }

  // 淡彩・飛白（余白残し）＋たらし込みポリゴン描画
  function renderSumiePolygon(ctx, shape, organicPts, seed, noiseTables, textures, logicalTileSize) {
    var opacity = clamp(shape.opacity == null ? 1 : shape.opacity, 0, 1);
    if (opacity <= 0.01) return;

    var bounds = computeBounds(organicPts);
    var rawFill = parseColor(shape.fill, '#7a6a58');
    var rawFill2 = parseColor(shape.fill2, null) || shiftColor(rawFill, 8, 0.04, -0.14);
    var gansai1 = toGansaiColor(rawFill);
    var gansai2 = toGansaiColor(rawFill2);
    var rng = createRng(seed ^ 0x51a7b3);

    // 発光レイヤー（inkRole === 'glow'）は絵巻の淡い霞・金泥暈し
    if (shape.inkRole === 'glow') {
      ctx.save();
      var gRadius = Math.max(bounds.w, bounds.h) * 0.64;
      var glowGrad = ctx.createRadialGradient(bounds.cx, bounds.cy, gRadius * 0.06, bounds.cx, bounds.cy, gRadius);
      glowGrad.addColorStop(0, rgbaStr(mixRgb(gansai1, SUMIE_GOFUN, 0.35), opacity * 0.42));
      glowGrad.addColorStop(0.58, rgbaStr(gansai2, opacity * 0.16));
      glowGrad.addColorStop(1, rgbaStr(gansai2, 0));
      ctx.fillStyle = glowGrad;
      ctx.beginPath();
      ctx.arc(bounds.cx, bounds.cy, gRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    ctx.save();
    if (!traceSmoothClosedPath(ctx, organicPts)) {
      ctx.restore();
      return;
    }
    ctx.clip();

    // --- 1) 飛白（ひはく）／余白残し淡彩ウォッシュ ---
    // ポリゴン全面を均一に塗らず、左上ハイライト側に大胆な塗り残し（淡い余白）を残し、
    // 輪郭よりわずかに内側・右下寄りへ顔彩をすっと差す
    var shrinkPts = new Array(organicPts.length);
    var shiftX = bounds.w * 0.055;
    var shiftY = bounds.h * 0.055;
    var insetScale = bounds.radius > 10 ? 0.92 : 0.96;
    for (var p = 0; p < organicPts.length; p++) {
      shrinkPts[p] = [
        bounds.cx + (organicPts[p][0] - bounds.cx) * insetScale + shiftX,
        bounds.cy + (organicPts[p][1] - bounds.cy) * insetScale + shiftY
      ];
    }

    // ベースに極淡い胡粉地＋右下方向への顔彩グラデーション（左上を大きく白抜き）
    var washGrad = ctx.createLinearGradient(bounds.minX, bounds.minY, bounds.maxX, bounds.maxY);
    washGrad.addColorStop(0, rgbaStr(SUMIE_GOFUN, opacity * 0.16));
    washGrad.addColorStop(0.28, rgbaStr(mixRgb(gansai1, SUMIE_GOFUN, 0.42), opacity * 0.42));
    washGrad.addColorStop(0.68, rgbaStr(gansai1, opacity * 0.74));
    washGrad.addColorStop(1, rgbaStr(gansai2, opacity * 0.84));

    if (traceSmoothClosedPath(ctx, shrinkPts)) {
      ctx.fillStyle = washGrad;
      ctx.fill();
    }

    // 極小パーツや目・くちばし等の明確な視認性確保のため、ごく薄い全体地色を下支え
    if (bounds.radius < 14 || shape.material === 'hair' || shape.material === 'beak') {
      ctx.fillStyle = rgbaStr(gansai1, opacity * (shape.material === 'hair' ? 0.52 : 0.30));
      ctx.fillRect(bounds.minX - 1, bounds.minY - 1, bounds.w + 2, bounds.h + 2);
    }

    // --- 2) 「たらし込み」（滲み境界リング）---
    // 湿った顔彩へ別色や淡墨を落とし込んだときの、外周がじわっと濃くなる滲みリング
    var poolCount = bounds.radius > 16 ? 3 : 2;
    for (var b = 0; b < poolCount; b++) {
      var px = bounds.minX + bounds.w * (0.28 + rng() * 0.56);
      var py = bounds.minY + bounds.h * (0.26 + rng() * 0.58);
      var pr = bounds.radius * (0.30 + rng() * 0.34);
      var poolCol = b === 0 ? gansai2 : (b === 1 ? mixRgb(gansai1, SUMIE_INK_LIGHT, 0.28) : shiftColor(gansai1, -12, 0.06, 0.06));
      var pGrad = ctx.createRadialGradient(px, py, pr * 0.08, px, py, pr);
      pGrad.addColorStop(0, rgbaStr(poolCol, opacity * 0.08));
      pGrad.addColorStop(0.62, rgbaStr(poolCol, opacity * 0.14));
      pGrad.addColorStop(0.86, rgbaStr(poolCol, opacity * 0.30)); // たらし込みの滲み縁
      pGrad.addColorStop(1, rgbaStr(poolCol, 0));
      ctx.fillStyle = pGrad;
      ctx.fillRect(bounds.minX - 2, bounds.minY - 2, bounds.w + 4, bounds.h + 4);
    }

    // 左上の胡粉・白抜きハイライト（余白の抜け感を強調）
    var hx = bounds.minX + bounds.w * 0.24;
    var hy = bounds.minY + bounds.h * 0.22;
    var hr = bounds.radius * 0.54;
    var hiGrad = ctx.createRadialGradient(hx, hy, hr * 0.05, hx, hy, hr);
    hiGrad.addColorStop(0, rgbaStr(SUMIE_GOFUN, opacity * 0.42));
    hiGrad.addColorStop(0.55, rgbaStr(SUMIE_GOFUN, opacity * 0.12));
    hiGrad.addColorStop(1, rgbaStr(SUMIE_GOFUN, 0));
    ctx.fillStyle = hiGrad;
    ctx.fillRect(bounds.minX - 2, bounds.minY - 2, bounds.w + 4, bounds.h + 4);

    // --- 3) 材質別の水墨・顔彩筆致 ---
    drawSumieMaterialDetail(ctx, shape, bounds, gansai1, gansai2, rng, noiseTables);

    // --- 4) 巻子和紙グレイン沈着（クリップ内 multiply のため背景透過維持）---
    if (textures && textures.washiGrainCanvas) {
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.globalAlpha = 0.42;
      drawTiled(ctx, textures.washiGrainCanvas, bounds.minX - 2, bounds.minY - 2, bounds.maxX + 2, bounds.maxY + 2, logicalTileSize);
      ctx.restore();
    }

    // --- 5) 内側の淡墨・顔彩滲み縁（わずかなたらし込みリム）---
    traceSmoothClosedPath(ctx, shrinkPts);
    ctx.strokeStyle = rgbaStr(mixRgb(gansai2, SUMIE_INK_LIGHT, 0.25), opacity * 0.26);
    ctx.lineWidth = clamp(bounds.radius * 0.07, 1.0, 3.0);
    ctx.lineJoin = 'round';
    ctx.stroke();

    ctx.restore();
  }

  // 墨絵巻の白描画（inkCanvas）ポリゴン描画
  function renderSumieInkPolygon(ctx, shape, organicPts, seed, noiseTables) {
    if (shape.inkRole === 'glow') return;
    var opacity = clamp(shape.opacity == null ? 1 : shape.opacity, 0, 1);
    if (opacity <= 0.01) return;

    var bounds = computeBounds(organicPts);
    var hasSpine = Array.isArray(shape.spine) && shape.spine.length >= 2;

    // 1) inkRole === 'main' の骨格芯線（ベタ塗りせず流麗な毛筆芯線で黒塊化を防止）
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
        var spineW = clamp(maxR * 0.88, 2.0, 8.6);
        drawSumieBrushStroke(ctx, spinePts, {
          closed: false,
          width: spineW,
          colorRgb: SUMIE_INK_DEEP,
          opacity: 0.94 * opacity,
          taper: [0.42, 0.24],
          seed: seed ^ 0x51a9,
          noiseTables: noiseTables,
          kappitsu: 0.58,
          bristles: 3,
          radiusProfile: function (u) {
            var idxF = u * (spineRadii.length - 1);
            var i0 = Math.floor(idxF);
            var i1 = Math.min(spineRadii.length - 1, i0 + 1);
            var r = lerp(spineRadii[i0], spineRadii[i1], idxF - i0);
            var ef = u < 0.08 ? lerp(0.5, 1, u / 0.08) : (u > 0.90 ? lerp(1, 0.35, (u - 0.90) / 0.10) : 1);
            return clamp((r / maxR) * ef, 0.22, 1.15);
          }
        });
      } else {
        // spine がない main パーツは長軸方向に流麗な筆致芯線のみを描く
        ctx.save();
        if (traceSmoothClosedPath(ctx, organicPts)) {
          ctx.clip();
          var ang = Number.isFinite(shape.textureAngle)
            ? shape.textureAngle
            : (bounds.h >= bounds.w ? Math.PI * 0.5 : 0);
          var halfSpan = bounds.radius * 0.46;
          var corePts = [
            [bounds.cx - Math.cos(ang) * halfSpan, bounds.cy - Math.sin(ang) * halfSpan],
            [bounds.cx + Math.sin(ang) * bounds.radius * 0.08, bounds.cy - Math.cos(ang) * bounds.radius * 0.08],
            [bounds.cx + Math.cos(ang) * halfSpan, bounds.cy + Math.sin(ang) * halfSpan]
          ];
          drawSumieBrushStroke(ctx, corePts, {
            closed: false,
            width: clamp(Math.min(bounds.w, bounds.h) * 0.085, 1.3, 3.0),
            colorRgb: SUMIE_INK_MID,
            opacity: 0.78 * opacity,
            taper: [0.24, 0.12],
            seed: seed ^ 0x3b77,
            noiseTables: noiseTables,
            kappitsu: 0.65,
            bristles: 2
          });
        }
        ctx.restore();
      }
    }

    // 2) 白描画の主輪郭（潤渇のある濃墨・中墨の毛筆線）
    var hasStroke = Boolean(shape.stroke && shape.stroke !== 'none' && (shape.strokeWidth || 0) > 0);
    if (hasStroke || shape.inkRole === 'main' || shape.inkRole === 'detail') {
      var baseW = hasStroke
        ? shape.strokeWidth
        : clamp(bounds.radius * (shape.inkRole === 'main' ? 0.075 : 0.055), 1.3, 2.8);
      var inkW = clamp(baseW * (shape.inkRole === 'detail' ? 1.18 : 1.52), 1.7, 5.0);
      drawSumieBrushStroke(ctx, organicPts, {
        closed: true,
        width: inkW,
        colorRgb: shape.inkRole === 'detail' ? SUMIE_INK_MID : SUMIE_INK_DEEP,
        opacity: (shape.inkRole === 'detail' ? 0.84 : 0.98) * opacity,
        seed: seed ^ 0x77c1,
        noiseTables: noiseTables,
        kappitsu: shape.inkRole === 'detail' ? 0.45 : 0.62,
        bristles: shape.inkRole === 'detail' ? 2 : 3
      });
    }
  }

  function sumieInit(options) {
    var opts = options || {};
    var t0 = nowMs();
    if (opts.force === true) {
      sumieCache = null;
    }
    if (!sumieCache) {
      var noiseTables = buildNoiseTables(0x53554d49);
      var textures = buildSumieTextures(noiseTables, opts);
      sumieCache = {
        noise: noiseTables,
        textures: textures
      };
    } else if (!sumieCache.textures && (opts.createCanvas || typeof document !== 'undefined')) {
      sumieCache.textures = buildSumieTextures(sumieCache.noise, opts);
    }
    return {
      ok: true,
      initMs: Number((nowMs() - t0).toFixed(3)),
      backend: 'Canvas 2D Sumi-e Emaki'
    };
  }

  function sumieRenderScene(sceneDoc, options) {
    var opts = options || {};
    if (!sumieCache) {
      sumieInit(opts);
    } else if (!sumieCache.textures && (opts.createCanvas || typeof document !== 'undefined')) {
      sumieCache.textures = buildSumieTextures(sumieCache.noise, opts);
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

    // 背景は必ず完全透過で初期化
    colorCtx.clearRect(0, 0, size, size);
    inkCtx.clearRect(0, 0, size, size);

    var doc = sceneDoc || {};
    var docW = doc.width > 0 ? doc.width : LOGICAL_SIZE;
    var docH = doc.height > 0 ? doc.height : LOGICAL_SIZE;
    var scaleX = size / docW;
    var scaleY = size / docH;
    var sceneKey = String(doc.key || 'scene');
    var shapes = Array.isArray(doc.shapes) ? doc.shapes : [];
    var noiseTables = sumieCache.noise;
    var textures = sumieCache.textures;
    var logicalTileSize = docW * 0.56;

    colorCtx.save();
    colorCtx.scale(scaleX, scaleY);
    inkCtx.save();
    inkCtx.scale(scaleX, scaleY);

    for (var i = 0; i < shapes.length; i++) {
      var shape = shapes[i];
      if (!shape || !Array.isArray(shape.points) || shape.points.length < 2) continue;
      var seed = hashString('sumie::' + sceneKey + '::' + (shape.id || ('shape_' + i)));

      if (shape.kind === 'polygon') {
        if (shape.points.length < 3) continue;
        var organicPts = buildSumiePolygon(shape.points, seed, shape.maxRadius, noiseTables);

        // 1) カラーレイヤー：淡彩・飛白ウォッシュ＋たらし込み
        renderSumiePolygon(colorCtx, shape, organicPts, seed, noiseTables, textures, logicalTileSize);

        // 2) カラーレイヤー：鳥獣戯画調の墨毛筆輪郭線
        //    stroke === null の main / detail ポリゴンにも積極的に品格ある墨筆線を引く
        if (shape.inkRole !== 'glow') {
          var bounds = computeBounds(organicPts);
          var hasStroke = Boolean(shape.stroke && shape.stroke !== 'none' && (shape.strokeWidth || 0) > 0);
          var fillHsl = rgbToHsl(parseColor(shape.fill, '#777777'));
          // 極小の白い目ハイライト等は黒枠で潰さない
          var isTinyHighlight = bounds.radius < 4.5 && fillHsl.l > 0.88 && !hasStroke;

          if (!isTinyHighlight) {
            var isMain = shape.inkRole === 'main';
            var lineRgb = isMain ? SUMIE_INK_DEEP : SUMIE_INK_MID;
            var autoW = clamp(bounds.radius * (isMain ? 0.068 : 0.048), isMain ? 1.45 : 0.95, isMain ? 3.2 : 2.0);
            var brushW = hasStroke
              ? clamp(shape.strokeWidth * (isMain ? 1.24 : 1.05), 1.15, 4.0)
              : autoW;
            var lineAlpha = clamp((shape.opacity == null ? 1 : shape.opacity) * (isMain ? 0.96 : 0.80), 0, 1);

            drawSumieBrushStroke(colorCtx, organicPts, {
              closed: true,
              width: brushW,
              colorRgb: lineRgb,
              opacity: lineAlpha,
              seed: seed ^ 0x2468,
              noiseTables: noiseTables,
              kappitsu: isMain ? 0.64 : 0.48,
              bristles: isMain ? 3 : 2
            });
          }
        }

        // 3) 墨レイヤー（白描画）
        renderSumieInkPolygon(inkCtx, shape, organicPts, seed, noiseTables);
      } else if (shape.kind === 'polyline') {
        var lineOpacity = clamp(shape.opacity == null ? 1 : shape.opacity, 0, 1);
        if (lineOpacity <= 0.01) continue;
        var lineW = Math.max(0.55, shape.strokeWidth || 1.8);
        var lineTaper = Array.isArray(shape.taper) ? shape.taper : [0.28, 0.12];
        var isDetail = shape.inkRole === 'detail';
        // 絵巻物では線描の主役性を高めるため、濃墨と松煙中墨の二段階墨階調を使い分ける
        var sumieLineRgb = shape.inkRole === 'glow'
          ? toGansaiColor(parseColor(shape.stroke, '#e6b85c'))
          : (isDetail ? SUMIE_INK_MID : SUMIE_INK_DEEP);

        drawSumieBrushStroke(colorCtx, shape.points, {
          closed: false,
          width: lineW * (isDetail ? 1.08 : 1.26),
          colorRgb: sumieLineRgb,
          opacity: lineOpacity * (isDetail ? 0.88 : 0.97),
          taper: lineTaper,
          seed: seed ^ 0x1357,
          noiseTables: noiseTables,
          kappitsu: isDetail ? 0.50 : 0.68,
          bristles: isDetail ? 2 : 3
        });

        if (shape.inkRole !== 'glow') {
          drawSumieBrushStroke(inkCtx, shape.points, {
            closed: false,
            width: lineW * (isDetail ? 1.24 : 1.42),
            colorRgb: isDetail ? SUMIE_INK_MID : SUMIE_INK_DEEP,
            opacity: (isDetail ? 0.88 : 0.98) * lineOpacity,
            taper: lineTaper,
            seed: seed ^ 0x9bdf,
            noiseTables: noiseTables,
            kappitsu: 0.62,
            bristles: 3
          });
        }
      }
    }

    // 全体仕上げ（カラー）：巻子和紙の横繊維を source-atop で描画アルファ内のみに合成
    if (textures && textures.washiFiberCanvas) {
      colorCtx.save();
      colorCtx.globalCompositeOperation = 'source-atop';
      colorCtx.globalAlpha = 0.78;
      drawTiled(colorCtx, textures.washiFiberCanvas, 0, 0, docW, docH, logicalTileSize);
      colorCtx.restore();
    }

    // 全体仕上げ（カラー・墨）：渇筆かすれを destination-out でごく薄く付与（背景透過維持）
    if (textures && textures.kappitsuMaskCanvas) {
      colorCtx.save();
      colorCtx.globalCompositeOperation = 'destination-out';
      colorCtx.globalAlpha = 0.22;
      drawTiled(colorCtx, textures.kappitsuMaskCanvas, 0, 0, docW, docH, logicalTileSize);
      colorCtx.restore();

      inkCtx.save();
      inkCtx.globalCompositeOperation = 'destination-out';
      inkCtx.globalAlpha = 0.36;
      drawTiled(inkCtx, textures.kappitsuMaskCanvas, 0, 0, docW, docH, logicalTileSize);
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

    return {
      renderMs: Number(renderMs.toFixed(3)),
      totalMs: Number((nowMs() - tStart).toFixed(3)),
      size: size,
      colorCanvas: colorCanvas,
      inkCanvas: inkCanvas,
      colorDataUrl: colorDataUrl,
      inkDataUrl: inkDataUrl,
      inkBBox: doc.inkBBox || null
    };
  }

  /* ==========================================================================
   * 4. 画風 ②：木版画・彫り摺り絵本風（id: 'woodblock'）
   *    『モチモチの木』・浮世絵多色木版画調
   * ========================================================================== */

  var WOODBLOCK_INK = { r: 24, g: 22, b: 21 };        // 重厚な主版墨 (#181615)
  var WOODBLOCK_PAPER = { r: 252, g: 246, b: 232 };   // 彫り溝から覗く温かな奉書紙白

  var woodblockCache = null;

  // 入力色を浮世絵・木版画インク色調（高彩度・明快コントラスト・コクのある版画色）へ変換
  function toWoodblockColor(rgb) {
    var hsl = rgbToHsl(rgb);
    var h = hsl.h;
    var s = hsl.s;
    var l = hsl.l;

    if (l < 0.20) {
      return hslToRgb(25, clamp(s * 0.4, 0.04, 0.22), clamp(l * 0.88, 0.08, 0.20));
    }
    if (l > 0.90 && s < 0.22) {
      return mixRgb(rgb, WOODBLOCK_PAPER, 0.35);
    }

    var targetH = h;
    var satBoost = 1.18;
    var lightShift = -0.04;

    if (h >= 340 || h < 26) {
      // 朱丹・紅柄（力強い版画の赤）
      targetH = h >= 340 ? lerp(h, 356, 0.25) : lerp(h, 10, 0.25);
      satBoost = 1.24;
      lightShift = -0.04;
    } else if (h >= 26 && h < 56) {
      // 柿色・黄土・茶（版木と相性の良い温かみある版画茶・山吹）
      targetH = lerp(h, 34, 0.20);
      satBoost = 1.18;
      lightShift = -0.05;
    } else if (h >= 56 && h < 84) {
      // 鬱金（うこん）黄・山吹
      targetH = lerp(h, 48, 0.22);
      satBoost = 1.22;
      lightShift = -0.02;
    } else if (h >= 84 && h < 168) {
      // 草汁緑・深い常盤緑
      targetH = lerp(h, 128, 0.18);
      satBoost = 1.14;
      lightShift = -0.05;
    } else if (h >= 168 && h < 252) {
      // ベロ藍（プルシアンブルー）調の深い藍
      targetH = lerp(h, 208, 0.28);
      satBoost = 1.24;
      lightShift = -0.06;
    }

    var newS = clamp(s * satBoost, 0.18, 0.90);
    var newL = clamp(l + lightShift, 0.20, 0.86);
    return hslToRgb(targetH, newS, newL);
  }

  // 木版画用事前キャッシュテクスチャ生成（版木板目木目・馬連摺りかすれマスク・主版擦れマスク）
  function buildWoodblockTextures(noiseTables, options) {
    var tile = TILE_SIZE;
    var woodToneCanvas = createCanvasElement(tile, tile, options);
    var barenMaskCanvas = createCanvasElement(tile, tile, options);
    var inkBarenMaskCanvas = createCanvasElement(tile, tile, options);
    if (!woodToneCanvas || !barenMaskCanvas || !inkBarenMaskCanvas) {
      return null;
    }

    var tCtx = woodToneCanvas.getContext('2d');
    var bCtx = barenMaskCanvas.getContext('2d');
    var iCtx = inkBarenMaskCanvas.getContext('2d');
    if (!tCtx || !bCtx || !iCtx) {
      return null;
    }

    if (typeof tCtx.createImageData === 'function' && typeof tCtx.putImageData === 'function') {
      var tImg = tCtx.createImageData(tile, tile);
      var tData = tImg.data;
      var bImg = bCtx.createImageData(tile, tile);
      var bData = bImg.data;
      var iImg = iCtx.createImageData(tile, tile);
      var iData = iImg.data;
      var inv = 1 / tile;

      for (var y = 0; y < tile; y++) {
        var ny = y * inv;
        for (var x = 0; x < tile; x++) {
          var nx = x * inv;

          // 桜の版木の板目木目（横長周期ノイズ＋うねる年輪縞）
          var warp = tileNoise2D(nx * 4, ny * 6, 4, 6, noiseTables) * 2.4;
          var ring = Math.sin((ny * 14 + warp) * Math.PI * 2) * 0.5 + 0.5;
          var fiber = tileNoise2D(nx * 8, ny * 42, 8, 42, noiseTables);
          var woodGrain = ring * 0.55 + fiber * 0.45;

          // 馬連（ばれん）の円弧摺りムラ＋和紙の粒立ち
          var barenSwirl = Math.sin(((nx * 2 + ny * 1.5) + tileNoise2D(nx * 6, ny * 6, 6, 6, noiseTables) * 0.8) * Math.PI * 2) * 0.5 + 0.5;
          var paperDot = tileNoise2D(nx * 56, ny * 56, 56, 56, noiseTables);
          var coarseDot = tileNoise2D(nx * 24, ny * 24, 24, 24, noiseTables);
          var speck = paperDot * 0.55 + coarseDot * 0.30 + barenSwirl * 0.15;

          // 1) 版木木目の濃淡（multiply 用：208..255）
          var lum = clamp(Math.round(210 + woodGrain * 45), 206, 255);
          var idx = (y * tile + x) * 4;
          tData[idx] = lum;
          tData[idx + 1] = clamp(lum - 3, 202, 255);
          tData[idx + 2] = clamp(lum - 8, 196, 255);
          tData[idx + 3] = 255;

          // 2) 色版用の馬連摺りかすれ＋板目白抜け（destination-out 用）
          //    和紙の凸と版木の硬い冬目で粒状にインクが抜ける
          var missScore = speck * 0.62 + woodGrain * 0.38;
          var bAlpha = missScore > 0.56 ? Math.round(((missScore - 0.56) / 0.44) * 145) : 0;
          bData[idx] = 0;
          bData[idx + 1] = 0;
          bData[idx + 2] = 0;
          bData[idx + 3] = clamp(bAlpha, 0, 150);

          // 3) 主版（墨版）用の控えめな摺り粒立ち（黒の重厚さを保ちつつ紙の息遣いを出す）
          var inkMiss = paperDot * 0.68 + woodGrain * 0.32;
          var iAlpha = inkMiss > 0.64 ? Math.round(((inkMiss - 0.64) / 0.36) * 105) : 0;
          iData[idx] = 0;
          iData[idx + 1] = 0;
          iData[idx + 2] = 0;
          iData[idx + 3] = clamp(iAlpha, 0, 112);
        }
      }
      tCtx.putImageData(tImg, 0, 0);
      bCtx.putImageData(bImg, 0, 0);
      iCtx.putImageData(iImg, 0, 0);
    }

    // 馬連の円弧擦れ筋を barenMaskCanvas に軽く上書き（本物の馬連回し跡）
    var rng = createRng(0x42415245); // "BARE"
    bCtx.strokeStyle = 'rgba(0,0,0,0.22)';
    bCtx.lineCap = 'round';
    for (var c = 0; c < 18; c++) {
      var cx = rng() * tile;
      var cy = rng() * tile;
      var r = 24 + rng() * 48;
      var a0 = rng() * Math.PI * 2;
      var a1 = a0 + 0.6 + rng() * 1.1;
      bCtx.lineWidth = 0.7 + rng() * 1.1;
      for (var ox = -1; ox <= 1; ox++) {
        for (var oy = -1; oy <= 1; oy++) {
          bCtx.beginPath();
          bCtx.arc(cx + ox * tile, cy + oy * tile, r, a0, a1);
          bCtx.stroke();
        }
      }
    }

    return {
      woodToneCanvas: woodToneCanvas,
      barenMaskCanvas: barenMaskCanvas,
      inkBarenMaskCanvas: inkBarenMaskCanvas
    };
  }

  // 彫刻刀カッティング輪郭再構成（滑らかな点列をノミ彫りの心地よい多角形ファセットへ）
  function carveWoodblockPolygon(points, seed, noiseTables) {
    var n = points.length;
    if (n < 3) return points;
    var count = n;
    if (Math.hypot(points[n - 1][0] - points[0][0], points[n - 1][1] - points[0][1]) < 0.05 && n > 3) {
      count = n - 1;
    }

    var bounds = computeBounds(points);
    // 周長計算
    var perim = 0;
    var segLens = new Float32Array(count);
    var i;
    for (i = 0; i < count; i++) {
      var pA = points[i];
      var pB = points[(i + 1) % count];
      var l = Math.hypot(pB[0] - pA[0], pB[1] - pA[1]);
      segLens[i] = l;
      perim += l;
    }

    // 彫刻刀の一刀あたりの節長（200x200 論理空間で 4.5〜11.5 程度、512px 換算 11〜29px）
    var targetChord = clamp(perim / clamp(Math.round(perim / 7.8), 10, 34), 3.6, 11.5);
    if (bounds.radius < 10) {
      targetChord = clamp(perim / 10, 1.8, 4.2);
    }

    var rng = createRng(seed ^ 0x63617276); // "carv"
    var carved = [];
    var accum = 0;
    var nextStep = targetChord * (0.78 + rng() * 0.44);

    // 始点は常に採用
    carved.push(points[0]);

    for (i = 1; i < count; i++) {
      accum += segLens[i - 1];
      var prev = points[(i - 1 + count) % count];
      var curr = points[i];
      var next = points[(i + 1) % count];

      // 鋭い特徴点（炎の先・くちばし・葉先・枝角）は必ず残す
      var v1x = curr[0] - prev[0];
      var v1y = curr[1] - prev[1];
      var v2x = next[0] - curr[0];
      var v2y = next[1] - curr[1];
      var l1 = Math.hypot(v1x, v1y) || 1;
      var l2 = Math.hypot(v2x, v2y) || 1;
      var dot = clamp((v1x * v2x + v1y * v2y) / (l1 * l2), -1, 1);
      var isSharpCorner = dot < 0.72;

      if (isSharpCorner || accum >= nextStep) {
        carved.push(curr);
        accum = 0;
        nextStep = targetChord * (0.76 + rng() * 0.48);
      }
    }

    // 末尾が先頭に近すぎれば統合（ただし最低 6 頂点は維持）
    if (carved.length > 6) {
      var dEnd = Math.hypot(
        carved[carved.length - 1][0] - carved[0][0],
        carved[carved.length - 1][1] - carved[0][1]
      );
      if (dEnd < targetChord * 0.42) {
        carved.pop();
      }
    }
    if (carved.length < 5) {
      // 元頂点が少ない場合もそのまま利用
      carved = points.slice(0, count);
    }

    // 各ファセット頂点にわずかな彫刻刀の切り出し角張りを与える（自己交差を避ける小振幅）
    var m = carved.length;
    var chiselAmp = clamp(bounds.radius * 0.028, 0.14, 0.68);
    if (bounds.radius < 9) chiselAmp *= 0.4;
    var out = new Array(m);
    var sOff = (seed & 1023) * 0.149;

    for (i = 0; i < m; i++) {
      var pp = carved[(i - 1 + m) % m];
      var pc = carved[i];
      var pn = carved[(i + 1) % m];
      var dx = pn[0] - pp[0];
      var dy = pn[1] - pp[1];
      var len = Math.hypot(dx, dy) || 1;
      var nx = -dy / len;
      var ny = dx / len;
      var nVal = valueNoise2D(pc[0] * 0.11 + sOff, pc[1] * 0.11 - sOff, noiseTables) - 0.5;
      var disp = nVal * 1.8 * chiselAmp;
      out[i] = [pc[0] + nx * disp, pc[1] + ny * disp];
    }

    return out;
  }

  // シェイプ固有の「版ズレ」オフセット計算（200x200 空間換算で 0.7〜1.3 単位）
  function computeRegistrationOffset(seed, bounds) {
    var rng = createRng(seed ^ 0x72656769); // "regi"
    // 多色木版画の版ズレは紙の伸縮と当て見当の微差で起きるため、少し斜め方向へ自然に散らす
    var angle = rng() * Math.PI * 2;
    var mag = 0.72 + rng() * 0.58; // 0.72..1.30 (200x200論理単位)
    // 極小パーツはズレすぎて外れないよう安全縮小
    if (bounds.radius < 8) {
      mag *= clamp(bounds.radius / 8, 0.30, 1.0);
    }
    return {
      dx: Math.cos(angle) * mag,
      dy: Math.sin(angle) * mag
    };
  }

  // 丸刀・三角刀の彫り溝ストローク（白いノミ彫りカットを材質・textureAngle に沿って刻む）
  function drawWoodblockGougeMarks(ctx, shape, bounds, offset, rng) {
    var mat = shape.material || 'cloth';
    var angle = Number.isFinite(shape.textureAngle) ? shape.textureAngle : 0;
    var cosA = Math.cos(angle);
    var sinA = Math.sin(angle);
    var perpX = -sinA;
    var perpY = cosA;
    var cx = bounds.cx + offset.dx;
    var cy = bounds.cy + offset.dy;
    var area = bounds.w * bounds.h;
    if (area < 36) return; // 極小パーツ（目の玉等）には彫り溝を入れない
    var scaleHint = clamp(Math.sqrt(area) / 44, 0.4, 1.75);

    // 紡錘形（両端が三角刀のように尖った丸刀彫り溝）を描くヘルパー
    function drawChiselCut(x0, y0, len, halfW, rot, colorStr) {
      var ca = Math.cos(rot);
      var sa = Math.sin(rot);
      var px = -sa;
      var py = ca;
      var mx = x0 + ca * (len * 0.5);
      var my = y0 + sa * (len * 0.5);
      var x1 = x0 + ca * len;
      var y1 = y0 + sa * len;
      ctx.fillStyle = colorStr;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(mx + px * halfW, my + py * halfW);
      ctx.lineTo(x1, y1);
      ctx.lineTo(mx - px * halfW, my - py * halfW);
      ctx.closePath();
      ctx.fill();
    }

    ctx.save();
    var paperCut = rgbaStr(WOODBLOCK_PAPER, 0.80);
    var darkCut = rgbaStr(WOODBLOCK_INK, 0.24);

    if (mat === 'wood') {
      // 幹・枝の力強い丸刀縦彫り溝（明側に白彫り溝、陰側に墨彫り筋）
      var count = clamp(Math.round(5 + scaleHint * 7), 4, 14);
      var spanA = bounds.radius * 0.88;
      var spanP = bounds.radius * 0.68;
      for (var i = 0; i < count; i++) {
        var frac = (i + 0.5) / count - 0.5;
        var offP = frac * spanP * 2 + (rng() - 0.5) * 2.2;
        var startAlong = (rng() - 0.6) * spanA;
        var cutLen = (5.5 + rng() * 11.0) * clamp(scaleHint, 0.6, 1.3);
        var sx = cx + perpX * offP + cosA * startAlong;
        var sy = cy + perpY * offP + sinA * startAlong;
        var isWhiteGouge = i % 3 !== 2;
        drawChiselCut(
          sx, sy, cutLen,
          (0.62 + rng() * 0.72) * clamp(scaleHint, 0.6, 1.25),
          angle + (rng() - 0.5) * 0.12,
          isWhiteGouge ? paperCut : darkCut
        );
      }
    } else if (mat === 'foliage') {
      // 『モチモチの木』風の放射状・葉脈沿いの白いノミ彫り刻み
      var cuts = clamp(Math.round(6 + scaleHint * 9), 5, 18);
      for (var d = 0; d < cuts; d++) {
        var ang = angle + ((d / cuts) * Math.PI * 2) + (rng() - 0.5) * 0.35;
        var distR = bounds.radius * (0.16 + rng() * 0.52);
        var sx2 = cx + Math.cos(ang) * distR * 0.65;
        var sy2 = cy + Math.sin(ang) * distR * 0.65;
        var len2 = (4.2 + rng() * 7.8) * clamp(scaleHint, 0.6, 1.25);
        drawChiselCut(
          sx2, sy2, len2,
          (0.55 + rng() * 0.65) * clamp(scaleHint, 0.6, 1.2),
          ang + (rng() - 0.5) * 0.25,
          d % 4 === 0 ? darkCut : paperCut
        );
      }
    } else if (mat === 'flame' || mat === 'ember') {
      // 炎の流れに沿って立ち上る鋭い三角刀の白抜き彫り筋
      var fCuts = clamp(Math.round(4 + scaleHint * 5), 3, 10);
      for (var f = 0; f < fCuts; f++) {
        var fx = bounds.minX + offset.dx + bounds.w * (0.20 + rng() * 0.60);
        var fy = bounds.maxY + offset.dy - bounds.h * (0.12 + rng() * 0.34);
        var flen = (6.0 + rng() * 10.5) * clamp(scaleHint, 0.6, 1.3);
        var fang = -Math.PI * 0.5 + (cx - fx) * 0.015 + (rng() - 0.5) * 0.28;
        drawChiselCut(fx, fy, flen, 0.65 + rng() * 0.75, fang, rgbaStr(WOODBLOCK_PAPER, 0.86));
      }
    } else if (mat === 'feather') {
      // 浮世絵花鳥画の平行丸刀羽毛彫り筋
      var barbs = clamp(Math.round(6 + scaleHint * 8), 5, 16);
      for (var k = 0; k < barbs; k++) {
        var along = ((k + 0.5) / barbs - 0.5) * bounds.radius * 1.35;
        var side = k % 2 === 0 ? 1 : -1;
        var bx = cx + cosA * along + perpX * side * (1.2 + rng() * bounds.radius * 0.16);
        var by = cy + sinA * along + perpY * side * (1.2 + rng() * bounds.radius * 0.16);
        var bAng = angle + side * (0.30 + rng() * 0.18);
        var bLen = (4.5 + rng() * 7.0) * clamp(scaleHint, 0.6, 1.2);
        drawChiselCut(bx, by, bLen, 0.50 + rng() * 0.45, bAng, k % 3 === 0 ? darkCut : paperCut);
      }
    } else if (mat === 'cloth') {
      // 衣の皺に沿う平行丸刀ハッチング
      var folds = clamp(Math.round(4 + scaleHint * 5), 3, 10);
      for (var c = 0; c < folds; c++) {
        var px0 = bounds.minX + offset.dx + bounds.w * (0.18 + (c + 0.4) / folds * 0.64);
        var py0 = bounds.minY + offset.dy + bounds.h * (0.15 + rng() * 0.35);
        var clen = (5.0 + rng() * 9.5) * clamp(scaleHint, 0.6, 1.2);
        var cAng = (Number.isFinite(shape.textureAngle) ? angle : Math.PI * 0.5) + (rng() - 0.5) * 0.25;
        drawChiselCut(px0, py0, clen, 0.55 + rng() * 0.50, cAng, c % 2 === 0 ? paperCut : darkCut);
      }
    } else if (mat === 'hair') {
      // 艶やかな髪の鋭い白彫り筋（浮世絵の毛割り）
      var strands = clamp(Math.round(4 + scaleHint * 4), 3, 9);
      for (var h = 0; h < strands; h++) {
        var hx = bounds.minX + offset.dx + bounds.w * (0.20 + (h + 0.5) / strands * 0.60);
        var hy = bounds.minY + offset.dy + bounds.h * (0.15 + rng() * 0.22);
        var hlen = bounds.h * (0.35 + rng() * 0.32);
        drawChiselCut(hx, hy, hlen, 0.48 + rng() * 0.38, Math.PI * 0.5 + cosA * 0.3, rgbaStr(WOODBLOCK_PAPER, 0.72));
      }
    } else if (mat === 'gold' || mat === 'beak') {
      // パキッとしたノミのハイライト切り出し
      var gx = bounds.minX + offset.dx + bounds.w * 0.20;
      var gy = bounds.minY + offset.dy + bounds.h * 0.28;
      drawChiselCut(gx, gy, bounds.w * 0.52, Math.max(0.7, Math.min(bounds.w, bounds.h) * 0.09), 0.18, rgbaStr(WOODBLOCK_PAPER, 0.84));
    }

    ctx.restore();
  }

  // 木版画の多色摺りポリゴン描画（版ズレ＋ぼかし摺り＋木目＋丸刀彫り溝＋馬連かすれ）
  function renderWoodblockColorPolygon(ctx, shape, carvedPts, seed, textures, logicalTileSize) {
    var opacity = clamp(shape.opacity == null ? 1 : shape.opacity, 0, 1);
    if (opacity <= 0.01) return;

    var bounds = computeBounds(carvedPts);
    var fillRgb = toWoodblockColor(parseColor(shape.fill, '#7a6a58'));
    var fill2Rgb = toWoodblockColor(parseColor(shape.fill2, null) || shiftColor(fillRgb, 8, 0.06, -0.16));
    var rng = createRng(seed ^ 0x574f4f44); // "WOOD"

    // 発光レイヤー（inkRole === 'glow'）は浮世絵の淡いぼかし摺り後光
    if (shape.inkRole === 'glow') {
      ctx.save();
      var gRadius = Math.max(bounds.w, bounds.h) * 0.62;
      var glowGrad = ctx.createRadialGradient(bounds.cx, bounds.cy, gRadius * 0.08, bounds.cx, bounds.cy, gRadius);
      glowGrad.addColorStop(0, rgbaStr(shiftColor(fillRgb, 0, 0.08, 0.14), opacity * 0.48));
      glowGrad.addColorStop(0.62, rgbaStr(fill2Rgb, opacity * 0.18));
      glowGrad.addColorStop(1, rgbaStr(fill2Rgb, 0));
      ctx.fillStyle = glowGrad;
      ctx.beginPath();
      ctx.arc(bounds.cx, bounds.cy, gRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    // 決定論的な「版ズレ」オフセット
    var offset = computeRegistrationOffset(seed, bounds);

    ctx.save();
    // 版ズレ位置に彫刻刀ファセット輪郭をクリップ（背景透過を厳格保護）
    if (!traceFacetClosedPath(ctx, carvedPts, offset.dx, offset.dy)) {
      ctx.restore();
      return;
    }
    ctx.clip();

    var minX = bounds.minX + offset.dx;
    var minY = bounds.minY + offset.dy;
    var maxX = bounds.maxX + offset.dx;
    var maxY = bounds.maxY + offset.dy;

    // --- 1) 浮世絵「ぼかし摺り（一文字ぼかし／拭きぼかし）」ベース ---
    var litCol = shiftColor(fillRgb, -5, 0.04, 0.11);
    var deepCol = shiftColor(fill2Rgb, 6, 0.08, -0.09);
    var bGrad = ctx.createLinearGradient(minX, minY, maxX, maxY);
    bGrad.addColorStop(0, rgbaStr(litCol, opacity * 0.96));
    bGrad.addColorStop(0.42, rgbaStr(fillRgb, opacity * 0.98));
    bGrad.addColorStop(0.84, rgbaStr(fill2Rgb, opacity * 0.99));
    bGrad.addColorStop(1, rgbaStr(deepCol, opacity));
    ctx.fillStyle = bGrad;
    ctx.fillRect(minX - 2, minY - 2, bounds.w + 4, bounds.h + 4);

    // 「当てなしぼかし」の帯状グラデーション（板目の横方向＋縦方向の明快な階調差）
    var bokashiGrad = ctx.createLinearGradient(minX, minY, minX, maxY);
    bokashiGrad.addColorStop(0, rgbaStr(shiftColor(litCol, -4, -0.04, 0.16), opacity * 0.30));
    bokashiGrad.addColorStop(0.45, rgbaStr(fillRgb, 0));
    bokashiGrad.addColorStop(1, rgbaStr(deepCol, opacity * 0.34));
    ctx.fillStyle = bokashiGrad;
    ctx.fillRect(minX - 2, minY - 2, bounds.w + 4, bounds.h + 4);

    // --- 2) 版木の板目木目濃淡（クリップ内 multiply）---
    if (textures && textures.woodToneCanvas) {
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.globalAlpha = 0.52;
      drawTiled(ctx, textures.woodToneCanvas, minX - 2, minY - 2, maxX + 2, maxY + 2, logicalTileSize, offset.dx * 3, offset.dy * 3);
      ctx.restore();
    }

    // --- 3) 丸刀・三角刀の彫り跡（白いノミ彫り溝ストローク）---
    drawWoodblockGougeMarks(ctx, shape, bounds, offset, rng);

    // --- 4) 馬連（ばれん）摺りかすれ＆和紙粒立ち（クリップ内 destination-out）---
    if (textures && textures.barenMaskCanvas) {
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.globalAlpha = 0.34;
      drawTiled(ctx, textures.barenMaskCanvas, minX - 2, minY - 2, maxX + 2, maxY + 2, logicalTileSize, offset.dx * 7, offset.dy * 7);
      ctx.restore();
    }

    ctx.restore();
  }

  // 主版（墨版）の彫刻刀凸線ストローク（角がパキッと立ち、開端点は三角刀くさび切り）
  function drawWoodblockKeyline(ctx, pts, opts) {
    var closed = Boolean(opts.closed);
    var baseWidth = Math.max(0.55, opts.width || 2.4);
    var colorRgb = opts.colorRgb || WOODBLOCK_INK;
    var opacity = clamp(opts.opacity == null ? 1 : opts.opacity, 0, 1);
    if (opacity <= 0.01) return;

    var n = pts.length;
    if (n < 2) return;
    if (closed && n < 3) return;

    var seed = opts.seed || 1;
    var noiseTables = opts.noiseTables;
    var taper = Array.isArray(opts.taper) && opts.taper.length >= 2 ? opts.taper : [0.22, 0.16];
    var radiusProfile = opts.radiusProfile || null;
    var seedOff = (seed & 4095) * 0.173;

    var leftPts = new Array(n);
    var rightPts = new Array(n);

    for (var i = 0; i < n; i++) {
      var prev = closed ? pts[(i - 1 + n) % n] : pts[Math.max(0, i - 1)];
      var curr = pts[i];
      var next = closed ? pts[(i + 1) % n] : pts[Math.min(n - 1, i + 1)];

      var t1x = curr[0] - prev[0];
      var t1y = curr[1] - prev[1];
      var l1 = Math.hypot(t1x, t1y);
      if (l1 > 1e-4) { t1x /= l1; t1y /= l1; } else { t1x = 0; t1y = 0; }

      var t2x = next[0] - curr[0];
      var t2y = next[1] - curr[1];
      var l2 = Math.hypot(t2x, t2y);
      if (l2 > 1e-4) { t2x /= l2; t2y /= l2; } else { t2x = t1x; t2y = t1y; }
      if (l1 <= 1e-4) { t1x = t2x; t1y = t2y; }

      // マイター法線で彫刻刀の角をキリッと立たせる（過大な飛び出しは安全クランプ）
      var n1x = -t1y, n1y = t1x;
      var n2x = -t2y, n2y = t2x;
      var mx = n1x + n2x;
      var my = n1y + n2y;
      var mLen = Math.hypot(mx, my);
      var nx, ny, miterScale = 1.0;
      if (mLen > 0.25) {
        nx = mx / mLen;
        ny = my / mLen;
        var cosHalf = nx * n1x + ny * n1y;
        miterScale = clamp(1 / Math.max(0.45, cosHalf), 1.0, 1.55);
      } else {
        nx = n1x;
        ny = n1y;
      }

      // 版木の彫り残し幅の力強い不均一さ
      var u = n > 1 ? i / (closed ? n : n - 1) : 0;
      var nCarve = valueNoise2D(curr[0] * 0.10 + seedOff, curr[1] * 0.10 - seedOff, noiseTables);
      var profile = 1.0;
      if (radiusProfile) {
        profile = radiusProfile(u);
      } else if (!closed) {
        // 開線：両端を三角刀でスパッと鋭く切り出すくさび形状
        if (i === 0) profile = clamp(taper[0] * 0.35, 0.05, 0.45);
        else if (i === n - 1) profile = clamp(taper[1] * 0.35, 0.05, 0.45);
        else profile = 0.92 + 0.22 * Math.sin(u * Math.PI);
      } else {
        // 閉曲線主版：右下（影側）をどっしり太く、左上（光側）をキリッと締める
        var lightDot = (nx * -0.707 + ny * -0.707);
        profile = 1.04 - lightDot * 0.24;
      }

      var w = Math.max(0.32, baseWidth * profile * (0.80 + nCarve * 0.42));
      var half = w * 0.5 * miterScale;
      leftPts[i] = [curr[0] + nx * half, curr[1] + ny * half];
      rightPts[i] = [curr[0] - nx * half, curr[1] - ny * half];
    }

    ctx.save();
    ctx.fillStyle = rgbaStr(colorRgb, opacity * 0.98);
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
      // 開線：始点と終点をわずかに外へ突き出して三角刀の鋭い切り口にする
      var p0 = pts[0];
      var p1 = pts[1];
      var d0 = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) || 1;
      var tipS = [p0[0] - ((p1[0] - p0[0]) / d0) * baseWidth * 0.45, p0[1] - ((p1[1] - p0[1]) / d0) * baseWidth * 0.45];

      var pn1 = pts[n - 2];
      var pn = pts[n - 1];
      var dn = Math.hypot(pn[0] - pn1[0], pn[1] - pn1[1]) || 1;
      var tipE = [pn[0] + ((pn[0] - pn1[0]) / dn) * baseWidth * 0.45, pn[1] + ((pn[1] - pn1[1]) / dn) * baseWidth * 0.45];

      ctx.moveTo(tipS[0], tipS[1]);
      for (i = 0; i < n; i++) ctx.lineTo(leftPts[i][0], leftPts[i][1]);
      ctx.lineTo(tipE[0], tipE[1]);
      for (i = n - 1; i >= 0; i--) ctx.lineTo(rightPts[i][0], rightPts[i][1]);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // ポリラインを彫刻刀の節のある点列へ変換（開曲線用）
  function carveWoodblockPolyline(points) {
    var n = points.length;
    if (n <= 3) return points;
    var out = [points[0]];
    var accum = 0;
    for (var i = 1; i < n - 1; i++) {
      var prev = out[out.length - 1];
      var curr = points[i];
      var next = points[i + 1];
      accum += Math.hypot(curr[0] - prev[0], curr[1] - prev[1]);
      var v1x = curr[0] - prev[0], v1y = curr[1] - prev[1];
      var v2x = next[0] - curr[0], v2y = next[1] - curr[1];
      var l1 = Math.hypot(v1x, v1y) || 1;
      var l2 = Math.hypot(v2x, v2y) || 1;
      var dot = (v1x * v2x + v1y * v2y) / (l1 * l2);
      if (accum >= 6.5 || dot < 0.80) {
        out.push(curr);
        accum = 0;
      }
    }
    out.push(points[n - 1]);
    return out;
  }

  // 墨摺絵（inkCanvas）用の力強い版木墨線＋彫り筋骨格
  function renderWoodblockInkPolygon(ctx, shape, carvedPts, seed, noiseTables) {
    if (shape.inkRole === 'glow') return;
    var opacity = clamp(shape.opacity == null ? 1 : shape.opacity, 0, 1);
    if (opacity <= 0.01) return;

    var bounds = computeBounds(carvedPts);
    var hasSpine = Array.isArray(shape.spine) && shape.spine.length >= 2;

    // 1) inkRole === 'main' の骨格芯（版木の凸筋で黒塊化せず力強く構成）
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
        var spineW = clamp(maxR * 0.92, 2.2, 9.0);
        drawWoodblockKeyline(ctx, spinePts, {
          closed: false,
          width: spineW,
          colorRgb: WOODBLOCK_INK,
          opacity: 0.95 * opacity,
          taper: [0.35, 0.25],
          seed: seed ^ 0x51a9,
          noiseTables: noiseTables,
          radiusProfile: function (u) {
            var idxF = u * (spineRadii.length - 1);
            var i0 = Math.floor(idxF);
            var i1 = Math.min(spineRadii.length - 1, i0 + 1);
            var r = lerp(spineRadii[i0], spineRadii[i1], idxF - i0);
            var ef = u < 0.08 ? lerp(0.45, 1, u / 0.08) : (u > 0.92 ? lerp(1, 0.35, (u - 0.92) / 0.08) : 1);
            return clamp((r / maxR) * ef, 0.24, 1.15);
          }
        });
      } else {
        // spine なしの main パーツは長軸方向の力強いノミ彫り筋 1〜2 本のみ（ベタ塗り禁止）
        ctx.save();
        if (traceFacetClosedPath(ctx, carvedPts, 0, 0)) {
          ctx.clip();
          var ang = Number.isFinite(shape.textureAngle)
            ? shape.textureAngle
            : (bounds.h >= bounds.w ? Math.PI * 0.5 : 0);
          var halfSpan = bounds.radius * 0.45;
          var corePts = [
            [bounds.cx - Math.cos(ang) * halfSpan, bounds.cy - Math.sin(ang) * halfSpan],
            [bounds.cx, bounds.cy],
            [bounds.cx + Math.cos(ang) * halfSpan, bounds.cy + Math.sin(ang) * halfSpan]
          ];
          drawWoodblockKeyline(ctx, corePts, {
            closed: false,
            width: clamp(Math.min(bounds.w, bounds.h) * 0.09, 1.5, 3.4),
            colorRgb: WOODBLOCK_INK,
            opacity: 0.84 * opacity,
            taper: [0.20, 0.16],
            seed: seed ^ 0x3b77,
            noiseTables: noiseTables
          });
        }
        ctx.restore();
      }
    }

    // 2) 重厚な主版（墨版）輪郭
    var hasStroke = Boolean(shape.stroke && shape.stroke !== 'none' && (shape.strokeWidth || 0) > 0);
    if (hasStroke || shape.inkRole === 'main') {
      var baseW = hasStroke ? shape.strokeWidth : clamp(bounds.radius * 0.082, 1.9, 3.5);
      var inkW = clamp(baseW * (shape.inkRole === 'detail' ? 1.24 : 1.58), 2.2, 5.4);
      drawWoodblockKeyline(ctx, carvedPts, {
        closed: true,
        width: inkW,
        colorRgb: WOODBLOCK_INK,
        opacity: (shape.inkRole === 'detail' ? 0.90 : 0.99) * opacity,
        seed: seed ^ 0x77c1,
        noiseTables: noiseTables
      });
    }
  }

  function woodblockInit(options) {
    var opts = options || {};
    var t0 = nowMs();
    if (opts.force === true) {
      woodblockCache = null;
    }
    if (!woodblockCache) {
      var noiseTables = buildNoiseTables(0x574f4f44);
      var textures = buildWoodblockTextures(noiseTables, opts);
      woodblockCache = {
        noise: noiseTables,
        textures: textures
      };
    } else if (!woodblockCache.textures && (opts.createCanvas || typeof document !== 'undefined')) {
      woodblockCache.textures = buildWoodblockTextures(woodblockCache.noise, opts);
    }
    return {
      ok: true,
      initMs: Number((nowMs() - t0).toFixed(3)),
      backend: 'Canvas 2D Woodblock Print'
    };
  }

  function woodblockRenderScene(sceneDoc, options) {
    var opts = options || {};
    if (!woodblockCache) {
      woodblockInit(opts);
    } else if (!woodblockCache.textures && (opts.createCanvas || typeof document !== 'undefined')) {
      woodblockCache.textures = buildWoodblockTextures(woodblockCache.noise, opts);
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

    // 背景は必ず完全透過で初期化
    colorCtx.clearRect(0, 0, size, size);
    inkCtx.clearRect(0, 0, size, size);

    var doc = sceneDoc || {};
    var docW = doc.width > 0 ? doc.width : LOGICAL_SIZE;
    var docH = doc.height > 0 ? doc.height : LOGICAL_SIZE;
    var scaleX = size / docW;
    var scaleY = size / docH;
    var sceneKey = String(doc.key || 'scene');
    var shapes = Array.isArray(doc.shapes) ? doc.shapes : [];
    var noiseTables = woodblockCache.noise;
    var textures = woodblockCache.textures;
    var logicalTileSize = docW * 0.58;

    colorCtx.save();
    colorCtx.scale(scaleX, scaleY);
    inkCtx.save();
    inkCtx.scale(scaleX, scaleY);

    for (var i = 0; i < shapes.length; i++) {
      var shape = shapes[i];
      if (!shape || !Array.isArray(shape.points) || shape.points.length < 2) continue;
      var seed = hashString('woodblock::' + sceneKey + '::' + (shape.id || ('shape_' + i)));

      if (shape.kind === 'polygon') {
        if (shape.points.length < 3) continue;
        var carvedPts = carveWoodblockPolygon(shape.points, seed, noiseTables);

        // 1) カラーレイヤー（色版）：版ズレ配置＋ぼかし摺り＋木目＋丸刀彫り溝＋馬連かすれ
        renderWoodblockColorPolygon(colorCtx, shape, carvedPts, seed, textures, logicalTileSize);

        // 2) カラーレイヤー（主版・墨版）：正位置に力強い彫刻刀凸線を重ね摺り（版ズレとの対比を生む）
        if (shape.inkRole !== 'glow') {
          var bounds = computeBounds(carvedPts);
          var hasStroke = Boolean(shape.stroke && shape.stroke !== 'none' && (shape.strokeWidth || 0) > 0);
          var fillHsl = rgbToHsl(parseColor(shape.fill, '#777777'));
          var isSoftHighlight = !hasStroke && shape.inkRole === 'detail' && bounds.radius < 7 && fillHsl.l > 0.78;

          if (!isSoftHighlight && (hasStroke || shape.inkRole === 'main' || bounds.radius >= 8)) {
            var isMain = shape.inkRole === 'main';
            var keyW = hasStroke
              ? clamp(shape.strokeWidth * (isMain ? 1.32 : 1.08), 1.35, 4.4)
              : clamp(bounds.radius * (isMain ? 0.072 : 0.046), isMain ? 1.65 : 1.05, isMain ? 3.5 : 2.1);

            drawWoodblockKeyline(colorCtx, carvedPts, {
              closed: true,
              width: keyW,
              colorRgb: WOODBLOCK_INK,
              opacity: clamp((shape.opacity == null ? 1 : shape.opacity) * (isMain ? 0.98 : 0.86), 0, 1),
              seed: seed ^ 0x2468,
              noiseTables: noiseTables
            });
          }
        }

        // 3) 墨レイヤー（墨摺絵）：力強い版木墨線＋彫り筋骨格
        renderWoodblockInkPolygon(inkCtx, shape, carvedPts, seed, noiseTables);
      } else if (shape.kind === 'polyline') {
        var lineOpacity = clamp(shape.opacity == null ? 1 : shape.opacity, 0, 1);
        if (lineOpacity <= 0.01) continue;
        var carvedLine = carveWoodblockPolyline(shape.points);
        var lineW = Math.max(0.65, shape.strokeWidth || 1.9);
        var lineTaper = Array.isArray(shape.taper) ? shape.taper : [0.22, 0.16];
        var isDetail = shape.inkRole === 'detail';
        var keyLineCol = shape.inkRole === 'glow'
          ? toWoodblockColor(parseColor(shape.stroke, '#f0b840'))
          : WOODBLOCK_INK;

        drawWoodblockKeyline(colorCtx, carvedLine, {
          closed: false,
          width: lineW * (isDetail ? 1.08 : 1.24),
          colorRgb: keyLineCol,
          opacity: lineOpacity * (isDetail ? 0.92 : 0.98),
          taper: lineTaper,
          seed: seed ^ 0x1357,
          noiseTables: noiseTables
        });

        if (shape.inkRole !== 'glow') {
          drawWoodblockKeyline(inkCtx, carvedLine, {
            closed: false,
            width: lineW * (isDetail ? 1.24 : 1.40),
            colorRgb: WOODBLOCK_INK,
            opacity: (isDetail ? 0.90 : 0.99) * lineOpacity,
            taper: lineTaper,
            seed: seed ^ 0x9bdf,
            noiseTables: noiseTables
          });
        }
      }
    }

    // 全体仕上げ（カラー・墨）：主版にも和紙の摺り粒立ちをごく控えめに付与（背景透過は完全維持）
    if (textures && textures.inkBarenMaskCanvas) {
      colorCtx.save();
      colorCtx.globalCompositeOperation = 'destination-out';
      colorCtx.globalAlpha = 0.24;
      drawTiled(colorCtx, textures.inkBarenMaskCanvas, 0, 0, docW, docH, logicalTileSize);
      colorCtx.restore();

      inkCtx.save();
      inkCtx.globalCompositeOperation = 'destination-out';
      inkCtx.globalAlpha = 0.34;
      drawTiled(inkCtx, textures.inkBarenMaskCanvas, 0, 0, docW, docH, logicalTileSize);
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

    return {
      renderMs: Number(renderMs.toFixed(3)),
      totalMs: Number((nowMs() - tStart).toFixed(3)),
      size: size,
      colorCanvas: colorCanvas,
      inkCanvas: inkCanvas,
      colorDataUrl: colorDataUrl,
      inkDataUrl: inkDataUrl,
      inkBBox: doc.inkBBox || null
    };
  }

  /* ==========================================================================
   * 5. 公開 API 登録（ブラウザ / Node 両対応）
   * ========================================================================== */

  var sumieEngine = {
    id: 'sumie',
    name: 'sumie',
    label: '① 淡彩・墨絵巻',
    shortLabel: '墨絵巻',
    init: sumieInit,
    renderScene: sumieRenderScene,
    _internal: {
      toGansaiColor: toGansaiColor,
      buildSumiePolygon: buildSumiePolygon,
      resampleCurve: resampleCurve
    }
  };

  var woodblockEngine = {
    id: 'woodblock',
    name: 'woodblock',
    label: '② 木版画・彫り摺り',
    shortLabel: '木版画',
    init: woodblockInit,
    renderScene: woodblockRenderScene,
    _internal: {
      toWoodblockColor: toWoodblockColor,
      carveWoodblockPolygon: carveWoodblockPolygon,
      computeRegistrationOffset: computeRegistrationOffset
    }
  };

  if (global) {
    global.App17StyleSumieEngine = sumieEngine;
    global.App17StyleWoodblockEngine = woodblockEngine;
    global.App17StyleEngines = global.App17StyleEngines || {};
    global.App17StyleEngines.sumie = sumieEngine;
    global.App17StyleEngines.woodblock = woodblockEngine;
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      sumie: sumieEngine,
      woodblock: woodblockEngine
    };
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
