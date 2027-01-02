/* ============================================================================
 * 漢字の成り立ち（app17）本番プロシージャル造形基盤（rig-core.js）
 * ----------------------------------------------------------------------------
 * - 全 8 画風メタデータ・画風状態管理（URL ?style= > localStorage > watercolor）
 * - 共通幾何プリミティブ（geom）・和紙図鑑パレット（PALETTE）・汎用リグ（rigs）
 * - 文字／部品レジストリ（単一シーン・形声赤青 2 部品シーン両対応）・スキーマ検証
 * - LRU キャッシュ付き Stage 0 レンダラ ＆ 画風選択ダイアログ用サムネイル生成器
 * - ブラウザ（window.App17Procedural）および Node（module.exports）両対応
 * ============================================================================ */
(function (root) {
  'use strict';

  /* ==========================================================================
   * 1. 全 8 画風メタデータ・定数・和紙図鑑パレット
   * ========================================================================== */
  var DEFAULT_STYLE_ID = 'watercolor';
  var STYLE_STORAGE_KEY = 'app17-art-style-v1';
  var STAGE0_CACHE_LIMIT = 160;
  var THUMB_CACHE_LIMIT = 64;

  var STYLES = [
    { id: 'watercolor', label: '水彩・毛筆' },
    { id: 'sumie', label: '淡彩・墨絵巻' },
    { id: 'woodblock', label: '木版画・彫り摺り' },
    { id: 'colored_pencil', label: '色鉛筆・クレパス' },
    { id: 'botanical_pen', label: '博物誌・細密ペン' },
    { id: 'chigirie', label: '和紙ちぎり絵' },
    { id: 'ancient_mural', label: '古代壁画・岩絵具' },
    { id: 'clay_25d', label: '2.5D クレイ' }
  ];

  var STYLE_BY_ID = Object.create(null);
  for (var si = 0; si < STYLES.length; si++) {
    STYLE_BY_ID[STYLES[si].id] = STYLES[si];
  }

  var VALID_MATERIALS = {
    wood: true,
    foliage: true,
    flame: true,
    ember: true,
    skin: true,
    cloth: true,
    hair: true,
    feather: true,
    gold: true,
    beak: true
  };

  var VALID_INK_ROLES = {
    main: true,
    detail: true,
    glow: true
  };

  var HEX6_RE = /^#[0-9a-fA-F]{6}$/;

  var PALETTE = {
    ink: '#3a332c',
    inkSoft: '#53473c',
    inkDeep: '#221e1a',
    /* 木・土・竹 */
    woodLight: '#b88252',
    woodMid: '#99663c',
    woodDark: '#684225',
    woodHi: '#dbb58a',
    earthLight: '#c4a47c',
    earthMid: '#987752',
    earthShadow: '#7b6852',
    earthDark: '#594735',
    bambooLight: '#8fbe6c',
    bambooMid: '#5f944b',
    bambooDark: '#3b6532',
    /* 葉・草・花 */
    leafDeep: '#3d6e40',
    leafDeep2: '#274b2b',
    leafMid: '#649e5f',
    leafMid2: '#3f7240',
    leafFresh: '#95ca7a',
    leafFresh2: '#5f9656',
    leafVein: '#325d35',
    petalPink: '#f095a4',
    petalPink2: '#c85c72',
    petalHi: '#fde1e7',
    petalRed: '#dc5444',
    petalRed2: '#a43026',
    /* 水・空・山・石 */
    waterLight: '#bce2f2',
    waterMid: '#5fa8cc',
    waterDeep: '#357396',
    waterFoam: '#f3fafe',
    skyLight: '#c6dff2',
    skyMid: '#7cb0d8',
    skyDeep: '#4776a3',
    stoneLight: '#c4cbd0',
    stoneMid: '#8b969e',
    stoneDark: '#59636b',
    mountainLight: '#7b9888',
    mountainMid: '#557268',
    mountainDark: '#39504a',
    /* 炎・火の粉・赤 */
    flameDeep: '#cf3c21',
    flameDeep2: '#962211',
    flameOut: '#e85d33',
    flameOut2: '#b63119',
    flameMid: '#f4a135',
    flameMid2: '#d96120',
    flameIn: '#fce083',
    flameIn2: '#efa836',
    flameCore: '#fff8e6',
    flameCore2: '#fbe299',
    flameGlow: '#f69e4d',
    ember: '#ff6e30',
    ember2: '#b22914',
    vermilion: '#c8442c',
    vermilion2: '#8f2918',
    /* 人物（休・亻・人・女・子・男 等） */
    skin: '#f5dec2',
    skin2: '#d8b48b',
    skinHi: '#fff5e6',
    skinCheek: '#e9ad94',
    hair: '#3b332d',
    hair2: '#1f1a16',
    hairHi: '#62564c',
    cloth: '#4d7da6',
    cloth2: '#2b5071',
    clothLight: '#89b4d4',
    clothLight2: '#4d7ca3',
    clothTrim: '#efe3cd',
    clothTrim2: '#cbb796',
    clothDark: '#23425d',
    clothWarm: '#d67458',
    clothWarm2: '#9c4632',
    /* 太陽・月・金・銀・玉 */
    gold: '#ebb846',
    gold2: '#b9811e',
    goldHi: '#fae39c',
    goldCore: '#fff8e0',
    silver: '#d4dce2',
    silver2: '#8d9aa4',
    jade: '#7dc2a3',
    jade2: '#428569',
    sunCoral: '#e6643f',
    sunCoral2: '#b53d1f',
    sunPeach: '#f7b28f',
    sunPeach2: '#e17a53',
    moonLight: '#fdf2c2',
    moonMid: '#e8cb73',
    moonDark: '#b89442',
    /* 動物・鳥・貝・虫 */
    birdCrown: '#3d7da4',
    birdCrown2: '#22506d',
    birdBlue: '#5fa8cf',
    birdBlue2: '#357194',
    birdWing: '#326d90',
    birdWing2: '#1d455e',
    birdBelly: '#fff6e8',
    birdBelly2: '#e4d5bd',
    birdHi: '#a7d3e9',
    pheasantHead: '#2f6b47',
    pheasantHead2: '#1a422b',
    pheasantBody: '#558c56',
    pheasantBody2: '#325f36',
    pheasantWing: '#a87143',
    pheasantWing2: '#6c4423',
    pheasantRed: '#e14f35',
    pheasantRed2: '#a02815',
    pheasantTail: '#e8b64d',
    pheasantTail2: '#9a6830',
    featherCream: '#fff7e8',
    featherCream2: '#e6cc9b',
    featherSky: '#e6f4fb',
    featherSky2: '#98c7e1',
    featherShaft: '#fffaf0',
    shellLight: '#f8ead4',
    shellMid: '#dcb994',
    shellDark: '#a67b56',
    furLight: '#d9a76a',
    furMid: '#b57b42',
    furDark: '#7a4d24',
    beak: '#edb844',
    beak2: '#b07b1c',
    paper: '#fdfaf3',
    white: '#ffffff'
  };

  /* ==========================================================================
   * 2. 決定論的乱数・基本数学・自己交差検証
   * ========================================================================== */
  function makeRng(seed) {
    var a = (seed >>> 0) || 1;
    return function () {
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

  function round2(v) {
    return Math.round(v * 100) / 100;
  }

  function dist(a, b) {
    return Math.hypot(b[0] - a[0], b[1] - a[1]);
  }

  function utf8ByteLength(str) {
    var bytes = 0;
    for (var i = 0; i < str.length; i++) {
      var code = str.charCodeAt(i);
      if (code < 0x80) {
        bytes += 1;
      } else if (code < 0x800) {
        bytes += 2;
      } else if (code >= 0xd800 && code <= 0xdbff) {
        bytes += 4;
        i += 1;
      } else {
        bytes += 3;
      }
    }
    return bytes;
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

  function orient2d(a, b, c) {
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  }

  function onSegment(a, b, p) {
    return (
      p[0] <= Math.max(a[0], b[0]) + 1e-6 &&
      p[0] >= Math.min(a[0], b[0]) - 1e-6 &&
      p[1] <= Math.max(a[1], b[1]) + 1e-6 &&
      p[1] >= Math.min(a[1], b[1]) - 1e-6
    );
  }

  function segmentsIntersect(a, b, c, d) {
    if (
      Math.max(a[0], b[0]) < Math.min(c[0], d[0]) - 1e-7 ||
      Math.max(c[0], d[0]) < Math.min(a[0], b[0]) - 1e-7 ||
      Math.max(a[1], b[1]) < Math.min(c[1], d[1]) - 1e-7 ||
      Math.max(c[1], d[1]) < Math.min(a[1], b[1]) - 1e-7
    ) {
      return false;
    }
    var o1 = orient2d(a, b, c);
    var o2 = orient2d(a, b, d);
    var o3 = orient2d(c, d, a);
    var o4 = orient2d(c, d, b);
    var eps = 1e-7;
    if (
      ((o1 > eps && o2 < -eps) || (o1 < -eps && o2 > eps)) &&
      ((o3 > eps && o4 < -eps) || (o3 < -eps && o4 > eps))
    ) {
      return true;
    }
    if (Math.abs(o1) <= eps && onSegment(a, b, c)) return true;
    if (Math.abs(o2) <= eps && onSegment(a, b, d)) return true;
    if (Math.abs(o3) <= eps && onSegment(c, d, a)) return true;
    if (Math.abs(o4) <= eps && onSegment(c, d, b)) return true;
    return false;
  }

  function hasSelfIntersection(pts) {
    var n = pts.length;
    if (n < 4) return false;
    for (var i = 0; i < n; i++) {
      var a = pts[i];
      var b = pts[(i + 1) % n];
      for (var j = i + 2; j < n; j++) {
        if (i === 0 && j === n - 1) continue;
        var c = pts[j];
        var d = pts[(j + 1) % n];
        if (segmentsIntersect(a, b, c, d)) return true;
      }
    }
    return false;
  }

  function untanglePolygon(pts) {
    var arr = pts.map(function (p) { return [p[0], p[1]]; });
    var n = arr.length;
    for (var pass = 0; pass < 12; pass++) {
      var changed = false;
      for (var i = 0; i < n; i++) {
        var iNext = (i + 1) % n;
        for (var j = i + 2; j < n; j++) {
          if (i === 0 && j === n - 1) continue;
          var jNext = (j + 1) % n;
          if (segmentsIntersect(arr[i], arr[iNext], arr[j], arr[jNext])) {
            var lo = iNext;
            var hi = j;
            while (lo < hi) {
              var tmp = arr[lo];
              arr[lo] = arr[hi];
              arr[hi] = tmp;
              lo++;
              hi--;
            }
            changed = true;
          }
        }
      }
      if (!changed) break;
    }
    return arr;
  }

  /* ==========================================================================
   * 3. Catmull-Rom スプライン・リサンプリング・正規化
   * ========================================================================== */
  function evalCentripetalCR(p0, p1, p2, p3, t) {
    function tj(ti, pa, pb) {
      var d = Math.hypot(pb[0] - pa[0], pb[1] - pa[1]);
      return ti + Math.pow(Math.max(d, 1e-4), 0.5);
    }
    var t0 = 0;
    var t1 = tj(t0, p0, p1);
    var t2 = tj(t1, p1, p2);
    var t3 = tj(t2, p2, p3);
    var u = lerp(t1, t2, t);

    function interp(a, b, ta, tb) {
      var denom = tb - ta;
      if (Math.abs(denom) < 1e-7) return a;
      var w1 = (tb - u) / denom;
      var w2 = (u - ta) / denom;
      var out = [a[0] * w1 + b[0] * w2, a[1] * w1 + b[1] * w2];
      if (a.length > 2 && b.length > 2) {
        out.push(a[2] * w1 + b[2] * w2);
      }
      return out;
    }

    var A1 = interp(p0, p1, t0, t1);
    var A2 = interp(p1, p2, t1, t2);
    var A3 = interp(p2, p3, t2, t3);
    var B1 = interp(A1, A2, t0, t2);
    var B2 = interp(A2, A3, t1, t3);
    return interp(B1, B2, t1, t2);
  }

  function sampleOpenSpline(ctrlPts, samplesPerSeg) {
    var n = ctrlPts.length;
    if (n <= 1) return ctrlPts.slice();
    var steps = Math.max(2, samplesPerSeg || 6);
    if (n === 2) {
      var out2 = [];
      for (var k = 0; k <= steps; k++) {
        var f = k / steps;
        var pt = [lerp(ctrlPts[0][0], ctrlPts[1][0], f), lerp(ctrlPts[0][1], ctrlPts[1][1], f)];
        if (ctrlPts[0].length > 2 && ctrlPts[1].length > 2) {
          pt.push(lerp(ctrlPts[0][2], ctrlPts[1][2], f));
        }
        out2.push(pt);
      }
      return out2;
    }
    var res = [];
    for (var i = 0; i < n - 1; i++) {
      var p0 = i === 0
        ? [
            ctrlPts[0][0] * 2 - ctrlPts[1][0],
            ctrlPts[0][1] * 2 - ctrlPts[1][1],
            ctrlPts[0].length > 2 ? ctrlPts[0][2] : undefined
          ]
        : ctrlPts[i - 1];
      var p1 = ctrlPts[i];
      var p2 = ctrlPts[i + 1];
      var p3 = i === n - 2
        ? [
            ctrlPts[n - 1][0] * 2 - ctrlPts[n - 2][0],
            ctrlPts[n - 1][1] * 2 - ctrlPts[n - 2][1],
            ctrlPts[n - 1].length > 2 ? ctrlPts[n - 1][2] : undefined
          ]
        : ctrlPts[i + 2];
      if (p0.length === 3 && p0[2] === undefined) p0 = [p0[0], p0[1]];
      if (p3.length === 3 && p3[2] === undefined) p3 = [p3[0], p3[1]];
      var endJ = i === n - 2 ? steps : steps - 1;
      for (var j = 0; j <= endJ; j++) {
        res.push(evalCentripetalCR(p0, p1, p2, p3, j / steps));
      }
    }
    return res;
  }

  function sampleClosedSpline(ctrlPts, samplesPerSeg) {
    var n = ctrlPts.length;
    if (n < 3) return ctrlPts.slice();
    var steps = Math.max(2, samplesPerSeg || 5);
    var res = [];
    for (var i = 0; i < n; i++) {
      var p0 = ctrlPts[(i - 1 + n) % n];
      var p1 = ctrlPts[i];
      var p2 = ctrlPts[(i + 1) % n];
      var p3 = ctrlPts[(i + 2) % n];
      for (var j = 0; j < steps; j++) {
        var p = evalCentripetalCR(p0, p1, p2, p3, j / steps);
        res.push([p[0], p[1]]);
      }
    }
    return res;
  }

  function normalizeClosedPolygon(rawPts, minPts, maxPts) {
    var lo = minPts || 16;
    var hi = maxPts || 96;
    var cleaned = [];
    for (var i = 0; i < rawPts.length; i++) {
      var p = [rawPts[i][0], rawPts[i][1]];
      if (!isFinite(p[0]) || !isFinite(p[1])) continue;
      if (cleaned.length === 0 || dist(cleaned[cleaned.length - 1], p) > 0.08) {
        cleaned.push(p);
      }
    }
    while (cleaned.length > 2 && dist(cleaned[0], cleaned[cleaned.length - 1]) <= 0.12) {
      cleaned.pop();
    }
    if (cleaned.length < 3) {
      throw new Error('ポリゴンの有効頂点が不足しています');
    }

    var targetCount = cleaned.length;
    if (targetCount > hi) {
      targetCount = hi - 4;
    } else if (targetCount < lo) {
      targetCount = Math.max(lo + 4, 24);
    }

    var pts = cleaned;
    if (targetCount !== cleaned.length) {
      var cum = [0];
      var total = 0;
      for (var k = 0; k < cleaned.length; k++) {
        total += dist(cleaned[k], cleaned[(k + 1) % cleaned.length]);
        cum.push(total);
      }
      var resampled = [];
      var seg = 0;
      for (var m = 0; m < targetCount; m++) {
        var targetLen = (total * m) / targetCount;
        while (seg < cleaned.length - 1 && cum[seg + 1] < targetLen) seg++;
        var segLen = cum[seg + 1] - cum[seg];
        var f = segLen > 1e-7 ? (targetLen - cum[seg]) / segLen : 0;
        var a = cleaned[seg];
        var b = cleaned[(seg + 1) % cleaned.length];
        resampled.push([lerp(a[0], b[0], f), lerp(a[1], b[1], f)]);
      }
      pts = resampled;
    }

    var rounded = [];
    for (var r = 0; r < pts.length; r++) {
      var rp = [round2(pts[r][0]), round2(pts[r][1])];
      if (rounded.length === 0 || dist(rounded[rounded.length - 1], rp) > 0.05) {
        rounded.push(rp);
      }
    }
    while (rounded.length > lo && dist(rounded[0], rounded[rounded.length - 1]) <= 0.08) {
      rounded.pop();
    }

    if (hasSelfIntersection(rounded)) {
      rounded = untanglePolygon(rounded);
    }

    if (rounded.length < lo || rounded.length > hi) {
      var fixedCount = clamp(rounded.length, lo, hi);
      var cum2 = [0];
      var tot2 = 0;
      for (var s = 0; s < rounded.length; s++) {
        tot2 += dist(rounded[s], rounded[(s + 1) % rounded.length]);
        cum2.push(tot2);
      }
      var out = [];
      var idx = 0;
      for (var u = 0; u < fixedCount; u++) {
        var tl = (tot2 * u) / fixedCount;
        while (idx < rounded.length - 1 && cum2[idx + 1] < tl) idx++;
        var sl = cum2[idx + 1] - cum2[idx];
        var tf = sl > 1e-7 ? (tl - cum2[idx]) / sl : 0;
        var pa = rounded[idx];
        var pb = rounded[(idx + 1) % rounded.length];
        out.push([round2(lerp(pa[0], pb[0], tf)), round2(lerp(pa[1], pb[1], tf))]);
      }
      rounded = out;
      if (hasSelfIntersection(rounded)) {
        rounded = untanglePolygon(rounded);
      }
    }

    if (signedArea(rounded) < 0) {
      rounded.reverse();
    }
    return rounded;
  }

  function normalizeOpenPolyline(rawPts, maxPts) {
    var hi = maxPts || 64;
    var cleaned = [];
    for (var i = 0; i < rawPts.length; i++) {
      var p = [rawPts[i][0], rawPts[i][1]];
      if (!isFinite(p[0]) || !isFinite(p[1])) continue;
      if (cleaned.length === 0 || dist(cleaned[cleaned.length - 1], p) > 0.05) {
        cleaned.push(p);
      }
    }
    if (cleaned.length < 2) {
      if (rawPts.length >= 2) {
        cleaned = [
          [rawPts[0][0], rawPts[0][1]],
          [rawPts[rawPts.length - 1][0], rawPts[rawPts.length - 1][1]]
        ];
      } else {
        throw new Error('ポリラインの有効頂点が不足しています');
      }
    }

    var pts = cleaned;
    if (pts.length > hi) {
      var cum = [0];
      var tot = 0;
      for (var k = 0; k < pts.length - 1; k++) {
        tot += dist(pts[k], pts[k + 1]);
        cum.push(tot);
      }
      var res = [];
      var seg = 0;
      var targetN = hi - 2;
      for (var m = 0; m < targetN; m++) {
        var tl = (tot * m) / (targetN - 1);
        while (seg < pts.length - 2 && cum[seg + 1] < tl) seg++;
        var sl = cum[seg + 1] - cum[seg];
        var f = sl > 1e-7 ? (tl - cum[seg]) / sl : 0;
        res.push([lerp(pts[seg][0], pts[seg + 1][0], f), lerp(pts[seg][1], pts[seg + 1][1], f)]);
      }
      pts = res;
    }

    var rounded = [];
    for (var r = 0; r < pts.length; r++) {
      var rp = [round2(pts[r][0]), round2(pts[r][1])];
      if (rounded.length === 0 || dist(rounded[rounded.length - 1], rp) > 0.04) {
        rounded.push(rp);
      }
    }
    if (rounded.length < 2) {
      rounded = [
        [round2(pts[0][0]), round2(pts[0][1])],
        [round2(pts[pts.length - 1][0]), round2(pts[pts.length - 1][1])]
      ];
    }
    return rounded;
  }

  /* ==========================================================================
   * 4. 高水準幾何プリミティブ（骨格リボン・ブロブ・正円・楕円・角丸矩形・円弧帯・葉・涙滴・星）
   * ========================================================================== */
  function ribbonFromSpine(spineCtrl, opts) {
    opts = opts || {};
    var samplesPerSeg = opts.samplesPerSeg || 5;
    var capStart = opts.capStart || 'round';
    var capEnd = opts.capEnd || 'round';
    var capSteps = opts.capSteps || 5;
    var noiseAmp = opts.noiseAmp || 0;
    var rng = opts.seed ? makeRng(opts.seed) : null;

    var sampled = sampleOpenSpline(spineCtrl, samplesPerSeg);
    var n = sampled.length;
    var tangents = [];
    var normals = [];
    for (var i = 0; i < n; i++) {
      var prev = sampled[Math.max(0, i - 1)];
      var next = sampled[Math.min(n - 1, i + 1)];
      var tx = next[0] - prev[0];
      var ty = next[1] - prev[1];
      var len = Math.hypot(tx, ty) || 1;
      tx /= len;
      ty /= len;
      tangents.push([tx, ty]);
      normals.push([-ty, tx]);
    }

    var left = [];
    var right = [];
    for (var j = 0; j < n; j++) {
      var p = sampled[j];
      var rBase = Math.max(0.75, p[2]);
      var wave = noiseAmp > 0 && rng ? 1 + (rng() - 0.5) * 2 * noiseAmp : 1;
      var r = rBase * wave;

      var rL = r;
      var rR = r;
      if (j > 0 && j < n - 1) {
        var tPrev = tangents[j - 1];
        var tNext = tangents[j + 1];
        var cross = tPrev[0] * tNext[1] - tPrev[1] * tNext[0];
        var ds = dist(sampled[j - 1], sampled[j + 1]) * 0.5;
        if (Math.abs(cross) > 1e-4 && ds > 1e-4) {
          var curvR = ds / Math.abs(cross);
          if (cross > 0) {
            rL = Math.min(rL, curvR * 0.72);
          } else {
            rR = Math.min(rR, curvR * 0.72);
          }
        }
      }

      var nx = normals[j][0];
      var ny = normals[j][1];
      left.push([p[0] + nx * rL, p[1] + ny * rL]);
      right.push([p[0] - nx * rR, p[1] - ny * rR]);
    }

    var poly = [];
    for (var a = 0; a < left.length; a++) poly.push(left[a]);

    var pEnd = sampled[n - 1];
    var rEnd = Math.max(0.75, pEnd[2]);
    var tEnd = tangents[n - 1];
    var nEnd = normals[n - 1];
    if (capEnd === 'round') {
      for (var ce = 1; ce < capSteps; ce++) {
        var angE = (Math.PI * ce) / capSteps;
        var sE = Math.sin(angE);
        var cE = Math.cos(angE);
        poly.push([
          pEnd[0] + (nEnd[0] * cE + tEnd[0] * sE) * rEnd,
          pEnd[1] + (nEnd[1] * cE + tEnd[1] * sE) * rEnd
        ]);
      }
    } else if (capEnd === 'pointed') {
      var tipLenE = opts.tipEndLen !== undefined ? opts.tipEndLen : rEnd * 1.85;
      poly.push([pEnd[0] + tEnd[0] * tipLenE, pEnd[1] + tEnd[1] * tipLenE]);
    }

    for (var b = right.length - 1; b >= 0; b--) poly.push(right[b]);

    var pStart = sampled[0];
    var rStart = Math.max(0.75, pStart[2]);
    var tStart = tangents[0];
    var nStart = normals[0];
    if (capStart === 'round') {
      for (var cs = 1; cs < capSteps; cs++) {
        var angS = (Math.PI * cs) / capSteps;
        var sS = Math.sin(angS);
        var cS = Math.cos(angS);
        poly.push([
          pStart[0] + (-nStart[0] * cS - tStart[0] * sS) * rStart,
          pStart[1] + (-nStart[1] * cS - tStart[1] * sS) * rStart
        ]);
      }
    } else if (capStart === 'pointed') {
      var tipLenS = opts.tipStartLen !== undefined ? opts.tipStartLen : rStart * 1.85;
      poly.push([pStart[0] - tStart[0] * tipLenS, pStart[1] - tStart[1] * tipLenS]);
    }

    return {
      points: normalizeClosedPolygon(poly, 16, 96),
      spine: spineCtrl.map(function (sp) { return [round2(sp[0]), round2(sp[1]), round2(sp[2])]; })
    };
  }

  function organicBlob(opts) {
    var cx = opts.cx;
    var cy = opts.cy;
    var rx = opts.rx;
    var ry = opts.ry !== undefined ? opts.ry : rx;
    var rot = (opts.rotDeg || 0) * Math.PI / 180;
    var count = clamp(opts.points || 34, 16, 84);
    var harmonics = opts.harmonics || [
      { freq: 3, amp: 0.06, phase: 0.4 },
      { freq: 5, amp: 0.035, phase: 1.7 }
    ];
    var flatBottom = opts.flatBottom || 0;
    var taperTop = opts.taperTop || 0;
    var rng = opts.seed !== undefined ? makeRng(opts.seed) : null;
    var phaseJitter = rng ? rng() * Math.PI * 2 : 0;

    var cosR = Math.cos(rot);
    var sinR = Math.sin(rot);
    var pts = [];
    for (var i = 0; i < count; i++) {
      var th = (Math.PI * 2 * i) / count;
      var mod = 1;
      for (var h = 0; h < harmonics.length; h++) {
        var hm = harmonics[h];
        mod += hm.amp * Math.cos(hm.freq * th + (hm.phase || 0) + phaseJitter);
      }
      var ux = Math.cos(th);
      var uy = Math.sin(th);
      if (flatBottom > 0 && uy > 0) {
        mod *= 1 - flatBottom * uy * uy;
      }
      if (taperTop !== 0 && uy < 0) {
        ux *= 1 - taperTop * (-uy);
      }
      mod = Math.max(0.35, mod);
      var lx = ux * rx * mod;
      var ly = uy * ry * mod;
      pts.push([cx + lx * cosR - ly * sinR, cy + lx * sinR + ly * cosR]);
    }
    return normalizeClosedPolygon(pts, 16, 96);
  }

  /* 楕円ポリゴン（rot はラジアン） */
  function ellipsePolygon(cx, cy, rx, ry, rot, n) {
    var rX = Math.max(0.5, Number(rx) || 1);
    var rY = ry !== undefined ? Math.max(0.5, Number(ry) || 1) : rX;
    var count = clamp(Math.round(n || 32), 16, 64);
    var angle = Number.isFinite(rot) ? rot : 0;
    var cR = Math.cos(angle);
    var sR = Math.sin(angle);
    var pts = [];
    for (var i = 0; i < count; i++) {
      var th = (Math.PI * 2 * i) / count;
      var lx = Math.cos(th) * rX;
      var ly = Math.sin(th) * rY;
      pts.push([cx + lx * cR - ly * sR, cy + lx * sR + ly * cR]);
    }
    return normalizeClosedPolygon(pts, 16, 96);
  }

  /* 正円ポリゴン */
  function circlePolygon(cx, cy, r, n) {
    return ellipsePolygon(cx, cy, r, r, 0, n || 32);
  }

  /* 角丸長方形ポリゴン */
  function roundedRectPolygon(x, y, w, h, r, n) {
    var width = Math.max(1, Number(w) || 1);
    var height = Math.max(1, Number(h) || 1);
    var rad = clamp(Number(r) || 0, 0, Math.min(width, height) * 0.49);
    var totalPts = clamp(Math.round(n || 32), 16, 80);
    var pts = [];

    if (rad < 0.25) {
      /* 角丸なし長方形を 4 辺に沿って均等分割 */
      var perEdge = Math.max(4, Math.ceil(totalPts / 4));
      var corners = [
        [x, y],
        [x + width, y],
        [x + width, y + height],
        [x, y + height]
      ];
      for (var e = 0; e < 4; e++) {
        var a = corners[e];
        var b = corners[(e + 1) % 4];
        for (var s = 0; s < perEdge; s++) {
          var f = s / perEdge;
          pts.push([lerp(a[0], b[0], f), lerp(a[1], b[1], f)]);
        }
      }
      return normalizeClosedPolygon(pts, 16, 96);
    }

    var cornerSteps = clamp(Math.round(totalPts / 6), 4, 10);
    var arcs = [
      { cx: x + width - rad, cy: y + rad, a0: -Math.PI * 0.5, a1: 0 },
      { cx: x + width - rad, cy: y + height - rad, a0: 0, a1: Math.PI * 0.5 },
      { cx: x + rad, cy: y + height - rad, a0: Math.PI * 0.5, a1: Math.PI },
      { cx: x + rad, cy: y + rad, a0: Math.PI, a1: Math.PI * 1.5 }
    ];
    for (var ai = 0; ai < 4; ai++) {
      var arc = arcs[ai];
      for (var k = 0; k <= cornerSteps; k++) {
        var ang = lerp(arc.a0, arc.a1, k / cornerSteps);
        pts.push([arc.cx + Math.cos(ang) * rad, arc.cy + Math.sin(ang) * rad]);
      }
    }
    return normalizeClosedPolygon(pts, 16, 96);
  }

  /* 円弧帯（扇形リング・アーチ・三日月帯用、a0/a1 はラジアン） */
  function arcBandPolygon(cx, cy, rOuter, rInner, a0, a1, n) {
    var ro = Math.max(1, Number(rOuter) || 10);
    var ri = clamp(Number(rInner) || 0, 0.2, ro - 0.5);
    var startA = Number.isFinite(a0) ? a0 : 0;
    var endA = Number.isFinite(a1) ? a1 : Math.PI;
    if (Math.abs(endA - startA) < 0.05) endA = startA + 0.05;
    if (Math.abs(endA - startA) >= Math.PI * 1.98) {
      endA = startA + (endA >= startA ? Math.PI * 1.96 : -Math.PI * 1.96);
    }
    var segs = clamp(Math.round(n || 16), 8, 40);
    var pts = [];
    for (var i = 0; i <= segs; i++) {
      var ang = lerp(startA, endA, i / segs);
      pts.push([cx + Math.cos(ang) * ro, cy + Math.sin(ang) * ro]);
    }
    for (var j = segs; j >= 0; j--) {
      var ang2 = lerp(startA, endA, j / segs);
      pts.push([cx + Math.cos(ang2) * ri, cy + Math.sin(ang2) * ri]);
    }
    return normalizeClosedPolygon(pts, 16, 96);
  }

  function leafPolygon(opts) {
    var x = opts.x;
    var y = opts.y;
    var len = opts.len || 14;
    var width = opts.width || 7.2;
    var angle = (opts.angleDeg || 0) * Math.PI / 180;
    var bend = clamp(opts.bend || 0, -width * 0.42, width * 0.42);
    var steps = opts.steps || 10;
    var cosA = Math.cos(angle);
    var sinA = Math.sin(angle);

    var left = [];
    var right = [];
    for (var i = 0; i <= steps; i++) {
      var t = i / steps;
      var along = t * len;
      var offset = Math.sin(Math.PI * t) * bend;
      var halfW = Math.sin(Math.pow(t, 0.78) * Math.PI) * (width * 0.5);
      if (i === 0 || i === steps) halfW = 0;
      left.push([x + along * cosA - (offset - halfW) * sinA, y + along * sinA + (offset - halfW) * cosA]);
      if (i > 0 && i < steps) {
        right.push([x + along * cosA - (offset + halfW) * sinA, y + along * sinA + (offset + halfW) * cosA]);
      }
    }
    right.reverse();
    return normalizeClosedPolygon(left.concat(right), 16, 56);
  }

  function teardropPolygon(opts) {
    var cx = opts.cx;
    var cy = opts.cy;
    var rx = opts.rx || 4;
    var ry = opts.ry || 7;
    var rot = (opts.rotDeg || 0) * Math.PI / 180;
    var count = opts.points || 20;
    var cosR = Math.cos(rot);
    var sinR = Math.sin(rot);
    var pts = [];
    for (var i = 0; i < count; i++) {
      var th = (Math.PI * 2 * i) / count;
      var s = Math.sin(th);
      var c = Math.cos(th);
      var pinch = 0.52 + 0.48 * s;
      var lx = c * rx * Math.max(0.18, pinch);
      var ly = s * ry;
      pts.push([cx + lx * cosR - ly * sinR, cy + lx * sinR + ly * cosR]);
    }
    return normalizeClosedPolygon(pts, 16, 48);
  }

  function sparkleStarPolygon(cx, cy, rOuter, rInner) {
    var pts = [];
    var count = 24;
    for (var i = 0; i < count; i++) {
      var th = (Math.PI * 2 * i) / count;
      var wave = Math.pow(Math.abs(Math.cos(2 * th)), 2.1);
      var r = lerp(rInner, rOuter, wave);
      pts.push([cx + Math.cos(th) * r, cy + Math.sin(th) * r]);
    }
    return normalizeClosedPolygon(pts, 16, 40);
  }

  function createBuilder(idPrefix) {
    var shapes = [];
    var idCount = Object.create(null);
    var pfx = idPrefix || '';

    function nextId(base) {
      var k = pfx + (base || 's');
      idCount[k] = (idCount[k] || 0) + 1;
      return k + '_' + idCount[k];
    }

    function addPolygon(spec) {
      var pts = normalizeClosedPolygon(spec.points, 16, 96);
      shapes.push({
        id: spec.id ? pfx + spec.id : nextId('poly'),
        kind: 'polygon',
        z: round2(clamp(spec.z !== undefined ? spec.z : 0.5, 0, 1)),
        points: pts,
        spine: spec.spine || null,
        fill: spec.fill,
        fill2: spec.fill2 || spec.fill,
        opacity: round2(clamp(spec.opacity !== undefined ? spec.opacity : 1, 0, 1)),
        stroke: spec.stroke === undefined ? PALETTE.ink : spec.stroke,
        strokeWidth: round2(clamp(spec.strokeWidth !== undefined ? spec.strokeWidth : 2.3, 0, 4.0)),
        material: spec.material,
        inflate: round2(clamp(spec.inflate !== undefined ? spec.inflate : 0.52, 0.08, 1.15)),
        maxRadius: round2(clamp(spec.maxRadius !== undefined ? spec.maxRadius : 14, 4, 32)),
        textureAngle: round2(spec.textureAngle !== undefined ? spec.textureAngle : 0),
        inkRole: spec.inkRole || 'main'
      });
    }

    function addPolyline(spec) {
      var pts = normalizeOpenPolyline(spec.points, 64);
      var taper = spec.taper || [1.0, 0.4];
      shapes.push({
        id: spec.id ? pfx + spec.id : nextId('line'),
        kind: 'polyline',
        z: round2(clamp(spec.z !== undefined ? spec.z : 0.5, 0, 1)),
        points: pts,
        taper: [round2(taper[0]), round2(taper[1])],
        stroke: spec.stroke || PALETTE.ink,
        strokeWidth: round2(clamp(spec.strokeWidth !== undefined ? spec.strokeWidth : 1.5, 0.6, 3.5)),
        opacity: round2(clamp(spec.opacity !== undefined ? spec.opacity : 0.88, 0, 1)),
        material: spec.material,
        carve: round2(clamp(spec.carve !== undefined ? spec.carve : -0.35, -1, 1)),
        inkRole: spec.inkRole || 'detail'
      });
    }

    function addShapes(list) {
      for (var i = 0; i < list.length; i++) shapes.push(list[i]);
    }

    return {
      shapes: shapes,
      addPolygon: addPolygon,
      addPolyline: addPolyline,
      addShapes: addShapes
    };
  }

  /* ==========================================================================
   * 5. SceneDoc 変換・統合・BBox 計測・バリデーション
   * ========================================================================== */
  function computeSceneInkBBox(shapesOrDoc) {
    var shapes = Array.isArray(shapesOrDoc)
      ? shapesOrDoc
      : (shapesOrDoc && Array.isArray(shapesOrDoc.shapes) ? shapesOrDoc.shapes : []);
    var minX = Infinity;
    var minY = Infinity;
    var maxX = -Infinity;
    var maxY = -Infinity;
    for (var i = 0; i < shapes.length; i++) {
      var s = shapes[i];
      if (!s || s.inkRole === 'glow' || !Array.isArray(s.points)) continue;
      for (var j = 0; j < s.points.length; j++) {
        var p = s.points[j];
        if (p[0] < minX) minX = p[0];
        if (p[1] < minY) minY = p[1];
        if (p[0] > maxX) maxX = p[0];
        if (p[1] > maxY) maxY = p[1];
      }
    }
    if (!isFinite(minX)) return { x: 0, y: 0, w: 0, h: 0 };
    return {
      x: round2(minX),
      y: round2(minY),
      w: round2(maxX - minX),
      h: round2(maxY - minY)
    };
  }

  function sortShapesByZ(shapes) {
    return shapes
      .map(function (s, idx) { return { s: s, idx: idx }; })
      .sort(function (a, b) {
        if (a.s.z !== b.s.z) return a.s.z - b.s.z;
        return a.idx - b.idx;
      })
      .map(function (item) { return item.s; });
  }

  function transformShape(s, box, options) {
    options = options || {};
    var srcW = options.srcWidth || 200;
    var srcH = options.srcHeight || 200;
    var sx = box.w / srcW;
    var sy = box.h / srcH;
    var scaleAvg = Math.sqrt(Math.abs(sx * sy));
    var idPrefix = options.idPrefix || '';
    var zMin = options.zRange ? options.zRange[0] : null;
    var zMax = options.zRange ? options.zRange[1] : null;
    var flipX = Boolean(options.flipX);

    function mapPt(p) {
      var nx = flipX ? (srcW - p[0]) / srcW : p[0] / srcW;
      var ny = p[1] / srcH;
      return [box.x + nx * box.w, box.y + ny * box.h];
    }

    var nextZ = zMin !== null && zMax !== null
      ? round2(lerp(zMin, zMax, clamp(s.z, 0, 1)))
      : s.z;
    nextZ = clamp(nextZ, 0, 1);

    if (s.kind === 'polygon') {
      var angX = Math.cos(s.textureAngle || 0) * (flipX ? -sx : sx);
      var angY = Math.sin(s.textureAngle || 0) * sy;
      return {
        id: idPrefix + s.id,
        kind: 'polygon',
        z: nextZ,
        points: normalizeClosedPolygon(s.points.map(mapPt), 16, 96),
        spine: s.spine
          ? s.spine.map(function (sp) {
              var np = mapPt(sp);
              return [round2(np[0]), round2(np[1]), round2(sp[2] * scaleAvg)];
            })
          : null,
        fill: s.fill,
        fill2: s.fill2,
        opacity: s.opacity,
        stroke: s.stroke,
        strokeWidth: round2(clamp(s.strokeWidth * scaleAvg, 0, 4.0)),
        material: s.material,
        inflate: s.inflate,
        maxRadius: round2(clamp(s.maxRadius * scaleAvg, 4, 32)),
        textureAngle: round2(Math.atan2(angY, angX)),
        inkRole: s.inkRole
      };
    }

    return {
      id: idPrefix + s.id,
      kind: 'polyline',
      z: nextZ,
      points: normalizeOpenPolyline(s.points.map(mapPt), 64),
      taper: [s.taper[0], s.taper[1]],
      stroke: s.stroke,
      strokeWidth: round2(clamp(s.strokeWidth * scaleAvg, 0.6, 3.5)),
      opacity: s.opacity,
      material: s.material,
      carve: s.carve,
      inkRole: s.inkRole
    };
  }

  function transformScene(sceneDoc, box, options) {
    options = options || {};
    var opts = {
      srcWidth: sceneDoc.width || 200,
      srcHeight: sceneDoc.height || 200,
      idPrefix: options.idPrefix || '',
      zRange: options.zRange || null,
      flipX: Boolean(options.flipX)
    };
    var mapped = (sceneDoc.shapes || []).map(function (s) {
      return transformShape(s, box, opts);
    });
    var sorted = sortShapesByZ(mapped);
    return {
      key: options.key || sceneDoc.key || '',
      width: 200,
      height: 200,
      inkBBox: computeSceneInkBBox(sorted),
      dslSource: sceneDoc.dslSource || '',
      dslBytes: sceneDoc.dslBytes || 0,
      shapes: sorted
    };
  }

  function mergeScenes(scenes, options) {
    options = options || {};
    var list = Array.isArray(scenes) ? scenes : [];
    var allShapes = [];
    var usedIds = Object.create(null);

    for (var i = 0; i < list.length; i++) {
      var sc = list[i];
      if (!sc || !Array.isArray(sc.shapes)) continue;
      for (var j = 0; j < sc.shapes.length; j++) {
        var s = sc.shapes[j];
        var nextId = s.id;
        if (usedIds[nextId]) {
          var suffix = 2;
          while (usedIds[nextId + '_' + suffix]) suffix++;
          nextId = nextId + '_' + suffix;
        }
        usedIds[nextId] = true;
        if (nextId !== s.id) {
          allShapes.push(Object.assign({}, s, { id: nextId }));
        } else {
          allShapes.push(s);
        }
      }
    }

    var sorted = sortShapesByZ(allShapes);
    var src = typeof options.dslSource === 'string' ? options.dslSource : '';
    return {
      key: options.key || '',
      width: 200,
      height: 200,
      inkBBox: computeSceneInkBBox(sorted),
      dslSource: src,
      dslBytes: utf8ByteLength(src),
      shapes: sorted
    };
  }

  function assertCond(cond, msg) {
    if (!cond) {
      throw new Error('[App17Procedural 検証エラー] ' + msg);
    }
  }

  function validateScene(doc, label) {
    var name = label || (doc && doc.key) || 'scene';
    assertCond(doc && doc.width === 200 && doc.height === 200, name + ': width/height が 200 ではない');
    assertCond(Array.isArray(doc.shapes) && doc.shapes.length > 0, name + ': shapes が空');

    var prevZ = -1;
    var ids = Object.create(null);
    var polyCount = 0;
    var lineCount = 0;
    var maxPolyPts = 0;
    var maxLinePts = 0;

    for (var i = 0; i < doc.shapes.length; i++) {
      var s = doc.shapes[i];
      var tag = name + '#' + i + '(' + s.id + ')';
      assertCond(typeof s.id === 'string' && s.id.length > 0, tag + ': id 無効');
      assertCond(!ids[s.id], tag + ': id 重複');
      ids[s.id] = true;

      assertCond(typeof s.z === 'number' && isFinite(s.z) && s.z >= 0 && s.z <= 1, tag + ': z 範囲外 ' + s.z);
      assertCond(s.z >= prevZ - 1e-9, tag + ': z が昇順ではない (' + s.z + ' < ' + prevZ + ')');
      prevZ = s.z;

      assertCond(VALID_MATERIALS[s.material], tag + ': 未定義 material ' + s.material);
      assertCond(VALID_INK_ROLES[s.inkRole], tag + ': 未定義 inkRole ' + s.inkRole);
      assertCond(typeof s.opacity === 'number' && isFinite(s.opacity) && s.opacity >= 0 && s.opacity <= 1, tag + ': opacity 範囲外');
      assertCond(Array.isArray(s.points), tag + ': points が配列ではない');

      for (var p = 0; p < s.points.length; p++) {
        var pt = s.points[p];
        assertCond(
          Array.isArray(pt) && pt.length === 2 && isFinite(pt[0]) && isFinite(pt[1]),
          tag + ': points[' + p + '] が有限座標ではない'
        );
      }

      if (s.kind === 'polygon') {
        polyCount++;
        assertCond(s.points.length >= 16 && s.points.length <= 96, tag + ': polygon 点数違反 ' + s.points.length);
        if (s.points.length > maxPolyPts) maxPolyPts = s.points.length;
        assertCond(dist(s.points[0], s.points[s.points.length - 1]) > 1e-4, tag + ': 始点と終点が重複');
        assertCond(!hasSelfIntersection(s.points), tag + ': ポリゴンに自己交差あり');
        if (s.spine !== null) {
          assertCond(Array.isArray(s.spine), tag + ': spine が配列または null ではない');
          for (var sp = 0; sp < s.spine.length; sp++) {
            var sv = s.spine[sp];
            assertCond(
              Array.isArray(sv) && sv.length === 3 && isFinite(sv[0]) && isFinite(sv[1]) && isFinite(sv[2]),
              tag + ': spine[' + sp + '] 無効'
            );
          }
        }
        assertCond(HEX6_RE.test(s.fill), tag + ': fill が #rrggbb ではない ' + s.fill);
        assertCond(HEX6_RE.test(s.fill2), tag + ': fill2 が #rrggbb ではない ' + s.fill2);
        assertCond(s.stroke === null || HEX6_RE.test(s.stroke), tag + ': stroke が #rrggbb または null ではない ' + s.stroke);
        assertCond(typeof s.strokeWidth === 'number' && isFinite(s.strokeWidth) && s.strokeWidth >= 0 && s.strokeWidth <= 4.0, tag + ': strokeWidth 範囲外 ' + s.strokeWidth);
        assertCond(typeof s.inflate === 'number' && isFinite(s.inflate) && s.inflate >= 0.08 && s.inflate <= 1.15, tag + ': inflate 範囲外 ' + s.inflate);
        assertCond(typeof s.maxRadius === 'number' && isFinite(s.maxRadius) && s.maxRadius >= 4 && s.maxRadius <= 32, tag + ': maxRadius 範囲外 ' + s.maxRadius);
        assertCond(typeof s.textureAngle === 'number' && isFinite(s.textureAngle), tag + ': textureAngle が有限数ではない');
      } else if (s.kind === 'polyline') {
        lineCount++;
        assertCond(s.points.length >= 2 && s.points.length <= 64, tag + ': polyline 点数違反 ' + s.points.length);
        if (s.points.length > maxLinePts) maxLinePts = s.points.length;
        assertCond(
          Array.isArray(s.taper) && s.taper.length === 2 && isFinite(s.taper[0]) && isFinite(s.taper[1]) && s.taper[0] > 0 && s.taper[1] > 0,
          tag + ': taper 無効'
        );
        assertCond(HEX6_RE.test(s.stroke), tag + ': polyline stroke が #rrggbb ではない ' + s.stroke);
        assertCond(typeof s.strokeWidth === 'number' && isFinite(s.strokeWidth) && s.strokeWidth >= 0.6 && s.strokeWidth <= 3.5, tag + ': polyline strokeWidth 範囲外 ' + s.strokeWidth);
        assertCond(typeof s.carve === 'number' && isFinite(s.carve) && s.carve >= -1 && s.carve <= 1, tag + ': carve 範囲外 ' + s.carve);
      } else {
        assertCond(false, tag + ': 未知の shape.kind ' + s.kind);
      }
    }

    var bb = doc.inkBBox;
    var recomputed = computeSceneInkBBox(doc.shapes);
    assertCond(
      bb && isFinite(bb.x) && isFinite(bb.y) && isFinite(bb.w) && isFinite(bb.h) && bb.w > 4 && bb.h > 4,
      name + ': inkBBox が不正'
    );
    assertCond(
      Math.abs(bb.x - recomputed.x) < 0.05 &&
      Math.abs(bb.y - recomputed.y) < 0.05 &&
      Math.abs(bb.w - recomputed.w) < 0.05 &&
      Math.abs(bb.h - recomputed.h) < 0.05,
      name + ': inkBBox が再計算値と不一致'
    );

    return {
      polyCount: polyCount,
      lineCount: lineCount,
      maxPolyPts: maxPolyPts,
      maxLinePts: maxLinePts,
      inkBBox: bb
    };
  }

  /* ==========================================================================
   * 6. 汎用モチーフ・骨格リグ群（rigs）
   * ========================================================================== */

  /* 6.1 樹冠・葉房リグ（foliageCrown）: 木・林・森・花・草・校・村等で再利用 */
  function foliageCrown(b, opts) {
    opts = opts || {};
    var seed = opts.seed || 731;
    var s = opts.scale !== undefined ? opts.scale : 1.0;
    var z0 = opts.zBase !== undefined ? opts.zBase : 0.12;
    var zSpan = opts.zSpan !== undefined ? opts.zSpan : 0.78;
    var role = opts.inkRole || 'detail';
    function zAt(f) { return round2(clamp(z0 + zSpan * f, 0, 1)); }

    var clusters = opts.clusters || [
      { cx: 100, cy: 62, rx: 28 * s, ry: 20 * s, rot: -6, tone: 'deep' },
      { cx: 80, cy: 70, rx: 20 * s, ry: 15 * s, rot: -16, tone: 'mid' },
      { cx: 120, cy: 70, rx: 20 * s, ry: 15 * s, rot: 14, tone: 'mid' }
    ];
    for (var fc = 0; fc < clusters.length; fc++) {
      var cl = clusters[fc];
      var isDeep = cl.tone === 'deep';
      b.addPolygon({
        id: (opts.idPrefix || '') + 'crown_cluster_' + fc,
        z: zAt(0.05 + (fc / Math.max(1, clusters.length)) * 0.35),
        points: organicBlob({
          cx: cl.cx,
          cy: cl.cy,
          rx: cl.rx,
          ry: cl.ry,
          rotDeg: cl.rot || 0,
          points: 26,
          seed: seed + 20 + fc * 7,
          harmonics: [
            { freq: 4, amp: 0.09, phase: 0.3 + fc },
            { freq: 7, amp: 0.045, phase: 1.4 }
          ]
        }),
        fill: isDeep ? PALETTE.leafDeep : PALETTE.leafMid,
        fill2: isDeep ? PALETTE.leafDeep2 : PALETTE.leafMid2,
        opacity: 0.92,
        stroke: PALETTE.inkSoft,
        strokeWidth: 1.25 * s,
        material: 'foliage',
        inflate: 0.44,
        maxRadius: 9,
        textureAngle: (cl.rot || 0) * Math.PI / 180,
        inkRole: role
      });
    }

    var leaves = opts.leaves || [];
    for (var li = 0; li < leaves.length; li++) {
      var lf = leaves[li];
      var isFresh = lf.tone === 'fresh';
      b.addPolygon({
        id: (opts.idPrefix || '') + 'crown_leaf_' + li,
        z: zAt(0.45 + (li / Math.max(1, leaves.length)) * 0.38),
        points: leafPolygon(lf),
        fill: isFresh ? PALETTE.leafFresh : PALETTE.leafMid,
        fill2: isFresh ? PALETTE.leafFresh2 : PALETTE.leafMid2,
        opacity: 0.96,
        stroke: PALETTE.inkSoft,
        strokeWidth: 1.15 * s,
        material: 'foliage',
        inflate: 0.34,
        maxRadius: 6,
        textureAngle: (lf.angleDeg || 0) * Math.PI / 180,
        inkRole: role
      });

      if (opts.veins !== false && li % 2 === 0) {
        var rad = (lf.angleDeg || 0) * Math.PI / 180;
        b.addPolyline({
          id: (opts.idPrefix || '') + 'crown_vein_' + li,
          z: zAt(0.85 + (li / Math.max(1, leaves.length)) * 0.14),
          points: [
            [lf.x + Math.cos(rad) * 1.4, lf.y + Math.sin(rad) * 1.4],
            [lf.x + Math.cos(rad) * lf.len * 0.78, lf.y + Math.sin(rad) * lf.len * 0.78]
          ],
          taper: [0.85, 0.25],
          stroke: PALETTE.leafVein,
          strokeWidth: 0.72,
          opacity: 0.62,
          material: 'foliage',
          carve: -0.30,
          inkRole: 'detail'
        });
      }
    }
  }

  /* 6.2 樹木リグ（treeRig） */
  function treeRig(b, opts) {
    opts = opts || {};
    var seed = opts.seed || 701;
    var z0 = opts.zBase !== undefined ? opts.zBase : 0.04;
    var zSpan = opts.zSpan !== undefined ? opts.zSpan : 0.90;
    function zAt(f) { return round2(clamp(z0 + zSpan * f, 0, 1)); }

    var isCompact = Boolean(opts.compact);
    var s = isCompact ? 0.76 : 1.0;

    var trunkSpine = opts.trunkSpine || [
      [94.6, 26.2, 1.15],
      [94.3, 39.5, 2.35],
      [93.9, 58.0, 4.15],
      [93.4, 78.0, 5.55],
      [93.1, 106.0, 6.20],
      [92.4, 138.0, 6.65],
      [91.3, 159.0, 4.95],
      [90.6, 174.4, 1.85]
    ];
    var leftBranchSpine = opts.leftBranchSpine || [
      [92.2, 74.0, 4.4],
      [84.6, 60.4, 3.6],
      [76.4, 48.2, 2.7],
      [69.4, 38.2, 1.4]
    ];
    var rightBranchSpine = opts.rightBranchSpine || [
      [94.8, 84.5, 4.6],
      [104.8, 72.2, 3.9],
      [116.5, 57.6, 3.1],
      [126.8, 45.8, 2.3],
      [135.0, 36.6, 1.4]
    ];
    var leftRootSpine = opts.leftRootSpine || [
      [91.4, 141.0, 5.0],
      [83.6, 152.2, 4.1],
      [73.8, 161.4, 2.9],
      [65.0, 168.0, 1.4]
    ];
    var rightRootSpine = opts.rightRootSpine || [
      [93.4, 142.0, 4.6],
      [101.2, 150.2, 3.7],
      [108.6, 156.6, 2.6],
      [114.6, 161.6, 1.4]
    ];
    var twigs = opts.twigs || [
      [[82.0, 56.0, 2.0], [72.5, 53.2, 1.35], [64.0, 54.6, 0.85]],
      [[76.8, 48.5, 1.7], [77.5, 38.5, 1.2], [79.5, 30.8, 0.8]],
      [[94.0, 50.5, 2.0], [87.2, 41.0, 1.35], [82.8, 33.2, 0.85]],
      [[94.2, 44.0, 1.9], [102.5, 37.0, 1.3], [108.8, 32.0, 0.8]],
      [[112.5, 62.5, 2.1], [110.2, 50.0, 1.45], [107.8, 39.8, 0.85]],
      [[121.5, 52.0, 1.9], [129.0, 54.5, 1.3], [135.8, 57.6, 0.85]],
      [[126.5, 46.2, 1.6], [124.2, 36.2, 1.15], [122.0, 28.8, 0.8]]
    ];

    /* 1) 大地の土陰影（glow） */
    var rootCenter = trunkSpine[trunkSpine.length - 1];
    var groundRx = opts.groundRx || (isCompact ? 34 : 42);
    b.addPolygon({
      id: 'earth_halo',
      z: zAt(0.02),
      points: organicBlob({
        cx: rootCenter[0] + (isCompact ? 0 : -2),
        cy: rootCenter[1] - 3,
        rx: groundRx,
        ry: 10.5 * s,
        points: 28,
        seed: seed + 1,
        harmonics: [
          { freq: 2, amp: 0.06, phase: 0.4 },
          { freq: 4, amp: 0.04, phase: 1.5 }
        ]
      }),
      fill: PALETTE.earthShadow,
      fill2: PALETTE.woodDark,
      opacity: 0.24,
      stroke: null,
      strokeWidth: 0,
      material: 'wood',
      inflate: 0.14,
      maxRadius: 12,
      textureAngle: 0,
      inkRole: 'glow'
    });
    b.addPolygon({
      id: 'earth_moss',
      z: zAt(0.05),
      points: organicBlob({
        cx: rootCenter[0] + 3,
        cy: rootCenter[1] - 5,
        rx: groundRx * 0.72,
        ry: 6.8 * s,
        points: 24,
        seed: seed + 2,
        harmonics: [{ freq: 3, amp: 0.07, phase: 0.8 }]
      }),
      fill: PALETTE.leafDeep,
      fill2: PALETTE.earthShadow,
      opacity: 0.20,
      stroke: null,
      strokeWidth: 0,
      material: 'foliage',
      inflate: 0.12,
      maxRadius: 9,
      textureAngle: 0,
      inkRole: 'glow'
    });

    /* 2) 奥葉・中間葉房 */
    var foliageClusters = opts.foliageClusters || [
      { cx: 68.0, cy: 36.5, rx: 13.4, ry: 9.8, rot: -22, tone: 'deep' },
      { cx: 79.2, cy: 35.2, rx: 12.2, ry: 9.0, rot: -12, tone: 'deep' },
      { cx: 65.5, cy: 52.0, rx: 10.6, ry: 7.8, rot: -14, tone: 'mid' },
      { cx: 76.2, cy: 45.8, rx: 10.2, ry: 7.4, rot: -18, tone: 'mid' },
      { cx: 94.8, cy: 25.8, rx: 14.2, ry: 9.6, rot: -2, tone: 'deep' },
      { cx: 86.2, cy: 32.8, rx: 10.8, ry: 7.8, rot: -14, tone: 'mid' },
      { cx: 105.5, cy: 32.2, rx: 11.4, ry: 8.2, rot: 10, tone: 'deep' },
      { cx: 108.0, cy: 41.2, rx: 10.4, ry: 7.4, rot: 14, tone: 'mid' },
      { cx: 121.8, cy: 32.8, rx: 12.0, ry: 8.6, rot: 14, tone: 'deep' },
      { cx: 133.2, cy: 36.8, rx: 13.4, ry: 9.8, rot: 22, tone: 'deep' },
      { cx: 125.0, cy: 46.8, rx: 11.6, ry: 8.2, rot: 16, tone: 'mid' },
      { cx: 134.2, cy: 56.2, rx: 10.2, ry: 7.4, rot: 12, tone: 'mid' }
    ];

    for (var fc = 0; fc < foliageClusters.length; fc++) {
      var cl = foliageClusters[fc];
      var isDeep = cl.tone === 'deep';
      b.addPolygon({
        id: 'foliage_back_' + fc,
        z: zAt(0.12 + fc * 0.014),
        points: organicBlob({
          cx: cl.cx,
          cy: cl.cy,
          rx: cl.rx,
          ry: cl.ry,
          rotDeg: cl.rot,
          points: 26,
          seed: seed + 20 + fc * 7,
          harmonics: [
            { freq: 4, amp: 0.09, phase: 0.3 + fc },
            { freq: 7, amp: 0.045, phase: 1.4 }
          ]
        }),
        fill: isDeep ? PALETTE.leafDeep : PALETTE.leafMid,
        fill2: isDeep ? PALETTE.leafDeep2 : PALETTE.leafMid2,
        opacity: 0.92,
        stroke: PALETTE.inkSoft,
        strokeWidth: 1.25 * s,
        material: 'foliage',
        inflate: 0.44,
        maxRadius: 9,
        textureAngle: cl.rot * Math.PI / 180,
        inkRole: 'detail'
      });
    }

    /* 3) 小枝 */
    for (var tw = 0; tw < twigs.length; tw++) {
      var twRib = ribbonFromSpine(twigs[tw], {
        samplesPerSeg: 4,
        capStart: 'round',
        capEnd: 'pointed',
        tipEndLen: 2.0 * s
      });
      b.addPolygon({
        id: 'twig_' + tw,
        z: zAt(0.28 + tw * 0.015),
        points: twRib.points,
        spine: twRib.spine,
        fill: PALETTE.woodMid,
        fill2: PALETTE.woodDark,
        stroke: PALETTE.ink,
        strokeWidth: 1.4 * s,
        material: 'wood',
        inflate: 0.38,
        maxRadius: 6,
        textureAngle: -0.4,
        inkRole: 'detail'
      });
    }

    /* 4) 主役の木部骨格（左右根・左右主枝・直立幹） */
    var rootL = ribbonFromSpine(leftRootSpine, { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.2 * s });
    b.addPolygon({
      id: 'root_left',
      z: zAt(0.36),
      points: rootL.points,
      spine: rootL.spine,
      fill: PALETTE.woodMid,
      fill2: PALETTE.woodDark,
      stroke: PALETTE.ink,
      strokeWidth: 2.2 * s,
      material: 'wood',
      inflate: 0.56,
      maxRadius: 10,
      textureAngle: 2.35,
      inkRole: 'main'
    });

    var rootR = ribbonFromSpine(rightRootSpine, { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.0 * s });
    b.addPolygon({
      id: 'root_right',
      z: zAt(0.38),
      points: rootR.points,
      spine: rootR.spine,
      fill: PALETTE.woodMid,
      fill2: PALETTE.woodDark,
      stroke: PALETTE.ink,
      strokeWidth: 2.2 * s,
      material: 'wood',
      inflate: 0.56,
      maxRadius: 10,
      textureAngle: 0.72,
      inkRole: 'main'
    });

    var branchL = ribbonFromSpine(leftBranchSpine, { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.4 * s });
    b.addPolygon({
      id: 'branch_left',
      z: zAt(0.42),
      points: branchL.points,
      spine: branchL.spine,
      fill: PALETTE.woodLight,
      fill2: PALETTE.woodDark,
      stroke: PALETTE.ink,
      strokeWidth: 2.2 * s,
      material: 'wood',
      inflate: 0.58,
      maxRadius: 10,
      textureAngle: -2.25,
      inkRole: 'main'
    });

    var branchR = ribbonFromSpine(rightBranchSpine, { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.6 * s });
    b.addPolygon({
      id: 'branch_right',
      z: zAt(0.44),
      points: branchR.points,
      spine: branchR.spine,
      fill: PALETTE.woodLight,
      fill2: PALETTE.woodDark,
      stroke: PALETTE.ink,
      strokeWidth: 2.2 * s,
      material: 'wood',
      inflate: 0.58,
      maxRadius: 10,
      textureAngle: -0.82,
      inkRole: 'main'
    });

    var trunk = ribbonFromSpine(trunkSpine, {
      samplesPerSeg: 5,
      capStart: 'pointed',
      tipStartLen: 2.2 * s,
      capEnd: 'pointed',
      tipEndLen: 2.4 * s,
      noiseAmp: 0.03,
      seed: seed + 5
    });
    b.addPolygon({
      id: 'trunk_main',
      z: zAt(0.48),
      points: trunk.points,
      spine: trunk.spine,
      fill: PALETTE.woodLight,
      fill2: PALETTE.woodDark,
      stroke: PALETTE.ink,
      strokeWidth: 2.4 * s,
      material: 'wood',
      inflate: 0.68,
      maxRadius: 13,
      textureAngle: 1.59,
      inkRole: 'main'
    });

    /* 5) 樹皮の木目・節・光ハイライト筋 */
    var t0 = trunkSpine[0];
    var tMid = trunkSpine[Math.floor(trunkSpine.length / 2)];
    var tBot = trunkSpine[trunkSpine.length - 2];
    b.addPolyline({
      id: 'bark_hi',
      z: zAt(0.52),
      points: sampleOpenSpline([
        [t0[0] - 1.8 * s, t0[1] + 18 * s],
        [tMid[0] - 2.6 * s, tMid[1] - 4 * s],
        [tBot[0] - 2.4 * s, tBot[1] - 8 * s]
      ], 4),
      taper: [0.55, 0.35],
      stroke: PALETTE.woodHi,
      strokeWidth: 1.45 * s,
      opacity: 0.72,
      material: 'wood',
      carve: 0.32,
      inkRole: 'detail'
    });
    b.addPolyline({
      id: 'bark_grain_1',
      z: zAt(0.54),
      points: sampleOpenSpline([
        [tMid[0] + 1.2 * s, t0[1] + 32 * s],
        [tMid[0] + 1.8 * s, tMid[1] + 2 * s],
        [tBot[0] + 1.4 * s, tBot[1] - 4 * s]
      ], 4),
      taper: [0.4, 0.75],
      stroke: PALETTE.woodDark,
      strokeWidth: 1.15 * s,
      opacity: 0.78,
      material: 'wood',
      carve: -0.45,
      inkRole: 'detail'
    });
    b.addPolyline({
      id: 'bark_grain_2',
      z: zAt(0.55),
      points: sampleOpenSpline([
        [leftRootSpine[0][0] - 1.5 * s, leftRootSpine[0][1] + 3 * s],
        [leftRootSpine[1][0], leftRootSpine[1][1] + 0.5 * s],
        [leftRootSpine[2][0] + 1.0 * s, leftRootSpine[2][1]]
      ], 3),
      taper: [0.75, 0.3],
      stroke: PALETTE.woodDark,
      strokeWidth: 1.05 * s,
      opacity: 0.72,
      material: 'wood',
      carve: -0.42,
      inkRole: 'detail'
    });
    var rbMid = rightBranchSpine[Math.min(1, rightBranchSpine.length - 1)];
    var rbMid2 = rightBranchSpine[Math.floor(rightBranchSpine.length * 0.5)];
    var rbEnd = rightBranchSpine[rightBranchSpine.length - 1];
    b.addPolyline({
      id: 'bark_grain_3',
      z: zAt(0.56),
      points: sampleOpenSpline([
        [rbMid[0], rbMid[1] + 0.5 * s],
        [lerp(rbMid[0], rbEnd[0], 0.52), lerp(rbMid[1], rbEnd[1], 0.52)],
        [lerp(rbMid2[0], rbEnd[0], 0.72), lerp(rbMid2[1], rbEnd[1], 0.72)]
      ], 3),
      taper: [0.7, 0.3],
      stroke: PALETTE.woodHi,
      strokeWidth: 1.0 * s,
      opacity: 0.65,
      material: 'wood',
      carve: 0.28,
      inkRole: 'detail'
    });

    /* 6) 手前の個別リーフ群 */
    var leaves = opts.leaves || [
      { x: 69.5, y: 38.5, len: 13.2, width: 7.2, angleDeg: -146, bend: -1.3, tone: 'fresh' },
      { x: 72.0, y: 39.5, len: 12.8, width: 6.8, angleDeg: -102, bend: 1.1, tone: 'mid' },
      { x: 68.5, y: 41.2, len: 11.5, width: 6.4, angleDeg: 170, bend: 1.0, tone: 'fresh' },
      { x: 79.0, y: 35.5, len: 12.4, width: 6.8, angleDeg: -118, bend: -1.1, tone: 'fresh' },
      { x: 81.2, y: 38.0, len: 11.2, width: 6.2, angleDeg: -62, bend: 0.9, tone: 'mid' },
      { x: 76.8, y: 46.5, len: 11.0, width: 6.0, angleDeg: -132, bend: -1.0, tone: 'fresh' },
      { x: 67.2, y: 53.5, len: 11.4, width: 6.2, angleDeg: -162, bend: -1.0, tone: 'mid' },
      { x: 73.5, y: 53.0, len: 10.6, width: 5.8, angleDeg: 142, bend: 0.9, tone: 'fresh' },
      { x: 94.0, y: 28.2, len: 12.4, width: 6.8, angleDeg: -136, bend: -1.1, tone: 'fresh' },
      { x: 95.0, y: 27.6, len: 10.6, width: 6.4, angleDeg: -84, bend: 0.8, tone: 'fresh' },
      { x: 96.2, y: 29.0, len: 12.4, width: 6.8, angleDeg: -34, bend: 1.0, tone: 'mid' },
      { x: 88.2, y: 34.5, len: 11.2, width: 6.2, angleDeg: -158, bend: -0.9, tone: 'mid' },
      { x: 104.5, y: 34.0, len: 12.0, width: 6.6, angleDeg: -56, bend: 1.0, tone: 'fresh' },
      { x: 108.0, y: 42.0, len: 11.8, width: 6.4, angleDeg: -86, bend: -0.9, tone: 'fresh' },
      { x: 109.5, y: 44.2, len: 10.8, width: 5.8, angleDeg: -26, bend: 0.9, tone: 'mid' },
      { x: 121.0, y: 34.5, len: 12.4, width: 6.8, angleDeg: -102, bend: -1.0, tone: 'fresh' },
      { x: 123.5, y: 34.8, len: 12.2, width: 6.6, angleDeg: -48, bend: 1.0, tone: 'mid' },
      { x: 131.0, y: 38.0, len: 13.4, width: 7.2, angleDeg: -54, bend: -1.2, tone: 'fresh' },
      { x: 132.8, y: 39.0, len: 12.6, width: 6.8, angleDeg: -14, bend: 1.1, tone: 'fresh' },
      { x: 129.0, y: 43.2, len: 12.2, width: 6.6, angleDeg: 20, bend: 1.0, tone: 'mid' },
      { x: 123.5, y: 47.5, len: 12.0, width: 6.4, angleDeg: -96, bend: -0.9, tone: 'fresh' },
      { x: 131.0, y: 55.5, len: 11.4, width: 6.2, angleDeg: 24, bend: 1.0, tone: 'mid' },
      { x: 117.5, y: 55.2, len: 10.2, width: 5.6, angleDeg: -130, bend: 0.8, tone: 'fresh' }
    ];

    for (var li = 0; li < leaves.length; li++) {
      var lf = leaves[li];
      var isFresh = lf.tone === 'fresh';
      b.addPolygon({
        id: 'leaf_' + li,
        z: zAt(0.64 + (li / Math.max(1, leaves.length)) * 0.24),
        points: leafPolygon(lf),
        fill: isFresh ? PALETTE.leafFresh : PALETTE.leafMid,
        fill2: isFresh ? PALETTE.leafFresh2 : PALETTE.leafMid2,
        opacity: 0.96,
        stroke: PALETTE.inkSoft,
        strokeWidth: 1.15 * s,
        material: 'foliage',
        inflate: 0.34,
        maxRadius: 6,
        textureAngle: lf.angleDeg * Math.PI / 180,
        inkRole: 'detail'
      });

      if (li % 2 === 0) {
        var rad = lf.angleDeg * Math.PI / 180;
        b.addPolyline({
          id: 'leaf_vein_' + li,
          z: zAt(0.90 + (li / Math.max(1, leaves.length)) * 0.08),
          points: [
            [lf.x + Math.cos(rad) * 1.4, lf.y + Math.sin(rad) * 1.4],
            [lf.x + Math.cos(rad) * lf.len * 0.78, lf.y + Math.sin(rad) * lf.len * 0.78]
          ],
          taper: [0.85, 0.25],
          stroke: PALETTE.leafVein,
          strokeWidth: 0.72,
          opacity: 0.62,
          material: 'foliage',
          carve: -0.30,
          inkRole: 'detail'
        });
      }
    }
  }

  /* 6.3 炎と火の粉リグ（flameRig） */
  function flameRig(b, opts) {
    opts = opts || {};
    var seed = opts.seed || 202;

    b.addPolygon({
      id: 'heat_aura_outer',
      z: 0.03,
      points: organicBlob({
        cx: 100,
        cy: 106,
        rx: 84,
        ry: 74,
        points: 40,
        seed: seed + 1,
        harmonics: [
          { freq: 3, amp: 0.06, phase: 0.5 },
          { freq: 5, amp: 0.03, phase: 1.9 }
        ]
      }),
      fill: PALETTE.flameGlow,
      fill2: PALETTE.flameOut,
      opacity: 0.16,
      stroke: null,
      strokeWidth: 0,
      material: 'flame',
      inflate: 0.15,
      maxRadius: 28,
      textureAngle: -1.57,
      inkRole: 'glow'
    });
    b.addPolygon({
      id: 'heat_aura_inner',
      z: 0.06,
      points: organicBlob({
        cx: 98,
        cy: 114,
        rx: 60,
        ry: 50,
        points: 34,
        seed: seed + 2,
        harmonics: [{ freq: 4, amp: 0.05, phase: 0.9 }]
      }),
      fill: PALETTE.flameIn,
      fill2: PALETTE.flameMid,
      opacity: 0.22,
      stroke: null,
      strokeWidth: 0,
      material: 'flame',
      inflate: 0.18,
      maxRadius: 22,
      textureAngle: -1.57,
      inkRole: 'glow'
    });

    var outerFlamePts = sampleClosedSpline([
      [21.8, 32.6],
      [38.5, 62.0],
      [53.0, 91.5],
      [66.5, 102.5],
      [81.0, 77.5],
      [94.0, 54.4],
      [108.5, 76.5],
      [123.5, 99.0],
      [142.0, 82.0],
      [156.5, 58.0],
      [167.3, 28.6],
      [175.8, 69.0],
      [178.0, 114.6],
      [164.0, 146.5],
      [134.0, 165.5],
      [90.5, 171.2],
      [52.0, 161.5],
      [30.5, 138.0],
      [24.2, 101.0],
      [24.8, 64.0]
    ], 4);
    b.addPolygon({
      id: 'flame_outer_silhouette',
      z: 0.16,
      points: outerFlamePts,
      spine: null,
      fill: PALETTE.flameOut,
      fill2: PALETTE.flameDeep2,
      stroke: PALETTE.ink,
      strokeWidth: 2.3,
      material: 'flame',
      inflate: 0.68,
      maxRadius: 24,
      textureAngle: -1.57,
      inkRole: 'main'
    });

    var midFlamePts = sampleClosedSpline([
      [28.5, 54.0],
      [42.0, 88.0],
      [62.5, 112.5],
      [82.0, 88.0],
      [94.2, 66.0],
      [108.0, 87.5],
      [129.0, 109.5],
      [152.5, 83.0],
      [164.5, 49.5],
      [169.5, 88.0],
      [166.5, 126.0],
      [148.0, 152.5],
      [118.0, 163.0],
      [91.5, 164.5],
      [60.0, 156.5],
      [38.5, 134.5],
      [31.5, 98.0]
    ], 4);
    b.addPolygon({
      id: 'flame_mid_silhouette',
      z: 0.30,
      points: midFlamePts,
      spine: null,
      fill: PALETTE.flameMid,
      fill2: PALETTE.flameMid2,
      opacity: 0.96,
      stroke: null,
      strokeWidth: 0,
      material: 'flame',
      inflate: 0.56,
      maxRadius: 20,
      textureAngle: -1.57,
      inkRole: 'detail'
    });

    var innerFlamePts = sampleClosedSpline([
      [41.5, 98.0],
      [58.5, 124.0],
      [79.5, 105.0],
      [94.5, 81.0],
      [111.0, 104.0],
      [133.5, 121.5],
      [154.5, 94.0],
      [155.5, 127.0],
      [137.0, 150.5],
      [106.0, 159.0],
      [73.0, 156.0],
      [48.5, 138.0]
    ], 4);
    b.addPolygon({
      id: 'flame_inner_silhouette',
      z: 0.44,
      points: innerFlamePts,
      spine: null,
      fill: PALETTE.flameIn,
      fill2: PALETTE.flameIn2,
      opacity: 0.95,
      stroke: null,
      strokeWidth: 0,
      material: 'flame',
      inflate: 0.50,
      maxRadius: 16,
      textureAngle: -1.57,
      inkRole: 'detail'
    });

    var tipLeftGlow = ribbonFromSpine([
      [39.0, 126.0, 4.4],
      [31.5, 94.0, 3.4],
      [26.8, 63.0, 1.8]
    ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 3.0 });
    b.addPolygon({
      id: 'flame_tip_left',
      z: 0.50,
      points: tipLeftGlow.points,
      spine: null,
      fill: PALETTE.flameIn,
      fill2: PALETTE.flameMid,
      opacity: 0.88,
      stroke: null,
      strokeWidth: 0,
      material: 'flame',
      inflate: 0.34,
      maxRadius: 7,
      textureAngle: -1.66,
      inkRole: 'detail'
    });

    var tipRightGlow = ribbonFromSpine([
      [156.0, 126.0, 4.4],
      [164.0, 93.0, 3.4],
      [166.5, 58.0, 1.8]
    ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 3.0 });
    b.addPolygon({
      id: 'flame_tip_right',
      z: 0.52,
      points: tipRightGlow.points,
      spine: null,
      fill: PALETTE.flameIn,
      fill2: PALETTE.flameMid,
      opacity: 0.88,
      stroke: null,
      strokeWidth: 0,
      material: 'flame',
      inflate: 0.34,
      maxRadius: 7,
      textureAngle: -1.52,
      inkRole: 'detail'
    });

    var whiteCore = sampleClosedSpline([
      [94.5, 102.0],
      [110.0, 124.0],
      [119.5, 143.0],
      [96.0, 154.0],
      [73.5, 144.0],
      [80.5, 123.0]
    ], 4);
    b.addPolygon({
      id: 'flame_white_core',
      z: 0.60,
      points: whiteCore,
      spine: null,
      fill: PALETTE.flameCore,
      fill2: PALETTE.flameCore2,
      opacity: 0.94,
      stroke: null,
      strokeWidth: 0,
      material: 'flame',
      inflate: 0.44,
      maxRadius: 13,
      textureAngle: -1.57,
      inkRole: 'detail'
    });

    b.addPolyline({
      id: 'flame_arch_center',
      z: 0.68,
      points: sampleOpenSpline([
        [56.0, 104.0],
        [72.5, 104.5],
        [94.0, 62.0],
        [118.5, 101.5],
        [139.0, 93.0]
      ], 4),
      taper: [0.35, 0.35],
      stroke: PALETTE.flameMid2,
      strokeWidth: 1.4,
      opacity: 0.48,
      material: 'flame',
      carve: 0.32,
      inkRole: 'main'
    });

    var flowLines = [
      [[44, 134], [34, 104], [29, 70]],
      [[152, 134], [163, 102], [166, 66]],
      [[94, 148], [91, 124], [95, 98]],
      [[64, 152], [94, 158], [128, 152]]
    ];
    for (var fl = 0; fl < flowLines.length; fl++) {
      b.addPolyline({
        id: 'flame_flow_' + fl,
        z: 0.71 + fl * 0.015,
        points: sampleOpenSpline(flowLines[fl], 4),
        taper: [0.85, 0.22],
        stroke: fl === 2 ? PALETTE.flameCore : PALETTE.flameIn,
        strokeWidth: fl === 3 ? 1.45 : 1.3,
        opacity: 0.72,
        material: 'flame',
        carve: 0.38,
        inkRole: 'detail'
      });
    }

    var sparks = [
      { cx: 54.0, cy: 52.0, rx: 3.5, ry: 6.4, rot: -16, role: 'detail', fill: PALETTE.ember, fill2: PALETTE.flameDeep },
      { cx: 136.5, cy: 48.0, rx: 3.6, ry: 6.5, rot: 18, role: 'detail', fill: PALETTE.ember, fill2: PALETTE.flameDeep },
      { cx: 64.0, cy: 74.0, rx: 2.7, ry: 4.9, rot: -10, role: 'detail', fill: PALETTE.flameMid, fill2: PALETTE.ember },
      { cx: 128.5, cy: 70.0, rx: 2.7, ry: 4.9, rot: 12, role: 'detail', fill: PALETTE.flameMid, fill2: PALETTE.ember },
      { cx: 95.5, cy: 34.5, rx: 3.1, ry: 5.6, rot: 4, role: 'detail', fill: PALETTE.flameIn, fill2: PALETTE.flameMid },
      { cx: 43.0, cy: 34.0, rx: 2.4, ry: 4.4, rot: -22, role: 'glow', fill: PALETTE.flameMid, fill2: PALETTE.ember },
      { cx: 149.0, cy: 31.0, rx: 2.4, ry: 4.4, rot: 22, role: 'glow', fill: PALETTE.flameMid, fill2: PALETTE.ember },
      { cx: 112.0, cy: 38.0, rx: 2.2, ry: 4.0, rot: 10, role: 'glow', fill: PALETTE.flameIn, fill2: PALETTE.flameMid }
    ];
    for (var sp = 0; sp < sparks.length; sp++) {
      var sk = sparks[sp];
      b.addPolygon({
        id: 'spark_' + sp,
        z: 0.80 + sp * 0.018,
        points: teardropPolygon({
          cx: sk.cx,
          cy: sk.cy,
          rx: sk.rx,
          ry: sk.ry,
          rotDeg: sk.rot,
          points: 18
        }),
        spine: null,
        fill: sk.fill,
        fill2: sk.fill2,
        opacity: sk.role === 'glow' ? 0.72 : 0.96,
        stroke: sk.role === 'glow' ? null : PALETTE.ink,
        strokeWidth: sk.role === 'glow' ? 0 : 1.25,
        material: 'ember',
        inflate: 0.48,
        maxRadius: 6,
        textureAngle: sk.rot * Math.PI / 180,
        inkRole: sk.role
      });
    }
  }

  /* 6.4 左向き側面人物立像リグ（humanSideRig） */
  function humanSideRig(b, opts) {
    opts = opts || {};
    var z0 = opts.zBase !== undefined ? opts.zBase : 0.06;
    var zSpan = opts.zSpan !== undefined ? opts.zSpan : 0.88;
    function zAt(f) { return round2(clamp(z0 + zSpan * f, 0, 1)); }

    var cx = opts.cx !== undefined ? opts.cx : 102;
    var topY = opts.topY !== undefined ? opts.topY : 24;
    var footY = opts.footY !== undefined ? opts.footY : 178;
    var h = footY - topY;
    var sc = opts.scale !== undefined ? opts.scale : (h / 154);
    var slim = opts.slim !== undefined ? opts.slim : 1.0;
    var resting = Boolean(opts.resting);

    var headR = 13.0 * sc * (0.88 + 0.12 * slim);
    var headCx = cx - 0.5 * sc;
    var headCy = topY + headR + 1.8 * sc;
    var bunCx = headCx + headR * 0.80;
    var bunCy = headCy - headR * 0.54;
    var neckY = headCy + headR + 1.8 * sc;
    var shoulderX = cx + 1.4 * sc;
    var shoulderY = neckY + 5.8 * sc;
    var backBulgeX = opts.backBulgeX !== undefined ? opts.backBulgeX : (cx + 17.5 * sc * slim);
    var waistY = topY + h * 0.52;
    var hemY = topY + h * 0.78;
    var handX = opts.handX !== undefined ? opts.handX : (cx - 26.5 * sc * slim);
    var handY = opts.handY !== undefined ? opts.handY : (topY + h * 0.47);
    var footX = opts.footX !== undefined ? opts.footX : (cx - 3.5 * sc);

    b.addPolygon({
      id: 'human_shadow',
      z: zAt(0.02),
      points: ellipsePolygon(footX + 2 * sc, footY - 1.5, 16 * sc * slim, 4.6 * sc, 0, 24),
      fill: PALETTE.earthShadow,
      fill2: PALETTE.woodDark,
      opacity: 0.22,
      stroke: null,
      strokeWidth: 0,
      material: 'wood',
      inflate: 0.12,
      maxRadius: 8,
      textureAngle: 0,
      inkRole: 'glow'
    });

    var backLeg = ribbonFromSpine([
      [cx + 1.5 * sc * slim, hemY - 8 * sc, 4.2 * sc * slim],
      [footX + 4.5 * sc * slim, lerp(hemY, footY, 0.52), 3.6 * sc * slim],
      [footX + 3.2 * sc * slim, footY - 3.2 * sc, 2.8 * sc * slim]
    ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
    b.addPolygon({
      id: 'leg_back',
      z: zAt(0.14),
      points: backLeg.points,
      spine: backLeg.spine,
      fill: PALETTE.clothDark,
      fill2: PALETTE.hair2,
      stroke: PALETTE.ink,
      strokeWidth: 1.9 * sc,
      material: 'cloth',
      inflate: 0.44,
      maxRadius: 7,
      textureAngle: 1.62,
      inkRole: 'detail'
    });

    var frontLeg = ribbonFromSpine([
      [cx - 0.5 * sc * slim, hemY - 10 * sc, 4.8 * sc * slim],
      [footX + 0.8 * sc * slim, lerp(hemY, footY, 0.50), 3.9 * sc * slim],
      [footX + 0.2 * sc * slim, footY - 3.2 * sc, 3.0 * sc * slim]
    ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
    b.addPolygon({
      id: 'leg_front',
      z: zAt(0.20),
      points: frontLeg.points,
      spine: frontLeg.spine,
      fill: PALETTE.cloth2,
      fill2: PALETTE.clothDark,
      stroke: PALETTE.ink,
      strokeWidth: 2.1 * sc,
      material: 'cloth',
      inflate: 0.48,
      maxRadius: 8,
      textureAngle: 1.60,
      inkRole: 'main'
    });

    var shoePts = sampleClosedSpline([
      [footX - 6.8 * sc * slim, footY - 0.8 * sc],
      [footX - 5.8 * sc * slim, footY - 4.4 * sc],
      [footX + 3.6 * sc * slim, footY - 4.6 * sc],
      [footX + 5.8 * sc * slim, footY - 1.2 * sc],
      [footX + 1.5 * sc * slim, footY + 0.4 * sc]
    ], 4);
    b.addPolygon({
      id: 'foot_front',
      z: zAt(0.24),
      points: shoePts,
      spine: null,
      fill: PALETTE.woodDark,
      fill2: PALETTE.hair2,
      stroke: PALETTE.ink,
      strokeWidth: 1.7 * sc,
      material: 'wood',
      inflate: 0.36,
      maxRadius: 6,
      textureAngle: 0,
      inkRole: 'detail'
    });

    var robePts = sampleClosedSpline([
      [shoulderX - 6.5 * sc * slim, shoulderY - 1.5 * sc],
      [shoulderX + 6.0 * sc * slim, shoulderY + 1.5 * sc],
      [backBulgeX, lerp(shoulderY, waistY, 0.65)],
      [backBulgeX - 1.6 * sc * slim, waistY + 10 * sc],
      [cx + 9.2 * sc * slim, hemY - 2 * sc],
      [footX + 5.0 * sc * slim, hemY + 2.5 * sc],
      [footX - 6.5 * sc * slim, hemY + 1.2 * sc],
      [cx - 8.2 * sc * slim, waistY + 6 * sc],
      [cx - 8.8 * sc * slim, lerp(shoulderY, waistY, 0.42)]
    ], 5);
    var robeSpine = [
      [shoulderX, shoulderY + 2 * sc, 6.2 * sc * slim],
      [lerp(cx, backBulgeX, 0.42), lerp(shoulderY, waistY, 0.58), 7.6 * sc * slim],
      [cx + 1.8 * sc * slim, waistY + 8 * sc, 7.2 * sc * slim],
      [footX + 0.5 * sc * slim, hemY - 2 * sc, 6.0 * sc * slim]
    ];
    b.addPolygon({
      id: 'robe_body',
      z: zAt(0.32),
      points: robePts,
      spine: robeSpine,
      fill: PALETTE.cloth,
      fill2: PALETTE.cloth2,
      stroke: PALETTE.ink,
      strokeWidth: 2.2 * sc,
      material: 'cloth',
      inflate: 0.64,
      maxRadius: 13,
      textureAngle: 1.52,
      inkRole: 'main'
    });

    var collarPts = sampleClosedSpline([
      [headCx - 4.2 * sc * slim, neckY - 0.5 * sc],
      [headCx + 4.0 * sc * slim, neckY - 0.5 * sc],
      [shoulderX + 3.2 * sc * slim, shoulderY + 5.5 * sc],
      [cx - 6.4 * sc * slim, shoulderY + 9.5 * sc],
      [cx - 7.0 * sc * slim, neckY + 4.0 * sc]
    ], 4);
    b.addPolygon({
      id: 'robe_collar',
      z: zAt(0.36),
      points: collarPts,
      spine: null,
      fill: PALETTE.clothTrim,
      fill2: PALETTE.clothTrim2,
      stroke: PALETTE.ink,
      strokeWidth: 1.45 * sc,
      material: 'cloth',
      inflate: 0.34,
      maxRadius: 6,
      textureAngle: 1.2,
      inkRole: 'detail'
    });

    var sash = ribbonFromSpine([
      [cx - 8.2 * sc * slim, waistY + 2.5 * sc, 2.8 * sc],
      [cx + 1.5 * sc * slim, waistY + 4.2 * sc, 3.0 * sc],
      [backBulgeX - 2.6 * sc * slim, waistY + 1.5 * sc, 2.6 * sc]
    ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
    b.addPolygon({
      id: 'robe_sash',
      z: zAt(0.40),
      points: sash.points,
      spine: null,
      fill: PALETTE.gold,
      fill2: PALETTE.gold2,
      stroke: PALETTE.ink,
      strokeWidth: 1.4 * sc,
      material: 'gold',
      inflate: 0.38,
      maxRadius: 6,
      textureAngle: 0.1,
      inkRole: 'detail'
    });

    var sashTail = ribbonFromSpine([
      [cx - 4.0 * sc * slim, waistY + 5.5 * sc, 2.1 * sc * slim],
      [cx - 5.2 * sc * slim, waistY + 18.0 * sc, 1.8 * sc * slim],
      [cx - 4.2 * sc * slim, waistY + 29.0 * sc, 1.2 * sc * slim]
    ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.0 });
    b.addPolygon({
      id: 'robe_sash_tail',
      z: zAt(0.42),
      points: sashTail.points,
      spine: null,
      fill: PALETTE.gold,
      fill2: PALETTE.gold2,
      stroke: PALETTE.ink,
      strokeWidth: 1.25 * sc,
      material: 'gold',
      inflate: 0.30,
      maxRadius: 5,
      textureAngle: 1.55,
      inkRole: 'detail'
    });

    var drapeLines = [
      [[cx + 4.0 * sc * slim, shoulderY + 12 * sc], [backBulgeX - 4.5 * sc * slim, waistY - 2 * sc]],
      [[cx + 3.5 * sc * slim, waistY + 10 * sc], [cx + 4.2 * sc * slim, hemY - 3 * sc]],
      [[cx - 1.5 * sc * slim, waistY + 12 * sc], [footX - 1.2 * sc * slim, hemY - 2 * sc]]
    ];
    for (var dr = 0; dr < drapeLines.length; dr++) {
      b.addPolyline({
        id: 'robe_fold_' + dr,
        z: zAt(0.44 + dr * 0.012),
        points: sampleOpenSpline(drapeLines[dr], 3),
        taper: [0.85, 0.3],
        stroke: PALETTE.clothDark,
        strokeWidth: 1.15 * sc,
        opacity: 0.72,
        material: 'cloth',
        carve: -0.35,
        inkRole: 'detail'
      });
    }

    var neck = ribbonFromSpine([
      [headCx + 0.5 * sc, headCy + headR * 0.78, 3.8 * sc * slim],
      [headCx + 0.8 * sc, neckY + 4.5 * sc, 4.1 * sc * slim]
    ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
    b.addPolygon({
      id: 'neck',
      z: zAt(0.49),
      points: neck.points,
      spine: neck.spine,
      fill: PALETTE.skin,
      fill2: PALETTE.skin2,
      stroke: PALETTE.ink,
      strokeWidth: 1.7 * sc,
      material: 'skin',
      inflate: 0.44,
      maxRadius: 6,
      textureAngle: 1.57,
      inkRole: 'main'
    });

    b.addPolygon({
      id: 'hair_bun',
      z: zAt(0.51),
      points: ellipsePolygon(bunCx, bunCy, headR * 0.44, headR * 0.39, -18 * Math.PI / 180, 22),
      spine: null,
      fill: PALETTE.hair,
      fill2: PALETTE.hair2,
      stroke: PALETTE.ink,
      strokeWidth: 1.8 * sc,
      material: 'hair',
      inflate: 0.54,
      maxRadius: 7,
      textureAngle: -0.5,
      inkRole: 'detail'
    });

    b.addPolyline({
      id: 'hair_tie',
      z: zAt(0.53),
      points: [
        [bunCx - headR * 0.22, bunCy - headR * 0.28],
        [bunCx - headR * 0.36, bunCy + headR * 0.22]
      ],
      taper: [0.9, 0.9],
      stroke: PALETTE.gold,
      strokeWidth: 1.8 * sc,
      opacity: 0.96,
      material: 'gold',
      carve: 0.42,
      inkRole: 'detail'
    });

    var facePts = sampleClosedSpline([
      [headCx - headR * 0.12, headCy - headR * 0.98],
      [headCx + headR * 0.72, headCy - headR * 0.68],
      [headCx + headR * 0.92, headCy + headR * 0.08],
      [headCx + headR * 0.45, headCy + headR * 0.88],
      [headCx - headR * 0.36, headCy + headR * 0.94],
      [headCx - headR * 0.82, headCy + headR * 0.46],
      [headCx - headR * 0.96, headCy + headR * 0.08],
      [headCx - headR * 0.76, headCy - headR * 0.24],
      [headCx - headR * 0.68, headCy - headR * 0.68]
    ], 4);
    b.addPolygon({
      id: 'head_face',
      z: zAt(0.56),
      points: facePts,
      spine: [
        [headCx + 0.5 * sc, headCy - headR * 0.55, headR * 0.52],
        [headCx, headCy + headR * 0.45, headR * 0.50]
      ],
      fill: PALETTE.skin,
      fill2: PALETTE.skin2,
      stroke: PALETTE.ink,
      strokeWidth: 2.0 * sc,
      material: 'skin',
      inflate: 0.66,
      maxRadius: 11,
      textureAngle: 1.57,
      inkRole: 'main'
    });

    var hairCapPts = sampleClosedSpline([
      [headCx - headR * 0.68, headCy - headR * 0.42],
      [headCx - headR * 0.28, headCy - headR * 1.06],
      [headCx + headR * 0.58, headCy - headR * 0.92],
      [headCx + headR * 1.02, headCy - headR * 0.22],
      [headCx + headR * 0.86, headCy + headR * 0.56],
      [headCx + headR * 0.34, headCy + headR * 0.52],
      [headCx + headR * 0.16, headCy - headR * 0.16],
      [headCx - headR * 0.24, headCy - headR * 0.40]
    ], 4);
    b.addPolygon({
      id: 'hair_cap',
      z: zAt(0.60),
      points: hairCapPts,
      spine: null,
      fill: PALETTE.hair,
      fill2: PALETTE.hair2,
      stroke: PALETTE.ink,
      strokeWidth: 1.8 * sc,
      material: 'hair',
      inflate: 0.52,
      maxRadius: 9,
      textureAngle: -0.6,
      inkRole: 'detail'
    });

    b.addPolygon({
      id: 'face_cheek',
      z: zAt(0.62),
      points: ellipsePolygon(headCx - headR * 0.34, headCy + headR * 0.22, headR * 0.24, headR * 0.17, 0, 18),
      spine: null,
      fill: PALETTE.skinCheek,
      fill2: PALETTE.skin,
      opacity: 0.48,
      stroke: null,
      strokeWidth: 0,
      material: 'skin',
      inflate: 0.14,
      maxRadius: 5,
      textureAngle: 0,
      inkRole: 'detail'
    });
    b.addPolyline({
      id: 'face_eye',
      z: zAt(0.64),
      points: resting
        ? [
            [headCx - headR * 0.58, headCy - headR * 0.04],
            [headCx - headR * 0.36, headCy + headR * 0.04],
            [headCx - headR * 0.18, headCy - headR * 0.03]
          ]
        : [
            [headCx - headR * 0.54, headCy - headR * 0.08],
            [headCx - headR * 0.34, headCy - headR * 0.12],
            [headCx - headR * 0.18, headCy - headR * 0.05]
          ],
      taper: [0.65, 0.75],
      stroke: PALETTE.ink,
      strokeWidth: 1.25 * sc,
      opacity: 0.92,
      material: 'hair',
      carve: -0.4,
      inkRole: 'detail'
    });
    b.addPolyline({
      id: 'face_mouth',
      z: zAt(0.65),
      points: [
        [headCx - headR * 0.72, headCy + headR * 0.48],
        [headCx - headR * 0.46, headCy + headR * 0.52]
      ],
      taper: [0.6, 0.5],
      stroke: PALETTE.inkSoft,
      strokeWidth: 0.95 * sc,
      opacity: 0.78,
      material: 'skin',
      carve: -0.25,
      inkRole: 'detail'
    });

    var elbowX = lerp(shoulderX - 1.0 * sc, handX, 0.48);
    var elbowY = lerp(shoulderY + 5.5 * sc, handY, 0.52);
    var sleevePts = sampleClosedSpline([
      [shoulderX - 1.5 * sc, shoulderY + 2.0 * sc],
      [shoulderX + 4.2 * sc * slim, shoulderY + 8.5 * sc],
      [elbowX + 5.0 * sc * slim, elbowY + 5.8 * sc],
      [handX + 7.2 * sc * slim, handY + 2.8 * sc],
      [handX + 2.6 * sc * slim, handY - 3.8 * sc],
      [elbowX - 2.4 * sc * slim, elbowY - 3.4 * sc]
    ], 4);
    b.addPolygon({
      id: 'arm_sleeve',
      z: zAt(0.74),
      points: sleevePts,
      spine: [
        [shoulderX, shoulderY + 6.0 * sc, 5.2 * sc * slim],
        [elbowX + 1.2 * sc, elbowY + 0.8 * sc, 5.0 * sc * slim],
        [handX + 4.4 * sc * slim, handY - 1.2 * sc, 4.0 * sc * slim]
      ],
      fill: PALETTE.clothLight,
      fill2: PALETTE.cloth,
      stroke: PALETTE.ink,
      strokeWidth: 2.0 * sc,
      material: 'cloth',
      inflate: 0.56,
      maxRadius: 9,
      textureAngle: 2.55,
      inkRole: 'main'
    });

    b.addPolyline({
      id: 'sleeve_cuff',
      z: zAt(0.78),
      points: [
        [handX + 2.4 * sc * slim, handY - 5.6 * sc],
        [handX + 5.6 * sc * slim, handY + 0.6 * sc]
      ],
      taper: [0.9, 0.9],
      stroke: PALETTE.clothTrim,
      strokeWidth: 1.8 * sc,
      opacity: 0.94,
      material: 'cloth',
      carve: 0.35,
      inkRole: 'detail'
    });

    var hand = ribbonFromSpine([
      [handX + 3.6 * sc * slim, handY - 2.2 * sc, 2.7 * sc * slim],
      [handX + 0.4 * sc * slim, handY + 0.2 * sc, 2.3 * sc * slim]
    ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
    b.addPolygon({
      id: 'hand_front',
      z: zAt(0.82),
      points: hand.points,
      spine: hand.spine,
      fill: PALETTE.skin,
      fill2: PALETTE.skin2,
      stroke: PALETTE.ink,
      strokeWidth: 1.6 * sc,
      material: 'skin',
      inflate: 0.44,
      maxRadius: 6,
      textureAngle: 2.55,
      inkRole: 'main'
    });
  }

  /* 6.5 太陽リグ（sunRig） */
  function sunRig(b, opts) {
    opts = opts || {};
    var cx = opts.cx !== undefined ? opts.cx : 100;
    var cy = opts.cy !== undefined ? opts.cy : 100;
    var rOuter = opts.rOuter !== undefined ? opts.rOuter : 44;
    var rInner = opts.rInner !== undefined ? opts.rInner : rOuter * 0.78;
    var rCore = opts.rCore !== undefined ? opts.rCore : rOuter * 0.36;
    var rayRx = opts.rayRx !== undefined ? opts.rayRx : 82;
    var rayRy = opts.rayRy !== undefined ? opts.rayRy : 82;
    var rayCount = opts.rayCount || 12;
    var z0 = opts.zBase !== undefined ? opts.zBase : 0.04;
    var zSpan = opts.zSpan !== undefined ? opts.zSpan : 0.90;
    function zAt(f) { return round2(clamp(z0 + zSpan * f, 0, 1)); }
    var sc = rOuter / 44;

    b.addPolygon({
      id: 'sun_corona_outer',
      z: zAt(0.02),
      points: ellipsePolygon(cx, cy, rayRx * 1.06, rayRy * 1.05, 0, 36),
      fill: PALETTE.goldHi,
      fill2: PALETTE.flameGlow,
      opacity: 0.22,
      stroke: null,
      strokeWidth: 0,
      material: 'gold',
      inflate: 0.14,
      maxRadius: 24,
      textureAngle: 0,
      inkRole: 'glow'
    });
    b.addPolygon({
      id: 'sun_corona_inner',
      z: zAt(0.06),
      points: ellipsePolygon(cx, cy, rayRx * 0.80, rayRy * 0.80, 0, 32),
      fill: PALETTE.goldCore,
      fill2: PALETTE.goldHi,
      opacity: 0.30,
      stroke: null,
      strokeWidth: 0,
      material: 'gold',
      inflate: 0.18,
      maxRadius: 18,
      textureAngle: 0,
      inkRole: 'glow'
    });

    for (var i = 0; i < rayCount; i++) {
      var ang = (Math.PI * 2 * i) / rayCount - Math.PI * 0.5;
      var cosA = Math.cos(ang);
      var sinA = Math.sin(ang);
      var isLong = i % 2 === 0;
      var envR = (rayRx * rayRy) / Math.hypot(rayRy * cosA, rayRx * sinA);
      var tipR = envR * (isLong ? 0.99 : 0.83);
      var baseR = rOuter * 0.86;
      var midR = lerp(baseR, tipR, 0.52);
      var halfBase = (isLong ? 4.4 : 3.2) * Math.max(0.55, sc);
      var rayBend = (isLong ? 1.4 : -1.0) * Math.max(0.55, sc);
      var nx = -sinA;
      var ny = cosA;

      var rayRib = ribbonFromSpine([
        [cx + cosA * baseR, cy + sinA * baseR, halfBase],
        [cx + cosA * midR + nx * rayBend, cy + sinA * midR + ny * rayBend, halfBase * 0.62],
        [cx + cosA * (tipR - 2.2), cy + sinA * (tipR - 2.2), Math.max(0.9, halfBase * 0.24)]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.6 });

      b.addPolygon({
        id: 'sun_ray_' + i,
        z: zAt(0.14 + (i / rayCount) * 0.24),
        points: rayRib.points,
        spine: isLong ? rayRib.spine : null,
        fill: isLong ? PALETTE.gold : PALETTE.sunCoral,
        fill2: isLong ? PALETTE.sunCoral : PALETTE.sunCoral2,
        stroke: PALETTE.ink,
        strokeWidth: (isLong ? 1.7 : 1.35) * clamp(sc * 1.15, 0.65, 1.15),
        material: isLong ? 'gold' : 'flame',
        inflate: isLong ? 0.46 : 0.36,
        maxRadius: 8,
        textureAngle: ang,
        inkRole: isLong ? 'main' : 'detail'
      });

      if (isLong) {
        b.addPolyline({
          id: 'sun_ray_spine_' + i,
          z: zAt(0.40 + (i / rayCount) * 0.08),
          points: [
            [cx + cosA * (baseR + 2), cy + sinA * (baseR + 2)],
            [cx + cosA * (tipR * 0.84) + nx * rayBend * 0.5, cy + sinA * (tipR * 0.84) + ny * rayBend * 0.5]
          ],
          taper: [0.9, 0.2],
          stroke: PALETTE.goldCore,
          strokeWidth: clamp(1.1 * sc, 0.68, 1.4),
          opacity: 0.78,
          material: 'gold',
          carve: 0.35,
          inkRole: 'detail'
        });
      }
    }

    b.addPolygon({
      id: 'sun_outer_disc',
      z: zAt(0.56),
      points: circlePolygon(cx, cy, rOuter, 44),
      spine: null,
      fill: PALETTE.gold,
      fill2: PALETTE.sunCoral,
      stroke: PALETTE.ink,
      strokeWidth: clamp(2.5 * sc, 1.7, 2.8),
      material: 'gold',
      inflate: 0.72,
      maxRadius: clamp(rOuter * 0.48, 8, 22),
      textureAngle: -0.6,
      inkRole: 'main'
    });

    b.addPolygon({
      id: 'sun_mid_ring',
      z: zAt(0.64),
      points: circlePolygon(cx, cy, rInner, 36),
      spine: null,
      fill: PALETTE.sunCoral,
      fill2: PALETTE.sunCoral2,
      stroke: PALETTE.goldHi,
      strokeWidth: clamp(1.3 * sc, 0.8, 1.6),
      material: 'flame',
      inflate: 0.56,
      maxRadius: clamp(rInner * 0.45, 7, 18),
      textureAngle: 0.4,
      inkRole: 'detail'
    });

    b.addPolygon({
      id: 'sun_inner_glow',
      z: zAt(0.72),
      points: circlePolygon(cx, cy, rInner * 0.72, 30),
      spine: null,
      fill: PALETTE.sunPeach,
      fill2: PALETTE.goldHi,
      stroke: null,
      strokeWidth: 0,
      material: 'gold',
      inflate: 0.44,
      maxRadius: clamp(rInner * 0.32, 6, 14),
      textureAngle: 0,
      inkRole: 'detail'
    });

    b.addPolygon({
      id: 'sun_center_core',
      z: zAt(0.80),
      points: circlePolygon(cx, cy, rCore, 24),
      spine: null,
      fill: PALETTE.goldCore,
      fill2: PALETTE.goldHi,
      stroke: PALETTE.sunCoral2,
      strokeWidth: clamp(1.4 * sc, 1.0, 1.8),
      material: 'gold',
      inflate: 0.54,
      maxRadius: clamp(rCore * 0.7, 5, 11),
      textureAngle: 0,
      inkRole: 'main'
    });

    var arcPts = [];
    for (var ai = 0; ai <= 6; ai++) {
      var ath = lerp(-2.45, -1.25, ai / 6);
      arcPts.push([cx + Math.cos(ath) * rInner * 0.84, cy + Math.sin(ath) * rInner * 0.84]);
    }
    b.addPolyline({
      id: 'sun_gloss_arc',
      z: zAt(0.88),
      points: arcPts,
      taper: [0.35, 0.35],
      stroke: PALETTE.white,
      strokeWidth: clamp(1.6 * sc, 0.9, 1.9),
      opacity: 0.82,
      material: 'gold',
      carve: 0.36,
      inkRole: 'detail'
    });

    var sparkAngles = [-0.75, 0.75, 2.38, -2.38];
    for (var sIdx = 0; sIdx < sparkAngles.length; sIdx++) {
      var sa = sparkAngles[sIdx];
      var sx = cx + Math.cos(sa) * rayRx * 0.92;
      var sy = cy + Math.sin(sa) * rayRy * 0.92;
      b.addPolygon({
        id: 'sun_sparkle_' + sIdx,
        z: zAt(0.92 + sIdx * 0.015),
        points: sparkleStarPolygon(sx, sy, clamp(5.2 * sc, 2.8, 5.8), clamp(1.6 * sc, 0.9, 1.8)),
        spine: null,
        fill: PALETTE.goldCore,
        fill2: PALETTE.goldHi,
        opacity: 0.86,
        stroke: null,
        strokeWidth: 0,
        material: 'gold',
        inflate: 0.25,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'glow'
      });
    }
  }

  /* 6.6 曲線羽根ジェネレータ（featherPlume） */
  function featherPlume(b, opts) {
    opts = opts || {};
    var idPfx = opts.idPrefix || 'plume';
    var z0 = opts.zBase !== undefined ? opts.zBase : 0.14;
    var zSpan = opts.zSpan !== undefined ? opts.zSpan : 0.24;
    function zAt(f) { return round2(clamp(z0 + zSpan * f, 0, 1)); }

    var shaftCtrl = opts.shaftCtrl || [
      [84.5, 12.0, 1.4],
      [108.0, 24.0, 2.1],
      [119.5, 48.0, 2.4],
      [121.0, 72.0, 2.2],
      [121.0, 90.0, 1.7]
    ];
    var widthL = opts.widthL !== undefined ? opts.widthL : 22.0;
    var widthR = opts.widthR !== undefined ? opts.widthR : 5.5;
    var notchesL = opts.notchesL || [0.34, 0.68];
    var notchesR = opts.notchesR || [];
    var vaneEndT = opts.vaneEndT !== undefined ? opts.vaneEndT : 0.84;
    var barbCount = opts.barbCount || 6;
    var sc = opts.scale !== undefined ? opts.scale : 1.0;

    var fill = opts.fill || PALETTE.featherSky;
    var fill2 = opts.fill2 || PALETTE.featherSky2;
    var shadeFill = opts.shadeFill || PALETTE.birdHi;
    var barbStroke = opts.barbStroke || PALETTE.birdBlue2;
    var strokeW = opts.strokeWidth !== undefined ? opts.strokeWidth : 1.85;

    var sampled = sampleOpenSpline(shaftCtrl, 6);
    var n = sampled.length;
    var tangents = [];
    var screenLeftNormals = [];
    for (var i = 0; i < n; i++) {
      var prev = sampled[Math.max(0, i - 1)];
      var next = sampled[Math.min(n - 1, i + 1)];
      var tx = next[0] - prev[0];
      var ty = next[1] - prev[1];
      var len = Math.hypot(tx, ty) || 1;
      tx /= len;
      ty /= len;
      tangents.push([tx, ty]);
      screenLeftNormals.push([-ty, tx]);
    }

    function notchMod(u, notches) {
      var m = 1;
      for (var k = 0; k < notches.length; k++) {
        var d = (u - notches[k]) / 0.044;
        m *= 1 - 0.26 * Math.exp(-d * d);
      }
      return Math.max(0.45, m);
    }

    var leftEdge = [];
    var rightEdge = [];
    var vaneSamples = Math.max(12, Math.floor(n * vaneEndT));
    for (var j = 0; j <= vaneSamples; j++) {
      var idx = Math.min(n - 1, Math.round((j / vaneSamples) * (n - 1) * vaneEndT));
      var u = j / vaneSamples;
      var p = sampled[idx];
      var nL = screenLeftNormals[idx];
      var env = Math.sin(Math.pow(clamp(u, 0, 1), 0.72) * Math.PI);
      if (j === 0 || j === vaneSamples) env = 0.04;

      var wL = widthL * env * notchMod(u, notchesL);
      var wR = widthR * env * notchMod(u, notchesR);
      leftEdge.push([p[0] + nL[0] * wL, p[1] + nL[1] * wL]);
      rightEdge.push([p[0] - nL[0] * wR, p[1] - nL[1] * wR]);
    }
    rightEdge.reverse();
    b.addPolygon({
      id: idPfx + '_vane',
      z: zAt(0.10),
      points: leftEdge.concat(rightEdge),
      spine: null,
      fill: fill,
      fill2: fill2,
      stroke: PALETTE.ink,
      strokeWidth: strokeW,
      material: 'feather',
      inflate: 0.46,
      maxRadius: clamp(widthL * 0.55, 6, 16),
      textureAngle: -1.15,
      inkRole: 'main'
    });

    var innerL = [];
    var innerR = [];
    for (var sIdx = 2; sIdx <= vaneSamples - 2; sIdx++) {
      var i2 = Math.min(n - 1, Math.round((sIdx / vaneSamples) * (n - 1) * vaneEndT));
      var u2 = sIdx / vaneSamples;
      var p2 = sampled[i2];
      var nl2 = screenLeftNormals[i2];
      var env2 = Math.sin(Math.pow(clamp(u2, 0, 1), 0.75) * Math.PI);
      innerL.push([p2[0] + nl2[0] * widthL * 0.56 * env2, p2[1] + nl2[1] * widthL * 0.56 * env2]);
      innerR.push([p2[0] + nl2[0] * widthL * 0.08 * env2, p2[1] + nl2[1] * widthL * 0.08 * env2]);
    }
    innerR.reverse();
    if (innerL.length >= 4) {
      b.addPolygon({
        id: idPfx + '_shade',
        z: zAt(0.24),
        points: innerL.concat(innerR),
        spine: null,
        fill: shadeFill,
        fill2: fill,
        opacity: 0.42,
        stroke: null,
        strokeWidth: 0,
        material: 'feather',
        inflate: 0.22,
        maxRadius: 8,
        textureAngle: -1.15,
        inkRole: 'detail'
      });
    }

    for (var bi = 0; bi < barbCount; bi++) {
      var ub = lerp(0.18, 0.80, bi / Math.max(1, barbCount - 1));
      var bIdx = Math.min(n - 1, Math.round(ub * (n - 1) * vaneEndT));
      var bp = sampled[bIdx];
      var bt = tangents[bIdx];
      var bn = screenLeftNormals[bIdx];
      var bEnv = Math.sin(Math.pow(ub, 0.72) * Math.PI);
      var bLen = widthL * bEnv * 0.84;
      var dirX = bn[0] * 0.90 - bt[0] * 0.44;
      var dirY = bn[1] * 0.90 - bt[1] * 0.44;
      var dLen = Math.hypot(dirX, dirY) || 1;
      dirX /= dLen;
      dirY /= dLen;
      var isMajorBarb = (bi === 1 || bi === barbCount - 2);
      b.addPolyline({
        id: idPfx + '_barb_' + bi,
        z: zAt(0.36 + (bi / Math.max(1, barbCount)) * 0.24),
        points: [
          [bp[0] + bn[0] * 1.0, bp[1] + bn[1] * 1.0],
          [bp[0] + dirX * bLen * 0.55, bp[1] + dirY * bLen * 0.55],
          [bp[0] + dirX * bLen, bp[1] + dirY * bLen]
        ],
        taper: [0.9, 0.22],
        stroke: barbStroke,
        strokeWidth: (isMajorBarb ? 1.45 : 0.95) * sc,
        opacity: isMajorBarb ? 0.88 : 0.64,
        material: 'feather',
        carve: -0.35,
        inkRole: isMajorBarb ? 'main' : 'detail'
      });
    }

    var shaftRib = ribbonFromSpine(shaftCtrl, {
      samplesPerSeg: 5,
      capStart: 'pointed',
      capEnd: 'round',
      tipStartLen: 2.0 * sc
    });
    b.addPolygon({
      id: idPfx + '_shaft',
      z: zAt(0.76),
      points: shaftRib.points,
      spine: shaftRib.spine,
      fill: PALETTE.featherShaft,
      fill2: fill2,
      stroke: PALETTE.ink,
      strokeWidth: clamp(1.55 * sc, 1.1, 2.0),
      material: 'feather',
      inflate: 0.42,
      maxRadius: 6,
      textureAngle: 1.4,
      inkRole: 'main'
    });
  }

  /* 6.7 左向き小鳥リグ（birdSideRig） */
  function birdSideRig(b) {
    var tailMain = ribbonFromSpine([
      [104.5, 114.0, 5.2],
      [100.5, 138.0, 5.8],
      [101.2, 156.0, 4.8],
      [106.8, 173.0, 2.2]
    ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 3.0 });
    b.addPolygon({
      id: 'tail_main', z: 0.12, points: tailMain.points, spine: tailMain.spine,
      fill: PALETTE.birdWing, fill2: PALETTE.birdWing2, stroke: PALETTE.ink, strokeWidth: 2.2,
      material: 'feather', inflate: 0.44, maxRadius: 9, textureAngle: 1.52, inkRole: 'main'
    });

    var tailSub = ribbonFromSpine([
      [108.5, 116.0, 4.2], [106.0, 140.0, 4.2], [110.2, 162.0, 2.4]
    ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.4 });
    b.addPolygon({
      id: 'tail_sub', z: 0.15, points: tailSub.points, spine: null,
      fill: PALETTE.birdBlue, fill2: PALETTE.birdWing, stroke: PALETTE.ink, strokeWidth: 1.7,
      material: 'feather', inflate: 0.36, maxRadius: 7, textureAngle: 1.55, inkRole: 'detail'
    });

    var legFront = ribbonFromSpine([
      [102.0, 116.0, 2.4], [103.5, 132.0, 2.1], [105.4, 144.4, 1.9]
    ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
    b.addPolygon({
      id: 'leg_front', z: 0.24, points: legFront.points, spine: legFront.spine,
      fill: PALETTE.beak, fill2: PALETTE.beak2, stroke: PALETTE.ink, strokeWidth: 1.8,
      material: 'beak', inflate: 0.42, maxRadius: 6, textureAngle: 1.57, inkRole: 'main'
    });

    var toeRight = ribbonFromSpine([
      [105.4, 144.4, 1.8], [113.8, 148.6, 1.4], [119.6, 154.6, 1.0]
    ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.0 });
    b.addPolygon({
      id: 'toe_right', z: 0.26, points: toeRight.points, spine: toeRight.spine,
      fill: PALETTE.beak, fill2: PALETTE.beak2, stroke: PALETTE.ink, strokeWidth: 1.6,
      material: 'beak', inflate: 0.34, maxRadius: 5, textureAngle: 0.52, inkRole: 'main'
    });

    var toeLeft = ribbonFromSpine([
      [104.8, 144.4, 1.6], [97.8, 146.4, 1.3], [92.0, 148.6, 0.9]
    ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'pointed', tipEndLen: 1.8 });
    b.addPolygon({
      id: 'toe_left', z: 0.28, points: toeLeft.points, spine: toeLeft.spine,
      fill: PALETTE.beak, fill2: PALETTE.beak2, stroke: PALETTE.ink, strokeWidth: 1.5,
      material: 'beak', inflate: 0.32, maxRadius: 4, textureAngle: 2.55, inkRole: 'main'
    });

    b.addPolygon({
      id: 'bird_body', z: 0.38,
      points: sampleClosedSpline([
        [93.2, 57.5], [121.5, 58.0], [131.0, 82.0], [129.0, 112.0],
        [113.0, 123.0], [96.5, 116.5], [86.2, 94.0], [88.2, 73.0]
      ], 5),
      spine: [[105.0, 62.0, 9.5], [104.0, 88.0, 13.0], [108.0, 114.0, 9.0]],
      fill: PALETTE.birdBlue, fill2: PALETTE.birdBlue2, stroke: PALETTE.ink, strokeWidth: 2.4,
      material: 'feather', inflate: 0.74, maxRadius: 18, textureAngle: 1.25, inkRole: 'main'
    });

    b.addPolygon({
      id: 'bird_belly', z: 0.42,
      points: sampleClosedSpline([[93.0, 69.0], [104.5, 75.0], [109.0, 96.0], [106.5, 114.5], [97.0, 114.0], [88.0, 94.0]], 4),
      spine: null, fill: PALETTE.birdBelly, fill2: PALETTE.birdBelly2, opacity: 0.94,
      stroke: null, strokeWidth: 0, material: 'feather', inflate: 0.42, maxRadius: 12, textureAngle: 1.45, inkRole: 'detail'
    });

    b.addPolygon({
      id: 'bird_head', z: 0.50,
      points: sampleClosedSpline([
        [96.2, 24.6], [113.5, 30.8], [123.6, 48.0], [121.5, 62.0],
        [105.0, 64.5], [92.0, 58.0], [81.8, 49.0], [79.2, 39.2], [85.2, 29.0]
      ], 5),
      spine: [[96.5, 29.5, 8.5], [103.5, 44.5, 11.5], [109.0, 58.0, 8.5]],
      fill: PALETTE.birdCrown, fill2: PALETTE.birdCrown2, stroke: PALETTE.ink, strokeWidth: 2.3,
      material: 'feather', inflate: 0.72, maxRadius: 15, textureAngle: 0.52, inkRole: 'main'
    });

    b.addPolygon({
      id: 'beak_upper', z: 0.59,
      points: sampleClosedSpline([[60.2, 44.1], [70.0, 39.8], [81.5, 38.6], [82.8, 44.8], [70.5, 45.2]], 4),
      spine: [[61.2, 44.1, 1.5], [72.5, 42.4, 2.8], [81.5, 42.0, 3.2]],
      fill: PALETTE.beak, fill2: PALETTE.beak2, stroke: PALETTE.ink, strokeWidth: 2.0,
      material: 'beak', inflate: 0.46, maxRadius: 6, textureAngle: -0.1, inkRole: 'main'
    });

    b.addPolygon({
      id: 'eye_ring', z: 0.64, points: ellipsePolygon(96.0, 44.0, 6.4, 6.0, 0, 24), spine: null,
      fill: PALETTE.white, fill2: PALETTE.birdBelly2, stroke: PALETTE.ink, strokeWidth: 1.5,
      material: 'feather', inflate: 0.28, maxRadius: 6, textureAngle: 0, inkRole: 'detail'
    });
    b.addPolygon({
      id: 'eye_pupil', z: 0.67, points: circlePolygon(95.4, 43.8, 3.8, 20), spine: null,
      fill: PALETTE.hair2, fill2: PALETTE.ink, stroke: null, strokeWidth: 0,
      material: 'hair', inflate: 0.42, maxRadius: 5, textureAngle: 0, inkRole: 'main'
    });
    b.addPolygon({
      id: 'eye_glint', z: 0.70, points: circlePolygon(94.1, 42.3, 1.35, 16), spine: null,
      fill: PALETTE.white, fill2: PALETTE.white, stroke: null, strokeWidth: 0,
      material: 'feather', inflate: 0.12, maxRadius: 4, textureAngle: 0, inkRole: 'detail'
    });

    var wingPrimary = ribbonFromSpine([
      [118.0, 72.0, 8.6], [130.5, 96.0, 9.2], [134.8, 121.0, 7.6], [133.2, 139.0, 4.4], [131.6, 150.2, 1.8]
    ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.5 });
    b.addPolygon({
      id: 'wing_primary', z: 0.74, points: wingPrimary.points, spine: wingPrimary.spine,
      fill: PALETTE.birdWing, fill2: PALETTE.birdWing2, stroke: PALETTE.ink, strokeWidth: 2.3,
      material: 'feather', inflate: 0.62, maxRadius: 13, textureAngle: 1.32, inkRole: 'main'
    });
  }

  /* ==========================================================================
   * 7. 部品・文字レジストリ ＆ バリデータ
   * ========================================================================== */
  var partRegistry = Object.create(null);
  var charRegistry = Object.create(null);
  var charOrder = [];

  function normalizeSceneResult(raw, key, meta) {
    if (Array.isArray(raw)) {
      var sorted = sortShapesByZ(raw);
      return {
        key: key,
        width: 200,
        height: 200,
        inkBBox: computeSceneInkBBox(sorted),
        dslSource: (meta && meta.dslSource) || '',
        dslBytes: (meta && meta.dslSource) ? utf8ByteLength(meta.dslSource) : 0,
        shapes: sorted
      };
    }
    if (raw && typeof raw === 'object' && Array.isArray(raw.shapes)) {
      var sorted2 = sortShapesByZ(raw.shapes);
      var src = typeof raw.dslSource === 'string' ? raw.dslSource : ((meta && meta.dslSource) || '');
      return {
        key: raw.key || key,
        width: 200,
        height: 200,
        inkBBox: raw.inkBBox || computeSceneInkBBox(sorted2),
        dslSource: src,
        dslBytes: utf8ByteLength(src),
        shapes: sorted2
      };
    }
    throw new Error('無効な SceneDoc 生成結果: ' + String(key));
  }

  function registerPart(partKey, builderFn) {
    if (typeof partKey !== 'string' || !partKey) {
      throw new Error('partKey は空でない文字列である必要があります');
    }
    if (typeof builderFn !== 'function') {
      throw new Error('registerPart の builderFn は関数である必要があります: ' + partKey);
    }
    partRegistry[partKey] = builderFn;
  }

  function hasPart(partKey) {
    return typeof partKey === 'string' && Object.prototype.hasOwnProperty.call(partRegistry, partKey);
  }

  function listParts() {
    return Object.keys(partRegistry);
  }

  function buildPart(partKey, opts) {
    if (!hasPart(partKey)) {
      throw new Error('未登録の部品キーです: ' + String(partKey));
    }
    var raw = partRegistry[partKey](opts || {});
    return normalizeSceneResult(raw, partKey, null);
  }

  function registerChar(char, spec) {
    if (typeof char !== 'string' || !char) {
      throw new Error('char は空でない文字列である必要があります');
    }
    var normalized = typeof spec === 'function' ? { build: spec } : spec;
    if (!normalized || (typeof normalized.build !== 'function' && typeof normalized.phonoParts !== 'function')) {
      throw new Error('registerChar には build または phonoParts 関数が必要です: ' + char);
    }
    if (!Object.prototype.hasOwnProperty.call(charRegistry, char)) {
      charOrder.push(char);
    }
    charRegistry[char] = {
      char: char,
      build: typeof normalized.build === 'function' ? normalized.build : null,
      phonoParts: typeof normalized.phonoParts === 'function' ? normalized.phonoParts : null,
      meta: normalized.meta ? Object.assign({}, normalized.meta) : {}
    };
  }

  function hasChar(char) {
    return typeof char === 'string' && Object.prototype.hasOwnProperty.call(charRegistry, char);
  }

  function listChars() {
    return charOrder.slice();
  }

  function getCharMeta(char) {
    if (!hasChar(char)) return null;
    return Object.assign({}, charRegistry[char].meta);
  }

  function buildPhonoPartScenes(char, opts) {
    if (!hasChar(char)) return null;
    var entry = charRegistry[char];
    if (!entry.phonoParts) return null;
    var rawList = entry.phonoParts(opts || {});
    if (!Array.isArray(rawList) || rawList.length === 0) return null;

    var out = [];
    for (var i = 0; i < rawList.length; i++) {
      var item = rawList[i];
      if (!item || typeof item !== 'object') {
        throw new Error(char + ': phonoParts[' + i + '] が不正です');
      }
      var partKey = item.part || item.radical || (item.role || ('part' + i));
      var scene = normalizeSceneResult(item.scene, partKey, entry.meta);
      var box = item.box && typeof item.box === 'object'
        ? { x: Number(item.box.x) || 0, y: Number(item.box.y) || 0, w: Number(item.box.w) || 200, h: Number(item.box.h) || 200 }
        : { x: 0, y: 0, w: 200, h: 200 };
      out.push({
        role: item.role === 'phonetic' ? 'phonetic' : 'semantic',
        part: partKey,
        radical: partKey,
        box: box,
        scene: scene
      });
    }
    return out;
  }

  function buildScene(char, opts) {
    if (!hasChar(char)) {
      throw new Error('未登録の文字キーです: ' + String(char));
    }
    var entry = charRegistry[char];
    if (entry.phonoParts) {
      var parts = buildPhonoPartScenes(char, opts);
      var scenes = parts.map(function (p) { return p.scene; });
      return mergeScenes(scenes, { key: char, dslSource: (entry.meta && entry.meta.dslSource) || '' });
    }
    var raw = entry.build(opts || {});
    return normalizeSceneResult(raw, char, entry.meta);
  }

  function validateChar(char) {
    assertCond(hasChar(char), '未登録文字の検証要求: ' + String(char));
    var parts = buildPhonoPartScenes(char);
    if (parts) {
      for (var i = 0; i < parts.length; i++) {
        validateScene(parts[i].scene, char + '/part[' + i + ':' + parts[i].part + ']');
      }
    }
    var doc = buildScene(char);
    var stats = validateScene(doc, char);
    var bb = doc.inkBBox;
    return {
      char: char,
      isPhonoParts: Boolean(parts),
      shapes: doc.shapes.length,
      polygons: stats.polyCount,
      polylines: stats.lineCount,
      maxPolyPts: stats.maxPolyPts,
      maxLinePts: stats.maxLinePts,
      inkBBox: bb.x + ',' + bb.y + ' ' + bb.w + 'x' + bb.h
    };
  }

  function validateAll(chars) {
    var targets = Array.isArray(chars) ? chars : listChars();
    var summary = [];
    for (var i = 0; i < targets.length; i++) {
      summary.push(validateChar(targets[i]));
    }
    return summary;
  }

  /* 共通パーツの初期登録（亻・日） */
  registerPart('亻', function (opts) {
    var b = createBuilder('nin_');
    humanSideRig(b, Object.assign({ cx: 102, topY: 24, footY: 178, slim: 1.0, resting: false, zBase: 0.06, zSpan: 0.88 }, opts || {}));
    return b.shapes;
  });

  registerPart('日', function (opts) {
    var b = createBuilder('nichi_');
    sunRig(b, Object.assign({ cx: 100, cy: 100, rOuter: 44, rInner: 34.3, rCore: 15.8, rayRx: 82, rayRy: 82, rayCount: 12, zBase: 0.04, zSpan: 0.90 }, opts || {}));
    return b.shapes;
  });

  /* ==========================================================================
   * 8. 画風状態管理 ＆ LRU キャッシュ付きレンダラ
   * ========================================================================== */
  var activeStyleOverride = null;
  var styleListeners = [];
  var canRenderCached = null;
  var engineInitState = Object.create(null);
  var stage0Cache = new Map();
  var thumbCache = new Map();

  function isValidStyleId(styleId) {
    return typeof styleId === 'string' && Object.prototype.hasOwnProperty.call(STYLE_BY_ID, styleId);
  }

  function readQueryStyleId() {
    try {
      if (typeof window !== 'undefined' && window.location && typeof window.location.search === 'string') {
        var params = new URLSearchParams(window.location.search);
        var q = params.get('style');
        if (isValidStyleId(q)) return q;
      }
    } catch (e) { /* ignore */ }
    return null;
  }

  function readStoredStyleId() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        var saved = window.localStorage.getItem(STYLE_STORAGE_KEY);
        if (isValidStyleId(saved)) return saved;
      }
    } catch (e) { /* ignore */ }
    return null;
  }

  function getActiveStyleId() {
    if (activeStyleOverride && isValidStyleId(activeStyleOverride)) {
      return activeStyleOverride;
    }
    var fromQuery = readQueryStyleId();
    if (fromQuery) return fromQuery;
    var fromStorage = readStoredStyleId();
    if (fromStorage) return fromStorage;
    return DEFAULT_STYLE_ID;
  }

  function getStyleMeta(styleId) {
    var id = isValidStyleId(styleId) ? styleId : getActiveStyleId();
    return STYLE_BY_ID[id] || STYLES[0];
  }

  function setActiveStyleId(styleId) {
    if (!isValidStyleId(styleId)) return getActiveStyleId();
    var prev = getActiveStyleId();
    activeStyleOverride = styleId;
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(STYLE_STORAGE_KEY, styleId);
      }
    } catch (e) { /* ignore */ }

    if (prev !== styleId) {
      for (var i = 0; i < styleListeners.length; i++) {
        try {
          styleListeners[i](styleId, prev);
        } catch (err) { /* ignore */ }
      }
      try {
        if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
          window.dispatchEvent(new CustomEvent('app17-art-style-change', { detail: { styleId: styleId } }));
        }
      } catch (e2) { /* ignore */ }
    }
    return styleId;
  }

  function onStyleChange(listener) {
    if (typeof listener !== 'function') return;
    if (styleListeners.indexOf(listener) < 0) styleListeners.push(listener);
  }

  function offStyleChange(listener) {
    var idx = styleListeners.indexOf(listener);
    if (idx >= 0) styleListeners.splice(idx, 1);
  }

  function canRender() {
    if (canRenderCached !== null) return canRenderCached;
    try {
      if (typeof document === 'undefined' || typeof document.createElement !== 'function') {
        canRenderCached = false;
        return false;
      }
      var c = document.createElement('canvas');
      if (!c || typeof c.getContext !== 'function' || typeof c.toDataURL !== 'function') {
        canRenderCached = false;
        return false;
      }
      var ctx = c.getContext('2d');
      canRenderCached = Boolean(ctx);
      return canRenderCached;
    } catch (e) {
      canRenderCached = false;
      return false;
    }
  }

  function lookupRawEngine(styleId) {
    var g = (typeof window !== 'undefined' && window) || (typeof globalThis !== 'undefined' && globalThis) || null;
    if (!g) return null;
    var map = g.App17StyleEngines || null;
    if (map && map[styleId]) return map[styleId];
    if (styleId === 'watercolor' && g.App17WatercolorEngine) return g.App17WatercolorEngine;
    if (styleId === 'sumie' && g.App17StyleSumieEngine) return g.App17StyleSumieEngine;
    if (styleId === 'woodblock' && g.App17StyleWoodblockEngine) return g.App17StyleWoodblockEngine;
    if (styleId === 'colored_pencil' && g.App17StylePencilEngine) return g.App17StylePencilEngine;
    if (styleId === 'botanical_pen' && g.App17StyleBotanicalEngine) return g.App17StyleBotanicalEngine;
    if (styleId === 'chigirie' && g.App17StyleChigirieEngine) return g.App17StyleChigirieEngine;
    if (styleId === 'ancient_mural' && g.App17StyleMuralEngine) return g.App17StyleMuralEngine;
    if (styleId === 'clay_25d' && (g.App17ClayWebGLEngine || g.App17ClayEngine)) return g.App17ClayWebGLEngine || g.App17ClayEngine;
    return null;
  }

  function ensureStyleEngine(styleId, size) {
    var targetId = isValidStyleId(styleId) ? styleId : DEFAULT_STYLE_ID;
    var eng = lookupRawEngine(targetId);
    if (!eng || typeof eng.renderScene !== 'function') {
      if (targetId !== DEFAULT_STYLE_ID) return ensureStyleEngine(DEFAULT_STYLE_ID, size);
      return null;
    }

    if (engineInitState[targetId] === false) {
      if (targetId !== DEFAULT_STYLE_ID) return ensureStyleEngine(DEFAULT_STYLE_ID, size);
      return null;
    }

    if (engineInitState[targetId] !== true) {
      try {
        var initOpts = targetId === 'clay_25d' ? { size: size || 512 } : {};
        var res = typeof eng.init === 'function' ? eng.init(initOpts) : { ok: true };
        var ok = res ? (res.ok !== false) : true;
        engineInitState[targetId] = ok;
        if (!ok) {
          if (targetId !== DEFAULT_STYLE_ID) return ensureStyleEngine(DEFAULT_STYLE_ID, size);
          return null;
        }
      } catch (err) {
        engineInitState[targetId] = false;
        if (targetId !== DEFAULT_STYLE_ID) return ensureStyleEngine(DEFAULT_STYLE_ID, size);
        return null;
      }
    }

    return { styleId: targetId, engine: eng };
  }

  function lruGet(map, key) {
    if (!map.has(key)) return undefined;
    var val = map.get(key);
    map.delete(key);
    map.set(key, val);
    return val;
  }

  function lruSet(map, key, val, limit) {
    if (map.has(key)) map.delete(key);
    map.set(key, val);
    while (map.size > limit) {
      var oldest = map.keys().next().value;
      map.delete(oldest);
    }
  }

  function unionBBoxes(boxes) {
    var minX = Infinity;
    var minY = Infinity;
    var maxX = -Infinity;
    var maxY = -Infinity;
    for (var i = 0; i < boxes.length; i++) {
      var b = boxes[i];
      if (!b || !isFinite(b.x) || !isFinite(b.y) || !isFinite(b.w) || !isFinite(b.h)) continue;
      if (b.x < minX) minX = b.x;
      if (b.y < minY) minY = b.y;
      if (b.x + b.w > maxX) maxX = b.x + b.w;
      if (b.y + b.h > maxY) maxY = b.y + b.h;
    }
    if (!isFinite(minX)) return { x: 18, y: 16, w: 164, h: 168 };
    return {
      x: round2(minX),
      y: round2(minY),
      w: round2(maxX - minX),
      h: round2(maxY - minY)
    };
  }

  function renderStage0(char, opts) {
    if (!canRender() || !hasChar(char)) return null;
    opts = opts || {};
    var reqStyleId = isValidStyleId(opts.styleId) ? opts.styleId : getActiveStyleId();
    var size = clamp(Math.round(Number(opts.size) || 512), 64, 1024);

    var resolved = ensureStyleEngine(reqStyleId, size);
    if (!resolved) return null;

    var effStyleId = resolved.styleId;
    var eng = resolved.engine;
    var cacheKey = effStyleId + ':' + char + ':' + size;
    var cached = lruGet(stage0Cache, cacheKey);
    if (cached) return cached;

    try {
      var phonoParts = buildPhonoPartScenes(char);
      var result;
      if (phonoParts && phonoParts.length > 0) {
        var renderedParts = [];
        var boxes = [];
        for (var i = 0; i < phonoParts.length; i++) {
          var part = phonoParts[i];
          var r = eng.renderScene(part.scene, { size: size, exportDataUrl: true });
          var bb = (r && r.inkBBox) || part.scene.inkBBox;
          boxes.push(bb);
          renderedParts.push({
            role: part.role,
            part: part.part,
            colorDataUrl: r.colorDataUrl,
            inkDataUrl: r.inkDataUrl,
            inkBBox: bb
          });
        }
        result = {
          isPhonoParts: true,
          styleId: effStyleId,
          parts: renderedParts,
          inkBBox: unionBBoxes(boxes)
        };
      } else {
        var doc = buildScene(char);
        var single = eng.renderScene(doc, { size: size, exportDataUrl: true });
        result = {
          isPhonoParts: false,
          styleId: effStyleId,
          colorDataUrl: single.colorDataUrl,
          inkDataUrl: single.inkDataUrl,
          inkBBox: (single && single.inkBBox) || doc.inkBBox
        };
      }
      lruSet(stage0Cache, cacheKey, result, STAGE0_CACHE_LIMIT);
      return result;
    } catch (err) {
      if (effStyleId !== DEFAULT_STYLE_ID) {
        engineInitState[effStyleId] = false;
        return renderStage0(char, { styleId: DEFAULT_STYLE_ID, size: size });
      }
      return null;
    }
  }

  function renderThumbnailCanvas(char, styleId, size) {
    if (!canRender()) return null;
    var targetChar = hasChar(char) ? char : (hasChar('木') ? '木' : listChars()[0]);
    if (!targetChar) return null;
    var reqStyleId = isValidStyleId(styleId) ? styleId : getActiveStyleId();
    var thumbSize = clamp(Math.round(Number(size) || 128), 48, 256);

    var resolved = ensureStyleEngine(reqStyleId, thumbSize);
    if (!resolved) return null;

    var effStyleId = resolved.styleId;
    var eng = resolved.engine;
    var cacheKey = effStyleId + ':' + targetChar + ':' + thumbSize;
    var cached = lruGet(thumbCache, cacheKey);
    if (cached) return cached;

    try {
      var doc = buildScene(targetChar);
      var r = eng.renderScene(doc, { size: thumbSize, exportDataUrl: false });
      if (!r || !r.colorCanvas) return null;
      lruSet(thumbCache, cacheKey, r.colorCanvas, THUMB_CACHE_LIMIT);
      return r.colorCanvas;
    } catch (err) {
      if (effStyleId !== DEFAULT_STYLE_ID) {
        engineInitState[effStyleId] = false;
        return renderThumbnailCanvas(targetChar, DEFAULT_STYLE_ID, thumbSize);
      }
      return null;
    }
  }

  function clearCache() {
    stage0Cache.clear();
    thumbCache.clear();
  }

  /* ==========================================================================
   * 9. 公開 API
   * ========================================================================== */
  var geom = {
    makeRng: makeRng,
    clamp: clamp,
    lerp: lerp,
    round2: round2,
    dist: dist,
    signedArea: signedArea,
    hasSelfIntersection: hasSelfIntersection,
    untanglePolygon: untanglePolygon,
    sortShapesByZ: sortShapesByZ,
    sampleOpenSpline: sampleOpenSpline,
    sampleClosedSpline: sampleClosedSpline,
    normalizeClosedPolygon: normalizeClosedPolygon,
    normalizeOpenPolyline: normalizeOpenPolyline,
    ribbonFromSpine: ribbonFromSpine,
    organicBlob: organicBlob,
    circlePolygon: circlePolygon,
    ellipsePolygon: ellipsePolygon,
    roundedRectPolygon: roundedRectPolygon,
    arcBandPolygon: arcBandPolygon,
    leafPolygon: leafPolygon,
    teardropPolygon: teardropPolygon,
    sparkleStarPolygon: sparkleStarPolygon,
    createBuilder: createBuilder,
    transformShape: transformShape,
    transformScene: transformScene,
    mergeScenes: mergeScenes,
    computeSceneInkBBox: computeSceneInkBBox,
    validateScene: validateScene
  };

  var rigs = {
    treeRig: treeRig,
    foliageCrown: foliageCrown,
    flameRig: flameRig,
    humanSideRig: humanSideRig,
    sunRig: sunRig,
    featherPlume: featherPlume,
    birdSideRig: birdSideRig
  };

  var api = {
    STYLES: STYLES.slice(),
    DEFAULT_STYLE_ID: DEFAULT_STYLE_ID,
    PALETTE: PALETTE,
    PAL: PALETTE,
    geom: geom,
    rigs: rigs,
    createBuilder: createBuilder,
    registerPart: registerPart,
    hasPart: hasPart,
    listParts: listParts,
    buildPart: buildPart,
    registerChar: registerChar,
    hasChar: hasChar,
    listChars: listChars,
    getCharMeta: getCharMeta,
    buildScene: buildScene,
    buildPhonoPartScenes: buildPhonoPartScenes,
    validateChar: validateChar,
    validateAll: validateAll,
    getActiveStyleId: getActiveStyleId,
    getStyleMeta: getStyleMeta,
    setActiveStyleId: setActiveStyleId,
    onStyleChange: onStyleChange,
    offStyleChange: offStyleChange,
    canRender: canRender,
    renderStage0: renderStage0,
    renderThumbnailCanvas: renderThumbnailCanvas,
    clearCache: clearCache
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root && typeof root === 'object') {
    root.App17Procedural = api;
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
