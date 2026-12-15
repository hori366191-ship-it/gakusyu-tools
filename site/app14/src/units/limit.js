/* ================================================================== */
/* 単元7「極限 — 終わりのない先を見つめる」(key: limit)                  */
/*   設計書: docs/数学は世の中でどのように使われるか 残り単元/7_ai.md     */
/*   状態はすべて S.lm* （resetState で毎回初期化する）                  */
/*   25ステップ / 6シーン / 体験3つ（lmp・lmn・lmf）                     */
/* ================================================================== */
(function () {

  var LM_E = Math.E;

  /* ------------------------------------------------------------------ */
  /* 共通レイアウト・手描きヘルパー                                       */
  /* ------------------------------------------------------------------ */
  function lmNarrow() { return W < 620; }
  function lmWide() { return W >= 760; }

  function lmReserve() {
    return (typeof sliderReserve === 'function') ? sliderReserve() : 0;
  }

  function lmBox() {
    var narrow = lmNarrow();
    return {
      x0: W * (narrow ? 0.075 : 0.09),
      x1: (typeof qSafeRight === 'function') ? qSafeRight(W * (narrow ? 0.925 : 0.93)) : W * 0.93,
      /* 共通フォント（見出し27px＋副題18px）でも見出し行とグラフ上端が重ならないよう上端を確保する */
      y0: Math.max(H * (narrow ? 0.205 : 0.19), Math.max(14, H * 0.078) + lmHeadFs() * 1.38 + lmAxisFs() * 1.15),
      y1: H - Math.max(16, H * 0.065) - lmReserve()
    };
  }

  function lmShort() { return H < 220; }

  /* 文字サイズは描画基盤の共通基準（軸 fsAxis / 主要数値 fsValue / 見出し fsTitle）に統一する */
  function lmAxisFs() { return fsAxis(); }
  function lmNumFs() { return fsValue(); }
  function lmHeadFs() { return fsTitle(); }

  function lmTop(a, line1, line2) {
    var head = lmHeadFs();
    var y1 = Math.max(14, H * 0.078);
    text(line1, W / 2, y1, { size: head, weight: 700, alpha: a, maxWidth: W * 0.92 });
    if (line2 && !lmShort()) {
      text(line2, W / 2, y1 + head * 1.38, {
        size: lmAxisFs(), color: C.light, alpha: a * 0.95, maxWidth: W * 0.92
      });
    }
  }

  function lmTop2(a, long, short, line2) {
    lmTop(a, lmNarrow() ? short : long, line2);
  }

  /* 前提条件を見出し＋条件行として常設表示する（共通フォント基準・縮小なし） */
  function lmTopCond(a, long, short, cond) {
    var head = lmHeadFs();
    var y1 = Math.max(14, H * 0.072);
    text(lmNarrow() ? short : long, W / 2, y1, {
      size: head, weight: 700, alpha: a, maxWidth: W * 0.94
    });
    if (cond) {
      /* 見出し27pxと条件行18pxが重ならないよう行間を広く取る */
      text(cond, W / 2, y1 + head * 1.38, {
        size: lmAxisFs(),
        color: C.indigo, weight: 700, alpha: a * 0.95, maxWidth: W * 0.96
      });
    }
  }

  function lmNote(str, x, y, a, opt) {
    opt = opt || {};
    text(str, x, y, {
      size: opt.size || lmAxisFs(),
      color: opt.color || C.light,
      alpha: a * (opt.alpha == null ? 1 : opt.alpha),
      align: opt.align || 'center',
      weight: opt.weight || 600,
      maxWidth: opt.maxWidth || W * 0.44,
      family: opt.family || FONT
    });
  }

  function lmBar(x, y, w, h, fill, a) {
    if (w <= 0.4 || h <= 0.4 || a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
  }

  function lmDot(x, y, r, color, a) {
    if (a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function lmPoly(pts, a, opt) {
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

  function lmDash(x1, y1, x2, y2, color, a, opt) {
    opt = opt || {};
    if (a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = color;
    ctx.lineWidth = opt.width || Math.max(1.1, 1.3 * fx());
    ctx.setLineDash(opt.dash || [5, 5]);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  function lmChip(cx, cy, w, h, label, opt) {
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
      size: opt.size || lmNumFs(),
      color: opt.color || C.ink,
      weight: opt.weight || 700,
      alpha: a,
      maxWidth: w - 6,
      family: opt.family || FONT
    });
  }

  function lmAxes(g, a, opt) {
    opt = opt || {};
    var as = lmAxisFs();
    lmPoly([[g.x0, g.yb], [g.x1, g.yb]], a * 0.9, { width: Math.max(1.1, 1.3 * fx()), seed: 51, jitter: 0.2 });
    lmPoly([[g.x0, g.yb], [g.x0, g.yt]], a * 0.9, { width: Math.max(1.1, 1.3 * fx()), seed: 52, jitter: 0.2 });
    if (opt.yTicks) {
      for (var i = 0; i < opt.yTicks.length; i++) {
        var ty = opt.yTicks[i];
        var py = g.yb - ty.v * (g.yb - g.yt);
        lmPoly([[g.x0, py], [g.x0 + as * 0.45, py]], a * 0.55, { width: 1, seed: 53 + i, jitter: 0 });
        lmNote(ty.label, g.x0 - as * 0.55, py, a, { size: as, align: 'right', maxWidth: W * 0.2 });
      }
    }
    if (opt.xTicks) {
      for (var j = 0; j < opt.xTicks.length; j++) {
        var tx = opt.xTicks[j];
        var px = g.x0 + tx.v * (g.x1 - g.x0);
        lmPoly([[px, g.yb], [px, g.yb + as * 0.42]], a * 0.55, { width: 1, seed: 61 + j, jitter: 0 });
        lmNote(tx.label, px, g.yb + as * 1.25, a, { size: as, maxWidth: W * 0.3 });
      }
    }
  }

  /* ================================================================== */
  /* Scene 1：無限に足しても「1」を超えない                               */
  /* ================================================================== */

  /* 正方形を縦・横・縦・横と半分ずつ塗った矩形の並び（面積1の正方形内） */
  var LM1_RECT = (function () {
    var out = [], x = 0, y = 0, w = 1, h = 1, i, dir = 0;
    for (i = 0; i < 6; i++) {
      if (dir === 0) {            /* 縦に割って左半分を塗る */
        out.push({ x: x, y: y, w: w / 2, h: h, d: 'v' });
        x += w / 2; w /= 2;
      } else {                    /* 横に割って上半分を塗る */
        out.push({ x: x, y: y, w: w, h: h / 2, d: 'h' });
        y += h / 2; h /= 2;
      }
      dir = 1 - dir;
    }
    return out;
  }());

  function lmSqSum(n) { return 1 - Math.pow(0.5, n); }

  /* --- 1-1：正方形の半分を塗り続ける ---------------------------------- */
  function lmDrawHalf(a) {
    var f = fx(), box = lmBox(), as = lmAxisFs(), num = lmNumFs();
    var w = box.x1 - box.x0, h = box.y1 - box.y0;
    var narrow = lmNarrow();
    var sideW = narrow ? 0 : w * 0.36;
    var infoH = narrow ? h * 0.30 : 0;
    var s = narrow
      ? Math.min(w * 0.96, h - infoH - 6)
      : Math.min(w - sideW - w * 0.04, h * 0.94);
    var sx = narrow ? box.x0 + (w - s) / 2 : box.x0;
    var sy = box.y0 + (narrow ? 0 : (h - s) / 2);
    var i, p, r;

    lmTop2(a, '半分の半分を、永遠に塗り続ける', '半分の半分を永遠に',
      '面積1の正方形。残りの半分を、また半分に');

    /* 外枠 */
    ctx.save();
    ctx.globalAlpha = a * 0.85;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = Math.max(1.2, 1.5 * f);
    ctx.strokeRect(sx, sy, s, s);
    ctx.restore();

    for (i = 0; i < 6; i++) {
      p = clamp(S.lm1Rect - i, 0, 1);
      if (p <= 0.01) continue;
      r = LM1_RECT[i];
      var gx = sx + r.x * s, gy = sy + r.y * s;
      var gw = r.w * s * easeOutCubic(p), gh = r.h * s * easeOutCubic(p);
      if (r.d === 'v') gw = Math.max(1, gw); else gh = Math.max(1, gh);
      var poly = [[gx, gy], [gx + (r.d === 'v' ? gw : r.w * s), gy],
        [gx + (r.d === 'v' ? gw : r.w * s), gy + (r.d === 'h' ? gh : r.h * s)],
        [gx, gy + (r.d === 'h' ? gh : r.h * s)]];
      hatchPoly(poly, { alpha: a * 0.9 });
      lmPoly(poly, a * 0.55, { width: Math.max(1, 1.1 * f), seed: 310 + i, jitter: 0.15 });
      if (p > 0.55 && r.w * s > 34 && r.h * s > 22) {
        lmNote('1/' + Math.pow(2, i + 1), gx + r.w * s / 2, gy + r.h * s / 2, a * p, {
          size: Math.min(num, Math.max(as, r.h * s * 0.30)), color: C.ink, weight: 700,
          maxWidth: r.w * s - 4
        });
      }
    }

    /* 残りの隙間（最後に残った部分）を示す */
    var last = LM1_RECT[5];
    var rx = sx + last.x * s + last.w * s;
    var ry = sy + last.y * s;
    var gapA = clamp(S.lm1Rect - 5.3, 0, 1);
    if (gapA > 0.01) {
      var gapW = s - (last.x + last.w) * s;
      var gapH = s - last.y * s;
      if (gapW > 2 && gapH > 2) {
        lmNote('残り', Math.min(rx + gapW / 2, sx + s - 10), ry + gapH / 2, a * gapA, {
          size: as, color: C.verm, maxWidth: Math.max(24, gapW - 2)
        });
      }
    }

    if (narrow) {
      var ty = sy + s + as * 1.5;
      text('S5 = 1 − 1/32 = 0.969', box.x0 + w / 2, ty, {
        size: num, weight: 700, alpha: a, color: C.ink, family: MATH_FONT, maxWidth: w * 0.95
      });
      lmNote('足すほど、残りは 0 に近づく', box.x0 + w / 2, ty + as * 1.9, a * 0.95, {
        size: as, maxWidth: w * 0.95
      });
    } else {
      var px = box.x0 + w - sideW * 0.98;
      var pw = sideW * 0.98;
      var ly = box.y0 + h * 0.06;
      lmNote('面積の合計', px, ly, a, { size: as, align: 'left', maxWidth: pw });
      text('1/2 + 1/4 + 1/8 + …', px, ly + num * 1.5, {
        size: Math.max(as, Math.min(num, pw * 0.10)), alpha: a, color: C.ink, align: 'left',
        family: MATH_FONT, maxWidth: pw
      });
      text('S_n = 1 − 1/2^n', px, ly + num * 3.1, {
        size: Math.max(as, Math.min(num, pw * 0.10)), alpha: a * 0.95, color: C.ink,
        align: 'left', family: MATH_FONT, maxWidth: pw
      });
      var ea = clamp((S.lm1Rect - 3.6) / 1.4, 0, 1);
      text('S_5 = 32/32 − 1/32', px, ly + num * 4.7, {
        size: Math.max(as, Math.min(num, pw * 0.10)), alpha: a * ea, color: C.verm,
        align: 'left', family: MATH_FONT, maxWidth: pw
      });
      text('= 31/32 = 0.969', px, ly + num * 6.2, {
        size: Math.max(as, Math.min(num, pw * 0.10)), alpha: a * ea, color: C.verm,
        align: 'left', family: MATH_FONT, maxWidth: pw
      });
      var ga = clamp((S.lm1Rect - 5.2) / 0.8, 0, 1);
      lmNote('残り 1/32 = 0.031 → 0 へ', px, ly + num * 7.8, a * ga, {
        size: as, align: 'left', maxWidth: pw, color: C.verm
      });
    }
  }

  /* --- 1-2：合計のグラフが 1 の破線へ ---------------------------------- */
  function lmDrawConverge(a) {
    var f = fx(), box = lmBox(), as = lmAxisFs(), num = lmNumFs();
    var w = box.x1 - box.x0, h = box.y1 - box.y0;
    var g = {
      x0: box.x0 + w * (lmNarrow() ? 0.16 : 0.10),
      x1: box.x1 - w * 0.03,
      yt: box.y0 + h * 0.16,
      yb: box.y1 - Math.max(24, h * 0.14)
    };
    var N = 8, i;
    var X = function (n) { return g.x0 + (n - 1) / (N - 1) * (g.x1 - g.x0); };
    var Y = function (v) { return g.yb - (v / 1.08) * (g.yb - g.yt); };

    lmTop2(a, '合計は 1 を超えず、限りなく 1 に近づく', '合計は限りなく1へ',
      'S_n = 1 − 1/2^n（n を増やすほど 0.5, 0.75, 0.875 …）');

    lmDash(g.x0, Y(1), g.x1, Y(1), C.verm, a * 0.75, { dash: [6, 5], width: Math.max(1.1, 1.4 * f) });
    lmNote('1', g.x0 - as * 0.55, Y(1), a, { size: as, align: 'right', maxWidth: Math.max(32, as * 1.8), color: C.verm });
    lmNote('0', g.x0 - as * 0.55, g.yb, a * 0.8, { size: as, align: 'right', maxWidth: Math.max(32, as * 1.8) });

    lmPoly([[g.x0, g.yb], [g.x1, g.yb]], a * 0.85, { width: Math.max(1.1, 1.3 * f), seed: 71 });
    lmPoly([[g.x0, g.yb], [g.x0, g.yt]], a * 0.85, { width: Math.max(1.1, 1.3 * f), seed: 72 });
    for (i = 1; i <= N; i++) {
      lmNote(String(i), X(i), g.yb + as * 1.35, a * 0.9, { size: as, maxWidth: Math.max(30, as * 1.7) });
    }
    lmNote('項の数 n', g.x1, g.yb + as * 2.9, a * 0.9, { size: as, align: 'right', maxWidth: w * 0.4 });

    var pts = [], reveal = S.lm1Sum;
    for (i = 1; i <= N; i++) {
      if (i > reveal + 0.001) break;
      pts.push([X(i), Y(lmSqSum(i))]);
    }
    if (pts.length >= 2) {
      lmPoly(pts, a, { color: C.indigo, width: Math.max(1.8, 2.2 * f), seed: 73 });
    }
    for (i = 0; i < pts.length; i++) {
      lmDot(pts[i][0], pts[i][1], Math.max(2.2, 3.0 * f), C.indigo, a * 0.95);
    }
    /* 最後の値ラベル */
    if (pts.length >= 3) {
      var li = pts.length - 1;
      var nNow = li + 1;
      text(lmSqSum(nNow).toFixed(3), Math.min(pts[li][0] + num * 0.2, g.x1), pts[li][1] - num * 1.1, {
        size: Math.min(num, Math.max(as, (g.x1 - g.x0) * 0.09)), weight: 700, alpha: a,
        color: C.indigo, maxWidth: w * 0.4
      });
    }

    var pa = S.lm1Pill;
    if (pa > 0.01) {
      text('近づく行き先を「極限」と呼ぶ', box.x0 + w / 2, box.y1 - h * 0.02, {
        size: lmHeadFs(), weight: 700, color: C.ink, alpha: a * pa, maxWidth: w * 0.94
      });
    }
  }

  /* --- 1-3：一たす二分の一、四分の一… の和が 2 へ -------------------- */
  var LM1_GEO_V = [1, 0.5, 0.25, 0.125];
  var LM1_GEO_LAB = ['1', '1/2', '1/4', '1/8'];
  var LM1_GEO_CUM = ['1', '1.5', '1.75', '1.875'];

  function lmDrawGeometric(a) {
    var f = fx(), box = lmBox(), as = lmAxisFs(), num = lmNumFs();
    var w = box.x1 - box.x0, h = box.y1 - box.y0;
    var narrow = lmNarrow();
    var xL = box.x0 + w * (narrow ? 0.05 : 0.07);
    var xR = box.x1 - w * (narrow ? 0.05 : 0.06);
    var X = function (v) { return xL + (v / 2) * (xR - xL); };
    var bh = Math.max(22, Math.min(h * 0.15, 54));
    var yBar = box.y0 + h * (narrow ? 0.34 : 0.42);
    var cols = [C.indigo, C.verm, C.indigo, C.verm];
    var tAlp = [0.34, 0.26, 0.20, 0.15];
    var g = clamp(S.lm1Geo, 0, 4);
    var i, acc = 0, sum = 0, yTick, parts = [];

    lmTop2(a, '一たす二分の一、四分の一、八分の一', '半分ずつ足して 2 へ',
      '半分ずつの無限の和。その行き先は、きっかり 2');

    /* 行き先の枠（0 から 2 まで）の破線 */
    ctx.save();
    ctx.globalAlpha = a * 0.28;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = Math.max(1, 1.2 * f);
    ctx.setLineDash([5, 4]);
    ctx.strokeRect(xL, yBar, xR - xL, bh);
    ctx.setLineDash([]);
    ctx.restore();

    /* 各項を 1, 1/2, 1/4, 1/8 と積み上げる（色分け） */
    for (i = 0; i < 4; i++) {
      var p = clamp(g - i, 0, 1);
      if (p <= 0.01) break;
      var sx = X(acc);
      var ex = X(acc + LM1_GEO_V[i]);
      var ww = Math.max(1.5, (ex - sx) * easeOutCubic(p));
      lmBar(sx, yBar, ww, bh, cols[i], a * tAlp[i]);
      lmPoly([[sx, yBar], [sx + ww, yBar], [sx + ww, yBar + bh], [sx, yBar + bh]],
        a * 0.85, { color: cols[i], width: Math.max(1.2, 1.5 * f), seed: 355 + i, jitter: 0.12 });
      if (!narrow && p > 0.45 && ex - sx >= 26) {
        text(LM1_GEO_LAB[i], (sx + ex) / 2, yBar + bh / 2 + 0.5, {
          size: Math.max(as, Math.min(num, (ex - sx) * 0.45)),
          color: cols[i], weight: 700, alpha: a * clamp((p - 0.45) / 0.55, 0, 1),
          maxWidth: Math.max(10, ex - sx - 4), family: MATH_FONT
        });
      }
      acc += LM1_GEO_V[i];
      sum += LM1_GEO_V[i];
    }

    /* 狭幅は項のラベルを帯の上へ並べる（帯の中に収まらないため） */
    if (narrow) {
      for (i = 0; i < 4; i++) {
        var cp = clamp(g - i, 0, 1);
        if (cp <= 0.01) continue;
        var ccx = xL + (i + 0.5) / 4 * (xR - xL);
        text(LM1_GEO_LAB[i], ccx, yBar - num * 1.9, {
          size: Math.max(as, Math.min(num, w * 0.055)), color: cols[i], weight: 700,
          alpha: a * cp, maxWidth: Math.max(12, (xR - xL) / 4 - 2), family: MATH_FONT
        });
      }
    }

    /* 目盛（0, 0.5, 1, 1.5）。狭幅は 2 の位置を朱の「= 2」で示す */
    var tickV = narrow ? [0, 1] : [0, 0.5, 1, 1.5, 2];
    yTick = yBar + bh + as * 1.5;
    for (i = 0; i < tickV.length; i++) {
      var tv = tickV[i];
      var px = X(tv);
      lmPoly([[px, yBar + bh], [px, yBar + bh + as * 0.5]], a * 0.55,
        { width: 1, seed: 361 + i, jitter: 0 });
      text(tv % 1 === 0 ? String(tv) : tv.toFixed(1), px, yTick, {
        size: as, color: tv === 2 ? C.verm : C.light, weight: tv === 2 ? 700 : 600,
        alpha: a * 0.95, maxWidth: Math.max(42, as * 2.3)
      });
    }
    if (narrow) {
      lmPoly([[xR, yBar + bh], [xR, yBar + bh + as * 0.5]], a * 0.55,
        { width: 1, seed: 366, jitter: 0 });
    }

    if (narrow) {
      /* 行き先を数直線の右端に朱で「= 2」と示す */
      var ea2 = clamp((g - 3.35) / 0.6, 0, 1);
      if (ea2 > 0.01) {
        text('= 2', xR + 1, yTick, {
          size: lmHeadFs(), weight: 700, alpha: a * ea2, color: C.verm, align: 'right',
          maxWidth: w * 0.45, family: MATH_FONT
        });
      }
      for (i = 0; i < 4; i++) {
        if (g >= i + 0.55) parts.push(LM1_GEO_CUM[i]);
      }
      if (parts.length) {
        text('合計 ' + parts.join(' → '), box.x0 + w / 2, yTick + num * 1.9, {
          size: as, alpha: a * 0.95, color: C.light, maxWidth: w * 0.96
        });
      }
    } else {
      /* 各区切りの合計を目盛の下へ */
      var yCum = yTick + num * 1.5;
      lmNote('ここまでの合計', xL, yCum, a * 0.75, { size: as, align: 'left', maxWidth: w * 0.22 });
      var cacc = 0;
      for (i = 0; i < 4; i++) {
        cacc += LM1_GEO_V[i];
        if (g < i + 0.55) break;
        text(LM1_GEO_CUM[i], X(cacc), yCum, {
          size: Math.max(as, num), weight: 700, alpha: a * clamp(g - i - 0.3, 0, 1),
          color: C.ink, maxWidth: Math.max(60, as * 3.3)
        });
      }
      var ea3 = clamp((g - 3.35) / 0.6, 0, 1);
      if (ea3 > 0.01) {
        text('= 2', xR, yBar - lmHeadFs() * 1.1, {
          size: lmHeadFs() * 1.15, weight: 700, alpha: a * ea3, color: C.verm,
          align: 'right', maxWidth: w * 0.3, family: MATH_FONT
        });
      }
      /* 未到達の残り（2 − 合計）を帯の右端に細く示す */
      if (sum > 0) {
        var rx = X(sum);
        if (xR - rx > 6) lmBar(rx, yBar, xR - rx, bh, C.verm, a * 0.07);
      }
    }
  }

  /* --- 1-4：収束と発散の対比 ------------------------------------------ */
  function lmDrawDiverge(a) {
    var f = fx(), box = lmBox(), as = lmAxisFs(), num = lmNumFs();
    var w = box.x1 - box.x0, h = box.y1 - box.y0;
    var gapX = w * 0.08;
    var pw = (w - gapX) / 2;
    var prog = S.lm1Div;
    var N = 8, i;

    lmTop2(a, '近づくのか、あふれ出すのか', '近づく？ あふれ出す？',
      '極限の役割は、行き先の見極め');

    for (i = 0; i < 2; i++) {
      var g = {
        x0: box.x0 + i * (pw + gapX) + as * 1.2,
        x1: box.x0 + i * (pw + gapX) + pw,
        yt: box.y0 + h * 0.26,
        yb: box.y1 - Math.max(26, h * 0.16)
      };
      var conv = (i === 0);
      var yMax = conv ? 1.1 : 4.4;
      var Y = function (v, gg, ym) { return gg.yb - (v / ym) * (gg.yb - gg.yt); };
      var Xn = function (n, gg) { return gg.x0 + (n - 1) / (N - 1) * (gg.x1 - gg.x0); };

      lmNote(conv ? '収束（半分ずつ → 1へ）' : '発散（毎回 +0.5 ずつ足す）',
        (g.x0 + g.x1) / 2, g.yt - as * 1.5, a,
        { size: as, weight: 700, color: conv ? C.indigo : C.verm, maxWidth: pw * 1.06 });
      lmPoly([[g.x0, g.yb], [g.x1, g.yb]], a * 0.8, { width: Math.max(1.1, 1.3 * f), seed: 81 + i });
      lmPoly([[g.x0, g.yb], [g.x0, g.yt]], a * 0.8, { width: Math.max(1.1, 1.3 * f), seed: 83 + i });

      var pts = [];
      for (var n = 1; n <= N; n++) {
        var p = clamp(prog * N -(n - 1), 0, 1);
        if (p <= 0.01) break;
        var v = conv ? lmSqSum(n) : (n * 0.5);
        pts.push([Xn(n, g), Y(v, g, yMax)]);
      }
      if (pts.length >= 2) {
        lmPoly(pts, a, { color: conv ? C.indigo : C.verm, width: Math.max(1.7, 2.1 * f), seed: 91 + i });
      }
      for (var q = 0; q < pts.length; q++) {
        lmDot(pts[q][0], pts[q][1], Math.max(2, 2.6 * f), conv ? C.indigo : C.verm, a * 0.95);
      }
      if (conv) {
        lmDash(g.x0, Y(1, g, yMax), g.x1, Y(1, g, yMax), C.verm, a * 0.7, { dash: [5, 5] });
        text('1', g.x0 - as * 0.45, Y(1, g, yMax), {
          size: as, alpha: a, color: C.verm, align: 'right', maxWidth: Math.max(30, as * 1.7)
        });
      } else if (pts.length >= 2) {
        var e2 = pts[pts.length - 1];
        lineWithArrow(e2[0] - as * 0.6, e2[1] + as * 0.5, Math.min(g.x1, e2[0] + as * 0.4),
          Math.max(g.yt, e2[1] - as * 0.8), C.verm, Math.max(1.2, 1.5 * f), a * 0.85);
      }
      lmNote(conv ? '上限 1 に収まる' : (lmNarrow() ? '毎回+0.5 → 上限なし' : '毎回 +0.5 ずつ足す → 上限なし'),
        (g.x0 + g.x1) / 2, g.yb + as * (lmNarrow() ? 1.5 : 1.9),
        a * clamp(prog * 2 - 1, 0, 1), { size: as, maxWidth: pw * 1.06, color: conv ? C.indigo : C.verm });
    }
  }

  /* --- 1-4：ゼノンのパラドックス -------------------------------------- */
  var LM1_APOS = [0, 1, 1.5, 1.75, 1.875];
  var LM1_TPOS = [1, 1.5, 1.75, 1.875, 1.9375];

  function lmDrawZeno(a) {
    var f = fx(), box = lmBox(), as = lmAxisFs(), num = lmNumFs();
    var w = box.x1 - box.x0, h = box.y1 - box.y0;
    var narrow = lmNarrow();
    var x0 = box.x0 + w * 0.06, x1 = box.x1 - w * 0.06;
    var yLine = box.y0 + h * (narrow ? 0.52 : 0.50);
    var uMax = 2.25;
    var X = function (v) { return x0 + (v / uMax) * (x1 - x0); };
    var t = clamp(S.lm1Zeno, 0, 4);
    var k0 = Math.floor(t), k1 = Math.min(4, k0 + 1);
    var u = easeInOutCubic(t - k0);
    var ax = lerp(LM1_APOS[k0], LM1_APOS[k1], u);
    var tx = lerp(LM1_TPOS[k0], LM1_TPOS[k1], u);
    var i, lgY = box.y0 + h * 0.05;

    lmTop2(a, 'アキレスは亀に追いつけるか', 'アキレスと亀',
      '速さ2倍のアキレスが先頭1の亀を追う → 無限に区切っても合計は2');

    /* 凡例（速さとスタート位置を明記） */
    var lx1 = box.x0 + w * (narrow ? 0.22 : 0.26);
    var lx2 = box.x0 + w * (narrow ? 0.68 : 0.72);
    lmDot(lx1 - w * (narrow ? 0.16 : 0.14), lgY, Math.max(2.6, 3.6 * f), C.indigo, a);
    lmNote(narrow ? 'アキレス(速さ2)' : 'アキレス（速さ2・0から）', lx1, lgY, a, {
      size: as, color: C.indigo, weight: 700, maxWidth: w * 0.44
    });
    lmDot(lx2 - w * (narrow ? 0.21 : 0.18), lgY, Math.max(2.2, 3.0 * f), C.verm, a);
    lmNote(narrow ? 'カメ(速さ1・1から)' : 'カメ（速さ1・先頭1から）', lx2, lgY, a, {
      size: as, color: C.verm, weight: 700, maxWidth: w * 0.48
    });

    lmPoly([[x0, yLine], [x1, yLine]], a * 0.85, { width: Math.max(1.2, 1.5 * f), seed: 101 });
    for (i = 0; i <= 4; i++) {
      var vv = i * 0.5;
      lmPoly([[X(vv), yLine], [X(vv), yLine + as * 0.42]], a * 0.5, { width: 1, seed: 103 + i, jitter: 0 });
      lmNote(vv === 0 ? '0' : (vv === 1 ? '1' : (vv === 2 ? '2' : '')), X(vv), yLine + as * 1.35, a * 0.85,
        { size: as, maxWidth: Math.max(32, as * 1.8), color: vv === 2 ? C.verm : C.light });
    }

    /* アキレスが進む区間 +1, +1/2, +1/4 の弧とラベルを数直線上に明記 */
    var segs = [
      { a0: 0, a1: 1, lab: '+1', hMul: 0.14 },
      { a0: 1, a1: 1.5, lab: '+1/2', hMul: 0.12 },
      { a0: 1.5, a1: 1.75, lab: '+1/4', hMul: 0.10 }
    ];
    for (i = 0; i < segs.length; i++) {
      var sp = clamp(t - i, 0, 1);
      if (sp <= 0.02) continue;
      var sx0 = X(segs[i].a0), sx1 = X(segs[i].a1);
      var arch = Math.max(12, h * segs[i].hMul);
      var arcPts = [];
      for (var j = 0; j <= 12; j++) {
        var fj = (j / 12) * sp;
        arcPts.push([lerp(sx0, sx1, fj), yLine - Math.sin(fj * Math.PI) * arch]);
      }
      if (arcPts.length >= 2) {
        lmPoly(arcPts, a * 0.85, { color: C.indigo, width: Math.max(1.2, 1.5 * f), seed: 112 + i, jitter: 0.15 });
      }
      if (sp > 0.45) {
        text(segs[i].lab, (sx0 + sx1) / 2, yLine - arch - as * 0.75, {
          size: narrow ? as : num, color: C.indigo, weight: 700,
          alpha: a * clamp((sp - 0.45) / 0.55, 0, 1), family: MATH_FONT, maxWidth: Math.max(36, sx1 - sx0 + 18)
        });
      }
    }

    /* 差の区間 */
    var gapA = clamp(1 - t * 0.10, 0.3, 1);
    lmPoly([[X(ax), yLine + as * 0.55], [X(tx), yLine + as * 0.55]], a * 0.6 * gapA,
      { color: C.verm, width: Math.max(1, 1.2 * f), seed: 111, dash: [4, 4] });
    var gapVal = Math.pow(0.5, Math.round(t));

    /* アキレス（藍）と亀（朱） */
    lmDot(X(ax), yLine, Math.max(3.2, 4.6 * f), C.indigo, a);
    lmDot(X(tx), yLine, Math.max(2.6, 3.6 * f), C.verm, a);

    /* 追いつく地点 */
    var endA = clamp((t - 2.6) / 0.8, 0, 1);
    if (endA > 0.01) {
      lmDash(X(2), box.y0 + h * 0.22, X(2), yLine + h * 0.10, C.verm, a * endA * 0.8, { dash: [4, 4] });
      lmNote('距離2で追いつく！', Math.min(X(2), box.x1 - w * 0.18), box.y0 + h * 0.19, a * endA, {
        size: as, color: C.verm, weight: 700, maxWidth: w * 0.42
      });
    }

    var cond = narrow
      ? ['1 + 1/2 + 1/4 + … = 2', '距離 2 の地点で必ず追いつく']
      : ['1 + 1/2 + 1/4 + … = 2（さっきと同じ足し算！）', '無限に区切っても合計は 2 → 距離 2 の地点で必ず追いつく'];
    var ea = clamp((t - 1.4) / 1.2, 0, 1);
    for (i = 0; i < 2; i++) {
      text(cond[i], box.x0 + w / 2, yLine + h * (0.28 + i * 0.11), {
        size: i === 0 ? Math.min(num, Math.max(as, w * 0.055)) : as,
        weight: i === 0 ? 700 : 600, alpha: a * ea, color: i === 0 ? C.ink : C.light,
        family: MATH_FONT, maxWidth: w * 0.96
      });
    }
  }

  /* ================================================================== */
  /* Scene 2：まっすぐな線で「丸」を測る                                  */
  /* ================================================================== */
  function lmPiIn(n) { return n * Math.sin(Math.PI / n); }
  function lmPiOut(n) { return n * Math.tan(Math.PI / n); }

  function lm2Geo() {
    var box = lmBox(), w = box.x1 - box.x0, h = box.y1 - box.y0;
    var narrow = lmNarrow();
    var sideW = lmWide() ? w * 0.34 : 0;
    var d = Math.min(w - sideW - w * 0.05, h * (narrow ? 0.50 : 0.78));
    var R = d / 2;
    return {
      box: box, w: w, h: h, sideW: sideW, narrow: narrow,
      cx: box.x0 + (narrow ? w / 2 : R + w * 0.02),
      cy: box.y0 + h * (narrow ? 0.34 : 0.50),
      R: R
    };
  }

  function lmPolygonPts(cx, cy, R, n, rot) {
    var out = [], i;
    for (i = 0; i < n; i++) {
      var th = (i / n) * Math.PI * 2 - Math.PI / 2 + (rot || 0);
      out.push([cx + Math.cos(th) * R, cy + Math.sin(th) * R]);
    }
    out.push(out[0]);
    return out;
  }

  function lm2List(a, g, rows, fromBottom) {
    var as = lmAxisFs();
    var y0 = fromBottom ? g.box.y1 - as * 1.2 : g.box.y0 + g.h * 0.18;
    var step = Math.max(as * 1.7, Math.min(g.h * 0.13, as * 2.4));
    var dir = fromBottom ? -1 : 1;
    for (var i = 0; i < rows.length; i++) {
      var y = y0 + dir * i * step;
      text(rows[i], g.narrow ? g.box.x0 + g.w / 2 : g.box.x0 + g.w - g.sideW * 0.5, y, {
        size: Math.min(lmNumFs(), Math.max(as, as * 1.15)), alpha: a, weight: 600,
        align: g.narrow ? 'center' : 'center', family: MATH_FONT,
        maxWidth: g.narrow ? g.w * 0.94 : g.sideW * 0.96
      });
    }
  }

  /* --- 2-1：円に内接する多角形を増やす -------------------------------- */
  function lmDrawArch(a) {
    var g = lm2Geo();
    var f = fx(), as = lmAxisFs();
    var reveal = S.lm2Arch;              /* 0..3 */
    var ns = [3, 6, 12];
    var i;

    lmTopCond(a, '曲がった円を、まっすぐな線で測る', 'まっすぐな線で円を測る',
      '条件：直径 1 の円（円周の長さ ＝ 円周率 π）');

    ctx.save();
    ctx.globalAlpha = a * 0.55;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = Math.max(1.1, 1.3 * f);
    ctx.beginPath();
    ctx.arc(g.cx, g.cy, g.R, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    /* 直径 = 1 のガイド */
    lmDash(g.cx - g.R, g.cy, g.cx + g.R, g.cy, C.light, a * 0.45, { dash: [4, 4] });
    lmNote('直径 1', g.cx, g.cy - as * 0.9, a * 0.78, { size: as, color: C.light, maxWidth: g.R * 1.4 });

    for (i = 0; i < 3; i++) {
      var p = clamp(reveal - i, 0, 1);
      if (p <= 0.01) continue;
      var pts = lmPolygonPts(g.cx, g.cy, g.R, ns[i], 0);
      lmPoly(pts, a * (0.35 + 0.65 * p), {
        color: i === 2 ? C.verm : C.ink,
        width: Math.max(1.2, (1.2 + i * 0.4) * f),
        seed: 210 + i, jitter: 0.2
      });
    }

    if (!g.narrow) {
      lmNote('直径1の円の中の周長（→π）', g.box.x0 + g.w - g.sideW * 0.5, g.box.y0 + g.h * 0.08, a, {
        size: as, color: C.verm, weight: 700, maxWidth: g.sideW * 0.98
      });
    }
    lm2List(a, g, [
      '正3角形 ' + lmPiIn(3).toFixed(3),
      '正6角形 ' + lmPiIn(6).toFixed(3),
      '正12角形 ' + lmPiIn(12).toFixed(3)
    ], g.narrow);

    if (g.narrow) {
      lmNote('直径1の円の中の周長（→π）', g.box.x0 + g.w / 2, g.box.y1 - as * 0.2, a,
        { size: as, color: C.verm, weight: 700, maxWidth: g.w * 0.96 });
    }
  }

  /* --- 2-2：近似値が π へ寄る ------------------------------------------ */
  function lmDrawPi(a) {
    var f = fx(), box = lmBox(), as = lmAxisFs(), num = lmNumFs();
    var w = box.x1 - box.x0, h = box.y1 - box.y0;
    var g = {
      x0: box.x0 + w * 0.14, x1: box.x1 - w * 0.04,
      yt: box.y0 + h * 0.18, yb: box.y1 - Math.max(24, h * 0.14)
    };
    var nMin = 3, nMax = 60;
    var vMin = 2.5, vMax = 3.25;
    var X = function (n) { return g.x0 + ((n - nMin) / (nMax - nMin)) * (g.x1 - g.x0); };
    var Y = function (v) { return g.yb - ((v - vMin) / (vMax - vMin)) * (g.yb - g.yt); };
    var i, pts = [];

    lmTopCond(a, '辺を増やすと、π = 3.14159… が見えてくる', '辺を増やすとπが見える',
      '条件：直径 1 の円（円周の長さ ＝ 円周率 π）');

    lmPoly([[g.x0, g.yb], [g.x1, g.yb]], a * 0.85, { width: Math.max(1.1, 1.3 * f), seed: 221 });
    lmPoly([[g.x0, g.yb], [g.x0, g.yt]], a * 0.85, { width: Math.max(1.1, 1.3 * f), seed: 222 });
    lmDash(g.x0, Y(Math.PI), g.x1, Y(Math.PI), C.verm, a * 0.8, { dash: [6, 5] });
    lmNote('π', g.x0 - as * 0.5, Y(Math.PI), a, { size: num, color: C.verm, align: 'right', maxWidth: Math.max(32, as * 1.8) });
    lmNote('3.0', g.x0 - as * 0.5, Y(3.0), a * 0.85, { size: as, align: 'right', maxWidth: Math.max(38, as * 2.1) });
    lmNote('2.6', g.x0 - as * 0.5, Y(2.6), a * 0.85, { size: as, align: 'right', maxWidth: Math.max(38, as * 2.1) });
    lmNote('3', g.x0, g.yb + as * 1.5, a * 0.85, { size: as, maxWidth: Math.max(30, as * 1.7) });
    lmNote('60', g.x1, g.yb + as * 1.5, a * 0.85, { size: as, maxWidth: Math.max(34, as * 1.9) });
    /* 下の『差は…縮む』行と縦に重ならないよう横軸ラベルを少し上げる */
    lmNote('辺の数 n', g.x0 + w * 0.30, g.yb + as * 2.4, a * 0.85, { size: as, maxWidth: w * 0.4 });

    var nPts = 46;
    for (i = 0; i <= nPts; i++) {
      var n = nMin + (nMax - nMin) * (i / nPts);
      if (i / nPts > S.lm2Pi) break;
      pts.push([X(n), Y(lmPiIn(n))]);
    }
    if (pts.length >= 2) lmPoly(pts, a, { color: C.indigo, width: Math.max(1.7, 2.1 * f), seed: 223 });

    var marks = [6, 12, 60];
    for (i = 0; i < marks.length; i++) {
      var on = clamp(S.lm2Pi * 3 - i * 0.75, 0, 1);
      if (on <= 0.01) continue;
      var px = X(marks[i]), py = Y(lmPiIn(marks[i]));
      lmDot(px, py, Math.max(2.4, 3.2 * f), C.ink, a * on);
      var lab = lmPiIn(marks[i]).toFixed(3);
      var ly = py - (i === 0 ? num * 1.8 : num * 1.15);
      text(lab, clamp(px, g.x0 + num * 1.3, g.x1 - num), ly, {
        size: Math.min(num, Math.max(as, (g.x1 - g.x0) * 0.10)), weight: 700, alpha: a * on,
        color: C.ink, maxWidth: w * 0.3
      });
    }

    if (S.lm2Pi > 0.9) {
      var pa = clamp((S.lm2Pi - 0.9) / 0.1, 0, 1);
      lmNote('差は ' + (Math.PI - lmPiIn(60)).toFixed(3) + ' まで縮む',
        box.x0 + w / 2, box.y1 - h * 0.015, a * pa, { size: as, maxWidth: w * 0.94 });
    }
  }

  /* --- 2-3：外側と内側で挟む ------------------------------------------ */
  function lmDrawOuter(a) {
    var g = lm2Geo();
    var f = fx(), as = lmAxisFs();
    var n = 12;
    var prog = easeInOutCubic(S.lm2Outer);
    var inner = lmPiIn(n), outer = lmPiOut(n);

    lmTopCond(a, '外からと内からで挟めば、範囲がはっきりする', '内と外で挟み撃ち',
      '条件：直径 1 の円（円周の長さ ＝ 円周率 π）');

    ctx.save();
    ctx.globalAlpha = a * 0.5;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = Math.max(1, 1.2 * f);
    ctx.beginPath();
    ctx.arc(g.cx, g.cy, g.R, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    /* 直径 = 1 のガイド */
    lmDash(g.cx - g.R, g.cy, g.cx + g.R, g.cy, C.light, a * 0.45, { dash: [4, 4] });
    lmNote('直径 1', g.cx, g.cy - as * 0.9, a * 0.78, { size: as, color: C.light, maxWidth: g.R * 1.4 });

    lmPoly(lmPolygonPts(g.cx, g.cy, g.R, n, 0), a * prog * 0.95, {
      color: C.indigo, width: Math.max(1.5, 1.9 * f), seed: 231
    });
    var Rout = g.R / Math.cos(Math.PI / n);
    lmPoly(lmPolygonPts(g.cx, g.cy, Rout, n, 0), a * prog * 0.95, {
      color: C.verm, width: Math.max(1.4, 1.8 * f), seed: 232, dash: [5, 3]
    });

    lm2List(a * prog, g, [
      '内側 ' + inner.toFixed(3),
      'π = 3.1416',
      '外側 ' + outer.toFixed(3)
    ], g.narrow);

    if (!g.narrow) {
      lmNote('正12角形：' + inner.toFixed(3) + ' ≦ π ≦ ' + outer.toFixed(3) + '（幅 ' + (outer - inner).toFixed(3) + '）',
        g.box.x0 + g.w / 2, g.box.y1 - g.h * 0.02, a * prog,
        { size: as, maxWidth: g.w * 0.94, color: C.verm });
    }
  }

  /* --- 2-4：体験（辺の数 n を動かす） ---------------------------------- */
  function lmDrawPlay2(a) {
    var g = lm2Geo();
    var f = fx(), as = lmAxisFs(), num = lmNumFs();
    var n = clamp(Math.round(S.lmpN), 3, 60);
    var pin = lmPiIn(n), diff = Math.PI - pin;
    var topY = lmShort() ? 13 : Math.max(15, H * 0.072);
    var hfs = lmHeadFs(); /* 共通フォント基準（fsTitle）・縮小なし */

    text('n = ' + n, g.box.x0, topY, {
      size: hfs, weight: 700, alpha: a, align: 'left', maxWidth: g.w * 0.4
    });
    text('πの近似 ' + pin.toFixed(3), g.box.x1, topY, {
      size: hfs, weight: 700, alpha: a, align: 'right',
      color: C.verm, maxWidth: g.w * 0.52
    });
    text('条件：直径 1 の円（円周の長さ ＝ 円周率 π）', W / 2,
      lmShort() ? (topY + hfs * 1.15) : (topY + hfs * 1.28), {
        size: lmShort() ? as : as,
        color: C.indigo, weight: 700, alpha: a * 0.95, maxWidth: W * 0.96
      });

    ctx.save();
    ctx.globalAlpha = a * 0.55;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = Math.max(1.1, 1.3 * f);
    ctx.beginPath();
    ctx.arc(g.cx, g.cy, g.R, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    lmDash(g.cx - g.R, g.cy, g.cx + g.R, g.cy, C.light, a * 0.42, { dash: [4, 4] });
    lmNote('直径 1', g.cx, g.cy - as * 0.9, a * 0.72, { size: as, color: C.light, maxWidth: g.R * 1.4 });

    lmPoly(lmPolygonPts(g.cx, g.cy, g.R, n, 0), a * 0.95, {
      color: C.indigo, width: Math.max(1.4, 1.8 * f), seed: 241, jitter: 0.18
    });
    lmDot(g.cx, g.cy, Math.max(1.6, 2.0 * f), C.light, a * 0.7);

    if (g.narrow) {
      var ly = g.box.y1 - as * 2.2;
      text('π = ' + Math.PI.toFixed(4), g.box.x0 + g.w / 2, ly, {
        size: num, weight: 700, alpha: a, color: C.ink, family: MATH_FONT, maxWidth: g.w * 0.94
      });
      text('差 ' + diff.toFixed(3), g.box.x0 + g.w / 2, ly + as * 1.9, {
        size: as, alpha: a, color: C.verm, family: MATH_FONT, maxWidth: g.w * 0.94
      });
    } else {
      lm2List(a, g, [
        'π = 3.1416',
        '差 ' + diff.toFixed(4),
        '式 n·sin(π/n)'
      ], false);
      lmNote('n を上げると、多角形は円に重なる', g.box.x0 + g.w - g.sideW * 0.5,
        g.box.y1 - g.h * 0.06, a, { size: as, maxWidth: g.sideW });
    }
  }

  /* ================================================================== */
  /* Scene 3：薬は体の中で安全に収まるか                                  */
  /* ================================================================== */
  var LM3_D = 100;

  function lm3Series(r, n) {
    var M = [0], i;
    for (i = 1; i <= n; i++) M.push(LM3_D * (1 - Math.pow(r, i)) / (1 - r));
    return M;
  }

  function lm3Draw(a, r, days, showLimit, extra, opt) {
    opt = opt || {};
    var f = fx(), box = lmBox(), as = lmAxisFs(), num = lmNumFs();
    var w = box.x1 - box.x0, h = box.y1 - box.y0;
    var span = opt.xSpan || 14;
    var lim = LM3_D / (1 - r);
    var yMax = Math.max(lim * 1.18, LM3_D * 1.25);
    var g = {
      x0: box.x0 + w * (lmNarrow() ? 0.16 : 0.11),
      x1: box.x1 - w * 0.04,
      yt: box.y0 + h * (lmShort() ? 0.24 : 0.20),
      yb: box.y1 - Math.max(22, h * 0.14)
    };
    var M = lm3Series(r, days + 1);
    var X = function (d) { return g.x0 + (d / span) * (g.x1 - g.x0); };
    var Y = function (v) { return g.yb - (v / yMax) * (g.yb - g.yt); };
    var i;
    var xTicks = [];
    if (span <= 6) {
      for (i = 1; i <= Math.floor(span); i++) {
        xTicks.push({ v: i / span, label: i === 1 ? '1日' : String(i) });
      }
    } else {
      xTicks.push({ v: 1 / span, label: '1日' });
      xTicks.push({ v: 8 / span, label: '8' });
      xTicks.push({ v: 1, label: '14' });
    }

    lmAxes(g, a, {
      yTicks: [{ v: 0, label: '0' }, { v: LM3_D / yMax, label: '100' }],
      xTicks: xTicks
    });
    lmNote('服用した日', g.x1, g.yb + as * 2.9, a * 0.85, { size: as, align: 'right', maxWidth: w * 0.3 });

    /* のこぎり波 */
    var pts = [];
    var shown = clamp(S.lm3Day, 0, 14);
    pts.push([X(0), Y(0)]);
    for (i = 1; i <= 14; i++) {
      if (i > shown + 0.001) break;
      var before = M[i - 1] * r;
      pts.push([X(i - 1), Y(before)]);
      pts.push([X(i), Y(M[i])]);
    }
    if (pts.length >= 2) {
      lmPoly(pts, a, { color: C.indigo, width: Math.max(1.6, 2.0 * f), seed: 251 });
    }
    for (i = 1; i <= 14; i++) {
      if (i > shown + 0.001) break;
      lmDot(X(i), Y(M[i]), Math.max(1.6, 2.2 * f), C.indigo, a * 0.85);
    }

    if (showLimit) {
      lmDash(g.x0, Y(lim), g.x1, Y(lim), C.verm, a * 0.85, { dash: [6, 5] });
      if (opt.inlineLimit !== false) {
        lmNote('上限 ' + Math.round(lim) + 'mg', g.x0 + (g.x1 - g.x0) * 0.55, Y(lim) - as * 1.1, a,
          { size: num, color: C.verm, weight: 700, maxWidth: w * 0.4 });
      }
    }
    if (extra) extra(g, X, Y, lim);
  }

  /* --- 3-1：1日ごとの増減 -------------------------------------------- */
  function lmDrawMed(a) {
    var r = 0.5;
    lmTop2(a, '毎日100mgずつ飲むと、体に残るのは', '毎日100mg飲むと',
      '次の日までに半分が出ていく（残存率 50%）');
    lm3Draw(a, r, 4, false, function (g, X, Y) {
      var as = lmAxisFs(), num = lmNumFs();
      var M = lm3Series(r, 4);
      var peaks = [100, 150, 175, 187.5];
      var lsz = Math.min(num, Math.max(as, (g.x1 - g.x0) * 0.075));
      for (var i = 1; i <= 4; i++) {
        if (i > S.lm3Day + 0.001) break;
        var peak = peaks[i - 1];
        text(peak % 1 === 0 ? String(peak) : peak.toFixed(1),
          X(i), Y(M[i]) - num * 1.05, {
            size: lsz, weight: 700, alpha: a, color: C.indigo, maxWidth: Math.max(52, as * 2.9)
          });
        /* 減ったあとの残量は、立ち下がりの右（次の谷）に小さく添える */
        var res = M[i] * r;
        text(String(res % 1 === 0 ? res : res.toFixed(1)),
          X(i) + as * 0.30, Y(res) + as, {
            size: as, alpha: a * 0.9, color: C.light, align: 'left', maxWidth: Math.max(52, as * 2.9)
          });
      }
      var ea = clamp((S.lm3Day - 3.4) / 0.6, 0, 1);
      text('100 → 150 → 175 → 187.5 …', g.x0 + (g.x1 - g.x0) / 2, g.yb - (g.yb - g.yt) * 1.06, {
        size: Math.min(num, Math.max(as, (g.x1 - g.x0) * 0.062)), weight: 700, alpha: a * ea,
        family: MATH_FONT, color: C.ink, maxWidth: (g.x1 - g.x0)
      });
    }, { xSpan: 4.4 });
  }

  /* --- 3-2：上限 200mg で落ち着く ------------------------------------- */
  function lmDrawLimit(a) {
    var r = 0.5;
    lmTopCond(a, '飲み続けても、200mg を超えない', '飲み続けても200mgまで',
      '条件：毎日 100 mg 服用 ／ 残存率 50%');
    lm3Draw(a, r, 14, true, function (g, X, Y, lim) {
      var as = lmAxisFs();
      var ea = clamp((S.lm3Day - 10) / 3, 0, 1);
      text('抜ける 100mg ＝ 飲む 100mg → 200mg で止まる', g.x0 + (g.x1 - g.x0) / 2,
        g.yb - (g.yb - g.yt) * 0.16, {
        size: Math.min(lmNumFs(), Math.max(as, (g.x1 - g.x0) * 0.08)), weight: 700,
        alpha: a * ea, color: C.verm, family: MATH_FONT, maxWidth: (g.x1 - g.x0)
      });
    });
  }

  /* --- 3-3：体験（残存率 r を動かす） ---------------------------------- */
  function lmDrawPlay3(a) {
    var r = clamp(S.lmnR, 0.2, 0.8);
    var lim = LM3_D / (1 - r);
    var as = lmAxisFs(), num = lmNumFs();
    var topY = lmShort() ? 13 : Math.max(15, H * 0.072);
    var hfs = lmHeadFs(); /* 共通フォント基準（fsTitle）・縮小なし */
    var pct = Math.round(r * 100);
    text('残存率 ' + pct + '%', lmBox().x0, topY, {
      size: hfs, weight: 700, alpha: a, align: 'left', maxWidth: lmBox().x1 - lmBox().x0
    });
    text('上限 ' + Math.round(lim) + 'mg', lmBox().x1, topY, {
      size: hfs, weight: 700, alpha: a, align: 'right', color: C.verm,
      maxWidth: (lmBox().x1 - lmBox().x0) * 0.5
    });
    text('条件：毎日 100 mg 服用 ／ 残存率 ' + pct + '%', W / 2,
      lmShort() ? (topY + hfs * 1.15) : (topY + hfs * 1.28), {
        size: lmShort() ? as : as,
        color: C.indigo, weight: 700, alpha: a * 0.95, maxWidth: W * 0.96
      });
    lm3Draw(a, r, 14, true, function (g, X, Y) {
      text('1日で抜ける量と飲む100mgがつり合う ＝ ' + Math.round(lim) + 'mg', g.x0 + (g.x1 - g.x0) / 2,
        g.yb - (g.yb - g.yt) * 0.08, {
        size: Math.min(num, Math.max(as, (g.x1 - g.x0) * 0.075)), weight: 700, alpha: a * 0.95,
        color: C.ink, family: MATH_FONT, maxWidth: (g.x1 - g.x0)
      });
    }, { inlineLimit: false });
  }

  /* --- 3-4：効く範囲に収める ------------------------------------------ */
  function lmDrawSafe(a) {
    var f = fx(), box = lmBox(), as = lmAxisFs(), num = lmNumFs();
    var w = box.x1 - box.x0, h = box.y1 - box.y0;
    var lo = 80, hi = 260, lim = 200;
    var g = {
      x0: box.x0 + w * (W < 560 ? 0.18 : 0.25), x1: box.x1 - w * 0.05,
      yt: box.y0 + h * (lmShort() ? 0.25 : 0.22), yb: box.y1 - Math.max(24, h * 0.16)
    };
    var yMax = 300;
    var Y = function (v) { return g.yb - (v / yMax) * (g.yb - g.yt); };
    var prog = easeInOutCubic(S.lm3Safe);

    lmTopCond(a, '効き目があり、副作用が出ない範囲に', '効く範囲に収める',
      '条件：毎日 100 mg 服用 ／ 残存率 50%');

    /* 有効範囲の帯（80 mg〜260 mg）と縦軸の数値目盛り */
    lmBar(g.x0, Y(hi), g.x1 - g.x0, Y(lo) - Y(hi), 'rgba(43,91,132,0.10)', a * prog);
    lmPoly([[g.x0, Y(hi)], [g.x1, Y(hi)]], a * prog * 0.55, { color: C.indigo, width: 1, seed: 261, dash: [4, 4] });
    lmPoly([[g.x0, Y(lo)], [g.x1, Y(lo)]], a * prog * 0.55, { color: C.indigo, width: 1, seed: 262, dash: [4, 4] });
    lmPoly([[g.x0 - as * 0.35, Y(hi)], [g.x0 + as * 0.35, Y(hi)]], a * prog * 0.8, { color: C.ink, width: 1.2, seed: 265, jitter: 0 });
    lmPoly([[g.x0 - as * 0.35, Y(lo)], [g.x0 + as * 0.35, Y(lo)]], a * prog * 0.8, { color: C.ink, width: 1.2, seed: 266, jitter: 0 });
    if (W < 560) {
      lmNote('260 mg', g.x0 - as * 0.45, Y(hi), a * prog, { size: as, align: 'right', color: C.verm, weight: 700, maxWidth: w * 0.22 });
      lmNote('80 mg', g.x0 - as * 0.45, Y(lo), a * prog, { size: as, align: 'right', color: C.indigo, weight: 700, maxWidth: w * 0.22 });
      lmNote('副作用ライン (260 mg)', g.x1 - as * 0.3, Y(hi) - as, a * prog, { size: as, align: 'right', color: C.verm, weight: 700, maxWidth: (g.x1 - g.x0) * 0.85 });
      lmNote('効き始め (80 mg)', g.x1 - as * 0.3, Y(lo) + as * 1.05, a * prog, { size: as, align: 'right', color: C.indigo, weight: 700, maxWidth: (g.x1 - g.x0) * 0.85 });
    } else {
      lmNote('260 mg（副作用ライン）', g.x0 - as * 0.55, Y(hi), a * prog, { size: as, align: 'right', color: C.verm, weight: 700, maxWidth: w * 0.28 });
      lmNote('80 mg（効き始め）', g.x0 - as * 0.55, Y(lo), a * prog, { size: as, align: 'right', color: C.indigo, weight: 700, maxWidth: w * 0.28 });
    }

    /* 上限ライン */
    var la = clamp((S.lm3Safe - 0.55) / 0.45, 0, 1);
    lmDash(g.x0, Y(lim), g.x1, Y(lim), C.verm, a * la, { dash: [6, 5], width: Math.max(1.2, 1.5 * f) });
    lmNote('上限 200mg', g.x0 + (g.x1 - g.x0) * 0.62, Y(lim) - as * 1.2, a * la,
      { size: num, color: C.verm, weight: 700, maxWidth: w * 0.34 });

    lmPoly([[g.x0, g.yb], [g.x1, g.yb]], a * 0.8, { width: Math.max(1.1, 1.3 * f), seed: 263 });
    lmPoly([[g.x0, g.yb], [g.x0, g.yt]], a * 0.8, { width: Math.max(1.1, 1.3 * f), seed: 264 });
    lmNote('0', g.x0 - as * 0.5, g.yb, a * 0.8, { size: as, align: 'right', maxWidth: Math.max(30, as * 1.7) });

    if (S.lm3Safe > 0.85) {
      var ca = clamp((S.lm3Safe - 0.85) / 0.15, 0, 1);
      text('帯の中に収まる量と間隔を、極限で見積もる', box.x0 + w / 2, box.y1 - h * 0.01, {
        size: Math.min(lmHeadFs(), Math.max(as, w * 0.05)), weight: 700, alpha: a * ca,
        color: C.ink, maxWidth: w * 0.96
      });
    }
  }

  /* ================================================================== */
  /* Scene 4：有限の中にひそむ無限（フラクタル）                          */
  /* ================================================================== */
  function lmKochPath(k, p0, p1) {
    var segs = [[p0, p1]], it, i, j;
    var C60 = Math.cos(Math.PI / 3), S60 = Math.sin(Math.PI / 3);
    for (it = 0; it < k; it++) {
      var ns = [];
      for (i = 0; i < segs.length; i++) {
        var A = segs[i][0], B = segs[i][1];
        var dx = (B[0] - A[0]) / 3, dy = (B[1] - A[1]) / 3;
        var p1_ = [A[0] + dx, A[1] + dy];
        var p2_ = [A[0] + 2 * dx, A[1] + 2 * dy];
        var cx = p1_[0] + dx * C60 - dy * S60;
        var cy = p1_[1] + dx * S60 + dy * C60;
        ns.push([A, p1_], [p1_, [cx, cy]], [[cx, cy], p2_], [p2_, B]);
      }
      segs = ns;
    }
    var pts = [segs[0][0]];
    for (j = 0; j < segs.length; j++) pts.push(segs[j][1]);
    return pts;
  }

  /* 単位座標（x:0..1, y:-0.29..0.87）を画面へ */
  function lm4Look(box, k, snow) {
    var w = box.x1 - box.x0, h = box.y1 - box.y0;
    var mUnitW = snow ? 1.0 : 1.0;
    var mUnitH = snow ? 1.16 : 0.30;
    var s = Math.min(w * 0.86 / mUnitW, h * 0.62 / mUnitH);
    return {
      s: s,
      ox: box.x0 + (w - mUnitW * s) / 2,
      oy: box.y0 + h * (snow ? 0.52 : 0.50) + (snow ? 0.16 * s : 0),
      k: k, snow: snow
    };
  }
  function lm4Pt(L, x, y) {
    return [L.ox + x * L.s, L.oy - y * L.s];
  }

  function lm4DrawKoch(a, k, opt) {
    opt = opt || {};
    var box = lmBox(), as = lmAxisFs(), num = lmNumFs();
    var L = lm4Look(box, k, !!opt.snow);
    var paths = [], i, j;
    var raw;
    if (opt.snow) {
      var P = [0, 0], Q = [1, 0], Rr = [0.5, Math.sqrt(3) / 2];
      var sides = [lmKochPath(k, Q, P), lmKochPath(k, Rr, Q), lmKochPath(k, P, Rr)];
      for (i = 0; i < sides.length; i++) {
        var one = [];
        for (j = 0; j < sides[i].length; j++) one.push(lm4Pt(L, sides[i][j][0], sides[i][j][1]));
        paths.push(one);
      }
    } else {
      raw = lmKochPath(k, [0, 0], [1, 0]);
      var flat = [];
      for (i = 0; i < raw.length; i++) flat.push(lm4Pt(L, raw[i][0], raw[i][1]));
      paths.push(flat);
    }
    return { paths: paths, pts: paths[0], L: L, box: box, as: as, num: num };
  }

  /* --- 4-1：コッホ曲線の折り重ね -------------------------------------- */
  function lmDrawKoch(a) {
    var t = clamp(S.lm4K, 0, 3.999);
    var k = Math.min(3, Math.floor(t));
    var frac = t - k;
    var r = lm4DrawKoch(a, k);
    var box = r.box, as = r.as, num = r.num;
    var pts = r.pts;
    var show = k === 3 ? pts : partial(pts, Math.max(0.25, frac));
    var segs = Math.pow(4, k);
    var len = Math.pow(4 / 3, k);

    lmTop2(a, '線を折り曲げる。それを、また何度も', '折り曲げを繰り返す',
      '1本の線を3等分し、真ん中を山に置き換える');

    lmPoly(show, a, { color: C.ink, width: Math.max(1.3, 1.7 * fx()), seed: 271, jitter: 0.18 });

    text('段階 k = ' + k, box.x0, box.y1 - as * 2.6, {
      size: num, weight: 700, alpha: a, align: 'left', color: C.ink, maxWidth: box.x1 - box.x0
    });
    text('線分 ' + segs + ' 本', box.x0, box.y1 - as * 1.2, {
      size: as, alpha: a, align: 'left', color: C.light, maxWidth: (box.x1 - box.x0) * 0.6
    });
    text('長さ ' + len.toFixed(2) + ' 倍', box.x1, box.y1 - as * 2.6, {
      size: num, weight: 700, alpha: a, align: 'right', color: C.verm, maxWidth: (box.x1 - box.x0) * 0.5
    });
    text('（元の線を1とする）', box.x1, box.y1 - as * 1.2, {
      size: as, alpha: a * 0.9, align: 'right', color: C.light, maxWidth: (box.x1 - box.x0) * 0.6
    });
  }

  /* --- 4-2：体験（反復段階 k を動かす） -------------------------------- */
  function lmDrawPlay4(a) {
    var k = clamp(Math.round(S.lmfK), 0, 4);
    var box0 = lmBox();
    var r = lm4DrawKoch(a, k);
    var box = r.box, as = r.as, num = r.num;

    text('k = ' + k, box0.x0, Math.max(15, H * 0.085), {
      size: lmHeadFs(), weight: 700, alpha: a, align: 'left', maxWidth: (box0.x1 - box0.x0) * 0.4
    });
    text('長さ ' + Math.pow(4 / 3, k).toFixed(2) + ' 倍', box0.x1, Math.max(15, H * 0.085), {
      size: lmHeadFs(), weight: 700, alpha: a, align: 'right', color: C.verm,
      maxWidth: (box0.x1 - box0.x0) * 0.5
    });

    lmPoly(r.pts, a, { color: C.ink, width: Math.max(1.3, 1.7 * fx()), seed: 281, jitter: 0.18 });

    text('線分 ' + Math.pow(4, k) + ' 本', box.x0, box.y1 - as * 2.4, {
      size: num, weight: 700, alpha: a, align: 'left', color: C.ink, maxWidth: (box.x1 - box.x0) * 0.6
    });
    text('段階を上げるほど、細かく・長くなる', box.x1, box.y1 - as * 2.4, {
      size: as, alpha: a * 0.95, align: 'right', color: C.light, maxWidth: (box.x1 - box.x0) * 0.6
    });
  }

  /* --- 4-3：自然の中のフラクタル -------------------------------------- */
  function lm4NatureIcon(kind, cx, cy, s, a) {
    var c = ctx, i;
    c.save();
    c.globalAlpha = a;
    c.strokeStyle = C.ink;
    c.lineWidth = Math.max(1, 1.2 * fx());
    c.lineCap = 'round';
    if (kind === 0) {
      /* 血管・枝分かれ */
      for (i = 0; i < 3; i++) {
        c.beginPath();
        c.moveTo(cx, cy + s);
        c.lineTo(cx, cy - s * 0.15);
        c.lineTo(cx + (i - 1) * s * 0.85, cy - s);
        c.stroke();
      }
    } else if (kind === 1) {
      /* ブロッコリー（丸の集まり） */
      c.beginPath();
      c.arc(cx, cy + s * 0.35, s * 0.42, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.arc(cx - s * 0.55, cy - s * 0.12, s * 0.34, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.arc(cx + s * 0.55, cy - s * 0.12, s * 0.34, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.moveTo(cx, cy + s * 0.75);
      c.lineTo(cx, cy + s);
      c.stroke();
    } else {
      /* 海岸線（ギザギザ） */
      c.beginPath();
      c.moveTo(cx - s, cy + s * 0.2);
      for (i = 1; i <= 8; i++) {
        c.lineTo(cx - s + (i / 8) * 2 * s, cy + (i % 2 ? -1 : 1) * s * 0.22 + s * 0.1);
      }
      c.stroke();
      c.beginPath();
      c.moveTo(cx - s, cy + s * 0.55);
      c.lineTo(cx + s, cy + s * 0.55);
      c.stroke();
    }
    c.restore();
  }

  function lmDrawNat(a) {
    var box = lmBox(), as = lmAxisFs(), num = lmNumFs();
    var w = box.x1 - box.x0, h = box.y1 - box.y0;
    var r = lm4DrawKoch(a, 3, { snow: true });
    var k = 3;
    var prog = clamp(S.lm4Nat, 0, 1);

    lmTop2(a, '雪の結晶も、海岸線も、血管も', '自然の中のフラクタル',
      '3本で正三角形にして繰り返すと雪の結晶。拡大しても同じ形（フラクタル）');

    for (var pi = 0; pi < r.paths.length; pi++) {
      lmPoly(r.paths[pi], a, { color: C.ink, width: Math.max(1.2, 1.6 * fx()), seed: 291 + pi, jitter: 0.18 });
    }

    var icons = ['血管', 'ブロッコリー', '海岸線'];
    var n = 3, i;
    var iw = lmNarrow() ? w / 3 : Math.min(w * 0.16, 90);
    var iy = box.y1 - (lmNarrow() ? h * 0.16 : h * 0.12);
    for (i = 0; i < n; i++) {
      var cx = lmNarrow() ? box.x0 + iw * (i + 0.5) : box.x1 - w * 0.30 + iw * (i + 0.5);
      var on = clamp(prog * 3 - i, 0, 1);
      if (on <= 0.01) continue;
      lm4NatureIcon(i, cx, iy - 4, Math.min(iw * 0.30, 16), a * on * 0.95);
      /* 『ブロッコリー』が横圧縮されないよう、ラベルの maxWidth をアイコン間隔より広く取る */
      lmNote(icons[i], cx, iy + as * 1.7, a * on, { size: as, maxWidth: Math.max(iw * 1.4, as * 7) });
    }
  }

  /* --- 4-4：長さは発散、面積は外接円の中に収束 -------------------------- */
  function lmDrawArea(a) {
    var f = fx(), box = lmBox(), as = lmAxisFs(), num = lmNumFs();
    var w = box.x1 - box.x0, h = box.y1 - box.y0;
    var narrow = lmNarrow();
    var prog = clamp(S.lm4Area, 0, 1);
    var kNow = Math.min(3, Math.floor(prog * 3.8));
    var i;

    lmTop2(a, '長さは無限に伸び、面積は一定の数に収まる', '長さ無限・面積一定',
      '毎回 4/3 倍で線は伸び続けるが、元の三角形を囲む円からは絶対に飛び出さない');

    /* --- 左（または上）：コッホ雪片と外接円 --- */
    var leftW = narrow ? w : w * 0.46;
    var areaH = narrow ? h * 0.48 : h * 0.78;
    var cx = box.x0 + leftW * 0.50;
    var cy = box.y0 + (narrow ? h * 0.34 : h * 0.53);
    /* 正三角形の1辺を s とすると外接円の半径 R = s / sqrt(3) */
    var R = Math.min(leftW * (narrow ? 0.32 : 0.40), areaH * 0.44);
    var sTri = R * Math.sqrt(3);
    /* 三角形の座標 (0,0)-(1,0)-(0.5, sqrt(3)/2) の外心は (0.5, sqrt(3)/6) */
    var ptMap = function (u, v) {
      return [cx + (u - 0.5) * sTri, cy - (v - Math.sqrt(3) / 6) * sTri];
    };

    /* 外接円（朱の破線） */
    ctx.save();
    ctx.globalAlpha = a * 0.85;
    ctx.strokeStyle = C.verm;
    ctx.lineWidth = Math.max(1.4, 1.8 * f);
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    /* コッホ雪片（段階 0→1→2→3） */
    var P = [0, 0], Q = [1, 0], Rr = [0.5, Math.sqrt(3) / 2];
    var sides = [lmKochPath(kNow, Q, P), lmKochPath(kNow, Rr, Q), lmKochPath(kNow, P, Rr)];
    var polyAll = [];
    for (i = 0; i < sides.length; i++) {
      var one = [];
      for (var j = 0; j < sides[i].length; j++) {
        var mp = ptMap(sides[i][j][0], sides[i][j][1]);
        one.push(mp);
        if (j < sides[i].length - 1) polyAll.push(mp);
      }
      lmPoly(one, a, { color: C.indigo, width: Math.max(1.3, 1.7 * f), seed: 301 + i, jitter: 0.12 });
    }
    /* 雪片の内部を薄く塗って面積を可視化 */
    if (polyAll.length > 2) {
      ctx.save();
      ctx.globalAlpha = a * 0.14;
      ctx.fillStyle = C.indigo;
      ctx.beginPath();
      ctx.moveTo(polyAll[0][0], polyAll[0][1]);
      for (i = 1; i < polyAll.length; i++) ctx.lineTo(polyAll[i][0], polyAll[i][1]);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    lmNote('元の三角形を囲む円', cx, cy - R - as * 1.15, a, {
      size: as, color: C.verm, weight: 700, maxWidth: leftW * 0.96
    });
    lmNote('この外へは絶対に飛び出さない', cx, cy + R + as * 1.25, a * 0.95, {
      size: as, color: C.verm, weight: 700, maxWidth: leftW * 0.96
    });

    /* --- 右（または下）：周の長さ（∞）と囲む面積（一定に収束）の対比 --- */
    var rx0 = narrow ? box.x0 + w * 0.04 : box.x0 + w * 0.52;
    var rw = narrow ? w * 0.92 : w * 0.46;
    var ry1 = narrow ? box.y0 + h * 0.68 : box.y0 + h * 0.30;
    var ry2 = narrow ? box.y0 + h * 0.85 : box.y0 + h * 0.64;

    /* 上段：線の長さ */
    lmNote('周の長さ：1回ごとに 4/3 倍 → 無限に伸びる', rx0, ry1, a, {
      size: narrow ? as : num, align: 'left', color: C.verm, weight: 700, maxWidth: rw
    });
    var lenBarW = rw * clamp(0.28 + 0.68 * prog, 0.2, 0.96);
    lmBar(rx0, ry1 + as * 1.1, lenBarW, Math.max(10, as * 1.25), 'rgba(217,78,65,0.24)', a);
    lmPoly([[rx0, ry1 + as * 1.1], [rx0 + lenBarW, ry1 + as * 1.1],
      [rx0 + lenBarW, ry1 + as * 1.1 + Math.max(10, as * 1.25)], [rx0, ry1 + as * 1.1 + Math.max(10, as * 1.25)]],
      a * 0.9, { color: C.verm, width: 1.3, seed: 306, jitter: 0.1 });
    lmNote('段階 ' + kNow + '：長さ ' + Math.pow(4 / 3, kNow).toFixed(2) + ' 倍 → ∞',
      rx0, ry1 + as * 3.3, a * 0.92, { size: as, align: 'left', color: C.ink, maxWidth: rw });

    /* 下段：囲む面積 */
    lmNote('囲む面積：外の円より小さい一定の数に収まる', rx0, ry2, a, {
      size: narrow ? as : num, align: 'left', color: C.indigo, weight: 700, maxWidth: rw
    });
    var capW = rw * 0.78;
    var areaFrac = 0.52 + 0.30 * (1 - Math.pow(4 / 9, prog * 3.5));
    var areaBarW = capW * areaFrac;
    lmBar(rx0, ry2 + as * 1.1, areaBarW, Math.max(10, as * 1.25), 'rgba(43,91,132,0.22)', a);
    lmPoly([[rx0, ry2 + as * 1.1], [rx0 + areaBarW, ry2 + as * 1.1],
      [rx0 + areaBarW, ry2 + as * 1.1 + Math.max(10, as * 1.25)], [rx0, ry2 + as * 1.1 + Math.max(10, as * 1.25)]],
      a * 0.9, { color: C.indigo, width: 1.3, seed: 307, jitter: 0.1 });
    /* 外接円の面積ライン（絶対に超えない天井） */
    lmDash(rx0 + capW, ry2 + as * 0.8, rx0 + capW, ry2 + as * 2.8, C.verm, a * 0.85, { dash: [4, 3] });
    lmNote('外の円の壁', rx0 + capW + 4, ry2 + as * 1.75, a * 0.9, {
      size: as, align: 'left', color: C.verm, maxWidth: rw * 0.3
    });
    lmNote('増え方がどんどん小さくなり、一定の数で止まる',
      rx0, ry2 + as * 3.3, a * 0.92, { size: as, align: 'left', color: C.ink, maxWidth: rw });
  }

  /* ================================================================== */
  /* Scene 5：自然の定数 e と、微分・積分の土台                            */
  /* ================================================================== */
  function lmEuler(n) { return Math.pow(1 + 1 / n, n); }

  /* --- 5-1：連続複利とネイピア数（元本1円・年利100%の段階図解） --------- */
  function lmDrawEuler(a) {
    var f = fx(), box = lmBox(), as = lmAxisFs(), num = lmNumFs();
    var w = box.x1 - box.x0, h = box.y1 - box.y0;
    var narrow = lmNarrow();
    var g = {
      x0: box.x0 + w * 0.16, x1: box.x1 - w * 0.05,
      yt: box.y0 + h * 0.24, yb: box.y1 - Math.max(26, h * 0.18)
    };
    var lo = 1.85, hi = 2.82;
    var Y = function (v) { return g.yb - ((v - lo) / (hi - lo)) * (g.yb - g.yt); };
    var ns = [1, 2, 12, 365];
    var labels = narrow ? ['年1回', '半年ごと', '毎月', '毎日'] : ['年1回(100%)', '半年ごと(50%×2)', '毎月(12回)', '毎日(365回)'];
    var i;

    lmTop2(a, '元本1円・年利100%の利息を細かく分けると？', '1円・年利100%を細かく分ける',
      '年1回なら 2円 ／ 半年ごとに 50%×2 なら 1.5×1.5 = 2.25円');

    lmPoly([[g.x0, g.yb], [g.x1, g.yb]], a * 0.85, { width: Math.max(1.1, 1.3 * f), seed: 311 });
    lmPoly([[g.x0, g.yb], [g.x0, g.yt]], a * 0.85, { width: Math.max(1.1, 1.3 * f), seed: 312 });
    lmNote('2.0円', g.x0 - as * 0.5, Y(2.0), a * 0.85, { size: as, align: 'right', maxWidth: Math.max(56, as * 3.1) });
    lmNote('2.5円', g.x0 - as * 0.5, Y(2.5), a * 0.85, { size: as, align: 'right', maxWidth: Math.max(56, as * 3.1) });

    lmDash(g.x0, Y(LM_E), g.x1, Y(LM_E), C.verm, a * 0.9, { dash: [6, 5] });
    if (narrow) {
      lmNote('ネイピア数 e ≒ 2.718円', g.x0 + as * 0.3, Y(LM_E) - as * 1.15, a,
        { size: as, color: C.verm, weight: 700, align: 'left', maxWidth: w * 0.7 });
    } else {
      lmNote('上限：ネイピア数 e ≒ 2.718円', g.x0 + as * 0.5, Y(LM_E) - as * 1.15, a, {
        size: num, color: C.verm, weight: 700, align: 'left', maxWidth: w * 0.65
      });
    }

    var bw = (g.x1 - g.x0) / (ns.length + 0.6);
    for (i = 0; i < ns.length; i++) {
      var p = clamp((S.lm5Euler - i) / 1, 0, 1);
      var v = lmEuler(ns[i]);
      var bx = g.x0 + bw * (i + 0.8);
      var bh = (Y(lo) - Y(v)) * easeOutCubic(p);
      var base = Y(lo);
      if (p > 0.01) {
        ctx.save();
        ctx.globalAlpha = a;
        ctx.fillStyle = i === 3 ? 'rgba(217,78,65,0.20)' : 'rgba(43,91,132,0.18)';
        ctx.fillRect(bx - bw * 0.28, base - bh, bw * 0.56, bh);
        ctx.strokeStyle = i === 3 ? C.verm : C.indigo;
        ctx.lineWidth = Math.max(1, 1.2 * f);
        ctx.strokeRect(bx - bw * 0.28, base - bh, bw * 0.56, bh);
        ctx.restore();
        var vStr = i === 0 ? '2.00円' : (i === 1 ? '2.25円' : v.toFixed(2) + '円');
        text(vStr, bx, Math.max(g.yt - as * 0.2, base - bh - num * 1.0), {
          size: Math.min(num, Math.max(as, bw * 0.34)), weight: 700, alpha: a * p,
          color: i === 3 ? C.verm : C.ink, maxWidth: bw * 1.2
        });
      }
      lmNote(labels[i], bx, g.yb + as * 1.5, a, { size: as, maxWidth: bw * 1.15 });
    }

    var ea = S.lm5EDef;
    if (ea > 0.01) {
      text(narrow ? '毎秒でも無限にならず、2.718 に落ち着く' : '毎秒・一瞬と限りなく細かくしても無限にはならず、約 2.718 に落ち着く',
        box.x0 + w / 2, box.y1 - h * 0.015, {
          size: narrow ? as : num, weight: 700, alpha: a * ea,
          color: C.verm, maxWidth: w * 0.96
        });
    }
  }

  /* --- 5-2：0.999… は 1（スキマが 0 に縮まる極限で直感理解） ----------- */
  function lmDrawDecimal(a) {
    var f = fx(), box = lmBox(), as = lmAxisFs(), num = lmNumFs();
    var w = box.x1 - box.x0, h = box.y1 - box.y0;
    var narrow = lmNarrow();
    var x0 = box.x0 + w * 0.06, x1 = box.x1 - w * 0.06;
    var yLine = box.y0 + h * (narrow ? 0.30 : 0.34);
    var lo = 0.885, hi = 1.015;
    var X = function (v) { return x0 + ((v - lo) / (hi - lo)) * (x1 - x0); };
    var i;

    lmTop2(a, '0.999… は、実はきっかり 1', '0.999… は 1',
      '9を足し続けると、1とのスキマが限りなく 0 に縮まる');

    lmPoly([[x0, yLine], [x1, yLine]], a * 0.85, { width: Math.max(1.2, 1.5 * f), seed: 321 });
    var ticks = [0.9, 0.95, 1.0];
    for (i = 0; i < ticks.length; i++) {
      lmPoly([[X(ticks[i]), yLine], [X(ticks[i]), yLine + as * 0.42]], a * 0.5,
        { width: 1, seed: 323 + i, jitter: 0 });
      lmNote(ticks[i] === 1 ? '1' : String(ticks[i]), X(ticks[i]), yLine + as * 1.35, a * 0.85,
        { size: as, maxWidth: Math.max(42, as * 2.3) });
    }

    /* 0.9 → 0.99 → 0.999 → 1 の点 */
    var steps = [0.9, 0.99, 0.999, 1];
    var sLabs = ['0.9', '0.99', '0.999', '1'];
    for (i = 0; i < steps.length; i++) {
      var on = clamp(S.lm5Dec - i, 0, 1);
      if (on <= 0.01) continue;
      var px = X(steps[i]);
      var py = yLine - as * (i === 3 ? 2.9 : (i % 2 === 0 ? 1.0 : 2.0));
      lmDash(px, yLine, px, py, i === 3 ? C.verm : C.ink, a * on * 0.5, { dash: [3, 3] });
      lmDot(px, yLine, Math.max(2.4, 3.3 * f), i === 3 ? C.verm : C.indigo, a * on);
      lmNote(sLabs[i], px + (i === 3 ? as * 0.25 : -as * 0.25), py - as * 0.7, a * on, {
        size: Math.min(num, Math.max(as, w * 0.055)), color: i === 3 ? C.verm : C.ink,
        weight: 700, maxWidth: 64, family: MATH_FONT, align: i === 3 ? 'left' : 'right'
      });
    }

    /* 数直線上に赤い両矢印で「1とのスキマ縮小」を強調 */
    var gapIdx = clamp(Math.floor(S.lm5Dec) - 1, 0, 2);
    if (S.lm5Dec >= 0.4) {
      var gxA = X(steps[gapIdx]), gxB = X(1);
      var gyArr = yLine + as * 2.55;
      var gapLabel = ['スキマ 1/10 (0.1)', 'スキマ 1/100 (0.01)', 'スキマ 1/1000 → 0'][gapIdx];
      var gAlp = a * clamp((S.lm5Dec - 0.4) / 0.5, 0, 1);
      if (gxB - gxA > 14) {
        lineWithArrow((gxA + gxB) / 2, gyArr, gxA, gyArr, C.verm, Math.max(1.4, 1.8 * f), gAlp);
        lineWithArrow((gxA + gxB) / 2, gyArr, gxB, gyArr, C.verm, Math.max(1.4, 1.8 * f), gAlp);
      } else {
        lmPoly([[gxA, gyArr], [gxB, gyArr]], gAlp, { color: C.verm, width: Math.max(1.6, 2.0 * f), seed: 329 });
      }
      lmDash(gxA, yLine + 2, gxA, gyArr + 2, C.verm, gAlp * 0.5, { dash: [2, 3] });
      lmDash(gxB, yLine + 2, gxB, gyArr + 2, C.verm, gAlp * 0.5, { dash: [2, 3] });
      lmNote(gapLabel, Math.min(gxB - as * 0.5, (gxA + gxB) / 2), gyArr + as * 1.15, gAlp, {
        size: as, color: C.verm, weight: 700, align: (gxB - gxA < 80) ? 'right' : 'center', maxWidth: w * 0.65
      });
    }

    /* 極限の考え方（スキマが 0.1 → 0.01 → 0.001 → 0 へ縮まる） */
    var lines = narrow
      ? ['0.9 + 0.09 + 0.009 + …', '1とのスキマ：0.1 → 0.01 → 0.001 → 0', 'スキマが 0 になる → 行き先はきっかり 1']
      : ['0.9 + 0.09 + 0.009 + … と 9 をどこまでも足し続ける', '1 とのスキマ： 0.1 → 0.01 → 0.001 → 限りなく 0', 'スキマが 0 に縮まるので、行き先はきっかり 1'];
    var top = yLine + (narrow ? h * 0.30 : h * 0.30);
    var lh = Math.min(num * 2.1, (box.y1 - top) / 3);
    for (i = 0; i < lines.length; i++) {
      var ea = clamp(S.lm5Eq - i, 0, 1);
      if (ea <= 0.01) continue;
      text(lines[i], box.x0 + w / 2, top + lh * i, {
        size: i === 2 ? Math.min(num * 1.05, Math.max(as, w * 0.055)) : Math.min(num, Math.max(as, w * 0.05)),
        weight: 700, alpha: a * ea, color: i === 2 ? C.verm : C.ink,
        maxWidth: w * 0.96
      });
    }
  }

  /* --- 5-3：微分と積分の土台（日本語主役でスッキリ整理） --------------- */
  function lm5CurvePts(g, xa, xb, n) {
    var out = [];
    for (var i = 0; i <= n; i++) {
      var u = xa + (xb - xa) * (i / n);
      out.push([g.X(u), g.Y(u * u)]);
    }
    return out;
  }

  function lmDrawCalc(a) {
    var f = fx(), box = lmBox(), as = lmAxisFs(), num = lmNumFs();
    var w = box.x1 - box.x0, h = box.y1 - box.y0;
    var narrow = lmNarrow();
    var p = easeInOutCubic(S.lm5Calc);
    var dx = lerp(0.45, 0.02, p);
    var thirds = narrow ? 0 : w * 0.13;
    var panelW = narrow ? w : (w - thirds * 2) / 2;
    var panelH = narrow ? (h - 8) / 2 : h;
    var i;

    lmTop2(a, 'どちらも「限りなく 0 に近づける」極限が土台', 'どちらも極限が土台',
      '');

    for (i = 0; i < 2; i++) {
      var px = narrow ? box.x0 : box.x0 + i * (panelW + thirds * 2);
      var py = narrow ? box.y0 + i * (panelH + 8) : box.y0;
      var g = {
        x0: px + as * 0.9, x1: px + panelW - as * 0.3,
        yt: py + panelH * 0.22, yb: py + panelH - panelH * 0.14,
        X: function (u) { return this.x0 + (u / 1.05) * (this.x1 - this.x0); },
        Y: function (v) { return this.yb - (v / 1.15) * (this.yb - this.yt); }
      };

      lmNote(i === 0 ? '微分：2点を近づけて一瞬の傾きを読む' : '積分：細い長方形を無限に増やす',
        (g.x0 + g.x1) / 2, py + panelH * 0.07, a,
        { size: as, weight: 700, color: i === 0 ? C.indigo : C.verm, maxWidth: panelW });

      lmPoly([[g.x0, g.yb], [g.x1, g.yb]], a * 0.75, { width: Math.max(1, 1.2 * f), seed: 331 + i });
      lmPoly([[g.x0, g.yb], [g.x0, g.yt]], a * 0.75, { width: Math.max(1, 1.2 * f), seed: 333 + i });
      lmPoly(lm5CurvePts(g, 0, 1, 40), a * 0.95, { color: C.ink, width: Math.max(1.5, 1.8 * f), seed: 335 + i });

      if (i === 0) {
        var xP = 0.72, yP = xP * xP;
        var xQ = Math.max(0.02, xP - dx), yQ = xQ * xQ;
        /* 2点を結ぶ線 */
        lmPoly([[g.X(xQ), g.Y(yQ)], [g.X(xP), g.Y(yP)]], a * 0.95,
          { color: C.verm, width: Math.max(1.4, 1.7 * f), seed: 337 });
        /* 接線（傾き 2*0.72 = 1.44） */
        var ta = clamp((p - 0.55) / 0.45, 0, 1);
        if (ta > 0.01) {
          var sx1 = Math.max(xP - 0.34, 0.06), sx2 = Math.min(1.02, xP + 0.30);
          lmPoly([[g.X(sx1), g.Y(yP + 1.44 * (sx1 - xP))], [g.X(sx2), g.Y(yP + 1.44 * (sx2 - xP))]],
            a * ta, { color: C.indigo, width: Math.max(1.4, 1.7 * f), seed: 339, dash: [5, 4] });
        }
        lmDot(g.X(xP), g.Y(yP), Math.max(2.2, 2.9 * f), C.indigo, a);
        lmDot(g.X(xQ), g.Y(yQ), Math.max(2, 2.6 * f), C.verm, a);
        lmNote('2点の間隔 → 0', g.x1, g.yt - as * 0.35, a * 0.92,
          { size: as, color: C.verm, align: 'right', weight: 700, maxWidth: panelW * 0.7 });
      } else {
        var n = Math.max(2, Math.round(lerp(2, 20, p)));
        var i2;
        for (i2 = 0; i2 < n; i2++) {
          var ua = i2 / n, ub = (i2 + 1) / n;
          var hVal = ub * ub;
          var bx = g.X(ua), bw2 = g.X(ub) - g.X(ua);
          var by = g.Y(hVal);
          lmBar(bx, by, Math.max(0.6, bw2 - 0.6), g.yb - by, 'rgba(217,78,65,0.16)', a);
          lmPoly([[bx, g.yb], [bx, by], [bx + bw2, by], [bx + bw2, g.yb]], a * 0.45,
            { width: 1, seed: 341 + i2, jitter: 0 });
        }
        lmNote('長方形の幅 → 0', g.x1, g.yt - as * 0.35, a * 0.92,
          { size: as, color: C.verm, align: 'right', weight: 700, maxWidth: panelW * 0.7 });
      }
    }

    if (!narrow) {
      var cx = box.x0 + panelW + thirds;
      var cy = (box.y0 + box.y1) / 2;
      text('極限', cx, cy - as * 0.5, {
        size: Math.min(num * 1.45, lmHeadFs() * 1.3), weight: 700, alpha: a, color: C.verm
      });
      lmNote('幅を限りなく 0 へ', cx, cy + as * 1.6, a * 0.9, { size: as, color: C.ink, maxWidth: thirds * 2.0 });
      lineWithArrow(cx - thirds * 0.62, cy, box.x0 + panelW - as * 0.2, cy, C.light,
        Math.max(1, 1.2 * f), a * 0.65);
      lineWithArrow(cx + thirds * 0.62, cy, box.x0 + panelW + thirds * 2 + as * 0.1, cy, C.light,
        Math.max(1, 1.2 * f), a * 0.65);
    } else {
      lmNote('どちらも「限りなく 0 へ」＝極限が土台', box.x0 + w / 2, box.y1 - as * 0.15, a,
        { size: as, color: C.verm, weight: 700, maxWidth: w * 0.96 });
    }
  }

  /* ================================================================== */
  /* Scene 6：無限の先を読み解く（汎用エンジン＋独自データ）              */
  /* ================================================================== */
  /* 点灯時刻は MP3 の無音区間を実測して同期（voiceAt 0.3s 加算済み） */
  var LM6_RECAP_T = [300, 2680, 4740, 6920, 8560, 10240];
  var LM6_K1_T = [3760, 8460, 12970];
  var LM6_K2_T = [300, 4690];
  var LM6_EX_T = [
    4610, 5630, 6790, 7940, 9050, 10100, 11320, 12470, 13790, 15160, 16520, 17890,
    19410, 21180, 22570, 23730, 24970, 26530, 27950, 29410, 30550, 31950, 33150, 34630
  ];
  var LM6_EX_LABELS = [
    '円周率', '薬の濃度', '連続複利', '定数e', '海岸線', '雪の結晶',
    '血管網', 'CG地形', '通信限界', '回路安定', '制御収束', '音の残響',
    'AI収束', '物理平衡', '終端速度', '熱の平衡', '人口上限', '満充電',
    '確率収束', '数値計算', '振動減衰', '微分定義', '積分定義', '誤差検証'
  ];

  function lm6Text(c, str, x, y, px, weight) {
    c.save();
    c.font = (weight || 700) + ' ' + px + 'px ' + MATH_FONT;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(str, x, y);
    c.restore();
  }

  /* --- recap の6アイコン ---------------------------------------------- */
  function lm6RecapIcon(kind, c, x, y, s) {
    var i, u;
    if (kind === 0) {
      /* 分割された正方形 */
      c.strokeRect(x - s * 0.86, y - s * 0.86, s * 1.72, s * 1.72);
      c.beginPath();
      c.moveTo(x, y - s * 0.86); c.lineTo(x, y + s * 0.86);
      c.moveTo(x, y); c.lineTo(x + s * 0.86, y);
      c.moveTo(x, y + s * 0.43); c.lineTo(x + s * 0.86, y + s * 0.43);
      c.stroke();
    } else if (kind === 1) {
      /* 円と内接多角形 */
      c.beginPath();
      c.arc(x, y, s * 0.92, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      for (i = 0; i <= 6; i++) {
        u = (i / 6) * Math.PI * 2 - Math.PI / 2;
        var px = x + Math.cos(u) * s * 0.92, py = y + Math.sin(u) * s * 0.92;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke();
    } else if (kind === 2) {
      /* カプセル（回転は中心を軸にする） */
      c.save();
      c.translate(x, y);
      c.rotate(-0.7);
      c.beginPath();
      c.rect(-s * 0.80, -s * 0.30, s * 1.60, s * 0.60);
      c.stroke();
      c.beginPath();
      c.moveTo(0, -s * 0.30); c.lineTo(0, s * 0.30);
      c.stroke();
      c.restore();
    } else if (kind === 3) {
      /* 雪の結晶 */
      for (i = 0; i < 6; i++) {
        u = i / 6 * Math.PI * 2;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + Math.cos(u) * s * 0.92, y + Math.sin(u) * s * 0.92);
        c.moveTo(x + Math.cos(u) * s * 0.52, y + Math.sin(u) * s * 0.52);
        c.lineTo(x + Math.cos(u + 0.5) * s * 0.70, y + Math.sin(u + 0.5) * s * 0.70);
        c.stroke();
      }
    } else if (kind === 4) {
      /* e */
      lm6Text(c, 'e', x, y, s * 1.55, 700);
    } else {
      /* lim */
      lm6Text(c, 'lim', x, y - s * 0.10, s * 0.80, 700);
      c.beginPath();
      c.moveTo(x - s * 0.86, y + s * 0.62);
      c.lineTo(x + s * 0.86, y + s * 0.62);
      c.stroke();
    }
  }

  /* --- 型カードの5アイコン -------------------------------------------- */
  function lm6TypeGlyph(kind, c, x, y, s) {
    var i, u;
    if (kind === 0) {
      /* 破線の天井へ近づく曲線 */
      c.setLineDash([s * 0.20, s * 0.16]);
      c.beginPath();
      c.moveTo(x - s * 0.92, y - s * 0.62);
      c.lineTo(x + s * 0.92, y - s * 0.62);
      c.stroke();
      c.setLineDash([]);
      c.beginPath();
      c.moveTo(x - s * 0.92, y + s * 0.78);
      c.quadraticCurveTo(x + s * 0.10, y + s * 0.52, x + s * 0.92, y - s * 0.42);
      c.stroke();
    } else if (kind === 1) {
      /* 円と内接多角形 */
      c.beginPath();
      c.arc(x, y, s * 0.88, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      for (i = 0; i <= 8; i++) {
        u = (i / 8) * Math.PI * 2 - Math.PI / 2;
        var px = x + Math.cos(u) * s * 0.88, py = y + Math.sin(u) * s * 0.88;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke();
    } else if (kind === 2) {
      /* 減衰する波 */
      c.beginPath();
      c.moveTo(x - s * 0.92, y);
      for (i = 0; i <= 32; i++) {
        u = i / 32;
        c.lineTo(x - s * 0.92 + u * s * 1.84, y - Math.sin(u * Math.PI * 3.4) * s * 0.68 * (1 - u * 0.82));
      }
      c.stroke();
      c.setLineDash([s * 0.18, s * 0.14]);
      c.beginPath();
      c.moveTo(x - s * 0.92, y);
      c.lineTo(x + s * 0.92, y);
      c.stroke();
      c.setLineDash([]);
    } else if (kind === 3) {
      /* コッホの枝分かれ */
      c.beginPath();
      c.moveTo(x - s * 0.92, y + s * 0.70);
      c.lineTo(x - s * 0.30, y + s * 0.70);
      c.lineTo(x - s * 0.30, y + s * 0.10);
      c.lineTo(x + s * 0.10, y + s * 0.10);
      c.lineTo(x + s * 0.10, y - s * 0.50);
      c.lineTo(x + s * 0.62, y - s * 0.50);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.30, y + s * 0.70);
      c.lineTo(x + s * 0.10, y + s * 0.30);
      c.moveTo(x + s * 0.10, y + s * 0.10);
      c.lineTo(x + s * 0.62, y - s * 0.16);
      c.stroke();
    } else {
      /* lim と左右の矢印 */
      lm6Text(c, 'lim', x, y - s * 0.32, s * 0.86, 700);
      c.beginPath();
      c.moveTo(x - s * 0.86, y + s * 0.56);
      c.lineTo(x + s * 0.86, y + s * 0.56);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.86, y + s * 0.56);
      c.lineTo(x - s * 0.62, y + s * 0.34);
      c.moveTo(x - s * 0.86, y + s * 0.56);
      c.lineTo(x + s * 0.86, y + s * 0.56);
      c.lineTo(x + s * 0.62, y + s * 0.78);
      c.stroke();
    }
  }

  /* --- 24事例のアイコン ------------------------------------------------ */
  function lm6ExGlyph(k, c, x, y, s) {
    var i, u, px, py;
    if (k === 0) {                       /* 円周率：円と直径 */
      c.beginPath(); c.arc(x, y, s * 0.82, 0, Math.PI * 2); c.stroke();
      c.beginPath(); c.moveTo(x - s * 0.82, y); c.lineTo(x + s * 0.82, y); c.stroke();
    } else if (k === 1) {                /* 薬の濃度：カプセル */
      c.save(); c.translate(x, y); c.rotate(-0.7);
      c.beginPath(); c.rect(-s * 0.80, -s * 0.26, s * 1.60, s * 0.52); c.stroke();
      c.beginPath(); c.moveTo(0, -s * 0.26); c.lineTo(0, s * 0.26); c.stroke();
      c.restore();
    } else if (k === 2) {                /* 連続複利：硬貨の山 */
      for (i = 0; i < 3; i++) {
        c.beginPath();
        c.ellipse(x, y + s * 0.52 - i * s * 0.42, s * 0.62, s * 0.20, 0, 0, Math.PI * 2);
        c.stroke();
      }
    } else if (k === 3) {                /* 定数e */
      lm6Text(c, 'e', x, y, s * 1.45, 700);
    } else if (k === 4) {                /* 海岸線 */
      c.beginPath();
      c.moveTo(x - s * 0.92, y + s * 0.10);
      for (i = 1; i <= 8; i++) {
        c.lineTo(x - s * 0.92 + (i / 8) * s * 1.84, y + (i % 2 ? -s * 0.26 : s * 0.22));
      }
      c.stroke();
    } else if (k === 5) {                /* 雪の結晶 */
      for (i = 0; i < 6; i++) {
        u = i / 6 * Math.PI * 2;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + Math.cos(u) * s * 0.86, y + Math.sin(u) * s * 0.86);
        c.stroke();
      }
    } else if (k === 6) {                /* 血管網 */
      c.beginPath(); c.moveTo(x, y + s * 0.92); c.lineTo(x, y - s * 0.20); c.stroke();
      for (i = 0; i < 3; i++) {
        c.beginPath();
        c.moveTo(x, y - s * 0.20);
        c.lineTo(x + (i - 1) * s * 0.80, y - s * 0.90);
        c.stroke();
      }
    } else if (k === 7) {                /* CG地形：山と格子 */
      c.beginPath();
      c.moveTo(x - s * 0.92, y + s * 0.66); c.lineTo(x - s * 0.30, y - s * 0.28);
      c.lineTo(x + s * 0.06, y + s * 0.20); c.lineTo(x + s * 0.42, y - s * 0.44);
      c.lineTo(x + s * 0.92, y + s * 0.66);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.92, y + s * 0.20); c.lineTo(x + s * 0.92, y + s * 0.20);
      c.stroke();
    } else if (k === 8) {                /* 通信限界：電波 */
      c.beginPath(); c.arc(x, y + s * 0.50, Math.max(1.2, s * 0.12), 0, Math.PI * 2); c.fill();
      for (i = 1; i <= 3; i++) {
        c.beginPath();
        c.arc(x, y + s * 0.50, s * 0.26 * i, Math.PI * 1.20, Math.PI * 1.80);
        c.stroke();
      }
    } else if (k === 9) {                /* 回路安定：枠と波 */
      c.beginPath(); c.rect(x - s * 0.88, y - s * 0.60, s * 1.76, s * 1.20); c.stroke();
      c.beginPath();
      for (i = 0; i <= 12; i++) {
        u = i / 12;
        c.lineTo(x - s * 0.72 + u * s * 1.44, y - Math.sin(u * Math.PI * 2) * s * 0.28);
      }
      c.stroke();
    } else if (k === 10) {               /* 制御収束：減衰波 */
      c.beginPath();
      for (i = 0; i <= 24; i++) {
        u = i / 24;
        c.lineTo(x - s * 0.88 + u * s * 1.76, y - Math.sin(u * Math.PI * 3) * s * 0.60 * (1 - u * 0.8));
      }
      c.stroke();
    } else if (k === 11) {               /* 音の残響：同心の弧 */
      for (i = 1; i <= 3; i++) {
        c.beginPath();
        c.arc(x - s * 0.70, y, s * 0.30 * i, -Math.PI * 0.45, Math.PI * 0.45);
        c.stroke();
      }
      c.beginPath(); c.arc(x - s * 0.70, y, Math.max(1, s * 0.09), 0, Math.PI * 2); c.fill();
    } else if (k === 12) {               /* AI収束：点が一点へ */
      c.beginPath();
      c.arc(x + s * 0.50, y, Math.max(1.4, s * 0.14), 0, Math.PI * 2);
      c.stroke();
      for (i = 0; i < 4; i++) {
        u = -0.7 + i * 0.46;
        c.beginPath();
        c.moveTo(x - s * 0.88, y + u * s * 0.80);
        c.lineTo(x + s * 0.34, y);
        c.stroke();
      }
    } else if (k === 13) {               /* 物理平衡：天秤 */
      c.beginPath(); c.moveTo(x, y - s * 0.80); c.lineTo(x, y + s * 0.70); c.stroke();
      c.beginPath(); c.moveTo(x - s * 0.82, y - s * 0.44); c.lineTo(x + s * 0.82, y - s * 0.44); c.stroke();
      c.beginPath();
      c.arc(x - s * 0.82, y - s * 0.20, s * 0.24, 0, Math.PI); c.stroke();
      c.beginPath();
      c.arc(x + s * 0.82, y - s * 0.20, s * 0.24, 0, Math.PI); c.stroke();
    } else if (k === 14) {               /* 終端速度：落下と曲線 */
      c.beginPath(); c.arc(x - s * 0.38, y - s * 0.56, Math.max(1.4, s * 0.15), 0, Math.PI * 2); c.stroke();
      c.beginPath(); c.moveTo(x - s * 0.38, y - s * 0.34); c.lineTo(x - s * 0.38, y - s * 0.02); c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.10, y + s * 0.72);
      c.quadraticCurveTo(x + s * 0.32, y + s * 0.10, x + s * 0.90, y - s * 0.18);
      c.stroke();
    } else if (k === 15) {               /* 熱の平衡：2本の温度計 */
      for (i = 0; i < 2; i++) {
        var bx = x + (i === 0 ? -s * 0.36 : s * 0.36);
        c.beginPath(); c.rect(bx - s * 0.14, y - s * 0.82, s * 0.28, s * 1.30); c.stroke();
        c.beginPath();
        c.arc(bx, y + s * 0.62, s * 0.24, 0, Math.PI * 2);
        c.stroke();
      }
    } else if (k === 16) {               /* 人口上限：S字カーブ */
      c.beginPath(); c.moveTo(x - s * 0.90, y + s * 0.70); c.lineTo(x + s * 0.90, y + s * 0.70);
      c.moveTo(x - s * 0.90, y + s * 0.70); c.lineTo(x - s * 0.90, y - s * 0.70); c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.84, y + s * 0.62);
      c.bezierCurveTo(x - s * 0.24, y + s * 0.56, x - s * 0.10, y - s * 0.56, x + s * 0.84, y - s * 0.58);
      c.stroke();
    } else if (k === 17) {               /* 満充電：電池 */
      c.beginPath(); c.rect(x - s * 0.86, y - s * 0.48, s * 1.56, s * 0.96); c.stroke();
      c.beginPath(); c.rect(x + s * 0.70, y - s * 0.20, s * 0.16, s * 0.40); c.stroke();
      for (i = 0; i < 3; i++) {
        c.beginPath();
        c.moveTo(x - s * 0.62 + i * s * 0.42, y - s * 0.28);
        c.lineTo(x - s * 0.62 + i * s * 0.42, y + s * 0.28);
        c.stroke();
      }
    } else if (k === 18) {               /* 確率収束：サイコロ */
      c.beginPath(); c.rect(x - s * 0.74, y - s * 0.74, s * 1.48, s * 1.48); c.stroke();
      for (i = 0; i < 3; i++) {
        c.beginPath();
        c.arc(x, y + (i - 1) * s * 0.44, Math.max(1.2, s * 0.11), 0, Math.PI * 2);
        c.fill();
      }
    } else if (k === 19) {               /* 数値計算：電卓格子 */
      c.beginPath(); c.rect(x - s * 0.74, y - s * 0.82, s * 1.48, s * 1.64); c.stroke();
      c.beginPath(); c.rect(x - s * 0.56, y - s * 0.62, s * 1.12, s * 0.34); c.stroke();
      for (i = 0; i < 3; i++) {
        for (var j = 0; j < 3; j++) {
          c.beginPath();
          c.rect(x - s * 0.56 + j * s * 0.40, y - s * 0.10 + i * s * 0.30, s * 0.24, s * 0.20);
          c.stroke();
        }
      }
    } else if (k === 20) {               /* 振動減衰：ばね */
      c.beginPath();
      c.moveTo(x - s * 0.90, y);
      for (i = 0; i <= 24; i++) {
        u = i / 24;
        c.lineTo(x - s * 0.90 + u * s * 1.80, y + Math.sin(u * Math.PI * 4) * s * 0.46 * (1 - u * 0.72));
      }
      c.stroke();
    } else if (k === 21) {               /* 微分定義：接線 */
      c.beginPath(); c.moveTo(x - s * 0.88, y + s * 0.70); c.lineTo(x + s * 0.88, y + s * 0.70);
      c.moveTo(x - s * 0.88, y + s * 0.70); c.lineTo(x - s * 0.88, y - s * 0.70); c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.80, y + s * 0.60);
      c.quadraticCurveTo(x, y - s * 1.10, x + s * 0.86, y + s * 0.20);
      c.stroke();
      c.beginPath(); c.moveTo(x - s * 0.50, y + s * 0.55); c.lineTo(x + s * 0.72, y - s * 0.40); c.stroke();
    } else if (k === 22) {               /* 積分定義：短冊 */
      c.beginPath();
      for (i = 0; i < 4; i++) {
        var hh = s * (0.22 + i * 0.20);
        c.rect(x - s * 0.88 + i * s * 0.44, y + s * 0.62 - hh, s * 0.40, hh);
      }
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.90, y + s * 0.66); c.lineTo(x + s * 0.90, y + s * 0.66); c.stroke();
    } else {                             /* 誤差検証：的に近づく点 */
      for (i = 3; i >= 1; i--) {
        c.beginPath();
        c.arc(x, y, s * 0.28 * i, 0, Math.PI * 2);
        c.stroke();
      }
      c.beginPath(); c.arc(x, y, Math.max(1.4, s * 0.10), 0, Math.PI * 2); c.fill();
      c.beginPath(); c.moveTo(x + s * 0.52, y - s * 0.52); c.lineTo(x + s * 0.86, y - s * 0.86); c.stroke();
    }
  }

  /* --- 結び：曲線が朱の漸近線へ寄り添う -------------------------------- */
  function lm6DrawClose(c, w, h, a, st) {
    if (a <= 0.01) return;
    var f = fx();
    var narrow = w < 620;
    var as = lmAxisFs(); /* 共通フォント基準（fsAxis）で統一する */
    var tan = clamp(st ? (st.tan || 0) : 0, 0, 1);
    var g = {
      x0: w * (narrow ? 0.10 : 0.12), x1: w * (narrow ? 0.90 : 0.84),
      yb: h * (narrow ? 0.72 : 0.70), yt: h * (narrow ? 0.34 : 0.30)
    };
    var i, pts = [];
    var N = 48;

    text(narrow ? '限りなく近づく先が、答え' : '限りなく近づく先が、答えになる',
      w / 2, Math.max(14, h * 0.10), {
        size: lmHeadFs(), weight: 700, alpha: a * 0.9, maxWidth: w * 0.92
      });

    /* 漸近線（極限値） */
    lmDash(g.x0, g.yt, w * 0.95, g.yt, C.verm, a * 0.85 * Math.min(1, tan * 3), { dash: [6, 5] });
    text('極限値', w * 0.95 - 6, g.yt - as * 1.2, {
      size: as, color: C.verm, alpha: a * Math.min(1, tan * 3), align: 'right', maxWidth: w * 0.3
    });

    /* 曲線：右へ行くほど漸近線へ寄る */
    for (i = 0; i <= N; i++) {
      var u = i / N;
      if (u > tan) break;
      var px = lerp(g.x0, g.x1, u);
      var frac = (1 - Math.exp(-3.8 * u)) / (1 - Math.exp(-3.8));
      var py = g.yb - (g.yb - g.yt) * frac * 0.96;
      pts.push([px, py]);
    }
    if (pts.length >= 2) {
      lmPoly(pts, a, { color: C.ink, width: Math.max(1.7, 2.1 * f), seed: 401 });
      var e2 = pts[pts.length - 1];
      lmDot(e2[0], e2[1], Math.max(2.4, 3.2 * f), C.verm, a);
    }
    /* 軸 */
    lmPoly([[g.x0, g.yb], [w * 0.95, g.yb]], a * 0.55, { width: Math.max(1, 1.2 * f), seed: 403 });
    lmPoly([[g.x0, g.yb], [g.x0, g.yt - h * 0.03]], a * 0.55, { width: Math.max(1, 1.2 * f), seed: 404 });

    var la = clamp((tan - 0.75) / 0.25, 0, 1);
    if (la > 0.01) {
      text('x を大きくするほど、限りなく近づく', w / 2, g.yb + as * 2.2, {
        size: as, alpha: a * la, color: C.light, maxWidth: w * 0.92
      });
    }
  }

  var LM6 = {
    heading: '限りなく近づく先を読む場面なら、何でも。',
    headingLines: ['限りなく近づく先を', '読む場面なら、何でも。'],
    kindsTitle: '極限の使い方 5つ',
    recap: [
      { label: '半分ずつ', lines: ['半分', 'ずつ'], draw: function (c, x, y, s) { lm6RecapIcon(0, c, x, y, s); } },
      { label: '円周率', draw: function (c, x, y, s) { lm6RecapIcon(1, c, x, y, s); } },
      { label: '薬の上限', lines: ['薬の', '上限'], draw: function (c, x, y, s) { lm6RecapIcon(2, c, x, y, s); } },
      { label: '雪の結晶', lines: ['雪の', '結晶'], draw: function (c, x, y, s) { lm6RecapIcon(3, c, x, y, s); } },
      { label: 'ネイピア数e', lines: ['ネイピア', '数 e'], draw: function (c, x, y, s) { lm6RecapIcon(4, c, x, y, s); } },
      { label: '微積の土台', lines: ['微積の', '土台'], draw: function (c, x, y, s) { lm6RecapIcon(5, c, x, y, s); } }
    ],
    types: [
      { title: '行き先を知る', sub: '収束・上限', draw: function (c, x, y, s) { lm6TypeGlyph(0, c, x, y, s); } },
      { title: '細かく測る', sub: '円周率・近似', draw: function (c, x, y, s) { lm6TypeGlyph(1, c, x, y, s); } },
      { title: '安定を見極め', sub: '薬・制御', draw: function (c, x, y, s) { lm6TypeGlyph(2, c, x, y, s); } },
      { title: '自然の形', sub: 'フラクタル', draw: function (c, x, y, s) { lm6TypeGlyph(3, c, x, y, s); } },
      { title: '微積の土台', sub: '幅をゼロへ', draw: function (c, x, y, s) { lm6TypeGlyph(4, c, x, y, s); } }
    ],
    examples: [],
    close: lm6DrawClose,
    t: { recap: LM6_RECAP_T, k1: LM6_K1_T, k2: LM6_K2_T, ex: LM6_EX_T }
  };
  (function () {
    for (var i = 0; i < 24; i++) {
      (function (idx) {
        LM6.examples.push({
          label: LM6_EX_LABELS[idx],
          draw: function (c, x, y, s) { lm6ExGlyph(idx, c, x, y, s); }
        });
      }(i));
    }
  }());

  /* ================================================================== */
  /* 各ステップの enter / tick（ms から決定論的に決める）                 */
  /* ================================================================== */
  function lmEnter(n) {
    S.lm1AT = (n === 1) ? 1 : 0;
    S.lm2AT = (n === 2) ? 1 : 0;
    S.lm3AT = (n === 3) ? 1 : 0;
    S.lm4AT = (n === 4) ? 1 : 0;
    S.lm5AT = (n === 5) ? 1 : 0;
    S.lm6AT = (n === 6) ? 1 : 0;
  }

  function lmS1(sub) {
    S.lmSubs[0] = sub;
    S.lm1Rect = 0; S.lm1Sum = 0; S.lm1Pill = 0; S.lm1Div = 0; S.lm1Zeno = 0;
    S.lm1Geo = 0;
  }
  function lmS2(sub) {
    S.lmSubs[1] = sub;
    S.lm2Arch = 0; S.lm2Pi = 0; S.lm2Outer = 0;
  }
  function lmS3(sub) {
    S.lmSubs[2] = sub;
    S.lm3Day = 0; S.lm3Safe = 0;
  }
  function lmS4(sub) {
    S.lmSubs[3] = sub;
    S.lm4K = 0; S.lm4Nat = 0; S.lm4Area = 0;
  }
  function lmS5(sub) {
    S.lmSubs[4] = sub;
    S.lm5Euler = 0; S.lm5EDef = 0; S.lm5Dec = 0; S.lm5Eq = 0; S.lm5Calc = 0;
  }

  /* --- Scene 1 --- */
  /* 実音声同期：p が有効なら設計尺 dur へ写像し、無効なら生 ms へ戻す */
  function lmSyncMs(p, ms, dur) {
    return (p != null && isFinite(p)) ? clamp(p, 0, 1) * dur : ms;
  }

  function lmEnterS1a() { lmEnter(1); lmS1(0); }
  function lmTickS1a(ms) {
    S.lm1Rect = clamp((ms - 600) / 1500, 0, 6);
  }
  function lmEnterS1b() { lmEnter(1); lmS1(1); }
  function lmTickS1b(ms) {
    S.lm1Sum = clamp((ms - 700) / 780, 0, 8);
    S.lm1Pill = clamp((ms - 6400) / 1100, 0, 1);
  }
  function lmEnterS1c() { lmEnter(1); lmS1(2); }
  function lmTickS1c(ms) {
    S.lm1Div = clamp((ms - 500) / 8200, 0, 1);
  }
  function lmEnterS1g() { lmEnter(1); lmS1(4); }
  function lmTickS1g(ms) {
    S.lm1Geo = clamp((ms - 500) / 2100, 0, 4);
  }
  function lmEnterS1d() { lmEnter(1); lmS1(3); }
  function lmTickS1d(ms) {
    S.lm1Zeno = clamp((ms - 400) / 3200, 0, 1) + clamp((ms - 4100) / 2400, 0, 2) + clamp((ms - 7000) / 1400, 0, 1);
  }

  /* --- Scene 2 --- */
  function lmEnterS2a() { lmEnter(2); lmS2(0); }
  function lmTickS2a(ms) {
    S.lm2Arch = clamp((ms - 1200) / 2200, 0, 3);
  }
  function lmEnterS2b() { lmEnter(2); lmS2(1); }
  function lmTickS2b(ms) {
    S.lm2Pi = clamp((ms - 700) / 7600, 0, 1);
  }
  function lmEnterS2c() { lmEnter(2); lmS2(2); }
  function lmTickS2c(ms) {
    S.lm2Outer = clamp((ms - 500) / 7200, 0, 1);
  }
  function lmEnterS2d() { lmEnter(2); lmS2(3); S.lmpN = clamp(Math.round(S.lmpN), 3, 60); }
  function lmTickS2d() { /* スライダーの値だけで決まる */ }

  /* --- Scene 3 --- */
  function lmEnterS3a() { lmEnter(3); lmS3(0); }
  function lmTickS3a(ms) {
    S.lm3Day = clamp((ms - 500) / 1500, 0, 4);
  }
  function lmEnterS3b() { lmEnter(3); lmS3(1); }
  function lmTickS3b(ms) {
    S.lm3Day = clamp((ms - 500) / 520, 0, 14);
  }
  function lmEnterS3c() { lmEnter(3); lmS3(2); S.lm3Day = 14; }
  function lmTickS3c() { S.lm3Day = 14; }
  function lmEnterS3d() { lmEnter(3); lmS3(3); }
  function lmTickS3d(ms) {
    S.lm3Safe = clamp((ms - 500) / 7600, 0, 1);
  }

  /* --- Scene 4 --- */
  function lmEnterS4a() { lmEnter(4); lmS4(0); }
  function lmTickS4a(ms) {
    S.lm4K = clamp((ms - 600) / 2400, 0, 3);
  }
  function lmEnterS4b() { lmEnter(4); lmS4(1); S.lmfK = clamp(Math.round(S.lmfK), 0, 4); }
  function lmTickS4b() { /* スライダーの値だけで決まる */ }
  function lmEnterS4c() { lmEnter(4); lmS4(2); }
  function lmTickS4c(ms) {
    S.lm4Nat = clamp((ms - 3500) / 6500, 0, 1);
  }
  function lmEnterS4d() { lmEnter(4); lmS4(3); }
  function lmTickS4d(ms) {
    S.lm4Area = clamp((ms - 500) / 8500, 0, 1);
  }

  /* --- Scene 5 --- */
  function lmEnterS5a() { lmEnter(5); lmS5(0); }
  function lmTickS5a(ms) {
    S.lm5Euler = clamp((ms - 300) / 2300, 0, 1) + clamp((ms - 3300) / 2300, 0, 1) + clamp((ms - 7100) / 2300, 0, 1) + clamp((ms - 9400) / 2300, 0, 1);
    S.lm5EDef = clamp((ms - 12500) / 1800, 0, 1);
  }
  function lmEnterS5b() { lmEnter(5); lmS5(1); }
  function lmTickS5b(ms) {
    S.lm5Dec = clamp((ms - 400) / 900, 0, 1) + clamp((ms - 1500) / 900, 0, 1) + clamp((ms - 2700) / 900, 0, 1) + clamp((ms - 6000) / 1000, 0, 1);
    S.lm5Eq = clamp((ms - 1200) / 800, 0, 1) + clamp((ms - 4500) / 800, 0, 1) + clamp((ms - 7500) / 900, 0, 1);
  }
  function lmEnterS5c() { lmEnter(5); lmS5(2); }
  function lmTickS5c(ms) {
    S.lm5Calc = clamp((ms - 500) / 9300, 0, 1);
  }

  /* --- Scene 6（汎用エンジン） --- */
  function lm6Enter(step) { lmEnter(6); s6gEnter(LM6, S.lm6, step); }
  function lm6Tick(step, ms) { s6gTick(LM6, S.lm6, step, ms); }

  /* ================================================================== */
  /* 本描画（シーン別）                                                  */
  /* ================================================================== */
  function lmDrawScene1(a) {
    var sub = S.lmSubs[0];
    if (sub === 0) lmDrawHalf(a);
    else if (sub === 1) lmDrawConverge(a);
    else if (sub === 2) lmDrawDiverge(a);
    else if (sub === 4) lmDrawGeometric(a);
    else lmDrawZeno(a);
  }
  function lmDrawScene2(a) {
    var sub = S.lmSubs[1];
    if (sub === 0) lmDrawArch(a);
    else if (sub === 1) lmDrawPi(a);
    else if (sub === 2) lmDrawOuter(a);
    else lmDrawPlay2(a);
  }
  function lmDrawScene3(a) {
    var sub = S.lmSubs[2];
    if (sub === 0) lmDrawMed(a);
    else if (sub === 1) lmDrawLimit(a);
    else if (sub === 2) lmDrawPlay3(a);
    else lmDrawSafe(a);
  }
  function lmDrawScene4(a) {
    var sub = S.lmSubs[3];
    if (sub === 0) lmDrawKoch(a);
    else if (sub === 1) lmDrawPlay4(a);
    else if (sub === 2) lmDrawNat(a);
    else lmDrawArea(a);
  }
  function lmDrawScene5(a) {
    var sub = S.lmSubs[4];
    if (sub === 0) lmDrawEuler(a);
    else if (sub === 1) lmDrawDecimal(a);
    else lmDrawCalc(a);
  }

  function lmDraw() {
    if (S.lm1A > 0.01) lmDrawScene1(S.lm1A);
    if (S.lm2A > 0.01) lmDrawScene2(S.lm2A);
    if (S.lm3A > 0.01) lmDrawScene3(S.lm3A);
    if (S.lm4A > 0.01) lmDrawScene4(S.lm4A);
    if (S.lm5A > 0.01) lmDrawScene5(S.lm5A);
    if (S.lm6A > 0.01) drawScene6Generic(LM6, S.lm6, S.lm6A);
  }

  /* ================================================================== */
  /* 体験（lmp・lmn・lmf）の読み上げ                                     */
  /* ================================================================== */
  function lmPromptText() {
    var k = promptKind();
    if (k === 'lmp') {
      var n = clamp(Math.round(S.lmpN), 3, 60);
      return '辺の数 n = ' + n + ' ／ πの近似 ' + lmPiIn(n).toFixed(3) +
        ' ／ 差 ' + (Math.PI - lmPiIn(n)).toFixed(3);
    }
    if (k === 'lmn') {
      var r = clamp(S.lmnR, 0.2, 0.8);
      return '残存率 ' + Math.round(r * 100) + 'パーセント ／ 上限 ' +
        Math.round(LM3_D / (1 - r)) + 'ミリグラム';
    }
    if (k === 'lmf') {
      var kk = clamp(Math.round(S.lmfK), 0, 4);
      return '段階 k = ' + kk + ' ／ 線分 ' + Math.pow(4, kk) + '本 ／ 長さ ' +
        Math.pow(4 / 3, kk).toFixed(2) + '倍';
    }
    return '';
  }

  /* コアの draw() は未登録の kind で「x = …」を readout に書く。
     外部単元の数値が上書きされないよう、書き換えを監視して戻す。 */
  var lmReadoutLock = false;
  function lmSyncReadout() {
    var want = lmPromptText();
    if (!want || !readoutEl) return;
    if (readoutEl.textContent === want) return;
    lmReadoutLock = true;
    readoutEl.textContent = want;
    lmReadoutLock = false;
  }
  function lmInstallReadoutFix() {
    if (!readoutEl || !window.MutationObserver) return;
    try {
      new window.MutationObserver(function () {
        if (lmReadoutLock) return;
        if (mode !== 'waiting') return;
        lmSyncReadout();
      }).observe(readoutEl, { childList: true, characterData: true, subtree: true });
    } catch (e) { /* 監視できない環境では従来どおり */ }
  }
  lmInstallReadoutFix();

  /* ================================================================== */
  /* ステップ定義（25ステップ）                                          */
  /* ================================================================== */
  var STEPS_LIMIT = [
    /* ---- Scene 1：終わらない足し算の行き先 ---- */
    {
      id: 'lm1-half', scene: 1, dur: 10800, voiceAt: 0.3,
      speech: '正方形の半分を塗ります。残りの半分を塗り、また残りの半分を塗る。これを永遠に続けたら、面積はどこまで増えるでしょう。',
      enter: lmEnterS1a,
      tick: function (p, ms) { lmTickS1a(lmSyncMs(p, ms, 10800)); }
    },
    {
      id: 'lm1-converge', scene: 1, dur: 12100, voiceAt: 0.3,
      speech: '無限に足し続けても、元の枠を超えることはなく、限りなく一に近づきます。このように、ある数に近づく行き先を、極限と呼びます。',
      enter: lmEnterS1b,
      tick: function (p, ms) { lmTickS1b(lmSyncMs(p, ms, 12100)); }
    },
    {
      id: 'lm1-geometric', scene: 1, dur: 10900, voiceAt: 0.3,
      speech: '1たす二分の一、四分の一、八分の一。半分ずつ足していく無限の和は、きっかり2に近づきます。',
      enter: lmEnterS1g,
      tick: function (p, ms) { lmTickS1g(lmSyncMs(p, ms, 10900)); }
    },
    {
      id: 'lm1-diverge', scene: 1, dur: 10000, voiceAt: 0.3,
      speech: '逆に、毎回0.5ずつ同じ数を足し続けると、上限なく大きくなり続けます。これを発散と呼びます。近づくのか、あふれ出すのかを見極めるのが、極限の役割です。',
      enter: lmEnterS1c,
      tick: function (p, ms) { lmTickS1c(lmSyncMs(p, ms, 10000)); }
    },
    {
      id: 'lm1-zeno', scene: 1, dur: 9100, voiceAt: 0.3,
      speech: '足の速いアキレスが先を歩く亀を追いかけても、亀のいた場所に着くころには亀も少し先へ進むため、『永遠に追いつけないのでは』という昔の謎があります。でもアキレスが亀の2倍の速さなら、進む距離はさっきと同じ1たす二分の一、四分の一となり、無限に区切っても合計は2。つまり距離2の地点で必ず追いつくんです。',
      enter: lmEnterS1d,
      tick: function (p, ms) { lmTickS1d(lmSyncMs(p, ms, 9100)); }
    },
    /* ---- Scene 2：まっすぐな線で「丸」を測る ---- */
    {
      id: 'lm2-arch', scene: 2, dur: 9100, voiceAt: 0.3,
      speech: '曲がった円の長さを正確に測るのは大変です。そこで古代の数学者アルキメデスは、直径1の円の中にまっすぐな辺の正多角形を描き、その周りの長さで円周率を測りました。',
      enter: lmEnterS2a,
      tick: function (p, ms) { lmTickS2a(lmSyncMs(p, ms, 9100)); }
    },
    {
      id: 'lm2-pi', scene: 2, dur: 9900, voiceAt: 0.3,
      speech: '辺の数を増やしていくと、角張った多角形はどんどん円に近づき、円周率、3.14の本当の姿が見えてきます。',
      enter: lmEnterS2b,
      tick: function (p, ms) { lmTickS2b(lmSyncMs(p, ms, 9900)); }
    },
    {
      id: 'lm2-outer', scene: 2, dur: 8900, voiceAt: 0.3,
      speech: '外側から囲む正多角形と、内側から囲む正多角形で挟めば、円周率がどの範囲にあるか、はっきり分かります。',
      enter: lmEnterS2c,
      tick: function (p, ms) { lmTickS2c(lmSyncMs(p, ms, 8900)); }
    },
    {
      id: 'lm2-play', scene: 2, dur: 7900, voiceAt: 0.3,
      interactive: true, interactiveKind: 'lmp',
      speech: '辺の数のスライダーを動かして、多角形が円に近づく様子と、円周率そのものを確かめてみましょう。',
      enter: lmEnterS2d,
      tick: function (p, ms) { lmTickS2d(ms); }
    },
    /* ---- Scene 3：薬は体の中で安全に収まるか ---- */
    {
      id: 'lm3-med', scene: 3, dur: 8300, voiceAt: 0.3,
      speech: '毎日百ミリグラムの薬を飲むとしましょう。一日たつと体の外へ半分が出ていき、半分だけが残ります。',
      enter: lmEnterS3a,
      tick: function (p, ms) { lmTickS3a(lmSyncMs(p, ms, 8300)); }
    },
    {
      id: 'lm3-limit', scene: 3, dur: 10700, voiceAt: 0.3,
      speech: '二百ミリグラムまで溜まると、一日でその半分、つまり百ミリグラムが抜けます。毎日飲む百ミリグラムとちょうどつり合うので、それ以上は増えないんです。',
      enter: lmEnterS3b,
      tick: function (p, ms) { lmTickS3b(lmSyncMs(p, ms, 10700)); }
    },
    {
      id: 'lm3-play', scene: 3, dur: 5800, voiceAt: 0.3,
      interactive: true, interactiveKind: 'lmn',
      speech: '体に残る割合を変えて、薬の量の上限がどう変わるか確かめてみましょう。',
      enter: lmEnterS3c,
      tick: function (p, ms) { lmTickS3c(ms); }
    },
    {
      id: 'lm3-safe', scene: 3, dur: 9300, voiceAt: 0.3,
      speech: '効き目があり、しかも副作用が出ない範囲に上限が収まるよう、お薬の量や飲む間隔は極限の計算で決められているんです。',
      enter: lmEnterS3d,
      tick: function (p, ms) { lmTickS3d(lmSyncMs(p, ms, 9300)); }
    },
    /* ---- Scene 4：有限の中にひそむ無限（フラクタル） ---- */
    {
      id: 'lm4-koch', scene: 4, dur: 9900, voiceAt: 0.3,
      speech: '一本の線の真ん中を折り曲げて、小さな山を作ります。できた四本の線にも、同じ操作を何度も何度も繰り返してみましょう。',
      enter: lmEnterS4a,
      tick: function (p, ms) { lmTickS4a(lmSyncMs(p, ms, 9900)); }
    },
    {
      id: 'lm4-play', scene: 4, dur: 5800, voiceAt: 0.3,
      interactive: true, interactiveKind: 'lmf',
      speech: '繰り返しの段階を動かして、形と線の長さがどう変わっていくか見てみましょう。',
      enter: lmEnterS4b,
      tick: function (p, ms) { lmTickS4b(ms); }
    },
    {
      id: 'lm4-nature', scene: 4, dur: 12100, voiceAt: 0.3,
      speech: '三本の線で正三角形にして繰り返すと、雪の結晶になります。一部を拡大しても同じ形が現れるフラクタルは、海岸線やブロッコリー、血管の枝分かれにも見られるんです。',
      enter: lmEnterS4c,
      tick: function (p, ms) { lmTickS4c(lmSyncMs(p, ms, 12100)); }
    },
    {
      id: 'lm4-area', scene: 4, dur: 9900, voiceAt: 0.3,
      speech: '3等分した真ん中を2本の山に変えるため、線の長さは1回ごとに三分の四倍となり無限に伸び続けます。でも、元の三角形を囲む円の外へは絶対に飛び出さないので、囲む面積は一定の数に収まるんです。',
      enter: lmEnterS4d,
      tick: function (p, ms) { lmTickS4d(lmSyncMs(p, ms, 9900)); }
    },
    /* ---- Scene 5：自然の定数 e と、微分・積分の土台 ---- */
    {
      id: 'lm5-euler', scene: 5, dur: 17300, voiceAt: 0.3,
      speech: '1円を預けて1年に1回、100パーセントの利息なら2円。半年ごとに50パーセントを2回なら、1.5かける1.5で2.25円。これを毎月、毎日、毎秒と限りなく細かくしても無限にはならず、2.718、ネイピア数と呼ばれる数に落ち着きます。自然の連続的な成長や微分積分の基準になる大切な定数なんです。',
      enter: lmEnterS5a,
      tick: function (p, ms) { lmTickS5a(lmSyncMs(p, ms, 17300)); }
    },
    {
      id: 'lm5-decimal', scene: 5, dur: 9500, voiceAt: 0.3,
      speech: '極限を使うと、有名な疑問『0.999…と9が無限に続く数は、1より少し小さいのか、それとも1と同じなのか』もはっきりします。9をどこまでも足し続けると、1とのスキマは十分の一、百分の一、千分の一と限りなく0に縮まるため、行き先はきっかり1になるんです。',
      enter: lmEnterS5b,
      tick: function (p, ms) { lmTickS5b(lmSyncMs(p, ms, 9500)); }
    },
    {
      id: 'lm5-calc', scene: 5, dur: 10700, voiceAt: 0.3,
      speech: 'さらに高校数学の主役である微分と積分も、極限が土台です。二点の間隔を限りなくゼロに縮めて一瞬の傾きを読むのが微分、細い長方形の幅を限りなくゼロに縮めて無限に足すのが積分なんです。',
      enter: lmEnterS5c,
      tick: function (p, ms) { lmTickS5c(lmSyncMs(p, ms, 10700)); }
    },
    /* ---- Scene 6：無限の先を読み解く ---- */
    {
      id: 'lm6-recap', scene: 6, dur: 13500, voiceAt: 0.3,
      speech: '半分ずつの正方形、多角形と円周率、体内の薬の上限、雪のフラクタル、ネイピア数、微分積分の土台。どれも極限が支えていました。',
      enter: function () { lm6Enter(0); },
      tick: function (p, ms) { lm6Tick(0, lmSyncMs(p, ms, 13500)); }
    },
    {
      id: 'lm6-kinds-1', scene: 6, dur: 18800, voiceAt: 0.3,
      speech: '極限の使い方は、大きく五つあります。一つ目は、無限に続けた先の上限や収束値を知ること。二つ目は、単純な形を細かくして曲線や円を測ること。三つ目は、安全に落ち着くか暴走するかを見極めること。',
      enter: function () { lm6Enter(1); },
      tick: function (p, ms) { lm6Tick(1, lmSyncMs(p, ms, 18800)); }
    },
    {
      id: 'lm6-kinds-2', scene: 6, dur: 10900, voiceAt: 0.3,
      speech: '四つ目は、無限の繰り返しから複雑な自然の形をつくること。五つ目は、微分や積分という数学の道具を成り立たせる土台になることです。',
      enter: function () { lm6Enter(2); },
      tick: function (p, ms) { lm6Tick(2, lmSyncMs(p, ms, 10900)); }
    },
    {
      id: 'lm6-many', scene: 6, dur: 36600, voiceAt: 0.3,
      speech: '限りなく近づく先を読む場面なら、なんでも。円周率、薬の濃度、連続複利、ネイピア数、海岸線、雪の結晶、血管モデル、CG地形、通信の限界、回路の安定、制御の収束、音の残響。AI学習収束、物理の平衡、終端速度、熱のつり合い、人口の上限、電池の満充電、確率の収束、数値計算、橋の振動、微分の定義、積分の定義、誤差の検証。',
      enter: function () { lm6Enter(3); },
      tick: function (p, ms) { lm6Tick(3, lmSyncMs(p, ms, 36600)); }
    },
    {
      id: 'lm6-close', scene: 6, dur: 10900, voiceAt: 0.5,
      speech: '人間には数えきれない無限の先も、極限のレンズを通せばはっきり見える。数学が動く世界を正確に捉えるための、静かな土台です。',
      enter: function () { lm6Enter(4); },
      tick: function (p, ms) { lm6Tick(4, lmSyncMs(p, ms, 10900)); }
    }
  ];

  /* ================================================================== */
  /* 登録                                                                */
  /* ================================================================== */
  registerExternalUnit({
    key: 'limit',
    exGlyph: lm6ExGlyph,
    order: 7,
    title: '極限 — 終わりのない先を見つめる',
    short: '極限',
    sub: '— 終わりのない先を見つめる',
    sceneTitles: {
      1: '終わらない足し算の行き先',
      2: 'まっすぐな線で「丸」を測る',
      3: '薬は体の中で安全に収まるか',
      4: '有限の中にひそむ無限（フラクタル）',
      5: '自然の定数 e と、微分・積分の土台',
      6: '無限の先を読み解く'
    },
    total: 6,
    endTitle: '無限の先を見つめれば、確かな答えにたどり着く',
    endText: '半分ずつの和も、多角形から求める円周率も、体内の薬の量も、自然のフラクタルも、微分積分の土台も。極限は、限りなく近づく先の真実を捉える道具です。',
    canvasLabel: '極限の図。半分ずつの正方形、円に内接する多角形、薬の量の推移、フラクタル、e への収束が描かれます。',
    cardMeta: '全6シーン・約5分',
    cardSvg:
      '<svg viewBox="0 0 120 72" fill="none" stroke="currentColor" stroke-width="2.2" ' +
      'stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M10 16 H110" stroke="#D94E41" stroke-dasharray="6 6" opacity=".8"/>' +
      '<path d="M12 60 H108" opacity=".45"/>' +
      '<path d="M10 62 V12" opacity=".45"/>' +
      '<path d="M14 58 C40 52 64 30 104 19"/>' +
      '<path d="M96 30 V19 H85" stroke="#D94E41" opacity=".9"/>' +
      '</svg>',
    steps: STEPS_LIMIT,
    audioMs: {
      'lm1-half': 11280, 'lm1-converge': 11520, 'lm1-geometric': 9840,
      'lm1-diverge': 15216, 'lm1-zeno': 26976,
      'lm2-arch': 15720, 'lm2-pi': 9864, 'lm2-outer': 8520, 'lm2-play': 7800,
      'lm3-med': 8664, 'lm3-limit': 10848, 'lm3-play': 6072, 'lm3-safe': 10224,
      'lm4-koch': 9984, 'lm4-play': 5904, 'lm4-nature': 14232, 'lm4-area': 16704,
      'lm5-euler': 29664, 'lm5-decimal': 24912, 'lm5-calc': 17640,
      'lm6-recap': 12552, 'lm6-kinds-1': 18792, 'lm6-kinds-2': 11640,
      'lm6-many': 35664, 'lm6-close': 11400
    },
    prompts: {
      lmp: {
        title: '辺の数を変えてみよう',
        hint: 'スライダー（または左右の矢印キー）で辺の数を動かすと、多角形が円に近づき、円周率の近似値と差が変わります。',
        slider: {
          box: stageSlider, range: nRange, labelEl: nLabel, labelText: '辺の数 n',
          min: 3, max: 60, step: 1,
          get: function () { return S.lmpN; },
          set: function (v) {
            S.lmpN = clamp(Math.round(v), 3, 60);
            if (nValue) nValue.textContent = String(S.lmpN);
            lmSyncReadout();
          },
          format: function (v) { return String(Math.round(v)); },
          valueText: function () { return lmPromptText(); }
        },
        onShow: function () { if (nValue) nValue.textContent = String(Math.round(S.lmpN)); },
        readout: function () { lmSyncReadout(); }
      },
      lmn: {
        title: '残存率を変えてみよう',
        hint: 'スライダーで残存率を動かすと、薬の量の上限が変わります。残存率が上がるほど、上限は急に高くなります。',
        slider: {
          box: stageSlider, range: nRange, labelEl: nLabel, labelText: '残存率（%）',
          min: 20, max: 80, step: 5,
          get: function () { return Math.round(S.lmnR * 100); },
          set: function (v) {
            S.lmnR = clamp(Math.round(v / 5) * 5, 20, 80) / 100;
            if (nValue) nValue.textContent = String(Math.round(S.lmnR * 100));
            lmSyncReadout();
          },
          format: function (v) { return String(Math.round(v)); },
          valueText: function () { return lmPromptText(); }
        },
        onShow: function () { if (nValue) nValue.textContent = String(Math.round(S.lmnR * 100)); },
        readout: function () { lmSyncReadout(); }
      },
      lmf: {
        title: '繰り返しの段階を変えてみよう',
        hint: 'スライダーで段階 k を動かすと、形が細かくなり、線分の数と長さが増えていきます。囲む面積は、ほとんど変わりません。',
        slider: {
          box: stageSlider, range: nRange, labelEl: nLabel, labelText: '繰り返しの段階 k',
          min: 0, max: 4, step: 1,
          get: function () { return S.lmfK; },
          set: function (v) {
            S.lmfK = clamp(Math.round(v), 0, 4);
            if (nValue) nValue.textContent = String(S.lmfK);
            lmSyncReadout();
          },
          format: function (v) { return String(Math.round(v)); },
          valueText: function () { return lmPromptText(); }
        },
        onShow: function () { if (nValue) nValue.textContent = String(S.lmfK); },
        readout: function () { lmSyncReadout(); }
      }
    },
    draw: lmDraw,
    resetState: function () {
      S.lmScene = 0;
      S.lm1A = 0; S.lm1AT = 0; S.lm2A = 0; S.lm2AT = 0;
      S.lm3A = 0; S.lm3AT = 0; S.lm4A = 0; S.lm4AT = 0;
      S.lm5A = 0; S.lm5AT = 0; S.lm6A = 0; S.lm6AT = 0;
      S.lmSubs = [0, 0, 0, 0, 0, 0];
      S.lm1Rect = 0; S.lm1Sum = 0; S.lm1Pill = 0; S.lm1Div = 0; S.lm1Zeno = 0;
      S.lm1Geo = 0;
      S.lm2Arch = 0; S.lm2Pi = 0; S.lm2Outer = 0;
      S.lm3Day = 0; S.lm3Safe = 0;
      S.lm4K = 0; S.lm4Nat = 0; S.lm4Area = 0;
      S.lm5Euler = 0; S.lm5EDef = 0; S.lm5Dec = 0; S.lm5Eq = 0; S.lm5Calc = 0;
      S.lmpN = 6; S.lmnR = 0.5; S.lmfK = 1;
      if (!S.lm6) {
        S.lm6 = {
          step: 0, ms: 0, dot: [], cur: -1, typeOn: [], typeLit: [], ex: [], exLit: [],
          baseA: 0, kindsA: 0, gridA: 0, closeA: 0, tan: 0
        };
      }
      var i;
      for (i = 0; i < 6; i++) { S.lm6.dot[i] = 0; }
      for (i = 0; i < 5; i++) { S.lm6.typeOn[i] = 0; S.lm6.typeLit[i] = 1; }
      for (i = 0; i < 24; i++) { S.lm6.ex[i] = 0; S.lm6.exLit[i] = 1; }
      s6gReset(S.lm6);
    },
    resetStep: function (st) {
      S.lm1AT = 0; S.lm2AT = 0; S.lm3AT = 0;
      S.lm4AT = 0; S.lm5AT = 0; S.lm6AT = 0;
      S.lmScene = st ? st.scene : 0;
    },
    alphas: [
      ['lm1A', 'lm1AT'], ['lm2A', 'lm2AT'], ['lm3A', 'lm3AT'],
      ['lm4A', 'lm4AT'], ['lm5A', 'lm5AT'], ['lm6A', 'lm6AT']
    ]
  });
}());
