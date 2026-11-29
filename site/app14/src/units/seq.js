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

    sqTop2(a, '決まったルールで並ぶ数の列＝数列', '並んだ数の列＝数列', 'a_n = n（1段ずつ増える）');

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
      sqNote('a_' + (i + 1), cx, baseY + as * 1.35, a, { size: as, maxWidth: step });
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
      sqNote('a_10', px, baseY + as * 1.35, a * pr, { size: as, color: C.verm, maxWidth: step });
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

    sqTop(a, 'F(n+2) = F(n+1) + F(n)', '前の2つを足すと、次の数になる');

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
      { y: box.y0 + h * 0.32, label: '等差（+3）', formula: 'a(n+1) = a(n) + 3', vals: [2, 5, 8, 11], col: C.indigo },
      { y: box.y0 + h * 0.70, label: '等比（×3）', formula: 'a(n+1) = 3 × a(n)', vals: [1, 3, 9, 27], col: C.verm }
    ];
    var chipW = Math.min(w * 0.20, 108);
    var gap = Math.min(w * 0.06, 40);
    var totalW = chipW * 4 + gap * 3;
    var x0 = box.x0 + (w - totalW) / 2;
    var chipH = Math.min(Math.max(28, h * 0.18), 54);
    var i, r;

    sqTop2(a, 'a(n) から a(n+1) を決める式＝漸化式', 'a(n) → a(n+1) の式＝漸化式',
      '初項と、次の1歩のルールだけあればよい');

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
    var gy0 = box.y0 + h * 0.20;
    var gy1 = box.y1 - h * 0.05;
    var defs = [
      { vals: [2, 4, 6, 8, 10], kind: 'indigo', max: 10, title: '等差（+2）', sub: 'a_n = 2n' },
      { vals: [2, 6, 18, 54, 162], kind: 'verm', max: 162, title: '等比（×3）', sub: 'a_n = 2×3^(n-1)' }
    ];
    var i;

    sqTop2(a, '足していく並びと、かけていく並び', '足す並びと、かける並び',
      'S(n) = a1 + a2 + … + an（Σ は「全部足す」）');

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
      var cy = box.y1 - h * 0.005;
      text('S = a1 + a2 + … + an', box.x0 + w / 2, cy, {
        size: sqAxisFs() * 0.95, color: C.light, alpha: a * S.sq2Sum, maxWidth: w * 0.94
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
    var x0 = box.x0 + w * 0.02;
    var barsW = w * 0.94;
    var baseY = box.y1 - Math.max(14, h * 0.07);
    var topY = box.y0 + h * (S.sq2Sum100 > 0.5 ? 0.30 : 0.10);
    var unit = (baseY - topY) / 108;
    var n = 100;
    var bw = barsW / n;
    var i, h1, h2;

    sqTop(a, '1 + 2 + … + 100 = 5050', '並べ替えると、同じ高さの長方形になる');

    for (i = 1; i <= n; i++) {
      var px = x0 + (i - 1) * bw;
      h1 = i * unit * easeOutCubic(clamp(S.sq2Part, 0, 1));
      sqBar(px, baseY - h1, Math.max(1, bw * 0.86), h1, 'rgba(43,91,132,0.32)', a);
      h2 = (101 - i) * unit * S.sq2Pair;
      if (S.sq2Pair > 0.01 && h2 > 0.3) {
        sqBar(px, baseY - h1 - h2, Math.max(1, bw * 0.86), h2, 'rgba(217,78,65,0.30)', a);
      }
    }

    sqNote('1', x0 + bw * 0.5, baseY + as * 1.35, a, { size: as, maxWidth: 26 });
    sqNote('100', x0 + barsW - bw * 0.5, baseY + as * 1.35, a, { size: as, maxWidth: 46 });

    if (S.sq2Pair > 0.6) {
      var pa = clamp((S.sq2Pair - 0.6) / 0.4, 0, 1);
      var topLineY = baseY - 101 * unit;
      ctx.save();
      ctx.globalAlpha = a * pa * 0.5;
      ctx.strokeStyle = C.verm;
      ctx.lineWidth = Math.max(1, 1.2 * f);
      ctx.setLineDash([5, 5]);
      ctx.strokeRect(x0, topLineY, barsW, baseY - topLineY);
      ctx.restore();
      sqNote('ペアで 101 が 50組', box.x0 + w / 2, topLineY - num * 1.0, a * pa, {
        size: sqNumFs(), color: C.verm, weight: 700, maxWidth: w * 0.9
      });
    }
    if (S.sq2Sum100 > 0.01) {
      text('50 × 101 = 5050', box.x0 + w / 2, topY - num * 1.6, {
        size: sqHeadFs(), weight: 700, alpha: a * S.sq2Sum100,
        color: C.ink, family: MATH_FONT, maxWidth: w * 0.9
      });
    }
  }

  /* --- 2-4：体験（公比 r を動かす） ---------------------------------- */
  function sqDrawPlay2(a) {
    var f = fx(), box = sqBox(), as = sqAxisFs(), num = sqNumFs();
    var w = box.x1 - box.x0, h = box.y1 - box.y0;
    var r = S.sqdR;
    var y0 = box.y0 + h * 0.14, baseY = box.y1 - Math.max(16, h * 0.08);
    var vals = [], sum = 0, i, mx = 1;
    for (i = 0; i < 8; i++) { var v = Math.pow(r, i); vals.push(v); sum += v; mx = Math.max(mx, v); }
    var bw = (w * 0.94) / 8;
    var x0 = box.x0 + w * 0.03;

    text('r = ' + r.toFixed(1), box.x0 + w * 0.02, Math.max(15, H * 0.085), {
      size: sqHeadFs(), weight: 700, alpha: a, align: 'left', maxWidth: w * 0.34
    });
    text('S8 = ' + (sum < 100 ? sum.toFixed(2) : Math.round(sum)), box.x0 + w * 0.98, Math.max(15, H * 0.085), {
      size: sqHeadFs(), weight: 700, alpha: a, align: 'right', color: C.verm, maxWidth: w * 0.52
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
    var pv = 120 * (1 - Math.pow(1.02, -20)) / 0.02;   /* 年120万を20年、利回り2% */
    return { take: 2400, need: pv };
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
    var f = fx(), box = sqBox(), as = sqAxisFs();
    var w = box.x1 - box.x0, h = box.y1 - box.y0;
    var pen = sq3Pension();
    var rows = [
      { label: '受取の合計', value: pen.take, col: 'verm', note: '年120万 × 20年' },
      { label: '必要な元本', value: pen.need, col: 'indigo', note: '利回り2%で逆算' }
    ];
    var barX = box.x0 + w * 0.42;
    var barW = w * 0.50;
    var rh = h * 0.22;
    var i;

    sqTop2(a, '受け取る額から、今いくら必要かを逆算', '受け取り額から元本を逆算',
      '積立の漸化式を逆向きにたどる');

    for (i = 0; i < 2; i++) {
      var p = clamp(S.sq3Pen * 2 - i, 0, 1);
      var cy = box.y0 + h * (0.26 + i * 0.34);
      sqNote(rows[i].label, box.x0 + w * 0.02, cy - rh * 0.46, a * (0.35 + 0.65 * p), {
        size: sqNumFs(), align: 'left', weight: 700, maxWidth: w * 0.38
      });
      sqNote(rows[i].note, box.x0 + w * 0.02, cy + rh * 0.06, a * (0.35 + 0.65 * p), {
        size: as, align: 'left', maxWidth: w * 0.38
      });
      var bwid = (rows[i].value / pen.take) * barW * easeOutCubic(p);
      sqCol(barX, cy - rh * 0.42, Math.max(2, bwid), rh * 0.84, rows[i].col, a);
      if (p > 0.35) {
        text(Math.round(rows[i].value) + '万', Math.min(barX + bwid + as * 0.5, box.x1 - as * 2.2), cy, {
          size: sqNumFs(), weight: 700, alpha: a * p,
          color: rows[i].col === 'verm' ? C.verm : C.ink, align: 'left', maxWidth: w * 0.26
        });
      }
    }

    if (S.sq3Pen > 0.55) {
      var d = clamp((S.sq3Pen - 0.55) / 0.45, 0, 1);
      text('差 ' + Math.round(pen.take - pen.need) + '万円ぶん、運用が助ける', box.x0 + w / 2, box.y0 + h * 0.90, {
        size: sqNumFs(), color: C.verm, alpha: a * d, weight: 700, maxWidth: w * 0.96
      });
      sqNote('120万 ×（1 − 1.02^(−20)）÷ 0.02 ≒ ' + Math.round(pen.need) + '万',
        box.x0 + w / 2, box.y1 - h * 0.015, a * d, { size: sqAxisFs() * 0.95, maxWidth: w * 0.96 });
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
      x0: box.x0 + w * 0.11, x1: box.x1 - w * 0.02,
      yt: box.y0 + h * 0.18, yb: box.y1 - Math.max(22, h * 0.11)
    };
    var pts = sqLogi(k, 25, 0.1);
    var N = 25;
    var i;

    text('x(n+1) = ' + k.toFixed(1) + ' × x(n) × (1 − x(n))', W / 2, Math.max(14, H * 0.078), {
      size: sqHeadFs(), weight: 700, alpha: a, maxWidth: W * 0.94
    });

    /* 相のラベル（狭幅では k の値は式に含まれるので省く） */
    var ph = sqPhase(k);
    var labY = Math.max(14, H * 0.078) + sqHeadFs() * 1.15;
    text(ph, box.x1, labY, {
      size: sqNumFs(), weight: 700, alpha: a, align: 'right',
      color: ph === 'カオス' ? C.verm : (ph === '振動' ? C.verm : C.indigo), maxWidth: w * 0.4
    });
    if (!sqNarrow()) {
      sqNote('k = ' + k.toFixed(1), box.x0, labY, a, { size: as, align: 'left', maxWidth: w * 0.4 });
    }

    sqAxes(g, a, {
      yTicks: [{ v: 0, label: '0' }, { v: 0.5, label: '0.5' }, { v: 1, label: '1' }],
      xTicks: [{ v: 0, label: '0' }, { v: 0.2, label: '5' }, { v: 0.4, label: '10' },
        { v: 0.6, label: '15' }, { v: 0.8, label: '20' }, { v: 1, label: '25' }]
    });
    sqNote('世代 n', g.x1, g.yb + as * 2.7, a, { size: as, align: 'right', maxWidth: w * 0.3 });
    if (!sqNarrow()) {
      sqNote('満員に対する割合', g.x0, g.yt - as * 1.5, a, { size: as, align: 'left', maxWidth: w * 0.6 });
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
    if (ph === '安定' && S.sq4N > N * 0.6) {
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
      sqNote(fx0.toFixed(2) + ' に落ち着く', g.x0 + (g.x1 - g.x0) * 0.46, fy - as * 1.4, a, {
        size: sqNumFs(), color: C.verm, maxWidth: w * 0.46
      });
    }
    if (extraA > 0.01 && !sqShort()) {
      sqNote('同じ式なのに、k が変わるだけで姿が変わる', box.x0 + w / 2, box.y1 - h * 0.01, a * extraA, {
        size: sqAxisFs() * 0.95, maxWidth: w * 0.94
      });
    }
  }

  /* --- 4-4：分岐図 ---------------------------------------------------- */
  function sqDrawBifurcation(a) {
    var f = fx(), box = sqBox(), as = sqAxisFs();
    var w = box.x1 - box.x0, h = box.y1 - box.y0;
    var g = {
      x0: box.x0 + w * 0.09, x1: box.x1 - w * 0.03,
      yt: box.y0 + h * 0.14, yb: box.y1 - Math.max(22, h * 0.11)
    };
    var sweep = clamp(S.sq4Bif, 0, 1);
    var kEnd = lerp(1.75, 3.8, sweep);
    var cols = 120, i, j;
    var X = function (k) { return g.x0 + ((k - 1.5) / 2.3) * (g.x1 - g.x0); };
    var Y = function (v) { return g.yb - clamp(v, 0, 1) * (g.yb - g.yt); };

    sqTop2(a, 'k を上げると、分かれ、やがて混沌になる（分岐図）', 'k を上げると混沌になる',
      '横軸が成長係数 k、縦軸が落ち着いた先の値');

    for (i = 0; i < cols; i++) {
      var k = lerp(1.62, kEnd, i / (cols - 1));
      if (k > kEnd) continue;
      var x = k * 0.3 + 0.1;
      for (j = 0; j < 60; j++) x = k * x * (1 - x);
      for (j = 0; j < 14; j++) {
        x = k * x * (1 - x);
        sqDot(X(k), Y(x), Math.max(0.9, 1.15 * f), k > 3.57 ? C.verm : C.ink, a * 0.55);
      }
    }

    sqAxes(g, a, {
      xTicks: [{ v: (2.0 - 1.5) / 2.3, label: '2' }, { v: (3.0 - 1.5) / 2.3, label: '3' },
        { v: (3.4 - 1.5) / 2.3, label: '3.4' }],
      yTicks: [{ v: 0, label: '0' }, { v: 1, label: '1' }]
    });
    sqNote('k', g.x1, g.yb + as * 2.7, a, { size: as, align: 'right', maxWidth: 32 });

    if (sweep > 0.55) {
      var la = clamp((sweep - 0.55) / 0.45, 0, 1);
      sqNote('2つに分かれる', X(3.2), g.yt + as * 0.4, a * la, { size: as, color: C.verm, maxWidth: w * 0.32 });
    }
    if (sweep > 0.88) {
      var lb = clamp((sweep - 0.88) / 0.12, 0, 1);
      sqNote('カオス', X(3.68), g.yt + as * 2.4, a * lb, {
        size: sqNumFs(), color: C.verm, weight: 700, maxWidth: w * 0.26
      });
    }
  }

  /* ================================================================== */
  /* Scene 5：プログラムの速さとドミノの証明                              */
  /* ================================================================== */
  function sqDrawAlgo(a) {
    var f = fx(), box = sqBox(), as = sqAxisFs();
    var w = box.x1 - box.x0, h = box.y1 - box.y0;
    var g = {
      x0: box.x0 + w * 0.12, x1: box.x1 - w * 0.02,
      yt: box.y0 + h * 0.22, yb: box.y1 - Math.max(22, h * 0.11)
    };
    var n = 20, i;
    var maxV = 190;
    var bw = (g.x1 - g.x0) / n;
    var reveal = clamp(S.sq5Algo, 0, 1) * n;

    sqTop2(a, '手間の増え方を比べる：n² と n log n', 'n² と n log n の手間',
      'データを並べ替える手数の比較');

    /* 凡例（高さに余裕があるときだけ） */
    if (!sqShort()) {
      var lgY = box.y0 - h * 0.025;
      sqBar(box.x1 - w * 0.46, lgY - 5, 11, 11, 'rgba(217,78,65,0.35)', a);
      sqNote('総当たり', box.x1 - w * 0.46 + 16, lgY, a, { size: as, align: 'left', maxWidth: w * 0.20 });
      sqBar(box.x1 - w * 0.21, lgY - 5, 11, 11, 'rgba(43,91,132,0.35)', a);
      sqNote('分割統治', box.x1 - w * 0.21 + 16, lgY, a, { size: as, align: 'left', maxWidth: w * 0.20 });
    }

    for (i = 1; i <= n; i++) {
      var p = clamp(reveal - (i - 1), 0, 1);
      if (p <= 0.01) continue;
      var q = (i * (i - 1) / 2) / maxV;
      var x = g.x0 + (i - 1) * bw;
      sqBar(x + bw * 0.18, g.yb - q * (g.yb - g.yt) * easeOutCubic(p), bw * 0.64,
        q * (g.yb - g.yt) * easeOutCubic(p), 'rgba(217,78,65,0.26)', a);
    }

    /* n log2 n の曲線 */
    var curve = [];
    for (i = 1; i <= n; i++) {
      if (i > reveal) break;
      var v = (i * Math.log(i) / Math.log(2)) / maxV;
      curve.push([g.x0 + (i - 0.5) * bw, g.yb - v * (g.yb - g.yt)]);
    }
    if (curve.length >= 2) {
      sqPoly(curve, a, { color: C.indigo, width: Math.max(1.8, 2.2 * f), seed: 131 });
    }

    sqAxes(g, a, {
      xTicks: [{ v: 0, label: '1' }, { v: 0.25, label: '5' }, { v: 0.5, label: '10' },
        { v: 0.75, label: '15' }, { v: 1, label: '20' }]
    });
    sqNote('データ数 n', g.x1, g.yb + as * 2.7, a, { size: as, align: 'right', maxWidth: w * 0.3 });

    if (S.sq5Algo > 0.85) {
      var la = clamp((S.sq5Algo - 0.85) / 0.15, 0, 1);
      text('190 対 86', box.x0 + w / 2, g.yt - as * 1.7, {
        size: sqNumFs(), weight: 700, alpha: a * la, color: C.ink, maxWidth: w * 0.8
      });
    }
  }

  function sqDrawOrder(a) {
    var f = fx(), box = sqBox(), as = sqAxisFs(), num = sqNumFs();
    var w = box.x1 - box.x0, h = box.y1 - box.y0;
    var rows = [
      { n: 10, quad: 45, fast: 33, label: 'n = 10' },
      { n: 100, quad: 4950, fast: 664, label: 'n = 100' },
      { n: 1000, quad: 499500, fast: 9966, label: 'n = 1000' }
    ];
    var narrow = sqNarrow();
    var maxV = 499500;
    var barX = box.x0 + w * (narrow ? 0.30 : 0.24);
    var barW = w * (narrow ? 0.38 : w > 0 ? 0.46 : 0.46);
    var labX = barX + barW + Math.max(4, w * 0.015);
    var labW = Math.max(30, box.x1 - labX);
    var rh = h * 0.22;
    var i;

    sqTop2(a, '件数が10倍になると、手数は100倍になる', '件数10倍で手数100倍',
      'n² と n log n の差は、待ち時間の差になる');

    for (i = 0; i < 3; i++) {
      var p = clamp(S.sq5Order * 3 - i, 0, 1);
      var cy = box.y0 + h * (0.16 + i * 0.27);
      sqNote(rows[i].label, box.x0 + w * 0.015, cy + rh * 0.10, a * (0.4 + 0.6 * p), {
        size: sqNumFs(), align: 'left', weight: 700, maxWidth: w * (narrow ? 0.27 : 0.22)
      });
      var qw = (rows[i].quad / maxV) * barW * easeOutCubic(p);
      var fw = (rows[i].fast / maxV) * barW * easeOutCubic(p);
      sqCol(barX, cy - rh * 0.52, Math.max(1.5, qw), rh * 0.42, 'verm', a);
      sqCol(barX, cy + rh * 0.10, Math.max(1.5, fw), rh * 0.42, 'indigo', a);
      if (p > 0.4) {
        var lab = rows[i].quad >= 100000
          ? (rows[i].quad / 10000).toFixed(1) + '万'
          : rows[i].quad.toLocaleString('ja-JP');
        var lab2 = rows[i].fast >= 100000
          ? (rows[i].fast / 10000).toFixed(1) + '万'
          : rows[i].fast.toLocaleString('ja-JP');
        text(lab, labX, cy - rh * 0.31, {
          size: Math.min(num, Math.max(9.5, labW * 0.42)), weight: 700, alpha: a * p,
          align: 'left', color: C.verm, maxWidth: labW
        });
        text(lab2, labX, cy + rh * 0.31, {
          size: Math.min(num, Math.max(9.5, labW * 0.42)), weight: 700, alpha: a * p,
          align: 'left', color: C.indigo, maxWidth: labW
        });
      }
    }

    if (S.sq5Order > 0.8) {
      var la = clamp((S.sq5Order - 0.8) / 0.2, 0, 1);
      text('同じ1000件で、約50倍の手数', box.x0 + w / 2, box.y1 - h * 0.01, {
        size: sqHeadFs(), weight: 700, color: C.verm, alpha: a * la, maxWidth: w * 0.94
      });
    }
  }

  function sqDrawInduct(a) {
    var f = fx(), box = sqBox(), as = sqAxisFs();
    var w = box.x1 - box.x0, h = box.y1 - box.y0;
    var n = 10;
    var span = w * (sqNarrow() ? 0.82 : 0.94);
    var gap = span / n;
    var tw = Math.min(gap * 0.50, 32);
    var th = Math.min(h * (sqShort() ? 0.42 : 0.38), 120);
    var baseY = box.y0 + h * (sqShort() ? 0.94 : 0.88);
    var x0 = box.x0 + w * 0.03;
    var i;

    sqTop2(a, '数学的帰納法：ドミノが全部倒れる保証', '帰納法：ドミノの連鎖',
      '① 最初の1枚が倒れる ② k枚目が倒れれば k+1枚目も倒れる');

    for (i = 0; i < n; i++) {
      var cx = x0 + gap * (i + 0.5);
      var fall = clamp(S.sq5Dom - i, 0, 1);
      var ang = easeInOutCubic(fall) * (Math.PI * 0.46);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(cx, baseY);
      ctx.rotate(ang);
      ctx.fillStyle = fall > 0.05 ? 'rgba(217,78,65,0.20)' : 'rgba(43,91,132,0.14)';
      ctx.strokeStyle = fall > 0.05 ? C.verm : C.ink;
      ctx.lineWidth = Math.max(1, 1.2 * f);
      ctx.fillRect(-tw / 2, -th, tw, th);
      ctx.strokeRect(-tw / 2, -th, tw, th);
      ctx.restore();
      text(String(i + 1), cx, baseY + Math.max(9.5, as * 1.05), {
        size: Math.max(9.5, Math.min(as, gap * 0.5)), alpha: a * 0.8, color: C.light, maxWidth: gap
      });
    }
    inkPts([[x0, baseY + 1], [x0 + gap * n, baseY + 1]], {
      color: C.ink, width: Math.max(1.1, 1.4 * f), jitter: 0.25, seed: 141, alpha: a * 0.8
    });
    /* 2つの条件カード */
    var cw = w * 0.44, ch = h * 0.18;
    var cy0 = box.y0 + h * 0.16;
    var conds = sqNarrow()
      ? ['① 1枚目が倒れる', '② k→k+1 も倒れる']
      : ['① 最初の1枚が倒れる', '② k枚目 → k+1枚目'];
    for (i = 0; i < 2; i++) {
      var on = clamp(S.sq5Cond - i, 0, 1);
      if (on <= 0.01) continue;
      var cx2 = box.x0 + w / 2 + (i === 0 ? -1 : 1) * (cw / 2 + w * 0.02);
      ctx.save();
      ctx.globalAlpha = a * on;
      roundRectPath(cx2 - cw / 2, cy0 - ch / 2, cw, ch, 6);
      ctx.fillStyle = '#FBF9F2';
      ctx.fill();
      ctx.strokeStyle = on > 0.6 ? 'rgba(217,78,65,.5)' : 'rgba(34,34,34,.18)';
      ctx.lineWidth = Math.max(1, 1.1 * f);
      ctx.stroke();
      ctx.restore();
      text(conds[i], cx2, cy0, {
        size: Math.max(9.5, Math.min(sqNumFs(), cw * 0.13)), color: on > 0.6 ? C.verm : C.ink,
        alpha: a * on, weight: 700, maxWidth: cw - 8
      });
    }

    if (S.sq5Dom > n * 0.8) {
      var la = clamp((S.sq5Dom - n * 0.8) / 2, 0, 1);
      sqNote('2条件がそろえば、無限の先まで倒れる', box.x0 + w / 2, box.y0 + h * (sqShort() ? 0.42 : 0.47), a * la, {
        size: sqAxisFs() * 0.95, maxWidth: w * 0.94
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
    4680, 6260, 7840, 9220, 10800, 12440, 13900, 15620, 17300, 18680, 20240, 21740,
    23480, 24960, 26460, 28100, 29600, 30980, 32760, 34320, 35900, 37340, 38560, 40060
  ];
  var SQ6_EX_LABELS = [
    '積立貯金', 'ローン', '奨学金', '年金試算', '人口予測', '生態系',
    '感染推移', '薬の服用', '在庫推移', '渋滞予測', '気象計算', '時系列AI',
    '計算量', 'データ整列', '擬似乱数', '音声処理', '画像処理', '階段設計',
    '葉の並び', '貝の渦', '試合数', '利回り', '品質推移', '論理証明'
  ];

  /* --- recap の6アイコン（渦・棒グラフ・貯金箱・折れ線・歯車・ドミノ） */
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
      /* 歯車 */
      c.beginPath();
      c.arc(x, y, s * 0.52, 0, Math.PI * 2);
      c.stroke();
      for (i = 0; i < 8; i++) {
        a = i / 8 * Math.PI * 2;
        c.beginPath();
        c.moveTo(x + Math.cos(a) * s * 0.62, y + Math.sin(a) * s * 0.62);
        c.lineTo(x + Math.cos(a) * s * 0.92, y + Math.sin(a) * s * 0.92);
        c.stroke();
      }
    } else {
      /* ドミノ */
      for (i = 0; i < 3; i++) {
        var ang = i === 0 ? 0.16 : (i === 1 ? 0.52 : 0.90);
        c.save();
        c.translate(x - s * 0.54 + i * s * 0.54, y + s * 0.70);
        c.rotate(-ang);
        c.beginPath();
        c.rect(-s * 0.10, -s * 1.30, s * 0.20, s * 1.30);
        c.stroke();
        c.restore();
      }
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
      /* 手間を測る：急な曲線と緩やかな曲線 */
      c.beginPath();
      c.moveTo(x - s * 0.88, y + s * 0.72);
      c.lineTo(x + s * 0.88, y + s * 0.72);
      c.moveTo(x - s * 0.88, y + s * 0.72);
      c.lineTo(x - s * 0.88, y - s * 0.72);
      c.stroke();
      c.beginPath();
      for (i = 0; i <= 12; i++) {
        var u = i / 12;
        var px = x - s * 0.82 + u * s * 1.62;
        var py = y + s * 0.66 - u * u * s * 1.30;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke();
      c.beginPath();
      for (i = 0; i <= 12; i++) {
        var u2 = i / 12;
        c.lineTo(x - s * 0.82 + u2 * s * 1.62, y + s * 0.66 - u2 * s * 0.62);
      }
      c.stroke();
    } else {
      /* 連鎖で証明：3枚のドミノ */
      for (i = 0; i < 3; i++) {
        c.save();
        c.translate(x - s * 0.60 + i * s * 0.58, y + s * 0.70);
        c.rotate(-(i === 0 ? 0.10 : (i === 1 ? 0.42 : 0.78)));
        c.beginPath();
        c.rect(-s * 0.11, -s * 1.32, s * 0.22, s * 1.32);
        c.stroke();
        c.restore();
      }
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
      { label: '計算量', draw: function (c, x, y, s) { sq6RecapIcon(4, c, x, y, s); } },
      { label: 'ドミノ', draw: function (c, x, y, s) { sq6RecapIcon(5, c, x, y, s); } }
    ],
    types: [
      { title: '規則を読む', sub: '並び・模様', draw: function (c, x, y, s) { sq6TypeGlyph(0, c, x, y, s); } },
      { title: 'すべて足す', sub: '和・シグマ', draw: function (c, x, y, s) { sq6TypeGlyph(1, c, x, y, s); } },
      { title: '次を模擬', sub: 'ローン・人口', draw: function (c, x, y, s) { sq6TypeGlyph(2, c, x, y, s); } },
      { title: '手間を測る', sub: '計算量・高速化', draw: function (c, x, y, s) { sq6TypeGlyph(3, c, x, y, s); } },
      { title: '連鎖で証明', sub: '帰納法・保証', draw: function (c, x, y, s) { sq6TypeGlyph(4, c, x, y, s); } }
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
    S.sq2Arith = clamp((ms - 900) / 7600, 0, 1);
    S.sq2Sum = clamp((ms - 9000) / 900, 0, 1);
  }
  function sqEnterS2b() { sqEnter(2); sqS2(1); }
  function sqTickS2b(ms) {
    S.sq2Ratio = clamp((ms - 800) / 6200, 0, 1);
  }
  function sqEnterS2c() { sqEnter(2); sqS2(2); S.sq2Part = 0; S.sq2Pair = 0; S.sq2Sum100 = 0; }
  function sqTickS2c(ms) {
    S.sq2Part = clamp((ms - 400) / 1600, 0, 1);
    S.sq2Pair = clamp((ms - 2100) / 2500, 0, 1);
    S.sq2Sum100 = clamp((ms - 4900) / 900, 0, 1);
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
    S.sq4Bif = clamp((ms - 500) / 6400, 0, 1);
  }

  /* --- Scene 5 --- */
  function sqEnterS5a() { sqEnter(5); sqS5(0); }
  function sqTickS5a(ms) {
    S.sq5Algo = clamp((ms - 700) / 10200, 0, 1);
  }
  function sqEnterS5b() { sqEnter(5); sqS5(1); }
  function sqTickS5b(ms) {
    S.sq5Order = clamp((ms - 600) / 6400, 0, 1);
  }
  function sqEnterS5c() { sqEnter(5); sqS5(2); }
  function sqTickS5c(ms) {
    S.sq5Cond = clamp((ms - 400) / 1600, 0, 2);
    S.sq5Dom = clamp((ms - 2800) / 840, 0, 10);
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
      speech: '前の二つを足して次をつくる、フィボナッチ数列。一、一、二、三、五、八。実は、ひまわりの種や貝殻の渦にも現れるんです。',
      enter: sqEnterS1b,
      tick: function (p, ms) { sqTickS1b(ms); }
    },
    {
      id: 'sq1-golden', scene: 1, dur: 12200, voiceAt: 0.3,
      speech: 'フィボナッチ数列の隣り合う数の比は、黄金比とよばれる決まった数に近づきます。美術や建築の美しい比率にも使われているんです。',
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
      speech: '毎回同じ数を足すのが等差数列。同じ数をかけるのが等比数列。並べた数を全部足すときは、シグマという記号を使います。',
      enter: sqEnterS2a,
      tick: function (p, ms) { sqTickS2a(ms); }
    },
    {
      id: 'sq2-ratio', scene: 2, dur: 8600, voiceAt: 0.3,
      speech: '等比数列は、かけていく数、つまりこうひが、一より小さいか大きいかで、未来の姿ががらりと変わります。',
      enter: sqEnterS2b,
      tick: function (p, ms) { sqTickS2b(ms); }
    },
    {
      id: 'sq2-gauss', scene: 2, dur: 7400, voiceAt: 0.3,
      speech: '一から百までを順に足すと五千五十。工夫すれば、面倒な足し算も一瞬で答えが出せます。',
      enter: sqEnterS2c,
      tick: function (p, ms) { sqTickS2c(ms); }
    },
    {
      id: 'sq2-play', scene: 2, dur: 7300, voiceAt: 0.3,
      interactive: true, interactiveKind: 'sqd',
      speech: 'こうひのスライダーを動かして、八つの棒の高さと、その合計がどう変わるか確かめてみましょう。',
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
      speech: '住宅ローンや奨学金の返済も、まったく同じ仕組みです。利息を足して返済額を引く漸化式から、毎月の支払額が決まっているんです。',
      enter: sqEnterS3c,
      tick: function (p, ms) { sqTickS3c(ms); }
    },
    {
      id: 'sq3-pension', scene: 3, dur: 7700, voiceAt: 0.3,
      speech: '年金の試算も同じ漸化式です。受け取る額と運用利回りから、今いくら必要かを逆算できます。',
      enter: sqEnterS3d,
      tick: function (p, ms) { sqTickS3d(ms); }
    },
    /* ---- Scene 4：小さなルールから生まれる複雑な世界 ---- */
    {
      id: 'sq4-eco', scene: 4, dur: 10400, voiceAt: 0.3,
      speech: '島にすむ生き物の数も、漸化式で模擬できます。増える力と、エサが足りなくなるブレーキを合わせた、たった一つの式です。',
      enter: sqEnterS4a,
      tick: function (p, ms) { sqTickS4a(ms); }
    },
    {
      id: 'sq4-chaos', scene: 4, dur: 11100, voiceAt: 0.3,
      speech: '不思議なことに、増える勢いを少し大きくするだけで、数は上がったり下がったりを繰り返し、ついには予測できない動き、カオスになります。',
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
      speech: '増える勢いをさらに上げると、二つに分かれ、四つに分かれ、やがて規則が見えないカオスへ変わります。',
      enter: sqEnterS4d,
      tick: function (p, ms) { sqTickS4d(ms); }
    },
    /* ---- Scene 5：プログラムの速さとドミノの証明 ---- */
    {
      id: 'sq5-algo', scene: 5, dur: 13600, voiceAt: 0.3,
      speech: 'コンピュータがデータを並べ替えるとき、手間が数列の和のように増えると、件数が多くなった途端に急に遅くなります。手順を工夫すれば、その増え方を劇的に抑えられるんです。',
      enter: sqEnterS5a,
      tick: function (p, ms) { sqTickS5a(ms); }
    },
    {
      id: 'sq5-order', scene: 5, dur: 9000, voiceAt: 0.3,
      speech: '計算の手間が件数の二乗で増えるか、ログの速さで済むか。この違いが、アプリの待ち時間を大きく変えます。',
      enter: sqEnterS5b,
      tick: function (p, ms) { sqTickS5b(ms); }
    },
    {
      id: 'sq5-induct', scene: 5, dur: 14300, voiceAt: 0.3,
      speech: 'そして、ルールがずっと先まで正しいと確かめる方法が、数学的帰納法。最初の一枚が倒れ、次へ必ず伝わるなら、無限のドミノもすべて倒れると保証できるんです。',
      enter: sqEnterS5c,
      tick: function (p, ms) { sqTickS5c(ms); }
    },
    /* ---- Scene 6：一歩ずつ未来をつなぐ ---- */
    {
      id: 'sq6-recap', scene: 6, dur: 12600, voiceAt: 0.3,
      speech: '自然の渦、等差と等比、積立とローン、生き物の増減、計算の手間、ドミノの証明。どれも数列と漸化式が支えていました。',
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
      id: 'sq6-kinds-2', scene: 6, dur: 10150, voiceAt: 0.3,
      speech: '四つ目は、プログラムの計算量を数えて速さを比べること。五つ目は、連鎖の仕組みでずっと先まで正しさを証明することです。',
      enter: function () { sq6Enter(2); },
      tick: function (p, ms) { sq6Tick(2, ms); }
    },
    {
      id: 'sq6-many', scene: 6, dur: 40700, voiceAt: 0.3,
      speech: 'ステップごとに変化がつながる場面なら、なんでも。積立貯金、住宅ローン、奨学金、年金試算、人口予測、生態系、感染症推移、薬の服用、在庫推移、渋滞モデル、気象予測、AI時系列。計算量、データ整列、暗号生成、デジタル音、画像処理、建物の段差、植物の葉、貝殻の渦、トーナメント、利回り、品質推移、ドミノ証明。',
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
      5: 'プログラムの速さとドミノの証明',
      6: '一歩ずつ未来をつなぐ'
    },
    total: 6,
    endTitle: '「次の1歩のルール」が、未来の姿を描く',
    endText: '自然の模様も、等差と等比の積み重ねも、毎月の積立とローンも、生態系のシミュレーションも。数列と漸化式は、1歩ずつ未来をつなぐ設計図です。',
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
      'sq1-steps': 12468, 'sq1-fibo': 15180, 'sq1-golden': 9984, 'sq1-next': 9564,
      'sq2-arith': 10548, 'sq2-ratio': 9492, 'sq2-gauss': 7308, 'sq2-play': 7164,
      'sq3-save': 12300, 'sq3-play': 6012, 'sq3-loan': 10908, 'sq3-pension': 7644,
      'sq4-eco': 10380, 'sq4-chaos': 11028, 'sq4-play': 8052, 'sq4-bifurcation': 8148,
      'sq5-algo': 13572, 'sq5-order': 8940, 'sq5-induct': 14244,
      'sq6-recap': 12588, 'sq6-kinds-1': 17964, 'sq6-kinds-2': 10140,
      'sq6-many': 40668, 'sq6-close': 9780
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
          set: function (v) { S.sqkK = clamp(Math.round(v * 10) / 10, 1.5, 3.8); },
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
