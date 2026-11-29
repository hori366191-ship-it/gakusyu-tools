/* ================================================================== */
/* 単元13「2次曲線 — 宇宙と電波を描くカーブ」(key: conic)                */
/*   設計書: docs/数学は世の中でどのように使われるか 残り単元/13_ai.md   */
/*   24ステップ / 6シーン / 体験3つ（cna・cne・cnh）                     */
/*   状態はすべて S.cn* （resetState で毎回初期化する）                  */
/* ================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------ */
  /* 共通レイアウト・文字サイズ                                           */
  /*   1280 幅（fx=1.28）で 軸12.8 / 数値15.4 / 見出し17.3              */
  /*   狭幅（fx=0.8）で     軸 9.5 / 数値11.0 / 見出し16.0              */
  /* ------------------------------------------------------------------ */
  function cnNarrow() { return W < 620; }
  function cnWide() { return W >= 760; }
  function cnReserve() {
    return (typeof sliderReserve === 'function') ? sliderReserve() : 0;
  }

  function cnBox() {
    var narrow = cnNarrow();
    return {
      x0: W * (narrow ? 0.06 : 0.075),
      /* 右下の再生ボタンに図を重ねない */
      x1: (typeof qSafeRight === 'function') ? qSafeRight(W * (narrow ? 0.935 : 0.94)) : W * 0.94,
      y0: H * (narrow ? 0.19 : 0.155),
      y1: H - Math.max(14, H * 0.055) - cnReserve()
    };
  }
  function cnShort() { return H < 220; }

  function cnAxisFs() {
    return cnNarrow() ? Math.max(9.5, 9.8 * fx()) : Math.max(11, 10.0 * fx());
  }
  function cnNumFs() {
    return cnNarrow() ? Math.max(11, 11.0 * fx()) : Math.max(14, 12.0 * fx());
  }
  function cnSmallFs() { return cnAxisFs(); }
  /* 見出し・結論は 1280 で 16px を下回らせない（長い文は maxWidth で収める） */
  function cnHeadFs(txt) {
    var base = Math.max(12, 13.5 * fx());
    if (!txt) return Math.max(16, base);
    var fit = (W * 0.93) / Math.max(1, String(txt).length) * 0.98;
    return Math.max(13, Math.min(16.5, Math.min(base + 3, fit)));
  }

  function cnTop(a, line1, line2) {
    var head = cnHeadFs(line1);
    var y1 = Math.max(14, H * 0.072);
    text(line1, W / 2, y1, { size: head, weight: 700, alpha: a, maxWidth: W * 0.93 });
    if (line2 && !cnShort()) {
      text(line2, W / 2, y1 + head * 1.20, {
        size: cnAxisFs(), color: C.light, alpha: a * 0.95, maxWidth: W * 0.92
      });
    }
  }
  function cnTop2(a, long, short, line2) {
    cnTop(a, cnNarrow() ? short : long, line2);
  }

  function cnNote(str, x, y, a, opt) {
    opt = opt || {};
    text(str, x, y, {
      size: opt.size || cnSmallFs(),
      color: opt.color || C.light,
      alpha: a * (opt.alpha == null ? 1 : opt.alpha),
      align: opt.align || 'center',
      weight: opt.weight || 600,
      family: opt.family,
      maxWidth: opt.maxWidth || W * 0.46
    });
  }

  function cnNum(str, x, y, a, opt) {
    opt = opt || {};
    text(str, x, y, {
      size: opt.size || cnNumFs(),
      color: opt.color || C.ink,
      alpha: a * (opt.alpha == null ? 1 : opt.alpha),
      align: opt.align || 'center',
      weight: opt.weight || 700,
      family: opt.family,
      maxWidth: opt.maxWidth || W * 0.42
    });
  }

  /* ------------------------------------------------------------------ */
  /* 手描きの部品                                                         */
  /* ------------------------------------------------------------------ */
  function cnPoly(pts, a, opt) {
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

  function cnLine(x1, y1, x2, y2, a, opt) {
    cnPoly([[x1, y1], [x2, y2]], a, opt);
  }

  function cnDot(x, y, r, color, a) {
    if (a <= 0.01 || r <= 0.2) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function cnArrow(x1, y1, x2, y2, a, color, width) {
    if (a <= 0.01) return;
    lineWithArrow(x1, y1, x2, y2, color || C.verm, width || Math.max(1.2, 1.5 * fx()), a);
  }

  function cnArc(cx, cy, r, a0, a1, color, a, width) {
    if (a <= 0.01 || r <= 0.5) return;
    var pts = [], N = Math.max(8, Math.round(Math.abs(a1 - a0) / 0.10)), i, t;
    for (i = 0; i <= N; i++) {
      t = a0 + (a1 - a0) * i / N;
      pts.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]);
    }
    cnPoly(pts, a, {
      color: color || C.verm,
      width: width == null ? Math.max(1.1, 1.3 * fx()) : width,
      seed: 77, jitter: 0.12
    });
  }

  function cnEllipsePts(cx, cy, rx, ry, t0, t1, n) {
    var pts = [], i, t, N = n || 80;
    for (i = 0; i <= N; i++) {
      t = t0 + (t1 - t0) * i / N;
      pts.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]);
    }
    return pts;
  }

  function cnEllipse(cx, cy, rx, ry, a, opt) {
    if (a <= 0.01 || rx <= 0.3) return;
    opt = opt || {};
    var pts = cnEllipsePts(cx, cy, rx, ry, 0, Math.PI * 2, 88);
    cnPoly(pts, a, {
      color: opt.color || C.ink,
      width: opt.width || Math.max(1.4, 1.6 * fx()),
      seed: opt.seed || 55,
      jitter: 0.18,
      dash: opt.dash
    });
  }

  function cnChip(cx, cy, w, h, label, a, opt) {
    opt = opt || {};
    if (a <= 0.01 || w <= 2) return;
    ctx.save();
    ctx.globalAlpha = a;
    roundRectPath(cx - w / 2, cy - h / 2, w, h, Math.min(7, h * 0.30));
    ctx.fillStyle = opt.fill || '#FBF9F2';
    ctx.fill();
    ctx.strokeStyle = opt.stroke || 'rgba(34,34,34,.34)';
    ctx.lineWidth = Math.max(1, 1.1 * fx());
    ctx.stroke();
    ctx.restore();
    text(label, cx, cy + 0.5, {
      size: opt.size || cnNumFs(),
      color: opt.color || C.ink,
      weight: 700,
      alpha: a,
      maxWidth: w - 6
    });
  }

  /* 円錐の切断で決まる離心率（α: 切断面の水平からの角度） */
  function cnEFromAlpha(alphaDeg) {
    return Math.sin(alphaDeg * Math.PI / 180) / Math.sin(55 * Math.PI / 180);
  }
  function cnShapeName(e, eps) {
    var d = (eps == null) ? 0.02 : eps;
    if (e < d) return '円';
    if (e < 1 - d) return '楕円';
    if (e <= 1 + d) return '放物線';
    return '双曲線';
  }

  /* 線分同士の交点（なければ null） */
  function cnCross(p1, p2, p3, p4) {
    var x1 = p1[0], y1 = p1[1], x2 = p2[0], y2 = p2[1];
    var x3 = p3[0], y3 = p3[1], x4 = p4[0], y4 = p4[1];
    var den = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);
    if (Math.abs(den) < 1e-9) return null;
    var t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / den;
    var u = -((x1 - x2) * (y1 - y3) - (y1 - y2) * (x1 - x3)) / den;
    if (t < -0.001 || t > 1.001 || u < -0.001 || u > 1.001) return null;
    return [x1 + t * (x2 - x1), y1 + t * (y2 - y1)];
  }

  function cnClip(x1, y1, x2, y2, b) {
    if (typeof clipSegment !== 'function') return [[x1, y1], [x2, y2]];
    return clipSegment(x1, y1, x2, y2, { x0: b.x0, x1: b.x1, yT: b.y0, yB: b.y1 });
  }

  /* ================================================================== */
  /* Scene 1：円錐を切ると生まれる4つの兄弟                               */
  /* ================================================================== */
  function cnConeGeo() {
    var box = cnBox(), w = box.x1 - box.x0, h = box.y1 - box.y0;
    var narrow = cnNarrow();
    /* 狭幅は左右に並べたまま縮める（結果の曲線を画面外へ出さない） */
    var leftW = narrow ? w * 0.58 : w * 0.47;
    var cx = box.x0 + leftW * 0.50;
    var cy = box.y0 + h * 0.53;
    var R = Math.min(leftW * 0.34, h * 0.30);
    var HH = R * Math.tan(55 * Math.PI / 180);
    var rightCx = box.x0 + leftW + (w - leftW) * 0.50;
    return {
      box: box, w: w, h: h, narrow: narrow, leftW: leftW,
      cx: cx, cy: cy, R: R, HH: HH,
      rightCx: rightCx, rightCy: cy,
      rightS: Math.min((w - leftW) * 0.36, h * 0.30),
      pivotY: cy - HH * 0.55
    };
  }

  /* 二重円錐と切断線（左）。alphaDeg は切断面の水平からの角度 */
  function cnDrawConeLeft(g, alphaDeg, a, opt) {
    opt = opt || {};
    var cx = g.cx, cy = g.cy, R = g.R, HH = g.HH;
    var f = fx();
    var lw = Math.max(1.4, 1.7 * f);
    var alpha = alphaDeg * Math.PI / 180;

    /* 上下の縁（奥行きの楕円） */
    ctx.save();
    ctx.globalAlpha = a * 0.42;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = Math.max(1, 1.1 * f);
    ctx.beginPath();
    ctx.ellipse(cx, cy - HH, R, R * 0.20, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = a * 0.28;
    ctx.beginPath();
    ctx.ellipse(cx, cy + HH, R, R * 0.20, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    /* 側面（母線） */
    cnLine(cx - R, cy - HH, cx, cy, a, { width: lw, seed: 301 });
    cnLine(cx + R, cy - HH, cx, cy, a, { width: lw, seed: 302 });
    cnLine(cx - R, cy + HH, cx, cy, a, { width: lw, seed: 303 });
    cnLine(cx + R, cy + HH, cx, cy, a, { width: lw, seed: 304 });

    /* 軸（点線） */
    cnLine(cx, cy - HH * 1.22, cx, cy + HH * 1.22, a * 0.32,
      { width: 1, dash: [4, 6], seed: 305, jitter: 0 });

    /* 切断線（朱） */
    var px = cx, py = g.pivotY;
    var L = Math.max(HH * 1.9, R * 3.2);
    var dx = Math.cos(alpha), dy = -Math.sin(alpha);
    var seg = cnClip(px - dx * L, py - dy * L, px + dx * L, py + dy * L, {
      x0: g.box.x0, x1: g.box.x0 + g.leftW, y0: g.box.y0, y1: g.box.y1
    });
    if (seg && seg.length === 2) {
      cnLine(seg[0][0], seg[0][1], seg[1][0], seg[1][1], a, {
        color: C.verm, width: Math.max(1.7, 2.1 * f), seed: 311, jitter: 0.18
      });
    }
    if (opt.plane) {
      /* 切断面の幅を薄い帯で示す（水平のとき） */
      var hw = Math.min(R * 0.86, g.leftW * 0.3);
      ctx.save();
      ctx.globalAlpha = a * 0.10;
      ctx.fillStyle = C.verm;
      ctx.beginPath();
      ctx.moveTo(px - hw, py);
      ctx.lineTo(px + hw, py);
      ctx.lineTo(px + hw * 1.35, py + HH * 0.10);
      ctx.lineTo(px - hw * 1.35, py + HH * 0.10);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    /* 円錐の側面との交点 */
    var sides = [
      [[cx, cy], [cx - R, cy - HH]],
      [[cx, cy], [cx + R, cy - HH]],
      [[cx, cy], [cx - R, cy + HH]],
      [[cx, cy], [cx + R, cy + HH]]
    ];
    var i, q;
    for (i = 0; i < sides.length; i++) {
      q = cnCross([px, py], [px + dx * L, py + dy * L], sides[i][0], sides[i][1]);
      if (q) cnDot(q[0], q[1], Math.max(2.4, 3.0 * f), C.verm, a);
    }

    /* 支点と角度の弧 */
    cnDot(px, py, Math.max(2.2, 2.8 * f), C.ink, a);
    var ar = Math.min(R * 0.42, HH * 0.30);
    cnArc(px, py, ar, 0, -alpha, C.verm, a * 0.9);
    if (alphaDeg > 2) {
      cnNum('α', px + ar * 1.30 * Math.cos(alpha / 2) + 2,
        py - ar * 1.30 * Math.sin(alpha / 2) - 4, a, {
          size: cnAxisFs(), color: C.verm, maxWidth: 30
        });
    }

    /* 母線角 β の目安（右上の側線と水平） */
    if (opt.beta) {
      var by = cy - HH * 0.62;
      var bx = cx + (cy - by) / Math.tan(55 * Math.PI / 180);
      cnLine(cx, by, bx + R * 0.30, by, a * 0.42, { width: 1, dash: [3, 4], seed: 321, jitter: 0 });
      cnArc(cx, by, R * 0.34, 0, -55 * Math.PI / 180, C.indigo, a * 0.8);
      cnNum('β', cx + R * 0.56, by - R * 0.14, a, {
        size: cnAxisFs(), color: C.indigo, maxWidth: 32
      });
      if (!g.narrow) {
        cnNote('斜面の傾き 55°', cx + R * 1.08, by - HH * 0.22, a * 0.9, {
          size: cnAxisFs(), color: C.indigo, maxWidth: g.leftW * 0.5
        });
      }
    }

    /* 断面の高さの印（キャンバス下端からはみ出さないようクランプ） */
    if (!g.narrow) {
      cnNote('二重円錐', cx, Math.min(H - cnAxisFs() * 1.2, cy + HH * 1.16), a * 0.8, {
        size: cnAxisFs(), maxWidth: g.leftW * 0.9
      });
    }
  }

  /* 切り口の2次曲線（右）。e で形が変わる */
  function cnDrawSection(cx, cy, s, e, reveal, a, opt) {
    opt = opt || {};
    var f = fx();
    var col = opt.color || C.verm;
    var lw = Math.max(1.7, 2.1 * f);
    var r = clamp(reveal, 0, 1);
    if (r <= 0.01) return;
    var pts = [], i, t, N = 90, rx, ry;

    if (e < 1 - 0.02) {
      /* 円・楕円 */
      rx = s;
      ry = s * Math.sqrt(Math.max(0.06, 1 - e * e));
      pts = cnEllipsePts(cx, cy, rx, ry, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * r, N);
      cnPoly(pts, a, { color: col, width: lw, seed: 401, jitter: 0.20 });
      cnDot(cx - rx * e, cy, Math.max(2, 2.6 * f), C.indigo, a * clamp(r * 3, 0, 1));
      cnDot(cx + rx * e, cy, Math.max(2, 2.6 * f), C.indigo, a * clamp(r * 3, 0, 1));
      /* 焦点を結ぶ補助線 */
      if (e > 0.02) {
        var th = -Math.PI / 2 + Math.PI * 2 * r;
        var qx = cx + Math.cos(th) * rx, qy = cy + Math.sin(th) * ry;
        cnLine(cx - rx * e, cy, qx, qy, a * 0.55, {
          color: C.indigo, width: Math.max(1.1, 1.3 * f), seed: 402
        });
        cnLine(cx + rx * e, cy, qx, qy, a * 0.55, {
          color: C.indigo, width: Math.max(1.1, 1.3 * f), seed: 403
        });
      }
    } else if (Math.abs(e - 1) <= 0.02) {
      /* 放物線（上に開く） */
      var P = Math.max(0.20, s * 0.0016);
      var half = 1.25;
      var maxN = Math.round(N * r);
      for (i = 0; i <= maxN; i++) {
        t = -half + (2 * half) * i / N;
        pts.push([cx + t * s * 0.86, cy + s * 0.50 - (t * t * s) / (4 * P * 0.86)]);
      }
      cnPoly(pts, a, { color: col, width: lw, seed: 404, jitter: 0.18 });
      cnDot(cx, cy + s * 0.50 - s / (4 * P * 0.86) * 0, Math.max(1.8, 2.2 * f), C.indigo, a * r);
      cnLine(cx, cy - s * 0.55, cx, cy + s * 0.55, a * 0.28, {
        width: 1, dash: [4, 5], seed: 405, jitter: 0
      });
    } else {
      /* 双曲線（上下2枝：円錐の上下を切る向きに合わせる） */
      var A = s * 0.36;
      var B = Math.min(s * 0.68, A * Math.sqrt(Math.max(0.25, e * e - 1)));
      var U = 1.15;
      var maxM = Math.round(36 * r);
      var upper = [], lower = [];
      for (i = 0; i <= maxM; i++) {
        t = -U + (2 * U) * i / 36;
        upper.push([cx + B * Math.sinh(t), cy - A * Math.cosh(t)]);
        lower.push([cx + B * Math.sinh(t), cy + A * Math.cosh(t)]);
      }
      cnPoly(upper, a, { color: col, width: lw, seed: 406, jitter: 0.18 });
      cnPoly(lower, a, { color: col, width: lw, seed: 407, jitter: 0.18 });
      var asX = B * Math.sinh(U) * 0.92;
      var asY = A * Math.cosh(U) * 0.92;
      cnLine(cx - asX, cy - asY, cx + asX, cy + asY, a * 0.28, {
        width: 1, dash: [4, 5], seed: 408, jitter: 0
      });
      cnLine(cx - asX, cy + asY, cx + asX, cy - asY, a * 0.28, {
        width: 1, dash: [4, 5], seed: 409, jitter: 0
      });
    }
  }

  /* 右パネルの見出し（曲線名と切る角度の比較。未定義の離心率 e は Scene 1 では出さない） */
  function cnSectionLabel(g, alphaDeg, e, a, opt) {
    opt = opt || {};
    var narrow = g.narrow;
    var name = cnShapeName(e, opt.eps);
    var hot = Math.abs(e - 1) <= 0.02;
    var y = g.box.y0 + g.h * 0.075;
    cnNum(name, g.rightCx, y, a, {
      size: Math.max(15, cnNumFs() * 1.05), color: hot ? C.verm : C.ink,
      maxWidth: (g.w - g.leftW) * 0.9
    });
    var subText;
    if (alphaDeg < 0.5) subText = '真横に切る（0°）';
    else if (alphaDeg < 54.5) subText = '斜面(55°)より緩い';
    else if (alphaDeg <= 55.5) subText = '斜面(55°)と同じ！';
    else subText = '斜面(55°)より急';
    cnNote(subText, g.rightCx, y + cnAxisFs() * 1.65, a * 0.9, {
      size: cnAxisFs(), color: hot ? C.verm : C.light, maxWidth: (g.w - g.leftW) * 0.92
    });
    if (!narrow && !opt.noFormula) {
      cnNote(opt.formula || '切り口の曲線', g.rightCx, g.box.y1 - g.h * 0.035, a * 0.75, {
        size: cnAxisFs(), maxWidth: (g.w - g.leftW) * 0.94
      });
    }
  }

  /* Scene 1 の一式（切断角 alphaDeg・切り口の見え方 reveal） */
  function cnDrawConeScene(a, alphaDeg, reveal, opt) {
    opt = opt || {};
    var g = cnConeGeo();
    var e = cnEFromAlpha(alphaDeg);
    cnDrawConeLeft(g, alphaDeg, a, opt);
    /* 右パネルの枠 */
    var rx0 = g.box.x0 + g.leftW, rw = g.w - g.leftW;
    if (!opt.noFrame) {
      ctx.save();
      ctx.globalAlpha = a * 0.14;
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 5]);
      roundRectPath(rx0 + 3, g.box.y0, rw - 6, g.box.y1 - g.box.y0, 8);
      ctx.stroke();
      ctx.restore();
    }
    var sc = Math.min(rw * 0.32, (g.box.y1 - g.box.y0) * 0.25);
    cnDrawSection(g.rightCx, g.rightCy + g.h * 0.02, sc, e, reveal, a);
    cnSectionLabel(g, alphaDeg, e, a, opt);
    if (opt.caption) {
      cnNote(opt.caption, W / 2, g.box.y1 + cnAxisFs() * 1.1, a * 0.9, {
        size: cnAxisFs(), maxWidth: W * 0.9
      });
    }
  }
  /* ================================================================== */
  /* Scene 2：二つの焦点がつくる「楕円」と惑星                            */
  /* ================================================================== */
  function cnEllipseGeo(e) {
    var box = cnBox(), w = box.x1 - box.x0, h = box.y1 - box.y0;
    var narrow = cnNarrow();
    var sideW = (!narrow && cnWide()) ? w * 0.23 : 0;
    var areaW = w - sideW;
    var cx = box.x0 + areaW * 0.50;
    var cy = box.y0 + h * 0.54;
    var s = Math.min(areaW * 0.42 / 3.0, h * 0.39 / 3.0);
    var b = 3 * Math.sqrt(Math.max(0.02, 1 - e * e));
    return {
      box: box, w: w, h: h, narrow: narrow, sideW: sideW, areaW: areaW,
      cx: cx, cy: cy, s: s, e: e, a: 3, c: 3 * e, b: b,
      X: function (x) { return cx + x * s; },
      Y: function (y) { return cy - y * s; }
    };
  }

  function cnEllipseFrame(g, a, opt) {
    opt = opt || {};
    var f = fx();
    /* 座標軸 */
    cnLine(g.X(-3.55), g.cy, g.X(3.55), g.cy, a * 0.35,
      { width: 1, dash: [4, 5], seed: 501, jitter: 0 });
    cnLine(g.cx, g.Y(3.0), g.cx, g.Y(-3.0), a * 0.35,
      { width: 1, dash: [4, 5], seed: 502, jitter: 0 });
    /* 楕円 */
    cnEllipse(g.cx, g.cy, g.a * g.s, g.b * g.s, a, {
      color: opt.color || C.ink, width: opt.width || Math.max(1.7, 2.0 * f), seed: 503
    });
    /* 焦点 */
    cnDot(g.X(-g.c), g.cy, Math.max(2.6, 3.2 * f), C.indigo, a);
    cnDot(g.X(g.c), g.cy, Math.max(2.6, 3.2 * f), C.verm, a);
    text('F₁', g.X(-g.c), g.cy + cnAxisFs() * 1.55, {
      size: cnAxisFs(), color: C.indigo, alpha: a, weight: 700, maxWidth: 30
    });
    text('F₂', g.X(g.c), g.cy + cnAxisFs() * 1.55, {
      size: cnAxisFs(), color: C.verm, alpha: a, weight: 700, maxWidth: 30
    });
    /* 中心と長半径 */
    cnLine(g.cx, g.cy, g.X(g.a), g.cy, a * 0.45, {
      color: C.light, width: Math.max(1, 1.2 * f), seed: 504, dash: [2, 4]
    });
    cnNote('a', (g.cx + g.X(g.a)) / 2, g.cy - cnAxisFs() * 0.95, a * 0.8, {
      size: cnAxisFs(), color: C.light, maxWidth: 30
    });
    cnDot(g.cx, g.cy, 2.0, C.light, a * 0.7);
  }

  /* 楕円上の点（θ）と、焦点からの距離 */
  function cnEllipsePoint(g, th) {
    return [g.X(g.a * Math.cos(th)), g.Y(g.b * Math.sin(th))];
  }
  function cnDist(ax, ay, bx, by) {
    var dx = ax - bx, dy = ay - by;
    return Math.sqrt(dx * dx + dy * dy);
  }

  function cnEllipseValues(g, th) {
    var p = cnEllipsePoint(g, th);
    var f1 = [g.X(-g.c), g.cy], f2 = [g.X(g.c), g.cy];
    return {
      p: p,
      d1: cnDist(p[0], p[1], f1[0], f1[1]) / g.s,
      d2: cnDist(p[0], p[1], f2[0], f2[1]) / g.s
    };
  }

  /* 右（狭幅は下）の数値パネル */
  function cnEllipseSide(g, e, vals, a, opt) {
    opt = opt || {};
    if (g.narrow || g.sideW < 40) return;
    var x = g.box.x1 - g.sideW * 0.5;
    var y0 = g.box.y0 + g.h * (opt.hideE ? 0.30 : 0.24);
    var gap = Math.min(g.h * 0.095, 36);
    var rowBase = opt.hideE ? 0.4 : 1.7;
    if (!opt.hideE) {
      cnNote('離心率 e', x, y0 - gap * 0.95, a * 0.85, { size: cnAxisFs(), maxWidth: g.sideW });
      cnNum(e.toFixed(2), x, y0 + gap * 0.1, a, {
        size: cnNumFs() * 1.15, color: C.ink, maxWidth: g.sideW
      });
    }
    var rows = [
      ['PF₁', vals ? vals.d1.toFixed(2) : '—', C.indigo],
      ['PF₂', vals ? vals.d2.toFixed(2) : '—', C.verm],
      ['合計', vals ? (vals.d1 + vals.d2).toFixed(2) : '6.00', C.ink]
    ];
    for (var i = 0; i < rows.length; i++) {
      text(rows[i][0], x - g.sideW * 0.16, y0 + gap * (rowBase + i), {
        size: cnAxisFs(), color: C.light, alpha: a, align: 'right', maxWidth: g.sideW * 0.4
      });
      text(rows[i][1], x + g.sideW * 0.13, y0 + gap * (rowBase + i), {
        size: cnNumFs(), color: rows[i][2], alpha: a, weight: 700,
        align: 'left', maxWidth: g.sideW * 0.44
      });
    }
    if (!cnShort()) {
      cnNote(opt.sumNote || '合計はいつも 2a = 6.0', x, y0 + gap * (rowBase + 3.2), a * 0.85, {
        size: cnAxisFs(), color: C.verm, maxWidth: g.sideW * 0.94
      });
    }
  }

  /* 1-1：糸と鉛筆で楕円を描く */
  function cnDrawString(a) {
    var g = cnEllipseGeo(0.60);
    var f = fx();
    cnTop2(a, '二つの焦点からの距離の和は、いつも同じ', '距離の和は、いつも同じ',
      'PF₁ + PF₂ = 糸の長さ 6.0（一定）');
    cnEllipseFrame(g, a);

    var th0 = -Math.PI / 2;
    var p = clamp(S.cn2Draw, 0, 1);
    var th = th0 + Math.PI * 2 * p;
    /* 鉛筆が描いた弧 */
    if (p > 0.01) {
      var pts = cnEllipsePts(g.cx, g.cy, g.a * g.s, g.b * g.s, th0, th, 72);
      cnPoly(pts, a, { color: C.verm, width: Math.max(1.8, 2.2 * f), seed: 511 });
    }
    var v = cnEllipseValues(g, th);
    var f1 = [g.X(-g.c), g.cy], f2 = [g.X(g.c), g.cy];
    /* 2本の糸（藍・朱） */
    cnLine(f1[0], f1[1], v.p[0], v.p[1], a * 0.92, {
      color: C.indigo, width: Math.max(1.4, 1.7 * f), seed: 512
    });
    cnLine(f2[0], f2[1], v.p[0], v.p[1], a * 0.92, {
      color: C.verm, width: Math.max(1.4, 1.7 * f), seed: 513
    });
    /* 鉛筆（小さな四角） */
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = '#FBF9F2';
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = Math.max(1, 1.2 * f);
    ctx.fillRect(v.p[0] - 4, v.p[1] - 4, 8, 8);
    ctx.strokeRect(v.p[0] - 4, v.p[1] - 4, 8, 8);
    ctx.restore();
    text('P', v.p[0] + cnAxisFs() * 1.1, v.p[1] - cnAxisFs() * 1.0, {
      size: cnAxisFs(), color: C.ink, alpha: a, weight: 700, maxWidth: 24
    });

    cnEllipseSide(g, g.e, v, a, { hideE: true, sumNote: '糸の長さ = 6.0' });
    var mid1 = [(f1[0] + v.p[0]) / 2, (f1[1] + v.p[1]) / 2];
    var mid2 = [(f2[0] + v.p[0]) / 2, (f2[1] + v.p[1]) / 2];
    if (!g.narrow) {
      cnNum(v.d1.toFixed(1), mid1[0] - 10, mid1[1], a * 0.95, {
        size: cnNumFs(), color: C.indigo, maxWidth: 46
      });
      cnNum(v.d2.toFixed(1), mid2[0] + 10, mid2[1], a * 0.95, {
        size: cnNumFs(), color: C.verm, maxWidth: 46
      });
    }
  }

  /* 1-2：太陽を焦点に置いた惑星軌道 */
  function cnDrawKepler(a) {
    var g = cnEllipseGeo(0.62);
    var f = fx();
    cnTop2(a, '惑星の軌道は、太陽を焦点に置いた楕円', '太陽は楕円の焦点',
      '太陽は一方の焦点。惑星は楕円を巡る');
    cnEllipseFrame(g, a, { color: C.light, width: Math.max(1.2, 1.4 * f) });

    /* 太陽（F1） */
    var sx = g.X(-g.c), sy = g.cy;
    var sr = Math.max(9, 15 * clamp(fx(), 0.9, 1.3));
    ctx.save();
    ctx.globalAlpha = a * 0.20;
    ctx.fillStyle = C.verm;
    ctx.beginPath();
    ctx.arc(sx, sy, sr * 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    cnDot(sx, sy, sr * 0.62, C.verm, a);
    var i;
    for (i = 0; i < 8; i++) {
      var ang = i * Math.PI / 4;
      cnLine(sx + Math.cos(ang) * sr * 0.95, sy + Math.sin(ang) * sr * 0.95,
        sx + Math.cos(ang) * sr * 1.30, sy + Math.sin(ang) * sr * 1.30, a * 0.75, {
          color: C.verm, width: 1.2, seed: 520 + i, jitter: 0
        });
    }
    text('太陽', sx, sy + sr * 1.95, {
      size: cnAxisFs(), color: C.verm, alpha: a, weight: 700, maxWidth: 60
    });

    /* 惑星（周回） */
    var orb = clamp(S.cn2Orbit, 0, 1);
    var th = 0.55 + orb * Math.PI * 2 * 1.55;
    var v = cnEllipseValues(g, th);
    /* 軌跡（直近の弧） */
    var trail = cnEllipsePts(g.cx, g.cy, g.a * g.s, g.b * g.s,
      th - 0.9, th, 30);
    cnPoly(trail, a * 0.55, { color: C.indigo, width: Math.max(1.3, 1.6 * f), seed: 521 });
    cnDot(v.p[0], v.p[1], Math.max(3.4, 4.4 * f), C.indigo, a);
    cnLine(g.X(-g.c), g.cy, v.p[0], v.p[1], a * 0.45, {
      color: C.light, width: 1, seed: 522, dash: [3, 5]
    });
    text('惑星', v.p[0], v.p[1] - cnAxisFs() * 1.7, {
      size: cnAxisFs(), color: C.indigo, alpha: a, weight: 700, maxWidth: 60
    });

    /* 公転の向き */
    var mid = cnEllipsePoint(g, th + 0.55);
    cnArrow(v.p[0], v.p[1], mid[0], mid[1], a * 0.65, C.verm,
      Math.max(1.1, 1.3 * f));
    if (!g.narrow && !cnShort()) {
      cnNote('焦点がずれるほど、軌道は細長くなる（離心率）',
        g.cx, g.box.y1 - g.h * 0.02, a * 0.8, {
          size: cnAxisFs(), maxWidth: g.areaW * 0.94
        });
    }
  }

  /* 1-3：離心率スライダー（体験） */
  function cnDrawEllipsePlay(a) {
    var e = clamp(S.cneE, 0, 0.85);
    var g = cnEllipseGeo(e);
    cnTop2(a, 'つぶれ具合（離心率）で、円から彗星軌道まで', '離心率で形が変わる',
      'e = 0 が円、1 に近いほど細長い');
    cnEllipseFrame(g, a);
    var th = -0.85;
    var v = cnEllipseValues(g, th);
    var f1 = [g.X(-g.c), g.cy], f2 = [g.X(g.c), g.cy];
    cnLine(f1[0], f1[1], v.p[0], v.p[1], a * 0.85, {
      color: C.indigo, width: Math.max(1.4, 1.7 * fx()), seed: 531
    });
    cnLine(f2[0], f2[1], v.p[0], v.p[1], a * 0.85, {
      color: C.verm, width: Math.max(1.4, 1.7 * fx()), seed: 532
    });
    cnDot(v.p[0], v.p[1], Math.max(3, 3.8 * fx()), C.ink, a);
    if (!g.narrow) {
      var mid1 = [(f1[0] + v.p[0]) / 2, (f1[1] + v.p[1]) / 2];
      var mid2 = [(f2[0] + v.p[0]) / 2, (f2[1] + v.p[1]) / 2];
      cnNum(v.d1.toFixed(1), mid1[0] - 10, mid1[1], a * 0.95, {
        size: cnNumFs(), color: C.indigo, maxWidth: 46
      });
      cnNum(v.d2.toFixed(1), mid2[0] + 10, mid2[1], a * 0.95, {
        size: cnNumFs(), color: C.verm, maxWidth: 46
      });
    }
    cnEllipseSide(g, e, v, a);
    /* 常に一定であることを強調 */
    cnChip(g.cx, g.box.y1 - g.h * 0.035,
      Math.min(g.areaW * (g.narrow ? 0.72 : 0.34), 260),
      Math.max(24, cnNumFs() * 1.8),
      'PF₁ + PF₂ = 6.0（一定）', a, {
        color: C.verm, size: g.narrow ? Math.max(9.5, cnAxisFs() * 0.92) : cnNumFs() * 0.95
      });
  }

  /* 1-4：楕円の部屋のささやき（音の反射） */
  function cnDrawWhisper(a) {
    var g = cnEllipseGeo(0.68);
    var f = fx();
    cnTop2(a, '一つの焦点の声は、もう一つの焦点へ集まる', '焦点から焦点へ音が集まる',
      '壁で反射した音が F₂ に集まる（ささやきの回廊）');
    /* 壁（二重の楕円） */
    cnEllipse(g.cx, g.cy, g.a * g.s, g.b * g.s, a, {
      width: Math.max(2.2, 2.8 * f), seed: 541
    });
    cnEllipse(g.cx, g.cy, (g.a * g.s) - Math.max(5, 7 * f), (g.b * g.s) - Math.max(4, 6 * f),
      a * 0.45, { width: 1.1, seed: 542 });

    var f1 = [g.X(-g.c), g.cy], f2 = [g.X(g.c), g.cy];
    var ths = [2.25, 2.62, 3.00, 3.42, 3.80];
    var p = clamp(S.cn2Whisper, 0, 1);
    var i;
    for (i = 0; i < ths.length; i++) {
      var since = clamp(p * (ths.length + 0.6) - i, 0, 1);
      if (since <= 0.01) continue;
      var q = cnEllipsePoint(g, ths[i]);
      var leg1 = clamp(since / 0.55, 0, 1);
      var leg2 = clamp((since - 0.45) / 0.55, 0, 1);
      /* F1 → 壁 */
      var m1 = [lerp(f1[0], q[0], leg1), lerp(f1[1], q[1], leg1)];
      cnPoly([f1, m1], a * 0.9, {
        color: C.indigo, width: Math.max(1.2, 1.5 * f), seed: 550 + i
      });
      /* 壁 → F2 */
      if (leg2 > 0.01) {
        var m2 = [lerp(q[0], f2[0], leg2), lerp(q[1], f2[1], leg2)];
        cnPoly([q, m2], a * 0.9, {
          color: C.verm, width: Math.max(1.2, 1.5 * f), seed: 560 + i
        });
      }
      if (since > 0.9) cnDot(q[0], q[1], Math.max(1.8, 2.2 * f), C.verm, a * 0.9);
    }
    /* 話す人と聞く人 */
    cnDot(f1[0], f1[1], Math.max(3, 3.8 * f), C.indigo, a);
    cnDot(f2[0], f2[1], Math.max(3, 3.8 * f), C.verm, a);
    text('ささやく', f1[0], f1[1] - g.b * g.s * 0.10, {
      size: cnAxisFs(), color: C.indigo, alpha: a, weight: 700, maxWidth: 70
    });
    text('よく聞こえる', f2[0], f2[1] - g.b * g.s * 0.10, {
      size: cnAxisFs(), color: C.verm, alpha: a, weight: 700, maxWidth: 80
    });
    if (!g.narrow && !cnShort()) {
      cnNote('医療の結石破砕も、楕円の焦点に衝撃波を集める仕組み',
        g.cx, g.box.y1 - g.h * 0.015, a * 0.85, {
          size: cnAxisFs(), maxWidth: g.areaW * 0.95
        });
    }
  }

  /* ================================================================== */
  /* Scene 3：時間差で位置を突き止める「双曲線」                          */
  /* ================================================================== */
  function cnHyperGeo() {
    var box = cnBox(), w = box.x1 - box.x0, h = box.y1 - box.y0;
    var narrow = cnNarrow();
    var sideW = (!narrow && cnWide()) ? w * 0.23 : 0;
    var areaW = w - sideW;
    var cx = box.x0 + areaW * 0.50;
    var cy = box.y0 + h * 0.53;
    var s = Math.min(areaW * 0.40 / 6.0, h * 0.39 / 3.5);
    return {
      box: box, w: w, h: h, narrow: narrow, sideW: sideW, areaW: areaW,
      cx: cx, cy: cy, s: s,
      X: function (x) { return cx + x * s; },
      Y: function (y) { return cy - y * s; }
    };
  }

  /* 焦点 F1・F2（数学座標）と |差| = 2aAbs の双曲線の1枝。
     sign=+1 は F2 に近い側、-1 は F1 に近い側 */
  function cnHyperMathPts(f1, f2, aAbs, sign, tMax, N) {
    var mx = (f1[0] + f2[0]) / 2, my = (f1[1] + f2[1]) / 2;
    var dx = f2[0] - f1[0], dy = f2[1] - f1[1];
    var d = Math.sqrt(dx * dx + dy * dy) || 1;
    var c = d / 2;
    var ux = dx / d, uy = dy / d, vx = -uy, vy = ux;
    var aa = Math.min(Math.max(aAbs, 0.02), c * 0.995);
    var b = Math.sqrt(Math.max(0.0001, c * c - aa * aa));
    var pts = [], i, t, x, y;
    for (i = 0; i <= N; i++) {
      t = -tMax + 2 * tMax * i / N;
      x = sign * aa * Math.cosh(t);
      y = b * Math.sinh(t);
      pts.push([mx + ux * x + vx * y, my + uy * x + vy * y]);
    }
    return { pts: pts, a: aa, b: b, c: c, ux: ux, uy: uy, vx: vx, vy: vy, mx: mx, my: my };
  }

  /* 垂直二等分線（数学座標） */
  function cnBisectorPts(f1, f2, len) {
    var mx = (f1[0] + f2[0]) / 2, my = (f1[1] + f2[1]) / 2;
    var dx = f2[0] - f1[0], dy = f2[1] - f1[1];
    var d = Math.sqrt(dx * dx + dy * dy) || 1;
    var vx = -dy / d, vy = dx / d;
    return [[mx - vx * len, my - vy * len], [mx + vx * len, my + vy * len]];
  }

  function cnHyperAxes(g, a) {
    cnLine(g.X(-5.6), g.cy, g.X(5.6), g.cy, a * 0.30,
      { width: 1, dash: [4, 5], seed: 601, jitter: 0 });
    cnLine(g.cx, g.Y(-3.2), g.cx, g.Y(3.2), a * 0.30,
      { width: 1, dash: [4, 5], seed: 602, jitter: 0 });
  }

  function cnStation(g, x, y, label, color, a) {
    var f = fx();
    var px = g.X(x), py = g.Y(y);
    cnDot(px, py, Math.max(3.2, 4.0 * f), color, a);
    text(label, px, py - Math.max(10, 12 * f), {
      size: cnAxisFs(), color: color, alpha: a, weight: 700, maxWidth: 70
    });
    return [px, py];
  }

  /* 2-1：距離の差が一定 → 双曲線 */
  function cnDrawDiff(a) {
    var g = cnHyperGeo();
    var f = fx();
    cnTop2(a, '距離の「差」が一定な点を集めると双曲線', '距離の差が一定＝双曲線',
      '|PF₁ − PF₂| = 2a（一定）');
    cnHyperAxes(g, a);
    var F1 = [-3, 0], F2 = [3, 0];
    cnStation(g, -3, 0, 'F₁', C.indigo, a);
    cnStation(g, 3, 0, 'F₂', C.verm, a);

    /* 双曲線（右の枝：電波の話の前なので2焦点からの線分2本のみを表示） */
    var i;
    var h = cnHyperMathPts(F1, F2, 1.4, 1, 1.45, 72);
    var n = Math.round(h.pts.length * clamp(S.cn3Hyper, 0, 1));
    var pts = [];
    for (i = 0; i < n; i++) pts.push([g.X(h.pts[i][0]), g.Y(h.pts[i][1])]);
    cnPoly(pts, a, { color: C.verm, width: Math.max(1.7, 2.1 * f), seed: 611 });
    /* 点 P（枝の上をゆっくり動き、2焦点からの距離と差をリアルタイム表示） */
    var chipStr = '2つの焦点からの距離の差 ＝ 2.8（一定）';
    if (S.cn3Hyper > 0.15) {
      var uSlide = clamp((S.cn3Hyper - 0.15) / 0.85, 0, 1);
      var idxP = Math.round(lerp(h.pts.length * 0.54, h.pts.length * 0.86, uSlide));
      idxP = clamp(idxP, 0, h.pts.length - 1);
      var p0 = h.pts[idxP];
      var px = g.X(p0[0]), py = g.Y(p0[1]);
      var d1 = cnDist(p0[0], p0[1], F1[0], F1[1]);
      var d2 = cnDist(p0[0], p0[1], F2[0], F2[1]);
      var diff = Math.abs(d1 - d2);
      cnDot(px, py, Math.max(3.2, 4.0 * f), C.verm, a);
      text('P', px + cnAxisFs() * 0.9, py - cnAxisFs() * 0.9, {
        size: cnAxisFs(), color: C.ink, alpha: a, weight: 700, maxWidth: 24
      });
      cnLine(g.X(-3), g.cy, px, py, a * 0.85, {
        color: C.indigo, width: Math.max(1.3, 1.6 * f), seed: 612, dash: [4, 4]
      });
      cnLine(g.X(3), g.cy, px, py, a * 0.85, {
        color: C.verm, width: Math.max(1.3, 1.6 * f), seed: 613, dash: [4, 4]
      });
      if (!g.narrow) {
        cnNum(d1.toFixed(1), (g.X(-3) + px) / 2 - 6, (g.cy + py) / 2 - cnAxisFs() * 1.1, a, {
          size: cnNumFs(), color: C.indigo, maxWidth: 52
        });
        cnNum(d2.toFixed(1), (g.X(3) + px) / 2 + 16, (g.cy + py) / 2 + cnAxisFs() * 0.6, a, {
          size: cnNumFs(), color: C.verm, maxWidth: 52
        });
      }
      chipStr = 'PF₁ − PF₂ = ' + d1.toFixed(1) + ' − ' + d2.toFixed(1) + ' = ' + diff.toFixed(1);
    }
    cnChip(g.cx, g.box.y1 - g.h * 0.02,
      Math.min(g.areaW * (g.narrow ? 0.88 : 0.46), 340), Math.max(26, cnNumFs() * 1.8),
      chipStr, a, {
        color: C.verm, size: g.narrow ? cnAxisFs() : cnNumFs() * 0.95
      });
  }

  /* 2-2：双曲線の2つのカーブと漸近線 */
  function cnDrawEq(a) {
    var g = cnHyperGeo();
    var f = fx();
    cnTop2(a, '双曲線は遠くで、二本の直線（漸近線）に近づく', '遠くで漸近線に近づく',
      'どこまで伸ばしても、斜めの点線に限りなく近づく');
    cnHyperAxes(g, a);
    var F1 = [-3, 0], F2 = [3, 0];
    cnStation(g, -3, 0, 'F₁', C.indigo, a * 0.9);
    cnStation(g, 3, 0, 'F₂', C.verm, a * 0.9);

    var av = 1.8, bv = Math.sqrt(9 - av * av);
    var rev = clamp(S.cn3EqCurve, 0, 1);
    var i, k;
    for (k = -1; k <= 1; k += 2) {
      var hh = cnHyperMathPts(F1, F2, av, k, 1.25, 64);
      var n = Math.round(hh.pts.length * rev);
      var pts = [];
      for (i = 0; i < n; i++) pts.push([g.X(hh.pts[i][0]), g.Y(hh.pts[i][1])]);
      cnPoly(pts, a, {
        color: k > 0 ? C.verm : C.indigo, width: Math.max(1.7, 2.1 * f), seed: 621 + k
      });
    }
    /* 漸近線 */
    var asA = clamp(S.cn3Asym, 0, 1);
    if (asA > 0.01) {
      var len = 5.6 * asA;
      cnLine(g.X(-len), g.Y(-bv / av * len), g.X(len), g.Y(bv / av * len), a * 0.82, {
        color: C.ink, width: Math.max(1.2, 1.4 * f), seed: 631, dash: [6, 5]
      });
      cnLine(g.X(-len), g.Y(bv / av * len), g.X(len), g.Y(-bv / av * len), a * 0.82, {
        color: C.ink, width: Math.max(1.2, 1.4 * f), seed: 632, dash: [6, 5]
      });
      if (!g.narrow && !cnShort()) {
        text('漸近線（ガイドの直線）', g.X(3.3), g.Y(bv / av * 3.3) + cnAxisFs() * 1.9, {
          size: cnAxisFs(), color: C.ink, alpha: a * 0.92, weight: 700, maxWidth: 150
        });
      }
    }
    /* 要点カード（未定義記号を使わず特徴を明示） */
    var cardA = clamp(S.cn3EqForm, 0, 1);
    if (cardA > 0.01) {
      var cw = Math.min(g.areaW * (g.narrow ? 0.92 : 0.52), 380);
      var ch = Math.max(34, cnNumFs() * 2.3);
      var cy = g.box.y0 + ch * 0.56;
      ctx.save();
      ctx.globalAlpha = a * cardA * 0.94;
      roundRectPath(g.cx - cw / 2, cy - ch / 2, cw, ch, 8);
      ctx.fillStyle = '#FBF9F2';
      ctx.fill();
      ctx.strokeStyle = 'rgba(34,34,34,.22)';
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.restore();
      text('向かい合う2つのカーブ ＋ X字の漸近線', g.cx, cy, {
        size: Math.max(12, cnNumFs() * 0.92), color: C.ink, alpha: a * cardA,
        weight: 700, maxWidth: cw - 14
      });
    }
    cnNote('遠くへ行くほど、2本の漸近線に限りなく近づく', g.cx,
      g.box.y1 - g.h * 0.02, a * 0.88, {
        size: cnAxisFs(), maxWidth: g.areaW * 0.94
      });
  }

  /* 2-3：到達時間差（a）のスライダー */
  function cnDrawHyperPlay(a) {
    var g = cnHyperGeo();
    var f = fx();
    var av = clamp(S.cnhA, -2.6, 2.6);
    var absA = Math.abs(av);
    cnTop2(a, '電波の時間差 ＝ 2つの局からの距離の差', '時間差で双曲線が動く',
      '電波は一定の速さで届く → 時間差がそのまま距離の差になる');
    cnHyperAxes(g, a);
    cnStation(g, -3, 0, 'F₁（受信局1）', C.indigo, a);
    cnStation(g, 3, 0, 'F₂（受信局2）', C.verm, a);

    /* 電波の波紋（cn3-play 以降のみ控えめに表示） */
    var wi;
    for (wi = 1; wi <= 3; wi++) {
      var wr = wi * 1.45 * g.s;
      ctx.save();
      ctx.globalAlpha = a * (0.20 - wi * 0.045);
      ctx.setLineDash([4, 5]);
      ctx.lineWidth = 1.1;
      ctx.strokeStyle = C.indigo;
      ctx.beginPath();
      ctx.arc(g.X(-3), g.cy, wr, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = C.verm;
      ctx.beginPath();
      ctx.arc(g.X(3), g.cy, wr, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    var col = av >= 0 ? C.verm : C.indigo;
    if (absA < 0.05) {
      var bp = cnBisectorPts([-3, 0], [3, 0], 3.1);
      cnLine(g.X(bp[0][0]), g.Y(bp[0][1]), g.X(bp[1][0]), g.Y(bp[1][1]), a, {
        color: C.ink, width: Math.max(1.7, 2.1 * f), seed: 641
      });
      cnNote('時間差 0 → 2局の真ん中（垂直二等分線）', g.cx, g.box.y1 - g.h * 0.02, a, {
        size: cnAxisFs(), maxWidth: g.areaW * 0.9
      });
    } else {
      var sign = av > 0 ? 1 : -1;
      var hh = cnHyperMathPts([-3, 0], [3, 0], absA, sign, 1.35, 76);
      var pts = [], i;
      for (i = 0; i < hh.pts.length; i++) pts.push([g.X(hh.pts[i][0]), g.Y(hh.pts[i][1])]);
      cnPoly(pts, a, { color: col, width: Math.max(1.8, 2.2 * f), seed: 642 });
      /* 近い方の局を強調 */
      var near = sign > 0 ? 3 : -3;
      cnDot(g.X(near), g.cy, Math.max(5, 6.5 * f), col, a * 0.30);
      cnChip(g.cx, g.box.y1 - g.h * 0.02,
        Math.min(g.areaW * (g.narrow ? 0.88 : 0.48), 360), Math.max(24, cnNumFs() * 1.7),
        (sign > 0 ? 'F₂ に近い側' : 'F₁ に近い側') + '　距離の差 = ' + (2 * absA).toFixed(1),
        a, {
          color: col, size: g.narrow ? cnAxisFs() : cnNumFs() * 0.92
        });
    }
  }

  /* 2-4：第3の局を足して1点に絞る */
  function cnDrawLocate(a) {
    var g = cnHyperGeo();
    var f = fx();
    cnTop2(a, 'もう一つの局を足すと、交点の1点に絞られる', '2本の双曲線で1点に絞る',
      'GPS・落雷位置・船や飛行機の測位');
    cnHyperAxes(g, a);
    var F1 = [-3, 0], F2 = [3, 0], F3 = [2.4, 3.2];
    var P = [0.6, 2.4];
    var a1 = (cnDist(P[0], P[1], F1[0], F1[1]) - cnDist(P[0], P[1], F2[0], F2[1])) / 2;
    var a2 = (cnDist(P[0], P[1], F2[0], F2[1]) - cnDist(P[0], P[1], F3[0], F3[1])) / 2;
    cnStation(g, F1[0], F1[1], 'F₁', C.indigo, a);
    cnStation(g, F2[0], F2[1], 'F₂', C.verm, a);

    /* 1本目（朱） */
    var h1 = cnHyperMathPts(F1, F2, Math.abs(a1), 1, 1.35, 64);
    var pts1 = [], i;
    for (i = 0; i < h1.pts.length; i++) pts1.push([g.X(h1.pts[i][0]), g.Y(h1.pts[i][1])]);
    cnPoly(pts1, a * 0.9, { color: C.verm, width: Math.max(1.6, 1.9 * f), seed: 651 });

    /* 第3の局と2本目（藍） */
    var f3a = clamp(S.cn3Locate, 0, 1);
    if (f3a > 0.01) {
      cnStation(g, F3[0], F3[1], 'F₃', C.indigo, a * f3a);
      var h2 = cnHyperMathPts(F2, F3, Math.abs(a2), 1, 1.35, 64);
      var n = Math.round(h2.pts.length * clamp((f3a - 0.15) / 0.55, 0, 1));
      var pts2 = [];
      for (i = 0; i < n; i++) pts2.push([g.X(h2.pts[i][0]), g.Y(h2.pts[i][1])]);
      cnPoly(pts2, a * 0.9, { color: C.indigo, width: Math.max(1.6, 1.9 * f), seed: 652 });
    }
    /* 交点（発信源） */
    var pa = clamp((f3a - 0.6) / 0.4, 0, 1);
    if (pa > 0.01) {
      var px = g.X(P[0]), py = g.Y(P[1]);
      ctx.save();
      ctx.globalAlpha = a * pa * 0.16;
      ctx.fillStyle = C.verm;
      ctx.beginPath();
      ctx.arc(px, py, Math.max(13, 17 * f), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      cnDot(px, py, Math.max(3.4, 4.2 * f), C.verm, a * pa);
      text('発信源', px, py - cnAxisFs() * 2.1, {
        size: cnAxisFs(), color: C.verm, alpha: a * pa, weight: 700, maxWidth: 80
      });
    }
    if (!g.narrow && !cnShort()) {
      cnNote('2本の双曲線の交点＝位置が1点に決まる',
        g.cx, g.box.y1 - g.h * 0.015, a * 0.85, {
          size: cnAxisFs(), maxWidth: g.areaW * 0.95
        });
    }
  }
  /* ================================================================== */
  /* Scene 4：中心からの距離と角度で描く「極座標」                        */
  /* ================================================================== */
  function cnPolarGeo(maxR) {
    var box = cnBox(), w = box.x1 - box.x0, h = box.y1 - box.y0;
    var narrow = cnNarrow();
    var sideW = (!narrow && cnWide()) ? w * 0.25 : 0;
    var areaW = w - sideW;
    var cx = box.x0 + areaW * 0.50;
    var cy = box.y0 + h * 0.53;
    var s = Math.min(areaW * 0.43 / maxR, h * 0.40 / maxR);
    return {
      box: box, w: w, h: h, narrow: narrow, sideW: sideW, areaW: areaW,
      cx: cx, cy: cy, s: s, maxR: maxR,
      P: function (r, th) { return [cx + Math.cos(th) * r * s, cy - Math.sin(th) * r * s]; }
    };
  }

  function cnPolarGrid(g, a, opt) {
    opt = opt || {};
    var f = fx();
    var i, r;
    var rings = opt.rings || [1, 2];
    for (i = 0; i < rings.length; i++) {
      r = rings[i];
      ctx.save();
      ctx.globalAlpha = a * 0.28;
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(g.cx, g.cy, r * g.s, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    var R = g.maxR * 0.98;
    for (i = 0; i < 12; i++) {
      var th = i * Math.PI / 6;
      cnLine(g.cx, g.cy, g.cx + Math.cos(th) * R * g.s, g.cy - Math.sin(th) * R * g.s,
        a * 0.13, { width: 1, seed: 701 + i, jitter: 0 });
    }
    /* 軸と基準角度の目盛り（横軸端にθ・縦軸端にrを貼っていた誤表記を撤去） */
    cnLine(g.cx, g.cy, g.cx + R * g.s, g.cy, a * 0.45,
      { width: 1.2, seed: 720, jitter: 0 });
    cnLine(g.cx, g.cy, g.cx, g.cy - R * g.s, a * 0.35,
      { width: 1.0, seed: 721, jitter: 0 });
    cnDot(g.cx, g.cy, 2.0, C.ink, a * 0.8);
    if (!g.narrow && !cnShort()) {
      text('0°', g.cx + R * g.s + 14, g.cy, {
        size: cnAxisFs(), color: C.light, alpha: a * 0.85, maxWidth: 32
      });
      text('90°', g.cx, g.cy - R * g.s - 10, {
        size: cnAxisFs(), color: C.light, alpha: a * 0.85, maxWidth: 36
      });
      text('180°', g.cx - R * g.s - 18, g.cy, {
        size: cnAxisFs(), color: C.light, alpha: a * 0.85, maxWidth: 42
      });
    }
  }

  /* 極座標の曲線（r(theta) の関数）を、θ の範囲で途中まで描く */
  function cnPolarCurve(g, fn, th0, th1, reveal, a, opt) {
    opt = opt || {};
    var N = 240, i, n = Math.max(2, Math.round(N * clamp(reveal, 0, 1)));
    var pts = [];
    for (i = 0; i <= n; i++) {
      var th = lerp(th0, th1, i / N);
      var r = fn(th);
      pts.push(g.P(r, th));
    }
    cnPoly(pts, a, {
      color: opt.color || C.verm,
      width: opt.width || Math.max(1.7, 2.1 * fx()),
      seed: opt.seed || 731,
      jitter: 0.16
    });
  }

  /* 3-1：極座標グリッドとアルキメデス螺旋 */
  function cnDrawPolar(a) {
    var g = cnPolarGeo(2.9);
    var f = fx();
    cnTop2(a, '距離 r と角度 θ で描くのが極座標', '距離と角度で描く',
      '中心からの距離 r と、基準線からの角度 θ で位置が決まる');
    cnPolarGrid(g, a, { rings: [1, 2] });
    cnPolarCurve(g, function (th) { return 0.15 * th; }, 0, Math.PI * 6,
      S.cn4Spiral, a, { color: C.verm, seed: 732 });
    /* 動径線（「距離 r」）と角度弧（「角度 θ」）を正しく表示 */
    if (S.cn4Spiral > 0.02) {
      var th = Math.PI * 6 * clamp(S.cn4Spiral, 0, 1);
      var r = 0.15 * th;
      var p = g.P(r, th);
      cnLine(g.cx, g.cy, p[0], p[1], a * 0.85, {
        color: C.indigo, width: Math.max(1.4, 1.7 * f), seed: 733
      });
      cnDot(p[0], p[1], Math.max(2.6, 3.2 * f), C.verm, a);
      var angMod = th % (Math.PI * 2);
      if (angMod < 0.25) angMod = 0.5;
      var arcR = Math.min(r * g.s * 0.55, g.s * 0.65);
      if (arcR > 8) {
        cnArc(g.cx, g.cy, arcR, 0, -angMod, C.verm, a * 0.9, Math.max(1.3, 1.5 * f));
        if (!g.narrow) {
          var midA = angMod * 0.5;
          text('角度 θ', g.cx + Math.cos(midA) * (arcR + cnAxisFs() * 1.6),
            g.cy - Math.sin(midA) * (arcR + cnAxisFs() * 1.4), {
              size: cnAxisFs(), color: C.verm, alpha: a * 0.95, weight: 700, maxWidth: 64
            });
        }
      }
      if (!g.narrow && r > 0.45) {
        var mr = r * 0.55;
        var mp = g.P(mr, th);
        text('距離 r', mp[0] + cnAxisFs() * 0.8, mp[1] - cnAxisFs() * 1.0, {
          size: cnAxisFs(), color: C.indigo, alpha: a * 0.95, weight: 700, maxWidth: 64
        });
      }
    }
    var sx = g.box.x0 + g.areaW * 0.50;
    text('r = 0.15 θ', sx, g.box.y0 + g.h * 0.05, {
      size: cnNumFs(), color: C.ink, alpha: a, weight: 700,
      family: MATH_FONT, maxWidth: g.areaW * 0.5
    });
    if (!g.narrow && !cnShort()) {
      cnNote('中心からの距離 r が、回った角度 θ に比例して伸びる',
        g.cx, g.box.y1 - g.h * 0.01, a * 0.85, {
          size: cnAxisFs(), maxWidth: g.areaW * 0.95
        });
    }
  }

  /* 3-2：指向性マイクのカージオイド */
  function cnDrawMic(a) {
    var g = cnPolarGeo(2.15);
    var f = fx();
    cnTop2(a, 'マイクの拾う範囲は、ハート型のカージオイド', 'マイクの拾う範囲＝ハート型',
      'r = 1 + cos θ（正面0°は大きく拾い、後ろ180°はゼロ）');
    cnPolarGrid(g, a, { rings: [0.5, 1, 1.5, 2] });
    var rev = clamp(S.cn4Mic, 0, 1);
    /* 塗り（薄い藍） */
    if (rev > 0.2) {
      var fillPts = [], N = 120, i;
      var n = Math.round(N * rev);
      fillPts.push([g.cx, g.cy]);
      for (i = 0; i <= n; i++) {
        var th = -Math.PI + Math.PI * 2 * i / N;
        fillPts.push(g.P(1 + Math.cos(th), th));
      }
      ctx.save();
      ctx.globalAlpha = a * 0.10 * clamp((rev - 0.2) / 0.5, 0, 1);
      ctx.fillStyle = C.indigo;
      ctx.beginPath();
      ctx.moveTo(fillPts[0][0], fillPts[0][1]);
      for (i = 1; i < fillPts.length; i++) ctx.lineTo(fillPts[i][0], fillPts[i][1]);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    cnPolarCurve(g, function (th) { return 1 + Math.cos(th); }, -Math.PI, Math.PI,
      rev, a, { color: C.indigo, seed: 741 });

    /* マイクのアイコン（右向き＝0°正面方向と一致させる） */
    var mr = Math.max(6, 8 * f);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = C.ink;
    ctx.fillStyle = '#FBF9F2';
    ctx.lineWidth = Math.max(1.2, 1.5 * f);
    /* 持ち手（左）→ マイクヘッド（右＝0°側） */
    ctx.beginPath();
    ctx.moveTo(g.cx - mr * 1.1, g.cy);
    ctx.lineTo(g.cx + mr * 0.25, g.cy);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(g.cx + mr * 0.72, g.cy, mr * 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    /* マイクの正面向き矢印（0°方向） */
    cnArrow(g.cx + mr * 1.35, g.cy, g.cx + mr * 2.7, g.cy, a * 0.85, C.verm, Math.max(1.3, 1.5 * f));

    /* 正面（0°：r = 2 よく拾う）と 後ろ（180°：r = 0 雑音をカット）の2点を図示 */
    if (rev > 0.65) {
      var pra = clamp((rev - 0.65) / 0.35, 0, 1);
      var front = g.P(2.0, 0);
      var back = g.P(0.0, Math.PI);
      /* 正面への距離線 r = 2 を強調 */
      cnLine(g.cx + mr * 1.3, g.cy, front[0], front[1], a * pra * 0.7, {
        color: C.verm, width: Math.max(1.3, 1.6 * f), seed: 742, dash: [4, 4]
      });
      ctx.save();
      ctx.globalAlpha = a * pra;
      ctx.strokeStyle = C.verm;
      ctx.lineWidth = Math.max(1.6, 2.0 * f);
      ctx.beginPath();
      ctx.arc(front[0], front[1], Math.max(6, 8 * f), 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      var bs = Math.max(5, 7 * f);
      ctx.moveTo(back[0] - bs * 1.8, back[1] - bs);
      ctx.lineTo(back[0] - bs * 0.2, back[1] + bs);
      ctx.moveTo(back[0] - bs * 0.2, back[1] - bs);
      ctx.lineTo(back[0] - bs * 1.8, back[1] + bs);
      ctx.stroke();
      ctx.restore();
      text('距離 r=2（感度MAX）', front[0] - cnAxisFs() * 0.6, front[1] - cnAxisFs() * 1.8, {
        size: cnAxisFs(), color: C.verm, alpha: a * pra, weight: 700, align: 'right', maxWidth: 180
      });
      text('感度ゼロ（カット）', back[0] - cnAxisFs() * 1.4, back[1] + cnAxisFs() * 2.1, {
        size: cnAxisFs(), color: C.light, alpha: a * pra, weight: 700, align: 'right', maxWidth: 170
      });
    }
    if (!cnShort()) {
      cnNote('中心からの長さ＝音の拾いやすさ（感度）',
        g.cx, g.box.y1 - g.h * 0.005, a * 0.92, {
          size: cnAxisFs(), color: C.ink, weight: 700, maxWidth: g.areaW * 0.95
        });
    }
  }

  /* 3-3：渦巻き（台風・銀河） */
  function cnDrawSpiral(a) {
    var g = cnPolarGeo(2.9);
    var f = fx();
    cnTop2(a, '台風の渦も銀河の腕も、極座標の螺旋', '渦も銀河も螺旋',
      'r = 0.15 θ（アルキメデス螺旋）');
    cnPolarGrid(g, a, { rings: [1, 2] });
    var rev = clamp(S.cn4Spiral2, 0, 1);
    cnPolarCurve(g, function (th) { return 0.15 * th; }, 0, Math.PI * 6,
      rev, a, { color: C.verm, seed: 751 });

    /* 台風アイコン（右上） */
    var ta = clamp((rev - 0.45) / 0.3, 0, 1);
    if (ta > 0.01) {
      var tcx = g.box.x0 + g.areaW * 0.80;
      var tcy = g.box.y0 + g.h * 0.20;
      var tr = Math.min(g.areaW * 0.085, g.h * 0.10);
      cnArc(tcx, tcy, tr, 0.3, 3.4, C.indigo, a * ta * 0.9,
        Math.max(1.2, 1.5 * f));
      cnArc(tcx, tcy, tr * 0.62, 3.0, 6.1, C.indigo, a * ta * 0.9,
        Math.max(1.2, 1.5 * f));
      cnArc(tcx, tcy, tr * 0.30, 0.5, 3.6, C.verm, a * ta * 0.9,
        Math.max(1.2, 1.5 * f));
      text('台風', tcx, tcy + tr * 1.55, {
        size: cnAxisFs(), color: C.light, alpha: a * ta, maxWidth: tr * 3
      });
    }
    /* 銀河アイコン（左下） */
    var ga = clamp((rev - 0.65) / 0.3, 0, 1);
    if (ga > 0.01) {
      var gcx = g.box.x0 + g.areaW * 0.19;
      var gcy = g.box.y0 + g.h * 0.76;
      var gr = Math.min(g.areaW * 0.075, g.h * 0.085);
      ctx.save();
      ctx.globalAlpha = a * ga * 0.9;
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = Math.max(1.1, 1.3 * f);
      ctx.beginPath();
      ctx.ellipse(gcx, gcy, gr, gr * 0.42, -0.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      cnArc(gcx, gcy, gr * 0.72, 0.5, 2.4, C.verm, a * ga * 0.85,
        Math.max(1.1, 1.3 * f));
      cnArc(gcx, gcy, gr * 0.72, 3.6, 5.5, C.verm, a * ga * 0.85,
        Math.max(1.1, 1.3 * f));
      text('銀河', gcx, gcy + gr * 1.15, {
        size: cnAxisFs(), color: C.light, alpha: a * ga, maxWidth: gr * 4
      });
    }
  }

  /* ================================================================== */
  /* Scene 5：宇宙を旅する軌道と、遠くを見る望遠鏡                        */
  /* ================================================================== */
  function cnSwingGeo() {
    var box = cnBox(), w = box.x1 - box.x0, h = box.y1 - box.y0;
    var narrow = cnNarrow();
    var sideW = (!narrow && cnWide()) ? w * 0.24 : 0;
    var areaW = w - sideW;
    var phi = 34 * Math.PI / 180;
    var ux = Math.cos(phi), uy = -Math.sin(phi);
    var vx = -uy, vy = ux;
    var av = 0.85, bv = 1.45, c = Math.sqrt(av * av + bv * bv);
    var TMAX = 1.30;
    function unit(t) {
      var x = av * Math.cosh(t), y = bv * Math.sinh(t);
      return [ux * x + vx * y, uy * x + vy * y];
    }
    /* 軌道全体の外接矩形を測り、画面に収まる倍率と位置を決める */
    var minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9, i, q;
    for (i = 0; i <= 60; i++) {
      q = unit(-TMAX + 2 * TMAX * i / 60);
      if (q[0] < minX) minX = q[0];
      if (q[0] > maxX) maxX = q[0];
      if (q[1] < minY) minY = q[1];
      if (q[1] > maxY) maxY = q[1];
    }
    var s = Math.min(
      areaW * 0.42 / Math.max(0.4, maxX - minX),
      h * 0.84 / Math.max(0.4, maxY - minY)
    );
    var tx = box.x0 + areaW * 0.52;
    var ty = box.y0 + h * 0.52;
    var mcx = tx - (minX + maxX) / 2 * s;
    var mcy = ty - (minY + maxY) / 2 * s;
    return {
      box: box, w: w, h: h, narrow: narrow, sideW: sideW, areaW: areaW,
      s: s, av: av, bv: bv, c: c, TMAX: TMAX,
      ux: ux, uy: uy, vx: vx, vy: vy, mcx: mcx, mcy: mcy,
      at: function (t) {
        var u = unit(t);
        return [mcx + u[0] * s, mcy + u[1] * s];
      },
      focus: function () {
        return [mcx + ux * c * s, mcy + uy * c * s];
      }
    };
  }

  function cnDrawSwing(a) {
    var g = cnSwingGeo();
    var f = fx();
    cnTop2(a, '惑星の重力で曲がる、双曲線のスイングバイ', '重力で曲がるスイングバイ',
      '惑星をかすめて、進路と速さを変える');
    var i, t, pts = [];
    var TM = g.TMAX;
    for (i = 0; i <= 80; i++) {
      t = -TM + 2 * TM * i / 80;
      pts.push(g.at(t));
    }
    /* 全体の軌道（薄い） */
    cnPoly(pts, a * 0.32, { color: C.light, width: Math.max(1.1, 1.3 * f), seed: 801 });
    /* 進行した軌道（朱） */
    var p = clamp(S.cn5Fly, 0, 1);
    var n = Math.max(2, Math.round(pts.length * p));
    cnPoly(pts.slice(0, n), a, { color: C.verm, width: Math.max(1.8, 2.2 * f), seed: 802 });

    /* 惑星 */
    var fo = g.focus();
    var pr = Math.max(16, g.s * 0.32);
    ctx.save();
    ctx.globalAlpha = a * 0.16;
    ctx.fillStyle = C.indigo;
    ctx.beginPath();
    ctx.arc(fo[0], fo[1], pr * 1.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = '#E7E2D2';
    ctx.strokeStyle = C.indigo;
    ctx.lineWidth = Math.max(1.4, 1.7 * f);
    ctx.beginPath();
    ctx.arc(fo[0], fo[1], pr, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    /* 縞 */
    ctx.globalAlpha = a * 0.55;
    ctx.beginPath();
    ctx.ellipse(fo[0], fo[1], pr * 0.85, pr * 0.26, -0.25, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    text('惑星', fo[0], fo[1] - pr * 1.6, {
      size: cnAxisFs(), color: C.indigo, alpha: a, weight: 700, maxWidth: 60
    });
    /* 惑星が動いている方向矢印（この勢いをもらって探査機が加速する） */
    var pvx = -g.vx * pr * 2.1, pvy = -g.vy * pr * 2.1;
    var pStartX = fo[0] + g.vx * pr * 0.3, pStartY = fo[1] + g.vy * pr * 0.3;
    cnArrow(pStartX, pStartY, fo[0] + pvx, fo[1] + pvy, a * 0.9, C.indigo, Math.max(1.8, 2.2 * f));
    if (!g.narrow) {
      text('惑星の動く向き', clamp(fo[0] + pvx, g.box.x0 + 50, g.box.x1 - 50),
        clamp(fo[1] + pvy - cnAxisFs() * 1.3, g.box.y0 + 14, g.box.y1 - 14), {
          size: cnAxisFs(), color: C.indigo, alpha: a * 0.95, weight: 700, maxWidth: 120
        });
    }

    /* 探査機（進行位置） */
    var cur = pts[Math.min(n - 1, pts.length - 1)];
    cnDot(cur[0], cur[1], Math.max(2.8, 3.6 * f), C.verm, a);
    var labX = clamp(cur[0] + (cur[0] < g.mcx ? -1 : 1) * cnAxisFs() * 1.8,
      g.box.x0 + 24, g.box.x1 - 24);
    var labY = clamp(cur[1] - cnAxisFs() * 1.5, g.box.y0 + 12, g.box.y1 - 12);
    if (!g.narrow) {
      text('探査機', labX, labY, {
        size: cnAxisFs(), color: C.verm, alpha: a, weight: 700, maxWidth: 70
      });
    }

    /* 入口と出口の速度矢印 */
    var vIn = clamp((S.cn5Fly - 0.05) / 0.2, 0, 1);
    var vOut = clamp((S.cn5Fly - 0.78) / 0.2, 0, 1);
    var p0 = g.at(-TM * 0.96), p1 = g.at(-TM * 0.78);
    var p8 = g.at(TM * 0.96), p7 = g.at(TM * 0.80);
    if (vIn > 0.01) {
      cnArrow(p0[0], p0[1], p1[0], p1[1], a * vIn * 0.9, C.light,
        Math.max(1.1, 1.3 * f));
      text('入口', clamp(p0[0] + 2, g.box.x0 + 20, g.box.x1 - 20),
        clamp(p0[1] - cnAxisFs() * 1.4, g.box.y0 + 10, g.box.y1 - 10), {
          size: cnAxisFs(), color: C.light, alpha: a * vIn, maxWidth: 60
        });
    }
    if (vOut > 0.01) {
      var dx = p8[0] - p7[0], dy = p8[1] - p7[1];
      var dl = Math.sqrt(dx * dx + dy * dy) || 1;
      var ex = p8[0] + dx / dl * cnAxisFs() * 2.2;
      var ey = p8[1] + dy / dl * cnAxisFs() * 2.2;
      cnArrow(p8[0], p8[1], ex, ey, a * vOut, C.verm, Math.max(1.4, 1.7 * f));
      text('加速！', clamp(ex + dx / dl * cnAxisFs() * 1.6, g.box.x0 + 22, g.box.x1 - 22),
        clamp(ey + dy / dl * cnAxisFs() * 1.6, g.box.y0 + 10, g.box.y1 - 10), {
          size: cnAxisFs(), color: C.verm, alpha: a * vOut, weight: 700, maxWidth: 70
        });
    }
  }

  /* カセグレン式望遠鏡の断面 */
  function cnDrawScope(a) {
    var box = cnBox(), w = box.x1 - box.x0, h = box.y1 - box.y0;
    var f = fx();
    var narrow = cnNarrow();
    cnTop2(a, '放物面の主鏡と、双曲面の副鏡を組み合わせる', '放物面＋双曲面の望遠鏡',
      '光を折り返して、接眼部へ導く');
    var cx = box.x0 + w * 0.50;
    var dishW = Math.min(w * (narrow ? 0.40 : 0.26), h * 0.40);
    var yV = box.y0 + h * 0.70;
    var p = dishW * 0.52;
    var depth = dishW * dishW / (4 * p);
    var yF = yV - p;
    var ySec = yV - p * 0.80;
    var top = box.y0 + h * 0.10;

    /* 主鏡（放物面） */
    var pri = [], i, dx, y;
    for (i = 0; i <= 40; i++) {
      dx = -dishW + 2 * dishW * i / 40;
      y = yV - (dx * dx) / (4 * p);
      pri.push([cx + dx, y]);
    }
    cnPoly(pri, a, { color: C.indigo, width: Math.max(2.0, 2.6 * f), seed: 811 });
    /* 副鏡（双曲面の一部・小さな凸） */
    var secW = dishW * 0.20;
    var sec = [], yy;
    for (i = 0; i <= 24; i++) {
      dx = -secW + 2 * secW * i / 24;
      yy = ySec + (dx * dx) / (secW * 2.2);
      sec.push([cx + dx, yy]);
    }
    var sa = clamp(S.cn5Scope, 0, 1);
    if (sa > 0.2) {
      cnPoly(sec, a, {
        color: C.verm, width: Math.max(1.8, 2.3 * f), seed: 812
      });
    }

    /* 光線（平行光 → 放物面主鏡で焦点へ向かう → 副鏡で反射 → 接眼部の1点に集まる） */
    var rays = [-0.72, -0.36, 0, 0.36, 0.72];
    var ra = clamp((S.cn5Scope - 0.25) / 0.45, 0, 1);
    var eyeY = yV + h * 0.075;
    for (i = 0; i < rays.length; i++) {
      var rx = rays[i] * dishW;
      var hy = yV - (rx * rx) / (4 * p);
      var rr = clamp(ra * (rays.length + 2) - i, 0, 1);
      if (rr <= 0.01) continue;
      /* 上から主鏡へ（完成後も残す） */
      var ia = clamp(rr / 0.4, 0, 1);
      cnLine(cx + rx, top, cx + rx, hy, a * 0.55 * ia, {
        color: C.verm, width: Math.max(1, 1.2 * f), seed: 820 + i
      });
      /* 主鏡 → 副鏡（主鏡の焦点 (cx, yF) に向かい、ySec の高さで副鏡に当たる） */
      var ratioSec = (hy - ySec) / Math.max(1, hy - yF);
      var sx2 = cx + rx * (1 - clamp(ratioSec, 0.2, 0.92));
      var sy2 = ySec + ((sx2 - cx) * (sx2 - cx)) / (secW * 2.2);
      if (rr > 0.45) {
        var t2 = clamp((rr - 0.45) / 0.30, 0, 1);
        cnLine(cx + rx, hy, lerp(cx + rx, sx2, t2), lerp(hy, sy2, t2),
          a * 0.78, { color: C.verm, width: Math.max(1.1, 1.3 * f), seed: 830 + i });
      }
      /* 副鏡 → 接眼部の1点 (cx, eyeY) にきれいに集まる */
      if (rr > 0.75) {
        var t3 = clamp((rr - 0.75) / 0.25, 0, 1);
        cnLine(sx2, sy2, lerp(sx2, cx, t3), lerp(sy2, eyeY, t3),
          a * 0.85, { color: C.verm, width: Math.max(1.1, 1.3 * f), seed: 840 + i });
      }
    }

    /* 焦点・接眼部 */
    cnDot(cx, yF, Math.max(2, 2.6 * f), C.light, a * 0.65);
    cnDot(cx, eyeY, Math.max(3.0, 3.8 * f), C.verm, a);
    cnLine(cx - dishW * 0.16, yV + h * 0.045, cx + dishW * 0.16, yV + h * 0.045,
      a * 0.9, { color: C.ink, width: Math.max(1.3, 1.6 * f), seed: 851 });
    cnLine(cx - dishW * 0.10, eyeY, cx + dishW * 0.10, eyeY,
      a * 0.9, { color: C.ink, width: Math.max(1.3, 1.6 * f), seed: 852 });

    /* ラベル */
    text('放物面 主鏡', cx - dishW * 0.62, yV + cnAxisFs() * 1.9, {
      size: cnAxisFs(), color: C.indigo, alpha: a, weight: 700, maxWidth: dishW * 1.1
    });
    if (sa > 0.35) {
      text('双曲面 副鏡', cx + dishW * 0.52, ySec - cnAxisFs() * 1.5, {
        size: cnAxisFs(), color: C.verm, alpha: a * sa, weight: 700, maxWidth: dishW * 1.0
      });
    }
    if (!narrow) {
      text('接眼部（1点に集光）', cx + dishW * 0.58, eyeY, {
        size: cnAxisFs(), color: C.ink, alpha: a, weight: 700, maxWidth: dishW * 1.2
      });
    }
    if (!cnShort()) {
      cnNote('平行光 → 放物面の主鏡で焦点へ → 双曲面の副鏡で折り返し接眼へ集光',
        cx, box.y1 - h * 0.01, a * 0.85, {
          size: cnAxisFs(), maxWidth: w * 0.94
        });
    }
  }

  /* 放物面アンテナの断面：お皿のカーブの深さを変えると焦点までの距離が変わる */
  function cnDrawWave(a) {
    var box = cnBox(), w = box.x1 - box.x0, h = box.y1 - box.y0;
    var f = fx();
    var narrow = cnNarrow();
    cnTop2(a, 'パラボラアンテナの設計', 'パラボラアンテナの設計',
      'お皿のカーブの深さで、電波が集まる受信機までの距離が変わる');
    var WM = 1.15;
    var FS = [1.0, 1.6];
    var pct = clamp(S.cn5Wave, 0, 1);
    var i, k;

    /* 2枚のパネルの区切り */
    cnLine(box.x0 + w * 0.5, box.y0 + h * 0.08, box.x0 + w * 0.5, box.y1 - h * 0.08,
      a * 0.16, { width: 1, dash: [3, 6], seed: 900, jitter: 0 });

    for (i = 0; i < 2; i++) {
      var p0x, p1x, p0y, p1y;
      var mg = narrow ? 0.015 : 0.03;
      p0x = box.x0 + w * (i * 0.5 + mg);
      p1x = box.x0 + w * ((i + 1) * 0.5 - mg);
      p0y = box.y0;
      p1y = box.y1;
      var pw = p1x - p0x, ph = p1y - p0y;
      var u = Math.min(pw * 0.82 / (2 * WM), ph * 0.34);
      var cx = (p0x + p1x) / 2;
      var vy = p1y - ph * (narrow ? 0.14 : 0.12);
      var fv = FS[i];
      var fy = vy - fv * u;

      /* 見出し：深い皿（受信機が近い）／浅い皿（受信機が遠い） */
      var dishHead = (i === 0)
        ? (narrow ? '深い：受信機が近い' : '深いお皿：受信機が近い（コンパクト）')
        : (narrow ? '浅い：受信機が遠い' : '浅いお皿：受信機が遠い');
      cnNum(dishHead,
        cx, p0y + ph * (narrow ? 0.10 : 0.07), a, {
          size: Math.max(narrow ? 11 : 15, cnNumFs() * 1.0),
          weight: 700, maxWidth: pw * 0.96
        });

      /* 放物面（上に開く。中央から外へ描く） */
      var pr = clamp(pct / 0.36, 0, 1);
      if (pr > 0.02) {
        var tp = [], tt;
        for (k = 0; k <= 40; k++) {
          tt = -WM * pr + (2 * WM * pr) * k / 40;
          tp.push([cx + tt * u, vy - (tt * tt / (4 * fv)) * u]);
        }
        cnPoly(tp, a, { color: C.indigo, width: Math.max(2.0, 2.6 * f), seed: 901 + i });
      }

      /* 軸（点線）と受信機（焦点） */
      cnLine(cx, vy, cx, fy - u * 0.14, a * 0.30,
        { width: 1, dash: [4, 6], seed: 910 + i, jitter: 0 });
      var fa = clamp((pct - 0.55) / 0.25, 0, 1);
      if (fa > 0.01) {
        /* 受信機（朱） */
        ctx.save();
        ctx.globalAlpha = a * fa * 0.20;
        ctx.fillStyle = C.verm;
        ctx.beginPath();
        ctx.arc(cx, fy, Math.max(7, 11 * f), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        cnDot(cx, fy, Math.max(3.2, 4.0 * f), C.verm, a * fa);
        if (!narrow) {
          text('受信機（焦点）', cx + Math.max(u * 0.30, 26), fy, {
            size: cnAxisFs(), color: C.verm, alpha: a * fa, align: 'left',
            weight: 700, maxWidth: pw * 0.46
          });
        }
      }

      /* 平行な電波（上から）と、反射して集まる線 */
      var rays = [-0.92, -0.46, 0.46, 0.92];
      var rayTop = p0y + ph * (narrow ? 0.19 : 0.14);
      for (k = 0; k < rays.length; k++) {
        var xt = rays[k] * WM;
        var hx = cx + xt * u;
        var hy = vy - (xt * xt / (4 * fv)) * u;
        var ia = clamp((pct - 0.26 - k * 0.05) / 0.24, 0, 1);
        if (ia > 0.01) {
          cnArrow(hx, rayTop, hx, lerp(rayTop, hy, ia), a * 0.85 * clamp(ia * 3, 0, 1),
            C.indigo, Math.max(1.1, 1.3 * f));
        }
        var ra = clamp((pct - 0.52 - k * 0.04) / 0.24, 0, 1);
        if (ra > 0.01) {
          cnLine(hx, hy, lerp(hx, cx, ra), lerp(hy, fy, ra), a * 0.95, {
            color: C.verm, width: Math.max(1.2, 1.5 * f), seed: 930 + i * 8 + k
          });
        }
      }
    }

    if (!narrow && !cnShort()) {
      cnNote('お皿の形が少し違うだけで、電波が集まる場所が変わる',
        W / 2, box.y1 - h * 0.005, a * 0.85, {
          size: cnAxisFs(), maxWidth: W * 0.94
        });
    }
  }

  /* 太陽熱発電の放物面鏡 */
  function cnDrawSolar(a) {
    var box = cnBox(), w = box.x1 - box.x0, h = box.y1 - box.y0;
    var f = fx();
    var narrow = cnNarrow();
    cnTop2(a, '放物面の鏡で日光を一点に集め、熱で発電', '鏡で日光を一点に集める',
      '焦点に置いた配管でお湯を沸かす');
    var cx = box.x0 + w * 0.52;
    var dishW = Math.min(w * (narrow ? 0.44 : 0.30), h * 0.42);
    var yV = box.y0 + h * 0.72;
    var p = dishW * 0.60;
    var top = box.y0 + h * 0.10;
    var i, dx, y;

    /* 鏡 */
    var mir = [];
    for (i = 0; i <= 48; i++) {
      dx = -dishW + 2 * dishW * i / 48;
      y = yV - (dx * dx) / (4 * p);
      mir.push([cx + dx, y]);
    }
    cnPoly(mir, a, { color: C.indigo, width: Math.max(2.2, 2.8 * f), seed: 861 });

    /* 平行光線（上から） */
    var pr = clamp(S.cn5Solar, 0, 1);
    var rays = [-0.82, -0.55, -0.28, 0, 0.28, 0.55, 0.82];
    for (i = 0; i < rays.length; i++) {
      var rx = rays[i] * dishW;
      var hy = yV - (rx * rx) / (4 * p);
      var rr = clamp(pr * (rays.length + 3) - i, 0, 1);
      if (rr <= 0.01) continue;
      var ia = clamp(rr / 0.4, 0, 1);
      /* 入射（朱。完成後も残す） */
      cnLine(cx + rx, top, cx + rx, hy, a * 0.62 * ia, {
        color: C.verm, width: Math.max(1.1, 1.3 * f), seed: 870 + i
      });
      /* 反射（焦点へ） */
      if (rr > 0.45) {
        var t2 = clamp((rr - 0.45) / 0.35, 0, 1);
        cnLine(cx + rx, hy, lerp(cx + rx, cx, t2), lerp(hy, yV - p, t2),
          a * 0.8, { color: C.verm, width: Math.max(1.1, 1.3 * f), seed: 880 + i });
      }
    }

    /* 集熱管（焦点） */
    var fx0 = cx, fy0 = yV - p;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = C.verm;
    ctx.beginPath();
    ctx.arc(fx0, fy0, Math.max(5, 7 * f), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.globalAlpha = a * 0.25;
    ctx.strokeStyle = C.verm;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(fx0, fy0, Math.max(11, 15 * f), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    text('集熱管（焦点）', fx0, fy0 - Math.max(16, 20 * f), {
      size: cnAxisFs(), color: C.verm, alpha: a, weight: 700, maxWidth: dishW * 1.2
    });
    /* 太陽 */
    var sx = box.x0 + w * 0.12, sy = box.y0 + h * 0.18;
    var sr = Math.max(9, 13 * clamp(fx(), 1, 1.3));
    ctx.save();
    ctx.globalAlpha = a * 0.18;
    ctx.fillStyle = C.verm;
    ctx.beginPath();
    ctx.arc(sx, sy, sr * 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    cnDot(sx, sy, sr * 0.62, C.verm, a);
    for (i = 0; i < 8; i++) {
      var ang = i * Math.PI / 4;
      cnLine(sx + Math.cos(ang) * sr * 0.95, sy + Math.sin(ang) * sr * 0.95,
        sx + Math.cos(ang) * sr * 1.3, sy + Math.sin(ang) * sr * 1.3, a * 0.7, {
          color: C.verm, width: 1.2, seed: 890 + i, jitter: 0
        });
    }
    text('太陽', sx, sy + sr * 1.9, {
      size: cnAxisFs(), color: C.verm, alpha: a, weight: 700, maxWidth: 60
    });
    if (!cnShort()) {
      cnNote('放物面鏡は、平行な日光をそろって1点へ集められる',
        cx, box.y1 - h * 0.01, a * 0.85, {
          size: cnAxisFs(), maxWidth: w * 0.94
        });
    }
  }
  /* ================================================================== */
  /* Scene 6：自然界が選ぶカーブを読み解く（汎用エンジン用データ）        */
  /* ================================================================== */
  var CN6_EX_LABELS = [
    '惑星軌道', '人工衛星', '彗星軌道', '探査加速', '天体望遠', '衛星皿',
    '結石破砕', '音響設計', 'GPS測位', '落雷特定', '震源特定', 'ソナー',
    'レーダー', '指向マイク', '集音設計', '冷却塔', 'アーチ設計', '特殊歯車',
    'レコード溝', '渦巻バネ', '電子レンズ', '粒子軌道', '曲面鏡', '照射ライト'
  ];

  /* --- recap の6アイコン -------------------------------------------- */
  function cn6RecapIcon(kind, c, x, y, s) {
    var i, a, r;
    c.beginPath();
    if (kind === 0) {
      /* 円錐と切断線 */
      c.moveTo(x, y);
      c.lineTo(x - s * 0.72, y - s * 0.92);
      c.moveTo(x, y);
      c.lineTo(x + s * 0.72, y - s * 0.92);
      c.moveTo(x, y);
      c.lineTo(x - s * 0.72, y + s * 0.55);
      c.moveTo(x, y);
      c.lineTo(x + s * 0.72, y + s * 0.55);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.86, y - s * 0.30);
      c.lineTo(x + s * 0.86, y - s * 0.30);
      c.stroke();
    } else if (kind === 1) {
      /* 楕円と太陽・惑星 */
      c.ellipse(x, y, s * 0.92, s * 0.56, 0, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.arc(x - s * 0.36, y, s * 0.10, 0, Math.PI * 2);
      c.fill();
      c.beginPath();
      c.arc(x + s * 0.62, y - s * 0.34, s * 0.10, 0, Math.PI * 2);
      c.fill();
    } else if (kind === 2) {
      /* 楕円の部屋と音の反射 */
      c.ellipse(x, y, s * 0.95, s * 0.58, 0, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.34, y);
      c.lineTo(x - s * 0.10, y - s * 0.50);
      c.lineTo(x + s * 0.34, y);
      c.moveTo(x - s * 0.34, y);
      c.lineTo(x - s * 0.10, y + s * 0.50);
      c.lineTo(x + s * 0.34, y);
      c.stroke();
      c.beginPath();
      c.arc(x - s * 0.34, y, s * 0.08, 0, Math.PI * 2);
      c.arc(x + s * 0.34, y, s * 0.08, 0, Math.PI * 2);
      c.fill();
    } else if (kind === 3) {
      /* 交差する2本の双曲線と発信源 */
      c.moveTo(x - s * 0.95, y - s * 0.80);
      c.quadraticCurveTo(x - s * 0.20, y, x - s * 0.95, y + s * 0.80);
      c.moveTo(x + s * 0.95, y - s * 0.80);
      c.quadraticCurveTo(x + s * 0.20, y, x + s * 0.95, y + s * 0.80);
      c.moveTo(x - s * 0.80, y - s * 0.95);
      c.quadraticCurveTo(x, y - s * 0.20, x + s * 0.80, y - s * 0.95);
      c.stroke();
      c.beginPath();
      c.arc(x, y, s * 0.12, 0, Math.PI * 2);
      c.fill();
    } else if (kind === 4) {
      /* カージオイドのマイク */
      for (i = 0; i <= 40; i++) {
        a = -Math.PI + Math.PI * 2 * i / 40;
        r = 1 + Math.cos(a);
        var px = x + Math.cos(a) * r * s * 0.44;
        var py = y - Math.sin(a) * r * s * 0.44;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke();
      c.beginPath();
      c.arc(x, y - s * 0.10, s * 0.14, 0, Math.PI * 2);
      c.moveTo(x, y + s * 0.05);
      c.lineTo(x, y + s * 0.34);
      c.stroke();
    } else {
      /* 望遠鏡（筒と光） */
      c.moveTo(x - s * 0.85, y + s * 0.40);
      c.lineTo(x + s * 0.20, y - s * 0.55);
      c.lineTo(x + s * 0.52, y - s * 0.18);
      c.lineTo(x - s * 0.53, y + s * 0.77);
      c.closePath();
      c.stroke();
      c.beginPath();
      c.moveTo(x + s * 0.20, y - s * 0.55);
      c.lineTo(x + s * 0.95, y - s * 0.85);
      c.moveTo(x + s * 0.52, y - s * 0.18);
      c.lineTo(x + s * 0.95, y - s * 0.42);
      c.stroke();
    }
  }

  /* --- 5つの型のアイコン -------------------------------------------- */
  function cn6TypeGlyph(kind, c, x, y, s) {
    var i, a, r;
    c.beginPath();
    if (kind === 0) {
      /* 焦点に太陽がある楕円軌道 */
      c.ellipse(x, y, s * 0.92, s * 0.58, -0.20, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.arc(x - s * 0.44, y + s * 0.10, s * 0.14, 0, Math.PI * 2);
      c.fill();
    } else if (kind === 1) {
      /* 2焦点間を反射する線 */
      c.moveTo(x - s * 0.85, y + s * 0.55);
      c.quadraticCurveTo(x, y - s * 0.85, x + s * 0.85, y + s * 0.55);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.55, y + s * 0.55);
      c.lineTo(x - s * 0.55, y - s * 0.35);
      c.lineTo(x + s * 0.55, y + s * 0.55);
      c.stroke();
      c.beginPath();
      c.arc(x - s * 0.55, y + s * 0.55, s * 0.09, 0, Math.PI * 2);
      c.arc(x + s * 0.55, y + s * 0.55, s * 0.09, 0, Math.PI * 2);
      c.fill();
    } else if (kind === 2) {
      /* 交差する2本の双曲線 */
      c.moveTo(x - s * 0.90, y - s * 0.85);
      c.quadraticCurveTo(x - s * 0.10, y, x - s * 0.90, y + s * 0.85);
      c.moveTo(x + s * 0.90, y - s * 0.85);
      c.quadraticCurveTo(x + s * 0.10, y, x + s * 0.90, y + s * 0.85);
      c.moveTo(x - s * 0.85, y - s * 0.90);
      c.quadraticCurveTo(x, y - s * 0.10, x + s * 0.85, y - s * 0.90);
      c.stroke();
    } else if (kind === 3) {
      /* ハート型のカージオイド */
      for (i = 0; i <= 40; i++) {
        a = -Math.PI + Math.PI * 2 * i / 40;
        r = 1 + Math.cos(a);
        var px = x + Math.cos(a) * r * s * 0.44;
        var py = y - Math.sin(a) * r * s * 0.44;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke();
    } else {
      /* 惑星をかすめる双曲線の矢印 */
      c.arc(x - s * 0.30, y + s * 0.20, s * 0.34, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.95, y + s * 0.92);
      c.quadraticCurveTo(x + s * 0.10, y + s * 0.05, x + s * 0.95, y - s * 0.85);
      c.stroke();
      c.beginPath();
      c.moveTo(x + s * 0.95, y - s * 0.85);
      c.lineTo(x + s * 0.55, y - s * 0.70);
      c.moveTo(x + s * 0.95, y - s * 0.85);
      c.lineTo(x + s * 0.72, y - s * 0.42);
      c.stroke();
    }
  }

  /* --- 24の事例アイコン（12種類を使い回す） ------------------------ */
  function cn6ExGlyph(kind, c, x, y, s) {
    var i, a, r;
    c.beginPath();
    if (kind === 0) {
      /* 軌道（楕円＋点） */
      c.ellipse(x, y, s * 0.94, s * 0.50, -0.18, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.arc(x - s * 0.38, y + s * 0.06, s * 0.13, 0, Math.PI * 2);
      c.fill();
    } else if (kind === 1) {
      /* パラボラアンテナ */
      c.moveTo(x - s * 0.20, y + s * 0.90);
      c.lineTo(x + s * 0.10, y - s * 0.10);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.76, y - s * 0.55);
      c.quadraticCurveTo(x + s * 0.10, y - s * 0.95, x + s * 0.80, y - s * 0.30);
      c.stroke();
      c.beginPath();
      c.moveTo(x + s * 0.10, y - s * 0.10);
      c.lineTo(x + s * 0.62, y - s * 0.66);
      c.stroke();
    } else if (kind === 2) {
      /* 同心の波 */
      c.arc(x - s * 0.35, y, s * 0.30, -1.0, 1.0);
      c.stroke();
      c.beginPath();
      c.arc(x - s * 0.35, y, s * 0.56, -1.0, 1.0);
      c.stroke();
      c.beginPath();
      c.arc(x - s * 0.35, y, s * 0.82, -1.0, 1.0);
      c.stroke();
      c.beginPath();
      c.arc(x - s * 0.35, y, s * 0.08, 0, Math.PI * 2);
      c.fill();
    } else if (kind === 3) {
      /* 交差する双曲線＋点 */
      c.moveTo(x - s * 0.90, y - s * 0.80);
      c.quadraticCurveTo(x - s * 0.18, y, x - s * 0.90, y + s * 0.80);
      c.moveTo(x + s * 0.90, y - s * 0.80);
      c.quadraticCurveTo(x + s * 0.18, y, x + s * 0.90, y + s * 0.80);
      c.moveTo(x - s * 0.80, y - s * 0.90);
      c.quadraticCurveTo(x, y - s * 0.16, x + s * 0.80, y - s * 0.90);
      c.stroke();
      c.beginPath();
      c.arc(x, y, s * 0.11, 0, Math.PI * 2);
      c.fill();
    } else if (kind === 4) {
      /* 焦点へ集まる光線 */
      for (i = 0; i < 5; i++) {
        var ang = -0.9 + i * 0.45;
        c.moveTo(x + Math.cos(ang) * s * 0.90, y + Math.sin(ang) * s * 0.90);
        c.lineTo(x + Math.cos(ang) * s * 0.22, y + Math.sin(ang) * s * 0.22);
      }
      c.stroke();
      c.beginPath();
      c.arc(x, y, s * 0.12, 0, Math.PI * 2);
      c.fill();
    } else if (kind === 5) {
      /* マイク */
      c.moveTo(x - s * 0.24, y - s * 0.85);
      c.quadraticCurveTo(x, y - s * 1.05, x + s * 0.24, y - s * 0.85);
      c.lineTo(x + s * 0.24, y - s * 0.05);
      c.quadraticCurveTo(x, y + s * 0.22, x - s * 0.24, y - s * 0.05);
      c.closePath();
      c.moveTo(x, y + s * 0.22);
      c.lineTo(x, y + s * 0.72);
      c.moveTo(x - s * 0.38, y + s * 0.72);
      c.lineTo(x + s * 0.38, y + s * 0.72);
      c.stroke();
    } else if (kind === 6) {
      /* 冷却塔（双曲面） */
      c.moveTo(x - s * 0.55, y + s * 0.90);
      c.quadraticCurveTo(x - s * 0.18, y + s * 0.10, x - s * 0.40, y - s * 0.85);
      c.moveTo(x + s * 0.55, y + s * 0.90);
      c.quadraticCurveTo(x + s * 0.18, y + s * 0.10, x + s * 0.40, y - s * 0.85);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.40, y - s * 0.85);
      c.lineTo(x + s * 0.40, y - s * 0.85);
      c.stroke();
    } else if (kind === 7) {
      /* 放物アーチ */
      c.moveTo(x - s * 0.90, y + s * 0.80);
      c.quadraticCurveTo(x, y - s * 1.05, x + s * 0.90, y + s * 0.80);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.90, y + s * 0.80);
      c.lineTo(x + s * 0.90, y + s * 0.80);
      c.stroke();
    } else if (kind === 8) {
      /* 歯車（曲線） */
      c.arc(x, y, s * 0.48, 0, Math.PI * 2);
      c.stroke();
      for (i = 0; i < 8; i++) {
        a = i * Math.PI / 4;
        c.beginPath();
        c.moveTo(x + Math.cos(a) * s * 0.58, y + Math.sin(a) * s * 0.58);
        c.lineTo(x + Math.cos(a) * s * 0.90, y + Math.sin(a) * s * 0.90);
        c.stroke();
      }
    } else if (kind === 9) {
      /* 螺旋 */
      for (i = 0; i <= 54; i++) {
        a = i * Math.PI * 2 / 27;
        r = s * 0.90 * i / 54;
        var px = x + Math.cos(a) * r;
        var py = y + Math.sin(a) * r;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke();
    } else if (kind === 10) {
      /* 電子レンズ（楕円の連なり） */
      c.ellipse(x, y - s * 0.60, s * 0.24, s * 0.10, 0, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.ellipse(x, y, s * 0.44, s * 0.14, 0, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.ellipse(x, y + s * 0.60, s * 0.24, s * 0.10, 0, 0, Math.PI * 2);
      c.stroke();
    } else {
      /* 曲面鏡と光 */
      c.moveTo(x - s * 0.90, y - s * 0.55);
      c.quadraticCurveTo(x, y + s * 0.30, x + s * 0.90, y - s * 0.55);
      c.stroke();
      for (i = 0; i < 3; i++) {
        var dx = -0.55 + i * 0.55;
        c.beginPath();
        c.moveTo(x + dx * s, y - s * 0.95);
        c.lineTo(x + dx * s * 0.4, y + s * 0.02);
        c.stroke();
      }
    }
  }

  var CN6_EX_KINDS = [
    0, 1, 0, 4, 1, 1, 4, 2, 3, 3, 3, 2,
    2, 5, 5, 6, 7, 8, 9, 9, 10, 0, 11, 11
  ];

  /* --- 結び：1つの焦点を共有する4曲線 ------------------------------- */
  function cn6DrawClose(c, w, h, a, st) {
    if (a <= 0.01) return;
    var f = fx();
    var narrow = w < 620;
    var tan = clamp(st ? (st.tan || 0) : 0, 0, 1);
    var head = cnHeadFs('4つの曲線は、同じ焦点から生まれる');
    var hcx = w / 2;
    var hy = Math.max(14, h * 0.085);
    text(narrow ? '4曲線は同じ焦点から' : '4つの曲線は、同じ焦点から生まれる', hcx, hy, {
      size: head, weight: 700, alpha: a * 0.92, maxWidth: w * 0.94
    });

    var box = { x0: w * 0.06, x1: w * 0.94, y0: hy + head * 0.9, y1: h * 0.94 };
    var cx = w * (narrow ? 0.44 : 0.44);
    var cy = box.y0 + (box.y1 - box.y0) * 0.56;
    var s = Math.min((box.x1 - box.x0) * 0.30 / 3.6, (box.y1 - box.y0) * 0.42 / 3.2);
    var p0 = 1.05;
    var defs = [
      { e: 0, label: '円', col: C.light, seed: 911 },
      { e: 0.55, label: '楕円', col: C.indigo, seed: 921 },
      { e: 1, label: '放物線', col: C.ink, seed: 931 },
      { e: 1.35, label: '双曲線', col: C.verm, seed: 941 }
    ];
    var i, k;

    /* 共有する焦点 */
    function pt(e, th) {
      var den = 1 + e * Math.cos(th);
      if (den <= 0.02) return null;
      var r = p0 / den;
      if (r > 3.3) return null;
      return [cx + Math.cos(th) * r * s, cy - Math.sin(th) * r * s];
    }
    for (k = 0; k < defs.length; k++) {
      var on = clamp((tan - k * 0.20) / 0.25, 0, 1);
      if (on <= 0.01) continue;
      var e = defs[k].e;
      var seg = [], prev = null;
      var limit = Math.PI * 0.985;
      for (i = 0; i <= 120; i++) {
        var th = -limit + 2 * limit * i / 120;
        var q = pt(e, th);
        if (!q) {
          if (seg.length > 2) {
            cnPoly(seg, a * on, {
              color: defs[k].col, width: Math.max(1.6, 1.9 * f), seed: defs[k].seed
            });
          }
          seg = [];
          prev = null;
          continue;
        }
        seg.push(q);
      }
      if (seg.length > 2) {
        cnPoly(seg, a * on, {
          color: defs[k].col, width: Math.max(1.6, 1.9 * f), seed: defs[k].seed
        });
      }
    }
    /* 焦点（共有） */
    cnDot(cx, cy, Math.max(3.2, 4.2 * f), C.verm, a);
    text('焦点', cx, cy + Math.max(12, 15 * f), {
      size: cnAxisFs(), color: C.verm, alpha: a, weight: 700, maxWidth: 50
    });

    /* 凡例（右側） */
    var lx = w * (narrow ? 0.63 : 0.72);
    var ly = box.y0 + (box.y1 - box.y0) * 0.28;
    var gap = Math.max(20, Math.min(32, (box.y1 - box.y0) * 0.10));
    if (narrow) { lx = w * 0.80; ly = box.y0 + (box.y1 - box.y0) * 0.22; }
    for (k = 0; k < defs.length; k++) {
      var on2 = clamp((tan - k * 0.20) / 0.25, 0, 1);
      var yy = ly + k * gap;
      cnLine(lx - 22, yy, lx - 6, yy, a * on2, {
        color: defs[k].col, width: Math.max(1.6, 2.0 * f), seed: 950 + k
      });
      text(defs[k].label, lx, yy, {
        size: cnAxisFs(), color: defs[k].col, alpha: a * on2, align: 'left',
        weight: 700, maxWidth: w * 0.20
      });
    }
    if (!narrow && !cnShort()) {
      text('同じ焦点・同じ式から、切る角度だけで姿を変える', w / 2, h * 0.965, {
        size: cnAxisFs(), color: C.light, alpha: a * clamp(tan * 1.3, 0, 1),
        maxWidth: w * 0.94
      });
    }
  }
  /* --- Scene 6 のデータ ---------------------------------------------- */
  /* 点灯時刻は MP3 の無音区間を実測して同期（voiceAt 0.3s 加算済み） */
  var CN6_RECAP_T = [300, 2240, 3860, 5720, 7760, 9620];
  var CN6_K1_T = [4720, 9740, 15220];
  var CN6_K2_T = [300, 5640];
  var CN6_EX_T = [
    3860, 4490, 5610, 6850, 8000, 9170, 10500, 11770, 13000, 14110, 15550, 17950,
    19100, 19560, 21780, 22920, 24540, 25710, 27210, 28370, 29490, 30600, 31910, 33010
  ];

  var CN6 = {
    heading: '宇宙や波や焦点が関わる場面なら、何でも。',
    headingLines: ['宇宙や波や焦点が', '関わる場面なら、何でも。'],
    kindsTitle: '2次曲線の使い方 5つ',
    recap: [
      { label: '円錐の切断', lines: ['円錐の', '切断'],
        draw: function (c, x, y, s) { cn6RecapIcon(0, c, x, y, s); } },
      { label: '惑星の楕円', lines: ['惑星の', '楕円'],
        draw: function (c, x, y, s) { cn6RecapIcon(1, c, x, y, s); } },
      { label: 'ささやきの焦点', lines: ['ささやき', 'の焦点'],
        draw: function (c, x, y, s) { cn6RecapIcon(2, c, x, y, s); } },
      { label: '時間差の双曲線', lines: ['時間差の', '双曲線'],
        draw: function (c, x, y, s) { cn6RecapIcon(3, c, x, y, s); } },
      { label: 'マイクの極座標', lines: ['マイクの', '極座標'],
        draw: function (c, x, y, s) { cn6RecapIcon(4, c, x, y, s); } },
      { label: '宇宙と望遠鏡', lines: ['宇宙と', '望遠鏡'],
        draw: function (c, x, y, s) { cn6RecapIcon(5, c, x, y, s); } }
    ],
    types: [
      { title: '星を巡る軌道', sub: '惑星・衛星',
        draw: function (c, x, y, s) { cn6TypeGlyph(0, c, x, y, s); } },
      { title: '焦点で集める', sub: '望遠鏡・音響',
        draw: function (c, x, y, s) { cn6TypeGlyph(1, c, x, y, s); } },
      { title: '時間差で測位', sub: 'GPS・落雷',
        draw: function (c, x, y, s) { cn6TypeGlyph(2, c, x, y, s); } },
      { title: '極座標の形', sub: 'マイク・螺旋',
        draw: function (c, x, y, s) { cn6TypeGlyph(3, c, x, y, s); } },
      { title: '重力で加速', sub: 'スイングバイ',
        draw: function (c, x, y, s) { cn6TypeGlyph(4, c, x, y, s); } }
    ],
    examples: [],
    close: cn6DrawClose,
    t: { recap: CN6_RECAP_T, k1: CN6_K1_T, k2: CN6_K2_T, ex: CN6_EX_T }
  };
  (function () {
    for (var i = 0; i < 24; i++) {
      (function (idx) {
        CN6.examples.push({
          label: CN6_EX_LABELS[idx],
          draw: function (c, x, y, s) { cn6ExGlyph(CN6_EX_KINDS[idx], c, x, y, s); }
        });
      }(i));
    }
  }());

  /* ================================================================== */
  /* 各ステップの enter / tick                                           */
  /* ================================================================== */
  function cnEnter(n) {
    S.cn1AT = (n === 1) ? 1 : 0;
    S.cn2AT = (n === 2) ? 1 : 0;
    S.cn3AT = (n === 3) ? 1 : 0;
    S.cn4AT = (n === 4) ? 1 : 0;
    S.cn5AT = (n === 5) ? 1 : 0;
    S.cn6AT = (n === 6) ? 1 : 0;
  }
  function cnS1(sub) {
    S.cnSubs[0] = sub;
    S.cn1Reveal = 0;
    S.cn1Alpha = 0;
  }
  function cnS2(sub) {
    S.cnSubs[1] = sub;
    S.cn2Draw = 0; S.cn2Orbit = 0; S.cn2Whisper = 0;
  }
  function cnS3(sub) {
    S.cnSubs[2] = sub;
    S.cn3Wave = 0; S.cn3Hyper = 0;
    S.cn3EqCurve = 0; S.cn3EqForm = 0; S.cn3Asym = 0;
    S.cn3Locate = 0;
  }
  function cnS4(sub) {
    S.cnSubs[3] = sub;
    S.cn4Spiral = 0; S.cn4Mic = 0; S.cn4Spiral2 = 0;
  }
  function cnS5(sub) {
    S.cnSubs[4] = sub;
    S.cn5Fly = 0; S.cn5Scope = 0; S.cn5Wave = 0; S.cn5Solar = 0;
  }

  /* --- Scene 1 --- */
  function cnEnterS1a() { cnEnter(1); cnS1(0); }
  function cnTickS1a(ms) { S.cn1Reveal = clamp((ms - 400) / 2600, 0, 1); }
  function cnEnterS1b() { cnEnter(1); cnS1(1); }
  function cnTickS1b(ms) {
    /* 0°→35°(楕円) → 55°(放物線でピタッと静止) → 74°(上下2枝の双曲線) */
    var t = clamp((ms - 500) / 8800, 0, 1);
    if (t < 0.34) S.cn1Alpha = lerp(0, 36, easeInOutCubic(t / 0.34));
    else if (t < 0.48) S.cn1Alpha = lerp(36, 55, easeInOutCubic((t - 0.34) / 0.14));
    else if (t < 0.70) S.cn1Alpha = 55;
    else S.cn1Alpha = lerp(55, 74, easeInOutCubic((t - 0.70) / 0.30));
  }
  function cnEnterS1c() { cnEnter(1); cnS1(2); S.cn1Alpha = 30; }
  function cnTickS1c(ms) {
    var t = clamp((ms - 1400) / 6800, 0, 1);
    if (t < 0.38) S.cn1Alpha = lerp(30, 55, easeInOutCubic(t / 0.38));
    else if (t < 0.66) S.cn1Alpha = 55;
    else S.cn1Alpha = lerp(55, 72, easeInOutCubic((t - 0.66) / 0.34));
  }
  function cnEnterS1d() { cnEnter(1); cnS1(3); }
  function cnTickS1d() { /* スライダーの値だけで決まる */ }

  /* --- Scene 2 --- */
  function cnEnterS2a() { cnEnter(2); cnS2(0); }
  function cnTickS2a(ms) { S.cn2Draw = clamp((ms - 700) / 8500, 0, 1); }
  function cnEnterS2b() { cnEnter(2); cnS2(1); }
  function cnTickS2b(ms) { S.cn2Orbit = clamp((ms - 500) / 8500, 0, 1); }
  function cnEnterS2c() { cnEnter(2); cnS2(2); }
  function cnTickS2c() { /* スライダーの値だけで決まる */ }
  function cnEnterS2d() { cnEnter(2); cnS2(3); }
  function cnTickS2d(ms) { S.cn2Whisper = clamp((ms - 500) / 9800, 0, 1); }

  /* --- Scene 3 --- */
  function cnEnterS3a() { cnEnter(3); cnS3(0); }
  function cnTickS3a(ms) {
    S.cn3Wave = 0;
    S.cn3Hyper = clamp((ms - 600) / 8000, 0, 1);
  }
  function cnEnterS3b() { cnEnter(3); cnS3(1); }
  function cnTickS3b(ms) {
    S.cn3EqForm = clamp((ms - 400) / 1800, 0, 1);
    S.cn3EqCurve = clamp((ms - 2000) / 3300, 0, 1);
    S.cn3Asym = clamp((ms - 5600) / 2500, 0, 1);
  }
  function cnEnterS3c() { cnEnter(3); cnS3(2); }
  function cnTickS3c() { /* スライダーの値だけで決まる */ }
  function cnEnterS3d() { cnEnter(3); cnS3(3); }
  function cnTickS3d(ms) { S.cn3Locate = clamp((ms - 800) / 6500, 0, 1); }

  /* --- Scene 4 --- */
  function cnEnterS4a() { cnEnter(4); cnS4(0); }
  function cnTickS4a(ms) { S.cn4Spiral = clamp((ms - 1200) / 7000, 0, 1); }
  function cnEnterS4b() { cnEnter(4); cnS4(1); }
  function cnTickS4b(ms) { S.cn4Mic = clamp((ms - 900) / 4200, 0, 1); }
  function cnEnterS4c() { cnEnter(4); cnS4(2); }
  function cnTickS4c(ms) { S.cn4Spiral2 = clamp((ms - 600) / 5000, 0, 1); }

  /* --- Scene 5 --- */
  function cnEnterS5a() { cnEnter(5); cnS5(0); }
  function cnTickS5a(ms) { S.cn5Fly = clamp((ms - 1800) / 8500, 0, 1); }
  function cnEnterS5b() { cnEnter(5); cnS5(1); }
  function cnTickS5b(ms) { S.cn5Scope = clamp((ms - 700) / 9500, 0, 1); }
  function cnEnterS5c() { cnEnter(5); cnS5(2); }
  function cnTickS5c(ms) { S.cn5Wave = clamp((ms - 400) / 7800, 0, 1); }
  function cnEnterS5d() { cnEnter(5); cnS5(3); }
  function cnTickS5d(ms) { S.cn5Solar = clamp((ms - 900) / 5000, 0, 1); }

  /* --- Scene 6（汎用エンジン） --- */
  function cn6Enter(step) { cnEnter(6); s6gEnter(CN6, S.cn6, step); }
  function cn6Tick(step, ms) { s6gTick(CN6, S.cn6, step, ms); }

  /* ================================================================== */
  /* 本描画（シーン別）                                                  */
  /* ================================================================== */
  /* Scene 1 の「なぜ4種類になるか」：境界の説明 */
  function cnDrawConeWhy(a) {
    var g = cnConeGeo();
    var alpha = S.cn1Alpha;
    var e = cnEFromAlpha(alpha);
    cnDrawConeLeft(g, alpha, a, { beta: true });

    var rx0 = g.box.x0 + g.leftW, rw = g.w - g.leftW;
    var sc = Math.min(rw * 0.30, (g.box.y1 - g.box.y0) * 0.20);
    cnDrawSection(g.rightCx, g.rightCy - g.h * 0.03, sc, e, 1, a);
    var y = g.box.y0 + g.h * 0.075;
    var name = cnShapeName(e, 0.02);
    var hot = Math.abs(e - 1) <= 0.02;
    cnNum(name, g.rightCx, y, a, {
      size: Math.max(15, cnNumFs() * 1.05), color: hot ? C.verm : C.ink,
      maxWidth: rw * 0.9
    });
    var cmpStr = alpha < 0.5 ? '真横（0°）'
      : (alpha < 54.5 ? '斜面(55°)より緩い → 楕円'
      : (alpha <= 55.5 ? '斜面(55°)と同じ → 放物線！' : '斜面(55°)より急 → 双曲線'));
    cnNote(cmpStr, g.rightCx, y + cnAxisFs() * 1.65, a * 0.92, {
      size: cnAxisFs(), color: hot ? C.verm : C.light, maxWidth: rw * 0.94
    });

    /* 4分類の帯（広い画面のみ） */
    if (!g.narrow) {
      var defs = [
        { t: '円', r: 'α = 0°' },
        { t: '楕円', r: '0° < α < 55°' },
        { t: '放物線', r: 'α = 55°' },
        { t: '双曲線', r: '55° < α' }
      ];
      var idx = alpha < 0.5 ? 0 : (alpha < 54.5 ? 1 : (alpha <= 55.5 ? 2 : 3));
      var cw = rw * 0.90 / 4;
      var ch = Math.max(26, cnAxisFs() * 2.5);
      var cx0 = rx0 + rw * 0.05;
      var cy0 = g.box.y1 - ch * 0.55;
      for (var i = 0; i < 4; i++) {
        var active = (i === idx);
        cnChip(cx0 + cw * (i + 0.5), cy0, cw * 0.94, ch, '', a * (active ? 1 : 0.55), {
          fill: active ? '#FBF1EE' : '#FBF9F2',
          stroke: active ? 'rgba(217,78,65,.55)' : 'rgba(34,34,34,.20)'
        });
        text(defs[i].t, cx0 + cw * (i + 0.5), cy0 - ch * 0.18, {
          size: cnAxisFs(), color: active ? C.verm : C.light,
          alpha: a * (active ? 1 : 0.75), weight: 700, maxWidth: cw * 0.90
        });
        text(defs[i].r, cx0 + cw * (i + 0.5), cy0 + ch * 0.22, {
          size: cnAxisFs() * 0.86, color: active ? C.verm : C.light,
          alpha: a * (active ? 0.95 : 0.62), maxWidth: cw * 0.90
        });
      }
      /* 現在の α */
      cnNote('α = ' + Math.round(alpha) + '°', cx0 + rw * 0.45, cy0 - ch * 0.95, a, {
        size: cnAxisFs(), color: C.verm, weight: 700, maxWidth: rw * 0.4
      });
    } else if (!cnShort()) {
      cnNote('α と斜面の傾き 55° の大小で決まる', g.box.x0 + g.w / 2,
        g.box.y1 - g.h * 0.015, a * 0.9, {
          size: cnAxisFs(), maxWidth: g.w * 0.94
        });
    }
  }

  function cnDrawScene1(a) {
    var sub = S.cnSubs[0];
    if (sub === 0) {
      cnDrawConeScene(a, 0, S.cn1Reveal, {
        beta: true, plane: true,
        caption: '真横に切ると、切り口は「円」'
      });
    } else if (sub === 1) {
      var e = cnEFromAlpha(S.cn1Alpha);
      var nm = cnShapeName(e, 0.02);
      cnDrawConeScene(a, S.cn1Alpha, 1, {
        beta: true,
        caption: 'α = ' + Math.round(S.cn1Alpha) + '°　→　' + nm
      });
    } else if (sub === 2) {
      cnDrawConeWhy(a);
    } else {
      var e2 = cnEFromAlpha(S.cnaAlpha);
      cnDrawConeScene(a, S.cnaAlpha, 1, {
        caption: 'α = ' + S.cnaAlpha + '°　→　' + cnShapeName(e2, 0.02)
      });
    }
  }
  function cnDrawScene2(a) {
    var sub = S.cnSubs[1];
    if (sub === 0) cnDrawString(a);
    else if (sub === 1) cnDrawKepler(a);
    else if (sub === 2) cnDrawEllipsePlay(a);
    else cnDrawWhisper(a);
  }
  function cnDrawScene3(a) {
    var sub = S.cnSubs[2];
    if (sub === 0) cnDrawDiff(a);
    else if (sub === 1) cnDrawEq(a);
    else if (sub === 2) cnDrawHyperPlay(a);
    else cnDrawLocate(a);
  }
  function cnDrawScene4(a) {
    var sub = S.cnSubs[3];
    if (sub === 0) cnDrawPolar(a);
    else if (sub === 1) cnDrawMic(a);
    else cnDrawSpiral(a);
  }
  function cnDrawScene5(a) {
    var sub = S.cnSubs[4];
    if (sub === 0) cnDrawSwing(a);
    else if (sub === 1) cnDrawScope(a);
    else if (sub === 2) cnDrawWave(a);
    else cnDrawSolar(a);
  }

  function cnDraw() {
    if (S.cn1A > 0.01) cnDrawScene1(S.cn1A);
    if (S.cn2A > 0.01) cnDrawScene2(S.cn2A);
    if (S.cn3A > 0.01) cnDrawScene3(S.cn3A);
    if (S.cn4A > 0.01) cnDrawScene4(S.cn4A);
    if (S.cn5A > 0.01) cnDrawScene5(S.cn5A);
    if (S.cn6A > 0.01) drawScene6Generic(CN6, S.cn6, S.cn6A);
    /* 体験中は汎用の x = … を描画後に戻す */
    if (mode === 'waiting') Promise.resolve().then(cnSyncReadout);
  }

  /* ================================================================== */
  /* 体験（切断角／離心率／距離差）の読み上げ                            */
  /* ================================================================== */
  function cnUpdateReadout(fn) {
    if (!readoutEl) return;
    var val = fn();
    if (readoutEl.textContent !== val) readoutEl.textContent = val;
  }
  function cnReadoutA() {
    var e = cnEFromAlpha(S.cnaAlpha);
    var rel = S.cnaAlpha < 0.5 ? '真横'
      : (S.cnaAlpha < 54.5 ? '斜面55°より緩い'
      : (S.cnaAlpha <= 55.5 ? '斜面55°と同じ' : '斜面55°より急'));
    cnUpdateReadout(function () {
      return '切断角 α = ' + S.cnaAlpha + '°（' + rel + '） ／ ' + cnShapeName(e, 0.02);
    });
    if (nValue) nValue.textContent = S.cnaAlpha + '°';
  }
  function cnReadoutE() {
    var c = 3 * S.cneE;
    cnUpdateReadout(function () {
      return '離心率 e = ' + S.cneE.toFixed(2) + ' ／ 焦点間 = ' + (2 * c).toFixed(1) +
        ' ／ PF₁+PF₂ = 6.00';
    });
    if (nValue) nValue.textContent = S.cneE.toFixed(2);
  }
  function cnReadoutH() {
    var a = S.cnhA;
    var absA = Math.abs(a);
    cnUpdateReadout(function () {
      if (absA < 0.05) return '到達時間差（距離の差） 0.0 ／ 垂直二等分線';
      return '到達時間差（距離の差） ' + (2 * absA).toFixed(1) +
        ' ／ ' + (a > 0 ? 'F₂ に近い側' : 'F₁ に近い側');
    });
    if (nValue) nValue.textContent = (a >= 0 ? '+' : '') + (2 * a).toFixed(1);
  }

  /* 体験ステップ中は、テンプレートが毎フレーム書き込む汎用の読み上げ行
     （x = …）を、描画のあとに自前の内容へ戻す。
     他単元も readout の setter を差し替えるため、setter の奪い合いを避けて
     マイクロタスクで上書きする（1フレームだけ x = … が出るのを防ぐ）。 */
  function cnPromptActive() {
    if (mode !== 'waiting' || !promptEl || promptEl.hidden) return false;
    var k = promptKind();
    return k === 'cna' || k === 'cne' || k === 'cnh';
  }
  function cnSyncReadout() {
    if (!cnPromptActive()) return;
    var k = promptKind();
    if (k === 'cna') cnReadoutA();
    else if (k === 'cne') cnReadoutE();
    else if (k === 'cnh') cnReadoutH();
  }

  /* ================================================================== */
  /* ステップ定義（24ステップ）                                          */
  /* ================================================================== */
  var STEPS_CONIC = [
    /* ---- Scene 1：円錐を切ると生まれる4つの兄弟 ---- */
    {
      id: 'cn1-cone', scene: 1, dur: 11500, voiceAt: 0.3,
      speech: 'アイスクリームのコーンを上下二つ、先っぽどうしで合わせた形を思い浮かべてください。これを平らなナイフで真横に切れば、切り口はきれいな円になります。',
      enter: cnEnterS1a,
      tick: function (p, ms) { cnTickS1a(ms); }
    },
    {
      id: 'cn1-slice', scene: 1, dur: 10068, voiceAt: 0.3,
      speech: 'ナイフを少し傾けると楕円。円錐の傾きとそろえると放物線。さらに急にすると、上下に分かれた双曲線が現れます。',
      enter: cnEnterS1b,
      tick: function (p, ms) { cnTickS1b(ms); }
    },
    {
      id: 'cn1-cone2', scene: 1, dur: 8916, voiceAt: 0.3,
      speech: '切る角度が、円錐の斜面と比べて緩いか急かで、切り口の種類が決まります。境目が放物線なんです。',
      enter: cnEnterS1c,
      tick: function (p, ms) { cnTickS1c(ms); }
    },
    {
      id: 'cn1-play', scene: 1, dur: 6972, voiceAt: 0.3,
      interactive: true, interactiveKind: 'cna',
      speech: '切る角度のスライダーを動かして、四つの曲線が次々に姿を変える境目を確かめてみましょう。',
      enter: cnEnterS1d,
      tick: function (p, ms) { cnTickS1d(ms); }
    },
    /* ---- Scene 2：二つの焦点がつくる「楕円」と惑星 ---- */
    {
      id: 'cn2-string', scene: 2, dur: 14000, voiceAt: 0.3,
      speech: '二本の画びょうに一本の糸をかけ、ピンと張ったまま鉛筆を回すと楕円が描けます。この画びょうを刺した二つの基準点を「焦点」と呼びます。二つの焦点からの距離の合計が、いつも同じになる曲線です。',
      enter: cnEnterS2a,
      tick: function (p, ms) { cnTickS2a(ms); }
    },
    {
      id: 'cn2-kepler', scene: 2, dur: 7812, voiceAt: 0.3,
      speech: '地球や火星、ハレー彗星が太陽のまわりを回る軌道は、太陽を一つの焦点に置いた楕円なんです。',
      enter: cnEnterS2b,
      tick: function (p, ms) { cnTickS2b(ms); }
    },
    {
      id: 'cn2-play', scene: 2, dur: 8628, voiceAt: 0.3,
      interactive: true, interactiveKind: 'cne',
      speech: 'つぶれ具合を表す離心率を動かして、円から細長い彗星の軌道まで、焦点と距離の合計を比べてみましょう。',
      enter: cnEnterS2c,
      tick: function (p, ms) { cnTickS2c(ms); }
    },
    {
      id: 'cn2-whisper', scene: 2, dur: 17500, voiceAt: 0.3,
      speech: '楕円の焦点には、光や音を反射させて集める性質もあります。楕円の壁でできた部屋では、一つの焦点で小さくささやくと、壁で反射した音がもう一つの焦点に集まり、離れていてもはっきり聞こえます。体の中の石を切らずに衝撃波で砕く「結石破砕」という医療にも使われているんです。',
      enter: cnEnterS2d,
      tick: function (p, ms) { cnTickS2d(ms); }
    },
    /* ---- Scene 3：時間差で位置を突き止める「双曲線」 ---- */
    {
      id: 'cn3-diff', scene: 3, dur: 9400, voiceAt: 0.3,
      speech: '楕円が距離の「合計」が一定なのに対し、二つの焦点からの距離の「差」が一定になる点を集めたのが、双曲線です。',
      enter: cnEnterS3a,
      tick: function (p, ms) { cnTickS3a(ms); }
    },
    {
      id: 'cn3-eq', scene: 3, dur: 11200, voiceAt: 0.3,
      speech: '双曲線は、左右や上下に向かい合う二つのカーブになります。遠くへ伸ばしていくと、二本のまっすぐな線、漸近線に限りなく近づいていくのが特徴です。',
      enter: cnEnterS3b,
      tick: function (p, ms) { cnTickS3b(ms); }
    },
    {
      id: 'cn3-play', scene: 3, dur: 16500, voiceAt: 0.3,
      interactive: true, interactiveKind: 'cnh',
      speech: 'たとえば遭難した船からの電波を、離れた二つの受信局で受け取って場所を探すとします。電波は一定の速さで届くので、到着した時間の差が分かれば「二つの局からの距離の差」が分かり、発信源がいる候補が双曲線一本に絞れるんです。時間差を動かして確かめてみましょう。',
      enter: cnEnterS3c,
      tick: function (p, ms) { cnTickS3c(ms); }
    },
    {
      id: 'cn3-locate', scene: 3, dur: 16500, voiceAt: 0.3,
      speech: 'ただ、二つの局だけでは「この線の上のどこか」までしか分かりません。そこでもう一つの受信局を足すと、二本の双曲線が一点で交わります。雷の落ちた場所や、船・飛行機の測位、GPSの計算に使われている仕組みです。',
      enter: cnEnterS3d,
      tick: function (p, ms) { cnTickS3d(ms); }
    },
    /* ---- Scene 4：中心からの距離と角度で描く「極座標」 ---- */
    {
      id: 'cn4-polar', scene: 4, dur: 14500, voiceAt: 0.3,
      speech: 'カーブを式で表すとき、縦と横ではなく「中心からの距離と角度」を使うとぐっと簡単になることがあります。これが極座標です。角度が増えるほど中心から離れるようにすると、ぐるぐる巻く螺旋も一つの式で表せます。',
      enter: cnEnterS4a,
      tick: function (p, ms) { cnTickS4a(ms); }
    },
    {
      id: 'cn4-mic', scene: 4, dur: 14500, voiceAt: 0.3,
      speech: 'マイクを中心に置いて、各方向の「音の拾いやすさ」を中心からの長さで表すと、ハート型のカージオイドになります。正面は長さが最大でよく拾い、後ろは長さゼロで雑音をカットする設計なんです。',
      enter: cnEnterS4b,
      tick: function (p, ms) { cnTickS4b(ms); }
    },
    {
      id: 'cn4-spiral', scene: 4, dur: 7668, voiceAt: 0.3,
      speech: '台風の雲の渦や銀河の腕も、中心からの距離と角度で描くと、美しい螺旋として表せます。',
      enter: cnEnterS4c,
      tick: function (p, ms) { cnTickS4c(ms); }
    },
    /* ---- Scene 5：宇宙を旅する軌道と、遠くを見る望遠鏡 ---- */
    {
      id: 'cn5-swing', scene: 5, dur: 14800, voiceAt: 0.3,
      speech: '宇宙探査機が遠くの星へ向かうとき、動いている惑星の重力に引っ張られて進路が双曲線に曲がります。このとき惑星の勢いをもらって、燃料を節約しながら一気に加速できるんです。これをスイングバイと呼びます。',
      enter: cnEnterS5a,
      tick: function (p, ms) { cnTickS5a(ms); }
    },
    {
      id: 'cn5-scope', scene: 5, dur: 18500, voiceAt: 0.3,
      speech: '次は光や電波を集める仕組みです。放物線を回したお椀型の鏡は、まっすぐ届いた光や電波を反射して必ず一点、焦点に集めます。大型望遠鏡では、筒が長くなりすぎないよう、その手前に双曲面の小さな鏡を置いて光を後ろへ折り返し、遠くの宇宙をくっきり写すんです。',
      enter: cnEnterS5b,
      tick: function (p, ms) { cnTickS5b(ms); }
    },
    {
      id: 'cn5-wave', scene: 5, dur: 15500, voiceAt: 0.3,
      speech: '衛星放送を受けるパラボラアンテナも、同じ放物面のお皿です。お皿のカーブを深くすると電波が集まる受信機までの距離が短くなり、浅くすると長くなります。設置スペースや目的に合わせて、このカーブを設計しているんです。',
      enter: cnEnterS5c,
      tick: function (p, ms) { cnTickS5c(ms); }
    },
    {
      id: 'cn5-solar', scene: 5, dur: 8244, voiceAt: 0.3,
      speech: '太陽熱の発電所では、放物面の鏡で日光を一点に集め、その熱でお湯を沸かして発電します。',
      enter: cnEnterS5d,
      tick: function (p, ms) { cnTickS5d(ms); }
    },
    /* ---- Scene 6：自然界が選ぶカーブを読み解く ---- */
    {
      id: 'cn6-recap', scene: 6, dur: 13644, voiceAt: 0.3,
      speech: '円錐の切り口、惑星の楕円、ささやきの焦点、時間差の双曲線、マイクの極座標、宇宙探査と望遠鏡。どれも二次曲線が働いていました。',
      enter: function () { cn6Enter(0); },
      tick: function (p, ms) { cn6Tick(0, ms); }
    },
    {
      id: 'cn6-kinds-1', scene: 6, dur: 19428, voiceAt: 0.3,
      speech: '二次曲線の使い方は、大きく五つあります。一つ目は、惑星や人工衛星の公転軌道を描くこと。二つ目は、焦点の性質で光や音を集めたり伝えたりすること。三つ目は、到着の時間差から発信源の位置を突き止めること。',
      enter: function () { cn6Enter(1); },
      tick: function (p, ms) { cn6Tick(1, ms); }
    },
    {
      id: 'cn6-kinds-2', scene: 6, dur: 10476, voiceAt: 0.3,
      speech: '四つ目は、極座標でマイクの指向性や螺旋を設計すること。五つ目は、重力を使って宇宙探査機の進路と速さを操ることです。',
      enter: function () { cn6Enter(2); },
      tick: function (p, ms) { cn6Tick(2, ms); }
    },
    {
      id: 'cn6-many', scene: 6, dur: 34800, voiceAt: 0.3,
      speech: '宇宙や波や焦点が関わる場面なら、なんでも。惑星軌道、人工衛星、ハレー彗星、スイングバイ、反射望遠鏡、衛星アンテナ、結石破砕、音響ホール、GPS測位、落雷位置、震源特定、ソナー探知。レーダー画面、指向性マイク、スピーカー、冷却塔の形、アーチ建築、歯車の曲線、レコード溝、渦巻きバネ、電子レンズ、粒子衝突、カメラ曲面、ライト反射。',
      enter: function () { cn6Enter(3); },
      tick: function (p, ms) { cn6Tick(3, ms); }
    },
    {
      id: 'cn6-close', scene: 6, dur: 11748, voiceAt: 0.5,
      speech: '円錐を切るだけで生まれるシンプルなカーブが、星の巡りも私たちの通信も貫いている。二次曲線は、宇宙と暮らしをつなぐ美しい形の法則です。',
      enter: function () { cn6Enter(4); },
      tick: function (p, ms) { cn6Tick(4, ms); }
    }
  ];

  /* ================================================================== */
  /* 登録                                                                */
  /* ================================================================== */
  registerExternalUnit({
    key: 'conic',
    exGlyph: function (idx, c, x, y, s) { cn6ExGlyph(CN6_EX_KINDS[idx], c, x, y, s); },
    order: 13,
    title: '2次曲線 — 宇宙と電波を描くカーブ',
    short: '2次曲線',
    sub: '— 宇宙と電波を描くカーブ',
    sceneTitles: {
      1: '円錐を切ると生まれる4つの兄弟',
      2: '二つの焦点がつくる「楕円」と惑星',
      3: '時間差で位置を突き止める「双曲線」',
      4: '中心からの距離と角度で描く「極座標」',
      5: '宇宙を旅する軌道と、遠くを見る望遠鏡',
      6: '自然界が選ぶカーブを読み解く'
    },
    total: 6,
    endTitle: '円錐から生まれるカーブが、宇宙と電波をつなぐ',
    endText: '円錐の切り口も、惑星の楕円軌道も、音の届く回廊も、時間差で位置を絞る双曲線も、マイクの極座標も。2次曲線は、宇宙と暮らしを貫く形の法則です。',
    canvasLabel: '2次曲線の図。円錐の切り口、楕円の焦点、双曲線の測位、極座標の螺旋、スイングバイと望遠鏡を6つのシーンで表します。',
    cardMeta: '全6シーン・約5分',
    cardSvg:
      '<svg viewBox="0 0 120 72" fill="none" stroke="currentColor" stroke-width="2.2" ' +
      'stroke-linecap="round" stroke-linejoin="round">' +
      '<ellipse cx="60" cy="37" rx="31" ry="20"/>' +
      '<circle cx="44" cy="37" r="2.5" fill="#D94E41" stroke="none"/>' +
      '<circle cx="76" cy="37" r="2.5" fill="#D94E41" stroke="none"/>' +
      '<path d="M5 68 C36 50 40 24 19 3" stroke="#D94E41" opacity=".9"/>' +
      '<path d="M115 68 C84 50 80 24 101 3" stroke="#D94E41" opacity=".9"/>' +
      '<path d="M8 62 L112 9" opacity=".28"/>' +
      '</svg>',
    steps: STEPS_CONIC,
    audioMs: {
      'cn1-cone': 12096, 'cn1-slice': 10008, 'cn1-cone2': 9504, 'cn1-play': 6888,
      'cn2-string': 14784, 'cn2-kepler': 8160, 'cn2-play': 9384, 'cn2-whisper': 23976,
      'cn3-diff': 8496, 'cn3-eq': 12840, 'cn3-play': 22920, 'cn3-locate': 18648,
      'cn4-polar': 17832, 'cn4-mic': 15792, 'cn4-spiral': 7800,
      'cn5-swing': 17928, 'cn5-scope': 26472, 'cn5-wave': 18120, 'cn5-solar': 8688,
      'cn6-recap': 14040, 'cn6-kinds-1': 19392, 'cn6-kinds-2': 11352,
      'cn6-many': 33864, 'cn6-close': 13632
    },
    prompts: {
      cna: {
        title: '切る角度を変えてみよう',
        hint: 'スライダー（または左右の矢印キー）で切断面の角度 α を動かすと、切り口の形が次々と変わります。α が斜面と同じ 55° を超える瞬間に注目してください。',
        slider: {
          box: stageSlider, range: nRange, labelEl: nLabel, labelText: '切断角 α',
          min: 0, max: 75, step: 1,
          get: function () { return S.cnaAlpha; },
          set: function (v) { S.cnaAlpha = clamp(Math.round(v), 0, 75); },
          format: function (v) { return String(Math.round(v)); },
          valueText: function () {
            return '切断角 ' + S.cnaAlpha + '度、切り口は ' +
              cnShapeName(cnEFromAlpha(S.cnaAlpha), 0.02);
          }
        },
        readout: cnReadoutA
      },
      cne: {
        title: '離心率を変えてみよう',
        hint: 'スライダーで離心率 e を動かすと、楕円の形と焦点の間隔が変わります。それでも PF₁ + PF₂ はいつも 6.0 のままです。',
        slider: {
          box: stageSlider, range: nRange, labelEl: nLabel, labelText: '離心率 e',
          min: 0, max: 0.85, step: 0.05,
          get: function () { return S.cneE; },
          set: function (v) { S.cneE = clamp(Math.round(v * 20) / 20, 0, 0.85); },
          format: function (v) { return Number(v).toFixed(2); },
          valueText: function () { return '離心率 ' + S.cneE.toFixed(2); }
        },
        readout: cnReadoutE
      },
      cnh: {
        title: '時間差を変えてみよう',
        hint: 'スライダーで到達時間差を動かすと、2つの受信局からの距離の差が変わります。0のときは垂直二等分線、それ以外は左右どちらかの双曲線の枝になります。',
        slider: {
          box: stageSlider, range: nRange, labelEl: nLabel, labelText: '到達時間差（距離の差）',
          min: -2.6, max: 2.6, step: 0.1,
          get: function () { return S.cnhA; },
          set: function (v) { S.cnhA = clamp(Math.round(v * 10) / 10, -2.6, 2.6); },
          format: function (v) { var d = 2 * Number(v); return (d >= 0 ? '+' : '') + d.toFixed(1); },
          valueText: function () {
            return '到達時間差（距離の差） ' + (2 * Math.abs(S.cnhA)).toFixed(1);
          }
        },
        readout: cnReadoutH
      }
    },
    draw: cnDraw,
    resetState: function () {
      S.cnScene = 0;
      S.cn1A = 0; S.cn1AT = 0; S.cn2A = 0; S.cn2AT = 0;
      S.cn3A = 0; S.cn3AT = 0; S.cn4A = 0; S.cn4AT = 0;
      S.cn5A = 0; S.cn5AT = 0; S.cn6A = 0; S.cn6AT = 0;
      S.cnSubs = [0, 0, 0, 0, 0, 0];
      S.cn1Reveal = 0; S.cn1Alpha = 0;
      S.cn2Draw = 0; S.cn2Orbit = 0; S.cn2Whisper = 0;
      S.cn3Wave = 0; S.cn3Hyper = 0; S.cn3EqCurve = 0; S.cn3EqForm = 0;
      S.cn3Asym = 0; S.cn3Locate = 0;
      S.cn4Spiral = 0; S.cn4Mic = 0; S.cn4Spiral2 = 0;
      S.cn5Fly = 0; S.cn5Scope = 0; S.cn5Wave = 0; S.cn5Solar = 0;
      S.cnaAlpha = 20; S.cneE = 0.60; S.cnhA = 1.4;
      if (!S.cn6) {
        S.cn6 = { step: 0, ms: 0, dot: [], cur: -1, typeOn: [], typeLit: [],
          ex: [], exLit: [], baseA: 0, kindsA: 0, gridA: 0, closeA: 0, tan: 0 };
      }
      var i;
      for (i = 0; i < 6; i++) { S.cn6.dot[i] = 0; }
      for (i = 0; i < 5; i++) { S.cn6.typeOn[i] = 0; S.cn6.typeLit[i] = 1; }
      for (i = 0; i < 24; i++) { S.cn6.ex[i] = 0; S.cn6.exLit[i] = 1; }
      s6gReset(S.cn6);
    },
    resetStep: function (st) {
      S.cn1AT = 0; S.cn2AT = 0; S.cn3AT = 0;
      S.cn4AT = 0; S.cn5AT = 0; S.cn6AT = 0;
      S.cnScene = st ? st.scene : 0;
    },
    alphas: [
      ['cn1A', 'cn1AT'], ['cn2A', 'cn2AT'], ['cn3A', 'cn3AT'],
      ['cn4A', 'cn4AT'], ['cn5A', 'cn5AT'], ['cn6A', 'cn6AT']
    ]
  });
})();
