/* ============================================================================
 * app17（漢字の成り立ち）次世代プロシージャル描画 共通造形 DSL ＆ 骨格リグ
 * ----------------------------------------------------------------------------
 * 原典は「Stage 1（直後の古文字：甲骨文・金文・部品古文字）の 200x200 骨格造形」と
 * 「公式の成り立ち解説文」の 2 つのみとし、現行 SVG には依存せず白紙から再設計した
 * 5 モチーフ（木・火・休・鳥・曜）＋ 4 部首（亻・日・羽・翟）の SceneDoc 生成器。
 *
 * - すべての座標は 200x200 論理空間を正本とする。
 * - PolygonShape は 16..96 点の自己交差なし閉多角形（WebGL2 uPoints[96] 制約準拠）。
 * - PolylineShape は 2..64 点の開ポリライン。
 * - ブラウザ（window.App17RigDSL）および Node（module.exports）両対応。
 * ============================================================================ */
(function (root) {
  'use strict';

  /* ==========================================================================
   * 1. 定数・列挙定義・和紙図鑑パレット
   * ========================================================================== */
  var MOTIF_KEYS = ['木', '火', '休', '鳥', '曜'];
  var PART_KEYS = ['亻', '日', '羽', '翟'];
  var ALL_KEYS = MOTIF_KEYS.concat(PART_KEYS);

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

  var PAL = {
    ink: '#3a332c',
    inkSoft: '#53473c',
    /* 木・土 */
    woodLight: '#b88252',
    woodMid: '#99663c',
    woodDark: '#684225',
    woodHi: '#dbb58a',
    earthShadow: '#7b6852',
    /* 葉 */
    leafDeep: '#3d6e40',
    leafDeep2: '#274b2b',
    leafMid: '#649e5f',
    leafMid2: '#3f7240',
    leafFresh: '#95ca7a',
    leafFresh2: '#5f9656',
    leafVein: '#325d35',
    /* 炎・火の粉 */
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
    /* 人物（休・亻） */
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
    /* 太陽・金 */
    gold: '#ebb846',
    gold2: '#b9811e',
    goldHi: '#fae39c',
    goldCore: '#fff8e0',
    sunCoral: '#e6643f',
    sunCoral2: '#b53d1f',
    sunPeach: '#f7b28f',
    sunPeach2: '#e17a53',
    /* 小鳥（鳥） */
    birdCrown: '#3d7da4',
    birdCrown2: '#22506d',
    birdBlue: '#5fa8cf',
    birdBlue2: '#357194',
    birdWing: '#326d90',
    birdWing2: '#1d455e',
    birdBelly: '#fff6e8',
    birdBelly2: '#e4d5bd',
    birdHi: '#a7d3e9',
    /* キジ・羽（翟・羽） */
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
    beak: '#edb844',
    beak2: '#b07b1c',
    white: '#ffffff'
  };

  /* ==========================================================================
   * 2. 決定論的乱数・基本数学・UTF-8 計測・自己交差検証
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

  /* 万一の自己交差を 2-opt で解きほぐす安全網 */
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

  /* 閉多角形の正規化（16..96 点・重複終点なし・時計回り統一・自己交差防止） */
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

  /* 開ポリラインの正規化（2..64 点保証） */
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
   * 4. 高水準プリミティブ生成器（骨格リボン・ブロブ・葉・涙滴・羽根・星）
   * ========================================================================== */

  /* Catmull-Rom 骨格＋可変半径オフセットによるテーパー骨格リボン生成器 */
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

      /* 急カーブ内側での法線折り畳み（自己交差）を防止する曲率制限 */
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

  /* 高調波ノイズ付き有機ブロブ（星型領域保証で自己交差ゼロ） */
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

  /* 正円・楕円ポリゴン */
  function circlePolygon(cx, cy, rx, ry, count, rotDeg) {
    var rY = ry !== undefined ? ry : rx;
    var n = clamp(count || 32, 16, 64);
    var rot = (rotDeg || 0) * Math.PI / 180;
    var cR = Math.cos(rot);
    var sR = Math.sin(rot);
    var pts = [];
    for (var i = 0; i < n; i++) {
      var th = (Math.PI * 2 * i) / n;
      var lx = Math.cos(th) * rx;
      var ly = Math.sin(th) * rY;
      pts.push([cx + lx * cR - ly * sR, cy + lx * sR + ly * cR]);
    }
    return normalizeClosedPolygon(pts, 16, 96);
  }

  /* 有機的な個別リーフ（葉っぱ）ポリゴン */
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

  /* 涙滴型ポリゴン（火の粉・炎滴） */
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

  /* 柔らかな 4 芒星（きらめき） */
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

  /* 共通シェイプビルダー */
  function createBuilder(idPrefix) {
    var shapes = [];
    var idCount = {};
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
        stroke: spec.stroke === undefined ? PAL.ink : spec.stroke,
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
        stroke: spec.stroke || PAL.ink,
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
   * 5. 高水準モチーフ・骨格リグジェネレータ群（すべて Stage 1 古文字原典設計）
   * ========================================================================== */

  /* --------------------------------------------------------------------------
   * 5.1 樹木リグ（treeRig）
   * 甲骨文「木」・会意「休」の右木を共用生成。
   * 幹・左右非対称の上三叉主枝・大地へ張る下三叉根の骨格を主役（inkRole:'main'）
   * として明確に見せ、枝先に木漏れ日の隙間を残して小葉房と個別リーフを茂らせる。
   * -------------------------------------------------------------------------- */
  function treeRig(b, opts) {
    opts = opts || {};
    var seed = opts.seed || 701;
    var rng = makeRng(seed);
    var z0 = opts.zBase !== undefined ? opts.zBase : 0.04;
    var zSpan = opts.zSpan !== undefined ? opts.zSpan : 0.90;
    function zAt(f) { return round2(clamp(z0 + zSpan * f, 0, 1)); }

    var isCompact = Boolean(opts.compact);
    var s = isCompact ? 0.76 : 1.0;

    /* 骨格座標（既定は甲骨文「木」実測値: x:64.3..135.7, y:24.2..175.9）
     * 分岐部 (y≈76) から中央主梢先端へ向かって自然に細くテーパーする梢プロファイル */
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
      /* 左主枝からの二股小枝 */
      [[82.0, 56.0, 2.0], [72.5, 53.2, 1.35], [64.0, 54.6, 0.85]],
      [[76.8, 48.5, 1.7], [77.5, 38.5, 1.2], [79.5, 30.8, 0.8]],
      /* 中央主梢からの二股小枝（電柱感を消し生きた樹冠を支える） */
      [[94.0, 50.5, 2.0], [87.2, 41.0, 1.35], [82.8, 33.2, 0.85]],
      [[94.2, 44.0, 1.9], [102.5, 37.0, 1.3], [108.8, 32.0, 0.8]],
      /* 右主枝からの二股小枝 */
      [[112.5, 62.5, 2.1], [110.2, 50.0, 1.45], [107.8, 39.8, 0.85]],
      [[121.5, 52.0, 1.9], [129.0, 54.5, 1.3], [135.8, 57.6, 0.85]],
      [[126.5, 46.2, 1.6], [124.2, 36.2, 1.15], [122.0, 28.8, 0.8]]
    ];

    /* 1) 足元の柔らかな大地の土陰影（glow: 墨骨格と inkBBox から除外） */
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
      fill: PAL.earthShadow,
      fill2: PAL.woodDark,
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
      fill: PAL.leafDeep,
      fill2: PAL.earthShadow,
      opacity: 0.20,
      stroke: null,
      strokeWidth: 0,
      material: 'foliage',
      inflate: 0.12,
      maxRadius: 9,
      textureAngle: 0,
      inkRole: 'glow'
    });

    /* 2) 豊かな木漏れ日樹冠の奥葉・中間葉房（detail: 三叉Y字の分岐谷は透かしつつ伸びやかに茂らせる） */
    var foliageClusters = opts.foliageClusters || [
      /* 左樹冠群 */
      { cx: 68.0, cy: 36.5, rx: 13.4, ry: 9.8, rot: -22, tone: 'deep' },
      { cx: 79.2, cy: 35.2, rx: 12.2, ry: 9.0, rot: -12, tone: 'deep' },
      { cx: 65.5, cy: 52.0, rx: 10.6, ry: 7.8, rot: -14, tone: 'mid' },
      { cx: 76.2, cy: 45.8, rx: 10.2, ry: 7.4, rot: -18, tone: 'mid' },
      /* 中央主梢樹冠群 */
      { cx: 94.8, cy: 25.8, rx: 14.2, ry: 9.6, rot: -2, tone: 'deep' },
      { cx: 86.2, cy: 32.8, rx: 10.8, ry: 7.8, rot: -14, tone: 'mid' },
      { cx: 105.5, cy: 32.2, rx: 11.4, ry: 8.2, rot: 10, tone: 'deep' },
      { cx: 108.0, cy: 41.2, rx: 10.4, ry: 7.4, rot: 14, tone: 'mid' },
      /* 右樹冠群（左より高く広く伸びやかに張る） */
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
        fill: isDeep ? PAL.leafDeep : PAL.leafMid,
        fill2: isDeep ? PAL.leafDeep2 : PAL.leafMid2,
        opacity: 0.92,
        stroke: PAL.inkSoft,
        strokeWidth: 1.25 * s,
        material: 'foliage',
        inflate: 0.44,
        maxRadius: 9,
        textureAngle: cl.rot * Math.PI / 180,
        inkRole: 'detail'
      });
    }

    /* 3) 繊細な小枝（detail: 主枝より細く奥側に接続） */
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
        fill: PAL.woodMid,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 1.4 * s,
        material: 'wood',
        inflate: 0.38,
        maxRadius: 6,
        textureAngle: -0.4,
        inkRole: 'detail'
      });
    }

    /* 4) 主役の木部骨格：左右の根 → 左右の主枝 → 中央直立幹（すべて inkRole:'main', spine 付き） */
    var rootL = ribbonFromSpine(leftRootSpine, {
      samplesPerSeg: 5,
      capStart: 'round',
      capEnd: 'pointed',
      tipEndLen: 2.2 * s
    });
    b.addPolygon({
      id: 'root_left',
      z: zAt(0.36),
      points: rootL.points,
      spine: rootL.spine,
      fill: PAL.woodMid,
      fill2: PAL.woodDark,
      stroke: PAL.ink,
      strokeWidth: 2.2 * s,
      material: 'wood',
      inflate: 0.56,
      maxRadius: 10,
      textureAngle: 2.35,
      inkRole: 'main'
    });

    var rootR = ribbonFromSpine(rightRootSpine, {
      samplesPerSeg: 5,
      capStart: 'round',
      capEnd: 'pointed',
      tipEndLen: 2.0 * s
    });
    b.addPolygon({
      id: 'root_right',
      z: zAt(0.38),
      points: rootR.points,
      spine: rootR.spine,
      fill: PAL.woodMid,
      fill2: PAL.woodDark,
      stroke: PAL.ink,
      strokeWidth: 2.2 * s,
      material: 'wood',
      inflate: 0.56,
      maxRadius: 10,
      textureAngle: 0.72,
      inkRole: 'main'
    });

    var branchL = ribbonFromSpine(leftBranchSpine, {
      samplesPerSeg: 5,
      capStart: 'round',
      capEnd: 'pointed',
      tipEndLen: 2.4 * s
    });
    b.addPolygon({
      id: 'branch_left',
      z: zAt(0.42),
      points: branchL.points,
      spine: branchL.spine,
      fill: PAL.woodLight,
      fill2: PAL.woodDark,
      stroke: PAL.ink,
      strokeWidth: 2.2 * s,
      material: 'wood',
      inflate: 0.58,
      maxRadius: 10,
      textureAngle: -2.25,
      inkRole: 'main'
    });

    var branchR = ribbonFromSpine(rightBranchSpine, {
      samplesPerSeg: 5,
      capStart: 'round',
      capEnd: 'pointed',
      tipEndLen: 2.6 * s
    });
    b.addPolygon({
      id: 'branch_right',
      z: zAt(0.44),
      points: branchR.points,
      spine: branchR.spine,
      fill: PAL.woodLight,
      fill2: PAL.woodDark,
      stroke: PAL.ink,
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
      fill: PAL.woodLight,
      fill2: PAL.woodDark,
      stroke: PAL.ink,
      strokeWidth: 2.4 * s,
      material: 'wood',
      inflate: 0.68,
      maxRadius: 13,
      textureAngle: 1.59,
      inkRole: 'main'
    });

    /* 5) 樹皮の木目・節・光ハイライト筋（detail） */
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
      stroke: PAL.woodHi,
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
      stroke: PAL.woodDark,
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
      stroke: PAL.woodDark,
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
      stroke: PAL.woodHi,
      strokeWidth: 1.0 * s,
      opacity: 0.65,
      material: 'wood',
      carve: 0.28,
      inkRole: 'detail'
    });

    /* 6) 手前の瑞々しい個別リーフ群（detail: 枝先と副枝周りに木漏れ日を残して伸びやかに茂らせる） */
    var leaves = opts.leaves || [
      /* 左樹冠・小枝まわり */
      { x: 69.5, y: 38.5, len: 13.2, width: 7.2, angleDeg: -146, bend: -1.3, tone: 'fresh' },
      { x: 72.0, y: 39.5, len: 12.8, width: 6.8, angleDeg: -102, bend: 1.1, tone: 'mid' },
      { x: 68.5, y: 41.2, len: 11.5, width: 6.4, angleDeg: 170, bend: 1.0, tone: 'fresh' },
      { x: 79.0, y: 35.5, len: 12.4, width: 6.8, angleDeg: -118, bend: -1.1, tone: 'fresh' },
      { x: 81.2, y: 38.0, len: 11.2, width: 6.2, angleDeg: -62, bend: 0.9, tone: 'mid' },
      { x: 76.8, y: 46.5, len: 11.0, width: 6.0, angleDeg: -132, bend: -1.0, tone: 'fresh' },
      { x: 67.2, y: 53.5, len: 11.4, width: 6.2, angleDeg: -162, bend: -1.0, tone: 'mid' },
      { x: 73.5, y: 53.0, len: 10.6, width: 5.8, angleDeg: 142, bend: 0.9, tone: 'fresh' },
      /* 中央主梢まわり */
      { x: 94.0, y: 28.2, len: 12.4, width: 6.8, angleDeg: -136, bend: -1.1, tone: 'fresh' },
      { x: 95.0, y: 27.6, len: 10.6, width: 6.4, angleDeg: -84, bend: 0.8, tone: 'fresh' },
      { x: 96.2, y: 29.0, len: 12.4, width: 6.8, angleDeg: -34, bend: 1.0, tone: 'mid' },
      { x: 88.2, y: 34.5, len: 11.2, width: 6.2, angleDeg: -158, bend: -0.9, tone: 'mid' },
      { x: 104.5, y: 34.0, len: 12.0, width: 6.6, angleDeg: -56, bend: 1.0, tone: 'fresh' },
      { x: 108.0, y: 42.0, len: 11.8, width: 6.4, angleDeg: -86, bend: -0.9, tone: 'fresh' },
      { x: 109.5, y: 44.2, len: 10.8, width: 5.8, angleDeg: -26, bend: 0.9, tone: 'mid' },
      /* 右主枝・副枝まわり */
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
        fill: isFresh ? PAL.leafFresh : PAL.leafMid,
        fill2: isFresh ? PAL.leafFresh2 : PAL.leafMid2,
        opacity: 0.96,
        stroke: PAL.inkSoft,
        strokeWidth: 1.15 * s,
        material: 'foliage',
        inflate: 0.34,
        maxRadius: 6,
        textureAngle: lf.angleDeg * Math.PI / 180,
        inkRole: 'detail'
      });

      /* 主要な若葉に繊細な中央葉脈を刻む */
      if (li % 2 === 0) {
        var rad = lf.angleDeg * Math.PI / 180;
        var veinEnd = [
          lf.x + Math.cos(rad) * lf.len * 0.78,
          lf.y + Math.sin(rad) * lf.len * 0.78
        ];
        b.addPolyline({
          id: 'leaf_vein_' + li,
          z: zAt(0.90 + (li / Math.max(1, leaves.length)) * 0.08),
          points: [[lf.x + Math.cos(rad) * 1.4, lf.y + Math.sin(rad) * 1.4], veinEnd],
          taper: [0.85, 0.25],
          stroke: PAL.leafVein,
          strokeWidth: 0.72,
          opacity: 0.62,
          material: 'foliage',
          carve: -0.30,
          inkRole: 'detail'
        });
      }
    }

    void rng;
  }

  /* --------------------------------------------------------------------------
   * 5.2 炎と火の粉リグ（flameRig）
   * 甲骨文「火」（x:21.5..178.5, y:28.5..171.5）＋公式解説「もえあがる炎と、
   * ちる火の粉の形から生まれた字」のみを原典とする。薪（丸太）は一切描かない。
   * 丸底椀型ベース＋左右外側 2 大炎峰（中央峰より約 24px 高い）＋中央山型炎峰＋
   * 左右内炎舌の合流＋舞い上がる大小の火の粉。
   * -------------------------------------------------------------------------- */
  function flameRig(b, opts) {
    opts = opts || {};
    var seed = opts.seed || 202;

    /* 1) 背後の暖かな熱気オーラ（glow） */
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
      fill: PAL.flameGlow,
      fill2: PAL.flameOut,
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
      fill: PAL.flameIn,
      fill2: PAL.flameMid,
      opacity: 0.22,
      stroke: null,
      strokeWidth: 0,
      material: 'flame',
      inflate: 0.18,
      maxRadius: 22,
      textureAngle: -1.57,
      inkRole: 'glow'
    });

    /* 2) 甲骨文「火」一体型外炎シルエット（継ぎ目ゼロ・丸底椀＋左右2大炎峰＋中央山型炎峰）
     * 左外炎峰 (21.5, 32.4)、中央山型峰 (94.0, 54.4)、右外炎峰 (167.3, 28.5)、
     * 右中腹張り (178.0, 114.8)、丸底最下端 (90.5, 171.2) の一体輪郭（inkRole:'main'） */
    var outerFlamePts = sampleClosedSpline([
      [21.8, 32.6],   /* 左外大炎峰先端 */
      [38.5, 62.0],   /* 左峰内腹 */
      [53.0, 91.5],   /* 左内枝うねり */
      [66.5, 102.5],  /* 左合流谷 */
      [81.0, 77.5],   /* 中央左山腹 */
      [94.0, 54.4],   /* 中央山型炎峰頂点 */
      [108.5, 76.5],  /* 中央右山腹 */
      [123.5, 99.0],  /* 右合流谷 */
      [142.0, 82.0],  /* 右内枝うねり */
      [156.5, 58.0],  /* 右峰内腹 */
      [167.3, 28.6],  /* 右外大炎峰先端（全体最高点） */
      [175.8, 69.0],  /* 右壁上部 */
      [178.0, 114.6], /* 右中腹最右張り */
      [164.0, 146.5], /* 右下椀カーブ */
      [134.0, 165.5], /* 右底カーブ */
      [90.5, 171.2],  /* 丸底椀最下端 */
      [52.0, 161.5],  /* 左底カーブ */
      [30.5, 138.0],  /* 左下椀カーブ */
      [24.2, 101.0],  /* 左壁中腹 */
      [24.8, 64.0]    /* 左壁上部 */
    ], 4);
    b.addPolygon({
      id: 'flame_outer_silhouette',
      z: 0.16,
      points: outerFlamePts,
      spine: null,
      fill: PAL.flameOut,
      fill2: PAL.flameDeep2,
      stroke: PAL.ink,
      strokeWidth: 2.3,
      material: 'flame',
      inflate: 0.68,
      maxRadius: 24,
      textureAngle: -1.57,
      inkRole: 'main'
    });

    /* 3) 中炎一体型ポリゴン（朱橙：左右外峰と中央山型へ勢いよく燃え上がる三峰一体中炎） */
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
      fill: PAL.flameMid,
      fill2: PAL.flameMid2,
      opacity: 0.96,
      stroke: null,
      strokeWidth: 0,
      material: 'flame',
      inflate: 0.56,
      maxRadius: 20,
      textureAngle: -1.57,
      inkRole: 'detail'
    });

    /* 4) 内炎一体型ポリゴン（山吹・黄金：椀の懐から三峰へうねり上がる高温炎） */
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
      fill: PAL.flameIn,
      fill2: PAL.flameIn2,
      opacity: 0.95,
      stroke: null,
      strokeWidth: 0,
      material: 'flame',
      inflate: 0.50,
      maxRadius: 16,
      textureAngle: -1.57,
      inkRole: 'detail'
    });

    /* 左右外峰の先端へ細く抜ける黄金の炎筋（一体感を高める） */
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
      fill: PAL.flameIn,
      fill2: PAL.flameMid,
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
      fill: PAL.flameIn,
      fill2: PAL.flameMid,
      opacity: 0.88,
      stroke: null,
      strokeWidth: 0,
      material: 'flame',
      inflate: 0.34,
      maxRadius: 7,
      textureAngle: -1.52,
      inkRole: 'detail'
    });

    /* 5) 白熱の芯（丸底の懐からゆらめき立つ高温コア） */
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
      fill: PAL.flameCore,
      fill2: PAL.flameCore2,
      opacity: 0.94,
      stroke: null,
      strokeWidth: 0,
      material: 'flame',
      inflate: 0.44,
      maxRadius: 13,
      textureAngle: -1.57,
      inkRole: 'detail'
    });

    /* 6) 炎のうねり気流線（彩色では暖かな炎の揺らめき、墨骨格では甲骨文「火」の内枝・丸底構造を支える） */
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
      stroke: PAL.flameMid2,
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
        stroke: fl === 2 ? PAL.flameCore : PAL.flameIn,
        strokeWidth: fl === 3 ? 1.45 : 1.3,
        opacity: 0.72,
        material: 'flame',
        carve: 0.38,
        inkRole: 'detail'
      });
    }

    /* 7) ちる火の粉（公式解説「ちる火の粉」対応：内寄りは detail、外周の淡い火の粉は glow） */
    var sparks = [
      { cx: 54.0, cy: 52.0, rx: 3.5, ry: 6.4, rot: -16, role: 'detail', fill: PAL.ember, fill2: PAL.flameDeep },
      { cx: 136.5, cy: 48.0, rx: 3.6, ry: 6.5, rot: 18, role: 'detail', fill: PAL.ember, fill2: PAL.flameDeep },
      { cx: 64.0, cy: 74.0, rx: 2.7, ry: 4.9, rot: -10, role: 'detail', fill: PAL.flameMid, fill2: PAL.ember },
      { cx: 128.5, cy: 70.0, rx: 2.7, ry: 4.9, rot: 12, role: 'detail', fill: PAL.flameMid, fill2: PAL.ember },
      { cx: 95.5, cy: 34.5, rx: 3.1, ry: 5.6, rot: 4, role: 'detail', fill: PAL.flameIn, fill2: PAL.flameMid },
      /* 外周の淡い残り火（glow） */
      { cx: 43.0, cy: 34.0, rx: 2.4, ry: 4.4, rot: -22, role: 'glow', fill: PAL.flameMid, fill2: PAL.ember },
      { cx: 149.0, cy: 31.0, rx: 2.4, ry: 4.4, rot: 22, role: 'glow', fill: PAL.flameMid, fill2: PAL.ember },
      { cx: 112.0, cy: 38.0, rx: 2.2, ry: 4.0, rot: 10, role: 'glow', fill: PAL.flameIn, fill2: PAL.flameMid }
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
        stroke: sk.role === 'glow' ? null : PAL.ink,
        strokeWidth: sk.role === 'glow' ? 0 : 1.25,
        material: 'ember',
        inflate: 0.48,
        maxRadius: 6,
        textureAngle: sk.rot * Math.PI / 180,
        inkRole: sk.role
      });
    }
  }

  /* --------------------------------------------------------------------------
   * 5.3 左向き側面人物立像リグ（humanSideRig）
   * 単体部首「亻」および会意「休」左側の人（x:54.5..87.5, y:22.1..177.9）を
   * 非等方引き伸ばし歪みゼロの自然な等方頭身で直接生成する。
   * -------------------------------------------------------------------------- */
  function humanSideRig(b, opts) {
    opts = opts || {};
    var z0 = opts.zBase !== undefined ? opts.zBase : 0.06;
    var zSpan = opts.zSpan !== undefined ? opts.zSpan : 0.88;
    function zAt(f) { return round2(clamp(z0 + zSpan * f, 0, 1)); }

    /* 配置アンカー（既定は単体部首「亻」：中央ゆったり配置） */
    var cx = opts.cx !== undefined ? opts.cx : 102;
    var topY = opts.topY !== undefined ? opts.topY : 24;
    var footY = opts.footY !== undefined ? opts.footY : 178;
    var h = footY - topY;
    var sc = opts.scale !== undefined ? opts.scale : (h / 154);
    var slim = opts.slim !== undefined ? opts.slim : 1.0; /* 休では 0.78 程度で細身・自然頭身 */
    var resting = Boolean(opts.resting); /* 休モード: 穏やかに目を閉じ木側へ背を預ける姿勢 */

    /* 基準部位座標（すべて等方自然な人体プロポーション） */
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

    /* 1) 足元の柔らかな接地影（glow） */
    b.addPolygon({
      id: 'human_shadow',
      z: zAt(0.02),
      points: circlePolygon(footX + 2 * sc, footY - 1.5, 16 * sc * slim, 4.6 * sc, 24),
      fill: PAL.earthShadow,
      fill2: PAL.woodDark,
      opacity: 0.22,
      stroke: null,
      strokeWidth: 0,
      material: 'wood',
      inflate: 0.12,
      maxRadius: 8,
      textureAngle: 0,
      inkRole: 'glow'
    });

    /* 2) 奥側の脚と足先（main: すらっと真っすぐ立つ下肢骨格） */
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
      fill: PAL.clothDark,
      fill2: PAL.hair2,
      stroke: PAL.ink,
      strokeWidth: 1.9 * sc,
      material: 'cloth',
      inflate: 0.44,
      maxRadius: 7,
      textureAngle: 1.62,
      inkRole: 'detail'
    });

    /* 主脚（手前：甲骨文「人」の真っすぐ降りる主脚線と完全一致） */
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
      fill: PAL.cloth2,
      fill2: PAL.clothDark,
      stroke: PAL.ink,
      strokeWidth: 2.1 * sc,
      material: 'cloth',
      inflate: 0.48,
      maxRadius: 8,
      textureAngle: 1.60,
      inkRole: 'main'
    });

    /* 足先・古代履（左向き） */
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
      fill: PAL.woodDark,
      fill2: PAL.hair2,
      stroke: PAL.ink,
      strokeWidth: 1.7 * sc,
      material: 'wood',
      inflate: 0.36,
      maxRadius: 6,
      textureAngle: 0,
      inkRole: 'detail'
    });

    /* 3) 古代の藍染め衣（胴〜背中〜裾：背中が右へ優しく丸みを持つ立像シルエット） */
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
      fill: PAL.cloth,
      fill2: PAL.cloth2,
      stroke: PAL.ink,
      strokeWidth: 2.2 * sc,
      material: 'cloth',
      inflate: 0.64,
      maxRadius: 13,
      textureAngle: 1.52,
      inkRole: 'main'
    });

    /* 重ね襟（白麻の内襟） */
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
      fill: PAL.clothTrim,
      fill2: PAL.clothTrim2,
      stroke: PAL.ink,
      strokeWidth: 1.45 * sc,
      material: 'cloth',
      inflate: 0.34,
      maxRadius: 6,
      textureAngle: 1.2,
      inkRole: 'detail'
    });

    /* 腰帯と垂れ帯（山吹・金茶の古代帯） */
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
      fill: PAL.gold,
      fill2: PAL.gold2,
      stroke: PAL.ink,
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
      fill: PAL.gold,
      fill2: PAL.gold2,
      stroke: PAL.ink,
      strokeWidth: 1.25 * sc,
      material: 'gold',
      inflate: 0.30,
      maxRadius: 5,
      textureAngle: 1.55,
      inkRole: 'detail'
    });

    /* 衣文ドレープ線（polyline） */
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
        stroke: PAL.clothDark,
        strokeWidth: 1.15 * sc,
        opacity: 0.72,
        material: 'cloth',
        carve: -0.35,
        inkRole: 'detail'
      });
    }

    /* 4) 首・横顔・結い髪（髷） */
    var neck = ribbonFromSpine([
      [headCx + 0.5 * sc, headCy + headR * 0.78, 3.8 * sc * slim],
      [headCx + 0.8 * sc, neckY + 4.5 * sc, 4.1 * sc * slim]
    ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
    b.addPolygon({
      id: 'neck',
      z: zAt(0.49),
      points: neck.points,
      spine: neck.spine,
      fill: PAL.skin,
      fill2: PAL.skin2,
      stroke: PAL.ink,
      strokeWidth: 1.7 * sc,
      material: 'skin',
      inflate: 0.44,
      maxRadius: 6,
      textureAngle: 1.57,
      inkRole: 'main'
    });

    /* 後頭部の結い髪（古代の髷） */
    b.addPolygon({
      id: 'hair_bun',
      z: zAt(0.51),
      points: circlePolygon(bunCx, bunCy, headR * 0.44, headR * 0.39, 22, -18),
      spine: null,
      fill: PAL.hair,
      fill2: PAL.hair2,
      stroke: PAL.ink,
      strokeWidth: 1.8 * sc,
      material: 'hair',
      inflate: 0.54,
      maxRadius: 7,
      textureAngle: -0.5,
      inkRole: 'detail'
    });

    /* 髪留め紐（金茶） */
    b.addPolyline({
      id: 'hair_tie',
      z: zAt(0.53),
      points: [
        [bunCx - headR * 0.22, bunCy - headR * 0.28],
        [bunCx - headR * 0.36, bunCy + headR * 0.22]
      ],
      taper: [0.9, 0.9],
      stroke: PAL.gold,
      strokeWidth: 1.8 * sc,
      opacity: 0.96,
      material: 'gold',
      carve: 0.42,
      inkRole: 'detail'
    });

    /* 左向きの穏やかな横顔（鼻筋のある自然な側面輪郭） */
    var facePts = sampleClosedSpline([
      [headCx - headR * 0.12, headCy - headR * 0.98],
      [headCx + headR * 0.72, headCy - headR * 0.68],
      [headCx + headR * 0.92, headCy + headR * 0.08],
      [headCx + headR * 0.45, headCy + headR * 0.88],
      [headCx - headR * 0.36, headCy + headR * 0.94],
      [headCx - headR * 0.82, headCy + headR * 0.46],
      [headCx - headR * 0.96, headCy + headR * 0.08], /* 鼻先 */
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
      fill: PAL.skin,
      fill2: PAL.skin2,
      stroke: PAL.ink,
      strokeWidth: 2.0 * sc,
      material: 'skin',
      inflate: 0.66,
      maxRadius: 11,
      textureAngle: 1.57,
      inkRole: 'main'
    });

    /* 頭頂〜後頭部の黒髪キャップ */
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
      fill: PAL.hair,
      fill2: PAL.hair2,
      stroke: PAL.ink,
      strokeWidth: 1.8 * sc,
      material: 'hair',
      inflate: 0.52,
      maxRadius: 9,
      textureAngle: -0.6,
      inkRole: 'detail'
    });

    /* 穏やかな頬の赤み・閉じた／穏やかな目・微笑み口元 */
    b.addPolygon({
      id: 'face_cheek',
      z: zAt(0.62),
      points: circlePolygon(headCx - headR * 0.34, headCy + headR * 0.22, headR * 0.24, headR * 0.17, 18),
      spine: null,
      fill: PAL.skinCheek,
      fill2: PAL.skin,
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
      stroke: PAL.ink,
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
      stroke: PAL.inkSoft,
      strokeWidth: 0.95 * sc,
      opacity: 0.78,
      material: 'skin',
      carve: -0.25,
      inkRole: 'detail'
    });

    /* 5) 前方（左斜め下）へ力を抜いて伸ばした古代の広袖と手先（甲骨文「人」腕骨格と一致） */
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
      fill: PAL.clothLight,
      fill2: PAL.cloth,
      stroke: PAL.ink,
      strokeWidth: 2.0 * sc,
      material: 'cloth',
      inflate: 0.56,
      maxRadius: 9,
      textureAngle: 2.55,
      inkRole: 'main'
    });

    /* 袖口の縁取り */
    b.addPolyline({
      id: 'sleeve_cuff',
      z: zAt(0.78),
      points: [
        [handX + 2.4 * sc * slim, handY - 5.6 * sc],
        [handX + 5.6 * sc * slim, handY + 0.6 * sc]
      ],
      taper: [0.9, 0.9],
      stroke: PAL.clothTrim,
      strokeWidth: 1.8 * sc,
      opacity: 0.94,
      material: 'cloth',
      carve: 0.35,
      inkRole: 'detail'
    });

    /* 手先（左斜め下先端 (54.5, 94.3) へ自然に開く） */
    var hand = ribbonFromSpine([
      [handX + 3.6 * sc * slim, handY - 2.2 * sc, 2.7 * sc * slim],
      [handX + 0.4 * sc * slim, handY + 0.2 * sc, 2.3 * sc * slim]
    ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
    b.addPolygon({
      id: 'hand_front',
      z: zAt(0.82),
      points: hand.points,
      spine: hand.spine,
      fill: PAL.skin,
      fill2: PAL.skin2,
      stroke: PAL.ink,
      strokeWidth: 1.6 * sc,
      material: 'skin',
      inflate: 0.44,
      maxRadius: 6,
      textureAngle: 2.55,
      inkRole: 'main'
    });
  }

  /* --------------------------------------------------------------------------
   * 5.4 左向き小鳥リグ（birdSideRig）
   * 甲骨文「鳥」（x:59.9..140.1, y:24.4..175.6）＋公式解説「くちばしと羽、
   * とまる足を描いた小鳥の形」を原典とする。
   * - 滑らかな 1 本の丸い頭冠アーチ（トゲトゲ鶏冠なし）
   * - 顔中央 (96, 44) の大きな瞳
   * - 左へふっくら膨らむ胸と右斜め下 (140.1, 121.9)→(131.5, 152.3) へ張る重なり翼
   * - 腹下からしっかり踏ん張る「とまる足・爪」((120.8, 155.9)) と下へ伸びる尾羽 ((107.6, 175.6))
   * -------------------------------------------------------------------------- */
  function birdSideRig(b, opts) {
    opts = opts || {};

    /* 1) 下方へすらりと伸びる尾羽（最下端 (107.6, 175.6)） */
    var tailMain = ribbonFromSpine([
      [104.5, 114.0, 5.2],
      [100.5, 138.0, 5.8],
      [101.2, 156.0, 4.8],
      [106.8, 173.0, 2.2]
    ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 3.0 });
    b.addPolygon({
      id: 'tail_main',
      z: 0.12,
      points: tailMain.points,
      spine: tailMain.spine,
      fill: PAL.birdWing,
      fill2: PAL.birdWing2,
      stroke: PAL.ink,
      strokeWidth: 2.2,
      material: 'feather',
      inflate: 0.44,
      maxRadius: 9,
      textureAngle: 1.52,
      inkRole: 'main'
    });

    var tailSub = ribbonFromSpine([
      [108.5, 116.0, 4.2],
      [106.0, 140.0, 4.2],
      [110.2, 162.0, 2.4]
    ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.4 });
    b.addPolygon({
      id: 'tail_sub',
      z: 0.15,
      points: tailSub.points,
      spine: null,
      fill: PAL.birdBlue,
      fill2: PAL.birdWing,
      stroke: PAL.ink,
      strokeWidth: 1.7,
      material: 'feather',
      inflate: 0.36,
      maxRadius: 7,
      textureAngle: 1.55,
      inkRole: 'detail'
    });

    /* 2) とまる足（腹下からしっかり降りて前後に開く趾・爪、右爪先 (120.8, 155.9)） */
    var legBack = ribbonFromSpine([
      [108.0, 118.0, 2.1],
      [109.5, 134.0, 1.8],
      [111.0, 144.0, 1.6]
    ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
    b.addPolygon({
      id: 'leg_back',
      z: 0.20,
      points: legBack.points,
      spine: null,
      fill: PAL.beak2,
      fill2: PAL.woodDark,
      stroke: PAL.ink,
      strokeWidth: 1.4,
      material: 'beak',
      inflate: 0.36,
      maxRadius: 5,
      textureAngle: 1.57,
      inkRole: 'detail'
    });

    var legFront = ribbonFromSpine([
      [102.0, 116.0, 2.4],
      [103.5, 132.0, 2.1],
      [105.4, 144.4, 1.9]
    ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
    b.addPolygon({
      id: 'leg_front',
      z: 0.24,
      points: legFront.points,
      spine: legFront.spine,
      fill: PAL.beak,
      fill2: PAL.beak2,
      stroke: PAL.ink,
      strokeWidth: 1.8,
      material: 'beak',
      inflate: 0.42,
      maxRadius: 6,
      textureAngle: 1.57,
      inkRole: 'main'
    });

    /* 前後に開く趾と爪（右前趾・爪先 (120.8, 155.9)、左後趾 (91.5, 148.5)） */
    var toeRight = ribbonFromSpine([
      [105.4, 144.4, 1.8],
      [113.8, 148.6, 1.4],
      [119.6, 154.6, 1.0]
    ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.0 });
    b.addPolygon({
      id: 'toe_right',
      z: 0.26,
      points: toeRight.points,
      spine: toeRight.spine,
      fill: PAL.beak,
      fill2: PAL.beak2,
      stroke: PAL.ink,
      strokeWidth: 1.6,
      material: 'beak',
      inflate: 0.34,
      maxRadius: 5,
      textureAngle: 0.52,
      inkRole: 'main'
    });

    var toeMid = ribbonFromSpine([
      [105.4, 144.4, 1.5],
      [111.0, 151.0, 1.2],
      [114.6, 156.8, 0.9]
    ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'pointed', tipEndLen: 1.5 });
    b.addPolygon({
      id: 'toe_mid',
      z: 0.27,
      points: toeMid.points,
      spine: null,
      fill: PAL.beak,
      fill2: PAL.beak2,
      stroke: PAL.ink,
      strokeWidth: 1.4,
      material: 'beak',
      inflate: 0.30,
      maxRadius: 4,
      textureAngle: 0.85,
      inkRole: 'detail'
    });

    var toeLeft = ribbonFromSpine([
      [104.8, 144.4, 1.6],
      [97.8, 146.4, 1.3],
      [92.0, 148.6, 0.9]
    ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'pointed', tipEndLen: 1.8 });
    b.addPolygon({
      id: 'toe_left',
      z: 0.28,
      points: toeLeft.points,
      spine: toeLeft.spine,
      fill: PAL.beak,
      fill2: PAL.beak2,
      stroke: PAL.ink,
      strokeWidth: 1.5,
      material: 'beak',
      inflate: 0.32,
      maxRadius: 4,
      textureAngle: 2.55,
      inkRole: 'main'
    });

    /* 3) ふっくらした胸〜首〜滑らかな丸い頭冠アーチ（一体胴＋頭部） */
    var bodyPts = sampleClosedSpline([
      [93.2, 57.5],  /* 首前くびれ */
      [121.5, 58.0], /* 首後ろ・肩 */
      [131.0, 82.0], /* 背中上部 */
      [129.0, 112.0],/* 腰 */
      [113.0, 123.0],/* 腹下右 */
      [96.5, 116.5], /* 腹下左 */
      [86.2, 94.0],  /* ふっくら胸最前 */
      [88.2, 73.0]   /* 上胸 */
    ], 5);
    b.addPolygon({
      id: 'bird_body',
      z: 0.38,
      points: bodyPts,
      spine: [
        [105.0, 62.0, 9.5],
        [104.0, 88.0, 13.0],
        [108.0, 114.0, 9.0]
      ],
      fill: PAL.birdBlue,
      fill2: PAL.birdBlue2,
      stroke: PAL.ink,
      strokeWidth: 2.4,
      material: 'feather',
      inflate: 0.74,
      maxRadius: 18,
      textureAngle: 1.25,
      inkRole: 'main'
    });

    /* 胸〜腹の柔らかなクリーム色パッチ */
    var bellyPts = sampleClosedSpline([
      [93.0, 69.0],
      [104.5, 75.0],
      [109.0, 96.0],
      [106.5, 114.5],
      [97.0, 114.0],
      [88.0, 94.0]
    ], 4);
    b.addPolygon({
      id: 'bird_belly',
      z: 0.42,
      points: bellyPts,
      spine: null,
      fill: PAL.birdBelly,
      fill2: PAL.birdBelly2,
      opacity: 0.94,
      stroke: null,
      strokeWidth: 0,
      material: 'feather',
      inflate: 0.42,
      maxRadius: 12,
      textureAngle: 1.45,
      inkRole: 'detail'
    });

    /* 胸の柔らかい羽毛の弧線 */
    var chestArcs = [
      [[90.5, 83.0], [96.5, 85.5], [102.0, 83.5]],
      [[90.0, 95.0], [97.0, 98.0], [103.5, 96.0]],
      [[93.5, 106.5], [99.5, 108.5], [104.5, 106.8]]
    ];
    for (var ca = 0; ca < chestArcs.length; ca++) {
      b.addPolyline({
        id: 'chest_arc_' + ca,
        z: 0.44 + ca * 0.01,
        points: sampleOpenSpline(chestArcs[ca], 3),
        taper: [0.4, 0.4],
        stroke: PAL.birdBlue2,
        strokeWidth: 0.95,
        opacity: 0.46,
        material: 'feather',
        carve: -0.25,
        inkRole: 'detail'
      });
    }

    /* 4) 頭・滑らかな 1 本の丸い頭冠アーチ（頭頂 (96.2, 24.4)〜後頭部 (124, 55)） */
    var headPts = sampleClosedSpline([
      [96.2, 24.6],  /* 頭頂アーチ最高点 */
      [113.5, 30.8], /* 後頭上部 */
      [123.6, 48.0], /* 後頭部 */
      [121.5, 62.0], /* 首後ろ */
      [105.0, 64.5], /* 首中央 */
      [92.0, 58.0],  /* 下顎付け根 */
      [81.8, 49.0],  /* 頬下 */
      [79.2, 39.2],  /* 額〜くちばし付け根 */
      [85.2, 29.0]   /* 額アーチ */
    ], 5);
    b.addPolygon({
      id: 'bird_head',
      z: 0.50,
      points: headPts,
      spine: [
        [96.5, 29.5, 8.5],
        [103.5, 44.5, 11.5],
        [109.0, 58.0, 8.5]
      ],
      fill: PAL.birdCrown,
      fill2: PAL.birdCrown2,
      stroke: PAL.ink,
      strokeWidth: 2.3,
      material: 'feather',
      inflate: 0.72,
      maxRadius: 15,
      textureAngle: 0.52,
      inkRole: 'main'
    });

    /* 頭冠の上品な光沢ハイライト弧 */
    b.addPolyline({
      id: 'crown_sheen',
      z: 0.53,
      points: sampleOpenSpline([
        [86.5, 31.5],
        [96.5, 27.6],
        [108.5, 32.0],
        [116.5, 42.0]
      ], 4),
      taper: [0.35, 0.3],
      stroke: PAL.birdHi,
      strokeWidth: 1.5,
      opacity: 0.75,
      material: 'feather',
      carve: 0.30,
      inkRole: 'detail'
    });

    /* 5) 左へ鋭く突き出す上下くちばし（先端 (59.9, 44.1)） */
    var beakLower = sampleClosedSpline([
      [63.2, 44.8],
      [81.5, 44.5],
      [83.5, 49.4],
      [75.5, 49.2]
    ], 4);
    b.addPolygon({
      id: 'beak_lower',
      z: 0.56,
      points: beakLower,
      spine: null,
      fill: PAL.beak2,
      fill2: PAL.woodDark,
      stroke: PAL.ink,
      strokeWidth: 1.7,
      material: 'beak',
      inflate: 0.34,
      maxRadius: 5,
      textureAngle: 0.05,
      inkRole: 'detail'
    });

    var beakUpper = sampleClosedSpline([
      [60.2, 44.1],
      [70.0, 39.8],
      [81.5, 38.6],
      [82.8, 44.8],
      [70.5, 45.2]
    ], 4);
    b.addPolygon({
      id: 'beak_upper',
      z: 0.59,
      points: beakUpper,
      spine: [
        [61.2, 44.1, 1.5],
        [72.5, 42.4, 2.8],
        [81.5, 42.0, 3.2]
      ],
      fill: PAL.beak,
      fill2: PAL.beak2,
      stroke: PAL.ink,
      strokeWidth: 2.0,
      material: 'beak',
      inflate: 0.46,
      maxRadius: 6,
      textureAngle: -0.1,
      inkRole: 'main'
    });

    /* 6) 顔中央 (96, 44) の存在感ある大きな瞳（甲骨文の目の抜き穴に対応） */
    b.addPolygon({
      id: 'eye_ring',
      z: 0.64,
      points: circlePolygon(96.0, 44.0, 6.4, 6.0, 24),
      spine: null,
      fill: PAL.white,
      fill2: PAL.birdBelly2,
      stroke: PAL.ink,
      strokeWidth: 1.5,
      material: 'feather',
      inflate: 0.28,
      maxRadius: 6,
      textureAngle: 0,
      inkRole: 'detail'
    });
    b.addPolygon({
      id: 'eye_pupil',
      z: 0.67,
      points: circlePolygon(95.4, 43.8, 3.8, 3.8, 20),
      spine: null,
      fill: PAL.hair2,
      fill2: PAL.ink,
      stroke: null,
      strokeWidth: 0,
      material: 'hair',
      inflate: 0.42,
      maxRadius: 5,
      textureAngle: 0,
      inkRole: 'main'
    });
    b.addPolygon({
      id: 'eye_glint',
      z: 0.70,
      points: circlePolygon(94.1, 42.3, 1.35, 1.35, 16),
      spine: null,
      fill: PAL.white,
      fill2: PAL.white,
      stroke: null,
      strokeWidth: 0,
      material: 'feather',
      inflate: 0.12,
      maxRadius: 4,
      textureAngle: 0,
      inkRole: 'detail'
    });

    /* 7) 背中 (122, 65) から右斜め下へ大きく張る重なり翼（最右 (140.1, 121.9) → 翼端 (131.5, 152.3)） */
    var wingPrimary = ribbonFromSpine([
      [118.0, 72.0, 8.6],
      [130.5, 96.0, 9.2],
      [134.8, 121.0, 7.6],
      [133.2, 139.0, 4.4],
      [131.6, 150.2, 1.8]
    ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.5 });
    b.addPolygon({
      id: 'wing_primary',
      z: 0.74,
      points: wingPrimary.points,
      spine: wingPrimary.spine,
      fill: PAL.birdWing,
      fill2: PAL.birdWing2,
      stroke: PAL.ink,
      strokeWidth: 2.3,
      material: 'feather',
      inflate: 0.62,
      maxRadius: 13,
      textureAngle: 1.32,
      inkRole: 'main'
    });

    /* 中羽（中雨覆） */
    var wingSecondary = sampleClosedSpline([
      [112.0, 68.5],
      [126.5, 76.0],
      [137.5, 102.0],
      [138.2, 121.5],
      [126.5, 127.0],
      [116.5, 104.0],
      [110.5, 84.0]
    ], 4);
    b.addPolygon({
      id: 'wing_secondary',
      z: 0.78,
      points: wingSecondary,
      spine: null,
      fill: PAL.birdBlue,
      fill2: PAL.birdWing,
      stroke: PAL.ink,
      strokeWidth: 1.9,
      material: 'feather',
      inflate: 0.56,
      maxRadius: 11,
      textureAngle: 1.24,
      inkRole: 'detail'
    });

    /* 肩羽（大雨覆・小雨覆） */
    var wingCovert = sampleClosedSpline([
      [111.5, 66.5],
      [123.5, 69.5],
      [132.0, 86.0],
      [128.5, 100.5],
      [116.5, 95.5],
      [109.5, 80.0]
    ], 4);
    b.addPolygon({
      id: 'wing_covert',
      z: 0.82,
      points: wingCovert,
      spine: null,
      fill: PAL.birdCrown,
      fill2: PAL.birdBlue2,
      stroke: PAL.ink,
      strokeWidth: 1.7,
      material: 'feather',
      inflate: 0.50,
      maxRadius: 9,
      textureAngle: 1.18,
      inkRole: 'detail'
    });

    /* 翼の風切羽並み線（polyline） */
    var wingLines = [
      [[119.5, 84.0], [128.5, 104.0], [134.0, 123.5]],
      [[115.5, 90.0], [124.0, 111.0], [131.0, 138.0]],
      [[115.0, 74.5], [124.0, 83.0], [129.0, 94.0]]
    ];
    for (var wl = 0; wl < wingLines.length; wl++) {
      b.addPolyline({
        id: 'wing_feather_line_' + wl,
        z: 0.86 + wl * 0.02,
        points: sampleOpenSpline(wingLines[wl], 4),
        taper: [0.85, 0.25],
        stroke: wl === 2 ? PAL.birdHi : PAL.birdWing2,
        strokeWidth: wl === 2 ? 1.25 : 1.15,
        opacity: wl === 2 ? 0.72 : 0.78,
        material: 'feather',
        carve: wl === 2 ? 0.25 : -0.35,
        inkRole: 'detail'
      });
    }
  }

  /* --------------------------------------------------------------------------
   * 5.5 太陽リグ（sunRig）
   * 単体部首「日」および形声「曜」左側の太陽（x:8..80, y:50..150）を共用生成。
   * 「曜」でも太陽コア本体は歪みゼロの正円を保ちつつ、12 本の入り抜き光芒の
   * 長さ包絡線だけを上下に伸びやかに広げることで、Stage 1 金文「日」領域へ
   * 美しく収束させる。
   * -------------------------------------------------------------------------- */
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

    /* 1) 陽光コロナ 2 層（glow: inkBBox・墨骨格から除外） */
    b.addPolygon({
      id: 'sun_corona_outer',
      z: zAt(0.02),
      points: circlePolygon(cx, cy, rayRx * 1.06, rayRy * 1.05, 36),
      fill: PAL.goldHi,
      fill2: PAL.flameGlow,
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
      points: circlePolygon(cx, cy, rayRx * 0.80, rayRy * 0.80, 32),
      fill: PAL.goldCore,
      fill2: PAL.goldHi,
      opacity: 0.30,
      stroke: null,
      strokeWidth: 0,
      material: 'gold',
      inflate: 0.18,
      maxRadius: 18,
      textureAngle: 0,
      inkRole: 'glow'
    });

    /* 2) 12 本の入り抜き光芒（楕円包絡 rayRx x rayRy で長短交互に放射） */
    for (var i = 0; i < rayCount; i++) {
      var ang = (Math.PI * 2 * i) / rayCount - Math.PI * 0.5;
      var cosA = Math.cos(ang);
      var sinA = Math.sin(ang);
      var isLong = i % 2 === 0;
      /* 楕円包絡上の半径を算出（上下光芒が伸びやかに伸びる） */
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
        fill: isLong ? PAL.gold : PAL.sunCoral,
        fill2: isLong ? PAL.sunCoral : PAL.sunCoral2,
        stroke: PAL.ink,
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
          stroke: PAL.goldCore,
          strokeWidth: clamp(1.1 * sc, 0.68, 1.4),
          opacity: 0.78,
          material: 'gold',
          carve: 0.35,
          inkRole: 'detail'
        });
      }
    }

    /* 3) 正円の太陽本体コア（外輪 → 朱橙リング → 桃色内輪 → 金文の太陽核と呼応する中心核） */
    b.addPolygon({
      id: 'sun_outer_disc',
      z: zAt(0.56),
      points: circlePolygon(cx, cy, rOuter, rOuter, 44),
      spine: null,
      fill: PAL.gold,
      fill2: PAL.sunCoral,
      stroke: PAL.ink,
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
      points: circlePolygon(cx, cy, rInner, rInner, 36),
      spine: null,
      fill: PAL.sunCoral,
      fill2: PAL.sunCoral2,
      stroke: PAL.goldHi,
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
      points: circlePolygon(cx, cy, rInner * 0.72, rInner * 0.72, 30),
      spine: null,
      fill: PAL.sunPeach,
      fill2: PAL.goldHi,
      stroke: null,
      strokeWidth: 0,
      material: 'gold',
      inflate: 0.44,
      maxRadius: clamp(rInner * 0.32, 6, 14),
      textureAngle: 0,
      inkRole: 'detail'
    });

    /* 金文「日」の中央太陽核（黒点）と呼応する輝く中心コア */
    b.addPolygon({
      id: 'sun_center_core',
      z: zAt(0.80),
      points: circlePolygon(cx, cy, rCore, rCore, 24),
      spine: null,
      fill: PAL.goldCore,
      fill2: PAL.goldHi,
      stroke: PAL.sunCoral2,
      strokeWidth: clamp(1.4 * sc, 1.0, 1.8),
      material: 'gold',
      inflate: 0.54,
      maxRadius: clamp(rCore * 0.7, 5, 11),
      textureAngle: 0,
      inkRole: 'main'
    });

    /* 左上の太陽ハイライト弧 */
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
      stroke: PAL.white,
      strokeWidth: clamp(1.6 * sc, 0.9, 1.9),
      opacity: 0.82,
      material: 'gold',
      carve: 0.36,
      inkRole: 'detail'
    });

    /* 周囲の小さなきらめき星（glow） */
    var sparkAngles = [-0.75, 0.75, 2.38, -2.38];
    for (var si = 0; si < sparkAngles.length; si++) {
      var sa = sparkAngles[si];
      var sDist = 0.92;
      var sx = cx + Math.cos(sa) * rayRx * sDist;
      var sy = cy + Math.sin(sa) * rayRy * sDist;
      b.addPolygon({
        id: 'sun_sparkle_' + si,
        z: zAt(0.92 + si * 0.015),
        points: sparkleStarPolygon(sx, sy, clamp(5.2 * sc, 2.8, 5.8), clamp(1.6 * sc, 0.9, 1.8)),
        spine: null,
        fill: PAL.goldCore,
        fill2: PAL.goldHi,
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

  /* --------------------------------------------------------------------------
   * 5.6 曲線羽根ジェネレータ（featherPlume）
   * 部首「羽」および「翟」上段の 2 枚羽根で共通使用。
   * 任意の曲線羽軸（先端→羽柄）に沿って、左右非対称の羽弁幅・切れ込みノッチ・
   * 繊細な羽枝ライン・根元綿羽・主軸（inkRole:'main'）を生成する。
   * -------------------------------------------------------------------------- */
  function featherPlume(b, opts) {
    opts = opts || {};
    var idPfx = opts.idPrefix || 'plume';
    var z0 = opts.zBase !== undefined ? opts.zBase : 0.14;
    var zSpan = opts.zSpan !== undefined ? opts.zSpan : 0.24;
    function zAt(f) { return round2(clamp(z0 + zSpan * f, 0, 1)); }

    /* 羽軸制御点（先端 t=0 → 羽柄末端 t=1） */
    var shaftCtrl = opts.shaftCtrl || [
      [84.5, 12.0, 1.4],
      [108.0, 24.0, 2.1],
      [119.5, 48.0, 2.4],
      [121.0, 72.0, 2.2],
      [121.0, 90.0, 1.7]
    ];
    var widthL = opts.widthL !== undefined ? opts.widthL : 22.0; /* 進行方向右側＝画面左側の広い羽弁 */
    var widthR = opts.widthR !== undefined ? opts.widthR : 5.5;  /* 進行方向左側＝画面右側の狭い縁羽弁 */
    var notchesL = opts.notchesL || [0.34, 0.68];
    var notchesR = opts.notchesR || [];
    var vaneEndT = opts.vaneEndT !== undefined ? opts.vaneEndT : 0.84;
    var barbCount = opts.barbCount || 6;
    var sc = opts.scale !== undefined ? opts.scale : 1.0;

    var fill = opts.fill || PAL.featherSky;
    var fill2 = opts.fill2 || PAL.featherSky2;
    var shadeFill = opts.shadeFill || PAL.birdHi;
    var barbStroke = opts.barbStroke || PAL.birdBlue2;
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
      /* 先端→羽柄（下向き）に対し、画面左側へ向く単位法線は (-ty, tx) */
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

    /* 羽弁輪郭の構築（t: 0..vaneEndT の区間） */
    var leftEdge = [];
    var rightEdge = [];
    var vaneSamples = Math.max(12, Math.floor(n * vaneEndT));
    for (var j = 0; j <= vaneSamples; j++) {
      var idx = Math.min(n - 1, Math.round((j / vaneSamples) * (n - 1) * vaneEndT));
      var u = j / vaneSamples; /* 0:先端 .. 1:羽弁下端 */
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
    var vanePts = leftEdge.concat(rightEdge);

    /* 1) 羽弁本体ポリゴン（main） */
    b.addPolygon({
      id: idPfx + '_vane',
      z: zAt(0.10),
      points: vanePts,
      spine: null,
      fill: fill,
      fill2: fill2,
      stroke: PAL.ink,
      strokeWidth: strokeW,
      material: 'feather',
      inflate: 0.46,
      maxRadius: clamp(widthL * 0.55, 6, 16),
      textureAngle: -1.15,
      inkRole: 'main'
    });

    /* 2) 内側の柔らかな陰影帯（detail） */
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

    /* 3) 左側羽弁へ斜め上向きに並ぶ羽枝（甲骨文の 2 羽枝の印象も込めて強弱を付ける） */
    for (var bi = 0; bi < barbCount; bi++) {
      var ub = lerp(0.18, 0.80, bi / Math.max(1, barbCount - 1));
      var bIdx = Math.min(n - 1, Math.round(ub * (n - 1) * vaneEndT));
      var bp = sampled[bIdx];
      var bt = tangents[bIdx];
      var bn = screenLeftNormals[bIdx];
      var bEnv = Math.sin(Math.pow(ub, 0.72) * Math.PI);
      var bLen = widthL * bEnv * 0.84;
      /* 左上向き（軸から斜め先端方向へ反る羽枝） */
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

    /* 4) 力強い曲線羽軸＋羽柄（inkRole:'main', spine 付き）＋根元綿羽 */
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
      fill: PAL.featherShaft,
      fill2: fill2,
      stroke: PAL.ink,
      strokeWidth: clamp(1.55 * sc, 1.1, 2.0),
      material: 'feather',
      inflate: 0.42,
      maxRadius: 6,
      textureAngle: 1.4,
      inkRole: 'main'
    });

    /* 羽柄の付け根に添える柔らかな綿羽（detail） */
    var qIdx = Math.min(n - 1, Math.round((n - 1) * (vaneEndT + 0.04)));
    var qp = sampled[qIdx];
    var qn = screenLeftNormals[qIdx];
    var qt = tangents[qIdx];
    b.addPolyline({
      id: idPfx + '_fluff_l',
      z: zAt(0.84),
      points: [
        [qp[0], qp[1]],
        [qp[0] + (qn[0] * 0.85 - qt[0] * 0.4) * 7.5 * sc, qp[1] + (qn[1] * 0.85 - qt[1] * 0.4) * 7.5 * sc]
      ],
      taper: [0.8, 0.25],
      stroke: barbStroke,
      strokeWidth: clamp(0.85 * sc, 0.65, 1.2),
      opacity: 0.58,
      material: 'feather',
      carve: 0.2,
      inkRole: 'detail'
    });
    b.addPolyline({
      id: idPfx + '_fluff_r',
      z: zAt(0.86),
      points: [
        [qp[0], qp[1]],
        [qp[0] + (-qn[0] * 0.8 - qt[0] * 0.45) * 5.2 * sc, qp[1] + (-qn[1] * 0.8 - qt[1] * 0.45) * 5.2 * sc]
      ],
      taper: [0.8, 0.25],
      stroke: barbStroke,
      strokeWidth: clamp(0.8 * sc, 0.65, 1.1),
      opacity: 0.52,
      material: 'feather',
      carve: 0.2,
      inkRole: 'detail'
    });
  }

  /* --------------------------------------------------------------------------
   * 5.7 左向きキジ（山鳥）リグ（pheasantRig）
   * 甲骨文「翟」下段（x:90..179, y:92..190）を原典とし、解剖学的に自然な
   * 「左向きに立つ長尾のキジ」として描く：
   * - 左縦画＋下端二股 (93.6,189.9)/(124.0,183.3) = 胸・腹真下の立ち脚＋前後の趾爪
   * - 中央右斜め下枝 (144.5,161.5) = たたんだ翼の風切羽先端
   * - 右後ろ右斜め下枝 (177.8,154.7)→(189,163) = 腰・背中から後方へ伸びる長い縞尾羽
   * 単体部首「翟」と形声「曜」右側の両方で共用（offsetX / offsetY / scale 対応）。
   * -------------------------------------------------------------------------- */
  function pheasantRig(b, opts) {
    opts = opts || {};
    var ox = opts.ox || 0;
    var oy = opts.oy || 0;
    var sc = opts.scale !== undefined ? opts.scale : 1.0;
    var z0 = opts.zBase !== undefined ? opts.zBase : 0.46;
    var zSpan = opts.zSpan !== undefined ? opts.zSpan : 0.48;
    function zAt(f) { return round2(clamp(z0 + zSpan * f, 0, 1)); }
    function P(x, y) { return [ox + x * sc, oy + y * sc]; }
    function PS(x, y, r) { return [ox + x * sc, oy + y * sc, r * sc]; }

    /* 1) 腰〜翼の奥から後方（右斜め下 4〜5 時方向）へピンと伸びるキジの長い縞尾羽束
     * （古文字の右後ろストローク (177.8, 154.7) を通り、先端 (189, 163) へ剣先状に抜ける） */
    var tailSub = ribbonFromSpine([
      PS(136.5, 131.0, 3.5),
      PS(150.5, 143.0, 3.1),
      PS(163.0, 155.0, 1.9),
      PS(172.5, 165.0, 0.7)
    ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.8 * sc });
    b.addPolygon({
      id: 'pheasant_tail_sub',
      z: zAt(0.05),
      points: tailSub.points,
      spine: tailSub.spine,
      fill: PAL.pheasantTail,
      fill2: PAL.pheasantWing2,
      stroke: PAL.ink,
      strokeWidth: 1.55 * sc,
      material: 'feather',
      inflate: 0.40,
      maxRadius: 7,
      textureAngle: 0.78,
      inkRole: 'main'
    });

    /* 主・副の間を束として滑らかに繋ぐ中飾り尾羽 */
    var tailAccent = ribbonFromSpine([
      PS(138.5, 129.0, 2.7),
      PS(154.0, 140.5, 2.4),
      PS(168.0, 152.5, 1.45),
      PS(179.0, 161.5, 0.65)
    ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.6 * sc });
    b.addPolygon({
      id: 'pheasant_tail_accent',
      z: zAt(0.08),
      points: tailAccent.points,
      spine: null,
      fill: PAL.goldHi,
      fill2: PAL.pheasantTail2,
      stroke: PAL.ink,
      strokeWidth: 1.25 * sc,
      material: 'feather',
      inflate: 0.34,
      maxRadius: 6,
      textureAngle: 0.68,
      inkRole: 'detail'
    });

    /* 主長尾羽（古文字右後ろストローク (177.8, 154.7) を貫いてシャープに伸びる） */
    var tailMain = ribbonFromSpine([
      PS(139.5, 126.5, 4.3),
      PS(156.5, 137.8, 3.8),
      PS(173.5, 150.8, 2.4),
      PS(186.2, 161.2, 0.75)
    ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 3.4 * sc });
    b.addPolygon({
      id: 'pheasant_tail_main',
      z: zAt(0.11),
      points: tailMain.points,
      spine: tailMain.spine,
      fill: PAL.pheasantTail,
      fill2: PAL.pheasantTail2,
      stroke: PAL.ink,
      strokeWidth: 1.75 * sc,
      material: 'feather',
      inflate: 0.44,
      maxRadius: 8,
      textureAngle: 0.64,
      inkRole: 'main'
    });

    /* 長尾羽の繊細な中心羽軸ライン（2 本） */
    b.addPolyline({
      id: 'pheasant_tail_shaft_main',
      z: zAt(0.13),
      points: sampleOpenSpline([P(144.0, 129.5), P(158.0, 139.0), P(173.0, 150.4), P(185.0, 160.2)], 4),
      taper: [0.85, 0.22],
      stroke: PAL.featherShaft,
      strokeWidth: 0.9 * sc,
      opacity: 0.76,
      material: 'feather',
      carve: 0.25,
      inkRole: 'detail'
    });
    b.addPolyline({
      id: 'pheasant_tail_shaft_sub',
      z: zAt(0.14),
      points: sampleOpenSpline([P(142.0, 135.5), P(153.5, 145.5), P(164.5, 156.5), P(172.0, 164.2)], 4),
      taper: [0.78, 0.22],
      stroke: PAL.featherShaft,
      strokeWidth: 0.8 * sc,
      opacity: 0.68,
      material: 'feather',
      carve: 0.22,
      inkRole: 'detail'
    });

    /* キジ特有の黒褐色横縞斑（長尾羽の流線に直交してリズムよく配置） */
    var tailBars = [
      [P(150.5, 131.5), P(147.2, 136.5)],
      [P(158.5, 136.8), P(155.0, 141.8)],
      [P(166.5, 142.6), P(163.2, 147.4)],
      [P(174.2, 148.8), P(171.2, 153.2)],
      [P(181.2, 155.0), P(178.8, 158.4)],
      [P(153.5, 143.5), P(149.8, 147.4)],
      [P(161.2, 150.8), P(157.8, 154.2)]
    ];
    for (var tb = 0; tb < tailBars.length; tb++) {
      b.addPolyline({
        id: 'pheasant_tail_bar_' + tb,
        z: zAt(0.15 + tb * 0.006),
        points: tailBars[tb],
        taper: [0.8, 0.8],
        stroke: PAL.woodDark,
        strokeWidth: 1.0 * sc,
        opacity: 0.82,
        material: 'feather',
        carve: -0.35,
        inkRole: 'detail'
      });
    }

    /* 腰・尾羽付け根を滑らかに繋ぐ上尾筒 */
    var tailCovert = sampleClosedSpline([
      P(133.5, 121.0),
      P(148.5, 123.5),
      P(154.0, 132.5),
      P(144.0, 137.0),
      P(132.0, 133.0)
    ], 4);
    b.addPolygon({
      id: 'pheasant_tail_covert',
      z: zAt(0.20),
      points: tailCovert,
      spine: null,
      fill: PAL.pheasantBody2,
      fill2: PAL.pheasantHead2,
      stroke: PAL.ink,
      strokeWidth: 1.35 * sc,
      material: 'feather',
      inflate: 0.40,
      maxRadius: 6,
      textureAngle: 0.62,
      inkRole: 'detail'
    });

    /* 2) 胸・腹の真下から立つ 2 本の立ち脚＋大地を踏みしめる前後の趾・爪
     * （古文字の左縦画 x≈100..108, y=140..175.7 および下端二股 (93.6,189.9)/(124.0,183.3) に対応） */
    var legBack = ribbonFromSpine([
      PS(112.0, 141.0, 2.0),
      PS(114.2, 156.5, 1.55),
      PS(111.4, 174.5, 1.35)
    ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
    b.addPolygon({
      id: 'pheasant_leg_back',
      z: zAt(0.22),
      points: legBack.points,
      spine: null,
      fill: PAL.beak2,
      fill2: PAL.woodDark,
      stroke: PAL.ink,
      strokeWidth: 1.35 * sc,
      material: 'beak',
      inflate: 0.34,
      maxRadius: 4,
      textureAngle: 1.62,
      inkRole: 'detail'
    });

    /* 奥脚の前趾・後趾 */
    var clawBackFront = ribbonFromSpine([
      PS(111.4, 174.5, 1.15),
      PS(105.2, 182.8, 0.75)
    ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'pointed', tipEndLen: 1.4 * sc });
    b.addPolygon({
      id: 'pheasant_claw_back_front',
      z: zAt(0.23),
      points: clawBackFront.points,
      spine: null,
      fill: PAL.beak2,
      fill2: PAL.woodDark,
      stroke: PAL.ink,
      strokeWidth: 1.1 * sc,
      material: 'beak',
      inflate: 0.26,
      maxRadius: 4,
      textureAngle: 2.25,
      inkRole: 'detail'
    });

    /* 手前の主脚（跗関節でわずかに後ろへ屈曲してから真っすぐ降りる鳥の立ち脚） */
    var legMain = ribbonFromSpine([
      PS(105.2, 140.5, 2.35),
      PS(107.6, 156.5, 1.85),
      PS(104.2, 175.0, 1.6)
    ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
    b.addPolygon({
      id: 'pheasant_leg',
      z: zAt(0.26),
      points: legMain.points,
      spine: legMain.spine,
      fill: PAL.beak,
      fill2: PAL.beak2,
      stroke: PAL.ink,
      strokeWidth: 1.6 * sc,
      material: 'beak',
      inflate: 0.42,
      maxRadius: 5,
      textureAngle: 1.62,
      inkRole: 'main'
    });

    /* 左前へ伸びる前趾・爪（古文字下端二股の左端 (93.6, 189.9) に対応） */
    var clawFront = ribbonFromSpine([
      PS(104.2, 175.0, 1.5),
      PS(98.8, 182.0, 1.2),
      PS(94.8, 187.8, 0.8)
    ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.0 * sc });
    b.addPolygon({
      id: 'pheasant_claw_front',
      z: zAt(0.28),
      points: clawFront.points,
      spine: clawFront.spine,
      fill: PAL.beak,
      fill2: PAL.beak2,
      stroke: PAL.ink,
      strokeWidth: 1.35 * sc,
      material: 'beak',
      inflate: 0.32,
      maxRadius: 4,
      textureAngle: 2.22,
      inkRole: 'main'
    });

    /* 支えの中前趾 */
    var clawMid = ribbonFromSpine([
      PS(104.4, 175.2, 1.25),
      PS(103.5, 183.8, 0.8)
    ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'pointed', tipEndLen: 1.4 * sc });
    b.addPolygon({
      id: 'pheasant_claw_mid',
      z: zAt(0.29),
      points: clawMid.points,
      spine: null,
      fill: PAL.beak,
      fill2: PAL.beak2,
      stroke: PAL.ink,
      strokeWidth: 1.15 * sc,
      material: 'beak',
      inflate: 0.28,
      maxRadius: 4,
      textureAngle: 1.66,
      inkRole: 'detail'
    });

    /* 右下へ開いて踏ん張る後趾・内趾（古文字下端二股の右端 (124.0, 183.3) に対応） */
    var clawRear = ribbonFromSpine([
      PS(104.8, 174.8, 1.4),
      PS(114.2, 179.0, 1.15),
      PS(122.4, 182.4, 0.8)
    ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'pointed', tipEndLen: 1.8 * sc });
    b.addPolygon({
      id: 'pheasant_claw_rear',
      z: zAt(0.30),
      points: clawRear.points,
      spine: clawRear.spine,
      fill: PAL.beak,
      fill2: PAL.beak2,
      stroke: PAL.ink,
      strokeWidth: 1.3 * sc,
      material: 'beak',
      inflate: 0.30,
      maxRadius: 4,
      textureAngle: 0.40,
      inkRole: 'main'
    });

    /* 脚付け根を包む小さな腿の羽毛（腹下から脚が自然に出る造形） */
    var thighPts = sampleClosedSpline([
      P(101.8, 136.5),
      P(115.2, 137.0),
      P(114.5, 144.8),
      P(103.5, 145.2)
    ], 4);
    b.addPolygon({
      id: 'pheasant_thigh',
      z: zAt(0.31),
      points: thighPts,
      spine: null,
      fill: PAL.pheasantBody2,
      fill2: PAL.pheasantHead2,
      stroke: PAL.ink,
      strokeWidth: 1.3 * sc,
      material: 'feather',
      inflate: 0.36,
      maxRadius: 5,
      textureAngle: 1.57,
      inkRole: 'detail'
    });

    /* 3) 後頭部から右後方へ優美にたなびくキジの飾り冠羽（x:136..158, y:96..106） */
    var crestTop = ribbonFromSpine([
      PS(128.0, 98.5, 1.6),
      PS(142.5, 96.4, 1.3),
      PS(156.0, 99.6, 0.8)
    ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.2 * sc });
    b.addPolygon({
      id: 'pheasant_crest_top',
      z: zAt(0.33),
      points: crestTop.points,
      spine: crestTop.spine,
      fill: PAL.pheasantHead,
      fill2: PAL.pheasantHead2,
      stroke: PAL.ink,
      strokeWidth: 1.3 * sc,
      material: 'feather',
      inflate: 0.34,
      maxRadius: 4,
      textureAngle: 0.04,
      inkRole: 'main'
    });
    var crestBot = ribbonFromSpine([
      PS(129.5, 102.5, 1.35),
      PS(143.5, 104.2, 1.1),
      PS(153.2, 104.0, 0.75)
    ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 1.8 * sc });
    b.addPolygon({
      id: 'pheasant_crest_bot',
      z: zAt(0.35),
      points: crestBot.points,
      spine: crestBot.spine,
      fill: PAL.pheasantBody,
      fill2: PAL.pheasantHead2,
      stroke: PAL.ink,
      strokeWidth: 1.2 * sc,
      material: 'feather',
      inflate: 0.30,
      maxRadius: 4,
      textureAngle: 0.08,
      inkRole: 'detail'
    });

    /* 4) 引き締まったティアドロップ（流線型）の胴体（凛々しい左胸 → 尾羽付け根の腰へ絞る） */
    var torsoPts = sampleClosedSpline([
      P(119.5, 111.8),
      P(138.0, 116.5),
      P(148.5, 126.2),
      P(140.5, 135.5),
      P(124.5, 140.5),
      P(106.5, 141.0),
      P(96.5, 132.5),
      P(97.5, 121.5),
      P(107.5, 114.5)
    ], 4);
    b.addPolygon({
      id: 'pheasant_torso',
      z: zAt(0.42),
      points: torsoPts,
      spine: [
        PS(103.5, 128.0, 7.6),
        PS(121.5, 127.5, 9.0),
        PS(139.0, 127.5, 6.4)
      ],
      fill: PAL.pheasantBody,
      fill2: PAL.pheasantBody2,
      stroke: PAL.ink,
      strokeWidth: 2.0 * sc,
      material: 'feather',
      inflate: 0.64,
      maxRadius: 13,
      textureAngle: 0.14,
      inkRole: 'main'
    });

    /* 5) たたんだ茶褐色の翼（肩から右斜め下へ重なり、風切羽先端が古文字中央枝 (144.5, 161.5) へ重なる） */
    var wingMain = ribbonFromSpine([
      PS(119.0, 121.5, 6.0),
      PS(128.5, 134.5, 6.4),
      PS(137.2, 148.5, 4.4),
      PS(143.8, 159.4, 1.45)
    ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.2 * sc });
    b.addPolygon({
      id: 'pheasant_wing_main',
      z: zAt(0.50),
      points: wingMain.points,
      spine: wingMain.spine,
      fill: PAL.pheasantWing,
      fill2: PAL.pheasantWing2,
      stroke: PAL.ink,
      strokeWidth: 1.95 * sc,
      material: 'feather',
      inflate: 0.56,
      maxRadius: 10,
      textureAngle: 1.02,
      inkRole: 'main'
    });

    var wingCovert = sampleClosedSpline([
      P(115.5, 118.5),
      P(131.0, 121.0),
      P(139.5, 134.0),
      P(133.5, 142.5),
      P(120.0, 134.5)
    ], 4);
    b.addPolygon({
      id: 'pheasant_wing_covert',
      z: zAt(0.56),
      points: wingCovert,
      spine: null,
      fill: PAL.pheasantTail,
      fill2: PAL.pheasantWing,
      stroke: PAL.ink,
      strokeWidth: 1.45 * sc,
      material: 'feather',
      inflate: 0.44,
      maxRadius: 7,
      textureAngle: 0.96,
      inkRole: 'detail'
    });

    b.addPolyline({
      id: 'pheasant_wing_line_1',
      z: zAt(0.60),
      points: sampleOpenSpline([P(123.5, 126.5), P(131.8, 139.0), P(140.2, 153.5)], 3),
      taper: [0.85, 0.25],
      stroke: PAL.pheasantWing2,
      strokeWidth: 1.1 * sc,
      opacity: 0.78,
      material: 'feather',
      carve: -0.35,
      inkRole: 'detail'
    });
    b.addPolyline({
      id: 'pheasant_wing_line_2',
      z: zAt(0.62),
      points: sampleOpenSpline([P(120.5, 130.5), P(128.0, 142.5), P(135.5, 152.5)], 3),
      taper: [0.8, 0.25],
      stroke: PAL.woodHi,
      strokeWidth: 1.0 * sc,
      opacity: 0.65,
      material: 'feather',
      carve: 0.25,
      inkRole: 'detail'
    });

    /* 6) 首・白い頸輪・深緑の頭・鮮やかな赤い顔斑・左向きくちばし（先端 (94.3, 102.4)） */
    var neckRing = ribbonFromSpine([
      PS(117.5, 113.5, 2.3),
      PS(127.5, 114.8, 2.4),
      PS(137.5, 113.2, 2.1)
    ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
    b.addPolygon({
      id: 'pheasant_neck_ring',
      z: zAt(0.68),
      points: neckRing.points,
      spine: null,
      fill: PAL.white,
      fill2: PAL.featherCream2,
      stroke: PAL.ink,
      strokeWidth: 1.25 * sc,
      material: 'feather',
      inflate: 0.36,
      maxRadius: 5,
      textureAngle: 0.05,
      inkRole: 'detail'
    });

    var headPts = sampleClosedSpline([
      P(122.0, 93.8),
      P(133.5, 97.5),
      P(136.0, 108.5),
      P(126.5, 114.2),
      P(115.0, 112.0),
      P(110.8, 104.2),
      P(113.2, 96.8)
    ], 4);
    b.addPolygon({
      id: 'pheasant_head',
      z: zAt(0.74),
      points: headPts,
      spine: [
        PS(116.5, 103.5, 6.2),
        PS(129.0, 104.5, 6.6)
      ],
      fill: PAL.pheasantHead,
      fill2: PAL.pheasantHead2,
      stroke: PAL.ink,
      strokeWidth: 1.9 * sc,
      material: 'feather',
      inflate: 0.64,
      maxRadius: 10,
      textureAngle: 0.2,
      inkRole: 'main'
    });

    /* 左向き鋭いくちばし（先端 (94.3, 102.4)） */
    var beakPts = sampleClosedSpline([
      P(94.5, 102.4),
      P(103.5, 99.0),
      P(113.2, 98.4),
      P(113.8, 105.0),
      P(103.8, 104.6)
    ], 4);
    b.addPolygon({
      id: 'pheasant_beak',
      z: zAt(0.79),
      points: beakPts,
      spine: [PS(95.4, 102.4, 1.3), PS(112.0, 101.8, 2.5)],
      fill: PAL.beak,
      fill2: PAL.beak2,
      stroke: PAL.ink,
      strokeWidth: 1.7 * sc,
      material: 'beak',
      inflate: 0.44,
      maxRadius: 5,
      textureAngle: 0,
      inkRole: 'main'
    });

    /* 目の周りの鮮やかな赤い顔斑（肉垂）＋凛々しい瞳 */
    var redPatch = sampleClosedSpline([
      P(113.2, 99.8),
      P(121.8, 98.2),
      P(125.5, 103.8),
      P(120.5, 108.5),
      P(113.0, 105.8)
    ], 4);
    b.addPolygon({
      id: 'pheasant_red_patch',
      z: zAt(0.84),
      points: redPatch,
      spine: null,
      fill: PAL.pheasantRed,
      fill2: PAL.pheasantRed2,
      stroke: PAL.ink,
      strokeWidth: 1.15 * sc,
      material: 'skin',
      inflate: 0.34,
      maxRadius: 5,
      textureAngle: 0,
      inkRole: 'detail'
    });

    b.addPolygon({
      id: 'pheasant_eye',
      z: zAt(0.89),
      points: circlePolygon(ox + 118.2 * sc, oy + 102.2 * sc, 2.4 * sc, 2.4 * sc, 18),
      spine: null,
      fill: PAL.hair2,
      fill2: PAL.ink,
      stroke: PAL.white,
      strokeWidth: 0.85 * sc,
      material: 'hair',
      inflate: 0.36,
      maxRadius: 4,
      textureAngle: 0,
      inkRole: 'detail'
    });
    b.addPolygon({
      id: 'pheasant_eye_glint',
      z: zAt(0.93),
      points: circlePolygon(ox + 117.4 * sc, oy + 101.4 * sc, 0.85 * sc, 0.85 * sc, 16),
      spine: null,
      fill: PAL.white,
      fill2: PAL.white,
      stroke: null,
      strokeWidth: 0,
      material: 'feather',
      inflate: 0.12,
      maxRadius: 4,
      textureAngle: 0,
      inkRole: 'detail'
    });
  }

  /* --------------------------------------------------------------------------
   * 5.8 「翟」合成ビルダー（上段 2 枚羽根 ＋ 下段左向きキジ）
   * 形声「曜」右側（ox=0, oy=0, sc=1: x:82..194, y:10..190）と
   * 単体部首「翟」（中央ゆったり配置）で共用する。
   * -------------------------------------------------------------------------- */
  function buildTekiRig(b, opts) {
    opts = opts || {};
    var ox = opts.ox || 0;
    var oy = opts.oy || 0;
    var sc = opts.scale !== undefined ? opts.scale : 1.0;
    var z0 = opts.zBase !== undefined ? opts.zBase : 0.04;
    var zSpan = opts.zSpan !== undefined ? opts.zSpan : 0.92;
    function mapCtrl(pts) {
      return pts.map(function (sp) { return [ox + sp[0] * sc, oy + sp[1] * sc, sp[2] * sc]; });
    }

    /* 下段: 左向きキジ */
    pheasantRig(b, {
      ox: ox,
      oy: oy,
      scale: sc,
      zBase: z0,
      zSpan: zSpan * 0.48
    });

    /* 上段右の羽（羽柄下端 y≈82 で軽やかに止め、下段キジとの間に明確な空気の間を空ける） */
    featherPlume(b, {
      idPrefix: 'plume_r',
      zBase: z0 + zSpan * 0.50,
      zSpan: zSpan * 0.23,
      shaftCtrl: mapCtrl([
        [163.0, 12.2, 1.35],
        [185.5, 32.5, 2.15],
        [182.2, 51.5, 2.25],
        [176.5, 68.5, 1.95],
        [173.8, 82.0, 1.45]
      ]),
      widthL: 22.0 * sc,
      widthR: 7.4 * sc,
      notchesL: [0.34, 0.68],
      barbCount: 6,
      scale: sc,
      fill: PAL.featherCream,
      fill2: PAL.featherCream2,
      shadeFill: PAL.goldHi,
      barbStroke: PAL.gold2,
      strokeWidth: 1.75 * sc
    });

    /* 上段左の羽（羽柄下端 y≈81 で止め、キジ頭頂 y≈93.8 との間に約 9..11px のクリアランスを確保） */
    featherPlume(b, {
      idPrefix: 'plume_l',
      zBase: z0 + zSpan * 0.74,
      zSpan: zSpan * 0.24,
      shaftCtrl: mapCtrl([
        [84.6, 11.4, 1.35],
        [109.5, 24.5, 2.05],
        [118.4, 46.5, 2.25],
        [119.5, 66.5, 1.95],
        [119.5, 81.2, 1.45]
      ]),
      widthL: 23.0 * sc,
      widthR: 7.2 * sc,
      notchesL: [0.33, 0.67],
      barbCount: 6,
      scale: sc,
      fill: PAL.featherSky,
      fill2: PAL.featherSky2,
      shadeFill: PAL.birdHi,
      barbStroke: PAL.birdBlue2,
      strokeWidth: 1.75 * sc
    });
  }

  /* ==========================================================================
   * 6. 共通 SceneDoc 構築・BBox・ソート・アフィン変換
   * ========================================================================== */
  function computeInkBBox(shapes) {
    var minX = Infinity;
    var minY = Infinity;
    var maxX = -Infinity;
    var maxY = -Infinity;
    for (var i = 0; i < shapes.length; i++) {
      var s = shapes[i];
      if (s.inkRole === 'glow') continue;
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

  function transformScene(sceneDoc, box, options) {
    options = options || {};
    var sx = box.w / (sceneDoc.width || 200);
    var sy = box.h / (sceneDoc.height || 200);
    var scaleAvg = Math.sqrt(Math.abs(sx * sy));
    var idPrefix = options.idPrefix || '';
    var zMin = options.zRange ? options.zRange[0] : null;
    var zMax = options.zRange ? options.zRange[1] : null;

    function mapPt(p) {
      return [box.x + (p[0] / 200) * box.w, box.y + (p[1] / 200) * box.h];
    }

    var mapped = sceneDoc.shapes.map(function (s) {
      var nextZ = zMin !== null && zMax !== null
        ? round2(lerp(zMin, zMax, clamp(s.z, 0, 1)))
        : s.z;
      nextZ = clamp(nextZ, 0, 1);
      if (s.kind === 'polygon') {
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
          textureAngle: round2(Math.atan2(Math.sin(s.textureAngle) * sy, Math.cos(s.textureAngle) * sx)),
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
    });

    var sorted = sortShapesByZ(mapped);
    return {
      key: sceneDoc.key,
      width: 200,
      height: 200,
      inkBBox: computeInkBBox(sorted),
      dslSource: sceneDoc.dslSource,
      dslBytes: sceneDoc.dslBytes,
      shapes: sorted
    };
  }

  /* ==========================================================================
   * 7. 9 キー（5 モチーフ ＋ 4 部首）の宣言的定義・公式解説・DSL ソース
   * ========================================================================== */
  function buildYoPartScenesInternal() {
    /* 左：日（正円太陽コア中心 (44, 98) ＋ 上下に伸びやかな 12 光芒 y:50..150, x:8..80） */
    var bSun = createBuilder('yo_hi_');
    sunRig(bSun, {
      cx: 44.0,
      cy: 98.0,
      rOuter: 19.0,
      rInner: 14.8,
      rCore: 6.8,
      rayRx: 35.0,
      rayRy: 49.0,
      rayCount: 12,
      zBase: 0.02,
      zSpan: 0.42
    });
    var sunShapes = sortShapesByZ(bSun.shapes);
    var sunDef = DEFINITIONS['日'];
    var sunScene = {
      key: '日',
      width: 200,
      height: 200,
      inkBBox: computeInkBBox(sunShapes),
      dslSource: sunDef.dslSource,
      dslBytes: utf8ByteLength(sunDef.dslSource),
      shapes: sunShapes
    };

    /* 右：翟（x:82..194, y:10..190 等方比率で上 2 枚羽根 ＋ 下左向きキジ） */
    var bTeki = createBuilder('yo_teki_');
    buildTekiRig(bTeki, {
      ox: 0,
      oy: 0,
      scale: 1.0,
      zBase: 0.46,
      zSpan: 0.52
    });
    var tekiShapes = sortShapesByZ(bTeki.shapes);
    var tekiDef = DEFINITIONS['翟'];
    var tekiScene = {
      key: '翟',
      width: 200,
      height: 200,
      inkBBox: computeInkBBox(tekiShapes),
      dslSource: tekiDef.dslSource,
      dslBytes: utf8ByteLength(tekiDef.dslSource),
      shapes: tekiShapes
    };

    return [
      {
        radical: '日',
        role: 'semantic',
        box: { x: 0, y: 0, w: 200, h: 200 },
        scene: sunScene
      },
      {
        radical: '翟',
        role: 'phonetic',
        box: { x: 0, y: 0, w: 200, h: 200 },
        scene: tekiScene
      }
    ];
  }

  var DEFINITIONS = {
    '木': {
      grade: 1,
      kind: 'pictograph',
      kindLabel: '象形',
      stage1Label: '甲骨文',
      officialMemo: '大地に根をはり、枝を左右に広げて立つ木の形をかたどった字',
      summary: '直立幹・左右非対称の上三叉主枝・大地に張る下三叉根と木漏れ日の若葉（甲骨文「木」原典）',
      parts: null,
      dslSource: [
        "defineMotif('木', { stage1: '甲骨文', kind: 'pictograph', seed: 701 }, (rig) => {",
        "  rig.treeRig({",
        "    trunk: {",
        "      top: [94.6, 25.4],",
        "      bottom: [90.6, 174.4],",
        "      barkGrooves: 3",
        "    },",
        "    branches: {",
        "      leftTip: [69.4, 38.2],",
        "      rightTip: [135.0, 36.6],",
        "      asymmetricFork: true,",
        "      twigs: 7",
        "    },",
        "    roots: {",
        "      leftTip: [65.0, 168.0],",
        "      rightTip: [114.6, 161.6],",
        "      earthGlow: true",
        "    },",
        "    foliage: { style: 'airy-canopy-leaves', leaves: 23, inkRole: 'detail' }",
        "  });",
        "});"
      ].join('\n'),
      build: function (opts) {
        var b = createBuilder('ki_');
        treeRig(b, { seed: (opts && opts.seed) || 701 });
        return b.shapes;
      }
    },

    '火': {
      grade: 1,
      kind: 'pictograph',
      kindLabel: '象形',
      stage1Label: '甲骨文',
      officialMemo: 'もえあがる炎と、ちる火の粉の形から生まれた字',
      summary: '薪のない丸底椀型ベースから左右 2 大炎峰と中央山型炎が燃え上がり火の粉が散る姿（甲骨文「火」原典）',
      parts: null,
      dslSource: [
        "defineMotif('火', { stage1: '甲骨文', kind: 'pictograph', seed: 202 }, (rig) => {",
        "  rig.flameRig({",
        "    logs: false,",
        "    bowlBase: {",
        "      bottom: [91.0, 164.5],",
        "      leftWallX: 29.5,",
        "      rightWallX: 170.5",
        "    },",
        "    outerPeaks: {",
        "      leftTip: [22.4, 34.8],",
        "      rightTip: [167.4, 31.2],",
        "      innerMerge: [[69.5, 105.0], [120.5, 101.0]]",
        "    },",
        "    centerPeak: {",
        "      apex: [94.0, 54.4],",
        "      layers: ['outer', 'mid', 'inner', 'white-core']",
        "    },",
        "    sparks: {",
        "      count: 8,",
        "      shape: 'teardrop',",
        "      outerGlow: 3",
        "    }",
        "  });",
        "});"
      ].join('\n'),
      build: function (opts) {
        var b = createBuilder('hi_');
        flameRig(b, { seed: (opts && opts.seed) || 202 });
        return b.shapes;
      }
    },

    '亻': {
      grade: 1,
      kind: 'radical',
      kindLabel: '部首',
      stage1Label: '甲骨文',
      officialMemo: '横向きに立つ人の形',
      summary: '左向きにすらっと立つ古代藍衣の側面立像（甲骨文「人」原典）',
      parts: null,
      dslSource: [
        "definePart('亻', { stage1: '甲骨文', kind: 'radical' }, (rig) => {",
        "  rig.humanSideRig({",
        "    facing: 'left',",
        "    posture: 'upright-calm',",
        "    anchor: { cx: 102, topY: 24, footY: 178 },",
        "    head: {",
        "      profile: 'gentle-side',",
        "      bun: true,",
        "      hairTie: 'gold'",
        "    },",
        "    robe: {",
        "      style: 'indigo-ancient',",
        "      collar: 'linen',",
        "      sash: 'gold-tail',",
        "      folds: 3",
        "    },",
        "    arm: {",
        "      relaxForward: true,",
        "      wideSleeve: true",
        "    }",
        "  });",
        "});"
      ].join('\n'),
      build: function (opts) {
        var b = createBuilder('nin_');
        humanSideRig(b, {
          cx: 102,
          topY: 24,
          footY: 178,
          slim: 1.0,
          resting: false,
          zBase: 0.06,
          zSpan: 0.88
        });
        void opts;
        return b.shapes;
      }
    },

    '休': {
      grade: 1,
      kind: 'ideograph',
      kindLabel: '会意',
      stage1Label: '甲骨文',
      officialMemo: '木のよこで人がからだを休める形',
      summary: '木陰に背中を向けてすらっと立ち息をつく左向きの人と寄り添う木（甲骨文「休」原典）',
      parts: [
        { radical: '亻', box: { x: 0, y: 0, w: 200, h: 200 } },
        { radical: '木', box: { x: 0, y: 0, w: 200, h: 200 } }
      ],
      dslSource: [
        "defineMotif('休', { stage1: '甲骨文', kind: 'ideograph' }, (rig) => {",
        "  rig.treeRig({",
        "    role: 'shade-tree',",
        "    compact: true,",
        "    trunk: { top: [121.1, 40.5], bottom: [118.4, 167.4] },",
        "    branches: { leftTip: [101.2, 56.4], rightTip: [137.0, 57.6] },",
        "    roots: { leftTip: [89.6, 149.4], rightTip: [144.8, 155.4] },",
        "    zRange: [0.04, 0.50]",
        "  });",
        "  rig.humanSideRig({",
        "    role: 'resting-person',",
        "    facing: 'left',",
        "    resting: true,",
        "    anchor: { cx: 74.0, topY: 22.6, footY: 177.2 },",
        "    backBulgeX: 86.2,",
        "    handTip: [55.2, 94.6],",
        "    footX: 69.2,",
        "    zRange: [0.54, 0.96]",
        "  });",
        "});"
      ].join('\n'),
      build: function () {
        var b = createBuilder('kyu_');
        /* 右の木（甲骨文「休」SP1: x:89.2..145.5, y:39.7..168.6） */
        treeRig(b, {
          seed: 711,
          compact: true,
          zBase: 0.04,
          zSpan: 0.46,
          groundRx: 34,
          trunkSpine: [
            [121.1, 41.6, 1.0],
            [120.7, 54.0, 1.9],
            [120.2, 72.0, 3.4],
            [119.4, 106.0, 4.2],
            [118.8, 136.0, 4.4],
            [118.4, 167.0, 1.5]
          ],
          leftBranchSpine: [
            [119.4, 77.0, 3.1],
            [111.0, 66.2, 2.4],
            [101.6, 56.8, 1.2]
          ],
          rightBranchSpine: [
            [120.4, 78.5, 3.1],
            [128.5, 67.8, 2.4],
            [136.8, 58.0, 1.2]
          ],
          leftRootSpine: [
            [118.4, 128.0, 3.6],
            [105.8, 139.0, 2.8],
            [90.2, 149.2, 1.3]
          ],
          rightRootSpine: [
            [119.6, 132.0, 3.6],
            [132.2, 144.2, 2.8],
            [144.4, 155.2, 1.3]
          ],
          twigs: [
            [[108.5, 64.0, 1.35], [100.2, 64.5, 0.85]],
            [[120.4, 59.5, 1.4], [113.2, 51.0, 0.85]],
            [[120.5, 56.5, 1.35], [128.2, 48.5, 0.85]],
            [[129.0, 67.5, 1.35], [136.8, 69.2, 0.85]]
          ],
          foliageClusters: [
            { cx: 100.5, cy: 55.2, rx: 10.6, ry: 7.6, rot: -20, tone: 'deep' },
            { cx: 110.2, cy: 48.5, rx: 9.8, ry: 7.2, rot: -12, tone: 'mid' },
            { cx: 120.8, cy: 42.2, rx: 11.4, ry: 8.0, rot: -4, tone: 'deep' },
            { cx: 130.5, cy: 48.5, rx: 9.8, ry: 7.2, rot: 14, tone: 'mid' },
            { cx: 136.2, cy: 57.2, rx: 10.2, ry: 7.4, rot: 20, tone: 'deep' },
            { cx: 101.2, cy: 64.2, rx: 8.2, ry: 6.0, rot: -14, tone: 'mid' },
            { cx: 135.2, cy: 67.5, rx: 8.2, ry: 6.0, rot: 16, tone: 'mid' }
          ],
          leaves: [
            { x: 101.2, y: 56.0, len: 10.4, width: 5.6, angleDeg: -152, bend: -1.0, tone: 'fresh' },
            { x: 103.5, y: 56.5, len: 10.0, width: 5.4, angleDeg: -106, bend: 0.9, tone: 'mid' },
            { x: 111.5, y: 50.5, len: 9.8, width: 5.4, angleDeg: -128, bend: -0.9, tone: 'fresh' },
            { x: 120.2, y: 43.2, len: 10.6, width: 5.8, angleDeg: -126, bend: -0.9, tone: 'fresh' },
            { x: 121.0, y: 42.8, len: 9.8, width: 5.6, angleDeg: -82, bend: 0.8, tone: 'fresh' },
            { x: 121.8, y: 43.2, len: 10.4, width: 5.6, angleDeg: -42, bend: 0.9, tone: 'mid' },
            { x: 129.0, y: 49.5, len: 9.8, width: 5.4, angleDeg: -52, bend: 0.9, tone: 'fresh' },
            { x: 134.8, y: 57.5, len: 10.2, width: 5.6, angleDeg: -36, bend: 1.0, tone: 'fresh' },
            { x: 133.8, y: 60.2, len: 9.6, width: 5.2, angleDeg: 14, bend: 0.9, tone: 'mid' },
            { x: 102.0, y: 63.5, len: 9.2, width: 5.0, angleDeg: 168, bend: 0.8, tone: 'fresh' },
            { x: 133.2, y: 68.5, len: 9.0, width: 5.0, angleDeg: 22, bend: -0.8, tone: 'mid' }
          ]
        });

        /* 左の人（甲骨文「休」SP0: x:54.5..87.5, y:22.1..177.9、等方自然頭身） */
        humanSideRig(b, {
          cx: 74.0,
          topY: 22.8,
          footY: 177.0,
          scale: 0.98,
          slim: 0.72,
          backBulgeX: 86.2,
          handX: 55.6,
          handY: 94.4,
          footX: 69.2,
          resting: true,
          zBase: 0.54,
          zSpan: 0.42
        });

        return b.shapes;
      }
    },

    '鳥': {
      grade: 2,
      kind: 'pictograph',
      kindLabel: '象形',
      stage1Label: '甲骨文',
      officialMemo: 'くちばしと羽、とまる足を描いた小鳥の形',
      summary: '滑らかな丸い頭冠・大きな瞳・左向きの鋭いくちばし・右斜め下へ張る翼・とまる足と尾羽（甲骨文「鳥」原典）',
      parts: null,
      dslSource: [
        "defineMotif('鳥', { stage1: '甲骨文', kind: 'pictograph' }, (rig) => {",
        "  rig.birdSideRig({",
        "    facing: 'left',",
        "    head: {",
        "      crownApex: [96.2, 24.6],",
        "      smoothArch: true,",
        "      eyeCenter: [96.0, 44.0]",
        "    },",
        "    beak: {",
        "      tip: [60.2, 44.1],",
        "      splitUpperLower: true",
        "    },",
        "    body: { chestFrontX: 86.2, belly: 'cream' },",
        "    wing: {",
        "      layers: ['primary', 'secondary', 'covert'],",
        "      rightMost: [138.2, 121.5],",
        "      tip: [131.6, 150.2]",
        "    },",
        "    perchFeet: { fork: [105.4, 144.4], clawTip: [119.5, 154.8] },",
        "    tail: { bottomTip: [106.8, 173.0] }",
        "  });",
        "});"
      ].join('\n'),
      build: function () {
        var b = createBuilder('tori_');
        birdSideRig(b, {});
        return b.shapes;
      }
    },

    '日': {
      grade: 1,
      kind: 'radical',
      kindLabel: '部首',
      stage1Label: '部品古文字',
      officialMemo: '空にかがやく太陽の形',
      summary: '金文の太陽核と呼応する正円コアと 12 本の入り抜き光芒・陽光コロナ',
      parts: null,
      dslSource: [
        "definePart('日', { stage1: '部品古文字', kind: 'radical' }, (rig) => {",
        "  rig.sunRig({",
        "    center: [100, 100],",
        "    core: {",
        "      outerR: 44,",
        "      innerR: 34.3,",
        "      centerNucleusR: 15.8,",
        "      perfectCircle: true",
        "    },",
        "    rays: {",
        "      count: 12,",
        "      envelopeRx: 82,",
        "      envelopeRy: 82,",
        "      alternating: true",
        "    },",
        "    corona: { layers: 2, role: 'glow' },",
        "    sparkles: { count: 4, role: 'glow' }",
        "  });",
        "});"
      ].join('\n'),
      build: function () {
        var b = createBuilder('nichi_');
        sunRig(b, {
          cx: 100,
          cy: 100,
          rOuter: 44,
          rInner: 34.3,
          rCore: 15.8,
          rayRx: 82,
          rayRy: 82,
          rayCount: 12,
          zBase: 0.04,
          zSpan: 0.90
        });
        return b.shapes;
      }
    },

    '羽': {
      grade: 2,
      kind: 'radical',
      kindLabel: '部首',
      stage1Label: '甲骨文',
      officialMemo: '鳥の二枚の羽根の形',
      summary: '右へ優美な弧を描いて降り左側に切れ込み羽弁と羽枝を広げる 2 枚の羽根（甲骨文「羽」原典）',
      parts: null,
      dslSource: [
        "definePart('羽', { stage1: '甲骨文', kind: 'radical' }, (rig) => {",
        "  rig.featherPlume({",
        "    id: 'right',",
        "    palette: 'cream-gold',",
        "    shaft: [[126, 26], [160, 62], [156, 118], [142, 174]],",
        "    vaneWidth: { left: 32, right: 8 },",
        "    notchesL: [0.34, 0.68],",
        "    barbs: 7,",
        "    zRange: [0.10, 0.48]",
        "  });",
        "  rig.featherPlume({",
        "    id: 'left',",
        "    palette: 'sky-cream',",
        "    shaft: [[50, 26], [86, 60], [92, 118], [86, 174]],",
        "    vaneWidth: { left: 33, right: 8 },",
        "    notchesL: [0.33, 0.67],",
        "    barbs: 7,",
        "    zRange: [0.52, 0.92]",
        "  });",
        "});"
      ].join('\n'),
      build: function () {
        var b = createBuilder('hane_');
        featherPlume(b, {
          idPrefix: 'r',
          zBase: 0.10,
          zSpan: 0.38,
          shaftCtrl: [
            [126.0, 26.0, 2.0],
            [158.0, 62.0, 3.0],
            [154.0, 118.0, 3.2],
            [142.0, 174.0, 2.3]
          ],
          widthL: 32.0,
          widthR: 8.0,
          notchesL: [0.34, 0.68],
          barbCount: 7,
          scale: 1.25,
          fill: PAL.featherCream,
          fill2: PAL.featherCream2,
          shadeFill: PAL.goldHi,
          barbStroke: PAL.gold2,
          strokeWidth: 2.1
        });
        featherPlume(b, {
          idPrefix: 'l',
          zBase: 0.52,
          zSpan: 0.40,
          shaftCtrl: [
            [52.0, 26.0, 2.0],
            [86.0, 60.0, 3.0],
            [92.0, 118.0, 3.2],
            [86.0, 174.0, 2.3]
          ],
          widthL: 33.0,
          widthR: 8.0,
          notchesL: [0.33, 0.67],
          barbCount: 7,
          scale: 1.25,
          fill: PAL.featherSky,
          fill2: PAL.featherSky2,
          shadeFill: PAL.birdHi,
          barbStroke: PAL.birdBlue2,
          strokeWidth: 2.1
        });
        return b.shapes;
      }
    },

    '翟': {
      grade: 2,
      kind: 'radical',
      kindLabel: '部首',
      stage1Label: '甲骨文',
      officialMemo: '冠羽と長い尾羽を持つ、きじ（山鳥）の形（音テキ→ヨウ）',
      summary: '上段の弧を描く 2 枚羽根と下段の冠羽・赤顔斑・白頸輪・後方長尾の左向きキジ（甲骨文「翟」原典）',
      parts: null,
      dslSource: [
        "definePart('翟', { stage1: '甲骨文', kind: 'radical' }, (rig) => {",
        "  rig.pheasantRig({",
        "    facing: 'left',",
        "    crest: 'double-rear-plume',",
        "    face: { redPatch: true, neckRing: 'white' },",
        "    feet: { underBelly: true, forkedToes: true },",
        "    wing: 'folded-diagonal',",
        "    tail: { rearLongSweep: true, barred: true },",
        "    zRange: [0.04, 0.48]",
        "  });",
        "  rig.featherPlume({",
        "    id: 'top_right',",
        "    palette: 'cream-gold',",
        "    notchesL: [0.34, 0.68],",
        "    zRange: [0.50, 0.73]",
        "  });",
        "  rig.featherPlume({",
        "    id: 'top_left',",
        "    palette: 'sky-cream',",
        "    notchesL: [0.33, 0.67],",
        "    zRange: [0.74, 0.96]",
        "  });",
        "});"
      ].join('\n'),
      build: function () {
        /* 200x200 中央に等方配置（元座標 x:82..194 -> 中心 138 を x=100 へ平行移動） */
        var b = createBuilder('teki_');
        buildTekiRig(b, {
          ox: -36.0,
          oy: 2.0,
          scale: 0.98,
          zBase: 0.04,
          zSpan: 0.92
        });
        return b.shapes;
      }
    },

    '曜': {
      grade: 2,
      kind: 'phono',
      kindLabel: '形声',
      stage1Label: '部品古文字',
      officialMemo: '太陽の光を表す「日」と、キジの形の音符「翟（ヨウ）」を合わせた字',
      summary: '左に正円コア＋伸びやか光芒の「日」、右に 2 枚羽根＋左向きキジの「翟」を等方直描き合成',
      parts: [
        { radical: '日', box: { x: 0, y: 0, w: 200, h: 200 } },
        { radical: '翟', box: { x: 0, y: 0, w: 200, h: 200 } }
      ],
      dslSource: [
        "defineMotif('曜', { stage1: '部品古文字', kind: 'phono' }, (rig) => {",
        "  rig.phonoPart('日', { role: 'semantic', box: [0, 0, 200, 200] }, () => {",
        "    rig.sunRig({",
        "      center: [44, 98],",
        "      core: { outerR: 19, perfectCircle: true },",
        "      rays: { count: 12, envelopeRx: 35, envelopeRy: 49 },",
        "      zRange: [0.02, 0.44]",
        "    });",
        "  });",
        "  rig.phonoPart('翟', { role: 'phonetic', box: [0, 0, 200, 200] }, () => {",
        "    rig.tekiRig({",
        "      plumes: { leftTop: [84.6, 11.6], rightTop: [163.0, 12.6] },",
        "      pheasant: {",
        "        beakTip: [94.5, 102.4],",
        "        feetTips: [[94.8, 187.8], [122.4, 182.4]],",
        "        wingTip: [143.8, 159.4],",
        "        tailTip: [186.2, 161.2]",
        "      },",
        "      zRange: [0.46, 0.98]",
        "    });",
        "  });",
        "});"
      ].join('\n'),
      build: function () {
        var partScenes = buildYoPartScenesInternal();
        return partScenes[0].scene.shapes.concat(partScenes[1].scene.shapes);
      }
    }
  };

  /* ==========================================================================
   * 8. 公開 API（getMotifMeta / buildScene / buildPhonoPartScenes / transformScene / validateAll）
   * ========================================================================== */
  function getMotifMeta(key) {
    var def = DEFINITIONS[key];
    if (!def) {
      throw new Error('未知のモチーフ／部首キーです: ' + String(key));
    }
    var src = def.dslSource;
    return {
      key: key,
      grade: def.grade,
      kind: def.kind,
      kindLabel: def.kindLabel,
      summary: def.summary,
      officialMemo: def.officialMemo,
      stage1Label: def.stage1Label,
      parts: def.parts
        ? def.parts.map(function (p) {
            return {
              radical: p.radical,
              box: { x: p.box.x, y: p.box.y, w: p.box.w, h: p.box.h }
            };
          })
        : null,
      dslSource: src,
      dslLines: src.split('\n').length,
      dslBytes: utf8ByteLength(src)
    };
  }

  function buildScene(key, options) {
    var def = DEFINITIONS[key];
    if (!def) {
      throw new Error('未知のモチーフ／部首キーです: ' + String(key));
    }
    var rawShapes = def.build(options || {});
    var sorted = sortShapesByZ(rawShapes);
    var src = def.dslSource;
    return {
      key: key,
      width: 200,
      height: 200,
      inkBBox: computeInkBBox(sorted),
      dslSource: src,
      dslBytes: utf8ByteLength(src),
      shapes: sorted
    };
  }

  /* 形声字「曜」の等倍 200x200 赤青色分け用 2 部品シーンを返す（他キーは null） */
  function buildPhonoPartScenes(key) {
    if (key !== '曜') return null;
    return buildYoPartScenesInternal();
  }

  function assert(cond, msg) {
    if (!cond) {
      throw new Error('[App17RigDSL 検証エラー] ' + msg);
    }
  }

  /* SceneDoc 1 件のスキーマ完全検証 */
  function validateSceneDoc(doc, label) {
    assert(doc && doc.width === 200 && doc.height === 200, label + ': width/height が 200 ではない');
    assert(Array.isArray(doc.shapes) && doc.shapes.length > 0, label + ': shapes が空');
    assert(typeof doc.dslSource === 'string' && doc.dslSource.length > 0, label + ': dslSource が空');
    assert(doc.dslBytes === utf8ByteLength(doc.dslSource), label + ': dslBytes 不一致');

    var prevZ = -1;
    var ids = {};
    var polyCount = 0;
    var lineCount = 0;
    var maxPolyPts = 0;
    var maxLinePts = 0;

    for (var i = 0; i < doc.shapes.length; i++) {
      var s = doc.shapes[i];
      var tag = label + '#' + i + '(' + s.id + ')';
      assert(typeof s.id === 'string' && s.id.length > 0, tag + ': id 無効');
      assert(!ids[s.id], tag + ': id 重複');
      ids[s.id] = true;

      assert(typeof s.z === 'number' && isFinite(s.z) && s.z >= 0 && s.z <= 1, tag + ': z 範囲外 ' + s.z);
      assert(s.z >= prevZ - 1e-9, tag + ': z が昇順ではない (' + s.z + ' < ' + prevZ + ')');
      prevZ = s.z;

      assert(VALID_MATERIALS[s.material], tag + ': 未定義 material ' + s.material);
      assert(VALID_INK_ROLES[s.inkRole], tag + ': 未定義 inkRole ' + s.inkRole);
      assert(typeof s.opacity === 'number' && isFinite(s.opacity) && s.opacity >= 0 && s.opacity <= 1, tag + ': opacity 範囲外');
      assert(Array.isArray(s.points), tag + ': points が配列ではない');

      for (var p = 0; p < s.points.length; p++) {
        var pt = s.points[p];
        assert(
          Array.isArray(pt) && pt.length === 2 && isFinite(pt[0]) && isFinite(pt[1]),
          tag + ': points[' + p + '] が有限座標ではない'
        );
      }

      if (s.kind === 'polygon') {
        polyCount++;
        assert(s.points.length >= 16 && s.points.length <= 96, tag + ': polygon 点数違反 ' + s.points.length);
        if (s.points.length > maxPolyPts) maxPolyPts = s.points.length;
        assert(dist(s.points[0], s.points[s.points.length - 1]) > 1e-4, tag + ': 始点と終点が重複');
        assert(!hasSelfIntersection(s.points), tag + ': ポリゴンに自己交差あり');
        if (s.spine !== null) {
          assert(Array.isArray(s.spine), tag + ': spine が配列または null ではない');
          for (var sp = 0; sp < s.spine.length; sp++) {
            var sv = s.spine[sp];
            assert(
              Array.isArray(sv) && sv.length === 3 && isFinite(sv[0]) && isFinite(sv[1]) && isFinite(sv[2]),
              tag + ': spine[' + sp + '] 無効'
            );
          }
        }
        assert(HEX6_RE.test(s.fill), tag + ': fill が #rrggbb ではない ' + s.fill);
        assert(HEX6_RE.test(s.fill2), tag + ': fill2 が #rrggbb ではない ' + s.fill2);
        assert(s.stroke === null || HEX6_RE.test(s.stroke), tag + ': stroke が #rrggbb または null ではない ' + s.stroke);
        assert(typeof s.strokeWidth === 'number' && isFinite(s.strokeWidth) && s.strokeWidth >= 0 && s.strokeWidth <= 4.0, tag + ': strokeWidth 範囲外 ' + s.strokeWidth);
        assert(typeof s.inflate === 'number' && isFinite(s.inflate) && s.inflate >= 0.08 && s.inflate <= 1.15, tag + ': inflate 範囲外 ' + s.inflate);
        assert(typeof s.maxRadius === 'number' && isFinite(s.maxRadius) && s.maxRadius >= 4 && s.maxRadius <= 32, tag + ': maxRadius 範囲外 ' + s.maxRadius);
        assert(typeof s.textureAngle === 'number' && isFinite(s.textureAngle), tag + ': textureAngle が有限数ではない');
      } else if (s.kind === 'polyline') {
        lineCount++;
        assert(s.points.length >= 2 && s.points.length <= 64, tag + ': polyline 点数違反 ' + s.points.length);
        if (s.points.length > maxLinePts) maxLinePts = s.points.length;
        assert(
          Array.isArray(s.taper) && s.taper.length === 2 && isFinite(s.taper[0]) && isFinite(s.taper[1]) && s.taper[0] > 0 && s.taper[1] > 0,
          tag + ': taper 無効'
        );
        assert(HEX6_RE.test(s.stroke), tag + ': polyline stroke が #rrggbb ではない ' + s.stroke);
        assert(typeof s.strokeWidth === 'number' && isFinite(s.strokeWidth) && s.strokeWidth >= 0.6 && s.strokeWidth <= 3.5, tag + ': polyline strokeWidth 範囲外 ' + s.strokeWidth);
        assert(typeof s.carve === 'number' && isFinite(s.carve) && s.carve >= -1 && s.carve <= 1, tag + ': carve 範囲外 ' + s.carve);
      } else {
        assert(false, tag + ': 未知の shape.kind ' + s.kind);
      }
    }

    var bb = doc.inkBBox;
    var recomputed = computeInkBBox(doc.shapes);
    assert(
      bb && isFinite(bb.x) && isFinite(bb.y) && isFinite(bb.w) && isFinite(bb.h) && bb.w > 10 && bb.h > 10,
      label + ': inkBBox が不正'
    );
    assert(
      Math.abs(bb.x - recomputed.x) < 0.05 &&
      Math.abs(bb.y - recomputed.y) < 0.05 &&
      Math.abs(bb.w - recomputed.w) < 0.05 &&
      Math.abs(bb.h - recomputed.h) < 0.05,
      label + ': inkBBox が再計算値と不一致'
    );

    return {
      polyCount: polyCount,
      lineCount: lineCount,
      maxPolyPts: maxPolyPts,
      maxLinePts: maxLinePts
    };
  }

  /* 骨格頂点が指定アンカー座標に近接存在するかを確認するヘルパー */
  function minDistanceToAnchor(shapes, targetPt, filterFn) {
    var best = Infinity;
    for (var i = 0; i < shapes.length; i++) {
      var s = shapes[i];
      if (s.inkRole === 'glow') continue;
      if (filterFn && !filterFn(s)) continue;
      for (var j = 0; j < s.points.length; j++) {
        var d = dist(s.points[j], targetPt);
        if (d < best) best = d;
      }
    }
    return best;
  }

  /* Stage 1 古文字実測骨格との整合検証（5 モチーフ） */
  function validateStage1Alignment(docsByKey, yoParts) {
    /* ① 木: 甲骨文 x:64.3..135.7, y:24.2..175.9、葉は detail で枝幹 main が主役 */
    var ki = docsByKey['木'];
    assert(Math.abs(ki.inkBBox.x - 64.3) <= 10, '木: 左端が甲骨文骨格から乖離 ' + ki.inkBBox.x);
    assert(Math.abs((ki.inkBBox.x + ki.inkBBox.w) - 135.7) <= 12, '木: 右端が甲骨文骨格から乖離');
    assert(Math.abs(ki.inkBBox.y - 24.2) <= 10, '木: 上端が甲骨文骨格から乖離 ' + ki.inkBBox.y);
    assert(Math.abs((ki.inkBBox.y + ki.inkBBox.h) - 175.9) <= 8, '木: 下端が甲骨文骨格から乖離');
    var kiMainFilter = function (s) { return s.inkRole === 'main'; };
    assert(minDistanceToAnchor(ki.shapes, [94.6, 24.2], kiMainFilter) <= 6, '木: 中央主梢アンカーずれ');
    assert(minDistanceToAnchor(ki.shapes, [69.0, 37.5], kiMainFilter) <= 6, '木: 左主枝アンカーずれ');
    assert(minDistanceToAnchor(ki.shapes, [135.7, 35.9], kiMainFilter) <= 6, '木: 右主枝アンカーずれ');
    assert(minDistanceToAnchor(ki.shapes, [64.3, 168.5], kiMainFilter) <= 6, '木: 左長根アンカーずれ');
    assert(minDistanceToAnchor(ki.shapes, [115.2, 162.1], kiMainFilter) <= 6, '木: 右根アンカーずれ');
    assert(
      ki.shapes.every(function (s) { return !(s.material === 'foliage' && s.inkRole === 'main'); }),
      '木: 葉が inkRole=main になっており枝骨格を覆う恐れあり'
    );

    /* ② 火: 甲骨文 x:21.5..178.5, y:28.5..171.5、薪（wood）ゼロ、左右外峰が中央峰より高い */
    var hi = docsByKey['火'];
    assert(
      hi.shapes.every(function (s) { return s.material !== 'wood'; }),
      '火: 薪（material=wood）が混入しています'
    );
    assert(Math.abs(hi.inkBBox.x - 21.5) <= 8, '火: 左端が甲骨文骨格から乖離 ' + hi.inkBBox.x);
    assert(Math.abs((hi.inkBBox.x + hi.inkBBox.w) - 178.5) <= 8, '火: 右端が甲骨文骨格から乖離');
    assert(Math.abs(hi.inkBBox.y - 28.5) <= 8, '火: 上端が甲骨文骨格から乖離 ' + hi.inkBBox.y);
    assert(Math.abs((hi.inkBBox.y + hi.inkBBox.h) - 171.5) <= 8, '火: 下端が甲骨文骨格から乖離');
    var hiMainFilter = function (s) { return s.inkRole === 'main'; };
    assert(minDistanceToAnchor(hi.shapes, [21.5, 32.4], hiMainFilter) <= 7, '火: 左外峰アンカーずれ');
    assert(minDistanceToAnchor(hi.shapes, [167.3, 28.5], hiMainFilter) <= 7, '火: 右外峰アンカーずれ');
    assert(minDistanceToAnchor(hi.shapes, [94.0, 54.4], hiMainFilter) <= 7, '火: 中央峰アンカーずれ');
    assert(minDistanceToAnchor(hi.shapes, [89.9, 171.5], hiMainFilter) <= 7, '火: 丸底椀アンカーずれ');

    /* ③ 休: 甲骨文 x:54.5..145.5, y:22.1..177.9（左人＋右木の寄り添い骨格） */
    var kyu = docsByKey['休'];
    assert(Math.abs(kyu.inkBBox.x - 54.5) <= 6, '休: 左端が甲骨文骨格から乖離 ' + kyu.inkBBox.x);
    assert(Math.abs((kyu.inkBBox.x + kyu.inkBBox.w) - 145.5) <= 6, '休: 右端が甲骨文骨格から乖離');
    assert(Math.abs(kyu.inkBBox.y - 22.1) <= 6, '休: 上端が甲骨文骨格から乖離 ' + kyu.inkBBox.y);
    assert(Math.abs((kyu.inkBBox.y + kyu.inkBBox.h) - 177.9) <= 6, '休: 下端が甲骨文骨格から乖離');
    assert(minDistanceToAnchor(kyu.shapes, [54.5, 94.3]) <= 6, '休: 人の手先アンカーずれ');
    assert(minDistanceToAnchor(kyu.shapes, [87.5, 88.6]) <= 6, '休: 人の背中アンカーずれ');
    assert(minDistanceToAnchor(kyu.shapes, [121.1, 39.7]) <= 6, '休: 右木の幹上端アンカーずれ');
    assert(minDistanceToAnchor(kyu.shapes, [145.5, 155.7]) <= 6, '休: 右木の右根アンカーずれ');

    /* ④ 鳥: 甲骨文 x:59.9..140.1, y:24.4..175.6（左向き小鳥） */
    var tori = docsByKey['鳥'];
    assert(Math.abs(tori.inkBBox.x - 59.9) <= 6, '鳥: 左端（くちばし）が甲骨文骨格から乖離 ' + tori.inkBBox.x);
    assert(Math.abs((tori.inkBBox.x + tori.inkBBox.w) - 140.1) <= 6, '鳥: 右端（翼）が甲骨文骨格から乖離');
    assert(Math.abs(tori.inkBBox.y - 24.4) <= 6, '鳥: 上端（丸い頭冠）が甲骨文骨格から乖離 ' + tori.inkBBox.y);
    assert(Math.abs((tori.inkBBox.y + tori.inkBBox.h) - 175.6) <= 6, '鳥: 下端（尾羽）が甲骨文骨格から乖離');
    assert(minDistanceToAnchor(tori.shapes, [59.9, 44.1]) <= 5, '鳥: くちばし先端アンカーずれ');
    assert(minDistanceToAnchor(tori.shapes, [96.2, 24.4]) <= 5, '鳥: 頭頂アーチアンカーずれ');
    assert(minDistanceToAnchor(tori.shapes, [131.5, 152.3]) <= 6, '鳥: 翼端アンカーずれ');
    assert(minDistanceToAnchor(tori.shapes, [120.8, 155.9]) <= 6, '鳥: とまる足爪先アンカーずれ');
    assert(minDistanceToAnchor(tori.shapes, [107.6, 175.6]) <= 6, '鳥: 尾羽最下端アンカーずれ');

    /* ⑤ 曜: 部品古文字 日（x:8..80, y:50..150 正円コア）＋ 翟（x:82..194, y:10..190） */
    var sunPart = yoParts[0].scene;
    var tekiPart = yoParts[1].scene;
    assert(Math.abs(sunPart.inkBBox.x - 8.0) <= 6, '曜/日: 左端乖離 ' + sunPart.inkBBox.x);
    assert(Math.abs((sunPart.inkBBox.x + sunPart.inkBBox.w) - 80.0) <= 6, '曜/日: 右端乖離');
    assert(Math.abs(sunPart.inkBBox.y - 50.15) <= 6, '曜/日: 上端乖離 ' + sunPart.inkBBox.y);
    assert(Math.abs((sunPart.inkBBox.y + sunPart.inkBBox.h) - 149.85) <= 6, '曜/日: 下端乖離');
    /* 太陽本体コアが正円であることを検証 */
    var sunDisc = sunPart.shapes.filter(function (s) { return s.id === 'yo_hi_sun_outer_disc'; })[0];
    assert(sunDisc, '曜/日: sun_outer_disc が見つかりません');
    var discBox = computeInkBBox([sunDisc]);
    assert(Math.abs(discBox.w - discBox.h) <= 0.6, '曜/日: 太陽本体コアが正円ではない (' + discBox.w + 'x' + discBox.h + ')');

    assert(Math.abs(tekiPart.inkBBox.x - 82.0) <= 8, '曜/翟: 左端乖離 ' + tekiPart.inkBBox.x);
    assert(Math.abs((tekiPart.inkBBox.x + tekiPart.inkBBox.w) - 194.0) <= 8, '曜/翟: 右端乖離');
    assert(Math.abs(tekiPart.inkBBox.y - 10.0) <= 6, '曜/翟: 上端乖離 ' + tekiPart.inkBBox.y);
    assert(Math.abs((tekiPart.inkBBox.y + tekiPart.inkBBox.h) - 190.0) <= 6, '曜/翟: 下端乖離');
    assert(minDistanceToAnchor(tekiPart.shapes, [94.3, 102.4]) <= 5, '曜/翟: キジくちばし先端アンカーずれ');
    assert(minDistanceToAnchor(tekiPart.shapes, [177.8, 154.7]) <= 6, '曜/翟: キジ長尾羽アンカーずれ');
    assert(minDistanceToAnchor(tekiPart.shapes, [144.5, 161.5]) <= 6, '曜/翟: キジ翼端アンカーずれ');
    assert(minDistanceToAnchor(tekiPart.shapes, [93.6, 189.9]) <= 6, '曜/翟: キジ前趾アンカーずれ');
    assert(minDistanceToAnchor(tekiPart.shapes, [124.0, 183.3]) <= 6, '曜/翟: キジ後趾アンカーずれ');
  }

  function validateAll() {
    var summary = [];
    var docsByKey = {};

    for (var k = 0; k < ALL_KEYS.length; k++) {
      var key = ALL_KEYS[k];
      var meta = getMotifMeta(key);
      var doc = buildScene(key);
      docsByKey[key] = doc;

      assert(meta.key === key, key + ': meta.key 不一致');
      assert(typeof meta.officialMemo === 'string' && meta.officialMemo.length > 0, key + ': officialMemo が空');
      assert(
        meta.stage1Label === '甲骨文' || meta.stage1Label === '部品古文字',
        key + ': stage1Label 不正 ' + meta.stage1Label
      );
      assert(
        meta.dslLines >= 15 && meta.dslLines <= 24,
        key + ': dslLines が 15..24 の範囲外 (' + meta.dslLines + ')'
      );
      assert(meta.dslBytes > 0, key + ': dslBytes 異常');
      assert(doc.dslSource === meta.dslSource && doc.dslBytes === meta.dslBytes, key + ': dsl メタ不一致');

      var stats = validateSceneDoc(doc, key);

      /* 非「曜」キーでは buildPhonoPartScenes が null を返すこと */
      if (key !== '曜') {
        assert(buildPhonoPartScenes(key) === null, key + ': buildPhonoPartScenes は null であるべき');
      }

      var bb = doc.inkBBox;
      summary.push({
        key: key,
        kind: meta.kindLabel,
        stage1: meta.stage1Label,
        shapes: doc.shapes.length,
        polygons: stats.polyCount,
        polylines: stats.lineCount,
        maxPolyPts: stats.maxPolyPts,
        maxLinePts: stats.maxLinePts,
        dslLines: meta.dslLines,
        dslBytes: meta.dslBytes,
        inkBBox: bb.x + ',' + bb.y + ' ' + bb.w + 'x' + bb.h
      });
    }

    /* buildPhonoPartScenes('曜') の構造検証および buildScene('曜') との完全一致検証 */
    var yoParts = buildPhonoPartScenes('曜');
    assert(Array.isArray(yoParts) && yoParts.length === 2, '曜: buildPhonoPartScenes が長さ 2 ではない');
    assert(yoParts[0].radical === '日' && yoParts[0].role === 'semantic', '曜: part[0] が 日/semantic ではない');
    assert(yoParts[1].radical === '翟' && yoParts[1].role === 'phonetic', '曜: part[1] が 翟/phonetic ではない');
    for (var pi = 0; pi < 2; pi++) {
      var bx = yoParts[pi].box;
      assert(bx && bx.x === 0 && bx.y === 0 && bx.w === 200 && bx.h === 200, '曜: part[' + pi + '].box が 200x200 等倍ではない');
      validateSceneDoc(yoParts[pi].scene, '曜/part[' + pi + ':' + yoParts[pi].radical + ']');
    }
    var mergedYoShapes = sortShapesByZ(yoParts[0].scene.shapes.concat(yoParts[1].scene.shapes));
    var yoDoc = docsByKey['曜'];
    assert(mergedYoShapes.length === yoDoc.shapes.length, '曜: buildScene と buildPhonoPartScenes 結合の shape 数が不一致');
    for (var mi = 0; mi < mergedYoShapes.length; mi++) {
      assert(
        mergedYoShapes[mi].id === yoDoc.shapes[mi].id &&
        mergedYoShapes[mi].z === yoDoc.shapes[mi].z &&
        mergedYoShapes[mi].points.length === yoDoc.shapes[mi].points.length,
        '曜: buildScene と buildPhonoPartScenes 結合が shape[' + mi + '] で不一致'
      );
    }

    /* Stage 1 古文字実測骨格座標との整合検証 */
    validateStage1Alignment(docsByKey, yoParts);

    return summary;
  }

  var api = {
    MOTIF_KEYS: MOTIF_KEYS.slice(),
    PART_KEYS: PART_KEYS.slice(),
    getMotifMeta: getMotifMeta,
    buildScene: buildScene,
    buildPhonoPartScenes: buildPhonoPartScenes,
    transformScene: transformScene,
    validateAll: validateAll
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root && typeof root === 'object') {
    root.App17RigDSL = api;
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
