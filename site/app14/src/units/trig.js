/* ================================================================== */
/* 単元4「三角比・三角関数 — 距離を測り、波を描く」                     */
/*   src/units/trig.js                                                  */
/*   build.mjs が template.html の IIFE 内（registerExternalUnit の位置） */
/*   へ結合する独立した断片。外側とは registerExternalUnit だけでつながる。 */
/*   数値モデル・セリフ・dur / voiceAt は 4_ai.md（設計書）を正とする。   */
/* ================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------ */
  /* 音声の実測長（round(ファイルサイズ / 12) - 60 ms）                    */
  /*   audio/nemo/tr*.mp3 のサイズから算出。作り直したらここを更新する。   */
  /* ------------------------------------------------------------------ */
  var TR_AUDIO = {
    'tr1-tree': 9528, 'tr1-ratio': 14904, 'tr1-calc': 5592,
    'tr1-survey': 22488, 'tr1-roof': 20688,
    'tr2-circle': 14688, 'tr2-wave': 9120, 'tr2-play': 6288, 'tr2-params': 8040,
    'tr3-sound': 9912, 'tr3-synth': 6240, 'tr3-play': 16128, 'tr3-nc': 9960,
    'tr4-move': 15312, 'tr4-play': 6384, 'tr4-rot': 22272, 'tr4-light': 30768,
    'tr5-fourier': 20640, 'tr5-spectrum': 20856, 'tr5-nature': 16464,
    'tr6-recap': 12504, 'tr6-kinds-1': 17280, 'tr6-kinds-2': 10104,
    'tr6-many': 30912, 'tr6-close': 10344
  };

  /* 各ステップの設計尺（tick の進み具合を ms から決めるための定数） */
  var TR1_DUR = [10100, 15500, 6200, 23100, 21300];
  var TR2_DUR = [15400, 9700, 6900, 8600];
  var TR3_DUR = [10500, 6800, 16700, 10600];
  var TR4_DUR = [15900, 7000, 22900, 31400];
  var TR5_DUR = [21200, 21500, 17100];

  var DEG = Math.PI / 180;
  var TAU = Math.PI * 2;

  /* ------------------------------------------------------------------ */
  /* 小道具（手描き風の共通部品）                                          */
  /* ------------------------------------------------------------------ */
  function trF() { return fx(); }
  /* 文字サイズ（動画で読める大きさを優先。狭幅でも下限を守る）
     - 軸ラベル・注記 : 1280 で 11px 以上 / 狭幅 9.5px 以上
     - 数値・式       : 1280 で 14px 以上 / 狭幅 11px 以上
     - 見出し・結論   : 1280 で 16px 以上（狭幅は入る範囲で最大化） */
  function trAxisSize() { return Math.max(9.5, 9.7 * trF()); }
  function trNumSize() { return Math.max(11, 11.9 * trF()); }
  /* 見出しは 1280 で 16px。狭幅でも入る範囲で最大化し、縮めて逃げない */
  function trHeadSize(txt) {
    var base = Math.max(12, 13.6 * trF());
    if (!txt) return base;
    var fit = (W * 0.94) / Math.max(1, String(txt).length) * 0.96;
    return Math.max(11.5, Math.min(16, Math.min(base + 4, fit)));
  }
  function trLineW() { return Math.max(1.3, 1.45 * trF()); }
  /* 右下のフローティング再生ボタンに掛からない右端 */
  function trRightLimit() { return W - (W < 620 ? 54 : 58); }
  function trCue(p, a, b) { return clamp((p - a) / ((b - a) || 1), 0, 1); }
  function trPct(v) { return Math.round(clamp(v, 0, 1) * 100); }
  function trFmt(v, n) { return v.toFixed(n == null ? 1 : n); }

  /* 円弧（角度はラジアン・画面座標） */
  function trArc(cx, cy, r, a0, a1, color, alpha, width) {
    if (alpha <= 0.01 || r <= 0.5) return;
    var pts = [], N = Math.max(8, Math.round(Math.abs(a1 - a0) / 0.12)), i, t;
    for (i = 0; i <= N; i++) {
      t = a0 + (a1 - a0) * i / N;
      pts.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]);
    }
    inkPts(pts, {
      color: color || C.verm, width: width == null ? trLineW() : width,
      jitter: 0.22, seed: 77, alpha: alpha
    });
  }

  /* 角度の目盛り付き円弧＋ラベル（dx/dy で線から逃がせる） */
  function trAngleMark(cx, cy, r, a0, a1, label, alpha, color, dx, dy) {
    trArc(cx, cy, r, a0, a1, color || C.verm, alpha);
    var mid = (a0 + a1) / 2;
    text(label, cx + Math.cos(mid) * r * 1.42 + (dx || 0), cy + Math.sin(mid) * r * 1.42 + (dy || 0), {
      size: trAxisSize(), color: color || C.verm, alpha: alpha, weight: 700,
      maxWidth: W * 0.4
    });
  }

  /* 地面（線＋細い影） */
  function trGround(y, x0, x1, alpha, seed) {
    inkPts([[x0, y], [x1, y]], {
      color: C.ink, width: trLineW(), jitter: 0.3, seed: seed || 11, alpha: alpha
    });
    var i, x, n = Math.max(8, Math.round(W / 40));
    for (i = 0; i < n; i++) {
      x = x0 + (x1 - x0) * (i + 0.5) / n;
      inkPts([[x, y], [x - W * 0.008, y + H * 0.02]], {
        color: C.ink, width: 1, jitter: 0.2, seed: 30 + i, alpha: alpha * 0.42
      });
    }
  }

  /* 縦線・横線の寸法線（両端の短い縦棒つき） */
  function trDimH(x0, x1, y, color, alpha) {
    inkPts([[x0, y], [x1, y]], {
      color: color, width: Math.max(1.1, 1.25 * trF()), jitter: 0.2, seed: 61, alpha: alpha
    });
    inkPts([[x0, y - H * 0.018], [x0, y + H * 0.018]], {
      color: color, width: 1.1, jitter: 0.1, seed: 62, alpha: alpha
    });
    inkPts([[x1, y - H * 0.018], [x1, y + H * 0.018]], {
      color: color, width: 1.1, jitter: 0.1, seed: 63, alpha: alpha
    });
  }

  /* 波の列（t: 0..2 を x0..x1 へ、y は row） */
  function trWavePts(x0, x1, y, amp, fn, frac) {
    var N = 96, pts = [], i, u;
    var f = frac == null ? 1 : clamp(frac, 0, 1);
    for (i = 0; i <= N; i++) {
      u = i / N;
      if (u > f) break;
      pts.push([lerp(x0, x1, u), y - amp * fn(u * 2)]);
    }
    if (f >= 1) {
      pts = [];
      for (i = 0; i <= N; i++) {
        u = i / N;
        pts.push([lerp(x0, x1, u), y - amp * fn(u * 2)]);
      }
    }
    return pts;
  }

  /* 正弦（振幅・周波数・位相は度） */
  function trSin(t, amp, freq, phaseDeg) {
    return (amp == null ? 1 : amp) * Math.sin(TAU * (freq == null ? 1 : freq) * t + (phaseDeg || 0) * DEG);
  }

  /* 見出し（広い画面は1行、狭幅は渡した行に分ける。16px を上限に、
     入る範囲で最大化する＝文字を縮めて逃げない） */
  function trHeading(lines, alpha, yTop) {
    var narrow = W < 620;
    var arr = narrow ? lines : [lines.join('')];
    var maxLen = 0, i, s;
    for (i = 0; i < arr.length; i++) maxLen = Math.max(maxLen, arr[i].length);
    s = Math.min(16, Math.max(12, (W * 0.94) / Math.max(1, maxLen) * 0.96));
    var y = yTop == null ? H * 0.045 : yTop;
    for (i = 0; i < arr.length; i++) {
      text(arr[i], W / 2, y + s * 0.7 + i * s * 1.35, {
        size: s, weight: 700, alpha: alpha, maxWidth: W * 0.94
      });
    }
    return y + s * 1.35 * arr.length;
  }

  /* 行を重ねて描く（行間は文字サイズから決めるので、大きい文字でも重ならない） */
  function trStack(items, alpha, yTop) {
    var y = yTop == null ? H * 0.10 : yTop;
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      var s = it.size == null ? trNumSize() : it.size;
      text(it.text, W / 2, y + s * 0.62, {
        size: s, weight: it.weight || 700, color: it.color || C.ink,
        alpha: alpha * (it.alpha == null ? 1 : it.alpha), maxWidth: W * 0.94
      });
      y += s * 1.5;
    }
    return y;
  }

  /* 上部の数値帯（trStack の薄いラッパ。lines は文字列でも {text,size} でもよい） */
  function trValueStrip(lines, alpha, yTop) {
    var items = [], i;
    for (i = 0; i < lines.length; i++) {
      items.push(typeof lines[i] === 'string' ? { text: lines[i] } : lines[i]);
    }
    return trStack(items, alpha, yTop);
  }

  /* 図の下の注記（1〜2行。狭幅では2行に分ける） */
  function trCaption(lines, alpha, color) {
    var s = trNumSize();
    var y = H * 0.90 - (lines.length - 1) * s * 1.5;
    for (var i = 0; i < lines.length; i++) {
      text(lines[i], W / 2, y + i * s * 1.5, {
        size: s, alpha: alpha, color: color || C.ink, maxWidth: W * 0.94
      });
    }
  }

  /* ================================================================== */
  /* 状態のリセット（tr 接頭辞のフィールドだけを触る）                     */
  /* ================================================================== */
  function tr1Reset() {
    S.tr1Step = 0; S.tr1Ms = 0; S.tr1P = 0;
  }
  function tr2Reset() {
    S.tr2Step = 0; S.tr2Ms = 0; S.tr2P = 0;
    S.tr2Theta = 30;
  }
  function tr3Reset() {
    S.tr3Step = 0; S.tr3Ms = 0; S.tr3P = 0;
    S.tr3Delta = 0;
  }
  function tr4Reset() {
    S.tr4Step = 0; S.tr4Ms = 0; S.tr4P = 0;
    S.tr4Theta = 35;
  }
  function tr5Reset() {
    S.tr5Step = 0; S.tr5Ms = 0; S.tr5P = 0;
  }
  function tr6Reset() {
    S.tr6 = {
      step: 0, ms: 0,
      dot: [0, 0, 0, 0, 0, 0], cur: -1,
      typeOn: [0, 0, 0, 0, 0], typeLit: [1, 1, 1, 1, 1],
      ex: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      exLit: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      baseA: 1, kindsA: 0, gridA: 0, closeA: 0, tan: 0
    };
  }

  function trResetAll() {
    S.tr1A = 0; S.tr1AT = 0; S.tr2A = 0; S.tr2AT = 0;
    S.tr3A = 0; S.tr3AT = 0; S.tr4A = 0; S.tr4AT = 0;
    S.tr5A = 0; S.tr5AT = 0; S.tr6A = 0; S.tr6AT = 0;
    tr1Reset();
    tr2Reset();
    tr3Reset();
    tr4Reset();
    tr5Reset();
    tr6Reset();
  }

  /* ステップ移動時：他単元の絵を落とし、該当シーンだけを立てる */
  function trResetStep(st) {
    var n = st.scene;
    S.tr1AT = (n === 1) ? 1 : 0;
    S.tr2AT = (n === 2) ? 1 : 0;
    S.tr3AT = (n === 3) ? 1 : 0;
    S.tr4AT = (n === 4) ? 1 : 0;
    S.tr5AT = (n === 5) ? 1 : 0;
    S.tr6AT = (n === 6) ? 1 : 0;
    /* 他単元（微分・積分・二次関数）のアルファも落とす（残像防止） */
    S.carAT = 0; S.graphAT = 0; S.parAT = 0; S.meterAT = 0;
    S.secAT = 0; S.limitAT = 0; S.pAT = 0; S.qAT = 0;
    S.s3AT = 0; S.s4AT = 0; S.s5AT = 0; S.s6AT = 0;
    S.iScene = 0;
    S.i1AT = 0; S.i2AT = 0; S.i3AT = 0; S.i4AT = 0; S.i5AT = 0; S.i6AT = 0;
    S.q1AT = 0; S.q2AT = 0; S.q3AT = 0; S.q4AT = 0; S.q5AT = 0; S.q6AT = 0;
    /* シーン別の派生値はステップの enter が即時確定する */
    tr1Reset();
    tr2Reset();
    tr3Reset();
    tr4Reset();
    tr5Reset();
    tr6Reset();
  }

  /* ================================================================== */
  /* Scene 1：届かない高さを測る（直角三角形の比）                         */
  /* ================================================================== */
  /* シーン別のアルファは、どのステップの enter でも「全シーン分」を決め直す。
     （シークは前のステップを enter で再生し直すため、ここで全体を決めないと
      前のシーンの絵が残ったまま重なる） */
  function trEnter(n) {
    S.tr1AT = (n === 1) ? 1 : 0;
    S.tr2AT = (n === 2) ? 1 : 0;
    S.tr3AT = (n === 3) ? 1 : 0;
    S.tr4AT = (n === 4) ? 1 : 0;
    S.tr5AT = (n === 5) ? 1 : 0;
    S.tr6AT = (n === 6) ? 1 : 0;
  }
  function tr1Enter(step) {
    trEnter(1);
    tr1Reset();
    S.tr1Step = step;
    S.tr1P = 0;
  }
  function tr1Tick(step, ms) {
    S.tr1Step = step;
    S.tr1Ms = ms;
    S.tr1P = clamp(ms / TR1_DUR[step], 0, 1);
  }

  function tr1Geo() {
    var narrow = W < 620;
    var gy = H * (narrow ? 0.82 : 0.79);
    var ox = W * (narrow ? 0.14 : 0.15);
    var tx = W * (narrow ? 0.63 : 0.67);
    return {
      narrow: narrow, gy: gy, ox: ox, tx: tx,
      eyeY: gy - H * 0.155, D: tx - ox
    };
  }
  /* 木（幹・枝・樹冠）。topY まで伸びる */
  function tr1Tree(x, gy, topY, a, seed) {
    var f = trF();
    if (a <= 0.01 || gy - topY < 3) return;
    var tw = Math.max(2.4, 4.2 * f);
    inkPts([[x, gy], [x, topY + (gy - topY) * 0.16]], {
      color: C.ink, width: tw, jitter: 0.3, seed: seed, alpha: a
    });
    /* 枝 */
    var by = topY + (gy - topY) * 0.42;
    inkPts([[x, by], [x - (gy - topY) * 0.10, by - (gy - topY) * 0.10]], {
      color: C.ink, width: Math.max(1.2, 1.6 * f), jitter: 0.25, seed: seed + 1, alpha: a * 0.9
    });
    inkPts([[x, by + (gy - topY) * 0.12], [x + (gy - topY) * 0.09, by + (gy - topY) * 0.02]], {
      color: C.ink, width: Math.max(1.2, 1.6 * f), jitter: 0.25, seed: seed + 2, alpha: a * 0.9
    });
    /* 樹冠：3つの弧を重ねる */
    var cy = topY + (gy - topY) * 0.17;
    var r = Math.max(9, (gy - topY) * 0.21);
    trArc(x - r * 0.62, cy + r * 0.22, r * 0.86, Math.PI * 0.12, Math.PI * 1.86, C.ink, a, Math.max(1.4, 1.7 * f));
    trArc(x + r * 0.62, cy + r * 0.22, r * 0.86, Math.PI * 1.14, Math.PI * 2.88, C.ink, a, Math.max(1.4, 1.7 * f));
    trArc(x, cy - r * 0.30, r * 0.95, Math.PI * 0.96, Math.PI * 2.06, C.ink, a, Math.max(1.4, 1.7 * f));
  }
  /* 観測する人（棒人間） */
  function tr1Person(x, gy, a) {
    var f = trF();
    var hh = Math.max(11, H * 0.095);
    var w = Math.max(1.4, 1.7 * f);
    inkPts([[x, gy], [x, gy - hh]], { color: C.ink, width: w, jitter: 0.25, seed: 71, alpha: a });
    inkPts([[x, gy - hh * 0.42], [x - hh * 0.30, gy - hh * 0.02]], {
      color: C.ink, width: w, jitter: 0.2, seed: 72, alpha: a
    });
    inkPts([[x, gy - hh * 0.42], [x + hh * 0.24, gy]], {
      color: C.ink, width: w, jitter: 0.2, seed: 73, alpha: a
    });
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = C.ink;
    ctx.beginPath();
    ctx.arc(x, gy - hh - Math.max(2.6, hh * 0.15), Math.max(2.6, hh * 0.15), 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  function tr1Draw(a) {
    if (a <= 0.01) return;
    var step = S.tr1Step | 0;
    var p = S.tr1P || 0;
    var g = tr1Geo();
    var f = trF();
    var as = trAxisSize();
    var i, x, y;

    /* 地面はどのステップでも共通（三角測量だけは平面図なので地面を描かない） */
    if (step !== 3) trGround(g.gy, W * 0.04, W * 0.96, a * trCue(p, 0, 0.06), 101);

    if (step === 0) {
      var rv1 = trCue(p, 0.04, 0.30);          /* 木 */
      var rv2 = trCue(p, 0.30, 0.52);          /* 距離 20m */
      var rv3 = trCue(p, 0.52, 0.76);          /* 視線と角度 */
      var rv4 = trCue(p, 0.76, 0.98);          /* 高さ h = ? */
      var th = 30;
      var topY = g.gy - Math.tan(th * DEG) * g.D * 0.95 * rv1;
      tr1Person(g.ox, g.gy, a);
      tr1Tree(g.tx, g.gy, topY, a);
      /* 水平距離 20m */
      if (rv2 > 0.01) {
        trDimH(g.ox, g.ox + g.D * rv2, g.gy + H * 0.055, C.indigo, a * rv2);
        text('20 m', g.ox + g.D * rv2 * 0.5, g.gy + H * 0.055 + as * 1.25,
          { size: trNumSize(), color: C.indigo, alpha: a * rv2, weight: 700 });
      }
      /* 視線と角度 */
      var fullTop = g.gy - Math.tan(th * DEG) * g.D * 0.95;
      if (rv3 > 0.01) {
        var ex = lerp(g.ox, g.tx, rv3), ey = lerp(g.eyeY, fullTop, rv3);
        inkPts([[g.ox, g.eyeY], [ex, ey]], {
          color: C.verm, width: Math.max(1.2, 1.5 * f), jitter: 0.25, seed: 81,
          alpha: a * rv3, dash: [5, 4]
        });
        trAngleMark(g.ox, g.eyeY, Math.max(14, Math.min(g.D * 0.10, H * 0.08)), 0, -th * DEG,
          '', a * rv3);
        /* 角度の文字は視線の途中の上側へ（人や寸法線に掛けない） */
        var lpx = g.ox + g.D * 0.30;
        var lpy = g.eyeY - g.D * 0.30 * Math.tan(th * DEG) - trAxisSize() * 1.25;
        text('\u03B8 = 30\u00B0', lpx, lpy, {
          size: trNumSize(), color: C.verm, alpha: a * rv3, weight: 700, maxWidth: W * 0.3
        });
      }
      if (rv4 > 0.01) {
        text('高さ h = ?', g.tx - W * 0.022, fullTop - as * 1.6, {
          size: trNumSize(), align: 'right', color: C.verm, alpha: a * rv4, weight: 700,
          maxWidth: W * 0.34
        });
      }
      trValueStrip(['離れた距離と、見上げる角度から高さを測る'], a * 0.82, H * 0.075);

    } else if (step === 1) {
      /* 相似な直角三角形を 1→2→3 倍に重ね、sin・cos・tan の3つの比を示す */
      var O = [W * (g.narrow ? 0.08 : 0.10), H * (g.narrow ? 0.80 : 0.80)];
      var u = Math.min(W * (g.narrow ? 0.115 : 0.11), H * 0.145);
      var k = Math.tan(35 * DEG);
      var grow = trCue(p, 0.03, 0.45);
      var labA = trCue(p, 0.28, 0.56);
      var defA = trCue(p, 0.46, 0.78);
      for (i = 3; i >= 1; i--) {
        var rv = clamp(grow * 3 - (i - 1), 0, 1);
        if (rv <= 0.01) continue;
        var bx = O[0] + u * i * rv, hy = O[1] - u * i * rv * k;
        inkPts([[O[0], O[1]], [bx, O[1]]], {
          color: C.ink, width: i === 3 ? Math.max(1.8, 2.2 * f) : trLineW(), jitter: 0.25, seed: 120 + i, alpha: a * (i === 3 ? 1 : 0.55)
        });
        inkPts([[bx, O[1]], [bx, hy]], {
          color: C.verm, width: i === 3 ? Math.max(1.9, 2.4 * f) : Math.max(1.3, 1.5 * f), jitter: 0.25, seed: 130 + i, alpha: a * (i === 3 ? 1 : 0.55)
        });
        inkPts([[O[0], O[1]], [bx, hy]], {
          color: C.indigo, width: i === 3 ? Math.max(1.8, 2.2 * f) : Math.max(1.2, 1.5 * f), jitter: 0.25, seed: 140 + i, alpha: a * (i === 3 ? 1 : 0.55)
        });
        /* 直角の印（右下の角 (bx, O[1]) から内側へ小さな L 字） */
        var m = Math.max(4, Math.min(u * i * 0.16, 10));
        inkPts([[bx - m, O[1]], [bx - m, O[1] - m], [bx, O[1] - m]], {
          color: C.ink, width: 1.1, jitter: 0.1, seed: 150 + i, alpha: a * (i === 3 ? 0.75 : 0.4)
        });
        if (labA > 0.01 && i < 3) {
          text(i + '倍', bx, O[1] + as * 1.45, {
            size: as, color: C.light, alpha: a * labA * 0.85, maxWidth: W * 0.14
          });
        }
      }
      /* 一番大きい三角形（3倍）に辺の名前を添える */
      var bx3 = O[0] + u * 3, hy3 = O[1] - u * 3 * k;
      if (labA > 0.01) {
        text('底辺', (O[0] + bx3) / 2, O[1] + as * 1.65, {
          size: trNumSize(), color: C.ink, alpha: a * labA, weight: 700, maxWidth: W * 0.2
        });
        text('高さ', bx3 + as * 0.55, (O[1] + hy3) / 2, {
          size: trNumSize(), align: 'left', color: C.verm, alpha: a * labA, weight: 700, maxWidth: W * 0.18
        });
        text('斜め', (O[0] + bx3) / 2 - as * 1.4, (O[1] + hy3) / 2 - as * 1.1, {
          size: trNumSize(), align: 'right', color: C.indigo, alpha: a * labA, weight: 700, maxWidth: W * 0.2
        });
      }
      /* 35° の角 */
      trAngleMark(O[0], O[1], Math.max(14, u * 0.88), 0, -35 * DEG, '35\u00B0', a * clamp(grow * 2, 0, 1));
      /* 見出し */
      trHeading(['角度が同じなら、大きさに関わらず', '辺の比は変わらない'], a * clamp(grow * 2, 0, 1), H * 0.045);
      /* 3つの定義（sin・cos・tan）を見やすく並べる */
      if (defA > 0.01) {
        var defs = [
          { txt: 'sin ＝ 高さ ÷ 斜め', col: C.verm },
          { txt: 'cos ＝ 底辺 ÷ 斜め', col: C.indigo },
          { txt: 'tan ＝ 高さ ÷ 底辺', col: C.ink }
        ];
        if (g.narrow) {
          var dyN = H * 0.23;
          for (i = 0; i < 3; i++) {
            var aDi = a * clamp(defA * 3 - i * 0.65, 0, 1);
            text(defs[i].txt, W * 0.94, dyN + i * (trNumSize() * 1.65), {
              size: trNumSize(), align: 'right', color: defs[i].col, weight: 700, alpha: aDi, maxWidth: W * 0.56
            });
          }
        } else {
          var rxD = W * 0.60, ryD = H * 0.36;
          for (i = 0; i < 3; i++) {
            var aDi2 = a * clamp(defA * 3 - i * 0.65, 0, 1);
            text(defs[i].txt, rxD, ryD + i * (trNumSize() * 2.15), {
              size: trNumSize() + 1, align: 'left', color: defs[i].col, weight: 700, alpha: aDi2, maxWidth: W * 0.36
            });
          }
        }
      }

    } else if (step === 2) {
      /* 20 × tan30° ≈ 11.5 m：計算で高さが確定する */
      var th2 = 30;
      var topY2 = g.gy - Math.tan(th2 * DEG) * g.D * 0.95;
      var cardA = trCue(p, 0.05, 0.3);
      var confA = trCue(p, 0.35, 0.62);
      tr1Person(g.ox, g.gy, a);
      tr1Tree(g.tx, g.gy, topY2, a);
      trDimH(g.ox, g.tx, g.gy + H * 0.055, C.indigo, a * 0.9);
      text('20 m', (g.ox + g.tx) / 2, g.gy + H * 0.055 + as * 1.25,
        { size: trNumSize(), color: C.indigo, alpha: a * 0.9, weight: 700 });
      trArc(g.ox, g.eyeY, Math.max(14, Math.min(g.D * 0.10, H * 0.08)), 0, -30 * DEG, C.verm, a * 0.7);
      text('\u03B8 = 30\u00B0', g.ox + g.D * 0.30,
        g.eyeY - g.D * 0.30 * Math.tan(30 * DEG) - trAxisSize() * 1.25, {
          size: trNumSize(), color: C.verm, alpha: a * 0.8, weight: 700, maxWidth: W * 0.3
        });
      /* 視線 */
      inkPts([[g.ox, g.eyeY], [g.tx, topY2]], {
        color: C.verm, width: Math.max(1.1, 1.3 * f), jitter: 0.2, seed: 91, alpha: a * 0.55, dash: [5, 4]
      });
      if (cardA > 0.01) {
        pill(['h = 20 \u00D7 tan 30\u00B0', '\u2248 20 \u00D7 0.577 = 11.5 m'],
          W * 0.5, H * 0.15, {
            size: trNumSize() + 0.4, alpha: a * cardA, maxW: W * 0.84,
            border: 'rgba(43,91,132,.35)'
          });
      }
      if (confA > 0.01) {
        /* 確定した高さを朱の寸法線で示す（樹冠に掛からないよう右へ逃がす） */
        var rcan = Math.max(9, (g.gy - topY2) * 0.21);
        var hx = g.tx + rcan + Math.max(8, W * 0.014);
        inkPts([[hx, g.gy], [hx, topY2]], {
          color: C.verm, width: Math.max(1.3, 1.6 * f), jitter: 0.2, seed: 95, alpha: a * confA * 0.9
        });
        inkPts([[hx - as * 0.45, g.gy], [hx + as * 0.45, g.gy]], {
          color: C.verm, width: 1.2, jitter: 0.1, seed: 96, alpha: a * confA * 0.9
        });
        inkPts([[hx - as * 0.45, topY2], [hx + as * 0.45, topY2]], {
          color: C.verm, width: 1.2, jitter: 0.1, seed: 97, alpha: a * confA * 0.9
        });
        ctx.save();
        ctx.globalAlpha = a * confA;
        ctx.fillStyle = C.verm;
        ctx.beginPath();
        ctx.arc(g.tx, topY2, Math.max(2.4, 3.2 * f), 0, TAU);
        ctx.fill();
        ctx.restore();
        text('11.5 m', hx + as * 0.55, (g.gy + topY2) / 2, {
          size: trNumSize(), align: 'left', color: C.verm, weight: 700,
          alpha: a * confA, maxWidth: W * 0.22
        });
      }
      trValueStrip(['登らなくても、地上の 2 つから高さが分かる'], a * 0.82, H * 0.055);

    } else if (step === 3) {
      /* 三角測量：基準線 A–B と両端の角で1つ目の三角形（山A）が確定し、網を広げる */
      var A = [W * 0.13, H * 0.84], B = [W * 0.52, H * 0.90], Cc = [W * 0.88, H * 0.78];
      var P = [W * 0.36, H * (g.narrow ? 0.37 : 0.29)];
      var Q = [W * 0.72, H * (g.narrow ? 0.48 : 0.40)];
      var rvBase = trCue(p, 0.02, 0.18);       /* 基準線 A–B（距離が既知） */
      var rvTri1 = trCue(p, 0.16, 0.46);       /* 両端の角と山Aへの線 */
      var rvNet = trCue(p, 0.48, 0.78);        /* 2つ目以降の三角形の網 */
      var lab = trCue(p, 0.34, 0.62);
      var note = trCue(p, 0.66, 0.94);

      /* 基準線 A–B（朱で強調） */
      if (rvBase > 0.01) {
        inkPts([A, [lerp(A[0], B[0], rvBase), lerp(A[1], B[1], rvBase)]], {
          color: C.verm, width: Math.max(2.2, 2.8 * f), jitter: 0.22, seed: 160, alpha: a * 0.95
        });
        text('A–B（距離が既知）', (A[0] + B[0]) / 2 - as * 0.6, (A[1] + B[1]) / 2 + as * 1.45, {
          size: as, color: C.verm, weight: 700, alpha: a * rvBase, maxWidth: W * 0.45
        });
      }

      /* 1つ目の三角形：A→P と B→P を朱寄りで描き、両端の角を朱で強調 */
      if (rvTri1 > 0.01) {
        var rAP = clamp(rvTri1 * 1.4, 0, 1);
        var rBP = clamp(rvTri1 * 1.4 - 0.35, 0, 1);
        inkPts([A, [lerp(A[0], P[0], rAP), lerp(A[1], P[1], rAP)]], {
          color: C.verm, width: Math.max(1.5, 1.9 * f), jitter: 0.25, seed: 161, alpha: a * 0.88
        });
        if (rBP > 0.01) {
          inkPts([B, [lerp(B[0], P[0], rBP), lerp(B[1], P[1], rBP)]], {
            color: C.verm, width: Math.max(1.5, 1.9 * f), jitter: 0.25, seed: 162, alpha: a * 0.88
          });
        }
        /* 両端の角度（∠PAB と ∠PBA）を朱の弧で強調 */
        var angAB = Math.atan2(B[1] - A[1], B[0] - A[0]);
        var angAP = Math.atan2(P[1] - A[1], P[0] - A[0]);
        trAngleMark(A[0], A[1], Math.max(16, W * 0.036), angAB, angAP,
          '角A', a * rAP, C.verm, as * 0.4, -as * 0.2);
        var angBA = Math.atan2(A[1] - B[1], A[0] - B[0]);
        var angBP = Math.atan2(P[1] - B[1], P[0] - B[0]);
        if (rBP > 0.01) {
          trAngleMark(B[0], B[1], Math.max(16, W * 0.036), angBP, angBA,
            '角B', a * rBP, C.verm, -as * 0.5, -as * 0.3);
        }
      }

      /* 2つ目以降の三角形の網（墨でつなげて地図を作る） */
      var netLines = [[B, Q], [Cc, Q], [B, Cc], [P, Q], [Cc, P]];
      if (rvNet > 0.01) {
        for (i = 0; i < netLines.length; i++) {
          var rvL = clamp(rvNet * netLines.length - i, 0, 1);
          if (rvL <= 0.01) continue;
          inkPts([netLines[i][0], [lerp(netLines[i][0][0], netLines[i][1][0], rvL), lerp(netLines[i][0][1], netLines[i][1][1], rvL)]], {
            color: C.ink, width: Math.max(1.1, 1.3 * f), jitter: 0.28, seed: 163 + i, alpha: a * 0.62
          });
        }
      }

      /* 山 */
      var tr1Peak = function (pt, seed, al, col) {
        var w = Math.max(10, W * 0.042);
        inkPts([[pt[0] - w, pt[1] + w * 0.55], [pt[0], pt[1]], [pt[0] + w, pt[1] + w * 0.55]], {
          color: col || C.ink, width: Math.max(1.4, 1.7 * f), jitter: 0.3, seed: seed, alpha: al
        });
        inkPts([[pt[0] - w * 0.28, pt[1] + w * 0.16], [pt[0], pt[1]], [pt[0] + w * 0.28, pt[1] + w * 0.16]], {
          color: col || C.ink, width: 1.1, jitter: 0.2, seed: seed + 1, alpha: al * 0.65
        });
      };
      tr1Peak(P, 171, a, rvTri1 > 0.7 ? C.verm : C.ink);
      tr1Peak(Q, 175, a * (0.45 + 0.55 * rvNet), C.ink);
      if (rvTri1 > 0.75) {
        var pConf = clamp((rvTri1 - 0.75) / 0.25, 0, 1);
        ctx.save();
        ctx.globalAlpha = a * pConf;
        ctx.fillStyle = C.verm;
        ctx.beginPath();
        ctx.arc(P[0], P[1], Math.max(3.2, 4.2 * f), 0, TAU);
        ctx.fill();
        ctx.restore();
        text('山A（位置が確定！）', P[0], P[1] - as * 1.45, {
          size: as, color: C.verm, alpha: a * pConf, weight: 700, maxWidth: W * 0.4
        });
      } else {
        text('山A', P[0], P[1] - as * 1.45, { size: as, color: C.ink, alpha: a * 0.85, weight: 700, maxWidth: W * 0.2 });
      }
      text('山B', Q[0], Q[1] - as * 1.45, { size: as, color: C.ink, alpha: a * (0.5 + 0.4 * rvNet), weight: 700, maxWidth: W * 0.2 });

      /* 基準点 */
      var pts = [A, B, Cc], names = ['A', 'B', 'C'];
      for (i = 0; i < pts.length; i++) {
        ctx.save();
        ctx.globalAlpha = a * (i < 2 ? 1 : 0.45 + 0.55 * rvNet);
        ctx.fillStyle = i < 2 ? C.verm : C.indigo;
        ctx.beginPath();
        ctx.arc(pts[i][0], pts[i][1], Math.max(2.4, 3.2 * f), 0, TAU);
        ctx.fill();
        ctx.restore();
        text(names[i], pts[i][0] + (i === 0 ? -as * 0.9 : (i === 2 ? as * 0.9 : 0)),
          pts[i][1] + (i === 1 ? as * 1.35 : as * 0.9),
          { size: as, color: i < 2 ? C.verm : C.indigo, alpha: a * (i < 2 ? 1 : 0.5 + 0.5 * rvNet), weight: 700 });
      }
      if (lab > 0.01) {
        var hbN = trHeading(['距離が既知の2地点と両端の角で、', '三角形が1つに決まる'], a * lab, H * 0.04);
        if (note > 0.01) {
          text('三角形をつなげて地図を作る（三角測量）→ 位置測位の土台', W * 0.5, hbN + trAxisSize() * 0.85, {
            size: trAxisSize(), alpha: a * note * 0.92, maxWidth: W * 0.94
          });
        }
      }

    } else {
      /* 屋根の勾配：家の横幅 10 m と角度から cos で斜めの長さを計算（急なほど材料が多い） */
      var gy2 = H * (g.narrow ? 0.72 : 0.73);
      var bw = W * (g.narrow ? 0.28 : 0.25);
      var gap = W * (g.narrow ? 0.12 : 0.13);
      var x1r = W * (g.narrow ? 0.08 : 0.13);
      var x2r = x1r + bw + gap;
      var wallH = H * 0.12;
      var roofA = trCue(p, 0.04, 0.34);
      var roofB = trCue(p, 0.24, 0.56);
      var cmpH = trCue(p, 0.58, 0.86);
      var tr1Roof = function (x0, th, rv, seed) {
        if (rv <= 0.01) return;
        var ridgeY = gy2 - wallH - (bw * 0.5) * Math.tan(th * DEG);
        var rr = gy2 - wallH;
        /* 壁 */
        inkPts([[x0, gy2], [x0, rr]], { color: C.ink, width: Math.max(1.2, 1.5 * f), jitter: 0.2, seed: seed, alpha: a * rv });
        inkPts([[x0 + bw, gy2], [x0 + bw, rr]], { color: C.ink, width: Math.max(1.2, 1.5 * f), jitter: 0.2, seed: seed + 1, alpha: a * rv });
        /* 屋根（左右の斜面） */
        inkPts([[x0, rr], [x0 + bw * 0.5, lerp(rr, ridgeY, rv)], [x0 + bw, rr]], {
          color: C.verm, width: Math.max(2, 2.6 * f), jitter: 0.3, seed: seed + 2, alpha: a * rv
        });
        trAngleMark(x0, rr, Math.min(bw * 0.22, H * 0.10), 0, -th * DEG, th + '\u00B0', a * rv * cmpH);
        var slope = (bw * 0.5) / Math.cos(th * DEG) * 2;
        var slopeM = trFmt(slope / bw * 10, 1);
        /* 家の横幅 10 m の寸法ガイドと根拠式を屋根図の下に明記 */
        if (g.narrow) {
          text('家の横幅 10 m', x0 + bw * 0.5, gy2 + as * 1.35, {
            size: trAxisSize(), color: C.indigo, weight: 700, alpha: a * rv, maxWidth: bw * 1.5
          });
          text('10÷cos' + th + '\u00B0≒' + slopeM + ' m',
            x0 + bw * 0.5, gy2 + as * 2.75, {
              size: trAxisSize(), color: th === 45 ? C.verm : C.ink, weight: 700, alpha: a * rv, maxWidth: bw * 1.7
            });
        } else {
          trDimH(x0, x0 + bw, gy2 + as * 0.9, C.indigo, a * rv * 0.85);
          text('家の横幅 10 m', x0 + bw * 0.5, gy2 + as * 2.15, {
            size: trAxisSize(), color: C.indigo, weight: 700, alpha: a * rv, maxWidth: bw * 1.6
          });
          text('10 \u00F7 cos ' + th + '\u00B0 \u2252 ' + slopeM + ' m', x0 + bw * 0.5, gy2 + as * 3.75, {
            size: trNumSize(), color: th === 45 ? C.verm : C.ink, weight: 700, alpha: a * rv * cmpH, maxWidth: bw * 1.75
          });
          text('（cos ' + th + '\u00B0 = ' + trFmt(Math.cos(th * DEG), 2) + '）', x0 + bw * 0.5, gy2 + as * 5.2, {
            size: trAxisSize(), color: C.light, alpha: a * rv * cmpH, maxWidth: bw * 1.6
          });
        }
      };
      trGround(gy2, W * 0.05, W * 0.95, a * 0.9, 201);
      tr1Roof(x1r, 20, roofA, 210);
      tr1Roof(x2r, 45, roofB, 230);
      text('ゆるい', x1r + bw * 0.5, H * 0.08, { size: trHeadSize('ゆるい'), alpha: a * roofA, weight: 700 });
      text('急', x2r + bw * 0.5, H * 0.08, { size: trHeadSize('急'), alpha: a * roofB, weight: 700, color: C.verm });
      text('条件：家の横幅 10 m（横幅 \u00F7 cos\u03B8 ＝ 屋根の斜めの長さ）', W * 0.5,
        H * 0.08 + trHeadSize('急') * 1.45, {
          size: trAxisSize(), color: C.indigo, weight: 700, alpha: a * 0.95, maxWidth: W * 0.96
        });
      /* 屋根の長さの比較バー */
      if (cmpH > 0.01) {
        var barY = H * 0.30, barX = W * (g.narrow ? 0.62 : 0.60), barW = W * 0.22;
        if (barX + barW < trRightLimit()) {
          text('屋根の長さ（m）', barX, barY - as * 1.4, {
            size: as, align: 'left', color: C.light, alpha: a * cmpH, maxWidth: barW
          });
          inkPts([[barX, barY], [barX + barW * 0.75, barY]], {
            color: C.ink, width: Math.max(3, 4 * f), jitter: 0.2, seed: 240, alpha: a * cmpH
          });
          inkPts([[barX, barY + H * 0.05], [barX + barW, barY + H * 0.05]], {
            color: C.verm, width: Math.max(3, 4 * f), jitter: 0.2, seed: 241, alpha: a * cmpH
          });
          text('10.6 m', barX + barW * 0.78, barY, { size: trAxisSize(), align: 'left', alpha: a * cmpH });
          text('14.1 m', barX + barW + as * 0.4, barY + H * 0.05, { size: trAxisSize(), align: 'left', color: C.verm, alpha: a * cmpH });
        }
      }
    }
    /* 未使用警告よけ */
    y = 0; x = 0;
  }

  /* ================================================================== */
  /* Scene 2：円が回ると、波が生まれる                                     */
  /* ================================================================== */
  function tr2Enter(step) {
    trEnter(2);
    tr2Reset();
    S.tr2Step = step;
    S.tr2P = 0;
  }
  function tr2Tick(step, ms) {
    S.tr2Step = step;
    S.tr2Ms = ms;
    S.tr2P = clamp(ms / TR2_DUR[step], 0, 1);
  }
  /* 表示する角度（度）。play はユーザー値、それ以外は時間で回す */
  function tr2ThetaDeg() {
    var step = S.tr2Step | 0;
    var p = S.tr2P || 0;
    if (step === 2) return ((S.tr2Theta % 360) + 360) % 360;
    if (step === 3) return 360 * (0.12 + 0.6 * p);
    return 360 * clamp(p * 1.15, 0, 1);
  }
  /* 振幅・周波数（tr2-params で変わる） */
  function tr2Params() {
    var p = S.tr2P || 0;
    if ((S.tr2Step | 0) !== 3) return { amp: 1, freq: 1 };
    if (p < 0.4) return { amp: lerp(1, 0.55, trCue(p, 0.04, 0.4)), freq: 1 };
    if (p < 0.68) return { amp: lerp(0.55, 1, trCue(p, 0.4, 0.68)), freq: 1 };
    return { amp: 1, freq: lerp(1, 2.6, trCue(p, 0.68, 1)) };
  }

  function tr2Geo() {
    var narrow = W < 620;
    /* 円の半径と波の振幅を同じ長さにして、破線ガイドが水平になるようにする */
    var R = Math.min(W * (narrow ? 0.145 : 0.108), H * (narrow ? 0.22 : 0.26));
    var cx = W * (narrow ? 0.21 : 0.19);
    var cy = H * (narrow ? 0.50 : 0.55);
    var g = {
      narrow: narrow, cx: cx, cy: cy, R: R,
      x0: W * (narrow ? 0.47 : 0.44),
      x1: Math.min(W * 0.93, trRightLimit()),
      yT: cy - R, yB: cy + R
    };
    g.midY = cy;
    g.amp = R;
    return g;
  }
  function tr2WaveX(g, deg) { return lerp(g.x0, g.x1, clamp(deg, 0, 360) / 360); }
  function tr2WaveY(g, s) { return g.midY - g.amp * s; }

  function tr2Draw(a) {
    var step = S.tr2Step | 0;
    var p = S.tr2P || 0;
    var g = tr2Geo();
    var f = trF();
    var as = trAxisSize();
    var th = tr2ThetaDeg();
    var pr = tr2Params();
    var rad = th * DEG;
    var radW = rad * pr.freq;
    var sn = Math.sin(radW) * pr.amp, cs = Math.cos(radW);
    var i, u, pts;

    /* --- 右：波のグラフ --- */
    inkPts([[g.x0, g.midY], [g.x1, g.midY]], {
      color: C.ink, width: Math.max(1.1, 1.3 * f), jitter: 0.2, seed: 301, alpha: a * 0.75
    });
    inkPts([[g.x0, g.midY], [g.x0, g.yT - as * 0.3]], {
      color: C.ink, width: Math.max(1.1, 1.3 * f), jitter: 0.2, seed: 302, alpha: a * 0.75
    });
    text('0\u00B0', g.x0, g.yB + as * 1.5, { size: as, color: C.light, alpha: a });
    text('180\u00B0', (g.x0 + g.x1) / 2, g.yB + as * 1.5, { size: as, color: C.light, alpha: a });
    text('360\u00B0', g.x1, g.yB + as * 1.5, { size: as, color: C.light, alpha: a });
    text('+1', g.x0 - as * 0.5, g.yT, { size: as, align: 'right', color: C.light, alpha: a });
    text('\u22121', g.x0 - as * 0.5, g.yB, { size: as, align: 'right', color: C.light, alpha: a });

    /* 波形：再生中は描かれた所まで、play/params は全体を薄く＋現在値まで濃く（周波数を反映） */
    var showAll = (step === 2 || step === 3);
    var trailDeg = showAll ? 360 : Math.min(360, th);
    var segs = step === 3 ? 160 : 96;
    if (showAll) {
      pts = [];
      for (i = 0; i <= segs; i++) {
        u = i / segs * 360;
        pts.push([tr2WaveX(g, u), tr2WaveY(g, Math.sin(u * pr.freq * DEG) * pr.amp)]);
      }
      inkPts(pts, { color: C.ink, width: Math.max(1.2, 1.4 * f), jitter: 0.2, seed: 311, alpha: a * 0.35 });
    }
    pts = [];
    var nT = Math.max(2, Math.round(segs * trailDeg / 360));
    for (i = 0; i <= nT; i++) {
      u = trailDeg * i / nT;
      pts.push([tr2WaveX(g, u), tr2WaveY(g, Math.sin(u * pr.freq * DEG) * pr.amp)]);
    }
    inkPts(pts, { color: C.verm, width: Math.max(1.7, 2.1 * f), jitter: 0.25, seed: 312, alpha: a });

    /* --- 左：単位円 --- */
    var circ = [];
    for (i = 0; i <= 56; i++) circ.push([g.cx + Math.cos(i / 56 * TAU) * g.R, g.cy - Math.sin(i / 56 * TAU) * g.R]);
    inkPts(circ, { color: C.ink, width: Math.max(1.2, 1.45 * f), jitter: 0.3, seed: 321, alpha: a });
    /* 振幅が変化しているときは、現在の半径の円も薄く示す */
    if (step === 3 && Math.abs(pr.amp - 1) > 0.02) {
      var circA = [];
      for (i = 0; i <= 48; i++) {
        circA.push([g.cx + Math.cos(i / 48 * TAU) * g.R * pr.amp, g.cy - Math.sin(i / 48 * TAU) * g.R * pr.amp]);
      }
      inkPts(circA, { color: C.verm, width: 1.1, jitter: 0.15, seed: 328, alpha: a * 0.45, dash: [4, 4] });
    }
    inkPts([[g.cx - g.R * 1.14, g.cy], [g.cx + g.R * 1.14, g.cy]], {
      color: C.ink, width: 1.1, jitter: 0.15, seed: 322, alpha: a * 0.6
    });
    inkPts([[g.cx, g.cy - g.R * 1.14], [g.cx, g.cy + g.R * 1.14]], {
      color: C.ink, width: 1.1, jitter: 0.15, seed: 323, alpha: a * 0.6
    });
    var rUse = g.R * pr.amp;
    var px = g.cx + Math.cos(radW) * rUse;
    var py = g.cy - Math.sin(radW) * rUse;
    /* 直角三角形の斜辺（半径＝1）を強調 */
    inkPts([[g.cx, g.cy], [px, py]], {
      color: C.ink, width: step === 0 ? Math.max(2.0, 2.5 * f) : Math.max(1.4, 1.7 * f),
      jitter: 0.18, seed: 324, alpha: a * (step === 0 ? 0.95 : 0.72)
    });
    /* sin（朱の縦線）と cos（藍の横線） */
    inkPts([[px, g.cy], [px, py]], {
      color: C.verm, width: Math.max(2, 2.6 * f), jitter: 0.2, seed: 325, alpha: a
    });
    inkPts([[g.cx, g.cy], [px, g.cy]], {
      color: C.indigo, width: Math.max(2, 2.6 * f), jitter: 0.2, seed: 326, alpha: a
    });
    /* 円の中の直角三角形の直角マーク */
    if (Math.abs(px - g.cx) > 10 && Math.abs(py - g.cy) > 10) {
      var rm = Math.min(8, Math.abs(px - g.cx) * 0.35, Math.abs(py - g.cy) * 0.35);
      var sxR = px > g.cx ? -1 : 1, syR = py < g.cy ? -1 : 1;
      inkPts([[px + sxR * rm, g.cy], [px + sxR * rm, g.cy + syR * rm], [px, g.cy + syR * rm]], {
        color: C.ink, width: 1, jitter: 0.1, seed: 329, alpha: a * 0.65
      });
    }
    /* step 0 では斜辺＝半径1 を明示して Scene 1 の直角三角形と橋渡しする */
    if (step === 0) {
      text('半径 = 1', g.cx, g.cy + g.R + as * 1.55, {
        size: trAxisSize(), color: C.ink, weight: 700, alpha: a * 0.9, maxWidth: g.R * 2.4
      });
    }
    var dispDeg = ((radW / DEG) % 360 + 360) % 360;
    if (step !== 3) {
      trAngleMark(g.cx, g.cy, g.R * 0.32, 0, -dispDeg * DEG, dispDeg.toFixed(0) + '\u00B0', a * 0.95);
    }
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = C.verm;
    ctx.beginPath();
    ctx.arc(px, py, Math.max(2.2, 2.9 * f), 0, TAU);
    ctx.fill();
    ctx.restore();
    /* 破線ガイド：円の点 → 波の点（常に水平に一致） */
    inkPts([[px, py], [tr2WaveX(g, th), tr2WaveY(g, sn)]], {
      color: C.light, width: 1, jitter: 0.1, seed: 327, alpha: a * 0.7, dash: [4, 4]
    });
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = C.verm;
    ctx.beginPath();
    ctx.arc(tr2WaveX(g, th), tr2WaveY(g, sn), Math.max(2.2, 2.9 * f), 0, TAU);
    ctx.fill();
    ctx.restore();

    /* --- 上部の数値 --- */
    var lines;
    if (step === 3) {
      lines = g.narrow
        ? ['振幅 ' + trFmt(pr.amp, 2) + ' ／ 細かさ ' + trFmt(pr.freq, 1) + '倍', '波の高さ ' + trFmt(sn, 2)]
        : ['振幅（高さ） ' + trFmt(pr.amp, 2) + ' ／ 波の細かさ ' + trFmt(pr.freq, 1) + '倍 ／ 波の高さ ' + trFmt(sn, 2)];
    } else if (g.narrow) {
      lines = ['\u03B8 = ' + th.toFixed(0) + '\u00B0 ／ sin ' + trFmt(sn, 2), 'cos ' + trFmt(cs, 2)];
    } else {
      lines = ['\u03B8 = ' + th.toFixed(0) + '\u00B0 ／ sin \u03B8 = ' + trFmt(sn, 2) + ' ／ cos \u03B8 = ' + trFmt(cs, 2)];
    }
    trValueStrip(lines, a, H * (g.narrow ? 0.075 : 0.09));
    var cap = '';
    if (step === 0) cap = '半径1の直角三角形 → 横が cos、高さが sin';
    else if (step === 1) cap = '高さを右へ記録すると、サイン波になる';
    else if (step === 2) cap = '円の点と波の点は、いつも同じ高さ';
    else cap = '振幅（高さ）と周波数（細かさ）を変えれば、あらゆる波になる';
    text(cap, W * 0.5, H * (g.narrow ? 0.95 : 0.90),
      { size: trNumSize(), alpha: a * 0.9, maxWidth: W * 0.94 });
    /* 未使用よけ */
    if (p < -1) return;
  }

  /* ================================================================== */
  /* Scene 3：音を足して、つくる・消す                                     */
  /* ================================================================== */
  function tr3Enter(step) {
    trEnter(3);
    tr3Reset();
    S.tr3Step = step;
    S.tr3P = 0;
  }
  function tr3Tick(step, ms) {
    S.tr3Step = step;
    S.tr3Ms = ms;
    S.tr3P = clamp(ms / TR3_DUR[step], 0, 1);
  }
  function tr3DeltaDeg() {
    return clamp(Math.round((S.tr3Delta || 0) / 5) * 5, 0, 180);
  }
  /* 合成波の大きさ（2|cos(δ/2)|） */
  function tr3SumSize() { return 2 * Math.abs(Math.cos(tr3DeltaDeg() * DEG / 2)); }

  function tr3Geo(rows) {
    var rs = sliderReserve();
    var n = rows || 3;
    var top = H * 0.24;
    var bot = H - Math.max(rs, 0) - H * 0.06;
    if (bot < top + H * 0.22) bot = Math.min(H * 0.86, top + H * 0.22);
    var span = bot - top;
    var amp = Math.min(span / n * 0.34, H * 0.068);
    var ys = [], i;
    for (i = 0; i < n; i++) ys.push(top + span * (n === 1 ? 0.5 : (i + 0.5) / n));
    return {
      x0: W * 0.135, x1: Math.min(W * 0.92, trRightLimit()),
      ys: ys, amp: amp, rs: rs
    };
  }

  function tr3RowLine(g, y, label, alpha, color) {
    inkPts([[g.x0, y], [g.x1, y]], {
      color: C.ink, width: 1, jitter: 0.15, seed: 401, alpha: alpha * 0.35
    });
    text(label, g.x0 - W * 0.012, y, {
      size: trAxisSize(), align: 'right', color: color || C.light, alpha: alpha, maxWidth: W * 0.15
    });
  }

  function tr3Draw(a) {
    var step = S.tr3Step | 0;
    var p = S.tr3P || 0;
    var f = trF();
    var as = trAxisSize();
    var g, pts, i, u;

    if (step === 0) {
      /* 低い音と高い音（波の細かさ＝高さ、振れ幅＝大きさ） */
      g = tr3Geo(2);
      var rev = trCue(p, 0.04, 0.62);
      var noteA = trCue(p, 0.55, 0.85);
      tr3RowLine(g, g.ys[0], '低い音', a, C.indigo);
      tr3RowLine(g, g.ys[1], '高い音', a, C.verm);
      pts = trWavePts(g.x0, g.x1, g.ys[0], g.amp * 0.72, function (t) { return Math.sin(Math.PI * t); }, rev);
      inkPts(pts, { color: C.indigo, width: Math.max(1.5, 1.9 * f), jitter: 0.25, seed: 411, alpha: a });
      pts = trWavePts(g.x0, g.x1, g.ys[1], g.amp, function (t) { return Math.sin(Math.PI * 2.6 * t); }, rev);
      inkPts(pts, { color: C.verm, width: Math.max(1.5, 1.9 * f), jitter: 0.25, seed: 412, alpha: a });
      /* 音叉 */
      var tfx = W * 0.075, tfy = H * 0.30, tfh = Math.max(14, H * 0.11);
      if (!g.narrow) {
        inkPts([[tfx - tfh * 0.32, tfy - tfh], [tfx - tfh * 0.32, tfy]], { color: C.ink, width: 1.6, jitter: 0.2, seed: 413, alpha: a });
        inkPts([[tfx + tfh * 0.32, tfy - tfh], [tfx + tfh * 0.32, tfy]], { color: C.ink, width: 1.6, jitter: 0.2, seed: 414, alpha: a });
        trArc(tfx, tfy - tfh * 0.1, tfh * 0.32, Math.PI * 0.5, Math.PI * 1.5, C.ink, a, 1.5);
        inkPts([[tfx, tfy], [tfx, tfy + tfh * 0.34]], { color: C.ink, width: 1.6, jitter: 0.2, seed: 415, alpha: a });
        trArc(tfx + tfh * 0.5, tfy - tfh * 0.6, tfh * 0.3, -0.7, 0.7, C.light, a * 0.6, 1);
        trArc(tfx + tfh * 0.5, tfy - tfh * 0.6, tfh * 0.5, -0.7, 0.7, C.light, a * 0.4, 1);
      }
      var hs = trHeadSize('音の正体は空気の波');
      text('音の正体は空気の波', W * 0.5, H * 0.045 + hs * 0.7,
        { size: hs, weight: 700, alpha: a, maxWidth: W * 0.94 });
      if (noteA > 0.01) {
        text('振れ幅 = 音の大きさ ／ 波の細かさ = 音の高さ', W * 0.5,
          H * 0.045 + hs * 1.5 + as * 0.66,
          { size: as, alpha: a * noteA, maxWidth: W * 0.94 });
      }

    } else if (step === 1) {
      /* 2本のサイン波を足して、豊かな波形になる */
      g = tr3Geo(3);
      var r1 = trCue(p, 0.02, 0.34), r2 = trCue(p, 0.26, 0.56), r3 = trCue(p, 0.5, 0.86);
      tr3RowLine(g, g.ys[0], '波1', a, C.indigo);
      tr3RowLine(g, g.ys[1], '波2', a, C.verm);
      tr3RowLine(g, g.ys[2], '合成', a, C.verm);
      pts = trWavePts(g.x0, g.x1, g.ys[0], g.amp * 0.8, function (t) { return trSin(t, 1, 1, 0); }, r1);
      inkPts(pts, { color: C.indigo, width: Math.max(1.4, 1.8 * f), jitter: 0.25, seed: 421, alpha: a });
      pts = trWavePts(g.x0, g.x1, g.ys[1], g.amp * 0.8, function (t) { return trSin(t, 0.62, 2, 90); }, r2);
      inkPts(pts, { color: C.verm, width: Math.max(1.4, 1.8 * f), jitter: 0.25, seed: 422, alpha: a * 0.9 });
      pts = trWavePts(g.x0, g.x1, g.ys[2], g.amp,
        function (t) { return trSin(t, 1, 1, 0) + trSin(t, 0.62, 2, 90); }, r3);
      inkPts(pts, { color: C.verm, width: Math.max(1.9, 2.4 * f), jitter: 0.25, seed: 423, alpha: a });
      trHeading(['単純なサイン波の足し算が、', '楽器の音色をつくる'], a * clamp(r3 * 1.4, 0, 1), H * 0.045);

    } else if (step === 2) {
      /* 体験：位相ズレ δ を動かす */
      g = tr3Geo(3);
      var d = tr3DeltaDeg();
      var size = tr3SumSize();
      tr3RowLine(g, g.ys[0], '波1', a, C.indigo);
      tr3RowLine(g, g.ys[1], '波2', a, C.verm);
      tr3RowLine(g, g.ys[2], '合成', a, C.verm);
      pts = trWavePts(g.x0, g.x1, g.ys[0], g.amp * 0.8, function (t) { return trSin(t, 1, 1, 0); }, 1);
      inkPts(pts, { color: C.indigo, width: Math.max(1.4, 1.8 * f), jitter: 0.25, seed: 431, alpha: a * 0.9 });
      pts = trWavePts(g.x0, g.x1, g.ys[1], g.amp * 0.8, function (t) { return trSin(t, 1, 1, d); }, 1);
      inkPts(pts, { color: C.verm, width: Math.max(1.4, 1.8 * f), jitter: 0.25, seed: 432, alpha: a * 0.9 });
      pts = trWavePts(g.x0, g.x1, g.ys[2], g.amp * 1.0,
        function (t) { return trSin(t, 1, 1, 0) + trSin(t, 1, 1, d); }, 1);
      inkPts(pts, { color: C.verm, width: Math.max(1.9, 2.4 * f), jitter: 0.25, seed: 433, alpha: a });
      var status = (d >= 175) ? '音が消えた！'
        : (d <= 5 ? '強め合って、2倍の大きさ' : 'ズレを変えると、強め合ったり打ち消したり');
      if (g.narrow) {
        trValueStrip(['波のズレ ' + d + '\u00B0 ／ 大きさ ' + trFmt(size, 2) + '倍',
          { text: status, size: trNumSize(), color: d >= 175 ? C.verm : C.ink }],
          a, H * 0.065);
      } else {
        trValueStrip(['波のズレ ' + d + '\u00B0 ／ 合体した波の大きさ ' + trFmt(size, 2) + '倍'],
          a, H * 0.075);
        text(status, W * 0.5, H * 0.075 + trNumSize() * 1.5 + trHeadSize() * 0.7,
          {
            size: trHeadSize(), weight: 700, alpha: a,
            color: d >= 175 ? C.verm : C.ink, maxWidth: W * 0.94
          });
      }

    } else {
      /* ノイズキャンセリング：逆向きの波をぶつけて平坦にする */
      g = tr3Geo(3);
      var mix = trCue(p, 0.18, 0.78);
      var noiseFn = function (t) {
        return 0.55 * Math.sin(TAU * 1.0 * t) + 0.30 * Math.sin(TAU * 2.7 * t + 1.1) +
          0.18 * Math.sin(TAU * 5.3 * t + 2.2);
      };
      tr3RowLine(g, g.ys[0], '騒音', a, C.ink);
      tr3RowLine(g, g.ys[1], '逆向きの波', a, C.indigo);
      tr3RowLine(g, g.ys[2], '残り', a, C.verm);
      pts = trWavePts(g.x0, g.x1, g.ys[0], g.amp * 0.9, noiseFn, 1);
      inkPts(pts, { color: C.ink, width: Math.max(1.3, 1.7 * f), jitter: 0.35, seed: 441, alpha: a * 0.85 });
      pts = trWavePts(g.x0, g.x1, g.ys[1], g.amp * 0.9, function (t) { return -noiseFn(t); }, 1);
      inkPts(pts, { color: C.indigo, width: Math.max(1.3, 1.7 * f), jitter: 0.35, seed: 442, alpha: a * 0.8, dash: [5, 4] });
      pts = trWavePts(g.x0, g.x1, g.ys[2], g.amp,
        function (t) { return noiseFn(t) * (1 - mix); }, 1);
      inkPts(pts, { color: C.verm, width: Math.max(1.9, 2.4 * f), jitter: 0.2, seed: 443, alpha: a });
      /* ヘッドホン */
      var hx = g.x0 - W * 0.045, hy = g.ys[2];
      if (!g.narrow) {
        trArc(hx, hy, Math.max(9, H * 0.075), Math.PI * 1.05, Math.PI * 1.95, C.ink, a, 2);
        inkPts([[hx - Math.max(9, H * 0.075), hy], [hx - Math.max(9, H * 0.075), hy + H * 0.045]], {
          color: C.ink, width: Math.max(3, 4 * trF()), jitter: 0.15, seed: 444, alpha: a
        });
        inkPts([[hx + Math.max(9, H * 0.075), hy], [hx + Math.max(9, H * 0.075), hy + H * 0.045]], {
          color: C.ink, width: Math.max(3, 4 * trF()), jitter: 0.15, seed: 445, alpha: a
        });
      }
      var hb2 = trHeading(['雑音に逆向きの波をぶつけて、', '打ち消す'], a, H * 0.045);
      if (mix > 0.9) {
        text('これがノイズキャンセリング', W * 0.5, hb2 + trNumSize() * 0.7,
          { size: trNumSize(), color: C.verm, alpha: a * clamp((mix - 0.9) * 10, 0, 1), maxWidth: W * 0.94 });
      }
      i = 0; u = 0;
    }
    if (as < 0) return;
  }

  /* ================================================================== */
  /* Scene 4：ゲームとCGの動きを操る                                       */
  /* ================================================================== */
  function tr4Enter(step) {
    trEnter(4);
    tr4Reset();
    S.tr4Step = step;
    S.tr4P = 0;
  }
  function tr4Tick(step, ms) {
    S.tr4Step = step;
    S.tr4Ms = ms;
    S.tr4P = clamp(ms / TR4_DUR[step], 0, 1);
  }
  function tr4ThetaDeg() {
    var step = S.tr4Step | 0;
    var p = S.tr4P || 0;
    if (step === 1) return ((S.tr4Theta % 360) + 360) % 360;
    if (step === 0) return 58 * Math.sin(clamp(p * 1.15, 0, 1) * Math.PI * 0.5);
    return 0;
  }
  function tr4Geo() {
    var narrow = W < 620;
    return {
      narrow: narrow,
      cx: W * (narrow ? 0.36 : 0.34),
      cy: H * (narrow ? 0.60 : 0.56),
      L: Math.min(W * (narrow ? 0.26 : 0.24), H * (narrow ? 0.24 : 0.34))
    };
  }

  function tr4Draw(a) {
    var step = S.tr4Step | 0;
    var p = S.tr4P || 0;
    var g = tr4Geo();
    var f = trF();
    var as = trAxisSize();
    var i, th, rad, tx, ty;

    if (step === 0 || step === 1) {
      th = tr4ThetaDeg();
      rad = th * DEG;
      var v = 10;
      var vx = v * Math.cos(rad), vy = v * Math.sin(rad);
      tx = g.cx + g.L * Math.cos(rad);
      ty = g.cy - g.L * Math.sin(rad);
      /* 斜めの進行ベクトル（墨） */
      lineWithArrow(g.cx, g.cy, tx, ty, C.ink, Math.max(1.8, 2.2 * f), a);
      /* 成分：横（藍）と縦（朱） */
      inkPts([[g.cx, g.cy], [tx, g.cy]], {
        color: C.indigo, width: Math.max(1.8, 2.2 * f), jitter: 0.2, seed: 451, alpha: a
      });
      inkPts([[tx, g.cy], [tx, g.cy - (g.cy - ty)]], {
        color: C.verm, width: Math.max(1.8, 2.2 * f), jitter: 0.2, seed: 452, alpha: a
      });
      /* 破線の長方形 */
      inkPts([[g.cx, g.cy], [tx, ty]], {
        color: C.light, width: 1, jitter: 0.1, seed: 453, alpha: a * 0.3, dash: [3, 4]
      });
      /* 角度 */
      trAngleMark(g.cx, g.cy, Math.max(15, g.L * 0.34), 0, -rad,
        '\u03B8 = ' + th.toFixed(0) + '\u00B0', a * 0.95);
      /* キャラ（頭と体） */
      var hr = Math.max(4.5, H * 0.026);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = C.ink;
      ctx.beginPath();
      ctx.arc(g.cx, g.cy, hr, 0, TAU);
      ctx.fill();
      ctx.restore();
      /* ラベル：横の速さ / 縦の速さ */
      text('横の速さ ' + trFmt(vx, 1), (g.cx + tx) / 2, g.cy + as * 1.4, {
        size: trNumSize(), color: C.indigo, alpha: a, weight: 700, maxWidth: W * 0.44
      });
      text('縦の速さ ' + trFmt(vy, 1), tx + as * 0.45, (g.cy + ty) / 2, {
        size: trNumSize(), align: 'left', color: C.verm, alpha: a, weight: 700, maxWidth: W * 0.36
      });
      /* 数値帯 */
      if (g.narrow) {
        trValueStrip(['速さ = 10 ／ \u03B8 = ' + th.toFixed(0) + '\u00B0',
          '横の速さ ' + trFmt(vx, 1) + ' ／ 縦の速さ ' + trFmt(vy, 1)], a, H * 0.045);
        if (step === 0) {
          text('課題：右+10・上+10を足すと斜めだけ約1.4倍速くなる', W * 0.5, H * 0.225, {
            size: trAxisSize(), color: C.verm, weight: 700, alpha: a * 0.95, maxWidth: W * 0.96
          });
          text('→ cos・sinで速さ10に統一', W * 0.5, H * 0.285, {
            size: trAxisSize(), color: C.indigo, weight: 700, alpha: a * 0.95, maxWidth: W * 0.96
          });
        }
      } else {
        trValueStrip(['速さ = 10 ／ \u03B8 = ' + th.toFixed(0) + '\u00B0 ／ 横の速さ ' + trFmt(vx, 1) +
          ' ／ 縦の速さ ' + trFmt(vy, 1)], a, H * 0.075);
        if (step === 0) {
          text('課題：そのまま右+10・上+10を足すと斜めだけ約1.4倍速くなる → cos・sinで速さ10に統一',
            W * 0.5, H * 0.145, {
              size: trAxisSize(), color: C.verm, weight: 700, alpha: a * 0.95, maxWidth: W * 0.96
            });
        }
      }
      text(g.narrow ? 'どの向きでも、速さは 10 で一定' : '横＝10×cos\u03B8・縦＝10×sin\u03B8 → どの向きでも速さは 10 で一定',
        W * 0.5, H * (g.narrow ? 0.94 : 0.90), {
          size: trNumSize(), alpha: a * 0.9, maxWidth: W * 0.94
        });

    } else if (step === 2) {
      /* 3D の回転：立方体のワイヤーフレーム＋注目1頂点の回転前→回転後の角度・横縦ガイド */
      var phi0 = TAU * 0.12;
      var dPhi = TAU * 0.65 * trCue(p, 0.04, 0.92);
      var phi = phi0 + dPhi;
      var cxc = W * (g.narrow ? 0.30 : 0.31);
      var cyc = H * 0.55;
      var s = Math.min(W * (g.narrow ? 0.088 : 0.098), H * 0.175);
      /* 回転の円のガイド（底面の円軌道） */
      var orbit = [];
      for (i = 0; i <= 48; i++) {
        var oa = i / 48 * TAU;
        orbit.push([cxc + Math.cos(oa) * s * 1.65, cyc + s * 1.05 + Math.sin(oa) * s * 0.42]);
      }
      inkPts(orbit, { color: C.verm, width: 1.1, jitter: 0.15, seed: 459, alpha: a * 0.42, dash: [4, 4] });
      var V = [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
        [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]];
      var E = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4],
        [0, 4], [1, 5], [2, 6], [3, 7]];
      var tr4Proj = function (pt3, ang) {
        var cp = Math.cos(ang), sp = Math.sin(ang);
        var x1 = pt3[0] * cp + pt3[2] * sp;
        var z1 = -pt3[0] * sp + pt3[2] * cp;
        var tilt = 0.42;
        var y1 = pt3[1] * Math.cos(tilt) - z1 * Math.sin(tilt);
        var z2 = pt3[1] * Math.sin(tilt) + z1 * Math.cos(tilt);
        var per = 1 / (1 + z2 * 0.26);
        return [cxc + x1 * s * per, cyc - y1 * s * per];
      };
      var prj = [];
      for (i = 0; i < 8; i++) prj.push(tr4Proj(V[i], phi));
      for (i = 0; i < E.length; i++) {
        inkPts([prj[E[i][0]], prj[E[i][1]]], {
          color: C.ink, width: Math.max(1.2, 1.5 * f), jitter: 0.25, seed: 460 + i, alpha: a * 0.85
        });
      }
      /* 注目1頂点（V[5]）の回転前の位置を薄藍で示し、現在位置を朱で強調 */
      var pBefore = tr4Proj(V[5], phi0);
      ctx.save();
      ctx.globalAlpha = a * 0.55;
      ctx.fillStyle = C.indigo;
      ctx.beginPath();
      ctx.arc(pBefore[0], pBefore[1], Math.max(2.6, 3.3 * f), 0, TAU);
      ctx.fill();
      ctx.globalAlpha = a;
      ctx.fillStyle = C.verm;
      ctx.beginPath();
      ctx.arc(prj[5][0], prj[5][1], Math.max(3.4, 4.4 * f), 0, TAU);
      ctx.fill();
      ctx.restore();
      text('点の集まり', cxc, cyc + s * 1.65, {
        size: as, color: C.light, alpha: a * 0.9, maxWidth: W * 0.36
      });

      /* 右側：1頂点を円上で角度だけ回す 2D 拡大図（回転前→回転後の角度と横・縦ガイド） */
      var rcx = W * (g.narrow ? 0.72 : 0.72);
      var rcy = H * 0.54;
      var rr = Math.min(W * (g.narrow ? 0.165 : 0.135), H * 0.23);
      var rotCirc = [];
      for (i = 0; i <= 48; i++) rotCirc.push([rcx + Math.cos(i / 48 * TAU) * rr, rcy - Math.sin(i / 48 * TAU) * rr]);
      inkPts(rotCirc, { color: C.ink, width: 1.2, jitter: 0.2, seed: 468, alpha: a * 0.55 });
      inkPts([[rcx - rr * 1.12, rcy], [rcx + rr * 1.12, rcy]], {
        color: C.ink, width: 1, jitter: 0.1, seed: 469, alpha: a * 0.35
      });
      inkPts([[rcx, rcy - rr * 1.12], [rcx, rcy + rr * 1.12]], {
        color: C.ink, width: 1, jitter: 0.1, seed: 470, alpha: a * 0.35
      });
      var aStart = 20 * DEG;
      var aEnd = aStart + dPhi;
      var bx0 = rcx + Math.cos(aStart) * rr, by0 = rcy - Math.sin(aStart) * rr;
      var ax1 = rcx + Math.cos(aEnd) * rr, ay1 = rcy - Math.sin(aEnd) * rr;
      /* 回転前の半径・点 */
      inkPts([[rcx, rcy], [bx0, by0]], {
        color: C.indigo, width: 1.2, jitter: 0.12, seed: 476, alpha: a * 0.55, dash: [4, 4]
      });
      ctx.save();
      ctx.globalAlpha = a * 0.7;
      ctx.fillStyle = C.indigo;
      ctx.beginPath();
      ctx.arc(bx0, by0, Math.max(2.6, 3.2 * f), 0, TAU);
      ctx.fill();
      ctx.restore();
      text('回転前', bx0 + as * 0.55, by0, {
        size: as, align: 'left', color: C.indigo, alpha: a * 0.85, maxWidth: W * 0.18
      });
      /* 回転後の半径・点＋横(cos)と縦(sin)のガイド */
      inkPts([[rcx, rcy], [ax1, ay1]], {
        color: C.ink, width: Math.max(1.4, 1.7 * f), jitter: 0.15, seed: 477, alpha: a * 0.85
      });
      inkPts([[rcx, rcy], [ax1, rcy]], {
        color: C.indigo, width: Math.max(2.0, 2.5 * f), jitter: 0.15, seed: 478, alpha: a * 0.95
      });
      inkPts([[ax1, rcy], [ax1, ay1]], {
        color: C.verm, width: Math.max(2.0, 2.5 * f), jitter: 0.15, seed: 479, alpha: a * 0.95
      });
      if (dPhi > 0.08) {
        trArc(rcx, rcy, rr * 0.42, -aStart, -aEnd, C.verm, a * 0.9, Math.max(1.5, 1.9 * f));
      }
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = C.verm;
      ctx.beginPath();
      ctx.arc(ax1, ay1, Math.max(3.4, 4.4 * f), 0, TAU);
      ctx.fill();
      ctx.restore();
      text('横(cos)', (rcx + ax1) / 2, rcy + as * 1.25, {
        size: as, color: C.indigo, weight: 700, alpha: a * 0.95, maxWidth: rr * 1.4
      });
      text('縦(sin)', ax1 + (ax1 >= rcx ? as * 0.55 : -as * 0.55), (rcy + ay1) / 2, {
        size: as, align: ax1 >= rcx ? 'left' : 'right', color: C.verm, weight: 700, alpha: a * 0.95, maxWidth: rr * 1.1
      });
      text('1つの点の回転（円上の移動）', rcx, rcy - rr - as * 1.5, {
        size: as, color: C.ink, weight: 700, alpha: a * 0.9, maxWidth: W * 0.44
      });

      var deg = (dPhi / DEG) % 360;
      if (g.narrow) {
        trValueStrip(['回転角 \u03B8 = ' + deg.toFixed(0) + '\u00B0',
          '横(cos) ' + trFmt(Math.cos(aEnd), 2) + ' ／ 縦(sin) ' + trFmt(Math.sin(aEnd), 2)], a, H * 0.065);
      } else {
        trValueStrip(['1つの点を円上で \u03B8 = ' + deg.toFixed(0) + '\u00B0 回転 ／ 新しい横(cos) ' + trFmt(Math.cos(aEnd), 2) +
          ' ／ 縦(sin) ' + trFmt(Math.sin(aEnd), 2)], a, H * 0.085);
      }
      text('各点の回転前→回転後を、円上の cos・sin で計算し直す',
        W * 0.5, H * (g.narrow ? 0.94 : 0.90), { size: trNumSize(), alpha: a * 0.9, maxWidth: W * 0.94 });

    } else {
      /* 光の当たり方：面の正面を向く矢印と光の角度 → 明るさ cos\theta */
      var alphaDeg = 68 * trCue(p, 0.04, 0.86);
      var ar = alphaDeg * DEG;
      var lx = W * (g.narrow ? 0.50 : 0.46), ly = H * (g.narrow ? 0.60 : 0.60);
      var sw = Math.min(W * (g.narrow ? 0.40 : 0.28), H * 0.42), sh = sw * 0.46;
      /* 面（平行四辺形） */
      var face = [[lx - sw * 0.5, ly + sh * 0.18], [lx + sw * 0.5, ly + sh * 0.18],
        [lx + sw * 0.5 + sw * 0.16, ly - sh * 0.18], [lx - sw * 0.5 + sw * 0.16, ly - sh * 0.18]];
      var bright = Math.max(0, Math.cos(ar));
      if (bright > 0.01) {
        ctx.save();
        ctx.globalAlpha = a * 0.22 * bright + a * 0.04;
        ctx.fillStyle = C.verm;
        ctx.beginPath();
        ctx.moveTo(face[0][0], face[0][1]);
        for (i = 1; i < 4; i++) ctx.lineTo(face[i][0], face[i][1]);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      hatchPoly(face, { alpha: a * 0.42, stroke: C.ink, width: Math.max(1.2, 1.5 * f), seed: 471 });
      /* 面の正面を向く矢印 */
      var nx = lx + sw * 0.08, ny = ly - sh * 0.18;
      var nl = Math.min(H * 0.24, sw * 0.66);
      lineWithArrow(nx, ny, nx, ny - nl, C.indigo, Math.max(1.4, 1.8 * f), a);
      text('面の正面', nx + as * 0.9, ny - nl * 0.98, {
        size: as, align: 'left', color: C.indigo, alpha: a, weight: 700, maxWidth: W * 0.26
      });
      /* 明るさのメーター（左。数値だけより伝わる） */
      var mX = W * 0.075, mW = Math.max(10, W * 0.028);
      var mT = H * 0.30, mB = H * 0.76;
      inkPts([[mX, mT], [mX, mB]], {
        color: C.ink, width: 1.1, jitter: 0.15, seed: 472, alpha: a * 0.5
      });
      inkPts([[mX, mB], [mX + mW, mB]], {
        color: C.ink, width: 1.1, jitter: 0.15, seed: 473, alpha: a * 0.5
      });
      inkPts([[mX + mW, mB], [mX + mW, mB - (mB - mT)]], {
        color: C.ink, width: 0.9, jitter: 0.1, seed: 475, alpha: a * 0.22
      });
      ctx.save();
      ctx.globalAlpha = a * 0.72;
      ctx.fillStyle = C.verm;
      ctx.fillRect(mX, mB - (mB - mT) * bright, mW, (mB - mT) * bright);
      ctx.restore();
      text('1', mX - as * 0.5, mT, { size: as, align: 'right', color: C.light, alpha: a });
      text('0', mX - as * 0.5, mB, { size: as, align: 'right', color: C.light, alpha: a });
      text('明るさ', mX + mW * 0.5, mT - as * 1.4, {
        size: as, alpha: a, color: C.light, maxWidth: W * 0.2
      });
      /* 光の矢印（右上・表側から面へ向かって差し込む） */
      var ldx = Math.sin(ar) * nl, ldy = -Math.cos(ar) * nl;
      lineWithArrow(nx + ldx, ny + ldy, nx, ny, C.verm, Math.max(2, 2.6 * f), a);
      text('光', nx + ldx + as * 0.65, ny + ldy - as * 0.15,
        { size: as, color: C.verm, alpha: a, maxWidth: W * 0.14 });
      trAngleMark(nx, ny, Math.max(14, nl * 0.34), -Math.PI / 2, -Math.PI / 2 + ar,
        '\u03B8 = ' + alphaDeg.toFixed(0) + '\u00B0', a * 0.95, C.verm, as * 0.9, 0);
      trValueStrip(['明るさ = cos ' + alphaDeg.toFixed(0) + '\u00B0 = ' + trFmt(bright, 2)],
        a, H * (g.narrow ? 0.065 : 0.09));
      text(g.narrow ? '正面 0\u00B0で最大、真横 90\u00B0で 0（cos）' : '正面（0\u00B0）で一番明るく、真横（90\u00B0）で暗くなる ＝ cos の性質',
        W * 0.5, H * (g.narrow ? 0.875 : 0.875), {
          size: trNumSize(), alpha: a * 0.9, maxWidth: W * 0.94
        });
      text('（→ ベクトル単元の「内積」につながる）',
        W * 0.5, H * (g.narrow ? 0.95 : 0.935), {
          size: trAxisSize(), color: C.indigo, weight: 700, alpha: a * 0.95, maxWidth: W * 0.94
        });
    }
  }

  /* ================================================================== */
  /* Scene 5：見えない波を分解し、自然を読む                               */
  /* ================================================================== */
  function tr5Enter(step) {
    trEnter(5);
    tr5Reset();
    S.tr5Step = step;
    S.tr5P = 0;
  }
  function tr5Tick(step, ms) {
    S.tr5Step = step;
    S.tr5Ms = ms;
    S.tr5P = clamp(ms / TR5_DUR[step], 0, 1);
  }
  function tr5Box() {
    var narrow = W < 620;
    return {
      narrow: narrow,
      x0: W * (narrow ? 0.16 : 0.13),
      x1: Math.min(W * 0.93, trRightLimit()),
      yT: H * 0.26, yB: H * 0.80
    };
  }
  /* 矩形波（±1） */
  function trSquare(t) {
    var u = t - Math.floor(t);
    return u < 0.5 ? 1 : -1;
  }
  /* フーリエ部分和 K 項 */
  function trFourier(t, K) {
    var s = 0, k;
    for (k = 0; k < K; k++) s += Math.sin((2 * k + 1) * TAU * t) / (2 * k + 1);
    return 4 / Math.PI * s;
  }

  function tr5Draw(a) {
    var step = S.tr5Step | 0;
    var p = S.tr5P || 0;
    var f = trF();
    var as = trAxisSize();
    var b = tr5Box();
    var i, u, pts, y0, y1;

    if (step === 0) {
      /* 複雑な音の波を、低い・中くらい・高いの3本のサイン波に分解する */
      var wx0 = W * (b.narrow ? 0.23 : 0.20);
      var wx1 = Math.min(W * 0.93, trRightLimit());
      var revTop = trCue(p, 0.02, 0.28);
      var rev1 = trCue(p, 0.22, 0.44);
      var rev2 = trCue(p, 0.36, 0.56);
      var rev3 = trCue(p, 0.48, 0.68);
      var cutA = trCue(p, 0.66, 0.92);

      var compFn = function (t) {
        return 0.65 * Math.sin(TAU * 1.0 * t) +
          0.38 * Math.sin(TAU * 2.5 * t + 0.5) +
          0.16 * Math.sin(TAU * 7.0 * t + 1.0);
      };
      var lowFn = function (t) { return 0.65 * Math.sin(TAU * 1.0 * t); };
      var midFn = function (t) { return 0.38 * Math.sin(TAU * 2.5 * t + 0.5); };
      var hiFn = function (t) { return 0.16 * Math.sin(TAU * 7.0 * t + 1.0); };

      var rowY = [H * 0.26, H * 0.48, H * 0.62, H * 0.76];
      var ampMain = H * 0.072;
      var ampSub = H * 0.052;

      trHeading(['複雑な音の波を、単純なサイン波に分解'], a, H * 0.045);

      /* 上段：元の複雑な波 */
      inkPts([[wx0, rowY[0]], [wx1, rowY[0]]], {
        color: C.ink, width: 1, jitter: 0.12, seed: 501, alpha: a * 0.35
      });
      text('元の音の波', wx0 - as * 0.65, rowY[0], {
        size: as, align: 'right', color: C.verm, weight: 700, alpha: a, maxWidth: wx0 - W * 0.03
      });
      pts = [];
      for (i = 0; i <= 120; i++) {
        u = i / 120;
        if (u > revTop) break;
        pts.push([lerp(wx0, wx1, u), rowY[0] - ampMain * compFn(u * 2)]);
      }
      if (pts.length >= 2) {
        inkPts(pts, { color: C.verm, width: Math.max(1.9, 2.3 * f), jitter: 0.18, seed: 502, alpha: a });
      }

      /* 分解の矢印 */
      if (rev1 > 0.01) {
        var midX = (wx0 + wx1) / 2;
        lineWithArrow(midX, rowY[0] + ampMain + H * 0.012, midX, rowY[1] - ampSub - H * 0.018,
          C.ink, Math.max(1.3, 1.6 * f), a * rev1 * 0.8);
        text('分解', midX + as * 0.9, (rowY[0] + ampMain + rowY[1] - ampSub) / 2, {
          size: as, align: 'left', color: C.ink, weight: 700, alpha: a * rev1 * 0.9
        });
      }

      /* 下の3段：低い・中くらい・高いサイン波 */
      var subRows = [
        { y: rowY[1], label: '低い波', fn: lowFn, rv: rev1, col: C.indigo, dim: 1 },
        { y: rowY[2], label: '中くらい', fn: midFn, rv: rev2, col: C.indigo, dim: 1 },
        { y: rowY[3], label: '高い波', fn: hiFn, rv: rev3, col: C.light, dim: 1 - cutA * 0.55 }
      ];
      for (var sr = 0; sr < 3; sr++) {
        var it = subRows[sr];
        if (it.rv <= 0.01) continue;
        inkPts([[wx0, it.y], [wx1, it.y]], {
          color: C.ink, width: 1, jitter: 0.12, seed: 510 + sr, alpha: a * it.rv * 0.3
        });
        text(it.label, wx0 - as * 0.65, it.y, {
          size: as, align: 'right', color: it.col, weight: 700, alpha: a * it.rv * it.dim,
          maxWidth: wx0 - W * 0.03
        });
        if (sr > 0) {
          text('+', wx0 - as * 1.4, (subRows[sr - 1].y + it.y) / 2, {
            size: trNumSize(), color: C.light, weight: 700, alpha: a * it.rv * 0.85
          });
        }
        pts = [];
        for (i = 0; i <= 120; i++) {
          u = i / 120;
          if (u > it.rv) break;
          pts.push([lerp(wx0, wx1, u), it.y - ampSub * it.fn(u * 2)]);
        }
        if (pts.length >= 2) {
          inkPts(pts, {
            color: it.col, width: Math.max(1.5, 1.9 * f), jitter: 0.15, seed: 515 + sr,
            alpha: a * it.dim, dash: (sr === 2 && cutA > 0.3) ? [4, 4] : null
          });
        }
      }

      /* 高い波を少し削る（MP3の説明） */
      if (cutA > 0.01) {
        text(b.narrow ? '聞こえない高い波を削る → MP3' : '聞こえない高い波を少し削ってデータを軽くする（MP3）',
          W * 0.5, H * 0.90, {
            size: trNumSize(), color: C.verm, weight: 700, alpha: a * cutA, maxWidth: W * 0.94
          });
      }

    } else if (step === 1) {
      /* スペクトル：横軸＝低い音→高い音（周波数）、棒の高さ＝どれくらい混ざっているか */
      var bars = 6, bx0 = b.x0, bx1 = b.x1;
      var baseY = b.yB - H * 0.02;
      var hmax = (baseY - b.yT) * 0.86;
      var heights = [0.88, 0.62, 0.72, 0.40, 0.24, 0.11];
      var bLabels = b.narrow
        ? ['低', '', '中', '', '高', '超高']
        : ['とても低い', '低い', 'やや低い', '中くらい', '高い', 'とても高い'];

      inkPts([[bx0, baseY], [bx1, baseY]], {
        color: C.ink, width: Math.max(1.2, 1.4 * f), jitter: 0.2, seed: 531, alpha: a * 0.8
      });
      inkPts([[bx0, baseY], [bx0, baseY - hmax - as]], {
        color: C.ink, width: Math.max(1.2, 1.4 * f), jitter: 0.2, seed: 532, alpha: a * 0.8
      });
      var bw = (bx1 - bx0) / bars;
      var pickA = trCue(p, 0.56, 0.84);
      var pickIdx = 2; /* 取り出す1本のハイライト対象 */
      for (i = 0; i < bars; i++) {
        var rvB = trCue(p, 0.05 + i * 0.1, 0.22 + i * 0.1);
        var hgt = hmax * heights[i] * rvB;
        var xx = bx0 + bw * (i + 0.24), ww = bw * 0.52;
        var isPick = (i === pickIdx && pickA > 0.05);
        if (hgt > 0.5) {
          hatchPoly([[xx, baseY], [xx + ww, baseY], [xx + ww, baseY - hgt], [xx, baseY - hgt]], {
            alpha: a * (isPick ? 1 : (pickA > 0.3 ? 0.55 : 0.9)),
            verm: isPick, stroke: isPick ? C.verm : C.indigo,
            width: isPick ? 2.1 : 1.3, seed: 540 + i
          });
        }
        if (bLabels[i]) {
          text(bLabels[i], xx + ww / 2, baseY + as * 1.25, {
            size: as, color: isPick ? C.verm : C.light, weight: isPick ? 700 : 600, alpha: a, maxWidth: bw * 1.1
          });
        }
      }
      /* 1本ハイライトの引き出し注記（声の識別・電波の取り出し） */
      if (pickA > 0.01) {
        var pxPick = bx0 + bw * (pickIdx + 0.5);
        var pyPick = baseY - hmax * heights[pickIdx];
        lineWithArrow(pxPick + bw * 0.65, pyPick - as * 1.9, pxPick + bw * 0.08, pyPick - as * 0.25,
          C.verm, Math.max(1.3, 1.6 * f), a * pickA);
        text(b.narrow ? '欲しい波だけ取り出す' : '声の識別・Wi-Fiやラジオ電波の取り出し',
          Math.min(bx1, pxPick + bw * 0.72), pyPick - as * 2.2, {
            size: as, align: b.narrow ? 'center' : 'left', color: C.verm, weight: 700,
            alpha: a * pickA, maxWidth: (bx1 - pxPick) * 1.15
          });
      }
      text('混ざり具合', bx0 - as * 0.45, b.yT + as * 0.2, {
        size: as, align: 'right', color: C.light, alpha: a, maxWidth: bx0 - W * 0.02
      });
      text('低い波  →  高い波（周波数：1秒間の揺れの回数）', (bx0 + bx1) / 2, baseY + as * 2.7, {
        size: as, color: C.ink, weight: 700, alpha: a * 0.85, maxWidth: bx1 - bx0
      });
      trHeading(['周波数ごとの棒グラフで、欲しい波を取り出す'], a, H * 0.045);
      trCaption(b.narrow ? ['声の識別・電波の取り出しに活躍']
        : ['声の識別や、Wi-Fi・ラジオの電波から欲しい信号だけを取り出せる'], a * 0.92, C.verm);

    } else {
      /* 潮の満ち引きと交流電気：自然のリズム */
      var wisNarrow = b.narrow;
      var portY = H * (wisNarrow ? 0.52 : 0.50);
      var px1 = W * (wisNarrow ? 0.36 : 0.34);
      /* 左：港と船 */
      var seaY = portY + H * 0.05;
      inkPts([[W * 0.05, portY], [px1, portY]], {
        color: C.ink, width: Math.max(1.3, 1.5 * f), jitter: 0.3, seed: 551, alpha: a * 0.8
      });
      /* 波（海） */
      pts = [];
      for (i = 0; i <= 40; i++) {
        u = i / 40;
        pts.push([lerp(W * 0.05, px1, u), seaY + H * 0.012 * Math.sin(u * TAU * 2)]);
      }
      inkPts(pts, { color: C.indigo, width: 1.2, jitter: 0.2, seed: 552, alpha: a * 0.7 });
      /* 船（潮位で上下。船底が海面に接する） */
      var tide = 1.2 + 0.8 * Math.sin(TAU * p * 0.9);
      var bw2 = W * (wisNarrow ? 0.075 : 0.055);
      var boatTop = seaY - (tide - 1.2) * H * 0.045 - H * 0.045;
      var bx = W * (wisNarrow ? 0.19 : 0.19);
      inkPts([[bx - bw2, boatTop], [bx + bw2, boatTop], [bx + bw2 * 0.7, boatTop + H * 0.045],
        [bx - bw2 * 0.7, boatTop + H * 0.045], [bx - bw2, boatTop]], {
        color: C.ink, width: Math.max(1.4, 1.7 * f), jitter: 0.25, seed: 553, alpha: a
      });
      inkPts([[bx, boatTop], [bx, boatTop - H * 0.075]], {
        color: C.ink, width: 1.4, jitter: 0.2, seed: 554, alpha: a
      });
      inkPts([[bx, boatTop - H * 0.07], [bx + bw2 * 0.8, boatTop - H * 0.03], [bx, boatTop - H * 0.012]], {
        color: C.verm, width: 1.4, jitter: 0.2, seed: 555, alpha: a
      });
      text('港', W * 0.05, portY - H * 0.055, {
        size: as, align: 'left', color: C.light, alpha: a, maxWidth: W * 0.14
      });

      /* 右：潮位カーブ（24時間で約2周期） */
      var gx0 = W * (wisNarrow ? 0.44 : 0.46), gx1 = Math.min(W * 0.93, trRightLimit());
      var gT = H * 0.34, gB = H * 0.74;
      inkPts([[gx0, gB], [gx1, gB]], {
        color: C.ink, width: 1.1, jitter: 0.2, seed: 556, alpha: a * 0.7
      });
      inkPts([[gx0, gB], [gx0, gT - as * 0.3]], {
        color: C.ink, width: 1.1, jitter: 0.2, seed: 557, alpha: a * 0.7
      });
      text('0', gx0, gB + as * 1.1, { size: as, color: C.light, alpha: a });
      text('12h', (gx0 + gx1) / 2, gB + as * 1.1, { size: as, color: C.light, alpha: a });
      text('24h', gx1, gB + as * 1.1, { size: as, color: C.light, alpha: a });
      text('潮位', gx0 - as * 0.4, gT, { size: as, align: 'right', color: C.light, alpha: a });
      var revT = trCue(p, 0.03, 0.86);
      pts = [];
      var NN = 96;
      for (i = 0; i <= NN; i++) {
        u = i / NN;
        if (u > revT) break;
        pts.push([lerp(gx0, gx1, u), gB - (gB - gT) * (1.2 + 0.8 * Math.sin(TAU * u * 2.1)) / 2]);
      }
      inkPts(pts, { color: C.verm, width: Math.max(1.8, 2.2 * f), jitter: 0.2, seed: 558, alpha: a });
      /* 現在位置 */
      var dotX = lerp(gx0, gx1, clamp(revT, 0, 1));
      var dotY = gB - (gB - gT) * (1.2 + 0.8 * Math.sin(TAU * revT * 2.1)) / 2;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = C.verm;
      ctx.beginPath();
      ctx.arc(dotX, dotY, Math.max(2.2, 2.9 * f), 0, TAU);
      ctx.fill();
      ctx.restore();
      trValueStrip(b.narrow ? ['一定のリズムで繰り返すサイン波', '約12.4時間でひと往復']
        : ['一定のリズムで繰り返すサイン波 ／ 約12.4時間でひと往復'], a,
        H * (b.narrow ? 0.055 : 0.075));
      trCaption(b.narrow ? ['潮の満ち引き・交流電気・季節の気温も', '三角関数の波']
        : ['潮の満ち引き・交流電気・季節の気温も、三角関数の波'], a * 0.9);
      y0 = 0; y1 = 0;
    }
  }

  /* ================================================================== */
  /* Scene 6：角度と波で世界を読み解く（汎用エンジン drawScene6Generic）    */
  /* ================================================================== */
  function tr6Enter(step) {
    trEnter(6);
    s6gEnter(TRIG6, S.tr6, step);
  }
  function tr6Tick(step, ms) {
    s6gTick(TRIG6, S.tr6, step, ms);
  }

  /* 汎用エンジン（単元共通）の文字サイズをここで補正する。
     - 見出し・タイトルは 16px 目安で描き直す（エンジン側は空にする）
     - 狭幅で 9px になる事例ラベル / recap ラベル / カード文字も描き直す */
  function tr6Draw(a) {
    var st = S.tr6;
    if (!st || a <= 0.01) return;
    var saved = [];
    function blank(o, k) {
      saved.push({ o: o, k: k, v: o[k] });
      o[k] = (k === 'lines') ? [''] : '';
    }
    var i, L = null;
    var mobileCards = (W < 560 && st.kindsA > 0.01);
    var stackGrid = false;
    if (st.baseA > 0.01) {
      for (i = 0; i < 6; i++) { blank(TRIG6.recap[i], 'label'); blank(TRIG6.recap[i], 'lines'); }
    }
    if (mobileCards) {
      for (i = 0; i < 5; i++) { blank(TRIG6.types[i], 'title'); blank(TRIG6.types[i], 'sub'); }
    }
    if (st.gridA > 0.01) {
      L = s6gGridGeo(TRIG6);
      stackGrid = !!L.stack;
      if (stackGrid) for (i = 0; i < 24; i++) blank(TRIG6.examples[i], 'label');
    }

    drawScene6Generic(TRIG6, st, a);

    for (i = saved.length - 1; i >= 0; i--) saved[i].o[saved[i].k] = saved[i].v;

    /* --- 見出し・タイトル --- */
    if (st.baseA > 0.01) {
      trHeading(['6つの場面の、どこにも三角関数'], a * st.baseA * 0.9, H * 0.07);
    }
    if (st.kindsA > 0.01) {
      var kt = '三角比・三角関数の使い方 5つ';
      text(kt, W / 2, (W < 560) ? H * 0.055 : H * 0.13, {
        size: trHeadSize(kt), weight: 700, alpha: a * st.kindsA * 0.78, maxWidth: W * 0.94
      });
    }
    if (st.gridA > 0.01) {
      var hfs = Math.max(10, 11 * fx());
      var lh = hfs * 1.45;
      var gs = W < 620 ? '角度と波の場所なら、何でも。' : '角度や波や回転がある場所なら、何でも。';
      text(gs, W / 2, H * 0.045 + lh * 0.5, {
        size: trHeadSize(gs), weight: 700, alpha: a * st.gridA, maxWidth: W * 0.94
      });
    }

    /* --- recap のラベルを描き直す（狭幅でも 9.5px 以上） --- */
    if (st.baseA > 0.01) {
      var g = s6gRecapGeo();
      var rad = clamp(H * (g.narrow ? 0.058 : 0.052), 8.5, 30);
      var lfs = Math.max(9.5, Math.min(12.5, 11 * fx()));
      var lgap = lfs * 1.18;
      for (i = 0; i < 6; i++) {
        var item = TRIG6.recap[i];
        var p = s6gRecapPt(0.10 + i * 0.158, g);
        var on = clamp(st.dot[i] || 0, 0, 1);
        var cur = (st.cur === i);
        var col = cur ? C.verm : (on > 0.02 ? C.ink : C.light);
        var labLines = (g.narrow && TR6_RECAP_TEXT[i].lines) ? TR6_RECAP_TEXT[i].lines : [TR6_RECAP_TEXT[i].label];
        for (var li = 0; li < labLines.length; li++) {
          text(labLines[li], p[0], p[1] + rad + lfs * 0.95 + lgap * li, {
            size: lfs, color: col, alpha: a * (on > 0.02 ? 0.95 : 0.55),
            maxWidth: (g.x1 - g.x0) * 0.158 * 1.35
          });
        }
      }
    }

    /* --- 狭幅の型カード（エンジンは 10 / 9.4px なので描き直す） --- */
    if (mobileCards) {
      var cols = 2, rows = 3;
      var gapX = W * 0.03, gapY = H * 0.05;
      var areaW = W * 0.90, areaH = H * 0.74;
      var cardW = (areaW - gapX * (cols - 1)) / cols;
      var cardH = (areaH - gapY * (rows - 1)) / rows;
      var y0 = H * 0.12;
      for (i = 0; i < 5; i++) {
        var row = Math.floor(i / cols);
        var inRow = Math.min(cols, 5 - row * cols);
        var rowW = cardW * inRow + gapX * (inRow - 1);
        var cx = (W - rowW) / 2 + (i % cols) * (cardW + gapX);
        var cy = y0 + row * (cardH + gapY);
        var on2 = st.typeOn[i] || 0;
        var lit2 = (on2 > 0) ? (st.typeLit[i] == null ? 0 : st.typeLit[i]) : 0;
        var box = Math.min(cardH * 0.58, cardW * 0.24);
        var tx = cx + cardW * 0.06 + box + cardW * 0.05;
        var tw = Math.max(20, cardW - (tx - cx) - cardW * 0.03);
        var tsz = Math.max(10.5, Math.min(12.5, 11 * fx()));
        var ssz = Math.max(9.5, Math.min(10.5, 9.6 * fx()));
        var colT = (on2 > 0 && lit2 > 0.5) ? C.verm : (on2 > 0 ? C.ink : C.light);
        var aa = a * (on2 < 0.001 ? 0.40 : on2);
        text(TR6_TYPE_TEXT[i][0], tx, cy + cardH * 0.36, {
          size: tsz, align: 'left', color: colT, alpha: aa, weight: 700, maxWidth: tw
        });
        text(TR6_TYPE_TEXT[i][1], tx, cy + cardH * 0.72, {
          size: ssz, align: 'left', color: colT, alpha: aa * 0.9, maxWidth: tw
        });
      }
    }

    /* --- 狭幅の事例グリッド（アイコン下のラベルが 9px になるため描き直す） --- */
    if (stackGrid && L) {
      var lsz = Math.max(9.5, Math.min(10.5, 10 * fx()));
      for (i = 0; i < 24; i++) {
        var ap = st.ex[i] || 0;
        if (ap <= 0.01) continue;
        var lit = st.exLit[i] == null ? 0 : st.exLit[i];
        var cx2 = L.gx0 + (i % L.cols) * L.cw;
        var cy2 = L.gy0 + Math.floor(i / L.cols) * L.ch;
        var al = a * ap;
        if (lit > 0.02) {
          text(TR6_EX_LABELS[i], cx2 + L.cw / 2, cy2 + L.ch * 0.78, {
            size: lsz, color: C.verm, alpha: al * lit, maxWidth: L.cw - 2
          });
        }
        if (lit < 0.98) {
          text(TR6_EX_LABELS[i], cx2 + L.cw / 2, cy2 + L.ch * 0.78, {
            size: lsz, color: C.ink, alpha: al * (1 - lit), maxWidth: L.cw - 2
          });
        }
      }
    }
  }

  /* 点灯時刻は MP3 の無音区間を実測して同期（voiceAt 0.3s 加算済み） */
  var TR6_RECAP_T = [300, 1940, 3540, 5280, 6920, 8540];
  var TR6_K1_T = [5600, 10040, 14260];
  var TR6_K2_T = [300, 6640];
  var TR6_EX_T = [
    3920, 4840, 5880, 7140, 8390, 9600, 10810, 11970, 13340, 14520, 15750, 16570,
    17870, 18960, 19950, 20740, 21760, 23160, 24270, 25390, 26640, 27920, 28790, 29930
  ];

  var TR6_EX_LABELS = [
    '測量', '地図作成', 'GPS', '屋根勾配', '橋の設計', '天体距離',
    '楽器の音', '消音機能', '音楽圧縮', '画像圧縮', 'Wi-Fi', 'ラジオ波',
    '交流電気', '心電図', '脳波', '地震波', '潮の満ち', '日の出',
    'ゲーム移動', '3D回転', 'ロボ関節', 'レーダー', 'MRI', '太陽角度'
  ];

  /* --- recap の線画（三角定規 / 円と波 / ヘッドホン / 回転 / 電波 / 波と船） */
  function tr6RecapIcon(kind, c, x, y, s) {
    var i, t, px, py;
    if (kind === 0) {
      /* 三角定規と角度 */
      c.beginPath();
      c.moveTo(x - s * 0.72, y + s * 0.62);
      c.lineTo(x + s * 0.66, y + s * 0.62);
      c.lineTo(x - s * 0.42, y - s * 0.62);
      c.closePath();
      c.stroke();
      c.beginPath();
      c.arc(x - s * 0.42, y + s * 0.62, s * 0.34, -Math.PI / 2.25, 0);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.30, y + s * 0.24);
      c.lineTo(x - s * 0.02, y + s * 0.62);
      c.lineTo(x + s * 0.16, y + s * 0.62);
      c.stroke();
    } else if (kind === 1) {
      /* 円と波 */
      c.beginPath();
      c.arc(x - s * 0.30, y, s * 0.46, 0, TAU);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.30, y);
      c.lineTo(x - s * 0.30, y - s * 0.46);
      c.stroke();
      c.beginPath();
      for (i = 0; i <= 20; i++) {
        t = i / 20;
        px = x + s * 0.10 + t * s * 0.78;
        py = y + s * 0.06 - Math.sin(t * TAU) * s * 0.34;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke();
    } else if (kind === 2) {
      /* ヘッドホン */
      c.beginPath();
      c.arc(x, y + s * 0.06, s * 0.62, Math.PI * 1.05, Math.PI * 1.95);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.60, y + s * 0.06);
      c.lineTo(x - s * 0.60, y + s * 0.50);
      c.moveTo(x + s * 0.60, y + s * 0.06);
      c.lineTo(x + s * 0.60, y + s * 0.50);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.60, y + s * 0.50);
      c.quadraticCurveTo(x - s * 0.30, y + s * 0.62, x - s * 0.06, y + s * 0.50);
      c.moveTo(x + s * 0.60, y + s * 0.50);
      c.quadraticCurveTo(x + s * 0.30, y + s * 0.62, x + s * 0.06, y + s * 0.50);
      c.stroke();
    } else if (kind === 3) {
      /* 回転の矢印と座標軸 */
      c.beginPath();
      c.arc(x, y, s * 0.52, -Math.PI * 0.75, Math.PI * 0.30);
      c.stroke();
      c.beginPath();
      c.moveTo(x + s * 0.20, y - s * 0.58);
      c.lineTo(x + s * 0.50, y - s * 0.46);
      c.lineTo(x + s * 0.24, y - s * 0.26);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.72, y);
      c.lineTo(x + s * 0.76, y);
      c.moveTo(x, y + s * 0.74);
      c.lineTo(x, y - s * 0.74);
      c.stroke();
    } else if (kind === 4) {
      /* 電波（アンテナと同心の弧） */
      c.beginPath();
      c.moveTo(x - s * 0.20, y + s * 0.68);
      c.lineTo(x, y - s * 0.10);
      c.lineTo(x + s * 0.20, y + s * 0.68);
      c.stroke();
      c.beginPath();
      c.arc(x, y - s * 0.10, s * 0.30, -Math.PI * 0.85, -Math.PI * 0.15);
      c.stroke();
      c.beginPath();
      c.arc(x, y - s * 0.10, s * 0.54, -Math.PI * 0.85, -Math.PI * 0.15);
      c.stroke();
    } else {
      /* 波と船 */
      c.beginPath();
      for (i = 0; i <= 24; i++) {
        t = i / 24;
        px = x - s * 0.86 + t * s * 1.72;
        py = y + s * 0.52 + Math.sin(t * TAU * 1.5) * s * 0.12;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.44, y + s * 0.10);
      c.lineTo(x + s * 0.44, y + s * 0.10);
      c.lineTo(x + s * 0.28, y + s * 0.44);
      c.lineTo(x - s * 0.28, y + s * 0.44);
      c.closePath();
      c.stroke();
      c.beginPath();
      c.moveTo(x, y + s * 0.10);
      c.lineTo(x, y - s * 0.44);
      c.lineTo(x + s * 0.28, y - s * 0.10);
      c.closePath();
      c.stroke();
    }
  }

  /* --- 5つの型の線画 -------------------------------------------------- */
  function tr6TypeGlyph(kind, c, x, y, s) {
    var i, t, px, py;
    if (kind === 0) {
      /* 距離を測る：直角三角形と角度 */
      c.beginPath();
      c.moveTo(x - s * 0.84, y + s * 0.60);
      c.lineTo(x + s * 0.84, y + s * 0.60);
      c.lineTo(x + s * 0.84, y - s * 0.66);
      c.closePath();
      c.stroke();
      c.beginPath();
      c.arc(x - s * 0.84, y + s * 0.60, s * 0.42, -Math.PI / 2.4, 0);
      c.stroke();
      c.setLineDash([s * 0.16, s * 0.12]);
      c.beginPath();
      c.moveTo(x - s * 0.84, y + s * 0.60);
      c.lineTo(x + s * 0.84, y - s * 0.66);
      c.stroke();
      c.setLineDash([]);
    } else if (kind === 1) {
      /* 回転：円弧の矢印と座標軸 */
      c.beginPath();
      c.moveTo(x - s * 0.86, y);
      c.lineTo(x + s * 0.86, y);
      c.moveTo(x, y + s * 0.80);
      c.lineTo(x, y - s * 0.80);
      c.stroke();
      c.beginPath();
      c.arc(x, y, s * 0.52, -Math.PI * 0.60, Math.PI * 0.55);
      c.stroke();
      c.beginPath();
      c.moveTo(x + s * 0.20, y + s * 0.50);
      c.lineTo(x + s * 0.52, y + s * 0.44);
      c.lineTo(x + s * 0.34, y + s * 0.16);
      c.stroke();
    } else if (kind === 2) {
      /* 波を表す：1周期のサイン波 */
      c.beginPath();
      c.moveTo(x - s * 0.92, y + s * 0.66);
      c.lineTo(x + s * 0.92, y + s * 0.66);
      c.moveTo(x - s * 0.92, y);
      c.lineTo(x + s * 0.92, y);
      c.stroke();
      c.beginPath();
      for (i = 0; i <= 28; i++) {
        t = i / 28;
        px = x - s * 0.88 + t * s * 1.76;
        py = y - Math.sin(t * TAU) * s * 0.56;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke();
    } else if (kind === 3) {
      /* 波を分解：複雑な波が2本に分かれる */
      c.beginPath();
      for (i = 0; i <= 24; i++) {
        t = i / 24;
        px = x - s * 0.92 + t * s * 1.0;
        py = y - (Math.sin(t * TAU) + 0.45 * Math.sin(t * TAU * 3)) * s * 0.46;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke();
      c.beginPath();
      c.moveTo(x + s * 0.12, y);
      c.lineTo(x + s * 0.36, y - s * 0.30);
      c.moveTo(x + s * 0.12, y);
      c.lineTo(x + s * 0.36, y + s * 0.30);
      c.stroke();
      c.beginPath();
      for (i = 0; i <= 16; i++) {
        t = i / 16;
        px = x + s * 0.40 + t * s * 0.52;
        py = y - s * 0.34 - Math.sin(t * TAU) * s * 0.18;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke();
      c.beginPath();
      for (i = 0; i <= 16; i++) {
        t = i / 16;
        px = x + s * 0.40 + t * s * 0.52;
        py = y + s * 0.34 - Math.sin(t * TAU * 3) * s * 0.18;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke();
    } else {
      /* 周期を読む：繰り返す波と時計 */
      c.beginPath();
      for (i = 0; i <= 28; i++) {
        t = i / 28;
        px = x - s * 0.92 + t * s * 1.84;
        py = y + s * 0.30 - Math.sin(t * TAU * 2) * s * 0.40;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke();
      c.beginPath();
      c.arc(x + s * 0.54, y - s * 0.52, s * 0.30, 0, TAU);
      c.stroke();
      c.beginPath();
      c.moveTo(x + s * 0.54, y - s * 0.52);
      c.lineTo(x + s * 0.54, y - s * 0.70);
      c.moveTo(x + s * 0.54, y - s * 0.52);
      c.lineTo(x + s * 0.68, y - s * 0.44);
      c.stroke();
    }
  }

  /* --- 24事例の線画（1つ3〜6本の簡略な図） ---------------------------- */
  function tr6ExGlyph(k, c, x, y, s) {
    var i, t, px, py;
    if (k === 0) {
      /* 測量：三脚と望遠鏡 */
      c.beginPath();
      c.moveTo(x - s * 0.52, y + s * 0.72);
      c.lineTo(x, y + s * 0.06);
      c.lineTo(x + s * 0.52, y + s * 0.72);
      c.moveTo(x, y + s * 0.06);
      c.lineTo(x, y + s * 0.72);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.36, y - s * 0.02);
      c.lineTo(x + s * 0.42, y - s * 0.42);
      c.stroke();
    } else if (k === 1) {
      /* 地図：折りたたんだ地図 */
      c.beginPath();
      c.moveTo(x - s * 0.80, y - s * 0.50);
      c.lineTo(x - s * 0.27, y - s * 0.66);
      c.lineTo(x + s * 0.27, y - s * 0.50);
      c.lineTo(x + s * 0.80, y - s * 0.66);
      c.lineTo(x + s * 0.80, y + s * 0.50);
      c.lineTo(x + s * 0.27, y + s * 0.66);
      c.lineTo(x - s * 0.27, y + s * 0.50);
      c.lineTo(x - s * 0.80, y + s * 0.66);
      c.closePath();
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.27, y - s * 0.66);
      c.lineTo(x - s * 0.27, y + s * 0.50);
      c.moveTo(x + s * 0.27, y - s * 0.50);
      c.lineTo(x + s * 0.27, y + s * 0.66);
      c.stroke();
    } else if (k === 2) {
      /* GPS：衛星と電波 */
      c.save();
      c.translate(x, y - s * 0.34);
      c.rotate(-0.35);
      c.beginPath();
      c.rect(-s * 0.26, -s * 0.18, s * 0.52, s * 0.36);
      c.stroke();
      c.beginPath();
      c.moveTo(-s * 0.44, -s * 0.18);
      c.lineTo(s * 0.44, -s * 0.18);
      c.moveTo(-s * 0.44, s * 0.18);
      c.lineTo(s * 0.44, s * 0.18);
      c.stroke();
      c.restore();
      c.beginPath();
      c.arc(x, y + s * 0.62, s * 0.28, -Math.PI * 0.85, -Math.PI * 0.15);
      c.stroke();
      c.beginPath();
      c.arc(x, y + s * 0.62, s * 0.50, -Math.PI * 0.85, -Math.PI * 0.15);
      c.stroke();
    } else if (k === 3) {
      /* 屋根勾配 */
      c.beginPath();
      c.moveTo(x - s * 0.86, y + s * 0.46);
      c.lineTo(x, y - s * 0.56);
      c.lineTo(x + s * 0.86, y + s * 0.46);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.86, y + s * 0.46);
      c.lineTo(x + s * 0.86, y + s * 0.46);
      c.moveTo(x - s * 0.86, y + s * 0.46);
      c.lineTo(x - s * 0.86, y + s * 0.72);
      c.moveTo(x + s * 0.86, y + s * 0.46);
      c.lineTo(x + s * 0.86, y + s * 0.72);
      c.stroke();
      c.beginPath();
      c.arc(x - s * 0.86, y + s * 0.46, s * 0.30, -0.62, 0);
      c.stroke();
    } else if (k === 4) {
      /* 橋の設計 */
      c.beginPath();
      c.moveTo(x - s * 0.92, y + s * 0.30);
      c.quadraticCurveTo(x, y - s * 0.72, x + s * 0.92, y + s * 0.30);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.92, y + s * 0.30);
      c.lineTo(x + s * 0.92, y + s * 0.30);
      c.moveTo(x - s * 0.56, y + s * 0.30);
      c.lineTo(x - s * 0.56, y + s * 0.64);
      c.moveTo(x + s * 0.56, y + s * 0.30);
      c.lineTo(x + s * 0.56, y + s * 0.64);
      c.stroke();
    } else if (k === 5) {
      /* 天体距離：星と視差の線 */
      c.beginPath();
      c.arc(x + s * 0.10, y - s * 0.40, s * 0.26, 0, TAU);
      c.stroke();
      for (i = 0; i < 6; i++) {
        t = i * Math.PI / 3;
        c.beginPath();
        c.moveTo(x + s * 0.10 + Math.cos(t) * s * 0.40, y - s * 0.40 + Math.sin(t) * s * 0.40);
        c.lineTo(x + s * 0.10 + Math.cos(t) * s * 0.56, y - s * 0.40 + Math.sin(t) * s * 0.56);
        c.stroke();
      }
      c.beginPath();
      c.moveTo(x - s * 0.78, y + s * 0.62);
      c.lineTo(x + s * 0.10, y - s * 0.40);
      c.lineTo(x + s * 0.50, y + s * 0.62);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.78, y + s * 0.62);
      c.lineTo(x + s * 0.50, y + s * 0.62);
      c.stroke();
    } else if (k === 6) {
      /* 楽器の音：音符と波 */
      c.beginPath();
      c.ellipse(x - s * 0.42, y + s * 0.42, s * 0.20, s * 0.15, -0.4, 0, TAU);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.24, y + s * 0.42);
      c.lineTo(x - s * 0.24, y - s * 0.50);
      c.lineTo(x + s * 0.24, y - s * 0.34);
      c.stroke();
      c.beginPath();
      for (i = 0; i <= 16; i++) {
        t = i / 16;
        px = x + s * 0.40 + t * s * 0.50;
        py = y - Math.sin(t * TAU) * s * 0.26;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke();
    } else if (k === 7) {
      /* 消音：ヘッドホンと打ち消し */
      c.beginPath();
      c.arc(x, y + s * 0.10, s * 0.56, Math.PI * 1.08, Math.PI * 1.92);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.54, y + s * 0.10);
      c.lineTo(x - s * 0.54, y + s * 0.48);
      c.moveTo(x + s * 0.54, y + s * 0.10);
      c.lineTo(x + s * 0.54, y + s * 0.48);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.28, y + s * 0.30);
      c.lineTo(x + s * 0.28, y + s * 0.30);
      c.stroke();
    } else if (k === 8) {
      /* 音楽圧縮：箱と波 */
      c.beginPath();
      c.rect(x - s * 0.78, y - s * 0.56, s * 0.62, s * 0.86);
      c.stroke();
      c.beginPath();
      for (i = 0; i <= 20; i++) {
        t = i / 20;
        px = x - s * 0.06 + t * s * 0.82;
        py = y - Math.sin(t * TAU) * s * 0.34;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.50, y - s * 0.34);
      c.lineTo(x - s * 0.44, y + s * 0.10);
      c.stroke();
    } else if (k === 9) {
      /* 画像圧縮：写真の枠と波 */
      c.beginPath();
      c.rect(x - s * 0.82, y - s * 0.58, s * 1.16, s * 0.90);
      c.stroke();
      c.beginPath();
      c.arc(x - s * 0.54, y - s * 0.32, s * 0.10, 0, TAU);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.80, y + s * 0.26);
      c.lineTo(x - s * 0.42, y - s * 0.10);
      c.lineTo(x - s * 0.06, y + s * 0.26);
      c.stroke();
      c.beginPath();
      for (i = 0; i <= 12; i++) {
        t = i / 12;
        px = x + s * 0.46 + t * s * 0.36;
        py = y - Math.sin(t * TAU) * s * 0.24;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke();
    } else if (k === 10) {
      /* Wi-Fi */
      c.beginPath();
      c.arc(x, y + s * 0.50, s * 0.18, -Math.PI * 0.85, -Math.PI * 0.15);
      c.stroke();
      c.beginPath();
      c.arc(x, y + s * 0.50, s * 0.46, -Math.PI * 0.85, -Math.PI * 0.15);
      c.stroke();
      c.beginPath();
      c.arc(x, y + s * 0.50, s * 0.74, -Math.PI * 0.85, -Math.PI * 0.15);
      c.stroke();
      c.beginPath();
      c.arc(x, y + s * 0.52, Math.max(1, s * 0.08), 0, TAU);
      c.fill();
    } else if (k === 11) {
      /* ラジオ波：アンテナ塔 */
      c.beginPath();
      c.moveTo(x - s * 0.30, y + s * 0.70);
      c.lineTo(x, y - s * 0.36);
      c.lineTo(x + s * 0.30, y + s * 0.70);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.52, y + s * 0.16);
      c.lineTo(x + s * 0.52, y + s * 0.16);
      c.moveTo(x - s * 0.36, y + s * 0.44);
      c.lineTo(x + s * 0.36, y + s * 0.44);
      c.stroke();
      c.beginPath();
      c.arc(x, y - s * 0.36, s * 0.24, -Math.PI * 0.95, -Math.PI * 0.05);
      c.stroke();
      c.beginPath();
      c.arc(x, y - s * 0.36, s * 0.42, -Math.PI * 0.95, -Math.PI * 0.05);
      c.stroke();
    } else if (k === 12) {
      /* 交流電気：サイン波とプラグ */
      c.beginPath();
      for (i = 0; i <= 24; i++) {
        t = i / 24;
        px = x - s * 0.86 + t * s * 1.72;
        py = y - Math.sin(t * TAU * 1.5) * s * 0.40;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.86, y);
      c.lineTo(x + s * 0.86, y);
      c.stroke();
      c.beginPath();
      c.moveTo(x + s * 0.66, y + s * 0.56);
      c.lineTo(x + s * 0.66, y + s * 0.74);
      c.moveTo(x + s * 0.86, y + s * 0.56);
      c.lineTo(x + s * 0.86, y + s * 0.74);
      c.stroke();
    } else if (k === 13) {
      /* 心電図 */
      c.beginPath();
      c.moveTo(x - s * 0.92, y);
      c.lineTo(x - s * 0.40, y);
      c.lineTo(x - s * 0.22, y - s * 0.46);
      c.lineTo(x - s * 0.02, y + s * 0.50);
      c.lineTo(x + s * 0.18, y);
      c.lineTo(x + s * 0.92, y);
      c.stroke();
    } else if (k === 14) {
      /* 脳波 */
      c.beginPath();
      c.moveTo(x - s * 0.92, y);
      for (i = 1; i <= 8; i++) {
        t = i / 8;
        px = x - s * 0.92 + t * s * 1.84;
        py = y - Math.sin(t * TAU * 2.4) * s * 0.34 * (0.6 + 0.4 * Math.sin(i * 1.7));
        c.lineTo(px, py);
      }
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.92, y);
      c.lineTo(x + s * 0.92, y);
      c.stroke();
    } else if (k === 15) {
      /* 地震波：地面とジグザグ */
      c.beginPath();
      c.moveTo(x - s * 0.92, y + s * 0.62);
      c.lineTo(x + s * 0.92, y + s * 0.62);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.92, y + s * 0.62);
      c.lineTo(x - s * 0.52, y + s * 0.24);
      c.lineTo(x - s * 0.28, y + s * 0.52);
      c.lineTo(x - s * 0.02, y - s * 0.16);
      c.lineTo(x + s * 0.24, y + s * 0.48);
      c.lineTo(x + s * 0.50, y + s * 0.26);
      c.lineTo(x + s * 0.92, y + s * 0.62);
      c.stroke();
    } else if (k === 16) {
      /* 潮の満ち：波と月 */
      c.beginPath();
      for (i = 0; i <= 26; i++) {
        t = i / 26;
        px = x - s * 0.92 + t * s * 1.84;
        py = y + s * 0.34 - Math.sin(t * TAU * 1.5) * s * 0.20;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke();
      c.beginPath();
      c.arc(x + s * 0.36, y - s * 0.38, s * 0.30, 0, TAU);
      c.stroke();
      c.beginPath();
      c.arc(x + s * 0.48, y - s * 0.44, s * 0.26, Math.PI * 0.6, Math.PI * 1.6);
      c.stroke();
    } else if (k === 17) {
      /* 日の出：水平線と昇る太陽 */
      c.beginPath();
      c.moveTo(x - s * 0.92, y + s * 0.34);
      c.lineTo(x + s * 0.92, y + s * 0.34);
      c.stroke();
      c.beginPath();
      c.arc(x, y + s * 0.34, s * 0.38, Math.PI, TAU);
      c.stroke();
      for (i = 0; i < 5; i++) {
        t = -Math.PI * 0.85 + i * Math.PI * 0.42;
        c.beginPath();
        c.moveTo(x + Math.cos(t) * s * 0.52, y + s * 0.34 + Math.sin(t) * s * 0.52);
        c.lineTo(x + Math.cos(t) * s * 0.68, y + s * 0.34 + Math.sin(t) * s * 0.68);
        c.stroke();
      }
    } else if (k === 18) {
      /* ゲーム移動：斜めの矢印とキャラ */
      c.beginPath();
      c.arc(x - s * 0.52, y + s * 0.42, s * 0.20, 0, TAU);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.40, y + s * 0.10);
      c.lineTo(x + s * 0.54, y - s * 0.52);
      c.stroke();
      c.beginPath();
      c.moveTo(x + s * 0.54, y - s * 0.52);
      c.lineTo(x + s * 0.26, y - s * 0.54);
      c.moveTo(x + s * 0.54, y - s * 0.52);
      c.lineTo(x + s * 0.48, y - s * 0.22);
      c.stroke();
    } else if (k === 19) {
      /* 3D回転：立方体 */
      c.beginPath();
      c.rect(x - s * 0.62, y - s * 0.30, s * 0.80, s * 0.66);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.62, y - s * 0.30);
      c.lineTo(x - s * 0.34, y - s * 0.58);
      c.lineTo(x + s * 0.46, y - s * 0.58);
      c.lineTo(x + s * 0.18, y - s * 0.30);
      c.moveTo(x + s * 0.18, y - s * 0.30);
      c.lineTo(x + s * 0.18, y + s * 0.36);
      c.moveTo(x + s * 0.46, y - s * 0.58);
      c.lineTo(x + s * 0.46, y + s * 0.08);
      c.lineTo(x + s * 0.18, y + s * 0.36);
      c.stroke();
    } else if (k === 20) {
      /* ロボ関節：腕と関節 */
      c.beginPath();
      c.moveTo(x - s * 0.80, y + s * 0.56);
      c.lineTo(x - s * 0.18, y - s * 0.10);
      c.lineTo(x + s * 0.56, y - s * 0.52);
      c.stroke();
      c.beginPath();
      c.arc(x - s * 0.18, y - s * 0.10, s * 0.16, 0, TAU);
      c.stroke();
      c.beginPath();
      c.arc(x + s * 0.56, y - s * 0.52, s * 0.10, 0, TAU);
      c.stroke();
      c.beginPath();
      c.arc(x - s * 0.18, y - s * 0.10, s * 0.38, -Math.PI * 0.9, -Math.PI * 0.1);
      c.stroke();
    } else if (k === 21) {
      /* レーダー：扇形と走査線 */
      c.beginPath();
      c.arc(x, y + s * 0.52, s * 0.76, -Math.PI * 0.85, -Math.PI * 0.15);
      c.stroke();
      c.beginPath();
      c.moveTo(x, y + s * 0.52);
      c.lineTo(x - s * 0.58, y + s * 0.24);
      c.stroke();
      c.beginPath();
      c.moveTo(x, y + s * 0.52);
      c.lineTo(x + s * 0.16, y - s * 0.18);
      c.stroke();
      c.beginPath();
      c.arc(x + s * 0.30, y - s * 0.02, s * 0.06, 0, TAU);
      c.fill();
    } else if (k === 22) {
      /* MRI：大きな輪と寝台 */
      c.beginPath();
      c.arc(x - s * 0.10, y - s * 0.06, s * 0.56, 0, TAU);
      c.stroke();
      c.beginPath();
      c.arc(x - s * 0.10, y - s * 0.06, s * 0.34, 0, TAU);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.90, y + s * 0.44);
      c.lineTo(x + s * 0.52, y + s * 0.44);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.90, y + s * 0.44);
      c.lineTo(x - s * 0.90, y + s * 0.66);
      c.moveTo(x + s * 0.52, y + s * 0.44);
      c.lineTo(x + s * 0.52, y + s * 0.66);
      c.stroke();
    } else {
      /* 太陽角度：太陽と傾けたパネル */
      c.beginPath();
      c.arc(x - s * 0.46, y - s * 0.46, s * 0.24, 0, TAU);
      c.stroke();
      for (i = 0; i < 5; i++) {
        t = -Math.PI * 0.8 + i * Math.PI * 0.4;
        c.beginPath();
        c.moveTo(x - s * 0.46 + Math.cos(t) * s * 0.34, y - s * 0.46 + Math.sin(t) * s * 0.34);
        c.lineTo(x - s * 0.46 + Math.cos(t) * s * 0.48, y - s * 0.46 + Math.sin(t) * s * 0.48);
        c.stroke();
      }
      c.save();
      c.translate(x + s * 0.20, y + s * 0.30);
      c.rotate(0.42);
      c.beginPath();
      c.rect(-s * 0.40, -s * 0.12, s * 0.80, s * 0.26);
      c.stroke();
      c.beginPath();
      c.moveTo(-s * 0.18, -s * 0.12);
      c.lineTo(-s * 0.18, s * 0.14);
      c.moveTo(s * 0.12, -s * 0.12);
      c.lineTo(s * 0.12, s * 0.14);
      c.stroke();
      c.restore();
      c.beginPath();
      c.moveTo(x + s * 0.20, y + s * 0.30);
      c.lineTo(x + s * 0.20, y + s * 0.66);
      c.stroke();
    }
  }

  /* --- 結び：単位円からサイン波が未来へ伸びる ------------------------- */
  function tr6DrawClose(c, w, h, a, st) {
    if (a <= 0.01) return;
    var f = trF();
    var narrow = w < 620;
    var fs = trNumSize();
    var hs = trHeadSize();
    var cx = w * (narrow ? 0.17 : 0.16), cy = h * (narrow ? 0.56 : 0.54);
    var R = Math.min(w * (narrow ? 0.10 : 0.075), h * 0.20);
    var tan = clamp(st ? (st.tan || 0) : 0, 0, 1);
    var grow = clamp(tan / 0.55, 0, 1);
    var i, u, pts;

    /* 円 */
    pts = [];
    var circFrac = clamp(tan / 0.25, 0, 1);
    for (i = 0; i <= 64; i++) {
      u = i / 64;
      if (u > circFrac) break;
      pts.push([cx + Math.cos(u * TAU - Math.PI / 2) * R, cy + Math.sin(u * TAU - Math.PI / 2) * R]);
    }
    inkPts(pts, { color: C.ink, width: Math.max(1.4, 1.7 * f), jitter: 0.3, seed: 921, alpha: a });
    inkPts([[cx - R * 1.15, cy], [cx + R * 1.15, cy]], {
      color: C.ink, width: 1, jitter: 0.1, seed: 922, alpha: a * 0.5
    });
    inkPts([[cx, cy - R * 1.15], [cx, cy + R * 1.15]], {
      color: C.ink, width: 1, jitter: 0.1, seed: 923, alpha: a * 0.5
    });

    /* 波（円の右から右端へ） */
    var wx0 = cx + R * 1.5, wx1 = w * (narrow ? 0.90 : 0.94);
    var midY = cy, amp = Math.min(h * 0.16, R * 0.85);
    var nT = Math.max(2, Math.round(96 * grow));
    pts = [];
    for (i = 0; i <= nT; i++) {
      u = grow * i / nT;
      pts.push([lerp(wx0, wx1, u), midY - amp * Math.sin(u * TAU * 2.2)]);
    }
    inkPts(pts, { color: C.verm, width: Math.max(1.8, 2.2 * f), jitter: 0.25, seed: 924, alpha: a });
    inkPts([[wx0, midY], [wx1, midY]], {
      color: C.ink, width: 1, jitter: 0.1, seed: 925, alpha: a * 0.4, dash: [4, 4]
    });
    /* 円から波へのつなぎ */
    if (grow > 0.02) {
      var p0 = [cx + R, cy];
      inkPts([p0, [wx0, midY]], {
        color: C.light, width: 1, jitter: 0.1, seed: 926, alpha: a * 0.5, dash: [3, 4]
      });
    }

    trHeading(['単位円とサイン波が、', 'ひとつの言葉になる'], a * 0.9, h * 0.075);
    text('角度とリズムで、世界を読み解く', w / 2, h * 0.88,
      { size: fs, weight: 700, color: C.verm, alpha: a * clamp((tan - 0.5) / 0.5, 0, 1), maxWidth: w * 0.94 });
  }

  /* recap / 型カードの文字（エンジンに渡すのと同じ内容を、描き直し用にも持つ） */
  var TR6_RECAP_TEXT = [
    { label: '木の測量', lines: ['木の', '測量'] },
    { label: '円と波', lines: ['円と', '波'] },
    { label: 'ヘッドホン', lines: ['ヘッド', 'ホン'] },
    { label: '回転', lines: ['回', '転'] },
    { label: '電波', lines: ['電', '波'] },
    { label: '潮と船', lines: ['潮と', '船'] }
  ];
  var TR6_TYPE_TEXT = [
    ['距離を測る', '測量・GPS'],
    ['回転と向き', 'ゲーム・3D'],
    ['波を表す', '音・潮・電気'],
    ['波を分解', '圧縮・通信'],
    ['周期を読む', '潮・季節']
  ];

  /* --- Scene 6 のデータ（4_ai.md §4） -------------------------------- */
  var TRIG6 = {
    heading: '',
    headingLines: [''],
    kindsTitle: '',
    recap: [
      { label: '木の測量', lines: ['木の', '測量'], draw: function (c, x, y, s) { tr6RecapIcon(0, c, x, y, s); } },
      { label: '円と波', draw: function (c, x, y, s) { tr6RecapIcon(1, c, x, y, s); } },
      { label: 'ヘッドホン', lines: ['ヘッド', 'ホン'], draw: function (c, x, y, s) { tr6RecapIcon(2, c, x, y, s); } },
      { label: '回転', draw: function (c, x, y, s) { tr6RecapIcon(3, c, x, y, s); } },
      { label: '電波', draw: function (c, x, y, s) { tr6RecapIcon(4, c, x, y, s); } },
      { label: '潮と船', lines: ['潮と', '船'], draw: function (c, x, y, s) { tr6RecapIcon(5, c, x, y, s); } }
    ],
    types: [
      { title: TR6_TYPE_TEXT[0][0], sub: TR6_TYPE_TEXT[0][1], draw: function (c, x, y, s) { tr6TypeGlyph(0, c, x, y, s); } },
      { title: TR6_TYPE_TEXT[1][0], sub: TR6_TYPE_TEXT[1][1], draw: function (c, x, y, s) { tr6TypeGlyph(1, c, x, y, s); } },
      { title: TR6_TYPE_TEXT[2][0], sub: TR6_TYPE_TEXT[2][1], draw: function (c, x, y, s) { tr6TypeGlyph(2, c, x, y, s); } },
      { title: TR6_TYPE_TEXT[3][0], sub: TR6_TYPE_TEXT[3][1], draw: function (c, x, y, s) { tr6TypeGlyph(3, c, x, y, s); } },
      { title: TR6_TYPE_TEXT[4][0], sub: TR6_TYPE_TEXT[4][1], draw: function (c, x, y, s) { tr6TypeGlyph(4, c, x, y, s); } }
    ],
    examples: [],
    close: tr6DrawClose,
    t: { recap: TR6_RECAP_T, k1: TR6_K1_T, k2: TR6_K2_T, ex: TR6_EX_T }
  };
  for (var tr6ei = 0; tr6ei < 24; tr6ei++) {
    (function (idx) {
      TRIG6.examples.push({
        label: TR6_EX_LABELS[idx],
        draw: function (c, x, y, s) { tr6ExGlyph(idx, c, x, y, s); }
      });
    }(tr6ei));
  }

  /* ================================================================== */
  /* 体験（ta / tp / td）の状態とプロンプト                               */
  /* ================================================================== */
  function tr2SetTheta(v) {
    var d = Math.round(v / 5) * 5;
    d = ((d % 360) + 360) % 360;
    S.tr2Theta = d;
    syncCanvasA11y();
    trSyncReadout();
  }
  function tr3SetDelta(v) {
    var d = clamp(Math.round(v / 5) * 5, 0, 180);
    S.tr3Delta = d;
    if (nValue) nValue.textContent = d + '\u00B0';
    trSyncReadout();
  }
  function tr4SetTheta(v) {
    var d = Math.round(v / 5) * 5;
    d = ((d % 360) + 360) % 360;
    S.tr4Theta = d;
    syncCanvasA11y();
    trSyncReadout();
  }

  /* 待機中パネルの数値（ta / tp / td のときだけ） */
  function trPromptText() {
    var k = promptKind();
    if (k === 'ta') {
      var th = ((S.tr2Theta % 360) + 360) % 360;
      var r = th * DEG;
      return '\u03B8 = ' + th + '\u00B0 ／ sin ' + trFmt(Math.sin(r), 2) +
        ' ／ cos ' + trFmt(Math.cos(r), 2);
    }
    if (k === 'tp') {
      var d = tr3DeltaDeg();
      return '波のズレ ' + d + '\u00B0 ／ 合体した波の大きさ ' + trFmt(tr3SumSize(), 2) + '倍';
    }
    if (k === 'td') {
      var th2 = ((S.tr4Theta % 360) + 360) % 360;
      var r2 = th2 * DEG;
      return '\u03B8 = ' + th2 + '\u00B0 ／ 横の速さ ' + trFmt(10 * Math.cos(r2), 1) +
        ' ／ 縦の速さ ' + trFmt(10 * Math.sin(r2), 1);
    }
    return '';
  }

  /* コアの draw() は未登録の kind で「x = …／傾き…」を readout に書く。
     外部単元の数値が上書きされないよう、readout の書き換えを監視して戻す。 */
  var trReadoutLock = false;
  function trSyncReadout() {
    var want = trPromptText();
    if (!want || !readoutEl) return;
    if (readoutEl.textContent === want) return;
    trReadoutLock = true;
    readoutEl.textContent = want;
    trReadoutLock = false;
  }
  function trInstallReadoutFix() {
    if (!readoutEl || !window.MutationObserver) return;
    try {
      new window.MutationObserver(function () {
        if (trReadoutLock) return;
        if (mode !== 'waiting') return;
        trSyncReadout();
      }).observe(readoutEl, { childList: true, characterData: true, subtree: true });
    } catch (e) { /* 監視できない環境では従来どおり */ }
  }

  /* --- キャンバス直接ドラッグ（ta / td） ------------------------------ */
  var trDragging = false;
  function trDragKind() {
    if (mode !== 'waiting') return '';
    var k = promptKind();
    return (k === 'ta' || k === 'td') ? k : '';
  }
  function trAngleAt(ev, cx, cy) {
    var rect = canvas.getBoundingClientRect();
    var px = (ev.clientX - rect.left) * (W / Math.max(1, rect.width));
    var py = (ev.clientY - rect.top) * (H / Math.max(1, rect.height));
    var deg = Math.atan2(cy - py, px - cx) * 180 / Math.PI;
    if (deg < 0) deg += 360;
    return Math.round(deg / 5) * 5;
  }
  function trMoveDrag(ev) {
    var k = trDragKind();
    if (!k) return;
    if (k === 'ta') {
      var g2 = tr2Geo();
      tr2SetTheta(trAngleAt(ev, g2.cx, g2.cy));
    } else {
      var g4 = tr4Geo();
      tr4SetTheta(trAngleAt(ev, g4.cx, g4.cy));
    }
  }
  canvas.addEventListener('pointerdown', function (ev) {
    if (!trDragKind()) return;
    trDragging = true;
    try { canvas.setPointerCapture(ev.pointerId); } catch (e) { /* noop */ }
    trMoveDrag(ev);
    ev.preventDefault();
  });
  canvas.addEventListener('pointermove', function (ev) {
    if (!trDragging) return;
    if (!trDragKind()) { trDragging = false; return; }
    trMoveDrag(ev);
    ev.preventDefault();
  });
  canvas.addEventListener('pointerup', function () { trDragging = false; });
  canvas.addEventListener('pointercancel', function () { trDragging = false; });
  canvas.addEventListener('pointerleave', function () { trDragging = false; });

  var TR_PROMPTS = {
    ta: {
      title: '円の上の点を動かしてみよう',
      hint: '円のまわりをドラッグ（または ← → キー）すると、角度と sin・cos、右の波の高さが同時に変わります。',
      drag: {
        min: 0, max: 355, step: 5,
        label: '円の上の点。左右の矢印キーで角度を5度ずつ動かせます。',
        get: function () { return S.tr2Theta; },
        set: function (v) { tr2SetTheta(v); },
        valueNow: function () { return String(((S.tr2Theta % 360) + 360) % 360); },
        valueText: function () { return trPromptText(); }
      },
      readout: function () { trSyncReadout(); }
    },
    tp: {
      title: '波のズレを動かしてみよう',
      hint: 'スライダー（または ← → キー）で波のズレを変えると、波が強め合ったり、ぴたりと消えたりします。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: '波のズレ',
        min: 0, max: 180, step: 5,
        get: function () { return tr3DeltaDeg(); },
        set: function (v) { tr3SetDelta(v); },
        format: function (v) { return String(tr3DeltaDeg()); },
        valueText: function () { return '波のズレ ' + tr3DeltaDeg() + '度、合体した波の大きさ ' + trFmt(tr3SumSize(), 2) + '倍'; }
      },
      onShow: function () { if (nValue) nValue.textContent = tr3DeltaDeg() + '\u00B0'; },
      readout: function () { trSyncReadout(); }
    },
    td: {
      title: '向きを回してみよう',
      hint: 'キャラクターのまわりをドラッグ（または ← → キー）すると、向きと横・縦の成分が入れ替わります。',
      drag: {
        min: 0, max: 355, step: 5,
        label: 'キャラクターの向き。左右の矢印キーで5度ずつ回せます。',
        get: function () { return S.tr4Theta; },
        set: function (v) { tr4SetTheta(v); },
        valueNow: function () { return String(((S.tr4Theta % 360) + 360) % 360); },
        valueText: function () { return trPromptText(); }
      },
      readout: function () { trSyncReadout(); }
    }
  };

  /* ================================================================== */
  /* 25ステップ（4_ai.md §3 のセリフ・dur・voiceAt をそのまま）           */
  /* ================================================================== */
  var STEPS_TRIG = [
    /* ---- Scene 1：届かない高さを測る ---- */
    {
      id: 'tr1-tree', unit: 'trig', scene: 1, dur: 8500, voiceAt: 0.3,
      speech: '高い木や山の高さ。巻き尺で直接測るのは大変ですが、離れた距離と見上げる角度なら、地上で測れます。',
      enter: function () { tr1Enter(0); },
      tick: function (p, ms) { tr1Tick(0, ms); }
    },
    {
      id: 'tr1-ratio', unit: 'trig', scene: 1, dur: 10000, voiceAt: 0.3,
      speech: '直角三角形は、角度が同じなら、大きくしても小さくしても、辺の長さの比が変わりません。斜めに対する高さがサイン、底辺がコサイン、底辺に対する高さがタンジェントです。',
      enter: function () { tr1Enter(1); },
      tick: function (p, ms) { tr1Tick(1, ms); }
    },
    {
      id: 'tr1-calc', unit: 'trig', scene: 1, dur: 6400, voiceAt: 0.3,
      speech: 'だから、距離にタンジェントをかけるだけで、登らなくても高さが計算できるんです。',
      enter: function () { tr1Enter(2); },
      tick: function (p, ms) { tr1Tick(2, ms); }
    },
    {
      id: 'tr1-survey', unit: 'trig', scene: 1, dur: 9000, voiceAt: 0.3,
      speech: '直接歩けない遠くの山の位置も測れます。距離が分かっている二つの地点から目標を見る角度をそれぞれ測れば、三角形の形が一つに決まり、山までの距離と位置が計算できるんです。こうして三角形をつなげて地図を作るのが三角測量で、今の位置測位の考え方の土台になっています。',
      enter: function () { tr1Enter(3); },
      tick: function (p, ms) { tr1Tick(3, ms); }
    },
    {
      id: 'tr1-roof', unit: 'trig', scene: 1, dur: 10800, voiceAt: 0.3,
      speech: '家の設計でも三角比が使われます。たとえば家の横幅を10メートルとすると、屋根の傾きとコサインを使って斜めの長さを先に計算できます。同じ横幅10メートルでも、角度を20度から45度へ急にするほど斜めが伸びて、必要な材料が多くなる見積もりまで立てられるんです。',
      enter: function () { tr1Enter(4); },
      tick: function (p, ms) { tr1Tick(4, ms); }
    },
    /* ---- Scene 2：円が回ると、波が生まれる ---- */
    {
      id: 'tr2-circle', unit: 'trig', scene: 2, dur: 8500, voiceAt: 0.4,
      speech: '今度は、半径が1の円の上をぐるぐる回る点を考えましょう。円の中に直角三角形を作ると、斜めが1なので、横の位置がそのままコサイン、高さがそのままサインになるんです。',
      enter: function () { tr2Enter(0); },
      tick: function (p, ms) { tr2Tick(0, ms); }
    },
    {
      id: 'tr2-wave', unit: 'trig', scene: 2, dur: 9500, voiceAt: 0.3,
      speech: '円を回しながら、その高さを右へ時間の流れに沿って記録すると、きれいな波が現れます。これがサイン波です。',
      enter: function () { tr2Enter(1); },
      tick: function (p, ms) { tr2Tick(1, ms); }
    },
    {
      id: 'tr2-play', unit: 'trig', scene: 2, dur: 7500, voiceAt: 0.3,
      interactive: true, interactiveKind: 'ta',
      speech: '円の上の点を動かして、角度と波の高さがどうつながるか、確かめてみましょう。',
      enter: function () { tr2Enter(2); },
      tick: function (p, ms) { tr2Tick(2, ms); }
    },
    {
      id: 'tr2-params', unit: 'trig', scene: 2, dur: 9000, voiceAt: 0.3,
      speech: '波の高さや細かさを変えれば、ゆったりした揺れから、細かな振動まで、あらゆる波を式で表せます。',
      enter: function () { tr2Enter(3); },
      tick: function (p, ms) { tr2Tick(3, ms); }
    },
    /* ---- Scene 3：音を足して、つくる・消す ---- */
    {
      id: 'tr3-sound', unit: 'trig', scene: 3, dur: 8500, voiceAt: 0.3,
      speech: '音の正体は空気の波です。高い音ほど波が細かく、大きな音ほど波の振れ幅が大きくなります。',
      enter: function () { tr3Enter(0); },
      tick: function (p, ms) { tr3Tick(0, ms); }
    },
    {
      id: 'tr3-synth', unit: 'trig', scene: 3, dur: 7000, voiceAt: 0.3,
      speech: '楽器の豊かな音色も、実は単純なサイン波を何本も足し合わせてできています。',
      enter: function () { tr3Enter(1); },
      tick: function (p, ms) { tr3Tick(1, ms); }
    },
    {
      id: 'tr3-play', unit: 'trig', scene: 3, dur: 7500, voiceAt: 0.3,
      interactive: true, interactiveKind: 'tp',
      speech: '同じ位置で波の高さを足し合わせます。1周期を360度として、二つ目の波をちょうど半分の180度ずらすと山と谷が重なり、打ち消し合って音がぴたりと消えます。ズレを動かして確かめてみましょう。',
      enter: function () { tr3Enter(2); },
      tick: function (p, ms) { tr3Tick(2, ms); }
    },
    {
      id: 'tr3-nc', unit: 'trig', scene: 3, dur: 9000, voiceAt: 0.3,
      speech: '外の騒音をマイクで拾い、山と谷をひっくり返した逆向きの波を同時に出して打ち消す、ノイズキャンセリングイヤホンもこの仕組みです。',
      enter: function () { tr3Enter(3); },
      tick: function (p, ms) { tr3Tick(3, ms); }
    },
    /* ---- Scene 4：ゲームとCGの動きを操る ---- */
    {
      id: 'tr4-move', unit: 'trig', scene: 4, dur: 9500, voiceAt: 0.3,
      speech: 'ゲームのキャラクターを斜めに動かすとき、右と上に同じだけ進むと斜めだけ約1.4倍速くなってしまいます。そこで横をコサイン、縦をサインで分けると、どの向きでも同じ速さで進めるんです。',
      enter: function () { tr4Enter(0); },
      tick: function (p, ms) { tr4Tick(0, ms); }
    },
    {
      id: 'tr4-play', unit: 'trig', scene: 4, dur: 7000, voiceAt: 0.3,
      interactive: true, interactiveKind: 'td',
      speech: 'キャラクターの向きをぐるっと回して、横と縦の成分がどう入れ替わるか試してみましょう。',
      enter: function () { tr4Enter(1); },
      tick: function (p, ms) { tr4Tick(1, ms); }
    },
    {
      id: 'tr4-rot', unit: 'trig', scene: 4, dur: 9000, voiceAt: 0.3,
      speech: '写真や3Dモデルは、たくさんの『点の集まり』でできています。画面の中で物体をくるっと回すには、それぞれの点を円の上で角度だけ動かした新しい横と縦の位置を計算し直す必要があります。円上の位置を表すサインとコサインが、ここでも大活躍しているんです。',
      enter: function () { tr4Enter(2); },
      tick: function (p, ms) { tr4Tick(2, ms); }
    },
    {
      id: 'tr4-light', unit: 'trig', scene: 4, dur: 11200, voiceAt: 0.3,
      speech: 'CGで物の明るさを描くときも使います。光は正面から当たると一番明るく、斜めになるほど暗くなりますよね。面の正面を向く矢印と光の角度を測ると、0度で1、90度で0になるコサインの数値が、そのまま明るさを表してくれるんです。実はこの、2つの矢印の向きとコサインを組み合わせる計算が、あとの『ベクトル』の単元で学ぶ『内積』そのものにつながっているんです。',
      enter: function () { tr4Enter(3); },
      tick: function (p, ms) { tr4Tick(3, ms); }
    },
    /* ---- Scene 5：見えない波を分解し、自然を読む ---- */
    {
      id: 'tr5-fourier', unit: 'trig', scene: 5, dur: 10500, voiceAt: 0.3,
      speech: '音楽をそのままデータにすると容量がとても大きくなります。そこでどんなに複雑な音の波も、高さの違う単純なサイン波の足し算に分解し、人の耳に聞こえない高い波を少し削って軽くするんです。これが音楽の圧縮、MP3の仕組みです。',
      enter: function () { tr5Enter(0); },
      tick: function (p, ms) { tr5Tick(0, ms); }
    },
    {
      id: 'tr5-spectrum', unit: 'trig', scene: 5, dur: 10900, voiceAt: 0.3,
      speech: '分解した波を、1秒間の揺れの回数、つまり『周波数』ごとに棒グラフへ並べると、どの高さの波がどれだけ混ざっているか一目で分かります。これを使えば、スマホの音声認識や、飛び交うWi-Fiやラジオの電波から欲しい信号だけを取り出すこともできるんです。',
      enter: function () { tr5Enter(1); },
      tick: function (p, ms) { tr5Tick(1, ms); }
    },
    {
      id: 'tr5-nature', unit: 'trig', scene: 5, dur: 10000, voiceAt: 0.3,
      speech: '波は音だけではありません。潮の満ち引きや季節の気温、向きが交互に入れ替わりながら家庭に届く交流の電気も、すべて三角関数の波。繰り返す自然のリズムを、数式で予測できるんです。',
      enter: function () { tr5Enter(2); },
      tick: function (p, ms) { tr5Tick(2, ms); }
    },
    /* ---- Scene 6：角度と波で世界を読み解く ---- */
    {
      id: 'tr6-recap', unit: 'trig', scene: 6, dur: 13300, voiceAt: 0.3,
      speech: '木の測量、円とサイン波、音の打ち消し、ゲームの回転、電波の分解、潮の満ち引き。どれも三角比と三角関数が働いていました。',
      enter: function () { tr6Enter(0); },
      tick: function (p, ms) { tr6Tick(0, ms); }
    },
    {
      id: 'tr6-kinds-1', unit: 'trig', scene: 6, dur: 16000, voiceAt: 0.3,
      speech: '三角比や三角関数の使い方は、大きく五つあります。一つ目は、角度から遠い距離や高さを測ること。二つ目は、円運動や回転を計算すること。三つ目は、音や潮の満ち引きなどの波を表すこと。',
      enter: function () { tr6Enter(1); },
      tick: function (p, ms) { tr6Tick(1, ms); }
    },
    {
      id: 'tr6-kinds-2', unit: 'trig', scene: 6, dur: 10900, voiceAt: 0.3,
      speech: '四つ目は、複雑な波を単純な波に分解して圧縮や通信に使うこと。五つ目は、繰り返す自然のリズムを予測することです。',
      enter: function () { tr6Enter(2); },
      tick: function (p, ms) { tr6Tick(2, ms); }
    },
    {
      id: 'tr6-many', unit: 'trig', scene: 6, dur: 26500, voiceAt: 0.3,
      speech: '角度や波や回転がある場所なら、なんでも。測量、地図作成、GPS、屋根の勾配、橋の設計、天体の距離、楽器の音、消音イヤホン、音楽圧縮、画像圧縮、Wi-Fi、ラジオ波。交流電気、心電図、脳波、地震波、潮の満ち引き、日の出時刻、ゲーム移動、3D回転、ロボット関節、レーダー、MRI、太陽光角度。',
      enter: function () { tr6Enter(3); },
      tick: function (p, ms) { tr6Tick(3, ms); }
    },
    {
      id: 'tr6-close', unit: 'trig', scene: 6, dur: 11300, voiceAt: 0.5,
      speech: '三角形から始まり、やがて宇宙を満たす波までをつなぐ言葉。三角関数は、角度とリズムで世界を読み解く道具なんです。',
      enter: function () { tr6Enter(4); },
      tick: function (p, ms) { tr6Tick(4, ms); }
    }
  ];

  /* ================================================================== */
  /* 登録                                                                */
  /* ================================================================== */
  trInstallReadoutFix();

  registerExternalUnit({
    key: 'trig',
    exGlyph: tr6ExGlyph,
    order: 4,
    title: '三角比・三角関数 — 距離を測り、波を描く',
    short: '三角関数',
    sceneTitles: {
      1: '届かない高さを測る',
      2: '円が回ると、波が生まれる',
      3: '音を足して、つくる・消す',
      4: 'ゲームとCGの動きを操る',
      5: '見えない波を分解し、自然を読む',
      6: '角度と波で世界を読み解く'
    },
    total: 6,
    endTitle: '角度と波を読めば、見えない世界がつながる',
    endText: '山の測量も、単位円と波も、音の合成も、ゲームの回転も、電波や潮のリズムも。三角比と三角関数は、距離と波を操る共通の言葉です。',
    canvasLabel: '紙に描いた手描き風のアニメーション。木の高さの測量、三角測量の網、屋根の勾配、単位円とサイン波、音の合成と打ち消し、ゲームの移動と3D回転、フーリエ分解と潮の満ち引きを6つのシーンで表示します。',
    cardMeta: '全6シーン・約5分',
    cardSvg: '<svg viewBox="0 0 120 72" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M8 58 L 8 24 L 40 58 Z"/>' +
      '<path d="M8 58 L 40 58" opacity=".45"/>' +
      '<path d="M52 40 C 60 22 68 22 76 40 C 84 58 92 58 100 40 L 112 47"/>' +
      '<circle cx="8" cy="58" r="2.6" fill="currentColor" stroke="none"/>' +
      '</svg>',
    steps: STEPS_TRIG,
    audioMs: TR_AUDIO,
    prompts: TR_PROMPTS,
    draw: function () {
      if (S.tr1A > 0.01) tr1Draw(S.tr1A);
      if (S.tr2A > 0.01) tr2Draw(S.tr2A);
      if (S.tr3A > 0.01) tr3Draw(S.tr3A);
      if (S.tr4A > 0.01) tr4Draw(S.tr4A);
      if (S.tr5A > 0.01) tr5Draw(S.tr5A);
      if (S.tr6A > 0.01) tr6Draw(S.tr6A);
    },
    resetState: function () { trResetAll(); },
    resetStep: function (st) { trResetStep(st); },
    alphas: [
      ['tr1A', 'tr1AT'], ['tr2A', 'tr2AT'], ['tr3A', 'tr3AT'],
      ['tr4A', 'tr4AT'], ['tr5A', 'tr5AT'], ['tr6A', 'tr6AT']
    ]
  });
}());
