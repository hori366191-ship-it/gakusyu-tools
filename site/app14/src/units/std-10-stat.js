/* ================================================================== */
/* 単元10（標準版）「統計 — 数字のうしろにある「本当」を見抜くメガネ」  */
/*   src/units/std-10-stat.js（stat_std：order 9、女性ボイス）          */
/*   ※冒頭表記の order:9 由来。ファイル名は std-10。                   */
/*   厳密版 stat.js とは完全に分離したキー・状態・プロンプトを使う。      */
/*   （key: stat_std / S.sts* / ステップID sts1-*〜sts4-* /             */
/*     プロンプト sts_n・sts_hit / アルファ S.sts1A〜S.sts4A）          */
/*   台本正本：docs/app14-scripts/10-統計.md（全4シーン・12ステップ）    */
/*   build.mjs が template.html の IIFE 内（registerExternalUnit の位置） */
/*   へ結合する独立した断片。外側とは registerExternalUnit だけでつながる。 */
/* ================================================================== */
(function () {
  'use strict';

  var STS_TAU = Math.PI * 2;
  var STS_RED = '#C0392B';
  var STS_GREEN = '#1E7A4C';
  var STS_BLUE = '#2B5B84';
  var STS_P0 = 0.54;

  /* ------------------------------------------------------------------ */
  /* 音声の実測長（build 時に自動で埋まる。空なら dur だけで進行する）     */
  /* ------------------------------------------------------------------ */
  var STD_AUDIO_MS = {
    /*__AUTO_AUDIO_MS__*/
    'sts1-hook': 30372,
    'sts1-mean': 32868,
    'sts1-spread': 29892,
    'sts1-causal': 32868,
    'sts2-poll': 32508,
    'sts2-bias': 34890,
    'sts2-ci': 34188,
    'sts2-play': 13164,
    'sts3-test': 32340,
    'sts3-line': 41412,
    'sts3-play': 13548,
    'sts4-wrap': 28836,
  };

  /* 各ステップの設計尺（台本の想定尺どおり） */
  var S1_DUR = [24000, 25000, 22000, 25000];
  var S2_DUR = [25000, 26000, 26000, 15000];
  var S3_DUR = [25000, 29000, 15000];
  var S4_DUR = [24000];

  /* ------------------------------------------------------------------ */
  /* 小道具（文字サイズは 1280 で 軸11px・数値14px・見出し16px を下限に）  */
  /* ------------------------------------------------------------------ */
  function stsNarrow() { return W < 620; }
  function stsAs() { return fsAxis(); }
  function stsNote() { return fsNote(); }
  function stsVal() { return fsValue(); }
  function stsTitle() { return fsTitle(); }
  function stsLW() { return Math.max(1.3, 1.45 * fx()); }
  function stsCue(p, a, b) { return clamp((p - a) / ((b - a) || 1), 0, 1); }
  /* 右端は全画面ボタン（右上）と再生ボタン（右下）を避ける */
  function stsRight() {
    var x = W - (stsNarrow() ? 56 : 66);
    return (typeof qSafeRight === 'function') ? qSafeRight(x) : x;
  }
  function stsReserve() {
    return (typeof sliderReserve === 'function') ? sliderReserve() : 0;
  }
  function stsFmt(v, n) { return Number(v).toFixed(n == null ? 1 : n); }

  /* 見出し（std-09-prob の prsHeading と同等の自然改行）。
     狭幅では中央付近の自然な区切り（、！＝ で の を は が 「 の前）で2行に分け、
     行頭句読点・閉じ括弧を起こさない。戻り値は見出し下端 y。 */
  function stsHeading(txt, alpha, yTop) {
    var str = String(txt);
    var s = stsTitle();
    var y = yTop == null ? H * 0.045 : yTop;
    if (alpha <= 0.01) return y + s * 1.45;
    var lines = [str], i;
    if (W < 620 && str.length > 14) {
      var len = str.length, center = len / 2;
      var bestCut = -1, bestScore = Infinity;
      var inQ = false, j, ch, cut, score, rank;
      for (j = 0; j < len; j++) {
        ch = str.charAt(j);
        if (ch === '「') {
          if (j > 0) {
            cut = j; rank = 1;
            if (cut >= len * 0.18 && cut <= len * 0.85) {
              score = Math.abs(cut - center) + rank * 1.5;
              if (score < bestScore) { bestScore = score; bestCut = cut; }
            }
          }
          inQ = true;
          continue;
        }
        if (ch === '」') { inQ = false; continue; }
        if (inQ) continue;
        cut = -1; rank = 2;
        var isParticleCut = false;
        if (ch === '、') { cut = j + 1; rank = 0; }
        else if (ch === '―' || ch === '—') { cut = j + 1; rank = 0.2; }
        else if (ch === '！') { cut = j + 1; rank = 0.5; }
        else if (ch === '＝') { cut = j + 1; rank = 2; }
        else if (ch === 'で' || ch === 'の' || ch === 'を' || ch === 'は' || ch === 'が') { cut = j + 1; rank = 1; isParticleCut = true; }
        if (cut <= 0 || cut >= len) continue;
        if (cut < len * 0.18 || cut > len * 0.85) continue;
        var nextCh = str.charAt(cut);
        if (nextCh === '、' || nextCh === '」' || nextCh === '！') continue;
        /* 複合助詞（でも・では・とは等）は途中で割らない */
        if (isParticleCut && (nextCh === 'も' || nextCh === 'は' || nextCh === 'の')) continue;
        score = Math.abs(cut - center) + rank * 1.5;
        if (score < bestScore) { bestScore = score; bestCut = cut; }
      }
      if (bestCut < 0) bestCut = Math.ceil(len / 2);
      while (bestCut > 0 && bestCut < len) {
        var s0 = str.charAt(bestCut);
        if (s0 === '、' || s0 === '」' || s0 === '！') bestCut--;
        else break;
      }
      var l1 = str.slice(0, bestCut).trim();
      var l2 = str.slice(bestCut).trim();
      if (l1 && l2) lines = [l1, l2];
    }
    for (i = 0; i < lines.length; i++) {
      text(lines[i], W / 2, y + s * 0.7 + i * s * 1.45, {
        size: s, weight: 700, alpha: alpha, maxWidth: W * 0.94
      });
    }
    return y + s * 1.45 * lines.length;
  }

  /* 見出し下の描画領域。体験ステップではスライダーぶん下を空ける。
     狭幅でも左右2パネルが基本（上下に潰さない）。 */
  function stsArea(hb) {
    var n = stsNarrow();
    var y0 = hb + H * 0.028;
    var y1 = H - Math.max(10, H * (n ? 0.045 : 0.055)) - stsReserve();
    if (y1 < y0 + 40) y1 = y0 + 40;
    var ar = {
      x0: W * (n ? 0.055 : 0.065),
      x1: stsRight(),
      y0: y0, y1: y1, w: 0, h: 0
    };
    ar.w = ar.x1 - ar.x0; ar.h = ar.y1 - ar.y0;
    return ar;
  }

  function stsDot(x, y, r, color, a) {
    if (a <= 0.01 || r <= 0.2) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, Math.max(1.1, r), 0, STS_TAU);
    ctx.fill();
    ctx.restore();
  }

  function stsRoundBox(x, y, w, h, fill, stroke, a, lw) {
    if (a <= 0.01 || w <= 0.5 || h <= 0.5) return;
    ctx.save();
    ctx.globalAlpha = a;
    roundRectPath(x, y, w, h, Math.min(9, Math.min(w, h) * 0.18));
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lw || Math.max(1.1, 1.2 * fx());
      ctx.stroke();
    }
    ctx.restore();
  }

  function stsCircle(x, y, r, fill, stroke, a, lw) {
    if (a <= 0.01 || r <= 1) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, STS_TAU);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lw || Math.max(1.1, 1.3 * fx());
      ctx.stroke();
    }
    ctx.restore();
  }

  function stsLineSeg(x0, y0, x1, y1, color, a, width, seed) {
    if (a <= 0.01) return;
    inkPts([[x0, y0], [x1, y1]], {
      color: color, width: width || stsLW(), jitter: 0.15,
      seed: seed || 77, alpha: a
    });
  }

  function stsArrow(x0, y0, x1, y1, color, a, seed, dashed) {
    if (a <= 0.01) return;
    var i, t0, t1;
    if (dashed) {
      var seg = 7;
      for (i = 0; i < seg; i++) {
        if (i % 2 === 1) continue;
        t0 = i / seg; t1 = Math.min(1, (i + 1.6) / seg);
        stsLineSeg(lerp(x0, x1, t0), lerp(y0, y1, t0), lerp(x0, x1, t1), lerp(y0, y1, t1),
          color, a, stsLW(), (seed || 77) + i);
      }
    } else {
      stsLineSeg(x0, y0, x1, y1, color, a, stsLW(), seed || 77);
    }
    var ang = Math.atan2(y1 - y0, x1 - x0);
    var hs = Math.max(6, 8 * fx());
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = color;
    ctx.lineWidth = stsLW();
    ctx.beginPath();
    ctx.moveTo(x1 - Math.cos(ang - 0.42) * hs, y1 - Math.sin(ang - 0.42) * hs);
    ctx.lineTo(x1, y1);
    ctx.lineTo(x1 - Math.cos(ang + 0.42) * hs, y1 - Math.sin(ang + 0.42) * hs);
    ctx.stroke();
    ctx.restore();
  }

  function stsChip(cx, cy, w, h, label, opt) {
    opt = opt || {};
    var a = opt.alpha == null ? 1 : opt.alpha;
    if (a <= 0.01) return;
    stsRoundBox(cx - w / 2, cy - h / 2, w, h, opt.fill || '#FBF9F2',
      opt.stroke || 'rgba(34,34,34,.35)', a);
    text(label, cx, cy + 0.5, {
      size: opt.size || stsNote(), color: opt.color || C.ink,
      weight: opt.weight || 700, alpha: a, maxWidth: Math.max(20, w - 10)
    });
  }

  function stsLines(lines, x, y, size, align, alpha, color, weight, maxW) {
    if (alpha <= 0.01) return;
    var lh = size * 1.45, i;
    for (i = 0; i < lines.length; i++) {
      text(lines[i], x, y + i * lh, {
        size: size, align: align || 'center', alpha: alpha,
        color: color || C.ink, weight: weight || 600,
        maxWidth: maxW || W * 0.94
      });
    }
  }

  function stsCaption(lines, ar, alpha, color) {
    if (alpha <= 0.01) return;
    var s = stsNote();
    stsLines(lines, (ar.x0 + ar.x1) / 2, ar.y1 - s * 0.8 - (lines.length - 1) * s * 1.45,
      s, 'center', alpha, color || C.ink, 600, ar.w * 0.96);
  }

  /* 数値計算（厳密版 stat.js / 台本と統一） */
  function stsMargin(n) {
    return 1.96 * Math.sqrt(STS_P0 * (1 - STS_P0) / Math.max(1, n)) * 100;
  }
  function stsErfc(x) {
    /* Abramowitz & Stegun 7.1.26（|ε| ≦ 1.5e-7）。
       erf(x) = 1 − (多項式)·e^(−x²) なので erfc(|x|) = (多項式)·e^(−x²) */
    var ax = Math.abs(x);
    var t = 1 / (1 + 0.3275911 * ax);
    var poly = (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t;
    var e = poly * Math.exp(-ax * ax);
    return x < 0 ? 2 - e : e;
  }
  function stsPValue(k) {
    /* 100人・効果ゼロ（平均50人・σ=5人）の正規近似の上側確率 */
    return stsErfc((k - 50) / (5 * Math.SQRT2)) / 2;
  }
  function stsPct(p) {
    var v = p * 100;
    if (v < 0.1) return '0.1%未満';
    return v.toFixed(1) + '%';
  }

  /* ================================================================== */
  /* 状態（sts 接頭辞だけを触る。厳密版 stat の S.st* は触らない）          */
  /* ================================================================== */
  function sts1Reset() { S.sts1Step = 0; S.sts1P = 0; }
  function sts2Reset() { S.sts2Step = 0; S.sts2P = 0; }
  function sts3Reset() { S.sts3Step = 0; S.sts3P = 0; }
  function sts4Reset() { S.sts4Step = 0; S.sts4P = 0; }

  function stsResetAll() {
    var i;
    for (i = 1; i <= 4; i++) { S['sts' + i + 'A'] = 0; S['sts' + i + 'AT'] = 0; }
    S.stsNq = 100;
    S.stsHit = 53;
    sts1Reset(); sts2Reset(); sts3Reset(); sts4Reset();
  }

  /* 厳密版（stat.js）のシーン別アルファを落とす（切替時の残像防止） */
  function stsKillStrict() {
    var i;
    for (i = 1; i <= 6; i++) { S['st' + i + 'AT'] = 0; S['st' + i + 'A'] = 0; }
  }

  function stsResetStep(st) {
    var n = st ? st.scene : 0, i;
    for (i = 1; i <= 4; i++) S['sts' + i + 'AT'] = (n === i) ? 1 : 0;
    sts1Reset(); sts2Reset(); sts3Reset(); sts4Reset();
    stsKillStrict();
  }

  function stsSceneEnter(n, step) {
    var i;
    for (i = 1; i <= 4; i++) S['sts' + i + 'AT'] = (n === i) ? 1 : 0;
    if (n === 1) { sts1Reset(); S.sts1Step = step; }
    else if (n === 2) { sts2Reset(); S.sts2Step = step; }
    else if (n === 3) { sts3Reset(); S.sts3Step = step; }
    else { sts4Reset(); S.sts4Step = step; }
    stsKillStrict();
  }

  /* 実音声の進捗 p を優先して時間軸を統一する（旧 ms 換算はフォールバックのみ） */
  function stsSceneTick(n, step, ms, p) {
    var durs = n === 1 ? S1_DUR : n === 2 ? S2_DUR : n === 3 ? S3_DUR : S4_DUR;
    var pp = (p != null && isFinite(p)) ? clamp(p, 0, 1) : clamp(ms / (durs[step] || 12000), 0, 1);
    p = pp;
    if (n === 1) { S.sts1Step = step; S.sts1P = p; }
    else if (n === 2) { S.sts2Step = step; S.sts2P = p; }
    else if (n === 3) { S.sts3Step = step; S.sts3P = p; }
    else { S.sts4Step = step; S.sts4P = p; }
  }

  /* ================================================================== */
  /* 共通の小物描画（時計・お鍋・的・釣鐘・メガネ）                        */
  /* ================================================================== */
  function stsClock(cx, cy, r, a) {
    if (a <= 0.01) return;
    var f = fx(), i, ang;
    stsCircle(cx, cy, r, '#FBF9F2', C.ink, a, Math.max(1.4, 1.6 * f));
    for (i = 0; i < 12; i++) {
      ang = i * STS_TAU / 12 - Math.PI / 2;
      stsDot(cx + Math.cos(ang) * r * 0.8, cy + Math.sin(ang) * r * 0.8,
        Math.max(1, r * 0.045), C.ink, a * 0.8);
    }
    /* 20:00 ＝ 短針は8、長針は12 */
    var ha = (8 / 12) * STS_TAU - Math.PI / 2;
    var ma = -Math.PI / 2;
    stsLineSeg(cx, cy, cx + Math.cos(ha) * r * 0.52, cy + Math.sin(ha) * r * 0.52, C.ink, a, Math.max(1.6, 2 * f), 31);
    stsLineSeg(cx, cy, cx + Math.cos(ma) * r * 0.74, cy + Math.sin(ma) * r * 0.74, STS_RED, a, Math.max(1.3, 1.5 * f), 32);
    stsDot(cx, cy, Math.max(1.6, r * 0.09), C.ink, a);
  }

  function stsPot(cx, cy, w, h, a, opt) {
    opt = opt || {};
    if (a <= 0.01) return;
    var f = fx(), i;
    var x0 = cx - w / 2, x1 = cx + w / 2, y0 = cy - h / 2, y1 = cy + h / 2;
    /* かき混ぜていない偏り図では上澄み（薄い層）と下の濃い層を分けて描く */
    stsRoundBox(x0, y0 + h * 0.16, w, h * 0.84, opt.bias ? '#8A5A33' : '#B07A45', C.ink, a, 1.6 * f);
    if (opt.bias) {
      stsRoundBox(x0 + 2, y0 + h * 0.16, w - 4, h * 0.26, '#E8D9BE', null, a * 0.95);
      text('上澄み（薄いお湯）', cx, y0 + h * 0.33, {
        size: stsNote(), alpha: a, color: C.ink, weight: 700, maxWidth: w * 0.92
      });
    }
    /* 表面 */
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = opt.bias ? '#E8D9BE' : '#C98F55';
    ctx.beginPath();
    ctx.ellipse(cx, y0 + h * 0.18, w * 0.5, h * 0.1, 0, 0, STS_TAU);
    ctx.fill();
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = Math.max(1.2, 1.4 * f);
    ctx.stroke();
    ctx.restore();
    /* 取っ手 */
    stsLineSeg(x0, y0 + h * 0.3, x0 - w * 0.14, y0 + h * 0.3, C.ink, a, stsLW(), 41);
    stsLineSeg(x1, y0 + h * 0.3, x1 + w * 0.14, y0 + h * 0.3, C.ink, a, stsLW(), 42);
    /* 湯気 */
    var steamA = a * (opt.steam == null ? 0.85 : opt.steam);
    for (i = 0; i < 3; i++) {
      var sx = cx + (i - 1) * w * 0.24;
      var pts = [], j;
      for (j = 0; j <= 5; j++) {
        pts.push([sx + Math.sin(j * 1.4 + i * 2) * w * 0.045, y0 + h * 0.02 - j * h * 0.055]);
      }
      inkPts(pts, { color: C.light, width: Math.max(1.1, 1.3 * f), jitter: 0.2, seed: 50 + i, alpha: steamA });
    }
    /* スプーン（表面をすくう） */
    if (opt.spoon) {
      var spA = a * opt.spoon;
      var bx = cx + w * 0.2, by = y0 + h * 0.16;
      stsLineSeg(bx, by, bx + w * 0.34, by - h * 0.34, STS_BLUE, spA, Math.max(1.4, 1.7 * f), 61);
      ctx.save();
      ctx.globalAlpha = spA;
      ctx.fillStyle = opt.bias ? '#E8D9BE' : '#C98F55';
      ctx.strokeStyle = STS_BLUE;
      ctx.lineWidth = Math.max(1.1, 1.3 * f);
      ctx.beginPath();
      ctx.ellipse(bx, by, w * 0.13, h * 0.07, -0.4, 0, STS_TAU);
      ctx.fill(); ctx.stroke();
      ctx.restore();
    }
  }

  function stsTarget(cx, cy, r, a, hit) {
    if (a <= 0.01) return;
    var f = fx();
    stsCircle(cx, cy, r, '#FBF9F2', C.ink, a, Math.max(1.1, 1.3 * f));
    stsCircle(cx, cy, r * 0.66, null, STS_RED, a * 0.9, Math.max(1, 1.1 * f));
    stsCircle(cx, cy, r * 0.34, null, STS_RED, a * 0.9, Math.max(1, 1.1 * f));
    stsDot(cx, cy, Math.max(1.4, r * 0.12), STS_RED, a);
    /* ダーツの矢は常に左上から飛ばし、右側テキスト領域とカード左枠を侵さない。
       命中なら中心へ、外れなら的の左上外（cx − r*0.95, cy − r*0.65）へ。 */
    var tx, ty, sx, sy;
    if (hit) {
      tx = cx; ty = cy; sx = cx - r * 1.25; sy = cy - r * 1.05;
    } else {
      tx = cx - r * 0.95; ty = cy - r * 0.65; sx = cx - r * 1.35; sy = cy - r * 1.05;
    }
    stsLineSeg(sx, sy, tx, ty, STS_BLUE, a, Math.max(1.4, 1.7 * f), 71);
    stsLineSeg(sx, sy, sx - r * 0.25, sy + r * 0.18, STS_BLUE, a, Math.max(1.2, 1.4 * f), 72);
    stsLineSeg(sx, sy, sx + r * 0.04, sy - r * 0.25, STS_BLUE, a, Math.max(1.2, 1.4 * f), 73);
  }

  /* 釣鐘（正規近似）。rect 内に描き、形状オブジェクトを返す */
  function stsBellGeo(x0, x1, yt, yb) {
    var vmin = 33, vmax = 70;
    return {
      x0: x0, x1: x1, yt: yt, yb: yb, vmin: vmin, vmax: vmax,
      xOf: function (v) { return x0 + (clamp(v, vmin, vmax) - vmin) / (vmax - vmin) * (x1 - x0); },
      yOf: function (v) {
        var d = Math.exp(-0.5 * Math.pow((v - 50) / 5, 2));
        return yb - d * (yb - yt);
      }
    };
  }
  function stsBellBody(a, g, alpha) {
    if (a <= 0.01 || alpha <= 0.01) return;
    var pts = [], i, n = 56, v;
    for (i = 0; i <= n; i++) {
      v = lerp(g.vmin, g.vmax, i / n);
      pts.push([g.xOf(v), g.yOf(v)]);
    }
    ctx.save();
    ctx.globalAlpha = a * alpha * 0.16;
    ctx.fillStyle = STS_BLUE;
    ctx.beginPath();
    ctx.moveTo(g.xOf(g.vmin), g.yb);
    for (i = 0; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.lineTo(g.xOf(g.vmax), g.yb);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    inkPts(pts, {
      color: STS_BLUE, width: Math.max(1.4, 1.7 * fx()), jitter: 0.12,
      seed: 880, alpha: a * alpha
    });
    stsLineSeg(g.x0 - 4, g.yb, g.x1 + 4, g.yb, C.ink, a * alpha * 0.8, 1.2, 881);
  }
  function stsBellTail(a, g, from, alpha) {
    if (a <= 0.01 || alpha <= 0.01) return;
    var pts = [[g.xOf(from), g.yb]], i, n = 32, v;
    for (i = 0; i <= n; i++) {
      v = lerp(from, g.vmax, i / n);
      pts.push([g.xOf(v), g.yOf(v)]);
    }
    pts.push([g.xOf(g.vmax), g.yb]);
    ctx.save();
    ctx.globalAlpha = a * alpha * 0.55;
    ctx.fillStyle = STS_RED;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    stsLineSeg(g.xOf(from), g.yOf(from), g.xOf(from), g.yb, STS_RED, a * alpha, 1.4, 882);
  }
  function stsPin(a, g, v, color, label, labelW, above, dy) {
    if (a <= 0.01) return null;
    var x = g.xOf(v), yTop = g.yOf(v);
    stsLineSeg(x, yTop, x, g.yb, color, a, Math.max(1.2, 1.4 * fx()), 890 + Math.round(v));
    stsDot(x, yTop, Math.max(2.2, 3.2 * fx()), color, a);
    if (label) {
      var cy = (above ? (g.yt - (stsNote() * 0.9)) : (yTop - stsNote() * 1.1)) + (dy || 0);
      cy = Math.max(g.yt - stsNote() * 0.9, cy);
      var chipCX = clamp(x, g.x0 + labelW / 2, g.x1 - labelW / 2);
      var chipHH = Math.max(20, stsNote() * 1.7);
      stsChip(chipCX, cy, labelW, chipHH, label, {
        alpha: a, fill: '#FBF9F2', stroke: color, color: color,
        size: stsNote(), weight: 700
      });
      /* 引き出し線用にチップ矩形を返す */
      return { cx: chipCX, cy: cy, w: labelW, h: chipHH };
    }
    return null;
  }

  function stsGlasses(cx, cy, w, a) {
    if (a <= 0.01) return;
    var f = fx(), r = w * 0.21, gap = w * 0.16;
    var lw = Math.max(1.6, 2 * f);
    stsCircle(cx - gap - r * 0.5, cy, r, 'rgba(43,91,132,.10)', STS_BLUE, a, lw);
    stsCircle(cx + gap + r * 0.5, cy, r, 'rgba(43,91,132,.10)', STS_BLUE, a, lw);
    /* ブリッジ */
    var pts = [], i;
    for (i = 0; i <= 8; i++) {
      var t = i / 8;
      pts.push([lerp(cx - gap + r * 0.35, cx + gap - r * 0.35, t),
        cy - r * 0.34 + Math.sin(t * Math.PI) * r * 0.22]);
    }
    inkPts(pts, { color: STS_BLUE, width: lw, jitter: 0.12, seed: 910, alpha: a });
    /* テンプル（つる） */
    stsLineSeg(cx - gap - r * 1.45, cy - r * 0.35, cx - gap - r * 2.1, cy - r * 0.75, STS_BLUE, a, lw, 911);
    stsLineSeg(cx + gap + r * 1.45, cy - r * 0.35, cx + gap + r * 2.1, cy - r * 0.75, STS_BLUE, a, lw, 912);
    /* レンズの光 */
    stsLineSeg(cx - gap - r * 0.85, cy + r * 0.4, cx - gap - r * 0.35, cy - r * 0.35, '#FFFFFF', a * 0.7, Math.max(1.2, 1.6 * f), 913);
  }

  /* ================================================================== */
  /* Scene 1：ニュースの数字にだまされない「3つのワナ」                    */
  /* ================================================================== */
  function sts1HookDraw(a, p) {
    var hb = stsHeading('開票率0%なのに、なぜ「当選確実！」？', a * 0.95, H * 0.04);
    var ar = stsArea(hb);
    var as = stsAs(), nf = stsNote(), vf = stsVal(), f = fx();
    /* 実音声同期：時計はS1（夜8時 p≈0.01）、テレビ速報はS2（p≈0.12）、
       ニュースカードはS5（p≈0.48）、レンズはS6「統計」（p≈0.67）に合わせる */
    var clockA = stsCue(p, 0.01, 0.12);
    var tvA = stsCue(p, 0.12, 0.30);
    var cardA = stsCue(p, 0.48, 0.62);
    var lensA = stsCue(p, 0.66, 0.84);
    var tvH = ar.h * 0.36;
    var tvY = ar.y0 + ar.h * 0.03;
    var corridorH = ar.h * 0.16;
    var cardY = tvY + tvH + corridorH;
    var cardH = ar.y1 - cardY - nf * 1.2;
    if (cardH < ar.h * 0.3) cardH = ar.h * 0.3;
    /* 上段を左右分割：左＝時計、右＝テレビ枠（互いに重ねない） */
    var tvX = ar.x0 + ar.w * 0.28;
    var tvW = ar.x1 - tvX;
    var clockR = Math.min(tvH * 0.34, ar.w * 0.085);
    var clockCX = ar.x0 + ar.w * 0.13;
    var clockCY = tvY + tvH * 0.38;

    stsClock(clockCX, clockCY, clockR, a * clockA);
    text('20:00', clockCX, clockCY + clockR + nf * 1.15, {
      size: vf, alpha: a * clockA, weight: 700, maxWidth: clockR * 3
    });

    /* テレビ枠 */
    stsRoundBox(tvX, tvY, tvW, tvH, '#22364A', C.ink, a * tvA, Math.max(1.4, 1.6 * f));
    stsRoundBox(tvX + tvW * 0.06, tvY + tvH * 0.1, tvW * 0.88, tvH * 0.66, '#31465E', null, a * tvA);
    text('開票率 0% → 当選確実！', tvX + tvW / 2, tvY + tvH * 0.44, {
      size: vf, alpha: a * tvA, color: '#FFFFFF', weight: 700, maxWidth: tvW * 0.9
    });
    stsLineSeg(tvX + tvW * 0.3, tvY + tvH * 0.86, tvX + tvW * 0.7, tvY + tvH * 0.86, C.light, a * tvA, 1.3, 21);

    /* 下：2枚のニュース見出しカード */
    var gap = ar.w * 0.04;
    var cw = (ar.w - gap) / 2;
    var titles = ['「平均年収」', '「新薬に効果あり」'];
    var subs = ['この数字、本当？', '本当に効いたの？'];
    var i;
    for (i = 0; i < 2; i++) {
      var cx0 = ar.x0 + i * (cw + gap);
      stsRoundBox(cx0, cardY, cw, cardH, '#FBF9F2', STS_BLUE, a * cardA, Math.max(1.2, 1.4 * f));
      text(titles[i], cx0 + cw / 2, cardY + cardH * 0.36, {
        size: vf, alpha: a * cardA, color: STS_BLUE, weight: 700, maxWidth: cw * 0.92
      });
      text(subs[i], cx0 + cw / 2, cardY + cardH * 0.66, {
        size: nf, alpha: a * cardA, color: C.ink, maxWidth: cw * 0.92
      });
    }
    /* 統計のレンズ（虫眼鏡）：テレビとカードの間の通路の右端に小さく添え、
       ラベルは通路内に右寄せで置き、カード文字には一切被せない */
    if (lensA > 0.01) {
      /* 半径を小さめ・柄を短めにし、右カード上辺から離す */
      var lr = Math.min(corridorH * 0.26, ar.w * 0.032);
      var lx = ar.x1 - lr - 2, ly = tvY + tvH + corridorH * 0.42;
      stsCircle(lx, ly, lr, 'rgba(43,91,132,.12)', STS_BLUE, a * lensA, Math.max(1.4, 1.7 * f));
      stsLineSeg(lx - lr * 0.7, ly + lr * 0.7, lx - lr * 1.25, ly + lr * 1.25, STS_BLUE, a * lensA, Math.max(1.6, 2 * f), 22);
      text('統計のレンズ', lx - lr * 1.45 - 5, ly + 1, {
        size: nf, alpha: a * lensA, color: STS_BLUE, weight: 700,
        align: 'right', maxWidth: ar.w * 0.3
      });
    }
  }

  function sts1MeanDraw(a, p) {
    var hb = stsHeading('平均のワナ ― 社長1人で跳ね上がる！', a * 0.95, H * 0.04);
    var ar = stsArea(hb);
    var as = stsAs(), nf = stsNote(), vf = stsVal(), f = fx();
    /* 実音声同期：棒はS2の月収列挙（p≈0.08〜）、平均219万はS3（p≈0.39）、
       中央値25万はS5後半（p≈0.82）に合わせ、2チップを分けて出す */
    var barA = stsCue(p, 0.04, 0.42);
    var noteA = stsCue(p, 0.38, 0.52);
    var medianA = stsCue(p, 0.82, 0.94);
    var vals = [20, 22, 25, 28, 1000];
    var labels = ['20万', '22万', '25万', '28万', '1000万'];
    /* 上部注記は横並び2列（左＝平均・赤／右＝中央値・緑）。
       チップ下に社長ラベル用の余白を確保し、最下段ラベルも ar.y1 内に収める */
    var chipH = Math.max(20, nf * 1.8);
    var noteH = chipH + Math.max(vf * 2.4, ar.h * 0.14);
    var baseY = ar.y1 - Math.max(as * 2.8, ar.h * 0.17);
    var topY = ar.y0 + noteH;
    var maxH = baseY - topY;
    var bossH = maxH * 0.84;
    var slot = ar.w / 5;
    var bw = Math.min(slot * 0.58, ar.w * 0.11);
    var i, cx, hgt;

    var chipGap = ar.w * 0.03;
    var chipW = (ar.w - chipGap) / 2;
    var chipCY = ar.y0 + chipH / 2;
    var narrowNow = stsNarrow();
    stsChip(ar.x0 + chipW / 2, chipCY, chipW, chipH,
      narrowNow ? '平均 ＝ 219万円' : '平均 ＝ 219万円（引っ張られる！）', {
        alpha: a * noteA, stroke: STS_RED, color: STS_RED, size: nf, weight: 700
      });
    stsChip(ar.x0 + chipW + chipGap + chipW / 2, chipCY, chipW, chipH,
      narrowNow ? '中央値 ＝ 25万円' : '中央値 ＝ 25万円（ビクともしない！）', {
        alpha: a * medianA, stroke: STS_GREEN, color: STS_GREEN, size: nf, weight: 700
      });

    for (i = 0; i < 5; i++) {
      cx = ar.x0 + slot * (i + 0.5);
      /* 小さい棒も見えるよう平方根スケール（社長の最大高さは maxH * 0.84） */
      hgt = bossH * Math.max(0.12, Math.sqrt(vals[i] / 1000));
      var isBoss = i === 4, isMid = i === 2;
      var col = isBoss ? STS_RED : (isMid ? STS_GREEN : STS_BLUE);
      var on = clamp(barA * 5 - i, 0, 1);
      if (isBoss) on = clamp(barA * 5 - 4, 0, 1);
      stsRoundBox(cx - bw / 2, baseY - hgt * on, bw, Math.max(2, hgt * on),
        isBoss ? 'rgba(192,57,43,.78)' : (isMid ? 'rgba(30,122,76,.7)' : 'rgba(43,91,132,.65)'),
        col, a * on, Math.max(1.1, 1.3 * f));
      if (isBoss && on > 0.8) {
        /* 突き抜け強調：棒の真上に上向き矢印＋ラベル（チップ行には当たらない余白内） */
        var wy = baseY - hgt;
        var arrowLen = Math.min(maxH * 0.07, Math.max(4, (wy - (ar.y0 + noteH)) * 0.4));
        stsArrow(cx, wy - 2, cx, wy - arrowLen, STS_RED, a * noteA, 33);
        text('社長 1000万！', cx, wy - arrowLen - vf * 0.55, {
          size: vf, alpha: a * noteA, color: STS_RED, weight: 700, maxWidth: slot * 1.5
        });
      }
      /* 人アイコン（点の頭＋棒の体）と数値ラベル */
      stsDot(cx, baseY + Math.max(6, 8 * f), Math.max(2.2, 3 * f), C.ink, a * on);
      text(labels[i], cx, baseY + Math.max(as * 1.45, 13 * f), {
        size: isBoss ? vf : as, alpha: a * on, color: isBoss ? STS_RED : C.ink,
        weight: isBoss || isMid ? 700 : 600, maxWidth: slot * 0.98
      });
      if (isMid && medianA > 0.01) {
        stsArrow(cx, baseY - hgt - vf * 1.5, cx, baseY - hgt - 3, STS_GREEN, a * medianA, 34);
      }
    }
    stsLineSeg(ar.x0 + 2, baseY, ar.x1 - 2, baseY, C.ink, a * barA * 0.8, 1.2, 35);
    text('月収（5人）', ar.x0 + ar.w * 0.5, ar.y1 - as * 0.45, {
      size: as, alpha: a * barA * 0.85, maxWidth: ar.w * 0.6
    });
  }

  function sts1SpreadDraw(a, p) {
    var hb = stsHeading('ばらつきのワナ ― 平均50点でも別世界！', a * 0.95, H * 0.04);
    var ar = stsArea(hb);
    var as = stsAs(), nf = stsNote(), vf = stsVal(), f = fx();
    /* 実音声同期：枠はS2（p≈0.10）、A組はS3（p≈0.245）、B組はS4（p≈0.32）、
       平均50点の線はS5（p≈0.49）、結論キャプションはS6（p≈0.67）に合わせる */
    var frameA = stsCue(p, 0.08, 0.22);
    var aA = stsCue(p, 0.24, 0.38);
    var bA = stsCue(p, 0.32, 0.50);
    var meanA = stsCue(p, 0.48, 0.66);
    var capA = stsCue(p, 0.66, 0.84);
    var gap = ar.w * 0.04;
    var pw = (ar.w - gap) / 2;
    var panelH = ar.h * 0.82;
    var py = ar.y0 + ar.h * 0.02;
    var panels = [
      { title: 'A組', sub: '全員 50点前後', kinds: 'tight' },
      { title: 'B組', sub: '0点と100点が半分ずつ', kinds: 'split' }
    ];
    var pi;
    for (pi = 0; pi < 2; pi++) {
      var px = ar.x0 + pi * (pw + gap);
      var cfg = panels[pi];
      var pA = (pi === 0) ? aA : bA;
      stsRoundBox(px, py, pw, panelH, '#FBF9F2', C.ink, a * frameA, Math.max(1.1, 1.3 * f));
      text(cfg.title, px + pw / 2, py + Math.max(vf * 0.85, panelH * 0.1), {
        size: vf, alpha: a * pA, weight: 700, maxWidth: pw * 0.9
      });
      var baseY = py + panelH * 0.72;
      var topY = py + panelH * 0.24;
      var midX = px + pw / 2;
      var span = pw * 0.8;
      if (cfg.kinds === 'tight') {
        /* 真ん中にギュッと高い山 */
        var heights = [0.25, 0.55, 0.85, 1, 0.85, 0.55, 0.25];
        var bw2 = span / 7 * 0.72, bi;
        for (bi = 0; bi < heights.length; bi++) {
          var bx = px + pw * 0.1 + span * (bi + 0.5) / 7;
          var bh = (baseY - topY) * heights[bi] * pA;
          stsRoundBox(bx - bw2 / 2, baseY - bh, bw2, Math.max(2, bh), 'rgba(43,91,132,.65)', STS_BLUE, a * pA);
        }
      } else {
        /* 両端に真っ二つの棒 */
        var bw3 = span * 0.2;
        stsRoundBox(px + pw * 0.1, topY, bw3, baseY - topY, 'rgba(192,57,43,.65)', STS_RED, a * pA);
        stsRoundBox(px + pw * 0.9 - bw3, topY, bw3, baseY - topY, 'rgba(192,57,43,.65)', STS_RED, a * pA);
        text('0点', px + pw * 0.1 + bw3 / 2, topY - nf * 0.6, {
          size: nf, alpha: a * pA, color: STS_RED, weight: 700, maxWidth: bw3 * 1.4
        });
        text('100点', px + pw * 0.9 - bw3 / 2, topY - nf * 0.6, {
          size: nf, alpha: a * pA, color: STS_RED, weight: 700, maxWidth: bw3 * 1.4
        });
      }
      stsLineSeg(px + pw * 0.08, baseY, px + pw * 0.92, baseY, C.ink, a * pA * 0.85, 1.2, 44 + pi);
      /* どちらも同じ「平均50点」の縦線 */
      stsLineSeg(midX, topY - nf * 0.4, midX, baseY, STS_GREEN, a * meanA, Math.max(1.3, 1.6 * f), 46 + pi);
      text('平均 50点', midX, baseY + nf * 1.25, {
        size: nf, alpha: a * meanA, color: STS_GREEN, weight: 700, maxWidth: pw * 0.94
      });
      text(cfg.sub, px + pw / 2, py + panelH - nf * 0.75, {
        size: nf, alpha: a * pA, maxWidth: pw * 0.94
      });
    }
    stsCaption(['平均だけでなく「ばらつき」もセットで確かめる！'], ar, a * capA, STS_GREEN);
  }

  function sts1CausalDraw(a, p) {
    var hb = stsHeading('思い込みのワナ ― 一緒＝原因ではない！', a * 0.95, H * 0.04);
    var ar = stsArea(hb);
    var as = stsAs(), nf = stsNote(), vf = stsVal(), f = fx();
    /* 実音声同期（順序逆転の修正）：アイス・事故の2箱はS2（p≈0.09）で先出し、
       太陽＋暑い気温チップと矢印はS5「本当の原因」（p≈0.53）で後出し。
       ✕はS4の否定（p≈0.46）、結論文はS6（p≈0.70）に合わせる */
    var boxA = stsCue(p, 0.08, 0.24);
    var sunA = stsCue(p, 0.52, 0.68);
    var xA = stsCue(p, 0.46, 0.62);
    var xtA = stsCue(p, 0.70, 0.86);
    var cx = (ar.x0 + ar.x1) / 2;
    var sunR = Math.min(ar.w * 0.055, ar.h * 0.13);
    /* 上段：太陽＋「暑い気温」チップを中央の1グループにまとめ、中央揃えにする */
    var chipW2 = ar.w * 0.44;
    var groupW = sunR * 3.45 + chipW2;
    var sunX = cx - groupW / 2 + sunR * 1.55;
    var sunY = ar.y0 + ar.h * 0.16;
    var i, ang;
    stsCircle(sunX, sunY, sunR, '#F2B134', '#B07A1E', a * sunA, Math.max(1.3, 1.5 * f));
    for (i = 0; i < 8; i++) {
      ang = i * STS_TAU / 8;
      stsLineSeg(sunX + Math.cos(ang) * sunR * 1.18, sunY + Math.sin(ang) * sunR * 1.18,
        sunX + Math.cos(ang) * sunR * 1.55, sunY + Math.sin(ang) * sunR * 1.55,
        '#B07A1E', a * sunA, Math.max(1.2, 1.5 * f), 55 + i);
    }
    var chipH2 = Math.max(22, nf * 1.9);
    var chipX0 = sunX + sunR * 1.9;
    var chipCX = chipX0 + chipW2 / 2;
    var chipCY = sunY;
    if (chipCX + chipW2 / 2 > ar.x1) { chipCX = ar.x1 - chipW2 / 2; chipX0 = chipCX - chipW2 / 2; }
    stsChip(chipCX, chipCY, chipW2, chipH2,
      '暑い気温（本当の原因）', {
        alpha: a * sunA, stroke: '#B07A1E', color: '#8A5A00', size: nf, weight: 700
      });
    /* 下段：左右2箱を両端に置き、間の水平空間を赤破線＋✕ に使う（青矢印と交差しない） */
    var bw = ar.w * 0.34;
    var bh = ar.h * 0.28;
    var by = ar.y1 - bh - Math.max(nf * 2.2, ar.h * 0.08);
    var boxes = [
      { x: ar.x0, lines: ['アイスが', 'よく売れる'] },
      { x: ar.x1 - bw, lines: ['海・川での水の事故が', '増える'] }
    ];
    for (i = 0; i < 2; i++) {
      stsRoundBox(boxes[i].x, by, bw, bh, '#FBF9F2', STS_BLUE, a * boxA, Math.max(1.2, 1.4 * f));
      stsLines(boxes[i].lines, boxes[i].x + bw / 2, by + bh * 0.3, nf, 'center', a * boxA, C.ink, 700, bw * 0.94);
    }
    /* 青矢印：グループの中央下辺から左右2箱へ対称に伸ばす */
    var groupBotY = Math.max(sunY + sunR * 1.55, chipCY + chipH2 / 2);
    stsArrow(cx, groupBotY + 2, boxes[0].x + bw / 2, by - 3, STS_BLUE, a * sunA, 57);
    stsArrow(cx, groupBotY + 2, boxes[1].x + bw / 2, by - 3, STS_BLUE, a * sunA, 58);
    /* 「アイス → 事故？」破線＋✕ は2箱の間の水平空間に配置（ラベルは✕の上） */
    var gapX0 = boxes[0].x + bw, gapX1 = boxes[1].x;
    var yMid = by + bh * 0.5;
    var xr = Math.min(ar.w * 0.032, bh * 0.36);
    xr = Math.max(8, xr);
    stsArrow(gapX0 + 4, yMid, gapX1 - 4, yMid, STS_RED, a * xA, 59, true);
    text('アイス → 事故？', cx, yMid - xr - nf * 0.85, {
      size: nf, alpha: a * xA, color: STS_RED, weight: 700, maxWidth: (gapX1 - gapX0) * 1.4
    });
    if (xA > 0.01) {
      stsLineSeg(cx - xr, yMid - xr, cx + xr, yMid + xr, STS_RED, a * xA, Math.max(2, 2.6 * f), 60);
      stsLineSeg(cx + xr, yMid - xr, cx - xr, yMid + xr, STS_RED, a * xA, Math.max(2, 2.6 * f), 61);
      text('✕ 見せかけの関係！', cx, ar.y1 - nf * 0.7, {
        size: vf, alpha: a * xtA, color: STS_RED, weight: 700, maxWidth: ar.w * 0.9
      });
    }
  }

  function sts1Draw(a) {
    if (a <= 0.01) return;
    var step = S.sts1Step | 0, p = S.sts1P || 0;
    if (step === 0) sts1HookDraw(a, p);
    else if (step === 1) sts1MeanDraw(a, p);
    else if (step === 2) sts1SpreadDraw(a, p);
    else sts1CausalDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 2：全員に聞かなくても全体がわかる――当選確実と「偏り」            */
  /* ================================================================== */
  function sts2PollDraw(a, p) {
    var hb = stsHeading('おみそ汁は1スプーンで味がわかる', a * 0.95, H * 0.04);
    var ar = stsArea(hb);
    var as = stsAs(), nf = stsNote(), vf = stsVal(), f = fx();
    /* 実音声同期：鍋はS3（p≈0.33）、スプーンはS4（p≈0.51）、
       ドット群・推理はS5（p≈0.71）に合わせる。S1〜S2は見出しと左枠で繋ぐ */
    var frameA = stsCue(p, 0.16, 0.30);
    var potA = stsCue(p, 0.325, 0.46);
    var spoonA = stsCue(p, 0.51, 0.66);
    var dotA = stsCue(p, 0.71, 0.90);
    var pickA = stsCue(p, 0.82, 0.97);
    var gap = ar.w * 0.045;
    var pw = (ar.w - gap) / 2;
    var ph = ar.h * 0.78;
    var py = ar.y0 + ar.h * 0.03;
    /* 左：お鍋＋スプーン（枠はS2の問いから、鍋はS3、ラベルとスプーンはS4） */
    stsRoundBox(ar.x0, py, pw, ph, 'rgba(251,249,242,.65)', C.ink, a * Math.max(frameA, potA), Math.max(1.1, 1.3 * f));
    stsPot(ar.x0 + pw / 2, py + ph * 0.52, pw * 0.66, ph * 0.52, a * potA, {
      spoon: spoonA, steam: 0.9
    });
    text('よくかき混ぜて1杯すくう', ar.x0 + pw / 2, py + ph * 0.9, {
      size: nf, alpha: a * spoonA, weight: 700, maxWidth: pw * 0.94
    });
    /* 右：有権者ドットからランダムに一部をピックアップ */
    var rx = ar.x0 + pw + gap;
    stsRoundBox(rx, py, pw, ph, 'rgba(251,249,242,.65)', C.ink, a * dotA, Math.max(1.1, 1.3 * f));
    text('偏りなく一部を聞く', rx + pw / 2, py + Math.max(nf * 1.1, ph * 0.1), {
      size: nf, alpha: a * dotA, weight: 700, maxWidth: pw * 0.94
    });
    var cols = 7, rows = 5, i, j, k = 0;
    var gx0 = rx + pw * 0.1, gx1 = rx + pw * 0.9;
    var gy0 = py + ph * 0.22, gy1 = py + ph * 0.8;
    for (j = 0; j < rows; j++) {
      for (i = 0; i < cols; i++) {
        var px2 = gx0 + (i + 0.5) * (gx1 - gx0) / cols;
        var py2 = gy0 + (j + 0.5) * (gy1 - gy0) / rows;
        var picked = (k % 5 === 1 || k % 7 === 3);
        var on = clamp(dotA * (cols * rows) - k, 0, 1);
        var pk = picked ? clamp(pickA * (cols * rows) - k, 0, 1) : 0;
        stsDot(px2, py2, Math.max(2.2, 3.2 * f), picked ? STS_RED : C.light,
          a * on * (picked ? lerp(0.45, 1, pk) : 0.6));
        if (picked && pk > 0.4) {
          ctx.save();
          ctx.globalAlpha = a * pk * 0.9;
          ctx.strokeStyle = STS_RED;
          ctx.lineWidth = Math.max(1, 1.2 * f);
          ctx.beginPath();
          ctx.arc(px2, py2, Math.max(4.5, 6 * f), 0, STS_TAU);
          ctx.stroke();
          ctx.restore();
        }
        k++;
      }
    }
    stsCaption(['全体から偏りなく選んだ一部で、全体を推理できる！'], ar, a * pickA, STS_BLUE);
  }

  function sts2BiasDraw(a, p) {
    var hb = stsHeading('人数より先に「偏り」が命！', a * 0.95, H * 0.04);
    var ar = stsArea(hb);
    var nf = stsNote(), vf = stsVal(), f = fx();
    /* 実音声同期：上澄みの鍋はS2（p≈0.14）、駅前調査はS4（p≈0.43）、
       偏りありダーツはS5（p≈0.65）、偏りなしダーツと結論はS6（p≈0.83） */
    var potA = stsCue(p, 0.14, 0.32);
    var stationA = stsCue(p, 0.43, 0.58);
    var dartA = stsCue(p, 0.65, 0.82);
    var goodA = stsCue(p, 0.83, 0.97);
    var gap = ar.w * 0.045;
    var pw = (ar.w - gap) / 2;
    var ph = ar.h * 0.82;
    var py = ar.y0 + ar.h * 0.02;
    /* 左：かき混ぜないお鍋の上澄みすくい＋駅前調査 */
    stsRoundBox(ar.x0, py, pw, ph, 'rgba(251,249,242,.65)', STS_RED, a * potA, Math.max(1.1, 1.3 * f));
    stsPot(ar.x0 + pw / 2, py + ph * 0.42, pw * 0.66, ph * 0.44, a * potA, {
      bias: true, spoon: potA * 0.9, steam: 0.35
    });
    stsLines(['平日の駅前だけで調査', '→ 偏った意見ばかり！'],
      ar.x0 + pw / 2, py + ph * 0.72, nf, 'center', a * stationA, STS_RED, 700, pw * 0.94);
    /* 右：ダーツ的対比（上下2段） */
    var rx = ar.x0 + pw + gap;
    stsRoundBox(rx, py, pw, ph, 'rgba(251,249,242,.65)', C.ink, a * dartA, Math.max(1.1, 1.3 * f));
    var rY1 = py + ph * 0.08, rY2 = py + ph * 0.54;
    var rr = Math.min(pw * 0.16, ph * 0.13);
    stsTarget(rx + pw * 0.28, rY1 + ph * 0.18, rr, a * dartA, false);
    stsLines(['偏りあり 10万人', '✕ 的から大きく外れた矢'],
      rx + pw * 0.67, rY1 + ph * 0.13, nf, 'center', a * dartA, STS_RED, 700, pw * 0.56);
    stsTarget(rx + pw * 0.28, rY2 + ph * 0.18, rr, a * goodA, true);
    stsLines(['偏りなし 1000人', '◯ 的のど真ん中！'],
      rx + pw * 0.67, rY2 + ph * 0.13, nf, 'center', a * goodA, STS_GREEN, 700, pw * 0.56);
    stsLineSeg(rx + pw * 0.1, py + ph * 0.5, rx + pw * 0.9, py + ph * 0.5, C.light, a * dartA, 1.1, 81);
    stsCaption(['人数を増やす前に「偏りなく選ぶこと」が命！'], ar, a * goodA, STS_RED);
  }

  function stsAxisBand(ar, y, xOf, vals, a, opt) {
    /* 共通の横軸帯（50%赤線＋54%中心の帯） */
    var v50 = xOf(50), v54 = xOf(54);
    stsLineSeg(v50, y - 6, v50, y + ar.h * 0.1, STS_RED, a, Math.max(1.4, 1.7 * fx()), 95);
    text('50%', v50, y - 12, {
      size: stsAs(), alpha: a, color: STS_RED, weight: 700, maxWidth: 60
    });
    stsRoundBox(xOf(vals.lo), y - 5, Math.max(3, xOf(vals.hi) - xOf(vals.lo)),
      Math.max(10, ar.h * 0.045), 'rgba(43,91,132,.4)', STS_BLUE, a, 1.2);
    stsDot(v54, y + 2, Math.max(2.4, 3.2 * fx()), STS_BLUE, a);
  }

  function sts2CIDraw(a, p) {
    var hb = stsHeading('人数を増やすと「誤差の帯」が縮む', a * 0.95, H * 0.04);
    var ar = stsArea(hb);
    var as = stsAs(), nf = stsNote(), vf = stsVal(), f = fx();
    var ns = [50, 500, 1000];
    var rowA = [];
    var gx0 = ar.x0 + ar.w * 0.16, gx1 = ar.x1 - ar.w * 0.02;
    var xOf = function (v) { return gx0 + (clamp(v, 40, 68) - 40) / 28 * (gx1 - gx0); };
    var y0 = ar.y0 + ar.h * 0.18;
    var y1 = ar.y1 - Math.max(nf * 3.8, ar.h * 0.26);
    var i, y;
    /* 実音声同期：50人帯はS3（p≈0.29）、500人・1000人帯はS4の列挙（p≈0.51〜）、
       当選確実はS5「左端が50%を超えた瞬間」（p≈0.73）に合わせる */
    var rowStarts = [0.29, 0.51, 0.63];
    for (i = 0; i < 3; i++) rowA[i] = stsCue(p, rowStarts[i], rowStarts[i] + 0.15);
    var winA = stsCue(p, 0.73, 0.89);
    /* 50%赤縦ライン（全行共通） */
    stsLineSeg(xOf(50), y0 - nf * 1.4, xOf(50), y1 + nf * 0.6, STS_RED, a * Math.max(rowA[0], 0.001), Math.max(1.4, 1.7 * f), 96);
    text('50%', xOf(50), y0 - Math.max(nf * 1.4, ar.h * 0.08), {
      size: as, alpha: a * rowA[0], color: STS_RED, weight: 700, maxWidth: 60
    });
    for (i = 0; i < 3; i++) {
      y = y0 + (y1 - y0) * i / 2;
      var n = ns[i], m = stsMargin(n);
      var lo = 54 - m, hi = 54 + m;
      text(n + '人', ar.x0 + ar.w * 0.07, y + 2, {
        size: vf, alpha: a * rowA[i], weight: 700, maxWidth: ar.w * 0.14
      });
      stsRoundBox(xOf(lo), y - Math.max(6, ar.h * 0.03), Math.max(3, xOf(hi) - xOf(lo)),
        Math.max(12, ar.h * 0.06), 'rgba(43,91,132,.45)', STS_BLUE, a * rowA[i], 1.2);
      stsDot(xOf(54), y + 2, Math.max(2.4, 3.2 * f), STS_BLUE, a * rowA[i]);
      text('54% ±' + m.toFixed(1) + '%', clamp(xOf(54), gx0 + 40, gx1 - 40), y - Math.max(nf * 1.15, ar.h * 0.055), {
        size: nf, alpha: a * rowA[i], color: STS_BLUE, weight: 700, maxWidth: ar.w * 0.3
      });
      if (i === 2 && winA > 0.01) {
        stsChip(ar.x1 - ar.w * 0.13, y - Math.max(nf * 1.15, ar.h * 0.055), ar.w * 0.26,
          Math.max(22, nf * 1.9), '★ 当選確実！', {
            alpha: a * winA, stroke: STS_RED, color: STS_RED, size: nf, weight: 700
          });
      }
    }
    /* 軸目盛り（キャプションと分離した行に配置） */
    var ticks = [40, 50, 54, 60, 68];
    for (i = 0; i < ticks.length; i++) {
      text(ticks[i] + '%', xOf(ticks[i]), y1 + Math.max(nf * 1.5, ar.h * 0.09), {
        size: as, alpha: a * rowA[2] * 0.9, color: ticks[i] === 50 ? STS_RED : C.ink,
        weight: ticks[i] === 50 ? 700 : 500, maxWidth: 52
      });
    }
    /* 最下段キャプションは目盛り行とはっきり分離して最下部に配置 */
    text('帯の左端が50%を超えた瞬間が「当選確実」！', (ar.x0 + ar.x1) / 2, ar.y1 - nf * 0.45, {
      size: nf, alpha: a * winA, color: STS_RED, weight: 700, maxWidth: ar.w * 0.95
    });
  }

  function sts2PlayDraw(a) {
    var hb = stsHeading('体験① 人数を増やして当確を見よう', a * 0.95, H * 0.04);
    var ar = stsArea(hb);
    var as = stsAs(), nf = stsNote(), vf = stsVal(), f = fx();
    var n = clamp(Math.round(S.stsNq || 100), 50, 2000);
    var m = stsMargin(n);
    var lo = 54 - m, hi = 54 + m;
    var clear = lo > 50;
    var gx0 = ar.x0 + ar.w * 0.03, gx1 = ar.x1 - ar.w * 0.03;
    var xOf = function (v) { return gx0 + (clamp(v, 40, 68) - 40) / 28 * (gx1 - gx0); };
    /* 縦4層に分離：①判定 ②軸と帯 ③目盛りのみ ④サマリー帯（下限/上限は帯内に統合） */
    var narrowNow = stsNarrow();
    var judSize = narrowNow ? nf : vf;
    var yMid = ar.y0 + ar.h * 0.44;
    /* ① 上段：判定チップ（コンパクト化し、軸ラベルと絶対に接触させない） */
    var judY = ar.y0 + ar.h * 0.09;
    if (clear) {
      stsChip((ar.x0 + ar.x1) / 2, judY, ar.w * 0.82,
        Math.max(18, judSize * 1.75), '★ 50%超え確定 → 当選確実！', {
          alpha: a, stroke: STS_RED, color: STS_RED, size: judSize, weight: 700
        });
    } else {
      text('まだ50%を超え切らない…人数を増やそう', (ar.x0 + ar.x1) / 2, judY, {
        size: judSize, alpha: a, color: C.light, weight: 700, maxWidth: ar.w * 0.95
      });
    }
    /* ② 中段：横軸＋50%赤縦線＋誤差帯＋54%ドットと真上ラベル。
       スマホでは軸上の「50%（基準）」を省略し、軸直下の赤い50%目盛りに委ねる */
    stsLineSeg(gx0, yMid, gx1, yMid, C.ink, a * 0.75, 1.2, 97);
    stsLineSeg(xOf(50), yMid - ar.h * 0.18, xOf(50), yMid + ar.h * 0.12, STS_RED, a, Math.max(1.6, 2 * f), 98);
    if (!narrowNow) {
      text('50%（基準）', xOf(50) - 5, yMid - ar.h * 0.2, {
        size: as, alpha: a, color: STS_RED, weight: 700, align: 'right', maxWidth: 100
      });
    }
    stsRoundBox(xOf(lo), yMid - ar.h * 0.07, Math.max(3, xOf(hi) - xOf(lo)), ar.h * 0.14,
      clear ? 'rgba(192,57,43,.5)' : 'rgba(43,91,132,.45)', clear ? STS_RED : STS_BLUE, a, 1.4);
    stsDot(xOf(54), yMid, Math.max(3, 4 * f), STS_BLUE, a);
    text('54%', xOf(54), yMid - ar.h * 0.14, {
      size: vf, alpha: a, color: STS_BLUE, weight: 700, maxWidth: 60
    });
    /* ③ 軸直下：目盛りのみ */
    var ticks = [40, 50, 60, 68], i;
    for (i = 0; i < ticks.length; i++) {
      text(ticks[i] + '%', xOf(ticks[i]), yMid + ar.h * 0.16, {
        size: as, alpha: a * 0.85, color: ticks[i] === 50 ? STS_RED : C.ink, maxWidth: 52
      });
    }
    /* ④ 最下段：サマリー帯（下限〜上限を1行に統合し、2行とも枠内に完全収容） */
    var boxY = yMid + ar.h * 0.24;
    var boxH = Math.max(26, ar.y1 - boxY);
    var sumSize = narrowNow ? nf : vf;
    stsRoundBox(ar.x0, boxY, ar.w, boxH, clear ? '#FBF0EC' : '#FBF9F2',
      clear ? STS_RED : STS_BLUE, a, 1.3);
    text('調査 ' + n + '人 ／ 54% ± ' + m.toFixed(1) + '%（' + lo.toFixed(1) + '%〜' + hi.toFixed(1) + '%）',
      (ar.x0 + ar.x1) / 2, boxY + boxH * 0.32, {
        size: sumSize, alpha: a, color: clear ? STS_RED : C.ink, weight: 700, maxWidth: ar.w * 0.95
      });
    text(clear ? '★ 帯の左端が50%を超えた！' : '人数を増やすと帯が縮み、左端が右へ寄ります',
      (ar.x0 + ar.x1) / 2, boxY + boxH * 0.72, {
        size: sumSize, alpha: a, color: clear ? STS_RED : C.ink, weight: 700, maxWidth: ar.w * 0.95
      });
  }

  function sts2Draw(a) {
    if (a <= 0.01) return;
    var step = S.sts2Step | 0, p = S.sts2P || 0;
    if (step === 0) sts2PollDraw(a, p);
    else if (step === 1) sts2BiasDraw(a, p);
    else if (step === 2) sts2CIDraw(a, p);
    else sts2PlayDraw(a);
  }

  /* ================================================================== */
  /* Scene 3：「本当に効いた！」と「ただの偶然」を見分ける                  */
  /* ================================================================== */
  function stsBellAxis(a, g, nf, alpha) {
    var ticks = [40, 50, 60, 70], i;
    for (i = 0; i < ticks.length; i++) {
      stsLineSeg(g.xOf(ticks[i]), g.yb, g.xOf(ticks[i]), g.yb + 4, C.ink, a * alpha * 0.8, 1.1, 900 + i);
      text(ticks[i] + '人', g.xOf(ticks[i]), g.yb + nf * 1.35, {
        size: stsAs(), alpha: a * alpha * 0.9, maxWidth: 56
      });
    }
  }

  function sts3TestDraw(a, p) {
    var hb = stsHeading('「55人」でも効いたとは言い切れない', a * 0.95, H * 0.04);
    var ar = stsArea(hb);
    var nf = stsNote(), vf = stsVal();
    /* 実音声同期：山はS2の実験紹介（p≈0.21）、55人ピンは「五十五人」（p≈0.39）、
       偶然ゾーンの結論はS5（p≈0.58）に合わせる */
    var bellA = stsCue(p, 0.18, 0.38);
    var pinA = stsCue(p, 0.39, 0.60);
    var zoneA = stsCue(p, 0.60, 0.82);
    var bandH = Math.max(nf * 4.4, ar.h * 0.30);
    var bellBot = ar.y1 - bandH;
    var g = stsBellGeo(ar.x0 + ar.w * 0.03, ar.x1 - ar.w * 0.03,
      ar.y0 + Math.max(nf * 2, ar.h * 0.12), bellBot - nf * 2.0);
    stsBellBody(a, g, bellA);
    if (pinA > 0.01) {
      /* 50人チップは上・幅広、55人チップは下・幅狭にずらして重ねない */
      stsPin(a * pinA, g, 50, STS_BLUE, '50人（効果ゼロ）', ar.w * 0.28, true);
      stsPin(a * pinA, g, 55, STS_BLUE, '55人', ar.w * 0.16, false, nf * 0.6);
    }
    stsBellAxis(a, g, nf, bellA);
    /* ゾーンチップと軸キャプションは下部帯内に収め、軸目盛りと干渉させない */
    if (zoneA > 0.01) {
      stsChip((ar.x0 + ar.x1) / 2, bellBot + bandH * 0.3, ar.w * 0.88,
        Math.max(22, nf * 1.9), '55人は「まだ普通に起きる偶然ゾーン」', {
          alpha: a * zoneA, stroke: STS_BLUE, color: STS_BLUE, size: nf, weight: 700
        });
      text('100人中「良い」と答えた人数（効果ゼロのときの偶然の山）', (ar.x0 + ar.x1) / 2, bellBot + bandH * 0.82, {
        size: nf, alpha: a * zoneA, maxWidth: ar.w * 0.96
      });
    }
  }

  function sts3LineDraw(a, p) {
    var hb = stsHeading('偶然5%未満の境目 ― 59人以上', a * 0.95, H * 0.04);
    var ar = stsArea(hb);
    var nf = stsNote(), vf = stsVal();
    /* 実音声同期（単純p化で遅れる分を前倒し）：59人境目はS2（p≈0.31）、
       62人・0.8%ピンはS3（p≈0.40〜0.56）、5%基準の帯はS5（p≈0.60）に合わせる */
    var bellA = stsCue(p, 0.03, 0.28);
    var redA = stsCue(p, 0.31, 0.46);
    var pinA = stsCue(p, 0.40, 0.56);
    var bandA = stsCue(p, 0.62, 0.82);
    /* 下部ワンポイント帯を先に確保（スマホでも縦はみ出しゼロ） */
    var bandH = Math.max(nf * 3.1, ar.h * 0.26);
    var bandY = ar.y1 - bandH;
    var bellBot = bandY - ar.h * 0.04;
    var g = stsBellGeo(ar.x0 + ar.w * 0.03, ar.x1 - ar.w * 0.03,
      ar.y0 + Math.max(nf * 2, ar.h * 0.14), bellBot - nf * 1.8);
    stsBellBody(a, g, bellA);
    stsBellTail(a, g, 59, redA);
    if (redA > 0.01) {
      /* ゾーンチップは左上、62人ピンチップは右寄りに分離して重ねない */
      stsChip(ar.x0 + ar.w * 0.2, g.yt + nf * 0.5,
        ar.w * 0.36, Math.max(20, nf * 1.8), '59人以上＝5%未満ゾーン', {
          alpha: a * redA, stroke: STS_RED, color: STS_RED, size: nf, weight: 700
        });
      /* 境目ラベルは赤縦線の左肩（軸目盛り60人と衝突しない位置） */
      text('59人以上', g.xOf(59) - 4, g.yOf(59) - nf * 0.8, {
        size: stsAs(), alpha: a * redA, color: STS_RED, weight: 700,
        align: 'right', maxWidth: 90
      });
    }
    if (pinA > 0.01) {
      var pinChip = stsPin(a * pinA, g, 62, STS_RED, '62人：偶然の確率0.8% → 効果あり！', ar.w * 0.4, true);
      /* チップ下辺中央 → 62人の赤ドットへ細い赤い点線（引き出し線）をつなぐ */
      if (pinChip) {
        var lx0 = pinChip.cx, ly0 = pinChip.cy + pinChip.h / 2;
        var lx1 = g.xOf(62), ly1 = g.yOf(62);
        var segN = 8, si;
        for (si = 0; si < segN; si++) {
          if (si % 2 === 1) continue;
          stsLineSeg(lerp(lx0, lx1, si / segN), lerp(ly0, ly1, si / segN),
            lerp(lx0, lx1, Math.min(1, (si + 1.3) / segN)), lerp(ly0, ly1, Math.min(1, (si + 1.3) / segN)),
            STS_RED, a * pinA, Math.max(1, 1.1 * fx()), 895 + si);
        }
      }
    }
    stsBellAxis(a, g, nf, bellA);
    /* 誠実ワンポイント帯 */
    stsRoundBox(ar.x0, bandY, ar.w, bandH, '#FBF0EC', STS_RED, a * bandA, 1.3);
    stsLines([
      '※5%基準＝100回に5回は偶然の誤判定もある',
      '→ 大事な新薬は、別のチームで再実験して確認！'
    ], (ar.x0 + ar.x1) / 2, bandY + bandH * 0.3, nf, 'center', a * bandA, STS_RED, 700, ar.w * 0.94);
  }

  function sts3PlayDraw(a) {
    var hb = stsHeading('体験② 偶然の境目を探そう', a * 0.95, H * 0.04);
    var ar = stsArea(hb);
    var nf = stsNote(), vf = stsVal(), as = stsAs();
    var k = clamp(Math.round(S.stsHit || 53), 50, 75);
    var pv = stsPValue(k);
    var sig = k >= 59;
    /* 上部判定チップは削除し、確率と判定文を下部帯1箇所に集約（釣鐘上部を広く確保） */
    var bandH = Math.max(nf * 2.8, ar.h * 0.28);
    var bellBot = ar.y1 - bandH - Math.max(nf * 1.9, ar.h * 0.08);
    var g = stsBellGeo(ar.x0 + ar.w * 0.03, ar.x1 - ar.w * 0.03,
      ar.y0 + Math.max(nf * 1.6, ar.h * 0.08), bellBot - nf * 1.8);
    stsBellBody(a, g, 1);
    stsBellTail(a, g, 59, 0.9);
    stsPin(a, g, k, sig ? STS_RED : STS_BLUE,
      k + '人', ar.w * 0.18, false);
    stsBellAxis(a, g, nf, 1);
    /* 偶然確率のリアルタイム表示（下部帯） */
    stsRoundBox(ar.x0, ar.y1 - bandH, ar.w, bandH, sig ? '#FBF0EC' : '#FBF9F2', sig ? STS_RED : STS_BLUE, a, 1.3);
    stsLines([
      '偶然これ以上になる確率 ＝ ' + stsPct(pv),
      sig ? '★ 5%未満の珍しいゾーン → 効果ありと判定！' : '59人以上で5%未満の境目を超えます'
    ], (ar.x0 + ar.x1) / 2, ar.y1 - bandH + bandH * 0.26, vf, 'center', a,
      sig ? STS_RED : C.ink, 700, ar.w * 0.95);
  }

  function sts3Draw(a) {
    if (a <= 0.01) return;
    var step = S.sts3Step | 0, p = S.sts3P || 0;
    if (step === 0) sts3TestDraw(a, p);
    else if (step === 1) sts3LineDraw(a, p);
    else sts3PlayDraw(a);
  }

  /* ================================================================== */
  /* Scene 4：数字のうしろにある「本当」を見抜くメガネ                      */
  /* ================================================================== */
  function sts4WrapDraw(a, p) {
    var hb = stsHeading('数字のうしろにある「本当」を見抜くメガネ', a * 0.95, H * 0.04);
    var ar = stsArea(hb);
    var nf = stsNote(), vf = stsVal(), f = fx();
    /* 実音声同期：カード1〜3はS1〜S3（p≈0.01/0.17/0.41）に順に出し、
       メガネの結論ラベルとキャプションはS4（p≈0.64）に合わせる。
       メガネ図形自体は冒頭からモチーフとして添える */
    var glassA = stsCue(p, 0.03, 0.20);
    var cardA = stsCue(p, 0.04, 0.58);
    var msgA = stsCue(p, 0.65, 0.85);
    var cx = (ar.x0 + ar.x1) / 2;
    var narrowNow = stsNarrow();
    /* メガネはコンパクトに上部へ寄せ、下文字とカード群の間に隙間を確保 */
    var glassW = Math.min(ar.w * 0.34, ar.h * 0.65);
    var glassY = ar.y0 + ar.h * 0.13;
    stsGlasses(cx, glassY, glassW, a * glassA);
    text('統計 ＝ 数字から本質を見抜くメガネ', cx, ar.y0 + ar.h * 0.32, {
      size: vf, alpha: a * msgA, color: STS_BLUE, weight: 700, maxWidth: ar.w * 0.95
    });
    /* 下：3枚の成果カード（スマホでも左右並列のまま） */
    var gap = ar.w * 0.035;
    var cw3 = (ar.w - gap * 2) / 3;
    var cardY = ar.y0 + ar.h * 0.42;
    var cardH = ar.y1 - cardY - Math.max(nf * 2, ar.h * 0.12);
    var cards = [
      { num: '1', titleLines: ['3つのワナを', '見抜く'],
        body: narrowNow ? ['中央値・ばらつき・因果'] : ['中央値・ばらつき', '裏の原因'] },
      { num: '2', titleLines: ['一部から', '全体を読む'],
        body: narrowNow ? ['偏りなし＋誤差の帯'] : ['偏りなし＋', '誤差の帯（当確）'] },
      { num: '3', titleLines: ['偶然と効果を', '見分ける'],
        body: narrowNow ? ['5%基準と再実験'] : ['5%の線引きと', '再実験で確認'] }
    ];
    var i;
    for (i = 0; i < 3; i++) {
      var x0 = ar.x0 + i * (cw3 + gap);
      var on = clamp(cardA * 3 - i, 0, 1);
      stsRoundBox(x0, cardY, cw3, cardH, '#FBF9F2', STS_BLUE, a * on, Math.max(1.1, 1.3 * f));
      /* 番号丸：スマホでは小さめに中央上、PCではタイトル左横 */
      var numX = narrowNow ? x0 + cw3 / 2 : x0 + cw3 * 0.22;
      var numR = narrowNow ? Math.max(5, nf * 0.55) : Math.max(7, nf * 0.85);
      stsCircle(numX, cardY + cardH * 0.16, numR, STS_BLUE, null, a * on);
      text(cards[i].num, numX, cardY + cardH * 0.16 + 1, {
        size: narrowNow ? Math.max(8, nf * 0.7) : nf, alpha: a * on, color: '#FFFFFF', weight: 700, maxWidth: cw3 * 0.4
      });
      stsLines(cards[i].titleLines, x0 + cw3 / 2, cardY + cardH * 0.4, nf, 'center', a * on, STS_BLUE, 700, cw3 * 0.92);
      /* 本文はカード下端からはみ出さない上下位置に収める */
      var bodyY = narrowNow ? cardY + cardH * 0.78 : cardY + cardH * 0.68;
      stsLines(cards[i].body, x0 + cw3 / 2, bodyY, nf, 'center', a * on * 0.95, C.ink, 600, cw3 * 0.92);
    }
    stsCaption(['数字に振り回されず、うしろにある「本当」を見抜こう！'], ar, a * msgA, STS_BLUE);
  }

  function sts4Draw(a) {
    if (a <= 0.01) return;
    sts4WrapDraw(a, S.sts4P || 0);
  }

  /* ================================================================== */
  /* 体験（sts_n / sts_hit）の状態とプロンプト                            */
  /* ================================================================== */
  function stsSetN(v) {
    var n = clamp(Math.round(v / 50) * 50, 50, 2000);
    S.stsNq = n;
    if (nValue) nValue.textContent = n + '人';
  }
  function stsSetHit(v) {
    var x = clamp(Math.round(v), 50, 75);
    S.stsHit = x;
    if (nValue) nValue.textContent = x + '人';
  }

  function stsPromptText() {
    var k = promptKind();
    if (k === 'sts_n') {
      var n = clamp(Math.round(S.stsNq || 100), 50, 2000);
      return '調査 ' + n + '人 ／ 誤差 ±' + stsMargin(n).toFixed(1) + '%';
    }
    if (k === 'sts_hit') {
      var x = clamp(Math.round(S.stsHit || 53), 50, 75);
      return x + '人 ／ 偶然の確率 ' + stsPct(stsPValue(x));
    }
    return '';
  }

  function stsSyncReadout() {
    if (!readoutEl) return;
    var want = stsPromptText();
    if (!want) return;
    if (readoutEl.textContent !== want) readoutEl.textContent = want;
  }

  var STS_PROMPTS = {
    sts_n: {
      title: '調査する人数を動かしてみよう',
      hint: 'スライダー（または ← → キー）で人数を変えると、54%のまわりに「本当の支持率がありそうな幅（誤差の帯）」が伸び縮みします。人数を増やすほど幅が狭まり、やがて50%を確実に超えます。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: '調査する人数',
        min: 50, max: 2000, step: 50,
        get: function () { return clamp(S.stsNq || 100, 50, 2000); },
        set: function (v) { stsSetN(v); },
        format: function (v) { return String(Math.round(v)); },
        valueText: function () { return stsPromptText(); }
      },
      onShow: function () {
        if (nValue) nValue.textContent = clamp(S.stsNq || 100, 50, 2000) + '人';
      },
      readout: function () { stsSyncReadout(); }
    },
    sts_hit: {
      title: '「良い」と答えた人数を動かしてみよう',
      hint: 'スライダー（または ← → キー）で人数を動かします。偶然でこれ以上になる確率が5%を下回る人数を探すと、「ただの偶然とは言いにくい」境目（59人以上）が見つかります。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: '「良い」と答えた人数',
        min: 50, max: 75, step: 1,
        get: function () { return clamp(S.stsHit || 53, 50, 75); },
        set: function (v) { stsSetHit(v); },
        format: function (v) { return String(Math.round(v)); },
        valueText: function () { return stsPromptText(); }
      },
      onShow: function () {
        if (nValue) nValue.textContent = clamp(S.stsHit || 53, 50, 75) + '人';
      },
      readout: function () { stsSyncReadout(); }
    }
  };

  /* ================================================================== */
  /* 12ステップ（4シーン：4＋4＋3＋1）                                     */
  /* ================================================================== */
  var STEPS_STAT_STD = [
    /* ---- Scene 1：ニュースの数字にだまされない「3つのワナ」 ---- */
    {
      id: 'sts1-hook', unit: 'stat_std', scene: 1, dur: 24000, voiceAt: 0.25,
      speech: '選挙の夜、投票が終わった夜八時ちょうど。まだ一票も開票されていないのに、テレビの画面に「当選確実！」と速報が出ますよね。どうしてそんな未来予知みたいなことができるのでしょう。さらに、ニュースでよく聞く「平均年収」や「新薬に効果あり」という言葉。その裏にある本当の意味を読み解く力が、「統計」です。まずは、日常の数字にひそむ三つのワナから見ていきましょう。',
      enter: function () { stsSceneEnter(1, 0); },
      tick: function (p, ms) { stsSceneTick(1, 0, ms, p); }
    },
    {
      id: 'sts1-mean', unit: 'stat_std', scene: 1, dur: 25000, voiceAt: 0.25,
      speech: '一つ目は「平均のワナ」です。たとえば五人の社員の月収が、二十万円、二十二万円、二十五万円、二十八万円、そして社長だけが一千万円だったとしましょう。全員の平均を計算すると、なんと二百十九万円に跳ね上がります。まるでみんな大金持ちみたいですよね。こんなふうに極端な数字――「外れ値」に引っ張られないように、全員を順番に並べたど真ん中の人、「中央値」の二十五万円と見比べることが大切なんです。',
      enter: function () { stsSceneEnter(1, 1); },
      tick: function (p, ms) { stsSceneTick(1, 1, ms, p); }
    },
    {
      id: 'sts1-spread', unit: 'stat_std', scene: 1, dur: 22000, voiceAt: 0.25,
      speech: '二つ目は「ばらつきのワナ」です。テストの平均点が同じ五十点のクラスが二つあるとしましょう。A 組は全員が五十点前後。一方 B 組は、百点の人とゼロ点の人がちょうど半分ずつです。平均はどちらも五十点なのに、クラスの姿はまったくの別世界ですよね。データを見るときは、平均だけでなく「どれくらい散らばっているか」――ばらつきもセットで確かめるのが鉄則です。',
      enter: function () { stsSceneEnter(1, 2); },
      tick: function (p, ms) { stsSceneTick(1, 2, ms, p); }
    },
    {
      id: 'sts1-causal', unit: 'stat_std', scene: 1, dur: 25000, voiceAt: 0.25,
      speech: '三つ目は「思い込みのワナ」です。データを調べると、アイスクリームがたくさん売れる日ほど、海や川での水の事故が増えることがわかります。では「アイスを食べると溺れやすくなる」のでしょうか？そんなわけありませんよね。本当は、裏に「気温が高い暑い日」という共通の原因が隠れているだけです。二つの数字が一緒に動くことと、片方が原因であることはまったく別物。裏に隠れた理由を探すクセが大切です。',
      enter: function () { stsSceneEnter(1, 3); },
      tick: function (p, ms) { stsSceneTick(1, 3, ms, p); }
    },
    /* ---- Scene 2：全員に聞かなくても全体がわかる――当選確実と「偏り」 ---- */
    {
      id: 'sts2-poll', unit: 'stat_std', scene: 2, dur: 25000, voiceAt: 0.25,
      speech: 'さあ、選挙の「当選確実」の秘密に迫りましょう。何百万人もの有権者全員の票を数え終わる前に、なぜ結果がわかるのでしょう。お鍋のおみそ汁の味を確かめるとき、お鍋を全部飲み干す人はいませんよね。よくかき混ぜて、スプーン一杯だけ味見をすれば、お鍋全体の味がわかります。統計でも、全体から偏りなく選んだ一部の人に聞くだけで、全体の割合を驚くほど正確に推理できるんです。',
      enter: function () { stsSceneEnter(2, 0); },
      tick: function (p, ms) { stsSceneTick(2, 0, ms, p); }
    },
    {
      id: 'sts2-bias', unit: 'stat_std', scene: 2, dur: 26000, voiceAt: 0.25,
      speech: 'ただし、ここで絶対に忘れてはいけない大原則があります。もしおみそ汁をかき混ぜずに、上澄みのお湯だけすくったら、何杯飲んでも本当の濃さはわかりませんよね。調査も同じです。たとえば平日の昼間に駅前だけでアンケートを取ったら、働いている人の意見がほとんど入りません。選び方に「偏り」があると、たとえ人数を十万人に増やしても答えはズレたまま。人数を増やす前に、「偏りなく選ぶこと」が一番の命なんです。',
      enter: function () { stsSceneEnter(2, 1); },
      tick: function (p, ms) { stsSceneTick(2, 1, ms, p); }
    },
    {
      id: 'sts2-ci', unit: 'stat_std', scene: 2, dur: 26000, voiceAt: 0.25,
      speech: '偏りなく選んだうえで、次に効いてくるのが「人数」です。出口調査で A 候補に投票した人が五十四パーセントだったとしましょう。でも聞いたのが五十人だけだと、偶然のブレの幅が広くて、本当は五十パーセント以下かもしれません。ところが五百人、千人、二千人と人数を増やすほど、この「誤差の帯」がギュッと狭くなります。帯の左端が五十パーセントを完全に超えた瞬間――テレビ局は自信を持って「当選確実！」を出せるんです。',
      enter: function () { stsSceneEnter(2, 2); },
      tick: function (p, ms) { stsSceneTick(2, 2, ms, p); }
    },
    {
      id: 'sts2-play', unit: 'stat_std', scene: 2, dur: 15000, voiceAt: 0.25,
      interactive: true, interactiveKind: 'sts_n',
      speech: 'スライダーで調査する人数を増やしてみてください。五十四パーセントを中心とした誤差の帯がどんどん縮まって、五十パーセントの線を完全に超える人数がどれくらいか確かめてみましょう。',
      enter: function () { stsSceneEnter(2, 3); },
      tick: function (p, ms) { stsSceneTick(2, 3, ms, p); }
    },
    /* ---- Scene 3：「本当に効いた！」と「ただの偶然」を見分ける ---- */
    {
      id: 'sts3-test', unit: 'stat_std', scene: 3, dur: 25000, voiceAt: 0.25,
      speech: '最後は、「本当に効果があるのか、それともただの偶然なのか」を見分けるワザです。新しいドリンクを百人に飲んでもらい、「前より元気が出た」と答えた人が五十五人いたとします。半分を超えたから効果ありでしょうか？ちょっと待ってください。もし全く効果がなくても、コインを百回投げて表が五十五回くらい出ることは、ただの偶然で普通に起きますよね。これだけでは「本当に効いた」とは言い切れないんです。',
      enter: function () { stsSceneEnter(3, 0); },
      tick: function (p, ms) { stsSceneTick(3, 0, ms, p); }
    },
    {
      id: 'sts3-line', unit: 'stat_std', scene: 3, dur: 29000, voiceAt: 0.25,
      speech: 'そこで統計では、「ただの偶然だと五パーセント未満――つまり二十回に一回も起きない珍しい結果」が出たら「偶然じゃなさそうだ」と判定する線引きをします。百人の実験なら、境目は五十九人以上。たとえば六十二人なら、偶然起きる確率はたった〇・八パーセントなので「効果あり！」と判断できます。ただし五パーセントの基準は、本当に効果ゼロでも百回実験すれば五回くらいはうっかり「効果あり」と出てしまう限界もあります。だから大事な新薬は、別のチームでもう一度確かめて安全を守るんです。',
      enter: function () { stsSceneEnter(3, 1); },
      tick: function (p, ms) { stsSceneTick(3, 1, ms, p); }
    },
    {
      id: 'sts3-play', unit: 'stat_std', scene: 3, dur: 15000, voiceAt: 0.25,
      interactive: true, interactiveKind: 'sts_hit',
      speech: 'スライダーで「良い」と答えた人数を少しずつ増やしてみてください。偶然起きる確率が五パーセントを下回って、「ただの偶然とは言えない」へ切り替わる境目が何人か確かめてみましょう。',
      enter: function () { stsSceneEnter(3, 2); },
      tick: function (p, ms) { stsSceneTick(3, 2, ms, p); }
    },
    /* ---- Scene 4：数字のうしろにある「本当」を見抜くメガネ ---- */
    {
      id: 'sts4-wrap', unit: 'stat_std', scene: 4, dur: 24000, voiceAt: 0.25,
      speech: '平均だけでなく「中央値」と「ばらつき」と「裏の原因」を見る。全体を読むときは、人数より先に「偏りなく選ぶ」ことを守り、誤差の帯で確かめる。そして「本当に効いた」と「ただの偶然」を、五パーセントの線引きと再実験で見極める。統計は、あふれかえるニュースやデータに振り回されず、数字のうしろにある本当を見抜くための大切な「メガネ」なんです。',
      enter: function () { stsSceneEnter(4, 0); },
      tick: function (p, ms) { stsSceneTick(4, 0, ms, p); }
    }
  ];

  /* ================================================================== */
  /* mathNotes（全4シーン：専門用語はここにのみ補足記載する）              */
  /* ================================================================== */
  var STS_MATH_NOTES = {
    1: {
      title: 'ニュースの数字の3つのワナ',
      eqs: '平均 = 合計 ÷ 個数\n中央値 = 小さい順に並べた真ん中の値\nばらつき（散らばり）もセットで見る',
      body: '外れ値があると平均は引っ張られますが中央値は動きにくい。一緒に増える（相関する）だけでは原因（因果）とは言えません。'
    },
    2: {
      title: '標本調査と信頼区間',
      eqs: '誤差 ≒ 1.96 × √( p(1−p) / n )\n54% ± 誤差 が50%を超える ＝ 当選確実\nn を4倍にすると誤差は半分',
      body: '偏りなく選んだ一部（標本）から全体を幅をもって推理するのが信頼区間です。選び方に偏り（バイアス）があれば、人数を増やしてもズレは直りません。'
    },
    3: {
      title: '仮説検定・p値・有意水準',
      eqs: 'p値 = 効果ゼロでも偶然これ以上になる確率\np値 ≒ erfc((k−50)/(5√2)) / 2（正規近似）\np値 ＜ 5%（有意水準）→ 59人以上',
      body: '62人なら p値 ≒ 0.8% で「効果あり」と判定できます。ただし有意水準5%では、効果ゼロでも100回に5回は誤判定します。だから再実験で確かめます。'
    },
    4: {
      title: 'まとめ：数字のうしろの「本当」を見抜く',
      eqs: '中央値・ばらつき・裏の原因を見る\n偏りなく選ぶ → 誤差の帯で確かめる\n5%の線引きと再実験で見極める',
      body: '数字をひとつ信じるのではなく、全体と偶然を一緒に見るメガネが統計です。'
    }
  };

  /* ================================================================== */
  /* ミッション（体験のお題）                                             */
  /* ================================================================== */
  var STS_MISSION_GOALS = {
    sts_n: {
      goal: 'お題：人数を増やして、54%の帯が50%を超える（当確になる）人数を探そう',
      clearText: 'クリア！人数を増やすと帯が縮み、50%を確実に超えた！',
      check: function () {
        var n = clamp(S.stsNq || 100, 50, 2000);
        return 54 - stsMargin(n) > 50;
      }
    },
    sts_hit: {
      goal: 'お題：「良い」と答えた人数を59人以上にして、偶然の確率を5%未満にしよう',
      clearText: 'クリア！59人以上で「偶然とは言いにくい」と判定できた！',
      check: function () {
        return (S.stsHit | 0) >= 59;
      }
    }
  };

  /* ================================================================== */
  /* 登録                                                                */
  /* ================================================================== */
  stsResetAll();

  registerExternalUnit({
    key: 'stat_std',
    order: 9,
    hiddenCard: true,
    title: '統計 — 数字のうしろにある「本当」を見抜くメガネ',
    short: '統計',
    sub: '— ニュースの数字にだまされない3つのワナと、偶然の見分け方',
    sceneTitles: {
      1: 'ニュースの数字にだまされない「3つのワナ」',
      2: '全員に聞かなくても全体がわかる――当選確実と「偏り」',
      3: '「本当に効いた！」と「ただの偶然」を見分ける',
      4: '数字のうしろにある「本当」を見抜くメガネ'
    },
    total: 4,
    endTitle: '数字のうしろにある「本当」を見抜くメガネ',
    endText: '平均のワナ・ばらつき・裏の原因を見抜き、偏りなく一部から全体を読み、5%の線引きと再実験で偶然と効果を見分ける。統計はデジタル時代の「メガネ」です。',
    canvasLabel: 'Scene1は20:00の時計と「開票率0%→当選確実！」のテレビ枠、平均年収と新薬のニュースカード、月収5人の棒（社長1000万円が突き抜け、平均219万円と中央値25万円を対比）、平均50点同士で姿が違うA組とB組、アイスと水の事故に共通原因の太陽図。Scene2はおみそ汁をかき混ぜて1杯すくう図と有権者ドットのピックアップ、上澄みすくいの失敗と偏りあり10万人のダーツ外れ対偏りなし1000人のど真ん中、50人・500人・1000人で縮む誤差の帯、人数スライダー体験。Scene3は中心50人の偶然の釣鐘と55人のピン、59人以上5%未満の赤ゾーンと62人0.8%のピンと再実験の注意帯、「良い」人数スライダー体験。Scene4は統計のメガネと3枚の成果カードで表示します。',
    /* 厳密版（stat）の事例図鑑アイコンをそのまま使う。未登録なら null */
    exGlyph: function (a, b, c, d, e) {
      return UNITS.stat && UNITS.stat.exGlyph ? UNITS.stat.exGlyph(a, b, c, d, e) : null;
    },
    steps: STEPS_STAT_STD,
    audioMs: STD_AUDIO_MS,
    prompts: STS_PROMPTS,
    mathNotes: STS_MATH_NOTES,
    missionGoals: STS_MISSION_GOALS,
    draw: function () {
      if (S.sts1A > 0.01) sts1Draw(S.sts1A);
      if (S.sts2A > 0.01) sts2Draw(S.sts2A);
      if (S.sts3A > 0.01) sts3Draw(S.sts3A);
      if (S.sts4A > 0.01) sts4Draw(S.sts4A);
    },
    resetState: function () { stsResetAll(); },
    resetStep: function (st) { stsResetStep(st); },
    alphas: [
      ['sts1A', 'sts1AT'], ['sts2A', 'sts2AT'],
      ['sts3A', 'sts3AT'], ['sts4A', 'sts4AT']
    ]
  });
}());
