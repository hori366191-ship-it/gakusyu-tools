/* ================================================================== */
/* 単元5（標準版）「指数・対数 — 「倍々ゲーム」と「ケタ違いの目盛り」を操る道具」 */
/*   src/units/std-05-explog.js                                        */
/*   厳密版 explog.js とは完全に分離したキー・状態・プロンプトを使う。          */
/*   （key: explog_std / S.els* / ステップID els1-* / プロンプト els_rate, els_mag） */
/* ================================================================== */
(function () {
  'use strict';

  /* 音声の実尺（build.mjs が自動で埋めるプレースホルダ） */
  var STD_AUDIO_MS = {
    /*__AUTO_AUDIO_MS__*/
    'els1-exp': 13212,
    'els1-log': 12612,
    'els1-bridge': 12252,
    'els2-comp': 11748,
    'els2-play': 7284,
    'els2-half': 14100,
    'els3-sense': 14724,
    'els3-mag': 16332,
    'els3-play': 7500,
    'els4-graph': 20863,
    'els4-search': 21075,
    'els5-recap': 12108,
    'els5-close': 9324,
  };

  /* 各ステップの設計尺（tick の進み具合を ms から決める） */
  var ES1_DUR = [10500, 10500, 8000];
  var ES2_DUR = [10000, 6500, 10500];
  var ES3_DUR = [9000, 10000, 6500];
  var ES4_DUR = [9500, 10500];
  var ES5_DUR = [9500, 8000];

  /* 数値モデル（単一ソース） */
  var ES_A0 = 100;             /* 元本（万円） */
  var ES_YEARS = 30;           /* 複利の年数 */
  var ES_C14 = 5730;           /* 炭素14の半減期（年） */
  var ES_SEARCH_N = 1000000;   /* 検索対象の件数 */
  var ES_M_REF = 4.0;          /* マグニチュードの基準（M4 を 1 倍とする） */
  var ES_LOG2 = 0.30103;       /* log10(2) */

  /* 対数定規に並べるケタ違いのものさし */
  var ES_RULER = [
    { v: 1, name: 'ビー玉', val: '1cm' },
    { v: 10, name: 'ノート', val: '10cm' },
    { v: 100, name: '人', val: '1m' },
    { v: 1000, name: 'バス', val: '10m' },
    { v: 10000, name: '鉄塔', val: '100m' }
  ];

  /* ------------------------------------------------------------------ */
  /* 小道具（文字サイズは 1280 で 軸11px・数値14px・見出し16px を下限に） */
  /* ------------------------------------------------------------------ */
  function esAs() { return fsAxis(); }
  function esNote() { return fsNote(); }
  function esVal() { return fsValue(); }
  function esTitle() { return fsTitle(); }
  function esLW() { return Math.max(1.3, 1.45 * fx()); }
  function esCue(p, a, b) { return clamp((p - a) / ((b - a) || 1), 0, 1); }
  function esFmt(v, n) { return v.toFixed(n == null ? 1 : n); }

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

  /* 倍率の読みやすい表記 */
  function esRatioStr(r) {
    if (!isFinite(r) || r < 1) return '1倍';
    if (r < 10) return r.toFixed(1) + '倍';
    if (r < 10000) return Math.round(r) + '倍';
    if (r < 100000000) return (r / 10000).toFixed(1) + '万倍';
    return (r / 100000000).toFixed(1) + '億倍';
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

  /* 見出し（狭幅では「／」の位置で2行に分ける） */
  function esHeading(txt, alpha, yTop) {
    var s = esTitle();
    var y = yTop == null ? H * 0.065 : yTop;
    var str = String(txt);
    var lines = [str], i;
    if (W < 620 && str.length > 14) {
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
    var y = yTop == null ? H * 0.075 : yTop;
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
    var y = H * (W < 620 ? 0.945 : 0.925) - (lines.length - 1) * s * 1.5;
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
    S.elsRate = 5;
    S.elsMag = 4;
    es1Reset();
    es2Reset();
    es3Reset();
    es4Reset();
    es5Reset();
  }

  /* ステップ移動時：自単元のシーンだけを立て、厳密版の残像を落とす */
  function esResetStep(st) {
    var n = st ? st.scene : 0, i;
    for (i = 1; i <= 5; i++) S['els' + i + 'AT'] = (n === i) ? 1 : 0;
    /* 厳密版（explog.js）のシーン別アルファを落とす（切替時の残像防止） */
    for (i = 1; i <= 6; i++) { S['el' + i + 'AT'] = 0; S['el' + i + 'A'] = 0; }
    es1Reset();
    es2Reset();
    es3Reset();
    es4Reset();
    es5Reset();
  }

  function esEnter(n) {
    var i;
    for (i = 1; i <= 5; i++) S['els' + i + 'AT'] = (n === i) ? 1 : 0;
  }

  /* ================================================================== */
  /* Scene 1：指数と対数ってざっくり何？                                  */
  /* ================================================================== */
  function es1Enter(step) {
    esEnter(1);
    es1Reset();
    S.els1Step = step;
    S.els1P = 0;
  }
  function es1Tick(step, ms) {
    S.els1Step = step;
    S.els1P = clamp(ms / ES1_DUR[step], 0, 1);
  }

  function es1Draw(a) {
    if (a <= 0.01) return;
    var step = S.els1Step | 0;
    var p = S.els1P || 0;
    var narrow = W < 620;
    var as = esAs(), ns = esVal();
    var i, k;

    if (step === 0) {
      /* 紙を折ると 2 → 4 → 8 倍。厚さのカーブは月まで跳ね上がる */
      esHeading('指数 ＝ 倍々で増える勢い ／ 対数 ＝ ケタを縮める目盛り', a * 0.95, H * 0.055);

      var stackBox = narrow
        ? { x: W * 0.08, y: H * 0.235, w: W * 0.84, h: H * 0.19 }
        : { x: W * 0.04, y: H * 0.34, w: W * 0.30, h: H * 0.34 };
      var curveBox = narrow
        ? { x: W * 0.17, y: H * 0.50, w: W * 0.73, h: H * 0.32 }
        : { x: W * 0.40, y: H * 0.30, w: W * 0.54, h: H * 0.52 };

      var folds = Math.min(3, Math.floor(esCue(p, 0.02, 0.44) * 3.4));
      var baseW = Math.min(stackBox.w * 0.6, W * 0.20);
      var baseH = Math.max(9, Math.min(15, stackBox.h * 0.32));
      var cx = stackBox.x + stackBox.w / 2;
      var baseY = stackBox.y + stackBox.h * 0.60;

      for (k = 0; k <= folds; k++) {
        ctx.save();
        ctx.globalAlpha = a * 0.9;
        ctx.fillStyle = '#fffdf6';
        ctx.strokeStyle = C.ink;
        ctx.lineWidth = Math.max(1, 1.15 * fx());
        roundRectPath(cx - baseW / 2, baseY - k * (baseH * 0.36), baseW, baseH, 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      text('厚さ 0.1mm の紙', cx, stackBox.y + stackBox.h * 0.14, {
        size: as, alpha: a, maxWidth: stackBox.w
      });
      text(folds <= 0 ? 'まだ 1 枚'
        : ('2 を ' + folds + ' 回折って ' + Math.pow(2, folds) + '倍'), cx,
        stackBox.y + stackBox.h * (narrow ? 0.94 : 0.92), {
          size: ns, weight: 700, alpha: a, maxWidth: stackBox.w
        });

      /* 厚さのグラフ（縦軸は対数目盛り） */
      var P = esBox(0, 42, -1, 12, curveBox.x, curveBox.y, curveBox.w, curveBox.h);
      inkPts([[P.X(0), P.Y(-1)], [P.X(0), P.Y(12)]], {
        color: C.ink, width: 1.1, jitter: 0.18, seed: 9101, alpha: a * 0.55
      });
      inkPts([[P.X(0), P.Y(-1)], [P.X(42), P.Y(-1)]], {
        color: C.ink, width: 1.1, jitter: 0.18, seed: 9102, alpha: a * 0.55
      });
      var yTicks = [{ v: -1, l: '0.1mm' }, { v: 3, l: '1m' }, { v: 6, l: '1km' }, { v: 9, l: '1000km' }];
      for (i = 0; i < yTicks.length; i++) {
        var ty = P.Y(yTicks[i].v);
        inkPts([[P.X(0) - 4, ty], [P.X(0), ty]], {
          color: C.ink, width: 1, jitter: 0.1, seed: 9110 + i, alpha: a * 0.6
        });
        text(yTicks[i].l, P.X(0) - 7, ty, {
          size: as, align: 'right', alpha: a * 0.9, color: C.light,
          maxWidth: Math.max(20, curveBox.x - 8)
        });
      }
      for (i = 0; i <= 40; i += 10) {
        inkPts([[P.X(i), P.Y(-1)], [P.X(i), P.Y(-1) + 4]], {
          color: C.ink, width: 1, jitter: 0.1, seed: 9120 + i, alpha: a * 0.55
        });
        text(String(i), P.X(i), P.Y(-1) + as * 1.35, {
          size: as, alpha: a * 0.85, color: C.light
        });
      }
      text('折った回数', P.X(21), P.Y(-1) + as * 2.9, {
        size: esNote(), alpha: a * 0.8, color: C.light, maxWidth: curveBox.w
      });

      var moonY = P.Y(11.585);
      inkPts([[P.X(0), moonY], [P.X(42), moonY]], {
        color: C.verm, width: 1.2, jitter: 0.2, seed: 9130, alpha: a * 0.5, dash: [5, 4]
      });
      text('月まで 約38万km', P.X(42) - 2, moonY - as * 1.2, {
        size: esNote(), align: 'right', color: C.verm, alpha: a * 0.9,
        maxWidth: P.X(42) - P.X(0)
      });

      var nCur = 42 * easeInOutCubic(esCue(p, 0.10, 0.92));
      var pts = [], n;
      for (i = 0; i <= 60; i++) {
        n = nCur * i / 60;
        pts.push([P.X(n), P.Y(-1 + n * ES_LOG2)]);
      }
      if (nCur > 0.15) {
        inkPts(pts, {
          color: C.verm, width: Math.max(2, 2.4 * fx()), jitter: 0.16, seed: 9140, alpha: a
        });
      }
      esDot(P.X(nCur), P.Y(-1 + nCur * ES_LOG2), Math.max(3, 3.8 * fx()), C.verm, a);
      if (nCur > 40.5) {
        text('42回で月を超える！', P.X(24), P.Y(10.9), {
          size: ns, weight: 700, color: C.verm, alpha: a, maxWidth: curveBox.w * 0.8
        });
      }

    } else if (step === 1) {
      /* 普通の定規では潰れる → 対数定規では 10 倍ごとに等間隔 */
      var rw = narrow ? W * 0.78 : W * 0.66;
      var rx = (W - rw) / 2;
      var yLin = narrow ? H * 0.31 : H * 0.36;
      var yLog = narrow ? H * 0.60 : H * 0.60;
      var u = easeInOutCubic(esCue(p, 0.10, 0.80));

      /* 普通の目盛り（数に比例） */
      text('普通の定規（数に比例）', rx + rw / 2, yLin - as * 2.1, {
        size: esNote(), weight: 700, alpha: a, maxWidth: rw
      });
      inkPts([[rx, yLin], [rx + rw, yLin]], {
        color: C.ink, width: 1.2, jitter: 0.2, seed: 9201, alpha: a * 0.7
      });
      for (i = 0; i < 5; i++) {
        var lp = (ES_RULER[i].v - 1) / 9999;
        var lx = rx + lp * rw;
        inkPts([[lx, yLin - 6], [lx, yLin + 6]], {
          color: C.ink, width: 1.1, jitter: 0.1, seed: 9210 + i, alpha: a * 0.7
        });
      }
      text('1cm', rx + as * 0.6, yLin + as * 1.6, {
        size: as, align: 'left', color: C.light, alpha: a
      });
      /* 潰れた集まりを示す */
      if (narrow) {
        text('10cm〜10m は左端に潰れる', rx + rw * 0.5, yLin + as * 1.7, {
          size: esNote(), alpha: a * 0.9, color: C.verm, maxWidth: rw
        });
      } else {
        text('100m', rx + rw - as * 0.2, yLin + as * 1.6, {
          size: as, align: 'right', color: C.light, alpha: a
        });
        lineWithArrow(rx + rw * 0.30, yLin + as * 2.1, rx + rw * 0.06, yLin + as * 0.5,
          C.verm, Math.max(1.2, 1.4 * fx()), a * 0.8);
        text('10cm〜10m が左端に潰れる', rx + rw * 0.34, yLin + as * 2.8, {
          size: esNote(), align: 'left', color: C.verm, alpha: a * 0.9,
          maxWidth: rw * 0.58
        });
      }

      /* 対数定規（10倍ごとに等間隔） */
      text('対数定規（10倍ごとに等間隔）', rx + rw / 2, yLog - as * 3.4, {
        size: esNote(), weight: 700, alpha: a * Math.min(1, u * 2.4), maxWidth: rw
      });
      inkPts([[rx, yLog], [rx + rw, yLog]], {
        color: C.ink, width: 1.4, jitter: 0.2, seed: 9220, alpha: a * 0.75
      });
      for (i = 0; i < 5; i++) {
        var linP = (ES_RULER[i].v - 1) / 9999;
        var logP = Math.log(ES_RULER[i].v) / Math.LN10 / 4;
        var mx = rx + lerp(linP, logP, u) * rw;
        var al = a * esCue(p, 0.08 + i * 0.08, 0.24 + i * 0.08);
        inkPts([[mx, yLog - 8], [mx, yLog + 8]], {
          color: C.verm, width: 1.4, jitter: 0.1, seed: 9230 + i, alpha: al
        });
        text(ES_RULER[i].val, mx, yLog - as * 1.7, {
          size: as, color: C.verm, alpha: al, weight: 700, maxWidth: rw / 5
        });
        text(ES_RULER[i].name, mx, yLog + as * 1.8, {
          size: as, color: C.light, alpha: al, maxWidth: rw / 5
        });
      }
      esCaption(narrow ? ['ケタの違う大きさを', '同じ幅で並べられる']
        : ['ケタの違う大きさを、同じ幅の目盛りに並べ替えられる'], a * 0.92);

    } else {
      /* bridge：指数のカーブと対数のものさしを1枚に */
      esHeading('ケタ違いの世界を扱う2つの道具', a * 0.95, H * 0.05);
      var pExp = narrow
        ? { x: W * 0.10, y: H * 0.22, w: W * 0.80, h: H * 0.24 }
        : { x: W * 0.06, y: H * 0.32, w: W * 0.38, h: H * 0.36 };
      var pRul = narrow
        ? { x: W * 0.10, y: H * 0.56, w: W * 0.80, h: H * 0.24 }
        : { x: W * 0.56, y: H * 0.32, w: W * 0.38, h: H * 0.36 };
      var j;

      for (k = 0; k < 2; k++) {
        var bx2 = k === 0 ? pExp : pRul;
        ctx.save();
        ctx.globalAlpha = a * 0.4;
        ctx.strokeStyle = 'rgba(34,34,34,0.3)';
        ctx.lineWidth = Math.max(1, 1.1 * fx());
        roundRectPath(bx2.x, bx2.y, bx2.w, bx2.h, 8);
        ctx.stroke();
        ctx.restore();
      }

      /* 指数のミニカーブ */
      var Pe = esBox(0, 1, 0, 1, pExp.x + pExp.w * 0.12, pExp.y + pExp.h * 0.30,
        pExp.w * 0.76, pExp.h * 0.52);
      inkPts([[Pe.X(0), Pe.Y(0)], [Pe.X(1), Pe.Y(0)]], {
        color: C.ink, width: 1.1, jitter: 0.15, seed: 9301, alpha: a * 0.5
      });
      inkPts([[Pe.X(0), Pe.Y(0)], [Pe.X(0), Pe.Y(1)]], {
        color: C.ink, width: 1.1, jitter: 0.15, seed: 9302, alpha: a * 0.5
      });
      esPlot(Pe, function (x) { return Math.pow(2, 3.2 * x) / Math.pow(2, 3.2); }, 0, 1, 48, {
        color: C.verm, width: Math.max(1.9, 2.2 * fx()), seed: 9303,
        alpha: a * esCue(p, 0.05, 0.5)
      });
      text('指数：倍々の勢い', pExp.x + pExp.w / 2, pExp.y + pExp.h * 0.14, {
        size: esNote() + 1, weight: 700, alpha: a, maxWidth: pExp.w * 0.9
      });
      text('同じ倍率で増え続ける', pExp.x + pExp.w / 2, pExp.y + pExp.h * 0.9, {
        size: esNote(), alpha: a * 0.92, color: C.light, maxWidth: pExp.w * 0.9
      });

      /* 対数のものさし */
      var rl = pRul.x + pRul.w * 0.12, rr = pRul.x + pRul.w * 0.88;
      var rly = pRul.y + pRul.h * 0.56;
      text('対数：ケタを数える', pRul.x + pRul.w / 2, pRul.y + pRul.h * 0.14, {
        size: esNote() + 1, weight: 700, alpha: a, maxWidth: pRul.w * 0.9
      });
      inkPts([[rl, rly], [rr, rly]], {
        color: C.ink, width: 1.4, jitter: 0.2, seed: 9311, alpha: a * 0.75
      });
      for (j = 0; j < 5; j++) {
        var rxp = rl + (rr - rl) * j / 4;
        var ra = a * esCue(p, 0.12 + j * 0.08, 0.30 + j * 0.08);
        inkPts([[rxp, rly - 7], [rxp, rly + 7]], {
          color: C.verm, width: 1.3, jitter: 0.1, seed: 9320 + j, alpha: ra
        });
        text(ES_RULER[j].val, rxp, rly - as * 1.7, {
          size: as, color: C.verm, alpha: ra, weight: 700, maxWidth: (rr - rl) / 4
        });
      }
      text('10倍ごとに等間隔', pRul.x + pRul.w / 2, pRul.y + pRul.h * 0.9, {
        size: esNote(), alpha: a * 0.92, color: C.light, maxWidth: pRul.w * 0.9
      });

      if (!narrow) {
        lineWithArrow(pExp.x + pExp.w + W * 0.006, H * 0.50,
          pRul.x - W * 0.006, H * 0.50, C.ink, Math.max(1.3, 1.6 * fx()),
          a * esCue(p, 0.4, 0.72) * 0.9);
      }
      esCaption(narrow ? ['指数は倍々の勢い', '対数はケタを数えるものさし']
        : ['指数は倍々の勢い、対数はケタを数えるものさし。2つは裏表のペア'],
        a * esCue(p, 0.35, 0.7) * 0.92);
    }
  }

  /* ================================================================== */
  /* Scene 2：雪だるま式に増えるお金と、半分ずつ減る時間                  */
  /* ================================================================== */
  function es2Enter(step) {
    esEnter(2);
    es2Reset();
    S.els2Step = step;
    S.els2P = 0;
  }
  function es2Tick(step, ms) {
    S.els2Step = step;
    S.els2P = clamp(ms / ES2_DUR[step], 0, 1);
  }

  function esCompound(r, years) { return ES_A0 * Math.pow(1 + r / 100, years); }
  function esSimple(r, years) { return ES_A0 * (1 + r / 100 * years); }

  function es2GraphBox() {
    var narrow = W < 620;
    var rs = Math.max(sliderReserve(), 0);
    var bottom = H - rs - H * 0.12;
    var bx = narrow ? W * 0.16 : W * 0.14;
    var bw = narrow ? W * 0.72 : W * 0.64;
    var by = H * 0.30;
    var bh = Math.max(H * 0.28, Math.min(H * 0.50, bottom - by));
    return { x: bx, y: by, w: bw, h: bh, narrow: narrow };
  }

  /* 複利と単利のグラフ（2つのステップで共有） */
  function es2MoneyGraph(a, p, rate, isPlay) {
    var b = es2GraphBox();
    var narrow = b.narrow;
    var as = esAs(), ns = esVal(), i;
    var comp = esCompound(rate, ES_YEARS);
    var simple = esSimple(rate, ES_YEARS);
    var maxY = Math.max(500, comp * 1.16);
    var P = esBox(0, ES_YEARS, 0, maxY, b.x, b.y, b.w, b.h);
    var yStep = Math.max(100, Math.round(maxY / 4 / 100) * 100);

    /* 軸（横軸・縦軸） */
    inkPts([[P.X(0), P.Y(0)], [P.X(ES_YEARS), P.Y(0)]], {
      color: C.ink, width: 1.2, jitter: 0.2, seed: 9401, alpha: a * 0.65
    });
    inkPts([[P.X(0), P.Y(0)], [P.X(0), P.Y(maxY)]], {
      color: C.ink, width: 1.2, jitter: 0.2, seed: 9402, alpha: a * 0.65
    });
    for (var yv = 0; yv <= maxY + 1; yv += yStep) {
      var yy = P.Y(yv);
      if (yv > 0) {
        inkPts([[P.X(0), yy], [P.X(ES_YEARS), yy]], {
          color: C.light, width: 1, jitter: 0.1, seed: 9410 + yv, alpha: a * 0.16, dash: [4, 5]
        });
      }
      text(String(Math.round(yv)), P.X(0) - 6, yy, {
        size: as, align: 'right', alpha: a * 0.9, color: C.light,
        maxWidth: Math.max(20, b.x - 8)
      });
    }
    for (i = 0; i <= 3; i++) {
      var yr = i * 10;
      inkPts([[P.X(yr), P.Y(0)], [P.X(yr), P.Y(0) + 4]], {
        color: C.ink, width: 1, jitter: 0.1, seed: 9430 + i, alpha: a * 0.55
      });
      text(String(yr), P.X(yr), P.Y(0) + as * 1.35, {
        size: as, alpha: a * 0.85, color: C.light
      });
    }
    text('年', P.X(ES_YEARS) + as * 1.2, P.Y(0) + as * 1.35, {
      size: as, align: 'left', alpha: a * 0.8, color: C.light, maxWidth: W * 0.12
    });
    text('万円', P.X(0) - 6, P.Y(maxY) - as * 1.5, {
      size: as, align: 'right', alpha: a * 0.8, color: C.light, maxWidth: Math.max(20, b.x - 8)
    });

    var xCur = ES_YEARS * easeInOutCubic(esCue(p, 0.08, 0.88));

    /* 単利：まっすぐな線 */
    inkPts([[P.X(0), P.Y(ES_A0)], [P.X(xCur), P.Y(esSimple(rate, xCur))]], {
      color: C.indigo, width: Math.max(1.9, 2.2 * fx()), jitter: 0.18, seed: 9440, alpha: a
    });
    /* 複利：指数のカーブ */
    esPlot(P, function (t) { return esCompound(rate, t); }, 0, xCur, 48, {
      color: C.verm, width: Math.max(2, 2.4 * fx()), seed: 9441, alpha: a
    });

    var compNow = esCompound(rate, xCur);
    esDot(P.X(xCur), P.Y(compNow), Math.max(2.8, 3.4 * fx()), C.verm, a);
    if (xCur > ES_YEARS - 0.6) {
      text('複利', P.X(ES_YEARS) - as * 0.3, P.Y(comp) - as * 1.35, {
        size: as, align: 'right', color: C.verm, weight: 700, alpha: a, maxWidth: b.w * 0.3
      });
      text('単利', P.X(ES_YEARS) - as * 0.3, P.Y(simple) - as * 1.35, {
        size: as, align: 'right', color: C.indigo, weight: 700, alpha: a, maxWidth: b.w * 0.3
      });
      var gap = comp - simple;
      if (gap > maxY * 0.04) {
        var gx = P.X(28.4);
        lineWithArrow(gx, P.Y(simple), gx, P.Y(comp), C.verm,
          Math.max(1.2, 1.5 * fx()), a * 0.9);
        text('差 ' + Math.round(gap) + '万円',
          gx - 6, (P.Y(simple) + P.Y(comp)) / 2, {
            size: as, align: 'right', color: C.verm, alpha: a, weight: 700,
            maxWidth: b.w * 0.42
          });
      }
    }

    esTopStrip([
      (isPlay ? '年利 ' + rate.toFixed(1) + '% で 30 年運用' : '年利 5% で 30 年運用'),
      '30年後：複利 ' + Math.round(comp) + '万円 ／ 単利 ' + Math.round(simple) + '万円'
    ], a, H * 0.10);

    esCaption(narrow ? ['利息にも利息がつくから', '時間ほど差が開く']
      : ['利息にも利息がつく複利は、時間が経つほど単利との差が大きく開く'],
      a * esCue(p, 0.35, 0.8) * 0.92);
  }

  /* 半減期：一定時間ごとに半分へ */
  function es2HalfGraph(a, p) {
    var narrow = W < 620;
    var rs = Math.max(sliderReserve(), 0);
    var bottom = H - rs - H * 0.12;
    var b = {
      x: narrow ? W * 0.18 : W * 0.16,
      y: H * 0.30,
      w: narrow ? W * 0.68 : W * 0.62,
      h: Math.max(H * 0.30, Math.min(H * 0.50, bottom - H * 0.30))
    };
    var as = esAs(), ns = esVal(), i;
    var P = esBox(0, 4, 0, 1, b.x, b.y, b.w, b.h);

    inkPts([[P.X(0), P.Y(0)], [P.X(4), P.Y(0)]], {
      color: C.ink, width: 1.2, jitter: 0.2, seed: 9501, alpha: a * 0.65
    });
    inkPts([[P.X(0), P.Y(0)], [P.X(0), P.Y(1)]], {
      color: C.ink, width: 1.2, jitter: 0.2, seed: 9502, alpha: a * 0.65
    });

    var yLabs = [{ v: 1, l: '1' }, { v: 0.5, l: '1/2' }, { v: 0, l: '0' }];
    for (i = 0; i < yLabs.length; i++) {
      var yy = P.Y(yLabs[i].v);
      if (yLabs[i].v > 0) {
        inkPts([[P.X(0), yy], [P.X(4), yy]], {
          color: C.light, width: 1, jitter: 0.1, seed: 9510 + i, alpha: a * 0.2, dash: [4, 5]
        });
      }
      text(yLabs[i].l, P.X(0) - 6, yy, {
        size: as, align: 'right', alpha: a * 0.9, color: C.light,
        maxWidth: Math.max(20, b.x - 8)
      });
    }
    var xLabs = ['0', 'T', '2T', '3T', '4T'];
    for (i = 0; i <= 4; i++) {
      inkPts([[P.X(i), P.Y(0)], [P.X(i), P.Y(0) + 4]], {
        color: C.ink, width: 1, jitter: 0.1, seed: 9520 + i, alpha: a * 0.55
      });
      text(xLabs[i], P.X(i), P.Y(0) + as * 1.35, {
        size: as, alpha: a * 0.85, color: C.light
      });
    }
    text('時間（半減期 T ごと）', P.X(2), P.Y(0) + as * 3.0, {
      size: esNote(), alpha: a * 0.82, color: C.light, maxWidth: b.w
    });

    var xMax = 4 * easeInOutCubic(esCue(p, 0.08, 0.9));
    /* 階段状の半減を見せる */
    var pts = [];
    var steps = 120;
    for (i = 0; i <= steps; i++) {
      var xx = xMax * i / steps;
      pts.push([P.X(xx), P.Y(Math.pow(0.5, xx))]);
    }
    if (xMax > 0.05) {
      inkPts(pts, {
        color: C.verm, width: Math.max(2, 2.4 * fx()), jitter: 0.16, seed: 9530, alpha: a
      });
    }
    /* 半減期の印と分数ラベル */
    var fracs = ['1/2', '1/4', '1/8', '1/16'];
    for (i = 0; i < 4; i++) {
      var hx = i + 1;
      if (hx > xMax + 0.02) break;
      var ha = a * esCue(p, 0.10 + i * 0.16, 0.30 + i * 0.16);
      inkPts([[P.X(hx), P.Y(0)], [P.X(hx), P.Y(Math.pow(0.5, hx))]], {
        color: C.light, width: 1, jitter: 0.1, seed: 9540 + i, alpha: ha * 0.5, dash: [3, 4]
      });
      esDot(P.X(hx), P.Y(Math.pow(0.5, hx)), Math.max(2.6, 3.2 * fx()), C.verm, ha);
      var fxRight = hx >= 4;
      text(fracs[i], P.X(hx) + (fxRight ? -6 : 4), P.Y(Math.pow(0.5, hx)) - as * 1.4, {
        size: ns, align: fxRight ? 'right' : 'left', alpha: ha * 0.95,
        color: C.ink, weight: 700, maxWidth: b.w * 0.3
      });
    }

    esTopStrip([
      '一定の時間 T ごとに、残りは半分になる',
      '炭素14なら T = 5730 年 → 遺跡の年代が逆算できる'
    ], a, H * 0.10);
    esCaption(narrow ? ['減っていく変化も', '指数のカーブで表せる']
      : ['増える複利も、減る半減期も、同じ指数のカーブで表せる'], a * 0.92);
  }

  function es2Draw(a) {
    if (a <= 0.01) return;
    var step = S.els2Step | 0;
    var p = S.els2P || 0;

    if (step === 0) {
      es2MoneyGraph(a, p, 5, false);
    } else if (step === 1) {
      es2MoneyGraph(a, p, es2Rate(), true);
    } else {
      es2HalfGraph(a, p);
    }
  }

  /* ================================================================== */
  /* Scene 3：人の感覚と地震・音のものさし                                */
  /* ================================================================== */
  function es3Enter(step) {
    esEnter(3);
    es3Reset();
    S.els3Step = step;
    S.els3P = 0;
  }
  function es3Tick(step, ms) {
    S.els3Step = step;
    S.els3P = clamp(ms / ES3_DUR[step], 0, 1);
  }

  /* 感覚は対数：実際の強さ（等比）と感じる大きさ（等差） */
  function es3SenseDraw(a, p) {
    var narrow = W < 620;
    var as = esAs(), i;
    var baseY = H * (narrow ? 0.70 : 0.74);
    var maxH = H * (narrow ? 0.28 : 0.32);
    var barW = narrow ? W * 0.072 : W * 0.042;
    var gap = narrow ? W * 0.022 : W * 0.016;
    var groupW = barW * 4 + gap * 3;
    var leftX = narrow ? W * 0.06 : W * 0.11;
    var rightX = narrow ? (W * 0.94 - groupW) : W * 0.57;

    /* 左：実際の音の強さ（急に伸びる） */
    for (i = 0; i < 4; i++) {
      var h = Math.max(3, maxH * Math.pow(10, i) / 1000);
      var bx = leftX + i * (barW + gap);
      var al = a * esCue(p, 0.05 + i * 0.08, 0.22 + i * 0.08);
      ctx.save();
      ctx.globalAlpha = al * 0.9;
      ctx.fillStyle = i === 3 ? C.verm : C.indigo;
      ctx.fillRect(bx, baseY - h, barW, h);
      ctx.restore();
      text('×' + (i === 0 ? '1' : (i === 1 ? '10' : (i === 2 ? '100' : '1000'))),
        bx + barW / 2, baseY + as * 1.5, {
          size: as, alpha: al, color: C.light, maxWidth: barW + gap
        });
    }
    text(narrow ? '実際の強さ' : '実際の音の強さ（倍率）', leftX + groupW / 2, baseY - maxH - as * 2.2,
      { size: esNote(), weight: 700, alpha: a, maxWidth: groupW * 1.05 });

    /* 右：感じる大きさ（等間隔） */
    for (i = 0; i < 4; i++) {
      var h2 = maxH * 0.42;
      var bx2 = rightX + i * (barW + gap);
      var al2 = a * esCue(p, 0.14 + i * 0.08, 0.30 + i * 0.08);
      ctx.save();
      ctx.globalAlpha = al2 * 0.9;
      ctx.fillStyle = C.verm;
      ctx.fillRect(bx2, baseY - h2, barW, h2);
      ctx.restore();
      text(i === 3 ? '大' : ['小', '中', 'やや大'][i], bx2 + barW / 2, baseY + as * 1.5, {
        size: as, alpha: al2, color: C.light, maxWidth: barW + gap
      });
    }
    text(narrow ? '感じる大きさ' : '耳が感じる大きさ（対数）', rightX + groupW / 2,
      baseY - maxH * 0.42 - as * 2.2, {
        size: esNote(), weight: 700, alpha: a, maxWidth: groupW * 1.05
      });

    /* 対数の矢印 */
    if (!narrow) {
      lineWithArrow(leftX + groupW + W * 0.01, baseY - maxH * 0.30,
        rightX - W * 0.01, baseY - maxH * 0.30, C.ink,
        Math.max(1.3, 1.6 * fx()), a * esCue(p, 0.3, 0.65) * 0.85);
      text('対数', (leftX + groupW + rightX) / 2, baseY - maxH * 0.30 - as * 1.5, {
        size: as, alpha: a * esCue(p, 0.3, 0.65), weight: 700, maxWidth: W * 0.16
      });
    } else {
      text('対数で感じる', W * 0.5, baseY - maxH * 0.52, {
        size: esNote(), alpha: a * esCue(p, 0.3, 0.7), color: C.ink, weight: 700,
        maxWidth: W * 0.9
      });
    }

    esTopStrip(['音が10倍になっても、耳には少し大きくなったくらい'],
      a * esCue(p, 0.1, 0.4), H * 0.10);
    esCaption(narrow ? ['感覚は対数', 'だから対数目盛りがしっくりくる']
      : ['人の感覚は対数。だから音や光のものさしは、対数だとしっくりくる'],
      a * 0.92);
  }

  /* マグニチュードのものさし */
  function es3MagScale(a, p) {
    var narrow = W < 620;
    var as = esAs(), i;
    var baseY = H * (narrow ? 0.56 : 0.60);
    var x0 = narrow ? W * 0.10 : W * 0.13;
    var x1 = narrow ? W * 0.90 : W * 0.87;
    var maxBarH = H * (narrow ? 0.20 : 0.24);
    var span = x1 - x0;
    var ratioLabs = ['1', '32', '1000', '3.2万', '100万', '3200万'];

    text('数字が1増えると 約32倍 ／ 2増えると 1000倍', W * 0.5, H * 0.13, {
      size: esNote() + 1, weight: 700, alpha: a, maxWidth: W * 0.94
    });

    /* 横のものさし */
    inkPts([[x0, baseY], [x1, baseY]], {
      color: C.ink, width: 1.4, jitter: 0.2, seed: 9601, alpha: a * 0.75
    });
    for (i = 0; i < 6; i++) {
      var x = x0 + span * i / 5;
      var al = a * esCue(p, 0.06 + i * 0.07, 0.24 + i * 0.07);
      var bh = Math.max(2, maxBarH * (1.5 * i) / 7.5);
      ctx.save();
      ctx.globalAlpha = al * 0.85;
      ctx.fillStyle = i >= 4 ? C.verm : C.indigo;
      ctx.fillRect(x - W * 0.022, baseY - bh, W * 0.044, bh);
      ctx.restore();
      inkPts([[x, baseY], [x, baseY + 6]], {
        color: C.ink, width: 1.1, jitter: 0.1, seed: 9610 + i, alpha: al * 0.7
      });
      text('M' + (4 + i), x, baseY + as * 1.5, {
        size: as, alpha: al, color: C.light, maxWidth: span / 5
      });
      text('×' + ratioLabs[i], x, baseY - bh - as * 1.2, {
        size: as, alpha: al, color: i >= 4 ? C.verm : C.ink, weight: 700,
        maxWidth: span / 5
      });
    }
    text('マグニチュード', (x0 + x1) / 2, baseY + as * 3.1, {
      size: esNote(), alpha: a * 0.82, color: C.light, maxWidth: span
    });
  }

  function es3MagPlayDraw(a, p) {
    var narrow = W < 620;
    var as = esAs(), ns = esVal();
    var m = clamp(S.elsMag == null ? ES_M_REF : S.elsMag, 4, 9);
    var ratio = Math.pow(10, 1.5 * (m - ES_M_REF));
    var baseY = H * (narrow ? 0.60 : 0.64);
    var x0 = narrow ? W * 0.12 : W * 0.16;
    var x1 = narrow ? W * 0.88 : W * 0.84;
    var span = x1 - x0;
    var i;

    text('M' + m.toFixed(1), W * 0.5, H * 0.24, {
      size: Math.max(22, 30 * fx()), weight: 700, alpha: a, color: C.verm, maxWidth: W * 0.6
    });
    text('M4 の ' + esRatioStr(ratio), W * 0.5, H * 0.33, {
      size: ns, weight: 700, alpha: a, color: C.ink, maxWidth: W * 0.9
    });

    /* 横ゲージ */
    inkPts([[x0, baseY], [x1, baseY]], {
      color: C.ink, width: 1.3, jitter: 0.2, seed: 9621, alpha: a * 0.7
    });
    var px = x0 + span * (m - 4) / 5;
    inkPts([[x0, baseY], [px, baseY]], {
      color: C.verm, width: Math.max(2.2, 2.8 * fx()), jitter: 0.16, seed: 9622, alpha: a
    });
    for (i = 0; i < 6; i++) {
      var x = x0 + span * i / 5;
      inkPts([[x, baseY - 6], [x, baseY + 6]], {
        color: C.ink, width: 1.1, jitter: 0.1, seed: 9630 + i, alpha: a * 0.6
      });
      text('M' + (4 + i), x, baseY + as * 1.6, {
        size: as, alpha: a * 0.9, color: C.light, maxWidth: span / 5
      });
    }
    /* つまみ */
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = C.verm;
    ctx.beginPath();
    ctx.arc(px, baseY, Math.max(5, 7 * fx()), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    /* 縦のエネルギーバー（ケタで伸びる） */
    var barH = (m - 4) / 5 * H * (narrow ? 0.16 : 0.20);
    var barX = narrow ? W * 0.5 - W * 0.05 : W * 0.80;
    var barW = W * 0.10;
    var barBase = baseY - H * 0.06;
    ctx.save();
    ctx.globalAlpha = a * 0.85;
    ctx.fillStyle = C.verm;
    ctx.fillRect(barX, barBase - barH, barW, barH);
    ctx.restore();

    esTopStrip(['スライダーで数字を動かすと、エネルギーの差が跳ね上がる'],
      a * 0.95, H * 0.10);
    esCaption(narrow ? ['小さな数字の差が', '大きなエネルギーの差']
      : ['マグニチュードの小さな数字の差が、エネルギーの大きな差になる'],
      a * 0.92);
  }

  function es3Draw(a) {
    if (a <= 0.01) return;
    var step = S.els3Step | 0;
    var p = S.els3P || 0;

    if (step === 0) {
      es3SenseDraw(a, p);
    } else if (step === 1) {
      es3MagScale(a, p);
      esCaption(W < 620 ? ['地震も音も星の明るさも', 'みんな対数のものさし']
        : ['地震のマグニチュードも、音のデシベルも、星の等級もみんな対数'],
        a * 0.92);
    } else {
      es3MagPlayDraw(a, p);
    }
  }

  /* ================================================================== */
  /* Scene 4：勢いを比べ、百万件から二十回で探し出す                      */
  /* ================================================================== */
  function es4Enter(step) {
    esEnter(4);
    es4Reset();
    S.els4Step = step;
    S.els4P = 0;
  }
  function es4Tick(step, ms) {
    S.els4Step = step;
    S.els4P = clamp(ms / ES4_DUR[step], 0, 1);
  }

  function es4GraphDraw(a, p) {
    var narrow = W < 620;
    var as = esAs();
    var panels = narrow
      ? [
        { x: W * 0.16, y: H * 0.26, w: W * 0.70, h: H * 0.22, log: false },
        { x: W * 0.16, y: H * 0.58, w: W * 0.70, h: H * 0.22, log: true }
      ]
      : [
        { x: W * 0.11, y: H * 0.30, w: W * 0.34, h: H * 0.44, log: false },
        { x: W * 0.55, y: H * 0.30, w: W * 0.34, h: H * 0.44, log: true }
      ];
    var maxY = Math.pow(1.4, 20);
    var logMax = 20 * Math.log(1.4) / Math.LN10;
    var i, k;

    for (k = 0; k < 2; k++) {
      var pn = panels[k];
      var isLog = pn.log;
      var P = esBox(0, 20, 0, isLog ? logMax : maxY, pn.x, pn.y, pn.w, pn.h);
      var xMax = 20 * easeInOutCubic(esCue(p, 0.06, 0.85));

      text(isLog ? '縦軸を対数にしたグラフ' : 'ふつうのグラフ', pn.x + pn.w / 2,
        pn.y - as * 2.1, {
          size: esNote() + 1, weight: 700, alpha: a, maxWidth: pn.w * 1.1
        });

      inkPts([[P.X(0), P.Y(0)], [P.X(20), P.Y(0)]], {
        color: C.ink, width: 1.1, jitter: 0.18, seed: 9701 + k, alpha: a * 0.6
      });
      inkPts([[P.X(0), P.Y(0)], [P.X(0), P.Y(isLog ? logMax : maxY)]], {
        color: C.ink, width: 1.1, jitter: 0.18, seed: 9711 + k, alpha: a * 0.6
      });

      if (isLog) {
        var lTicks = [{ v: 0, l: '1' }, { v: 1, l: '10' }, { v: 2, l: '100' }];
        for (i = 0; i < lTicks.length; i++) {
          var ly = P.Y(lTicks[i].v);
          inkPts([[P.X(0), ly], [P.X(20), ly]], {
            color: C.light, width: 1, jitter: 0.1, seed: 9720 + i, alpha: a * 0.16, dash: [4, 5]
          });
          text(lTicks[i].l, P.X(0) - 5, ly, {
            size: as, align: 'right', alpha: a * 0.9, color: C.light,
            maxWidth: Math.max(18, pn.x - 6)
          });
        }
      } else {
        var nTicks = [{ v: 0, l: '0' }, { v: maxY / 2, l: String(Math.round(maxY / 2)) }, { v: maxY, l: String(Math.round(maxY)) }];
        for (i = 0; i < nTicks.length; i++) {
          var ny = P.Y(nTicks[i].v);
          if (nTicks[i].v > 0) {
            inkPts([[P.X(0), ny], [P.X(20), ny]], {
              color: C.light, width: 1, jitter: 0.1, seed: 9730 + i, alpha: a * 0.16, dash: [4, 5]
            });
          }
          text(nTicks[i].l, P.X(0) - 5, ny, {
            size: as, align: 'right', alpha: a * 0.9, color: C.light,
            maxWidth: Math.max(18, pn.x - 6)
          });
        }
      }
      for (i = 0; i <= 20; i += 10) {
        text(String(i), P.X(i), P.Y(0) + as * 1.35, {
          size: as, alpha: a * 0.82, color: C.light
        });
      }

      if (isLog) {
        inkPts([[P.X(0), P.Y(0)], [P.X(xMax), P.Y(xMax * Math.log(1.4) / Math.LN10)]], {
          color: C.verm, width: Math.max(2, 2.4 * fx()), jitter: 0.16, seed: 9740, alpha: a
        });
      } else {
        esPlot(P, function (t) { return Math.pow(1.4, t); }, 0, xMax, 60, {
          color: C.verm, width: Math.max(2, 2.4 * fx()), seed: 9741, alpha: a
        });
      }
      if (xMax > 19.4) {
        text(isLog ? 'まっすぐ＝勢いが一定' : '一気に跳ね上がる', pn.x + pn.w / 2,
          pn.y + pn.h * (isLog ? 0.28 : 0.24), {
            size: esNote(), weight: 700, alpha: a * 0.95, color: C.verm,
            maxWidth: pn.w * 0.95
          });
      }
    }

    esTopStrip(['同じデータでも、縦軸を対数にすると増え方がまっすぐな線になる'],
      a * esCue(p, 0.1, 0.45), H * 0.10);
    esCaption(narrow ? ['傾きで勢いを', '一目で比べられる']
      : ['傾きを見れば、ゆるやかな増え方と急な増え方の違いを一目で比べられる'],
      a * 0.92);
  }

  function esRemainStr(r) {
    if (r >= 10000) return (r / 10000).toFixed(r >= 100000 ? 0 : 1) + '万';
    return String(Math.round(r));
  }

  function es4SearchDraw(a, p) {
    var narrow = W < 620;
    var as = esAs(), ns = esVal(), k;
    var qMax = 20;
    var qNow = Math.min(qMax, Math.floor(esCue(p, 0.05, 0.94) * (qMax + 0.001)));
    var yTop = H * 0.30;
    var rowSpan = H * (narrow ? 0.48 : 0.50);
    var rowH = rowSpan / qMax;
    var xLeft = W * (narrow ? 0.28 : 0.32);
    var maxW = W * (narrow ? 0.62 : 0.54);

    for (k = 0; k <= qNow; k++) {
      var remain = ES_SEARCH_N / Math.pow(2, k);
      var frac = (6 - k * ES_LOG2) / 6;
      var w = Math.max(6, maxW * Math.max(0.02, frac));
      var y = yTop + k * rowH;
      var al = a * (k === qNow ? 1 : 0.75);
      ctx.save();
      ctx.globalAlpha = al * 0.85;
      ctx.fillStyle = k === qNow ? C.verm : C.indigo;
      ctx.fillRect(xLeft, y - rowH * 0.30, w, rowH * 0.60);
      ctx.restore();
      if (k % 5 === 0 || k === qNow) {
        text('残り ' + esRemainStr(remain), xLeft - 7, y, {
          size: as, align: 'right', alpha: al, color: C.light,
          maxWidth: xLeft - 10
        });
      }
    }

    /* 質問回数のバッジ */
    var remainNow = ES_SEARCH_N / Math.pow(2, qNow);
    esTopStrip([
      '質問 ' + qNow + ' 回 ／ 残り ' + esNum(remainNow) + ' 件',
      '真ん中と比べて、毎回半分ずつ候補を捨てる'
    ], a, H * 0.10);

    if (qNow >= qMax) {
      pill(['2 を 20 回掛けると ' + esNum(Math.pow(2, 20)) + ' ＞ 100万 → 20回で見つかる！'],
        W * 0.5, H * 0.86, {
          size: ns, alpha: a, maxW: W * 0.92, border: 'rgba(217,78,65,.35)'
        });
    }
    esCaption(narrow ? ['百万件でも', 'たった20回の質問で見つかる']
      : ['百万件のデータでも、たった20回の質問で必ず見つかる'], a * 0.92);
  }

  function es4Draw(a) {
    if (a <= 0.01) return;
    var step = S.els4Step | 0;
    var p = S.els4P || 0;

    if (step === 0) {
      es4GraphDraw(a, p);
    } else {
      es4SearchDraw(a, p);
    }
  }

  /* ================================================================== */
  /* Scene 5：まとめ                                                     */
  /* ================================================================== */
  function es5Enter(step) {
    esEnter(5);
    es5Reset();
    S.els5Step = step;
    S.els5P = 0;
  }
  function es5Tick(step, ms) {
    S.els5Step = step;
    S.els5P = clamp(ms / ES5_DUR[step], 0, 1);
  }

  /* まとめカードの小さな線画 */
  function esCardGlyph(kind, x, y, s, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = Math.max(1.1, 1.3 * fx());
    ctx.lineCap = 'round';
    var i, t, px, py;
    if (kind === 0) {
      /* 複利の上向きカーブ */
      ctx.beginPath();
      for (i = 0; i <= 16; i++) {
        t = i / 16;
        px = x - s * 0.85 + t * s * 1.7;
        py = y + s * 0.7 - Math.pow(t, 2.2) * s * 1.5;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x + s * 0.85, y - s * 0.8, Math.max(1.2, s * 0.12), 0, Math.PI * 2);
      ctx.fillStyle = C.verm;
      ctx.fill();
    } else if (kind === 1) {
      /* 対数のものさし */
      ctx.beginPath();
      ctx.moveTo(x - s * 0.9, y + s * 0.4);
      ctx.lineTo(x + s * 0.9, y + s * 0.4);
      ctx.stroke();
      for (i = 0; i < 4; i++) {
        px = x - s * 0.9 + i * s * 0.6;
        ctx.beginPath();
        ctx.moveTo(px, y - s * 0.3);
        ctx.lineTo(px, y + s * 0.4);
        ctx.stroke();
      }
    } else {
      /* 半分ずつ絞る検索 */
      ctx.beginPath();
      ctx.moveTo(x - s * 0.9, y - s * 0.6);
      ctx.lineTo(x + s * 0.9, y - s * 0.6);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - s * 0.45, y - s * 0.6);
      ctx.lineTo(x - s * 0.45, y + s * 0.1);
      ctx.lineTo(x + s * 0.45, y + s * 0.1);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x + s * 0.45, y + s * 0.5, Math.max(1.3, s * 0.13), 0, Math.PI * 2);
      ctx.fillStyle = C.verm;
      ctx.fill();
    }
    ctx.restore();
  }

  function esCard(x, y, w, h, title, sub, kind, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = 'rgba(34,34,34,0.26)';
    ctx.lineWidth = Math.max(1, 1.1 * fx());
    roundRectPath(x, y, w, h, Math.min(10, w * 0.06));
    ctx.stroke();
    ctx.restore();
    var gs = Math.min(w, h) * 0.20;
    esCardGlyph(kind, x + w * 0.17, y + h * 0.37, gs, alpha);
    var tsz = Math.max(13, Math.min(esTitle(), w * 0.15));
    text(title, x + w * 0.32, y + h * 0.34, {
      size: tsz, weight: 700, align: 'left', alpha: alpha, maxWidth: w * 0.64
    });
    text(sub, x + w * 0.32, y + h * 0.66, {
      size: esNote(), align: 'left', alpha: alpha * 0.9, color: C.light, maxWidth: w * 0.64
    });
  }

  function es5Draw(a) {
    if (a <= 0.01) return;
    var step = S.els5Step | 0;
    var p = S.els5P || 0;
    var narrow = W < 620;
    var ns = esVal();
    var i;

    if (step === 0) {
      esHeading('3つの場面、1つのペア', a * 0.95, H * 0.05);
      var titles = ['複利・半減期', 'ケタのものさし', '高速な検索'];
      var subs = ['同じ倍率で増減', '10倍ごとに等間隔', '20回で見つける'];
      if (narrow) {
        var cw = W * 0.84, ch = H * 0.15, gapY = H * 0.03;
        for (i = 0; i < 3; i++) {
          esCard(W * 0.08, H * 0.26 + i * (ch + gapY), cw, ch,
            titles[i], subs[i], i, a * esCue(p, 0.14 + i * 0.16, 0.36 + i * 0.16));
        }
      } else {
        var gapX = W * 0.02;
        var cardW = (W * 0.74 - gapX * 2) / 3;
        var cardH = H * 0.34;
        for (i = 0; i < 3; i++) {
          esCard(W * 0.13 + i * (cardW + gapX), H * 0.36, cardW, cardH,
            titles[i], subs[i], i, a * esCue(p, 0.14 + i * 0.16, 0.36 + i * 0.16));
        }
      }
      esCaption(['お金も、年代も、地震も、検索も。すべて指数と対数のペアの力'],
        a * esCue(p, 0.45, 0.8) * 0.92);

    } else {
      esHeading('ケタ違いの世界を扱うペア', a * 0.95, H * 0.05);
      var cb = narrow
        ? { x: W * 0.12, y: H * 0.24, w: W * 0.76, h: H * 0.24 }
        : { x: W * 0.10, y: H * 0.30, w: W * 0.36, h: H * 0.40 };
      var rb = narrow
        ? { x: W * 0.12, y: H * 0.55, w: W * 0.76, h: H * 0.20 }
        : { x: W * 0.54, y: H * 0.36, w: W * 0.36, h: H * 0.28 };

      var P = esBox(0, 1, 0, 1, cb.x + cb.w * 0.10, cb.y + cb.h * 0.22, cb.w * 0.80, cb.h * 0.62);
      inkPts([[P.X(0), P.Y(0)], [P.X(1), P.Y(0)]], {
        color: C.ink, width: 1.1, jitter: 0.15, seed: 9801, alpha: a * 0.55
      });
      inkPts([[P.X(0), P.Y(0)], [P.X(0), P.Y(1)]], {
        color: C.ink, width: 1.1, jitter: 0.15, seed: 9802, alpha: a * 0.55
      });
      var g = easeInOutCubic(esCue(p, 0.1, 0.8));
      esPlot(P, function (x) { return Math.pow(2, 2.8 * x) / Math.pow(2, 2.8); }, 0, g, 48, {
        color: C.verm, width: Math.max(2, 2.4 * fx()), seed: 9803, alpha: a
      });
      text('指数：倍々で増える勢い', cb.x + cb.w / 2, cb.y + cb.h * 0.10, {
        size: esNote() + 1, weight: 700, alpha: a, maxWidth: cb.w * 0.9
      });

      var rl = rb.x + rb.w * 0.12, rr = rb.x + rb.w * 0.88, rly = rb.y + rb.h * 0.52;
      inkPts([[rl, rly], [rr, rly]], {
        color: C.ink, width: 1.4, jitter: 0.2, seed: 9811, alpha: a * 0.75
      });
      for (i = 0; i < 5; i++) {
        var rxp = rl + (rr - rl) * i / 4;
        var ra = a * esCue(p, 0.12 + i * 0.08, 0.30 + i * 0.08);
        inkPts([[rxp, rly - 7], [rxp, rly + 7]], {
          color: C.verm, width: 1.3, jitter: 0.1, seed: 9820 + i, alpha: ra
        });
      }
      text('対数：ケタを縮める目盛り', rb.x + rb.w / 2, rb.y + rb.h * 0.14, {
        size: esNote() + 1, weight: 700, alpha: a, maxWidth: rb.w * 0.95
      });
      text('10倍ごとに等間隔', rb.x + rb.w / 2, rb.y + rb.h * 0.88, {
        size: esNote(), alpha: a * 0.92, color: C.light, maxWidth: rb.w * 0.95
      });

      text('指数と対数は、ケタ違いに広がる世界を自在に扱う道具', W * 0.5, H * 0.84, {
        size: ns, weight: 700, alpha: a * esCue(p, 0.45, 0.85), maxWidth: W * 0.94
      });
    }
  }

  /* ================================================================== */
  /* 体験（els_rate / els_mag）の状態とプロンプト                         */
  /* ================================================================== */
  function es2Rate() {
    var r = S.elsRate;
    if (!isFinite(r)) r = 5;
    return clamp(Math.round(r * 2) / 2, 1, 10);
  }
  function es2SetRate(v) {
    S.elsRate = clamp(Math.round(v * 2) / 2, 1, 10);
    if (nValue) nValue.textContent = S.elsRate.toFixed(1) + '%';
  }
  function es3Mag() {
    var m = S.elsMag;
    if (!isFinite(m)) m = ES_M_REF;
    return clamp(Math.round(m * 10) / 10, 4, 9);
  }
  function es3SetMag(v) {
    S.elsMag = clamp(Math.round(v * 10) / 10, 4, 9);
    if (nValue) nValue.textContent = 'M' + S.elsMag.toFixed(1);
  }

  function esPromptText() {
    var k = promptKind();
    if (k === 'els_rate') {
      var r = es2Rate();
      return '年利 ' + r.toFixed(1) + '% ／ 30年後 複利 ' +
        Math.round(esCompound(r, ES_YEARS)) + '万円・単利 ' +
        Math.round(esSimple(r, ES_YEARS)) + '万円';
    }
    if (k === 'els_mag') {
      var m = es3Mag();
      return 'M' + m.toFixed(1) + ' ／ M4 の ' + esRatioStr(Math.pow(10, 1.5 * (m - ES_M_REF)));
    }
    return '';
  }

  function esSyncReadout() {
    if (!readoutEl) return;
    var want = esPromptText();
    if (!want) return;
    if (readoutEl.textContent !== want) readoutEl.textContent = want;
  }

  var ES_PROMPTS = {
    els_rate: {
      title: '年利を動かしてみよう',
      hint: 'スライダー（または ← → キー）で年利を変えると、30年後に複利と単利でどれくらい差が開くかが分かります。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: '年利',
        min: 1, max: 10, step: 0.5,
        get: function () { return es2Rate(); },
        set: function (v) { es2SetRate(v); },
        format: function (v) { return v.toFixed(1); },
        valueText: function () { return esPromptText(); }
      },
      onShow: function () { if (nValue) nValue.textContent = es2Rate().toFixed(1) + '%'; },
      readout: function () { esSyncReadout(); }
    },
    els_mag: {
      title: 'マグニチュードを動かしてみよう',
      hint: 'スライダー（または ← → キー）でマグニチュードを変えると、M4 を基準にしたエネルギーの倍率が跳ね上がります。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: 'マグニチュード',
        min: 4, max: 9, step: 0.1,
        get: function () { return es3Mag(); },
        set: function (v) { es3SetMag(v); },
        format: function (v) { return v.toFixed(1); },
        valueText: function () { return esPromptText(); }
      },
      onShow: function () { if (nValue) nValue.textContent = 'M' + es3Mag().toFixed(1); },
      readout: function () { esSyncReadout(); }
    }
  };

  /* ================================================================== */
  /* 13ステップ                                                          */
  /* ================================================================== */
  var STEPS_EXPLOG_STD = [
    /* ---- Scene 1：指数と対数ってざっくり何？ ---- */
    {
      id: 'els1-exp', unit: 'explog_std', scene: 1, dur: 10500, voiceAt: 0.25,
      speech: '指数は、ざっくり言うと「毎回おなじ倍率で増え続ける勢い」を計算する道具です。厚さ〇・一ミリの紙も、二倍ずつ四十二回折れると月までの距離を超えてしまいます。',
      enter: function () { es1Enter(0); },
      tick: function (p, ms) { es1Tick(0, ms); }
    },
    {
      id: 'els1-log', unit: 'explog_std', scene: 1, dur: 10500, voiceAt: 0.25,
      speech: '対数はその逆で、一センチのビー玉から百メートルの鉄塔まで、ケタ違いに大きな数を「十を何回掛けたか、つまり何ケタ分か」の扱いやすい目盛りに縮める道具です。',
      enter: function () { es1Enter(1); },
      tick: function (p, ms) { es1Tick(1, ms); }
    },
    {
      id: 'els1-bridge', unit: 'explog_std', scene: 1, dur: 8000, voiceAt: 0.25,
      speech: '難しい記号の計算は知らなくて大丈夫。「指数は倍々の勢い、対数はケタを数えるものさし」とだけ知っていれば、世の中の使い道が見えてきます。',
      enter: function () { es1Enter(2); },
      tick: function (p, ms) { es1Tick(2, ms); }
    },
    /* ---- Scene 2：雪だるま式に増えるお金と、半分ずつ減る時間 ---- */
    {
      id: 'els2-comp', unit: 'explog_std', scene: 2, dur: 10000, voiceAt: 0.25,
      speech: '貯金や投資で、増えた利息にもさらに利息がつくのが複利です。毎回同じ倍率で増え続けるため、時間が経つほど指数のカーブで雪だるま式に差が開きます。',
      enter: function () { es2Enter(0); },
      tick: function (p, ms) { es2Tick(0, ms); }
    },
    {
      id: 'els2-play', unit: 'explog_std', scene: 2, dur: 6500, voiceAt: 0.25,
      interactive: true, interactiveKind: 'els_rate',
      speech: '年利のスライダーを動かして、三十年後に単利と複利でどれくらい差が開くか確かめてみましょう。',
      enter: function () { es2Enter(1); },
      tick: function (p, ms) { es2Tick(1, ms); }
    },
    {
      id: 'els2-half', unit: 'explog_std', scene: 2, dur: 10500, voiceAt: 0.25,
      speech: '逆に、一定の時間が経つごとに半分へ減っていくのも指数です。体から薬が抜ける速さや、約五千七百年ごとに半分へ減る炭素から遺跡の年代を逆算するのもこの仕組みです。',
      enter: function () { es2Enter(2); },
      tick: function (p, ms) { es2Tick(2, ms); }
    },
    /* ---- Scene 3：人の感覚と地震・音のものさし ---- */
    {
      id: 'els3-sense', unit: 'explog_std', scene: 3, dur: 9000, voiceAt: 0.25,
      speech: '実は、人間の耳や目も対数のように感じています。音の強さが十倍になっても、耳には少し大きくなったくらいに感じるから、対数の目盛りが感覚にぴったり合うんです。',
      enter: function () { es3Enter(0); },
      tick: function (p, ms) { es3Tick(0, ms); }
    },
    {
      id: 'els3-mag', unit: 'explog_std', scene: 3, dur: 10000, voiceAt: 0.25,
      speech: '地震のマグニチュードも対数のものさしです。数字が一つ増えるだけでエネルギーは約三十二倍、二つ増えるとちょうど千倍にも跳ね上がります。音のデシベルや星の等級もみんな対数です。',
      enter: function () { es3Enter(1); },
      tick: function (p, ms) { es3Tick(1, ms); }
    },
    {
      id: 'els3-play', unit: 'explog_std', scene: 3, dur: 6500, voiceAt: 0.25,
      interactive: true, interactiveKind: 'els_mag',
      speech: 'マグニチュードを左右に動かして、数字のわずかな差がどれほど大きなエネルギーの差になるか確かめてみましょう。',
      enter: function () { es3Enter(2); },
      tick: function (p, ms) { es3Tick(2, ms); }
    },
    /* ---- Scene 4：勢いを比べ、百万件から二十回で探し出す ---- */
    {
      id: 'els4-graph', unit: 'explog_std', scene: 4, dur: 11500, voiceAt: 0.25,
      speech: '感染症やニュースが毎回同じ倍率で広がるとき、ふつうのグラフでは最初が下に潰れて勢いの違いが読めません。そこで縦軸を「十倍ごとに同じ幅」の対数にすると、同じ倍率の増え方がまっすぐな線になり、傾きだけで勢いを一目で比べられるんです。',
      enter: function () { es4Enter(0); },
      tick: function (p, ms) { es4Tick(0, ms); }
    },
    {
      id: 'els4-search', unit: 'explog_std', scene: 4, dur: 11500, voiceAt: 0.25,
      speech: '対数は大量データの検索でも大活躍します。百万件のデータも、あらかじめ番号順に並べておけば、真ん中と比べて大きい方か小さい方か見るだけで毎回半分を捨てられます。二を二十回掛けると百万を超えるので、たった二十回の質問で必ず見つかるんです。',
      enter: function () { es4Enter(1); },
      tick: function (p, ms) { es4Tick(1, ms); }
    },
    /* ---- Scene 5：まとめ ---- */
    {
      id: 'els5-recap', unit: 'explog_std', scene: 5, dur: 9500, voiceAt: 0.25,
      speech: 'お金の複利や化石の年代測定も、地震や音のものさしも、百万件からの超高速検索も。すべて指数と対数のペアの力でした。',
      enter: function () { es5Enter(0); },
      tick: function (p, ms) { es5Tick(0, ms); }
    },
    {
      id: 'els5-close', unit: 'explog_std', scene: 5, dur: 8000, voiceAt: 0.25,
      speech: '詳しい計算の仕方はこれから学べば大丈夫。指数と対数は、ケタ違いに広がる世界を自在に扱うための道具です。',
      enter: function () { es5Enter(1); },
      tick: function (p, ms) { es5Tick(1, ms); }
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
    title: '指数・対数 — 「倍々ゲーム」と「ケタ違いの目盛り」を操る道具',
    short: '指数・対数',
    sub: '— 倍々で増える勢いと、ケタを縮める目盛り',
    sceneTitles: {
      1: '指数と対数ってざっくり何？',
      2: '雪だるま式に増えるお金と、半分ずつ減る時間',
      3: '人の感覚と地震・音のものさし',
      4: '勢いを比べ、百万件から二十回で探し出す',
      5: 'まとめ：ケタ違いの世界を扱うペア'
    },
    total: 5,
    endTitle: 'ケタ違いの世界を、指数と対数で自在に',
    endText: 'お金の複利や化石の年代測定も、地震や音のものさしも、百万件からの超高速検索も。すべて指数と対数のペアの力でした。',
    canvasLabel: '紙に描いた手描き風のアニメーション。紙を折って倍々に増える厚さと月までのグラフ、普通の定規と対数定規、複利と単利のグラフ、半減期のカーブ、音の強さと感覚の対数、マグニチュードのものさし、対数グラフ、二分探索の絞り込み、まとめのカードを5つのシーンで表示します。',
    /* 厳密版（explog）の事例図鑑アイコンを遅延参照する（未登録なら null） */
    exGlyph: function (a, b, c, d, e) {
      return UNITS.explog && UNITS.explog.exGlyph ? UNITS.explog.exGlyph(a, b, c, d, e) : null;
    },
    mathNotes: {
      1: {
        title: '指数と対数は裏表',
        eqs: 'a^n = b  ⇔  log_a b = n',
        body: '指数は「a を n 回かける」、対数はその逆で「a を何回かけたら b になるか」を答える関係です。'
      },
      2: {
        title: '複利と半減期',
        eqs: '複利：A = A₀ × (1 + r)^n\n半減期：A = A₀ × (1/2)^(t/T)',
        body: 'どちらも「毎回同じ倍率を掛ける」指数の形。増えるか減るかの違いだけです。'
      },
      3: {
        title: '対数のものさし',
        eqs: 'M が 1 増える → エネルギーは 10^1.5 ≈ 32 倍\nM が 2 増える → 10^3 = 1000 倍',
        body: '桁違いの量を、扱いやすい小さな数字に縮めて表すのが対数目盛りです。'
      },
      4: {
        title: '対数グラフと二分探索',
        eqs: 'log(ab) = log a + log b\n2^20 = 1,048,576 > 1,000,000',
        body: '対数グラフでは掛け算が足し算になり、指数の増え方は直線になります。二分探索は 2 の累乗で段数を数えます。'
      },
      5: {
        title: '指数・対数のまとめ',
        eqs: 'y = a^x  ⇔  x = log_a y',
        body: '倍々で増える勢いを指数、ケタを縮める目盛りを対数。2つはいつもペアで働きます。'
      }
    },
    missionGoals: {
      els_rate: {
        goal: 'お題：年利を 8% 以上にして、30年後の複利と単利の差が大きく開くのを見よう',
        clearText: 'クリア！高い年利ほど雪だるま式に差が開く！',
        check: function (v) { return v >= 8; }
      },
      els_mag: {
        goal: 'お題：マグニチュードを M6.0（M4 の約1000倍）まで動かしてみよう',
        clearText: 'クリア！数字が 2 増えるだけでエネルギーは 1000倍！',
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
