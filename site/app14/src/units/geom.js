/*
 * 単元12「図形と方程式 — 形を「式」に変えて操る」
 *   設計書: docs/数学は世の中でどのように使われるか 残り単元/12_ai.md
 *   このファイルは registerExternalUnit({...}) を1回呼ぶだけの独立した断片。
 *   状態は S.gm* / S.gm.*（接頭辞 gm）。数値は下の定数だけを単一ソースにする。
 *   文字は「軸 11px／数値 14px／見出し 16px（1280）」を下限にする。
 */
(function () {
  'use strict';

  var TAU = Math.PI * 2;

  /* ------------------------------------------------------------------ */
  /* 音声の実測長（round(ファイルサイズ / 12) - 60 ms）                    */
  /*   audio/nemo/gm*.mp3 のサイズから算出。作り直したらここを更新する。   */
  /* ------------------------------------------------------------------ */
  var GM_AUDIO = {
    'gm1-coord': 7728, 'gm1-line': 12360, 'gm1-eq': 13176, 'gm1-circle': 16608,
    'gm2-hit': 9744, 'gm2-cond': 10152, 'gm2-dist': 11904, 'gm2-play': 6840,
    'gm3-region': 19416, 'gm3-lp': 21600, 'gm3-integer': 13344, 'gm3-play': 6120,
    'gm4-bisect': 10728, 'gm4-voronoi': 14040, 'gm4-play': 8808,
    'gm5-radio': 10056, 'gm5-gps': 18144, 'gm5-lane': 11376,
    'gm6-recap': 13272, 'gm6-kinds-1': 17400, 'gm6-kinds-2': 11448,
    'gm6-many': 31152, 'gm6-close': 11640
  };

  /* 各ステップの設計尺（ms） */
  var GM_DUR = {
    1: [8300, 13000, 13800, 17200],
    2: [10300, 10800, 12500, 7400],
    3: [20000, 22200, 13900, 6900],
    4: [11300, 14600, 9400],
    5: [10700, 18700, 12000],
    6: [14000, 16000, 13500, 26500, 13500]
  };

  /* ------------------------------------------------------------------ */
  /* 数値モデル（設計書 §2 を単一ソース化）                               */
  /* ------------------------------------------------------------------ */
  /* Scene 2：当たり判定 */
  var G2_B = [3.5, 2.2], G2_RB = 1.1, G2_RA = 0.8;
  var G2_SUM = G2_RA + G2_RB;            /* 1.9 */
  /* Scene 3：線形計画（製品X 3万円・製品Y 4万円） */
  var G3_PROFIT = [3, 4];
  var G3_POLY = [[0, 0], [5, 0], [3, 4], [0, 5.5]];
  var G3_BEST = 25;
  /* Scene 4：3店舗 */
  var G4_A = [2.2, 2.0], G4_B = [7.8, 2.0], G4_CY = 4.6;
  var G4_XMIN = 1.5, G4_XMAX = 8.5;

  /* ------------------------------------------------------------------ */
  /* 文字サイズと小さな道具                                              */
  /* ------------------------------------------------------------------ */
  function gmF() { return fx(); }
  function gmNarrow() { return W < 620; }
  function gmAxSize() { return Math.max(9.5, 10.2 * gmF()); }
  function gmNumSize() { return Math.max(11, 12.2 * gmF()); }
  function gmBigSize() { return Math.max(13, 15.6 * gmF()); }
  /* 見出しは 1280 で 16px。狭幅でも入る範囲で最大化し、縮めて逃げない */
  function gmHeadSize(txt) {
    var base = Math.max(12, 13.6 * gmF());
    if (!txt) return base;
    var fit = (W * 0.94) / Math.max(1, String(txt).length) * 0.96;
    return Math.max(11.5, Math.min(16, Math.min(base + 4, fit)));
  }
  function gmCue(p, a, b) { return clamp((p - a) / ((b - a) || 1), 0, 1); }
  function gmFmt(v, n) { return Number(v).toFixed(n == null ? 1 : n); }
  function gmLineW() { return Math.max(1.3, 1.45 * gmF()); }

  /* 見出し（狭幅では渡した行に分ける） */
  function gmHeading(lines, alpha) {
    var arr = (gmNarrow() && lines.length > 1) ? lines : [lines.join('')];
    var s = Math.min(16, Math.max(12, gmHeadSize(arr[0])));
    var y = H * 0.045;
    for (var i = 0; i < arr.length; i++) {
      text(arr[i], W / 2, y + s * 0.72 + i * s * 1.32, {
        size: s, weight: 700, alpha: alpha, maxWidth: W * 0.94
      });
    }
    return y + s * 1.32 * arr.length;
  }

  /* ------------------------------------------------------------------ */
  /* 図の領域（余白・スライダー・読み上げパネルの逃げ）                   */
  /* ------------------------------------------------------------------ */
  function gmLayout(opt) {
    opt = opt || {};
    var narrow = W < 620;
    var rs = 0;
    if (opt.slider && typeof sliderReserve === 'function') rs = sliderReserve();
    else if (opt.drag && typeof qDragReserve === 'function') rs = qDragReserve();
    var bot = H * (opt.bot == null ? 0.88 : opt.bot) - rs;
    var i;
    if (narrow) {
      /* 狭幅は文字が大きい割に高さが足りない。パネルは2行に絞り、
         その分を図に回す（重なりを作らない） */
      var pl = opt.lines == null ? 2 : opt.lines;
      var lineH = Math.max(11, 12.2 * gmF()) * 1.5;
      var panelH = pl * lineH + Math.max(4, H * 0.02);
      var top = H * (opt.top == null ? 0.17 : opt.top);
      var h = bot - top - panelH;
      if (h < 44) h = Math.max(38, bot - top - panelH);
      return {
        narrow: true, narrowLines: pl, box: { x0: W * 0.10, w: W * 0.80, y0: top, h: h },
        panelY: top + h + Math.max(6, H * 0.02), bottom: bot
      };
    }
    var y0 = H * 0.20;
    var hh = bot - y0;
    if (hh < H * 0.40) hh = Math.max(90, H * 0.40);
    i = Math.min(hh * 0.24, H * 0.16);
    return {
      narrow: false, box: { x0: W * 0.07, w: W * 0.52, y0: y0, h: hh },
      panelX: W * 0.76, panelY: y0 + i, bottom: bot
    };
  }

  /* 等倍の座標平面（円が楕円にならないよう、世界座標の縦横比を保つ） */
  function gmPlane(box, xmin, xmax, ymin, ymax) {
    var u = Math.min(box.w / (xmax - xmin), box.h / (ymax - ymin));
    var w = (xmax - xmin) * u, h = (ymax - ymin) * u;
    var ox = box.x0 + (box.w - w) / 2, oy = box.y0 + (box.h - h) / 2;
    return {
      u: u, x0: ox, y0: oy, x1: ox + w, y1: oy + h, w: w, h: h,
      xmin: xmin, xmax: xmax, ymin: ymin, ymax: ymax,
      px: function (x) { return ox + (x - xmin) * u; },
      py: function (y) { return oy + h - (y - ymin) * u; }
    };
  }

  function gmGrid(g, a, step) {
    if (a <= 0.01) return;
    step = step || 1;
    var x, y;
    for (x = Math.ceil(g.xmin / step) * step; x <= g.xmax + 1e-9; x += step) {
      inkPts([[g.px(x), g.y0], [g.px(x), g.y1]], {
        color: C.ink, width: 1, jitter: 0.06, seed: 500 + Math.round(x * 10), alpha: a * 0.09
      });
    }
    for (y = Math.ceil(g.ymin / step) * step; y <= g.ymax + 1e-9; y += step) {
      inkPts([[g.x0, g.py(y)], [g.x1, g.py(y)]], {
        color: C.ink, width: 1, jitter: 0.06, seed: 700 + Math.round(y * 10), alpha: a * 0.09
      });
    }
  }

  function gmAxes(g, a) {
    if (a <= 0.01) return;
    var f = gmF(), s = gmAxSize();
    var yy = g.py(clamp(0, g.ymin, g.ymax));
    var xx = g.px(clamp(0, g.xmin, g.xmax));
    lineWithArrow(g.x0, yy, g.x1, yy, C.ink, Math.max(1.1, 1.3 * f), a * 0.82);
    lineWithArrow(xx, g.y1, xx, g.y0, C.ink, Math.max(1.1, 1.3 * f), a * 0.82);
    text('x', g.x1 - s * 0.5, yy - s * 0.9, { size: s, color: C.light, alpha: a });
    text('y', xx + s * 0.9, g.y0 + s * 0.4, { size: s, color: C.light, alpha: a });
    text('O', xx - s * 0.55, yy + s * 0.85, {
      size: s, color: C.light, alpha: a, align: 'right'
    });
  }

  /* 整数の目盛り（範囲が広いときは 2 おき） */
  function gmTicks(g, a) {
    if (a <= 0.01) return;
    var s = gmAxSize();
    var step = ((g.xmax - g.xmin) > 9) ? 2 : 1;
    /* 1目盛りが文字より狭いと数字が潰れるので、そのときは省く */
    if (g.u * step < 24) return;
    var x, y, xAxisY = g.py(clamp(0, g.ymin, g.ymax));
    var yAxisX = g.px(clamp(0, g.xmin, g.xmax));
    for (x = Math.ceil(g.xmin / step) * step; x <= g.xmax + 1e-9; x += step) {
      if (Math.abs(x) < 1e-9) continue;
      text(String(Math.round(x)), g.px(x), xAxisY + s * 1.15, {
        size: s, color: C.light, alpha: a * 0.9, maxWidth: g.u * step * 1.6
      });
    }
    for (y = Math.ceil(g.ymin / step) * step; y <= g.ymax + 1e-9; y += step) {
      if (Math.abs(y) < 1e-9) continue;
      text(String(Math.round(y)), yAxisX - s * 0.55, g.py(y), {
        size: s, color: C.light, alpha: a * 0.9, align: 'right', maxWidth: g.u * step * 1.6
      });
    }
  }

  /* 傾き m・切片 b の直線を図の枠で切って引く */
  function gmSegLine(g, m, b) {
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

  function gmDot(x, y, r, color, a) {
    if (a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = color || C.verm;
    ctx.beginPath();
    ctx.arc(x, y, Math.max(1.2, r), 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  function gmCirclePts(cx, cy, r, f0, f1, n) {
    var pts = [], N = n || 72, i, t;
    for (i = 0; i <= N; i++) {
      t = f0 + (f1 - f0) * i / N;
      pts.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]);
    }
    return pts;
  }

  function gmRing(cx, cy, r, color, width, a, dash) {
    if (a <= 0.01 || r <= 0.5) return;
    inkPts(gmCirclePts(cx, cy, r, 0, TAU, 76), {
      color: color || C.ink, width: width == null ? gmLineW() : width,
      jitter: 0.22, seed: 91, alpha: a, dash: dash
    });
  }

  /* 式・数値のパネル（広い画面は図の右、狭幅は図の下） */
  function gmPanel(L, lines, a) {
    if (a <= 0.01) return;
    var def = gmNumSize(), i, y = L.panelY;
    var arr = L.narrow ? lines.slice(0, L.narrowLines || 2) : lines;
    for (i = 0; i < arr.length; i++) {
      var it = arr[i];
      var str = (typeof it === 'string') ? it : it.text;
      var col = (typeof it === 'string') ? C.ink : (it.color || C.ink);
      var sz = (typeof it === 'string') ? def : (it.size || def);
      var wt = (typeof it === 'string') ? 600 : (it.weight || 600);
      if (L.narrow) {
        text(str, W / 2, y + sz * 0.62, {
          size: sz, color: col, alpha: a, weight: wt, maxWidth: W * 0.92
        });
      } else {
        text(str, L.panelX, y + sz * 0.62, {
          size: sz, color: col, alpha: a, weight: wt, maxWidth: W * 0.29
        });
      }
      y += sz * 1.5;
    }
  }

  /* ------------------------------------------------------------------ */
  /* 状態                                                                */
  /* ------------------------------------------------------------------ */
  function gmResetState() {
    S.gm1A = 0; S.gm1AT = 0; S.gm2A = 0; S.gm2AT = 0;
    S.gm3A = 0; S.gm3AT = 0; S.gm4A = 0; S.gm4AT = 0;
    S.gm5A = 0; S.gm5AT = 0; S.gm6A = 0; S.gm6AT = 0;
    S.gm = {
      scene: 0,
      stepOf: [0, 0, 0, 0, 0, 0, 0],
      msOf: [0, 0, 0, 0, 0, 0, 0],
      /* 体験の操作値（単元を移るまで保持） */
      hitX: 1.2,      /* gm2-play：プレイヤー円Aの中心 x */
      lpP: 12,        /* gm3-play：目標利益 P */
      shopX: 5.0,     /* gm4-play：店舗Cの x */
      s6: {
        step: 0, ms: 0,
        dot: [0, 0, 0, 0, 0, 0], cur: -1,
        typeOn: [0, 0, 0, 0, 0], typeLit: [1, 1, 1, 1, 1],
        ex: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        exLit: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        baseA: 1, kindsA: 0, gridA: 0, closeA: 0, tan: 0
      }
    };
  }

  function gmEnsure() { if (!S.gm || !S.gm.s6) gmResetState(); }

  /* enter：シーン別アルファの目標値を即時確定し、そのシーンの初期見え方を作る */
  function gmEnter(n, k) {
    gmEnsure();
    S.gm1AT = (n === 1) ? 1 : 0;
    S.gm2AT = (n === 2) ? 1 : 0;
    S.gm3AT = (n === 3) ? 1 : 0;
    S.gm4AT = (n === 4) ? 1 : 0;
    S.gm5AT = (n === 5) ? 1 : 0;
    S.gm6AT = (n === 6) ? 1 : 0;
    S.gm.scene = n;
    S.gm.stepOf[n] = k;
    S.gm.msOf[n] = 0;
    if (n === 6) gmS6Enter(k);
  }

  /* tick：ms だけから決める（シーク再現の要） */
  function gmTick(n, k, ms) {
    gmEnsure();
    ms = ms == null ? 0 : ms;
    S.gm.scene = n;
    S.gm.stepOf[n] = k;
    S.gm.msOf[n] = ms;
    if (n === 6) gmS6Tick(k, ms);
  }

  function gmStepP(n) {
    var k = S.gm.stepOf[n] | 0;
    var ms = S.gm.msOf[n] || 0;
    return clamp(ms / GM_DUR[n][k], 0, 1);
  }

  /* ================================================================== */
  /* Scene 1：座標の発明（形を式にする）                                  */
  /* ================================================================== */
  function gmS1Draw(a) {
    var k = S.gm.stepOf[1] | 0;
    var p = gmStepP(1);
    var L = gmLayout();
    var g = gmPlane(L.box, -1.3, 6.4, -1.3, 6.4);
    gmGrid(g, a);
    gmAxes(g, a);
    gmTicks(g, a);
    if (k === 0) gmS1Coord(g, a, p, L);
    else if (k === 1) gmS1Line(g, a, p, L);
    else if (k === 2) gmS1Eq(g, a, p, L);
    else gmS1Circle(g, a, p, L);
  }

  function gmS1Coord(g, a, p, L) {
    var f = gmF(), s = gmAxSize();
    var guide = gmCue(p, 0.22, 0.46);
    var dotA = gmCue(p, 0.46, 0.62);
    var px = g.px(3), py = g.py(2);
    gmHeading(['座標があれば、位置は2つの数で書ける'], a);
    if (guide > 0.01) {
      inkPts([[g.px(0), py], [px, py]], {
        color: C.indigo, width: Math.max(1, 1.2 * f), jitter: 0.15, seed: 11,
        alpha: a * guide * 0.75, dash: [5, 4]
      });
      inkPts([[px, g.py(0)], [px, py]], {
        color: C.indigo, width: Math.max(1, 1.2 * f), jitter: 0.15, seed: 12,
        alpha: a * guide * 0.75, dash: [5, 4]
      });
      text('3', px, g.py(0) + s * 1.85, { size: s, color: C.indigo, alpha: a * guide, weight: 700 });
      text('2', g.px(0) - s * 0.6, py, {
        size: s, color: C.indigo, alpha: a * guide, weight: 700, align: 'right'
      });
    }
    if (dotA > 0.01) {
      gmDot(px, py, Math.max(2.6, 3.6 * f), C.verm, a * dotA);
      text('(3, 2)', px + s * 0.9, py - s * 1.5, {
        size: gmNumSize(), color: C.verm, alpha: a * dotA, weight: 700,
        align: 'left', maxWidth: W * 0.30
      });
    }
    gmPanel(L, [
      '横の番地が x、縦の番地が y',
      { text: '点 (3, 2) は x = 3、y = 2', color: C.verm, weight: 700 },
      'どんな点も、2つの数字で指定できる'
    ], a);
  }

  function gmS1Line(g, a, p, L) {
    var f = gmF(), s = gmAxSize();
    var A = [0, 1], B = [3, 4], Cc = [5, 6];
    var pA = gmCue(p, 0.04, 0.18), pB = gmCue(p, 0.14, 0.30);
    var tri = gmCue(p, 0.28, 0.50), ln = gmCue(p, 0.40, 0.62);
    var pred = gmCue(p, 0.66, 0.90);
    gmHeading(['2点が決まれば、直線の式が決まる'], a);
    if (ln > 0.01) {
      var seg = gmSegLine(g, 1, 1);
      if (seg) {
        inkPts(seg, {
          color: C.indigo, width: Math.max(1.8, 2.2 * f), jitter: 0.2, seed: 21,
          alpha: a * ln
        });
      }
    }
    if (tri > 0.01) {
      /* 傾きの三角形：横の増え方3・縦の増え方3 */
      inkPts([[g.px(A[0]), g.py(A[1])], [g.px(B[0]), g.py(A[1])], [g.px(B[0]), g.py(B[1])]], {
        color: C.light, width: Math.max(1.1, 1.3 * f), jitter: 0.15, seed: 22,
        alpha: a * tri * 0.9, dash: [5, 4]
      });
      text('横 +3', (g.px(A[0]) + g.px(B[0])) / 2, g.py(A[1]) + s * 1.35, {
        size: s, color: C.light, alpha: a * tri, maxWidth: g.u * 3
      });
      text('縦 +3', g.px(B[0]) + s * 0.6, (g.py(A[1]) + g.py(B[1])) / 2, {
        size: s, color: C.light, alpha: a * tri, align: 'left', maxWidth: W * 0.2
      });
    }
    var pts = [[A[0], A[1], pA], [B[0], B[1], pB]];
    var names = ['(0, 1)', '(3, 4)'], i;
    for (i = 0; i < 2; i++) {
      if (pts[i][2] <= 0.01) continue;
      gmDot(g.px(pts[i][0]), g.py(pts[i][1]), Math.max(2.6, 3.6 * f), C.verm, a * pts[i][2]);
      if (i === 0) {
        text(names[i], g.px(pts[i][0]) - s * 0.7, g.py(pts[i][1]) - s * 2.4, {
          size: s, color: C.ink, alpha: a * pts[i][2], align: 'right',
          maxWidth: W * 0.22
        });
        text('切片 1', g.px(pts[i][0]) - s * 0.7, g.py(pts[i][1]) - s * 1.1, {
          size: s, color: C.verm, alpha: a * pts[i][2], align: 'right', weight: 700,
          maxWidth: W * 0.22
        });
      } else {
        text(names[i], g.px(pts[i][0]) + s * 0.8, g.py(pts[i][1]) - s * 1.4, {
          size: s, color: C.ink, alpha: a * pts[i][2], align: 'left',
          maxWidth: W * 0.22
        });
      }
    }
    if (pred > 0.01) {
      gmDot(g.px(Cc[0]), g.py(Cc[1]), Math.max(2.4, 3.2 * f), C.verm, a * pred);
      inkPts([[g.px(Cc[0]), g.py(Cc[1])], [g.px(Cc[0]), g.py(0)]], {
        color: C.verm, width: 1, jitter: 0.1, seed: 23, alpha: a * pred * 0.5, dash: [4, 4]
      });
      text('x = 5 → y = 6', g.px(Cc[0]), g.py(Cc[1]) - s * 1.5, {
        size: gmNumSize(), color: C.verm, alpha: a * pred, weight: 700,
        maxWidth: W * 0.34
      });
    }
    gmPanel(L, [
      '傾き = 縦の増え方 ÷ 横の増え方',
      '傾き = 3 ÷ 3 = 1',
      { text: 'y = x + 1（切片は 1）', color: C.verm, weight: 700 },
      '式があれば、先の点も計算できる'
    ], a);
  }

  function gmS1Eq(g, a, p, L) {
    var f = gmF(), s = gmAxSize();
    var ln = gmCue(p, 0.03, 0.24);
    var ci = gmCue(p, 0.22, 0.56);
    var ip = gmCue(p, 0.64, 0.84);
    gmHeading(['直線は一次の式、円は二乗の式'], a);
    if (ln > 0.01) {
      var seg = gmSegLine(g, 1, 1);
      if (seg) {
        inkPts(seg, {
          color: C.indigo, width: Math.max(1.8, 2.2 * f), jitter: 0.2, seed: 31,
          alpha: a * ln
        });
      }
    }
    var cx = g.px(3), cy = g.py(2), r = 2 * g.u;
    if (ci > 0.01) {
      var pts = gmCirclePts(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + TAU, 84);
      inkPts(partial(pts, ci), {
        color: C.verm, width: Math.max(1.7, 2.1 * f), jitter: 0.2, seed: 32, alpha: a
      });
      gmDot(cx, cy, Math.max(2, 2.8 * f), C.ink, a * ci);
      text('中心 (3, 2)', cx, cy + s * 1.6, {
        size: s, color: C.ink, alpha: a * ci, maxWidth: W * 0.3
      });
    }
    if (ip > 0.01) {
      /* 交点 (1, 2) と (3, 4) */
      gmDot(g.px(1), g.py(2), Math.max(2.6, 3.4 * f), C.verm, a * ip);
      gmDot(g.px(3), g.py(4), Math.max(2.6, 3.4 * f), C.verm, a * ip);
      text('(1, 2)', g.px(1) - s * 0.7, g.py(2) + s * 1.4, {
        size: s, color: C.verm, alpha: a * ip, align: 'right', maxWidth: W * 0.2
      });
      text('(3, 4)', g.px(3) + s * 0.7, g.py(4) - s * 1.3, {
        size: s, color: C.verm, alpha: a * ip, align: 'left', maxWidth: W * 0.2
      });
    }
    gmPanel(L, [
      { text: '直線  y = x + 1', color: C.indigo, weight: 700 },
      { text: '円  (x−3)² + (y−2)² = 4', color: C.verm, weight: 700 },
      '2つの式を連立すれば、交点が求まる',
      { text: '交点 (1, 2) と (3, 4)', color: C.verm, weight: 700 }
    ], a);
  }

  function gmS1Circle(g, a, p, L) {
    var f = gmF(), s = gmAxSize();
    var grow = gmCue(p, 0.04, 0.45);
    var tri = gmCue(p, 0.34, 0.68);
    var lab = gmCue(p, 0.60, 0.86);
    gmHeading(['円は、中心から等距離の点の集まり'], a);
    var cx = g.px(3), cy = g.py(2), r = 2 * g.u;
    gmDot(cx, cy, Math.max(2, 2.8 * f), C.ink, a * gmCue(p, 0.02, 0.14));
    text('中心 (3, 2)', cx - s * 0.4, cy + s * 1.45, {
      size: s, color: C.ink, alpha: a * gmCue(p, 0.04, 0.2), align: 'right', maxWidth: W * 0.28
    });
    var pts = gmCirclePts(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + TAU, 90);
    inkPts(partial(pts, grow), {
      color: C.verm, width: Math.max(1.8, 2.2 * f), jitter: 0.22, seed: 41, alpha: a
    });
    /* 中心 (3, 2) と円周の点 (4.6, 3.2) を結ぶ直角三角形（横差1.6・縦差1.2・半径2） */
    var qx = g.px(4.6), qy = g.py(3.2);
    if (tri > 0.01) {
      /* 直角三角形の薄い塗り */
      ctx.save();
      ctx.globalAlpha = a * tri * 0.10;
      ctx.fillStyle = C.indigo;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(qx, cy);
      ctx.lineTo(qx, qy);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      /* 横の差・縦の差（破線）と斜辺（半径・実線） */
      inkPts([[cx, cy], [qx, cy]], {
        color: C.indigo, width: Math.max(1.3, 1.6 * f), jitter: 0.12, seed: 42,
        alpha: a * tri * 0.9, dash: [5, 4]
      });
      inkPts([[qx, cy], [qx, qy]], {
        color: C.indigo, width: Math.max(1.3, 1.6 * f), jitter: 0.12, seed: 43,
        alpha: a * tri * 0.9, dash: [5, 4]
      });
      inkPts([[cx, cy], [qx, qy]], {
        color: C.verm, width: Math.max(1.7, 2.1 * f), jitter: 0.14, seed: 44,
        alpha: a * tri
      });
      /* 直角マーク */
      var rm = Math.max(5, g.u * 0.22);
      inkPts([[qx - rm, cy], [qx - rm, cy - rm], [qx, cy - rm]], {
        color: C.indigo, width: 1.2, jitter: 0.08, seed: 45, alpha: a * tri * 0.85
      });
      gmDot(qx, qy, Math.max(2.4, 3.2 * f), C.verm, a * tri);
      text('(x, y)', qx + s * 0.5, qy - s * 1.0, {
        size: s, color: C.verm, alpha: a * tri, align: 'left', weight: 700, maxWidth: W * 0.2
      });
    }
    if (lab > 0.01) {
      text('横の差 x−3', (cx + qx) / 2, cy + s * 1.45, {
        size: s, color: C.indigo, alpha: a * lab, weight: 700, maxWidth: W * 0.26
      });
      text('縦の差 y−2', qx + s * 0.55, (cy + qy) / 2, {
        size: s, color: C.indigo, alpha: a * lab, align: 'left', weight: 700, maxWidth: W * 0.26
      });
      text('r = 2', (cx + qx) / 2 - s * 0.4, (cy + qy) / 2 - s * 1.1, {
        size: gmNumSize(), color: C.verm, alpha: a * lab, weight: 700,
        align: 'right', maxWidth: W * 0.22
      });
    }
    gmPanel(L, [
      '中心 (3, 2)、半径 r = 2',
      { text: '(x−3)² + (y−2)² = 2²', color: C.verm, weight: 700 },
      '横の差² ＋ 縦の差² ＝ 半径²',
      '三平方の定理が、そのまま円の式'
    ], a);
  }

  /* ================================================================== */
  /* Scene 2：ゲームの当たり判定は「円と距離」                            */
  /* ================================================================== */
  function gmS2Draw(a) {
    var k = S.gm.stepOf[2] | 0;
    var p = gmStepP(2);
    if (k === 2) { gmS2Dist(a, p); return; }
    var L = gmLayout(k === 3 ? { drag: true } : {});
    var g = gmPlane(L.box, -0.3, 7.3, -0.5, 4.9);
    var xA;
    if (k === 3) xA = clamp(S.gm.hitX, 0.5, 6.0);
    else if (k === 1) xA = lerp(0.55, 1.96, gmCue(p, 0.10, 0.62));
    else xA = 1.2;
    gmS2Field(g, a, xA, k, p, L);
  }

  function gmS2Field(g, a, xA, k, p, L) {
    var f = gmF(), s = gmAxSize();
    var d = Math.abs(xA - G2_B[0]);
    var hit = d <= G2_SUM + 1e-9;
    var cA = [g.px(xA), g.py(G2_B[1])];
    var cB = [g.px(G2_B[0]), g.py(G2_B[1])];
    var rA = G2_RA * g.u, rB = G2_RB * g.u;
    var app = gmCue(p, 0.02, 0.18);
    var i;

    gmHeading(['コンピュータは、2つの円の距離を見ている'], a);
    gmGrid(g, a * 0.8);
    gmAxes(g, a * 0.75);

    /* 障害物 B */
    ctx.save();
    ctx.globalAlpha = a * app * 0.13;
    ctx.fillStyle = C.indigo;
    ctx.beginPath();
    ctx.arc(cB[0], cB[1], rB, 0, TAU);
    ctx.fill();
    ctx.restore();
    gmRing(cB[0], cB[1], rB, C.indigo, Math.max(1.6, 2.0 * f), a * app);

    /* プレイヤー A */
    ctx.save();
    ctx.globalAlpha = a * app * 0.13;
    ctx.fillStyle = C.verm;
    ctx.beginPath();
    ctx.arc(cA[0], cA[1], rA, 0, TAU);
    ctx.fill();
    ctx.restore();
    gmRing(cA[0], cA[1], rA, C.verm, Math.max(1.6, 2.0 * f), a * app);

    /* 重なった部分を朱で塗る */
    if (hit) {
      ctx.save();
      ctx.globalAlpha = a * 0.24;
      ctx.beginPath();
      ctx.arc(cB[0], cB[1], rB, 0, TAU);
      ctx.clip();
      ctx.fillStyle = C.verm;
      ctx.beginPath();
      ctx.arc(cA[0], cA[1], rA, 0, TAU);
      ctx.fill();
      ctx.restore();
    }

    gmDot(cA[0], cA[1], Math.max(2, 2.8 * f), C.verm, a * app);
    gmDot(cB[0], cB[1], Math.max(2, 2.8 * f), C.indigo, a * app);
    text('A', cA[0], cA[1] - rA - s * 1.1, {
      size: gmNumSize(), color: C.verm, alpha: a * app, weight: 700
    });
    text('B', cB[0], cB[1] - rB - s * 1.1, {
      size: gmNumSize(), color: C.indigo, alpha: a * app, weight: 700
    });

    /* 中心を結ぶ線分 d */
    inkPts([[cA[0], cA[1]], [cB[0], cB[1]]], {
      color: C.ink, width: Math.max(1.3, 1.6 * f), jitter: 0.15, seed: 51,
      alpha: a * app * 0.85, dash: [6, 4]
    });
    if (!L.narrow) {
      pill(['d = ' + gmFmt(d, 2)], (cA[0] + cB[0]) / 2, cA[1] + s * 1.6, {
        size: gmNumSize(), alpha: a * app, maxW: W * 0.26, bg: C.cream, color: C.ink
      });
    }

    /* 半径の対応（A は左外側、B は右外側） */
    if (!L.narrow) {
      inkPts([[cA[0], cA[1]], [cA[0] - rA, cA[1]]], {
        color: C.light, width: 1.1, jitter: 0.1, seed: 52, alpha: a * app * 0.9
      });
      text('0.8', cA[0] - rA * 0.5, cA[1] - s * 1.2, {
        size: s, color: C.light, alpha: a * app, maxWidth: W * 0.2
      });
      inkPts([[cB[0], cB[1]], [cB[0] + rB, cB[1]]], {
        color: C.light, width: 1.1, jitter: 0.1, seed: 53, alpha: a * app * 0.9
      });
      text('1.1', cB[0] + rB * 0.5, cB[1] - s * 1.2, {
        size: s, color: C.light, alpha: a * app, maxWidth: W * 0.2
      });
    }

    if (hit && app > 0.9) {
      pill(['HIT!'], (cA[0] + cB[0]) / 2, cB[1] + rB + s * 2.4, {
        size: gmBigSize(), color: C.verm, alpha: a, maxW: W * 0.4, bg: C.cream
      });
    }

    /* 体験：左右に動かせることを示す（狭幅はパネルの説明に任せる） */
    if (k === 3 && !L.narrow) {
      var ay = cA[1] + rA + s * 1.3;
      lineWithArrow(cA[0] - rA - s * 2.2, ay, cA[0] - rA - s * 0.4, ay, C.verm, 1.4, a * 0.9);
      lineWithArrow(cA[0] + rA + s * 2.2, ay, cA[0] + rA + s * 0.4, ay, C.verm, 1.4, a * 0.9);
      text('ドラッグで左右に', cA[0], ay + s * 1.3, {
        size: s, color: C.verm, alpha: a * 0.95, maxWidth: W * 0.4
      });
    }

    if (k === 0) {
      gmPanel(L, [
        { text: 'd = ' + gmFmt(d, 2) + '（中心どうしの距離）', color: C.ink, weight: 700 },
        'rA = 0.8 ／ rB = 1.1  →  合計 1.9',
        'プレイヤー A（朱）と、障害物 B（藍）',
        { text: 'd ＞ 1.9 → まだ当たっていない', color: C.light }
      ], a);
    } else if (k === 1) {
      gmPanel(L, [
        { text: 'd = ' + gmFmt(d, 2), color: C.ink, weight: 700 },
        { text: 'd ≤ 1.9  →  ' + (hit ? 'HIT!（当たり）' : 'まだセーフ'),
          color: hit ? C.verm : C.ink, weight: 700 },
        'rA + rB = 0.8 + 1.1 = 1.9',
        'たった1つの不等式で判定する'
      ], a);
    } else {
      gmPanel(L, [
        { text: 'd = ' + gmFmt(d, 2) + ' ／ rA + rB = 1.90', color: C.ink, weight: 700 },
        { text: hit ? 'd ≤ 1.9 → HIT! ぶつかった' : 'd ＞ 1.9 → セーフ',
          color: hit ? C.verm : C.ink, weight: 700, size: gmBigSize() },
        '中心の距離だけで、毎秒何十回も判定できる'
      ], a);
    }
    if (g.u < 0) { i = 0; }
  }

  /* gm2-dist：円ではなく「点と直線の距離」で判定する版 */
  function gmS2Dist(a, p) {
    var f = gmF(), s = gmAxSize();
    var L = gmLayout();
    var g = gmPlane(L.box, -0.3, 7.3, -0.5, 4.9);
    var W1 = [0.5, 0.9], W2 = [6.6, 3.9], P = [1.9, 3.4];
    var rev = gmCue(p, 0.02, 0.30);
    var perp = gmCue(p, 0.36, 0.66);
    var meas = gmCue(p, 0.66, 0.9);

    gmHeading(['線で判定するときは、点と直線の距離'], a);
    gmGrid(g, a * 0.8);
    gmAxes(g, a * 0.7);

    /* 壁（直線） */
    var dx = W2[0] - W1[0], dy = W2[1] - W1[1];
    var len = Math.sqrt(dx * dx + dy * dy);
    inkPts([[g.px(W1[0]), g.py(W1[1])], [g.px(W2[0]), g.py(W2[1])]], {
      color: C.ink, width: Math.max(2.2, 3.0 * f), jitter: 0.25, seed: 61, alpha: a * rev
    });
    text('壁', g.px(W2[0]), g.py(W2[1]) + s * 1.6, {
      size: s, color: C.ink, alpha: a * rev, maxWidth: W * 0.2
    });

    /* 点 P（キャラ） */
    gmDot(g.px(P[0]), g.py(P[1]), Math.max(2.6, 3.6 * f), C.verm, a * rev);
    text('キャラ', g.px(P[0]), g.py(P[1]) - s * 1.4, {
      size: s, color: C.verm, alpha: a * rev, weight: 700, maxWidth: W * 0.2
    });

    /* 垂線の足 */
    var t = ((P[0] - W1[0]) * dx + (P[1] - W1[1]) * dy) / (len * len);
    var F = [W1[0] + dx * t, W1[1] + dy * t];
    var dist = Math.abs(dx * (P[1] - W1[1]) - dy * (P[0] - W1[0])) / len;
    var thr = 1.6;

    if (perp > 0.01) {
      inkPts([[g.px(P[0]), g.py(P[1])], [g.px(F[0]), g.py(F[1])]], {
        color: C.verm, width: Math.max(1.5, 1.9 * f), jitter: 0.14, seed: 62,
        alpha: a * perp
      });
      gmDot(g.px(F[0]), g.py(F[1]), Math.max(1.8, 2.4 * f), C.verm, a * perp);
      /* 直角の印（壁方向と垂線方向を正確に計算） */
      var fx0 = g.px(F[0]), fy0 = g.py(F[1]);
      var ux = (g.px(W2[0]) - g.px(W1[0])), uy = (g.py(W2[1]) - g.py(W1[1]));
      var ul = Math.hypot(ux, uy) || 1;
      ux /= ul; uy /= ul;
      var nx = g.px(P[0]) - fx0, ny = g.py(P[1]) - fy0;
      var nl = Math.hypot(nx, ny) || 1;
      nx /= nl; ny /= nl;
      var m = Math.max(5, g.u * 0.22);
      inkPts([
        [fx0 + ux * m, fy0 + uy * m],
        [fx0 + ux * m + nx * m, fy0 + uy * m + ny * m],
        [fx0 + nx * m, fy0 + ny * m]
      ], { color: C.indigo, width: 1.2, jitter: 0.08, seed: 63, alpha: a * perp * 0.85 });
    }
    if (meas > 0.01) {
      var mx = (g.px(P[0]) + g.px(F[0])) / 2, my = (g.py(P[1]) + g.py(F[1])) / 2;
      text('最短距離 d = ' + gmFmt(dist, 2), mx + s * 0.8, my - s * 1.1, {
        size: gmNumSize(), color: C.verm, alpha: a * meas, weight: 700,
        align: 'left', maxWidth: W * 0.34
      });
      gmRing(g.px(P[0]), g.py(P[1]), thr * g.u, C.indigo, 1.3, a * meas * 0.8, [5, 5]);
    }

    gmPanel(L, [
      '壁までの最短距離 d（垂直に下ろした長さ）',
      { text: 'd = ' + gmFmt(dist, 2) + ' ／ キャラの半径 ' + gmFmt(thr, 2),
        color: dist <= thr ? C.verm : C.ink, weight: 700 },
      { text: dist <= thr ? '半径以下 → 壁に当たり！' : '半径より大きい → セーフ',
        color: dist <= thr ? C.verm : C.indigo, weight: 700 },
      '壁や床の判定は、点と直線の距離で決まる'
    ], a);
  }

  /* ================================================================== */
  /* Scene 3：不等式の領域で「一番もうかる計画」を解く                    */
  /* ================================================================== */
  function gmS3Draw(a) {
    var k = S.gm.stepOf[3] | 0;
    var p = gmStepP(3);
    /* 狭幅の体験ステップはスライダーに高さを取られるので、見出しを省いて前提と図に回す */
    var tight = (k === 3 && W < 620);
    var narrowTop = tight ? 0.155 : (k === 0 ? 0.21 : 0.265);
    var L = gmLayout(k === 3 ? { slider: true, top: W < 620 ? narrowTop : null } : { top: W < 620 ? narrowTop : null });
    var g = gmPlane(L.box, -0.7, 7.2, -0.7, 7.2);
    var headEnd = tight ? H * 0.02 : gmHeading(['不等式の領域から、一番もうかる組合せを探す'], a);
    /* 全4ステップ（狭幅含む）で制約と利益の前提を常設する */
    var premS = L.narrow ? gmAxSize() : Math.max(14, gmAxSize());
    var premY = tight ? (H * 0.045) : (headEnd + (L.narrow ? premS * 0.65 : premS * 0.80));
    text('材料A在庫10（2x+y≤10）・材料B在庫11（x+2y≤11）', W / 2, premY, {
      size: premS, color: C.indigo, alpha: a, weight: 700, maxWidth: W * 0.94
    });
    if (k >= 1) {
      text('利益：Xは1個3万円・Yは1個4万円（P = 3x + 4y）', W / 2, premY + premS * (L.narrow ? 1.28 : 1.45), {
        size: premS, color: C.verm, alpha: a, weight: 700, maxWidth: W * 0.94
      });
    }
    gmGrid(g, a * 0.85);
    gmAxes(g, a);
    gmTicks(g, a);
    /* 軸の意味（商品X・商品Yの個数）を明記 */
    var axS = gmAxSize();
    text('商品Xの個数', g.x1 - axS * 0.2, g.py(0) + axS * 2.25, {
      size: axS, color: C.ink, alpha: a * 0.9, align: 'right', weight: 600, maxWidth: g.w * 0.6
    });
    text('商品Yの個数', g.px(0) + axS * 0.9, g.y0 + axS * 1.55, {
      size: axS, color: C.ink, alpha: a * 0.9, align: 'left', weight: 600, maxWidth: g.w * 0.6
    });

    var f = gmF();
    var i;
    /* 制約直線（材料A: 2x+y=10 ／ 材料B: x+2y=11） */
    var la = gmCue(p, 0.03, 0.24);
    var lb = gmCue(p, 0.14, 0.34);
    var segA = gmSegLine(g, -2, 10);
    var segB = gmSegLine(g, -0.5, 5.5);
    if (segA && la > 0.01) {
      inkPts(segA, {
        color: C.indigo, width: Math.max(1.6, 1.9 * f), jitter: 0.2, seed: 71, alpha: a * la
      });
      if (!L.narrow && g.u >= 26) {
        /* 領域の外（左上）へ逃がして、B のラベルと重ねない */
        text('A: 2x+y=10', g.px(1.55), g.py(6.5), {
          size: gmAxSize(), color: C.indigo, alpha: a * la, align: 'left', maxWidth: W * 0.3
        });
      }
    }
    if (segB && lb > 0.01) {
      inkPts(segB, {
        color: C.indigo, width: Math.max(1.6, 1.9 * f), jitter: 0.2, seed: 72, alpha: a * lb
      });
      if (!L.narrow && g.u >= 26) {
        text('B: x+2y=11', g.px(6.9), g.py(1.3), {
          size: gmAxSize(), color: C.indigo, alpha: a * lb, align: 'right', maxWidth: W * 0.3
        });
      }
    }

    /* 実行可能領域 */
    var reg = gmCue(p, 0.30, 0.55);
    var poly = [], j;
    for (j = 0; j < G3_POLY.length; j++) poly.push([g.px(G3_POLY[j][0]), g.py(G3_POLY[j][1])]);
    if (reg > 0.01) {
      hatchPoly(poly, {
        alpha: a * reg * 0.95, stroke: C.indigo, width: Math.max(1.2, 1.5 * f), seed: 73
      });
    }

    if (k === 0) {
      if (reg > 0.3 && g.u >= 26) {
        var names = ['(0, 0)', '(5, 0)', '(3, 4)', '(0, 5.5)'];
        var offs = [[1.6, -1.0], [1.9, -1.0], [1.6, -0.9], [1.8, -0.7]];
        for (j = 0; j < 4; j++) {
          gmDot(g.px(G3_POLY[j][0]), g.py(G3_POLY[j][1]), Math.max(2.2, 3.0 * f), C.indigo, a * reg);
          text(names[j], g.px(G3_POLY[j][0]) + offs[j][0] * gmAxSize(),
            g.py(G3_POLY[j][1]) + offs[j][1] * gmAxSize(), {
              size: gmAxSize(), color: C.indigo, alpha: a * reg, maxWidth: W * 0.24
            });
        }
      }
      gmPanel(L, [
        { text: '材料A（在庫10）：Xに2・Yに1 → 2x+y≤10', size: Math.max(11, 11.4 * gmF()), color: C.ink, weight: 600 },
        { text: '材料B（在庫11）：Xに1・Yに2 → x+2y≤11', size: Math.max(11, 11.4 * gmF()), color: C.ink, weight: 600 },
        'x ≥ 0、y ≥ 0（0個以上）',
        { text: '作れる範囲（領域）は、四角形の中', color: C.indigo, weight: 700 }
      ], a);

    } else if (k === 1) {
      var Pp = lerp(0, G3_BEST, gmCue(p, 0.10, 0.74));
      var ghost = [8, 16, 25], gh;
      for (i = 0; i < ghost.length; i++) {
        gh = gmCue(p, 0.12 + i * 0.18, 0.3 + i * 0.18);
        if (gh > 0.01) {
          var sg = gmSegLine(g, -0.75, ghost[i] / 4);
          if (sg) {
            inkPts(sg, {
              color: C.light, width: 1.1, jitter: 0.15, seed: 74 + i,
              alpha: a * gh * 0.55, dash: [6, 5]
            });
          }
        }
      }
      var sP = gmSegLine(g, -0.75, Pp / 4);
      if (sP) {
        inkPts(sP, {
          color: C.verm, width: Math.max(1.9, 2.3 * f), jitter: 0.2, seed: 78, alpha: a
        });
      }
      /* y切片 (0, P/4) の上昇で利益が増えることを視覚化 */
      var yInt = Pp / 4;
      if (yInt >= g.ymin && yInt <= g.ymax) {
        gmDot(g.px(0), g.py(yInt), Math.max(2.4, 3.2 * f), C.verm, a);
        if (yInt > 0.6 && !L.narrow) {
          lineWithArrow(g.px(0) - axS * 1.6, g.py(Math.max(0.2, yInt - 1.4)),
            g.px(0) - axS * 1.6, g.py(yInt), C.verm, Math.max(1.3, 1.5 * f), a * 0.85);
        }
      }
      var bestA = gmCue(p, 0.62, 0.86);
      if (bestA > 0.01) {
        gmRing(g.px(3), g.py(4), Math.max(7, g.u * 0.46), C.verm, Math.max(1.4, 1.8 * f), a * bestA);
        gmDot(g.px(3), g.py(4), Math.max(2.6, 3.6 * f), C.verm, a * bestA);
        text('最大 P = 25', g.px(3) + g.u * 0.75, g.py(4) + gmAxSize() * 0.2, {
          size: gmNumSize(), color: C.verm, alpha: a * bestA, weight: 700,
          align: 'left', maxWidth: W * 0.32
        });
      }
      text('P = ' + gmFmt(Pp, 1) + ' 万円', g.px(1.0), g.py(-0.75 * 1.0 + Pp / 4) - gmAxSize() * 0.9, {
        size: gmNumSize(), color: C.verm, alpha: a * (g.u >= 26 ? 1 : 0),
        weight: 700, align: 'left', maxWidth: W * 0.34
      });
      gmPanel(L, [
        '利益 P = 3x + 4y（同じ利益の直線）',
        { text: 'y = −(3/4)x + P/4（上へ行くほど増える）', color: C.verm, weight: 700 },
        'y切片 P/4 が大きいほど利益が大きい',
        { text: '領域を最後に離れる頂点 (3, 4) が最大', color: C.verm, weight: 700 }
      ], a);

    } else if (k === 2) {
      /* 整数の格子点を調べる */
      var seen = gmCue(p, 0.06, 0.34);
      var pick = gmCue(p, 0.62, 0.86);
      var labels = { '25': 1, '22': 1, '21': 1 };
      for (var xi = 0; xi <= 5; xi++) {
        for (var yi = 0; yi <= 5; yi++) {
          if (2 * xi + yi > 10 + 1e-9) continue;
          if (xi + 2 * yi > 11 + 1e-9) continue;
          var pv = G3_PROFIT[0] * xi + G3_PROFIT[1] * yi;
          if (seen > 0.01) {
            gmDot(g.px(xi), g.py(yi), Math.max(1.8, 2.4 * f), C.ink, a * seen * 0.75);
          }
          if (labels[String(pv)] && pick > 0.01 && g.u >= 26) {
            var isBest = (pv === G3_BEST);
            if (isBest) {
              gmRing(g.px(xi), g.py(yi), Math.max(6, g.u * 0.38), C.verm,
                Math.max(1.3, 1.7 * f), a * pick);
              gmDot(g.px(xi), g.py(yi), Math.max(2.6, 3.5 * f), C.verm, a * pick);
            }
            text('(' + xi + ',' + yi + ') ' + pv, g.px(xi) + g.u * 0.34,
              g.py(yi) + g.u * 0.42, {
                size: gmAxSize(), color: isBest ? C.verm : C.light,
                alpha: a * pick, align: 'left', weight: isBest ? 700 : 600,
                maxWidth: W * 0.26
              });
          }
        }
      }
      gmPanel(L, [
        '商品の数は整数（0, 1, 2 …）しか作れない',
        { text: '領域内の格子点から最大を選ぶ', color: C.verm, weight: 700 },
        '(3, 4)→25万円／(2, 4)→22万円／(3, 3)→21万円',
        '今回は頂点 (3, 4) が整数でそのまま最大'
      ], a);

    } else {
      /* 体験：利益スライダー */
      var P = clamp(S.gm.lpP, 0, 30);
      var near = Math.abs(P - G3_BEST) <= 0.5;
      var outside = P > G3_BEST + 0.5;
      var sl = gmSegLine(g, -0.75, P / 4);
      if (sl) {
        inkPts(sl, {
          color: C.verm, width: Math.max(1.9, 2.3 * f), jitter: 0.2, seed: 79,
          alpha: a * (outside ? 0.7 : 1)
        });
      }
      var stat, col;
      if (near) { stat = '最大利益！ 頂点 (3, 4)'; col = C.verm; }
      else if (outside) { stat = '材料不足（領域の外）'; col = C.light; }
      else { stat = 'まだ上げられる'; col = C.ink; }
      if (near) {
        gmRing(g.px(3), g.py(4), Math.max(8, g.u * 0.5), C.verm,
          Math.max(1.5, 1.9 * f), a);
        gmDot(g.px(3), g.py(4), Math.max(2.8, 3.8 * f), C.verm, a);
      }
      gmPanel(L, [
        { text: 'P = ' + gmFmt(P, 1) + ' 万円', color: C.ink, weight: 700, size: gmBigSize() },
        { text: stat, color: col, weight: 700 },
        'y = −(3/4)x + P/4',
        'P を上げて、領域に最後に触れる角を探す'
      ], a);
    }
  }

  /* ================================================================== */
  /* Scene 4：最寄りのお店を分ける「軌跡とボロノイ図」                    */
  /* ================================================================== */
  function gmVoronoiCell(sites, idx, rect) {
    var poly = [[rect.x0, rect.y0], [rect.x1, rect.y0], [rect.x1, rect.y1], [rect.x0, rect.y1]];
    var P = sites[idx], i, j;
    for (i = 0; i < sites.length; i++) {
      if (i === idx) continue;
      var Q = sites[i];
      var nx = 2 * (Q[0] - P[0]), ny = 2 * (Q[1] - P[1]);
      var c = Q[0] * Q[0] + Q[1] * Q[1] - P[0] * P[0] - P[1] * P[1];
      var out = [], a, b, va, vb, t;
      for (j = 0; j < poly.length; j++) {
        a = poly[j];
        b = poly[(j + 1) % poly.length];
        va = nx * a[0] + ny * a[1] - c;
        vb = nx * b[0] + ny * b[1] - c;
        if (va <= 0) out.push(a);
        if ((va < 0 && vb > 0) || (va > 0 && vb < 0)) {
          t = va / (va - vb);
          out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
        }
      }
      poly = out;
      if (!poly.length) break;
    }
    return poly;
  }

  /* 線分を矩形で切る（Liang–Barsky） */
  function gmClipSeg(x0, y0, x1, y1, r) {
    var t0 = 0, t1 = 1, dx = x1 - x0, dy = y1 - y0;
    var p = [-dx, dx, -dy, dy];
    var q = [x0 - r.x0, r.x1 - x0, y0 - r.y0, r.y1 - y0];
    var i, t;
    for (i = 0; i < 4; i++) {
      if (Math.abs(p[i]) < 1e-9) {
        if (q[i] < 0) return null;
      } else {
        t = q[i] / p[i];
        if (p[i] < 0) {
          if (t > t1) return null;
          if (t > t0) t0 = t;
        } else {
          if (t < t0) return null;
          if (t < t1) t1 = t;
        }
      }
    }
    return [[x0 + dx * t0, y0 + dy * t0], [x0 + dx * t1, y0 + dy * t1]];
  }

  function gmBisector(A, B) {
    var mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2;
    var dx = B[0] - A[0], dy = B[1] - A[1];
    var len = Math.sqrt(dx * dx + dy * dy) || 1;
    var px = -dy / len, py = dx / len;
    return [[mx - px * 30, my - py * 30], [mx + px * 30, my + py * 30]];
  }

  function gmCircumcenter(A, B, Cc) {
    var ax = A[0], ay = A[1], bx = B[0], by = B[1], cx = Cc[0], cy = Cc[1];
    var d = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by));
    if (Math.abs(d) < 1e-9) return null;
    var ux = ((ax * ax + ay * ay) * (by - cy) + (bx * bx + by * by) * (cy - ay) +
      (cx * cx + cy * cy) * (ay - by)) / d;
    var uy = ((ax * ax + ay * ay) * (cx - bx) + (bx * bx + by * by) * (ax - cx) +
      (cx * cx + cy * cy) * (bx - ax)) / d;
    return [ux, uy];
  }

  function gmS4Draw(a) {
    var k = S.gm.stepOf[4] | 0;
    var p = gmStepP(4);
    var L = gmLayout(k === 2 ? { drag: true } : {});
    var g = gmPlane(L.box, -0.3, 10.3, -0.4, 6.4);
    var f = gmF(), s = gmAxSize();
    var rect = { x0: 0, y0: 0, x1: 10, y1: 6 };

    gmHeading(['最寄りのお店を分けるのは、垂直二等分線'], a);
    /* 街の枠 */
    inkPts([[g.px(rect.x0), g.py(rect.y0)], [g.px(rect.x1), g.py(rect.y0)],
      [g.px(rect.x1), g.py(rect.y1)], [g.px(rect.x0), g.py(rect.y1)],
      [g.px(rect.x0), g.py(rect.y0)]], {
      color: C.light, width: 1.1, jitter: 0.15, seed: 81, alpha: a * 0.7
    });

    var Cx = (k === 2) ? clamp(S.gm.shopX, G4_XMIN, G4_XMAX)
      : (k === 1 ? 5.0 : lerp(3.4, 5.0, gmCue(p, 0.30, 0.66)));
    var sites = [G4_A, G4_B];
    var hasC = (k !== 0) && (k !== 1 || gmCue(p, 0.16, 0.42) > 0.01);
    if (hasC) sites.push([Cx, G4_CY]);

    /* 縄張りの塗り分け */
    var cellFill = ['rgba(43,91,132,0.13)', 'rgba(217,78,65,0.12)', 'rgba(34,34,34,0.10)'];
    var cellA = (k === 0) ? gmCue(p, 0.44, 0.72) : 1;
    var ci;
    if (cellA > 0.01) {
      for (ci = 0; ci < sites.length; ci++) {
        var cell = gmVoronoiCell(sites, ci, rect);
        if (cell.length < 3) continue;
        ctx.save();
        ctx.globalAlpha = a * cellA * 0.95;
        ctx.fillStyle = cellFill[ci];
        ctx.beginPath();
        ctx.moveTo(g.px(cell[0][0]), g.py(cell[0][1]));
        for (var cj = 1; cj < cell.length; cj++) {
          ctx.lineTo(g.px(cell[cj][0]), g.py(cell[cj][1]));
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }

    /* 外心（3店舗のとき）を先に求めて境界線と延長線を分ける */
    var cc = null;
    if (sites.length === 3) cc = gmCircumcenter(sites[0], sites[1], sites[2]);

    /* 境界線（垂直二等分線）：3店舗時は外心から伸びるボロノイ境界をくっきり実線、延長側は薄い点線 */
    var bi, bs, seg2;
    for (bi = 0; bi < sites.length; bi++) {
      for (var bj = bi + 1; bj < sites.length; bj++) {
        var app = (k === 0) ? gmCue(p, 0.16, 0.46) : 1;
        if (sites.length === 3 && cc) {
          var bk = 3 - bi - bj;
          var sA = sites[bi], sB = sites[bj], sC = sites[bk];
          var ddx = sB[0] - sA[0], ddy = sB[1] - sA[1];
          var dlen = Math.sqrt(ddx * ddx + ddy * ddy) || 1;
          var vx = -ddy / dlen, vy = ddx / dlen;
          /* 外心から +v 方向へ少し進んだ点が sC より sA に近ければ +v がボロノイ境界側 */
          var tx = cc[0] + vx * 0.25, ty = cc[1] + vy * 0.25;
          var dA2 = (tx - sA[0]) * (tx - sA[0]) + (ty - sA[1]) * (ty - sA[1]);
          var dC2 = (tx - sC[0]) * (tx - sC[0]) + (ty - sC[1]) * (ty - sC[1]);
          if (dA2 > dC2) { vx = -vx; vy = -vy; }
          /* 延長側（-v方向）は薄い点線 */
          var extSeg = gmClipSeg(cc[0], cc[1], cc[0] - vx * 30, cc[1] - vy * 30, rect);
          if (extSeg) {
            inkPts([[g.px(extSeg[0][0]), g.py(extSeg[0][1])], [g.px(extSeg[1][0]), g.py(extSeg[1][1])]], {
              color: C.indigo, width: 1, jitter: 0.12, seed: 84 + bi * 3 + bj,
              alpha: a * app * 0.24, dash: [4, 5]
            });
          }
          /* 本物のボロノイ境界（+v方向）はくっきり実線 */
          var vorSeg = gmClipSeg(cc[0], cc[1], cc[0] + vx * 30, cc[1] + vy * 30, rect);
          if (vorSeg) {
            inkPts([[g.px(vorSeg[0][0]), g.py(vorSeg[0][1])], [g.px(vorSeg[1][0]), g.py(vorSeg[1][1])]], {
              color: C.indigo, width: Math.max(1.7, 2.1 * f), jitter: 0.18, seed: 94 + bi * 3 + bj,
              alpha: a * app * 0.95
            });
          }
        } else {
          bs = gmBisector(sites[bi], sites[bj]);
          seg2 = gmClipSeg(bs[0][0], bs[0][1], bs[1][0], bs[1][1], rect);
          if (!seg2) continue;
          inkPts([[g.px(seg2[0][0]), g.py(seg2[0][1])], [g.px(seg2[1][0]), g.py(seg2[1][1])]], {
            color: C.indigo, width: Math.max(1.5, 1.9 * f), jitter: 0.2, seed: 84 + bi * 3 + bj,
            alpha: a * app * 0.9
          });
        }
      }
    }

    /* 店舗 */
    var labels = ['A', 'B', 'C'];
    for (ci = 0; ci < sites.length; ci++) {
      gmDot(g.px(sites[ci][0]), g.py(sites[ci][1]), Math.max(2.8, 3.8 * f), C.verm, a);
      text(labels[ci], g.px(sites[ci][0]), g.py(sites[ci][1]) - s * 1.5, {
        size: gmNumSize(), color: C.verm, alpha: a, weight: 700, maxWidth: W * 0.1
      });
    }

    /* 外心の強調描画 */
    var ccA = (k === 0) ? 0 : (k === 1 ? gmCue(p, 0.56, 0.82) : 1);
    if (cc && ccA > 0.01) {
      var rr = Math.sqrt(Math.pow(cc[0] - sites[0][0], 2) + Math.pow(cc[1] - sites[0][1], 2));
      gmRing(g.px(cc[0]), g.py(cc[1]), rr * g.u, C.light, 1.1, a * ccA * 0.75, [5, 5]);
      gmRing(g.px(cc[0]), g.py(cc[1]), Math.max(5, s * 0.5), C.verm,
        Math.max(1.3, 1.7 * f), a * ccA);
      gmDot(g.px(cc[0]), g.py(cc[1]), Math.max(2.4, 3.2 * f), C.verm, a * ccA);
      var ccLab = '外心 (' + gmFmt(cc[0], 1) + ', ' + gmFmt(cc[1], 1) + ')';
      pill([ccLab], g.px(cc[0]) + s * 0.9, g.py(cc[1]) + s * 1.9, {
        size: gmAxSize(), color: C.verm, alpha: a * ccA * (g.u >= 26 ? 1 : 0),
        align: 'left', bg: C.cream, maxW: W * 0.44
      });
      /* 外心から3店舗への等距離 */
      for (ci = 0; ci < 3; ci++) {
        inkPts([[g.px(cc[0]), g.py(cc[1])], [g.px(sites[ci][0]), g.py(sites[ci][1])]], {
          color: C.light, width: 1, jitter: 0.1, seed: 88 + ci, alpha: a * ccA * 0.5, dash: [4, 4]
        });
      }
    }

    /* 体験：C を左右に動かせる */
    if (k === 2) {
      var cy = g.py(G4_CY), cx2 = g.px(Cx);
      lineWithArrow(cx2 - s * 3.4, cy - s * 2.4, cx2 - s * 1.4, cy - s * 2.4, C.verm, 1.4, a);
      lineWithArrow(cx2 + s * 3.4, cy - s * 2.4, cx2 + s * 1.4, cy - s * 2.4, C.verm, 1.4, a);
      if (!L.narrow) {
        text('店Cをドラッグ', cx2, cy - s * 3.6, {
          size: s, color: C.verm, alpha: a, maxWidth: W * 0.36
        });
      }
    }

    if (k === 0) {
      gmPanel(L, [
        'A と B から等距離の点を集めると',
        { text: '垂直二等分線（まっすぐな境界）', color: C.indigo, weight: 700 },
        '左はAが近い、右はBが近い',
        '境界では、どちらも同じ距離'
      ], a);
    } else if (k === 1) {
      gmPanel(L, [
        '3店舗の境界線は、1点で交わる',
        { text: 'その点が外心（3店舗から等距離）', color: C.verm, weight: 700 },
        '外心から伸びる線で、街を3つに分ける',
        'これがボロノイ図'
      ], a);
    } else {
      gmPanel(L, [
        { text: '店C の位置 x = ' + gmFmt(Cx, 1), color: C.ink, weight: 700 },
        cc ? '外心 (' + gmFmt(cc[0], 1) + ', ' + gmFmt(cc[1], 1) + ')' : '3店舗が一直線',
        'C を動かすと、境界と外心が変形する',
        'どちらの店が近いかは、距離の比較で決まる'
      ], a);
    }
  }

  /* ================================================================== */
  /* Scene 5：電波のカバーと、車線を守る距離計算                          */
  /* ================================================================== */
  function gmS5Draw(a) {
    var k = S.gm.stepOf[5] | 0;
    var p = gmStepP(5);
    if (k === 0) gmS5Radio(a, p);
    else if (k === 1) gmS5Gps(a, p);
    else gmS5Lane(a, p);
  }

  function gmS5Radio(a, p) {
    var f = gmF(), s = gmAxSize();
    var L = gmLayout();
    var b = L.box;
    var i, j;
    gmHeading(['電波が届く範囲は、円で描ける'], a);
    /* 街の地図（区画と道路） */
    inkPts([[b.x0, b.y1], [b.x0 + b.w, b.y1], [b.x0 + b.w, b.y0],
      [b.x0, b.y0], [b.x0, b.y1]], {
      color: C.ink, width: 1.2, jitter: 0.2, seed: 101, alpha: a * 0.65
    });
    for (i = 1; i < 6; i++) {
      inkPts([[b.x0 + b.w * i / 6, b.y0], [b.x0 + b.w * i / 6, b.y1]], {
        color: C.ink, width: 1, jitter: 0.1, seed: 102 + i, alpha: a * 0.14
      });
    }
    for (j = 1; j < 4; j++) {
      inkPts([[b.x0, b.y0 + b.h * j / 4], [b.x0 + b.w, b.y0 + b.h * j / 4]], {
        color: C.ink, width: 1, jitter: 0.1, seed: 112 + j, alpha: a * 0.14
      });
    }
    /* 基地局と電波の円 */
    var st = [[0.27, 0.30], [0.64, 0.24], [0.40, 0.68], [0.80, 0.62]];
    var base = Math.min(b.w, b.h);
    for (i = 0; i < st.length; i++) {
      var sx = b.x0 + b.w * st[i][0], sy = b.y0 + b.h * st[i][1];
      var grow = gmCue(p, 0.08 + i * 0.13, 0.42 + i * 0.13);
      var rr = base * 0.40 * grow;
      if (rr > 2) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(b.x0, b.y0, b.w, b.h);
        ctx.clip();
        ctx.globalAlpha = a * 0.10;
        ctx.fillStyle = C.indigo;
        ctx.beginPath();
        ctx.arc(sx, sy, rr, 0, TAU);
        ctx.fill();
        ctx.restore();
        ctx.save();
        ctx.beginPath();
        ctx.rect(b.x0, b.y0, b.w, b.h);
        ctx.clip();
        gmRing(sx, sy, rr, C.indigo, Math.max(1.1, 1.4 * f), a * 0.7 * grow);
        ctx.restore();
      }
      gmDot(sx, sy, Math.max(2, 2.8 * f), C.indigo, a);
      if (!gmNarrow()) {
        text('基地局', sx, sy - s * 1.2, {
          size: s, color: C.indigo, alpha: a * grow, maxWidth: b.w * 0.2
        });
      }
    }
    var noteA = gmCue(p, 0.72, 0.92);
    if (noteA > 0.01) {
      text('円を重ねて、死角をなくす', b.x0 + b.w * 0.5, b.y1 + s * 1.6, {
        size: gmNumSize(), color: C.verm, alpha: a * noteA, weight: 700, maxWidth: W * 0.9
      });
    }
    gmPanel(L, [
      '電波が届く範囲 = 中心からの距離 ≤ r',
      { text: '(x−a)² + (y−b)² ≤ r²', color: C.verm, weight: 700 },
      '円を少しずつ重ねれば、街に死角ができない',
      '基地局・Wi-Fi の配置は円の設計'
    ], a);
  }

  function gmS5Gps(a, p) {
    var f = gmF(), s = gmAxSize();
    var L = gmLayout();
    var g = gmPlane(L.box, -0.4, 11.4, -0.6, 7.2);
    var P = [5.4, 2.7];
    var sats = [[2.0, 4.4], [8.8, 4.6], [5.8, 0.7]];
    /* 衛星1と衛星2の円のもう一つの交点 Q（S1-S2直線の対称点） */
    var ux = sats[1][0] - sats[0][0], uy = sats[1][1] - sats[0][1];
    var tt = ((P[0] - sats[0][0]) * ux + (P[1] - sats[0][1]) * uy) / (ux * ux + uy * uy);
    var hx = sats[0][0] + ux * tt, hy = sats[0][1] + uy * tt;
    var Q = [2 * hx - P[0], 2 * hy - P[1]];
    var revStep = [
      gmCue(p, 0.04, 0.26),
      gmCue(p, 0.26, 0.48),
      gmCue(p, 0.62, 0.80)
    ];
    var twoA = gmCue(p, 0.44, 0.60);
    var fixA = gmCue(p, 0.78, 0.94);
    var i;
    gmHeading(['3つの距離が分かれば、位置は1点に決まる'], a);
    gmGrid(g, a * 0.7, 1);
    gmAxes(g, a * 0.7);

    for (i = 0; i < 3; i++) {
      var rev = revStep[i];
      if (rev <= 0.01) continue;
      var cx = g.px(sats[i][0]), cy = g.py(sats[i][1]);
      var r = Math.sqrt(Math.pow(sats[i][0] - P[0], 2) + Math.pow(sats[i][1] - P[1], 2)) * g.u;
      /* 円は図の枠で切る（枠外へはみ出させない） */
      ctx.save();
      ctx.beginPath();
      ctx.rect(g.x0, g.y0, g.x1 - g.x0, g.y1 - g.y0);
      ctx.clip();
      inkPts(partial(gmCirclePts(cx, cy, r, -Math.PI * 0.9, -Math.PI * 0.9 + TAU, 96), rev), {
        color: i === 2 ? C.verm : C.indigo, width: Math.max(1.2, 1.5 * f), jitter: 0.22,
        seed: 121 + i, alpha: a * (i === 2 ? 0.88 : 0.78)
      });
      ctx.restore();
      /* 衛星のアイコン */
      var sw = Math.max(6, s * 0.8);
      inkPts([[cx - sw, cy - sw * 0.5], [cx + sw, cy - sw * 0.5],
        [cx + sw, cy + sw * 0.5], [cx - sw, cy + sw * 0.5], [cx - sw, cy - sw * 0.5]], {
        color: C.ink, width: 1.2, jitter: 0.15, seed: 125 + i, alpha: a * rev
      });
      text('衛星' + (i + 1), cx, cy - s * 1.8, {
        size: s, color: C.ink, alpha: a * rev * (g.u >= 26 ? 1 : 0), maxWidth: W * 0.2
      });
      /* 距離 d_i の破線 */
      inkPts([[cx, cy], [g.px(P[0]), g.py(P[1])]], {
        color: C.light, width: 1, jitter: 0.1, seed: 128 + i, alpha: a * rev * 0.55, dash: [4, 5]
      });
    }
    /* 衛星2の段階で交点が2か所残ることを軽くハイライト */
    if (twoA > 0.01) {
      var qFade = 1 - fixA * 0.65;
      gmRing(g.px(Q[0]), g.py(Q[1]), Math.max(5, s * 0.58), C.indigo,
        Math.max(1.2, 1.5 * f), a * twoA * qFade, [3, 3]);
      gmDot(g.px(Q[0]), g.py(Q[1]), Math.max(2.2, 3.0 * f), C.indigo, a * twoA * qFade);
      if (g.u >= 26) {
        text(fixA > 0.5 ? '候補（外れる）' : '候補1（2点残る）',
          g.px(Q[0]) + s * 1.0, g.py(Q[1]) - s * 0.4, {
            size: s, color: C.indigo, alpha: a * twoA * qFade, align: 'left', maxWidth: W * 0.30
          });
      }
      if (fixA < 0.5) {
        var pPre = twoA * (1 - fixA * 2);
        gmRing(g.px(P[0]), g.py(P[1]), Math.max(5, s * 0.58), C.indigo,
          Math.max(1.2, 1.5 * f), a * pPre, [3, 3]);
        gmDot(g.px(P[0]), g.py(P[1]), Math.max(2.2, 3.0 * f), C.indigo, a * pPre);
        if (g.u >= 26) {
          text('候補2', g.px(P[0]) + s * 1.0, g.py(P[1]) + s * 0.4, {
            size: s, color: C.indigo, alpha: a * pPre, align: 'left', maxWidth: W * 0.22
          });
        }
      }
    }
    /* 衛星3を重ねて現在地を1点に確定 */
    if (fixA > 0.01) {
      gmRing(g.px(P[0]), g.py(P[1]), Math.max(6, s * 0.72), C.verm,
        Math.max(1.5, 1.9 * f), a * fixA);
      gmDot(g.px(P[0]), g.py(P[1]), Math.max(2.6, 3.6 * f), C.verm, a * fixA);
      pill(['現在地（1点に確定）'], g.px(P[0]) + s * 1.1, g.py(P[1]) + s * 1.5, {
        size: gmNumSize(), color: C.verm, alpha: a * fixA * (g.u >= 26 ? 1 : 0),
        align: 'left', bg: C.cream, maxW: W * 0.36
      });
    }
    gmPanel(L, [
      '電波の時間 → 衛星までの距離（円周上）',
      '衛星2つ → 円の交点が2か所残る',
      { text: '衛星3つ → 1点（現在地）に確定', color: C.verm, weight: 700 },
      '3つの円を重ねて位置を絞り込む'
    ], a);
  }

  function gmS5Lane(a, p) {
    var f = gmF(), s = gmAxSize();
    var L = gmLayout();
    var b = L.box;
    var midY = b.y0 + b.h * 0.52;
    var laneH = Math.min(b.h * 0.34, b.w * 0.26);
    var topY = midY - laneH / 2, botY = midY + laneH / 2;
    var carX = b.x0 + b.w * (0.30 + 0.42 * gmCue(p, 0.02, 0.92));
    var drift = 0.9 * (1 - gmCue(p, 0.58, 0.92));
    var carY = midY + drift * (laneH * 0.20);
    var d = Math.abs(carY - midY) / (laneH * 0.20);
    var i;

    gmHeading(['点と直線の距離で、車線のズレを測る'], a);
    /* 道路 */
    inkPts([[b.x0, topY], [b.x0 + b.w, topY]], {
      color: C.ink, width: Math.max(1.3, 1.6 * f), jitter: 0.2, seed: 131, alpha: a * 0.8
    });
    inkPts([[b.x0, botY], [b.x0 + b.w, botY]], {
      color: C.ink, width: Math.max(1.3, 1.6 * f), jitter: 0.2, seed: 132, alpha: a * 0.8
    });
    for (i = 0; i < 12; i++) {
      var dx0 = b.x0 + b.w * (i / 12 + 0.02);
      inkPts([[dx0, midY], [dx0 + b.w * 0.05, midY]], {
        color: C.light, width: Math.max(2, 2.6 * f), jitter: 0.1, seed: 133 + i, alpha: a * 0.7
      });
    }
    /* 車 */
    var cw = Math.min(b.w * 0.13, laneH * 0.52), ch = cw * 0.62;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.lineWidth = Math.max(1.3, 1.6 * f);
    ctx.strokeStyle = C.verm;
    roundRectPath(carX - cw / 2, carY - ch / 2, cw, ch, ch * 0.26);
    ctx.stroke();
    ctx.fillStyle = 'rgba(217,78,65,0.16)';
    ctx.fill();
    ctx.restore();
    /* ズレの距離 d */
    inkPts([[carX, midY], [carX, carY]], {
      color: C.verm, width: Math.max(1.4, 1.8 * f), jitter: 0.12, seed: 140, alpha: a
    });
    gmDot(carX, midY, Math.max(1.6, 2.2 * f), C.ink, a);
    if (d > 0.03) {
      pill(['d = ' + gmFmt(d, 2) + ' m'], carX + s * 0.7, (midY + carY) / 2, {
        size: gmNumSize(), color: C.verm, alpha: a, align: 'left',
        bg: C.cream, maxW: W * 0.3
      });
    } else {
      text('d = 0.00 m（中央）', carX, carY - ch * 1.2, {
        size: gmNumSize(), color: C.verm, alpha: a, weight: 700, maxWidth: W * 0.4
      });
    }
    text('車線の真ん中からのズレを測り続ける', b.x0 + b.w * 0.5, botY + s * 1.9, {
      size: gmAxSize(), color: C.ink, alpha: a * 0.9, maxWidth: W * 0.9
    });
    gmPanel(L, [
      '車線の中心線までの最短距離 d を測る',
      { text: '現在のズレ d = ' + gmFmt(d, 2) + ' m', color: C.verm, weight: 700 },
      'd が 0 に戻るよう、ハンドルを細かく制御',
      '自動運転のレーンキープも点と直線の距離'
    ], a);
  }

  /* ================================================================== */
  /* Scene 6：空間を計算で操る（汎用エンジン drawScene6Generic）           */
  /* ================================================================== */
  /* 点灯時刻は MP3 の無音区間を実測して同期（voiceAt 0.3s 加算済み） */
  var GM6_RECAP_T = [300, 2180, 4120, 6300, 8120, 9720];
  var GM6_K1_T = [5080, 9460, 14340];
  var GM6_K2_T = [300, 5600];
  var GM6_EX_T = [
    3590, 4590, 5620, 6550, 7750, 8870, 10240, 11460, 12690, 13780, 14940, 16070,
    17460, 18360, 19730, 20910, 22050, 23340, 24580, 26010, 27070, 28210, 29330, 30360
  ];

  var GM6_EX_LABELS = [
    '当たり判定', 'CAD設計', '文字描画', '生産計画', '配送計画', '勤務編成',
    '基地局配置', 'Wi-Fi', '避難エリア', '出店計画', '救急配置', '車線維持',
    'ロボ経路', '障害回避', '飛行範囲', '建築図面', '重心設計', '地図検索',
    'GPS交点', 'レーザー', '画像認識', 'レーダー', '測量網', '光線追跡'
  ];

  /* 小さな線画ヘルパ（c は s6gIcon が用意した ctx） */
  function gmIL(c, pts) {
    var i;
    c.beginPath();
    for (i = 0; i < pts.length; i++) {
      if (i === 0) c.moveTo(pts[i][0], pts[i][1]);
      else c.lineTo(pts[i][0], pts[i][1]);
    }
    c.stroke();
  }
  function gmIC(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); }
  function gmIF(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
  function gmIR(c, x, y, w, h) { c.beginPath(); c.rect(x, y, w, h); c.stroke(); }

  /* --- recap の線画（座標円 / 衝突 / 領域 / ボロノイ / 基地局 / 車線） --- */
  function gm6RecapIcon(kind, c, x, y, s) {
    var i;
    if (kind === 0) {
      gmIL(c, [[x - s * 0.9, y + s * 0.62], [x + s * 0.9, y + s * 0.62]]);
      gmIL(c, [[x - s * 0.62, y + s * 0.9], [x - s * 0.62, y - s * 0.9]]);
      gmIC(c, x + s * 0.10, y - s * 0.10, s * 0.52);
      gmIL(c, [[x - s * 0.62, y + s * 0.44], [x + s * 0.86, y - s * 0.56]]);
    } else if (kind === 1) {
      gmIC(c, x - s * 0.30, y, s * 0.42);
      gmIC(c, x + s * 0.44, y, s * 0.34);
      gmIL(c, [[x - s * 0.92, y], [x + s * 0.92, y]]);
      gmIF(c, x - s * 0.30, y, Math.max(1, s * 0.09));
    } else if (kind === 2) {
      gmIL(c, [[x - s * 0.86, y + s * 0.34], [x - s * 0.20, y + s * 0.34],
        [x + s * 0.10, y - s * 0.60], [x + s * 0.86, y - s * 0.60], [x - s * 0.86, y + s * 0.34]]);
      gmIL(c, [[x - s * 0.86, y + s * 0.70], [x + s * 0.86, y + s * 0.20]]);
    } else if (kind === 3) {
      var P = [[x - s * 0.62, y + s * 0.56], [x + s * 0.66, y + s * 0.44], [x + s * 0.10, y - s * 0.62]];
      for (i = 0; i < 3; i++) {
        gmIF(c, P[i][0], P[i][1], Math.max(1.2, s * 0.10));
        gmIL(c, [P[i], [x, y]]);
      }
      gmIC(c, x, y, Math.max(1.6, s * 0.12));
      gmIL(c, [[x, y - s * 0.9], [x, y + s * 0.9]]);
      gmIL(c, [[x - s * 0.9, y + s * 0.3], [x + s * 0.9, y - s * 0.16]]);
    } else if (kind === 4) {
      gmIL(c, [[x, y + s * 0.66], [x, y - s * 0.24]]);
      gmIL(c, [[x - s * 0.22, y + s * 0.10], [x, y - s * 0.24], [x + s * 0.22, y + s * 0.10]]);
      c.beginPath();
      c.arc(x, y - s * 0.30, s * 0.46, -Math.PI * 0.86, -Math.PI * 0.14);
      c.stroke();
      c.beginPath();
      c.arc(x, y - s * 0.30, s * 0.70, -Math.PI * 0.86, -Math.PI * 0.14);
      c.stroke();
    } else {
      gmIL(c, [[x - s * 0.92, y - s * 0.34], [x + s * 0.92, y - s * 0.34]]);
      gmIL(c, [[x - s * 0.92, y + s * 0.34], [x + s * 0.92, y + s * 0.34]]);
      gmIL(c, [[x - s * 0.92, y], [x - s * 0.52, y]]);
      gmIL(c, [[x - s * 0.24, y], [x + s * 0.16, y]]);
      gmIL(c, [[x + s * 0.44, y], [x + s * 0.92, y]]);
      gmIR(c, x + s * 0.10, y - s * 0.06, s * 0.36, s * 0.24);
      gmIL(c, [[x - s * 0.10, y], [x + s * 0.10, y]]);
    }
  }

  /* --- 5つの型の線画 --- */
  function gm6TypeGlyph(kind, c, x, y, s) {
    if (kind === 0) {
      gmIL(c, [[x - s * 0.86, y + s * 0.64], [x + s * 0.86, y + s * 0.64]]);
      gmIL(c, [[x - s * 0.54, y + s * 0.90], [x - s * 0.54, y - s * 0.90]]);
      gmIC(c, x + s * 0.14, y - s * 0.06, s * 0.48);
      gmIL(c, [[x - s * 0.54, y + s * 0.50], [x + s * 0.82, y - s * 0.52]]);
      gmIF(c, x + s * 0.20, y + s * 0.20, Math.max(1, s * 0.08));
    } else if (kind === 1) {
      gmIC(c, x - s * 0.34, y, s * 0.40);
      gmIC(c, x + s * 0.40, y, s * 0.32);
      gmIL(c, [[x - s * 0.94, y], [x + s * 0.94, y]]);
      gmIL(c, [[x - s * 0.02, y], [x + s * 0.02, y]]);
    } else if (kind === 2) {
      gmIL(c, [[x - s * 0.88, y + s * 0.40], [x - s * 0.16, y + s * 0.40],
        [x + s * 0.14, y - s * 0.62], [x + s * 0.88, y - s * 0.62], [x - s * 0.88, y + s * 0.40]]);
      gmIL(c, [[x - s * 0.88, y + s * 0.74], [x + s * 0.88, y + s * 0.20]]);
      gmIF(c, x + s * 0.14, y - s * 0.62, Math.max(1.2, s * 0.10));
    } else if (kind === 3) {
      var P = [[x - s * 0.70, y + s * 0.56], [x + s * 0.72, y + s * 0.46], [x + s * 0.06, y - s * 0.66]];
      var i;
      for (i = 0; i < 3; i++) {
        gmIL(c, [P[i], [x, y]]);
        gmIF(c, P[i][0], P[i][1], Math.max(1.2, s * 0.10));
      }
      gmIC(c, x, y, Math.max(1.6, s * 0.13));
      gmIL(c, [[x, y - s * 0.94], [x, y + s * 0.94]]);
      gmIL(c, [[x - s * 0.94, y + s * 0.30], [x + s * 0.94, y - s * 0.30]]);
    } else {
      gmIC(c, x - s * 0.34, y - s * 0.10, s * 0.46);
      gmIC(c, x + s * 0.30, y + s * 0.14, s * 0.40);
      gmIC(c, x + s * 0.02, y - s * 0.30, s * 0.34);
      gmIL(c, [[x - s * 0.80, y + s * 0.64], [x - s * 0.80, y - s * 0.80]]);
      gmIF(c, x - s * 0.80, y + s * 0.64, Math.max(1.2, s * 0.09));
    }
  }

  /* --- 24事例の線画 --- */
  function gm6ExGlyph(k, c, x, y, s) {
    var i, t;
    if (k === 0) {                       /* 当たり判定 */
      gmIC(c, x - s * 0.34, y, s * 0.42);
      gmIC(c, x + s * 0.38, y, s * 0.36);
      gmIL(c, [[x - s * 0.92, y], [x + s * 0.92, y]]);
    } else if (k === 1) {                /* CAD設計 */
      gmIR(c, x - s * 0.78, y - s * 0.54, s * 1.24, s * 0.90);
      gmIL(c, [[x - s * 0.78, y + s * 0.58], [x + s * 0.78, y + s * 0.58]]);
      gmIL(c, [[x - s * 0.78, y + s * 0.44], [x - s * 0.78, y + s * 0.72]]);
      gmIL(c, [[x + s * 0.46, y + s * 0.44], [x + s * 0.46, y + s * 0.72]]);
      gmIL(c, [[x - s * 0.10, y - s * 0.54], [x - s * 0.10, y + s * 0.36]]);
    } else if (k === 2) {                /* 文字描画 */
      gmIL(c, [[x - s * 0.46, y + s * 0.60], [x, y - s * 0.62], [x + s * 0.46, y + s * 0.60]]);
      gmIL(c, [[x - s * 0.26, y + s * 0.14], [x + s * 0.26, y + s * 0.14]]);
      gmIF(c, x, y - s * 0.62, Math.max(1.2, s * 0.09));
      gmIF(c, x - s * 0.46, y + s * 0.60, Math.max(1.2, s * 0.09));
      gmIF(c, x + s * 0.46, y + s * 0.60, Math.max(1.2, s * 0.09));
    } else if (k === 3) {                /* 生産計画 */
      gmIL(c, [[x - s * 0.86, y + s * 0.44], [x - s * 0.24, y + s * 0.44],
        [x + s * 0.10, y - s * 0.56], [x + s * 0.86, y - s * 0.56], [x - s * 0.86, y + s * 0.44]]);
      gmIL(c, [[x - s * 0.86, y + s * 0.76], [x + s * 0.86, y + s * 0.18]]);
    } else if (k === 4) {                /* 配送計画 */
      var pts = [[x - s * 0.72, y + s * 0.50], [x - s * 0.20, y - s * 0.44],
        [x + s * 0.36, y + s * 0.26], [x + s * 0.78, y - s * 0.50]];
      gmIL(c, pts);
      for (i = 0; i < 4; i++) gmIF(c, pts[i][0], pts[i][1], Math.max(1.2, s * 0.09));
    } else if (k === 5) {                /* 勤務編成 */
      gmIR(c, x - s * 0.80, y - s * 0.58, s * 1.60, s * 1.10);
      gmIL(c, [[x - s * 0.80, y - s * 0.24], [x + s * 0.80, y - s * 0.24]]);
      gmIL(c, [[x - s * 0.26, y - s * 0.58], [x - s * 0.26, y + s * 0.52]]);
      gmIL(c, [[x + s * 0.26, y - s * 0.58], [x + s * 0.26, y + s * 0.52]]);
    } else if (k === 6) {                /* 基地局配置 */
      gmIL(c, [[x - s * 0.20, y + s * 0.66], [x, y - s * 0.32], [x + s * 0.20, y + s * 0.66]]);
      c.beginPath(); c.arc(x, y - s * 0.32, s * 0.38, -Math.PI * 0.86, -Math.PI * 0.14); c.stroke();
      c.beginPath(); c.arc(x, y - s * 0.32, s * 0.62, -Math.PI * 0.86, -Math.PI * 0.14); c.stroke();
    } else if (k === 7) {                /* Wi-Fi */
      c.beginPath(); c.arc(x, y + s * 0.52, s * 0.20, -Math.PI * 0.86, -Math.PI * 0.14); c.stroke();
      c.beginPath(); c.arc(x, y + s * 0.52, s * 0.46, -Math.PI * 0.86, -Math.PI * 0.14); c.stroke();
      c.beginPath(); c.arc(x, y + s * 0.52, s * 0.72, -Math.PI * 0.86, -Math.PI * 0.14); c.stroke();
      gmIF(c, x, y + s * 0.54, Math.max(1.2, s * 0.08));
    } else if (k === 8) {                /* 避難エリア */
      gmIL(c, [[x - s * 0.50, y - s * 0.02], [x, y - s * 0.56], [x + s * 0.50, y - s * 0.02]]);
      gmIR(c, x - s * 0.34, y - s * 0.02, s * 0.68, s * 0.56);
      gmIC(c, x + s * 0.56, y + s * 0.34, s * 0.26);
      gmIL(c, [[x + s * 0.20, y + s * 0.34], [x + s * 0.34, y + s * 0.34]]);
    } else if (k === 9) {                /* 出店計画 */
      gmIF(c, x - s * 0.54, y - s * 0.24, Math.max(1.2, s * 0.10));
      gmIF(c, x + s * 0.42, y - s * 0.36, Math.max(1.2, s * 0.10));
      gmIF(c, x + s * 0.10, y + s * 0.46, Math.max(1.2, s * 0.10));
      gmIL(c, [[x, y - s * 0.90], [x, y + s * 0.90]]);
      gmIL(c, [[x - s * 0.90, y + s * 0.12], [x + s * 0.90, y - s * 0.10]]);
    } else if (k === 10) {               /* 救急配置 */
      gmIR(c, x - s * 0.50, y - s * 0.30, s * 1.00, s * 0.60);
      gmIL(c, [[x - s * 0.14, y - s * 0.16], [x - s * 0.14, y + s * 0.16]]);
      gmIL(c, [[x - s * 0.32, y], [x + s * 0.04, y]]);
      gmIC(c, x, y, s * 0.84);
    } else if (k === 11) {               /* 車線維持 */
      gmIL(c, [[x - s * 0.94, y - s * 0.34], [x + s * 0.94, y - s * 0.34]]);
      gmIL(c, [[x - s * 0.94, y + s * 0.34], [x + s * 0.94, y + s * 0.34]]);
      gmIL(c, [[x - s * 0.94, y], [x - s * 0.54, y]]);
      gmIL(c, [[x - s * 0.26, y], [x + s * 0.12, y]]);
      gmIL(c, [[x + s * 0.40, y], [x + s * 0.94, y]]);
      gmIR(c, x + s * 0.06, y - s * 0.04, s * 0.38, s * 0.20);
    } else if (k === 12) {               /* ロボ経路 */
      var path = [[x - s * 0.82, y + s * 0.56], [x - s * 0.30, y + s * 0.10],
        [x - s * 0.42, y - s * 0.50], [x + s * 0.30, y - s * 0.30], [x + s * 0.80, y + s * 0.34]];
      gmIL(c, path);
      for (i = 0; i < path.length; i++) gmIF(c, path[i][0], path[i][1], Math.max(1.1, s * 0.08));
    } else if (k === 13) {               /* 障害回避 */
      gmIC(c, x, y, s * 0.34);
      c.beginPath();
      c.moveTo(x - s * 0.90, y + s * 0.50);
      c.quadraticCurveTo(x - s * 0.10, y - s * 0.10, x + s * 0.90, y + s * 0.36);
      c.stroke();
    } else if (k === 14) {               /* 飛行範囲 */
      gmIL(c, [[x - s * 0.30, y - s * 0.10], [x + s * 0.30, y - s * 0.10]]);
      gmIL(c, [[x - s * 0.30, y - s * 0.10], [x - s * 0.62, y - s * 0.34]]);
      gmIL(c, [[x + s * 0.30, y - s * 0.10], [x + s * 0.62, y - s * 0.34]]);
      gmIF(c, x, y - s * 0.06, Math.max(1.2, s * 0.09));
      gmIC(c, x, y + s * 0.10, s * 0.72);
      gmIC(c, x, y + s * 0.10, s * 0.48);
    } else if (k === 15) {               /* 建築図面 */
      gmIR(c, x - s * 0.78, y - s * 0.54, s * 1.56, s * 1.08);
      gmIL(c, [[x - s * 0.34, y - s * 0.54], [x - s * 0.34, y + s * 0.54]]);
      gmIL(c, [[x + s * 0.24, y - s * 0.54], [x + s * 0.24, y + s * 0.10]]);
      gmIL(c, [[x - s * 0.78, y + s * 0.10], [x - s * 0.34, y + s * 0.10]]);
    } else if (k === 16) {               /* 重心設計 */
      gmIL(c, [[x - s * 0.72, y + s * 0.56], [x + s * 0.76, y + s * 0.50], [x, y - s * 0.66],
        [x - s * 0.72, y + s * 0.56]]);
      gmIL(c, [[x - s * 0.72, y + s * 0.56], [x + s * 0.38, y - s * 0.08]]);
      gmIL(c, [[x + s * 0.76, y + s * 0.50], [x - s * 0.36, y - s * 0.05]]);
      gmIF(c, x + s * 0.01, y + s * 0.10, Math.max(1.2, s * 0.09));
    } else if (k === 17) {               /* 地図検索 */
      gmIC(c, x - s * 0.16, y - s * 0.16, s * 0.38);
      gmIL(c, [[x + s * 0.12, y + s * 0.14], [x + s * 0.58, y + s * 0.60]]);
      gmIL(c, [[x - s * 0.16, y + s * 0.18], [x - s * 0.16, y + s * 0.68]]);
    } else if (k === 18) {               /* GPS交点 */
      gmIC(c, x - s * 0.30, y + s * 0.30, s * 0.52);
      gmIC(c, x + s * 0.34, y + s * 0.22, s * 0.48);
      gmIC(c, x, y - s * 0.36, s * 0.50);
      gmIF(c, x, y, Math.max(1.4, s * 0.10));
    } else if (k === 19) {               /* レーザー */
      gmIL(c, [[x - s * 0.90, y + s * 0.30], [x + s * 0.90, y - s * 0.30]]);
      gmIL(c, [[x - s * 0.90, y + s * 0.44], [x + s * 0.90, y - s * 0.16]]);
      gmIL(c, [[x - s * 0.24, y + s * 0.72], [x - s * 0.24, y - s * 0.66]]);
      gmIL(c, [[x + s * 0.34, y + s * 0.72], [x + s * 0.34, y - s * 0.66]]);
    } else if (k === 20) {               /* 画像認識 */
      gmIR(c, x - s * 0.82, y - s * 0.56, s * 1.64, s * 1.06);
      gmIR(c, x - s * 0.42, y - s * 0.30, s * 0.72, s * 0.54);
      gmIL(c, [[x - s * 0.42, y - s * 0.30], [x - s * 0.30, y - s * 0.40]]);
      gmIL(c, [[x + s * 0.30, y + s * 0.24], [x + s * 0.42, y + s * 0.34]]);
    } else if (k === 21) {               /* レーダー */
      c.beginPath(); c.arc(x, y + s * 0.56, s * 0.30, -Math.PI * 0.90, -Math.PI * 0.10); c.stroke();
      c.beginPath(); c.arc(x, y + s * 0.56, s * 0.56, -Math.PI * 0.90, -Math.PI * 0.10); c.stroke();
      c.beginPath(); c.arc(x, y + s * 0.56, s * 0.82, -Math.PI * 0.90, -Math.PI * 0.10); c.stroke();
      gmIL(c, [[x, y + s * 0.56], [x + s * 0.48, y - s * 0.56]]);
    } else if (k === 22) {               /* 測量網 */
      var tri = [[x - s * 0.74, y + s * 0.56], [x + s * 0.10, y - s * 0.62], [x + s * 0.78, y + s * 0.44]];
      var ctr = [x + s * 0.06, y + s * 0.22];
      gmIL(c, [tri[0], tri[1], tri[2], tri[0]]);
      gmIL(c, [tri[0], ctr]);
      gmIL(c, [tri[1], ctr]);
      gmIL(c, [tri[2], ctr]);
      for (i = 0; i < 3; i++) gmIF(c, tri[i][0], tri[i][1], Math.max(1.1, s * 0.08));
    } else {                             /* 光線追跡 */
      gmIL(c, [[x - s * 0.90, y + s * 0.52], [x, y]]);
      gmIL(c, [[x, y], [x + s * 0.84, y - s * 0.52]]);
      gmIL(c, [[x - s * 0.62, y - s * 0.66], [x + s * 0.62, y + s * 0.66]]);
      gmIF(c, x, y, Math.max(1.2, s * 0.09));
    }
    if (t && i) { /* 未使用よけ */ }
  }

  /* --- 結び：座標上に円・直線・領域が調和する絵 ---------------------- */
  function gm6DrawClose(c, w, h, a, st) {
    if (a <= 0.01) return;
    var f = clamp(w / 1000, 0.8, 1.4);
    var tan = st ? (st.tan || 0) : 0;
    var cnarrow = w < 620;
    var ox = w * 0.50, oy = h * (cnarrow ? 0.54 : 0.56);
    var U = Math.min(w * (cnarrow ? 0.13 : 0.15), h * 0.30) / 3.4;
    function X(v) { return ox + v * U; }
    function Y(v) { return oy - v * U; }

    c.save();
    c.globalAlpha = a;
    /* 格子 */
    c.strokeStyle = 'rgba(34,34,34,.16)';
    c.lineWidth = 1;
    c.beginPath();
    for (var gx = -4; gx <= 4; gx++) { c.moveTo(X(gx), Y(-3.4)); c.lineTo(X(gx), Y(3.4)); }
    for (var gy = -3; gy <= 3; gy++) { c.moveTo(X(-4), Y(gy)); c.lineTo(X(4), Y(gy)); }
    c.stroke();
    /* 軸 */
    c.strokeStyle = '#222222';
    c.lineWidth = Math.max(1.2, 1.4 * f);
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(X(-4.6), Y(0)); c.lineTo(X(4.6), Y(0));
    c.moveTo(X(0), Y(-3.8)); c.lineTo(X(0), Y(3.8));
    c.stroke();

    /* 実行可能領域 */
    c.fillStyle = 'rgba(43,91,132,.12)';
    c.strokeStyle = 'rgba(43,91,132,.5)';
    c.lineWidth = Math.max(1.1, 1.3 * f);
    c.beginPath();
    c.moveTo(X(-3.5), Y(-2.5));
    c.lineTo(X(-0.1), Y(-2.5));
    c.lineTo(X(1.1), Y(0.5));
    c.lineTo(X(-3.5), Y(1.6));
    c.closePath();
    c.fill();
    c.stroke();

    /* 円 */
    c.strokeStyle = '#D94E41';
    c.lineWidth = Math.max(1.8, 2.2 * f);
    c.beginPath();
    c.arc(X(1.4), Y(0.9), 1.7 * U, 0, TAU);
    c.stroke();

    /* 直線（円と2点で交わる） */
    c.strokeStyle = '#2B5B84';
    c.beginPath();
    c.moveTo(X(-4.4), Y(0.6 * -4.4 - 0.4));
    c.lineTo(X(4.4), Y(0.6 * 4.4 - 0.4));
    c.stroke();

    /* 交点が交互に光る */
    var pulse = 0.5 + 0.5 * Math.sin(tan * Math.PI * 2);
    c.fillStyle = '#D94E41';
    c.globalAlpha = a * (0.45 + 0.55 * pulse);
    c.beginPath();
    c.arc(X(3.02), Y(1.41), Math.max(2.2, 3.2 * f), 0, TAU);
    c.fill();
    c.globalAlpha = a * (1 - 0.45 * pulse);
    c.beginPath();
    c.arc(X(0.19), Y(-0.29), Math.max(2.2, 3.2 * f), 0, TAU);
    c.fill();
    c.restore();

    text('形と式を、行き来できる', w / 2, h * 0.93, {
      size: Math.max(13, Math.min(16, 15 * f)), weight: 700,
      alpha: a * clamp(tan * 1.2, 0, 1), maxWidth: w * 0.9
    });
  }

  var GM6 = {
    heading: '形や位置を式で扱う場面なら、何でも。',
    headingLines: ['形や位置を式で', '扱う場面なら、何でも。'],
    kindsTitle: '図形と方程式の使い方 5つ',
    recap: [
      { label: '座標', draw: function (c, x, y, s) { gm6RecapIcon(0, c, x, y, s); } },
      { label: '当たり判定', lines: ['当たり', '判定'], draw: function (c, x, y, s) { gm6RecapIcon(1, c, x, y, s); } },
      { label: '最適計画', lines: ['最適', '計画'], draw: function (c, x, y, s) { gm6RecapIcon(2, c, x, y, s); } },
      { label: '最寄り', draw: function (c, x, y, s) { gm6RecapIcon(3, c, x, y, s); } },
      { label: '基地局', draw: function (c, x, y, s) { gm6RecapIcon(4, c, x, y, s); } },
      { label: '車線', draw: function (c, x, y, s) { gm6RecapIcon(5, c, x, y, s); } }
    ],
    types: [
      { title: '形を式にする', sub: 'CAD・描画', draw: function (c, x, y, s) { gm6TypeGlyph(0, c, x, y, s); } },
      { title: '接触を判定', sub: '当たり・距離', draw: function (c, x, y, s) { gm6TypeGlyph(1, c, x, y, s); } },
      { title: '最適計画', sub: '線形計画法', draw: function (c, x, y, s) { gm6TypeGlyph(2, c, x, y, s); } },
      { title: '境界を描く', sub: '軌跡・ボロノイ', draw: function (c, x, y, s) { gm6TypeGlyph(3, c, x, y, s); } },
      { title: '配置を設計', sub: '電波・施設', draw: function (c, x, y, s) { gm6TypeGlyph(4, c, x, y, s); } }
    ],
    examples: [],
    close: gm6DrawClose,
    t: { recap: GM6_RECAP_T, k1: GM6_K1_T, k2: GM6_K2_T, ex: GM6_EX_T }
  };
  (function () {
    for (var i = 0; i < 24; i++) {
      (function (idx) {
        GM6.examples.push({
          label: GM6_EX_LABELS[idx],
          draw: function (c, x, y, s) { gm6ExGlyph(idx, c, x, y, s); }
        });
      }(i));
    }
  }());

  function gmS6Enter(step) { s6gEnter(GM6, S.gm.s6, step); }
  function gmS6Tick(step, ms) { s6gTick(GM6, S.gm.s6, step, ms); }

  /* 汎用エンジンの見出しを 16px 目安で描き直す（エンジン側は空にする） */
  function gmS6Draw(a) {
    var st = S.gm.s6;
    if (!st || a <= 0.01) return;
    if (st.baseA > 0.01) gmHeading(['6つの場面の、どこにも図形と方程式'], a * st.baseA * 0.92);
    var savedHeading = GM6.heading;
    /* 狭幅の recap ラベルは 9px まで縮むので、9.5px 以上で描き直す */
    var narrowRecap = (W < 620 && st.baseA > 0.01);
    var i, saved = [];
    if (narrowRecap) {
      for (i = 0; i < 6; i++) {
        saved.push({ it: GM6.recap[i], label: GM6.recap[i].label, lines: GM6.recap[i].lines });
        GM6.recap[i].label = '';
        GM6.recap[i].lines = null;
      }
    }
    if (st.gridA > 0.01) GM6.heading = '';
    drawScene6Generic(GM6, st, a);
    GM6.heading = savedHeading;
    for (i = 0; i < saved.length; i++) {
      saved[i].it.label = saved[i].label;
      saved[i].it.lines = saved[i].lines;
    }
    if (narrowRecap) {
      var rg = s6gRecapGeo();
      var rad = clamp(H * (rg.narrow ? 0.058 : 0.052), 8.5, 30);
      var lfs = 9.6, lgap = lfs * 1.2;
      for (i = 0; i < 6; i++) {
        var it = GM6.recap[i];
        var p = s6gRecapPt(0.10 + i * 0.158, rg);
        var on2 = clamp(st.dot[i] || 0, 0, 1);
        var cur2 = (st.cur === i);
        var col2 = cur2 ? C.verm : (on2 > 0.02 ? C.ink : C.light);
        var lab = (it.lines && it.lines.length) ? it.lines : [it.label];
        for (var li = 0; li < lab.length; li++) {
          text(lab[li], p[0], p[1] + rad + lfs * 0.95 + lgap * li, {
            size: lfs, color: col2, alpha: a * (on2 > 0.02 ? 0.95 : 0.55),
            maxWidth: (rg.x1 - rg.x0) * 0.158 * 1.4
          });
        }
      }
    }
    if (st.gridA > 0.01) {
      var L = s6gGridGeo(GM6);
      var gs = (W < 620) ? '形や位置を式で扱う場面なら、何でも。' : savedHeading;
      text(gs, W / 2, L.headTop + L.hLH * 0.5, {
        size: Math.min(16, Math.max(12, gmHeadSize(gs))),
        weight: 700, alpha: a * st.gridA, maxWidth: W * 0.92
      });
    }
  }

  /* ------------------------------------------------------------------ */
  /* 本描画（単元フレーム）                                               */
  /* ------------------------------------------------------------------ */
  function gmDrawFrame() {
    gmEnsure();
    if (S.gm1A > 0.01) gmS1Draw(S.gm1A);
    if (S.gm2A > 0.01) gmS2Draw(S.gm2A);
    if (S.gm3A > 0.01) gmS3Draw(S.gm3A);
    if (S.gm4A > 0.01) gmS4Draw(S.gm4A);
    if (S.gm5A > 0.01) gmS5Draw(S.gm5A);
    if (S.gm6A > 0.01) gmS6Draw(S.gm6A);
  }

  /* ------------------------------------------------------------------ */
  /* 体験の読み上げ                                                      */
  /* ------------------------------------------------------------------ */
  function gmHitDist() { return Math.abs(clamp(S.gm.hitX, 0.5, 6.0) - G2_B[0]); }

  function gmReadoutH() {
    var d = gmHitDist();
    var hit = d <= G2_SUM + 1e-9;
    var val = 'x = ' + gmFmt(S.gm.hitX, 1) + ' ／ d = ' + gmFmt(d, 2) +
      ' ／ rA + rB = 1.9 ／ ' + (hit ? 'HIT!' : 'セーフ');
    if (readoutEl && readoutEl.textContent !== val) readoutEl.textContent = val;
    if (readoutEl && readoutEl.style) readoutEl.style.color = hit ? C.verm : '';
  }

  function gmReadoutL() {
    var P = clamp(S.gm.lpP, 0, 30);
    var near = Math.abs(P - G3_BEST) <= 0.5;
    var tail = near ? '最大！' : (P > G3_BEST ? '材料不足' : 'まだ上げられる');
    var val = '利益 P = ' + gmFmt(P, 1) + ' 万円 ／ ' + tail + '（最大は 25 万円・(3,4)）';
    if (readoutEl && readoutEl.textContent !== val) readoutEl.textContent = val;
    if (readoutEl && readoutEl.style) readoutEl.style.color = near ? C.verm : '';
  }

  function gmReadoutV() {
    var Cx = clamp(S.gm.shopX, G4_XMIN, G4_XMAX);
    var cc = gmCircumcenter(G4_A, G4_B, [Cx, G4_CY]);
    var val = '店C x = ' + gmFmt(Cx, 1) +
      (cc ? ' ／ 外心 (' + gmFmt(cc[0], 1) + ', ' + gmFmt(cc[1], 1) + ')' : ' ／ 一直線');
    if (readoutEl && readoutEl.textContent !== val) readoutEl.textContent = val;
    if (readoutEl && readoutEl.style) readoutEl.style.color = '';
  }

  function gmSetHitX(v) {
    S.gm.hitX = clamp(Math.round(v * 10) / 10, 0.5, 6.0);
    gmReadoutH();
    if (typeof syncCanvasA11y === 'function') syncCanvasA11y();
  }
  function gmSetShopX(v) {
    S.gm.shopX = clamp(Math.round(v * 10) / 10, G4_XMIN, G4_XMAX);
    gmReadoutV();
    if (typeof syncCanvasA11y === 'function') syncCanvasA11y();
  }
  function gmSetP(v) {
    S.gm.lpP = clamp(Math.round(v * 2) / 2, 0, 30);
    gmReadoutL();
    if (typeof syncCanvasA11y === 'function') syncCanvasA11y();
  }

  /* ------------------------------------------------------------------ */
  /* キャンバス直接ドラッグ（gm2-play / gm4-play）                        */
  /*   共通の movePoint は既存単元（x/p/d/qf/qp）だけを扱うため、         */
  /*   この単元の2つはここで受ける（他ファイルは触らない）。               */
  /* ------------------------------------------------------------------ */
  function gmPointerToValue(ev, kind) {
    var rect = canvas.getBoundingClientRect();
    if (!rect || rect.width < 1) return null;
    var px = (ev.clientX - rect.left) * (W / rect.width);
    var L = gmLayout({ drag: true });
    var g = (kind === 'gmh')
      ? gmPlane(L.box, -0.3, 7.3, -0.5, 4.9)
      : gmPlane(L.box, -0.3, 10.3, -0.4, 6.4);
    /* 図の外（式のパネル側）を触ったときは動かさない */
    if (px < g.x0 - 12 || px > g.x1 + 12) return null;
    return (px - g.x0) / g.u + g.xmin;
  }
  function gmDragPointer(ev) {
    if (typeof mode === 'undefined' || mode !== 'waiting') return false;
    if (typeof STEPS === 'undefined' || !STEPS || typeof idx !== 'number') return false;
    var st = STEPS[idx];
    if (!st || !st.interactive) return false;
    var kind = st.interactiveKind;
    if (kind !== 'gmh' && kind !== 'gmv') return false;
    var v = gmPointerToValue(ev, kind);
    if (v == null) return false;
    if (kind === 'gmh') gmSetHitX(v);
    else gmSetShopX(v);
    return true;
  }
  var gmDragging = false;
  if (typeof canvas !== 'undefined' && canvas && canvas.addEventListener) {
    canvas.addEventListener('pointerdown', function (ev) {
      if (!gmDragPointer(ev)) return;
      gmDragging = true;
      try { canvas.setPointerCapture(ev.pointerId); } catch (e) { /* noop */ }
      ev.preventDefault();
    });
    canvas.addEventListener('pointermove', function (ev) {
      if (!gmDragging) return;
      gmDragPointer(ev);
      ev.preventDefault();
    });
    canvas.addEventListener('pointerup', function () { gmDragging = false; });
    canvas.addEventListener('pointercancel', function () { gmDragging = false; });
    canvas.addEventListener('pointerleave', function () { gmDragging = false; });
  }

  /* ================================================================== */
  /* ステップ定義（23ステップ / 設計 283 秒・音声込み 約5分16秒）          */
  /* ================================================================== */
  var STEPS_GEOM = [
    /* ---- Scene 1：形を「数式」に翻訳する発明 ---- */
    {
      id: 'gm1-coord', scene: 1, dur: 8500, voiceAt: 0.3,
      speech: '地図の縦と横の番地のように、平面に座標を引くと、すべての点の位置を二つの数字で表せます。',
      enter: function () { gmEnter(1, 0); },
      tick: function (p, ms) { gmTick(1, 0, ms); }
    },
    {
      id: 'gm1-line', scene: 1, dur: 11000, voiceAt: 0.3,
      speech: '二点が決まれば、まっすぐな線は一本に決まります。線の進み具合である傾きと、y軸と交わる高さ、切片を求めれば、その先の点も計算できます。',
      enter: function () { gmEnter(1, 1); },
      tick: function (p, ms) { gmTick(1, 1, ms); }
    },
    {
      id: 'gm1-eq', scene: 1, dur: 10000, voiceAt: 0.3,
      speech: 'すると、まっすぐな線は一次の式、きれいな円は二乗の式に翻訳できます。形を数式にすれば、コンピュータでも計算で図形を操れるんです。',
      enter: function () { gmEnter(1, 2); },
      tick: function (p, ms) { gmTick(1, 2, ms); }
    },
    {
      id: 'gm1-circle', scene: 1, dur: 11000, voiceAt: 0.3,
      speech: '円は、中心からの距離がいつも同じ点の集まりです。中心と円周の点を結ぶ直角三角形に三平方の定理を使うと、横の差の二乗たす縦の差の二乗が半径の二乗、という式になるんです。',
      enter: function () { gmEnter(1, 3); },
      tick: function (p, ms) { gmTick(1, 3, ms); }
    },
    /* ---- Scene 2：ゲームの当たり判定は「円と距離」 ---- */
    {
      id: 'gm2-hit', scene: 2, dur: 10000, voiceAt: 0.3,
      speech: 'アクションゲームでキャラが敵や弾にぶつかったかどうか。コンピュータは絵を見ているのではなく、二つの円の中心の距離を計算しています。',
      enter: function () { gmEnter(2, 0); },
      tick: function (p, ms) { gmTick(2, 0, ms); }
    },
    {
      id: 'gm2-cond', scene: 2, dur: 9000, voiceAt: 0.3,
      speech: '中心どうしの距離が、二つの半径を足した長さ以下になった瞬間が「当たり」。たった一つの不等式で、毎秒何十回も判定しているんです。',
      enter: function () { gmEnter(2, 1); },
      tick: function (p, ms) { gmTick(2, 1, ms); }
    },
    {
      id: 'gm2-dist', scene: 2, dur: 11500, voiceAt: 0.3,
      speech: '壁や床など線で判定するときは、キャラから壁へ垂直に下ろした最短距離を使います。この距離がキャラの半径以下なら当たり、大きければセーフと判定するんです。',
      enter: function () { gmEnter(2, 2); },
      tick: function (p, ms) { gmTick(2, 2, ms); }
    },
    {
      id: 'gm2-play', scene: 2, dur: 7500, voiceAt: 0.3,
      interactive: true, interactiveKind: 'gmh',
      speech: '左の円を左右に動かして、中心の距離と半径の合計が重なる瞬間を確かめてみましょう。',
      enter: function () { gmEnter(2, 3); },
      tick: function (p, ms) { gmTick(2, 3, ms); }
    },
    /* ---- Scene 3：不等式の領域で「一番もうかる計画」を解く ---- */
    {
      id: 'gm3-region', scene: 3, dur: 14500, voiceAt: 0.3,
      speech: '限られた材料で利益を最大にする生産計画を考えます。商品XとYそれぞれに必要な材料の合計が在庫以下になる条件を不等式にすると、直線の内側の「作れる範囲、領域」が決まり、二つの条件が重なり合う領域の中だけが生産できるんです。',
      enter: function () { gmEnter(3, 0); },
      tick: function (p, ms) { gmTick(3, 0, ms); }
    },
    {
      id: 'gm3-lp', scene: 3, dur: 16000, voiceAt: 0.3,
      speech: '商品Xは一個三万円、商品Yは一個四万円もうかるとき、合計利益が同じになる個数の組を結ぶと斜めの直線になります。この直線は上へ平行移動するほど利益が増えるので、領域をギリギリ離れる端の頂点が一番もうかる計画になるんです。これを線形計画法と呼びます。',
      enter: function () { gmEnter(3, 1); },
      tick: function (p, ms) { gmTick(3, 1, ms); }
    },
    {
      id: 'gm3-integer', scene: 3, dur: 10800, voiceAt: 0.3,
      speech: '商品の数は整数しか作れません。現実の計画では、領域の中にある格子点、つまり整数の組み合わせの中から一番もうかる点を選ぶ必要があるんです。',
      enter: function () { gmEnter(3, 2); },
      tick: function (p, ms) { gmTick(3, 2, ms); }
    },
    {
      id: 'gm3-play', scene: 3, dur: 7500, voiceAt: 0.3,
      interactive: true, interactiveKind: 'gml',
      speech: '利益のスライダーを動かして、領域に触れながら最も高くなる頂点を探してみましょう。',
      enter: function () { gmEnter(3, 3); },
      tick: function (p, ms) { gmTick(3, 3, ms); }
    },
    /* ---- Scene 4：最寄りのお店を分ける「軌跡とボロノイ図」 ---- */
    {
      id: 'gm4-bisect', scene: 4, dur: 9500, voiceAt: 0.3,
      speech: '二つのお店からちょうど同じ距離にある点を集めると、まっすぐな垂直二等分線になります。ここが、どちらのお店が近いかの境界線です。',
      enter: function () { gmEnter(4, 0); },
      tick: function (p, ms) { gmTick(4, 0, ms); }
    },
    {
      id: 'gm4-voronoi', scene: 4, dur: 11500, voiceAt: 0.3,
      speech: 'お店が三つになると、三本の境界線は三つのお店からちょうど同じ距離にある点、がいしんでぴったり交わります。こうして街を最寄りエリアに分けた地図を、ボロノイ図と言います。',
      enter: function () { gmEnter(4, 1); },
      tick: function (p, ms) { gmTick(4, 1, ms); }
    },
    {
      id: 'gm4-play', scene: 4, dur: 7500, voiceAt: 0.3,
      interactive: true, interactiveKind: 'gmv',
      speech: '上のお店を左右に動かして、がいしんと最寄りエリアの境界がどう変わるか試してみましょう。',
      enter: function () { gmEnter(4, 2); },
      tick: function (p, ms) { gmTick(4, 2, ms); }
    },
    /* ---- Scene 5：電波のカバーと、車線を守る距離計算 ---- */
    {
      id: 'gm5-radio', scene: 5, dur: 9500, voiceAt: 0.3,
      speech: 'スマホの基地局やWi-Fiの配置も、円の方程式の応用です。電波が届く円をうまく重ねて、街に死角ができないように設計されています。',
      enter: function () { gmEnter(5, 0); },
      tick: function (p, ms) { gmTick(5, 0, ms); }
    },
    {
      id: 'gm5-gps', scene: 5, dur: 14500, voiceAt: 0.3,
      speech: 'GPSは、衛星から届く電波の時間で「衛星までの距離」を測ります。ある衛星から一定の距離にある場所は円周上になりますが、二つの円では交点が二か所残るため、三つ目の円を重ねて現在地を一点に絞り込むんです。',
      enter: function () { gmEnter(5, 1); },
      tick: function (p, ms) { gmTick(5, 1, ms); }
    },
    {
      id: 'gm5-lane', scene: 5, dur: 10500, voiceAt: 0.3,
      speech: '自動運転で車線の真ん中を走り続けるときも、点と直線の距離を使って、車線の真ん中からどれくらいズレているかを毎瞬間計算しているんです。',
      enter: function () { gmEnter(5, 2); },
      tick: function (p, ms) { gmTick(5, 2, ms); }
    },
    /* ---- Scene 6：空間を計算で操る ---- */
    {
      id: 'gm6-recap', scene: 6, dur: 14000, voiceAt: 0.3,
      speech: '座標の翻訳、ゲームの当たり判定、工場の最適計画、最寄りエリアの地図、基地局の円、車線の距離。どれも図形と方程式が支えていました。',
      enter: function () { gmEnter(6, 0); },
      tick: function (p, ms) { gmTick(6, 0, ms); }
    },
    {
      id: 'gm6-kinds-1', scene: 6, dur: 16000, voiceAt: 0.3,
      speech: '図形と方程式の使い方は、大きく五つあります。一つ目は、形を式にしてコンピュータで描くこと。二つ目は、点や円の距離で接触やズレを判定すること。三つ目は、不等式の領域から一番よい計画を解くこと。',
      enter: function () { gmEnter(6, 1); },
      tick: function (p, ms) { gmTick(6, 1, ms); }
    },
    {
      id: 'gm6-kinds-2', scene: 6, dur: 12200, voiceAt: 0.3,
      speech: '四つ目は、条件を満たす点の軌跡からエリアの境界を引くこと。五つ目は、図形の性質を使って施設や基地局をムダなく配置することです。',
      enter: function () { gmEnter(6, 2); },
      tick: function (p, ms) { gmTick(6, 2, ms); }
    },
    {
      id: 'gm6-many', scene: 6, dur: 26500, voiceAt: 0.3,
      speech: '形や位置を式で扱う場面なら、なんでも。当たり判定、CAD設計、フォント描画、生産計画、配送計画、シフト最適化、基地局配置、Wi-Fi設計、避難所エリア、店舗出店、救急車配置、車線維持。ロボ経路、障害物回避、ドローン範囲、建築の図面、重心設計、地図の検索、GPS交点、レーザー加工、画像認識、レーダー探知、測量網、光線追跡。',
      enter: function () { gmEnter(6, 3); },
      tick: function (p, ms) { gmTick(6, 3, ms); }
    },
    {
      id: 'gm6-close', scene: 6, dur: 12600, voiceAt: 0.5,
      speech: '目に見える形と、計算できる数式。その二つをつなぐ座標の発明が、現代の地図もゲームもものづくりも動かしています。',
      enter: function () { gmEnter(6, 4); },
      tick: function (p, ms) { gmTick(6, 4, ms); }
    }
  ];

  /* ================================================================== */
  /* 登録                                                                */
  /* ================================================================== */
  registerExternalUnit({
    key: 'geom',
    exGlyph: gm6ExGlyph,
    order: 12,
    title: '図形と方程式 — 形を「式」に変えて操る',
    short: '図形と式',
    sub: '— 形を式に変えて操る',
    sceneTitles: {
      1: '座標の発明（形を式にする）',
      2: 'ゲームの当たり判定は「円と距離」',
      3: '不等式の領域と最適生産計画',
      4: '垂直二等分線と最寄りエリア',
      5: '電波のカバーと車線の距離',
      6: '空間を計算で操る'
    },
    total: 6,
    endTitle: '形を式に翻訳すれば、コンピュータが空間を操れる',
    endText: '座標の翻訳も、ゲームの当たり判定も、工場の最適生産計画も、垂直二等分線が描く最寄りエリアも。図形と方程式は、空間を計算で解くための架け橋です。',
    canvasLabel: '座標の上に描いた図形のアニメーション。点と直線と円の式、2つの円の当たり判定、不等式の領域と利益の直線、3店舗の垂直二等分線とボロノイ図、基地局の電波の円とGPSの交点、車線からのズレの距離を、6つのシーンで表示します。',
    cardMeta: '全6シーン・約5分',
    cardSvg:
      '<svg viewBox="0 0 120 72" fill="none" stroke="currentColor" stroke-width="2.2" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M12 60 H110" stroke-width="1.4" opacity=".5"/>' +
      '<path d="M20 66 V8" stroke-width="1.4" opacity=".5"/>' +
      '<circle cx="72" cy="36" r="20"/>' +
      '<path d="M20 58 L112 28" stroke-width="1.6"/>' +
      '<circle cx="87" cy="27" r="3" fill="#D94E41" stroke="none"/>' +
      '<circle cx="55" cy="47" r="3" fill="#D94E41" stroke="none"/>' +
      '<path d="M20 66 V60" stroke-width="1.2" opacity=".45"/>' +
      '</svg>',
    steps: STEPS_GEOM,
    audioMs: GM_AUDIO,
    prompts: {
      gmh: {
        title: '円を動かしてみよう',
        hint: 'プレイヤーの円Aを左右にドラッグ（または矢印キー）すると、中心の距離 d と半径の合計 1.9 の関係が変わります。重なる瞬間が「当たり」です。',
        drag: {
          min: 0.5, max: 6.0, step: 0.1,
          label: 'プレイヤーの円A。左右の矢印キーで0.1ずつ動かせます。',
          get: function () { return S.gm.hitX; },
          set: function (v) { gmSetHitX(v); },
          valueNow: function () { return gmFmt(S.gm.hitX, 1); },
          valueText: function () {
            var d = gmHitDist();
            return 'x = ' + gmFmt(S.gm.hitX, 1) + '、中心の距離 ' + gmFmt(d, 2) +
              '、半径の合計 1.9、' + (d <= G2_SUM + 1e-9 ? '当たり' : 'セーフ');
          }
        },
        readout: gmReadoutH
      },
      gml: {
        title: '利益を動かしてみよう',
        hint: 'スライダー（または左右の矢印キー）で利益 P を動かすと、朱色の利益直線が上下します。領域に最後に触れる角が、一番もうかる計画です。',
        slider: {
          box: stageSlider, range: nRange, labelEl: nLabel, labelText: '目標利益 P',
          min: 0, max: 30, step: 0.5,
          get: function () { return S.gm.lpP; },
          set: function (v) { gmSetP(v); },
          format: function (v) { return Number(v).toFixed(1); },
          valueText: function () {
            return '利益 P = ' + gmFmt(S.gm.lpP, 1) + ' 万円、最大は 25 万円';
          }
        },
        readout: gmReadoutL
      },
      gmv: {
        title: 'お店の位置を動かしてみよう',
        hint: '上の店Cを左右にドラッグ（または矢印キー）すると、3本の境界線と外心が動きます。最寄りエリアの形がどう変わるか見てみましょう。',
        drag: {
          min: G4_XMIN, max: G4_XMAX, step: 0.1,
          label: '上の店C。左右の矢印キーで0.1ずつ動かせます。',
          get: function () { return S.gm.shopX; },
          set: function (v) { gmSetShopX(v); },
          valueNow: function () { return gmFmt(S.gm.shopX, 1); },
          valueText: function () {
            var cc = gmCircumcenter(G4_A, G4_B, [S.gm.shopX, G4_CY]);
            return '店C x = ' + gmFmt(S.gm.shopX, 1) +
              (cc ? '、外心 (' + gmFmt(cc[0], 1) + ', ' + gmFmt(cc[1], 1) + ')' : '、3店舗が一直線');
          }
        },
        readout: gmReadoutV
      }
    },
    draw: function () { gmDrawFrame(); },
    resetState: function () { gmResetState(); },
    resetStep: function (st) {
      gmEnsure();
      var n = st ? st.scene : 0;
      S.gm1AT = (n === 1) ? 1 : 0;
      S.gm2AT = (n === 2) ? 1 : 0;
      S.gm3AT = (n === 3) ? 1 : 0;
      S.gm4AT = (n === 4) ? 1 : 0;
      S.gm5AT = (n === 5) ? 1 : 0;
      S.gm6AT = (n === 6) ? 1 : 0;
      S.gm.scene = n;
      S.gm.stepOf[n] = -1;
      S.gm.msOf[n] = 0;
      if (n === 6) {
        var i;
        for (i = 0; i < 6; i++) S.gm.s6.dot[i] = 0;
        S.gm.s6.cur = -1;
        S.gm.s6.tan = 0;
      }
    },
    alphas: [
      ['gm1A', 'gm1AT'], ['gm2A', 'gm2AT'], ['gm3A', 'gm3AT'],
      ['gm4A', 'gm4AT'], ['gm5A', 'gm5AT'], ['gm6A', 'gm6AT']
    ]
  });
}());
