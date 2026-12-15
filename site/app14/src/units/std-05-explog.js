/* ================================================================== */
/* 単元5（標準版）「指数と対数」                                      */
/*   src/units/std-05-explog.js                                        */
/*   厳密版 explog.js とは完全に分離したキー・状態・プロンプトを使う。          */
/*   （key: explog_std / S.els* / ステップID els1-* / プロンプト els_scale, els_mag） */
/* ================================================================== */
(function () {
  'use strict';

  /* 音声の実尺（build.mjs が自動で埋めるプレースホルダ） */
  var STD_AUDIO_MS = {
    /*__AUTO_AUDIO_MS__*/
    'els1-fold': 37860,
    'els1-comp': 29910,
    'els1-half': 29148,
    'els2-problem': 31980,
    'els2-log': 33090,
    'els2-play': 14950,
    'els3-sense': 47300,
    'els3-mag': 31990,
    'els3-play': 11810,
    'els4-search': 21440,
    'els4-half': 36880,
    'els4-log': 38860,
    'els5-wrap': 28559,
  };

  /* 各シーンの設計尺（音声が無いときの tick 進捗決め） */
  var ES1_DUR = [28000, 26000, 26000];
  var ES2_DUR = [25000, 27000, 16000];
  var ES3_DUR = [30000, 28000, 16000];
  var ES4_DUR = [17000, 25000, 27000];
  var ES5_DUR = [24000];

  /* 数値モデル（単一ソース） */
  var ES_PAPER_MM = 0.1;       /* コピー用紙の厚さ（mm） */
  var ES_MOON_KM = 380000;     /* 地球〜月までの距離（km） */
  var ES_PRINCIPAL = 100;      /* 元本（万円） */
  var ES_RATE = 0.07;          /* 年利 7% */
  var ES_YEARS = 30;
  var ES_HALF_LIFE = 5700;     /* 半減期（年） */
  var ES_SEARCH_N = 1000000;

  /* 対数定規に並べる 5 対象（cm 単位） */
  var ES_RULER = [
    { v: 1, name: 'ビー玉', val: '1cm' },
    { v: 10, name: 'リンゴ', val: '10cm' },
    { v: 100, name: '子ども', val: '1m' },
    { v: 1000, name: '校舎', val: '10m' },
    { v: 63400, name: 'スカイツリー', val: '634m' }
  ];
  var ES_RULER_MAX = 63400;

  /* ------------------------------------------------------------------ */
  /* 小道具（文字サイズは 1280 で 軸11px・数値14px・見出し16px を下限に） */
  /* ------------------------------------------------------------------ */
  function esAs() { return fsAxis(); }
  function esNote() { return fsNote(); }
  function esVal() { return fsValue(); }
  function esTitle() { return fsTitle(); }
  function esLW() { return Math.max(1.3, 1.45 * fx()); }
  function esCue(p, a, b) { return clamp((p - a) / ((b - a) || 1), 0, 1); }
  function esNarrow() { return W < 620; }
  function esX0() { return esNarrow() ? W * 0.07 : W * 0.10; }
  function esX1() { return W * 0.93; }
  function esProgress(ms, dur, p) {
    return (p != null && isFinite(p)) ? clamp(p, 0, 1) : clamp(ms / (dur || 9500), 0, 1);
  }

  /* 3桁区切り */
  function esNum(n) {
    var s = String(Math.round(n)), out = '', c = 0, i;
    for (i = s.length - 1; i >= 0; i--) {
      out = s.charAt(i) + out;
      c++;
      if (c % 3 === 0 && i > 0) out = ',' + out;
    }
    return out;
  }

  /* 倍率の読みやすい表記（マグニチュード体験用） */
  function esRatioStr(r) {
    if (!isFinite(r) || r < 1) return '1倍';
    if (r < 10) return r.toFixed(1) + '倍';
    if (r < 10000) return Math.round(r) + '倍';
    if (r < 100000000) return (r / 10000).toFixed(1) + '万倍';
    if (r < 1000000000000) return (r / 100000000).toFixed(1) + '億倍';
    return (r / 1000000000000).toFixed(1) + '兆倍';
  }

  /* 点 */
  function esDot(x, y, r, color, a) {
    if (a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, Math.max(1.2, r), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  /* 直線（手描き風） */
  function esLine(x1, y1, x2, y2, color, width, alpha, dash, seed) {
    if (alpha <= 0.01) return;
    inkPts([[x1, y1], [x2, y2]], {
      color: color || C.ink, width: width || esLW(), jitter: 0.14,
      seed: seed || 77, alpha: alpha == null ? 1 : alpha, dash: dash
    });
  }

  /* 角丸カード */
  function esCard(ccx, ccy, w, h, alpha, strokeColor, fillColor) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = fillColor || 'rgba(255,255,255,0.55)';
    ctx.strokeStyle = strokeColor || C.ink;
    ctx.lineWidth = Math.max(1, 1.3 * fx());
    roundRectPath(ccx - w / 2, ccy - h / 2, w, h, Math.min(14, 10 * Math.max(W, 1) / 1280 + 4));
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  /* 円（塗り＋枠） */
  function esCircle(cx, cy, r, alpha, fillColor, strokeColor) {
    if (alpha <= 0.01 || r <= 0) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = fillColor;
    ctx.strokeStyle = strokeColor || C.ink;
    ctx.lineWidth = Math.max(1.2, 1.5 * fx());
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  /* 見出し（狭幅では「／」の位置で2行に分ける） */
  function esHeading(txt, alpha, yTop) {
    var s = esTitle();
    var y = yTop == null ? H * 0.055 : yTop;
    var str = String(txt);
    var lines = [str], i;
    if (esNarrow() && str.length > 14) {
      var ix = str.indexOf('／');
      if (ix > 0 && ix < str.length - 1) {
        lines = [str.slice(0, ix).trim(), str.slice(ix + 1).trim()];
      } else {
        var cut = Math.ceil(str.length / 2);
        lines = [str.slice(0, cut), str.slice(cut)];
      }
    }
    for (i = 0; i < lines.length; i++) {
      text(lines[i], W / 2, y + s * 0.7 + i * s * 1.55, {
        size: s, weight: 700, alpha: alpha, maxWidth: W * 0.94
      });
    }
    return y + s * 1.55 * lines.length;
  }

  /* 上部の式・数値 */
  function esTopStrip(lines, alpha, yTop) {
    if (alpha <= 0.01) return;
    var y = yTop == null ? H * 0.07 : yTop;
    for (var i = 0; i < lines.length; i++) {
      var str = String(lines[i]);
      var s = (i === 0 && str.length <= 34) ? esVal() : esNote();
      text(str, W / 2, y, {
        size: s, weight: i === 0 ? 700 : 600, alpha: alpha,
        color: i === 0 ? C.ink : C.light, maxWidth: W * 0.94
      });
      y += s * 1.7;
    }
  }

  /* 下部キャプション */
  function esCaption(lines, alpha, color) {
    if (alpha <= 0.01) return;
    var s = esNote();
    var y = H * (esNarrow() ? 0.945 : 0.925) - (lines.length - 1) * s * 1.5;
    for (var i = 0; i < lines.length; i++) {
      text(lines[i], W / 2, y + i * s * 1.5, {
        size: s, alpha: alpha, color: color || C.ink, maxWidth: W * 0.94
      });
    }
  }

  /* 座標変換つきの箱 */
  function esBox(xmin, xmax, ymin, ymax, bx, by, bw, bh) {
    var sx = bw / ((xmax - xmin) || 1);
    var sy = bh / ((ymax - ymin) || 1);
    return {
      sx: sx, sy: sy,
      xmin: xmin, xmax: xmax, ymin: ymin, ymax: ymax,
      x0: bx, y0: by, w: bw, h: bh,
      X: function (x) { return bx + (x - xmin) * sx; },
      Y: function (y) { return by + bh - (y - ymin) * sy; }
    };
  }

  /* 軸枠 */
  function esAxes(P, alpha, xLabel, yLabel) {
    esLine(P.x0, P.y0, P.x0, P.y0 + P.h, C.ink, esLW(), alpha * 0.85, null, 11);
    esLine(P.x0, P.y0 + P.h, P.x0 + P.w, P.y0 + P.h, C.ink, esLW(), alpha * 0.85, null, 12);
    if (xLabel) text(xLabel, P.x0 + P.w, P.y0 + P.h + esAs() * 3.1, {
      size: esAs(), align: 'right', color: C.light, alpha: alpha * 0.8, maxWidth: P.w * 0.5
    });
    if (yLabel) text(yLabel, P.x0 - esAs() * 0.6, P.y0 + esAs() * 0.4, {
      size: esAs(), align: 'right', color: C.light, alpha: alpha * 0.8, maxWidth: P.w * 0.4
    });
  }

  /* グラフの折れ線（範囲外は上下でクリップ） */
  function esPlot(P, fn, x0, x1, n, opt) {
    opt = opt || {};
    var pts = [], i, x, y;
    for (i = 0; i <= n; i++) {
      x = x0 + (x1 - x0) * i / n;
      y = fn(x);
      if (!isFinite(y)) continue;
      pts.push([P.X(x), P.Y(clamp(y, P.ymin, P.ymax))]);
    }
    if (pts.length < 2) return;
    inkPts(pts, {
      color: opt.color || C.verm, width: opt.width || esLW(),
      jitter: 0.16, seed: opt.seed || 101, alpha: opt.alpha == null ? 1 : opt.alpha,
      dash: opt.dash
    });
  }

  /* ================================================================== */
  /* 状態（els 接頭辞だけを触る）                                        */
  /* ================================================================== */
  function es1Reset() { S.els1Step = 0; S.els1P = 0; }
  function es2Reset() { S.els2Step = 0; S.els2P = 0; }
  function es3Reset() { S.els3Step = 0; S.els3P = 0; }
  function es4Reset() { S.els4Step = 0; S.els4P = 0; }
  function es5Reset() { S.els5Step = 0; S.els5P = 0; }

  function esResetAll() {
    var i;
    for (i = 1; i <= 5; i++) { S['els' + i + 'A'] = 0; S['els' + i + 'AT'] = 0; }
    S.elsScale = 0;
    S.elsMag = 4.0;
    es1Reset(); es2Reset(); es3Reset(); es4Reset(); es5Reset();
  }

  /* 厳密版（explog.js）のシーン別アルファを落とす（切替時の残像防止） */
  function esKillStrict() {
    var i;
    for (i = 1; i <= 6; i++) { S['el' + i + 'AT'] = 0; S['el' + i + 'A'] = 0; }
  }

  /* ステップ移動時：自単元のシーンだけを立て、厳密版の残像を落とす */
  function esResetStep(st) {
    var n = st ? st.scene : 0, i;
    for (i = 1; i <= 5; i++) S['els' + i + 'AT'] = (n === i) ? 1 : 0;
    esKillStrict();
    es1Reset(); es2Reset(); es3Reset(); es4Reset(); es5Reset();
  }

  function esEnter(n) {
    var i;
    for (i = 1; i <= 5; i++) S['els' + i + 'AT'] = (n === i) ? 1 : 0;
    esKillStrict();
  }

  /* ================================================================== */
  /* Scene 1：紙折りの爆発・複利・半減期（指数）                          */
  /* ================================================================== */
  function es1Enter(step) {
    esEnter(1);
    es1Reset();
    S.els1Step = step;
    S.els1P = 0;
  }
  function es1Tick(step, ms, p) {
    S.els1Step = step;
    S.els1P = esProgress(ms, ES1_DUR[step], p);
  }

  /* 厚さの読みやすい表記（mm から） */
  function esThickStr(mm) {
    if (mm < 10) return mm.toFixed(1) + 'mm';
    if (mm < 1000) return Math.round(mm / 10) / 10 + 'cm';
    if (mm < 1000000) return Math.round(mm / 1000) + 'm';
    return esNum(mm / 1000000) + 'km';
  }

  function es1FoldDraw(a, p) {
    var narrow = esNarrow();
    var headEnd = esHeading('コピー用紙を 42 回折るだけで／月まで届く！？', a);
    var by = Math.max(headEnd + H * 0.04, H * 0.24);
    var bh = H * (narrow ? 0.40 : 0.48);
    var bx = esX0() + W * 0.045;
    var bw = (esX1() - esX0()) - W * 0.045;
    /* 縦軸は 0〜1 の描画空間。実数値はラベルとカウンタで厳密に示し、
       カーブ自体は「最初は地面を這い、後半にロケットのように跳ね上がる」形にする */
    var P = esBox(0, 42, 0, 1, bx, by, bw, bh);
    /* 指数の描画カーブ（42回で 0.88 まで急上昇） */
    function expY(n) { return 0.02 + 0.86 * Math.pow(clamp(n / 42, 0, 1), 4.2); }
    /* 足し算の描画カーブ（ほぼ平らな直線） */
    function addY(n) { return 0.02 + 0.06 * (n / 42); }
    /* 月ラインの高さ（指数カーブが n≈40.5 でちょうど突き抜ける） */
    var MOON_Y = 0.76;
    /* 実発話に合わせた区分補間：p≈0.43 で30回、p≈0.56 で42回到達 */
    var nMax;
    if (p <= 0.43) {
      nMax = 30 * esCue(p, 0.04, 0.43);
    } else {
      nMax = 30 + 12 * esCue(p, 0.43, 0.56);
    }
    var i;

    esAxes(P, a, '折った回数（回）', '厚さ');
    /* 月までの距離ライン */
    var moonA = a * esCue(p, 0.52, 0.66);
    if (moonA > 0.02) {
      esLine(P.x0, P.Y(MOON_Y), P.x0 + P.w, P.Y(MOON_Y), C.light, esLW() * 0.8, moonA, [6, 5], 21);
      text('月まで 38万km', P.x0 + P.w, P.Y(MOON_Y) - esAs() * 0.9, {
        size: esVal(), align: 'right', weight: 700,
        color: C.verm, alpha: moonA, maxWidth: P.w * 0.55
      });
    }
    /* 足し算の直線（0.1mm ずつ増えるだけ） */
    esPlot(P, addY, 0, nMax, 40, {
      color: C.light, width: esLW() * 0.9, alpha: a * 0.85, dash: [7, 6], seed: 31
    });
    /* 指数カーブ（実数は 0.1mm × 2^n。描画は expY で爆発形に誇張） */
    esPlot(P, expY, 0, nMax, 80, {
      color: C.verm, width: Math.max(2, 2.2 * fx()), alpha: a, seed: 32
    });

    /* 節目のマイルストーン */
    var miles = [
      { n: 1, lab: '1回 0.2mm', dy: -3.0 },
      { n: 10, lab: '10回 10cm', dy: -1.9 },
      { n: 20, lab: '20回 105m', dy: -2.6 },
      { n: 30, lab: '30回 107km', dy: -2.2 },
      { n: 42, lab: '42回 44万km！', dy: -2.6 }
    ];
    for (i = 0; i < miles.length; i++) {
      var m = miles[i];
      if (nMax < m.n) continue;
      var mx = P.X(m.n);
      var my = P.Y(expY(m.n));
      /* マイルストーンは nMax がその回数に達した実発話位置で出現させる */
      var mP = (m.n <= 30)
        ? 0.04 + (0.43 - 0.04) * m.n / 30
        : 0.43 + (0.56 - 0.43) * (m.n - 30) / 12;
      var ma = a * esCue(p, mP, mP + 0.08);
      esDot(mx, my, Math.max(3, 4 * fx()), C.verm, ma);
      var lx = clamp(mx, P.x0 + P.w * 0.12, P.x0 + P.w * 0.88);
      var ly = my + esVal() * m.dy;
      if (m.n === 42) {
        /* 上端からはみ出さず月ラベルとも離れるよう、点の左上へ寄せる */
        lx = P.x0 + P.w * 0.80;
        ly = my - esVal() * 1.1;
      }
      text(m.lab, lx, ly, {
        size: m.n === 42 ? esVal() : esAs(), weight: 700,
        color: m.n === 42 ? C.verm : C.ink, alpha: ma, maxWidth: P.w * 0.34
      });
    }

    /* 現在の回数と厚さ */
    var nowMm = ES_PAPER_MM * Math.pow(2, nMax);
    var bigA = a * esCue(p, 0.02, 0.12);
    text(Math.floor(nMax) + ' 回折った！ 厚さ ' + esThickStr(nowMm),
      W / 2, by + bh + esVal() * 3.4, {
        size: esVal(), weight: 700, alpha: bigA, maxWidth: W * 0.94
      });
    if (p > 0.76) {
      pill(['42回で月の 38万km を超えた！'], W * 0.5, by + bh + esVal() * 5.6, {
        size: esNote(), alpha: a * esCue(p, 0.76, 0.88),
        maxW: W * 0.92, border: 'rgba(217,78,65,.35)'
      });
    }
    text('足し算なら 42回で 4.2mm のまま…', P.x0 + P.w * 0.30, by + bh - esAs() * 1.2, {
      size: esAs(), color: C.light, alpha: a * 0.85, maxWidth: P.w * 0.55
    });
  }

  function esCompoundVal(y) { return ES_PRINCIPAL * Math.pow(1 + ES_RATE, y); }
  function esSimpleVal(y) { return ES_PRINCIPAL * (1 + ES_RATE * y); }

  function es1CompDraw(a, p) {
    var narrow = esNarrow();
    var headEnd = esHeading('お金の複利も同じ雪だるま式', a);
    esTopStrip(['元本 100万円・年利 7%・30年'], a * esCue(p, 0.02, 0.12), headEnd + H * 0.01);
    /* 縦軸単位「万円」を最上目盛り 800 の上に置くため、上部余白を確保する */
    var by = Math.max(headEnd + H * 0.13, H * 0.30) + esAs() * 1.1;
    var bh = H * (narrow ? 0.38 : 0.46);
    var bx = esX0() + W * 0.04;
    var bw = (esX1() - esX0()) - W * 0.04;
    var P = esBox(0, ES_YEARS, 0, 820, bx, by, bw, bh);
    /* 30年言及（p≈0.72）に合わせ、最終値まで到達させる */
    var yMax = ES_YEARS * esCue(p, 0.05, 0.74);
    var i;
    esAxes(P, a, '経過年数', null);
    /* 単位ラベルは目盛りより上に分離して描く */
    text('万円', P.x0 - esAs() * 0.8, P.y0 - esAs() * 1.05, {
      size: esAs(), align: 'right', color: C.light, alpha: a * 0.8, maxWidth: P.w * 0.4
    });
    for (i = 0; i <= 4; i++) {
      var v = i * 200;
      text(esNum(v), P.x0 - esAs() * 0.8, P.Y(v), {
        size: esAs(), align: 'right', color: C.light, alpha: a * 0.75, maxWidth: P.w * 0.16
      });
    }
    for (i = 0; i <= 3; i++) {
      text((i * 10) + '年', P.X(i * 10), P.y0 + P.h + esAs() * 1.6, {
        size: esAs(), color: C.light, alpha: a * 0.75, maxWidth: P.w * 0.2
      });
    }
    /* 単利（直線）と複利（指数カーブ） */
    esPlot(P, esSimpleVal, 0, yMax, 50, {
      color: C.light, width: esLW(), alpha: a * 0.9, dash: [7, 6], seed: 41
    });
    esPlot(P, esCompoundVal, 0, yMax, 60, {
      color: C.verm, width: Math.max(2, 2.2 * fx()), alpha: a, seed: 42
    });
    var endA = a * esCue(p, 0.70, 0.82);
    if (endA > 0.02 && yMax > 1) {
      esDot(P.X(yMax), P.Y(esCompoundVal(yMax)), Math.max(3, 4 * fx()), C.verm, endA);
      esDot(P.X(yMax), P.Y(esSimpleVal(yMax)), Math.max(3, 4 * fx()), C.light, endA);
    }
    if (yMax >= ES_YEARS - 0.5) {
      text('複利 761万円', clamp(P.X(ES_YEARS), P.x0 + P.w * 0.62, P.x0 + P.w * 0.9),
        P.Y(esCompoundVal(ES_YEARS)) - esVal() * 1.4, {
          size: esVal(), weight: 700, color: C.verm,
          alpha: a * esCue(p, 0.70, 0.82), maxWidth: P.w * 0.4
        });
      text('単利 310万円', clamp(P.X(ES_YEARS), P.x0 + P.w * 0.62, P.x0 + P.w * 0.9),
        P.Y(esSimpleVal(ES_YEARS)) + esVal() * 1.8, {
          size: esAs(), weight: 700, color: C.light,
          alpha: a * esCue(p, 0.70, 0.82), maxWidth: P.w * 0.4
        });
    }
    var diff = esCompoundVal(yMax) - esSimpleVal(yMax);
    text('差は ' + esNum(diff) + ' 万円まで開いた！', W / 2, by + bh + esVal() * 2.4, {
      size: esVal(), weight: 700, alpha: a * esCue(p, 0.59, 0.74), maxWidth: W * 0.94
    });
    esCaption(['最初の数年はほとんど差がつかないのに、後半でぐいっと引き離す'], a * esCue(p, 0.82, 0.95));
  }

  function es1HalfDraw(a, p) {
    var narrow = esNarrow();
    var headEnd = esHeading('半分に割り続けると／薬の間隔も遺跡の年代もわかる！', a);
    var titleH = esVal() * 1.9;
    var tickSpace = esAs() * 2.6;
    var blockTop = headEnd + H * 0.03;
    /* スマホの横長キャンバスでも収まるよう、左右2パネル並列にする（狭幅時は横幅を広げて余裕を作る） */
    var medBx = narrow ? W * 0.065 : W * 0.135;
    var carbBx = narrow ? W * 0.535 : W * 0.585;
    var medBw = narrow ? W * 0.39 : W * 0.335;
    var plotY = blockTop + titleH + esVal() * 1.0;
    /* カード下端が H*0.72 に入るよう、残りの高さをそのまま plot 高さにする */
    var bh = H * 0.71 - (plotY + tickSpace);
    var medPanelA = a;
    var carbPanelA = a * esCue(p, 0.40, 0.50);
    var tMaxMed = 18 * esCue(p, 0.05, 0.46);
    var tMaxCarb = (ES_HALF_LIFE * 3) * esCue(p, 0.45, 0.85);

    /* 1枚分の描画（枠・見出し・軸・目盛り・曲線・マイルストーン点） */
    function drawHalfPanel(opt) {
      var P = esBox(0, opt.tFull, 0, 110, opt.bx, plotY, opt.bw, bh);
      var pa = opt.panelA;
      if (pa <= 0.01) return P;
      var j;
      /* パネル背景カード（狭幅時は外側余白を詰めて内側を広くする） */
      var padL = W * (narrow ? 0.015 : 0.025);
      var padR = W * (narrow ? 0.015 : 0.035);
      var outerX = opt.bx - padL;
      var outerW = opt.bw + padL + padR;
      var outerTop = opt.top + esVal() * 0.15;
      var outerBot = plotY + bh + tickSpace;
      esCard(outerX + outerW / 2, (outerTop + outerBot) / 2, outerW, outerBot - outerTop, pa, opt.color, 'rgba(255,255,255,0.45)');
      /* 小見出し */
      text(opt.title, opt.bx + opt.bw / 2, opt.top + titleH * 0.55, {
        size: esVal(), weight: 700, color: opt.color, alpha: pa, maxWidth: opt.bw * 0.95
      });
      /* 軸線だけ描き、縦軸ラベルはY軸上端の左寄せに自前配置する */
      esAxes(P, pa, null, null);
      text('残量（%）', P.x0, P.y0 - esAs() * 0.85, {
        size: esAs(), align: 'left', color: C.light, alpha: pa * 0.8, maxWidth: P.w * 0.4
      });
      for (j = 0; j < opt.ticks.length; j++) {
        var tk = opt.ticks[j];
        var tlx = clamp(P.X(tk.t), P.x0 + P.w * 0.08, P.x0 + P.w * 0.92);
        text(tk.lab, tlx, P.y0 + P.h + esAs() * 1.6, {
          size: esAs(), color: C.light, alpha: pa * 0.85, maxWidth: P.w * 0.32
        });
      }
      if (opt.dash25) {
        var qA = pa * esCue(p, 0.62, 0.76);
        if (qA > 0.02) {
          esLine(P.x0, P.Y(25), P.x0 + P.w, P.Y(25), C.light, esLW() * 0.8, qA, [6, 5], 51);
        }
      }
      esPlot(P, opt.fn, 0, opt.tNow, 70, {
        color: opt.color, width: Math.max(2, 2.2 * fx()), alpha: pa, seed: opt.seed
      });
      for (j = 0; j < opt.miles.length; j++) {
        var m = opt.miles[j];
        if (opt.tNow < m.t) continue;
        var pct = 100 * Math.pow(0.5, m.t / opt.half);
        var mx = P.X(m.t), my = P.Y(pct);
        var ma = pa * esCue(p, m.p0, m.p1);
        if (ma <= 0.01) continue;
        esDot(mx, my, Math.max(3, 4 * fx()), opt.color, ma);
        if (m.pillLab) {
          /* 炭素の25%は点の上側にピルで置く */
          pill([m.lab], mx, my - esVal() * 1.65, {
            size: esAs(), weight: 700, alpha: ma, maxW: P.w * 0.3, border: 'rgba(60,70,160,.4)'
          });
        } else {
          /* ラベルは曲線の右上（100%だけ点の右横）の空き領域へ逃がす */
          var lx = mx + m.dx * P.w;
          var ly = my + esAs() * 0.2;
          if (m.up === 2) ly = my - esVal() * 1.1;
          else if (m.up === 3) ly = my - esVal() * 1.25;
          text(m.lab, lx, ly, {
            size: Math.max(11, esVal()), weight: 700, color: C.ink, alpha: ma,
            align: m.align || 'center', maxWidth: P.w * 0.3
          });
        }
      }
      return P;
    }

    /* 左：体の中の薬（6時間ごとに半分） */
    var Pmed = drawHalfPanel({
      panelA: medPanelA, color: C.verm, title: '体の中の薬（6時間で半分）',
      bx: medBx, bw: medBw, top: blockTop,
      tFull: 18, half: 6, tNow: tMaxMed, seed: 52, dash25: false,
      fn: function (t) { return 100 * Math.pow(0.5, t / 6); },
      ticks: [
        { t: 0, lab: '0' }, { t: 6, lab: '6' }, { t: 12, lab: '12' }, { t: 18, lab: '18時間' }
      ],
      miles: [
        { t: 0, lab: '100%', dx: 0.05, up: 1, align: 'left', p0: 0.05, p1: 0.16 },
        { t: 6, lab: '50%', dx: 0.04, up: 2, align: 'left', p0: 0.18, p1: 0.29 },
        { t: 12, lab: '25%', dx: 0.04, up: 2, align: 'left', p0: 0.31, p1: 0.42 },
        /* 狭幅時は12.5%を少し右へ寄せ、25%ラベルと近接させない */
        { t: 18, lab: '12.5%', dx: narrow ? -0.02 : -0.03, up: 3, p0: 0.40, p1: 0.48 }
      ]
    });
    /* 右：遺跡の炭素（5,700年ごとに半分） */
    drawHalfPanel({
      panelA: carbPanelA, color: C.indigo, title: '遺跡の炭素（5,700年で半分）',
      bx: carbBx, bw: medBw, top: blockTop,
      tFull: ES_HALF_LIFE * 3, half: ES_HALF_LIFE, tNow: tMaxCarb, seed: 53, dash25: true,
      fn: function (t) { return 100 * Math.pow(0.5, t / ES_HALF_LIFE); },
      /* 狭幅時は横軸目盛りが隣接接触しないよう短い表記にする */
      ticks: narrow ? [
        { t: 0, lab: '0' }, { t: ES_HALF_LIFE, lab: '5.7千' },
        { t: ES_HALF_LIFE * 2, lab: '1.1万' }, { t: ES_HALF_LIFE * 3, lab: '1.7万年' }
      ] : [
        { t: 0, lab: '0' }, { t: ES_HALF_LIFE, lab: '5,700' },
        { t: ES_HALF_LIFE * 2, lab: '11,400' }, { t: ES_HALF_LIFE * 3, lab: '17,100年' }
      ],
      miles: [
        { t: 0, lab: '100%', dx: 0.05, up: 1, align: 'left', p0: 0.45, p1: 0.55 },
        { t: ES_HALF_LIFE, lab: '50%', dx: 0.04, up: 2, align: 'left', p0: 0.58, p1: 0.68 },
        { t: ES_HALF_LIFE * 2, lab: '25%', pillLab: true, p0: 0.71, p1: 0.80 },
        { t: ES_HALF_LIFE * 3, lab: '12.5%', dx: narrow ? -0.02 : -0.03, up: 3, p0: 0.82, p1: 0.90 }
      ]
    });
    /* 薬パネルの補足（曲線の下の空き領域。狭幅では短くする） */
    var supA = a * esCue(p, 0.30, 0.45);
    if (supA > 0.01) {
      /* 狭幅時は補足が曲線に掛からないよう少し下に置く */
      text(narrow ? '飲む間隔がわかる' : '安全に飲める間隔がわかる',
        Pmed.X(narrow ? 7.5 : 8.0), Pmed.Y(narrow ? 9 : 15), {
        size: Math.max(11, esAs()), weight: 700, color: C.verm, alpha: supA, maxWidth: Pmed.w * 0.55
      });
    }
    if (p > 0.68) {
      pill(['残量 25% → 約 11,400 年前の遺跡！'], W * 0.5, H * 0.80, {
        size: esNote(), alpha: a * esCue(p, 0.68, 0.82),
        maxW: W * 0.92, border: 'rgba(60,70,160,.4)'
      });
    }
    esCaption(['薬の間隔も、遺跡の年代も「半分こ」から逆算できる'], a * esCue(p, 0.85, 0.97));
  }

  function es1Draw(a) {
    if (a <= 0.01) return;
    var p = S.els1P || 0;
    if (S.els1Step === 0) es1FoldDraw(a, p);
    else if (S.els1Step === 1) es1CompDraw(a, p);
    else es1HalfDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 2：ケタ数えのものさし（対数）と普通⇔対数の変身体験            */
  /* ================================================================== */
  function es2Enter(step) {
    esEnter(2);
    es2Reset();
    S.els2Step = step;
    S.els2P = 0;
  }
  function es2Tick(step, ms, p) {
    S.els2Step = step;
    S.els2P = esProgress(ms, ES2_DUR[step], p);
  }

  /* 位置割合：u=0 で線形、u=1 で対数（0..5 目盛り） */
  function esRulerFrac(v, u) {
    var lin = clamp(v / ES_RULER_MAX, 0, 1);
    var log = clamp(Math.log10(Math.max(v, 1)) / 5, 0, 1);
    return lerp(lin, log, clamp(u, 0, 1));
  }

  /* 定規本体。appear は対象ごとの出現率配列（0/1） */
  function esRulerDraw(a, u, appear) {
    /* 両端ラベル（2行表記の名前）がはみ出さないよう、定規を内側に寄せる */
    var pad = W * (esNarrow() ? 0.095 : 0.085);
    var x0 = esX0() + pad;
    var x1 = esX1() - pad;
    var y = H * (esNarrow() ? 0.37 : 0.39);
    var i;
    /* 軸 */
    esLine(x0, y, x1, y, C.ink, Math.max(1.8, 2 * fx()), a * 0.9, null, 61);
    /* 対数の目盛り番号（0..5、10^i cm の位置を補間） */
    var numA = a * clamp((u - 0.15) / 0.4, 0, 1);
    if (numA > 0.02) {
      for (i = 0; i <= 5; i++) {
        var nx = lerp(x0, x1, esRulerFrac(Math.pow(10, i), u));
        esLine(nx, y - esAs() * 0.5, nx, y - esAs() * 1.1, C.light, esLW() * 0.7, numA, null, 62 + i);
        text(String(i), nx, y - esAs() * 1.7, {
          size: esAs(), color: C.light, alpha: numA, maxWidth: (x1 - x0) * 0.12
        });
      }
    }
    /* 5 対象 */
    var vs = esVal();
    var rowGap = vs * 1.55;
    /* 段下げの残り具合（u<0.55 は全段下げで2行表記とも重ねず、0.85 で寄せきる） */
    var dropF = clamp((0.85 - u) / 0.3, 0, 1);
    for (i = 0; i < ES_RULER.length; i++) {
      var t = ES_RULER[i];
      var ap = appear ? (appear[i] == null ? 1 : appear[i]) : 1;
      if (ap <= 0.01) continue;
      var tx = lerp(x0, x1, esRulerFrac(t.v, u));
      /* 潰れたときはラベル行をずらして重ならないように下げる */
      var row = (i < 4) ? i : 0;
      var drop = row * rowGap * dropF;
      var labY = y + vs * 1.6 + drop;
      esLine(tx, y, tx, y + esAs() * 1.2, C.verm, esLW(), a * ap, null, 70 + i);
      esDot(tx, y, Math.max(3, 4 * fx()), C.verm, a * ap);
      /* 潰れているときは1行表記（重ならない）、広がったら2行表記へフェード切替 */
      var twoA = clamp((u - 0.4) / 0.15, 0, 1);
      /* 1行表記だけは長い文字列が端からはみ出さないよう寄せる */
      var lx1 = clamp(tx, W * 0.14, W * 0.86);
      /* 左端に潰れる対象は左寄せで並べ、引き出し線が文字を貫通しないようにする */
      var lxText = x0 + W * 0.022;
      if (twoA < 1) {
        if (i < 4) {
          text(t.name + ' (' + t.val + ')', lxText, labY, {
            size: vs, weight: 700, color: C.ink, alpha: a * ap * (1 - twoA),
            align: 'left', maxWidth: W * 0.42
          });
        } else {
          text(t.name + ' (' + t.val + ')', lx1, labY, {
            size: vs, weight: 700, color: C.ink, alpha: a * ap * (1 - twoA), maxWidth: W * 0.42
          });
        }
      }
      /* 2行表記は目盛りの真下に厳密に中央揃えする（クランプしない） */
      if (twoA > 0) {
        text(t.name, tx, labY, {
          size: vs, weight: 700, color: C.ink, alpha: a * ap * twoA, maxWidth: W * 0.3
        });
        text(t.val, tx, labY + vs * 1.15, {
          size: esAs(), color: C.light, alpha: a * ap * twoA, maxWidth: W * 0.3
        });
      }
      if (drop > 4) {
        if (twoA < 1 && i < 4) {
          /* L字に曲げてラベルの左端へ繋ぐ（文字の上を線が通らない） */
          esLine(tx, y + esAs(), tx, labY, C.light, esLW() * 0.6, a * ap * 0.7, null, 80 + i);
          esLine(tx, labY, lxText - 4, labY, C.light, esLW() * 0.6, a * ap * 0.7, null, 81 + i);
        } else {
          var dropX = twoA > 0 ? tx : lx1;
          esLine(tx, y + esAs(), dropX, labY - vs * 0.4, C.light, esLW() * 0.6, a * ap * 0.7, null, 80 + i);
        }
      }
    }
    return {
      x0: x0, x1: x1, y: y,
      /* 実際のラベル下端（1行時は1行分、2行時は2行分＋段下げ） */
      labBottom: y + vs * 1.6 + rowGap * 3 * dropF + (u < 0.4 ? vs * 0.7 : vs * 1.15 + esAs() * 0.5)
    };
  }

  function es2ProblemDraw(a, p) {
    var headEnd = esHeading('普通の定規では／ケタ違いは潰れてしまう', a);
    var appear = [];
    var i;
    for (i = 0; i < ES_RULER.length; i++) {
      /* リスト朗読（S3：p≈0.297〜、ビー玉言及 p≈0.32）に合わせ後ろ倒しする */
      appear.push(esCue(p, 0.28 + i * 0.11, 0.4 + i * 0.11));
    }
    var R = esRulerDraw(a, 0, appear);
    text('スカイツリーに合わせた瞬間、左端にギュッと潰れて見分けがつかない', W / 2, R.labBottom + esVal() * 1.3, {
      size: esNote(), weight: 700, alpha: a * esCue(p, 0.62, 0.8), maxWidth: W * 0.94
    });
    void headEnd;
  }

  function es2LogDraw(a, p) {
    esHeading('10倍ごとに1マス進む／ケタ数えのものさし', a);
    var u = easeInOutCubic(esCue(p, 0.12, 0.46));
    var R = esRulerDraw(a, u, null);
    var noteA = a * esCue(p, 0.62, 0.82);
    text('1cm→0 ／ 10cm→1 ／ 1m→2 ／ 10m→3 ／ 100m→4 ／ 1km→5', W / 2, R.labBottom + esVal() * 1.3, {
      size: esNote(), weight: 700, alpha: noteA, maxWidth: W * 0.94
    });
    if (p > 0.78) {
      pill(['10 を何回かけたか ＝ 対数！'], W * 0.5, R.labBottom + esVal() * 3.4, {
        size: esNote(), alpha: a * esCue(p, 0.78, 0.92),
        maxW: W * 0.92, border: 'rgba(217,78,65,.35)'
      });
    }
  }

  function es2PlayDraw(a, p) {
    esHeading('体験：普通目盛りから／対数目盛りへ変身！', a);
    var u = clamp((S.elsScale || 0) / 100, 0, 1);
    var R = esRulerDraw(a, u, null);
    void p;
    var mode = '';
    if (u < 0.05) mode = '普通目盛り：左端に潰れている';
    else if (u > 0.95) mode = '対数目盛り：ケタ違いが一目で並ぶ！';
    else mode = '変身中… ' + Math.round(u * 100) + '%';
    text(mode, W / 2, R.labBottom + esVal() * 1.3, {
      size: esVal(), weight: 700,
      color: u > 0.95 ? C.verm : C.ink, alpha: a, maxWidth: W * 0.94
    });
    if (u >= 0.95) {
      pill(['★ ケタ違いが一目で並ぶ！'], W * 0.5, R.labBottom + esVal() * 3.6, {
        size: esNote(), alpha: a, maxW: W * 0.92, border: 'rgba(217,78,65,.35)'
      });
    }
  }

  function es2Draw(a) {
    if (a <= 0.01) return;
    var p = S.els2P || 0;
    if (S.els2Step === 0) es2ProblemDraw(a, p);
    else if (S.els2Step === 1) es2LogDraw(a, p);
    else es2PlayDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 3：耳と地震の対数ものさし＋マグニチュード体験                  */
  /* ================================================================== */
  function es3Enter(step) {
    esEnter(3);
    es3Reset();
    S.els3Step = step;
    S.els3P = 0;
  }
  function es3Tick(step, ms, p) {
    S.els3Step = step;
    S.els3P = esProgress(ms, ES3_DUR[step], p);
  }

  function es3Mag() { return clamp(S.elsMag == null ? 4.0 : S.elsMag, 4.0, 9.0); }
  function es3SetMag(v) { S.elsMag = clamp(v, 4.0, 9.0); }
  /* M4 を 1 倍とするエネルギー倍率 */
  function esMagRatio(m) { return Math.pow(10, 1.5 * (m - 4.0)); }

  function es3SenseDraw(a, p) {
    esHeading('耳も「10倍ごとに1段階」の／対数のものさし', a);
    var narrow = esNarrow();
    var xL = narrow ? W * 0.06 : W * 0.12;
    var xR = narrow ? W * 0.94 : W * 0.88;
    var w = xR - xL;
    var colL = xL + w * 0.17, colM = xL + w * 0.50, colR = xL + w * 0.83;
    var topY = H * (narrow ? 0.26 : 0.24);
    var rowH = H * (narrow ? 0.105 : 0.115);
    var vs = esVal(), as = esAs();
    /* 列見出し */
    text('エネルギーの比', colL, topY, { size: as, weight: 700, color: C.light, alpha: a * 0.9, maxWidth: w * 0.3 });
    text('人間の耳の段階', colR, topY, { size: as, weight: 700, color: C.light, alpha: a * 0.9, maxWidth: w * 0.3 });
    text('対応', colM, topY, { size: as, weight: 700, color: C.light, alpha: a * 0.9, maxWidth: w * 0.3 });
    var ratios = ['1倍', '1万倍', '1億倍', '1兆倍'];
    var dbs = [
      { v: '20 dB', n: 'ささやき声' },
      { v: '60 dB', n: '会話' },
      { v: '100 dB', n: '電車' },
      { v: '140 dB', n: 'ジェット機' }
    ];
    var i;
    for (i = 0; i < 4; i++) {
      /* 前半の言及（p≈0.16〜0.48）に寄せ、ジェット機の行も早めに揃える */
      var ra = a * esCue(p, 0.16 + i * 0.08, 0.24 + i * 0.08);
      if (ra <= 0.01) continue;
      var cy = topY + as * 2.0 + rowH * 0.42 + i * rowH;
      var cardW = w * 0.27;
      var cardH = rowH * 0.72;
      esCard(colL, cy, cardW, cardH, ra, C.light);
      esCard(colR, cy, cardW, cardH, ra, C.verm);
      text(ratios[i], colL, cy, { size: vs, weight: 700, alpha: ra, maxWidth: cardW * 0.92 });
      text(dbs[i].v, colR, cy - vs * 0.55, { size: vs, weight: 700, color: C.verm, alpha: ra, maxWidth: cardW * 0.92 });
      text(dbs[i].n, colR, cy + vs * 0.75, { size: as, color: C.light, alpha: ra, maxWidth: cardW * 0.92 });
      /* 左右カードを1本の矢印でつなぎ、中央には対応するケタ指数だけを示す */
      lineWithArrow(colL + cardW / 2 + 4, cy, colR - cardW / 2 - 4, cy, C.light, Math.max(1.2, 1.4 * fx()), ra * 0.85);
      var exps = ['×1', '×10⁴', '×10⁸', '×10¹²'];
      text(exps[i], colM, cy - as * 0.95, { size: as, weight: 700, color: C.ink, alpha: ra, maxWidth: w * 0.24 });
    }
    var midA = a * esCue(p, 0.78, 0.92);
    if (midA > 0.02) {
      pill([esNarrow() ? '×10 ごとに ＋10 dB' : '×10 ごとに ＋1 段階（＋10 dB）／ ×1万倍ごとに ＋40 dB'], W * 0.5, Math.min(H * 0.90, topY + as * 2.0 + 4 * rowH + vs * 0.6), {
        size: esNote(), alpha: midA, maxW: W * 0.92, border: 'rgba(217,78,65,.35)'
      });
    }
  }

  function es3MagDraw(a, p) {
    esHeading('マグニチュード：1増えると約32倍／2増えると1000倍！', a);
    var narrow = esNarrow();
    var data = [
      { m: 'M5', r: '1倍', ratio: 1 },
      { m: 'M6', r: '約32倍', ratio: Math.pow(10, 1.5) },
      { m: 'M7', r: '1000倍', ratio: 1000 }
    ];
    var x0 = esX0(), x1 = esX1();
    var colW = (x1 - x0) / 3;
    var cy = H * (narrow ? 0.46 : 0.48);
    var rMax = Math.min(colW * 0.40, H * 0.20);
    var i;
    for (i = 0; i < 3; i++) {
      var ap = a * esCue(p, 0.08 + i * 0.2, 0.22 + i * 0.2);
      if (ap <= 0.01) continue;
      var cx = x0 + colW * (i + 0.5);
      var rr = Math.max(9, rMax * Math.pow(data[i].ratio, 0.4) / Math.pow(1000, 0.4));
      esCircle(cx, cy, rr, ap, i === 2 ? 'rgba(217,78,65,0.30)' : 'rgba(70,90,180,0.18)',
        i === 2 ? C.verm : C.indigo);
      text(data[i].m, cx, cy + rMax + esVal() * 1.2, {
        size: esVal(), weight: 700, alpha: ap, maxWidth: colW * 0.9
      });
      text(data[i].r, cx, cy + rMax + esVal() * 2.4, {
        size: esAs(), weight: 700, color: i === 2 ? C.verm : C.light, alpha: ap, maxWidth: colW * 0.9
      });
    }
    text('M5 を基準にすると M7 は…', W / 2, cy - rMax - esVal() * 1.6, {
      size: esAs(), color: C.light, alpha: a * esCue(p, 0.05, 0.15), maxWidth: W * 0.9
    });
    if (p > 0.66) {
      pill(['数字では 2 しか違わないのに、エネルギーは 1000倍！'], W * 0.5,
        cy + rMax + esVal() * 4.6, {
          size: esNote(), alpha: a * esCue(p, 0.66, 0.82),
          maxW: W * 0.92, border: 'rgba(217,78,65,.35)'
        });
    }
  }

  function es3PlayDraw(a, p) {
    void p;
    var m = es3Mag();
    var ratio = esMagRatio(m);
    var narrow = esNarrow();
    var cx = narrow ? W * 0.50 : W * 0.33;
    var cy = narrow ? H * 0.31 : H * 0.52;
    /* エネルギー円の半径は面積比そのまま（上限で潰さない） */
    var rBase = Math.max(4.5, Math.min(W, H) * 0.007);
    var r = rBase * Math.sqrt(ratio);
    var fillA = lerp(0.28, 0.84, clamp((m - 4.0) / 4.5, 0, 1));
    /* 最背面：エネルギー円。巨大化したら全面赤塗りで負荷を避ける */
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(217, 78, 65, ' + fillA + ')';
    if (r > Math.hypot(W, H) * 1.05) {
      ctx.fillRect(0, 0, W, H);
    } else {
      ctx.strokeStyle = C.verm;
      ctx.lineWidth = Math.max(1.2, 1.5 * fx());
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
    /* 基準となる M4.0 の小さな丸を常に残す（最初との対比用） */
    esCircle(cx, cy, rBase, a, C.verm, '#FFFFFF');
    if (m >= 5.5) {
      pill(['M4.0'], cx, cy + rBase + esVal() * 1.55, {
        size: esAs(), weight: 700, alpha: a, maxW: W * 0.24, border: 'rgba(217,78,65,.35)'
      });
    } else {
      text('M4.0（基準）', cx, cy + rBase + esVal() * 1.1, {
        size: Math.max(11, esAs()), weight: 700, color: C.ink, alpha: a, maxWidth: W * 0.24
      });
    }
    /* 最前面：赤に覆われても読めるよう、見出しの背面に和紙帯を敷く（右上ボタンを避ける） */
    var headTxt = narrow ? '体験：マグニチュードを／上げてみよう' : '体験：マグニチュードを上げてみよう';
    var headLines = (narrow && headTxt.length > 14) ? 2 : 1;
    var hs = esTitle();
    var headCxY = H * 0.055 + hs * 0.7;
    var plateTop = headCxY - hs * 0.85;
    var plateH = hs * 1.7 + (headLines - 1) * hs * 1.55;
    var plateW = W * (narrow ? 0.70 : 0.60);
    esCard(W * 0.5, plateTop + plateH / 2, plateW, plateH, a, 'rgba(217,78,65,.35)', 'rgba(251, 249, 242, 0.92)');
    esHeading(headTxt, a);
    /* 最前面：固定位置の和紙カード（半径に依存させない）。上下余白を均等にする */
    var cardX = narrow ? W * 0.50 : W * 0.68;
    var cardY = narrow ? H * 0.65 : H * 0.50;
    var cardW = Math.min(W * 0.92, narrow ? W * 0.84 : W * 0.44);
    var lh1 = esTitle() * 1.15;
    var lh2 = esVal() * 1.35;
    var lh3 = esAs() * 1.35;
    var hasExtra = (m >= 6.8);
    var lh4 = hasExtra ? esVal() * 1.35 : 0;
    var contentH = lh1 + lh2 + lh3 + lh4;
    var padY = Math.max(esVal() * 0.85, esTitle() * 0.55);
    var cardH = contentH + padY * 2;
    esCard(cardX, cardY, cardW, cardH, a, 'rgba(217,78,65,.45)', 'rgba(251, 249, 242, 0.94)');
    var ty = cardY - contentH / 2 + lh1 / 2;
    text('M' + m.toFixed(1), cardX, ty, {
      size: esTitle(), weight: 700, color: C.verm, alpha: a, maxWidth: cardW * 0.92
    });
    ty += lh1 / 2 + lh2 / 2;
    text('M4.0 の ' + esRatioStr(ratio), cardX, ty, {
      size: esVal(), weight: 700, alpha: a, maxWidth: cardW * 0.92
    });
    ty += lh2 / 2 + lh3 / 2;
    text('（M4.0 → 1倍 ／ M6.0 → 1,000倍 ／ M8.0 → 1,000,000倍）', cardX, ty, {
      size: esAs(), color: C.light, alpha: a * 0.9, maxWidth: cardW * 0.92
    });
    if (hasExtra) {
      ty += lh3 / 2 + lh4 / 2;
      text('画面を突き破るエネルギー！', cardX, ty, {
        size: esVal(), weight: 700, color: C.verm, alpha: a, maxWidth: cardW * 0.92
      });
    }
    /* 最前面：クリアピル（和紙カードとは離れた下部に置く） */
    if (m >= 5.95) {
      pill(['クリア！M が 2 増えるとエネルギーは 1000倍！'], W * 0.5,
        narrow ? H * 0.895 : H * 0.85, {
          size: esNote(), alpha: a, maxW: W * 0.92, border: 'rgba(217,78,65,.35)'
        });
    }
  }

  function es3Draw(a) {
    if (a <= 0.01) return;
    var p = S.els3P || 0;
    if (S.els3Step === 0) es3SenseDraw(a, p);
    else if (S.els3Step === 1) es3MagDraw(a, p);
    else es3PlayDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 4：逆再生のワザ――二分探索                                    */
  /* ================================================================== */
  function es4Enter(step) {
    esEnter(4);
    es4Reset();
    S.els4Step = step;
    S.els4P = 0;
  }
  function es4Tick(step, ms, p) {
    S.els4Step = step;
    S.els4P = esProgress(ms, ES4_DUR[step], p);
  }

  function es4SearchDraw(a, p) {
    esHeading('100万人ぶんの名簿を／先頭からめくったら…', a);
    var narrow = esNarrow();
    var bx = narrow ? W * 0.14 : W * 0.28;
    var bw = (narrow ? W * 0.72 : W * 0.44);
    var by = H * 0.26;
    var bh = H * (narrow ? 0.36 : 0.42);
    /* 名簿ページ */
    esCard(bx + bw / 2, by + bh / 2, bw, bh, a, C.ink);
    var rows = 8;
    var i;
    /* S2（p<0.52）は名簿紹介・待機状態とし、走査は全数走査の説明（S3）に集中させる */
    var scan = esCue(p, 0.52, 0.88);
    var cur = Math.min(rows - 1, Math.floor(scan * rows * 3)) % rows;
    for (i = 0; i < rows; i++) {
      var ry = by + bh * (0.14 + 0.72 * i / (rows - 1));
      var hot = (i === cur);
      esLine(bx + bw * 0.08, ry, bx + bw * (hot ? 0.92 : 0.62), ry,
        hot ? C.verm : C.light, esLW() * (hot ? 1.5 : 0.9), a * (hot ? 1 : 0.75), null, 90 + i);
    }
    text('あいうえお順の名簿 100万人分', bx + bw / 2, by - esVal() * 0.8, {
      size: esAs(), color: C.light, alpha: a * 0.9, maxWidth: bw * 1.1
    });
    /* 虫眼鏡：行をなぞる */
    var mx = bx + bw * (0.30 + 0.35 * ((scan * rows * 3) % 1));
    var my = by + bh * (0.14 + 0.72 * cur / (rows - 1)) - 4;
    var mr = Math.min(bw * 0.16, H * 0.07);
    var magA = a * esCue(p, 0.52, 0.62);
    if (magA > 0.02) {
      esCircle(mx, my, mr, magA, 'rgba(255,255,255,0.20)', C.verm);
      var ha = Math.PI * 0.25;
      esLine(mx + mr * Math.cos(ha), my + mr * Math.sin(ha),
        mx + mr * 1.9 * Math.cos(ha), my + mr * 1.9 * Math.sin(ha),
        C.verm, Math.max(2, 2.4 * fx()), magA, null, 99);
    }
    /* 調べた回数カウンタ */
    var cnt = Math.floor(esCue(p, 0.52, 0.88) * ES_SEARCH_N);
    text('調べた回数： ' + esNum(cnt) + ' 回…', W / 2, by + bh + esVal() * 2.2, {
      size: esVal(), weight: 700, alpha: a * esCue(p, 0.52, 0.64), maxWidth: W * 0.94
    });
    if (p > 0.8) {
      pill(['運が悪いと最大 1,000,000 回！とても間に合わない'], W * 0.5, by + bh + esVal() * 4.4, {
        size: esNote(), alpha: a * esCue(p, 0.8, 0.92),
        maxW: W * 0.92, border: 'rgba(217,78,65,.35)'
      });
    }
  }

  function es4HalfDraw(a, p) {
    esHeading('ど真ん中を見て／不要な半分をバッサリ捨てる！', a);
    var x0 = esX0() + W * 0.04;
    var x1 = esX1() - W * 0.04;
    var bw = x1 - x0;
    var by = H * (esNarrow() ? 0.42 : 0.44);
    var bh = H * 0.14;
    var i;
    /* 4 区分：あ〜さ / さ〜な / な〜わ（あ行・さ行・な行・わ行の境目） */
    var bounds = [0, 0.25, 0.5, 1.0];
    var labels = ['あ行', 'さ行', 'な行', 'わ行'];
    var phase1 = esCue(p, 0.18, 0.45);   /* な〜わ を消去 */
    var phase2 = esCue(p, 0.62, 0.88);   /* あ〜さ を消去 */
    for (i = 0; i < 3; i++) {
      var segX0 = x0 + bw * bounds[i];
      var segX1 = x0 + bw * bounds[i + 1];
      var segW = segX1 - segX0;
      var gone = 0;
      if (i === 2) gone = phase1;
      if (i === 0) gone = phase2;
      var segA = a * (1 - gone * 0.85);
      esCard(segX0 + segW / 2, by, segW - 4, bh, segA, i === 1 ? C.verm : C.light,
        i === 1 ? 'rgba(217,78,65,0.14)' : 'rgba(255,255,255,0.5)');
      text(labels[i] + '〜' + labels[i + 1], segX0 + segW / 2, by, {
        size: esAs(), weight: 700, color: i === 1 ? C.verm : C.ink,
        alpha: segA, maxWidth: segW * 0.92
      });
      if (gone > 0.05) {
        var xa = a * gone;
        var pad = Math.min(segW * 0.18, bh * 0.3);
        esLine(segX0 + pad, by - bh / 2 + pad, segX1 - pad, by + bh / 2 - pad, C.verm, Math.max(2, 2.4 * fx()), xa, null, 120 + i);
        esLine(segX0 + pad, by + bh / 2 - pad, segX1 - pad, by - bh / 2 + pad, C.verm, Math.max(2, 2.4 * fx()), xa, null, 130 + i);
      }
    }
    /* 範囲ラベル（下） */
    text('あ', x0, by + bh / 2 + esAs() * 1.6, { size: esAs(), align: 'left', color: C.light, alpha: a * 0.85, maxWidth: bw * 0.2 });
    text('さ', x0 + bw * 0.25, by + bh / 2 + esAs() * 1.6, { size: esAs(), color: C.light, alpha: a * 0.85, maxWidth: bw * 0.2 });
    text('な', x0 + bw * 0.5, by + bh / 2 + esAs() * 1.6, { size: esAs(), color: C.light, alpha: a * 0.85, maxWidth: bw * 0.2 });
    text('わ', x1, by + bh / 2 + esAs() * 1.6, { size: esAs(), align: 'right', color: C.light, alpha: a * 0.85, maxWidth: bw * 0.2 });

    /* フェーズ1：真ん中（な）を開く虫眼鏡 */
    var magA1 = a * esCue(p, 0.04, 0.16) * (1 - esCue(p, 0.3, 0.45));
    var magA2 = a * esCue(p, 0.5, 0.62) * (1 - esCue(p, 0.78, 0.9));
    var mr = Math.min(bw * 0.055, H * 0.055);
    if (magA1 > 0.02) {
      var m1x = x0 + bw * 0.5;
      esCircle(m1x, by - bh * 0.9, mr, magA1, 'rgba(255,255,255,0.2)', C.verm);
      text('真ん中は「な行」', m1x, by - bh * 0.9 - mr - esAs() * 1.2, {
        size: esAs(), weight: 700, color: C.verm, alpha: magA1, maxWidth: bw * 0.4
      });
    }
    if (magA2 > 0.02) {
      var m2x = x0 + bw * 0.25;
      esCircle(m2x, by - bh * 0.9, mr, magA2, 'rgba(255,255,255,0.2)', C.verm);
      text('残りの真ん中は「さ行」', m2x, by - bh * 0.9 - mr - esAs() * 1.2, {
        size: esAs(), weight: 700, color: C.verm, alpha: magA2, maxWidth: bw * 0.4
      });
    }
    /* フェーズ2後に残った中央ブロック（さ行〜な行）が「たなかさん」の居場所 */
    var hereA = a * esCue(p, 0.88, 0.97);
    if (hereA > 0.02) {
      var hereX = x0 + bw * 0.375;
      text('たなかさんはココ！', hereX, by - bh / 2 - esVal() * 1.1, {
        size: esAs(), weight: 700, color: C.verm, alpha: hereA, maxWidth: bw * 0.34
      });
      lineWithArrow(hereX, by - bh / 2 - esVal() * 0.55, hereX, by - bh / 2 - 2, C.verm, Math.max(1.2, 1.4 * fx()), hereA);
    }

    var capY = by + bh / 2 + esVal() * 3.4;
    if (phase1 > 0.05 && phase2 <= 0.05) {
      text('「た」は「な」より前 → 後ろ半分 50万人を捨てる！', W / 2, capY, {
        size: esNote(), weight: 700, alpha: a * phase1, maxWidth: W * 0.94
      });
    } else if (phase2 > 0.05) {
      text('「た」は「さ」より後 → 前の 25万人も捨てる！ 残り 25万人', W / 2, capY, {
        size: esNote(), weight: 700, alpha: a * phase2, maxWidth: W * 0.94
      });
    } else {
      text('あいうえお順だから、ど真ん中を見れば不要な半分が分かる', W / 2, capY, {
        size: esNote(), alpha: a * esCue(p, 0.02, 0.12), maxWidth: W * 0.94
      });
    }
    text('候補 100万人 → 50万人 → 25万人 … 半分ずつ減る！', W / 2, capY + esVal() * 1.7, {
      size: esAs(), color: C.light, alpha: a * esCue(p, 0.7, 0.9), maxWidth: W * 0.94
    });
  }

  function es4LogDraw(a, p) {
    esHeading('何回半分にできるか ＝ 対数そのもの！', a);
    var narrow = esNarrow();
    var x0 = esX0() + W * 0.03;
    var x1 = esX1() - W * 0.03;
    var bw = x1 - x0;
    /* 上段：指数（2 を掛け続ける） */
    var topY = H * (narrow ? 0.30 : 0.28);
    var botY = H * (narrow ? 0.58 : 0.56);
    var boxW = bw / 6.4;
    var boxH = esVal() * 2.6;
    var topVals = [
      { v: '1', n: 0 }, { v: '2', n: 1 }, { v: '4', n: 2 }, { v: '8', n: 3 },
      { v: '…', n: 10 }, { v: '100万', n: 20 }
    ];
    var botVals = [
      { v: '100万', n: 0 }, { v: '50万', n: 1 }, { v: '25万', n: 2 }, { v: '…', n: 10 },
      { v: '2', n: 19 }, { v: '1', n: 20 }
    ];
    var i;
    text('2 をかけ続ける（指数）', x0, topY - boxH * 0.85, {
      size: esAs(), align: 'left', weight: 700, color: C.verm, alpha: a * 0.95, maxWidth: bw * 0.6
    });
    text('半分にし続ける（何回で1人？）', x0, botY - boxH * 0.85, {
      size: esAs(), align: 'left', weight: 700, color: C.indigo, alpha: a * 0.95, maxWidth: bw * 0.6
    });
    for (i = 0; i < topVals.length; i++) {
      var ta = a * esCue(p, 0.06 + i * 0.09, 0.16 + i * 0.09);
      if (ta <= 0.01) continue;
      var tcx = x0 + boxW * (i + 0.5) + (bw - boxW * 6) / 2;
      esCard(tcx, topY, boxW * 0.92, boxH, ta, C.verm, 'rgba(217,78,65,0.10)');
      text(topVals[i].v, tcx, topY, { size: esVal(), weight: 700, color: C.verm, alpha: ta, maxWidth: boxW * 0.9 });
      if (i < topVals.length - 1) {
        lineWithArrow(tcx + boxW * 0.46, topY, tcx + boxW * 0.56, topY, C.light, Math.max(1.1, 1.3 * fx()), ta * 0.8);
      }
    }
    /* 中央の逆再生矢印 */
    var midA = a * esCue(p, 0.42, 0.58);
    if (midA > 0.02) {
      lineWithArrow((x0 + x1) / 2, topY + boxH * 0.7, (x0 + x1) / 2, botY - boxH * 0.7, C.ink, Math.max(1.6, 1.8 * fx()), midA);
      text('逆再生', (x0 + x1) / 2 + boxW * 0.7, (topY + botY) / 2, {
        size: esAs(), weight: 700, alpha: midA, maxWidth: bw * 0.3
      });
    }
    for (i = 0; i < botVals.length; i++) {
      /* 下段カードを前倒しし、最後の「1人」を p≈0.76〜0.84 で完成させる */
      var ba = a * esCue(p, 0.46 + i * 0.06, 0.54 + i * 0.06);
      if (ba <= 0.01) continue;
      var bcx = x0 + boxW * (i + 0.5) + (bw - boxW * 6) / 2;
      esCard(bcx, botY, boxW * 0.92, boxH, ba, C.indigo, 'rgba(70,90,180,0.10)');
      text(botVals[i].v, bcx, botY, { size: esVal(), weight: 700, color: C.indigo, alpha: ba, maxWidth: boxW * 0.9 });
      if (i < botVals.length - 1) {
        lineWithArrow(bcx + boxW * 0.46, botY, bcx + boxW * 0.56, botY, C.light, Math.max(1.1, 1.3 * fx()), ba * 0.8);
      }
    }
    var capA = a * esCue(p, 0.74, 0.86);
    text('2 を 20 回かけると 100万を超える ＝ 探す回数はたった 20 回！', W / 2, botY + boxH * 1.2, {
      size: esNote(), weight: 700, alpha: capA, maxWidth: W * 0.94
    });
    if (p > 0.82) {
      pill(['データ 1,000 倍（10 億件）でも、たった 30 回！'], W * 0.5, botY + boxH * 2.5, {
        size: esNote(), alpha: a * esCue(p, 0.82, 0.94),
        maxW: W * 0.92, border: 'rgba(60,70,160,.4)'
      });
    }
  }

  function es4Draw(a) {
    if (a <= 0.01) return;
    var p = S.els4P || 0;
    if (S.els4Step === 0) es4SearchDraw(a, p);
    else if (S.els4Step === 1) es4HalfDraw(a, p);
    else es4LogDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 5：まとめ（指数と対数は表と裏）                                */
  /* ================================================================== */
  function es5Enter(step) {
    esEnter(5);
    es5Reset();
    S.els5Step = step;
    S.els5P = 0;
  }
  function es5Tick(step, ms, p) {
    S.els5Step = step;
    S.els5P = esProgress(ms, ES5_DUR[step], p);
  }

  function es5CardDraw(a, p) {
    var narrow = esNarrow();
    esHeading('爆発する世界と／それを手懐けるものさし', a);
    var vs = esVal(), as = esAs();
    var x0 = esX0(), x1 = esX1();
    var cw, ch, lx, rx, ly, ry;
    if (narrow) {
      cw = (x1 - x0) * 0.92;
      ch = H * 0.24;
      lx = W / 2; ly = H * 0.34;
      rx = W / 2; ry = ly + ch + H * 0.09;
    } else {
      cw = (x1 - x0) * 0.38;
      ch = H * 0.46;
      lx = x0 + cw / 2; ly = H * 0.52;
      rx = x1 - cw / 2; ry = ly;
    }
    var aL = a * esCue(p, 0.05, 0.25);
    var aR = a * esCue(p, 0.35, 0.55);
    var aM = a * esCue(p, 0.62, 0.82);
    /* 左カード：指数 */
    if (aL > 0.01) {
      esCard(lx, ly, cw, ch, aL, C.verm, 'rgba(217,78,65,0.08)');
      text('指数（かけ続ける爆発）', lx, ly - ch / 2 + vs * 1.5, {
        size: vs, weight: 700, color: C.verm, alpha: aL, maxWidth: cw * 0.92
      });
      var leftLines = ['紙 42回 → 月に届く', 'お金の複利が雪だるま式', '遺跡の半減期 5,700年'];
      var i;
      for (i = 0; i < leftLines.length; i++) {
        text(leftLines[i], lx, ly - ch / 2 + vs * (3.4 + i * 1.9), {
          size: as, alpha: aL * 0.95, maxWidth: cw * 0.92
        });
      }
    }
    /* 右カード：対数 */
    if (aR > 0.01) {
      esCard(rx, ry, cw, ch, aR, C.indigo, 'rgba(70,90,180,0.08)');
      text('対数（何回かけたか数える）', rx, ry - ch / 2 + vs * 1.5, {
        size: vs, weight: 700, color: C.indigo, alpha: aR, maxWidth: cw * 0.92
      });
      var rightLines = ['ケタ数えのものさし', '音と地震を一つの目盛りに', '100万件 → 20回検索'];
      var j;
      for (j = 0; j < rightLines.length; j++) {
        text(rightLines[j], rx, ry - ch / 2 + vs * (3.4 + j * 1.9), {
          size: as, alpha: aR * 0.95, maxWidth: cw * 0.92
        });
      }
    }
    /* 中央：双方向矢印＋バッジ */
    if (aM > 0.02) {
      if (narrow) {
        lineWithArrow(W / 2 - cw * 0.2, ly + ch / 2 + 6, W / 2 - cw * 0.2, ry - ch / 2 - 6, C.ink, Math.max(1.6, 1.8 * fx()), aM);
        lineWithArrow(W / 2 + cw * 0.2, ry - ch / 2 - 6, W / 2 + cw * 0.2, ly + ch / 2 + 6, C.ink, Math.max(1.6, 1.8 * fx()), aM);
      } else {
        lineWithArrow(lx + cw / 2 + 6, ly, rx - cw / 2 - 6, ly, C.ink, Math.max(1.6, 1.8 * fx()), aM);
        lineWithArrow(rx - cw / 2 - 6, ly + vs * 1.6, lx + cw / 2 + 6, ly + vs * 1.6, C.ink, Math.max(1.6, 1.8 * fx()), aM);
      }
      var byy = narrow ? (ly + ch / 2 + ry - ch / 2) / 2 : ly - vs * 2.2;
      pill(['表と裏の逆ワザ！'], W * 0.5, byy, {
        size: esNote(), alpha: aM, maxW: W * 0.8, border: 'rgba(40,40,40,.35)'
      });
    }
    if (p > 0.85) {
      text('いつも二人三脚で世界を動かしている', W / 2,
        (narrow ? ry + ch / 2 : ly + ch / 2) + vs * 1.6, {
          size: esNote(), weight: 700, alpha: a * esCue(p, 0.85, 0.96), maxWidth: W * 0.94
        });
    }
  }

  function es5Draw(a) {
    if (a <= 0.01) return;
    es5CardDraw(a, S.els5P || 0);
  }

  /* ================================================================== */
  /* 体験プロンプト                                                      */
  /* ================================================================== */
  function esScaleText() {
    var u = clamp((S.elsScale || 0) / 100, 0, 1);
    if (u < 0.05) return '普通目盛り';
    if (u > 0.95) return '対数目盛り';
    return '変身中 ' + Math.round(u * 100) + '%';
  }
  function esMagText() {
    var m = es3Mag();
    return 'M' + m.toFixed(1) + '（M4 の ' + esRatioStr(esMagRatio(m)) + '）';
  }

  var ES_PROMPTS = {
    els_scale: {
      title: '目盛りを変身させてみよう',
      hint: 'スライダー（または ← → キー）で「目盛りの切り替え」を動かすと、普通目盛りから対数目盛りへ連続的に変身します。右端まで動かして、ケタ違いが一目で並ぶのを見ましょう。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: '目盛りの切り替え',
        min: 0, max: 100, step: 2,
        get: function () { return clamp(S.elsScale || 0, 0, 100); },
        set: function (v) { S.elsScale = clamp(v, 0, 100); },
        format: function (v) { return Math.round(v) + '%'; },
        valueText: function () { return esScaleText(); }
      },
      onShow: function () { if (nValue) nValue.textContent = Math.round(S.elsScale || 0) + '%'; },
      readout: function () { if (readoutEl) readoutEl.textContent = esScaleText(); }
    },
    els_mag: {
      title: 'マグニチュードを動かしてみよう',
      hint: 'スライダー（または ← → キー）でマグニチュードを変えると、M4 を基準にしたエネルギーの倍率が跳ね上がります。M6.0（1000倍）まで上げてみましょう。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: 'マグニチュード',
        min: 4, max: 9, step: 0.1,
        get: function () { return es3Mag(); },
        set: function (v) { es3SetMag(v); },
        format: function (v) { return v.toFixed(1); },
        valueText: function () { return esMagText(); }
      },
      onShow: function () { if (nValue) nValue.textContent = 'M' + es3Mag().toFixed(1); },
      readout: function () { if (readoutEl) readoutEl.textContent = esMagText(); }
    }
  };

  /* ================================================================== */
  /* 13ステップ                                                          */
  /* ================================================================== */
  var STEPS_EXPLOG_STD = [
    /* ---- Scene 1：掛け算をくり返す「爆発」と「半分こ」――指数 ---- */
    {
      id: 'els1-fold', unit: 'explog_std', scene: 1, dur: 28000, voiceAt: 0.25,
      speech: '厚さ〇・一ミリのコピー用紙を、半分に折り続けてみましょう。一回で二倍、二回で四倍、三回で八倍。十回折ってもまだ十センチほどです。ところが二十回折ると一気に百メートル、三十回で百キロメートル。そしてたった四十二回折った瞬間、なんと地球から月までの三十八万キロメートルを軽々と超えてしまうんです。同じ数を何回もかけ続ける「指数」の世界は、最初はゆっくり見えて、途中から想像を超える爆発を起こします。',
      enter: function () { es1Enter(0); },
      tick: function (p, ms) { es1Tick(0, ms, p); }
    },
    {
      id: 'els1-comp', unit: 'explog_std', scene: 1, dur: 26000, voiceAt: 0.25,
      speech: 'この掛け算の爆発は、お金の貯め方にも現れます。毎年決まった額だけ増える「単利」は、まっすぐな足し算の線です。一方、増えた利息にも次の年さらに利息がつく「複利」は、毎年同じ倍率をかけ続ける指数カーブになります。最初の数年はほとんど差がつきませんが、二十年、三十年と時間がたつほど雪だるま式に差が開いて、カーブがぐいっと立ち上がっていくんです。',
      enter: function () { es1Enter(1); },
      tick: function (p, ms) { es1Tick(1, ms, p); }
    },
    {
      id: 'els1-half', unit: 'explog_std', scene: 1, dur: 26000, voiceAt: 0.25,
      speech: '逆に、「一定の時間ごとに半分になる」という減り方も指数の仲間です。体に入ったお薬が何時間ごとに半分に減るかを計算すれば、安全に飲み続ける間隔がわかります。さらに古い木や骨に含まれる特別な炭素は、およそ五千七百年ごとにぴったり半分に減っていきます。残っている割合を調べるだけで、何万年前の遺跡なのかを逆算できるんです。',
      enter: function () { es1Enter(2); },
      tick: function (p, ms) { es1Tick(2, ms, p); }
    },
    /* ---- Scene 2：ケタ違いを 1 枚に収める「ケタ数えのものさし」――対数 ---- */
    {
      id: 'els2-problem', unit: 'explog_std', scene: 2, dur: 25000, voiceAt: 0.25,
      speech: '掛け算の世界は、数が一瞬でケタ違いになります。では逆に、こんなケタ違いの大きさを比べるにはどうしたらいいでしょう。たとえば「一センチのビー玉」「十センチのリンゴ」「百センチの子ども」「十メートルの校舎」「六百三十四メートルのスカイツリー」を、普通の定規の上に並べてみましょう。スカイツリーに合わせた瞬間、ビー玉もリンゴも子どもも、左端の一ミリにギュッと潰れてまったく見分けがつかなくなってしまいます。',
      enter: function () { es2Enter(0); },
      tick: function (p, ms) { es2Tick(0, ms, p); }
    },
    {
      id: 'els2-log', unit: 'explog_std', scene: 2, dur: 27000, voiceAt: 0.25,
      speech: 'そこで発想をガラッと変えます。普通の定規は「十増えるごとに一マス」ですが、「十倍になるごとに一マス」進んでみるんです。一センチがゼロ、十センチが一、一メートルが二、十メートルが三、百メートルが四、一キロメートルが五。つまり「十を何回かけたか」――ケタの数を目盛りにします。掛け算の「指数」のちょうど逆再生になるこのものさしを、「対数」と呼びます。',
      enter: function () { es2Enter(1); },
      tick: function (p, ms) { es2Tick(1, ms, p); }
    },
    {
      id: 'els2-play', unit: 'explog_std', scene: 2, dur: 16000, voiceAt: 0.25,
      interactive: true,
      interactiveKind: 'els_scale',
      speech: 'スライダーを右へ動かして、普通の定規を「対数のものさし」へ変身させてみましょう。左端に潰れて見えなかったビー玉やリンゴが、魔法のように等間隔に広がって全部はっきり見えてきますよ。',
      enter: function () { es2Enter(2); },
      tick: function (p, ms) { es2Tick(2, ms, p); }
    },
    /* ---- Scene 3：人の耳も地震も、実は「ケタ数えのものさし」 ---- */
    {
      id: 'els3-sense', unit: 'explog_std', scene: 3, dur: 30000, voiceAt: 0.25,
      speech: '実は、私たちの体の感覚そのものが、この対数のものさしでできています。たとえば図書館のささやき声と、目の前を飛ぶジェット機の爆音では、音のエネルギーに一兆倍もの差があります。もし耳が普通の定規だったら、さっきのビー玉とスカイツリーと同じで、小さな音はぜんぶゼロに潰れて聞こえなくなってしまいますよね。でも人間の耳は、音のエネルギーが十倍、百倍とケタが一つ増えるごとに、一段階ずつ大きく聞こえるようにできているんです。だからこそ、かすかなささやき声から巨大な爆音まで、同じ耳でちゃんと聞き分けられます。音の大きさを表す「デシベル」も、この耳の感覚に合わせた対数の単位なんですよ。',
      enter: function () { es3Enter(0); },
      tick: function (p, ms) { es3Tick(0, ms, p); }
    },
    {
      id: 'els3-mag', unit: 'explog_std', scene: 3, dur: 28000, voiceAt: 0.25,
      speech: '地震の大きさを表す「マグニチュード」も、ケタ違いのエネルギーを扱いやすくした対数のものさしです。数字がたった「一」増えるだけで、地震のエネルギーはおよそ三十二倍。そして「二」増えると、なんとぴったり千倍に跳ね上がります。つまりマグニチュード五とマグニチュード七は、数字では二しか違わなくても、実は千倍ものエネルギー差があるんです。対数だと知っていれば、ニュースの数字の本当の重みがわかるようになります。',
      enter: function () { es3Enter(1); },
      tick: function (p, ms) { es3Tick(1, ms, p); }
    },
    {
      id: 'els3-play', unit: 'explog_std', scene: 3, dur: 16000, voiceAt: 0.25,
      interactive: true,
      interactiveKind: 'els_mag',
      speech: 'スライダーでマグニチュードを少しずつ上げてみてください。目盛りが一、二と増えるたびに、エネルギーの倍率がどれくらい一気に跳ね上がるか確かめてみましょう。',
      enter: function () { es3Enter(2); },
      tick: function (p, ms) { es3Tick(2, ms, p); }
    },
    /* ---- Scene 4：逆再生のワザ――100 万件から「たった 20 回」で探す！ ---- */
    {
      id: 'els4-search', unit: 'explog_std', scene: 4, dur: 17000, voiceAt: 0.25,
      speech: '最後に、対数がスマホやネット検索を超高速にしている秘密を見てみましょう。あいうえお順に並んだ百万人ぶんの巨大な名簿から、「たなかさん」を探すとします。先頭から一ページずつめくっていたら、運が悪いと百万回も調べなければなりません。とても間に合いませんよね。',
      enter: function () { es4Enter(0); },
      tick: function (p, ms) { es4Tick(0, ms, p); }
    },
    {
      id: 'els4-half', unit: 'explog_std', scene: 4, dur: 25000, voiceAt: 0.25,
      speech: 'でも、名簿は「あいうえお順」に並んでいます。そこでまず、名簿のど真ん中を開いてみます。開いたページが「な行」だったとしましょう。すると、「た」は「な」より前なので、後ろ半分の五十万人には絶対に「たなかさん」はいませんよね。だから一度も見ずに、後ろの五十万人をバッサリ捨てられるんです。さらに残った前半のど真ん中を開いて「さ行」なら、今度は前半分の二十五万人を捨てる。一ページ見るたびに、候補がきれいに半分ずつ減っていきます。',
      enter: function () { es4Enter(1); },
      tick: function (p, ms) { es4Tick(1, ms, p); }
    },
    {
      id: 'els4-log', unit: 'explog_std', scene: 4, dur: 27000, voiceAt: 0.25,
      speech: 'では、百万人を半分、また半分と減らし続けると、何回で一人に絞れるでしょう。逆に考えてみると、「一」を何回二倍すれば百万を超えるか、と同じことですよね。さっきの紙折りと同じで、二を二十回かけると百万を超えます。つまり、探す回数は「二を何回かけたか」を数える対数そのものなんです。だから百万件でもたった二十回、データが千倍の十億件になっても、たった三十回で答えが見つかります。これが対数の力を使った「二分探索」です。',
      enter: function () { es4Enter(2); },
      tick: function (p, ms) { es4Tick(2, ms, p); }
    },
    /* ---- Scene 5：爆発する世界と、それを手懐けるものさし ---- */
    {
      id: 'els5-wrap', unit: 'explog_std', scene: 5, dur: 24000, voiceAt: 0.25,
      speech: '同じ数をかけ続けると、紙折りも複利も一気に爆発する「指数」。そして「何回かけたか」を数える逆のワザ「対数」を使えば、ケタ違いの大きさや地震のパワーを一つのものさしに収め、百万件のデータからもたった二十回で探し出せます。爆発する世界を予測し、それを人間の手に収まるサイズへ翻訳する。指数と対数は、いつも二人三脚で世界を動かしているんです。',
      enter: function () { es5Enter(0); },
      tick: function (p, ms) { es5Tick(0, ms, p); }
    }
  ];

  /* ================================================================== */
  /* 登録                                                                */
  /* ================================================================== */
  esResetAll();

  registerExternalUnit({
    key: 'explog_std',
    order: 5,
    hiddenCard: true,
    title: '指数と対数 — かけ続ける爆発と、ケタ数えのものさし',
    short: '指数・対数',
    sub: '— 紙を42回折ると月まで届き、100万件は20回で探せる',
    sceneTitles: {
      1: '掛け算をくり返す「爆発」と「半分こ」',
      2: 'ケタ違いを 1 枚に収める「ケタ数えのものさし」',
      3: '人の耳も地震も、実は「ケタ数えのものさし」',
      4: '逆再生のワザ――100 万件から「たった 20 回」で探す！',
      5: '爆発する世界と、それを手懐けるものさし'
    },
    total: 5,
    endTitle: '指数の爆発を、対数のものさしで手懐けよう',
    endText: '紙を42回折れば月に届き、複利は雪だるま式に増え、遺跡の年代は半減期で逆算できます。ケタ違いの大きさ、音と地震、そして100万件からの検索も、すべて指数と対数のペアの力でした。',
    canvasLabel: '紙に描いた手描き風のアニメーション。コピー用紙を42回折る厚さの指数カーブと足し算の直線、単利と複利のグラフ、半減期の減衰カーブ、ビー玉からスカイツリーまでを並べる普通目盛りと対数目盛りの定規、エネルギーの比とデシベルの対応、マグニチュードの3つの円、百万人の名簿を先頭から探す虫眼鏡、二分探索で候補を半分ずつ捨てるバー、指数と対数への逆再生の対比、2枚のまとめカードを5つのシーンで表示します。',
    /* 厳密版（explog）の事例図鑑アイコンを遅延参照する（未登録なら null） */
    exGlyph: function (a, b, c, d, e) {
      return UNITS.explog && UNITS.explog.exGlyph ? UNITS.explog.exGlyph(a, b, c, d, e) : null;
    },
    mathNotes: {
      1: {
        title: '同じ倍率をかけ続ける指数',
        eqs: '厚さ：0.1mm × 2^n\n複利：A = A₀ × (1 + r)^n\n半減期：A = A₀ × (1/2)^(t/T)',
        body: '毎回同じ倍率を掛ける形です。増えるか減るかの違いだけです。42回で 0.1mm × 2^42 は約44万kmになります。'
      },
      2: {
        title: '対数（ケタ数え）のものさし',
        eqs: '1cm→0, 10cm→1, 1m→2, 10m→3, 100m→4, 1km→5\n位置 = log10(v) / 5',
        body: '「10倍ごとに1マス」にする目盛りです。10を何回かけたか（ケタの数）をそのまま位置にします。'
      },
      3: {
        title: '音と地震の対数単位',
        eqs: '×10 ごとに ＋10 dB\nM が 1 増える → 10^1.5 ≈ 32 倍\nM が 2 増える → 10^3 = 1000 倍',
        body: '耳もマグニチュードも、ケタ違いのエネルギーを扱いやすい一段階ずつの目盛りに縮めています。'
      },
      4: {
        title: '二分探索と対数',
        eqs: '2^20 = 1,048,576 > 1,000,000\n2^30 > 10億',
        body: '候補を半分ずつ捨てる回数は「2を何回かけたか」を数える対数そのものです。100万件で20回、10億件でも30回で見つかります。'
      },
      5: {
        title: '指数・対数のまとめ',
        eqs: 'y = a^x  ⇔  x = log_a y',
        body: '同じ数をかけ続ける爆発が指数、何回かけたかを数える逆ワザが対数。いつもペアで働きます。'
      }
    },
    missionGoals: {
      els_scale: {
        goal: 'お題：スライダーを右端まで動かして、普通目盛りを対数目盛りに変身させてみよう',
        clearText: 'クリア！ケタ違いが一目で並ぶ！',
        check: function (v) { return v >= 95; }
      },
      els_mag: {
        goal: 'お題：マグニチュードを M6.0（M4 の約1000倍）まで動かしてみよう',
        clearText: 'クリア！M が 2 増えるとエネルギーは 1000倍！',
        check: function (v) { return v >= 5.95; }
      }
    },
    steps: STEPS_EXPLOG_STD,
    audioMs: STD_AUDIO_MS,
    prompts: ES_PROMPTS,
    draw: function () {
      if (S.els1A > 0.01) es1Draw(S.els1A);
      if (S.els2A > 0.01) es2Draw(S.els2A);
      if (S.els3A > 0.01) es3Draw(S.els3A);
      if (S.els4A > 0.01) es4Draw(S.els4A);
      if (S.els5A > 0.01) es5Draw(S.els5A);
    },
    resetState: function () { esResetAll(); },
    resetStep: function (st) { esResetStep(st); },
    alphas: [
      ['els1A', 'els1AT'], ['els2A', 'els2AT'], ['els3A', 'els3AT'],
      ['els4A', 'els4AT'], ['els5A', 'els5AT']
    ]
  });
}());
