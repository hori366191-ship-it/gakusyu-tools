/* ================================================================== */
/* 単元04（標準版）「三角関数 — 「角度」から「高さと波」を読み解く道具」 */
/*   src/units/std-04-trig.js                                          */
/*   厳密版 trig.js とは完全に分離したキー・状態・プロンプトを使う。      */
/*   （key: trig_std / S.trs* / ステップID trs1-* / プロンプト          */
/*     trs_ang・trs_phase / アルファ S.trs1A〜S.trs5A）                  */
/*   build.mjs が template.html の IIFE 内（registerExternalUnit の位置） */
/*   へ結合する独立した断片。外側とは registerExternalUnit だけでつながる。 */
/* ================================================================== */
(function () {
  'use strict';

  var TRS_DEG = Math.PI / 180;
  var TRS_TAU = Math.PI * 2;

  /* ------------------------------------------------------------------ */
  /* 音声の実測長（build 時に自動で埋まる。空なら dur だけで進行する）     */
  /* ------------------------------------------------------------------ */
  var STD_AUDIO_MS = {
    /*__AUTO_AUDIO_MS__*/
    'trs1-def': 21676,
    'trs1-wave': 12612,
    'trs1-bridge': 9708,
    'trs2-map': 10356,
    'trs2-game': 19304,
    'trs2-play': 7548,
    'trs3-sound': 12780,
    'trs3-nc': 13620,
    'trs3-play': 8868,
    'trs4-mp3': 12348,
    'trs4-nature': 14220,
    'trs5-recap': 13212,
    'trs5-close': 8772,
  };

  /* 各ステップの設計尺（tick の進み具合を ms から決める） */
  var T1_DUR = [10000, 9500, 7500];
  var T2_DUR = [9500, 9500, 7000];
  var T3_DUR = [10000, 9500, 7000];
  var T4_DUR = [10000, 9500];
  var T5_DUR = [9500, 7500];

  /* ------------------------------------------------------------------ */
  /* 小道具（文字サイズは 1280 で 軸11px・数値14px・見出し16px を下限に）  */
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
    if (alpha <= 0.01 || r <= 0.5) return;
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
    if (a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, Math.max(1.2, r), 0, TRS_TAU);
    ctx.fill();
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

  /* ================================================================== */
  /* 状態（trs 接頭辞だけを触る）                                         */
  /* ================================================================== */
  function trs1Reset() { S.trs1Step = 0; S.trs1P = 0; }
  function trs2Reset() { S.trs2Step = 0; S.trs2P = 0; }
  function trs3Reset() { S.trs3Step = 0; S.trs3P = 0; }
  function trs4Reset() { S.trs4Step = 0; S.trs4P = 0; }
  function trs5Reset() { S.trs5Step = 0; S.trs5P = 0; }

  function trsResetAll() {
    var i;
    for (i = 1; i <= 5; i++) { S['trs' + i + 'A'] = 0; S['trs' + i + 'AT'] = 0; }
    S.trsAng = 20;
    S.trsPhase = 0;
    trs1Reset();
    trs2Reset();
    trs3Reset();
    trs4Reset();
    trs5Reset();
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
    for (i = 1; i <= 5; i++) S['trs' + i + 'AT'] = (n === i) ? 1 : 0;
    trs1Reset();
    trs2Reset();
    trs3Reset();
    trs4Reset();
    trs5Reset();
    trsKillStrict();
  }

  function trsEnter(n) {
    var i;
    for (i = 1; i <= 5; i++) S['trs' + i + 'AT'] = (n === i) ? 1 : 0;
  }

  /* ================================================================== */
  /* Scene 1：三角関数ってざっくり何？                                    */
  /* ================================================================== */
  function trs1Enter(step) {
    trsEnter(1);
    trs1Reset();
    S.trs1Step = step;
    S.trs1P = 0;
  }
  function trs1Tick(step, ms) {
    S.trs1Step = step;
    S.trs1P = clamp(ms / (T1_DUR[step] || 9500), 0, 1);
  }

  function trs1Geo() {
    var narrow = W < 620;
    var gy = H * (narrow ? 0.78 : 0.80);
    var ox = W * (narrow ? 0.15 : 0.16);
    var tx = W * (narrow ? 0.66 : 0.68);
    return {
      narrow: narrow, gy: gy, ox: ox, tx: tx,
      eyeY: gy - H * (narrow ? 0.14 : 0.15), D: tx - ox
    };
  }

  /* 木（幹・枝・樹冠）。topY まで伸びる */
  function trs1Tree(x, gy, topY, a, seed) {
    var f = fx();
    if (a <= 0.01 || gy - topY < 3) return;
    inkPts([[x, gy], [x, topY + (gy - topY) * 0.16]], {
      color: C.ink, width: Math.max(2.4, 4.2 * f), jitter: 0.3, seed: seed, alpha: a
    });
    var by = topY + (gy - topY) * 0.42;
    inkPts([[x, by], [x - (gy - topY) * 0.10, by - (gy - topY) * 0.10]], {
      color: C.ink, width: Math.max(1.2, 1.6 * f), jitter: 0.25, seed: seed + 1, alpha: a * 0.9
    });
    var cy = topY + (gy - topY) * 0.17;
    var r = Math.max(9, (gy - topY) * 0.21);
    trsArc(x - r * 0.62, cy + r * 0.22, r * 0.86, Math.PI * 0.12, Math.PI * 1.86,
      C.ink, a, Math.max(1.4, 1.7 * f));
    trsArc(x + r * 0.62, cy + r * 0.22, r * 0.86, Math.PI * 1.14, Math.PI * 2.88,
      C.ink, a, Math.max(1.4, 1.7 * f));
    trsArc(x, cy - r * 0.30, r * 0.95, Math.PI * 0.96, Math.PI * 2.06,
      C.ink, a, Math.max(1.4, 1.7 * f));
  }

  /* 観測する人（棒人間） */
  function trs1Person(x, gy, a) {
    var f = fx();
    var hh = Math.max(11, H * 0.085);
    var w = Math.max(1.4, 1.7 * f);
    inkPts([[x, gy], [x, gy - hh]], { color: C.ink, width: w, jitter: 0.25, seed: 71, alpha: a });
    inkPts([[x, gy - hh * 0.42], [x - hh * 0.30, gy - hh * 0.02]], {
      color: C.ink, width: w, jitter: 0.2, seed: 72, alpha: a
    });
    inkPts([[x, gy - hh * 0.42], [x + hh * 0.24, gy]], {
      color: C.ink, width: w, jitter: 0.2, seed: 73, alpha: a
    });
    trsDot(x, gy - hh - Math.max(2.6, hh * 0.15), Math.max(2.6, hh * 0.15), C.ink, a);
  }

  function trs1DefDraw(a, p) {
    var g = trs1Geo();
    var as = trsAs(), ns = trsVal(), f = fx();
    var thDeg = 30;
    var topY = g.gy - Math.tan(thDeg * TRS_DEG) * g.D;
    var rvTree = trsCue(p, 0.03, 0.30);
    var rvDist = trsCue(p, 0.28, 0.52);
    var rvSight = trsCue(p, 0.50, 0.78);
    var rvH = trsCue(p, 0.74, 0.98);

    var hb = trsHeading('三角関数 ＝ 角度を長さと波に変える道具', a * 0.95, H * 0.055);

    trsGround(g.gy, W * 0.04, W * 0.96, a * trsCue(p, 0, 0.08), 101);
    trs1Person(g.ox, g.gy, a);
    trs1Tree(g.tx, g.gy, topY, a * clamp(rvTree * 2, 0, 1), 111);

    /* 水平距離 */
    if (rvDist > 0.01) {
      var dx1 = g.ox + g.D * rvDist;
      var dy = g.gy + H * 0.055;
      inkPts([[g.ox, dy], [dx1, dy]], {
        color: C.indigo, width: Math.max(1.1, 1.25 * f), jitter: 0.2, seed: 61, alpha: a * rvDist
      });
      inkPts([[g.ox, dy - H * 0.014], [g.ox, dy + H * 0.014]], {
        color: C.indigo, width: 1.1, jitter: 0.1, seed: 62, alpha: a * rvDist
      });
      inkPts([[dx1, dy - H * 0.014], [dx1, dy + H * 0.014]], {
        color: C.indigo, width: 1.1, jitter: 0.1, seed: 63, alpha: a * rvDist
      });
      text('距離 20 m', g.ox + g.D * 0.5, dy + as * 1.35, {
        size: ns, color: C.indigo, alpha: a * rvDist, weight: 700, maxWidth: g.D * 0.9
      });
    }

    /* 視線と角度 */
    if (rvSight > 0.01) {
      var ex = lerp(g.ox, g.tx, rvSight), ey = lerp(g.eyeY, topY, rvSight);
      inkPts([[g.ox, g.eyeY], [ex, ey]], {
        color: C.verm, width: Math.max(1.2, 1.5 * f), jitter: 0.25, seed: 81,
        alpha: a * rvSight, dash: [5, 4]
      });
      var rr = Math.max(14, Math.min(g.D * 0.14, H * 0.09));
      trsArc(g.ox, g.eyeY, rr, 0, -thDeg * TRS_DEG, C.verm, a * rvSight, Math.max(1.4, 1.7 * f));
      var lx = g.ox + rr * 1.55;
      var ly = g.eyeY - rr * 1.05;
      text('θ = 30°', lx, ly, {
        size: ns, color: C.verm, alpha: a * rvSight, weight: 700, maxWidth: W * 0.3
      });
    }

    /* 高さの寸法 */
    if (rvH > 0.01) {
      var hx = g.tx + Math.max(10, W * 0.012);
      inkPts([[hx, g.gy], [hx, lerp(g.gy, topY, rvH)]], {
        color: C.verm, width: Math.max(1.3, 1.6 * f), jitter: 0.2, seed: 95, alpha: a * rvH * 0.92
      });
      inkPts([[hx - as * 0.45, g.gy], [hx + as * 0.45, g.gy]], {
        color: C.verm, width: 1.2, jitter: 0.1, seed: 96, alpha: a * rvH * 0.92
      });
      inkPts([[hx - as * 0.45, lerp(g.gy, topY, rvH)], [hx + as * 0.45, lerp(g.gy, topY, rvH)]], {
        color: C.verm, width: 1.2, jitter: 0.1, seed: 97, alpha: a * rvH * 0.92
      });
      text('高さ = ?', hx + as * 0.55, (g.gy + topY) * 0.5, {
        size: ns, align: 'left', color: C.verm, weight: 700,
        alpha: a * rvH, maxWidth: W - hx - as * 0.9
      });
    }

    trsTopStrip(['見上げる角度が分かれば、登れない木の高さも計算できる'],
      a * trsCue(p, 0.3, 0.7), Math.max(hb + trsVal() * 0.5, H * 0.17));
  }

  function trs1WaveGeo() {
    var narrow = W < 620;
    var cx = W * (narrow ? 0.26 : 0.22);
    var cy = H * (narrow ? 0.56 : 0.56);
    var R = Math.min(W * (narrow ? 0.19 : 0.115), H * (narrow ? 0.155 : 0.22));
    var x0 = W * (narrow ? 0.50 : 0.44);
    var x1 = Math.min(W * 0.93, trsRight());
    return { narrow: narrow, cx: cx, cy: cy, R: R, x0: x0, x1: x1, mid: cy, amp: R };
  }

  function trs1WaveDraw(a, p) {
    var g = trs1WaveGeo();
    var as = trsAs(), ns = trsVal(), f = fx();
    var i, u;
    var thDeg = 360 * easeInOutCubic(trsCue(p, 0.02, 0.92));
    var th = thDeg * TRS_DEG;
    var px = g.cx + Math.cos(th) * g.R;
    var py = g.cy - Math.sin(th) * g.R;
    var sn = Math.sin(th);

    /* 円と軸 */
    var circ = [];
    for (i = 0; i <= 56; i++) {
      u = i / 56 * TRS_TAU;
      circ.push([g.cx + Math.cos(u) * g.R, g.cy - Math.sin(u) * g.R]);
    }
    inkPts(circ, { color: C.ink, width: Math.max(1.2, 1.45 * f), jitter: 0.3, seed: 321, alpha: a });
    inkPts([[g.cx - g.R * 1.18, g.cy], [g.cx + g.R * 1.18, g.cy]], {
      color: C.ink, width: 1.1, jitter: 0.15, seed: 322, alpha: a * 0.6
    });
    inkPts([[g.cx, g.cy - g.R * 1.18], [g.cx, g.cy + g.R * 1.18]], {
      color: C.ink, width: 1.1, jitter: 0.15, seed: 323, alpha: a * 0.6
    });
    trsDot(g.cx, g.cy, Math.max(1.8, 2.2 * f), C.ink, a * 0.7);

    /* 半径・高さ（sin）・横（cos） */
    inkPts([[g.cx, g.cy], [px, py]], {
      color: C.ink, width: Math.max(1.6, 2.0 * f), jitter: 0.18, seed: 324, alpha: a * 0.85
    });
    if (Math.abs(py - g.cy) > 1.5) {
      inkPts([[px, g.cy], [px, py]], {
        color: C.verm, width: Math.max(2.0, 2.6 * f), jitter: 0.2, seed: 325, alpha: a
      });
    }
    inkPts([[g.cx, g.cy], [px, g.cy]], {
      color: C.indigo, width: Math.max(2.0, 2.6 * f), jitter: 0.2, seed: 326, alpha: a
    });
    trsDot(px, py, Math.max(2.6, 3.2 * f), C.verm, a);

    /* 角度の弧 */
    if (thDeg > 3) {
      trsArc(g.cx, g.cy, g.R * 0.34, 0, -th, C.verm, a * 0.85, Math.max(1.4, 1.7 * f));
    }

    /* 右：横に並べたサイン波 */
    inkPts([[g.x0, g.mid], [g.x1, g.mid]], {
      color: C.ink, width: 1.1, jitter: 0.15, seed: 331, alpha: a * 0.55
    });
    inkPts([[g.x0, g.mid - g.amp * 1.1], [g.x0, g.mid + g.amp * 1.1]], {
      color: C.ink, width: 1.1, jitter: 0.15, seed: 332, alpha: a * 0.35
    });
    var pts = trsWavePts(g.x0, g.x1, g.mid, g.amp, function (uu) {
      return Math.sin(TRS_TAU * uu);
    }, thDeg / 360);
    if (pts.length >= 2) {
      inkPts(pts, { color: C.verm, width: Math.max(1.8, 2.2 * f), jitter: 0.22, seed: 333, alpha: a });
    }
    var wx = lerp(g.x0, g.x1, clamp(thDeg / 360, 0, 1));
    var wy = g.mid - g.amp * sn;
    if (!g.narrow || Math.abs(wy - py) > 1.5) {
      inkPts([[px, py], [wx, wy]], {
        color: C.light, width: 1, jitter: 0.1, seed: 334, alpha: a * 0.65, dash: [4, 4]
      });
    }
    trsDot(wx, wy, Math.max(2.4, 3.0 * f), C.verm, a);

    /* 目盛りの文字 */
    var yLab = g.mid + g.amp + as * 1.5;
    text('0°', g.x0, yLab, { size: as, color: C.light, alpha: a, maxWidth: W * 0.2 });
    text('180°', (g.x0 + g.x1) * 0.5, yLab, { size: as, color: C.light, alpha: a, maxWidth: W * 0.2 });
    text('360°', g.x1, yLab, { size: as, color: C.light, alpha: a, maxWidth: W * 0.2 });
    text('+1', g.x0 - as * 0.35, g.mid - g.amp, { size: as, align: 'right', color: C.light, alpha: a });
    text('−1', g.x0 - as * 0.35, g.mid + g.amp, { size: as, align: 'right', color: C.light, alpha: a });

    trsTopStrip(['θ = ' + thDeg.toFixed(0) + '° ／ 円の点の高さ sin θ = ' + trsFmt(sn, 2)],
      a, H * 0.075);
    trsCaption(g.narrow ? ['円の点の「高さ」を横に並べると', 'きれいな波になる']
      : ['円の点の「高さ」を時間に沿って横に並べると、きれいな波になる'], a * 0.92);
  }

  function trs1BridgeDraw(a, p) {
    var as = trsAs(), ns = trsVal(), f = fx(), narrow = W < 620;
    var hb = trsHeading('角度から長さ、回転から波', a * 0.95, H * 0.06);
    var cw = narrow ? W * 0.40 : W * 0.28;
    var chh = narrow ? H * 0.26 : H * 0.34;
    var yTop = narrow ? H * 0.34 : H * 0.34;
    var x1 = W * 0.5 - cw * 0.5 - W * 0.02;
    var x2 = W * 0.5 + W * 0.02;
    var i, u;

    /* 左：角度 → 長さ（三角形） */
    var la = a * trsCue(p, 0.05, 0.45);
    if (la > 0.01) {
      var bx = x1 + cw * 0.10, by = yTop + chh * 0.86;
      inkPts([[bx, by], [bx + cw * 0.72, by]], {
        color: C.ink, width: Math.max(1.6, 2.0 * f), jitter: 0.22, seed: 341, alpha: la
      });
      inkPts([[bx + cw * 0.72, by], [bx + cw * 0.72, by - chh * 0.58]], {
        color: C.verm, width: Math.max(1.6, 2.0 * f), jitter: 0.22, seed: 342, alpha: la
      });
      inkPts([[bx, by], [bx + cw * 0.72, by - chh * 0.58]], {
        color: C.indigo, width: Math.max(1.5, 1.8 * f), jitter: 0.22, seed: 343, alpha: la, dash: [5, 4]
      });
      trsArc(bx, by, cw * 0.24, 0, -Math.atan2(chh * 0.58, cw * 0.72), C.verm, la, Math.max(1.3, 1.6 * f));
      text('角度', bx + cw * 0.30, by - chh * 0.10, {
        size: ns, color: C.verm, alpha: la, weight: 700, maxWidth: cw * 0.7
      });
      text('長さ', bx + cw * 0.36, by + as * 1.4, {
        size: as, color: C.ink, alpha: la, maxWidth: cw * 0.8
      });
      text('角度 → 長さ', x1 + cw * 0.5, yTop + chh + as * 1.8, {
        size: ns, weight: 700, alpha: la, maxWidth: cw * 1.4
      });
    }

    /* 右：回転 → 波 */
    var ra = a * trsCue(p, 0.45, 0.9);
    if (ra > 0.01) {
      var cx = x2 + cw * 0.24, cy = yTop + chh * 0.56;
      var R = Math.min(cw * 0.22, chh * 0.30);
      var circ = [];
      for (i = 0; i <= 40; i++) {
        u = i / 40 * TRS_TAU;
        circ.push([cx + Math.cos(u) * R, cy - Math.sin(u) * R]);
      }
      inkPts(circ, { color: C.ink, width: 1.2, jitter: 0.2, seed: 344, alpha: ra * 0.85 });
      inkPts([[cx, cy], [cx + Math.cos(-Math.PI * 0.25) * R, cy + Math.sin(-Math.PI * 0.25) * R]], {
        color: C.verm, width: Math.max(1.5, 1.8 * f), jitter: 0.15, seed: 345, alpha: ra
      });
      var wx0 = cx + R * 1.3, wx1 = x2 + cw * 0.98;
      inkPts([[wx0, cy], [wx1, cy]], {
        color: C.ink, width: 1, jitter: 0.12, seed: 346, alpha: ra * 0.5
      });
      var wpts = trsWavePts(wx0, wx1, cy, R * 0.72, function (uu) {
        return Math.sin(TRS_TAU * uu);
      }, 1);
      if (wpts.length >= 2) {
        inkPts(wpts, { color: C.verm, width: Math.max(1.7, 2.1 * f), jitter: 0.2, seed: 347, alpha: ra });
      }
      text('回転 → 波', x2 + cw * 0.5, yTop + chh + as * 1.8, {
        size: ns, weight: 700, alpha: ra, maxWidth: cw * 1.4
      });
    }

    trsCaption(narrow ? ['角度から長さが分かり、', '回転から波が生まれる']
      : ['角度から長さが分かり、回転からくり返す波が生まれる'], a * 0.92);
    if (hb < 0) return;
  }

  function trs1Draw(a) {
    if (a <= 0.01) return;
    var step = S.trs1Step | 0;
    var p = S.trs1P || 0;
    if (step === 0) trs1DefDraw(a, p);
    else if (step === 1) trs1WaveDraw(a, p);
    else trs1BridgeDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 2：測れない高さと、ゲームの斜め移動                            */
  /* ================================================================== */
  function trs2Enter(step) {
    trsEnter(2);
    trs2Reset();
    S.trs2Step = step;
    S.trs2P = 0;
  }
  function trs2Tick(step, ms) {
    S.trs2Step = step;
    S.trs2P = clamp(ms / (T2_DUR[step] || 9500), 0, 1);
  }

  /* 山の頂点（∧ と稜線） */
  function trs2Peak(pt, w, col, al, seed) {
    inkPts([[pt[0] - w, pt[1] + w * 0.55], [pt[0], pt[1]], [pt[0] + w, pt[1] + w * 0.55]], {
      color: col, width: Math.max(1.4, 1.7 * fx()), jitter: 0.3, seed: seed, alpha: al
    });
    inkPts([[pt[0] - w * 0.26, pt[1] + w * 0.14], [pt[0], pt[1]],
      [pt[0] + w * 0.26, pt[1] + w * 0.14]], {
      color: col, width: 1.1, jitter: 0.2, seed: seed + 1, alpha: al * 0.65
    });
  }

  function trs2MapDraw(a, p) {
    var narrow = W < 620;
    var as = trsAs(), ns = trsVal(), f = fx();
    var A = [W * 0.13, H * 0.80];
    var B = [W * (narrow ? 0.56 : 0.54), H * 0.87];
    var Cc = [W * 0.87, H * 0.79];
    var P = [W * (narrow ? 0.40 : 0.38), H * (narrow ? 0.33 : 0.32)];
    var i;
    var rvBase = trsCue(p, 0.02, 0.20);
    var rvTri = trsCue(p, 0.16, 0.50);
    var rvNet = trsCue(p, 0.50, 0.80);
    var rvLab = trsCue(p, 0.42, 0.70);

    var hb = trsHeading('離れた2地点の角度で、位置が決まる', a * 0.95, H * 0.055);

    /* 基準線 A–B */
    if (rvBase > 0.01) {
      inkPts([A, [lerp(A[0], B[0], rvBase), lerp(A[1], B[1], rvBase)]], {
        color: C.verm, width: Math.max(2.2, 2.8 * f), jitter: 0.22, seed: 160, alpha: a * 0.95
      });
      text('A–B（距離が既知）', (A[0] + B[0]) * 0.5, (A[1] + B[1]) * 0.5 + as * 1.6, {
        size: as, color: C.verm, weight: 700, alpha: a * rvBase, maxWidth: W * 0.5
      });
    }

    /* 三角形 A–B–山 */
    if (rvTri > 0.01) {
      var rAP = clamp(rvTri * 1.4, 0, 1);
      var rBP = clamp(rvTri * 1.4 - 0.4, 0, 1);
      inkPts([A, [lerp(A[0], P[0], rAP), lerp(A[1], P[1], rAP)]], {
        color: C.verm, width: Math.max(1.5, 1.9 * f), jitter: 0.25, seed: 161, alpha: a * 0.88
      });
      if (rBP > 0.01) {
        inkPts([B, [lerp(B[0], P[0], rBP), lerp(B[1], P[1], rBP)]], {
          color: C.verm, width: Math.max(1.5, 1.9 * f), jitter: 0.25, seed: 162, alpha: a * 0.88
        });
      }
      var angAB = Math.atan2(B[1] - A[1], B[0] - A[0]);
      var angAP = Math.atan2(P[1] - A[1], P[0] - A[0]);
      trsArc(A[0], A[1], Math.max(15, W * 0.036), angAB, angAP, C.verm, a * rAP * 0.9,
        Math.max(1.3, 1.6 * f));
      text('角A', A[0] + W * 0.075, A[1] - H * 0.045, {
        size: as, color: C.verm, weight: 700, alpha: a * rAP, maxWidth: W * 0.2
      });
      if (rBP > 0.01) {
        var angBA = Math.atan2(A[1] - B[1], A[0] - B[0]);
        var angBP = Math.atan2(P[1] - B[1], P[0] - B[0]);
        trsArc(B[0], B[1], Math.max(15, W * 0.036), angBP, angBA, C.verm, a * rBP * 0.9,
          Math.max(1.3, 1.6 * f));
        text('角B', B[0] - W * 0.06, B[1] - H * 0.05, {
          size: as, color: C.verm, weight: 700, alpha: a * rBP, maxWidth: W * 0.2
        });
      }
    }

    /* 地図の網（三角形をつなげる） */
    if (rvNet > 0.01) {
      var net = [[B, Cc], [P, Cc]];
      for (i = 0; i < net.length; i++) {
        var rvL = clamp(rvNet * net.length - i, 0, 1);
        if (rvL <= 0.01) continue;
        inkPts([net[i][0], [lerp(net[i][0][0], net[i][1][0], rvL),
          lerp(net[i][0][1], net[i][1][1], rvL)]], {
          color: C.ink, width: Math.max(1.1, 1.3 * f), jitter: 0.28, seed: 163 + i, alpha: a * 0.55
        });
      }
    }

    trs2Peak(P, Math.max(11, W * 0.042), C.verm, a * (0.45 + 0.55 * rvTri), 171);

    /* 基準点 */
    var pts = [A, B, Cc], names = ['A', 'B', 'C'];
    for (i = 0; i < pts.length; i++) {
      trsDot(pts[i][0], pts[i][1], Math.max(2.4, 3.2 * f), i < 2 ? C.verm : C.indigo,
        a * (i < 2 ? 1 : 0.45 + 0.55 * rvNet));
      text(names[i], pts[i][0] + (i === 0 ? -as * 0.9 : (i === 2 ? as * 0.9 : 0)),
        pts[i][1] + (i === 1 ? as * 1.4 : as * 1.0), {
          size: as, color: i < 2 ? C.verm : C.indigo, weight: 700,
          alpha: a * (i < 2 ? 1 : 0.5 + 0.5 * rvNet), maxWidth: W * 0.2
        });
    }

    if (rvLab > 0.01) {
      text('山（位置が確定）', P[0], P[1] - as * 1.8, {
        size: ns, color: C.verm, weight: 700, alpha: a * rvLab, maxWidth: W * 0.56
      });
    }

    trsTopStrip(['2地点の角度を測るだけで、遠くの山の位置まで決まる'],
      a * trsCue(p, 0.25, 0.65), Math.max(hb + trsVal() * 0.5, H * 0.17));
    trsCaption(narrow ? ['これが三角測量。', '地図づくりの土台になった']
      : ['これが三角測量。地図づくりの土台になった'], a * 0.92);
  }

  /* 斜め移動：横と縦の成分を円上で見る */
  function trs2GameGeo() {
    var narrow = W < 620;
    var cx = W * (narrow ? 0.34 : 0.32);
    var cy = H * (narrow ? 0.56 : 0.58);
    var L = Math.min(W * (narrow ? 0.26 : 0.22), H * (narrow ? 0.24 : 0.30));
    return { narrow: narrow, cx: cx, cy: cy, L: L };
  }

  function trs2MoveDraw(a, thDeg, p, isPlay) {
    var g = trs2GameGeo();
    var as = trsAs(), ns = trsVal(), f = fx();
    var rad = thDeg * TRS_DEG;
    var v = 10;
    var vx = v * Math.cos(rad), vy = v * Math.sin(rad);
    var tx = g.cx + g.L * Math.cos(rad);
    var ty = g.cy - g.L * Math.sin(rad);

    /* 一定の速さの円（破線） */
    var circ = [], i, u;
    for (i = 0; i <= 48; i++) {
      u = i / 48 * TRS_TAU;
      circ.push([g.cx + Math.cos(u) * g.L, g.cy - Math.sin(u) * g.L]);
    }
    inkPts(circ, { color: C.light, width: 1.1, jitter: 0.2, seed: 451, alpha: a * 0.55, dash: [5, 5] });
    inkPts([[g.cx - g.L * 1.15, g.cy], [g.cx + g.L * 1.15, g.cy]], {
      color: C.ink, width: 1, jitter: 0.14, seed: 452, alpha: a * 0.32
    });
    inkPts([[g.cx, g.cy - g.L * 1.15], [g.cx, g.cy + g.L * 1.15]], {
      color: C.ink, width: 1, jitter: 0.14, seed: 453, alpha: a * 0.32
    });

    /* 進む向き（墨）と成分（藍・朱） */
    lineWithArrow(g.cx, g.cy, tx, ty, C.ink, Math.max(1.8, 2.2 * f), a * 0.9);
    inkPts([[g.cx, g.cy], [tx, g.cy]], {
      color: C.indigo, width: Math.max(2.0, 2.5 * f), jitter: 0.18, seed: 454, alpha: a
    });
    inkPts([[tx, g.cy], [tx, ty]], {
      color: C.verm, width: Math.max(2.0, 2.5 * f), jitter: 0.18, seed: 455, alpha: a
    });
    if (Math.abs(tx - g.cx) > 6 && Math.abs(ty - g.cy) > 6) {
      var sx = tx > g.cx ? -1 : 1, sy = ty < g.cy ? -1 : 1;
      var m = Math.max(5, Math.min(9, Math.abs(tx - g.cx) * 0.22, Math.abs(ty - g.cy) * 0.22));
      inkPts([[tx + sx * m, g.cy], [tx + sx * m, g.cy + sy * m], [tx, g.cy + sy * m]], {
        color: C.ink, width: 1, jitter: 0.1, seed: 456, alpha: a * 0.6
      });
    }
    trsDot(g.cx, g.cy, Math.max(2.4, 3.0 * f), C.ink, a * 0.8);
    trsDot(tx, ty, Math.max(3.0, 3.8 * f), C.verm, a);

    trsArc(g.cx, g.cy, g.L * 0.34, 0, -rad, C.verm, a * 0.8, Math.max(1.3, 1.6 * f));

    /* 45°の目安（横と縦が同じ向き） */
    if (isPlay) {
      var d45 = -Math.PI / 4;
      inkPts([[g.cx, g.cy], [g.cx + Math.cos(d45) * g.L, g.cy + Math.sin(d45) * g.L]], {
        color: C.light, width: 1.1, jitter: 0.1, seed: 457, alpha: a * 0.5, dash: [3, 5]
      });
    }

    /* ラベル */
    text('横 ' + trsFmt(vx, 1), (g.cx + tx) * 0.5, g.cy + (vy >= 0 ? as * 1.35 : -as * 1.35), {
      size: ns, color: C.indigo, alpha: a, weight: 700, maxWidth: W * 0.4
    });
    text('縦 ' + trsFmt(vy, 1), tx + (tx >= g.cx ? as * 0.6 : -as * 0.6), (g.cy + ty) * 0.5, {
      size: ns, align: tx >= g.cx ? 'left' : 'right', color: C.verm, alpha: a, weight: 700,
      maxWidth: W * 0.3
    });

    var lines = g.narrow
      ? ['θ = ' + Math.round(thDeg) + '° ／ 横 ' + trsFmt(vx, 1) + ' ／ 縦 ' + trsFmt(vy, 1),
        '横 = 10×cos θ ・ 縦 = 10×sin θ']
      : ['θ = ' + Math.round(thDeg) + '° ／ 横の速さ ' + trsFmt(vx, 1) + ' ／ 縦の速さ ' + trsFmt(vy, 1),
        '横 = 10×cos θ、縦 = 10×sin θ ／ 合わせると、どの向きでも速さは 10'];
    trsTopStrip(lines, a, H * 0.075);
    if (!isPlay) {
      trsCaption(g.narrow ? ['横と縦に分けても、', '合わせれば速さは 10 で一定']
        : ['横と縦に分けても、合わせれば速さは 10 で一定に保たれる'], a * 0.92);
    }
  }

  function trs2MapStep(a, p) { trs2MapDraw(a, p); }

  function trs2Draw(a) {
    if (a <= 0.01) return;
    var step = S.trs2Step | 0;
    var p = S.trs2P || 0;
    if (step === 0) {
      trs2MapStep(a, p);
    } else if (step === 1) {
      var th = 20 + 300 * easeInOutCubic(trsCue(p, 0.05, 0.88));
      trs2MoveDraw(a, th, p, false);
    } else {
      trs2MoveDraw(a, ((S.trsAng % 360) + 360) % 360, p, true);
    }
  }

  /* ================================================================== */
  /* Scene 3：音の正体とノイズキャンセリング                              */
  /* ================================================================== */
  function trs3Enter(step) {
    trsEnter(3);
    trs3Reset();
    S.trs3Step = step;
    S.trs3P = 0;
  }
  function trs3Tick(step, ms) {
    S.trs3Step = step;
    S.trs3P = clamp(ms / (T3_DUR[step] || 9500), 0, 1);
  }

  function trs3RowsGeo(n) {
    var narrow = W < 620;
    var rs = Math.max(sliderReserve(), 0);
    var top = H * 0.28;
    var bot = H * 0.78;
    if (rs > 0) bot = Math.min(bot, H - rs - H * 0.06);
    var span = Math.max(H * 0.20, bot - top);
    var ys = [], i;
    for (i = 0; i < n; i++) ys.push(top + span * (i + 0.5) / n);
    return {
      narrow: narrow,
      x0: W * (narrow ? 0.26 : 0.20),
      x1: Math.min(W * 0.93, trsRight()),
      ys: ys,
      amp: Math.min(span / n * 0.34, H * 0.075)
    };
  }

  function trs3Row(g, y, label, alpha, color) {
    inkPts([[g.x0, y], [g.x1, y]], {
      color: C.ink, width: 1, jitter: 0.15, seed: 401, alpha: alpha * 0.33
    });
    text(label, g.x0 - 6, y, {
      size: trsAs(), align: 'right', color: color || C.light, alpha: alpha,
      maxWidth: Math.max(36, g.x0 - 12)
    });
  }

  function trs3SoundDraw(a, p) {
    var g = trs3RowsGeo(3);
    var f = fx(), narrow = W < 620;
    var r1 = trsCue(p, 0.04, 0.34);
    var r2 = trsCue(p, 0.30, 0.60);
    var r3 = trsCue(p, 0.56, 0.88);
    var hb = trsHeading('音の正体は、空気の波', a * 0.95, H * 0.06);

    var rows = [
      { label: '小さい音', fn: function (u) { return trsSin(u, 0.45, 1, 0); }, rv: r1, col: C.indigo },
      { label: '大きい音', fn: function (u) { return trsSin(u, 1.0, 1, 0); }, rv: r2, col: C.indigo },
      { label: '高い音', fn: function (u) { return trsSin(u, 0.62, 3, 0); }, rv: r3, col: C.verm }
    ];
    for (var i = 0; i < rows.length; i++) {
      var it = rows[i];
      if (it.rv <= 0.01) continue;
      trs3Row(g, g.ys[i], it.label, a * it.rv, it.col);
      var pts = trsWavePts(g.x0, g.x1, g.ys[i], g.amp, it.fn, it.rv);
      if (pts.length >= 2) {
        inkPts(pts, {
          color: it.col, width: Math.max(1.6, 2.0 * f), jitter: 0.22,
          seed: 411 + i, alpha: a
        });
      }
    }

    trsTopStrip(['振れ幅 = 音の大きさ ／ 波の細かさ = 音の高さ'],
      a * trsCue(p, 0.35, 0.75), Math.max(hb + trsVal() * 0.4, H * 0.18));
    trsCaption(narrow ? ['豊かな音色も、', '単純な波の足し算でできている']
      : ['楽器の豊かな音色も、単純な波を何本も足し合わせてできている'], a * 0.92);
  }

  function trs3NcDraw(a, p) {
    var g = trs3RowsGeo(3);
    var f = fx(), narrow = W < 620;
    var mix = trsCue(p, 0.12, 0.82);
    var sumAmp = (1 - mix);

    var hb = trsHeading('逆向きの波で、音を消す', a * 0.95, H * 0.06);

    trs3Row(g, g.ys[0], '音', a, C.indigo);
    trs3Row(g, g.ys[1], '逆向き', a, C.verm);
    trs3Row(g, g.ys[2], '残り', a * (0.55 + 0.45 * mix), C.verm);

    var w1 = trsWavePts(g.x0, g.x1, g.ys[0], g.amp, function (u) {
      return trsSin(u, 1, 1, 0);
    }, 1);
    inkPts(w1, { color: C.indigo, width: Math.max(1.5, 1.9 * f), jitter: 0.22, seed: 421, alpha: a * 0.95 });

    var w2 = trsWavePts(g.x0, g.x1, g.ys[1], g.amp, function (u) {
      return trsSin(u, 1, 1, 180);
    }, 1);
    inkPts(w2, {
      color: C.verm, width: Math.max(1.5, 1.9 * f), jitter: 0.22, seed: 422,
      alpha: a * 0.9, dash: [5, 4]
    });

    var sumCurve = trsWavePts(g.x0, g.x1, g.ys[2], g.amp, function (u) {
      return trsSin(u, sumAmp, 1, 0);
    }, 1);
    if (sumAmp > 0.02) {
      inkPts(sumCurve, { color: C.verm, width: Math.max(1.8, 2.3 * f), jitter: 0.2, seed: 423, alpha: a });
    } else {
      inkPts([[g.x0, g.ys[2]], [g.x1, g.ys[2]]], {
        color: C.verm, width: Math.max(2.2, 2.8 * f), jitter: 0.12, seed: 424, alpha: a
      });
    }

    trsTopStrip([
      mix > 0.92 ? 'ズレ 180° → 山と谷がぴったり打ち消し合って、音が消えた！'
        : '2つの波をちょうど半分（180°）ずらして重ねると…',
      mix > 0.92 ? 'これがノイズキャンセリングイヤホンの仕組み'
        : '山と谷がぶつかり合って、波がどんどん平らになっていく'
    ], a, Math.max(hb + trsVal() * 0.4, H * 0.18));
    trsCaption(narrow ? ['外の騒音に逆向きの波を当てて', '打ち消すイヤホン']
      : ['外の騒音に逆向きの波をぶつけて消す、ノイズキャンセリングイヤホン'], a * 0.92);
  }

  function trs3PhaseDraw(a, p) {
    var g = trs3RowsGeo(3);
    var f = fx(), narrow = W < 620;
    var ph = clamp(Math.round((S.trsPhase == null ? 0 : S.trsPhase) / 5) * 5, 0, 360);
    var size = 2 * Math.abs(Math.cos(ph * TRS_DEG * 0.5));

    trs3Row(g, g.ys[0], '波1', a, C.indigo);
    trs3Row(g, g.ys[1], '波2', a, C.verm);
    trs3Row(g, g.ys[2], '合成', a, C.verm);

    var w1 = trsWavePts(g.x0, g.x1, g.ys[0], g.amp * 0.85, function (u) {
      return trsSin(u, 1, 1, 0);
    }, 1);
    inkPts(w1, { color: C.indigo, width: Math.max(1.5, 1.9 * f), jitter: 0.22, seed: 431, alpha: a * 0.95 });

    var w2 = trsWavePts(g.x0, g.x1, g.ys[1], g.amp * 0.85, function (u) {
      return trsSin(u, 1, 1, ph);
    }, 1);
    inkPts(w2, { color: C.verm, width: Math.max(1.5, 1.9 * f), jitter: 0.22, seed: 432, alpha: a * 0.95 });

    var sumFn = function (u) { return trsSin(u, 1, 1, 0) + trsSin(u, 1, 1, ph); };
    if (size > 0.06) {
      var ws = trsWavePts(g.x0, g.x1, g.ys[2], g.amp * 0.85, sumFn, 1);
      inkPts(ws, { color: C.verm, width: Math.max(1.9, 2.4 * f), jitter: 0.2, seed: 433, alpha: a });
    } else {
      inkPts([[g.x0, g.ys[2]], [g.x1, g.ys[2]]], {
        color: C.verm, width: Math.max(2.2, 2.8 * f), jitter: 0.12, seed: 434, alpha: a
      });
      trsDot((g.x0 + g.x1) * 0.5, g.ys[2], Math.max(2.4, 3.0 * f), C.verm, a);
    }

    var stat = Math.abs(ph - 180) <= 5 ? '音が消えた！'
      : (ph <= 5 || ph >= 355 ? '強め合って、2倍の大きさ'
        : 'ズレを変えると、強め合ったり打ち消したり');
    trsTopStrip([
      '二つ目の波のズレ ' + ph + '° ／ 合成の大きさ ' + trsFmt(size, 2) + '倍',
      stat
    ], a, H * 0.075);
  }

  function trs3Draw(a) {
    if (a <= 0.01) return;
    var step = S.trs3Step | 0;
    var p = S.trs3P || 0;
    if (step === 0) trs3SoundDraw(a, p);
    else if (step === 1) trs3NcDraw(a, p);
    else trs3PhaseDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 4：音楽の圧縮と、くり返す自然のリズム                          */
  /* ================================================================== */
  function trs4Enter(step) {
    trsEnter(4);
    trs4Reset();
    S.trs4Step = step;
    S.trs4P = 0;
  }
  function trs4Tick(step, ms) {
    S.trs4Step = step;
    S.trs4P = clamp(ms / (T4_DUR[step] || 9500), 0, 1);
  }

  function trs4Mp3Draw(a, p) {
    var narrow = W < 620;
    var f = fx(), as = trsAs(), ns = trsVal();
    var x0 = W * (narrow ? 0.32 : 0.25);
    var x1 = Math.min(W * 0.93, trsRight());
    var rowY = narrow ? [H * 0.24, H * 0.43, H * 0.56, H * 0.69]
      : [H * 0.25, H * 0.45, H * 0.58, H * 0.71];
    var ampMain = Math.min(H * 0.070, (x1 - x0) * 0.10);
    var ampSub = ampMain * 0.72;

    var hb = trsHeading('複雑な波を、単純な波に分解', a * 0.95, H * 0.055);
    var revTop = trsCue(p, 0.04, 0.34);
    var rev1 = trsCue(p, 0.30, 0.50);
    var rev2 = trsCue(p, 0.42, 0.62);
    var rev3 = trsCue(p, 0.54, 0.74);
    var cutA = trsCue(p, 0.72, 0.96);

    var compFn = function (u) {
      return 0.65 * Math.sin(TRS_TAU * u) +
        0.38 * Math.sin(TRS_TAU * 2.5 * u + 0.5) +
        0.16 * Math.sin(TRS_TAU * 7 * u + 1.0);
    };

    /* 上段：元の複雑な波 */
    inkPts([[x0, rowY[0]], [x1, rowY[0]]], {
      color: C.ink, width: 1, jitter: 0.12, seed: 501, alpha: a * 0.32
    });
    text('元の音', x0 - 6, rowY[0], {
      size: as, align: 'right', color: C.verm, weight: 700, alpha: a,
      maxWidth: Math.max(34, x0 - 12)
    });
    if (revTop > 0.01) {
      var pts0 = trsWavePts(x0, x1, rowY[0], ampMain, compFn, revTop);
      if (pts0.length >= 2) {
        inkPts(pts0, { color: C.verm, width: Math.max(1.9, 2.3 * f), jitter: 0.18, seed: 502, alpha: a });
      }
    }

    /* 分解の矢印 */
    if (rev1 > 0.01) {
      var midX = (x0 + x1) * 0.5;
      lineWithArrow(midX, rowY[0] + ampMain + H * 0.008, midX, rowY[1] - ampSub - H * 0.012,
        C.ink, Math.max(1.3, 1.6 * f), a * rev1 * 0.8);
      text('分解', midX + as * 0.9, (rowY[0] + rowY[1]) * 0.5, {
        size: as, align: 'left', color: C.ink, weight: 700, alpha: a * rev1 * 0.9,
        maxWidth: W * 0.2
      });
    }

    var subs = [
      { y: rowY[1], label: '低い波', fn: function (u) { return 0.65 * Math.sin(TRS_TAU * u); }, rv: rev1, col: C.indigo, dash: null },
      { y: rowY[2], label: '中くらい', fn: function (u) { return 0.38 * Math.sin(TRS_TAU * 2.5 * u + 0.5); }, rv: rev2, col: C.indigo, dash: null },
      { y: rowY[3], label: '高い波', fn: function (u) { return 0.16 * Math.sin(TRS_TAU * 7 * u + 1.0); }, rv: rev3, col: C.verm, dash: [4, 4] }
    ];
    for (var i = 0; i < subs.length; i++) {
      var it = subs[i];
      if (it.rv <= 0.01) continue;
      inkPts([[x0, it.y], [x1, it.y]], {
        color: C.ink, width: 1, jitter: 0.12, seed: 510 + i, alpha: a * it.rv * 0.3
      });
      text(it.label, x0 - 6, it.y, {
        size: as, align: 'right', color: it.col, weight: 700, alpha: a * it.rv,
        maxWidth: Math.max(34, x0 - 12)
      });
      var pts = trsWavePts(x0, x1, it.y, ampSub * (it.col === C.verm ? 1 : 1.2), it.fn, it.rv);
      if (pts.length >= 2) {
        inkPts(pts, {
          color: it.col, width: Math.max(1.5, 1.9 * f), jitter: 0.15, seed: 515 + i,
          alpha: a * (i === 2 ? (1 - cutA * 0.5) : 1), dash: i === 2 && cutA > 0.25 ? it.dash : null
        });
      }
    }

    if (cutA > 0.01) {
      text(narrow ? '聞こえない高い波を削って軽くする（MP3）'
        : '人の耳に聞こえない細かい波を削って、データ量をぐっと減らす（MP3）',
        W * 0.5, H * 0.885, {
          size: ns, color: C.verm, weight: 700, alpha: a * cutA, maxWidth: W * 0.94
        });
    }
    if (hb < 0) return;
  }

  function trs4NatureDraw(a, p) {
    var narrow = W < 620;
    var f = fx(), as = trsAs(), ns = trsVal();
    var x0 = W * (narrow ? 0.34 : 0.26);
    var x1 = Math.min(W * 0.93, trsRight());
    var ys = narrow ? [H * 0.34, H * 0.53, H * 0.72] : [H * 0.32, H * 0.51, H * 0.70];
    var amp = narrow ? H * 0.055 : H * 0.062;

    var hb = trsHeading('くり返すリズムも、三角関数の波', a * 0.95, H * 0.055);
    var rev = [trsCue(p, 0.05, 0.38), trsCue(p, 0.33, 0.66), trsCue(p, 0.60, 0.94)];

    var rows = [
      { label: '潮の満ち引き', fn: function (u) { return trsSin(u, 1, 1, 0); }, col: C.indigo, note: '約12.4時間で1往復' },
      { label: '季節の気温', fn: function (u) { return trsSin(u, 0.85, 0.5, -90); }, col: C.verm, note: '1年かけて上がって下がる' },
      { label: '交流の電気', fn: function (u) { return trsSin(u, 0.9, 2, 0); }, col: C.ink, note: '1秒に50〜60回の往復' }
    ];
    for (var i = 0; i < rows.length; i++) {
      var it = rows[i];
      if (rev[i] <= 0.01) continue;
      inkPts([[x0, ys[i]], [x1, ys[i]]], {
        color: C.ink, width: 1, jitter: 0.14, seed: 551 + i, alpha: a * rev[i] * 0.3
      });
      text(it.label, x0 - 6, ys[i], {
        size: as, align: 'right', color: it.col, weight: 700, alpha: a * rev[i],
        maxWidth: Math.max(40, x0 - 12)
      });
      var pts = trsWavePts(x0, x1, ys[i], amp, it.fn, rev[i]);
      if (pts.length >= 2) {
        inkPts(pts, {
          color: it.col, width: Math.max(1.6, 2.0 * f), jitter: 0.2, seed: 555 + i, alpha: a
        });
      }
      if (narrow) continue;
      text(it.note, x1, ys[i] - amp - as * 0.9, {
        size: as, align: 'right', color: C.light, alpha: a * rev[i] * 0.9, maxWidth: W * 0.3
      });
    }

    trsTopStrip(['潮・気温・電気まで、くり返すリズムは波で予測できる'],
      a * trsCue(p, 0.45, 0.85), Math.max(hb + trsVal() * 0.4, H * 0.17));
    trsCaption(narrow ? ['身のまわりの「くり返し」は、', 'みんな三角関数の波']
      : ['海の潮、季節の気温、家庭のコンセントの電気まで、くり返すリズムは三角関数の波'], a * 0.92);
    if (ns < 0) return;
  }

  function trs4Draw(a) {
    if (a <= 0.01) return;
    var step = S.trs4Step | 0;
    var p = S.trs4P || 0;
    if (step === 0) trs4Mp3Draw(a, p);
    else trs4NatureDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 5：まとめ                                                     */
  /* ================================================================== */
  function trs5Enter(step) {
    trsEnter(5);
    trs5Reset();
    S.trs5Step = step;
    S.trs5P = 0;
  }
  function trs5Tick(step, ms) {
    S.trs5Step = step;
    S.trs5P = clamp(ms / (T5_DUR[step] || 9500), 0, 1);
  }

  /* まとめカードの小さな線画 */
  function trsCardGlyph(kind, x, y, s, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = Math.max(1.1, 1.3 * fx());
    ctx.lineCap = 'round';
    var i, t, px, py;
    if (kind === 0) {
      /* 高さを測る：直角三角形と角度の弧 */
      ctx.beginPath();
      ctx.moveTo(x - s * 0.78, y + s * 0.52);
      ctx.lineTo(x + s * 0.72, y + s * 0.52);
      ctx.lineTo(x + s * 0.72, y - s * 0.60);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x - s * 0.78, y + s * 0.52, s * 0.34, -Math.PI / 2.3, 0);
      ctx.stroke();
    } else if (kind === 1) {
      /* 動きを分ける：矢印と横・縦の成分 */
      ctx.beginPath();
      ctx.moveTo(x - s * 0.74, y + s * 0.48);
      ctx.lineTo(x + s * 0.5, y - s * 0.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - s * 0.74, y + s * 0.48);
      ctx.lineTo(x + s * 0.5, y + s * 0.48);
      ctx.lineTo(x + s * 0.5, y - s * 0.5);
      ctx.stroke();
    } else {
      /* 波を消す・読む：2本の波 */
      for (i = 0; i < 2; i++) {
        ctx.beginPath();
        ctx.strokeStyle = i === 0 ? C.indigo : C.verm;
        for (var k = 0; k <= 20; k++) {
          t = k / 20;
          px = x - s * 0.84 + t * s * 1.68;
          py = y + (i - 0.5) * s * 0.52 - Math.sin(t * TRS_TAU) * s * 0.27;
          if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function trsCard(x, y, w, h, title, sub, kind, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = 'rgba(34,34,34,0.26)';
    ctx.lineWidth = Math.max(1, 1.1 * fx());
    roundRectPath(x, y, w, h, Math.min(10, w * 0.06));
    ctx.stroke();
    ctx.restore();
    var gs = Math.min(w, h) * 0.20;
    trsCardGlyph(kind, x + w * 0.17, y + h * 0.40, gs, alpha);
    var tsz = Math.max(13, Math.min(trsTitle(), w * 0.16));
    text(title, x + w * 0.32, y + h * 0.36, {
      size: tsz, weight: 700, align: 'left', alpha: alpha, maxWidth: w * 0.64
    });
    text(sub, x + w * 0.32, y + h * 0.68, {
      size: trsNote(), align: 'left', alpha: alpha * 0.9, color: C.light, maxWidth: w * 0.64
    });
  }

  function trs5RecapDraw(a, p) {
    var narrow = W < 620;
    var hb = trsHeading('3つの場面、1つの道具', a * 0.95, H * 0.06);
    var i;
    var titles = ['高さを測る', '動きを分ける', '波を消す・読む'];
    var subs = ['角度 → 長さ', '角度 → 横と縦', '回転 → 波'];
    if (narrow) {
      var cw = W * 0.86, chh = H * 0.145, gap = H * 0.026;
      var y0 = Math.max(hb + H * 0.04, H * 0.26);
      for (i = 0; i < 3; i++) {
        trsCard(W * 0.07, y0 + i * (chh + gap), cw, chh, titles[i], subs[i], i,
          a * trsCue(p, 0.12 + i * 0.18, 0.36 + i * 0.18));
      }
    } else {
      var gapX = W * 0.018;
      var cardW = (W * 0.88 - gapX * 2) / 3;
      var cardH = H * 0.36;
      var cy0 = Math.max(hb + H * 0.04, H * 0.30);
      for (i = 0; i < 3; i++) {
        trsCard(W * 0.06 + i * (cardW + gapX), cy0, cardW, cardH, titles[i], subs[i], i,
          a * trsCue(p, 0.12 + i * 0.18, 0.36 + i * 0.18));
      }
    }
    trsCaption(['山の測量も、ゲームの動きも、騒音を消すイヤホンも、音楽の圧縮も'],
      a * trsCue(p, 0.5, 0.85) * 0.92);
  }

  function trs5CloseDraw(a, p) {
    var narrow = W < 620;
    var f = fx(), as = trsAs();
    var hb = trsHeading('角度と波をつなぐ共通の道具', a * 0.95, H * 0.08);
    var cx = W * (narrow ? 0.24 : 0.20);
    var cy = H * (narrow ? 0.52 : 0.56);
    var R = Math.min(W * (narrow ? 0.15 : 0.09), H * (narrow ? 0.13 : 0.20));
    var x0 = W * (narrow ? 0.46 : 0.40);
    var x1 = Math.min(W * 0.93, trsRight());
    var th = TRS_TAU * (0.10 + 0.78 * easeInOutCubic(trsCue(p, 0.05, 0.95)));
    var px = cx + Math.cos(th) * R;
    var py = cy - Math.sin(th) * R;
    var i, u;

    var circ = [];
    for (i = 0; i <= 48; i++) {
      u = i / 48 * TRS_TAU;
      circ.push([cx + Math.cos(u) * R, cy - Math.sin(u) * R]);
    }
    inkPts(circ, { color: C.light, width: 1.2, jitter: 0.22, seed: 601, alpha: a * 0.8 });
    inkPts([[cx - R * 1.2, cy], [cx + R * 1.2, cy]], {
      color: C.ink, width: 1, jitter: 0.14, seed: 602, alpha: a * 0.4
    });
    inkPts([[cx, cy - R * 1.2], [cx, cy + R * 1.2]], {
      color: C.ink, width: 1, jitter: 0.14, seed: 603, alpha: a * 0.4
    });
    inkPts([[cx, cy], [px, py]], {
      color: C.ink, width: Math.max(1.6, 2.0 * f), jitter: 0.16, seed: 604, alpha: a * 0.9
    });
    inkPts([[px, cy], [px, py]], {
      color: C.verm, width: Math.max(2.0, 2.5 * f), jitter: 0.18, seed: 605, alpha: a
    });
    trsArc(cx, cy, R * 0.36, 0, -th, C.verm, a * 0.85, Math.max(1.3, 1.6 * f));
    trsDot(px, py, Math.max(2.6, 3.2 * f), C.verm, a);

    /* 右：同じ高さの波 */
    inkPts([[x0, cy], [x1, cy]], {
      color: C.ink, width: 1, jitter: 0.14, seed: 606, alpha: a * 0.45
    });
    var pts = trsWavePts(x0, x1, cy, R, function (uu) {
      return Math.sin(TRS_TAU * uu);
    }, clamp((th / TRS_TAU), 0, 1));
    if (pts.length >= 2) {
      inkPts(pts, { color: C.verm, width: Math.max(1.8, 2.2 * f), jitter: 0.2, seed: 607, alpha: a });
    }
    var wx = lerp(x0, x1, clamp(th / TRS_TAU, 0, 1));
    var wy = cy - R * Math.sin(th);
    if (!narrow) {
      inkPts([[px, py], [wx, wy]], {
        color: C.light, width: 1, jitter: 0.1, seed: 608, alpha: a * 0.6, dash: [4, 4]
      });
    }
    trsDot(wx, wy, Math.max(2.4, 3.0 * f), C.verm, a);
    text('0°', x0, cy + R + as * 1.6, { size: as, color: C.light, alpha: a, maxWidth: W * 0.18 });
    text('360°', x1, cy + R + as * 1.6, { size: as, color: C.light, alpha: a, maxWidth: W * 0.18 });

    text(narrow ? '三角関数 ＝ 角度と波の道具' : '三角関数 ＝ 角度と、くり返す波をつなぐ道具',
      W * 0.5, H * (narrow ? 0.79 : 0.80), {
        size: Math.max(16, 13.5 * f), weight: 700, alpha: a * 0.95, maxWidth: W * 0.94
      });
    trsCaption(narrow ? ['詳しい計算は、これから学べば大丈夫']
      : ['詳しい計算の仕方は、これから学べば大丈夫'], a * 0.9);
    if (hb < 0) return;
  }

  function trs5Draw(a) {
    if (a <= 0.01) return;
    var step = S.trs5Step | 0;
    var p = S.trs5P || 0;
    if (step === 0) trs5RecapDraw(a, p);
    else trs5CloseDraw(a, p);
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
    var d = clamp(Math.round(v / 5) * 5, 0, 360);
    S.trsPhase = d;
    if (nValue) nValue.textContent = d + '°';
  }

  function trsAngleText() {
    var th = ((S.trsAng % 360) + 360) % 360;
    return '向き ' + th + '° ／ 横 ' + trsFmt(Math.cos(th * TRS_DEG), 2) +
      ' ／ 縦 ' + trsFmt(Math.sin(th * TRS_DEG), 2);
  }
  function trsPhaseText() {
    var ph = (S.trsPhase | 0);
    var size = 2 * Math.abs(Math.cos(ph * TRS_DEG * 0.5));
    return 'ズレ ' + ph + '° ／ 合成の大きさ ' + trsFmt(size, 2) +
      (Math.abs(ph - 180) <= 5 ? '（音が消えた）' : '');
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
      title: '向きを回して、横と縦の進み方を見よう',
      hint: 'スライダー（または ← → キー）で向きを回すと、横の進み方（cos）と縦の進み方（sin）が入れ替わります。45°でちょうど同じ大きさになります。',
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
      title: '波のズレを動かしてみよう',
      hint: 'スライダー（または ← → キー）で二つ目の波のズレを動かします。180°にすると山と谷がぴったり打ち消し合って、合成した波が真っ平らになります。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: '波のズレ',
        min: 0, max: 360, step: 5,
        get: function () { return (S.trsPhase | 0); },
        set: function (v) { trsSetPhase(v); },
        format: function (v) { return String(Math.round(v)); },
        valueText: function () { return trsPhaseText(); }
      },
      onShow: function () {
        if (nValue) nValue.textContent = (S.trsPhase | 0) + '°';
      },
      readout: function () { trsSyncReadout(); }
    }
  };

  /* ================================================================== */
  /* 13ステップ                                                          */
  /* ================================================================== */
  var STEPS_TRIG_STD = [
    /* ---- Scene 1：三角関数ってざっくり何？ ---- */
    {
      id: 'trs1-def', unit: 'trig_std', scene: 1, dur: 11500, voiceAt: 0.25,
      speech: '三角関数は、ざっくり言うと「角度を、高さや横の長さへ変える」ための道具です。直角三角形は、角度が同じなら大きくしても小さくしても「横と高さの比」が変わりません。だから地上の距離と見上げる角度さえ測れば、登れない木や山の高さも計算できるんです。',
      enter: function () { trs1Enter(0); },
      tick: function (p, ms) { trs1Tick(0, ms); }
    },
    {
      id: 'trs1-wave', unit: 'trig_std', scene: 1, dur: 9500, voiceAt: 0.25,
      speech: 'さらに、円の上をぐるぐる回る点の「高さ」を時間の流れに沿って横に並べると、きれいな波が現れます。角度が回り続けると、くり返す波になるんです。',
      enter: function () { trs1Enter(1); },
      tick: function (p, ms) { trs1Tick(1, ms); }
    },
    {
      id: 'trs1-bridge', unit: 'trig_std', scene: 1, dur: 7500, voiceAt: 0.25,
      speech: '細かい公式を覚えなくても大丈夫。「角度から長さが分かり、回転から波が生まれる」と知っていれば、世の中の活躍が見えてきます。',
      enter: function () { trs1Enter(2); },
      tick: function (p, ms) { trs1Tick(2, ms); }
    },
    /* ---- Scene 2：測れない高さと、ゲームの斜め移動 ---- */
    {
      id: 'trs2-map', unit: 'trig_std', scene: 2, dur: 9500, voiceAt: 0.25,
      speech: '直接歩けない遠い山の位置も、離れた二か所から見る角度を測れば正確に計算できます。これが地図づくりの土台になった三角測量です。',
      enter: function () { trs2Enter(0); },
      tick: function (p, ms) { trs2Tick(0, ms); }
    },
    {
      id: 'trs2-game', unit: 'trig_std', scene: 2, dur: 10500, voiceAt: 0.25,
      speech: 'ゲームのキャラを斜めに動かすとき、右に一、上に一とそのまま進むと、斜めだけ約一・四倍も速くなってしまいます。そこで角度から横と縦の進み方をちょうどよく分けることで、どの向きに歩いてもスピードが一定に保たれているんです。',
      enter: function () { trs2Enter(1); },
      tick: function (p, ms) { trs2Tick(1, ms); }
    },
    {
      id: 'trs2-play', unit: 'trig_std', scene: 2, dur: 7000, voiceAt: 0.25,
      interactive: true, interactiveKind: 'trs_ang',
      speech: 'キャラクターの向きをぐるっと回して、角度に応じて横と縦の進み方がどう入れ替わるか試してみましょう。',
      enter: function () { trs2Enter(2); },
      tick: function (p, ms) { trs2Tick(2, ms); }
    },
    /* ---- Scene 3：音の正体とノイズキャンセリング ---- */
    {
      id: 'trs3-sound', unit: 'trig_std', scene: 3, dur: 10000, voiceAt: 0.25,
      speech: '音の正体は空気の波です。高い音ほど波が細かく、大きな音ほど波の山が高くなります。楽器の豊かな音色も、単純な波を何本も足し合わせてできています。',
      enter: function () { trs3Enter(0); },
      tick: function (p, ms) { trs3Tick(0, ms); }
    },
    {
      id: 'trs3-nc', unit: 'trig_std', scene: 3, dur: 9500, voiceAt: 0.25,
      speech: '二つの波をちょうど半分ずらして重ねると、山と谷がぴったり打ち消し合って音が消えます。外の騒音に逆向きの波をぶつけて消す、ノイズキャンセリングイヤホンの仕組みです。',
      enter: function () { trs3Enter(1); },
      tick: function (p, ms) { trs3Tick(1, ms); }
    },
    {
      id: 'trs3-play', unit: 'trig_std', scene: 3, dur: 7000, voiceAt: 0.25,
      interactive: true, interactiveKind: 'trs_phase',
      speech: '二つ目の波のズレを動かして、ちょうど百八十度ずれた瞬間に波が真っ平らになって音が消える様子を確かめてみましょう。',
      enter: function () { trs3Enter(2); },
      tick: function (p, ms) { trs3Tick(2, ms); }
    },
    /* ---- Scene 4：音楽の圧縮と、くり返す自然のリズム ---- */
    {
      id: 'trs4-mp3', unit: 'trig_std', scene: 4, dur: 10000, voiceAt: 0.25,
      speech: '音楽を軽くする圧縮技術では、どんな複雑な音の波も単純な波の足し算に分解し、人の耳に聞こえない細かい波を省いてデータ量をぐっと減らしています。',
      enter: function () { trs4Enter(0); },
      tick: function (p, ms) { trs4Tick(0, ms); }
    },
    {
      id: 'trs4-nature', unit: 'trig_std', scene: 4, dur: 9500, voiceAt: 0.25,
      speech: '波は音だけではありません。海の潮の満ち引き、季節の気温、家庭のコンセントに届く交流の電気まで、くり返す自然や社会のリズムはみんな三角関数の波で予測できるんです。',
      enter: function () { trs4Enter(1); },
      tick: function (p, ms) { trs4Tick(1, ms); }
    },
    /* ---- Scene 5：まとめ ---- */
    {
      id: 'trs5-recap', unit: 'trig_std', scene: 5, dur: 9500, voiceAt: 0.25,
      speech: '山の測量やゲームの動きも、騒音を消すイヤホンも、音楽の圧縮や自然のリズムも。すべて角度と波をつなぐ三角関数の力でした。',
      enter: function () { trs5Enter(0); },
      tick: function (p, ms) { trs5Tick(0, ms); }
    },
    {
      id: 'trs5-close', unit: 'trig_std', scene: 5, dur: 7500, voiceAt: 0.25,
      speech: '詳しい計算の仕方はこれから学べば大丈夫。三角関数は、角度とくり返す波の世界を読み解くための道具です。',
      enter: function () { trs5Enter(1); },
      tick: function (p, ms) { trs5Tick(1, ms); }
    }
  ];

  /* ================================================================== */
  /* 高校数学メモ（シーンごとに平易なひとこと）                            */
  /* ================================================================== */
  var TRS_MATH_NOTES = {
    1: {
      title: '三角比の定義と測量',
      eqs: 'sin θ = 高さ / 斜め ／ cos θ = 横 / 斜め\n高さ = 距離 × tan θ\n（例：20 m 先から 30° 見上げると 20 × 0.577 ≒ 11.5 m）',
      body: '角度が同じなら、直角三角形の大きさが変わっても辺の比は変わりません。だから離れた距離と角度だけで高さが求まります。'
    },
    2: {
      title: '単位円とサイン波',
      eqs: '円周上の点：(cos θ, sin θ)\nsin²θ + cos²θ = 1\ny = A sin(ωt + φ)（A：振幅、ω：速さ、φ：ズレ）',
      body: '円運動を横から見ると、そのまま周期的な波（サイン波）になります。回り続ける限り、波はくり返します。'
    },
    3: {
      title: '波の重ね合わせ（干渉）',
      eqs: 'sin θ + sin(θ + 180°) = sin θ − sin θ = 0\n2つの波の合成の大きさ = 2|cos(ズレ/2)|',
      body: '位相がちょうど180°ズレた波を足すと完全に打ち消し合います。これがノイズキャンセリングの原理です。'
    },
    4: {
      title: 'フーリエ分解と周期',
      eqs: 'f(t) = Σ (aₙ cos nωt + bₙ sin nωt)\n周期 T の波は、振動数 1/T ごとのサイン波の和で表せる',
      body: 'どんな複雑な音や電波も、異なる周波数のサイン波・コサイン波の足し算で表せます。'
    },
    5: {
      title: '角度と波をつなぐ公式',
      eqs: '成分分解：(vx, vy) = (v cos θ, v sin θ)\n加法定理：sin(α + β) = sin α cos β + cos α sin β',
      body: '「角度から長さ」「回転から波」の2つの見方が、三角関数のいちばん実用的な使い道です。'
    }
  };

  /* ================================================================== */
  /* ミッション（体験のお題）                                             */
  /* ================================================================== */
  var TRS_MISSION_GOALS = {
    trs_ang: {
      goal: 'お題：向きを動かして、横の進み方と縦の進み方が同じになる角度を探そう',
      clearText: 'クリア！45°（または225°）で横と縦の速さが同じになった！',
      check: function () {
        var d = ((S.trsAng % 360) + 360) % 360;
        return Math.abs(d - 45) <= 5 || Math.abs(d - 225) <= 5;
      }
    },
    trs_phase: {
      goal: 'お題：二つ目の波のズレを動かして、合成した波が真っ平ら（音が消える）角度を探そう',
      clearText: 'クリア！180°で山と谷がぴったり打ち消し合った！',
      check: function () {
        return Math.abs((S.trsPhase | 0) - 180) <= 5;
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
      1: '三角関数ってざっくり何？',
      2: '測れない高さと、ゲームの斜め移動',
      3: '音の正体とノイズキャンセリング',
      4: '音楽の圧縮と、くり返す自然のリズム',
      5: 'まとめ：角度と波をつなぐ共通の道具'
    },
    total: 5,
    endTitle: '角度を長さに変え、くり返す波を表す',
    endText: '山の測量やゲームの動きも、騒音を消すイヤホンも、音楽の圧縮や自然のリズムも。すべて角度と波をつなぐ三角関数の力でした。',
    canvasLabel: '紙に描いた手描き風のアニメーション。木の高さと見上げる角度、回る円と横に伸びるサイン波、2地点の角度から決まる三角測量、ゲームキャラの斜め移動と横・縦の成分、音の波の大小と高低、逆向きの波による打ち消し、複雑な波の分解、潮・気温・電気の波、まとめの3枚のカードを5つのシーンで表示します。',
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
    },
    resetState: function () { trsResetAll(); },
    resetStep: function (st) { trsResetStep(st); },
    alphas: [
      ['trs1A', 'trs1AT'], ['trs2A', 'trs2AT'], ['trs3A', 'trs3AT'],
      ['trs4A', 'trs4AT'], ['trs5A', 'trs5AT']
    ]
  });
}());
