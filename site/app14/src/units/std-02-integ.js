/* ================================================================== */
/* 単元2「積分 — 変化するものを細かく分けて積み上げる道具」（標準版）      */
/*   src/units/std-02-integ.js                                         */
/*   台本の正本: docs/app14-scripts/02-積分.md（全5シーン・12ステップ）   */
/*   厳密版（integ）とはキー・状態・プロンプトを完全に分離する。           */
/*   （key: integ_std / ステップID is1-* 〜 is5-* / S.is1A〜S.is5A /      */
/*     プロンプト is_strips・is_slices）                                  */
/*   Scene 2 の花瓶の輪切りと Scene 4 の宇宙船2段階積分は、               */
/*   厳密版 integ（template.html）と同等の描画品質で実装する。             */
/* ================================================================== */
(function () {
  'use strict';

  /* 音声の実測長（ビルド後に自動更新される。手で書き換えない） */
  var STD_AUDIO_MS = {
    /*__AUTO_AUDIO_MS__*/
    'is1-hook': 23200,
    'is1-rect': 19470,
    'is1-strips': 38320,
    'is1-play': 8670,
    'is2-vase': 19540,
    'is2-3dp': 13320,
    'is2-play': 8352,
    'is3-bell': 18240,
    'is3-area': 32260,
    'is4-space1': 24690,
    'is4-space2': 24270,
    'is5-wrap': 27540,
  };

  /* ------------------------------------------------------------------ */
  /* 体験（スライダー）の範囲                                            */
  /* ------------------------------------------------------------------ */
  var IS_STRIP_MIN = 4, IS_STRIP_MAX = 64, IS_STRIP_DEF = 8;
  var IS_SLICE_MIN = 4, IS_SLICE_MAX = 48, IS_SLICE_DEF = 6;
  var IS_MISSION_N = 32;

  /* ------------------------------------------------------------------ */
  /* 共通の小道具（文字サイズはテンプレート共通の fs* だけを使う）        */
  /* ------------------------------------------------------------------ */
  function isNarrow() { return W < 560; }
  function isLW() { return Math.max(1.15, 1.4 * fx()); }
  function isCue(p, a, b) { return clamp((p - a) / ((b - a) || 1), 0, 1); }
  function isEase(t) {
    t = clamp(t, 0, 1);
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }

  /* 見出し（行配列。狭幅でもはみ出さないよう maxWidth を必ず渡す） */
  function isHead(lines, alpha) {
    if (alpha <= 0.01) return;
    var s = fsTitle();
    var i;
    var y0 = H * (isNarrow() ? 0.038 : 0.055);
    for (i = 0; i < lines.length; i++) {
      text(lines[i], W * 0.5, y0 + s * 0.9 + i * s * 1.45, {
        size: s, weight: 700, alpha: alpha, maxWidth: W * 0.94
      });
    }
  }

  /* 下部キャプション（スライダー表示中はその上へ逃がす） */
  function isCap(lines, alpha, color) {
    if (alpha <= 0.01) return;
    var s = isNarrow() ? Math.max(10, fsNote()) : fsNote();
    var rs = sliderReserve();
    var base = (rs > 0.5) ? (H - rs - 6) : H * 0.947;
    base -= (lines.length - 1) * s * 1.45;
    for (var i = 0; i < lines.length; i++) {
      text(lines[i], W * 0.5, base + i * s * 1.45, {
        size: s, alpha: alpha, color: color || C.ink, maxWidth: W * 0.92
      });
    }
  }

  /* 数値を横一列に並べる（items: [{ t, color, size }]） */
  function isStatRow(items, y, alpha) {
    if (alpha <= 0.01) return;
    var n = items.length;
    for (var i = 0; i < n; i++) {
      var it = items[i];
      var size = it.size == null ? (isNarrow() ? fsNote() : fsValue()) : it.size;
      text(it.t, W * (0.5 / n + i / n), y, {
        size: size, weight: 700, color: it.color || C.ink,
        alpha: alpha, maxWidth: W * (0.94 / n)
      });
    }
  }

  function isDot(x, y, r, color, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, Math.max(0.8, r), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  /* 多角形を薄く塗る */
  function isFillPoly(pts, fill, alpha) {
    if (!pts || pts.length < 3 || alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.restore();
  }

  /* 手描き風の矢印 */
  function isArrow(x1, y1, x2, y2, color, alpha, width) {
    if (alpha <= 0.02) return;
    inkPts([[x1, y1], [x2, y2]], {
      color: color, width: width == null ? Math.max(1, 1.1 * fx()) : width,
      jitter: 0.2, seed: 33, alpha: alpha
    });
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var s = clamp(Math.hypot(x2 - x1, y2 - y1) * 0.18, 4, 9);
    inkPts([[x2, y2], [x2 - Math.cos(ang - 0.45) * s, y2 - Math.sin(ang - 0.45) * s]], {
      color: color, width: Math.max(0.9, 1 * fx()), jitter: 0.15, seed: 34, alpha: alpha
    });
    inkPts([[x2, y2], [x2 - Math.cos(ang + 0.45) * s, y2 - Math.sin(ang + 0.45) * s]], {
      color: color, width: Math.max(0.9, 1 * fx()), jitter: 0.15, seed: 35, alpha: alpha
    });
  }

  /* 角丸の四角（枠のみ／塗りは呼び出し側で） */
  function isRoundFrame(x, y, w, h, r, color, alpha, width) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;
    ctx.lineWidth = width == null ? isLW() : width;
    roundRectPath(x, y, w, h, Math.min(r, w / 2, h / 2));
    ctx.stroke();
    ctx.restore();
  }

  /* ================================================================== */
  /* 状態（S に is* を足す。resetState / resetStep で漏れなく初期化）      */
  /* ================================================================== */
  function isResetAll() {
    var i;
    for (i = 1; i <= 5; i++) {
      S['is' + i + 'Step'] = 0;
      S['is' + i + 'P'] = 0;
      S['is' + i + 'A'] = 0;
      S['is' + i + 'AT'] = 0;
    }
    S.isStripN = IS_STRIP_DEF;
    S.isSliceN = IS_SLICE_DEF;
  }

  /* シーン別アルファを全シーン分まとめて決め直す（他単元の残像も落とす） */
  function isSceneAlphas(n) {
    var i;
    for (i = 1; i <= 5; i++) S['is' + i + 'AT'] = (n === i) ? 1 : 0;
    /* テンプレート内蔵の絵（微分・積分・二次関数）は描かせない */
    S.carAT = 0; S.graphAT = 0; S.parAT = 0; S.meterAT = 0;
    S.secAT = 0; S.limitAT = 0; S.pAT = 0; S.qAT = 0;
    S.s3AT = 0; S.s4AT = 0; S.s5AT = 0; S.s5VT = 0; S.s5RT = 0; S.s6AT = 0;
    S.i1AT = 0; S.i2AT = 0; S.i3AT = 0; S.i4AT = 0; S.i5AT = 0; S.i6AT = 0;
    S.q1AT = 0; S.q2AT = 0; S.q3AT = 0; S.q4AT = 0; S.q5AT = 0; S.q6AT = 0;
  }

  function isResetStep(st) {
    var n = st ? st.scene : 0;
    resetScene3();
    resetScene4();
    resetScene5();
    resetScene6();
    isSceneAlphas(n);
  }

  /* ================================================================== */
  /* Scene 1：変わり続ける速さから「進んだ距離」をどう出す？              */
  /* ================================================================== */
  /* スピードの曲線（0〜1 の形）。横軸 0〜10 秒・縦軸 0〜20 m/s とみなす */
  function isSpeedShape(u) {
    u = clamp(u, 0, 1);
    var v = 0.24 + 0.62 * Math.sin(Math.PI * (0.06 + 0.86 * u)) + 0.06 * Math.sin(5.1 * u + 1.2);
    return clamp(v, 0.05, 1);
  }
  /* 曲線の下の本当の面積（m） */
  var IS_SPEED_TRUE = (function () {
    var n = 600, s = 0, i;
    for (i = 0; i < n; i++) s += isSpeedShape((i + 0.5) / n);
    return 200 * s / n;
  }());
  /* n 本の短冊（左端の高さ）の合計（m） */
  function isStripSum(n) {
    n = Math.max(1, Math.round(n));
    var s = 0, i;
    for (i = 0; i < n; i++) s += isSpeedShape(i / n);
    return 200 * s / n;
  }
  /* ズレ（本物との差の割合 %） */
  function isStripErrPct(n) {
    var e = (isStripSum(n) - IS_SPEED_TRUE) / IS_SPEED_TRUE * 100;
    return Math.abs(e);
  }

  function is1Geo() {
    var nw = isNarrow();
    var g = {
      x0: W * (nw ? 0.135 : 0.14),
      x1: W * (nw ? 0.935 : 0.90),
      yB: H * (nw ? 0.665 : 0.715),
      yT: H * (nw ? 0.335 : 0.275)
    };
    var rs = sliderReserve();
    if (rs > 0.5) g.yB = Math.min(g.yB, H - rs - 10);
    return g;
  }
  function is1X(g, u) { return g.x0 + clamp(u, 0, 1) * (g.x1 - g.x0); }
  function is1Y(g, v) { return g.yB - clamp(v, 0, 1) * (g.yB - g.yT); }

  function is1Axes(g, alpha, opt) {
    if (alpha <= 0.01) return;
    opt = opt || {};
    var as = fsAxis();
    inkPts([[g.x0, g.yB], [g.x1 + W * 0.008, g.yB]], {
      color: C.light, width: 1.1, jitter: 0.2, seed: 111, alpha: alpha * 0.7
    });
    inkPts([[g.x0, g.yB], [g.x0, g.yT - H * 0.016]], {
      color: C.light, width: 1.1, jitter: 0.2, seed: 112, alpha: alpha * 0.7
    });
    if (opt.xLabels) {
      for (var i = 0; i < opt.xLabels.length; i++) {
        var x = is1X(g, i / (opt.xLabels.length - 1));
        text(opt.xLabels[i], x, g.yB + as * 1.7, {
          size: as, alpha: alpha * 0.85, color: C.light, maxWidth: W * 0.2
        });
      }
    }
    if (opt.xUnit) {
      /* 軸単位はグラフ中央に置く（画面中央固定だと左右2グラフの「時間」が重なる） */
      text(opt.xUnit, (g.x0 + g.x1) / 2, g.yB + as * 3.5, {
        size: as, alpha: alpha * 0.8, color: C.light, maxWidth: W * 0.45
      });
    }
    if (opt.yUnit) {
      text(opt.yUnit, g.x0, g.yT - H * 0.028, {
        size: as, alpha: alpha * 0.8, color: C.light, maxWidth: W * 0.3
      });
    }
  }

  /* 短冊（n 本）を曲線の下に敷く */
  function is1StripsDraw(g, n, alpha, opt) {
    if (alpha <= 0.01) return;
    opt = opt || {};
    n = Math.max(1, Math.round(n));
    var a = alpha * (opt.stripA == null ? 0.85 : opt.stripA);
    for (var i = 0; i < n; i++) {
      var u0 = i / n, v = isSpeedShape(u0);
      var xa = is1X(g, u0) + 0.7, xb = is1X(g, (i + 1) / n) - 0.7;
      if (xb - xa < 0.6) xb = xa + 0.6;
      var yt = is1Y(g, v);
      var seed = 210 + (i % 11) * 3;
      isFillPoly([[xa, g.yB], [xa, yt], [xb, yt], [xb, g.yB]], 'rgba(43,91,132,0.13)', a);
      inkPts([[xa, g.yB], [xa, yt], [xb, yt], [xb, g.yB]], {
        color: C.indigo, width: Math.max(0.8, 0.95 * fx()),
        jitter: 0.12, seed: seed, alpha: a * 0.75
      });
    }
    /* 粗いときは「上端と曲線の隙間」を朱で示す */
    if (opt.showGap && n <= 16) {
      for (var k = 0; k < n; k++) {
        var ua = k / n, ub = (k + 1) / n;
        var vm = isSpeedShape((ua + ub) / 2);
        var xk = is1X(g, (ua + ub) / 2);
        var yBar = is1Y(g, isSpeedShape(ua));
        var yCur = is1Y(g, vm);
        if (yBar - yCur > 2) {
          inkPts([[xk, yBar], [xk, yCur]], {
            color: C.verm, width: Math.max(1, 1.1 * fx()),
            jitter: 0.1, seed: 240 + k, alpha: a * 0.5
          });
        }
      }
    }
  }

  function is1Curve(g, alpha, color, width, frac) {
    if (alpha <= 0.01) return;
    var pts = [], N = 96;
    var f = fractionDefault(frac);
    for (var i = 0; i <= N; i++) {
      var u = f * i / N;
      pts.push([is1X(g, u), is1Y(g, isSpeedShape(u))]);
    }
    inkPts(pts, {
      color: color || C.ink, width: width || Math.max(1.6, 2 * fx()),
      jitter: 0.18, seed: 301, alpha: alpha
    });
  }
  function fractionDefault(v) { return v == null ? 1 : clamp(v, 0, 1); }

  /* 手描き風の車（cx,cy 中心・s は全幅） */
  function is1Car(cx, cy, s, alpha) {
    if (alpha <= 0.02) return;
    var w = Math.max(16, s), h = w * 0.44;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = Math.max(1, 1.2 * fx());
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.5, cy + h * 0.20);
    ctx.lineTo(cx - w * 0.46, cy - h * 0.16);
    ctx.lineTo(cx - w * 0.20, cy - h * 0.18);
    ctx.lineTo(cx - w * 0.08, cy - h * 0.52);
    ctx.lineTo(cx + w * 0.20, cy - h * 0.52);
    ctx.lineTo(cx + w * 0.32, cy - h * 0.16);
    ctx.lineTo(cx + w * 0.48, cy - h * 0.10);
    ctx.lineTo(cx + w * 0.5, cy + h * 0.20);
    ctx.closePath();
    ctx.stroke();
    ctx.fillStyle = 'rgba(43,91,132,0.10)';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx - w * 0.24, cy + h * 0.22, Math.max(2, w * 0.10), 0, Math.PI * 2);
    ctx.moveTo(cx + w * 0.26 + Math.max(2, w * 0.10), cy + h * 0.22);
    ctx.arc(cx + w * 0.26, cy + h * 0.22, Math.max(2, w * 0.10), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  /* Step 1-1：導入（一定スピード vs 変わるスピード） */
  function is1Hook(alpha) {
    var p = S.is1P;
    var nw = isNarrow();
    isHead(nw ? ['変わり続ける速さから', '進んだ距離は？'] : ['変わり続ける速さから、進んだ距離は？'], alpha);
    var L, R;
    if (nw) {
      L = { x0: W * 0.11, x1: W * 0.92, yT: H * 0.235, yB: H * 0.40 };
      R = { x0: W * 0.11, x1: W * 0.92, yT: H * 0.55, yB: H * 0.715 };
    } else {
      L = { x0: W * 0.075, x1: W * 0.455, yT: H * 0.35, yB: H * 0.645 };
      R = { x0: W * 0.545, x1: W * 0.925, yT: H * 0.35, yB: H * 0.645 };
    }
    var aL = alpha * isCue(p, 0.02, 0.30);
    var aR = alpha * isCue(p, 0.28, 0.55);
    var as = fsAxis();
    var vs = fsValue();

    /* 左：一定スピード＝長方形 */
    if (aL > 0.02) {
      is1Axes(L, aL, { xLabels: ['0', '2'], xUnit: '時間', yUnit: '速さ' });
      var yv = L.yB - (L.yB - L.yT) * 0.62;
      isFillPoly([[L.x0, L.yB], [L.x0, yv], [L.x1, yv], [L.x1, L.yB]], 'rgba(43,91,132,0.13)', aL * 0.9);
      inkPts([[L.x0, yv], [L.x1, yv]], {
        color: C.indigo, width: Math.max(1.4, 1.7 * fx()), jitter: 0.2, seed: 401, alpha: aL
      });
      text('40 × 2 = 80km', (L.x0 + L.x1) / 2, L.yT - H * 0.045, {
        size: vs, weight: 700, alpha: aL, maxWidth: (L.x1 - L.x0) * 0.95
      });
      /* 軸単位「時間」（軸下 as*3.5）の下に置き、縦間隔を確保する */
      text('かんたん！', (L.x0 + L.x1) / 2, L.yB + as * 5.3, {
        size: as, weight: 700, color: C.indigo, alpha: aL, maxWidth: (L.x1 - L.x0) * 0.9
      });
      is1Car((L.x0 + L.x1) / 2, L.yT - H * 0.095, W * (nw ? 0.16 : 0.10), aL * 0.95);
    }

    /* 右：ぐにゃぐにゃ変わるスピード */
    if (aR > 0.02) {
      is1Axes(R, aR, { xLabels: ['0', '2'], xUnit: '時間', yUnit: '速さ' });
      var pts = [], N = 72;
      for (var i = 0; i <= N; i++) {
        var u = i / N;
        pts.push([R.x0 + u * (R.x1 - R.x0), R.yB - (R.yB - R.yT) * isSpeedShape(u)]);
      }
      inkPts(pts, {
        color: C.ink, width: Math.max(1.6, 2 * fx()), jitter: 0.2, seed: 402, alpha: aR
      });
      text('？', (R.x0 + R.x1) / 2, (R.yT + R.yB) / 2, {
        size: fsTitle() * (nw ? 1.9 : 2.3), weight: 700, color: C.verm, alpha: aR
      });
      text('全部の距離は？', (R.x0 + R.x1) / 2, R.yT - H * 0.045, {
        size: vs, weight: 700, alpha: aR, maxWidth: (R.x1 - R.x0) * 0.95
      });
      is1Car((R.x0 + R.x1) / 2, R.yT - H * 0.095, W * (nw ? 0.16 : 0.10), aR * 0.95);
    }

    /* 結論キャプションは実発話「全部で何メートル」S3（p≈0.646）に同期させる */
    isCap(nw
      ? ['変わらない速さは「たて×よこ」', '変わる速さは…？']
      : ['変わらない速さなら「速さ × 時間」＝長方形の面積。', '変わり続ける速さは、どう計算する？'],
      alpha * isCue(p, 0.63, 0.86));
  }

  /* Step 1-2：一定スピード＝長方形の面積 */
  function is1Rect(alpha) {
    var p = S.is1P;
    var g = is1Geo();
    var nw = isNarrow();
    var as = fsAxis();
    var vs = fsValue();
    isHead(nw ? ['まずは一定スピード', '長方形の面積'] : ['まずは一定スピード＝長方形の面積'], alpha);
    is1Axes(g, alpha, { xLabels: ['0', '10秒'], xUnit: '時間（秒）', yUnit: '速さ（m/s）' });

    var vRect = 0.5;                        /* 10 m/s（上限 20 m/s の半分） */
    var wFrac = isEase(isCue(p, 0.03, 0.62));
    var xr = is1X(g, wFrac);
    var yr = is1Y(g, vRect);
    if (wFrac > 0.002) {
      isFillPoly([[g.x0, g.yB], [g.x0, yr], [xr, yr], [xr, g.yB]], 'rgba(43,91,132,0.16)', alpha);
      inkPts([[g.x0, yr], [xr, yr], [xr, g.yB]], {
        color: C.indigo, width: Math.max(1.3, 1.6 * fx()), jitter: 0.2, seed: 251, alpha: alpha
      });
    }
    /* 縦横の寸法 */
    var dimA = alpha * isCue(p, 0.16, 0.42);
    if (dimA > 0.02) {
      isArrow(g.x0 - W * 0.02, g.yB, g.x0 - W * 0.02, yr, C.ink, dimA * 0.85);
      isArrow(g.x0, g.yB + as * 2.6, g.x1, g.yB + as * 2.6, C.ink, dimA * 0.85);
      text('10 m/s', g.x0 - W * 0.035, (g.yB + yr) / 2, {
        size: as, alpha: dimA, align: 'right', color: C.ink, maxWidth: W * 0.2
      });
      text('10秒', (g.x0 + g.x1) / 2, g.yB + as * 4.4, {
        size: as, alpha: dimA, color: C.ink, maxWidth: W * 0.4
      });
    }
    /* 式と一致 */
    var fA = alpha * isCue(p, 0.45, 0.78);
    if (fA > 0.02) {
      text('横 10秒 × 縦 10 m/s ＝ 面積 100', W * 0.5, H * (nw ? 0.145 : 0.145), {
        size: vs, weight: 700, alpha: fA, maxWidth: W * 0.9
      });
      text('＝ 進んだ距離 100 m', W * 0.5, H * (nw ? 0.19 : 0.195), {
        size: vs, weight: 700, color: C.verm, alpha: fA, maxWidth: W * 0.9
      });
    }
    text('面積', (g.x0 + is1X(g, wFrac)) / 2, (g.yB + yr) / 2 + (g.yB - yr) * 0.25, {
      size: fsNote(), weight: 700, color: C.indigo, alpha: alpha * isCue(p, 0.2, 0.5) * 0.9,
      maxWidth: W * 0.3
    });
    isCap(nw ? ['長方形の面積＝進んだ距離'] : ['速さが一定なら、グラフの下の長方形の面積がそのまま進んだ距離。'],
      alpha * isCue(p, 0.62, 0.95));
  }

  /* Step 1-3：細い短冊に刻んで全部足す（4→8→16→64 本） */
  function is1Strips(alpha) {
    var p = S.is1P;
    var g = is1Geo();
    /* 軸単位「時間（秒）」を上げるため、このステップのグラフ下端を少し持ち上げる */
    g.yB -= H * 0.025;
    var nw = isNarrow();
    var n = p < 0.30 ? 4 : (p < 0.52 ? 8 : (p < 0.74 ? 16 : 64));
    isHead(nw ? ['変わる速さは、細い短冊に', '刻んで全部足す'] : ['変わる速さは、細い短冊に刻んで全部足す'], alpha);
    is1Axes(g, alpha, { xLabels: ['0', '10秒'], xUnit: '時間（秒）', yUnit: '速さ（m/s）' });
    is1StripsDraw(g, n, alpha, { showGap: true });
    is1Curve(g, alpha, C.ink, Math.max(1.6, 2 * fx()));

    var sum = isStripSum(n);
    var err = isStripErrPct(n);
    isStatRow([
      { t: '短冊 ' + n + ' 本', color: C.indigo },
      { t: '合計 ' + sum.toFixed(0) + ' m' },
      { t: 'ズレ ' + err.toFixed(1) + '%', color: err < 2 ? C.indigo : C.verm }
    ], H * (nw ? 0.145 : 0.14), alpha);

    /* 隅のミニ図解：微分と積分は逆向き（実発話 S6 p≈0.796〜S7 p≈0.840 に同期させ、先走りを解消する） */
    var ma = alpha * isCue(p, 0.78, 0.90);
    if (ma > 0.02) {
      /* ミニ図解を下げ、軸単位「時間（秒）」と「微分」「積分」ラベルを分離する */
      var yA = H * (nw ? 0.835 : 0.845);
      var yB2 = yA + fsNote() * 2.0;
      var cx1 = W * (nw ? 0.30 : 0.28);
      var cx2 = W * (nw ? 0.70 : 0.72);
      text('距離', cx1, yA, { size: fsNote(), weight: 700, alpha: ma, maxWidth: W * 0.16 });
      text('速さ', cx2, yA, { size: fsNote(), weight: 700, alpha: ma, maxWidth: W * 0.16 });
      isArrow(cx1 + W * 0.055, yA, cx2 - W * 0.055, yA, C.light, ma * 0.9, Math.max(1, 1 * fx()));
      text('微分', (cx1 + cx2) / 2, yA - fsNote() * 1.15, {
        size: fsNote(), alpha: ma * 0.9, color: C.light, maxWidth: W * 0.2
      });
      text('速さ', cx1, yB2, { size: fsNote(), weight: 700, alpha: ma, maxWidth: W * 0.16 });
      text('距離', cx2, yB2, { size: fsNote(), weight: 700, alpha: ma, maxWidth: W * 0.16 });
      isArrow(cx1 + W * 0.055, yB2, cx2 - W * 0.055, yB2, C.verm, ma * 0.9, Math.max(1, 1 * fx()));
      text('積分', (cx1 + cx2) / 2, yB2 - fsNote() * 1.15, {
        size: fsNote(), alpha: ma * 0.95, color: C.verm, maxWidth: W * 0.2
      });
    }
    isCap(nw ? ['刻むほどギザギザが消える'] : ['刻む幅を細かくするほど、短冊の合計は曲線の下の面積に近づく。'],
      alpha * isCue(p, 0.55, 0.9));
  }

  /* Step 1-4：体験①（短冊の本数スライダー） */
  function is1Play(alpha) {
    var g = is1Geo();
    var nw = isNarrow();
    var n = Math.round(S.isStripN || IS_STRIP_DEF);
    var sum = isStripSum(n);
    var err = isStripErrPct(n);
    isHead(nw ? ['短冊を増やして', 'ギザギザを消そう'] : ['短冊の本数を増やして、ギザギザを消そう'], alpha);
    is1Axes(g, alpha, { xLabels: ['0', '10秒'], xUnit: '時間（秒）', yUnit: '速さ（m/s）' });
    is1StripsDraw(g, n, alpha, { showGap: true });
    is1Curve(g, alpha, C.ink, Math.max(1.6, 2 * fx()));

    var done = n >= IS_MISSION_N;
    isStatRow([
      { t: '長方形の合計 ' + sum.toFixed(0) + ' m' },
      { t: '本当の面積 ' + IS_SPEED_TRUE.toFixed(0) + ' m', color: C.indigo },
      { t: 'ズレ ' + err.toFixed(1) + '%', color: done ? C.indigo : C.verm }
    ], H * (nw ? 0.148 : 0.142), alpha);

    if (done) {
      text('ピタッ！', W * 0.5, g.yB - (g.yB - g.yT) * 0.62, {
        size: fsValue(), weight: 700, color: C.verm, alpha: alpha * isCue(n, 30, 40), maxWidth: W * 0.4
      });
    }
    isCap(nw ? ['本数を増やすとズレが消える'] : ['本数を 32 本以上にすると、ギザギザのズレがほぼゼロになる。'],
      alpha);
  }

  /* ================================================================== */
  /* Scene 2：輪切りを積めば、曲がった立体も作れる                        */
  /*   （厳密版 integ の花瓶描画を標準版向けに移植）                       */
  /* ================================================================== */
  var IS_ZMAX = 10;                       /* 花瓶の高さ（cm） */
  var IS_PRINT_N = 40;                    /* 3Dプリンタの層数 */

  /* 花瓶の半径（cm）。厳密版 i3R と同じ曲線（描画・体積計算で共通） */
  function isR(z) {
    return Math.max(1, 2.2 + 0.9 * Math.sin(Math.PI * z / 5 - 0.6) - 0.05 * (z - 5) * (z - 5));
  }
  var IS_VOL_TRUE = (function () {
    var n = 400, s = 0, i, z, r;
    for (i = 0; i < n; i++) {
      z = IS_ZMAX * (i + 0.5) / n;
      r = isR(z);
      s += Math.PI * r * r * (IS_ZMAX / n);
    }
    return s;
  }());
  /* 区間 [z0, z1] 内の最小半径（内接円盤用。両端を含む 8 分割でサンプル） */
  function isSliceMinR(z0, z1) {
    var m = Infinity, i, r;
    for (i = 0; i <= 8; i++) {
      r = isR(z0 + (z1 - z0) * i / 8);
      if (r < m) m = r;
    }
    return m;
  }
  /* n 枚の円盤（区間内の最小半径＝内接円盤）の体積合計 */
  function isSliceVol(n) {
    n = Math.max(1, Math.round(n));
    var dz = IS_ZMAX / n, s = 0, k, r;
    for (k = 0; k < n; k++) {
      r = isSliceMinR(k * dz, (k + 1) * dz);
      s += Math.PI * r * r * dz;
    }
    return s;
  }
  function isSliceDiffPct(n) {
    return Math.abs(isSliceVol(n) - IS_VOL_TRUE) / IS_VOL_TRUE * 100;
  }

  function is2Geo(opt) {
    opt = opt || {};
    var nw = isNarrow();
    var as = fsAxis();
    var top = H * (opt.top == null ? (nw ? 0.225 : 0.185) : opt.top);
    var bot = H * (opt.bot == null ? (nw ? 0.815 : 0.855) : opt.bot);
    var rs = sliderReserve();
    if (rs > 0.5) bot = Math.min(bot, H - rs - as * 1.2);
    var sc = (bot - top) / IS_ZMAX;
    var cx = W * (opt.cxf == null ? 0.5 : opt.cxf);
    var targetHalf = W * (opt.halfF == null ? 0.13 : opt.halfF);
    var hsx = clamp(targetHalf / (3.05 * sc), 0.45, 3.2);
    return {
      nw: nw, cx: cx, top: top, bot: bot, sc: sc, as: as, hsx: hsx,
      y: function (z) { return bot - clamp(z, 0, IS_ZMAX) * sc; },
      hw: function (z) { return isR(z) * sc * hsx; }
    };
  }

  /* 楕円の弧（t=π で左・t=π/2 で上・t=0 で右。ry 負で下側） */
  function isEllPts(cx, cy, rx, ry, t0, t1, N) {
    var out = [];
    N = N || 24;
    for (var i = 0; i <= N; i++) {
      var t = t0 + (t1 - t0) * (i / N);
      out.push([cx + rx * Math.cos(t), cy - ry * Math.sin(t)]);
    }
    return out;
  }

  function isVaseSides(geo, side) {
    var pts = [], N = 48;
    for (var i = 0; i <= N; i++) {
      var z = IS_ZMAX * i / N;
      pts.push([geo.cx + side * geo.hw(z), geo.y(z)]);
    }
    return pts;
  }

  /* なめらかな花瓶の輪郭（reveal で左→上→右の順に描き進める） */
  function isDrawSilhouette(geo, a, reveal, opt) {
    if (a <= 0.02) return;
    opt = opt || {};
    var f = fx();
    var w = Math.max(1.2, 1.45 * f);
    var hw0 = geo.hw(0), hwT = geo.hw(IS_ZMAX);
    var ry0 = hw0 * 0.30, ryT = hwT * 0.30;
    var rev = clamp(reveal == null ? 1 : reveal, 0, 1);
    var r1 = clamp(rev / 0.44, 0, 1);
    var r2 = clamp((rev - 0.42) / 0.20, 0, 1);
    var r3 = clamp((rev - 0.60) / 0.40, 0, 1);
    var left = isVaseSides(geo, -1);
    var right = isVaseSides(geo, 1).reverse();
    if (rev >= 0.995 && opt.fill !== false) {
      var poly = left
        .concat(isEllPts(geo.cx, geo.y(IS_ZMAX), hwT, ryT, Math.PI, 0, 20))
        .concat(right)
        .concat(isEllPts(geo.cx, geo.y(0), hw0, -ry0, 0, Math.PI, 20));
      isFillPoly(poly, 'rgba(43,91,132,0.06)', a);
      /* 側面のシェーディング（左を明るく、右をわずかに陰る） */
      if (ctx.createLinearGradient) {
        ctx.save();
        ctx.globalAlpha = a * 0.9;
        ctx.beginPath();
        ctx.moveTo(poly[0][0], poly[0][1]);
        for (var pi = 1; pi < poly.length; pi++) ctx.lineTo(poly[pi][0], poly[pi][1]);
        ctx.closePath();
        ctx.clip();
        var gx0 = geo.cx - hwT * 1.1, gx1 = geo.cx + hwT * 1.1;
        var grd = ctx.createLinearGradient(gx0, 0, gx1, 0);
        grd.addColorStop(0, 'rgba(255,255,255,0.55)');
        grd.addColorStop(0.42, 'rgba(43,91,132,0.02)');
        grd.addColorStop(1, 'rgba(43,91,132,0.13)');
        ctx.fillStyle = grd;
        ctx.fillRect(gx0, geo.y(IS_ZMAX) - ryT, gx1 - gx0, geo.bot - (geo.y(IS_ZMAX) - ryT) + ry0);
        ctx.restore();
      }
    }
    if (rev > 0.02) {
      inkPts(isEllPts(geo.cx, geo.y(0), hw0, -ry0, 0, Math.PI, 24), {
        color: C.ink, width: w * 0.8, jitter: 0.25, seed: 704,
        alpha: a * 0.45 * clamp(rev * 2.5, 0, 1)
      });
    }
    if (r1 > 0.002) {
      var lp = partial(left, r1);
      if (lp.length > 1) {
        inkPts(lp, { color: C.ink, width: w, jitter: 0.28, seed: 701, alpha: a });
      }
    }
    if (r2 > 0.002) {
      var tp = partial(isEllPts(geo.cx, geo.y(IS_ZMAX), hwT, ryT, Math.PI, 0, 24), r2);
      if (tp.length > 1) {
        inkPts(tp, { color: C.ink, width: w * 0.9, jitter: 0.25, seed: 702, alpha: a * 0.85 });
      }
    }
    if (r3 > 0.002) {
      var rp = partial(right, r3);
      if (rp.length > 1) {
        inkPts(rp, { color: C.ink, width: w, jitter: 0.28, seed: 703, alpha: a });
      }
    }
  }

  /* 円板を下から積み上げた立体。prog は 0〜n（小数可） */
  function isDrawStack(geo, n, prog, a) {
    if (a <= 0.02) return;
    n = Math.max(1, Math.round(n));
    var dz = IS_ZMAX / n;
    var full = Math.min(n, Math.floor(prog + 1e-6));
    var frac = clamp(prog - full, 0, 1);
    var partialTop = (full < n && frac > 0.004);
    if (full <= 0 && !partialTop) return;
    var f = fx();
    var w = Math.max(1.05, 1.25 * f);
    var L = [], R = [], k, hw;
    for (k = 0; k < full; k++) {
      hw = isSliceMinR(k * dz, (k + 1) * dz) * geo.sc * geo.hsx;
      L.push([geo.cx - hw, geo.y(k * dz)]);
      L.push([geo.cx - hw, geo.y((k + 1) * dz)]);
      R.push([geo.cx + hw, geo.y(k * dz)]);
      R.push([geo.cx + hw, geo.y((k + 1) * dz)]);
    }
    var topZ = full * dz,
      topHw = full > 0 ? isSliceMinR((full - 1) * dz, full * dz) * geo.sc * geo.hsx : 0;
    if (partialTop) {
      topZ = full * dz + frac * dz;
      topHw = isSliceMinR(full * dz, (full + 1) * dz) * geo.sc * geo.hsx;
      L.push([geo.cx - topHw, geo.y(full * dz)]);
      L.push([geo.cx - topHw, geo.y(topZ)]);
      R.push([geo.cx + topHw, geo.y(full * dz)]);
      R.push([geo.cx + topHw, geo.y(topZ)]);
    }
    var firstHw = isSliceMinR(0, dz) * geo.sc * geo.hsx;
    var ry0 = firstHw * 0.30, ryT = topHw * 0.30;
    var poly = L.concat(isEllPts(geo.cx, geo.y(topZ), topHw, ryT, Math.PI, 0, 18))
      .concat(R.slice().reverse())
      .concat(isEllPts(geo.cx, geo.y(0), firstHw, -ry0, 0, Math.PI, 18));
    isFillPoly(poly, 'rgba(43,91,132,0.10)', a);
    inkPts(poly.concat([poly[0]]), {
      color: C.indigo, width: w, jitter: 0.2, seed: 712, alpha: a * 0.8
    });
    /* 各層の上端楕円（層が読める間隔のときだけ） */
    var layerH = dz * geo.sc;
    var every = layerH >= 3.2 ? 1 : Math.ceil(3.6 / Math.max(0.6, layerH));
    for (k = 1; k <= full; k++) {
      if (k % every !== 0) continue;
      var zk = k * dz;
      if (zk >= IS_ZMAX - 0.001) continue;
      var hk = isSliceMinR((k - 1) * dz, k * dz) * geo.sc * geo.hsx;
      inkPts(isEllPts(geo.cx, geo.y(zk), hk, hk * 0.22, 0, Math.PI * 2, 26), {
        color: C.indigo, width: Math.max(0.85, 0.95 * f), jitter: 0.18,
        seed: 713 + (k % 5), alpha: a * 0.30
      });
    }
  }

  /* 1枚の円板（朱）。cy は上端の中心 */
  function isDrawDisc(cx, cy, rx, th, a) {
    if (a <= 0.02 || rx <= 1) return;
    var f = fx();
    var w = Math.max(1.2, 1.45 * f);
    var ry = rx * 0.30;
    var arc = isEllPts(cx, cy + th, rx, -ry, Math.PI, 0, 20);
    var top = isEllPts(cx, cy, rx, ry, 0, Math.PI * 2, 30);
    var i;
    /* 下地（花瓶の上でも読めるように） */
    ctx.save();
    ctx.globalAlpha = a * 0.94;
    ctx.fillStyle = C.cream;
    ctx.beginPath();
    ctx.moveTo(cx - rx, cy);
    ctx.lineTo(cx - rx, cy + th);
    for (i = 0; i < arc.length; i++) ctx.lineTo(arc[i][0], arc[i][1]);
    ctx.lineTo(cx + rx, cy);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(top[0][0], top[0][1]);
    for (i = 1; i < top.length; i++) ctx.lineTo(top[i][0], top[i][1]);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    /* 側面 */
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(217,78,65,0.14)';
    ctx.beginPath();
    ctx.moveTo(cx - rx, cy);
    ctx.lineTo(cx - rx, cy + th);
    for (i = 0; i < arc.length; i++) ctx.lineTo(arc[i][0], arc[i][1]);
    ctx.lineTo(cx + rx, cy);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    /* 上端の面 */
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(217,78,65,0.16)';
    ctx.beginPath();
    ctx.moveTo(top[0][0], top[0][1]);
    for (i = 1; i < top.length; i++) ctx.lineTo(top[i][0], top[i][1]);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    inkPts(top, { color: C.verm, width: w, jitter: 0.22, seed: 761, alpha: a });
    inkPts([[cx - rx, cy], [cx - rx, cy + th]], {
      color: C.verm, width: w, jitter: 0.18, seed: 762, alpha: a
    });
    inkPts([[cx + rx, cy], [cx + rx, cy + th]], {
      color: C.verm, width: w, jitter: 0.18, seed: 763, alpha: a
    });
    inkPts(arc, { color: C.verm, width: w * 0.9, jitter: 0.18, seed: 764, alpha: a * 0.9 });
  }

  /* Step 2-1：花瓶を輪切りにして積み上げる */
  function is2Vase(alpha) {
    var p = S.is2P;
    var nw = isNarrow();
    var geo = is2Geo({ cxf: nw ? 0.42 : 0.30, halfF: nw ? 0.19 : 0.115 });
    var n = 24;
    var reveal = isEase(isCue(p, 0.02, 0.36));
    var stackP = isEase(isCue(p, 0.30, 0.88)) * n;
    var dz = IS_ZMAX / n;

    isHead(nw ? ['花瓶をうすい円盤に輪切り', '積み上げて体積を測る'] : ['花瓶をうすい円盤に輪切りにして、積み上げる'], alpha);

    var silA = alpha * clamp(1 - stackP / Math.max(1, n * 0.12), 0, 1) * (reveal > 0.01 ? 1 : 0);
    if (silA > 0.02) {
      isDrawSilhouette(geo, silA, reveal);
    } else if (reveal > 0.01 && stackP < 0.02) {
      isDrawSilhouette(geo, alpha, reveal);
    }
    if (stackP > 0.004) isDrawStack(geo, n, stackP, alpha);

    /* 右へ引き出した1枚（朱）＋「円の面積 × 厚さ」 */
    var pull = isEase(isCue(p, 0.42, 0.78));
    if (pull > 0.01) {
      var fk = 10;
      var fz = (fk + 0.5) * dz;
      var fr = geo.hw(fz);
      var fromX = geo.cx + fr * 1.05;
      var toX = nw ? W * 0.80 : W * 0.55;
      var dX = lerp(fromX, toX, pull);
      var dY = geo.y(fz);
      var th = clamp(dz * geo.sc, 4, H * 0.05);
      isDrawDisc(dX, dY, fr, th, alpha * clamp(pull * 2.0, 0, 1));
      var la = alpha * isCue(p, 0.58, 0.85);
      if (la > 0.02) {
        var bs = nw ? fsNote() : fsValue();
        text(nw ? '円の面積' : '円の面積 × 厚さ', dX, dY - fr * 0.45 - bs * 1.4, {
          size: bs, weight: 700, color: C.verm, alpha: la, maxWidth: W * 0.42
        });
        if (nw) {
          text('× 厚さ', dX, dY - fr * 0.45 + bs * 0.3, {
            size: bs, weight: 700, color: C.verm, alpha: la, maxWidth: W * 0.42
          });
        }
      }
    }

    /* 数値：輪切り体積 */
    var vA = alpha * isCue(p, 0.55, 0.85);
    isStatRow([
      { t: '輪切り ' + n + ' 枚', color: C.indigo },
      { t: '体積 ≒ ' + isSliceVol(n).toFixed(0) + ' cm³' }
    ], H * (nw ? 0.135 : 0.14), vA);

    isCap(nw ? ['円盤の体積をぜんぶ足す'] : ['うすい円盤の体積（円の面積 × 厚さ）を、下からぜんぶ積み上げる。'],
      alpha * isCue(p, 0.62, 0.95));
  }

  /* Step 2-2：3Dプリンタの層積み */
  function is2Print(alpha) {
    var p = S.is2P;
    var nw = isNarrow();
    var geo = is2Geo({ cxf: 0.5, halfF: nw ? 0.19 : 0.125 });
    isHead(nw ? ['3Dプリンタは', '積分の考え方そのもの'] : ['3Dプリンタは、積分の考え方そのもの'], alpha);

    /* 積み上げ進行は、結論の発話 S3（p≈0.74〜0.92）の入口でほぼ完了するよう同期させる（新slot基準） */
    var prog = isEase(isCue(p, 0.05, 0.85)) * IS_PRINT_N;
    /* 目標の形（薄い線） */
    isDrawSilhouette(geo, alpha * 0.22, 1, { fill: false });
    isDrawStack(geo, IS_PRINT_N, prog, alpha);

    /* 門型フレーム＋ノズル */
    var hwMax = geo.hw(IS_ZMAX * 0.5) * 1.45;
    var topY = H * (nw ? 0.155 : 0.145);
    var frameA = alpha * isCue(p, 0.02, 0.2);
    if (frameA > 0.02) {
      inkPts([[geo.cx - hwMax, geo.bot], [geo.cx - hwMax, topY], [geo.cx + hwMax, topY], [geo.cx + hwMax, geo.bot]], {
        color: C.light, width: Math.max(1.1, 1.3 * fx()), jitter: 0.2, seed: 801, alpha: frameA * 0.9
      });
      var zNow = clamp(prog / IS_PRINT_N, 0, 1) * IS_ZMAX;
      var nx = geo.cx + Math.sin(p * 22) * hwMax * 0.55;
      var ny = Math.max(topY + 4, geo.y(zNow) - H * 0.03);
      inkPts([[nx, topY], [nx, ny]], {
        color: C.ink, width: Math.max(1.2, 1.4 * fx()), jitter: 0.15, seed: 802, alpha: frameA
      });
      isFillPoly([[nx - W * 0.02, ny], [nx, ny + H * 0.012], [nx + W * 0.02, ny]], 'rgba(192,138,46,0.35)', frameA);
      text('ノズル', nx, ny + H * 0.03, {
        size: fsAxis(), alpha: frameA * 0.85, color: C.light, maxWidth: W * 0.2
      });
    }

    isStatRow([
      { t: '層 ' + Math.round(prog) + ' / ' + IS_PRINT_N, color: C.indigo },
      { t: '積み上げ ' + Math.round(prog / IS_PRINT_N * 100) + '%' }
    ], H * (nw ? 0.135 : 0.14), alpha * isCue(p, 0.1, 0.3));

    /* 結論キャプションは「積分の考え方そのもの」の発話 S3（新slotでは p≈0.74〜0.92）に同期させる */
    isCap(nw ? ['うすい層を下から重ねる'] : ['うすい樹脂の層を下から何百枚も重ねる＝輪切りの積み上げ。'],
      alpha * isCue(p, 0.74, 0.92));
  }

  /* Step 2-3：体験②（輪切りの枚数スライダー・厳密版クオリティの立体輪切り） */
  function is2Play(alpha) {
    var nw = isNarrow();
    var n = Math.round(S.isSliceN || IS_SLICE_DEF);
    var geo = is2Geo({ cxf: nw ? 0.36 : 0.28, halfF: nw ? 0.155 : 0.105 });
    isHead(nw ? ['輪切りの枚数を変えて', 'なめらかな器に'] : ['輪切りの枚数を変えて、なめらかな器に'], alpha);
    /* 本物の輪郭をうっすら重ね、内接円盤とのすき間が見えるようにする */
    isDrawSilhouette(geo, alpha * 0.32, 1, { fill: false });
    isDrawStack(geo, n, n, alpha);

    var vN = isSliceVol(n), vt = IS_VOL_TRUE;
    var diff = Math.abs(vN - vt) / vt * 100;
    isStatRow([
      { t: '今の体積 ' + vN.toFixed(0) + ' cm³', color: C.verm },
      { t: '本物 ' + vt.toFixed(0) + ' cm³', color: C.indigo }
    ], H * (nw ? 0.145 : 0.14), alpha);

    /* 右：比較バー */
    var bx1 = W * (nw ? 0.70 : 0.66), bx2 = W * (nw ? 0.86 : 0.82);
    var yB = H * (nw ? 0.78 : 0.80);
    var hMax = H * (nw ? 0.30 : 0.42);
    /* バー高さは実体積比と 1:1 比例（下の h1 で使う） */
    var bw = W * (nw ? 0.10 : 0.075);
    var barA = alpha * isCue(S.is2P, 0.05, 0.3);

    inkPts([[bx1 - bw, yB], [bx2 + bw, yB]], {
      color: C.light, width: 1.1, jitter: 0.2, seed: 811, alpha: barA * 0.8
    });
    /* 今の輪切り体積（朱の塗り） */
    var h1 = hMax * clamp(vN / vt, 0.05, 1);
    isFillPoly([[bx1 - bw * 0.45, yB], [bx1 - bw * 0.45, yB - h1], [bx1 + bw * 0.45, yB - h1], [bx1 + bw * 0.45, yB]],
      'rgba(217,78,65,0.16)', barA);
    inkPts([[bx1 - bw * 0.45, yB], [bx1 - bw * 0.45, yB - h1], [bx1 + bw * 0.45, yB - h1], [bx1 + bw * 0.45, yB]], {
      color: C.verm, width: Math.max(1.1, 1.3 * fx()), jitter: 0.18, seed: 812, alpha: barA
    });
    /* 本物（藍の枠） */
    isFillPoly([[bx2 - bw * 0.45, yB], [bx2 - bw * 0.45, yB - hMax], [bx2 + bw * 0.45, yB - hMax], [bx2 + bw * 0.45, yB]],
      'rgba(43,91,132,0.10)', barA);
    inkPts([[bx2 - bw * 0.45, yB], [bx2 - bw * 0.45, yB - hMax], [bx2 + bw * 0.45, yB - hMax], [bx2 + bw * 0.45, yB]], {
      color: C.indigo, width: Math.max(1.1, 1.3 * fx()), jitter: 0.18, seed: 813, alpha: barA
    });
    text('今の輪切り', bx1, yB + fsAxis() * 2.0, {
      size: fsAxis(), alpha: barA, color: C.verm, maxWidth: W * 0.2
    });
    text('本物', bx2, yB + fsAxis() * 2.0, {
      size: fsAxis(), alpha: barA, color: C.indigo, maxWidth: W * 0.2
    });

    var done = n >= IS_MISSION_N;
    text('差 ' + diff.toFixed(1) + '%', W * (nw ? 0.78 : 0.74), H * (nw ? 0.20 : 0.19), {
      size: fsValue(), weight: 700, color: done ? C.indigo : C.verm, alpha: alpha, maxWidth: W * 0.3
    });
    if (done) {
      text('なめらか！', W * 0.5, H * (nw ? 0.185 : 0.19), {
        size: fsValue(), weight: 700, color: C.verm, alpha: alpha * isCue(n, 30, 40), maxWidth: W * 0.3
      });
    }
    isCap(nw ? ['32枚以上でなめらかに'] : ['枚数を増やすほど段差が消え、本物の体積に近づく。'],
      alpha, C.ink);
  }

  /* ================================================================== */
  /* Scene 3：テストの「上位何％？」を面積で測る                          */
  /* ================================================================== */
  var IS_MU = 50, IS_SD = 10;               /* 平均50点・標準偏差10点 */

  function isBell(x) {
    var d = (x - IS_MU) / IS_SD;
    return Math.exp(-0.5 * d * d);
  }
  /* 基準点より右側の割合（0〜1） */
  function isTailRatio(x) {
    return clamp(0.5 * (1 - erf((x - IS_MU) / (IS_SD * Math.SQRT2))), 0, 1);
  }

  function is3Geo() {
    var nw = isNarrow();
    var g = {
      x0: W * (nw ? 0.13 : 0.14),
      x1: W * (nw ? 0.94 : 0.90),
      yB: H * (nw ? 0.70 : 0.735),
      yT: H * (nw ? 0.365 : 0.30)
    };
    var rs = sliderReserve();
    if (rs > 0.5) g.yB = Math.min(g.yB, H - rs - 12);
    return g;
  }
  function is3X(g, x) { return g.x0 + clamp(x, 0, 100) / 100 * (g.x1 - g.x0); }
  function is3Y(g, v) { return g.yB - clamp(v, 0, 1.06) * (g.yB - g.yT); }

  function is3Axes(g, alpha) {
    var as = fsAxis();
    inkPts([[g.x0, g.yB], [g.x1 + W * 0.008, g.yB]], {
      color: C.light, width: 1.1, jitter: 0.2, seed: 501, alpha: alpha * 0.7
    });
    inkPts([[g.x0, g.yB], [g.x0, g.yT - H * 0.016]], {
      color: C.light, width: 1.1, jitter: 0.2, seed: 502, alpha: alpha * 0.7
    });
    var xs = [0, 50, 100];
    for (var i = 0; i < xs.length; i++) {
      text(String(xs[i]) + (i === 2 ? '点' : ''), is3X(g, xs[i]), g.yB + as * 1.8, {
        size: as, alpha: alpha * 0.85, color: C.light, maxWidth: W * 0.2
      });
    }
    text('点数', W * 0.5, g.yB + as * 3.7, {
      size: as, alpha: alpha * 0.75, color: C.light, maxWidth: W * 0.4
    });
    text('人数', g.x0, g.yT - H * 0.028, {
      size: as, alpha: alpha * 0.75, color: C.light, maxWidth: W * 0.3
    });
  }

  /* Step 3-1：棒グラフ → 釣鐘カーブ */
  function is3Bell(alpha) {
    var p = S.is3P;
    var g = is3Geo();
    var nw = isNarrow();
    is3Axes(g, alpha);
    var bins = 20, bw = 100 / bins, i;
    isHead(nw ? ['たくさん集めると', '釣鐘の山になる'] : ['たくさんのデータを並べると、釣鐘の山になる'], alpha);
    var morph = isEase(isCue(p, 0.48, 0.95));
    var barA = alpha * (1 - morph * 0.85);
    for (i = 0; i < bins; i++) {
      var rv = isCue(p, 0.02 + i * 0.016, 0.16 + i * 0.016);
      if (rv <= 0.02) continue;
      var xm = (i + 0.5) * bw;
      var h = isBell(xm) * rv;
      var xa = is3X(g, i * bw) + 1.0, xb = is3X(g, (i + 1) * bw) - 1.0;
      if (xb - xa < 1.2) xb = xa + 1.2;
      var yt = is3Y(g, h);
      isFillPoly([[xa, g.yB], [xa, yt], [xb, yt], [xb, g.yB]], 'rgba(43,91,132,0.10)', barA);
      inkPts([[xa, g.yB], [xa, yt], [xb, yt], [xb, g.yB]], {
        color: C.indigo, width: Math.max(0.8, 0.95 * fx()), jitter: 0.12, seed: 520 + i,
        alpha: barA * 0.8
      });
    }
    /* 滑らかな釣鐘カーブ */
    var ca = alpha * isCue(p, 0.42, 0.78);
    if (ca > 0.02) {
      var pts = [];
      for (i = 0; i <= 100; i++) {
        var x = 100 * i / 100;
        pts.push([is3X(g, x), is3Y(g, isBell(x))]);
      }
      inkPts(pts, {
        color: C.ink, width: Math.max(1.7, 2.1 * fx()), jitter: 0.18, seed: 530, alpha: ca
      });
    }
    isStatRow([
      { t: '点数ごとの人数', color: C.indigo },
      { t: '真ん中が多く、両端が少ない' }
    ], H * (nw ? 0.145 : 0.14), alpha * isCue(p, 0.2, 0.5));
    isCap(nw ? ['山のような形になる'] : ['棒の幅を細かくすると、なめらかな釣鐘の山になる。'],
      alpha * isCue(p, 0.6, 0.95));
  }

  /* Step 3-2：基準線より右側の面積＝上位何％ */
  function is3Area(alpha) {
    var p = S.is3P;
    var g = is3Geo();
    var nw = isNarrow();
    var cut = 60;
    is3Axes(g, alpha);
    isHead(nw ? ['基準線の右側の面積＝', '上位何パーセント'] : ['基準線より右側の面積＝そのまま上位何パーセント'], alpha);

    /* 山全体（薄い塗り） */
    var allPts = [], i;
    for (i = 0; i <= 100; i++) {
      allPts.push([is3X(g, i), is3Y(g, isBell(i))]);
    }
    var wholePoly = [[g.x0, g.yB]].concat(allPts, [[g.x1, g.yB]]);
    isFillPoly(wholePoly, 'rgba(43,91,132,0.07)', alpha * isCue(p, 0.05, 0.3));

    /* 右側の面積（朱のハッチ） */
    var ra = alpha * isCue(p, 0.22, 0.55);
    if (ra > 0.02) {
      var rPts = [];
      for (i = 0; i <= 60; i++) {
        var x = cut + (100 - cut) * i / 60;
        rPts.push([is3X(g, x), is3Y(g, isBell(x))]);
      }
      var rPoly = [[is3X(g, cut), g.yB]].concat(rPts, [[g.x1, g.yB]]);
      hatchPoly(rPoly, { alpha: ra * 0.95, stroke: C.verm, verm: true, seed: 540 });
    }

    /* 曲線 */
    inkPts(allPts, {
      color: C.ink, width: Math.max(1.7, 2.1 * fx()), jitter: 0.18, seed: 541, alpha: alpha
    });

    /* 赤い基準線 */
    var la = alpha * isCue(p, 0.12, 0.4);
    if (la > 0.02) {
      var xc = is3X(g, cut);
      inkPts([[xc, g.yB], [xc, is3Y(g, isBell(cut)) - H * 0.04]], {
        color: C.verm, width: Math.max(1.4, 1.7 * fx()), jitter: 0.18, seed: 542, alpha: la
      });
      text(cut + '点', xc, g.yB + fsAxis() * 1.8, {
        size: fsAxis(), weight: 700, color: C.verm, alpha: la, maxWidth: W * 0.2
      });
    }

    var pa = alpha * isCue(p, 0.48, 0.8);
    isStatRow([
      { t: '山全体 ＝ 100%', color: C.indigo },
      { t: '右側 ＝ 上位 ' + Math.round(isTailRatio(cut) * 100) + '%', color: C.verm }
    ], H * (nw ? 0.145 : 0.14), pa);

    /* 応用例テキストは実発話 S6（p≈0.76〜0.92）に同期させる */
    var ta = alpha * isCue(p, 0.76, 0.92);
    if (ta > 0.02) {
      isRoundFrame(W * (nw ? 0.06 : 0.55), H * (nw ? 0.79 : 0.775), W * (nw ? 0.88 : 0.37), H * 0.055,
        8, C.light, ta * 0.7);
      text('テストの偏差値・工場の不良品率・保険料', W * (nw ? 0.5 : 0.735), H * (nw ? 0.817 : 0.802), {
        size: fsAxis(), alpha: ta, color: C.ink, maxWidth: W * (nw ? 0.84 : 0.34)
      });
    }
    /* 結論キャプションは実発話 S5（p≈0.50〜0.72）に同期させる */
    isCap(nw ? ['右側の面積＝上位の割合'] : ['基準線より右の面積を測れば、上位何％かがそのまま分かる。'],
      alpha * isCue(p, 0.50, 0.72));
  }

  /* ================================================================== */
  /* Scene 4：GPS が届かない宇宙で、現在地を知る方法                      */
  /*   （厳密版 integ の宇宙船・2段階積分の描画を標準版向けに移植）        */
  /* ================================================================== */
  function is4Acc(t) {
    t = clamp(t, 0, 10);
    var s = Math.sin(Math.PI * t / 10);
    return 2 * s * s;
  }
  function is4Vel(t) {
    t = clamp(t, 0, 10);
    return t - (5 / Math.PI) * Math.sin(Math.PI * t / 5);
  }
  function is4Pos(t) {
    t = clamp(t, 0, 10);
    return t * t / 2 - (25 / (Math.PI * Math.PI)) * (1 - Math.cos(Math.PI * t / 5));
  }
  var IS4_VMAX = [2.1, 10.4, 52];
  function is4Val(kind, t) {
    return kind === 0 ? is4Acc(t) : (kind === 1 ? is4Vel(t) : is4Pos(t));
  }

  /* 星空（決定的な点。宇宙空間の下地） */
  function isStars(alpha) {
    if (alpha <= 0.02) return;
    for (var i = 0; i < 60; i++) {
      var x = rnd(i * 3.7 + 1.3) * W * 0.98 + W * 0.01;
      var y = rnd(i * 5.3 + 2.1) * H * 0.72 + H * 0.10;
      var r = 0.9 + rnd(i * 7.1 + 0.7) * 1.5;
      isDot(x, y, r, C.ink, alpha * (0.18 + 0.42 * rnd(i * 2.2 + 1.9)));
    }
    /* 遠くの惑星 */
    isDot(W * 0.90, H * 0.20, Math.min(W, H) * 0.035, 'rgba(43,91,132,0.5)', alpha * 0.16);
  }

  /* 手描き風の宇宙船（外部画像なし）。cx,cy 中心・ang 傾き・L 全長 */
  function isShip(cx, cy, ang, L, a) {
    if (a <= 0.02) return;
    var f = fx();
    var lw = Math.max(1.2, 1.4 * f);
    var flick = REDUCED ? 0.5 : (0.5 + 0.5 * Math.sin(S.is4P * 18));
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(ang);

    /* 噴射（進行と逆向き） */
    var fl = L * (0.10 + 0.09 * flick);
    inkPts([[-0.34 * L, 0], [-0.34 * L - fl, 0]], {
      color: '#C08A2E', width: Math.max(1.1, 1.3 * f), jitter: 0.2, seed: 940, alpha: a * 0.9
    });
    inkPts([[-0.34 * L, -0.10 * L], [-0.34 * L - fl * 0.6, -0.14 * L]], {
      color: '#C08A2E', width: 1, jitter: 0.2, seed: 941, alpha: a * 0.55
    });
    inkPts([[-0.34 * L, 0.10 * L], [-0.34 * L - fl * 0.6, 0.14 * L]], {
      color: '#C08A2E', width: 1, jitter: 0.2, seed: 945, alpha: a * 0.55
    });

    /* 尾翼 */
    inkPts([[-0.14 * L, -0.16 * L], [-0.35 * L, -0.33 * L], [-0.30 * L, -0.15 * L]], {
      color: C.ink, width: lw, jitter: 0.2, seed: 943, alpha: a
    });
    inkPts([[-0.14 * L, 0.16 * L], [-0.35 * L, 0.33 * L], [-0.30 * L, 0.15 * L]], {
      color: C.ink, width: lw, jitter: 0.2, seed: 944, alpha: a
    });

    /* 船体 */
    var body = [
      [0.46 * L, 0], [0.30 * L, -0.16 * L], [-0.20 * L, -0.19 * L],
      [-0.32 * L, -0.22 * L], [-0.32 * L, 0.22 * L], [-0.20 * L, 0.19 * L],
      [0.30 * L, 0.16 * L], [0.46 * L, 0]
    ];
    isFillPoly(body, 'rgba(43,91,132,0.10)', a);
    inkPts(body, { color: C.ink, width: lw, jitter: 0.2, seed: 942, alpha: a });

    /* 継ぎ目と窓 */
    inkPts([[-0.02 * L, -0.185 * L], [-0.02 * L, 0.185 * L]], {
      color: C.ink, width: 1, jitter: 0.15, seed: 946, alpha: a * 0.5
    });
    ctx.globalAlpha = a * 0.85;
    ctx.fillStyle = C.indigo;
    ctx.beginPath();
    ctx.arc(0.16 * L, -0.01 * L, Math.max(1.6, 0.075 * L), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  /* 加速度センサーの丸いメーター */
  function isGauge(cx, cy, r, val, max, alpha) {
    if (alpha <= 0.02) return;
    var f = fx();
    var a0 = Math.PI * 1.10, a1 = Math.PI * 1.90;
    var pts = [], i;
    for (i = 0; i <= 24; i++) {
      var t = a0 + (a1 - a0) * i / 24;
      pts.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]);
    }
    inkPts(pts, { color: C.light, width: Math.max(1.1, 1.3 * f), jitter: 0.18, seed: 950, alpha: alpha * 0.9 });
    for (i = 0; i <= 4; i++) {
      var tt = a0 + (a1 - a0) * i / 4;
      var c1 = Math.cos(tt), s1 = Math.sin(tt);
      inkPts([[cx + c1 * r * 0.86, cy + s1 * r * 0.86], [cx + c1 * r, cy + s1 * r]], {
        color: C.light, width: 1, jitter: 0.1, seed: 951 + i, alpha: alpha * 0.8
      });
    }
    var ang = a0 + (a1 - a0) * clamp(val / max, 0, 1);
    inkPts([[cx, cy], [cx + Math.cos(ang) * r * 0.86, cy + Math.sin(ang) * r * 0.86]], {
      color: C.verm, width: Math.max(1.6, 1.9 * f), jitter: 0.1, seed: 956, alpha: alpha
    });
    isDot(cx, cy, Math.max(2, 2.4 * f), C.ink, alpha);
    text(val.toFixed(1) + ' m/s²', cx, cy + r * 0.45, {
      size: fsValue(), weight: 700, alpha: alpha, maxWidth: r * 2.1
    });
  }

  /* Step 4-1：船内センサーで測れるのは加速度だけ */
  function is4Space1(alpha) {
    var p = S.is4P;
    var nw = isNarrow();
    /* グラフの描画進行はセンサー登場後（p≈0.40〜）に開始し、S2 の質問中の先走りを解消する */
    var t = isEase(isCue(p, 0.40, 0.90)) * 10;
    isStars(alpha * 0.9);
    isHead(nw ? ['GPSが届かない宇宙では', '加速度センサーが頼り'] : ['GPSが届かない宇宙では、加速度センサーが頼り'], alpha);

    /* 左（狭幅は上）：宇宙船＋センサー */
    var sx = W * (nw ? 0.5 : 0.28);
    var sy = H * (nw ? 0.34 : 0.47);
    var L = Math.min(W * (nw ? 0.24 : 0.17), H * 0.15);
    var shipA = alpha * isCue(p, 0.05, 0.3);
    isShip(sx, sy, -0.10, L, shipA);

    /* 加速度センサー図は実発話 S3（p≈0.427）の開始に合わせて後ろ倒しする */
    var ga = alpha * isCue(p, 0.40, 0.62);
    var gr = Math.min(W * 0.10, H * 0.075);
    isGauge(sx, sy + L * 0.72, gr, is4Acc(t), 2.1, ga);

    if (ga > 0.02) {
      text('加速度センサー', sx, sy + L * 0.72 + gr * 1.25, {
        size: fsAxis(), weight: 700, color: C.indigo, alpha: ga, maxWidth: W * 0.34
      });
    }

    /* GPS なしタグ */
    var tagA = alpha * isCue(p, 0.02, 0.2);
    if (tagA > 0.02) {
      var tx = W * (nw ? 0.72 : 0.14), ty = H * (nw ? 0.155 : 0.19);
      isRoundFrame(tx - W * 0.11, ty - H * 0.026, W * 0.22, H * 0.052, 8, C.verm, tagA * 0.8);
      text('GPS の電波なし ×', tx, ty, {
        size: fsAxis(), weight: 700, color: C.verm, alpha: tagA, maxWidth: W * 0.2
      });
    }

    /* 右（狭幅は下）：加速度グラフ */
    var g;
    if (nw) {
      g = { x0: W * 0.13, x1: W * 0.93, yT: H * 0.55, yB: H * 0.71 };
    } else {
      g = { x0: W * 0.55, x1: W * 0.93, yT: H * 0.36, yB: H * 0.66 };
    }
    /* 加速度グラフもセンサー図と合わせて p≈0.40〜0.62 で登場させる */
    var gA = alpha * isCue(p, 0.40, 0.62);
    if (gA > 0.02) {
      var as = fsAxis();
      inkPts([[g.x0, g.yB], [g.x1 + W * 0.006, g.yB]], {
        color: C.light, width: 1.1, jitter: 0.2, seed: 610, alpha: gA * 0.7
      });
      inkPts([[g.x0, g.yB], [g.x0, g.yT - H * 0.015]], {
        color: C.light, width: 1.1, jitter: 0.2, seed: 611, alpha: gA * 0.7
      });
      var PX = function (tt) { return g.x0 + clamp(tt / 10, 0, 1) * (g.x1 - g.x0); };
      var PY = function (v) { return g.yB - clamp(v / IS4_VMAX[0], 0, 1) * (g.yB - g.yT); };
      var pts = [], poly = [[PX(0), g.yB]];
      for (var i = 0; i <= 48; i++) {
        var tt = t * i / 48;
        pts.push([PX(tt), PY(is4Acc(tt))]);
      }
      if (t > 0.05) {
        poly = poly.concat(pts, [[PX(t), g.yB]]);
        hatchPoly(poly, { alpha: gA * 0.85, stroke: C.indigo, seed: 612 });
        inkPts(pts, { color: C.indigo, width: Math.max(1.5, 1.9 * fx()), jitter: 0.2, seed: 613, alpha: gA });
        isDot(PX(t), PY(is4Acc(t)), Math.max(2, 2.4 * fx()), C.verm, gA);
      }
      text('加速度', g.x0, g.yT - H * 0.035, {
        size: as, weight: 700, alpha: gA, color: C.indigo, maxWidth: W * 0.3
      });
      text('経過 ' + t.toFixed(1) + ' 秒', g.x1, g.yT - H * 0.035, {
        size: as, alpha: gA, color: C.light, maxWidth: W * 0.3
      });
      text('0', g.x0, g.yB + as * 1.8, { size: as, alpha: gA * 0.85, color: C.light, maxWidth: W * 0.1 });
      text('10秒', g.x1, g.yB + as * 1.8, { size: as, alpha: gA * 0.85, color: C.light, maxWidth: W * 0.2 });
      text('面積＝速さの増え方の合計', W * 0.5, g.yB + as * 3.8, {
        size: as, alpha: gA * 0.85, color: C.light, maxWidth: W * 0.7
      });
    }

    /* キャプションもセンサー・グラフの登場後に、該当する発話へ整合させる */
    isCap(nw ? ['1秒ごとの速さの増え方だけは測れる'] : ['1秒ごとに速さがどれくらい増えるか（加速度）だけは、船の中で測れる。'],
      alpha * isCue(p, 0.62, 0.90));
  }

  /* Step 4-2：加速度 → 速さ → 現在地 の2段階積分 */
  function is4Space2(alpha) {
    var p = S.is4P;
    var nw = isNarrow();
    var gx0 = W * 0.09, gx1 = W * (nw ? 0.60 : 0.55);
    var top = H * (nw ? 0.215 : 0.195), bot = H * (nw ? 0.80 : 0.855);
    var rh = (bot - top) / 3;
    var labDy = Math.max(8, 9.2 * fx());
    var t1 = isCue(p, 0.04, 0.55) * 10;
    var t2 = isCue(p, 0.50, 1.0) * 10;
    var rows = [], i;
    for (i = 0; i < 3; i++) {
      var bT = top + i * rh;
      rows.push({
        bandT: bT,
        yT: bT + Math.max(rh * 0.30, labDy + 8),
        yB: bT + rh * 0.92
      });
    }

    isHead(nw ? ['2段階の積分が', '宇宙船の道しるべ'] : ['2段階の積分が、宇宙船の道しるべ'], alpha);

    var labels = [
      nw ? '速さの増え方' : '1秒ごとの速さの増え方（加速度）',
      '速さ',
      '現在地'
    ];
    var units = [' m/s²', ' m/s', ' m'];
    var rowA = alpha * 1;

    text('経過 ' + (t2 > 0.01 ? t2 : t1).toFixed(1) + ' 秒', gx0, H * (nw ? 0.165 : 0.152), {
      size: fsValue(), weight: 700, color: C.ink, align: 'left', alpha: rowA, maxWidth: W * 0.34
    });
    text('現在地 ' + is4Pos(t2).toFixed(1) + ' m', W * 0.955, H * (nw ? 0.165 : 0.152), {
      size: fsValue(), weight: 700, color: t2 >= 9.95 ? C.verm : C.ink, align: 'right', alpha: rowA,
      maxWidth: W * 0.42
    });

    for (i = 0; i < 3; i++) {
      var r = rows[i];
      var PX = function (tt) { return gx0 + (gx1 - gx0) * clamp(tt / 10, 0, 1); };
      var vm = IS4_VMAX[i];
      var PY = function (v) { return r.yB - (r.yB - r.yT) * clamp(v / vm, 0, 1); };
      var rowActive = (i === 0) || (t1 > 0.01 && i === 1) || (t2 > 0.01 && i === 2);
      var tRow = (i === 2) ? t2 : t1;
      var axisA = alpha * (rowActive ? 0.62 : 0.22);

      inkPts([[gx0, r.yB], [gx1, r.yB]], {
        color: C.ink, width: 1.05, jitter: 0.15, seed: 901 + i * 7, alpha: axisA
      });
      inkPts([[gx0, r.yB], [gx0, r.yT]], {
        color: C.ink, width: 1.05, jitter: 0.15, seed: 902 + i * 7, alpha: axisA
      });
      text(labels[i], gx0, r.yT - labDy, {
        size: fsAxis(), weight: 700, color: C.ink, align: 'left',
        alpha: alpha * (rowActive ? 0.95 : 0.32), maxWidth: (gx1 - gx0) * 0.78
      });
      if (!rowActive) continue;

      /* 1段目は全体の面積を淡く敷く */
      if (i === 0 && t2 > 0.01) {
        var fullPoly = [[PX(0), r.yB]], k;
        for (k = 0; k <= 40; k++) {
          var tf = 10 * k / 40;
          fullPoly.push([PX(tf), PY(is4Acc(tf))]);
        }
        fullPoly.push([PX(10), r.yB]);
        isFillPoly(fullPoly, 'rgba(43,91,132,0.07)', alpha);
      }

      if (tRow > 0.02) {
        var pts = [], kk;
        for (kk = 0; kk <= 48; kk++) {
          var tt2 = tRow * kk / 48;
          pts.push([PX(tt2), PY(is4Val(i, tt2))]);
        }
        /* 面積のハッチは1段目（加速度）と2段目（速さ）だけ */
        if (i === 0 && t1 > 0.02) {
          var p0 = [[PX(0), r.yB]].concat(pts, [[PX(tRow), r.yB]]);
          hatchPoly(p0, { alpha: alpha * 0.7, stroke: C.indigo, seed: 910 });
        } else if (i === 1 && t2 > 0.02) {
          var hPts = [], k2;
          for (k2 = 0; k2 <= 48; k2++) {
            var th = t2 * k2 / 48;
            hPts.push([PX(th), PY(is4Vel(th))]);
          }
          var p1 = [[PX(0), r.yB]].concat(hPts, [[PX(t2), r.yB]]);
          hatchPoly(p1, { alpha: alpha * 0.65, stroke: C.verm, verm: true, seed: 911 });
        }
        inkPts(pts, {
          color: i === 2 ? C.verm : C.indigo, width: Math.max(1.4, 1.8 * fx()),
          jitter: 0.2, seed: 920 + i, alpha: alpha
        });
        isDot(PX(tRow), PY(is4Val(i, tRow)), Math.max(2, 2.4 * fx()), C.verm, alpha);
      }
      text(is4Val(i, tRow).toFixed(1) + (nw ? '' : units[i]), gx1, r.yT - labDy, {
        size: fsValue(), weight: 700, color: i === 2 ? C.verm : C.ink, align: 'right', alpha: alpha
      });
    }

    /* 段と段の対応（面積 → 次の量） */
    if (t1 > 0.05) {
      text('↓ 面積 → 速さ', gx0 + (gx1 - gx0) * 0.5, rows[1].yT - labDy, {
        size: fsAxis(), weight: 700, color: C.indigo, align: 'center',
        alpha: alpha * isCue(t1, 0.05, 0.6)
      });
    }
    if (t2 > 0.05) {
      text('↓ 面積 → 現在地', gx0 + (gx1 - gx0) * 0.5, rows[2].yT - labDy, {
        size: fsAxis(), weight: 700, color: C.verm, align: 'center',
        alpha: alpha * isCue(t2, 0.05, 0.6)
      });
    }
    text('0秒', gx0, rows[2].yB + labDy, {
      size: fsAxis(), color: C.light, align: 'center', alpha: alpha * 0.9
    });
    text('10秒', gx1, rows[2].yB + labDy, {
      size: fsAxis(), color: C.light, align: 'center', alpha: alpha * 0.9
    });

    /* 軌道と宇宙船（右側） */
    var arc = {
      x0: W * (nw ? 0.655 : 0.625), y0: H * 0.60,
      cx: W * (nw ? 0.795 : 0.785), cy: H * 0.46,
      x1: W * (nw ? 0.935 : 0.925), y1: H * 0.33
    };
    var arcPts = [], NARC = 26;
    for (i = 0; i <= NARC; i++) {
      var u = i / NARC, v = 1 - u;
      arcPts.push([
        v * v * arc.x0 + 2 * v * u * arc.cx + u * u * arc.x1,
        v * v * arc.y0 + 2 * v * u * arc.cy + u * u * arc.y1
      ]);
    }
    inkPts(arcPts, {
      color: C.light, width: 1.1, jitter: 0, dash: [2, 6], alpha: alpha * 0.7
    });
    var su = clamp(t2 / 10, 0, 1);
    if (su > 0.005) {
      var trail = [], kN = Math.max(2, Math.round(NARC * su));
      for (i = 0; i <= kN; i++) {
        var uu = su * i / kN, vv = 1 - uu;
        trail.push([
          vv * vv * arc.x0 + 2 * vv * uu * arc.cx + uu * uu * arc.x1,
          vv * vv * arc.y0 + 2 * vv * uu * arc.cy + uu * uu * arc.y1
        ]);
      }
      inkPts(trail, {
        color: C.verm, width: 1.4, jitter: 0, dash: [3, 5], alpha: alpha * 0.55
      });
      var sp = trail[trail.length - 1];
      var prev = trail[Math.max(0, trail.length - 2)];
      var ang = Math.atan2(sp[1] - prev[1], sp[0] - prev[0]);
      var L = Math.min(W * (nw ? 0.085 : 0.10), H * 0.17);
      isShip(sp[0], sp[1], ang, L, alpha);
      text('現在地', sp[0], sp[1] + L * 0.62, {
        size: fsAxis(), weight: 700, color: C.verm, alpha: alpha, maxWidth: W * 0.2
      });
    }
  }

  /* ================================================================== */
  /* Scene 5：細かく刻んで、全体をつかむ道具                              */
  /* ================================================================== */
  function is5Card(x, y, w, h, idx, alpha, delay) {
    var a = alpha * delay;
    if (a <= 0.02) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(247,244,236,0.9)';
    roundRectPath(x, y, w, h, 8);
    ctx.fill();
    ctx.restore();
    isRoundFrame(x, y, w, h, 8, C.ink, a * 0.75);
    var num = ['①', '②', '③'][idx];
    var title = ['立体と3Dプリンタ', 'データの割合', '宇宙船の現在地'][idx];
    var body = ['輪切りの積み上げ', '釣鐘の端の面積', '2段階の積分'][idx];
    var nw = isNarrow();
    if (nw) {
      text(num, x + w * 0.10, y + h * 0.5, { size: fsValue(), weight: 700, color: C.indigo, alpha: a });
      text(title, x + w * 0.20, y + h * 0.36, {
        size: Math.max(11, fsNote()), weight: 700, alpha: a, align: 'left', maxWidth: w * 0.74
      });
      text(body, x + w * 0.20, y + h * 0.68, {
        size: Math.max(10, fsAxis()), alpha: a * 0.9, align: 'left', color: C.light, maxWidth: w * 0.74
      });
    } else {
      text(num, x + w * 0.5, y + h * 0.26, { size: fsValue(), weight: 700, color: C.indigo, alpha: a });
      text(title, x + w * 0.5, y + h * 0.52, {
        size: Math.max(13, fsTitle() * 0.95), weight: 700, alpha: a, maxWidth: w * 0.9
      });
      text(body, x + w * 0.5, y + h * 0.76, {
        size: fsAxis(), alpha: a * 0.9, color: C.light, maxWidth: w * 0.9
      });
    }
  }

  /* Step 5-1：まとめ（中央の短冊アイコン＋3枚のカード） */
  function is5Wrap(alpha) {
    var p = S.is5P;
    var nw = isNarrow();

    /* 中央：曲線の下の短冊 */
    var icon = nw
      ? { x0: W * 0.16, x1: W * 0.84, yT: H * 0.20, yB: H * 0.36 }
      : { x0: W * 0.30, x1: W * 0.70, yT: H * 0.20, yB: H * 0.42 };
    var ia = alpha * isCue(p, 0.02, 0.3);
    if (ia > 0.02) {
      var n = 12;
      for (var i = 0; i < n; i++) {
        var u0 = i / n, u1 = (i + 1) / n;
        var xa = icon.x0 + u0 * (icon.x1 - icon.x0) + 0.6;
        var xb = icon.x0 + u1 * (icon.x1 - icon.x0) - 0.6;
        var v = isSpeedShape(u0);
        var yt = icon.yB - (icon.yB - icon.yT) * v;
        isFillPoly([[xa, icon.yB], [xa, yt], [xb, yt], [xb, icon.yB]], 'rgba(43,91,132,0.12)', ia);
      }
      var pts = [];
      for (i = 0; i <= 60; i++) {
        var uu = i / 60;
        pts.push([icon.x0 + uu * (icon.x1 - icon.x0), icon.yB - (icon.yB - icon.yT) * isSpeedShape(uu)]);
      }
      inkPts(pts, { color: C.ink, width: Math.max(1.6, 2 * fx()), jitter: 0.18, seed: 701, alpha: ia });
    }
    text('細かく刻んで、全部足す', W * 0.5, nw ? H * 0.105 : H * 0.115, {
      size: fsTitle(), weight: 700, alpha: alpha * isCue(p, 0.05, 0.3), maxWidth: W * 0.92
    });

    /* 3枚のカード */
    if (nw) {
      var cy0 = H * 0.44, ch = H * 0.115, gap = H * 0.028;
      for (var k = 0; k < 3; k++) {
        is5Card(W * 0.06, cy0 + k * (ch + gap), W * 0.88, ch, k, alpha,
          isCue(p, 0.35 + k * 0.13, 0.55 + k * 0.13));
      }
    } else {
      var cw = W * 0.265, chh = H * 0.235, y0 = H * 0.57, gapX = W * 0.033;
      var xStart = (W - (cw * 3 + gapX * 2)) / 2;
      for (var j = 0; j < 3; j++) {
        is5Card(xStart + j * (cw + gapX), y0, cw, chh, j, alpha,
          isCue(p, 0.35 + j * 0.13, 0.55 + j * 0.13));
      }
    }

    /* 接続線（中央アイコンからカードへ） */
    var ca = alpha * isCue(p, 0.45, 0.75);
    if (ca > 0.02) {
      var srcY = nw ? icon.yB : icon.yB + H * 0.02;
      if (nw) {
        inkPts([[W * 0.5, srcY], [W * 0.5, H * 0.425]], {
          color: C.light, width: 1.1, jitter: 0.1, seed: 720, alpha: ca * 0.7
        });
      } else {
        for (var m = 0; m < 3; m++) {
          var tx2 = W * (0.245 + m * 0.255);
          inkPts([[W * 0.5, srcY], [tx2, H * 0.555]], {
            color: C.light, width: 1.1, jitter: 0.1, seed: 721 + m, alpha: ca * 0.55
          });
        }
      }
    }

    /* 結論キャプションは実発話 S3（p≈0.710）に合わせて後ろ倒しする（カード自体は維持） */
    isCap(nw ? ['微分＝切り取る／積分＝積み上げる'] : ['一瞬を切り取るのが微分、まるごと積み上げるのが積分。'],
      alpha * isCue(p, 0.70, 0.90));
  }

  /* ================================================================== */
  /* シーン別の enter / tick（該当シーンのアルファを立てる）              */
  /* ================================================================== */
  function is1Enter(step) { isSceneAlphas(1); S.is1Step = step; S.is1P = 0; }
  function is1Tick(step, p) { S.is1Step = step; S.is1P = clamp(p || 0, 0, 1); }
  function is2Enter(step) { isSceneAlphas(2); S.is2Step = step; S.is2P = 0; }
  function is2Tick(step, p) { S.is2Step = step; S.is2P = clamp(p || 0, 0, 1); }
  function is3Enter(step) { isSceneAlphas(3); S.is3Step = step; S.is3P = 0; }
  function is3Tick(step, p) { S.is3Step = step; S.is3P = clamp(p || 0, 0, 1); }
  function is4Enter(step) { isSceneAlphas(4); S.is4Step = step; S.is4P = 0; }
  function is4Tick(step, p) { S.is4Step = step; S.is4P = clamp(p || 0, 0, 1); }
  function is5Enter(step) { isSceneAlphas(5); S.is5Step = step; S.is5P = 0; }
  function is5Tick(step, p) { S.is5Step = step; S.is5P = clamp(p || 0, 0, 1); }

  /* シーンごとの描画入口 */
  function is1Draw(a) {
    var st = S.is1Step | 0;
    if (st === 0) is1Hook(a);
    else if (st === 1) is1Rect(a);
    else if (st === 2) is1Strips(a);
    else is1Play(a);
  }
  function is2Draw(a) {
    var st = S.is2Step | 0;
    if (st === 0) is2Vase(a);
    else if (st === 1) is2Print(a);
    else is2Play(a);
  }
  function is3Draw(a) {
    if ((S.is3Step | 0) === 0) is3Bell(a);
    else is3Area(a);
  }
  function is4Draw(a) {
    if ((S.is4Step | 0) === 0) is4Space1(a);
    else is4Space2(a);
  }
  function is5Draw(a) { is5Wrap(a); }

  function isDrawFrame() {
    if (S.is1A > 0.01) is1Draw(S.is1A);
    if (S.is2A > 0.01) is2Draw(S.is2A);
    if (S.is3A > 0.01) is3Draw(S.is3A);
    if (S.is4A > 0.01) is4Draw(S.is4A);
    if (S.is5A > 0.01) is5Draw(S.is5A);
  }

  /* ================================================================== */
  /* 体験（スライダー）の読み上げ                                        */
  /* ================================================================== */
  function isSetReadout(txt, hot) {
    if (readoutEl && readoutEl.textContent !== txt) readoutEl.textContent = txt;
    if (readoutEl && readoutEl.style) readoutEl.style.color = hot ? C.verm : '';
  }

  function isPromptText() {
    var k = promptKind();
    if (k === 'is_strips') {
      var n = Math.round(S.isStripN || IS_STRIP_DEF);
      return '短冊 ' + n + ' 本 ／ ズレ ' + isStripErrPct(n).toFixed(1) + '%';
    }
    if (k === 'is_slices') {
      var m = Math.round(S.isSliceN || IS_SLICE_DEF);
      return '輪切り ' + m + ' 枚 ／ 本物との差 ' + isSliceDiffPct(m).toFixed(1) + '%';
    }
    return '';
  }

  function isSyncReadout() {
    if (!readoutEl) return;
    var want = isPromptText();
    if (!want) return;
    if (readoutEl.textContent !== want) readoutEl.textContent = want;
    var hot = promptKind() === 'is_strips'
      ? (S.isStripN | 0) >= IS_MISSION_N
      : (S.isSliceN | 0) >= IS_MISSION_N;
    if (readoutEl.style) readoutEl.style.color = hot ? C.ink : '';
  }

  var IS_PROMPTS = {
    is_strips: {
      title: '短冊の本数を増やしてみよう',
      hint: 'スライダー（または ← → キー）で短冊の本数を変えると、長方形の合計が曲線の下の本当の面積に近づきます。32本以上にすると、ズレがほぼゼロになります。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: '短冊の本数',
        min: IS_STRIP_MIN, max: IS_STRIP_MAX, step: 1,
        get: function () { return S.isStripN; },
        set: function (v) { S.isStripN = Math.round(clamp(v, IS_STRIP_MIN, IS_STRIP_MAX)); },
        format: function (v) { return String(Math.round(v)); },
        valueText: function () { return '短冊 ' + Math.round(S.isStripN) + ' 本'; }
      },
      onShow: function () { if (nValue) nValue.textContent = String(Math.round(S.isStripN)); },
      readout: function () { isSyncReadout(); }
    },
    is_slices: {
      title: '輪切りの枚数を変えてみよう',
      hint: 'スライダー（または ← → キー）で輪切りの枚数を増やすと、ガタガタの段差が消えて、なめらかな本物の器に近づきます。32枚以上でほとんど同じになります。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: '輪切りの枚数',
        min: IS_SLICE_MIN, max: IS_SLICE_MAX, step: 1,
        get: function () { return S.isSliceN; },
        set: function (v) { S.isSliceN = Math.round(clamp(v, IS_SLICE_MIN, IS_SLICE_MAX)); },
        format: function (v) { return String(Math.round(v)); },
        valueText: function () { return '輪切り ' + Math.round(S.isSliceN) + ' 枚'; }
      },
      onShow: function () { if (nValue) nValue.textContent = String(Math.round(S.isSliceN)); },
      readout: function () { isSyncReadout(); }
    }
  };

  /* ================================================================== */
  /* 12ステップ（5シーン：4＋3＋2＋2＋1）                                 */
  /* ================================================================== */
  var STEPS_INTEG_STD = [
    /* ---- Scene 1：変わり続ける速さから「進んだ距離」をどう出す？ ---- */
    {
      id: 'is1-hook', unit: 'integ_std', scene: 1, dur: 20000, voiceAt: 0.25,
      speech: 'ずっと時速四十キロで走り続けた車なら、二時間で進んだ距離は「四十かける二で八十キロ」と、一発で計算できますよね。でも実際の車は、信号で止まったり、ぐっと加速したり、スピードがずっと変わり続けています。こんなふうに変わり続けるスピードから、「全部で何メートル進んだか」って、どうやって計算するのでしょう。',
      enter: function () { is1Enter(0); },
      tick: function (p) { is1Tick(0, p); }
    },
    {
      id: 'is1-rect', unit: 'integ_std', scene: 1, dur: 18000, voiceAt: 0.25,
      speech: 'ヒントは、スピードが一定のときのグラフにあります。たとえば秒速十メートルで十秒間走り続けたら、進んだ距離は百メートル。時間とスピードのグラフで見ると、横が十秒、縦が十メートルの「長方形の面積」が、そのまま進んだ距離になっているんです。',
      enter: function () { is1Enter(1); },
      tick: function (p) { is1Tick(1, p); }
    },
    {
      id: 'is1-strips', unit: 'integ_std', scene: 1, dur: 28000, voiceAt: 0.25,
      speech: 'では、スピードがぐにゃぐにゃ変わるカーブのときはどうでしょう。ここで使うのが、「ごく短い時間だけなら、ほぼ同じスピードと見なせる！」という発想です。グラフを何本もの細い長方形、つまり短冊に刻んで、その面積を全部足し合わせます。最初は上端がギザギザで少しズレますが、刻む幅をどんどん細かくしていくと、ギザギザが消えて「曲線の下の面積」にピタッと一致します。これが積分の正体。距離から一瞬のスピードを読む微分と、ちょうど逆の関係なんです。',
      enter: function () { is1Enter(2); },
      tick: function (p) { is1Tick(2, p); }
    },
    {
      id: 'is1-play', unit: 'integ_std', scene: 1, dur: 10000, voiceAt: 0.25,
      interactive: true, interactiveKind: 'is_strips',
      speech: '短冊の本数をスライダーで増やして、ギザギザの合計が曲線の本当の面積へどんどん近づいていく様子を確かめてみましょう。',
      enter: function () { is1Enter(3); },
      tick: function (p) { is1Tick(3, p); }
    },
    /* ---- Scene 2：輪切りを積めば、曲がった立体も作れる ---- */
    {
      id: 'is2-vase', unit: 'integ_std', scene: 2, dur: 20000, voiceAt: 0.25,
      speech: '細かく刻んで全部足す技は、平らな面積だけではありません。花瓶のように途中でふくらんだりくびれたりする曲がった立体も、うすいコインのような輪切りに何百枚もスライスして、その体積をぜんぶ積み上げれば、どんな複雑な形の体積でも正確に計算できるんです。',
      enter: function () { is2Enter(0); },
      tick: function (p) { is2Tick(0, p); }
    },
    {
      /* 実音声は約13.4秒のため dur を下げ、音声終了後の無音余白（slot と実音声の差）を解消する */
      id: 'is2-3dp', unit: 'integ_std', scene: 2, dur: 13000, voiceAt: 0.25,
      speech: 'いま話題の 3D プリンタが、うすい樹脂の層を何百枚も下から重ねて複雑な形を作り出すのも、まさにこの「細かく輪切りにして積み上げる」積分の考え方そのものなんです。',
      enter: function () { is2Enter(1); },
      tick: function (p) { is2Tick(1, p); }
    },
    {
      id: 'is2-play', unit: 'integ_std', scene: 2, dur: 10000, voiceAt: 0.25,
      interactive: true, interactiveKind: 'is_slices',
      speech: '輪切りの枚数をスライダーで変えて、ガタガタの段差が本物そっくりのなめらかな器に近づく様子を確かめてみましょう。',
      enter: function () { is2Enter(2); },
      tick: function (p) { is2Tick(2, p); }
    },
    /* ---- Scene 3：テストの「上位何％？」を面積で測る ---- */
    {
      id: 'is3-bell', unit: 'integ_std', scene: 3, dur: 18000, voiceAt: 0.25,
      speech: '積分はデータ分析の世界でも大活躍します。たとえば学校のテストの点数や工場の部品の大きさを集めて、点数ごとの人数を棒グラフに並べると、真ん中が多くて両端が少ない、釣鐘のような山の形になります。',
      enter: function () { is3Enter(0); },
      tick: function (p) { is3Tick(0, p); }
    },
    {
      id: 'is3-area', unit: 'integ_std', scene: 3, dur: 26000, voiceAt: 0.25,
      speech: 'ここで「六十点以上の人は全体の何パーセント？」を知りたいとしましょう。棒グラフなら、六十点より右にある棒をぜんぶ足し合わせますよね。これを滑らかな曲線にしたのが「六十点より右側の面積」です。山全体の面積を百パーセントと見れば、右側の面積を積分で測るだけで、上位何パーセントかが一発で分かります。工場で不良品が出る確率や保険料も、この端の面積から決めているんです。',
      enter: function () { is3Enter(1); },
      tick: function (p) { is3Tick(1, p); }
    },
    /* ---- Scene 4：GPS が届かない宇宙で、現在地を知る方法 ---- */
    {
      id: 'is4-space1', unit: 'integ_std', scene: 4, dur: 22000, voiceAt: 0.25,
      speech: '最後に、宇宙の場面を見てみましょう。GPS の電波が届かない遠くの宇宙空間で、宇宙船はどうやって自分の場所を知るのでしょう。車やエレベーターが発進するとき体がグッと後ろへ押されるように、「一秒ごとに速さがどれくらい増えているか」、つまり加速度だけは、船の中のセンサーでいつでも測れるんです。',
      enter: function () { is4Enter(0); },
      tick: function (p) { is4Tick(0, p); }
    },
    {
      id: 'is4-space2', unit: 'integ_std', scene: 4, dur: 24000, voiceAt: 0.25,
      speech: 'そこで宇宙船のコンピュータは、測り続けた加速度を時間で細かく積み上げて「今の速さ」を出し、さらにその速さを時間で細かく積み上げて「進んだ距離、つまり現在地」を出します。この二段階の積分が、暗い宇宙空間で宇宙船を目的地へ導く確かな道しるべになっているんです。',
      enter: function () { is4Enter(1); },
      tick: function (p) { is4Tick(1, p); }
    },
    /* ---- Scene 5：細かく刻んで、全体をつかむ道具 ---- */
    {
      id: 'is5-wrap', unit: 'integ_std', scene: 5, dur: 26000, voiceAt: 0.25,
      speech: '変わり続ける速さから進んだ距離を出す「細い短冊の足し算」。この「細かく刻んで全部足し合わせる」発想を広げれば、3D プリンタのように曲がった立体を作ることも、テストや工場のデータの割合を読むことも、宇宙船が自分の現在地を知ることもできます。一瞬の勢いを切り取るのが微分なら、それをまるごと積み上げて全体をつかむのが積分なんです。',
      enter: function () { is5Enter(0); },
      tick: function (p) { is5Tick(0, p); }
    }
  ];

  /* ================================================================== */
  /* 登録                                                                */
  /* ================================================================== */
  isResetAll();

  registerExternalUnit({
    key: 'integ_std',
    order: 2,
    hiddenCard: true,
    title: '積分 — 変化するものを細かく分けて積み上げる道具',
    short: '積分',
    sub: '— 細かく分けて全部足し合わせる',
    total: 5,
    sceneTitles: {
      1: '変わり続ける速さから距離を出す',
      2: '輪切りを積めば曲がった立体も作れる',
      3: 'テストの「上位何％？」を面積で測る',
      4: 'GPSが届かない宇宙で現在地を知る',
      5: '細かく刻んで、全体をつかむ道具'
    },
    endTitle: '細かく刻んで全部足せば、全体の姿が見える',
    endText: '進んだ距離も、曲がった立体の体積も、データの割合も、宇宙船の現在地も。すべて「細かく刻んで全部足し合わせる」積分の力でした。',
    canvasLabel: '紙に描いた手描き風のアニメーション。一定スピードの車と変わるスピードの車、長方形の面積と進んだ距離、4本から64本へ細かくなる短冊、花瓶をうすい円盤に輪切って積み上げる立体、3Dプリンタの積層、輪切りの枚数を変える体験、点数分布の釣鐘カーブと右側の面積、宇宙空間の宇宙船と加速度センサー、加速度から速さ・現在地への2段階積分と軌道、まとめの短冊と3枚のカードを5つのシーンで表示します。',
    /* 事例図鑑のアイコンは厳密版（積分）と同じ絵を使う */
    exGlyph: i6ExGlyph,
    steps: STEPS_INTEG_STD,
    audioMs: STD_AUDIO_MS,
    prompts: IS_PROMPTS,
    draw: function () { isDrawFrame(); },
    resetState: function () { isResetAll(); },
    resetStep: function (st) { isResetStep(st); },
    alphas: [
      ['is1A', 'is1AT'], ['is2A', 'is2AT'], ['is3A', 'is3AT'],
      ['is4A', 'is4AT'], ['is5A', 'is5AT']
    ],
    mathNotes: {
      1: {
        title: '積分の考え方（細かく刻んで足す）',
        eqs: '面積 ≒ Σ f(t)・Δt\nΔt → 0 の極限が ∫ f(t) dt',
        body: '短冊の幅を細かくするほど、合計は曲線の下の面積（進んだ距離）に近づきます。'
      },
      2: {
        title: '回転体の体積（円盤の積み上げ）',
        eqs: 'V = ∫[0→h] π { r(z) }² dz',
        body: '輪切りの円盤の面積 πr² に、うすい厚み dz をかけて積み上げます。'
      },
      3: {
        title: '確率密度関数と面積＝割合',
        eqs: 'P(X ≧ a) = ∫[a→∞] f(x) dx\n全体の面積は 1（100%）',
        body: '端の面積を測れば「上位何％」「不良品率」がそのまま分かります。'
      },
      4: {
        title: '加速度 → 速さ → 現在地（2段階の積分）',
        eqs: 'v(t) = v₀ + ∫[0→t] a dτ\nx(t) = x₀ + ∫[0→t] v dτ',
        body: '1回積分すると速さ、もう1回で現在地。GPSがなくても位置が分かります。'
      },
      5: {
        title: 'まとめ：積分は「積み上げ」の道具',
        eqs: '∫ f(x) dx ＝ 細かく分けたものを全部足した極限',
        body: '面積・体積・割合・現在地まで、同じ考え方で求められます。'
      }
    },
    missionGoals: {
      is_strips: {
        goal: 'お題：短冊の本数を 32 本以上にして、ギザギザのズレをほぼゼロにしよう',
        clearText: 'クリア！細かく刻むほど、曲線の下の面積に近づく！',
        check: function () { return (S.isStripN | 0) >= IS_MISSION_N; }
      },
      is_slices: {
        goal: 'お題：輪切りを 32 枚以上にして、なめらかな器にしよう',
        clearText: 'クリア！細かく輪切るほど、本物の形に近づく！',
        check: function () { return (S.isSliceN | 0) >= IS_MISSION_N; }
      }
    }
  });
}());
