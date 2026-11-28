/* ================================================================== */
/* 単元15「複素数 — 回転を「かけ算」にする数」                          */
/*   src/units/complex.js                                               */
/*   build.mjs が template.html の IIFE 内（registerExternalUnit の位置） */
/*   へ結合する独立した断片。外側とは registerExternalUnit だけでつながる。 */
/*   数値モデル・セリフ・dur / voiceAt は 15_ai.md（設計書）を正とする。   */
/* ================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------ */
  /* 音声の実測長（round(ファイルサイズ / 12) - 60 ms）                    */
  /*   audio/nemo/cx*.mp3 のサイズから算出。作り直したらここを更新する。   */
  /* ------------------------------------------------------------------ */
  var CX_AUDIO = {
    'cx1-neg': 9468, 'cx1-rot90': 11124, 'cx1-plane': 12012, 'cx1-add': 8532,
    'cx2-mul': 13044, 'cx2-play': 7044, 'cx2-cg': 11172, 'cx2-compose': 7620,
    'cx3-ac': 12828, 'cx3-phase': 12012, 'cx3-series': 9444, 'cx3-play': 8028,
    'cx4-mandel': 14316, 'cx4-zoom': 9012, 'cx4-play': 8004,
    'cx5-ctrl': 14340, 'cx5-pole': 8796, 'cx5-quantum': 13404,
    'cx6-recap': 13596, 'cx6-kinds-1': 21468, 'cx6-kinds-2': 10284,
    'cx6-many': 42468, 'cx6-close': 12324
  };

  /* 各ステップの設計尺（tick の進み具合を ms から決めるための定数） */
  var CX1_DUR = [9500, 10000, 9000, 16000];
  var CX2_DUR = [10000, 7500, 9000, 16000];
  var CX3_DUR = [10000, 10000, 16000, 7500];
  var CX4_DUR = [10000, 16000, 7500];
  var CX5_DUR = [10500, 16000, 10500];

  var DEG = Math.PI / 180;
  var TAU = Math.PI * 2;

  /* ------------------------------------------------------------------ */
  /* 小道具（手描き風の共通部品）                                          */
  /* ------------------------------------------------------------------ */
  function cxF() { return fx(); }
  /* 文字サイズ（1280 で 軸11px / 数値14px / 見出し16px を下限に） */
  function cxAxisSize() { return Math.max(9.5, 9.7 * cxF()); }
  function cxNumSize() { return Math.max(11, 11.9 * cxF()); }
  function cxHeadSize(txt) {
    var base = Math.max(12, 13.6 * cxF());
    if (!txt) return base;
    var fit = (W * 0.94) / Math.max(1, String(txt).length) * 0.96;
    return Math.max(11.5, Math.min(16, Math.min(base + 4, fit)));
  }
  function cxLineW() { return Math.max(1.3, 1.45 * cxF()); }
  function cxRightLimit() { return W - (W < 620 ? 54 : 58); }
  function cxCue(p, a, b) { return clamp((p - a) / ((b - a) || 1), 0, 1); }
  function cxFmt(v, n) { return v.toFixed(n == null ? 1 : n); }

  /* 円弧（角度はラジアン・画面座標） */
  function cxArc(ax, ay, r, a0, a1, color, alpha, width) {
    if (alpha <= 0.01 || r <= 0.5) return;
    var pts = [], N = Math.max(8, Math.round(Math.abs(a1 - a0) / 0.10)), i, t;
    for (i = 0; i <= N; i++) {
      t = a0 + (a1 - a0) * i / N;
      pts.push([ax + Math.cos(t) * r, ay + Math.sin(t) * r]);
    }
    inkPts(pts, {
      color: color || C.verm, width: width == null ? cxLineW() : width,
      jitter: 0.2, seed: 71, alpha: alpha
    });
  }

  /* 角度記号（弧＋ラベル） */
  function cxAngleMark(ax, ay, r, a0, a1, label, alpha, color, dx, dy) {
    cxArc(ax, ay, r, a0, a1, color || C.verm, alpha);
    if (!label) return;
    var mid = (a0 + a1) / 2;
    text(label, ax + Math.cos(mid) * r * 1.30 + (dx || 0), ay + Math.sin(mid) * r * 1.30 + (dy || 0), {
      size: cxAxisSize(), color: color || C.verm, alpha: alpha, weight: 700,
      maxWidth: W * 0.32
    });
  }

  /* 見出し（1行 or 2行。16px を上限に入る範囲で最大化） */
  function cxHeading(lines, alpha, yTop) {
    var narrow = W < 620;
    var arr = narrow ? lines : [lines.join('')];
    var maxLen = 0, i, s;
    for (i = 0; i < arr.length; i++) maxLen = Math.max(maxLen, arr[i].length);
    s = Math.min(16, Math.max(12, (W * 0.94) / Math.max(1, maxLen) * 0.96));
    var y = yTop == null ? H * 0.045 : yTop;
    for (i = 0; i < arr.length; i++) {
      text(arr[i], W / 2, y + s * 0.7 + i * s * 1.35, {
        size: s, weight: 700, alpha: alpha, maxWidth: W * 0.94
      });
    }
    return y + s * 1.35 * arr.length;
  }

  function cxStack(items, alpha, yTop) {
    var y = yTop == null ? H * 0.10 : yTop;
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      if (typeof it === 'string') it = { text: it };
      var s = it.size == null ? cxNumSize() : it.size;
      text(it.text, W / 2, y + s * 0.62, {
        size: s, weight: it.weight || 700, color: it.color || C.ink,
        alpha: alpha * (it.alpha == null ? 1 : it.alpha), maxWidth: W * 0.94
      });
      y += s * 1.5;
    }
    return y;
  }
  function cxValueStrip(lines, alpha, yTop) { return cxStack(lines, alpha, yTop); }

  function cxCaption(lines, alpha, color) {
    var s = cxNumSize();
    var y = H * 0.90 - (lines.length - 1) * s * 1.5;
    for (var i = 0; i < lines.length; i++) {
      text(lines[i], W / 2, y + i * s * 1.5, {
        size: s, alpha: alpha, color: color || C.ink, maxWidth: W * 0.94
      });
    }
  }

  /* 点 */
  function cxDot(x, y, r, color, a) {
    if (a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, Math.max(1.2, r), 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  /* 複素平面の写像（x 右・y 上、縦横同じ縮尺） */
  function cxBox(xmin, xmax, ymin, ymax, bx, by, bw, bh) {
    var s = Math.min(bw / (xmax - xmin), bh / (ymax - ymin));
    var ox = bx + bw / 2 - (xmin + xmax) / 2 * s;
    var oy = by + bh / 2 + (ymin + ymax) / 2 * s;
    return {
      s: s, ox: ox, oy: oy, xmin: xmin, xmax: xmax, ymin: ymin, ymax: ymax,
      X: function (x) { return ox + x * s; },
      Y: function (y) { return oy - y * s; }
    };
  }

  /* 座標軸（実軸・虚軸） */
  function cxAxes(P, a, opt) {
    opt = opt || {};
    var as = cxAxisSize();
    var seed = opt.seed || 810;
    inkPts([[P.X(P.xmin), P.Y(0)], [P.X(P.xmax), P.Y(0)]], {
      color: C.ink, width: 1.15, jitter: 0.2, seed: seed, alpha: a * 0.72
    });
    inkPts([[P.X(0), P.Y(P.ymax)], [P.X(0), P.Y(P.ymin)]], {
      color: C.ink, width: 1.15, jitter: 0.2, seed: seed + 1, alpha: a * 0.72
    });
    text(opt.xLabel || '実', P.X(P.xmax), P.Y(0) + as * 1.35,
      { size: as, align: 'right', color: C.light, alpha: a });
    text(opt.yLabel || '虚', P.X(0) + as * 0.55, P.Y(P.ymax),
      { size: as, align: 'left', color: C.light, alpha: a });
    text('O', P.X(0) - as * 0.45, P.Y(0) + as * 1.3,
      { size: as, align: 'right', color: C.light, alpha: a });
  }

  /* 目盛り付きの小さな数直線（実軸の 1 と −1 など） */
  function cxTicks(P, list, a, opt) {
    opt = opt || {};
    var as = cxAxisSize(), i;
    for (i = 0; i < list.length; i++) {
      var v = list[i].v, lab = list[i].label;
      inkPts([[P.X(v), P.Y(0) - P.s * 0.06], [P.X(v), P.Y(0) + P.s * 0.06]], {
        color: C.ink, width: 1.1, jitter: 0.12, seed: 820 + i, alpha: a * 0.7
      });
      text(lab, P.X(v), P.Y(0) + as * 1.35,
        { size: as, color: C.light, alpha: a * 0.95, maxWidth: W * 0.2 });
    }
  }

  /* ================================================================== */
  /* 状態のリセット（cx 接頭辞のフィールドだけを触る）                     */
  /* ================================================================== */
  function cx1Reset() { S.cx1Step = 0; S.cx1Ms = 0; S.cx1P = 0; }
  function cx2Reset() { S.cx2Step = 0; S.cx2Ms = 0; S.cx2P = 0; S.cxr = 60; }
  function cx3Reset() { S.cx3Step = 0; S.cx3Ms = 0; S.cx3P = 0; S.cxa = 2.0; }
  function cx4Reset() { S.cx4Step = 0; S.cx4Ms = 0; S.cx4P = 0; S.cxm = -0.5; }
  function cx5Reset() { S.cx5Step = 0; S.cx5Ms = 0; S.cx5P = 0; }
  function cx6Reset() {
    S.cx6 = {
      step: 0, ms: 0,
      dot: [0, 0, 0, 0, 0, 0], cur: -1,
      typeOn: [0, 0, 0, 0, 0], typeLit: [1, 1, 1, 1, 1],
      ex: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      exLit: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      baseA: 1, kindsA: 0, gridA: 0, closeA: 0, tan: 0
    };
  }

  function cxResetAll() {
    var i;
    for (i = 1; i <= 6; i++) { S['cx' + i + 'A'] = 0; S['cx' + i + 'AT'] = 0; }
    cx1Reset();
    cx2Reset();
    cx3Reset();
    cx4Reset();
    cx5Reset();
    cx6Reset();
  }

  /* ステップ移動時：他単元の絵を落とし、該当シーンだけを立てる */
  function cxResetStep(st) {
    var n = st ? st.scene : 0, i;
    for (i = 1; i <= 6; i++) S['cx' + i + 'AT'] = (n === i) ? 1 : 0;
    /* 他単元（微分・積分・二次関数）のアルファも落とす（残像防止） */
    S.carAT = 0; S.graphAT = 0; S.parAT = 0; S.meterAT = 0;
    S.secAT = 0; S.limitAT = 0; S.pAT = 0; S.qAT = 0;
    S.s3AT = 0; S.s4AT = 0; S.s5AT = 0; S.s6AT = 0;
    S.iScene = 0;
    S.i1AT = 0; S.i2AT = 0; S.i3AT = 0; S.i4AT = 0; S.i5AT = 0; S.i6AT = 0;
    S.q1AT = 0; S.q2AT = 0; S.q3AT = 0; S.q4AT = 0; S.q5AT = 0; S.q6AT = 0;
    cx1Reset();
    cx2Reset();
    cx3Reset();
    cx4Reset();
    cx5Reset();
    cx6Reset();
  }

  /* シーン別アルファは、どのステップの enter でも「全シーン分」を決め直す */
  function cxEnter(n) {
    var i;
    for (i = 1; i <= 6; i++) S['cx' + i + 'AT'] = (n === i) ? 1 : 0;
  }

  /* ================================================================== */
  /* Scene 1：「存在しない数」ではなく「回転の数」                         */
  /* ================================================================== */
  function cx1Enter(step) {
    cxEnter(1);
    cx1Reset();
    S.cx1Step = step;
    S.cx1P = 0;
  }
  function cx1Tick(step, ms) {
    S.cx1Step = step;
    S.cx1Ms = ms;
    S.cx1P = clamp(ms / CX1_DUR[step], 0, 1);
  }
  function cx1Geo() {
    var narrow = W < 620;
    return {
      narrow: narrow,
      midY: H * (narrow ? 0.52 : 0.56),
      u: Math.min(W * (narrow ? 0.10 : 0.075), H * (narrow ? 0.14 : 0.17))
    };
  }
  function cx1PlaneBox() {
    var narrow = W < 620;
    var rs = sliderReserve();
    var bottom = H - Math.max(rs, 0) - H * 0.09;
    var bx = narrow ? W * 0.07 : W * 0.13;
    var bw = narrow ? W * 0.86 : W * 0.62;
    var by = H * 0.31;
    var bh = Math.max(H * 0.34, Math.min(H * 0.50, bottom - by));
    return { x: bx, y: by, w: bw, h: bh, narrow: narrow };
  }

  function cx1Draw(a) {
    if (a <= 0.01) return;
    var step = S.cx1Step | 0;
    var p = S.cx1P || 0;
    var f = cxF();
    var as = cxAxisSize();
    var ns = cxNumSize();
    var i, u, ox, mid, rv;

    if (step === 0) {
      var g = cx1Geo();
      ox = W * 0.5; mid = g.midY; u = g.u;
      inkPts([[ox - 2.7 * u, mid], [ox + 2.7 * u, mid]], {
        color: C.ink, width: cxLineW(), jitter: 0.3, seed: 801, alpha: a
      });
      for (i = -2; i <= 2; i++) {
        var tx = ox + i * u;
        inkPts([[tx, mid - u * 0.10], [tx, mid + u * 0.10]], {
          color: C.ink, width: 1.15, jitter: 0.15, seed: 802 + i, alpha: a * 0.75
        });
        text(i === 0 ? '0' : (i < 0 ? '\u2212' + Math.abs(i) : String(i)), tx, mid + as * 1.55,
          { size: as, color: C.light, alpha: a });
      }
      text('実数の数直線', ox + 2.7 * u, mid - as * 1.2,
        { size: as, align: 'right', color: C.light, alpha: a * 0.9 });

      rv = cxCue(p, 0.18, 0.78);
      /* 半回転の道筋（薄墨）→ 朱で進む */
      cxArc(ox, mid, u, 0, -Math.PI, C.light, a * 0.26, 1.1);
      cxArc(ox, mid, u, 0, -Math.PI * rv, C.verm, a * 0.95, Math.max(1.9, 2.3 * f));
      var px = ox + Math.cos(-Math.PI * rv) * u;
      var py = mid + Math.sin(-Math.PI * rv) * u;
      cxDot(px, py, Math.max(3.2, 4.2 * f), C.verm, a);
      cxDot(ox + u, mid, Math.max(2.4, 3.0 * f), C.ink, a * 0.9);
      if (rv > 0.02) {
        /* 進行方向の矢じり（円の接線方向） */
        var tng = -Math.PI * rv + Math.PI / 2;
        var hx1 = px - Math.cos(tng) * u * 0.16 - Math.sin(tng) * u * 0.10;
        var hy1 = py - Math.sin(tng) * u * 0.16 + Math.cos(tng) * u * 0.10;
        var hx2 = px - Math.cos(tng) * u * 0.16 + Math.sin(tng) * u * 0.10;
        var hy2 = py - Math.sin(tng) * u * 0.16 - Math.cos(tng) * u * 0.10;
        inkPts([[hx1, hy1], [px, py], [hx2, hy2]], {
          color: C.verm, width: Math.max(1.6, 1.9 * f), jitter: 0.2, seed: 803, alpha: a
        });
      }
      pill([1 + ' \u00D7 (\u22121) = \u22121'], W * 0.5, H * (g.narrow ? 0.20 : 0.22), {
        size: ns + 0.3, alpha: a * cxCue(p, 0.62, 0.86), maxW: W * 0.86,
        border: 'rgba(217,78,65,.35)'
      });
      cxCaption(g.narrow ? ['\u22121 を掛けるのは', '180\u00B0 の半回転']
        : ['\u22121 を掛けるのは、180\u00B0 の半回転'], a * 0.92);

    } else if (step === 1) {
      var narrow = W < 620;
      ox = W * 0.5;
      var oy = H * (narrow ? 0.58 : 0.54);
      var R = Math.min(W * (narrow ? 0.26 : 0.16), H * (narrow ? 0.21 : 0.25));
      var q = cxCue(p, 0.08, 0.92);
      inkPts([[ox - R * 1.32, oy], [ox + R * 1.32, oy]], {
        color: C.ink, width: 1.15, jitter: 0.2, seed: 811, alpha: a * 0.7
      });
      inkPts([[ox, oy + R * 1.32], [ox, oy - R * 1.32]], {
        color: C.ink, width: 1.15, jitter: 0.2, seed: 812, alpha: a * 0.7
      });
      cxArc(ox, oy, R, 0, -TAU, C.light, a * 0.34, 1.1);
      var names = ['1', 'i', '\u22121', '\u2212i'];
      var dirs = [[1, 0], [0, 1], [-1, 0], [0, -1]];
      for (i = 0; i < 4; i++) {
        var on = q > i * 0.25 - 0.02 ? 1 : 0.28;
        var isVert = dirs[i][0] === 0;
        var lx, lyy, al = 'center';
        if (isVert) {
          lx = ox + as * 0.85;
          lyy = oy - dirs[i][1] * R * 1.30;
          al = 'left';
        } else {
          lx = ox + dirs[i][0] * R * 1.26;
          lyy = oy + as * 0.45;
        }
        text(names[i], lx, lyy, {
          size: ns, color: on > 0.5 ? C.verm : C.light, alpha: a * on, weight: 700,
          align: al, maxWidth: W * 0.2
        });
      }
      /* 軌跡と動点 */
      cxArc(ox, oy, R, 0, -TAU * q, C.verm, a, Math.max(1.9, 2.3 * f));
      cxDot(ox + Math.cos(-TAU * q) * R, oy + Math.sin(-TAU * q) * R, Math.max(3.2, 4.0 * f), C.verm, a);
      cxDot(ox, oy, Math.max(1.8, 2.2 * f), C.ink, a * 0.8);
      pill(['i \u00D7 i = \u22121   （90\u00B0 を2回 = 180\u00B0）'], W * 0.5, H * (narrow ? 0.14 : 0.15), {
        size: ns, alpha: a * 0.95, maxW: W * 0.9, border: 'rgba(217,78,65,.35)'
      });
      text('1 \u2192 i \u2192 \u22121 \u2192 \u2212i \u2192 1', ox, H * (narrow ? 0.93 : 0.895), {
        size: ns, alpha: a * 0.95, weight: 700, maxWidth: W * 0.94
      });

    } else if (step === 2) {
      var b = cx1PlaneBox();
      var P = cxBox(-1.0, 4.0, -1.2, 3.0, b.x, b.y, b.w, b.h);
      cxAxes(P, a, { seed: 831 });
      cxTicks(P, [{ v: 1, label: '1' }, { v: 2, label: '2' }, { v: 3, label: '3' }], a);
      text('2i', P.X(0) + as * 0.55, P.Y(2) + as * 0.1, { size: as, color: C.light, alpha: a });
      var rv1 = cxCue(p, 0.05, 0.44);
      var rv2 = cxCue(p, 0.42, 0.74);
      var rv3 = cxCue(p, 0.70, 0.96);
      var zx = P.X(3), zy = P.Y(2);
      if (rv1 > 0.01) {
        lineWithArrow(P.X(0), P.Y(0), lerp(P.X(0), zx, rv1), lerp(P.Y(0), zy, rv1),
          C.ink, Math.max(1.9, 2.3 * f), a);
      }
      if (rv2 > 0.01) {
        inkPts([[P.X(0), P.Y(0)], [lerp(P.X(0), zx, rv2), P.Y(0)]], {
          color: C.indigo, width: Math.max(1.8, 2.2 * f), jitter: 0.2, seed: 834, alpha: a * rv2
        });
        inkPts([[zx, P.Y(0)], [zx, lerp(P.Y(0), zy, rv2)]], {
          color: C.verm, width: Math.max(1.8, 2.2 * f), jitter: 0.2, seed: 835, alpha: a * rv2
        });
        text('3', P.X(1.5), P.Y(0) - as * 0.9, { size: as, color: C.indigo, alpha: a * rv2 });
        text('2', zx + as * 0.55, P.Y(1), {
          size: as, align: 'left', color: C.verm, alpha: a * rv2, maxWidth: W * 0.2
        });
      }
      if (rv3 > 0.01) {
        cxDot(zx, zy, Math.max(3.2, 4.0 * f), C.verm, a * rv3);
        text('z = 3 + 2i', zx + as * 0.7, zy - as * 0.9, {
          size: ns, align: 'left', color: C.verm, alpha: a * rv3, weight: 700, maxWidth: W * 0.5
        });
        cxAngleMark(P.X(0), P.Y(0), P.s * 0.55, 0, -Math.atan2(2, 3), '', a * rv3);
      }
      cxValueStrip(['|z| = \u221A(3\u00B2+2\u00B2) = \u221A13 \u2248 3.6 ／ arg z \u2248 33.7\u00B0'],
        a * cxCue(p, 0.30, 0.7), H * 0.075);
      cxCaption(b.narrow ? ['横が実数・縦が虚数。', '長さと角度で1つの数を表す']
        : ['横が実数・縦が虚数。長さと角度で1つの数を表す'], a * 0.92);

    } else {
      /* 足し算＝矢印をつなげる（平行四辺形） */
      var b3 = cx1PlaneBox();
      var P3 = cxBox(-0.7, 3.4, -0.6, 3.0, b3.x, b3.y, b3.w, b3.h);
      cxAxes(P3, a, { seed: 841 });
      var rA = cxCue(p, 0.04, 0.34), rB = cxCue(p, 0.30, 0.58), rC = cxCue(p, 0.56, 0.90);
      var a1 = [2.0, 0.8], a2 = [0.8, 1.6];
      lineWithArrow(P3.X(0), P3.Y(0), P3.X(a1[0]), P3.Y(a1[1]), C.indigo, Math.max(1.9, 2.3 * f), a * rA);
      lineWithArrow(P3.X(0), P3.Y(0), P3.X(a2[0]), P3.Y(a2[1]), C.verm, Math.max(1.9, 2.3 * f), a * rB);
      if (rC > 0.01) {
        loopDashes(P3, a1, a2, a * rC);
        lineWithArrow(P3.X(0), P3.Y(0), P3.X(a1[0] + a2[0]), P3.Y(a1[1] + a2[1]),
          C.ink, Math.max(2.1, 2.6 * f), a * rC);
        cxDot(P3.X(a1[0] + a2[0]), P3.Y(a1[1] + a2[1]), Math.max(3.2, 4.0 * f), C.verm, a * rC);
      }
      text('2 + 0.8i', P3.X(1.0), P3.Y(0.4) + as * 1.9,
        { size: as, color: C.indigo, alpha: a * rA, maxWidth: W * 0.3 });
      text('0.8 + 1.6i', P3.X(0.4) - as * 0.7, P3.Y(0.8) - as * 0.9,
        { size: as, align: 'right', color: C.verm, alpha: a * rB, maxWidth: W * 0.3 });
      text('2.8 + 2.4i', P3.X(2.8) + as * 0.5, P3.Y(2.4) - as * 0.9,
        { size: as, align: 'left', color: C.ink, alpha: a * rC, maxWidth: W * 0.3 });
      pill(['(2+0.8i) + (0.8+1.6i) = 2.8+2.4i'], W * 0.5, H * (b3.narrow ? 0.19 : 0.20), {
        size: cxNumSize(), alpha: a * rC, maxW: W * 0.94, border: 'rgba(43,91,132,.32)'
      });
      cxCaption(b3.narrow ? ['2つの回転や移動を', '1つの数にまとめられる'] : ['2つの回転や移動を、1つの数にまとめられる'],
        a * 0.92);
    }
  }

  /* 平行四辺形の残り2辺（破線） */
  function loopDashes(P, z1, z2, a) {
    if (a <= 0.01) return;
    inkPts([[P.X(z1[0]), P.Y(z1[1])], [P.X(z1[0] + z2[0]), P.Y(z1[1] + z2[1])]], {
      color: C.light, width: 1.1, jitter: 0.12, seed: 851, alpha: a * 0.9, dash: [5, 4]
    });
    inkPts([[P.X(z2[0]), P.Y(z2[1])], [P.X(z1[0] + z2[0]), P.Y(z1[1] + z2[1])]], {
      color: C.light, width: 1.1, jitter: 0.12, seed: 852, alpha: a * 0.9, dash: [5, 4]
    });
  }

  /* ================================================================== */
  /* Scene 2：複素数のかけ算で、図形をぐるっと回す                         */
  /* ================================================================== */
  var CX_TRI = [[1.2, 0.2], [2.2, 0.2], [1.7, 0.9]];

  function cx2Enter(step) {
    cxEnter(2);
    cx2Reset();
    S.cx2Step = step;
    S.cx2P = 0;
  }
  function cx2Tick(step, ms) {
    S.cx2Step = step;
    S.cx2Ms = ms;
    S.cx2P = clamp(ms / CX2_DUR[step], 0, 1);
  }
  function cx2Rot(z, deg) {
    var r = deg * DEG, c = Math.cos(r), s = Math.sin(r);
    return [z[0] * c - z[1] * s, z[0] * s + z[1] * c];
  }
  function cx2Geo() {
    var narrow = W < 620;
    var rs = sliderReserve();
    var bottom = H - Math.max(rs, 0) - H * 0.10;
    var top = H * 0.25;
    var h = Math.max(H * 0.30, bottom - top);
    var s = Math.min(W * (narrow ? 0.135 : 0.075), h * 0.21);
    return {
      narrow: narrow, s: s,
      ox: W * (narrow ? 0.44 : 0.42), oy: top + h * 0.52,
      X: function (x) { return this.ox + x * this.s; },
      Y: function (y) { return this.oy - y * this.s; }
    };
  }
  function cx2Poly(g, pts, deg, color, alpha, opt) {
    opt = opt || {};
    var i, arr = [];
    for (i = 0; i < pts.length; i++) {
      var z = cx2Rot(pts[i], deg);
      arr.push([g.X(z[0]), g.Y(z[1])]);
    }
    if (alpha <= 0.01) return arr;
    var outline = arr.concat([arr[0]]);
    if (opt.fill) {
      hatchPoly(arr, {
        alpha: alpha * 0.8, verm: !!opt.verm, stroke: color, width: Math.max(1.2, 1.5 * cxF()),
        seed: opt.seed || 861
      });
    } else {
      inkPts(outline, {
        color: color, width: opt.width == null ? cxLineW() : opt.width,
        jitter: 0.25, seed: opt.seed || 861, alpha: alpha, dash: opt.dash
      });
    }
    cxDot(arr[0][0], arr[0][1], Math.max(2.2, 2.8 * cxF()), color, alpha);
    return arr;
  }

  function cx2Draw(a) {
    if (a <= 0.01) return;
    var step = S.cx2Step | 0;
    var p = S.cx2P || 0;
    var f = cxF();
    var as = cxAxisSize();
    var ns = cxNumSize();
    var g, th, wv, i;

    if (step === 0 || step === 1 || step === 3) {
      g = cx2Geo();
      var r = g.s * 1.35;
      inkPts([[g.ox - r, g.oy], [g.ox + r, g.oy]], {
        color: C.ink, width: 1.1, jitter: 0.18, seed: 865, alpha: a * 0.55
      });
      inkPts([[g.ox, g.oy + r], [g.ox, g.oy - r]], {
        color: C.ink, width: 1.1, jitter: 0.18, seed: 866, alpha: a * 0.55
      });
      text('実', g.ox + r, g.oy + as * 1.3, { size: as, align: 'right', color: C.light, alpha: a });
      text('虚', g.ox + as * 0.5, g.oy - r, { size: as, align: 'left', color: C.light, alpha: a });

      if (step === 0) {
        th = 45 * cxCue(p, 0.06, 0.86);
        var rr0 = Math.sqrt(CX_TRI[0][0] * CX_TRI[0][0] + CX_TRI[0][1] * CX_TRI[0][1]) * g.s;
        var ang0 = Math.atan2(CX_TRI[0][1], CX_TRI[0][0]);
        cxArc(g.ox, g.oy, rr0, -ang0, -TAU, C.light, a * 0.22, 1);
        cx2Poly(g, CX_TRI, 0, C.light, a, { dash: [5, 4], seed: 867 });
        cx2Poly(g, CX_TRI, th, C.verm, a, { fill: true, verm: true, seed: 868 });
        var arcA = cxCue(p, 0.04, 0.9);
        cxArc(g.ox, g.oy, rr0, -ang0, -(ang0 + th * DEG), C.verm, a * 0.8, Math.max(1.3, 1.6 * f));
        var midA = -(ang0 + th * DEG * 0.5);
        text('\u03B8 = ' + th.toFixed(0) + '\u00B0',
          g.ox + Math.cos(midA) * rr0 * 1.22, g.oy + Math.sin(midA) * rr0 * 1.22, {
            size: ns, alpha: a * arcA, color: C.verm, weight: 700, maxWidth: W * 0.3
          });
        cxValueStrip(['w = cos 45\u00B0 + i sin 45\u00B0 = 0.71 + 0.71i ／ |w| = 1、arg w = 45\u00B0'],
          a * cxCue(p, 0.35, 0.8), H * 0.075);
        cxCaption(g.narrow ? ['形はそのまま、', '向きだけ 45\u00B0回る']
          : ['掛けても、形はそのまま。向きだけが 45\u00B0回る'], a * 0.92);

      } else if (step === 1) {
        th = ((S.cxr % 360) + 360) % 360;
        var rr1 = Math.sqrt(CX_TRI[0][0] * CX_TRI[0][0] + CX_TRI[0][1] * CX_TRI[0][1]) * g.s;
        var ang1 = Math.atan2(CX_TRI[0][1], CX_TRI[0][0]);
        cxArc(g.ox, g.oy, rr1, -ang1, -TAU, C.light, a * 0.22, 1);
        cx2Poly(g, CX_TRI, 0, C.light, a * 0.9, { dash: [5, 4], seed: 871 });
        cx2Poly(g, CX_TRI, th, C.verm, a, { fill: true, verm: true, seed: 872 });
        cxArc(g.ox, g.oy, rr1, -ang1, -(ang1 + th * DEG), C.verm, a * 0.75, Math.max(1.3, 1.6 * f));
        var mid1 = -(ang1 + th * DEG * 0.5);
        text('\u03B8 = ' + th.toFixed(0) + '\u00B0',
          g.ox + Math.cos(mid1) * rr1 * 1.22, g.oy + Math.sin(mid1) * rr1 * 1.22, {
            size: as, alpha: a, color: C.verm, weight: 700, maxWidth: W * 0.28
          });
        var wv = [Math.cos(th * DEG), Math.sin(th * DEG)];
        var wpx = g.X(wv[0] * 1.55), wpy = g.Y(wv[1] * 1.55);
        lineWithArrow(g.ox, g.oy, wpx, wpy, C.indigo, Math.max(1.6, 2.0 * f), a * 0.9);
        text('w', wpx + as * 0.6, wpy - as * 0.7, {
          size: ns, align: 'left', color: C.indigo, alpha: a, weight: 700, maxWidth: W * 0.2
        });
        cxValueStrip([
          'w = cos ' + th.toFixed(0) + '\u00B0 + i sin ' + th.toFixed(0) + '\u00B0 = ' +
          cxFmt(wv[0], 2) + ' + ' + cxFmt(wv[1], 2) + 'i',
          { text: '|w| = 1（長さを変えない回転）', size: as, alpha: 0.9 }
        ], a, H * 0.065);
        cxCaption(g.narrow ? ['スライダーで回転角を変えると、', '形を保ったまま回る']
          : ['スライダーで回転角を変えると、形を保ったまま回る'], a * 0.92);

      } else {
        /* cx2-compose：45° を2回 = 90° */
        var rr3 = Math.sqrt(CX_TRI[0][0] * CX_TRI[0][0] + CX_TRI[0][1] * CX_TRI[0][1]) * g.s;
        var ang3 = Math.atan2(CX_TRI[0][1], CX_TRI[0][0]);
        cx2Poly(g, CX_TRI, 0, C.light, a * 0.95, { dash: [5, 4], seed: 881 });
        cx2Poly(g, CX_TRI, 45, C.indigo, a * cxCue(p, 0.06, 0.44), { seed: 882 });
        cx2Poly(g, CX_TRI, 90, C.verm, a * cxCue(p, 0.44, 0.82), { fill: true, verm: true, seed: 883 });
        var qa = cxCue(p, 0.10, 0.80);
        cxArc(g.ox, g.oy, rr3, -ang3, -(ang3 + 45 * DEG), C.indigo, a * qa * 0.9, Math.max(1.3, 1.6 * f));
        cxArc(g.ox, g.oy, rr3 * 1.22, -ang3 - 45 * DEG, -(ang3 + 90 * DEG), C.verm,
          a * qa * 0.95, Math.max(1.3, 1.6 * f));
        var m1 = -(ang3 + 22.5 * DEG), m2 = -(ang3 + 67.5 * DEG);
        text('45\u00B0', g.ox + Math.cos(m1) * rr3 * 1.30, g.oy + Math.sin(m1) * rr3 * 1.30,
          { size: as, color: C.indigo, alpha: a * qa, maxWidth: W * 0.2 });
        text('45\u00B0', g.ox + Math.cos(m2) * rr3 * 1.52, g.oy + Math.sin(m2) * rr3 * 1.52,
          { size: as, color: C.verm, alpha: a * qa, maxWidth: W * 0.2 });
        pill(['w\u2082 \u00D7 w\u2081：45\u00B0 + 45\u00B0 = 90\u00B0'], W * 0.5, H * (g.narrow ? 0.19 : 0.20), {
          size: ns, alpha: a * cxCue(p, 0.45, 0.85), maxW: W * 0.9, border: 'rgba(217,78,65,.35)'
        });
        cxCaption(g.narrow ? ['回転を2回続けると', '角度は足し算になる']
          : ['回転を2回続けると、角度は足し算になる'], a * 0.92);
      }

    } else {
      /* cx2-cg：2D の回転が 3D のクォータニオンへ */
      var narrow2 = W < 620;
      var cx0 = W * (narrow2 ? 0.24 : 0.20), cy0 = H * (narrow2 ? 0.44 : 0.50);
      var R0 = Math.min(W * (narrow2 ? 0.14 : 0.085), H * 0.16);
      th = TAU * cxCue(p, 0.02, 0.5);
      cxArc(cx0, cy0, R0, 0, -TAU, C.light, a * 0.3, 1.1);
      cxArc(cx0, cy0, R0, 0, -th, C.verm, a, Math.max(1.7, 2.1 * f));
      cxDot(cx0 + Math.cos(-th) * R0, cy0 + Math.sin(-th) * R0, Math.max(2.8, 3.6 * f), C.verm, a);
      cxDot(cx0, cy0, Math.max(1.6, 2.0 * f), C.ink, a * 0.7);
      text('平面の回転', cx0, cy0 + R0 * 1.55, { size: as, color: C.light, alpha: a, maxWidth: W * 0.3 });

      /* 球（クォータニオンのイメージ） */
      var sx = W * (narrow2 ? 0.68 : 0.68), sy = H * (narrow2 ? 0.47 : 0.48);
      var SR = Math.min(W * (narrow2 ? 0.19 : 0.125), H * (narrow2 ? 0.19 : 0.21));
      var grow = cxCue(p, 0.30, 0.85);
      cxArc(sx, sy, SR, 0, TAU, C.ink, a * 0.85, Math.max(1.4, 1.7 * f));
      ctx.save();
      ctx.globalAlpha = a * 0.6;
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = Math.max(1, 1.15 * f);
      ctx.beginPath();
      ctx.ellipse(sx, sy, SR, SR * 0.28, 0, 0, TAU);
      ctx.stroke();
      ctx.globalAlpha = a * 0.42;
      ctx.beginPath();
      ctx.ellipse(sx, sy, SR * 0.28, SR, 0, 0, TAU);
      ctx.stroke();
      ctx.restore();
      /* 回転するリング（赤） */
      ctx.save();
      ctx.globalAlpha = a * grow * 0.9;
      ctx.strokeStyle = C.verm;
      ctx.lineWidth = Math.max(1.3, 1.6 * f);
      ctx.beginPath();
      ctx.ellipse(sx, sy, SR * 0.96, SR * Math.abs(Math.cos(th)) + 1.5, -0.55, 0, TAU);
      ctx.stroke();
      ctx.restore();
      cxDot(sx + Math.cos(th) * SR * 0.82, sy - Math.sin(th) * SR * 0.62,
        Math.max(2.6, 3.2 * f), C.verm, a * grow);
      text('3D の回転', sx, sy + SR * 1.34, { size: as, color: C.light, alpha: a * grow, maxWidth: W * 0.3 });
      /* つなぎの矢印 */
      if (grow > 0.02) {
        lineWithArrow(cx0 + R0 * 1.15, cy0, sx - SR * 1.15, cy0, C.light, 1.2, a * grow * 0.8);
      }
      cxValueStrip(['クォータニオン：4つの数で 3D の回転を表す'], a * cxCue(p, 0.45, 0.9), H * 0.075);
      cxCaption(narrow2 ? ['ゲーム・CG・宇宙機の', '姿勢計算を支える']
        : ['ゲーム・CG・宇宙機の姿勢計算を支える'], a * 0.92);
    }
  }

  /* ================================================================== */
  /* Scene 3：家庭の電気（交流）のズレをひと目で表す                       */
  /* ================================================================== */
  var CX3_R = 3.0;

  function cx3Enter(step) {
    cxEnter(3);
    cx3Reset();
    S.cx3Step = step;
    S.cx3P = 0;
  }
  function cx3Tick(step, ms) {
    S.cx3Step = step;
    S.cx3Ms = ms;
    S.cx3P = clamp(ms / CX3_DUR[step], 0, 1);
  }
  function cx3Z() {
    return CX3_R + (S.cxa || 0);
  }
  function cx3AbsZ() { return Math.sqrt(CX3_R * CX3_R + (S.cxa || 0) * (S.cxa || 0)); }
  function cx3PhiDeg() { return Math.atan2(S.cxa || 0, CX3_R) / DEG; }

  function cx3Geo() {
    var narrow = W < 620;
    var rs = sliderReserve();
    var bottom = H - Math.max(rs, 0) - H * 0.09;
    var plane, wave;
    if (narrow) {
      plane = { x: W * 0.05, y: H * 0.27, w: W * 0.44, h: Math.max(H * 0.22, Math.min(H * 0.30, bottom - H * 0.58)) };
      var wy = H * 0.60;
      wave = { x: W * 0.12, y: wy, w: Math.min(W * 0.76, cxRightLimit() - W * 0.12), h: Math.max(H * 0.12, bottom - wy - H * 0.06) };
    } else {
      plane = { x: W * 0.04, y: H * 0.30, w: W * 0.40, h: Math.max(H * 0.34, Math.min(H * 0.46, bottom - H * 0.34)) };
      var wid = Math.min(W * 0.44, cxRightLimit() - W * 0.50);
      wave = { x: W * 0.50, y: H * 0.34, w: wid, h: Math.max(H * 0.30, Math.min(H * 0.42, bottom - H * 0.38)) };
    }
    return { narrow: narrow, plane: plane, wave: wave, bottom: bottom };
  }

  /* 右の波形（電圧＝墨、電流＝朱） */
  function cx3Waves(g, a, phiDeg, iAmp, frac) {
    var wv = g.wave;
    if (wv.h < 8) return;
    var mid = wv.y + wv.h * 0.5;
    var amp = Math.min(wv.h * 0.36, H * 0.10);
    var x0 = wv.x, x1 = wv.x + wv.w;
    var as = cxAxisSize();
    var f = cxF();
    inkPts([[x0, mid], [x1, mid]], {
      color: C.ink, width: 1.05, jitter: 0.16, seed: 901, alpha: a * 0.45
    });
    inkPts([[x0, mid + amp * 1.1], [x0, mid - amp * 1.1]], {
      color: C.ink, width: 1.05, jitter: 0.16, seed: 902, alpha: a * 0.35
    });
    var N = 120, i, u, pts;
    function curve(ph, am) {
      pts = [];
      var lim = Math.max(2, Math.round(N * clamp(frac, 0, 1)));
      for (i = 0; i <= lim; i++) {
        u = clamp(frac, 0, 1) * i / lim;
        pts.push([lerp(x0, x1, u), mid - amp * am * Math.cos(TAU * 2 * u - ph * DEG)]);
      }
      return pts;
    }
    inkPts(curve(0, 1), { color: C.ink, width: Math.max(1.5, 1.9 * f), jitter: 0.2, seed: 903, alpha: a });
    inkPts(curve(phiDeg, iAmp), { color: C.verm, width: Math.max(1.6, 2.0 * f), jitter: 0.2, seed: 904, alpha: a });
    text('電圧', x0 - as * 0.5, mid - amp * 1.05, { size: as, align: 'right', color: C.ink, alpha: a, maxWidth: W * 0.16 });
    text('電流', x0 - as * 0.5, mid + amp * 1.05, { size: as, align: 'right', color: C.verm, alpha: a, maxWidth: W * 0.16 });
    if (frac >= 0.98) {
      /* 山のズレを破線で示す */
      var xv = lerp(x0, x1, 0.5), xiP = lerp(x0, x1, 0.5) + wv.w * (phiDeg / 360);
      inkPts([[xv, mid - amp * 1.05], [xv, mid + amp * 1.1]], {
        color: C.ink, width: 1, jitter: 0.1, seed: 905, alpha: a * 0.4, dash: [3, 4]
      });
      if (Math.abs(phiDeg) > 3) {
        inkPts([[xiP, mid - amp * Math.abs(iAmp) * 1.05], [xiP, mid + amp * 1.1]], {
          color: C.verm, width: 1, jitter: 0.1, seed: 906, alpha: a * 0.45, dash: [3, 4]
        });
      }
    }
  }

  /* 左の複素平面（R と X と Z） */
  function cx3Plane(g, a, X, phiDeg, absZ, opt) {
    opt = opt || {};
    var b = g.plane, as = cxAxisSize(), f = cxF();
    var P = cxBox(-1.0, Math.max(6.2, CX3_R + Math.abs(X) * 0.3), -Math.max(2.0, Math.abs(X) + 1.2),
      Math.max(2.6, Math.abs(X) + 1.2), b.x, b.y, b.w, b.h);
    cxAxes(P, a, { seed: 911, xLabel: 'R', yLabel: 'X' });
    var zx = P.X(CX3_R), zy = P.Y(X);
    if (opt.components !== false) {
      inkPts([[P.X(0), P.Y(0)], [zx, P.Y(0)]], {
        color: C.indigo, width: Math.max(1.8, 2.2 * f), jitter: 0.2, seed: 912, alpha: a
      });
      inkPts([[zx, P.Y(0)], [zx, zy]], {
        color: C.verm, width: Math.max(1.8, 2.2 * f), jitter: 0.2, seed: 913, alpha: a
      });
    }
    lineWithArrow(P.X(0), P.Y(0), zx, zy, C.ink, Math.max(1.9, 2.4 * f), a);
    cxDot(zx, zy, Math.max(2.8, 3.6 * f), C.verm, a);
    text('Z', zx + as * 0.6, zy - as * 0.7, {
      size: cxNumSize(), align: 'left', color: C.ink, alpha: a, weight: 700, maxWidth: W * 0.2
    });
    text('R = 3', P.X(CX3_R * 0.5), P.Y(0) + as * 1.35,
      { size: as, color: C.indigo, alpha: a, maxWidth: W * 0.3 });
    if (Math.abs(X) > 0.3) {
      text('X = ' + cxFmt(X, 1), zx + as * 0.55, P.Y(X * 0.5), {
        size: as, align: 'left', color: C.verm, alpha: a, maxWidth: W * 0.26
      });
    }
    if (Math.abs(phiDeg) > 4) {
      var ra = Math.min(P.s * 0.85, b.w * 0.26);
      cxArc(P.X(0), P.Y(0), ra, 0, -phiDeg * DEG, C.ink, a * 0.95);
      text('\u03C6 = ' + cxFmt(phiDeg, 0) + '\u00B0',
        P.X(0) + as * 1.1, P.Y(0) + as * 1.5, {
          size: as, align: 'left', color: C.ink, alpha: a * 0.95, maxWidth: b.w * 0.45
        });
    }
    text('|Z| = ' + cxFmt(absZ, 2) + ' \u03A9', b.x, b.y + b.h + as * 1.6, {
      size: cxNumSize(), align: 'left', color: C.ink, alpha: a, weight: 700, maxWidth: b.w * 1.1
    });
    return P;
  }

  function cx3Draw(a) {
    if (a <= 0.01) return;
    var step = S.cx3Step | 0;
    var p = S.cx3P || 0;
    var f = cxF();
    var as = cxAxisSize();
    var ns = cxNumSize();
    var g = cx3Geo();
    var X, absZ, phi;

    if (step === 0) {
      /* 回る矢印の影が、サイン波になる */
      var b0 = g.plane;
      var cx0 = b0.x + b0.w * 0.5, cy0 = b0.y + b0.h * 0.5;
      var wv0 = g.wave;
      var A = Math.min(b0.w * 0.34, b0.h * 0.38, Math.max(8, wv0.h * 0.36));
      var R0 = A;
      var ang = TAU * cxCue(p, 0.02, 0.92);
      cxArc(cx0, cy0, R0, 0, -TAU, C.light, a * 0.28, 1.1);
      inkPts([[cx0 - R0 * 1.2, cy0], [cx0 + R0 * 1.2, cy0]], {
        color: C.ink, width: 1, jitter: 0.15, seed: 921, alpha: a * 0.35
      });
      inkPts([[cx0, cy0 - R0 * 1.2], [cx0, cy0 + R0 * 1.2]], {
        color: C.ink, width: 1, jitter: 0.15, seed: 925, alpha: a * 0.22
      });
      var dpx = cx0 + Math.cos(-ang) * R0, dpy = cy0 + Math.sin(-ang) * R0;
      lineWithArrow(cx0, cy0, dpx, dpy, C.verm, Math.max(1.7, 2.0 * f), a);
      cxDot(cx0, cy0, Math.max(1.6, 2.0 * f), C.ink, a * 0.7);
      text('回る矢印', cx0, cy0 + R0 * 1.38, { size: as, color: C.light, alpha: a, maxWidth: W * 0.3 });

      /* 右：1周期のサイン波を描き出す */
      if (wv0.h >= 8) {
        var mid = g.narrow ? (wv0.y + wv0.h * 0.5) : cy0;
        var amp = A;
        var x0 = wv0.x, x1 = wv0.x + wv0.w;
        inkPts([[x0, mid], [x1, mid]], {
          color: C.ink, width: 1.05, jitter: 0.15, seed: 922, alpha: a * 0.45
        });
        var pts = [], N = 120, i, u;
        for (i = 0; i <= N; i++) {
          u = i / N;
          if (u > ang / TAU) break;
          pts.push([lerp(x0, x1, u), mid - amp * Math.sin(TAU * u)]);
        }
        inkPts(pts, { color: C.verm, width: Math.max(1.7, 2.1 * f), jitter: 0.2, seed: 923, alpha: a });
        if (!g.narrow && ang > 0.02) {
          inkPts([[dpx, dpy], [lerp(x0, x1, ang / TAU), mid - amp * Math.sin(ang)]], {
            color: C.light, width: 1, jitter: 0.1, seed: 924, alpha: a * 0.55, dash: [4, 4]
          });
        }
        if (ang > 0.02) {
          cxDot(lerp(x0, x1, ang / TAU), mid - amp * Math.sin(ang), Math.max(2.4, 3.0 * f), C.verm, a);
        }
        text('時間', x1, mid + as * 2.1, { size: as, align: 'right', color: C.light, alpha: a });
      }
      cxValueStrip(['交流は、複素平面を回る矢印を横から見た影'], a * cxCue(p, 0.25, 0.75), H * 0.075);
      cxCaption(g.narrow ? ['プラスとマイナスを', '行き来する波']
        : ['プラスとマイナスを行き来する波＝回転の影'], a * 0.92);

    } else if (step === 1 || step === 3) {
      X = (step === 3) ? (S.cxa || 0) : 2.0;
      absZ = Math.sqrt(CX3_R * CX3_R + X * X);
      phi = Math.atan2(X, CX3_R) / DEG;
      cx3Plane(g, a, X, phi, absZ, {});
      cx3Waves(g, a, phi, 3 / absZ, step === 3 ? 1 : cxCue(p, 0.12, 0.86));
      var lines;
      if (g.narrow) {
        lines = [
          'Z = 3 + ' + cxFmt(X, 1) + 'i  ／  |Z| = ' + cxFmt(absZ, 2) + ' \u03A9',
          { text: '\u03C6 = ' + cxFmt(phi, 1) + '\u00B0 ／ 電流 ' + cxFmt(3 / absZ, 2) + ' A', size: as }
        ];
      } else {
        lines = ['Z = 3 + ' + cxFmt(X, 1) + 'i ／ |Z| = \u221A(3\u00B2+X\u00B2) = ' + cxFmt(absZ, 2) +
          ' \u03A9 ／ \u03C6 = ' + cxFmt(phi, 1) + '\u00B0 ／ 電流 ' + cxFmt(3 / absZ, 2) + ' A'];
      }
      cxValueStrip(lines, a, H * 0.065);
      var stat = Math.abs(X) < 0.26 ? '抵抗だけ：波の山がぴったり一致'
        : (X > 0 ? 'コイル：電流が遅れる' : 'コンデンサ：電流が進む');
      text(stat, W * 0.5, g.narrow ? H * 0.955 : H * 0.895, {
        size: ns, weight: 700, alpha: a, maxWidth: W * 0.94,
        color: Math.abs(X) < 0.26 ? C.ink : C.verm
      });

    } else {
      /* cx3-series：直列は複素数の足し算 */
      var b2 = g.plane, f2 = cxF();
      var P2 = cxBox(-1.0, 6.6, -1.2, 4.2, b2.x, b2.y, b2.w, b2.h);
      cxAxes(P2, a, { seed: 931, xLabel: 'R', yLabel: 'X' });
      var rS = cxCue(p, 0.06, 0.42), rT = cxCue(p, 0.40, 0.72), rU = cxCue(p, 0.68, 0.95);
      var z1 = [3.0, 2.0], z2 = [2.0, 1.0];
      lineWithArrow(P2.X(0), P2.Y(0), P2.X(z1[0]), P2.Y(z1[1]), C.indigo, Math.max(1.8, 2.2 * f2), a * rS);
      if (rT > 0.01) {
        lineWithArrow(P2.X(z1[0]), P2.Y(z1[1]), P2.X(z1[0] + z2[0]), P2.Y(z1[1] + z2[1]),
          C.indigo, Math.max(1.8, 2.2 * f2), a * rT, [6, 4]);
      }
      if (rU > 0.01) {
        lineWithArrow(P2.X(0), P2.Y(0), P2.X(z1[0] + z2[0]), P2.Y(z1[1] + z2[1]),
          C.ink, Math.max(2.1, 2.6 * f2), a * rU);
        cxDot(P2.X(5), P2.Y(3), Math.max(3.0, 3.8 * f2), C.verm, a * rU);
      }
      text('Z\u2081 = 3+2i', P2.X(1.6), P2.Y(1.0) - as * 1.3,
        { size: as, color: C.indigo, alpha: a * rS, maxWidth: W * 0.34 });
      text('Z\u2082 = 2+1i', P2.X(4.2), P2.Y(2.4) - as * 1.0,
        { size: as, color: C.indigo, alpha: a * rT, maxWidth: W * 0.34 });
      text('Z = 5+3i', P2.X(5.0) + as * 0.6, P2.Y(3) - as * 0.7,
        { size: as, align: 'left', color: C.ink, alpha: a * rU, maxWidth: W * 0.3 });

      /* 右：式と大きさ */
      var rw = g.wave;
      pill(['Z = Z\u2081 + Z\u2082', '= (3+2i) + (2+1i) = 5 + 3i'], rw.x + rw.w * 0.5,
        rw.y + rw.h * 0.38, {
          size: ns, alpha: a * rT, maxW: Math.max(120, rw.w), border: 'rgba(43,91,132,.32)'
        });
      text('|Z| = \u221A34 \u2248 5.83 \u03A9 ／ \u03C6 \u2248 31.0\u00B0', rw.x + rw.w * 0.5,
        rw.y + rw.h * 0.78, {
          size: ns, alpha: a * rU, weight: 700, maxWidth: Math.max(120, rw.w)
        });
      cxCaption(g.narrow ? ['直列回路は、', '矢印の足し算になる']
        : ['直列回路は、矢印（複素数）の足し算になる'], a * 0.92);
    }
    if (f < 0) return;
  }

  /* ================================================================== */
  /* Scene 4：たった一行の複素数が生む「無限の模様」                       */
  /* ================================================================== */
  function cx4Enter(step) {
    cxEnter(4);
    cx4Reset();
    S.cx4Step = step;
    S.cx4P = 0;
  }
  function cx4Tick(step, ms) {
    S.cx4Step = step;
    S.cx4Ms = ms;
    S.cx4P = clamp(ms / CX4_DUR[step], 0, 1);
  }
  function cx4Geo() {
    var narrow = W < 620;
    var rs = sliderReserve();
    var bottom = H - Math.max(rs, 0) - H * 0.10;
    var main, thumb = null, zoom;
    if (narrow) {
      main = { x: W * 0.03, y: H * 0.30, w: W * 0.94, h: Math.max(H * 0.32, bottom - H * 0.42) };
      zoom = { x: W * 0.03, y: H * 0.30, w: W * 0.94, h: Math.max(H * 0.32, bottom - H * 0.42) };
    } else {
      main = { x: W * 0.05, y: H * 0.30, w: W * 0.52, h: Math.max(H * 0.32, bottom - H * 0.34) };
      var tw = Math.min(W * 0.28, cxRightLimit() - W * 0.62);
      thumb = { x: W * 0.62, y: H * 0.34, w: Math.max(90, tw), h: Math.max(70, Math.min(H * 0.34, bottom - H * 0.36)) };
      zoom = { x: W * 0.05, y: H * 0.28, w: Math.min(W * 0.60, (bottom - H * 0.30) * 1.25), h: Math.max(H * 0.36, bottom - H * 0.30) };
    }
    return { narrow: narrow, main: main, thumb: thumb, zoom: zoom, bottom: bottom };
  }
  /* マンデルブロ集合の内側の点（粗いグリッド）。キャッシュする */
  var cx4Cache = {}, cx4CacheN = 0;
  function cx4Inside(re0, im0, halfW, halfH, cols, rows) {
    var key = [re0.toFixed(5), im0.toFixed(5), halfW.toFixed(5), halfH.toFixed(5), cols, rows].join('|');
    var hit = cx4Cache[key];
    if (hit) return hit;
    var pts = [], i, j, iter = 34;
    var dx = 2 * halfW / cols, dy = 2 * halfH / rows;
    for (j = 0; j < rows; j++) {
      for (i = 0; i < cols; i++) {
        var cr = re0 - halfW + dx * (i + 0.5);
        var ci = im0 - halfH + dy * (j + 0.5);
        var zr = 0, zi = 0, n = 0, t;
        while (n < iter) {
          t = zr * zr - zi * zi + cr;
          zi = 2 * zr * zi + ci;
          zr = t;
          if (zr * zr + zi * zi > 4) break;
          n++;
        }
        if (n >= iter) pts.push([cr, ci]);
      }
    }
    if (cx4CacheN > 10) { cx4Cache = {}; cx4CacheN = 0; }
    cx4Cache[key] = pts;
    cx4CacheN++;
    return pts;
  }
  function cx4DrawMandel(P, a, re0, im0, halfW, halfH, cols, rows) {
    var pts = cx4Inside(re0, im0, halfW, halfH, cols, rows);
    var sz = Math.max(1.1, Math.min(P.s * (2 * halfW / cols) * 1.05, 3.0));
    ctx.save();
    ctx.globalAlpha = a * 0.5;
    ctx.fillStyle = C.light;
    for (var i = 0; i < pts.length; i++) {
      ctx.fillRect(P.X(pts[i][0]) - sz * 0.5, P.Y(pts[i][1]) - sz * 0.5, sz, sz);
    }
    ctx.restore();
  }
  function cx4Orbit(cr, ci, n) {
    var out = [[0, 0]], zr = 0, zi = 0, k, t;
    for (k = 0; k < n; k++) {
      t = zr * zr - zi * zi + cr;
      zi = 2 * zr * zi + ci;
      zr = t;
      out.push([zr, zi]);
      if (zr * zr + zi * zi > 1e6) break;
    }
    return out;
  }
  /* 画面の枠に収まる複素平面の範囲（P の縮尺から逆算する） */
  function cx4Vis(P, g) {
    var hw = g.w / (2 * P.s), hh = g.h / (2 * P.s);
    return {
      re0: (g.x + g.w / 2 - P.ox) / P.s,
      im0: (P.oy - (g.y + g.h / 2)) / P.s,
      hw: hw, hh: hh
    };
  }

  function cx4Draw(a) {
    if (a <= 0.01) return;
    var step = S.cx4Step | 0;
    var p = S.cx4P || 0;
    var f = cxF();
    var as = cxAxisSize();
    var ns = cxNumSize();
    var g = cx4Geo();

    if (step === 0 || step === 2) {
      var cr = (step === 2) ? (S.cxm || 0) : -0.5;
      var ci = 0.30;
      var mn = g.main;
      /* 左：c のまわり（固定した拡大図）で軌道を描く */
      var wcx = -0.45, wcy = 0.30, half = 1.50;
      var yspan = 3 * (mn.h / mn.w);
      var P = cxBox(wcx - half, wcx + half, wcy - yspan / 2, wcy + yspan / 2,
        mn.x, mn.y, mn.w, mn.h);
      var vis = cx4Vis(P, mn);
      cx4DrawMandel(P, a, vis.re0, vis.im0, vis.hw, vis.hh,
        Math.max(28, Math.round(mn.w / 5)), Math.max(20, Math.round(mn.h / 5)));
      cxDrawPlaneFrame(P, a, mn);
      var orb = cx4Orbit(cr, ci, 14);
      var escaped = false, k;
      for (k = 2; k < orb.length; k++) {
        if (orb[k][0] * orb[k][0] + orb[k][1] * orb[k][1] > 4) { escaped = true; break; }
      }
      var reveal = (step === 2) ? 1 : cxCue(p, 0.12, 0.86);
      var lim = Math.max(1, Math.round((orb.length - 1) * reveal));
      var pts = [], i;
      ctx.save();
      ctx.beginPath();
      ctx.rect(mn.x, mn.y, mn.w, mn.h);
      ctx.clip();
      for (i = 0; i <= lim; i++) pts.push([P.X(orb[i][0]), P.Y(orb[i][1])]);
      inkPts(pts, {
        color: escaped ? C.verm : C.indigo, width: Math.max(1.4, 1.8 * f), jitter: 0.18,
        seed: 941, alpha: a * 0.92
      });
      for (i = 0; i <= lim; i++) {
        cxDot(P.X(orb[i][0]), P.Y(orb[i][1]), i === 0 ? 2.0 : Math.max(1.8, 2.4 * f),
          i === lim ? C.verm : (escaped ? C.verm : C.indigo), a * (i === 0 ? 0.7 : 0.95));
      }
      ctx.restore();
      cxDot(P.X(cr), P.Y(ci), Math.max(3.0, 3.8 * f), C.verm, a);
      text('c', P.X(cr) + as * 0.55, P.Y(ci) + as * 1.35, {
        size: as, align: 'left', color: C.verm, alpha: a, weight: 700, maxWidth: W * 0.2
      });
      text('c のまわりを拡大', mn.x + as * 0.4, mn.y - as * 0.8,
        { size: as, align: 'left', color: C.light, alpha: a * 0.95, maxWidth: mn.w });

      /* 右：集合の全体（小さな見取り図） */
      if (g.thumb) {
        var th = g.thumb;
        var PT = cxBox(-2.3, 1.0, -1.45, 1.45, th.x, th.y, th.w, th.h);
        cx4DrawMandel(PT, a * 1.25, -0.5, 0, 1.75, 1.45, 40, 30);
        cxDrawPlaneFrame(PT, a * 0.9, th);
        cxDot(PT.X(cr), PT.Y(ci), Math.max(2.4, 3.0 * f), C.verm, a);
        cxDot(PT.X(-0.7436), PT.Y(0.1318), Math.max(1.8, 2.4 * f), C.light, a * 0.8);
        /* 拡大している範囲 */
        var rx0 = PT.X(wcx - half), rx1 = PT.X(wcx + half);
        var ry0 = PT.Y(wcy + yspan / 2), ry1 = PT.Y(wcy - yspan / 2);
        ctx.save();
        ctx.globalAlpha = a * 0.6;
        ctx.strokeStyle = C.verm;
        ctx.lineWidth = 1.1;
        ctx.strokeRect(rx0, ry0, Math.max(4, rx1 - rx0), Math.max(4, ry1 - ry0));
        ctx.restore();
        text('全体の中の位置', th.x + th.w / 2, th.y + th.h + as * 1.5,
          { size: as, alpha: a * 0.9, maxWidth: th.w * 1.6 });
      }
      var lines = [
        'z\u2099\u208A\u2081 = z\u2099\u00B2 + c  （z\u2080 = 0、14歩）  c = ' +
        cxFmt(cr, 2) + ' + 0.30i',
        { text: escaped ? '|z| が 2 を超えた → 外へ発散' : '14歩とも |z| \u2264 2 → 内側に留まる',
          size: ns, color: escaped ? C.verm : C.indigo }
      ];
      cxValueStrip(lines, a, H * 0.065);
      if (step === 2) {
        text('左右にドラッグ（または ← → キー）', W * 0.5, H * (g.narrow ? 0.955 : 0.905), {
          size: as, alpha: a * 0.9, maxWidth: W * 0.94
        });
      } else if (!g.narrow) {
        cxCaption(['単純な計算の繰り返しが、複雑な模様を生む'], a * 0.92);
      }

    } else {
      /* cx4-zoom：同じ模様が、拡大しても現れ続ける（4段のパネル） */
      var zseeds = [
        { cx: -0.5, cy: 0, zf: 1 },
        { cx: -1.75, cy: 0, zf: 6 },
        { cx: -1.749, cy: 0, zf: 40 },
        { cx: -0.1592, cy: 1.0322, zf: 45 }
      ];
      var panels = [], pi;
      var zrs = sliderReserve();
      var zbot = H - Math.max(zrs, 0) - H * 0.10;
      if (g.narrow) {
        var pw = W * 0.44, ph = pw * 0.78;
        for (pi = 0; pi < 4; pi++) {
          panels.push({
            x: W * 0.03 + (pi % 2) * (pw + W * 0.06),
            y: H * 0.31 + Math.floor(pi / 2) * (ph + H * 0.075),
            w: pw, h: ph
          });
        }
      } else {
        var pw2 = Math.min(W * 0.205, (cxRightLimit() - W * 0.10) * 0.235);
        var ph2 = pw2 * 0.78;
        var zy = H * 0.30 + Math.max(0, Math.min(H * 0.10, (zbot - H * 0.34) * 0.4));
        for (pi = 0; pi < 4; pi++) {
          panels.push({ x: W * 0.07 + pi * (pw2 + W * 0.028), y: zy, w: pw2, h: ph2 });
        }
      }
      for (pi = 0; pi < 4; pi++) {
        var pv = cxCue(p, 0.02 + pi * 0.16, 0.34 + pi * 0.16);
        if (pv <= 0.01) continue;
        var sd = zseeds[pi];
        var zf = sd.zf;
        var hw = 1.35 / zf;
        var pbox = panels[pi];
        var cenx = sd.cx, ceny = sd.cy;
        var ysp = 2 * hw * (pbox.h / pbox.w);
        var PP = cxBox(cenx - hw, cenx + hw, ceny - ysp / 2, ceny + ysp / 2,
          pbox.x, pbox.y, pbox.w, pbox.h);
        var vv = cx4Vis(PP, pbox);
        cx4DrawMandel(PP, a * pv, vv.re0, vv.im0, vv.hw, vv.hh,
          Math.max(28, Math.round(pbox.w / 3)), Math.max(20, Math.round(pbox.h / 3)));
        ctx.save();
        ctx.globalAlpha = a * pv * 0.35;
        ctx.strokeStyle = C.ink;
        ctx.lineWidth = 1;
        ctx.strokeRect(pbox.x, pbox.y, pbox.w, pbox.h);
        ctx.restore();
        text('\u00D7' + zf, pbox.x + as * 0.4, pbox.y - as * 0.75, {
          size: as, align: 'left', color: pi === 3 ? C.verm : C.ink, alpha: a * pv,
          weight: 700, maxWidth: pbox.w
        });
      }
      cxValueStrip(['境界を拡大すると、また同じ形が現れる'], a * cxCue(p, 0.25, 0.8), H * 0.065);
      cxCaption(g.narrow ? ['1行の式から、', '無限の複雑さ']
        : ['1行の式から、無限の複雑さが生まれる'], a * 0.92);
    }
  }

  /* 複素平面の枠（目盛りなし・中央の原点） */
  function cxDrawPlaneFrame(P, a, g) {
    var as = cxAxisSize();
    inkPts([[P.X(P.xmin), P.Y(0)], [P.X(P.xmax), P.Y(0)]], {
      color: C.ink, width: 1.1, jitter: 0.2, seed: 951, alpha: a * 0.6
    });
    inkPts([[P.X(0), P.Y(P.ymin)], [P.X(0), P.Y(P.ymax)]], {
      color: C.ink, width: 1.1, jitter: 0.2, seed: 952, alpha: a * 0.6
    });
    text('実', P.X(P.xmax), P.Y(0) + as * 1.3, { size: as, align: 'right', color: C.light, alpha: a });
    text('虚', P.X(0) + as * 0.5, P.Y(P.ymax), { size: as, align: 'left', color: C.light, alpha: a });
    if (g && g.w > 0) {
      ctx.save();
      ctx.globalAlpha = a * 0.28;
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 1;
      ctx.strokeRect(g.x, g.y, g.w, g.h);
      ctx.restore();
    }
  }

  /* ================================================================== */
  /* Scene 5：飛行機を安定させ、量子コンピュータを動かす                   */
  /* ================================================================== */
  function cx5Enter(step) {
    cxEnter(5);
    cx5Reset();
    S.cx5Step = step;
    S.cx5P = 0;
  }
  function cx5Tick(step, ms) {
    S.cx5Step = step;
    S.cx5Ms = ms;
    S.cx5P = clamp(ms / CX5_DUR[step], 0, 1);
  }
  function cx5Geo() {
    var narrow = W < 620;
    var bottom = H - H * 0.10;
    var plane = narrow
      ? { x: W * 0.05, y: H * 0.26, w: W * 0.44, h: Math.max(H * 0.22, Math.min(H * 0.30, bottom - H * 0.58)) }
      : { x: W * 0.04, y: H * 0.26, w: W * 0.42, h: Math.max(H * 0.36, Math.min(H * 0.58, bottom - H * 0.30)) };
    var wave = narrow
      ? { x: W * 0.12, y: H * 0.60, w: Math.min(W * 0.76, cxRightLimit() - W * 0.12), h: Math.max(H * 0.14, bottom - H * 0.62) }
      : { x: W * 0.50, y: H * 0.34, w: Math.min(W * 0.44, cxRightLimit() - W * 0.50), h: Math.max(H * 0.30, Math.min(H * 0.44, bottom - H * 0.38)) };
    return { narrow: narrow, plane: plane, wave: wave };
  }
  /* 減衰・増幅する波：e^{a t} cos(ω t) を [0,4] で正規化 */
  function cx5Env(at) { return Math.exp(at); }
  function cx5Plot(g, a, av, color, frac, opt) {
    opt = opt || {};
    var wv = g.wave, as = cxAxisSize(), i, u, pts = [];
    if (wv.h < 8) return;
    var mid = wv.y + wv.h * 0.5;
    var amp = Math.min(wv.h * 0.30, H * 0.085);
    var x0 = wv.x, x1 = wv.x + wv.w;
    var norm = Math.exp(Math.abs(av) * 4.0);
    var N = 140, lim = Math.max(2, Math.round(N * clamp(frac, 0, 1)));
    if (opt.axis !== false) {
      inkPts([[x0, mid], [x1, mid]], {
        color: C.ink, width: 1.05, jitter: 0.16, seed: 961, alpha: a * 0.4
      });
    }
    for (i = 0; i <= lim; i++) {
      u = clamp(frac, 0, 1) * i / lim;
      var env = Math.exp(av * 4.0 * u) / norm;
      pts.push([lerp(x0, x1, u), mid - amp * env * Math.cos(TAU * 2.2 * u) * 1.45]);
    }
    inkPts(pts, {
      color: color, width: Math.max(1.6, 2.0 * cxF()), jitter: 0.22, seed: opt.seed || 962, alpha: a
    });
    /* 包絡線 */
    pts = [];
    for (i = 0; i <= lim; i++) {
      u = clamp(frac, 0, 1) * i / lim;
      var env2 = Math.exp(av * 4.0 * u) / norm;
      pts.push([lerp(x0, x1, u), mid - amp * env2 * 1.45]);
    }
    inkPts(pts, {
      color: C.light, width: 1, jitter: 0.1, seed: (opt.seed || 962) + 1, alpha: a * 0.6, dash: [4, 4]
    });
    if (as < 0) return;
  }
  function cx5HalfPlane(P, a, g) {
    /* 左半面＝安全（藍）／右半面＝危険（朱） */
    ctx.save();
    ctx.globalAlpha = a * 0.055;
    ctx.fillStyle = C.indigo;
    ctx.fillRect(P.X(P.xmin), P.Y(P.ymax), P.X(0) - P.X(P.xmin), P.Y(P.ymin) - P.Y(P.ymax));
    ctx.fillStyle = C.verm;
    ctx.fillRect(P.X(0), P.Y(P.ymax), P.X(P.xmax) - P.X(0), P.Y(P.ymin) - P.Y(P.ymax));
    ctx.restore();
    var as = cxAxisSize();
    text('安全（減衰）', P.X(0) - as * 0.6, P.Y(P.ymax) + as * 2.9,
      { size: as, align: 'right', color: C.indigo, alpha: a * 0.9, maxWidth: W * 0.3 });
    text('危険（増幅）', P.X(0) + as * 0.6, P.Y(P.ymax) + as * 2.9,
      { size: as, align: 'left', color: C.verm, alpha: a * 0.9, maxWidth: W * 0.3 });
    if (g && g.w < 0) return;
  }

  function cx5Draw(a) {
    if (a <= 0.01) return;
    var step = S.cx5Step | 0;
    var p = S.cx5P || 0;
    var f = cxF();
    var as = cxAxisSize();
    var ns = cxNumSize();
    var g = cx5Geo();

    if (step === 0) {
      var b = g.plane;
      var P = cxBox(-1.6, 1.6, -0.5, 2.0, b.x, b.y, b.w, b.h);
      cx5HalfPlane(P, a, b);
      cxAxes(P, a, { seed: 971, xLabel: '実（減衰）', yLabel: '虚（振動）' });
      var av = 0.26 * Math.cos(Math.PI * cxCue(p, 0.04, 0.92));
      var sx = P.X(av), sy = P.Y(1.4);
      cxDot(sx, sy, Math.max(3.0, 3.8 * f), av < 0 ? C.indigo : C.verm, a);
      text('s = ' + cxFmt(av, 2) + ' + 1.4i', sx + as * 0.6, sy - as * 1.5, {
        size: as, align: 'left', color: av < 0 ? C.indigo : C.verm, alpha: a, weight: 700,
        maxWidth: b.w * 0.72
      });
      cx5Plot(g, a, av, av < 0 ? C.indigo : C.verm, cxCue(p, 0.05, 0.95), {});
      cxValueStrip([
        'e^((a+ib)t) = e^(at) \u00B7 (cos bt + i sin bt)',
        { text: av < 0 ? 'a < 0：左半分 → 揺れが静まる' : 'a > 0：右半分 → 揺れが爆発する',
          size: ns, color: av < 0 ? C.indigo : C.verm }
      ], a, H * 0.06);
      cxCaption(g.narrow ? ['答えが左にあれば', '揺れは静まる']
        : ['答えの点が左半分にあれば、揺れは静まる'], a * 0.92);

    } else if (step === 1) {
      var b1 = g.plane;
      var P1 = cxBox(-1.6, 1.6, -0.2, 1.7, b1.x, b1.y, b1.w, b1.h);
      cx5HalfPlane(P1, a, b1);
      cxAxes(P1, a, { seed: 981, xLabel: '実（減衰の速さ）', yLabel: '虚' });
      var poles = [[-0.30, 0.9], [-0.66, 0.9], [-1.04, 0.9]];
      var cols = [C.verm, C.indigo, C.ink];
      var i, rv;
      for (i = 0; i < 3; i++) {
        rv = cxCue(p, 0.06 + i * 0.16, 0.30 + i * 0.16);
        if (rv <= 0.01) continue;
        cxDot(P1.X(poles[i][0]), P1.Y(poles[i][1]), Math.max(2.8, 3.4 * f), cols[i], a * rv);
        text(cxFmt(poles[i][0], 2), P1.X(poles[i][0]), P1.Y(poles[i][1]) + as * 1.7,
          { size: as, color: cols[i], alpha: a * rv, maxWidth: P1.s * 0.62 });
      }
      /* 3本の波形を重ねる（左へ行くほど早く収まる） */
      var wv = g.wave;
      if (wv.h >= 8) {
        var midY = wv.y + wv.h * 0.5;
        var amp0 = Math.min(wv.h * 0.40, H * 0.115);
        var x0 = wv.x, x1 = wv.x + wv.w;
        inkPts([[x0, midY], [x1, midY]], {
          color: C.ink, width: 1.05, jitter: 0.15, seed: 982, alpha: a * 0.4
        });
        for (i = 0; i < 3; i++) {
          rv = cxCue(p, 0.10 + i * 0.18, 0.50 + i * 0.18);
          if (rv <= 0.01) continue;
          var pts = [], k, u;
          var aa = poles[i][0];
          var lim = Math.max(2, Math.round(140 * rv));
          for (k = 0; k <= lim; k++) {
            u = rv * k / lim;
            pts.push([lerp(x0, x1, u), midY - amp0 * Math.exp(aa * 4 * u) * Math.cos(TAU * 2.2 * u)]);
          }
          inkPts(pts, {
            color: cols[i], width: Math.max(1.5, 1.9 * f), jitter: 0.2, seed: 983 + i, alpha: a * rv
          });
        }
      }
      cxValueStrip(['極が左に寄るほど、早く静まる（a = \u22120.30 ／ \u22120.66 ／ \u22121.04）'],
        a * cxCue(p, 0.2, 0.7), H * 0.06);
      cxCaption(g.narrow ? ['制御の設計は、', 'この位置を決める仕事']
        : ['制御の設計は、この位置を決める仕事'], a * 0.92);

    } else {
      /* cx5-quantum：強め合いと打ち消し */
      var bx0 = W * (g.narrow ? 0.24 : 0.20);
      var L = Math.min(W * (g.narrow ? 0.30 : 0.22), H * 0.17);
      var yTop = H * 0.32;
      var gap = Math.min(H * 0.072, L * 0.44);
      var rev = cxCue(p, 0.06, 0.52);
      var sumR = cxCue(p, 0.52, 0.86);
      var i2;
      /* 4本の矢印：上2本は同じ向き（正しい答え）、下2本は逆向き（まちがい） */
      for (i2 = 0; i2 < 4; i2++) {
        var cy2 = yTop + i2 * gap;
        if (rev <= 0.01) continue;
        if (i2 < 2) {
          lineWithArrow(bx0, cy2, bx0 + L * rev, cy2, C.indigo, Math.max(1.6, 2.0 * f), a * rev);
          text('+1', bx0 + L + as * 0.45, cy2, {
            size: as, align: 'left', color: C.indigo, alpha: a * rev, maxWidth: W * 0.2
          });
        } else {
          lineWithArrow(bx0 + L, cy2, bx0 + L - L * rev, cy2, C.verm, Math.max(1.6, 2.0 * f), a * rev);
          text('\u22121', bx0 - as * 0.45, cy2, {
            size: as, align: 'right', color: C.verm, alpha: a * rev, maxWidth: W * 0.2
          });
        }
      }
      inkPts([[bx0, yTop - gap * 0.55], [bx0, yTop + gap * 3.55]], {
        color: C.light, width: 1, jitter: 0.1, seed: 992, alpha: a * 0.35, dash: [3, 4]
      });
      text('正しい答え', bx0 - as * 1.4, yTop + gap * 0.5, {
        size: as, align: 'right', color: C.indigo, alpha: a * cxCue(p, 0.2, 0.6), maxWidth: W * 0.28
      });
      text('まちがい', bx0 + L + as * 2.2, yTop + gap * 2.5, {
        size: as, align: 'left', color: C.verm, alpha: a * cxCue(p, 0.3, 0.7), maxWidth: W * 0.26
      });
      /* 合計：強め合った分だけ伸びる */
      var sumY = yTop + gap * 4.3;
      if (sumR > 0.01) {
        lineWithArrow(bx0, sumY, bx0 + L * 2 * sumR, sumY, C.ink, Math.max(2.4, 3.0 * f), a * sumR);
        text('合計 = 2  （|0\u27E9 の答えが残る）', bx0, sumY - as * 1.5, {
          size: ns, align: 'left', color: C.ink, alpha: a * sumR, weight: 700, maxWidth: W * 0.62
        });
        text('まちがい同士は打ち消して 0', bx0, sumY + as * 2.0, {
          size: as, align: 'left', color: C.verm, alpha: a * sumR * 0.95, maxWidth: W * 0.62
        });
      }
      /* 0 と 1 の重ね合わせ（右の小さな球） */
      if (!g.narrow) {
        var qx = W * 0.82, qy = H * 0.36, qr = Math.min(W * 0.055, H * 0.10);
        cxArc(qx, qy, qr, 0, TAU, C.ink, a * 0.7, 1.2);
        lineWithArrow(qx, qy, qx, qy - qr * 0.9, C.indigo, 1.8, a);
        lineWithArrow(qx, qy, qx + qr * 0.9 * Math.cos(-0.9), qy + qr * 0.9 * Math.sin(-0.9),
          C.verm, 1.8, a);
        text('|0\u27E9', qx - as * 0.6, qy - qr * 1.25,
          { size: as, align: 'left', color: C.indigo, alpha: a, maxWidth: W * 0.16 });
        text('|1\u27E9', qx + qr * 1.02, qy + qr * 0.22,
          { size: as, align: 'left', color: C.verm, alpha: a, maxWidth: W * 0.16 });
      }
      cxValueStrip(['0 と 1 の重ね合わせを、複素数の矢印で表す'], a * cxCue(p, 0.2, 0.7), H * 0.06);
      cxCaption(g.narrow ? ['波の干渉で、答えを', '絞り込んでいく']
        : ['波の干渉で、答えを絞り込んでいく'], a * 0.92);
    }
  }

  /* ================================================================== */
  /* Scene 6：回転と波の共通言語（汎用エンジン drawScene6Generic）        */
  /* ================================================================== */
  function cx6Enter(step) {
    cxEnter(6);
    if (!S.cx6) cx6Reset();
    s6gEnter(CX6, S.cx6, step);
  }
  function cx6Tick(step, ms) {
    if (!S.cx6) cx6Reset();
    s6gTick(CX6, S.cx6, step, ms);
  }

  /* 見出し・ラベルを 16px / 11px 目安で描き直す */
  function cx6Draw(a) {
    var st = S.cx6;
    if (!st || a <= 0.01) return;
    var saved = [];
    function blank(o, k) {
      saved.push({ o: o, k: k, v: o[k] });
      o[k] = (k === 'lines') ? [''] : '';
    }
    var i, L = null;
    var mobileCards = (W < 560 && st.kindsA > 0.01);
    var stackGrid = false;
    if (st.baseA > 0.01) {
      blank(CX6, 'heading');
      blank(CX6, 'headingLines');
      for (i = 0; i < 6; i++) { blank(CX6.recap[i], 'label'); blank(CX6.recap[i], 'lines'); }
    }
    if (st.kindsA > 0.01) {
      blank(CX6, 'kindsTitle');
      if (mobileCards) {
        for (i = 0; i < 5; i++) { blank(CX6.types[i], 'title'); blank(CX6.types[i], 'sub'); }
      }
    }
    if (st.gridA > 0.01) {
      L = s6gGridGeo(CX6);
      stackGrid = !!L.stack;
      blank(CX6, 'heading');
      if (stackGrid) for (i = 0; i < 24; i++) blank(CX6.examples[i], 'label');
    }

    drawScene6Generic(CX6, st, a);

    for (i = saved.length - 1; i >= 0; i--) saved[i].o[saved[i].k] = saved[i].v;

    /* --- 見出し（16px 目安） --- */
    if (st.baseA > 0.01) {
      cxHeading(['6つの場面の、', 'どこにも複素数'], a * st.baseA * 0.92, H * 0.07);
    }
    if (st.kindsA > 0.01) {
      var kt = '複素数の使い方 5つ';
      text(kt, W / 2, (W < 560) ? H * 0.055 : H * 0.135, {
        size: cxHeadSize(kt), weight: 700, alpha: a * st.kindsA * 0.8, maxWidth: W * 0.94
      });
    }
    if (st.gridA > 0.01) {
      var gs = W < 620 ? '回転や波や振動の場所なら、何でも。' : '回転や波や振動を精密に扱う場所なら、何でも。';
      text(gs, W / 2, H * 0.045 + cxHeadSize(gs) * 0.7, {
        size: cxHeadSize(gs), weight: 700, alpha: a * st.gridA, maxWidth: W * 0.94
      });
    }

    /* --- recap のラベル（狭幅でも 9.5px 以上） --- */
    if (st.baseA > 0.01) {
      var g = s6gRecapGeo();
      var rad = clamp(H * (g.narrow ? 0.058 : 0.052), 8.5, 30);
      var lfs = Math.max(9.5, Math.min(12.5, 11 * fx()));
      var lgap = lfs * 1.18;
      for (i = 0; i < 6; i++) {
        var pt = s6gRecapPt(0.10 + i * 0.158, g);
        var on = clamp(st.dot[i] || 0, 0, 1);
        var cur = (st.cur === i);
        var col = cur ? C.verm : (on > 0.02 ? C.ink : C.light);
        var labLines = (g.narrow && CX6_RECAP_TEXT[i].lines) ? CX6_RECAP_TEXT[i].lines : [CX6_RECAP_TEXT[i].label];
        for (var li = 0; li < labLines.length; li++) {
          text(labLines[li], pt[0], pt[1] + rad + lfs * 0.95 + lgap * li, {
            size: lfs, color: col, alpha: a * (on > 0.02 ? 0.95 : 0.55),
            maxWidth: (g.x1 - g.x0) * 0.158 * 1.4
          });
        }
      }
    }

    /* --- 狭幅の型カード（文字を描き直す） --- */
    if (mobileCards) {
      var cols = 2, rows = 3;
      var gapX = W * 0.03, gapY = H * 0.05;
      var areaW = W * 0.90, areaH = H * 0.74;
      var cardW = (areaW - gapX * (cols - 1)) / cols;
      var cardH = (areaH - gapY * (rows - 1)) / rows;
      var y0 = H * 0.12;
      for (i = 0; i < 5; i++) {
        var row = Math.floor(i / cols);
        var inRow = Math.min(cols, 5 - row * cols);
        var rowW = cardW * inRow + gapX * (inRow - 1);
        var ccx = (W - rowW) / 2 + (i % cols) * (cardW + gapX);
        var ccy = y0 + row * (cardH + gapY);
        var on2 = st.typeOn[i] || 0;
        var lit2 = (on2 > 0) ? (st.typeLit[i] == null ? 0 : st.typeLit[i]) : 0;
        var box = Math.min(cardH * 0.58, cardW * 0.24);
        var tx = ccx + cardW * 0.06 + box + cardW * 0.05;
        var tw = Math.max(20, cardW - (tx - ccx) - cardW * 0.03);
        var tsz = Math.max(10.5, Math.min(12.5, 11 * fx()));
        var ssz = Math.max(9.5, Math.min(10.5, 9.6 * fx()));
        var colT = (on2 > 0 && lit2 > 0.5) ? C.verm : (on2 > 0 ? C.ink : C.light);
        var aa = a * (on2 < 0.001 ? 0.40 : on2);
        text(CX6_TYPE_TEXT[i][0], tx, ccy + cardH * 0.36, {
          size: tsz, align: 'left', color: colT, alpha: aa, weight: 700, maxWidth: tw
        });
        text(CX6_TYPE_TEXT[i][1], tx, ccy + cardH * 0.72, {
          size: ssz, align: 'left', color: colT, alpha: aa * 0.9, maxWidth: tw
        });
      }
    }

    /* --- 狭幅の事例グリッド（ラベルを描き直す） --- */
    if (stackGrid && L) {
      var lsz = Math.max(9.5, Math.min(10.5, 10 * fx()));
      for (i = 0; i < 24; i++) {
        var ap = st.ex[i] || 0;
        if (ap <= 0.01) continue;
        var lit = st.exLit[i] == null ? 0 : st.exLit[i];
        var gx = L.gx0 + (i % L.cols) * L.cw;
        var gy = L.gy0 + Math.floor(i / L.cols) * L.ch;
        var al = a * ap;
        if (lit > 0.02) {
          text(CX6_EX_LABELS[i], gx + L.cw / 2, gy + L.ch * 0.78,
            { size: lsz, color: C.verm, alpha: al * lit, maxWidth: L.cw - 2 });
        }
        if (lit < 0.98) {
          text(CX6_EX_LABELS[i], gx + L.cw / 2, gy + L.ch * 0.78,
            { size: lsz, color: C.ink, alpha: al * (1 - lit), maxWidth: L.cw - 2 });
        }
      }
    }
  }

  /* --- 発話の文字位置から点灯時刻を概算する ------------------------- */
  function cxCueTimes(say, audioMs, offsetMs, keys) {
    var n = say.length, out = [], from = 0, i, at;
    for (i = 0; i < keys.length; i++) {
      at = say.indexOf(keys[i], from);
      if (at < 0) at = from;
      out.push(Math.round(offsetMs + audioMs * (at / Math.max(1, n))));
      from = at + keys[i].length;
    }
    return out;
  }

  var CX6_SAY_RECAP = '九十度回転のアイ、図形のかけ算回転、交流電気のズレ、マンデルブロの軌跡、揺れの安定判定、量子コンピュータ。どれも複素数が支えていました。';
  var CX6_SAY_K1 = '複素数の使い方は、大きく五つあります。一つ目は、図形の回転や拡大をシンプルなかけ算で表すこと。二つ目は、交流電気や電波の「強さとズレ」を一つの数にまとめること。三つ目は、振動や制御が安全に収まるか見極めること。';
  var CX6_SAY_K2 = '四つ目は、複雑な波を分解して通信や音声処理に使うこと。五つ目は、量子の世界やフラクタルの法則を記述することです。';
  var CX6_SAY_MANY = '回転や波や振動を精密に扱う場面なら、なんでも。交流回路、送電網、モーター制御、スマホ通信、Wi-Fi変調、フーリエ変換、音声フィルタ、ノイズ除去、画像回転、3D姿勢、ドローン安定、航空機制御。ロボット制御、橋の耐震、流体力学、翼の揚力、MRI画像、レーダー処理、光学設計、量子計算、素粒子物理、フラクタル、半導体設計、自動運転。';

  var CX6_RECAP_T = cxCueTimes(CX6_SAY_RECAP, CX_AUDIO['cx6-recap'], 300,
    ['九十度回転のアイ', '図形のかけ算回転', '交流電気のズレ', 'マンデルブロの軌跡', '揺れの安定判定', '量子コンピュータ']);
  var CX6_K1_T = cxCueTimes(CX6_SAY_K1, CX_AUDIO['cx6-kinds-1'], 300,
    ['一つ目は', '二つ目は', '三つ目は']);
  var CX6_K2_T = cxCueTimes(CX6_SAY_K2, CX_AUDIO['cx6-kinds-2'], 300,
    ['四つ目は', '五つ目は']);
  var CX6_EX_T = cxCueTimes(CX6_SAY_MANY, CX_AUDIO['cx6-many'], 300,
    ['交流回路', '送電網', 'モーター制御', 'スマホ通信', 'Wi-Fi変調', 'フーリエ変換',
      '音声フィルタ', 'ノイズ除去', '画像回転', '3D姿勢', 'ドローン安定', '航空機制御',
      'ロボット制御', '橋の耐震', '流体力学', '翼の揚力', 'MRI画像', 'レーダー処理',
      '光学設計', '量子計算', '素粒子物理', 'フラクタル', '半導体設計', '自動運転']);

  var CX6_EX_LABELS = [
    '交流回路', '送電網', 'モーター', '携帯通信', '電波変調', '波の分解',
    '音声調整', '雑音除去', '画像回転', '3D姿勢', '飛行安定', '航空制御',
    'ロボ制御', '耐震設計', '流体計算', '翼の揚力', 'MRI画像', 'レーダー',
    '光学設計', '量子計算', '量子物理', '幾何模様', '半導体', '自動運転'
  ];

  var CX6_RECAP_TEXT = [
    { label: '90\u00B0回転', lines: ['90\u00B0', '回転'] },
    { label: '図形回転', lines: ['図形', '回転'] },
    { label: '交流の波', lines: ['交流', 'の波'] },
    { label: '軌道', lines: ['軌', '道'] },
    { label: '安定判定', lines: ['安定', '判定'] },
    { label: '量子', lines: ['量', '子'] }
  ];
  var CX6_TYPE_TEXT = [
    ['かけ算で回転', 'CG・姿勢制御'],
    ['波の強さとズレ', '交流電気・電波'],
    ['安定を見極め', '制御・耐震'],
    ['波を分解処理', '通信・音声'],
    ['量子と境界', '量子・フラクタル']
  ];

  /* --- recap の線画（90°回転 / 回転三角 / 交流波 / 軌道 / 減衰波 / 量子） */
  function cx6RecapIcon(kind, c, x, y, s) {
    var i, t, px, py;
    if (kind === 0) {
      /* 複素平面と 90° の円弧 */
      c.beginPath();
      c.moveTo(x - s * 0.95, y);
      c.lineTo(x + s * 0.95, y);
      c.moveTo(x, y + s * 0.95);
      c.lineTo(x, y - s * 0.95);
      c.stroke();
      c.beginPath();
      c.arc(x, y, s * 0.66, -Math.PI * 0.5, 0);
      c.stroke();
      c.beginPath();
      c.moveTo(x + s * 0.66, y - s * 0.20);
      c.lineTo(x + s * 0.72, y - s * 0.02);
      c.lineTo(x + s * 0.52, y - s * 0.02);
      c.stroke();
      c.beginPath();
      c.arc(x + s * 0.66, y, Math.max(1.2, s * 0.12), 0, Math.PI * 2);
      c.fill();
    } else if (kind === 1) {
      /* 三角形と回転の矢印 */
      c.beginPath();
      c.moveTo(x - s * 0.30, y + s * 0.30);
      c.lineTo(x + s * 0.50, y + s * 0.30);
      c.lineTo(x + s * 0.10, y - s * 0.40);
      c.closePath();
      c.stroke();
      c.beginPath();
      c.arc(x - s * 0.10, y + s * 0.05, s * 0.86, -Math.PI * 0.85, -Math.PI * 0.15);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.86, y + s * 0.02);
      c.lineTo(x - s * 0.86, y + s * 0.30);
      c.lineTo(x - s * 0.58, y + s * 0.16);
      c.stroke();
    } else if (kind === 2) {
      /* 交流波（1周期） */
      c.beginPath();
      c.moveTo(x - s * 0.95, y);
      c.lineTo(x + s * 0.95, y);
      c.stroke();
      c.beginPath();
      for (i = 0; i <= 28; i++) {
        t = i / 28;
        px = x - s * 0.92 + t * s * 1.84;
        py = y - Math.sin(t * TAU) * s * 0.62;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke();
    } else if (kind === 3) {
      /* マンデルブロ軌道（渦を描く螺旋） */
      c.beginPath();
      for (i = 0; i <= 44; i++) {
        t = i / 44;
        var ang2 = t * TAU * 2.1;
        var rr2 = s * 0.06 + s * 0.70 * t;
        px = x + Math.cos(ang2) * rr2;
        py = y + Math.sin(ang2) * rr2;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke();
      c.beginPath();
      c.arc(x, y, Math.max(1.2, s * 0.11), 0, Math.PI * 2);
      c.fill();
    } else if (kind === 4) {
      /* 減衰する波と包絡線 */
      c.beginPath();
      c.moveTo(x - s * 0.95, y);
      c.lineTo(x + s * 0.95, y);
      c.stroke();
      c.beginPath();
      for (i = 0; i <= 30; i++) {
        t = i / 30;
        px = x - s * 0.92 + t * s * 1.84;
        py = y - Math.sin(t * TAU * 2) * s * 0.62 * Math.exp(-t * 2.4);
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke();
      c.setLineDash([s * 0.16, s * 0.14]);
      c.beginPath();
      c.moveTo(x - s * 0.92, y - s * 0.62);
      c.quadraticCurveTo(x, y - s * 0.16, x + s * 0.92, y - s * 0.04);
      c.stroke();
      c.setLineDash([]);
    } else {
      /* 量子（球と2本の矢印） */
      c.beginPath();
      c.arc(x, y, s * 0.62, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.ellipse(x, y, s * 0.62, s * 0.24, 0, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x, y - s * 0.62);
      c.stroke();
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + s * 0.52, y + s * 0.36);
      c.stroke();
      c.beginPath();
      c.arc(x + s * 0.52, y + s * 0.36, Math.max(1.1, s * 0.10), 0, Math.PI * 2);
      c.fill();
    }
  }

  /* --- 5つの型の線画 --- */
  function cx6TypeGlyph(kind, c, x, y, s) {
    var i, t, px, py;
    if (kind === 0) {
      /* かけ算で回転：円弧の矢印と点 */
      c.beginPath();
      c.arc(x, y, s * 0.68, -Math.PI * 0.92, -Math.PI * 0.08);
      c.stroke();
      c.beginPath();
      c.moveTo(x + s * 0.10, y - s * 0.70);
      c.lineTo(x + s * 0.36, y - s * 0.58);
      c.lineTo(x + s * 0.10, y - s * 0.38);
      c.stroke();
      c.beginPath();
      c.arc(x + s * 0.68, y, Math.max(1.4, s * 0.13), 0, Math.PI * 2);
      c.fill();
      c.beginPath();
      c.moveTo(x - s * 0.90, y);
      c.lineTo(x + s * 0.90, y);
      c.stroke();
    } else if (kind === 1) {
      /* 波の強さとズレ：角度のある矢印とサイン波 */
      c.beginPath();
      c.moveTo(x - s * 0.90, y + s * 0.50);
      c.lineTo(x + s * 0.10, y - s * 0.56);
      c.stroke();
      c.beginPath();
      c.arc(x - s * 0.90, y + s * 0.50, s * 0.40, -Math.PI * 0.44, 0);
      c.stroke();
      c.beginPath();
      for (i = 0; i <= 20; i++) {
        t = i / 20;
        px = x + s * 0.08 + t * s * 0.82;
        py = y + s * 0.34 - Math.sin(t * TAU) * s * 0.28;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke();
    } else if (kind === 2) {
      /* 安定を見極め：左半面の点と減衰波 */
      c.beginPath();
      c.moveTo(x - s * 0.30, y + s * 0.80);
      c.lineTo(x - s * 0.30, y - s * 0.80);
      c.stroke();
      c.beginPath();
      c.arc(x - s * 0.68, y - s * 0.30, Math.max(1.4, s * 0.13), 0, Math.PI * 2);
      c.fill();
      c.beginPath();
      for (i = 0; i <= 20; i++) {
        t = i / 20;
        px = x - s * 0.10 + t * s * 0.94;
        py = y + s * 0.44 - Math.sin(t * TAU * 2) * s * 0.34 * Math.exp(-t * 2.2);
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke();
    } else if (kind === 3) {
      /* 波を分解処理：複雑な波 → 3本の波 */
      c.beginPath();
      for (i = 0; i <= 22; i++) {
        t = i / 22;
        px = x - s * 0.92 + t * s * 0.86;
        py = y + s * 0.10 - (Math.sin(t * TAU) + 0.4 * Math.sin(t * TAU * 3)) * s * 0.30;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.02, y);
      c.lineTo(x + s * 0.22, y);
      c.stroke();
      c.beginPath();
      for (i = 0; i <= 16; i++) {
        t = i / 16;
        px = x + s * 0.26 + t * s * 0.66;
        py = y - s * 0.34 - Math.sin(t * TAU) * s * 0.14;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke();
      c.beginPath();
      for (i = 0; i <= 16; i++) {
        t = i / 16;
        px = x + s * 0.26 + t * s * 0.66;
        py = y - Math.sin(t * TAU * 2) * s * 0.14;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke();
      c.beginPath();
      for (i = 0; i <= 16; i++) {
        t = i / 16;
        px = x + s * 0.26 + t * s * 0.66;
        py = y + s * 0.34 - Math.sin(t * TAU * 3) * s * 0.14;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke();
    } else {
      /* 量子と境界：渦を描く複素軌道 */
      c.beginPath();
      for (i = 0; i <= 40; i++) {
        t = i / 40;
        var angT = t * TAU * 1.9;
        var rT = s * 0.08 + s * 0.72 * t;
        px = x + Math.cos(angT) * rT;
        py = y + Math.sin(angT) * rT;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke();
      c.beginPath();
      c.arc(x, y, Math.max(1.1, s * 0.10), 0, Math.PI * 2);
      c.fill();
    }
  }

  /* --- 24事例の線画（1つ3〜6本の簡略な図） --- */
  function cx6ExGlyph(k, c, x, y, s) {
    var i, t, px, py;
    function wave(cy, amp, cyc) {
      c.beginPath();
      for (i = 0; i <= 18; i++) {
        t = i / 18;
        px = x - s * 0.86 + t * s * 1.72;
        py = cy - Math.sin(t * TAU * cyc) * amp;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke();
    }
    if (k === 0) {
      /* 交流回路：波と端子 */
      wave(y, s * 0.36, 1);
      c.beginPath();
      c.moveTo(x - s * 0.86, y); c.lineTo(x - s * 0.86, y - s * 0.62);
      c.moveTo(x + s * 0.86, y); c.lineTo(x + s * 0.86, y - s * 0.62);
      c.stroke();
    } else if (k === 1) {
      /* 送電網：鉄塔 */
      c.beginPath();
      c.moveTo(x - s * 0.42, y + s * 0.72); c.lineTo(x, y - s * 0.70); c.lineTo(x + s * 0.42, y + s * 0.72);
      c.moveTo(x - s * 0.30, y + s * 0.10); c.lineTo(x + s * 0.30, y + s * 0.10);
      c.moveTo(x - s * 0.24, y - s * 0.22); c.lineTo(x + s * 0.24, y - s * 0.22);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.88, y - s * 0.22); c.quadraticCurveTo(x, y + s * 0.10, x + s * 0.88, y - s * 0.22);
      c.stroke();
    } else if (k === 2) {
      /* モーター：円と回転の矢印 */
      c.beginPath();
      c.arc(x - s * 0.16, y, s * 0.54, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.arc(x - s * 0.16, y, s * 0.28, -Math.PI * 0.9, Math.PI * 0.2);
      c.stroke();
      c.beginPath();
      c.moveTo(x + s * 0.38, y); c.lineTo(x + s * 0.86, y);
      c.stroke();
    } else if (k === 3) {
      /* 携帯通信：端末と電波 */
      roundRectPath(x - s * 0.70, y - s * 0.66, s * 0.44, s * 1.32, s * 0.08);
      c.stroke();
      c.beginPath();
      c.arc(x + s * 0.10, y, s * 0.30, -Math.PI * 0.4, Math.PI * 0.4);
      c.stroke();
      c.beginPath();
      c.arc(x + s * 0.10, y, s * 0.58, -Math.PI * 0.4, Math.PI * 0.4);
      c.stroke();
    } else if (k === 4) {
      /* 電波変調：搬送波と包絡 */
      wave(y, s * 0.30, 4);
      c.setLineDash([s * 0.14, s * 0.12]);
      c.beginPath();
      for (i = 0; i <= 12; i++) {
        t = i / 12;
        px = x - s * 0.86 + t * s * 1.72;
        py = y - s * 0.56 + Math.sin(t * TAU) * s * 0.10;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke();
      c.setLineDash([]);
    } else if (k === 5) {
      /* 波の分解：1本が3本へ */
      c.beginPath();
      for (i = 0; i <= 18; i++) {
        t = i / 18;
        px = x - s * 0.90 + t * s * 0.86;
        py = y - (Math.sin(t * TAU) + 0.4 * Math.sin(t * TAU * 3)) * s * 0.26;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke();
      for (i = 0; i < 3; i++) {
        c.beginPath();
        var yy = y + (i - 1) * s * 0.34;
        c.moveTo(x + s * 0.02, yy);
        c.lineTo(x + s * 0.24, yy);
        c.stroke();
        c.beginPath();
        for (var j = 0; j <= 12; j++) {
          t = j / 12;
          px = x + s * 0.30 + t * s * 0.58;
          py = yy - Math.sin(t * TAU * 2) * s * 0.10;
          if (j === 0) c.moveTo(px, py); else c.lineTo(px, py);
        }
        c.stroke();
      }
    } else if (k === 6) {
      /* 音声調整：3本のフェーダー */
      for (i = 0; i < 3; i++) {
        var fx0 = x - s * 0.50 + i * s * 0.50;
        c.beginPath();
        c.moveTo(fx0, y - s * 0.62); c.lineTo(fx0, y + s * 0.62);
        c.stroke();
        c.beginPath();
        c.moveTo(fx0 - s * 0.14, y - s * 0.20 + i * s * 0.24);
        c.lineTo(fx0 + s * 0.14, y - s * 0.20 + i * s * 0.24);
        c.stroke();
      }
    } else if (k === 7) {
      /* 雑音除去：乱れた波 → 滑らかな波 */
      c.beginPath();
      for (i = 0; i <= 20; i++) {
        t = i / 20;
        px = x - s * 0.90 + t * s * 0.86;
        py = y - (Math.sin(t * TAU * 2) * 0.5 + Math.sin(t * TAU * 7) * 0.3) * s * 0.8;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke();
      c.beginPath();
      for (i = 0; i <= 16; i++) {
        t = i / 16;
        px = x + s * 0.02 + t * s * 0.86;
        py = y - Math.sin(t * TAU * 2) * s * 0.30;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke();
    } else if (k === 8) {
      /* 画像回転：枠と回転の弧 */
      c.save();
      c.translate(x, y);
      c.rotate(-0.5);
      c.strokeRect(-s * 0.44, -s * 0.36, s * 0.88, s * 0.72);
      c.restore();
      c.beginPath();
      c.arc(x, y, s * 0.84, -Math.PI * 0.9, -Math.PI * 0.1);
      c.stroke();
      c.beginPath();
      c.moveTo(x + s * 0.42, y - s * 0.80);
      c.lineTo(x + s * 0.72, y - s * 0.62);
      c.lineTo(x + s * 0.44, y - s * 0.44);
      c.stroke();
    } else if (k === 9) {
      /* 3D姿勢：立方体 */
      c.beginPath();
      c.moveTo(x - s * 0.56, y - s * 0.10);
      c.lineTo(x + s * 0.10, y - s * 0.56);
      c.lineTo(x + s * 0.62, y - s * 0.14);
      c.lineTo(x - s * 0.06, y + s * 0.34);
      c.closePath();
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.56, y - s * 0.10); c.lineTo(x - s * 0.56, y + s * 0.44);
      c.lineTo(x + s * 0.62, y + s * 0.40); c.lineTo(x + s * 0.62, y - s * 0.14);
      c.moveTo(x - s * 0.06, y + s * 0.34); c.lineTo(x - s * 0.06, y + s * 0.88);
      c.stroke();
    } else if (k === 10) {
      /* 飛行安定：翼と水平線 */
      c.beginPath();
      c.moveTo(x - s * 0.80, y + s * 0.02);
      c.lineTo(x + s * 0.80, y + s * 0.02);
      c.stroke();
      c.beginPath();
      c.moveTo(x, y - s * 0.16);
      c.lineTo(x + s * 0.64, y + s * 0.42);
      c.lineTo(x + s * 0.16, y + s * 0.42);
      c.lineTo(x, y + s * 0.12);
      c.closePath();
      c.stroke();
    } else if (k === 11) {
      /* 航空制御：機体と制御の弧 */
      c.beginPath();
      c.moveTo(x - s * 0.62, y + s * 0.20);
      c.lineTo(x + s * 0.56, y + s * 0.20);
      c.lineTo(x + s * 0.22, y - s * 0.26);
      c.lineTo(x - s * 0.18, y - s * 0.26);
      c.closePath();
      c.stroke();
      c.beginPath();
      c.arc(x, y + s * 0.20, s * 0.78, -Math.PI * 0.15, Math.PI * 0.85);
      c.stroke();
    } else if (k === 12) {
      /* ロボ制御：腕の関節 */
      c.beginPath();
      c.moveTo(x - s * 0.72, y + s * 0.62);
      c.lineTo(x - s * 0.20, y - s * 0.10);
      c.lineTo(x + s * 0.56, y - s * 0.44);
      c.stroke();
      c.beginPath();
      c.arc(x - s * 0.20, y - s * 0.10, Math.max(1.4, s * 0.13), 0, Math.PI * 2);
      c.fill();
      c.beginPath();
      c.arc(x - s * 0.72, y + s * 0.62, Math.max(1.2, s * 0.11), 0, Math.PI * 2);
      c.fill();
    } else if (k === 13) {
      /* 耐震設計：橋と揺れ */
      c.beginPath();
      c.moveTo(x - s * 0.86, y - s * 0.30);
      c.quadraticCurveTo(x, y - s * 0.86, x + s * 0.86, y - s * 0.30);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.56, y - s * 0.52); c.lineTo(x - s * 0.56, y + s * 0.52);
      c.moveTo(x + s * 0.56, y - s * 0.52); c.lineTo(x + s * 0.56, y + s * 0.52);
      c.stroke();
      wave(y + s * 0.70, s * 0.16, 3);
    } else if (k === 14) {
      /* 流体計算：流線 */
      for (i = 0; i < 3; i++) {
        c.beginPath();
        for (var j2 = 0; j2 <= 14; j2++) {
          t = j2 / 14;
          px = x - s * 0.88 + t * s * 1.76;
          py = y + (i - 1) * s * 0.40 - Math.sin(t * Math.PI) * s * 0.16;
          if (j2 === 0) c.moveTo(px, py); else c.lineTo(px, py);
        }
        c.stroke();
      }
    } else if (k === 15) {
      /* 翼の揚力：翼型と上向きの矢印 */
      c.beginPath();
      c.moveTo(x - s * 0.84, y + s * 0.16);
      c.quadraticCurveTo(x - s * 0.10, y - s * 0.46, x + s * 0.84, y + s * 0.10);
      c.quadraticCurveTo(x, y + s * 0.26, x - s * 0.84, y + s * 0.16);
      c.stroke();
      c.beginPath();
      c.moveTo(x, y - s * 0.50); c.lineTo(x, y - s * 0.96);
      c.moveTo(x - s * 0.16, y - s * 0.78); c.lineTo(x, y - s * 0.96); c.lineTo(x + s * 0.16, y - s * 0.78);
      c.stroke();
    } else if (k === 16) {
      /* MRI：頭部の輪郭とリング */
      c.beginPath();
      c.arc(x, y, s * 0.56, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.ellipse(x, y, s * 0.92, s * 0.34, 0, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.arc(x, y, Math.max(1.2, s * 0.12), 0, Math.PI * 2);
      c.fill();
    } else if (k === 17) {
      /* レーダー：パラボラと電波 */
      c.beginPath();
      c.moveTo(x - s * 0.66, y - s * 0.30);
      c.quadraticCurveTo(x, y + s * 0.74, x + s * 0.66, y - s * 0.30);
      c.stroke();
      c.beginPath();
      c.moveTo(x, y - s * 0.30); c.lineTo(x, y + s * 0.10);
      c.stroke();
      c.beginPath();
      c.arc(x, y - s * 0.30, s * 0.36, -Math.PI * 0.85, -Math.PI * 0.15);
      c.stroke();
      c.beginPath();
      c.arc(x, y - s * 0.30, s * 0.66, -Math.PI * 0.85, -Math.PI * 0.15);
      c.stroke();
    } else if (k === 18) {
      /* 光学設計：レンズと光線 */
      c.beginPath();
      c.ellipse(x - s * 0.10, y, s * 0.24, s * 0.70, 0, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.92, y - s * 0.36); c.lineTo(x - s * 0.12, y - s * 0.36);
      c.moveTo(x - s * 0.92, y + s * 0.36); c.lineTo(x - s * 0.12, y + s * 0.36);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.10, y - s * 0.36); c.lineTo(x + s * 0.88, y);
      c.moveTo(x - s * 0.10, y + s * 0.36); c.lineTo(x + s * 0.88, y);
      c.stroke();
    } else if (k === 19) {
      /* 量子計算：球と2つの状態 */
      c.beginPath();
      c.arc(x, y, s * 0.62, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.moveTo(x, y); c.lineTo(x, y - s * 0.62);
      c.moveTo(x, y); c.lineTo(x + s * 0.50, y + s * 0.34);
      c.stroke();
      c.beginPath();
      c.arc(x + s * 0.50, y + s * 0.34, Math.max(1.1, s * 0.10), 0, Math.PI * 2);
      c.fill();
    } else if (k === 20) {
      /* 素粒子：原子核と軌道 */
      c.beginPath();
      c.arc(x, y, Math.max(1.4, s * 0.16), 0, Math.PI * 2);
      c.fill();
      c.beginPath();
      c.ellipse(x, y, s * 0.76, s * 0.30, Math.PI * 0.35, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.ellipse(x, y, s * 0.76, s * 0.30, -Math.PI * 0.35, 0, Math.PI * 2);
      c.stroke();
    } else if (k === 21) {
      /* 幾何模様：入れ子の円 */
      for (i = 0; i < 3; i++) {
        c.beginPath();
        c.arc(x - s * 0.12 + i * s * 0.10, y + i * s * 0.06, s * (0.70 - i * 0.18), 0, Math.PI * 2);
        c.stroke();
      }
    } else if (k === 22) {
      /* 半導体：チップとピン */
      c.strokeRect(x - s * 0.46, y - s * 0.46, s * 0.92, s * 0.92);
      c.beginPath();
      for (i = 0; i < 3; i++) {
        var py2 = y - s * 0.24 + i * s * 0.24;
        c.moveTo(x - s * 0.46, py2); c.lineTo(x - s * 0.76, py2);
        c.moveTo(x + s * 0.46, py2); c.lineTo(x + s * 0.76, py2);
      }
      c.stroke();
    } else {
      /* 自動運転：車とセンサーの波 */
      c.beginPath();
      c.moveTo(x - s * 0.72, y + s * 0.34);
      c.lineTo(x - s * 0.52, y - s * 0.10);
      c.lineTo(x + s * 0.52, y - s * 0.10);
      c.lineTo(x + s * 0.72, y + s * 0.34);
      c.closePath();
      c.stroke();
      c.beginPath();
      c.arc(x - s * 0.36, y + s * 0.40, Math.max(1.2, s * 0.12), 0, Math.PI * 2);
      c.arc(x + s * 0.36, y + s * 0.40, Math.max(1.2, s * 0.12), 0, Math.PI * 2);
      c.fill();
      c.beginPath();
      c.arc(x, y - s * 0.10, s * 0.34, -Math.PI * 0.82, -Math.PI * 0.18);
      c.stroke();
      c.beginPath();
      c.arc(x, y - s * 0.10, s * 0.62, -Math.PI * 0.82, -Math.PI * 0.18);
      c.stroke();
    }
  }

  /* 結び：単位円上で e^{iπ} + 1 = 0 */
  function cx6DrawClose(c, w, h, a, st) {
    if (a <= 0.01) return;
    var f = cxF();
    var narrow = w < 620;
    var fs = cxNumSize();
    var ccx = w * (narrow ? 0.30 : 0.26), ccy = h * (narrow ? 0.52 : 0.52);
    var R = Math.min(w * (narrow ? 0.13 : 0.10), h * 0.26);
    var tan = clamp(st ? (st.tan || 0) : 0, 0, 1);
    var i, u, pts;

    inkPts([[ccx - R * 1.3, ccy], [ccx + R * 1.3, ccy]], {
      color: C.ink, width: 1.05, jitter: 0.15, seed: 991, alpha: a * 0.5
    });
    inkPts([[ccx, ccy - R * 1.3], [ccx, ccy + R * 1.3]], {
      color: C.ink, width: 1.05, jitter: 0.15, seed: 992, alpha: a * 0.5
    });
    cxArc(ccx, ccy, R, 0, -TAU, C.light, a * 0.32, 1.1);
    var ang = -Math.PI * clamp(tan / 0.9, 0, 1);
    /* 1 から出発して −1 へ（π 回転） */
    cxArc(ccx, ccy, R, 0, -Math.PI * clamp(tan / 0.75, 0, 1), C.verm, a, Math.max(1.9, 2.4 * f));
    var px = ccx + Math.cos(ang) * R, py = ccy + Math.sin(ang) * R;
    cxDot(px, py, Math.max(3.0, 3.8 * f), C.verm, a * clamp(tan * 1.6, 0, 1));
    cxDot(ccx + R, ccy, Math.max(2.2, 2.8 * f), C.ink, a * 0.7);
    cxDot(ccx - R, ccy, Math.max(2.2, 2.8 * f), C.ink, a * 0.7);
    text('1', ccx + R, ccy + cxAxisSize() * 1.4, { size: cxAxisSize(), color: C.light, alpha: a });
    text('\u22121', ccx - R, ccy + cxAxisSize() * 1.4, { size: cxAxisSize(), color: C.light, alpha: a });

    cxHeading(['複素数は、', '見えない波の世界をひらく扉'], a * 0.95, h * 0.08);
    /* e^(iπ) + 1 = 0（指数部分は小さく上付きで描く） */
    var ex = w * (narrow ? 0.30 : 0.62), ey = h * (narrow ? 0.79 : 0.46);
    var efs = Math.max(18, fs + 5);
    var fa = a * clamp((tan - 0.30) / 0.4, 0, 1);
    var wE = efs * 0.58;
    text('e', ex, ey, { size: efs, weight: 700, color: C.verm, alpha: fa, align: 'left' });
    text('i\u03C0', ex + wE, ey - efs * 0.48, {
      size: efs * 0.62, weight: 700, color: C.verm, alpha: fa, align: 'left'
    });
    text('+ 1 = 0', ex + wE + efs * 0.72, ey, {
      size: efs, weight: 700, color: C.verm, alpha: fa, align: 'left', maxWidth: w * 0.4
    });
    text('（オイラーの等式）', ex + wE + efs * 0.72, ey + efs * 1.05, {
      size: fs, alpha: a * clamp((tan - 0.55) / 0.4, 0, 1) * 0.95, color: C.light,
      align: 'left', maxWidth: w * 0.4
    });
    text('回転・波・振動の、共通の言葉', w * (narrow ? 0.5 : 0.62), h * (narrow ? 0.90 : 0.60), {
      size: fs, alpha: a * clamp((tan - 0.55) / 0.4, 0, 1), color: C.ink, maxWidth: w * 0.5
    });
  }

  /* Scene 6 のデータ（15_ai.md §4） */
  var CX6 = {
    heading: '',
    headingLines: [''],
    kindsTitle: '',
    recap: [
      { label: CX6_RECAP_TEXT[0].label, lines: CX6_RECAP_TEXT[0].lines, draw: function (c, x, y, s) { cx6RecapIcon(0, c, x, y, s); } },
      { label: CX6_RECAP_TEXT[1].label, lines: CX6_RECAP_TEXT[1].lines, draw: function (c, x, y, s) { cx6RecapIcon(1, c, x, y, s); } },
      { label: CX6_RECAP_TEXT[2].label, lines: CX6_RECAP_TEXT[2].lines, draw: function (c, x, y, s) { cx6RecapIcon(2, c, x, y, s); } },
      { label: CX6_RECAP_TEXT[3].label, lines: CX6_RECAP_TEXT[3].lines, draw: function (c, x, y, s) { cx6RecapIcon(3, c, x, y, s); } },
      { label: CX6_RECAP_TEXT[4].label, lines: CX6_RECAP_TEXT[4].lines, draw: function (c, x, y, s) { cx6RecapIcon(4, c, x, y, s); } },
      { label: CX6_RECAP_TEXT[5].label, lines: CX6_RECAP_TEXT[5].lines, draw: function (c, x, y, s) { cx6RecapIcon(5, c, x, y, s); } }
    ],
    types: [
      { title: CX6_TYPE_TEXT[0][0], sub: CX6_TYPE_TEXT[0][1], draw: function (c, x, y, s) { cx6TypeGlyph(0, c, x, y, s); } },
      { title: CX6_TYPE_TEXT[1][0], sub: CX6_TYPE_TEXT[1][1], draw: function (c, x, y, s) { cx6TypeGlyph(1, c, x, y, s); } },
      { title: CX6_TYPE_TEXT[2][0], sub: CX6_TYPE_TEXT[2][1], draw: function (c, x, y, s) { cx6TypeGlyph(2, c, x, y, s); } },
      { title: CX6_TYPE_TEXT[3][0], sub: CX6_TYPE_TEXT[3][1], draw: function (c, x, y, s) { cx6TypeGlyph(3, c, x, y, s); } },
      { title: CX6_TYPE_TEXT[4][0], sub: CX6_TYPE_TEXT[4][1], draw: function (c, x, y, s) { cx6TypeGlyph(4, c, x, y, s); } }
    ],
    examples: [],
    close: cx6DrawClose,
    t: { recap: CX6_RECAP_T, k1: CX6_K1_T, k2: CX6_K2_T, ex: CX6_EX_T }
  };
  for (var cx6ei = 0; cx6ei < 24; cx6ei++) {
    (function (idx) {
      CX6.examples.push({
        label: CX6_EX_LABELS[idx],
        draw: function (c, x, y, s) { cx6ExGlyph(idx, c, x, y, s); }
      });
    }(cx6ei));
  }

  /* ================================================================== */
  /* 体験（cxr / cxa / cxm）の状態とプロンプト                            */
  /* ================================================================== */
  function cx2SetTheta(v) {
    var d = Math.round(v / 5) * 5;
    d = ((d % 360) + 360) % 360;
    S.cxr = d;
    if (nValue) nValue.textContent = d + '\u00B0';
    if (typeof syncCanvasA11y === 'function') syncCanvasA11y();
    cxSyncReadout();
  }
  function cx3SetX(v) {
    var x = clamp(Math.round(v * 2) / 2, -4, 4);
    S.cxa = x;
    if (nValue) nValue.textContent = cxFmt(x, 1);
    if (typeof syncCanvasA11y === 'function') syncCanvasA11y();
    cxSyncReadout();
  }
  function cx4SetC(v) {
    S.cxm = clamp(Math.round(v * 20) / 20, -1.4, 0.5);
    if (typeof syncCanvasA11y === 'function') syncCanvasA11y();
    cxSyncReadout();
  }

  /* 待機中パネルの数値（cxr / cxa / cxm のときだけ） */
  function cxPromptText() {
    var k = promptKind();
    if (k === 'cxr') {
      var th = ((S.cxr % 360) + 360) % 360;
      return '回転角 ' + th + '\u00B0 ／ w = ' + cxFmt(Math.cos(th * DEG), 2) + ' + ' +
        cxFmt(Math.sin(th * DEG), 2) + 'i';
    }
    if (k === 'cxa') {
      var X = S.cxa || 0;
      var az = Math.sqrt(9 + X * X);
      return 'X = ' + cxFmt(X, 1) + ' \u03A9 ／ |Z| = ' + cxFmt(az, 2) + ' \u03A9 ／ ズレ ' +
        cxFmt(Math.atan2(X, 3) / DEG, 1) + '\u00B0';
    }
    if (k === 'cxm') {
      var cr = S.cxm || 0;
      var orb = cx4Orbit(cr, 0.30, 14);
      var ok = true, i, mag;
      for (i = 1; i < orb.length; i++) {
        mag = orb[i][0] * orb[i][0] + orb[i][1] * orb[i][1];
        if (mag > 4) { ok = false; break; }
      }
      return 'c = ' + cxFmt(cr, 2) + ' + 0.30i ／ 14歩で ' + (ok ? '内側に留まる' : '外へ発散');
    }
    return '';
  }

  /* コアの draw() は未登録の kind で「x = …」を readout に書くので、戻す */
  var cxReadoutLock = false;
  function cxSyncReadout() {
    var want = cxPromptText();
    if (!want || !readoutEl) return;
    if (readoutEl.textContent === want) return;
    cxReadoutLock = true;
    readoutEl.textContent = want;
    cxReadoutLock = false;
  }
  function cxInstallReadoutFix() {
    if (!readoutEl || !window.MutationObserver) return;
    try {
      new window.MutationObserver(function () {
        if (cxReadoutLock) return;
        if (mode !== 'waiting') return;
        cxSyncReadout();
      }).observe(readoutEl, { childList: true, characterData: true, subtree: true });
    } catch (e) { /* 監視できない環境では従来どおり */ }
  }

  /* --- キャンバス直接ドラッグ（cxm） ---------------------------------- */
  var cxDragging = false;
  function cxDragKind() {
    if (mode !== 'waiting') return '';
    var k = promptKind();
    return (k === 'cxm') ? k : '';
  }
  function cx4CFromPointer(ev) {
    var rect = canvas.getBoundingClientRect();
    var px = (ev.clientX - rect.left) * (W / Math.max(1, rect.width));
    var g = cx4Geo();
    var mn = g.main;
    var wcx = -0.45, wcy = 0.30, half = 1.50;
    var yspan = 3 * (mn.h / mn.w);
    var P = cxBox(wcx - half, wcx + half, wcy - yspan / 2, wcy + yspan / 2,
      mn.x, mn.y, mn.w, mn.h);
    var re = (px - P.ox) / Math.max(0.001, P.s);
    return clamp(re, -1.4, 0.5);
  }
  function cxMoveDrag(ev) {
    if (!cxDragKind()) return;
    cx4SetC(cx4CFromPointer(ev));
  }
  canvas.addEventListener('pointerdown', function (ev) {
    if (!cxDragKind()) return;
    cxDragging = true;
    try { canvas.setPointerCapture(ev.pointerId); } catch (e) { /* noop */ }
    cxMoveDrag(ev);
    ev.preventDefault();
  });
  canvas.addEventListener('pointermove', function (ev) {
    if (!cxDragging) return;
    if (!cxDragKind()) { cxDragging = false; return; }
    cxMoveDrag(ev);
    ev.preventDefault();
  });
  canvas.addEventListener('pointerup', function () { cxDragging = false; });
  canvas.addEventListener('pointercancel', function () { cxDragging = false; });
  canvas.addEventListener('pointerleave', function () { cxDragging = false; });

  var CX_PROMPTS = {
    cxr: {
      title: '回転角を動かしてみよう',
      hint: 'スライダー（または ← → キー）で角度を変えると、三角形が原点を中心に回ります。形は変わらず、向きだけが変わることに注目しましょう。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: '回転角 \u03B8',
        min: 0, max: 360, step: 5,
        get: function () { return S.cxr; },
        set: function (v) { cx2SetTheta(v); },
        format: function (v) { return String(Math.round(v)); },
        valueText: function () { return cxPromptText(); }
      },
      onShow: function () { if (nValue) nValue.textContent = String(Math.round(S.cxr)) + '\u00B0'; },
      readout: function () { cxSyncReadout(); }
    },
    cxa: {
      title: 'リアクタンスを動かしてみよう',
      hint: 'スライダーで虚部 X を動かすと、複素矢印の傾きと、電気の波のズレが同時に変わります。X を0にすると、電圧と電流の山がそろいます。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: 'リアクタンス X（\u03A9）',
        min: -4, max: 4, step: 0.5,
        get: function () { return S.cxa; },
        set: function (v) { cx3SetX(v); },
        format: function (v) { return cxFmt(v, 1); },
        valueText: function () { return cxPromptText(); }
      },
      onShow: function () { if (nValue) nValue.textContent = cxFmt(S.cxa, 1); },
      readout: function () { cxSyncReadout(); }
    },
    cxm: {
      title: '点 c を動かしてみよう',
      hint: 'キャンバス上で左右にドラッグ（または ← → キー）すると、c が動いて軌道が変わります。14歩で内側に留まる場所と、外へ飛び出す境目を探しましょう。',
      drag: {
        min: -1.4, max: 0.5, step: 0.05,
        label: '点 c の実部。左右の矢印キーで0.05ずつ動かせます。',
        get: function () { return S.cxm; },
        set: function (v) { cx4SetC(v); },
        valueNow: function () { return cxFmt(S.cxm, 2); },
        valueText: function () { return cxPromptText(); }
      },
      readout: function () { cxSyncReadout(); }
    }
  };

  /* ================================================================== */
  /* 23ステップ（15_ai.md §3 のセリフ・dur・voiceAt をそのまま）          */
  /* ================================================================== */
  var STEPS_COMPLEX = [
    /* ---- Scene 1：「存在しない数」ではなく「回転の数」 ---- */
    {
      id: 'cx1-neg', unit: 'complex', scene: 1, dur: 9500, voiceAt: 0.3, subCues: [],
      speech: '二乗してマイナス一になる数、虚数アイ。想像上の数と呼ばれますが、実はとても分かりやすい図形の意味があります。',
      enter: function () { cx1Enter(0); },
      tick: function (p, ms) { cx1Tick(0, ms); }
    },
    {
      id: 'cx1-rot90', unit: 'complex', scene: 1, dur: 10000, voiceAt: 0.3, subCues: [],
      speech: 'マイナス一をかけると百八十度回転するなら、二回かけてマイナス一になるアイは、ちょうど半分の「九十度回転」の合図なんです。',
      enter: function () { cx1Enter(1); },
      tick: function (p, ms) { cx1Tick(1, ms); }
    },
    {
      id: 'cx1-plane', unit: 'complex', scene: 1, dur: 9000, voiceAt: 0.3, subCues: [],
      speech: '横に実数、縦に虚数を並べた地図が、複素数平面。数を線から平面へ広げたことで、角度と回転を自由に計算できるようになりました。',
      enter: function () { cx1Enter(2); },
      tick: function (p, ms) { cx1Tick(2, ms); }
    },
    {
      id: 'cx1-add', unit: 'complex', scene: 1, dur: 16000, voiceAt: 0.3, subCues: [],
      speech: '複素数の足し算は、矢印をつなげるだけ。二つの回転や移動を、一つの数でまとめて表せます。',
      enter: function () { cx1Enter(3); },
      tick: function (p, ms) { cx1Tick(3, ms); }
    },
    /* ---- Scene 2：複素数のかけ算で、図形をぐるっと回す ---- */
    {
      id: 'cx2-mul', unit: 'complex', scene: 2, dur: 10000, voiceAt: 0.3, subCues: [],
      speech: '複素数どうしをかけると、長さはかけ算、角度は足し算になります。つまり、図形のすべての点に一つの複素数をかけるだけで、まとめて回転できるんです。',
      enter: function () { cx2Enter(0); },
      tick: function (p, ms) { cx2Tick(0, ms); }
    },
    {
      id: 'cx2-play', unit: 'complex', scene: 2, dur: 7500, voiceAt: 0.3, subCues: [],
      interactive: true, interactiveKind: 'cxr',
      speech: '回転角のスライダーを動かして、複素数のかけ算で図形が滑らかに回る様子を確かめてみましょう。',
      enter: function () { cx2Enter(1); },
      tick: function (p, ms) { cx2Tick(1, ms); }
    },
    {
      id: 'cx2-cg', unit: 'complex', scene: 2, dur: 9000, voiceAt: 0.3, subCues: [],
      speech: '3DゲームやCG、宇宙船の姿勢計算では、この考え方をさらに立体へ広げたクォータニオンが使われ、滑らかな回転を支えています。',
      enter: function () { cx2Enter(2); },
      tick: function (p, ms) { cx2Tick(2, ms); }
    },
    {
      id: 'cx2-compose', unit: 'complex', scene: 2, dur: 16000, voiceAt: 0.3, subCues: [],
      speech: '回転を二回続けると、角度は足し算になります。かけ算の便利さが、ここにあるんです。',
      enter: function () { cx2Enter(3); },
      tick: function (p, ms) { cx2Tick(3, ms); }
    },
    /* ---- Scene 3：家庭の電気（交流）のズレをひと目で表す ---- */
    {
      id: 'cx3-ac', unit: 'complex', scene: 3, dur: 10000, voiceAt: 0.3, subCues: [],
      speech: 'コンセントに届く交流の電気は、プラスとマイナスを行き来する波です。実は、複素数平面をぐるぐる回る矢印を横から見た影と、まったく同じ動きなんです。',
      enter: function () { cx3Enter(0); },
      tick: function (p, ms) { cx3Tick(0, ms); }
    },
    {
      id: 'cx3-phase', unit: 'complex', scene: 3, dur: 10000, voiceAt: 0.3, subCues: [],
      speech: '回路にコイルやコンデンサが入ると、電圧と電流の波にタイミングのズレが生まれます。複素数を使えば、強さとズレを一本の矢印でまとめて計算できるんです。',
      enter: function () { cx3Enter(1); },
      tick: function (p, ms) { cx3Tick(1, ms); }
    },
    {
      id: 'cx3-series', unit: 'complex', scene: 3, dur: 16000, voiceAt: 0.3, subCues: [],
      speech: 'コイルと抵抗が直列につながると、複素数の足し算でまとめられます。回路の計算が、矢印の計算になるんです。',
      enter: function () { cx3Enter(2); },
      tick: function (p, ms) { cx3Tick(2, ms); }
    },
    {
      id: 'cx3-play', unit: 'complex', scene: 3, dur: 7500, voiceAt: 0.3, subCues: [],
      interactive: true, interactiveKind: 'cxa',
      speech: '虚部のスライダーを動かして、複素数の矢印の傾きと、電気の波のズレが連動する様子を見てみましょう。',
      enter: function () { cx3Enter(3); },
      tick: function (p, ms) { cx3Tick(3, ms); }
    },
    /* ---- Scene 4：たった一行の複素数が生む「無限の模様」 ---- */
    {
      id: 'cx4-mandel', unit: 'complex', scene: 4, dur: 10000, voiceAt: 0.3, subCues: [],
      speech: '複素数を二乗して、決まった定数を足す。この単純な計算を繰り返したとき、点が内側に留まるか、外へ飛び出すかで色分けすると、美しいマンデルブロ集合が現れます。',
      enter: function () { cx4Enter(0); },
      tick: function (p, ms) { cx4Tick(0, ms); }
    },
    {
      id: 'cx4-zoom', unit: 'complex', scene: 4, dur: 16000, voiceAt: 0.3, subCues: [],
      speech: '境界を拡大すると、同じような模様がどこまでも現れます。単純な式から、無限の複雑さが生まれるんです。',
      enter: function () { cx4Enter(1); },
      tick: function (p, ms) { cx4Tick(1, ms); }
    },
    {
      id: 'cx4-play', unit: 'complex', scene: 4, dur: 7500, voiceAt: 0.3, subCues: [],
      interactive: true, interactiveKind: 'cxm',
      speech: '点を左右に動かして、計算の軌跡が内側に収まる場所と、外へ弾け飛ぶ境目を探してみましょう。',
      enter: function () { cx4Enter(2); },
      tick: function (p, ms) { cx4Tick(2, ms); }
    },
    /* ---- Scene 5：飛行機を安定させ、量子コンピュータを動かす ---- */
    {
      id: 'cx5-ctrl', unit: 'complex', scene: 5, dur: 10500, voiceAt: 0.3, subCues: [],
      speech: '飛行機やドローン、ロボットが揺れたとき、すぐ落ち着くか暴走するかは、方程式の複素数の答えで決まります。点が左半分にあれば揺れは静まり、右に出ると危険になるんです。',
      enter: function () { cx5Enter(0); },
      tick: function (p, ms) { cx5Tick(0, ms); }
    },
    {
      id: 'cx5-pole', unit: 'complex', scene: 5, dur: 16000, voiceAt: 0.3, subCues: [],
      speech: '複素数の答えが左に寄るほど、揺れは早く静まります。制御の設計は、この位置を決める仕事なんです。',
      enter: function () { cx5Enter(1); },
      tick: function (p, ms) { cx5Tick(1, ms); }
    },
    {
      id: 'cx5-quantum', unit: 'complex', scene: 5, dur: 10500, voiceAt: 0.3, subCues: [],
      speech: 'さらに最先端の量子コンピュータでは、ゼロと一が重なった状態を複素数で表します。波どうしを強め合ったり打ち消したりして、普通のコンピュータでは解けない計算に挑んでいるんです。',
      enter: function () { cx5Enter(2); },
      tick: function (p, ms) { cx5Tick(2, ms); }
    },
    /* ---- Scene 6：回転と波の共通言語 ---- */
    {
      id: 'cx6-recap', unit: 'complex', scene: 6, dur: 14000, voiceAt: 0.3, subCues: [],
      speech: CX6_SAY_RECAP,
      enter: function () { cx6Enter(0); },
      tick: function (p, ms) { cx6Tick(0, ms); }
    },
    {
      id: 'cx6-kinds-1', unit: 'complex', scene: 6, dur: 16000, voiceAt: 0.3, subCues: [],
      speech: CX6_SAY_K1,
      enter: function () { cx6Enter(1); },
      tick: function (p, ms) { cx6Tick(1, ms); }
    },
    {
      id: 'cx6-kinds-2', unit: 'complex', scene: 6, dur: 13500, voiceAt: 0.3, subCues: [],
      speech: CX6_SAY_K2,
      enter: function () { cx6Enter(2); },
      tick: function (p, ms) { cx6Tick(2, ms); }
    },
    {
      id: 'cx6-many', unit: 'complex', scene: 6, dur: 26500, voiceAt: 0.3, subCues: [],
      speech: CX6_SAY_MANY,
      enter: function () { cx6Enter(3); },
      tick: function (p, ms) { cx6Tick(3, ms); }
    },
    {
      id: 'cx6-close', unit: 'complex', scene: 6, dur: 13500, voiceAt: 0.5, subCues: [],
      speech: '「そんな数はない」と思われがちな虚数が、実は電気も電波も回転も最も美しく表すカギだった。複素数は、見えない波の世界をひらく扉です。',
      enter: function () { cx6Enter(4); },
      tick: function (p, ms) { cx6Tick(4, ms); }
    }
  ];

  /* ================================================================== */
  /* 登録                                                                */
  /* ================================================================== */
  cxInstallReadoutFix();

  registerExternalUnit({
    key: 'complex',
    order: 15,
    title: '複素数 — 回転を「かけ算」にする数',
    short: '複素数',
    sceneTitles: {
      1: '「存在しない数」ではなく「回転の数」',
      2: 'かけ算で図形を回す',
      3: '交流電気のズレをひと目で表す',
      4: '1行の式が生む無限の模様',
      5: '安定を判定し、量子を動かす',
      6: '回転と波の共通言語'
    },
    total: 6,
    endTitle: '数を平面に広げれば、回転と波がかけ算になる',
    endText: '90度回転のiも、図形の回転かけ算も、交流電気のズレも、フラクタルの境界も、制御の安定と量子の世界も。複素数は、平面と波を鮮やかに操る数です。',
    canvasLabel: '紙に描いた手描き風のアニメーション。数直線と90度回転、複素数平面、かけ算で回る三角形、交流のフェーザと波、マンデルブロ集合の軌道、制御の極と減衰波、量子の干渉を6つのシーンで表示します。',
    cardMeta: '全6シーン・約5分',
    cardSvg: '<svg viewBox="0 0 120 72" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M12 40 H108" opacity=".45"/>' +
      '<path d="M60 12 V66" opacity=".45"/>' +
      '<path d="M60 40 A 26 26 0 0 0 86 40" opacity=".18" stroke-width="6"/>' +
      '<path d="M86 40 A 26 26 0 0 0 60 14" stroke="#D94E41"/>' +
      '<path d="M60 14 L 54 22 M 60 14 L 68 21" stroke="#D94E41"/>' +
      '<circle cx="86" cy="40" r="3" fill="#D94E41" stroke="none"/>' +
      '<circle cx="60" cy="40" r="2.6" fill="currentColor" stroke="none"/>' +
      '</svg>',
    steps: STEPS_COMPLEX,
    audioMs: CX_AUDIO,
    prompts: CX_PROMPTS,
    draw: function () {
      if (S.cx1A > 0.01) cx1Draw(S.cx1A);
      if (S.cx2A > 0.01) cx2Draw(S.cx2A);
      if (S.cx3A > 0.01) cx3Draw(S.cx3A);
      if (S.cx4A > 0.01) cx4Draw(S.cx4A);
      if (S.cx5A > 0.01) cx5Draw(S.cx5A);
      if (S.cx6A > 0.01) cx6Draw(S.cx6A);
    },
    resetState: function () { cxResetAll(); },
    resetStep: function (st) { cxResetStep(st); },
    alphas: [
      ['cx1A', 'cx1AT'], ['cx2A', 'cx2AT'], ['cx3A', 'cx3AT'],
      ['cx4A', 'cx4AT'], ['cx5A', 'cx5AT'], ['cx6A', 'cx6AT']
    ]
  });
}());
