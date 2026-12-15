/* ================================================================== */
/* 単元04（標準版）「三角関数 — 「角度」から「高さと波」を読み解く道具」 */
/*   src/units/std-04-trig.js                                          */
/*   厳密版 trig.js とは完全に分離したキー・状態・プロンプトを使う。      */
/*   （key: trig_std / S.trs* / ステップID trs1-*〜trs6-* / プロンプト   */
/*     trs_ang・trs_phase / アルファ S.trs1A〜S.trs6A）                  */
/*   build.mjs が template.html の IIFE 内（registerExternalUnit の位置） */
/*   へ結合する独立した断片。外側とは registerExternalUnit だけでつながる。 */
/*   ナレーションは docs/app14-scripts/04-三角関数.md（確定台本）と一字一句一致。 */
/* ================================================================== */
(function () {
  'use strict';

  var TRS_DEG = Math.PI / 180;
  var TRS_TAU = Math.PI * 2;
  var TRS_BLUE = '#2B6CB0';   /* 横（コサイン）・打ち消す波 */
  var TRS_GREEN = '#2E7D32';  /* 合体波・回復できた側 */

  /* ------------------------------------------------------------------ */
  /* 音声の実測長（build 時に自動で埋まる。空なら dur だけで進行）        */
  /* 台本の想定尺（秒→ms）を仮登録し、generate-tts.py が実測長へ同期する。 */
  /* ------------------------------------------------------------------ */
  var STD_AUDIO_MS = {
    /*__AUTO_AUDIO_MS__*/
    'trs1-hook': 19840,
    'trs1-tree': 31300,
    'trs1-ratio': 36040,
    'trs2-bug': 36720,
    'trs2-split': 29550,
    'trs2-play': 9390,
    'trs3-wheel': 29620,
    'trs3-hidden': 23210,
    'trs3-wave': 38960,
    'trs4-sound': 18890,
    'trs4-cancel': 44630,
    'trs4-play': 10750,
    'trs5-synth': 27370,
    'trs5-mp3': 32520,
    'trs6-wrap': 37920,
  };

  /* 各ステップの設計尺（tick の進み具合を ms から決める） */
  var T1_DUR = [16000, 22000, 26000];
  var T2_DUR = [24000, 24000, 10000];
  var T3_DUR = [20000, 20000, 28000];
  var T4_DUR = [18000, 28000, 12000];
  var T5_DUR = [24000, 28000];
  var T6_DUR = [28000];

  /* ------------------------------------------------------------------ */
  /* 小道具（文字サイズは 1280 で 軸11px・数値14px・見出し16px を下限）   */
  /* ------------------------------------------------------------------ */
  function trsAs() { return fsAxis(); }
  function trsNote() { return fsNote(); }
  function trsVal() { return fsValue(); }
  function trsTitle() { return fsTitle(); }
  function trsLW() { return Math.max(1.3, 1.45 * fx()); }
  function trsCue(p, a, b) { return clamp((p - a) / ((b - a) || 1), 0, 1); }
  function trsRight() { return W - (W < 620 ? 54 : 58); }
  function trsFmt(v, n) { return v.toFixed(n == null ? 1 : n); }
  function trsSigned(v) { return (v > 0 ? '+' : '') + Math.round(v); }

  /* 円弧（角度はラジアン・画面座標） */
  function trsArc(cx, cy, r, a0, a1, color, alpha, width) {
    if (alpha <= 0.01 || r <= 0.5 || !isFinite(cx + cy + r + a0 + a1)) return;
    var pts = [], N = Math.max(10, Math.round(Math.abs(a1 - a0) / 0.10)), i, t;
    for (i = 0; i <= N; i++) {
      t = a0 + (a1 - a0) * i / N;
      pts.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]);
    }
    inkPts(pts, {
      color: color || C.verm, width: width == null ? trsLW() : width,
      jitter: 0.2, seed: 71, alpha: alpha
    });
  }

  /* 点 */
  function trsDot(x, y, r, color, a) {
    if (a <= 0.01 || !isFinite(x + y + r)) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, Math.max(1.2, r), 0, TRS_TAU);
    ctx.fill();
    ctx.restore();
  }

  /* 直線・折れ線（手描き風） */
  function trsLine(pts, color, alpha, width, seed, dash) {
    if (alpha <= 0.01 || !pts || pts.length < 2) return;
    inkPts(pts, {
      color: color || C.ink, width: width == null ? trsLW() : width,
      jitter: 0.25, seed: seed == null ? 31 : seed, alpha: alpha, dash: dash
    });
  }

  /* 枠（四角を線で描く） */
  function trsBox(x, y, w, h, color, alpha, width, seed, dash) {
    if (w <= 2 || h <= 2) return;
    trsLine([[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]],
      color, alpha, width, seed, dash);
  }

  /* 塗り四角（棒・メーターの背景など） */
  function trsFillRect(x, y, w, h, color, alpha) {
    if (w <= 0.5 || h <= 0.5 || alpha <= 0.01 || !isFinite(x + y + w + h)) return;
    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
  }

  /* 横棒メーター（背景＋色つき部分） */
  function trsBarH(x, y, w, h, frac, color, alpha) {
    var f = clamp(isFinite(frac) ? frac : 0, 0, 1);
    trsFillRect(x, y, w, h, C.light, alpha * 0.25);
    trsFillRect(x, y, Math.max(0, w * f), h, color, alpha);
    trsBox(x, y, w, h, C.ink, alpha, 1.1, 47);
  }

  /* ラベル（中央揃え。maxW で枠内に収める） */
  function trsLabel(str, cx, y, size, color, alpha, maxW, weight) {
    if (alpha <= 0.01 || !str) return;
    text(String(str), cx, y, {
      size: size || trsNote(), weight: weight || 600,
      alpha: alpha, color: color || C.ink, maxWidth: maxW || W * 0.92
    });
  }

  /* 矢印 */
  function trsArrow(x0, y0, x1, y1, color, alpha, seed) {
    var dx = x1 - x0, dy = y1 - y0, len = Math.sqrt(dx * dx + dy * dy);
    if (len < 4 || alpha <= 0.01) return;
    var ux = dx / len, uy = dy / len, hl = Math.min(11, len * 0.22);
    trsLine([[x0, y0], [x1, y1]], color, alpha, trsLW(), seed == null ? 41 : seed);
    trsLine([[x1, y1], [x1 - ux * hl - uy * hl * 0.55, y1 - uy * hl + ux * hl * 0.55]],
      color, alpha, trsLW(), (seed == null ? 41 : seed) + 1);
    trsLine([[x1, y1], [x1 - ux * hl + uy * hl * 0.55, y1 - uy * hl - ux * hl * 0.55]],
      color, alpha, trsLW(), (seed == null ? 41 : seed) + 2);
  }

  /* 方眼（薄いグリッド） */
  function trsGrid(x, y, w, h, step, alpha) {
    var i, gx, gy;
    if (alpha <= 0.01 || step < 6) return;
    ctx.save();
    ctx.globalAlpha = alpha * 0.16;
    ctx.strokeStyle = C.light;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (gx = x + step; gx < x + w - 1; gx += step) { ctx.moveTo(gx, y); ctx.lineTo(gx, y + h); }
    for (gy = y + step; gy < y + h - 1; gy += step) { ctx.moveTo(x, gy); ctx.lineTo(x + w, gy); }
    ctx.stroke();
    ctx.restore();
  }

  /* 見出し（狭幅では「＝」の位置で2行に分ける） */
  function trsHeading(txt, alpha, yTop) {
    var str = String(txt);
    var s = trsTitle();
    var y = yTop == null ? H * 0.06 : yTop;
    if (alpha <= 0.01) return y;
    var lines = [str], i;
    if (W < 620 && str.length > 15) {
      var ix = str.indexOf('＝');
      if (ix > 0 && ix < str.length - 1) {
        lines = [str.slice(0, ix + 1).trim(), str.slice(ix + 1).trim()];
      } else {
        var cut = Math.ceil(str.length / 2);
        lines = [str.slice(0, cut), str.slice(cut)];
      }
    }
    for (i = 0; i < lines.length; i++) {
      text(lines[i], W / 2, y + s * 0.7 + i * s * 1.45, {
        size: s, weight: 700, alpha: alpha, maxWidth: W * 0.94
      });
    }
    return y + s * 1.45 * lines.length;
  }

  /* 上部の式・数値（1行目は数値サイズ、2行目以降は注記サイズ） */
  function trsTopStrip(lines, alpha, yTop) {
    if (alpha <= 0.01) return;
    var y = yTop == null ? H * 0.075 : yTop;
    for (var i = 0; i < lines.length; i++) {
      var str = String(lines[i]);
      var s = (i === 0 && str.length <= 34) ? trsVal() : trsNote();
      text(str, W / 2, y, {
        size: s, weight: i === 0 ? 700 : 600, alpha: alpha,
        color: i === 0 ? C.ink : C.light, maxWidth: W * 0.94
      });
      y += s * 1.65;
    }
  }

  /* 下部キャプション */
  function trsCaption(lines, alpha, color) {
    if (alpha <= 0.01) return;
    var s = trsNote();
    var y = H * (W < 620 ? 0.925 : 0.918) - (lines.length - 1) * s * 1.45;
    for (var i = 0; i < lines.length; i++) {
      text(lines[i], W / 2, y + i * s * 1.45, {
        size: s, alpha: alpha, color: color || C.ink, maxWidth: W * 0.94
      });
    }
  }

  /* 地面（線＋細い影） */
  function trsGround(y, x0, x1, alpha, seed) {
    inkPts([[x0, y], [x1, y]], {
      color: C.ink, width: trsLW(), jitter: 0.3, seed: seed || 11, alpha: alpha
    });
    var i, x, n = Math.max(8, Math.round((x1 - x0) / 40));
    for (i = 0; i < n; i++) {
      x = x0 + (x1 - x0) * (i + 0.5) / n;
      inkPts([[x, y], [x - W * 0.008, y + H * 0.018]], {
        color: C.ink, width: 1, jitter: 0.2, seed: 30 + i, alpha: alpha * 0.42
      });
    }
  }

  /* 波の列（u: 0..1 を x0..x1 へ。fn(u) は -1..1 の高さ） */
  function trsWavePts(x0, x1, mid, amp, fn, frac) {
    var N = 96, pts = [], i, u;
    var f = clamp(frac == null ? 1 : frac, 0, 1);
    var lim = Math.max(2, Math.round(N * f));
    for (i = 0; i <= lim; i++) {
      u = f * i / lim;
      pts.push([lerp(x0, x1, u), mid - amp * fn(u)]);
    }
    return pts;
  }

  /* 正弦（位相は度） */
  function trsSin(u, amp, freq, phaseDeg) {
    return (amp == null ? 1 : amp) * Math.sin(TRS_TAU * (freq == null ? 1 : freq) * u +
      (phaseDeg || 0) * TRS_DEG);
  }

  /* 観覧車。ゴンドラ位置（数学角 θ・画面上向きが＋）を返す */
  function trsWheelPt(cx, cy, R, thDeg) {
    var t = thDeg * TRS_DEG;
    return [cx + R * Math.cos(t), cy - R * Math.sin(t)];
  }
  function trsWheel(cx, cy, R, thDeg, alpha, seed) {
    var i, pt, pts = [];
    if (alpha <= 0.01 || R < 8) return trsWheelPt(cx, cy, R, thDeg);
    for (i = 0; i <= 40; i++) {
      var t = TRS_TAU * i / 40;
      pts.push([cx + R * Math.cos(t), cy + R * Math.sin(t)]);
    }
    trsLine(pts, C.ink, alpha, trsLW(), seed || 61);
    /* 支柱 */
    trsLine([[cx, cy], [cx - R * 0.62, cy + R * 1.02]], C.ink, alpha * 0.85, trsLW(), (seed || 61) + 1);
    trsLine([[cx, cy], [cx + R * 0.62, cy + R * 1.02]], C.ink, alpha * 0.85, trsLW(), (seed || 61) + 2);
    /* スポークと小さなゴンドラ */
    for (i = 0; i < 8; i++) {
      pt = trsWheelPt(cx, cy, R, thDeg + i * 45);
      trsLine([[cx, cy], pt], C.light, alpha * 0.8, 1.1, (seed || 61) + 3 + i);
      trsDot(pt[0], pt[1], Math.max(2.2, R * 0.055), C.ink, alpha * 0.9);
    }
    trsDot(cx, cy, Math.max(2.6, R * 0.07), C.ink, alpha);
    return trsWheelPt(cx, cy, R, thDeg);
  }

  /* イヤホン（半円＋豆＋ステムの簡略アイコン） */
  function trsEarphone(x, y, s, alpha) {
    if (alpha <= 0.01 || s < 6) return;
    trsArc(x, y, s, Math.PI * 1.05, Math.PI * 1.95, C.ink, alpha, trsLW());
    trsDot(x - s * 0.92, y + s * 0.28, s * 0.24, C.verm, alpha);
    trsDot(x + s * 0.92, y + s * 0.28, s * 0.24, C.verm, alpha);
    trsLine([[x - s * 0.92, y + s * 0.45], [x - s * 1.25, y + s * 1.25]], C.ink, alpha, trsLW(), 73);
    trsLine([[x + s * 0.92, y + s * 0.45], [x + s * 1.25, y + s * 1.25]], C.ink, alpha, trsLW(), 74);
  }

  /* ================================================================== */
  /* 状態（trs 接頭辞だけを触る）                                         */
  /* ================================================================== */
  function trs1Reset() { S.trs1Step = 0; S.trs1P = 0; }
  function trs2Reset() { S.trs2Step = 0; S.trs2P = 0; }
  function trs3Reset() { S.trs3Step = 0; S.trs3P = 0; }
  function trs4Reset() { S.trs4Step = 0; S.trs4P = 0; }
  function trs5Reset() { S.trs5Step = 0; S.trs5P = 0; }
  function trs6Reset() { S.trs6Step = 0; S.trs6P = 0; }

  function trsResetAll() {
    var i;
    for (i = 1; i <= 6; i++) { S['trs' + i + 'A'] = 0; S['trs' + i + 'AT'] = 0; }
    S.trsAng = 20;
    S.trsPhase = 0;
    trs1Reset();
    trs2Reset();
    trs3Reset();
    trs4Reset();
    trs5Reset();
    trs6Reset();
  }

  /* 厳密版（trig.js）のシーン別アルファを落とす（切替時の残像防止） */
  function trsKillStrict() {
    var i;
    for (i = 1; i <= 6; i++) { S['tr' + i + 'AT'] = 0; S['tr' + i + 'A'] = 0; }
    S.carAT = 0; S.graphAT = 0; S.parAT = 0; S.meterAT = 0;
    S.secAT = 0; S.limitAT = 0; S.pAT = 0; S.qAT = 0;
    S.s3AT = 0; S.s4AT = 0; S.s5AT = 0; S.s6AT = 0;
    S.iScene = 0;
    S.i1AT = 0; S.i2AT = 0; S.i3AT = 0; S.i4AT = 0; S.i5AT = 0; S.i6AT = 0;
    S.q1AT = 0; S.q2AT = 0; S.q3AT = 0; S.q4AT = 0; S.q5AT = 0; S.q6AT = 0;
  }

  /* ステップ移動時：自単元のシーンだけを立て、厳密版の残像を落とす */
  function trsResetStep(st) {
    var n = st ? st.scene : 0, i;
    for (i = 1; i <= 6; i++) S['trs' + i + 'AT'] = (n === i) ? 1 : 0;
    trs1Reset();
    trs2Reset();
    trs3Reset();
    trs4Reset();
    trs5Reset();
    trs6Reset();
    trsKillStrict();
  }

  function trsEnter(n) {
    var i;
    for (i = 1; i <= 6; i++) S['trs' + i + 'AT'] = (n === i) ? 1 : 0;
  }

  /* ================================================================== */
  /* Scene 1：登らなくても、山の高さがわかる理由                          */
  /* ================================================================== */
  function trs1Enter(step) {
    trsEnter(1);
    trs1Reset();
    S.trs1Step = step;
    S.trs1P = 0;
  }
  function trs1Tick(step, ms, p) {
    /* 実音声の進行 p を優先し、無いときだけ ms 比率へフォールバックする */
    S.trs1Step = step;
    S.trs1P = (p != null && isFinite(p)) ? clamp(p, 0, 1) : clamp(ms / (T1_DUR[step] || 9500), 0, 1);
  }

  /* 木（幹・枝・樹冠）。topY まで伸びる */
  function trs1Tree(x, gy, topY, a, seed) {
    var f = fx(), i;
    if (a <= 0.01 || gy - topY < 3) return;
    trsLine([[x, gy], [x + W * 0.004, topY + (gy - topY) * 0.18]], C.ink, a, Math.max(2, 2.6 * f), seed || 21);
    trsLine([[x, gy - (gy - topY) * 0.45], [x - W * 0.018, gy - (gy - topY) * 0.62]], C.ink, a, Math.max(1, 1.4 * f), (seed || 21) + 1);
    for (i = 0; i < 3; i++) {
      ctx.save();
      ctx.globalAlpha = a;
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = Math.max(1.2, 1.6 * f);
      ctx.beginPath();
      ctx.arc(x + (i - 1) * W * 0.016, topY + (gy - topY) * 0.10 + (i === 1 ? -H * 0.012 : 0),
        Math.max(9, (gy - topY) * 0.13), 0, TRS_TAU);
      ctx.stroke();
      ctx.restore();
    }
  }

  /* 人（頭＋体＋足の簡略） */
  function trs1Person(x, gy, a) {
    var h = H * 0.085;
    if (a <= 0.01) return;
    trsDot(x, gy - h, Math.max(2.6, 3.4 * fx()), C.ink, a);
    trsLine([[x, gy - h * 0.88], [x, gy - h * 0.30]], C.ink, a, trsLW(), 23);
    trsLine([[x, gy - h * 0.30], [x - W * 0.010, gy]], C.ink, a, trsLW(), 24);
    trsLine([[x, gy - h * 0.30], [x + W * 0.010, gy]], C.ink, a, trsLW(), 25);
  }

  /* Step 1-1：山の三角形と音の波に「？」→ 三角関数 */
  function trs1HookDraw(a, p) {
    var narrow = W < 560;
    var topY = H * (narrow ? 0.17 : 0.19);
    var gy = H * (narrow ? 0.52 : 0.68);
    var midX = W / 2;
    var leftX0 = W * 0.05, leftX1 = narrow ? midX - W * 0.04 : W * 0.36;
    var rightX0 = narrow ? W * 0.56 : W * 0.64, rightX1 = W * 0.95;
    var i;
    trsHeading('山と音は、同じ数学？', a, H * 0.055);
    /* 左：山を見上げる直角三角形 */
    var peakX = (leftX0 + leftX1) / 2, peakY = topY + H * 0.05;
    trsGround(gy, leftX0, leftX1, a);
    trsLine([[leftX0, gy], [peakX, peakY]], C.ink, a, trsLW(), 81);
    trsLine([[peakX, peakY], [leftX1, gy]], C.ink, a, trsLW(), 82);
    trsLine([[leftX1, gy], [leftX1, peakY]], C.light, a * 0.55, 1.1, 83, [5, 4]);
    trs1Person(leftX1 - W * 0.015, gy, a);
    trsLabel('山の「三角形」', (leftX0 + leftX1) / 2, gy + H * 0.055, trsVal(), C.ink, a, (leftX1 - leftX0) * 0.95, 700);
    /* 右：イヤホンと音の波 */
    var waveMid = gy - (gy - peakY) * 0.45;
    var earA = trsCue(p, 0.177, 0.30); /* S2「音の波」の発話に合わせ、山の文の間は右パネルを出さない */
    trsEarphone((rightX0 + rightX1) / 2, topY + H * 0.09, narrow ? W * 0.055 : H * 0.055, a * earA);
    /* 波線本体（Phase は描画として流れる） */
    var pts = trsWavePts(rightX0, rightX1, waveMid, H * 0.055, function (u) {
      return Math.sin(TRS_TAU * 2.2 * u + p * TRS_TAU * 0.8);
    }, 1);
    trsLine(pts, C.verm, a * earA, trsLW(), 84);
    trsGround(gy, rightX0, rightX1, a * 0.7, 85);
    trsLabel('イヤホンの「音の波」', (rightX0 + rightX1) / 2, gy + H * 0.055, trsVal(), C.ink, a * earA, (rightX1 - rightX0) * 0.95, 700);
    /* 中央の「？」と接続線 */
    var qa = trsCue(p, 0.39, 0.55); /* S3「同じ数学かも」の問い合わせに合わせる */
    var lineA = trsCue(p, 0.52, 0.70);
    if (qa > 0.01) {
      var qy = narrow ? H * 0.63 : H * 0.40;
      trsLabel('？', midX, qy, Math.max(trsTitle() * 1.9, H * 0.075), C.verm, a * qa, W * 0.3, 700);
      if (!narrow) {
        trsLine([[leftX1 + W * 0.01, peakY + (gy - peakY) * 0.35], [midX - W * 0.045, qy - H * 0.01]], C.verm, a * lineA, trsLW(), 86);
        trsLine([[rightX0 - W * 0.01, waveMid], [midX + W * 0.045, qy - H * 0.01]], C.verm, a * lineA, trsLW(), 87);
      }
    }
    /* 締めの一文 */
    var ba = trsCue(p, 0.64, 0.84); /* S3後半「三角関数でできている」に合わせる */
    if (ba > 0.01) {
      var by = narrow ? H * 0.80 : H * 0.845;
      var bs = narrow ? trsVal() : trsTitle();
      trsLabel('どちらも同じ数学「三角関数」', midX, by, bs, C.verm, a * ba, W * 0.9, 700);
    }
    void i;
  }

  /* Step 1-2：木から 10m・45° → 高さ 10m */
  function trs1TreeDraw(a, p) {
    var narrow = W < 560;
    /* 横（距離）と縦（高さ）をほぼ 1:1 にして 45° に見せる。
       狭幅では樹高をキャンバス幅に収まる範囲に抑え、人の位置を右へ寄せる */
    var gy = H * (narrow ? 0.76 : 0.76);
    var treeH = narrow ? Math.min(H * 0.44, W * 0.62) : (gy - H * 0.24);
    var tx = narrow ? W * 0.86 : W * 0.24 + treeH;
    var ox = tx - treeH;
    var topY = gy - treeH;
    trsHeading('登らなくても高さが分かる', a, H * 0.055);
    trsGround(gy, W * 0.05, W * 0.95, a);
    trs1Tree(tx, gy, topY, a, 91);
    trs1Person(ox, gy, a * trsCue(p, 0.0, 0.15));
    /* 距離 10m */
    var da = trsCue(p, 0.427, 0.56); /* S4「10メートル離れて立ち」に合わせる */
    if (da > 0.01) {
      trsArrow(ox, gy + H * 0.035, tx, gy + H * 0.035, TRS_BLUE, a * da, 92);
      trsLabel('10m', (ox + tx) / 2, gy + H * 0.085, trsVal(), TRS_BLUE, a * da, W * 0.4, 700);
    }
    /* 斜辺は 1 本だけ（足元からてっぺんへ）。角度弧とラベルは線の内側下に置く */
    var sa = trsCue(p, 0.50, 0.65); /* S4後半の角度測定からS5「45度」へ */
    if (sa > 0.01) {
      trsLine([[ox, gy], [tx, topY]], C.verm, a * sa, Math.max(2, trsLW() * 1.25), 93);
      var rr = Math.min(W * 0.09, H * 0.09);
      trsArc(ox, gy, rr, 0, -45 * TRS_DEG, C.verm, a * sa);
      trsLabel('45°', ox + rr * 0.92, gy - rr * 0.18, trsAs(), C.verm, a * sa, W * 0.2, 700);
    }
    /* 直角三角形のハイライト→高さ 10m（縦線のすぐ隣にラベル） */
    var ha = trsCue(p, 0.788, 0.90); /* S6「高さも10mだ！」に合わせる */
    if (ha > 0.01) {
      trsLine([[ox, gy], [tx, gy]], C.ink, a * ha, Math.max(2, trsLW() * 1.3), 94);
      trsLine([[tx, gy], [tx, topY]], C.verm, a * ha, Math.max(2, trsLW() * 1.3), 95);
      var qx = narrow ? tx - W * 0.145 : tx + W * 0.085;
      var lab = narrow ? '高さ ＝ 10m！' : '高さも 10m！';
      /* 狭幅は赤い縦線の中央の高さに置く */
      trsLabel(lab, qx, gy - (gy - topY) * (narrow ? 0.5 : 0.45), trsVal(), C.verm, a * ha, W * 0.42, 700);
      trsCaption(['横と縦がぴったり同じ長さだから、登らなくても分かる'], a * trsCue(p, 0.86, 0.97) /* S7「一発で分かります」 */);
    }
  }

  /* Step 1-3：30° は拡大しても 高さ÷斜め＝0.5 ＋ 角度の早見表 */
  function trs1RatioDraw(a, p) {
    var narrow = W < 560;
    trsHeading('角度が同じなら比は変わらない', a, H * 0.055);
    /* 左上：拡大する 30° の直角三角形 */
    var grow = trsCue(p, 0.16, 0.60); /* S2「拡大しても比は不変」の説明に合わせて伸ばす */
    var scale = 1 + 2 * (grow * grow * (3 - 2 * grow));
    var baseL = narrow ? Math.min(W * 0.20, H * 0.20) : Math.min(W * 0.145, H * 0.24);
    var L = baseL * scale;
    var gy = H * (narrow ? 0.40 : 0.72);
    var ox = narrow ? W * 0.08 : W * 0.10;
    var th = 30 * TRS_DEG;
    var ax = ox + L * Math.cos(th), ay = gy;
    var bx = ax, by = gy - L * Math.sin(th);
    /* 遠い山（背景） */
    var mtnA = a * 0.55;
    trsLine([[W * 0.04, gy], [W * 0.16, gy - H * 0.16], [W * 0.26, gy]], C.light, mtnA, 1.4, 101);
    if (grow > 0.01) {
      trsLine([[ox, gy], [bx, by]], C.verm, a, Math.max(2, trsLW() * 1.25), 102);
      trsLine([[ox, gy], [ax, ay]], C.ink, a, trsLW(), 103);
      trsLine([[ax, ay], [bx, by]], C.verm, a, trsLW(), 104);
      trsArc(ox, gy, Math.min(W * 0.055, H * 0.055), 0, -th, C.ink, a);
      trsLabel('30°', ox + W * 0.075, gy - H * 0.018, trsAs(), C.ink, a, W * 0.16, 700);
      var hypTxt = '斜め ' + Math.round(2 * scale);
      var hgtTxt = '高さ ' + Math.round(scale);
      trsLabel(hypTxt, (ox + bx) / 2, gy - (gy - by) * 0.62 - H * 0.02, trsNote(), C.verm, a, W * 0.26, 700);
      trsLabel(hgtTxt, bx + W * 0.045, (ay + by) / 2, trsNote(), C.verm, a, W * 0.22, 700);
    }
    /* 固定バッジ */
    var ba = trsCue(p, 0.52, 0.66); /* S3「30度なら高さは半分・0.5倍」以降に出す */
    if (ba > 0.01) {
      var bw = narrow ? W * 0.52 : W * 0.30;
      var bx0 = narrow ? W * 0.08 : W * 0.08;
      var by0 = narrow ? gy + H * 0.035 : gy + H * 0.055;
      trsBox(bx0, by0, bw, H * 0.055, C.verm, a * ba, trsLW(), 105);
      trsLabel('高さ ÷ 斜め ＝ 0.5', bx0 + bw / 2, by0 + H * 0.037, trsVal(), C.verm, a * ba, bw * 0.94, 700);
    }
    /* 右（狭幅では下）：角度の早見表 */
    var ta = trsCue(p, 0.66, 0.82); /* S4「比率の早見表さえ作っておけば」に合わせる */
    var tabX = narrow ? W * 0.06 : W * 0.55;
    var tabY = narrow ? H * 0.53 : H * 0.30;
    var tabW = narrow ? W * 0.88 : W * 0.40;
    var tabH = narrow ? H * 0.30 : H * 0.34;
    if (ta > 0.01) {
      trsBox(tabX, tabY, tabW, tabH, C.ink, a * ta, trsLW(), 106);
      trsLabel('角度の早見表', tabX + tabW / 2, tabY + H * 0.035, trsVal(), C.ink, a * ta, tabW * 0.9, 700);
      var rows = [
        '30° → 高さは斜めの 0.5 倍',
        '45° → 横と縦が同じ',
        '60° → 高さは斜めの約 0.87 倍'
      ];
      var i, ry = tabY + tabH * 0.36;
      for (i = 0; i < rows.length; i++) {
        trsLabel(rows[i], tabX + tabW / 2, ry + i * tabH * 0.24, trsNote(), i === 0 ? C.verm : C.ink, a * ta, tabW * 0.92, i === 0 ? 700 : 600);
      }
    }
    if (!narrow && ta > 0.01) {
      trsCaption(['距離と角度が分かれば、遠い山の高さも計算できる'], a * trsCue(p, 0.84, 0.97) /* S4後半「計算でピタッと求められる」 */);
    }
  }

  function trs1Draw(a) {
    if (a <= 0.01) return;
    var step = S.trs1Step | 0;
    var p = clamp(S.trs1P || 0, 0, 1);
    if (step === 0) trs1HookDraw(a, p);
    else if (step === 1) trs1TreeDraw(a, p);
    else trs1RatioDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 2：ゲームの「斜めだけ速いバグ」を直す                          */
  /* ================================================================== */
  function trs2Enter(step) {
    trsEnter(2);
    trs2Reset();
    S.trs2Step = step;
    S.trs2P = 0;
  }
  function trs2Tick(step, ms, p) {
    /* 実音声の進行 p を優先し、無いときだけ ms 比率へフォールバックする */
    S.trs2Step = step;
    S.trs2P = (p != null && isFinite(p)) ? clamp(p, 0, 1) : clamp(ms / (T2_DUR[step] || 9500), 0, 1);
  }

  /* ゲームキャラ（丸い頭＋体） */
  function trsChar(x, y, s, a, color) {
    if (a <= 0.01) return;
    trsDot(x, y - s * 0.55, Math.max(2.6, s * 0.30), color || C.verm, a);
    trsLine([[x, y - s * 0.25], [x, y + s * 0.45]], color || C.verm, a, trsLW(), 211);
    trsLine([[x, y + s * 0.45], [x - s * 0.4, y + s * 0.85]], color || C.verm, a, trsLW(), 212);
    trsLine([[x, y + s * 0.45], [x + s * 0.4, y + s * 0.85]], color || C.verm, a, trsLW(), 213);
  }

  /* Step 2-1：右1cm・上1cm・斜め √2 ≒ 1.41cm */
  function trs2BugDraw(a, p) {
    var narrow = W < 560;
    trsHeading('斜めだけ速くなるバグ', a, H * 0.055);
    var gx = W * 0.08, gy2 = H * 0.80, gw = W * 0.84, gh = H * (narrow ? 0.52 : 0.56);
    var gTop = gy2 - gh;
    trsGrid(gx, gTop, gw, gh, narrow ? 34 : 44, a);
    trsBox(gx, gTop, gw, gh, C.light, a * 0.8, 1.1, 221);
    var cm = Math.min(gw * 0.30, gh * 0.52);
    var ox = gx + gw * (narrow ? 0.30 : 0.34), oy = gy2 - cm * 0.55;
    /* 棒人間は原点の左下に小さく添え、矢印に重ねない */
    trsChar(ox - cm * 0.20, oy + cm * 0.38, cm * 0.17, a, C.verm);
    /* 右へ 1cm */
    var ra = trsCue(p, 0.24, 0.36); /* S2「右ボタンで右に1cm」に合わせる */
    if (ra > 0.01) {
      trsArrow(ox, oy + cm * 0.55, ox + cm, oy + cm * 0.55, TRS_BLUE, a * ra, 222);
      trsLabel('右 1 cm', ox + cm / 2, oy + cm * 0.55 - H * 0.018, trsVal(), TRS_BLUE, a * ra, cm * 1.4, 700);
    }
    /* 上へ 1cm */
    var ua = trsCue(p, 0.36, 0.47); /* S2後半「上ボタンで上に1cm」に合わせる */
    if (ua > 0.01) {
      trsArrow(ox, oy + cm * 0.55, ox, oy + cm * 0.55 - cm, C.verm, a * ua, 223);
      var ulabX = clamp(ox - cm * 0.55, gx + W * 0.09, gx + gw - W * 0.09);
      trsLabel('上 1 cm', ulabX, oy, trsVal(), C.verm, a * ua, cm * 1.3, 700);
    }
    /* 同時押し→斜め √2 */
    var da = trsCue(p, 0.56, 0.70); /* S4「斜めの距離はルート2」に合わせる */
    if (da > 0.01) {
      var blink = 0.875 + 0.125 * Math.sin(p * 36); /* 最小 0.75 */
      trsArrow(ox, oy + cm * 0.55, ox + cm, oy + cm * 0.55 - cm, C.verm, a * da * blink, 224);
      trsDot(ox + cm, oy + cm * 0.55 - cm, Math.max(3, 4.2 * fx()), C.verm, a * da * blink);
      /* ラベルは斜め矢印の終点の真上へ離して置く */
      var dx = ox + cm, dy = oy + cm * 0.55 - cm - H * 0.035;
      trsLabel('√2 ≒ 1.41 cm', dx, dy, trsVal(), C.verm, a * da * blink, W * 0.42, 700);
    }
    var ta = trsCue(p, 0.78, 0.90); /* S5「斜めだけ1.4倍速い」の結論に合わせる */
    if (ta > 0.01) {
      var tw = narrow ? W * 0.78 : W * 0.52;
      trsLabel('斜めだけ約 1.4 倍速い！', W / 2, H * 0.88, narrow ? trsVal() : trsTitle(), C.verm, a * ta, tw, 700);
    }
    void gy2;
  }

  /* 半径1cmの円と成分分解（角度 θ・数学角） */
  function trs2SplitGeo(cx, cy, R, thDeg) {
    var t = thDeg * TRS_DEG;
    return {
      px: cx + R * Math.cos(t), py: cy - R * Math.sin(t),
      cos: Math.cos(t), sin: Math.sin(t)
    };
  }

  /* Step 2-2：45°で横0.71・縦0.71（コサイン／サイン） */
  function trs2SplitDraw(a, p) {
    var narrow = W < 560;
    trsHeading('角度で横と縦を分ける', a, H * 0.055);
    var R = narrow ? Math.min(W * 0.20, H * 0.16) : Math.min(W * 0.21, H * 0.30);
    var cx = narrow ? W * 0.22 : W * 0.30;
    var cy = H * (narrow ? 0.42 : 0.52);
    /* S3「45度で0.71」の間は45度で止め、S4「真横」で0度へ戻し、S5の命名に合わせて再び回す */
    var th;
    if (p < 0.505) { th = 45 * easeInOutCubic(clamp((p - 0.20) / 0.22, 0, 1)); }
    else if (p < 0.584) { th = 45 * (1 - clamp((p - 0.505) / 0.055, 0, 1)); }
    else { th = 90 * easeInOutCubic(clamp((p - 0.584) / 0.37, 0, 1)); }
    var g = trs2SplitGeo(cx, cy, R, th);
    var i, pts = [];
    for (i = 0; i <= 40; i++) {
      var t = TRS_TAU * i / 40;
      pts.push([cx + R * Math.cos(t), cy + R * Math.sin(t)]);
    }
    trsLine(pts, C.light, a * 0.9, 1.3, 231);
    trsChar(cx, cy - R * 0.06, R * 0.30, a * 0.9, C.ink);
    /* 横成分（青）・縦成分（赤）・斜め */
    trsLine([[cx, cy], [g.px, cy]], TRS_BLUE, a, Math.max(2, trsLW() * 1.3), 232);
    trsLine([[g.px, cy], [g.px, g.py]], C.verm, a, Math.max(2, trsLW() * 1.3), 233);
    trsArrow(cx, cy, g.px, g.py, C.ink, a, 234);
    trsDot(g.px, g.py, Math.max(3, 4 * fx()), C.ink, a);
    /* 数値は右側の固定パネル（線・キャラと重ならない）。45°付近で 0.71 */
    var panX = narrow ? W * 0.46 : W * 0.56;
    var panW = narrow ? W * 0.50 : W * 0.40;
    var panY = cy - H * (narrow ? 0.11 : 0.16);
    var panH = H * (narrow ? 0.22 : 0.32);
    trsBox(panX, panY, panW, panH, C.ink, a * 0.9, 1.3, 235);
    var panRows = [
      { s: (p >= 0.584 ? '横（コサイン） ' : '横 ') + trsFmt(Math.abs(g.cos), 2) + ' cm', col: TRS_BLUE }, /* 命名（S5）までは名前を出さない */
      { s: (p >= 0.584 ? '縦（サイン） ' : '縦 ') + trsFmt(Math.abs(g.sin), 2) + ' cm', col: C.verm },
      { s: '斜め 1.00 cm', col: C.ink }
    ];
    for (i = 0; i < 3; i++) {
      trsLabel(panRows[i].s, panX + panW / 2, panY + panH * (0.30 + i * 0.28), trsVal(), panRows[i].col, a, panW * 0.94, 700);
    }
    var ta = trsCue(p, 0.82, 0.95); /* S5後半「コサインとサインという名前」の総括 */
    if (ta > 0.01) {
      trsCaption(['斜め四十五度なら 横 0.71 cm・縦 0.71 cm ―― コサインとサイン'], a * ta);
    }
  }

  /* Step 2-3（体験①）：向き 0〜360°、横・縦・合計1.00のバー */
  function trs2PlayDraw(a, p) {
    var narrow = W < 560;
    var th = (((S.trsAng | 0) % 360) + 360) % 360;
    var t = th * TRS_DEG;
    var cv = Math.cos(t), sv = Math.sin(t);
    trsTopStrip(['お題：向きを 45° にして 横＝縦（0.71ずつ）にしよう'], a, H * 0.06);
    var R = narrow ? Math.min(W * 0.155, H * 0.13) : Math.min(W * 0.16, H * 0.24);
    var cx = narrow ? W * 0.19 : W * 0.22;
    var cy = narrow ? H * 0.38 : H * 0.48;
    var i, pts = [];
    for (i = 0; i <= 40; i++) {
      var tt = TRS_TAU * i / 40;
      pts.push([cx + R * Math.cos(tt), cy + R * Math.sin(tt)]);
    }
    trsLine(pts, C.light, a * 0.9, 1.3, 241);
    var px = cx + R * cv, py = cy - R * sv;
    trsLine([[cx, cy], [px, cy]], TRS_BLUE, a, Math.max(2, trsLW() * 1.3), 242);
    trsLine([[px, cy], [px, py]], C.verm, a, Math.max(2, trsLW() * 1.3), 243);
    trsArrow(cx, cy, px, py, C.ink, a, 244);
    trsChar(cx, cy - R * 0.05, R * 0.26, a, C.ink);
    trsLabel('半径 1.00 cm', cx, cy + R + H * 0.032, trsAs(), C.ink, a, narrow ? W * 0.36 : W * 0.3, 700);
    trsLabel('向き ' + th + '°', cx, cy - R - H * 0.022, trsVal(), C.ink, a, W * 0.4, 700);
    /* 右（狭幅は下）の3本バー */
    var bx = narrow ? W * 0.40 : W * 0.44;
    var bw = narrow ? W * 0.54 : W * 0.50;
    var by = narrow ? H * 0.24 : H * 0.33;
    var bh = narrow ? H * 0.024 : H * 0.034;
    var rowGap = narrow ? H * 0.11 : H * 0.098;
    var rows = [
      { lab: '横の進み方（コサイン）', val: cv, txt: trsFmt(cv, 2), col: TRS_BLUE, frac: Math.abs(cv) },
      { lab: '縦の進み方（サイン）', val: sv, txt: trsFmt(sv, 2), col: C.verm, frac: Math.abs(sv) },
      { lab: '合わせた速さ（常にロック）', val: 1, txt: '1.00', col: TRS_GREEN, frac: 1 }
    ];
    for (i = 0; i < rows.length; i++) {
      var yy = by + i * rowGap;
      /* 狭幅ではラベルを 4px 上げ、バー上辺と文字を分離する */
      trsLabel(rows[i].lab + ' ＝ ' + rows[i].txt, bx + bw / 2, yy - (narrow ? 4 : 0), trsVal(), rows[i].col, a, bw * 1.02, 700);
      trsBarH(bx, yy + H * 0.012, bw, bh, rows[i].frac, rows[i].col, a);
    }
    void p;
  }

  function trs2Draw(a) {
    if (a <= 0.01) return;
    var step = S.trs2Step | 0;
    var p = clamp(S.trs2P || 0, 0, 1);
    if (step === 0) trs2BugDraw(a, p);
    else if (step === 1) trs2SplitDraw(a, p);
    else trs2PlayDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 3：三角形が「波」に化ける瞬間（本単元の核心）                    */
  /* ================================================================== */
  function trs3Enter(step) {
    trsEnter(3);
    trs3Reset();
    S.trs3Step = step;
    S.trs3P = 0;
  }
  function trs3Tick(step, ms, p) {
    /* 実音声の進行 p を優先し、無いときだけ ms 比率へフォールバックする */
    S.trs3Step = step;
    S.trs3P = (p != null && isFinite(p)) ? clamp(p, 0, 1) : clamp(ms / (T3_DUR[step] || 9500), 0, 1);
  }

  /* Step 3-1：回る観覧車＋朱色ゴンドラの高さバー */
  function trs3WheelDraw(a, p) {
    var narrow = W < 560;
    trsHeading('観覧車の「高さ」だけ見てみよう', a, H * 0.055);
    var R = narrow ? Math.min(W * 0.30, H * 0.21) : Math.min(W * 0.20, H * 0.30);
    var cx = narrow ? W * 0.36 : W * 0.30;
    var cy = H * (narrow ? 0.44 : 0.50);
    /* S3で観覧車が登場しS4で回り始める発話に合わせ、終盤S5まで一定速で回し続ける */
    var th = 360 * clamp((p - 0.40) / 0.57, 0, 1) + 35;
    var pt = trsWheel(cx, cy, R, th, a, 311);
    trsDot(pt[0], pt[1], Math.max(4, 6 * fx()), C.verm, a);
    /* 中心の水平線（高さ0） */
    trsLine([[cx - R * 1.25, cy], [cx + R * 1.25, cy]], C.light, a * 0.9, 1.2, 312, [6, 4]);
    /* 高さバー（ゴンドラから中心線まで） */
    var bx = narrow ? W * 0.78 : cx + R * 1.45;
    var bTop = cy - R, bBot = cy + R, bH = bTop - bBot;
    trsLine([[bx, bTop], [bx, bBot]], C.light, a * 0.9, 1.2, 313);
    trsLine([[bx, cy], [bx, pt[1]]], C.verm, a, Math.max(3, trsLW() * 2.2), 314);
    /* ゴンドラから赤バー先端へ、同じ Y で真横に水平に引く */
    trsLine([[pt[0], pt[1]], [bx, pt[1]]], C.verm, a * 0.55, 1.2, 315, [4, 4]);
    var hv = Math.sin(th * TRS_DEG);
    trsLabel('今の高さ', bx, bTop - H * 0.028, trsVal(), C.verm, a * trsCue(p, 0.80, 0.92), W * 0.3, 700); /* S5「高さだけに注目」に合わせる */
    trsLabel(trsFmt(hv, 2), bx, bBot + H * 0.042, trsAs(), C.verm, a * trsCue(p, 0.80, 0.92), W * 0.2, 700);
    trsLabel('高さ 0 の線', cx + R * 1.25, cy - H * 0.018, trsAs(), C.light, a, W * 0.28, 600);
    if (bx + W * 0.12 > W * 0.97) {
      trsLabel('高さ 0 の線', cx, cy + H * 0.03, trsAs(), C.light, a, W * 0.4, 600);
    }
  }

  /* Step 3-2：観覧車の中に直角三角形（Scene2と同じ配色） */
  function trs3HiddenDraw(a, p) {
    var narrow = W < 560;
    trsHeading('ゴンドラの中の直角三角形', a, H * 0.055);
    var R = narrow ? Math.min(W * 0.22, H * 0.17) : Math.min(W * 0.21, H * 0.31);
    var cx = narrow ? W * 0.24 : W * 0.28;
    var cy = H * (narrow ? 0.42 : 0.50);
    var th = 360 * clamp(p, 0, 1) + 50;
    var pt = trsWheel(cx, cy, R, th, a, 321);
    /* 水平成分（青）・高さ（赤）・斜め（半径） */
    trsLine([[cx, cy], [pt[0], cy]], TRS_BLUE, a * trsCue(p, 0.14, 0.32), Math.max(2, trsLW() * 1.4), 322); /* S1後半「水平線へまっすぐ下ろす」 */
    trsLine([[pt[0], cy], pt], C.verm, a * trsCue(p, 0.14, 0.32), Math.max(2, trsLW() * 1.4), 323);
    trsLine([[cx, cy], pt], C.ink, a * trsCue(p, 0.02, 0.15), trsLW(), 324); /* S1前半「中心からゴンドラまで線を引く」 */
    trsDot(pt[0], pt[1], Math.max(4, 6 * fx()), C.verm, a);
    var thN = ((th % 360) + 360) % 360;
    if (thN <= 180) {
      trsArc(cx, cy, Math.min(W * 0.06, H * 0.06), 0, -thN * TRS_DEG, C.ink, a * 0.8);
    }
    /* ラベル */
    var labX = narrow ? W * 0.72 : W * 0.62;
    var ly = H * (narrow ? 0.30 : 0.30);
    trsLabel('斜め ＝ 半径 1', labX, ly, trsVal(), C.ink, a * trsCue(p, 0.32, 0.44), W * 0.44, 700); /* S2「直角三角形が隠れている」 */
    trsLabel('横（コサイン）', labX, ly + H * 0.055, trsVal(), TRS_BLUE, a * trsCue(p, 0.36, 0.48), W * 0.44, 700);
    trsLabel('高さ（サイン）', labX, ly + H * 0.11, trsVal(), C.verm, a * trsCue(p, 0.40, 0.52), W * 0.44, 700);
    var ca = trsCue(p, 0.76, 0.92); /* S3後半「高さがピタッと計算できる」 */
    if (ca > 0.01) {
      trsCaption(['回る角度が分かれば、高さがピタッと計算できる'], a * ca);
    }
  }

  /* Step 3-3：ロール紙へ赤サイン波を描き出す */
  function trs3WaveDraw(a, p) {
    var narrow = W < 560;
    trsHeading('高さを紙に描くと「波」になる', a, H * 0.055);
    var R = narrow ? Math.min(W * 0.20, H * 0.17) : Math.min(W * 0.13, H * 0.24);
    var cx = narrow ? W * 0.20 : W * 0.17;
    var cy = H * (narrow ? 0.40 : 0.48);
    var frac = trsCue(p, 0.08, 0.62); /* S2の一巡の説明が終わる頃に波を描き切る */
    var th = 360 * frac;
    var pt = trsWheel(cx, cy, R, th, a, 331);
    trsDot(pt[0], pt[1], Math.max(3.6, 5.4 * fx()), C.verm, a);
    /* ロール紙 */
    var px0 = narrow ? W * 0.42 : W * 0.36;
    var px1 = W * 0.96;
    var ph = R * 2 + H * 0.06;
    var py0 = cy - ph / 2, py1 = cy + ph / 2;
    trsGrid(px0, py0, px1 - px0, ph, narrow ? 26 : 36, a);
    trsBox(px0, py0, px1 - px0, ph, C.ink, a, trsLW(), 332);
    trsLine([[px0, cy], [px1, cy]], C.light, a * 0.8, 1, 333, [5, 4]);
    /* ガイド線（ゴンドラ→ペン先）とペン位置 */
    var penX = lerp(px0, px1, frac);
    var penY = cy - R * Math.sin(th * TRS_DEG);
    trsLine([[pt[0], pt[1]], [penX, penY]], C.verm, a * 0.75, 1.3, 334, [5, 4]);
    /* 赤サイン波（リアルタイム描画） */
    if (frac > 0.01) {
      var pts = trsWavePts(px0, px1, cy, R, function (u) {
        return Math.sin(TRS_TAU * u);
      }, frac);
      trsLine(pts, C.verm, a, Math.max(2, trsLW() * 1.4), 335);
    }
    trsDot(penX, penY, Math.max(3.4, 5 * fx()), C.verm, a);
    trsLabel('紙（時間の流れ）', (px0 + px1) / 2, py1 + H * 0.035, trsAs(), C.ink, a, (px1 - px0) * 0.95, 700);
    var la = trsCue(p, 0.76, 0.88); /* S5「三角形と波は同じ数学」の結論 */
    if (la > 0.01) {
      trsLabel('角度が回る（三角形） → 高さの記録（波）', W / 2, H * (narrow ? 0.82 : 0.86), trsVal(), C.verm, a * la, W * 0.92, 700);
    }
  }

  function trs3Draw(a) {
    if (a <= 0.01) return;
    var step = S.trs3Step | 0;
    var p = clamp(S.trs3P || 0, 0, 1);
    if (step === 0) trs3WheelDraw(a, p);
    else if (step === 1) trs3HiddenDraw(a, p);
    else trs3WaveDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 4：波がわかると、音を「消す」こともできる                        */
  /* ================================================================== */
  function trs4Enter(step) {
    trsEnter(4);
    trs4Reset();
    S.trs4Step = step;
    S.trs4P = 0;
  }
  function trs4Tick(step, ms, p) {
    /* 実音声の進行 p を優先し、無いときだけ ms 比率へフォールバックする */
    S.trs4Step = step;
    S.trs4P = (p != null && isFinite(p)) ? clamp(p, 0, 1) : clamp(ms / (T4_DUR[step] || 9500), 0, 1);
  }

  /* スピーカー（箱＋コーン） */
  function trsSpeaker(x, y, s, a) {
    if (a <= 0.01) return;
    trsBox(x - s * 0.7, y - s * 0.55, s * 0.55, s * 1.1, C.ink, a, trsLW(), 411);
    trsLine([[x - s * 0.15, y - s * 0.55], [x + s * 0.75, y - s * 0.95]], C.ink, a, trsLW(), 412);
    trsLine([[x - s * 0.15, y + s * 0.55], [x + s * 0.75, y + s * 0.95]], C.ink, a, trsLW(), 413);
    trsLine([[x + s * 0.75, y - s * 0.95], [x + s * 0.75, y + s * 0.95]], C.ink, a, trsLW(), 414);
  }

  /* Step 4-1：空気の波（高い・低い／大きい・小さい） */
  function trs4SoundDraw(a, p) {
    var narrow = W < 560;
    trsHeading('音の正体は空気の波', a, H * 0.055);
    var ph = p * 720;
    var rows = [
      { lab: '低い音', freq: 1, amp: 0.55, col: TRS_BLUE },
      { lab: '高い音', freq: 3, amp: 0.55, col: C.verm },
      { lab: '小さい音', freq: 1.6, amp: 0.25, col: TRS_BLUE },
      { lab: '大きい音', freq: 1.6, amp: 1.0, col: C.verm }
    ];
    var i;
    if (narrow) {
      /* 狭幅ではスピーカーを省き、左列のラベルをすっきり読めるようにする */
      var x0 = W * 0.24, x1 = W * 0.96;
      var y0 = H * 0.24, gap = H * 0.155;
      for (i = 0; i < rows.length; i++) {
        var mid = y0 + i * gap;
        /* S3の波の提示（低い・小さい）からS4の対比（高い・大きい）の順に出す */
        var rowSt = [0.44, 0.71, 0.52, 0.82][i];
        var on = trsCue(p, rowSt, rowSt + 0.12);
        if (on <= 0.01) continue;
        var rpts = trsWavePts(x0, x1, mid, H * 0.042 * rows[i].amp / 0.55, function (u) {
          return trsSin(u, 1, rows[i].freq, ph * rows[i].freq);
        }, 1);
        trsLine(rpts, rows[i].col, a * on, trsLW(), 421 + i);
        trsLabel(rows[i].lab, W * 0.115, mid - H * 0.035, trsAs(), rows[i].col, a * on, W * 0.21, 700);
      }
    } else {
      trsSpeaker(W * 0.09, H * 0.50, H * 0.09, a * trsCue(p, 0.31, 0.44)); /* S2「身近なのが音です」 */
      var colX = [W * 0.20, W * 0.56], colW = W * 0.36;
      var rowY = [H * 0.34, H * 0.62];
      /* 左列：低い→高い（細かさ）、右列：小さい→大きい（山の高さ） */
      var defs = [
        { c: 0, r: 0, row: rows[0] }, { c: 0, r: 1, row: rows[1] },
        { c: 1, r: 0, row: rows[2] }, { c: 1, r: 1, row: rows[3] }
      ];
      for (i = 0; i < defs.length; i++) {
        var d = defs[i];
        /* S3の波の提示（低い・小さい）からS4の対比（高い・大きい）の順に出す */
        var rowSt = [0.44, 0.71, 0.52, 0.82][i];
        var on = trsCue(p, rowSt, rowSt + 0.12);
        if (on <= 0.01) continue;
        var mx0 = colX[d.c], mx1 = mx0 + colW, mymid = rowY[d.r];
        var ppts = trsWavePts(mx0, mx1, mymid, H * 0.055 * d.row.amp / 0.55, function (u) {
          return trsSin(u, 1, d.row.freq, ph * d.row.freq);
        }, 1);
        trsLine(ppts, d.row.col, a * on, trsLW(), 431 + i);
        trsLabel(d.row.lab, (mx0 + mx1) / 2, mymid - H * 0.055 * (d.row.amp / 0.55) - H * 0.02, trsVal(), d.row.col, a * on, colW * 0.9, 700);
      }
      trsLabel('細かさがちがう', colX[0] + colW / 2, H * 0.78, trsNote(), C.ink, a * trsCue(p, 0.78, 0.88) /* S4「高い音ほど細かく」 */, colW * 0.95, 600);
      trsLabel('山の高さがちがう', colX[1] + colW / 2, H * 0.78, trsNote(), C.ink, a * trsCue(p, 0.88, 0.97) /* S4後半「大きな音ほど山が高く」 */, colW * 0.95, 600);
    }
  }

  /* Step 4-2：真逆の波で真っ平ら（ミニ連動観覧車） */
  function trs4CancelDraw(a, p) {
    var narrow = W < 560;
    trsHeading('真逆の波を重ねると消える', a, H * 0.055);
    var th = 360 * clamp(p, 0, 1) + 20;
    var R = narrow ? Math.min(W * 0.17, H * 0.13) : Math.min(W * 0.10, H * 0.17);
    var cx = narrow ? W * 0.16 : W * 0.13;
    var cy = H * (narrow ? 0.30 : 0.42);
    var ptR = trsWheel(cx, cy, R, th, a, 441);
    var ptB = trsWheelPt(cx, cy, R, th + 180);
    trsLine([[cx, cy], ptB], TRS_BLUE, a, trsLW(), 442);
    trsDot(ptR[0], ptR[1], Math.max(4, 5.6 * fx()), C.verm, a);
    trsDot(ptB[0], ptB[1], Math.max(4, 5.6 * fx()), TRS_BLUE, a);
    trsLabel('赤と青は真反対', cx, cy + R + H * 0.045, trsAs(), C.ink, a * trsCue(p, 0.38, 0.50), W * 0.34, 700); /* S4「180度ずれた位置」 */
    /* 右：赤波・青波・緑の直線 */
    var x0 = narrow ? W * 0.36 : W * 0.30;
    var x1 = W * 0.96;
    var amp = H * (narrow ? 0.045 : 0.06);
    var yR = H * (narrow ? 0.27 : 0.32);
    var yB = yR + (narrow ? H * 0.13 : H * 0.16);
    var yG = yB + (narrow ? H * 0.13 : H * 0.16);
    var f1 = function (u) { return Math.sin(TRS_TAU * 2 * u + th * TRS_DEG); };
    var f2 = function (u) { return -Math.sin(TRS_TAU * 2 * u + th * TRS_DEG); };
    trsLine(trsWavePts(x0, x1, yR, amp, f1, 1), C.verm, a * trsCue(p, 0.06, 0.18), trsLW(), 443); /* S2「二つの音が同時に鳴ると」 */
    trsLabel('騒音の波', x0 + W * 0.06, yR - amp - H * 0.018, trsAs(), C.verm, a * trsCue(p, 0.06, 0.18), W * 0.3, 700);
    trsLine(trsWavePts(x0, x1, yB, amp, f2, 1), TRS_BLUE, a * trsCue(p, 0.20, 0.32), trsLW(), 444); /* S3「真逆にひっくり返した波」 */
    trsLabel('真逆の波', x0 + W * 0.06, yB - amp - H * 0.018, trsAs(), TRS_BLUE, a * trsCue(p, 0.20, 0.32), W * 0.3, 700);
    var ga = trsCue(p, 0.521, 0.63); /* S5「どこもかしこもゼロ」の山場 */
    trsLine([[x0, yG], [x1, yG]], TRS_GREEN, a * ga, Math.max(2, trsLW() * 1.5), 445);
    trsLabel('+1 ＋ (−1) ＝ 0', (x0 + x1) / 2, yG - H * 0.025, trsVal(), TRS_GREEN, a * ga, W * 0.5, 700);
    /* イヤホン＋締め */
    var ea = trsCue(p, 0.74, 0.86); /* S7「ノイズキャンセリングイヤホンは」 */
    if (ea > 0.01) {
      var ey = narrow ? H * 0.80 : H * 0.82;
      trsEarphone(W * 0.16, ey - H * 0.02, narrow ? W * 0.045 : H * 0.045, a * ea);
      trsLabel('騒音 ＋ 真逆の波 ＝ 静か！', W * 0.58, ey, narrow ? trsVal() : trsTitle(), C.ink, a * ea, W * 0.72, 700);
    }
  }

  /* Step 4-3（体験②）：ズレ 0〜180°、騒音量 200%→0% */
  function trs4PlayDraw(a, p) {
    var narrow = W < 560;
    var ph = clamp(S.trsPhase | 0, 0, 180);
    var noisePct = Math.round(200 * Math.abs(Math.cos(ph * TRS_DEG * 0.5)));
    trsTopStrip(['お題：ズレを 180° にして真っ平ら（騒音量 0%）にしよう'], a, H * 0.06);
    /* 左：ミニ連動観覧車 */
    var R = narrow ? Math.min(W * 0.20, H * 0.14) : Math.min(W * 0.13, H * 0.19);
    var cx = narrow ? W * 0.20 : W * 0.16;
    var cy = narrow ? H * 0.33 : H * 0.42;
    var base = 40;
    var ptR = trsWheel(cx, cy, R, base, a, 451);
    var ptB = trsWheelPt(cx, cy, R, base + ph);
    trsLine([[cx, cy], ptB], TRS_BLUE, a, trsLW(), 452);
    trsDot(ptR[0], ptR[1], Math.max(4, 5.6 * fx()), C.verm, a);
    trsDot(ptB[0], ptB[1], Math.max(4, 5.6 * fx()), TRS_BLUE, a);
    if (ph > 2) {
      trsArc(cx, cy, R * 0.45, -base * TRS_DEG, -(base + ph) * TRS_DEG, C.ink, a * 0.85);
      trsLabel('ズレ ' + ph + '°', cx, cy + R + H * 0.04, trsVal(), C.ink, a, W * 0.36, 700);
    }
    /* 右：重ね合わせ波（上）と合体波＋メーター（下） */
    var x0 = narrow ? W * 0.42 : W * 0.34;
    var x1 = W * 0.96;
    var amp = H * (narrow ? 0.038 : 0.055);
    var yTop = narrow ? H * 0.30 : H * 0.34;
    var fR = function (u) { return Math.sin(TRS_TAU * 2 * u); };
    var fB = function (u) { return Math.sin(TRS_TAU * 2 * u + ph * TRS_DEG); };
    trsLine(trsWavePts(x0, x1, yTop, amp, fR, 1), C.verm, a, trsLW(), 453);
    trsLine(trsWavePts(x0, x1, yTop, amp, fB, 1), TRS_BLUE, a * 0.9, trsLW(), 454);
    trsLabel('赤と青を重ねると…', (x0 + x1) / 2, yTop - amp - H * 0.022, trsAs(), C.ink, a, W * 0.55, 700);
    var ySum = narrow ? H * 0.50 : H * 0.56;
    var fS = function (u) { return Math.sin(TRS_TAU * 2 * u) + Math.sin(TRS_TAU * 2 * u + ph * TRS_DEG); };
    var sumAmp = 2 * Math.abs(Math.cos(ph * TRS_DEG * 0.5));
    trsLine(trsWavePts(x0, x1, ySum, amp, fS, 1), TRS_GREEN, a, Math.max(2, trsLW() * 1.4), 455);
    trsLine([[x0, ySum], [x1, ySum]], C.light, a * 0.7, 1, 456, [5, 4]);
    trsLabel('合体した波', (x0 + x1) / 2, ySum - amp * Math.max(0.4, sumAmp) - H * 0.02, trsAs(), TRS_GREEN, a, W * 0.4, 700);
    /* 騒音量メーター 200% → 0% */
    var mx = narrow ? W * 0.08 : W * 0.34;
    var mw = narrow ? W * 0.84 : W * 0.62;
    var my = narrow ? H * 0.66 : H * 0.72;
    trsLabel('耳に届く騒音量 ' + noisePct + '%', mx + mw / 2, my, trsVal(), C.verm, a, mw * 1.05, 700);
    trsBarH(mx, my + H * 0.014, mw, H * 0.028, noisePct / 200, C.verm, a);
    void p;
  }

  function trs4Draw(a) {
    if (a <= 0.01) return;
    var step = S.trs4Step | 0;
    var p = clamp(S.trs4P || 0, 0, 1);
    if (step === 0) trs4SoundDraw(a, p);
    else if (step === 1) trs4CancelDraw(a, p);
    else trs4PlayDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 5：複雑な音を「単純な波」に分解する                            */
  /* ================================================================== */
  function trs5Enter(step) {
    trsEnter(5);
    trs5Reset();
    S.trs5Step = step;
    S.trs5P = 0;
  }
  function trs5Tick(step, ms, p) {
    /* 実音声の進行 p を優先し、無いときだけ ms 比率へフォールバックする */
    S.trs5Step = step;
    S.trs5P = (p != null && isFinite(p)) ? clamp(p, 0, 1) : clamp(ms / (T5_DUR[step] || 9500), 0, 1);
  }

  /* 豊かな波（基本＋2倍＋3倍） */
  function trsRich(u, phDeg) {
    var t = phDeg * TRS_DEG;
    return (Math.sin(TRS_TAU * u + t) +
      0.55 * Math.sin(TRS_TAU * 2 * u + t) +
      0.34 * Math.sin(TRS_TAU * 3 * u + t)) / 1.89;
  }

  /* Step 5-1：3本の単純な波 → 合成された豊かな楽器波形 */
  function trs5SynthDraw(a, p) {
    var narrow = W < 560;
    trsHeading('複雑な音も波の足し算', a, H * 0.055);
    var ph = p * 360;
    var i;
    if (narrow) {
      var lx0 = W * 0.08, lx1 = W * 0.92;
      var labs = ['低い波（基本）', '2倍細かい波', '3倍細かい波'];
      var cols = [TRS_BLUE, C.ink, C.verm];
      var freqs = [1, 2, 3];
      var yTopN = H * 0.22;
      for (i = 0; i < 3; i++) {
        var midN = yTopN + i * H * 0.115;
        var onN = trsCue(p, 0.59 + i * 0.10, 0.71 + i * 0.10); /* S3の波の列挙（低い→細かい→さらに細かい）に合わせる */
        if (onN <= 0.01) continue;
        trsLabel(labs[i], W * 0.20, midN - H * 0.028, trsAs(), cols[i], a * onN, W * 0.42, 700);
        var ptsN = trsWavePts(lx0 + W * 0.30, lx1, midN, H * 0.032, function (u) {
          return trsSin(u, 1, freqs[i], ph * freqs[i]);
        }, 1);
        trsLine(ptsN, cols[i], a * onN, trsLW(), 511 + i);
      }
      var ra = trsCue(p, 0.84, 0.94); /* S3後半「重ねていくと組み上がります」 */
      if (ra > 0.01) {
        var ySumN = H * 0.68;
        trsLabel('＋ 合体！', W / 2, H * 0.585, trsVal(), C.ink, a * ra, W * 0.4, 700);
        var sumN = trsWavePts(lx0, lx1, ySumN, H * 0.05, function (u) { return trsRich(u, ph); }, 1);
        trsLine(sumN, C.verm, a * ra, Math.max(2, trsLW() * 1.4), 514);
        trsLabel('豊かな楽器の波', W / 2, ySumN + H * 0.075, trsVal(), C.verm, a * ra, W * 0.6, 700);
      }
      return;
    }
    var leftX0 = W * 0.06, leftX1 = W * 0.40;
    var labs2 = ['低い波（基本）', '2倍細かい波', '3倍細かい波'];
    var cols2 = [TRS_BLUE, C.ink, C.verm];
    var freqs2 = [1, 2, 3];
    var yTop = H * 0.32;
    for (i = 0; i < 3; i++) {
      var mid = yTop + i * H * 0.16;
      var on = trsCue(p, 0.59 + i * 0.10, 0.71 + i * 0.10); /* S3の波の列挙（低い→細かい→さらに細かい）に合わせる */
      if (on <= 0.01) continue;
      trsLabel(labs2[i], (leftX0 + leftX1) / 2, mid - H * 0.055, trsAs(), cols2[i], a * on, (leftX1 - leftX0) * 0.98, 700);
      var pts = trsWavePts(leftX0, leftX1, mid, H * 0.045, function (u) {
        return trsSin(u, 1, freqs2[i], ph * freqs2[i]);
      }, 1);
      trsLine(pts, cols2[i], a * on, trsLW(), 521 + i);
    }
    var pa = trsCue(p, 0.84, 0.92); /* S3後半「重ねていくと組み上がります」 */
    if (pa > 0.01) {
      trsLabel('＋', W * 0.465, H * 0.50, trsTitle(), C.ink, a * pa, W * 0.12, 700);
      var rx0 = W * 0.53, rx1 = W * 0.96;
      var rmid = H * 0.50;
      var sum = trsWavePts(rx0, rx1, rmid, H * 0.11, function (u) { return trsRich(u, ph); }, trsCue(p, 0.86, 0.98));
      trsLine(sum, C.verm, a * pa, Math.max(2, trsLW() * 1.5), 524);
      trsLabel('合体した豊かな波', (rx0 + rx1) / 2, rmid - H * 0.14, trsVal(), C.verm, a * pa, (rx1 - rx0) * 0.95, 700);
    }
  }

  /* Step 5-2：フーリエ分解 → 周波数スペクトル → MP3圧縮 */
  function trs5Mp3Draw(a, p) {
    var narrow = W < 560;
    trsHeading('分解して聞こえない波を省く', a, H * 0.055);
    var ph = p * 360;
    var cut = trsCue(p, 0.66, 0.84); /* S3「聞こえない細かすぎる波だけ省く」 */
    var heights = [1.0, 0.82, 0.64, 0.46, 0.32, 0.20, 0.10, 0.055];
    var i;
    if (narrow) {
      /* 上：複雑な波 */
      var yC = H * 0.26;
      trsLabel('複雑な音の波', W / 2, yC - H * 0.075, trsVal(), C.ink, a, W * 0.6, 700);
      trsLine(trsWavePts(W * 0.08, W * 0.92, yC, H * 0.04, function (u) { return trsRich(u, ph); }, 1), C.ink, a, trsLW(), 531);
      trsLabel('フーリエ分解', W / 2, H * 0.335, trsAs(), C.ink, a * trsCue(p, 0.28, 0.40) /* S1後半「分解できます」 */, W * 0.5, 700);
      /* 中：スペクトル */
      var sx0 = W * 0.10, sx1 = W * 0.90, sBase = H * 0.525, sH = H * 0.085;
      var bwN = (sx1 - sx0) / heights.length;
      for (i = 0; i < heights.length; i++) {
        var highN = i >= 6;
        var alN = a * (highN ? (1 - cut * 0.75) : 1);
        var bhN = sH * heights[i];
        trsFillRect(sx0 + i * bwN + 1.5, sBase - bhN, bwN - 3, bhN, highN ? C.light : C.ink, alN * 0.9);
      }
      trsLine([[sx0, sBase], [sx1, sBase]], C.ink, a, 1.2, 532);
      if (cut > 0.01) {
        trsBox(sx0 + 6 * bwN - 2, sBase - sH - H * 0.012, bwN * 2 + 4, sH + H * 0.03, C.verm, a * cut, 1.4, 533, [4, 3]);
        trsLabel('耳に聞こえない → カット！', W / 2, sBase + H * 0.05, trsAs(), C.verm, a * cut, W * 0.8, 700);
      }
      trsLabel('低い音 〜 高い音', (sx0 + sx1) / 2, sBase - sH - H * 0.035, trsAs(), C.ink, a, (sx1 - sx0) * 0.9, 600);
      /* 下：復元波＋データ量 */
      var yR2 = H * 0.68;
      trsLabel('復元された波（ほぼ同じ！）', W / 2, yR2 - H * 0.055, trsAs(), TRS_GREEN, a * trsCue(p, 0.84, 0.95) /* S3後半「聴き心地はそのまま」 */, W * 0.8, 700);
      var recN = trsWavePts(W * 0.08, W * 0.92, yR2, H * 0.035, function (u) { return trsRich(u, ph); }, 1);
      trsLine(recN, TRS_GREEN, a * trsCue(p, 0.84, 0.95) /* S3後半「聴き心地はそのまま」 */, trsLW(), 534);
      var pctN = Math.round(100 - 90 * cut);
      trsLabel('データ量 ' + pctN + '%', W / 2, H * 0.765, trsVal(), TRS_GREEN, a * trsCue(p, 0.78, 0.90) /* S3後半「データ量をぐっと軽く」 */, W * 0.6, 700);
      trsBarH(W * 0.15, H * 0.785, W * 0.70, H * 0.022, pctN / 100, TRS_GREEN, a);
      return;
    }
    /* 左：複雑な波 */
    var lx0 = W * 0.05, lx1 = W * 0.30, lmid = H * 0.48;
    trsLabel('複雑な音の波', (lx0 + lx1) / 2, lmid - H * 0.115, trsVal(), C.ink, a, (lx1 - lx0) * 1.1, 700);
    trsLine(trsWavePts(lx0, lx1, lmid, H * 0.085, function (u) { return trsRich(u, ph); }, 1), C.ink, a, trsLW(), 541);
    trsArrow(lx1 + W * 0.015, lmid, lx1 + W * 0.075, lmid, C.ink, a * trsCue(p, 0.30, 0.42), 542); /* S1後半「分解できます」 */
    trsLabel('分解', lx1 + W * 0.045, lmid - H * 0.045, trsAs(), C.ink, a * trsCue(p, 0.30, 0.42), W * 0.14, 700);
    /* 中央：周波数スペクトル */
    var sx0 = W * 0.41, sx1 = W * 0.68, sBase = H * 0.62, sH = H * 0.24;
    var bw = (sx1 - sx0) / heights.length;
    for (i = 0; i < heights.length; i++) {
      var high = i >= 6;
      var bA = a * (high ? (1 - cut * 0.8) : 1);
      var bh = sH * heights[i];
      trsFillRect(sx0 + i * bw + 2, sBase - bh, bw - 4, bh, high ? C.light : C.ink, bA * 0.92);
    }
    trsLine([[sx0, sBase], [sx1, sBase]], C.ink, a, 1.4, 543);
    trsLabel('周波数スペクトル', (sx0 + sx1) / 2, sBase - sH - H * 0.085, trsVal(), C.ink, a * trsCue(p, 0.39, 0.50), (sx1 - sx0) * 1.15, 700); /* S2「棒グラフに並べたものが周波数スペクトル」 */
    trsLabel('低い音', sx0 + bw * 1.2, sBase + H * 0.032, trsAs(), C.light, a, W * 0.18, 600);
    trsLabel('高い音', sx1 - bw * 1.2, sBase + H * 0.032, trsAs(), C.light, a, W * 0.18, 600);
    if (cut > 0.01) {
      trsBox(sx0 + 6 * bw - 3, sBase - sH - H * 0.02, bw * 2 + 6, sH + H * 0.045, C.verm, a * cut, 1.6, 544, [5, 3]);
      trsLabel('耳に聞こえない→カット！', sx0 + 7 * bw, sBase + H * 0.075, trsAs(), C.verm, a * cut, W * 0.34, 700);
    }
    trsArrow(sx1 + W * 0.015, lmid, sx1 + W * 0.065, lmid, TRS_GREEN, a * trsCue(p, 0.80, 0.90), 545); /* カットの後の復元へ */
    /* 右：復元波＋データ量 100%→10% */
    var rx10 = W * 0.75, rx11 = W * 0.97;
    var ra = trsCue(p, 0.84, 0.95); /* S3後半「聴き心地はそのまま」 */
    if (ra > 0.01) {
      trsLabel('復元された波', (rx10 + rx11) / 2, lmid - H * 0.115, trsVal(), TRS_GREEN, a * ra, (rx11 - rx10) * 1.1, 700);
      trsLine(trsWavePts(rx10, rx11, lmid, H * 0.085, function (u) { return trsRich(u, ph); }, 1), TRS_GREEN, a * ra, trsLW(), 546);
      trsLabel('耳にはほぼ同じ！', (rx10 + rx11) / 2, lmid + H * 0.15, trsAs(), TRS_GREEN, a * ra, (rx11 - rx10) * 1.15, 600);
    }
    var pct = Math.round(100 - 90 * cut);
    if (cut > 0.01) {
      trsLabel('データ量 ' + pct + '%', (rx10 + rx11) / 2, H * 0.72, trsVal(), TRS_GREEN, a * cut, (rx11 - rx10) * 1.2, 700);
      trsBarH(rx10, H * 0.745, rx11 - rx10, H * 0.032, pct / 100, TRS_GREEN, a * cut);
    }
  }

  function trs5Draw(a) {
    if (a <= 0.01) return;
    var step = S.trs5Step | 0;
    var p = clamp(S.trs5P || 0, 0, 1);
    if (step === 0) trs5SynthDraw(a, p);
    else trs5Mp3Draw(a, p);
  }

  /* ================================================================== */
  /* Scene 6：くり返す世界ぜんぶの言葉（まとめ）                            */
  /* ================================================================== */
  function trs6Enter(step) {
    trsEnter(6);
    trs6Reset();
    S.trs6Step = step;
    S.trs6P = 0;
  }
  function trs6Tick(step, ms, p) {
    /* 実音声の進行 p を優先し、無いときだけ ms 比率へフォールバックする */
    S.trs6Step = step;
    S.trs6P = (p != null && isFinite(p)) ? clamp(p, 0, 1) : clamp(ms / (T6_DUR[step] || 9500), 0, 1);
  }

  /* ミニ波カード */
  function trs6Card(x, y, w, h, title, freq, ampF, col, a, seed, phDeg) {
    if (a <= 0.01 || w < 20 || h < 12) return;
    trsBox(x, y, w, h, C.ink, a, 1.3, seed);
    var mid = y + h * 0.62;
    var pts = trsWavePts(x + w * 0.08, x + w * 0.92, mid, h * 0.30 * ampF, function (u) {
      return trsSin(u, 1, freq, phDeg);
    }, 1);
    trsLine(pts, col, a, Math.max(1.3, trsLW()), seed + 1);
    trsLabel(title, x + w / 2, y + h * 0.20, trsNote(), C.ink, a, w * 0.94, 700);
  }

  function trs6WrapDraw(a, p) {
    var narrow = W < 560;
    trsHeading('くり返す世界は波の仲間', a, H * 0.055);
    var ph = p * 540;
    var i;
    /* 上段：ミニ波カード ×3 */
    /* カードはS2の例示列挙に合わせて1枚ずつ出す（下記ループ内でCue指定） */
    var cards = [
      { t: '潮の満ち引き', f: 1.2, amp: 1, col: TRS_BLUE },
      { t: '季節の気温', f: 0.8, amp: 1, col: C.verm },
      { t: 'スマホの電波', f: 4.5, amp: 0.55, col: C.ink }
    ];
    if (narrow) {
      var cwN = W * 0.28, gapN = W * 0.045;
      var xStartN = (W - (cwN * 3 + gapN * 2)) / 2;
      for (i = 0; i < 3; i++) {
        trs6Card(xStartN + i * (cwN + gapN), H * 0.18, cwN, H * 0.16, cards[i].t, cards[i].f, cards[i].amp, cards[i].col, a * trsCue(p, 0.08 + i * 0.07, 0.20 + i * 0.07), 611 + i * 3, ph);
      }
    } else {
      var cw = W * 0.27;
      var xStart = (W - (cw * 3 + W * 0.03 * 2)) / 2;
      for (i = 0; i < 3; i++) {
        trs6Card(xStart + i * (cw + W * 0.03), H * 0.20, cw, H * 0.20, cards[i].t, cards[i].f, cards[i].amp, cards[i].col, a * trsCue(p, 0.08 + i * 0.07, 0.20 + i * 0.07), 611 + i * 3, ph);
      }
    }
    /* 下段：1枚見取り図 ①→②→③ */
    var fa = trsCue(p, 0.35, 0.7);
    var boxes = [
      ['① 山の高さ・ゲームの斜め', '（三角形）'],
      ['② 観覧車の回転'],
      ['③ ノイキャン・MP3圧縮', '自然の波']
    ];
    if (narrow) {
      var bwN2 = W * 0.80, bxN = W * 0.10;
      var byN = H * 0.42, bhN2 = H * 0.115, gapYN = H * 0.045;
      for (i = 0; i < 3; i++) {
        var yyN = byN + i * (bhN2 + gapYN);
        var aN = a * trsCue(p, 0.50 + i * 0.16, 0.63 + i * 0.16); /* S4の二つの世界からS5「回転でつなぐ」、S6の総括へ */
        if (aN <= 0.01) continue;
        trsBox(bxN, yyN, bwN2, bhN2, i === 1 ? C.verm : C.ink, aN, trsLW(), 621 + i);
        /* 狭幅は 1 行表記で詰まりを解消 */
        var narrowBoxes = [
          ['① 山の高さ・ゲームの斜め（三角形）'],
          ['② 観覧車の回転'],
          ['③ ノイキャン・MP3圧縮・自然の波']
        ];
        var linesN = narrowBoxes[i];
        for (var jN = 0; jN < linesN.length; jN++) {
          trsLabel(linesN[jN], bxN + bwN2 / 2, yyN + bhN2 * (linesN.length === 1 ? 0.58 : 0.40 + jN * 0.34), trsNote(), i === 1 ? C.verm : C.ink, aN, bwN2 * 0.92, 700);
        }
        if (i < 2) {
          trsArrow(bxN + bwN2 / 2, yyN + bhN2 + 2, bxN + bwN2 / 2, yyN + bhN2 + gapYN - 2, C.ink, aN, 624 + i);
        }
      }
    } else {
      var bw2 = W * 0.27, bh2 = H * 0.20;
      var bx0 = (W - (bw2 * 3 + W * 0.045 * 2)) / 2;
      var by0 = H * 0.56;
      for (i = 0; i < 3; i++) {
        var xx = bx0 + i * (bw2 + W * 0.045);
        var aB = a * trsCue(p, 0.50 + i * 0.16, 0.63 + i * 0.16); /* S4の二つの世界からS5「回転でつなぐ」、S6の総括へ */
        if (aB <= 0.01) continue;
        trsBox(xx, by0, bw2, bh2, i === 1 ? C.verm : C.ink, aB, trsLW(), 631 + i);
        var lines = boxes[i];
        for (var j = 0; j < lines.length; j++) {
          trsLabel(lines[j], xx + bw2 / 2, by0 + bh2 * (lines.length === 1 ? 0.56 : 0.38 + j * 0.32), trsVal(), i === 1 ? C.verm : C.ink, aB, bw2 * 0.92, 700);
        }
        if (i < 2) {
          trsArrow(xx + bw2 + 3, by0 + bh2 / 2, xx + bw2 + W * 0.045 - 3, by0 + bh2 / 2, C.ink, aB, 634 + i);
        }
      }
    }
    void fa;
  }

  function trs6Draw(a) {
    if (a <= 0.01) return;
    trs6WrapDraw(a, clamp(S.trs6P || 0, 0, 1));
  }

  /* ================================================================== */
  /* 体験（trs_ang / trs_phase）の状態とプロンプト                        */
  /* ================================================================== */
  function trsSetAng(v) {
    var d = Math.round(v / 5) * 5;
    d = ((d % 360) + 360) % 360;
    S.trsAng = d;
    if (nValue) nValue.textContent = d + '°';
  }
  function trsSetPhase(v) {
    var d = clamp(Math.round(v / 5) * 5, 0, 180);
    S.trsPhase = d;
    if (nValue) nValue.textContent = d + '°';
  }

  function trsAngleText() {
    var th = ((S.trsAng % 360) + 360) % 360;
    return '向き ' + th + '° ／ 横 ' + trsFmt(Math.cos(th * TRS_DEG), 2) +
      ' ／ 縦 ' + trsFmt(Math.sin(th * TRS_DEG), 2) + ' ／ 合わせて 1.00';
  }
  function trsPhaseText() {
    var ph = clamp(S.trsPhase | 0, 0, 180);
    var pct = Math.round(200 * Math.abs(Math.cos(ph * TRS_DEG * 0.5)));
    return 'ズレ ' + ph + '° ／ 騒音量 ' + pct + '%' +
      (ph >= 176 ? '（真っ平ら！音が消えた）' : '');
  }

  function trsPromptText() {
    var k = promptKind();
    if (k === 'trs_ang') return trsAngleText();
    if (k === 'trs_phase') return trsPhaseText();
    return '';
  }

  function trsSyncReadout() {
    if (!readoutEl) return;
    var want = trsPromptText();
    if (!want) return;
    if (readoutEl.textContent !== want) readoutEl.textContent = want;
  }

  var TRS_PROMPTS = {
    trs_ang: {
      title: '向きを 45° にして、横と縦をぴったり同じにしよう',
      hint: 'スライダー（または ← → キー）で向きを 0°〜360° 回します。横の進み方（コサイン）と縦の進み方（サイン）が入れ替わり、45°でどちらも 0.71 になります。合わせた速さは常に 1.00 です。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: '向き（角度）',
        min: 0, max: 360, step: 5,
        get: function () { return ((S.trsAng % 360) + 360) % 360; },
        set: function (v) { trsSetAng(v); },
        format: function (v) { return String(Math.round(v)); },
        valueText: function () { return trsAngleText(); }
      },
      onShow: function () {
        if (nValue) nValue.textContent = (((S.trsAng % 360) + 360) % 360) + '°';
      },
      readout: function () { trsSyncReadout(); }
    },
    trs_phase: {
      title: 'ズレを 180° にして、騒音を真っ平らにしよう',
      hint: 'スライダー（または ← → キー）で二つ目の波のズレを 0°〜180° 動かします。0° では逆に 2 倍うるさくなり（騒音量 200%）、180° で赤と青が真逆になって波が真っ平らになります（騒音量 0%）。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: '波のズレ',
        min: 0, max: 180, step: 5,
        get: function () { return clamp(S.trsPhase | 0, 0, 180); },
        set: function (v) { trsSetPhase(v); },
        format: function (v) { return String(Math.round(v)); },
        valueText: function () { return trsPhaseText(); }
      },
      onShow: function () {
        if (nValue) nValue.textContent = clamp(S.trsPhase | 0, 0, 180) + '°';
      },
      readout: function () { trsSyncReadout(); }
    }
  };

  /* ================================================================== */
  /* 15ステップ（台本 docs/app14-scripts/04-三角関数.md と一字一句一致）  */
  /* ================================================================== */
  var STEPS_TRIG_STD = [
    /* ---- Scene 1：登らなくても、山の高さがわかる理由 ---- */
    {
      id: 'trs1-hook', unit: 'trig_std', scene: 1, dur: 16000, voiceAt: 0.25,
      speech: '高い山のてっぺんまでの高さを測る「三角形」。そして、イヤホンが周りの騒音を消してくれる「音の波」。見た目も使い道もまるで別物に見えるこの二つが、じつはまったく同じ一つの数学、「三角関数」でできていると言われたら、ちょっと不思議じゃないでしょうか。',
      enter: function () { trs1Enter(0); },
      tick: function (p, ms) { trs1Tick(0, ms, p); }
    },
    {
      id: 'trs1-tree', unit: 'trig_std', scene: 1, dur: 22000, voiceAt: 0.25,
      speech: 'まずは一つ目、「三角形」のほうから見てみましょう。目の前に、高すぎてメジャーが届かない大きな木があるとします。登らずに高さを測るには、どうすればいいでしょう。木の根元から十メートル離れて立ち、てっぺんを見上げた角度を測ってみます。もし角度がちょうど四十五度なら、直角三角形の横と縦はぴったり同じ長さ。だから木に登らなくても、「高さも十メートルだ！」と一発で分かります。',
      enter: function () { trs1Enter(1); },
      tick: function (p, ms) { trs1Tick(1, ms, p); }
    },
    {
      id: 'trs1-ratio', unit: 'trig_std', scene: 1, dur: 26000, voiceAt: 0.25,
      speech: 'では、角度が四十五度ではなく、三十度や六十度のときはどうでしょう。じつは直角三角形には、「角度さえ同じなら、どんなに大きく拡大しても、小さく縮小しても、横と高さの比率が絶対に変わらない」というすごい性質があります。たとえば三十度の直角三角形なら、斜めに対して高さはいつもぴったり半分、〇・五倍。だから角度ごとの比率の早見表さえ作っておけば、距離と見上げる角度を測るだけで、登れない木でも遠い山の高さでも、計算でピタッと求められるんです。',
      enter: function () { trs1Enter(2); },
      tick: function (p, ms) { trs1Tick(2, ms, p); }
    },
    /* ---- Scene 2：ゲームの「斜めだけ速いバグ」を直す ---- */
    {
      id: 'trs2-bug', unit: 'trig_std', scene: 2, dur: 24000, voiceAt: 0.25,
      speech: 'この「角度から横と縦の割合を決める」仕組みは、みんなが遊ぶゲームの中でも毎秒使われています。キャラクターを動かすゲームを作るとき、右ボタンで右に一センチメートル、上ボタンで上に一センチメートル進むようにしたとしましょう。もし右と上を同時に押したらどうなるでしょう。右に一センチ、上に一センチ進むと、斜めの距離はルート二、つまり、およそ一・四センチメートル。つまりこのまま作ると、斜めに走ったときだけキャラクターがおよそ一・四倍も速くなってしまうんです。',
      enter: function () { trs2Enter(0); },
      tick: function (p, ms) { trs2Tick(0, ms, p); }
    },
    {
      id: 'trs2-split', unit: 'trig_std', scene: 2, dur: 24000, voiceAt: 0.25,
      speech: 'どの向きにスティックを倒しても、進む距離をいつもぴったり「一センチ」にそろえたい。ここでさっきの「角度から横と縦の比率を出すルール」が出番です。斜め四十五度なら、横は〇・七一センチ、縦も〇・七一センチ。真横なら横が一センチで縦はゼロ。こんなふうに、どんな角度でも斜めの長さがちょうど「一」になるように横と縦へちょうどよく分けてくれるルールに、数学では「コサイン」と「サイン」という名前がついています。',
      enter: function () { trs2Enter(1); },
      tick: function (p, ms) { trs2Tick(1, ms, p); }
    },
    {
      id: 'trs2-play', unit: 'trig_std', scene: 2, dur: 10000, voiceAt: 0.25,
      interactive: true, interactiveKind: 'trs_ang',
      speech: 'キャラクターの向きをぐるっと回して、どの角度でも速さが「一」のまま、横と縦の進み方がどう入れ替わるか試してみましょう。',
      enter: function () { trs2Enter(2); },
      tick: function (p, ms) { trs2Tick(2, ms, p); }
    },
    /* ---- Scene 3：三角形が「波」に化ける瞬間 ---- */
    {
      id: 'trs3-wheel', unit: 'trig_std', scene: 3, dur: 20000, voiceAt: 0.25,
      speech: 'さて、最初の不思議な疑問に戻りましょう。山の高さを測る「三角形」と、音を消す「波」は、いったいどこでつながっているのでしょうか。答えは、遊園地の「観覧車」を思い浮かべると一発で分かります。観覧車のゴンドラが、真ん中の軸のまわりを一定の速さでぐるぐる回っています。いま、このゴンドラの「高さ」だけに注目してみてください。',
      enter: function () { trs3Enter(0); },
      tick: function (p, ms) { trs3Tick(0, ms, p); }
    },
    {
      id: 'trs3-hidden', unit: 'trig_std', scene: 3, dur: 20000, voiceAt: 0.25,
      speech: '観覧車の真ん中からゴンドラまで線を引いて、そこから真ん中の水平線へまっすぐ線を下ろしてみましょう。ほら、ぐるぐる回るゴンドラの中に、さっき見た「直角三角形」がずっと隠れているんです。つまり観覧車が何度回ったかが分かれば、さっきのルールで、その瞬間のゴンドラの高さがピタッと計算できてしまいます。',
      enter: function () { trs3Enter(1); },
      tick: function (p, ms) { trs3Tick(1, ms, p); }
    },
    {
      id: 'trs3-wave', unit: 'trig_std', scene: 3, dur: 28000, voiceAt: 0.25,
      speech: 'では、このゴンドラの真横に長い紙を置いて、紙をゆっくり左へ流しながら、ゴンドラの高さにペンで線を引き続けてみましょう。ゴンドラが一番上まで上がって、真ん中へ降りて、一番下まで潜って、また戻ってくる。すると紙の上には、きれいな上下の「波」がすーっと描き出されます。そう、円の上をぐるぐる回る動きを時間の流れに沿って並べると、そのまま「波」になるんです。だから「三角形」と「波」は、じつは観覧車の回転でつながった、まったく同じ一つの数学だったんです。',
      enter: function () { trs3Enter(2); },
      tick: function (p, ms) { trs3Tick(2, ms, p); }
    },
    /* ---- Scene 4：波がわかると、音を「消す」こともできる ---- */
    {
      id: 'trs4-sound', unit: 'trig_std', scene: 4, dur: 18000, voiceAt: 0.25,
      speech: '波を数字で表せるようになると、世の中でどんなすごいことができるでしょう。いちばん身近なのが「音」です。私たちが聞いている音の正体は、空気が細かくふるえて伝わる「波」。高い音ほど波が細かく、大きな音ほど波の山が高くなります。',
      enter: function () { trs4Enter(0); },
      tick: function (p, ms) { trs4Tick(0, ms, p); }
    },
    {
      id: 'trs4-cancel', unit: 'trig_std', scene: 4, dur: 28000, voiceAt: 0.25,
      speech: 'ここで面白いことが起きます。二つの音が同時に鳴ると、空気の波は単純に「足し算」で合わさります。では、電車のゴーッという騒音の波に対して、山と谷をちょうど真逆にひっくり返した波を重ねたらどうなるでしょう。観覧車で言えば、ゴンドラがちょうど反対側、百八十度ずれた位置にいる波です。プラスの山とマイナスの谷が足し合わされて、どこもかしこもゼロ。波が真っ平らになって、音がピタッと消えてしまうんです。ノイズキャンセリングイヤホンは、外の騒音をマイクで聞き取り、一瞬で真逆の波を計算してぶつけることで、うるさい音を消しているんです。',
      enter: function () { trs4Enter(1); },
      tick: function (p, ms) { trs4Tick(1, ms, p); }
    },
    {
      id: 'trs4-play', unit: 'trig_std', scene: 4, dur: 12000, voiceAt: 0.25,
      interactive: true, interactiveKind: 'trs_phase',
      speech: '二つ目の波のズレを動かして、観覧車のちょうど反対側、百八十度ずれた瞬間に波が真っ平らになって音が消える様子を確かめてみましょう。',
      enter: function () { trs4Enter(2); },
      tick: function (p, ms) { trs4Tick(2, ms, p); }
    },
    /* ---- Scene 5：複雑な音を「単純な波」に分解する ---- */
    {
      id: 'trs5-synth', unit: 'trig_std', scene: 5, dur: 24000, voiceAt: 0.25,
      speech: '波を足し合わせる力は、音を消すだけではありません。ピアノやバイオリン、人の声のような複雑で豊かな音色も、じつは「高さや細かさのちがう単純な波」を何本も足し合わせたものでできているんです。ゆっくり揺れる低い波に、少し細かい波、さらに細かい波を重ねていくと、みるみる本物の楽器みたいな複雑な波が組み上がります。',
      enter: function () { trs5Enter(0); },
      tick: function (p, ms) { trs5Tick(0, ms, p); }
    },
    {
      id: 'trs5-mp3', unit: 'trig_std', scene: 5, dur: 28000, voiceAt: 0.25,
      speech: '複雑な波が単純な波の足し算でできているなら、逆にどんな複雑な音でも、「どの高さの波がどれくらい混ざっているか」と、単純な波ごとにバラバラに分解できます。これを棒グラフに並べたものが周波数スペクトル。スマホで音楽を軽くする MP3 などの圧縮技術は、この分解を使って「人の耳にはほとんど聞こえない細かすぎる波」だけをそっと省くことで、聴き心地はそのままにデータ量をぐっと軽くしているんです。',
      enter: function () { trs5Enter(1); },
      tick: function (p, ms) { trs5Tick(1, ms, p); }
    },
    /* ---- Scene 6：くり返す世界ぜんぶの言葉 ---- */
    {
      id: 'trs6-wrap', unit: 'trig_std', scene: 6, dur: 28000, voiceAt: 0.25,
      speech: '波は音だけではありません。海の潮の満ち引き、夏と冬の気温のうつり変わり、家庭のコンセントに届く電気、スマホの電波まで。ぐるぐる回ってくり返す自然や社会のリズムは、ぜんぶ観覧車から生まれる「波」の仲間です。登れない山の高さを測る「三角形」と、音や音楽、自然を操る「波」。一見バラバラに見える二つの世界を、「回転」という一本の線でつなぐこと。それが、三角関数が世の中のあちこちで活躍している理由なんです。',
      enter: function () { trs6Enter(0); },
      tick: function (p, ms) { trs6Tick(0, ms, p); }
    }
  ];

  /* ================================================================== */
  /* 高校数学メモ（シーンごとに平易なひとこと）                            */
  /* ================================================================== */
  var TRS_MATH_NOTES = {
    1: {
      title: '三角比の比と測量',
      eqs: '高さ ÷ 斜め ＝ sin θ（30° なら 0.5）\n高さ ＝ 距離 × tan θ',
      body: '角度が同じなら直角三角形の大きさが変わっても辺の比は変わりません。距離と角度だけで高さが求まります。'
    },
    2: {
      title: '単位ベクトルの成分分解',
      eqs: '（横, 縦）＝（cos θ, sin θ）\n横² ＋ 縦² ＝ 1',
      body: '斜めの長さを 1 にそろえても、横と縦の配分は角度で決まります。ゲームの斜め移動が速くならないのはこのためです。'
    },
    3: {
      title: '回転とサイン波',
      eqs: 'ゴンドラの高さ ＝ 半径 × sin θ\ny ＝ A sin(ωt ＋ φ)',
      body: '円運動の高さを時間の流れに沿って並べるとサイン波になります。回転と波は同じ仕組みです。'
    },
    4: {
      title: '波の合成（干渉）',
      eqs: 'sin θ ＋ sin(θ ＋ 180°) ＝ 0\n合成の大きさ ＝ 2|cos(ズレ / 2)|',
      body: '位相がちょうど 180° ズレた波を足すと完全に打ち消し合います。これがノイズキャンセリングの原理です。'
    },
    5: {
      title: 'フーリエ分解と周波数スペクトル',
      eqs: '複雑な波 ＝ 単純な波の足し算\n分解 → 棒グラフ（周波数スペクトル）',
      body: 'どんな音も単純な波の足し算に分解できます。聞こえない細かすぎる波を省くのが MP3 圧縮の考え方です。'
    },
    6: {
      title: '周期関数',
      eqs: 'くり返すリズムは周期関数で表せる\ny ＝ A sin(ωt ＋ φ)',
      body: '潮の満ち引き、気温、電気、電波まで、周期的な現象はみんな三角関数の波の仲間です。'
    }
  };

  /* ================================================================== */
  /* ミッション（体験のお題）                                             */
  /* ================================================================== */
  var TRS_MISSION_GOALS = {
    trs_ang: {
      goal: 'お題：向きを 45° にして、横と縦の進み方がぴったり同じ（0.71 ずつ）になるのを見つけよう',
      clearText: 'クリア！45°で横も縦も 0.71 になった！',
      check: function () {
        var d = ((S.trsAng % 360) + 360) % 360;
        return Math.abs(d - 45) <= 3;
      }
    },
    trs_phase: {
      goal: 'お題：ズレを 180° にして、合体した波を真っ平ら（騒音量 0%）にしよう',
      clearText: 'クリア！ズレ 180°で波が真っ平ら、騒音量 0% になった！',
      check: function () {
        var ph = clamp(S.trsPhase | 0, 0, 180);
        return ph >= 176 && ph <= 180;
      }
    }
  };

  /* ================================================================== */
  /* 登録                                                                */
  /* ================================================================== */
  trsResetAll();

  registerExternalUnit({
    key: 'trig_std',
    order: 4,
    hiddenCard: true,
    title: '三角関数 — 「角度」から「高さと波」を読み解く道具',
    short: '三角関数',
    sub: '— 角度を長さに変え、くり返す波を表す',
    sceneTitles: {
      1: '登らなくても、山の高さがわかる理由',
      2: 'ゲームの「斜めだけ速いバグ」を直す',
      3: '三角形が「波」に化ける瞬間',
      4: '波がわかると、音を「消す」こともできる',
      5: '複雑な音を「単純な波」に分解する',
      6: 'くり返す世界ぜんぶの言葉'
    },
    total: 6,
    endTitle: '角度を長さに変え、くり返す波を表す',
    endText: '山の高さを測る三角形も、ゲームの斜め移動も、観覧車の回転から生まれる波も、すべて同じ三角関数の仕組みでした。回転という一本の線が、測量もノイズキャンセリングも MP3 圧縮も自然のリズムもつないでいます。',
    canvasLabel: '紙に描いた手描き風のアニメーション。山の三角形とイヤホンの音の波に？が浮かび三角関数へつながる導入、10m離れて45°で測る木の高さ、30°の直角三角形が拡大しても高さ÷斜め＝0.5のままであることと角度の早見表、右1cm・上1cm・斜め√2≒1.41cmのゲームのバグ、半径1cmの円で横0.71cm・縦0.71cmに分けるコサインとサイン、回る観覧車の朱色ゴンドラとその中に隠れた直角三角形、ロール紙へ描き出される赤いサイン波、空気の波としての音、180°真逆の波で真っ平らになるノイキャン、ズレ角で騒音量200%から0%になる体験、基本波・2倍・3倍波の合成、周波数スペクトルで聞こえない高音域をカットしてデータ量100%から10%にするMP3圧縮、潮・気温・電波の波カードと1枚見取り図を6つのシーンで表示します。',
    /* 厳密版（trig）の事例図鑑アイコンをそのまま使う。未登録なら null */
    exGlyph: function (a, b, c, d, e) {
      return UNITS.trig && UNITS.trig.exGlyph ? UNITS.trig.exGlyph(a, b, c, d, e) : null;
    },
    steps: STEPS_TRIG_STD,
    audioMs: STD_AUDIO_MS,
    prompts: TRS_PROMPTS,
    mathNotes: TRS_MATH_NOTES,
    missionGoals: TRS_MISSION_GOALS,
    draw: function () {
      if (S.trs1A > 0.01) trs1Draw(S.trs1A);
      if (S.trs2A > 0.01) trs2Draw(S.trs2A);
      if (S.trs3A > 0.01) trs3Draw(S.trs3A);
      if (S.trs4A > 0.01) trs4Draw(S.trs4A);
      if (S.trs5A > 0.01) trs5Draw(S.trs5A);
      if (S.trs6A > 0.01) trs6Draw(S.trs6A);
    },
    resetState: function () { trsResetAll(); },
    resetStep: function (st) { trsResetStep(st); },
    alphas: [
      ['trs1A', 'trs1AT'], ['trs2A', 'trs2AT'], ['trs3A', 'trs3AT'],
      ['trs4A', 'trs4AT'], ['trs5A', 'trs5AT'], ['trs6A', 'trs6AT']
    ]
  });
}());
