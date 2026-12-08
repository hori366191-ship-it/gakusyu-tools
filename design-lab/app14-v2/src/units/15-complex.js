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
    'cx1-neg': 15120, 'cx1-rot90': 9648, 'cx1-plane': 12240, 'cx1-add': 8208,
    'cx2-mul': 13776, 'cx2-play': 7656, 'cx2-cg': 15528, 'cx2-compose': 7200,
    'cx3-ac': 13440, 'cx3-phase': 19416, 'cx3-series': 13512, 'cx3-play': 8472,
    'cx4-mandel': 27768, 'cx4-zoom': 12432, 'cx4-play': 8136,
    'cx5-ctrl': 22440, 'cx5-pole': 16104, 'cx5-quantum': 28728,
    'cx6-recap': 14016, 'cx6-kinds-1': 20136, 'cx6-kinds-2': 13200,
    'cx6-many': 32832, 'cx6-close': 13536
  };

  /* 各ステップの設計尺（tick の進み具合を ms から決めるための定数） */
  var CX1_DUR = [15700, 10200, 12800, 8800];
  var CX2_DUR = [14400, 8300, 7800, 16100];
  var CX3_DUR = [14000, 20000, 9100, 14100];
  var CX4_DUR = [28400, 13000, 8700];
  var CX5_DUR = [23000, 16700, 29300];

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
  function cx3Reset() { S.cx3Step = 0; S.cx3Ms = 0; S.cx3P = 0; S.cxa = 45; }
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
      cxValueStrip(['長さ |z| = \u221A(3\u00B2+2\u00B2) \u2248 3.6 ／ 角度 \u2248 33.7\u00B0'],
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
      cxCaption(b3.narrow ? ['2つの矢印の動きを', '1つの数でまとめて表せる'] : ['2つの矢印の動きを、1つの数でまとめて表せる'],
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

    if (step === 0 || step === 1 || step === 2) {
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
        /* まず1つの頂点の矢印が45°回り、続いて三角形全体が回る */
        var ptRot = easeInOutCubic(cxCue(p, 0.05, 0.44));
        var triRot = easeInOutCubic(cxCue(p, 0.42, 0.88));
        var thPt = 45 * ptRot;
        th = 45 * triRot;
        var rr0 = Math.sqrt(CX_TRI[0][0] * CX_TRI[0][0] + CX_TRI[0][1] * CX_TRI[0][1]) * g.s;
        var ang0 = Math.atan2(CX_TRI[0][1], CX_TRI[0][0]);
        cxArc(g.ox, g.oy, rr0, -ang0, -TAU, C.light, a * 0.22, 1);
        cx2Poly(g, CX_TRI, 0, C.light, a, { dash: [5, 4], seed: 867 });
        /* 基準の1点（元の位置→45°回転）を矢印で分かりやすく見せる */
        var p0x = g.X(CX_TRI[0][0]), p0y = g.Y(CX_TRI[0][1]);
        var pRot = cx2Rot(CX_TRI[0], thPt);
        var prx = g.X(pRot[0]), pry = g.Y(pRot[1]);
        lineWithArrow(g.ox, g.oy, p0x, p0y, C.light, Math.max(1.3, 1.5 * f), a * 0.7);
        lineWithArrow(g.ox, g.oy, prx, pry, C.indigo, Math.max(1.8, 2.2 * f), a * 0.95);
        cxDot(prx, pry, Math.max(2.8, 3.6 * f), C.indigo, a);
        /* 続いて三角形全体が同じ45°だけ回転 */
        if (triRot > 0.01) {
          cx2Poly(g, CX_TRI, th, C.verm, a * clamp(triRot * 3, 0, 1), { fill: true, verm: true, seed: 868 });
        }
        cxArc(g.ox, g.oy, rr0, -ang0, -(ang0 + thPt * DEG), C.verm, a * 0.85, Math.max(1.4, 1.7 * f));
        var midA = -(ang0 + thPt * DEG * 0.5);
        text('+' + thPt.toFixed(0) + '\u00B0',
          g.ox + Math.cos(midA) * rr0 * 1.24, g.oy + Math.sin(midA) * rr0 * 1.24, {
            size: ns, alpha: a * clamp(ptRot * 2.5, 0, 1), color: C.verm, weight: 700, maxWidth: W * 0.3
          });
        cxValueStrip([
          '複素数のかけ算 ＝ 長さはかけ算（×1）、角度は足し算（+45\u00B0）',
          { text: '1つの点が45\u00B0回る → すべての点に掛ければ図形全体が回る', size: as, alpha: 0.9 }
        ], a * cxCue(p, 0.08, 0.35), H * 0.062);
        cxCaption(g.narrow ? ['長さ×1、角度+45\u00B0で', '形そのまま回転']
          : ['長さ×1・角度+45\u00B0の複素数を掛けると、形はそのまま向きだけ45\u00B0回る'], a * 0.92);

      } else if (step === 1) {
        th = ((S.cxr % 360) + 360) % 360;
        var rr1 = Math.sqrt(CX_TRI[0][0] * CX_TRI[0][0] + CX_TRI[0][1] * CX_TRI[0][1]) * g.s;
        var ang1 = Math.atan2(CX_TRI[0][1], CX_TRI[0][0]);
        cxArc(g.ox, g.oy, rr1, -ang1, -TAU, C.light, a * 0.22, 1);
        cx2Poly(g, CX_TRI, 0, C.light, a * 0.9, { dash: [5, 4], seed: 871 });
        cx2Poly(g, CX_TRI, th, C.verm, a, { fill: true, verm: true, seed: 872 });
        cxArc(g.ox, g.oy, rr1, -ang1, -(ang1 + th * DEG), C.verm, a * 0.75, Math.max(1.3, 1.6 * f));
        var mid1 = -(ang1 + th * DEG * 0.5);
        text('+' + th.toFixed(0) + '\u00B0',
          g.ox + Math.cos(mid1) * rr1 * 1.22, g.oy + Math.sin(mid1) * rr1 * 1.22, {
            size: as, alpha: a, color: C.verm, weight: 700, maxWidth: W * 0.28
          });
        var wv = [Math.cos(th * DEG), Math.sin(th * DEG)];
        var wpx = g.X(wv[0] * 1.55), wpy = g.Y(wv[1] * 1.55);
        lineWithArrow(g.ox, g.oy, wpx, wpy, C.indigo, Math.max(1.6, 2.0 * f), a * 0.9);
        text('掛ける数 w', wpx + as * 0.6, wpy - as * 0.7, {
          size: as, align: 'left', color: C.indigo, alpha: a, weight: 700, maxWidth: W * 0.28
        });
        cxValueStrip([
          '掛ける複素数 w ＝ 長さ 1、角度 ' + th.toFixed(0) + '\u00B0（' +
          cxFmt(wv[0], 2) + (wv[1] >= 0 ? ' + ' : ' \u2212 ') + cxFmt(Math.abs(wv[1]), 2) + 'i）',
          { text: '長さは 1 倍のまま、角度だけ +' + th.toFixed(0) + '\u00B0 回転する', size: as, alpha: 0.9 }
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
      text('2D の回転（2つの数）', cx0, cy0 + R0 * 1.55, { size: as, color: C.indigo, alpha: a, weight: 700, maxWidth: W * 0.36 });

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
      text('3D の回転（4つの数）', sx, sy + SR * 1.34, { size: as, color: C.verm, alpha: a * grow, weight: 700, maxWidth: W * 0.36 });
      /* つなぎの矢印 */
      if (grow > 0.02) {
        lineWithArrow(cx0 + R0 * 1.15, cy0, sx - SR * 1.15, cy0, C.light, 1.2, a * grow * 0.8);
      }
      cxValueStrip([
        '2Dの回転（2つの数）→ 3Dの回転（4つの数：クォータニオン）'
      ], a * cxCue(p, 0.30, 0.8), H * 0.075);
      cxCaption(narrow2 ? ['引っかからず滑らかに', '3D の姿勢を回せる']
        : ['普通の角度計算のように引っかからず、ゲームや宇宙機の3D姿勢を滑らかに回せる'], a * 0.92);
    }
  }

  /* ================================================================== */
  /* Scene 3：家庭の電気（交流）のズレをひと目で表す                       */
  /*   「同じ円上で回る2本の矢印（フェーザ）」と「右側の波のズレ」で直感化  */
  /* ================================================================== */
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
  function cx3PhiDeg() { return clamp(Math.round(S.cxa == null ? 45 : S.cxa), -90, 90); }

  function cx3Geo() {
    var narrow = W < 620;
    var rs = sliderReserve();
    var bottom = H - Math.max(rs, 0) - H * 0.09;
    var plane, wave;
    if (narrow) {
      plane = { x: W * 0.06, y: H * 0.25, w: W * 0.42, h: Math.max(H * 0.22, Math.min(H * 0.30, bottom - H * 0.56)) };
      var wy = H * 0.58;
      wave = { x: W * 0.14, y: wy, w: Math.min(W * 0.76, cxRightLimit() - W * 0.14), h: Math.max(H * 0.13, bottom - wy - H * 0.06) };
    } else {
      plane = { x: W * 0.05, y: H * 0.28, w: W * 0.34, h: Math.max(H * 0.36, Math.min(H * 0.48, bottom - H * 0.32)) };
      var wid = Math.min(W * 0.48, cxRightLimit() - W * 0.46);
      wave = { x: W * 0.46, y: H * 0.28, w: wid, h: Math.max(H * 0.36, Math.min(H * 0.48, bottom - H * 0.32)) };
    }
    return { narrow: narrow, plane: plane, wave: wave, bottom: bottom };
  }

  /* 左の円と軸（共通土台） */
  function cx3CircleBase(cx0, cy0, R0, a) {
    cxArc(cx0, cy0, R0, 0, -TAU, C.light, a * 0.30, 1.15);
    inkPts([[cx0 - R0 * 1.22, cy0], [cx0 + R0 * 1.22, cy0]], {
      color: C.ink, width: 1, jitter: 0.14, seed: 921, alpha: a * 0.35
    });
    inkPts([[cx0, cy0 - R0 * 1.22], [cx0, cy0 + R0 * 1.22]], {
      color: C.ink, width: 1, jitter: 0.14, seed: 925, alpha: a * 0.25
    });
    cxDot(cx0, cy0, Math.max(1.8, 2.2 * cxF()), C.ink, a * 0.75);
  }

  function cx3Draw(a) {
    if (a <= 0.01) return;
    var step = S.cx3Step | 0;
    var p = S.cx3P || 0;
    var f = cxF();
    var as = cxAxisSize();
    var ns = cxNumSize();
    var g = cx3Geo();
    var b0 = g.plane, wv0 = g.wave;
    var cx0 = b0.x + b0.w * 0.5, cy0 = b0.y + b0.h * 0.5;
    var A = Math.min(b0.w * 0.36, b0.h * 0.38, Math.max(10, wv0.h * 0.36));
    var R0 = A;
    var mid = g.narrow ? (wv0.y + wv0.h * 0.5) : cy0;
    var x0 = wv0.x, x1 = wv0.x + wv0.w;
    var i, u, N = 120;

    if (step === 0) {
      /* cx3-ac：1本の回る矢印（電圧・藍）の横の影が交流の波になる */
      var ang = TAU * cxCue(p, 0.02, 0.92);
      cx3CircleBase(cx0, cy0, R0, a);
      var dpx = cx0 + Math.cos(-ang) * R0, dpy = cy0 + Math.sin(-ang) * R0;
      lineWithArrow(cx0, cy0, dpx, dpy, C.indigo, Math.max(1.8, 2.2 * f), a);
      text('回る矢印（電圧）', cx0, cy0 + R0 * 1.42, {
        size: as, color: C.indigo, alpha: a, weight: 700, maxWidth: W * 0.34
      });

      if (wv0.h >= 8) {
        inkPts([[x0, mid], [x1, mid]], {
          color: C.ink, width: 1.05, jitter: 0.15, seed: 922, alpha: a * 0.45
        });
        var pts = [];
        for (i = 0; i <= N; i++) {
          u = i / N;
          if (u > ang / TAU) break;
          pts.push([lerp(x0, x1, u), mid - A * Math.sin(TAU * u)]);
        }
        inkPts(pts, { color: C.indigo, width: Math.max(1.8, 2.2 * f), jitter: 0.18, seed: 923, alpha: a });
        if (!g.narrow && ang > 0.02) {
          inkPts([[dpx, dpy], [lerp(x0, x1, ang / TAU), mid - A * Math.sin(ang)]], {
            color: C.indigo, width: 1, jitter: 0.1, seed: 924, alpha: a * 0.5, dash: [4, 4]
          });
        }
        if (ang > 0.02) {
          cxDot(lerp(x0, x1, ang / TAU), mid - A * Math.sin(ang), Math.max(2.6, 3.2 * f), C.indigo, a);
        }
        text('時間', x1, mid + as * 2.0, { size: as, align: 'right', color: C.light, alpha: a });
      }
      cxValueStrip(['交流は、複素数平面を回る矢印を横から見た影'], a * cxCue(p, 0.2, 0.7), H * 0.072);
      cxCaption(g.narrow ? ['プラスとマイナスを', '行き来する波']
        : ['プラスとマイナスを行き来する波 ＝ 回転する矢印の影'], a * 0.92);

    } else if (step === 1 || step === 2) {
      /* cx3-phase / cx3-play：同じ円上で角度 φ ズレて回る2本の矢印（電圧＝藍・電流＝朱）と2本の波 */
      var isPlay = (step === 2);
      var phiDeg = isPlay ? cx3PhiDeg() : 45;
      var phiRad = phiDeg * DEG;
      /* アニメでは2本が一緒に1周回り、体験では見やすい基準角(55°)で角度ズレと波のズレを連動比較 */
      var angV = isPlay ? (55 * DEG) : (TAU * cxCue(p, 0.04, 0.92));
      var angI = angV - phiRad;
      var rI = R0 * 0.78;
      var vx = cx0 + Math.cos(-angV) * R0, vy = cy0 + Math.sin(-angV) * R0;
      var ix = cx0 + Math.cos(-angI) * rI, iy = cy0 + Math.sin(-angI) * rI;

      cx3CircleBase(cx0, cy0, R0, a);
      cxArc(cx0, cy0, rI, 0, -TAU, C.verm, a * 0.16, 1);
      /* 角度のズレ φ を2本の矢印の間の弧で強調 */
      if (Math.abs(phiDeg) >= 3) {
        var arcR = R0 * 0.42;
        cxArc(cx0, cy0, arcR, -angV, -angI, C.verm, a * 0.92, Math.max(1.5, 1.9 * f));
        if (!g.narrow) {
          var midAng = -(angV + angI) * 0.5;
          text('ズレ ' + (phiDeg > 0 ? '+' : '') + phiDeg + '\u00B0',
            cx0 + Math.cos(midAng) * arcR * 1.55, cy0 + Math.sin(midAng) * arcR * 1.55, {
              size: as, color: C.verm, alpha: a, weight: 700, maxWidth: W * 0.28
            });
        }
      }
      /* 電圧の矢印（藍）と電流の矢印（朱） */
      lineWithArrow(cx0, cy0, vx, vy, C.indigo, Math.max(1.9, 2.3 * f), a);
      lineWithArrow(cx0, cy0, ix, iy, C.verm, Math.max(1.9, 2.3 * f), a);
      cxDot(vx, vy, Math.max(2.6, 3.2 * f), C.indigo, a);
      cxDot(ix, iy, Math.max(2.6, 3.2 * f), C.verm, a);
      text('電圧', vx + Math.cos(-angV) * as * 1.3, vy + Math.sin(-angV) * as * 1.3, {
        size: as, color: C.indigo, alpha: a, weight: 700, maxWidth: W * 0.2
      });
      text('電流', ix + Math.cos(-angI) * as * 1.4, iy + Math.sin(-angI) * as * 1.4, {
        size: as, color: C.verm, alpha: a, weight: 700, maxWidth: W * 0.2
      });
      if (!g.narrow) {
        text('一緒に回る2本の矢印', cx0, cy0 + R0 * 1.44, {
          size: as, color: C.light, alpha: a * 0.92, maxWidth: W * 0.38
        });
      }

      /* 右：2本の波（電圧＝藍、電流＝朱）をリアルタイム連動描画 */
      if (wv0.h >= 8) {
        inkPts([[x0, mid], [x1, mid]], {
          color: C.ink, width: 1.05, jitter: 0.14, seed: 901, alpha: a * 0.45
        });
        inkPts([[x0, mid + A * 1.1], [x0, mid - A * 1.1]], {
          color: C.ink, width: 1.05, jitter: 0.14, seed: 902, alpha: a * 0.35
        });
        var maxU = isPlay ? 1.0 : clamp(angV / TAU, 0.02, 1.0);
        var ptsV = [], ptsI = [];
        var lim = Math.max(2, Math.round(N * maxU));
        for (i = 0; i <= lim; i++) {
          u = maxU * i / lim;
          ptsV.push([lerp(x0, x1, u), mid - A * Math.sin(TAU * u)]);
          ptsI.push([lerp(x0, x1, u), mid - rI * Math.sin(TAU * u - phiRad)]);
        }
        inkPts(ptsV, { color: C.indigo, width: Math.max(1.8, 2.2 * f), jitter: 0.16, seed: 903, alpha: a });
        inkPts(ptsI, { color: C.verm, width: Math.max(1.8, 2.2 * f), jitter: 0.16, seed: 904, alpha: a });

        /* 左の2本の矢印先端と右の2本の波の現在位置を水平破線で結ぶ */
        var curU = clamp(angV / TAU, 0, 1);
        var curX = lerp(x0, x1, curU);
        var curVy = mid - A * Math.sin(angV);
        var curIy = mid - rI * Math.sin(angI);
        if (!g.narrow) {
          inkPts([[vx, vy], [curX, curVy]], {
            color: C.indigo, width: 1, jitter: 0.08, seed: 905, alpha: a * 0.45, dash: [4, 4]
          });
          inkPts([[ix, iy], [curX, curIy]], {
            color: C.verm, width: 1, jitter: 0.08, seed: 906, alpha: a * 0.45, dash: [4, 4]
          });
        }
        cxDot(curX, curVy, Math.max(2.6, 3.2 * f), C.indigo, a);
        cxDot(curX, curIy, Math.max(2.6, 3.2 * f), C.verm, a);

        /* 山のズレを分かりやすく破線で示す（波が十分描かれたら） */
        if (maxU >= 0.65 && Math.abs(phiDeg) >= 5) {
          var peakVu = 0.25;
          var peakIu = ((0.25 + phiDeg / 360) % 1 + 1) % 1;
          var pvx = lerp(x0, x1, peakVu), pix = lerp(x0, x1, peakIu);
          inkPts([[pvx, mid - A * 1.06], [pvx, mid]], {
            color: C.indigo, width: 1, jitter: 0.08, seed: 907, alpha: a * 0.45, dash: [3, 4]
          });
          inkPts([[pix, mid - rI * 1.06], [pix, mid]], {
            color: C.verm, width: 1, jitter: 0.08, seed: 908, alpha: a * 0.5, dash: [3, 4]
          });
          if (Math.abs(pix - pvx) > 10 && Math.abs(pix - pvx) < wv0.w * 0.45) {
            lineWithArrow(pvx, mid - A * 1.14, pix, mid - A * 1.14, C.verm, 1.3, a * 0.85);
            text('波のズレ', (pvx + pix) / 2, mid - A * 1.34, {
              size: as, color: C.verm, alpha: a * 0.95, weight: 700, maxWidth: W * 0.25
            });
          }
        }
        text('電圧の波', x1, mid - A * 1.12, { size: as, align: 'right', color: C.indigo, alpha: a, weight: 700 });
        text('電流の波', x1, mid + A * 1.16, { size: as, align: 'right', color: C.verm, alpha: a, weight: 700 });
      }

      var stat = Math.abs(phiDeg) < 4 ? '角度のズレ 0° → 電圧と電流の波がぴったりそろう！'
        : (phiDeg > 0 ? '角度のズレ +' + phiDeg + '° → 電流の波が少し遅れてついてくる'
          : '角度のズレ ' + phiDeg + '° → 電流の波が少し先へ進む');
      cxValueStrip([
        isPlay ? ('波のズレ角 ' + (phiDeg > 0 ? '+' : '') + phiDeg + '\u00B0（2本の矢印の角度のズレ）')
          : '電圧（藍）と電流（朱）が、角度 45\u00B0 ズレたまま一緒に回る',
        { text: stat, size: as, color: Math.abs(phiDeg) < 4 ? C.indigo : C.verm }
      ], a, H * 0.062);
      if (!isPlay) {
        cxCaption(g.narrow ? ['矢印の角度のズレ ＝', '波のタイミングのズレ']
          : ['2本の矢印の「角度のズレ」が、そのまま波のタイミングのズレになる'], a * 0.92);
      }

    } else {
      /* cx3-series：2つの回る矢印 z₁, z₂ を足すと、合体した波（大きさもズレも一発！） */
      var addP = easeInOutCubic(cxCue(p, 0.05, 0.36));
      var rotP = cxCue(p, 0.34, 0.94);
      var rotAng = TAU * rotP;
      /* 2つの波の矢印（基準角 0° と +65°） */
      var l1 = 0.56 * R0, l2 = 0.48 * R0;
      var a1 = rotAng, a2 = rotAng + 65 * DEG;
      var z1x = Math.cos(-a1) * l1, z1y = Math.sin(-a1) * l1;
      var z2x = Math.cos(-a2) * l2, z2y = Math.sin(-a2) * l2;
      var zx = z1x + z2x, zy = z1y + z2y;
      var zLen = Math.hypot(zx, zy);
      var zAng0 = Math.atan2(-zy, zx); /* 数学角 */

      cx3CircleBase(cx0, cy0, R0, a);
      /* 矢印1（藍）と矢印2（墨） */
      lineWithArrow(cx0, cy0, cx0 + z1x, cy0 + z1y, C.indigo, Math.max(1.7, 2.0 * f), a * 0.9);
      lineWithArrow(cx0, cy0, cx0 + z2x, cy0 + z2y, C.light, Math.max(1.7, 2.0 * f), a * 0.9);
      /* 平行四辺形の破線と合体矢印 z₁+z₂（朱） */
      if (addP > 0.02) {
        inkPts([[cx0 + z1x, cy0 + z1y], [cx0 + z1x + z2x * addP, cy0 + z1y + z2y * addP]], {
          color: C.light, width: 1.1, jitter: 0.1, seed: 931, alpha: a * addP * 0.75, dash: [4, 4]
        });
        inkPts([[cx0 + z2x, cy0 + z2y], [cx0 + z2x + z1x * addP, cy0 + z2y + z1y * addP]], {
          color: C.indigo, width: 1.1, jitter: 0.1, seed: 932, alpha: a * addP * 0.55, dash: [4, 4]
        });
        lineWithArrow(cx0, cy0, cx0 + zx * addP, cy0 + zy * addP, C.verm, Math.max(2.2, 2.7 * f), a * addP);
        cxDot(cx0 + zx * addP, cy0 + zy * addP, Math.max(2.8, 3.6 * f), C.verm, a * addP);
      }
      text('波1 (z\u2081)', cx0 + z1x * 1.18, cy0 + z1y * 1.18, {
        size: as, color: C.indigo, alpha: a, weight: 700, maxWidth: W * 0.24
      });
      text('波2 (z\u2082)', cx0 + z2x * 1.24, cy0 + z2y * 1.24, {
        size: as, color: C.light, alpha: a, weight: 700, maxWidth: W * 0.24
      });
      if (addP > 0.65) {
        text('合体 z\u2081+z\u2082', cx0 + zx * 1.12, cy0 + zy * 1.12 - as * 0.6, {
          size: as, color: C.verm, alpha: a * clamp((addP - 0.65) / 0.35, 0, 1), weight: 700, maxWidth: W * 0.28
        });
      }

      /* 右：波1（薄藍・点線）＋波2（薄墨・点線）＝合体した波（朱・太い実線） */
      if (wv0.h >= 8) {
        inkPts([[x0, mid], [x1, mid]], {
          color: C.ink, width: 1.05, jitter: 0.14, seed: 933, alpha: a * 0.45
        });
        var maxU2 = Math.max(0.02, rotP);
        var lim2 = Math.max(2, Math.round(N * maxU2));
        var w1 = [], w2 = [], wSum = [];
        for (i = 0; i <= lim2; i++) {
          u = maxU2 * i / lim2;
          var s1 = l1 * Math.sin(TAU * u);
          var s2 = l2 * Math.sin(TAU * u + 65 * DEG);
          w1.push([lerp(x0, x1, u), mid - s1]);
          w2.push([lerp(x0, x1, u), mid - s2]);
          wSum.push([lerp(x0, x1, u), mid - (s1 + s2)]);
        }
        inkPts(w1, { color: C.indigo, width: 1.2, jitter: 0.12, seed: 934, alpha: a * 0.65, dash: [4, 4] });
        inkPts(w2, { color: C.light, width: 1.2, jitter: 0.12, seed: 935, alpha: a * 0.65, dash: [4, 4] });
        if (rotP > 0.01) {
          inkPts(wSum, { color: C.verm, width: Math.max(2.0, 2.5 * f), jitter: 0.16, seed: 936, alpha: a });
          var curX2 = lerp(x0, x1, maxU2);
          var curY2 = mid - (l1 * Math.sin(rotAng) + l2 * Math.sin(rotAng + 65 * DEG));
          if (!g.narrow) {
            inkPts([[cx0 + zx, cy0 + zy], [curX2, curY2]], {
              color: C.verm, width: 1, jitter: 0.08, seed: 937, alpha: a * 0.45, dash: [4, 4]
            });
          }
          cxDot(curX2, curY2, Math.max(2.8, 3.5 * f), C.verm, a);
        }
        text('合体した波（z\u2081+z\u2082）', x1, mid - A * 1.12, {
          size: as, align: 'right', color: C.verm, alpha: a, weight: 700, maxWidth: W * 0.36
        });
        text('波1・波2（点線）', x1, mid + A * 1.15, {
          size: as, align: 'right', color: C.light, alpha: a * 0.9, maxWidth: W * 0.36
        });
      }
      if (zLen < 0 && zAng0 < 0) { /* 未使用よけ */ }
      cxValueStrip([
        '2つの波の重ね合わせ ＝ 複素数の矢印をそのまま足すだけ（z\u2081 + z\u2082）',
        { text: '合体した波の大きさもタイミングのズレも、矢印1本で一発！', size: as, color: C.verm }
      ], a, H * 0.062);
      cxCaption(g.narrow ? ['矢印の足し算だけで、', '波の合体が求まる']
        : ['複雑な波の足し算も、複素数の矢印を足すだけで一発で求まる'], a * 0.92);
    }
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
  /* マンデルブロ集合の濃淡グリッド（発散回数に応じた4段階の濃淡をキャッシュ） */
  var cx4Cache = {}, cx4CacheN = 0;
  function cx4Inside(re0, im0, halfW, halfH, cols, rows, iterMax) {
    var iter = iterMax || 40;
    var key = [re0.toFixed(5), im0.toFixed(5), halfW.toFixed(5), halfH.toFixed(5), cols, rows, iter].join('|');
    var hit = cx4Cache[key];
    if (hit) return hit;
    /* 4段階バケツ: 0=淡藍(早発散), 1=中藍, 2=濃藍(境界ギリギリ), 3=墨藍(集合の内側) */
    var buckets = [[], [], [], []], i, j;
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
        if (n >= iter) buckets[3].push([cr, ci]);
        else if (n >= iter * 0.42) buckets[2].push([cr, ci]);
        else if (n >= iter * 0.18) buckets[1].push([cr, ci]);
        else if (n >= 5) buckets[0].push([cr, ci]);
      }
    }
    if (cx4CacheN > 14) { cx4Cache = {}; cx4CacheN = 0; }
    cx4Cache[key] = buckets;
    cx4CacheN++;
    return buckets;
  }
  function cx4DrawMandel(P, a, re0, im0, halfW, halfH, cols, rows, iterMax) {
    var buckets = cx4Inside(re0, im0, halfW, halfH, cols, rows, iterMax);
    var sz = Math.max(1.2, Math.min(P.s * (2 * halfW / cols) * 1.12, 4.2));
    var styles = [
      { col: '#2B5B84', al: 0.14 },
      { col: '#2B5B84', al: 0.34 },
      { col: '#1D4466', al: 0.62 },
      { col: '#222630', al: 0.86 }
    ];
    ctx.save();
    for (var b = 0; b < 4; b++) {
      var list = buckets[b];
      if (!list.length) continue;
      ctx.globalAlpha = a * styles[b].al;
      ctx.fillStyle = styles[b].col;
      for (var i = 0; i < list.length; i++) {
        ctx.fillRect(P.X(list[i][0]) - sz * 0.5, P.Y(list[i][1]) - sz * 0.5, sz, sz);
      }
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
      /* 左：半径2の境界円がはっきり見える視野 */
      var wcx = -0.30, wcy = 0.10, half = 2.25;
      var yspan = 2 * half * (mn.h / mn.w);
      var P = cxBox(wcx - half, wcx + half, wcy - yspan / 2, wcy + yspan / 2,
        mn.x, mn.y, mn.w, mn.h);
      var vis = cx4Vis(P, mn);
      cx4DrawMandel(P, a, vis.re0, vis.im0, vis.hw, vis.hh,
        Math.max(44, Math.round(mn.w / 3.8)), Math.max(30, Math.round(mn.h / 3.8)), 44);
      cxDrawPlaneFrame(P, a, mn);

      /* 半径2の点線円（「この円の外へ出たら発散！」） */
      ctx.save();
      ctx.beginPath();
      ctx.rect(mn.x, mn.y, mn.w, mn.h);
      ctx.clip();
      var r2px = 2.0 * P.s;
      var circPts = [], ci2;
      for (ci2 = 0; ci2 <= 84; ci2++) {
        var ca = TAU * ci2 / 84;
        circPts.push([P.X(0) + Math.cos(ca) * r2px, P.Y(0) + Math.sin(ca) * r2px]);
      }
      inkPts(circPts, {
        color: C.verm, width: Math.max(1.3, 1.6 * f), jitter: 0.14, seed: 940,
        alpha: a * 0.72, dash: [6, 5]
      });
      var orb = cx4Orbit(cr, ci, 14);
      var escaped = false, k;
      for (k = 1; k < orb.length; k++) {
        if (orb[k][0] * orb[k][0] + orb[k][1] * orb[k][1] > 4) { escaped = true; break; }
      }
      /* step === 0 は最初の数秒で 0→1→2→3歩目をゆっくり見せてから残りを繋ぐ */
      var lim;
      if (step === 2) {
        lim = orb.length - 1;
      } else {
        if (p < 0.14) lim = 0;
        else if (p < 0.28) lim = 1;
        else if (p < 0.42) lim = 2;
        else if (p < 0.56) lim = 3;
        else lim = Math.min(orb.length - 1, 3 + Math.round((orb.length - 4) * cxCue(p, 0.56, 0.90)));
      }
      lim = clamp(lim, 0, orb.length - 1);
      var pts = [], i;
      if (lim >= 1) {
        for (i = 0; i <= lim; i++) pts.push([P.X(orb[i][0]), P.Y(orb[i][1])]);
        inkPts(pts, {
          color: escaped ? C.verm : '#F59E0B', width: Math.max(1.8, 2.2 * f), jitter: 0.14,
          seed: 941, alpha: a * 0.95
        });
      }
      /* 暗い集合内部でもくっきり読める白縁取りラベル描画ヘルパー */
      function haloText(str, hx, hy, col, align) {
        ctx.save();
        ctx.globalAlpha = a * 0.96;
        ctx.font = '700 ' + Math.round(as) + 'px ' + FONT;
        ctx.textAlign = align || 'left';
        ctx.textBaseline = 'middle';
        ctx.lineJoin = 'round';
        ctx.lineWidth = 4;
        ctx.strokeStyle = 'rgba(247, 244, 236, 0.94)';
        ctx.strokeText(str, hx, hy);
        ctx.fillStyle = col;
        ctx.fillText(str, hx, hy);
        ctx.restore();
      }
      for (i = 0; i <= lim; i++) {
        var ox2 = P.X(orb[i][0]), oy2 = P.Y(orb[i][1]);
        cxDot(ox2, oy2, i === 0 ? 3.0 : Math.max(2.6, 3.2 * f),
          i === lim ? C.verm : (i === 0 ? C.ink : '#F59E0B'), a);
        /* 前半（lim <= 4）では 0〜3歩目の番号を、後半は開始点 0 のみをくっきり表示 */
        if ((lim <= 4 && i <= 3 && (step === 0 || i <= 1)) || i === 0) {
          haloText(i === 0 ? '0' : (i + '歩'),
            ox2 + (i === 0 ? as * 0.6 : -as * 0.6),
            oy2 + (i === 0 ? as * 0.2 : -as * 1.15),
            i === lim ? C.verm : C.ink,
            i === 0 ? 'left' : 'right');
        }
      }
      ctx.restore();

      cxDot(P.X(cr), P.Y(ci), Math.max(3.4, 4.2 * f), C.verm, a);
      haloText('選んだ点 c', P.X(cr) + as * 0.7, P.Y(ci) - as * 1.25, C.verm, 'left');
      text('選んだ1点 c のテスト（軌跡）', mn.x + as * 0.4, mn.y - as * 0.85,
        { size: as, align: 'left', color: C.verm, alpha: a * 0.95, weight: 700, maxWidth: mn.w });

      /* 右：集合の全体（全点 c をテストして塗り分けた地図） */
      if (g.thumb) {
        var th = g.thumb;
        var PT = cxBox(-2.2, 0.9, -1.35, 1.35, th.x, th.y, th.w, th.h);
        cx4DrawMandel(PT, a * 1.1, -0.65, 0, 1.55, 1.35, 58, 46, 52);
        cxDrawPlaneFrame(PT, a * 0.9, th);
        cxDot(PT.X(cr), PT.Y(ci), Math.max(2.8, 3.4 * f), C.verm, a);
        text('全点 c をテストして塗り分けた地図', th.x + th.w / 2, th.y - as * 1.45,
          { size: as, color: C.indigo, alpha: a * 0.95, weight: 700, maxWidth: th.w * 1.25 });
        text('マンデルブロ集合', th.x + th.w / 2, th.y + th.h + as * 1.5,
          { size: as, alpha: a * 0.92, weight: 700, maxWidth: th.w * 1.4 });
      }
      var stepTag = (step === 0) ? ('（いま ' + lim + '歩目）') : '';
      var lines = [
        'ルール：前の点を2乗して c を足す' + stepTag + ' ／ c = ' + cxFmt(cr, 2) + ' + 0.30i',
        { text: escaped ? '半径2の円の外へ飛び出した → 外へ発散！' : 'ずっと半径2の円の中に留まる → 集合の内側',
          size: ns, color: escaped ? C.verm : C.indigo }
      ];
      cxValueStrip(lines, a, H * 0.062);
      if (step === 2) {
        text('左右にドラッグ（または ← → キー）で点 c を動かそう', W * 0.5, H * (g.narrow ? 0.955 : 0.905), {
          size: as, alpha: a * 0.9, maxWidth: W * 0.94
        });
      } else if (!g.narrow) {
        cxCaption(['0から始めて「2乗して c を足す」を繰り返すだけで、美しい模様が生まれる'], a * 0.92);
      }

    } else {
      /* cx4-zoom：同じ模様が、拡大しても現れ続ける（高解像度＋濃淡付き4段パネル） */
      var zseeds = [
        { cx: -0.5, cy: 0, zf: 1 },
        { cx: -0.745, cy: 0.115, zf: 8 },
        { cx: -0.7436, cy: 0.1318, zf: 36 },
        { cx: -1.749, cy: 0.0, zf: 42 }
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
          Math.max(48, Math.round(pbox.w / 2.2)), Math.max(36, Math.round(pbox.h / 2.2)), 76);
        ctx.save();
        ctx.globalAlpha = a * pv * 0.35;
        ctx.strokeStyle = C.ink;
        ctx.lineWidth = 1;
        ctx.strokeRect(pbox.x, pbox.y, pbox.w, pbox.h);
        ctx.restore();
        text('\u00D7' + zf + '倍', pbox.x + as * 0.4, pbox.y - as * 0.75, {
          size: as, align: 'left', color: pi === 3 ? C.verm : C.ink, alpha: a * pv,
          weight: 700, maxWidth: pbox.w
        });
      }
      cxValueStrip(['境界を拡大すると、同じような美しい模様がどこまでも現れる'], a * cxCue(p, 0.25, 0.8), H * 0.065);
      cxCaption(g.narrow ? ['1行の計算から、', '無限の複雑さ']
        : ['たった1行の計算から、無限の複雑さが生まれる'], a * 0.92);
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
  /* 安全な単位円（長さ < 1：内側＝安全・縮む／長さ > 1：外側＝危険・暴走） */
  function cx5UnitDisk(P, a) {
    var r1 = P.s * 1.0;
    var as = cxAxisSize();
    /* 外側の薄い朱（危険圏） */
    ctx.save();
    ctx.globalAlpha = a * 0.05;
    ctx.fillStyle = C.verm;
    ctx.fillRect(P.X(P.xmin), P.Y(P.ymax), P.X(P.xmax) - P.X(P.xmin), P.Y(P.ymin) - P.Y(P.ymax));
    /* 内側の薄い藍（安全圏：半径1の円） */
    ctx.globalAlpha = a * 0.14;
    ctx.fillStyle = C.indigo;
    ctx.beginPath();
    ctx.arc(P.X(0), P.Y(0), r1, 0, TAU);
    ctx.fill();
    ctx.restore();
    cxArc(P.X(0), P.Y(0), r1, 0, TAU, C.indigo, a * 0.78, Math.max(1.4, 1.7 * cxF()));
    text('安全な円（長さ 1）', P.X(0), P.Y(-1.0) + as * 1.55, {
      size: as, color: C.indigo, alpha: a * 0.95, weight: 700, maxWidth: W * 0.34
    });
    text('外側：危険（暴走）', P.X(P.xmax) - as * 0.3, P.Y(P.ymax) + as * 1.35, {
      size: as, align: 'right', color: C.verm, alpha: a * 0.9, weight: 700, maxWidth: W * 0.32
    });
  }

  /* 離散かけ算の揺れ波形：r^n cos(n * deg) を右パネルに描く */
  function cx5StepWave(g, a, rVal, degStep, color, frac, opt) {
    opt = opt || {};
    var wv = g.wave, i, u, pts = [];
    if (wv.h < 8) return;
    var mid = wv.y + wv.h * 0.5;
    var amp = Math.min(wv.h * 0.34, H * 0.095);
    var x0 = wv.x, x1 = wv.x + wv.w;
    var steps = 12;
    var norm = rVal > 1 ? Math.pow(rVal, steps * 0.72) : 1.0;
    if (opt.axis !== false) {
      inkPts([[x0, mid], [x1, mid]], {
        color: C.ink, width: 1.05, jitter: 0.14, seed: 961, alpha: a * 0.42
      });
    }
    var N = 120, lim = Math.max(2, Math.round(N * clamp(frac, 0, 1)));
    for (i = 0; i <= lim; i++) {
      u = clamp(frac, 0, 1) * i / lim;
      var n = u * steps;
      var val = Math.pow(rVal, n) / norm * Math.cos(n * degStep * DEG);
      pts.push([lerp(x0, x1, u), mid - amp * clamp(val, -1.25, 1.25)]);
    }
    inkPts(pts, {
      color: color, width: Math.max(1.7, 2.1 * cxF()), jitter: 0.16, seed: opt.seed || 962, alpha: a
    });
    /* 各歩の点（0, 1, 2...）を打って「1歩ごとに掛ける」様子を直感化 */
    if (opt.dots) {
      for (i = 0; i <= steps; i++) {
        u = i / steps;
        if (u > clamp(frac, 0, 1) + 0.001) break;
        var val2 = Math.pow(rVal, i) / norm * Math.cos(i * degStep * DEG);
        cxDot(lerp(x0, x1, u), mid - amp * clamp(val2, -1.25, 1.25), Math.max(2.2, 2.8 * cxF()), color, a);
      }
    }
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
      /* cx5-ctrl：単位円の内側(r=0.82：縮む安全) → 外側(r=1.16：広がる危険) */
      var b = g.plane;
      var P = cxBox(-1.65, 1.65, -1.55, 1.55, b.x, b.y, b.w, b.h);
      cx5UnitDisk(P, a);
      cxAxes(P, a, { seed: 971, xLabel: '実', yLabel: '虚' });

      var isSafe = (p < 0.72);
      var subP = isSafe ? cxCue(p, 0.03, 0.68) : cxCue(p, 0.74, 0.98);
      var rVal = isSafe ? 0.82 : 1.16;
      var degStep = 45;
      var col = isSafe ? C.indigo : C.verm;

      /* 1歩ごとに掛ける複素数 w の点 */
      var wx = rVal * Math.cos(degStep * DEG), wy = rVal * Math.sin(degStep * DEG);
      lineWithArrow(P.X(0), P.Y(0), P.X(wx), P.Y(wy), col, Math.max(1.8, 2.2 * f), a);
      cxDot(P.X(wx), P.Y(wy), Math.max(3.2, 4.0 * f), col, a);
      text('長さ ' + cxFmt(rVal, 2), P.X(wx) + as * 0.6, P.Y(wy) - as * 1.1, {
        size: as, align: 'left', color: col, alpha: a, weight: 700, maxWidth: b.w * 0.55
      });

      /* 1から始めて w を掛け続けた渦の軌跡（内向きに縮む vs 外向きに広がる） */
      var nMax = isSafe ? 10 : 7;
      var nShow = Math.max(1, Math.round(nMax * subP));
      var spiral = [];
      for (var k = 0; k <= nShow; k++) {
        var rk = Math.pow(rVal, k);
        var ak = k * degStep * DEG;
        spiral.push([P.X(rk * Math.cos(ak)), P.Y(rk * Math.sin(ak))]);
      }
      ctx.save();
      ctx.beginPath();
      ctx.rect(b.x, b.y, b.w, b.h);
      ctx.clip();
      inkPts(spiral, { color: col, width: Math.max(1.4, 1.7 * f), jitter: 0.12, seed: 972, alpha: a * 0.88 });
      for (k = 0; k <= nShow; k++) {
        cxDot(spiral[k][0], spiral[k][1], k === nShow ? 3.4 : 2.2, col, a * 0.9);
      }
      ctx.restore();

      /* 左と右の間に「1歩ごとの揺れ＝複素数を1回掛ける」のガイドを添える */
      if (!g.narrow) {
        var brY = g.wave.y + g.wave.h * 0.5;
        lineWithArrow(g.plane.x + g.plane.w + W * 0.004, brY, g.wave.x - W * 0.006, brY,
          C.light, Math.max(1.3, 1.6 * f), a * 0.85);
        text('1歩ごとの揺れ＝複素数を1回掛ける', (g.plane.x + g.plane.w + g.wave.x) * 0.5,
          g.wave.y - as * 1.6, {
            size: as, color: C.ink, alpha: a * 0.92, weight: 700, maxWidth: W * 0.44
          });
      } else {
        text('1歩ごとの揺れ＝複素数を1回掛ける', W * 0.5, g.wave.y - as * 1.0, {
          size: as, color: C.ink, alpha: a * 0.92, weight: 700, maxWidth: W * 0.90
        });
      }

      /* 右：揺れの時間変化（縮んで静まる vs 広がって暴走） */
      cx5StepWave(g, a, rVal, degStep, col, subP, { dots: true, seed: 973 });
      if (g.wave.h >= 8) {
        text(isSafe ? '揺れがどんどん縮んで静まる！' : '揺れがどんどん広がって暴走！',
          g.wave.x + g.wave.w * 0.5, g.wave.y + as * 1.2, {
            size: ns, color: col, alpha: a, weight: 700, maxWidth: g.wave.w
          });
      }
      cxValueStrip([
        '1歩ごとに掛ける複素数の長さ r = ' + cxFmt(rVal, 2) + (isSafe ? '（1より小さい）' : '（1より大きい）'),
        { text: isSafe ? '円の内側：掛けるたびに縮む → 揺れは静まる（安全）'
          : '円の外側：掛けるたびに広がる → 揺れが暴走する（危険）', size: ns, color: col }
      ], a, H * 0.058);
      cxCaption(g.narrow ? ['長さ 1 未満なら縮んで安全', '1 を超えると暴走']
        : ['長さが 1 より小さければ縮んで静まり、1 より大きいと暴走する'], a * 0.92);

    } else if (step === 1) {
      /* cx5-pole：安全な円の内側での位置による違い（長さが小さいほど早く静まる） */
      var b1 = g.plane;
      var P1 = cxBox(-1.45, 1.45, -1.40, 1.40, b1.x, b1.y, b1.w, b1.h);
      cx5UnitDisk(P1, a);
      cxAxes(P1, a, { seed: 981, xLabel: '実', yLabel: '虚' });
      var items = [
        { r: 0.88, deg: 42, col: C.verm, label: '0.88（ゆっくり）' },
        { r: 0.72, deg: 52, col: C.indigo, label: '0.72（ちょうどよい）' },
        { r: 0.50, deg: 62, col: C.ink, label: '0.50（すぐ静まる）' }
      ];
      var i, rv;
      for (i = 0; i < 3; i++) {
        rv = cxCue(p, 0.05 + i * 0.16, 0.30 + i * 0.16);
        if (rv <= 0.01) continue;
        var it = items[i];
        var px1 = P1.X(it.r * Math.cos(it.deg * DEG));
        var py1 = P1.Y(it.r * Math.sin(it.deg * DEG));
        lineWithArrow(P1.X(0), P1.Y(0), px1, py1, it.col, Math.max(1.4, 1.7 * f), a * rv * 0.85);
        cxDot(px1, py1, Math.max(3.0, 3.6 * f), it.col, a * rv);
        text('r=' + cxFmt(it.r, 2), px1 + as * 0.5, py1 - as * 0.8, {
          size: as, align: 'left', color: it.col, alpha: a * rv, weight: 700, maxWidth: b1.w * 0.48
        });
      }
      /* 右：3本の減衰波を重ねて比較 */
      var wv = g.wave;
      if (wv.h >= 8) {
        for (i = 0; i < 3; i++) {
          rv = cxCue(p, 0.10 + i * 0.18, 0.56 + i * 0.18);
          if (rv <= 0.01) continue;
          cx5StepWave(g, a * rv, items[i].r, items[i].deg, items[i].col, rv, {
            axis: i === 0, seed: 983 + i
          });
        }
        text('長さが小さいほど早く静まる／角度が大きいほど細かく揺れる',
          wv.x + wv.w * 0.5, wv.y + as * 1.1, {
            size: as, color: C.ink, alpha: a * 0.92, weight: 700, maxWidth: wv.w
          });
      }
      cxValueStrip(['安全な円の内側で、長さが小さいほど揺れは早く静まる（r = 0.88 ／ 0.72 ／ 0.50）'],
        a * cxCue(p, 0.15, 0.6), H * 0.062);
      cxCaption(g.narrow ? ['安全な円の内側に収めるのが', '制御設計の仕事']
        : ['ロボットや飛行機の制御は、この複素数を安全な円の内側に収める仕事'], a * 0.92);

    } else {
      /* cx5-quantum：強め合い（右+1＋右+1＝+2）と打ち消し合い（右+1＋左-1＝0） */
      var bx0 = W * (g.narrow ? 0.30 : 0.24);
      var L = Math.min(W * (g.narrow ? 0.28 : 0.20), H * 0.16);
      var yTop = H * 0.30;
      var gap = Math.min(H * 0.072, L * 0.44);
      var rev = cxCue(p, 0.06, 0.50);
      var sumR = cxCue(p, 0.50, 0.86);

      /* 基準の0ライン */
      inkPts([[bx0, yTop - gap * 0.55], [bx0, yTop + gap * 3.55]], {
        color: C.light, width: 1, jitter: 0.1, seed: 992, alpha: a * 0.42, dash: [3, 4]
      });

      /* 上2本（正しい答え）：2本とも右向き(+1)で同じ向き → 強め合って +2 */
      if (rev > 0.01) {
        lineWithArrow(bx0, yTop, bx0 + L * rev, yTop, C.indigo, Math.max(1.8, 2.2 * f), a * rev);
        text('右向き (+1)', bx0 + L + as * 0.5, yTop, {
          size: as, align: 'left', color: C.indigo, alpha: a * rev, weight: 700, maxWidth: W * 0.26
        });
        lineWithArrow(bx0, yTop + gap, bx0 + L * rev, yTop + gap, C.indigo, Math.max(1.8, 2.2 * f), a * rev);
        text('右向き (+1)', bx0 + L + as * 0.5, yTop + gap, {
          size: as, align: 'left', color: C.indigo, alpha: a * rev, weight: 700, maxWidth: W * 0.26
        });

        /* 下2本（まちがい）：右向き(+1) と 左向き(-1) の逆向きペア → 打ち消し合って 0！ */
        lineWithArrow(bx0, yTop + gap * 2, bx0 + L * rev, yTop + gap * 2, C.verm, Math.max(1.8, 2.2 * f), a * rev);
        text('右向き (+1)', bx0 + L + as * 0.5, yTop + gap * 2, {
          size: as, align: 'left', color: C.verm, alpha: a * rev, weight: 700, maxWidth: W * 0.26
        });
        lineWithArrow(bx0, yTop + gap * 3, bx0 - L * rev, yTop + gap * 3, C.verm, Math.max(1.8, 2.2 * f), a * rev);
        text('左向き (\u22121)', g.narrow ? (bx0 + as * 0.5) : (bx0 - L - as * 0.5), yTop + gap * 3, {
          size: as, align: g.narrow ? 'left' : 'right', color: C.verm, alpha: a * rev, weight: 700, maxWidth: W * 0.28
        });
      }

      text('正しい答え', bx0 - as * 1.4, yTop + gap * 0.5, {
        size: as, align: 'right', color: C.indigo, alpha: a * cxCue(p, 0.16, 0.5), weight: 700, maxWidth: W * 0.26
      });
      text('まちがい', bx0 + L + as * 6.4, yTop + gap * 2.5, {
        size: as, align: 'left', color: C.verm, alpha: a * cxCue(p, 0.26, 0.6), weight: 700, maxWidth: W * 0.24
      });

      /* 合計：正しい答えは強め合って2倍、まちがい同士は逆向きで打ち消して 0 */
      var sumY = yTop + gap * 4.35;
      if (sumR > 0.01) {
        lineWithArrow(bx0, sumY, bx0 + L * 2 * sumR, sumY, C.indigo, Math.max(2.4, 3.0 * f), a * sumR);
        text('正しい答えの合計 ＝ +1 + (+1) ＝ 2（強め合って残る！）', bx0, sumY - as * 1.5, {
          size: ns, align: 'left', color: C.indigo, alpha: a * sumR, weight: 700, maxWidth: W * 0.72
        });
        text('まちがいの合計 ＝ +1 + (\u22121) ＝ 0（逆向きで打ち消して消える！）', bx0, sumY + as * 2.0, {
          size: as, align: 'left', color: C.verm, alpha: a * sumR * 0.95, weight: 700, maxWidth: W * 0.72
        });
      }
      /* 答え 0 と 答え 1 の重ね合わせ（右の小さな円：矢印の回転で向きを操る） */
      if (!g.narrow) {
        var qx = W * 0.83, qy = H * 0.38, qr = Math.min(W * 0.058, H * 0.105);
        cxArc(qx, qy, qr, 0, TAU, C.ink, a * 0.7, 1.2);
        lineWithArrow(qx, qy, qx, qy - qr * 0.9, C.indigo, 1.8, a);
        lineWithArrow(qx, qy, qx + qr * 0.9 * Math.cos(-0.9), qy + qr * 0.9 * Math.sin(-0.9),
          C.verm, 1.8, a);
        text('答え 0', qx, qy - qr * 1.32,
          { size: as, color: C.indigo, alpha: a, weight: 700, maxWidth: W * 0.16 });
        text('答え 1', qx + qr * 1.05, qy + qr * 0.25,
          { size: as, align: 'left', color: C.verm, alpha: a, weight: 700, maxWidth: W * 0.16 });
        text('矢印の向き(回転)で', qx, qy + qr * 1.48,
          { size: Math.max(10, as * 0.9), color: C.light, alpha: a * 0.92, maxWidth: W * 0.24 });
        text('強め合い・打ち消し合い', qx, qy + qr * 1.48 + as * 1.25,
          { size: Math.max(10, as * 0.9), color: C.light, alpha: a * 0.92, maxWidth: W * 0.24 });
      }
      cxValueStrip(['「答え 0」と「答え 1」の重なりを、複素数の矢印（向き）で表す'], a * cxCue(p, 0.15, 0.6), H * 0.06);
      cxCaption(g.narrow ? ['向きをそろえて強め合い、', '逆向きで打ち消す']
        : ['矢印の向きを回転させて、正しい答えを強め合い、まちがいを打ち消す'], a * 0.92);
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

  var CX6_SAY_RECAP = '九十度回転のアイ、図形のかけ算回転、交流電気のズレ、マンデルブロの軌跡、揺れの安定判定、量子コンピュータ。どれも複素数が支えていました。';
  var CX6_SAY_K1 = '複素数の使い方は、大きく五つあります。一つ目は、図形の回転や拡大をシンプルなかけ算で表すこと。二つ目は、交流電気や電波の「強さとズレ」を一つの数にまとめること。三つ目は、振動や制御が安全に収まるか見極めること。';
  var CX6_SAY_K2 = '四つ目は、複数の波を矢印の足し算で重ね合わせて、通信や音声処理に使うこと。五つ目は、量子の世界やフラクタルの法則を記述することです。';
  var CX6_SAY_MANY = '回転や波や振動を精密に扱う場面なら、なんでも。交流回路、送電網、モーター制御、スマホ通信、Wi-Fi変調、フーリエ変換、音声フィルタ、ノイズ除去、画像回転、3D姿勢、ドローン安定、航空機制御。ロボット制御、橋の耐震、流体力学、翼の揚力、MRI画像、レーダー処理、光学設計、量子計算、素粒子物理、フラクタル、半導体設計、自動運転。';

  /* 点灯時刻は MP3 の無音区間を実測して同期（voiceAt 0.3s 加算済み） */
  var CX6_RECAP_T = [300, 2480, 4580, 6420, 8340, 10240];
  var CX6_K1_T = [4560, 10060, 14980];
  var CX6_K2_T = [300, 5960];
  var CX6_EX_T = [
    2640, 5100, 5580, 7310, 8420, 10760, 11940, 13030, 14110, 15150, 16350, 17640,
    19060, 20270, 21420, 22710, 24040, 25250, 26690, 27480, 29920, 30770, 31650, 32050
  ];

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
    ['波を重ねて計算', '通信・音声'],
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

  /* 結び：単位円上で i × i = −1（90° × 2 ＝ 180°） */
  function cx6DrawClose(c, w, h, a, st) {
    if (a <= 0.01) return;
    var f = cxF();
    var narrow = w < 620;
    var fs = cxNumSize();
    var as = cxAxisSize();
    var ccx = w * (narrow ? 0.30 : 0.26), ccy = h * (narrow ? 0.52 : 0.52);
    var R = Math.min(w * (narrow ? 0.13 : 0.10), h * 0.26);
    var tan = clamp(st ? (st.tan || 0) : 0, 0, 1);

    inkPts([[ccx - R * 1.3, ccy], [ccx + R * 1.3, ccy]], {
      color: C.ink, width: 1.05, jitter: 0.15, seed: 991, alpha: a * 0.5
    });
    inkPts([[ccx, ccy - R * 1.3], [ccx, ccy + R * 1.3]], {
      color: C.ink, width: 1.05, jitter: 0.15, seed: 992, alpha: a * 0.5
    });
    cxArc(ccx, ccy, R, 0, -TAU, C.light, a * 0.32, 1.1);
    var ang = -Math.PI * clamp(tan / 0.85, 0, 1);
    /* 1 → i (90°) → −1 (180°) の2段階回転 */
    cxArc(ccx, ccy, R, 0, Math.max(-Math.PI / 2, ang), C.indigo, a, Math.max(1.9, 2.4 * f));
    if (ang < -Math.PI / 2) {
      cxArc(ccx, ccy, R, -Math.PI / 2, ang, C.verm, a, Math.max(1.9, 2.4 * f));
    }
    var px = ccx + Math.cos(ang) * R, py = ccy + Math.sin(ang) * R;
    cxDot(px, py, Math.max(3.2, 4.0 * f), C.verm, a * clamp(tan * 1.6, 0, 1));
    cxDot(ccx + R, ccy, Math.max(2.2, 2.8 * f), C.ink, a * 0.7);
    cxDot(ccx, ccy - R, Math.max(2.4, 3.0 * f), C.indigo, a * 0.85);
    cxDot(ccx - R, ccy, Math.max(2.2, 2.8 * f), C.verm, a * 0.85);
    text('1', ccx + R + as * 0.4, ccy + as * 1.4, { size: as, color: C.light, alpha: a });
    text('i', ccx + as * 0.9, ccy - R - as * 0.5, { size: as, color: C.indigo, alpha: a, weight: 700 });
    text('\u22121', ccx - R - as * 0.4, ccy + as * 1.4, { size: as, color: C.verm, alpha: a, weight: 700 });

    cxHeading(['複素数は、', '見えない波の世界をひらく扉'], a * 0.95, h * 0.08);
    /* i × i = −1（90° × 2 ＝ 180°） */
    var ex = w * (narrow ? 0.50 : 0.64), ey = h * (narrow ? 0.78 : 0.46);
    var efs = Math.max(18, fs + 5);
    var fa = a * clamp((tan - 0.25) / 0.4, 0, 1);
    text('i \u00D7 i = \u22121', ex, ey, {
      size: efs, weight: 700, color: C.verm, alpha: fa, align: narrow ? 'center' : 'left', maxWidth: w * 0.45
    });
    text('90\u00B0 \u00D7 2 ＝ 180\u00B0（回転のかけ算）', ex, ey + efs * 1.15, {
      size: fs, alpha: a * clamp((tan - 0.50) / 0.4, 0, 1) * 0.95, color: C.indigo,
      align: narrow ? 'center' : 'left', weight: 700, maxWidth: w * 0.5
    });
    text('回転・波・振動の、共通の言葉', ex, h * (narrow ? 0.92 : 0.64), {
      size: fs, alpha: a * clamp((tan - 0.55) / 0.4, 0, 1), color: C.ink,
      align: narrow ? 'center' : 'left', maxWidth: w * 0.5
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
    var deg = clamp(Math.round(v / 5) * 5, -90, 90);
    S.cxa = deg;
    if (nValue) nValue.textContent = (deg > 0 ? '+' : '') + deg + '\u00B0';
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
      var phi = cx3PhiDeg();
      var stateTxt = Math.abs(phi) < 4 ? '波が一致' : (phi > 0 ? '電流が遅れる' : '電流が進む');
      return '波のズレ角 ' + (phi > 0 ? '+' : '') + phi + '\u00B0 ／ ' + stateTxt;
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
    var wcx = -0.30, wcy = 0.10, half = 2.25;
    var yspan = 2 * half * (mn.h / mn.w);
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
      title: '波のズレを動かしてみよう',
      hint: 'スライダー（または ← → キー）で波のズレ角を動かすと、2本の矢印の角度のズレと、右の2本の波のタイミングのズレが同時に変わります。0°にすると波の山がぴったりそろいます。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: '波のズレ角',
        min: -90, max: 90, step: 5,
        get: function () { return cx3PhiDeg(); },
        set: function (v) { cx3SetX(v); },
        format: function (v) { var d = Math.round(v); return (d > 0 ? '+' : '') + d + '\u00B0'; },
        valueText: function () { return cxPromptText(); }
      },
      onShow: function () { var d = cx3PhiDeg(); if (nValue) nValue.textContent = (d > 0 ? '+' : '') + d + '\u00B0'; },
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
      id: 'cx1-neg', unit: 'complex', scene: 1, dur: 11500, voiceAt: 0.3,
      speech: '二乗してマイナス一になる数、虚数アイ。まずはふつうの数直線で考えましょう。一にマイナス一を掛けると反対側のマイナス一へ、ちょうど百八十度くるっと半回転します。',
      enter: function () { cx1Enter(0); },
      tick: function (p, ms) { cx1Tick(0, ms); }
    },
    {
      id: 'cx1-rot90', unit: 'complex', scene: 1, dur: 10000, voiceAt: 0.3,
      speech: 'マイナス一をかけると百八十度回転するなら、二回かけてマイナス一になるアイは、ちょうど半分の「九十度回転」の合図なんです。',
      enter: function () { cx1Enter(1); },
      tick: function (p, ms) { cx1Tick(1, ms); }
    },
    {
      id: 'cx1-plane', unit: 'complex', scene: 1, dur: 9000, voiceAt: 0.3,
      speech: '横に実数、縦に虚数を並べた地図が、複素数平面。数を線から平面へ広げたことで、角度と回転を自由に計算できるようになりました。',
      enter: function () { cx1Enter(2); },
      tick: function (p, ms) { cx1Tick(2, ms); }
    },
    {
      id: 'cx1-add', unit: 'complex', scene: 1, dur: 9100, voiceAt: 0.3,
      speech: '複素数の足し算は、矢印をつなげるだけ。二つの矢印の動きを、一つの数でまとめて表せます。',
      enter: function () { cx1Enter(3); },
      tick: function (p, ms) { cx1Tick(3, ms); }
    },
    /* ---- Scene 2：複素数のかけ算で、図形をぐるっと回す ---- */
    {
      id: 'cx2-mul', unit: 'complex', scene: 2, dur: 11500, voiceAt: 0.3,
      speech: '複素数どうしをかけると、長さはかけ算、角度は足し算になります。長さが一の複素数を図形のすべての点に掛けるだけで、形や大きさを変えずにまとめて回転できるんです。',
      enter: function () { cx2Enter(0); },
      tick: function (p, ms) { cx2Tick(0, ms); }
    },
    {
      id: 'cx2-play', unit: 'complex', scene: 2, dur: 7500, voiceAt: 0.3,
      interactive: true, interactiveKind: 'cxr',
      speech: '回転角のスライダーを動かして、複素数のかけ算で図形が滑らかに回る様子を確かめてみましょう。',
      enter: function () { cx2Enter(1); },
      tick: function (p, ms) { cx2Tick(1, ms); }
    },
    {
      id: 'cx2-compose', unit: 'complex', scene: 2, dur: 8100, voiceAt: 0.3,
      speech: '回転を二回続けると、角度は足し算になります。かけ算の便利さが、ここにあるんです。',
      enter: function () { cx2Enter(2); },
      tick: function (p, ms) { cx2Tick(2, ms); }
    },
    {
      id: 'cx2-cg', unit: 'complex', scene: 2, dur: 12500, voiceAt: 0.3,
      speech: '3Dゲームや宇宙船で立体を自在に回すときは、この回転のかけ算を四つの数に広げた「クォータニオン」を使います。普通の角度計算のように途中で引っかからず、滑らかに姿勢を回せるんです。',
      enter: function () { cx2Enter(3); },
      tick: function (p, ms) { cx2Tick(3, ms); }
    },
    /* ---- Scene 3：家庭の電気（交流）のズレをひと目で表す ---- */
    {
      id: 'cx3-ac', unit: 'complex', scene: 3, dur: 10000, voiceAt: 0.3,
      speech: 'コンセントに届く交流の電気は、プラスとマイナスを行き来する波です。実は、複素数平面をぐるぐる回る矢印を横から見た影と、まったく同じ動きなんです。',
      enter: function () { cx3Enter(0); },
      tick: function (p, ms) { cx3Tick(0, ms); }
    },
    {
      id: 'cx3-phase', unit: 'complex', scene: 3, dur: 15500, voiceAt: 0.3,
      speech: 'モーターなどの部品を通ると、電気を押す「電圧の波」と実際に流れる「電流の波」にタイミングのズレが生まれ、電気の効き方が変わります。複素数平面なら、このズレを二本の矢印の「角度のズレ」としてひと目で計算できるんです。',
      enter: function () { cx3Enter(1); },
      tick: function (p, ms) { cx3Tick(1, ms); }
    },
    {
      id: 'cx3-play', unit: 'complex', scene: 3, dur: 8200, voiceAt: 0.3,
      interactive: true, interactiveKind: 'cxa',
      speech: 'スライダーを動かして、二本の矢印の角度のズレと、右の波のタイミングのズレが連動する様子を確かめてみましょう。',
      enter: function () { cx3Enter(2); },
      tick: function (p, ms) { cx3Tick(2, ms); }
    },
    {
      id: 'cx3-series', unit: 'complex', scene: 3, dur: 13000, voiceAt: 0.3,
      speech: '複数の電気や電波の波を重ね合わせるときも、波のグラフをいちいち足す必要はありません。複素数の矢印をそのまま足すだけで、合体した波の強さとズレが一発で分かるんです。',
      enter: function () { cx3Enter(3); },
      tick: function (p, ms) { cx3Tick(3, ms); }
    },
    /* ---- Scene 4：たった一行の複素数が生む「無限の模様」 ---- */
    {
      id: 'cx4-mandel', unit: 'complex', scene: 4, dur: 20500, voiceAt: 0.3,
      speech: '複素数には、たった一つの単純なルールから自然界のような無限の模様を生む力もあります。平面上の点 c を一つ選び、「二乗して c を足す」をゼロから繰り返して、点が半径二の円の中にとどまるか外へ飛び出すか調べます。これを平面のすべての点で試して色分けすると、右のような不思議なマンデルブロ集合が現れるんです。',
      enter: function () { cx4Enter(0); },
      tick: function (p, ms) { cx4Tick(0, ms); }
    },
    {
      id: 'cx4-zoom', unit: 'complex', scene: 4, dur: 12000, voiceAt: 0.3,
      speech: '境界を拡大すると、同じような模様がどこまでも現れます。こうした図形を「フラクタル」と呼び、リアス式海岸や雲、CGの自然な地形づくりにも応用されているんです。',
      enter: function () { cx4Enter(1); },
      tick: function (p, ms) { cx4Tick(1, ms); }
    },
    {
      id: 'cx4-play', unit: 'complex', scene: 4, dur: 7500, voiceAt: 0.3,
      interactive: true, interactiveKind: 'cxm',
      speech: '点を左右に動かして、計算の軌跡が内側に収まる場所と、外へ弾け飛ぶ境目を探してみましょう。',
      enter: function () { cx4Enter(2); },
      tick: function (p, ms) { cx4Tick(2, ms); }
    },
    /* ---- Scene 5：飛行機を安定させ、量子コンピュータを動かす ---- */
    {
      id: 'cx5-ctrl', unit: 'complex', scene: 5, dur: 18000, voiceAt: 0.3,
      speech: '飛行機やドローンが風で揺れたとき、揺れは「行ったり来たりする回転」と「大きさの変化」の組み合わせなので、次の瞬間の揺れを「複素数を一回掛ける」ことで表せます。掛ける複素数の長さが一より小さければ揺れは縮んで静まり、一より大きいとどんどん広がって暴走してしまうんです。',
      enter: function () { cx5Enter(0); },
      tick: function (p, ms) { cx5Tick(0, ms); }
    },
    {
      id: 'cx5-pole', unit: 'complex', scene: 5, dur: 14000, voiceAt: 0.3,
      speech: '長さが小さいほど揺れは早く静まり、角度が大きいほど細かく揺れます。機体の揺れのクセを表すこの複素数が、必ず安全な円の内側に収まるように、部品やプログラムを調整する仕事なんです。',
      enter: function () { cx5Enter(1); },
      tick: function (p, ms) { cx5Tick(1, ms); }
    },
    {
      id: 'cx5-quantum', unit: 'complex', scene: 5, dur: 18500, voiceAt: 0.3,
      speech: 'まったく別の最先端、量子コンピュータでも複素数が主役です。普通のコンピュータはゼロか一を一つずつ計算しますが、量子コンピュータはゼロと一が同時に重なった状態を「向きを持つ複素数の波」で表します。矢印の向きを回転させて、正しい答えの波どうしは強め合い、まちがいの波どうしは逆向きで打ち消すことで、超高速に答えを浮かび上がらせるんです。',
      enter: function () { cx5Enter(2); },
      tick: function (p, ms) { cx5Tick(2, ms); }
    },
    /* ---- Scene 6：回転と波の共通言語 ---- */
    {
      id: 'cx6-recap', unit: 'complex', scene: 6, dur: 14000, voiceAt: 0.3,
      speech: CX6_SAY_RECAP,
      enter: function () { cx6Enter(0); },
      tick: function (p, ms) { cx6Tick(0, ms); }
    },
    {
      id: 'cx6-kinds-1', unit: 'complex', scene: 6, dur: 16000, voiceAt: 0.3,
      speech: CX6_SAY_K1,
      enter: function () { cx6Enter(1); },
      tick: function (p, ms) { cx6Tick(1, ms); }
    },
    {
      id: 'cx6-kinds-2', unit: 'complex', scene: 6, dur: 13500, voiceAt: 0.3,
      speech: CX6_SAY_K2,
      enter: function () { cx6Enter(2); },
      tick: function (p, ms) { cx6Tick(2, ms); }
    },
    {
      id: 'cx6-many', unit: 'complex', scene: 6, dur: 26500, voiceAt: 0.3,
      speech: CX6_SAY_MANY,
      enter: function () { cx6Enter(3); },
      tick: function (p, ms) { cx6Tick(3, ms); }
    },
    {
      id: 'cx6-close', unit: 'complex', scene: 6, dur: 13500, voiceAt: 0.5,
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
    exGlyph: cx6ExGlyph,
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
