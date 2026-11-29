/* ================================================================== */
/* 単元16「行列とネットワーク — 変換とつながりを一気に解く」            */
/*   src/units/matnet.js                                               */
/*   build.mjs が template.html の IIFE 内（registerExternalUnit の位置）*/
/*   へ結合する独立した断片。外側とは registerExternalUnit だけでつながる。*/
/*   数値モデル・セリフ・dur / voiceAt は 16_ai.md（設計書）を正とする。  */
/* ================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------ */
  /* 音声の実測長（round(ファイルサイズ / 12) - 60 ms）                    */
  /*   audio/nemo/mn*.mp3 のサイズから算出。作り直したらここを更新する。   */
  /* ------------------------------------------------------------------ */
  var MN_AUDIO = {
    'mn1-table': 12120, 'mn1-trans': 19728, 'mn1-mult': 13392,
    'mn2-det': 12264, 'mn2-play': 9360, 'mn2-3d': 10752, 'mn2-inverse': 18552,
    'mn3-graph': 19320, 'mn3-dijk': 20952, 'mn3-shortest-why': 10632, 'mn3-play': 6600,
    'mn4-adj': 17520, 'mn4-pr': 16224, 'mn4-power': 8160, 'mn4-play': 7464,
    'mn5-nn': 23040, 'mn5-learn': 13008, 'mn5-gpu': 14640,
    'mn6-recap': 13680, 'mn6-kinds-1': 19848, 'mn6-kinds-2': 11856,
    'mn6-many': 29352, 'mn6-close': 12720
  };

  /* 各ステップの設計尺（tick の進み具合を ms から決めるための定数） */
  var MN1_DUR = [12700, 20300, 14000];
  var MN2_DUR = [12900, 10000, 19200, 11400];
  var MN3_DUR = [19900, 21600, 11200, 7200];
  var MN4_DUR = [18100, 16800, 8100, 8800];
  var MN5_DUR = [23600, 13600, 15200];
  var TAU2 = Math.PI * 2;

  /* ------------------------------------------------------------------ */
  /* 小道具（手描き風の共通部品）                                          */
  /* ------------------------------------------------------------------ */
  function mnF() { return fx(); }
  /* 文字サイズ（動画で読める大きさを優先。狭幅でも下限を守る）
     - 軸ラベル・注記 : 1280 で 11px 以上 / 狭幅 9.5px 以上
     - 数値・式       : 1280 で 14px 以上 / 狭幅 11px 以上
     - 見出し・結論   : 1280 で 16px 以上（狭幅は入る範囲で最大化） */
  function mnAxisSize() { return Math.max(9.5, 9.7 * mnF()); }
  function mnNumSize() { return Math.max(11, 11.9 * mnF()); }
  function mnHeadSize(txt) {
    var base = Math.max(12, 13.6 * mnF());
    if (!txt) return base;
    var fit = (W * 0.94) / Math.max(1, String(txt).length) * 0.96;
    return Math.max(11.5, Math.min(16, Math.min(base + 4, fit)));
  }
  function mnLineW() { return Math.max(1.3, 1.45 * mnF()); }
  function mnRight() { return W - (W < 620 ? 54 : 58); }
  function mnCue(p, a, b) { return clamp((p - a) / ((b - a) || 1), 0, 1); }
  function mnF2(v) { return (Math.round(v * 100) / 100).toFixed(2); }
  function mnF1(v) { return (Math.round(v * 10) / 10).toFixed(1); }
  function mnInf(v) { return v == null ? '\u221E' : String(v); }

  /* 見出し（広い画面は1行、狭幅は渡した行に分ける） */
  function mnHeading(lines, alpha, yTop) {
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

  /* 行を重ねて描く（行間は文字サイズから決める） */
  function mnStack(items, alpha, yTop) {
    var y = yTop == null ? H * 0.10 : yTop;
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      var s = it.size == null ? mnNumSize() : it.size;
      text(it.text, W / 2, y + s * 0.62, {
        size: s, weight: it.weight || 700, color: it.color || C.ink,
        alpha: alpha * (it.alpha == null ? 1 : it.alpha), maxWidth: W * 0.94
      });
      y += s * 1.5;
    }
    return y;
  }
  function mnValueStrip(lines, alpha, yTop) {
    var items = [], i;
    for (i = 0; i < lines.length; i++) {
      items.push(typeof lines[i] === 'string' ? { text: lines[i] } : lines[i]);
    }
    return mnStack(items, alpha, yTop);
  }

  /* 図の下の注記 */
  function mnCaption(lines, alpha, color) {
    var s = mnNumSize();
    var y = H * 0.90 - (lines.length - 1) * s * 1.5;
    for (var i = 0; i < lines.length; i++) {
      text(lines[i], W / 2, y + i * s * 1.5, {
        size: s, alpha: alpha, color: color || C.ink, maxWidth: W * 0.94
      });
    }
  }

  /* ------------------------------------------------------------------ */
  /* 行列・平面の部品                                                     */
  /* ------------------------------------------------------------------ */
  /* M = [a, b, c, d]。単位ベクトル (x, y) を行列で写して画面座標へ */
  function mnTP(M, x, y, g) {
    return [g.ox + (M[0] * x + M[1] * y) * g.unit, g.oy - (M[2] * x + M[3] * y) * g.unit];
  }

  /* 行列のカッコと数値。vals は文字列の2次元配列 */
  function mnMatrixAt(cx, cy, vals, alpha, opt) {
    opt = opt || {};
    var rows = vals.length, cols = vals[0].length;
    var fs = opt.size || Math.max(12, Math.min(19, W * 0.015));
    /* 数値の実幅から列間とカッコの幅を決める（マイナス記号や小数で詰まらない） */
    var widest = fs;
    ctx.save();
    ctx.font = '700 ' + fs + 'px ' + FONT;
    for (var m1 = 0; m1 < rows; m1++) {
      for (var m2 = 0; m2 < cols; m2++) {
        widest = Math.max(widest, ctx.measureText(String(vals[m1][m2])).width);
      }
    }
    ctx.restore();
    var cg = opt.colGap || Math.max(fs * 2.05, widest + fs * 0.75);
    var rg = opt.rowGap || fs * 1.62;
    var w = cg * (cols - 1) + Math.max(fs * 1.7, widest + fs * 0.95);
    var h = rg * (rows - 1) + fs * 1.35;
    var x0 = cx - w / 2, x1 = cx + w / 2;
    var y0 = cy - h / 2, y1 = cy + h / 2;
    var bk = Math.max(3.5, fs * 0.44);
    var lw = Math.max(1.2, 1.5 * mnF());
    if (alpha <= 0.01) return h;
    inkPts([[x0 + bk, y0], [x0, y0], [x0, y1], [x0 + bk, y1]], {
      color: opt.color || C.ink, width: lw, jitter: 0.18, seed: opt.seed || 801, alpha: alpha
    });
    inkPts([[x1 - bk, y0], [x1, y0], [x1, y1], [x1 - bk, y1]], {
      color: opt.color || C.ink, width: lw, jitter: 0.18, seed: (opt.seed || 801) + 1, alpha: alpha
    });
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        var col = opt.color || C.ink;
        if (opt.hi) col = opt.hi(r, c) || col;
        text(String(vals[r][c]),
          cx + (c - (cols - 1) / 2) * cg,
          cy + (r - (rows - 1) / 2) * rg, {
            size: fs, weight: 700, color: col, alpha: alpha, maxWidth: cg * 0.98
          });
      }
    }
    return h;
  }

  /* 単位格子の変形（行列 M で写した格子線。はみ出しは枠で切る） */
  function mnGrid(g, M, alpha, k) {
    if (alpha <= 0.01) return;
    var i, p0, p1, seg, lim = k == null ? 3 : k;
    var lw = Math.max(1, 1.18 * mnF());
    var box = {
      x0: W * 0.025, x1: mnRight(),
      yT: H * (g.narrow ? 0.28 : 0.15), yB: H * 0.93
    };
    for (i = -lim; i <= lim; i++) {
      p0 = mnTP(M, i, -lim, g); p1 = mnTP(M, i, lim, g);
      seg = clipSegment(p0[0], p0[1], p1[0], p1[1], box);
      if (seg) inkPts(seg, { color: C.light, width: lw, jitter: 0.2, seed: 810 + i, alpha: alpha * 0.52 });
      p0 = mnTP(M, -lim, i, g); p1 = mnTP(M, lim, i, g);
      seg = clipSegment(p0[0], p0[1], p1[0], p1[1], box);
      if (seg) inkPts(seg, { color: C.light, width: lw, jitter: 0.2, seed: 830 + i, alpha: alpha * 0.52 });
    }
  }

  /* 家のシルエット（単位上の形を行列で写す） */
  function mnHouse(g, M, alpha, seed) {
    if (alpha <= 0.01) return;
    var base = [[0, 0], [0, 0.62], [0.5, 1.0], [1, 0.62], [1, 0]];
    var pts = [], i;
    for (i = 0; i < base.length; i++) pts.push(mnTP(M, base[i][0], base[i][1], g));
    inkPts(pts, {
      color: C.ink, width: Math.max(1.5, 1.9 * mnF()), jitter: 0.3, seed: seed || 841, alpha: alpha
    });
    /* ドア */
    var dr = [mnTP(M, 0.38, 0, g), mnTP(M, 0.38, 0.34, g), mnTP(M, 0.62, 0.34, g), mnTP(M, 0.62, 0, g)];
    inkPts(dr, { color: C.verm, width: Math.max(1.2, 1.5 * mnF()), jitter: 0.2, seed: (seed || 841) + 1, alpha: alpha });
    /* 窓 */
    var wn = [mnTP(M, 0.14, 0.44, g), mnTP(M, 0.14, 0.62, g), mnTP(M, 0.32, 0.62, g), mnTP(M, 0.32, 0.44, g), mnTP(M, 0.14, 0.44, g)];
    inkPts(wn, { color: C.indigo, width: Math.max(1, 1.2 * mnF()), jitter: 0.2, seed: (seed || 841) + 2, alpha: alpha * 0.85 });
  }

  /* 単位正方形（面積の目印） */
  function mnSquare(M, g, alpha, verm) {
    var q = [mnTP(M, 0, 0, g), mnTP(M, 1, 0, g), mnTP(M, 1, 1, g), mnTP(M, 0, 1, g)];
    hatchPoly(q, { alpha: alpha, verm: !!verm, stroke: verm ? C.verm : C.indigo, width: 1.2, seed: 851 });
    inkPts([q[0], q[1], q[2], q[3], q[0]], {
      color: verm ? C.verm : C.indigo, width: Math.max(1.3, 1.6 * mnF()), jitter: 0.22, seed: 852, alpha: alpha
    });
  }

  /* 基底ベクトル e1 -> (a, c)（藍） と e2 -> (b, d)（朱） */
  function mnBasis(g, M, alpha) {
    if (alpha <= 0.01) return;
    var o = mnTP(M, 0, 0, g), p1 = mnTP(M, 1, 0, g), p2 = mnTP(M, 0, 1, g);
    lineWithArrow(o[0], o[1], p1[0], p1[1], C.indigo, Math.max(1.4, 1.8 * mnF()), alpha);
    lineWithArrow(o[0], o[1], p2[0], p2[1], C.verm, Math.max(1.4, 1.8 * mnF()), alpha);
  }

  /* 曲線（Catmull-Rom でなめらかに補間した点列） */
  function mnSpline(pts, N) {
    var out = [], i, j, n = pts.length;
    if (n < 2) return pts.slice();
    function pp(i2) { return pts[Math.max(0, Math.min(n - 1, i2))]; }
    for (i = 0; i < n - 1; i++) {
      for (j = 0; j < N; j++) {
        var t = j / N, t2 = t * t, t3 = t2 * t;
        var p0 = pp(i - 1), p1 = pp(i), p2 = pp(i + 1), p3 = pp(i + 2);
        out.push([
          0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t +
            (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 +
            (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
          0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t +
            (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 +
            (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)
        ]);
      }
    }
    out.push(pts[n - 1]);
    return out;
  }

  /* ================================================================== */
  /* 状態のリセット（mn 接頭辞のフィールドだけを触る）                     */
  /* ================================================================== */
  function mn1Reset() { S.mn1Step = 0; S.mn1Ms = 0; S.mn1P = 0; }
  function mn2Reset() { S.mn2Step = 0; S.mn2Ms = 0; S.mn2P = 0; }
  function mn3Reset() { S.mn3Step = 0; S.mn3Ms = 0; S.mn3P = 0; }
  function mn4Reset() { S.mn4Step = 0; S.mn4Ms = 0; S.mn4P = 0; }
  function mn5Reset() { S.mn5Step = 0; S.mn5Ms = 0; S.mn5P = 0; }
  function mn6Reset() {
    S.mn6 = { step: 0, ms: 0, dot: [], cur: -1, typeOn: [], typeLit: [], ex: [], exLit: [],
      baseA: 0, kindsA: 0, gridA: 0, closeA: 0, tan: 0 };
    s6gReset(S.mn6);
  }

  function mnResetAll() {
    S.mn1A = 0; S.mn1AT = 0; S.mn2A = 0; S.mn2AT = 0;
    S.mn3A = 0; S.mn3AT = 0; S.mn4A = 0; S.mn4AT = 0;
    S.mn5A = 0; S.mn5AT = 0; S.mn6A = 0; S.mn6AT = 0;
    S.mnmS = 1.0;
    S.mnpK = 0;
    S.mnrT = 0;
    mn1Reset(); mn2Reset(); mn3Reset(); mn4Reset(); mn5Reset(); mn6Reset();
  }

  /* ステップ移動時：自分の6シーンの絵を落とし、該当シーンだけを立てる */
  function mnResetStep(st) {
    S.mn1AT = 0; S.mn2AT = 0; S.mn3AT = 0;
    S.mn4AT = 0; S.mn5AT = 0; S.mn6AT = 0;
    S.mn1A = 0; S.mn2A = 0; S.mn3A = 0;
    S.mn4A = 0; S.mn5A = 0; S.mn6A = 0;
    S.mnmS = 1.0;
    S.mnpK = 0;
    S.mnrT = 0;
    mn1Reset(); mn2Reset(); mn3Reset(); mn4Reset(); mn5Reset(); mn6Reset();
    if (st && st.scene && st.scene >= 1 && st.scene <= 6) S['mn' + st.scene + 'AT'] = 1;
  }

  /* シーン別のアルファは、どのステップの enter でも全体を決め直す */
  function mnEnterScene(n) {
    S.mn1AT = (n === 1) ? 1 : 0;
    S.mn2AT = (n === 2) ? 1 : 0;
    S.mn3AT = (n === 3) ? 1 : 0;
    S.mn4AT = (n === 4) ? 1 : 0;
    S.mn5AT = (n === 5) ? 1 : 0;
    S.mn6AT = (n === 6) ? 1 : 0;
  }

  /* ================================================================== */
  /* Scene 1：数字の表が「空間」をまるごと動かす                          */
  /* ================================================================== */
  function mn1Enter(step) {
    mnEnterScene(1);
    mn1Reset();
    S.mn1Step = step;
    S.mn1P = 0;
  }
  function mn1Tick(step, ms) {
    S.mn1Step = step;
    S.mn1Ms = ms;
    S.mn1P = clamp(ms / MN1_DUR[step], 0, 1);
  }

  function mn1Geo() {
    var narrow = W < 620;
    if (narrow) {
      return {
        narrow: true,
        mx: W * 0.20, my: H * 0.50,
        ox: W * 0.68, oy: H * 0.55,
        unit: Math.min(W * 0.12, H * 0.30)
      };
    }
    return {
      narrow: false,
      mx: W * 0.19, my: H * 0.42,
      ox: W * 0.62, oy: H * 0.60,
      unit: Math.min(W * 0.105, H * 0.21)
    };
  }
  /* 3つの変形（拡大 -> 回転 -> せん断）を滑らかにつなぐ */
  function mn1MatAt(p) {
    var K0 = [1, 0, 0, 1];
    var K1 = [1.7, 0, 0, 1.7];
    var K2 = [0.819, -0.574, 0.574, 0.819];
    var K3 = [1, 0.7, 0, 1];
    var u1 = mnCue(p, 0.08, 0.30), u2 = mnCue(p, 0.44, 0.64), u3 = mnCue(p, 0.80, 0.94);
    var m = [], i;
    for (i = 0; i < 4; i++) m.push(K0[i] + (K1[i] - K0[i]) * u1);
    for (i = 0; i < 4; i++) m[i] = m[i] + (K2[i] - m[i]) * u2;
    for (i = 0; i < 4; i++) m[i] = m[i] + (K3[i] - m[i]) * u3;
    return { M: m, u1: u1, u2: u2, u3: u3 };
  }

  function mn1Draw(a) {
    if (a <= 0.01) return;
    var step = S.mn1Step | 0;
    var p = S.mn1P || 0;
    var g = mn1Geo();
    var f = mnF();

    if (step === 0) {
      var rvMat = mnCue(p, 0.02, 0.28);
      var rvGrid = mnCue(p, 0.16, 0.44);
      var rvHouse = mnCue(p, 0.34, 0.62);
      var rvNote = mnCue(p, 0.60, 0.84);
      var M0 = [1, 0, 0, 1];
      mnGrid(g, M0, a * rvGrid, 3);
      if (rvGrid > 0.01) mnSquare(M0, g, a * rvGrid * 0.55, false);
      mnHouse(g, M0, a * rvHouse, 861);
      mnBasis(g, M0, a * rvGrid * 0.9);
      if (g.narrow) {
        text('A（行列）', g.mx, g.my - H * 0.155, {
          size: mnAxisSize(), alpha: a * rvMat, color: C.light, maxWidth: W * 0.34
        });
        mnMatrixAt(g.mx, g.my, [['1', '0'], ['0', '1']], a * rvMat);
      } else {
        text('A =', g.mx - W * 0.075, g.my, {
          size: mnNumSize(), align: 'right', color: C.ink, alpha: a * rvMat, weight: 700, maxWidth: W * 0.1
        });
        mnMatrixAt(g.mx + W * 0.012, g.my, [['1', '0'], ['0', '1']], a * rvMat);
        text('4つの数字の表 = 行列', g.mx + W * 0.012, g.my + H * 0.115, {
          size: mnAxisSize(), color: C.light, alpha: a * rvMat, maxWidth: W * 0.34
        });
      }
      if (rvNote > 0.01) {
        mnHeading(['数字の表が「行列」', '空間をまるごと動かす'], a * rvNote * 0.9, H * 0.035);
        trCaptionPair(['この表をかけると、', '点がまとめて動く'], a * rvNote);
      } else {
        mnHeading(['数字の表を「行列」と呼ぶ'], a * rvMat * 0.9, H * 0.035);
      }

    } else if (step === 1) {
      var st1 = mn1MatAt(p);
      var M = st1.M;
      mnGrid(g, M, a, 3);
      mnSquare(M, g, a * 0.5, false);
      mnHouse(g, M, a, 871);
      mnBasis(g, M, a * 0.95);
      var vals = [[mnF2(M[0]), mnF2(M[1])], [mnF2(M[2]), mnF2(M[3])]];
      var tag = '';
      if (st1.u3 > 0.9) tag = 'せん断（斜めに傾ける）';
      else if (st1.u2 > 0.9) tag = '回転 35\u00B0';
      else if (st1.u1 > 0.9) tag = '拡大 1.7 倍';
      if (g.narrow) {
        mnMatrixAt(g.mx, g.my, vals, a, { hi: function (r, c) { return c === 0 ? C.indigo : C.verm; } });
        if (tag) {
          text(tag, g.mx, g.my + H * 0.19, {
            size: mnAxisSize(), color: C.verm, alpha: a, weight: 700, maxWidth: W * 0.36
          });
        }
        text('左列＝横矢印、右列＝縦矢印の行き先', W * 0.5, H * 0.94, {
          size: mnAxisSize(), color: C.light, alpha: a * 0.95, maxWidth: W * 0.94
        });
      } else {
        text('A =', g.mx - W * 0.075, g.my, {
          size: mnNumSize(), align: 'right', color: C.ink, alpha: a, weight: 700, maxWidth: W * 0.1
        });
        mnMatrixAt(g.mx + W * 0.012, g.my, vals, a, { hi: function (r, c) { return c === 0 ? C.indigo : C.verm; } });
        if (tag) {
          text(tag, g.mx + W * 0.012, g.my + H * 0.115, {
            size: mnNumSize(), color: C.verm, alpha: a, weight: 700, maxWidth: W * 0.4
          });
        }
        text('左の列(藍)＝横の矢印の行き先 ／ 右の列(朱)＝縦の矢印の行き先', W * 0.5, H * 0.945, {
          size: mnAxisSize(), color: C.ink, alpha: a * 0.92, weight: 700, maxWidth: W * 0.94
        });
      }
      mnHeading(['4つの数字を変えるだけで', '拡大・回転・せん断'], a * 0.9, H * 0.035);

    } else {
      mn1DrawMult(a, p, f);
    }
  }

  /* 図の下の注記を2行で出す小さなラッパ */
  function trCaptionPair(lines, alpha) {
    var s = mnNumSize();
    for (var i = 0; i < lines.length; i++) {
      text(lines[i], W / 2, H * 0.90 - (lines.length - 1 - i) * s * 1.5,
        { size: s, alpha: alpha * 0.92, maxWidth: W * 0.94 });
    }
  }

  /* mn1-mult：R·S が1つの行列にまとまる */
  function mn1DrawMult(a, p, f) {
    var narrow = W < 620;
    var as = mnAxisSize();
    var RV = [0.866, -0.5, 0.5, 0.866];
    var SV = [1.5, 0, 0, 1.5];
    var PV = [1.299, -0.75, 0.75, 1.299];
    var rvA = mnCue(p, 0.02, 0.22);
    var rvMul = mnCue(p, 0.24, 0.42);
    var rvP = mnCue(p, 0.46, 0.66);
    var rvPlane = mnCue(p, 0.62, 0.90);
    var bx, by, px, py, rx, ry;

    if (narrow) {
      /* 1行に S × R = P を並べ、下に合成後の図を置く */
      bx = W * 0.15; by = H * 0.30; rx = W * 0.50; ry = H * 0.30;
      px = W * 0.85; py = H * 0.30;
    } else {
      bx = W * 0.19; by = H * 0.36; rx = W * 0.47; ry = H * 0.36;
      px = W * 0.78; py = H * 0.36;
    }

    mnHeading(['行列を続けてかける = 変形の合成'], a * 0.9, H * 0.035);

    var fsN = narrow ? Math.max(10.5, Math.min(12, W * 0.030)) : 0;

    if (narrow) {
      mnMatrixAt(bx, by, [['1.50', '0'], ['0', '1.50']], a * rvA, { size: fsN, colGap: fsN * 2.5, rowGap: fsN * 1.55, color: C.indigo, seed: 882 });
      mnMatrixAt(rx, ry, [['0.87', '\u22120.50'], ['0.50', '0.87']], a * rvA, { size: fsN, colGap: fsN * 2.5, rowGap: fsN * 1.55, color: C.verm, seed: 883 });
      mnMatrixAt(px, py, [['1.30', '\u22120.75'], ['0.75', '1.30']], a * rvP, { size: fsN, colGap: fsN * 2.5, rowGap: fsN * 1.55, seed: 884 });
      text('S', bx, by - H * 0.10, { size: as, color: C.indigo, alpha: a * rvA, weight: 700, maxWidth: W * 0.2 });
      text('R', rx, ry - H * 0.10, { size: as, color: C.verm, alpha: a * rvA, weight: 700, maxWidth: W * 0.2 });
      text('P', px, py - H * 0.10, { size: as, alpha: a * rvP, weight: 700, maxWidth: W * 0.2 });
      text('\u00D7', (bx + rx) / 2, by, { size: mnNumSize() * 1.2, alpha: a * rvMul, weight: 700 });
      text('=', (rx + px) / 2, ry, { size: mnNumSize() * 1.2, alpha: a * rvMul, weight: 700 });
      text('拡大', bx, by + H * 0.135, { size: as, color: C.indigo, alpha: a * rvA, maxWidth: W * 0.25 });
      text('回転', rx, ry + H * 0.135, { size: as, color: C.verm, alpha: a * rvA, maxWidth: W * 0.25 });
      text('合成', px, py + H * 0.135, { size: as, color: C.light, alpha: a * rvP, maxWidth: W * 0.25 });
    } else {
      text('S', bx, by - H * 0.085, { size: mnNumSize(), color: C.indigo, alpha: a * rvA, weight: 700, maxWidth: W * 0.2 });
      mnMatrixAt(bx, by, [['1.50', '0'], ['0', '1.50']], a * rvA, { color: C.indigo, seed: 882 });
      text('拡大 1.5 倍', bx, by + H * 0.085, {
        size: as, color: C.indigo, alpha: a * rvA, maxWidth: W * 0.24
      });

      text('\u00D7', (bx + rx) / 2, by, {
        size: mnNumSize() * 1.4, alpha: a * rvMul, color: C.ink, weight: 700
      });

      text('R', rx, ry - H * 0.085, { size: mnNumSize(), color: C.verm, alpha: a * rvA, weight: 700, maxWidth: W * 0.2 });
      mnMatrixAt(rx, ry, [['0.87', '\u22120.50'], ['0.50', '0.87']], a * rvA, { color: C.verm, seed: 883 });
      text('回転 30\u00B0', rx, ry + H * 0.085, {
        size: as, color: C.verm, alpha: a * rvA, maxWidth: W * 0.24
      });

      text('=', (rx + px) / 2 - W * 0.01, ry, {
        size: mnNumSize() * 1.4, alpha: a * rvMul, color: C.ink, weight: 700
      });
      text('P', px, py - H * 0.085, { size: mnNumSize(), alpha: a * rvP, weight: 700, maxWidth: W * 0.2 });
      mnMatrixAt(px, py, [['1.30', '\u22120.75'], ['0.75', '1.30']], a * rvP, { seed: 884 });
      text('合成した1つ', px, py + H * 0.085, {
        size: as, color: C.light, alpha: a * rvP, maxWidth: W * 0.26
      });
    }

    /* 下：合成行列 P で家を写す（P v と 順番にかけた結果が一致） */
    if (rvPlane > 0.01) {
      var pg = narrow
        ? { ox: W * 0.44, oy: H * 0.76, unit: Math.min(W * 0.135, H * 0.14) }
        : { ox: W * 0.52, oy: H * 0.80, unit: Math.min(W * 0.062, H * 0.115) };
      var MM = [
        PV[0] * rvPlane + (1 - rvPlane), PV[1] * rvPlane,
        PV[2] * rvPlane, PV[3] * rvPlane + (1 - rvPlane)
      ];
      mnGrid(pg, MM, a * rvPlane * 0.8, 2);
      mnHouse(pg, MM, a * rvPlane, 891);
      var v = mnTP(MM, 1, 0.5, pg);
      ctx.save();
      ctx.globalAlpha = a * rvPlane;
      ctx.fillStyle = C.verm;
      ctx.beginPath();
      ctx.arc(v[0], v[1], Math.max(2.2, 3.0 * f), 0, TAU2);
      ctx.fill();
      ctx.restore();
      text('(1, 0.5) \u2192 (0.92, 1.40)', v[0] + (narrow ? 0 : W * 0.02), v[1] - H * 0.055, {
        size: as, align: narrow ? 'center' : 'left', color: C.verm, alpha: a * rvPlane, maxWidth: W * 0.46
      });
    }

    if (p > 0.72) {
      var msg = narrow ? '回転→拡大も1つに（右側のRから先に適用）'
        : 'R（回転）してから S（拡大）も、P を1回かけるのと同じ（右側のRから先に適用）';
      text(msg, W / 2, H * 0.955, {
        size: mnNumSize(), weight: 700, alpha: a * mnCue(p, 0.72, 0.86), maxWidth: W * 0.94
      });
    }
  }

  /* ================================================================== */
  /* Scene 2：行列の数字で形と面積を操る                                  */
  /* ================================================================== */
  var MN2_A = [1.4, 0.6, 0.3, 1.2];        /* 行列式 1.5 の例 */
  var MN2_DET = 1.5;

  function mn2Enter(step) {
    mnEnterScene(2);
    mn2Reset();
    S.mn2Step = step;
    S.mn2P = 0;
  }
  function mn2Tick(step, ms) {
    S.mn2Step = step;
    S.mn2Ms = ms;
    S.mn2P = clamp(ms / MN2_DUR[step], 0, 1);
  }

  function mn2Geo() {
    var narrow = W < 620;
    if (narrow) {
      return {
        narrow: true,
        mx: W * 0.20, my: H * 0.50,
        ox: W * 0.68, oy: H * 0.55,
        unit: Math.min(W * 0.125, H * 0.28)
      };
    }
    return {
      narrow: false,
      mx: W * 0.19, my: H * 0.44,
      ox: W * 0.62, oy: H * 0.58,
      unit: Math.min(W * 0.115, H * 0.22)
    };
  }
  /* 体験用：A(s) = [[s, 0.4], [0, 1]] */
  function mn2PlayMat() {
    var s = clamp(S.mnmS, -1.5, 2.0);
    return [s, 0.4, 0, 1.0];
  }

  function mn2Draw(a) {
    if (a <= 0.01) return;
    var step = S.mn2Step | 0;
    var p = S.mn2P || 0;
    var g = mn2Geo();
    var f = mnF();
    var as = mnAxisSize();
    var i;

    if (step === 0) {
      /* 行列式：単位正方形 -> 平行四辺形。面積は ad - bc */
      var yF = H * 0.80;
      if (g.narrow) {
        g.my = H * 0.38;
        g.oy = H * 0.58;
        g.unit = Math.min(W * 0.115, H * 0.26);
        yF = H * 0.74;
      }
      var reveal = mnCue(p, 0.04, 0.34);
      var MM = [
        1 + (MN2_A[0] - 1) * reveal, MN2_A[1] * reveal,
        MN2_A[2] * reveal, 1 + (MN2_A[3] - 1) * reveal
      ];
      mnGrid(g, MM, a * mnCue(p, 0.02, 0.28), 3);
      mnSquare(MM, g, a * mnCue(p, 0.10, 0.42), false);
      mnHouse(g, MM, a * mnCue(p, 0.30, 0.56), 861);
      mnBasis(g, MM, a * mnCue(p, 0.24, 0.5) * 0.9);
      var sp = g.narrow ? Math.max(13, mnAxisSize() * 1.35) : mnNumSize() * 1.55;
      var fsF = g.narrow ? mnAxisSize() : mnNumSize();
      if (g.narrow) {
        mnMatrixAt(g.mx, g.my - H * 0.02, [['1.4', '0.6'], ['0.3', '1.2']], a * mnCue(p, 0.02, 0.2), { seed: 886 });
        text('a=1.4, b=0.6 / c=0.3, d=1.2', W * 0.5, yF - sp * 0.95, {
          size: as, color: C.light, alpha: a * mnCue(p, 0.15, 0.35), maxWidth: W * 0.94
        });
      } else {
        text('A =', g.mx - W * 0.075, g.my, {
          size: mnNumSize(), align: 'right', alpha: a * mnCue(p, 0.02, 0.2), weight: 700, maxWidth: W * 0.1
        });
        mnMatrixAt(g.mx + W * 0.012, g.my, [['1.4', '0.6'], ['0.3', '1.2']], a * mnCue(p, 0.02, 0.2), { seed: 886 });
        /* a, b, c, d の対応をすぐ下に添えて ad - bc を一目で読めるように */
        text('左上 a=1.4 ／ 右上 b=0.6', g.mx + W * 0.012, g.my + H * 0.125, {
          size: as, color: C.indigo, alpha: a * mnCue(p, 0.12, 0.32), weight: 700, maxWidth: W * 0.34
        });
        text('左下 c=0.3 ／ 右下 d=1.2', g.mx + W * 0.012, g.my + H * 0.17, {
          size: as, color: C.verm, alpha: a * mnCue(p, 0.12, 0.32), weight: 700, maxWidth: W * 0.34
        });
      }
      var f1 = mnCue(p, 0.42, 0.60);
      var f2 = mnCue(p, 0.58, 0.74);
      var f3 = mnCue(p, 0.72, 0.88);
      if (f1 > 0.01) {
        text('行列式 det A = a\u00D7d \u2212 b\u00D7c', W * 0.5, yF, {
          size: fsF + (g.narrow ? 0 : 0.4), weight: 700, alpha: a * f1, maxWidth: W * 0.94
        });
      }
      if (f2 > 0.01) {
        text('= 1.4\u00D71.2 \u2212 0.6\u00D70.3 = 1.68 \u2212 0.18', W * 0.5, yF + sp, {
          size: fsF, weight: 700, alpha: a * f2, maxWidth: W * 0.94
        });
      }
      if (f3 > 0.01) {
        text('= 1.5 （面積 1.5 倍）', W * 0.5, yF + sp * 2, {
          size: fsF, weight: 700, color: C.verm, alpha: a * f3, maxWidth: W * 0.94
        });
      }
      mnHeading(['面積が何倍になるかが「行列式」', 'マイナスは裏返り・0 はぺちゃんこ'], a * 0.9, H * 0.03);

    } else if (step === 1) {
      /* 体験：s を動かす */
      var s = clamp(S.mnmS, -1.5, 2.0);
      var M = mn2PlayMat();
      mnGrid(g, M, a, 3);
      mnSquare(M, g, a * 0.62, s < 0);
      mnHouse(g, M, a, 872);
      mnBasis(g, M, a * 0.9);

      var matVals = [[mnF1(s), '0.4'], ['0', '1.0']];
      var detStr = mnF1(s * 1.0 - 0.4 * 0);
      if (g.narrow) {
        mnMatrixAt(g.mx, g.my, matVals, a, { seed: 887 });
        text('A(s) = [[s, 0.4], [0, 1]]', W * 0.5, H * 0.72, {
          size: mnAxisSize(), alpha: a, color: C.light, maxWidth: W * 0.94
        });
        text('det A = s = ' + detStr + ' ／ 面積 ' + mnF1(Math.abs(s)) + ' 倍', W * 0.5, H * 0.82, {
          size: mnAxisSize(), alpha: a, weight: 700, maxWidth: W * 0.94
        });
      } else {
        text('A(s) =', g.mx - W * 0.105, g.my, {
          size: mnNumSize(), align: 'right', alpha: a, weight: 700, maxWidth: W * 0.12
        });
        mnMatrixAt(g.mx + W * 0.012, g.my, matVals, a, { seed: 887 });
        text('s = ' + mnF1(s) + ' ／ det A = ' + detStr, g.mx, g.my + H * 0.155, {
          size: mnNumSize(), weight: 700, alpha: a, maxWidth: W * 0.34
        });
        text('面積 ' + mnF1(Math.abs(s)) + ' 倍' + (s < 0 ? '（朱＝裏返り）' : ''), g.mx, g.my + H * 0.205, {
          size: mnNumSize(), weight: 700, color: s < 0 ? C.verm : C.ink, alpha: a, maxWidth: W * 0.34
        });
      }
      var note = '';
      if (Math.abs(s) < 0.05) note = '面積 0：直線に潰れて元に戻せない';
      else if (s < 0) note = '裏返った（マイナスの行列式）';
      else note = '面積が s 倍の平行四辺形';
      if (g.narrow) {
        text(note, W * 0.5, H * 0.93, {
          size: mnAxisSize(), weight: 700, alpha: a,
          color: (Math.abs(s) < 0.05 || s < 0) ? C.verm : C.ink, maxWidth: W * 0.94
        });
      } else {
        text(note, W * 0.5, H * 0.955, {
          size: mnNumSize(), weight: 700, alpha: a,
          color: (Math.abs(s) < 0.05 || s < 0) ? C.verm : C.ink, maxWidth: W * 0.94
        });
      }
      /* 体験でも見出しと行列式の前提を常設する */
      mnHeading(g.narrow ? ['s で形と面積の倍率が変わる'] : ['行列の数字 s で、形と面積の倍率が変わる'],
        a * 0.9, H * (g.narrow ? 0.025 : 0.03));
      text('条件：元の正方形（面積 1）が何倍になるか ＝ 行列式 det A = ad \u2212 bc',
        W * 0.5, H * (g.narrow ? 0.175 : 0.105), {
          size: g.narrow ? as : Math.max(14, as), color: C.indigo, weight: 700, alpha: a, maxWidth: W * 0.94
        });

    } else if (step === 2) {
      /* 逆行列：Aで1.5倍に広げた形を、逆行列 A⁻¹ で元の1倍の正方形へ戻す */
      var inv = mnCue(p, 0.12, 0.66);
      var M0 = MN2_A;
      var t = inv;
      /* 実際の見え方：A の変形を t だけ戻す（面積 1.5倍 → 1.0倍の正方形へ） */
      var back = [
        M0[0] + (1 - M0[0]) * t, M0[1] * (1 - t),
        M0[2] * (1 - t), M0[3] + (1 - M0[3]) * t
      ];
      var curArea = back[0] * back[3] - back[1] * back[2];
      mnGrid(g, back, a * 0.9, 3);
      mnSquare(back, g, a * 0.6, false);
      mnHouse(g, back, a, 893);
      mnBasis(g, back, a * 0.85);

      if (g.narrow) {
        mnValueStrip([
          'A で面積 1.5 倍 → 逆行列 A\u207B\u00B9 で元の 1.0 倍へ',
          '現在の面積：' + mnF2(curArea) + ' 倍'
        ], a * mnCue(p, 0.02, 0.2), H * 0.18);
      } else {
        text('A\u207B\u00B9 =', W * 0.13, H * 0.34, {
          size: mnNumSize(), align: 'right', alpha: a * mnCue(p, 0.02, 0.2), weight: 700, maxWidth: W * 0.12
        });
        mnMatrixAt(W * 0.28, H * 0.34, [['0.80', '\u22120.40'], ['\u22120.20', '0.93']],
          a * mnCue(p, 0.06, 0.26), { seed: 888 });
        text('A（面積 1.5 倍）を元に戻す逆行列', W * 0.23, H * 0.49, {
          size: as, color: C.indigo, alpha: a * mnCue(p, 0.10, 0.30), weight: 700, maxWidth: W * 0.38
        });
        text('現在の面積：' + mnF2(curArea) + ' 倍', W * 0.23, H * 0.56, {
          size: mnNumSize(), color: C.verm, alpha: a * mnCue(p, 0.10, 0.30), weight: 700, maxWidth: W * 0.36
        });
        text('※面積 0 で潰れると、元に戻せない', W * 0.23, H * 0.63, {
          size: as, color: C.light, alpha: a * mnCue(p, 0.20, 0.45), maxWidth: W * 0.38
        });
      }
      if (p > 0.64) {
        text('A\u207B\u00B9 をかけると、元の 1 倍の正方形にぴったり戻る', W / 2, H * (g.narrow ? 0.955 : 0.88), {
          size: mnNumSize(), weight: 700, color: C.verm, alpha: a * mnCue(p, 0.64, 0.80), maxWidth: W * 0.94
        });
      }
      mnHeading(['行列式が 0 でなければ、逆行列で元の形へ戻せる'], a * 0.9, H * 0.045);

    } else {
      /* 3D -> 2D：左の3D立方体を、右の平らな画面へ同じ立方体の2D投影として写す */
      var phi = TAU2 * (0.10 + 0.75 * p);
      var cxc = W * (g.narrow ? 0.28 : 0.27), cyc = H * (g.narrow ? 0.56 : 0.58);
      var sz = Math.min(W * (g.narrow ? 0.10 : 0.09), H * 0.16);
      var V = [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
        [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]];
      var E = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4],
        [0, 4], [1, 5], [2, 6], [3, 7]];
      var prj = [], proj2d = [];
      /* 右：平らな画面フレーム */
      var fx0 = W * (g.narrow ? 0.52 : 0.56), fx1 = Math.min(W * 0.94, mnRight());
      var fy0 = H * (g.narrow ? 0.30 : 0.32), fy1 = H * (g.narrow ? 0.72 : 0.74);
      var cx2 = (fx0 + fx1) / 2, cy2 = (fy0 + fy1) / 2;
      var sz2 = Math.min((fx1 - fx0) * 0.26, (fy1 - fy0) * 0.28);

      for (i = 0; i < 8; i++) {
        var cp = Math.cos(phi), sp2 = Math.sin(phi);
        var X = V[i][0] * cp + V[i][2] * sp2;
        var Z = -V[i][0] * sp2 + V[i][2] * cp;
        var tilt = 0.42;
        var Y = V[i][1] * Math.cos(tilt) - Z * Math.sin(tilt);
        var Z2 = V[i][1] * Math.sin(tilt) + Z * Math.cos(tilt);
        var per = 1 / (1 + Z2 * 0.26);
        prj.push([cxc + X * sz * per, cyc - Y * sz * per]);
        proj2d.push([cx2 + X * sz2 * per, cy2 - Y * sz2 * per]);
      }
      for (i = 0; i < E.length; i++) {
        inkPts([prj[E[i][0]], prj[E[i][1]]], {
          color: C.ink, width: Math.max(1.3, 1.6 * f), jitter: 0.22, seed: 900 + i, alpha: a * 0.9
        });
      }
      text('3D の立方体', cxc, cyc + sz * 1.65, {
        size: as, color: C.ink, alpha: a * 0.9, weight: 700, maxWidth: W * 0.34
      });

      inkPts([[fx0, fy0], [fx1, fy0], [fx1, fy1], [fx0, fy1], [fx0, fy0]], {
        color: C.indigo, width: Math.max(1.4, 1.8 * f), jitter: 0.22, seed: 920, alpha: a * 0.9
      });
      /* 投影（左の立方体の8頂点 → 右の画面上の対応する8頂点へ破線） */
      var litFrac = mnCue(p, 0.14, 0.56);
      for (i = 0; i < 8; i++) {
        if (i / 8 > litFrac) continue;
        inkPts([prj[i], proj2d[i]], {
          color: C.light, width: 1, jitter: 0.1, seed: 930 + i, alpha: a * 0.42, dash: [4, 4]
        });
      }
      /* 右の画面上に写った立方体の2D投影（朱） */
      var flat = mnCue(p, 0.34, 0.72);
      if (flat > 0.01) {
        for (i = 0; i < E.length; i++) {
          inkPts([proj2d[E[i][0]], proj2d[E[i][1]]], {
            color: C.verm, width: Math.max(1.5, 1.9 * f), jitter: 0.18, seed: 941 + i, alpha: a * flat
          });
        }
        text('画面（平らな 2D 投影）', cx2, fy0 - as * 1.2, {
          size: as, color: C.indigo, alpha: a * flat, weight: 700, maxWidth: (fx1 - fx0) * 1.2
        });
      }
      mnValueStrip([
        g.narrow ? '行列のかけ算で 3D \u2192 2D' : '行列のかけ算で、3D の立体を平らな画面へ投影する'
      ], a, g.narrow ? H * 0.14 : H * 0.10);
      mnHeading(['ゲームもCGも、画面へ写すのは行列'], a * 0.9, H * (g.narrow ? 0.78 : 0.045));
    }
  }

  /* ================================================================== */
  /* Scene 3：点と線の地図で最短ルートを見つける                          */
  /* ================================================================== */
  /* 頂点：0 S, 1 A, 2 B, 3 C, 4 D, 5 G */
  var MN3_PTS = [
    [0.08, 0.50], [0.28, 0.80], [0.28, 0.22], [0.62, 0.84], [0.62, 0.28], [0.92, 0.54]
  ];
  var MN3_NAMES = ['S', 'A', 'B', 'C', 'D', 'G'];
  /* [from, to, 分, ラベルの逃がし] */
  var MN3_EDGES = [
    [0, 1, 4, -1], [0, 2, 2, 1], [2, 1, 1, -1], [1, 3, 5, 1],
    [2, 4, 7, -1], [1, 4, 2, 1], [3, 5, 3, 1], [4, 5, 4, -1], [4, 3, 1, 1]
  ];
  /* ダイクストラの各ステップ（null は未確定の無限大） */
  var MN3_STATES = [
    { d: [0, null, null, null, null, null], fx: [] },
    { d: [0, 4, 2, null, null, null], fx: [0] },
    { d: [0, 3, 2, null, 9, null], fx: [0, 2] },
    { d: [0, 3, 2, 8, 5, null], fx: [0, 2, 1] },
    { d: [0, 3, 2, 6, 5, 9], fx: [0, 2, 1, 4] },
    { d: [0, 3, 2, 6, 5, 9], fx: [0, 2, 1, 4, 3] },
    { d: [0, 3, 2, 6, 5, 9], fx: [0, 2, 1, 4, 3, 5] }
  ];
  var MN3_PATH = [[0, 2], [2, 1], [1, 4], [4, 5]];

  function mn3Enter(step) {
    mnEnterScene(3);
    mn3Reset();
    S.mn3Step = step;
    S.mn3P = 0;
  }
  function mn3Tick(step, ms) {
    S.mn3Step = step;
    S.mn3Ms = ms;
    S.mn3P = clamp(ms / MN3_DUR[step], 0, 1);
  }
  function mn3Geo() {
    var narrow = W < 620;
    return {
      narrow: narrow,
      x0: W * (narrow ? 0.09 : 0.10),
      x1: W * (narrow ? 0.90 : 0.90),
      y0: H * (narrow ? 0.30 : 0.26),
      y1: H * (narrow ? 0.88 : 0.84),
      rad: Math.max(9, Math.min(W * (narrow ? 0.030 : 0.028), H * 0.050))
    };
  }
  function mn3Pt(i, g) {
    return [lerp(g.x0, g.x1, MN3_PTS[i][0]), lerp(g.y0, g.y1, MN3_PTS[i][1])];
  }
  function mn3EdgeOn(fr, to) {
    for (var i = 0; i < MN3_PATH.length; i++) {
      if ((MN3_PATH[i][0] === fr && MN3_PATH[i][1] === to) ||
        (MN3_PATH[i][0] === to && MN3_PATH[i][1] === fr)) return true;
    }
    return false;
  }

  /* グラフ本体。hiPath で最短経路を朱の太線にする */
  function mn3Graph(g, a, opt) {
    opt = opt || {};
    var f = mnF(), as = mnAxisSize();
    var i, p0, p1;
    /* 辺 */
    for (i = 0; i < MN3_EDGES.length; i++) {
      var e = MN3_EDGES[i];
      var on = mn3EdgeOn(e[0], e[1]);
      var hi = opt.path > 0 && on;
      p0 = mn3Pt(e[0], g); p1 = mn3Pt(e[1], g);
      var edgeA = a * (opt.edgeA == null ? 0.85 : opt.edgeA);
      if (hi) {
        inkPts([p0, p1], {
          color: C.verm, width: Math.max(3, 4.2 * f), jitter: 0.2,
          seed: 950 + i, alpha: a * opt.path
        });
      } else {
        inkPts([p0, p1], {
          color: C.ink, width: Math.max(1.3, 1.7 * f), jitter: 0.3,
          seed: 950 + i, alpha: edgeA
        });
      }
      /* 重み（狭幅は小さめの文字で、辺から離す。「分」を明記） */
      var mx = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2;
      var dx = p1[0] - p0[0], dy = p1[1] - p0[1];
      var len = Math.max(1, Math.sqrt(dx * dx + dy * dy));
      var nx = -dy / len, ny = dx / len;
      var wfs = g.narrow ? Math.max(9.5, as * 0.90) : as;
      var off = (e[3] || 1) * (wfs * 1.2 + 4);
      text(String(e[2]) + '分', mx + nx * off, my + ny * off, {
        size: wfs, weight: 700, color: hi ? C.verm : C.ink,
        alpha: a * (hi ? opt.path : 0.9), maxWidth: W * 0.16
      });
    }
    /* 頂点 */
    var st = opt.state || MN3_STATES[0];
    for (i = 0; i < 6; i++) {
      p0 = mn3Pt(i, g);
      var fixed = false, j;
      for (j = 0; j < st.fx.length; j++) if (st.fx[j] === i) fixed = true;
      ctx.save();
      ctx.globalAlpha = a * 0.95;
      ctx.fillStyle = fixed ? C.verm : '#FBF9F2';
      ctx.strokeStyle = fixed ? C.verm : C.ink;
      ctx.lineWidth = Math.max(1.2, 1.5 * f);
      ctx.beginPath();
      ctx.arc(p0[0], p0[1], g.rad, 0, TAU2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      /* 円の中は「暫定距離」（未到達は「?」、確定したら白抜き文字）、名前は円の上 */
      var dv = st.d[i];
      if (dv != null || !g.narrow) {
        text((dv == null) ? '?' : String(dv), p0[0], p0[1] + 0.5, {
          size: Math.max(10, Math.min(mnNumSize(), g.rad * 0.88)),
          weight: 700,
          color: fixed ? '#FBF9F2' : ((dv == null) ? C.light : C.indigo),
          alpha: a * (opt.distA == null ? 1 : opt.distA), maxWidth: g.rad * 1.7
        });
      }
      text(MN3_NAMES[i], p0[0], p0[1] - g.rad - as * 0.95, {
        size: mnNumSize(), weight: 700, color: fixed ? C.verm : C.ink,
        alpha: a * (opt.distA == null ? 1 : opt.distA), maxWidth: W * 0.16
      });
      /* 確定した頂点は二重丸 */
      if (fixed) {
        ctx.save();
        ctx.globalAlpha = a * 0.55;
        ctx.strokeStyle = C.verm;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(p0[0], p0[1], g.rad * 1.32, 0, TAU2);
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  function mn3Draw(a) {
    if (a <= 0.01) return;
    var step = S.mn3Step | 0;
    var p = S.mn3P || 0;
    var g = mn3Geo();
    var f = mnF();
    var as = mnAxisSize();

    if (step === 0) {
      /* 地図の道路 -> 点と線のグラフ（フェードアウトとフェードインを同時実行） */
      var mnCf = mnCue(p, 0.16, 0.56);
      mnCf = mnCf * mnCf * (3 - 2 * mnCf);
      var mapA = 1 - mnCf;
      var netA = mnCf;
      var distA = mnCue(p, 0.55, 0.80);
      if (mapA > 0.01) {
        var roads = [
          [[g.x0 - W * 0.02, H * 0.55], [W * 0.22, H * 0.46], [W * 0.36, H * 0.62], [W * 0.5, H * 0.5], [g.x1 + W * 0.02, H * 0.58]],
          [[W * 0.12, H * 0.80], [W * 0.3, H * 0.70], [W * 0.48, H * 0.78], [W * 0.7, H * 0.66], [W * 0.9, H * 0.74]],
          [[W * 0.20, H * 0.24], [W * 0.34, H * 0.34], [W * 0.52, H * 0.28], [W * 0.72, H * 0.40]]
        ];
        for (var ri = 0; ri < roads.length; ri++) {
          inkPts(mnSpline(roads[ri], 12), {
            color: C.light, width: Math.max(2.2, 3.0 * f), jitter: 0.35,
            seed: 960 + ri, alpha: a * mapA * 0.75
          });
        }
        /* 地図の街区（小さな四角） */
        for (var bi = 0; bi < 5; bi++) {
          var bx = W * (0.16 + bi * 0.14), by = H * (0.58 + (bi % 2) * 0.10);
          ctx.save();
          ctx.globalAlpha = a * mapA * 0.5;
          ctx.strokeStyle = C.light;
          ctx.lineWidth = 1.1;
          ctx.strokeRect(bx, by, W * 0.05, H * 0.06);
          ctx.restore();
        }
      }
      if (netA > 0.01) {
        mn3Graph(g, a, { edgeA: netA * 0.9, state: MN3_STATES[0], showDist: distA > 0.01, distA: distA });
      }
      if (distA > 0.01) {
        text('線の数字＝移動時間（分） ／ ？＝未到達（\u221E）', W * 0.5, H * (g.narrow ? 0.17 : 0.12), {
          size: as, color: C.indigo, alpha: a * distA, weight: 700, maxWidth: W * 0.94
        });
      }
      text(g.narrow ? '駅＝点、道＝線（数字は分）' : '交差点＝点、道路＝線（数字はかかる時間）', W * 0.5, H * 0.955, {
        size: mnNumSize(), weight: 700, alpha: a * netA, maxWidth: W * 0.94
      });
      mnHeading(['点と線に置き換えると、つながりだけが見える'], a * 0.9, H * 0.045);

    } else if (step === 1) {
      /* ダイクストラ：各探索ステップをゆっくり見せ、「より短い道で書き換える」瞬間を明示 */
      var kk = 0;
      if (p < 0.14) kk = 0;
      else if (p < 0.34) kk = 1;      /* S(0)確定 → B:2分, A:4分 */
      else if (p < 0.58) kk = 2;      /* B(2)確定 → Aを 4分→3分 に書き換え！ */
      else if (p < 0.80) kk = 3;      /* A(3)確定 → Dを 9分→5分 に書き換え！ */
      else if (p < 0.92) kk = 4;      /* D(5)確定 → Cを 8分→6分、G:9分 */
      else kk = 6;                    /* ゴール G=9分 確定 */
      var stt = MN3_STATES[kk];
      mn3Graph(g, a, { state: stt, showDist: true, path: kk === 6 ? 1 : 0 });
      var stepMsg = [
        'S = 0 分からスタート（他は ？＝未到達）',
        'S から隣へ：B = 2 分、A = 4 分',
        '一番近い B(2分) を確定 → A を 4分→3分 に書き換え！',
        '次に近い A(3分) を確定 → D を 9分→5分 に書き換え！',
        'D(5分) を確定 → C を 8分→6分 に書き換え、G = 9分',
        '',
        'ゴール G = 9 分が確定！（S→B→A→D→G）'
      ][kk];
      mnValueStrip([
        { text: stepMsg, size: mnNumSize(), color: (kk === 2 || kk === 3 || kk === 6) ? C.verm : C.ink },
        { text: '丸の中＝Sからの合計時間（？は未到達）／線の数字＝移動時間', size: g.narrow ? as : Math.max(14, as), color: C.indigo }
      ], a, g.narrow ? H * 0.14 : H * 0.095);
      text('近い順に確定し、より短い道を見つけたら数字を書き換える', W * 0.5, H * 0.955, {
        size: mnNumSize(), weight: 700, alpha: a, maxWidth: W * 0.94
      });
      mnHeading(['カーナビの技：近い順に確定＆書き換え'], a * 0.9, H * 0.045);

    } else if (step === 2) {
      /* なぜ近い順でよいのか：一番近い B(2分) と遠い道 A(4分以上) を図と声で100%同期 */
      var g2 = g.narrow ? { narrow: g.narrow, x0: g.x0, x1: g.x1, y0: H * 0.44, y1: H * 0.90, rad: g.rad } : g;
      var st2 = MN3_STATES[1]; /* S(0)確定、B=2分、A=4分 */
      mn3Graph(g2, a, { state: st2, showDist: true });
      /* S→B（2分：朱の太線）と S→A（4分：藍の破線）を強調 */
      var pS = mn3Pt(0, g2), pA = mn3Pt(1, g2), pB = mn3Pt(2, g2);
      var rv = mnCue(p, 0.08, 0.60);
      if (rv > 0.01) {
        inkPts([pS, pB], {
          color: C.verm, width: Math.max(3.2, 4.4 * f), jitter: 0.16, seed: 970, alpha: a * rv
        });
        inkPts([pS, pA], {
          color: C.indigo, width: Math.max(2.2, 2.8 * f), jitter: 0.16, seed: 971, alpha: a * rv * 0.85, dash: [6, 4]
        });
        inkPts([pA, pB], {
          color: C.indigo, width: Math.max(1.8, 2.2 * f), jitter: 0.16, seed: 972, alpha: a * rv * 0.75, dash: [5, 5]
        });
      }
      var yHeadEnd = mnHeading(['一番近い B（2分）より短い回り道はない', 'だから近い順に確定してよい'],
        a * 0.9, g.narrow ? H * 0.015 : H * 0.045);
      var yB = g.narrow ? (yHeadEnd + 1) : H * 0.12;
      var yNext = mnValueStrip([
        { text: '一番近い B は 2 分 ／ 別の候補 A はすでに 4 分', size: g.narrow ? as : mnNumSize(), color: C.ink },
        { text: 'A（4分以上）を経由して B へ戻っても、必ず 2分 より長い！', size: g.narrow ? as : mnNumSize(), color: C.verm }
      ], a * rv, yB);
      /* 図の読み方凡例はステップ全体で常設する */
      text('丸の中＝Sからの合計時間（？は未到達）／線の数字＝移動時間',
        W * 0.5, yNext + (g.narrow ? as * 0.55 : Math.max(14, as) * 0.65), {
          size: g.narrow ? as : Math.max(14, as), color: C.indigo, weight: 700, alpha: a, maxWidth: W * 0.94
        });
      if (p > 0.56) {
        pill(['他の道から戻っても 2分 より短くならない → B(2分) を確定！'], W * 0.5, H * 0.90, {
          size: mnNumSize(), alpha: a * mnCue(p, 0.56, 0.76), maxW: W * 0.94,
          border: 'rgba(217,78,65,.35)', color: C.verm
        });
      }

    } else {
      /* 体験：k を動かす */
      var k2 = clamp(Math.round(S.mnpK), 0, 6);
      var st3 = MN3_STATES[k2];
      var pathA = k2 === 6 ? 1 : 0;
      mn3Graph(g, a, { state: st3, showDist: true, path: pathA });
      var cur = k2 === 0 ? null : st3.fx[st3.fx.length - 1];
      var txt = 'k = ' + k2 + ' ／ ' +
        (cur == null ? 'S = 0 から開始' : MN3_NAMES[cur] + ' = ' + st3.d[cur] + ' 分で確定');
      if (k2 === 6) txt = 'k = 6 ／ 最短経路 S\u2192B\u2192A\u2192D\u2192G = 9 分';
      mnValueStrip([
        { text: txt, size: mnNumSize(), color: k2 === 6 ? C.verm : C.ink },
        { text: '丸の中＝Sからの合計時間（？は未到達）／線の数字＝移動時間', size: g.narrow ? as : Math.max(14, as), color: C.indigo }
      ], a, g.narrow ? H * 0.135 : H * 0.10);
      text('S \u2192 B \u2192 A \u2192 D \u2192 G（2+1+2+4 = 9 分）', W * 0.5, H * 0.955, {
        size: mnNumSize(), weight: 700, color: k2 === 6 ? C.verm : C.light,
        alpha: a, maxWidth: W * 0.94
      });
      if (k2 < 6) mnHeading(['スライダーで、確定していく順を見る'], a * 0.9, g.narrow ? H * 0.035 : H * 0.045);
    }
    if (f < 0) return;
  }

  /* ================================================================== */
  /* Scene 4：つながりを「行列」にして重要度を測る                        */
  /* ================================================================== */
  var MN4_M = [
    [0, 0, 0.5, 0],
    [0.5, 0, 0, 0],
    [0.5, 1, 0, 1],
    [0, 0, 0.5, 0]
  ];
  var MN4_NAMES = ['A', 'B', 'C', 'D'];
  var MN4_PTS = [[0.20, 0.26], [0.80, 0.26], [0.20, 0.82], [0.80, 0.82]];
  var MN4_LINKS = [[0, 1], [0, 2], [1, 2], [2, 0], [2, 3], [3, 2]];

  function mn4Enter(step) {
    mnEnterScene(4);
    mn4Reset();
    S.mn4Step = step;
    S.mn4P = 0;
  }
  function mn4Tick(step, ms) {
    S.mn4Step = step;
    S.mn4Ms = ms;
    S.mn4P = clamp(ms / MN4_DUR[step], 0, 1);
  }
  function mn4P(t) {
    var p = [0.25, 0.25, 0.25, 0.25], n, k;
    for (k = 0; k < t; k++) {
      var q = [], i, j;
      for (i = 0; i < 4; i++) {
        var s = 0;
        for (j = 0; j < 4; j++) s += MN4_M[i][j] * p[j];
        q.push(s);
      }
      p = q;
    }
    return p;
  }
  function mn4Geo() {
    var narrow = W < 620;
    return {
      narrow: narrow,
      x0: W * 0.10,
      x1: narrow ? W * 0.88 : W * 0.50,
      y0: H * (narrow ? 0.26 : 0.30),
      y1: H * (narrow ? 0.80 : 0.82),
      rad: Math.max(12, Math.min(W * 0.045, H * 0.075))
    };
  }
  function mn4Pt(i, g) {
    return [lerp(g.x0, g.x1, MN4_PTS[i][0]), lerp(g.y0, g.y1, MN4_PTS[i][1])];
  }
  /* 方向つきのリンク（同じ2点を往復する組は弓なりにずらす） */
  function mn4Link(fr, to, g, alpha, color, width, bow) {
    var p0 = mn4Pt(fr, g), p1 = mn4Pt(to, g);
    var dx = p1[0] - p0[0], dy = p1[1] - p0[1];
    var len = Math.max(1, Math.sqrt(dx * dx + dy * dy));
    var nx = -dy / len, ny = dx / len;
    var cx = (p0[0] + p1[0]) / 2 + nx * bow, cy = (p0[1] + p1[1]) / 2 + ny * bow;
    if (alpha <= 0.01) return;
    var pts = [], i, t, x, y, u;
    for (i = 0; i <= 18; i++) {
      t = i / 18; u = 1 - t;
      x = u * u * p0[0] + 2 * u * t * cx + t * t * p1[0];
      y = u * u * p0[1] + 2 * u * t * cy + t * t * p1[1];
      pts.push([x, y]);
    }
    inkPts(pts, { color: color, width: width, jitter: 0.2, seed: 990 + fr * 4 + to, alpha: alpha });
    /* 矢じり（終点の接線方向） */
    var ax = p1[0] - pts[16][0], ay = p1[1] - pts[16][1];
    var ang = Math.atan2(ay, ax), s = Math.max(5, 7 * mnF());
    inkPts([[p1[0], p1[1]], [p1[0] - Math.cos(ang - 0.45) * s, p1[1] - Math.sin(ang - 0.45) * s]], {
      color: color, width: width * 0.95, jitter: 0.15, seed: 992, alpha: alpha
    });
    inkPts([[p1[0], p1[1]], [p1[0] - Math.cos(ang + 0.45) * s, p1[1] - Math.sin(ang + 0.45) * s]], {
      color: color, width: width * 0.95, jitter: 0.15, seed: 993, alpha: alpha
    });
  }

  /* リンク上の点（t: 0..1。矢印と同じ曲線上を動かす） */
  function mn4LinkPt(fr, to, g, u, bow) {
    var p0 = mn4Pt(fr, g), p1 = mn4Pt(to, g);
    var dx = p1[0] - p0[0], dy = p1[1] - p0[1];
    var len = Math.max(1, Math.sqrt(dx * dx + dy * dy));
    var cx = (p0[0] + p1[0]) / 2 + (-dy / len) * bow;
    var cy = (p0[1] + p1[1]) / 2 + (dx / len) * bow;
    var t = u, v = 1 - t;
    return [v * v * p0[0] + 2 * v * t * cx + t * t * p1[0],
      v * v * p0[1] + 2 * v * t * cy + t * t * p1[1]];
  }

  function mn4DrawGraph(g, a, opt) {
    opt = opt || {};
    var f = mnF();
    var p = opt.p || [0.25, 0.25, 0.25, 0.25];
    var i;
    for (i = 0; i < MN4_LINKS.length; i++) {
      var l = MN4_LINKS[i];
      var rev = (i === 3 || i === 5);
      var bow = (l[0] === 0 && l[1] === 1) ? -H * 0.03 : (rev ? H * 0.035 : 0);
      var on = mnCue(p[i] * 0 + (opt.linkOn == null ? 1 : opt.linkOn), 0, 1);
      mn4Link(l[0], l[1], g, a * on * (opt.linkA == null ? 0.85 : opt.linkA),
        C.ink, Math.max(1.3, 1.6 * f), bow);
    }
    for (i = 0; i < 4; i++) {
      var c = mn4Pt(i, g);
      var r = g.rad * (0.58 + 1.55 * p[i]);
      ctx.save();
      ctx.globalAlpha = a * 0.95;
      ctx.fillStyle = '#FBF9F2';
      ctx.strokeStyle = (opt.hiNode === i) ? C.verm : C.ink;
      ctx.lineWidth = Math.max(1.3, 1.7 * f);
      ctx.beginPath();
      ctx.arc(c[0], c[1], r, 0, TAU2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      text(MN4_NAMES[i], c[0], c[1] - r * 0.32, {
        size: mnNumSize(), weight: 700, alpha: a, maxWidth: r * 1.7
      });
      text(Math.round(p[i] * 100) + '%', c[0], c[1] + r * 0.42, {
        size: mnNumSize(), weight: 700, color: C.verm, alpha: a, maxWidth: r * 1.9
      });
    }
  }

  function mn4DrawMatrix(g, a, Mvals, alpha, hi) {
    var fs = clamp(W * 0.021, 12, 21);
    var cg = fs * 2.4, rg = fs * 1.75;
    var cx = W * 0.75, cy = H * 0.55;
    var rows = 4, cols = 4, r, c;
    if (alpha <= 0.01) return;
    /* 列・行の見出し（カッコの外側：列＝出発、行＝到着を明示） */
    text('出発（から）', cx, cy - rg * 2.95, {
      size: mnAxisSize(), color: C.indigo, alpha: alpha * 0.95, weight: 700, maxWidth: W * 0.30
    });
    for (c = 0; c < cols; c++) {
      text(MN4_NAMES[c], cx + (c - 1.5) * cg, cy - rg * 2.20, {
        size: fs * 0.92, align: 'center', color: C.indigo, alpha: alpha, weight: 700, maxWidth: cg
      });
    }
    text('到着', cx - cg * 2.15, cy - rg * 2.20, {
      size: mnAxisSize() * 0.9, color: C.light, alpha: alpha * 0.9, maxWidth: cg * 1.4
    });
    for (r = 0; r < rows; r++) {
      text(MN4_NAMES[r], cx - cg * 2.15, cy + (r - 1.5) * rg, {
        size: fs * 0.92, align: 'center', color: C.light, alpha: alpha, weight: 700, maxWidth: cg
      });
    }
    mnMatrixAt(cx, cy, Mvals, alpha, {
      size: fs, colGap: cg, rowGap: rg, seed: 994,
      hi: function (rr, cc) { return hi ? hi(rr, cc) : null; }
    });
    text('つながり行列 M（各列の合計＝1）', cx, cy + rg * 2.5, {
      size: mnAxisSize(), alpha: alpha, color: C.light, maxWidth: W * 0.36
    });
  }

  function mn4Draw(a) {
    if (a <= 0.01) return;
    var step = S.mn4Step | 0;
    var p = S.mn4P || 0;
    var g = mn4Geo();
    var f = mnF();
    var as = mnAxisSize();

    if (step === 0) {
      /* リンク図とつながり行列の対応（Aから2か所へリンク → 0.5 ずつ） */
      var lk = mnCue(p, 0.10, 0.56);
      var ma = mnCue(p, 0.30, 0.72);
      mn4DrawGraph(g, a, { p: [0.25, 0.25, 0.25, 0.25], linkOn: lk, hiNode: 0 });
      if (!g.narrow) {
        mn4DrawMatrix(g, a, [
          ['0', '0', '0.5', '0'],
          ['0.5', '0', '0', '0'],
          ['0.5', '1', '0', '1'],
          ['0', '0', '0.5', '0']
        ], a * ma, function (r, c) { return (c === 0 && (r === 1 || r === 2)) ? C.verm : null; });
        if (p > 0.55) {
          text('Aから2か所(B, C)へ分かれる → 半分ずつの 0.5', W * 0.74, H * 0.87, {
            size: mnAxisSize(), color: C.verm, weight: 700, alpha: a * mnCue(p, 0.55, 0.78), maxWidth: W * 0.44
          });
        }
      } else {
        mnValueStrip(['Aから2か所(B, C)へ → 半分ずつの 0.5',
          'つながりがなければ 0 を書き込む'], a * ma, H * 0.10);
      }
      mnHeading(['リンクの地図は、そのまま行列になる'], a * 0.9, H * 0.045);

    } else if (step === 1) {
      /* ページランク：最初の点数(25%ずつ)に M を何度もかけると C に集まる */
      var t1 = Math.min(6, Math.round(mnCue(p, 0.12, 0.92) * 6));
      var pv = mn4P(t1);
      mn4DrawGraph(g, a, { p: pv, hiNode: 2 });
      /* 粒（リンクに沿って流れる点） */
      var i, j;
      for (i = 0; i < MN4_LINKS.length; i++) {
        var l = MN4_LINKS[i];
        var rev1 = (i === 3 || i === 5);
        var bw = (l[0] === 0 && l[1] === 1) ? -H * 0.03 : (rev1 ? H * 0.035 : 0);
        for (j = 0; j < 3; j++) {
          var u = ((p * 1.4 + j / 3 + i * 0.13) % 1);
          if (u <= 0 || u >= 1) continue;
          var q = mn4LinkPt(l[0], l[1], g, u, bw);
          ctx.save();
          ctx.globalAlpha = a * 0.75 * (1 - Math.abs(u - 0.5) * 1.2);
          ctx.fillStyle = C.verm;
          ctx.beginPath();
          ctx.arc(q[0], q[1], Math.max(1.8, 2.4 * f), 0, TAU2);
          ctx.fill();
          ctx.restore();
        }
      }
      mnValueStrip([g.narrow ? '最初の点数(25%ずつ)に M を ' + t1 + ' 回かける'
        : '最初の点数(25%ずつ)に M を ' + t1 + ' 回かける ／ ' + MN4_NAMES.map(function (n3, i3) {
          return n3 + ' ' + Math.round(pv[i3] * 100) + '%';
        }).join(' ')],
        a, H * 0.10);
      if (!g.narrow) mn4DrawMatrix(g, a, [
        ['0', '0', '0.5', '0'],
        ['0.5', '0', '0', '0'],
        ['0.5', '1', '0', '1'],
        ['0', '0', '0.5', '0']
      ], a * 0.5, null);
      mnHeading(['検索順位は、最初の点数に行列を何度もかけて決める'], a * 0.9, H * 0.045);

    } else if (step === 2) {
      /* 体験：t を動かして定常分布へ */
      var t = clamp(Math.round(S.mnrT), 0, 10);
      var pt = mn4P(t);
      mn4DrawGraph(g, a, { p: pt, hiNode: 2 });
      var txt = 't = ' + t + ' ／ ' + MN4_NAMES.map(function (nn, idx) {
        return nn + ' ' + Math.round(pt[idx] * 100) + '%';
      }).join(' ');
      if (!g.narrow) mn4DrawMatrix(g, a, [
        ['0', '0', '0.5', '0'],
        ['0.5', '0', '0', '0'],
        ['0.5', '1', '0', '1'],
        ['0', '0', '0.5', '0']
      ], a * 0.55, null);
      mnHeading(g.narrow ? ['掛ける回数 t で重要度が変わる'] : ['行列 M を掛ける回数 t を増やして、重要度の変化を見る'],
        a * 0.9, H * (g.narrow ? 0.025 : 0.035));
      mnValueStrip([
        { text: '条件：初期人気（25%ずつ）にリンク行列 M を t 回掛ける', size: g.narrow ? as : Math.max(14, as), color: C.indigo },
        { text: txt, size: mnNumSize() }
      ], a, g.narrow ? H * 0.12 : H * 0.095);
      var settle = (t >= 8);
      text(settle ? '約 22 / 11 / 44 / 22 % に落ち着いた' : 'かけるたびに C へ集まっていく',
        W * 0.5, H * 0.955, {
          size: mnNumSize(), weight: 700, color: settle ? C.verm : C.ink,
          alpha: a, maxWidth: W * 0.94
        });

    } else {
      /* M → M^2：2歩のつながり（行・列に A B C D ラベルを添える） */
      var nw = W < 620;
      var fsm = nw ? clamp(W * 0.025, 10.5, 14) : clamp(W * 0.019, 12, 19);
      var cg2 = fsm * 2.45, rg2 = fsm * 1.72;
      var m1x = nw ? W * 0.28 : W * 0.26, m2x = nw ? W * 0.74 : W * 0.72;
      var my1 = nw ? H * 0.44 : H * 0.48;
      var rv1 = mnCue(p, 0.04, 0.24), rv2 = mnCue(p, 0.34, 0.60), rv3 = mnCue(p, 0.58, 0.82);

      function drawRC(mx, my, alphaRC) {
        var r2, c2;
        for (c2 = 0; c2 < 4; c2++) {
          text(MN4_NAMES[c2], mx + (c2 - 1.5) * cg2, my - rg2 * 2.15, {
            size: Math.max(9.5, fsm * 0.88), color: C.indigo, alpha: alphaRC, weight: 700, maxWidth: cg2
          });
        }
        for (r2 = 0; r2 < 4; r2++) {
          text(MN4_NAMES[r2], mx - cg2 * 2.15, my + (r2 - 1.5) * rg2, {
            size: Math.max(9.5, fsm * 0.88), color: C.light, alpha: alphaRC, weight: 700, maxWidth: cg2
          });
        }
      }

      text('M', m1x, my1 - rg2 * 2.95, { size: mnNumSize(), alpha: a * rv1, weight: 700, maxWidth: W * 0.1 });
      drawRC(m1x, my1, a * rv1);
      mnMatrixAt(m1x, my1, [
        ['0', '0', '0.5', '0'],
        ['0.5', '0', '0', '0'],
        ['0.5', '1', '0', '1'],
        ['0', '0', '0.5', '0']
      ], a * rv1, { size: fsm, colGap: cg2, rowGap: rg2, seed: 995 });
      text('1歩で届く先', m1x, my1 + rg2 * 2.65, {
        size: mnAxisSize(), color: C.light, alpha: a * rv1, maxWidth: W * 0.3
      });

      text('2乗 (M\u00D7M)', (m1x + m2x) / 2, my1 - mnAxisSize() * 1.6, {
        size: mnAxisSize(), color: C.verm, alpha: a * rv2, weight: 700, maxWidth: W * 0.2
      });
      text('\u2192', (m1x + m2x) / 2, my1, {
        size: mnNumSize() * 1.5, color: C.verm, alpha: a * rv2, weight: 700
      });
      text('M\u00B2', m2x, my1 - rg2 * 2.95, { size: mnNumSize(), alpha: a * rv2, weight: 700, maxWidth: W * 0.12 });
      drawRC(m2x, my1, a * rv2);
      mnMatrixAt(m2x, my1, [
        ['0.25', '0.50', '0', '0.50'],
        ['0', '0', '0.25', '0'],
        ['0.50', '0', '0.75', '0'],
        ['0.25', '0.50', '0', '0.50']
      ], a * rv2, { size: fsm, colGap: cg2, rowGap: rg2, seed: 996 });
      text('2歩で届く先', m2x, my1 + rg2 * 2.65, {
        size: mnAxisSize(), color: C.light, alpha: a * rv2, maxWidth: W * 0.3
      });

      if (rv3 > 0.01) {
        var lines = nw
          ? ['1歩：A\u2192B, C', '2歩：A\u2192C が 0.5', 'A\u2192A 0.25・A\u2192D 0.25']
          : ['A から 2 歩：B 経由で C へ 0.5、C 経由で A へ 0.25・D へ 0.25'];
        mnValueStrip(lines, a * rv3, nw ? H * 0.68 : H * 0.82);
      }
      mnHeading(['2乗すると、2歩で届く先が分かる'], a * 0.9, H * 0.045);
    }
  }

  /* ================================================================== */
  /* Scene 5：AIの頭脳は「巨大な行列とネットワーク」                       */
  /* ================================================================== */
  var MN5_W1 = [
    [0.6, -0.2, 0.4],
    [0.3, 0.8, 0.1],
    [-0.4, 0.5, 0.7],
    [0.2, 0.1, 0.9]
  ];
  var MN5_W2 = [
    [1.7, 1.5, 1.3, 1.1],
    [0.1, 0.2, 0.3, 0.4]
  ];
  var MN5_X = [0.8, 0.5, 0.2];
  function mn5Sig(v) { return 1 / (1 + Math.exp(-v)); }
  function mn5Run() {
    var raw = [], h = [], i, j, s;
    for (i = 0; i < 4; i++) {
      s = 0;
      for (j = 0; j < 3; j++) s += MN5_W1[i][j] * MN5_X[j];
      raw.push(s);
      h.push(mn5Sig(s));
    }
    var y = [];
    for (i = 0; i < 2; i++) {
      s = 0;
      for (j = 0; j < 4; j++) s += MN5_W2[i][j] * h[j];
      y.push(s);
    }
    var cat = 1 / (1 + Math.exp(-(y[0] - y[1])));
    return { raw: raw, h: h, y: y, cat: cat };
  }

  function mn5Enter(step) {
    mnEnterScene(5);
    mn5Reset();
    S.mn5Step = step;
    S.mn5P = 0;
  }
  function mn5Tick(step, ms) {
    S.mn5Step = step;
    S.mn5Ms = ms;
    S.mn5P = clamp(ms / MN5_DUR[step], 0, 1);
  }
  function mn5Geo() {
    var narrow = W < 620;
    return {
      narrow: narrow,
      /* 広幅ではネットワークを左寄り(0.10..0.52)に配置し、右隣に重みの表(行列)を並べる */
      xs: [W * (narrow ? 0.14 : 0.10), W * (narrow ? 0.46 : 0.31), W * (narrow ? 0.80 : 0.52)],
      y0: H * (narrow ? 0.30 : 0.30),
      y1: H * (narrow ? 0.74 : 0.78),
      rad: Math.max(6, Math.min(W * 0.020, H * 0.032))
    };
  }
  function mn5Nodes(g) {
    var ins = [], hid = [], out = [], i;
    for (i = 0; i < 3; i++) ins.push([g.xs[0], lerp(g.y0, g.y1, (i + 0.5) / 3)]);
    for (i = 0; i < 4; i++) hid.push([g.xs[1], lerp(g.y0, g.y1, (i + 0.5) / 4)]);
    for (i = 0; i < 2; i++) out.push([g.xs[2], lerp(g.y0, g.y1, (i + 0.5) / 2)]);
    return { ins: ins, hid: hid, out: out };
  }

  function mn5DrawNN(g, a, opt) {
    var nd = mn5Nodes(g);
    var f = mnF(), as = mnAxisSize();
    var i, j;
    opt = opt || {};
    var boost = opt.learnBoost || 0;
    /* 重みの線（W1） */
    for (i = 0; i < 4; i++) {
      for (j = 0; j < 3; j++) {
        var w1 = MN5_W1[i][j];
        inkPts([nd.ins[j], nd.hid[i]], {
          color: w1 >= 0 ? C.indigo : C.light,
          width: Math.max(0.8, 0.7 + Math.abs(w1) * 2.0),
          jitter: 0.2, seed: 1010 + i * 3 + j,
          alpha: a * (opt.wA == null ? 0.5 : opt.wA) * (0.35 + Math.abs(w1) * 0.55)
        });
      }
    }
    for (i = 0; i < 2; i++) {
      for (j = 0; j < 4; j++) {
        var w2 = MN5_W2[i][j] + (i === 0 ? boost * 0.55 : 0);
        inkPts([nd.hid[j], nd.out[i]], {
          color: i === 0 ? C.verm : C.light,
          width: Math.max(0.8, 0.7 + Math.abs(w2) * 1.6),
          jitter: 0.2, seed: 1040 + i * 4 + j,
          alpha: a * (opt.wA == null ? 0.5 : opt.wA) * (0.35 + Math.abs(w2) * 0.45)
        });
      }
    }
    /* ノード */
    function node(pt, col, fill, lab) {
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = fill;
      ctx.strokeStyle = col;
      ctx.lineWidth = Math.max(1.1, 1.4 * f);
      ctx.beginPath();
      ctx.arc(pt[0], pt[1], g.rad, 0, TAU2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      if (lab) {
        text(lab, pt[0], pt[1] + 0.5, {
          size: Math.max(9.5, mnNumSize() * 0.86), color: col, alpha: a, maxWidth: g.rad * 2.2
        });
      }
    }
    for (i = 0; i < 3; i++) node(nd.ins[i], C.ink, '#FBF9F2', MN5_X[i].toFixed(1));
    for (i = 0; i < 4; i++) node(nd.hid[i], C.indigo, '#FBF9F2', opt.showH ? opt.h[i].toFixed(2) : '');
    for (i = 0; i < 2; i++) node(nd.out[i], i === 0 ? C.verm : C.ink, '#FBF9F2', opt.showY ? opt.y[i].toFixed(2) : '');
    /* 出力ラベル */
    text('猫', nd.out[0][0], nd.out[0][1] - g.rad - as * 1.1, {
      size: mnNumSize(), weight: 700, color: C.verm, alpha: a, maxWidth: W * 0.14
    });
    text('犬', nd.out[1][0], nd.out[1][1] - g.rad - as * 1.1, {
      size: mnNumSize(), weight: 700, color: C.ink, alpha: a, maxWidth: W * 0.14
    });
    /* 層の見出しと入力特徴ラベル */
    var featLabels = ['耳', '色', '形'];
    for (i = 0; i < 3; i++) {
      text(featLabels[i], nd.ins[i][0] - g.rad - as * 0.55, nd.ins[i][1] + 0.5, {
        size: as, align: 'right', color: C.indigo, alpha: a * 0.92, weight: 700, maxWidth: W * 0.10
      });
    }
    text(g.narrow ? '写真の特徴' : '写真の特徴（耳・色・形）', g.xs[0], g.y0 - as * 1.6, {
      size: as, color: C.indigo, alpha: a, weight: 700, maxWidth: W * 0.24
    });
    text('中間', g.xs[1], g.y0 - as * 1.6, { size: as, color: C.light, alpha: a, maxWidth: W * 0.2 });
    text('出力', g.xs[2], g.y0 - as * 1.6, { size: as, color: C.light, alpha: a, maxWidth: W * 0.2 });
  }

  function mn5Draw(a) {
    if (a <= 0.01) return;
    var step = S.mn5Step | 0;
    var p = S.mn5P || 0;
    var g = mn5Geo();
    var f = mnF();
    var as = mnAxisSize();
    var run = mn5Run();

    if (step === 0) {
      /* ネットワークの線の強さ ＝ すぐ隣の「重みの行列（表）」 → 猫 94% */
      var rvN = mnCue(p, 0.02, 0.24);
      var rvH = mnCue(p, 0.24, 0.50);
      var rvY = mnCue(p, 0.48, 0.74);
      var rvCat = mnCue(p, 0.70, 0.90);
      mn5DrawNN(g, a, { wA: rvN, showH: rvH > 0.5, h: run.h, showY: rvY > 0.5, y: run.y });
      if (rvCat > 0.01) {
        var cpt = [g.xs[2], lerp(g.y0, g.y1, 0.25)];
        ctx.save();
        ctx.globalAlpha = a * rvCat * 0.9;
        ctx.strokeStyle = C.verm;
        ctx.lineWidth = Math.max(2, 2.6 * f);
        ctx.beginPath();
        ctx.arc(cpt[0], cpt[1], g.rad * 1.9, 0, TAU2);
        ctx.stroke();
        ctx.restore();
        text('猫 ' + (run.cat * 100).toFixed(0) + '%', cpt[0], cpt[1] + g.rad * 2.9, {
          size: mnNumSize(), weight: 700, color: C.verm, alpha: a * rvCat, maxWidth: W * 0.2
        });
      }
      /* 右隣に「線の強さを並べた小さな行列（重みの表）」を実際に描く */
      if (!g.narrow && rvH > 0.02) {
        var mx = W * 0.77, my = H * 0.53;
        text('線の強さの表（重み行列）', mx, my - H * 0.16, {
          size: as, color: C.indigo, alpha: a * rvH, weight: 700, maxWidth: W * 0.34
        });
        text('猫の線', mx - W * 0.14, my - H * 0.032, {
          size: as, align: 'right', color: C.verm, alpha: a * rvH, weight: 700, maxWidth: W * 0.12
        });
        text('犬の線', mx - W * 0.14, my + H * 0.032, {
          size: as, align: 'right', color: C.light, alpha: a * rvH, weight: 700, maxWidth: W * 0.12
        });
        mnMatrixAt(mx + W * 0.015, my, [
          ['1.7', '1.5', '1.3', '1.1'],
          ['0.1', '0.2', '0.3', '0.4']
        ], a * rvH, {
          size: Math.max(12, Math.min(16, W * 0.013)),
          hi: function (r) { return r === 0 ? C.verm : C.light; },
          seed: 1051
        });
        text('太い線ほど大きい数字が入る', mx, my + H * 0.15, {
          size: as, color: C.ink, alpha: a * rvH * 0.9, maxWidth: W * 0.34
        });
      }
      mnValueStrip([
        '入力×線の強さ（行列）→判定（写真の特徴を掛けて足し、猫・犬の点数を計算）'
      ], a * mnCue(p, 0.12, 0.36), H * (g.narrow ? 0.12 : 0.13));
      mnHeading(['線の強さが、そのまま行列の数字'], a * 0.9, H * 0.045);

    } else if (step === 1) {
      /* 学習：答えとのズレを減らすように、表の数字（線の太さ）を少しずつ書き直す */
      var rvE = mnCue(p, 0.04, 0.28);
      var rvU = mnCue(p, 0.26, 0.72);
      var rvA2 = mnCue(p, 0.56, 0.84);
      mn5DrawNN(g, a, { wA: 1, showH: true, h: run.h, showY: true, y: run.y, learnBoost: rvU });
      var err = 1 - run.cat;
      var eta = 0.6, i2, curRow = [];
      for (i2 = 0; i2 < 4; i2++) {
        var delta = eta * err * run.h[i2] * rvU;
        curRow.push((MN5_W2[0][i2] + delta).toFixed(2));
      }
      if (rvE > 0.01) {
        mnValueStrip([
          { text: '正解 1.00 ／ いまの出力 ' + run.cat.toFixed(2) + '（ズレ ' + err.toFixed(2) + '）',
            size: mnNumSize(), color: C.verm }
        ], a * rvE, H * (g.narrow ? 0.12 : 0.13));
      }
      /* 右隣に書き換わっていく重み行列を表示 */
      if (!g.narrow && rvU > 0.02) {
        var mx2 = W * 0.77, my2 = H * 0.53;
        text('猫の行の数字を少しずつ書き直す', mx2, my2 - H * 0.16, {
          size: as, color: C.verm, alpha: a * rvU, weight: 700, maxWidth: W * 0.36
        });
        mnMatrixAt(mx2, my2, [
          curRow,
          ['0.10', '0.20', '0.30', '0.40']
        ], a * rvU, {
          size: Math.max(12, Math.min(15, W * 0.0125)),
          hi: function (r) { return r === 0 ? C.verm : C.light; },
          seed: 1052
        });
        text('1.70 → ' + curRow[0] + ' …（線の太さも少しアップ）', mx2, my2 + H * 0.15, {
          size: as, color: C.indigo, alpha: a * rvU, weight: 700, maxWidth: W * 0.38
        });
      } else if (g.narrow && rvU > 0.02) {
        mnValueStrip(['猫の行：' + curRow.join(' ')], a * rvU, H * 0.21);
      }
      if (rvA2 > 0.01) {
        text('答えとのズレを減らすように、表の数字（線の太さ）を少しずつ書き直す',
          W * 0.5, H * 0.90, {
            size: mnNumSize(), weight: 700, color: C.verm, alpha: a * rvA2, maxWidth: W * 0.94
          });
      }
      mnHeading(['AIの学習は、行列の数字を少しずつ書き直すこと'], a * 0.9, H * 0.045);

    } else {
      /* GPU：12個のかけ算が「本当に一斉に並列で」光るアニメーション */
      var rvAll = mnCue(p, 0.10, 0.38);
      /* 一斉に光るパルス（全員が同じタイミングで同時に計算する） */
      var pulse = 0.55 + 0.45 * Math.sin(clamp((p - 0.35) / 0.55, 0, 1) * Math.PI * 3);
      var glow = rvAll * (p > 0.35 ? pulse : 1);
      var rows = 3, cols = 4, i3, j3;
      var bx0 = W * 0.12, bx1 = Math.min(W * 0.88, mnRight());
      var by0 = H * (g.narrow ? 0.30 : 0.32), by1 = H * (g.narrow ? 0.72 : 0.76);
      var cw = (bx1 - bx0) / cols, chh = (by1 - by0) / rows;
      var cs = Math.min(cw * 0.56, chh * 0.62, H * 0.115);
      var gx = (bx0 + bx1) / 2 - cw * (cols - 1) / 2;
      var gy = (by0 + by1) / 2 - chh * (rows - 1) / 2;
      for (j3 = 0; j3 < cols; j3++) {
        var lx = gx + j3 * cw;
        inkPts([[lx, by0 - H * 0.05], [lx, by1 + H * 0.05]], {
          color: C.light, width: 1, jitter: 0.1, seed: 1060 + j3, alpha: a * 0.22, dash: [3, 5]
        });
      }
      for (i3 = 0; i3 < rows; i3++) {
        for (j3 = 0; j3 < cols; j3++) {
          if (rvAll <= 0.01) continue;
          var cx = gx + j3 * cw, cy = gy + i3 * chh;
          ctx.save();
          ctx.globalAlpha = a * rvAll * (0.55 + 0.45 * glow);
          ctx.fillStyle = 'rgba(217,78,65,' + (0.10 + 0.14 * glow).toFixed(2) + ')';
          ctx.strokeStyle = C.verm;
          ctx.lineWidth = Math.max(1.2, (1.4 + 0.6 * glow) * f);
          roundRectPath(cx - cs / 2, cy - cs / 2, cs, cs, Math.min(6, cs * 0.18));
          ctx.fill();
          ctx.stroke();
          ctx.restore();
          text('\u00D7', cx, cy, {
            size: Math.max(10, Math.min(cs * 0.62, mnNumSize() * 1.15)),
            color: C.verm, alpha: a * rvAll, weight: 700
          });
        }
      }
      /* 4本の並列レーン矢印も一斉に同時発進 */
      if (rvAll > 0.2) {
        var arrA = a * clamp((rvAll - 0.2) / 0.5, 0, 1);
        for (j3 = 0; j3 < cols; j3++) {
          var mx3 = gx + j3 * cw;
          lineWithArrow(mx3, by1 + H * 0.055, mx3, by1 + H * 0.015,
            C.verm, Math.max(1.3, 1.6 * f), arrA * 0.9);
        }
      }
      mnValueStrip([g.narrow ? '12個のかけ算を一斉に同時計算！'
        : '4\u00D73 = 12 個のかけ算を、12 個の回路が一斉に並列処理！'], a,
        g.narrow ? H * 0.12 : H * 0.14);
      text('GPU が AI に強い理由は、行列の並列計算', W * 0.5, H * 0.90, {
        size: mnNumSize(), weight: 700, alpha: a * mnCue(p, 0.45, 0.65), maxWidth: W * 0.94
      });
      mnHeading(['行列のかけ算は、一斉に同時にやれる'], a * 0.9, H * 0.045);
    }
  }

  /* ================================================================== */
  /* Scene 6：変換とつながりで世界を読み解く（汎用エンジン）               */
  /* ================================================================== */
  function mn6Enter(step) {
    mnEnterScene(6);
    s6gEnter(MN6, S.mn6, step);
  }
  function mn6Tick(step, ms) {
    s6gTick(MN6, S.mn6, step, ms);
  }

  function mn6Draw(a) {
    var st = S.mn6;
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
      for (i = 0; i < 6; i++) { blank(MN6.recap[i], 'label'); blank(MN6.recap[i], 'lines'); }
    }
    if (mobileCards) {
      for (i = 0; i < 5; i++) { blank(MN6.types[i], 'title'); blank(MN6.types[i], 'sub'); }
    }
    if (st.gridA > 0.01) {
      L = s6gGridGeo(MN6);
      stackGrid = !!L.stack;
      if (stackGrid) for (i = 0; i < 24; i++) blank(MN6.examples[i], 'label');
    }

    drawScene6Generic(MN6, st, a);

    for (i = saved.length - 1; i >= 0; i--) saved[i].o[saved[i].k] = saved[i].v;

    /* --- 見出し・タイトル --- */
    if (st.baseA > 0.01) {
      mnHeading(['6つの場面の、どこにも行列と網'], a * st.baseA * 0.9, H * 0.07);
    }
    if (st.kindsA > 0.01) {
      var kt = '行列とネットワークの使い方 5つ';
      text(kt, W / 2, (W < 560) ? H * 0.055 : H * 0.13, {
        size: mnHeadSize(kt), weight: 700, alpha: a * st.kindsA * 0.78, maxWidth: W * 0.94
      });
    }
    if (st.gridA > 0.01) {
      var gs = W < 620 ? '数やつながりを一気に解く場所なら、何でも。'
        : 'たくさんの数やつながりを、一気に解く場所なら何でも。';
      var hfs = Math.max(10, 11 * fx());
      text(gs, W / 2, H * 0.045 + hfs * 1.45 * 0.5, {
        size: mnHeadSize(gs), weight: 700, alpha: a * st.gridA, maxWidth: W * 0.94
      });
    }

    /* --- recap のラベル（狭幅でも 9.5px 以上） --- */
    if (st.baseA > 0.01) {
      var g = s6gRecapGeo();
      var rad = clamp(H * (g.narrow ? 0.058 : 0.052), 8.5, 30);
      var lfs = Math.max(9.5, Math.min(12.5, 11 * fx()));
      var lgap = lfs * 1.18;
      for (i = 0; i < 6; i++) {
        var p = s6gRecapPt(0.10 + i * 0.158, g);
        var on = clamp(st.dot[i] || 0, 0, 1);
        var cur = (st.cur === i);
        var col = cur ? C.verm : (on > 0.02 ? C.ink : C.light);
        var labLines = (g.narrow && MN6_RECAP_TEXT[i].lines) ? MN6_RECAP_TEXT[i].lines : [MN6_RECAP_TEXT[i].label];
        for (var li = 0; li < labLines.length; li++) {
          text(labLines[li], p[0], p[1] + rad + lfs * 0.95 + lgap * li, {
            size: lfs, color: col, alpha: a * (on > 0.02 ? 0.95 : 0.55),
            maxWidth: (g.x1 - g.x0) * 0.158 * 1.35
          });
        }
      }
    }

    /* --- 狭幅の型カード（エンジンは 10 / 9.4px） --- */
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
        text(MN6_TYPE_TEXT[i][0], tx, cy + cardH * 0.36, {
          size: tsz, align: 'left', color: colT, alpha: aa, weight: 700, maxWidth: tw
        });
        text(MN6_TYPE_TEXT[i][1], tx, cy + cardH * 0.72, {
          size: ssz, align: 'left', color: colT, alpha: aa * 0.9, maxWidth: tw
        });
      }
    }

    /* --- 狭幅の事例グリッド（ラベルを描き直す） --- */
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
          text(MN6_EX_LABELS[i], cx2 + L.cw / 2, cy2 + L.ch * 0.78, {
            size: lsz, color: C.verm, alpha: al * lit, maxWidth: L.cw - 2
          });
        }
        if (lit < 0.98) {
          text(MN6_EX_LABELS[i], cx2 + L.cw / 2, cy2 + L.ch * 0.78, {
            size: lsz, color: C.ink, alpha: al * (1 - lit), maxWidth: L.cw - 2
          });
        }
      }
    }
  }

  var MN6_SAY_RECAP = '空間を動かす行列、面積の倍率、カーナビの最短経路、検索順位の計算、AIのネットワーク、並列の高速計算。どれも行列とネットワークが働いていました。';
  var MN6_SAY_K1 = '行列とネットワークの使い方は、大きく五つあります。一つ目は、図形や3D空間をまとめて変形・投影すること。二つ目は、面積の倍率を測り、逆行列で元の形へ戻すこと。三つ目は、地図や路線から最短の道筋を探すこと。';
  var MN6_SAY_K2 = '四つ目は、SNSやウェブのつながりから中心や重要度を見つけること。五つ目は、巨大なデータとAIの計算を並列で高速にこなすことです。';
  var MN6_SAY_MANY = 'たくさんの数やつながりを一気に解く場面なら、なんでも。3Dゲーム、CG映画、画像加工、VR投影、カーナビ、乗換案内、宅配ルート、航空網、電力網、通信網、検索順位、SNS解析。生成AI、画像認識、翻訳AI、自動運転、ロボット制御、建築解析、産業連関、交通渋滞、感染症網、推薦機能、時間割作成、量子ゲート。';

  /* 点灯時刻は MP3 の無音区間を実測して同期（voiceAt 0.3s 加算済み） */
  var MN6_RECAP_T = [300, 2700, 4540, 6560, 8620, 10600];
  var MN6_K1_T = [5220, 9740, 12900];
  var MN6_K2_T = [300, 6160];
  var MN6_EX_T = [
    4560, 5590, 6610, 7490, 8540, 9260, 10290, 11230, 12110, 12890, 13840, 14850,
    16760, 17860, 18860, 19900, 20880, 21970, 23050, 24100, 25240, 26340, 27440, 28590
  ];

  var MN6_EX_LABELS = [
    '3Dゲーム', 'CG映画', '画像加工', 'VR投影', 'カーナビ', '乗換案内',
    '宅配経路', '航空網', '電力網', '通信網', '検索順位', 'SNS解析',
    '生成AI', '画像認識', '翻訳AI', '自動運転', 'ロボ制御', '建築解析',
    '産業連関', '渋滞網', '感染経路', '推薦機能', '時間割', '量子回路'
  ];

  /* --- recap の線画（変形格子 / 面積 / 最短経路 / リンク円 / NN / 並列） --- */
  function mn6RecapIcon(kind, c, x, y, s) {
    var i, t, px, py;
    if (kind === 0) {
      /* 傾いた格子と行列カッコ */
      c.beginPath();
      c.moveTo(x - s * 0.62, y + s * 0.56);
      c.lineTo(x + s * 0.26, y + s * 0.56);
      c.lineTo(x + s * 0.66, y + s * 0.10);
      c.lineTo(x - s * 0.22, y + s * 0.10);
      c.closePath();
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.62, y + s * 0.56);
      c.lineTo(x - s * 0.22, y + s * 0.10);
      c.moveTo(x + s * 0.26, y + s * 0.56);
      c.lineTo(x + s * 0.66, y + s * 0.10);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.90, y - s * 0.58);
      c.lineTo(x - s * 0.74, y - s * 0.58);
      c.lineTo(x - s * 0.74, y + s * 0.20);
      c.lineTo(x - s * 0.90, y + s * 0.20);
      c.stroke();
    } else if (kind === 1) {
      /* 面積：四角と斜線 */
      c.beginPath();
      c.moveTo(x - s * 0.72, y + s * 0.52);
      c.lineTo(x + s * 0.52, y + s * 0.52);
      c.lineTo(x + s * 0.52, y - s * 0.30);
      c.lineTo(x - s * 0.72, y - s * 0.30);
      c.closePath();
      c.stroke();
      for (i = 0; i < 4; i++) {
        c.beginPath();
        c.moveTo(x - s * 0.72 + i * s * 0.34, y - s * 0.30);
        c.lineTo(x - s * 0.52 + i * s * 0.34, y + s * 0.52);
        c.stroke();
      }
      c.beginPath();
      c.arc(x + s * 0.52, y + s * 0.52, s * 0.12, 0, Math.PI * 2);
      c.stroke();
    } else if (kind === 2) {
      /* 最短経路：ノードと太い経路 */
      var pts = [[-0.74, 0.34], [-0.18, -0.30], [0.30, 0.20], [0.76, -0.24]];
      for (i = 0; i < pts.length; i++) {
        c.beginPath();
        c.arc(x + pts[i][0] * s, y + pts[i][1] * s, s * 0.13, 0, Math.PI * 2);
        c.stroke();
      }
      c.beginPath();
      c.moveTo(x + pts[0][0] * s, y + pts[0][1] * s);
      for (i = 1; i < pts.length; i++) c.lineTo(x + pts[i][0] * s, y + pts[i][1] * s);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.74, y + s * 0.70);
      c.lineTo(x + s * 0.76, y + s * 0.70);
      c.stroke();
    } else if (kind === 3) {
      /* 重要度：矢印が集まる中心円 */
      c.beginPath();
      c.arc(x + s * 0.06, y - s * 0.02, s * 0.36, 0, Math.PI * 2);
      c.stroke();
      for (i = 0; i < 4; i++) {
        t = i * Math.PI / 2 + 0.4;
        px = x + s * 0.06 + Math.cos(t) * s * 0.78;
        py = y - s * 0.02 + Math.sin(t) * s * 0.78;
        c.beginPath();
        c.arc(px, py, s * 0.11, 0, Math.PI * 2);
        c.stroke();
        c.beginPath();
        c.moveTo(px + (x + s * 0.06 - px) * 0.34, py + (y - s * 0.02 - py) * 0.34);
        c.lineTo(x + s * 0.06 + Math.cos(t) * s * 0.36, y - s * 0.02 + Math.sin(t) * s * 0.36);
        c.stroke();
      }
    } else if (kind === 4) {
      /* ニューラル網：3層 */
      var L = [[-0.78, [-0.24, 0.24]], [0, [-0.38, -0.12, 0.12, 0.38]], [0.78, [-0.20, 0.20]]];
      var li, j, k;
      for (li = 0; li < 2; li++) {
        for (j = 0; j < L[li][1].length; j++) {
          for (k = 0; k < L[li + 1][1].length; k++) {
            c.beginPath();
            c.moveTo(x + L[li][0] * s, y + L[li][1][j] * s);
            c.lineTo(x + L[li + 1][0] * s, y + L[li + 1][1][k] * s);
            c.stroke();
          }
        }
      }
      for (li = 0; li < 3; li++) {
        for (j = 0; j < L[li][1].length; j++) {
          c.beginPath();
          c.arc(x + L[li][0] * s, y + L[li][1][j] * s, s * 0.09, 0, Math.PI * 2);
          c.fill();
        }
      }
    } else {
      /* 並列レーン */
      for (i = -1; i <= 1; i++) {
        c.beginPath();
        c.moveTo(x - s * 0.82, y + i * s * 0.34);
        c.lineTo(x + s * 0.20, y + i * s * 0.34);
        c.stroke();
        c.beginPath();
        c.moveTo(x + s * 0.30, y + i * s * 0.34);
        c.lineTo(x + s * 0.82, y + i * s * 0.34);
        c.stroke();
        c.beginPath();
        c.moveTo(x + s * 0.20, y + i * s * 0.34 - s * 0.14);
        c.lineTo(x + s * 0.32, y + i * s * 0.34);
        c.lineTo(x + s * 0.20, y + i * s * 0.34 + s * 0.14);
        c.stroke();
      }
      c.beginPath();
      c.moveTo(x - s * 0.06, y - s * 0.54);
      c.lineTo(x + s * 0.06, y + s * 0.54);
      c.stroke();
    }
  }

  /* --- 5つの型の線画 -------------------------------------------------- */
  function mn6TypeGlyph(kind, c, x, y, s) {
    var i;
    if (kind === 0) {
      /* 空間を変形：傾いた格子と行列カッコ */
      c.beginPath();
      c.moveTo(x - s * 0.86, y + s * 0.50);
      c.lineTo(x - s * 0.10, y + s * 0.50);
      c.lineTo(x + s * 0.44, y - s * 0.16);
      c.lineTo(x - s * 0.32, y - s * 0.16);
      c.closePath();
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.86, y + s * 0.50);
      c.lineTo(x - s * 0.32, y - s * 0.16);
      c.moveTo(x - s * 0.10, y + s * 0.50);
      c.lineTo(x + s * 0.44, y - s * 0.16);
      c.stroke();
      c.beginPath();
      c.moveTo(x + s * 0.62, y - s * 0.50);
      c.lineTo(x + s * 0.76, y - s * 0.50);
      c.lineTo(x + s * 0.76, y + s * 0.28);
      c.lineTo(x + s * 0.62, y + s * 0.28);
      c.stroke();
      c.beginPath();
      c.moveTo(x + s * 0.90, y - s * 0.50);
      c.lineTo(x + s * 0.76, y - s * 0.50);
      c.moveTo(x + s * 0.90, y + s * 0.28);
      c.lineTo(x + s * 0.76, y + s * 0.28);
      c.stroke();
    } else if (kind === 1) {
      /* まとめて解く：並ぶ行と列のブロック（連立方程式） */
      for (i = -1; i <= 1; i++) {
        c.beginPath();
        c.moveTo(x - s * 0.78, y + i * s * 0.30);
        c.lineTo(x + s * 0.12, y + i * s * 0.30);
        c.stroke();
      }
      c.beginPath();
      c.moveTo(x + s * 0.30, y - s * 0.46);
      c.lineTo(x + s * 0.62, y - s * 0.46);
      c.lineTo(x + s * 0.62, y + s * 0.46);
      c.lineTo(x + s * 0.30, y + s * 0.46);
      c.stroke();
      for (i = -1; i <= 1; i++) {
        c.beginPath();
        c.moveTo(x + s * 0.74, y + i * s * 0.30);
        c.lineTo(x + s * 0.92, y + i * s * 0.30);
        c.stroke();
      }
    } else if (kind === 2) {
      /* 最短を探す：頂点間の太い経路 */
      var P = [[-0.82, 0.40], [-0.26, -0.20], [0.24, 0.30], [0.82, -0.10]];
      for (i = 0; i < P.length; i++) {
        c.beginPath();
        c.arc(x + P[i][0] * s, y + P[i][1] * s, s * 0.14, 0, Math.PI * 2);
        c.stroke();
      }
      c.beginPath();
      c.moveTo(x + P[0][0] * s, y + P[0][1] * s);
      c.lineTo(x + P[1][0] * s, y + P[1][1] * s);
      c.lineTo(x + P[2][0] * s, y + P[2][1] * s);
      c.lineTo(x + P[3][0] * s, y + P[3][1] * s);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.82, y + s * 0.72);
      c.lineTo(x + s * 0.82, y + s * 0.72);
      c.stroke();
    } else if (kind === 3) {
      /* 重要度を読む：矢印が集まる大きな中心円 */
      c.beginPath();
      c.arc(x, y, s * 0.40, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.arc(x, y, s * 0.16, 0, Math.PI * 2);
      c.stroke();
      for (i = 0; i < 4; i++) {
        var ang = i * Math.PI / 2 + Math.PI / 4;
        var ax = x + Math.cos(ang) * s * 0.90, ay = y + Math.sin(ang) * s * 0.90;
        c.beginPath();
        c.arc(ax, ay, s * 0.12, 0, Math.PI * 2);
        c.stroke();
        c.beginPath();
        c.moveTo(ax + (x - ax) * 0.30, ay + (y - ay) * 0.30);
        c.lineTo(x + Math.cos(ang) * s * 0.40, y + Math.sin(ang) * s * 0.40);
        c.stroke();
      }
    } else {
      /* AIを動かす：3層のノード網 */
      var LY = [[-0.78, [-0.26, 0.26]], [0, [-0.40, -0.14, 0.14, 0.40]], [0.78, [-0.22, 0.22]]];
      var li, j, k;
      for (li = 0; li < 2; li++) {
        for (j = 0; j < LY[li][1].length; j++) {
          for (k = 0; k < LY[li + 1][1].length; k++) {
            c.beginPath();
            c.moveTo(x + LY[li][0] * s, y + LY[li][1][j] * s);
            c.lineTo(x + LY[li + 1][0] * s, y + LY[li + 1][1][k] * s);
            c.stroke();
          }
        }
      }
      for (li = 0; li < 3; li++) {
        for (j = 0; j < LY[li][1].length; j++) {
          c.beginPath();
          c.arc(x + LY[li][0] * s, y + LY[li][1][j] * s, s * 0.10, 0, Math.PI * 2);
          c.stroke();
        }
      }
    }
  }

  /* --- 24事例の線画 -------------------------------------------------- */
  function mn6ExGlyph(k, c, x, y, s) {
    var i, t, px, py;
    if (k === 0) {
      /* 3Dゲーム：立方体 */
      c.beginPath();
      c.rect(x - s * 0.44, y - s * 0.30, s * 0.62, s * 0.62);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.44, y - s * 0.30);
      c.lineTo(x - s * 0.20, y - s * 0.58);
      c.lineTo(x + s * 0.42, y - s * 0.58);
      c.lineTo(x + s * 0.18, y - s * 0.30);
      c.stroke();
      c.beginPath();
      c.moveTo(x + s * 0.42, y - s * 0.58);
      c.lineTo(x + s * 0.42, y + s * 0.04);
      c.lineTo(x + s * 0.18, y + s * 0.32);
      c.stroke();
    } else if (k === 1) {
      /* CG映画：フィルム枠と星 */
      c.beginPath();
      c.rect(x - s * 0.78, y - s * 0.46, s * 1.56, s * 0.92);
      c.stroke();
      for (i = -1; i <= 1; i++) {
        c.beginPath();
        c.rect(x - s * 0.70, y + i * s * 0.28 - s * 0.09, s * 0.12, s * 0.18);
        c.stroke();
        c.beginPath();
        c.rect(x + s * 0.58, y + i * s * 0.28 - s * 0.09, s * 0.12, s * 0.18);
        c.stroke();
      }
      for (i = 0; i < 5; i++) {
        t = -Math.PI / 2 + i * Math.PI * 0.4;
        px = x + Math.cos(t) * s * 0.30;
        py = y + Math.sin(t) * s * 0.30;
        c.beginPath();
        c.moveTo(px, py);
        c.lineTo(x + Math.cos(t + Math.PI * 0.2) * s * 0.14, y + Math.sin(t + Math.PI * 0.2) * s * 0.14);
        c.stroke();
      }
    } else if (k === 2) {
      /* 画像加工：写真枠と山 */
      c.beginPath();
      c.rect(x - s * 0.76, y - s * 0.46, s * 1.52, s * 0.92);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.70, y + s * 0.38);
      c.lineTo(x - s * 0.20, y - s * 0.14);
      c.lineTo(x + s * 0.14, y + s * 0.20);
      c.lineTo(x + s * 0.36, y - s * 0.02);
      c.lineTo(x + s * 0.70, y + s * 0.38);
      c.stroke();
      c.beginPath();
      c.arc(x + s * 0.46, y - s * 0.24, s * 0.11, 0, Math.PI * 2);
      c.stroke();
    } else if (k === 3) {
      /* VR投影：ゴーグル */
      c.beginPath();
      c.moveTo(x - s * 0.82, y - s * 0.22);
      c.lineTo(x - s * 0.58, y - s * 0.30);
      c.lineTo(x + s * 0.58, y - s * 0.30);
      c.lineTo(x + s * 0.82, y - s * 0.22);
      c.lineTo(x + s * 0.70, y + s * 0.30);
      c.lineTo(x + s * 0.30, y + s * 0.24);
      c.lineTo(x, y + s * 0.40);
      c.lineTo(x - s * 0.30, y + s * 0.24);
      c.lineTo(x - s * 0.70, y + s * 0.30);
      c.closePath();
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.28, y - s * 0.30);
      c.lineTo(x - s * 0.40, y - s * 0.62);
      c.moveTo(x + s * 0.28, y - s * 0.30);
      c.lineTo(x + s * 0.40, y - s * 0.62);
      c.stroke();
    } else if (k === 4) {
      /* カーナビ：曲がる道と矢印 */
      c.beginPath();
      c.moveTo(x - s * 0.72, y + s * 0.52);
      c.lineTo(x - s * 0.72, y - s * 0.06);
      c.lineTo(x + s * 0.10, y - s * 0.06);
      c.lineTo(x + s * 0.10, y - s * 0.44);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.20, y - s * 0.06);
      c.lineTo(x + s * 0.48, y - s * 0.06);
      c.stroke();
      c.beginPath();
      c.moveTo(x + s * 0.10, y - s * 0.58);
      c.lineTo(x + s * 0.10, y - s * 0.20);
      c.lineTo(x + s * 0.02, y - s * 0.30);
      c.moveTo(x + s * 0.10, y - s * 0.20);
      c.lineTo(x + s * 0.18, y - s * 0.30);
      c.stroke();
    } else if (k === 5) {
      /* 乗換案内：路線と駅、時計 */
      c.beginPath();
      c.arc(x - s * 0.52, y - s * 0.34, s * 0.12, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.arc(x + s * 0.44, y + s * 0.38, s * 0.12, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.52, y - s * 0.34);
      c.lineTo(x - s * 0.10, y + s * 0.38);
      c.lineTo(x + s * 0.44, y + s * 0.38);
      c.stroke();
      c.beginPath();
      c.arc(x + s * 0.34, y - s * 0.36, s * 0.24, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.moveTo(x + s * 0.34, y - s * 0.36);
      c.lineTo(x + s * 0.34, y - s * 0.50);
      c.moveTo(x + s * 0.34, y - s * 0.36);
      c.lineTo(x + s * 0.46, y - s * 0.30);
      c.stroke();
    } else if (k === 6) {
      /* 宅配経路：荷物と巡回線 */
      c.beginPath();
      c.rect(x - s * 0.34, y - s * 0.06, s * 0.52, s * 0.46);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.34, y + s * 0.08);
      c.lineTo(x + s * 0.18, y + s * 0.08);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.10, y - s * 0.06);
      c.lineTo(x - s * 0.10, y - s * 0.30);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.70, y + s * 0.62);
      c.quadraticCurveTo(x + s * 0.20, y + s * 0.02, x + s * 0.76, y + s * 0.58);
      c.stroke();
      c.beginPath();
      c.arc(x - s * 0.70, y + s * 0.62, s * 0.09, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.arc(x + s * 0.76, y + s * 0.58, s * 0.09, 0, Math.PI * 2);
      c.stroke();
    } else if (k === 7) {
      /* 航空網：地球と航路 */
      c.beginPath();
      c.arc(x, y, s * 0.52, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.52, y);
      c.lineTo(x + s * 0.52, y);
      c.moveTo(x, y - s * 0.52);
      c.lineTo(x, y + s * 0.52);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.38, y - s * 0.38);
      c.quadraticCurveTo(x, y - s * 0.86, x + s * 0.46, y - s * 0.20);
      c.stroke();
      c.beginPath();
      c.moveTo(x + s * 0.46, y - s * 0.20);
      c.lineTo(x + s * 0.30, y - s * 0.26);
      c.moveTo(x + s * 0.46, y - s * 0.20);
      c.lineTo(x + s * 0.42, y - s * 0.38);
      c.stroke();
    } else if (k === 8) {
      /* 電力網：鉄塔と電線 */
      c.beginPath();
      c.moveTo(x, y - s * 0.60);
      c.lineTo(x - s * 0.34, y + s * 0.62);
      c.moveTo(x, y - s * 0.60);
      c.lineTo(x + s * 0.34, y + s * 0.62);
      c.stroke();
      for (i = -1; i <= 1; i++) {
        c.beginPath();
        c.moveTo(x - s * 0.28, y + i * s * 0.24);
        c.lineTo(x + s * 0.28, y + i * s * 0.24);
        c.stroke();
      }
      c.beginPath();
      c.moveTo(x - s * 0.92, y - s * 0.30);
      c.quadraticCurveTo(x, y - s * 0.02, x + s * 0.92, y - s * 0.30);
      c.stroke();
    } else if (k === 9) {
      /* 通信網：アンテナと電波 */
      c.beginPath();
      c.moveTo(x - s * 0.16, y + s * 0.64);
      c.lineTo(x, y - s * 0.20);
      c.lineTo(x + s * 0.16, y + s * 0.64);
      c.stroke();
      c.beginPath();
      c.arc(x, y - s * 0.22, s * 0.28, -Math.PI * 0.82, -Math.PI * 0.18);
      c.stroke();
      c.beginPath();
      c.arc(x, y - s * 0.22, s * 0.50, -Math.PI * 0.82, -Math.PI * 0.18);
      c.stroke();
      c.beginPath();
      c.arc(x, y - s * 0.22, s * 0.72, -Math.PI * 0.82, -Math.PI * 0.18);
      c.stroke();
    } else if (k === 10) {
      /* 検索順位：虫めがね */
      c.beginPath();
      c.arc(x - s * 0.12, y - s * 0.14, s * 0.40, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.moveTo(x + s * 0.16, y + s * 0.16);
      c.lineTo(x + s * 0.56, y + s * 0.58);
      c.stroke();
      for (i = 0; i < 3; i++) {
        c.beginPath();
        c.moveTo(x - s * 0.34, y - s * 0.30 + i * s * 0.18);
        c.lineTo(x + s * 0.06, y - s * 0.30 + i * s * 0.18);
        c.stroke();
      }
    } else if (k === 11) {
      /* SNS解析：つながる人の網 */
      var N = [[-0.52, -0.34], [0.10, -0.52], [0.56, 0.04], [-0.06, 0.42], [-0.66, 0.34]];
      c.beginPath();
      c.moveTo(x + N[0][0] * s, y + N[0][1] * s);
      c.lineTo(x + N[1][0] * s, y + N[1][1] * s);
      c.lineTo(x + N[2][0] * s, y + N[2][1] * s);
      c.lineTo(x + N[3][0] * s, y + N[3][1] * s);
      c.lineTo(x + N[4][0] * s, y + N[4][1] * s);
      c.lineTo(x + N[0][0] * s, y + N[0][1] * s);
      c.stroke();
      c.beginPath();
      c.moveTo(x + N[3][0] * s, y + N[3][1] * s);
      c.lineTo(x + N[1][0] * s, y + N[1][1] * s);
      c.stroke();
      for (i = 0; i < 5; i++) {
        c.beginPath();
        c.arc(x + N[i][0] * s, y + N[i][1] * s, s * 0.12, 0, Math.PI * 2);
        c.stroke();
      }
    } else if (k === 12) {
      /* 生成AI：きらめき */
      c.beginPath();
      c.moveTo(x, y - s * 0.64);
      c.lineTo(x + s * 0.18, y - s * 0.14);
      c.lineTo(x + s * 0.66, y);
      c.lineTo(x + s * 0.18, y + s * 0.14);
      c.lineTo(x, y + s * 0.62);
      c.lineTo(x - s * 0.18, y + s * 0.14);
      c.lineTo(x - s * 0.66, y);
      c.lineTo(x - s * 0.18, y - s * 0.14);
      c.closePath();
      c.stroke();
    } else if (k === 13) {
      /* 画像認識：枠と目 */
      c.beginPath();
      c.rect(x - s * 0.76, y - s * 0.46, s * 1.52, s * 0.92);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.36, y);
      c.quadraticCurveTo(x, y - s * 0.36, x + s * 0.36, y);
      c.quadraticCurveTo(x, y + s * 0.36, x - s * 0.36, y);
      c.stroke();
      c.beginPath();
      c.arc(x, y, s * 0.12, 0, Math.PI * 2);
      c.fill();
    } else if (k === 14) {
      /* 翻訳AI：2つの吹き出し */
      c.beginPath();
      c.roundRect ? c.roundRect(x - s * 0.80, y - s * 0.54, s * 0.70, s * 0.52, s * 0.10)
        : c.rect(x - s * 0.80, y - s * 0.54, s * 0.70, s * 0.52);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.54, y - s * 0.02);
      c.lineTo(x - s * 0.46, y + s * 0.14);
      c.lineTo(x - s * 0.34, y - s * 0.02);
      c.stroke();
      c.beginPath();
      c.rect(x + s * 0.04, y + s * 0.02, s * 0.72, s * 0.52);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.10, y - s * 0.22);
      c.lineTo(x + s * 0.10, y - s * 0.22);
      c.stroke();
      c.beginPath();
      c.moveTo(x + s * 0.06, y - s * 0.34);
      c.lineTo(x + s * 0.10, y - s * 0.22);
      c.lineTo(x + s * 0.06, y - s * 0.10);
      c.stroke();
    } else if (k === 15) {
      /* 自動運転：車 */
      c.beginPath();
      c.moveTo(x - s * 0.78, y + s * 0.18);
      c.lineTo(x - s * 0.54, y - s * 0.14);
      c.lineTo(x + s * 0.36, y - s * 0.14);
      c.lineTo(x + s * 0.66, y + s * 0.18);
      c.lineTo(x + s * 0.78, y + s * 0.40);
      c.lineTo(x - s * 0.78, y + s * 0.40);
      c.closePath();
      c.stroke();
      c.beginPath();
      c.arc(x - s * 0.38, y + s * 0.44, s * 0.14, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.arc(x + s * 0.38, y + s * 0.44, s * 0.14, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.30, y - s * 0.14);
      c.lineTo(x - s * 0.16, y - s * 0.40);
      c.lineTo(x + s * 0.18, y - s * 0.40);
      c.lineTo(x + s * 0.30, y - s * 0.14);
      c.stroke();
    } else if (k === 16) {
      /* ロボ制御：ロボットアーム */
      c.beginPath();
      c.rect(x - s * 0.70, y + s * 0.36, s * 0.44, s * 0.24);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.48, y + s * 0.36);
      c.lineTo(x - s * 0.14, y - s * 0.10);
      c.lineTo(x + s * 0.30, y - s * 0.32);
      c.stroke();
      c.beginPath();
      c.arc(x - s * 0.14, y - s * 0.10, s * 0.11, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.arc(x + s * 0.30, y - s * 0.32, s * 0.11, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.moveTo(x + s * 0.30, y - s * 0.32);
      c.lineTo(x + s * 0.52, y - s * 0.56);
      c.moveTo(x + s * 0.52, y - s * 0.56);
      c.lineTo(x + s * 0.44, y - s * 0.42);
      c.moveTo(x + s * 0.52, y - s * 0.56);
      c.lineTo(x + s * 0.38, y - s * 0.60);
      c.stroke();
    } else if (k === 17) {
      /* 建築解析：ビルの骨組み */
      c.beginPath();
      c.rect(x - s * 0.62, y - s * 0.56, s * 1.24, s * 1.12);
      c.stroke();
      for (i = 1; i <= 2; i++) {
        c.beginPath();
        c.moveTo(x - s * 0.62, y - s * 0.56 + i * s * 0.37);
        c.lineTo(x + s * 0.62, y - s * 0.56 + i * s * 0.37);
        c.stroke();
      }
      for (i = 1; i <= 2; i++) {
        c.beginPath();
        c.moveTo(x - s * 0.62 + i * s * 0.41, y - s * 0.56);
        c.lineTo(x - s * 0.62 + i * s * 0.41, y + s * 0.56);
        c.stroke();
      }
    } else if (k === 18) {
      /* 産業連関：3つの箱と矢印 */
      c.beginPath();
      c.rect(x - s * 0.82, y - s * 0.20, s * 0.44, s * 0.40);
      c.stroke();
      c.beginPath();
      c.rect(x + s * 0.38, y - s * 0.54, s * 0.44, s * 0.38);
      c.stroke();
      c.beginPath();
      c.rect(x + s * 0.38, y + s * 0.16, s * 0.44, s * 0.38);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.38, y - s * 0.10);
      c.lineTo(x + s * 0.34, y - s * 0.34);
      c.moveTo(x - s * 0.38, y + s * 0.10);
      c.lineTo(x + s * 0.34, y + s * 0.34);
      c.stroke();
    } else if (k === 19) {
      /* 渋滞網：道と車 */
      c.beginPath();
      c.moveTo(x - s * 0.88, y + s * 0.20);
      c.lineTo(x + s * 0.88, y + s * 0.20);
      c.moveTo(x - s * 0.88, y + s * 0.48);
      c.lineTo(x + s * 0.88, y + s * 0.48);
      c.stroke();
      for (i = -1; i <= 1; i++) {
        c.beginPath();
        c.rect(x + i * s * 0.34 - s * 0.10, y + s * 0.22, s * 0.20, s * 0.14);
        c.stroke();
      }
      c.beginPath();
      c.moveTo(x - s * 0.88, y - s * 0.20);
      c.lineTo(x + s * 0.30, y - s * 0.20);
      c.moveTo(x + s * 0.30, y - s * 0.20);
      c.lineTo(x + s * 0.20, y - s * 0.32);
      c.moveTo(x + s * 0.30, y - s * 0.20);
      c.lineTo(x + s * 0.20, y - s * 0.08);
      c.stroke();
    } else if (k === 20) {
      /* 感染経路：広がる網 */
      c.beginPath();
      c.arc(x - s * 0.46, y - s * 0.30, s * 0.11, 0, Math.PI * 2);
      c.stroke();
      var R = [[0.10, -0.50], [0.24, 0.02], [-0.10, 0.34], [0.60, 0.40]];
      for (i = 0; i < R.length; i++) {
        c.beginPath();
        c.moveTo(x - s * 0.46, y - s * 0.30);
        c.lineTo(x + R[i][0] * s, y + R[i][1] * s);
        c.stroke();
        c.beginPath();
        c.arc(x + R[i][0] * s, y + R[i][1] * s, s * 0.08, 0, Math.PI * 2);
        c.stroke();
      }
    } else if (k === 21) {
      /* 推薦機能：星と提案の弧 */
      for (i = 0; i < 5; i++) {
        t = -Math.PI / 2 + i * Math.PI * 0.4;
        px = x + Math.cos(t) * s * 0.36;
        py = y + Math.sin(t) * s * 0.36;
        if (i === 0) c.beginPath();
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.closePath();
      c.stroke();
      c.beginPath();
      c.arc(x, y, s * 0.70, -Math.PI * 0.85, -Math.PI * 0.15);
      c.stroke();
      c.beginPath();
      c.arc(x, y, s * 0.86, -Math.PI * 0.80, -Math.PI * 0.20);
      c.stroke();
    } else if (k === 22) {
      /* 時間割：表 */
      c.beginPath();
      c.rect(x - s * 0.78, y - s * 0.46, s * 1.56, s * 0.92);
      c.stroke();
      for (i = 1; i <= 2; i++) {
        c.beginPath();
        c.moveTo(x - s * 0.78, y - s * 0.46 + i * s * 0.31);
        c.lineTo(x + s * 0.78, y - s * 0.46 + i * s * 0.31);
        c.stroke();
      }
      for (i = 1; i <= 2; i++) {
        c.beginPath();
        c.moveTo(x - s * 0.78 + i * s * 0.52, y - s * 0.46);
        c.lineTo(x - s * 0.78 + i * s * 0.52, y + s * 0.46);
        c.stroke();
      }
    } else {
      /* 量子回路：配線とゲート */
      for (i = 0; i < 3; i++) {
        c.beginPath();
        c.moveTo(x - s * 0.86, y - s * 0.40 + i * s * 0.40);
        c.lineTo(x + s * 0.86, y - s * 0.40 + i * s * 0.40);
        c.stroke();
      }
      c.beginPath();
      c.rect(x - s * 0.42, y - s * 0.58, s * 0.34, s * 0.34);
      c.stroke();
      c.beginPath();
      c.rect(x + s * 0.10, y - s * 0.04, s * 0.34, s * 0.34);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.25, y - s * 0.58);
      c.lineTo(x - s * 0.25, y + s * 0.02);
      c.stroke();
      c.beginPath();
      c.arc(x - s * 0.25, y + s * 0.02, s * 0.07, 0, Math.PI * 2);
      c.fill();
    }
  }

  /* --- 結び：行列カッコとネットワークが響き合う ------------------------ */
  function mn6DrawClose(c, w, h, a, st) {
    if (a <= 0.01) return;
    var f = mnF();
    var narrow = w < 620;
    var fs = mnNumSize();
    var tan = clamp(st ? (st.tan || 0) : 0, 0, 1);
    /* closeA は 1.2 秒で満ちるので、図はすぐ出し、成長だけ tan で進める */
    var grow = clamp(0.30 + tan * 0.70, 0, 1);
    var i, u;

    var mcx = w * (narrow ? 0.20 : 0.16), mcy = h * (narrow ? 0.50 : 0.50);
    var ms = Math.min(w * (narrow ? 0.085 : 0.062), h * 0.16);
    var bx = mcx - ms * 0.62, by = mcy - ms * 0.70;
    var labelA = 1;

    /* 行列のカッコ（3×3 の枠に見える簡単な格子） */
    inkPts([[bx - ms * 0.30, by - ms * 0.10], [bx - ms * 0.52, by - ms * 0.10],
      [bx - ms * 0.52, by + ms * 1.50], [bx - ms * 0.30, by + ms * 1.50]], {
        color: C.ink, width: Math.max(1.5, 1.9 * f), jitter: 0.2, seed: 1101, alpha: a * labelA
      });
    inkPts([[bx + ms * 1.70, by - ms * 0.10], [bx + ms * 1.92, by - ms * 0.10],
      [bx + ms * 1.92, by + ms * 1.50], [bx + ms * 1.70, by + ms * 1.50]], {
        color: C.ink, width: Math.max(1.5, 1.9 * f), jitter: 0.2, seed: 1102, alpha: a * labelA
      });
    for (i = 0; i < 3; i++) {
      var ry = by + ms * (0.12 + i * 0.58);
      inkPts([[bx - ms * 0.05, ry], [bx + ms * 1.45, ry]], {
        color: C.light, width: 1, jitter: 0.15, seed: 1103 + i, alpha: a * labelA * 0.6
      });
      text(['0.6', '0.3', '1.2'][i], bx + ms * 0.70, ry - ms * 0.26, {
        size: fs * 0.95, color: C.indigo, alpha: a * labelA, maxWidth: ms * 1.2
      });
    }

    /* ネットワーク（4頂点） */
    var ncx = w * (narrow ? 0.66 : 0.74), ncy = h * (narrow ? 0.50 : 0.50);
    var nr = Math.min(w * (narrow ? 0.055 : 0.045), h * 0.16);
    var NN = [[-1.35, -0.85], [1.25, -0.95], [1.15, 0.95], [-1.45, 0.85]];
    var links = [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2]];
    for (i = 0; i < links.length; i++) {
      var l = links[i];
      var p0 = [ncx + NN[l[0]][0] * nr, ncy + NN[l[0]][1] * nr];
      var p1 = [ncx + NN[l[1]][0] * nr, ncy + NN[l[1]][1] * nr];
      inkPts([p0, p1], {
        color: C.ink, width: Math.max(1.2, 1.5 * f), jitter: 0.25,
        seed: 1110 + i, alpha: a * grow * 0.9
      });
    }
    for (i = 0; i < 4; i++) {
      ctx.save();
      ctx.globalAlpha = a * grow;
      ctx.fillStyle = '#FBF9F2';
      ctx.strokeStyle = (i === 2) ? C.verm : C.ink;
      ctx.lineWidth = Math.max(1.3, 1.6 * f);
      ctx.beginPath();
      ctx.arc(ncx + NN[i][0] * nr, ncy + NN[i][1] * nr, nr * 0.30, 0, TAU2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    /* カッコから網への流れ（曲線） */
    var wx0 = bx + ms * 2.0, wx1 = ncx + NN[0][0] * nr;
    var curve = [];
    for (i = 0; i <= 30; i++) {
      u = i / 30;
      curve.push([
        lerp(wx0, wx1, u),
        lerp(mcy + ms * 0.2, ncy - nr * 0.1, u) - Math.sin(u * Math.PI) * h * 0.05
      ]);
    }
    var shown = Math.max(3, Math.round(curve.length * grow));
    inkPts(curve.slice(0, shown), {
      color: C.verm, width: Math.max(1.6, 2.0 * f), jitter: 0.2, seed: 1130, alpha: a * 0.9
    });

    mnHeading(['行列とネットワークは、', '同じ一本の線でつながる'], a * 0.9, h * 0.075);
    text('高校数学のその先まで、ずっと続いている', w / 2, h * 0.88, {
      size: fs, weight: 700, color: C.verm,
      alpha: a * clamp((tan - 0.5) / 0.5, 0, 1), maxWidth: w * 0.94
    });
  }

  /* recap / 型カードの文字（描き直し用にも同じ内容を持つ） */
  var MN6_RECAP_TEXT = [
    { label: '行列で変形', lines: ['行列で', '変形'] },
    { label: '面積の倍率', lines: ['面積の', '倍率'] },
    { label: '最短経路', lines: ['最短', '経路'] },
    { label: '検索順位', lines: ['検索', '順位'] },
    { label: 'AIの網', lines: ['AIの', '網'] },
    { label: '並列計算', lines: ['並列', '計算'] }
  ];
  var MN6_TYPE_TEXT = [
    ['空間を変形', '3D・CG投影'],
    ['面積と逆変換', '行列式・逆行列'],
    ['最短を探す', 'カーナビ・配送'],
    ['重要度を読む', '検索・SNS'],
    ['AIを動かす', 'ニューラル網']
  ];

  /* --- Scene 6 のデータ（16_ai.md §4） -------------------------------- */
  var MN6 = {
    heading: '',
    headingLines: [''],
    kindsTitle: '',
    recap: [
      { label: '行列で変形', lines: ['行列で', '変形'], draw: function (c, x, y, s) { mn6RecapIcon(0, c, x, y, s); } },
      { label: '面積の倍率', lines: ['面積の', '倍率'], draw: function (c, x, y, s) { mn6RecapIcon(1, c, x, y, s); } },
      { label: '最短経路', lines: ['最短', '経路'], draw: function (c, x, y, s) { mn6RecapIcon(2, c, x, y, s); } },
      { label: '検索順位', lines: ['検索', '順位'], draw: function (c, x, y, s) { mn6RecapIcon(3, c, x, y, s); } },
      { label: 'AIの網', lines: ['AIの', '網'], draw: function (c, x, y, s) { mn6RecapIcon(4, c, x, y, s); } },
      { label: '並列計算', lines: ['並列', '計算'], draw: function (c, x, y, s) { mn6RecapIcon(5, c, x, y, s); } }
    ],
    types: [
      { title: MN6_TYPE_TEXT[0][0], sub: MN6_TYPE_TEXT[0][1], draw: function (c, x, y, s) { mn6TypeGlyph(0, c, x, y, s); } },
      { title: MN6_TYPE_TEXT[1][0], sub: MN6_TYPE_TEXT[1][1], draw: function (c, x, y, s) { mn6TypeGlyph(1, c, x, y, s); } },
      { title: MN6_TYPE_TEXT[2][0], sub: MN6_TYPE_TEXT[2][1], draw: function (c, x, y, s) { mn6TypeGlyph(2, c, x, y, s); } },
      { title: MN6_TYPE_TEXT[3][0], sub: MN6_TYPE_TEXT[3][1], draw: function (c, x, y, s) { mn6TypeGlyph(3, c, x, y, s); } },
      { title: MN6_TYPE_TEXT[4][0], sub: MN6_TYPE_TEXT[4][1], draw: function (c, x, y, s) { mn6TypeGlyph(4, c, x, y, s); } }
    ],
    examples: [],
    close: mn6DrawClose,
    t: { recap: MN6_RECAP_T, k1: MN6_K1_T, k2: MN6_K2_T, ex: MN6_EX_T }
  };
  for (var mn6ei = 0; mn6ei < 24; mn6ei++) {
    (function (idx) {
      MN6.examples.push({
        label: MN6_EX_LABELS[idx],
        draw: function (c, x, y, s) { mn6ExGlyph(idx, c, x, y, s); }
      });
    }(mn6ei));
  }

  /* ================================================================== */
  /* 体験（mnm / mnp / mnr）の状態・プロンプト・読み上げ                  */
  /* ================================================================== */
  function mnSetS(v) {
    S.mnmS = Math.round(clamp(v, -1.5, 2.0) * 10) / 10;
    if (nValue) nValue.textContent = mnF1(S.mnmS);
    mnSyncReadout();
  }
  function mnSetK(v) {
    S.mnpK = clamp(Math.round(v), 0, 6);
    if (nValue) nValue.textContent = String(S.mnpK);
    mnSyncReadout();
  }
  function mnSetT(v) {
    S.mnrT = clamp(Math.round(v), 0, 10);
    if (nValue) nValue.textContent = String(S.mnrT);
    mnSyncReadout();
  }

  function mnPromptText() {
    var k = promptKind();
    if (k === 'mnm') {
      var s = S.mnmS;
      return 's = ' + mnF1(s) + ' ／ det A = ' + mnF1(s) + ' ／ 面積 ' + mnF1(Math.abs(s)) + ' 倍';
    }
    if (k === 'mnp') {
      var kk = clamp(Math.round(S.mnpK), 0, 6);
      var st = MN3_STATES[kk];
      if (kk === 6) return 'k = 6 ／ 最短経路 9 分（S\u2192B\u2192A\u2192D\u2192G）';
      var cur = kk === 0 ? -1 : st.fx[st.fx.length - 1];
      return 'k = ' + kk + ' ／ ' + (cur < 0 ? 'S = 0 から開始' : MN3_NAMES[cur] + ' = ' + st.d[cur] + ' 分で確定');
    }
    if (k === 'mnr') {
      var t = clamp(Math.round(S.mnrT), 0, 10);
      var pv = mn4P(t);
      return 't = ' + t + ' ／ ' + MN4_NAMES.map(function (n2, i) {
        return n2 + ' ' + Math.round(pv[i] * 100) + '%';
      }).join(' ');
    }
    return '';
  }

  function mnSyncReadout() {
    var want = mnPromptText();
    if (!want) return;
    if (readoutEl && readoutEl.textContent !== want) readoutEl.textContent = want;
    /* スライダー横の数値も同時に追従させる（onShow だけだと操作中に古い値が残る） */
    var k = promptKind();
    var txt = (k === 'mnm') ? mnF1(S.mnmS) : (k === 'mnp' ? String(S.mnpK) : (k === 'mnr' ? String(S.mnrT) : ''));
    if (txt && nValue && nValue.textContent !== txt) nValue.textContent = txt;
  }

  /* コアの draw() は未知の kind で「x = …」を readout に書く。
     その1行だけを止める（他単元の表示には触れない） */
  function mnPromptActive() {
    if (mode !== 'waiting' || !promptEl || promptEl.hidden) return false;
    var k = promptKind();
    return k === 'mnm' || k === 'mnp' || k === 'mnr';
  }
  (function mnGuardReadout() {
    try {
      if (!readoutEl) return;
      var desc = Object.getOwnPropertyDescriptor(Node.prototype, 'textContent');
      if (!desc || !desc.set) return;
      Object.defineProperty(readoutEl, 'textContent', {
        configurable: true,
        get: function () { return desc.get.call(this); },
        set: function (v) {
          if (mnPromptActive() && /^x = /.test(String(v))) return;
          desc.set.call(this, v);
        }
      });
    } catch (e) { /* 失敗しても表示が少し残るだけ */ }
  }());

  var MN_PROMPTS = {
    mnm: {
      title: '数字 s を動かしてみよう',
      hint: 'スライダー（または ← → キー）で横の倍率 s を変えると、格子と家が伸び縮みします。s = 0 で真っ平ら、マイナスで裏返ります。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: '横の倍率 s',
        min: -1.5, max: 2.0, step: 0.1,
        get: function () { return S.mnmS; },
        set: function (v) { S.mnmS = Math.round(clamp(v, -1.5, 2.0) * 10) / 10; },
        format: function (v) { return Number(v).toFixed(1); },
        valueText: function () {
          return 's = ' + mnF1(S.mnmS) + '、面積 ' + mnF1(Math.abs(S.mnmS)) + ' 倍';
        }
      },
      onShow: function () { if (nValue) nValue.textContent = mnF1(S.mnmS); },
      readout: mnSyncReadout
    },
    mnp: {
      title: '探索を1歩ずつ進めてみよう',
      hint: 'スライダー（または ← → キー）でステップ k を進めると、確定する頂点と暫定距離が1つずつ増え、k = 6 で最短経路が朱色になります。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: '探索ステップ k',
        min: 0, max: 6, step: 1,
        get: function () { return S.mnpK; },
        set: function (v) { S.mnpK = clamp(Math.round(v), 0, 6); },
        format: function (v) { return String(Math.round(Number(v))); },
        valueText: function () { return promptKind() === 'mnp' ? mnPromptText() : ''; }
      },
      onShow: function () { if (nValue) nValue.textContent = String(S.mnpK); },
      readout: mnSyncReadout
    },
    mnr: {
      title: 'かける回数を増やしてみよう',
      hint: 'スライダー（または ← → キー）で反復回数 t を増やすと、4ページの重要度が動きながら、やがて一定の割合に落ち着きます。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: '反復回数 t',
        min: 0, max: 10, step: 1,
        get: function () { return S.mnrT; },
        set: function (v) { S.mnrT = clamp(Math.round(v), 0, 10); },
        format: function (v) { return String(Math.round(Number(v))); },
        valueText: function () { return promptKind() === 'mnr' ? mnPromptText() : ''; }
      },
      onShow: function () { if (nValue) nValue.textContent = String(S.mnrT); },
      readout: mnSyncReadout
    }
  };

  /* ================================================================== */
  /* 23ステップ（16_ai.md §3 のセリフ・dur・voiceAt をそのまま）          */
  /* ================================================================== */
  var STEPS_MATNET = [
    /* ---- Scene 1：数字の表が「空間」をまるごと動かす ---- */
    {
      id: 'mn1-table', unit: 'matnet', scene: 1, dur: 9000, voiceAt: 0.3,
      speech: '数字を縦と横にずらっと並べた表を、行列と呼びます。ただの表に見えますが、実は、空間の形を一気に変える魔法の装置なんです。',
      enter: function () { mn1Enter(0); },
      tick: function (p, ms) { mn1Tick(0, ms); }
    },
    {
      id: 'mn1-trans', unit: 'matnet', scene: 1, dur: 14500, voiceAt: 0.3,
      speech: '左の列が「横の矢印の行き先」、右の列が「縦の矢印の行き先」を決めています。この四つの数字を変えるだけで、拡大したり、回転させたり、斜めに傾けたり。何万個もの点を、たった一つの行列のかけ算でまとめて動かせます。',
      enter: function () { mn1Enter(1); },
      tick: function (p, ms) { mn1Tick(1, ms); }
    },
    {
      id: 'mn1-mult', unit: 'matnet', scene: 1, dur: 12000, voiceAt: 0.3,
      speech: '行列を二つ続けてかけると、変形の合成になります。何段階もの操作もあらかじめ一つの行列にまとめておけるので、何万もの点を一度の計算で素早く動かせるんです。',
      enter: function () { mn1Enter(2); },
      tick: function (p, ms) { mn1Tick(2, ms); }
    },
    /* ---- Scene 2：行列の数字と「面積の倍率」を体験する ---- */
    {
      id: 'mn2-det', unit: 'matnet', scene: 2, dur: 10000, voiceAt: 0.3,
      speech: '行列で空間を変形したとき、元の正方形の面積が何倍になるかを表す数字が「行列式」です。マイナスなら裏返り、ゼロになるとペチャンコに潰れて元に戻せなくなります。',
      enter: function () { mn2Enter(0); },
      tick: function (p, ms) { mn2Tick(0, ms); }
    },
    {
      id: 'mn2-play', unit: 'matnet', scene: 2, dur: 7500, voiceAt: 0.3,
      interactive: true, interactiveKind: 'mnm',
      speech: '行列の数字sを動かして、形が傾いたり、ゼロで真っ平らに潰れたり、マイナスで裏返る瞬間を確かめてみましょう。',
      enter: function () { mn2Enter(1); },
      tick: function (p, ms) { mn2Tick(1, ms); }
    },
    {
      id: 'mn2-inverse', unit: 'matnet', scene: 2, dur: 14500, voiceAt: 0.3,
      speech: '行列式がゼロでなければ、変形をぴったり打ち消して元の形に戻す「逆行列」が作れます。面積ゼロで潰れてしまうと元の位置が分からなくなり戻せませんが、戻せる行列なら、データを暗号化して元に戻す計算などにも活躍するんです。',
      enter: function () { mn2Enter(2); },
      tick: function (p, ms) { mn2Tick(2, ms); }
    },
    {
      id: 'mn2-3d', unit: 'matnet', scene: 2, dur: 9000, voiceAt: 0.3,
      speech: '3Dゲームのキャラクターを動かし、カメラから見た立体を平らな画面に映し出す処理も、すべて行列のかけ算を連続でおこなっているんです。',
      enter: function () { mn2Enter(3); },
      tick: function (p, ms) { mn2Tick(3, ms); }
    },
    /* ---- Scene 3：点と線の地図で「最短ルート」を見つける ---- */
    {
      id: 'mn3-graph', unit: 'matnet', scene: 3, dur: 17000, voiceAt: 0.3,
      speech: 'ここからはもう一つの主役、つながりを表す「ネットワーク」を見てみましょう。複雑な電車の路線図や道路網も、駅を「点」、道を「線」に置き換えると、つながりだけのスッキリした図になります。これをネットワーク、またはグラフと呼びます。',
      enter: function () { mn3Enter(0); },
      tick: function (p, ms) { mn3Tick(0, ms); }
    },
    {
      id: 'mn3-dijk', unit: 'matnet', scene: 3, dur: 16500, voiceAt: 0.3,
      speech: '道路網のルートを全部しらみつぶしに試すと何億通りにもなります。そこでカーナビは、各交差点にスタートからの仮の時間をメモしながら、一番近い点から順に確定し、より短い道を見つけたらメモを書き換えていく「ダイクストラ法」で一瞬で最短ルートを見つけるんです。',
      enter: function () { mn3Enter(1); },
      tick: function (p, ms) { mn3Tick(1, ms); }
    },
    {
      id: 'mn3-shortest-why', unit: 'matnet', scene: 3, dur: 10800, voiceAt: 0.3,
      speech: '一番近いBの2分へ、他の遠い道、4分以上を経由して戻っても、必ず2分より長くなります。だから近い順に確定してよいんです。',
      enter: function () { mn3Enter(2); },
      tick: function (p, ms) { mn3Tick(2, ms); }
    },
    {
      id: 'mn3-play', unit: 'matnet', scene: 3, dur: 7500, voiceAt: 0.3,
      interactive: true, interactiveKind: 'mnp',
      speech: '探索ステップを一つずつ進めて、最短の道筋がゴールまで確定していく流れを見てみましょう。',
      enter: function () { mn3Enter(3); },
      tick: function (p, ms) { mn3Tick(3, ms); }
    },
    /* ---- Scene 4：つながりを「行列」にして重要度を測る ---- */
    {
      id: 'mn4-adj', unit: 'matnet', scene: 4, dur: 16500, voiceAt: 0.3,
      speech: 'ここからは、たくさんのウェブページの中から大事な記事を見つける仕組みです。ページどうしのリンクのつながり方は、そのまま行列に書き換えられます。Aから二か所へリンクが分かれているので、人気を半分ずつの〇・五と書き込みます。つながりがない場所はゼロです。',
      enter: function () { mn4Enter(0); },
      tick: function (p, ms) { mn4Tick(0, ms); }
    },
    {
      id: 'mn4-pr', unit: 'matnet', scene: 4, dur: 14500, voiceAt: 0.3,
      speech: '各ページが持つ人気を、リンク先のページへこの行列で配り直す計算を何度も繰り返すと、たくさんのリンクが集まる大事なページの点数が自然と高くなります。これが検索エンジンの順位づけの土台なんです。',
      enter: function () { mn4Enter(1); },
      tick: function (p, ms) { mn4Tick(1, ms); }
    },
    {
      id: 'mn4-play', unit: 'matnet', scene: 4, dur: 7500, voiceAt: 0.3,
      interactive: true, interactiveKind: 'mnr',
      speech: '行列をかける回数を増やして、四つのページの重要度が一定の数に落ち着く様子を確かめてみましょう。',
      enter: function () { mn4Enter(2); },
      tick: function (p, ms) { mn4Tick(2, ms); }
    },
    {
      id: 'mn4-power', unit: 'matnet', scene: 4, dur: 9000, voiceAt: 0.3,
      speech: '行列を二乗すると、二歩進んだつながりが分かります。三乗、四乗と繰り返すと、遠くの関係まで見えてくるんです。',
      enter: function () { mn4Enter(3); },
      tick: function (p, ms) { mn4Tick(3, ms); }
    },
    /* ---- Scene 5：AIの頭脳は「巨大な行列とネットワーク」 ---- */
    {
      id: 'mn5-nn', unit: 'matnet', scene: 5, dur: 16000, voiceAt: 0.3,
      speech: 'いま話題の生成AIや画像認識の頭脳、ニューラルネットワークも行列です。写真の特徴の数字に、線の強さ、つまり行列の数字を掛けて足し合わせることで、「猫か犬か」の判定点数を計算します。何層もの、線の強さを巨大な行列にまとめて、一気に計算しているんです。',
      enter: function () { mn5Enter(0); },
      tick: function (p, ms) { mn5Tick(0, ms); }
    },
    {
      id: 'mn5-learn', unit: 'matnet', scene: 5, dur: 11500, voiceAt: 0.3,
      speech: '最初は見分けられないAIも、猫の写真をたくさん見せて「正解とのズレ」を小さくするように、行列の数字を少しずつ書き直していきます。これがAIの学習なんです。',
      enter: function () { mn5Enter(1); },
      tick: function (p, ms) { mn5Tick(1, ms); }
    },
    {
      id: 'mn5-gpu', unit: 'matnet', scene: 5, dur: 13000, voiceAt: 0.3,
      speech: 'もともと画面の何百万もの点の色を一斉に計算するために作られたチップがGPUです。この仕組みが、何万個もの行列のかけ算を同時にこなすAIの計算にぴったりはまったんです。',
      enter: function () { mn5Enter(2); },
      tick: function (p, ms) { mn5Tick(2, ms); }
    },
    /* ---- Scene 6：変換とつながりで世界を読み解く ---- */
    {
      id: 'mn6-recap', unit: 'matnet', scene: 6, dur: 14000, voiceAt: 0.3,
      speech: MN6_SAY_RECAP,
      enter: function () { mn6Enter(0); },
      tick: function (p, ms) { mn6Tick(0, ms); }
    },
    {
      id: 'mn6-kinds-1', unit: 'matnet', scene: 6, dur: 16500, voiceAt: 0.3,
      speech: MN6_SAY_K1,
      enter: function () { mn6Enter(1); },
      tick: function (p, ms) { mn6Tick(1, ms); }
    },
    {
      id: 'mn6-kinds-2', unit: 'matnet', scene: 6, dur: 12700, voiceAt: 0.3,
      speech: MN6_SAY_K2,
      enter: function () { mn6Enter(2); },
      tick: function (p, ms) { mn6Tick(2, ms); }
    },
    {
      id: 'mn6-many', unit: 'matnet', scene: 6, dur: 26500, voiceAt: 0.3,
      speech: MN6_SAY_MANY,
      enter: function () { mn6Enter(3); },
      tick: function (p, ms) { mn6Tick(3, ms); }
    },
    {
      id: 'mn6-close', unit: 'matnet', scene: 6, dur: 13700, voiceAt: 0.5,
      speech: 'たくさんのデータを束ねる行列と、関係を描くネットワーク。高校数学のその先にある現代社会の仕組みまで、すべて同じ一本の線でつながっているんです。',
      enter: function () { mn6Enter(4); },
      tick: function (p, ms) { mn6Tick(4, ms); }
    }
  ];

  /* ================================================================== */
  /* 登録                                                                */
  /* ================================================================== */
  registerExternalUnit({
    key: 'matnet',
    exGlyph: mn6ExGlyph,
    order: 16,
    title: '行列とネットワーク — 変換とつながりを一気に解く',
    short: '行列・網',
    sceneTitles: {
      1: '数字の表が「空間」をまるごと動かす',
      2: '行列の数字と「面積の倍率」を体験する',
      3: '点と線の地図で「最短ルート」を見つける',
      4: 'つながりを「行列」にして重要度を測る',
      5: 'AIの頭脳は「巨大な行列とネットワーク」',
      6: '変換とつながりで世界を読み解く'
    },
    total: 6,
    endTitle: '「変換」と「つながり」を一気に解く力が、現代を動かす',
    endText: '空間を動かす行列も、カーナビの最短経路も、検索エンジンの順位づけも、AIの何億ものかけ算も。行列とネットワークは、複雑な現代社会をまるごと解く道具です。',
    canvasLabel: '紙に描いた手描き風のアニメーション。行列による格子と家の変形、面積の倍率と逆行列、6頂点のネットワークとダイクストラ法の最短経路、4ページのリンクと遷移行列の反復、3層ニューラルネットワークの重みと学習、GPUの並列計算を6つのシーンで表示します。',
    cardMeta: '全6シーン・約5分',
    cardSvg: '<svg viewBox="0 0 120 72" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M10 18 L4 18 L4 54 L10 54"/>' +
      '<path d="M34 18 L28 18 L28 54 L34 54"/>' +
      '<path d="M14 30 h10 M14 42 h10 M26 30 h4 M26 42 h4" opacity=".55"/>' +
      '<circle cx="60" cy="22" r="4.5"/>' +
      '<circle cx="94" cy="16" r="4.5"/>' +
      '<circle cx="88" cy="52" r="4.5"/>' +
      '<circle cx="58" cy="56" r="4.5"/>' +
      '<path d="M64 22 L89 17 M93 20 L89 48 M84 54 L62 55 M58 51 L60 26"/>' +
      '</svg>',
    steps: STEPS_MATNET,
    audioMs: MN_AUDIO,
    prompts: MN_PROMPTS,
    draw: function () {
      if (S.mn1A > 0.01) mn1Draw(S.mn1A);
      if (S.mn2A > 0.01) mn2Draw(S.mn2A);
      if (S.mn3A > 0.01) mn3Draw(S.mn3A);
      if (S.mn4A > 0.01) mn4Draw(S.mn4A);
      if (S.mn5A > 0.01) mn5Draw(S.mn5A);
      if (S.mn6A > 0.01) mn6Draw(S.mn6A);
    },
    resetState: function () { mnResetAll(); },
    resetStep: function (st) { mnResetStep(st); },
    alphas: [
      ['mn1A', 'mn1AT'], ['mn2A', 'mn2AT'], ['mn3A', 'mn3AT'],
      ['mn4A', 'mn4AT'], ['mn5A', 'mn5AT'], ['mn6A', 'mn6AT']
    ]
  });
}());
