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
    'mn1-table': 11556, 'mn1-trans': 12924, 'mn1-mult': 10020,
    'mn2-det': 14892, 'mn2-play': 9756, 'mn2-3d': 9876, 'mn2-inverse': 9732,
    'mn3-graph': 15492, 'mn3-dijk': 10692, 'mn3-shortest-why': 8268, 'mn3-play': 6588,
    'mn4-adj': 11028, 'mn4-pr': 10044, 'mn4-power': 10188, 'mn4-play': 7116,
    'mn5-nn': 11556, 'mn5-learn': 7740, 'mn5-gpu': 12660,
    'mn6-recap': 15108, 'mn6-kinds-1': 20148, 'mn6-kinds-2': 11148,
    'mn6-many': 42252, 'mn6-close': 11868
  };

  /* 各ステップの設計尺（tick の進み具合を ms から決めるための定数） */
  var MN1_DUR = [9000, 10500, 16000];
  var MN2_DUR = [10000, 7500, 9000, 16000];
  var MN3_DUR = [9500, 9500, 16000, 7500];
  var MN4_DUR = [10000, 9500, 16000, 7500];
  var MN5_DUR = [10500, 16000, 9500];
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
        mnMatrixAt(g.mx, g.my, vals, a);
        if (tag) {
          text(tag, g.mx, g.my + H * 0.19, {
            size: mnAxisSize(), color: C.verm, alpha: a, weight: 700, maxWidth: W * 0.36
          });
        }
      } else {
        text('A =', g.mx - W * 0.075, g.my, {
          size: mnNumSize(), align: 'right', color: C.ink, alpha: a, weight: 700, maxWidth: W * 0.1
        });
        mnMatrixAt(g.mx + W * 0.012, g.my, vals, a);
        if (tag) {
          text(tag, g.mx + W * 0.012, g.my + H * 0.115, {
            size: mnNumSize(), color: C.verm, alpha: a, weight: 700, maxWidth: W * 0.4
          });
        }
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
      var msg = narrow ? 'かける順番は1つの行列にまとまる' : 'S してから R も、P を1回かけるのと同じ';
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
      mnHouse(MM, g, a * mnCue(p, 0.30, 0.56), 861);
      mnBasis(MM, g, a * mnCue(p, 0.24, 0.5) * 0.9);
      if (g.narrow) {
        mnMatrixAt(g.mx, g.my - H * 0.02, [['1.4', '0.6'], ['0.3', '1.2']], a * mnCue(p, 0.02, 0.2), { seed: 886 });
      } else {
        text('A =', g.mx - W * 0.075, g.my, {
          size: mnNumSize(), align: 'right', alpha: a * mnCue(p, 0.02, 0.2), weight: 700, maxWidth: W * 0.1
        });
        mnMatrixAt(g.mx + W * 0.012, g.my, [['1.4', '0.6'], ['0.3', '1.2']], a * mnCue(p, 0.02, 0.2), { seed: 886 });
      }
      var f1 = mnCue(p, 0.42, 0.60);
      var f2 = mnCue(p, 0.58, 0.74);
      var f3 = mnCue(p, 0.72, 0.88);
      var sp = g.narrow ? Math.max(13, mnAxisSize() * 1.35) : mnNumSize() * 1.55;
      var fsF = g.narrow ? mnAxisSize() : mnNumSize();
      if (f1 > 0.01) {
        text('det A = ad \u2212 bc', W * 0.5, yF, {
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
      mnBasis(M, g, a * 0.9);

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

    } else if (step === 2) {
      /* 3D -> 2D：立方体を変換行列で平らな画面へ */
      var phi = TAU2 * (0.10 + 0.75 * p);
      var cxc = W * (g.narrow ? 0.28 : 0.27), cyc = H * (g.narrow ? 0.56 : 0.58);
      var sz = Math.min(W * (g.narrow ? 0.10 : 0.09), H * 0.16);
      var V = [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
        [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]];
      var E = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4],
        [0, 4], [1, 5], [2, 6], [3, 7]];
      var prj = [];
      for (i = 0; i < 8; i++) {
        var cp = Math.cos(phi), sp = Math.sin(phi);
        var X = V[i][0] * cp + V[i][2] * sp;
        var Z = -V[i][0] * sp + V[i][2] * cp;
        var tilt = 0.42;
        var Y = V[i][1] * Math.cos(tilt) - Z * Math.sin(tilt);
        var Z2 = V[i][1] * Math.sin(tilt) + Z * Math.cos(tilt);
        var per = 1 / (1 + Z2 * 0.26);
        prj.push([cxc + X * sz * per, cyc - Y * sz * per]);
      }
      for (i = 0; i < E.length; i++) {
        inkPts([prj[E[i][0]], prj[E[i][1]]], {
          color: C.ink, width: Math.max(1.2, 1.5 * f), jitter: 0.25, seed: 900 + i, alpha: a * 0.9
        });
      }
      /* 右：平らな画面フレーム */
      var fx0 = W * (g.narrow ? 0.52 : 0.56), fx1 = Math.min(W * 0.94, mnRight());
      var fy0 = H * (g.narrow ? 0.30 : 0.32), fy1 = H * (g.narrow ? 0.72 : 0.74);
      inkPts([[fx0, fy0], [fx1, fy0], [fx1, fy1], [fx0, fy1], [fx0, fy0]], {
        color: C.indigo, width: Math.max(1.4, 1.8 * f), jitter: 0.25, seed: 920, alpha: a * 0.9
      });
      /* 投影（立方体の頂点から画面へ破線） */
      var litFrac = mnCue(p, 0.16, 0.62);
      for (i = 0; i < 8; i++) {
        var tgt = [fx0 + (fx1 - fx0) * (0.22 + 0.56 * (i % 4) / 3),
          fy0 + (fy1 - fy0) * (0.28 + 0.44 * Math.floor(i / 4))];
        if (i / 8 > litFrac) continue;
        inkPts([prj[i], tgt], {
          color: C.light, width: 1, jitter: 0.1, seed: 930 + i, alpha: a * 0.45, dash: [4, 4]
        });
      }
      var flat = mnCue(p, 0.40, 0.78);
      if (flat > 0.01) {
        var cx2 = (fx0 + fx1) / 2, cy2 = (fy0 + fy1) / 2;
        var hw = (fx1 - fx0) * 0.24, hh = (fy1 - fy0) * 0.30;
        /* 平らな画面に写った家（2D の絵） */
        inkPts([
          [cx2 - hw, cy2 + hh], [cx2 - hw, cy2 - hh * 0.25],
          [cx2, cy2 - hh], [cx2 + hw, cy2 - hh * 0.25],
          [cx2 + hw, cy2 + hh], [cx2 - hw, cy2 + hh]
        ], {
          color: C.verm, width: Math.max(1.5, 1.9 * f), jitter: 0.22, seed: 941, alpha: a * flat
        });
        text('画面（平ら）', (fx0 + fx1) / 2, fy0 - as * 1.2, {
          size: as, color: C.indigo, alpha: a * flat, maxWidth: (fx1 - fx0) * 1.2
        });
      }
      mnValueStrip([
        g.narrow ? '4\u00D74 行列で 3D \u2192 2D' : '4\u00D74 の行列で、3D の立体を平らな画面へ投影'
      ], a, g.narrow ? H * 0.14 : H * 0.10);
      mnHeading(['ゲームもCGも、画面へ写すのは行列'], a * 0.9, H * (g.narrow ? 0.78 : 0.045));

    } else {
      /* 逆行列：平行四辺形を正方形へ戻す */
      var inv = mnCue(p, 0.10, 0.62);
      var M0 = MN2_A;
      /* 逆行列を少しずつかける（A^{-1} の t 乗に相当する見え方） */
      var t = inv;
      var IA = [MN2_A[3] / MN2_DET, -MN2_A[1] / MN2_DET, -MN2_A[2] / MN2_DET, MN2_A[0] / MN2_DET];
      var MM2 = [
        1 + (IA[0] - 1) * t, IA[1] * t,
        IA[2] * t, 1 + (IA[3] - 1) * t
      ];
      /* 実際の見え方：A の変形を t だけ戻す（正方形へ） */
      var back = [
        M0[0] + (1 - M0[0]) * t, M0[1] * (1 - t),
        M0[2] * (1 - t), M0[3] + (1 - M0[3]) * t
      ];
      mnGrid(g, back, a * 0.9, 3);
      mnSquare(back, g, a * 0.6, false);
      mnHouse(g, back, a, 893);
      mnBasis(back, g, a * 0.8);

      var yF2 = g.narrow ? H * 0.30 : H * 0.24;
      if (g.narrow) {
        mnValueStrip([
          'A\u207B\u00B9 = (1/detA)\u00D7[[d, \u2212b], [\u2212c, a]]',
          '= 0.67\u00D7[[1.2, \u22120.6], [\u22120.3, 1.4]]'
        ], a * mnCue(p, 0.02, 0.2), H * 0.20);
      } else {
        text('A\u207B\u00B9 =', W * 0.13, H * 0.30, {
          size: mnNumSize(), align: 'right', alpha: a * mnCue(p, 0.02, 0.2), weight: 700, maxWidth: W * 0.12
        });
        mnMatrixAt(W * 0.30, H * 0.30, [['0.80', '\u22120.40'], ['\u22120.20', '0.93']],
          a * mnCue(p, 0.06, 0.26), { seed: 888 });
        mnValueStrip([
          'A\u207B\u00B9 = (1 / det A) \u00D7 [[d, \u2212b], [\u2212c, a]]',
          '= (1/1.5) \u00D7 [[1.2, \u22120.6], [\u22120.3, 1.4]]'
        ], a * mnCue(p, 0.10, 0.30), H * 0.62);
      }
      if (p > 0.66) {
        text('A\u207B\u00B9 をかけると、元の正方形に戻る', W / 2, H * (g.narrow ? 0.955 : 0.88), {
          size: mnNumSize(), weight: 700, alpha: a * mnCue(p, 0.66, 0.82), maxWidth: W * 0.94
        });
      }
      mnHeading(['行列式が 0 でなければ、逆行列で戻せる'], a * 0.9, H * 0.045);
      if (yF2 < 0) return;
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
      /* 重み（狭幅は小さめの文字で、辺から離す） */
      var mx = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2;
      var dx = p1[0] - p0[0], dy = p1[1] - p0[1];
      var len = Math.max(1, Math.sqrt(dx * dx + dy * dy));
      var nx = -dy / len, ny = dx / len;
      var wfs = g.narrow ? Math.max(8.5, as * 0.86) : as;
      var off = (e[3] || 1) * (wfs * 1.15 + 3);
      text(String(e[2]), mx + nx * off, my + ny * off, {
        size: wfs, weight: 700, color: hi ? C.verm : C.ink,
        alpha: a * (hi ? opt.path : 0.9), maxWidth: W * 0.12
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
      /* 円の中は「暫定距離」（確定したら白抜き文字）、名前は円の上 */
      var dv = st.d[i];
      if (dv != null || !g.narrow) {
        text((dv == null) ? '\u221E' : String(dv), p0[0], p0[1] + 0.5, {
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
      /* 地図の道路 -> 点と線のグラフ */
      var mapA = 1 - mnCue(p, 0.12, 0.44);
      var netA = mnCue(p, 0.28, 0.62);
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
      text(g.narrow ? '駅＝点、道＝線' : '交差点＝点、道路＝線', W * 0.5, H * 0.955, {
        size: mnNumSize(), weight: 700, alpha: a * netA, maxWidth: W * 0.94
      });
      mnHeading(['点と線に置き換えると、つながりだけが見える'], a * 0.9, H * 0.045);

    } else if (step === 1) {
      /* ダイクストラ：S から近い順に確定していく */
      var kk = Math.min(6, Math.floor(mnCue(p, 0.06, 0.94) * 6.999));
      var stt = MN3_STATES[kk];
      mn3Graph(g, a, { state: stt, showDist: true });
      var line = g.narrow
        ? ['ステップ ' + kk + ' ／ 確定 ' + (kk === 0 ? 'なし' : MN3_NAMES[stt.fx[stt.fx.length - 1]] + '(' + stt.d[stt.fx[stt.fx.length - 1]] + ')')]
        : ['ステップ ' + kk + ' ／ 確定：' + (kk === 0 ? 'なし' : stt.fx.map(function (i) { return MN3_NAMES[i] + '(' + stt.d[i] + ')'; }).join(' '))];
      mnValueStrip(line, a, g.narrow ? H * 0.16 : H * 0.10);
      text('近い点から順に、距離を確定していく', W * 0.5, H * 0.955, {
        size: mnNumSize(), weight: 700, alpha: a, maxWidth: W * 0.94
      });
      mnHeading(['カーナビの技：近い順に確定する'], a * 0.9, H * 0.045);

    } else if (step === 2) {
      /* なぜ近い順でよいのか：未確定の頂点との比較 */
      var st2 = MN3_STATES[3];
      mn3Graph(g, a, { state: st2, showDist: true });
      var rv = mnCue(p, 0.10, 0.70);
      var yB = g.narrow ? H * 0.18 : H * 0.16;
      mnValueStrip([
        { text: 'A は 3 分で確定（S\u2192B\u2192A = 2+1）', size: mnNumSize() },
        { text: 'D = min(9, 3 + 2) = 5 ／ C = min(\u221E, 3 + 5) = 8', size: mnNumSize() }
      ], a * rv, yB);
      if (p > 0.62) {
        pill(['確定した点から伸ばす道が、いちばん短い'], W * 0.5, g.narrow ? H * 0.90 : H * 0.90, {
          size: mnNumSize(), alpha: a * mnCue(p, 0.62, 0.78), maxW: W * 0.9,
          border: 'rgba(217,78,65,.35)', color: C.verm
        });
      }
      mnHeading(['遠回りして近づく道はない', 'だから近い順で確定してよい'], a * 0.9, H * 0.045);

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
      mnValueStrip([txt], a, g.narrow ? H * 0.16 : H * 0.10);
      text('S \u2192 B \u2192 A \u2192 D \u2192 G（2+1+2+4 = 9 分）', W * 0.5, H * 0.955, {
        size: mnNumSize(), weight: 700, color: k2 === 6 ? C.verm : C.light,
        alpha: a, maxWidth: W * 0.94
      });
      if (k2 < 6) mnHeading(['スライダーで、確定していく順を見る'], a * 0.9, H * 0.045);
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
    /* 列・行の見出し（カッコの外側） */
    for (c = 0; c < cols; c++) {
      text(MN4_NAMES[c], cx + (c - 1.5) * cg, cy - rg * 2.25, {
        size: fs * 0.92, align: 'center', color: C.light, alpha: alpha, maxWidth: cg
      });
    }
    for (r = 0; r < rows; r++) {
      text(MN4_NAMES[r], cx - cg * 2.15, cy + (r - 1.5) * rg, {
        size: fs * 0.92, align: 'center', color: C.light, alpha: alpha, maxWidth: cg
      });
    }
    mnMatrixAt(cx, cy, Mvals, alpha, {
      size: fs, colGap: cg, rowGap: rg, seed: 994,
      hi: function (rr, cc) { return hi ? hi(rr, cc) : null; }
    });
    text('遷移行列 M（列の和が1）', cx, cy + rg * 2.5, {
      size: mnAxisSize(), alpha: alpha, color: C.light, maxWidth: W * 0.34
    });
  }

  function mn4Draw(a) {
    if (a <= 0.01) return;
    var step = S.mn4Step | 0;
    var p = S.mn4P || 0;
    var g = mn4Geo();
    var f = mnF();

    if (step === 0) {
      /* リンク図と遷移行列の対応 */
      var lk = mnCue(p, 0.10, 0.62);
      var ma = mnCue(p, 0.34, 0.80);
      mn4DrawGraph(g, a, { p: [0.25, 0.25, 0.25, 0.25], linkOn: lk });
      if (!g.narrow) {
        mn4DrawMatrix(g, a, [
          ['0', '0', '0.5', '0'],
          ['0.5', '0', '0', '0'],
          ['0.5', '1', '0', '1'],
          ['0', '0', '0.5', '0']
        ], a * ma, function (r, c) { return (r === 1 && c === 0) ? C.verm : null; });
        if (p > 0.66) {
          text('つながっていれば数字、なければ 0', W * 0.74, H * 0.86, {
            size: mnAxisSize(), alpha: a * mnCue(p, 0.66, 0.82), maxWidth: W * 0.32
          });
        }
      } else {
        mnValueStrip(['A\u2192B, C ／ B\u2192C ／ C\u2192A, D ／ D\u2192C',
          '列の和が 1 の 4\u00D74 行列 M'], a * ma, H * 0.10);
      }
      mnHeading(['リンクの地図は、そのまま行列になる'], a * 0.9, H * 0.045);

    } else if (step === 1) {
      /* ページランク：粒が流れて C に集まる（重要度も少しずつ動かす） */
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
      mnValueStrip([g.narrow ? 'リンクが集まる C が中心的'
        : 'M を ' + t1 + ' 回かける ／ ' + MN4_NAMES.map(function (n3, i3) {
          return n3 + ' ' + Math.round(pv[i3] * 100) + '%';
        }).join(' ')],
        a, H * 0.10);
      if (!g.narrow) mn4DrawMatrix(g, a, [
        ['0', '0', '0.5', '0'],
        ['0.5', '0', '0', '0'],
        ['0.5', '1', '0', '1'],
        ['0', '0', '0.5', '0']
      ], a * 0.5, null);
      mnHeading(['検索順位は、この行列を何度もかけて決める'], a * 0.9, H * 0.045);

    } else if (step === 2) {
      /* M と M^2：2歩のつながり */
      var nw = W < 620;
      var fsm = clamp(W * 0.021, 12, 20);
      var cg2 = fsm * 2.5, rg2 = fsm * 1.75;
      var m1x = nw ? W * 0.27 : W * 0.25, m2x = nw ? W * 0.72 : W * 0.70;
      var my1 = nw ? H * 0.42 : H * 0.44;
      var rv1 = mnCue(p, 0.04, 0.24), rv2 = mnCue(p, 0.34, 0.60), rv3 = mnCue(p, 0.58, 0.82);

      text('M', m1x, my1 - rg2 * 2.3, { size: mnNumSize(), alpha: a * rv1, weight: 700, maxWidth: W * 0.1 });
      mnMatrixAt(m1x, my1, [
        ['0', '0', '0.5', '0'],
        ['0.5', '0', '0', '0'],
        ['0.5', '1', '0', '1'],
        ['0', '0', '0.5', '0']
      ], a * rv1, { size: fsm, colGap: cg2, rowGap: rg2, seed: 995 });
      text('1歩で届く先', m1x, my1 + rg2 * 2.7, {
        size: mnAxisSize(), color: C.light, alpha: a * rv1, maxWidth: W * 0.3
      });

      text('\u00D7', (m1x + m2x) / 2, my1, {
        size: mnNumSize() * 1.3, alpha: a * rv2, weight: 700
      });
      text('M\u00B2', m2x, my1 - rg2 * 2.3, { size: mnNumSize(), alpha: a * rv2, weight: 700, maxWidth: W * 0.12 });
      mnMatrixAt(m2x, my1, [
        ['0.25', '0.50', '0', '0.50'],
        ['0', '0', '0.25', '0'],
        ['0.50', '0', '0.75', '0'],
        ['0.25', '0.50', '0', '0.50']
      ], a * rv2, { size: fsm, colGap: cg2, rowGap: rg2, seed: 996 });
      text('2歩で届く先', m2x, my1 + rg2 * 2.7, {
        size: mnAxisSize(), color: C.light, alpha: a * rv2, maxWidth: W * 0.3
      });

      if (rv3 > 0.01) {
        var lines = nw
          ? ['1歩：A\u2192B, C', '2歩：A\u2192C が 0.5', 'A\u2192A 0.25・A\u2192D 0.25']
          : ['A から 2 歩：B 経由で C へ 0.5、C 経由で A へ 0.25・D へ 0.25'];
        mnValueStrip(lines, a * rv3, nw ? H * 0.66 : H * 0.80);
      }
      mnHeading(['2乗すると、2歩で届く先が分かる'], a * 0.9, H * 0.045);

    } else {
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
      mnValueStrip([txt], a, g.narrow ? H * 0.10 : H * 0.12);
      var settle = (t >= 8);
      text(settle ? '約 22 / 11 / 44 / 22 % に落ち着いた' : 'かけるたびに C へ集まっていく',
        W * 0.5, H * 0.955, {
          size: mnNumSize(), weight: 700, color: settle ? C.verm : C.ink,
          alpha: a, maxWidth: W * 0.94
        });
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
      xs: [W * (narrow ? 0.14 : 0.12), W * (narrow ? 0.46 : 0.45), W * (narrow ? 0.80 : 0.80)],
      y0: H * (narrow ? 0.30 : 0.30),
      y1: H * (narrow ? 0.74 : 0.76),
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
        var w2 = MN5_W2[i][j];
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
    /* 層の見出し */
    text('入力', g.xs[0], g.y0 - as * 1.6, { size: as, color: C.light, alpha: a, maxWidth: W * 0.2 });
    text('中間', g.xs[1], g.y0 - as * 1.6, { size: as, color: C.light, alpha: a, maxWidth: W * 0.2 });
    text('出力', g.xs[2], g.y0 - as * 1.6, { size: as, color: C.light, alpha: a, maxWidth: W * 0.2 });
  }

  function mn5Draw(a) {
    if (a <= 0.01) return;
    var step = S.mn5Step | 0;
    var p = S.mn5P || 0;
    var g = mn5Geo();
    var f = mnF();
    var run = mn5Run();

    if (step === 0) {
      /* ネットワーク -> 行列 -> 猫 94% */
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
      var lines = g.narrow
        ? ['h = \u03C3(W\u2081x)（4\u00D73）', 'y = W\u2082h（2\u00D74）']
        : ['h = \u03C3(W\u2081 x) ：4\u00D73 行列 ／ y = W\u2082 h ：2\u00D74 行列'];
      mnValueStrip(lines, a * mnCue(p, 0.20, 0.40), H * (g.narrow ? 0.12 : 0.13));
      mnHeading(['線の強さが、そのまま行列の数字'], a * 0.9, H * 0.045);

    } else if (step === 1) {
      /* 学習：誤差 -> 重みを少し直す */
      var rvE = mnCue(p, 0.04, 0.28);
      var rvU = mnCue(p, 0.30, 0.58);
      var rvA2 = mnCue(p, 0.56, 0.84);
      mn5DrawNN(g, a, { wA: 1, showH: true, h: run.h, showY: true, y: run.y });
      var err = 1 - run.cat;
      var dy = 1 - run.cat;
      if (rvE > 0.01) {
        mnValueStrip([
          { text: '正解 1.00 ／ 出力 ' + run.cat.toFixed(2), size: mnNumSize() },
          { text: 'ズレ（誤差）= ' + err.toFixed(2), size: mnNumSize(), color: C.verm }
        ], a * rvE, H * (g.narrow ? 0.10 : 0.13));
      }
      if (rvU > 0.01) {
        /* 重みの更新（猫の行だけ） */
        var eta = 0.6, i2, newRow = [];
        for (i2 = 0; i2 < 4; i2++) newRow.push(MN5_W2[0][i2] + eta * (1 - run.cat) * run.h[i2]);
        var upTxt = g.narrow
          ? ['W\u2082 の猫の行：' + newRow.map(function (v) { return v.toFixed(2); }).join(' ')]
          : ['W\u2082 の猫の行 = ' + MN5_W2[0].map(function (v) { return v.toFixed(2); }).join(' ') +
            '  \u2192  ' + newRow.map(function (v) { return v.toFixed(2); }).join(' ')];
        mnValueStrip(upTxt, a * rvU, H * (g.narrow ? 0.19 : 0.24));
      }
      if (rvA2 > 0.01) {
        text(g.narrow ? '少し直すと、次の答えが近づく' : 'w \u2190 w + \u03B7\u00D7(正解 \u2212 出力)\u00D7h で、数字を少しずつ直す',
          W * 0.5, H * 0.90, {
            size: mnNumSize(), weight: 700, color: C.verm, alpha: a * rvA2, maxWidth: W * 0.94
          });
      }
      mnHeading(['AIの学習は、行列の数字を直すこと'], a * 0.9, H * 0.045);

    } else {
      /* GPU：かけ算を並列に */
      var rvG = mnCue(p, 0.05, 0.55);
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
          var u = clamp(rvG * (rows * cols) - (i3 * cols + j3), 0, 1);
          if (u <= 0.01) continue;
          var cx = gx + j3 * cw, cy = gy + i3 * chh;
          ctx.save();
          ctx.globalAlpha = a * u * 0.9;
          ctx.fillStyle = 'rgba(217,78,65,0.10)';
          ctx.strokeStyle = C.verm;
          ctx.lineWidth = Math.max(1, 1.2 * f);
          roundRectPath(cx - cs / 2, cy - cs / 2, cs, cs, Math.min(6, cs * 0.18));
          ctx.fill();
          ctx.stroke();
          ctx.restore();
          text('\u00D7', cx, cy, {
            size: Math.max(10, Math.min(cs * 0.62, mnNumSize() * 1.15)),
            color: C.verm, alpha: a * u, weight: 700
          });
        }
      }
      /* 各行の並列レーン（同時に走る矢印） */
      for (j3 = 0; j3 < cols; j3++) {
        if (!(rvG > j3 / cols)) continue;
        var mx2 = gx + j3 * cw;
        lineWithArrow(mx2, by1 + H * 0.055, mx2, by1 + H * 0.015,
          C.verm, Math.max(1.2, 1.5 * f), a * 0.8);
      }
      mnValueStrip([g.narrow ? '12個のかけ算を、12個の回路で同時に'
        : '4\u00D73 = 12 個のかけ算を、12 個の回路が同時に処理する'], a,
        g.narrow ? H * 0.12 : H * 0.14);
      text('GPU が AI に強い理由は、行列の並列計算', W * 0.5, H * 0.90, {
        size: mnNumSize(), weight: 700, alpha: a * mnCue(p, 0.5, 0.7), maxWidth: W * 0.94
      });
      mnHeading(['行列のかけ算は、同時にやれる'], a * 0.9, H * 0.045);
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

  /* --- 発話の文字位置から点灯時刻を概算する ------------------------- */
  function mnCueTimes(say, audioMs, offsetMs, keys) {
    var n = say.length, out = [], from = 0, i, at;
    for (i = 0; i < keys.length; i++) {
      at = say.indexOf(keys[i], from);
      if (at < 0) at = from;
      out.push(Math.round(offsetMs + audioMs * (at / Math.max(1, n))));
      from = at + keys[i].length;
    }
    return out;
  }

  var MN6_SAY_RECAP = '空間を動かす行列、面積の倍率、カーナビの最短経路、検索順位の計算、AIのネットワーク、並列の高速計算。どれも行列とネットワークが働いていました。';
  var MN6_SAY_K1 = '行列とネットワークの使い方は、大きく五つあります。一つ目は、図形や3D空間をまとめて変形・投影すること。二つ目は、たくさんの連立方程式を一気に解くこと。三つ目は、地図や路線から最短の道筋を探すこと。';
  var MN6_SAY_K2 = '四つ目は、SNSやウェブのつながりから中心や重要度を見つけること。五つ目は、巨大なデータとAIの計算を並列で高速にこなすことです。';
  var MN6_SAY_MANY = 'たくさんの数やつながりを一気に解く場面なら、なんでも。3Dゲーム、CG映画、画像加工、VR投影、カーナビ、乗換案内、宅配ルート、航空網、電力網、通信網、検索順位、SNS解析。生成AI、画像認識、翻訳AI、自動運転、ロボット制御、建築解析、産業連関、交通渋滞、感染症網、推薦機能、時間割作成、量子ゲート。';

  var MN6_RECAP_T = mnCueTimes(MN6_SAY_RECAP, MN_AUDIO['mn6-recap'], 300,
    ['空間を動かす行列', '面積の倍率', 'カーナビの最短経路', '検索順位の計算', 'AIのネットワーク', '並列の高速計算']);
  var MN6_K1_T = mnCueTimes(MN6_SAY_K1, MN_AUDIO['mn6-kinds-1'], 300,
    ['一つ目は', '二つ目は', '三つ目は']);
  var MN6_K2_T = mnCueTimes(MN6_SAY_K2, MN_AUDIO['mn6-kinds-2'], 300,
    ['四つ目は', '五つ目は']);
  var MN6_EX_T = mnCueTimes(MN6_SAY_MANY, MN_AUDIO['mn6-many'], 300,
    ['3Dゲーム', 'CG映画', '画像加工', 'VR投影', 'カーナビ', '乗換案内', '宅配ルート', '航空網',
      '電力網', '通信網', '検索順位', 'SNS解析', '生成AI', '画像認識', '翻訳AI', '自動運転',
      'ロボット制御', '建築解析', '産業連関', '交通渋滞', '感染症網', '推薦機能', '時間割作成', '量子ゲート']);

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
    ['まとめて解く', '連立・解析'],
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
      id: 'mn1-table', unit: 'matnet', scene: 1, dur: 9000, voiceAt: 0.3, subCues: [],
      speech: '数字を縦と横にずらっと並べた表を、行列と呼びます。ただの表に見えますが、実は、空間の形を一気に変える魔法の装置なんです。',
      enter: function () { mn1Enter(0); },
      tick: function (p, ms) { mn1Tick(0, ms); }
    },
    {
      id: 'mn1-trans', unit: 'matnet', scene: 1, dur: 10500, voiceAt: 0.3, subCues: [],
      speech: '中の四つの数字を変えるだけで、拡大したり、回転させたり、斜めに傾けたり。何万個もの点を、たった一つの行列のかけ算でまとめて動かせます。',
      enter: function () { mn1Enter(1); },
      tick: function (p, ms) { mn1Tick(1, ms); }
    },
    {
      id: 'mn1-mult', unit: 'matnet', scene: 1, dur: 16000, voiceAt: 0.3, subCues: [],
      speech: '行列を二つ続けてかけると、変形の合成になります。回転してから拡大する、といった操作も一つの行列にまとまるんです。',
      enter: function () { mn1Enter(2); },
      tick: function (p, ms) { mn1Tick(2, ms); }
    },
    /* ---- Scene 2：行列の数字と「面積の倍率」を体験する ---- */
    {
      id: 'mn2-det', unit: 'matnet', scene: 2, dur: 10000, voiceAt: 0.3, subCues: [],
      speech: '行列で空間を変形したとき、元の正方形の面積が何倍になるかを表す数字が「行列式」です。マイナスなら裏返り、ゼロになるとペチャンコに潰れて元に戻せなくなります。',
      enter: function () { mn2Enter(0); },
      tick: function (p, ms) { mn2Tick(0, ms); }
    },
    {
      id: 'mn2-play', unit: 'matnet', scene: 2, dur: 7500, voiceAt: 0.3, subCues: [],
      interactive: true, interactiveKind: 'mnm',
      speech: '行列の数字sを動かして、形が傾いたり、ゼロで真っ平らに潰れたり、マイナスで裏返る瞬間を確かめてみましょう。',
      enter: function () { mn2Enter(1); },
      tick: function (p, ms) { mn2Tick(1, ms); }
    },
    {
      id: 'mn2-3d', unit: 'matnet', scene: 2, dur: 9000, voiceAt: 0.3, subCues: [],
      speech: '3Dゲームのキャラクターを動かし、カメラから見た立体を平らな画面に映し出す処理も、すべて行列のかけ算を連続で行っているんです。',
      enter: function () { mn2Enter(2); },
      tick: function (p, ms) { mn2Tick(2, ms); }
    },
    {
      id: 'mn2-inverse', unit: 'matnet', scene: 2, dur: 16000, voiceAt: 0.3, subCues: [],
      speech: '行列式がゼロでなければ、逆行列で元の形に戻せます。暗号や座標の変換で、この逆の操作が活躍します。',
      enter: function () { mn2Enter(3); },
      tick: function (p, ms) { mn2Tick(3, ms); }
    },
    /* ---- Scene 3：点と線の地図で「最短ルート」を見つける ---- */
    {
      id: 'mn3-graph', unit: 'matnet', scene: 3, dur: 9500, voiceAt: 0.3, subCues: [],
      speech: '複雑な電車の路線図や道路網も、駅を「点」、道を「線」に置き換えると、つながりだけのスッキリした図になります。これをネットワーク、またはグラフと呼びます。',
      enter: function () { mn3Enter(0); },
      tick: function (p, ms) { mn3Tick(0, ms); }
    },
    {
      id: 'mn3-dijk', unit: 'matnet', scene: 3, dur: 9500, voiceAt: 0.3, subCues: [],
      speech: 'カーナビや乗換案内が一瞬で最短ルートを見つけられるのは、スタートから近い点へ順に距離を確定していく、ダイクストラ法などのアルゴリズムのおかげです。',
      enter: function () { mn3Enter(1); },
      tick: function (p, ms) { mn3Tick(1, ms); }
    },
    {
      id: 'mn3-shortest-why', unit: 'matnet', scene: 3, dur: 16000, voiceAt: 0.3, subCues: [],
      speech: 'なぜ近い順に確定してよいのか。遠回りして近づく道はないからです。これが最短経路の算法の土台です。',
      enter: function () { mn3Enter(2); },
      tick: function (p, ms) { mn3Tick(2, ms); }
    },
    {
      id: 'mn3-play', unit: 'matnet', scene: 3, dur: 7500, voiceAt: 0.3, subCues: [],
      interactive: true, interactiveKind: 'mnp',
      speech: '探索ステップを一つずつ進めて、最短の道筋がゴールまで確定していく流れを見てみましょう。',
      enter: function () { mn3Enter(3); },
      tick: function (p, ms) { mn3Tick(3, ms); }
    },
    /* ---- Scene 4：つながりを「行列」にして重要度を測る ---- */
    {
      id: 'mn4-adj', unit: 'matnet', scene: 4, dur: 10000, voiceAt: 0.3, subCues: [],
      speech: '実は、ネットワークのつながり方は、そのまま行列に書き換えられます。矢印がつながっていれば数字を入れ、なければゼロにするだけです。',
      enter: function () { mn4Enter(0); },
      tick: function (p, ms) { mn4Tick(0, ms); }
    },
    {
      id: 'mn4-pr', unit: 'matnet', scene: 4, dur: 9500, voiceAt: 0.3, subCues: [],
      speech: '検索エンジンが何億ものページから大事な記事を上位に出すとき、この行列を何度もかけて、たくさんのリンクが集まるページを見つけ出すんです。',
      enter: function () { mn4Enter(1); },
      tick: function (p, ms) { mn4Tick(1, ms); }
    },
    {
      id: 'mn4-power', unit: 'matnet', scene: 4, dur: 16000, voiceAt: 0.3, subCues: [],
      speech: '行列を二乗すると、二歩進んだつながりが分かります。三乗、四乗と繰り返すと、遠くの関係まで見えてくるんです。',
      enter: function () { mn4Enter(2); },
      tick: function (p, ms) { mn4Tick(2, ms); }
    },
    {
      id: 'mn4-play', unit: 'matnet', scene: 4, dur: 7500, voiceAt: 0.3, subCues: [],
      interactive: true, interactiveKind: 'mnr',
      speech: '行列をかける回数を増やして、四つのページの重要度が一定の数に落ち着く様子を確かめてみましょう。',
      enter: function () { mn4Enter(3); },
      tick: function (p, ms) { mn4Tick(3, ms); }
    },
    /* ---- Scene 5：AIの頭脳は「巨大な行列とネットワーク」 ---- */
    {
      id: 'mn5-nn', unit: 'matnet', scene: 5, dur: 10500, voiceAt: 0.3, subCues: [],
      speech: '写真から猫を見分けたり、文章を書いたりするAIのニューラルネットワーク。何層にもつながった線の強さを、巨大な行列にまとめて一気に計算しています。',
      enter: function () { mn5Enter(0); },
      tick: function (p, ms) { mn5Tick(0, ms); }
    },
    {
      id: 'mn5-learn', unit: 'matnet', scene: 5, dur: 16000, voiceAt: 0.3, subCues: [],
      speech: 'AIの学習とは、答えとのズレを小さくするように、行列の数字を少しずつ直していくことなんです。',
      enter: function () { mn5Enter(1); },
      tick: function (p, ms) { mn5Tick(1, ms); }
    },
    {
      id: 'mn5-gpu', unit: 'matnet', scene: 5, dur: 9500, voiceAt: 0.3, subCues: [],
      speech: '画像処理用のチップであるGPUがAIに強いのも、何万個もの行列のかけ算を同時に並列でこなせるから。行列とネットワークが、現代のAIを動かしているんです。',
      enter: function () { mn5Enter(2); },
      tick: function (p, ms) { mn5Tick(2, ms); }
    },
    /* ---- Scene 6：変換とつながりで世界を読み解く ---- */
    {
      id: 'mn6-recap', unit: 'matnet', scene: 6, dur: 14000, voiceAt: 0.3, subCues: [],
      speech: MN6_SAY_RECAP,
      enter: function () { mn6Enter(0); },
      tick: function (p, ms) { mn6Tick(0, ms); }
    },
    {
      id: 'mn6-kinds-1', unit: 'matnet', scene: 6, dur: 16000, voiceAt: 0.3, subCues: [],
      speech: MN6_SAY_K1,
      enter: function () { mn6Enter(1); },
      tick: function (p, ms) { mn6Tick(1, ms); }
    },
    {
      id: 'mn6-kinds-2', unit: 'matnet', scene: 6, dur: 13500, voiceAt: 0.3, subCues: [],
      speech: MN6_SAY_K2,
      enter: function () { mn6Enter(2); },
      tick: function (p, ms) { mn6Tick(2, ms); }
    },
    {
      id: 'mn6-many', unit: 'matnet', scene: 6, dur: 26500, voiceAt: 0.3, subCues: [],
      speech: MN6_SAY_MANY,
      enter: function () { mn6Enter(3); },
      tick: function (p, ms) { mn6Tick(3, ms); }
    },
    {
      id: 'mn6-close', unit: 'matnet', scene: 6, dur: 14000, voiceAt: 0.5, subCues: [],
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
