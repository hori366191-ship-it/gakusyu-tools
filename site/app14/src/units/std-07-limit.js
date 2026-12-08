/* ================================================================== */
/* 単元07（標準版）「極限 — くり返した「最終的な行き先」を見極める道具」 */
/*   src/units/std-07-limit.js                                         */
/*   厳密版 limit.js とは完全に分離したキー・状態・プロンプトを使う。     */
/*   （key: limit_std / S.lms* / ステップID lms1-*〜lms5-* / プロンプト  */
/*     lms_keep・lms_sides / アルファ S.lms1A〜S.lms5A）                 */
/*   外側とは registerExternalUnit だけでつながる独立した断片。          */
/* ================================================================== */
(function () {
  'use strict';

  var LMS_TAU = Math.PI * 2;

  /* ------------------------------------------------------------------ */
  /* 音声の実測長（build 時に自動で埋まる。空なら dur だけで進行する）     */
  /* ------------------------------------------------------------------ */
  var STD_AUDIO_MS = {
    /*__AUTO_AUDIO_MS__*/
    'lms1-def': 9876,
    'lms1-div': 15252,
    'lms1-bridge': 9660,
    'lms2-med': 25935,
    'lms2-play': 6228,
    'lms2-safe': 10812,
    'lms3-arch': 16476,
    'lms3-play': 7596,
    'lms3-cg': 13764,
    'lms4-calc': 14244,
    'lms4-ai': 21687,
    'lms5-recap': 12804,
    'lms5-close': 9420,
  };

  /* 各ステップの設計尺（tick の進み具合を ms から決める） */
  var T1_DUR = [10000, 10000, 7500];
  var T2_DUR = [10500, 7000, 9000];
  var T3_DUR = [10000, 7000, 9000];
  var T4_DUR = [10500, 9500];
  var T5_DUR = [9500, 7500];

  /* ------------------------------------------------------------------ */
  /* 小道具（文字サイズは 1280 で 軸11px・数値14px・見出し16px を下限に）  */
  /* ------------------------------------------------------------------ */
  function lmsAs() { return fsAxis(); }
  function lmsNote() { return fsNote(); }
  function lmsVal() { return fsValue(); }
  function lmsTitle() { return fsTitle(); }
  function lmsLW() { return Math.max(1.3, 1.45 * fx()); }
  function lmsCue(p, a, b) { return clamp((p - a) / ((b - a) || 1), 0, 1); }
  function lmsRight() { return W - (W < 620 ? 54 : 58); }
  function lmsFmt(v, n) { return v.toFixed(n == null ? 1 : n); }

  /* 塗り（半透明の四角） */
  function lmsFillRect(x, y, w, h, color, alpha, seed) {
    if (alpha <= 0.01 || w <= 0 || h <= 0) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
    inkPts([[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]], {
      color: C.ink, width: 1, jitter: 0.2, seed: seed || 5, alpha: alpha * 0.4
    });
  }

  /* 点 */
  function lmsDot(x, y, r, color, a) {
    if (a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, Math.max(1.2, r), 0, LMS_TAU);
    ctx.fill();
    ctx.restore();
  }

  /* 円弧（画面座標） */
  function lmsArc(cx, cy, r, a0, a1, color, alpha, width) {
    if (alpha <= 0.01 || r <= 0.5) return;
    var pts = [], N = Math.max(10, Math.round(Math.abs(a1 - a0) / 0.10)), i, t;
    for (i = 0; i <= N; i++) {
      t = a0 + (a1 - a0) * i / N;
      pts.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]);
    }
    inkPts(pts, {
      color: color || C.verm, width: width == null ? lmsLW() : width,
      jitter: 0.2, seed: 71, alpha: alpha
    });
  }

  /* 見出し（狭幅では「＝」の位置で2行に分ける） */
  function lmsHeading(txt, alpha, yTop) {
    var str = String(txt);
    var s = lmsTitle();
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

  /* 下部キャプション */
  function lmsCaption(lines, alpha, color) {
    if (alpha <= 0.01) return;
    var s = lmsNote();
    var y = H * (W < 620 ? 0.925 : 0.912) - (lines.length - 1) * s * 1.45;
    for (var i = 0; i < lines.length; i++) {
      text(lines[i], W / 2, y + i * s * 1.45, {
        size: s, alpha: alpha, color: color || C.ink, maxWidth: W * 0.94
      });
    }
  }

  /* 小さな角丸チップ */
  function lmsChip(x, y, w, h, txt, color, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = 'rgba(34,34,34,0.28)';
    ctx.lineWidth = Math.max(1, 1.1 * fx());
    roundRectPath(x, y, w, h, Math.min(10, h * 0.30));
    ctx.stroke();
    ctx.restore();
    text(txt, x + w * 0.5, y + h * 0.5, {
      size: Math.max(11, Math.min(lmsNote(), h * 0.40)), weight: 600,
      color: color || C.ink, alpha: alpha, maxWidth: w * 0.90
    });
  }

  /* 正多角形の頂点（閉じた配列） */
  function lmsPolyPts(cx, cy, R, n, rot) {
    var pts = [], i, t;
    for (i = 0; i < n; i++) {
      t = rot + i * LMS_TAU / n;
      pts.push([cx + Math.cos(t) * R, cy + Math.sin(t) * R]);
    }
    pts.push(pts[0]);
    return pts;
  }

  /* ================================================================== */
  /* 状態（lms 接頭辞だけを触る）                                         */
  /* ================================================================== */
  function lms1Reset() { S.lms1Step = 0; S.lms1P = 0; }
  function lms2Reset() { S.lms2Step = 0; S.lms2P = 0; }
  function lms3Reset() { S.lms3Step = 0; S.lms3P = 0; }
  function lms4Reset() { S.lms4Step = 0; S.lms4P = 0; }
  function lms5Reset() { S.lms5Step = 0; S.lms5P = 0; }

  function lmsResetAll() {
    var i;
    for (i = 1; i <= 5; i++) { S['lms' + i + 'A'] = 0; S['lms' + i + 'AT'] = 0; }
    S.lmsKeep = 0.5;   /* 体に残る割合 */
    S.lmsSides = 6;    /* 多角形の辺の数 */
    lms1Reset();
    lms2Reset();
    lms3Reset();
    lms4Reset();
    lms5Reset();
  }

  /* 厳密版（limit.js）のシーン別アルファを落とす（切替時の残像防止） */
  function lmsKillStrict() {
    var i;
    for (i = 1; i <= 6; i++) { S['lm' + i + 'AT'] = 0; S['lm' + i + 'A'] = 0; }
  }

  /* ステップ移動時：自単元のシーンだけを立て、厳密版の残像を落とす */
  function lmsResetStep(st) {
    var n = st ? st.scene : 0, i;
    for (i = 1; i <= 5; i++) S['lms' + i + 'AT'] = (n === i) ? 1 : 0;
    lms1Reset();
    lms2Reset();
    lms3Reset();
    lms4Reset();
    lms5Reset();
    lmsKillStrict();
  }

  function lmsEnter(n) {
    var i;
    for (i = 1; i <= 5; i++) S['lms' + i + 'AT'] = (n === i) ? 1 : 0;
  }

  /* ================================================================== */
  /* Scene 1：極限ってざっくり何？                                        */
  /* ================================================================== */
  function lms1Enter(step) {
    lmsEnter(1);
    lms1Reset();
    S.lms1Step = step;
    S.lms1P = 0;
  }
  function lms1Tick(step, ms) {
    S.lms1Step = step;
    S.lms1P = clamp(ms / (T1_DUR[step] || 9500), 0, 1);
  }

  /* def：正方形の残り半分を塗り続ける */
  function lms1DefDraw(a, p) {
    var as = lmsAs(), ns = lmsVal(), f = fx(), narrow = W < 620;
    var hb = lmsHeading('極限 ＝ くり返した先のゴールを見極める道具', a * 0.95, H * 0.06);
    var S0 = Math.min(W * (narrow ? 0.66 : 0.44), H * (narrow ? 0.38 : 0.44));
    var x0 = W * 0.5 - S0 * 0.5;
    var y0 = Math.max(hb + H * 0.03, H * (narrow ? 0.30 : 0.26));
    var i;

    /* 枠 */
    inkPts([[x0, y0], [x0 + S0, y0], [x0 + S0, y0 + S0], [x0, y0 + S0], [x0, y0]], {
      color: C.ink, width: Math.max(2.0, 2.4 * f), jitter: 0.3, seed: 701, alpha: a * 0.9
    });

    /* 半分ずつ塗る（領域を半分に切りながら塗り進める） */
    var pieces = Math.min(8, Math.floor(lmsCue(p, 0.04, 0.90) * 9));
    var rx = x0, ry = y0, rw = S0, rh = S0;
    for (i = 0; i < 8; i++) {
      if (i >= pieces) break;
      if (i % 2 === 0) {
        var w1 = rw * 0.5;
        lmsFillRect(rx, ry, w1, rh, 'rgba(217,78,65,0.20)', a, 710 + i);
        rx += w1; rw -= w1;
      } else {
        var h1 = rh * 0.5;
        lmsFillRect(rx, ry, rw, h1, 'rgba(217,78,65,0.20)', a, 720 + i);
        ry += h1; rh -= h1;
      }
    }

    text('枠 ＝ 1', x0 + S0 * 0.5, y0 - as * 1.6, {
      size: as, color: C.light, alpha: a * 0.9, maxWidth: S0 * 1.2
    });

    /* 累計の行き先 */
    var sumV = 1 - Math.pow(0.5, pieces);
    var ty = y0 + S0 + H * (narrow ? 0.10 : 0.09);
    text('半分ずつ足し続けると…', W * 0.5, ty, {
      size: ns, color: C.ink, alpha: a * 0.9, maxWidth: W * 0.9
    });
    text(lmsFmt(sumV, 3) + '  …  1 にピタッと近づく', W * 0.5, ty + ns * 1.8, {
      size: Math.max(16, 15 * f), weight: 700, color: C.verm, alpha: a, maxWidth: W * 0.94
    });
  }

  /* div：収束 vs 発散 */
  function lms1DivDraw(a, p) {
    var as = lmsAs(), ns = lmsVal(), f = fx(), narrow = W < 620;
    var hb = lmsHeading('落ち着くか、あふれ出すか', a * 0.95, H * 0.06);
    var top = Math.max(hb + H * 0.04, H * 0.20);
    var pw = narrow ? W * 0.78 : W * 0.38;
    var ph = narrow ? H * 0.24 : H * 0.44;
    var x1 = narrow ? (W - pw) * 0.5 : W * 0.08;
    var x2 = narrow ? (W - pw) * 0.5 : W * 0.54;
    var y1 = top;
    var y2 = narrow ? top + ph + H * 0.09 : top;

    function drawPanel(bx, by, bw, bh, title, kind, aa) {
      if (aa <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = aa;
      ctx.strokeStyle = 'rgba(34,34,34,0.24)';
      ctx.lineWidth = Math.max(1, 1.1 * fx());
      roundRectPath(bx, by, bw, bh, Math.min(12, bw * 0.05));
      ctx.stroke();
      ctx.restore();
      text(title, bx + bw * 0.5, by + bh * 0.13, {
        size: Math.max(12, Math.min(ns, bw * 0.075)), weight: 700, alpha: aa, maxWidth: bw * 0.9
      });
      var ix0 = bx + bw * 0.12, ix1 = bx + bw * 0.92;
      var iyT = by + bh * 0.28, iyB = by + bh * 0.86;
      inkPts([[ix0, iyB], [ix1, iyB]], {
        color: C.ink, width: 1, jitter: 0.14, seed: 741, alpha: aa * 0.5
      });
      inkPts([[ix0, iyB], [ix0, iyT]], {
        color: C.ink, width: 1, jitter: 0.14, seed: 742, alpha: aa * 0.5
      });
      var yMax = kind === 0 ? 1.3 : 5;
      var X = function (i) { return ix0 + (ix1 - ix0) * i / 8; };
      var Y = function (v) { return iyB - (iyB - iyT) * clamp(v / yMax, 0, 1); };
      var upto = Math.max(1, Math.floor(lmsCue(p, 0.05, 0.9) * 8));
      var pts = [], i, v;
      for (i = 0; i <= upto; i++) {
        v = kind === 0 ? (1 - Math.pow(0.5, i)) : i * 0.5;
        pts.push([X(i), Y(v)]);
      }
      if (kind === 0) {
        inkPts([[ix0, Y(1)], [ix1, Y(1)]], {
          color: C.verm, width: 1.2, jitter: 0.1, seed: 743, alpha: aa * 0.7, dash: [5, 4]
        });
        text('1（落ち着く先）', ix1, Y(1) - as * 1.1, {
          size: as, align: 'right', color: C.verm, alpha: aa * 0.9, maxWidth: bw * 0.7
        });
      } else {
        text('上限なし（あふれ出す）', ix1, iyT + as * 0.4, {
          size: as, align: 'right', color: C.verm, alpha: aa * 0.9, maxWidth: bw * 0.8
        });
      }
      if (pts.length >= 2) {
        inkPts(pts, {
          color: kind === 0 ? C.indigo : C.verm, width: Math.max(1.8, 2.2 * fx()),
          jitter: 0.2, seed: kind ? 772 : 771, alpha: aa
        });
      }
      var last = pts[pts.length - 1];
      lmsDot(last[0], last[1], Math.max(2.4, 3.0 * fx()), kind === 0 ? C.indigo : C.verm, aa);
    }

    drawPanel(x1, y1, pw, ph, '半分ずつ足す（収束）', 0, a);
    drawPanel(x2, y2, pw, ph, '同じ数を足し続ける（発散）', 1, a);

    if (!narrow) {
      lmsCaption(['落ち着く先が分かれば、先の見通しが立つ'], a * 0.9);
    }
  }

  /* bridge：行き先を知る道具＋使い道 */
  function lms1BridgeDraw(a, p) {
    var as = lmsAs(), ns = lmsVal(), f = fx(), narrow = W < 620;
    lmsHeading('どこまでも続けた先の「行き先」を知る道具', a * 0.95, H * 0.06);
    var py = Math.max(H * 0.30, H * 0.28);
    var xA = W * 0.12, xB = W * 0.70;
    var N = 14, i, t, x, y;
    var rev = lmsCue(p, 0.05, 0.50);

    for (i = 0; i < N; i++) {
      t = i / (N - 1);
      if (t > rev + 0.001 && i > 0) break;
      x = lerp(xA, xB, t);
      y = py + Math.sin(t * Math.PI * 2) * H * 0.030;
      lmsDot(x, y, Math.max(2, 2.6 * f), C.indigo, a * 0.85);
    }
    lineWithArrow(xA, py, xB, py, C.ink, Math.max(1.6, 2 * f), a * rev * 0.7);

    /* ゴール */
    var gx = W * (narrow ? 0.82 : 0.83), gy = py;
    var gr = Math.max(10, Math.min(W, H) * 0.05);
    var ga = a * lmsCue(p, 0.38, 0.72);
    lmsArc(gx, gy, gr, 0, LMS_TAU, C.verm, ga, Math.max(1.5, 1.9 * f));
    lmsArc(gx, gy, gr * 0.56, 0, LMS_TAU, C.verm, ga, Math.max(1.2, 1.5 * f));
    lmsDot(gx, gy, Math.max(2.6, 3.2 * f), C.verm, ga);
    text('ゴール', gx, gy + gr + as * 1.5, {
      size: as, weight: 700, color: C.verm, alpha: a * 0.9, maxWidth: W * 0.22
    });

    /* 使い道チップ */
    var chips = ['お薬の上限', '円周率', 'なめらかなCG', '微分・積分', 'AIの学習'];
    var j, r, g2, n2, cw, gap, totalW, sx, yy, hh;
    if (narrow) {
      var rowY = [H * 0.60, H * 0.71];
      var groups = [chips.slice(0, 3), chips.slice(3)];
      for (r = 0; r < groups.length; r++) {
        g2 = groups[r];
        n2 = g2.length;
        cw = W * 0.27;
        gap = W * 0.025;
        totalW = n2 * cw + (n2 - 1) * gap;
        sx = (W - totalW) * 0.5;
        for (j = 0; j < n2; j++) {
          lmsChip(sx + j * (cw + gap), rowY[r] - H * 0.035, cw, H * 0.07, g2[j], C.ink,
            a * lmsCue(p, 0.45 + j * 0.05, 0.68 + j * 0.05));
        }
      }
    } else {
      n2 = chips.length;
      cw = W * 0.15;
      gap = W * 0.012;
      totalW = n2 * cw + (n2 - 1) * gap;
      sx = (W - totalW) * 0.5;
      hh = H * 0.11;
      yy = H * 0.62 - hh * 0.5;
      for (j = 0; j < n2; j++) {
        lmsChip(sx + j * (cw + gap), yy, cw, hh, chips[j], C.ink,
          a * lmsCue(p, 0.45 + j * 0.07, 0.68 + j * 0.07));
      }
    }
  }

  function lms1Draw(a) {
    if (a <= 0.01) return;
    var step = S.lms1Step | 0;
    var p = S.lms1P || 0;
    if (step === 0) lms1DefDraw(a, p);
    else if (step === 1) lms1DivDraw(a, p);
    else lms1BridgeDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 2：お薬の安全な量と間隔を決める                                */
  /* ================================================================== */
  function lms2Enter(step) {
    lmsEnter(2);
    lms2Reset();
    S.lms2Step = step;
    S.lms2P = 0;
  }
  function lms2Tick(step, ms) {
    S.lms2Step = step;
    S.lms2P = clamp(ms / (T2_DUR[step] || 9500), 0, 1);
  }

  /* n 日目に飲んだ直後の体内量（毎日100mg・残存率 r） */
  function lms2Amt(n, r) {
    var s = 0, k;
    for (k = 0; k < n; k++) s = s * r + 100;
    return s;
  }
  function lms2Limit(r) { return 100 / (1 - r); }

  function lms2StairDraw(a, p, r, interactive) {
    var as = lmsAs(), ns = lmsVal(), f = fx(), narrow = W < 620;
    var hb = lmsHeading('くり返すうちに、決まった量へ落ち着く', a * 0.95, H * 0.06);
    var lim = lms2Limit(r);
    var yMax = Math.max(260, lim * 1.18);
    var bx0 = narrow ? W * 0.16 : W * 0.13;
    var bx1 = W * 0.90;
    var byT = Math.max(hb + H * 0.03, H * 0.24);
    var byB = H * 0.80;
    var XN = 12;
    var X = function (n) { return bx0 + (bx1 - bx0) * n / XN; };
    var Y = function (v) { return byB - (byB - byT) * clamp(v / yMax, 0, 1); };
    var i, n, amt, px, py, prevX, prevY;

    /* 軸 */
    inkPts([[bx0, byB], [bx1, byB]], { color: C.ink, width: 1, jitter: 0.14, seed: 761, alpha: a * 0.55 });
    inkPts([[bx0, byB], [bx0, byT]], { color: C.ink, width: 1, jitter: 0.14, seed: 762, alpha: a * 0.55 });

    /* y 目盛り */
    for (i = 0; i <= 2; i++) {
      var vv = i * 100;
      if (vv > yMax) break;
      inkPts([[bx0, Y(vv)], [bx0 - as * 0.4, Y(vv)]], { color: C.ink, width: 1, jitter: 0.1, seed: 763 + i, alpha: a * 0.6 });
      text(String(vv), bx0 - as * 0.7, Y(vv), { size: as, align: 'right', color: C.light, alpha: a, maxWidth: W * 0.12 });
    }

    /* 上限の破線 */
    inkPts([[bx0, Y(lim)], [bx1, Y(lim)]], {
      color: C.verm, width: Math.max(1.3, 1.6 * f), jitter: 0.12, seed: 770, alpha: a * 0.85, dash: [6, 5]
    });
    text('上限 ' + Math.round(lim) + ' mg', (bx0 + bx1) * 0.5, Y(lim) - as * 1.3, {
      size: ns, weight: 700, color: C.verm, alpha: a, maxWidth: W * 0.5
    });

    /* 階段状の増加 */
    var upto = interactive ? XN : Math.max(0, Math.floor(lmsCue(p, 0.04, 0.92) * (XN + 1)));
    prevX = X(0); prevY = Y(0);
    for (n = 1; n <= upto; n++) {
      amt = lms2Amt(n, r);
      px = X(n); py = Y(amt);
      inkPts([[prevX, prevY], [px, prevY]], { color: C.indigo, width: Math.max(1.7, 2.1 * f), jitter: 0.14, seed: 771 + n, alpha: a * 0.9 });
      inkPts([[px, prevY], [px, py]], { color: C.indigo, width: Math.max(1.7, 2.1 * f), jitter: 0.14, seed: 781 + n, alpha: a * 0.9 });
      lmsDot(px, py, Math.max(2.0, 2.6 * f), C.indigo, a);
      prevX = px; prevY = py;
    }

    text('日数', bx1, byB + as * 1.4, { size: as, align: 'right', color: C.light, alpha: a, maxWidth: W * 0.2 });
    text('体内の薬の量 mg', bx0, byT - as * 0.9, {
      size: as, align: 'left', color: C.light, alpha: a * 0.9, maxWidth: W * 0.5
    });
  }

  function lms2MedDraw(a, p) { lms2StairDraw(a, p, 0.5, false); }
  function lms2PlayDraw(a, p) { lms2StairDraw(a, p, S.lmsKeep, true); }

  function lms2SafeDraw(a, p) {
    var as = lmsAs(), ns = lmsVal(), f = fx(), narrow = W < 620;
    var hb = lmsHeading('効き目と副作用のあいだの「安全な帯」', a * 0.95, H * 0.06);
    var vMax = 420;
    var gx = narrow ? W * 0.30 : W * 0.26;
    var yT = Math.max(hb + H * 0.03, H * 0.22);
    var yB = H * 0.80;
    var Y = function (v) { return yB - (yB - yT) * clamp(v / vMax, 0, 1); };
    var halfW = Math.min(W * 0.10, 70);

    /* 帯（不足／安全／危険） */
    lmsFillRect(gx - halfW, Y(120), halfW * 2, Y(0) - Y(120), 'rgba(140,137,128,0.14)', a, 801);
    lmsFillRect(gx - halfW, Y(320), halfW * 2, Y(120) - Y(320), 'rgba(43,91,132,0.16)', a, 802);
    lmsFillRect(gx - halfW, Y(vMax), halfW * 2, Y(320) - Y(vMax), 'rgba(217,78,65,0.16)', a, 803);

    /* 目盛り軸 */
    inkPts([[gx, Y(0)], [gx, Y(vMax)]], { color: C.ink, width: 1.2, jitter: 0.14, seed: 804, alpha: a * 0.6 });

    /* 境界線 */
    inkPts([[gx - halfW, Y(120)], [gx + halfW, Y(120)]], {
      color: C.indigo, width: Math.max(1.4, 1.7 * f), jitter: 0.12, seed: 805, alpha: a, dash: [5, 4]
    });
    inkPts([[gx - halfW, Y(320)], [gx + halfW, Y(320)]], {
      color: C.verm, width: Math.max(1.4, 1.7 * f), jitter: 0.12, seed: 806, alpha: a, dash: [5, 4]
    });

    /* 上限マーカー（200mg） */
    var ma = a * lmsCue(p, 0.2, 0.7);
    var my = Y(200);
    lineWithArrow(gx + halfW + W * 0.10, my, gx + halfW + 2, my, C.ink, Math.max(1.5, 1.9 * f), ma);
    text('上限 200 mg', gx + halfW + W * 0.11, my, {
      size: ns, align: 'left', weight: 700, color: C.ink, alpha: ma, maxWidth: W * 0.34
    });

    /* ラベル */
    text('効き目の下限 120mg', gx, Y(120) - as * 1.1, { size: as, color: C.indigo, alpha: a, maxWidth: W * 0.6 });
    text('副作用の上限 320mg', gx, Y(320) - as * 1.1, { size: as, color: C.verm, alpha: a, maxWidth: W * 0.6 });
    text('安全な帯', gx, (Y(120) + Y(320)) * 0.5, {
      size: Math.max(16, 14 * f), weight: 700, color: C.indigo, alpha: a * 0.95, maxWidth: W * 0.4
    });

    lmsCaption(narrow ? ['お薬の量と間隔は、', 'この極限の計算で決められている']
      : ['お薬の量や飲む間隔は、この極限の計算で安全な範囲に収められている'], a * 0.9);
  }

  function lms2Draw(a) {
    if (a <= 0.01) return;
    var step = S.lms2Step | 0;
    var p = S.lms2P || 0;
    if (step === 0) lms2MedDraw(a, p);
    else if (step === 1) lms2PlayDraw(a, p);
    else lms2SafeDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 3：まっすぐな線で、曲がったものの正体を知る                     */
  /* ================================================================== */
  function lms3Enter(step) {
    lmsEnter(3);
    lms3Reset();
    S.lms3Step = step;
    S.lms3P = 0;
  }
  function lms3Tick(step, ms) {
    S.lms3Step = step;
    S.lms3P = clamp(ms / (T3_DUR[step] || 9500), 0, 1);
  }

  function lmsPiApprox(n) { return n * Math.sin(Math.PI / n); }

  function lms3PolyDraw(a, p, n) {
    var as = lmsAs(), ns = lmsVal(), f = fx();
    var hb = lmsHeading('まっすぐな線で、曲がった円の正体を知る', a * 0.95, H * 0.06);
    var cy = Math.max(hb + H * 0.05, H * 0.24) + H * 0.26;
    var R = Math.min(W * 0.24, H * 0.24, (H * 0.80 - cy) * 0.92);
    var cx = W * 0.5;

    /* 円 */
    var circ = [], i, u;
    for (i = 0; i <= 60; i++) {
      u = i / 60 * LMS_TAU;
      circ.push([cx + Math.cos(u) * R, cy + Math.sin(u) * R]);
    }
    inkPts(circ, { color: C.light, width: Math.max(1.3, 1.6 * f), jitter: 0.3, seed: 821, alpha: a * 0.8 });

    /* 内接多角形 */
    var poly = lmsPolyPts(cx, cy, R, n, -Math.PI / 2);
    inkPts(poly, { color: C.verm, width: Math.max(1.7, 2.1 * f), jitter: 0.22, seed: 822, alpha: a });
    for (i = 0; i < n; i++) {
      lmsDot(poly[i][0], poly[i][1], Math.max(1.8, 2.3 * f), C.verm, a);
    }

    var pi = lmsPiApprox(n);
    text('辺の数 n = ' + n, cx, cy - R - as * 1.6, {
      size: ns, weight: 700, color: C.ink, alpha: a, maxWidth: W * 0.7
    });
    text('円周率 π ≈ ' + pi.toFixed(3) + ' ／ 差 ' + Math.abs(Math.PI - pi).toFixed(3),
      cx, cy + R + as * 1.8, {
        size: ns, weight: 700, color: C.verm, alpha: a, maxWidth: W * 0.9
      });
    lmsCaption(['辺を増やすほど、角張った形が円に近づく'], a * 0.9);
  }

  function lms3ArchDraw(a, p) {
    var seq = [4, 6, 12, 24, 48];
    var idx = clamp(Math.floor(lmsCue(p, 0.04, 0.92) * seq.length), 0, seq.length - 1);
    lms3PolyDraw(a, p, seq[idx]);
  }

  function lms3PlayDraw(a) { lms3PolyDraw(a, 1, S.lmsSides); }

  function lms3CgDraw(a, p) {
    var as = lmsAs(), ns = lmsVal(), f = fx();
    var hb = lmsHeading('曲がった世界を、まっすぐなパーツで再現', a * 0.95, H * 0.06);
    var cx = W * 0.5;
    var cy = Math.max(hb + H * 0.05, H * 0.24) + H * 0.24;
    var R = Math.min(W * 0.24, H * 0.26, (H * 0.80 - cy) * 0.92);
    var detail = 4 + Math.floor(lmsCue(p, 0.04, 0.92) * 12);   /* 経線の数 */
    var lat = 2 + Math.floor(lmsCue(p, 0.04, 0.92) * 6);       /* 緯線の数 */
    var k, u, phi, x, y, arc, latY, latHalf;

    for (k = 0; k < detail; k++) {
      phi = Math.PI * k / detail;
      arc = [];
      for (u = 0; u <= 24; u++) {
        var th = Math.PI * u / 24;
        x = cx + R * Math.sin(th) * Math.cos(phi);
        y = cy - R * Math.cos(th);
        arc.push([x, y]);
      }
      inkPts(arc, {
        color: C.indigo, width: Math.max(0.9, 1.1 * f), jitter: 0.2,
        seed: 831 + k, alpha: a * 0.55
      });
    }
    for (k = 1; k < lat; k++) {
      var th2 = Math.PI * k / lat;
      latY = cy - R * Math.cos(th2);
      latHalf = R * Math.sin(th2);
      inkPts([[cx - latHalf, latY], [cx + latHalf, latY]], {
        color: C.indigo, width: Math.max(0.9, 1.1 * f), jitter: 0.2,
        seed: 851 + k, alpha: a * 0.55
      });
    }

    /* 輪郭 */
    var circ = [], i, uu;
    for (i = 0; i <= 60; i++) {
      uu = i / 60 * LMS_TAU;
      circ.push([cx + Math.cos(uu) * R, cy + Math.sin(uu) * R]);
    }
    inkPts(circ, { color: C.ink, width: Math.max(1.5, 1.8 * f), jitter: 0.25, seed: 871, alpha: a * 0.9 });

    var stage = lmsCue(p, 0.04, 0.92);
    text('粗い多面体 → 細かいメッシュ → なめらかな球', cx, cy - R - as * 1.7, {
      size: ns, weight: 700, color: C.ink, alpha: a, maxWidth: W * 0.92
    });
    text('三角形を増やすほど、曲面に近づく（メッシュの細かさ ' + Math.round(stage * 100) + '%）',
      cx, cy + R + as * 1.8, {
        size: as, color: C.verm, alpha: a, maxWidth: W * 0.92
      });
  }

  function lms3Draw(a) {
    if (a <= 0.01) return;
    var step = S.lms3Step | 0;
    var p = S.lms3P || 0;
    if (step === 0) lms3ArchDraw(a, p);
    else if (step === 1) lms3PlayDraw(a);
    else lms3CgDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 4：微分・積分やAIの学習を支える土台                            */
  /* ================================================================== */
  function lms4Enter(step) {
    lmsEnter(4);
    lms4Reset();
    S.lms4Step = step;
    S.lms4P = 0;
  }
  function lms4Tick(step, ms) {
    S.lms4Step = step;
    S.lms4P = clamp(ms / (T4_DUR[step] || 9500), 0, 1);
  }

  function lms4DerivBox(b, a, p) {
    var as = lmsAs(), f = fx(), ns = lmsVal();
    var X = function (x) { return b.x0 + (b.x1 - b.x0) * x; };
    var Y = function (y) { return b.yB - (b.yB - b.yT) * clamp(y / 1.15, 0, 1); };
    var i, pts = [];

    inkPts([[b.x0, b.yB], [b.x1, b.yB]], { color: C.ink, width: 1, jitter: 0.14, seed: 901, alpha: a * 0.5 });
    inkPts([[b.x0, b.yB], [b.x0, b.yT]], { color: C.ink, width: 1, jitter: 0.14, seed: 902, alpha: a * 0.5 });
    for (i = 0; i <= 40; i++) {
      var x = i / 40;
      pts.push([X(x), Y(x * x)]);
    }
    inkPts(pts, { color: C.ink, width: Math.max(1.5, 1.9 * f), jitter: 0.2, seed: 903, alpha: a * 0.9 });

    var h = 0.5 * (1 - lmsCue(p, 0.05, 0.85)) + 0.02;
    var x0 = 0.45, x1 = Math.min(1, x0 + h);
    var y0 = x0 * x0, y1 = x1 * x1;
    inkPts([[X(x0), Y(y0)], [X(x1), Y(y1)]], {
      color: C.verm, width: Math.max(1.6, 2.0 * f), jitter: 0.18, seed: 904, alpha: a
    });
    lmsDot(X(x0), Y(y0), Math.max(2.2, 2.8 * f), C.verm, a);
    lmsDot(X(x1), Y(y1), Math.max(2.2, 2.8 * f), C.verm, a);

    /* 接線（傾き 2*x0） */
    var m = 2 * x0;
    var tx0 = Math.max(0, x0 - 0.35), tx1 = Math.min(1, x0 + 0.35);
    inkPts([[X(tx0), Y(y0 + m * (tx0 - x0))], [X(tx1), Y(y0 + m * (tx1 - x0))]], {
      color: C.indigo, width: Math.max(1.3, 1.6 * f), jitter: 0.12, seed: 905, alpha: a * 0.85, dash: [5, 4]
    });

    text('微分：間隔 → 0 で接線', b.x0, b.yT - as * 1.4, {
      size: Math.max(13, Math.min(ns, (b.x1 - b.x0) * 0.09)), align: 'left',
      weight: 700, color: C.verm, alpha: a, maxWidth: (b.x1 - b.x0) * 0.98
    });
  }

  function lms4IntegBox(b, a, p) {
    var as = lmsAs(), f = fx(), ns = lmsVal();
    var X = function (x) { return b.x0 + (b.x1 - b.x0) * x; };
    var Y = function (y) { return b.yB - (b.yB - b.yT) * clamp(y / 1.15, 0, 1); };
    var g = function (x) { return 0.15 + 0.85 * x * x; };
    var i, n = 4 + Math.floor(lmsCue(p, 0.05, 0.9) * 26);

    inkPts([[b.x0, b.yB], [b.x1, b.yB]], { color: C.ink, width: 1, jitter: 0.14, seed: 911, alpha: a * 0.5 });
    inkPts([[b.x0, b.yB], [b.x0, b.yT]], { color: C.ink, width: 1, jitter: 0.14, seed: 912, alpha: a * 0.5 });

    for (i = 0; i < n; i++) {
      var xx0 = i / n, xx1 = (i + 1) / n;
      var gy = g((xx0 + xx1) * 0.5);
      lmsFillRect(X(xx0) + 0.4, Y(gy), Math.max(1, X(xx1) - X(xx0) - 0.8), Y(0) - Y(gy),
        'rgba(43,91,132,0.16)', a * 0.85, 913 + i);
    }

    var pts = [], j, x;
    for (j = 0; j <= 44; j++) {
      x = j / 44;
      pts.push([X(x), Y(g(x))]);
    }
    inkPts(pts, { color: C.verm, width: Math.max(1.6, 2.0 * f), jitter: 0.2, seed: 921, alpha: a });

    text('積分：幅 → 0 で面積', b.x0, b.yT - as * 1.4, {
      size: Math.max(13, Math.min(ns, (b.x1 - b.x0) * 0.09)), align: 'left',
      weight: 700, color: C.verm, alpha: a, maxWidth: (b.x1 - b.x0) * 0.98
    });
  }

  function lms4CalcDraw(a, p) {
    var narrow = W < 620;
    var lb, rb;
    if (narrow) {
      lb = { x0: W * 0.12, x1: W * 0.88, yT: H * 0.20, yB: H * 0.42 };
      rb = { x0: W * 0.12, x1: W * 0.88, yT: H * 0.56, yB: H * 0.78 };
    } else {
      lb = { x0: W * 0.07, x1: W * 0.46, yT: H * 0.26, yB: H * 0.80 };
      rb = { x0: W * 0.54, x1: W * 0.93, yT: H * 0.26, yB: H * 0.80 };
    }
    lmsHeading('微分も積分も、土台は極限', a * 0.95, H * 0.06);
    lms4DerivBox(lb, a, p);
    lms4IntegBox(rb, a, p);
    if (!narrow) {
      lmsCaption(['区間を限りなく縮める（微分）／ 細い短冊を細かくする（積分）'], a * 0.9);
    }
  }

  function lms4AiDraw(a, p) {
    var as = lmsAs(), ns = lmsVal(), f = fx(), narrow = W < 620;
    var hb = lmsHeading('学習が落ち着くか、暴走するか', a * 0.95, H * 0.06);
    var b = {
      x0: W * (narrow ? 0.16 : 0.14), x1: W * 0.90,
      yT: Math.max(hb + H * 0.04, H * 0.26), yB: H * 0.80
    };
    var X = function (t) { return b.x0 + (b.x1 - b.x0) * clamp(t, 0, 1); };
    var Y = function (v) { return b.yB - (b.yB - b.yT) * clamp(v, 0, 1.15); };
    var i, t, pts1 = [], pts2 = [];

    inkPts([[b.x0, b.yB], [b.x1, b.yB]], { color: C.ink, width: 1, jitter: 0.14, seed: 931, alpha: a * 0.5 });
    inkPts([[b.x0, b.yB], [b.x0, b.yT]], { color: C.ink, width: 1, jitter: 0.14, seed: 932, alpha: a * 0.5 });

    var rev = lmsCue(p, 0.05, 0.9);
    for (i = 0; i <= 48; i++) {
      t = i / 48 * rev;
      pts1.push([X(t), Y(0.90 * Math.exp(-4 * t))]);
      pts2.push([X(t), Y(Math.min(1.12, 0.90 * Math.exp(2.0 * t)))]);
    }
    if (pts1.length >= 2) {
      inkPts(pts1, { color: C.indigo, width: Math.max(1.7, 2.1 * f), jitter: 0.18, seed: 933, alpha: a });
      inkPts(pts2, { color: C.verm, width: Math.max(1.7, 2.1 * f), jitter: 0.18, seed: 934, alpha: a });
    }

    text('正しい答えに落ち着く（収束）', X(0.62), Y(0.10), {
      size: ns, weight: 700, color: C.indigo, alpha: a, maxWidth: W * 0.5
    });
    text('誤差が暴走する（発散）', X(0.52), Y(1.02), {
      size: ns, weight: 700, color: C.verm, alpha: a, maxWidth: W * 0.5
    });
    text('くり返し（学習の回数）', b.x1, b.yB + as * 1.4, {
      size: as, align: 'right', color: C.light, alpha: a, maxWidth: W * 0.34
    });
    text('間違いの大きさ', b.x0 - as * 0.4, b.yT - as * 1.1, {
      size: as, align: 'left', color: C.light, alpha: a, maxWidth: W * 0.34
    });

    lmsCaption(narrow ? ['行き先を調べる極限の考え方が', 'AIの安定を見極める']
      : ['間違いが減って落ち着くか、暴走するか。行き先を調べる極限の考え方で見極める'], a * 0.9);
  }

  function lms4Draw(a) {
    if (a <= 0.01) return;
    var step = S.lms4Step | 0;
    var p = S.lms4P || 0;
    if (step === 0) lms4CalcDraw(a, p);
    else lms4AiDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 5：まとめ                                                     */
  /* ================================================================== */
  function lms5Enter(step) {
    lmsEnter(5);
    lms5Reset();
    S.lms5Step = step;
    S.lms5P = 0;
  }
  function lms5Tick(step, ms) {
    S.lms5Step = step;
    S.lms5P = clamp(ms / (T5_DUR[step] || 9500), 0, 1);
  }

  /* まとめカードの小さな線画 */
  function lmsCardGlyph(kind, x, y, s, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = Math.max(1.1, 1.3 * fx());
    ctx.lineCap = 'round';
    var i, t, px, py;
    if (kind === 0) {
      /* お薬：階段状に上がって横ばい */
      ctx.beginPath();
      for (i = 0; i <= 8; i++) {
        px = x - s * 0.84 + (s * 1.68) * i / 8;
        py = y + s * 0.5 - s * Math.min(0.85, 0.13 * i);
        if (i === 0) ctx.moveTo(px, py);
        else {
          ctx.lineTo(px, y + s * 0.5 - s * Math.min(0.85, 0.13 * (i - 1)));
          ctx.lineTo(px, py);
        }
      }
      ctx.stroke();
    } else if (kind === 1) {
      /* 円周率・CG：円と内接多角形 */
      ctx.beginPath();
      ctx.arc(x, y, s * 0.66, 0, LMS_TAU);
      ctx.stroke();
      ctx.beginPath();
      var n = 6;
      for (i = 0; i <= n; i++) {
        t = -Math.PI / 2 + i * LMS_TAU / n;
        px = x + Math.cos(t) * s * 0.66;
        py = y + Math.sin(t) * s * 0.66;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = C.verm;
      ctx.stroke();
    } else {
      /* 微分積分・AI：曲線と短冊 */
      for (i = 0; i < 4; i++) {
        px = x - s * 0.80 + i * s * 0.42;
        ctx.strokeStyle = C.indigo;
        ctx.strokeRect(px, y + s * 0.18, s * 0.34, s * 0.34);
      }
      ctx.strokeStyle = C.verm;
      ctx.beginPath();
      for (i = 0; i <= 20; i++) {
        t = i / 20;
        px = x - s * 0.84 + t * s * 1.68;
        py = y - s * 0.05 - Math.sin(t * Math.PI) * s * 0.55;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  function lmsCard(x, y, w, h, title, sub, kind, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = 'rgba(34,34,34,0.26)';
    ctx.lineWidth = Math.max(1, 1.1 * fx());
    roundRectPath(x, y, w, h, Math.min(10, w * 0.06));
    ctx.stroke();
    ctx.restore();
    var gs = Math.min(w, h) * 0.20;
    lmsCardGlyph(kind, x + w * 0.17, y + h * 0.40, gs, alpha);
    var tsz = Math.max(13, Math.min(lmsTitle(), w * 0.16));
    text(title, x + w * 0.32, y + h * 0.36, {
      size: tsz, weight: 700, align: 'left', alpha: alpha, maxWidth: w * 0.64
    });
    text(sub, x + w * 0.32, y + h * 0.68, {
      size: lmsNote(), align: 'left', alpha: alpha * 0.9, color: C.light, maxWidth: w * 0.64
    });
  }

  function lms5RecapDraw(a, p) {
    var narrow = W < 620;
    var hb = lmsHeading('3つの場面、1つの道具', a * 0.95, H * 0.06);
    var i;
    var titles = ['お薬の上限', '円周率・CG', '微分積分・AI'];
    var subs = ['くり返して落ち着く', '細かくして近づく', '土台を支える'];
    if (narrow) {
      var cw = W * 0.86, chh = H * 0.145, gap = H * 0.026;
      var y0 = Math.max(hb + H * 0.04, H * 0.26);
      for (i = 0; i < 3; i++) {
        lmsCard(W * 0.07, y0 + i * (chh + gap), cw, chh, titles[i], subs[i], i,
          a * lmsCue(p, 0.12 + i * 0.18, 0.36 + i * 0.18));
      }
    } else {
      var gapX = W * 0.018;
      var cardW = (W * 0.88 - gapX * 2) / 3;
      var cardH = H * 0.36;
      var cy0 = Math.max(hb + H * 0.04, H * 0.30);
      for (i = 0; i < 3; i++) {
        lmsCard(W * 0.06 + i * (cardW + gapX), cy0, cardW, cardH, titles[i], subs[i], i,
          a * lmsCue(p, 0.12 + i * 0.18, 0.36 + i * 0.18));
      }
    }
    lmsCaption(['お薬の上限も、円周率やなめらかなCGも、微分積分やAIの安定も'],
      a * lmsCue(p, 0.5, 0.85) * 0.92);
  }

  function lms5CloseDraw(a, p) {
    var as = lmsAs(), f = fx(), narrow = W < 620;
    var hb = lmsHeading('くり返した先のゴールを見極める道具', a * 0.95, H * 0.07);
    var cx = W * 0.5;
    var cy = Math.max(hb + H * 0.06, H * 0.26) + H * 0.14;
    var R = Math.min(W * 0.16, H * 0.18);
    var rev = lmsCue(p, 0.05, 0.9);
    var turns = 3.2, N = 80, i, t, ang, rr, px, py, pts = [];

    for (i = 0; i <= N; i++) {
      t = i / N * rev;
      ang = t * turns * LMS_TAU;
      rr = R * (1 - 0.82 * t);
      px = cx + Math.cos(ang) * rr;
      py = cy + Math.sin(ang) * rr;
      pts.push([px, py]);
    }
    if (pts.length >= 2) {
      inkPts(pts, { color: C.indigo, width: Math.max(1.6, 2.0 * f), jitter: 0.18, seed: 951, alpha: a });
    }
    lmsDot(cx, cy, Math.max(2.6, 3.2 * f), C.verm, a);
    text('行き先', cx, cy - R - as * 1.6, {
      size: as, weight: 700, color: C.verm, alpha: a, maxWidth: W * 0.4
    });

    var ty = cy + R + H * 0.10;
    text(narrow ? '極限 ＝ くり返した先の' : '極限 ＝ くり返した先のゴールを見極める道具',
      W * 0.5, ty, {
        size: Math.max(16, 15 * f), weight: 700, alpha: a * 0.95, maxWidth: W * 0.94
      });
    if (narrow) {
      text('ゴールを見極める道具', W * 0.5, ty + Math.max(16, 15 * f) * 1.5, {
        size: Math.max(16, 15 * f), weight: 700, alpha: a * 0.95, maxWidth: W * 0.94
      });
    }
    lmsCaption(narrow ? ['詳しい計算は、これから学べば大丈夫']
      : ['詳しい計算の仕方は、これから学べば大丈夫'], a * 0.9);
  }

  function lms5Draw(a) {
    if (a <= 0.01) return;
    var step = S.lms5Step | 0;
    var p = S.lms5P || 0;
    if (step === 0) lms5RecapDraw(a, p);
    else lms5CloseDraw(a, p);
  }

  /* ================================================================== */
  /* 体験（lms_keep / lms_sides）の状態とプロンプト                        */
  /* ================================================================== */
  function lmsSetKeep(v) {
    S.lmsKeep = clamp(Math.round(v / 5) * 5, 20, 80) / 100;
    if (nValue) nValue.textContent = String(Math.round(S.lmsKeep * 100));
  }
  function lmsSetSides(v) {
    S.lmsSides = clamp(Math.round(v), 3, 64);
    if (nValue) nValue.textContent = String(S.lmsSides);
  }

  function lmsKeepText() {
    return '残存率 ' + Math.round(S.lmsKeep * 100) + '% ／ 上限 ' +
      Math.round(lms2Limit(S.lmsKeep)) + ' mg';
  }
  function lmsSidesText() {
    var n = S.lmsSides | 0;
    var pi = lmsPiApprox(n);
    return '辺の数 ' + n + ' ／ 円周率 ' + pi.toFixed(3) +
      ' ／ 差 ' + Math.abs(Math.PI - pi).toFixed(3);
  }

  function lmsPromptText() {
    var k = promptKind();
    if (k === 'lms_keep') return lmsKeepText();
    if (k === 'lms_sides') return lmsSidesText();
    return '';
  }

  function lmsSyncReadout() {
    if (!readoutEl) return;
    var want = lmsPromptText();
    if (!want) return;
    if (readoutEl.textContent !== want) readoutEl.textContent = want;
  }

  var LMS_PROMPTS = {
    lms_keep: {
      title: '残存率を動かして、上限の変わり方を見よう',
      hint: 'スライダー（または ← → キー）で残存率を変えると、薬の量の上限が変わります。残存率が上がるほど、上限は急に高くなります。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: '残存率（%）',
        min: 20, max: 80, step: 5,
        get: function () { return Math.round(S.lmsKeep * 100); },
        set: function (v) { lmsSetKeep(v); lmsSyncReadout(); },
        format: function (v) { return String(Math.round(v)); },
        valueText: function () { return lmsKeepText(); }
      },
      onShow: function () {
        if (nValue) nValue.textContent = String(Math.round(S.lmsKeep * 100));
      },
      readout: function () { lmsSyncReadout(); }
    },
    lms_sides: {
      title: '辺の数を動かして、円への近づき方を見よう',
      hint: 'スライダー（または ← → キー）で辺の数を増やすと、多角形が円に近づき、円周率の近似値と実際との差が小さくなります。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: '辺の数 n',
        min: 3, max: 64, step: 1,
        get: function () { return S.lmsSides | 0; },
        set: function (v) { lmsSetSides(v); lmsSyncReadout(); },
        format: function (v) { return String(Math.round(v)); },
        valueText: function () { return lmsSidesText(); }
      },
      onShow: function () {
        if (nValue) nValue.textContent = String(S.lmsSides | 0);
      },
      readout: function () { lmsSyncReadout(); }
    }
  };

  /* ================================================================== */
  /* 13ステップ                                                          */
  /* ================================================================== */
  var STEPS_LIMIT_STD = [
    /* ---- Scene 1：極限ってざっくり何？ ---- */
    {
      id: 'lms1-def', unit: 'limit_std', scene: 1, dur: 10000, voiceAt: 0.25,
      speech: '極限は、ざっくり言うと「同じ操作をずっとくり返したとき、ある決まった値に落ち着くのか、あふれ出すのか」を見極めるための道具です。',
      enter: function () { lms1Enter(0); },
      tick: function (p, ms) { lms1Tick(0, ms); }
    },
    {
      id: 'lms1-div', unit: 'limit_std', scene: 1, dur: 10000, voiceAt: 0.25,
      speech: '半分ずつ足し続ければ永遠に枠を超えず「一」へ近づきますが、毎回同じ数を足し続けると上限なくあふれ出します。この「落ち着くか、あふれ出すか」の判定が極限の役割です。',
      enter: function () { lms1Enter(1); },
      tick: function (p, ms) { lms1Tick(1, ms); }
    },
    {
      id: 'lms1-bridge', unit: 'limit_std', scene: 1, dur: 7500, voiceAt: 0.25,
      speech: '難しい記号の計算は知らなくて大丈夫。「どこまでも続けたときの行き先を知る道具」とだけ知っていれば、世の中の使い道が見えてきます。',
      enter: function () { lms1Enter(2); },
      tick: function (p, ms) { lms1Tick(2, ms); }
    },
    /* ---- Scene 2：お薬の安全な量と間隔を決める ---- */
    {
      id: 'lms2-med', unit: 'limit_std', scene: 2, dur: 12000, voiceAt: 0.25,
      speech: '毎日百ミリグラムのお薬を飲むとしましょう。一日たつと体から半分が抜け、半分だけが残ります。最初は百、百五十、百七十五と少しずつ増えますが、二百ミリグラムまで溜まると、一日で抜ける半分、つまり百ミリグラムと毎日飲む量がちょうど同じになり、それ以上は増えないんです。',
      enter: function () { lms2Enter(0); },
      tick: function (p, ms) { lms2Tick(0, ms); }
    },
    {
      id: 'lms2-play', unit: 'limit_std', scene: 2, dur: 7000, voiceAt: 0.25,
      interactive: true, interactiveKind: 'lms_keep',
      speech: '体に残る割合を動かして、お薬の量の上限がどれくらい変わるか確かめてみましょう。',
      enter: function () { lms2Enter(1); },
      tick: function (p, ms) { lms2Tick(1, ms); }
    },
    {
      id: 'lms2-safe', unit: 'limit_std', scene: 2, dur: 9000, voiceAt: 0.25,
      speech: '効き目があり、しかも副作用が出ない安全な範囲に上限が収まるよう、私たちが飲むお薬の量や間隔は、この極限の計算で決められているんです。',
      enter: function () { lms2Enter(2); },
      tick: function (p, ms) { lms2Tick(2, ms); }
    },
    /* ---- Scene 3：まっすぐな線で、曲がったものの正体を知る ---- */
    {
      id: 'lms3-arch', unit: 'limit_std', scene: 3, dur: 10000, voiceAt: 0.25,
      speech: '曲がった円の長さを正確に測るのは大変です。そこで円の中にまっすぐな辺の正多角形を描き、辺の数をどんどん増やしていくと、角張った形が円に近づき、円周率三・一四の正体が見えてきます。',
      enter: function () { lms3Enter(0); },
      tick: function (p, ms) { lms3Tick(0, ms); }
    },
    {
      id: 'lms3-play', unit: 'limit_std', scene: 3, dur: 7000, voiceAt: 0.25,
      interactive: true, interactiveKind: 'lms_sides',
      speech: '辺の数のスライダーを動かして、多角形が円に近づく様子と円周率の行き先を確かめてみましょう。',
      enter: function () { lms3Enter(1); },
      tick: function (p, ms) { lms3Tick(1, ms); }
    },
    {
      id: 'lms3-cg', unit: 'limit_std', scene: 3, dur: 9000, voiceAt: 0.25,
      speech: '3D映画やゲームのなめらかな曲面も、じつは細かい三角形をたくさん並べて極限のように近づけて作られています。曲がった世界をまっすぐなパーツで再現する技なんです。',
      enter: function () { lms3Enter(2); },
      tick: function (p, ms) { lms3Tick(2, ms); }
    },
    /* ---- Scene 4：微分・積分やAIの学習を支える土台 ---- */
    {
      id: 'lms4-calc', unit: 'limit_std', scene: 4, dur: 10500, voiceAt: 0.25,
      speech: '実は高校数学の主役である微分と積分も、極限が土台です。区間を限りなく縮めて一瞬の傾きを読むのが微分、細い短冊を限りなく細かくして足すのが積分なんです。',
      enter: function () { lms4Enter(0); },
      tick: function (p, ms) { lms4Tick(0, ms); }
    },
    {
      id: 'lms4-ai', unit: 'limit_std', scene: 4, dur: 11500, voiceAt: 0.25,
      speech: 'さらにAIの学習でも、間違いを減らすために一歩ずつ設定を直していきます。このとき一歩を大きくしすぎると谷底を行き過ぎて逆に暴走してしまいます。ちゃんと正しい答えへ落ち着く一歩の大きさを決めるのに、行き先を見極める極限の考え方が欠かせないんです。',
      enter: function () { lms4Enter(1); },
      tick: function (p, ms) { lms4Tick(1, ms); }
    },
    /* ---- Scene 5：まとめ ---- */
    {
      id: 'lms5-recap', unit: 'limit_std', scene: 5, dur: 9500, voiceAt: 0.25,
      speech: 'お薬の安全な上限も、円周率やなめらかなCGも、微分積分やAIの安定も。すべて「くり返した先のゴール」を見極める極限の力でした。',
      enter: function () { lms5Enter(0); },
      tick: function (p, ms) { lms5Tick(0, ms); }
    },
    {
      id: 'lms5-close', unit: 'limit_std', scene: 5, dur: 7500, voiceAt: 0.25,
      speech: '詳しい計算の仕方はこれから学べば大丈夫。極限は、果てしなく続けた先の本当の姿を見抜くための道具です。',
      enter: function () { lms5Enter(1); },
      tick: function (p, ms) { lms5Tick(1, ms); }
    }
  ];

  /* ================================================================== */
  /* 高校数学メモ（シーンごとに平易なひとこと）                            */
  /* ================================================================== */
  var LMS_MATH_NOTES = {
    1: {
      title: '収束と発散',
      eqs: '1/2 + 1/4 + 1/8 + … = 1（収束）\n0.5 + 0.5 + 0.5 + … = ∞（発散）\nlim(n→∞) aₙ が有限なら収束',
      body: '足し続けた合計がある値に近づくことを収束、限りなく大きくなることを発散といいます。'
    },
    2: {
      title: '等比数列の和と上限',
      eqs: '毎日の量 A と 残存率 r で\n上限 = A / (1 − r)\n（A = 100mg、r = 1/2 なら 200mg）',
      body: '飲む量と抜ける量がつり合うところが上限です。残存率が1に近いほど上限は高くなります。'
    },
    3: {
      title: '正多角形による円周率',
      eqs: '半径 R の正 n 角形の周 = 2nR sin(π/n)\nπ ≈ n·sin(π/n)（R = 1/2）\nn → ∞ で π に近づく',
      body: 'まっすぐな辺を増やしていくと、角張った図形が円に近づき、円周率が求まります。'
    },
    4: {
      title: '微分・積分と極限',
      eqs: '微分：f′(x) = lim(h→0) (f(x+h) − f(x)) / h\n積分：∫f(x)dx = lim(n→∞) Σ f(xᵢ)Δx',
      body: '間隔 h や短冊の幅 Δx を限りなく0に近づける操作が、微分と積分の土台になっています。'
    },
    5: {
      title: '極限は「行き先」を見る道具',
      eqs: 'lim(aₙ) が有限値 → 落ち着く\nlim(aₙ) = ±∞ → あふれ出す\nlim f(x) で曲線や面積をとらえる',
      body: 'くり返した先がどこへ向かうかを見極めるのが極限。数学の多くの道具を支える土台です。'
    }
  };

  /* ================================================================== */
  /* ミッション（体験のお題）                                             */
  /* ================================================================== */
  var LMS_MISSION_GOALS = {
    lms_keep: {
      goal: 'お題：薬の量の上限が 180〜220mg に収まる残存率を探そう',
      clearText: 'クリア！残存率 45〜55% あたりで、上限が 200mg 前後に落ち着いた！',
      check: function () {
        var lim = lms2Limit(S.lmsKeep);
        return lim >= 180 && lim <= 220;
      }
    },
    lms_sides: {
      goal: 'お題：辺の数を増やして、円周率の近似を 3.14 に近づけよう（誤差 0.02 以内）',
      clearText: 'クリア！辺を増やすほど角がとれて、円周率 3.14 に近づいた！',
      check: function () {
        return Math.abs(Math.PI - lmsPiApprox(S.lmsSides | 0)) <= 0.02;
      }
    }
  };

  /* ================================================================== */
  /* 登録                                                                */
  /* ================================================================== */
  lmsResetAll();

  registerExternalUnit({
    key: 'limit_std',
    order: 7,
    hiddenCard: true,
    title: '極限 — くり返した「最終的な行き先」を見極める道具',
    short: '極限',
    sub: '— ある値に落ち着くか、あふれ出すかを知る',
    sceneTitles: {
      1: '極限ってざっくり何？',
      2: 'お薬の安全な量と間隔を決める',
      3: 'まっすぐな線で、曲がったものの正体を知る',
      4: '微分・積分やAIの学習を支える土台',
      5: 'まとめ：無限の先のゴールを見極める'
    },
    total: 5,
    endTitle: 'くり返した先のゴールを見極める',
    endText: 'お薬の安全な上限も、円周率やなめらかなCGも、微分積分やAIの安定も。すべて「くり返した先のゴール」を見極める極限の力でした。',
    canvasLabel: '紙に描いた手描き風のアニメーション。正方形を半分ずつ塗る図、収束と発散の対比、体内の薬の量が上限へ落ち着く階段グラフ、円に近づく正多角形と円周率、細かくなるメッシュの球、接線へ縮む微分と細かくなる積分の短冊、落ち着く軌道と暴走する軌道、まとめの3枚のカードを5つのシーンで表示します。',
    /* 厳密版（limit）の事例図鑑アイコンをそのまま使う。未登録なら null */
    exGlyph: function (a, b, c, d, e) {
      return UNITS.limit && UNITS.limit.exGlyph ? UNITS.limit.exGlyph(a, b, c, d, e) : null;
    },
    steps: STEPS_LIMIT_STD,
    audioMs: STD_AUDIO_MS,
    prompts: LMS_PROMPTS,
    mathNotes: LMS_MATH_NOTES,
    missionGoals: LMS_MISSION_GOALS,
    draw: function () {
      if (S.lms1A > 0.01) lms1Draw(S.lms1A);
      if (S.lms2A > 0.01) lms2Draw(S.lms2A);
      if (S.lms3A > 0.01) lms3Draw(S.lms3A);
      if (S.lms4A > 0.01) lms4Draw(S.lms4A);
      if (S.lms5A > 0.01) lms5Draw(S.lms5A);
    },
    resetState: function () { lmsResetAll(); },
    resetStep: function (st) { lmsResetStep(st); },
    alphas: [
      ['lms1A', 'lms1AT'], ['lms2A', 'lms2AT'], ['lms3A', 'lms3AT'],
      ['lms4A', 'lms4AT'], ['lms5A', 'lms5AT']
    ]
  });
}());
