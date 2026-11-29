/* ================================================================== */
/* 単元6「数列と漸化式 — ルールから未来をつなぐ」(key: seq)              */
/*   設計書: docs/数学は世の中でどのように使われるか 残り単元/6_ai.md    */
/*   状態はすべて S.sq* （resetState で毎回初期化する）                 */
/*   24ステップ / 6シーン / 体験3つ（sqd・sqr・sqk）                     */
/* ================================================================== */
(function () {

  /* ------------------------------------------------------------------ */
  /* 共通レイアウト・手描きヘルパー                                       */
  /* ------------------------------------------------------------------ */
  function sqNarrow() { return W < 620; }
  function sqWide() { return W >= 760; }

  /* ステージ内スライダーが出ている間は、その高さぶん下を空ける */
  function sqReserve() {
    return (typeof sliderReserve === 'function') ? sliderReserve() : 0;
  }

  function sqBox() {
    var narrow = sqNarrow();
    return {
      x0: W * (narrow ? 0.075 : 0.09),
      /* 右下の再生ボタンに図を重ねない（狭幅では右端をボタンの手前まで寄せる） */
      x1: (typeof qSafeRight === 'function') ? qSafeRight(W * (narrow ? 0.925 : 0.93)) : W * 0.93,
      y0: H * (narrow ? 0.175 : 0.155),
      y1: H - Math.max(16, H * 0.065) - sqReserve()
    };
  }

  /* 高さが足りない画面では、見出しの2行目と凡例を省いて重なりを避ける */
  function sqShort() { return H < 220; }

  /* 文字サイズ（読みやすい大きさを優先し、狭い画面でも縮めすぎない） */
  function sqAxisFs() {
    return sqNarrow() ? Math.max(9.5, 9.8 * fx()) : Math.max(11, 10.0 * fx());
  }
  function sqNumFs() {
    return sqNarrow() ? Math.max(11, 11.0 * fx()) : Math.max(14, 12.0 * fx());
  }
  function sqSmallFs() { return sqAxisFs(); }
  /* 見出し・結論は 16px を下回らせない */
  function sqHeadFs() { return Math.max(16, 13.5 * fx()); }

  function sqTop(a, line1, line2) {
    var head = sqHeadFs();
    var y1 = Math.max(14, H * 0.078);
    text(line1, W / 2, y1, { size: head, weight: 700, alpha: a, maxWidth: W * 0.90 });
    if (line2 && !sqShort()) {
      text(line2, W / 2, y1 + head * 1.25, {
        size: sqAxisFs(), color: C.light, alpha: a * 0.95, maxWidth: W * 0.90
      });
    }
  }

  /* 狭い画面では短い見出しに差し替える（文字を縮めて逃げない） */
  function sqTop2(a, long, short, line2) {
    sqTop(a, sqNarrow() ? short : long, line2);
  }

  /* 前提条件を狭幅・低高画面でも必ず常設表示する見出し */
  function sqTopCond(a, long, short, cond) {
    var head = sqShort() ? Math.max(12.5, sqHeadFs() * 0.80) : sqHeadFs();
    var y1 = sqShort() ? 12 : Math.max(14, H * 0.068);
    text(sqNarrow() ? short : long, W / 2, y1, {
      size: head, weight: 700, alpha: a, maxWidth: W * 0.94
    });
    if (cond) {
      var y2 = sqShort() ? (y1 + head * 1.12) : (y1 + head * 1.22);
      text(cond, W / 2, y2, {
        size: sqShort() ? Math.max(9.5, sqAxisFs() * 0.95) : sqAxisFs(),
        color: C.indigo, weight: 700, alpha: a * 0.95, maxWidth: W * 0.96
      });
    }
  }

  function sqNote(str, x, y, a, opt) {
    opt = opt || {};
    text(str, x, y, {
      size: opt.size || sqSmallFs(),
      color: opt.color || C.light,
      alpha: a * (opt.alpha == null ? 1 : opt.alpha),
      align: opt.align || 'center',
      weight: opt.weight || 600,
      maxWidth: opt.maxWidth || W * 0.42
    });
  }

  function sqBar(x, y, w, h, fill, a) {
    if (w <= 0.4 || h <= 0.4 || a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
  }

  function sqDot(x, y, r, color, a) {
    if (a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function sqChip(cx, cy, w, h, label, opt) {
    opt = opt || {};
    var a = opt.alpha == null ? 1 : opt.alpha;
    if (a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = a;
    roundRectPath(cx - w / 2, cy - h / 2, w, h, Math.min(7, h * 0.28));
    ctx.fillStyle = opt.fill || '#FBF9F2';
    ctx.fill();
    ctx.strokeStyle = opt.stroke || 'rgba(34,34,34,.34)';
    ctx.lineWidth = Math.max(1, 1.2 * fx());
    ctx.stroke();
    ctx.restore();
    text(label, cx, cy + 0.5, {
      size: opt.size || sqNumFs(),
      color: opt.color || C.ink,
      weight: opt.weight || 700,
      alpha: a,
      maxWidth: w - 6
    });
  }

  /* 縦棒グラフの1本（朱/藍の塗り＋墨の輪郭） */
  function sqCol(x, y, w, h, kind, a) {
    if (h <= 0.3 || w <= 0.3 || a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = kind === 'verm' ? 'rgba(217,78,65,0.20)' : 'rgba(43,91,132,0.18)';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = kind === 'verm' ? C.verm : C.ink;
    ctx.lineWidth = Math.max(1, 1.1 * fx());
    ctx.strokeRect(x, y, w, h);
    ctx.restore();
  }

  /* 折れ線（点列）を墨で描く。dash も可 */
  function sqPoly(pts, a, opt) {
    if (!pts || pts.length < 2 || a <= 0.01) return;
    opt = opt || {};
    inkPts(pts, {
      color: opt.color || C.ink,
      width: opt.width || Math.max(1.5, 1.8 * fx()),
      jitter: opt.jitter == null ? 0.25 : opt.jitter,
      seed: opt.seed || 41,
      alpha: a,
      dash: opt.dash
    });
  }

  /* 目盛り付きの枠（x 軸・y 軸・目盛りラベル） */
  function sqAxes(g, a, opt) {
    opt = opt || {};
    var as = sqAxisFs();
    sqPoly([[g.x0, g.yb], [g.x1, g.yb]], a * 0.9, { width: Math.max(1.1, 1.3 * fx()), seed: 51, jitter: 0.2 });
    sqPoly([[g.x0, g.yb], [g.x0, g.yt]], a * 0.9, { width: Math.max(1.1, 1.3 * fx()), seed: 52, jitter: 0.2 });
    if (opt.yTicks) {
      for (var i = 0; i < opt.yTicks.length; i++) {
        var ty = opt.yTicks[i];
        var py = g.yb - ty.v * (g.yb - g.yt);
        sqPoly([[g.x0, py], [g.x0 + as * 0.45, py]], a * 0.55, { width: 1, seed: 53 + i, jitter: 0 });
        sqNote(ty.label, g.x0 - as * 0.55, py, a, { size: as, align: 'right', maxWidth: W * 0.2 });
      }
    }
    if (opt.xTicks) {
      for (var j = 0; j < opt.xTicks.length; j++) {
        var tx = opt.xTicks[j];
        var px = g.x0 + tx.v * (g.x1 - g.x0);
        sqPoly([[px, g.yb], [px, g.yb + as * 0.42]], a * 0.55, { width: 1, seed: 61 + j, jitter: 0 });
        sqNote(tx.label, px, g.yb + as * 1.25, a, { size: as, maxWidth: W * 0.3 });
      }
    }
  }

  /* ================================================================== */
  /* Scene 1：数の並びにひそむルール                                      */
  /* ================================================================== */

  /* --- 1-1：階段状に積み上がるブロック（a_n = n） ---------------------- */
  function sqDrawStairs(a) {
    var f = fx(), box = sqBox(), as = sqAxisFs(), num = sqNumFs();
    var w = box.x1 - box.x0, h = box.y1 - box.y0;
    var wide = sqWide();
    var plotW = wide ? w * 0.56 : w * 0.94;
    var baseY = box.y1 - Math.max(16, h * 0.11);
    var topY = box.y0 + h * 0.04;
    var unitRows = sqShort() ? 5.8 : 10.8;
    var u = Math.min(plotW / 8.4, (baseY - topY) / unitRows);
    var step = plotW / 6.3;
    var bw = Math.min(u * 0.80, step * 0.60);
    var i, p, cx, bh;

    sqTop2(a, '決まったルールで並ぶ数の列＝数列', '並んだ数の列＝数列', 'n番目の数を a\u2099 と書く（a\u2081=1, a\u2082=2, …）');

    /* 縦の目盛り（段数）。高さに余裕があるときだけ添える */
    if (!sqShort()) {
      for (i = 1; i <= 5; i++) {
        var ty = baseY - i * u;
        sqPoly([[box.x0 - as * 0.35, ty], [box.x0 + as * 0.30, ty]], a * 0.45, { width: 1, seed: 76 + i, jitter: 0 });
        sqNote(String(i), box.x0 - as * 0.55, ty, a * 0.85, { size: as, align: 'right', maxWidth: 22 });
      }
    }

    inkPts([[box.x0, baseY], [box.x0 + plotW + step * 0.7, baseY]], {
      color: C.ink, width: Math.max(1.2, 1.5 * f), jitter: 0.3, seed: 71, alpha: a * 0.85
    });

    var subNums = ['\u2081', '\u2082', '\u2083', '\u2084', '\u2085'];
    for (i = 0; i < 5; i++) {
      p = clamp(S.sq1Bar - i, 0, 1);
      if (p <= 0.01) continue;
      cx = box.x0 + step * 0.55 + i * step;
      bh = (i + 1) * u * easeOutCubic(p);
      sqCol(cx - bw / 2, baseY - bh, bw, bh, 'indigo', a);
      if (p > 0.55) {
        sqNote(String(i + 1), cx, baseY - bh - num * 0.85, a * p, {
          size: num, color: C.ink, weight: 700, maxWidth: step
        });
      }
      sqNote('a' + subNums[i], cx, baseY + as * 1.35, a, { size: as, maxWidth: step });
    }

    /* 6本目の位置に「10段目」を点線で予測表示 */
    var pr = S.sq1Pred;
    if (pr > 0.01) {
      var px = box.x0 + step * 0.55 + 5 * step;
      var room = baseY - topY;
      var predWanted = 10 * u;
      var cap = room * 0.86;
      var ph = Math.min(predWanted, cap) * pr;
      var cut = predWanted > cap + 1;      /* 画面に収まらないときは途中で切る */
      ctx.save();
      ctx.globalAlpha = a * 0.55 * pr;
      ctx.strokeStyle = C.verm;
      ctx.lineWidth = Math.max(1, 1.2 * f);
      ctx.setLineDash([4, 5]);
      ctx.strokeRect(px - bw / 2, baseY - ph, bw, ph);
      ctx.setLineDash([]);
      ctx.restore();
      sqNote('10', px, baseY - ph - num * 0.85, a * pr, {
        size: num, color: C.verm, weight: 700, maxWidth: step
      });
      if (cut && ph > num * 3.4) {
        /* まだ上へ伸びることを、枠の内側の小さな矢印で示す */
        lineWithArrow(px, baseY - ph + num * 2.9, px, baseY - ph + num * 1.4,
          C.verm, Math.max(1, 1.2 * f), a * pr * 0.8);
      }
      sqNote('a\u2081\u2080', px, baseY + as * 1.35, a * pr, { size: as, color: C.verm, maxWidth: step });
      sqNote('…', box.x0 + step * 0.55 + 4.4 * step, baseY - 2.6 * u, a * pr, {
        size: num, color: C.light, maxWidth: step
      });
    }

    if (wide) {
      var cxr = box.x0 + w * 0.80;
      sqNote('10段目は？', cxr, box.y0 + h * 0.26, a * pr, {
        size: num, weight: 700, color: C.ink, maxWidth: w * 0.30
      });
      text('10', cxr, box.y0 + h * 0.47, {
        size: num * 2.4, weight: 700, color: C.verm, alpha: a * pr, family: MATH_FONT
      });
      sqNote('5段目まで数えれば、', cxr, box.y0 + h * 0.66, a * pr, { size: as, maxWidth: w * 0.32 });
      sqNote('先も計算できる', cxr, box.y0 + h * 0.74, a * pr, { size: as, maxWidth: w * 0.32 });
    } else if (!sqShort()) {
      sqNote('規則が分かれば、ずっと先も計算できる', box.x0 + w / 2, baseY + as * 3.0, a * pr, {
        size: as, maxWidth: w * 0.94
      });
    }
  }

  /* --- 1-2：フィボナッチの正方形タイルと渦 ---------------------------- */
  /* 時計回りに並べたタイル（数学座標・1マス=1）と、各タイルの円弧の中心 */
  var SQ_FIB = [
    { x: 0, y: 0, s: 1, cx: 0, cy: 0, a0: 0 },
    { x: 1, y: 0, s: 1, cx: 1, cy: 1, a0: -90 },
    { x: 0, y: 1, s: 2, cx: 0, cy: 1, a0: 0 },
    { x: -3, y: 0, s: 3, cx: 0, cy: 0, a0: 90 },
    { x: -3, y: -5, s: 5, cx: 2, cy: 0, a0: 180 },
    { x: 2, y: -5, s: 8, cx: 2, cy: 3, a0: -90 },
    { x: -3, y: 3, s: 13, cx: -3, cy: 3, a0: 0 }
  ];

  /* 高さが足りない画面では、渦の代わりに値の棒グラフで見せる */
  function sqDrawFiboBars(a, box) {
    var f = fx(), as = sqAxisFs(), num = sqNumFs();
    var w = box.x1 - box.x0, h = box.y1 - box.y0;
    var vals = [1, 1, 2, 3, 5, 8, 13];
    var baseY = box.y1 - Math.max(14, h * 0.09);
    var topY = box.y0 + h * 0.08;
    var bw = (w * 0.96) / 7;
    var x0 = box.x0 + w * 0.02;
    var i;
    for (i = 0; i < 7; i++) {
      var p = clamp(S.sq1Sq - i, 0, 1);
      if (p <= 0.01) continue;
      var hh = (vals[i] / 13) * (baseY - topY) * easeOutCubic(p);
      var x = x0 + i * bw;
      sqCol(x + bw * 0.20, baseY - hh, bw * 0.60, hh, i >= 5 ? 'verm' : 'indigo', a);
      if (p > 0.5) {
        sqNote(String(vals[i]), x + bw * 0.5, baseY - hh - num * 0.85, a * p, {
          size: num, weight: 700, color: i >= 5 ? C.verm : C.ink, maxWidth: bw
        });
      }
    }
    inkPts([[x0, baseY], [x0 + bw * 7, baseY]], {
      color: C.ink, width: Math.max(1.1, 1.4 * f), jitter: 0.25, seed: 314, alpha: a * 0.85
    });
    sqNote('前の2つを足すと、次の数', box.x0 + w / 2, baseY + as * 1.5, a, { size: as, maxWidth: w * 0.94 });
  }

  function sqDrawFibo(a) {
    var f = fx(), box = sqBox(), as = sqAxisFs();
    var w = box.x1 - box.x0, h = box.y1 - box.y0;
    var wide = W >= 700;
    var sideW = wide ? w * 0.26 : 0;
    var areaW = w - sideW;
    var y0 = box.y0 + h * 0.03, y1 = box.y1 - Math.max(16, h * 0.06);
    var s = Math.min(areaW / 14.2, (y1 - y0) / 21.8);
    var ccx = box.x0 + areaW / 2, ccy = (y0 + y1) / 2;
    var i, k;

    function X(x) { return ccx + (x - 3.5) * s; }
    function Y(y) { return ccy - (y - 5.5) * s; }

    sqTop2(a, 'フィボナッチ数列：前の2つを足して次を作る', '前の2つを足して次を作る',
      '正方形を並べて弧を描くと、自然界の渦になる');

    if (sqShort()) { sqDrawFiboBars(a, box); return; }

    for (i = 0; i < 7; i++) {
      var it = SQ_FIB[i];
      var p = clamp(S.sq1Sq - i, 0, 1);
      if (p <= 0.01) continue;
      var half = it.s * s * 0.5 * p;
      var mx = X(it.x + it.s / 2), my = Y(it.y + it.s / 2);
      var x0 = mx - half, yy0 = my - half, side = half * 2;
      ctx.save();
      ctx.globalAlpha = a * (0.35 + 0.65 * p);
      ctx.strokeStyle = 'rgba(34,34,34,.72)';
      ctx.lineWidth = Math.max(1, 1.15 * f);
      ctx.strokeRect(x0, yy0, side, side);
      ctx.restore();
      if (side > 18) {
        sqNote(String(it.s), mx, my, a * p, {
          size: Math.max(10, Math.min(15, side * 0.30)), weight: 700, color: C.ink, maxWidth: side - 4
        });
      }
      /* 渦（各タイルの90度の円弧） */
      var ap = clamp((S.sq1Sq - (i + 0.35)) / 0.65, 0, 1);
      if (ap > 0.01) {
        var pts = [];
        for (k = 0; k <= 10; k++) {
          var ang = (it.a0 + 90 * ap * k / 10) * Math.PI / 180;
          pts.push([X(SQ_FIB[i].cx + it.s * Math.cos(ang)), Y(SQ_FIB[i].cy + it.s * Math.sin(ang))]);
        }
        sqPoly(pts, a * 0.95, { color: C.verm, width: Math.max(1.6, 2.0 * f), seed: 300 + i, jitter: 0.2 });
      }
    }

    if (wide) {
      var lx = box.x1 - sideW * 0.52;
      var ly = box.y0 + h * 0.22;
      var gap = Math.min(h * 0.082, 34);
      sqNote('フィボナッチ数', lx, ly - gap * 0.95, a, { size: as, maxWidth: sideW });
      var vals = [1, 1, 2, 3, 5, 8, 13];
      for (i = 0; i < 7; i++) {
        var vis = clamp(S.sq1Sq - i, 0, 1);
        if (vis <= 0.01) continue;
        text(String(vals[i]), lx, ly + i * gap, {
          size: sqNumFs(), weight: 700, alpha: a * vis, color: i >= 5 ? C.verm : C.ink,
          family: MATH_FONT, maxWidth: sideW * 0.6
        });
        if (i > 0) {
          sqNote('+', lx - sideW * 0.32, ly + (i - 0.5) * gap, a * vis, { size: as, maxWidth: 18 });
        }
      }
    } else {
      sqNote('1辺が 1,1,2,3,5,8,13 の正方形', box.x0 + w / 2, y1 + as * 1.2, a, { size: as, maxWidth: w * 0.94 });
    }
  }

  /* --- 1-3：フィボナッチの隣り合う比が黄金比へ近づく ------------------ */
  var SQ_GOL = [
    { f: '2 ÷ 1', v: '2.0' },
    { f: '3 ÷ 2', v: '1.5' },
    { f: '5 ÷ 3', v: '1.67' },
    { f: '8 ÷ 5', v: '1.6' },
    { f: '13 ÷ 8', v: '1.625' }
  ];

  function sqDrawGolden(a) {
    var f = fx(), box = sqBox(), as = sqAxisFs(), num = sqNumFs();
    var w = box.x1 - box.x0, h = box.y1 - box.y0;
    var wide = W >= 700;
    var i, k;

    sqTop2(a, '隣り合う比は、黄金比 1.618… に近づく', '比は黄金比に近づく',
      'フィボナッチ数列の隣どうしを、割ってみる');

    if (sqShort()) {
      /* 高さが足りない画面：正方形を左、比を右に詰めて並べる */
      var cw = w * 0.42, chh = h * 0.98;
      var cs = Math.min(cw / 13.6, chh / 21.6);
      var cccx = box.x0 + cw / 2, cccy = (box.y0 + box.y1) / 2;
      var Xs = function (x) { return cccx + (x - 3.5) * cs; };
      var Ys = function (y) { return cccy - (y - 5.5) * cs; };
      for (i = 0; i < 7; i++) {
        var itc = SQ_FIB[i];
        var pc = clamp(S.sq1GolSq - i, 0, 1);
        if (pc <= 0.01) continue;
        var hc = itc.s * cs * 0.5 * easeOutCubic(pc);
        var mcx = Xs(itc.x + itc.s / 2), mcy = Ys(itc.y + itc.s / 2);
        ctx.save();
        ctx.globalAlpha = a * (0.30 + 0.55 * pc);
        ctx.strokeStyle = 'rgba(34,34,34,.62)';
        ctx.lineWidth = Math.max(1, 1.0 * f);
        ctx.strokeRect(mcx - hc, mcy - hc, hc * 2, hc * 2);
        ctx.restore();
      }
      if (S.sq1GolSp > 0.01) {
        var cpts = [];
        for (i = 0; i < 7 && S.sq1GolSp * 7 - i > 0.001; i++) {
          var itc2 = SQ_FIB[i];
          var segc = clamp(S.sq1GolSp * 7 - i, 0, 1);
          for (k = 0; k <= 5; k++) {
            var angc = (itc2.a0 + 90 * segc * k / 5) * Math.PI / 180;
            cpts.push([Xs(itc2.cx + itc2.s * Math.cos(angc)), Ys(itc2.cy + itc2.s * Math.sin(angc))]);
          }
        }
        sqPoly(cpts, a * 0.32, { color: C.verm, width: Math.max(1, 1.2 * f), seed: 331, jitter: 0.15 });
      }
      var rlx0 = box.x0 + cw + w * 0.04, rlx1 = box.x1;
      var rly0 = box.y0 + chh * 0.17;
      var rgap = Math.min(chh * 0.155, 20);
      var rhot = clamp(Math.ceil(S.sq1GolRat) - 1, 0, 4);
      for (i = 0; i < 5; i++) {
        var rvis = clamp(S.sq1GolRat - i, 0, 1);
        if (rvis <= 0.01) continue;
        var rry = rly0 + i * rgap;
        text(SQ_GOL[i].f, rlx0, rry, {
          size: as, weight: 600, alpha: a * rvis, color: C.ink, align: 'left', maxWidth: (rlx1 - rlx0) * 0.48
        });
        text('= ' + SQ_GOL[i].v, rlx1, rry, {
          size: as, weight: 700, alpha: a * rvis, align: 'right',
          color: i === rhot ? C.verm : C.ink, maxWidth: (rlx1 - rlx0) * 0.52
        });
      }
      if (a * S.sq1GolTxt > 0.01) {
        text('1.618…', rlx1, rly0 + 5.4 * rgap, {
          size: Math.max(12, num), weight: 700, alpha: a * S.sq1GolTxt, color: C.verm,
          align: 'right', family: MATH_FONT, maxWidth: rlx1 - rlx0
        });
      }
      return;
    }

    var sideW = wide ? w * 0.40 : 0;
    var areaW = wide ? w - sideW : w * 0.94;
    var areaH = h * (wide ? 0.90 : 0.62);
    var areaX = box.x0 + (wide ? 0 : w * 0.03);
    var areaY = box.y0 + h * (wide ? 0.05 : 0.02);
    var s = Math.min(areaW / 14.2, areaH / 21.8);
    var ccx = areaX + areaW / 2, ccy = areaY + areaH / 2;
    function X(x) { return ccx + (x - 3.5) * s; }
    function Y(y) { return ccy - (y - 5.5) * s; }

    /* 1,1,2,3,5,8,13 の正方形を1枚ずつ並べる */
    for (i = 0; i < 7; i++) {
      var it = SQ_FIB[i];
      var p = clamp(S.sq1GolSq - i, 0, 1);
      if (p <= 0.01) continue;
      var half = it.s * s * 0.5 * easeOutCubic(p);
      var mx = X(it.x + it.s / 2), my = Y(it.y + it.s / 2);
      ctx.save();
      ctx.globalAlpha = a * (0.30 + 0.55 * p);
      ctx.strokeStyle = 'rgba(34,34,34,.62)';
      ctx.lineWidth = Math.max(1, 1.1 * f);
      ctx.strokeRect(mx - half, my - half, half * 2, half * 2);
      ctx.restore();
      if (half * 2 > 17) {
        sqNote(String(it.s), mx, my, a * p * 0.9, {
          size: Math.max(9.5, Math.min(14, half * 0.62)), weight: 700, maxWidth: half * 2 - 3
        });
      }
    }

    /* 最後に、正方形を結ぶ螺旋を薄く描く */
    var sp = S.sq1GolSp;
    if (sp > 0.01) {
      var pts = [];
      for (i = 0; i < 7 && sp * 7 - i > 0.001; i++) {
        var it2 = SQ_FIB[i];
        var seg = clamp(sp * 7 - i, 0, 1);
        for (k = 0; k <= 8; k++) {
          var ang = (it2.a0 + 90 * seg * k / 8) * Math.PI / 180;
          pts.push([X(it2.cx + it2.s * Math.cos(ang)), Y(it2.cy + it2.s * Math.sin(ang))]);
        }
      }
      sqPoly(pts, a * 0.32, { color: C.verm, width: Math.max(1.2, 1.5 * f), seed: 330, jitter: 0.15 });
    }

    var ga = a * S.sq1GolTxt;
    var hot = clamp(Math.ceil(S.sq1GolRat) - 1, 0, 4);

    if (wide) {
      /* 右側：隣り合う比の一覧と、黄金比 */
      var lx0 = box.x0 + areaW + w * 0.025;
      var lx1 = box.x1;
      var ly0 = box.y0 + h * 0.20;
      var gap = Math.min(h * 0.088, 40);
      sqNote('隣り合う比', (lx0 + lx1) / 2, ly0 - gap * 0.92, a, {
        size: as, color: C.light, maxWidth: lx1 - lx0
      });
      for (i = 0; i < 5; i++) {
        var vis = clamp(S.sq1GolRat - i, 0, 1);
        if (vis <= 0.01) continue;
        var ry = ly0 + i * gap;
        text(SQ_GOL[i].f, lx0, ry, {
          size: num, weight: 600, alpha: a * vis, color: C.ink, align: 'left', maxWidth: (lx1 - lx0) * 0.46
        });
        text('= ' + SQ_GOL[i].v, lx1, ry, {
          size: num, weight: 700, alpha: a * vis, align: 'right',
          color: i === hot ? C.verm : C.ink, maxWidth: (lx1 - lx0) * 0.54
        });
      }
      var gy = ly0 + 5 * gap + gap * 0.62;
      if (ga > 0.01) {
        sqNote('黄金比', (lx0 + lx1) / 2, gy - num * 1.20, ga, { size: as, color: C.verm });
        text('1.618…', (lx0 + lx1) / 2, gy, {
          size: Math.max(18, 19 * f), weight: 700, alpha: ga, color: C.verm,
          family: MATH_FONT, maxWidth: lx1 - lx0
        });
        sqNote('貝殻の渦や、ひまわりの種にも', (lx0 + lx1) / 2, gy + num * 1.55, ga,
          { size: as, maxWidth: lx1 - lx0 });
      }
    } else {
      /* 下側：比の数値を横一列に */
      var sw = (w * 0.96) / 5;
      var ryV = areaY + areaH + Math.max(26, h * 0.05);
      for (i = 0; i < 5; i++) {
        var vis2 = clamp(S.sq1GolRat - i, 0, 1);
        if (vis2 <= 0.01) continue;
        var cx = areaX + sw * (i + 0.5);
        sqNote(SQ_GOL[i].f, cx, ryV - num * 1.15, a * vis2 * 0.85, {
          size: as, maxWidth: sw - 4
        });
        text(SQ_GOL[i].v, cx, ryV, {
          size: Math.min(num, Math.max(10, sw * 0.46)), weight: 700, alpha: a * vis2,
          color: i === hot ? C.verm : C.ink, maxWidth: sw - 4
        });
        if (i < 4) {
          var arr = clamp(S.sq1GolRat - i - 0.5, 0, 1);
          if (arr > 0.01) sqNote('→', cx + sw / 2, ryV, a * arr * 0.8, { size: as, maxWidth: 14 });
        }
      }
      if (ga > 0.01) {
        text('黄金比 1.618…', box.x0 + w / 2, ryV + num * 1.65, {
          size: Math.max(16, sqHeadFs() * 0.95), weight: 700, alpha: ga, color: C.verm,
          family: MATH_FONT, maxWidth: w
        });
        sqNote('貝殻の渦や、ひまわりの種にも', box.x0 + w / 2, ryV + num * 3.0, ga, {
          size: as, maxWidth: w * 0.94
        });
      }
    }
  }

  /* --- 1-4：漸化式（a_n → a_{n+1}）の連鎖 ---------------------------- */
  function sqDrawChain(a) {
    var f = fx(), box = sqBox(), as = sqAxisFs(), num = sqNumFs();
    var w = box.x1 - box.x0, h = box.y1 - box.y0;
    var rows = [
      { y: box.y0 + h * 0.32, label: '+3 ルール', formula: '次の数 = 今の数 + 3', vals: [2, 5, 8, 11], col: C.indigo },
      { y: box.y0 + h * 0.70, label: '×3 ルール', formula: '次の数 = 今の数 × 3', vals: [1, 3, 9, 27], col: C.verm }
    ];
    var chipW = Math.min(w * 0.20, 108);
    var gap = Math.min(w * 0.06, 40);
    var totalW = chipW * 4 + gap * 3;
    var x0 = box.x0 + (w - totalW) / 2;
    var chipH = Math.min(Math.max(28, h * 0.18), 54);
    var i, r;

    sqTop2(a, 'a(n) から a(n+1) を決める式＝漸化式', 'a(n) → a(n+1) の式＝漸化式',
      '最初の数と、次の1歩のルールだけあればよい');

    for (r = 0; r < 2; r++) {
      var row = rows[r];
      sqNote(row.label, box.x0 + w / 2, row.y - chipH * 0.96, a, {
        size: sqAxisFs(), color: row.col, weight: 700, maxWidth: totalW
      });
      for (i = 0; i < 4; i++) {
        var vis = clamp(S.sq1Chain * 8 - (r * 4 + i), 0, 1);
        var cx = x0 + chipW / 2 + i * (chipW + gap);
        if (vis > 0.02) {
          sqChip(cx, row.y, chipW, chipH, String(row.vals[i]), {
            alpha: a * vis, size: sqNumFs(), color: row.col,
            stroke: 'rgba(34,34,34,.40)'
          });
        }
        if (i < 3) {
          var v2 = clamp(S.sq1Chain * 8 - (r * 4 + i + 0.5), 0, 1);
          if (v2 > 0.02) {
            lineWithArrow(cx + chipW / 2 + 2, row.y, cx + chipW / 2 + gap - 2, row.y,
              row.col, Math.max(1.1, 1.4 * f), a * v2 * 0.9);
            sqNote(r === 0 ? '+3' : '×3', cx + chipW / 2 + gap / 2, row.y - num * 0.95, a * v2 * 0.9, {
              size: as, color: row.col, maxWidth: gap + 8
            });
          }
        }
      }
      if (!sqShort()) {
        sqNote(row.formula, box.x0 + w / 2, row.y + chipH * 1.05,
          a * clamp(S.sq1Chain * 2 - r * 0.6, 0, 1) * 0.9, {
            size: as, maxWidth: totalW, align: 'center'
          });
      }
    }

    if (S.sq1Card > 0.01) {
      text('ルールが分かれば、ずっと先も1歩ずつたどれる', box.x0 + w / 2, box.y1 - h * 0.03, {
        size: sqAxisFs() * 0.95, color: C.light, alpha: a * S.sq1Card,
        maxWidth: w * 0.94
      });
    }
  }

  /* ================================================================== */
  /* Scene 2：足し算の並び・かけ算の並び                                  */
  /* ================================================================== */
  function sqMiniBars(g, vals, opt) {
    opt = opt || {};
    var as = sqAxisFs(), num = sqNumFs(), f = fx();
    var a = opt.alpha == null ? 1 : opt.alpha;
    var n = vals.length;
    var bw = (g.x1 - g.x0) / n;
    var maxV = opt.max || 1;
    var baseY = g.y1;
    var room = (g.y1 - g.y0) * 0.86;      /* 値ラベルのぶんを上に空ける */
    for (var i = 0; i < n; i++) {
      var p = clamp((opt.prog == null ? 1 : opt.prog) * n - i, 0, 1);
      if (p <= 0.01) continue;
      var hh = (vals[i] / maxV) * room * easeOutCubic(p);
      var x = g.x0 + i * bw + bw * 0.16;
      sqCol(x, baseY - hh, bw * 0.68, hh, opt.kind || 'indigo', a);
      if (p > 0.5 && (!opt.endsOnly || i === 0 || i === n - 1)) {
        var ly = clamp(baseY - hh - num * 0.85, g.y0 + num * 0.6, baseY - num * 0.35);
        text(opt.fmt ? opt.fmt(vals[i]) : String(vals[i]), x + bw * 0.34, ly, {
          size: Math.min(num, Math.max(9.5, bw * 0.62)), color: opt.kind === 'verm' ? C.verm : C.ink,
          alpha: a * p, weight: 700, maxWidth: bw * 0.94
        });
      }
    }
    sqPoly([[g.x0, baseY], [g.x1, baseY]], a * 0.85, { width: Math.max(1.1, 1.3 * f), seed: 81 });
    if (opt.title) {
      sqNote(opt.title, (g.x0 + g.x1) / 2, g.y0 - as * 1.75, a, {
        size: sqAxisFs(), color: opt.kind === 'verm' ? C.verm : C.ink, weight: 700,
        maxWidth: g.x1 - g.x0
      });
    }
    if (opt.sub && !sqNarrow()) {
      sqNote(opt.sub, (g.x0 + g.x1) / 2, baseY + as * 1.35, a, { size: as, maxWidth: g.x1 - g.x0 });
    }
  }

  function sqDrawArith(a) {
    var box = sqBox(), as = sqAxisFs(), f = fx();
    var w = box.x1 - box.x0, h = box.y1 - box.y0;
    var gapX = w * 0.07;
    var panelW = (w - gapX) / 2;
    var gy0 = box.y0 + h * 0.22;
    var gy1 = box.y1 - h * 0.16;
    var defs = [
      { vals: [2, 4, 6, 8, 10], kind: 'indigo', max: 10, title: '等差数列（+2ずつ）', sub: '+2 ずつ足す並び' },
      { vals: [2, 6, 18, 54, 162], kind: 'verm', max: 162, title: '等比数列（×3ずつ）', sub: '×3 ずつかける並び' }
    ];
    var i;

    sqTop2(a, '足していく等差数列、かけていく等比数列', '等差数列と等比数列',
      '');

    for (i = 0; i < 2; i++) {
      var g = {
        x0: box.x0 + i * (panelW + gapX), x1: box.x0 + i * (panelW + gapX) + panelW,
        y0: gy0, y1: gy1
      };
      sqMiniBars(g, defs[i].vals, {
        alpha: a, kind: defs[i].kind, max: defs[i].max, prog: S.sq2Arith,
        title: defs[i].title, sub: defs[i].sub, endsOnly: sqNarrow()
      });
    }

    if (S.sq2Sum > 0.01) {
      var cy = box.y1 - h * 0.015;
      text(sqNarrow() ? '全部の合計 ＝ Σ（シグマ）：Σ k = 1+2+…+n' : '全部の合計を Σ（シグマ）で表す：Σ k = 1 + 2 + … + n',
        box.x0 + w / 2, cy, {
          size: sqNumFs(), color: C.verm, weight: 700, alpha: a * S.sq2Sum, maxWidth: w * 0.96
        });
    }
  }

  function sqDrawRatio(a) {
    var box = sqBox(), as = sqAxisFs();
    var w = box.x1 - box.x0, h = box.y1 - box.y0;
    var defs = [
      { vals: [1, 0.6, 0.36, 0.22, 0.13], max: 1, kind: 'indigo', col: C.indigo, title: '公比 0.6', sum: 'S5 = 2.31' },
      { vals: [1, 1.6, 2.56, 4.1, 6.55], max: 6.55, kind: 'verm', col: C.verm, title: '公比 1.6', sum: 'S5 = 15.8' }
    ];
    var narrow = sqNarrow();
    var gapX = w * 0.07;
    var panelW = (w - gapX) / 2;
    var gy0 = box.y0 + h * 0.22;
    var gy1 = box.y1 - h * 0.22;
    var i;

    sqTop2(a, '公比が1より小さいか大きいかで、未来が変わる', '公比で未来が変わる',
      '等比数列 a_n = a1 × r^(n-1)');

    for (i = 0; i < 2; i++) {
      var g = {
        x0: box.x0 + i * (panelW + gapX), x1: box.x0 + i * (panelW + gapX) + panelW,
        y0: gy0, y1: gy1
      };
      var p = clamp(S.sq2Ratio * 2 - i, 0, 1);
      sqMiniBars(g, defs[i].vals, {
        alpha: a * (0.45 + 0.55 * p), kind: defs[i].kind, max: defs[i].max, prog: p,
        fmt: function (v) { return v < 10 ? v.toFixed(v < 1 ? 2 : 1) : String(Math.round(v)); },
        title: defs[i].title, endsOnly: narrow
      });
      if (p > 0.35) {
        sqNote(defs[i].sum, (g.x0 + g.x1) / 2, gy1 + as * 1.8, a * p, {
          size: sqNumFs(), color: defs[i].col, weight: 700, maxWidth: g.x1 - g.x0
        });
        if (!narrow) {
          sqNote(i === 0 ? '足すほど増えない（頭打ち）' : '足すほど急に増える',
            (g.x0 + g.x1) / 2, gy1 + as * 3.6, a * p, { size: as, maxWidth: g.x1 - g.x0 });
        }
      }
    }
  }

  /* --- 2-3：1から100までを長方形に並べ替える（ガウス） ---------------- */
  function sqDrawGauss(a) {
    var f = fx(), box = sqBox(), as = sqAxisFs(), num = sqNumFs();
    var w = box.x1 - box.x0, h = box.y1 - box.y0;
    var x0 = box.x0 + w * 0.04;
    var barsW = w * 0.92;
    var baseY = box.y1 - Math.max(16, h * 0.08);
    var topY = box.y0 + h * 0.30;
    var unit = (baseY - topY) / 108;
    var n = 100;
    var bw = barsW / n;
    var i, h1, h2;

    sqTop(a, '1 + 2 + … + 100 = 5050', '階段を逆さにもう1つ重ねると、高さ101・幅100の長方形になる');

    for (i = 1; i <= n; i++) {
      var px = x0 + (i - 1) * bw;
      h1 = i * unit * easeOutCubic(clamp(S.sq2Part, 0, 1));
      sqBar(px, baseY - h1, Math.max(1, bw * 0.86), h1, 'rgba(43,91,132,0.34)', a);
      h2 = (101 - i) * unit * S.sq2Pair;
      if (S.sq2Pair > 0.01 && h2 > 0.3) {
        sqBar(px, baseY - h1 - h2, Math.max(1, bw * 0.86), h2, 'rgba(217,78,65,0.28)', a);
      }
    }

    sqNote('1', x0 + bw * 0.5, baseY + as * 1.35, a, { size: as, maxWidth: 26 });
    sqNote('2', x0 + bw * 5.5, baseY + as * 1.35, a * 0.7, { size: as, maxWidth: 26 });
    sqNote('99', x0 + barsW - bw * 6.5, baseY + as * 1.35, a * 0.7, { size: as, maxWidth: 34 });
    sqNote('100', x0 + barsW - bw * 0.5, baseY + as * 1.35, a, { size: as, maxWidth: 46 });

    var topLineY = baseY - 101 * unit;
    if (S.sq2Pair > 0.5) {
      var pa = clamp((S.sq2Pair - 0.5) / 0.5, 0, 1);
      ctx.save();
      ctx.globalAlpha = a * pa * 0.58;
      ctx.strokeStyle = C.verm;
      ctx.lineWidth = Math.max(1, 1.3 * f);
      ctx.setLineDash([5, 5]);
      ctx.strokeRect(x0, topLineY, barsW, baseY - topLineY);
      ctx.restore();
      /* 左右端で「1+100=101」「100+1=101」を示す */
      if (!sqNarrow()) {
        sqNote('1+100 = 101', x0 + as * 0.4, topLineY - as * 1.1, a * pa, {
          size: as, align: 'left', color: C.verm, weight: 700, maxWidth: w * 0.30
        });
        sqNote('100+1 = 101', x0 + barsW - as * 0.4, topLineY - as * 1.1, a * pa, {
          size: as, align: 'right', color: C.verm, weight: 700, maxWidth: w * 0.30
        });
      }
      sqNote('高さ 101 × 幅 100 の長方形の半分（÷2）', box.x0 + w / 2,
        topLineY + (baseY - topLineY) * 0.5, a * pa * 0.95, {
          size: sqNarrow() ? as : sqNumFs(), color: C.ink, weight: 700, maxWidth: barsW * 0.92
        });
    }
    if (S.sq2Sum100 > 0.01) {
      text('101 × 50組（= 101 × 100 ÷ 2）= 5050', box.x0 + w / 2, topLineY - num * 2.2, {
        size: sqNarrow() ? sqNumFs() : sqHeadFs() * 0.95, weight: 700, alpha: a * S.sq2Sum100,
        color: C.verm, family: MATH_FONT, maxWidth: w * 0.96
      });
    }
  }

  /* --- 2-4：体験（公比 r を動かす） ---------------------------------- */
  function sqDrawPlay2(a) {
    var f = fx(), box = sqBox(), as = sqAxisFs(), num = sqNumFs();
    var w = box.x1 - box.x0, h = box.y1 - box.y0;
    var r = S.sqdR;
    var y0 = box.y0 + h * (sqShort() ? 0.24 : 0.20), baseY = box.y1 - Math.max(16, h * 0.08);
    var vals = [], sum = 0, i, mx = 1;
    for (i = 0; i < 8; i++) { var v = Math.pow(r, i); vals.push(v); sum += v; mx = Math.max(mx, v); }
    var bw = (w * 0.94) / 8;
    var x0 = box.x0 + w * 0.03;

    var topY = sqShort() ? 13 : Math.max(15, H * 0.072);
    var hfs = sqShort() ? Math.max(13, sqHeadFs() * 0.82) : sqHeadFs();
    text('r = ' + r.toFixed(1), box.x0 + w * 0.02, topY, {
      size: hfs, weight: 700, alpha: a, align: 'left', maxWidth: w * 0.34
    });
    text('S8 = ' + (sum < 100 ? sum.toFixed(2) : Math.round(sum)), box.x0 + w * 0.98, topY, {
      size: hfs, weight: 700, alpha: a, align: 'right', color: C.verm, maxWidth: w * 0.52
    });
    /* 前提常設：初項1・公比r・8項合計 */
    text('条件：初項 1・公比 r の等比数列（8項の合計 S8）', W / 2,
      sqShort() ? (topY + hfs * 1.15) : (topY + hfs * 1.28), {
        size: sqShort() ? Math.max(9.5, as * 0.95) : as,
        color: C.indigo, weight: 700, alpha: a * 0.95, maxWidth: W * 0.96
      });

    for (i = 0; i < 8; i++) {
      var hh = (vals[i] / mx) * (baseY - y0);
      var x = x0 + i * bw;
      sqCol(x + bw * 0.18, baseY - hh, bw * 0.64, hh, 'indigo', a);
      var vtxt = sqNarrow()
        ? (vals[i] < 10 ? vals[i].toFixed(1) : String(Math.round(vals[i])))
        : (vals[i] < 100 ? vals[i].toFixed(2) : String(Math.round(vals[i])));
      text(vtxt, x + bw * 0.5, clamp(baseY - hh - num * 0.9, y0 - num * 0.2, baseY - num * 0.35), {
        size: Math.min(num, Math.max(9.5, bw * 0.62)), alpha: a, weight: 700, maxWidth: bw,
        color: S.sqdR >= 1 ? C.ink : C.indigo
      });
      sqNote(String(i + 1), x + bw * 0.5, baseY + as * 1.4, a, { size: as, maxWidth: bw });
    }
    inkPts([[x0, baseY], [x0 + bw * 8, baseY]], {
      color: C.ink, width: Math.max(1.1, 1.4 * f), jitter: 0.25, seed: 91, alpha: a * 0.85
    });
    sqNote('項の番号 n', box.x0 + w / 2, baseY + as * 3.0, a, { size: as, maxWidth: w * 0.8 });
  }

  /* ================================================================== */
  /* Scene 3：お金の積立とローンの設計図                                  */
  /* ================================================================== */
  function sq3Balances(rPct, n) {
    var r = 1 + rPct / 100, A = 0, out = [0];
    for (var i = 1; i <= n; i++) { A = r * A + 10; out.push(A); }
    return out;
  }
  function sq3Loan(n) {
    var B = 1000, out = [1000];
    for (var i = 1; i <= n; i++) {
      B = 1.03 * B - 117.24;
      out.push(Math.max(0, B));
    }
    return out;
  }
  function sq3Pension() {
    var pv = 120 * (1 - Math.pow(1.02, -20)) / 0.02;   /* 漸化式 P(n+1)=1.02*P(n)-120 が20年で0になる初期元本 */
    var seq = [pv], p = pv, i;
    for (i = 1; i <= 20; i++) {
      p = 1.02 * p - 120;
      seq.push(Math.max(0, p));
    }
    return { take: 2400, need: pv, seq: seq };
  }

  function sqDrawSave(a) {
    var f = fx(), box = sqBox(), as = sqAxisFs(), num = sqNumFs();
    var w = box.x1 - box.x0, h = box.y1 - box.y0;
    var rate = S.sq3R;
    var A = sq3Balances(rate, 20);
    var maxA = Math.max(A[20], 10);
    var y0 = box.y0 + h * 0.16, baseY = box.y1 - Math.max(20, h * 0.11);
    var bw = (w * 0.94) / 20;
    var x0 = box.x0 + w * 0.03;
    var i;

    sqTop(a, 'A(n+1) = ' + (1 + rate / 100).toFixed(2) + ' × A(n) + 10（万円）',
      '毎年10万円を積み立て、年利 ' + rate.toFixed(1) + '% で運用する');

    /* 凡例（高さに余裕があるときだけ。狭い画面は注記にまとめる） */
    if (!sqShort()) {
      var lgY = box.y0 - h * 0.025;
      sqBar(box.x1 - w * 0.34, lgY - 5, 11, 11, 'rgba(43,91,132,0.35)', a);
      sqNote('元本', box.x1 - w * 0.34 + 16, lgY, a, { size: as, align: 'left', maxWidth: w * 0.18 });
      sqBar(box.x1 - w * 0.15, lgY - 5, 11, 11, 'rgba(217,78,65,0.40)', a);
      sqNote('利息', box.x1 - w * 0.15 + 16, lgY, a, { size: as, align: 'left', maxWidth: w * 0.16 });
    }

    for (i = 1; i <= 20; i++) {
      var p = clamp(S.sq3N - (i - 1), 0, 1);
      if (p <= 0.01) continue;
      var pr = (i * 10 / maxA) * (baseY - y0) * p;
      var it = ((A[i] - i * 10) / maxA) * (baseY - y0) * p;
      var x = x0 + (i - 1) * bw;
      sqBar(x + bw * 0.14, baseY - pr, bw * 0.72, pr, 'rgba(43,91,132,0.28)', a);
      sqBar(x + bw * 0.14, baseY - pr - it, bw * 0.72, it, 'rgba(217,78,65,0.30)', a);
    }
    inkPts([[x0, baseY], [x0 + bw * 20, baseY]], {
      color: C.ink, width: Math.max(1.1, 1.4 * f), jitter: 0.25, seed: 101, alpha: a * 0.85
    });
    for (i = 0; i <= 20; i += 5) {
      var px = x0 + i * bw;
      sqNote(i === 0 ? '0年' : String(i) + '年', px, baseY + as * 1.45, a, { size: as, maxWidth: bw * 4 });
    }

    if (S.sq3Fin > 0.01) {
      var fa = a * S.sq3Fin;
      var total = A[20];
      if (!sqShort()) {
        text(Math.round(total) + '万円', box.x0 + w / 2, y0 - num * 1.25, {
          size: Math.max(14, 16 * f), weight: 700, alpha: fa, color: C.verm, maxWidth: w * 0.7
        });
      }
      var lab = Math.round(total) + '万円（元本200万＋利息' + Math.round(total - 200) + '万）';
      sqNote(lab, box.x0 + w / 2, baseY + as * (sqShort() ? 3.0 : 3.5), fa, {
        size: sqAxisFs(), maxWidth: w * 0.98
      });
    }
  }

  function sqDrawLoan(a) {
    var f = fx(), box = sqBox(), as = sqAxisFs(), num = sqNumFs();
    var w = box.x1 - box.x0, h = box.y1 - box.y0;
    var B = sq3Loan(10);
    var y0 = box.y0 + h * (sqNarrow() ? 0.28 : 0.20), baseY = box.y1 - Math.max(20, h * 0.11);
    var bw = (w * 0.94) / 11;
    var x0 = box.x0 + w * 0.03;
    var i, p, hh;

    sqTop(a, 'B(n+1) = 1.03 × B(n) − 117.2（万円）', '借入1000万円・年利3%・毎年117.2万円を返す');

    for (i = 0; i <= 10; i++) {
      p = clamp(S.sq3Loan - i, 0, 1);
      if (p <= 0.01) continue;
      hh = (B[i] / 1000) * (baseY - y0) * easeOutCubic(p);
      var x = x0 + i * bw;
      sqCol(x + bw * 0.20, baseY - hh, bw * 0.60, hh, i <= 2 ? 'verm' : 'indigo', a);
      if (i === 0 || i === 10 || (p > 0.6 && (!sqNarrow() || i === 5))) {
        sqNote(i === 0 ? '1000' : String(Math.round(B[i])), x + bw * 0.5, baseY - hh - sqNumFs() * 0.95, a * p, {
          size: Math.min(sqNumFs(), Math.max(9.5, bw * 0.70)), weight: 700, maxWidth: bw * 1.2
        });
      }
      sqNote(i === 10 ? '10年' : String(i), x + bw * 0.5, baseY + as * 1.45, a, { size: as, maxWidth: bw * 1.4 });
    }
    inkPts([[x0, baseY], [x0 + bw * 11, baseY]], {
      color: C.ink, width: Math.max(1.1, 1.4 * f), jitter: 0.25, seed: 111, alpha: a * 0.85
    });

    if (S.sq3LoanTip > 0.01) {
      var ta = a * S.sq3LoanTip;
      if (sqNarrow()) {
        text('10年目で ぴったり 0', box.x1, y0 - num * 1.35, {
          size: sqNumFs(), weight: 700, alpha: ta, color: C.verm, align: 'right', maxWidth: w * 0.70
        });
      } else {
        text('10年目で ぴったり 0', box.x0 + w / 2, y0 - num * 1.4, {
          size: sqHeadFs(), weight: 700, alpha: ta, color: C.verm, maxWidth: w * 0.8
        });
        sqNote('利息を足して、返済額を引く。毎年の残高はこの繰り返しで決まる',
          box.x0 + w / 2, baseY + as * 3.3, ta, { size: sqAxisFs() * 0.95, maxWidth: w * 0.96 });
      }
    }
  }

  function sqDrawPension(a) {
    var f = fx(), box = sqBox(), as = sqAxisFs(), num = sqNumFs();
    var w = box.x1 - box.x0, h = box.y1 - box.y0;
    var pen = sq3Pension();
    var P = pen.seq;
    var y0 = box.y0 + h * (sqNarrow() ? 0.28 : 0.22), baseY = box.y1 - Math.max(22, h * 0.14);
    var bw = (w * 0.94) / 21;
    var x0 = box.x0 + w * 0.03;
    var maxP = pen.need;
    var i, p, hh;

    sqTop2(a, '毎年120万円取り崩しても、残り2%の利息がつく', '取り崩し＋2%運用の残高',
      '残高 P(n+1) = 1.02 × P(n) − 120（万円）');

    var rev = clamp(S.sq3Pen, 0, 1) * 21;
    var curve = [];
    for (i = 0; i <= 20; i++) {
      p = clamp(rev - i, 0, 1);
      if (p <= 0.01) continue;
      hh = (P[i] / maxP) * (baseY - y0) * easeOutCubic(p);
      var x = x0 + i * bw;
      sqCol(x + bw * 0.18, baseY - hh, bw * 0.64, hh, i === 0 ? 'verm' : 'indigo', a);
      curve.push([x + bw * 0.5, baseY - hh]);
      if (i % 5 === 0) {
        sqNote(i === 0 ? '0年' : i + '年', x + bw * 0.5, baseY + as * 1.45, a, { size: as, maxWidth: bw * 4 });
      }
    }
    if (curve.length >= 2) {
      sqPoly(curve, a * 0.85, { color: C.verm, width: Math.max(1.5, 1.9 * f), seed: 118 });
    }
    inkPts([[x0, baseY], [x0 + bw * 21, baseY]], {
      color: C.ink, width: Math.max(1.1, 1.4 * f), jitter: 0.25, seed: 119, alpha: a * 0.85
    });

    /* 最初の元本（約1962万円）と20年後のゼロを明示 */
    text('最初 約1,962万円', x0 + bw * 0.5, y0 - num * 1.05, {
      size: sqNumFs(), weight: 700, alpha: a, color: C.verm, align: 'left', maxWidth: w * 0.55
    });

    if (S.sq3Pen > 0.55) {
      var d = clamp((S.sq3Pen - 0.55) / 0.45, 0, 1);
      text(sqNarrow() ? '合計2,400万受取 → 20年で 0' : '20年間で合計 2,400万円受け取り、ちょうど 0 に（差 438万円は利息）',
        box.x0 + w / 2, baseY + as * 3.2, {
          size: sqNarrow() ? as : sqNumFs() * 0.92, color: C.verm, alpha: a * d, weight: 700, maxWidth: w * 0.96
        });
    }
  }

  /* ================================================================== */
  /* Scene 4：小さなルールから生まれる複雑な世界                          */
  /* ================================================================== */
  function sqLogi(k, n, x0) {
    var x = x0, out = [x];
    for (var i = 0; i < n; i++) { x = k * x * (1 - x); out.push(x); }
    return out;
  }
  function sqPhase(k) {
    if (k < 3.0) return '安定';
    if (k < 3.45) return '振動';
    return 'カオス';
  }

  function sqDrawLogi(a, k, extraA) {
    var f = fx(), box = sqBox(), as = sqAxisFs();
    var w = box.x1 - box.x0, h = box.y1 - box.y0;
    var g = {
      x0: box.x0 + w * 0.13, x1: box.x1 - w * 0.02,
      yt: box.y0 + h * 0.22, yb: box.y1 - Math.max(22, h * 0.12)
    };
    var pts = sqLogi(k, 25, 0.1);
    var N = 25;
    var i;
    var isEco = (S.sqSubs[3] === 0);

    text(sqNarrow()
      ? '勢い ' + k.toFixed(1) + ' × 今の割合 × 残りの空き'
      : '次の割合 ＝ 勢い ' + k.toFixed(1) + ' × 今の割合 × 残りの空き（100% − 今）',
      W / 2, Math.max(14, H * 0.078), {
        size: sqHeadFs() * (sqNarrow() ? 0.92 : 0.96), weight: 700, alpha: a, maxWidth: W * 0.94
      });

    /* 相のラベル */
    var ph = sqPhase(k);
    var labY = Math.max(14, H * 0.078) + sqHeadFs() * 1.22;
    text(ph, box.x1, labY, {
      size: sqNumFs(), weight: 700, alpha: a, align: 'right',
      color: ph === 'カオス' ? C.verm : (ph === '振動' ? C.verm : C.indigo), maxWidth: w * 0.4
    });
    if (!sqNarrow()) {
      sqNote('勢い k = ' + k.toFixed(1) + '（少ないときは増え、満員に近いとブレーキ）', box.x0, labY, a, {
        size: as, align: 'left', maxWidth: w * 0.72
      });
    }

    sqAxes(g, a, {
      yTicks: [{ v: 0, label: '0%' }, { v: 0.5, label: '50%' }, { v: 1, label: '100%' }],
      xTicks: [{ v: 0, label: '0' }, { v: 0.2, label: '5' }, { v: 0.4, label: '10' },
        { v: 0.6, label: '15' }, { v: 0.8, label: '20' }, { v: 1, label: '25' }]
    });
    sqNote('世代 n', g.x1, g.yb + as * 2.7, a, { size: as, align: 'right', maxWidth: w * 0.3 });
    if (!sqNarrow()) {
      sqNote('満員に対する割合', g.x0, g.yt - as * 1.4, a, { size: as, align: 'left', maxWidth: w * 0.5 });
    }

    /* 折れ線＋点 */
    var line = [];
    var shown = clamp(S.sq4N, 0, N);
    for (i = 0; i <= N; i++) {
      if (i > shown) break;
      var px = g.x0 + (i / N) * (g.x1 - g.x0);
      var py = g.yb - clamp(pts[i], 0, 1) * (g.yb - g.yt);
      line.push([px, py]);
    }
    if (line.length >= 2) {
      sqPoly(line, a, { color: ph === 'カオス' ? C.verm : C.ink, width: Math.max(1.5, 1.9 * f), seed: 121 });
    }
    for (i = 0; i < line.length; i++) {
      sqDot(line[i][0], line[i][1], Math.max(1.9, 2.6 * f), ph === 'カオス' ? C.verm : C.ink, a * 0.9);
    }

    /* 定着先の点線（安定のとき） */
    if (ph === '安定' && S.sq4N > N * 0.55) {
      var fx0 = 1 - 1 / k;
      var fy = g.yb - fx0 * (g.yb - g.yt);
      ctx.save();
      ctx.globalAlpha = a * 0.5;
      ctx.strokeStyle = C.verm;
      ctx.setLineDash([4, 5]);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(g.x0, fy);
      ctx.lineTo(g.x1, fy);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
      sqNote(Math.round(fx0 * 100) + '% 付近に落ち着く', g.x0 + (g.x1 - g.x0) * 0.56, fy - as * 1.4, a, {
        size: sqNumFs(), color: C.verm, weight: 700, maxWidth: w * 0.5
      });
      if (isEco && !sqNarrow()) {
        sqNote('少ないときは増える', g.x0 + (g.x1 - g.x0) * 0.14, g.yb - 0.18 * (g.yb - g.yt), a * 0.9, {
          size: as, align: 'left', color: C.indigo, maxWidth: w * 0.34
        });
        sqNote('満員に近づくとエサ不足でブレーキ', g.x0 + (g.x1 - g.x0) * 0.58, fy + as * 1.6, a * 0.9, {
          size: as, color: C.light, maxWidth: w * 0.44
        });
      }
    }
    if (extraA > 0.01 && !sqShort()) {
      sqNote('同じ式なのに、勢い k が変わるだけで姿が激変する', box.x0 + w / 2, box.y1 - h * 0.01, a * extraA, {
        size: sqAxisFs() * 0.95, maxWidth: w * 0.94
      });
    }
  }

  /* --- 4-4：左＝時間ごとの折れ線、右＝勢い k ごとの落ち着いた場所（分岐図） --- */
  function sqDrawBifurcation(a) {
    var f = fx(), box = sqBox(), as = sqAxisFs();
    var w = box.x1 - box.x0, h = box.y1 - box.y0;
    var narrow = sqNarrow();
    var sweep = clamp(S.sq4Bif, 0, 1);
    /* 時間に応じて左パネルの注目 k が 2.4(一定) → 3.2(2つを行き来) → 3.7(カオス) と動く */
    var kCur = sweep < 0.35
      ? lerp(2.0, 2.7, sweep / 0.35)
      : (sweep < 0.72 ? lerp(2.7, 3.3, (sweep - 0.35) / 0.37) : lerp(3.3, 3.75, (sweep - 0.72) / 0.28));
    var kEnd = Math.max(1.85, kCur);

    sqTopCond(a, '左：時間の変化 ／ 右：勢い k ごとに落ち着いた場所', '時間の変化と落ち着いた先',
      '条件：島の生き物（定員100%）の漸化式・勢い k ごとに落ち着いた高さ');

    var gapW = w * (narrow ? 0.14 : 0.15);
    var leftW = w * (narrow ? 0.34 : 0.33);
    var rightW = w - leftW - gapW;
    var yt = box.y0 + h * (sqShort() ? 0.24 : 0.20);
    var yb = box.y1 - Math.max(24, h * 0.14);

    /* --- 左パネル：現在の勢い kCur での時間ごとの折れ線 --- */
    var gL = { x0: box.x0 + as * 2.2, x1: box.x0 + leftW, yt: yt, yb: yb };
    var ptsL = sqLogi(kCur, 24, 0.2);
    sqAxes(gL, a, {
      yTicks: [{ v: 0, label: '0%' }, { v: 1, label: '100%' }],
      xTicks: [{ v: 0, label: '0' }, { v: 1, label: '時間' }]
    });
    var ph = sqPhase(kCur);
    sqNote('k = ' + kCur.toFixed(1) + '（' + ph + '）', (gL.x0 + gL.x1) / 2, yt - as * 1.45, a, {
      size: as, color: ph === 'カオス' ? C.verm : C.indigo, weight: 700, maxWidth: leftW
    });
    /* 落ち着いた後半（18..24）の範囲を薄朱枠で明示 */
    var lateX0 = gL.x0 + (18 / 24) * (gL.x1 - gL.x0);
    ctx.save();
    ctx.globalAlpha = a * 0.10;
    ctx.fillStyle = C.verm;
    ctx.fillRect(lateX0, gL.yt, gL.x1 - lateX0, gL.yb - gL.yt);
    ctx.restore();
    var lineL = [], i, j;
    for (i = 0; i <= 24; i++) {
      lineL.push([gL.x0 + (i / 24) * (gL.x1 - gL.x0), gL.yb - clamp(ptsL[i], 0, 1) * (gL.yb - gL.yt)]);
    }
    sqPoly(lineL, a * 0.9, { color: ph === 'カオス' ? C.verm : C.ink, width: Math.max(1.3, 1.6 * f), seed: 125 });
    /* 落ち着いた後半（18..24）を朱点で強調 */
    for (i = 18; i <= 24; i++) {
      sqDot(lineL[i][0], lineL[i][1], Math.max(2.2, 3.0 * f), C.verm, a);
    }

    /* --- 右パネル：勢い k ごとに落ち着いた数の場所（分岐図） --- */
    var gR = { x0: box.x0 + leftW + gapW + as * 0.4, x1: box.x1 - w * 0.01, yt: yt, yb: yb };
    var cols = 100;
    var X = function (k) { return gR.x0 + ((k - 1.8) / 2.0) * (gR.x1 - gR.x0); };
    var Y = function (v) { return gR.yb - clamp(v, 0, 1) * (gR.yb - gR.yt); };

    /* 左の赤い点群から右の縦破線へ「後半の高さだけを写す →」ラベル付き矢印 */
    var arrX0 = gL.x1 + gapW * 0.08, arrX1 = gR.x0 - gapW * 0.08;
    var arrY = (yt + yb) / 2;
    if (arrX1 - arrX0 > 8) {
      lineWithArrow(arrX0, arrY, arrX1, arrY, C.verm, Math.max(1.5, 1.9 * f), a * 0.92);
      var midArrX = (arrX0 + arrX1) / 2;
      if (narrow) {
        sqNote('後半の高さを', midArrX, arrY - as * 1.9, a * 0.95, { size: as * 0.92, color: C.verm, weight: 700, maxWidth: gapW * 1.05 });
        sqNote('写す →', midArrX, arrY - as * 0.85, a * 0.95, { size: as * 0.92, color: C.verm, weight: 700, maxWidth: gapW * 1.05 });
      } else {
        sqNote('後半の高さ', midArrX, arrY - as * 2.1, a * 0.95, { size: as, color: C.verm, weight: 700, maxWidth: gapW * 1.08 });
        sqNote('だけを写す →', midArrX, arrY - as * 0.95, a * 0.95, { size: as, color: C.verm, weight: 700, maxWidth: gapW * 1.08 });
      }
    }

    sqNote('分岐図（勢い k ごとに縦に並べる）', (gR.x0 + gR.x1) / 2, yt - as * 1.45, a, {
      size: as, color: C.ink, weight: 700, maxWidth: rightW
    });
    for (i = 0; i < cols; i++) {
      var k = lerp(1.82, kEnd, i / (cols - 1));
      if (k > kEnd) continue;
      var x = 0.25;
      for (j = 0; j < 60; j++) x = k * x * (1 - x);
      for (j = 0; j < 14; j++) {
        x = k * x * (1 - x);
        sqDot(X(k), Y(x), Math.max(0.9, 1.2 * f), k > 3.55 ? C.verm : C.indigo, a * 0.65);
      }
    }
    /* 現在の kCur の縦破線（左の折れ線と対応する場所） */
    var curX = X(kCur);
    ctx.save();
    ctx.globalAlpha = a * 0.7;
    ctx.strokeStyle = C.verm;
    ctx.lineWidth = 1.2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(curX, gR.yt);
    ctx.lineTo(curX, gR.yb);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    sqAxes(gR, a, {
      xTicks: [{ v: (2.0 - 1.8) / 2.0, label: '2' }, { v: (3.0 - 1.8) / 2.0, label: '3' },
        { v: (3.5 - 1.8) / 2.0, label: '3.5' }],
      yTicks: []
    });
    sqNote('勢い k', gR.x1, gR.yb + as * 2.5, a, { size: as, align: 'right', maxWidth: 60 });

    /* 3ゾーンの分かりやすい日本語注記 */
    sqNote('1本=一定', X(2.35), gR.yb - as * 1.2, a * 0.9, { size: as, color: C.indigo, weight: 700, maxWidth: rightW * 0.35 });
    if (kEnd > 3.05) {
      var la = clamp((kEnd - 3.05) / 0.2, 0, 1);
      sqNote('2本=交互', X(3.22), gR.yt + as * 0.8, a * la, { size: as, color: C.verm, weight: 700, maxWidth: rightW * 0.32 });
    }
    if (kEnd > 3.55) {
      var lb = clamp((kEnd - 3.55) / 0.15, 0, 1);
      sqNote('カオス', X(3.68), gR.yt + as * 2.4, a * lb, {
        size: sqNumFs() * 0.92, color: C.verm, weight: 700, maxWidth: rightW * 0.28
      });
    }
  }

  /* ================================================================== */
  /* Scene 5：音階の秘密と、天気・AIの未来予測                            */
  /* ================================================================== */
  /* --- 5-1：ピアノの音階＝等比数列（1オクターブ12半音で周波数2倍） ------- */
  function sqDrawAlgo(a) {
    var f = fx(), box = sqBox(), as = sqAxisFs(), num = sqNumFs();
    var w = box.x1 - box.x0, h = box.y1 - box.y0;
    var narrow = sqNarrow(), short = sqShort();
    var prog = clamp(S.sq5Algo, 0, 1);
    var i;

    sqTopCond(a, 'ピアノの音階は、毎回 ×1.059 の等比数列', 'ピアノの音階＝等比数列',
      '条件：1オクターブ（12半音）で周波数2倍 ＝ 毎回 ×1.059 の等比数列');

    /* 1オクターブ（13音：ド〜高いド）の鍵盤配置 */
    var isBlack = [0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0, 0];
    var whiteIdx = [0, -1, 1, -1, 2, 3, -1, 4, -1, 5, -1, 6, 7];
    var blackBoundary = { 1: 1, 3: 2, 6: 4, 8: 5, 10: 6 };
    var whiteNames = ['ド', 'レ', 'ミ', 'ファ', 'ソ', 'ラ', 'シ', 'ド'];

    var kbW = Math.min(w * (narrow ? 0.92 : 0.84), 860);
    var kbX0 = box.x0 + (w - kbW) / 2;
    var kw = kbW / 8;
    var kbH = Math.min(h * (short ? 0.27 : 0.28), 118);
    var kbTop = box.y1 - kbH - (short ? 4 : 10);

    var barBase = kbTop - (short ? 8 : 14);
    var barTop = box.y0 + h * (short ? 0.19 : 0.16);
    var barAreaH = Math.max(24, barBase - barTop);

    /* 各音の横中心・周波数・バー高さ */
    var keyCx = [], freqs = [], barH = [];
    for (i = 0; i <= 12; i++) {
      if (isBlack[i]) {
        keyCx.push(kbX0 + blackBoundary[i] * kw);
      } else {
        keyCx.push(kbX0 + (whiteIdx[i] + 0.5) * kw);
      }
      var fr = 261.63 * Math.pow(2, i / 12);
      freqs.push(fr);
      barH.push((fr / 523.25) * barAreaH * 0.90);
    }

    /* 基準ガイド線（262Hz＝1倍、523Hz＝2倍） */
    var y262 = barBase - barH[0];
    var y523 = barBase - barH[12];
    ctx.save();
    ctx.globalAlpha = a * 0.28;
    ctx.strokeStyle = C.indigo;
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(kbX0, y262); ctx.lineTo(kbX0 + kbW, y262);
    ctx.stroke();
    ctx.strokeStyle = C.verm;
    ctx.beginPath();
    ctx.moveTo(kbX0, y523); ctx.lineTo(kbX0 + kbW, y523);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    /* 周波数バーと指数カーブ（0〜12の順に伸びる） */
    var bw = Math.min(kw * 0.36, narrow ? 10 : 22);
    var curvePts = [];
    for (i = 0; i <= 12; i++) {
      var p = clamp(prog * 14 - i, 0, 1);
      if (p <= 0.01) continue;
      var hh = barH[i] * easeOutCubic(p);
      var isKey = (i === 0 || i === 7 || i === 12);
      var kind = (i === 12) ? 'verm' : 'indigo';
      sqCol(keyCx[i] - bw / 2, barBase - hh, bw, hh, kind, a * (isKey ? 1 : 0.72));
      curvePts.push([keyCx[i], barBase - hh]);
    }
    if (curvePts.length >= 2) {
      sqPoly(curvePts, a * 0.92, { color: C.verm, width: Math.max(1.6, 2.1 * f), seed: 511, jitter: 0.15 });
    }
    /* バー底辺の基準線 */
    sqPoly([[kbX0, barBase], [kbX0 + kbW, barBase]], a * 0.7, { width: Math.max(1.1, 1.3 * f), seed: 512 });

    /* 主要周波数の注記（ド 262Hz / 1半音ごとに×1.059 / ソ 392Hz / 高いド 523Hz） */
    if (prog > 0.03) {
      var a0 = clamp(prog * 10, 0, 1);
      text('ド 262Hz', keyCx[0], y262 - (short ? as * 1.0 : num * 0.95), {
        size: short ? as : num, weight: 700, color: C.indigo, alpha: a * a0,
        align: 'left', maxWidth: kbW * 0.30
      });
    }
    if (prog > 0.25) {
      var ar = clamp((prog - 0.25) / 0.22, 0, 1);
      var mx = (keyCx[2] + keyCx[5]) / 2;
      var my = barBase - barH[4] - (short ? as * 1.45 : num * 1.85);
      text(narrow ? '1半音 ×1.059' : '1半音ごとに ×1.059', mx, my, {
        size: short ? as : num, weight: 700, color: C.verm, alpha: a * ar, maxWidth: kbW * 0.42
      });
    }
    if (prog > 0.52) {
      var a7 = clamp((prog - 0.52) / 0.18, 0, 1);
      var y392 = barBase - barH[7];
      text(short ? 'ソ 392Hz(1.5倍)' : 'ソ 392Hz（約1.5倍）', keyCx[7], y392 - (short ? as * 1.05 : num * 1.0), {
        size: short ? as : Math.min(num, as * 1.15), weight: 700, color: C.ink, alpha: a * a7,
        maxWidth: kbW * 0.36
      });
    }
    if (prog > 0.80) {
      var a12 = clamp((prog - 0.80) / 0.18, 0, 1);
      text(short ? '高いド 523Hz(2倍!)' : '高いド 523Hz（ちょうど2倍！）', keyCx[12], y523 - (short ? as * 0.95 : num * 1.05), {
        size: short ? as : num, weight: 700, color: C.verm, alpha: a * a12,
        align: 'right', maxWidth: kbW * 0.52
      });
    }

    /* ピアノ鍵盤（白鍵8本） */
    var litIdx = Math.floor(prog * 13);
    for (i = 0; i < 8; i++) {
      var wx = kbX0 + i * kw;
      var wNote = [0, 2, 4, 5, 7, 9, 11, 12][i];
      var isLit = (prog > 0.02 && wNote <= litIdx);
      var isHi = (wNote === 12 && prog > 0.82) || (wNote === 0 && prog > 0.02);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = isHi ? (wNote === 12 ? 'rgba(217,78,65,0.20)' : 'rgba(43,91,132,0.16)')
        : (isLit ? 'rgba(43,91,132,0.07)' : '#FFFFFF');
      ctx.fillRect(wx, kbTop, kw, kbH);
      ctx.strokeStyle = 'rgba(34,34,34,0.68)';
      ctx.lineWidth = Math.max(1, 1.2 * f);
      ctx.strokeRect(wx, kbTop, kw, kbH);
      ctx.restore();
      text(whiteNames[i], wx + kw / 2, kbTop + kbH * 0.82, {
        size: short ? Math.max(9.5, as * 0.95) : as,
        color: wNote === 12 ? C.verm : (wNote === 0 ? C.indigo : C.ink),
        weight: (wNote === 0 || wNote === 12) ? 700 : 600,
        alpha: a * 0.95, maxWidth: kw - 2
      });
    }

    /* ピアノ鍵盤（黒鍵5本） */
    var bKeys = [1, 3, 6, 8, 10];
    var bkw = kw * 0.58, bkh = kbH * 0.58;
    for (i = 0; i < bKeys.length; i++) {
      var bn = bKeys[i];
      var bx = keyCx[bn] - bkw / 2;
      var bLit = (prog > 0.02 && bn <= litIdx);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = bLit ? '#3B4D63' : '#262626';
      ctx.fillRect(bx, kbTop, bkw, bkh);
      ctx.strokeStyle = '#111111';
      ctx.lineWidth = 1;
      ctx.strokeRect(bx, kbTop, bkw, bkh);
      ctx.restore();
    }
  }

  /* --- 5-2：ギターのフレット間隔＝等比数列（1半音ごとに弦長 ×0.944） ---- */
  function sqDrawOrder(a) {
    var f = fx(), box = sqBox(), as = sqAxisFs(), num = sqNumFs();
    var w = box.x1 - box.x0, h = box.y1 - box.y0;
    var narrow = sqNarrow(), short = sqShort();
    var prog = clamp(S.sq5Order, 0, 1);
    var i;

    sqTopCond(a, 'ギターのフレット間隔も、毎回 ×0.944 の等比数列', 'ギターのフレット＝等比数列',
      '条件：1半音ごとに弦の長さを ×0.944（12フレットでちょうど半分＝50%）');

    var x0 = box.x0 + w * 0.04;             /* 0フレット（ナット） */
    var xB = box.x1 - w * 0.04;             /* ブリッジ（弦の終端） */
    var L = xB - x0;                        /* 開放弦の長さ（100%） */
    var fretX = function (k) { return x0 + L * (1 - Math.pow(2, -k / 12)); };
    var x12 = fretX(12);                    /* ちょうど中央 = x0 + L * 0.5 */

    var neckCy = box.y0 + h * (short ? 0.56 : 0.55);
    var neckH = Math.min(h * (short ? 0.25 : 0.24), 96);
    var neckTop = neckCy - neckH / 2;
    var neckBot = neckCy + neckH / 2;
    var boardEnd = x0 + L * 0.57;

    /* ギターのボディ側（サウンドホール＋ブリッジ） */
    var holeCx = x0 + L * 0.75;
    var holeR = Math.min(neckH * 0.62, L * 0.11);
    ctx.save();
    ctx.globalAlpha = a * 0.10;
    ctx.fillStyle = '#8B623C';
    roundRectPath(x0 + L * 0.55, neckTop - neckH * 0.42, L * 0.48, neckH * 1.84, 14);
    ctx.fill();
    ctx.globalAlpha = a * 0.25;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = Math.max(1, 1.2 * f);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(holeCx, neckCy, holeR, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(34,34,34,0.12)';
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    /* 指板（0〜12フレット付近） */
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(139,98,60,0.16)';
    ctx.fillRect(x0, neckTop, boardEnd - x0, neckH);
    ctx.strokeStyle = 'rgba(34,34,34,0.72)';
    ctx.lineWidth = Math.max(1.2, 1.4 * f);
    ctx.strokeRect(x0, neckTop, boardEnd - x0, neckH);
    ctx.restore();

    /* 6本の弦（ナットからブリッジまで） */
    for (i = 0; i < 6; i++) {
      var sy = neckTop + neckH * ((i + 0.7) / 6.4);
      sqPoly([[x0, sy], [xB, sy]], a * 0.45, {
        color: C.ink, width: Math.max(0.8, (0.8 + i * 0.12) * f), seed: 520 + i, jitter: 0.08
      });
    }
    /* ブリッジ棒 */
    ctx.save();
    ctx.globalAlpha = a * 0.9;
    ctx.fillStyle = C.ink;
    ctx.fillRect(xB - 2.5, neckTop - 4, 5, neckH + 8);
    ctx.restore();
    sqNote('ブリッジ', xB, neckBot + as * (short ? 1.15 : 1.45), a * 0.85, {
      size: short ? Math.max(9.5, as * 0.92) : as, align: 'right', maxWidth: w * 0.22
    });

    /* フレット0〜12の金属仕切り（左から順に現れ、等比で狭くなる） */
    var fretLabelSet = narrow ? { 0: 1, 3: 1, 5: 1, 7: 1, 12: 1 } : { 0: 1, 1: 1, 2: 1, 3: 1, 5: 1, 7: 1, 10: 1, 12: 1 };
    for (i = 0; i <= 12; i++) {
      var fp = clamp(prog * 14 - i, 0, 1);
      if (fp <= 0.01) continue;
      var fxPos = fretX(i);
      var isNut = (i === 0), isOct = (i === 12);
      ctx.save();
      ctx.globalAlpha = a * fp;
      ctx.strokeStyle = isOct ? C.verm : (isNut ? C.indigo : C.ink);
      ctx.lineWidth = isNut ? Math.max(3, 3.6 * f) : (isOct ? Math.max(2.4, 3.0 * f) : Math.max(1.1, 1.4 * f));
      ctx.beginPath();
      ctx.moveTo(fxPos, neckTop - (isOct ? 3 : 0));
      ctx.lineTo(fxPos, neckBot + (isOct ? 3 : 0));
      ctx.stroke();
      ctx.restore();

      /* ポジションマーク（3, 5, 7, 9は1点、12フレットは2点） */
      if (i === 3 || i === 5 || i === 7 || i === 9) {
        sqDot((fretX(i - 1) + fxPos) / 2, neckCy, Math.max(1.8, 2.6 * f), 'rgba(34,34,34,0.35)', a * fp);
      } else if (isOct) {
        var m12 = (fretX(11) + fxPos) / 2;
        sqDot(m12, neckCy - neckH * 0.22, Math.max(2.0, 2.8 * f), C.verm, a * fp);
        sqDot(m12, neckCy + neckH * 0.22, Math.max(2.0, 2.8 * f), C.verm, a * fp);
      }

      if (fretLabelSet[i]) {
        text(isOct ? '12F' : (isNut ? '0F' : String(i)), fxPos, neckBot + as * (short ? 1.15 : 1.45), {
          size: short ? Math.max(9.5, as * 0.92) : as,
          color: isOct ? C.verm : (isNut ? C.indigo : C.light),
          weight: (isNut || isOct) ? 700 : 600,
          alpha: a * fp, maxWidth: 38
        });
      }
    }

    /* 上段：弦長100%（0フレット〜ブリッジ）の寸法線 */
    var dimY1 = neckTop - (short ? 22 : 46);
    var a100 = clamp(prog * 5, 0, 1);
    if (a100 > 0.01) {
      sqPoly([[x0, dimY1], [xB, dimY1]], a * a100 * 0.8, { color: C.indigo, width: Math.max(1.2, 1.5 * f), seed: 531 });
      sqPoly([[x0, dimY1 - 4], [x0, dimY1 + 4]], a * a100 * 0.8, { color: C.indigo, width: 1.2, seed: 532 });
      sqPoly([[xB, dimY1 - 4], [xB, dimY1 + 4]], a * a100 * 0.8, { color: C.indigo, width: 1.2, seed: 533 });
      text('0フレット ＝ 弦長 100%（元の音）', (x0 + xB) / 2, dimY1 - (short ? as * 0.85 : as * 1.1), {
        size: short ? Math.max(9.5, as * 0.95) : num * 0.92, weight: 700, color: C.indigo, alpha: a * a100,
        maxWidth: L * 0.94
      });
    }

    /* 中段：12フレット＝弦長50%（1オクターブ高い音）の寸法線 */
    var a50 = clamp((prog - 0.55) / 0.25, 0, 1);
    if (a50 > 0.01) {
      var dimY2 = neckTop - (short ? 9 : 20);
      sqPoly([[x12, dimY2], [xB, dimY2]], a * a50 * 0.95, { color: C.verm, width: Math.max(1.6, 2.0 * f), seed: 534 });
      sqPoly([[x12, dimY2 - 4], [x12, dimY2 + 4]], a * a50 * 0.95, { color: C.verm, width: 1.5, seed: 535 });
      sqPoly([[xB, dimY2 - 4], [xB, dimY2 + 4]], a * a50 * 0.95, { color: C.verm, width: 1.5, seed: 536 });
      text(short ? '12F＝弦長50%(2倍の音!)' : '12フレット ＝ 弦長 50%（1オクターブ高い・周波数2倍！）',
        (x12 + xB) / 2, dimY2 - (short ? as * 0.78 : as * 0.95), {
          size: short ? Math.max(9.5, as * 0.92) : num * 0.90, weight: 700, color: C.verm, alpha: a * a50,
          maxWidth: (xB - x12) * 1.15
        });
    }

    /* 下段：フレット幅の等比（×0.944）注記 */
    var aRat = clamp((prog - 0.30) / 0.28, 0, 1);
    if (aRat > 0.01) {
      var mid01 = (fretX(0) + fretX(1)) / 2;
      var mid12 = (fretX(1) + fretX(2)) / 2;
      var mid23 = (fretX(2) + fretX(3)) / 2;
      var arcY = neckBot + as * (short ? 2.15 : 2.95);
      lineWithArrow(mid01, arcY, mid12, arcY, C.verm, Math.max(1.1, 1.4 * f), a * aRat);
      lineWithArrow(mid12, arcY, mid23, arcY, C.verm, Math.max(1.1, 1.4 * f), a * aRat);
      text('×0.944', (mid01 + mid23) / 2 + (short ? 14 : 20), arcY + as * (short ? 1.05 : 1.35), {
        size: short ? as : num * 0.92, weight: 700, color: C.verm, alpha: a * aRat, maxWidth: w * 0.35
      });
    }
    var aFin = clamp((prog - 0.72) / 0.25, 0, 1);
    if (aFin > 0.01) {
      text(narrow
        ? '1半音ごとに ×0.944 → 12回でちょうど半分（50%）'
        : '根元側ほど狭くなるフレット間隔 ＝ 毎回 ×0.944 の等比数列（0.944 の12乗 ＝ 0.50）',
        box.x0 + w / 2, box.y1 - (short ? 2 : as * 0.45), {
          size: short ? Math.max(9.5, as * 0.95) : num * 0.94, weight: 700, color: C.verm, alpha: a * aFin,
          maxWidth: w * 0.98
        });
    }
  }

  /* --- 5-3：天気予報と生成AI＝ステップ漸化式（上下2段図解） ------------ */
  function sqDrawInduct(a) {
    var f = fx(), box = sqBox(), as = sqAxisFs(), num = sqNumFs();
    var w = box.x1 - box.x0, h = box.y1 - box.y0;
    var narrow = sqNarrow(), short = sqShort();
    var p1 = clamp(S.sq5Cond, 0, 1);        /* 上段：天気予報の進行 */
    var p2 = clamp(S.sq5Dom, 0, 1);         /* 下段：生成AIの進行 */
    var i;

    sqTopCond(a, '天気予報と生成AIも、前の結果から次を決める漸化式', '天気予報・生成AI＝漸化式',
      '仕組み：いまの状態（これまでの結果） → 次の1歩を計算・予測 → さらにその次へ');

    var padX = w * 0.025;
    var bandX = box.x0 + padX;
    var bandW = w - padX * 2;
    var bandH = h * (short ? 0.38 : 0.38);
    var yTop1 = box.y0 + h * (short ? 0.13 : 0.11);
    var yTop2 = yTop1 + bandH + h * (short ? 0.06 : 0.07);

    var chipW = Math.min(bandW * 0.185, narrow ? 62 : 132);
    var chipH = Math.min(bandH * (short ? 0.42 : 0.40), narrow ? 24 : 46);
    var gap = Math.min((bandW * 0.92 - chipW * 4) / 3, narrow ? 24 : 58);
    var totalW = chipW * 4 + gap * 3;
    var cxStart = bandX + (bandW - totalW) / 2 + chipW / 2;

    /* ===== 上段：① 天気予報（数値予報） ===== */
    ctx.save();
    ctx.globalAlpha = a * 0.92;
    roundRectPath(bandX, yTop1, bandW, bandH, 8);
    ctx.fillStyle = 'rgba(43,91,132,0.05)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(43,91,132,0.28)';
    ctx.lineWidth = Math.max(1, 1.2 * f);
    ctx.stroke();
    ctx.restore();

    text(narrow ? '① 天気予報：前の状態から10分後を計算' : '① 天気予報（数値予報）：いまの気温・風・気圧から10分後を次々計算',
      bandX + bandW / 2, yTop1 + (short ? as * 0.95 : num * 1.05), {
        size: short ? Math.max(9.5, as * 0.95) : num * 0.95, weight: 700, color: C.indigo, alpha: a,
        maxWidth: bandW * 0.96
      });

    var wNodes = ['いま', '10分後', '20分後', '明日'];
    var wArrows = ['計算', '計算', 'くり返し'];
    var cy1 = yTop1 + bandH * (short ? 0.58 : 0.56);
    for (i = 0; i < 4; i++) {
      var v1 = clamp(p1 * 4.4 - i, 0, 1);
      var cx1 = cxStart + i * (chipW + gap);
      if (v1 > 0.02) {
        var isEnd1 = (i === 3);
        sqChip(cx1, cy1, chipW, chipH, wNodes[i], {
          alpha: a * v1,
          size: short ? Math.max(9.5, as) : num,
          color: isEnd1 ? C.verm : C.indigo,
          fill: isEnd1 ? 'rgba(217,78,65,0.12)' : '#FBF9F2',
          stroke: isEnd1 ? C.verm : C.indigo
        });
      }
      if (i < 3) {
        var va1 = clamp(p1 * 4.4 - (i + 0.5), 0, 1);
        if (va1 > 0.02) {
          lineWithArrow(cx1 + chipW / 2 + 2, cy1, cx1 + chipW / 2 + gap - 2, cy1,
            C.indigo, Math.max(1.2, 1.5 * f), a * va1 * 0.9);
          sqNote(wArrows[i], cx1 + chipW / 2 + gap / 2, cy1 - chipH * 0.42, a * va1, {
            size: short ? Math.max(9.5, as * 0.88) : as, color: C.indigo, maxWidth: gap + 12
          });
        }
      }
    }
    if (!short && p1 > 0.15) {
      sqNote('気温・風・気圧', cxStart, cy1 + chipH / 2 + as * 1.05, a * clamp(p1 * 3, 0, 1), {
        size: as, color: C.light, maxWidth: chipW * 1.4
      });
      sqNote('前の結果を使って、次の状態を更新し続ける', bandX + bandW * 0.62, cy1 + chipH / 2 + as * 1.05,
        a * clamp((p1 - 0.3) * 2, 0, 1), { size: as, color: C.light, maxWidth: bandW * 0.66 });
    }

    /* ===== 下段：② 生成AI（文章予測） ===== */
    ctx.save();
    ctx.globalAlpha = a * 0.92;
    roundRectPath(bandX, yTop2, bandW, bandH, 8);
    ctx.fillStyle = 'rgba(217,78,65,0.05)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(217,78,65,0.30)';
    ctx.lineWidth = Math.max(1, 1.2 * f);
    ctx.stroke();
    ctx.restore();

    text(narrow ? '② 生成AI：これまでの並びから次の一語を予測' : '② 生成AI（文章予測）：これまでの言葉の並びから次の一語を順に予測',
      bandX + bandW / 2, yTop2 + (short ? as * 0.95 : num * 1.05), {
        size: short ? Math.max(9.5, as * 0.95) : num * 0.95, weight: 700, color: C.verm,
        alpha: a * Math.max(0.35, clamp(p2 * 3, 0, 1)), maxWidth: bandW * 0.96
      });

    var aiWords = ['今日は', 'いい', '天気', 'です'];
    var cy2 = yTop2 + bandH * (short ? 0.56 : 0.52);
    for (i = 0; i < 4; i++) {
      var v2 = clamp(p2 * 4.4 - i, 0, 1);
      var cx2 = cxStart + i * (chipW + gap);
      if (v2 > 0.02) {
        var isNext = (i === 3);
        sqChip(cx2, cy2, chipW, chipH, aiWords[i], {
          alpha: a * v2,
          size: short ? Math.max(9.5, as) : num,
          color: isNext ? C.verm : C.ink,
          fill: isNext ? 'rgba(217,78,65,0.16)' : '#FBF9F2',
          stroke: isNext ? C.verm : 'rgba(34,34,34,0.45)'
        });
      }
      if (i < 3) {
        var va2 = clamp(p2 * 4.4 - (i + 0.5), 0, 1);
        if (va2 > 0.02) {
          lineWithArrow(cx2 + chipW / 2 + 2, cy2, cx2 + chipW / 2 + gap - 2, cy2,
            C.verm, Math.max(1.2, 1.5 * f), a * va2 * 0.9);
          sqNote(short ? '予測' : '次を予測', cx2 + chipW / 2 + gap / 2, cy2 - chipH * 0.42, a * va2, {
            size: short ? Math.max(9.5, as * 0.88) : as, color: C.verm, maxWidth: gap + 12
          });
        }
      }
    }

    /* 「これまでの言葉の並び → 次の一語」ブラケット */
    if (p2 > 0.55) {
      var ba = clamp((p2 - 0.55) / 0.35, 0, 1);
      var bxL = cxStart - chipW / 2;
      var bxR = cxStart + 2 * (chipW + gap) + chipW / 2;
      var byB = cy2 + chipH / 2 + (short ? 3 : 6);
      sqPoly([[bxL, byB], [bxL, byB + (short ? 4 : 6)], [bxR, byB + (short ? 4 : 6)], [bxR, byB]],
        a * ba * 0.75, { color: C.ink, width: 1.1, seed: 541, jitter: 0.1 });
      text(short ? 'これまでの並び → 次の一語を予測' : 'これまでの言葉の並びから、次の一語「です」を予測',
        bandX + bandW / 2, byB + (short ? as * 1.15 : as * 1.65), {
          size: short ? Math.max(9.5, as * 0.92) : as, weight: 700, color: C.verm, alpha: a * ba,
          maxWidth: bandW * 0.96
        });
    }
  }

  /* ================================================================== */
  /* Scene 6：一歩ずつ未来をつなぐ（汎用エンジン＋独自データ）            */
  /* ================================================================== */
  /* 点灯時刻は MP3 の無音区間を実測して同期（voiceAt 0.3s 加算済み） */
  var SQ6_RECAP_T = [300, 1960, 3560, 5300, 7120, 8700];
  var SQ6_K1_T = [5180, 9960, 14120];
  var SQ6_K2_T = [300, 5540];
  var SQ6_EX_T = [
    4110, 5460, 6630, 7900, 9140, 10470, 11640, 13050, 14390, 15640, 16930, 18060,
    19960, 21050, 22310, 23550, 24680, 25890, 27250, 28630, 29900, 31010, 31960, 33200
  ];
  var SQ6_EX_LABELS = [
    '積立貯金', 'ローン', '奨学金', '年金試算', '人口予測', '生態系',
    '感染推移', '薬の服用', '在庫推移', '渋滞予測', '気象計算', '時系列AI',
    '計算量', 'データ整列', '擬似乱数', '音声処理', '画像処理', '階段設計',
    '葉の並び', '貝の渦', '試合数', '利回り', '品質推移', '論理証明'
  ];

  /* --- recap の6アイコン（渦・棒グラフ・貯金箱・折れ線・音階・天気とAI） */
  function sq6RecapIcon(kind, c, x, y, s) {
    var i, a, r;
    if (kind === 0) {
      /* 渦 */
      c.beginPath();
      for (i = 0; i <= 40; i++) {
        a = i / 40 * Math.PI * 4;
        r = s * (0.12 + 0.86 * (i / 40));
        var px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke();
    } else if (kind === 1) {
      /* 棒グラフ */
      var hs = [0.30, 0.52, 0.78, 1.0];
      for (i = 0; i < 4; i++) {
        var bh = s * 1.30 * hs[i];
        c.beginPath();
        c.rect(x - s * 0.90 + i * s * 0.50, y + s * 0.70 - bh, s * 0.32, bh);
        c.stroke();
      }
    } else if (kind === 2) {
      /* 貯金箱 */
      c.beginPath();
      c.arc(x, y - s * 0.10, s * 0.78, Math.PI * 0.05, Math.PI * 0.95, true);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.56, y + s * 0.46);
      c.lineTo(x - s * 0.56, y + s * 0.78);
      c.moveTo(x + s * 0.56, y + s * 0.46);
      c.lineTo(x + s * 0.56, y + s * 0.78);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.26, y - s * 0.62);
      c.lineTo(x + s * 0.26, y - s * 0.62);
      c.stroke();
    } else if (kind === 3) {
      /* 折れ線 */
      c.beginPath();
      c.moveTo(x - s * 0.92, y + s * 0.72);
      c.lineTo(x + s * 0.92, y + s * 0.72);
      c.moveTo(x - s * 0.92, y + s * 0.72);
      c.lineTo(x - s * 0.92, y - s * 0.72);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.78, y + s * 0.30);
      c.lineTo(x - s * 0.28, y - s * 0.02);
      c.lineTo(x + s * 0.16, y + s * 0.24);
      c.lineTo(x + s * 0.78, y - s * 0.52);
      c.stroke();
    } else if (kind === 4) {
      /* 音階：ピアノの鍵盤と音符 */
      c.beginPath();
      c.rect(x - s * 0.86, y - s * 0.42, s * 1.72, s * 1.06);
      c.stroke();
      for (i = 1; i < 4; i++) {
        c.beginPath();
        c.moveTo(x - s * 0.86 + i * s * 0.43, y - s * 0.42);
        c.lineTo(x - s * 0.86 + i * s * 0.43, y + s * 0.64);
        c.stroke();
      }
      c.fillRect(x - s * 0.56, y - s * 0.42, s * 0.24, s * 0.58);
      c.fillRect(x + s * 0.30, y - s * 0.42, s * 0.24, s * 0.58);
    } else {
      /* 天気・AI：雲と未来へ向かう矢印 */
      c.beginPath();
      c.arc(x - s * 0.34, y - s * 0.16, s * 0.34, Math.PI * 0.6, Math.PI * 1.9);
      c.arc(x + s * 0.12, y - s * 0.24, s * 0.36, Math.PI * 1.0, Math.PI * 2.05);
      c.arc(x + s * 0.48, y - s * 0.06, s * 0.26, Math.PI * 1.3, Math.PI * 0.5);
      c.lineTo(x - s * 0.36, y + s * 0.20);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.66, y + s * 0.58);
      c.lineTo(x + s * 0.72, y + s * 0.58);
      c.moveTo(x + s * 0.46, y + s * 0.38);
      c.lineTo(x + s * 0.72, y + s * 0.58);
      c.lineTo(x + s * 0.46, y + s * 0.78);
      c.stroke();
    }
  }

  /* --- 型カードの5アイコン -------------------------------------------- */
  function sq6TypeGlyph(kind, c, x, y, s) {
    var i;
    if (kind === 0) {
      /* 規則を読む：数字ブロックと次の枠 */
      for (i = 0; i < 3; i++) {
        c.beginPath();
        c.rect(x - s * 0.92 + i * s * 0.56, y - s * 0.34, s * 0.42, s * 0.68);
        c.stroke();
      }
      c.setLineDash([s * 0.18, s * 0.14]);
      c.beginPath();
      c.rect(x + s * 0.76, y - s * 0.34, s * 0.42, s * 0.68);
      c.stroke();
      c.setLineDash([]);
    } else if (kind === 1) {
      /* すべて足す：Σ と積み上がる棒 */
      c.beginPath();
      c.moveTo(x - s * 0.86, y - s * 0.70);
      c.lineTo(x - s * 0.36, y - s * 0.70);
      c.lineTo(x - s * 0.74, y + s * 0.10);
      c.lineTo(x - s * 0.34, y + s * 0.74);
      c.lineTo(x - s * 0.86, y + s * 0.74);
      c.stroke();
      var hs = [0.34, 0.62, 0.94];
      for (i = 0; i < 3; i++) {
        c.beginPath();
        c.rect(x + s * 0.06 + i * s * 0.34, y + s * 0.74 - s * 1.40 * hs[i], s * 0.22, s * 1.40 * hs[i]);
        c.stroke();
      }
    } else if (kind === 2) {
      /* 次を模擬：循環矢印 */
      c.beginPath();
      c.arc(x - s * 0.36, y + s * 0.28, s * 0.40, Math.PI * 0.1, Math.PI * 1.45);
      c.stroke();
      c.beginPath();
      c.arc(x + s * 0.40, y - s * 0.30, s * 0.40, Math.PI * 1.1, Math.PI * 2.45);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.06, y - s * 0.86);
      c.lineTo(x + s * 0.14, y - s * 0.62);
      c.lineTo(x - s * 0.12, y - s * 0.48);
      c.stroke();
    } else if (kind === 3) {
      /* 音や比を設計：鍵盤と音符（等比上昇） */
      c.beginPath();
      c.rect(x - s * 0.88, y + s * 0.04, s * 1.76, s * 0.68);
      c.stroke();
      for (i = 1; i < 4; i++) {
        c.beginPath();
        c.moveTo(x - s * 0.88 + i * s * 0.44, y + s * 0.04);
        c.lineTo(x - s * 0.88 + i * s * 0.44, y + s * 0.72);
        c.stroke();
      }
      c.beginPath();
      c.moveTo(x - s * 0.74, y - s * 0.12);
      c.quadraticCurveTo(x + s * 0.10, y - s * 0.20, x + s * 0.76, y - s * 0.72);
      c.stroke();
    } else {
      /* 次の一歩を予測：連鎖ノードと予測矢印 */
      for (i = 0; i < 3; i++) {
        var nx = x - s * 0.72 + i * s * 0.72;
        c.beginPath();
        c.arc(nx, y, s * 0.22, 0, Math.PI * 2);
        c.stroke();
        if (i < 2) {
          c.beginPath();
          c.moveTo(nx + s * 0.26, y);
          c.lineTo(nx + s * 0.48, y);
          c.stroke();
        }
      }
      c.beginPath();
      c.moveTo(x + s * 0.56, y - s * 0.20);
      c.lineTo(x + s * 0.82, y);
      c.lineTo(x + s * 0.56, y + s * 0.20);
      c.stroke();
    }
  }

  /* --- 24事例のアイコン（1つ3〜7本の簡略な線画） ---------------------- */
  function sq6ExGlyph(k, c, x, y, s) {
    var i;
    if (k === 0) {
      /* 積立貯金：硬貨の山 */
      for (i = 0; i < 3; i++) {
        c.beginPath();
        c.ellipse(x, y + s * 0.52 - i * s * 0.42, s * 0.62, s * 0.20, 0, 0, Math.PI * 2);
        c.stroke();
      }
    } else if (k === 1) {
      /* ローン：家と下向き矢印 */
      c.beginPath();
      c.moveTo(x - s * 0.72, y + s * 0.10);
      c.lineTo(x, y - s * 0.66);
      c.lineTo(x + s * 0.72, y + s * 0.10);
      c.stroke();
      c.beginPath();
      c.rect(x - s * 0.50, y + s * 0.10, s * 1.00, s * 0.68);
      c.stroke();
      c.beginPath();
      c.moveTo(x, y + s * 0.26);
      c.lineTo(x, y + s * 0.98);
      c.moveTo(x - s * 0.20, y + s * 0.74);
      c.lineTo(x, y + s * 0.98);
      c.lineTo(x + s * 0.20, y + s * 0.74);
      c.stroke();
    } else if (k === 2) {
      /* 奨学金：卒業帽 */
      c.beginPath();
      c.moveTo(x - s * 0.86, y - s * 0.20);
      c.lineTo(x, y - s * 0.60);
      c.lineTo(x + s * 0.86, y - s * 0.20);
      c.lineTo(x, y + s * 0.20);
      c.closePath();
      c.stroke();
      c.beginPath();
      c.moveTo(x + s * 0.52, y - s * 0.02);
      c.lineTo(x + s * 0.52, y + s * 0.62);
      c.stroke();
    } else if (k === 3) {
      /* 年金試算：硬貨とグラフ */
      c.beginPath();
      c.rect(x - s * 0.86, y - s * 0.60, s * 0.56, s * 1.24);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.86, y + s * 0.64);
      c.lineTo(x + s * 0.86, y + s * 0.64);
      c.stroke();
      c.beginPath();
      c.moveTo(x + s * 0.02, y + s * 0.40);
      c.lineTo(x + s * 0.36, y - s * 0.04);
      c.lineTo(x + s * 0.86, y - s * 0.50);
      c.stroke();
    } else if (k === 4) {
      /* 人口予測：増える棒 */
      var hs = [0.28, 0.46, 0.66, 0.92];
      for (i = 0; i < 4; i++) {
        c.beginPath();
        c.rect(x - s * 0.86 + i * s * 0.46, y + s * 0.66 - s * 1.32 * hs[i], s * 0.28, s * 1.32 * hs[i]);
        c.stroke();
      }
    } else if (k === 5) {
      /* 生態系：葉と曲線 */
      c.beginPath();
      c.moveTo(x - s * 0.80, y + s * 0.66);
      c.quadraticCurveTo(x - s * 0.40, y - s * 0.82, x + s * 0.36, y - s * 0.66);
      c.quadraticCurveTo(x + s * 0.60, y + s * 0.10, x - s * 0.80, y + s * 0.66);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.80, y + s * 0.66);
      c.lineTo(x + s * 0.24, y - s * 0.30);
      c.stroke();
    } else if (k === 6) {
      /* 感染推移：立ち上がる曲線 */
      c.beginPath();
      c.moveTo(x - s * 0.86, y + s * 0.66);
      c.lineTo(x + s * 0.86, y + s * 0.66);
      c.moveTo(x - s * 0.86, y + s * 0.66);
      c.lineTo(x - s * 0.86, y - s * 0.70);
      c.stroke();
      c.beginPath();
      for (i = 0; i <= 14; i++) {
        var u = i / 14;
        var px = x - s * 0.78 + u * s * 1.60;
        var py = y + s * 0.58 - (Math.pow(u, 3.2)) * s * 1.24;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke();
    } else if (k === 7) {
      /* 薬の服用：カプセル */
      c.save();
      c.translate(x, y);
      c.rotate(-0.7);
      c.beginPath();
      c.rect(-s * 0.82, -s * 0.28, s * 1.64, s * 0.56);
      c.stroke();
      c.beginPath();
      c.moveTo(0, -s * 0.28);
      c.lineTo(0, s * 0.28);
      c.stroke();
      c.restore();
    } else if (k === 8) {
      /* 在庫推移：積み木 */
      c.beginPath();
      c.rect(x - s * 0.80, y + s * 0.10, s * 0.60, s * 0.56);
      c.rect(x - s * 0.20, y + s * 0.10, s * 0.60, s * 0.56);
      c.rect(x - s * 0.50, y - s * 0.46, s * 0.60, s * 0.56);
      c.stroke();
    } else if (k === 9) {
      /* 渋滞予測：車の列 */
      c.beginPath();
      c.moveTo(x - s * 0.92, y + s * 0.48);
      c.lineTo(x + s * 0.92, y + s * 0.48);
      c.stroke();
      for (i = 0; i < 3; i++) {
        c.beginPath();
        c.rect(x - s * 0.86 + i * s * 0.62, y + s * 0.06 - (i === 2 ? s * 0.30 : 0), s * 0.44, s * 0.32);
        c.stroke();
      }
    } else if (k === 10) {
      /* 気象計算：雲と雨 */
      c.beginPath();
      c.arc(x - s * 0.26, y - s * 0.16, s * 0.34, Math.PI * 0.6, Math.PI * 1.9);
      c.arc(x + s * 0.24, y - s * 0.06, s * 0.30, Math.PI * 1.0, Math.PI * 2.2);
      c.stroke();
      for (i = 0; i < 3; i++) {
        c.beginPath();
        c.moveTo(x - s * 0.44 + i * s * 0.44, y + s * 0.34);
        c.lineTo(x - s * 0.54 + i * s * 0.44, y + s * 0.80);
        c.stroke();
      }
    } else if (k === 11) {
      /* 時系列AI：実線＋予測の点線 */
      c.beginPath();
      c.moveTo(x - s * 0.90, y + s * 0.66);
      c.lineTo(x + s * 0.10, y + s * 0.66);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.82, y + s * 0.30);
      c.lineTo(x - s * 0.44, y - s * 0.10);
      c.lineTo(x - s * 0.06, y + s * 0.16);
      c.stroke();
      c.setLineDash([s * 0.16, s * 0.14]);
      c.beginPath();
      c.moveTo(x - s * 0.06, y + s * 0.16);
      c.lineTo(x + s * 0.86, y - s * 0.46);
      c.stroke();
      c.setLineDash([]);
    } else if (k === 12) {
      /* 計算量：急な曲線 */
      c.beginPath();
      c.moveTo(x - s * 0.86, y + s * 0.66);
      c.lineTo(x + s * 0.86, y + s * 0.66);
      c.moveTo(x - s * 0.86, y + s * 0.66);
      c.lineTo(x - s * 0.86, y - s * 0.66);
      c.stroke();
      c.beginPath();
      for (i = 0; i <= 12; i++) {
        var u2 = i / 12;
        var px2 = x - s * 0.80 + u2 * s * 1.58;
        var py2 = y + s * 0.60 - u2 * u2 * s * 1.20;
        if (i === 0) c.moveTo(px2, py2); else c.lineTo(px2, py2);
      }
      c.stroke();
    } else if (k === 13) {
      /* データ整列：昇順の棒 */
      c.beginPath();
      c.rect(x - s * 0.82, y + s * 0.10, s * 0.36, s * 0.52);
      c.rect(x - s * 0.36, y - s * 0.10, s * 0.36, s * 0.72);
      c.rect(x + s * 0.10, y - s * 0.34, s * 0.36, s * 0.96);
      c.rect(x + s * 0.56, y - s * 0.58, s * 0.26, s * 1.20);
      c.stroke();
    } else if (k === 14) {
      /* 擬似乱数：散らばる点 */
      for (i = 0; i < 9; i++) {
        var rx = x + (rnd(i * 3.1 + 1) - 0.5) * s * 1.60;
        var ry = y + (rnd(i * 7.7 + 5) - 0.5) * s * 1.36;
        c.beginPath();
        c.arc(rx, ry, Math.max(1, s * 0.10), 0, Math.PI * 2);
        c.fill();
      }
    } else if (k === 15) {
      /* 音声処理：波形 */
      c.beginPath();
      c.moveTo(x - s * 0.90, y);
      for (i = 0; i <= 20; i++) {
        var u3 = i / 20;
        c.lineTo(x - s * 0.90 + u3 * s * 1.80, y - Math.sin(u3 * Math.PI * 4) * s * (0.30 + 0.36 * u3));
      }
      c.stroke();
    } else if (k === 16) {
      /* 画像処理：額と山 */
      c.beginPath();
      c.rect(x - s * 0.86, y - s * 0.66, s * 1.72, s * 1.34);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.80, y + s * 0.62);
      c.lineTo(x - s * 0.28, y - s * 0.14);
      c.lineTo(x + s * 0.14, y + s * 0.38);
      c.lineTo(x + s * 0.52, y - s * 0.06);
      c.lineTo(x + s * 0.82, y + s * 0.62);
      c.stroke();
    } else if (k === 17) {
      /* 階段設計：段 */
      c.beginPath();
      c.moveTo(x - s * 0.86, y + s * 0.66);
      c.lineTo(x - s * 0.86, y + s * 0.26);
      c.lineTo(x - s * 0.28, y + s * 0.26);
      c.lineTo(x - s * 0.28, y - s * 0.10);
      c.lineTo(x + s * 0.28, y - s * 0.10);
      c.lineTo(x + s * 0.28, y - s * 0.46);
      c.lineTo(x + s * 0.86, y - s * 0.46);
      c.stroke();
    } else if (k === 18) {
      /* 葉の並び：2枚の葉 */
      c.beginPath();
      c.moveTo(x - s * 0.78, y + s * 0.66);
      c.quadraticCurveTo(x - s * 0.62, y - s * 0.24, x + s * 0.02, y - s * 0.06);
      c.quadraticCurveTo(x - s * 0.26, y + s * 0.54, x - s * 0.78, y + s * 0.66);
      c.stroke();
      c.beginPath();
      c.moveTo(x + s * 0.78, y + s * 0.66);
      c.quadraticCurveTo(x + s * 0.62, y - s * 0.24, x - s * 0.02, y - s * 0.06);
      c.quadraticCurveTo(x + s * 0.26, y + s * 0.54, x + s * 0.78, y + s * 0.66);
      c.stroke();
    } else if (k === 19) {
      /* 貝の渦 */
      c.beginPath();
      for (i = 0; i <= 34; i++) {
        var a2 = i / 34 * Math.PI * 3.4;
        var r2 = s * (0.10 + 0.80 * (i / 34));
        var px3 = x + Math.cos(a2) * r2, py3 = y + Math.sin(a2) * r2;
        if (i === 0) c.moveTo(px3, py3); else c.lineTo(px3, py3);
      }
      c.stroke();
    } else if (k === 20) {
      /* 試合数：トーナメント */
      c.beginPath();
      c.moveTo(x - s * 0.86, y - s * 0.50);
      c.lineTo(x - s * 0.38, y - s * 0.50);
      c.lineTo(x - s * 0.38, y + s * 0.50);
      c.lineTo(x - s * 0.86, y + s * 0.50);
      c.moveTo(x - s * 0.38, y);
      c.lineTo(x + s * 0.14, y);
      c.stroke();
      c.beginPath();
      c.moveTo(x + s * 0.14, y);
      c.lineTo(x + s * 0.14, y - s * 0.62);
      c.moveTo(x + s * 0.14, y);
      c.lineTo(x + s * 0.14, y + s * 0.62);
      c.stroke();
      c.beginPath();
      c.arc(x + s * 0.66, y - s * 0.62, Math.max(1, s * 0.12), 0, Math.PI * 2);
      c.fill();
      c.beginPath();
      c.arc(x + s * 0.66, y + s * 0.62, Math.max(1, s * 0.12), 0, Math.PI * 2);
      c.fill();
    } else if (k === 21) {
      /* 利回り：上向き矢印と硬貨 */
      c.beginPath();
      c.moveTo(x - s * 0.80, y + s * 0.62);
      c.lineTo(x + s * 0.62, y - s * 0.50);
      c.stroke();
      c.beginPath();
      c.moveTo(x + s * 0.62, y - s * 0.50);
      c.lineTo(x + s * 0.20, y - s * 0.50);
      c.moveTo(x + s * 0.62, y - s * 0.50);
      c.lineTo(x + s * 0.62, y - s * 0.08);
      c.stroke();
      c.beginPath();
      c.arc(x - s * 0.46, y + s * 0.34, Math.max(1.6, s * 0.22), 0, Math.PI * 2);
      c.stroke();
    } else if (k === 22) {
      /* 品質推移：線と基準線 */
      c.beginPath();
      c.moveTo(x - s * 0.88, y + s * 0.10);
      c.lineTo(x + s * 0.88, y + s * 0.10);
      c.stroke();
      c.setLineDash([s * 0.18, s * 0.14]);
      c.beginPath();
      c.moveTo(x - s * 0.88, y - s * 0.34);
      c.lineTo(x + s * 0.88, y - s * 0.34);
      c.stroke();
      c.setLineDash([]);
      c.beginPath();
      c.moveTo(x - s * 0.84, y + s * 0.50);
      c.lineTo(x - s * 0.38, y + s * 0.28);
      c.lineTo(x + s * 0.02, y + s * 0.42);
      c.lineTo(x + s * 0.50, y - s * 0.10);
      c.lineTo(x + s * 0.84, y - s * 0.50);
      c.stroke();
    } else {
      /* 論理証明：3枚のドミノ */
      for (i = 0; i < 3; i++) {
        c.save();
        c.translate(x - s * 0.56 + i * s * 0.56, y + s * 0.66);
        c.rotate(-(i === 0 ? 0.08 : (i === 1 ? 0.44 : 0.84)));
        c.beginPath();
        c.rect(-s * 0.11, -s * 1.18, s * 0.22, s * 1.18);
        c.stroke();
        c.restore();
      }
    }
  }

  /* --- 結び：点列が弧の矢印でつながり、未来へ伸びる ------------------- */
  function sq6DrawClose(c, w, h, a, st) {
    if (a <= 0.01) return;
    var f = fx();
    var narrow = w < 620;
    var fs = narrow ? Math.max(11, 10.4 * f) : Math.max(14, 12.0 * f);
    var g = {
      x0: w * (narrow ? 0.08 : 0.10), x1: w * (narrow ? 0.84 : 0.88),
      yb: h * (narrow ? 0.80 : 0.78), amp: h * (narrow ? 0.34 : 0.40)
    };
    var tan = clamp(st ? (st.tan || 0) : 0, 0, 1);
    var N = 6, i;
    var pt = function (u) { return [lerp(g.x0, g.x1, u), g.yb - g.amp * Math.pow(u, 1.5)]; };

    text(narrow ? '状態 → ルール → 未来' : '今の状態 → 次のルール → 遠い未来', w / 2, Math.max(14, h * 0.105), {
      size: sqHeadFs() * 0.95, weight: 700, alpha: a * 0.85, maxWidth: w * 0.92
    });
    /* 点列（弧の下地。弧を描いたあとで改めて上に置く） */
    for (i = 0; i <= N; i++) {
      var on = clamp((tan - (i === 0 ? 0 : i * 0.10)) / 0.22, 0, 1);
      if (on <= 0.01) continue;
      var p = pt(i / N);
      sqDot(p[0], p[1], Math.max(2.4, 3.2 * f), i === N ? C.verm : C.ink, a * on);
    }
    /* 弧の矢印（隣り合う点をつなぐ）。点より先に描いて点を隠さない */
    for (i = 0; i < N; i++) {
      var av = clamp((tan - (i * 0.10 + 0.16)) / 0.26, 0, 1);
      if (av <= 0.01) continue;
      var p1 = pt(i / N), p2 = pt((i + 1) / N);
      var dx = p2[0] - p1[0], dy = p2[1] - p1[1];
      var len = Math.sqrt(dx * dx + dy * dy) || 1;
      var nx = -dy / len, ny = dx / len;
      if (ny > 0) { nx = -nx; ny = -ny; }
      var bulge = Math.min(fs * 1.15, len * 0.55);
      var mid = [(p1[0] + p2[0]) / 2 + nx * bulge, (p1[1] + p2[1]) / 2 + ny * bulge];
      var pts = [];
      for (var k = 0; k <= 12; k++) {
        var u = (k / 12) * av;
        pts.push([
          (1 - u) * (1 - u) * p1[0] + 2 * (1 - u) * u * mid[0] + u * u * p2[0],
          (1 - u) * (1 - u) * p1[1] + 2 * (1 - u) * u * mid[1] + u * u * p2[1]
        ]);
      }
      if (pts.length >= 2) {
        sqPoly(pts, a * 0.9, { color: C.verm, width: Math.max(1.3, 1.6 * f), seed: 700 + i, jitter: 0.2 });
        if (av > 0.85) {
          /* 弧の終わりに小さな矢じり */
          var e = pts[pts.length - 1], q = pts[pts.length - 2];
          var ang = Math.atan2(e[1] - q[1], e[0] - q[0]);
          var al = Math.max(5, fs * 0.55);
          sqPoly([e, [e[0] - Math.cos(ang - 0.5) * al, e[1] - Math.sin(ang - 0.5) * al]],
            a * 0.9, { color: C.verm, width: Math.max(1.2, 1.4 * f), seed: 730 + i, jitter: 0.1 });
          sqPoly([e, [e[0] - Math.cos(ang + 0.5) * al, e[1] - Math.sin(ang + 0.5) * al]],
            a * 0.9, { color: C.verm, width: Math.max(1.2, 1.4 * f), seed: 760 + i, jitter: 0.1 });
        }
      }
    }
    /* 点は弧の上に重ねる */
    for (i = 0; i <= N; i++) {
      var on3 = clamp((tan - (i === 0 ? 0 : i * 0.10)) / 0.22, 0, 1);
      if (on3 <= 0.01) continue;
      var p3 = pt(i / N);
      sqDot(p3[0], p3[1], Math.max(2.6, 3.6 * f), i === N ? C.verm : C.ink, a * on3);
    }
    /* 未来方向の点線矢印 */
    var fa = clamp((tan - 0.7) / 0.3, 0, 1);
    if (fa > 0.01) {
      var last = pt(1);
      var ex = Math.min(w * 0.96, g.x1 + w * 0.11);
      ctx.save();
      ctx.globalAlpha = a * fa * 0.75;
      ctx.strokeStyle = C.verm;
      ctx.lineWidth = Math.max(1.1, 1.4 * f);
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(last[0] + fs * 0.6, last[1] - fs * 0.2);
      ctx.lineTo(ex - fs * 0.8, last[1] - fs * 1.9);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
      text('未来', Math.min(ex, w - fs * 1.2), last[1] - fs * 2.3, {
        size: fs, color: C.verm, alpha: a * fa, weight: 700, maxWidth: w * 0.18
      });
    }

    var lbl = ['a1', 'a2', 'a3', 'a4', 'a5', 'a6', '…'];
    for (i = 0; i <= N; i += 2) {
      var q = pt(i / N);
      var on2 = clamp((tan - i * 0.10) / 0.22, 0, 1);
      if (on2 <= 0.01) continue;
      text(lbl[i], q[0], q[1] + fs * 1.5, {
        size: Math.max(9.5, 9.6 * f), color: C.light, alpha: a * on2, family: MATH_FONT, maxWidth: w * 0.2
      });
    }
  }

  /* --- Scene 6 のデータ ---------------------------------------------- */
  var SQ6 = {
    heading: 'ステップごとに変化がつながる場面なら、何でも。',
    headingLines: ['ステップごとに変化が', 'つながる場面なら、何でも。'],
    kindsTitle: '数列と漸化式の使い方 5つ',
    recap: [
      { label: '自然の渦', lines: ['自然', 'の渦'], draw: function (c, x, y, s) { sq6RecapIcon(0, c, x, y, s); } },
      { label: '積み上げ', lines: ['積み', '上げ'], draw: function (c, x, y, s) { sq6RecapIcon(1, c, x, y, s); } },
      { label: '貯金', draw: function (c, x, y, s) { sq6RecapIcon(2, c, x, y, s); } },
      { label: '増減', draw: function (c, x, y, s) { sq6RecapIcon(3, c, x, y, s); } },
      { label: '音階', draw: function (c, x, y, s) { sq6RecapIcon(4, c, x, y, s); } },
      { label: '天気・AI', lines: ['天気', '・AI'], draw: function (c, x, y, s) { sq6RecapIcon(5, c, x, y, s); } }
    ],
    types: [
      { title: '規則を読む', sub: '並び・模様', draw: function (c, x, y, s) { sq6TypeGlyph(0, c, x, y, s); } },
      { title: 'すべて足す', sub: '和・シグマ', draw: function (c, x, y, s) { sq6TypeGlyph(1, c, x, y, s); } },
      { title: '次を模擬', sub: 'ローン・人口', draw: function (c, x, y, s) { sq6TypeGlyph(2, c, x, y, s); } },
      { title: '音や比を設計', sub: 'ピアノ・ギター', draw: function (c, x, y, s) { sq6TypeGlyph(3, c, x, y, s); } },
      { title: '次の一歩を予測', sub: '天気予報・生成AI', draw: function (c, x, y, s) { sq6TypeGlyph(4, c, x, y, s); } }
    ],
    examples: [],
    close: sq6DrawClose,
    t: { recap: SQ6_RECAP_T, k1: SQ6_K1_T, k2: SQ6_K2_T, ex: SQ6_EX_T }
  };
  (function () {
    for (var i = 0; i < 24; i++) {
      (function (idx) {
        SQ6.examples.push({
          label: SQ6_EX_LABELS[idx],
          draw: function (c, x, y, s) { sq6ExGlyph(idx, c, x, y, s); }
        });
      }(i));
    }
  }());

  /* ================================================================== */
  /* 各ステップの enter / tick（ms から決定論的に決める）                 */
  /* ================================================================== */
  function sqEnter(n) {
    S.sq1AT = (n === 1) ? 1 : 0;
    S.sq2AT = (n === 2) ? 1 : 0;
    S.sq3AT = (n === 3) ? 1 : 0;
    S.sq4AT = (n === 4) ? 1 : 0;
    S.sq5AT = (n === 5) ? 1 : 0;
    S.sq6AT = (n === 6) ? 1 : 0;
  }

  function sqS1(sub) {
    S.sqSubs[0] = sub;
    S.sq1Bar = 0; S.sq1Pred = 0; S.sq1Sq = 0; S.sq1Chain = 0; S.sq1Card = 0;
    S.sq1GolSq = 0; S.sq1GolRat = 0; S.sq1GolTxt = 0; S.sq1GolSp = 0;
  }
  function sqS2(sub) { S.sqSubs[1] = sub; S.sq2Arith = 0; S.sq2Sum = 0; S.sq2Ratio = 0; S.sq2Part = 0; S.sq2Pair = 0; S.sq2Sum100 = 0; }
  function sqS3(sub) { S.sqSubs[2] = sub; S.sq3N = 0; S.sq3Fin = 0; S.sq3Loan = 0; S.sq3LoanTip = 0; S.sq3Pen = 0; }
  function sqS4(sub) { S.sqSubs[3] = sub; S.sq4N = 0; S.sq4Bif = 0; }
  function sqS5(sub) { S.sqSubs[4] = sub; S.sq5Algo = 0; S.sq5Order = 0; S.sq5Dom = 0; S.sq5Cond = 0; }

  /* --- Scene 1 --- */
  function sqEnterS1a() { sqEnter(1); sqS1(0); S.sq1Bar = 0; }
  function sqTickS1a(ms) {
    S.sq1Bar = clamp((ms - 600) / 1450, 0, 5);
    S.sq1Pred = clamp((ms - 8300) / 900, 0, 1);
  }
  function sqEnterS1b() { sqEnter(1); sqS1(1); S.sq1Sq = 0; }
  function sqTickS1b(ms) {
    S.sq1Sq = clamp((ms - 700) / 1750, 0, 7);
  }
  function sqEnterS1g() { sqEnter(1); sqS1(2); }
  function sqTickS1g(ms) {
    S.sq1GolSq = clamp((ms - 700) / 380, 0, 7);
    S.sq1GolRat = clamp((ms - 3600) / 900, 0, 5);
    S.sq1GolTxt = clamp((ms - 8800) / 1000, 0, 1);
    S.sq1GolSp = clamp((ms - 10400) / 3400, 0, 1);
  }
  function sqEnterS1c() { sqEnter(1); sqS1(3); S.sq1Chain = 0; S.sq1Card = 0; }
  function sqTickS1c(ms) {
    S.sq1Chain = clamp((ms - 900) / 7400, 0, 1);
    S.sq1Card = clamp((ms - 8600) / 900, 0, 1);
  }

  /* --- Scene 2 --- */
  function sqEnterS2a() { sqEnter(2); sqS2(0); }
  function sqTickS2a(ms) {
    S.sq2Arith = clamp((ms - 900) / 5600, 0, 1);
    S.sq2Sum = clamp((ms - 5800) / 900, 0, 1);
  }
  function sqEnterS2b() { sqEnter(2); sqS2(1); }
  function sqTickS2b(ms) {
    S.sq2Ratio = clamp((ms - 800) / 6200, 0, 1);
  }
  function sqEnterS2c() { sqEnter(2); sqS2(2); S.sq2Part = 0; S.sq2Pair = 0; S.sq2Sum100 = 0; }
  function sqTickS2c(ms) {
    S.sq2Part = clamp((ms - 500) / 2800, 0, 1);
    S.sq2Pair = clamp((ms - 3800) / 4800, 0, 1);
    S.sq2Sum100 = clamp((ms - 9800) / 1400, 0, 1);
  }
  function sqEnterS2d() { sqEnter(2); sqS2(3); }
  function sqTickS2d() { /* スライダーの値だけで決まる */ }

  /* --- Scene 3 --- */
  function sqEnterS3a() { sqEnter(3); sqS3(0); S.sq3R = 4.0; }
  function sqTickS3a(ms) {
    S.sq3N = clamp((ms - 500) / 410, 0, 20);
    S.sq3Fin = clamp((ms - 9000) / 900, 0, 1);
  }
  function sqEnterS3b() { sqEnter(3); sqS3(1); S.sq3R = S.sqrR; S.sq3N = 20; S.sq3Fin = 1; }
  function sqTickS3b() { S.sq3N = 20; S.sq3Fin = 1; }
  function sqEnterS3c() { sqEnter(3); sqS3(2); }
  function sqTickS3c(ms) {
    S.sq3Loan = clamp((ms - 500) / 720, 0, 11);
    S.sq3LoanTip = clamp((ms - 7600) / 900, 0, 1);
  }
  function sqEnterS3d() { sqEnter(3); sqS3(3); }
  function sqTickS3d(ms) {
    S.sq3Pen = clamp((ms - 600) / 5200, 0, 1);
  }

  /* --- Scene 4 --- */
  function sqEnterS4a() { sqEnter(4); sqS4(0); S.sq4K = 2.2; }
  function sqTickS4a(ms) {
    S.sq4K = 2.2;
    S.sq4N = clamp((ms - 600) / 320, 0, 25);
  }
  function sqEnterS4b() { sqEnter(4); sqS4(1); S.sq4K = 2.4; }
  function sqTickS4b(ms) {
    if (ms < 3200) S.sq4K = 2.4;
    else if (ms < 5800) S.sq4K = lerp(2.4, 3.2, easeInOutCubic((ms - 3200) / 2600));
    else S.sq4K = lerp(3.2, 3.7, easeInOutCubic(clamp((ms - 6400) / 2800, 0, 1)));
    S.sq4N = 25;
  }
  function sqEnterS4c() { sqEnter(4); sqS4(2); S.sq4K = S.sqkK; }
  function sqTickS4c() { S.sq4K = S.sqkK; S.sq4N = 25; }
  function sqEnterS4d() { sqEnter(4); sqS4(3); }
  function sqTickS4d(ms) {
    S.sq4Bif = clamp((ms - 600) / 11200, 0, 1);
  }

  /* --- Scene 5 --- */
  function sqEnterS5a() { sqEnter(5); sqS5(0); }
  function sqTickS5a(ms) {
    S.sq5Algo = clamp((ms - 400) / 9500, 0, 1);
  }
  function sqEnterS5b() { sqEnter(5); sqS5(1); }
  function sqTickS5b(ms) {
    S.sq5Order = clamp((ms - 400) / 9500, 0, 1);
  }
  function sqEnterS5c() { sqEnter(5); sqS5(2); }
  function sqTickS5c(ms) {
    S.sq5Cond = clamp((ms - 400) / 5500, 0, 1);
    S.sq5Dom = clamp((ms - 4200) / 5800, 0, 1);
  }

  /* --- Scene 6（汎用エンジン） --- */
  function sq6Enter(step) { sqEnter(6); s6gEnter(SQ6, S.sq6, step); }
  function sq6Tick(step, ms) { s6gTick(SQ6, S.sq6, step, ms); }

  /* ================================================================== */
  /* 本描画（シーン別）                                                  */
  /* ================================================================== */
  function sqDrawScene1(a) {
    var sub = S.sqSubs[0];
    if (sub === 0) sqDrawStairs(a);
    else if (sub === 1) sqDrawFibo(a);
    else if (sub === 2) sqDrawGolden(a);
    else sqDrawChain(a);
  }
  function sqDrawScene2(a) {
    var sub = S.sqSubs[1];
    if (sub === 0) sqDrawArith(a);
    else if (sub === 1) sqDrawRatio(a);
    else if (sub === 2) sqDrawGauss(a);
    else sqDrawPlay2(a);
  }
  function sqDrawScene3(a) {
    var sub = S.sqSubs[2];
    if (sub === 0 || sub === 1) sqDrawSave(a);
    else if (sub === 2) sqDrawLoan(a);
    else sqDrawPension(a);
  }
  function sqDrawScene4(a) {
    var sub = S.sqSubs[3];
    if (sub === 3) sqDrawBifurcation(a);
    else sqDrawLogi(a, S.sq4K, (sub === 1 && S.sq4K > 3.5) ? 1 : 0);
  }
  function sqDrawScene5(a) {
    var sub = S.sqSubs[4];
    if (sub === 0) sqDrawAlgo(a);
    else if (sub === 1) sqDrawOrder(a);
    else sqDrawInduct(a);
  }

  function sqDraw() {
    if (S.sq1A > 0.01) sqDrawScene1(S.sq1A);
    if (S.sq2A > 0.01) sqDrawScene2(S.sq2A);
    if (S.sq3A > 0.01) sqDrawScene3(S.sq3A);
    if (S.sq4A > 0.01) sqDrawScene4(S.sq4A);
    if (S.sq5A > 0.01) sqDrawScene5(S.sq5A);
    if (S.sq6A > 0.01) drawScene6Generic(SQ6, S.sq6, S.sq6A);
  }

  /* ================================================================== */
  /* 体験（r ／ 年利 ／ 成長係数）の読み上げ                              */
  /* ================================================================== */
  function sqS8(r) {
    var s = 0, i;
    for (i = 0; i < 8; i++) s += Math.pow(r, i);
    return s;
  }
  function sqUpdateReadout(entry) {
    if (!readoutEl) return;
    var val = entry();
    if (readoutEl.textContent !== val) readoutEl.textContent = val;
  }
  function sqReadoutD() {
    sqUpdateReadout(function () {
      var s = sqS8(S.sqdR);
      return '公比 r = ' + S.sqdR.toFixed(1) + ' ／ 8項の和 S8 = ' +
        (s < 100 ? s.toFixed(2) : Math.round(s));
    });
    if (nValue) nValue.textContent = S.sqdR.toFixed(1);
  }
  function sqReadoutR() {
    sqUpdateReadout(function () {
      var A = sq3Balances(S.sqrR, 20);
      var total = A[20];
      return '年利 ' + S.sqrR.toFixed(1) + '% ／ 20年後 ' + Math.round(total) +
        '万円（元本200万円＋利息' + Math.round(total - 200) + '万円）';
    });
    if (nValue) nValue.textContent = S.sqrR.toFixed(1) + '%';
  }
  function sqReadoutK() {
    sqUpdateReadout(function () {
      var k = S.sqkK;
      return '成長係数 k = ' + k.toFixed(1) + ' ／ ' + sqPhase(k) + '（25歩の推移）';
    });
    if (nValue) nValue.textContent = S.sqkK.toFixed(1);
  }

  /* 体験のステップ中だけ、汎用の読み上げ行（x = …）を上書きしない。
     テンプレートの draw() は未知の interactiveKind で x の文言を書き込むため、
     その1行だけをここで止める（他単元の表示には触れない） */
  function sqPromptActive() {
    if (mode !== 'waiting' || !promptEl || promptEl.hidden) return false;
    var k = promptKind();
    return k === 'sqd' || k === 'sqr' || k === 'sqk';
  }
  (function sqGuardReadout() {
    try {
      if (!readoutEl) return;
      var desc = Object.getOwnPropertyDescriptor(Node.prototype, 'textContent');
      if (!desc || !desc.set) return;
      Object.defineProperty(readoutEl, 'textContent', {
        configurable: true,
        get: function () { return desc.get.call(this); },
        set: function (v) {
          if (sqPromptActive() && /^x = /.test(String(v))) return;
          desc.set.call(this, v);
        }
      });
    } catch (e) { /* 失敗しても表示が少し残るだけ */ }
  }());

  /* ================================================================== */
  /* ステップ定義（24ステップ）                                          */
  /* ================================================================== */
  var STEPS_SEQ = [
    /* ---- Scene 1：数の並びにひそむルール ---- */
    {
      id: 'sq1-steps', scene: 1, dur: 12500, voiceAt: 0.3,
      speech: '一、二、三、四。決まったルールで並んだ数の列を、数列と呼びます。規則が分かれば、ずっと先も計算できます。',
      enter: sqEnterS1a,
      tick: function (p, ms) { sqTickS1a(ms); }
    },
    {
      id: 'sq1-fibo', scene: 1, dur: 15200, voiceAt: 0.3,
      speech: '前の二つを足して次をつくる、フィボナッチ数列。一、一、二、三、五、八と並ぶ数の正方形をつなげて弧を描くと、ひまわりの種や貝殻の渦と同じ形が現れるんです。',
      enter: sqEnterS1b,
      tick: function (p, ms) { sqTickS1b(ms); }
    },
    {
      id: 'sq1-golden', scene: 1, dur: 10800, voiceAt: 0.3,
      speech: 'フィボナッチ数列の隣り合う数の比は、黄金比と呼ばれる決まった数に近づきます。美術や建築の美しい比率にも使われているんです。',
      enter: sqEnterS1g,
      tick: function (p, ms) { sqTickS1g(ms); }
    },
    {
      id: 'sq1-next', scene: 1, dur: 10100, voiceAt: 0.3,
      speech: 'いまの数値から、次の一歩を決める式。これを漸化式と言います。ルールさえ分かれば、未来を一歩ずつたどれるんです。',
      enter: sqEnterS1c,
      tick: function (p, ms) { sqTickS1c(ms); }
    },
    /* ---- Scene 2：足し算の並び・かけ算の並び ---- */
    {
      id: 'sq2-arith', scene: 2, dur: 10500, voiceAt: 0.3,
      speech: '毎回同じ数を足すのが等差数列。同じ数をかけるのが等比数列。並べた数を全部足す長い式を短く書くときは、合計を意味する『シグマ』という記号を使います。',
      enter: sqEnterS2a,
      tick: function (p, ms) { sqTickS2a(ms); }
    },
    {
      id: 'sq2-gauss', scene: 2, dur: 7400, voiceAt: 0.3,
      speech: '等差数列の合計も工夫で一瞬です。一から百の階段を逆さにもう一つ重ねると、高さ百一、横幅百の長方形になるので、半分に割って一瞬で五千五十と出せるんです。',
      enter: sqEnterS2c,
      tick: function (p, ms) { sqTickS2c(ms); }
    },
    {
      id: 'sq2-ratio', scene: 2, dur: 8600, voiceAt: 0.3,
      speech: '等比数列は、かけていく数、つまり公比が、1より小さいか大きいかで、未来の姿ががらりと変わります。',
      enter: sqEnterS2b,
      tick: function (p, ms) { sqTickS2b(ms); }
    },
    {
      id: 'sq2-play', scene: 2, dur: 7300, voiceAt: 0.3,
      interactive: true, interactiveKind: 'sqd',
      speech: '公比のスライダーを動かして、8つの棒の高さと、その合計がどう変わるか確かめてみましょう。',
      enter: sqEnterS2d,
      tick: function (p, ms) { sqTickS2d(ms); }
    },
    /* ---- Scene 3：お金の積立とローンの設計図 ---- */
    {
      id: 'sq3-save', scene: 3, dur: 12300, voiceAt: 0.3,
      speech: '毎年十万円を積み立てて、利息がつく貯金を考えましょう。今年の残高に利息をかけ、十万円を足す。これが来年の残高を決める漸化式です。',
      enter: sqEnterS3a,
      tick: function (p, ms) { sqTickS3a(ms); }
    },
    {
      id: 'sq3-play', scene: 3, dur: 6100, voiceAt: 0.3,
      interactive: true, interactiveKind: 'sqr',
      speech: '年利のスライダーを動かして、二十年後の残高と利息のふくらみ方を比べてみましょう。',
      enter: sqEnterS3b,
      tick: function (p, ms) { sqTickS3b(ms); }
    },
    {
      id: 'sq3-loan', scene: 3, dur: 11000, voiceAt: 0.3,
      speech: '住宅ローンや奨学金の返済も、まったく同じ仕組みです。利息を足して返済額を引く漸化式から、利息も一緒に返して十年でぴったりゼロにする、毎年の返済額が決まっているんです。',
      enter: sqEnterS3c,
      tick: function (p, ms) { sqTickS3c(ms); }
    },
    {
      id: 'sq3-pension', scene: 3, dur: 7700, voiceAt: 0.3,
      speech: '年金の試算も同じ漸化式です。毎年百二十万円を二十年間受け取るには、ふつう二千四百万円必要です。でも残高に年利二パーセントの利息がつく漸化式で計算すると、最初は約千九百六十二万円あれば足りるんです。',
      enter: sqEnterS3d,
      tick: function (p, ms) { sqTickS3d(ms); }
    },
    /* ---- Scene 4：小さなルールから生まれる複雑な世界 ---- */
    {
      id: 'sq4-eco', scene: 4, dur: 10400, voiceAt: 0.3,
      speech: '島にすむ生き物の数も、漸化式で表せます。島がいっぱいの定員を百パーセントとし、今の割合と残りの空きスペースに増える勢い k をかける式にすると、数が少ないときは増え、満員に近づくとエサ不足でブレーキがかかるんです。',
      enter: sqEnterS4a,
      tick: function (p, ms) { sqTickS4a(ms); }
    },
    {
      id: 'sq4-chaos', scene: 4, dur: 11100, voiceAt: 0.3,
      speech: '不思議なことに、まったく同じ決まったルールなのに、増える勢いを少し大きくするだけで、数は上がったり下がったりを繰り返し、ついにはランダムのように先が読めない『カオス』になるんです。',
      enter: sqEnterS4b,
      tick: function (p, ms) { sqTickS4b(ms); }
    },
    {
      id: 'sq4-play', scene: 4, dur: 8050, voiceAt: 0.3,
      interactive: true, interactiveKind: 'sqk',
      speech: '増える勢いのスライダーを動かして、安定、振動、カオスへと変わる境目を探してみましょう。',
      enter: sqEnterS4c,
      tick: function (p, ms) { sqTickS4c(ms); }
    },
    {
      id: 'sq4-bifurcation', scene: 4, dur: 8200, voiceAt: 0.3,
      speech: '左のグラフで十分に時間が経ったあとの赤い点だけを抜き出し、勢い k ごとに右の図へ縦に並べたのが『分岐図』です。一定の数に落ち着くときは点が一か所なので線が一本、二つの数を行き来すると線が二本に分かれ、さらに勢いを上げると点が散らばって予測できないカオスになるんです。',
      enter: sqEnterS4d,
      tick: function (p, ms) { sqTickS4d(ms); }
    },
    /* ---- Scene 5：音階の秘密と、天気・AIの未来予測 ---- */
    {
      id: 'sq5-algo', scene: 5, dur: 12500, voiceAt: 0.3,
      speech: 'ドから1オクターブ高いドまで、音の揺れ（周波数）はちょうど2倍になります。その間を12の半音に均等に分けるため、ピアノの鍵盤は1つ右へ進むごとに約1.059倍（2の12乗根）になる等比数列で設計されているんです。',
      enter: sqEnterS5a,
      tick: function (p, ms) { sqTickS5a(ms); }
    },
    {
      id: 'sq5-order', scene: 5, dur: 12500, voiceAt: 0.3,
      speech: 'ギターの指板の金属の仕切り（フレット）が、根元側ほど狭くなっているのも同じ等比数列です。弦の長さを1半音ごとに一定の割合（約0.944倍）で短くしていくことで、どの音も正確に1オクターブで半分・周波数2倍になるよう作られているんです。',
      enter: sqEnterS5b,
      tick: function (p, ms) { sqTickS5b(ms); }
    },
    {
      id: 'sq5-induct', scene: 5, dur: 15500, voiceAt: 0.3,
      speech: 'もう一つ、私たちの毎日を支えるのが漸化式による未来予測です。天気予報は「いまの気温・風・気圧」から10分後の状態を計算し、その結果を使ってさらに10分後を計算し続けます。生成AIが「これまでの言葉の並び」から次の一語を順に予測して文章を作る仕組みも、前までの結果から次を決める数列・漸化式の仲間なんです。',
      enter: sqEnterS5c,
      tick: function (p, ms) { sqTickS5c(ms); }
    },
    /* ---- Scene 6：一歩ずつ未来をつなぐ ---- */
    {
      id: 'sq6-recap', scene: 6, dur: 12600, voiceAt: 0.3,
      speech: '自然の渦、等差と等比、積立とローン、生き物の増減、音楽の音階、天気や生成AIの予測。どれも数列と漸化式が支えていました。',
      enter: function () { sq6Enter(0); },
      tick: function (p, ms) { sq6Tick(0, ms); }
    },
    {
      id: 'sq6-kinds-1', scene: 6, dur: 18000, voiceAt: 0.3,
      speech: '数列と漸化式の使い方は、大きく五つあります。一つ目は、並びの法則を見つけて先を予測すること。二つ目は、毎回の積み上げを合計すること。三つ目は、一歩前の状態から次の未来を模擬すること。',
      enter: function () { sq6Enter(1); },
      tick: function (p, ms) { sq6Tick(1, ms); }
    },
    {
      id: 'sq6-kinds-2', scene: 6, dur: 11200, voiceAt: 0.3,
      speech: '四つ目は、ピアノの音階やギターのフレットのように音や比率を設計すること。五つ目は、天気予報や生成AIのように、前までの結果から次の一歩を予測し続けることです。',
      enter: function () { sq6Enter(2); },
      tick: function (p, ms) { sq6Tick(2, ms); }
    },
    {
      id: 'sq6-many', scene: 6, dur: 34800, voiceAt: 0.3,
      speech: 'ステップごとに変化がつながる場面なら、なんでも。積立貯金、住宅ローン、奨学金、年金試算、人口予測、生態系、感染症推移、薬の服用、在庫推移、渋滞モデル、気象予測、AI時系列。計算量、データ整列、擬似乱数、デジタル音、画像処理、建物の段差、植物の葉、貝殻の渦、トーナメント、利回り、品質推移、ドミノ証明。',
      enter: function () { sq6Enter(3); },
      tick: function (p, ms) { sq6Tick(3, ms); }
    },
    {
      id: 'sq6-close', scene: 6, dur: 9800, voiceAt: 0.5,
      speech: '今の状態と、次へ進むルール。この二つをつなぎ続ければ、遠い未来の姿も、一歩ずつ確かに見えてきます。',
      enter: function () { sq6Enter(4); },
      tick: function (p, ms) { sq6Tick(4, ms); }
    }
  ];

  /* ================================================================== */
  /* 登録                                                                */
  /* ================================================================== */
  registerExternalUnit({
    key: 'seq',
    exGlyph: sq6ExGlyph,
    order: 6,
    title: '数列と漸化式 — ルールから未来をつなぐ',
    short: '数列',
    sub: '— ルールから未来をつなぐ',
    sceneTitles: {
      1: '数の並びにひそむルール',
      2: '足し算の並び・かけ算の並び',
      3: 'お金の積立とローンの設計図',
      4: '小さなルールから生まれる複雑な世界',
      5: '音階の秘密と、天気・AIの未来予測',
      6: '一歩ずつ未来をつなぐ'
    },
    total: 6,
    endTitle: '「次の1歩のルール」が、未来の姿を描く',
    endText: '自然の模様も、等差と等比の積み重ねも、毎年の積立とローンも、音階の設計や天気・AIの予測も。数列と漸化式は、1歩ずつ未来をつなぐ設計図です。',
    canvasLabel: '数列の図。棒グラフや折れ線が、決まったルールで次の値へつながっていきます。',
    cardMeta: '全6シーン・約5分',
    cardSvg:
      '<svg viewBox="0 0 120 72" fill="none" stroke="currentColor" stroke-width="2.2" ' +
      'stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M12 60 H108" opacity=".45"/>' +
      '<path d="M16 58 V48 M33 58 V41 M50 58 V34 M67 58 V27 M84 58 V20 M101 58 V13"/>' +
      '<circle cx="16" cy="48" r="2.6" fill="currentColor" stroke="none"/>' +
      '<circle cx="33" cy="41" r="2.6" fill="currentColor" stroke="none"/>' +
      '<circle cx="50" cy="34" r="2.6" fill="currentColor" stroke="none"/>' +
      '<circle cx="67" cy="27" r="2.6" fill="currentColor" stroke="none"/>' +
      '<circle cx="84" cy="20" r="2.6" fill="currentColor" stroke="none"/>' +
      '<circle cx="101" cy="13" r="2.6" fill="#D94E41" stroke="none"/>' +
      '<path d="M18 45 Q24 33 31 38 M35 38 Q41 26 48 31 M52 31 Q58 19 65 24" stroke="#D94E41" opacity=".85"/>' +
      '</svg>',
    steps: STEPS_SEQ,
    audioMs: {
      'sq1-steps': 12696, 'sq1-fibo': 16248, 'sq1-golden': 9960, 'sq1-next': 10752,
      'sq2-arith': 12912, 'sq2-ratio': 9984, 'sq2-gauss': 13344, 'sq2-play': 6528,
      'sq3-save': 12672, 'sq3-play': 6504, 'sq3-loan': 14160, 'sq3-pension': 19680,
      'sq4-eco': 17256, 'sq4-chaos': 13080, 'sq4-play': 7368, 'sq4-bifurcation': 24048,
      'sq5-algo': 18936, 'sq5-order': 22104, 'sq5-induct': 28224,
      'sq6-recap': 13272, 'sq6-kinds-1': 17904, 'sq6-kinds-2': 14280,
      'sq6-many': 34008, 'sq6-close': 9480
    },
    prompts: {
      sqd: {
        title: '公比を変えてみよう',
        hint: 'スライダー（または左右の矢印キー）で公比 r を動かすと、8本の棒と合計 S8 が同時に変わります。r を1より小さくすると何が起きるでしょう。',
        slider: {
          box: stageSlider, range: nRange, labelEl: nLabel, labelText: '公比 r',
          min: 0.5, max: 2.0, step: 0.1,
          get: function () { return S.sqdR; },
          set: function (v) { S.sqdR = clamp(Math.round(v * 10) / 10, 0.5, 2.0); },
          format: function (v) { return Number(v).toFixed(1); },
          valueText: function () { return '公比 ' + S.sqdR.toFixed(1); }
        },
        readout: sqReadoutD
      },
      sqr: {
        title: '年利を変えてみよう',
        hint: 'スライダーで年利を動かすと、20年後の残高が変わります。元本は毎年10万円ずつの200万円です。利息だけで何年ぶん増えるかを見てみましょう。',
        slider: {
          box: stageSlider, range: nRange, labelEl: nLabel, labelText: '年利（%）',
          min: 0, max: 10, step: 0.5,
          get: function () { return S.sqrR; },
          set: function (v) {
            S.sqrR = clamp(Math.round(v * 2) / 2, 0, 10);
            S.sq3R = S.sqrR;
          },
          format: function (v) { return Number(v).toFixed(1); },
          valueText: function () { return '年利 ' + S.sqrR.toFixed(1) + 'パーセント'; }
        },
        readout: sqReadoutR
      },
      sqk: {
        title: '増える勢いを変えてみよう',
        hint: 'スライダーで成長係数 k を動かすと、25歩の推移が変わります。k を上げていくと、安定・振動・カオスの境目が見つかります。',
        slider: {
          box: stageSlider, range: nRange, labelEl: nLabel, labelText: '成長係数 k',
          min: 1.5, max: 3.8, step: 0.1,
          get: function () { return S.sqkK; },
          set: function (v) {
            S.sqkK = clamp(Math.round(v * 10) / 10, 1.5, 3.8);
            S.sq4K = S.sqkK;
          },
          format: function (v) { return Number(v).toFixed(1); },
          valueText: function () { return '成長係数 ' + S.sqkK.toFixed(1); }
        },
        readout: sqReadoutK
      }
    },
    draw: sqDraw,
    resetState: function () {
      S.sqScene = 0;
      S.sq1A = 0; S.sq1AT = 0; S.sq2A = 0; S.sq2AT = 0;
      S.sq3A = 0; S.sq3AT = 0; S.sq4A = 0; S.sq4AT = 0;
      S.sq5A = 0; S.sq5AT = 0; S.sq6A = 0; S.sq6AT = 0;
      S.sqSubs = [0, 0, 0, 0, 0, 0];
      S.sq1Bar = 0; S.sq1Pred = 0; S.sq1Sq = 0; S.sq1Chain = 0; S.sq1Card = 0;
      S.sq1GolSq = 0; S.sq1GolRat = 0; S.sq1GolTxt = 0; S.sq1GolSp = 0;
      S.sq2Arith = 0; S.sq2Sum = 0; S.sq2Ratio = 0; S.sq2Part = 0; S.sq2Pair = 0; S.sq2Sum100 = 0;
      S.sq3N = 0; S.sq3Fin = 0; S.sq3Loan = 0; S.sq3LoanTip = 0; S.sq3Pen = 0; S.sq3R = 4.0;
      S.sq4K = 2.2; S.sq4N = 0; S.sq4Bif = 0;
      S.sq5Algo = 0; S.sq5Order = 0; S.sq5Dom = 0; S.sq5Cond = 0;
      S.sqdR = 1.4; S.sqrR = 4.0; S.sqkK = 2.4;
      if (!S.sq6) {
        S.sq6 = { step: 0, ms: 0, dot: [], cur: -1, typeOn: [], typeLit: [], ex: [], exLit: [],
          baseA: 0, kindsA: 0, gridA: 0, closeA: 0, tan: 0 };
      }
      var i;
      for (i = 0; i < 6; i++) { S.sq6.dot[i] = 0; S.sq6.typeOn[i] = 0; S.sq6.typeLit[i] = 1; }
      for (i = 0; i < 5; i++) { S.sq6.typeOn[i] = 0; S.sq6.typeLit[i] = 1; }
      for (i = 0; i < 24; i++) { S.sq6.ex[i] = 0; S.sq6.exLit[i] = 1; }
      s6gReset(S.sq6);
    },
    resetStep: function (st) {
      S.sq1AT = 0; S.sq2AT = 0; S.sq3AT = 0;
      S.sq4AT = 0; S.sq5AT = 0; S.sq6AT = 0;
      S.sqScene = st ? st.scene : 0;
    },
    alphas: [
      ['sq1A', 'sq1AT'], ['sq2A', 'sq2AT'], ['sq3A', 'sq3AT'],
      ['sq4A', 'sq4AT'], ['sq5A', 'sq5AT'], ['sq6A', 'sq6AT']
    ]
  });
}());
