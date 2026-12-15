/* ================================================================== */
/* 単元03「二次関数 — 2乗がつくる『山と谷』を使いこなす」（標準版）      */
/*   src/units/std-03-quad.js                                          */
/*   平方完成や y = a(x-p)²+q の式変形は扱わず、                        */
/*   「2乗が左右対称のカーブ（放物線）をつくる」という1本の軸で、        */
/*   ①加速・ブレーキの4倍 ②山のてっぺん（最大） ③谷の底（最小二乗）    */
/*   の3つの仕事を体験でつなぐ。全4シーン・12ステップ。                 */
/*   build.mjs が template.html の IIFE 内へ結合する独立した断片。      */
/*   外側とは registerExternalUnit だけでつながる。                    */
/* ================================================================== */
(function () {
  'use strict';

  /* 音声の実測長（build 時に自動注入される。空でも dur で進行する） */
  var STD_AUDIO_MS = {
    /*__AUTO_AUDIO_MS__*/
    'qs1-hook': 29130,
    'qs1-fall': 35600,
    'qs1-brake': 36130,
    'qs2-fence': 37790,
    'qs2-peak': 29300,
    'qs2-play': 14560,
    'qs2-price': 31890,
    'qs3-data': 37272,
    'qs3-sq': 36510,
    'qs3-play': 16390,
    'qs3-outlier': 32520,
    'qs4-wrap': 38800,
  };

  /* 進行はエンジンから渡される進捗 p（音声長に同期）を使う */

  /* 単元共通の色（緑＝クリア、橙＝ズレの正方形、金＝てっぺん） */
  var QS_GREEN = '#2E7D50';
  var QS_ORANGE = '#E08A2E';
  var QS_GOLD = '#B8860B';

  function qsNarrow() { return W < 560; }
  function qsCue(p, a, b) { return clamp((p - a) / ((b - a) || 1), 0, 1); }

  function qsDot(x, y, r, color, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = C.cream;
    ctx.beginPath();
    ctx.arc(x, y, Math.max(4.2, r * 1.7), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, Math.max(2.1, r), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function qsFill(x, y, w, h, color, alpha) {
    if (alpha <= 0.01 || w <= 0 || h <= 0) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
  }

  function qsPanel(x, y, w, h, alpha, highlight) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha * 0.55;
    roundRectPath(x, y, w, h, Math.min(10, h * 0.14));
    ctx.fillStyle = C.paper;
    ctx.fill();
    ctx.globalAlpha = alpha;
    roundRectPath(x, y, w, h, Math.min(10, h * 0.14));
    ctx.strokeStyle = highlight ? 'rgba(217,78,65,.55)' : 'rgba(34,34,34,.16)';
    ctx.lineWidth = highlight ? 1.8 : 1.1;
    ctx.stroke();
    ctx.restore();
  }

  function qsAxisH(x0, x1, y, alpha, seed) {
    inkPts([[x0, y], [x1 - 2, y]],
      { color: C.light, width: 1.2, jitter: 0.2, seed: seed, alpha: alpha * 0.65 });
    lineWithArrow(x1 - 16, y, x1, y, C.light, 1.2, alpha * 0.65);
  }

  function qsAxisV(x, yTop, yBase, alpha, seed) {
    inkPts([[x, yBase], [x, yTop + 2]],
      { color: C.light, width: 1.2, jitter: 0.2, seed: seed, alpha: alpha * 0.65 });
    lineWithArrow(x, yTop + 16, x, yTop, C.light, 1.2, alpha * 0.65);
  }

  function qsCurve(fn, u0, u1, n) {
    var out = [], i, u;
    for (i = 0; i <= n; i++) {
      u = u0 + (u1 - u0) * i / n;
      out.push(fn(u));
    }
    return out;
  }


  /* 状態（S に qs* を足す。resetState / resetStep で漏れなく初期化） */
  function qsResetAll() {
    var i;
    for (i = 1; i <= 4; i++) {
      S['qs' + i + 'Step'] = 0;
      S['qs' + i + 'P'] = 0;
      S['qs' + i + 'A'] = 0;
      S['qs' + i + 'AT'] = 0;
    }
    /* Scene 1 */
    S.qs1Cars = 0; S.qs1Total = 0;
    S.qs1Bars = 0; S.qs1Ball = 0; S.qs1BallP = 0;
    S.qs1Tri = 0; S.qs1Curve = 0;
    /* Scene 2 */
    S.qs2Rows = 0; S.qs2Curve = 0; S.qs2Vtx = 0;
    S.qs2Cards = 0; S.qs2PriceCurve = 0;
    S.qsFx = 2;
    /* Scene 3 */
    S.qs3Arrows = 0; S.qs3Squares = 0; S.qs3SqCurve = 0;
    S.qsFitK = 0.2;
    S.qs3Out = 0; S.qs3OutSq = 0;
    /* Scene 4 */
    S.qs4Cards = 0;
  }

  /* シーン別アルファの目標値（該当シーンだけ 1） */
  function qsSetScene(n) {
    S.qs1AT = (n === 1) ? 1 : 0;
    S.qs2AT = (n === 2) ? 1 : 0;
    S.qs3AT = (n === 3) ? 1 : 0;
    S.qs4AT = (n === 4) ? 1 : 0;
  }

  function qsResetStep(st) {
    qsSetScene(st ? st.scene : 0);
    S.qs1Cars = 0; S.qs1Total = 0;
    S.qs1Bars = 0; S.qs1Ball = 0; S.qs1BallP = 0;
    S.qs1Tri = 0; S.qs1Curve = 0;
    S.qs2Rows = 0; S.qs2Curve = 0; S.qs2Vtx = 0;
    S.qs2Cards = 0; S.qs2PriceCurve = 0;
    S.qsFx = 2;
    S.qs3Arrows = 0; S.qs3Squares = 0; S.qs3SqCurve = 0;
    S.qsFitK = 0.2;
    S.qs3Out = 0; S.qs3OutSq = 0;
    S.qs4Cards = 0;
  }

  function qsFenceArea(x) { return x * (20 - 2 * x); }

  /* 数値ラベル用（5.0 → 5、3.5 → 3.5） */
  function qsFenceFmt(v) {
    var r = Math.round(v * 10) / 10;
    return Math.abs(r - Math.round(r)) < 0.05 ? String(Math.round(r)) : r.toFixed(1);
  }

  /* 花壇の平面図。
     上辺は「壁」で、壁そのものがフェンスの代わりになるのでフェンスを積まない。
     フェンス（濃い線＋ブロック）は 左辺・下辺・右辺 の3辺（コの字）だけ描く。
     px,py,pw,ph は寸法ラベル込みの枠。dims=true で「縦 x」「横 20−2x」「縦 x」を書き込む。
     rev は 0〜1 で 壁 → フェンス → 寸法 の順に現れる。 */
  function qsFencePlot(x, px, py, pw, ph, alpha, highlight, dims, small, rev) {
    if (alpha <= 0.02) return;
    var rv = rev == null ? 1 : clamp(rev, 0, 1);
    var w = 20 - 2 * x;
    var col = highlight ? C.verm : C.indigo;
    var lfs = small ? Math.max(9.5, 10.2 * fx()) : fsAxis();

    /* 壁・フェンス・寸法のための余白 */
    var padTop = ph * (small ? 0.16 : 0.17);
    var padBot = ph * (dims ? 0.26 : (small ? 0.05 : 0.08));
    var padSide = pw * (dims ? 0.135 : (small ? 0.02 : 0.05));

    var ax = px + padSide;
    var aw = Math.max(20, pw - padSide * 2);
    var ay = py + padTop;
    var ah = Math.max(16, ph - padTop - padBot);
    var sx = aw / 18;
    var sy = ah / 9;
    var rw = Math.max(5, w * sx);
    var rh = Math.max(5, x * sy);
    var rx = ax + (aw - rw) / 2;
    var ry = ay;

    /* --- 壁（上辺のみ）--- */
    var wallA = alpha * easeOutCubic(clamp(rv / 0.24, 0, 1));
    if (wallA > 0.02) {
      var wy = ry - Math.max(1.5, ph * 0.006);
      var hh = Math.max(2.5, ph * 0.030);
      /* 花壇の塗りは壁に接するだけ（上辺にフェンス線は引かない） */
      qsFill(rx, ry, rw, rh, col, wallA * 0.10);
      inkPts([[px + pw * 0.03, wy], [px + pw * 0.97, wy]], {
        color: C.ink, width: Math.max(2, 2.6 * fx()), jitter: 0.16, seed: 3101, alpha: wallA
      });
      /* 壁のハッチング（壁の向こう側） */
      var hn = small ? 6 : 9, hi;
      for (hi = 0; hi < hn; hi++) {
        var hx = lerp(px + pw * 0.05, px + pw * 0.95, hn === 1 ? 0 : hi / (hn - 1));
        inkPts([[hx - hh * 0.8, wy - hh], [hx, wy]], {
          color: C.ink, width: 1, jitter: 0.12, seed: 3110 + hi, alpha: wallA * 0.55
        });
      }
      if (pw >= 120) {
        text('壁', px + pw * 0.045, wy - hh * 2.0, {
          size: lfs, weight: 700, color: C.ink, align: 'left',
          alpha: wallA * 0.85, maxWidth: pw * 0.22
        });
      }
    }

    /* --- フェンス（左・下・右の3辺だけ＝コの字） --- */
    var fenceA = alpha * easeOutCubic(clamp((rv - 0.20) / 0.42, 0, 1));
    if (fenceA > 0.02) {
      var fw = Math.max(1.8, 2.2 * fx());
      inkPts([[rx, ry], [rx, ry + rh], [rx + rw, ry + rh], [rx + rw, ry]], {
        color: col, width: fw * 1.45, jitter: 0.16, seed: 3102, alpha: fenceA
      });
      /* ブロック（杭）表現：左右の辺は横向き、下辺は縦向き */
      var post = clamp(ph * 0.020, 2.2, 7);
      var step = Math.max(9, ph * 0.085);
      var nv = Math.max(2, Math.round(rh / step));
      var nh = Math.max(2, Math.round(rw / step));
      var j;
      /* 上端（壁との取り合い）には杭を描かない＝上辺にフェンスを積まない */
      for (j = 1; j <= nv; j++) {
        var yy = ry + rh * j / nv;
        inkPts([[rx - post, yy], [rx + post, yy]], {
          color: col, width: 1.1, jitter: 0.1, seed: 3130 + j, alpha: fenceA * 0.85
        });
        inkPts([[rx + rw - post, yy], [rx + rw + post, yy]], {
          color: col, width: 1.1, jitter: 0.1, seed: 3160 + j, alpha: fenceA * 0.85
        });
      }
      for (j = 1; j < nh; j++) {
        var xx = rx + rw * j / nh;
        inkPts([[xx, ry + rh - post], [xx, ry + rh + post]], {
          color: col, width: 1.1, jitter: 0.1, seed: 3190 + j, alpha: fenceA * 0.85
        });
      }
    }

    /* --- 寸法（縦 x ／ 横 20−2x ／ 縦 x）--- */
    var dimA = alpha * easeOutCubic(clamp((rv - 0.55) / 0.42, 0, 1));
    if (dims && dimA > 0.02) {
      var vtxt = '縦 ' + qsFenceFmt(x) + 'm';
      var wtxt = '横 ' + qsFenceFmt(w) + 'm';
      text(vtxt, rx - padSide * 0.52, ry + rh / 2, {
        size: lfs, weight: 700, color: col, alpha: dimA,
        maxWidth: Math.max(18, padSide * 0.96)
      });
      text(vtxt, rx + rw + padSide * 0.52, ry + rh / 2, {
        size: lfs, weight: 700, color: col, alpha: dimA,
        maxWidth: Math.max(18, padSide * 0.96)
      });
      /* 下辺の寸法線 */
      var my = ry + rh + padBot * 0.18;
      var tick = Math.max(2.5, padBot * 0.11);
      inkPts([[rx, my], [rx + rw, my]], {
        color: col, width: 1.2, jitter: 0.12, seed: 3210, alpha: dimA * 0.85
      });
      inkPts([[rx, my - tick], [rx, my + tick]], {
        color: col, width: 1.2, jitter: 0.12, seed: 3211, alpha: dimA * 0.85
      });
      inkPts([[rx + rw, my - tick], [rx + rw, my + tick]], {
        color: col, width: 1.2, jitter: 0.12, seed: 3212, alpha: dimA * 0.85
      });
      text(wtxt, rx + rw / 2, ry + rh + padBot * 0.64, {
        size: lfs, weight: 700, color: col, alpha: dimA,
        maxWidth: Math.max(pw * 0.80, 30)
      });
    }
  }

  function qsFenceGraphBox(narrow) {
    return {
      x0: W * (narrow ? 0.20 : 0.16),
      x1: W * (narrow ? 0.92 : 0.92),
      yBase: H * (narrow ? 0.80 : 0.82),
      yTop: H * (narrow ? 0.36 : 0.34)
    };
  }

  function qsFenceGraph(a, box, xDomain0, xDomain1, curveA, vertexA, pointX, showPoint, narrow) {
    var i, t, pts = [];
    var vMax = 55;
    function X(v) { return box.x0 + (v - xDomain0) / (xDomain1 - xDomain0) * (box.x1 - box.x0); }
    function Y(v) { return box.yBase - clamp(v / vMax, 0, 1) * (box.yBase - box.yTop); }

    qsAxisH(box.x0, box.x1, box.yBase, a, 3201);
    qsAxisV(box.x0, box.yTop, box.yBase, a, 3202);
    for (i = 0; i <= 4; i++) {
      var gx = lerp(box.x0, box.x1, i / 4);
      inkPts([[gx, box.yBase - 3], [gx, box.yBase + 3]], {
        color: C.light, width: 1, jitter: 0.1, seed: 3210 + i, alpha: a * 0.45
      });
    }
    text('縦 x（m）', (box.x0 + box.x1) / 2, box.yBase + H * 0.082, {
      size: fsAxis(), weight: 600, color: C.light, alpha: a, maxWidth: W * 0.40
    });
    text('面積', box.x0 - W * 0.012, box.yTop + H * 0.012, {
      size: fsAxis(), weight: 600, color: C.light, alpha: a, maxWidth: W * 0.20
    });

    for (i = 0; i <= 60; i++) {
      t = xDomain0 + (xDomain1 - xDomain0) * i / 60;
      pts.push([X(t), Y(qsFenceArea(t))]);
    }
    var vis = partial(pts, curveA);
    if (vis.length > 1) {
      inkPts(vis, { color: C.indigo, width: Math.max(1.9, 2.2 * fx()), jitter: 0.2, seed: 3203, alpha: a });
    }

    /* 頂点（x=5, 50㎡） */
    if (vertexA > 0.02) {
      var vx = X(5), vy = Y(50);
      inkPts([[vx, box.yBase], [vx, vy]], {
        color: C.verm, width: 1.1, jitter: 0.15, seed: 3204, alpha: a * vertexA * 0.55, dash: [4, 4]
      });
      inkPts([[box.x0, vy], [vx, vy]], {
        color: C.verm, width: 1.1, jitter: 0.15, seed: 3205, alpha: a * vertexA * 0.55, dash: [4, 4]
      });
      qsDot(vx, vy, Math.max(2.6, 3 * fx()), C.verm, a * vertexA);
      text('50㎡', vx - W * 0.055, vy - H * 0.018, {
        size: fsAxis(), weight: 700, color: C.verm, alpha: a * vertexA, maxWidth: W * 0.16
      });
      text('x = 5m', vx + W * 0.035, box.yBase + H * 0.050, {
        size: fsAxis(), weight: 700, color: C.verm, alpha: a * vertexA, maxWidth: W * 0.16
      });
    }

    /* 体験中の現在値 */
    if (showPoint) {
      var cx = X(pointX), cy = Y(qsFenceArea(pointX));
      var best = Math.abs(pointX - 5) <= 0.25;
      inkPts([[cx, box.yBase], [cx, cy]], {
        color: best ? C.verm : C.ink, width: 1, jitter: 0.15, seed: 3206, alpha: a * 0.5, dash: [4, 4]
      });
      qsDot(cx, cy, Math.max(2.8, 3.2 * fx()), best ? C.verm : C.ink, a);
      pill([best ? '最大！' : '面積 ' + qsFenceArea(pointX).toFixed(1) + '㎡'],
        cx, cy - H * 0.070, {
          size: fsValue(), weight: 700,
          color: best ? C.verm : C.ink, alpha: a,
          bg: 'rgba(247,244,236,.95)', border: best ? 'rgba(217,78,65,.30)' : 'rgba(34,34,34,.18)',
          maxW: W * 0.32
        });
    }
  }

  function qsWrapGlyph(k, cx, cy, s, color, alpha) {
    if (alpha <= 0.01) return;
    var w = Math.max(1.3, s * 0.085);
    var i, u, pts;
    if (k === 0) {
      /* 予測：地面から放物線を描き、落下点に× */
      inkPts([[cx - s * 0.55, cy + s * 0.30], [cx + s * 0.55, cy + s * 0.30]],
        { color: color, width: Math.max(1, w * 0.65), jitter: 0.1, seed: 5101, alpha: alpha * 0.4 });
      pts = [];
      for (i = 0; i <= 18; i++) {
        u = i / 18;
        pts.push([cx - s * 0.45 + u * s * 0.90, cy + s * 0.28 - Math.sin(u * Math.PI) * s * 0.56]);
      }
      inkPts(pts, { color: color, width: w, jitter: 0.15, seed: 5102, alpha: alpha });
      inkPts([[cx + s * 0.40, cy + s * 0.18], [cx + s * 0.52, cy + s * 0.34]],
        { color: C.verm, width: w, jitter: 0.1, seed: 5103, alpha: alpha });
      inkPts([[cx + s * 0.52, cy + s * 0.18], [cx + s * 0.40, cy + s * 0.34]],
        { color: C.verm, width: w, jitter: 0.1, seed: 5104, alpha: alpha });
    } else if (k === 1) {
      /* 一番広い形：山の頂点と水平の接線 */
      pts = [[cx - s * 0.52, cy + s * 0.30], [cx, cy - s * 0.26], [cx + s * 0.52, cy + s * 0.30]];
      inkPts(pts, { color: color, width: w, jitter: 0.15, seed: 5105, alpha: alpha });
      inkPts([[cx - s * 0.26, cy - s * 0.26], [cx + s * 0.26, cy - s * 0.26]],
        { color: C.verm, width: w, jitter: 0.1, seed: 5106, alpha: alpha });
      qsDot(cx, cy - s * 0.26, Math.max(1.8, s * 0.075), C.verm, alpha);
    } else {
      /* 集める：放物線と焦点へ向かう光 */
      pts = [];
      for (i = 0; i <= 16; i++) {
        u = -1 + 2 * i / 16;
        pts.push([cx + u * s * 0.52, cy + s * 0.30 - (u * u) * s * 0.44]);
      }
      inkPts(pts, { color: color, width: w, jitter: 0.15, seed: 5107, alpha: alpha });
      for (i = -1; i <= 1; i++) {
        var rx = cx + i * s * 0.34;
        var ry = cy + s * 0.30 - (i * 0.34) * (i * 0.34) / (0.52 * 0.52) * s * 0.44;
        inkPts([[rx, cy - s * 0.30], [rx, ry], [cx, cy + s * 0.30 - s * 0.44]], {
          color: i === 0 ? C.verm : C.indigo, width: Math.max(1, w * 0.75),
          jitter: 0.1, seed: 5110 + i, alpha: alpha * 0.8
        });
      }
      qsDot(cx, cy + s * 0.30 - s * 0.44, Math.max(1.8, s * 0.075), C.verm, alpha);
    }
  }


  /* ================================================================== */
  /* Scene 1：なぜ 2 倍が「4 倍」になるの？                               */
  /* ================================================================== */
  function qs1Enter(step) {
    qsSetScene(1);
    S.qs1Step = step;
    S.qs1P = 0;
    S.qs1Cars = 0; S.qs1Total = 0;
    S.qs1Bars = 0; S.qs1Ball = 0; S.qs1BallP = 0;
    S.qs1Tri = 0; S.qs1Curve = 0;
  }

  function qs1Tick(step, pIn) {
    var p = clamp(pIn, 0, 1);
    S.qs1Step = step;
    S.qs1P = p;
    if (step === 0) {
      S.qs1Cars = easeOutCubic(qsCue(p, 0.02, 0.62));
      S.qs1Total = qsCue(p, 0.62, 0.92);
    } else if (step === 1) {
      S.qs1Ball = easeOutCubic(qsCue(p, 0.04, 0.86));
      S.qs1Bars = qsCue(p, 0.06, 0.52);
    } else {
      /* 二重のeaseOutCubicをやめ、描画側で p から直接cueを取る */
      S.qs1Tri = p;
      S.qs1Curve = qsCue(p, 0.44, 0.80);
    }
  }

  /* Step 1-1：速さ 30/60/90 km/h で止まる距離が 1/4/9 ブロック */
  function qs1HookDraw(a, p) {
    var narrow = qsNarrow();
    var rows = [
      { sp: '30 km/h', b: 1, dist: '5 m', col: C.indigo, note: '', c0: 0.03 },
      { sp: '60 km/h', b: 4, dist: '20 m', col: C.verm, note: '2倍 → 4倍', c0: 0.22 },
      { sp: '90 km/h', b: 9, dist: '45 m', col: C.verm, note: '3倍 → 9倍', c0: 0.50 }
    ];
    var barX = W * (narrow ? 0.27 : 0.26);
    var barW = W * (narrow ? 0.46 : 0.36);
    var unit = barW / 9;
    var bh = H * (narrow ? 0.042 : 0.050);
    var i, k, row, y, ra, ea, bx;

    pill(['スピードが2倍・3倍になると、止まる距離は？'], W * 0.5, H * 0.075, {
      size: fsTitle(), weight: 700, color: C.ink,
      bg: 'rgba(247,244,236,.95)', border: 'rgba(34,34,34,.22)',
      alpha: a, maxW: W * 0.92
    });

    for (i = 0; i < rows.length; i++) {
      row = rows[i];
      y = H * (narrow ? (0.26 + i * 0.20) : (0.30 + i * 0.175));
      ra = a * easeOutCubic(qsCue(p, row.c0, row.c0 + 0.14));
      if (ra <= 0.02) continue;
      text(row.sp, W * 0.045, y, {
        size: fsValue(), weight: 700, color: row.col, align: 'left',
        alpha: ra, maxWidth: W * (narrow ? 0.22 : 0.20)
      });
      /* 距離ブロック（1 ブロック＝5m） */
      for (k = 0; k < row.b; k++) {
        bx = barX + k * unit;
        ea = a * easeOutCubic(qsCue(p, row.c0 + k * 0.014, row.c0 + 0.05 + k * 0.014));
        if (ea <= 0.02) continue;
        qsFill(bx + unit * 0.08, y - bh / 2, unit * 0.84, bh, row.col, ea * 0.20);
        inkPts([[bx + unit * 0.08, y - bh / 2], [bx + unit * 0.92, y - bh / 2],
          [bx + unit * 0.92, y + bh / 2], [bx + unit * 0.08, y + bh / 2],
          [bx + unit * 0.08, y - bh / 2]], {
            color: row.col, width: 1.3, jitter: 0.12, seed: 1100 + i * 20 + k, alpha: ea * 0.9
          });
      }
      /* 予想 10m を突き抜ける印（2 ブロック目） */
      if (row.b >= 4) {
        var gx = barX + 2 * unit;
        var ga = a * qsCue(p, row.c0 + 0.02, row.c0 + 0.12);
        if (ga > 0.02) {
          inkPts([[gx, y - bh * 0.95], [gx, y + bh * 0.95]], {
            color: C.light, width: 1.1, jitter: 0.1, seed: 1160 + i, alpha: ga * 0.8, dash: [3, 3]
          });
          text('予想 10m？', gx + W * 0.006, y - bh * 1.5, {
            size: fsAxis(), weight: 600, color: C.light, align: 'left',
            alpha: ga * 0.9, maxWidth: W * 0.16
          });
        }
      }
      text(row.dist, barX + row.b * unit + W * 0.014, y, {
        size: fsValue(), weight: 700, color: row.col, align: 'left',
        alpha: ra, maxWidth: W * 0.14
      });
      if (row.note) {
        pill([row.note], W * (narrow ? 0.55 : 0.85), y + (narrow ? H * 0.052 : 0), {
          size: fsNote(), weight: 700, color: C.verm,
          alpha: a * qsCue(p, row.c0 + 0.06, row.c0 + 0.20),
          bg: 'rgba(247,244,236,.96)', border: 'rgba(217,78,65,.30)',
          maxW: W * (narrow ? 0.40 : 0.22)
        });
      }
    }

    text('ブロック1個＝5m。2倍で4ブロック、3倍で9ブロック', W * 0.5, H * 0.905, {
      size: fsNote(), weight: 600, color: C.ink, alpha: a * qsCue(p, 0.55, 0.80),
      maxWidth: W * 0.92
    });
  }

  /* Step 1-2：落ちる距離 1・4・9 と放物線 */
  function qs1FallDraw(a, p) {
    var narrow = qsNarrow();
    /* 目盛り（1秒・2秒…）と下部注記の間隔を確保するため地面を上げる */
    var ground = H * (narrow ? 0.79 : 0.805);
    var yRel = H * 0.22;
    var x0 = W * (narrow ? 0.18 : 0.16);
    var x1 = W * (narrow ? 0.90 : 0.84);
    var i, u, t, bx, by, cue, pts = [];
    var drops = [1, 4, 9];

    pill(['落ちる距離は 1・4・9 ― 時間の二乗で増える'], W * 0.5, H * 0.075, {
      size: fsTitle(), weight: 700, color: C.ink,
      bg: 'rgba(247,244,236,.95)', border: 'rgba(34,34,34,.22)',
      alpha: a, maxW: W * 0.92
    });

    inkPts([[x0 - W * 0.02, ground], [x1 + W * 0.03, ground]],
      { color: C.light, width: 1.2, jitter: 0.2, seed: 1201, alpha: a * 0.6 });

    /* ボールの軌道（横は一定・縦は二乗） */
    for (i = 0; i <= 48; i++) {
      u = i / 48;
      pts.push([lerp(x0, x1, u), yRel + (u * u) * (ground - yRel)]);
    }
    var vis = partial(pts, S.qs1Ball || 0);
    if (vis.length > 1) {
      inkPts(vis, { color: C.ink, width: Math.max(2, 2.4 * fx()), jitter: 0.24, seed: 1202, alpha: a });
    }
    if (vis.length > 1) {
      qsDot(vis[vis.length - 1][0], vis[vis.length - 1][1], Math.max(2.6, 3 * fx()), C.verm, a);
    }

    /* 1秒・2秒・3秒のコマ送り残像と落下バー */
    for (t = 1; t <= 3; t++) {
      cue = qsCue(S.qs1Ball || 0, t / 4.2, t / 3.4);
      if (cue <= 0.02) continue;
      bx = x0 + (x1 - x0) * t / 3;
      by = yRel + (drops[t - 1] / 9) * (ground - yRel);
      /* 横は等間隔であることのガイド */
      inkPts([[x0, yRel], [bx, yRel]], {
        color: C.light, width: 1, jitter: 0.1, seed: 1210 + t, alpha: a * cue * 0.55, dash: [4, 4]
      });
      /* 落下バー */
      inkPts([[bx, yRel], [bx, yRel + (by - yRel) * easeOutCubic(cue)]], {
        color: t === 3 ? C.verm : C.indigo, width: Math.max(1.6, 2.1 * fx()),
        jitter: 0.14, seed: 1220 + t, alpha: a * cue * 0.85
      });
      if (cue > 0.35) {
        qsDot(bx, by, Math.max(2.4, 2.8 * fx()), t === 3 ? C.verm : C.indigo, a * cue);
        text('落ち ' + drops[t - 1] + 'm', bx - W * 0.012, yRel + (by - yRel) / 2, {
          size: fsAxis(), weight: 700, color: t === 3 ? C.verm : C.indigo, align: 'right',
          alpha: a * cue, maxWidth: W * 0.16
        });
      }
      text(t + '秒', bx, ground + H * 0.042, {
        size: fsAxis(), weight: 700, color: C.ink, alpha: a * cue, maxWidth: W * 0.14
      });
    }

    /* 横は等間隔・縦は二乗の注記（S2の発話に合わせ前倒し。目盛りの下に十分な間隔を置く） */
    text('横は同じペース、縦はどんどん加速', W * 0.5, H * 0.893, {
      size: fsNote(), weight: 600, color: C.ink, alpha: a * qsCue(p, 0.18, 0.36), maxWidth: W * 0.92
    });
    /* 二乗の結論ピルはS3の二乗言及に合わせる */
    pill(['落ちる距離 ＝ 時間 × 時間（二乗）'], W * 0.5, H * 0.955, {
      size: fsValue(), weight: 700, color: C.verm,
      alpha: a * qsCue(p, 0.44, 0.62),
      bg: 'rgba(247,244,236,.96)', border: 'rgba(217,78,65,.30)', maxW: W * 0.86
    });
  }

  /* Step 1-3：底辺も高さも n 倍 → 面積は n² 倍（三角形＋右上がりカーブ） */
  function qs1BrakeDraw(a, p) {
    var narrow = qsNarrow();
    var yBase = H * (narrow ? 0.50 : 0.80);
    var bu = W * (narrow ? 0.032 : 0.034);
    var hu = H * (narrow ? 0.045 : 0.074);
    var xs = narrow ? [0.06, 0.22, 0.40] : [0.05, 0.17, 0.31];
    var n, i, r, c, x, w, h, ta;
    /* 右のグラフ領域 */
    var gx0 = W * (narrow ? 0.14 : 0.56);
    var gx1 = W * (narrow ? 0.94 : 0.94);
    var gyB = H * (narrow ? 0.88 : 0.80);
    var gyT = H * (narrow ? 0.62 : 0.30);
    var vMax = 100, dMax = 56;

    function GX(v) { return gx0 + (v / vMax) * (gx1 - gx0); }
    function GY(d) { return gyB - clamp(d / dMax, 0, 1) * (gyB - gyT); }

    pill(['止まる距離は「時間×速さ」の面積で決まる'], W * 0.5, H * 0.075, {
      size: fsTitle(), weight: 700, color: C.ink,
      bg: 'rgba(247,244,236,.95)', border: 'rgba(34,34,34,.22)',
      alpha: a, maxW: W * 0.92
    });

    for (n = 1; n <= 3; n++) {
      /* 三角形は語り順に段階出現：基準×1＝前半、×2・距離4倍＝S5、×3・距離9倍＝S6 */
      ta = a * qsCue(p, [0.08, 0.44, 0.56][n - 1], [0.26, 0.56, 0.70][n - 1]);
      if (ta <= 0.02) continue;
      x = W * xs[n - 1];
      w = n * bu;
      h = n * hu;
      /* 三角形の内側だけにクリップしてタイルと塗りを描く（外側は塗らない） */
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(x, yBase);
      ctx.lineTo(x + w, yBase);
      ctx.lineTo(x + w, yBase - h);
      ctx.closePath();
      ctx.clip();
      /* n×n のタイル */
      for (r = 0; r < n; r++) {
        for (c = 0; c < n; c++) {
          qsFill(x + c * w / n, yBase - (r + 1) * h / n, w / n, h / n,
            n === 3 ? C.verm : C.indigo, ta * 0.05);
        }
      }
      qsFill(x, yBase - h, w, h, n === 3 ? C.verm : C.indigo, ta * 0.10);
      ctx.restore();
      /* 三角形（面積＝距離）の枠線 */
      inkPts([[x, yBase], [x + w, yBase], [x + w, yBase - h], [x, yBase]], {
        color: n === 3 ? C.verm : C.indigo, width: Math.max(1.4, 1.7 * fx()),
        jitter: 0.15, seed: 1300 + n, alpha: ta
      });
      text('×' + n, x + w / 2, yBase + H * 0.032, {
        size: fsAxis(), weight: 700, color: C.ink, alpha: ta, maxWidth: W * (narrow ? 0.10 : 0.16)
      });
      text('距離 ' + (n * n) + '倍', x + w / 2, yBase + H * (narrow ? 0.062 : 0.068), {
        size: fsNote(), weight: 700, color: n === 3 ? C.verm : C.ink, alpha: ta, maxWidth: W * (narrow ? 0.20 : 0.18)
      });
    }

    /* 右：速さ vs 止まる距離 */
    qsAxisH(gx0, gx1, gyB, a, 1401);
    qsAxisV(gx0, gyT, gyB, a, 1402);
    text('速さ（km/h）', (gx0 + gx1) / 2, gyB + H * 0.048, {
      size: fsAxis(), weight: 600, color: C.light, alpha: a, maxWidth: W * 0.34
    });
    text('止まる距離', gx0 - W * 0.006, gyT + H * 0.010, {
      size: fsAxis(), weight: 600, color: C.light, alpha: a, maxWidth: W * 0.30
    });

    /* 右カーブはS5後半から描き始め、目盛りラベルはS6の距離言及に合わせる */
    var cv = qsCue(p, 0.44, 0.80);
    if (cv > 0.02) {
      var cp = [], k, uu;
      for (k = 0; k <= 48; k++) {
        uu = k / 48 * cv;
        var vv = uu * vMax; cp.push([GX(vv), GY(vv * vv / 180)]);
      }
      if (cp.length > 1) {
        inkPts(cp, { color: C.indigo, width: Math.max(1.9, 2.2 * fx()), jitter: 0.2, seed: 1403, alpha: a });
      }
    }
    var marks = [[30, 5], [60, 20], [90, 45]];
    for (i = 0; i < marks.length; i++) {
      var ma = a * qsCue(p, 0.58 + i * 0.08, 0.66 + i * 0.08);
      if (ma <= 0.02) continue;
      var mx = GX(marks[i][0]), my = GY(marks[i][1]);
      qsDot(mx, my, Math.max(2.2, 2.6 * fx()), C.verm, ma);
      text(marks[i][0] + 'km→' + marks[i][1] + 'm', mx + (i === 2 ? -W * 0.02 : W * 0.055),
        my - H * 0.026, {
          size: fsAxis(), weight: 700, color: C.verm,
          align: i === 2 ? 'right' : 'left', alpha: ma, maxWidth: W * 0.24
        });
    }

    text('時間も速さも2倍 → 面積（距離）は 2×2＝4倍', W * 0.5, H * (narrow ? 0.963 : 0.935), {
      size: fsNote(), weight: 600, color: C.ink, alpha: a * qsCue(p, 0.48, 0.64), maxWidth: W * 0.92
    });
  }

  function qs1Draw(a) {
    var step = S.qs1Step | 0;
    if (step === 0) qs1HookDraw(a, S.qs1P || 0);
    else if (step === 1) qs1FallDraw(a, S.qs1P || 0);
    else qs1BrakeDraw(a, S.qs1P || 0);
  }


  /* ================================================================== */
  /* Scene 2：「いちばん得する場所」を山のてっぺんで探す                  */
  /* ================================================================== */
  function qs2Enter(step) {
    qsSetScene(2);
    S.qs2Step = step;
    S.qs2P = 0;
    S.qs2Rows = 0; S.qs2Curve = 0; S.qs2Vtx = 0;
    S.qs2Cards = 0; S.qs2PriceCurve = 0;
    if (step === 2) S.qsFx = 2;
  }

  function qs2Tick(step, pIn) {
    var p = clamp(pIn, 0, 1);
    S.qs2Step = step;
    S.qs2P = p;
    if (step === 0) {
      /* 数値行の出現は描画側で p から直接cueを取る（行ごとの段階表示） */
      S.qs2Rows = p;
    } else if (step === 1) {
      /* カーブはS3、頂点はS5の発話に合わせる */
      S.qs2Curve = qsCue(p, 0.24, 0.56);
      S.qs2Vtx = qsCue(p, 0.56, 0.74);
    } else if (step === 2) {
      /* 体験中はスライダー値が主役。ここでは変化なし */
    } else {
      /* カードとカーブは描画側で p から直接cueを取る */
      S.qs2Cards = p;
      S.qs2PriceCurve = qsCue(p, 0.54, 0.72);
    }
  }

  /* Step 2-1：20m のフェンスで 32 → 50 → 32（花壇図は現行版を流用） */
  function qs2FenceDraw(a, p) {
    var narrow = qsNarrow();
    var rows = [[2, 16, 32], [5, 10, 50], [8, 4, 32]];
    var i, cue, hl, cy;

    pill(['20mのフェンスで、壁ぎわに長方形の花壇をつくる'], W * 0.5, H * 0.075, {
      size: fsTitle(), weight: 700, color: C.ink,
      bg: 'rgba(247,244,236,.95)', border: 'rgba(34,34,34,.22)',
      alpha: a, maxW: W * 0.92
    });

    if (narrow) {
      /* 上：花壇の平面図（縦5m のベスト） */
      qsPanel(W * 0.06, H * 0.135, W * 0.88, H * 0.275, a, true);
      qsFencePlot(5, W * 0.14, H * 0.175, W * 0.72, H * 0.195, a, true, true, false,
        easeOutCubic(qsCue(p, 0.02, 0.30)));
      /* 下：数値表 */
      var hy = H * 0.455;
      text('縦', W * 0.24, hy, { size: fsAxis(), weight: 700, color: C.light, alpha: a, maxWidth: W * 0.16 });
      text('横', W * 0.46, hy, { size: fsAxis(), weight: 700, color: C.light, alpha: a, maxWidth: W * 0.16 });
      text('面積', W * 0.72, hy, { size: fsAxis(), weight: 700, color: C.light, alpha: a, maxWidth: W * 0.20 });
      for (i = 0; i < 3; i++) {
        /* 数値行はS4→S5→S6の発話順に段階表示する */
        cue = qsCue(p, [0.45, 0.60, 0.74][i], [0.56, 0.71, 0.86][i]);
        if (cue <= 0.02) continue;
        hl = (rows[i][0] === 5);
        cy = H * (0.520 + i * 0.085);
        inkPts([[W * 0.10, cy + H * 0.030], [W * 0.90, cy + H * 0.030]], {
          color: C.light, width: 1, jitter: 0.1, seed: 2500 + i, alpha: a * cue * 0.35, dash: [3, 4]
        });
        text(rows[i][0] + 'm', W * 0.24, cy, {
          size: fsValue(), weight: 700, color: hl ? C.verm : C.ink, alpha: a * cue, maxWidth: W * 0.16
        });
        text(rows[i][1] + 'm', W * 0.46, cy, {
          size: fsValue(), weight: 700, color: hl ? C.verm : C.ink, alpha: a * cue, maxWidth: W * 0.16
        });
        text(rows[i][2] + '㎡' + (hl ? ' ★' : ''), W * 0.72, cy, {
          size: fsValue(), weight: 700, color: hl ? C.verm : C.ink, alpha: a * cue, maxWidth: W * 0.22
        });
      }
      text('縦をのばすと横は減る → 途中でふくらんで、また縮む', W * 0.5, H * 0.905, {
        size: fsNote(), weight: 600, color: C.ink,
        alpha: a * qsCue(p, 0.55, 0.80), maxWidth: W * 0.92
      });
      return;
    }

    /* 広い画面：左に花壇、右に数値表 */
    qsPanel(W * 0.04, H * 0.145, W * 0.42, H * 0.50, a, true);
    qsFencePlot(5, W * 0.09, H * 0.205, W * 0.32, H * 0.375, a, true, true, false,
      easeOutCubic(qsCue(p, 0.02, 0.30)));

    qsPanel(W * 0.50, H * 0.155, W * 0.46, H * 0.47, a, false);
    text('縦', W * 0.575, H * 0.235, { size: fsNote(), weight: 700, color: C.light, alpha: a, maxWidth: W * 0.10 });
    text('横', W * 0.705, H * 0.235, { size: fsNote(), weight: 700, color: C.light, alpha: a, maxWidth: W * 0.10 });
    text('面積', W * 0.845, H * 0.235, { size: fsNote(), weight: 700, color: C.light, alpha: a, maxWidth: W * 0.14 });

    for (i = 0; i < 3; i++) {
      /* 数値行はS4→S5→S6の発話順に段階表示する */
      cue = qsCue(p, [0.45, 0.60, 0.74][i], [0.56, 0.71, 0.86][i]);
      if (cue <= 0.02) continue;
      hl = (rows[i][0] === 5);
      cy = H * (0.335 + i * 0.095);
      inkPts([[W * 0.535, cy + H * 0.036], [W * 0.925, cy + H * 0.036]], {
        color: C.light, width: 1, jitter: 0.1, seed: 2500 + i, alpha: a * cue * 0.30, dash: [3, 4]
      });
      text(rows[i][0] + 'm', W * 0.575, cy, {
        size: fsValue(), weight: 700, color: hl ? C.verm : C.ink, alpha: a * cue, maxWidth: W * 0.10
      });
      text(rows[i][1] + 'm', W * 0.705, cy, {
        size: fsValue(), weight: 700, color: hl ? C.verm : C.ink, alpha: a * cue, maxWidth: W * 0.10
      });
      text(rows[i][2] + '㎡', W * 0.845, cy, {
        size: fsValue(), weight: 700, color: hl ? C.verm : C.ink, alpha: a * cue, maxWidth: W * 0.14
      });
      if (hl) {
        text('★ ちょうどいい！', W * 0.845, cy + H * 0.038, {
          size: fsAxis(), weight: 700, color: C.verm, alpha: a * cue, maxWidth: W * 0.18
        });
      }
    }

    /* トレードオフの矢印 */
    var trA = a * qsCue(p, 0.55, 0.78);
    if (trA > 0.02) {
      lineWithArrow(W * 0.475, H * 0.30, W * 0.475, H * 0.62, C.verm, 1.3, trA * 0.8);
      text('縦をのばす', W * 0.468, H * 0.66, {
        size: fsAxis(), weight: 700, color: C.verm, alpha: trA, maxWidth: W * 0.16
      });
    }
  }

  /* Step 2-2：面積のグラフは上にふくらむ山、頂点が答え */
  function qs2PeakDraw(a, p) {
    var narrow = qsNarrow();
    var box = narrow
      ? { x0: W * 0.16, x1: W * 0.92, yBase: H * 0.60, yTop: H * 0.29 }
      : { x0: W * 0.10, x1: W * 0.54, yBase: H * 0.78, yTop: H * 0.27 };

    function PX(v) { return box.x0 + (v / 10) * (box.x1 - box.x0); }
    function PY(v) { return box.yBase - clamp(v / 55, 0, 1) * (box.yBase - box.yTop); }

    pill(['縦の長さと面積のグラフは、上にふくらむ山'], W * 0.5, H * 0.075, {
      size: fsTitle(), weight: 700, color: C.ink,
      bg: 'rgba(247,244,236,.95)', border: 'rgba(34,34,34,.22)',
      alpha: a, maxW: W * 0.92
    });

    qsFenceGraph(a, box, 0, 10, S.qs2Curve || 0, S.qs2Vtx || 0, 5, false, narrow);

    /* 頂点の旗 */
    if ((S.qs2Vtx || 0) > 0.30) {
      var vx = PX(5), vy = PY(50);
      pill(['★ てっぺん（最大 50㎡）'], vx, vy - H * 0.075, {
        size: fsValue(), weight: 700, color: QS_GOLD,
        alpha: a * S.qs2Vtx,
        bg: 'rgba(247,244,236,.96)', border: 'rgba(184,134,11,.40)',
        maxW: W * (narrow ? 0.56 : 0.30)
      });
    }

    /* 式（面積＝縦×(20−2×縦) の「縦×縦」が二乗）。S2の二乗言及に合わせ前倒しする */
    var ea = a * qsCue(p, 0.10, 0.24);
    if (ea > 0.02) {
      var ex = narrow ? W * 0.5 : W * 0.775;
      var ey = narrow ? H * 0.695 : H * 0.34;
      text('面積 ＝ 縦 ×（20 − 2×縦）', ex, ey, {
        size: fsValue(), weight: 700, color: C.ink, alpha: ea, maxWidth: W * (narrow ? 0.88 : 0.40)
      });
      text('＝ 20×縦 − 2×縦²', ex, ey + H * (narrow ? 0.055 : 0.075), {
        size: fsValue(), weight: 700, color: C.ink, alpha: ea, maxWidth: W * (narrow ? 0.80 : 0.38)
      });
      pill(['この「縦×縦」が二乗！'], ex, ey + H * (narrow ? 0.120 : 0.165), {
        size: fsNote(), weight: 700, color: C.verm,
        alpha: ea * qsCue(p, 0.13, 0.24),
        bg: 'rgba(247,244,236,.96)', border: 'rgba(217,78,65,.30)',
        maxW: W * (narrow ? 0.62 : 0.34)
      });
    }

    text('全部試さなくても、てっぺんを見れば答えがわかる', W * 0.5, H * 0.925, {
      size: fsNote(), weight: 600, color: C.ink, alpha: a * qsCue(p, 0.56, 0.74), maxWidth: W * 0.92
    });
  }

  /* Step 2-3：体験①（縦を動かして最大 50㎡ を探す） */
  function qs2PlayDraw(a) {
    var narrow = qsNarrow();
    var x = clamp(S.qsFx == null ? 2 : S.qsFx, 1, 9);
    var area = qsFenceArea(x);
    var best = Math.abs(x - 5) <= 0.25;
    var accent = best ? C.verm : C.ink;

    pill(['縦の長さを動かして、山のてっぺんを探そう'], W * 0.5, H * 0.075, {
      size: fsTitle(), weight: 700, color: C.ink,
      bg: 'rgba(247,244,236,.95)', border: 'rgba(34,34,34,.22)',
      alpha: a, maxW: W * 0.92
    });

    if (narrow) {
      qsPanel(W * 0.08, H * 0.140, W * 0.84, H * 0.275, a, false);
      qsFencePlot(x, W * 0.16, H * 0.180, W * 0.68, H * 0.195, a, best, false, true, 1);
      text('縦 ' + x.toFixed(1) + 'm ／ 横 ' + (20 - 2 * x).toFixed(1) + 'm ／ 面積 ' + area.toFixed(1) + '㎡',
        W * 0.5, H * 0.448, {
          size: fsNote(), weight: 700, color: accent, alpha: a, maxWidth: W * 0.90
        });
      var boxN = { x0: W * 0.19, x1: W * 0.93, yBase: H * 0.83, yTop: H * 0.55 };
      qsFenceGraph(a, boxN, 1, 9, 1, 1, x, true, true);
    } else {
      /* 左：山型グラフ、右：花壇の平面図（台本の指定どおり） */
      qsPanel(W * 0.04, H * 0.165, W * 0.42, H * 0.61, a, false);
      var boxW = { x0: W * 0.10, x1: W * 0.42, yBase: H * 0.665, yTop: H * 0.245 };
      qsFenceGraph(a, boxW, 1, 9, 1, 1, x, true, false);

      qsPanel(W * 0.50, H * 0.165, W * 0.46, H * 0.61, a, false);
      qsFencePlot(x, W * 0.56, H * 0.215, W * 0.34, H * 0.315, a, best, false, false, 1);
      text('縦 ' + x.toFixed(1) + 'm × 横 ' + (20 - 2 * x).toFixed(1) + 'm', W * 0.73, H * 0.595, {
        size: fsValue(), weight: 700, color: accent, alpha: a, maxWidth: W * 0.40
      });
      text('＝ 面積 ' + area.toFixed(1) + '㎡' + (best ? '（最大！）' : ''), W * 0.73, H * 0.655, {
        size: fsValue(), weight: 700, color: accent, alpha: a, maxWidth: W * 0.40
      });
    }

    if (best) {
      pill(['★ 最大 50 ㎡！'], narrow ? W * 0.5 : W * 0.73, narrow ? H * 0.500 : H * 0.725, {
        size: fsValue(), weight: 700, color: C.verm,
        alpha: a,
        bg: 'rgba(247,244,236,.96)', border: 'rgba(217,78,65,.36)', maxW: W * 0.60
      });
    }
  }

  /* Step 2-4：値段×個数も山型カーブ（レモネード屋台） */
  function qs2PriceDraw(a, p) {
    var narrow = qsNarrow();
    var cards = [
      { pr: '100円', note: 'たくさん売れるけど、儲けは小さい', hl: false },
      { pr: '300円', note: '★ 売上ピーク！', hl: true },
      { pr: '500円', note: '高すぎて、ほとんど売れない', hl: false }
    ];
    var i, cue, cy, cx, cw, chh, x0, x1, yB, yT;

    function PROFIT(pr) {
      var u = (pr - 300) / 150;
      return Math.max(0, 100 - u * u * 25);
    }
    x0 = W * (narrow ? 0.16 : 0.55);
    x1 = W * (narrow ? 0.94 : 0.94);
    yB = H * (narrow ? 0.90 : 0.78);
    yT = H * (narrow ? 0.66 : 0.34);

    function PX(pr) { return x0 + (pr / 600) * (x1 - x0); }
    function PY(v) { return yB - clamp(v / 105, 0, 1) * (yB - yT); }

    pill(['お店の「いちばん儲かる値段」も同じ山型カーブ'], W * 0.5, H * 0.075, {
      size: fsTitle(), weight: 700, color: C.ink,
      bg: 'rgba(247,244,236,.95)', border: 'rgba(34,34,34,.22)',
      alpha: a, maxW: W * 0.92
    });

    /* 値段カード：配置は左100円／中300円／右500円のまま、出現だけ語り順にする */
    /* 右500円・売れない→左100円・儲け小→中300円★売上ピーク */
    for (i = 0; i < cards.length; i++) {
      cue = a * qsCue(p, [0.39, 0.72, 0.19][i], [0.52, 0.86, 0.32][i]);
      if (cue <= 0.02) continue;
      if (narrow) {
        cx = W * 0.5; cw = W * 0.86; chh = H * 0.085;
        cy = H * (0.190 + i * 0.100);
      } else {
        cw = W * 0.44; chh = H * 0.105;
        cx = W * 0.26; cy = H * (0.255 + i * 0.145);
      }
      qsPanel(cx - cw / 2, cy - chh / 2, cw, chh, cue, cards[i].hl);
      text(cards[i].pr + '　' + cards[i].note, cx, cy, {
        size: narrow ? fsAxis() : fsValue(), weight: 700,
        color: cards[i].hl ? C.verm : C.ink, alpha: cue, maxWidth: cw * 0.92
      });
    }

    /* 値段 vs 利益 の山型カーブ（S4の山型言及に合わせる） */
    var ca = qsCue(p, 0.54, 0.72);
    if (ca > 0.02) {
      qsAxisH(x0, x1, yB, a, 2601);
      qsAxisV(x0, yT, yB, a, 2602);
      text('値段（円）', (x0 + x1) / 2, yB + H * 0.042, {
        size: fsAxis(), weight: 600, color: C.light, alpha: a, maxWidth: W * 0.30
      });
      text('利益', x0 - W * 0.008, yT + H * 0.008, {
        size: fsAxis(), weight: 600, color: C.light, alpha: a, maxWidth: W * 0.16
      });
      var cp = [], k, pr;
      for (k = 0; k <= 60; k++) {
        pr = (k / 60) * ca * 600;
        cp.push([PX(pr), PY(PROFIT(pr))]);
      }
      if (cp.length > 1) {
        inkPts(cp, { color: C.indigo, width: Math.max(1.9, 2.2 * fx()), jitter: 0.2, seed: 2603, alpha: a });
      }
      /* ピークのコイン（S5のピークの値段に合わせる） */
      if (p > 0.72) {
        var mx = PX(300), my = PY(100);
        var coin = a * qsCue(p, 0.72, 0.86);
        ctx.save();
        ctx.globalAlpha = coin;
        ctx.strokeStyle = QS_GOLD;
        ctx.lineWidth = Math.max(1.4, 1.7 * fx());
        ctx.beginPath();
        ctx.arc(mx, my - H * 0.012, Math.max(8, 11 * fx()), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        text('¥', mx, my - H * 0.012, {
          size: Math.max(11, 12.5 * fx()), weight: 700, color: QS_GOLD, alpha: coin, maxWidth: 24
        });
        text('★ 利益ピーク', mx, my - H * 0.048, {
          size: fsAxis(), weight: 700, color: QS_GOLD, alpha: coin, maxWidth: W * 0.24
        });
        inkPts([[mx, yB], [mx, my]], {
          color: QS_GOLD, width: 1, jitter: 0.1, seed: 2604, alpha: coin * 0.5, dash: [4, 4]
        });
      }
    }

    text('「値段 × 売れる個数」も、山のてっぺんを探す問題', W * 0.5, H * (narrow ? 0.972 : 0.945), {
      size: fsNote(), weight: 600, color: C.ink,
      alpha: a * qsCue(p, 0.54, 0.72), maxWidth: W * 0.92
    });
  }

  function qs2Draw(a) {
    var step = S.qs2Step | 0;
    if (step === 0) qs2FenceDraw(a, S.qs2P || 0);
    else if (step === 1) qs2PeakDraw(a, S.qs2P || 0);
    else if (step === 2) qs2PlayDraw(a);
    else qs2PriceDraw(a, S.qs2P || 0);
  }


  /* ================================================================== */
  /* Scene 3：バラバラのデータに「ベストな予測線」を引く                  */
  /* ================================================================== */
  /* 散布図の点（正規化座標。x は気温、y はアイスの売上） */
  var QSF_PTS = [
    [0.10, 0.06], [0.28, 0.40], [0.44, 0.22], [0.62, 0.62], [0.80, 0.56]
  ];
  var QSF_XM = 0.448;          /* x の平均 */
  var QSF_YM = 0.372;          /* y の平均 */
  var QSF_K_BEST = 0.7065;     /* 最小二乗の傾き */
  var QSF_K_OUT = 0.9438;      /* 外れ値を1点混ぜたときの傾き */
  var QSF_B_OUT = -0.0189;

  /* Step 3-1 の表示ズレ（平均線まわりで合計ゼロ：−3 ＋1 −2 ＋2 ＋2 ＝ 0） */
  var QS3_RES = [-3, 1, -2, 2, 2];

  /* 傾き k の直線（最小二乗の切片 b も k に合わせて動かす） */
  function qsFitB(k) { return QSF_YM - k * QSF_XM; }

  /* 直線 y = b + k*u を [0,1]×[0,1] 枠に厳密クリッピング（交差なしは null） */
  function qsClipLine(k, b) {
    var lo, hi;
    if (k === 0) {
      if (b < 0 || b > 1) return null;
      return [0, b, 1, b];
    }
    lo = Math.max(Math.min((0 - b) / k, (1 - b) / k), 0);
    hi = Math.min(Math.max((0 - b) / k, (1 - b) / k), 1);
    if (hi < lo) return null;
    return [lo, b + k * lo, hi, b + k * hi];
  }

  /* 間違いスコア＝ズレの二乗の合計（見やすいよう ×100） */
  function qsFitScore(k) {
    var b = qsFitB(k), s = 0, i, d;
    for (i = 0; i < QSF_PTS.length; i++) {
      d = QSF_PTS[i][1] - (b + k * QSF_PTS[i][0]);
      s += d * d;
    }
    return s * 100;
  }

  /* 谷型カーブの最小・最大スコア */
  function qsFitRange() {
    var lo = qsFitScore(QSF_K_BEST), hi = lo, k;
    for (k = 0; k <= 2.0001; k += 0.05) {
      var v = qsFitScore(k);
      if (v < lo) lo = v;
      if (v > hi) hi = v;
    }
    return { lo: lo, hi: hi };
  }

  function qs3Enter(step) {
    qsSetScene(3);
    S.qs3Step = step;
    S.qs3P = 0;
    S.qs3Arrows = 0; S.qs3Squares = 0; S.qs3SqCurve = 0;
    S.qs3Out = 0; S.qs3OutSq = 0;
    if (step === 2) S.qsFitK = 0.2;
  }

  function qs3Tick(step, pIn) {
    var p = clamp(pIn, 0, 1);
    S.qs3Step = step;
    S.qs3P = p;
    if (step === 0) {
      /* 矢印・合計・2乗予告は描画側で p から直接cueを取る */
      S.qs3Arrows = qsCue(p, 0.56, 0.70);
    } else if (step === 1) {
      /* 二重のeaseOutCubicをやめ、描画側のcueと進捗を p に直結させる */
      S.qs3Squares = qsCue(p, 0.05, 0.50);
      S.qs3SqCurve = qsCue(p, 0.48, 0.86);
    } else if (step === 2) {
      /* 体験中 */
    } else {
      S.qs3Out = easeOutCubic(qsCue(p, 0.10, 0.62));
      S.qs3OutSq = easeOutCubic(qsCue(p, 0.34, 0.80));
    }
  }

  /* 散布図の枠（広い画面は左、狭い画面は上） */
  function qs3Box(narrow) {
    return narrow
      ? { x0: W * 0.16, x1: W * 0.92, y0: H * 0.165, y1: H * 0.470 }
      : { x0: W * 0.09, x1: W * 0.50, y0: H * 0.215, y1: H * 0.760 };
  }

  function qs3Map(v, box) {
    return {
      x: function (u) { return box.x0 + u * (box.x1 - box.x0); },
      y: function (u) { return box.y1 - u * (box.y1 - box.y0); }
    };
  }

  /* Step 3-1：ズレをそのまま足すと打ち消し合って 0 */
  function qs3DataDraw(a, p) {
    var narrow = qsNarrow();
    var box = qs3Box(narrow);
    var M = qs3Map(0, box);
    var i;

    function SX(u) { return M.x(u); }
    function SY(u) { return M.y(u); }

    pill(['ばらついた点に、1本の予測線を引きたい'], W * 0.5, H * 0.075, {
      size: fsTitle(), weight: 700, color: C.ink,
      bg: 'rgba(247,244,236,.95)', border: 'rgba(34,34,34,.22)',
      alpha: a, maxW: W * 0.92
    });

    qsAxisH(box.x0, box.x1, box.y1, a, 4401);
    qsAxisV(box.x0, box.y0, box.y1, a, 4402);
    text('気温', (box.x0 + box.x1) / 2, box.y1 + H * 0.042, {
      size: fsAxis(), weight: 600, color: C.light, alpha: a, maxWidth: W * 0.30
    });
    text('アイスの売上', box.x0 + W * 0.004, box.y0 - H * 0.032, {
      size: fsAxis(), weight: 600, color: C.light, align: 'left', alpha: a,
      maxWidth: narrow ? W * 0.50 : W * 0.34
    });

    /* 点（Step 3-2 以降と同じ QSF_PTS を使う） */
    for (i = 0; i < QSF_PTS.length; i++) {
      var pa = a * qsCue(p, 0.04 + i * 0.05, 0.16 + i * 0.05);
      if (pa <= 0.02) continue;
      qsDot(SX(QSF_PTS[i][0]), SY(QSF_PTS[i][1]), Math.max(2.4, 2.8 * fx()), C.indigo, pa);
    }

    /* わざと外した横一直線（高さは平均 QSF_YM）。予測線はS4に合わせる */
    var lineA = a * qsCue(p, 0.44, 0.56);
    if (lineA > 0.02) {
      inkPts([[box.x0 + 2, SY(QSF_YM)], [box.x1 - 2, SY(QSF_YM)]], {
        color: C.ink, width: Math.max(1.8, 2.1 * fx()), jitter: 0.18, seed: 4410, alpha: lineA
      });
      text('予測線', box.x1 - W * 0.03, SY(QSF_YM) - H * 0.030, {
        size: fsNote(), weight: 700, color: C.ink, alpha: lineA, maxWidth: W * 0.20
      });
    }

    /* 上下のズレ矢印（S5に合わせ、pから直接段階表示する） */
    for (i = 0; i < QSF_PTS.length; i++) {
      var rr = qsCue(p, 0.56 + i * 0.025, 0.63 + i * 0.025);
      if (rr <= 0.02) continue;
      var vx = SX(QSF_PTS[i][0]);
      var yl = SY(QSF_YM);
      var yp = SY(QSF_PTS[i][1]);
      var up = QSF_PTS[i][1] > QSF_YM;
      var col = up ? C.verm : C.indigo;
      /* 横線に近い点（2点目）はラベルを少し上へ逃がして潰れを防ぐ */
      var ly2 = (yl + yp) / 2;
      if (Math.abs(yp - yl) < H * 0.045) ly2 -= H * 0.026;
      lineWithArrow(vx, yl, vx, up ? yp + 2 : yp - 2, col, 1.3, a * rr * 0.9);
      text((up ? '＋' : '−') + Math.abs(QS3_RES[i]), vx + W * 0.022,
        ly2, {
          size: fsAxis(), weight: 700, color: col, align: 'left',
          alpha: a * rr, maxWidth: W * 0.12
        });
    }

    /* 合計ゼロの説明 */
    var ne = narrow ? W * 0.5 : W * 0.76;
    var ny = narrow ? H * 0.540 : H * 0.300;
    var dy = narrow ? H * 0.060 : H * 0.080;
    var nA = a * qsCue(p, 0.72, 0.85);
    if (nA > 0.02) {
      text('ズレをそのまま足すと', ne, ny, {
        size: fsNote(), weight: 600, color: C.ink, alpha: nA, maxWidth: W * 0.44
      });
      text('−3 ＋1 −2 ＋2 ＋2 ＝ 0', ne, ny + dy, {
        size: fsValue(), weight: 700, color: C.ink, alpha: nA, maxWidth: W * 0.44
      });
      inkPts([[ne - W * 0.17, ny + dy], [ne + W * 0.17, ny + dy]], {
        color: C.verm, width: 1.8, jitter: 0.1, seed: 4420, alpha: nA * 0.9
      });
      text('＋と−が打ち消し合って、ダメな線でも0点', ne, ny + dy * 1.9, {
        size: fsNote(), weight: 700, color: C.verm, alpha: nA, maxWidth: W * 0.46
      });
    }
    var qA = a * qsCue(p, 0.85, 0.95);
    if (qA > 0.02) {
      text('そこで、ズレを2乗して全部＋にする', ne, ny + dy * 3.0, {
        size: fsNote(), weight: 600, color: C.indigo, alpha: qA, maxWidth: W * 0.46
      });
    }
  }

  /* 谷型カーブ（傾き vs 間違いスコア）を描く共通部品 */
  function qs3Valley(a, vb, curveA, kNow, showNow, narrow) {
    var rg = qsFitRange();
    var k, kk, cp = [];

    function VX(v) { return vb.x0 + (v / 2) * (vb.x1 - vb.x0); }
    function VY(v) {
      var u = clamp((v - rg.lo) / ((rg.hi - rg.lo) || 1), 0, 1);
      return vb.y1 - (0.10 + 0.84 * u) * (vb.y1 - vb.y0);
    }

    qsAxisH(vb.x0, vb.x1, vb.y1, a, 4501);
    qsAxisV(vb.x0, vb.y0, vb.y1, a, 4502);
    text('予測線の傾き', (vb.x0 + vb.x1) / 2, vb.y1 + H * 0.042, {
      size: fsAxis(), weight: 600, color: C.light, alpha: a, maxWidth: W * 0.34
    });
    text('間違いスコア', vb.x0 - W * 0.006, vb.y0 - H * 0.030, {
      size: fsAxis(), weight: 600, color: C.light, align: 'left', alpha: a,
      maxWidth: narrow ? W * 0.46 : W * 0.30
    });

    for (kk = 0; kk <= 60; kk++) {
      k = (kk / 60) * curveA * 2;
      cp.push([VX(k), VY(qsFitScore(k))]);
    }
    if (cp.length > 1) {
      inkPts(cp, { color: C.indigo, width: Math.max(1.9, 2.2 * fx()), jitter: 0.2, seed: 4503, alpha: a });
    }

    /* 谷底の印 */
    var ga = a * qsCue(curveA, 0.55, 0.85);
    if (ga > 0.02) {
      qsDot(VX(QSF_K_BEST), VY(rg.lo), Math.max(2.4, 2.8 * fx()), QS_GREEN, ga);
      text('谷底', VX(QSF_K_BEST) + W * 0.030, VY(rg.lo) + H * 0.030, {
        size: fsAxis(), weight: 700, color: QS_GREEN, alpha: ga, maxWidth: W * 0.16
      });
    }

    /* 現在の傾きの点 */
    if (showNow) {
      var best = Math.abs(kNow - QSF_K_BEST) <= 0.10;
      var col = best ? QS_GREEN : QS_ORANGE;
      qsDot(VX(kNow), VY(qsFitScore(kNow)), Math.max(2.6, 3 * fx()), col, a);
      inkPts([[VX(kNow), vb.y1], [VX(kNow), VY(qsFitScore(kNow))]], {
        color: col, width: 1, jitter: 0.12, seed: 4504, alpha: a * 0.45, dash: [4, 4]
      });
    }
  }

  /* Step 3-2：2乗すると谷型カーブになる */
  function qs3SqDraw(a, p) {
    var narrow = qsNarrow();
    var box = qs3Box(narrow);
    var vb = narrow
      ? { x0: W * 0.18, x1: W * 0.92, y0: H * 0.625, y1: H * 0.845 }
      : { x0: W * 0.60, x1: W * 0.94, y0: H * 0.300, y1: H * 0.760 };
    var i, kNow = lerp(0.25, QSF_K_BEST, S.qs3SqCurve || 0);
    var b = qsFitB(kNow);
    var total = qsFitScore(kNow);

    function SX(u) { return box.x0 + u * (box.x1 - box.x0); }
    function SY(u) { return box.y1 - u * (box.y1 - box.y0); }

    pill(['ズレを2乗＝正方形。合計は谷型カーブになる'], W * 0.5, H * 0.075, {
      size: fsTitle(), weight: 700, color: C.ink,
      bg: 'rgba(247,244,236,.95)', border: 'rgba(34,34,34,.22)',
      alpha: a, maxW: W * 0.92
    });

    qsAxisH(box.x0, box.x1, box.y1, a, 4505);
    qsAxisV(box.x0, box.y0, box.y1, a, 4506);
    text('気温', (box.x0 + box.x1) / 2, box.y1 + H * 0.042, {
      size: fsAxis(), weight: 600, color: C.light, alpha: a, maxWidth: W * 0.30
    });
    text('アイスの売上', box.x0 + W * 0.004, box.y0 - H * 0.030, {
      size: fsAxis(), weight: 600, color: C.light, align: 'left', alpha: a,
      maxWidth: narrow ? W * 0.50 : W * 0.34
    });

    /* 予測線（枠内に厳密クリッピング） */
    var sqA = S.qs3Squares || 0;
    var segSq = qsClipLine(kNow, b);
    if (sqA > 0.02 && segSq) {
      inkPts([[SX(segSq[0]), SY(segSq[1])], [SX(segSq[2]), SY(segSq[3])]], {
        color: C.ink, width: Math.max(1.8, 2.1 * fx()), jitter: 0.18, seed: 4507, alpha: a * sqA
      });
    }

    /* 点と正方形 */
    for (i = 0; i < QSF_PTS.length; i++) {
      var u = QSF_PTS[i][0], v = QSF_PTS[i][1];
      var ly = b + kNow * u;
      var px = SX(u), py = SY(v), pl = SY(clamp(ly, 0, 1));
      var side = Math.abs(py - pl);
      var ra = a * qsCue(sqA, i * 0.10, 0.26 + i * 0.10);
      if (ra > 0.02) {
        qsFill(px - side / 2, Math.min(py, pl), side, side, QS_ORANGE, ra * 0.22);
        inkPts([[px - side / 2, Math.min(py, pl)], [px + side / 2, Math.min(py, pl)],
          [px + side / 2, Math.min(py, pl) + side], [px - side / 2, Math.min(py, pl) + side],
          [px - side / 2, Math.min(py, pl)]], {
            color: QS_ORANGE, width: 1.2, jitter: 0.12, seed: 4510 + i, alpha: ra * 0.9
          });
      }
      qsDot(px, py, Math.max(2.4, 2.8 * fx()), C.indigo, a);
    }

    /* 合計スコア（S4の「プラスの点数ではっきり出る」に合わせる） */
    if (p > 0.35) {
      text('間違いスコア ＝ ' + total.toFixed(1), narrow ? W * 0.5 : W * 0.30,
        narrow ? H * 0.560 : H * 0.860, {
          size: fsValue(), weight: 700, color: C.verm,
          alpha: a * qsCue(p, 0.35, 0.50), maxWidth: W * 0.44
        });
    }

    qs3Valley(a, vb, S.qs3SqCurve || 0, kNow, true, narrow);

    /* 底部結論文はS6の谷底の傾き言及に合わせ後ろ倒しする */
    text('一番低い谷底の傾きが、データに最も合う予測線', W * 0.5, H * 0.935, {
      size: fsNote(), weight: 600, color: C.ink, alpha: a * qsCue(p, 0.72, 0.88), maxWidth: W * 0.92
    });
  }

  /* Step 3-3：体験②（傾きを動かして谷の底を探す） */
  function qs3PlayDraw(a) {
    var narrow = qsNarrow();
    var k = clamp(S.qsFitK == null ? 0.2 : S.qsFitK, 0, 2);
    var b = qsFitB(k);
    var total = qsFitScore(k);
    var best = Math.abs(k - QSF_K_BEST) <= 0.10;
    var box = qs3Box(narrow);
    var vb = narrow
      ? { x0: W * 0.18, x1: W * 0.92, y0: H * 0.620, y1: H * 0.845 }
      : { x0: W * 0.60, x1: W * 0.94, y0: H * 0.290, y1: H * 0.760 };
    var i;

    function SX(u) { return box.x0 + u * (box.x1 - box.x0); }
    function SY(u) { return box.y1 - u * (box.y1 - box.y0); }

    pill(['傾きを動かして、谷の底を探そう'], W * 0.5, H * 0.075, {
      size: fsTitle(), weight: 700, color: C.ink,
      bg: 'rgba(247,244,236,.95)', border: 'rgba(34,34,34,.22)',
      alpha: a, maxW: W * 0.92
    });

    qsAxisH(box.x0, box.x1, box.y1, a, 4520);
    qsAxisV(box.x0, box.y0, box.y1, a, 4521);
    text('気温', (box.x0 + box.x1) / 2, box.y1 + H * 0.040, {
      size: fsAxis(), weight: 600, color: C.light, alpha: a, maxWidth: W * 0.30
    });
    text('アイスの売上', box.x0 + W * 0.004, box.y0 - H * 0.028, {
      size: fsAxis(), weight: 600, color: C.light, align: 'left', alpha: a,
      maxWidth: narrow ? W * 0.50 : W * 0.34
    });

    /* 予測線（枠内に厳密クリッピング） */
    var segP = qsClipLine(k, b);
    if (segP) {
      inkPts([[SX(segP[0]), SY(segP[1])], [SX(segP[2]), SY(segP[3])]], {
        color: best ? QS_GREEN : C.ink, width: Math.max(1.9, 2.2 * fx()),
        jitter: 0.18, seed: 4522, alpha: a
      });
    }

    /* 点とズレの正方形 */
    for (i = 0; i < QSF_PTS.length; i++) {
      var u = QSF_PTS[i][0], v = QSF_PTS[i][1];
      var ly = b + k * u;
      var px = SX(u), py = SY(v), pl = SY(clamp(ly, 0, 1));
      var side = Math.abs(py - pl);
      var top = Math.min(py, pl);
      qsFill(px - side / 2, top, side, side, QS_ORANGE, a * 0.22);
      inkPts([[px - side / 2, top], [px + side / 2, top],
        [px + side / 2, top + side], [px - side / 2, top + side],
        [px - side / 2, top]], {
          color: QS_ORANGE, width: 1.2, jitter: 0.12, seed: 4530 + i, alpha: a * 0.9
        });
      qsDot(px, py, Math.max(2.4, 2.8 * fx()), C.indigo, a);
    }

    text('間違いスコア ＝ ' + total.toFixed(1), narrow ? W * 0.5 : W * 0.30,
      narrow ? H * 0.545 : H * 0.840, {
        size: fsValue(), weight: 700, color: best ? QS_GREEN : C.verm,
        alpha: a, maxWidth: W * 0.46
      });

    qs3Valley(a, vb, 1, k, true, narrow);

    if (best) {
      pill(['★ ベストな予測線！（最小二乗）'], narrow ? W * 0.5 : W * 0.77,
        narrow ? H * 0.905 : H * 0.865, {
          size: fsValue(), weight: 700, color: QS_GREEN, alpha: a,
          bg: 'rgba(247,244,236,.96)', border: 'rgba(46,125,80,.40)',
          maxW: W * (narrow ? 0.72 : 0.36)
        });
    }
  }

  /* Step 3-4：外れ値が1点あると2乗で巨大化し、線が引っ張られる */
  function qs3OutlierDraw(a, p) {
    var narrow = qsNarrow();
    var box = qs3Box(narrow);
    var outA = S.qs3Out || 0;
    var k = lerp(QSF_K_BEST, QSF_K_OUT, outA);
    var b = lerp(QSF_YM - QSF_K_BEST * QSF_XM, QSF_B_OUT, outA);
    var i;

    function SX(u) { return box.x0 + u * (box.x1 - box.x0); }
    function SY(u) { return box.y1 - u * (box.y1 - box.y0); }

    pill(['外れ値が1点あると、線はそっちへ引っ張られる'], W * 0.5, H * 0.075, {
      size: fsTitle(), weight: 700, color: C.ink,
      bg: 'rgba(247,244,236,.95)', border: 'rgba(34,34,34,.22)',
      alpha: a, maxW: W * 0.94
    });

    qsAxisH(box.x0, box.x1, box.y1, a, 4540);
    qsAxisV(box.x0, box.y0, box.y1, a, 4541);
    text('気温', (box.x0 + box.x1) / 2, box.y1 + H * 0.040, {
      size: fsAxis(), weight: 600, color: C.light, alpha: a, maxWidth: W * 0.30
    });
    text('アイスの売上', box.x0 + W * 0.004, box.y0 - H * 0.028, {
      size: fsAxis(), weight: 600, color: C.light, align: 'left', alpha: a,
      maxWidth: narrow ? W * 0.50 : W * 0.34
    });

    /* 通常のベスト線（薄く残す。枠内に厳密クリッピング） */
    var segBest = qsClipLine(QSF_K_BEST, QSF_YM - QSF_K_BEST * QSF_XM);
    if (segBest) {
      inkPts([[SX(segBest[0]), SY(segBest[1])], [SX(segBest[2]), SY(segBest[3])]], {
        color: C.light, width: 1.4, jitter: 0.16, seed: 4542, alpha: a * 0.7, dash: [5, 5]
      });
    }

    /* 引っ張られた線（枠内に厳密クリッピング） */
    var segO = qsClipLine(k, b);
    if (segO) {
      inkPts([[SX(segO[0]), SY(segO[1])], [SX(segO[2]), SY(segO[3])]], {
        color: outA > 0.5 ? C.verm : C.ink, width: Math.max(1.9, 2.2 * fx()),
        jitter: 0.18, seed: 4543, alpha: a
      });
    }

    /* 通常の5点 */
    for (i = 0; i < QSF_PTS.length; i++) {
      qsDot(SX(QSF_PTS[i][0]), SY(QSF_PTS[i][1]), Math.max(2.4, 2.8 * fx()), C.indigo, a);
    }

    /* 外れ値と巨大な正方形 */
    var ox = 0.90, oy = 0.99;
    var oa = a * qsCue(outA, 0.10, 0.34);
    if (oa > 0.02) {
      qsDot(SX(ox), SY(oy), Math.max(3, 3.4 * fx()), C.verm, oa);
      var sqA = S.qs3OutSq || 0;
      var pl = SY(clamp(b + k * ox, 0, 1));
      var side = Math.abs(SY(oy) - pl) * sqA;
      if (side > 2) {
        qsFill(SX(ox) - side / 2, Math.min(SY(oy), pl), side, side, C.verm, a * sqA * 0.18);
        inkPts([[SX(ox) - side / 2, Math.min(SY(oy), pl)], [SX(ox) + side / 2, Math.min(SY(oy), pl)],
          [SX(ox) + side / 2, Math.min(SY(oy), pl) + side],
          [SX(ox) - side / 2, Math.min(SY(oy), pl) + side],
          [SX(ox) - side / 2, Math.min(SY(oy), pl)]], {
            color: C.verm, width: 1.4, jitter: 0.14, seed: 4544, alpha: a * sqA * 0.85
          });
      }
      text('お祭りの日（外れ値）', SX(ox) - W * (narrow ? 0.04 : 0.02), SY(oy) - H * 0.038, {
        size: fsAxis(), weight: 700, color: C.verm, align: 'right', alpha: oa, maxWidth: W * 0.36
      });
    }

    /* ワンポイント */
    var nA = a * qsCue(p, 0.55, 0.85);
    if (nA > 0.02) {
      var ne = narrow ? W * 0.5 : W * 0.74;
      var ny = narrow ? H * 0.560 : H * 0.310;
      text('ズレ 5倍 → 二乗すると 25倍！', ne, ny, {
        size: fsValue(), weight: 700, color: C.verm, alpha: nA, maxWidth: W * 0.46
      });
      text('グラフで外れ値を目視チェックしよう', ne, ny + H * 0.070, {
        size: fsNote(), weight: 600, color: C.ink, alpha: nA, maxWidth: W * 0.46
      });
    }
  }

  function qs3Draw(a) {
    var step = S.qs3Step | 0;
    if (step === 0) qs3DataDraw(a, S.qs3P || 0);
    else if (step === 1) qs3SqDraw(a, S.qs3P || 0);
    else if (step === 2) qs3PlayDraw(a);
    else qs3OutlierDraw(a, S.qs3P || 0);
  }


  /* ================================================================== */
  /* Scene 4：二乗がつくる「変化・てっぺん・谷底」の地図                  */
  /* ================================================================== */
  function qs4Enter(step) {
    qsSetScene(4);
    S.qs4Step = step;
    S.qs4P = 0;
    S.qs4Cards = 0;
  }

  function qs4Tick(step, pIn) {
    var p = clamp(pIn, 0, 1);
    S.qs4Step = step;
    S.qs4P = p;
    /* 二重のeaseOutCubicをやめる（3カードの順序は描画側で維持） */
    S.qs4Cards = qsCue(p, 0.05, 0.70);
  }

  /* 谷底の小さな絵（点と谷型カーブ） */
  function qsWrapValley(cx, cy, s, color, alpha) {
    if (alpha <= 0.01) return;
    var i, u, pts = [];
    var w = Math.max(1.3, s * 0.085);
    for (i = 0; i <= 18; i++) {
      u = -1 + 2 * i / 18;
      pts.push([cx + u * s * 0.52, cy - s * 0.10 + (1 - u * u) * s * 0.34]);
    }
    inkPts(pts, { color: color, width: w, jitter: 0.15, seed: 5301, alpha: alpha });
    qsDot(cx, cy + s * 0.24, Math.max(1.8, s * 0.075), C.verm, alpha);
    qsDot(cx - s * 0.44, cy + s * 0.10, Math.max(1.5, s * 0.055), C.indigo, alpha * 0.85);
    qsDot(cx + s * 0.44, cy + s * 0.10, Math.max(1.5, s * 0.055), C.indigo, alpha * 0.85);
  }

  /* Step 4-1：3つの顔は同じ1本のカーブ */
  function qs4WrapDraw(a, p) {
    var narrow = qsNarrow();
    var labels = narrow
      ? ['1・4・9の加速', '山のてっぺん', '谷の底＝最小ズレ']
      : ['1・4・9 の加速とブレーキ', '山のてっぺん＝最大', '谷の底＝最小ズレ'];
    var subs = narrow
      ? ['安全・物理', '花壇・値付け', 'データ予測']
      : ['安全・物理', '花壇・お店の値付け', '最小二乗法・データ予測'];
    var i;
    var gap = W * (narrow ? 0.02 : 0.025);
    var xa = W * (narrow ? 0.04 : 0.06);
    var xb = W * (narrow ? 0.96 : 0.94);
    var cw = (xb - xa - 2 * gap) / 3;
    var yTop = H * (narrow ? 0.235 : 0.250);
    var chh = H * (narrow ? 0.365 : 0.400);

    text('3つの顔は、同じ1本のカーブ', W * 0.5, H * 0.095, {
      size: Math.max(16, 17 * fx()), weight: 700, color: C.ink, alpha: a, maxWidth: W * 0.92
    });

    for (i = 0; i < 3; i++) {
      var ca = a * qsCue(S.qs4Cards || 0, 0.05 + i * 0.15, 0.25 + i * 0.15);
      if (ca <= 0.02) continue;
      var cx = xa + i * (cw + gap);
      qsPanel(cx, yTop, cw, chh, ca, false);
      var midX = cx + cw / 2;
      var gs = Math.min(cw * 0.30, chh * 0.32);
      if (i === 0) qsWrapGlyph(0, midX, yTop + chh * 0.32, gs, C.ink, ca);
      else if (i === 1) qsWrapGlyph(1, midX, yTop + chh * 0.32, gs, C.ink, ca);
      else qsWrapValley(midX, yTop + chh * 0.32, gs, C.indigo, ca);
      text(labels[i], midX, yTop + chh * 0.72, {
        size: fsValue(), weight: 700,
        color: i === 1 ? C.verm : C.ink, alpha: ca, maxWidth: cw - 8
      });
      text(subs[i], midX, yTop + chh * 0.86, {
        size: fsAxis(), weight: 600, color: C.light, alpha: ca, maxWidth: cw - 8
      });
    }

    /* 放物線のミニアイコン（15. 二次曲線への余韻、S5に合わせ直接pで取る） */
    var na = a * qsCue(p, 0.65, 0.82);
    if (na > 0.02) {
      var nx = W * (narrow ? 0.24 : 0.235);
      var ny = H * (narrow ? 0.735 : 0.735);
      qsWrapGlyph(2, nx + W * 0.035, ny, Math.min(W * 0.10, H * 0.14), C.indigo, na);
      text('光の集まり方は「15. 二次曲線」へ！',
        narrow ? W * 0.54 : W * 0.40, ny, {
          size: fsNote(), weight: 600, color: C.indigo, alpha: na,
          align: 'left', maxWidth: W * (narrow ? 0.42 : 0.42)
        });
    }

    text('加速も、最大も、最小も。ぜんぶ「2乗のカーブ」の仕事', W * 0.5, H * 0.940, {
      size: fsNote(), weight: 600, color: C.ink,
      alpha: a * qsCue(p, 0.55, 0.82), maxWidth: W * 0.92
    });
  }

  function qs4Draw(a) {
    qs4WrapDraw(a, S.qs4P || 0);
  }


  /* ================================================================== */
  /* 本描画（単元キー quad_std のフレーム）                                */
  /* ================================================================== */
  function qsDrawFrame() {
    var st = STEPS[idx];
    var sc = st ? st.scene : 0;
    if (sc === 1) {
      if (S.qs1A > 0.01) qs1Draw(S.qs1A);
    } else if (sc === 2) {
      if (S.qs2A > 0.01) qs2Draw(S.qs2A);
    } else if (sc === 3) {
      if (S.qs3A > 0.01) qs3Draw(S.qs3A);
    } else if (sc === 4) {
      if (S.qs4A > 0.01) qs4Draw(S.qs4A);
    }
  }

  /* ================================================================== */
  /* 体験（スライダー）                                                   */
  /* ================================================================== */
  function qsSyncFence() {
    var x = clamp(S.qsFx == null ? 2 : S.qsFx, 1, 9);
    var s = qsFenceArea(x);
    var best = Math.abs(x - 5) <= 0.25;
    var txt = '縦 x = ' + x.toFixed(1) + 'm ／ 面積 ' + s.toFixed(1) + '㎡ ／ ' +
      (best ? '最大！' : 'あと ' + (50 - s).toFixed(1) + '㎡');
    if (readoutEl && readoutEl.textContent !== txt) readoutEl.textContent = txt;
    if (readoutEl && readoutEl.style) readoutEl.style.color = best ? C.verm : '';
    if (nValue) {
      var shown = x.toFixed(1);
      if (nValue.textContent !== shown) nValue.textContent = shown;
    }
  }

  function qsSyncFit() {
    var k = clamp(S.qsFitK == null ? 0.2 : S.qsFitK, 0, 2);
    var score = qsFitScore(k);
    var best = Math.abs(k - QSF_K_BEST) <= 0.10;
    var txt = '傾き ' + k.toFixed(2) + ' ／ 間違いスコア ' + score.toFixed(1) + ' ／ ' +
      (best ? '★ ベスト！' : '谷底を探そう');
    if (readoutEl && readoutEl.textContent !== txt) readoutEl.textContent = txt;
    if (readoutEl && readoutEl.style) readoutEl.style.color = best ? QS_GREEN : '';
    if (nValue) {
      var shown = k.toFixed(2);
      if (nValue.textContent !== shown) nValue.textContent = shown;
    }
  }

  /* ================================================================== */
  /* 体験 UI の定義                                                      */
  /* ================================================================== */
  var QS_PROMPTS = {
    qs_fence: {
      title: '縦の長さを動かしてみよう',
      hint: 'スライダー（または ← → キー）で花壇の縦の長さ x を動かすと、形と面積が変わります。面積がいちばん大きくなる場所を探してみましょう。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: '花壇の縦の長さ x（m）',
        min: 1, max: 9, step: 0.5,
        get: function () { return S.qsFx; },
        set: function (v) { S.qsFx = clamp(Math.round(v * 10) / 10, 1, 9); },
        format: function (v) { return Number(v).toFixed(1); },
        valueText: function () {
          return '縦 ' + S.qsFx.toFixed(1) + 'm、面積 ' + qsFenceArea(S.qsFx).toFixed(1) + '㎡';
        }
      },
      onShow: function () {
        if (nValue) nValue.textContent = S.qsFx.toFixed(1);
      },
      readout: function () { qsSyncFence(); }
    },
    qs_fit: {
      title: '予測線の傾きを動かしてみよう',
      hint: 'スライダー（または ← → キー）で予測線の傾きを動かすと、ズレの正方形と間違いスコアが変わります。谷の底（いちばん小さいスコア）を探してみましょう。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: '予測線の傾き',
        min: 0, max: 2, step: 0.05,
        get: function () { return S.qsFitK; },
        set: function (v) { S.qsFitK = clamp(Math.round(v * 20) / 20, 0, 2); },
        format: function (v) { return Number(v).toFixed(2); },
        valueText: function () {
          return '傾き ' + S.qsFitK.toFixed(2) + '、間違いスコア ' + qsFitScore(S.qsFitK).toFixed(1);
        }
      },
      onShow: function () {
        if (nValue) nValue.textContent = S.qsFitK.toFixed(2);
      },
      readout: function () { qsSyncFit(); }
    }
  };

  /* ================================================================== */
  /* ステップ（4シーン・12ステップ）                                       */
  /* ================================================================== */
  var STEPS_QUAD_STD = [
    /* ---- Scene 1：なぜ 2 倍が「4 倍」になるの？ ---- */
    {
      id: 'qs1-hook', unit: 'quad_std', scene: 1, dur: 22000, voiceAt: 0.25,
      speech: '自動車のスピードが二倍になると、ブレーキをかけてから止まるまでの距離は、何倍になると思いますか？「二倍でしょ」と思いがちですが、実は四倍！スピードが三倍なら、なんと九倍にも跳ね上がります。二倍で四倍、三倍で九倍。なぜこんな不思議な増え方をするのでしょう。そのカギをにぎるのが、同じ数を二回かける「二乗」のルールです。',
      enter: function () { qs1Enter(0); },
      tick: function (p, ms) { qs1Tick(0, p); }
    },
    {
      id: 'qs1-fall', unit: 'quad_std', scene: 1, dur: 27000, voiceAt: 0.25,
      speech: 'まずはボールを横に投げたときの動きを、一秒ごとにコマ送りで見てみましょう。横向きにはずっと同じペースで進みますが、縦向きは重力のせいでどんどんスピードが上がります。だから一秒で一メートル落ちたとしたら、二秒では四メートル、三秒では九メートルと、落ちる距離は「時間の二乗」で増えていくんです。この「横は一定、縦は二乗」が組み合わさることで、ボールの軌道はきれいな左右対称のカーブ、放物線になります。',
      enter: function () { qs1Enter(1); },
      tick: function (p, ms) { qs1Tick(1, p); }
    },
    {
      id: 'qs1-brake', unit: 'quad_std', scene: 1, dur: 26000, voiceAt: 0.25,
      speech: '車のブレーキは、実はこの落下のちょうど逆再生です。スピードが二倍になると、ブレーキで止まるまでにかかる時間も二倍になります。しかも、止まるまでのあいだに走る平均のスピードも二倍です。時間が二倍、その間のスピードも二倍。だから進む距離は、二かける二で四倍になるんです。時速三十キロなら五メートルで止まれても、六十キロなら二十メートル、九十キロなら四十五メートル。街中でスピードを出しすぎてはいけない理由が、二乗のグラフを見ると一目でわかります。',
      enter: function () { qs1Enter(2); },
      tick: function (p, ms) { qs1Tick(2, p); }
    },
    /* ---- Scene 2：「いちばん得する場所」を山のてっぺんで探す ---- */
    {
      id: 'qs2-fence', unit: 'quad_std', scene: 2, dur: 27000, voiceAt: 0.25,
      speech: '二乗がつくるカーブは、動きを予測するだけではありません。「いちばん得する場所」を一発で見つける道具にもなります。たとえば、壁ぎわに長さ二十メートルのフェンスを張って、四角い花壇をつくるとしましょう。縦を二メートルにすると、残りの横は十六メートルで面積は三十二。縦を五メートルにすると、横は十メートルで面積は五十に増えます。でも縦を八メートルまで伸ばすと、横が四メートルしか残らず、面積は三十二に減ってしまいます。',
      enter: function () { qs2Enter(0); },
      tick: function (p, ms) { qs2Tick(0, p); }
    },
    {
      id: 'qs2-peak', unit: 'quad_std', scene: 2, dur: 23000, voiceAt: 0.25,
      speech: '縦を増やすと、横は減る。この二つをかけ算すると、式の中に「縦の二乗」が現れます。だから面積をグラフにすると、きれいな「山型のカーブ」になるんです。山型のカーブには、いちばん高いてっぺんが必ず一つだけあります。全部のパターンを一つずつ試さなくても、この「山のてっぺん」を見つけさえすれば、最大の面積は縦五メートルの五十平方メートルだと一発でわかるんです。',
      enter: function () { qs2Enter(1); },
      tick: function (p, ms) { qs2Tick(1, p); }
    },
    {
      id: 'qs2-play', unit: 'quad_std', scene: 2, dur: 16000, voiceAt: 0.25,
      interactive: true, interactiveKind: 'qs_fence',
      speech: 'さあ、スライダーで花壇の縦の長さを動かしてみましょう。左のグラフの点が山のてっぺんに重なるとき、花壇の面積が最大になります。どこでちょうど五十になるか、確かめてみてください。',
      enter: function () { qs2Enter(2); },
      tick: function (p, ms) { qs2Tick(2, p); }
    },
    {
      id: 'qs2-price', unit: 'quad_std', scene: 2, dur: 24000, voiceAt: 0.25,
      speech: 'この「山のてっぺん探し」は、ビジネスの値段決めでもそっくりそのまま使われています。たとえばイベントでレモネードを売るとき、値段を上げすぎるとお客さんが離れて売れません。逆に安すぎると、たくさん売れても一個あたりの利益が小さくなります。「値段 × 売れる個数」をグラフにすると、やっぱりきれいな山型カーブになるんです。企業やお店は、この山のてっぺんを予想して「いちばん利益が大きくなる値段」を決めています。',
      enter: function () { qs2Enter(3); },
      tick: function (p, ms) { qs2Tick(3, p); }
    },
    /* ---- Scene 3：バラバラのデータに「ベストな予測線」を引く ---- */
    {
      id: 'qs3-data', unit: 'quad_std', scene: 3, dur: 28000, voiceAt: 0.25,
      speech: '今度は、さっきの逆。「谷の底」が世界を助ける場面を見てみましょう。たとえば、気温とアイスクリームの売上のデータがあるとします。暑い日ほどよく売れますが、現実世界のデータでは、点はぴったり一直線には並びません。ここに予測の直線を一本引いて、「明日は三十度だから何個売れそう」と当てたいとします。では、どの線がベストでしょう。点と線のズレをそのまま足すと、プラスのズレとマイナスのズレが打ち消し合って、ダメな線でも合計がゼロになってしまいます。',
      enter: function () { qs3Enter(0); },
      tick: function (p, ms) { qs3Tick(0, p); }
    },
    {
      id: 'qs3-sq', unit: 'quad_std', scene: 3, dur: 27000, voiceAt: 0.25,
      speech: 'そこで登場するのが、またしても「二乗」です。マイナスも二回かければプラスに変わります。だから、それぞれのズレを二乗して「正方形の面積」にしてから全部足すんです。すると、どれくらい外れているかがプラスの点数ではっきり出ます。さらに、直線の傾きを少しずつ変えながらこの「間違いスコア」をグラフにすると、見事な「谷型のカーブ」になります。この谷の一番底にある傾きこそが、データに最もぴったり合う予測線。これが「最小二乗法」という大活躍のワザです。',
      enter: function () { qs3Enter(1); },
      tick: function (p, ms) { qs3Tick(1, p); }
    },
    {
      id: 'qs3-play', unit: 'quad_std', scene: 3, dur: 16000, voiceAt: 0.25,
      interactive: true, interactiveKind: 'qs_fit',
      speech: 'スライダーで予測線の傾きを動かしてみましょう。傾きがずれるほど、ズレの正方形が大きく膨らんでしまいます。右のグラフの点がちょうど「谷の底」に落ちるベストな傾きを、自分の手で探してみてください。',
      enter: function () { qs3Enter(2); },
      tick: function (p, ms) { qs3Tick(2, p); }
    },
    {
      id: 'qs3-outlier', unit: 'quad_std', scene: 3, dur: 24000, voiceAt: 0.25,
      speech: 'ただし、二乗にはひとつだけ気をつけたいクセがあります。もし、お祭りの日だけアイスがいつもの何倍も売れたような、たった一つの極端な点――「外れ値」が混ざっていたらどうなるでしょう。ズレが五倍になると、二乗の面積は二十五倍にも巨大化します。そのため予測線がその一点だけにグッと引っ張られてしまうんです。データを読むときは「変な一点が混ざっていないか」をグラフで目で確かめることが大切なんですね。',
      enter: function () { qs3Enter(3); },
      tick: function (p, ms) { qs3Tick(3, p); }
    },
    /* ---- Scene 4：二乗がつくる「変化・てっぺん・谷底」の地図 ---- */
    {
      id: 'qs4-wrap', unit: 'quad_std', scene: 4, dur: 26000, voiceAt: 0.25,
      speech: 'スピード二倍でブレーキ距離が四倍になる安全のルール。花壇やお店の値段で、いちばん得する「山のてっぺん」を見つけるワザ。そしてバラバラのデータから、間違いが一番小さい「谷の底」の予測線を引く最小二乗法。まったく別の場面に見えて、実はすべて「同じ数を二回かける」というたった一本のカーブの力です。しかもこの放物線には、光や電波を一点に集める不思議な形というもう一つの顔もあります。そちらの秘密は「二次曲線」の単元でたっぷり見ていきましょう。',
      enter: function () { qs4Enter(0); },
      tick: function (p, ms) { qs4Tick(0, p); }
    }
  ];

  /* ================================================================== */
  /* 高校数学メモ（平易なひとこと）                                       */
  /* ================================================================== */
  var QS_MATH_NOTES = {
    1: {
      title: '2乗がつくる左右対称のカーブ',
      eqs: 'y = a x²（a ≠ 0）\n頂点は原点、軸は y 軸（左右対称）\n落ちる距離：d = (1/2) g t²（t の2乗に比例）',
      body: '2乗すると＋と−が同じ値になるので、グラフは必ず左右対称になります。'
    },
    2: {
      title: '面積の最大＝山のてっぺん',
      eqs: '横 = 20 − 2x、面積 S = x(20 − 2x)\nS = −2x² + 20x = −2(x − 5)² + 50\nx = 5m のとき最大 50㎡',
      body: '増える縦と減る横をかけると x² の項が現れ、グラフは上に凸の山になります。'
    },
    3: {
      title: '最小二乗法＝谷の底',
      eqs: 'E = Σ (yᵢ − (a xᵢ + b))²\nE を最小にする a, b が「ベストな予測線」\nE は a について下に凸の放物線',
      body: 'ズレを2乗して足すと谷型になり、一番低い谷底がデータに最も合う線です。外れ値は2乗で大きく効きます。'
    },
    4: {
      title: '二次関数のまとめ',
      eqs: 'y = a(x − p)² + q\n頂点 (p, q)、軸は x = p\na > 0：最小値 q ／ a < 0：最大値 q',
      body: '加速・山のてっぺん・谷の底は、どれも同じ放物線の頂点の話です。'
    }
  };

  /* ================================================================== */
  /* ミッション（体験のお題）                                             */
  /* ================================================================== */
  var QS_MISSION_GOALS = {
    qs_fence: {
      goal: 'お題：縦の長さ x を動かして、面積が最大（50㎡）になる場所を探そう',
      clearText: 'クリア！x = 5m のとき面積 50㎡ で最大！',
      check: function (v) { return Math.abs(v - 5) <= 0.25; }
    },
    qs_fit: {
      goal: 'お題：予測線の傾きを動かして、間違いスコアが一番小さい谷の底を探そう',
      clearText: 'クリア！傾き約 0.71 でスコア最小。これが最小二乗の答え！',
      check: function (v) { return Math.abs(v - 0.71) <= 0.10; }
    }
  };

  /* ================================================================== */
  /* 登録                                                                */
  /* ================================================================== */
  registerExternalUnit({
    key: 'quad_std',
    order: 3,
    hiddenCard: true,
    title: '二次関数 — 2乗がつくる「山と谷」を使いこなす',
    short: '二次関数',
    sub: '— 2乗のカーブで、いちばん得する場所を探す',
    total: 4,
    sceneTitles: {
      1: 'なぜ 2 倍が「4 倍」になるの？',
      2: '「いちばん得する場所」を山のてっぺんで探す',
      3: 'バラバラのデータに「ベストな予測線」を引く',
      4: '二乗がつくる「変化・てっぺん・谷底」の地図'
    },
    endTitle: '2乗のカーブで、変化も、最大も、最小も見つかる',
    endText: 'スピード2倍で距離4倍。花壇の最大は山のてっぺん。データに合う線は谷の底。まったく別の場面が、同じ1本の放物線でつながっています。',
    canvasLabel: '紙に描いた手描き風のアニメーション。時速30・60・90キロのブレーキ距離ブロック、1・4・9と落ちるボールの放物線、面積が4倍・9倍になる三角形、壁ぎわの花壇と面積の数値表・山型グラフ、レモネード屋台の山型カーブ、散布図のズレと正方形・谷型カーブ、外れ値に引っ張られる予測線、まとめの3枚のカードを4つのシーンで表示します。',
    exGlyph: q6ExGlyph,
    steps: STEPS_QUAD_STD,
    audioMs: STD_AUDIO_MS,
    prompts: QS_PROMPTS,
    mathNotes: QS_MATH_NOTES,
    missionGoals: QS_MISSION_GOALS,
    draw: function () { qsDrawFrame(); },
    resetState: function () { qsResetAll(); },
    resetStep: function (st) { qsResetStep(st); },
    alphas: [
      ['qs1A', 'qs1AT'], ['qs2A', 'qs2AT'], ['qs3A', 'qs3AT'], ['qs4A', 'qs4AT']
    ]
  });
}());
