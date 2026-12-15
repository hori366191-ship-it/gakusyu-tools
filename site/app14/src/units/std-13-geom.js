/* ================================================================== */
/* 単元13（標準版）「図形と式 — 形と位置を「数字の地図」に翻訳する道具」   */
/*   src/units/std-13-geom.js                                          */
/*   厳密版 geom.js とは完全に分離したキー・状態・プロンプトを使う。      */
/*   （key: geom_std / S.gms* / ステップID gms1-* 〜 gms5-* /            */
/*     プロンプト gms_hit・gms_shop / アルファ S.gms1A〜S.gms5A）        */
/*   build.mjs が template.html の IIFE 内（registerExternalUnit の位置） */
/*   へ結合する独立した断片。外側とは registerExternalUnit だけでつながる。 */
/* ================================================================== */
(function () {
  'use strict';

  var GMS_TAU = Math.PI * 2;

  /* ------------------------------------------------------------------ */
  /* 音声の実測長（build 時に自動で埋まる。空なら dur だけで進行する）     */
  /* ------------------------------------------------------------------ */
  var STD_AUDIO_MS = {
    /*__AUTO_AUDIO_MS__*/
    'gms1-hook': 25500,
    'gms1-dist': 30516,
    'gms1-circle': 26364,
    'gms2-hit': 30612,
    'gms2-play': 15468,
    'gms2-gps': 36996,
    'gms3-bisect': 29004,
    'gms3-voronoi': 31212,
    'gms3-play': 10812,
    'gms4-cond': 30780,
    'gms4-profit': 39156,
    'gms4-grid': 26460,
    'gms5-wrap': 27440,
  };

  /* 各ステップの設計尺（tick の進み具合を ms から決める） */
  var G1_DUR = [26600, 27200, 25800];
  var G2_DUR = [29300, 15000, 34500];
  var G3_DUR = [26900, 29600, 15000];
  var G4_DUR = [28900, 37400, 27400];
  var G5_DUR = [25200];

  /* ------------------------------------------------------------------ */
  /* 数値モデル（図解の単一ソース）                                      */
  /* ------------------------------------------------------------------ */
  /* Scene 2：当たり判定（プレイヤー円が左右に動く／敵は固定） */
  var GMS_HIT_BX = 5.0, GMS_HIT_BY = 3.0;
  var GMS_HIT_RA = 0.9, GMS_HIT_RB = 0.9;
  var GMS_HIT_SUM = GMS_HIT_RA + GMS_HIT_RB;      /* 1.8 */
  var GMS_HIT_XMIN = 0.5, GMS_HIT_XMAX = 7.5;
  var GMS_HIT_DMAX = 4.6;                          /* 距離バーの満量 */

  /* Scene 2：GPS（3衛星の円と現在地） */
  var GMS_GPS_P = [5.2, 3.0];
  var GMS_GPS_S = [[1.5, 6.4], [8.7, 6.2], [4.8, 0.7]];

  /* Scene 3：5店舗（C だけスライダーで左右に動く） */
  var GMS_SITES = [[1.4, 6.9], [8.6, 6.9], [5.0, 6.6], [2.2, 1.2], [6.6, 3.6]];
  var GMS_SHOP_NAMES = ['A', 'B', 'C', 'D', 'E'];
  var GMS_SHOP_COLORS = ['#2B5B84', '#C89B3C', '#D94E41', '#4E8F6A', '#8A5AA8'];
  var GMS_SHOP_CY = 6.6, GMS_SHOP_XMIN = 3.4, GMS_SHOP_XMAX = 6.6;
  var GMS_MAP = [[0, 0], [10, 0], [10, 8], [0, 8]];

  /* Scene 4：生産計画（ケーキ x 個・クッキー y 個） */
  var GMS_LP_FLOUR = { a: 2, b: 3, c: 20 };        /* 小麦粉：2x + 3y ≦ 20 */
  var GMS_LP_TIME = { a: 4, b: 1, c: 19 };         /* 時間：4x + y ≦ 19 */
  var GMS_LP_CORNER = [3.7, 4.2];                  /* 2直線の交点（エリアの角） */
  var GMS_LP_PROFIT = [840, 260];                  /* ケーキ840円・クッキー260円 */
  var GMS_LP_MAXY = (GMS_LP_PROFIT[0] * 3.7 + GMS_LP_PROFIT[1] * 4.2); /* 4200 */
  var GMS_LP_POLY = [[0, 0], [4.75, 0], [3.7, 4.2], [0, 20 / 3]];
  var GMS_LP_LEVELS = [1000, 2000, 3000, 4200];
  var GMS_LP_GRID_PTS = [
    { x: 3, y: 3, ok: true }, { x: 3, y: 4, ok: true }, { x: 4, y: 3, ok: true },
    { x: 4, y: 4, ok: false }, { x: 2, y: 3, ok: true }
  ];

  /* ------------------------------------------------------------------ */
  /* 文字サイズと小さな道具（1280 で 軸11px・数値14px・見出し16px 以上）   */
  /* ------------------------------------------------------------------ */
  function gmsF() { return fx(); }
  function gmsNarrow() { return W < 560; }
  function gmsAs() { return fsAxis(); }
  function gmsNote() { return fsNote(); }
  function gmsVal() { return fsValue(); }
  function gmsLW() { return Math.max(1.3, 1.45 * gmsF()); }
  function gmsCue(p, a, b) { return clamp((p - a) / ((b - a) || 1), 0, 1); }
  function gmsFmt(v, n) { return Number(v).toFixed(n == null ? 1 : n); }

  /* 見出しサイズ（狭幅でも縮めすぎず、はみ出すときだけ fit で抑える） */
  function gmsHeadSize(txt) {
    var base = Math.max(16, 14.5 * gmsF());
    if (!txt) return base;
    var fit = (W * 0.94) / Math.max(1, String(txt).length) * 1.02;
    return Math.max(12, Math.min(19, Math.min(base, fit)));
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
    if (g.u * step < 22) return;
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

  function gmsDiscFill(cx, cy, r, color, a) {
    if (a <= 0.01 || r < 0.5) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, GMS_TAU);
    ctx.fill();
    ctx.restore();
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

  function gmsCirclePts(cx, cy, r, a0, a1, n) {
    var pts = [], i, t;
    n = n || 48;
    for (i = 0; i <= n; i++) {
      t = a0 + (a1 - a0) * (i / n);
      pts.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]);
    }
    return pts;
  }

  /* 円弧を frac まで描く（円周の進み具合） */
  function gmsArc(cx, cy, r, frac, color, a, width, dash) {
    if (a <= 0.01 || r < 1) return;
    var f = clamp(frac, 0, 1);
    if (f <= 0.004) return;
    var n = Math.max(10, Math.round(72 * f));
    var pts = gmsCirclePts(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + GMS_TAU * f, n);
    inkPts(pts, {
      color: color || C.ink, width: width == null ? gmsLW() : width,
      jitter: 0.22, seed: 61, alpha: a, dash: dash
    });
  }

  /* 破線の円（当たり判定の見えない円など） */
  function gmsDashedCircle(cx, cy, r, color, a, width) {
    if (a <= 0.01 || r < 1) return;
    var pts = gmsCirclePts(cx, cy, r, 0, GMS_TAU, 72);
    inkPts(pts, {
      color: color, width: width == null ? gmsLW() : width,
      jitter: 0.2, seed: 53, alpha: a, dash: [5, 5]
    });
  }

  function gmsRectFill(x, y, w, h, color, a, r) {
    if (a <= 0.01 || w <= 0 || h <= 0) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = color;
    roundRectPath(x, y, w, h, r == null ? 8 : r);
    ctx.fill();
    ctx.restore();
  }

  function gmsRectInk(x, y, w, h, color, a, width, dash) {
    if (a <= 0.01 || w <= 0 || h <= 0) return;
    inkPts([[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]], {
      color: color || C.ink, width: width == null ? gmsLW() : width,
      jitter: 0.32, seed: 21, alpha: a, dash: dash
    });
  }

  /* 火花（当たり演出） */
  function gmsSpark(cx, cy, r, color, a, seed) {
    if (a <= 0.01 || r < 2) return;
    for (var i = 0; i < 8; i++) {
      var t = -Math.PI / 2 + GMS_TAU * i / 8 + (seed || 0) * 0.15;
      inkPts([
        [cx + Math.cos(t) * r * 0.72, cy + Math.sin(t) * r * 0.72],
        [cx + Math.cos(t) * r, cy + Math.sin(t) * r]
      ], {
        color: color, width: Math.max(1.2, 1.6 * gmsF()),
        jitter: 0.2, seed: 71 + i, alpha: a
      });
    }
    gmsDiscFill(cx, cy, r * 0.26, color, a * 0.6);
  }

  /* 半平面で多角形を切り取る（n・(P − A) ≦ 0 の側だけ残す） */
  function gmsClipPoly(poly, ax, ay, nx, ny) {
    var out = [], n = poly.length, i, prev, cur, d1, d2, t;
    if (n < 3) return out;
    for (i = 0; i < n; i++) {
      cur = poly[i];
      prev = poly[(i + n - 1) % n];
      d1 = nx * (prev[0] - ax) + ny * (prev[1] - ay);
      d2 = nx * (cur[0] - ax) + ny * (cur[1] - ay);
      if (d1 <= 0 && d2 <= 0) {
        out.push([cur[0], cur[1]]);
      } else if (d1 > 0 && d2 > 0) {
        /* 両方とも外側：何も足さない */
      } else {
        t = d1 / (d1 - d2);
        out.push([prev[0] + (cur[0] - prev[0]) * t, prev[1] + (cur[1] - prev[1]) * t]);
        if (d2 <= 0) out.push([cur[0], cur[1]]);
      }
    }
    return out;
  }

  /* ボロノイの1区画（店 i の縄張り） */
  function gmsCell(box, sites, i) {
    var poly = box.slice(), j, mx, my;
    for (j = 0; j < sites.length; j++) {
      if (j === i) continue;
      mx = (sites[i][0] + sites[j][0]) / 2;
      my = (sites[i][1] + sites[j][1]) / 2;
      poly = gmsClipPoly(poly, mx, my, sites[j][0] - sites[i][0], sites[j][1] - sites[i][1]);
      if (poly.length < 3) return [];
    }
    return poly;
  }

  function gmsArea(pts) {
    var s = 0, n = pts.length, i;
    if (n < 3) return 0;
    for (i = 0; i < n; i++) {
      s += pts[i][0] * pts[(i + 1) % n][1] - pts[(i + 1) % n][0] * pts[i][1];
    }
    return Math.abs(s) / 2;
  }

  function gmsMapPts(g, poly) {
    var out = [], i;
    for (i = 0; i < poly.length; i++) out.push([g.px(poly[i][0]), g.py(poly[i][1])]);
    return out;
  }

  /* 2円の交点（0〜2個） */
  function gmsCircleInts(c1, r1, c2, r2) {
    var dx = c2[0] - c1[0], dy = c2[1] - c1[1];
    var d = Math.sqrt(dx * dx + dy * dy);
    if (d < 1e-6 || d > r1 + r2 || d < Math.abs(r1 - r2)) return [];
    var aa = (r1 * r1 - r2 * r2 + d * d) / (2 * d);
    var hh = Math.sqrt(Math.max(0, r1 * r1 - aa * aa));
    var mx = c1[0] + dx * aa / d, my = c1[1] + dy * aa / d;
    return [
      [mx + dy * hh / d, my - dx * hh / d],
      [mx - dy * hh / d, my + dx * hh / d]
    ];
  }

  /* キャラクター風の丸いアイコン（ゲーム画面の人物） */
  function gmsSprite(cx, cy, r, color, a, hit) {
    if (a <= 0.01 || r < 2) return;
    gmsDiscFill(cx, cy, r, color, a * (hit ? 1 : 0.2));
    gmsArc(cx, cy, r, 1, color, a, Math.max(1.2, 1.6 * gmsF()));
    var er = Math.max(1.1, r * 0.11);
    gmsDot(cx - r * 0.3, cy - r * 0.12, er, C.ink, a * 0.75);
    gmsDot(cx + r * 0.3, cy - r * 0.12, er, C.ink, a * 0.75);
    inkPts([[cx - r * 0.28, cy + r * 0.34], [cx, cy + r * 0.5], [cx + r * 0.28, cy + r * 0.34]], {
      color: C.ink, width: Math.max(1, 1.1 * gmsF()), jitter: 0.1, seed: 13, alpha: a * 0.7
    });
  }

  /* 小さな札（図の注記用） */
  function gmsTag(str, x, y, color, a, opt) {
    if (a <= 0.01) return;
    opt = opt || {};
    pill([str], x, y, {
      size: opt.size == null ? gmsNote() : opt.size,
      color: color || C.ink, bg: opt.bg || C.cream,
      border: opt.border === false ? null : (color || C.ink),
      alpha: a, maxW: opt.maxW == null ? W * 0.7 : opt.maxW
    });
  }

  /* ================================================================== */
  /* 状態（gms 接頭辞だけを触る）                                         */
  /* ================================================================== */
  function gmsResetAll() {
    var i;
    for (i = 1; i <= 5; i++) { S['gms' + i + 'A'] = 0; S['gms' + i + 'AT'] = 0; }
    S.gmsHitX = 1.5;
    S.gmsShopX = 5.0;
    gms1Reset(); gms2Reset(); gms3Reset(); gms4Reset(); gms5Reset();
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
    for (var i = 1; i <= 5; i++) S['gms' + i + 'AT'] = (n === i) ? 1 : 0;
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

  /* シーン進行（tick）: 実測音声長から得られる進捗 p があればそれを優先し、なければ経過時間 ms で補完する */
  function gmsTick(n, k, ms, p, durs) {
    S['gms' + n + 'Step'] = k;
    S['gms' + n + 'P'] = (p != null && isFinite(p)) ? clamp(p, 0, 1) : clamp((ms || 0) / (durs[k] || 25000), 0, 1);
    return S['gms' + n + 'P'];
  }
  function gms1Tick(step, ms, p) { return gmsTick(1, step, ms, p, G1_DUR); }
  function gms2Tick(step, ms, p) { return gmsTick(2, step, ms, p, G2_DUR); }
  function gms3Tick(step, ms, p) { return gmsTick(3, step, ms, p, G3_DUR); }
  function gms4Tick(step, ms, p) { return gmsTick(4, step, ms, p, G4_DUR); }
  function gms5Tick(step, ms, p) { return gmsTick(5, step, ms, p, G5_DUR); }

  function gmsBot(reserve) {
    return H * 0.90 - (reserve ? sliderReserve() : 0);
  }

  /* ================================================================== */
  /* Scene 1：目を持たないコンピュータに「形」を教える発明                  */
  /* ================================================================== */
  /* 1-1：ゲーム画面（左）とコンピュータの頭の中（右） */
  function gmsHookGame(x, y, w, h, a, p) {
    if (a <= 0.01) return;
    var f = gmsF(), ns = gmsNote();
    gmsRectFill(x, y, w, h, C.paper, a * 0.55, 10);
    gmsRectInk(x, y, w, h, C.ink, a * 0.5);
    text('ゲーム画面', x + w * 0.5, y + h * 0.11, {
      size: ns, weight: 700, color: C.light, alpha: a, maxWidth: w * 0.7
    });
    var ground = y + h * 0.74;
    inkPts([[x + w * 0.06, ground], [x + w * 0.94, ground]], {
      color: C.light, width: Math.max(1, 1.1 * f), jitter: 0.2, seed: 3, alpha: a * 0.6
    });
    var r = Math.min(w * 0.13, h * 0.17);
    var k = smoothstep(clamp((p - 0.12) / 0.42, 0, 1));
    var px = x + w * (0.22 + 0.30 * k);
    var ex = x + w * 0.70;
    var cy = ground - r * 0.95;
    var hit = p > 0.58;
    gmsSprite(px, cy, r, C.indigo, a, false);
    gmsSprite(ex, cy, r * 1.06, C.verm, a, false);
    text('キャラ', px, ground + ns * 0.95, { size: ns, alpha: a * 0.9, maxWidth: w * 0.3 });
    text('敵', ex, ground + ns * 0.95, { size: ns, alpha: a * 0.9, maxWidth: w * 0.3 });
    if (hit) {
      var fl = 0.30 + 0.18 * Math.sin(clamp(p, 0.58, 1) * 26);
      gmsRectFill(x, y, w, h, C.verm, a * fl, 10);
      var mx = (px + ex) / 2;
      gmsSpark(mx, cy, r * 1.5, C.verm, a, 2);
      gmsTag('ダメージ −12', x + w * 0.5, y + h * 0.24, C.verm, a);
    }
  }

  /* 1-1：コンピュータの頭の中（方眼紙と数字だけ） */
  function gmsHookMind(x, y, w, h, a, p) {
    if (a <= 0.01) return;
    var ns = gmsNote(), vs = gmsVal();
    gmsRectFill(x, y, w, h, C.paper, a * 0.55, 10);
    gmsRectInk(x, y, w, h, C.ink, a * 0.5);
    text('コンピュータの頭の中', x + w * 0.5, y + h * 0.11, {
      size: ns, weight: 700, color: C.light, alpha: a, maxWidth: w * 0.86
    });
    var inner = { x0: x + w * 0.1, y0: y + h * 0.22, w: w * 0.8, h: h * 0.66 };
    var g = gmsPlane(inner, 0, 7, 0, 9);
    gmsGrid(g, a * 0.9, 1);
    gmsAxes(g, a * 0.8);
    var A = [3, 4], B = [6, 8];
    var rvA = p > 0.35 ? 1 : 0.2;
    gmsDot(g.px(A[0]), g.py(A[1]), Math.max(2.4, 3 * gmsF()), C.indigo, a * rvA);
    gmsDot(g.px(B[0]), g.py(B[1]), Math.max(2.4, 3 * gmsF()), C.verm, a * rvA);
    text('(3, 4)', g.px(A[0]) - ns * 0.5, g.py(A[1]) + ns * 1.5, {
      size: vs, weight: 700, color: C.indigo, alpha: a * rvA, align: 'right', maxWidth: w * 0.32
    });
    text('(6, 8)', g.px(B[0]) + ns * 0.5, g.py(B[1]) - ns * 1.3, {
      size: vs, weight: 700, color: C.verm, alpha: a * rvA, align: 'left', maxWidth: w * 0.32
    });
    text('絵は見えない。数字だけ', x + w * 0.5, y + h * 0.94, {
      size: ns, alpha: a * 0.85, maxWidth: w * 0.9
    });
  }

  function gms1HookDraw(a, p) {
    var narrow = gmsNarrow();
    var hb = gmsHeading(['目がないのに', '「ぶつかった」と分かる？'], a * 0.96, H * 0.05);
    var strip = gmsTopStrip(['形と位置は「番地（座標）」に翻訳できる'],
      a * gmsCue(p, 0.04, 0.18), Math.max(hb + H * 0.02, H * 0.15));
    var top = strip + H * 0.01, bot = gmsBot(false);
    var x0 = W * 0.06, w = W * 0.88;
    if (narrow) {
      var gap = Math.max(30, H * 0.07);
      var ph = (bot - top - gap) / 2;
      gmsHookGame(x0, top, w, ph, a * gmsCue(p, 0.06, 0.24), p);
      gmsHookMind(x0, top + ph + gap, w, ph, a * gmsCue(p, 0.42, 0.6), p);
      var ay = top + ph + gap * 0.5;
      lineWithArrow(W * 0.5, ay - gap * 0.28, W * 0.5, ay + gap * 0.28, C.verm, Math.max(1.2, 1.5 * gmsF()), a * 0.85);
      text('数字に翻訳！', W * 0.5 + gmsNote() * 0.9, ay, {
        size: gmsNote(), weight: 700, color: C.verm, alpha: a * gmsCue(p, 0.5, 0.7),
        align: 'left', maxWidth: W * 0.44
      });
    } else {
      var pw = W * 0.40;
      gmsHookGame(x0, top, pw, bot - top, a * gmsCue(p, 0.06, 0.24), p);
      gmsHookMind(W * 0.54, top, pw, bot - top, a * gmsCue(p, 0.42, 0.6), p);
      var mx = W * 0.50, my = (top + bot) / 2;
      lineWithArrow(mx - W * 0.03, my, mx + W * 0.03, my, C.verm, Math.max(1.3, 1.6 * gmsF()), a * 0.85);
      text('数字の番地に翻訳！', mx, my - gmsNote() * 1.3, {
        size: gmsNote(), weight: 700, color: C.verm, alpha: a * gmsCue(p, 0.5, 0.7),
        maxWidth: W * 0.5
      });
    }
    /* 下部結論は「番地翻訳の秘密」を語る S7 でフェードイン */
    gmsCaption(['コンピュータは絵ではなく、数字の地図を見ている'], a * 0.9 * gmsCue(p, 0.72, 0.86));
  }

  /* 1-2：横の差・縦の差 → 斜めの距離 */
  function gms1DistDraw(a, p) {
    var narrow = gmsNarrow(), as = gmsAs(), ns = gmsNote(), vs = gmsVal();
    var hb = gmsHeading(['横の差と縦の差から', '斜めの距離を1発で'], a * 0.96, H * 0.05);
    var rNum = gmsCue(p, 0.42, 0.66);
    var strip = gmsTopStrip([
      '3² ＋ 4² ＝ 9 ＋ 16 ＝ 25 → 距離 5！',
      '直角三角形の三平方の定理で、斜めも計算できる'
    ], a * gmsCue(p, 0.3, 0.5), Math.max(hb + H * 0.02, H * 0.15));
    var box = gmsBox(strip + H * 0.01, gmsBot(false), 0.08, 0.92);
    var g = gmsPlane(box, 0, 6, 0, 6);
    gmsGrid(g, a, 1);
    gmsAxes(g, a);
    gmsTicks(g, a);

    var A = [1, 1], B = [4, 5], C1 = [4, 1];
    /* 横差・縦差・斜辺は数値を読み上げる S3 に寄せ、先走りを抑える */
    var rBase = gmsCue(p, 0.28, 0.44);
    var rVert = gmsCue(p, 0.38, 0.54);
    var rHyp = gmsCue(p, 0.46, 0.68);
    var f = gmsF();

    var segB = [[g.px(A[0]), g.py(A[1])], [g.px(C1[0]), g.py(C1[1])]];
    var segV = [[g.px(C1[0]), g.py(C1[1])], [g.px(B[0]), g.py(B[1])]];
    inkPts(gmsPartial(segB, rBase), {
      color: C.indigo, width: Math.max(1.6, 2 * f), jitter: 0.3, seed: 31, alpha: a * (rBase > 0 ? 1 : 0)
    });
    inkPts(gmsPartial(segV, rVert), {
      color: C.verm, width: Math.max(1.6, 2 * f), jitter: 0.3, seed: 32, alpha: a * (rVert > 0 ? 1 : 0)
    });
    inkPts(gmsPartial([[g.px(A[0]), g.py(A[1])], [g.px(B[0]), g.py(B[1])]], rHyp), {
      color: C.ink, width: Math.max(2, 2.6 * f), jitter: 0.3, seed: 33, alpha: a * (rHyp > 0 ? 1 : 0)
    });
    /* 直角の印 */
    var q = Math.min(g.u * 0.42, 22);
    inkPts([[g.px(C1[0]) - q, g.py(C1[1])], [g.px(C1[0]) - q, g.py(C1[1]) - q], [g.px(C1[0]), g.py(C1[1]) - q]], {
      color: C.light, width: Math.max(1, 1.1 * f), jitter: 0.1, seed: 34, alpha: a * rBase
    });

    gmsDot(g.px(A[0]), g.py(A[1]), Math.max(2.6, 3.2 * f), C.ink, a);
    gmsDot(g.px(B[0]), g.py(B[1]), Math.max(2.6, 3.2 * f), C.ink, a * rBase);
    text('A (1, 1)', g.px(A[0]), g.py(A[1]) + ns * 1.7, {
      size: vs, weight: 700, alpha: a, maxWidth: W * 0.34
    });
    text('B (4, 5)', g.px(B[0]) + ns * 0.4, g.py(B[1]) - ns * 1.2, {
      size: vs, weight: 700, alpha: a * rBase, align: 'left', maxWidth: W * 0.34
    });
    text('差 ＝ 3', (g.px(A[0]) + g.px(C1[0])) / 2, g.py(C1[1]) - ns * 1.2, {
      size: vs, weight: 700, color: C.indigo, alpha: a * rBase, maxWidth: g.u * 3
    });
    text('差 ＝ 4', g.px(C1[0]) + ns * 0.7, (g.py(C1[1]) + g.py(B[1])) / 2, {
      size: vs, weight: 700, color: C.verm, alpha: a * rVert, align: 'left', maxWidth: W * 0.3
    });
    var hx = (g.px(A[0]) + g.px(B[0])) / 2 - ns * 1.1, hy = (g.py(A[1]) + g.py(B[1])) / 2 + ns * 0.6;
    text('距離 5', hx, hy, {
      size: vs, weight: 700, color: C.ink, alpha: a * rNum, maxWidth: W * 0.34
    });
    if (narrow) {
      gmsCaption(['3² ＋ 4² ＝ 25', '→ 斜めの距離は 5'], a * gmsCue(p, 0.5, 0.7));
    }
  }

  /* 1-3：「距離が一定」を集めると円になる */
  function gms1CircleDraw(a, p) {
    var as = gmsAs(), ns = gmsNote(), vs = gmsVal();
    var hb = gmsHeading(['「距離が一定」を集めると', '円が式になる'], a * 0.96, H * 0.05);
    var strip = gmsTopStrip(['横の差² ＋ 縦の差² ＝ 半径²'],
      a * gmsCue(p, 0.5, 0.72), Math.max(hb + H * 0.02, H * 0.15));
    /* 下部キャプションと点ラベルが重ならないよう図の下端に余白を確保する */
    var box = gmsBox(strip + H * 0.01, gmsBot(false) - H * 0.045, 0.08, 0.92);
    var g = gmsPlane(box, -6, 6, -6, 6);
    gmsGrid(g, a * 0.8, 1);
    gmsAxes(g, a);
    gmsTicks(g, a);

    var cx = g.px(0), cy = g.py(0), R = 5 * g.u;
    var pts = [[5, 0], [4, 3], [3, 4], [0, 5], [-3, 4], [-5, 0], [-4, -3], [0, -5], [4, -3]];
    var rPts = gmsCue(p, 0.10, 0.46);
    var rArc = gmsCue(p, 0.40, 0.78);
    var i, it, vis;
    for (i = 0; i < pts.length; i++) {
      it = pts[i];
      vis = clamp(rPts * pts.length - i, 0, 1);
      gmsDot(g.px(it[0]), g.py(it[1]), Math.max(2.2, 2.8 * gmsF()), C.indigo, a * vis);
      if (vis > 0.6) {
        /* 軸上の点は目盛りと重ならないよう横へずらす */
        var lx = g.px(it[0]), ly = g.py(it[1]) + as * 1.6, la = 'center';
        if (it[0] === 0) {
          lx += as * 0.9;
          ly = g.py(it[1]) + (it[1] > 0 ? -as * 0.35 : as * 0.75);
          la = 'left';
        } else if (it[1] === 0) {
          /* 横軸上の点は目盛り（下側）と反対の上側に置いて完全に分離する */
          ly = g.py(it[1]) - as * 1.0;
          if (it[0] > 0) {
            /* (5, 0) は軸先端の「x」と重ならないよう円の内側（左側）へ寄せる */
            lx -= as * 0.9;
            la = 'right';
          } else {
            lx -= as * 0.9;
            la = 'right';
          }
        }
        text('(' + it[0] + ', ' + it[1] + ')', lx, ly, {
          size: as, color: C.light, alpha: a * vis * 0.9, align: la, maxWidth: W * 0.28
        });
      }
    }
    gmsArc(cx, cy, R, rArc, C.verm, a, Math.max(1.8, 2.2 * gmsF()));
    gmsDot(cx, cy, Math.max(2.6, 3.2 * gmsF()), C.ink, a);
    /* 原点ラベル「O」と重ならないよう中心ラベルを左下へ分離する */
    text('中心', cx - ns * 0.9, cy + ns * 2.3, {
      size: as, color: C.light, alpha: a, align: 'right', maxWidth: W * 0.3
    });
    inkPts([[cx, cy], [g.px(4), g.py(3)]], {
      color: C.ink, width: Math.max(1.3, 1.6 * gmsF()), jitter: 0.15, seed: 44,
      alpha: a * gmsCue(p, 0.3, 0.5), dash: [4, 4]
    });
    text('半径 5', (cx + g.px(4)) / 2, (cy + g.py(3)) / 2 - ns * 0.9, {
      size: vs, weight: 700, alpha: a * gmsCue(p, 0.3, 0.5), maxWidth: W * 0.3
    });
    gmsCaption(['中心から距離5の点だけを集めると、円になる'],
      a * gmsCue(p, 0.55, 0.75));
  }

  function gms1Draw(a) {
    if (a <= 0.01) return;
    var k = S.gms1Step | 0, p = S.gms1P || 0;
    if (k === 0) gms1HookDraw(a, p);
    else if (k === 1) gms1DistDraw(a, p);
    else gms1CircleDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 2：同じ「円のルール」が、ゲームと GPS を動かす                  */
  /* ================================================================== */
  /* 当たり判定の共通描画（play のときは手動スライダー値で描く） */
  function gmsHitScene(a, x, p, play) {
    var narrow = gmsNarrow(), ns = gmsNote(), vs = gmsVal(), f = gmsF();
    var hb = gmsHeading(['当たり判定は', '「距離と半径」の比べっこ'], a * 0.96, H * 0.05);
    var d = Math.abs(x - GMS_HIT_BX);
    var hit = d <= GMS_HIT_SUM + 1e-9;
    var strip = gmsTopStrip([
      '中心距離 d ＝ ' + gmsFmt(d, 2) + ' ／ 半径の合計 ＝ ' + gmsFmt(GMS_HIT_SUM, 1),
      hit ? 'd ≦ 1.8 → ★ HIT！円が重なった瞬間' : 'd ＞ 1.8 → セーフ。まだ離れている'
    ], a, Math.max(hb + H * 0.02, H * 0.15));
    var bot = gmsBot(play);
    var barH = narrow ? 24 : 28;
    var box = gmsBox(strip + H * 0.01, bot - barH - H * 0.02, 0.07, 0.93);
    var g = gmsPlane(box, -0.4, 8.6, 0.8, 5.2);

    /* 背景フラッシュ */
    if (hit) {
      var fl = 0.10 + 0.06 * Math.sin(clamp(p, 0, 1) * 22);
      gmsRectFill(box.x0, box.y0, box.w, box.h, C.verm, a * fl, 12);
    }

    var pax = g.px(x), pay = g.py(GMS_HIT_BY);
    var pbx = g.px(GMS_HIT_BX), pby = g.py(GMS_HIT_BY);
    var ra = GMS_HIT_RA * g.u, rb = GMS_HIT_RB * g.u;

    gmsDashedCircle(pbx, pby, rb, C.verm, a * 0.75);
    gmsDashedCircle(pax, pay, ra, C.indigo, a * 0.75);
    gmsSprite(pax, pay, ra * 0.62, C.indigo, a, hit);
    gmsSprite(pbx, pby, rb * 0.66, C.verm, a, hit);
    text('プレイヤー', pax, pay + ra + ns * 1.2, { size: ns, alpha: a * 0.9, maxWidth: W * 0.3 });
    text('敵', pbx, pby + rb + ns * 1.2, { size: ns, alpha: a * 0.9, maxWidth: W * 0.3 });

    /* 中心どうしの距離 */
    inkPts([[pax, pay], [pbx, pby]], {
      color: hit ? C.verm : C.ink, width: Math.max(1.3, 1.7 * f),
      jitter: 0.2, seed: 47, alpha: a * 0.9, dash: [6, 4]
    });
    text('d ＝ ' + gmsFmt(d, 1), (pax + pbx) / 2, (pay + pby) / 2 - ns * 0.9, {
      size: vs, weight: 700, color: hit ? C.verm : C.ink, alpha: a, maxWidth: W * 0.4
    });

    if (hit) {
      gmsSpark((pax + pbx) / 2, (pay + pby) / 2, (ra + rb) * 0.8, C.verm, a, 3);
      text('★ HIT！（d ≦ 1.8）', (pax + pbx) / 2, (pay + pby) / 2 + ns * 2.1, {
        size: vs, weight: 700, color: C.verm, alpha: a, maxWidth: W * 0.8
      });
    }

    /* 比べっこのバー（d と 1.8 の長さ比べ） */
    var by2 = bot - barH - H * 0.008;
    var bx0 = W * 0.09, bx1 = W * 0.91, bw = bx1 - bx0;
    inkPts([[bx0, by2], [bx1, by2]], {
      color: C.light, width: Math.max(1, 1.1 * f), jitter: 0.15, seed: 49, alpha: a * 0.7
    });
    var dw = bw * clamp(d / GMS_HIT_DMAX, 0, 1);
    inkPts([[bx0, by2], [bx0 + dw, by2]], {
      color: hit ? C.verm : C.indigo, width: Math.max(2.4, 3 * f), jitter: 0.15, seed: 50, alpha: a
    });
    var mx1 = bx0 + bw * (GMS_HIT_SUM / GMS_HIT_DMAX);
    inkPts([[mx1, by2 - barH * 0.42], [mx1, by2 + barH * 0.42]], {
      color: C.verm, width: Math.max(1.4, 1.8 * f), jitter: 0.1, seed: 51, alpha: a
    });
    text('半径の合計 1.8', mx1, by2 - barH * 0.78, {
      size: ns, weight: 700, color: C.verm, alpha: a * 0.95, maxWidth: W * 0.4
    });
    text('d', bx0 + Math.max(dw, 0) - ns * 0.2, by2 + barH * 0.72, {
      size: ns, weight: 700, align: 'right', alpha: a, maxWidth: W * 0.2,
      color: hit ? C.verm : C.indigo
    });
  }

  function gms2HitDraw(a, p) {
    var k = smoothstep(clamp((p - 0.10) / 0.62, 0, 1));
    var x = lerp(1.0, GMS_HIT_BX - GMS_HIT_SUM, k);
    gmsHitScene(a, x, p, false);
    gmsCaption(['コンピュータは毎秒60回、この計算をくり返している'],
      a * gmsCue(p, 0.6, 0.8));
  }

  function gms2PlayDraw(a) {
    gmsHitScene(a, clamp(S.gmsHitX, GMS_HIT_XMIN, GMS_HIT_XMAX), S.gms2P || 0, true);
  }

  /* 2-3：GPS（3つの円で1点に絞る） */
  function gms2GpsDraw(a, p) {
    var narrow = gmsNarrow(), ns = gmsNote(), vs = gmsVal(), f = gmsF();
    var hb = gmsHeading(['GPSも', '「円を3つ重ねる」だけ'], a * 0.96, H * 0.05);
    /* 帯の段階は発話に合わせる：2つ目は S5、3つ目は S6 で切替 */
    var stage = p < 0.64 ? 1 : (p < 0.79 ? 2 : 3);
    var strip = gmsTopStrip([
      stage === 1 ? '衛星1つの電波 → 距離を半径にした円の上'
        : (stage === 2 ? '衛星2つ → 候補は交点の2か所' : '衛星3つ → 現在地が1点に確定'),
      '届くまでの時間 × 速さ ＝ 距離'
    ], a, Math.max(hb + H * 0.02, H * 0.15));
    /* 見出し・サブ説明と交点「？」が重ならないよう図の上端を下げる */
    var box = gmsBox(strip + H * 0.085, gmsBot(false), 0.05, 0.95);
    var g = gmsPlane(box, 0, 10, 0, 7.6);

    /* 地図の下地（道路ふうの薄い線） */
    inkPts([[g.x0, g.py(2.2)], [g.x1, g.py(2.2)]], {
      color: C.light, width: 1, jitter: 0.1, seed: 55, alpha: a * 0.25
    });
    inkPts([[g.px(6.4), g.y0], [g.px(6.4), g.y1]], {
      color: C.light, width: 1, jitter: 0.1, seed: 56, alpha: a * 0.22
    });

    var P = GMS_GPS_P, S = GMS_GPS_S;
    var r0 = Math.sqrt(Math.pow(P[0] - S[0][0], 2) + Math.pow(P[1] - S[0][1], 2));
    var r1 = Math.sqrt(Math.pow(P[0] - S[1][0], 2) + Math.pow(P[1] - S[1][1], 2));
    var r2 = Math.sqrt(Math.pow(P[0] - S[2][0], 2) + Math.pow(P[1] - S[2][1], 2));
    var RAD = [r0, r1, r2];

    /* 円1は S2、円2は「二つ目」を語る S5、円3は「1点確定」の S6 に同期 */
    var rC1 = gmsCue(p, 0.22, 0.40);
    var rC2 = gmsCue(p, 0.64, 0.76);
    var rC3 = gmsCue(p, 0.79, 0.92);
    var i, sc;
    for (i = 0; i < 3; i++) {
      sc = [rC1, rC2, rC3][i];
      if (sc <= 0.01) continue;
      gmsArc(g.px(S[i][0]), g.py(S[i][1]), RAD[i] * g.u, sc,
        i === 0 ? C.indigo : (i === 1 ? C.verm : '#4E8F6A'), a * 0.85, Math.max(1.5, 1.8 * f));
      gmsDot(g.px(S[i][0]), g.py(S[i][1]), Math.max(3, 3.6 * f), i === 0 ? C.indigo : (i === 1 ? C.verm : '#4E8F6A'), a);
      text('衛星' + (i + 1), g.px(S[i][0]), g.py(S[i][1]) - ns * 1.5, {
        size: ns, weight: 700, alpha: a * sc, maxWidth: W * 0.3
      });
    }

    /* 円1と円2の交点（現在地ともう1点） */
    var ints = gmsCircleInts(S[0], r0, S[1], r1);
    if (ints.length === 2 && rC2 > 0.4) {
      var P2 = ints[0];
      if (Math.abs(P2[0] - P[0]) + Math.abs(P2[1] - P[1]) < 1e-6) P2 = ints[1];
      /* 上側の交点タグは見出し・サブ説明から離すため下へずらす */
      gmsTag('？', g.px(P2[0]), g.py(P2[1]) + ns * 2.1, C.verm, a * gmsCue(p, 0.66, 0.76) * (stage >= 3 ? 0.45 : 1), { maxW: W * 0.2 });
      gmsTag('？', g.px(P[0]), g.py(P[1]) + ns * 1.5, C.indigo, a * gmsCue(p, 0.66, 0.76) * (stage >= 3 ? 0.45 : 1), { maxW: W * 0.2 });
    }

    if (rC3 > 0.5) {
      var px2 = g.px(P[0]), py2 = g.py(P[1]);
      gmsDot(px2, py2, Math.max(3.2, 4 * f), C.verm, a);
      inkPts([[px2, py2 - ns * 0.4], [px2, py2 - ns * 0.4 - Math.max(10, 1.4 * gmsF() * 8)]], {
        color: C.verm, width: Math.max(1.6, 2 * f), jitter: 0.2, seed: 57, alpha: a
      });
      gmsTag('★ 現在地ここ！', px2, py2 - ns * 3.4, C.verm, a * gmsCue(p, 0.8, 0.92), { maxW: W * 0.62 });
    }
    gmsCaption(['円は「距離が一定の点」。重ねるほど候補が絞られる'], a * 0.88);
  }

  function gms2Draw(a) {
    if (a <= 0.01) return;
    var k = S.gms2Step | 0, p = S.gms2P || 0;
    if (k === 0) gms2HitDraw(a, p);
    else if (k === 1) gms2PlayDraw(a);
    else gms2GpsDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 3：「いちばん近い」を分ける地図――ボロノイ図                    */
  /* ================================================================== */
  /* 3-1：垂直二等分線 */
  function gms3BisectDraw(a, p) {
    var narrow = gmsNarrow(), ns = gmsNote(), vs = gmsVal(), f = gmsF();
    var hb = gmsHeading(['2店の真ん中に', '境界線が引ける'], a * 0.96, H * 0.05);
    var strip = gmsTopStrip(['どちらからも同じ距離の点を集めると、まっすぐな境界線'],
      a * gmsCue(p, 0.06, 0.22), Math.max(hb + H * 0.02, H * 0.15));
    var box = gmsBox(strip + H * 0.01, gmsBot(false), 0.05, 0.95);
    var g = gmsPlane(box, 0, 10, 0, 8);

    var A = [3.0, 2.4], B = [7.0, 5.6];
    var mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2;
    var nx = B[0] - A[0], ny = B[1] - A[1];
    /* 塗り分けは「切り替わる」を語る S5 に寄せて開始 */
    var rFill = gmsCue(p, 0.76, 0.92);
    if (rFill > 0.01) {
      var polyA = gmsMapPts(g, gmsClipPoly(GMS_MAP, mx, my, nx, ny));
      var polyB = gmsMapPts(g, gmsClipPoly(GMS_MAP, mx, my, -nx, -ny));
      gmsFillPoly(polyA, C.indigo, a * rFill * 0.13);
      gmsFillPoly(polyB, C.verm, a * rFill * 0.13);
    }

    /* 店 A・B */
    gmsDot(g.px(A[0]), g.py(A[1]), Math.max(4, 5 * f), C.indigo, a);
    gmsDot(g.px(B[0]), g.py(B[1]), Math.max(4, 5 * f), C.verm, a);
    text('パン屋 A', g.px(A[0]), g.py(A[1]) - ns * 1.7, {
      size: vs, weight: 700, color: C.indigo, alpha: a, maxWidth: W * 0.34
    });
    text('パン屋 B', g.px(B[0]), g.py(B[1]) - ns * 1.7, {
      size: vs, weight: 700, color: C.verm, alpha: a, maxWidth: W * 0.34
    });
    inkPts([[g.px(A[0]), g.py(A[1])], [g.px(B[0]), g.py(B[1])]], {
      color: C.light, width: Math.max(1, 1.2 * f), jitter: 0.15, seed: 58, alpha: a * 0.6, dash: [4, 4]
    });

    /* 等距離の点と、長さの等しいコンパス弧 */
    var dir = [-ny, nx], dl = Math.sqrt(dir[0] * dir[0] + dir[1] * dir[1]);
    dir = [dir[0] / dl, dir[1] / dl];
    var ts = [-1.9, 0, 1.9], i, q, rv;
    for (i = 0; i < ts.length; i++) {
      /* 等距離点は境界線を語る直前へ寄せる（全体で p≈0.26〜0.58） */
      rv = gmsCue(p, 0.26 + i * 0.08, 0.42 + i * 0.08);
      q = [mx + dir[0] * ts[i], my + dir[1] * ts[i]];
      if (rv <= 0.01) continue;
      inkPts([[g.px(q[0]), g.py(q[1])], [g.px(A[0]), g.py(A[1])]], {
        color: C.indigo, width: Math.max(1, 1.2 * f), jitter: 0.1, seed: 60 + i, alpha: a * rv * 0.55, dash: [4, 4]
      });
      inkPts([[g.px(q[0]), g.py(q[1])], [g.px(B[0]), g.py(B[1])]], {
        color: C.verm, width: Math.max(1, 1.2 * f), jitter: 0.1, seed: 64 + i, alpha: a * rv * 0.55, dash: [4, 4]
      });
      /* コンパス弧（A・B への長さが等しいことを示す小さな円弧） */
      var qx = g.px(q[0]), qy = g.py(q[1]);
      var angA = Math.atan2(g.py(A[1]) - qy, g.px(A[0]) - qx);
      var angB = Math.atan2(g.py(B[1]) - qy, g.px(B[0]) - qx);
      var dd = angB - angA;
      while (dd > Math.PI) dd -= GMS_TAU;
      while (dd < -Math.PI) dd += GMS_TAU;
      var rr = Math.sqrt(Math.pow(g.px(A[0]) - qx, 2) + Math.pow(g.py(A[1]) - qy, 2)) * 0.34;
      inkPts(gmsCirclePts(qx, qy, rr, angA, angA + dd, 20), {
        color: C.ink, width: Math.max(1, 1.1 * f), jitter: 0.1, seed: 70 + i, alpha: a * rv * 0.6
      });
      gmsDot(qx, qy, Math.max(2.4, 3 * f), C.ink, a * rv);
    }

    /* 境界線（垂直二等分線） */
    var rLine = gmsCue(p, 0.52, 0.72);
    var L = 14;
    var p1 = [mx - dir[0] * L, my - dir[1] * L], p2 = [mx + dir[0] * L, my + dir[1] * L];
    var seg = [[g.px(p1[0]), g.py(p1[1])], [g.px(p2[0]), g.py(p2[1])]];
    inkPts(gmsPartial(seg, rLine), {
      color: C.ink, width: Math.max(2, 2.4 * f), jitter: 0.25, seed: 68, alpha: a * rLine
    });
    if (rLine > 0.5) {
      text('垂直二等分線', g.px(mx + dir[0] * 1.6), g.py(my + dir[1] * 1.6), {
        size: ns, weight: 700, alpha: a * rLine, maxWidth: W * 0.5
      });
      text('A 側', g.px(1.6), g.py(6.6), { size: ns, weight: 700, color: C.indigo, alpha: a * rFill, maxWidth: W * 0.3 });
      text('B 側', g.px(8.4), g.py(1.4), { size: ns, weight: 700, color: C.verm, alpha: a * rFill, maxWidth: W * 0.3 });
    }
    gmsCaption(['近い店が切り替わる線は、2点を結ぶ線に直角に交わる'],
      a * gmsCue(p, 0.55, 0.75));
  }

  /* ボロノイ図の共通描画（top は図の上端／highlight は強調する店 index） */
  function gmsVoronoiScene(a, top, sites, nActive, highlight, rvEach) {
    var ns = gmsNote(), f = gmsF();
    var box = gmsBox(top, gmsBot(false), 0.04, 0.96);
    var g = gmsPlane(box, 0, 10, 0, 8);
    var i, cell, pts, rev, color, act, total = 0;
    var areas = [];
    for (i = 0; i < sites.length; i++) {
      areas.push(0);
    }
    for (i = 0; i < nActive; i++) {
      rev = rvEach ? clamp(rvEach * nActive - i, 0, 1) : 1;
      if (rev <= 0.01) continue;
      cell = gmsCell(GMS_MAP, sites.slice(0, nActive), i);
      if (cell.length < 3) continue;
      areas[i] = gmsArea(cell);
      total += areas[i];
      pts = gmsMapPts(g, cell);
      color = GMS_SHOP_COLORS[i];
      gmsFillPoly(pts, color, a * rev * (highlight === i ? 0.30 : 0.16));
      inkPts(pts.concat([pts[0]]), {
        color: color, width: Math.max(1.1, 1.4 * f), jitter: 0.25, seed: 80 + i, alpha: a * rev * 0.9
      });
    }
    for (i = 0; i < nActive; i++) {
      rev = rvEach ? clamp(rvEach * nActive - i, 0, 1) : 1;
      if (rev <= 0.01) continue;
      act = (highlight === i) ? 1 : 0.85;
      gmsDot(g.px(sites[i][0]), g.py(sites[i][1]), Math.max(3.2, 4 * f), GMS_SHOP_COLORS[i], a * rev * act);
      text(GMS_SHOP_NAMES[i], g.px(sites[i][0]), g.py(sites[i][1]) - ns * 1.5, {
        size: gmsVal(), weight: 700, color: GMS_SHOP_COLORS[i],
        alpha: a * rev * act, maxWidth: W * 0.3
      });
    }
    return { g: g, areas: areas, total: total };
  }

  /* ボロノイ用の描画領域（見出し・帯の下を呼び出し側で計算済みにする） */  /* 3-2：店が増えると縄張り地図ができる */
  function gms3VoronoiDraw(a, p) {
    var hb = gmsHeading(['店が増えると', '縄張り地図が浮かぶ'], a * 0.96, H * 0.05);
    /* 店の増加と色分け完成を S1〜S2（p≈0.06〜0.44）へ前倒し */
    var nActive = p < 0.12 ? 2 : (p < 0.22 ? 3 : 5);
    var strip1 = gmsTopStrip([
      nActive === 2 ? '2店：境界線は1本' : (nActive === 3 ? '3店：境界線が組み合わさる' : '5店：街が多角形に色分けされた')
    ], a, Math.max(hb + H * 0.02, H * 0.15));
    /* 2行目（命名）は高さを予約したまま、「ボロノイと呼ぶ」S3 でフェードイン */
    var strip = strip1 + gmsNote() * 1.6;
    text('これが「ボロノイ図」（最寄りエリアの地図）', W / 2, strip1, {
      size: gmsNote(), weight: 600, color: C.light, alpha: a * gmsCue(p, 0.45, 0.56), maxWidth: W * 0.94
    });
    var res = gmsVoronoiScene(a, strip + H * 0.01, GMS_SITES, nActive, -1,
      nActive === 2 ? 1 : (nActive === 3 ? gmsCue(p, 0.12, 0.22) : gmsCue(p, 0.22, 0.44)));
    var g = res.g;
    /* 図の下端に用途を1行で添える（カタログ連呼にせず図の補強に留める） */
    /* 用途タグは用途を語る S4 に合わせる */
    var rTag = gmsCue(p, 0.56, 0.76);
    if (rTag > 0.01) {
      text('商圏分析 ／ 救急エリア ／ 携帯基地局', W / 2, g.y1 + gmsNote() * 1.8, {
        size: gmsNote(), weight: 600, color: C.light, alpha: a * rTag, maxWidth: W * 0.92
      });
    }
  }

  /* 3-3：店 C を動かす（体験②） */
  function gms3PlayDraw(a) {
    var hb = gmsHeading(['店を動かすと', '縄張りが変わる'], a * 0.96, H * 0.05);
    var x = clamp(S.gmsShopX, GMS_SHOP_XMIN, GMS_SHOP_XMAX);
    var sites = GMS_SITES.slice();
    sites[2] = [x, GMS_SHOP_CY];
    var pctNow = gmsShopPct(x);
    var strip = gmsTopStrip([
      '店 C の担当エリア ＝ ' + gmsFmt(pctNow, 0) + '％',
      'スライダーで店 C を左右に動かしてみよう'
    ], a, Math.max(hb + H * 0.02, H * 0.15));
    gmsVoronoiScene(a, strip + H * 0.01, sites, 5, 2, 1);
  }

  /* 店 C の担当エリア比率（%） */
  function gmsShopPct(x) {
    var sites = GMS_SITES.slice();
    sites[2] = [clamp(x, GMS_SHOP_XMIN, GMS_SHOP_XMAX), GMS_SHOP_CY];
    var i, total = 0, mine = 0;
    for (i = 0; i < sites.length; i++) {
      var ar = gmsArea(gmsCell(GMS_MAP, sites, i));
      total += ar;
      if (i === 2) mine = ar;
    }
    if (total <= 0) return 0;
    return mine / total * 100;
  }

  function gms3Draw(a) {
    if (a <= 0.01) return;
    var k = S.gms3Step | 0, p = S.gms3P || 0;
    if (k === 0) gms3BisectDraw(a, p);
    else if (k === 1) gms3VoronoiDraw(a, p);
    else gms3PlayDraw(a);
  }

  /* ================================================================== */
  /* Scene 4：条件の「エリア」から、いちばん儲かる『角』を見つける          */
  /* ================================================================== */
  function gms4CondDraw(a, p) {
    var narrow = gmsNarrow(), ns = gmsNote(), vs = gmsVal(), f = gmsF();
    var hb = gmsHeading(['材料と時間の限界が', '「作れるエリア」になる'], a * 0.96, H * 0.05);
    var strip = gmsTopStrip(['横軸：ケーキ（個） ／ 縦軸：クッキー（個）'],
      a * gmsCue(p, 0.04, 0.18), Math.max(hb + H * 0.02, H * 0.15));
    /* 下部キャプションと軸ラベルが重ならないよう図の下端に余白を確保する */
    var box = gmsBox(strip + H * 0.01, gmsBot(false) - H * 0.045, 0.10, 0.90);
    var g = gmsPlane(box, -0.5, 6.2, -0.6, 8.2);
    gmsGrid(g, a, 1);
    gmsAxes(g, a);
    gmsTicks(g, a);
    text('ケーキ（個）', g.x1 - ns * 2.2, g.py(0) + ns * 2.0, { size: ns, alpha: a * 0.9, maxWidth: W * 0.34 });
    text('クッキー（個）', g.px(0) + ns * 0.9, g.y0 + ns * 0.9, { size: ns, alpha: a * 0.9, align: 'left', maxWidth: W * 0.34 });

    /* 小麦粉線はその限界を語る S3 に合わせる（下側の塗りも線に追随） */
    var rL1 = gmsCue(p, 0.34, 0.50);
    var rF1 = gmsCue(p, 0.40, 0.54);
    var rL2 = gmsCue(p, 0.44, 0.62);
    var rF2 = gmsCue(p, 0.60, 0.78);

    /* 1本目：小麦粉 2x+3y=20 */
    var sg1 = gmsSegLine(g, -GMS_LP_FLOUR.a / GMS_LP_FLOUR.b, GMS_LP_FLOUR.c / GMS_LP_FLOUR.b);
    if (rF1 > 0.01 && sg1) {
      gmsFillPoly([[g.px(-0.5), g.py(-0.6)], [g.px(6.2), g.py(-0.6)],
        [g.px(6.2), g.py((GMS_LP_FLOUR.c - GMS_LP_FLOUR.a * 6.2) / GMS_LP_FLOUR.b)],
        sg1[0], [g.px(-0.5), g.py(GMS_LP_FLOUR.c / GMS_LP_FLOUR.b)]],
        C.indigo, a * rF1 * 0.10);
    }
    if (sg1) {
      inkPts(gmsPartial(sg1, rL1), {
        color: C.indigo, width: Math.max(1.8, 2.2 * f), jitter: 0.25, seed: 90, alpha: a
      });
      if (rL1 > 0.6) {
        text('小麦粉の限界', sg1[1][0] - ns * 1.6, sg1[1][1] + ns * 1.5, {
          size: ns, weight: 700, color: C.indigo, alpha: a * rL1, align: 'right', maxWidth: W * 0.4
        });
      }
    }
    /* 2本目：時間 4x+y=19 */
    var sg2 = gmsSegLine(g, -GMS_LP_TIME.a / GMS_LP_TIME.b, GMS_LP_TIME.c / GMS_LP_TIME.b);
    if (sg2) {
      inkPts(gmsPartial(sg2, rL2), {
        color: C.verm, width: Math.max(1.8, 2.2 * f), jitter: 0.25, seed: 92, alpha: a
      });
      if (rL2 > 0.6) {
        text('時間の限界', sg2[0][0] + ns * 1.4, sg2[0][1] - ns * 1.2, {
          size: ns, weight: 700, color: C.verm, alpha: a * rL2, align: 'left', maxWidth: W * 0.36
        });
      }
    }
    /* 作れるエリア（台形） */
    if (rF2 > 0.01) {
      var poly = gmsMapPts(g, GMS_LP_POLY);
      gmsFillPoly(poly, '#C89B3C', a * rF2 * 0.30);
      inkPts(poly.concat([poly[0]]), {
        color: C.ink, width: Math.max(1.4, 1.7 * f), jitter: 0.3, seed: 94, alpha: a * rF2
      });
      text('作れるエリア', g.px(1.8), g.py(2.2), {
        size: vs, weight: 700, alpha: a * rF2, maxWidth: W * 0.5
      });
    }
    /* 角の候補 */
    if (rF2 > 0.6) {
      gmsDot(g.px(GMS_LP_CORNER[0]), g.py(GMS_LP_CORNER[1]), Math.max(2.6, 3.2 * f), C.verm, a * rF2);
      text('(' + GMS_LP_CORNER[0] + ', ' + GMS_LP_CORNER[1] + ')',
        g.px(GMS_LP_CORNER[0]) + ns * 0.8, g.py(GMS_LP_CORNER[1]) + ns * 1.5, {
          size: ns, weight: 700, color: C.verm, alpha: a * rF2, align: 'left', maxWidth: W * 0.4
        });
    }
    gmsCaption(['限界の線の「下側」が重なった台形が、今日作れる組み合わせ'],
      a * gmsCue(p, 0.62, 0.8));
  }

  function gms4ProfitDraw(a, p) {
    var ns = gmsNote(), vs = gmsVal(), f = gmsF();
    var hb = gmsHeading(['利益の線を滑らせて', 'ギリギリの角を探す'], a * 0.96, H * 0.05);
    /* 利益線のスライドは「1000円の線」S4 から「角にぶつかる」S6 まで */
    var u = smoothstep(clamp((p - 0.30) / 0.34, 0, 1));
    var P = lerp(GMS_LP_LEVELS[0], GMS_LP_MAXY, u);
    var strip = gmsTopStrip([
      '利益 ＝ ケーキ840円 × x ＋ クッキー260円 × y',
      'いまの利益 ' + gmsFmt(P, 0) + '円 ― 線を平行のまま右上へ'
    ], a, Math.max(hb + H * 0.02, H * 0.15));
    var box = gmsBox(strip + H * 0.01, gmsBot(false), 0.10, 0.90);
    var g = gmsPlane(box, -0.5, 6.2, -0.6, 8.2);
    gmsGrid(g, a * 0.8, 1);
    gmsAxes(g, a);
    gmsTicks(g, a);

    var poly = gmsMapPts(g, GMS_LP_POLY);
    gmsFillPoly(poly, '#C89B3C', a * 0.26);
    inkPts(poly.concat([poly[0]]), {
      color: C.ink, width: Math.max(1.4, 1.7 * f), jitter: 0.3, seed: 95, alpha: a * 0.95
    });

    /* 利益の線（等利益線） */
    var m = -GMS_LP_PROFIT[0] / GMS_LP_PROFIT[1];
    var sg = gmsSegLine(g, m, P / GMS_LP_PROFIT[1]);
    if (sg) {
      inkPts(sg, {
        color: '#C89B3C', width: Math.max(2, 2.6 * f), jitter: 0.2, seed: 96, alpha: a, dash: [7, 5]
      });
      gmsDot((sg[0][0] + sg[1][0]) / 2, (sg[0][1] + sg[1][1]) / 2, Math.max(2.4, 3 * f), '#C89B3C', a);
    }
    /* 通ったレベルの影（足あと） */
    var i, lv, sg2;
    for (i = 0; i < 3; i++) {
      lv = GMS_LP_LEVELS[i];
      if (P < lv) continue;
      sg2 = gmsSegLine(g, m, lv / GMS_LP_PROFIT[1]);
      if (sg2) inkPts(sg2, {
        color: '#C89B3C', width: 1, jitter: 0.1, seed: 97 + i, alpha: a * 0.25
      });
    }

    /* 角にぴたっと止まる演出（スライド完了の p≈0.64 で開始） */
    var near = p >= 0.64;
    if (near) {
      var cx = g.px(GMS_LP_CORNER[0]), cy = g.py(GMS_LP_CORNER[1]);
      var pulse = 0.5 + 0.5 * Math.sin((p - 0.64) * 30);
      gmsDiscFill(cx, cy, Math.max(6, (6 + pulse * 5) * f), C.verm, a * 0.22);
      gmsDot(cx, cy, Math.max(3, 3.8 * f), C.verm, a);
      gmsSpark(cx, cy, Math.max(14, 20 * f), C.verm, a * (0.5 + 0.5 * pulse), 4);
      gmsTag('★ ギリギリの「角」が最大利益！ ' + gmsFmt(GMS_LP_MAXY, 0) + '円',
        W * 0.5, cy - ns * 3.6, C.verm, a * gmsCue(p, 0.84, 0.94), { maxW: W * 0.86 });
    }
    gmsCaption(['儲けを増やすほど線は右上へ。最後にぶつかる場所は、必ず角'],
      a * gmsCue(p, 0.72, 0.9));
  }

  function gms4GridDraw(a, p) {
    var ns = gmsNote(), vs = gmsVal(), f = gmsF();
    var hb = gmsHeading(['3.7個は作れない', '近くの整数点を選ぶ'], a * 0.96, H * 0.05);
    var strip = gmsTopStrip([
      '角 (3.7, 4.2) ＝ 4200円 ／ まわりをルーペで拡大',
      '整数の組み合わせ（マス目の交点）だけが現実に作れる'
    ], a * gmsCue(p, 0.04, 0.2), Math.max(hb + H * 0.02, H * 0.15));
    var box = gmsBox(strip + H * 0.01, gmsBot(false), 0.10, 0.90);
    var g = gmsPlane(box, 1.9, 5.3, 1.9, 5.5);
    gmsGrid(g, a, 1);

    /* 目盛りの数字（枠の内側に置いて、下のキャプションとぶつけない） */
    var i;
    for (i = 2; i <= 5; i++) {
      /* 左下隅では横軸「2」と縦軸「2」が重なるため、横軸側は省略する */
      if (i > 2) {
        text(String(i), g.px(i), g.y1 - ns * 0.9, {
          size: gmsAs(), color: C.light, alpha: a * 0.9, maxWidth: g.u
        });
      }
      text(String(i), g.x0 + ns * 0.55, g.py(i) + ns * 0.2, {
        size: gmsAs(), color: C.light, alpha: a * 0.9, align: 'left', maxWidth: g.u
      });
    }

    /* 領域の外側（2つの限界線より上）を陰る */
    var c1 = GMS_LP_FLOUR.a * GMS_LP_CORNER[0] + GMS_LP_FLOUR.b * GMS_LP_CORNER[1];
    var c2 = GMS_LP_TIME.a * GMS_LP_CORNER[0] + GMS_LP_TIME.b * GMS_LP_CORNER[1];
    var out1 = gmsClipPoly(GMS_MAP, GMS_LP_CORNER[0], GMS_LP_CORNER[1], -GMS_LP_FLOUR.a, -GMS_LP_FLOUR.b);
    var out2 = gmsClipPoly(GMS_MAP, GMS_LP_CORNER[0], GMS_LP_CORNER[1], -GMS_LP_TIME.a, -GMS_LP_TIME.b);
    if (out1.length >= 3) gmsFillPoly(gmsMapPts(g, out1), C.light, a * 0.09);
    if (out2.length >= 3) gmsFillPoly(gmsMapPts(g, out2), C.light, a * 0.09);

    var sg1 = gmsSegLine(g, -GMS_LP_FLOUR.a / GMS_LP_FLOUR.b, c1 / GMS_LP_FLOUR.b);
    var sg2 = gmsSegLine(g, -GMS_LP_TIME.a / GMS_LP_TIME.b, c2 / GMS_LP_TIME.b);
    if (sg1) inkPts(sg1, { color: C.indigo, width: Math.max(1.4, 1.8 * f), jitter: 0.2, seed: 98, alpha: a });
    if (sg2) inkPts(sg2, { color: C.verm, width: Math.max(1.4, 1.8 * f), jitter: 0.2, seed: 99, alpha: a });

    /* 角の印（作れない小数の点） */
    var cx = g.px(GMS_LP_CORNER[0]), cy = g.py(GMS_LP_CORNER[1]);
    gmsDashedCircle(cx, cy, Math.max(7, g.u * 0.34), C.ink, a * 0.75, Math.max(1, 1.2 * f));
    text('角 (3.7, 4.2)', cx, cy - Math.max(9, g.u * 0.6), {
      size: vs, weight: 700, alpha: a, maxWidth: W * 0.5
    });
    text('＝ 4200円', cx, cy + Math.max(9, g.u * 0.62), {
      size: ns, weight: 700, color: C.light, alpha: a * 0.95, maxWidth: W * 0.5
    });

    /* まわりの整数点をチェック */
    var rPts = gmsCue(p, 0.24, 0.60);
    var best = null, k;
    for (k = 0; k < GMS_LP_GRID_PTS.length; k++) {
      var pt = GMS_LP_GRID_PTS[k];
      var vis = clamp(rPts * GMS_LP_GRID_PTS.length - k, 0, 1);
      if (vis <= 0.01) continue;
      var gx = g.px(pt.x), gy = g.py(pt.y);
      var profit = GMS_LP_PROFIT[0] * pt.x + GMS_LP_PROFIT[1] * pt.y;
      if (pt.ok) {
        gmsDot(gx, gy, Math.max(3, 3.6 * f), C.indigo, a * vis);
        text('(' + pt.x + ',' + pt.y + ')', gx, gy + ns * 1.6, {
          size: gmsAs(), weight: 700, color: C.indigo, alpha: a * vis, maxWidth: W * 0.3
        });
        if (!best || profit > best.profit) best = { x: pt.x, y: pt.y, profit: profit };
      } else {
        inkPts([[gx - ns * 0.35, gy - ns * 0.35], [gx + ns * 0.35, gy + ns * 0.35]], {
          color: C.light, width: Math.max(1, 1.2 * f), jitter: 0.1, seed: 101, alpha: a * vis * 0.8
        });
        inkPts([[gx + ns * 0.35, gy - ns * 0.35], [gx - ns * 0.35, gy + ns * 0.35]], {
          color: C.light, width: Math.max(1, 1.2 * f), jitter: 0.1, seed: 102, alpha: a * vis * 0.8
        });
      }
    }

    /* 一番儲かる整数点にチェック */
    var rBest = gmsCue(p, 0.60, 0.80);
    if (best && rBest > 0.01) {
      var bx = g.px(best.x), by = g.py(best.y);
      gmsDiscFill(bx, by, Math.max(9, 13 * f), C.verm, a * rBest * 0.16);
      inkPts([[bx - ns * 0.5, by + ns * 0.2], [bx - ns * 0.1, by + ns * 0.6], [bx + ns * 0.6, by - ns * 0.5]], {
        color: C.verm, width: Math.max(1.6, 2 * f), jitter: 0.15, seed: 103, alpha: a * rBest
      });
      var tx = g.x0 + g.w * 0.32, ty = g.y0 + ns * 1.9;
      text('★ 現実のベスト (' + best.x + ',' + best.y + ') ' + best.profit + '円', tx, ty, {
        size: vs, weight: 700, color: C.verm, alpha: a * rBest, maxWidth: W * 0.8
      });
      inkPts([[tx, ty + ns * 0.9], [bx, by - ns * 0.8]], {
        color: C.verm, width: 1, jitter: 0.1, seed: 104, alpha: a * rBest * 0.7, dash: [3, 3]
      });
    }
    gmsCaption(['図形で当たりを付け、最後は現実の「整数」に合わせる'],
      a * gmsCue(p, 0.66, 0.84));
  }

  function gms4Draw(a) {
    if (a <= 0.01) return;
    var k = S.gms4Step | 0, p = S.gms4P || 0;
    if (k === 0) gms4CondDraw(a, p);
    else if (k === 1) gms4ProfitDraw(a, p);
    else gms4GridDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 5：形を数字に翻訳すると、計算機が世界を見渡せる                  */
  /* ================================================================== */
  function gms5WrapDraw(a, p) {
    var narrow = gmsNarrow(), ns = gmsNote(), vs = gmsVal(), f = gmsF();
    var hb = gmsHeading(['番地と式があれば', '見えない形も計算できる'], a * 0.96, H * 0.05);
    var cards = [
      { t: '距離と円', s: '当たり判定・GPSの3円特定', c: C.indigo },
      { t: '境界線', s: 'ボロノイ図（最寄りエリア）', c: '#C89B3C' },
      { t: '条件エリアと角', s: '最大の儲けの生産計画', c: C.verm }
    ];
    var top = Math.max(hb + H * 0.02, H * 0.15);
    var bot = gmsBot(false);
    var i, rv, cw, chh, cx, cy;

    /* 中央のシンボル（方眼紙と座標） */
    var glyphH = narrow ? (bot - top) * 0.26 : (bot - top) * 0.40;
    var gx0 = W * 0.5 - glyphH * 0.9, gx1 = W * 0.5 + glyphH * 0.9;
    var g = gmsPlane({ x0: gx0, y0: top, w: gx1 - gx0, h: glyphH }, 0, 6, 0, 6);
    gmsGrid(g, a * gmsCue(p, 0.04, 0.2), 1);
    gmsAxes(g, a * gmsCue(p, 0.04, 0.2));
    gmsDot(g.px(4), g.py(4), Math.max(3, 3.6 * f), C.verm, a * gmsCue(p, 0.14, 0.3));
    text('(x, y)', g.px(4) + ns * 0.7, g.py(4) + ns * 1.5, {
      size: vs, weight: 700, alpha: a * gmsCue(p, 0.14, 0.3), align: 'left', maxWidth: W * 0.3
    });

    /* 3枚の成果カード */
    var gridY = top + glyphH + H * 0.03;
    var gridH = bot - gridY;
    for (i = 0; i < cards.length; i++) {
      rv = gmsCue(p, 0.24 + i * 0.16, 0.46 + i * 0.16);
      if (narrow) {
        chh = gridH / 3 - H * 0.012;
        cw = W * 0.88;
        cx = W * 0.06;
        cy = gridY + (gridH / 3) * i;
      } else {
        chh = Math.min(gridH, H * 0.20);
        cw = (W * 0.88 - W * 0.02 * 2) / 3;
        cx = W * 0.06 + (cw + W * 0.02) * i;
        cy = gridY;
      }
      gmsRectFill(cx, cy, cw, chh, C.paper, a * rv * 0.7, 10);
      gmsRectInk(cx, cy, cw, chh, cards[i].c, a * rv * 0.7);
      text(cards[i].t, cx + cw / 2, cy + chh * (narrow ? 0.36 : 0.34), {
        size: vs, weight: 700, color: cards[i].c, alpha: a * rv, maxWidth: cw * 0.9
      });
      text(cards[i].s, cx + cw / 2, cy + chh * (narrow ? 0.66 : 0.66), {
        size: ns, alpha: a * rv * 0.95, maxWidth: cw * 0.9
      });
    }
    gmsCaption(['形 → 座標 → 式 → 計算。この橋がデジタルを支えている'],
      a * gmsCue(p, 0.72, 0.9));
  }

  function gms5Draw(a) {
    if (a <= 0.01) return;
    gms5WrapDraw(a, S.gms5P || 0);
  }

  /* ================================================================== */
  /* 体験 UI（プロンプト）                                                */
  /* ================================================================== */
  function gmsHitDist() {
    return Math.abs(clamp(S.gmsHitX, GMS_HIT_XMIN, GMS_HIT_XMAX) - GMS_HIT_BX);
  }
  function gmsHitText() {
    var d = gmsHitDist();
    return 'x = ' + gmsFmt(S.gmsHitX, 1) + ' ／ d = ' + gmsFmt(d, 2) +
      ' ／ r1+r2 = ' + gmsFmt(GMS_HIT_SUM, 1) +
      ' ／ ' + (d <= GMS_HIT_SUM + 1e-9 ? 'HIT！' : 'セーフ');
  }
  function gmsShopText() {
    return '店 C の位置 x = ' + gmsFmt(S.gmsShopX, 1) +
      ' ／ C の担当エリア ' + gmsFmt(gmsShopPct(S.gmsShopX), 0) + '％';
  }

  function gmsSetHit(v) {
    S.gmsHitX = clamp(Math.round(v * 10) / 10, GMS_HIT_XMIN, GMS_HIT_XMAX);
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
      (hit ? '★ HIT！（d ≦ 1.8）' : 'セーフ');
    if (readoutEl.textContent !== val) readoutEl.textContent = val;
    if (readoutEl.style) readoutEl.style.color = hit ? C.verm : '';
  }
  function gmsShopReadout() {
    if (!readoutEl) return;
    var val = '店 C x = ' + gmsFmt(S.gmsShopX, 1) +
      ' ／ C の担当エリア ' + gmsFmt(gmsShopPct(S.gmsShopX), 0) + '％';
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
      title: 'キャラを動かして、当たった瞬間の数字を見よう',
      hint: 'スライダー（または ← → キー）で左のキャラを動かすと、中心の距離 d が変わります。d が二つの半径の合計 1.8 以下になった瞬間が「当たり」です。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: '左キャラの位置',
        min: GMS_HIT_XMIN, max: GMS_HIT_XMAX, step: 0.1,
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
      title: 'お店を動かして、縄張りの変化を見よう',
      hint: 'スライダー（または ← → キー）で上の店 C を左右に動かすと、境界線がすべて連動して、色分けされた担当エリアの形と広さ（％）が変わります。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: '店 C の位置',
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
    /* ---- Scene 1：目を持たないコンピュータに「形」を教える発明 ---- */
    {
      id: 'gms1-hook', unit: 'geom_std', scene: 1, dur: 26600, voiceAt: 0.25,
      speech: 'アクションゲームでキャラクターが敵にぶつかった瞬間、すぐにダメージが入りますよね。でも考えてみてください。コンピュータには「目」がありません。画面を眺めて「あ、今ぶつかった！」と判断しているわけではないんです。ではどうやって形や場所を見ているのでしょう。秘密は、すべての図形を「場所の番地」と「計算ルール」に翻訳してしまうワザにあります。',
      enter: function () { gms1Enter(0); },
      tick: function (p, ms) { gms1Tick(0, ms, p); }
    },
    {
      id: 'gms1-dist', unit: 'geom_std', scene: 1, dur: 27200, voiceAt: 0.25,
      speech: 'まずは画面に方眼紙をかぶせて、すべての点に「横いくつ、縦いくつ」という番地をつけます。すると、二つの点のあいだの距離が、定規を使わずに計算だけで出せるようになります。たとえば横の差が三、縦の差が四なら、直角三角形の三平方の定理で「三の二乗たす四の二乗は二十五」。二乗して二十五になる数は五なので、斜めの距離はぴったり五だと一瞬で計算できるんです。',
      enter: function () { gms1Enter(1); },
      tick: function (p, ms) { gms1Tick(1, ms, p); }
    },
    {
      id: 'gms1-circle', unit: 'geom_std', scene: 1, dur: 25800, voiceAt: 0.25,
      speech: 'この距離の計算ができると、なんと「丸い円」まで数式に翻訳できます。円とは「中心からの距離がずっと同じ点の集まり」ですよね。だから「横の差の二乗たす縦の差の二乗が、半径の二乗になる場所」と書いてしまえば、コンピュータは絵を見なくても、どこに円があるかを完全に理解できるんです。これが「図形と式」という大発明のスタートです。',
      enter: function () { gms1Enter(2); },
      tick: function (p, ms) { gms1Tick(2, ms, p); }
    },
    /* ---- Scene 2：同じ「円のルール」が、ゲームと GPS を動かす ---- */
    {
      id: 'gms2-hit', unit: 'geom_std', scene: 2, dur: 29300, voiceAt: 0.25,
      speech: 'さっそくこの翻訳を使って、ゲームの当たり判定を見てみましょう。キャラクターと敵のまわりに、見えない円をかぶせておきます。もし二つの円が離れていれば、中心どうしの距離は、二つの半径を足した長さより大きくなります。逆に、中心どうしの距離が半径の合計以下になった瞬間、二つの円は重なります。コンピュータは毎秒六十回もこの引き算と比べっこをして、「当たった！」と判定しているんです。',
      enter: function () { gms2Enter(0); },
      tick: function (p, ms) { gms2Tick(0, ms, p); }
    },
    {
      id: 'gms2-play', unit: 'geom_std', scene: 2, dur: 15000, voiceAt: 0.25,
      interactive: true, interactiveKind: 'gms_hit',
      speech: 'スライダーで左のキャラクターを動かしてみましょう。中心の距離と、半径の合計を比べた数字に注目してください。距離が半径の合計を下回った瞬間、ピタッと当たり判定が光りますよ。',
      enter: function () { gms2Enter(1); },
      tick: function (p, ms) { gms2Tick(1, ms, p); }
    },
    {
      id: 'gms2-gps', unit: 'geom_std', scene: 2, dur: 34500, voiceAt: 0.25,
      speech: '実は、スマホの地図で自分の現在地がわかる GPS も、まったく同じ「円のルール」で動いています。宇宙にある人工衛星から電波が届くまでの時間を測ると、衛星から自分までの距離がわかります。つまり自分は「その距離を半径とする円のフチのどこか」にいるはずです。衛星が一つだと、まだ円の上のどこかわかりません。二つ目の衛星の円を重ねると、候補は交点の二か所に絞られます。そして三つ目の円を重ねた瞬間、たった一点に現在地がピタッと確定するんです。',
      enter: function () { gms2Enter(2); },
      tick: function (p, ms) { gms2Tick(2, ms, p); }
    },
    /* ---- Scene 3：「いちばん近い」を分ける地図――ボロノイ図 ---- */
    {
      id: 'gms3-bisect', unit: 'geom_std', scene: 3, dur: 26900, voiceAt: 0.25,
      speech: '今度は、街づくりの問題です。たとえば町にパン屋さんが二軒あったとしましょう。住民が「近い方のお店」へ行くとしたら、町はどんなふうに分かれるでしょう。どちらのお店からも距離がぴったり同じになる点をつないでいくと、二軒を結ぶ線に直角に交わるまっすぐな境界線――「垂直二等分線」ができます。この線を境に、右と左で近いお店がスパッと切り替わるんです。',
      enter: function () { gms3Enter(0); },
      tick: function (p, ms) { gms3Tick(0, ms, p); }
    },
    {
      id: 'gms3-voronoi', unit: 'geom_std', scene: 3, dur: 29600, voiceAt: 0.25,
      speech: 'お店が三軒、四軒と増えたら、すべてのペアのあいだに同じ境界線を引いていきます。すると町全体が、それぞれの店に「いちばん近いエリア」ごとの多角形にきれいに色分けされます。この縄張り地図を「ボロノイ図」と呼びます。新しいコンビニをどこに出せばお客さんを取り合わず広大なエリアを取れるか、あるいは救急車の担当エリアをどう分ければ一番早く着けるか、そんな計算に大活躍しています。',
      enter: function () { gms3Enter(1); },
      tick: function (p, ms) { gms3Tick(1, ms, p); }
    },
    {
      id: 'gms3-play', unit: 'geom_std', scene: 3, dur: 15000, voiceAt: 0.25,
      interactive: true, interactiveKind: 'gms_shop',
      speech: 'スライダーで上のお店を左右に動かしてみてください。お店をちょっと動かしただけで、まわりの境界線がぜんぶ連動して縄張りがガラッと変わるのがわかりますよ。',
      enter: function () { gms3Enter(2); },
      tick: function (p, ms) { gms3Tick(2, ms, p); }
    },
    /* ---- Scene 4：条件の「エリア」から、いちばん儲かる『角』を見つける ---- */
    {
      id: 'gms4-cond', unit: 'geom_std', scene: 4, dur: 28900, voiceAt: 0.25,
      speech: '最後に、「図形と式」がビジネスのお金もうけを助ける驚きのワザを見てみましょう。あなたはケーキ屋さんで、ケーキとクッキーを何個ずつ作るか迷っています。材料の小麦粉には限りがあるし、オーブンを使える時間にも限りがあります。横軸をケーキの個数、縦軸をクッキーの個数にして、それぞれの限界を直線で引くと、「両方の線の下側」が、今日じっさいに作れる組み合わせのエリアになります。',
      enter: function () { gms4Enter(0); },
      tick: function (p, ms) { gms4Tick(0, ms, p); }
    },
    {
      id: 'gms4-profit', unit: 'geom_std', scene: 4, dur: 37400, voiceAt: 0.25,
      speech: 'では、この広いエリアの中のどの点を選べば、一番もうかるのでしょう。そしてその儲けはいくらになるのでしょう？全部の点を計算する必要はありません。たとえば「儲けがちょうど千円になる組み合わせ」を線で結ぶと、斜めの直線になります。儲けを二千円、三千円と増やすほど、この「利益の線」は平行のまま右上へスライドしていきます。そして、作れるエリアからギリギリ離れる最後の瞬間――ぶつかる場所は、必ずエリアの「角」になるんです！だから「角」だけ調べれば、最大の儲けが一発で見つかります。',
      enter: function () { gms4Enter(1); },
      tick: function (p, ms) { gms4Tick(1, ms, p); }
    },
    {
      id: 'gms4-grid', unit: 'geom_std', scene: 4, dur: 27400, voiceAt: 0.25,
      speech: 'ただし、現実のケーキ屋さんでは「ケーキを三・七個作る」わけにはいきませんよね。そんなときは、見つけた「角」のすぐ近くにある、方眼紙のちょうどマス目の交点――整数の組み合わせをチェックします。図形で大まかな最高地点を絞り込み、最後は現実の条件に合わせる。これは工場の生産計画やトラックの配送ルートを決める場合にも使われている、現場の知恵です。',
      enter: function () { gms4Enter(2); },
      tick: function (p, ms) { gms4Tick(2, ms, p); }
    },
    /* ---- Scene 5：形を数字に翻訳すると、計算機が世界を見渡せる ---- */
    {
      id: 'gms5-wrap', unit: 'geom_std', scene: 5, dur: 25200, voiceAt: 0.25,
      speech: '点に番地をつけ、距離や境界や条件を数式に翻訳する。たったそれだけで、目を持たないコンピュータが、ゲームの当たり判定も、宇宙からの GPS も、お店の縄張り地図も、工場のいちばん儲かる計画も、すべて一瞬で計算できるようになります。「形」と「計算」をつなぐこの橋こそが、デジタルの時代を支える土台になっているんです。',
      enter: function () { gms5Enter(0); },
      tick: function (p, ms) { gms5Tick(0, ms, p); }
    }
  ];

  /* ================================================================== */
  /* 高校数学メモ（5シーン対応）                                          */
  /* ================================================================== */
  var GMS_MATH_NOTES = {
    1: {
      title: '座標と距離：形を数字にする番地',
      eqs: '点 A = (x, y) ／ 2点間の距離 = √((x₂−x₁)² + (y₂−y₁)²)\n円：(x − a)² + (y − b)² = r²',
      body: '平面に縦横の目盛りを引くと、すべての点が2つの数字で表せます。距離は三平方の定理そのもので、「距離が一定」を式にすると円になります。'
    },
    2: {
      title: '円と距離で当たり判定・現在地',
      eqs: '当たり：中心間の距離 d ≦ r₁ + r₂\n円の交点：2円の式を連立して求める',
      body: '円どうしの接触は距離と半径の和の比較だけで分かります。円を重ねて交点を絞るのが GPS のしくみです。'
    },
    3: {
      title: '垂直二等分線とボロノイ図',
      eqs: '2点 A, B から等距離：|P − A| = |P − B|\n境界は直線：2(B − A)・P = |B|² − |A|²',
      body: '「どこからも一番近い」を集めると、街は最寄りエリアに分割されます。境界線は必ず2点を結ぶ線分の垂直二等分線です。'
    },
    4: {
      title: '不等式の表す領域と線形計画法',
      eqs: '条件：a x + b y ≦ c を満たす領域\n利益 P = p x + q y は直線。平行移動して領域に最後に接する角が最大・最小',
      body: '連立不等式の共通部分が「作れる範囲」。等しい利益の直線を動かすと、最適解は必ず領域の頂点（角）に現れます。'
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
      goal: 'お題：左のキャラを動かして、中心の距離 d が半径の合計 1.8 以下になる「当たり」を作ろう',
      clearText: 'クリア！d ≦ 1.8 になって、二つの円が重なった！',
      check: function () { return gmsHitDist() <= GMS_HIT_SUM + 1e-9; }
    },
    gms_shop: {
      goal: 'お題：店 C を左右に動かして、C の担当エリアが広がる位置を探そう',
      clearText: 'クリア！店 C の担当エリアがぐっと広がった！',
      check: function () { return gmsShopPct(S.gmsShopX) >= 15.4; }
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
      1: '目を持たないコンピュータに「形」を教える発明',
      2: '同じ「円のルール」が、ゲームとGPSを動かす',
      3: '「いちばん近い」を分ける地図――ボロノイ図',
      4: '条件の「エリア」から、いちばん儲かる「角」を見つける',
      5: '形を数字に翻訳すると、計算機が世界を見渡せる'
    },
    endTitle: '形を数字に翻訳すると、世界を見渡せる',
    endText: 'ゲームの当たり判定も、宇宙からの GPS も、お店の縄張り地図も、いちばん儲かる生産計画も。すべては「番地と式」に翻訳する図形と式の力でした。',
    canvasLabel: '手描き風のアニメーション。ゲーム画面と数字の地図の対比、横3・縦4から距離5を出す三平方の定理、距離が一定の点が集まってできる円、2つの円の中心距離と半径の合計の比べっこ、3つの円が1点に交わるGPS、2店の垂直二等分線から5店のボロノイ図、条件の領域に利益の線をスライドさせて角を見つける生産計画、角のまわりの格子点をルーペで確認する場面を5つのシーンで表示します。',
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
