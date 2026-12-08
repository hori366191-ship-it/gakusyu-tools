/* ================================================================== */
/* 単元15（標準版）「複素数 — 「伸び縮みと回転」を1回のかけ算にする道具」   */
/*   src/units/15-complex-std.js                                       */
/*   design-lab/app14-v2/DESIGN.md §5 のパイロット②。                    */
/*   厳密版 15-complex.js とは完全に分離したキー・状態・プロンプトを使う。 */
/*   （key: complex_std / S.cxs* / ステップID cxs1-* / プロンプト cxs_r, cxs_a） */
/* ================================================================== */
(function () {
  'use strict';

  var CS_DEG = Math.PI / 180;
  var CS_TAU = Math.PI * 2;

  /* 各ステップの設計尺（tick の進み具合を ms から決める） */
  var CS1_DUR = [9500, 8500, 9000, 7500];
  var CS2_DUR = [9500, 6000, 9500];
  var CS3_DUR = [9500, 10500, 6000];
  var CS4_DUR = [11000, 10000];
  var CS5_DUR = [9500, 8000];

  /* ------------------------------------------------------------------ */
  /* 小道具（文字サイズは 1280 で 軸11px・数値14px・見出し16px を下限に） */
  /* ------------------------------------------------------------------ */
  function csAs() { return fsAxis(); }
  function csNote() { return fsNote(); }
  function csVal() { return fsValue(); }
  function csTitle() { return fsTitle(); }
  function csLW() { return Math.max(1.3, 1.45 * fx()); }
  function csCue(p, a, b) { return clamp((p - a) / ((b - a) || 1), 0, 1); }
  function csRight() { return W - (W < 620 ? 54 : 58); }
  function csFmt(v, n) { return v.toFixed(n == null ? 1 : n); }
  function csSigned(v) { return (v > 0 ? '+' : '') + Math.round(v); }

  /* 円弧（角度はラジアン・画面座標） */
  function csArc(ax, ay, r, a0, a1, color, alpha, width) {
    if (alpha <= 0.01 || r <= 0.5) return;
    var pts = [], N = Math.max(10, Math.round(Math.abs(a1 - a0) / 0.10)), i, t;
    for (i = 0; i <= N; i++) {
      t = a0 + (a1 - a0) * i / N;
      pts.push([ax + Math.cos(t) * r, ay + Math.sin(t) * r]);
    }
    inkPts(pts, {
      color: color || C.verm, width: width == null ? csLW() : width,
      jitter: 0.2, seed: 71, alpha: alpha
    });
  }

  /* 点 */
  function csDot(x, y, r, color, a) {
    if (a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, Math.max(1.2, r), 0, CS_TAU);
    ctx.fill();
    ctx.restore();
  }

  /* 見出し（狭幅では「＝」の位置で2行に分ける） */
  function csHeading(txt, alpha, yTop) {
    var s = csTitle();
    var y = yTop == null ? H * 0.065 : yTop;
    var lines = [txt], i;
    if (W < 620 && String(txt).length > 13) {
      var ix = String(txt).indexOf('＝');
      if (ix >= 0 && ix < String(txt).length - 1) {
        lines = [String(txt).slice(0, ix + 1).trim(), String(txt).slice(ix + 1).trim()];
      } else {
        var cut = Math.ceil(String(txt).length / 2);
        lines = [String(txt).slice(0, cut), String(txt).slice(cut)];
      }
    }
    for (i = 0; i < lines.length; i++) {
      text(lines[i], W / 2, y + s * 0.7 + i * s * 1.5, {
        size: s, weight: 700, alpha: alpha, maxWidth: W * 0.94
      });
    }
    return y + s * 1.5 * lines.length;
  }

  /* 上部の式・数値（1行目は数値サイズ、2行目以降は注記サイズ） */
  function csTopStrip(lines, alpha, yTop) {
    if (alpha <= 0.01) return;
    var y = yTop == null ? H * 0.075 : yTop;
    for (var i = 0; i < lines.length; i++) {
      var str = String(lines[i]);
      var s = (i === 0 && str.length <= 34) ? csVal() : csNote();
      text(str, W / 2, y, {
        size: s, weight: i === 0 ? 700 : 600, alpha: alpha,
        color: i === 0 ? C.ink : C.light, maxWidth: W * 0.94
      });
      y += s * 1.65;
    }
  }

  /* 下部キャプション */
  function csCaption(lines, alpha, color) {
    if (alpha <= 0.01) return;
    var s = csNote();
    var y = H * (W < 620 ? 0.925 : 0.92) - (lines.length - 1) * s * 1.45;
    for (var i = 0; i < lines.length; i++) {
      text(lines[i], W / 2, y + i * s * 1.45, {
        size: s, alpha: alpha, color: color || C.ink, maxWidth: W * 0.94
      });
    }
  }

  /* 複素平面の写像（縦横同じ縮尺） */
  function csBox(xmin, xmax, ymin, ymax, bx, by, bw, bh) {
    var s = Math.min(bw / (xmax - xmin), bh / (ymax - ymin));
    var ox = bx + bw / 2 - (xmin + xmax) / 2 * s;
    var oy = by + bh / 2 + (ymin + ymax) / 2 * s;
    return {
      s: s, ox: ox, oy: oy, xmin: xmin, xmax: xmax, ymin: ymin, ymax: ymax,
      X: function (x) { return ox + x * s; },
      Y: function (y) { return oy - y * s; }
    };
  }

  /* 実軸・虚軸 */
  function csAxes(P, a, opt) {
    opt = opt || {};
    var as = csAs();
    var seed = opt.seed || 1810;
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

  /* 目盛り */
  function csTicks(P, list, a) {
    var as = csAs(), i;
    for (i = 0; i < list.length; i++) {
      var v = list[i].v, lab = list[i].label;
      inkPts([[P.X(v), P.Y(0) - P.s * 0.06], [P.X(v), P.Y(0) + P.s * 0.06]], {
        color: C.ink, width: 1.1, jitter: 0.12, seed: 1820 + i, alpha: a * 0.7
      });
      text(lab, P.X(v), P.Y(0) + as * 1.35,
        { size: as, color: C.light, alpha: a * 0.95, maxWidth: W * 0.2 });
    }
  }

  /* ================================================================== */
  /* 状態（cxs 接頭辞だけを触る）                                        */
  /* ================================================================== */
  function cs1Reset() { S.cxs1Step = 0; S.cxs1P = 0; }
  function cs2Reset() { S.cxs2Step = 0; S.cxs2P = 0; S.cxsr = 60; }
  function cs3Reset() { S.cxs3Step = 0; S.cxs3P = 0; S.cxsa = 45; }
  function cs4Reset() { S.cxs4Step = 0; S.cxs4P = 0; }
  function cs5Reset() { S.cxs5Step = 0; S.cxs5P = 0; }

  function csResetAll() {
    var i;
    for (i = 1; i <= 5; i++) { S['cxs' + i + 'A'] = 0; S['cxs' + i + 'AT'] = 0; }
    S.cxsr = 60;
    S.cxsa = 45;
    cs1Reset();
    cs2Reset();
    cs3Reset();
    cs4Reset();
    cs5Reset();
  }

  /* ステップ移動時：自単元のシーンだけを立て、厳密版の残像を落とす */
  function csResetStep(st) {
    var n = st ? st.scene : 0, i;
    for (i = 1; i <= 5; i++) S['cxs' + i + 'AT'] = (n === i) ? 1 : 0;
    /* 厳密版（15-complex.js）のシーン別アルファを落とす（切替時の残像防止） */
    for (i = 1; i <= 6; i++) { S['cx' + i + 'AT'] = 0; S['cx' + i + 'A'] = 0; }
    cs1Reset();
    cs2Reset();
    cs3Reset();
    cs4Reset();
    cs5Reset();
  }

  function csEnter(n) {
    var i;
    for (i = 1; i <= 5; i++) S['cxs' + i + 'AT'] = (n === i) ? 1 : 0;
  }

  /* ================================================================== */
  /* Scene 1：複素数ってざっくり何？（伸び縮み＋回転のかけ算）            */
  /* ================================================================== */
  function cs1Enter(step) {
    csEnter(1);
    cs1Reset();
    S.cxs1Step = step;
    S.cxs1P = 0;
  }
  function cs1Tick(step, ms) {
    S.cxs1Step = step;
    S.cxs1P = clamp(ms / CS1_DUR[step], 0, 1);
  }
  function csPlaneBox() {
    var narrow = W < 620;
    var bottom = H - Math.max(sliderReserve(), 0) - H * 0.09;
    var bx = narrow ? W * 0.07 : W * 0.13;
    var bw = narrow ? W * 0.86 : W * 0.62;
    var by = H * 0.30;
    var bh = Math.max(H * 0.34, Math.min(H * 0.50, bottom - by));
    return { x: bx, y: by, w: bw, h: bh, narrow: narrow };
  }

  function cs1Draw(a) {
    if (a <= 0.01) return;
    var step = S.cxs1Step | 0;
    var p = S.cxs1P || 0;
    var as = csAs(), ns = csVal();
    var narrow = W < 620;
    var i, u, ox, mid, rv;

    if (step === 0) {
      /* 1 × (−1) = −1 の180°半回転 */
      ox = W * 0.5;
      mid = H * (narrow ? 0.55 : 0.57);
      u = Math.min(W * (narrow ? 0.10 : 0.075), H * (narrow ? 0.14 : 0.17));
      csHeading('複素数 ＝ 伸び縮みと回転のかけ算', a * 0.95);

      inkPts([[ox - 2.7 * u, mid], [ox + 2.7 * u, mid]], {
        color: C.ink, width: csLW(), jitter: 0.3, seed: 1801, alpha: a
      });
      for (i = -2; i <= 2; i++) {
        var tx = ox + i * u;
        inkPts([[tx, mid - u * 0.10], [tx, mid + u * 0.10]], {
          color: C.ink, width: 1.15, jitter: 0.15, seed: 1802 + i, alpha: a * 0.75
        });
        text(i === 0 ? '0' : (i < 0 ? '−' + Math.abs(i) : String(i)), tx, mid + as * 1.55,
          { size: as, color: C.light, alpha: a });
      }
      text('実数の数直線', ox + 2.7 * u, mid - as * 1.2,
        { size: as, align: 'right', color: C.light, alpha: a * 0.9 });

      rv = easeInOutCubic(csCue(p, 0.16, 0.78));
      csArc(ox, mid, u, 0, -Math.PI, C.light, a * 0.26, 1.1);
      csArc(ox, mid, u, 0, -Math.PI * Math.max(rv, 0.001), C.verm, a * 0.95,
        Math.max(1.9, 2.3 * fx()));
      var px = ox + Math.cos(-Math.PI * rv) * u;
      var py = mid + Math.sin(-Math.PI * rv) * u;
      csDot(px, py, Math.max(3.2, 4.2 * fx()), C.verm, a);
      csDot(ox + u, mid, Math.max(2.4, 3.0 * fx()), C.ink, a * 0.9);
      if (rv > 0.02) {
        var tng = -Math.PI * rv + Math.PI / 2;
        inkPts([
          [px - Math.cos(tng) * u * 0.16 - Math.sin(tng) * u * 0.10,
            py - Math.sin(tng) * u * 0.16 + Math.cos(tng) * u * 0.10],
          [px, py],
          [px - Math.cos(tng) * u * 0.16 + Math.sin(tng) * u * 0.10,
            py - Math.sin(tng) * u * 0.16 - Math.cos(tng) * u * 0.10]
        ], { color: C.verm, width: Math.max(1.6, 1.9 * fx()), jitter: 0.2, seed: 1803, alpha: a });
      }
      text('1', ox + u, mid - as * 0.9, { size: ns, color: C.ink, alpha: a, weight: 700 });
      text('−1', ox - u, mid - as * 0.9, { size: ns, color: C.ink, alpha: a, weight: 700 });

      pill(['1 × (−1) = −1'], W * 0.5, H * 0.235, {
        size: ns, alpha: a * csCue(p, 0.62, 0.88), maxW: W * 0.9,
        border: 'rgba(217,78,65,.35)'
      });
      csCaption(narrow ? ['−1 を掛けるのは', '180° の半回転']
        : ['−1 を掛けるのは、180° の半回転'], a * 0.92);

    } else if (step === 1) {
      /* 1 → i → −1（90°回転の2回 = 180°） */
      ox = W * 0.5;
      var oy = H * (narrow ? 0.58 : 0.56);
      var R = Math.min(W * (narrow ? 0.26 : 0.15), H * (narrow ? 0.20 : 0.24));
      var q = easeInOutCubic(csCue(p, 0.08, 0.92));
      inkPts([[ox - R * 1.32, oy], [ox + R * 1.32, oy]], {
        color: C.ink, width: 1.15, jitter: 0.2, seed: 1811, alpha: a * 0.7
      });
      inkPts([[ox, oy + R * 1.32], [ox, oy - R * 1.32]], {
        color: C.ink, width: 1.15, jitter: 0.2, seed: 1812, alpha: a * 0.7
      });
      csArc(ox, oy, R, 0, -CS_TAU, C.light, a * 0.32, 1.1);
      var names = ['1', 'i', '−1', '−i'];
      var dirs = [[1, 0], [0, 1], [-1, 0], [0, -1]];
      var marks = [0, 0.25, 0.5, 0.75];
      for (i = 0; i < 4; i++) {
        var on = q > marks[i] - 0.02 ? 1 : 0.3;
        var isVert = dirs[i][0] === 0;
        var lx, lyy, al = 'center';
        if (isVert) {
          lx = ox + as * 0.85;
          lyy = oy - dirs[i][1] * R * 1.22;
          al = 'left';
        } else {
          lx = ox + dirs[i][0] * R * 1.24;
          lyy = oy + as * 0.4;
        }
        text(names[i], lx, lyy, {
          size: ns, color: on > 0.5 ? C.verm : C.light, alpha: a * on, weight: 700,
          align: al, maxWidth: W * 0.2
        });
      }
      var ang = -Math.PI * q;
      csArc(ox, oy, R, 0, ang, C.verm, a, Math.max(1.9, 2.3 * fx()));
      csDot(ox + Math.cos(ang) * R, oy + Math.sin(ang) * R,
        Math.max(3.2, 4.0 * fx()), C.verm, a);
      csDot(ox, oy, Math.max(1.8, 2.2 * fx()), C.ink, a * 0.8);
      text('+90°', ox + Math.cos(-Math.PI * q * 0.5) * R * 0.62,
        oy + Math.sin(-Math.PI * q * 0.5) * R * 0.62, {
          size: as, alpha: a * csCue(p, 0.2, 0.6), color: C.verm, weight: 700
        });
      pill(['i × i = −1   （90° を2回 = 180°）'], W * 0.5, H * 0.145, {
        size: ns, alpha: a * 0.95, maxW: W * 0.9, border: 'rgba(217,78,65,.35)'
      });
      text('1 → i → −1 → −i → 1', ox, H * (narrow ? 0.94 : 0.90), {
        size: ns, alpha: a * 0.95, weight: 700, maxWidth: W * 0.94
      });

    } else if (step === 2) {
      /* 複素数平面（横＝実数・縦＝虚数）と自由な角度の矢印 */
      var b = csPlaneBox();
      var P = csBox(-0.7, 3.6, -1.0, 2.9, b.x, b.y, b.w, b.h);
      csAxes(P, a, { seed: 1831 });
      csTicks(P, [{ v: 1, label: '1' }, { v: 2, label: '2' }, { v: 3, label: '3' }], a);
      text('1.5i', P.X(0) - as * 0.55, P.Y(1.5), {
        size: as, align: 'right', color: C.light, alpha: a
      });
      var rv1 = csCue(p, 0.05, 0.44);
      var rv2 = csCue(p, 0.42, 0.74);
      var rv3 = csCue(p, 0.70, 0.96);
      var zx = P.X(2), zy = P.Y(1.5);
      if (rv1 > 0.01) {
        lineWithArrow(P.X(0), P.Y(0), lerp(P.X(0), zx, rv1), lerp(P.Y(0), zy, rv1),
          C.ink, Math.max(1.9, 2.3 * fx()), a);
      }
      if (rv2 > 0.01) {
        inkPts([[P.X(0), P.Y(0)], [lerp(P.X(0), zx, rv2), P.Y(0)]], {
          color: C.indigo, width: Math.max(1.8, 2.2 * fx()), jitter: 0.2, seed: 1834, alpha: a * rv2
        });
        inkPts([[zx, P.Y(0)], [zx, lerp(P.Y(0), zy, rv2)]], {
          color: C.verm, width: Math.max(1.8, 2.2 * fx()), jitter: 0.2, seed: 1835, alpha: a * rv2
        });
        text('2', P.X(1), P.Y(0) - as * 0.9, { size: as, color: C.indigo, alpha: a * rv2 });
        text('1.5', zx + as * 0.55, P.Y(0.75), {
          size: as, align: 'left', color: C.verm, alpha: a * rv2, maxWidth: W * 0.2
        });
      }
      if (rv3 > 0.01) {
        csDot(zx, zy, Math.max(3.2, 4.0 * fx()), C.verm, a * rv3);
        text('z = 2 + 1.5i', zx - as * 0.5, zy - as * 1.1, {
          size: ns, align: 'right', color: C.verm, alpha: a * rv3, weight: 700, maxWidth: W * 0.52
        });
        csArc(P.X(0), P.Y(0), P.s * 0.55, 0, -Math.atan2(1.5, 2), C.verm,
          a * rv3 * 0.9, Math.max(1.4, 1.7 * fx()));
      }
      csTopStrip(['長さ |z| ≈ 2.5 ／ 角度 ≈ 36.9°'], a * csCue(p, 0.30, 0.7));
      csCaption(b.narrow ? ['横が実数・縦が虚数。', '長さと角度で1つの数を表す']
        : ['横が実数・縦が虚数。長さと角度で1つの数を表す'], a * 0.92);

    } else {
      /* bridge：1本の矢印が「長さ×倍率」と「角度＋回転」をする1枚絵 */
      var cx0 = W * 0.5;
      var cy0 = H * (narrow ? 0.55 : 0.56);
      var L = Math.min(W * (narrow ? 0.22 : 0.17), H * 0.26);
      var thDeg = 55;
      var th = -thDeg * CS_DEG;
      var r1 = csCue(p, 0.04, 0.30);
      var r2 = csCue(p, 0.26, 0.52);
      var r3 = csCue(p, 0.50, 0.74);
      var r4 = csCue(p, 0.72, 0.96);

      csHeading('かけ算1回で、伸ばして回す', a * 0.95);
      /* もとの矢印 */
      lineWithArrow(cx0, cy0, cx0 + L, cy0, C.light,
        Math.max(1.4, 1.7 * fx()), a * 0.55 * r1);
      text('もとの矢印', cx0 + L * 0.55, cy0 + csAs() * 1.5, {
        size: csAs(), color: C.light, alpha: a * r1 * 0.9
      });
      csDot(cx0, cy0, Math.max(2.0, 2.6 * fx()), C.ink, a * 0.7);

      /* 長さを×1.6（伸び縮み） */
      if (r2 > 0.01) {
        lineWithArrow(cx0, cy0, cx0 + L * (1 + 0.6 * r2), cy0, C.indigo,
          Math.max(1.9, 2.3 * fx()), a * r2);
        text('×1.6', cx0 + L * 1.6 + csAs() * 0.2, cy0 - csAs() * 1.1, {
          size: csVal(), color: C.indigo, alpha: a * r2, weight: 700, maxWidth: W * 0.3
        });
      }
      /* 角度を＋55°（回転） */
      if (r3 > 0.01) {
        var ex = cx0 + Math.cos(th) * L * r3;
        var ey = cy0 + Math.sin(th) * L * r3;
        lineWithArrow(cx0, cy0, ex, ey, C.verm, Math.max(1.9, 2.3 * fx()), a * r3);
        var ar = L * 0.5;
        csArc(cx0, cy0, ar, 0, th * r3, C.verm, a * r3 * 0.9, Math.max(1.4, 1.7 * fx()));
        text('＋' + thDeg + '°', cx0 + Math.cos(th * 0.5) * ar * 1.28,
          cy0 + Math.sin(th * 0.5) * ar * 1.28, {
            size: csVal(), color: C.verm, alpha: a * r3, weight: 700, maxWidth: W * 0.3
          });
      }
      /* 両方いっぺんに */
      if (r4 > 0.01) {
        var fx2 = cx0 + Math.cos(th) * L * 1.6 * r4;
        var fy2 = cy0 + Math.sin(th) * L * 1.6 * r4;
        lineWithArrow(cx0, cy0, fx2, fy2, C.verm, Math.max(2.2, 2.7 * fx()), a * r4);
        csDot(fx2, fy2, Math.max(2.8, 3.5 * fx()), C.verm, a * r4);
        text('これが1回のかけ算', fx2 + (narrow ? 0 : csAs() * 0.8),
          fy2 - csAs() * 1.3, {
            size: csNote(), color: C.verm, alpha: a * r4, weight: 700,
            align: narrow ? 'center' : 'left', maxWidth: W * 0.5
          });
      }
      csTopStrip(['かけ算1回 ＝ 長さを掛ける（伸び縮み）＋ 角度を足す（回転）'],
        a * 0.92, H * 0.17);
      csCaption(narrow ? ['長さと角度の2つを', '1回の計算でまとめて変える']
        : ['長さと角度の2つを、1回の計算でまとめて変えられる'], a * 0.92);
    }
  }

  /* ================================================================== */
  /* Scene 2：ゲームやCGで図形をなめらかに回す                            */
  /* ================================================================== */
  var CS_TRI = [[1.2, 0.2], [2.2, 0.2], [1.7, 0.9]];

  function cs2Enter(step) {
    csEnter(2);
    cs2Reset();
    S.cxs2Step = step;
    S.cxs2P = 0;
  }
  function cs2Tick(step, ms) {
    S.cxs2Step = step;
    S.cxs2P = clamp(ms / CS2_DUR[step], 0, 1);
  }
  function cs2Rot(z, deg) {
    var r = deg * CS_DEG, c = Math.cos(r), s = Math.sin(r);
    return [z[0] * c - z[1] * s, z[0] * s + z[1] * c];
  }
  function cs2Geo() {
    var narrow = W < 620;
    var bottom = H - Math.max(sliderReserve(), 0) - H * 0.10;
    var top = H * 0.25;
    var h = Math.max(H * 0.30, bottom - top);
    var s = Math.min(W * (narrow ? 0.135 : 0.075), h * 0.21);
    return {
      narrow: narrow, s: s,
      ox: W * (narrow ? 0.46 : 0.42), oy: top + h * 0.52,
      X: function (x) { return this.ox + x * this.s; },
      Y: function (y) { return this.oy - y * this.s; }
    };
  }
  function cs2Poly(g, pts, deg, color, alpha, opt) {
    opt = opt || {};
    var i, arr = [];
    for (i = 0; i < pts.length; i++) {
      var z = cs2Rot(pts[i], deg);
      arr.push([g.X(z[0]), g.Y(z[1])]);
    }
    if (alpha <= 0.01) return arr;
    var outline = arr.concat([arr[0]]);
    if (opt.fill) {
      hatchPoly(arr, {
        alpha: alpha * 0.8, verm: !!opt.verm, stroke: color,
        width: Math.max(1.2, 1.5 * fx()), seed: opt.seed || 1861
      });
    } else {
      inkPts(outline, {
        color: color, width: opt.width == null ? csLW() : opt.width,
        jitter: 0.25, seed: opt.seed || 1861, alpha: alpha, dash: opt.dash
      });
    }
    csDot(arr[0][0], arr[0][1], Math.max(2.2, 2.8 * fx()), color, alpha);
    return arr;
  }

  function cs2Draw(a) {
    if (a <= 0.01) return;
    var step = S.cxs2Step | 0;
    var p = S.cxs2P || 0;
    var as = csAs(), ns = csVal();
    var g = cs2Geo();
    var r = g.s * 1.7;
    var th;

    inkPts([[g.ox - r, g.oy], [g.ox + r, g.oy]], {
      color: C.ink, width: 1.1, jitter: 0.18, seed: 1865, alpha: a * 0.5
    });
    inkPts([[g.ox, g.oy + r], [g.ox, g.oy - r]], {
      color: C.ink, width: 1.1, jitter: 0.18, seed: 1866, alpha: a * 0.5
    });
    text('実', g.ox + r, g.oy + as * 1.3, { size: as, align: 'right', color: C.light, alpha: a });
    text('虚', g.ox + as * 0.5, g.oy - r, { size: as, align: 'left', color: C.light, alpha: a });

    if (step === 0) {
      /* 1点が45°回り、続いて三角形全体が回る */
      var ptRot = easeInOutCubic(csCue(p, 0.05, 0.44));
      var triRot = easeInOutCubic(csCue(p, 0.42, 0.88));
      var thPt = 45 * ptRot;
      th = 45 * triRot;
      var rr0 = Math.sqrt(CS_TRI[0][0] * CS_TRI[0][0] + CS_TRI[0][1] * CS_TRI[0][1]) * g.s;
      var ang0 = Math.atan2(CS_TRI[0][1], CS_TRI[0][0]);
      csArc(g.ox, g.oy, rr0, -ang0, -CS_TAU, C.light, a * 0.20, 1);
      cs2Poly(g, CS_TRI, 0, C.light, a, { dash: [5, 4], seed: 1867 });
      var p0x = g.X(CS_TRI[0][0]), p0y = g.Y(CS_TRI[0][1]);
      var pRot = cs2Rot(CS_TRI[0], thPt);
      var prx = g.X(pRot[0]), pry = g.Y(pRot[1]);
      lineWithArrow(g.ox, g.oy, p0x, p0y, C.light, Math.max(1.3, 1.5 * fx()), a * 0.7);
      lineWithArrow(g.ox, g.oy, prx, pry, C.indigo, Math.max(1.8, 2.2 * fx()), a * 0.95);
      csDot(prx, pry, Math.max(2.8, 3.6 * fx()), C.indigo, a);
      if (triRot > 0.01) {
        cs2Poly(g, CS_TRI, th, C.verm, a * clamp(triRot * 3, 0, 1),
          { fill: true, verm: true, seed: 1868 });
      }
      csArc(g.ox, g.oy, rr0, -ang0, -(ang0 + thPt * CS_DEG), C.verm, a * 0.85,
        Math.max(1.4, 1.7 * fx()));
      var midA = -(ang0 + thPt * CS_DEG * 0.5);
      text('+' + thPt.toFixed(0) + '°',
        g.ox + Math.cos(midA) * rr0 * 1.24, g.oy + Math.sin(midA) * rr0 * 1.24, {
          size: ns, alpha: a * clamp(ptRot * 2.5, 0, 1), color: C.verm, weight: 700,
          maxWidth: W * 0.3
        });
      csTopStrip([
        'かけ算 ＝ 長さはかけ算（×1）、角度は足し算（+45°）',
        '1つの点が回る → すべての点に掛ければ図形全体が回る'
      ], a * csCue(p, 0.08, 0.35));
      csCaption(g.narrow ? ['長さ×1、角度+45°で', '形そのまま回転']
        : ['長さ×1・角度+45°の複素数を掛けると、形はそのまま向きだけ45°回る'], a * 0.92);

    } else if (step === 1) {
      /* スライダーで三角形を連続回転 */
      th = ((S.cxsr % 360) + 360) % 360;
      var rr1 = Math.sqrt(CS_TRI[0][0] * CS_TRI[0][0] + CS_TRI[0][1] * CS_TRI[0][1]) * g.s;
      var ang1 = Math.atan2(CS_TRI[0][1], CS_TRI[0][0]);
      csArc(g.ox, g.oy, rr1, -ang1, -CS_TAU, C.light, a * 0.20, 1);
      cs2Poly(g, CS_TRI, 0, C.light, a * 0.9, { dash: [5, 4], seed: 1871 });
      cs2Poly(g, CS_TRI, th, C.verm, a, { fill: true, verm: true, seed: 1872 });
      csArc(g.ox, g.oy, rr1, -ang1, -(ang1 + th * CS_DEG), C.verm, a * 0.75,
        Math.max(1.3, 1.6 * fx()));
      var mid1 = -(ang1 + th * CS_DEG * 0.5);
      text('+' + th.toFixed(0) + '°',
        g.ox + Math.cos(mid1) * rr1 * 1.22, g.oy + Math.sin(mid1) * rr1 * 1.22, {
          size: as, alpha: a, color: C.verm, weight: 700, maxWidth: W * 0.28
        });
      var wv = [Math.cos(th * CS_DEG), Math.sin(th * CS_DEG)];
      var wpx = g.X(wv[0] * 1.55), wpy = g.Y(wv[1] * 1.55);
      lineWithArrow(g.ox, g.oy, wpx, wpy, C.indigo, Math.max(1.6, 2.0 * fx()), a * 0.9);
      text('掛ける数 w', wpx + (g.narrow ? 0 : as * 0.6), wpy - as * 0.9, {
        size: as, align: g.narrow ? 'center' : 'left', color: C.indigo, alpha: a,
        weight: 700, maxWidth: W * 0.28
      });
      csTopStrip([
        '掛ける複素数 w ＝ 長さ 1、角度 ' + th.toFixed(0) + '°（' +
        csFmt(wv[0], 2) + (wv[1] >= 0 ? ' + ' : ' − ') + csFmt(Math.abs(wv[1]), 2) + 'i）',
        '長さは 1 倍のまま、角度だけ +' + th.toFixed(0) + '° 回転する'
      ], a);
      csCaption(g.narrow ? ['スライダーで回転角を変えると、', '形を保ったまま回る']
        : ['スライダーで回転角を変えると、形を保ったまま回る'], a * 0.92);

    } else {
      /* 2回転の合成（45° + 45° = 90°） */
      var rr3 = Math.sqrt(CS_TRI[0][0] * CS_TRI[0][0] + CS_TRI[0][1] * CS_TRI[0][1]) * g.s;
      var ang3 = Math.atan2(CS_TRI[0][1], CS_TRI[0][0]);
      cs2Poly(g, CS_TRI, 0, C.light, a * 0.95, { dash: [5, 4], seed: 1881 });
      cs2Poly(g, CS_TRI, 45, C.indigo, a * csCue(p, 0.06, 0.44), { seed: 1882 });
      cs2Poly(g, CS_TRI, 90, C.verm, a * csCue(p, 0.44, 0.82),
        { fill: true, verm: true, seed: 1883 });
      var qa = csCue(p, 0.10, 0.80);
      csArc(g.ox, g.oy, rr3, -ang3, -(ang3 + 45 * CS_DEG), C.indigo,
        a * qa * 0.9, Math.max(1.3, 1.6 * fx()));
      csArc(g.ox, g.oy, rr3 * 1.22, -ang3 - 45 * CS_DEG, -(ang3 + 90 * CS_DEG),
        C.verm, a * qa * 0.95, Math.max(1.3, 1.6 * fx()));
      var m1 = -(ang3 + 22.5 * CS_DEG), m2 = -(ang3 + 67.5 * CS_DEG);
      text('45°', g.ox + Math.cos(m1) * rr3 * 1.30, g.oy + Math.sin(m1) * rr3 * 1.30,
        { size: as, color: C.indigo, alpha: a * qa, maxWidth: W * 0.2 });
      text('45°', g.ox + Math.cos(m2) * rr3 * 1.52, g.oy + Math.sin(m2) * rr3 * 1.52,
        { size: as, color: C.verm, alpha: a * qa, maxWidth: W * 0.2 });
      pill(['2回続けると 45° + 45° = 90°'], W * 0.5, H * (g.narrow ? 0.19 : 0.20), {
        size: ns, alpha: a * csCue(p, 0.45, 0.85), maxW: W * 0.9,
        border: 'rgba(217,78,65,.35)'
      });
      csCaption(g.narrow ? ['立体へ広げた回転のかけ算でも', '角度は足し算になる']
        : ['立体へ広げた回転のかけ算でも、角度は足し算になる'], a * 0.92);
    }
  }

  /* ================================================================== */
  /* Scene 3：電気や電波の「波のズレ」を矢印で計算                        */
  /* ================================================================== */
  function cs3Enter(step) {
    csEnter(3);
    cs3Reset();
    S.cxs3Step = step;
    S.cxs3P = 0;
  }
  function cs3Tick(step, ms) {
    S.cxs3Step = step;
    S.cxs3P = clamp(ms / CS3_DUR[step], 0, 1);
  }
  function cs3Phi() { return clamp(Math.round(S.cxsa == null ? 45 : S.cxsa), -90, 90); }

  function cs3Geo() {
    var narrow = W < 620;
    var rs = Math.max(sliderReserve(), 0);
    var bottom = H - rs - H * 0.06;
    if (narrow) {
      var wy = H * 0.55;
      var wh = Math.max(H * 0.14, Math.min(H * 0.26, bottom - wy));
      return {
        narrow: true,
        cx0: W * 0.5, cy0: H * 0.36,
        R0: Math.min(W * 0.20, H * 0.13),
        wave: { x: W * 0.10, y: wy, w: W * 0.82, h: wh },
        mid: wy + wh * 0.5
      };
    }
    var R0 = Math.min(W * 0.13, H * 0.25);
    var wv = {
      x: W * 0.47, y: H * 0.30,
      w: Math.min(W * 0.46, csRight() - W * 0.49),
      h: Math.max(H * 0.26, Math.min(H * 0.40, bottom - H * 0.30))
    };
    return {
      narrow: false,
      cx0: W * 0.24, cy0: H * 0.52, R0: R0,
      wave: wv, mid: wv.y + wv.h * 0.5
    };
  }
  function cs3CircleBase(g, a) {
    var f = fx();
    csArc(g.cx0, g.cy0, g.R0, 0, -CS_TAU, C.light, a * 0.30, 1.15);
    inkPts([[g.cx0 - g.R0 * 1.22, g.cy0], [g.cx0 + g.R0 * 1.22, g.cy0]], {
      color: C.ink, width: 1, jitter: 0.14, seed: 1921, alpha: a * 0.35
    });
    inkPts([[g.cx0, g.cy0 - g.R0 * 1.22], [g.cx0, g.cy0 + g.R0 * 1.22]], {
      color: C.ink, width: 1, jitter: 0.14, seed: 1925, alpha: a * 0.25
    });
    csDot(g.cx0, g.cy0, Math.max(1.8, 2.2 * f), C.ink, a * 0.75);
  }

  function cs3Draw(a) {
    if (a <= 0.01) return;
    var step = S.cxs3Step | 0;
    var p = S.cxs3P || 0;
    var f = fx(), as = csAs(), ns = csVal();
    var g = cs3Geo();
    var wv = g.wave;
    var x0 = wv.x, x1 = wv.x + wv.w;
    var mid = g.mid;
    var amp = Math.min(wv.h * 0.40, H * 0.085);
    var i, u, N = 110;

    if (step === 0) {
      /* 回る矢印と、横から見た影＝交流の波 */
      var ang = CS_TAU * csCue(p, 0.02, 0.92);
      cs3CircleBase(g, a);
      var dpx = g.cx0 + Math.cos(-ang) * g.R0, dpy = g.cy0 + Math.sin(-ang) * g.R0;
      lineWithArrow(g.cx0, g.cy0, dpx, dpy, C.indigo, Math.max(1.8, 2.2 * f), a);
      text('回る矢印（電圧）', g.cx0, g.cy0 + g.R0 * 1.42, {
        size: as, color: C.indigo, alpha: a, weight: 700, maxWidth: W * 0.4
      });

      if (wv.h >= 8) {
        inkPts([[x0, mid], [x1, mid]], {
          color: C.ink, width: 1.05, jitter: 0.15, seed: 1922, alpha: a * 0.45
        });
        var pts = [];
        for (i = 0; i <= N; i++) {
          u = i / N;
          if (u > ang / CS_TAU) break;
          pts.push([lerp(x0, x1, u), mid - amp * Math.sin(CS_TAU * u)]);
        }
        inkPts(pts, { color: C.indigo, width: Math.max(1.8, 2.2 * f), jitter: 0.18, seed: 1923, alpha: a });
        if (!g.narrow && ang > 0.02) {
          inkPts([[dpx, dpy], [lerp(x0, x1, ang / CS_TAU), mid - amp * Math.sin(ang)]], {
            color: C.indigo, width: 1, jitter: 0.1, seed: 1924, alpha: a * 0.5, dash: [4, 4]
          });
        }
        if (ang > 0.02) {
          csDot(lerp(x0, x1, ang / CS_TAU), mid - amp * Math.sin(ang),
            Math.max(2.6, 3.2 * f), C.indigo, a);
        }
        text('時間', x1, mid + as * 2.0, { size: as, align: 'right', color: C.light, alpha: a });
      }
      csTopStrip(['交流は、複素数平面を回る矢印を横から見た影'], a * csCue(p, 0.2, 0.7));
      csCaption(g.narrow ? ['プラスとマイナスを', '行き来する波']
        : ['プラスとマイナスを行き来する波 ＝ 回転する矢印の影'], a * 0.92);

    } else {
      var isPlay = (step === 2);
      var phiDeg = isPlay ? cs3Phi() : 45;
      var phiRad = phiDeg * CS_DEG;
      var angV = isPlay ? (55 * CS_DEG) : (CS_TAU * csCue(p, 0.04, 0.92));
      var angI = angV - phiRad;
      var rI = g.R0 * 0.78;
      var vx = g.cx0 + Math.cos(-angV) * g.R0, vy = g.cy0 + Math.sin(-angV) * g.R0;
      var ix = g.cx0 + Math.cos(-angI) * rI, iy = g.cy0 + Math.sin(-angI) * rI;

      cs3CircleBase(g, a);
      csArc(g.cx0, g.cy0, rI, 0, -CS_TAU, C.verm, a * 0.14, 1);
      if (Math.abs(phiDeg) >= 3) {
        var arcR = g.R0 * 0.42;
        csArc(g.cx0, g.cy0, arcR, -angV, -angI, C.verm, a * 0.92,
          Math.max(1.5, 1.9 * f));
        if (!g.narrow) {
          var midAng = -(angV + angI) * 0.5;
          text('ズレ ' + csSigned(phiDeg) + '°',
            g.cx0 + Math.cos(midAng) * arcR * 1.55,
            g.cy0 + Math.sin(midAng) * arcR * 1.55, {
              size: as, color: C.verm, alpha: a, weight: 700, maxWidth: W * 0.28
            });
        }
      }
      lineWithArrow(g.cx0, g.cy0, vx, vy, C.indigo, Math.max(1.9, 2.3 * f), a);
      lineWithArrow(g.cx0, g.cy0, ix, iy, C.verm, Math.max(1.9, 2.3 * f), a);
      csDot(vx, vy, Math.max(2.6, 3.2 * f), C.indigo, a);
      csDot(ix, iy, Math.max(2.6, 3.2 * f), C.verm, a);
      text('電圧', vx + Math.cos(-angV) * as * 1.3, vy + Math.sin(-angV) * as * 1.3, {
        size: as, color: C.indigo, alpha: a, weight: 700, maxWidth: W * 0.2
      });
      text('電流', ix + Math.cos(-angI) * as * 1.4, iy + Math.sin(-angI) * as * 1.4, {
        size: as, color: C.verm, alpha: a, weight: 700, maxWidth: W * 0.2
      });
      if (!g.narrow) {
        text('一緒に回る2本の矢印', g.cx0, g.cy0 + g.R0 * 1.44, {
          size: as, color: C.light, alpha: a * 0.92, maxWidth: W * 0.4
        });
      }

      if (wv.h >= 8) {
        inkPts([[x0, mid], [x1, mid]], {
          color: C.ink, width: 1.05, jitter: 0.14, seed: 1901, alpha: a * 0.45
        });
        inkPts([[x0, mid + amp * 1.08], [x0, mid - amp * 1.08]], {
          color: C.ink, width: 1.05, jitter: 0.14, seed: 1902, alpha: a * 0.35
        });
        var maxU = isPlay ? 1.0 : clamp(angV / CS_TAU, 0.02, 1.0);
        var ptsV = [], ptsI = [];
        var lim = Math.max(2, Math.round(N * maxU));
        for (i = 0; i <= lim; i++) {
          u = maxU * i / lim;
          ptsV.push([lerp(x0, x1, u), mid - amp * Math.sin(CS_TAU * u)]);
          ptsI.push([lerp(x0, x1, u), mid - rI * Math.sin(CS_TAU * u - phiRad)]);
        }
        inkPts(ptsV, { color: C.indigo, width: Math.max(1.8, 2.2 * f), jitter: 0.16, seed: 1903, alpha: a });
        inkPts(ptsI, { color: C.verm, width: Math.max(1.8, 2.2 * f), jitter: 0.16, seed: 1904, alpha: a });

        var curU = clamp(angV / CS_TAU, 0, 1);
        var curX = lerp(x0, x1, curU);
        var curVy = mid - amp * Math.sin(angV);
        var curIy = mid - rI * Math.sin(angI);
        if (!g.narrow) {
          inkPts([[vx, vy], [curX, curVy]], {
            color: C.indigo, width: 1, jitter: 0.08, seed: 1905, alpha: a * 0.45, dash: [4, 4]
          });
          inkPts([[ix, iy], [curX, curIy]], {
            color: C.verm, width: 1, jitter: 0.08, seed: 1906, alpha: a * 0.45, dash: [4, 4]
          });
        }
        csDot(curX, curVy, Math.max(2.6, 3.2 * f), C.indigo, a);
        csDot(curX, curIy, Math.max(2.6, 3.2 * f), C.verm, a);

        if (maxU >= 0.65 && Math.abs(phiDeg) >= 5) {
          var peakVu = 0.25;
          var peakIu = ((0.25 + phiDeg / 360) % 1 + 1) % 1;
          var pvx = lerp(x0, x1, peakVu), pix = lerp(x0, x1, peakIu);
          inkPts([[pvx, mid - amp * 1.06], [pvx, mid]], {
            color: C.indigo, width: 1, jitter: 0.08, seed: 1907, alpha: a * 0.45, dash: [3, 4]
          });
          inkPts([[pix, mid - rI * 1.06], [pix, mid]], {
            color: C.verm, width: 1, jitter: 0.08, seed: 1908, alpha: a * 0.5, dash: [3, 4]
          });
          if (Math.abs(pix - pvx) > 10 && Math.abs(pix - pvx) < wv.w * 0.45) {
            lineWithArrow(pvx, mid - amp * 1.14, pix, mid - amp * 1.14, C.verm, 1.3, a * 0.85);
            text('波のズレ', (pvx + pix) / 2, mid - amp * 1.34, {
              size: as, color: C.verm, alpha: a * 0.95, weight: 700, maxWidth: W * 0.25
            });
          }
        }
        text('電圧の波', x1, mid - amp * 1.12,
          { size: as, align: 'right', color: C.indigo, alpha: a, weight: 700, maxWidth: W * 0.3 });
        text('電流の波', x1, mid + amp * 1.16,
          { size: as, align: 'right', color: C.verm, alpha: a, weight: 700, maxWidth: W * 0.3 });
      }

      var stat = Math.abs(phiDeg) < 4 ? '角度のズレ 0° → 2本の波がぴったりそろう！'
        : (phiDeg > 0 ? '角度のズレ +' + phiDeg + '° → 電流の波が少し遅れてついてくる'
          : '角度のズレ ' + phiDeg + '° → 電流の波が少し先へ進む');
      csTopStrip([
        isPlay ? ('波のズレ角 ' + csSigned(phiDeg) + '°（2本の矢印の角度のズレ）')
          : '電圧（藍）と電流（朱）が、角度 45° ズレたまま一緒に回る',
        stat
      ], a);
      if (!isPlay) {
        csCaption(g.narrow ? ['矢印の角度のズレ ＝', '波のタイミングのズレ']
          : ['2本の矢印の「角度のズレ」が、そのまま波のタイミングのズレになる'], a * 0.92);
      }
    }
  }

  /* ================================================================== */
  /* Scene 4：ドローンや飛行機の「揺れ」を止める                          */
  /* ================================================================== */
  function cs4Enter(step) {
    csEnter(4);
    cs4Reset();
    S.cxs4Step = step;
    S.cxs4P = 0;
  }
  function cs4Tick(step, ms) {
    S.cxs4Step = step;
    S.cxs4P = clamp(ms / CS4_DUR[step], 0, 1);
  }
  function cs4Geo() {
    var narrow = W < 620;
    var bottom = H - Math.max(sliderReserve(), 0) - H * 0.10;
    var plane, wave;
    if (narrow) {
      plane = {
        x: W * 0.05, y: H * 0.26, w: W * 0.90,
        h: Math.max(H * 0.24, Math.min(H * 0.30, bottom - H * 0.62))
      };
      wave = {
        x: W * 0.10, y: H * 0.62, w: W * 0.82,
        h: Math.max(H * 0.12, bottom - H * 0.64)
      };
    } else {
      plane = {
        x: W * 0.04, y: H * 0.26, w: W * 0.42,
        h: Math.max(H * 0.34, Math.min(H * 0.52, bottom - H * 0.30))
      };
      wave = {
        x: W * 0.50, y: H * 0.34, w: Math.min(W * 0.44, csRight() - W * 0.50),
        h: Math.max(H * 0.28, Math.min(H * 0.42, bottom - H * 0.38))
      };
    }
    return { narrow: narrow, plane: plane, wave: wave };
  }
  /* 安全な半径1の円（内側＝縮む・外側＝暴走） */
  function csUnitDisk(P, a) {
    var r1 = P.s, as = csAs();
    ctx.save();
    ctx.globalAlpha = a * 0.05;
    ctx.fillStyle = C.verm;
    ctx.fillRect(P.X(P.xmin), P.Y(P.ymax), P.X(P.xmax) - P.X(P.xmin), P.Y(P.ymin) - P.Y(P.ymax));
    ctx.globalAlpha = a * 0.14;
    ctx.fillStyle = C.indigo;
    ctx.beginPath();
    ctx.arc(P.X(0), P.Y(0), r1, 0, CS_TAU);
    ctx.fill();
    ctx.restore();
    csArc(P.X(0), P.Y(0), r1, 0, CS_TAU, C.indigo, a * 0.78, Math.max(1.4, 1.7 * fx()));
    text('安全な円（長さ 1）', P.X(0), P.Y(-1) + as * 1.6, {
      size: as, color: C.indigo, alpha: a * 0.95, weight: 700, maxWidth: W * 0.4
    });
    text('外側：危険（暴走）', P.X(P.xmax) - as * 0.3, P.Y(P.ymax) + as * 1.35, {
      size: as, align: 'right', color: C.verm, alpha: a * 0.9, weight: 700, maxWidth: W * 0.34
    });
  }
  /* 離散かけ算の揺れ波形：r^n cos(n·deg) を右パネルに描く */
  function csDecayWave(box, a, rVal, degStep, color, frac, opt) {
    opt = opt || {};
    var i, u, pts = [];
    if (box.h < 8) return;
    var mid = box.y + box.h * 0.5;
    var amp = Math.min(box.h * 0.34, H * 0.085);
    var x0 = box.x, x1 = box.x + box.w;
    var steps = 12;
    var norm = rVal > 1 ? Math.pow(rVal, steps * 0.72) : 1.0;
    if (opt.axis !== false) {
      inkPts([[x0, mid], [x1, mid]], {
        color: C.ink, width: 1.05, jitter: 0.14, seed: 1961, alpha: a * 0.42
      });
    }
    var N = 110, lim = Math.max(2, Math.round(N * clamp(frac, 0, 1)));
    for (i = 0; i <= lim; i++) {
      u = clamp(frac, 0, 1) * i / lim;
      var n = u * steps;
      var val = Math.pow(rVal, n) / norm * Math.cos(n * degStep * CS_DEG);
      pts.push([lerp(x0, x1, u), mid - amp * clamp(val, -1.25, 1.25)]);
    }
    inkPts(pts, {
      color: color, width: Math.max(1.7, 2.1 * fx()), jitter: 0.16,
      seed: opt.seed || 1962, alpha: a
    });
    if (opt.dots) {
      for (i = 0; i <= steps; i++) {
        u = i / steps;
        if (u > clamp(frac, 0, 1) + 0.001) break;
        var val2 = Math.pow(rVal, i) / norm * Math.cos(i * degStep * CS_DEG);
        csDot(lerp(x0, x1, u), mid - amp * clamp(val2, -1.25, 1.25),
          Math.max(2.2, 2.8 * fx()), color, a);
      }
    }
  }

  function cs4Draw(a) {
    if (a <= 0.01) return;
    var step = S.cxs4Step | 0;
    var p = S.cxs4P || 0;
    var f = fx(), as = csAs(), ns = csVal();
    var g = cs4Geo();
    var i;

    if (step === 0) {
      var b = g.plane;
      var P = csBox(-1.65, 1.65, -1.55, 1.55, b.x, b.y, b.w, b.h);
      csUnitDisk(P, a);
      csAxes(P, a, { seed: 1971 });

      var isSafe = (p < 0.72);
      var subP = isSafe ? csCue(p, 0.03, 0.68) : csCue(p, 0.74, 0.98);
      var rVal = isSafe ? 0.82 : 1.16;
      var degStep = 45;
      var col = isSafe ? C.indigo : C.verm;

      var wx = rVal * Math.cos(degStep * CS_DEG), wy = rVal * Math.sin(degStep * CS_DEG);
      lineWithArrow(P.X(0), P.Y(0), P.X(wx), P.Y(wy), col, Math.max(1.8, 2.2 * f), a);
      csDot(P.X(wx), P.Y(wy), Math.max(3.2, 4.0 * f), col, a);
      text('長さ ' + csFmt(rVal, 2), P.X(wx) + (g.narrow ? 0 : as * 0.6), P.Y(wy) - as * 1.1, {
        size: as, align: g.narrow ? 'center' : 'left', color: col, alpha: a,
        weight: 700, maxWidth: b.w * 0.55
      });

      var nMax = isSafe ? 10 : 7;
      var nShow = Math.max(1, Math.round(nMax * subP));
      var spiral = [];
      for (var k = 0; k <= nShow; k++) {
        var rk = Math.pow(rVal, k);
        var ak = k * degStep * CS_DEG;
        spiral.push([P.X(rk * Math.cos(ak)), P.Y(rk * Math.sin(ak))]);
      }
      ctx.save();
      ctx.beginPath();
      ctx.rect(b.x, b.y, b.w, b.h);
      ctx.clip();
      inkPts(spiral, { color: col, width: Math.max(1.4, 1.7 * f), jitter: 0.12, seed: 1972, alpha: a * 0.88 });
      for (k = 0; k <= nShow; k++) {
        csDot(spiral[k][0], spiral[k][1], k === nShow ? 3.4 : 2.2, col, a * 0.9);
      }
      ctx.restore();

      if (!g.narrow) {
        var brY = g.wave.y + g.wave.h * 0.5;
        lineWithArrow(g.plane.x + g.plane.w + W * 0.004, brY, g.wave.x - W * 0.006, brY,
          C.light, Math.max(1.3, 1.6 * f), a * 0.85);
        text('1歩ごとの揺れ＝複素数を1回掛ける',
          (g.plane.x + g.plane.w + g.wave.x) * 0.5, g.wave.y - as * 1.6, {
            size: as, color: C.ink, alpha: a * 0.92, weight: 700, maxWidth: W * 0.46
          });
      } else {
        text('1歩ごとの揺れ＝複素数を1回掛ける', W * 0.5, g.wave.y - as * 1.1, {
          size: as, color: C.ink, alpha: a * 0.92, weight: 700, maxWidth: W * 0.9
        });
      }

      csDecayWave(g.wave, a, rVal, degStep, col, subP, { dots: true, seed: 1973 });
      if (g.wave.h >= 8) {
        text(isSafe ? '揺れがどんどん縮んで静まる！' : '揺れがどんどん広がって暴走！',
          g.wave.x + g.wave.w * 0.5, g.wave.y + g.wave.h + as * 1.2, {
            size: ns, color: col, alpha: a, weight: 700, maxWidth: g.wave.w
          });
      }
      csTopStrip([
        '1歩ごとに掛ける複素数の長さ r = ' + csFmt(rVal, 2) + (isSafe ? '（1より小さい）' : '（1より大きい）'),
        isSafe ? '円の内側：掛けるたびに縮む → 揺れは静まる（安全）'
          : '円の外側：掛けるたびに広がる → 揺れが暴走する（危険）'
      ], a);
      csCaption(g.narrow ? ['長さ 1 未満なら縮んで安全', '1 を超えると暴走']
        : ['長さが 1 より小さければ縮んで静まり、1 より大きいと暴走する'], a * 0.92);

    } else {
      /* 安全円の内側で、長さが小さいほど早く静まる */
      var b1 = g.plane;
      var P1 = csBox(-1.45, 1.45, -1.40, 1.40, b1.x, b1.y, b1.w, b1.h);
      csUnitDisk(P1, a);
      csAxes(P1, a, { seed: 1981 });
      var items = [
        { r: 0.88, deg: 42, col: C.verm, label: '0.88（ゆっくり）' },
        { r: 0.72, deg: 52, col: C.indigo, label: '0.72（ちょうどよい）' },
        { r: 0.50, deg: 62, col: C.ink, label: '0.50（すぐ静まる）' }
      ];
      var rv;
      for (i = 0; i < 3; i++) {
        rv = csCue(p, 0.05 + i * 0.16, 0.30 + i * 0.16);
        if (rv <= 0.01) continue;
        var it = items[i];
        var px1 = P1.X(it.r * Math.cos(it.deg * CS_DEG));
        var py1 = P1.Y(it.r * Math.sin(it.deg * CS_DEG));
        lineWithArrow(P1.X(0), P1.Y(0), px1, py1, it.col,
          Math.max(1.4, 1.7 * f), a * rv * 0.85);
        csDot(px1, py1, Math.max(3.0, 3.6 * f), it.col, a * rv);
        text('r=' + csFmt(it.r, 2), px1 + (g.narrow ? 0 : as * 0.5), py1 - as * 0.85, {
          size: as, align: g.narrow ? 'center' : 'left', color: it.col, alpha: a * rv,
          weight: 700, maxWidth: b1.w * 0.5
        });
      }
      for (i = 0; i < 3; i++) {
        rv = csCue(p, 0.10 + i * 0.18, 0.56 + i * 0.18);
        if (rv <= 0.01) continue;
        csDecayWave(g.wave, a * rv, items[i].r, items[i].deg, items[i].col, rv, {
          axis: i === 0, seed: 1983 + i
        });
      }
      if (g.wave.h >= 8) {
        text('長さが小さいほど早く静まる',
          g.wave.x + g.wave.w * 0.5, g.wave.y + g.wave.h + as * 1.15, {
            size: as, color: C.ink, alpha: a * 0.92, weight: 700, maxWidth: g.wave.w
          });
      }
      csTopStrip([
        '安全な円の内側で、長さが小さいほど揺れは早く静まる',
        'r = 0.88 ／ 0.72 ／ 0.50（小さいほど早く静まる）'
      ], a * csCue(p, 0.15, 0.6));
      csCaption(g.narrow ? ['安全な円の内側に収めるのが', '制御設計の仕事']
        : ['ロボットや飛行機の制御は、この複素数を安全な円の内側に収める仕事'], a * 0.92);
    }
  }

  /* ================================================================== */
  /* Scene 5：まとめ                                                     */
  /* ================================================================== */
  function cs5Enter(step) {
    csEnter(5);
    cs5Reset();
    S.cxs5Step = step;
    S.cxs5P = 0;
  }
  function cs5Tick(step, ms) {
    S.cxs5Step = step;
    S.cxs5P = clamp(ms / CS5_DUR[step], 0, 1);
  }

  /* まとめカードの小さな線画 */
  function csCardGlyph(kind, x, y, s, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = Math.max(1.1, 1.3 * fx());
    ctx.lineCap = 'round';
    var i, t, px, py;
    if (kind === 0) {
      /* 回転の矢印 */
      ctx.beginPath();
      ctx.arc(x, y, s * 0.7, -Math.PI * 0.9, -Math.PI * 0.1);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + s * 0.10, y - s * 0.72);
      ctx.lineTo(x + s * 0.36, y - s * 0.58);
      ctx.lineTo(x + s * 0.10, y - s * 0.38);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x + s * 0.7, y, Math.max(1.2, s * 0.12), 0, CS_TAU);
      ctx.fillStyle = C.verm;
      ctx.fill();
    } else if (kind === 1) {
      /* 2本の波（ズレ） */
      for (var w = 0; w < 2; w++) {
        ctx.beginPath();
        ctx.strokeStyle = w === 0 ? C.indigo : C.verm;
        for (i = 0; i <= 18; i++) {
          t = i / 18;
          px = x - s * 0.9 + t * s * 1.8;
          py = y + (w - 0.5) * s * 0.7 - Math.sin(t * CS_TAU + w * 0.9) * s * 0.24;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
    } else {
      /* 安全円と内側の点 */
      ctx.beginPath();
      ctx.arc(x, y, s * 0.72, 0, CS_TAU);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x - s * 0.2, y + s * 0.1, Math.max(1.4, s * 0.14), 0, CS_TAU);
      ctx.fillStyle = C.indigo;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x + s * 0.85, y - s * 0.75, Math.max(1.2, s * 0.10), 0, CS_TAU);
      ctx.fillStyle = C.verm;
      ctx.fill();
    }
    ctx.restore();
  }

  function csCard(x, y, w, h, title, sub, kind, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = 'rgba(34,34,34,0.26)';
    ctx.lineWidth = Math.max(1, 1.1 * fx());
    roundRectPath(x, y, w, h, Math.min(10, w * 0.06));
    ctx.stroke();
    ctx.restore();
    var gs = Math.min(w, h) * 0.21;
    csCardGlyph(kind, x + w * 0.17, y + h * 0.36, gs, alpha);
    var tsz = Math.max(13, Math.min(csTitle(), w * 0.15));
    text(title, x + w * 0.32, y + h * 0.34, {
      size: tsz, weight: 700, align: 'left', alpha: alpha, maxWidth: w * 0.64
    });
    text(sub, x + w * 0.32, y + h * 0.66, {
      size: csNote(), align: 'left', alpha: alpha * 0.9, color: C.light, maxWidth: w * 0.64
    });
  }

  function cs5Draw(a) {
    if (a <= 0.01) return;
    var step = S.cxs5Step | 0;
    var p = S.cxs5P || 0;
    var f = fx(), as = csAs(), ns = csVal();
    var narrow = W < 620;
    var i;

    if (step === 0) {
      /* 回転矢印 ＋ 3カード */
      csHeading('3つの場面、1つの仕組み', a * 0.95);

      var Rm = Math.min(W * (narrow ? 0.10 : 0.075), H * (narrow ? 0.09 : 0.14));
      var mx = narrow ? W * 0.5 : W * 0.17;
      var my = narrow ? H * 0.28 : H * 0.52;
      var rot = CS_TAU * csCue(p, 0.02, 0.85);
      csArc(mx, my, Rm, 0, -CS_TAU, C.light, a * 0.28, 1.1);
      csArc(mx, my, Rm, 0, -Math.min(rot, CS_TAU) * 0.98, C.verm, a * 0.9,
        Math.max(1.7, 2.1 * f));
      var tipx = mx + Math.cos(-rot) * Rm, tipy = my + Math.sin(-rot) * Rm;
      lineWithArrow(mx, my, tipx, tipy, C.indigo, Math.max(1.6, 2.0 * f), a);
      csDot(mx, my, Math.max(1.8, 2.2 * f), C.ink, a * 0.7);
      if (!narrow) {
        text('回転＝かけ算', mx, my + Rm * 1.55, {
          size: as, color: C.verm, alpha: a * 0.95, weight: 700, maxWidth: W * 0.3
        });
      }

      var titles = ['図形を回す', '波のズレを読む', '揺れを止める'];
      var subs = ['かけ算で回転', '角度でズレ', '長さで安全'];
      if (narrow) {
        var cw = W * 0.86, ch = H * 0.145, gap = H * 0.028;
        for (i = 0; i < 3; i++) {
          var cy = H * 0.40 + i * (ch + gap);
          csCard(W * 0.07, cy, cw, ch, titles[i], subs[i], i,
            a * csCue(p, 0.18 + i * 0.16, 0.42 + i * 0.16));
        }
      } else {
        var gapX = W * 0.018;
        var cardW = (W * 0.60 - gapX * 2) / 3;
        var cardH = H * 0.34;
        var cy0 = H * 0.36;
        for (i = 0; i < 3; i++) {
          csCard(W * 0.34 + i * (cardW + gapX), cy0, cardW, cardH, titles[i], subs[i], i,
            a * csCue(p, 0.18 + i * 0.16, 0.42 + i * 0.16));
        }
      }
      if (!narrow) {
        csCaption(['図形・波・揺れのどれも、「伸び縮みと回転のかけ算」で見通せる'],
          a * csCue(p, 0.45, 0.8) * 0.92);
      }

    } else {
      /* 締め：複素平面の円と90°回転弧 */
      csHeading('複素数 ＝ 伸び縮みと回転の数', a * 0.95);
      var ccx = narrow ? W * 0.5 : W * 0.29;
      var ccy = narrow ? H * 0.45 : H * 0.52;
      var R = Math.min(W * (narrow ? 0.20 : 0.115), H * (narrow ? 0.14 : 0.23));
      var tan = easeInOutCubic(csCue(p, 0.10, 0.78));
      var angEnd = -Math.PI / 2 * tan;

      inkPts([[ccx - R * 1.32, ccy], [ccx + R * 1.32, ccy]], {
        color: C.ink, width: 1.05, jitter: 0.15, seed: 1991, alpha: a * 0.5
      });
      inkPts([[ccx, ccy - R * 1.32], [ccx, ccy + R * 1.32]], {
        color: C.ink, width: 1.05, jitter: 0.15, seed: 1992, alpha: a * 0.5
      });
      csArc(ccx, ccy, R, 0, -CS_TAU, C.light, a * 0.32, 1.1);
      csArc(ccx, ccy, R, 0, Math.min(angEnd, -0.002), C.verm, a,
        Math.max(1.9, 2.4 * f));
      var px = ccx + Math.cos(angEnd) * R, py = ccy + Math.sin(angEnd) * R;
      csDot(px, py, Math.max(3.0, 3.8 * f), C.verm, a * clamp(tan * 1.6, 0, 1));
      csDot(ccx + R, ccy, Math.max(2.2, 2.8 * f), C.ink, a * 0.7);
      csDot(ccx, ccy - R, Math.max(2.4, 3.0 * f), C.indigo, a * 0.9);
      csDot(ccx - R, ccy, Math.max(2.2, 2.8 * f), C.verm, a * 0.85);
      text('1', ccx + R + as * 0.4, ccy + as * 1.4, { size: as, color: C.light, alpha: a });
      text('i', ccx + as * 0.9, ccy - R - as * 0.5,
        { size: as, color: C.indigo, alpha: a, weight: 700 });
      text('−1', ccx - R - as * 0.4, ccy + as * 1.4,
        { size: as, color: C.verm, alpha: a, weight: 700 });
      if (tan > 0.35) {
        text('+90°', ccx + Math.cos(-Math.PI / 4) * R * 0.62,
          ccy + Math.sin(-Math.PI / 4) * R * 0.62, {
            size: as, color: C.verm, alpha: a * clamp((tan - 0.35) / 0.4, 0, 1),
            weight: 700, maxWidth: W * 0.2
          });
      }

      if (narrow) {
        text('1 × i = i  （90° 回転）', W * 0.5, H * 0.665, {
          size: ns, weight: 700, alpha: a * clamp((tan - 0.3) / 0.4, 0, 1), maxWidth: W * 0.9
        });
        text('i × i = −1  （180° 回転）', W * 0.5, H * 0.735, {
          size: ns, weight: 700, color: C.verm,
          alpha: a * clamp((tan - 0.55) / 0.4, 0, 1), maxWidth: W * 0.9
        });
        text('かけ算1つで、向きを変える', W * 0.5, H * 0.84, {
          size: csNote(), alpha: a * clamp((tan - 0.7) / 0.3, 0, 1), color: C.light,
          maxWidth: W * 0.9
        });
      } else {
        var ex = W * 0.58;
        text('1 × i = i', ex, H * 0.42, {
          size: ns + 2, weight: 700, align: 'left',
          alpha: a * clamp((tan - 0.25) / 0.4, 0, 1), maxWidth: W * 0.38
        });
        text('（90° 回転）', ex, H * 0.475, {
          size: as, align: 'left', color: C.light,
          alpha: a * clamp((tan - 0.35) / 0.4, 0, 1), maxWidth: W * 0.38
        });
        text('i × i = −1', ex, H * 0.57, {
          size: ns + 2, weight: 700, align: 'left', color: C.verm,
          alpha: a * clamp((tan - 0.55) / 0.4, 0, 1), maxWidth: W * 0.38
        });
        text('（90° × 2 ＝ 180°）', ex, H * 0.625, {
          size: as, align: 'left', color: C.light,
          alpha: a * clamp((tan - 0.62) / 0.4, 0, 1), maxWidth: W * 0.38
        });
        text('かけ算1つで、向きを変える', ex, H * 0.73, {
          size: csNote(), align: 'left', color: C.ink,
          alpha: a * clamp((tan - 0.72) / 0.3, 0, 1), maxWidth: W * 0.4
        });
      }
    }
  }

  /* ================================================================== */
  /* 体験（cxs_r / cxs_a）の状態とプロンプト                              */
  /* ================================================================== */
  function cs2SetTheta(v) {
    var d = Math.round(v / 5) * 5;
    d = ((d % 360) + 360) % 360;
    S.cxsr = d;
    if (nValue) nValue.textContent = d + '°';
  }
  function cs3SetX(v) {
    var deg = clamp(Math.round(v / 5) * 5, -90, 90);
    S.cxsa = deg;
    if (nValue) nValue.textContent = csSigned(deg) + '°';
  }

  function csPromptText() {
    var k = promptKind();
    if (k === 'cxs_r') {
      var th = ((S.cxsr % 360) + 360) % 360;
      var c = Math.cos(th * CS_DEG), s = Math.sin(th * CS_DEG);
      return '回転角 ' + th + '° ／ w = ' + csFmt(c, 2) +
        (s >= 0 ? ' + ' : ' − ') + csFmt(Math.abs(s), 2) + 'i';
    }
    if (k === 'cxs_a') {
      var phi = cs3Phi();
      var st = Math.abs(phi) < 4 ? '波がそろう' : (phi > 0 ? '電流が遅れる' : '電流が進む');
      return '波のズレ角 ' + csSigned(phi) + '° ／ ' + st;
    }
    return '';
  }

  function csSyncReadout() {
    if (!readoutEl) return;
    var want = csPromptText();
    if (!want) return;
    if (readoutEl.textContent !== want) readoutEl.textContent = want;
  }

  /* 事例図鑑用の簡易アイコン（厳密版が未登録のときのフォールバック） */
  function csExGlyphFallback(c, x, y, s) {
    if (!c) return;
    c.save();
    c.strokeStyle = C.ink;
    c.lineWidth = Math.max(1.1, 1.3 * fx());
    c.beginPath();
    c.arc(x, y, s * 0.62, 0, CS_TAU);
    c.stroke();
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x, y - s * 0.62);
    c.stroke();
    c.beginPath();
    c.arc(x, y, s * 0.62, -Math.PI * 0.5, 0);
    c.stroke();
    c.beginPath();
    c.arc(x + s * 0.62, y, Math.max(1.1, s * 0.10), 0, CS_TAU);
    c.fillStyle = C.verm;
    c.fill();
    c.restore();
  }

  var CS_PROMPTS = {
    cxs_r: {
      title: '回転角を動かしてみよう',
      hint: 'スライダー（または ← → キー）で角度を変えると、三角形が原点を中心に回ります。形は変わらず、向きだけが変わることに注目しましょう。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: '回転角 θ',
        min: 0, max: 360, step: 5,
        get: function () { return S.cxsr; },
        set: function (v) { cs2SetTheta(v); },
        format: function (v) { return String(Math.round(v)); },
        valueText: function () { return csPromptText(); }
      },
      onShow: function () { if (nValue) nValue.textContent = String(Math.round(S.cxsr)) + '°'; },
      readout: function () { csSyncReadout(); }
    },
    cxs_a: {
      title: '波のズレを動かしてみよう',
      hint: 'スライダー（または ← → キー）で波のズレ角を動かすと、2本の矢印の角度のズレと、右の2本の波のタイミングのズレが同時に変わります。0°にすると波の山がぴったりそろいます。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: '波のズレ角',
        min: -90, max: 90, step: 5,
        get: function () { return cs3Phi(); },
        set: function (v) { cs3SetX(v); },
        format: function (v) { return String(Math.round(v)); },
        valueText: function () { return csPromptText(); }
      },
      onShow: function () {
        var d = cs3Phi();
        if (nValue) nValue.textContent = csSigned(d) + '°';
      },
      readout: function () { csSyncReadout(); }
    }
  };

  /* ================================================================== */
  /* 14ステップ（DESIGN.md §5 のセリフ・dur をそのまま）                  */
  /* ================================================================== */
  var STEPS_COMPLEX_STD = [
    /* ---- Scene 1：複素数ってざっくり何？ ---- */
    {
      id: 'cxs1-def', unit: 'complex_std', scene: 1, dur: 10500, voiceAt: 0.25,
      speech: '複素数は、ざっくり言うと「伸び縮みと回転を、たった一回のかけ算で表すための数」です。ふつうの数でも、一にマイナス一を掛けると反対側のマイナス一へ、ちょうど百八十度くるっと半回転します。',
      enter: function () { cs1Enter(0); },
      tick: function (p, ms) { cs1Tick(0, ms); }
    },
    {
      id: 'cxs1-i', unit: 'complex_std', scene: 1, dur: 8500, voiceAt: 0.25,
      speech: '2回掛けてマイナス1になる「虚数 i 」は、存在しない不思議な数ではなく、ちょうど半分の「90度回転の合図」なんです。',
      enter: function () { cs1Enter(1); },
      tick: function (p, ms) { cs1Tick(1, ms); }
    },
    {
      id: 'cxs1-plane', unit: 'complex_std', scene: 1, dur: 9000, voiceAt: 0.25,
      speech: '数を1本の線から平面の地図に広げたのが複素数。これで、大きさだけでなく「角度と回転」もふつうの計算のように扱えるようになりました。',
      enter: function () { cs1Enter(2); },
      tick: function (p, ms) { cs1Tick(2, ms); }
    },
    {
      id: 'cxs1-bridge', unit: 'complex_std', scene: 1, dur: 7500, voiceAt: 0.25,
      speech: '難しい計算ルールは覚えなくて大丈夫。「複素数のかけ算イコール伸び縮みと回転」とだけ知っていれば、世の中の活躍が一気に見えてきます。',
      enter: function () { cs1Enter(3); },
      tick: function (p, ms) { cs1Tick(3, ms); }
    },
    /* ---- Scene 2：ゲームやCGで図形をなめらかに回す ---- */
    {
      id: 'cxs2-rot', unit: 'complex_std', scene: 2, dur: 9500, voiceAt: 0.25,
      speech: '長さが1の複素数を図形のすべての点に掛けるだけで、形や大きさを変えずに、好きな角度へまとめて回転できます。',
      enter: function () { cs2Enter(0); },
      tick: function (p, ms) { cs2Tick(0, ms); }
    },
    {
      id: 'cxs2-play', unit: 'complex_std', scene: 2, dur: 6000, voiceAt: 0.25,
      interactive: true, interactiveKind: 'cxs_r',
      speech: '回転角のスライダーを動かして、かけ算1つで図形がなめらかに回る様子を確かめてみましょう。',
      enter: function () { cs2Enter(1); },
      tick: function (p, ms) { cs2Tick(1, ms); }
    },
    {
      id: 'cxs2-3d', unit: 'complex_std', scene: 2, dur: 9500, voiceAt: 0.25,
      speech: '回転を2回続けるのも、ただ続けて掛けるだけ。3Dゲームのカメラや宇宙船が途中で引っかからず滑らかに向きを変えられるのも、この回転のかけ算を立体に広げた仕組みのおかげです。',
      enter: function () { cs2Enter(2); },
      tick: function (p, ms) { cs2Tick(2, ms); }
    },
    /* ---- Scene 3：電気や電波の「波のズレ」を矢印で計算 ---- */
    {
      id: 'cxs3-wave', unit: 'complex_std', scene: 3, dur: 9500, voiceAt: 0.25,
      speech: 'コンセントの電気やWi-Fiの電波は、行ったり来たりする波です。実はこれ、平面上をぐるぐる回る矢印を横から見た影とまったく同じ動きなんです。',
      enter: function () { cs3Enter(0); },
      tick: function (p, ms) { cs3Tick(0, ms); }
    },
    {
      id: 'cxs3-shift', unit: 'complex_std', scene: 3, dur: 10500, voiceAt: 0.25,
      speech: '電気の波どうしにタイミングのズレがあると計算がとても面倒ですが、複素数の矢印に直せば、ただの「角度のズレ」として一目で計算できます。',
      enter: function () { cs3Enter(1); },
      tick: function (p, ms) { cs3Tick(1, ms); }
    },
    {
      id: 'cxs3-play', unit: 'complex_std', scene: 3, dur: 6000, voiceAt: 0.25,
      interactive: true, interactiveKind: 'cxs_a',
      speech: 'スライダーを動かして、矢印の角度のズレと、右の波のタイミングのズレが連動する様子を確かめてみましょう。',
      enter: function () { cs3Enter(2); },
      tick: function (p, ms) { cs3Tick(2, ms); }
    },
    /* ---- Scene 4：ドローンや飛行機の「揺れ」を止める ---- */
    {
      id: 'cxs4-shrink', unit: 'complex_std', scene: 4, dur: 12500, voiceAt: 0.25,
      speech: '飛行機やドローンが風で揺れたとき、行ったり来たりする揺れは回る矢印で表せるので、次の瞬間の揺れを「複素数を一回掛ける」ことで計算できます。掛ける複素数の長さが一より小さければ揺れは毎回縮んで止まり、一より大きいと毎回広がって暴走してしまうんです。',
      enter: function () { cs4Enter(0); },
      tick: function (p, ms) { cs4Tick(0, ms); }
    },
    {
      id: 'cxs4-safe', unit: 'complex_std', scene: 4, dur: 10000, voiceAt: 0.25,
      speech: '機体の揺れのクセを表す複素数が、必ずこの「安全な円の内側」に収まるように設計する。見えない揺れを安全な図形で見える化できるのが、複素数の強みなんです。',
      enter: function () { cs4Enter(1); },
      tick: function (p, ms) { cs4Tick(1, ms); }
    },
    /* ---- Scene 5：まとめ ---- */
    {
      id: 'cxs5-recap', unit: 'complex_std', scene: 5, dur: 9500, voiceAt: 0.25,
      speech: '図形をなめらかに回すことも、電気や電波の波を操ることも、ドローンの揺れを止めることも。すべて「伸び縮みと回転のかけ算」という1つの仕組みでつながっていました。',
      enter: function () { cs5Enter(0); },
      tick: function (p, ms) { cs5Tick(0, ms); }
    },
    {
      id: 'cxs5-close', unit: 'complex_std', scene: 5, dur: 8000, voiceAt: 0.25,
      speech: '「存在しない数」と思われがちな虚数や複素数ですが、実は回転と波の世界を一番シンプルに操るための実用的な道具なのです。',
      enter: function () { cs5Enter(1); },
      tick: function (p, ms) { cs5Tick(1, ms); }
    }
  ];

  /* ================================================================== */
  /* 登録                                                                */
  /* ================================================================== */
  csResetAll();

  registerExternalUnit({
    key: 'complex_std',
    order: 15,
    hiddenCard: true,
    title: '複素数 — 「伸び縮みと回転」を1回のかけ算にする道具',
    short: '複素数',
    sceneTitles: {
      1: '複素数ってざっくり何？',
      2: 'ゲームやCGで図形をなめらかに回す',
      3: '電気や電波の「波のズレ」を矢印で計算',
      4: 'ドローンや飛行機の「揺れ」を止める',
      5: 'まとめ：回転と波を操る道具'
    },
    total: 5,
    endTitle: '伸び縮みと回転を、たった1回のかけ算に',
    endText: '図形をなめらかに回すことも、電気や電波の波を操ることも、ドローンの揺れを止めることも。すべて「伸び縮みと回転のかけ算」という1つの仕組みでつながっていました。',
    canvasLabel: '紙に描いた手描き風のアニメーション。数直線の半回転と90度回転、複素数平面、かけ算で回る三角形、交流の矢印と波、安全な円の中の揺れの減衰、まとめのカードを5つのシーンで表示します。',
    /* 厳密版（complex）の事例図鑑アイコンをそのまま使う。未登録なら簡易フォールバック */
    exGlyph: function () {
      var u = UNITS.complex;
      if (u && typeof u.exGlyph === 'function') {
        return u.exGlyph.apply(this, arguments);
      }
      return csExGlyphFallback.apply(this, arguments);
    },
    steps: STEPS_COMPLEX_STD,
    audioMs: { 'cxs1-def': 16593, 'cxs1-i': 9440, 'cxs1-plane': 11620, 'cxs1-bridge': 11066, 'cxs2-rot': 8934, 'cxs2-play': 6860, 'cxs2-3d': 14650, 'cxs3-wave': 12296, 'cxs3-shift': 11694, 'cxs3-play': 8536, 'cxs4-shrink': 22055, 'cxs4-safe': 12430, 'cxs5-recap': 13071, 'cxs5-close': 11109 },
    prompts: CS_PROMPTS,
    draw: function () {
      if (S.cxs1A > 0.01) cs1Draw(S.cxs1A);
      if (S.cxs2A > 0.01) cs2Draw(S.cxs2A);
      if (S.cxs3A > 0.01) cs3Draw(S.cxs3A);
      if (S.cxs4A > 0.01) cs4Draw(S.cxs4A);
      if (S.cxs5A > 0.01) cs5Draw(S.cxs5A);
    },
    resetState: function () { csResetAll(); },
    resetStep: function (st) { csResetStep(st); },
    alphas: [
      ['cxs1A', 'cxs1AT'], ['cxs2A', 'cxs2AT'], ['cxs3A', 'cxs3AT'],
      ['cxs4A', 'cxs4AT'], ['cxs5A', 'cxs5AT']
    ]
  });
}());
