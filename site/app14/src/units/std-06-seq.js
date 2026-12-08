/* ================================================================== */
/* 単元6（標準版）「数列 — 「前の結果から次の一歩」で未来をたどる道具」   */
/*   src/units/std-06-seq.js                                          */
/*   厳密版 seq.js とは完全に分離したキー・状態・プロンプトを使う。        */
/*   （key: seq_std / S.sqs* / ステップID sqs1-*〜sqs5-* /              */
/*     プロンプト sqs_rate / アルファ S.sqs1A〜S.sqs5A）                */
/*   build.mjs が template.html の IIFE 内（registerExternalUnit の位置） */
/*   へ結合する独立した断片。外側とは registerExternalUnit だけでつながる。 */
/* ================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------ */
  /* 音声の実測長（build 時に自動で埋まる。空なら dur だけで進行する）     */
  /* ------------------------------------------------------------------ */
  var STD_AUDIO_MS = {
    /*__AUTO_AUDIO_MS__*/
    'sqs1-def': 8916,
    'sqs1-fibo': 16020,
    'sqs1-bridge': 11196,
    'sqs2-piano': 17730,
    'sqs2-guitar': 11532,
    'sqs2-ratio': 10236,
    'sqs3-save': 14364,
    'sqs3-play': 6780,
    'sqs3-loan': 11844,
    'sqs4-weather': 21960,
    'sqs4-ai': 17172,
    'sqs5-recap': 11340,
    'sqs5-close': 8268,
  };

  /* 各ステップの設計尺（tick の進み具合を ms から決める） */
  var SQ1_DUR = [10000, 10500, 8000];
  var SQ2_DUR = [10000, 10000, 8000];
  var SQ3_DUR = [10000, 7000, 10000];
  var SQ4_DUR = [10000, 9500];
  var SQ5_DUR = [9500, 7500];

  /* 貯金モデル（万円）とローン模型（万円） */
  var SQS_DEPOSIT = 10;          /* 毎年 10 万円 */
  var SQS_YEARS = 20;            /* 20 年 */
  var SQS_LOAN = 1000;           /* 借入 1000 万円 */
  var SQS_LOAN_YEARS = 15;       /* 15 年で完済 */
  var SQS_LOAN_RATE = 0.03;      /* 年利 3% */

  /* ピアノの半音の周波数比（2 の 12 乗根）と、最初の音 */
  var SQS_HALF = Math.pow(2, 1 / 12);   /* ≒ 1.0595 */
  var SQS_A4 = 261.63;

  /* フィボナッチの正方形タイル（数学座標・1マス=1）と各タイルの弧の中心 */
  var SQS_FIB = [
    { x: 0, y: 0, s: 1, cx: 0, cy: 0, a0: 0 },
    { x: 1, y: 0, s: 1, cx: 1, cy: 1, a0: -90 },
    { x: 0, y: 1, s: 2, cx: 0, cy: 1, a0: 0 },
    { x: -3, y: 0, s: 3, cx: 0, cy: 0, a0: 90 },
    { x: -3, y: -5, s: 5, cx: 2, cy: 0, a0: 180 },
    { x: 2, y: -5, s: 8, cx: 2, cy: 3, a0: -90 }
  ];

  /* ------------------------------------------------------------------ */
  /* 小道具（文字サイズは 1280 で 軸11px・数値14px・見出し16px を下限に）  */
  /* ------------------------------------------------------------------ */
  function sqsAs() { return fsAxis(); }
  function sqsNote() { return fsNote(); }
  function sqsVal() { return fsValue(); }
  function sqsTitle() { return fsTitle(); }
  function sqsLW() { return Math.max(1.3, 1.45 * fx()); }
  function sqsCue(p, a, b) { return clamp((p - a) / ((b - a) || 1), 0, 1); }
  function sqsFmt(v, n) { return v.toFixed(n == null ? 1 : n); }

  /* 3桁区切り */
  function sqsNum(n) {
    var s = String(Math.round(n)), out = '', c = 0, i;
    for (i = s.length - 1; i >= 0; i--) {
      out = s.charAt(i) + out;
      c++;
      if (c % 3 === 0 && i > 0) out = ',' + out;
    }
    return out;
  }

  /* 点 */
  function sqsDot(x, y, r, color, a) {
    if (a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, Math.max(1.2, r), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  /* 折れ線（手描き風） */
  function sqsPoly(pts, color, width, alpha, seed, dash) {
    if (!pts || pts.length < 2 || alpha <= 0.01) return;
    inkPts(pts, {
      color: color || C.verm, width: width == null ? sqsLW() : width,
      jitter: 0.2, seed: seed || 11, alpha: alpha, dash: dash
    });
  }

  /* 折れ線の部分表示（0..1） */
  function sqsPartial(pts, frac) {
    var f = clamp(frac, 0, 1);
    if (f >= 1) return pts;
    if (f <= 0) return [];
    var last = pts.length - 1;
    var fIdx = f * last;
    var i = Math.floor(fIdx);
    var out = pts.slice(0, i + 1);
    if (i < last) {
      var t = fIdx - i;
      out.push([lerp(pts[i][0], pts[i + 1][0], t), lerp(pts[i][1], pts[i + 1][1], t)]);
    }
    return out;
  }

  /* 見出し（狭幅では「＝」の位置で2行に分ける） */
  function sqsHeading(txt, alpha, yTop) {
    var str = String(txt);
    var s = sqsTitle();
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
  function sqsTopStrip(lines, alpha, yTop) {
    if (alpha <= 0.01) return;
    var y = yTop == null ? H * 0.075 : yTop;
    for (var i = 0; i < lines.length; i++) {
      var str = String(lines[i]);
      var s = (i === 0 && str.length <= 34) ? sqsVal() : sqsNote();
      text(str, W / 2, y, {
        size: s, weight: i === 0 ? 700 : 600, alpha: alpha,
        color: i === 0 ? C.ink : C.light, maxWidth: W * 0.94
      });
      y += s * 1.65;
    }
  }

  /* 下部キャプション */
  function sqsCaption(lines, alpha, color) {
    if (alpha <= 0.01) return;
    var s = sqsNote();
    var y = H * (W < 620 ? 0.93 : 0.92) - (lines.length - 1) * s * 1.45;
    for (var i = 0; i < lines.length; i++) {
      text(lines[i], W / 2, y + i * s * 1.45, {
        size: s, alpha: alpha, color: color || C.ink, maxWidth: W * 0.94
      });
    }
  }

  /* 座標変換つきの箱 */
  function sqsBox(xmin, xmax, ymin, ymax, bx, by, bw, bh) {
    var sx = bw / ((xmax - xmin) || 1);
    var sy = bh / ((ymax - ymin) || 1);
    return {
      X: function (x) { return bx + (x - xmin) * sx; },
      Y: function (y) { return by + bh - (y - ymin) * sy; },
      x0: bx, y0: by, w: bw, h: bh
    };
  }

  /* 角丸の枠 */
  function sqsFrame(x, y, w, h, alpha, radius) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = 'rgba(34,34,34,0.30)';
    ctx.lineWidth = Math.max(1, 1.1 * fx());
    roundRectPath(x, y, w, h, radius == null ? Math.min(10, w * 0.06) : radius);
    ctx.stroke();
    ctx.restore();
  }

  /* ------------------------------------------------------------------ */
  /* 数値モデル                                                          */
  /* ------------------------------------------------------------------ */
  /* 毎年 10 万円を積み立てたときの年ごとの残高（円満・単位は万円） */
  function sqsSavePath(rate) {
    var arr = [0], bal = 0, i;
    for (i = 0; i < SQS_YEARS; i++) {
      bal = bal * (1 + rate) + SQS_DEPOSIT;
      arr.push(bal);
    }
    return arr;
  }

  /* 元利均等返済の残高推移（万円） */
  function sqsLoanPath() {
    var r = SQS_LOAN_RATE, n = SQS_LOAN_YEARS;
    var pay = SQS_LOAN * r / (1 - Math.pow(1 + r, -n));
    var bal = SQS_LOAN, arr = [bal], i;
    for (i = 0; i < n; i++) {
      bal = bal * (1 + r) - pay;
      arr.push(Math.max(0, bal));
    }
    return { arr: arr, pay: pay };
  }

  /* ================================================================== */
  /* 状態（sqs 接頭辞だけを触る）                                         */
  /* ================================================================== */
  function sqs1Reset() { S.sqs1Step = 0; S.sqs1P = 0; }
  function sqs2Reset() { S.sqs2Step = 0; S.sqs2P = 0; }
  function sqs3Reset() { S.sqs3Step = 0; S.sqs3P = 0; }
  function sqs4Reset() { S.sqs4Step = 0; S.sqs4P = 0; }
  function sqs5Reset() { S.sqs5Step = 0; S.sqs5P = 0; }

  function sqsResetAll() {
    var i;
    for (i = 1; i <= 5; i++) { S['sqs' + i + 'A'] = 0; S['sqs' + i + 'AT'] = 0; }
    S.sqs3Rate = 4;
    sqs1Reset();
    sqs2Reset();
    sqs3Reset();
    sqs4Reset();
    sqs5Reset();
  }

  /* 厳密版（seq.js）のシーン別アルファを落とす（切替時の残像防止） */
  function sqsKillStrict() {
    var i;
    for (i = 1; i <= 6; i++) { S['sq' + i + 'AT'] = 0; S['sq' + i + 'A'] = 0; }
    S.sqScene = 0;
  }

  /* ステップ移動時：自単元のシーンだけを立て、厳密版の残像を落とす */
  function sqsResetStep(st) {
    var n = st ? st.scene : 0, i;
    for (i = 1; i <= 5; i++) S['sqs' + i + 'AT'] = (n === i) ? 1 : 0;
    sqs1Reset();
    sqs2Reset();
    sqs3Reset();
    sqs4Reset();
    sqs5Reset();
    sqsKillStrict();
  }

  function sqsEnter(n) {
    var i;
    for (i = 1; i <= 5; i++) S['sqs' + i + 'AT'] = (n === i) ? 1 : 0;
  }

  /* ================================================================== */
  /* Scene 1：数列ってざっくり何？                                        */
  /* ================================================================== */
  function sqs1Enter(step) {
    sqsEnter(1);
    sqs1Reset();
    S.sqs1Step = step;
    S.sqs1P = 0;
  }
  function sqs1Tick(step, ms) {
    S.sqs1Step = step;
    S.sqs1P = clamp(ms / (SQ1_DUR[step] || 9500), 0, 1);
  }

  /* 1-1：数の鎖（前の結果から次の一歩） */
  function sqs1DefDraw(a, p) {
    var narrow = W < 620;
    var as = sqsAs(), ns = sqsVal(), f = fx();
    var hb = sqsHeading('数列 ＝ 前の結果から次の一歩を決めるルール', a * 0.95, H * 0.05);
    var vals = [2, 5, 8, 11, 14, 17];
    var labs = ['1歩目', '2歩目', '3歩目', '4歩目', '5歩目', '6歩目'];
    var rev = easeOutCubic(sqsCue(p, 0.04, 0.90));
    var shown = 1 + (vals.length - 1) * rev;
    var i;

    sqsTopStrip(['次の値 ＝ 今の値 ＋ 3'], a * sqsCue(p, 0.0, 0.18),
      Math.max(hb + sqsVal() * 0.35, H * 0.165));

    if (narrow) {
      var cx = W * 0.40;
      var y0 = H * 0.32, y1 = H * 0.76;
      var r = Math.min(W * 0.075, H * 0.042);
      sqsPoly([[cx, y0 - r * 1.4], [cx, y1 + r * 1.4]],
        C.ink, 1, a * 0.18, 61, [4, 6]);
      for (i = 0; i < vals.length; i++) {
        var yy = lerp(y0, y1, i / (vals.length - 1));
        var g = clamp(shown - i, 0, 1);
        if (g <= 0.01) continue;
        sqsDot(cx, yy, r, C.cream, a * g);
        ctx.save();
        ctx.globalAlpha = a * g;
        ctx.strokeStyle = C.ink;
        ctx.lineWidth = Math.max(1.4, 1.8 * f);
        ctx.beginPath();
        ctx.arc(cx, yy, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        text(String(vals[i]), cx, yy + 1, {
          size: ns, weight: 700, alpha: a * g, maxWidth: r * 1.8
        });
        text(labs[i], cx + r + as * 0.8, yy, {
          size: as, align: 'left', color: C.light, alpha: a * g, maxWidth: W * 0.3
        });
        if (i > 0) {
          var gr = clamp(shown - (i - 0.5), 0, 1);
          if (gr > 0.01) {
            var my = (yy + lerp(y0, y1, (i - 1) / (vals.length - 1))) / 2;
            lineWithArrow(cx + r * 0.9, my + r * 0.5, cx + r * 0.9, my - r * 0.5,
              C.verm, Math.max(1.3, 1.6 * f), a * gr);
            text('＋3', cx + r * 1.02, my, {
              size: as, align: 'left', color: C.verm, weight: 700, alpha: a * gr,
              maxWidth: W * 0.2
            });
          }
        }
      }
    } else {
      var x0 = W * 0.09, x1 = W * 0.91;
      var cy = H * 0.50;
      var rr = Math.min(W * 0.030, H * 0.044);
      sqsPoly([[x0, cy], [x1, cy]], C.ink, 1, a * 0.16, 62, [4, 6]);
      for (i = 0; i < vals.length; i++) {
        var xx = lerp(x0, x1, i / (vals.length - 1));
        var gg = clamp(shown - i, 0, 1);
        if (gg <= 0.01) continue;
        sqsDot(xx, cy, rr, C.cream, a * gg);
        ctx.save();
        ctx.globalAlpha = a * gg;
        ctx.strokeStyle = C.ink;
        ctx.lineWidth = Math.max(1.4, 1.8 * f);
        ctx.beginPath();
        ctx.arc(xx, cy, rr, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        text(String(vals[i]), xx, cy + 1, {
          size: ns, weight: 700, alpha: a * gg, maxWidth: rr * 1.8
        });
        text(labs[i], xx, cy + rr + as * 1.5, {
          size: as, color: C.light, alpha: a * gg, maxWidth: W * 0.18
        });
        if (i > 0) {
          var g2 = clamp(shown - (i - 0.5), 0, 1);
          if (g2 > 0.01) {
            var prevX = lerp(x0, x1, (i - 1) / (vals.length - 1));
            var mx = (xx + prevX) / 2;
            lineWithArrow(prevX + rr * 1.1, cy, xx - rr * 1.1, cy,
              C.verm, Math.max(1.3, 1.6 * f), a * g2);
            text('＋3', mx, cy - rr - as * 1.0, {
              size: as, color: C.verm, weight: 700, alpha: a * g2, maxWidth: W * 0.1
            });
          }
        }
      }
    }

    sqsCaption(narrow ? ['一歩目 → 二歩目 → 三歩目 …', 'と、鎖のようにつながっていく']
      : ['一歩目 → 二歩目 → 三歩目 …と、鎖のようにつながっていく'], a * 0.9);
  }

  /* 1-2：フィボナッチの正方形と渦 */
  function sqs1FiboDraw(a, p) {
    var narrow = W < 620;
    var f = fx(), as = sqsAs(), ns = sqsVal();
    var hb = sqsHeading('前の二つを足すだけで、自然の渦が現れる', a * 0.95, H * 0.05);
    var top = Math.max(hb + as * 0.6, H * 0.20);
    var bot = H * (narrow ? 0.78 : 0.80);
    var bx0 = W * 0.06, bx1 = W * 0.94;
    var areaW = bx1 - bx0, areaH = Math.max(H * 0.20, bot - top);
    var s = Math.min(areaW * 0.94 / 13.4, areaH * 0.96 / 8.4);
    var ccx = (bx0 + bx1) / 2;
    var ccy = top + areaH * 0.52;
    var rev = sqsCue(p, 0.03, 0.92) * 7;
    var i, k;

    function X(x) { return ccx + (x - 3.5) * s; }
    function Y(y) { return ccy - (y + 1) * s; }

    for (i = 0; i < SQS_FIB.length; i++) {
      var it = SQS_FIB[i];
      var vis = clamp(rev - i, 0, 1);
      if (vis <= 0.01) continue;
      var half = it.s * s * 0.5 * vis;
      var mx = X(it.x + it.s / 2), my = Y(it.y + it.s / 2);
      ctx.save();
      ctx.globalAlpha = a * (0.30 + 0.70 * vis);
      ctx.strokeStyle = 'rgba(34,34,34,.72)';
      ctx.lineWidth = Math.max(1, 1.15 * f);
      ctx.strokeRect(mx - half, my - half, half * 2, half * 2);
      ctx.restore();
      if (half * 2 > 18) {
        text(String(it.s), mx, my, {
          size: Math.max(as, Math.min(ns, half * 0.55)), weight: 700,
          alpha: a * vis * 0.9, maxWidth: half * 2 - 6
        });
      }
      /* 渦（各タイルの90度の円弧） */
      var ap = clamp((rev - (i + 0.35)) / 0.65, 0, 1);
      if (ap > 0.01) {
        var pts = [];
        for (k = 0; k <= 12; k++) {
          var ang = (it.a0 + 90 * ap * k / 12) * Math.PI / 180;
          pts.push([X(it.cx + it.s * Math.cos(ang)), Y(it.cy + it.s * Math.sin(ang))]);
        }
        sqsPoly(pts, C.verm, Math.max(1.6, 2.0 * f), a * 0.95, 300 + i);
      }
    }

    text('1 ＋ 1 ＝ 2 → 3 → 5 → 8', W * 0.5, bot + as * 1.4, {
      size: ns, weight: 700, alpha: a * sqsCue(p, 0.55, 0.92), maxWidth: W * 0.9
    });
    sqsCaption(narrow ? ['ひまわりの種や貝殻の渦と', '同じ形になる']
      : ['正方形を並べて弧を結ぶと、ひまわりの種や貝殻の渦と同じ形になる'], a * 0.9);
  }

  /* 1-3：橋渡し（身のまわりの使い道） */
  function sqsChip(cx, cy, label, alpha) {
    if (alpha <= 0.01) return;
    var u = clamp(W / 1000, 0.8, 1.4);
    var tw = Math.min(W * 0.30, (label.length * 13 + 26) * u);
    var th = Math.max(22, 30 * u);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = 'rgba(43,91,132,0.08)';
    roundRectPath(cx - tw / 2, cy - th / 2, tw, th, th * 0.34);
    ctx.fill();
    ctx.strokeStyle = 'rgba(43,91,132,0.42)';
    ctx.lineWidth = Math.max(1, 1.1 * fx());
    ctx.stroke();
    ctx.restore();
    text(label, cx, cy + 1, {
      size: sqsNote(), weight: 700, color: C.indigo, alpha: alpha, maxWidth: tw - 8
    });
  }

  function sqs1BridgeDraw(a, p) {
    var narrow = W < 620;
    var f = fx(), as = sqsAs(), ns = sqsVal();
    var hb = sqsHeading('「いまの値」から「次の一歩」が決まる', a * 0.95, H * 0.06);
    var cy = narrow ? H * 0.36 : H * 0.42;
    var cw = narrow ? W * 0.80 : W * 0.50;
    var chh = narrow ? H * 0.13 : H * 0.15;
    var cx = W * 0.5;
    sqsFrame(cx - cw / 2, cy - chh / 2, cw, chh, a * 0.9, 10);
    text('いまの値', cx - cw * 0.28, cy, {
      size: ns, weight: 700, alpha: a, maxWidth: cw * 0.32
    });
    lineWithArrow(cx - cw * 0.10, cy, cx + cw * 0.10, cy, C.verm,
      Math.max(1.6, 2.0 * f), a * 0.95);
    text('次の一歩', cx + cw * 0.28, cy, {
      size: ns, weight: 700, color: C.verm, alpha: a, maxWidth: cw * 0.36
    });

    var items = ['自然の渦', '楽器の音階', '貯金・ローン', '天気予報', '生成AI'];
    var pos = narrow
      ? [[W * 0.5, H * 0.53], [W * 0.5, H * 0.62], [W * 0.5, H * 0.71],
        [W * 0.5, H * 0.80], [W * 0.5, H * 0.89]]
      : [[W * 0.17, H * 0.30], [W * 0.83, H * 0.30], [W * 0.17, H * 0.60],
        [W * 0.83, H * 0.60], [W * 0.50, H * 0.70]];
    for (var i = 0; i < items.length; i++) {
      var al = a * sqsCue(p, 0.10 + i * 0.10, 0.30 + i * 0.10);
      if (al <= 0.01) continue;
      if (!narrow) {
        sqsPoly([[pos[i][0], pos[i][1]], [cx + (pos[i][0] < cx ? -1 : 1) * cw * 0.42,
          cy + (pos[i][1] < cy ? -1 : 1) * chh * 0.35]],
          C.light, 1, al * 0.55, 70 + i, [3, 5]);
      }
      sqsChip(pos[i][0], pos[i][1], items[i], al);
    }

    if (narrow) {
      sqsTopStrip(['どの場面も、同じ「一歩のルール」'], a * sqsCue(p, 0.4, 0.8),
        Math.max(hb + as * 0.4, H * 0.19));
    } else {
      sqsCaption(['自然も、楽器も、お金も、予報も、AIも。「次の一歩」のルールで動いている'],
        a * sqsCue(p, 0.45, 0.85) * 0.9);
    }
    if (f < 0) return;
  }

  function sqs1Draw(a) {
    if (a <= 0.01) return;
    var step = S.sqs1Step | 0;
    var p = S.sqs1P || 0;
    if (step === 0) sqs1DefDraw(a, p);
    else if (step === 1) sqs1FiboDraw(a, p);
    else sqs1BridgeDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 2：自然の渦と、楽器の音階をつくるルール                        */
  /* ================================================================== */
  function sqs2Enter(step) {
    sqsEnter(2);
    sqs2Reset();
    S.sqs2Step = step;
    S.sqs2P = 0;
  }
  function sqs2Tick(step, ms) {
    S.sqs2Step = step;
    S.sqs2P = clamp(ms / (SQ2_DUR[step] || 9500), 0, 1);
  }

  /* 2-1：ピアノの鍵盤と等比の周波数 */
  function sqs2PianoDraw(a, p) {
    var narrow = W < 620;
    var f = fx(), as = sqsAs(), ns = sqsVal();
    var hb = sqsHeading('ピアノは「同じ倍率」で音を並べる', a * 0.95, H * 0.05);
    var names = ['ド', 'レ', 'ミ', 'ファ', 'ソ', 'ラ', 'シ', 'ド'];
    var freqs = [], i;
    for (i = 0; i < 8; i++) freqs.push(SQS_A4 * Math.pow(2, i / 12));

    var keyTop = H * (narrow ? 0.66 : 0.62);
    var keyH = H * (narrow ? 0.17 : 0.19);
    var keyW = Math.min(W * (narrow ? 0.112 : 0.086), (W * 0.94) / 8);
    var kbX = W * 0.5 - keyW * 4;

    var bx0 = W * (narrow ? 0.17 : 0.16);
    var bx1 = W * (narrow ? 0.93 : 0.88);
    var by0 = Math.max(hb + as * 1.4, H * 0.22);
    var by1 = keyTop - H * (narrow ? 0.10 : 0.12);
    var P = sqsBox(-0.4, 7.4, 240, 550, bx0, by0, bx1 - bx0, Math.max(H * 0.16, by1 - by0));

    /* 軸と目盛り */
    sqsPoly([[P.X(0), P.Y(240)], [P.X(0), P.Y(550)]], C.ink, 1, a * 0.4, 201);
    sqsPoly([[P.X(0), P.Y(240)], [P.X(7), P.Y(240)]], C.ink, 1, a * 0.4, 202);
    text('高い', P.X(0) - as * 0.6, P.Y(540), {
      size: as, align: 'right', color: C.light, alpha: a * 0.8, maxWidth: W * 0.14
    });
    text('低い', P.X(0) - as * 0.6, P.Y(250), {
      size: as, align: 'right', color: C.light, alpha: a * 0.8, maxWidth: W * 0.14
    });

    /* 周波数の折れ線（等比カーブ） */
    var rev = easeInOutCubic(sqsCue(p, 0.06, 0.86));
    var pts = [];
    for (i = 0; i <= 24; i++) {
      var u = i / 24 * 7;
      pts.push([P.X(u), P.Y(SQS_A4 * Math.pow(2, u / 12))]);
    }
    sqsPoly(sqsPartial(pts, rev), C.verm, Math.max(1.8, 2.2 * f), a, 203);

    /* 鍵盤 */
    for (i = 0; i < 8; i++) {
      var kx = kbX + i * keyW;
      var lit = clamp(rev * 8 - i, 0, 1);
      var kp = clamp(sqsCue(p, 0.06 + i * 0.02, 0.18 + i * 0.02), 0, 1);
      ctx.save();
      ctx.globalAlpha = a * (0.55 + 0.45 * kp);
      ctx.fillStyle = lit > 0.05 ? 'rgba(217,78,65,0.16)' : 'rgba(43,91,132,0.05)';
      ctx.fillRect(kx + 1, keyTop, keyW - 2, keyH);
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = Math.max(1, 1.2 * f);
      ctx.strokeRect(kx + 1, keyTop, keyW - 2, keyH);
      ctx.restore();
      text(names[i], kx + keyW / 2, keyTop + keyH * 0.72, {
        size: ns, alpha: a * (0.7 + 0.3 * lit), weight: 700, maxWidth: keyW - 4
      });
      if (lit > 0.05) {
        sqsDot(P.X(i), P.Y(freqs[i]), Math.max(2.4, 3.0 * f), C.verm, a * lit);
      }
    }
    /* 黒鍵 */
    var blacks = [0, 1, 3, 4, 5];
    for (i = 0; i < blacks.length; i++) {
      var bxx = kbX + (blacks[i] + 1) * keyW;
      ctx.save();
      ctx.globalAlpha = a * 0.85;
      ctx.fillStyle = C.ink;
      ctx.fillRect(bxx - keyW * 0.28, keyTop, keyW * 0.56, keyH * 0.60);
      ctx.restore();
    }

    text('×1.06 ずつ', P.X(7) + as * 0.3, P.Y(freqs[7]) - as * 1.1, {
      size: as, align: 'right', color: C.verm, weight: 700, alpha: a, maxWidth: W * 0.24
    });
    text('261Hz', P.X(0), P.Y(261.6) - as * 1.2, {
      size: as, color: C.light, alpha: a * rev, maxWidth: W * 0.16
    });
    text('523Hz', P.X(7), P.Y(freqs[7]) + as * 1.4, {
      size: as, color: C.light, alpha: a * rev, maxWidth: W * 0.16
    });

    sqsCaption(narrow ? ['隣へ一つ進むたびに', '同じ倍率で高くなる']
      : ['隣へ一つ進むごとに、同じ倍率（約1.06倍）で音が高くなる'], a * 0.9);
  }

  /* 2-2：ギターのフレットと弦長 */
  function sqs2GuitarDraw(a, p) {
    var narrow = W < 620;
    var f = fx(), as = sqsAs(), ns = sqsVal();
    var hb = sqsHeading('ギターのフレットも「同じ割合」で並ぶ', a * 0.95, H * 0.05);
    var top = Math.max(hb + as * 1.2, H * 0.26);
    var x0 = W * (narrow ? 0.06 : 0.08);
    var L = narrow ? W * 0.82 : W * 0.56;
    var bandH = H * (narrow ? 0.12 : 0.14);
    var bandY = narrow ? H * 0.42 : H * 0.44;
    var i;

    /* 指板 */
    ctx.save();
    ctx.globalAlpha = a * 0.9;
    ctx.fillStyle = 'rgba(34,34,34,0.06)';
    ctx.fillRect(x0, bandY, L, bandH);
    ctx.strokeStyle = 'rgba(34,34,34,.55)';
    ctx.lineWidth = Math.max(1, 1.2 * f);
    ctx.strokeRect(x0, bandY, L, bandH);
    ctx.restore();

    /* 弦 */
    for (i = 0; i < 3; i++) {
      var sy = bandY + bandH * (i + 1) / 4;
      sqsPoly([[x0, sy], [x0 + L, sy]], C.light, 1, a * 0.55, 210 + i);
    }

    /* ナットとブリッジ */
    sqsPoly([[x0, bandY], [x0, bandY + bandH]], C.ink, Math.max(2.4, 3.0 * f), a, 220);
    sqsPoly([[x0 + L, bandY], [x0 + L, bandY + bandH]], C.ink, Math.max(2.4, 3.0 * f), a, 221);

    /* フレット（弦長 2^(-n/12) の位置） */
    var rev = easeInOutCubic(sqsCue(p, 0.05, 0.90));
    for (i = 1; i <= 12; i++) {
      var fr = i / 12;
      if (fr > rev + 0.02) break;
      var fx0 = x0 + L * (1 - Math.pow(2, -i / 12));
      sqsPoly([[fx0, bandY], [fx0, bandY + bandH]], C.ink, Math.max(1.2, 1.5 * f), a * 0.8, 230 + i);
      if (i === 12) {
        sqsPoly([[fx0, bandY - H * 0.03], [fx0, bandY + bandH + H * 0.03]],
          C.verm, 1.2, a * 0.8, 250, [4, 4]);
      }
    }

    text('ナット', x0, bandY - as * 1.4, {
      size: as, color: C.light, alpha: a, maxWidth: W * 0.2
    });
    text('ブリッジ', x0 + L, bandY - as * 1.4, {
      size: as, color: C.light, alpha: a, maxWidth: W * 0.2
    });
    text('12フレット ＝ 弦長の半分', x0 + L * 0.5, bandY + bandH + as * 1.7, {
      size: as, color: C.verm, weight: 700, alpha: a * sqsCue(p, 0.5, 0.9), maxWidth: W * 0.5
    });

    if (!narrow) {
      var rx = W * 0.72;
      text('1フレットごとに', rx, H * 0.40, {
        size: as, color: C.light, alpha: a, maxWidth: W * 0.26
      });
      text('弦長 ×0.944', rx, H * 0.47, {
        size: ns, color: C.verm, weight: 700, alpha: a, maxWidth: W * 0.26
      });
      text('同じ割合で', rx, H * 0.56, {
        size: as, color: C.light, alpha: a, maxWidth: W * 0.26
      });
      text('短くしていく', rx, H * 0.62, {
        size: as, color: C.light, alpha: a, maxWidth: W * 0.26
      });
    }

    sqsTopStrip(narrow ? ['隣へ進むほど、間隔がせまくなる'] : ['1フレットごとに弦長 ×0.944、だから間隔がせまくなる'],
      a * sqsCue(p, 0.1, 0.4), Math.max(hb + as * 0.5, H * 0.165));
    sqsCaption(narrow ? ['どの音から始めても', 'きれいに響くわけ']
      : ['どの音から始めても、きれいに響くように設計されている'], a * 0.9);
  }

  /* 2-3：足すルールと掛けるルール */
  function sqs2RatioDraw(a, p) {
    var narrow = W < 620;
    var f = fx(), as = sqsAs(), ns = sqsVal();
    var hb = sqsHeading('「足す」か「掛ける」か、ルールをそろえる', a * 0.95, H * 0.05);
    var panelW = narrow ? W * 0.84 : W * 0.40;
    var panelH = narrow ? H * 0.19 : H * 0.34;
    var geoms = narrow
      ? [{ x: W * 0.08, y: H * 0.34, kind: 'arith' }, { x: W * 0.08, y: H * 0.60, kind: 'geo' }]
      : [{ x: W * 0.06, y: H * 0.32, kind: 'arith' }, { x: W * 0.54, y: H * 0.32, kind: 'geo' }];
    var i, j;

    for (j = 0; j < geoms.length; j++) {
      var g = geoms[j];
      var isA = g.kind === 'arith';
      var vals = isA ? [2, 4, 6, 8, 10] : [2, 4, 8, 16, 32];
      var maxV = isA ? 10 : 32;
      var col = isA ? C.indigo : C.verm;
      var rev = easeInOutCubic(sqsCue(p, 0.08 + j * 0.10, 0.55 + j * 0.20));
      sqsFrame(g.x, g.y, panelW, panelH, a * 0.85, 9);
      text(isA ? '等差（＋2ずつ）' : '等比（×2ずつ）', g.x + panelW / 2, g.y + as * 1.5, {
        size: ns, weight: 700, color: col, alpha: a, maxWidth: panelW * 0.94
      });
      var px0 = g.x + panelW * 0.14;
      var px1 = g.x + panelW * 0.92;
      var py0 = g.y + panelH * 0.30;
      var py1 = g.y + panelH * 0.86;
      var P = sqsBox(0, 4, 0, maxV, px0, py0, px1 - px0, py1 - py0);
      sqsPoly([[P.X(0), P.Y(0)], [P.X(4), P.Y(0)]], C.ink, 1, a * 0.4, 260 + j);
      sqsPoly([[P.X(0), P.Y(0)], [P.X(0), P.Y(maxV)]], C.ink, 1, a * 0.4, 270 + j);
      var pts = [];
      for (i = 0; i < 5; i++) pts.push([P.X(i), P.Y(vals[i])]);
      sqsPoly(sqsPartial(pts, rev), col, Math.max(1.6, 2.0 * f), a, 280 + j);
      for (i = 0; i < 5; i++) {
        var gv = clamp(rev * 5 - i, 0, 1);
        if (gv <= 0.01) continue;
        sqsDot(P.X(i), P.Y(vals[i]), Math.max(2.2, 2.8 * f), col, a * gv);
        text(String(vals[i]), P.X(i), P.Y(vals[i]) - as * 1.1, {
          size: as, weight: 700, color: col, alpha: a * gv, maxWidth: panelW * 0.2
        });
        if (i > 0 && !narrow) {
          text(isA ? '＋2' : '×2', (P.X(i) + P.X(i - 1)) / 2,
            (P.Y(vals[i]) + P.Y(vals[i - 1])) / 2 - as * 0.4, {
              size: as, color: C.light, alpha: a * gv * 0.9, maxWidth: panelW * 0.16
            });
        }
      }
    }

    sqsCaption(narrow ? ['一歩のルールをそろえるだけで', '模様も音楽も生まれる']
      : ['たった一歩のルールをそろえるだけで、自然の模様も美しい音楽も生まれる'], a * 0.9);
  }

  function sqs2Draw(a) {
    if (a <= 0.01) return;
    var step = S.sqs2Step | 0;
    var p = S.sqs2P || 0;
    if (step === 0) sqs2PianoDraw(a, p);
    else if (step === 1) sqs2GuitarDraw(a, p);
    else sqs2RatioDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 3：貯金や住宅ローンの未来を計算する                            */
  /* ================================================================== */
  function sqs3Enter(step) {
    sqsEnter(3);
    sqs3Reset();
    S.sqs3Step = step;
    S.sqs3P = 0;
  }
  function sqs3Tick(step, ms) {
    S.sqs3Step = step;
    S.sqs3P = clamp(ms / (SQ3_DUR[step] || 9500), 0, 1);
  }

  /* 3-1：積立貯金の階段 */
  function sqs3SaveDraw(a, p) {
    var narrow = W < 620;
    var f = fx(), as = sqsAs(), ns = sqsVal();
    var hb = sqsHeading('毎年の「一行のルール」が20年後を作る', a * 0.95, H * 0.05);
    var rate = 0.03;
    var path = sqsSavePath(rate);
    var final = path[SQS_YEARS];
    var bx0 = W * (narrow ? 0.16 : 0.12);
    var bx1 = W * (narrow ? 0.94 : 0.90);
    var by0 = Math.max(hb + as * 2.0, H * (narrow ? 0.30 : 0.28));
    var by1 = H * (narrow ? 0.66 : 0.68);
    var P = sqsBox(0, SQS_YEARS, 0, 320, bx0, by0, bx1 - bx0, by1 - by0);
    var i;

    sqsPoly([[P.X(0), P.Y(0)], [P.X(SQS_YEARS), P.Y(0)]], C.ink, 1, a * 0.45, 301);
    sqsPoly([[P.X(0), P.Y(0)], [P.X(0), P.Y(320)]], C.ink, 1, a * 0.45, 302);
    sqsPoly([[P.X(0), P.Y(200)], [P.X(SQS_YEARS), P.Y(200)]], C.light, 1, a * 0.5, 303, [4, 5]);
    text('元本 200万円', P.X(SQS_YEARS), P.Y(200) - as * 1.0, {
      size: as, align: 'right', color: C.light, alpha: a * 0.9, maxWidth: W * 0.3
    });
    for (i = 0; i <= 4; i++) {
      var yr = i * 5;
      sqsPoly([[P.X(yr), P.Y(0)], [P.X(yr), P.Y(0) + 4]], C.ink, 1, a * 0.5, 310 + i);
      text(String(yr) + '年', P.X(yr), P.Y(0) + as * 1.4, {
        size: as, color: C.light, alpha: a * 0.9, maxWidth: W * 0.16
      });
    }

    /* 元本だけの直線（破線） */
    var depPts = [];
    for (i = 0; i <= SQS_YEARS; i++) depPts.push([P.X(i), P.Y(i * SQS_DEPOSIT)]);
    sqsPoly(sqsPartial(depPts, easeInOutCubic(sqsCue(p, 0.05, 0.85))),
      C.light, 1.4, a, 320, [5, 5]);

    /* 利息込みの残高（階段） */
    var rev = easeInOutCubic(sqsCue(p, 0.08, 0.92));
    var pts = [];
    for (i = 0; i < SQS_YEARS; i++) {
      pts.push([P.X(i), P.Y(path[i])]);
      pts.push([P.X(i + 1), P.Y(path[i])]);
      pts.push([P.X(i + 1), P.Y(path[i + 1])]);
    }
    pts.push([P.X(SQS_YEARS), P.Y(final)]);
    sqsPoly(sqsPartial(pts, rev), C.verm, Math.max(1.8, 2.2 * f), a, 330);
    if (rev > 0.98) {
      sqsDot(P.X(SQS_YEARS), P.Y(final), Math.max(2.8, 3.4 * f), C.verm, a);
      text('約' + sqsNum(final) + '万円', P.X(SQS_YEARS) - as * 0.4, P.Y(final) - as * 1.5, {
        size: ns, align: 'right', weight: 700, color: C.verm, alpha: a, maxWidth: W * 0.36
      });
    }

    sqsTopStrip(['残高 ← 残高 ×（1＋年利）＋ 10万円', '年利3%・20年で 約' + sqsNum(final) + '万円'],
      a, Math.max(hb + as * 0.4, H * 0.17));
    sqsCaption(narrow ? ['利息にも利息がついて、', '元本より多くふくらむ']
      : ['利息にも利息がつくから、元本200万円より多くふくらむ'], a * 0.9);
  }

  /* 3-2：年利を動かす体験（20年の棒グラフ） */
  function sqs3PlayDraw(a, p) {
    var narrow = W < 620;
    var f = fx(), as = sqsAs(), ns = sqsVal();
    var rate = sqsRate();
    var r = rate / 100;
    var path = sqsSavePath(r);
    var final = path[SQS_YEARS];
    var interest = Math.max(0, final - SQS_YEARS * SQS_DEPOSIT);
    var hb = sqsHeading('年利を変えて、20年後を見てみよう', a * 0.95, H * 0.05);
    var rs = Math.max(sliderReserve(), 0);
    var bx0 = W * (narrow ? 0.14 : 0.10);
    var bx1 = W * (narrow ? 0.94 : 0.92);
    var by0 = Math.max(hb + as * 1.2, H * (narrow ? 0.30 : 0.28));
    var by1 = H - rs - H * (narrow ? 0.13 : 0.14);
    if (by1 < by0 + H * 0.14) by1 = by0 + H * 0.14;
    var maxV = Math.max(240, final * 1.16);
    var P = sqsBox(0, SQS_YEARS, 0, maxV, bx0, by0, bx1 - bx0, by1 - by0);
    var i;

    sqsPoly([[P.X(0), P.Y(0)], [P.X(SQS_YEARS), P.Y(0)]], C.ink, 1, a * 0.45, 401);
    sqsPoly([[P.X(0), P.Y(0)], [P.X(0), P.Y(maxV)]], C.ink, 1, a * 0.45, 402);
    for (i = 0; i <= 4; i++) {
      var yr = i * 5;
      text(String(yr) + '年', P.X(yr), P.Y(0) + as * 1.4, {
        size: as, color: C.light, alpha: a * 0.85, maxWidth: W * 0.16
      });
    }
    var gw = (P.X(1) - P.X(0));
    var bw = Math.max(2, gw * 0.66);
    for (i = 1; i <= SQS_YEARS; i++) {
      var v = path[i];
      var dep = i * SQS_DEPOSIT;
      var x = P.X(i) - bw / 2;
      /* 元本ぶん（藍） */
      ctx.save();
      ctx.globalAlpha = a * 0.85;
      ctx.fillStyle = 'rgba(43,91,132,0.55)';
      ctx.fillRect(x, P.Y(dep), bw, P.Y(0) - P.Y(dep));
      /* 利息ぶん（朱） */
      ctx.fillStyle = 'rgba(217,78,65,0.60)';
      ctx.fillRect(x, P.Y(v), bw, P.Y(dep) - P.Y(v));
      ctx.restore();
    }
    sqsPoly([[P.X(0), P.Y(final)], [P.X(SQS_YEARS), P.Y(final)]],
      C.verm, 1.2, a * 0.7, 410, [4, 4]);

    /* 凡例 */
    sqsDot(P.X(SQS_YEARS * 0.10), by0 - as * 0.1, 3.2, C.indigo, a);
    text('元本', P.X(SQS_YEARS * 0.10) + as * 0.8, by0 - as * 0.1, {
      size: as, align: 'left', color: C.light, alpha: a, maxWidth: W * 0.2
    });
    sqsDot(P.X(SQS_YEARS * 0.45), by0 - as * 0.1, 3.2, C.verm, a);
    text('利息', P.X(SQS_YEARS * 0.45) + as * 0.8, by0 - as * 0.1, {
      size: as, align: 'left', color: C.light, alpha: a, maxWidth: W * 0.2
    });

    sqsTopStrip([
      '年利 ' + rate.toFixed(1) + '% ／ 20年後 ' + sqsNum(final) + '万円',
      '元本 200万円 ＋ 利息 ' + sqsNum(interest) + '万円'
    ], a, Math.max(hb + as * 0.4, H * 0.165));
    sqsCaption(narrow ? ['利息のぶぶんが、', '右へ行くほど大きくふくらむ']
      : ['利息のぶぶん（朱）が、右へ行くほど大きくふくらんでいく'], a * 0.88);
    if (f < 0) return;
  }

  /* 3-3：ローンの残高が階段状にゼロへ */
  function sqs3LoanDraw(a, p) {
    var narrow = W < 620;
    var f = fx(), as = sqsAs(), ns = sqsVal();
    var hb = sqsHeading('ローンも「利息を足して返済を引く」', a * 0.95, H * 0.05);
    var lp = sqsLoanPath();
    var bx0 = W * (narrow ? 0.16 : 0.12);
    var bx1 = W * (narrow ? 0.94 : 0.90);
    var by0 = Math.max(hb + as * 2.2, H * (narrow ? 0.32 : 0.30));
    var by1 = H * (narrow ? 0.68 : 0.70);
    var P = sqsBox(0, SQS_LOAN_YEARS, 0, 1100, bx0, by0, bx1 - bx0, by1 - by0);
    var i;

    sqsPoly([[P.X(0), P.Y(0)], [P.X(SQS_LOAN_YEARS), P.Y(0)]], C.ink, 1, a * 0.45, 501);
    sqsPoly([[P.X(0), P.Y(0)], [P.X(0), P.Y(1100)]], C.ink, 1, a * 0.45, 502);
    var gl = [0, 500, 1000];
    for (i = 0; i < gl.length; i++) {
      if (gl[i] > 0) {
        sqsPoly([[P.X(0), P.Y(gl[i])], [P.X(SQS_LOAN_YEARS), P.Y(gl[i])]],
          C.light, 1, a * 0.35, 510 + i, [4, 5]);
      }
      text(String(gl[i]), P.X(0) - as * 0.5, P.Y(gl[i]), {
        size: as, align: 'right', color: C.light, alpha: a * 0.85, maxWidth: W * 0.14
      });
    }
    for (i = 0; i <= 3; i++) {
      var yr = i * 5;
      text(String(yr) + '年', P.X(yr), P.Y(0) + as * 1.4, {
        size: as, color: C.light, alpha: a * 0.85, maxWidth: W * 0.16
      });
    }

    var pts = [[P.X(0), P.Y(lp.arr[0])]];
    for (i = 0; i < SQS_LOAN_YEARS; i++) {
      pts.push([P.X(i + 1), P.Y(lp.arr[i])]);
      pts.push([P.X(i + 1), P.Y(lp.arr[i + 1])]);
    }
    var rev = easeInOutCubic(sqsCue(p, 0.06, 0.92));
    sqsPoly(sqsPartial(pts, rev), C.verm, Math.max(1.8, 2.2 * f), a, 520);
    if (rev > 0.98) {
      sqsDot(P.X(SQS_LOAN_YEARS), P.Y(0), Math.max(2.8, 3.4 * f), C.verm, a);
      text('ぴったり完済', P.X(SQS_LOAN_YEARS) - as * 0.4, P.Y(0) - as * 1.5, {
        size: ns, align: 'right', weight: 700, color: C.verm, alpha: a, maxWidth: W * 0.4
      });
    }

    sqsTopStrip([
      '残高 ← 残高 ×（1＋3%）− 年間返済額',
      '年間 約' + Math.round(lp.pay) + '万円 × 15年で、最後に0になる'
    ], a, Math.max(hb + as * 0.4, H * 0.17));
    sqsCaption(narrow ? ['毎月の返済額は、', '最後に0になるよう逆算される']
      : ['毎月の返済額は、決まった年数でぴったり0になるよう逆算されている'], a * 0.9);
  }

  function sqs3Draw(a) {
    if (a <= 0.01) return;
    var step = S.sqs3Step | 0;
    var p = S.sqs3P || 0;
    if (step === 0) sqs3SaveDraw(a, p);
    else if (step === 1) sqs3PlayDraw(a, p);
    else sqs3LoanDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 4：天気予報と生成AIも「次の一歩」の連続                        */
  /* ================================================================== */
  function sqs4Enter(step) {
    sqsEnter(4);
    sqs4Reset();
    S.sqs4Step = step;
    S.sqs4P = 0;
  }
  function sqs4Tick(step, ms) {
    S.sqs4Step = step;
    S.sqs4P = clamp(ms / (SQ4_DUR[step] || 9500), 0, 1);
  }

  function sqs4WeatherBase(i) {
    return 20 + 2.6 * Math.sin(i * 0.42) + 0.5 * Math.sin(i * 1.1);
  }
  function sqs4WeatherPert(i) {
    return sqs4WeatherBase(i) + 0.02 * Math.pow(1.45, i) * Math.cos(i * 0.9);
  }

  /* 4-1：10分ごとの更新と、ズレの広がり */
  function sqs4WeatherDraw(a, p) {
    var narrow = W < 620;
    var f = fx(), as = sqsAs(), ns = sqsVal();
    var hb = sqsHeading('天気予報は「10分後」のくり返し', a * 0.95, H * 0.05);
    var bx0 = W * (narrow ? 0.14 : 0.10);
    var bx1 = W * (narrow ? 0.94 : 0.92);
    var by0 = Math.max(hb + as * 2.4, H * (narrow ? 0.34 : 0.30));
    var by1 = H * (narrow ? 0.66 : 0.68);
    var N = 12;
    var P = sqsBox(0, N, 15, 26, bx0, by0, bx1 - bx0, by1 - by0);
    var i;

    sqsPoly([[P.X(0), P.Y(15)], [P.X(N), P.Y(15)]], C.ink, 1, a * 0.40, 601);
    sqsPoly([[P.X(0), P.Y(15)], [P.X(0), P.Y(26)]], C.ink, 1, a * 0.40, 602);

    var base = [], pert = [], gap = [];
    for (i = 0; i <= N; i++) {
      var bv = sqs4WeatherBase(i);
      base.push([P.X(i), P.Y(clamp(bv, 15, 26))]);
      var pv = clamp(sqs4WeatherPert(i), 15, 26);
      pert.push([P.X(i), P.Y(pv)]);
      gap.push([P.X(i), P.Y(clamp(bv, 15, 26)), P.X(i), P.Y(pv)]);
    }

    var rev = easeInOutCubic(sqsCue(p, 0.04, 0.72));
    sqsPoly(sqsPartial(base, rev), C.indigo, Math.max(1.8, 2.2 * f), a, 610);
    for (i = 0; i <= N; i++) {
      var gv = clamp(rev * (N + 1) - i, 0, 1);
      if (gv <= 0.01) continue;
      sqsDot(P.X(i), P.Y(clamp(sqs4WeatherBase(i), 15, 26)), Math.max(2.0, 2.6 * f), C.indigo, a * gv);
    }

    /* わずかにずれた予測（だんだん開く） */
    var rev2 = easeInOutCubic(sqsCue(p, 0.34, 0.98));
    if (rev2 > 0.01) {
      sqsPoly(sqsPartial(pert, rev2), C.verm, Math.max(1.8, 2.2 * f), a * 0.95, 620, [6, 4]);
      for (i = 0; i <= N; i++) {
        var g2 = clamp(rev2 * (N + 1) - i, 0, 1);
        if (g2 <= 0.01 || i < 6) continue;
        sqsPoly([[gap[i][0], gap[i][1]], [gap[i][2], gap[i][3]]],
          C.verm, 1, a * g2 * 0.35, 630 + i);
      }
    }

    text('0分', P.X(0), P.Y(15) + as * 1.5, {
      size: as, color: C.light, alpha: a * 0.9, maxWidth: W * 0.14
    });
    text('60分', P.X(6), P.Y(15) + as * 1.5, {
      size: as, color: C.light, alpha: a * 0.9, maxWidth: W * 0.14
    });
    text('120分', P.X(12), P.Y(15) + as * 1.5, {
      size: as, color: C.light, alpha: a * 0.9, maxWidth: W * 0.14
    });
    text(narrow ? 'ズレが広がる' : 'わずかなズレが、何歩もで大きく広がる',
      W * 0.5, by1 + as * 3.4, {
        size: ns, color: C.verm, weight: 700, alpha: a * sqsCue(p, 0.5, 0.9), maxWidth: W * 0.9
      });

    sqsTopStrip([
      '10分後の状態を計算 → その結果から、さらに10分後',
      'そのくり返しが、天気予報の予測をつくっている'
    ], a, Math.max(hb + as * 0.4, H * 0.17));
  }

  /* 4-2：生成AIの「次の一語」の連鎖 */
  function sqs4AiDraw(a, p) {
    var narrow = W < 620;
    var f = fx(), as = sqsAs(), ns = sqsVal();
    var hb = sqsHeading('生成AIも「次の一語」を予測し続ける', a * 0.95, H * 0.05);
    var toks = ['今日', 'は', 'いい', '天気', 'ですね'];
    var span = W * (narrow ? 0.88 : 0.80);
    var left = W * 0.5 - span / 2;
    var gap = span * (narrow ? 0.035 : 0.028);
    var bw = (span - gap * (toks.length - 1)) / toks.length;
    var by = H * (narrow ? 0.40 : 0.42);
    var bh = Math.max(26, H * 0.085);
    var i;

    for (i = 0; i < toks.length; i++) {
      var al = a * sqsCue(p, 0.06 + i * 0.13, 0.20 + i * 0.13);
      if (al <= 0.01) continue;
      var bx = left + i * (bw + gap);
      ctx.save();
      ctx.globalAlpha = al * 0.9;
      ctx.fillStyle = 'rgba(43,91,132,0.09)';
      roundRectPath(bx, by - bh / 2, bw, bh, 6);
      ctx.fill();
      ctx.strokeStyle = 'rgba(43,91,132,0.45)';
      ctx.lineWidth = Math.max(1, 1.1 * f);
      ctx.stroke();
      ctx.restore();
      text(toks[i], bx + bw / 2, by + 1, {
        size: narrow ? as : ns, weight: 700, color: C.ink, alpha: al,
        maxWidth: bw - 4
      });
      if (i > 0) {
        var ga = clamp(al * 1.2, 0, 1);
        lineWithArrow(bx - gap - 1, by, bx - 1, by, C.verm,
          Math.max(1.2, 1.5 * f), ga * 0.9);
      }
    }

    /* 次の一語の候補（確率の棒） */
    var cand = [
      { w: 'です', v: 0.46 },
      { w: 'でしょう', v: 0.28 },
      { w: 'かな', v: 0.15 }
    ];
    var cbx = left + (bw + gap) * 2.0;
    var cby = by + bh * 1.5;
    var cw = Math.min(span * 0.62, W * 0.5);
    var crow = Math.max(20, H * 0.055);
    var maxBar = Math.min(cw * 0.72, W * 0.94 - cbx - as * 3.4);
    var rb = a * sqsCue(p, 0.62, 0.95);
    text('次に来る一語', cbx, cby - as * 0.4, {
      size: as, align: 'left', color: C.verm, weight: 700, alpha: rb, maxWidth: cw
    });
    for (i = 0; i < cand.length; i++) {
      var ry = cby + crow * 0.6 + i * (crow * 0.9);
      var rga = clamp((rb * 3) - i, 0, 1);
      if (rga <= 0.01) continue;
      var barW = maxBar * (cand[i].v / 0.46);
      ctx.save();
      ctx.globalAlpha = a * rga * 0.85;
      ctx.fillStyle = i === 0 ? 'rgba(217,78,65,0.65)' : 'rgba(140,137,128,0.45)';
      ctx.fillRect(cbx, ry - crow * 0.32, Math.max(3, barW), crow * 0.64);
      ctx.restore();
      text(cand[i].w, cbx + 2, ry, {
        size: as, align: 'left', color: C.ink, alpha: a * rga, maxWidth: cw * 0.4
      });
      text(Math.round(cand[i].v * 100) + '%', cbx + Math.max(3, barW) + as * 0.5, ry, {
        size: as, align: 'left', color: C.verm, weight: 700, alpha: a * rga, maxWidth: as * 2.6
      });
    }

    sqsTopStrip([
      'これまでの言葉の並びから、「次に来る一語」を予測',
      'その結果を使って、また次の一語を予測する'
    ], a, Math.max(hb + as * 0.4, H * 0.17));
    sqsCaption(narrow ? ['最先端のAIも、', '数列の「次の一歩」の仲間']
      : ['最先端のAIも、前までの結果から次を決める数列の仲間'], a * 0.9);
  }

  function sqs4Draw(a) {
    if (a <= 0.01) return;
    var step = S.sqs4Step | 0;
    var p = S.sqs4P || 0;
    if (step === 0) sqs4WeatherDraw(a, p);
    else sqs4AiDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 5：まとめ                                                     */
  /* ================================================================== */
  function sqs5Enter(step) {
    sqsEnter(5);
    sqs5Reset();
    S.sqs5Step = step;
    S.sqs5P = 0;
  }
  function sqs5Tick(step, ms) {
    S.sqs5Step = step;
    S.sqs5P = clamp(ms / (SQ5_DUR[step] || 9500), 0, 1);
  }

  /* まとめカードの小さな線画 */
  function sqsCardGlyph(kind, x, y, s, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = Math.max(1.1, 1.3 * fx());
    ctx.lineCap = 'round';
    var i, k, t, px, py, ang;
    if (kind === 0) {
      /* 渦 */
      ctx.beginPath();
      for (k = 0; k <= 40; k++) {
        ang = k / 40 * Math.PI * 3.4;
        var rr = s * 0.10 + (s * 0.80) * (k / 40);
        px = x + Math.cos(ang) * rr;
        py = y + Math.sin(ang) * rr;
        if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
    } else if (kind === 1) {
      /* 階段状に増える棒 */
      for (i = 0; i < 4; i++) {
        var hh = s * (0.36 + 0.20 * i);
        ctx.strokeRect(x - s * 0.74 + i * s * 0.42, y + s * 0.56 - hh, s * 0.30, hh);
      }
      ctx.beginPath();
      ctx.moveTo(x - s * 0.82, y + s * 0.56);
      ctx.lineTo(x + s * 0.82, y + s * 0.56);
      ctx.stroke();
    } else {
      /* 点と点をつなぐ鎖 */
      for (i = 0; i < 4; i++) {
        var cx0 = x - s * 0.72 + i * s * 0.48;
        ctx.beginPath();
        ctx.arc(cx0, y, s * 0.14, 0, Math.PI * 2);
        ctx.stroke();
        if (i < 3) {
          ctx.beginPath();
          ctx.moveTo(cx0 + s * 0.16, y);
          ctx.lineTo(cx0 + s * 0.32, y);
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  }

  function sqsCard(x, y, w, h, title, sub, kind, alpha) {
    if (alpha <= 0.01) return;
    sqsFrame(x, y, w, h, alpha, Math.min(10, w * 0.06));
    var gs = Math.min(w, h) * 0.20;
    sqsCardGlyph(kind, x + w * 0.17, y + h * 0.42, gs, alpha);
    var tsz = Math.max(13, Math.min(sqsTitle(), w * 0.15));
    text(title, x + w * 0.33, y + h * 0.36, {
      size: tsz, weight: 700, align: 'left', alpha: alpha, maxWidth: w * 0.62
    });
    text(sub, x + w * 0.33, y + h * 0.68, {
      size: sqsNote(), align: 'left', alpha: alpha * 0.9, color: C.light, maxWidth: w * 0.62
    });
  }

  /* 5-1：3カードのまとめ */
  function sqs5RecapDraw(a, p) {
    var narrow = W < 620;
    var hb = sqsHeading('3つの場面、1つの道具', a * 0.95, H * 0.06);
    var i;
    var titles = ['自然と楽器', 'お金の未来', '予測の連続'];
    var subs = ['渦・音階', '貯金・ローン', '天気・AI'];
    if (narrow) {
      var cw = W * 0.86, chh = H * 0.145, gap = H * 0.028;
      var y0 = Math.max(hb + H * 0.03, H * 0.26);
      for (i = 0; i < 3; i++) {
        sqsCard(W * 0.07, y0 + i * (chh + gap), cw, chh, titles[i], subs[i], i,
          a * sqsCue(p, 0.12 + i * 0.18, 0.36 + i * 0.18));
      }
    } else {
      var gapX = W * 0.02;
      var cardW = (W * 0.88 - gapX * 2) / 3;
      var cardH = H * 0.36;
      var cy0 = Math.max(hb + H * 0.03, H * 0.30);
      for (i = 0; i < 3; i++) {
        sqsCard(W * 0.06 + i * (cardW + gapX), cy0, cardW, cardH, titles[i], subs[i], i,
          a * sqsCue(p, 0.12 + i * 0.18, 0.36 + i * 0.18));
      }
    }
    sqsCaption(['すべて「前の結果から次の一歩」で未来をたどる数列の力'],
      a * sqsCue(p, 0.5, 0.85) * 0.9);
  }

  /* 5-2：締め（ルールから未来へ） */
  function sqs5CloseDraw(a, p) {
    var narrow = W < 620;
    var f = fx(), as = sqsAs(), ns = sqsVal();
    var hb = sqsHeading('ルールから未来をたどる道具', a * 0.95, H * 0.09);
    var cy = narrow ? H * 0.46 : H * 0.46;
    var labels = ['いま', '次の一歩', '未来'];
    var radii = [Math.min(W * 0.055, H * 0.05), Math.min(W * 0.075, H * 0.06),
      Math.min(W * 0.10, H * 0.075)];
    var xs = narrow
      ? [W * 0.24, W * 0.50, W * 0.78]
      : [W * 0.22, W * 0.50, W * 0.80];
    var i, rev;

    for (i = 0; i < 3; i++) {
      rev = clamp(sqsCue(p, 0.06 + i * 0.20, 0.26 + i * 0.20), 0, 1);
      if (rev <= 0.01) continue;
      var r = radii[i] * easeOutCubic(rev);
      ctx.save();
      ctx.globalAlpha = a * rev;
      ctx.fillStyle = i === 2 ? 'rgba(217,78,65,0.12)' : 'rgba(43,91,132,0.35)';
      ctx.strokeStyle = i === 2 ? C.verm : C.indigo;
      ctx.lineWidth = Math.max(1.4, 1.8 * f);
      ctx.beginPath();
      ctx.arc(xs[i], cy, Math.max(1, r), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      text(labels[i], xs[i], cy + 1, {
        size: i === 2 ? ns : as, weight: 700,
        color: i === 2 ? C.verm : C.ink, alpha: a * rev,
        maxWidth: Math.max(40, radii[i] * 2.1)
      });
      if (i < 2) {
        var gr = clamp(sqsCue(p, 0.20 + i * 0.20, 0.40 + i * 0.20), 0, 1);
        if (gr > 0.01) {
          var ax0 = xs[i] + radii[i] * 0.9 + as * 0.4;
          var ax1 = xs[i + 1] - radii[i + 1] * 0.9 - as * 0.4;
          if (ax1 > ax0) {
            lineWithArrow(ax0, cy, ax1, cy, C.ink, Math.max(1.4, 1.8 * f), a * gr * 0.8);
            text('一歩', (ax0 + ax1) / 2, cy - as * 1.2, {
              size: as, color: C.light, alpha: a * gr, maxWidth: W * 0.14
            });
          }
        }
      }
    }

    text(narrow ? '数列 ＝ ルールから未来をたどる道具'
      : '数列 ＝ 前の結果から次の一歩を決めるルール', W * 0.5,
      H * (narrow ? 0.74 : 0.76), {
        size: Math.max(16, 13.5 * f), weight: 700, alpha: a * 0.95, maxWidth: W * 0.94
      });
    sqsCaption(narrow ? ['詳しい計算は、これから学べば大丈夫']
      : ['詳しい計算の仕方は、これから学べば大丈夫'], a * 0.9);
    if (hb < 0) return;
  }

  function sqs5Draw(a) {
    if (a <= 0.01) return;
    var step = S.sqs5Step | 0;
    var p = S.sqs5P || 0;
    if (step === 0) sqs5RecapDraw(a, p);
    else sqs5CloseDraw(a, p);
  }

  /* ================================================================== */
  /* 体験（sqs_rate）の状態とプロンプト                                   */
  /* ================================================================== */
  function sqsRate() {
    var r = S.sqs3Rate;
    if (!isFinite(r)) r = 4;
    return clamp(Math.round(r * 2) / 2, 0, 8);
  }
  function sqsSetRate(v) {
    S.sqs3Rate = clamp(Math.round(v * 2) / 2, 0, 8);
    if (nValue) nValue.textContent = S.sqs3Rate.toFixed(1) + '%';
  }

  function sqsRateText() {
    var rate = sqsRate();
    var final = sqsSavePath(rate / 100)[SQS_YEARS];
    var interest = Math.max(0, final - SQS_YEARS * SQS_DEPOSIT);
    return '年利 ' + rate.toFixed(1) + '% ／ 20年後 ' + sqsNum(final) +
      '万円（利息 ' + sqsNum(interest) + '万円）';
  }

  function sqsPromptText() {
    var k = promptKind();
    if (k === 'sqs_rate') return sqsRateText();
    return '';
  }

  function sqsSyncReadout() {
    if (!readoutEl) return;
    var want = sqsPromptText();
    if (!want) return;
    if (readoutEl.textContent !== want) readoutEl.textContent = want;
  }

  var SQS_PROMPTS = {
    sqs_rate: {
      title: '年利を動かして、20年後を見てみよう',
      hint: 'スライダー（または ← → キー）で年利を変えると、20年後の残高と利息のふくらみ方が変わります。毎年10万円ずつ、20年で元本は200万円です。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: '年利',
        min: 0, max: 8, step: 0.5,
        get: function () { return sqsRate(); },
        set: function (v) { sqsSetRate(v); },
        format: function (v) { return Number(v).toFixed(1); },
        valueText: function () { return sqsRateText(); }
      },
      onShow: function () { if (nValue) nValue.textContent = sqsRate().toFixed(1) + '%'; },
      readout: function () { sqsSyncReadout(); }
    }
  };

  /* ================================================================== */
  /* 13ステップ                                                          */
  /* ================================================================== */
  var STEPS_SEQ_STD = [
    /* ---- Scene 1：数列ってざっくり何？ ---- */
    {
      id: 'sqs1-def', unit: 'seq_std', scene: 1, dur: 10000, voiceAt: 0.25,
      speech: '数列は、ざっくり言うと「前の結果から次の一歩を決めるルール」を見つけて、ずっと先の未来をたどるための道具です。',
      enter: function () { sqs1Enter(0); },
      tick: function (p, ms) { sqs1Tick(0, ms); }
    },
    {
      id: 'sqs1-fibo', unit: 'seq_std', scene: 1, dur: 10500, voiceAt: 0.25,
      speech: 'たとえば「前の二つを足して次をつくる」という単純なルールを続けるだけで、一、一、二、三、五、八と並び、ひまわりの種や貝殻の渦と同じ美しい形が現れます。',
      enter: function () { sqs1Enter(1); },
      tick: function (p, ms) { sqs1Tick(1, ms); }
    },
    {
      id: 'sqs1-bridge', unit: 'seq_std', scene: 1, dur: 8000, voiceAt: 0.25,
      speech: '難しい記号や長い公式は今は覚えなくて大丈夫。「いまの値から次の一歩が決まる」とだけ知っていれば、世の中の使い道が見えてきます。',
      enter: function () { sqs1Enter(2); },
      tick: function (p, ms) { sqs1Tick(2, ms); }
    },
    /* ---- Scene 2：自然の渦と、楽器の音階をつくるルール ---- */
    {
      id: 'sqs2-piano', unit: 'seq_std', scene: 2, dur: 11000, voiceAt: 0.25,
      speech: 'ピアノの鍵盤は、ドから一オクターブ高いドまで音の揺れがちょうど二倍になります。その間には十二個の半音があるため、十二回掛けてちょうど二倍になる倍率、およそ一・〇六倍ずつ隣へ進むルールで設計されているんです。',
      enter: function () { sqs2Enter(0); },
      tick: function (p, ms) { sqs2Tick(0, ms); }
    },
    {
      id: 'sqs2-guitar', unit: 'seq_std', scene: 2, dur: 10000, voiceAt: 0.25,
      speech: 'ギターの指板の仕切りが根元側ほど狭くなっているのも同じルールです。毎回同じ割合で弦の長さを短くしていくから、どの音から始めてもきれいに響くんです。',
      enter: function () { sqs2Enter(1); },
      tick: function (p, ms) { sqs2Tick(1, ms); }
    },
    {
      id: 'sqs2-ratio', unit: 'seq_std', scene: 2, dur: 8000, voiceAt: 0.25,
      speech: '毎回同じ数を足すか、毎回同じ数を掛けるか。たった一歩のルールをそろえるだけで、自然の模様も美しい音楽も生み出せるんです。',
      enter: function () { sqs2Enter(2); },
      tick: function (p, ms) { sqs2Tick(2, ms); }
    },
    /* ---- Scene 3：貯金や住宅ローンの未来を計算する ---- */
    {
      id: 'sqs3-save', unit: 'seq_std', scene: 3, dur: 10000, voiceAt: 0.25,
      speech: '毎年十万円ずつ積み立てて利息がつく貯金を考えましょう。「今年の残高に利息を掛けて、十万円を足す」というたった一行のルールをくり返すだけで、二十年後の残高が計算できます。',
      enter: function () { sqs3Enter(0); },
      tick: function (p, ms) { sqs3Tick(0, ms); }
    },
    {
      id: 'sqs3-play', unit: 'seq_std', scene: 3, dur: 7000, voiceAt: 0.25,
      interactive: true, interactiveKind: 'sqs_rate',
      speech: '年利のスライダーを動かして、二十年後の残高と利息のふくらみ方がどう変わるか試してみましょう。',
      enter: function () { sqs3Enter(1); },
      tick: function (p, ms) { sqs3Tick(1, ms); }
    },
    {
      id: 'sqs3-loan', unit: 'seq_std', scene: 3, dur: 10000, voiceAt: 0.25,
      speech: '住宅ローンや奨学金の返済もまったく同じ仕組みです。利息を足して返済額を引くルールから、決まった年数でぴったり返し終わる毎月の返済額が計算されているんです。',
      enter: function () { sqs3Enter(2); },
      tick: function (p, ms) { sqs3Tick(2, ms); }
    },
    /* ---- Scene 4：天気予報と生成AIも「次の一歩」の連続 ---- */
    {
      id: 'sqs4-weather', unit: 'seq_std', scene: 4, dur: 11500, voiceAt: 0.25,
      speech: '毎日の天気予報も、今の気温や風から十分後の状態を計算し、その結果を使ってさらに十分後を計算し続ける、次の一歩のくり返しです。ただ、今の観測にわずかなズレがあると何百歩もくり返すうちに大きく広がってしまうため、何週間も先の予測は難しくなるんです。',
      enter: function () { sqs4Enter(0); },
      tick: function (p, ms) { sqs4Tick(0, ms); }
    },
    {
      id: 'sqs4-ai', unit: 'seq_std', scene: 4, dur: 9500, voiceAt: 0.25,
      speech: '話題の生成AIが文章を作るときも、これまでの言葉の並びから「次に来る一語」を予測し、その結果を使ってさらに次の一語を予測し続けています。最先端のAIも、前までの結果から次を決める数列の仲間なんです。',
      enter: function () { sqs4Enter(1); },
      tick: function (p, ms) { sqs4Tick(1, ms); }
    },
    /* ---- Scene 5：まとめ ---- */
    {
      id: 'sqs5-recap', unit: 'seq_std', scene: 5, dur: 9500, voiceAt: 0.25,
      speech: '自然の渦や楽器の設計も、貯金やローンの計算も、天気予報や生成AIも。すべて「前の結果から次の一歩を決める」数列の力でした。',
      enter: function () { sqs5Enter(0); },
      tick: function (p, ms) { sqs5Tick(0, ms); }
    },
    {
      id: 'sqs5-close', unit: 'seq_std', scene: 5, dur: 7500, voiceAt: 0.25,
      speech: '詳しい計算の仕方はこれから学べば大丈夫。数列は、一歩ずつのルールから未来をたどるための道具です。',
      enter: function () { sqs5Enter(1); },
      tick: function (p, ms) { sqs5Tick(1, ms); }
    }
  ];

  /* ================================================================== */
  /* 高校数学メモ（シーンごとに平易なひとこと）                            */
  /* ================================================================== */
  var SQS_MATH_NOTES = {
    1: {
      title: '数列とルール',
      eqs: 'a₁ = 2, aₙ₊₁ = aₙ + 3\n→ 2, 5, 8, 11, …\nフィボナッチ：aₙ₊₂ = aₙ₊₁ + aₙ',
      body: '「次の値 = 今の値を使った式」で決まる並びが数列。ルールが同じなら、何歩先でも計算できます。'
    },
    2: {
      title: '等比数列と音階',
      eqs: 'aₙ = a₁ × r^(n−1)\n半音の周波数比 = 2^(1/12) ≈ 1.0595\n12回でちょうど2倍（1オクターブ）',
      body: '同じ倍率で並ぶのが等比数列。ピアノもギターのフレットも、この「同じ割合」のルールで作られています。'
    },
    3: {
      title: '漸化式と複利・ローン',
      eqs: '残高ₙ₊₁ = 残高ₙ ×(1+年利) + 10万円\n返済後ₙ₊₁ = 残高ₙ ×(1+年利) − 返済額',
      body: '「前の結果に利息を足す」だけの式をくり返すと、20年後や返済完了までの姿が計算できます。'
    },
    4: {
      title: 'くり返し計算と予測の限界',
      eqs: '次 = f(いま)\n誤差は1歩ごとにある倍率で拡大していく',
      body: '同じ計算を何度も重ねる予測は、わずかなズレが増幅されやすい。天気予報やAIが「次」を予測し続けるのも同じ仕組みです。'
    },
    5: {
      title: '数列の見方',
      eqs: '初項 a₁ と、次の一歩のルール\n→ 未来の項がすべて決まる',
      body: '複雑な公式より、「前の結果から次の一歩」という見方が、数列のいちばん実用的な使い道です。'
    }
  };

  /* ================================================================== */
  /* ミッション（体験のお題）                                             */
  /* ================================================================== */
  var SQS_MISSION_GOALS = {
    sqs_rate: {
      goal: 'お題：年利を動かして、20年後の利息が100万円を超える年利を探そう',
      clearText: 'クリア！利息が100万円を超えて、元本200万円が大きくふくらんだ！',
      check: function () {
        var final = sqsSavePath(sqsRate() / 100)[SQS_YEARS];
        return (final - SQS_YEARS * SQS_DEPOSIT) >= 100;
      }
    }
  };

  /* ================================================================== */
  /* 登録                                                                */
  /* ================================================================== */
  sqsResetAll();

  registerExternalUnit({
    key: 'seq_std',
    order: 6,
    hiddenCard: true,
    title: '数列 — 「前の結果から次の一歩」で未来をたどる道具',
    short: '数列',
    sub: '— 決まったルールで次の一歩を予測する',
    sceneTitles: {
      1: '数列ってざっくり何？',
      2: '自然の渦と、楽器の音階をつくるルール',
      3: '貯金や住宅ローンの未来を計算する',
      4: '天気予報と生成AIも「次の一歩」の連続',
      5: 'まとめ：ルールから未来をたどる道具'
    },
    total: 5,
    endTitle: '「次の一歩のルール」が、未来の姿を描く',
    endText: '自然の渦や楽器の設計も、貯金やローンの計算も、天気予報や生成AIも。すべて「前の結果から次の一歩を決める」数列の力でした。',
    canvasLabel: '手描き風のアニメーション。前の数から次の数へつながる鎖、フィボナッチの正方形と渦、ピアノの鍵盤と等比の周波数グラフ、ギターのフレット、等差と等比の階段、積立貯金とローンの残高グラフ、天気予報の予測とズレの広がり、生成AIの一語ずつの連鎖、まとめの3枚のカードを5つのシーンで表示します。',
    /* 厳密版（seq）の事例図鑑アイコンをそのまま使う。未登録なら null */
    exGlyph: function (a, b, c, d, e) {
      return UNITS.seq && UNITS.seq.exGlyph ? UNITS.seq.exGlyph(a, b, c, d, e) : null;
    },
    steps: STEPS_SEQ_STD,
    audioMs: STD_AUDIO_MS,
    prompts: SQS_PROMPTS,
    mathNotes: SQS_MATH_NOTES,
    missionGoals: SQS_MISSION_GOALS,
    draw: function () {
      if (S.sqs1A > 0.01) sqs1Draw(S.sqs1A);
      if (S.sqs2A > 0.01) sqs2Draw(S.sqs2A);
      if (S.sqs3A > 0.01) sqs3Draw(S.sqs3A);
      if (S.sqs4A > 0.01) sqs4Draw(S.sqs4A);
      if (S.sqs5A > 0.01) sqs5Draw(S.sqs5A);
    },
    resetState: function () { sqsResetAll(); },
    resetStep: function (st) { sqsResetStep(st); },
    alphas: [
      ['sqs1A', 'sqs1AT'], ['sqs2A', 'sqs2AT'], ['sqs3A', 'sqs3AT'],
      ['sqs4A', 'sqs4AT'], ['sqs5A', 'sqs5AT']
    ]
  });
}());
