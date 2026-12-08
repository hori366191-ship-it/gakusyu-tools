/* ================================================================== */
/* 単元2「積分 — 変化するものを細かく分けて積み上げる道具」（標準版）      */
/*   src/units/std-02-integ.js                                         */
/*   厳密版（integ）とはキー・状態・プロンプトを完全に分離する。           */
/*   （key: integ_std / ステップID is1-* 〜 is5-* / S.is1A〜S.is5A /      */
/*     プロンプト is_slices・is_cut）                                    */
/*   計算手順や y = x² の4本/8本演習は扱わず、                         */
/*   「細かく分けて全部足す」1本の軸で5シーンを展開する。                 */
/* ================================================================== */
(function () {
  'use strict';

  /* 音声の実測長（ビルド後に自動更新される。手で書き換えない） */
  var STD_AUDIO_MS = {
    /*__AUTO_AUDIO_MS__*/
    'is1-def': 11518,
    'is1-dist': 13222,
    'is1-bridge': 12350,
    'is2-vase': 11039,
    'is2-3dp': 11410,
    'is2-play': 6847,
    'is3-bell': 11317,
    'is3-area': 22935,
    'is3-play': 6693,
    'is4-cg': 13596,
    'is4-space1': 18829,
    'is4-space2': 15457,
    'is5-recap': 12976,
    'is5-close': 9208,
  };

  /* ------------------------------------------------------------------ */
  /* 各ステップの設計尺（draw の進み具合を p から決めるための定数）       */
  /* ------------------------------------------------------------------ */
  var IS1_DUR = [9000, 9500, 8000];
  var IS2_DUR = [9000, 8500, 7000];
  var IS3_DUR = [8500, 11500, 7000];
  var IS4_DUR = [9500, 10000, 9500];
  var IS5_DUR = [9500, 8000];

  /* 体験（スライダー）の範囲と初期値 */
  var ISL_N_MIN = 4, ISL_N_MAX = 40, ISL_N_DEF = 8;
  var ISC_MIN = 30, ISC_MAX = 90, ISC_DEF = 60;
  /* 釣鐘の山（平均・標準偏差）。点数は 30〜90 点の範囲で見せる */
  var ISC_MU = 60, ISC_SD = 10;

  /* ------------------------------------------------------------------ */
  /* 小道具（文字サイズはテンプレート共通の fsAxis / fsNote /            */
  /*   fsValue / fsTitle だけを使い、品質ルールを単元側でも守る）          */
  /* ------------------------------------------------------------------ */
  function isNarrow() { return W < 560; }
  function isLW() { return Math.max(1.3, 1.45 * fx()); }
  function isCue(p, a, b) { return clamp((p - a) / ((b - a) || 1), 0, 1); }

  function isDot(x, y, r, color, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, Math.max(1.2, r), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  /* 見出し（狭幅で1行に収まらないときだけ「＝」で2行に分ける） */
  function isHeading(txt, alpha) {
    if (alpha <= 0.01) return;
    var s = fsTitle();
    var str = String(txt);
    var lines = [str];
    if (isNarrow() && str.length * s > W * 0.88) {
      var ix = str.indexOf('＝');
      if (ix > 0 && ix < str.length - 1) {
        lines = [str.slice(0, ix + 1).trim(), str.slice(ix + 1).trim()];
      } else {
        var cut = Math.ceil(str.length / 2);
        lines = [str.slice(0, cut), str.slice(cut)];
      }
    }
    var y = H * (isNarrow() ? 0.055 : 0.075);
    for (var i = 0; i < lines.length; i++) {
      text(lines[i], W * 0.5, y + s * 0.8 + i * s * 1.5, {
        size: s, weight: 700, alpha: alpha, maxWidth: W * 0.94
      });
    }
  }

  /* 下部キャプション（1〜2行） */
  function isCaption(lines, alpha, color) {
    if (alpha <= 0.01) return;
    var s = isNarrow() ? 11 : fsNote();
    var base = H * (isNarrow() ? 0.915 : 0.905) - (lines.length - 1) * s * 1.5;
    for (var i = 0; i < lines.length; i++) {
      text(lines[i], W * 0.5, base + i * s * 1.5, {
        size: s, alpha: alpha, color: color || C.ink, maxWidth: W * 0.94
      });
    }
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

  /* 曲線を frac まで描く */
  function isCurve(pts, frac, color, alpha, width, seed) {
    var vis = partial(pts, clamp(frac, 0, 1));
    if (vis.length > 1) {
      inkPts(vis, {
        color: color || C.ink, width: width || Math.max(1.8, 2.2 * fx()),
        jitter: 0.22, seed: seed || 21, alpha: alpha
      });
    }
  }

  /* 楕円（輪切りの円盤や器の口に使う。線幅は縦横の縮尺で補正する） */
  function isEllipse(cx, cy, rx, ry, color, alpha, fill, width) {
    if (alpha <= 0.01 || rx <= 0.4) return;
    var sy = Math.max(0.06, ry / Math.max(0.4, rx));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cx, cy);
    ctx.scale(1, sy);
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    if (fill) {
      ctx.fillStyle = color;
      ctx.fill();
    } else {
      ctx.strokeStyle = color;
      ctx.lineWidth = (width == null ? isLW() : width) / sy;
      ctx.stroke();
    }
    ctx.restore();
  }

  /* 手描き風の羽根つき矢印（長さに合わせて羽根を縮める） */
  function isArrow(x1, y1, x2, y2, color, alpha, width) {
    if (alpha <= 0.02) return;
    inkPts([[x1, y1], [x2, y2]], {
      color: color, width: width == null ? Math.max(1, 1.2 * fx()) : width,
      jitter: 0.2, seed: 33, alpha: alpha
    });
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var s = clamp(Math.hypot(x2 - x1, y2 - y1) * 0.16, 4, 10);
    inkPts([[x2, y2], [x2 - Math.cos(ang - 0.42) * s, y2 - Math.sin(ang - 0.42) * s]], {
      color: color, width: Math.max(0.9, 1 * fx()), jitter: 0.15, seed: 34, alpha: alpha
    });
    inkPts([[x2, y2], [x2 - Math.cos(ang + 0.42) * s, y2 - Math.sin(ang + 0.42) * s]], {
      color: color, width: Math.max(0.9, 1 * fx()), jitter: 0.15, seed: 35, alpha: alpha
    });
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
    S.islN = ISL_N_DEF;
    S.isCut = ISC_DEF;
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
  /* Scene 1：積分ってざっくり何？                                        */
  /* ================================================================== */
  function is1Geo() {
    var narrow = isNarrow();
    return {
      x0: W * (narrow ? 0.13 : 0.14),
      x1: W * (narrow ? 0.93 : 0.90),
      yB: H * (narrow ? 0.70 : 0.68),
      yT: H * (narrow ? 0.42 : 0.32)
    };
  }
  function is1X(g, u) { return g.x0 + u * (g.x1 - g.x0); }
  function is1Y(g, v) { return g.yB - v * (g.yB - g.yT); }
  /* 時間とスピードの曲線（0〜1の範囲で正の値をとる決定的な形） */
  function is1V(u) {
    return 0.26 + 0.62 * Math.sin(Math.PI * (0.10 + 0.80 * u)) + 0.09 * Math.sin(4.2 * u + 1.1);
  }

  function is1Axes(g, a) {
    if (a <= 0.01) return;
    var as = fsAxis();
    inkPts([[g.x0, g.yB], [g.x1 + W * 0.012, g.yB]], {
      color: C.light, width: 1.2, jitter: 0.2, seed: 111, alpha: a * 0.65
    });
    inkPts([[g.x0, g.yB], [g.x0, g.yT - H * 0.02]], {
      color: C.light, width: 1.2, jitter: 0.2, seed: 112, alpha: a * 0.65
    });
    var labs = ['0', '2', '4', '6'];
    for (var i = 0; i < 4; i++) {
      var x = is1X(g, i / 3);
      inkPts([[x, g.yB], [x, g.yB + Math.max(4, 5 * fx())]], {
        color: C.light, width: 1, jitter: 0.1, seed: 113 + i, alpha: a * 0.6
      });
      text(labs[i], x, g.yB + as * 1.9, { size: as, alpha: a * 0.85, color: C.light });
    }
    if (!isNarrow()) {
      text('時間（秒）', W * 0.5, g.yB + as * 4.1, {
        size: as, alpha: a * 0.8, color: C.light, maxWidth: W * 0.4
      });
    }
    text('速さ', g.x0, g.yT - H * 0.035, {
      size: as, alpha: a * 0.8, color: C.light, maxWidth: W * 0.3
    });
  }

  /* 短冊の高さ（曲線の下に収まるよう、区間の両端の低いほうを採る） */
  function is1BarV(u0, u1) {
    return Math.max(0.06, Math.min(is1V(u0), is1V(u1)) * 0.995);
  }

  /* 短冊（左から順に現れる） */
  function is1Strips(g, a, p, n, from, to, maxAlpha) {
    var span = (to - from) / n;
    var i;
    for (i = 0; i < n; i++) {
      var ca = isCue(p, from + i * span, from + i * span + span * 2.4);
      if (ca <= 0.02) continue;
      var u0 = i / n, u1 = (i + 1) / n;
      var v = is1BarV(u0, u1);
      var xa = is1X(g, u0) + 0.8, xb = is1X(g, u1) - 0.8;
      var yt = is1Y(g, v);
      var al = a * ca * (maxAlpha == null ? 0.8 : maxAlpha);
      isFillPoly([[xa, g.yB], [xa, yt], [xb, yt], [xb, g.yB]], 'rgba(217,78,65,0.15)', al);
      inkPts([[xa, g.yB], [xa, yt], [xb, yt], [xb, g.yB]], {
        color: C.verm, width: Math.max(0.9, 1.05 * fx()), jitter: 0.12,
        seed: 120 + i, alpha: clamp(al * 0.9, 0, 1)
      });
    }
  }

  /* 短冊（全部まとめて表示。枚数を切り替える場面用） */
  function is1StripsAll(g, a, n, alpha) {
    if (alpha <= 0.02) return;
    for (var i = 0; i < n; i++) {
      var u0 = i / n, u1 = (i + 1) / n;
      var v = is1BarV(u0, u1);
      var xa = is1X(g, u0) + 0.6, xb = is1X(g, u1) - 0.6;
      var yt = is1Y(g, v);
      var al = a * alpha;
      isFillPoly([[xa, g.yB], [xa, yt], [xb, yt], [xb, g.yB]], 'rgba(217,78,65,0.15)', al);
      inkPts([[xa, g.yB], [xa, yt], [xb, yt], [xb, g.yB]], {
        color: C.verm, width: Math.max(0.8, 1 * fx()), jitter: 0.12,
        seed: 150 + i, alpha: clamp(al * 0.9, 0, 1)
      });
    }
  }

  function is1Pts(g) {
    var pts = [], i, u;
    for (i = 0; i <= 64; i++) { u = i / 64; pts.push([is1X(g, u), is1Y(g, is1V(u))]); }
    return pts;
  }

  function is1DrawDef(a, p) {
    var g = is1Geo();
    isHeading('積分 ＝ 細かく分けて全部足し合わせる', a * isCue(p, 0, 0.10));
    is1Axes(g, a * isCue(p, 0.04, 0.18));
    is1Strips(g, a, p, 14, 0.16, 0.62, 0.85);
    isCurve(is1Pts(g), easeOutCubic(isCue(p, 0.02, 0.34)), C.ink, a, null, 131);
    var la = a * isCue(p, 0.32, 0.50);
    pill(['細い短冊を、ぜんぶ足す'], W * 0.5, H * (isNarrow() ? 0.235 : 0.855), {
      size: isNarrow() ? 11.5 : 12.5, weight: 700, color: C.verm, alpha: la,
      bg: 'rgba(247,244,236,.94)', border: 'rgba(217,78,65,.35)', maxW: W * 0.82
    });
  }

  function is1DrawDist(a, p) {
    var g = is1Geo();
    isHeading('面積は「進んだ合計の距離」', a);
    is1Axes(g, a);
    var f = easeInOutCubic(isCue(p, 0.06, 0.55));
    if (f > 0.02) {
      var poly = [], i, u, n = 48;
      for (i = 0; i <= n; i++) {
        u = (i / n) * f;
        poly.push([is1X(g, u), is1Y(g, is1V(u))]);
      }
      poly.push([is1X(g, f), g.yB]);
      poly.push([is1X(g, 0), g.yB]);
      hatchPoly(poly, { alpha: a, verm: true });
    }
    isCurve(is1Pts(g), easeOutCubic(isCue(p, 0.02, 0.30)), C.ink, a, null, 132);
    var pa = a * isCue(p, 0.32, 0.50);
    pill(['面積 ＝ 進んだ距離'], W * 0.5, H * (isNarrow() ? 0.235 : 0.22), {
      size: isNarrow() ? 11.5 : 12.5, weight: 700, color: C.indigo, alpha: pa,
      bg: 'rgba(247,244,236,.94)', border: 'rgba(43,91,132,.32)', maxW: W * 0.70
    });
    isCaption(isNarrow() ? ['一瞬ごとの速さを全部足すと、距離になる']
      : ['一瞬ごとの速さを全部足すと、距離になる', '微分とちょうど逆の関係'],
      a * isCue(p, 0.40, 0.60), C.ink);
  }

  function is1DrawBridge(a, p) {
    var g = is1Geo();
    isHeading('細かく分けるほど、本当の面積に近づく', a);
    is1Axes(g, a * 0.9);

    var q1 = isCue(p, 0.34, 0.52);          /* 細かい短冊へ */
    var q2 = easeInOutCubic(isCue(p, 0.70, 0.88)); /* なめらかな面積へ */
    is1StripsAll(g, a, 6, (1 - q1) * 0.85);
    is1StripsAll(g, a, 18, q1 * (1 - q2) * 0.85);
    if (q2 > 0.02) {
      var poly = [[is1X(g, 0), g.yB]];
      for (var i = 0; i <= 64; i++) {
        var u = i / 64;
        poly.push([is1X(g, u), is1Y(g, is1V(u))]);
      }
      poly.push([is1X(g, 1), g.yB]);
      isFillPoly(poly, 'rgba(217,78,65,0.16)', a * q2);
      var outline = poly.slice(0);
      outline.push(poly[0]);
      inkPts(outline, {
        color: C.verm, width: Math.max(1.1, 1.3 * fx()), jitter: 0.15,
        seed: 161, alpha: a * q2 * 0.85
      });
    }
    isCurve(is1Pts(g), 1, C.ink, a, null, 133);

    var label = (p < 0.40) ? '① ざっくり分ける'
      : (p < 0.74 ? '② もっと細かく分ける' : '③ なめらかな面積そのもの');
    pill([label], W * 0.5, H * (isNarrow() ? 0.235 : 0.855), {
      size: isNarrow() ? 11.5 : 12.5, weight: 700,
      color: p < 0.74 ? C.verm : C.indigo, alpha: a,
      bg: 'rgba(247,244,236,.94)', border: 'rgba(34,34,34,.20)', maxW: W * 0.82
    });
  }

  function is1Draw(a) {
    var step = S.is1Step | 0;
    var p = S.is1P || 0;
    if (step === 0) is1DrawDef(a, p);
    else if (step === 1) is1DrawDist(a, p);
    else is1DrawBridge(a, p);
  }

  /* ================================================================== */
  /* Scene 2：曲がった立体の体積と3Dプリンタ                              */
  /* ================================================================== */
  function is2Geo() {
    var narrow = isNarrow();
    return {
      cx: W * (narrow ? 0.29 : 0.30),
      sx: W * (narrow ? 0.72 : 0.71),
      baseY: H * (narrow ? 0.70 : 0.68),
      topY: H * (narrow ? 0.32 : 0.28),
      half: narrow ? Math.min(W * 0.20, H * 0.42) : Math.min(W * 0.16, H * 0.30)
    };
  }
  /* 花瓶の半幅（t は 0＝底、1＝口） */
  function is2HalfW(t) {
    t = clamp(t, 0, 1);
    return 0.30 + 0.20 * Math.sin(Math.PI * (0.12 + 0.86 * t)) - 0.10 * t +
      0.09 * Math.exp(-Math.pow((t - 1) / 0.07, 2));
  }

  /* 体験用の器の半幅（t は 0＝底、1＝口）。口へ向かって細くなる単調な形にして、
     少ない枚数でも段差が分かり、多い枚数ではなめらかに見えるようにする */
  function is2PlayW(t) {
    t = clamp(t, 0, 1);
    return 0.44 + 0.24 * Math.sin(Math.PI * (0.08 + 0.72 * t)) - 0.20 * t;
  }

  function is2VaseSide(g, sign, frac, alpha) {
    var pts = [], i, t, w, y;
    for (i = 0; i <= 40; i++) {
      t = (i / 40) * frac;
      w = is2HalfW(t) * g.half;
      y = g.baseY - t * (g.baseY - g.topY);
      pts.push([g.cx + sign * w, y]);
    }
    if (pts.length > 1) {
      inkPts(pts, {
        color: C.ink, width: Math.max(1.6, 1.9 * fx()), jitter: 0.2,
        seed: sign > 0 ? 201 : 202, alpha: alpha
      });
    }
  }

  function is2DrawVase(a, p) {
    var g = is2Geo();
    var narrow = isNarrow();
    isHeading('曲がった立体は、うすい輪切りで測る', a);
    var rev = easeOutCubic(isCue(p, 0.02, 0.30));
    is2VaseSide(g, -1, rev, a);
    is2VaseSide(g, 1, rev, a);

    var K = 9, i, t, y, w;
    for (i = 0; i < K; i++) {
      t = (i + 0.5) / K;
      var ca = isCue(p, 0.20 + 0.28 * (i / K), 0.26 + 0.28 * (i / K));
      if (ca <= 0.02) continue;
      y = g.baseY - t * (g.baseY - g.topY);
      w = is2HalfW(t) * g.half;
      inkPts([[g.cx - w, y], [g.cx + w, y]], {
        color: C.verm, width: Math.max(1, 1.15 * fx()), jitter: 0.1,
        seed: 210 + i, alpha: a * ca * 0.8, dash: [Math.max(3, 4 * fx()), Math.max(3, 4 * fx())]
      });
    }

    /* 右：輪切りの円盤を下から積み上げる */
    for (i = 0; i < K; i++) {
      t = (i + 0.5) / K;
      var da = isCue(p, 0.42 + 0.34 * (i / K), 0.48 + 0.34 * (i / K));
      if (da <= 0.02) continue;
      y = g.baseY - t * (g.baseY - g.topY);
      w = is2HalfW(t) * g.half;
      isEllipse(g.sx, y, w * 0.78, w * 0.24, C.indigo, a * da * 0.9, false, isLW());
      isEllipse(g.sx, y, w * 0.78, w * 0.24, 'rgba(43,91,132,0.10)', a * da, true);
    }
    if (!narrow) {
      text('輪切り', g.cx, H * 0.79, {
        size: fsNote(), alpha: a * 0.9, color: C.verm, maxWidth: W * 0.2
      });
      text('全部積み上げる', g.sx, H * 0.79, {
        size: fsNote(), alpha: a * 0.9, color: C.indigo, maxWidth: W * 0.24
      });
    }
    isCaption(['円盤の面積を全部足すと、体積になる'], a * isCue(p, 0.30, 0.52), C.ink);
  }

  function is2Draw3dp(a, p) {
    var narrow = isNarrow();
    isHeading('3Dプリンタも、うすい層の積み上げ', a);
    var L = W * (narrow ? 0.10 : 0.18);
    var R = W * (narrow ? 0.90 : 0.82);
    var T = H * 0.26;
    var B = H * (narrow ? 0.72 : 0.74);
    var lw = isLW();
    inkPts([[L, B], [L, T]], { color: C.light, width: lw, jitter: 0.2, seed: 221, alpha: a * 0.8 });
    inkPts([[R, B], [R, T]], { color: C.light, width: lw, jitter: 0.2, seed: 222, alpha: a * 0.8 });
    inkPts([[L, T], [R, T]], { color: C.light, width: lw, jitter: 0.2, seed: 223, alpha: a * 0.8 });
    inkPts([[L, B], [R, B]], { color: C.ink, width: lw, jitter: 0.2, seed: 224, alpha: a * 0.9 });

    var q = easeInOutCubic(isCue(p, 0.08, 0.78));
    var G = 18;
    var cx = (L + R) / 2;
    var baseY = B - H * 0.02;
    var maxH = (B - T) * 0.60;
    var span = (R - L) * 0.30;
    var layers = Math.max(1, Math.round(G * q));
    var i, t, w, y;
    for (i = 0; i < layers; i++) {
      t = (i + 0.5) / G;
      w = is2HalfW(t) * span * 0.5 + span * 0.25;
      y = baseY - ((i + 1) / G) * maxH;
      isFillPoly([[cx - w, y + maxH / G], [cx - w, y], [cx + w, y], [cx + w, y + maxH / G]],
        'rgba(43,91,132,0.13)', a);
      inkPts([[cx - w, y], [cx + w, y]], {
        color: C.indigo, width: Math.max(0.8, 0.95 * fx()), jitter: 0.1,
        seed: 230 + i, alpha: a * 0.55
      });
    }
    var ny = baseY - (layers / G) * maxH;
    var nx = cx + Math.sin(q * Math.PI * 2.6) * span * 0.35;
    inkPts([[nx - Math.max(6, W * 0.014), ny - H * 0.035], [nx, ny],
      [nx + Math.max(6, W * 0.014), ny - H * 0.035]], {
      color: C.verm, width: Math.max(1.2, 1.4 * fx()), jitter: 0.15, seed: 240, alpha: a
    });
    inkPts([[nx, T], [nx, ny - H * 0.035]], {
      color: C.verm, width: Math.max(1, 1.1 * fx()), jitter: 0.1, seed: 241, alpha: a * 0.35
    });
    inkPts([[L, ny], [R, ny]], {
      color: C.ink, width: Math.max(1, 1.1 * fx()), jitter: 0.15, seed: 242, alpha: a * 0.45
    });
    text('積層 ' + layers + ' 層', W * 0.5, H * (narrow ? 0.185 : 0.215), {
      size: fsValue(), weight: 700, alpha: a * isCue(p, 0.10, 0.24), color: C.ink, maxWidth: W * 0.5
    });
    isCaption(['うすい層を何百枚も重ねて、複雑な形をつくる'], a * isCue(p, 0.25, 0.45), C.ink);
  }

  function is2DrawPlay(a, p) {
    var narrow = isNarrow();
    var cx = W * 0.5;
    var baseY = H * (narrow ? 0.70 : 0.76);
    var height = H * (narrow ? 0.38 : 0.44);
    var half = Math.min(W * 0.22, H * 0.32);
    var n = clamp(Math.round(S.islN || ISL_N_DEF), ISL_N_MIN, ISL_N_MAX);

    text('輪切り ' + n + ' 枚', W * 0.5, H * 0.105, {
      size: fsTitle(), weight: 700, alpha: a, maxWidth: W * 0.9
    });
    var smooth = n >= 32;
    var sub = smooth ? 'なめらかな器に近づいた'
      : (n >= 16 ? '角が少しずつ取れてきた' : 'まだギザギザの形');
    text(sub, W * 0.5, H * 0.105 + fsTitle() * 1.45, {
      size: isNarrow() ? 11 : fsNote(), weight: 600, alpha: a,
      color: smooth ? C.verm : C.light, maxWidth: W * 0.9
    });

    /* 段差がはっきり出るよう、輪切りごとに幅を変える「階段」の輪郭にする */
    var pts = [[cx - is2PlayW(0) * half, baseY]];
    var i, t0, t1, w0, w1, y;
    for (i = 1; i <= n; i++) {
      t0 = (i - 1) / n; t1 = i / n;
      w0 = is2PlayW(t0) * half; w1 = is2PlayW(t1) * half;
      y = baseY - t1 * height;
      pts.push([cx - w0, y]);
      pts.push([cx - w1, y]);
    }
    for (i = n; i >= 1; i--) {
      t0 = (i - 1) / n; t1 = i / n;
      w0 = is2PlayW(t0) * half; w1 = is2PlayW(t1) * half;
      y = baseY - t1 * height;
      pts.push([cx + w1, y]);
      pts.push([cx + w0, y]);
    }
    pts.push([cx + is2PlayW(0) * half, baseY]);
    isFillPoly(pts, 'rgba(43,91,132,0.12)', a);
    var outline = pts.slice(0);
    outline.push(pts[0]);
    inkPts(outline, {
      color: C.ink, width: Math.max(1.5, 1.8 * fx()), jitter: 0.18, seed: 251, alpha: a
    });
    for (i = 1; i < n; i++) {
      t1 = i / n;
      w1 = is2PlayW(t1) * half;
      y = baseY - t1 * height;
      inkPts([[cx - w1, y], [cx + w1, y]], {
        color: C.verm, width: Math.max(0.8, 0.95 * fx()), jitter: 0.1,
        seed: 260 + i, alpha: a * (n > 24 ? 0.20 : 0.38)
      });
    }
  }

  function is2Draw(a) {
    var step = S.is2Step | 0;
    var p = S.is2P || 0;
    if (step === 0) is2DrawVase(a, p);
    else if (step === 1) is2Draw3dp(a, p);
    else is2DrawPlay(a, p);
  }

  /* ================================================================== */
  /* Scene 3：データの「上位何パーセント」を知る                          */
  /* ================================================================== */
  function is3Geo() {
    var narrow = isNarrow();
    return {
      x0: W * (narrow ? 0.12 : 0.13),
      x1: W * (narrow ? 0.94 : 0.90),
      yB: H * (narrow ? 0.70 : 0.70),
      yT: H * (narrow ? 0.42 : 0.30)
    };
  }
  function is3X(g, s) {
    return g.x0 + (clamp(s, ISC_MIN, ISC_MAX) - ISC_MIN) / (ISC_MAX - ISC_MIN) * (g.x1 - g.x0);
  }
  /* 釣鐘の山（高さ1に正規化した正規分布） */
  function is3Rel(s) {
    var z = (s - ISC_MU) / ISC_SD;
    return Math.exp(-0.5 * z * z);
  }
  function isErf(x) {
    var sign = x < 0 ? -1 : 1;
    var ax = Math.abs(x);
    var t = 1 / (1 + 0.3275911 * ax);
    var y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t -
      0.284496736) * t + 0.254829592) * t * Math.exp(-ax * ax);
    return sign * y;
  }
  function is3Cdf(s) {
    return 0.5 * (1 + isErf((s - ISC_MU) / (ISC_SD * Math.SQRT2)));
  }
  function isTailPct(s) {
    return Math.round(clamp(1 - is3Cdf(s), 0, 1) * 100);
  }

  function is3Axes(g, a) {
    if (a <= 0.01) return;
    var as = fsAxis();
    inkPts([[g.x0, g.yB], [g.x1, g.yB]], {
      color: C.light, width: 1.2, jitter: 0.2, seed: 301, alpha: a * 0.65
    });
    var marks = [30, 45, 60, 75, 90];
    for (var i = 0; i < marks.length; i++) {
      var x = is3X(g, marks[i]);
      inkPts([[x, g.yB], [x, g.yB + Math.max(4, 5 * fx())]], {
        color: C.light, width: 1, jitter: 0.1, seed: 302 + i, alpha: a * 0.6
      });
      text(String(marks[i]), x, g.yB + as * 1.9, { size: as, alpha: a * 0.85, color: C.light });
    }
    if (!isNarrow()) {
      text('点数', g.x1, g.yB + as * 4.0, {
        size: as, alpha: a * 0.8, color: C.light, maxWidth: W * 0.3, align: 'right'
      });
    }
  }

  function is3Bars(g, a, p) {
    var N = 15, i;
    for (i = 0; i < N; i++) {
      var s = ISC_MIN + (i + 0.5) / N * (ISC_MAX - ISC_MIN);
      var ca = isCue(p, 0.02 + 0.28 * (i / N), 0.10 + 0.28 * (i / N));
      if (ca <= 0.02) continue;
      var xa = is3X(g, ISC_MIN + i / N * (ISC_MAX - ISC_MIN)) + 0.6;
      var xb = is3X(g, ISC_MIN + (i + 1) / N * (ISC_MAX - ISC_MIN)) - 0.6;
      var h = is3Rel(s) * (g.yB - g.yT);
      isFillPoly([[xa, g.yB], [xa, g.yB - h], [xb, g.yB - h], [xb, g.yB]],
        'rgba(43,91,132,0.12)', a * ca);
      inkPts([[xa, g.yB], [xa, g.yB - h], [xb, g.yB - h], [xb, g.yB]], {
        color: C.indigo, width: Math.max(0.8, 0.95 * fx()), jitter: 0.1,
        seed: 320 + i, alpha: a * ca * 0.55
      });
    }
  }

  function is3CurvePts(g) {
    var pts = [], i, s;
    for (i = 0; i <= 80; i++) {
      s = ISC_MIN + (i / 80) * (ISC_MAX - ISC_MIN);
      pts.push([is3X(g, s), g.yB - is3Rel(s) * (g.yB - g.yT)]);
    }
    return pts;
  }

  /* 基準より右側の面積（裾）を塗る */
  function is3Tail(g, cut, alpha) {
    if (alpha <= 0.02 || cut >= ISC_MAX) return;
    var poly = [[is3X(g, cut), g.yB]];
    var n = 40, i, s;
    for (i = 0; i <= n; i++) {
      s = cut + (ISC_MAX - cut) * (i / n);
      poly.push([is3X(g, s), g.yB - is3Rel(s) * (g.yB - g.yT)]);
    }
    poly.push([is3X(g, ISC_MAX), g.yB]);
    hatchPoly(poly, { alpha: alpha, verm: true });
  }

  function is3DrawBell(a, p) {
    var g = is3Geo();
    isHeading('点数を集めると、釣鐘の山になる', a);
    is3Axes(g, a * isCue(p, 0.02, 0.14));
    is3Bars(g, a, p);
    isCurve(is3CurvePts(g), easeOutCubic(isCue(p, 0.10, 0.40)), C.ink, a, null, 341);
    isCaption(['真ん中が多くて、両端が少ない'], a * isCue(p, 0.32, 0.50), C.ink);
    var la = a * isCue(p, 0.40, 0.58);
    text('中央値の近くに、人が集まる', W * 0.5, H * (isNarrow() ? 0.235 : 0.215), {
      size: isNarrow() ? 11 : fsValue(), weight: 700, alpha: la, color: C.indigo, maxWidth: W * 0.8
    });
  }

  function is3DrawArea(a, p) {
    var g = is3Geo();
    isHeading('「60点以上」は、右側の面積', a);
    is3Axes(g, a);
    is3Bars(g, a * 0.55, 1);
    var q = isCue(p, 0.20, 0.44);
    is3Tail(g, 60, a * q);
    isCurve(is3CurvePts(g), easeOutCubic(isCue(p, 0.04, 0.34)), C.ink, a, null, 342);

    var lx = is3X(g, 60);
    var lq = a * isCue(p, 0.14, 0.34);
    inkPts([[lx, g.yB], [lx, g.yT - H * 0.01]], {
      color: C.verm, width: Math.max(1.3, 1.6 * fx()), jitter: 0.15, seed: 343, alpha: lq,
      dash: [Math.max(4, 5 * fx()), Math.max(3, 4 * fx())]
    });
    if (lq > 0.02 && !isNarrow()) {
      pill(['60点'], lx, g.yT - H * 0.045, {
        size: 11.5, weight: 700, color: C.verm, alpha: lq,
        bg: 'rgba(247,244,236,.94)', border: 'rgba(217,78,65,.35)', maxW: W * 0.3
      });
    }
    var pa = a * isCue(p, 0.44, 0.62);
    text('右の面積 およそ 50%', W * 0.5, H * (isNarrow() ? 0.235 : 0.205), {
      size: isNarrow() ? 11.5 : fsValue(), weight: 700, alpha: pa, color: C.verm, maxWidth: W * 0.86
    });
    isCaption(isNarrow() ? ['面積の割合は、そのまま「確率」になる']
      : ['面積の割合は、そのまま「確率」になる', '不良品の確率や保険料の計算にも'],
      a * isCue(p, 0.46, 0.66), C.ink);
  }

  function is3DrawPlay(a) {
    var g = is3Geo();
    if (isNarrow()) {
      /* ステージ内スライダー（左下）と目盛りが重ならないよう、狭幅は図を上へ寄せる */
      g.yT = H * 0.36;
      g.yB = H * 0.62;
    }
    var cut = clamp(S.isCut || ISC_DEF, ISC_MIN, ISC_MAX);
    var pct = isTailPct(cut);
    isHeading('基準線を左右に動かしてみよう', a);
    is3Axes(g, a);
    is3Bars(g, a * 0.45, 1);
    is3Tail(g, cut, a);
    isCurve(is3CurvePts(g), 1, C.ink, a, null, 344);

    var lx = is3X(g, cut);
    inkPts([[lx, g.yB], [lx, g.yT - H * 0.01]], {
      color: C.verm, width: Math.max(1.4, 1.7 * fx()), jitter: 0.15, seed: 345, alpha: a
    });
    isDot(lx, g.yT - H * 0.01, Math.max(2.4, 2.8 * fx()), C.verm, a);

    text(Math.round(cut) + '点以上 ／ 上位 およそ ' + pct + '%', W * 0.5, H * (isNarrow() ? 0.235 : 0.19), {
      size: isNarrow() ? 11.5 : fsValue(), weight: 700, alpha: a,
      color: Math.abs(cut - 73) <= 2.5 ? C.verm : C.ink, maxWidth: W * 0.9
    });
  }

  function is3Draw(a) {
    var step = S.is3Step | 0;
    var p = S.is3P || 0;
    if (step === 0) is3DrawBell(a, p);
    else if (step === 1) is3DrawArea(a, p);
    else is3DrawPlay(a);
  }

  /* ================================================================== */
  /* Scene 4：CGのリアルな光と宇宙船の現在地                              */
  /* ================================================================== */
  var IS4_SRCS = [
    [0.13, 0.22], [0.13, 0.34], [0.13, 0.46],
    [0.30, 0.13], [0.44, 0.11], [0.58, 0.13], [0.72, 0.18],
    [0.80, 0.34], [0.78, 0.48]
  ];

  function is4DrawCG(a, p) {
    var narrow = isNarrow();
    isHeading('見えない光も、細かく分けて足す', a);
    var bx0 = W * 0.08, bx1 = W * 0.72;
    var by0 = H * 0.24, by1 = H * (narrow ? 0.62 : 0.64);
    var lw = isLW();
    /* 部屋（奥の壁・床・天井） */
    inkPts([[bx0, by0], [bx1, by0]], { color: C.light, width: lw, jitter: 0.2, seed: 401, alpha: a * 0.7 });
    inkPts([[bx0, by1], [bx1, by1]], { color: C.light, width: lw, jitter: 0.2, seed: 402, alpha: a * 0.7 });
    inkPts([[bx0, by0], [bx0, by1]], { color: C.light, width: lw, jitter: 0.2, seed: 403, alpha: a * 0.7 });
    inkPts([[bx1, by0], [bx1, by1]], { color: C.light, width: lw, jitter: 0.2, seed: 404, alpha: a * 0.7 });
    inkPts([[W * 0.05, H * 0.80], [bx0, by1]], { color: C.light, width: lw, jitter: 0.2, seed: 405, alpha: a * 0.45 });
    inkPts([[bx1, by1], [W * 0.78, H * 0.80]], { color: C.light, width: lw, jitter: 0.2, seed: 406, alpha: a * 0.45 });
    /* 窓（左の壁） */
    inkPts([[W * 0.055, H * 0.30], [W * 0.055, H * 0.55], [W * 0.135, H * 0.52], [W * 0.135, H * 0.28],
      [W * 0.055, H * 0.30]], {
      color: C.indigo, width: Math.max(1.1, 1.3 * fx()), jitter: 0.15, seed: 407, alpha: a * 0.7
    });

    var tx = W * (narrow ? 0.44 : 0.46);
    var ty = H * 0.58;
    var lit = 0, i;
    for (i = 0; i < IS4_SRCS.length; i++) {
      var ca = isCue(p, 0.04 + 0.045 * i, 0.14 + 0.045 * i);
      if (ca <= 0.02) continue;
      lit += ca;
      var sx = W * IS4_SRCS[i][0], sy = H * IS4_SRCS[i][1];
      isArrow(sx, sy, tx, ty, i < 3 ? C.verm : C.indigo, a * ca * 0.55, Math.max(1, 1.1 * fx()));
    }
    var lf = lit / IS4_SRCS.length;
    ctx.save();
    ctx.globalAlpha = a * clamp(0.18 + lf * 0.5, 0, 0.7);
    ctx.fillStyle = 'rgba(212,154,42,0.55)';
    ctx.beginPath();
    ctx.arc(tx, ty, Math.max(10, (W * 0.035) * (0.7 + lf * 0.6)), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    isDot(tx, ty, Math.max(3, 3.6 * fx()), C.ink, a);

    /* 明るさメーター */
    var mx = W * 0.855, mt = H * 0.34, mb = H * 0.62;
    inkPts([[mx, mt], [mx, mb]], { color: C.light, width: 1.2, jitter: 0.1, seed: 411, alpha: a * 0.6 });
    inkPts([[mx, mb], [mx + W * 0.05, mb]], { color: C.light, width: 1.2, jitter: 0.1, seed: 412, alpha: a * 0.6 });
    isFillPoly([[mx + 1, mb], [mx + 1, mb - (mb - mt) * lf],
      [mx + Math.max(6, W * 0.018), mb - (mb - mt) * lf], [mx + Math.max(6, W * 0.018), mb]],
      'rgba(212,154,42,0.55)', a);
    text('明るさ', mx + Math.max(8, W * 0.018), mt - H * 0.03, {
      size: fsAxis(), alpha: a * 0.85, color: C.light, maxWidth: W * 0.2
    });
    isCaption(['あらゆる向きの光を全部足すと、自然な明るさと影になる'], a * isCue(p, 0.36, 0.58), C.ink);
  }

  function is4Ship(x, y, s, color, alpha) {
    if (alpha <= 0.01) return;
    isFillPoly([[x + s, y], [x - s * 0.7, y - s * 0.55], [x - s * 0.35, y],
      [x - s * 0.7, y + s * 0.55]], 'rgba(43,91,132,0.16)', alpha);
    inkPts([[x + s, y], [x - s * 0.7, y - s * 0.55], [x - s * 0.35, y],
      [x - s * 0.7, y + s * 0.55], [x + s, y]], {
      color: color, width: Math.max(1.2, 1.4 * fx()), jitter: 0.15, seed: 421, alpha: alpha
    });
    isDot(x + s * 1.1, y, Math.max(1.6, s * 0.16), C.verm, alpha);
  }

  /* 星（決定的な配置）。宇宙の2コマで共通に使う */
  function is4Stars(a, topFrac, spanFrac) {
    for (var i = 0; i < 40; i++) {
      var sx = W * (0.04 + rnd(i * 3.1) * 0.92);
      var sy = H * (topFrac + rnd(i * 7.7) * spanFrac);
      isDot(sx, sy, Math.max(0.8, 1.2 * fx()), C.light, a * (0.25 + rnd(i * 5.3) * 0.35));
    }
  }

  /* Scene 4-2：船の中で測れるのは「加速度」だけ */
  function is4DrawSpace1(a, p) {
    var narrow = isNarrow();
    /* 狭幅のステージは横長（約364×205）なので、船は左・速さの図は右に並べる */
    var cx = W * (narrow ? 0.22 : 0.27);
    var cy = H * (narrow ? 0.45 : 0.32);
    var s = narrow ? Math.max(9, Math.min(W * 0.055, H * 0.10))
      : Math.max(18, Math.min(W * 0.070, H * 0.095));
    var bh = s * 0.55;

    isHeading('船の中で測れるのは、加速度だけ', a);
    is4Stars(a * isCue(p, 0.02, 0.24), 0.15, 0.22);

    /* 宇宙船と、船内の加速度センサー */
    var sh = a * isCue(p, 0.04, 0.22);
    is4Ship(cx, cy, s, C.ink, sh);
    var sw = a * isCue(p, 0.16, 0.34);
    if (sw > 0.02) {
      var bw = s * 0.90;
      ctx.save();
      ctx.globalAlpha = sw * 0.85;
      roundRectPath(cx - bw / 2, cy - bh / 2, bw, bh, Math.min(6, bh * 0.28));
      ctx.fillStyle = 'rgba(43,91,132,0.12)';
      ctx.fill();
      ctx.strokeStyle = C.indigo;
      ctx.lineWidth = Math.max(1, 1.1 * fx());
      ctx.stroke();
      ctx.restore();
      isDot(cx, cy, Math.max(2, 2.4 * fx()), C.verm, sw);
    }

    /* 進行方向と逆向きに「押される」矢印 */
    var pa = a * isCue(p, 0.26, 0.46);
    var ay = narrow ? cy + s * 0.35 : cy + s * 1.75;
    if (narrow) {
      isArrow(cx + s * 0.35, ay, cx - s * 1.55, ay, C.verm, pa, Math.max(1.2, 1.4 * fx()));
    } else {
      isArrow(cx + s * 0.9, ay, cx - s * 1.05, ay, C.verm, pa, Math.max(1.2, 1.4 * fx()));
    }

    /* 加速度センサーの名札（狭幅は船の右、広い画面は船の下） */
    var la = a * isCue(p, 0.14, 0.30);
    if (narrow) {
      text('加速度センサー', cx + s * 0.95 + 8, cy, {
        size: 11, weight: 700, alpha: la, color: C.indigo, align: 'left', maxWidth: W * 0.42
      });
      text('後ろへ押される', cx, cy + s * 1.25, {
        size: 11, weight: 700, alpha: pa, color: C.verm, maxWidth: W * 0.45
      });
    } else {
      text('加速度センサー', cx, cy + s * 1.05 + Math.max(7, 6 * fx()), {
        size: fsNote(), weight: 700, alpha: la, color: C.indigo, maxWidth: W * 0.3
      });
      text('後ろへ押される', cx, ay + Math.max(13, 13 * fx()), {
        size: fsNote(), weight: 700, alpha: pa, color: C.verm, maxWidth: W * 0.3
      });
    }

    /* 加速度が一定なら、速さは1秒ごとに同じだけ増える */
    var q = isCue(p, 0.36, 0.68);
    var x0 = W * (narrow ? 0.52 : 0.47);
    var x1 = W * (narrow ? 0.95 : 0.93);
    var yTitle = H * (narrow ? 0.36 : 0.29);
    var ty = H * (narrow ? 0.50 : 0.40);
    var rowGap = H * (narrow ? 0.10 : 0.075);
    var numW = (x1 - x0) * (narrow ? 0.28 : 0.10);
    var xb = x0 + (x1 - x0) * (narrow ? 0.24 : 0.22);
    var ux = Math.max(6, (x1 - xb - numW) / 3);
    var bh2 = Math.max(9, H * (narrow ? 0.054 : 0.026));
    var i, ra, ry, wlen;
    text(narrow ? '1秒ごとに同じだけ増える' : '加速度が同じなら、速さは1秒ごとに同じだけ増える',
      x0, yTitle, {
        size: narrow ? 11 : fsNote(), weight: 700, alpha: q, color: C.ink,
        align: 'left', maxWidth: x1 - x0
      });
    for (i = 0; i < 3; i++) {
      ra = q * isCue(p, 0.42 + i * 0.06, 0.52 + i * 0.06);
      ry = ty + i * rowGap;
      wlen = ux * (i + 1);
      text((i + 1) + '秒後', x0, ry, {
        size: fsAxis(), alpha: ra, color: C.light, align: 'left', maxWidth: xb - x0 - 6
      });
      isFillPoly([[xb, ry - bh2 / 2], [xb, ry + bh2 / 2],
        [xb + wlen, ry + bh2 / 2], [xb + wlen, ry - bh2 / 2]], 'rgba(217,78,65,0.16)', ra);
      inkPts([[xb, ry - bh2 / 2], [xb + wlen, ry - bh2 / 2], [xb + wlen, ry + bh2 / 2],
        [xb, ry + bh2 / 2], [xb, ry - bh2 / 2]], {
        color: C.verm, width: Math.max(0.9, 1 * fx()), jitter: 0.1, seed: 451 + i, alpha: ra * 0.9
      });
      text('速さ ' + (i + 1) * 3, xb + wlen + Math.max(5, 6 * fx()), ry, {
        size: fsValue(), weight: 700, alpha: ra, color: C.verm, align: 'left',
        maxWidth: Math.max(24, x1 - xb - wlen)
      });
    }

    pill(['加速度 ＝ 1秒ごとに増える速さ'], W * 0.5, H * (narrow ? 0.80 : 0.70), {
      size: narrow ? 11.5 : 12.5, weight: 700, color: C.verm,
      alpha: a * isCue(p, 0.44, 0.60),
      bg: 'rgba(247,244,236,.94)', border: 'rgba(217,78,65,.35)', maxW: W * 0.88
    });
    isCaption(['車が発進するとき、体が後ろへ押される感覚が「加速度」'],
      a * isCue(p, 0.52, 0.72), C.ink);
  }

  /* Scene 4-3：加速度→速さ→現在地の2段階の積み上げ */
  function is4DrawSpace2(a, p) {
    var narrow = isNarrow();
    var i, u;
    isHeading('加速度→速さ→現在地の2段階', a);
    is4Stars(a, 0.15, 0.24);

    /* 軌道（点線）と宇宙船 */
    var q = easeInOutCubic(isCue(p, 0.06, 0.62));
    var pts = [];
    for (i = 0; i <= 48; i++) {
      u = i / 48;
      pts.push([W * (0.12 + 0.62 * u), H * (0.44 - 0.18 * Math.sin(Math.PI * u * 0.92))]);
    }
    var vis = partial(pts, q);
    for (i = 0; i < vis.length; i += 2) {
      isDot(vis[i][0], vis[i][1], Math.max(1, 1.2 * fx()), C.indigo, a * 0.5);
    }
    var last = vis.length ? vis[vis.length - 1] : pts[0];
    is4Ship(last[0], last[1], narrow ? Math.max(9, Math.min(W * 0.03, H * 0.05))
      : Math.max(7, H * 0.032), C.ink, a);
    text('現在地', last[0] + (narrow ? Math.max(14, W * 0.04) : Math.max(16, W * 0.035)),
      last[1] - (narrow ? Math.max(9, H * 0.03) : Math.max(12, H * 0.028)), {
        size: narrow ? 11 : fsNote(), weight: 700, alpha: a * isCue(p, 0.12, 0.30),
        color: C.indigo, maxWidth: W * 0.2
      });

    /* 積み上げの2段（加速度→速さ、速さ→現在地） */
    var rows = [
      { y: H * (narrow ? 0.66 : 0.68), from: '加速度', to: '速さ', col: C.verm },
      { y: H * (narrow ? 0.80 : 0.82), from: '速さ', to: '現在地', col: C.indigo }
    ];
    var as = fsAxis();
    for (var r = 0; r < rows.length; r++) {
      var row = rows[r];
      var lx = W * 0.10, bx = W * 0.30, bw = W * 0.05, bh = H * 0.055;
      text(row.from, lx, row.y, {
        size: as, weight: 700, alpha: a * 0.9, color: row.col, align: 'left', maxWidth: W * 0.18
      });
      var fill = Math.round(q * 6);
      for (i = 0; i < 6; i++) {
        var on = i < fill;
        isFillPoly([[bx + i * (bw + 2), row.y - bh / 2], [bx + i * (bw + 2), row.y + bh / 2],
          [bx + i * (bw + 2) + bw, row.y + bh / 2], [bx + i * (bw + 2) + bw, row.y - bh / 2]],
          on ? 'rgba(217,78,65,0.16)' : 'rgba(140,137,128,0.10)', a * (on ? 1 : 0.5));
        inkPts([[bx + i * (bw + 2), row.y - bh / 2], [bx + i * (bw + 2) + bw, row.y - bh / 2],
          [bx + i * (bw + 2) + bw, row.y + bh / 2], [bx + i * (bw + 2), row.y + bh / 2],
          [bx + i * (bw + 2), row.y - bh / 2]], {
          color: C.light, width: 0.9, jitter: 0.08, seed: 430 + r * 10 + i, alpha: a * 0.55
        });
      }
      var ax0 = bx + 6 * (bw + 2) + W * 0.01;
      isArrow(ax0, row.y, ax0 + W * 0.05, row.y, row.col, a * 0.8, Math.max(1, 1.1 * fx()));
      text(row.to, ax0 + W * 0.07, row.y, {
        size: as, weight: 700, alpha: a * 0.95, color: row.col, align: 'left', maxWidth: W * 0.2
      });
    }
    isCaption(narrow ? ['加速度を2回積み上げると、現在地が出る']
      : ['1回目の積み上げで速さ、2回目で現在地', 'センサーの加速度だけで、自分の位置が分かる'],
      a * isCue(p, 0.55, 0.75), C.ink);
  }

  function is4Draw(a) {
    var step = S.is4Step | 0;
    var p = S.is4P || 0;
    if (step === 0) is4DrawCG(a, p);
    else if (step === 1) is4DrawSpace1(a, p);
    else is4DrawSpace2(a, p);
  }

  /* ================================================================== */
  /* Scene 5：まとめ                                                      */
  /* ================================================================== */
  function is5Glyph(k, cx, cy, s, color, alpha) {
    if (alpha <= 0.01) return;
    var i, u, pts;
    if (k === 0) {
      /* 立体の体積：積み上がった円盤 */
      for (i = 0; i < 3; i++) {
        isEllipse(cx, cy + s * 0.30 - i * s * 0.26, s * 0.42, s * 0.15, color, alpha);
      }
      inkPts([[cx - s * 0.42, cy + s * 0.30], [cx - s * 0.42, cy - s * 0.22]], {
        color: color, width: 1.1, jitter: 0.1, seed: 501, alpha: alpha * 0.7
      });
      inkPts([[cx + s * 0.42, cy + s * 0.30], [cx + s * 0.42, cy - s * 0.22]], {
        color: color, width: 1.1, jitter: 0.1, seed: 502, alpha: alpha * 0.7
      });
    } else if (k === 1) {
      /* データの割合：山と右の裾 */
      pts = [];
      for (i = 0; i <= 20; i++) {
        u = i / 20;
        pts.push([cx - s * 0.52 + u * s * 1.04, cy + s * 0.26 - Math.exp(-0.5 * Math.pow((u - 0.5) / 0.19, 2)) * s * 0.52]);
      }
      var tail = [[cx + s * 0.02, cy + s * 0.26]];
      for (i = 10; i <= 20; i++) tail.push([pts[i][0], pts[i][1]]);
      tail.push([cx + s * 0.52, cy + s * 0.26]);
      isFillPoly(tail, 'rgba(217,78,65,0.18)', alpha);
      inkPts(pts, { color: color, width: 1.5, jitter: 0.12, seed: 503, alpha: alpha });
    } else {
      /* 光と現在地：3方向から一点へ */
      var ex = cx + s * 0.12, ey = cy + s * 0.05;
      var src = [[cx - s * 0.48, cy - s * 0.34], [cx - s * 0.34, cy + s * 0.34], [cx + s * 0.36, cy - s * 0.40]];
      for (i = 0; i < src.length; i++) {
        isArrow(src[i][0], src[i][1], ex, ey, color, alpha * 0.7, 1.1);
      }
      isDot(ex, ey, Math.max(1.8, s * 0.10), C.verm, alpha);
      isDot(ex + s * 0.34, ey + s * 0.22, Math.max(1, s * 0.05), C.ink, alpha * 0.7);
    }
  }

  function is5RecapCurve() {
    var x0 = W * 0.09, x1 = W * 0.91;
    var yBase = H * (isNarrow() ? 0.47 : 0.50);
    var amp = H * (isNarrow() ? 0.11 : 0.13);
    return {
      x0: x0, x1: x1, yBase: yBase, amp: amp,
      X: function (u) { return x0 + u * (x1 - x0); },
      Y: function (v) { return yBase - v * amp; }
    };
  }

  function is5DrawRecap(a, p) {
    var c = is5RecapCurve();
    var narrow = isNarrow();
    isHeading('ぜんぶ「細かく分けて全部足す」でできている', a);
    var rev = easeOutCubic(isCue(p, 0.02, 0.30));
    var pts = [], i, u;
    for (i = 0; i <= 56; i++) { u = i / 56; pts.push([c.X(u), c.Y(Math.sin(Math.PI * u))]); }
    var poly = [[c.X(0), c.yBase]];
    for (i = 0; i <= Math.max(1, Math.round(56 * rev)); i++) {
      u = (i / 56) * rev;
      poly.push([c.X(u), c.Y(Math.sin(Math.PI * u))]);
    }
    poly.push([c.X(rev), c.yBase]);
    isFillPoly(poly, 'rgba(217,78,65,0.14)', a);
    isCurve(pts, rev, C.ink, a, null, 511);

    var labels = ['立体の体積', 'データの割合', '光と現在地'];
    var gap = W * 0.02;
    var xa = W * 0.05, xb = W * 0.95;
    var cw = (xb - xa - 2 * gap) / 3;
    var yTop = H * (narrow ? 0.585 : 0.615);
    var chh = H * 0.285;
    var vs = narrow ? 11 : fsValue();
    for (i = 0; i < 3; i++) {
      var ca = easeOutCubic(isCue(p, 0.32 + i * 0.09, 0.44 + i * 0.09));
      if (ca <= 0.02) continue;
      var cx = xa + i * (cw + gap);
      ctx.save();
      ctx.globalAlpha = a * ca * 0.55;
      roundRectPath(cx, yTop, cw, chh, Math.min(10, chh * 0.16));
      ctx.fillStyle = C.paper;
      ctx.fill();
      ctx.globalAlpha = a * ca;
      ctx.strokeStyle = 'rgba(34,34,34,.18)';
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.restore();
      var mid = cx + cw / 2;
      var gs = Math.min(cw * 0.30, chh * 0.34);
      is5Glyph(i, mid, yTop + chh * 0.34, gs, C.ink, a * ca);
      text(labels[i], mid, yTop + chh * 0.74, {
        size: vs, weight: 700, alpha: a * ca, color: i === 2 ? C.indigo : C.ink, maxWidth: cw - 6
      });
    }
  }

  function is5DrawClose(a, p) {
    var narrow = isNarrow();
    var phr = a * isCue(p, 0.06, 0.26);
    text('積分 ＝ 細かく分けて全部足す', W * 0.5, H * 0.24, {
      size: Math.max(16, 15 * fx()), weight: 700, alpha: phr, maxWidth: W * 0.92
    });

    var x0 = W * 0.10, x1 = W * 0.90;
    var yBase = H * (narrow ? 0.74 : 0.72);
    var amp = H * (narrow ? 0.16 : 0.16);
    var pts = [], i, u;
    for (i = 0; i <= 56; i++) {
      u = i / 56;
      pts.push([x0 + u * (x1 - x0), yBase - Math.sin(Math.PI * u) * amp]);
    }
    var rev = easeOutCubic(isCue(p, 0.08, 0.44));
    var poly = [[x0, yBase]];
    for (i = 0; i <= Math.max(1, Math.round(56 * rev)); i++) {
      u = (i / 56) * rev;
      poly.push([x0 + u * (x1 - x0), yBase - Math.sin(Math.PI * u) * amp]);
    }
    poly.push([x0 + rev * (x1 - x0), yBase]);
    isFillPoly(poly, 'rgba(217,78,65,0.14)', a);
    isCurve(pts, rev, C.ink, a, null, 521);
    isDot(x0 + 0.5 * (x1 - x0), yBase - amp, Math.max(2.4, 2.8 * fx()), C.verm, a * rev);

    var la = a * isCue(p, 0.42, 0.62);
    if (!isNarrow()) {
      pill(['全体がつかめる'], W * 0.5, H * 0.845, {
        size: 12.5, weight: 700, color: C.indigo, alpha: la,
        bg: 'rgba(247,244,236,.94)', border: 'rgba(43,91,132,.32)', maxW: W * 0.6
      });
    }
    isCaption(['変わり続ける世界を、まるごと足し合わせる'], a * isCue(p, 0.30, 0.48), C.ink);
  }

  function is5Draw(a) {
    var step = S.is5Step | 0;
    var p = S.is5P || 0;
    if (step === 0) is5DrawRecap(a, p);
    else is5DrawClose(a, p);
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

  /* ================================================================== */
  /* 本描画（単元キー integ_std のフレーム）                              */
  /* ================================================================== */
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

  function isSyncSliceReadout() {
    var n = Math.round(S.islN || ISL_N_DEF);
    isSetReadout('輪切り ' + n + ' 枚 ／ ' + (n >= 32 ? 'なめらか！' : 'まだ角ばっている'), n >= 32);
  }

  function isSyncCutReadout() {
    var x = Math.round(S.isCut || ISC_DEF);
    isSetReadout('点数 ' + x + '点以上 ／ 上位 およそ ' + isTailPct(x) + '%',
      Math.abs(x - 73) <= 2.5);
  }

  var IS_PROMPTS = {
    is_slices: {
      title: '輪切りの枚数を変えてみよう',
      hint: 'スライダー（または ← → キー）で輪切りの枚数を増やすと、ギザギザの形がなめらかな器に近づきます。32枚以上にすると、ほとんど本物の形になります。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: '輪切りの枚数',
        min: ISL_N_MIN, max: ISL_N_MAX, step: 1,
        get: function () { return S.islN; },
        set: function (v) { S.islN = Math.round(clamp(v, ISL_N_MIN, ISL_N_MAX)); },
        format: function (v) { return String(Math.round(v)); },
        valueText: function () { return '輪切り ' + Math.round(S.islN) + ' 枚'; }
      },
      onShow: function () { if (nValue) nValue.textContent = String(Math.round(S.islN)); },
      readout: function () { isSyncSliceReadout(); }
    },
    is_cut: {
      title: '基準線を動かしてみよう',
      hint: 'スライダー（または ← → キー）で赤い基準線を左右に動かすと、右側の面積と「上位何パーセント」が変わります。右へ寄せるほど、上位のごくわずかな人だけになります。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: '基準の点数',
        min: ISC_MIN, max: ISC_MAX, step: 1,
        get: function () { return S.isCut; },
        set: function (v) { S.isCut = Math.round(clamp(v, ISC_MIN, ISC_MAX)); },
        format: function (v) { return String(Math.round(v)); },
        valueText: function () { return '点数 ' + Math.round(S.isCut) + '点以上'; }
      },
      onShow: function () { if (nValue) nValue.textContent = String(Math.round(S.isCut)); },
      readout: function () { isSyncCutReadout(); }
    }
  };

  /* ================================================================== */
  /* 14ステップ（5シーン：3＋3＋3＋3＋2）                                 */
  /* ================================================================== */
  var STEPS_INTEG_STD = [
    /* ---- Scene 1：積分ってざっくり何？ ---- */
    {
      id: 'is1-def', unit: 'integ_std', scene: 1, dur: 9000, voiceAt: 0.25,
      speech: '積分は、ざっくり言うと「変わり続けるものを細かく刻んで、全部足し合わせる」ための道具です。グラフで見ると、曲線の下の面積を表しています。',
      enter: function () { is1Enter(0); },
      tick: function (p) { is1Tick(0, p); }
    },
    {
      id: 'is1-dist', unit: 'integ_std', scene: 1, dur: 9500, voiceAt: 0.25,
      speech: 'たとえば時間とスピードのグラフなら、一瞬ごとのスピードを全部積み上げることで「進んだ合計の距離」が分かります。距離から速さを読む微分と、ちょうど逆の関係です。',
      enter: function () { is1Enter(1); },
      tick: function (p) { is1Tick(1, p); }
    },
    {
      id: 'is1-bridge', unit: 'integ_std', scene: 1, dur: 8000, voiceAt: 0.25,
      speech: '難しい計算の仕方は今は知らなくて大丈夫。「細かく分けて全部足すイコール曲線の下の面積」とだけ知っていれば、世の中の活躍が見えてきます。',
      enter: function () { is1Enter(2); },
      tick: function (p) { is1Tick(2, p); }
    },
    /* ---- Scene 2：曲がった立体の体積と3Dプリンタ ---- */
    {
      id: 'is2-vase', unit: 'integ_std', scene: 2, dur: 9000, voiceAt: 0.25,
      speech: '積分が測れるのは平らな面積だけではありません。花瓶のような曲がった立体も、うすい輪切りにして全部積み上げれば体積が分かります。',
      enter: function () { is2Enter(0); },
      tick: function (p) { is2Tick(0, p); }
    },
    {
      id: 'is2-3dp', unit: 'integ_std', scene: 2, dur: 8500, voiceAt: 0.25,
      speech: '3Dプリンタが、うすい層を何百枚も重ねて複雑な形を作り出すのも、まさにこの「細かく輪切りにして積み上げる」積分の考え方です。',
      enter: function () { is2Enter(1); },
      tick: function (p) { is2Tick(1, p); }
    },
    {
      id: 'is2-play', unit: 'integ_std', scene: 2, dur: 7000, voiceAt: 0.25,
      interactive: true, interactiveKind: 'is_slices',
      speech: '輪切りの枚数を変えて、ギザギザの形がなめらかな器に近づく様子を確かめてみましょう。',
      enter: function () { is2Enter(2); },
      tick: function (p) { is2Tick(2, p); }
    },
    /* ---- Scene 3：データの「上位何パーセント」を知る ---- */
    {
      id: 'is3-bell', unit: 'integ_std', scene: 3, dur: 8500, voiceAt: 0.25,
      speech: 'テストの点数や工場の部品の大きさを集めて、点数ごとの人数を棒グラフに並べると、真ん中が多くて端が少ない、釣鐘のような山の形になります。',
      enter: function () { is3Enter(0); },
      tick: function (p) { is3Tick(0, p); }
    },
    {
      id: 'is3-area', unit: 'integ_std', scene: 3, dur: 11500, voiceAt: 0.25,
      speech: '六十点以上の人数を知るには、六十点より右の棒を全部足し合わせます。棒を細かくして滑らかな曲線にすると、その合計が「右側の面積」になり、全体を百パーセントと見ればそのまま上位何パーセントかになります。工場で不良品が出る確率や保険料も、この端の面積から決めているんです。',
      enter: function () { is3Enter(1); },
      tick: function (p) { is3Tick(1, p); }
    },
    {
      id: 'is3-play', unit: 'integ_std', scene: 3, dur: 7000, voiceAt: 0.25,
      interactive: true, interactiveKind: 'is_cut',
      speech: '赤い基準線を左右に動かして、基準より右側の面積と割合がどう変わるか試してみましょう。',
      enter: function () { is3Enter(2); },
      tick: function (p) { is3Tick(2, p); }
    },
    /* ---- Scene 4：CGのリアルな光と宇宙船の現在地 ---- */
    {
      id: 'is4-cg', unit: 'integ_std', scene: 4, dur: 9500, voiceAt: 0.25,
      speech: '映画やゲームのリアルなCGも積分が支えています。窓や天井、壁などあらゆる向きから届く光の強さを、細かく分けて全部足し合わせるから自然な明るさと影が生まれるんです。',
      enter: function () { is4Enter(0); },
      tick: function (p) { is4Tick(0, p); }
    },
    {
      id: 'is4-space1', unit: 'integ_std', scene: 4, dur: 10000, voiceAt: 0.25,
      speech: '次は宇宙の場面です。GPSの届かない宇宙空間で、宇宙船はどうやって自分の位置を知るのでしょうか。車が発進するとき体が後ろへ押されるように、一秒ごとに速さがどれだけ増えるか、つまり「加速度」だけは船の中のセンサーで測れるんです。',
      enter: function () { is4Enter(1); },
      tick: function (p) { is4Tick(1, p); }
    },
    {
      id: 'is4-space2', unit: 'integ_std', scene: 4, dur: 9500, voiceAt: 0.25,
      speech: 'そこで、測り続けた加速度を時間で積み上げて「今の速さ」を出し、さらにその速さを積み上げて「進んだ距離、つまり現在地」を出します。二段階の積分が、宇宙船の道しるべになっているんです。',
      enter: function () { is4Enter(2); },
      tick: function (p) { is4Tick(2, p); }
    },
    /* ---- Scene 5：まとめ：積み上げて全体を知るレンズ ---- */
    {
      id: 'is5-recap', unit: 'integ_std', scene: 5, dur: 9500, voiceAt: 0.25,
      speech: '曲がった立体の体積も、データの割合も、CGのリアルな光も、宇宙船の現在地も。すべて「細かく分けて全部足し合わせる」積分の力でした。',
      enter: function () { is5Enter(0); },
      tick: function (p) { is5Tick(0, p); }
    },
    {
      id: 'is5-close', unit: 'integ_std', scene: 5, dur: 8000, voiceAt: 0.25,
      speech: '詳しい計算の仕方はこれから学べば大丈夫。積分は、変わり続ける世界をまるごと足し合わせて全体をつかむ道具です。',
      enter: function () { is5Enter(1); },
      tick: function (p) { is5Tick(1, p); }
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
      1: '積分ってざっくり何？',
      2: '曲がった立体の体積と3Dプリンタ',
      3: 'データの「上位何パーセント」を知る',
      4: 'CGのリアルな光と宇宙船の現在地',
      5: 'まとめ：積み上げて全体を知るレンズ'
    },
    endTitle: '細かく分けて全部足せば、全体の姿が見える',
    endText: '曲がった立体の体積も、データの割合も、CGのリアルな光も、宇宙船の現在地も。すべて「細かく分けて全部足し合わせる」積分の力でした。',
    canvasLabel: '紙に描いた手描き風のアニメーション。曲線の下の短冊、面積と進んだ距離、細かくする3段階、花瓶の輪切りと円盤の積み上げ、3Dプリンタの積層、点数分布の釣鐘と右側の面積、基準線を動かす体験、部屋に集まる光、宇宙船の加速度センサー、加速度から現在地への2段階の積み上げと軌道、まとめの曲線と3枚のカードを5つのシーンで表示します。',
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
        title: '積分の考え方（細かく分けて足す）',
        eqs: '面積 ≒ Σ f(x)・Δx\nΔx → 0 の極限が ∫ f(x) dx',
        body: '短冊の幅をどんどん細かくすると、合計は曲線の下の面積に近づきます。'
      },
      2: {
        title: '回転体の体積（薄い円盤の積み上げ）',
        eqs: 'V = ∫[a→b] π { f(x) }² dx',
        body: '輪切りの円盤の面積 πr² に、うすい厚み dx をかけて足し上げます。'
      },
      3: {
        title: '確率密度関数と面積＝確率',
        eqs: 'P(a ≦ X ≦ b) = ∫[a→b] f(x) dx\n全体の面積は 1（100%）',
        body: '端の面積を求めれば「上位何%」がすぐに分かります。'
      },
      4: {
        title: '加速度 → 速度 → 位置（2段階の積分）',
        eqs: 'v(t) = v₀ + ∫[0→t] a dτ\nx(t) = x₀ + ∫[0→t] v dτ',
        body: '1回積分すると速度、もう1回で現在地。CGの光も向きごとに足し合わせています。'
      },
      5: {
        title: 'まとめ：積分は「足し上げ」の道具',
        eqs: '∫ f(x) dx ＝ 細かく分けたものを全部足した極限',
        body: '面積・体積・割合・光・位置まで、同じ考え方で求められます。'
      }
    },
    missionGoals: {
      is_slices: {
        goal: 'お題：輪切りを 32 枚以上にして、なめらかな器にしよう',
        clearText: 'クリア！細かく輪切るほど、本物の形に近づく！',
        check: function () { return (S.islN | 0) >= 32; }
      },
      is_cut: {
        goal: 'お題：赤い基準線を「上位10%」付近（およそ73点）へ動かそう',
        clearText: 'クリア！面積の割合で「上位何%」がすぐ読める！',
        check: function () { return Math.abs(S.isCut - 73) <= 2.5; }
      }
    }
  });
}());
