/* ================================================================== */
/* 単元16（標準版）「行列 — 何万もの計算を「表1つ」で一斉に動かす道具」 */
/*   src/units/std-17-matnet.js                                        */
/*   厳密版 matnet.js とは完全に分離したキー・状態・プロンプトを使う。    */
/*   （key: matnet_std / S.mns* / ステップID mns1-* / プロンプト         */
/*     mns_tr・mns_pr / アルファ S.mns1A〜S.mns5A）                      */
/*   build.mjs が template.html の IIFE 内（registerExternalUnit の位置） */
/*   へ結合する独立した断片。外側とは registerExternalUnit だけでつながる。 */
/* ================================================================== */
(function () {
  'use strict';

  var MNS_DEG = Math.PI / 180;
  var MNS_TAU = Math.PI * 2;

  /* ------------------------------------------------------------------ */
  /* 音声の実測長（build 時に自動で埋まる。空なら dur だけで進行する）     */
  /* ------------------------------------------------------------------ */
  var STD_AUDIO_MS = {
    /*__AUTO_AUDIO_MS__*/
    'mns1-def': 11359,
    'mns1-why': 10816,
    'mns1-bridge': 11288,
    'mns2-3d': 13937,
    'mns2-play': 9439,
    'mns2-comp': 11323,
    'mns3-net': 18736,
    'mns3-pr': 14440,
    'mns3-play': 6853,
    'mns4-ai': 16578,
    'mns4-learn': 15315,
    'mns4-gpu': 15203,
    'mns5-recap': 14039,
    'mns5-close': 8916,
  };

  /* 各ステップの設計尺（tick の進み具合を ms から決める） */
  var T1_DUR = [9500, 9000, 7500];
  var T2_DUR = [10000, 8000, 9000];
  var T3_DUR = [11500, 10000, 8000];
  var T4_DUR = [10000, 9500, 9500];
  var T5_DUR = [9000, 7500];

  /* ------------------------------------------------------------------ */
  /* 小道具（1280 で 軸11px・数値14px・見出し16px を下限に）              */
  /* ------------------------------------------------------------------ */
  function mnsAxis() { return fsAxis(); }
  function mnsNote() { return fsNote(); }
  function mnsVal() { return fsValue(); }
  function mnsTitle() { return fsTitle(); }
  function mnsLW() { return Math.max(1.3, 1.45 * fx()); }
  function mnsCue(p, a, b) { return clamp((p - a) / ((b - a) || 1), 0, 1); }
  function mnsRight() { return W - (W < 620 ? 54 : 58); }
  function mnsF1(v) { return (Math.round(v * 10) / 10).toFixed(1); }
  function mnsF2(v) { return (Math.round(v * 100) / 100).toFixed(2); }
  function mnsPct(v) { return Math.round(v * 100) + '%'; }
  function mnsDot(x, y, r, color, a) {
    if (a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, Math.max(1.2, r), 0, MNS_TAU);
    ctx.fill();
    ctx.restore();
  }

  /* 見出し（狭幅では「＝」の位置か中央で2行に分ける） */
  function mnsHead(txt, alpha, yTop) {
    var str = String(txt);
    var s = mnsTitle();
    var y = yTop == null ? H * 0.055 : yTop;
    if (alpha <= 0.01) return y;
    var lines = [str], i;
    if (W < 620 && str.length > 15) {
      var ix = str.indexOf('＝');
      if (ix > 0 && ix < str.length - 1) {
        lines = [str.slice(0, ix + 1), str.slice(ix + 1).replace(/^\s+/, '')];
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
  function mnsTop(lines, alpha, yTop) {
    if (alpha <= 0.01) return;
    var y = yTop == null ? H * 0.075 : yTop;
    for (var i = 0; i < lines.length; i++) {
      var str = String(lines[i]);
      var s = (i === 0 && str.length <= 34) ? mnsVal() : mnsNote();
      text(str, W / 2, y, {
        size: s, weight: i === 0 ? 700 : 600, alpha: alpha,
        color: i === 0 ? C.ink : C.light, maxWidth: W * 0.94
      });
      y += s * 1.6;
    }
  }

  /* 下部キャプション */
  function mnsCaption(lines, alpha, color) {
    if (alpha <= 0.01) return;
    var s = mnsNote();
    var y = H * 0.93 - (lines.length - 1) * s * 1.45;
    for (var i = 0; i < lines.length; i++) {
      text(lines[i], W / 2, y + i * s * 1.45, {
        size: s, alpha: alpha, color: color || C.ink, maxWidth: W * 0.94
      });
    }
  }

  /* 行列のカッコと数値（vals は文字列の2次元配列） */
  function mnsMatrix(cx, cy, vals, alpha, opt) {
    opt = opt || {};
    if (alpha <= 0.01) return 0;
    var rows = vals.length, cols = vals[0].length;
    var fsz = opt.size || Math.max(12, Math.min(20, W * 0.016));
    var widest = fsz, r, c;
    ctx.save();
    ctx.font = '700 ' + fsz + 'px ' + FONT;
    for (r = 0; r < rows; r++) {
      for (c = 0; c < cols; c++) {
        widest = Math.max(widest, ctx.measureText(String(vals[r][c])).width);
      }
    }
    ctx.restore();
    var cg = opt.colGap || Math.max(fsz * 2.0, widest + fsz * 0.78);
    var rg = opt.rowGap || fsz * 1.58;
    var w = cg * (cols - 1) + Math.max(fsz * 1.55, widest + fsz * 0.9);
    var h = rg * (rows - 1) + fsz * 1.35;
    var x0 = cx - w / 2, x1 = cx + w / 2;
    var y0 = cy - h / 2, y1 = cy + h / 2;
    var bk = Math.max(3.5, fsz * 0.42);
    var lw = Math.max(1.2, 1.45 * fx());
    inkPts([[x0 + bk, y0], [x0, y0], [x0, y1], [x0 + bk, y1]], {
      color: opt.color || C.ink, width: lw, jitter: 0.18, seed: opt.seed || 1301, alpha: alpha
    });
    inkPts([[x1 - bk, y0], [x1, y0], [x1, y1], [x1 - bk, y1]], {
      color: opt.color || C.ink, width: lw, jitter: 0.18, seed: (opt.seed || 1301) + 1, alpha: alpha
    });
    for (r = 0; r < rows; r++) {
      for (c = 0; c < cols; c++) {
        var col = opt.color || C.ink;
        if (opt.hi) col = opt.hi(r, c) || col;
        text(String(vals[r][c]),
          cx + (c - (cols - 1) / 2) * cg,
          cy + (r - (rows - 1) / 2) * rg, {
            size: fsz, weight: 700, color: col, alpha: alpha, maxWidth: cg * 0.98
          });
      }
    }
    return h;
  }

  /* ------------------------------------------------------------------ */
  /* 平面の変形（M = [a, b, c, d]）                                       */
  /* ------------------------------------------------------------------ */
  function mnsTP(M, x, y, g) {
    return [g.ox + (M[0] * x + M[1] * y) * g.unit,
      g.oy - (M[2] * x + M[3] * y) * g.unit];
  }

  function mnsGridLines(g, M, alpha, lim, seed) {
    if (alpha <= 0.01) return;
    var box = g.box || { x0: W * 0.02, x1: mnsRight(), yT: H * 0.16, yB: H * 0.90 };
    var lw = Math.max(1, 1.15 * fx());
    var i, p0, p1, seg;
    for (i = -lim; i <= lim; i++) {
      p0 = mnsTP(M, i, -lim, g); p1 = mnsTP(M, i, lim, g);
      seg = clipSegment(p0[0], p0[1], p1[0], p1[1], box);
      if (seg) inkPts(seg, { color: C.light, width: lw, jitter: 0.2, seed: seed + i, alpha: alpha * 0.5 });
      p0 = mnsTP(M, -lim, i, g); p1 = mnsTP(M, lim, i, g);
      seg = clipSegment(p0[0], p0[1], p1[0], p1[1], box);
      if (seg) inkPts(seg, { color: C.light, width: lw, jitter: 0.2, seed: seed + 40 + i, alpha: alpha * 0.5 });
    }
  }

  function mnsSquarePts(M, g) {
    var base = [[0, 0], [1, 0], [1, 1], [0, 1]];
    var out = [], i;
    for (i = 0; i < base.length; i++) out.push(mnsTP(M, base[i][0], base[i][1], g));
    return out;
  }

  function mnsHouse(g, M, alpha, seed) {
    if (alpha <= 0.01) return;
    var base = [[0, 0], [0, 0.62], [0.5, 1.0], [1, 0.62], [1, 0]];
    var pts = [], i;
    for (i = 0; i < base.length; i++) pts.push(mnsTP(M, base[i][0], base[i][1], g));
    inkPts(pts, {
      color: C.ink, width: Math.max(1.4, 1.8 * fx()), jitter: 0.3, seed: seed || 1310, alpha: alpha
    });
    var dr = [mnsTP(M, 0.40, 0, g), mnsTP(M, 0.40, 0.34, g), mnsTP(M, 0.62, 0.34, g), mnsTP(M, 0.62, 0, g)];
    inkPts(dr, { color: C.verm, width: Math.max(1.1, 1.4 * fx()), jitter: 0.2, seed: (seed || 1310) + 1, alpha: alpha });
    var wn = [mnsTP(M, 0.14, 0.44, g), mnsTP(M, 0.14, 0.62, g), mnsTP(M, 0.32, 0.62, g), mnsTP(M, 0.32, 0.44, g)];
    inkPts(wn, { color: C.indigo, width: Math.max(1, 1.2 * fx()), jitter: 0.2, seed: (seed || 1310) + 2, alpha: alpha * 0.85 });
  }

  function mnsBasis(g, M, alpha) {
    if (alpha <= 0.01) return;
    var o = mnsTP(M, 0, 0, g), p1 = mnsTP(M, 1, 0, g), p2 = mnsTP(M, 0, 1, g);
    lineWithArrow(o[0], o[1], p1[0], p1[1], C.indigo, Math.max(1.3, 1.7 * fx()), alpha);
    lineWithArrow(o[0], o[1], p2[0], p2[1], C.verm, Math.max(1.3, 1.7 * fx()), alpha);
  }

  /* ================================================================== */
  /* 状態（mns 接頭辞だけを触る）                                         */
  /* ================================================================== */
  function mns1Reset() { S.mns1Step = 0; S.mns1P = 0; }
  function mns2Reset() { S.mns2Step = 0; S.mns2P = 0; }
  function mns3Reset() { S.mns3Step = 0; S.mns3P = 0; }
  function mns4Reset() { S.mns4Step = 0; S.mns4P = 0; }
  function mns5Reset() { S.mns5Step = 0; S.mns5P = 0; }

  function mnsResetAll() {
    var i;
    for (i = 1; i <= 5; i++) { S['mns' + i + 'A'] = 0; S['mns' + i + 'AT'] = 0; }
    S.mnsTR = 3;
    S.mnsIter = 0;
    mns1Reset();
    mns2Reset();
    mns3Reset();
    mns4Reset();
    mns5Reset();
  }

  function mnsResetStep(st) {
    var n = st ? st.scene : 0, i;
    for (i = 1; i <= 5; i++) S['mns' + i + 'AT'] = (n === i) ? 1 : 0;
    S.mnsTR = 3;
    S.mnsIter = 0;
    mns1Reset();
    mns2Reset();
    mns3Reset();
    mns4Reset();
    mns5Reset();
  }

  function mnsEnter(n) {
    var i;
    for (i = 1; i <= 5; i++) S['mns' + i + 'AT'] = (n === i) ? 1 : 0;
  }

  /* ================================================================== */
  /* Scene 1：行列ってざっくり何？                                        */
  /* ================================================================== */
  function mns1Enter(step) {
    mnsEnter(1);
    mns1Reset();
    S.mns1Step = step;
    S.mns1P = 0;
  }
  function mns1Tick(step, ms) {
    S.mns1Step = step;
    S.mns1P = clamp(ms / (T1_DUR[step] || 9000), 0, 1);
  }

  function mns1DefDraw(a, p) {
    var narrow = W < 620;
    var as = mnsAxis(), f = fx();
    var hb = mnsHead('行列 ＝ 数字の表で大量の計算を一斉にこなす道具', a * 0.95, H * (narrow ? 0.04 : 0.055));
    var g = narrow
      ? { ox: W * 0.50, oy: H * 0.80, unit: Math.min(W * 0.065, H * 0.085) }
      : { ox: W * 0.66, oy: H * 0.64, unit: Math.min(W * 0.070, H * 0.19) };
    g.box = { x0: W * 0.02, x1: mnsRight(), yT: H * 0.18, yB: H * 0.92 };
    var mc = narrow ? { x: W * 0.50, y: H * 0.40 } : { x: W * 0.22, y: H * 0.52 };

    var t = easeInOutCubic(mnsCue(p, 0.12, 0.80));
    var M = [1 + 0.28 * t, -0.55 * t, 0.55 * t, 1 + 0.28 * t];

    /* 元の正方形と、変換後の正方形 */
    var q0 = mnsSquarePts([1, 0, 0, 1], g);
    inkPts(q0.concat([q0[0]]), {
      color: C.light, width: Math.max(1.1, 1.3 * f), jitter: 0.2, seed: 1320, alpha: a * 0.55 * (1 - 0.4 * t), dash: [5, 4]
    });
    var q = mnsSquarePts(M, g);
    if (t > 0.02) {
      hatchPoly(q, { alpha: a * 0.5 * t, verm: true, stroke: C.verm, width: 1.4, seed: 1321 });
      inkPts(q.concat([q[0]]), {
        color: C.verm, width: Math.max(1.5, 1.9 * f), jitter: 0.22, seed: 1322, alpha: a
      });
    }

    /* 何万個もの点をまとめて変換している様子 */
    var i, j, pt;
    for (i = -2; i <= 2; i++) {
      for (j = -2; j <= 2; j++) {
        pt = mnsTP(M, i * 0.5, j * 0.5, g);
        mnsDot(pt[0], pt[1], Math.max(1.6, 2.1 * f), C.indigo, a * (0.25 + 0.55 * t));
      }
    }
    mnsBasis(g, M, a * t * 0.85);

    /* 行列の表示 */
    var vals = [[mnsF1(M[0]), mnsF1(M[1])], [mnsF1(M[2]), mnsF1(M[3])]];
    var mh = mnsMatrix(mc.x, mc.y, vals, a, {
      size: narrow ? Math.max(14, Math.min(20, W * 0.05)) : Math.max(16, Math.min(26, W * 0.019)),
      seed: 1325, hi: function (r, c) { return c === 0 ? C.indigo : C.verm; }
    });
    text('行列 A（2×2 の表）', mc.x, mc.y + mh / 2 + as * (narrow ? 1.2 : 1.6), {
      size: as, color: C.light, alpha: a, maxWidth: W * 0.55
    });

    mnsTop([narrow ? '表1つで、何万個の点もまとめて変換'
      : '表1つで、何万個もの点やデータをまとめて変換'],
      a * mnsCue(p, 0.24, 0.6), Math.max(hb + mnsVal() * 0.5, H * (narrow ? 0.225 : 0.18)));
    if (!narrow) {
      mnsCaption(['数字を1つ変えるだけで、図形やデータ全体が一斉に動き出す'], a * 0.92);
    }
  }

  function mns1WhyDraw(a, p) {
    var narrow = W < 620;
    var as = mnsAxis(), f = fx();
    var hb = mnsHead('1個ずつ計算 vs 表で一斉に', a * 0.95, H * (narrow ? 0.04 : 0.055));
    var lx = narrow ? [W * 0.04, W * 0.44] : [W * 0.06, W * 0.42];
    var rx = narrow ? [W * 0.56, W * 0.96] : [W * 0.56, W * 0.94];
    var yT = narrow ? H * 0.30 : H * 0.27;
    var yB = narrow ? H * 0.82 : H * 0.80;
    var i;

    var rvL = mnsCue(p, 0.04, 0.34);
    var rvR = mnsCue(p, 0.30, 0.72);
    var idx = Math.min(2, Math.floor(clamp((p - 0.06) / 0.28, 0, 0.999) * 3));

    /* 左：1個ずつ手で計算 */
    if (rvL > 0.01) {
      text('1個ずつ手で計算', (lx[0] + lx[1]) / 2, yT - mnsNote() * 0.6, {
        size: mnsVal(), weight: 700, alpha: a * rvL, color: C.ink, maxWidth: lx[1] - lx[0]
      });
      var pts = [0.32, 0.56, 0.80];
      for (i = 0; i < pts.length; i++) {
        var py = lerp(yT, yB, pts[i]);
        var on = (i <= idx) ? 1 : 0.32;
        if (i <= idx) { /* 現在の1個を強調 */ }
        mnsDot(lx[0], py, Math.max(2.2, 2.8 * f), C.ink, a * rvL * on);
        inkPts([[lx[0] + 6, py], [lx[1] - 18, py]], {
          color: C.light, width: Math.max(1, 1.2 * f), jitter: 0.2, seed: 1330 + i, alpha: a * rvL * on
        });
        lineWithArrow(lx[1] - 30, py, lx[1] - 16, py, C.verm, Math.max(1.1, 1.4 * f), a * rvL * on);
        text('1回', lx[1] - 34, py - as * 0.9, {
          size: as, align: 'right', color: C.verm, alpha: a * rvL * on, maxWidth: 46
        });
      }
      if (!narrow) {
        text('… これを何万回？', (lx[0] + lx[1]) / 2, yB + as * 1.5, {
          size: as, color: C.light, alpha: a * rvL, maxWidth: lx[1] - lx[0]
        });
      }
    }

    /* 右：表なら一斉に */
    if (rvR > 0.01) {
      text('表なら一斉に', (rx[0] + rx[1]) / 2, yT - mnsNote() * 0.6, {
        size: mnsVal(), weight: 700, alpha: a * rvR, color: C.verm, maxWidth: rx[1] - rx[0]
      });
      var gr = {
        ox: (rx[0] + rx[1]) / 2, oy: (yT + yB) / 2 + (yB - yT) * 0.08,
        unit: Math.min((rx[1] - rx[0]) * 0.14, (yB - yT) * 0.20)
      };
      var t = easeInOutCubic(mnsCue(p, 0.34, 0.9));
      var M = [1 + 0.15 * t, -0.30 * t, 0.30 * t, 1 + 0.15 * t];
      var gi, gj, gp;
      for (gi = -2; gi <= 2; gi++) {
        for (gj = -2; gj <= 2; gj++) {
          gp = mnsTP(M, gi * 0.5, gj * 0.5, gr);
          mnsDot(gp[0], gp[1], Math.max(1.8, 2.3 * f), C.verm, a * rvR * (0.55 + 0.45 * t) * mnsCue(p, 0.34, 0.6));
        }
      }
      var qs = mnsSquarePts(M, gr);
      inkPts(qs.concat([qs[0]]), {
        color: C.verm, width: Math.max(1.3, 1.6 * f), jitter: 0.2, seed: 1340, alpha: a * rvR * 0.8
      });
      text('1回の掛け算で全部', (rx[0] + rx[1]) / 2, yB + as * 1.5, {
        size: as, color: C.verm, alpha: a * rvR, maxWidth: rx[1] - rx[0]
      });
    }

    mnsTop(['同じ掛け算でも、まとめれば一瞬'], a * mnsCue(p, 0.3, 0.75),
      Math.max(hb + mnsVal() * 0.5, H * (narrow ? 0.225 : 0.18)));
    mnsCaption(narrow ? ['1個ずつは大変。表なら一斉に一瞬']
      : ['1個ずつ計算していたら日が暮れる。表にまとめれば一斉に一瞬'], a * 0.9);
  }

  function mns1BridgeDraw(a, p) {
    var narrow = W < 620;
    var hb = mnsHead('覚えるのは1つ：数字の表は変換マシン', a * 0.95, H * (narrow ? 0.04 : 0.055));
    var i;
    var titles = ['3Dゲーム', '検索', 'AI'];
    var subs = ['形を一瞬で動かす', '大事な記事を探す', '頭脳を計算する'];
    if (narrow) {
      var cw = W * 0.86, chh = H * 0.145, gap = H * 0.03;
      var y0 = Math.max(hb + H * 0.02, H * 0.24);
      for (i = 0; i < 3; i++) {
        mnsCard(W * 0.07, y0 + i * (chh + gap), cw, chh, titles[i], subs[i], i,
          a * mnsCue(p, 0.10 + i * 0.16, 0.34 + i * 0.16), narrow);
      }
    } else {
      var gapX = W * 0.018;
      var cardW = (W * 0.88 - gapX * 2) / 3;
      var cardH = H * 0.34;
      var cy0 = Math.max(hb + H * 0.04, H * 0.30);
      for (i = 0; i < 3; i++) {
        mnsCard(W * 0.06 + i * (cardW + gapX), cy0, cardW, cardH, titles[i], subs[i], i,
          a * mnsCue(p, 0.10 + i * 0.16, 0.34 + i * 0.16), narrow);
      }
    }
    mnsCaption(['覚えるのは1つ。大量の数字を一気に変換するマシン'], a * 0.9);
  }

  /* まとめカード（小さな線画つき） */
  function mnsGlyph(kind, c, x, y, s, alpha) {
    if (alpha <= 0.01) return;
    c.save();
    c.globalAlpha = alpha;
    c.strokeStyle = C.ink;
    c.lineWidth = Math.max(1.1, 1.3 * fx());
    c.lineCap = 'round';
    c.lineJoin = 'round';
    var i, px, py;
    if (kind === 0) {
      /* 3D：立方体 */
      c.beginPath();
      c.rect(x - s * 0.42, y - s * 0.28, s * 0.58, s * 0.58);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.42, y - s * 0.28);
      c.lineTo(x - s * 0.20, y - s * 0.56);
      c.lineTo(x + s * 0.38, y - s * 0.56);
      c.lineTo(x + s * 0.16, y - s * 0.28);
      c.stroke();
      c.beginPath();
      c.moveTo(x + s * 0.38, y - s * 0.56);
      c.lineTo(x + s * 0.38, y + s * 0.02);
      c.lineTo(x + s * 0.16, y + s * 0.30);
      c.stroke();
    } else if (kind === 1) {
      /* 検索：つながり＋虫めがね */
      var nx = [x - s * 0.48, x + s * 0.22, x + s * 0.02];
      var ny = [y - s * 0.30, y - s * 0.34, y + s * 0.34];
      c.beginPath();
      c.moveTo(nx[0], ny[0]); c.lineTo(nx[1], ny[1]);
      c.lineTo(nx[2], ny[2]); c.lineTo(nx[0], ny[0]);
      c.stroke();
      for (i = 0; i < 3; i++) {
        c.beginPath();
        c.arc(nx[i], ny[i], s * 0.14, 0, MNS_TAU);
        c.stroke();
      }
      c.beginPath();
      c.arc(x + s * 0.46, y + s * 0.30, s * 0.22, 0, MNS_TAU);
      c.stroke();
      px = x + s * 0.62; py = y + s * 0.48;
      c.beginPath();
      c.moveTo(x + s * 0.46 + s * 0.16, y + s * 0.30 + s * 0.16);
      c.lineTo(px, py);
      c.stroke();
    } else {
      /* AI：チップ */
      c.beginPath();
      c.rect(x - s * 0.34, y - s * 0.34, s * 0.68, s * 0.68);
      c.stroke();
      c.beginPath();
      c.rect(x - s * 0.16, y - s * 0.16, s * 0.32, s * 0.32);
      c.stroke();
      for (i = -1; i <= 1; i++) {
        c.beginPath();
        c.moveTo(x + i * s * 0.18, y - s * 0.34);
        c.lineTo(x + i * s * 0.18, y - s * 0.52);
        c.moveTo(x + i * s * 0.18, y + s * 0.34);
        c.lineTo(x + i * s * 0.18, y + s * 0.52);
        c.moveTo(x - s * 0.34, y + i * s * 0.18);
        c.lineTo(x - s * 0.52, y + i * s * 0.18);
        c.moveTo(x + s * 0.34, y + i * s * 0.18);
        c.lineTo(x + s * 0.52, y + i * s * 0.18);
        c.stroke();
      }
    }
    c.restore();
  }

  function mnsCard(x, y, w, h, title, sub, kind, alpha, narrow) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = 'rgba(34,34,34,0.26)';
    ctx.lineWidth = Math.max(1, 1.1 * fx());
    roundRectPath(x, y, w, h, Math.min(10, w * 0.06));
    ctx.stroke();
    ctx.restore();
    var gs = Math.min(w, h) * (narrow ? 0.28 : 0.22);
    mnsGlyph(kind, ctx, x + w * (narrow ? 0.15 : 0.18), y + h * 0.46, gs, alpha);
    var tsz = narrow ? Math.max(13, Math.min(mnsTitle(), w * 0.10)) : Math.max(13, Math.min(mnsTitle(), w * 0.15));
    text(title, x + w * (narrow ? 0.30 : 0.33), y + h * (narrow ? 0.35 : 0.38), {
      size: tsz, weight: 700, align: 'left', alpha: alpha, maxWidth: w * 0.66
    });
    text(sub, x + w * (narrow ? 0.30 : 0.33), y + h * (narrow ? 0.76 : 0.70), {
      size: mnsNote(), align: 'left', alpha: alpha * 0.9, color: C.light, maxWidth: w * 0.66
    });
  }

  function mns1Draw(a) {
    if (a <= 0.01) return;
    var step = S.mns1Step | 0;
    var p = S.mns1P || 0;
    if (step === 0) mns1DefDraw(a, p);
    else if (step === 1) mns1WhyDraw(a, p);
    else mns1BridgeDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 2：3Dゲームの世界を一瞬で動かす                                */
  /* ================================================================== */
  function mns2Enter(step) {
    mnsEnter(2);
    mns2Reset();
    S.mns2Step = step;
    S.mns2P = 0;
  }
  function mns2Tick(step, ms) {
    S.mns2Step = step;
    S.mns2P = clamp(ms / (T2_DUR[step] || 9000), 0, 1);
  }

  function mnsThetaFromTR(tr) { return ((tr | 0) * 7.5) * MNS_DEG; }
  function mnsShearFromTR(tr) { return 0.9 * Math.sin(Math.PI * (tr | 0) / 12); }
  function mnsMFromTR(tr) {
    var th = mnsThetaFromTR(tr), k = mnsShearFromTR(tr);
    var cs = Math.cos(th), sn = Math.sin(th);
    /* R(θ)・Shear(k) */
    return [cs, cs * k - sn, sn, sn * k + cs];
  }

  /* 立方体のワイヤーフレーム（y軸回転＋簡易投影） */
  function mnsCubePts(cx, cy, sc, ang, flat) {
    var vs = [], i, sx, sy, sz, X, Z, x, y;
    var signs = [-1, 1];
    for (i = 0; i < 8; i++) {
      sx = signs[(i >> 0) & 1]; sy = signs[(i >> 1) & 1]; sz = signs[(i >> 2) & 1];
      X = sx * Math.cos(ang) + sz * Math.sin(ang);
      Z = -sx * Math.sin(ang) + sz * Math.cos(ang);
      x = cx + X * sc;
      y = cy - sy * sc * 0.9 - (flat ? 0 : Z * sc * 0.42);
      vs.push([x, y]);
    }
    return vs;
  }

  function mns2ThreeDraw(a, p) {
    var narrow = W < 620;
    var f = fx(), as = mnsAxis();
    var hb = mnsHead('3Dの世界も、行列1回で動かせる', a * 0.95, H * (narrow ? 0.04 : 0.055));
    var ang = 0.45 + easeInOutCubic(mnsCue(p, 0.05, 0.92)) * 1.5;
    var c1, c2, sc;
    if (narrow) {
      c1 = [W * 0.30, H * 0.50]; sc = Math.min(W * 0.12, H * 0.125);
      c2 = [W * 0.76, H * 0.60];
    } else {
      c1 = [W * 0.20, H * 0.52]; sc = Math.min(W * 0.095, H * 0.22);
      c2 = [W * 0.78, H * 0.56];
    }
    var sc2 = sc * 0.8;

    /* 左：回転する立体メッシュ */
    var vs = mnsCubePts(c1[0], c1[1], sc, ang, false);
    var edges = [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]];
    var i;
    for (i = 0; i < edges.length; i++) {
      inkPts([vs[edges[i][0]], vs[edges[i][1]]], {
        color: (i % 4 === 0) ? C.verm : C.ink, width: Math.max(1.2, 1.6 * f),
        jitter: 0.25, seed: 1350 + i, alpha: a * 0.85
      });
    }
    for (i = 0; i < 8; i++) mnsDot(vs[i][0], vs[i][1], Math.max(1.8, 2.4 * f), C.verm, a);

    /* 間の矢印 */
    if (narrow) {
      var ax = W * 0.5, ay0 = H * 0.66, ay1 = H * 0.74;
      lineWithArrow(ax, ay0, ax, ay1, C.indigo, Math.max(1.4, 1.8 * f), a);
      text('行列1回', ax, (ay0 + ay1) / 2 - as * 0.4, { size: as, color: C.indigo, alpha: a, maxWidth: W * 0.4 });
    } else {
      lineWithArrow(W * 0.38, H * 0.54, W * 0.58, H * 0.54, C.indigo, Math.max(1.5, 2.0 * f), a);
      text('行列1回', W * 0.48, H * 0.49, { size: mnsVal(), weight: 700, color: C.indigo, alpha: a, maxWidth: W * 0.2 });
    }

    /* 右：平らな画面へ投影 */
    var vf = mnsCubePts(c2[0], c2[1], sc2, ang, true);
    for (i = 0; i < edges.length; i++) {
      inkPts([vf[edges[i][0]], vf[edges[i][1]]], {
        color: C.indigo, width: Math.max(1.1, 1.4 * f), jitter: 0.22, seed: 1370 + i, alpha: a * 0.6
      });
    }
    text(narrow ? '平らな画面へ' : 'カメラから見た画面へ投影', c2[0], c2[1] + sc2 * 1.95, {
      size: as, color: C.indigo, alpha: a, maxWidth: W * 0.4
    });
    text(narrow ? '回転・拡大' : '回転・拡大も同じ表', c1[0], c1[1] + sc * (narrow ? 1.75 : 1.95), {
      size: as, color: C.verm, alpha: a, maxWidth: W * 0.4
    });

    mnsTop([narrow ? '何万の点も、行列1回でいっせいに'
      : '何万もの点を、行列1回でいっせいに回転・拡大・投影'],
      a * mnsCue(p, 0.2, 0.62), Math.max(hb + mnsVal() * 0.5, H * (narrow ? 0.225 : 0.18)));
    if (!narrow) {
      mnsCaption(['立体の点を平らな画面へ映す計算も、行列のかけ算でできている'], a * 0.9);
    }
  }

  function mnsPlayGeo() {
    var narrow = W < 620;
    var rs = (typeof sliderReserve === 'function') ? sliderReserve() : 0;
    var unit = narrow ? Math.min(W * 0.070, H * 0.105) : Math.min(W * 0.068, H * 0.17);
    var oy = narrow ? H * 0.64 : H * 0.60;
    var boxB = H * 0.90;
    if (rs > 0) {
      oy = Math.min(oy, H - rs - unit * 3.0 - 4);
      boxB = Math.min(boxB, H - rs - 4);
    }
    return {
      narrow: narrow,
      ox: narrow ? W * 0.50 : W * 0.64,
      oy: oy,
      unit: unit,
      box: narrow
        ? { x0: W * 0.02, x1: mnsRight(), yT: H * 0.29, yB: boxB }
        : { x0: W * 0.33, x1: mnsRight(), yT: H * 0.17, yB: boxB }
    };
  }

  function mns2PlayDraw(a) {
    var narrow = W < 620;
    var g = mnsPlayGeo();
    var f = fx();
    var hb = mnsHead('数字を変えると、図形全体がいっせいに変形', a * 0.95, H * (narrow ? 0.035 : 0.05));
    var tr = clamp(S.mnsTR | 0, 0, 12);
    var th = mnsThetaFromTR(tr), k = mnsShearFromTR(tr);
    var M = mnsMFromTR(tr);

    mnsGridLines(g, M, a * 0.95, 3, 1400);
    var q = mnsSquarePts(M, g);
    hatchPoly(q, { alpha: a * 0.5, verm: true, stroke: C.verm, width: 1.4, seed: 1401 });
    inkPts(q.concat([q[0]]), {
      color: C.verm, width: Math.max(1.5, 1.9 * f), jitter: 0.22, seed: 1402, alpha: a
    });
    mnsHouse(g, M, a, 1403);
    mnsBasis(g, M, a * 0.9);

    if (!narrow) {
      var mx = W * 0.17, my = H * 0.52;
      mnsMatrix(mx, my, [
        [mnsF2(M[0]), mnsF2(M[1])],
        [mnsF2(M[2]), mnsF2(M[3])]
      ], a, {
        size: Math.max(15, Math.min(23, W * 0.016)), seed: 1404,
        hi: function (r, c) { return c === 0 ? C.indigo : C.verm; }
      });
      text('行列 A', mx, my + H * 0.16, { size: mnsAxis(), color: C.light, alpha: a, maxWidth: W * 0.26 });
      text('回転 ' + Math.round(th / MNS_DEG) + '° ／ せん断 ' + mnsF2(k), mx, my + H * 0.22, {
        size: mnsNote(), weight: 700, color: C.verm, alpha: a, maxWidth: W * 0.30
      });
    }
    mnsTop([narrow
      ? '回転 ' + Math.round(th / MNS_DEG) + '° ／ せん断 ' + mnsF2(k)
      : '回転 ' + Math.round(th / MNS_DEG) + '° ／ せん断 ' + mnsF2(k) + ' ／ 表の数字を動かすと、全ての点が同時に動く'],
      a, Math.max(hb + mnsVal() * 0.5, H * (narrow ? 0.215 : 0.16)));
  }

  function mnsMiniSquare(cx, cy, s, M, offX, offY, color, alpha) {
    var base = [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]];
    var pts = [], i;
    for (i = 0; i < 4; i++) {
      pts.push([
        cx + (M[0] * base[i][0] + M[1] * base[i][1]) * s + (offX || 0),
        cy + (M[2] * base[i][0] + M[3] * base[i][1]) * s + (offY || 0)
      ]);
    }
    inkPts(pts.concat([pts[0]]), {
      color: color, width: Math.max(1.3, 1.6 * fx()), jitter: 0.2, seed: 1410, alpha: alpha
    });
    mnsDot(cx + (offX || 0), cy + (offY || 0), 2.0, C.light, alpha * 0.8);
  }

  function mns2CompDraw(a, p) {
    var narrow = W < 620;
    var as = mnsAxis();
    var hb = mnsHead('何段階の操作も、1つの表にまとめられる', a * 0.95, H * (narrow ? 0.04 : 0.055));
    var yTop = narrow ? H * 0.34 : H * 0.38;
    var s = narrow ? Math.min(W * 0.055, H * 0.075) : Math.min(W * 0.048, H * 0.11);
    var xs = [W * 0.20, W * 0.50, W * 0.80];
    var ra = 30 * MNS_DEG;
    var sc = 1.5;
    var labels = ['① 拡大', '② 回転', '③ 移動'];
    var i, M;
    for (i = 0; i < 3; i++) {
      var rv = mnsCue(p, 0.06 + i * 0.14, 0.30 + i * 0.14);
      if (rv <= 0.01) continue;
      if (i === 0) M = [sc, 0, 0, sc];
      else if (i === 1) M = [Math.cos(ra), -Math.sin(ra), Math.sin(ra), Math.cos(ra)];
      else M = [1, 0, 0, 1];
      mnsMiniSquare(xs[i], yTop, s, M, i === 2 ? s * 0.55 : 0, 0, i === 2 ? C.indigo : C.ink, a * rv);
      text(labels[i], xs[i], yTop + s * 1.15 + as * 0.9, {
        size: as, weight: 700, alpha: a * rv, color: i === 2 ? C.indigo : C.ink, maxWidth: W * 0.28
      });
    }

    /* まとめる矢印 */
    var mergeA = a * mnsCue(p, 0.45, 0.7);
    if (mergeA > 0.01) {
      lineWithArrow(W * 0.5, yTop + s * 1.5 + as, W * 0.5, H * (narrow ? 0.56 : 0.60), C.ink,
        Math.max(1.3, 1.6 * fx()), mergeA);
      text('1つにまとめる', W * 0.5 + as * 0.8, H * (narrow ? 0.53 : 0.56), {
        size: as, align: 'left', color: C.ink, alpha: mergeA, maxWidth: W * 0.4
      });
    }

    /* 合成した1つの行列 */
    var cmA = a * mnsCue(p, 0.6, 0.86);
    if (cmA > 0.01) {
      var th = 30 * MNS_DEG;
      var Mc = [1.5 * Math.cos(th), -1.5 * Math.sin(th), 1.5 * Math.sin(th), 1.5 * Math.cos(th)];
      mnsMatrix(W * 0.5, H * (narrow ? 0.68 : 0.71), [
        [mnsF2(Mc[0]), mnsF2(Mc[1])],
        [mnsF2(Mc[2]), mnsF2(Mc[3])]
      ], cmA, {
        size: narrow ? Math.max(13, Math.min(18, W * 0.042)) : Math.max(15, Math.min(22, W * 0.016)),
        seed: 1420, hi: function (r, c) { return c === 0 ? C.indigo : C.verm; }
      });
      text('1つの行列（拡大＋回転）', W * 0.5, H * (narrow ? 0.83 : 0.84), {
        size: mnsNote(), weight: 700, color: C.verm, alpha: cmA, maxWidth: W * 0.7
      });
    }

    mnsTop(['先に1つの表へまとめておけば、あとは1回の掛け算'], a * mnsCue(p, 0.2, 0.55),
      Math.max(hb + mnsVal() * 0.5, H * (narrow ? 0.215 : 0.17)));
    if (!narrow) {
      mnsCaption(['移動は最後に足すだけ。拡大と回転は1つの表にまとめられる'], a * 0.9);
    }
  }

  function mns2Draw(a) {
    if (a <= 0.01) return;
    var step = S.mns2Step | 0;
    var p = S.mns2P || 0;
    if (step === 0) mns2ThreeDraw(a, p);
    else if (step === 1) mns2PlayDraw(a);
    else mns2CompDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 3：ウェブのつながりを表にして大事な記事を見つける              */
  /* ================================================================== */
  function mns3Enter(step) {
    mnsEnter(3);
    mns3Reset();
    S.mns3Step = step;
    S.mns3P = 0;
  }
  function mns3Tick(step, ms) {
    S.mns3Step = step;
    S.mns3P = clamp(ms / (T3_DUR[step] || 9000), 0, 1);
  }

  var MNS_PR_M = [
    [0, 0, 0.5, 0],
    [0.5, 0, 0, 0],
    [0.5, 1, 0, 1],
    [0, 0, 0.5, 0]
  ];
  var MNS_NAMES = ['A', 'B', 'C', 'D'];
  var MNS_LINKS = [[0, 1], [0, 2], [1, 2], [2, 0], [2, 3], [3, 2]];

  function mnsPR(t) {
    var p = [0.25, 0.25, 0.25, 0.25];
    var k, i, j;
    t = clamp(Math.round(t), 0, 12);
    for (k = 0; k < t; k++) {
      var q = [];
      for (i = 0; i < 4; i++) {
        var s = 0;
        for (j = 0; j < 4; j++) s += MNS_PR_M[i][j] * p[j];
        q.push(s);
      }
      p = q;
    }
    return p;
  }

  function mnsGraphGeo(big) {
    var narrow = W < 620;
    if (big) {
      return {
        narrow: narrow,
        x0: W * (narrow ? 0.10 : 0.14), x1: W * (narrow ? 0.90 : 0.86),
        y0: H * (narrow ? 0.30 : 0.32), y1: H * (narrow ? 0.60 : 0.80),
        rad: Math.max(11, Math.min(narrow ? W * 0.045 : W * 0.038, H * 0.075))
      };
    }
    if (narrow) {
      return {
        narrow: true, x0: W * 0.08, x1: W * 0.92,
        y0: H * 0.275, y1: H * 0.555,
        rad: Math.max(10, Math.min(W * 0.040, H * 0.06))
      };
    }
    return {
      narrow: false, x0: W * 0.08, x1: W * 0.46,
      y0: H * 0.30, y1: H * 0.79,
      rad: Math.max(12, Math.min(W * 0.037, H * 0.07))
    };
  }
  function mnsNodePt(i, g) {
    var N = [[0.16, 0.20], [0.84, 0.20], [0.20, 0.82], [0.80, 0.82]];
    return [lerp(g.x0, g.x1, N[i][0]), lerp(g.y0, g.y1, N[i][1])];
  }

  function mnsLinkDraw(p0, p1, alpha, bow, color, width, seed) {
    if (alpha <= 0.01) return;
    var dx = p1[0] - p0[0], dy = p1[1] - p0[1];
    var len = Math.max(1, Math.sqrt(dx * dx + dy * dy));
    var cx = (p0[0] + p1[0]) / 2 + (-dy / len) * bow;
    var cy = (p0[1] + p1[1]) / 2 + (dx / len) * bow;
    var pts = [], i, t, u;
    for (i = 0; i <= 16; i++) {
      t = i / 16; u = 1 - t;
      pts.push([u * u * p0[0] + 2 * u * t * cx + t * t * p1[0],
        u * u * p0[1] + 2 * u * t * cy + t * t * p1[1]]);
    }
    inkPts(pts, { color: color, width: width, jitter: 0.2, seed: seed, alpha: alpha });
    var ax = p1[0] - pts[15][0], ay = p1[1] - pts[15][1];
    var ang = Math.atan2(ay, ax), s = Math.max(5, 7 * fx());
    inkPts([[p1[0], p1[1]], [p1[0] - Math.cos(ang - 0.45) * s, p1[1] - Math.sin(ang - 0.45) * s]], {
      color: color, width: width * 0.95, jitter: 0.15, seed: seed + 1, alpha: alpha
    });
    inkPts([[p1[0], p1[1]], [p1[0] - Math.cos(ang + 0.45) * s, p1[1] - Math.sin(ang + 0.45) * s]], {
      color: color, width: width * 0.95, jitter: 0.15, seed: seed + 2, alpha: alpha
    });
  }

  function mnsGraph(g, a, pv, opt) {
    opt = opt || {};
    var f = fx(), as = mnsAxis();
    var i;
    var bows = [0, 0, 0, H * 0.028, 0, H * 0.028];
    for (i = 0; i < MNS_LINKS.length; i++) {
      var l = MNS_LINKS[i];
      var linkA = a * (opt.linkA == null ? 0.8 : opt.linkA);
      if (opt.linkOn != null) linkA *= mnsCue(opt.linkOn, 0, 1);
      mnsLinkDraw(mnsNodePt(l[0], g), mnsNodePt(l[1], g), linkA, bows[i],
        C.ink, Math.max(1.2, 1.5 * f), 1500 + i * 3);
    }
    for (i = 0; i < 4; i++) {
      var c = mnsNodePt(i, g);
      var r = opt.nodeRad ? opt.nodeRad * (0.62 + 1.5 * pv[i]) : g.rad;
      var hi = (opt.hiNode === i);
      ctx.save();
      ctx.globalAlpha = a * 0.96;
      ctx.fillStyle = '#FBF9F2';
      ctx.strokeStyle = hi ? C.verm : C.ink;
      ctx.lineWidth = Math.max(1.2, (hi ? 1.9 : 1.5) * f);
      ctx.beginPath();
      ctx.arc(c[0], c[1], r, 0, MNS_TAU);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      text(MNS_NAMES[i], c[0], c[1], {
        size: Math.max(11, Math.min(mnsVal(), r * 0.95)), weight: 700, alpha: a, maxWidth: r * 1.7
      });
      if (opt.showPct) {
        text(mnsPct(pv[i]), c[0], c[1] + r + as * 1.15, {
          size: as, weight: 700, color: hi ? C.verm : C.indigo, alpha: a, maxWidth: r * 3.4
        });
      }
    }
  }

  function mns3NetDraw(a, p) {
    var narrow = W < 620;
    var as = mnsAxis();
    var hb = mnsHead('リンクのつながりも、数字の表になる', a * 0.95, H * (narrow ? 0.04 : 0.055));
    var g = mnsGraphGeo(false);
    var lk = mnsCue(p, 0.06, 0.42);
    var ma = mnsCue(p, 0.28, 0.72);
    mnsGraph(g, a, [0.25, 0.25, 0.25, 0.25], { linkOn: lk, hiNode: 0 });

    var vals = [
      ['0', '0', '0.5', '0'],
      ['0.5', '0', '0', '0'],
      ['0.5', '1', '0', '1'],
      ['0', '0', '0.5', '0']
    ];
    if (narrow) {
      mnsMatrix(W * 0.5, H * 0.775, vals, a * ma, {
        size: Math.max(11, Math.min(14, W * 0.036)),
        colGap: Math.max(19, W * 0.062), rowGap: Math.max(15, H * 0.068),
        seed: 1520,
        hi: function (r, c) { return (c === 0 && (r === 1 || r === 2)) ? C.verm : null; }
      });
      text('つながり行列（列の合計＝1）', W * 0.5, H * 0.93, {
        size: as, color: C.light, alpha: a * ma, maxWidth: W * 0.9
      });
    } else {
      var mx = W * 0.75, my = H * 0.56;
      text('行き先（リンク先）', mx, my - H * 0.225, {
        size: as, weight: 700, color: C.indigo, alpha: a * ma, maxWidth: W * 0.3
      });
      mnsMatrix(mx, my, vals, a * ma, {
        size: Math.max(15, Math.min(21, W * 0.016)), seed: 1520,
        hi: function (r, c) { return (c === 0 && (r === 1 || r === 2)) ? C.verm : null; }
      });
      text('それぞれの列の合計は 1（配る割合）', mx, my + H * 0.22, {
        size: mnsNote(), color: C.light, alpha: a * ma, maxWidth: W * 0.42
      });
    }

    /* 表に具体的に何を書くのか：リンクの本数と数字の対応例 */
    var exA = a * ma * mnsCue(p, 0.46, 0.78);
    if (exA > 0.01) {
      if (narrow) {
        text('Aから2か所へリンク → 0.5', W * 0.5, H * 0.578, {
          size: mnsNote(), weight: 700, color: C.verm, alpha: exA, maxWidth: W * 0.90
        });
        text('つながりなければ → 0', W * 0.5, H * 0.578 + mnsNote() * 1.75, {
          size: mnsNote(), weight: 700, color: C.verm, alpha: exA, maxWidth: W * 0.90
        });
      } else {
        text('Aから2か所へリンク → 0.5 ／ つながりなし → 0', W * 0.27, H * 0.845, {
          size: mnsNote(), weight: 700, color: C.verm, alpha: exA, maxWidth: W * 0.44
        });
      }
    }

    mnsTop([narrow ? '4ページのリンクを、4×4の表に'
      : '4つのページのリンクを、そのまま4×4の数字の表に書き換える'],
      a * mnsCue(p, 0.16, 0.5), Math.max(hb + mnsVal() * 0.5, H * (narrow ? 0.215 : 0.17)));
    mnsCaption(narrow ? [] : ['リンクの地図は、そのまま行列になる'], a * 0.9);
  }

  function mns3PRDraw(a, p) {
    var narrow = W < 620;
    var as = mnsAxis();
    var hb = mnsHead('人気を配り直すと、大事なページが見える', a * 0.95, H * (narrow ? 0.04 : 0.055));
    var g = mnsGraphGeo(true);
    var k = Math.min(4, Math.round(mnsCue(p, 0.1, 0.85) * 4));
    var pv = mnsPR(k);
    mnsGraph(g, a, pv, { nodeRad: g.rad, showPct: true, hiNode: 2 });

    /* リンクに沿って流れる粒（人気の配り直し） */
    var i, j;
    for (i = 0; i < MNS_LINKS.length; i++) {
      var l = MNS_LINKS[i];
      var p0 = mnsNodePt(l[0], g), p1 = mnsNodePt(l[1], g);
      var bow = (i === 3 || i === 5) ? H * 0.028 : 0;
      for (j = 0; j < 2; j++) {
        var u = (p * 1.5 + j / 2 + i * 0.17) % 1;
        if (u <= 0.02 || u >= 0.98) continue;
        var dt = u, du = 1 - dt;
        var dx = p1[0] - p0[0], dy = p1[1] - p0[1];
        var len = Math.max(1, Math.sqrt(dx * dx + dy * dy));
        var cx = (p0[0] + p1[0]) / 2 + (-dy / len) * bow;
        var cy = (p0[1] + p1[1]) / 2 + (dx / len) * bow;
        var qx = du * du * p0[0] + 2 * du * dt * cx + dt * dt * p1[0];
        var qy = du * du * p0[1] + 2 * du * dt * cy + dt * dt * p1[1];
        mnsDot(qx, qy, Math.max(1.8, 2.4 * fx()), C.verm, a * 0.75 * (1 - Math.abs(u - 0.5) * 1.3));
      }
    }

    text(narrow ? 'M を ' + k + ' 回かける' : '行列 M を ' + k + ' 回かけて、人気を配り直す', W * 0.5,
      H * (narrow ? 0.70 : 0.87), {
        size: mnsVal(), weight: 700, color: C.verm, alpha: a, maxWidth: W * 0.9
      });

    mnsTop(['リンクが多いページほど、点数の高いページへ'],
      a * mnsCue(p, 0.16, 0.5), Math.max(hb + mnsVal() * 0.5, H * (narrow ? 0.215 : 0.17)));
    mnsCaption(narrow ? ['くり返すと、大事なページが浮かぶ']
      : ['くり返すと、リンクが集まる本当に大事なページの点数が自然と浮かび上がる'], a * 0.9);
  }

  function mns3PlayDraw(a) {
    var narrow = W < 620;
    var as = mnsAxis(), f = fx();
    var hb = mnsHead('くり返すほど、大事なページが浮かび上がる', a * 0.95, H * (narrow ? 0.035 : 0.05));
    var k = clamp(S.mnsIter | 0, 0, 12);
    var pv = mnsPR(k);
    var rs = (typeof sliderReserve === 'function') ? sliderReserve() : 0;

    var xL = W * (narrow ? 0.08 : 0.10);
    var xR = W * (narrow ? 0.92 : 0.50);
    var topY = H * (narrow ? 0.32 : 0.30);
    var baseY = H * 0.80;
    if (rs > 0) baseY = Math.min(baseY, H - rs - H * 0.09);
    var maxP = 0.70;
    var i, x, bw;

    /* 目盛り線 */
    inkPts([[xL, baseY], [xR, baseY]], {
      color: C.ink, width: Math.max(1.1, 1.3 * f), jitter: 0.15, seed: 1540, alpha: a * 0.55
    });
    var lv = 0.5;
    var yh = baseY - (lv / maxP) * (baseY - topY);
    inkPts([[xL, yh], [xR, yh]], {
      color: C.light, width: 1, jitter: 0.1, seed: 1541, alpha: a * 0.45, dash: [5, 4]
    });
    text('50%', narrow ? xL + as * 0.25 : xL - as * 0.35, yh, {
      size: as, align: narrow ? 'left' : 'right', color: C.light, alpha: a * 0.9,
      maxWidth: W * 0.14
    });

    for (i = 0; i < 4; i++) {
      bw = (xR - xL) / 4 * (narrow ? 0.52 : 0.5);
      x = xL + (xR - xL) * (i + 0.5) / 4;
      var fr = Math.min(1, pv[i] / maxP);
      var yy = baseY - fr * (baseY - topY);
      var col = (i === 2) ? C.verm : C.indigo;
      ctx.save();
      ctx.globalAlpha = a * 0.16;
      ctx.fillStyle = col;
      ctx.fillRect(x - bw / 2, yy, bw, baseY - yy);
      ctx.restore();
      inkPts([[x - bw / 2, yy], [x - bw / 2, baseY], [x + bw / 2, baseY], [x + bw / 2, yy]], {
        color: col, width: Math.max(1.4, 1.8 * f), jitter: 0.18, seed: 1550 + i, alpha: a
      });
      text(MNS_NAMES[i], x, baseY + as * 1.25, {
        size: mnsVal(), weight: 700, alpha: a, color: col, maxWidth: bw * 1.6
      });
      text(mnsPct(pv[i]), x, yy - as * 0.95, {
        size: as, weight: 700, color: col, alpha: a, maxWidth: bw * 1.6
      });
    }

    if (!narrow) {
      var g = mnsGraphGeo(true);
      g.x0 = W * 0.62; g.x1 = W * 0.92; g.y0 = H * 0.30; g.y1 = H * 0.70;
      g.rad = Math.max(11, Math.min(W * 0.024, H * 0.05));
      mnsGraph(g, a, pv, { nodeRad: g.rad, showPct: false, hiNode: 2 });
      text('ノードの大きさ＝重要度', (g.x0 + g.x1) / 2, H * 0.76, {
        size: as, color: C.light, alpha: a, maxWidth: W * 0.36
      });
    }

    mnsTop([narrow ? 'くり返し ' + k + ' 回' : 'くり返し ' + k + ' 回 ／ 回数を増やすと、少しずつ一定の割合へ落ち着く'],
      a, Math.max(hb + mnsVal() * 0.5, H * (narrow ? 0.225 : 0.165)));
  }

  function mns3Draw(a) {
    if (a <= 0.01) return;
    var step = S.mns3Step | 0;
    var p = S.mns3P || 0;
    if (step === 0) mns3NetDraw(a, p);
    else if (step === 1) mns3PRDraw(a, p);
    else mns3PlayDraw(a);
  }

  /* ================================================================== */
  /* Scene 4：生成AIとGPUの心臓部も巨大な行列                            */
  /* ================================================================== */
  function mns4Enter(step) {
    mnsEnter(4);
    mns4Reset();
    S.mns4Step = step;
    S.mns4P = 0;
  }
  function mns4Tick(step, ms) {
    S.mns4Step = step;
    S.mns4P = clamp(ms / (T4_DUR[step] || 9500), 0, 1);
  }

  function mnsMatrixBlock(cx, cy, bw, bh, alpha, glow) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = C.indigo;
    ctx.lineWidth = Math.max(1.3, 1.7 * fx());
    roundRectPath(cx - bw / 2, cy - bh / 2, bw, bh, Math.min(8, bw * 0.08));
    ctx.stroke();
    ctx.restore();
    var rows = 6, cols = 5, i, j;
    var cw = bw / cols, chh = bh / rows;
    for (i = 0; i < rows; i++) {
      for (j = 0; j < cols; j++) {
        var x = cx - bw / 2 + cw * (j + 0.5);
        var y = cy - bh / 2 + chh * (i + 0.5);
        var a2 = alpha * (0.35 + 0.45 * ((i + j) % 3 === 0 ? glow : 1 - glow * 0.4));
        ctx.save();
        ctx.globalAlpha = a2;
        ctx.fillStyle = (i + j) % 2 ? 'rgba(43,91,132,0.22)' : 'rgba(217,78,65,0.20)';
        ctx.fillRect(x - cw * 0.30, y - chh * 0.30, cw * 0.60, chh * 0.60);
        ctx.restore();
      }
    }
  }

  function mns4AIDraw(a, p) {
    var narrow = W < 620;
    var as = mnsAxis(), f = fx();
    var hb = mnsHead('AIの頭脳も、巨大な行列', a * 0.95, H * (narrow ? 0.04 : 0.055));
    var xs = [W * (narrow ? 0.14 : 0.12), W * (narrow ? 0.50 : 0.47), W * (narrow ? 0.86 : 0.84)];
    var y0 = H * (narrow ? 0.32 : 0.31), y1 = H * (narrow ? 0.80 : 0.80);
    var rad = Math.max(8, Math.min(W * (narrow ? 0.028 : 0.021), H * 0.055));
    var i;
    var feats = ['耳', '色', '形'];
    var inPts = [], outPts = [];
    for (i = 0; i < 3; i++) inPts.push([xs[0], lerp(y0, y1, (i + 0.5) / 3)]);
    for (i = 0; i < 2; i++) outPts.push([xs[2], lerp(y0, y1, (i + 0.5) / 2)]);

    var rvIn = mnsCue(p, 0.02, 0.24);
    var rvMat = mnsCue(p, 0.20, 0.52);
    var rvOut = mnsCue(p, 0.50, 0.78);
    var rvCat = mnsCue(p, 0.72, 0.92);
    var glow = 0.5 + 0.5 * Math.sin(clamp((p - 0.3) / 0.6, 0, 1) * Math.PI * 2);

    var bw = Math.min(W * (narrow ? 0.26 : 0.23), H * (narrow ? 0.24 : 0.34));
    var bh = Math.min(H * (narrow ? 0.30 : 0.34), W * (narrow ? 0.30 : 0.26));

    /* 入力から行列へ */
    for (i = 0; i < 3; i++) {
      var ip = inPts[i];
      inkPts([ip, [xs[1] - bw / 2, lerp(inPts[0][1], inPts[2][1], (i + 0.5) / 3)]], {
        color: C.indigo, width: Math.max(1, 1.2 * f), jitter: 0.2, seed: 1600 + i,
        alpha: a * rvIn * 0.55
      });
      mnsDot(ip[0], ip[1], rad * 0.85, C.indigo, a * rvIn);
      if (narrow) {
        text(feats[i], ip[0], ip[1] - rad * 1.55, {
          size: as, color: C.indigo, alpha: a * rvIn, weight: 700, maxWidth: W * 0.18
        });
      } else {
        text(feats[i], ip[0] - rad * 1.1, ip[1], {
          size: as, align: 'right', color: C.indigo, alpha: a * rvIn, weight: 700, maxWidth: W * 0.16
        });
      }
    }
    /* 行列ブロック */
    if (rvMat > 0.01) {
      mnsMatrixBlock(xs[1], (y0 + y1) / 2, bw, bh, a * rvMat, glow);
      text(narrow ? '巨大な行列' : '巨大な行列（何億もの数字）', xs[1], (y0 + y1) / 2 - bh / 2 - as * 1.4, {
        size: as, color: C.indigo, alpha: a * rvMat, weight: 700, maxWidth: W * 0.5
      });
    }
    /* 行列から出力へ */
    for (i = 0; i < 2; i++) {
      var op = outPts[i];
      inkPts([[xs[1] + bw / 2, lerp(inPts[0][1], inPts[2][1], (i + 0.5) / 2)], op], {
        color: i === 0 ? C.verm : C.ink, width: Math.max(1, 1.2 * f), jitter: 0.2,
        seed: 1610 + i, alpha: a * rvOut * 0.55
      });
      mnsDot(op[0], op[1], rad * (i === 0 ? 1.15 : 0.95), i === 0 ? C.verm : C.ink, a * rvOut);
      var label = i === 0 ? '猫' : '犬';
      text(label, op[0], op[1] - rad * 1.55, {
        size: mnsVal(), weight: 700, color: i === 0 ? C.verm : C.ink, alpha: a * rvOut, maxWidth: W * 0.2
      });
      text(i === 0 ? '94%' : '6%', op[0], op[1] + rad * 1.65, {
        size: mnsVal(), weight: 700, color: i === 0 ? C.verm : C.light, alpha: a * rvOut, maxWidth: W * 0.2
      });
    }
    if (rvCat > 0.01) {
      ctx.save();
      ctx.globalAlpha = a * rvCat * 0.9;
      ctx.strokeStyle = C.verm;
      ctx.lineWidth = Math.max(2, 2.4 * f);
      ctx.beginPath();
      ctx.arc(outPts[0][0], outPts[0][1], rad * 1.7, 0, MNS_TAU);
      ctx.stroke();
      ctx.restore();
      text(narrow ? '猫 94% と判定' : '写真の数字 × 行列 → 猫 94% と判定',
        W * 0.5, H * (narrow ? 0.885 : 0.90), {
          size: mnsVal(), weight: 700, color: C.verm, alpha: a * rvCat, maxWidth: W * 0.94
        });
    }

    mnsTop([narrow ? '写真の数字 → 行列 → 猫か犬か'
      : '写真の数字に、巨大な行列を何層も掛け合わせて「猫か犬か」を計算'],
      a * mnsCue(p, 0.24, 0.6), Math.max(hb + mnsVal() * 0.5, H * (narrow ? 0.215 : 0.17)));
    if (!narrow) {
      mnsCaption(['写真の特徴の数字を、巨大な行列に通すと「猫か犬か」の点数が出る'], a * 0.9);
    }
  }

  /* 学習：正解とのズレを逆に戻して、表の数字を書き換える */
  function mns4LearnDraw(a, p) {
    var narrow = W < 620;
    var as = mnsAxis(), f = fx();
    var hb = mnsHead('学習 ＝ ズレを小さくするように表を直す', a * 0.95, H * (narrow ? 0.04 : 0.055));
    var rvMat = mnsCue(p, 0.02, 0.24);
    var rvErr = mnsCue(p, 0.16, 0.46);
    var rvAdj = mnsCue(p, 0.42, 0.72);
    var rvUp = mnsCue(p, 0.66, 0.94);

    /* ズレを小さくする向きへ、表の数字が少しずつ書き換わる */
    var sh = 0.16 * easeInOutCubic(rvAdj);
    var vals = [
      [mnsF2(0.62 + sh), mnsF2(-0.31 + sh * 0.5)],
      [mnsF2(0.18 - sh * 0.5), mnsF2(0.87 + sh)]
    ];

    var r = Math.max(22, Math.min(W * (narrow ? 0.115 : 0.072), H * 0.085));
    var mx = narrow ? W * 0.5 : W * 0.24;
    var my = narrow ? H * 0.395 : H * 0.52;
    var jx = narrow ? W * 0.5 : W * 0.72;
    var jy = narrow ? H * 0.655 : H * 0.52;
    var mh = mnsMatrix(mx, my, vals, a * rvMat, {
      size: narrow ? Math.max(12, Math.min(18, W * 0.042)) : Math.max(15, Math.min(21, W * 0.016)),
      seed: 1710,
      hi: function (rr, cc) {
        return (rvAdj > 0.02 && rvAdj < 0.99 && ((rr === 0 && cc === 0) || (rr === 1 && cc === 1)))
          ? C.verm : null;
      }
    });
    text('行列（表の数字）', mx, my + mh / 2 + as * (narrow ? 1.3 : 1.6), {
      size: as, color: C.light, alpha: a * rvMat, maxWidth: W * (narrow ? 0.8 : 0.32)
    });
    text('数字を少しずつ書き換え', mx, my + mh / 2 + as * 3.2, {
      size: as, weight: 700, color: C.verm, alpha: a * rvAdj, maxWidth: W * (narrow ? 0.8 : 0.32)
    });

    /* 行列 → 判定（推論の流れ） */
    if (narrow) {
      lineWithArrow(W * 0.5, H * 0.485, W * 0.5, jy - r - as * 0.7, C.indigo,
        Math.max(1.2, 1.5 * f), a * rvMat * 0.9);
      text('×行列', W * 0.5 + as * 1.2, H * 0.515, {
        size: as, align: 'left', color: C.indigo, alpha: a * rvMat, maxWidth: W * 0.32
      });
    } else {
      lineWithArrow(W * 0.40, my, jx - r - as * 0.9, my, C.indigo,
        Math.max(1.3, 1.7 * f), a * rvMat * 0.9);
      text('×行列', (W * 0.40 + jx - r) / 2, my - as * 1.4, {
        size: as, color: C.indigo, alpha: a * rvMat, maxWidth: W * 0.2
      });
    }

    /* 判定の円（学習で 58% → 94% へ上がる） */
    var jA = a * mnsCue(p, 0.24, 0.50);
    var pct = Math.round(58 + 36 * rvUp);
    if (jA > 0.01) {
      ctx.save();
      ctx.globalAlpha = jA * 0.96;
      ctx.fillStyle = '#FBF9F2';
      ctx.strokeStyle = C.verm;
      ctx.lineWidth = Math.max(1.4, 1.9 * f);
      ctx.beginPath();
      ctx.arc(jx, jy, r, 0, MNS_TAU);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      text('猫', jx, jy - as * 0.85, {
        size: mnsVal(), weight: 700, color: C.verm, alpha: jA, maxWidth: r * 1.5
      });
      text(pct + '%', jx, jy + as * 0.95, {
        size: mnsVal(), weight: 700, color: rvUp > 0.5 ? C.verm : C.ink, alpha: jA,
        maxWidth: r * 1.5
      });
      text('正解：猫', jx + r + as * 0.7, jy - as * 0.6, {
        size: as, align: 'left', weight: 700, color: C.ink, alpha: jA,
        maxWidth: narrow ? W * 0.28 : W * 0.18
      });
      if (!narrow) {
        text('AIの判定', jx, jy + r + as * 1.35, {
          size: as, color: C.light, alpha: jA, maxWidth: W * 0.24
        });
      }
    }

    /* 誤差（正解とのズレ）が逆向きに戻り、表の数字を直す */
    var erA = a * rvErr * 0.95;
    if (erA > 0.01) {
      if (narrow) {
        mnsLinkDraw([W * 0.34, jy - r * 0.15], [W * 0.33, H * 0.44], erA, -W * 0.12,
          C.indigo, Math.max(1.2, 1.5 * f), 1720);
        text('ズレ', W * 0.115, H * 0.535, {
          size: as, weight: 700, color: C.indigo, alpha: erA, maxWidth: W * 0.18
        });
      } else {
        mnsLinkDraw([jx - as * 0.9, jy - r - as * 0.3], [mx + 50, my - mh * 0.5 - 8], erA,
          H * 0.085, C.indigo, Math.max(1.3, 1.7 * f), 1720);
        text('正解とのズレが戻る', (jx + mx) / 2, my - mh * 0.5 - H * 0.115, {
          size: mnsNote(), weight: 700, color: C.indigo, alpha: erA, maxWidth: W * 0.30
        });
      }
    }

    /* 精度が上がったことを示す */
    var imA = a * mnsCue(p, 0.66, 0.94);
    if (imA > 0.01) {
      text(narrow ? '正解に近づく：58% → 94%' : '同じ写真で、正解に近づく：判定 58% → 94%',
        W * 0.5, H * (narrow ? 0.80 : 0.86), {
          size: mnsVal(), weight: 700, color: C.verm, alpha: imA, maxWidth: W * 0.94
        });
    }

    mnsTop([narrow ? 'ズレを戻して、表の数字を直す'
      : '正解とのズレが小さくなる向きに、巨大な行列の数字を少しずつ書き直す'],
      a * mnsCue(p, 0.22, 0.58), Math.max(hb + mnsVal() * 0.5, H * (narrow ? 0.215 : 0.17)));
    mnsCaption(narrow ? ['表の数字を調整し続けること、それが学習']
      : ['何億もの数字を「正解に近づく向き」へ調整し続けること、それがAIの学習'], a * 0.9);
  }

  function mns4GPUDraw(a, p) {
    var narrow = W < 620;
    var as = mnsAxis(), f = fx();
    var hb = mnsHead('GPU ＝ 行列の並列計算の専門チップ', a * 0.95, H * (narrow ? 0.04 : 0.055));
    var rvAll = mnsCue(p, 0.08, 0.4);
    var pulse = 0.55 + 0.45 * Math.sin(clamp((p - 0.35) / 0.55, 0, 1) * Math.PI * 3);
    var rows = 4, cols = 4, i, j;
    var bw = Math.min(W * (narrow ? 0.48 : 0.34), H * (narrow ? 0.40 : 0.56));
    var x0 = W * 0.5 - bw / 2;
    var y0 = H * (narrow ? 0.48 : 0.52) - bw / 2;
    var cell = bw / cols;

    /* チップの外枠 */
    ctx.save();
    ctx.globalAlpha = a * 0.9;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = Math.max(1.3, 1.7 * f);
    roundRectPath(x0 - cell * 0.25, y0 - cell * 0.25, bw + cell * 0.5, bw + cell * 0.5, Math.min(10, bw * 0.05));
    ctx.stroke();
    ctx.restore();

    for (i = 0; i < rows; i++) {
      for (j = 0; j < cols; j++) {
        var cx = x0 + cell * (j + 0.5);
        var cy = y0 + cell * (i + 0.5);
        var glow = rvAll * (0.55 + 0.45 * pulse);
        ctx.save();
        ctx.globalAlpha = a * rvAll * (0.55 + 0.45 * glow);
        ctx.fillStyle = 'rgba(217,78,65,' + (0.10 + 0.16 * glow).toFixed(2) + ')';
        ctx.strokeStyle = C.verm;
        ctx.lineWidth = Math.max(1.1, (1.3 + 0.5 * glow) * f);
        var cs = cell * 0.62;
        roundRectPath(cx - cs / 2, cy - cs / 2, cs, cs, Math.min(5, cs * 0.18));
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        text('×', cx, cy, {
          size: Math.max(10, Math.min(cs * 0.8, mnsVal() * 1.2)), color: C.verm,
          alpha: a * rvAll, weight: 700
        });
      }
    }
    /* 一斉に同時、の下向き矢印 */
    if (rvAll > 0.2) {
      var arrA = a * clamp((rvAll - 0.2) / 0.5, 0, 1);
      for (j = 0; j < cols; j++) {
        var ax = x0 + cell * (j + 0.5);
        lineWithArrow(ax, y0 + bw + cell * 0.55, ax, y0 + bw + cell * 0.22, C.verm,
          Math.max(1.1, 1.4 * f), arrA * 0.85);
      }
    }

    text(narrow ? '16個の計算を一斉に' : '4×4＝16 個の計算を、すべて同時に', W * 0.5, H * (narrow ? 0.88 : 0.90), {
      size: mnsVal(), weight: 700, color: C.verm, alpha: a, maxWidth: W * 0.94
    });

    mnsTop([narrow ? '何百万もの点を一斉計算' : '何百万もの点の色を一斉に計算するために生まれたチップ'],
      a * mnsCue(p, 0.12, 0.45), Math.max(hb + mnsVal() * 0.5, H * (narrow ? 0.215 : 0.17)));
    if (!narrow) {
      mnsCaption(['ゲームの画面づくりの技術が、そのままAIの行列計算を爆発させた'], a * 0.9);
    }
  }

  function mns4Draw(a) {
    if (a <= 0.01) return;
    var step = S.mns4Step | 0;
    var p = S.mns4P || 0;
    if (step === 0) mns4AIDraw(a, p);
    else if (step === 1) mns4LearnDraw(a, p);
    else mns4GPUDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 5：まとめ                                                     */
  /* ================================================================== */
  function mns5Enter(step) {
    mnsEnter(5);
    mns5Reset();
    S.mns5Step = step;
    S.mns5P = 0;
  }
  function mns5Tick(step, ms) {
    S.mns5Step = step;
    S.mns5P = clamp(ms / (T5_DUR[step] || 8000), 0, 1);
  }

  function mns5RecapDraw(a, p) {
    var narrow = W < 620;
    var hb = mnsHead('3つの場面、1つの道具', a * 0.95, H * (narrow ? 0.04 : 0.055));
    var i;
    var titles = ['3Dゲーム', '検索エンジン', '生成AI・GPU'];
    var subs = ['形を一瞬で動かす', '大事な記事を見つける', '巨大な計算を並列で'];
    if (narrow) {
      var cw = W * 0.86, chh = H * 0.15, gap = H * 0.03;
      var y0 = Math.max(hb + H * 0.02, H * 0.235);
      for (i = 0; i < 3; i++) {
        mnsCard(W * 0.07, y0 + i * (chh + gap), cw, chh, titles[i], subs[i], i,
          a * mnsCue(p, 0.10 + i * 0.16, 0.34 + i * 0.16), narrow);
      }
    } else {
      var gapX = W * 0.018;
      var cardW = (W * 0.88 - gapX * 2) / 3;
      var cardH = H * 0.34;
      var cy0 = Math.max(hb + H * 0.04, H * 0.30);
      for (i = 0; i < 3; i++) {
        mnsCard(W * 0.06 + i * (cardW + gapX), cy0, cardW, cardH, titles[i], subs[i], i,
          a * mnsCue(p, 0.10 + i * 0.16, 0.34 + i * 0.16), narrow);
      }
    }
    mnsCaption(['すべて、大量の計算をひとまとめにする行列の力'], a * 0.9);
  }

  function mns5CloseDraw(a, p) {
    var narrow = W < 620;
    var as = mnsAxis(), f = fx();
    var hb = mnsHead('行列 ＝ 大量の計算の一括処理マシン', a * 0.95, H * (narrow ? 0.04 : 0.055));
    var cx = W * 0.5, cy = H * (narrow ? 0.35 : 0.40);
    var mcA = a * mnsCue(p, 0.04, 0.32);
    var mh = mnsMatrix(cx, cy, [['a', 'b'], ['c', 'd']], mcA, {
      size: narrow ? Math.max(15, Math.min(22, W * 0.052)) : Math.max(20, Math.min(34, W * 0.026)),
      seed: 1700, hi: function (r, c) { return c === 0 ? C.indigo : C.verm; }
    });
    text('行列（表）', cx, cy + mh / 2 + as * 1.2, {
      size: as, color: C.light, alpha: mcA, maxWidth: W * 0.4
    });

    /* 3つの行き先へ矢印 */
    var labels = ['3Dを動かす', '大事な記事を探す', 'AI・GPU'];
    var anchorY = narrow ? H * 0.72 : H * 0.70;
    var xs = [W * 0.18, W * 0.50, W * 0.82];
    var i;
    for (i = 0; i < 3; i++) {
      var rv = a * mnsCue(p, 0.34 + i * 0.10, 0.60 + i * 0.10);
      if (rv <= 0.01) continue;
      lineWithArrow(cx + (i - 1) * W * 0.06, cy + mh / 2 + as * 1.6, xs[i], anchorY - as * 1.3,
        i === 2 ? C.verm : C.indigo, Math.max(1.2, 1.5 * f), rv * 0.8);
      text(labels[i], xs[i], anchorY, {
        size: mnsVal(), weight: 700, color: i === 2 ? C.verm : C.indigo, alpha: rv, maxWidth: W * 0.30
      });
    }

    text(narrow ? 'たくさんの計算を、ひとまとめに。' : 'たくさんの計算を、ひとまとめに一気に動かす。',
      W * 0.5, H * (narrow ? 0.82 : 0.90), {
        size: mnsVal(), weight: 700, alpha: a * mnsCue(p, 0.6, 0.88), maxWidth: W * 0.94
      });
    if (!narrow) {
      mnsCaption(['詳しい計算の仕方は、これから学べば大丈夫'], a * 0.9);
    }
  }

  function mns5Draw(a) {
    if (a <= 0.01) return;
    var step = S.mns5Step | 0;
    var p = S.mns5P || 0;
    if (step === 0) mns5RecapDraw(a, p);
    else mns5CloseDraw(a, p);
  }

  /* ================================================================== */
  /* 体験（mns_tr / mns_pr）の状態とプロンプト                            */
  /* ================================================================== */
  function mnsSetTR(v) {
    S.mnsTR = clamp(Math.round(v), 0, 12);
    if (nValue) nValue.textContent = String(S.mnsTR);
  }
  function mnsSetIter(v) {
    S.mnsIter = clamp(Math.round(v), 0, 12);
    if (nValue) nValue.textContent = String(S.mnsIter);
  }

  function mnsTRText() {
    var th = mnsThetaFromTR(S.mnsTR | 0);
    var k = mnsShearFromTR(S.mnsTR | 0);
    return '回転 ' + Math.round(th / MNS_DEG) + '° ／ せん断 ' + mnsF2(k);
  }
  function mnsPRText() {
    var pv = mnsPR(S.mnsIter | 0);
    return (S.mnsIter | 0) + '回 ／ ' + MNS_NAMES.map(function (n, i) {
      return n + ' ' + mnsPct(pv[i]);
    }).join(' ');
  }

  function mnsPromptText() {
    var k = promptKind();
    if (k === 'mns_tr') return mnsTRText();
    if (k === 'mns_pr') return mnsPRText();
    return '';
  }

  function mnsSyncReadout() {
    if (!readoutEl) return;
    var want = mnsPromptText();
    if (!want) return;
    if (readoutEl.textContent !== want) readoutEl.textContent = want;
  }

  var MNS_PROMPTS = {
    mns_tr: {
      title: '行列の数字を動かしてみよう',
      hint: 'スライダー（または ← → キー）で値を変えると、表の数字が変わり、格子と家が回りながら傾きます。回転が45°になる位置を探してみましょう。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: 'ななめ具合',
        min: 0, max: 12, step: 1,
        get: function () { return S.mnsTR | 0; },
        set: function (v) { mnsSetTR(v); },
        format: function (v) { return String(Math.round(v)); },
        valueText: function () { return mnsTRText(); }
      },
      onShow: function () { if (nValue) nValue.textContent = String(S.mnsTR | 0); },
      readout: function () { mnsSyncReadout(); }
    },
    mns_pr: {
      title: 'かけ算の回数を増やしてみよう',
      hint: 'スライダー（または ← → キー）で回数を増やすと、4ページの重要度が動きながら、やがて一定の割合へ落ち着きます。Cがいちばん人気になる様子を見てみましょう。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: 'くり返す回数',
        min: 0, max: 12, step: 1,
        get: function () { return S.mnsIter | 0; },
        set: function (v) { mnsSetIter(v); },
        format: function (v) { return String(Math.round(v)); },
        valueText: function () { return mnsPRText(); }
      },
      onShow: function () { if (nValue) nValue.textContent = String(S.mnsIter | 0); },
      readout: function () { mnsSyncReadout(); }
    }
  };

  /* ================================================================== */
  /* 14ステップ                                                          */
  /* ================================================================== */
  var STEPS_MATNET_STD = [
    /* ---- Scene 1：行列ってざっくり何？ ---- */
    {
      id: 'mns1-def', unit: 'matnet_std', scene: 1, dur: 9500, voiceAt: 0.25,
      speech: '行列は、ざっくり言うと『たくさんの数字を縦と横の表にまとめて、何万ものデータや形をたった一回のかけ算でいっせいに動かす』ための道具です。',
      enter: function () { mns1Enter(0); },
      tick: function (p, ms) { mns1Tick(0, ms); }
    },
    {
      id: 'mns1-why', unit: 'matnet_std', scene: 1, dur: 9000, voiceAt: 0.25,
      speech: '点やデータを一個ずつ手で計算していたら日が暮れてしまいますが、表の形にひとまとめにしておけば、コンピュータが何万回ぶんの計算を一度にこなせるんです。',
      enter: function () { mns1Enter(1); },
      tick: function (p, ms) { mns1Tick(1, ms); }
    },
    {
      id: 'mns1-bridge', unit: 'matnet_std', scene: 1, dur: 7500, voiceAt: 0.25,
      speech: '難しい掛け算の手順は今は覚えなくて大丈夫。『大量の数字をまとめて一気に変換するマシン』とだけ知っていれば、行列のすごい活躍が見えてきます。',
      enter: function () { mns1Enter(2); },
      tick: function (p, ms) { mns1Tick(2, ms); }
    },
    /* ---- Scene 2：3Dゲームの世界を一瞬で動かす ---- */
    {
      id: 'mns2-3d', unit: 'matnet_std', scene: 2, dur: 10000, voiceAt: 0.25,
      speech: '3Dゲームのキャラクターや背景は何万もの点の集まりです。行列を一回掛けるだけで、拡大も回転も、カメラから見た立体を平らな画面へ映す処理も全部まとめて動かせるんです。',
      enter: function () { mns2Enter(0); },
      tick: function (p, ms) { mns2Tick(0, ms); }
    },
    {
      id: 'mns2-play', unit: 'matnet_std', scene: 2, dur: 8000, voiceAt: 0.25,
      interactive: true, interactiveKind: 'mns_tr',
      speech: '行列の数字をスライダーで動かして、たった一つの表で図形全体がいっせいに傾いたり回転したりする様子を確かめてみましょう。',
      enter: function () { mns2Enter(1); },
      tick: function (p, ms) { mns2Tick(1, ms); }
    },
    {
      id: 'mns2-comp', unit: 'matnet_std', scene: 2, dur: 9000, voiceAt: 0.25,
      speech: '拡大してから回して移動する、といった何段階もの操作もあらかじめ一つの行列にまとめておけるから、ゲームの画面が毎秒何十回も滑らかに動くんです。',
      enter: function () { mns2Enter(2); },
      tick: function (p, ms) { mns2Tick(2, ms); }
    },
    /* ---- Scene 3：ウェブのつながりを表にして大事な記事を見つける ---- */
    {
      id: 'mns3-net', unit: 'matnet_std', scene: 3, dur: 11500, voiceAt: 0.25,
      speech: '行列が動かせるのは図形だけではありません。たくさんのウェブページがどの記事へリンクを張っているかというつながりも表にできます。たとえばページAから二か所へリンクが分かれていれば人気を半分ずつの〇・五と書き、つながりがなければゼロと書くんです。',
      enter: function () { mns3Enter(0); },
      tick: function (p, ms) { mns3Tick(0, ms); }
    },
    {
      id: 'mns3-pr', unit: 'matnet_std', scene: 3, dur: 10000, voiceAt: 0.25,
      speech: '各ページが持つ人気を、リンク先へこの行列で配り直す計算をくり返すと、たくさんのリンクが集まる本当に大事なページの点数が自然と浮かび上がります。これが検索エンジンの順位づけの土台なんです。',
      enter: function () { mns3Enter(1); },
      tick: function (p, ms) { mns3Tick(1, ms); }
    },
    {
      id: 'mns3-play', unit: 'matnet_std', scene: 3, dur: 8000, voiceAt: 0.25,
      interactive: true, interactiveKind: 'mns_pr',
      speech: '行列を掛ける回数を増やして、四つのページの重要度が一定の数へ落ち着いていく様子を確かめてみましょう。',
      enter: function () { mns3Enter(2); },
      tick: function (p, ms) { mns3Tick(2, ms); }
    },
    /* ---- Scene 4：生成AIとGPUの心臓部も巨大な行列 ---- */
    {
      id: 'mns4-ai', unit: 'matnet_std', scene: 4, dur: 10000, voiceAt: 0.25,
      speech: '話題の画像認識AIや生成AIの頭脳も行列そのものです。写真の特徴の数字に、巨大な行列を何層も掛け合わせて足し合わせることで、「猫か犬か」の判定点数や次の言葉を一気に計算しています。',
      enter: function () { mns4Enter(0); },
      tick: function (p, ms) { mns4Tick(0, ms); }
    },
    {
      id: 'mns4-learn', unit: 'matnet_std', scene: 4, dur: 9500, voiceAt: 0.25,
      speech: '最初は見分けられないAIも、猫の写真をたくさん見せて「正解とのズレ」が小さくなるように、この行列の数字を少しずつ書き直していきます。表の数字を調整し続けること、それがAIの学習なんです。',
      enter: function () { mns4Enter(1); },
      tick: function (p, ms) { mns4Tick(1, ms); }
    },
    {
      id: 'mns4-gpu', unit: 'matnet_std', scene: 4, dur: 9500, voiceAt: 0.25,
      speech: 'もともとゲームの画面の何百万もの点の色を一斉に計算するために作られたチップがGPUです。この仕組みが巨大な行列を一気に掛けるAIの計算にぴったりはまり、今のAI革命が起きたんです。',
      enter: function () { mns4Enter(2); },
      tick: function (p, ms) { mns4Tick(2, ms); }
    },
    /* ---- Scene 5：まとめ ---- */
    {
      id: 'mns5-recap', unit: 'matnet_std', scene: 5, dur: 9000, voiceAt: 0.25,
      speech: '3Dゲームの世界を動かすことも、検索エンジンが大事な記事を見つけることも、生成AIとGPUが動くことも。すべて大量の計算をひとまとめにする行列の力でした。',
      enter: function () { mns5Enter(0); },
      tick: function (p, ms) { mns5Tick(0, ms); }
    },
    {
      id: 'mns5-close', unit: 'matnet_std', scene: 5, dur: 7500, voiceAt: 0.25,
      speech: '詳しい計算の仕方はこれから学べば大丈夫。行列は、デジタルとAIの時代を裏で支える最強の一括処理マシンです。',
      enter: function () { mns5Enter(1); },
      tick: function (p, ms) { mns5Tick(1, ms); }
    }
  ];

  /* ================================================================== */
  /* 高校数学メモ（シーンごとに平易なひとこと）                            */
  /* ================================================================== */
  var MNS_MATH_NOTES = {
    1: {
      title: '行列は数字の表',
      eqs: 'A = [[a, b], [c, d]]\n(x, y) ↦ (a x + b y, c x + d y)\n1回の掛け算で、点をまとめて変換',
      body: '2×2 の4つの数字が、平面の点をどこへ動かすかを決めます。表にまとめておけば、何万個の点でも同じ計算を一斉に適用できます。'
    },
    2: {
      title: '回転・拡大と3D',
      eqs: '回転 R(θ) = [[cos θ, −sin θ], [sin θ, cos θ]]\n拡大 [[s, 0], [0, s]]\n3Dでは 4×4 行列で回転・拡大・移動までまとめる',
      body: '拡大や回転は行列のかけ算で表せます。何段階の操作も先に1つの行列へ合成しておけば、点は1回のかけ算で最終位置へ飛びます。'
    },
    3: {
      title: 'つながりとページランク',
      eqs: 'M：リンクの割合を並べた行列（各列の合計は1）\np(k+1) = M p(k) をくり返す\n落ち着いた p が各ページの重要度',
      body: 'リンクのつながりをそのまま行列にして、人気を配り直す計算をくり返すと、大事なページの点数が自然と決まります。'
    },
    4: {
      title: 'AIとGPUは行列計算',
      eqs: 'y = W₂ (W₁ x + b₁) + b₂\n巨大な行列積を、何千ものコアで同時に計算\nGPU は並列計算の専門チップ',
      body: 'ニューラルネットワークは行列とベクトルのかけ算の積み重ねです。GPUはこの計算を一斉にこなすため、AIの学習と実行を支えています。'
    },
    5: {
      title: 'まとめ：一括処理の力',
      eqs: '1回の掛け算 ＝ 何万もの計算\n変換・つながり・AI に共通する道具\nまずは「一括で動かすマシン」と理解',
      body: '行列は、たくさんの数字をまとめて一気に変換する道具です。図形・検索・AIのどれも、この同じ仕組みの上に成り立っています。'
    }
  };

  /* ================================================================== */
  /* ミッション（体験のお題）                                             */
  /* ================================================================== */
  var MNS_MISSION_GOALS = {
    mns_tr: {
      goal: 'お題：つまみを動かして、回転がちょうど45°になる位置を探そう',
      clearText: 'クリア！回転45°で、図形がななめに傾きながら回った！',
      check: function () {
        return Math.abs((S.mnsTR | 0) - 6) <= 0;
      }
    },
    mns_pr: {
      goal: 'お題：くり返す回数を増やして、いちばん人気のページCが40%を超えるのを確かめよう',
      clearText: 'クリア！Cがいちばん人気で、40%を超えた！',
      check: function () {
        return mnsPR(S.mnsIter | 0)[2] > 0.40;
      }
    }
  };

  /* ================================================================== */
  /* 登録                                                                */
  /* ================================================================== */
  mnsResetAll();

  registerExternalUnit({
    key: 'matnet_std',
    order: 16,
    hiddenCard: true,
    title: '行列 — 何万もの計算を「表1つ」で一斉に動かす道具',
    short: '行列・網',
    sub: '— 数字の表で形やAIを一気に計算する',
    sceneTitles: {
      1: '行列ってざっくり何？',
      2: '3Dゲームの世界を一瞬で動かす',
      3: 'ウェブのつながりを表にして大事な記事を見つける',
      4: '生成AIとGPUの心臓部も巨大な行列',
      5: 'まとめ：大量の計算をひとまとめにする力'
    },
    total: 5,
    endTitle: '大量の計算を、ひとまとめに動かす力',
    endText: '3Dゲームの世界を動かすことも、検索エンジンが大事な記事を見つけることも、生成AIとGPUが動くことも。すべて大量の計算をひとまとめにする行列の力でした。',
    canvasLabel: '紙に描いた手描き風のアニメーション。2×2の数字の表が点や図形を一斉に変換する様子、1個ずつ計算と表で一斉計算の比較、3Dゲーム・検索・AIの3枚カード、回転する立体メッシュと平らな画面への投影、格子と家が表の数字で傾き回転する体験、3つの操作を1つの行列にまとめる図、4ページのリンク図とつながり行列と数字の書き方の例、ページランクの反復による重要度の棒グラフ、巨大な行列を通るAIの判定、正解とのズレを戻して表の数字を書き換える学習、GPUの並列コア、まとめの3枚カードを5つのシーンで表示します。',
    /* 厳密版（matnet）の事例図鑑アイコンをそのまま使う。未登録なら null */
    exGlyph: function (a, b, c, d, e) {
      return UNITS.matnet && UNITS.matnet.exGlyph ? UNITS.matnet.exGlyph(a, b, c, d, e) : null;
    },
    steps: STEPS_MATNET_STD,
    audioMs: STD_AUDIO_MS,
    prompts: MNS_PROMPTS,
    mathNotes: MNS_MATH_NOTES,
    missionGoals: MNS_MISSION_GOALS,
    draw: function () {
      if (S.mns1A > 0.01) mns1Draw(S.mns1A);
      if (S.mns2A > 0.01) mns2Draw(S.mns2A);
      if (S.mns3A > 0.01) mns3Draw(S.mns3A);
      if (S.mns4A > 0.01) mns4Draw(S.mns4A);
      if (S.mns5A > 0.01) mns5Draw(S.mns5A);
    },
    resetState: function () { mnsResetAll(); },
    resetStep: function (st) { mnsResetStep(st); },
    alphas: [
      ['mns1A', 'mns1AT'], ['mns2A', 'mns2AT'], ['mns3A', 'mns3AT'],
      ['mns4A', 'mns4AT'], ['mns5A', 'mns5AT']
    ]
  });
}());
