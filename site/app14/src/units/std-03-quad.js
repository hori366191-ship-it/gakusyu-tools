/* ================================================================== */
/* 単元03「二次関数 — 2乗が作る『山と谷のカーブ』を使う道具」（標準版）  */
/*   src/units/std-03-quad.js                                          */
/*   平方完成や y = a(x-p)²+q の式変形は扱わず、                     */
/*   「2乗が作る左右対称のカーブ＝放物線」の1本軸で展開する。           */
/*   build.mjs が template.html の IIFE 内へ結合する独立した断片。      */
/*   外側とは registerExternalUnit だけでつながる。                    */
/* ================================================================== */
(function () {
  'use strict';

  /* 音声の実測長（build 時に自動注入される。空でも dur で進行する） */
  var STD_AUDIO_MS = {
    /*__AUTO_AUDIO_MS__*/
    'qs1-def': 10644,
    'qs1-ex': 15778,
    'qs1-bridge': 11268,
    'qs2-throw': 8292,
    'qs2-brake': 13260,
    'qs2-arch': 13956,
    'qs3-fence': 14424,
    'qs3-tradeoff': 22901,
    'qs3-peak': 18741,
    'qs3-play': 6492,
    'qs4-dish': 13500,
    'qs4-play': 7716,
    'qs4-fit1': 25257,
    'qs4-fit2': 17941,
    'qs5-recap': 11316,
    'qs5-close': 9660,
  };

  /* ------------------------------------------------------------------ */
  /* 各ステップの設計尺                                                  */
  /* ------------------------------------------------------------------ */
  var QS1_DUR = [9500, 9500, 7500];
  var QS2_DUR = [9000, 9500, 8500];
  var QS3_DUR = [9000, 10500, 8500, 6500];
  var QS4_DUR = [9500, 7000, 12000, 11000];
  var QS5_DUR = [9500, 8000];

  /* ------------------------------------------------------------------ */
  /* 小道具                                                              */
  /* ------------------------------------------------------------------ */
  function qsNarrow() { return W < 560; }
  function qsCue(p, a, b) { return clamp((p - a) / ((b - a) || 1), 0, 1); }

  function qsDot(x, y, r, color, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = C.cream;
    ctx.beginPath();
    ctx.arc(x, y, Math.max(4.2, r * 1.7), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, Math.max(2.1, r), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function qsFill(x, y, w, h, color, alpha) {
    if (alpha <= 0.01 || w <= 0 || h <= 0) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
  }

  function qsPanel(x, y, w, h, alpha, highlight) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha * 0.55;
    roundRectPath(x, y, w, h, Math.min(10, h * 0.14));
    ctx.fillStyle = C.paper;
    ctx.fill();
    ctx.globalAlpha = alpha;
    roundRectPath(x, y, w, h, Math.min(10, h * 0.14));
    ctx.strokeStyle = highlight ? 'rgba(217,78,65,.55)' : 'rgba(34,34,34,.16)';
    ctx.lineWidth = highlight ? 1.8 : 1.1;
    ctx.stroke();
    ctx.restore();
  }

  function qsAxisH(x0, x1, y, alpha, seed) {
    inkPts([[x0, y], [x1 - 2, y]],
      { color: C.light, width: 1.2, jitter: 0.2, seed: seed, alpha: alpha * 0.65 });
    lineWithArrow(x1 - 16, y, x1, y, C.light, 1.2, alpha * 0.65);
  }

  function qsAxisV(x, yTop, yBase, alpha, seed) {
    inkPts([[x, yBase], [x, yTop + 2]],
      { color: C.light, width: 1.2, jitter: 0.2, seed: seed, alpha: alpha * 0.65 });
    lineWithArrow(x, yTop + 16, x, yTop, C.light, 1.2, alpha * 0.65);
  }

  function qsCurve(fn, u0, u1, n) {
    var out = [], i, u;
    for (i = 0; i <= n; i++) {
      u = u0 + (u1 - u0) * i / n;
      out.push(fn(u));
    }
    return out;
  }

  /* 状態（S に qs* を足す。resetState / resetStep で漏れなく初期化） */
  function qsResetAll() {
    var i;
    for (i = 1; i <= 5; i++) {
      S['qs' + i + 'Step'] = 0;
      S['qs' + i + 'P'] = 0;
      S['qs' + i + 'A'] = 0;
      S['qs' + i + 'AT'] = 0;
    }
    S.qs1Rev = 0; S.qs1Vtx = 0;
    S.qs2Arc = 0; S.qs2Curve = 0; S.qs2Gap = 0; S.qs2Arch = 0;
    S.qs3Curve = 0; S.qs3Vertex = 0; S.qs3X = 3;
    S.qs4Rays = 0; S.qs4Focus = 0; S.qs4X = 1.6; S.qs4Fit = 0;
    S.qs4Sq = 0; S.qs4Slope = 0.5;
    S.qs5Cards = 0; S.qs5Rev = 0;
  }

  /* シーン別アルファの目標値（該当シーンだけ 1） */
  function qsSetScene(n) {
    S.qs1AT = (n === 1) ? 1 : 0;
    S.qs2AT = (n === 2) ? 1 : 0;
    S.qs3AT = (n === 3) ? 1 : 0;
    S.qs4AT = (n === 4) ? 1 : 0;
    S.qs5AT = (n === 5) ? 1 : 0;
  }

  function qsResetStep(st) {
    qsSetScene(st ? st.scene : 0);
    S.qs1Rev = 0; S.qs1Vtx = 0;
    S.qs2Arc = 0; S.qs2Curve = 0; S.qs2Gap = 0; S.qs2Arch = 0;
    S.qs3Curve = 0; S.qs3Vertex = 0; S.qs3X = 3;
    S.qs4Rays = 0; S.qs4Focus = 0; S.qs4X = 1.6; S.qs4Fit = 0;
    S.qs4Sq = 0; S.qs4Slope = 0.5;
    S.qs5Cards = 0; S.qs5Rev = 0;
  }

  /* ================================================================== */
  /* Scene 1：二次関数ってざっくり何？                                    */
  /* ================================================================== */
  function qs1Enter(step) {
    qsSetScene(1);
    S.qs1Step = step;
    S.qs1P = 0;
    S.qs1Rev = 0;
    S.qs1Vtx = 0;
  }

  function qs1Tick(step, ms) {
    var dur = QS1_DUR[step] || 9000;
    var p = clamp(ms / dur, 0, 1);
    S.qs1Step = step;
    S.qs1P = p;
    if (step === 0) {
      S.qs1Rev = easeOutCubic(qsCue(p, 0.03, 0.58));
      S.qs1Vtx = qsCue(p, 0.54, 0.74);
    } else if (step === 1) {
      S.qs1Rev = easeOutCubic(qsCue(p, 0.02, 0.46));
      S.qs1Vtx = qsCue(p, 0.56, 0.80);
    } else {
      S.qs1Rev = easeOutCubic(qsCue(p, 0.02, 0.42));
      S.qs1Vtx = qsCue(p, 0.34, 0.60);
    }
  }

  function qs1DefDraw(a, p) {
    var narrow = qsNarrow();
    var ts = fsTitle();
    var x0 = W * (narrow ? 0.15 : 0.18);
    var x1 = W * (narrow ? 0.85 : 0.82);
    var yBase = H * (narrow ? 0.80 : 0.78);
    var yTop = H * (narrow ? 0.32 : 0.28);
    var xc = (x0 + x1) / 2;
    var i, u, pts = [];

    pill([narrow ? '二次関数 ＝ 2乗のカーブ' : '二次関数 ＝ 2乗が作る山と谷のカーブ（放物線）'],
      W * 0.5, H * 0.075, {
        size: narrow ? 12 : 14.4, weight: 700, color: C.ink,
        bg: 'rgba(247,244,236,.95)', border: 'rgba(34,34,34,.22)',
        alpha: a, maxW: W * 0.90
      });

    qsAxisH(x0, x1, yBase, a, 1101);
    qsAxisV(xc, yTop, yBase, a, 1102);
    text('x', x1 - W * 0.012, yBase + H * 0.038, {
      size: fsAxis(), weight: 600, color: C.light, alpha: a
    });
    text('y', xc + W * 0.022, yTop + H * 0.012, {
      size: fsAxis(), weight: 600, color: C.light, alpha: a
    });

    for (i = 0; i <= 60; i++) {
      u = -1 + 2 * i / 60;
      pts.push([xc + u * (x1 - x0) * 0.5, yBase - (u * u) * (yBase - yTop)]);
    }
    var vis = partial(pts, S.qs1Rev || 0);
    if (vis.length > 1) {
      inkPts(vis, { color: C.ink, width: Math.max(2, 2.4 * fx()), jitter: 0.25, seed: 1103, alpha: a });
    }

    /* 左右対称の軸（点線） */
    inkPts([[xc, yTop + 4], [xc, yBase - 4]], {
      color: C.indigo, width: 1.1, jitter: 0.15, seed: 1104,
      alpha: a * (S.qs1Vtx || 0) * 0.55, dash: [5, 6]
    });

    if ((S.qs1Vtx || 0) > 0.02) {
      qsDot(xc, yBase, Math.max(2.8, 3.2 * fx()), C.verm, a * S.qs1Vtx);
      pill(['頂点（てっぺん／谷底）は 1つだけ'], xc, yBase + H * 0.075, {
        size: narrow ? 11 : 12.2, weight: 700, color: C.verm, alpha: a * S.qs1Vtx,
        bg: 'rgba(247,244,236,.95)', border: 'rgba(217,78,65,.30)', maxW: W * 0.72
      });
    }

    if ((S.qs1Vtx || 0) > 0.45) {
      pill(['左右対称'], xc - (x1 - x0) * 0.30, yTop + H * 0.10, {
        size: narrow ? 10.5 : 11.5, weight: 700, color: C.indigo, alpha: a * 0.9,
        bg: 'rgba(247,244,236,.94)', border: 'rgba(43,91,132,.26)', maxW: W * 0.30
      });
    }

    text(narrow ? '2乗すると、左右同じ形のカーブになる' : '同じ数を2回かける（2乗）と、左右対称のカーブが生まれる',
      W * 0.5, H * 0.925, {
        size: fsNote(), weight: 600, color: C.ink, alpha: a * 0.9, maxWidth: W * 0.90
      });
  }

  function qs1ExDraw(a, p) {
    var narrow = qsNarrow();
    var wide = !narrow;
    var ts = fsTitle();
    var gx0 = W * 0.10;
    var gx1 = wide ? W * 0.50 : W * 0.90;
    var ground = wide ? H * 0.52 : H * 0.47;
    var top = wide ? H * 0.23 : H * 0.23;
    var t, x, y, pts = [];

    pill(['ボールの弧も、ブレーキ距離も同じカーブ'],
      W * 0.5, H * 0.075, {
        size: narrow ? 12 : 14, weight: 700, color: C.ink,
        bg: 'rgba(247,244,236,.95)', border: 'rgba(34,34,34,.22)',
        alpha: a, maxW: W * 0.90
      });

    /* 地面 */
    inkPts([[gx0 - W * 0.03, ground], [gx1 + W * 0.02, ground]],
      { color: C.light, width: 1.2, jitter: 0.2, seed: 1201, alpha: a * 0.6 });

    /* 放物線の軌道 */
    for (t = 0; t <= 40; t++) {
      var u = t / 40;
      x = lerp(gx0, gx1, u);
      y = ground - (ground - top) * Math.sin(Math.PI * u);
      pts.push([x, y]);
    }
    var vis = partial(pts, easeOutCubic(qsCue(p, 0.02, 0.55)));
    if (vis.length > 1) {
      inkPts(vis, { color: C.ink, width: Math.max(2, 2.4 * fx()), jitter: 0.25, seed: 1202, alpha: a });
    }
    if (vis.length > 2) {
      qsDot(vis[vis.length - 1][0], vis[vis.length - 1][1], Math.max(2.6, 3 * fx()), C.indigo, a);
    }
    qsDot(gx1, ground, Math.max(2.6, 3 * fx()), C.verm, a * qsCue(p, 0.40, 0.60));

    /* 打ち出しの向き */
    lineWithArrow(gx0, ground, gx0 + W * 0.070, ground - H * 0.11, C.verm, Math.max(1.5, 1.7 * fx()), a * 0.9);
    text('速さ・角度', gx0 + W * 0.045, ground - H * 0.145, {
      size: fsAxis(), weight: 700, color: C.verm, alpha: a * 0.9, maxWidth: W * 0.20
    });

    if ((S.qs1Vtx || 0) > 0.2) {
      pill(['頂点'], (gx0 + gx1) / 2, top - H * 0.045, {
        size: 11, weight: 700, color: C.indigo, alpha: a * 0.9,
        bg: 'rgba(247,244,236,.94)', border: 'rgba(43,91,132,.24)', maxW: W * 0.24
      });
    }
    text('落下点', gx1, ground + H * 0.050, {
      size: fsNote(), weight: 700, color: C.verm, alpha: a, maxWidth: W * 0.24
    });

    /* 速度2倍 → 距離4倍 の横棒 */
    var bx0 = wide ? W * 0.56 : W * 0.10;
    var bx1 = wide ? W * 0.94 : W * 0.92;
    var rowTop = wide ? H * 0.64 : H * 0.66;
    var rowH = wide ? H * 0.145 : H * 0.115;
    var labelW = (bx1 - bx0) * 0.30;
    var maxLen = (bx1 - bx0) - labelW - W * 0.06;
    var unit = maxLen / 4;
    var rows = [
      { v: 1, lab: '速さ 1倍', val: '距離 1倍', col: C.indigo, hl: false },
      { v: 4, lab: '速さ 2倍', val: '距離 4倍', col: C.verm, hl: true }
    ];
    for (var r = 0; r < rows.length; r++) {
      var row = rows[r];
      var ry = rowTop + r * rowH;
      var ra = a * qsCue(p, 0.42 + r * 0.12, 0.60 + r * 0.12);
      if (ra <= 0.02) continue;
      var len = unit * row.v;
      text(row.lab, bx0 + labelW * 0.46, ry + rowH * 0.30, {
        size: fsNote(), weight: 700, color: row.col, alpha: ra, maxWidth: labelW * 0.94
      });
      text(row.val, bx0 + labelW * 0.46, ry + rowH * 0.64, {
        size: fsValue(), weight: 700, color: row.col, alpha: ra, maxWidth: labelW * 0.94
      });
      qsFill(bx0 + labelW, ry + rowH * 0.22, len, rowH * 0.36, row.col, ra * 0.20);
      inkPts([
        [bx0 + labelW, ry + rowH * 0.22],
        [bx0 + labelW + len, ry + rowH * 0.22],
        [bx0 + labelW + len, ry + rowH * 0.58],
        [bx0 + labelW, ry + rowH * 0.58],
        [bx0 + labelW, ry + rowH * 0.22]
      ], { color: row.col, width: 1.4, jitter: 0.2, seed: 1210 + r, alpha: ra * 0.8 });
      if (row.hl) {
        text('×4', bx0 + labelW + len - W * 0.012, ry + rowH * 0.10, {
          size: fsValue(), weight: 700, color: C.verm, align: 'right', alpha: ra
        });
      }
    }
  }

  function qs1BridgeDraw(a, p) {
    var narrow = qsNarrow();
    var ts = fsTitle();
    var x0 = W * (narrow ? 0.13 : 0.16);
    var x1 = W * (narrow ? 0.87 : 0.84);
    var yBase = H * (narrow ? 0.74 : 0.72);
    var yTop = H * (narrow ? 0.42 : 0.40);
    var xc = (x0 + x1) / 2;
    var i, u, pts = [];

    pill(['2乗のカーブで、ここだけ覚えておこう'], W * 0.5, H * 0.075, {
      size: narrow ? 12 : 14, weight: 700, color: C.ink,
      bg: 'rgba(247,244,236,.95)', border: 'rgba(34,34,34,.22)',
      alpha: a, maxW: W * 0.90
    });

    qsAxisH(x0, x1, yBase, a, 1301);
    for (i = 0; i <= 56; i++) {
      u = -1 + 2 * i / 56;
      pts.push([xc + u * (x1 - x0) * 0.5, yBase - (u * u) * (yBase - yTop)]);
    }
    var vis = partial(pts, easeOutCubic(S.qs1Rev || 0));
    if (vis.length > 1) {
      inkPts(vis, { color: C.ink, width: Math.max(2, 2.4 * fx()), jitter: 0.25, seed: 1302, alpha: a });
    }
    inkPts([[xc, yTop + 4], [xc, yBase - 4]], {
      color: C.indigo, width: 1.1, jitter: 0.15, seed: 1303,
      alpha: a * 0.45, dash: [5, 6]
    });

    if ((S.qs1Vtx || 0) > 0.02) {
      qsDot(xc, yBase, Math.max(2.8, 3.2 * fx()), C.verm, a * S.qs1Vtx);
      pill(['頂点（てっぺん／谷底）'], xc, yBase - H * 0.085, {
        size: narrow ? 10.5 : 11.8, weight: 700, color: C.verm, alpha: a * S.qs1Vtx,
        bg: 'rgba(247,244,236,.95)', border: 'rgba(217,78,65,.30)', maxW: W * 0.52
      });
    }

    var la = a * qsCue(p, 0.30, 0.50);
    if (la > 0.02) {
      pill(['山にも谷にもなる'], W * (narrow ? 0.26 : 0.25), H * 0.24, {
        size: narrow ? 10.5 : 11.5, weight: 700, color: C.indigo, alpha: la,
        bg: 'rgba(247,244,236,.94)', border: 'rgba(43,91,132,.26)', maxW: W * 0.34
      });
      pill(['左右対称'], W * (narrow ? 0.74 : 0.75), H * 0.24, {
        size: narrow ? 10.5 : 11.5, weight: 700, color: C.indigo, alpha: la,
        bg: 'rgba(247,244,236,.94)', border: 'rgba(43,91,132,.26)', maxW: W * 0.30
      });
    }

    text('上に開けば「谷」、下に開けば「山」。どちらも頂点は1つ',
      W * 0.5, H * 0.905, {
        size: fsNote(), weight: 600, color: C.ink, alpha: a * 0.9, maxWidth: W * 0.90
      });
  }

  function qs1Draw(a) {
    var step = S.qs1Step | 0;
    if (step === 0) qs1DefDraw(a, S.qs1P || 0);
    else if (step === 1) qs1ExDraw(a, S.qs1P || 0);
    else qs1BridgeDraw(a, S.qs1P || 0);
  }

  /* ================================================================== */
  /* Scene 2：ボールの軌道と車のブレーキ距離                              */
  /* ================================================================== */
  function qs2Enter(step) {
    qsSetScene(2);
    S.qs2Step = step;
    S.qs2P = 0;
    S.qs2Arc = 0; S.qs2Curve = 0; S.qs2Gap = 0; S.qs2Arch = 0;
  }

  function qs2Tick(step, ms) {
    var dur = QS2_DUR[step] || 9000;
    var p = clamp(ms / dur, 0, 1);
    S.qs2Step = step;
    S.qs2P = p;
    if (step === 0) {
      S.qs2Arc = easeOutCubic(qsCue(p, 0.02, 0.58));
      S.qs2Curve = 0; S.qs2Gap = qsCue(p, 0.56, 0.78); S.qs2Arch = 0;
    } else if (step === 1) {
      S.qs2Arc = 0; S.qs2Curve = easeOutCubic(qsCue(p, 0.03, 0.58));
      S.qs2Gap = qsCue(p, 0.56, 0.80); S.qs2Arch = 0;
    } else {
      S.qs2Arc = 0; S.qs2Curve = 0; S.qs2Gap = qsCue(p, 0.52, 0.76);
      S.qs2Arch = easeOutCubic(qsCue(p, 0.03, 0.52));
    }
  }

  function qs2ThrowDraw(a, p) {
    var narrow = qsNarrow();
    var ts = fsTitle();
    var ground = H * (narrow ? 0.74 : 0.76);

    pill(['飛ぶ前に、落ちる場所がわかる'], W * 0.5, H * 0.075, {
      size: narrow ? 12 : 14, weight: 700, color: C.ink,
      bg: 'rgba(247,244,236,.95)', border: 'rgba(34,34,34,.22)',
      alpha: a, maxW: W * 0.90
    });

    inkPts([[W * 0.06, ground], [W * 0.94, ground]],
      { color: C.light, width: 1.2, jitter: 0.2, seed: 2101, alpha: a * 0.6 });

    /* 打球の放物線 */
    var a0 = W * 0.10, a1 = W * 0.58, atop = H * (narrow ? 0.30 : 0.26);
    var i, t, x, y, pts = [];
    for (i = 0; i <= 44; i++) {
      t = i / 44;
      x = lerp(a0, a1, t);
      y = ground - (ground - atop) * Math.sin(Math.PI * t);
      pts.push([x, y]);
    }
    var vis = partial(pts, easeOutCubic(S.qs2Arc || 0));
    if (vis.length > 1) {
      inkPts(vis, { color: C.ink, width: Math.max(2, 2.4 * fx()), jitter: 0.25, seed: 2102, alpha: a });
    }
    if (vis.length > 2) {
      qsDot(vis[vis.length - 1][0], vis[vis.length - 1][1], Math.max(2.6, 3 * fx()), C.verm, a);
    }

    /* 花火（同じカーブの別の例） */
    var b0 = W * 0.54, b1 = W * 0.92, btop = H * (narrow ? 0.26 : 0.22);
    var fpts = [];
    for (i = 0; i <= 36; i++) {
      t = i / 36;
      x = lerp(b0, b1, t);
      y = ground - (ground - btop) * Math.sin(Math.PI * t);
      fpts.push([x, y]);
    }
    var fvis = partial(fpts, easeOutCubic(qsCue(p, 0.18, 0.72)));
    if (fvis.length > 1) {
      inkPts(fvis, {
        color: C.verm, width: Math.max(1.5, 1.8 * fx()), jitter: 0.25, seed: 2103,
        alpha: a * 0.9, dash: [6, 5]
      });
    }
    /* 花火の火花 */
    var burstX = (b0 + b1) / 2, burstY = btop;
    var ba = a * qsCue(p, 0.50, 0.74);
    if (ba > 0.02) {
      for (i = 0; i < 8; i++) {
        t = i * Math.PI / 4;
        inkPts([
          [burstX + Math.cos(t) * W * 0.016, burstY + Math.sin(t) * H * 0.028],
          [burstX + Math.cos(t) * W * 0.034, burstY + Math.sin(t) * H * 0.060]
        ], { color: C.verm, width: 1.2, jitter: 0.2, seed: 2120 + i, alpha: ba * 0.9 });
      }
    }

    /* 頂点・落下点 */
    if ((S.qs2Gap || 0) > 0.1) {
      inkPts([[ (a0 + a1) / 2, ground], [(a0 + a1) / 2, atop]], {
        color: C.indigo, width: 1.1, jitter: 0.15, seed: 2104,
        alpha: a * S.qs2Gap * 0.5, dash: [5, 6]
      });
      pill(['頂点'], (a0 + a1) / 2, atop - H * 0.045, {
        size: 11, weight: 700, color: C.indigo, alpha: a * S.qs2Gap,
        bg: 'rgba(247,244,236,.94)', border: 'rgba(43,91,132,.24)', maxW: W * 0.24
      });
      text('落下点', a1, ground + H * 0.052, {
        size: fsNote(), weight: 700, color: C.verm, alpha: a * S.qs2Gap, maxWidth: W * 0.24
      });
    }

    text('打球', a0 + W * 0.02, ground + H * 0.052, {
      size: fsNote(), weight: 700, color: C.ink, alpha: a, maxWidth: W * 0.20
    });
    text('花火', (b0 + b1) / 2, ground + H * 0.052, {
      size: fsNote(), weight: 700, color: C.verm, alpha: a, maxWidth: W * 0.20
    });
    text('速さと角度が決まれば、どこに落ちるか計算できる',
      W * 0.5, H * 0.925, {
        size: fsNote(), weight: 600, color: C.ink, alpha: a * 0.9, maxWidth: W * 0.90
      });
  }

  function qs2BrakeDraw(a, p) {
    var narrow = qsNarrow();
    var x0 = W * (narrow ? 0.17 : 0.16);
    var x1 = W * (narrow ? 0.91 : 0.90);
    var yBase = H * (narrow ? 0.78 : 0.80);
    var yTop = H * (narrow ? 0.34 : 0.32);
    var i, t, dry = [], rain = [];

    pill(['雨の日は、止まる距離がぐんと伸びる'], W * 0.5, H * 0.075, {
      size: narrow ? 12 : 14, weight: 700, color: C.ink,
      bg: 'rgba(247,244,236,.95)', border: 'rgba(34,34,34,.22)',
      alpha: a, maxW: W * 0.90
    });

    qsAxisH(x0, x1, yBase, a, 2201);
    qsAxisV(x0, yTop, yBase, a, 2202);
    text('速さ →', x1, yBase + H * 0.042, {
      size: fsAxis(), weight: 600, color: C.light, alpha: a
    });
    text('止まる距離', x0 + W * 0.075, yTop + H * 0.010, {
      size: fsAxis(), weight: 600, color: C.light, alpha: a, maxWidth: W * 0.30
    });

    for (i = 0; i <= 50; i++) {
      t = i / 50;
      dry.push([lerp(x0, x1, t), yBase - 0.45 * t * t * (yBase - yTop)]);
      rain.push([lerp(x0, x1, t), yBase - 1.00 * t * t * (yBase - yTop)]);
    }
    var rev = easeOutCubic(S.qs2Curve || 0);
    var vd = partial(dry, rev);
    var vr = partial(rain, rev);
    if (vd.length > 1) {
      inkPts(vd, { color: C.indigo, width: Math.max(1.8, 2.1 * fx()), jitter: 0.2, seed: 2203, alpha: a });
    }
    if (vr.length > 1) {
      inkPts(vr, { color: C.verm, width: Math.max(1.8, 2.1 * fx()), jitter: 0.2, seed: 2204, alpha: a });
    }

    var u0 = 0.70;
    var px = lerp(x0, x1, u0);
    var pyD = yBase - 0.45 * u0 * u0 * (yBase - yTop);
    var pyR = yBase - 1.00 * u0 * u0 * (yBase - yTop);
    if ((S.qs2Gap || 0) > 0.03) {
      qsDot(px, pyD, Math.max(2.4, 2.8 * fx()), C.indigo, a * S.qs2Gap);
      qsDot(px, pyR, Math.max(2.4, 2.8 * fx()), C.verm, a * S.qs2Gap);
      inkPts([[px, pyD], [px, pyR]], {
        color: C.ink, width: 1.2, jitter: 0.15, seed: 2205, alpha: a * S.qs2Gap * 0.55, dash: [4, 4]
      });
      lineWithArrow(px, pyD - 3, px, pyR + 3, C.ink, 1.2, a * S.qs2Gap * 0.8);
      pill(['同じ速さで差'], px - W * (narrow ? 0.10 : 0.135), (pyD + pyR) / 2, {
        size: narrow ? 10.5 : 11.5, weight: 700, color: C.ink, alpha: a * S.qs2Gap,
        bg: 'rgba(247,244,236,.95)', border: 'rgba(34,34,34,.20)', maxW: W * 0.32
      });
    }

    /* 凡例（曲線と重ならないようグラフ右上にまとめる） */
    var lx = W * (narrow ? 0.60 : 0.63);
    var ly = yTop + H * 0.035;
    inkPts([[lx, ly], [lx + W * 0.030, ly]], {
      color: C.indigo, width: 2, jitter: 0.1, seed: 2210, alpha: a
    });
    text('晴れ（乾燥）', lx + W * 0.036, ly, {
      size: fsAxis(), weight: 700, color: C.indigo, align: 'left', alpha: a, maxWidth: W * 0.22
    });
    var ly2 = ly + H * 0.050;
    inkPts([[lx, ly2], [lx + W * 0.030, ly2]], {
      color: C.verm, width: 2, jitter: 0.1, seed: 2211, alpha: a
    });
    text('雨（ぬれた路面）', lx + W * 0.036, ly2, {
      size: fsAxis(), weight: 700, color: C.verm, align: 'left', alpha: a, maxWidth: W * 0.28
    });

    text('車間距離も、この2乗のカーブから決まっている',
      W * 0.5, H * 0.925, {
        size: fsNote(), weight: 600, color: C.ink, alpha: a * 0.9, maxWidth: W * 0.90
      });
  }

  function qs2ArchDraw(a, p) {
    var narrow = qsNarrow();
    var x0 = W * (narrow ? 0.14 : 0.16);
    var x1 = W * (narrow ? 0.86 : 0.84);
    var xc = (x0 + x1) / 2;
    var half = (x1 - x0) / 2;
    var deckY = H * (narrow ? 0.58 : 0.56);
    var archTop = H * (narrow ? 0.32 : 0.30);
    var groundY = H * (narrow ? 0.80 : 0.80);
    var i, u, pts = [];

    pill(['橋を放物線のアーチにすると、少ない材料で丈夫になる'],
      W * 0.5, H * 0.075, {
        size: narrow ? 11 : 13.4, weight: 700, color: C.ink,
        bg: 'rgba(247,244,236,.95)', border: 'rgba(34,34,34,.22)',
        alpha: a, maxW: W * 0.90
      });

    /* アーチ（上に開く放物線を上下反転した形） */
    for (i = 0; i <= 56; i++) {
      u = -1 + 2 * i / 56;
      pts.push([xc + u * half, archTop + (deckY - archTop) * u * u]);
    }
    var vis = partial(pts, easeOutCubic(S.qs2Arch || 0));
    if (vis.length > 1) {
      inkPts(vis, { color: C.ink, width: Math.max(2.2, 2.8 * fx()), jitter: 0.22, seed: 2301, alpha: a });
    }

    /* 橋面と支柱 */
    inkPts([[x0 - W * 0.02, deckY], [x1 + W * 0.02, deckY]],
      { color: C.light, width: 1.6, jitter: 0.2, seed: 2302, alpha: a * 0.8 });
    inkPts([[x0, deckY], [x0, groundY], [x1, deckY], [x1, groundY]],
      { color: C.ink, width: Math.max(2, 2.4 * fx()), jitter: 0.2, seed: 2303, alpha: a * 0.85 });
    inkPts([[x0 - W * 0.03, groundY], [x1 + W * 0.03, groundY]],
      { color: C.light, width: 1.2, jitter: 0.2, seed: 2304, alpha: a * 0.6 });

    /* 吊り材 */
    for (i = -2; i <= 2; i++) {
      u = i / 3;
      var hx = xc + u * half;
      var hy = archTop + (deckY - archTop) * u * u;
      inkPts([[hx, hy], [hx, deckY]], {
        color: C.light, width: 1, jitter: 0.15, seed: 2310 + i, alpha: a * 0.55
      });
    }

    /* 重さの流れ（上から両端へ） */
    var fa = a * qsCue(p, 0.24, 0.52);
    if (fa > 0.02) {
      lineWithArrow(xc, archTop - H * 0.105, xc, archTop - H * 0.012, C.verm, Math.max(1.8, 2 * fx()), fa);
      text('重さ', xc, archTop - H * 0.135, {
        size: fsNote(), weight: 700, color: C.verm, alpha: fa, maxWidth: W * 0.20
      });
      for (i = -1; i <= 1; i += 2) {
        var uu = 0.62 * i;
        var ax = xc + uu * half;
        var ay = archTop + (deckY - archTop) * uu * uu;
        var uu2 = uu + 0.20 * i;
        var bx = xc + uu2 * half;
        var by = archTop + (deckY - archTop) * uu2 * uu2;
        lineWithArrow(ax, ay, bx, by, C.indigo, Math.max(1.5, 1.7 * fx()), fa * 0.9);
      }
    }

    text('両端の柱へ', x0 + W * 0.03, deckY + H * 0.085, {
      size: fsNote(), weight: 700, color: C.indigo, alpha: a, maxWidth: W * 0.26
    });
    text('両端の柱へ', x1 - W * 0.03, deckY + H * 0.085, {
      size: fsNote(), weight: 700, color: C.indigo, alpha: a, maxWidth: W * 0.26
    });
    text('重さがカーブに沿って両端へ伝わる', W * 0.5, H * 0.925, {
      size: fsNote(), weight: 600, color: C.ink, alpha: a * 0.9, maxWidth: W * 0.90
    });
  }

  function qs2Draw(a) {
    var step = S.qs2Step | 0;
    if (step === 0) qs2ThrowDraw(a, S.qs2P || 0);
    else if (step === 1) qs2BrakeDraw(a, S.qs2P || 0);
    else qs2ArchDraw(a, S.qs2P || 0);
  }

  /* ================================================================== */
  /* Scene 3：いちばん広い・一番ムダのない形を探す                         */
  /* ================================================================== */
  function qs3Area(x) { return x * (20 - 2 * x); }

  function qs3Enter(step) {
    qsSetScene(3);
    S.qs3Step = step;
    S.qs3P = 0;
    S.qs3Curve = 0;
    S.qs3Vertex = 0;
    if (step === 3) S.qs3X = 3;
  }

  function qs3Tick(step, ms) {
    var dur = QS3_DUR[step] || 8500;
    var p = clamp(ms / dur, 0, 1);
    S.qs3Step = step;
    S.qs3P = p;
    if (step === 0) {
      S.qs3Curve = 0;
      S.qs3Vertex = qsCue(p, 0.10, 0.55);
    } else if (step === 1) {
      /* 縦2m・5m・8m の3つの花壇を順に見せる */
      S.qs3Curve = 0;
      S.qs3Vertex = 0;
    } else if (step === 2) {
      S.qs3Curve = easeOutCubic(qsCue(p, 0.03, 0.60));
      S.qs3Vertex = qsCue(p, 0.56, 0.80);
    } else {
      S.qs3Curve = 1;
      S.qs3Vertex = 1;
    }
  }

  /* 数値ラベル用（5.0 → 5、3.5 → 3.5） */
  function qs3Fmt(v) {
    var r = Math.round(v * 10) / 10;
    return Math.abs(r - Math.round(r)) < 0.05 ? String(Math.round(r)) : r.toFixed(1);
  }

  /* 花壇の平面図。
     上辺は「壁」で、壁そのものがフェンスの代わりになるのでフェンスを積まない。
     フェンス（濃い線＋ブロック）は 左辺・下辺・右辺 の3辺（コの字）だけ描く。
     px,py,pw,ph は寸法ラベル込みの枠。dims=true で「縦 x」「横 20−2x」「縦 x」を書き込む。
     rev は 0〜1 で 壁 → フェンス → 寸法 の順に現れる。 */
  function qs3Plot(x, px, py, pw, ph, alpha, highlight, dims, small, rev) {
    if (alpha <= 0.02) return;
    var rv = rev == null ? 1 : clamp(rev, 0, 1);
    var w = 20 - 2 * x;
    var col = highlight ? C.verm : C.indigo;
    var lfs = small ? Math.max(9.5, 10.2 * fx()) : fsAxis();

    /* 壁・フェンス・寸法のための余白 */
    var padTop = ph * (small ? 0.16 : 0.17);
    var padBot = ph * (dims ? 0.26 : (small ? 0.05 : 0.08));
    var padSide = pw * (dims ? 0.135 : (small ? 0.02 : 0.05));

    var ax = px + padSide;
    var aw = Math.max(20, pw - padSide * 2);
    var ay = py + padTop;
    var ah = Math.max(16, ph - padTop - padBot);
    var sx = aw / 18;
    var sy = ah / 9;
    var rw = Math.max(5, w * sx);
    var rh = Math.max(5, x * sy);
    var rx = ax + (aw - rw) / 2;
    var ry = ay;

    /* --- 壁（上辺のみ）--- */
    var wallA = alpha * easeOutCubic(clamp(rv / 0.24, 0, 1));
    if (wallA > 0.02) {
      var wy = ry - Math.max(1.5, ph * 0.006);
      var hh = Math.max(2.5, ph * 0.030);
      /* 花壇の塗りは壁に接するだけ（上辺にフェンス線は引かない） */
      qsFill(rx, ry, rw, rh, col, wallA * 0.10);
      inkPts([[px + pw * 0.03, wy], [px + pw * 0.97, wy]], {
        color: C.ink, width: Math.max(2, 2.6 * fx()), jitter: 0.16, seed: 3101, alpha: wallA
      });
      /* 壁のハッチング（壁の向こう側） */
      var hn = small ? 6 : 9, hi;
      for (hi = 0; hi < hn; hi++) {
        var hx = lerp(px + pw * 0.05, px + pw * 0.95, hn === 1 ? 0 : hi / (hn - 1));
        inkPts([[hx - hh * 0.8, wy - hh], [hx, wy]], {
          color: C.ink, width: 1, jitter: 0.12, seed: 3110 + hi, alpha: wallA * 0.55
        });
      }
      if (pw >= 120) {
        text('壁', px + pw * 0.045, wy - hh * 2.0, {
          size: lfs, weight: 700, color: C.ink, align: 'left',
          alpha: wallA * 0.85, maxWidth: pw * 0.22
        });
      }
    }

    /* --- フェンス（左・下・右の3辺だけ＝コの字） --- */
    var fenceA = alpha * easeOutCubic(clamp((rv - 0.20) / 0.42, 0, 1));
    if (fenceA > 0.02) {
      var fw = Math.max(1.8, 2.2 * fx());
      inkPts([[rx, ry], [rx, ry + rh], [rx + rw, ry + rh], [rx + rw, ry]], {
        color: col, width: fw * 1.45, jitter: 0.16, seed: 3102, alpha: fenceA
      });
      /* ブロック（杭）表現：左右の辺は横向き、下辺は縦向き */
      var post = clamp(ph * 0.020, 2.2, 7);
      var step = Math.max(9, ph * 0.085);
      var nv = Math.max(2, Math.round(rh / step));
      var nh = Math.max(2, Math.round(rw / step));
      var j;
      /* 上端（壁との取り合い）には杭を描かない＝上辺にフェンスを積まない */
      for (j = 1; j <= nv; j++) {
        var yy = ry + rh * j / nv;
        inkPts([[rx - post, yy], [rx + post, yy]], {
          color: col, width: 1.1, jitter: 0.1, seed: 3130 + j, alpha: fenceA * 0.85
        });
        inkPts([[rx + rw - post, yy], [rx + rw + post, yy]], {
          color: col, width: 1.1, jitter: 0.1, seed: 3160 + j, alpha: fenceA * 0.85
        });
      }
      for (j = 1; j < nh; j++) {
        var xx = rx + rw * j / nh;
        inkPts([[xx, ry + rh - post], [xx, ry + rh + post]], {
          color: col, width: 1.1, jitter: 0.1, seed: 3190 + j, alpha: fenceA * 0.85
        });
      }
    }

    /* --- 寸法（縦 x ／ 横 20−2x ／ 縦 x）--- */
    var dimA = alpha * easeOutCubic(clamp((rv - 0.55) / 0.42, 0, 1));
    if (dims && dimA > 0.02) {
      var vtxt = '縦 ' + qs3Fmt(x) + 'm';
      var wtxt = '横 ' + qs3Fmt(w) + 'm';
      text(vtxt, rx - padSide * 0.52, ry + rh / 2, {
        size: lfs, weight: 700, color: col, alpha: dimA,
        maxWidth: Math.max(18, padSide * 0.96)
      });
      text(vtxt, rx + rw + padSide * 0.52, ry + rh / 2, {
        size: lfs, weight: 700, color: col, alpha: dimA,
        maxWidth: Math.max(18, padSide * 0.96)
      });
      /* 下辺の寸法線 */
      var my = ry + rh + padBot * 0.18;
      var tick = Math.max(2.5, padBot * 0.11);
      inkPts([[rx, my], [rx + rw, my]], {
        color: col, width: 1.2, jitter: 0.12, seed: 3210, alpha: dimA * 0.85
      });
      inkPts([[rx, my - tick], [rx, my + tick]], {
        color: col, width: 1.2, jitter: 0.12, seed: 3211, alpha: dimA * 0.85
      });
      inkPts([[rx + rw, my - tick], [rx + rw, my + tick]], {
        color: col, width: 1.2, jitter: 0.12, seed: 3212, alpha: dimA * 0.85
      });
      text(wtxt, rx + rw / 2, ry + rh + padBot * 0.64, {
        size: lfs, weight: 700, color: col, alpha: dimA,
        maxWidth: Math.max(pw * 0.80, 30)
      });
    }
  }

  /* 前提：壁ぎわの花壇は「縦＋横＋縦＝20m」 */
  function qs3FenceDraw(a, p) {
    var narrow = qsNarrow();
    var x = 5;
    var w = 20 - 2 * x;
    var px = W * (narrow ? 0.12 : 0.26);
    var pw = W * (narrow ? 0.76 : 0.48);
    var py = H * (narrow ? 0.155 : 0.160);
    var ph = H * (narrow ? 0.34 : 0.40);
    var eqY = H * (narrow ? 0.485 : 0.545);
    var barY = H * (narrow ? 0.575 : 0.645);
    var noteY = H * (narrow ? 0.680 : 0.755);

    pill(['20mのフェンスで、壁ぎわに長方形の花壇をつくる'], W * 0.5, H * 0.075, {
      size: narrow ? 11.2 : 13.4, weight: 700, color: C.ink,
      bg: 'rgba(247,244,236,.95)', border: 'rgba(34,34,34,.22)',
      alpha: a, maxW: W * 0.90
    });

    qsPanel(px - W * 0.02, H * 0.115, pw + W * 0.04, H * (narrow ? 0.30 : 0.345), a, true);
    qs3Plot(x, px, py, pw, ph, a, true, true, false, easeOutCubic(qsCue(p, 0.05, 0.85)));

    /* 3辺の合計が20m であることを文字でも示す */
    var sa = a * qsCue(p, 0.55, 0.78);
    if (sa > 0.02) {
      text('縦 ' + qs3Fmt(x) + 'm ＋ 横 ' + qs3Fmt(w) + 'm ＋ 縦 ' + qs3Fmt(x) + 'm ＝ 20m',
        W * 0.5, eqY, {
          size: fsValue(), weight: 700, color: C.verm, alpha: sa, maxWidth: W * 0.92
        });
    }

    /* 3辺の長さを割合で並べた帯（縦5m・横10m・縦5m で合計20m） */
    var barA = a * qsCue(p, 0.62, 0.86);
    if (barA > 0.02) {
      var bx0 = W * (narrow ? 0.06 : 0.18);
      var bw = W * (narrow ? 0.64 : 0.60);
      var bh = H * (narrow ? 0.030 : 0.038);
      var segs = [
        { v: x, lab: '縦 ' + qs3Fmt(x) + 'm', col: C.verm },
        { v: w, lab: '横 ' + qs3Fmt(w) + 'm', col: C.indigo },
        { v: x, lab: '縦 ' + qs3Fmt(x) + 'm', col: C.verm }
      ];
      var sx0 = bx0, k, sg, sw;
      for (k = 0; k < segs.length; k++) {
        sg = segs[k];
        sw = bw * sg.v / 20;
        qsFill(sx0, barY - bh / 2, sw, bh, sg.col, barA * 0.22);
        inkPts([[sx0, barY - bh / 2], [sx0 + sw, barY - bh / 2],
          [sx0 + sw, barY + bh / 2], [sx0, barY + bh / 2], [sx0, barY - bh / 2]], {
            color: sg.col, width: 1.4, jitter: 0.14, seed: 3300 + k, alpha: barA * 0.9
          });
        text(sg.lab, sx0 + sw / 2, barY, {
          size: fsNote(), weight: 700, color: sg.col, alpha: barA, maxWidth: sw * 0.92
        });
        sx0 += sw;
      }
      text('＝ 20m', bx0 + bw + W * (narrow ? 0.095 : 0.070), barY, {
        size: fsValue(), weight: 700, color: C.ink, alpha: barA, maxWidth: W * 0.18
      });
    }

    text('壁側はフェンスがいらないので、コの字の3辺だけ', W * 0.5, noteY, {
      size: fsNote(), weight: 600, color: C.ink, alpha: a * qsCue(p, 0.66, 0.88), maxWidth: W * 0.92
    });

    text('縦と横のかね合いで、面積は大きくも小さくもなる', W * 0.5, H * 0.925, {
      size: fsNote(), weight: 600, color: C.ink, alpha: a * qsCue(p, 0.72, 0.92), maxWidth: W * 0.92
    });
  }

  /* 縦を2m・5m・8m と変えたときの面積の移り変わり（32 → 50 → 32） */
  function qs3TradeoffDraw(a, p) {
    var narrow = qsNarrow();
    var gap = W * (narrow ? 0.022 : 0.03);
    var margin = W * (narrow ? 0.04 : 0.05);
    var pw = (W * (narrow ? 0.92 : 0.90) - gap * 2) / 3;
    var top = H * (narrow ? 0.175 : 0.19);
    var ph = H * (narrow ? 0.29 : 0.33);
    var xs = [2, 5, 8];
    var i, x, area, hl, ca, px;

    pill(['縦をのばすと、横はどんどん短くなる'], W * 0.5, H * 0.075, {
      size: narrow ? 11.2 : 13.4, weight: 700, color: C.ink,
      bg: 'rgba(247,244,236,.95)', border: 'rgba(34,34,34,.22)',
      alpha: a, maxW: W * 0.90
    });

    for (i = 0; i < 3; i++) {
      x = xs[i];
      area = qs3Area(x);
      hl = (x === 5);
      ca = a * qsCue(p, 0.06 + i * 0.14, 0.24 + i * 0.14);
      if (ca <= 0.02) continue;
      px = margin + i * (pw + gap);
      qsPanel(px, top, pw, ph + H * (narrow ? 0.17 : 0.15), ca, hl);
      qs3Plot(x, px + pw * 0.06, top + H * 0.045, pw * 0.88, ph, ca, hl, false, true, 1);
      text('縦' + qs3Fmt(x) + 'm ／ 横' + qs3Fmt(20 - 2 * x) + 'm',
        px + pw / 2, top + ph + H * 0.085, {
          size: fsNote(), weight: 700, color: hl ? C.verm : C.ink, alpha: ca, maxWidth: pw * 0.96
        });
      text('面積 ' + area + 'm²', px + pw / 2, top + ph + H * 0.135, {
        size: fsValue(), weight: 700, color: hl ? C.verm : C.ink, alpha: ca, maxWidth: pw * 0.94
      });
    }

    var ga = a * qsCue(p, 0.60, 0.80);
    if (ga > 0.02) {
      text('面積 32 → 50 → 32', W * 0.5, H * (narrow ? 0.745 : 0.725), {
        size: fsValue(), weight: 700, color: C.ink, alpha: ga, maxWidth: W * 0.80
      });
    }
    text('途中でふくらんで、また縮む', W * 0.5, H * 0.905, {
      size: fsNote(), weight: 600, color: C.ink, alpha: a * qsCue(p, 0.66, 0.86), maxWidth: W * 0.90
    });
  }

  function qs3GraphBox(narrow) {
    return {
      x0: W * (narrow ? 0.20 : 0.16),
      x1: W * (narrow ? 0.92 : 0.92),
      yBase: H * (narrow ? 0.80 : 0.82),
      yTop: H * (narrow ? 0.36 : 0.34)
    };
  }

  function qs3Graph(a, box, xDomain0, xDomain1, curveA, vertexA, pointX, showPoint, narrow) {
    var i, t, pts = [];
    var vMax = 55;
    function X(v) { return box.x0 + (v - xDomain0) / (xDomain1 - xDomain0) * (box.x1 - box.x0); }
    function Y(v) { return box.yBase - clamp(v / vMax, 0, 1) * (box.yBase - box.yTop); }

    qsAxisH(box.x0, box.x1, box.yBase, a, 3201);
    qsAxisV(box.x0, box.yTop, box.yBase, a, 3202);
    for (i = 0; i <= 4; i++) {
      var gx = lerp(box.x0, box.x1, i / 4);
      inkPts([[gx, box.yBase - 3], [gx, box.yBase + 3]], {
        color: C.light, width: 1, jitter: 0.1, seed: 3210 + i, alpha: a * 0.45
      });
    }
    text('縦 x（m）', (box.x0 + box.x1) / 2, box.yBase + H * 0.082, {
      size: fsAxis(), weight: 600, color: C.light, alpha: a, maxWidth: W * 0.40
    });
    text('面積', box.x0 - W * 0.012, box.yTop + H * 0.012, {
      size: fsAxis(), weight: 600, color: C.light, alpha: a, maxWidth: W * 0.20
    });

    for (i = 0; i <= 60; i++) {
      t = xDomain0 + (xDomain1 - xDomain0) * i / 60;
      pts.push([X(t), Y(qs3Area(t))]);
    }
    var vis = partial(pts, curveA);
    if (vis.length > 1) {
      inkPts(vis, { color: C.indigo, width: Math.max(1.9, 2.2 * fx()), jitter: 0.2, seed: 3203, alpha: a });
    }

    /* 頂点（x=5, 50m²） */
    if (vertexA > 0.02) {
      var vx = X(5), vy = Y(50);
      inkPts([[vx, box.yBase], [vx, vy]], {
        color: C.verm, width: 1.1, jitter: 0.15, seed: 3204, alpha: a * vertexA * 0.55, dash: [4, 4]
      });
      inkPts([[box.x0, vy], [vx, vy]], {
        color: C.verm, width: 1.1, jitter: 0.15, seed: 3205, alpha: a * vertexA * 0.55, dash: [4, 4]
      });
      qsDot(vx, vy, Math.max(2.6, 3 * fx()), C.verm, a * vertexA);
      text('50m²', vx - W * 0.055, vy - H * 0.018, {
        size: fsAxis(), weight: 700, color: C.verm, alpha: a * vertexA, maxWidth: W * 0.16
      });
      text('x = 5m', vx + W * 0.035, box.yBase + H * 0.050, {
        size: fsAxis(), weight: 700, color: C.verm, alpha: a * vertexA, maxWidth: W * 0.16
      });
    }

    /* 体験中の現在値 */
    if (showPoint) {
      var cx = X(pointX), cy = Y(qs3Area(pointX));
      var best = Math.abs(pointX - 5) <= 0.25;
      inkPts([[cx, box.yBase], [cx, cy]], {
        color: best ? C.verm : C.ink, width: 1, jitter: 0.15, seed: 3206, alpha: a * 0.5, dash: [4, 4]
      });
      qsDot(cx, cy, Math.max(2.8, 3.2 * fx()), best ? C.verm : C.ink, a);
      pill([best ? '最大！' : '面積 ' + qs3Area(pointX).toFixed(1) + 'm²'],
        cx, cy - H * 0.070, {
          size: narrow ? 10.5 : 11.5, weight: 700,
          color: best ? C.verm : C.ink, alpha: a,
          bg: 'rgba(247,244,236,.95)', border: best ? 'rgba(217,78,65,.30)' : 'rgba(34,34,34,.18)',
          maxW: W * 0.32
        });
    }
  }

  function qs3PeakDraw(a, p) {
    var narrow = qsNarrow();
    var box = qs3GraphBox(narrow);

    pill(['縦の長さと面積のグラフは、上にふくらむ山'],
      W * 0.5, H * 0.075, {
        size: narrow ? 11.5 : 13.6, weight: 700, color: C.ink,
        bg: 'rgba(247,244,236,.95)', border: 'rgba(34,34,34,.22)',
        alpha: a, maxW: W * 0.90
      });

    qs3Graph(a, box, 0, 10, S.qs3Curve || 0, S.qs3Vertex || 0, 5, false, narrow);

    if ((S.qs3Vertex || 0) > 0.35) {
      pill(['頂点＝いちばん広い'], W * 0.5, H * 0.215, {
        size: narrow ? 11 : 12.2, weight: 700, color: C.verm,
        alpha: a * S.qs3Vertex,
        bg: 'rgba(247,244,236,.95)', border: 'rgba(217,78,65,.30)', maxW: W * 0.56
      });
    }
    text('x = 5m のとき、面積は最大の 50m²', W * 0.5, H * 0.925, {
      size: fsNote(), weight: 600, color: C.ink, alpha: a * 0.9, maxWidth: W * 0.90
    });
  }

  function qs3PlayDraw(a, p) {
    var narrow = qsNarrow();
    var x = clamp(S.qs3X == null ? 3 : S.qs3X, 1, 9);
    var area = qs3Area(x);
    var best = Math.abs(x - 5) <= 0.25;

    pill(['縦の長さを動かして、山のてっぺんを探そう'], W * 0.5, H * 0.075, {
      size: narrow ? 11.5 : 13.6, weight: 700, color: C.ink,
      bg: 'rgba(247,244,236,.95)', border: 'rgba(34,34,34,.22)',
      alpha: a, maxW: W * 0.90
    });

    if (narrow) {
      /* 上：平面図、下：グラフ */
      var pxx = W * 0.16, pyy = H * 0.185, pww = W * 0.68, phh = H * 0.20;
      qsPanel(W * 0.08, H * 0.165, W * 0.84, H * 0.245, a, false);
      qs3Plot(x, pxx, pyy, pww, phh, a, best, false, true, 1);
      text('縦 ' + x.toFixed(1) + 'm ／ 横 ' + (20 - 2 * x).toFixed(1) + 'm ／ 面積 ' + area.toFixed(1) + 'm²',
        W * 0.5, H * 0.445, {
          size: fsNote(), weight: 700, color: best ? C.verm : C.ink, alpha: a, maxWidth: W * 0.88
        });
      var boxN = { x0: W * 0.19, x1: W * 0.93, yBase: H * 0.83, yTop: H * 0.55 };
      qs3Graph(a, boxN, 1, 9, 1, 1, x, true, true);
    } else {
      /* 左：平面図、右：グラフ */
      qsPanel(W * 0.04, H * 0.20, W * 0.42, H * 0.56, a, false);
      qs3Plot(x, W * 0.10, H * 0.26, W * 0.30, H * 0.36, a, best, false, false, 1);
      text('縦 ' + x.toFixed(1) + 'm ／ 横 ' + (20 - 2 * x).toFixed(1) + 'm',
        W * 0.25, H * 0.665, {
          size: fsValue(), weight: 700, color: best ? C.verm : C.ink, alpha: a, maxWidth: W * 0.38
        });
      text('面積 ' + area.toFixed(1) + 'm²' + (best ? '（最大！）' : ''),
        W * 0.25, H * 0.715, {
          size: fsValue(), weight: 700, color: best ? C.verm : C.ink, alpha: a, maxWidth: W * 0.38
        });
      var boxW = { x0: W * 0.58, x1: W * 0.94, yBase: H * 0.82, yTop: H * 0.30 };
      qs3Graph(a, boxW, 1, 9, 1, 1, x, true, false);
    }
  }

  function qs3Draw(a) {
    var step = S.qs3Step | 0;
    if (step === 0) qs3FenceDraw(a, S.qs3P || 0);
    else if (step === 1) qs3TradeoffDraw(a, S.qs3P || 0);
    else if (step === 2) qs3PeakDraw(a, S.qs3P || 0);
    else qs3PlayDraw(a, S.qs3P || 0);
  }

  /* ================================================================== */
  /* Scene 4：電波を1点に集め、データに合う線を決める                      */
  /* ================================================================== */
  function qs4Enter(step) {
    qsSetScene(4);
    S.qs4Step = step;
    S.qs4P = 0;
    S.qs4Rays = 0;
    S.qs4Focus = 0;
    S.qs4Fit = 0;
    S.qs4Sq = 0;
    S.qs4Slope = 0.5;
    if (step === 1) S.qs4X = 1.6;
  }

  function qs4Tick(step, ms) {
    var dur = QS4_DUR[step] || 9500;
    var p = clamp(ms / dur, 0, 1);
    S.qs4Step = step;
    S.qs4P = p;
    if (step === 0) {
      S.qs4Rays = easeOutCubic(qsCue(p, 0.05, 0.70));
      S.qs4Focus = qsCue(p, 0.58, 0.82);
      S.qs4Fit = 0;
      S.qs4Sq = 0;
    } else if (step === 1) {
      S.qs4Rays = 1;
      S.qs4Focus = 1;
      S.qs4Fit = 0;
      S.qs4Sq = 0;
    } else if (step === 2) {
      /* 散布図 → 予測線 → ズレの矢印 → 2乗して合計 */
      S.qs4Rays = 0;
      S.qs4Focus = 0;
      S.qs4Fit = easeOutCubic(qsCue(p, 0.20, 0.44));
      S.qs4Sq = qsCue(p, 0.44, 0.74);
      S.qs4Slope = 0.5;
    } else {
      /* 傾きを揺らして谷をたどり、最後は谷底（ベストな線）に収束 */
      S.qs4Rays = 0;
      S.qs4Focus = 0;
      S.qs4Fit = easeOutCubic(qsCue(p, 0.03, 0.60));
      S.qs4Sq = 1;
      S.qs4Slope = clamp(0.5 + 0.36 * Math.cos(p * Math.PI * 3.1) * (1 - p), 0.05, 0.95);
    }
  }

  /* 放物線ミラー（y = x²/4、焦点 (0, 1)）の座標系 */
  function qs4Geom() {
    var x0 = W * (qsNarrow() ? 0.13 : 0.15);
    var x1 = W * (qsNarrow() ? 0.87 : 0.85);
    var xc = (x0 + x1) / 2;
    var yBase = H * (qsNarrow() ? 0.80 : 0.80);
    var yTop = H * (qsNarrow() ? 0.34 : 0.34);
    var xwMax = 2.4;
    var ywMax = xwMax * xwMax / 4;
    var sx = (x1 - x0) / (2 * xwMax);
    var sy = (yBase - yTop) / ywMax;
    return {
      x0: x0, x1: x1, xc: xc, yBase: yBase, yTop: yTop,
      sx: sx, sy: sy,
      X: function (xw) { return xc + xw * sx; },
      Y: function (yw) { return yBase - yw * sy; }
    };
  }

  function qs4DishDraw(a, p, interactive) {
    var narrow = qsNarrow();
    var g = qs4Geom();
    var i, xw, pts = [];
    var rayTop = 1.72;

    pill(['放物線は、電波や光を1点に集める'], W * 0.5, H * 0.075, {
      size: narrow ? 12 : 14, weight: 700, color: C.ink,
      bg: 'rgba(247,244,236,.95)', border: 'rgba(34,34,34,.22)',
      alpha: a, maxW: W * 0.90
    });

    /* ミラー曲面 */
    for (i = 0; i <= 64; i++) {
      xw = -2.4 + 4.8 * i / 64;
      pts.push([g.X(xw), g.Y(xw * xw / 4)]);
    }
    inkPts(pts, {
      color: C.ink, width: Math.max(2.2, 2.7 * fx()),
      jitter: 0.2, seed: 4101, alpha: a
    });

    /* 焦点 */
    var fx0 = g.X(0), fy0 = g.Y(1);
    qsDot(fx0, fy0, Math.max(2.8, 3.2 * fx()), C.verm, a * (interactive ? 1 : (S.qs4Focus || 0)));
    pill(['焦点'], fx0, fy0 + H * 0.060, {
      size: narrow ? 10.5 : 11.5, weight: 700, color: C.verm,
      alpha: a * (interactive ? 1 : (S.qs4Focus || 0)),
      bg: 'rgba(247,244,236,.95)', border: 'rgba(217,78,65,.30)', maxW: W * 0.20
    });

    var rayAlpha = interactive ? 1 : (S.qs4Rays || 0);
    if (interactive) {
      /* 動かせる1本の光だけを強調 */
      var xUse = clamp(S.qs4X == null ? 1.6 : S.qs4X, -2, 2);
      var hx = g.X(xUse), hy = g.Y(xUse * xUse / 4);
      var topY = g.Y(rayTop);
      inkPts([[hx, topY], [hx, hy]], {
        color: C.verm, width: Math.max(1.8, 2 * fx()), jitter: 0.2, seed: 4102, alpha: a
      });
      inkPts([[hx, hy], [fx0, fy0]], {
        color: C.verm, width: Math.max(1.8, 2 * fx()), jitter: 0.2, seed: 4103, alpha: a
      });
      qsDot(hx, hy, Math.max(2.4, 2.8 * fx()), C.verm, a);
      text('入射位置', hx, topY - H * 0.035, {
        size: fsNote(), weight: 700, color: C.verm, alpha: a, maxWidth: W * 0.24
      });
      text('x₀ = ' + xUse.toFixed(2), hx, topY - H * 0.075, {
        size: fsAxis(), weight: 600, color: C.verm, alpha: a, maxWidth: W * 0.20
      });
      /* 他の位置の薄いガイド */
      var ghost = [-1.8, -0.9, 0.9, 1.8];
      for (i = 0; i < ghost.length; i++) {
        var xx = ghost[i];
        var ggx = g.X(xx), ggy = g.Y(xx * xx / 4);
        inkPts([[ggx, g.Y(rayTop)], [ggx, ggy], [fx0, fy0]], {
          color: C.light, width: 1, jitter: 0.15, seed: 4110 + i, alpha: a * 0.35
        });
      }
    } else if (rayAlpha > 0.02) {
      var xs = [-2.0, -1.0, 0, 1.0, 2.0];
      for (i = 0; i < xs.length; i++) {
        xw = xs[i];
        var rx = g.X(xw), ry = g.Y(xw * xw / 4);
        var ra = a * rayAlpha * (i === 2 ? 1 : 0.85);
        inkPts([[rx, g.Y(rayTop)], [rx, ry]], {
          color: C.light, width: 1.1, jitter: 0.2, seed: 4120 + i, alpha: ra
        });
        inkPts([[rx, ry], [fx0, fy0]], {
          color: C.indigo, width: Math.max(1.3, 1.5 * fx()), jitter: 0.2, seed: 4130 + i, alpha: ra
        });
        qsDot(rx, ry, Math.max(2, 2.4 * fx()), C.indigo, ra);
      }
    }

    /* 受け皿のイメージ（焦点のまわりの小物） */
    ctx.save();
    ctx.globalAlpha = a * 0.7;
    roundRectPath(fx0 - W * 0.010, fy0 - H * 0.010, W * 0.020, H * 0.020, 4);
    ctx.strokeStyle = C.verm;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();

    text(interactive ? 'どこへ動かしても、跳ね返った光は同じ焦点へ' : 'まっすぐ届いた光も、カーブで跳ね返ると必ず1点に集まる',
      W * 0.5, H * 0.925, {
        size: fsNote(), weight: 600, color: C.ink, alpha: a * 0.9, maxWidth: W * 0.92
      });
  }

  /* 散布図の点（正規化座標）と、予測線・ズレ・2乗の合計 */
  var QS4_PTS = [
    [0.12, 0.276], [0.28, 0.182], [0.46, 0.491], [0.64, 0.471], [0.82, 0.750]
  ];
  var QS4_RES = [3, -4, 2, -3, 2];            /* 点が線より上なら＋（2乗すると 9/16/4/9/4） */
  function qs4LineY(x) { return 0.10 + 0.717 * x; }
  /* 傾きの目盛り s（0〜1）→ 予測線の傾き */
  function qs4SlopeK(s) { return 0.40 + 0.634 * s; }
  function qs4Err(k) {
    var sum = 0, j, d;
    for (j = 0; j < QS4_PTS.length; j++) {
      d = QS4_PTS[j][1] - (0.10 + k * QS4_PTS[j][0]);
      sum += d * d;
    }
    return sum;
  }

  /* 予測線のズレは「上＝＋・下＝−」で打ち消し合う → 2乗して合計する */
  function qs4Fit1Draw(a, p) {
    var narrow = qsNarrow();
    var sb = narrow
      ? { x0: W * 0.16, x1: W * 0.92, y0: H * 0.185, y1: H * 0.445 }
      : { x0: W * 0.10, x1: W * 0.50, y0: H * 0.235, y1: H * 0.720 };
    var i, t, pts = [], nx, ny, dy;

    function SX(v) { return sb.x0 + v * (sb.x1 - sb.x0); }
    function SY(v) { return sb.y1 - v * (sb.y1 - sb.y0); }

    pill(['ばらついた点に、1本の予測線を引きたい'], W * 0.5, H * 0.075, {
      size: narrow ? 11.2 : 13.4, weight: 700, color: C.ink,
      bg: 'rgba(247,244,236,.95)', border: 'rgba(34,34,34,.22)',
      alpha: a, maxW: W * 0.92
    });

    qsAxisH(sb.x0, sb.x1, sb.y1, a, 4401);
    qsAxisV(sb.x0, sb.y0, sb.y1, a, 4402);
    text('気温', (sb.x0 + sb.x1) / 2, sb.y1 + H * 0.045, {
      size: fsAxis(), weight: 600, color: C.light, alpha: a, maxWidth: W * 0.30
    });
    text('アイスの売上', sb.x0 + W * 0.004, sb.y0 - H * 0.038, {
      size: fsAxis(), weight: 600, color: C.light, align: 'left', alpha: a,
      maxWidth: narrow ? W * 0.50 : W * 0.34
    });

    /* 点 */
    for (i = 0; i < QS4_PTS.length; i++) {
      var pa = a * qsCue(p, 0.05 + i * 0.04, 0.16 + i * 0.04);
      if (pa <= 0.02) continue;
      qsDot(SX(QS4_PTS[i][0]), SY(QS4_PTS[i][1]), Math.max(2.4, 2.8 * fx()), C.indigo, pa);
    }

    /* 予測線 */
    var lineA = a * (S.qs4Fit || 0);
    if (lineA > 0.02) {
      for (i = 0; i <= 30; i++) {
        t = 0.03 + 0.94 * i / 30;
        pts.push([SX(t), SY(qs4LineY(t))]);
      }
      inkPts(pts, {
        color: C.ink, width: Math.max(1.9, 2.2 * fx()), jitter: 0.18, seed: 4410, alpha: lineA
      });
      text('予測線', SX(0.88), SY(qs4LineY(0.88)) + H * 0.045, {
        size: fsNote(), weight: 700, color: C.ink, alpha: lineA, maxWidth: W * 0.20
      });
    }

    /* ズレの矢印（上＝＋／下＝−） */
    var resA = a * (S.qs4Sq || 0);
    if (resA > 0.02) {
      for (i = 0; i < QS4_PTS.length; i++) {
        var rr = qsCue(S.qs4Sq || 0, i * 0.11, 0.28 + i * 0.11);
        if (rr <= 0.02) continue;
        var vx = SX(QS4_PTS[i][0]);
        var yl = SY(qs4LineY(QS4_PTS[i][0]));
        var yp = SY(QS4_PTS[i][1]);
        var up = QS4_PTS[i][1] > qs4LineY(QS4_PTS[i][0]);
        var col = up ? C.verm : C.indigo;
        lineWithArrow(vx, yl, vx, up ? yp + 2 : yp - 2, col, 1.3, a * rr * 0.9);
        text((up ? '＋' : '−') + Math.abs(QS4_RES[i]),
          vx + W * 0.026, (yl + yp) / 2, {
            size: fsAxis(), weight: 700, color: col, align: 'left',
            alpha: a * rr, maxWidth: W * 0.12
          });
      }
    }

    /* 説明（広い画面は右、狭い画面は下） */
    if (narrow) {
      nx = W * 0.5; ny = H * 0.520; dy = H * 0.055;
    } else {
      nx = W * 0.72; ny = H * 0.290; dy = H * 0.075;
    }
    var nA = a * qsCue(S.qs4Sq || 0, 0.55, 0.78);
    var qA = a * qsCue(S.qs4Sq || 0, 0.78, 0.96);
    if (nA > 0.02) {
      text('ズレをそのまま足すと', nx, ny, {
        size: fsNote(), weight: 600, color: C.ink, alpha: nA, maxWidth: W * 0.42
      });
      text('＋3 −4 ＋2 −3 ＋2 ＝ 0', nx, ny + dy, {
        size: fsValue(), weight: 700, color: C.ink, alpha: nA, maxWidth: W * 0.42
      });
      inkPts([[nx - W * 0.13, ny + dy], [nx + W * 0.13, ny + dy]], {
        color: C.verm, width: 1.6, jitter: 0.1, seed: 4420, alpha: nA * 0.9
      });
      text('＋と−で打ち消し合う', nx, ny + dy * 1.85, {
        size: fsNote(), weight: 700, color: C.verm, alpha: nA, maxWidth: W * 0.42
      });
    }
    if (qA > 0.02) {
      text('そこで、ズレを2乗して全部＋に', nx, ny + dy * 3.0, {
        size: fsNote(), weight: 600, color: C.ink, alpha: qA, maxWidth: W * 0.44
      });
      text('9＋16＋4＋9＋4 ＝ 42', nx, ny + dy * 3.9, {
        size: fsValue(), weight: 700, color: C.indigo, alpha: qA, maxWidth: W * 0.42
      });
      text('これが「間違いの大きさ」', nx, ny + dy * 4.7, {
        size: fsNote(), weight: 600, color: C.indigo, alpha: qA, maxWidth: W * 0.42
      });
    }
  }

  /* 傾きを変えると「ズレの2乗の合計」は下にへこんだ谷になる */
  function qs4Fit2Draw(a, p) {
    var narrow = qsNarrow();
    var s = clamp(S.qs4Slope == null ? 0.5 : S.qs4Slope, 0.02, 0.98);
    var k = qs4SlopeK(s);
    var sb, vb, i, t;

    if (narrow) {
      sb = { x0: W * 0.16, x1: W * 0.90, y0: H * 0.170, y1: H * 0.410 };
      vb = { x0: W * 0.16, x1: W * 0.90, y0: H * 0.545, y1: H * 0.820 };
    } else {
      sb = { x0: W * 0.08, x1: W * 0.42, y0: H * 0.235, y1: H * 0.700 };
      vb = { x0: W * 0.56, x1: W * 0.94, y0: H * 0.285, y1: H * 0.700 };
    }
    function SX(v) { return sb.x0 + v * (sb.x1 - sb.x0); }
    function SY(v) { return sb.y1 - v * (sb.y1 - sb.y0); }

    var curveA = S.qs4Fit || 0;
    var eMin = qs4Err(0.717);
    var eMax = Math.max(qs4Err(qs4SlopeK(0)), qs4Err(qs4SlopeK(1)), eMin + 0.001);
    function VX(v) { return vb.x0 + v * (vb.x1 - vb.x0); }
    function VY(v) {
      var u = clamp((v - eMin) / (eMax - eMin), 0, 1);
      return vb.y1 - (0.08 + 0.88 * u) * (vb.y1 - vb.y0);
    }

    pill(['傾きを変えると、ズレの2乗の合計は谷になる'], W * 0.5, H * 0.075, {
      size: narrow ? 11.2 : 13.4, weight: 700, color: C.ink,
      bg: 'rgba(247,244,236,.95)', border: 'rgba(34,34,34,.22)',
      alpha: a, maxW: W * 0.92
    });

    /* 左：いまの傾きの予測線とズレ */
    qsAxisH(sb.x0, sb.x1, sb.y1, a, 4501);
    qsAxisV(sb.x0, sb.y0, sb.y1, a, 4502);
    text('気温', (sb.x0 + sb.x1) / 2, sb.y1 + H * 0.045, {
      size: fsAxis(), weight: 600, color: C.light, alpha: a, maxWidth: W * 0.30
    });
    text('売上', sb.x0 + W * 0.004, sb.y0 - H * 0.038, {
      size: fsAxis(), weight: 600, color: C.light, align: 'left', alpha: a, maxWidth: W * 0.24
    });

    var xEnd = Math.min(0.97, (1.0 - 0.10) / k);
    var lpts = [];
    lpts.push([SX(0.03), SY(0.10 + k * 0.03)]);
    lpts.push([SX(xEnd), SY(0.10 + k * xEnd)]);
    inkPts(lpts, {
      color: C.ink, width: Math.max(1.9, 2.2 * fx()), jitter: 0.18, seed: 4510,
      alpha: a * (0.28 + 0.72 * curveA)
    });

    for (i = 0; i < QS4_PTS.length; i++) {
      var px2 = SX(QS4_PTS[i][0]);
      var yl2 = SY(0.10 + k * QS4_PTS[i][0]);
      var yp2 = SY(QS4_PTS[i][1]);
      inkPts([[px2, yl2], [px2, yp2]], {
        color: C.verm, width: 1.2, jitter: 0.12, seed: 4520 + i, alpha: a * 0.6, dash: [4, 4]
      });
      qsDot(px2, yp2, Math.max(2.2, 2.6 * fx()), C.indigo, a);
    }
    text('ズレが伸び縮みする', sb.x0 + (sb.x1 - sb.x0) * 0.5, sb.y0 - H * 0.038, {
      size: fsAxis(), weight: 600, color: C.verm, alpha: a * 0.85, maxWidth: W * 0.36
    });

    /* 右：傾きとズレの2乗の合計（下にへこんだ谷） */
    qsAxisH(vb.x0, vb.x1, vb.y1, a, 4531);
    qsAxisV(vb.x0, vb.y0, vb.y1, a, 4532);
    text('傾き', (vb.x0 + vb.x1) / 2, vb.y1 + H * 0.045, {
      size: fsAxis(), weight: 600, color: C.light, alpha: a, maxWidth: W * 0.30
    });
    text('ズレの2乗の合計', vb.x0 + W * 0.004, vb.y0 - H * 0.038, {
      size: fsAxis(), weight: 600, color: C.light, align: 'left', alpha: a,
      maxWidth: W * 0.50
    });

    var vpts = [];
    for (i = 0; i <= 40; i++) {
      t = i / 40;
      vpts.push([VX(t), VY(qs4Err(qs4SlopeK(t)))]);
    }
    var vvis = partial(vpts, curveA);
    if (vvis.length > 1) {
      inkPts(vvis, {
        color: C.indigo, width: Math.max(1.9, 2.2 * fx()), jitter: 0.2, seed: 4540, alpha: a
      });
    }

    /* いまの傾きの位置 */
    var cx2 = VX(s), cy2 = VY(qs4Err(qs4SlopeK(s)));
    inkPts([[cx2, vb.y1], [cx2, cy2]], {
      color: C.ink, width: 1, jitter: 0.12, seed: 4550, alpha: a * 0.45, dash: [4, 4]
    });
    qsDot(cx2, cy2, Math.max(2.8, 3.2 * fx()), C.verm, a);

    var nearA = a * clamp(1 - Math.abs(s - 0.5) / 0.10, 0, 1);
    if (nearA > 0.02) {
      pill(['谷底＝ベストな予測線'], cx2, cy2 - H * 0.080, {
        size: narrow ? 10.5 : 11.5, weight: 700, color: C.verm, alpha: nearA,
        bg: 'rgba(247,244,236,.95)', border: 'rgba(217,78,65,.30)', maxW: W * 0.42
      });
    }

    text('一番低い谷底の傾きが、データに最も合う線', W * 0.5, H * 0.925, {
      size: fsNote(), weight: 600, color: C.ink, alpha: a * qsCue(p, 0.30, 0.60), maxWidth: W * 0.92
    });
  }

  function qs4Draw(a) {
    var step = S.qs4Step | 0;
    if (step === 0) qs4DishDraw(a, S.qs4P || 0, false);
    else if (step === 1) qs4DishDraw(a, S.qs4P || 0, true);
    else if (step === 2) qs4Fit1Draw(a, S.qs4P || 0);
    else qs4Fit2Draw(a, S.qs4P || 0);
  }

  /* ================================================================== */
  /* Scene 5：まとめ                                                      */
  /* ================================================================== */
  function qs5Enter(step) {
    qsSetScene(5);
    S.qs5Step = step;
    S.qs5P = 0;
    S.qs5Cards = 0;
    S.qs5Rev = 0;
  }

  function qs5Tick(step, ms) {
    var dur = QS5_DUR[step] || 9000;
    var p = clamp(ms / dur, 0, 1);
    S.qs5Step = step;
    S.qs5P = p;
    if (step === 0) {
      S.qs5Cards = qsCue(p, 0.06, 0.62);
      S.qs5Rev = 0;
    } else {
      S.qs5Cards = 0;
      S.qs5Rev = easeOutCubic(qsCue(p, 0.05, 0.52));
    }
  }

  function qs5Glyph(k, cx, cy, s, color, alpha) {
    if (alpha <= 0.01) return;
    var w = Math.max(1.3, s * 0.085);
    var i, u, pts;
    if (k === 0) {
      /* 予測：地面から放物線を描き、落下点に× */
      inkPts([[cx - s * 0.55, cy + s * 0.30], [cx + s * 0.55, cy + s * 0.30]],
        { color: color, width: Math.max(1, w * 0.65), jitter: 0.1, seed: 5101, alpha: alpha * 0.4 });
      pts = [];
      for (i = 0; i <= 18; i++) {
        u = i / 18;
        pts.push([cx - s * 0.45 + u * s * 0.90, cy + s * 0.28 - Math.sin(u * Math.PI) * s * 0.56]);
      }
      inkPts(pts, { color: color, width: w, jitter: 0.15, seed: 5102, alpha: alpha });
      inkPts([[cx + s * 0.40, cy + s * 0.18], [cx + s * 0.52, cy + s * 0.34]],
        { color: C.verm, width: w, jitter: 0.1, seed: 5103, alpha: alpha });
      inkPts([[cx + s * 0.52, cy + s * 0.18], [cx + s * 0.40, cy + s * 0.34]],
        { color: C.verm, width: w, jitter: 0.1, seed: 5104, alpha: alpha });
    } else if (k === 1) {
      /* 一番広い形：山の頂点と水平の接線 */
      pts = [[cx - s * 0.52, cy + s * 0.30], [cx, cy - s * 0.26], [cx + s * 0.52, cy + s * 0.30]];
      inkPts(pts, { color: color, width: w, jitter: 0.15, seed: 5105, alpha: alpha });
      inkPts([[cx - s * 0.26, cy - s * 0.26], [cx + s * 0.26, cy - s * 0.26]],
        { color: C.verm, width: w, jitter: 0.1, seed: 5106, alpha: alpha });
      qsDot(cx, cy - s * 0.26, Math.max(1.8, s * 0.075), C.verm, alpha);
    } else {
      /* 集める：放物線と焦点へ向かう光 */
      pts = [];
      for (i = 0; i <= 16; i++) {
        u = -1 + 2 * i / 16;
        pts.push([cx + u * s * 0.52, cy + s * 0.30 - (u * u) * s * 0.44]);
      }
      inkPts(pts, { color: color, width: w, jitter: 0.15, seed: 5107, alpha: alpha });
      for (i = -1; i <= 1; i++) {
        var rx = cx + i * s * 0.34;
        var ry = cy + s * 0.30 - (i * 0.34) * (i * 0.34) / (0.52 * 0.52) * s * 0.44;
        inkPts([[rx, cy - s * 0.30], [rx, ry], [cx, cy + s * 0.30 - s * 0.44]], {
          color: i === 0 ? C.verm : C.indigo, width: Math.max(1, w * 0.75),
          jitter: 0.1, seed: 5110 + i, alpha: alpha * 0.8
        });
      }
      qsDot(cx, cy + s * 0.30 - s * 0.44, Math.max(1.8, s * 0.075), C.verm, alpha);
    }
  }

  function qs5RecapDraw(a, p) {
    var narrow = qsNarrow();
    var labels = ['ボール・ブレーキの予測', '一番広い形を探す', '電波・データを集める'];
    var i;
    var gap = W * 0.02;
    var xa = W * 0.04, xb = W * 0.96;
    var cw = (xb - xa - 2 * gap) / 3;
    var yTop = H * (narrow ? 0.28 : 0.26);
    var chh = H * (narrow ? 0.40 : 0.44);

    text('ぜんぶ、2乗が作るカーブの力', W * 0.5, H * 0.095, {
      size: fsTitle(), weight: 700, color: C.ink, alpha: a, maxWidth: W * 0.90
    });

    for (i = 0; i < 3; i++) {
      var ca = a * qsCue(S.qs5Cards || 0, 0.10 + i * 0.16, 0.28 + i * 0.16);
      if (ca <= 0.02) continue;
      var cx = xa + i * (cw + gap);
      qsPanel(cx, yTop, cw, chh, ca, false);
      var midX = cx + cw / 2;
      var gs = Math.min(cw * 0.32, chh * 0.34);
      qs5Glyph(i, midX, yTop + chh * 0.34, gs, C.ink, ca);
      text(labels[i], midX, yTop + chh * 0.72, {
        size: narrow ? 10.5 : fsValue(), weight: 700,
        color: i === 2 ? C.indigo : C.ink, alpha: ca, maxWidth: cw - 6
      });
    }

    text('予測・最適・集約。ちがう場面なのに、出てくるカーブは同じ',
      W * 0.5, H * 0.875, {
        size: fsNote(), weight: 600, color: C.ink, alpha: a * 0.9, maxWidth: W * 0.92
      });
  }

  function qs5CloseDraw(a, p) {
    var narrow = qsNarrow();
    var x0 = W * (narrow ? 0.14 : 0.16);
    var x1 = W * (narrow ? 0.86 : 0.84);
    var yBase = H * (narrow ? 0.86 : 0.84);
    var yTop = H * (narrow ? 0.64 : 0.60);
    var xc = (x0 + x1) / 2;
    var i, u, pts = [];

    var hA = easeOutCubic(qsCue(p, 0.08, 0.34));
    if (narrow) {
      text('二次関数 ＝', W * 0.5, H * 0.245, {
        size: Math.max(16, 17 * fx()), weight: 700, color: C.ink,
        alpha: a * hA, maxWidth: W * 0.90
      });
      text('2乗が作る山と谷のカーブ', W * 0.5, H * 0.315, {
        size: Math.max(16, 17 * fx()), weight: 700, color: C.ink,
        alpha: a * hA, maxWidth: W * 0.90
      });
    } else {
      text('二次関数 ＝ 2乗が作る山と谷のカーブ', W * 0.5, H * 0.265, {
        size: Math.max(16, 17 * fx()), weight: 700, color: C.ink,
        alpha: a * hA, maxWidth: W * 0.92
      });
    }
    text('自然のカーブと、いちばん良い答えを見つける道具',
      W * 0.5, narrow ? H * 0.385 : H * 0.365, {
        size: fsValue(), weight: 600, color: C.indigo,
        alpha: a * easeOutCubic(qsCue(p, 0.18, 0.44)), maxWidth: W * 0.90
      });

    var sA = easeOutCubic(qsCue(p, 0.30, 0.54));
    if (sA > 0.02) {
      pill(['むずかしい式変形は、あとからで大丈夫'], W * 0.5, H * 0.475, {
        size: narrow ? 11 : 12.2, weight: 700, color: C.verm,
        alpha: a * sA,
        bg: 'rgba(247,244,236,.95)', border: 'rgba(217,78,65,.24)', maxW: W * 0.82
      });
    }

    qsAxisH(x0, x1, yBase, a, 5201);
    for (i = 0; i <= 56; i++) {
      u = -1 + 2 * i / 56;
      pts.push([xc + u * (x1 - x0) * 0.5, yBase - (u * u) * (yBase - yTop)]);
    }
    var vis = partial(pts, S.qs5Rev || 0);
    if (vis.length > 1) {
      inkPts(vis, { color: C.ink, width: Math.max(2, 2.4 * fx()), jitter: 0.25, seed: 5202, alpha: a });
    }
    if ((S.qs5Rev || 0) > 0.6) {
      qsDot(xc, yBase, Math.max(2.8, 3.2 * fx()), C.verm, a);
    }
  }

  function qs5Draw(a) {
    var step = S.qs5Step | 0;
    if (step === 0) qs5RecapDraw(a, S.qs5P || 0);
    else qs5CloseDraw(a, S.qs5P || 0);
  }

  /* ================================================================== */
  /* 本描画（単元キー quad_std のフレーム）                                */
  /* ================================================================== */
  function qsDrawFrame() {
    var st = STEPS[idx];
    var sc = st ? st.scene : 0;
    if (sc === 1) {
      if (S.qs1A > 0.01) qs1Draw(S.qs1A);
    } else if (sc === 2) {
      if (S.qs2A > 0.01) qs2Draw(S.qs2A);
    } else if (sc === 3) {
      if (S.qs3A > 0.01) qs3Draw(S.qs3A);
    } else if (sc === 4) {
      if (S.qs4A > 0.01) qs4Draw(S.qs4A);
    } else if (sc === 5) {
      if (S.qs5A > 0.01) qs5Draw(S.qs5A);
    }
  }

  /* ================================================================== */
  /* 体験（スライダー）                                                   */
  /* ================================================================== */
  function qsSyncFence() {
    var x = clamp(S.qs3X == null ? 3 : S.qs3X, 1, 9);
    var s = qs3Area(x);
    var best = Math.abs(x - 5) <= 0.25;
    var txt = '縦 x = ' + x.toFixed(1) + 'm ／ 面積 ' + s.toFixed(1) + 'm² ／ ' +
      (best ? '最大！' : 'あと ' + (50 - s).toFixed(1) + 'm²');
    if (readoutEl && readoutEl.textContent !== txt) readoutEl.textContent = txt;
    if (readoutEl && readoutEl.style) readoutEl.style.color = best ? C.verm : '';
    if (nValue) {
      var shown = x.toFixed(1);
      if (nValue.textContent !== shown) nValue.textContent = shown;
    }
  }

  function qsSyncRay() {
    var x = clamp(S.qs4X == null ? 1.6 : S.qs4X, -2, 2);
    var txt = '入射位置 x₀ = ' + x.toFixed(2) + ' ／ 反射後は焦点 (0,1) を通る';
    if (readoutEl && readoutEl.textContent !== txt) readoutEl.textContent = txt;
    if (readoutEl && readoutEl.style) readoutEl.style.color = '';
    if (nValue) {
      var shown = x.toFixed(2);
      if (nValue.textContent !== shown) nValue.textContent = shown;
    }
  }

  var QS_PROMPTS = {
    qs_fence: {
      title: '縦の長さを動かしてみよう',
      hint: 'スライダー（または ← → キー）で花壇の縦の長さ x を動かすと、形と面積が変わります。面積がいちばん大きくなる場所を探してみましょう。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: '花壇の縦の長さ x（m）',
        min: 1, max: 9, step: 0.5,
        get: function () { return S.qs3X; },
        set: function (v) { S.qs3X = clamp(Math.round(v * 10) / 10, 1, 9); },
        format: function (v) { return Number(v).toFixed(1); },
        valueText: function () {
          return '縦 ' + S.qs3X.toFixed(1) + 'm、面積 ' + qs3Area(S.qs3X).toFixed(1) + 'm²';
        }
      },
      onShow: function () {
        if (nValue) nValue.textContent = S.qs3X.toFixed(1);
      },
      readout: function () { qsSyncFence(); }
    },
    qs_ray: {
      title: '光の当たる位置を動かしてみよう',
      hint: 'スライダー（または ← → キー）で入射光の位置を左右に動かしても、反射した光はいつも同じ焦点へ集まります。端の方でも確かめてみましょう。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: '入射光の位置 x₀',
        min: -2, max: 2, step: 0.05,
        get: function () { return S.qs4X; },
        set: function (v) { S.qs4X = clamp(Math.round(v * 20) / 20, -2, 2); },
        format: function (v) { return Number(v).toFixed(2); },
        valueText: function () {
          return '入射位置 ' + S.qs4X.toFixed(2) + '、反射後は焦点 (0,1)';
        }
      },
      onShow: function () {
        if (nValue) nValue.textContent = S.qs4X.toFixed(2);
      },
      readout: function () { qsSyncRay(); }
    }
  };

  /* ================================================================== */
  /* ステップ（5シーン）                                                  */
  /* ================================================================== */
  var STEPS_QUAD_STD = [
    /* ---- Scene 1：二次関数ってざっくり何？ ---- */
    {
      id: 'qs1-def', unit: 'quad_std', scene: 1, dur: 9500, voiceAt: 0.25,
      speech: '二次関数は、ざっくり言うと「同じ数を二回かける、二乗」が作り出す、山や谷のような左右対称のカーブを使うための道具です。',
      enter: function () { qs1Enter(0); },
      tick: function (p, ms) { qs1Tick(0, ms); }
    },
    {
      id: 'qs1-ex', unit: 'quad_std', scene: 1, dur: 9500, voiceAt: 0.25,
      speech: 'ボールを投げたときの弧も、車のブレーキ距離もこのカーブです。スピードが二倍になると、止まるまでの時間も二倍になり、その間に進む勢いも二倍なので、止まる距離は二かける二の四倍にも伸びてしまうんです。',
      enter: function () { qs1Enter(1); },
      tick: function (p, ms) { qs1Tick(1, ms); }
    },
    {
      id: 'qs1-bridge', unit: 'quad_std', scene: 1, dur: 7500, voiceAt: 0.25,
      speech: '難しい式の書き換えは知らなくて大丈夫。「二乗が生む左右対称のカーブには、てっぺんや谷底が一つだけある」と知っていれば、世の中の使い道が見えてきます。',
      enter: function () { qs1Enter(2); },
      tick: function (p, ms) { qs1Tick(2, ms); }
    },
    /* ---- Scene 2：ボールの軌道と車のブレーキ距離 ---- */
    {
      id: 'qs2-throw', unit: 'quad_std', scene: 2, dur: 9000, voiceAt: 0.25,
      speech: '野球の打球や打ち上げ花火では、飛び出す速さと角度からこの放物線を計算して、どこに落ちるかを予測しています。',
      enter: function () { qs2Enter(0); },
      tick: function (p, ms) { qs2Tick(0, ms); }
    },
    {
      id: 'qs2-brake', unit: 'quad_std', scene: 2, dur: 9500, voiceAt: 0.25,
      speech: '雨の日はタイヤが滑りやすくなるため、カーブの伸び方がさらに急になり、同じスピードでも止まる距離がぐんと伸びます。安全運転の車間距離も二乗のカーブから決まっています。',
      enter: function () { qs2Enter(1); },
      tick: function (p, ms) { qs2Tick(1, ms); }
    },
    {
      id: 'qs2-arch', unit: 'quad_std', scene: 2, dur: 8500, voiceAt: 0.25,
      speech: '平らな橋は真ん中が重みで折れやすいですが、橋を放物線のアーチにすると、重さがカーブに沿って両端の柱へ素直に伝わり、少ない材料で丈夫な橋になるんです。',
      enter: function () { qs2Enter(2); },
      tick: function (p, ms) { qs2Tick(2, ms); }
    },
    /* ---- Scene 3：いちばん広い・一番ムダのない形を探す ---- */
    {
      id: 'qs3-fence', unit: 'quad_std', scene: 3, dur: 9000, voiceAt: 0.25,
      speech: '長さ二十メートルのフェンスを使って、家の壁ぎわに長方形の花壇を作ります。壁側はフェンスがいらないので、残りの三つの辺、つまり縦が二本と横が一本で合計二十メートルになります。',
      enter: function () { qs3Enter(0); },
      tick: function (p, ms) { qs3Tick(0, ms); }
    },
    {
      id: 'qs3-tradeoff', unit: 'quad_std', scene: 3, dur: 10500, voiceAt: 0.25,
      speech: '縦を長くすると、フェンスの残りが減るぶん横はどんどん短くなります。たとえば縦二メートルなら横十六メートルで面積三十二、縦五メートルなら横十メートルで面積五十、縦八メートルなら横四メートルで面積三十二と、途中でふくらんでまた縮むんです。',
      enter: function () { qs3Enter(1); },
      tick: function (p, ms) { qs3Tick(1, ms); }
    },
    {
      id: 'qs3-peak', unit: 'quad_std', scene: 3, dur: 8500, voiceAt: 0.25,
      speech: 'このように、増える縦と減る横を掛け合わせるから、縦の長さと面積の関係をグラフにすると、上にふくらんだ山のような放物線になります。だから山のてっぺん、縦五メートルのときが一番広いベストな答えだと一発で分かるんです。',
      enter: function () { qs3Enter(2); },
      tick: function (p, ms) { qs3Tick(2, ms); }
    },
    {
      id: 'qs3-play', unit: 'quad_std', scene: 3, dur: 6500, voiceAt: 0.25,
      interactive: true, interactiveKind: 'qs_fence',
      speech: '縦の長さを動かして、花壇の面積が一番大きくなる山のてっぺんを探してみましょう。',
      enter: function () { qs3Enter(3); },
      tick: function (p, ms) { qs3Tick(3, ms); }
    },
    /* ---- Scene 4：電波を1点に集め、データに合う線を決める ---- */
    {
      id: 'qs4-dish', unit: 'quad_std', scene: 4, dur: 9500, voiceAt: 0.25,
      speech: '屋根の上にあるパラボラアンテナや車のライトの鏡も放物線です。まっすぐ届いた電波や光は、放物線のカーブで跳ね返ると、どこに当たっても必ずたった一点に集まります。',
      enter: function () { qs4Enter(0); },
      tick: function (p, ms) { qs4Tick(0, ms); }
    },
    {
      id: 'qs4-play', unit: 'quad_std', scene: 4, dur: 7000, voiceAt: 0.25,
      interactive: true, interactiveKind: 'qs_ray',
      speech: '光の当たる位置を左右に動かして、跳ね返った先がいつも同じ一点に集まるか確かめてみましょう。',
      enter: function () { qs4Enter(1); },
      tick: function (p, ms) { qs4Tick(1, ms); }
    },
    {
      id: 'qs4-fit1', unit: 'quad_std', scene: 4, dur: 12000, voiceAt: 0.25,
      speech: '次はデータ分析の場面です。たとえば気温とアイスの売上のようにバラついた点から、全体の傾向を表す一本の予測線を引きたいとします。このとき点と線のズレをそのまま足すと、上へのプラスと下へのマイナスで打ち消し合ってしまいます。そこでズレを二乗して全部プラスにし、合計を「間違いの大きさ」にするんです。',
      enter: function () { qs4Enter(2); },
      tick: function (p, ms) { qs4Tick(2, ms); }
    },
    {
      id: 'qs4-fit2', unit: 'quad_std', scene: 4, dur: 11000, voiceAt: 0.25,
      speech: '予測線の傾きを少しずつ変えながら、この「ズレの二乗の合計」を右のグラフに並べていくと、下にへこんだ谷の放物線になります。一番低い谷底の傾きを選べば、データに最もぴったり合う予測線が決まるんです。',
      enter: function () { qs4Enter(3); },
      tick: function (p, ms) { qs4Tick(3, ms); }
    },
    /* ---- Scene 5：まとめ ---- */
    {
      id: 'qs5-recap', unit: 'quad_std', scene: 5, dur: 9500, voiceAt: 0.25,
      speech: 'ボールやブレーキの予測も、一番広い形探しも、電波を集めるアンテナも、データの予測線も。すべて二乗が作る放物線の力でした。',
      enter: function () { qs5Enter(0); },
      tick: function (p, ms) { qs5Tick(0, ms); }
    },
    {
      id: 'qs5-close', unit: 'quad_std', scene: 5, dur: 8000, voiceAt: 0.25,
      speech: '詳しい計算の仕方はこれから学べば大丈夫。二次関数は、自然のカーブと一番良い答えを見つけるための道具です。',
      enter: function () { qs5Enter(1); },
      tick: function (p, ms) { qs5Tick(1, ms); }
    }
  ];

  /* ================================================================== */
  /* 高校数学メモ（平易なひとこと）                                       */
  /* ================================================================== */
  var QS_MATH_NOTES = {
    1: {
      title: '2乗と放物線の形',
      eqs: 'y = a x²（a ≠ 0）\n頂点は原点 (0, 0)、軸は y 軸（左右対称）\na > 0 で下に凸（谷）、a < 0 で上に凸（山）',
      body: '2乗すると、プラスとマイナスが同じ値になるので、グラフは必ず左右対称になります。'
    },
    2: {
      title: '放物運動とブレーキ距離',
      eqs: '投げた物体の高さ：y = v₀ t − (1/2) g t²\nブレーキ距離：d = k v²（v は速さ、k は路面の状態で決まる）',
      body: '速さが2倍になると、止まるまでの距離は 2² = 4倍。雨の日は k が大きくなります。'
    },
    3: {
      title: '面積が最大になる場所',
      eqs: '横 = 20 − 2x、面積 S = x(20 − 2x)\nS = −2x² + 20x = −2(x − 5)² + 50\nx = 5m のとき最大 50m²',
      body: '式を平方完成すると、山の頂点が (5, 50) だと分かります。'
    },
    4: {
      title: '放物線の焦点と最小二乗法',
      eqs: '放物線 y = x² / (4p) の焦点は (0, p)\n平行光は放物線で反射して、すべて焦点を通る\n誤差の合計：E = Σ (yᵢ − (axᵢ + b))²',
      body: 'ズレを2乗して足すと谷の形になり、一番低い谷底がデータに最も合う予測線になります。'
    },
    5: {
      title: '二次関数のまとめ',
      eqs: 'y = a(x − p)² + q\n頂点 (p, q)、軸 x = p\na > 0：最小値 q ／ a < 0：最大値 q',
      body: '式の形が変わっても、「2乗のカーブの頂点を読む」という見方は同じです。'
    }
  };

  /* ================================================================== */
  /* ミッション（体験のお題）                                             */
  /* ================================================================== */
  var QS_MISSION_GOALS = {
    qs_fence: {
      goal: 'お題：縦の長さ x を動かして、面積が最大（50m²）になる場所を探そう',
      clearText: 'クリア！x = 5m のとき面積 50m² で最大！',
      check: function (v) { return Math.abs(v - 5) <= 0.25; }
    },
    qs_ray: {
      goal: 'お題：光を端の方（|x₀| ≧ 1.5）へ動かしても、焦点に集まるか確かめよう',
      clearText: 'クリア！端でも必ず焦点 (0, 1) に集まる！',
      check: function (v) { return Math.abs(v) >= 1.5; }
    }
  };

  /* ================================================================== */
  /* 登録                                                                */
  /* ================================================================== */
  registerExternalUnit({
    key: 'quad_std',
    order: 3,
    hiddenCard: true,
    title: '二次関数 — 2乗が作る「山と谷のカーブ」を使う道具',
    short: '二次関数',
    sub: '— 山と谷のカーブで一番良い場所を知る',
    total: 5,
    sceneTitles: {
      1: '二次関数ってざっくり何？',
      2: 'ボールの軌道と車のブレーキ距離',
      3: 'いちばん広い・一番ムダのない形を探す',
      4: '電波を1点に集め、データに合う線を決める',
      5: 'まとめ：山と谷のカーブが世界を支える'
    },
    endTitle: '2乗が作るカーブで、一番良い場所が見つかる',
    endText: 'ボールやブレーキの予測も、一番広い形探しも、電波を集めるアンテナも、データの予測線も。すべて2乗が作る放物線の力でした。',
    canvasLabel: '紙に描いた手描き風のアニメーション。左右対称の放物線と頂点、ボールの軌道と速度2倍で距離4倍の比較、晴れと雨のブレーキ距離カーブ、アーチ橋の力の流れ、壁ぎわの花壇と3つの面積くらべ・山の頂点、パラボラアンテナの反射、散布図のズレと誤差の谷、まとめの3枚のカードを5つのシーンで表示します。',
    exGlyph: q6ExGlyph,
    steps: STEPS_QUAD_STD,
    audioMs: STD_AUDIO_MS,
    prompts: QS_PROMPTS,
    mathNotes: QS_MATH_NOTES,
    missionGoals: QS_MISSION_GOALS,
    draw: function () { qsDrawFrame(); },
    resetState: function () { qsResetAll(); },
    resetStep: function (st) { qsResetStep(st); },
    alphas: [
      ['qs1A', 'qs1AT'], ['qs2A', 'qs2AT'], ['qs3A', 'qs3AT'],
      ['qs4A', 'qs4AT'], ['qs5A', 'qs5AT']
    ]
  });
}());
