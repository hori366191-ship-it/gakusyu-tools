/* ================================================================== */
/* 単元10（標準版）「統計 — データから「本当の傾向」と「偶然」を見抜く道具」 */
/*   src/units/std-10-stat.js                                          */
/*   厳密版 stat.js とは完全に分離したキー・状態・プロンプトを使う。      */
/*   （key: stat_std / S.sts* / ステップID sts1-*〜sts5-* /             */
/*     プロンプト sts_n・sts_hit / アルファ S.sts1A〜S.sts5A）            */
/*   build.mjs が template.html の IIFE 内（registerExternalUnit の位置） */
/*   へ結合する独立した断片。外側とは registerExternalUnit だけでつながる。 */
/* ================================================================== */
(function () {
  'use strict';

  var STS_TAU = Math.PI * 2;

  /* ------------------------------------------------------------------ */
  /* 音声の実測長（build 時に自動で埋まる。空なら dur だけで進行する）     */
  /* ------------------------------------------------------------------ */
  var STD_AUDIO_MS = {
    /*__AUTO_AUDIO_MS__*/
    'sts1-def': 9700,
    'sts1-why': 12120,
    'sts1-bridge': 10550,
    'sts2-mean': 13850,
    'sts2-causal': 11510,
    'sts2-spread': 21308,
    'sts3-poll': 12890,
    'sts3-ci': 13130,
    'sts3-play': 8655,
    'sts4-test': 23200,
    'sts4-play': 8066,
    'sts4-use': 15072,
    'sts5-recap': 11320,
    'sts5-close': 9600,
  };

  /* 各ステップの設計尺（tick の進み具合を ms から決める） */
  var T1_DUR = [10000, 10000, 9000];
  var T2_DUR = [10000, 9500, 11000];
  var T3_DUR = [10000, 10000, 8000];
  var T4_DUR = [12000, 8000, 10000];
  var T5_DUR = [9500, 8000];

  /* ------------------------------------------------------------------ */
  /* 小道具（文字サイズは 1280 で 軸11px・数値14px・見出し16px を下限に）  */
  /* ------------------------------------------------------------------ */
  function stsNarrow() { return W < 620; }
  function stsAs() { return fsAxis(); }
  function stsNote() { return fsNote(); }
  function stsVal() { return fsValue(); }
  function stsTitle() { return fsTitle(); }
  function stsLW() { return Math.max(1.3, 1.45 * fx()); }
  function stsCue(p, a, b) { return clamp((p - a) / ((b - a) || 1), 0, 1); }
  function stsRight() { return W - (W < 620 ? 54 : 58); }
  function stsFmt(v, n) { return v.toFixed(n == null ? 1 : n); }

  function stsReserve() {
    return (typeof sliderReserve === 'function') ? Math.max(sliderReserve(), 0) : 0;
  }

  /* 図の描画領域（体験中は下のスライダーぶんを空ける） */
  function stsBox() {
    var narrow = stsNarrow();
    var rs = stsReserve();
    var y1 = rs > 0 ? H - rs - H * 0.055 : H * 0.88;
    return {
      x0: W * (narrow ? 0.075 : 0.09),
      x1: W * (narrow ? 0.925 : 0.93),
      y0: H * (narrow ? 0.24 : 0.22),
      y1: Math.min(H * 0.88, y1)
    };
  }

  /* 点 */
  function stsDot(x, y, r, color, a) {
    if (a <= 0.01 || r <= 0.2) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, Math.max(1.2, r), 0, STS_TAU);
    ctx.fill();
    ctx.restore();
  }

  /* 角丸の箱（枠と塗り） */
  function stsBoxShape(x, y, w, h, r, a, stroke, fill) {
    if (a <= 0.01 || w <= 0.5 || h <= 0.5) return;
    ctx.save();
    ctx.globalAlpha = a;
    roundRectPath(x, y, w, h, Math.min(r, Math.min(w, h) * 0.28));
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = Math.max(1, 1.1 * fx());
      ctx.stroke();
    }
    ctx.restore();
  }

  /* 見出し（狭幅では「＝」の位置で2行に分ける） */
  function stsHeading(txt, alpha, yTop) {
    var str = String(txt);
    var s = stsTitle();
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
  function stsTopStrip(lines, alpha, yTop) {
    if (alpha <= 0.01) return;
    var y = yTop == null ? H * 0.075 : yTop;
    for (var i = 0; i < lines.length; i++) {
      var str = String(lines[i]);
      var s = (i === 0 && str.length <= 34) ? stsVal() : stsNote();
      text(str, W / 2, y, {
        size: s, weight: i === 0 ? 700 : 600, alpha: alpha,
        color: i === 0 ? C.ink : C.light, maxWidth: W * 0.94
      });
      y += s * 1.65;
    }
  }

  /* 下部キャプション */
  function stsCaption(lines, alpha, color) {
    if (alpha <= 0.01) return;
    var s = stsNote();
    var y = H * (W < 620 ? 0.945 : 0.935) - (lines.length - 1) * s * 1.45;
    for (var i = 0; i < lines.length; i++) {
      text(lines[i], W / 2, y + i * s * 1.45, {
        size: s, alpha: alpha, color: color || C.ink, maxWidth: W * 0.94
      });
    }
  }

  /* 円弧（画面座標） */
  function stsArc(cx, cy, r, a0, a1, color, alpha, width) {
    if (alpha <= 0.01 || r <= 0.5) return;
    var pts = [], N = Math.max(10, Math.round(Math.abs(a1 - a0) / 0.10)), i, t;
    for (i = 0; i <= N; i++) {
      t = a0 + (a1 - a0) * i / N;
      pts.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]);
    }
    inkPts(pts, {
      color: color || C.ink, width: width == null ? stsLW() : width,
      jitter: 0.18, seed: 91, alpha: alpha
    });
  }

  /* 決定的な擬似正規（Box-Muller。rnd は共通ヘルパー） */
  function stsGauss(i, seed) {
    var u = Math.max(1e-6, rnd(seed + i * 7.3 + 0.11));
    var v = rnd(seed + i * 3.1 + 0.57);
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(STS_TAU * v);
  }

  /* チェックマーク */
  function stsCheck(x, y, s, a, col) {
    inkPts([[x - s * 0.5, y], [x - s * 0.1, y + s * 0.42], [x + s * 0.62, y - s * 0.5]], {
      color: col || C.verm, width: Math.max(1.4, 1.8 * fx()), jitter: 0.12, seed: 95, alpha: a
    });
  }

  /* メガネの線画 */
  function stsGlasses(cx, cy, R, a) {
    if (a <= 0.01) return;
    stsArc(cx - R * 1.06, cy, R, 0, STS_TAU, C.ink, a, Math.max(1.6, 2.0 * fx()));
    stsArc(cx + R * 1.06, cy, R, 0, STS_TAU, C.ink, a, Math.max(1.6, 2.0 * fx()));
    stsArc(cx, cy - R * 0.18, R * 0.42, Math.PI * 0.15, Math.PI * 0.85, C.ink, a,
      Math.max(1.4, 1.7 * fx()));
    inkPts([[cx - R * 1.06 - R, cy], [cx - R * 1.06 - R * 1.55, cy - R * 0.25]], {
      color: C.ink, width: Math.max(1.4, 1.7 * fx()), jitter: 0.18, seed: 96, alpha: a
    });
    inkPts([[cx + R * 1.06 + R, cy], [cx + R * 1.06 + R * 1.55, cy - R * 0.25]], {
      color: C.ink, width: Math.max(1.4, 1.7 * fx()), jitter: 0.18, seed: 97, alpha: a
    });
    /* レンズのきらめき */
    inkPts([[cx - R * 1.30, cy - R * 0.36], [cx - R * 1.14, cy - R * 0.52]], {
      color: C.light, width: 1.2, jitter: 0.1, seed: 98, alpha: a * 0.7
    });
    inkPts([[cx + R * 0.82, cy - R * 0.36], [cx + R * 0.98, cy - R * 0.52]], {
      color: C.light, width: 1.2, jitter: 0.1, seed: 99, alpha: a * 0.7
    });
  }

  /* ================================================================== */
  /* 状態（sts 接頭辞だけを触る。厳密版 stat の S.stsN / S.sttX は触らない） */
  /* ================================================================== */
  function sts1Reset() { S.sts1Step = 0; S.sts1P = 0; }
  function sts2Reset() { S.sts2Step = 0; S.sts2P = 0; }
  function sts3Reset() { S.sts3Step = 0; S.sts3P = 0; }
  function sts4Reset() { S.sts4Step = 0; S.sts4P = 0; }
  function sts5Reset() { S.sts5Step = 0; S.sts5P = 0; }

  function stsResetAll() {
    var i;
    for (i = 1; i <= 5; i++) { S['sts' + i + 'A'] = 0; S['sts' + i + 'AT'] = 0; }
    S.stsNq = 200;
    S.stsHit = 55;
    sts1Reset();
    sts2Reset();
    sts3Reset();
    sts4Reset();
    sts5Reset();
  }

  /* 厳密版（stat.js）のシーン別アルファを落とす（切替時の残像防止） */
  function stsKillStrict() {
    var i;
    for (i = 1; i <= 6; i++) { S['st' + i + 'AT'] = 0; S['st' + i + 'A'] = 0; }
  }

  /* ステップ移動時：自単元のシーンだけを立て、厳密版の残像を落とす */
  function stsResetStep(st) {
    var n = st ? st.scene : 0, i;
    for (i = 1; i <= 5; i++) S['sts' + i + 'AT'] = (n === i) ? 1 : 0;
    sts1Reset();
    sts2Reset();
    sts3Reset();
    sts4Reset();
    sts5Reset();
    stsKillStrict();
  }

  function stsEnter(n) {
    var i;
    for (i = 1; i <= 5; i++) S['sts' + i + 'AT'] = (n === i) ? 1 : 0;
  }

  /* ================================================================== */
  /* Scene 1：統計ってざっくり何？                                        */
  /* ================================================================== */
  function sts1Enter(step) {
    stsEnter(1);
    sts1Reset();
    S.sts1Step = step;
    S.sts1P = 0;
  }
  function sts1Tick(step, ms) {
    S.sts1Step = step;
    S.sts1P = clamp(ms / (T1_DUR[step] || 9500), 0, 1);
  }

  /* 数字の点をかき集めて整列させる図 */
  function sts1DefDraw(a, p) {
    var narrow = stsNarrow();
    var as = stsAs(), nf = stsVal(), f = fx();
    var hb = stsHeading('統計 ＝ データから傾向と偶然を見抜く道具', a * 0.95, H * 0.045);
    var ra = stsCue(p, 0.02, 0.30);
    var ab = stsCue(p, 0.30, 0.54);
    var rb = stsCue(p, 0.48, 0.92);
    var i;

    /* 左（狭幅では上）：バラバラの点 */
    var sc = narrow
      ? { x0: W * 0.10, x1: W * 0.90, y0: H * 0.28, y1: H * 0.48 }
      : { x0: W * 0.09, x1: W * 0.44, y0: H * 0.27, y1: H * 0.78 };
    for (i = 0; i < 22; i++) {
      var px = lerp(sc.x0, sc.x1, rnd(11 + i * 3.7));
      var py = lerp(sc.y0, sc.y1, rnd(51 + i * 2.3));
      var on = clamp((ra * 22 - i) / 3, 0, 1);
      if (on > 0.01) {
        stsDot(px, py, Math.max(2.0, 2.7 * f),
          rnd(101 + i) > 0.55 ? C.light : C.ink, a * on * 0.8);
      }
    }
    text('バラバラのデータ', (sc.x0 + sc.x1) * 0.5, sc.y0 - stsNote() * 0.9, {
      size: as, color: C.light, alpha: a * ra, maxWidth: (sc.x1 - sc.x0) * 0.95
    });

    /* 矢印 */
    if (ab > 0.01) {
      if (narrow) {
        lineWithArrow(W * 0.5, H * 0.515, W * 0.5, lerp(H * 0.515, H * 0.565, ab),
          C.ink, Math.max(1.3, 1.6 * f), a * ab * 0.8);
      } else {
        lineWithArrow(W * 0.465, H * 0.52, lerp(W * 0.465, W * 0.525, ab), H * 0.52,
          C.ink, Math.max(1.3, 1.6 * f), a * ab * 0.8);
      }
    }

    /* 右（狭幅では下）：整理された棒 */
    var g = narrow
      ? { x0: W * 0.14, x1: W * 0.86, y0: H * 0.60, y1: H * 0.85 }
      : { x0: W * 0.58, x1: W * 0.90, y0: H * 0.30, y1: H * 0.78 };
    var heights = [0.22, 0.34, 0.46, 0.60, 0.76, 0.94];
    var bw = (g.x1 - g.x0) / heights.length * 0.62;
    for (i = 0; i < heights.length; i++) {
      var on2 = clamp(rb * 7 - i, 0, 1);
      if (on2 <= 0.01) continue;
      var cx = g.x0 + (g.x1 - g.x0) * (i + 0.5) / heights.length;
      var h = (g.y1 - g.y0) * heights[i] * on2;
      stsBoxShape(cx - bw / 2, g.y1 - h, bw, h, 2, a * 0.20, null,
        i >= 4 ? 'rgba(217,78,65,.34)' : 'rgba(43,91,132,.24)');
      inkPts([[cx - bw / 2, g.y1 - h], [cx - bw / 2, g.y1], [cx + bw / 2, g.y1],
        [cx + bw / 2, g.y1 - h]], {
        color: C.ink, width: Math.max(1, 1.15 * f), jitter: 0.16, seed: 200 + i, alpha: a * on2
      });
    }
    inkPts([[g.x0 - 4, g.y1], [g.x1 + 4, g.y1]], {
      color: C.ink, width: Math.max(1.1, 1.3 * f), jitter: 0.15, seed: 220, alpha: a * 0.8
    });
    text('傾向が見える', (g.x0 + g.x1) * 0.5, g.y1 + stsNote() * 1.5, {
      size: nf, color: C.verm, weight: 700, alpha: a * rb, maxWidth: g.x1 - g.x0 + 20
    });

    stsTopStrip(['バラバラ → 整理 → 傾向と偶然'],
      a * stsCue(p, 0.42, 0.72), Math.max(hb + stsVal() * 0.45, H * 0.175));
  }

  /* 世の中での使い道：3枚のカード */
  function sts1WhyDraw(a, p) {
    var narrow = stsNarrow();
    var as = stsAs(), nf = stsVal();
    var hb = stsHeading('数字にだまされないための道具', a * 0.95, H * 0.055);
    var items = [
      { t: '平均', s: 'ニュースの数字を読む' },
      { t: '当選確実', s: '選挙の予想を支える' },
      { t: '効果あり', s: '新薬やアプリの判定' }
    ];
    var i, ca = [];
    for (i = 0; i < 3; i++) ca.push(a * stsCue(p, 0.08 + i * 0.18, 0.34 + i * 0.18));

    if (narrow) {
      var cw = W * 0.80, chh = H * 0.13, gap = H * 0.032;
      var y0 = Math.max(hb + H * 0.04, H * 0.27);
      for (i = 0; i < 3; i++) {
        var yy = y0 + i * (chh + gap);
        stsBoxShape(W * 0.10, yy, cw, chh, 8, ca[i], 'rgba(34,34,34,.26)', '#FBF9F2');
        text(items[i].t, W * 0.16, yy + chh * 0.40, {
          size: nf, weight: 700, align: 'left', alpha: ca[i], maxWidth: cw * 0.46
        });
        text(items[i].s, W * 0.16, yy + chh * 0.72, {
          size: as, color: C.light, align: 'left', alpha: ca[i], maxWidth: cw * 0.66
        });
        stsCheck(W * 0.82, yy + chh * 0.52, Math.max(7, chh * 0.22), ca[i], C.verm);
      }
    } else {
      var gapX = W * 0.03;
      var cardW = (W * 0.82 - gapX * 2) / 3;
      var cardH = H * 0.30;
      var cy0 = Math.max(hb + H * 0.06, H * 0.33);
      for (i = 0; i < 3; i++) {
        var xx = W * 0.09 + i * (cardW + gapX);
        stsBoxShape(xx, cy0, cardW, cardH, 10, ca[i], 'rgba(34,34,34,.26)', '#FBF9F2');
        text(items[i].t, xx + cardW / 2, cy0 + cardH * 0.34, {
          size: nf, weight: 700, alpha: ca[i], maxWidth: cardW * 0.9
        });
        text(items[i].s, xx + cardW / 2, cy0 + cardH * 0.60, {
          size: as, color: C.light, alpha: ca[i], maxWidth: cardW * 0.86
        });
        stsCheck(xx + cardW / 2, cy0 + cardH * 0.80, Math.max(6, H * 0.026), ca[i], C.verm);
      }
    }

    stsCaption(narrow ? ['数字にだまされず、', '本当に正しい判断ができる']
      : ['数字にだまされず、本当に正しい判断ができるようになる'], a * stsCue(p, 0.5, 0.85) * 0.92);
  }

  /* メガネを通して数字を読む図 */
  function sts1BridgeDraw(a, p) {
    var narrow = stsNarrow();
    var as = stsAs(), nf = stsVal(), f = fx();
    var hb = stsHeading('数字の集まりを正しく読むメガネ', a * 0.95, H * 0.06);
    var ga = a * stsCue(p, 0.05, 0.42);

    var R = narrow ? Math.min(W * 0.12, H * 0.075) : Math.min(W * 0.105, H * 0.10);
    var cx = narrow ? W * 0.5 : W * 0.28;
    var cy = narrow ? H * 0.40 : H * 0.50;
    stsGlasses(cx, cy, R, ga);

    /* 右（狭幅では下）の棒グラフ */
    var g = narrow
      ? { x0: W * 0.16, x1: W * 0.84, y0: H * 0.62, y1: H * 0.86 }
      : { x0: W * 0.56, x1: W * 0.90, y0: H * 0.30, y1: H * 0.78 };
    var heights = [0.30, 0.48, 0.38, 0.66, 0.82];
    var bw = (g.x1 - g.x0) / heights.length * 0.58;
    var rb = a * stsCue(p, 0.22, 0.72);
    for (var i = 0; i < heights.length; i++) {
      var on = clamp(rb * 6 - i, 0, 1);
      if (on <= 0.01) continue;
      var bx = g.x0 + (g.x1 - g.x0) * (i + 0.5) / heights.length;
      var h = (g.y1 - g.y0) * heights[i] * on;
      stsBoxShape(bx - bw / 2, g.y1 - h, bw, h, 2, a * 0.18, null, 'rgba(43,91,132,.22)');
      inkPts([[bx - bw / 2, g.y1 - h], [bx - bw / 2, g.y1], [bx + bw / 2, g.y1],
        [bx + bw / 2, g.y1 - h]], {
        color: C.ink, width: Math.max(1, 1.1 * f), jitter: 0.15, seed: 260 + i, alpha: a * on
      });
    }
    inkPts([[g.x0 - 4, g.y1], [g.x1 + 4, g.y1]], {
      color: C.ink, width: 1.2, jitter: 0.12, seed: 280, alpha: a * 0.75
    });

    text(narrow ? '公式より先に、「読み方」を身につける' : '公式より先に、「数字の読み方」を身につける',
      W * 0.5, narrow ? H * 0.91 : H * 0.85, {
        size: nf, weight: 700, alpha: a * stsCue(p, 0.45, 0.85), maxWidth: W * 0.92
      });
    if (hb < 0) return;
  }

  function sts1Draw(a) {
    if (a <= 0.01) return;
    var step = S.sts1Step | 0;
    var p = S.sts1P || 0;
    if (step === 0) sts1DefDraw(a, p);
    else if (step === 1) sts1WhyDraw(a, p);
    else sts1BridgeDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 2：平均のワナと、思い込みを見抜く                              */
  /* ================================================================== */
  function sts2Enter(step) {
    stsEnter(2);
    sts2Reset();
    S.sts2Step = step;
    S.sts2P = 0;
  }
  function sts2Tick(step, ms) {
    S.sts2Step = step;
    S.sts2P = clamp(ms / (T2_DUR[step] || 9500), 0, 1);
  }

  var STS_MEAN_BASE = [20, 22, 24, 25, 25, 26, 27, 29, 30];
  function stsMean(v) {
    var s = 0, i;
    for (i = 0; i < v.length; i++) s += v[i];
    return s / v.length;
  }
  function stsMedian(v) {
    var w = v.slice().sort(function (p, q) { return p - q; });
    var n = w.length;
    return n % 2 ? w[(n - 1) / 2] : (w[n / 2 - 1] + w[n / 2]) / 2;
  }
  function stsSalaryVals(outT) {
    var v = STS_MEAN_BASE.slice();
    v.push(lerp(30, 250, outT));
    return v;
  }

  /* 月収の棒グラフ＋平均線・中央値線 */
  function sts2MeanDraw(a, p) {
    var narrow = stsNarrow();
    var as = stsAs(), nf = stsVal(), f = fx();
    var b = stsBox();
    var hb = stsHeading('平均のワナと、思い込みを見抜く', a * 0.95, H * 0.05);
    var outT = stsCue(p, 0.26, 0.70);
    var vals = stsSalaryVals(outT);
    var mv = stsMean(vals), mdn = stsMedian(vals);
    var vmax = 260;
    var gx0 = b.x0 + W * (narrow ? 0.10 : 0.075);
    var gx1 = b.x1 - W * 0.02;
    var yt = Math.max(hb + stsVal() * 0.6, H * 0.25);
    var yb = b.y1 - H * 0.035;
    var yOf = function (v) { return yb - clamp(v, 0, vmax) / vmax * (yb - yt); };
    var i;

    /* 目盛り */
    var ticks = [0, 100, 200];
    for (i = 0; i < ticks.length; i++) {
      var ty = yOf(ticks[i]);
      inkPts([[gx0 - 4, ty], [gx1 + 2, ty]], {
        color: C.ink, width: 1, jitter: 0.1, seed: 300 + i, alpha: a * (ticks[i] === 0 ? 0.5 : 0.14)
      });
      text(String(ticks[i]), gx0 - as * 0.6, ty, {
        size: as, align: 'right', alpha: a * 0.85, maxWidth: W * 0.12
      });
    }
    text('万円', gx0 - as * 0.6, yt - as * 1.2, {
      size: as, align: 'right', alpha: a * 0.7, maxWidth: W * 0.12
    });

    /* 棒 */
    var n = vals.length;
    var bw = (gx1 - gx0) / n * 0.60;
    for (i = 0; i < n; i++) {
      var cx = gx0 + (gx1 - gx0) * (i + 0.5) / n;
      var v = vals[i];
      var isOut = (i === n - 1 && outT > 0.2);
      var topV = Math.min(v, vmax);
      var yTop = yOf(topV);
      var h = yb - yTop;
      if (h < 0.6) continue;
      stsBoxShape(cx - bw / 2, yTop, bw, h, 2, a * 0.20, null,
        isOut ? 'rgba(217,78,65,.40)' : 'rgba(43,91,132,.24)');
      inkPts([[cx - bw / 2, yTop], [cx - bw / 2, yb], [cx + bw / 2, yb], [cx + bw / 2, yTop]], {
        color: isOut ? C.verm : C.ink, width: Math.max(1, 1.15 * f),
        jitter: 0.14, seed: 320 + i, alpha: a
      });
    }
    inkPts([[gx0 - 4, yb], [gx1 + 2, yb]], {
      color: C.ink, width: Math.max(1.1, 1.3 * f), jitter: 0.12, seed: 340, alpha: a * 0.8
    });

    /* 平均線（朱・動く） */
    var my = yOf(mv);
    inkPts([[gx0, my], [gx1, my]], {
      color: C.verm, width: Math.max(1.7, 2.1 * f), jitter: 0.12, seed: 351,
      alpha: a * 0.95, dash: [7, 5]
    });
    text('平均 ' + stsFmt(mv, 1), gx0 + 4, my - nf * 0.9, {
      size: nf, color: C.verm, weight: 700, align: 'left', alpha: a, maxWidth: W * 0.4
    });

    /* 中央値線（藍・動かない） */
    var ky = yOf(mdn);
    inkPts([[gx0, ky], [gx1, ky]], {
      color: C.indigo, width: Math.max(1.5, 1.8 * f), jitter: 0.1, seed: 352, alpha: a * 0.95
    });
    text('真ん中の値 ' + stsFmt(mdn, 1), gx0, ky + nf * 1.35, {
      size: nf, color: C.indigo, weight: 700, align: 'left', alpha: a, maxWidth: W * 0.5
    });

    stsTopStrip([
      '平均 ' + stsFmt(mv, 1) + '万円 ／ 真ん中の値 ' + stsFmt(mdn, 1) + '万円',
      outT > 0.45 ? '1人だけ飛び抜けた収入があると、平均だけが引っ張られる'
        : '9人の月収に、1人だけ超高収入の人が加わると…'
    ], a, Math.max(hb + stsVal() * 0.35, H * 0.165));

    stsCaption(narrow ? ['平均だけでなく、', '真ん中の値も見れば実態がつかめる']
      : ['平均だけでなく、小さい順に並べた「真ん中の値」も見れば実態をつかめる'],
      a * stsCue(p, 0.55, 0.9) * 0.92);
  }

  /* 相関と因果の取り違え（アイスと水難事故） */
  function sts2CausalDraw(a, p) {
    var narrow = stsNarrow();
    var as = stsAs(), nf = stsVal(), f = fx();
    var b = stsBox();
    var hb = stsHeading('一緒に増えても、原因とは限らない', a * 0.95, H * 0.055);
    var rv = stsCue(p, 0.08, 0.42);
    var rx = stsCue(p, 0.42, 0.72);
    var ra = stsCue(p, 0.60, 0.92);
    var cx = W / 2;
    var yTop = Math.max(hb + H * 0.07, H * 0.30) + (narrow ? H * 0.02 : H * 0.03);
    var yBot = yTop + (b.y1 - yTop) * (narrow ? 0.50 : 0.55);
    var dx = narrow ? W * 0.28 : W * 0.26;
    var nw = narrow ? W * 0.30 : Math.min(W * 0.20, 170);
    var nh = narrow ? H * 0.095 : Math.min(H * 0.14, 74);

    var node = function (x, y, title, sub, alpha, col) {
      stsBoxShape(x - nw / 2, y - nh / 2, nw, nh, 8, alpha,
        'rgba(34,34,34,.34)', '#FBF9F2');
      text(title, x, y - nh * 0.10, {
        size: nf, weight: 700, alpha: alpha, maxWidth: nw * 0.94,
        color: col || C.ink
      });
      text(sub, x, y + nh * 0.25, {
        size: as, color: C.light, alpha: alpha * 0.9, maxWidth: nw * 0.94
      });
    };

    node(cx, yTop, '暑い気温', '本当の原因', a * rv, C.verm);
    node(cx - dx, yBot, 'アイス', '売れる', a * rv, C.indigo);
    node(cx + dx, yBot, '水難事故', '増える', a * rv, C.indigo);

    /* 下の2つを結ぶ点線（相関）と ×（因果ではない） */
    if (rx > 0.01) {
      inkPts([[cx - dx + nw * 0.50, yBot], [cx + dx - nw * 0.50, yBot]], {
        color: C.light, width: 1.4, jitter: 0.12, seed: 401, alpha: a * rx * 0.85, dash: [6, 5]
      });
      var mx = cx, my = yBot + nh * 0.62;
      var xa = a * rx;
      inkPts([[mx - nf * 0.6, my - nf * 0.6], [mx + nf * 0.6, my + nf * 0.6]], {
        color: C.verm, width: Math.max(1.8, 2.4 * f), jitter: 0.1, seed: 402, alpha: xa
      });
      inkPts([[mx + nf * 0.6, my - nf * 0.6], [mx - nf * 0.6, my + nf * 0.6]], {
        color: C.verm, width: Math.max(1.8, 2.4 * f), jitter: 0.1, seed: 403, alpha: xa
      });
      text('相関 ≠ 因果', cx, my + nf * 1.5, {
        size: nf, color: C.verm, weight: 700, alpha: xa, maxWidth: W * 0.8
      });
    }

    /* 気温から左右への矢印 */
    if (ra > 0.01) {
      var targets = [[cx - dx, -1], [cx + dx, 1]];
      for (var i = 0; i < targets.length; i++) {
        var tx = targets[i][0];
        var sy = yTop + nh * 0.52;
        var ey = yBot - nh * 0.56;
        var bx = lerp(cx, tx, 0.78);
        lineWithArrow(lerp(cx, tx, 0.16), sy, lerp(cx, bx, ra), lerp(sy, ey, ra),
          C.verm, Math.max(1.5, 1.9 * f), a * ra * 0.9);
      }
    }

    stsCaption(narrow ? ['本当の原因は、どちらも「暑い気温」']
      : ['アイスが売れる日と水難事故が増える日の、本当の原因はどちらも「暑い気温」'],
      a * stsCue(p, 0.66, 0.95) * 0.92);
  }

  /* 平均は同じでも、ばらつきが違う */
  var STS_SP_A = [], STS_SP_B = [];
  (function () {
    var i;
    for (i = 0; i < 24; i++) {
      STS_SP_A.push(clamp(50 + 4 * stsGauss(i, 301), 10, 90));
      STS_SP_B.push(clamp(50 + 14 * stsGauss(i, 907), 5, 95));
    }
  }());

  function sts2SpreadDraw(a, p) {
    var narrow = stsNarrow();
    var as = stsAs(), nf = stsVal(), f = fx();
    var b = stsBox();
    var hb = stsHeading('平均だけでなく、ばらつきも見る', a * 0.95, H * 0.055);
    var x0 = b.x0 + W * (narrow ? 0.10 : 0.085);
    var x1 = b.x1 - W * 0.02;
    var top = Math.max(hb + H * 0.06, H * 0.29);
    var rowH = Math.min(H * 0.19, (b.y1 - top) * 0.34);
    var yA = top + rowH * 1.05;
    var yB = top + rowH * 2.35;
    var xOf = function (v) { return x0 + clamp(v, 0, 100) / 100 * (x1 - x0); };
    var rows = [
      { vals: STS_SP_A, y: yA, col: C.indigo, label: 'きっちり固まる', sub: 'ばらつき 小' },
      { vals: STS_SP_B, y: yB, col: C.verm, label: '広く散らばる', sub: 'ばらつき 大' }
    ];
    var i, j;

    for (i = 0; i < rows.length; i++) {
      var r = rows[i];
      var ra = a * stsCue(p, 0.10 + i * 0.18, 0.42 + i * 0.18);
      if (ra <= 0.01) continue;
      inkPts([[x0, r.y + rowH * 0.55], [x1, r.y + rowH * 0.55]], {
        color: C.ink, width: 1, jitter: 0.1, seed: 500 + i, alpha: ra * 0.35
      });
      /* 平均50の目安線 */
      inkPts([[xOf(50), r.y - rowH * 0.45], [xOf(50), r.y + rowH * 0.45]], {
        color: C.ink, width: 1.1, jitter: 0.1, seed: 510 + i, alpha: ra * 0.4, dash: [4, 4]
      });
      for (j = 0; j < r.vals.length; j++) {
        var on = clamp(ra * r.vals.length - j, 0, 1);
        if (on <= 0.01) continue;
        var jitterY = (rnd(601 + i * 97 + j * 3.3) - 0.5) * rowH * 0.55;
        stsDot(xOf(r.vals[j]), r.y + jitterY, Math.max(2.0, 2.7 * f), r.col, a * on * 0.85);
      }
      text(r.sub, x0 - as * 0.6, r.y, {
        size: nf, color: r.col, weight: 700, align: 'right', alpha: a * ra,
        maxWidth: W * 0.26
      });
      text(r.label, x1, r.y - rowH * 0.52, {
        size: as, color: r.col, weight: 700, align: 'right', alpha: a * ra,
        maxWidth: W * 0.36
      });
    }

    /* 目盛り */
    var ticks = [0, 50, 100];
    for (i = 0; i < ticks.length; i++) {
      text(ticks[i] + '点', xOf(ticks[i]), yB + rowH * 0.68, {
        size: as, alpha: a * 0.8, maxWidth: W * 0.16
      });
    }

    stsTopStrip(['どちらも平均 50 点 ／ でも散らばりが違う'],
      a * stsCue(p, 0.35, 0.7), Math.max(hb + stsVal() * 0.35, H * 0.17));
    stsCaption(narrow ? ['平均とばらつきを一緒に見ると、', '本当の姿が見えてくる']
      : ['平均とばらつきを一緒に見ると、テストも工場の品質も本当の姿が見えてくる'],
      a * stsCue(p, 0.55, 0.9) * 0.92);
  }

  function sts2Draw(a) {
    if (a <= 0.01) return;
    var step = S.sts2Step | 0;
    var p = S.sts2P || 0;
    if (step === 0) sts2MeanDraw(a, p);
    else if (step === 1) sts2CausalDraw(a, p);
    else sts2SpreadDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 3：全員に聞かなくても全体が分かる                              */
  /* ================================================================== */
  function sts3Enter(step) {
    stsEnter(3);
    sts3Reset();
    S.sts3Step = step;
    S.sts3P = 0;
  }
  function sts3Tick(step, ms) {
    S.sts3Step = step;
    S.sts3P = clamp(ms / (T3_DUR[step] || 9500), 0, 1);
  }

  /* 真の支持率（画面では見えない前提の値） */
  var STS_P0 = 0.54;
  function stsMargin(n) {
    return 1.96 * Math.sqrt(STS_P0 * (1 - STS_P0) / Math.max(1, n)) * 100;
  }
  function stsPct(p) {
    return (p * 100 < 0.1) ? '0.1%未満' : (p * 100).toFixed(1) + '%';
  }

  /* 有権者の点群から、偏りなく一部を選ぶ図 */
  function sts3PollDraw(a, p) {
    var narrow = stsNarrow();
    var as = stsAs(), nf = stsVal(), f = fx();
    var b = stsBox();
    var hb = stsHeading('全員に聞かなくても、全体が分かる', a * 0.95, H * 0.05);
    var cols = 12, rows = 8;
    var gx0 = b.x0 + W * 0.02, gx1 = b.x1 - W * 0.02;
    var gy0 = Math.max(hb + H * 0.07, H * 0.30);
    var gy1 = b.y1 - H * 0.045;
    var cw = (gx1 - gx0) / cols, ch = (gy1 - gy0) / rows;
    var ra = stsCue(p, 0.02, 0.40);
    var rp = stsCue(p, 0.38, 0.78);
    var i, j, k = 0;

    for (j = 0; j < rows; j++) {
      for (i = 0; i < cols; i++) {
        var px = gx0 + (i + 0.5) * cw, py = gy0 + (j + 0.5) * ch;
        var on = clamp((ra * cols * rows - k) / 10, 0, 1);
        if (on <= 0.01) { k++; continue; }
        var picked = (k % 7 === 2);
        var pk = picked ? clamp((rp * cols * rows - k) / 8, 0, 1) : 0;
        stsDot(px, py, Math.max(2.2, 3.0 * f), picked ? C.indigo : C.light,
          a * on * (picked ? lerp(0.4, 1, pk) : 0.55));
        if (picked && pk > 0.55) {
          ctx.save();
          ctx.globalAlpha = a * (pk - 0.55) * 1.8;
          ctx.strokeStyle = C.indigo;
          ctx.lineWidth = Math.max(1, 1.1 * f);
          ctx.beginPath();
          ctx.arc(px, py, Math.max(5.2, 7.0 * f), 0, STS_TAU);
          ctx.stroke();
          ctx.restore();
        }
        k++;
      }
    }

    text('全体（母集団）', W / 2, gy1 + as * 1.5, {
      size: as, alpha: a * 0.85, maxWidth: W * 0.7
    });
    text('偏りなく選んだ一部＝標本', W / 2, gy0 - as * 1.0, {
      size: nf, color: C.indigo, weight: 700, alpha: a * rp, maxWidth: W * 0.9
    });

    stsCaption(narrow ? ['一部から全体の割合を推理できる']
      : ['偏りなく選んだ一部から、全体の割合を推理できる'], a * stsCue(p, 0.55, 0.9) * 0.92);
  }

  /* 信頼区間の数直線（38〜70%） */
  function stsCIDraw(a, n, opts) {
    opts = opts || {};
    var narrow = stsNarrow();
    var b = stsBox();
    var x0 = b.x0 + W * (narrow ? 0.045 : 0.035);
    var x1 = b.x1 - W * 0.02;
    var yc = b.y0 + (b.y1 - b.y0) * (narrow ? 0.38 : 0.42);
    var min = 38, max = 70;
    var xOf = function (v) { return x0 + (clamp(v, min, max) - min) / (max - min) * (x1 - x0); };
    var as = stsAs(), nf = stsVal();
    var E = stsMargin(n);
    var lo = STS_P0 * 100 - E, hi = STS_P0 * 100 + E;
    var found = lo > 50;
    var bandH = Math.max(18, H * 0.085);
    var i;

    /* 軸 */
    inkPts([[x0, yc], [x1, yc]], {
      color: C.ink, width: Math.max(1.1, 1.3 * fx()), jitter: 0.1, seed: 600, alpha: a * 0.8
    });
    var ticks = [40, 45, 50, 55, 60, 65];
    for (i = 0; i < ticks.length; i++) {
      inkPts([[xOf(ticks[i]), yc - 4], [xOf(ticks[i]), yc + 4]], {
        color: C.ink, width: 1, jitter: 0.08, seed: 610 + i, alpha: a * 0.5
      });
      text(ticks[i] + '%', xOf(ticks[i]), yc + as * 1.45, {
        size: as, alpha: a * 0.85, maxWidth: W * 0.12
      });
    }

    /* 過半数の線 */
    inkPts([[xOf(50), yc - bandH * 1.5], [xOf(50), yc + bandH * 1.5]], {
      color: C.ink, width: Math.max(1.2, 1.5 * fx()), jitter: 0.1,
      seed: 620, alpha: a * 0.75, dash: [5, 4]
    });
    text('50%（過半数）', xOf(50), yc - bandH * 1.8, {
      size: as, weight: 700, alpha: a * 0.9, maxWidth: W * 0.3
    });

    /* 誤差の帯 */
    ctx.save();
    ctx.globalAlpha = a * 0.20;
    ctx.fillStyle = found ? 'rgba(217,78,65,.95)' : 'rgba(43,91,132,.85)';
    ctx.fillRect(xOf(lo), yc - bandH / 2, Math.max(2, xOf(hi) - xOf(lo)), bandH);
    ctx.restore();
    var col = found ? C.verm : C.indigo;
    inkPts([[xOf(lo), yc - bandH / 2], [xOf(hi), yc - bandH / 2]], {
      color: col, width: 1.4, jitter: 0.1, seed: 630, alpha: a * 0.9
    });
    inkPts([[xOf(lo), yc + bandH / 2], [xOf(hi), yc + bandH / 2]], {
      color: col, width: 1.4, jitter: 0.1, seed: 631, alpha: a * 0.9
    });
    inkPts([[xOf(lo), yc - bandH / 2], [xOf(lo), yc + bandH / 2]], {
      color: col, width: 1.2, jitter: 0, seed: 632, alpha: a * 0.9
    });
    inkPts([[xOf(hi), yc - bandH / 2], [xOf(hi), yc + bandH / 2]], {
      color: col, width: 1.2, jitter: 0, seed: 633, alpha: a * 0.9
    });
    stsDot(xOf(54), yc, Math.max(3.0, 3.8 * fx()), C.ink, a);

    /* 読み取り */
    var fy = Math.min(b.y1 - nf * 2.4, yc + bandH / 2 + nf * 2.0);
    text('調査 ' + Math.round(n) + '人：54.0% ± 誤差 ' + E.toFixed(1) + '%', W / 2, fy, {
      size: nf, weight: 700, alpha: a, maxWidth: W * 0.94
    });
    text('本当の支持率がありそうな幅：' + lo.toFixed(1) + '% 〜 ' + hi.toFixed(1) + '%',
      W / 2, fy + nf * 1.5, {
        size: nf, weight: 700, color: col, alpha: a, maxWidth: W * 0.94
      });
    if (!opts.noBadge) {
      var badgeY = Math.min(b.y1 - nf * 0.5, fy + nf * 3.0);
      if (found) {
        text('当確！', W / 2, badgeY, {
          size: nf, weight: 700, color: C.verm, alpha: a, maxWidth: W * 0.4
        });
      } else {
        text('50%をまたいでいるので、まだ当落は不明', W / 2, badgeY, {
          size: as, alpha: a * 0.92, maxWidth: W * 0.94
        });
      }
    }
    return { found: found, E: E, lo: lo, hi: hi };
  }

  function sts3CIDraw(a, p) {
    var hb = stsHeading('人数が増えるほど、幅は狭くなる', a * 0.95, H * 0.05);
    var n = 50 + (2000 - 50) * easeInOutCubic(stsCue(p, 0.10, 0.92));
    stsTopStrip(['調べる人数を増やすと、予想の幅がギュッと縮む'],
      a * stsCue(p, 0.25, 0.55), Math.max(hb + stsVal() * 0.35, H * 0.165));
    stsCIDraw(a, n);
  }

  function sts3PlayDraw(a) {
    var hb = stsHeading('人数を動かして、幅を確かめよう', a * 0.95, H * 0.05);
    var n = clamp(S.stsNq || 200, 50, 2000);
    stsTopStrip(['スライダーで人数を変えると、予想の幅が変わる'],
      a, Math.max(hb + stsVal() * 0.35, H * 0.165));
    stsCIDraw(a, n, { noBadge: false });
  }

  function sts3Draw(a) {
    if (a <= 0.01) return;
    var step = S.sts3Step | 0;
    var p = S.sts3P || 0;
    if (step === 0) sts3PollDraw(a, p);
    else if (step === 1) sts3CIDraw(a, p);
    else sts3PlayDraw(a);
  }

  /* ================================================================== */
  /* Scene 4：「本当に効いた」と「ただの偶然」を見分ける                  */
  /* ================================================================== */
  function sts4Enter(step) {
    stsEnter(4);
    sts4Reset();
    S.sts4Step = step;
    S.sts4P = 0;
  }
  function sts4Tick(step, ms) {
    S.sts4Step = step;
    S.sts4P = clamp(ms / (T4_DUR[step] || 9500), 0, 1);
  }

  var STS_MU = 50, STS_SIG = 5;
  function stsZ(x) { return (x - STS_MU) / STS_SIG; }
  function stsPValue(x) { return 0.5 * (1 - erf(stsZ(x) / Math.SQRT2)); }

  function stsBellGeo() {
    var b = stsBox();
    var x0 = b.x0 + W * 0.02;
    var x1 = b.x1 - W * 0.01;
    var yt = b.y0 + H * 0.045;
    var hf = stsNarrow() ? 0.52 : 0.62;
    var yb = yt + (b.y1 - yt) * hf;
    var vmin = 33, vmax = 70;
    return {
      x0: x0, x1: x1, yt: yt, yb: yb, vmin: vmin, vmax: vmax,
      xOf: function (v) { return x0 + (clamp(v, vmin, vmax) - vmin) / (vmax - vmin) * (x1 - x0); },
      yOf: function (v) {
        var d = Math.exp(-0.5 * Math.pow((v - STS_MU) / STS_SIG, 2));
        return yb - d * (yb - yt);
      }
    };
  }

  /* 釣鐘の右側の塗り（from 〜 vmax） */
  function stsBellTail(a, g, from, color, alpha) {
    if (alpha <= 0.01) return;
    var pts = [], i, n = 48;
    pts.push([g.xOf(from), g.yb]);
    for (i = 0; i <= n; i++) {
      var v = lerp(from, g.vmax, i / n);
      pts.push([g.xOf(v), g.yOf(v)]);
    }
    pts.push([g.xOf(g.vmax), g.yb]);
    ctx.save();
    ctx.globalAlpha = alpha * 0.28;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    ctx.fill();
    ctx.clip();
    ctx.globalAlpha = alpha * 0.5;
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    var gy0 = g.yt - 10, gy1 = g.yb + 4;
    var step = Math.max(7, 9 * fx());
    for (var d = g.xOf(from) - (gy1 - gy0); d < g.x1 + 10; d += step) {
      ctx.beginPath();
      ctx.moveTo(d, gy1);
      ctx.lineTo(d + (gy1 - gy0), gy0);
      ctx.stroke();
    }
    ctx.restore();
  }

  function stsBellBase(a, g) {
    var pts = [], i, n = 96, as = stsAs();
    for (i = 0; i <= n; i++) {
      var v = lerp(g.vmin, g.vmax, i / n);
      pts.push([g.xOf(v), g.yOf(v)]);
    }
    inkPts([[g.x0, g.yb], [g.x1, g.yb]], {
      color: C.ink, width: Math.max(1.2, 1.4 * fx()), jitter: 0.1, seed: 701, alpha: a * 0.85
    });
    inkPts([[g.x0, g.yb], [g.x0, g.yt]], {
      color: C.ink, width: 1.2, jitter: 0.1, seed: 703, alpha: a * 0.6
    });
    text('起きやすさ（確率）', g.x0 + as * 0.4, g.yt - as * 0.5, {
      size: as, color: C.light, align: 'left', alpha: a * 0.88, maxWidth: W * 0.34
    });
    inkPts(pts, {
      color: C.ink, width: Math.max(1.8, 2.2 * fx()), jitter: 0.14, seed: 702, alpha: a
    });
    var ticks = [40, 50, 60, 70];
    for (i = 0; i < ticks.length; i++) {
      inkPts([[g.xOf(ticks[i]), g.yb], [g.xOf(ticks[i]), g.yb + 4]], {
        color: C.ink, width: 1, jitter: 0.08, seed: 710 + i, alpha: a * 0.5
      });
      text(String(ticks[i]), g.xOf(ticks[i]), g.yb + as * 1.4, {
        size: as, alpha: a * 0.85, maxWidth: W * 0.14
      });
    }
    text('100人中「良い」と答えた人数', W / 2, g.yb + as * 3.0, {
      size: as, alpha: a * 0.8, maxWidth: W * 0.9
    });
    inkPts([[g.xOf(STS_MU), g.yb], [g.xOf(STS_MU), g.yOf(STS_MU) - 6]], {
      color: C.light, width: 1.2, jitter: 0, seed: 720, alpha: a * 0.45, dash: [4, 4]
    });
  }

  function sts4TestDraw(a, p) {
    var narrow = stsNarrow();
    var as = stsAs(), nf = stsVal();
    var b = stsBox();
    var hb = stsHeading('「本当に効いた」と「ただの偶然」', a * 0.95, H * 0.045);
    var g = stsBellGeo();
    stsBellBase(a, g);
    var ta = a * stsCue(p, 0.28, 0.70);
    var xCrit = STS_MU + 1.6448536 * STS_SIG;   /* 約58.2人 → 59人以上 */
    stsBellTail(a, g, xCrit, C.verm, ta);
    inkPts([[g.xOf(xCrit), g.yb], [g.xOf(xCrit), g.yOf(xCrit) - 4]], {
      color: C.verm, width: 1.6, jitter: 0, seed: 730, alpha: ta
    });
    text('右端5%（59人以上）', g.xOf(xCrit) + as * 0.4, g.yt + nf * 0.35, {
      size: as, color: C.verm, weight: 700, align: 'left', alpha: ta, maxWidth: W * 0.36
    });

    stsTopStrip([
      narrow ? '差がなくても、偶然で右端に届くことがある'
        : '差がなくても、偶然で右端に届くことがある（100回に5回）',
      'めったに起きない右端を超えたら「偶然とは言いにくい」'
    ], a, Math.max(hb + stsVal() * 0.35, H * 0.165));

    text('差なし（五分五分）なら平均50人', g.x0 + as * 0.4, g.yt + nf * 1.5, {
      size: as, color: C.light, align: 'left', alpha: a * 0.9, maxWidth: W * 0.46
    });
    stsCaption(narrow ? ['めったに起きない結果なら', '「効果あり」と判断できる']
      : ['めったに起きない結果なら、「偶然とは言いにくい＝効果あり」と判断できる'],
      ta * 0.95);
  }

  function sts4PlayDraw(a) {
    var narrow = stsNarrow();
    var as = stsAs(), nf = stsVal();
    var hb = stsHeading('何人以上なら「偶然」を超える？', a * 0.95, H * 0.045);
    var g = stsBellGeo();
    stsBellBase(a, g);
    var x = clamp(S.stsHit || 55, 50, 75);
    var pv = stsPValue(x);
    var sig = pv < 0.05;
    stsBellTail(a, g, x, C.verm, a * 0.95);
    inkPts([[g.xOf(x), g.yb], [g.xOf(x), g.yt + nf * 0.4]], {
      color: C.verm, width: Math.max(2.0, 2.6 * fx()), jitter: 0.1, seed: 760, alpha: a
    });
    stsDot(g.xOf(x), g.yb, Math.max(4.2, 5.4 * fx()), C.verm, a);
    text(Math.round(x) + '人', g.xOf(x), g.yt + nf * 0.2, {
      size: nf, color: C.verm, weight: 700, alpha: a, maxWidth: W * 0.3
    });

    stsTopStrip([
      '「良い」と答えた人：' + Math.round(x) + '人',
      '偶然でこれ以上になる確率：' + stsPct(pv) + (sig ? '（5%未満）' : '')
    ], a, Math.max(hb + stsVal() * 0.35, H * 0.165));

    var y = g.yb + as * 3.0;
    text(sig ? '偶然とは言いにくい → 効果ありと判断' : 'まだ偶然の範囲 → 判断できない',
      W / 2, Math.min(y + nf * 1.8, stsBox().y1 - nf * 0.4), {
        size: nf, weight: 700, color: sig ? C.verm : C.ink, alpha: a, maxWidth: W * 0.94
      });
  }

  /* 新薬・アプリ・工場の3つの使い道 */
  function sts4UseDraw(a, p) {
    var narrow = stsNarrow();
    var as = stsAs(), nf = stsVal(), f = fx();
    var hb = stsHeading('思い込みを除く、確かめ方', a * 0.95, H * 0.055);
    var items = [
      { t: '新薬の治験', s: '偽の薬と比べる' },
      { t: 'アプリの改善', s: 'A画面とB画面を比べる' },
      { t: '工場の品質', s: 'ズレを早く見つける' }
    ];
    var i;

    var panel = function (x, y, w, h, idx, alpha) {
      stsBoxShape(x, y, w, h, 9, alpha, 'rgba(34,34,34,.26)', '#FBF9F2');
      text(items[idx].t, x + w / 2, y + h * 0.22, {
        size: nf, weight: 700, alpha: alpha, maxWidth: w * 0.9
      });
      text(items[idx].s, x + w / 2, y + h * 0.78, {
        size: as, color: C.light, alpha: alpha * 0.92, maxWidth: w * 0.9
      });
      var cy = y + h * 0.48;
      if (idx === 0) {
        stsArc(x + w * 0.34, cy, Math.max(6, h * 0.07), 0, STS_TAU, C.indigo, alpha,
          Math.max(1.2, 1.5 * f));
        stsArc(x + w * 0.66, cy, Math.max(6, h * 0.07), 0, STS_TAU, C.verm, alpha,
          Math.max(1.2, 1.5 * f));
        inkPts([[x + w * 0.34, cy], [x + w * 0.66, cy]], {
          color: C.ink, width: 1, jitter: 0, seed: 801, alpha: alpha * 0.6
        });
      } else if (idx === 1) {
        stsBoxShape(x + w * 0.18, cy - h * 0.09, w * 0.26, h * 0.18, 3, alpha,
          'rgba(43,91,132,.55)', null);
        stsBoxShape(x + w * 0.56, cy - h * 0.09, w * 0.26, h * 0.18, 3, alpha,
          'rgba(217,78,65,.55)', null);
        lineWithArrow(x + w * 0.46, cy, x + w * 0.54, cy, C.ink, 1.2, alpha * 0.8);
      } else {
        var lx0 = x + w * 0.20, lx1 = x + w * 0.80;
        inkPts([[lx0, cy], [lx1, cy]], {
          color: C.ink, width: 1.1, jitter: 0.1, seed: 802, alpha: alpha * 0.5
        });
        var pts = [], k;
        for (k = 0; k <= 10; k++) {
          pts.push([lerp(lx0, lx1, k / 10), cy - Math.sin(k * 0.9) * h * 0.045]);
        }
        inkPts(pts, { color: C.indigo, width: Math.max(1.4, 1.7 * f), jitter: 0.1, seed: 803, alpha: alpha });
        stsDot(lerp(lx0, lx1, 0.82), cy - h * 0.10, Math.max(2.4, 3.0 * f), C.verm, alpha);
      }
    };

    if (narrow) {
      var chh = H * 0.155, gap = H * 0.025;
      var y0 = Math.max(hb + H * 0.04, H * 0.28);
      for (i = 0; i < 3; i++) {
        panel(W * 0.08, y0 + i * (chh + gap), W * 0.84, chh, i, a * stsCue(p, 0.08 + i * 0.14, 0.34 + i * 0.14));
      }
    } else {
      var gapX = W * 0.025;
      var cw = (W * 0.84 - gapX * 2) / 3;
      var ch = H * 0.34;
      var yy0 = Math.max(hb + H * 0.07, H * 0.34);
      for (i = 0; i < 3; i++) {
        panel(W * 0.08 + i * (cw + gapX), yy0, cw, ch, i, a * stsCue(p, 0.08 + i * 0.14, 0.34 + i * 0.14));
      }
    }

    stsCaption(narrow ? ['どれも「比べて確かめる」統計の力']
      : ['新薬もアプリも工場も、比べて確かめる統計の力が支えている'],
      a * stsCue(p, 0.5, 0.9) * 0.92);
  }

  function sts4Draw(a) {
    if (a <= 0.01) return;
    var step = S.sts4Step | 0;
    var p = S.sts4P || 0;
    if (step === 0) sts4TestDraw(a, p);
    else if (step === 1) sts4PlayDraw(a);
    else sts4UseDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 5：まとめ                                                     */
  /* ================================================================== */
  function sts5Enter(step) {
    stsEnter(5);
    sts5Reset();
    S.sts5Step = step;
    S.sts5P = 0;
  }
  function sts5Tick(step, ms) {
    S.sts5Step = step;
    S.sts5P = clamp(ms / (T5_DUR[step] || 9500), 0, 1);
  }

  /* まとめカードの小さな線画 */
  function stsCardGlyph(kind, x, y, s, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = Math.max(1.1, 1.3 * fx());
    ctx.lineCap = 'round';
    var i;
    if (kind === 0) {
      /* 3本の棒と中央値の線 */
      for (i = 0; i < 3; i++) {
        var bh = s * (0.40 + i * 0.22);
        ctx.beginPath();
        ctx.rect(x - s * 0.62 + i * s * 0.46, y + s * 0.55 - bh, s * 0.32, bh);
        ctx.stroke();
      }
      ctx.strokeStyle = C.verm;
      ctx.beginPath();
      ctx.moveTo(x - s * 0.72, y + s * 0.30);
      ctx.lineTo(x + s * 0.72, y + s * 0.30);
      ctx.stroke();
    } else if (kind === 1) {
      /* 点群と、選ばれた1点 */
      for (i = 0; i < 9; i++) {
        var px = x - s * 0.66 + (i % 3) * s * 0.52;
        var py = y - s * 0.42 + Math.floor(i / 3) * s * 0.46;
        ctx.beginPath();
        ctx.arc(px, py, Math.max(1.4, s * 0.09), 0, STS_TAU);
        ctx.stroke();
      }
      ctx.strokeStyle = C.verm;
      ctx.beginPath();
      ctx.arc(x + s * 0.38, y + s * 0.04, Math.max(3, s * 0.22), 0, STS_TAU);
      ctx.stroke();
    } else {
      /* 釣鐘と右端の線 */
      ctx.beginPath();
      for (i = 0; i <= 24; i++) {
        var t = i / 24;
        var bx = x - s * 0.76 + t * s * 1.52;
        var by = y + s * 0.50 - Math.exp(-0.5 * Math.pow((t - 0.5) / 0.19, 2)) * s * 0.95;
        if (i === 0) ctx.moveTo(bx, by); else ctx.lineTo(bx, by);
      }
      ctx.stroke();
      ctx.strokeStyle = C.verm;
      ctx.beginPath();
      ctx.moveTo(x + s * 0.42, y + s * 0.58);
      ctx.lineTo(x + s * 0.42, y - s * 0.10);
      ctx.stroke();
    }
    ctx.restore();
  }

  function stsCard(x, y, w, h, title, sub, kind, alpha) {
    if (alpha <= 0.01) return;
    stsBoxShape(x, y, w, h, Math.min(10, w * 0.06), alpha, 'rgba(34,34,34,.26)', null);
    var gs = Math.min(w, h) * 0.20;
    stsCardGlyph(kind, x + w * 0.17, y + h * 0.42, gs, alpha);
    var tsz = Math.max(13, Math.min(stsTitle(), w * 0.16));
    text(title, x + w * 0.32, y + h * 0.36, {
      size: tsz, weight: 700, align: 'left', alpha: alpha, maxWidth: w * 0.64
    });
    text(sub, x + w * 0.32, y + h * 0.68, {
      size: stsNote(), align: 'left', alpha: alpha * 0.9, color: C.light, maxWidth: w * 0.64
    });
  }

  function sts5RecapDraw(a, p) {
    var narrow = stsNarrow();
    var hb = stsHeading('3つの場面、1つのメガネ', a * 0.95, H * 0.06);
    var i;
    var titles = ['平均のワナ', '当選確実', '効果判定'];
    var subs = ['真ん中の値で見る', '一部から推理する', '偶然と区別する'];
    if (narrow) {
      var cw = W * 0.86, chh = H * 0.145, gap = H * 0.026;
      var y0 = Math.max(hb + H * 0.05, H * 0.28);
      for (i = 0; i < 3; i++) {
        stsCard(W * 0.07, y0 + i * (chh + gap), cw, chh, titles[i], subs[i], i,
          a * stsCue(p, 0.10 + i * 0.18, 0.34 + i * 0.18));
      }
    } else {
      var gapX = W * 0.018;
      var cardW = (W * 0.88 - gapX * 2) / 3;
      var cardH = H * 0.36;
      var cy0 = Math.max(hb + H * 0.05, H * 0.32);
      for (i = 0; i < 3; i++) {
        stsCard(W * 0.06 + i * (cardW + gapX), cy0, cardW, cardH, titles[i], subs[i], i,
          a * stsCue(p, 0.10 + i * 0.18, 0.34 + i * 0.18));
      }
    }
    stsCaption(['平均のワナも、当選確実も、効果判定も。すべてデータを読む統計の力'],
      a * stsCue(p, 0.5, 0.88) * 0.92);
  }

  function sts5CloseDraw(a, p) {
    var narrow = stsNarrow();
    var nf = stsVal(), f = fx();
    var hb = stsHeading('データから真実を読むメガネ', a * 0.95, H * 0.08);
    var R = narrow ? Math.min(W * 0.10, H * 0.07) : Math.min(W * 0.10, H * 0.10);
    var cx = W * 0.30;
    var cy = narrow ? H * 0.42 : H * 0.50;
    stsGlasses(cx, cy, R, a * 0.95);

    var gx0 = narrow ? W * 0.60 : W * 0.55;
    var gx1 = Math.min(W * 0.92, stsRight());
    var gy0 = narrow ? H * 0.32 : H * 0.34;
    var gy1 = narrow ? H * 0.52 : H * 0.66;
    var heights = [0.34, 0.52, 0.44, 0.74, 0.90];
    var bw = (gx1 - gx0) / heights.length * 0.56;
    var rb = a * stsCue(p, 0.05, 0.85);
    for (var i = 0; i < heights.length; i++) {
      var on = clamp(rb * 6 - i, 0, 1);
      if (on <= 0.01) continue;
      var bx = gx0 + (gx1 - gx0) * (i + 0.5) / heights.length;
      var h = (gy1 - gy0) * heights[i] * on;
      stsBoxShape(bx - bw / 2, gy1 - h, bw, h, 2, a * 0.20, null,
        i === 4 ? 'rgba(217,78,65,.36)' : 'rgba(43,91,132,.22)');
      inkPts([[bx - bw / 2, gy1 - h], [bx - bw / 2, gy1], [bx + bw / 2, gy1],
        [bx + bw / 2, gy1 - h]], {
        color: C.ink, width: Math.max(1, 1.1 * f), jitter: 0.14, seed: 850 + i, alpha: a * on
      });
    }
    inkPts([[gx0 - 4, gy1], [gx1 + 4, gy1]], {
      color: C.ink, width: 1.2, jitter: 0.12, seed: 870, alpha: a * 0.75
    });

    text(narrow ? '統計 ＝ 数字から本質を見抜くメガネ' : '統計 ＝ 数字から本質を見抜くメガネ',
      W * 0.5, narrow ? H * 0.68 : H * 0.74, {
        size: nf, weight: 700, alpha: a * 0.95, maxWidth: W * 0.94
      });
    stsCaption(narrow ? ['詳しい計算は、これから学べば大丈夫']
      : ['詳しい計算の仕方は、これから学べば大丈夫'], a * 0.9);
    if (hb < 0) return;
  }

  function sts5Draw(a) {
    if (a <= 0.01) return;
    var step = S.sts5Step | 0;
    var p = S.sts5P || 0;
    if (step === 0) sts5RecapDraw(a, p);
    else sts5CloseDraw(a, p);
  }

  /* ================================================================== */
  /* 体験（sts_n / sts_hit）の状態とプロンプト                            */
  /* ================================================================== */
  function stsSetN(v) {
    var n = clamp(Math.round(v / 50) * 50, 50, 2000);
    S.stsNq = n;
    if (nValue) nValue.textContent = n + '人';
  }
  function stsSetHit(v) {
    var x = clamp(Math.round(v), 50, 75);
    S.stsHit = x;
    if (nValue) nValue.textContent = x + '人';
  }

  function stsPromptText() {
    var k = promptKind();
    if (k === 'sts_n') {
      var n = clamp(Math.round(S.stsNq || 200), 50, 2000);
      return '調査 ' + n + '人 ／ 誤差 ±' + stsMargin(n).toFixed(1) + '%';
    }
    if (k === 'sts_hit') {
      var x = clamp(Math.round(S.stsHit || 55), 50, 75);
      return x + '人 ／ 偶然の確率 ' + stsPct(stsPValue(x));
    }
    return '';
  }

  function stsSyncReadout() {
    if (!readoutEl) return;
    var want = stsPromptText();
    if (!want) return;
    if (readoutEl.textContent !== want) readoutEl.textContent = want;
  }

  var STS_PROMPTS = {
    sts_n: {
      title: '調査する人数を動かしてみよう',
      hint: 'スライダー（または ← → キー）で人数を変えると、54%のまわりに「本当の支持率がありそうな幅」が伸び縮みします。人数を増やすほど幅が狭まり、やがて50%を確実に超えます。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: '調査する人数',
        min: 50, max: 2000, step: 50,
        get: function () { return clamp(S.stsNq || 200, 50, 2000); },
        set: function (v) { stsSetN(v); },
        format: function (v) { return String(Math.round(v)); },
        valueText: function () { return stsPromptText(); }
      },
      onShow: function () {
        if (nValue) nValue.textContent = clamp(S.stsNq || 200, 50, 2000) + '人';
      },
      readout: function () { stsSyncReadout(); }
    },
    sts_hit: {
      title: '「良い」と答えた人数を動かしてみよう',
      hint: 'スライダー（または ← → キー）で人数を動かします。偶然でこれ以上になる確率が5%を下回る人数を探すと、「ただの偶然とは言いにくい」境目が見つかります。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: '「良い」と答えた人数',
        min: 50, max: 75, step: 1,
        get: function () { return clamp(S.stsHit || 55, 50, 75); },
        set: function (v) { stsSetHit(v); },
        format: function (v) { return String(Math.round(v)); },
        valueText: function () { return stsPromptText(); }
      },
      onShow: function () {
        if (nValue) nValue.textContent = clamp(S.stsHit || 55, 50, 75) + '人';
      },
      readout: function () { stsSyncReadout(); }
    }
  };

  /* ================================================================== */
  /* 14ステップ（5シーン：3＋3＋3＋3＋2）                                 */
  /* ================================================================== */
  var STEPS_STAT_STD = [
    /* ---- Scene 1：統計ってざっくり何？ ---- */
    {
      id: 'sts1-def', unit: 'stat_std', scene: 1, dur: 10000, voiceAt: 0.25,
      speech: '統計は、ざっくり言うと「たくさんのバラバラなデータから、だいたいの傾向と、それが偶然かどうかを見抜く」ための道具です。',
      enter: function () { sts1Enter(0); },
      tick: function (p, ms) { sts1Tick(0, ms); }
    },
    {
      id: 'sts1-why', unit: 'stat_std', scene: 1, dur: 10000, voiceAt: 0.25,
      speech: 'ニュースで聞く「平均」や、選挙の「当選確実」、新薬の「効果あり」。統計を知っていると、数字にだまされずに本当に正しい判断ができるようになります。',
      enter: function () { sts1Enter(1); },
      tick: function (p, ms) { sts1Tick(1, ms); }
    },
    {
      id: 'sts1-bridge', unit: 'stat_std', scene: 1, dur: 9000, voiceAt: 0.25,
      speech: '難しい計算の公式は今は覚えなくて大丈夫。「数字の集まりを正しく読むメガネ」とだけ知っていれば、世の中の使い道が見えてきます。',
      enter: function () { sts1Enter(2); },
      tick: function (p, ms) { sts1Tick(2, ms); }
    },
    /* ---- Scene 2：平均のワナと、思い込みを見抜く ---- */
    {
      id: 'sts2-mean', unit: 'stat_std', scene: 2, dur: 10000, voiceAt: 0.25,
      speech: 'グループの特徴をつかむときによく使う平均ですが、一人だけ飛び抜けたデータがあると平均は一気に引っ張られます。小さい順に並べた真ん中の人と見比べれば、実態を見誤りません。',
      enter: function () { sts2Enter(0); },
      tick: function (p, ms) { sts2Tick(0, ms); }
    },
    {
      id: 'sts2-causal', unit: 'stat_std', scene: 2, dur: 9500, voiceAt: 0.25,
      speech: '二つのデータが一緒に増えるからといって、片方が原因とは限りません。アイスが売れる日に水難事故が増えても、本当の原因はどちらも暑い気温なんです。',
      enter: function () { sts2Enter(1); },
      tick: function (p, ms) { sts2Tick(1, ms); }
    },
    {
      id: 'sts2-spread', unit: 'stat_std', scene: 2, dur: 11000, voiceAt: 0.25,
      speech: 'たとえば全員が五十点のクラスと、百点と零点が半々のクラスは、平均は同じ五十点でも中身はまったく別です。だから平均だけでなく「どれくらいバラついているか」も一緒に見ることで、テストの成績も工場の品質も本当の姿が見えてくるんです。',
      enter: function () { sts2Enter(2); },
      tick: function (p, ms) { sts2Tick(2, ms); }
    },
    /* ---- Scene 3：全員に聞かなくても全体が分かる ---- */
    {
      id: 'sts3-poll', unit: 'stat_std', scene: 3, dur: 10000, voiceAt: 0.25,
      speech: '選挙の投票が終わった瞬間、なぜテレビで当選確実と分かるのでしょう。全員に聞かなくても、偏りなく選んだ一部の人から全体の割合を推理できるからです。',
      enter: function () { sts3Enter(0); },
      tick: function (p, ms) { sts3Tick(0, ms); }
    },
    {
      id: 'sts3-ci', unit: 'stat_std', scene: 3, dur: 10000, voiceAt: 0.25,
      speech: '調査した人数が少ないと本当の支持率がありそうな幅が広くて迷いますが、人数を増やすほど幅がギュッと縮まり、過半数の五十パーセントを確実に超えたと分かるんです。',
      enter: function () { sts3Enter(1); },
      tick: function (p, ms) { sts3Tick(1, ms); }
    },
    {
      id: 'sts3-play', unit: 'stat_std', scene: 3, dur: 8000, voiceAt: 0.25,
      interactive: true, interactiveKind: 'sts_n',
      speech: '調査する人数のスライダーを動かして、予想の幅がどんどん縮まり五十パーセントを超える瞬間を確かめてみましょう。',
      enter: function () { sts3Enter(2); },
      tick: function (p, ms) { sts3Tick(2, ms); }
    },
    /* ---- Scene 4：「本当に効いた」と「ただの偶然」を見分ける ---- */
    {
      id: 'sts4-test', unit: 'stat_std', scene: 4, dur: 12000, voiceAt: 0.25,
      speech: '新しい勉強法や新薬を百人で試したとき、もし全く差がなければ、コイン投げのように平均五十人くらいが良いと答えるはずです。偶然でも五十五人くらいにはブレますが、めったに起きない右端の五パーセントを超えれば「ただの偶然とは言いにくい、本当に効果あり」と判定できるんです。',
      enter: function () { sts4Enter(0); },
      tick: function (p, ms) { sts4Tick(0, ms); }
    },
    {
      id: 'sts4-play', unit: 'stat_std', scene: 4, dur: 8000, voiceAt: 0.25,
      interactive: true, interactiveKind: 'sts_hit',
      speech: '良いと答えた人数を動かして、何人以上なら『ただの偶然とは言いにくい』と判定されるか確かめてみましょう。',
      enter: function () { sts4Enter(1); },
      tick: function (p, ms) { sts4Tick(1, ms); }
    },
    {
      id: 'sts4-use', unit: 'stat_std', scene: 4, dur: 10000, voiceAt: 0.25,
      speech: '新薬の治験では思い込みを除くため偽の薬と比べ、アプリ開発では二つの画面を比べて効果を見極めます。工場で不良品が出る前に機械のズレに気づくのも統計の力なんです。',
      enter: function () { sts4Enter(2); },
      tick: function (p, ms) { sts4Tick(2, ms); }
    },
    /* ---- Scene 5：まとめ ---- */
    {
      id: 'sts5-recap', unit: 'stat_std', scene: 5, dur: 9500, voiceAt: 0.25,
      speech: '平均のワナや思い込みを見抜くことも、選挙の当選確実も、新薬やアプリの確かな効果判定も。すべてデータを読む統計の力でした。',
      enter: function () { sts5Enter(0); },
      tick: function (p, ms) { sts5Tick(0, ms); }
    },
    {
      id: 'sts5-close', unit: 'stat_std', scene: 5, dur: 8000, voiceAt: 0.25,
      speech: '詳しい計算の仕方はこれから学べば大丈夫。統計は、数字があふれる現代で本質を見抜くための大切なメガネです。',
      enter: function () { sts5Enter(1); },
      tick: function (p, ms) { sts5Tick(1, ms); }
    }
  ];

  /* ================================================================== */
  /* 高校数学メモ（シーンごとに平易なひとこと）                            */
  /* ================================================================== */
  var STS_MATH_NOTES = {
    1: {
      title: '統計は「読む」ための道具',
      eqs: 'データ → 整理 → 傾向 ／ ばらつき・偶然もセットで見る',
      body: '公式を覚える前に「何を知りたいのか」を決めるのが統計の第一歩です。'
    },
    2: {
      title: '平均値と中央値、そして相関',
      eqs: '平均 = 合計 ÷ 個数\n中央値 = 小さい順に並べた真ん中の値\n相関 ≠ 因果',
      body: '外れ値があると平均は動きますが中央値は動きにくい。一緒に増えるだけでは原因とは言えません。'
    },
    3: {
      title: '標本調査と信頼区間',
      eqs: '誤差 ≒ 1.96 × √( p(1−p) / n )\nn を4倍にすると誤差は半分',
      body: '偏りなく選んだ一部から、全体の割合をある幅をもって推理します。'
    },
    4: {
      title: '偶然かどうかの判定（仮説検定の考え方）',
      eqs: 'p値 = 「偶然でこれ以上になる確率」\np値が5%未満 → 偶然とは言いにくい',
      body: '効果がなくても、100回に5回は基準を超えてしまいます。だから「絶対」ではなく「言いにくい」なのです。'
    },
    5: {
      title: 'まとめ：データから真実を読む',
      eqs: '平均・中央値・ばらつき・標本・偶然の5つをセットで',
      body: '数字を一つ信じるのではなく、全体と偶然を一緒に見るメガネが統計です。'
    }
  };

  /* ================================================================== */
  /* ミッション（体験のお題）                                             */
  /* ================================================================== */
  var STS_MISSION_GOALS = {
    sts_n: {
      goal: 'お題：人数を増やして、54%の幅が50%を超える（当確になる）人数を探そう',
      clearText: 'クリア！人数を増やすと幅が縮み、50%を確実に超えた！',
      check: function () {
        return stsMargin(clamp(S.stsNq || 200, 50, 2000)) <= 4.0;
      }
    },
    sts_hit: {
      goal: 'お題：「良い」と答えた人数を59人以上にして、偶然の確率を5%未満にしよう',
      clearText: 'クリア！59人以上で「偶然とは言いにくい」と判定できた！',
      check: function () {
        return (S.stsHit | 0) >= 59;
      }
    }
  };

  /* ================================================================== */
  /* 登録                                                                */
  /* ================================================================== */
  stsResetAll();

  registerExternalUnit({
    key: 'stat_std',
    order: 9,
    hiddenCard: true,
    title: '統計 — データから「本当の傾向」と「偶然」を見抜く道具',
    short: '統計',
    sub: '— 数字にだまされず、全体を見抜くメガネ',
    sceneTitles: {
      1: '統計ってざっくり何？',
      2: '平均のワナと、思い込みを見抜く',
      3: '全員に聞かなくても全体が分かる',
      4: '「本当に効いた」と「ただの偶然」を見分ける',
      5: 'まとめ：データから真実を読むメガネ'
    },
    total: 5,
    endTitle: '数字にだまされず、全体を見抜くメガネ',
    endText: '平均のワナや思い込みを見抜くことも、選挙の当選確実も、新薬やアプリの確かな効果判定も。すべてデータを読む統計の力でした。',
    canvasLabel: '紙に描いた手描き風のアニメーション。バラバラの点が整理される図、世の中の使い道の3枚カード、数字を読むメガネ、外れ値で跳ね上がる平均と動かない中央値、気温を原因とするアイスと水難事故の因果図、平均が同じでばらつきが違う分布、全体から偏りなく選ぶ標本、人数で縮む信頼区間、右端5%を超える釣鐘、人数を動かす体験、新薬・アプリ・工場の3つの使い道、まとめの3枚カードとメガネを5つのシーンで表示します。',
    /* 厳密版（stat）の事例図鑑アイコンをそのまま使う。未登録なら null */
    exGlyph: function (a, b, c, d, e) {
      return UNITS.stat && UNITS.stat.exGlyph ? UNITS.stat.exGlyph(a, b, c, d, e) : null;
    },
    steps: STEPS_STAT_STD,
    audioMs: STD_AUDIO_MS,
    prompts: STS_PROMPTS,
    mathNotes: STS_MATH_NOTES,
    missionGoals: STS_MISSION_GOALS,
    draw: function () {
      if (S.sts1A > 0.01) sts1Draw(S.sts1A);
      if (S.sts2A > 0.01) sts2Draw(S.sts2A);
      if (S.sts3A > 0.01) sts3Draw(S.sts3A);
      if (S.sts4A > 0.01) sts4Draw(S.sts4A);
      if (S.sts5A > 0.01) sts5Draw(S.sts5A);
    },
    resetState: function () { stsResetAll(); },
    resetStep: function (st) { stsResetStep(st); },
    alphas: [
      ['sts1A', 'sts1AT'], ['sts2A', 'sts2AT'], ['sts3A', 'sts3AT'],
      ['sts4A', 'sts4AT'], ['sts5A', 'sts5AT']
    ]
  });
}());
