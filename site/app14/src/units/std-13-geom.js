/* ================================================================== */
/* 単元12（標準版）「図形と式 — 形と位置を「数字の地図」に翻訳する道具」   */
/*   src/units/std-13-geom.js                                          */
/*   厳密版 geom.js とは完全に分離したキー・状態・プロンプトを使う。      */
/*   （key: geom_std / S.gms* / ステップID gms1-* / プロンプト          */
/*     gms_hit・gms_shop / アルファ S.gms1A〜S.gms5A）                   */
/*   build.mjs が template.html の IIFE 内（registerExternalUnit の位置） */
/*   へ結合する独立した断片。外側とは registerExternalUnit だけでつながる。 */
/*   コンセプト：傾き切片や線形計画の格子点細部は削り、                */
/*   「形や位置を数字と式に翻訳して計算できるようにする」1本軸で展開する。 */
/* ================================================================== */
(function () {
  'use strict';

  var GMS_TAU = Math.PI * 2;

  /* ------------------------------------------------------------------ */
  /* 音声の実測長（build 時に自動で埋まる。空なら dur だけで進行する）     */
  /* ------------------------------------------------------------------ */
  var STD_AUDIO_MS = {
    /*__AUTO_AUDIO_MS__*/
    'gms1-def': 10120,
    'gms1-why': 11650,
    'gms1-bridge': 11370,
    'gms2-hit': 13210,
    'gms2-play': 8000,
    'gms2-lane': 11703,
    'gms3-voronoi': 12320,
    'gms3-play': 7850,
    'gms3-city': 11180,
    'gms4-gps': 20630,
    'gms4-plan': 17460,
    'gms5-recap': 12720,
    'gms5-close': 10270,
  };

  /* 各ステップの設計尺（tick の進み具合を ms から決める） */
  var G1_DUR = [10000, 9500, 8000];
  var G2_DUR = [10000, 8000, 9500];
  var G3_DUR = [10000, 8000, 9000];
  var G4_DUR = [11500, 11500];
  var G5_DUR = [9500, 8000];

  /* ------------------------------------------------------------------ */
  /* 数値モデル（図解の単一ソース）                                      */
  /* ------------------------------------------------------------------ */
  /* Scene 2：当たり判定（プレイヤー円A が左右に動く） */
  var GMS_HIT_BX = 5.0, GMS_HIT_BY = 3.0;
  var GMS_HIT_RA = 0.8, GMS_HIT_RB = 1.0;
  var GMS_HIT_SUM = GMS_HIT_RA + GMS_HIT_RB;      /* 1.8 */
  /* Scene 3：3店舗（上店C の x がスライダーで動く） */
  var GMS_SHOP_A = [2.4, 1.9], GMS_SHOP_B = [7.7, 1.9];
  var GMS_SHOP_CY = 5.2, GMS_SHOP_XMIN = 3.4, GMS_SHOP_XMAX = 6.6;
  /* Scene 4：GPS の受信点と3衛星 */
  var GMS_GPS_P = [5.1, 3.0];
  var GMS_GPS_S = [[1.2, 6.1], [8.9, 6.0], [5.0, 0.4]];
  /* Scene 4：生産計画の実行可能領域 */
  var GMS_PLAN_POLY = [[0.5, 0.5], [5.7, 0.5], [4.2, 3.4], [0.9, 4.6]];
  var GMS_PLAN_BEST = [4.2, 3.4];

  /* ------------------------------------------------------------------ */
  /* 文字サイズと小さな道具（1280 で 軸11px・数値14px・見出し16px 以上）  */
  /* ------------------------------------------------------------------ */
  function gmsF() { return fx(); }
  function gmsNarrow() { return W < 620; }
  function gmsAs() { return fsAxis(); }
  function gmsNote() { return fsNote(); }
  function gmsVal() { return fsValue(); }
  function gmsLW() { return Math.max(1.3, 1.45 * gmsF()); }
  function gmsCue(p, a, b) { return clamp((p - a) / ((b - a) || 1), 0, 1); }
  function gmsFmt(v, n) { return Number(v).toFixed(n == null ? 1 : n); }
  function gmsRight() { return W - (W < 620 ? 54 : 58); }

  /* 見出しサイズ（狭幅でも縮めすぎず、はみ出すときだけ fit で抑える） */
  function gmsHeadSize(txt) {
    var base = Math.max(13, 14 * gmsF());
    if (!txt) return base;
    var fit = (W * 0.94) / Math.max(1, String(txt).length) * 1.02;
    return Math.max(11.5, Math.min(18, Math.min(base, fit)));
  }

  /* 見出し（狭幅では渡した行に分ける） */
  function gmsHeading(lines, alpha, yTop) {
    var arr = (gmsNarrow() && lines.length > 1) ? lines : [lines.join('')];
    var s = gmsHeadSize(arr[0]);
    var y = yTop == null ? H * 0.045 : yTop;
    for (var i = 0; i < arr.length; i++) {
      text(arr[i], W / 2, y + s * 0.72 + i * s * 1.32, {
        size: s, weight: 700, alpha: alpha, maxWidth: W * 0.94
      });
    }
    return y + s * 1.32 * arr.length;
  }

  /* 上部の式・数値（1行目は数値サイズ、2行目以降は注記サイズ） */
  function gmsTopStrip(lines, alpha, yTop) {
    if (alpha <= 0.01) return yTop == null ? H * 0.15 : yTop;
    var y = yTop == null ? H * 0.15 : yTop;
    for (var i = 0; i < lines.length; i++) {
      var str = String(lines[i]);
      var s = (i === 0 && str.length <= 34) ? gmsVal() : gmsNote();
      text(str, W / 2, y, {
        size: s, weight: i === 0 ? 700 : 600, alpha: alpha,
        color: i === 0 ? C.ink : C.light, maxWidth: W * 0.94
      });
      y += s * 1.6;
    }
    return y;
  }

  /* 下部キャプション */
  function gmsCaption(lines, alpha) {
    if (alpha <= 0.01) return;
    var s = gmsNote();
    var y = H * (gmsNarrow() ? 0.928 : 0.918) - (lines.length - 1) * s * 1.45;
    for (var i = 0; i < lines.length; i++) {
      text(lines[i], W / 2, y + i * s * 1.45, {
        size: s, alpha: alpha, color: C.ink, maxWidth: W * 0.94
      });
    }
  }

  /* 図の領域。top から bot まで（bot はスライダー予約を差し引いて渡す） */
  function gmsBox(top, bot, fx0, fx1) {
    var l = (fx0 == null ? 0.07 : fx0), r = (fx1 == null ? 0.93 : fx1);
    return { x0: W * l, y0: top, w: W * (r - l), h: Math.max(40, bot - top) };
  }

  /* 等倍の座標平面（円が楕円にならないよう縦横比を保つ） */
  function gmsPlane(box, xmin, xmax, ymin, ymax) {
    var u = Math.min(box.w / (xmax - xmin), box.h / (ymax - ymin));
    u = Math.max(1, u);
    var w = (xmax - xmin) * u, h = (ymax - ymin) * u;
    var ox = box.x0 + (box.w - w) / 2, oy = box.y0 + (box.h - h) / 2;
    return {
      u: u, x0: ox, y0: oy, x1: ox + w, y1: oy + h, w: w, h: h,
      xmin: xmin, xmax: xmax, ymin: ymin, ymax: ymax,
      px: function (x) { return ox + (x - xmin) * u; },
      py: function (y) { return oy + h - (y - ymin) * u; }
    };
  }

  function gmsGrid(g, a, step) {
    if (a <= 0.01) return;
    step = step || 1;
    var x, y;
    for (x = Math.ceil(g.xmin / step) * step; x <= g.xmax + 1e-9; x += step) {
      inkPts([[g.px(x), g.y0], [g.px(x), g.y1]], {
        color: C.ink, width: 1, jitter: 0.05, seed: 500 + Math.round(x * 10), alpha: a * 0.09
      });
    }
    for (y = Math.ceil(g.ymin / step) * step; y <= g.ymax + 1e-9; y += step) {
      inkPts([[g.x0, g.py(y)], [g.x1, g.py(y)]], {
        color: C.ink, width: 1, jitter: 0.05, seed: 700 + Math.round(y * 10), alpha: a * 0.09
      });
    }
  }

  function gmsAxes(g, a) {
    if (a <= 0.01) return;
    var f = gmsF(), s = gmsAs();
    var yy = g.py(clamp(0, g.ymin, g.ymax));
    var xx = g.px(clamp(0, g.xmin, g.xmax));
    lineWithArrow(g.x0, yy, g.x1, yy, C.ink, Math.max(1.1, 1.3 * f), a * 0.8);
    lineWithArrow(xx, g.y1, xx, g.y0, C.ink, Math.max(1.1, 1.3 * f), a * 0.8);
    text('x', g.x1 - s * 0.5, yy - s * 0.9, { size: s, color: C.light, alpha: a });
    text('y', xx + s * 0.9, g.y0 + s * 0.4, { size: s, color: C.light, alpha: a });
    text('O', xx - s * 0.55, yy + s * 0.85, {
      size: s, color: C.light, alpha: a, align: 'right'
    });
  }

  function gmsTicks(g, a) {
    if (a <= 0.01) return;
    var s = gmsAs();
    var step = ((g.xmax - g.xmin) > 9) ? 2 : 1;
    if (g.u * step < 24) return;
    var x, y, xAxisY = g.py(clamp(0, g.ymin, g.ymax));
    var yAxisX = g.px(clamp(0, g.xmin, g.xmax));
    for (x = Math.ceil(g.xmin / step) * step; x <= g.xmax + 1e-9; x += step) {
      if (Math.abs(x) < 1e-9) continue;
      text(String(Math.round(x)), g.px(x), xAxisY + s * 1.15, {
        size: s, color: C.light, alpha: a * 0.85, maxWidth: g.u * step * 1.6
      });
    }
    for (y = Math.ceil(g.ymin / step) * step; y <= g.ymax + 1e-9; y += step) {
      if (Math.abs(y) < 1e-9) continue;
      text(String(Math.round(y)), yAxisX - s * 0.55, g.py(y), {
        size: s, color: C.light, alpha: a * 0.85, align: 'right', maxWidth: g.u * step * 1.6
      });
    }
  }

  /* 直線 y = m x + b を図の枠で切った2点 */
  function gmsSegLine(g, m, b) {
    var xa = g.xmin, xb = g.xmax, ya = m * xa + b, yb = m * xb + b;
    if (Math.abs(m) < 1e-9) {
      if (ya < g.ymin || ya > g.ymax) return null;
      return [[g.px(xa), g.py(ya)], [g.px(xb), g.py(yb)]];
    }
    if (ya > g.ymax) { xa = (g.ymax - b) / m; ya = g.ymax; }
    if (ya < g.ymin) { xa = (g.ymin - b) / m; ya = g.ymin; }
    if (yb > g.ymax) { xb = (g.ymax - b) / m; yb = g.ymax; }
    if (yb < g.ymin) { xb = (g.ymin - b) / m; yb = g.ymin; }
    if (Math.abs(xb - xa) < 1e-6) return null;
    return [[g.px(xa), g.py(ya)], [g.px(xb), g.py(yb)]];
  }

  /* 折れ線の途中まで（frac 0..1） */
  function gmsPartial(pts, frac) {
    if (!pts || pts.length < 2) return [];
    var f = clamp(frac, 0, 1);
    if (f >= 1) return pts;
    if (f <= 0) return [];
    var last = pts.length - 1, fIdx = f * last, i = Math.floor(fIdx);
    var out = pts.slice(0, i + 1);
    if (i < last) {
      var t = fIdx - i;
      out.push([lerp(pts[i][0], pts[i + 1][0], t), lerp(pts[i][1], pts[i + 1][1], t)]);
    }
    return out;
  }

  function gmsDot(x, y, r, color, a) {
    if (a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = color || C.verm;
    ctx.beginPath();
    ctx.arc(x, y, Math.max(1.2, r), 0, GMS_TAU);
    ctx.fill();
    ctx.restore();
  }

  function gmsRingProgress(cx, cy, r, frac, color, a, width) {
    var f = clamp(frac, 0, 1);
    if (a <= 0.01 || f <= 0.004 || r < 1) return;
    var N = 76, lim = Math.max(2, Math.round(N * f)), pts = [], i, t;
    for (i = 0; i <= lim; i++) {
      t = -Math.PI * 0.5 + GMS_TAU * f * i / lim;
      pts.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]);
    }
    inkPts(pts, {
      color: color || C.ink, width: width == null ? gmsLW() : width,
      jitter: 0.2, seed: 91, alpha: a
    });
  }

  function gmsFillPoly(pts, color, a) {
    if (a <= 0.01 || pts.length < 3) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  /* ================================================================== */
  /* 状態（gms 接頭辞だけを触る）                                         */
  /* ================================================================== */
  function gmsResetAll() {
    var i;
    for (i = 1; i <= 5; i++) { S['gms' + i + 'A'] = 0; S['gms' + i + 'AT'] = 0; }
    S.gmsHitX = 1.0;
    S.gmsShopX = 5.4;
    gms1Reset();
    gms2Reset();
    gms3Reset();
    gms4Reset();
    gms5Reset();
  }

  /* 厳密版（geom.js）のシーン別アルファを落とす（切替時の残像防止） */
  function gmsKillStrict() {
    var i;
    for (i = 1; i <= 6; i++) { S['gm' + i + 'A'] = 0; S['gm' + i + 'AT'] = 0; }
    if (S.gm) S.gm.scene = 0;
  }

  function gmsResetStep(st) {
    var n = st ? st.scene : 0, i;
    for (i = 1; i <= 5; i++) S['gms' + i + 'AT'] = (n === i) ? 1 : 0;
    gms1Reset(); gms2Reset(); gms3Reset(); gms4Reset(); gms5Reset();
    gmsKillStrict();
  }

  function gmsEnter(n) {
    var i;
    for (i = 1; i <= 5; i++) S['gms' + i + 'AT'] = (n === i) ? 1 : 0;
  }

  function gms1Reset() { S.gms1Step = 0; S.gms1P = 0; }
  function gms2Reset() { S.gms2Step = 0; S.gms2P = 0; }
  function gms3Reset() { S.gms3Step = 0; S.gms3P = 0; }
  function gms4Reset() { S.gms4Step = 0; S.gms4P = 0; }
  function gms5Reset() { S.gms5Step = 0; S.gms5P = 0; }

  function gms1Enter(k) { gmsEnter(1); gms1Reset(); S.gms1Step = k; }
  function gms2Enter(k) { gmsEnter(2); gms2Reset(); S.gms2Step = k; }
  function gms3Enter(k) { gmsEnter(3); gms3Reset(); S.gms3Step = k; }
  function gms4Enter(k) { gmsEnter(4); gms4Reset(); S.gms4Step = k; }
  function gms5Enter(k) { gmsEnter(5); gms5Reset(); S.gms5Step = k; }

  function gmsTick(n, k, ms, durs) {
    S['gms' + n + 'Step'] = k;
    S['gms' + n + 'P'] = clamp((ms || 0) / (durs[k] || 9500), 0, 1);
    return S['gms' + n + 'P'];
  }
  function gms1Tick(k, ms) { return gmsTick(1, k, ms, G1_DUR); }
  function gms2Tick(k, ms) { return gmsTick(2, k, ms, G2_DUR); }
  function gms3Tick(k, ms) { return gmsTick(3, k, ms, G3_DUR); }
  function gms4Tick(k, ms) { return gmsTick(4, k, ms, G4_DUR); }
  function gms5Tick(k, ms) { return gmsTick(5, k, ms, G5_DUR); }

  function gmsBot(reserve) {
    return H * 0.90 - (reserve ? sliderReserve() : 0);
  }

  /* ================================================================== */
  /* Scene 1：図形と式ってざっくり何？                                    */
  /* ================================================================== */
  function gms1DefDraw(a, p) {
    var narrow = gmsNarrow(), as = gmsAs(), ns = gmsVal(), f = gmsF();
    var hb = gmsHeading(['図形と式 ＝ 形と位置を', '数字の地図に翻訳する道具'], a * 0.96, H * 0.05);
    var strip = gmsTopStrip(['点・直線・円を、すべて数字と式で表せる'],
      a * gmsCue(p, 0.12, 0.42), Math.max(hb + H * 0.02, H * 0.15));
    var box = gmsBox(strip + H * 0.01, H * 0.855);
    var g = gmsPlane(box, -1, 11, -1, 7);
    gmsGrid(g, a * 0.9, 1);
    gmsAxes(g, a * 0.9);
    gmsTicks(g, a * 0.9);

    var rvP = gmsCue(p, 0.02, 0.22);
    var rvL = gmsCue(p, 0.26, 0.50);
    var rvC = gmsCue(p, 0.54, 0.82);
    var m = 0.5833, b0 = 0.3333;

    if (rvL > 0.01) {
      var seg = gmsSegLine(g, m, b0);
      if (seg) {
        inkPts(gmsPartial(seg, rvL), {
          color: C.indigo, width: Math.max(1.7, 2.1 * f), jitter: 0.22, seed: 11, alpha: a
        });
        text('y = 0.6x + 0.3', g.px(8.9), g.py(6.3), {
          size: ns, align: 'right', color: C.indigo, weight: 700, alpha: a * rvL, maxWidth: W * 0.34
        });
      }
    }
    if (rvC > 0.01) {
      gmsRingProgress(g.px(6.6), g.py(3.6), 2.2 * g.u, rvC, C.verm, a, Math.max(1.6, 2.0 * f));
      text('(x − a)² + (y − b)² = r²', g.px(6.6), g.py(3.6) - 2.2 * g.u - as * 1.2, {
        size: ns, color: C.verm, weight: 700, alpha: a * rvC, maxWidth: W * 0.9
      });
    }
    if (rvP > 0.01) {
      gmsDot(g.px(2), g.py(1.5), Math.max(2.6, 3.2 * f), C.ink, a * rvP);
      gmsDot(g.px(8), g.py(5), Math.max(2.6, 3.2 * f), C.ink, a * rvP);
      text('(2, 1.5)', g.px(2) - as * 1.2, g.py(1.5) + as * 1.6, {
        size: ns, align: 'right', color: C.ink, alpha: a * rvP, maxWidth: W * 0.3
      });
      text('(8, 5)', g.px(8) + as * 1.1, g.py(5) + as * 1.6, {
        size: ns, align: 'left', color: C.ink, alpha: a * rvP, maxWidth: W * 0.3
      });
    }

    gmsCaption(narrow ? ['形を数字に変えれば、', 'コンピュータが計算で扱える']
      : ['形を数字に変えれば、コンピュータが計算で扱える'], a * 0.92);
  }

  function gms1WhyDraw(a, p) {
    var narrow = gmsNarrow(), as = gmsAs(), ns = gmsVal(), f = gmsF();
    var hb = gmsHeading(['コンピュータは「絵」ではなく', '「数字」を見ている'], a * 0.96, H * 0.05);
    var strip = gmsTopStrip(['目に見える形 → 点の座標 → 毎秒何十回もの計算'],
      a * gmsCue(p, 0.10, 0.40), Math.max(hb + H * 0.02, H * 0.15));
    var box = gmsBox(strip + H * 0.01, H * 0.855);
    var g = gmsPlane(box, -0.5, 10.5, -0.5, 7.5);
    gmsGrid(g, a * 0.7, 1);
    gmsAxes(g, a * 0.75);

    var ax = 2.6, ay = 2.4, bx = 7.6, by = 5.1;
    var ra = 1.0, rb = 1.2;
    var d = Math.sqrt((bx - ax) * (bx - ax) + (by - ay) * (by - ay));
    var rv = gmsCue(p, 0.05, 0.55);

    gmsRingProgress(g.px(ax), g.py(ay), ra * g.u, a, C.indigo, a, Math.max(1.5, 1.9 * f));
    gmsRingProgress(g.px(bx), g.py(by), rb * g.u, a, C.verm, a, Math.max(1.5, 1.9 * f));
    gmsDot(g.px(ax), g.py(ay), Math.max(2.2, 2.8 * f), C.indigo, a);
    gmsDot(g.px(bx), g.py(by), Math.max(2.2, 2.8 * f), C.verm, a);

    if (rv > 0.01) {
      inkPts(gmsPartial([[g.px(ax), g.py(ay)], [g.px(bx), g.py(by)]], rv), {
        color: C.ink, width: Math.max(1.4, 1.7 * f), jitter: 0.2, seed: 21, alpha: a, dash: [5, 4]
      });
      text('中心の距離 d = ' + gmsFmt(d, 2), (g.px(ax) + g.px(bx)) * 0.5,
        (g.py(ay) + g.py(by)) * 0.5 - as * 1.3, {
          size: ns, weight: 700, alpha: a * rv, maxWidth: W * 0.5
        });
    }
    text('A (2.6, 2.4)', g.px(ax), g.py(ay) + ra * g.u + as * 1.1, {
      size: as, color: C.indigo, alpha: a, maxWidth: W * 0.3
    });
    text('B (7.6, 5.1)', g.px(bx), g.py(by) + rb * g.u + as * 1.1, {
      size: as, color: C.verm, alpha: a, maxWidth: W * 0.3
    });

    gmsCaption(narrow ? ['距離も重なりも、', '数字の計算だけで分かる']
      : ['距離も重なりも、数字の計算だけで一瞬で分かる'], a * gmsCue(p, 0.4, 0.8) * 0.92);
  }

  /* 小さな変換グリフ（0:点 1:直線 2:円） */
  function gms1Glyph(kind, x, y, s, a, color) {
    if (a <= 0.01) return;
    var col = color || C.ink;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = col;
    ctx.fillStyle = col;
    ctx.lineWidth = Math.max(1.2, 1.4 * gmsF());
    ctx.lineCap = 'round';
    if (kind === 0) {
      ctx.beginPath();
      ctx.moveTo(x - s * 0.7, y + s * 0.5); ctx.lineTo(x + s * 0.7, y + s * 0.5);
      ctx.moveTo(x - s * 0.7, y + s * 0.5); ctx.lineTo(x - s * 0.7, y - s * 0.5);
      ctx.stroke();
      ctx.beginPath(); ctx.arc(x + s * 0.25, y - s * 0.1, s * 0.2, 0, GMS_TAU); ctx.fill();
    } else if (kind === 1) {
      ctx.beginPath();
      ctx.moveTo(x - s * 0.7, y + s * 0.8); ctx.lineTo(x + s * 0.7, y + s * 0.8);
      ctx.moveTo(x - s * 0.7, y + s * 0.8); ctx.lineTo(x - s * 0.7, y - s * 0.7);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - s * 0.55, y + s * 0.35); ctx.lineTo(x + s * 0.6, y - s * 0.5);
      ctx.stroke();
    } else {
      ctx.beginPath(); ctx.arc(x, y, s * 0.62, 0, GMS_TAU); ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y, s * 0.10, 0, GMS_TAU); ctx.fill();
    }
    ctx.restore();
  }

  function gms1BridgeDraw(a, p) {
    var narrow = gmsNarrow(), as = gmsAs(), ns = gmsVal();
    var hb = gmsHeading(['形を数字に直せば、', 'コンピュータが計算できる'], a * 0.96, H * 0.06);
    var rows = [
      { kind: 0, label: '点', eq: '( x, y )' },
      { kind: 1, label: '直線', eq: 'y = a x + b' },
      { kind: 2, label: '円', eq: '( x − a )² + ( y − b )² = r²' }
    ];
    var i, it, rv;
    var top = Math.max(hb + H * 0.03, H * 0.24);

    if (narrow) {
      var rowH = Math.min(H * 0.16, (H * 0.86 - top) / 3);
      for (i = 0; i < rows.length; i++) {
        it = rows[i];
        rv = gmsCue(p, 0.08 + i * 0.24, 0.34 + i * 0.24);
        var cy = top + rowH * (i + 0.5);
        gms1Glyph(it.kind, W * 0.18, cy, Math.min(rowH * 0.42, W * 0.09), a * rv);
        text(it.label, W * 0.34, cy, {
          size: ns, weight: 700, align: 'left', alpha: a * rv, maxWidth: W * 0.18
        });
        text(it.eq, W * 0.52, cy, {
          size: ns, weight: 700, align: 'left', alpha: a * rv,
          color: it.kind === 2 ? C.verm : C.indigo, maxWidth: W * 0.44
        });
      }
    } else {
      var gapX = W * 0.02;
      var cw = (W * 0.88 - gapX * 2) / 3;
      var chh = Math.min(H * 0.44, H * 0.86 - top);
      for (i = 0; i < rows.length; i++) {
        it = rows[i];
        rv = gmsCue(p, 0.08 + i * 0.24, 0.34 + i * 0.24);
        var cx = W * 0.06 + cw * (i + 0.5) + gapX * i;
        gms1Glyph(it.kind, cx, top + chh * 0.28, Math.min(cw * 0.16, H * 0.11), a * rv);
        text(it.label, cx, top + chh * 0.56, {
          size: ns, weight: 700, alpha: a * rv, maxWidth: cw * 0.9
        });
        text(it.eq, cx, top + chh * 0.74, {
          size: ns, weight: 700, alpha: a * rv,
          color: it.kind === 2 ? C.verm : C.indigo, maxWidth: cw * 0.94
        });
      }
    }
    gmsCaption(narrow ? ['形のままでは計算できない。', '数字に変えて初めて計算できる']
      : ['形のままでは計算できない。数字に変えて初めて、コンピュータが計算できる'], a * 0.92);
  }

  function gms1Draw(a) {
    if (a <= 0.01) return;
    var k = S.gms1Step | 0, p = S.gms1P || 0;
    if (k === 0) gms1DefDraw(a, p);
    else if (k === 1) gms1WhyDraw(a, p);
    else gms1BridgeDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 2：当たり判定と車線キープ                                      */
  /* ================================================================== */
  function gms2HitDraw(a, p, play) {
    var narrow = gmsNarrow(), as = gmsAs(), ns = gmsVal(), f = gmsF();
    var hb = gmsHeading(['当たり判定は', '「円と距離」だけ'], a * 0.96, H * 0.05);
    var x = play ? clamp(S.gmsHitX, 0.5, 7.5) : lerp(0.6, GMS_HIT_BX - GMS_HIT_SUM, easeInOutCubic(p));
    var d = Math.abs(x - GMS_HIT_BX);
    var hit = d <= GMS_HIT_SUM + 1e-9;
    var strip = gmsTopStrip([
      play ? 'プレイヤー x = ' + gmsFmt(x, 1) + ' ／ d = ' + gmsFmt(d, 2) +
        ' ／ r1 + r2 = ' + gmsFmt(GMS_HIT_SUM, 1)
        : '中心の距離 d が、二つの半径の合計 1.8 以下なら当たり',
      play ? (hit ? '当たり！円が重なった瞬間' : 'まだセーフ。円を近づけてみよう')
        : 'ここでは、ちょうど重なり始める瞬間を再現している'
    ], a, Math.max(hb + H * 0.02, H * 0.15));

    var box = gmsBox(strip + H * 0.01, gmsBot(play), 0.06, 0.94);
    var g = gmsPlane(box, -0.6, 9.4, 0.6, 5.4);

    /* 半径の合計ぶんの目印（B のまわりの薄い輪） */
    gmsRingProgress(g.px(GMS_HIT_BX), g.py(GMS_HIT_BY), GMS_HIT_SUM * g.u, 1,
      C.light, a * 0.35, 1.2);
    gmsRingProgress(g.px(x), g.py(GMS_HIT_BY), GMS_HIT_RA * g.u, 1,
      hit ? C.verm : C.indigo, a, Math.max(1.6, 2.0 * f));
    gmsRingProgress(g.px(GMS_HIT_BX), g.py(GMS_HIT_BY), GMS_HIT_RB * g.u, 1,
      hit ? C.verm : C.ink, a, Math.max(1.6, 2.0 * f));
    gmsDot(g.px(x), g.py(GMS_HIT_BY), Math.max(2.2, 2.8 * f), hit ? C.verm : C.indigo, a);
    gmsDot(g.px(GMS_HIT_BX), g.py(GMS_HIT_BY), Math.max(2.2, 2.8 * f), hit ? C.verm : C.ink, a);

    inkPts([[g.px(GMS_HIT_BX) - GMS_HIT_SUM * g.u, g.py(GMS_HIT_BY)],
      [g.px(GMS_HIT_BX) + GMS_HIT_SUM * g.u, g.py(GMS_HIT_BY)]], {
      color: C.light, width: 1.2, jitter: 0.1, seed: 31, alpha: a * 0.55, dash: [4, 4]
    });
    inkPts([[g.px(x), g.py(GMS_HIT_BY)], [g.px(GMS_HIT_BX), g.py(GMS_HIT_BY)]], {
      color: hit ? C.verm : C.ink, width: Math.max(1.5, 1.9 * f), jitter: 0.18, seed: 32, alpha: a
    });
    text('d = ' + gmsFmt(d, 2), (g.px(x) + g.px(GMS_HIT_BX)) * 0.5,
      g.py(GMS_HIT_BY) - as * 1.3, {
        size: ns, weight: 700, color: hit ? C.verm : C.ink, alpha: a, maxWidth: W * 0.4
      });

    text('A (r = ' + gmsFmt(GMS_HIT_RA, 1) + ')', g.px(x), g.py(GMS_HIT_BY) + GMS_HIT_RA * g.u + as * 1.2, {
      size: as, color: hit ? C.verm : C.indigo, alpha: a, maxWidth: W * 0.4
    });
    text('B (r = ' + gmsFmt(GMS_HIT_RB, 1) + ')', g.px(GMS_HIT_BX), g.py(GMS_HIT_BY) - GMS_HIT_RB * g.u - as * 1.1, {
      size: as, color: hit ? C.verm : C.ink, alpha: a, maxWidth: W * 0.4
    });

    text(hit ? 'd ≤ 1.8 → 当たり' : 'd > 1.8 → セーフ', W / 2, gmsBot(play) - as * 0.8, {
      size: ns, weight: 700, color: hit ? C.verm : C.indigo, alpha: a, maxWidth: W * 0.9
    });

    if (!play) {
      gmsCaption(narrow ? ['絵を見ずに、距離の計算だけで', 'ぶつかったかを判定している']
        : ['絵を見ずに、距離の計算だけでぶつかったかを判定している'], a * 0.92);
    }
  }

  function gms2LaneDraw(a, p) {
    var narrow = gmsNarrow(), as = gmsAs(), ns = gmsVal(), f = gmsF();
    var hb = gmsHeading(['車線キープは', '「点と直線の距離」'], a * 0.96, H * 0.05);
    var strip = gmsTopStrip(['車から白線へ垂直に下ろした最短距離で、ズレを測る'],
      a * gmsCue(p, 0.10, 0.40), Math.max(hb + H * 0.02, H * 0.15));

    var topY = strip + H * 0.04;
    var botY = H * 0.84;
    var laneL = W * 0.08, laneR = W * 0.92;
    var midY = (topY + botY) * 0.5;
    var laneH = botY - topY;

    /* 道路の両端と中央の破線 */
    inkPts([[laneL, topY], [laneR, topY]], {
      color: C.ink, width: Math.max(1.2, 1.5 * f), jitter: 0.15, seed: 41, alpha: a * 0.7
    });
    inkPts([[laneL, botY], [laneR, botY]], {
      color: C.ink, width: Math.max(1.2, 1.5 * f), jitter: 0.15, seed: 42, alpha: a * 0.7
    });
    var i;
    for (i = 0; i < 8; i++) {
      var x0 = lerp(laneL, laneR, i / 8), x1 = lerp(laneL, laneR, (i + 0.5) / 8);
      inkPts([[x0, midY], [x1, midY]], {
        color: C.light, width: 1.4, jitter: 0.1, seed: 43 + i, alpha: a * 0.7
      });
    }

    /* 車（中央から少しズレていて、p で戻っていく） */
    var offset = (midY - topY) * 0.34 * (1 - easeInOutCubic(gmsCue(p, 0.15, 0.9)));
    var cx = W * (narrow ? 0.44 : 0.40);
    var cy = midY - offset;
    var cw = Math.min(W * 0.20, 150), chh = Math.min(laneH * 0.34, 70);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = C.ink;
    ctx.fillStyle = 'rgba(43,91,132,0.14)';
    ctx.lineWidth = Math.max(1.4, 1.7 * f);
    roundRectPath(cx - cw * 0.5, cy - chh * 0.5, cw, chh, Math.min(10, chh * 0.22));
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    text('車', cx, cy, { size: ns, weight: 700, alpha: a, maxWidth: cw * 0.6 });

    /* 垂線と距離ラベル */
    inkPts([[cx, cy], [cx, midY]], {
      color: C.verm, width: Math.max(1.6, 2.0 * f), jitter: 0.15, seed: 44, alpha: a
    });
    gmsDot(cx, midY, Math.max(2.0, 2.6 * f), C.verm, a);
    text('ずれ ' + gmsFmt(Math.abs(offset) / laneH * 3.5, 1) + ' m', cx + as * 0.8,
      (cy + midY) * 0.5, {
        size: ns, align: 'left', color: C.verm, weight: 700, alpha: a, maxWidth: W * 0.4
      });

    text('白線（直線）', laneR - as * 0.5, botY + as * 1.2, {
      size: as, align: 'right', color: C.light, alpha: a, maxWidth: W * 0.3
    });
    text('車線の中央', laneR - as * 0.5, midY - as * 1.0, {
      size: as, align: 'right', color: C.light, alpha: a * 0.85, maxWidth: W * 0.3
    });

    gmsCaption(narrow ? ['毎瞬間、最短距離を測って', 'ハンドルを自動で直している']
      : ['毎瞬間、白線までの最短距離を測ってハンドルを自動で直している'], a * 0.92);
  }

  function gms2Draw(a) {
    if (a <= 0.01) return;
    var k = S.gms2Step | 0, p = S.gms2P || 0;
    if (k === 0) gms2HitDraw(a, p, false);
    else if (k === 1) gms2HitDraw(a, p, true);
    else gms2LaneDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 3：一番近いお店を決める「縄張り地図」                          */
  /* ================================================================== */
  /* 凸多角形を「B より A に近い側」で切る */
  function gmsClipCell(poly, A, B) {
    var out = [], i, P, Q, fP, fQ, t;
    var bx = B[0], by = B[1], ax = A[0], ay = A[1];
    function f(pt) {
      var dx1 = pt[0] - ax, dy1 = pt[1] - ay, dx2 = pt[0] - bx, dy2 = pt[1] - by;
      return (dx1 * dx1 + dy1 * dy1) - (dx2 * dx2 + dy2 * dy2);
    }
    for (i = 0; i < poly.length; i++) {
      P = poly[i]; Q = poly[(i + 1) % poly.length];
      fP = f(P); fQ = f(Q);
      if (fP <= 0) out.push(P);
      if ((fP < 0 && fQ > 0) || (fP > 0 && fQ < 0)) {
        t = fP / (fP - fQ);
        out.push([P[0] + (Q[0] - P[0]) * t, P[1] + (Q[1] - P[1]) * t]);
      }
    }
    return out;
  }

  function gms3VoronoiDraw(a, p, play) {
    var narrow = gmsNarrow(), as = gmsAs(), ns = gmsVal(), f = gmsF();
    var hb = gmsHeading(['一番近いお店を決める', '「縄張り地図」'], a * 0.96, H * 0.05);
    var cx = play ? clamp(S.gmsShopX, GMS_SHOP_XMIN, GMS_SHOP_XMAX)
      : lerp(8.4, 5.4, easeInOutCubic(gmsCue(p, 0.1, 0.85)));
    var strip = gmsTopStrip([
      play ? '上の店 C の位置 x = ' + gmsFmt(cx, 1) + ' に動かしている'
        : '同じ距離の点を集めると、どちらが近いかの境界線になる',
      'お店が三つ以上でも、街を最寄りエリアに色分けできる'
    ], a, Math.max(hb + H * 0.02, H * 0.15));

    var box = gmsBox(strip + H * 0.01, gmsBot(play), 0.06, 0.94);
    var g = gmsPlane(box, 0.6, 9.4, 0.6, 6.6);

    var sites = [
      [g.px(GMS_SHOP_A[0]), g.py(GMS_SHOP_A[1])],
      [g.px(GMS_SHOP_B[0]), g.py(GMS_SHOP_B[1])],
      [g.px(cx), g.py(GMS_SHOP_CY)]
    ];
    var colors = [C.indigo, C.verm, '#4E8B57'];
    var rect = [[g.x0, g.y0], [g.x1, g.y0], [g.x1, g.y1], [g.x0, g.y1]];

    var i, j, cell;
    for (i = 0; i < 3; i++) {
      cell = rect;
      for (j = 0; j < 3; j++) {
        if (j === i) continue;
        cell = gmsClipCell(cell, sites[i], sites[j]);
        if (cell.length < 3) break;
      }
      gmsFillPoly(cell, colors[i], a * 0.16);
      if (cell.length >= 2) {
        var loop = cell.concat([cell[0]]);
        inkPts(loop, {
          color: colors[i], width: 1.6, jitter: 0.15, seed: 60 + i, alpha: a * 0.55
        });
      }
    }

    var names = ['A店', 'B店', 'C店'];
    for (i = 0; i < 3; i++) {
      gmsDot(sites[i][0], sites[i][1], Math.max(3.0, 3.8 * f), colors[i], a);
      text(names[i], sites[i][0], sites[i][1] - as * 1.6, {
        size: ns, weight: 700, color: colors[i], alpha: a, maxWidth: W * 0.3
      });
    }
    text('近いお店の色で塗り分け', W / 2, gmsBot(play) - as * 0.8, {
      size: ns, weight: 700, alpha: a * 0.9, maxWidth: W * 0.9
    });

    if (!play) {
      gmsCaption(narrow ? ['境界線は「同じ距離」の点の集まり']
        : ['境界線は「同じ距離」の点の集まり。三本が交わる点が、三店舗から等距離'], a * 0.92);
    }
  }

  function gms3Glyph(kind, x, y, s, a) {
    if (a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = C.ink;
    ctx.fillStyle = C.ink;
    ctx.lineWidth = Math.max(1.2, 1.4 * gmsF());
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (kind === 0) {
      /* コンビニ：三角の屋根＋棚 */
      ctx.beginPath();
      ctx.moveTo(x - s * 0.7, y - s * 0.1);
      ctx.lineTo(x, y - s * 0.72);
      ctx.lineTo(x + s * 0.7, y - s * 0.1);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.rect(x - s * 0.52, y - s * 0.06, s * 1.04, s * 0.72);
      ctx.stroke();
    } else if (kind === 1) {
      /* 救急車：箱＋十字 */
      ctx.beginPath();
      ctx.rect(x - s * 0.66, y - s * 0.5, s * 1.32, s * 1.0);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x, y - s * 0.26); ctx.lineTo(x, y + s * 0.26);
      ctx.moveTo(x - s * 0.26, y); ctx.lineTo(x + s * 0.26, y);
      ctx.stroke();
    } else {
      /* 基地局：アンテナ＋電波 */
      ctx.beginPath();
      ctx.moveTo(x, y + s * 0.7); ctx.lineTo(x, y - s * 0.3);
      ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y - s * 0.36, s * 0.12, 0, GMS_TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(x, y - s * 0.36, s * 0.42, -Math.PI * 0.75, -Math.PI * 0.25); ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y - s * 0.36, s * 0.68, -Math.PI * 0.7, -Math.PI * 0.3); ctx.stroke();
    }
    ctx.restore();
  }

  function gms3CityDraw(a, p) {
    var narrow = gmsNarrow(), ns = gmsVal();
    var hb = gmsHeading(['縄張り地図は', '街づくりのあちこちで活躍'], a * 0.96, H * 0.06);
    var items = [
      { kind: 0, title: 'コンビニの出店計画', sub: '商圏が重ならない店の場所を選ぶ' },
      { kind: 1, title: '救急車の担当エリア', sub: '一番近い救急車がすぐ向かえる' },
      { kind: 2, title: '基地局の配置', sub: '電波が届く範囲をムダなく分ける' }
    ];
    var top = Math.max(hb + H * 0.03, H * 0.24);
    var i, it, rv;

    if (narrow) {
      var rowH = Math.min(H * 0.18, (H * 0.86 - top) / 3);
      for (i = 0; i < items.length; i++) {
        it = items[i];
        rv = gmsCue(p, 0.08 + i * 0.24, 0.34 + i * 0.24);
        var cy = top + rowH * (i + 0.5);
        gms3Glyph(it.kind, W * 0.20, cy, Math.min(rowH * 0.36, W * 0.10), a * rv);
        text(it.title, W * 0.36, cy - rowH * 0.16, {
          size: ns, weight: 700, align: 'left', alpha: a * rv, maxWidth: W * 0.58
        });
        text(it.sub, W * 0.36, cy + rowH * 0.16, {
          size: gmsNote(), align: 'left', color: C.light, alpha: a * rv, maxWidth: W * 0.58
        });
      }
    } else {
      var gapX = W * 0.03;
      var cw = (W * 0.86 - gapX * 2) / 3;
      var chh = Math.min(H * 0.42, H * 0.84 - top);
      for (i = 0; i < items.length; i++) {
        it = items[i];
        rv = gmsCue(p, 0.08 + i * 0.24, 0.34 + i * 0.24);
        var cx = W * 0.07 + cw * (i + 0.5) + gapX * i;
        gms3Glyph(it.kind, cx, top + chh * 0.30, Math.min(cw * 0.20, H * 0.12), a * rv);
        text(it.title, cx, top + chh * 0.58, {
          size: ns, weight: 700, alpha: a * rv, maxWidth: cw * 0.92
        });
        text(it.sub, cx, top + chh * 0.74, {
          size: gmsNote(), color: C.light, alpha: a * rv, maxWidth: cw * 0.92
        });
      }
    }
    gmsCaption(narrow ? ['どの店・どの基地局が近いかで、', '街の計画が決まる']
      : ['どの店・どの基地局が近いかで、街の計画が決まる'], a * 0.92);
  }

  function gms3Draw(a) {
    if (a <= 0.01) return;
    var k = S.gms3Step | 0, p = S.gms3P || 0;
    if (k === 0) gms3VoronoiDraw(a, p, false);
    else if (k === 1) gms3VoronoiDraw(a, p, true);
    else gms3CityDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 4：GPS と生産計画                                              */
  /* ================================================================== */
  function gms4GpsDraw(a, p) {
    var narrow = gmsNarrow(), as = gmsAs(), ns = gmsVal(), f = gmsF();
    var hb = gmsHeading(['GPS は「円の重なり」で', '現在地を突き止める'], a * 0.96, H * 0.05);
    var strip = gmsTopStrip(['距離 = 電波の速さ × 届くまでの時間 → 距離が同じ場所は円'],
      a * gmsCue(p, 0.08, 0.38), Math.max(hb + H * 0.02, H * 0.15));
    var box = gmsBox(strip + H * 0.01, H * 0.855);
    var g = gmsPlane(box, 0, 10, 0, 7);
    var P = [g.px(GMS_GPS_P[0]), g.py(GMS_GPS_P[1])];
    var i, r;

    for (i = 0; i < 3; i++) {
      var Sx = g.px(GMS_GPS_S[i][0]), Sy = g.py(GMS_GPS_S[i][1]);
      r = Math.sqrt(Math.pow(GMS_GPS_S[i][0] - GMS_GPS_P[0], 2) +
        Math.pow(GMS_GPS_S[i][1] - GMS_GPS_P[1], 2)) * g.u;
      gmsRingProgress(Sx, Sy, r, gmsCue(p, 0.06 + i * 0.16, 0.62 + i * 0.12),
        i === 0 ? C.indigo : (i === 1 ? C.verm : '#4E8B57'), a, Math.max(1.5, 1.8 * f));
      /* 衛星の小さなアンテナ */
      ctx.save();
      ctx.globalAlpha = a;
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = Math.max(1.2, 1.4 * f);
      ctx.beginPath();
      ctx.moveTo(Sx, Sy + as * 0.9); ctx.lineTo(Sx, Sy - as * 0.4);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(Sx, Sy - as * 0.7, as * 0.55, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();
      ctx.restore();
      text('衛星' + (i + 1), Sx, Sy + as * 2.2, {
        size: as, color: C.light, alpha: a, maxWidth: W * 0.3
      });
    }

    gmsDot(P[0], P[1], Math.max(3.4, 4.2 * f), C.verm, a);
    if (gmsCue(p, 0.6, 0.9) > 0.01) {
      var rr = 22 * (1 + 0.4 * Math.sin(gmsCue(p, 0.6, 1) * Math.PI));
      ctx.save();
      ctx.globalAlpha = a * 0.6;
      ctx.strokeStyle = C.verm;
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(P[0], P[1], rr, 0, GMS_TAU); ctx.stroke();
      ctx.restore();
    }
    text('現在地（3つの円が交わる1点）', P[0], P[1] - as * 2.2, {
      size: ns, weight: 700, color: C.verm, alpha: a, maxWidth: W * 0.8
    });

    gmsCaption(narrow ? ['一つの円では線、二つで2点、', '三つで1点に絞られる']
      : ['一つの円では線、二つで2点、三つ重ねてやっと1点に絞られる'], a * 0.92);
  }

  function gms4PlanDraw(a, p) {
    var narrow = gmsNarrow(), as = gmsAs(), ns = gmsVal(), f = gmsF();
    var hb = gmsHeading(['条件の線で囲まれた', '「作れるエリア」から選ぶ'], a * 0.96, H * 0.05);
    var strip = gmsTopStrip(['材料や時間の条件が、直線で囲まれた領域になる'],
      a * gmsCue(p, 0.08, 0.38), Math.max(hb + H * 0.02, H * 0.15));
    var box = gmsBox(strip + H * 0.01, H * 0.855);
    var g = gmsPlane(box, -0.3, 6.6, -0.3, 5.4);

    var poly = [], i;
    for (i = 0; i < GMS_PLAN_POLY.length; i++) {
      poly.push([g.px(GMS_PLAN_POLY[i][0]), g.py(GMS_PLAN_POLY[i][1])]);
    }
    gmsGrid(g, a * 0.6, 1);
    gmsAxes(g, a * 0.8);
    gmsFillPoly(poly, C.indigo, a * 0.14);
    var loop = poly.concat([poly[0]]);
    inkPts(loop, { color: C.indigo, width: Math.max(1.5, 1.8 * f), jitter: 0.15, seed: 81, alpha: a * 0.85 });

    /* 利益の直線 3x + 4y = P。p で上へ動く */
    var Pv = lerp(4, 27, easeInOutCubic(gmsCue(p, 0.15, 0.92)));
    var m = -3 / 4, b0 = Pv / 4;
    var seg = gmsSegLine(g, m, b0);
    if (seg) {
      inkPts(seg, { color: C.verm, width: Math.max(1.8, 2.2 * f), jitter: 0.18, seed: 82, alpha: a });
      text('利益の線', seg[1][0] - as * 0.4, seg[1][1] - as * 1.2, {
        size: as, align: 'right', color: C.verm, alpha: a, maxWidth: W * 0.3
      });
    }

    var best = [g.px(GMS_PLAN_BEST[0]), g.py(GMS_PLAN_BEST[1])];
    var bestA = gmsCue(p, 0.72, 0.95);
    gmsDot(best[0], best[1], Math.max(3.2, 4.0 * f), C.verm, a * (0.4 + 0.6 * bestA));
    if (bestA > 0.01) {
      text('利益が最大になる角', best[0], best[1] - as * 1.6, {
        size: ns, weight: 700, color: C.verm, alpha: a * bestA, maxWidth: W * 0.6
      });
    }
    text('作れるエリア', g.px(2.4), g.py(2.1), {
      size: ns, weight: 700, color: C.indigo, alpha: a * 0.9, maxWidth: W * 0.5
    });

    gmsCaption(narrow ? ['エリアの端の角から、', '一番もうかる組み合わせを見つける']
      : ['エリアの端の角から、一番もうかる組み合わせを見つけ出す'], a * 0.92);
  }

  function gms4Draw(a) {
    if (a <= 0.01) return;
    var k = S.gms4Step | 0, p = S.gms4P || 0;
    if (k === 0) gms4GpsDraw(a, p);
    else gms4PlanDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 5：まとめ                                                      */
  /* ================================================================== */
  function gms5Glyph(kind, x, y, s, a) {
    if (a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = C.ink;
    ctx.fillStyle = C.ink;
    ctx.lineWidth = Math.max(1.1, 1.3 * gmsF());
    ctx.lineCap = 'round';
    if (kind === 0) {
      /* 当たり判定：重なる2円 */
      ctx.beginPath(); ctx.arc(x - s * 0.32, y, s * 0.46, 0, GMS_TAU); ctx.stroke();
      ctx.beginPath(); ctx.arc(x + s * 0.32, y, s * 0.46, 0, GMS_TAU); ctx.stroke();
    } else if (kind === 1) {
      /* 最寄りエリア：3点と境界 */
      var pts = [[x - s * 0.5, y + s * 0.4], [x + s * 0.5, y + s * 0.4], [x, y - s * 0.55]];
      var i;
      ctx.beginPath();
      ctx.moveTo(x, y - s * 0.1); ctx.lineTo(x - s * 0.7, y + s * 0.8);
      ctx.moveTo(x, y - s * 0.1); ctx.lineTo(x + s * 0.7, y + s * 0.8);
      ctx.moveTo(x, y - s * 0.1); ctx.lineTo(x, y - s * 0.9);
      ctx.stroke();
      for (i = 0; i < 3; i++) {
        ctx.beginPath(); ctx.arc(pts[i][0], pts[i][1], s * 0.14, 0, GMS_TAU); ctx.fill();
      }
      ctx.beginPath(); ctx.arc(x, y - s * 0.1, s * 0.10, 0, GMS_TAU); ctx.fill();
    } else {
      /* GPS：3円と交点 */
      ctx.beginPath(); ctx.arc(x - s * 0.3, y - s * 0.25, s * 0.5, 0, GMS_TAU); ctx.stroke();
      ctx.beginPath(); ctx.arc(x + s * 0.3, y - s * 0.25, s * 0.5, 0, GMS_TAU); ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y + s * 0.35, s * 0.5, 0, GMS_TAU); ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y + s * 0.02, s * 0.12, 0, GMS_TAU); ctx.fill();
    }
    ctx.restore();
  }

  function gms5Card(x, y, w, h, title, sub, kind, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = 'rgba(34,34,34,0.26)';
    ctx.lineWidth = Math.max(1, 1.1 * gmsF());
    roundRectPath(x, y, w, h, Math.min(10, w * 0.06));
    ctx.stroke();
    ctx.restore();
    var gs = Math.min(w, h) * 0.22;
    gms5Glyph(kind, x + w * 0.19, y + h * 0.42, gs, alpha);
    text(title, x + w * 0.36, y + h * 0.36, {
      size: Math.max(13, Math.min(gmsVal(), w * 0.15)), weight: 700, align: 'left',
      alpha: alpha, maxWidth: w * 0.60
    });
    text(sub, x + w * 0.36, y + h * 0.68, {
      size: gmsNote(), align: 'left', alpha: alpha * 0.9, color: C.light, maxWidth: w * 0.60
    });
  }

  function gms5RecapDraw(a, p) {
    var narrow = gmsNarrow();
    var hb = gmsHeading(['形を数字に変えると、', 'こんなに活躍する'], a * 0.96, H * 0.06);
    var titles = ['当たり判定', '最寄りエリア', '現在地の特定'];
    var subs = ['円と距離で判定', '境界線で色分け', '3つの円の交点'];
    var i;
    if (narrow) {
      var cw = W * 0.86, chh = H * 0.15, gap = H * 0.026;
      var y0 = Math.max(hb + H * 0.04, H * 0.25);
      for (i = 0; i < 3; i++) {
        gms5Card(W * 0.07, y0 + i * (chh + gap), cw, chh, titles[i], subs[i], i,
          a * gmsCue(p, 0.10 + i * 0.20, 0.34 + i * 0.20));
      }
    } else {
      var gapX = W * 0.02;
      var cardW = (W * 0.88 - gapX * 2) / 3;
      var cardH = Math.min(H * 0.38, H * 0.40);
      var cy0 = Math.max(hb + H * 0.04, H * 0.30);
      for (i = 0; i < 3; i++) {
        gms5Card(W * 0.06 + i * (cardW + gapX), cy0, cardW, cardH, titles[i], subs[i], i,
          a * gmsCue(p, 0.10 + i * 0.20, 0.34 + i * 0.20));
      }
    }
    gmsCaption(narrow ? ['ゲームも、街づくりも、GPSも。', 'すべて形を数字にする力']
      : ['ゲームも、街づくりも、GPSも。すべて形を数字にする力でした'], a * 0.92);
  }

  function gms5CloseDraw(a, p) {
    var narrow = gmsNarrow(), as = gmsAs(), ns = gmsVal(), f = gmsF();
    var hb = gmsHeading(['形の世界と計算の世界を', 'つなぐ架け橋'], a * 0.96, H * 0.06);
    var top = Math.max(hb + H * 0.04, H * 0.26);
    var rvA = gmsCue(p, 0.08, 0.4);
    var rvB = gmsCue(p, 0.3, 0.65);
    var rvC = gmsCue(p, 0.55, 0.9);

    if (narrow) {
      /* 縦に「形 → 数字 → 計算」 */
      var cy1 = top + H * 0.08, cy2 = top + H * 0.22, cy3 = top + H * 0.36;
      gms1Glyph(1, W * 0.22, cy1, W * 0.08, a * rvA);
      text('形', W * 0.42, cy1, { size: ns, weight: 700, align: 'left', alpha: a * rvA, maxWidth: W * 0.4 });
      text('↓ 座標に直す', W * 0.5, (cy1 + cy2) * 0.5, { size: as, color: C.light, alpha: a * rvB, maxWidth: W * 0.7 });
      text('(x, y)   y = ax + b', W * 0.5, cy2, { size: ns, weight: 700, color: C.indigo, alpha: a * rvB, maxWidth: W * 0.9 });
      text('↓ 計算する', W * 0.5, (cy2 + cy3) * 0.5, { size: as, color: C.light, alpha: a * rvC, maxWidth: W * 0.7 });
      text('距離・重なり・位置が分かる', W * 0.5, cy3, { size: ns, weight: 700, color: C.verm, alpha: a * rvC, maxWidth: W * 0.9 });
    } else {
      gms1Glyph(1, W * 0.14, top + H * 0.18, W * 0.052, a * rvA);
      text('形', W * 0.14, top + H * 0.29, { size: ns, weight: 700, alpha: a * rvA, maxWidth: W * 0.16 });
      lineWithArrow(W * 0.20, top + H * 0.18, W * 0.31, top + H * 0.18,
        C.ink, Math.max(1.5, 1.8 * f), a * rvB * 0.8);
      text('数字の式に翻訳', W * 0.47, top + H * 0.10, {
        size: ns, weight: 700, color: C.indigo, alpha: a * rvB, maxWidth: W * 0.32
      });
      text('(x, y) ／ y = a x + b', W * 0.47, top + H * 0.18, {
        size: gmsNote(), color: C.indigo, alpha: a * rvB, maxWidth: W * 0.30
      });
      text('(x − a)² + (y − b)² = r²', W * 0.47, top + H * 0.26, {
        size: gmsNote(), color: C.indigo, alpha: a * rvB, maxWidth: W * 0.30
      });
      lineWithArrow(W * 0.63, top + H * 0.18, W * 0.74, top + H * 0.18,
        C.ink, Math.max(1.5, 1.8 * f), a * rvC * 0.8);
      text('計算して操る', W * 0.87, top + H * 0.10, {
        size: ns, weight: 700, color: C.verm, alpha: a * rvC, maxWidth: W * 0.20
      });
      text('距離・重なり・位置', W * 0.87, top + H * 0.19, {
        size: gmsNote(), color: C.verm, alpha: a * rvC, maxWidth: W * 0.20
      });
    }

    text(narrow ? '図形と式 ＝ 形を数字にする道具'
      : '図形と式 ＝ 目に見える形を、計算できる数字に変える道具',
      W / 2, H * (narrow ? 0.80 : 0.78), {
        size: Math.max(16, 13.5 * f), weight: 700, alpha: a * 0.95, maxWidth: W * 0.94
      });
    gmsCaption(narrow ? ['詳しい計算は、これから学べば大丈夫']
      : ['詳しい計算の仕方は、これから学べば大丈夫'], a * 0.9);
  }

  function gms5Draw(a) {
    if (a <= 0.01) return;
    var k = S.gms5Step | 0, p = S.gms5P || 0;
    if (k === 0) gms5RecapDraw(a, p);
    else gms5CloseDraw(a, p);
  }

  /* ================================================================== */
  /* 体験（gms_hit / gms_shop）の状態とプロンプト                          */
  /* ================================================================== */
  function gmsHitDist() { return Math.abs(clamp(S.gmsHitX, 0.5, 7.5) - GMS_HIT_BX); }

  function gmsHitText() {
    var d = gmsHitDist();
    return 'x = ' + gmsFmt(S.gmsHitX, 1) + ' ／ d = ' + gmsFmt(d, 2) +
      ' ／ r1+r2 = ' + gmsFmt(GMS_HIT_SUM, 1) +
      ' ／ ' + (d <= GMS_HIT_SUM + 1e-9 ? '当たり！' : 'セーフ');
  }
  function gmsShopText() {
    return '店 C の位置 x = ' + gmsFmt(S.gmsShopX, 1) +
      ' ／ 色分けされた最寄りエリアを見比べよう';
  }

  function gmsSetHit(v) {
    S.gmsHitX = clamp(Math.round(v * 10) / 10, 0.5, 7.5);
    gmsHitReadout();
    if (typeof syncCanvasA11y === 'function') syncCanvasA11y();
  }
  function gmsSetShop(v) {
    S.gmsShopX = clamp(Math.round(v * 10) / 10, GMS_SHOP_XMIN, GMS_SHOP_XMAX);
    gmsShopReadout();
    if (typeof syncCanvasA11y === 'function') syncCanvasA11y();
  }

  function gmsHitReadout() {
    if (!readoutEl) return;
    var d = gmsHitDist(), hit = d <= GMS_HIT_SUM + 1e-9;
    var val = '中心の距離 d = ' + gmsFmt(d, 2) + ' ／ 半径の合計 1.8 ／ ' +
      (hit ? '当たり！' : 'セーフ');
    if (readoutEl.textContent !== val) readoutEl.textContent = val;
    if (readoutEl.style) readoutEl.style.color = hit ? C.verm : '';
  }
  function gmsShopReadout() {
    if (!readoutEl) return;
    var val = '店 C x = ' + gmsFmt(S.gmsShopX, 1) + ' ／ 境界線と色分けが変わる';
    if (readoutEl.textContent !== val) readoutEl.textContent = val;
    if (readoutEl.style) readoutEl.style.color = '';
  }

  function gmsSyncReadout() {
    if (!readoutEl) return;
    var k = promptKind();
    if (k === 'gms_hit') gmsHitReadout();
    else if (k === 'gms_shop') gmsShopReadout();
  }

  var GMS_PROMPTS = {
    gms_hit: {
      title: '円を動かして、当たりの瞬間を探そう',
      hint: 'スライダー（または ← → キー）で左の円を動かすと、中心の距離 d が変わります。d が二つの半径の合計 1.8 以下になった瞬間が「当たり」です。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: '左の円の位置',
        min: 0.5, max: 7.5, step: 0.1,
        get: function () { return S.gmsHitX; },
        set: function (v) { gmsSetHit(v); },
        format: function (v) { return gmsFmt(v, 1); },
        valueText: function () { return gmsHitText(); }
      },
      onShow: function () {
        if (nValue) nValue.textContent = gmsFmt(S.gmsHitX, 1);
      },
      readout: function () { gmsSyncReadout(); }
    },
    gms_shop: {
      title: 'お店の位置を動かして、境界線を変えてみよう',
      hint: 'スライダー（または ← → キー）で上の店 C を左右に動かすと、3本の境界線と色分けされた最寄りエリアの形が変わります。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: '上の店 C の位置',
        min: GMS_SHOP_XMIN, max: GMS_SHOP_XMAX, step: 0.1,
        get: function () { return S.gmsShopX; },
        set: function (v) { gmsSetShop(v); },
        format: function (v) { return gmsFmt(v, 1); },
        valueText: function () { return gmsShopText(); }
      },
      onShow: function () {
        if (nValue) nValue.textContent = gmsFmt(S.gmsShopX, 1);
      },
      readout: function () { gmsSyncReadout(); }
    }
  };

  /* ================================================================== */
  /* 13ステップ                                                          */
  /* ================================================================== */
  var STEPS_GEOM_STD = [
    /* ---- Scene 1：図形と式ってざっくり何？ ---- */
    {
      id: 'gms1-def', unit: 'geom_std', scene: 1, dur: 10000, voiceAt: 0.25,
      speech: '図形と式は、ざっくり言うと「図形や位置を、数字の番地と式に翻訳して、コンピュータが計算で扱えるようにする」ための道具です。',
      enter: function () { gms1Enter(0); },
      tick: function (p, ms) { gms1Tick(0, ms); }
    },
    {
      id: 'gms1-why', unit: 'geom_std', scene: 1, dur: 9500, voiceAt: 0.25,
      speech: 'コンピュータは目で絵を見ているわけではありません。点も線も丸もすべて数字の地図に変えるから、距離も重なりも毎秒何十回と正確に計算できるんです。',
      enter: function () { gms1Enter(1); },
      tick: function (p, ms) { gms1Tick(1, ms); }
    },
    {
      id: 'gms1-bridge', unit: 'geom_std', scene: 1, dur: 8000, voiceAt: 0.25,
      speech: '細かい式の暗記は今は知らなくて大丈夫。「形を数字に直せば、計算で距離や場所が分かる」とだけ知っていれば、世の中の活躍が見えてきます。',
      enter: function () { gms1Enter(2); },
      tick: function (p, ms) { gms1Tick(2, ms); }
    },
    /* ---- Scene 2：ゲームの当たり判定と、自動運転の車線キープ ---- */
    {
      id: 'gms2-hit', unit: 'geom_std', scene: 2, dur: 10000, voiceAt: 0.25,
      speech: 'アクションゲームでキャラが敵や弾にぶつかったかどうか。コンピュータは絵を見ず、二つの円の中心の距離が「二つの半径を足した長さ以下か」だけを計算して一瞬で判定しています。',
      enter: function () { gms2Enter(0); },
      tick: function (p, ms) { gms2Tick(0, ms); }
    },
    {
      id: 'gms2-play', unit: 'geom_std', scene: 2, dur: 8000, voiceAt: 0.25,
      interactive: true, interactiveKind: 'gms_hit',
      speech: '左の円を左右に動かして、中心の距離と半径の合計がちょうど重なって当たりになる瞬間を確かめてみましょう。',
      enter: function () { gms2Enter(1); },
      tick: function (p, ms) { gms2Tick(1, ms); }
    },
    {
      id: 'gms2-lane', unit: 'geom_std', scene: 2, dur: 9500, voiceAt: 0.25,
      speech: '自動運転の車が車線の真ん中を走り続けるときも、車から白線へ垂直に下ろした最短距離を毎瞬間計算して、ズレを自動で直しているんです。',
      enter: function () { gms2Enter(2); },
      tick: function (p, ms) { gms2Tick(2, ms); }
    },
    /* ---- Scene 3：一番近いお店を決める「縄張り地図」 ---- */
    {
      id: 'gms3-voronoi', unit: 'geom_std', scene: 3, dur: 10000, voiceAt: 0.25,
      speech: '二つのお店からちょうど同じ距離にある点を集めると、どちらが近いかの境界線になります。お店が三つ以上に増えても、街を最寄りエリアごとに一発で色分けできるんです。',
      enter: function () { gms3Enter(0); },
      tick: function (p, ms) { gms3Tick(0, ms); }
    },
    {
      id: 'gms3-play', unit: 'geom_std', scene: 3, dur: 8000, voiceAt: 0.25,
      interactive: true, interactiveKind: 'gms_shop',
      speech: '上のお店の位置を左右に動かして、どのエリアがどのお店に近いか境界線が変わる様子を試してみましょう。',
      enter: function () { gms3Enter(1); },
      tick: function (p, ms) { gms3Tick(1, ms); }
    },
    {
      id: 'gms3-city', unit: 'geom_std', scene: 3, dur: 9000, voiceAt: 0.25,
      speech: 'この最寄りエリア分けの地図は、コンビニの出店計画や、救急車の担当エリア決め、スマホの電波基地局の配置など、街づくりのあちこちで使われています。',
      enter: function () { gms3Enter(2); },
      tick: function (p, ms) { gms3Tick(2, ms); }
    },
    /* ---- Scene 4：GPSで現在地を突き止め、一番もうかる計画を選ぶ ---- */
    {
      id: 'gms4-gps', unit: 'geom_std', scene: 4, dur: 11500, voiceAt: 0.25,
      speech: 'スマホのGPSは、衛星から届く電波の時間で衛星までの距離を測ります。距離が同じ場所は円になりますが、衛星一つでは円周上のどこか、二つ重ねても交点が二か所残ってしまいます。そこで三つ目の円を重ねて、現在地をたった一点に絞り込んでいるんです。',
      enter: function () { gms4Enter(0); },
      tick: function (p, ms) { gms4Tick(0, ms); }
    },
    {
      id: 'gms4-plan', unit: 'geom_std', scene: 4, dur: 11500, voiceAt: 0.25,
      speech: '工場の生産計画でも、たとえば二つの商品を何個ずつ作るかを横と縦の座標に取ると、材料や時間の在庫以内におさまる組み合わせが図形のエリアになります。そのエリアの角を調べるだけで、一番利益が大きい計画を見つけ出せるんです。',
      enter: function () { gms4Enter(1); },
      tick: function (p, ms) { gms4Tick(1, ms); }
    },
    /* ---- Scene 5：まとめ ---- */
    {
      id: 'gms5-recap', unit: 'geom_std', scene: 5, dur: 9500, voiceAt: 0.25,
      speech: 'ゲームの当たり判定や自動運転も、街の最寄りエリア分けも、GPSの現在地特定も。すべて形を数字の地図に翻訳する図形と式の力でした。',
      enter: function () { gms5Enter(0); },
      tick: function (p, ms) { gms5Tick(0, ms); }
    },
    {
      id: 'gms5-close', unit: 'geom_std', scene: 5, dur: 8000, voiceAt: 0.25,
      speech: '詳しい計算の仕方はこれから学べば大丈夫。図形と式は、目に見える形の世界をコンピュータの計算につなぐ架け橋です。',
      enter: function () { gms5Enter(1); },
      tick: function (p, ms) { gms5Tick(1, ms); }
    }
  ];

  /* ================================================================== */
  /* 高校数学メモ（シーンごとに平易なひとこと）                            */
  /* ================================================================== */
  var GMS_MATH_NOTES = {
    1: {
      title: '座標：形を数字にする番地',
      eqs: '点 A = (x, y) ／ 2点間の距離 = √((x₂−x₁)² + (y₂−y₁)²)\n直線：y = a x + b ／ 円：(x − a)² + (y − b)² = r²',
      body: '平面に縦横の目盛りを引くと、すべての点が2つの数字で表せます。これが「形を式にする」出発点です。'
    },
    2: {
      title: '円と距離で当たり判定',
      eqs: '中心間の距離 d = √((x₂−x₁)² + (y₂−y₁)²)\n当たり：d ≤ r₁ + r₂ ／ 点と直線の距離：|a x₀ + b y₀ + c| / √(a² + b²)',
      body: '円どうしの接触は半径の和と距離の比較だけで分かります。線との距離も、垂直に下ろした長さを計算すれば求まります。'
    },
    3: {
      title: '垂直二等分線とボロノイ図',
      eqs: '2点 A, B から等距離：|P − A| = |P − B|\n境界は線形：2(B − A)·P = |B|² − |A|²',
      body: '「どこからも一番近い」を集めると、街は最寄りエリアに分割されます。境界線は必ず2点を結ぶ線分の垂直二等分線です。'
    },
    4: {
      title: '円の交点と、条件の領域',
      eqs: '距離 = 速さ × 時間 → 円が決まる\n3円の共通交点 = 現在地\n条件：a x + b y ≤ c を満たす領域の角で利益が最大',
      body: '円を重ねれば位置が1点に決まり、不等式を重ねれば「作れる範囲」が図形になります。どちらも形を式で扱う応用です。'
    },
    5: {
      title: '形と数字をつなぐ道具',
      eqs: '形 → 座標・式 → 距離・重なり・位置\n当たり判定 ／ 最寄りエリア ／ 現在地 ／ 生産計画',
      body: '図形と式の本質は「見える形を、計算できる数字に翻訳すること」。翻訳さえできれば、あとはコンピュータが高速に計算してくれます。'
    }
  };

  /* ================================================================== */
  /* ミッション（体験のお題）                                             */
  /* ================================================================== */
  var GMS_MISSION_GOALS = {
    gms_hit: {
      goal: 'お題：左の円を動かして、中心の距離 d が半径の合計 1.8 以下になる「当たり」を作ろう',
      clearText: 'クリア！d ≤ 1.8 になって、二つの円が重なった！',
      check: function () { return gmsHitDist() <= GMS_HIT_SUM + 1e-9; }
    },
    gms_shop: {
      goal: 'お題：上の店 C を左右に動かして、真ん中のエリアの形が大きく変わる位置を探そう',
      clearText: 'クリア！店 C の位置で最寄りエリアの境界が大きく動いた！',
      check: function () {
        return S.gmsShopX <= GMS_SHOP_XMIN + 0.3 || S.gmsShopX >= GMS_SHOP_XMAX - 0.3;
      }
    }
  };

  /* ================================================================== */
  /* 登録                                                                */
  /* ================================================================== */
  gmsResetAll();

  registerExternalUnit({
    key: 'geom_std',
    order: 12,
    hiddenCard: true,
    total: 5,
    title: '図形と式 — 形と位置を「数字の地図」に翻訳する道具',
    short: '図形と式',
    sub: '— 絵を数字に変えて、距離や位置を計算する',
    sceneTitles: {
      1: '図形と式ってざっくり何？',
      2: 'ゲームの当たり判定と、自動運転の車線キープ',
      3: '一番近いお店を決める「縄張り地図」',
      4: 'GPSで現在地を突き止め、一番もうかる計画を選ぶ',
      5: 'まとめ：形を数字に変えれば世界を操れる'
    },
    endTitle: '形を数字に変えれば世界を操れる',
    endText: 'ゲームの当たり判定や自動運転も、街の最寄りエリア分けも、GPSの現在地特定も。すべて形を数字の地図に翻訳する図形と式の力でした。',
    canvasLabel: '手描き風のアニメーション。座標の上の点・直線・円と数字、2つの円の距離による当たり判定、車線と車のズレの距離、3店舗の最寄りエリアの色分け、3つの円が交わるGPS、条件の領域から選ぶ生産計画、まとめの3枚のカードを5つのシーンで表示します。',
    /* 厳密版（geom）の事例図鑑アイコンをそのまま使う。未登録なら null */
    exGlyph: function (a, b, c, d, e) {
      return UNITS.geom && UNITS.geom.exGlyph ? UNITS.geom.exGlyph(a, b, c, d, e) : null;
    },
    steps: STEPS_GEOM_STD,
    audioMs: STD_AUDIO_MS,
    prompts: GMS_PROMPTS,
    mathNotes: GMS_MATH_NOTES,
    missionGoals: GMS_MISSION_GOALS,
    draw: function () {
      if (S.gms1A > 0.01) gms1Draw(S.gms1A);
      if (S.gms2A > 0.01) gms2Draw(S.gms2A);
      if (S.gms3A > 0.01) gms3Draw(S.gms3A);
      if (S.gms4A > 0.01) gms4Draw(S.gms4A);
      if (S.gms5A > 0.01) gms5Draw(S.gms5A);
    },
    resetState: function () { gmsResetAll(); },
    resetStep: function (st) { gmsResetStep(st); },
    alphas: [
      ['gms1A', 'gms1AT'], ['gms2A', 'gms2AT'], ['gms3A', 'gms3AT'],
      ['gms4A', 'gms4AT'], ['gms5A', 'gms5AT']
    ]
  });
}());
