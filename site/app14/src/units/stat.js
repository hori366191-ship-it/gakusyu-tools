/* ================================================================== */
/* 単元9「データと統計 — 一部から全体を見抜く」(key: stat)               */
/*   設計書: docs/数学は世の中でどのように使われるか 残り単元/9_ai.md    */
/*   状態はすべて S.st* （resetState で毎回初期化する）                 */
/*   23ステップ / 6シーン / 体験3つ（stc 相関・sts 標本・stt 検定）      */
/* ================================================================== */
(function () {

  /* ------------------------------------------------------------------ */
  /* 共通レイアウト・手描きヘルパー                                       */
  /* ------------------------------------------------------------------ */
  function stNarrow() { return W < 620; }
  function stShort() { return H < 230; }

  /* ステージ内スライダー／読み上げパネルのぶん、下側を空ける */
  function stReserve() {
    var r = 0;
    if (typeof sliderReserve === 'function') r += sliderReserve();
    if (typeof qDragReserve === 'function') r += qDragReserve();
    return r;
  }

  function stBox() {
    var narrow = stNarrow();
    return {
      x0: W * (narrow ? 0.075 : 0.09),
      /* 右下の再生ボタンに図を重ねない */
      x1: (typeof qSafeRight === 'function') ? qSafeRight(W * (narrow ? 0.925 : 0.93)) : W * 0.93,
      y0: H * (narrow ? 0.185 : 0.165),
      y1: H - Math.max(14, H * 0.06) - stReserve()
    };
  }

  /* 文字サイズ（軸11／数値14／見出し16 を1280幅で確保） */
  function stAxisFs() { return stNarrow() ? Math.max(9.5, 9.8 * fx()) : Math.max(11, 10.0 * fx()); }
  function stNumFs() { return stNarrow() ? Math.max(11, 11.0 * fx()) : Math.max(14, 12.0 * fx()); }
  function stSmallFs() { return stAxisFs(); }
  function stHeadFs() { return Math.max(16, 13.5 * fx()); }

  function stTop(a, line1, line2) {
    var head = stHeadFs();
    var y1 = Math.max(14, H * 0.078);
    text(line1, W / 2, y1, { size: head, weight: 700, alpha: a, maxWidth: W * 0.90 });
    if (line2 && !stShort()) {
      text(line2, W / 2, y1 + head * 1.2, {
        size: stAxisFs(), color: C.light, alpha: a * 0.95, maxWidth: W * 0.90
      });
    }
  }
  function stTop2(a, long, short, line2) {
    stTop(a, stNarrow() ? short : long, line2);
  }

  function stNote(str, x, y, a, opt) {
    opt = opt || {};
    text(str, x, y, {
      size: opt.size || stSmallFs(),
      color: opt.color || C.light,
      alpha: a * (opt.alpha == null ? 1 : opt.alpha),
      align: opt.align || 'center',
      weight: opt.weight || 600,
      maxWidth: opt.maxWidth || W * 0.46
    });
  }

  function stBar(x, y, w, h, fill, a) {
    if (w <= 0.4 || h <= 0.4 || a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
  }

  function stDot(x, y, r, color, a) {
    if (a <= 0.01 || r <= 0.2) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function stPoly(pts, a, opt) {
    if (!pts || pts.length < 2 || a <= 0.01) return;
    opt = opt || {};
    inkPts(pts, {
      color: opt.color || C.ink,
      width: opt.width || Math.max(1.4, 1.7 * fx()),
      jitter: opt.jitter == null ? 0.22 : opt.jitter,
      seed: opt.seed || 71,
      alpha: a,
      dash: opt.dash
    });
  }

  function stChip(cx, cy, w, h, label, opt) {
    opt = opt || {};
    var a = opt.alpha == null ? 1 : opt.alpha;
    if (a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = a;
    roundRectPath(cx - w / 2, cy - h / 2, w, h, Math.min(7, h * 0.28));
    ctx.fillStyle = opt.fill || '#FBF9F2';
    ctx.fill();
    ctx.strokeStyle = opt.stroke || 'rgba(34,34,34,.32)';
    ctx.lineWidth = Math.max(1, 1.2 * fx());
    ctx.stroke();
    ctx.restore();
    text(label, cx, cy + 0.5, {
      size: opt.size || stNumFs(),
      color: opt.color || C.ink,
      weight: opt.weight || 700,
      alpha: a,
      maxWidth: w - 6
    });
  }

  /* 決定的な擬似正規（Box-Muller。rnd は共通ヘルパー） */
  function stGauss(i, seed) {
    var u = Math.max(1e-6, rnd(seed + i * 7.3 + 0.11));
    var v = rnd(seed + i * 3.1 + 0.57);
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }

  /* ================================================================== */
  /* Scene 1：平均だけで騙されないための見方                              */
  /* ================================================================== */

  /* 月収（万円）の9人ぶん。9人目だけが外れ値になりうる */
  var ST_SAL = [20, 22, 24, 25, 25, 26, 27, 29, 30];
  var ST_SAL_TOP = 60;      /* グラフの上限（万円） */

  function stSalVals(out) {
    var v = ST_SAL.slice();
    v[8] = 30 + 220 * out;
    return v;
  }
  function stMean(v) {
    var s = 0, i;
    for (i = 0; i < v.length; i++) s += v[i];
    return s / v.length;
  }
  function stMedian(v) {
    var w = v.slice().sort(function (p, q) { return p - q; });
    var n = w.length;
    return n % 2 ? w[(n - 1) / 2] : (w[n / 2 - 1] + w[n / 2]) / 2;
  }
  function stSum(v) {
    var s = 0, i;
    for (i = 0; i < v.length; i++) s += v[i];
    return s;
  }

  /* 棒グラフの枠（hFrac は使える高さの割合） */
  function stChartGeo(hFrac) {
    var b = stBox();
    var narrow = stNarrow();
    var yt = b.y0 + (narrow ? H * 0.01 : H * 0.02);
    var yb = yt + (b.y1 - yt) * (hFrac == null ? 0.82 : hFrac);
    return {
      x0: b.x0 + W * (narrow ? 0.06 : 0.055),
      x1: b.x1 - W * (narrow ? 0.02 : 0.03),
      yt: yt, yb: yb
    };
  }

  /* 9本の棒＋平均線・中央値線。outer=1 で数値ラベルを出す */
  function stDrawBars(a, opt) {
    opt = opt || {};
    var g = stChartGeo(opt.hFrac);
    var vals = stSalVals(S.st1out);
    var n = ST_SAL.length;
    var span = g.x1 - g.x0;
    var yOf = function (val) {
      return g.yb - clamp(val, 0, ST_SAL_TOP) / ST_SAL_TOP * (g.yb - g.yt);
    };
    var as = stAxisFs(), nf = stNumFs();
    var i;

    /* 目盛り（0・20・40・60万円） */
    var ticks = [0, 20, 40, 60];
    for (i = 0; i < ticks.length; i++) {
      var ty = yOf(ticks[i]);
      stPoly([[g.x0 - 4, ty], [g.x1, ty]], a * (ticks[i] === 0 ? 0.55 : 0.16), {
        width: 1, seed: 110 + i, jitter: 0
      });
      stNote(String(ticks[i]), g.x0 - as * 0.5, ty, a * 0.9, {
        size: as, align: 'right', maxWidth: W * 0.15
      });
    }

    /* 棒 */
    var bw = span / n * 0.62;
    for (i = 0; i < n; i++) {
      var on = clamp(S.st1n - i, 0, 1);
      if (on <= 0.01) continue;
      var v = vals[i];
      var cx = g.x0 + span * (i + 0.5) / n;
      var topV = Math.min(v, ST_SAL_TOP);
      var yTop = yOf(topV);
      var isOut = v > ST_SAL_TOP + 0.01;
      var h = (g.yb - yTop) * on;
      if (h < 0.6) continue;
      ctx.save();
      ctx.globalAlpha = a * 0.22;
      ctx.fillStyle = isOut ? 'rgba(217,78,65,0.42)' : 'rgba(43,91,132,0.26)';
      ctx.fillRect(cx - bw / 2, g.yb - h, bw, h);
      ctx.restore();
      ctx.save();
      ctx.globalAlpha = a;
      ctx.strokeStyle = isOut ? C.verm : C.ink;
      ctx.lineWidth = Math.max(1, 1.15 * fx());
      ctx.strokeRect(cx - bw / 2, g.yb - h, bw, h);
      ctx.restore();
      if (isOut && on > 0.9) {
        /* 上端は切れていることを示す（ギザギザ） */
        var yc = g.yb - h;
        var zz = [[cx - bw / 2, yc], [cx - bw * 0.18, yc - 5], [cx + bw * 0.18, yc + 5], [cx + bw / 2, yc]];
        stPoly(zz, a * 0.95, { color: C.verm, width: 1.4, seed: 140 + i, jitter: 0 });
        text('250', cx, yc - nf * 0.95, {
          size: nf, color: C.verm, alpha: a, weight: 700, maxWidth: bw * 3
        });
      }
    }

    /* 平均線（朱） */
    if (opt.showMean > 0.01) {
      var mv = stMean(vals);
      var my = yOf(mv);
      stPoly([[g.x0, my], [g.x1, my]], a * opt.showMean * 0.95, {
        color: C.verm, width: Math.max(1.6, 2.0 * fx()), dash: [7, 5], seed: 170, jitter: 0.1
      });
      text('平均 ' + mv.toFixed(1), g.x0 + 4, my - nf * 0.85, {
        size: nf, color: C.verm, alpha: a * opt.showMean, weight: 700, align: 'left', maxWidth: W * 0.4
      });
    }
    /* 中央値線（藍） */
    if (opt.showMedian > 0.01) {
      var mdn = stMedian(vals);
      var mdy = yOf(mdn);
      stPoly([[g.x0, mdy], [g.x1, mdy]], a * opt.showMedian * 0.95, {
        color: C.indigo, width: Math.max(1.5, 1.8 * fx()), seed: 190, jitter: 0.1
      });
      text('中央値 ' + mdn.toFixed(0), g.x0, mdy - nf * 0.85, {
        size: nf, color: C.indigo, alpha: a * opt.showMedian, weight: 700, align: 'left', maxWidth: W * 0.4
      });
    }
    return { g: g, vals: vals, yOf: yOf };
  }

  /* --- 1-1：外れ値が平均を跳ね上げる ---------------------------------- */
  function stDrawMean(a) {
    stTop2(a, '平均値は、外れ値1つで大きく動く',
      '平均は外れ値1つで大きく動く', '9人の月収（万円）で見てみましょう');
    var r = stDrawBars(a, { showMean: S.st1mean, hFrac: stNarrow() ? 0.76 : 0.76 });
    var mv = stMean(r.vals), sm = stSum(r.vals);
    var nf = stNumFs(), as = stAxisFs();
    var y = r.g.yb + Math.max(16, H * 0.055);
    text('平均 = ' + Math.round(sm) + ' ÷ 9 = ' + mv.toFixed(1) + ' 万円', W / 2, y, {
      size: nf, alpha: a * clamp(S.st1mean, 0, 1), weight: 700, maxWidth: W * 0.9
    });
    if (S.st1out > 0.05) {
      text('9人中、真ん中の人の月収は ' + stMedian(r.vals).toFixed(0) + ' 万円のまま', W / 2, y + nf * 1.5, {
        size: as, color: C.light, alpha: a * clamp(S.st1out, 0, 1), maxWidth: W * 0.9
      });
    }
  }

  /* --- 1-2：月収の分布は中央値と並べて読む --------------------------- */
  function stDrawSalary(a) {
    stTop2(a, '月収は平均と「真ん中の数（中央値）」を並べて読む',
      '月収は中央値と並べて読む', '一部に極端に大きい数があると、平均は実態より高く見えます');
    var r = stDrawBars(a, { showMean: S.st1m2, showMedian: S.st1md, hFrac: 0.76 });
    var nf = stNumFs(), as = stAxisFs();
    var y = r.g.yb + Math.max(16, H * 0.05);
    var gap = (stMean(r.vals) - stMedian(r.vals));
    text('平均 − 中央値 = ' + gap.toFixed(1) + ' 万円', W / 2, y, {
      size: nf, color: C.verm, alpha: a * clamp(S.st1md, 0, 1), weight: 700, maxWidth: W * 0.9
    });
    stNote('9人のうち1人だけが月収250万円で飛び抜けている', W / 2, y + as * 1.6, a * clamp(S.st1md, 0, 1), {
      size: as, maxWidth: W * 0.86
    });
  }

  /* --- 1-3：中央値と箱ひげ図 ----------------------------------------- */
  function stDrawMedian(a) {
    stTop2(a, '真ん中の値・中央値と、箱ひげ図',
      '中央値と箱ひげ図', '中央値は外れ値がどれだけ大きくなっても動きません');
    var r = stDrawBars(a, { showMedian: S.st1md, hFrac: stNarrow() ? 0.46 : 0.46 });
    var b = stBox();
    var as = stAxisFs(), nf = stNumFs();
    var by = r.g.yb + (b.y1 - r.g.yb) * 0.50;
    var bx0 = r.g.x0, bx1 = r.g.x1;
    var vmax = 70;
    var xOf = function (val) { return bx0 + clamp(val, 0, vmax) / vmax * (bx1 - bx0); };

    var boxA = clamp(S.st1mt, 0, 1);
    if (boxA <= 0.01) return;

    var vals = r.vals.slice().sort(function (p, q) { return p - q; });
    var qv = function (f) {
      var idx = (vals.length - 1) * f;
      var lo = Math.floor(idx), hi = Math.ceil(idx);
      return lerp(vals[lo], vals[hi], idx - lo);
    };
    var q1 = qv(0.25), q2 = qv(0.5), q3 = qv(0.75);
    var lo = vals[0], hi = vals[vals.length - 1];
    var h = Math.max(10, Math.min(24, (b.y1 - r.g.yb) * 0.20));

    /* ひげ・箱・中央値 */
    stPoly([[xOf(lo), by], [xOf(q1), by]], a * boxA, { width: 1.5, seed: 210, jitter: 0.1 });
    stPoly([[xOf(q3), by], [xOf(Math.min(hi, vmax)), by]], a * boxA, { width: 1.5, seed: 211, jitter: 0.1 });
    stPoly([[xOf(lo), by - h * 0.5], [xOf(lo), by + h * 0.5]], a * boxA, { width: 1.5, seed: 212, jitter: 0 });
    stPoly([[xOf(Math.min(hi, vmax)), by - h * 0.5], [xOf(Math.min(hi, vmax)), by + h * 0.5]],
      a * boxA, { width: 1.5, seed: 213, jitter: 0 });
    ctx.save();
    ctx.globalAlpha = a * boxA * 0.14;
    ctx.fillStyle = 'rgba(43,91,132,0.8)';
    ctx.fillRect(xOf(q1), by - h / 2, Math.max(1, xOf(q3) - xOf(q1)), h);
    ctx.restore();
    stPoly([[xOf(q1), by - h / 2], [xOf(q1), by + h / 2], [xOf(q3), by + h / 2], [xOf(q3), by - h / 2], [xOf(q1), by - h / 2]],
      a * boxA, { width: 1.4, seed: 214, jitter: 0 });
    stPoly([[xOf(q2), by - h / 2], [xOf(q2), by + h / 2]], a * boxA, {
      color: C.indigo, width: Math.max(1.8, 2.2 * fx()), seed: 215, jitter: 0
    });

    /* 各部の直接ラベル（最小 / 真ん中50%（箱） / 中央値 / 最大（外れ値）） */
    text('最小 20', xOf(lo) - as * 0.5, by, {
      size: as, color: C.ink, alpha: a * boxA, weight: 700, align: 'right', maxWidth: W * 0.22
    });
    text('真ん中50%（箱）', (xOf(q1) + xOf(q3)) / 2, by - h * 0.5 - as * 0.95, {
      size: as, color: C.indigo, alpha: a * boxA, weight: 700, maxWidth: W * 0.36
    });

    /* 外れ値（250）は右端の外に点で示す */
    if (hi > vmax) {
      var ox = bx1 + Math.max(10, W * 0.012);
      stPoly([[xOf(vmax), by], [ox - 3, by]], a * boxA * 0.7, {
        color: C.verm, width: 1.1, dash: [3, 4], seed: 216, jitter: 0
      });
      stDot(ox, by, Math.max(2.4, 3.0 * fx()), C.verm, a * boxA);
      text('最大（外れ値）250', ox, by - h * 0.5 - as * 0.95, {
        size: as, color: C.verm, alpha: a * boxA, weight: 700, align: 'right', maxWidth: W * 0.34
      });
    }
    text('中央値 25', xOf(q2), by + h * 0.5 + nf * 0.95, {
      size: nf, color: C.indigo, alpha: a * boxA, weight: 700, maxWidth: W * 0.3
    });
    stNote('箱ひげ図：データを4等分し、真ん中50%が「箱」、両端までが「ひげ」', W / 2,
      Math.min(b.y1 - as * 0.2, by + h * 0.5 + nf * 2.3),
      a * boxA * 0.92, { size: as, maxWidth: W * 0.94 });
  }

  /* --- 1-4：標準偏差（同じ平均・違うばらつき） ------------------------ */
  var ST_A = [], ST_B = [];
  (function () {
    var i;
    for (i = 0; i < 44; i++) {
      ST_A.push(clamp(50 + 4 * stGauss(i, 301), 20, 80));
      ST_B.push(clamp(50 + 14 * stGauss(i, 907), 4, 96));
    }
  }());

  function stDrawOneClass(a, vals, yMid, hgt, color, sigma, label, bx0, bx1) {
    var min = 0, max = 100;
    var xOf = function (v) { return bx0 + (clamp(v, min, max) - min) / (max - min) * (bx1 - bx0); };
    var as = stAxisFs(), nf = stNumFs();
    var i;

    /* ±1σ の帯 */
    ctx.save();
    ctx.globalAlpha = a * 0.13;
    ctx.fillStyle = color === C.verm ? 'rgba(217,78,65,0.9)' : 'rgba(43,91,132,0.9)';
    ctx.fillRect(xOf(50 - sigma), yMid - hgt * 0.62, xOf(50 + sigma) - xOf(50 - sigma), hgt * 1.24);
    ctx.restore();
    stPoly([[xOf(50 - sigma), yMid - hgt * 0.62], [xOf(50 - sigma), yMid + hgt * 0.62]],
      a * 0.6, { color: color, width: 1.2, dash: [4, 4], seed: 320, jitter: 0 });
    stPoly([[xOf(50 + sigma), yMid - hgt * 0.62], [xOf(50 + sigma), yMid + hgt * 0.62]],
      a * 0.6, { color: color, width: 1.2, dash: [4, 4], seed: 321, jitter: 0 });

    /* ドットプロット（重なりは上下に積む） */
    var bins = {}, keys = [];
    for (i = 0; i < vals.length; i++) {
      var k = Math.round(xOf(vals[i]) / 6);
      if (bins[k] == null) { bins[k] = 0; keys.push(k); }
      else bins[k]++;
    }
    for (i = 0; i < vals.length; i++) {
      var kk = Math.round(xOf(vals[i]) / 6);
      var lvl = bins[kk];
      bins[kk]--;
      var yy = yMid + (lvl % 4) * 5.2 - (Math.min(lvl, 3) * 2.6);
      stDot(xOf(vals[i]), yy, Math.max(2.0, 2.6 * fx()), color, a * 0.9);
    }
    /* 平均線 */
    stPoly([[xOf(50), yMid - hgt * 0.72], [xOf(50), yMid + hgt * 0.72]], a * 0.9, {
      color: C.ink, width: Math.max(1.5, 1.9 * fx()), seed: 330, jitter: 0.1
    });
    text(label, bx0, yMid - hgt * 0.62, {
      size: nf, color: color, alpha: a, weight: 700, align: 'left', maxWidth: W * 0.5
    });
    text('標準偏差 ±' + sigma + '点', xOf(50 + sigma) + as * 0.4, yMid - hgt * 0.42, {
      size: as, color: color, alpha: a * 0.95, align: 'left', maxWidth: W * 0.36
    });
  }

  function stDrawSD(a) {
    stTop2(a, '平均が同じでも、ばらつきは違う',
      '平均が同じでも、ばらつきは違う', 'どちらも平均50点。標準偏差だけが4と14で違います');
    var b = stBox();
    var x0 = b.x0 + W * 0.02, x1 = b.x1 - W * 0.01;
    var top = b.y0 + H * 0.055;
    var avail = b.y1 - top;
    var rowH = avail * 0.34;
    var yA = top + rowH * 0.85;
    var yB = top + rowH * 1.95;

    var pa = clamp(S.st1sd, 0, 1);
    if (pa <= 0.01) return;
    stDrawOneClass(a * pa, ST_A, yA, rowH * 0.9, C.indigo, 4, 'クラスA：固まっている', x0, x1);
    stDrawOneClass(a * pa, ST_B, yB, rowH * 0.9, C.verm, 14, 'クラスB：広く散らばっている', x0, x1);

    /* 目盛り（0・50・100点） */
    var as = stAxisFs();
    var xOf = function (v) { return x0 + clamp(v, 0, 100) / 100 * (x1 - x0); };
    var ticks = [0, 100];
    for (var i = 0; i < ticks.length; i++) {
      stNote(ticks[i] + '点', xOf(ticks[i]), yB + rowH * 0.65, a * pa * 0.9, {
        size: as, maxWidth: W * 0.2
      });
    }
    stNote('標準偏差が大きいほど、平均から遠いデータが多い', W / 2, stBox().y1 - stAxisFs() * 0.5,
      a * pa * 0.95, { size: stAxisFs(), maxWidth: W * 0.98 });
  }

  /* ================================================================== */
  /* Scene 2：二つのデータの関係を読む                                    */
  /* ================================================================== */

  /* 固定シードの30点。u と v は直交化してあるので、
     y = r·u + √(1−r²)·v の標本相関は r に一致する */
  var ST_U = [], ST_V = [];
  (function () {
    var i, n = 30, u = [], v = [];
    for (i = 0; i < n; i++) { u.push(stGauss(i, 101)); v.push(stGauss(i, 211)); }
    function std(arr) {
      var j, m = 0, q = 0;
      for (j = 0; j < arr.length; j++) m += arr[j];
      m /= arr.length;
      for (j = 0; j < arr.length; j++) q += (arr[j] - m) * (arr[j] - m);
      var s = Math.sqrt(q / arr.length) || 1;
      for (j = 0; j < arr.length; j++) arr[j] = (arr[j] - m) / s;
    }
    std(u); std(v);
    var d = 0;
    for (i = 0; i < n; i++) d += u[i] * v[i];
    d /= n;
    for (i = 0; i < n; i++) v[i] -= d * u[i];
    std(v);
    for (i = 0; i < n; i++) { ST_U.push(u[i]); ST_V.push(v[i]); }
  }());
  var ST_OUT_IDX = (function () {
    var best = 0, i;
    for (i = 1; i < ST_U.length; i++) if (ST_U[i] > ST_U[best]) best = i;
    return best;
  }());

  /* r と「1点だけ外れた状態」から点列を作る */
  function stScatterPts(r, outT) {
    var s = Math.sqrt(Math.max(0, 1 - r * r));
    var pts = [], i;
    for (i = 0; i < ST_U.length; i++) {
      var x = ST_U[i];
      var y = r * ST_U[i] + s * ST_V[i];
      if (i === ST_OUT_IDX && outT > 0.001) {
        x = lerp(x, 2.55, outT);
        y = lerp(y, -2.55, outT);
      }
      pts.push([x, y]);
    }
    return pts;
  }
  function stCorr(pts) {
    var n = pts.length, i, mx = 0, my = 0, sxy = 0, sxx = 0, syy = 0;
    for (i = 0; i < n; i++) { mx += pts[i][0]; my += pts[i][1]; }
    mx /= n; my /= n;
    for (i = 0; i < n; i++) {
      var dx = pts[i][0] - mx, dy = pts[i][1] - my;
      sxy += dx * dy; sxx += dx * dx; syy += dy * dy;
    }
    if (sxx < 1e-9 || syy < 1e-9) return 0;
    return sxy / Math.sqrt(sxx * syy);
  }
  function stFmtR(r) { return (Math.abs(r) < 0.005 ? 0 : r).toFixed(2); }
  function stCorrLabel(r) {
    if (r >= 0.7) return '強い正の相関';
    if (r >= 0.4) return '正の相関';
    if (r > -0.4) return 'ほぼ無相関';
    if (r > -0.7) return '負の相関';
    return '強い負の相関';
  }

  /* 散布図（共通）。rLab は表示用の相関係数 */
  function stDrawScatter(a, pts, opt) {
    opt = opt || {};
    var b = stBox();
    var size = Math.min(b.x1 - b.x0, (b.y1 - b.y0) * (stNarrow() ? 0.98 : 0.94));
    var gx0 = b.x0 + ((b.x1 - b.x0) - size) * 0.5;
    var gy1 = b.y1;
    var gy0 = gy1 - size;
    var R = 3.0;
    var xOf = function (v) { return gx0 + (clamp(v, -R, R) + R) / (2 * R) * size; };
    var yOf = function (v) { return gy1 - (clamp(v, -R, R) + R) / (2 * R) * size; };
    var as = stAxisFs(), nf = stNumFs();
    var i;

    /* 枠と0の線 */
    var r = stCorr(pts);
    var xLab = opt.xLabel || (r < -0.25 ? '外気温' : '勉強時間');
    var yLab = opt.yLabel || (r < -0.25 ? 'コート売上' : 'テスト点数');
    stPoly([[gx0, gy1], [gx0 + size, gy1]], a * 0.85, { width: 1.3, seed: 401, jitter: 0.1 });
    stPoly([[gx0, gy1], [gx0, gy0]], a * 0.85, { width: 1.3, seed: 402, jitter: 0.1 });
    stPoly([[gx0, yOf(0)], [gx0 + size, yOf(0)]], a * 0.14, { width: 1, seed: 403, jitter: 0 });
    stPoly([[xOf(0), gy1], [xOf(0), gy0]], a * 0.14, { width: 1, seed: 404, jitter: 0 });
    stNote(xLab + ' →', gx0 + size / 2, gy1 + as * 1.3, a * 0.9, { size: as, maxWidth: size });
    text(yLab, gx0 - as * 0.6, gy0 + as * 0.6, {
      size: as, color: C.light, alpha: a * 0.9, align: 'right', maxWidth: W * 0.24
    });

    /* 全体の傾きの目安線（標準化した座標なので原点を通る） */
    var mx = 0, my = 0, sxx = 0, syy = 0;
    for (i = 0; i < pts.length; i++) { mx += pts[i][0]; my += pts[i][1]; }
    mx /= pts.length; my /= pts.length;
    for (i = 0; i < pts.length; i++) {
      sxx += (pts[i][0] - mx) * (pts[i][0] - mx);
      syy += (pts[i][1] - my) * (pts[i][1] - my);
    }
    var slope = 0;
    if (sxx > 1e-9) slope = r * Math.sqrt(syy / sxx);
    var lx0 = -R, lx1 = R;
    var lineA = opt.lineA == null ? 0.55 : opt.lineA;
    stPoly([[xOf(lx0), yOf(my + slope * (lx0 - mx))], [xOf(lx1), yOf(my + slope * (lx1 - mx))]],
      a * lineA, {
        color: C.verm, width: Math.max(1.5, 1.9 * fx()), seed: 410, jitter: 0.15
      });
    if (lineA > 0.2 && !stShort()) {
      text('全体の傾きの目安', gx0 + as * 0.6, gy1 - as * 0.9, {
        size: as, color: C.verm, alpha: a * 0.85, align: 'left', maxWidth: size * 0.6
      });
    }
    if (!stShort()) {
      text('1点＝1人分', gx0 + as * 0.6, gy0 + as * 0.95, {
        size: as, color: C.indigo, alpha: a * 0.9, weight: 700, align: 'left', maxWidth: size * 0.48
      });
    }

    /* 点 */
    for (i = 0; i < pts.length; i++) {
      var isOut = (i === ST_OUT_IDX && (opt.outT || 0) > 0.35);
      stDot(xOf(pts[i][0]), yOf(pts[i][1]), Math.max(2.2, 2.9 * fx()),
        isOut ? C.verm : C.ink, a * (isOut ? 1 : 0.85));
    }

    /* r の読み取り */
    var bx = Math.min(gx0 + size - nf * 0.5, b.x1 - nf * 1.2);
    var byy = gy0 + nf * 1.2;
    if (opt.showR > 0.01) {
      stChip(bx - nf * 0.4, byy, nf * 6.6, nf * 1.9, 'r = ' + stFmtR(r), {
        alpha: a * opt.showR, size: nf,
        color: Math.abs(r) >= 0.7 ? C.verm : C.ink,
        stroke: 'rgba(217,78,65,.45)'
      });
      stNote(stCorrLabel(r), bx - nf * 0.4, byy + nf * 1.5, a * opt.showR * 0.95, {
        size: as, maxWidth: size
      });
    }
    return { r: r, g: { x0: gx0, x1: gx0 + size, y0: gy0, y1: gy1 } };
  }

  function stDrawScatterStep(a) {
    var r = S.st2r;
    var sub = r < -0.25 ? '右肩下がりなら負の相関（例：外気温とコート売上）'
      : (r > 0.25 ? '右肩上がりなら正の相関（例：勉強時間とテスト点数）'
        : '点がバラバラなら無相関（赤い線は全体の傾きの目安）');
    stTop2(a, '散布図と相関係数', '散布図と相関係数', sub);
    var pts = stScatterPts(r, 0);
    stDrawScatter(a, pts, { showR: S.st2lab, lineA: 0.55 });
  }

  function stDrawOutlier(a) {
    stTop2(a, '外れた1点で、相関係数は変わる', '外れた1点で r は変わる', '点を確かめずに数字だけを信じてはいけません');
    var pts = stScatterPts(0.82, S.st2out);
    var o = stDrawScatter(a, pts, { showR: S.st2lab, lineA: 0.34, outT: S.st2out });
    if (S.st2out > 0.5) {
      stNote('1点が離れただけで r は ' + stFmtR(o.r) + ' へ', W / 2,
        o.g.y0 + stNumFs() * 2.4, a * clamp((S.st2out - 0.5) / 0.4, 0, 1), {
          size: stAxisFs(), color: C.verm, maxWidth: W * 0.9
        });
    }
  }

  function stDrawPlayC(a) {
    stTop2(a, '相関係数を動かしてみよう', 'r を動かしてみよう', 'スライダーで r を変えると、点のまとまりと傾きが変わります');
    var pts = stScatterPts(S.stcR, 0);
    stDrawScatter(a, pts, { showR: 1, lineA: 0.6 });
  }

  /* 擬似相関（気温 → アイス・水難事故） */
  function stDrawCausal(a) {
    stTop2(a, '相関はあっても、原因とは限らない', '相関は原因とは限らない', 'アイスと水難事故の裏には「気温」がありました');
    var b = stBox();
    var cx = W / 2;
    var yTop = b.y0 + (b.y1 - b.y0) * 0.16;
    var yBot = b.y0 + (b.y1 - b.y0) * 0.74;
    var dx = (b.x1 - b.x0) * 0.30;
    var nf = stNumFs(), as = stAxisFs();
    var pTop = [cx, yTop], pL = [cx - dx, yBot], pR = [cx + dx, yBot];

    function node(p, label, sub) {
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = '#FBF9F2';
      roundRectPath(p[0] - nf * 3.2, p[1] - nf * 1.5, nf * 6.4, nf * 3.0, Math.min(8, nf));
      ctx.fill();
      ctx.strokeStyle = 'rgba(34,34,34,.35)';
      ctx.lineWidth = Math.max(1, 1.2 * fx());
      ctx.stroke();
      ctx.restore();
      text(label, p[0], p[1] - nf * 0.3, {
        size: nf, alpha: a, weight: 700, maxWidth: nf * 6.0
      });
      if (sub) {
        text(sub, p[0], p[1] + nf * 0.95, {
          size: as, color: C.light, alpha: a * 0.9, maxWidth: nf * 6.0
        });
      }
    }
    node(pTop, '気温', '本当の原因');
    node(pL, 'アイス', '売上が増える');
    node(pR, '水難事故', '件数が増える');

    /* 下の2つは点線＋×（相関はあるが因果ではない） */
    stPoly([pL, pR], a * 0.55, {
      color: C.light, width: 1.4, dash: [6, 5], seed: 501, jitter: 0.1
    });
    var mx = cx, my = (pL[1] + pR[1]) / 2 + nf * 0.1;
    var xa = a * clamp(S.st2x, 0, 1);
    stPoly([[mx - nf * 0.7, my - nf * 0.7], [mx + nf * 0.7, my + nf * 0.7]], xa, {
      color: C.verm, width: Math.max(1.8, 2.4 * fx()), seed: 502, jitter: 0.1
    });
    stPoly([[mx + nf * 0.7, my - nf * 0.7], [mx - nf * 0.7, my + nf * 0.7]], xa, {
      color: C.verm, width: Math.max(1.8, 2.4 * fx()), seed: 503, jitter: 0.1
    });

    /* 上から両方へ朱の矢印 */
    var arrowA = a * clamp(S.st2arrow, 0, 1);
    if (arrowA > 0.01) {
      [[pL, -1], [pR, 1]].forEach(function (it) {
        var to = it[0];
        var s = [lerp(pTop[0], to[0], 0.16), lerp(pTop[1] + nf * 1.5, to[1] - nf * 1.5, 0.16)];
        var e2 = [lerp(pTop[0], to[0], 0.84), lerp(pTop[1] + nf * 1.5, to[1] - nf * 1.5, 0.84)];
        stPoly([s, e2], arrowA, {
          color: C.verm, width: Math.max(1.6, 2.0 * fx()), seed: 510 + it[1], jitter: 0.2
        });
        var ang = Math.atan2(e2[1] - s[1], e2[0] - s[0]);
        var al = Math.max(5, nf * 0.5);
        stPoly([e2, [e2[0] - Math.cos(ang - 0.45) * al, e2[1] - Math.sin(ang - 0.45) * al]], arrowA, {
          color: C.verm, width: 1.5, seed: 520 + it[1], jitter: 0
        });
        stPoly([e2, [e2[0] - Math.cos(ang + 0.45) * al, e2[1] - Math.sin(ang + 0.45) * al]], arrowA, {
          color: C.verm, width: 1.5, seed: 530 + it[1], jitter: 0
        });
      });
    }
    text('相関 ≠ 因果', cx, yBot + nf * 2.6, {
      size: stHeadFs() * 0.92, color: C.verm, alpha: a * clamp(S.st2arrow, 0, 1),
      weight: 700, maxWidth: W * 0.9
    });
  }

  /* ================================================================== */
  /* Scene 3：一部を調べて、全体を言い当てる                              */
  /* ================================================================== */

  var ST_P0 = 0.54;          /* 真の支持率（画面では見えない） */
  function stMargin(n) {
    return 1.96 * Math.sqrt(ST_P0 * (1 - ST_P0) / Math.max(1, n)) * 100;
  }
  function stShotoku(n) { return stMargin(n) <= (ST_P0 * 100 - 50) - 0.001; }

  /* 有権者の点群（12×8）と、無作為に選ばれた標本 */
  function stDrawPoll(a) {
    stTop2(a, '一部を調べて、全体を言い当てる', '一部から全体を言い当てる', '全員に聞かなくても、偏りなく選べば全体が見える');
    var b = stBox();
    var cols = 12, rows = 8;
    var gx0 = b.x0 + W * 0.02, gx1 = b.x1 - W * 0.02;
    var gy0 = b.y0 + H * 0.05, gy1 = b.y1 - H * 0.02;
    var cw = (gx1 - gx0) / cols, ch = (gy1 - gy0) / rows;
    var i, j, k = 0;
    for (j = 0; j < rows; j++) {
      for (i = 0; i < cols; i++) {
        var px = gx0 + (i + 0.5) * cw, py = gy0 + (j + 0.5) * ch;
        var appear = clamp((S.st3poll - (k / (cols * rows)) * 0.55) / 0.45, 0, 1);
        if (appear <= 0.01) { k++; continue; }
        var picked = (k % 7 === 2);
        var pk = picked ? clamp((S.st3pick - (k / (cols * rows)) * 0.9) / 0.1, 0, 1) : 0;
        stDot(px, py, Math.max(2.4, 3.2 * fx()), picked ? C.indigo : C.light,
          a * appear * (picked ? lerp(0.35, 1, pk) : 0.55));
        if (picked && pk > 0.6) {
          ctx.save();
          ctx.globalAlpha = a * (pk - 0.6) * 1.6;
          ctx.strokeStyle = C.indigo;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(px, py, Math.max(5.4, 7.2 * fx()), 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        k++;
      }
    }
    stNote('有権者ぜんぶ（点の数はイメージ）', W / 2, gy1 + stAxisFs() * 1.3, a * 0.85, {
      size: stAxisFs(), maxWidth: W * 0.9
    });
    if (S.st3pick > 0.4) {
      text('藍の点が標本（一部）', W / 2, gy0 - stAxisFs() * 0.6, {
        size: stAxisFs(), color: C.indigo, alpha: a * clamp((S.st3pick - 0.4) / 0.4, 0, 1),
        weight: 700, maxWidth: W * 0.9
      });
    }
  }

  /* 信頼区間の数直線（40〜66%） */
  function stCIDraw(a, n, opt) {
    opt = opt || {};
    var b = stBox();
    var narrow = stNarrow();
    var x0 = b.x0 + W * 0.035, x1 = b.x1 - W * 0.02;
    var yc = b.y0 + (b.y1 - b.y0) * 0.40;
    var min = 40, max = 66;
    var xOf = function (v) { return x0 + (clamp(v, min, max) - min) / (max - min) * (x1 - x0); };
    var as = stAxisFs(), nf = stNumFs();
    var E = stMargin(n);
    var lo = ST_P0 * 100 - E, hi = ST_P0 * 100 + E;
    var found = lo > 50;

    /* 軸 */
    stPoly([[x0, yc], [x1, yc]], a * 0.8, { width: 1.3, seed: 601, jitter: 0.1 });
    var ticks = [40, 45, 50, 55, 60, 65];
    for (var i = 0; i < ticks.length; i++) {
      stPoly([[xOf(ticks[i]), yc - 4], [xOf(ticks[i]), yc + 4]], a * 0.5, {
        width: 1, seed: 610 + i, jitter: 0
      });
      stNote(ticks[i] + '%', xOf(ticks[i]), yc + as * 1.35, a * 0.85, {
        size: as, maxWidth: W * 0.12
      });
    }
    /* 50%ライン（当落ライン） */
    stPoly([[xOf(50), yc - Math.max(20, H * 0.10)], [xOf(50), yc + Math.max(20, H * 0.10)]],
      a * 0.75, { color: C.ink, width: Math.max(1.3, 1.6 * fx()), dash: [5, 4], seed: 620, jitter: 0 });
    text('50%（過半数）', xOf(50), yc - Math.max(24, H * 0.12), {
      size: as, alpha: a * 0.9, weight: 700, maxWidth: W * 0.28
    });

    /* 誤差の帯 */
    var bandH = Math.max(18, H * 0.09);
    ctx.save();
    ctx.globalAlpha = a * 0.20;
    ctx.fillStyle = found ? 'rgba(217,78,65,0.95)' : 'rgba(43,91,132,0.85)';
    ctx.fillRect(xOf(lo), yc - bandH / 2, Math.max(2, xOf(hi) - xOf(lo)), bandH);
    ctx.restore();
    stPoly([[xOf(lo), yc - bandH / 2], [xOf(hi), yc - bandH / 2]], a * 0.9, {
      color: found ? C.verm : C.indigo, width: 1.4, seed: 630, jitter: 0.1
    });
    stPoly([[xOf(lo), yc + bandH / 2], [xOf(hi), yc + bandH / 2]], a * 0.9, {
      color: found ? C.verm : C.indigo, width: 1.4, seed: 631, jitter: 0.1
    });
    stPoly([[xOf(lo), yc - bandH / 2], [xOf(lo), yc + bandH / 2]], a * 0.9, {
      color: found ? C.verm : C.indigo, width: 1.2, seed: 632, jitter: 0
    });
    stPoly([[xOf(hi), yc - bandH / 2], [xOf(hi), yc + bandH / 2]], a * 0.9, {
      color: found ? C.verm : C.indigo, width: 1.2, seed: 633, jitter: 0
    });
    /* 標本の支持率（中央） */
    stDot(xOf(ST_P0 * 100), yc, Math.max(3.0, 3.8 * fx()), C.ink, a);
    if (xOf(ST_P0 * 100) < W) {
      text(stShotoku(n) ? '54.0%（当確）' : '54.0%', xOf(hi) + as * 0.5, yc - bandH * 0.95, {
        size: as, color: found ? C.verm : C.ink, alpha: a, align: 'left', maxWidth: W * 0.3
      });
    }

    /* 読み取り（日本語でスッキリ表示） */
    var fy = yc + bandH * 0.5 + (narrow ? nf * 1.9 : nf * 2.3);
    text('調査 ' + Math.round(n) + '人：調査結果 54.0% ± 誤差 ' + E.toFixed(1) + '%', W / 2, fy, {
      size: nf, alpha: a, weight: 700, maxWidth: W * 0.94
    });
    text('本当の支持率がありそうな幅：' + lo.toFixed(1) + '% 〜 ' + hi.toFixed(1) + '%', W / 2,
      fy + nf * 1.5, {
        size: nf, alpha: a, color: found ? C.verm : C.ink, weight: 700, maxWidth: W * 0.94
      });
    if (found) {
      stChip(W / 2, fy + nf * 3.1, nf * 5.2, nf * 1.9, '当確！', {
        alpha: a, size: nf, color: C.verm, stroke: 'rgba(217,78,65,.55)'
      });
    } else {
      stNote('50%をまたいでいるので、まだ当落は不明', W / 2, fy + nf * 3.1, a * 0.9, {
        size: as, maxWidth: W * 0.9
      });
    }
  }

  function stDrawCI(a) {
    stTop2(a, '人数が増えるほど、誤差の幅は狭くなる', '人数が増えると幅が狭くなる', '出口調査の信頼区間が、50%の右へ抜けていきます');
    stCIDraw(a, S.st3n);
  }

  /* 偏った集め方（駅前だけ）との比較 */
  function stDrawBias(a) {
    stTop2(a, '偏った集め方では、人数を増やしてもずれる', '偏ると人数を増やしてもずれる',
      '人数を増やして帯が細くなっても、真の54%から外れたままです');
    var b = stBox();
    var as = stAxisFs(), nf = stNumFs();
    var x0 = b.x0 + W * 0.10, x1 = b.x1 - W * 0.04;
    var min = 40, max = 70;
    var xOf = function (v) { return x0 + (clamp(v, min, max) - min) / (max - min) * (x1 - x0); };
    var nBias = S.st3biasN || 100;
    var eBias = stMargin(nBias);
    var rows = [
      { y: b.y0 + (b.y1 - b.y0) * 0.32, label: '無作為に選ぶ', center: 54, e: eBias, color: C.indigo },
      { y: b.y0 + (b.y1 - b.y0) * 0.62, label: '駅前だけで聞く', center: 60.5, e: eBias, color: C.verm }
    ];
    var i;
    var ap = a * clamp(S.st3bias, 0, 1);
    text('調査人数：' + Math.round(nBias) + '人（誤差 ±' + eBias.toFixed(1) + '%）', W / 2,
      b.y0 + (b.y1 - b.y0) * 0.04, {
        size: nf, color: C.ink, alpha: ap, weight: 700, maxWidth: W * 0.9
      });
    for (i = 0; i < rows.length; i++) {
      var r = rows[i];
      var lo = r.center - r.e, hi = r.center + r.e;
      stPoly([[x0, r.y], [x1, r.y]], ap * 0.35, { width: 1, seed: 640 + i, jitter: 0 });
      ctx.save();
      ctx.globalAlpha = ap * 0.18;
      ctx.fillStyle = i === 0 ? 'rgba(43,91,132,0.9)' : 'rgba(217,78,65,0.9)';
      ctx.fillRect(xOf(lo), r.y - Math.max(9, H * 0.035), Math.max(2, xOf(hi) - xOf(lo)), Math.max(18, H * 0.07));
      ctx.restore();
      stPoly([[xOf(lo), r.y], [xOf(hi), r.y]], ap, {
        color: r.color, width: Math.max(1.8, 2.2 * fx()), seed: 650 + i, jitter: 0.1
      });
      stDot(xOf(r.center), r.y, Math.max(2.8, 3.4 * fx()), r.color, ap);
      text(r.label, stNarrow() ? b.x0 + 2 : x0 - as * 0.5,
        r.y - (stNarrow() ? Math.max(18, H * 0.09) : 0), {
          size: as, color: r.color, alpha: ap,
          align: stNarrow() ? 'left' : 'right', weight: 700,
          maxWidth: stNarrow() ? W * 0.52 : W * 0.24
        });
      text(r.center.toFixed(1) + '%', xOf(r.center), r.y - Math.max(13, H * 0.05), {
        size: nf, color: r.color, alpha: ap, weight: 700, maxWidth: W * 0.2
      });
    }
    /* 真の支持率 54% の線 */
    stPoly([[xOf(54), b.y0 + (b.y1 - b.y0) * 0.20], [xOf(54), b.y0 + (b.y1 - b.y0) * 0.74]],
      ap * 0.7, {
        color: C.ink, width: 1.3, dash: [5, 4], seed: 660, jitter: 0
      });
    text('真の支持率 54%', xOf(54), b.y0 + (b.y1 - b.y0) * 0.16, {
      size: as, alpha: ap, maxWidth: W * 0.34
    });
    stNote('人数が増えて帯が細くなっても、偏りによる「ずれ」は消えない', W / 2, b.y1 - as * 0.8,
      ap, { size: as, color: C.verm, maxWidth: W * 0.94 });
  }

  function stDrawPlayS(a) {
    stTop2(a, '調査する人数を動かしてみよう', '人数を動かしてみよう',
      '人数を4倍にすると、誤差の幅はちょうど半分に縮みます');
    stCIDraw(a, S.stsN);
  }

  /* ================================================================== */
  /* Scene 4：それは「偶然」か「本当の効果」か                            */
  /* ================================================================== */
  var ST_MU = 50, ST_SIG = 5;
  var ST_CRIT = ST_MU + 1.6448536 * ST_SIG;     /* 片側5%の境目（≈58.2人） */

  function stZ(x) { return (x - ST_MU) / ST_SIG; }
  function stPValue(x) { return 0.5 * (1 - erf(stZ(x) / Math.SQRT2)); }

  /* Scene 4 共通：比較実験の問題条件バッジを上部に常設（狭幅含む） */
  function st4CondBadge(a) {
    var n = stNarrow(), sh = stShort();
    var as = stAxisFs();
    var txt = '条件：新旧2つの勉強法を100人で比較（差なし五分五分＝平均50人）';
    var yHead = Math.max(14, H * 0.078);
    var cy = sh ? (yHead + stHeadFs() * 0.5 + 11) : (yHead + stHeadFs() * 1.2 + as * 2.2);
    var bw = n ? W * 0.94 : Math.min(W * 0.88, 660);
    var bh = sh ? 18 : Math.max(24, as * 1.95);
    stChip(W / 2, cy, bw, bh, txt, {
      alpha: a * 0.96, size: n ? as : Math.max(11, as * 0.96),
      color: C.indigo, stroke: 'rgba(43,91,132,.38)', fill: '#FBF9F2'
    });
  }

  function stBellGeo() {
    var b = stBox();
    var x0 = b.x0 + W * 0.02;
    var x1 = b.x1 - W * 0.01;
    var yTop = b.y0 + H * (stShort() ? 0.090 : 0.055);
    var hf = stNarrow() ? 0.50 : 0.64;
    var yBase = yTop + (b.y1 - yTop) * hf;
    var vmin = 33, vmax = 70;
    return {
      x0: x0, x1: x1, yt: yTop, yb: yBase, vmin: vmin, vmax: vmax,
      xOf: function (v) { return x0 + (clamp(v, vmin, vmax) - vmin) / (vmax - vmin) * (x1 - x0); },
      yOf: function (v) {
        var d = Math.exp(-0.5 * Math.pow((v - ST_MU) / ST_SIG, 2));
        return yBase - d * (yBase - yTop);
      }
    };
  }

  /* 釣鐘の塗り（from 〜 vmax） */
  function stBellTail(a, g, from, color, alpha) {
    if (alpha <= 0.01) return;
    var pts = [], i, n = 48;
    pts.push([g.xOf(from), g.yb]);
    for (i = 0; i <= n; i++) {
      var v = lerp(from, g.vmax, i / n);
      pts.push([g.xOf(v), g.yOf(v)]);
    }
    pts.push([g.xOf(g.vmax), g.yb]);
    ctx.save();
    ctx.globalAlpha = alpha * 0.30;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    ctx.fill();
    /* ハッチ */
    ctx.clip();
    ctx.globalAlpha = alpha * 0.55;
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    var gx0 = g.xOf(from) - 20, gx1 = g.x1 + 10;
    var gy0 = g.yt - 10, gy1 = g.yb + 4;
    var step = Math.max(7, 9 * fx());
    for (var d = gx0 - (gy1 - gy0); d < gx1; d += step) {
      ctx.beginPath();
      ctx.moveTo(d, gy1);
      ctx.lineTo(d + (gy1 - gy0), gy0);
      ctx.stroke();
    }
    ctx.restore();
  }
  /* 左側の裾 */
  function stBellTailLeft(a, g, to, color, alpha) {
    if (alpha <= 0.01) return;
    var pts = [], i, n = 48;
    for (i = 0; i <= n; i++) {
      var v = lerp(g.vmin, to, i / n);
      pts.push([g.xOf(v), g.yOf(v)]);
    }
    ctx.save();
    ctx.globalAlpha = alpha * 0.30;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(g.xOf(g.vmin), g.yb);
    for (i = 0; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.lineTo(g.xOf(to), g.yb);
    ctx.closePath();
    ctx.fill();
    ctx.clip();
    ctx.globalAlpha = alpha * 0.55;
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    var gy0 = g.yt - 10, gy1 = g.yb + 4;
    var step = Math.max(7, 9 * fx());
    for (var d = g.xOf(g.vmin) - (gy1 - gy0); d < g.xOf(to) + 10; d += step) {
      ctx.beginPath();
      ctx.moveTo(d, gy1);
      ctx.lineTo(d + (gy1 - gy0), gy0);
      ctx.stroke();
    }
    ctx.restore();
  }

  function stDrawBellBase(a, g) {
    var pts = [], i, n = 96, as = stAxisFs();
    for (i = 0; i <= n; i++) {
      var v = lerp(g.vmin, g.vmax, i / n);
      pts.push([g.xOf(v), g.yOf(v)]);
    }
    /* 横軸と縦軸（縦軸＝起きやすさ（確率）） */
    stPoly([[g.x0, g.yb], [g.x1, g.yb]], a * 0.85, { width: 1.4, seed: 701, jitter: 0.1 });
    stPoly([[g.x0, g.yb], [g.x0, g.yt]], a * 0.65, { width: 1.2, seed: 703, jitter: 0.1 });
    text('起きやすさ（確率）', g.x0 + as * 0.4, g.yt - as * 0.45, {
      size: as, color: C.light, alpha: a * 0.88, align: 'left', maxWidth: W * 0.36
    });
    stPoly(pts, a, { width: Math.max(1.8, 2.2 * fx()), seed: 702, jitter: 0.15 });
    var ticks = [40, 50, 60, 70];
    for (i = 0; i < ticks.length; i++) {
      stPoly([[g.xOf(ticks[i]), g.yb], [g.xOf(ticks[i]), g.yb + 4]], a * 0.5, {
        width: 1, seed: 710 + i, jitter: 0
      });
      stNote(String(ticks[i]), g.xOf(ticks[i]), g.yb + as * 1.3, a * 0.85, {
        size: as, maxWidth: W * 0.14
      });
    }
    if (!stNarrow()) {
      text('100人中「新しい方が良い」と答えた人数', W / 2, g.yb + as * 2.9, {
        size: as, alpha: a * 0.82, maxWidth: W * 0.86
      });
    }
    /* 平均の線 */
    stPoly([[g.xOf(ST_MU), g.yb], [g.xOf(ST_MU), g.yOf(ST_MU) - 6]], a * 0.45, {
      color: C.light, width: 1.2, dash: [4, 4], seed: 720, jitter: 0
    });
  }

  function stDrawTest(a) {
    stTop2(a, '新旧の比較（差がなければ50人前後）', '新旧の比較（差なし＝50人）',
      '五分五分で偶然増える確率が5%未満になる境目 ＝ 59人以上');
    var g = stBellGeo();
    stDrawBellBase(a, g);
    var t5 = a * clamp(S.st4t5, 0, 1);
    stBellTail(a, g, ST_CRIT, C.verm, t5);
    stPoly([[g.xOf(ST_CRIT), g.yb], [g.xOf(ST_CRIT), g.yOf(ST_CRIT) - 4]], t5, {
      color: C.verm, width: 1.6, seed: 730, jitter: 0
    });
    var as = stAxisFs(), nf = stNumFs();
    text('右端5%（59人以上）', g.xOf(ST_CRIT) + as * 0.4, g.yt + nf * 0.4, {
      size: as, color: C.verm, alpha: t5, align: 'left', weight: 700, maxWidth: W * 0.34
    });
    text('差なし（五分五分）なら平均50人', g.x0 + as * 0.4, g.yt + nf * 1.35, {
      size: as, color: C.light, alpha: a * 0.9, align: 'left', maxWidth: W * 0.42
    });
    stNote('全く差がなくても、100回に5回は偶然59人以上になる', W / 2, g.yb + as * 4.6, t5 * 0.95, {
      size: as, maxWidth: W * 0.94
    });
  }

  function stDrawPValue(a) {
    stTop2(a, '偶然62人以上になる確率 ＝ たった0.8%（5%未満）', '偶然62人以上はたった0.8%',
      'めったに起きない結果なので「偶然とは言いにくい」と判断します');
    var g = stBellGeo();
    stDrawBellBase(a, g);
    var x = 62;
    var as = stAxisFs(), nf = stNumFs();
    var p = stPValue(x);
    var ta = a * clamp(S.st4pv, 0, 1);
    stBellTail(a, g, x, C.verm, ta);
    stPoly([[g.xOf(x), g.yb], [g.xOf(x), g.yt + nf * 0.6]], ta, {
      color: C.verm, width: Math.max(1.8, 2.4 * fx()), seed: 740, jitter: 0.1
    });
    text('結果 62人', g.xOf(x), g.yt + nf * 0.35, {
      size: nf, color: C.verm, alpha: ta, weight: 700, maxWidth: W * 0.3
    });
    var y = g.yb + as * 4.4;
    text('偶然62人以上になる確率 ＝ たった' + (p * 100).toFixed(1) + '%（5%未満）', W / 2, y, {
      size: nf, color: C.verm, alpha: ta, weight: 700, maxWidth: W * 0.94
    });
    stNote('めったに起きない ＝ 偶然とは言いにくい（効果ありと判断）', W / 2, y + as * 1.8,
      ta * 0.95, { size: as, maxWidth: W * 0.94 });
  }

  function stDrawAlpha(a) {
    stTop2(a, '5%の基準（59人以上）には、誤りがつきまとう', '5%の基準と、その誤り',
      '全く効果がなくても、100回に5回は偶然59人以上になります');
    var g = stBellGeo();
    stDrawBellBase(a, g);
    var as = stAxisFs(), nf = stNumFs();
    var al = a * clamp(S.st4al, 0, 1);
    /* 片側5%（59人以上）で Scene 4 全体と完全統一 */
    stBellTail(a, g, ST_CRIT, C.verm, al);
    stPoly([[g.xOf(ST_CRIT), g.yb], [g.xOf(ST_CRIT), g.yOf(ST_CRIT) - 4]],
      al, { color: C.verm, width: 1.6, seed: 751, jitter: 0 });
    text('右端5%（59人以上）', g.xOf(ST_CRIT) + as * 0.4, g.yt + nf * 0.4, {
      size: nf, color: C.verm, alpha: al, weight: 700, align: 'left', maxWidth: W * 0.38
    });
    stNote('59人以上になる確率は、効果なしでも 5%（100回に5回）', W / 2, g.yb + as * 4.4, al * 0.95, {
      size: as, maxWidth: W * 0.94
    });
    stNote('本当は効果がなくても、偶然「効果あり」と出てしまうことがある', W / 2, g.yb + as * 6.0, al * 0.95, {
      size: as, color: C.verm, maxWidth: W * 0.94
    });
  }

  function stDrawPlayT(a) {
    stTop2(a, '赤い線を動かして、5%の境目（59人）を探そう', '赤い線を動かして境目を探す',
      '偶然の確率が5%未満になると「偶然とは言いにくい」');
    var g = stBellGeo();
    stDrawBellBase(a, g);
    var x = clamp(S.sttX, 35, 70);
    var p = stPValue(x);
    var sig = p < 0.05;
    var as = stAxisFs(), nf = stNumFs();
    var ta = a * 0.95;
    stBellTail(a, g, x, C.verm, ta * (sig ? 1 : 0.7));
    stPoly([[g.xOf(x), g.yb], [g.xOf(x), g.yt + nf * 0.5]], a, {
      color: C.verm, width: Math.max(2.0, 2.6 * fx()), seed: 760, jitter: 0.1
    });
    /* つまみ（ドラッグできることを示す） */
    stDot(g.xOf(x), g.yb, Math.max(4.2, 5.4 * fx()), C.verm, a);
    text(Math.round(x) + '人', g.xOf(x), g.yt + nf * 0.35, {
      size: nf, color: C.verm, alpha: a, weight: 700, maxWidth: W * 0.25
    });
    var y = g.yb + (stNarrow() ? as * 3.4 : as * 5.2);
    var pctStr = p * 100 < 0.1 ? '0.1%未満' : (p * 100).toFixed(1) + '%';
    text('偶然の確率 ' + pctStr, W / 2 - W * 0.16, y, {
      size: nf, alpha: a, weight: 700, maxWidth: W * 0.36
    });
    stChip(W / 2 + W * 0.17, y, nf * 10.8, nf * 1.9, sig ? '偶然とは言いにくい' : '偶然の範囲', {
      alpha: a, size: nf, color: sig ? C.verm : C.ink,
      stroke: sig ? 'rgba(217,78,65,.55)' : 'rgba(34,34,34,.28)'
    });
    stNote('59人以上で偶然の確率が 5% を下回る', W / 2, y + (stNarrow() ? nf * 1.5 : nf * 1.7), a * 0.9, {
      size: as, maxWidth: W * 0.9
    });
  }

  /* ================================================================== */
  /* Scene 5：工場の安全と、医療・社会を支える統計                        */
  /* ================================================================== */
  var ST_QC_MU = 100, ST_QC_SIG = 0.5;
  var ST_QC = (function () {
    var out = [], i;
    for (i = 0; i < 26; i++) {
      var v = ST_QC_MU + ST_QC_SIG * stGauss(i, 1301);
      if (i === 19) v = ST_QC_MU + 4.1 * ST_QC_SIG;   /* 異常点 */
      out.push(v);
    }
    return out;
  }());

  function stDrawQC(a) {
    stTop2(a, '標準偏差の3倍を超えた瞬間に、異常を見つける', '普段の枠を超えたら異常',
      '普段の99.7%が収まる枠（標準偏差の3倍）から外れたら即座に警告');
    var b = stBox();
    var x0 = b.x0 + W * 0.085, x1 = b.x1 - W * 0.02;
    var yt = b.y0 + H * 0.05, yb = b.y1 - H * 0.02;
    var as = stAxisFs(), nf = stNumFs();
    var vmin = ST_QC_MU - 5 * ST_QC_SIG, vmax = ST_QC_MU + 5 * ST_QC_SIG;
    var yOf = function (v) { return yb - (clamp(v, vmin, vmax) - vmin) / (vmax - vmin) * (yb - yt); };
    var xOf = function (i) { return x0 + (i / (ST_QC.length - 1)) * (x1 - x0); };
    var n = clamp(Math.floor(S.st5n), 2, ST_QC.length);

    /* 管理限界の帯（99.7%が収まる普段のブレの枠） */
    var up = ST_QC_MU + 3 * ST_QC_SIG, lo = ST_QC_MU - 3 * ST_QC_SIG;
    ctx.save();
    ctx.globalAlpha = a * 0.10;
    ctx.fillStyle = 'rgba(43,91,132,0.9)';
    ctx.fillRect(x0, yOf(up), x1 - x0, yOf(lo) - yOf(up));
    ctx.restore();
    stPoly([[x0, yOf(up)], [x1, yOf(up)]], a * 0.75, {
      color: C.indigo, width: 1.3, dash: [6, 4], seed: 801, jitter: 0.05
    });
    stPoly([[x0, yOf(lo)], [x1, yOf(lo)]], a * 0.75, {
      color: C.indigo, width: 1.3, dash: [6, 4], seed: 802, jitter: 0.05
    });
    stPoly([[x0, yOf(ST_QC_MU)], [x1, yOf(ST_QC_MU)]], a * 0.5, {
      width: 1.2, seed: 803, jitter: 0
    });
    text('上限', x0 - as * 0.4, yOf(up), { size: as, color: C.indigo, alpha: a, align: 'right', maxWidth: W * 0.14 });
    text('目標サイズ', x0 - as * 0.4, yOf(ST_QC_MU), { size: as, alpha: a * 0.85, align: 'right', maxWidth: W * 0.16 });
    text('下限', x0 - as * 0.4, yOf(lo), { size: as, color: C.indigo, alpha: a, align: 'right', maxWidth: W * 0.14 });
    text('普段の99.7%が収まる枠（標準偏差の3倍）', x0 + as * 0.5, yOf(up) + as * 1.1, {
      size: as, color: C.indigo, alpha: a * 0.88, align: 'left', maxWidth: (x1 - x0) * 0.8
    });

    /* 折れ線 */
    var pts = [], i;
    for (i = 0; i < n; i++) pts.push([xOf(i), yOf(ST_QC[i])]);
    stPoly(pts, a, { width: Math.max(1.6, 2.0 * fx()), seed: 810, jitter: 0.2 });
    for (i = 0; i < n; i++) {
      var isBad = (i === 19);
      stDot(xOf(i), yOf(ST_QC[i]), Math.max(2.2, 2.9 * fx()), isBad ? C.verm : C.ink, a * (isBad ? 1 : 0.8));
    }

    /* 警告 */
    var wa = a * clamp(S.st5warn, 0, 1);
    if (wa > 0.01) {
      stPoly([[xOf(19), yOf(up)], [xOf(19), yOf(ST_QC[19])]], wa, {
        color: C.verm, width: 1.2, dash: [3, 4], seed: 820, jitter: 0
      });
      stChip(Math.min(W - nf * 4.4, xOf(19) + nf * 1.6), yOf(ST_QC[19]) - nf * 1.1,
        stNarrow() ? nf * 5.6 : nf * 8.2, nf * 1.9, '異常のサイン！', {
          alpha: wa, size: nf, color: C.verm, stroke: 'rgba(217,78,65,.55)'
        });
    }
    text('時間 →', x1, yb + as * 1.4, { size: as, alpha: a * 0.8, align: 'right', maxWidth: W * 0.2 });
    stNote('完全に不良品になる前に、普段のブレの枠から外れたズレを早く見つけられる', W / 2, b.y1 - as * 0.7, a * 0.92, {
      size: as, maxWidth: W * 0.94
    });
  }

  function stDrawMed(a) {
    stTop2(a, '治験やA/Bテストも、統計が支える', '治験・A/Bテストも統計',
      '偽薬（プラセボ）と新薬の2つの分布を比べ、差が偶然かを検定します');
    var b = stBox();
    var as = stAxisFs(), nf = stNumFs();
    var x0 = b.x0 + W * 0.06, x1 = b.x1 - W * 0.02;
    var yt = b.y0 + H * 0.09, yb = b.y1 - Math.max(as * 4.6, H * 0.12);
    var vmin = 20, vmax = 80;
    var xOf = function (v) { return x0 + (clamp(v, vmin, vmax) - vmin) / (vmax - vmin) * (x1 - x0); };
    function curve(mu, sig, color, alpha) {
      var pts = [], i, n = 80;
      for (i = 0; i <= n; i++) {
        var v = lerp(vmin, vmax, i / n);
        var d = Math.exp(-0.5 * Math.pow((v - mu) / sig, 2));
        pts.push([xOf(v), yb - d * (yb - yt)]);
      }
      stPoly([[x0, yb], [x1, yb]], a * 0.5 * alpha, { width: 1.1, seed: 830, jitter: 0 });
      stPoly(pts, a * alpha, { color: color, width: Math.max(1.7, 2.0 * fx()), seed: 831, jitter: 0.12 });
      stPoly([[xOf(mu), yb], [xOf(mu), yb - (yb - yt) - 6]], a * alpha * 0.55, {
        color: color, width: 1.2, dash: [4, 4], seed: 832, jitter: 0
      });
      text(mu + '点', xOf(mu), yb + as * 1.25, {
        size: as, color: color, alpha: a * alpha, maxWidth: W * 0.16
      });
    }
    var pa = clamp(S.st5med, 0, 1);
    curve(42, 7, C.light, pa);
    curve(54, 7, C.verm, pa);
    text('偽薬（プラセボ）群', xOf(42) - as * 0.5, yt - as * 1.4, {
      size: as, color: C.light, alpha: a * pa, align: 'right', maxWidth: W * 0.42
    });
    text('新薬を飲んだ群', xOf(54) + as * 0.5, yt - as * 1.4, {
      size: as, color: C.verm, alpha: a * pa, align: 'left', weight: 700, maxWidth: W * 0.36
    });
    /* 2つの山の差（+12点）を矢印で明示 */
    var yArr = yt + (yb - yt) * 0.14;
    var ax0 = xOf(42) + 3, ax1 = xOf(54) - 3;
    if (ax1 > ax0 + 8 && pa > 0.05) {
      stPoly([[ax0, yArr], [ax1, yArr]], a * pa * 0.95, {
        color: C.verm, width: Math.max(1.6, 2.0 * fx()), seed: 836, jitter: 0.08
      });
      var ah = Math.max(4.5, as * 0.45);
      stPoly([[ax1 - ah, yArr - ah * 0.7], [ax1, yArr], [ax1 - ah, yArr + ah * 0.7]], a * pa * 0.95, {
        color: C.verm, width: Math.max(1.5, 1.8 * fx()), seed: 837, jitter: 0
      });
      text('差 +12点', (ax0 + ax1) / 2, yArr - as * 0.95, {
        size: as, color: C.verm, alpha: a * pa, weight: 700, maxWidth: W * 0.3
      });
    }
    var ca = a * clamp(S.st5check, 0, 1);
    if (ca > 0.01) {
      var cx = W / 2, cy = yb - (yb - yt) * 0.36;
      stPoly([[cx - nf * 0.7, cy], [cx - nf * 0.15, cy + nf * 0.6], [cx + nf * 0.9, cy - nf * 0.8]],
        ca, { color: C.verm, width: Math.max(2.0, 2.6 * fx()), seed: 840, jitter: 0.1 });
      text('差は偶然ではない', cx, cy - nf * 1.35, {
        size: nf, color: C.verm, alpha: ca, weight: 700, maxWidth: W * 0.7
      });
    }
    /* 横軸ラベル */
    text('症状の改善スコア（点）', (x0 + x1) / 2, yb + as * 2.55, {
      size: as, color: C.ink, alpha: a * pa * 0.9, weight: 700, maxWidth: W * 0.8
    });
    stNote('思い込みを取り除き、確かな根拠を支える', W / 2, yb + as * 4.05, a * pa, {
      size: as, maxWidth: W * 0.94
    });
  }

  /* ================================================================== */
  /* Scene 6：データから確かな根拠を読み取る（汎用エンジン＋独自データ）   */
  /* ================================================================== */
  /* 点灯時刻は MP3 の無音区間を実測して同期（voiceAt 0.3s 加算済み） */
  var ST6_RECAP_T = [300, 2320, 4100, 6200, 8240, 10300];
  var ST6_K1_T = [4840, 9840, 15740];
  var ST6_K2_T = [300, 5520];
  var ST6_EX_T = [
    4100, 4920, 5990, 6930, 8140, 9260, 10390, 11370, 12280, 13260, 14470, 15550,
    16730, 17840, 18830, 19880, 21010, 22010, 23060, 24040, 25030, 26190, 27300, 28370
  ];
  var ST6_EX_LABELS = [
    '偏差値', '所得分布', '成績分析', 'スポーツ', '顧客分析', '売上予測',
    '出口調査', '視聴率', '世論調査', '新薬治験', 'ABテスト', '品質管理',
    '抜取検査', '異常検知', '医療統計', '疫学調査', '気候統計', '経済指標',
    '物価指数', '保険査定', '与信審査', '推薦AI', '教育評価', '政策検証'
  ];

  /* --- recap の6アイコン（箱ひげ・散布図・信頼バー・検定分布・管理図・薬） */
  function st6RecapIcon(kind, c, x, y, s) {
    var i, a, r;
    if (kind === 0) {
      /* 箱ひげ図 */
      c.beginPath();
      c.moveTo(x - s * 0.95, y);
      c.lineTo(x - s * 0.56, y);
      c.moveTo(x + s * 0.52, y);
      c.lineTo(x + s * 0.95, y);
      c.stroke();
      c.strokeRect(x - s * 0.56, y - s * 0.38, s * 1.08, s * 0.76);
      c.beginPath();
      c.moveTo(x - s * 0.06, y - s * 0.38);
      c.lineTo(x - s * 0.06, y + s * 0.38);
      c.moveTo(x - s * 0.95, y - s * 0.22);
      c.lineTo(x - s * 0.95, y + s * 0.22);
      c.moveTo(x + s * 0.95, y - s * 0.22);
      c.lineTo(x + s * 0.95, y + s * 0.22);
      c.stroke();
    } else if (kind === 1) {
      /* 散布図 */
      c.beginPath();
      c.moveTo(x - s * 0.9, y - s * 0.85);
      c.lineTo(x - s * 0.9, y + s * 0.85);
      c.lineTo(x + s * 0.9, y + s * 0.85);
      c.stroke();
      for (i = 0; i < 5; i++) {
        a = x - s * 0.62 + i * s * 0.30;
        r = y + s * 0.5 - i * s * 0.30;
        c.beginPath();
        c.arc(a, r, s * 0.10, 0, Math.PI * 2);
        c.fill();
      }
      c.beginPath();
      c.moveTo(x - s * 0.75, y + s * 0.72);
      c.lineTo(x + s * 0.78, y - s * 0.62);
      c.stroke();
    } else if (kind === 2) {
      /* 信頼バー */
      c.beginPath();
      c.moveTo(x - s * 0.92, y);
      c.lineTo(x + s * 0.92, y);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.62, y - s * 0.36);
      c.lineTo(x + s * 0.20, y - s * 0.36);
      c.moveTo(x - s * 0.62, y + s * 0.36);
      c.lineTo(x + s * 0.20, y + s * 0.36);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.62, y - s * 0.36);
      c.lineTo(x - s * 0.62, y + s * 0.36);
      c.moveTo(x + s * 0.20, y - s * 0.36);
      c.lineTo(x + s * 0.20, y + s * 0.36);
      c.stroke();
      c.beginPath();
      c.arc(x - s * 0.21, y, s * 0.11, 0, Math.PI * 2);
      c.fill();
    } else if (kind === 3) {
      /* 釣鐘と右端 */
      c.beginPath();
      for (i = 0; i <= 24; i++) {
        var u = -1 + i / 12;
        var px = x + u * s * 0.86;
        var py = y + s * 0.6 - Math.exp(-u * u * 3.4) * s * 1.1;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke();
      c.beginPath();
      c.moveTo(x + s * 0.86, y + s * 0.6);
      c.lineTo(x + s * 0.38, y + s * 0.6);
      for (i = 0; i <= 8; i++) {
        var u2 = 0.42 + i / 8 * 0.44;
        var py2 = y + s * 0.6 - Math.exp(-u2 * u2 * 3.4) * s * 1.1;
        c.lineTo(x + u2 * s * 0.86, py2);
      }
      c.closePath();
      c.fill();
    } else if (kind === 4) {
      /* 管理図 */
      c.beginPath();
      c.moveTo(x - s * 0.92, y - s * 0.62);
      c.lineTo(x + s * 0.92, y - s * 0.62);
      c.moveTo(x - s * 0.92, y + s * 0.62);
      c.lineTo(x + s * 0.92, y + s * 0.62);
      c.stroke();
      c.beginPath();
      for (i = 0; i <= 6; i++) {
        var lx = x - s * 0.88 + i * s * 0.30;
        var ly = (i === 5) ? y - s * 0.86 : y + Math.sin(i * 1.7) * s * 0.26;
        if (i === 0) c.moveTo(lx, ly); else c.lineTo(lx, ly);
      }
      c.stroke();
      c.beginPath();
      c.arc(x - s * 0.88 + 5 * s * 0.30, y - s * 0.86, s * 0.14, 0, Math.PI * 2);
      c.fill();
    } else {
      /* カプセル */
      c.save();
      c.translate(x, y);
      c.rotate(-0.7);
      c.beginPath();
      c.moveTo(-s * 0.82, -s * 0.34);
      c.arc(-s * 0.40, 0, s * 0.34, Math.PI * 0.5, Math.PI * 1.5);
      c.lineTo(s * 0.40, -s * 0.34);
      c.arc(s * 0.40, 0, s * 0.34, Math.PI * 1.5, Math.PI * 0.5);
      c.closePath();
      c.stroke();
      c.beginPath();
      c.moveTo(0, -s * 0.34);
      c.lineTo(0, s * 0.34);
      c.stroke();
      c.restore();
    }
  }

  /* --- 型カード5枚のアイコン ------------------------------------------ */
  function st6TypeGlyph(kind, c, x, y, s) {
    var i;
    if (kind === 0) {
      /* 箱ひげ＋中央値マーク */
      c.beginPath();
      c.moveTo(x - s * 0.94, y);
      c.lineTo(x - s * 0.48, y);
      c.moveTo(x + s * 0.48, y);
      c.lineTo(x + s * 0.94, y);
      c.stroke();
      c.strokeRect(x - s * 0.48, y - s * 0.42, s * 0.96, s * 0.84);
      c.beginPath();
      c.moveTo(x, y - s * 0.62);
      c.lineTo(x, y + s * 0.62);
      c.stroke();
    } else if (kind === 1) {
      /* 散布図の点群と直線 */
      for (i = 0; i < 6; i++) {
        var px = x - s * 0.62 + i * s * 0.24;
        var py = y + s * 0.5 - i * s * 0.19 + (i % 2 ? s * 0.12 : -s * 0.08);
        c.beginPath();
        c.arc(px, py, s * 0.09, 0, Math.PI * 2);
        c.fill();
      }
      c.beginPath();
      c.moveTo(x - s * 0.72, y + s * 0.72);
      c.lineTo(x + s * 0.72, y - s * 0.66);
      c.stroke();
    } else if (kind === 2) {
      /* 標本点と誤差幅の横バー */
      for (i = 0; i < 3; i++) {
        c.beginPath();
        c.arc(x - s * 0.55 + i * s * 0.55, y - s * 0.42, s * 0.10, 0, Math.PI * 2);
        c.fill();
      }
      c.beginPath();
      c.moveTo(x - s * 0.66, y + s * 0.34);
      c.lineTo(x + s * 0.66, y + s * 0.34);
      c.moveTo(x - s * 0.66, y + s * 0.34);
      c.lineTo(x - s * 0.66, y + s * 0.08);
      c.moveTo(x + s * 0.66, y + s * 0.34);
      c.lineTo(x + s * 0.66, y + s * 0.08);
      c.stroke();
      c.beginPath();
      c.arc(x, y + s * 0.34, s * 0.11, 0, Math.PI * 2);
      c.fill();
    } else if (kind === 3) {
      /* 釣鐘と右端5%の塗り */
      c.beginPath();
      for (i = 0; i <= 24; i++) {
        var u = -1 + i / 12;
        var qx = x + u * s * 0.88;
        var qy = y + s * 0.62 - Math.exp(-u * u * 3.2) * s * 1.12;
        if (i === 0) c.moveTo(qx, qy); else c.lineTo(qx, qy);
      }
      c.stroke();
      c.beginPath();
      c.moveTo(x + s * 0.88, y + s * 0.62);
      c.lineTo(x + s * 0.46, y + s * 0.62);
      c.stroke();
    } else {
      /* 管理限界線を超える折れ線 */
      c.beginPath();
      c.moveTo(x - s * 0.9, y - s * 0.56);
      c.lineTo(x + s * 0.9, y - s * 0.56);
      c.moveTo(x - s * 0.9, y + s * 0.56);
      c.lineTo(x + s * 0.9, y + s * 0.56);
      c.stroke();
      c.beginPath();
      for (i = 0; i <= 5; i++) {
        var mx = x - s * 0.86 + i * s * 0.42;
        var my = (i === 4) ? y - s * 0.84 : y + Math.sin(i * 1.9) * s * 0.24;
        if (i === 0) c.moveTo(mx, my); else c.lineTo(mx, my);
      }
      c.stroke();
      c.beginPath();
      c.arc(x - s * 0.86 + 4 * s * 0.42, y - s * 0.84, s * 0.13, 0, Math.PI * 2);
      c.fill();
    }
  }

  /* --- 24事例のアイコン ---------------------------------------------- */
  function st6ExGlyph(k, c, x, y, s) {
    var i;
    if (k === 0) {
      /* 偏差値：山と縦線 */
      c.beginPath();
      for (i = 0; i <= 20; i++) {
        var u = -1 + i / 10;
        var px = x + u * s * 0.88, py = y + s * 0.58 - Math.exp(-u * u * 3) * s * 1.05;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke();
      c.beginPath();
      c.moveTo(x + s * 0.3, y + s * 0.58);
      c.lineTo(x + s * 0.3, y - s * 0.56);
      c.stroke();
    } else if (k === 1) {
      /* 所得分布：右に裾を引く山と中央値 */
      c.beginPath();
      for (i = 0; i <= 20; i++) {
        var u2 = i / 20;
        var qx = x - s * 0.86 + u2 * s * 1.72;
        var qy = y + s * 0.56 - Math.exp(-Math.pow((u2 - 0.26) * 3.2, 2)) * s * 0.98 - Math.exp(-u2 * 1.4) * s * 0.16;
        if (i === 0) c.moveTo(qx, qy); else c.lineTo(qx, qy);
      }
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.30, y + s * 0.56);
      c.lineTo(x - s * 0.30, y - s * 0.24);
      c.stroke();
    } else if (k === 2) {
      /* 成績分析：4本の棒 */
      for (i = 0; i < 4; i++) {
        var bx = x - s * 0.72 + i * s * 0.42;
        var bh = s * (0.36 + 0.18 * ((i * 5 + 2) % 3));
        c.strokeRect(bx, y + s * 0.62 - bh, s * 0.26, bh);
      }
      c.beginPath();
      c.moveTo(x - s * 0.9, y + s * 0.62);
      c.lineTo(x + s * 0.9, y + s * 0.62);
      c.stroke();
    } else if (k === 3) {
      /* スポーツ：ボールと上昇する棒グラフ */
      c.beginPath();
      c.arc(x - s * 0.46, y + s * 0.12, s * 0.36, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.62, y - s * 0.16);
      c.quadraticCurveTo(x - s * 0.46, y + s * 0.12, x - s * 0.30, y + s * 0.40);
      c.stroke();
      var bars = [0.34, 0.54, 0.78];
      for (i = 0; i < bars.length; i++) {
        var sbx = x + s * 0.10 + i * s * 0.30;
        c.strokeRect(sbx, y + s * 0.62 - s * bars[i], s * 0.20, s * bars[i]);
      }
    } else if (k === 4) {
      /* 顧客分析：円グラフ */
      c.beginPath();
      c.arc(x, y, s * 0.74, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x, y - s * 0.74);
      c.moveTo(x, y);
      c.lineTo(x + s * 0.62, y + s * 0.40);
      c.stroke();
    } else if (k === 5) {
      /* 売上予測：折れ線＋点線の先 */
      c.beginPath();
      c.moveTo(x - s * 0.86, y + s * 0.56);
      c.lineTo(x - s * 0.36, y + s * 0.16);
      c.lineTo(x + s * 0.10, y + s * 0.30);
      c.stroke();
      c.setLineDash([3, 3]);
      c.beginPath();
      c.moveTo(x + s * 0.10, y + s * 0.30);
      c.lineTo(x + s * 0.86, y - s * 0.56);
      c.stroke();
      c.setLineDash([]);
    } else if (k === 6) {
      /* 出口調査：投票箱 */
      c.strokeRect(x - s * 0.72, y - s * 0.12, s * 1.44, s * 0.72);
      c.beginPath();
      c.moveTo(x - s * 0.30, y - s * 0.12);
      c.lineTo(x + s * 0.30, y - s * 0.12);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.12, y - s * 0.70);
      c.lineTo(x + s * 0.12, y - s * 0.70);
      c.stroke();
    } else if (k === 7) {
      /* 視聴率：テレビ */
      c.strokeRect(x - s * 0.84, y - s * 0.50, s * 1.68, s * 1.06);
      c.beginPath();
      c.moveTo(x - s * 0.34, y - s * 0.50);
      c.lineTo(x - s * 0.06, y - s * 0.82);
      c.moveTo(x + s * 0.34, y - s * 0.50);
      c.lineTo(x + s * 0.06, y - s * 0.82);
      c.stroke();
    } else if (k === 8) {
      /* 世論調査：3つの吹き出し */
      for (i = 0; i < 3; i++) {
        c.beginPath();
        c.arc(x - s * 0.52 + i * s * 0.52, y - s * 0.16, s * 0.22, 0, Math.PI * 2);
        c.stroke();
      }
      c.beginPath();
      c.moveTo(x - s * 0.86, y + s * 0.62);
      c.lineTo(x + s * 0.86, y + s * 0.62);
      c.stroke();
    } else if (k === 9) {
      /* 新薬治験：カプセル */
      c.save();
      c.translate(x, y);
      c.rotate(-0.62);
      c.beginPath();
      c.moveTo(-s * 0.80, -s * 0.30);
      c.arc(-s * 0.40, 0, s * 0.30, Math.PI * 0.5, Math.PI * 1.5);
      c.lineTo(s * 0.40, -s * 0.30);
      c.arc(s * 0.40, 0, s * 0.30, Math.PI * 1.5, Math.PI * 0.5);
      c.closePath();
      c.stroke();
      c.beginPath();
      c.moveTo(0, -s * 0.30);
      c.lineTo(0, s * 0.30);
      c.stroke();
      c.restore();
    } else if (k === 10) {
      /* ABテスト：2つの箱 */
      c.strokeRect(x - s * 0.84, y - s * 0.52, s * 0.68, s * 1.0);
      c.strokeRect(x + s * 0.14, y - s * 0.52, s * 0.68, s * 1.0);
      c.beginPath();
      c.moveTo(x - s * 0.50, y + s * 0.14);
      c.lineTo(x + s * 0.48, y + s * 0.14);
      c.stroke();
    } else if (k === 11) {
      /* 品質管理：歯車 */
      c.beginPath();
      c.arc(x, y, s * 0.40, 0, Math.PI * 2);
      c.stroke();
      for (i = 0; i < 6; i++) {
        var an = i / 6 * Math.PI * 2;
        c.beginPath();
        c.moveTo(x + Math.cos(an) * s * 0.44, y + Math.sin(an) * s * 0.44);
        c.lineTo(x + Math.cos(an) * s * 0.78, y + Math.sin(an) * s * 0.78);
        c.stroke();
      }
    } else if (k === 12) {
      /* 抜取検査：虫めがねと四角 */
      c.strokeRect(x - s * 0.84, y - s * 0.60, s * 1.0, s * 1.2);
      c.beginPath();
      c.arc(x + s * 0.38, y + s * 0.10, s * 0.36, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.moveTo(x + s * 0.64, y + s * 0.36);
      c.lineTo(x + s * 0.86, y + s * 0.66);
      c.stroke();
    } else if (k === 13) {
      /* 異常検知：折れ線と急な山 */
      c.beginPath();
      c.moveTo(x - s * 0.90, y + s * 0.30);
      c.lineTo(x - s * 0.30, y + s * 0.20);
      c.lineTo(x - s * 0.04, y - s * 0.72);
      c.lineTo(x + s * 0.24, y + s * 0.26);
      c.lineTo(x + s * 0.90, y + s * 0.16);
      c.stroke();
    } else if (k === 14) {
      /* 医療統計：十字と脈 */
      c.beginPath();
      c.moveTo(x - s * 0.44, y - s * 0.62);
      c.lineTo(x - s * 0.44, y + s * 0.14);
      c.moveTo(x - s * 0.82, y - s * 0.24);
      c.lineTo(x - s * 0.06, y - s * 0.24);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.88, y + s * 0.52);
      c.lineTo(x - s * 0.30, y + s * 0.52);
      c.lineTo(x - s * 0.06, y + s * 0.26);
      c.lineTo(x + s * 0.20, y + s * 0.78);
      c.lineTo(x + s * 0.44, y + s * 0.52);
      c.lineTo(x + s * 0.88, y + s * 0.52);
      c.stroke();
    } else if (k === 15) {
      /* 疫学調査：つながる点 */
      var net = [[-0.62, 0.40], [0.02, -0.34], [0.64, 0.34], [0.10, 0.56], [-0.42, -0.46]];
      for (i = 0; i < net.length; i++) {
        c.beginPath();
        c.arc(x + net[i][0] * s, y + net[i][1] * s, s * 0.13, 0, Math.PI * 2);
        c.stroke();
      }
      c.beginPath();
      c.moveTo(x + net[0][0] * s, y + net[0][1] * s);
      c.lineTo(x + net[1][0] * s, y + net[1][1] * s);
      c.lineTo(x + net[2][0] * s, y + net[2][1] * s);
      c.moveTo(x + net[1][0] * s, y + net[1][1] * s);
      c.lineTo(x + net[4][0] * s, y + net[4][1] * s);
      c.moveTo(x + net[1][0] * s, y + net[1][1] * s);
      c.lineTo(x + net[3][0] * s, y + net[3][1] * s);
      c.stroke();
    } else if (k === 16) {
      /* 気候統計：太陽と波 */
      c.beginPath();
      c.arc(x - s * 0.26, y - s * 0.30, s * 0.30, 0, Math.PI * 2);
      c.stroke();
      for (i = 0; i < 4; i++) {
        var an2 = i / 4 * Math.PI * 2 + 0.4;
        c.beginPath();
        c.moveTo(x - s * 0.26 + Math.cos(an2) * s * 0.40, y - s * 0.30 + Math.sin(an2) * s * 0.40);
        c.lineTo(x - s * 0.26 + Math.cos(an2) * s * 0.58, y - s * 0.30 + Math.sin(an2) * s * 0.58);
        c.stroke();
      }
      c.beginPath();
      for (i = 0; i <= 12; i++) {
        var wx = x - s * 0.86 + i / 12 * s * 1.72;
        var wy = y + s * 0.54 + Math.sin(i * 0.9) * s * 0.10;
        if (i === 0) c.moveTo(wx, wy); else c.lineTo(wx, wy);
      }
      c.stroke();
    } else if (k === 17) {
      /* 経済指標：折れ線グラフ */
      c.beginPath();
      c.moveTo(x - s * 0.86, y + s * 0.62);
      c.lineTo(x + s * 0.86, y + s * 0.62);
      c.moveTo(x - s * 0.86, y + s * 0.62);
      c.lineTo(x - s * 0.86, y - s * 0.62);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.66, y + s * 0.34);
      c.lineTo(x - s * 0.26, y + s * 0.02);
      c.lineTo(x + s * 0.12, y + s * 0.22);
      c.lineTo(x + s * 0.66, y - s * 0.44);
      c.stroke();
    } else if (k === 18) {
      /* 物価指数：値札 */
      c.beginPath();
      c.moveTo(x - s * 0.86, y);
      c.lineTo(x - s * 0.14, y - s * 0.62);
      c.lineTo(x + s * 0.86, y - s * 0.10);
      c.lineTo(x + s * 0.58, y + s * 0.62);
      c.closePath();
      c.stroke();
      c.beginPath();
      c.arc(x - s * 0.34, y + s * 0.02, s * 0.10, 0, Math.PI * 2);
      c.stroke();
    } else if (k === 19) {
      /* 保険査定：盾 */
      c.beginPath();
      c.moveTo(x, y - s * 0.78);
      c.lineTo(x + s * 0.68, y - s * 0.50);
      c.lineTo(x + s * 0.52, y + s * 0.42);
      c.lineTo(x, y + s * 0.80);
      c.lineTo(x - s * 0.52, y + s * 0.42);
      c.lineTo(x - s * 0.68, y - s * 0.50);
      c.closePath();
      c.stroke();
    } else if (k === 20) {
      /* 与信審査：カード */
      c.strokeRect(x - s * 0.84, y - s * 0.52, s * 1.68, s * 1.04);
      c.beginPath();
      c.moveTo(x - s * 0.84, y - s * 0.18);
      c.lineTo(x + s * 0.84, y - s * 0.18);
      c.moveTo(x - s * 0.52, y + s * 0.30);
      c.lineTo(x - s * 0.06, y + s * 0.30);
      c.stroke();
    } else if (k === 21) {
      /* 推薦AI：三角のネットワーク */
      c.beginPath();
      c.moveTo(x, y - s * 0.66);
      c.lineTo(x + s * 0.70, y + s * 0.56);
      c.lineTo(x - s * 0.70, y + s * 0.56);
      c.closePath();
      c.stroke();
      var nd = [[0, -0.66], [0.70, 0.56], [-0.70, 0.56], [0, 0.16]];
      for (i = 0; i < nd.length; i++) {
        c.beginPath();
        c.arc(x + nd[i][0] * s, y + nd[i][1] * s, s * 0.12, 0, Math.PI * 2);
        c.fill();
      }
    } else if (k === 22) {
      /* 教育評価：本 */
      c.strokeRect(x - s * 0.80, y - s * 0.58, s * 1.60, s * 1.16);
      c.beginPath();
      c.moveTo(x, y - s * 0.58);
      c.lineTo(x, y + s * 0.58);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.58, y - s * 0.20);
      c.lineTo(x - s * 0.20, y - s * 0.20);
      c.moveTo(x + s * 0.20, y - s * 0.20);
      c.lineTo(x + s * 0.58, y - s * 0.20);
      c.stroke();
    } else {
      /* 政策検証：四角とチェック */
      c.strokeRect(x - s * 0.76, y - s * 0.62, s * 1.52, s * 1.24);
      c.beginPath();
      c.moveTo(x - s * 0.40, y + s * 0.04);
      c.lineTo(x - s * 0.08, y + s * 0.38);
      c.lineTo(x + s * 0.44, y - s * 0.34);
      c.stroke();
    }
  }

  /* --- 結び：散らばる点群から、分布と区間が浮かび上がる ---------------- */
  function st6DrawClose(c, w, h, a, st) {
    if (a <= 0.01) return;
    var f = fx();
    var narrow = w < 620;
    var as = Math.max(9.5, 9.8 * f);
    var tan = clamp(st ? (st.tan || 0) : 0, 0, 1);
    var left = w * (narrow ? 0.07 : 0.09);
    var right = w * (narrow ? 0.90 : 0.91);
    var base = h * (narrow ? 0.74 : 0.72);
    var top = h * (narrow ? 0.20 : 0.18);

    text(narrow ? 'ばらつき → 分布 → 区間' : 'ばらつきの中から、分布と区間が浮かぶ', w / 2,
      Math.max(14, h * 0.10), {
        size: Math.max(16, 13.5 * f), weight: 700, alpha: a * 0.9, maxWidth: w * 0.94
      });

    /* ばらつく点群（決定的） */
    var i, n = 64;
    var cx = w * 0.5, cy = (base + top) * 0.5;
    var spread = (right - left) * 0.34;
    for (i = 0; i < n; i++) {
      var u = stGauss(i, 4401);
      var v = stGauss(i, 4402);
      var px = cx + u * spread;
      var py = cy + v * (base - top) * 0.34;
      var on = clamp((tan - i / n * 0.35) / 0.3, 0, 1);
      if (on <= 0.01) continue;
      stDot(clamp(px, left, right), clamp(py, top, base - 2), Math.max(1.8, 2.4 * f),
        C.light, a * on * 0.55);
    }

    /* 浮かび上がる分布 */
    var cu = clamp((tan - 0.42) / 0.35, 0, 1);
    if (cu > 0.01) {
      var pts = [], k;
      for (k = 0; k <= 60; k++) {
        var t = k / 60;
        var xx = lerp(left, right, t);
        var zz = (t - 0.5) / 0.16;
        pts.push([xx, base - Math.exp(-0.5 * zz * zz) * (base - top) * 0.78]);
      }
      stPoly(pts, a * cu, { width: Math.max(1.6, 2.0 * f), seed: 900, jitter: 0.15 });
      /* 区間の帯 */
      var ba = clamp((tan - 0.60) / 0.3, 0, 1);
      if (ba > 0.01) {
        var bx0 = lerp(left, right, 0.44), bx1 = lerp(left, right, 0.56);
        ctx.save();
        ctx.globalAlpha = a * ba * 0.16;
        ctx.fillStyle = 'rgba(217,78,65,0.9)';
        ctx.fillRect(bx0, top, Math.max(2, bx1 - bx0), base - top);
        ctx.restore();
        stPoly([[bx0, base], [bx0, top]], a * ba * 0.85, {
          color: C.verm, width: 1.3, dash: [5, 4], seed: 902, jitter: 0
        });
        stPoly([[bx1, base], [bx1, top]], a * ba * 0.85, {
          color: C.verm, width: 1.3, dash: [5, 4], seed: 903, jitter: 0
        });
        text('確かな区間', (bx0 + bx1) / 2, top - as * 0.9, {
          size: as, color: C.verm, alpha: a * ba, weight: 700, maxWidth: w * 0.3
        });
      }
      /* 平均の線 */
      var oa = clamp((tan - 0.72) / 0.25, 0, 1);
      if (oa > 0.01) {
        stPoly([[cx, base], [cx, top]], a * oa * 0.9, {
          color: C.ink, width: Math.max(1.5, 1.8 * f), seed: 904, jitter: 0.1
        });
      }
    }
    /* 底の軸 */
    stPoly([[left, base], [right, base]], a * 0.6, { width: 1.2, seed: 905, jitter: 0.1 });
  }

  /* --- Scene 6 のデータ ---------------------------------------------- */
  var ST6 = {
    heading: '数字から確かな判断をする場面なら、何でも。',
    headingLines: ['数字から確かな判断を', 'する場面なら、何でも。'],
    kindsTitle: 'データと統計の使い方 5つ',
    recap: [
      { label: '箱ひげ', lines: ['箱', 'ひげ'], draw: function (c, x, y, s) { st6RecapIcon(0, c, x, y, s); } },
      { label: '散布図', lines: ['散布', '図'], draw: function (c, x, y, s) { st6RecapIcon(1, c, x, y, s); } },
      { label: '信頼区間', lines: ['信頼', '区間'], draw: function (c, x, y, s) { st6RecapIcon(2, c, x, y, s); } },
      { label: '検定', draw: function (c, x, y, s) { st6RecapIcon(3, c, x, y, s); } },
      { label: '管理図', draw: function (c, x, y, s) { st6RecapIcon(4, c, x, y, s); } },
      { label: '治験', draw: function (c, x, y, s) { st6RecapIcon(5, c, x, y, s); } }
    ],
    types: [
      { title: '特徴をつかむ', sub: '代表値・ばらつき', draw: function (c, x, y, s) { st6TypeGlyph(0, c, x, y, s); } },
      { title: '関係を読む', sub: '相関と因果', draw: function (c, x, y, s) { st6TypeGlyph(1, c, x, y, s); } },
      { title: '全体を推定', sub: '標本・信頼区間', draw: function (c, x, y, s) { st6TypeGlyph(2, c, x, y, s); } },
      { title: '効果を見極め', sub: '仮説検定', draw: function (c, x, y, s) { st6TypeGlyph(3, c, x, y, s); } },
      { title: '異常を検知', sub: '品質管理', draw: function (c, x, y, s) { st6TypeGlyph(4, c, x, y, s); } }
    ],
    examples: [],
    close: st6DrawClose,
    t: { recap: ST6_RECAP_T, k1: ST6_K1_T, k2: ST6_K2_T, ex: ST6_EX_T }
  };
  (function () {
    for (var i = 0; i < 24; i++) {
      (function (idx) {
        ST6.examples.push({
          label: ST6_EX_LABELS[idx],
          draw: function (c, x, y, s) { st6ExGlyph(idx, c, x, y, s); }
        });
      }(i));
    }
  }());

  /* ================================================================== */
  /* 各ステップの enter / tick（ms から決定論的に決める）                 */
  /* ================================================================== */
  function stEnter(n) {
    S.st1AT = (n === 1) ? 1 : 0;
    S.st2AT = (n === 2) ? 1 : 0;
    S.st3AT = (n === 3) ? 1 : 0;
    S.st4AT = (n === 4) ? 1 : 0;
    S.st5AT = (n === 5) ? 1 : 0;
    S.st6AT = (n === 6) ? 1 : 0;
  }
  function stSub(i, sub) {
    S.stSubs[i] = sub;
    S.st1n = 0; S.st1out = 0; S.st1mean = 0; S.st1m2 = 0; S.st1md = 0; S.st1mt = 0;
    S.st1sd = 0;
    S.st2r = 0; S.st2lab = 0; S.st2out = 0; S.st2x = 0; S.st2arrow = 0;
    S.st3poll = 0; S.st3pick = 0; S.st3n = 100; S.st3bias = 0;
    S.st4t5 = 0; S.st4pv = 0; S.st4al = 0;
    S.st5n = 0; S.st5warn = 0; S.st5med = 0; S.st5check = 0;
  }

  /* --- Scene 1 --- */
  function stEnter1a() { stEnter(1); stSub(0, 0); S.st1n = 0; }
  function stTick1a(ms) {
    S.st1n = clamp((ms - 400) / 300, 0, 9);
    S.st1out = clamp((ms - 3800) / 1400, 0, 1);
    S.st1mean = clamp((ms - 700) / 700, 0, 1);
  }
  function stEnter1b() { stEnter(1); stSub(0, 1); S.st1n = 9; S.st1out = 1; S.st1m2 = 0; S.st1md = 0; }
  function stTick1b(ms) {
    S.st1n = 9; S.st1out = 1;
    S.st1m2 = clamp((ms - 500) / 900, 0, 1);
    S.st1md = clamp((ms - 5200) / 900, 0, 1);
  }
  function stEnter1c() { stEnter(1); stSub(0, 2); S.st1n = 9; S.st1out = 1; S.st1md = 1; S.st1mt = 0; }
  function stTick1c(ms) {
    S.st1n = 9; S.st1out = 1;
    S.st1md = 1;
    S.st1mt = clamp((ms - 3600) / 1300, 0, 1);
  }
  function stEnter1d() { stEnter(1); stSub(0, 3); S.st1sd = 0; }
  function stTick1d(ms) { S.st1sd = clamp((ms - 700) / 2600, 0, 1); }

  /* --- Scene 2 --- */
  function stEnter2a() { stEnter(2); stSub(1, 0); S.st2r = 0; S.st2lab = 0; }
  function stTick2a(ms) {
    /* 正の相関（右肩上がり）→ 負の相関（右肩下がり）→ 無相関 → 正の相関の順で見せる */
    if (ms < 3600) {
      S.st2r = lerp(0, 0.82, clamp((ms - 600) / 2600, 0, 1));
    } else if (ms < 6400) {
      S.st2r = lerp(0.82, -0.78, clamp((ms - 3800) / 1800, 0, 1));
    } else if (ms < 8800) {
      S.st2r = lerp(-0.78, 0.0, clamp((ms - 6600) / 1500, 0, 1));
    } else {
      S.st2r = lerp(0.0, 0.82, clamp((ms - 8800) / 1600, 0, 1));
    }
    S.st2lab = clamp((ms - 1400) / 700, 0, 1);
  }
  function stEnter2b() { stEnter(2); stSub(1, 1); S.st2out = 0; S.st2lab = 1; }
  function stTick2b(ms) {
    S.st2out = clamp((ms - 2400) / 3200, 0, 1);
    S.st2lab = 1;
  }
  function stEnter2c() { stEnter(2); stSub(1, 2); }
  function stTick2c() { /* スライダーの値だけで決まる */ }
  function stEnter2d() { stEnter(2); stSub(1, 3); S.st2x = 0; S.st2arrow = 0; }
  function stTick2d(ms) {
    S.st2x = clamp((ms - 4300) / 800, 0, 1);
    S.st2arrow = clamp((ms - 5600) / 1100, 0, 1);
  }

  /* --- Scene 3 --- */
  function stEnter3a() { stEnter(3); stSub(2, 0); S.st3poll = 0; S.st3pick = 0; }
  function stTick3a(ms) {
    S.st3poll = clamp((ms - 700) / 2000, 0, 1);
    S.st3pick = clamp((ms - 3400) / 3600, 0, 1);
  }
  function stEnter3b() { stEnter(3); stSub(2, 1); S.st3n = 100; }
  function stTick3b(ms) {
    var n;
    if (ms < 3200) n = 100;
    else if (ms < 6800) n = lerp(100, 400, clamp((ms - 3200) / 1500, 0, 1));
    else n = lerp(400, 1600, clamp((ms - 6800) / 1600, 0, 1));
    S.st3n = Math.round(n / 25) * 25;
  }
  function stEnter3c() { stEnter(3); stSub(2, 2); S.st3bias = 0; S.st3biasN = 100; }
  function stTick3c(ms) {
    S.st3bias = clamp((ms - 600) / 1400, 0, 1);
    /* 人数が 100 → 400 → 1600 人と増えて帯が細くなっても、ずれは残る */
    var n;
    if (ms < 2800) n = 100;
    else if (ms < 6000) n = lerp(100, 400, clamp((ms - 2800) / 1600, 0, 1));
    else n = lerp(400, 1600, clamp((ms - 6000) / 1800, 0, 1));
    S.st3biasN = Math.round(n / 25) * 25;
  }
  function stEnter3d() { stEnter(3); stSub(2, 3); }
  function stTick3d() { /* スライダーの値だけで決まる */ }

  /* --- Scene 4 --- */
  function stEnter4a() { stEnter(4); stSub(3, 0); S.st4t5 = 0; }
  function stTick4a(ms) { S.st4t5 = clamp((ms - 5200) / 1200, 0, 1); }
  function stEnter4b() { stEnter(4); stSub(3, 1); S.st4pv = 0; }
  function stTick4b(ms) { S.st4pv = clamp((ms - 2600) / 1300, 0, 1); }
  function stEnter4c() { stEnter(4); stSub(3, 2); S.st4al = 0; }
  function stTick4c(ms) { S.st4al = clamp((ms - 5200) / 1400, 0, 1); }
  function stEnter4d() { stEnter(4); stSub(3, 3); }
  function stTick4d() { /* ドラッグの値だけで決まる */ }

  /* --- Scene 5 --- */
  function stEnter5a() { stEnter(5); stSub(4, 0); S.st5n = 0; S.st5warn = 0; }
  function stTick5a(ms) {
    S.st5n = clamp((ms - 500) / 260, 0, 20);
    S.st5warn = clamp((ms - 6100) / 700, 0, 1);
  }
  function stEnter5b() { stEnter(5); stSub(4, 1); S.st5med = 0; S.st5check = 0; }
  function stTick5b(ms) {
    S.st5med = clamp((ms - 600) / 1600, 0, 1);
    S.st5check = clamp((ms - 5200) / 900, 0, 1);
  }

  /* --- Scene 6（汎用エンジン） --- */
  function st6Enter(step) { stEnter(6); s6gEnter(ST6, S.st6, step); }
  function st6Tick(step, ms) { s6gTick(ST6, S.st6, step, ms); }

  /* ================================================================== */
  /* 本描画（シーン別）                                                  */
  /* ================================================================== */
  function stDrawScene1(a) {
    var sub = S.stSubs[0];
    if (sub === 0) stDrawMean(a);
    else if (sub === 1) stDrawSalary(a);
    else if (sub === 2) stDrawMedian(a);
    else stDrawSD(a);
  }
  function stDrawScene2(a) {
    var sub = S.stSubs[1];
    if (sub === 0) stDrawScatterStep(a);
    else if (sub === 1) stDrawOutlier(a);
    else if (sub === 2) stDrawPlayC(a);
    else stDrawCausal(a);
  }
  function stDrawScene3(a) {
    var sub = S.stSubs[2];
    if (sub === 0) stDrawPoll(a);
    else if (sub === 1) stDrawCI(a);
    else if (sub === 2) stDrawBias(a);
    else stDrawPlayS(a);
  }
  function stDrawScene4(a) {
    var sub = S.stSubs[3];
    if (sub === 0) stDrawTest(a);
    else if (sub === 1) stDrawPValue(a);
    else if (sub === 2) stDrawAlpha(a);
    else stDrawPlayT(a);
    st4CondBadge(a);
  }
  function stDrawScene5(a) {
    var sub = S.stSubs[4];
    if (sub === 0) stDrawQC(a);
    else stDrawMed(a);
  }
  function stDraw() {
    if (S.st1A > 0.01) stDrawScene1(S.st1A);
    if (S.st2A > 0.01) stDrawScene2(S.st2A);
    if (S.st3A > 0.01) stDrawScene3(S.st3A);
    if (S.st4A > 0.01) stDrawScene4(S.st4A);
    if (S.st5A > 0.01) stDrawScene5(S.st5A);
    if (S.st6A > 0.01) drawScene6Generic(ST6, S.st6, S.st6A);
  }

  /* ================================================================== */
  /* 体験（相関 ／ 標本サイズ ／ 検定）の読み上げ                         */
  /* ================================================================== */
  function stSetReadout(val) {
    if (!readoutEl) return;
    if (readoutEl.textContent !== val) readoutEl.textContent = val;
  }
  function stReadoutC() {
    var pts = stScatterPts(S.stcR, 0);
    var r = stCorr(pts);
    stSetReadout('相関係数 r = ' + stFmtR(r) + ' ／ ' + stCorrLabel(r));
    if (nValue) nValue.textContent = S.stcR.toFixed(2);
  }
  function stReadoutS() {
    var n = Math.round(S.stsN);
    var E = stMargin(n);
    stSetReadout('調査 ' + n + '人 ／ 誤差 ±' + E.toFixed(1) + '% ／ ' +
      (stShotoku(n) ? '50%を超えて当確' : 'まだ当落は不明'));
    if (nValue) nValue.textContent = String(n);
  }
  function stReadoutT() {
    var x = Math.round(S.sttX);
    var p = stPValue(x);
    var pctStr = p * 100 < 0.1 ? '0.1%未満' : (p * 100).toFixed(1) + '%';
    stSetReadout('結果 ' + x + '人 ／ 偶然の確率 ' + pctStr +
      ' ／ ' + (p < 0.05 ? '偶然とは言いにくい（効果あり）' : '偶然の範囲'));
  }

  /* 直接ドラッグ（stt）は、キャンバスのポインタ位置から観測人数を作る */
  function sttFromPointer(ev) {
    var rect = canvas.getBoundingClientRect();
    var px = (ev.clientX - rect.left) * (W / Math.max(1, rect.width));
    var g = stBellGeo();
    var v = 35 + (clamp(px, g.x0, g.x1) - g.x0) / Math.max(1, g.x1 - g.x0) * (70 - 35);
    return clamp(Math.round(v), 35, 70);
  }
  function stSetT(v) {
    S.sttX = clamp(Math.round(v), 35, 70);
    stReadoutT();
    if (typeof syncCanvasA11y === 'function') syncCanvasA11y();
  }
  function stDragActive() {
    if (mode !== 'waiting' || !promptEl || promptEl.hidden) return false;
    return promptKind() === 'stt';
  }
  (function stBindDrag() {
    function onDown(ev) {
      if (!stDragActive()) return;
      try { canvas.setPointerCapture(ev.pointerId); } catch (e) { /* noop */ }
      stSetT(sttFromPointer(ev));
    }
    function onMove(ev) {
      if (!stDragActive() || !ev.buttons) return;
      stSetT(sttFromPointer(ev));
    }
    try {
      canvas.addEventListener('pointerdown', onDown);
      canvas.addEventListener('pointermove', onMove);
    } catch (e) { /* 失敗してもキー操作は残る */ }
  }());

  /* 体験中は汎用の読み上げ行（x = …）を上書きしない。
     テンプレートの draw() は未知の interactiveKind で x の文言を書き込むため、
     その1行だけをここで自前の文言に差し替える（他単元の表示には触れない） */
  function stPromptActive() {
    if (mode !== 'waiting' || !promptEl || promptEl.hidden) return false;
    var k = promptKind();
    return k === 'stc' || k === 'sts' || k === 'stt';
  }
  function stPromptText() {
    var k = promptKind();
    if (k === 'stc') {
      var pts = stScatterPts(S.stcR, 0);
      var r = stCorr(pts);
      return '相関係数 r = ' + stFmtR(r) + ' ／ ' + stCorrLabel(r);
    }
    if (k === 'sts') {
      var n = Math.round(S.stsN), E = stMargin(n);
      return '調査 ' + n + '人 ／ 誤差 ±' + E.toFixed(1) + '% ／ ' +
        (stShotoku(n) ? '50%を超えて当確' : 'まだ当落は不明');
    }
    var x = Math.round(S.sttX), p = stPValue(x);
    var pctStr = p * 100 < 0.1 ? '0.1%未満' : (p * 100).toFixed(1) + '%';
    return '結果 ' + x + '人 ／ 偶然の確率 ' + pctStr +
      ' ／ ' + (p < 0.05 ? '偶然とは言いにくい（効果あり）' : '偶然の範囲');
  }
  (function stGuardReadout() {
    try {
      if (!readoutEl) return;
      var desc = Object.getOwnPropertyDescriptor(Node.prototype, 'textContent');
      if (!desc || !desc.set) return;
      Object.defineProperty(readoutEl, 'textContent', {
        configurable: true,
        get: function () { return desc.get.call(this); },
        set: function (v) {
          if (stPromptActive() && /^x = /.test(String(v))) {
            desc.set.call(this, stPromptText());
            return;
          }
          desc.set.call(this, v);
        }
      });
    } catch (e) { /* 失敗しても表示が少し残るだけ */ }
  }());

  /* ================================================================== */
  /* ステップ定義（23ステップ）                                          */
  /* ================================================================== */
  var STEPS_STAT = [
    /* ---- Scene 1：平均だけで騙されないための見方 ---- */
    {
      id: 'st1-mean', scene: 1, dur: 9500, voiceAt: 0.3,
      speech: 'グループの特徴をつかむとき、よく使うのが平均値。でも、一人だけ飛び抜けたデータがあると、平均は一気に引っ張られてしまいます。',
      enter: stEnter1a,
      tick: function (p, ms) { stTick1a(ms); }
    },
    {
      id: 'st1-salary', scene: 1, dur: 12000, voiceAt: 0.3,
      speech: '月収のように、一部に飛び抜けた人がいると、平均は実態より高く見えます。小さい順に並べた真ん中の数、中央値とくらべて読むのが安全です。',
      enter: stEnter1b,
      tick: function (p, ms) { stTick1b(ms); }
    },
    {
      id: 'st1-median', scene: 1, dur: 9500, voiceAt: 0.3,
      speech: 'この中央値は、外れ値がどれだけ極端に大きくなっても動きません。データを小さい順に四等分し、真ん中半分を『箱』、両端までを『ひげ』で表した箱ひげ図を使えば、全体の散らばり具合が一目で見えてきます。',
      enter: stEnter1c,
      tick: function (p, ms) { stTick1c(ms); }
    },
    {
      id: 'st1-sd', scene: 1, dur: 10900, voiceAt: 0.3,
      speech: '平均が同じでも、散らばりが違えば別の集団です。標準偏差は、データが平均からどれだけ離れているかの目安になります。',
      enter: stEnter1d,
      tick: function (p, ms) { stTick1d(ms); }
    },
    /* ---- Scene 2：二つのデータの関係を読む ---- */
    {
      id: 'st2-scatter', scene: 2, dur: 13500, voiceAt: 0.3,
      speech: 'たとえば横軸に勉強時間、縦軸に点数を取り、一人分を一点として並べるのが散布図です。片方が増えるともう片方も増える連動を正の相関、減る連動をマイナスの相関、バラバラなら無相関。強さをマイナス一から一の相関係数で表します。',
      enter: stEnter2a,
      tick: function (p, ms) { stTick2a(ms); }
    },
    {
      id: 'st2-outlier', scene: 2, dur: 9600, voiceAt: 0.3,
      speech: '一つだけ離れた点があると、相関係数は大きく下がります。点を確かめずに数字だけを信じてはいけません。',
      enter: stEnter2b,
      tick: function (p, ms) { stTick2b(ms); }
    },
    {
      id: 'st2-play', scene: 2, dur: 7500, voiceAt: 0.3,
      interactive: true, interactiveKind: 'stc',
      speech: '相関係数のスライダーを動かして、点のまとまり方と傾きがどう変わるか確かめてみましょう。',
      enter: stEnter2c,
      tick: function (p, ms) { stTick2c(ms); }
    },
    {
      id: 'st2-causal', scene: 2, dur: 10000, voiceAt: 0.3,
      speech: 'ただし、相関があるからといって原因とは限りません。アイスが売れる日に水難事故が増えても、本当の原因はどちらも暑い気温なんです。',
      enter: stEnter2d,
      tick: function (p, ms) { stTick2d(ms); }
    },
    /* ---- Scene 3：一部を調べて、全体を言い当てる ---- */
    {
      id: 'st3-poll', scene: 3, dur: 10000, voiceAt: 0.3,
      speech: '選挙の投票が終わった瞬間、なぜテレビで当選確実と分かるのでしょう。全員に聞かなくても、一部を偏りなく調べる標本調査を使っているからです。',
      enter: stEnter3a,
      tick: function (p, ms) { stTick3a(ms); }
    },
    {
      id: 'st3-ci', scene: 3, dur: 13000, voiceAt: 0.3,
      speech: '調査結果が五十四パーセントでも、人数が少ないと誤差の幅が広く、五十パーセントを下回るかもしれません。本当の支持率がありそうなこの幅を『信頼区間』と呼びます。人数を増やして幅が過半数の五十パーセントを超えれば、当選確実と確信できるんです。',
      enter: stEnter3b,
      tick: function (p, ms) { stTick3b(ms); }
    },
    {
      id: 'st3-bias', scene: 3, dur: 9500, voiceAt: 0.3,
      speech: 'ただし、駅前だけで聞いた調査のように、偏った集め方をすると、人数を増やしても正しい推定にはなりません。',
      enter: stEnter3c,
      tick: function (p, ms) { stTick3c(ms); }
    },
    {
      id: 'st3-play', scene: 3, dur: 7500, voiceAt: 0.3,
      interactive: true, interactiveKind: 'sts',
      speech: '調査する人数のスライダーを動かして、信頼区間の幅がどう縮まるか試してみましょう。',
      enter: stEnter3d,
      tick: function (p, ms) { stTick3d(ms); }
    },
    /* ---- Scene 4：それは「偶然」か「本当の効果」か ---- */
    {
      id: 'st4-test', scene: 4, dur: 13500, voiceAt: 0.3,
      speech: 'たとえば新旧二つの勉強法を百人で比べ、新しい方が良いと答えた人数を数えます。もし全く差がなく五分五分なら平均五十人ですが、偶然でも山の形のようにばらつき、五十九人以上になるのは右端の五パーセントだけ。こうした『偶然で起きる範囲』を確かめるのが仮説検定です。',
      enter: stEnter4a,
      tick: function (p, ms) { stTick4a(ms); }
    },
    {
      id: 'st4-pvalue', scene: 4, dur: 13000, voiceAt: 0.3,
      speech: '統計ではよく、二十回に一回未満の五パーセントをめったに起きない境目にします。百人中六十二人なら偶然の確率はたった〇・八パーセント。五パーセント未満なので、偶然とは言いにくい、つまり効果ありと判断するんです。',
      enter: stEnter4b,
      tick: function (p, ms) { stTick4b(ms); }
    },
    {
      id: 'st4-alpha', scene: 4, dur: 13500, voiceAt: 0.3,
      speech: 'ただし、五パーセントの基準で五十九人以上を効果ありとすると、百回に五回は、全く効果がなくても偶然五十九人以上になってしまいます。判定にはこの誤りがつきまとうんです。',
      enter: stEnter4c,
      tick: function (p, ms) { stTick4c(ms); }
    },
    {
      id: 'st4-play', scene: 4, dur: 7500, voiceAt: 0.3,
      interactive: true, interactiveKind: 'stt',
      speech: '赤い線を左右に動かして、何人以上なら「偶然とは言いにくい」と判定されるか確かめてみましょう。',
      enter: stEnter4d,
      tick: function (p, ms) { stTick4d(ms); }
    },
    /* ---- Scene 5：工場の安全と、医療・社会を支える統計 ---- */
    {
      id: 'st5-qc', scene: 5, dur: 13000, voiceAt: 0.3,
      speech: '工場では、製品のサイズを常に記録し、普段のブレがほぼ収まる標準偏差の三倍の枠を超えた瞬間に異常を見つけます。完全に不良品になる前に、機械のズレに早く気づけるんです。',
      enter: stEnter5a,
      tick: function (p, ms) { stTick5a(ms); }
    },
    {
      id: 'st5-med', scene: 5, dur: 10500, voiceAt: 0.3,
      speech: '新薬の効果を確かめる治験では、薬を飲んだ安心感などの思い込みを除くため、成分のない偽薬、プラセボを飲んだグループと回復スコアを比べ、その差が偶然でないかを検定します。アプリの画面を二案で比べるA/Bテストも同じ仕組みです。',
      enter: stEnter5b,
      tick: function (p, ms) { stTick5b(ms); }
    },
    /* ---- Scene 6：データから確かな根拠を読み取る ---- */
    {
      id: 'st6-recap', scene: 6, dur: 14000, voiceAt: 0.3,
      speech: '平均と中央値、散布図と相関、出口調査の推定、仮説検定の判定、工場の品質管理、新薬の検証。どれもデータと統計が働いていました。',
      enter: function () { st6Enter(0); },
      tick: function (p, ms) { st6Tick(0, ms); }
    },
    {
      id: 'st6-kinds-1', scene: 6, dur: 16000, voiceAt: 0.3,
      speech: 'データと統計の使い方は、大きく五つあります。一つ目は、代表値とばらつきで全体の特徴をつかむこと。二つ目は、二つの関係を見抜き、因果を慎重に確かめること。三つ目は、一部の標本から全体の真実を推定すること。',
      enter: function () { st6Enter(1); },
      tick: function (p, ms) { st6Tick(1, ms); }
    },
    {
      id: 'st6-kinds-2', scene: 6, dur: 11600, voiceAt: 0.3,
      speech: '四つ目は、偶然か本当の効果かを検定で見極めること。五つ目は、日々のデータから異常や変化の兆しを早く見つけることです。',
      enter: function () { st6Enter(2); },
      tick: function (p, ms) { st6Tick(2, ms); }
    },
    {
      id: 'st6-many', scene: 6, dur: 26500, voiceAt: 0.3,
      speech: '数字から確かな判断をする場面なら、なんでも。偏差値、平均年収、箱ひげ図、スポーツ分析、顧客分析、売上予測、出口調査、視聴率、世論調査、新薬治験、ABテスト、品質管理。抜き取り検査、不良検知、医療統計、疫学調査、気候データ、経済指標、物価指数、保険査定、クレジット審査、推薦AI、教育評価、政策検証。',
      enter: function () { st6Enter(3); },
      tick: function (p, ms) { st6Tick(3, ms); }
    },
    {
      id: 'st6-close', scene: 6, dur: 13500, voiceAt: 0.5,
      speech: 'たくさんの数字の奥に隠れた真実を、思い込みに流されず見抜く力。データと統計は、情報あふれる社会を歩くための確かなコンパスです。',
      enter: function () { st6Enter(4); },
      tick: function (p, ms) { st6Tick(4, ms); }
    }
  ];

  /* ================================================================== */
  /* 登録                                                                */
  /* ================================================================== */
  registerExternalUnit({
    key: 'stat',
    exGlyph: st6ExGlyph,
    order: 9,
    title: 'データと統計 — 一部から全体を見抜く',
    short: '統計',
    sub: '— 一部から全体を見抜く',
    sceneTitles: {
      1: '平均だけで騙されないための見方',
      2: '二つのデータの関係を読む',
      3: '一部を調べて、全体を言い当てる',
      4: 'それは「偶然」か「本当の効果」か',
      5: '工場の安全と、医療・社会を支える統計',
      6: 'データから確かな根拠を読み取る'
    },
    total: 6,
    endTitle: 'データを読む目が、思い込みを超えて真実を見抜く',
    endText: '平均のワナも、ばらつきと箱ひげ図も、相関と因果の違いも、出口調査の推定も、新薬の効果を確かめる検定も。統計は、数字から確かな根拠を取り出す道具です。',
    canvasLabel: '統計の図。棒グラフ、散布図、信頼区間の帯、釣鐘型の分布が順に現れます。',
    cardMeta: '全6シーン・約5分',
    cardSvg:
      '<svg viewBox="0 0 120 72" fill="none" stroke="currentColor" stroke-width="2.2" ' +
      'stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M12 60 H108" opacity=".45"/>' +
      '<rect x="18" y="24" width="30" height="14" rx="2"/>' +
      '<path d="M8 31 H18 M48 31 H60"/>' +
      '<path d="M30 24 V38 M36 24 V38"/>' +
      '<path d="M68 56 V36 M78 56 V28 M88 56 V44 M98 56 V32" opacity=".55"/>' +
      '<circle cx="72" cy="38" r="2.4" fill="currentColor" stroke="none"/>' +
      '<circle cx="82" cy="26" r="2.4" fill="currentColor" stroke="none"/>' +
      '<circle cx="92" cy="42" r="2.4" fill="currentColor" stroke="none"/>' +
      '<circle cx="101" cy="22" r="2.6" fill="#D94E41" stroke="none"/>' +
      '<path d="M66 48 Q84 44 104 18" stroke="#D94E41" opacity=".85"/>' +
      '</svg>',
    steps: STEPS_STAT,
    audioMs: {
      'st1-mean': 9960, 'st1-salary': 11952, 'st1-median': 17592, 'st1-sd': 10008,
      'st2-scatter': 21480, 'st2-outlier': 8664, 'st2-play': 6840, 'st2-causal': 10560,
      'st3-poll': 11928, 'st3-ci': 19752, 'st3-bias': 8592, 'st3-play': 6648,
      'st4-test': 24360, 'st4-pvalue': 18336, 'st4-alpha': 15552, 'st4-play': 7872,
      'st5-qc': 15240, 'st5-med': 18216,
      'st6-recap': 13800, 'st6-kinds-1': 19632, 'st6-kinds-2': 10656,
      'st6-many': 29232, 'st6-close': 12192
    },
    prompts: {
      stc: {
        title: '相関係数を変えてみよう',
        hint: 'スライダー（または左右の矢印キー）で r を動かすと、30点の散布図と全体の傾きの目安線が同時に変わります。r を0やマイナスにすると、点はどう並ぶでしょう。',
        slider: {
          box: stageSlider, range: nRange, labelEl: nLabel, labelText: '相関係数 r',
          min: -1, max: 1, step: 0.05,
          get: function () { return S.stcR; },
          set: function (v) { S.stcR = clamp(Math.round(v * 20) / 20, -1, 1); },
          format: function (v) { return Number(v).toFixed(2); },
          valueText: function () { return '相関係数 ' + stFmtR(S.stcR); }
        },
        readout: stReadoutC
      },
      sts: {
        title: '調査する人数を変えてみよう',
        hint: 'スライダーで人数を動かすと、誤差の幅と信頼区間が変わります。人数を4倍にすると誤差の幅がちょうど半分になるか確かめてみましょう。',
        slider: {
          box: stageSlider, range: nRange, labelEl: nLabel, labelText: '調査する人数 n',
          min: 25, max: 1600, step: 25,
          get: function () { return S.stsN; },
          set: function (v) { S.stsN = clamp(Math.round(v / 25) * 25, 25, 1600); },
          format: function (v) { return String(Math.round(v)); },
          valueText: function () { return '調査 ' + Math.round(S.stsN) + '人'; }
        },
        readout: stReadoutS
      },
      stt: {
        title: '赤い線を動かしてみよう',
        hint: '赤い線を左右にドラッグ（または矢印キー）すると、偶然の確率と判定が変わります。何人以上で「偶然とは言いにくい」になるか探してみましょう。',
        drag: {
          min: 35, max: 70, step: 1,
          label: '成功人数の線。左右の矢印キーで1人ずつ動かせます。',
          get: function () { return S.sttX; },
          set: function (v) { stSetT(v); },
          valueNow: function () { return String(Math.round(S.sttX)); },
          valueText: function () {
            var x = Math.round(S.sttX), p = stPValue(x);
            var pctStr = p * 100 < 0.1 ? '0.1パーセント未満' : (p * 100).toFixed(1) + 'パーセント';
            return '結果 ' + x + '人、偶然の確率 ' + pctStr +
              (p < 0.05 ? '、偶然とは言いにくい' : '、偶然の範囲');
          }
        },
        readout: stReadoutT
      }
    },
    draw: stDraw,
    resetState: function () {
      S.stScene = 0;
      S.st1A = 0; S.st1AT = 0; S.st2A = 0; S.st2AT = 0;
      S.st3A = 0; S.st3AT = 0; S.st4A = 0; S.st4AT = 0;
      S.st5A = 0; S.st5AT = 0; S.st6A = 0; S.st6AT = 0;
      S.stSubs = [0, 0, 0, 0, 0, 0];
      S.st1n = 0; S.st1out = 0; S.st1mean = 0; S.st1m2 = 0; S.st1md = 0; S.st1mt = 0;
      S.st1sd = 0;
      S.st2r = 0; S.st2lab = 0; S.st2out = 0; S.st2x = 0; S.st2arrow = 0;
      S.st3poll = 0; S.st3pick = 0; S.st3n = 100; S.st3bias = 0; S.st3biasN = 100;
      S.st4t5 = 0; S.st4pv = 0; S.st4al = 0;
      S.st5n = 0; S.st5warn = 0; S.st5med = 0; S.st5check = 0;
      S.stcR = 0.80; S.stsN = 100; S.sttX = 56;
      if (!S.st6) {
        S.st6 = { step: 0, ms: 0, dot: [], cur: -1, typeOn: [], typeLit: [], ex: [], exLit: [],
          baseA: 0, kindsA: 0, gridA: 0, closeA: 0, tan: 0 };
      }
      var i;
      for (i = 0; i < 6; i++) { S.st6.dot[i] = 0; S.st6.typeOn[i] = 0; S.st6.typeLit[i] = 1; }
      for (i = 0; i < 5; i++) { S.st6.typeOn[i] = 0; S.st6.typeLit[i] = 1; }
      for (i = 0; i < 24; i++) { S.st6.ex[i] = 0; S.st6.exLit[i] = 1; }
      s6gReset(S.st6);
    },
    resetStep: function (st) {
      S.st1AT = 0; S.st2AT = 0; S.st3AT = 0;
      S.st4AT = 0; S.st5AT = 0; S.st6AT = 0;
      S.stScene = st ? st.scene : 0;
    },
    alphas: [
      ['st1A', 'st1AT'], ['st2A', 'st2AT'], ['st3A', 'st3AT'],
      ['st4A', 'st4AT'], ['st5A', 'st5AT'], ['st6A', 'st6AT']
    ]
  });
}());
