/* ================================================================== */
/* 単元15（標準版）「二次曲線 — 円錐の切り口から生まれた3兄弟」          */
/*   src/units/std-15-conic.js                                          */
/*   厳密版 conic.js とは完全に分離したキー・状態・プロンプトを使う。      */
/*   （key: conic_std / S.cns* / ステップID cns1-*〜cns5-* /           */
/*     プロンプト cns_cone・cns_tdiff / アルファ S.cns1A〜S.cns5A）       */
/*   離心率の用語・双曲線の漸近線・極座標・カージオイド・螺旋は扱わず、   */
/*   「円錐の切り口」と「焦点からの距離のルール」の2本柱で展開する。      */
/*   build.mjs が template.html の IIFE 内へ結合する独立した断片。        */
/*   外側とは registerExternalUnit だけでつながる。                      */
/* ================================================================== */
(function () {
  'use strict';

  var CNS_TAU = Math.PI * 2;

  /* ------------------------------------------------------------------ */
  /* 音声の実測長（ビルド後に generate-tts.py が自動更新する。手で書換不可）*/
  /* ------------------------------------------------------------------ */
  var STD_AUDIO_MS = {
    /*__AUTO_AUDIO_MS__*/
    'cns1-hook': 27780,
    'cns1-cone': 32230,
    'cns1-play': 17160,
    'cns2-string': 29460,
    'cns2-orbit': 28700,
    'cns2-reflect': 36310,
    'cns3-dish': 35601,
    'cns3-light': 26910,
    'cns4-diff': 39270,
    'cns4-play': 15140,
    'cns4-locate': 23250,
    'cns5-wrap': 37620,
  };

  /* ------------------------------------------------------------------ */
  /* 各ステップの設計尺（tick の進み具合を ms から決めるための定数）       */
  /* 非体験ステップは dur を実音声（audioMs）以下に下げ、slot = audioSlot */
  /* になるよう統一する（末尾無音フリーズの解消）。体験ステップは従来尺。 */
  /* ------------------------------------------------------------------ */
  var C1_DUR = [26780, 31230, 19000];
  var C2_DUR = [28460, 27700, 35310];
  var C3_DUR = [34601, 25910];
  var C4_DUR = [38270, 18000, 22250];
  var C5_DUR = [36620];

  /* ------------------------------------------------------------------ */
  /* 小道具（文字サイズは 1280 で 軸11px・数値14px・見出し16px を守る）    */
  /* ------------------------------------------------------------------ */
  function csNarrow() { return W < 560; }
  function csCue(p, a, b) { return clamp((p - a) / ((b - a) || 1), 0, 1); }
  function csLW() { return Math.max(1.3, 1.45 * fx()); }
  function csAs() { return fsAxis(); }
  function csNote() { return fsNote(); }
  function csVal() { return fsValue(); }
  function csTitle() { return fsTitle(); }
  function csRight() {
    var x = W - (csNarrow() ? 54 : 58);
    return (typeof qSafeRight === 'function') ? qSafeRight(x) : x;
  }
  function csReserve() {
    return (typeof sliderReserve === 'function') ? sliderReserve() : 0;
  }
  function csFmt(v, n) { return Number(v).toFixed(n == null ? 1 : n); }

  function csDot(x, y, r, color, a) {
    if (a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, Math.max(1.2, r), 0, CNS_TAU);
    ctx.fill();
    ctx.restore();
  }

  /* 焦点が「光る」ための淡いハロー（時間に依存せず決定的） */
  function csGlow(x, y, r, color, a) {
    if (a <= 0.01 || r <= 0.4) return;
    ctx.save();
    ctx.fillStyle = color;
    ctx.globalAlpha = a * 0.16;
    ctx.beginPath();
    ctx.arc(x, y, r * 2.9, 0, CNS_TAU);
    ctx.fill();
    ctx.globalAlpha = a * 0.26;
    ctx.beginPath();
    ctx.arc(x, y, r * 1.8, 0, CNS_TAU);
    ctx.fill();
    ctx.restore();
  }

  function csPoly(pts, a, opt) {
    if (!pts || pts.length < 2 || a <= 0.01) return;
    opt = opt || {};
    inkPts(pts, {
      color: opt.color || C.ink,
      width: opt.width == null ? csLW() : opt.width,
      jitter: opt.jitter == null ? 0.25 : opt.jitter,
      seed: opt.seed || 41,
      alpha: a,
      dash: opt.dash
    });
  }

  function csLine(x1, y1, x2, y2, a, opt) {
    csPoly([[x1, y1], [x2, y2]], a, opt);
  }

  function csArc(cx, cy, r, a0, a1, color, a, width) {
    if (a <= 0.01 || r <= 0.5) return;
    var pts = [], N = Math.max(10, Math.round(Math.abs(a1 - a0) / 0.10)), i, t;
    for (i = 0; i <= N; i++) {
      t = a0 + (a1 - a0) * i / N;
      pts.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]);
    }
    csPoly(pts, a, {
      color: color || C.verm, width: width == null ? csLW() : width,
      seed: 67, jitter: 0.15
    });
  }

  function csEllipsePts(cx, cy, rx, ry, n) {
    var pts = [], i, t, N = n || 84;
    for (i = 0; i <= N; i++) {
      t = CNS_TAU * i / N;
      pts.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]);
    }
    return pts;
  }

  function csEllipse(cx, cy, rx, ry, a, opt) {
    if (a <= 0.01 || rx <= 0.4 || ry <= 0.4) return;
    opt = opt || {};
    csPoly(csEllipsePts(cx, cy, rx, ry, opt.n || 84), a, {
      color: opt.color || C.ink,
      width: opt.width == null ? Math.max(1.5, 1.8 * fx()) : opt.width,
      seed: opt.seed || 55,
      jitter: 0.18,
      dash: opt.dash
    });
  }

  /* 見出し（狭幅では「＝」や読点の位置で2行に分けて重なりを避ける） */
  function csHeading(txt, alpha, yTop) {
    var str = String(txt);
    var s = csTitle();
    var y = yTop == null ? H * 0.055 : yTop;
    if (alpha <= 0.01) return y + s;
    var lines, i;
    if (csNarrow() && str.length > 14) {
      var ix = str.indexOf('＝');
      if (ix > 0 && ix < str.length - 1) {
        lines = [str.slice(0, ix + 1).trim(), str.slice(ix + 1).trim()];
      } else {
        var mid = Math.ceil(str.length / 2);
        var sp = str.lastIndexOf('、', mid);
        if (sp < 5) sp = str.indexOf('、', mid);
        if (sp > 4 && sp < str.length - 2) {
          lines = [str.slice(0, sp + 1).trim(), str.slice(sp + 1).trim()];
        } else {
          lines = [str.slice(0, mid).trim(), str.slice(mid).trim()];
        }
      }
    } else {
      lines = [str];
    }
    for (i = 0; i < lines.length; i++) {
      text(lines[i], W / 2, y + s * 0.85 + i * s * 1.42, {
        size: s, weight: 700, alpha: alpha, maxWidth: W * 0.94
      });
    }
    return y + s * 0.85 + (lines.length - 1) * s * 1.42 + s * 0.85;
  }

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
      y += s * 1.7;
    }
  }

  /* 下部キャプション */
  function csCaption(lines, alpha, color) {
    if (alpha <= 0.01) return;
    var s = csNote();
    var y = H * (csNarrow() ? 0.925 : 0.918) - (lines.length - 1) * s * 1.45;
    for (var i = 0; i < lines.length; i++) {
      text(lines[i], W / 2, y + i * s * 1.45, {
        size: s, alpha: alpha, color: color || C.ink, maxWidth: W * 0.94
      });
    }
  }

  function csChip(cx, cy, w, h, label, a, opt) {
    opt = opt || {};
    if (a <= 0.01 || w <= 4) return;
    ctx.save();
    ctx.globalAlpha = a;
    roundRectPath(cx - w / 2, cy - h / 2, w, h, Math.min(9, h * 0.30));
    ctx.fillStyle = opt.fill || '#FBF9F2';
    ctx.fill();
    ctx.strokeStyle = opt.stroke || 'rgba(34,34,34,.34)';
    ctx.lineWidth = Math.max(1, 1.1 * fx());
    ctx.stroke();
    ctx.restore();
    text(label, cx, cy + 0.5, {
      size: opt.size || csVal(), color: opt.color || C.ink,
      weight: 700, alpha: a, maxWidth: w - 8
    });
  }

  /* ------------------------------------------------------------------ */
  /* 3つのカーブの表情（楕円=0 / 放物線=1 / 双曲線=2）                    */
  /* ------------------------------------------------------------------ */
  function csGlyph(kind, x, y, s, a, t) {
    if (a <= 0.01 || s <= 2) return;
    var f = fx(), i, pts, u, sgn;
    var lw = Math.max(1.4, 1.8 * f);
    if (kind === 0) {
      var rx = s * 0.99, ry = s * 0.62, cx0 = rx * 0.58;
      csEllipse(x, y, rx, ry, a, { width: lw, seed: 211 });
      csGlow(x - cx0, y, Math.max(2, 2.5 * f), C.verm, a);
      csGlow(x + cx0, y, Math.max(2, 2.5 * f), C.verm, a);
      csDot(x - cx0, y, Math.max(2.0, 2.6 * f), C.verm, a);
      csDot(x + cx0, y, Math.max(2.0, 2.6 * f), C.verm, a);
      csLine(x - cx0, y, x + cx0, y, a * 0.35,
        { color: C.light, width: 1, seed: 212, dash: [3, 4] });
    } else if (kind === 1) {
      var vY = y + s * 0.72, p0 = s * 0.52, hw = s * 0.92;
      pts = [];
      for (i = 0; i <= 44; i++) {
        u = -hw + (2 * hw) * i / 44;
        pts.push([x + u, vY - u * u / (4 * p0)]);
      }
      csPoly(pts, a, { width: lw, seed: 221 });
      csGlow(x, vY - p0, Math.max(2, 2.5 * f), C.verm, a);
      csDot(x, vY - p0, Math.max(2.0, 2.6 * f), C.verm, a);
      csLine(x, vY, x, vY - p0, a * 0.4,
        { color: C.light, width: 1, seed: 222, dash: [3, 4] });
    } else {
      var aa = s * 0.32, bb = s * 0.64;
      var cc = Math.sqrt(aa * aa + bb * bb);
      for (sgn = -1; sgn <= 1; sgn += 2) {
        pts = [];
        for (i = 0; i <= 26; i++) {
          u = -1.15 + 2.3 * i / 26;
          pts.push([x + sgn * aa * Math.cosh(u), y + bb * Math.sinh(u)]);
        }
        csPoly(pts, a, { width: lw, seed: 231 + sgn });
      }
      csGlow(x - cc, y, Math.max(2, 2.5 * f), C.verm, a);
      csGlow(x + cc, y, Math.max(2, 2.5 * f), C.verm, a);
      csDot(x - cc, y, Math.max(2.0, 2.6 * f), C.verm, a);
      csDot(x + cc, y, Math.max(2.0, 2.6 * f), C.verm, a);
    }
  }

  /* ================================================================== */
  /* 状態（cns 接頭辞だけを触る）                                         */
  /* ================================================================== */
  function cns1Reset() { S.cns1Step = 0; S.cns1P = 0; }
  function cns2Reset() { S.cns2Step = 0; S.cns2P = 0; }
  function cns3Reset() { S.cns3Step = 0; S.cns3P = 0; }
  function cns4Reset() { S.cns4Step = 0; S.cns4P = 0; }
  function cns5Reset() { S.cns5Step = 0; S.cns5P = 0; }

  function cnsResetAll() {
    var i;
    for (i = 1; i <= 5; i++) { S['cns' + i + 'A'] = 0; S['cns' + i + 'AT'] = 0; }
    S.cnsCone = 30;
    S.cnsTD = 1.2;
    cns1Reset();
    cns2Reset();
    cns3Reset();
    cns4Reset();
    cns5Reset();
  }

  /* ステップ移動時：自単元のシーンだけを立てる */
  function cnsResetStep(st) {
    var n = st ? st.scene : 0, i;
    for (i = 1; i <= 5; i++) S['cns' + i + 'AT'] = (n === i) ? 1 : 0;
    cns1Reset();
    cns2Reset();
    cns3Reset();
    cns4Reset();
    cns5Reset();
  }

  function cnsEnter(n) {
    var i;
    for (i = 1; i <= 5; i++) S['cns' + i + 'AT'] = (n === i) ? 1 : 0;
  }

  /* ================================================================== */
  /* 汎用ジオメトリ                                                      */
  /* ================================================================== */
  function csDist(ax, ay, bx, by) {
    return Math.sqrt((ax - bx) * (ax - bx) + (ay - by) * (ay - by));
  }
  function csAsinh(x) {
    return Math.log(x + Math.sqrt(x * x + 1));
  }
  /* 2焦点 f1,f2 と「f1 からの距離 − f2 からの距離 = d」から双曲線の片側の枝 */
  function csHyperPts(f1, f2, d, tMax, n) {
    var dx = f2[0] - f1[0], dy = f2[1] - f1[1];
    var dist = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / dist, uy = dy / dist;
    var vx = -uy, vy = ux;
    var mx = (f1[0] + f2[0]) / 2, my = (f1[1] + f2[1]) / 2;
    var c = dist / 2;
    var a = Math.min(Math.abs(d) / 2, c * 0.985);
    var b = Math.sqrt(Math.max(1e-6, c * c - a * a));
    var side = d >= 0 ? 1 : -1;
    var pts = [], i, t, X, Y;
    for (i = 0; i <= n; i++) {
      t = -tMax + (2 * tMax) * i / n;
      X = side * a * Math.cosh(t);
      Y = b * Math.sinh(t);
      pts.push([mx + ux * X + vx * Y, my + uy * X + vy * Y]);
    }
    return pts;
  }
  /* 双曲線の枝を枠内に収めるための t の上限（縦 gapY・横 gapX の両方で制限） */
  function csHyperTMax(aPx, cPx, gapY, gapX) {
    var b = Math.sqrt(Math.max(1, cPx * cPx - aPx * aPx));
    var tY = clamp(csAsinh(Math.max(0.2, gapY) / b), 0.35, 2.4);
    if (gapX == null) return tY;
    /* 枝は中心から a·cosh(t) だけ横へ開くので、中心から枠までの距離で頭打ちにする */
    var a = Math.max(0.5, aPx);
    var tX = Math.acosh(Math.max(1.02, Math.max(2, gapX) / a));
    return clamp(Math.min(tY, tX), 0.30, 2.4);
  }
  /* 片方の焦点を固定した楕円の周（焦点 f0, 長半径 a, 焦点距離 c） */
  function csFocusEllipsePts(f0, cy, aPx, cPx, n) {
    var b = Math.sqrt(Math.max(1e-6, aPx * aPx - cPx * cPx));
    return csEllipsePts(f0 + cPx, cy, aPx, b, n || 96);
  }

  /* ================================================================== */
  /* 円錐の切断（Scene 1 の共通部品）                                     */
  /*   切断平面は「水平からの角度 deg」で表す。円錐の壁は 45°。            */
  /*   0°:円 / 1〜44°:楕円 / 45°:放物線（壁と平行） / 46〜90°:双曲線      */
  /* ================================================================== */
  function cnsConeKind(deg) {
    var d = Math.round(deg);
    if (d <= 0) return 1;       /* 円 */
    if (d < 45) return 2;       /* 楕円 */
    if (d === 45) return 3;     /* 放物線 */
    return 4;                   /* 双曲線 */
  }
  function cnsConeLabel(deg) {
    var k = cnsConeKind(deg);
    if (k === 1) return '円';
    if (k === 2) return '楕円';
    if (k === 3) return '★ 境目・放物線！';
    return '双曲線';
  }

  /* 断面の形を数式どおりに点列化する（円錐 z = √(x²+y²) と 平面 z = 1 + m x の交わり） */
  function cnsSectionShape(deg) {
    var d = clamp(deg, 0, 88);
    var m = Math.tan(d * Math.PI / 180);
    var i, t, pts, lists;
    if (m < 0.999) {
      var A = 1 / (1 - m * m);
      var B = 1 / Math.sqrt(1 - m * m);
      var x0 = m * A;
      pts = [];
      for (i = 0; i <= 72; i++) {
        t = CNS_TAU * i / 72;
        pts.push([x0 + A * Math.cos(t), B * Math.sin(t)]);
      }
      return { closed: true, lists: [pts] };
    }
    if (m < 1.001) {
      var up = [], x, y;
      for (i = 0; i <= 56; i++) {
        x = -0.5 + (0.5 + 2.6) * i / 56;
        y = Math.sqrt(Math.max(0, 1 + 2 * x));
        up.push([x, y]);
      }
      /* 右上→頂点→右下の一筆書きにする（頂点は1回だけ。右端同士を結ぶ縦線は入れない） */
      var ptsP = [], j;
      for (j = up.length - 1; j >= 0; j--) ptsP.push(up[j]);
      for (j = 1; j < up.length; j++) ptsP.push([up[j][0], -up[j][1]]);
      return { closed: false, lists: [ptsP] };
    }
    var M = m * m - 1;
    var A2 = 1 / M, B2 = 1 / Math.sqrt(M), xb = -m / M;
    var tm = clamp(csAsinh(1.7 / B2), 0.5, 3.0);
    var br1 = [], br2 = [];
    for (i = 0; i <= 40; i++) {
      t = -tm + 2 * tm * i / 40;
      br1.push([xb + A2 * Math.cosh(t), B2 * Math.sinh(t)]);
      br2.push([xb - A2 * Math.cosh(t), B2 * Math.sinh(t)]);
    }
    return { closed: false, lists: [br1, br2] };
  }

  /* 断面の点列を枠内へ均等スケールで収める（NaN は捨てる） */
  function cnsFitDraw(lists, box, a, opt) {
    opt = opt || {};
    var minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    var i, j, p, seen = 0;
    for (i = 0; i < lists.length; i++) {
      for (j = 0; j < lists[i].length; j++) {
        p = lists[i][j];
        if (!p || !isFinite(p[0]) || !isFinite(p[1])) continue;
        seen++;
        if (p[0] < minX) minX = p[0];
        if (p[0] > maxX) maxX = p[0];
        if (p[1] < minY) minY = p[1];
        if (p[1] > maxY) maxY = p[1];
      }
    }
    if (!seen) return;
    var sw = Math.max(1e-6, maxX - minX);
    var sh = Math.max(1e-6, maxY - minY);
    var sc = Math.min(box.w / sw, box.h / sh);
    if (!isFinite(sc) || sc <= 0) return;
    var mx = (minX + maxX) * 0.5, my = (minY + maxY) * 0.5;
    var out = [];
    for (i = 0; i < lists.length; i++) {
      var one = [];
      for (j = 0; j < lists[i].length; j++) {
        p = lists[i][j];
        if (!p || !isFinite(p[0]) || !isFinite(p[1])) continue;
        one.push([box.cx + (p[0] - mx) * sc, box.cy - (p[1] - my) * sc]);
      }
      if (one.length > 1) out.push(one);
    }
    for (i = 0; i < out.length; i++) {
      csPoly(out[i], a, {
        color: opt.color || C.ink,
        width: opt.width == null ? Math.max(1.7, 2.1 * fx()) : opt.width,
        seed: 640 + i,
        jitter: 0.18,
        dash: opt.dash
      });
    }
  }

  /* 上下2つの円錐（砂時計型）と切断線 */
  function cnsDrawCone(g, deg, a, opt) {
    if (a <= 0.01) return;
    opt = opt || {};
    var f = fx(), cx = g.cx, cy = g.cy;
    /* 極小計測の瞬間（W=H=1等）でも ctx.ellipse が IndexSizeError にならない下限ガード */
    var R = Math.max(1, g.R), HH = Math.max(1, g.HH);
    var lw = Math.max(1.3, 1.7 * f);
    var al = clamp(deg, 0, 90) * Math.PI / 180;

    /* 奥の縁（上下の楕円） */
    ctx.save();
    ctx.globalAlpha = a * 0.40;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = Math.max(1, 1.1 * f);
    ctx.beginPath();
    ctx.ellipse(cx, cy - HH, R, Math.max(2, R * 0.22), 0, 0, CNS_TAU);
    ctx.stroke();
    ctx.globalAlpha = a * 0.26;
    ctx.beginPath();
    ctx.ellipse(cx, cy + HH, R, Math.max(2, R * 0.22), 0, 0, CNS_TAU);
    ctx.stroke();
    ctx.restore();

    /* 母線4本 */
    csLine(cx - R, cy - HH, cx, cy, a, { width: lw, seed: 301 });
    csLine(cx + R, cy - HH, cx, cy, a, { width: lw, seed: 302 });
    csLine(cx - R, cy + HH, cx, cy, a, { width: lw, seed: 303 });
    csLine(cx + R, cy + HH, cx, cy, a, { width: lw, seed: 304 });

    /* 軸（点線） */
    csLine(cx, cy - HH * 1.2, cx, cy + HH * 1.2, a * 0.30,
      { width: 1, dash: [4, 6], seed: 305, jitter: 0 });

    /* 切断線（朱）：切断面の角度をそのまま線の傾きにする（壁角は厳密に45°）。
       HH=R のため壁は y = cy ± |x - cx|。基準点 py = cy - 0.28*HH では
       0°＝上円錐を水平切断、45°＝壁と平行、52°以上で下円錐を貫通する。
       長さは右上 Lplus と左下 Lminus を別々に上限（枠・上下限界）で決め、
       帯と赤線が双曲線時にも下側円錐まで届くようにする */
    var py = cy - HH * 0.28;
    var dx = Math.cos(al), dy = -Math.sin(al);
    var band = Math.max(3, R * 0.13);
    var topLimC = Math.max((g.top != null ? g.top : H * 0.05) + band + 2, cy - HH * 1.14);
    var botLimC = Math.min(cy + HH * 1.14, (g.bottom != null ? g.bottom : cy + HH * 1.14) - band - 2);
    var xSpan = Math.min((g.leftW || W * 0.44) * 0.47, R * 1.28);
    var Lplus = xSpan, Lminus = xSpan;
    if (dx > 0.001) {
      Lplus = Math.min(Lplus, xSpan / dx);
      Lminus = Math.min(Lminus, xSpan / dx);
    }
    if (dy < -0.001) {
      Lplus = Math.min(Lplus, Math.max(1, py - topLimC) / -dy);
      Lminus = Math.min(Lminus, Math.max(1, botLimC - py) / -dy);
    } else if (dy > 0.001) {
      Lplus = Math.min(Lplus, Math.max(1, botLimC - py) / dy);
      Lminus = Math.min(Lminus, Math.max(1, py - topLimC) / dy);
    }
    Lplus = Math.max(1, Lplus);
    Lminus = Math.max(1, Lminus);
    var hit45 = Math.round(deg) === 45;
    var xPlus = cx + dx * Lplus, yPlus = py + dy * Lplus;
    var xMinus = cx - dx * Lminus, yMinus = py - dy * Lminus;

    /* 切断面の薄い帯（断面がのっている平面） */
    ctx.save();
    ctx.globalAlpha = a * (hit45 ? 0.20 : 0.11);
    ctx.fillStyle = hit45 ? C.verm : '#C9C4B6';
    var nx = dy, ny = -dx;
    ctx.beginPath();
    ctx.moveTo(xMinus, yMinus);
    ctx.lineTo(xPlus, yPlus);
    ctx.lineTo(xPlus + nx * band, yPlus + ny * band);
    ctx.lineTo(xMinus + nx * band, yMinus + ny * band);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    csLine(xMinus, yMinus, xPlus, yPlus, a, {
      color: C.verm,
      width: Math.max(1.7, (hit45 ? 3.0 : 2.2) * f),
      seed: 311, jitter: 0.16
    });

    /* 円錐の壁との交点を求め、円錐の内部を切っている区間を太めの赤線で重ねる。
       パラメータ s: (cx + dx*s, py + dy*s)、壁は相対座標で Y = ±U。
       区間の境目は壁との交点・頂点高さ (Y=0)・上下端 (Y=±HH) */
    (function () {
      var y0 = py - cy;
      var bounds = [-Lminus, Lplus];
      var cands = [
        (Math.abs(dy - dx) > 1e-6) ? -y0 / (dy - dx) : null,
        (Math.abs(dy + dx) > 1e-6) ? -y0 / (dy + dx) : null,
        (Math.abs(dy) > 1e-6) ? -y0 / dy : null,
        (Math.abs(dy) > 1e-6) ? (-HH - y0) / dy : null,
        (Math.abs(dy) > 1e-6) ? (HH - y0) / dy : null
      ];
      var ci, s;
      for (ci = 0; ci < cands.length; ci++) {
        s = cands[ci];
        if (s != null && isFinite(s) && s > -Lminus && s < Lplus) bounds.push(s);
      }
      bounds.sort(function (u, v) { return u - v; });
      var bi, s1, s2, sm, U, Y;
      for (bi = 0; bi + 1 < bounds.length; bi++) {
        s1 = bounds[bi]; s2 = bounds[bi + 1];
        if (s2 - s1 < 1) continue;
        sm = (s1 + s2) * 0.5;
        U = dx * sm; Y = y0 + dy * sm;
        if (Math.abs(Y) <= HH && Math.abs(U) <= Math.abs(Y)) {
          csLine(cx + dx * s1, py + dy * s1, cx + dx * s2, py + dy * s2, a, {
            color: C.verm,
            width: Math.max(2.6, 3.4 * f),
            seed: 312 + bi, jitter: 0.1
          });
        }
      }
      /* 壁との交点ドット（円錐の高さ内に収まる場合のみ） */
      for (ci = 0; ci < 2; ci++) {
        s = cands[ci];
        if (s == null || !isFinite(s) || s < -Lminus || s > Lplus) continue;
        U = dx * s; Y = y0 + dy * s;
        if (Math.abs(Y) <= HH && Math.abs(U) <= R + 1) {
          csGlow(cx + U, cy + Y, Math.max(2.6, 3.6 * f), C.verm, a);
        }
      }
    })();

    /* 円錐の壁（45°）の目安の浮遊破線・浮遊ハローは出さない（交点ハローで十分） */
  }

  /* 断面パネル（右側）：曲線＋角度＋形のバッジ */
  function cnsDrawSectionPanel(g, deg, a, showBadge) {
    var box = g.sect;
    var k = cnsConeKind(deg);
    var col = k === 1 ? C.ink : (k === 2 ? C.ink : (k === 3 ? C.verm : C.indigo));
    var shape = cnsSectionShape(deg);
    /* 曲線はカード枠の内側へクリップし、上下端が枠を突き抜けないようにする */
    ctx.save();
    roundRectPath(box.cx - box.w / 2 - 4, box.cy - box.h / 2 - 4, box.w + 8, box.h + 8, 10);
    ctx.clip();
    cnsFitDraw(shape.lists, {
      cx: box.cx, cy: box.cy, w: Math.max(10, box.w - 14), h: Math.max(10, box.h - 14)
    }, a, {
      color: col,
      width: Math.max(1.7, (k === 3 ? 2.9 : 2.2) * fx())
    });
    ctx.restore();
    /* 断面パネルの枠 */
    ctx.save();
    ctx.globalAlpha = a * 0.18;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = Math.max(1, 1.1 * fx());
    roundRectPath(box.cx - box.w / 2 - 6, box.cy - box.h / 2 - 6,
      box.w + 12, box.h + 12, 10);
    ctx.stroke();
    ctx.restore();

    if (showBadge == null || showBadge) {
      var bw = Math.min(box.w * 1.18, W * 0.30);
      var bh = Math.max(22, csVal() * 1.9);
      csChip(box.cx, box.cy - box.h / 2 - (csNarrow() ? 15 : 20), bw, bh, cnsConeLabel(deg), a, {
        color: k === 3 ? C.verm : (k === 4 ? C.indigo : C.ink),
        stroke: k === 3 ? 'rgba(217,78,65,.75)' : 'rgba(34,34,34,.34)',
        size: Math.max(11, Math.min(csVal(), bw / 7.2))
      });
    }
    text('切る角度 ' + Math.round(deg) + '°', box.cx, box.cy + box.h / 2 + (csNarrow() ? 11 : 18), {
      size: csNote(), weight: 700, alpha: a * 0.95, color: C.ink, maxWidth: box.w * 1.3
    });
  }

  /* ================================================================== */
  /* Scene 1：円錐を包丁で切ると生まれる「カーブの4兄弟」                  */
  /* ================================================================== */
  function cns1Enter(step) {
    cnsEnter(1);
    cns1Reset();
    S.cns1Step = step;
    S.cns1P = 0;
  }
  function cns1Tick(step, ms, p) {
    S.cns1Step = step;
    /* 音声長（p）があればそちらを優先し、なければ従来の尺で割る */
    S.cns1P = (p != null && isFinite(p)) ? clamp(p, 0, 1) : clamp(ms / (C1_DUR[step] || 12000), 0, 1);
  }

  function cns1Geo() {
    var narrow = csNarrow();
    var reserve = csReserve();
    var top = H * (narrow ? 0.34 : 0.18);
    var bottom = H - reserve - Math.max(30, H * (narrow ? 0.165 : 0.105));
    var leftW = W * (narrow ? 0.52 : 0.44);
    var cx = leftW * 0.5;
    var cy = (top + bottom) * 0.5;
    var R = Math.min(leftW * (narrow ? 0.34 : 0.36), (bottom - top) * (narrow ? 0.32 : 0.36));
    var HH = R;
    var rc = narrow ? W * 0.775 : W * 0.72;
    var bw = W * (narrow ? 0.40 : 0.34);
    var bh = (bottom - top) * (narrow ? 0.38 : 0.50);
    return {
      narrow: narrow, top: top, bottom: bottom, leftW: leftW,
      cx: cx, cy: cy, R: R, HH: HH,
      bot: H - reserve - Math.max(12, H * 0.03),
      rightCx: rc, rightCy: cy,
      sect: { cx: rc, cy: cy + (bottom - top) * (narrow ? -0.01 : 0.02), w: bw * 0.96, h: bh }
    };
  }

  function cns1HookDraw(a, p) {
    var g = cns1Geo();
    var hb = csHeading('惑星・パラボラ・雷探知 ＝ 正体は「円錐の切り口」', a * 0.95, H * 0.055);
    var cy = H * (g.narrow ? 0.50 : 0.53);
    var cx = W * 0.5;
    var spread = W * (g.narrow ? 0.30 : 0.28);
    /* 3仕組みの名称 S1〜S3 の語り順（実音声 slot 29.03s で p≈0.01〜0.37）に合わせ、
       アイコン＋ラベルを 1つ目 0.02〜 → 2つ目 0.13〜 → 3つ目 0.25〜 と順に出現させる */
    var m = smoothstep(csCue(p, 0.34, 0.71));
    var iconA = a * (1 - csCue(p, 0.63, 0.82));
    var labels = ['惑星の道', 'パラボラ', '雷探知'];
    var kinds = [0, 1, 2];
    var iconStarts = [0.02, 0.13, 0.25];
    var i, x, s = Math.min(W * (g.narrow ? 0.085 : 0.058), H * 0.09);

    for (i = 0; i < 3; i++) {
      var ia = iconA * csCue(p, iconStarts[i], iconStarts[i] + 0.09);
      if (ia <= 0.01) continue;
      x = lerp(cx + (i - 1) * spread, cx, m);
      csGlyph(kinds[i], x, cy - s * 0.15, s, ia, p);
      text(labels[i], x, cy + s * 0.95, {
        size: csNote(), alpha: ia * 0.95, color: C.light,
        maxWidth: spread * 1.5
      });
    }

    var coneA = a * csCue(p, 0.69, 0.96);
    if (coneA > 0.01) {
      var R = Math.min(W * (g.narrow ? 0.10 : 0.075), H * 0.09);
      var hh = R;
      cnsDrawCone({
        cx: cx, cy: cy, R: R, HH: hh,
        leftW: W * 0.4, bottom: H * 0.95, top: H * 0.1
      }, 0, coneA, {});
      text('円錐（アイスのコーンと同じ形）', cx, cy + hh + csNote() * 2.2, {
        size: csNote(), weight: 700, alpha: coneA, maxWidth: W * 0.86
      });
    }
    csCaption(g.narrow
      ? ['正体は、円錐を包丁で切った', 'ときの「切り口」だった！']
      : ['3つのカーブの正体は、円錐を包丁でスパッと切ったときの「切り口」だった！'],
      a * csCue(p, 0.84, 0.98));
  }

  /* 4段階の角度を実音声（cns1-cone.mp3, slot 33.48s）に同期させる：
     0°キープ → 24°（楕円）→ 45°（壁と平行・放物線）→ 72°（双曲線）。
     slot が旧 dur 尺から約 +6% 後ろへ寄る分だけ閾値を比例補正した */
  function cnsDemoDeg(p) {
    p = clamp(p, 0, 1);
    if (p <= 0.334) return 0;
    if (p <= 0.398) return lerp(0, 24, smoothstep(clamp((p - 0.334) / 0.064, 0, 1)));
    if (p <= 0.472) return 24;
    if (p <= 0.594) return lerp(24, 45, smoothstep(clamp((p - 0.472) / 0.122, 0, 1)));
    if (p <= 0.732) return 45;
    if (p <= 0.832) return lerp(45, 72, smoothstep(clamp((p - 0.732) / 0.101, 0, 1)));
    return 72;
  }

  function cns1ConeDraw(a, p) {
    var g = cns1Geo();
    var hb = csHeading('切る角度を変えると、4つの形に変身する', a * 0.95, H * 0.055);
    var deg = cnsDemoDeg(p);
    cnsDrawCone(g, deg, a, {});
    cnsDrawSectionPanel(g, deg, a, true);

    /* 下段：4兄弟のチップ（現在の形を強調） */
    var k = cnsConeKind(deg);
    var names = ['円', '楕円', '放物線', '双曲線'];
    var n = names.length, gap = W * (g.narrow ? 0.005 : 0.012);
    var cw = Math.min(W * (g.narrow ? 0.225 : 0.20), (W * 0.94 - gap * (n - 1)) / n);
    var totalW = cw * n + gap * (n - 1);
    var y = g.bot - Math.max(20, csVal() * 0.8);
    var i, x, on;
    for (i = 0; i < n; i++) {
      on = (k === i + 1);
      x = W * 0.5 - totalW / 2 + cw * 0.5 + i * (cw + gap);
      csChip(x, y, cw, Math.max(20, csVal() * 1.8), names[i],
        a * (on ? 1 : 0.42), {
          color: on ? (i === 2 ? C.verm : C.ink) : C.light,
          stroke: on ? (i === 2 ? 'rgba(217,78,65,.8)' : 'rgba(34,34,34,.6)') : 'rgba(34,34,34,.18)',
          size: Math.max(10.5, Math.min(csVal(), cw / (names[i].length + 1.6)))
        });
    }
    csTopStrip([g.narrow ? '45°＝壁と平行（ここだけ放物線）' : '45° は円錐の壁と平行 ― ここだけ「放物線」'],
      a * csCue(p, 0.53, 0.66),
      g.narrow ? hb + csNote() * 0.35 : Math.max(hb + csVal() * 0.5, H * 0.155));
  }

  function cns1PlayDraw(a) {
    var g = cns1Geo();
    csHeading('角度を動かして、4兄弟の切り替わりを見よう', a * 0.95, H * 0.055);
    var deg = clamp(S.cnsCone == null ? 30 : S.cnsCone, 0, 90);
    cnsDrawCone(g, deg, a, {});
    cnsDrawSectionPanel(g, deg, a, true);

    var k = cnsConeKind(deg);
    var msg;
    if (k === 1) msg = '0°：まん丸の「円」';
    else if (k === 2) msg = '1〜44°：細長い「楕円」';
    else if (k === 3) msg = '45°：端が開いた「放物線」！';
    else msg = '46〜90°：2本に分かれる「双曲線」';
    text(msg, W * 0.5, g.bot - csNote() * 1.9, {
      size: csVal(), weight: 700, alpha: a,
      color: (k === 3) ? C.verm : C.ink, maxWidth: W * 0.92
    });
    text('0° 円 ／ 1〜44° 楕円 ／ 45° 放物線 ／ 46〜90° 双曲線',
      W * 0.5, g.bot, {
        size: csNote(), alpha: a * 0.9, color: C.light, maxWidth: W * 0.94
      });
  }

  function cns1Draw(a) {
    var p = S.cns1P || 0, st = S.cns1Step || 0;
    if (a <= 0.01) return;
    if (st === 0) cns1HookDraw(a, p);
    else if (st === 1) cns1ConeDraw(a, p);
    else cns1PlayDraw(a);
  }

  /* ================================================================== */
  /* Scene 2：楕円 — 2つの「焦点」が生む、惑星の道と音のワザ              */
  /* ================================================================== */
  function cns2Enter(step) {
    cnsEnter(2);
    cns2Reset();
    S.cns2Step = step;
    S.cns2P = 0;
  }
  function cns2Tick(step, ms, p) {
    S.cns2Step = step;
    /* 音声長（p）があればそちらを優先し、なければ従来の尺で割る */
    S.cns2P = (p != null && isFinite(p)) ? clamp(p, 0, 1) : clamp(ms / (C2_DUR[step] || 12000), 0, 1);
  }

  function cns2StringDraw(a, p) {
    var narrow = csNarrow();
    var hb = csHeading('2本の画びょうと1本の糸 ＝ 楕円', a * 0.95, H * 0.055);
    var area = {
      x0: W * 0.07, x1: W * 0.93,
      y0: Math.max(hb + H * 0.04, H * 0.20),
      y1: H - Math.max(64, H * 0.115)
    };
    var cy = (area.y0 + area.y1) * 0.5;
    var cx = W * 0.5;
    var aPx = Math.min((area.x1 - area.x0) * 0.40, (area.y1 - area.y0) * 0.42);
    var cPx = aPx * 0.56;
    var bPx = Math.sqrt(Math.max(1, aPx * aPx - cPx * cPx));
    var f1 = [cx - cPx, cy], f2 = [cx + cPx, cy];
    var f = fx();

    /* 板（下敷き） */
    ctx.save();
    ctx.globalAlpha = a * 0.55;
    ctx.strokeStyle = 'rgba(34,34,34,.14)';
    ctx.lineWidth = Math.max(1, 1.1 * f);
    roundRectPath(cx - aPx * 1.16, cy - bPx * 1.2, aPx * 2.32, bPx * 2.4, 12);
    ctx.stroke();
    ctx.restore();

    /* 楕円（描きかけの軌跡）：序盤は描き始めのみ、中盤でぐるっと描いて
       結論 S4（p≈0.65〜）の直前に一周させる */
    var t0 = -Math.PI * 0.5;
    var t1 = t0 + Math.max(0.02, csCue(p, 0.04, 0.70)) * CNS_TAU;
    var trace = [], i, t;
    for (i = 0; i <= 90; i++) {
      t = t0 + (t1 - t0) * i / 90;
      trace.push([cx + Math.cos(t) * aPx, cy - Math.sin(t) * bPx]);
    }
    csPoly(trace, a * 0.9, {
      color: C.ink, width: Math.max(1.6, 2.0 * f), seed: 501, jitter: 0.16
    });
    /* 完成形のゴースト線は中盤以降に薄く重ねる（序盤は描き跡で表現） */
    csPoly(csEllipsePts(cx, cy, aPx, bPx, 96), a * 0.14 * csCue(p, 0.35, 0.65), {
      color: C.light, width: 1.2, seed: 502, jitter: 0.1, dash: [4, 6]
    });

    var P = trace[trace.length - 1];
    /* 糸（2本の糸＝常にピンと張っている） */
    csLine(f1[0], f1[1], P[0], P[1], a, {
      color: C.verm, width: Math.max(1.6, 2.0 * f), seed: 503, jitter: 0.12
    });
    csLine(P[0], P[1], f2[0], f2[1], a, {
      color: C.indigo, width: Math.max(1.6, 2.0 * f), seed: 504, jitter: 0.12
    });

    /* 画びょう（焦点） */
    csGlow(f1[0], f1[1], Math.max(3, 4.2 * f), C.verm, a);
    csGlow(f2[0], f2[1], Math.max(3, 4.2 * f), C.verm, a);
    csDot(f1[0], f1[1], Math.max(3, 4.0 * f), C.verm, a);
    csDot(f2[0], f2[1], Math.max(3, 4.0 * f), C.verm, a);
    text('F₁', f1[0], f1[1] + csNote() * 1.9, {
      size: csNote(), weight: 700, alpha: a, color: C.verm, maxWidth: 40
    });
    text('F₂', f2[0], f2[1] + csNote() * 1.9, {
      size: csNote(), weight: 700, alpha: a, color: C.verm, maxWidth: 40
    });

    /* 鉛筆 */
    csDot(P[0], P[1], Math.max(3.4, 4.4 * f), C.ink, a);
    text('鉛筆', P[0], P[1] - csNote() * 2.0, {
      size: csNote(), weight: 700, alpha: a, maxWidth: 60
    });

    /* 距離の合計は常に 10.0（糸の長さ）。結論テキストは S4（p≈0.65〜0.80）で出現 */
    var conclA = a * csCue(p, 0.65, 0.80);
    var lpx = csDist(f1[0], f1[1], P[0], P[1]);
    var rpx = csDist(P[0], P[1], f2[0], f2[1]);
    var sum = lpx + rpx || 1;
    var lv = 10 * lpx / sum, rv = 10 * rpx / sum;
    var y = H - Math.max(34, H * 0.085);
    text('左 ' + csFmt(lv) + ' ＋ 右 ' + csFmt(rv) + ' ＝ ' + csFmt(lv + rv) + '（ずっと同じ！）',
      cx, y, {
        size: csVal(), weight: 700, alpha: conclA, color: C.ink, maxWidth: W * 0.95
      });
    text('2つの焦点からの距離の合計が変わらない点を集めると、楕円になる',
      cx, y + csNote() * 1.9, {
        size: csNote(), alpha: conclA * 0.9, color: C.light, maxWidth: W * 0.95
      });
  }

  function cns2OrbitDraw(a, p) {
    var narrow = csNarrow();
    var hb = csHeading('惑星の道も、太陽を焦点に置いた楕円', a * 0.95, H * 0.055);
    var y0 = Math.max(hb + H * 0.04, H * 0.20);
    var y1 = H * 0.86;
    /* 図の横幅は「地球の左端 sx-0.73u」〜「彗星の右端 sx+2.10u」の 2.83u */
    var u = Math.min(W * 0.285, (y1 - y0) * 0.44);
    var cy = (y0 + y1) * 0.5;
    var sx = W * 0.5 - 0.685 * u;         /* 太陽（共通の左焦点） */
    var f = fx();

    var earthA = 0.95 * u, earthC = 0.22 * u;
    var cometA = 1.15 * u, cometC = 0.95 * u;

    /* 比較2軌道は結論 S3（p≈0.54〜0.72）で出現。惑星の点だけ先に動かしておく */
    var orbitA = a * csCue(p, 0.54, 0.72);
    /* 地球の軌道（丸に近い） */
    csPoly(csFocusEllipsePts(sx, cy, earthA, earthC, 110), orbitA * 0.95, {
      color: C.indigo, width: Math.max(1.6, 2.0 * f), seed: 521, jitter: 0.18
    });
    /* 彗星の軌道（ぐっと細長い） */
    csPoly(csFocusEllipsePts(sx, cy, cometA, cometC, 130), orbitA * 0.85, {
      color: C.verm, width: Math.max(1.5, 1.8 * f), seed: 522, jitter: 0.22,
      dash: [7, 5]
    });

    /* 太陽（ラベルは「太陽は焦点の一つ」S2、p≈0.30〜0.45 で出現） */
    csGlow(sx, cy, Math.max(5, 7.5 * f), C.verm, a);
    csDot(sx, cy, Math.max(4.5, 6.0 * f), C.verm, a);
    text('太陽（焦点）', sx, cy + Math.max(16, csNote() * 2.1), {
      size: csNote(), weight: 700, alpha: a * csCue(p, 0.30, 0.45), color: C.verm, maxWidth: u * 1.6
    });

    /* 地球 */
    var b1 = Math.sqrt(Math.max(1e-6, earthA * earthA - earthC * earthC));
    var th1 = p * CNS_TAU * 1.55;
    var e1 = [sx + earthC + earthA * Math.cos(th1), cy - b1 * Math.sin(th1)];
    csDot(e1[0], e1[1], Math.max(3.4, 4.6 * f), C.indigo, a);
    text('地球', e1[0], e1[1] - csNote() * 2.0, {
      size: csNote(), weight: 700, alpha: a, color: C.indigo, maxWidth: 60
    });

    /* ハレー彗星（近日点で速く動く：角度を非等速にする） */
    var b2 = Math.sqrt(Math.max(1e-6, cometA * cometA - cometC * cometC));
    var th2 = -0.9 + p * CNS_TAU * 0.75;
    var e2 = [sx + cometC + cometA * Math.cos(th2), cy - b2 * Math.sin(th2)];
    csDot(e2[0], e2[1], Math.max(3.0, 4.0 * f), C.verm, a);
    text('ハレー彗星', e2[0], e2[1] - csNote() * 2.0, {
      size: csNote(), weight: 700, alpha: a, color: C.verm, maxWidth: 90
    });

    csCaption(narrow
      ? ['焦点が近いと丸い軌道（地球）、', '遠いと細長い軌道（彗星）']
      : ['焦点が近いと丸に近い軌道（地球）、遠いと細長い軌道（ハレー彗星）'],
      orbitA * 0.92);
  }

  /* 楕円の壁で反射する波（ささやき回廊・結石破砕の共通部品） */
  function cns2ReflectPanel(cx, cy, aPx, cPx, t, a, mode) {
    var bPx = Math.sqrt(Math.max(1, aPx * aPx - cPx * cPx));
    var f = fx();
    var f1 = [cx - cPx, cy], f2 = [cx + cPx, cy];
    var ths = [0.52, 1.02, 1.52, 2.12, 2.72];
    var i, Q, t0, t1;

    csEllipse(cx, cy, aPx, bPx, a * 0.95, {
      width: Math.max(1.6, 2.0 * f), seed: 541
    });
    for (i = 0; i < ths.length; i++) {
      Q = [cx + Math.cos(ths[i]) * aPx, cy - Math.sin(ths[i]) * bPx];
      t0 = csCue(t, 0.04 + i * 0.055, 0.34 + i * 0.055);
      t1 = csCue(t, 0.30 + i * 0.055, 0.68 + i * 0.055);
      csLine(f1[0], f1[1], lerp(f1[0], Q[0], t0), lerp(f1[1], Q[1], t0),
        a * 0.75 * (t0 > 0 ? 1 : 0), {
          color: C.ink, width: Math.max(1.2, 1.5 * f), seed: 542 + i, jitter: 0.2
        });
      csLine(Q[0], Q[1], lerp(Q[0], f2[0], t1), lerp(Q[1], f2[1], t1),
        a * 0.85 * (t1 > 0 ? 1 : 0), {
          color: C.verm, width: Math.max(1.2, 1.6 * f), seed: 552 + i, jitter: 0.2
        });
      csDot(Q[0], Q[1], Math.max(2, 2.4 * f), C.ink, a * Math.min(1, t0 * 1.4));
    }

    /* 送り手（左の焦点） */
    var sp = Math.max(4, 5.2 * f);
    csGlow(f1[0], f1[1], sp, C.verm, a);
    csDot(f1[0], f1[1], Math.max(3.2, 4.2 * f), C.verm, a);
    /* 受け手（右の焦点） */
    var receive = csCue(t, 0.68, 0.86);
    csGlow(f2[0], f2[1], sp * (1 + receive * 0.5), C.verm, a * (0.5 + receive * 0.5));
    csDot(f2[0], f2[1], Math.max(3.2, 4.2 * f), C.verm, a);

    /* 文字は楕円の下側の空きへ置き、輪郭線・赤線と重ねない */
    var belowY = cy + bPx + csNote() * 1.35;
    if (mode === 0) {
      text('もしもし…', f1[0], belowY, {
        size: csNote(), weight: 700, alpha: a, color: C.light, maxWidth: cPx * 1.9
      });
      text('はっきり聞こえる！', f2[0], belowY, {
        size: csNote(), weight: 700, alpha: a * (0.4 + receive * 0.6),
        color: C.verm, maxWidth: cPx * 1.9
      });
    } else {
      /* 結石（右の焦点）と破砕の光 */
      var burst = csCue(t, 0.80, 0.95);
      csDot(f2[0], f2[1], Math.max(4.4, 6.0 * f), '#7A6A50', a);
      if (burst > 0.01) {
        var j, ang, len;
        for (j = 0; j < 8; j++) {
          ang = j * CNS_TAU / 8;
          len = Math.max(6, 9 * f) * burst;
          csLine(f2[0] + Math.cos(ang) * len * 0.55, f2[1] + Math.sin(ang) * len * 0.55,
            f2[0] + Math.cos(ang) * len * 1.5, f2[1] + Math.sin(ang) * len * 1.5,
            a * burst, { color: C.verm, width: Math.max(1.3, 1.7 * f), seed: 570 + j });
        }
        text('パリン！', f2[0], belowY, {
          size: csNote(), weight: 700, alpha: a * burst, color: C.verm, maxWidth: cPx * 1.75
        });
      }
      text('弱い衝撃波を出す', f1[0], belowY, {
        size: csNote(), weight: 700, alpha: a, color: C.light, maxWidth: cPx * 1.75
      });
    }
  }

  function cns2ReflectDraw(a, p) {
    var narrow = csNarrow();
    var hb = csHeading('焦点の波は、必ずもう一方の焦点へ集まる', a * 0.95, H * 0.055);
    var top = Math.max(hb + H * 0.035, H * 0.19);
    var bottom = H - Math.max(26, H * 0.085);
    var note = csNote();
    /* PC・スマホとも左右2列（左：ささやき回廊／右：結石破砕）。楕円の下に
       文字行を2行分あけ、見出しと楕円・文字が重ならないよう配分する */
    var titleH = note * (narrow ? 3.4 : 2.5);
    var labelH = note * 3.3;
    var availH = Math.max(40, bottom - top - titleH - labelH);
    var colW = W * 0.5;
    var aPx = Math.min(colW * 0.40, availH / 1.6);
    aPx = Math.max(28, aPx);
    var blockH = aPx * 1.6 + labelH;
    var cy = top + titleH + Math.max(0, (availH - blockH) * 0.5) + aPx * 0.8;
    var cxL = W * 0.25, cxR = W * 0.75;

    /* 左右同時表示せず段階化する：左（ささやき回廊）を核心 S2〜例 S3
       （p≈0.12〜0.45 を中心に反射が F₂ へ到達）、右（結石破砕）を医療例 S4
       （p≈0.60〜0.82 で衝撃波が結石へ集束）に出す。各パネルの局所時刻 t は
       全体 p を窓ごとに写像し、板内の反射進行は従来部品のまま使う */
    var leftA = a * csCue(p, 0.08, 0.20);
    var rightA = a * csCue(p, 0.58, 0.70);
    var tL = csCue(p, 0.10, 0.60);
    var tR = csCue(p, 0.58, 0.88);
    if (narrow) {
      text('ささやき回廊', cxL, top + note * 0.9, {
        size: note, weight: 700, alpha: leftA * 0.95, color: C.ink, maxWidth: colW * 0.92
      });
      text('結石破砕', cxR, top + note * 0.9, {
        size: note, weight: 700, alpha: rightA * 0.95, color: C.ink, maxWidth: colW * 0.92
      });
      text('メスを使わず、石だけに力を集める', cxR, top + note * 2.2, {
        size: note, alpha: rightA * 0.85, color: C.light, maxWidth: colW * 0.94
      });
    } else {
      text('ささやき回廊', cxL, top + note * 0.85, {
        size: note, weight: 700, alpha: leftA * 0.95, color: C.ink, maxWidth: colW * 0.92
      });
      text('結石破砕（メスを使わず、石だけに力を集める）', cxR, top + note * 0.85, {
        size: note, weight: 700, alpha: rightA * 0.95, color: C.ink, maxWidth: colW * 0.94
      });
    }

    cns2ReflectPanel(cxL, cy, aPx, aPx * 0.60, tL, leftA, 0);
    cns2ReflectPanel(cxR, cy, aPx, aPx * 0.60, tR, rightA, 1);
  }

  function cns2Draw(a) {
    var p = S.cns2P || 0, st = S.cns2Step || 0;
    if (a <= 0.01) return;
    if (st === 0) cns2StringDraw(a, p);
    else if (st === 1) cns2OrbitDraw(a, p);
    else cns2ReflectDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 3：放物線 — 光を1点に「集める」＆まっすぐ「飛ばす」            */
  /* ================================================================== */
  function cns3Enter(step) {
    cnsEnter(3);
    cns3Reset();
    S.cns3Step = step;
    S.cns3P = 0;
  }
  function cns3Tick(step, ms, p) {
    S.cns3Step = step;
    /* 音声長（p）があればそちらを優先し、なければ従来の尺で割る */
    S.cns3P = (p != null && isFinite(p)) ? clamp(p, 0, 1) : clamp(ms / (C3_DUR[step] || 12000), 0, 1);
  }

  /* 放物線（右向き）の点列。頂点 (vx, vy)、焦点距離 pPx */
  function cnsParaPts(vx, vy, pPx, yMax, n) {
    var pts = [], i, y;
    for (i = 0; i <= n; i++) {
      y = -yMax + (2 * yMax) * i / n;
      pts.push([vx + y * y / (4 * pPx), vy - y]);
    }
    return pts;
  }

  /* 光線の途中点に進行方向の小さな矢じりを付ける（先端が進行方向を向く） */
  function cnsRayArrow(x1, y1, x2, y2, frac, color, a) {
    if (a <= 0.01) return;
    var dx = x2 - x1, dy = y2 - y1;
    var len = Math.sqrt(dx * dx + dy * dy);
    if (!(len > 8)) return;
    var ux = dx / len, uy = dy / len;
    var px = x1 + dx * frac, py = y1 + dy * frac;
    var s = Math.max(5, Math.min(9, len * 0.16));
    var bx = px - ux * s, by = py - uy * s;
    var wx = -uy * s * 0.62, wy = ux * s * 0.62;
    csLine(px, py, bx + wx, by + wy, a, {
      color: color, width: Math.max(1.2, 1.5 * fx()), seed: 690, jitter: 0.05
    });
    csLine(px, py, bx - wx, by - wy, a, {
      color: color, width: Math.max(1.2, 1.5 * fx()), seed: 691, jitter: 0.05
    });
  }

  function cns3DishDraw(a, p) {
    var narrow = csNarrow();
    var hb = csHeading('焦点を彼方へ引っ張ると ＝ 放物線', a * 0.95, H * 0.055);
    var y0 = Math.max(hb + H * 0.04, H * 0.20);
    /* 図の下ラベルと下部キャプションが重ならないよう図の下端を上げる */
    var y1 = H * (narrow ? 0.785 : 0.835);
    var cy = (y0 + y1) * 0.5;
    var f = fx();
    var vx = W * (narrow ? 0.16 : 0.15);
    var pPx = Math.min(W * (narrow ? 0.105 : 0.082), (y1 - y0) * 0.19);
    var yMax = Math.min((y1 - y0) * 0.44, Math.sqrt(Math.max(1, (W * 0.94 - vx) * 4 * pPx)));
    /* 左焦点 F1 = vx + pPx を固定し、右焦点だけを彼方へ引っ張る。
       常に曲線は1本だけ：閉じた楕円がそのまま1本の放物線へ変形する */
    var shapeU = smoothstep(csCue(p, 0.08, 0.34));
    var a0 = 1.75 * pPx;
    var aCur = a0 / Math.pow(Math.max(0.005, 1 - 0.965 * shapeU), 2.2);
    var cCur = aCur - pPx;
    var bCur = Math.sqrt(Math.max(1e-6, pPx * (2 * aCur - pPx)));

    if (shapeU < 0.995) {
      /* 完全閉ループの楕円：u=0 が左頂点 (vx, cy)、u=±1 が右端 (vx+2aCur, cy)。
         th の非線形サンプリングで左頂点付近を高密度にし、画面内をクリップする */
      var pts = [], i, u, th;
      var N = 180;
      for (i = 0; i <= N; i++) {
        u = -1 + 2 * i / N;
        th = Math.PI * (u * Math.abs(u) * 0.75 + u * 0.25);
        pts.push([vx + aCur * (1 - Math.cos(th)), cy - bCur * Math.sin(th)]);
      }
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, y0 - 4, W * 0.96, (y1 - y0) + 8);
      ctx.clip();
      csPoly(pts, a * 0.95, {
        color: C.ink, width: Math.max(1.7, 2.1 * f), seed: 601, jitter: 0.16
      });
      ctx.restore();
    } else {
      /* 厳密な放物線を1本だけ（楕円との差は画面内で0.05px未満） */
      csPoly(cnsParaPts(vx, cy, pPx, yMax, 110), a, {
        color: C.ink, width: Math.max(1.8, 2.2 * f), seed: 602, jitter: 0.16
      });
    }

    /* 焦点たち */
    var F1 = [vx + pPx, cy];
    csGlow(F1[0], F1[1], Math.max(4, 5.4 * f), C.verm, a);
    csDot(F1[0], F1[1], Math.max(3.4, 4.4 * f), C.verm, a);
    if (narrow) {
      text('受信機（焦点）', F1[0] + csNote() * 0.5, F1[1] + csNote() * 1.9, {
        size: csNote(), weight: 700, alpha: a, color: C.verm, align: 'left', maxWidth: W * 0.62
      });
    } else {
      text('受信機（焦点）', F1[0] + csNote() * 3.4, F1[1] - csNote() * 2.2, {
        size: csNote(), weight: 700, alpha: a, color: C.verm, maxWidth: W * 0.42
      });
    }
    var F2x = vx + 2 * cCur + pPx;
    if (F2x < W * 0.94) {
      csDot(F2x, cy, Math.max(3.0, 4.0 * f), C.ink, a);
      text('F₂', F2x, cy - csNote() * 2.0, {
        size: csNote(), weight: 700, alpha: a, color: C.ink, maxWidth: 40
      });
    } else if (p < 0.42) {
      text('F₂ → 彼方へ…', W * 0.80, cy - csNote() * 2.4, {
        size: csNote(), weight: 700,
        alpha: a * (1 - csCue(p, 0.36, 0.42)), color: C.ink, maxWidth: W * 0.4
      });
    }

    /* 平行な電波は結論 S3（p≈0.37〜0.74）の中で飛来し、p≈0.36〜0.68 で
       入射→反射集光が完了するよう前倒しする */
    var rayA = csCue(p, 0.36, 0.44);
    if (rayA > 0.01) {
      var ys = [-0.72, -0.36, 0, 0.36, 0.72];
      var i2, yy, xHit;
      for (i2 = 0; i2 < ys.length; i2++) {
        yy = ys[i2] * yMax;
        xHit = vx + yy * yy / (4 * pPx);
        var t0 = 0.36 + i2 * 0.03;
        var tHit = t0 + 0.10;
        var tEnd = tHit + 0.10;
        var tIn = csCue(p, t0, tHit);
        var xStart = W * 0.94;
        if (tIn > 0.01) {
          csLine(xStart, cy - yy, lerp(xStart, xHit, tIn), cy - yy, a * rayA * 0.85, {
            color: C.indigo, width: Math.max(1.1, 1.4 * f), seed: 611 + i2, dash: [6, 4]
          });
          if (tIn > 0.35) {
            cnsRayArrow(xStart, cy - yy, xHit, cy - yy, tIn * 0.45, C.indigo, a * rayA);
          }
        }
        if (tIn >= 0.999) {
          var tRef = csCue(p, tHit, tEnd);
          if (tRef > 0.01) {
            csDot(xHit, cy - yy, Math.max(3.0, 4.0 * f), C.verm, a * rayA);
            csLine(xHit, cy - yy, lerp(xHit, F1[0], tRef), lerp(cy - yy, F1[1], tRef),
              a * rayA, { color: C.verm, width: Math.max(1.2, 1.5 * f), seed: 621 + i2 });
            if (tRef > 0.35) {
              cnsRayArrow(xHit, cy - yy, F1[0], F1[1], tRef * 0.5, C.verm, a * rayA);
            }
          }
        }
      }
    }

    var dishLabel = (shapeU < 0.995)
      ? ((vx + 2 * aCur <= W * 0.95) ? '閉じた楕円（2つの焦点がある）' : '焦点 F₂ を遠くへ → 端が閉まらなくなる')
      : '放物線（パラボラアンテナ）';
    text(dishLabel, W * 0.5, y1 + csNote() * (narrow ? 0.85 : 1.2), {
        size: csNote(), weight: 700, alpha: a, color: C.ink, maxWidth: W * 0.94
      });
    csCaption(narrow
      ? ['平行な電波が、たった1点に集まる']
      : ['遠くから平行に飛んできた電波が、たった1つの焦点に集まる'],
      a * 0.9 * csCue(p, 0.44, 0.66));
  }

  /* 放物線の反射シーン（mode 0: 集める / mode 1: 飛ばす） */
  function cns3ParaRow(y0, y1, mode, a, t) {
    var f = fx();
    var cy = (y0 + y1) * 0.5;
    var vx = W * 0.20;
    var pPx = Math.max(10, Math.min((y1 - y0) * 0.30, W * 0.055));
    var yMax = Math.min((y1 - y0) * 0.42, Math.sqrt(Math.max(1, (W * 0.90 - vx) * 4 * pPx)));
    csPoly(cnsParaPts(vx, cy, pPx, yMax, 90), a, {
      color: C.ink, width: Math.max(1.7, 2.1 * f), seed: 631
    });
    var F = [vx + pPx, cy];
    csGlow(F[0], F[1], Math.max(4, 5.4 * f), C.verm, a);
    var ys = [-0.66, -0.22, 0.22, 0.66];
    var i, yy, xHit, tt;
    for (i = 0; i < ys.length; i++) {
      yy = ys[i] * yMax;
      xHit = vx + yy * yy / (4 * pPx);
      /* 上段（集める）は序盤に完了させて静止。下段（飛ばす）は焦点→壁を
         p≈0.16〜0.43 で進め、続く平行ビーム形成と合わせ p≈0.18〜0.60 で完了 */
      tt = (mode === 0)
        ? csCue(t, 0.04 + i * 0.03, 0.24 + i * 0.03)
        : csCue(t, 0.16 + i * 0.035, 0.32 + i * 0.035);
      if (tt <= 0.01) continue;
      if (mode === 0) {
        csLine(W * 0.93, cy - yy, lerp(W * 0.93, xHit, tt), cy - yy, a * 0.7, {
          color: C.indigo, width: Math.max(1.1, 1.4 * f), seed: 641 + i, dash: [6, 4]
        });
        if (tt > 0.35) {
          cnsRayArrow(W * 0.93, cy - yy, xHit, cy - yy, tt * 0.45, C.indigo, a * 0.7);
        }
        if (tt > 0.5) {
          var u = csCue(t, 0.26 + i * 0.03, 0.46 + i * 0.03);
          csLine(xHit, cy - yy, lerp(xHit, F[0], u), lerp(cy - yy, F[1], u), a * 0.9, {
            color: C.verm, width: Math.max(1.2, 1.5 * f), seed: 651 + i
          });
          if (u > 0.35) {
            cnsRayArrow(xHit, cy - yy, F[0], F[1], u * 0.5, C.verm, a * 0.9);
          }
        }
      } else {
        csLine(F[0], F[1], lerp(F[0], xHit, tt), lerp(F[1], cy - yy, tt), a * 0.9, {
          color: C.verm, width: Math.max(1.2, 1.5 * f), seed: 661 + i
        });
        if (tt > 0.35) {
          cnsRayArrow(F[0], F[1], xHit, cy - yy, tt * 0.5, C.verm, a * 0.9);
        }
        if (tt > 0.5) {
          /* 平行ビーム形成は p≈0.34〜0.60 で完了させ、後半は完成ビームが輝く */
          var u2 = csCue(t, 0.34 + i * 0.035, 0.49 + i * 0.035);
          csLine(xHit, cy - yy, lerp(xHit, W * 0.93, u2), cy - yy, a * 0.85, {
            color: C.indigo, width: Math.max(1.2, 1.5 * f), seed: 671 + i
          });
          if (u2 > 0.35) {
            cnsRayArrow(xHit, cy - yy, W * 0.93, cy - yy, u2 * 0.5, C.indigo, a * 0.85);
          }
        }
      }
    }
    if (mode === 1) {
      csDot(F[0], F[1], Math.max(4.0, 5.2 * f), '#E8C34A', a);
      csGlow(F[0], F[1], Math.max(6, 8 * f), '#E8C34A', a * (0.4 + 0.6 * csCue(t, 0.16, 0.30)));
      text('電球', F[0], F[1] - csNote() * 2.4, {
        size: csNote(), weight: 700, alpha: a * csCue(t, 0.16, 0.28), color: C.verm, maxWidth: 60
      });
    } else {
      csDot(F[0], F[1], Math.max(3.4, 4.4 * f), C.verm, a);
    }
  }

  function cns3LightDraw(a, p) {
    var hb = csHeading('逆再生すると、最強のビームになる', a * 0.95, H * 0.055);
    var top = Math.max(hb + H * 0.035, H * 0.19);
    var bottom = H - Math.max(20, H * 0.075);
    var mid = (top + bottom) * 0.5;

    cns3ParaRow(top, mid - H * 0.01, 0, a, p);
    text('同じ向きの光を 1 点へ ＝ パラボラ（集める）', W * 0.5, top + csNote() * 1.1, {
      size: csNote(), weight: 700, alpha: a * 0.95, color: C.indigo, maxWidth: W * 0.94
    });
    csLine(W * 0.10, mid, W * 0.90, mid, a * 0.20, {
      color: C.light, width: 1, seed: 680, dash: [5, 6]
    });
    cns3ParaRow(mid + H * 0.01, bottom, 1, a, p);
    text('1 点から出た光を同じ向きに ＝ ヘッドライト（飛ばす）', W * 0.5,
      bottom + csNote() * 1.1, {
        size: csNote(), weight: 700, alpha: a * 0.95, color: C.verm, maxWidth: W * 0.94
      });
  }

  function cns3Draw(a) {
    var p = S.cns3P || 0, st = S.cns3Step || 0;
    if (a <= 0.01) return;
    if (st === 0) cns3DishDraw(a, p);
    else cns3LightDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 4：双曲線 — 「距離の差」から見えない発信源を探す               */
  /* ================================================================== */
  function cns4Enter(step) {
    cnsEnter(4);
    cns4Reset();
    S.cns4Step = step;
    S.cns4P = 0;
  }
  function cns4Tick(step, ms, p) {
    S.cns4Step = step;
    /* 音声長（p）があればそちらを優先し、なければ従来の尺で割る */
    S.cns4P = (p != null && isFinite(p)) ? clamp(p, 0, 1) : clamp(ms / (C4_DUR[step] || 12000), 0, 1);
  }

  /* 2点 p1,p2 と距離の差 d から、枠 [top,bottom]×[margin,W-margin] に収まる t の上限を出す */
  function cnsHyperTFor(p1, p2, d, top, bottom, margin) {
    var mx = (p1[0] + p2[0]) * 0.5, my = (p1[1] + p2[1]) * 0.5;
    var c = csDist(p1[0], p1[1], p2[0], p2[1]) / 2;
    var a = Math.min(Math.abs(d) / 2, c * 0.985);
    var gapY = Math.max(12, Math.min(my - top, bottom - my));
    var gapX = Math.min(mx, W - mx) - (margin == null ? 12 : margin);
    return csHyperTMax(a, c, gapY, gapX);
  }

  /* 斜めの枝でも枠からはみ出さないよう、t を縮めながら点列を作る */
  function csHyperFit(p1, p2, d, top, bottom, margin) {
    var m = margin == null ? 12 : margin;
    var t = cnsHyperTFor(p1, p2, d, top, bottom, m);
    var tries, i, pts, ok, p;
    for (tries = 0; tries < 14; tries++) {
      pts = csHyperPts(p1, p2, d, t, 26);
      ok = true;
      for (i = 0; i < pts.length; i++) {
        p = pts[i];
        if (!p || !isFinite(p[0]) || !isFinite(p[1])) continue;
        if (p[0] < m - 1 || p[0] > W - m + 1 || p[1] < top - 1 || p[1] > bottom + 1) {
          ok = false;
          break;
        }
      }
      if (ok) return pts;
      t *= 0.82;
      if (t < 0.22) break;
    }
    return csHyperPts(p1, p2, d, Math.max(0.18, t), 26);
  }

  /* 発信源 T を厳密に通る双曲線の枝：
     d = |T-f1|-|T-f2|、a=|d|/2、c=|f2-f1|/2、中心=2焦点の中点、軸方向=u。
     (side*a*cosh(t), b*sinh(t)) を軸方向へ回転・平行移動して描く。
     T に対応する tT を必ず点列に含め、両側へ span だけ伸ばす（枠外なら縮める）。 */
  function cnsHyperThrough(f1, f2, T, top, bottom, margin) {
    var m = margin == null ? 12 : margin;
    var dx = f2[0] - f1[0], dy = f2[1] - f1[1];
    var dist = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / dist, uy = dy / dist;
    var vx = -uy, vy = ux;
    var mx = (f1[0] + f2[0]) * 0.5, my = (f1[1] + f2[1]) * 0.5;
    var c = dist / 2;
    var d = csDist(T[0], T[1], f1[0], f1[1]) - csDist(T[0], T[1], f2[0], f2[1]);
    var a = Math.min(Math.abs(d) / 2, c * 0.985);
    if (!(a > 0.5)) return [];
    var b = Math.sqrt(Math.max(1e-6, c * c - a * a));
    var side = d >= 0 ? 1 : -1;
    var relX = T[0] - mx, relY = T[1] - my;
    var yT = relX * vx + relY * vy;
    var tT = csAsinh(clamp(yT / b, -3, 3));
    var ptAt = function (t) {
      var X = side * a * Math.cosh(t);
      var Y = b * Math.sinh(t);
      return [mx + ux * X + vx * Y, my + uy * X + vy * Y];
    };
    var inFrame = function (p) {
      return isFinite(p[0]) && isFinite(p[1]) &&
        p[0] >= m && p[0] <= W - m && p[1] >= top && p[1] <= bottom;
    };
    var segOk = function (t1, t2) {
      var k, t;
      for (k = 0; k <= 10; k++) {
        t = t1 + (t2 - t1) * k / 10;
        if (!inFrame(ptAt(t))) return false;
      }
      return true;
    };
    /* T から両方向へ、枠内に収まる限りいっぱいに伸ばす */
    var tLo = tT, tHi = tT, guard, nt;
    for (guard = 0; guard < 40; guard++) {
      nt = tLo - 0.08;
      if (!segOk(nt, tLo)) break;
      tLo = nt;
    }
    for (guard = 0; guard < 40; guard++) {
      nt = tHi + 0.08;
      if (!segOk(tHi, nt)) break;
      tHi = nt;
    }
    var n = 48, ts = [], i, t;
    for (i = 0; i <= n; i++) ts.push(tLo + (tHi - tLo) * i / n);
    ts.push(tT);
    ts.sort(function (p, q) { return p - q; });
    var pts = [];
    for (i = 0; i < ts.length; i++) pts.push(ptAt(ts[i]));
    return pts;
  }

  /* 観測点（受信局）のマーク */
  function cns4Station(x, y, label, a, col, f) {
    var r = Math.max(3.2, 4.4 * f);
    csDot(x, y, r, col, a);
    ctx.save();
    ctx.globalAlpha = a * 0.85;
    ctx.strokeStyle = col;
    ctx.lineWidth = Math.max(1, 1.2 * f);
    ctx.beginPath();
    ctx.arc(x, y, r * 2.1, 0, CNS_TAU);
    ctx.stroke();
    ctx.restore();
    text(label, x, y + Math.max(15, csNote() * 2.0), {
      size: csNote(), weight: 700, alpha: a, color: col, maxWidth: Math.max(60, r * 12)
    });
  }

  function cns4DiffDraw(a, p) {
    var narrow = csNarrow(), f = fx();
    var hb = csHeading('距離の差が一定 ＝ 双曲線', a * 0.95, H * 0.055);
    var cy = H * (narrow ? 0.60 : 0.62);
    var cx = W * 0.5;
    var half = W * (narrow ? 0.30 : 0.27);
    var A = [cx - half, cy], B = [cx + half, cy];
    /* 距離差の比率を見やすく誇張した双曲線（A 側の枝）上に雷を置く。
       a = 0.58c とすると b が小さくなり、頂点から上下へはっきりカーブする */
    var aDraw = half * 0.58;
    var bDraw = Math.sqrt(Math.max(1, half * half - aDraw * aDraw));
    var sY = cy - Math.min(H * (narrow ? 0.22 : 0.20), half * 0.72);
    var sX = aDraw * Math.sqrt(1 + Math.pow((sY - cy) / bDraw, 2));
    var S0 = [cx - sX, sY];
    /* 雷の例 S3（p≈0.30〜0.52）に合わせ雷マーク・波紋を出し、双曲線 hypA は
       結論 S5（p≈0.66〜0.86）で描く（slot 短縮分も含め後方へ寄せる） */
    var stA = a * csCue(p, 0.02, 0.22);
    var boltA = a * csCue(p, 0.30, 0.40);
    var wave = csCue(p, 0.36, 0.52);
    var hypA = csCue(p, 0.66, 0.86);

    /* 波紋（発信源から） */
    if (wave > 0.01) {
      var i, rr;
      for (i = 0; i < 4; i++) {
        rr = (wave * 1.6 - i * 0.16) * Math.max(half, H * 0.1);
        if (rr <= 2) continue;
        ctx.save();
        ctx.globalAlpha = a * Math.max(0, 0.30 - i * 0.05) * wave;
        ctx.strokeStyle = C.indigo;
        ctx.lineWidth = Math.max(1, 1.2 * f);
        ctx.beginPath();
        ctx.arc(S0[0], S0[1], rr, 0, CNS_TAU);
        ctx.stroke();
        ctx.restore();
      }
    }

    /* 双曲線（A 側の枝）：下部説明文より上でクリップし、画面の左右余白内に収める */
    if (hypA > 0.01) {
      var topLim = Math.max(hb + H * 0.03, H * 0.19);
      var botLim = H * 0.905 - csNote() * 3.4;
      csPoly(cnsHyperThrough(A, B, S0, topLim, botLim, Math.max(14, W * 0.04)), a * hypA, {
        color: C.verm, width: Math.max(2.0, 2.6 * f), seed: 701, jitter: 0.15
      });
    }

    if (stA > 0.01) {
      cns4Station(A[0], A[1], 'A さん', a * stA, C.indigo, f);
      cns4Station(B[0], B[1], 'B さん', a * stA, C.indigo, f);
      csLine(A[0], A[1], B[0], B[1], a * stA * 0.3, {
        color: C.light, width: 1, seed: 702, dash: [4, 5]
      });
    }

    /* 雷（発信源）：ギザギザの稲妻マーク（⚡）を塗りで描く */
    if (boltA > 0.01) {
      var bs = Math.max(13, 19 * f) * boltA;
      var boltPts = [
        [0.30, -0.62], [-0.34, 0.10], [-0.04, 0.10],
        [-0.26, 0.62], [0.38, -0.14], [0.06, -0.14]
      ];
      var j;
      ctx.save();
      ctx.globalAlpha = a * boltA;
      ctx.fillStyle = C.verm;
      ctx.strokeStyle = 'rgba(146,38,28,0.9)';
      ctx.lineWidth = Math.max(1, 1.3 * f);
      ctx.lineJoin = 'round';
      ctx.beginPath();
      for (j = 0; j < boltPts.length; j++) {
        var bx2 = S0[0] + boltPts[j][0] * bs;
        var by2 = S0[1] + boltPts[j][1] * bs;
        if (j === 0) ctx.moveTo(bx2, by2); else ctx.lineTo(bx2, by2);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      text('雷', S0[0] + csNote() * 2.6, S0[1] - csNote() * 1.6, {
        size: csNote(), weight: 700, alpha: a * boltA, color: C.verm, maxWidth: 40
      });
    }

    var y = H * 0.905;
    text('A に届いてから B へ ＋1.0 秒 → 距離で 340 m の差', W * 0.5, y, {
      size: csVal(), weight: 700, alpha: a * csCue(p, 0.40, 0.60), maxWidth: W * 0.95
    });
    text('「B までの距離 − A までの距離 ＝ 340 m」の点を集めると双曲線',
      W * 0.5, y - csNote() * 2.0, {
        size: csNote(), alpha: a * csCue(p, 0.76, 0.90), color: C.light, maxWidth: W * 0.95
      });
  }

  function cns4PlayDraw(a) {
    var narrow = csNarrow(), f = fx();
    var hb = csHeading('時間差を変えると、カーブが動く', a * 0.95, H * 0.055);
    var cx = W * 0.5;
    var bottom = narrow
      ? H - Math.max(10, H * 0.04) - csReserve()
      : H - Math.max(16, H * 0.06) - csReserve();
    var top = narrow
      ? Math.max(hb + H * 0.015, H * 0.22)
      : Math.max(hb + H * 0.04, H * 0.24);
    var textTop = narrow
      ? bottom - csVal() * 1.15 - csNote() * 1.1
      : bottom - csVal() * 1.05 - csNote() * 1.3;
    var cy = narrow ? top + (textTop - top) * 0.44 : (top + bottom) * 0.5;
    var half = Math.min(W * (narrow ? 0.34 : 0.29), H * 0.34);
    var A = [cx - half, cy], B = [cx + half, cy];
    var d = clamp(S.cnsTD == null ? 1.2 : S.cnsTD, 0, 3.4);
    var dPx = d / 4 * (2 * half);

    /* 2点を結ぶ線 */
    csLine(A[0], A[1], B[0], B[1], a * 0.3, {
      color: C.light, width: 1, seed: 720, dash: [4, 5]
    });

    if (d <= 0.11) {
      /* 差 0 ＝ 垂直二等分線 */
      var mY = (A[1] + B[1]) * 0.5;
      csLine(cx, top, cx, textTop, a, {
        color: C.verm, width: Math.max(2.0, 2.6 * f), seed: 721, jitter: 0.15
      });
      text('差 0 ＝ 真ん中の垂直二等分線', cx + (narrow ? 6 : 10), top + csNote() * 1.1, {
        size: csNote(), weight: 700, alpha: a, color: C.verm, align: 'left', maxWidth: W * 0.44
      });
    } else {
      var gapY = Math.max(12, Math.min(cy - top, textTop - cy));
      /* -dPx は左側＝A に近い枝（B の方が遠い本命）を赤実線で強調し、
         +dPx は右側＝B に近い反対側の枝を薄い灰色点線にする */
      csPoly(csHyperFit(A, B, -dPx, top, textTop, Math.max(14, half * 0.10)), a, {
        color: C.verm, width: Math.max(2.0, 2.6 * f), seed: 723, jitter: 0.2
      });
      csPoly(csHyperFit(A, B, dPx, top, textTop, Math.max(14, half * 0.10)), a * 0.28, {
        color: C.light, width: Math.max(1.3, 1.6 * f), seed: 722, dash: [6, 5]
      });
      if (narrow) {
        text('A に近い側の双曲線', cx, top + csNote() * 0.85, {
          size: csNote(), weight: 700, alpha: a * 0.85, color: C.verm, align: 'center', maxWidth: W * 0.9
        });
      } else {
        text('A に近い側の双曲線', Math.max(W * 0.16, cx - dPx * 0.5 - half * 0.42), cy - gapY * 0.72, {
          size: csNote(), weight: 700, alpha: a * 0.85, color: C.verm, maxWidth: W * 0.44
        });
      }
    }

    cns4Station(A[0], A[1], narrow ? 'A' : '観測点A', a, C.indigo, f);
    cns4Station(B[0], B[1], narrow ? 'B' : '観測点B', a, C.indigo, f);

    text('距離の差 d = ' + csFmt(d) + (d <= 0.11 ? '' : '（B の方が遠い）'),
      cx, bottom - csVal() * 1.05, {
      size: csVal(), weight: 700, alpha: a, maxWidth: W * 0.9
    });
    text(d <= 0.11 ? '差が 0 → 二つの観測点から等しい距離の直線'
      : '差が大きいほど、カーブは近い観測点の側へ曲がる', cx,
      bottom - csVal() * 1.05 + csNote() * 1.85, {
        size: csNote(), alpha: a * 0.9, color: d <= 0.11 ? C.verm : C.light, maxWidth: W * 0.94
      });
  }

  function cns4LocateDraw(a, p) {
    var narrow = csNarrow(), f = fx();
    var hb = csHeading('観測点を3つにすると、1点で確定する', a * 0.95, H * 0.055);
    var cx = W * 0.5;
    var top = Math.max(hb + H * 0.05, H * 0.22);
    var bottom = H * (narrow ? 0.84 : 0.88);
    var cy = (top + bottom) * 0.5;
    var half = Math.min(W * (narrow ? 0.30 : 0.26), H * 0.30);
    var A = [cx - half, cy - H * 0.03];
    var B = [cx + half, cy - H * 0.03];
    var PtC = [cx, cy + (narrow ? Math.min(H * 0.155, half * 0.68) : Math.min(H * 0.22, half * 0.86))];
    var S0 = [cx - half * 0.45, cy - Math.min(H * 0.20, half * 1.15)];
    /* slot が旧 dur 尺から約 +6% 後ろへ寄る分だけ閾値を比例補正 */
    var app1 = csCue(p, 0.06, 0.42);
    var app2 = csCue(p, 0.38, 0.70);
    var lock = csCue(p, 0.68, 0.91);

    /* T（発信源）を厳密に通る2本の双曲線：A-B の距離差と B-C の距離差。
       どちらも媒介変数の点列に tT を含むため、T でピタッと交差する。 */
    var clipBot = bottom - 4;
    if (app1 > 0.01) {
      csPoly(cnsHyperThrough(A, B, S0, top, clipBot, 12), a * app1, {
        color: C.indigo, width: Math.max(1.8, 2.3 * f), seed: 741, jitter: 0.08
      });
    }
    if (app2 > 0.01) {
      csPoly(cnsHyperThrough(B, PtC, S0, top, clipBot, 12), a * app2, {
        color: '#D98A2B', width: Math.max(1.8, 2.3 * f), seed: 742, jitter: 0.08
      });
    }

    cns4Station(A[0], A[1], 'A', a, C.indigo, f);
    cns4Station(B[0], B[1], 'B', a, C.indigo, f);
    cns4Station(PtC[0], PtC[1], 'C', a * app2, '#B4701F', f);

    /* ロックオン */
    if (lock > 0.01) {
      var r0 = Math.max(9, 13 * f) * (1 + 0.35 * Math.sin(p * 22));
      ctx.save();
      ctx.globalAlpha = a * lock * 0.9;
      ctx.strokeStyle = C.verm;
      ctx.lineWidth = Math.max(1.4, 1.9 * f);
      ctx.beginPath();
      ctx.arc(S0[0], S0[1], r0, 0, CNS_TAU);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(S0[0], S0[1], r0 * 1.9, 0, CNS_TAU);
      ctx.stroke();
      ctx.restore();
      csDot(S0[0], S0[1], Math.max(3.6, 4.8 * f), C.verm, a * lock);
    }

    text(lock > 0.4 ? '★ 発信源ここ！（座標特定）' : '二本の双曲線の交点を探そう',
      cx, narrow ? H * 0.935 : bottom + csNote() * 1.2, {
        size: lock > 0.4 ? csVal() : csNote(), weight: 700,
        alpha: a * csCue(p, 0.21, 0.53), color: lock > 0.4 ? C.verm : C.ink,
        maxWidth: W * 0.94
      });
  }

  function cns4Draw(a) {
    var p = S.cns4P || 0, st = S.cns4Step || 0;
    if (a <= 0.01) return;
    if (st === 0) cns4DiffDraw(a, p);
    else if (st === 1) cns4PlayDraw(a);
    else cns4LocateDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 5：切る角度と焦点がつなぐ、宇宙と日常の家族                    */
  /* ================================================================== */
  function cns5Enter(step) {
    cnsEnter(5);
    cns5Reset();
    S.cns5Step = step;
    S.cns5P = 0;
  }
  function cns5Tick(step, ms, p) {
    S.cns5Step = step;
    /* 音声長（p）があればそちらを優先し、なければ従来の尺で割る */
    S.cns5P = (p != null && isFinite(p)) ? clamp(p, 0, 1) : clamp(ms / (C5_DUR[step] || 12000), 0, 1);
  }

  function csCard(x, y, w, h, title, sub, kind, a) {
    if (a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = 'rgba(34,34,34,0.26)';
    ctx.lineWidth = Math.max(1, 1.1 * fx());
    roundRectPath(x, y, w, h, Math.min(10, w * 0.06));
    ctx.stroke();
    ctx.restore();
    var gs = Math.min(w, h) * 0.19;
    csGlyph(kind, x + w * 0.18, y + h * 0.45, gs, a, 0.3);
    text(title, x + w * 0.34, y + h * 0.36, {
      size: Math.max(13, Math.min(csTitle(), w * 0.155)), weight: 700,
      align: 'left', alpha: a, maxWidth: w * 0.62
    });
    text(sub, x + w * 0.34, y + h * 0.68, {
      size: csNote(), align: 'left', alpha: a * 0.9, color: C.light, maxWidth: w * 0.62
    });
  }

  /* 大型望遠鏡（カセグレン式）：主鏡（中央に穴）→ 手前の副鏡で折り返し →
     主鏡の穴を通って左後方の接眼レンズへ集まる正しい光路 */
  function cns5Telescope(x0, y0, w, h, a, p) {
    if (a <= 0.01) return;
    var f = fx();
    var narrow = csNarrow();
    var cy = y0 + h * (narrow ? 0.42 : 0.44);
    var pPx = Math.max(10, w * 0.30);
    var vx = x0 + w * 0.30;
    var yMax = Math.min(h * (narrow ? 0.30 : 0.36), Math.sqrt(Math.max(1, (x0 + w * 0.94 - vx) * 4 * pPx)));
    var holeY = Math.max(5, h * 0.075);
    var F = [vx + pPx, cy];
    /* 副鏡は主鏡の焦点より手前（光軸上）。主鏡へ向かう光が折り返す面は
       主鏡側（左）へ凸にする */
    var mx = vx + pPx * 0.42;
    var i, yy, xHit, frac, secX, secY, rSec, bulge, secPts, ptsUp, ptsDn, u2;

    /* 入射光が副鏡面に当たる高さから副鏡の大きさを決める */
    rSec = 0;
    for (i = 0; i < 4; i++) {
      yy = [-0.72, -0.50, 0.50, 0.72][i] * yMax;
      xHit = vx + yy * yy / (4 * pPx);
      frac = (F[0] - mx) / Math.max(1, F[0] - xHit);
      secY = yy * frac;
      if (Math.abs(secY) > rSec) rSec = Math.abs(secY);
    }
    rSec = Math.min(h * 0.30, rSec * 1.08 + 3);
    bulge = Math.max(4, rSec * 0.38);

    /* 主鏡：中央の小さな穴を避けて上下2つの弧で描く */
    ptsUp = [];
    ptsDn = [];
    for (i = 0; i <= 80; i++) {
      yy = -yMax + (2 * yMax) * i / 80;
      if (Math.abs(yy) < holeY) continue;
      u2 = [vx + yy * yy / (4 * pPx), cy - yy];
      if (yy < 0) ptsUp.push(u2); else ptsDn.push(u2);
    }
    csPoly(ptsUp, a * 0.95, {
      color: C.ink, width: Math.max(1.5, 1.9 * f), seed: 801
    });
    csPoly(ptsDn, a * 0.95, {
      color: C.ink, width: Math.max(1.5, 1.9 * f), seed: 802
    });

    /* 双曲面小鏡（副鏡）：左へ凸の小さな弧。支柱で光軸に支える */
    secPts = [];
    for (i = 0; i <= 24; i++) {
      yy = -rSec + (2 * rSec) * i / 24;
      secPts.push([mx - bulge * Math.sqrt(Math.max(0, 1 - (yy / rSec) * (yy / rSec))), cy - yy]);
    }
    csPoly(secPts, a * 0.95, {
      color: C.indigo, width: Math.max(1.5, 1.9 * f), seed: 803
    });
    csLine(mx + bulge * 0.4, cy - rSec, mx + bulge * 0.4, cy + rSec, a * 0.35, {
      color: C.indigo, width: 1, seed: 804, dash: [3, 4]
    });

    /* 接眼レンズ（主鏡の左後方・光軸上） */
    var E = [vx - w * 0.17, cy];
    ctx.save();
    ctx.globalAlpha = a * 0.95;
    ctx.strokeStyle = C.verm;
    ctx.lineWidth = Math.max(1.2, 1.6 * f);
    ctx.beginPath();
    ctx.ellipse(E[0], E[1], Math.max(3.5, 5 * f), Math.max(7, h * 0.085), 0, 0, CNS_TAU);
    ctx.stroke();
    ctx.restore();
    csDot(E[0], E[1], Math.max(2.4, 3.2 * f), C.verm, a);

    /* 光路：右から平行光 → 主鏡 → 副鏡で左向きに折り返し → 穴 → 接眼レンズ */
    for (i = 0; i < 4; i++) {
      yy = [-0.72, -0.50, 0.50, 0.72][i] * yMax;
      xHit = vx + yy * yy / (4 * pPx);
      frac = (F[0] - mx) / Math.max(1, F[0] - xHit);
      secY = yy * frac;
      secX = mx - bulge * Math.sqrt(Math.max(0, 1 - (secY / rSec) * (secY / rSec)));
      csLine(x0 + w * 0.97, cy - yy, xHit, cy - yy,
        a * 0.5, { color: C.light, width: 1, seed: 810 + i, dash: [5, 5] });
      csLine(xHit, cy - yy, secX, cy - secY,
        a * 0.65, { color: C.indigo, width: Math.max(1, 1.3 * f), seed: 820 + i });
      csLine(secX, cy - secY, E[0], E[1],
        a * 0.75, { color: C.verm, width: Math.max(1.1, 1.4 * f), seed: 830 + i });
    }

    /* ラベル：鏡・光路と重ならない位置に分ける */
    text('放物面鏡', vx + w * (narrow ? 0.05 : 0.07),
      cy + yMax + csNote() * (narrow ? 0.85 : 1.1), {
      size: csNote(), alpha: a * 0.95, color: C.ink, maxWidth: w * 0.34
    });
    text('双曲面小鏡', mx + bulge + csNote() * 2.6, cy - rSec - csNote() * 0.7, {
      size: csNote(), alpha: a * 0.95, color: C.indigo, maxWidth: w * 0.40, align: 'left'
    });
    text('接眼レンズ', E[0], cy + (narrow ? Math.max(12, h * 0.22) : h * 0.20), {
      size: csNote(), alpha: a * 0.95, color: C.verm, maxWidth: w * 0.34
    });
  }

  function cns5WrapDraw(a, p) {
    var narrow = csNarrow();
    var hb = csHeading('円錐の切り口が、宇宙と暮らしをつなぐ', a * 0.95, H * 0.055);
    var gap = Math.min(W * 0.02, 18);
    /* カード3枚を一斉ではなく S2/S3/S4 の発話順（0.06 / 0.22 / 0.37）に段階出現 */
    var cardStarts = [0.06, 0.22, 0.37];
    var teleA = csCue(p, 0.46, 0.82);
    var i, x, y, w, h;

    /* スマホでも PC でも横3列。カード → 望遠鏡図 → キャプションの順に分離する */
    w = Math.min(W * (narrow ? 0.30 : 0.29), (W * 0.96 - gap * 2) / 3);
    h = narrow ? Math.max(46, H * 0.21) : H * 0.20;
    y = hb + H * (narrow ? 0.015 : 0.03);
    var titles = ['楕円', '放物線', '双曲線'];
    var subs = narrow
      ? ['惑星・医療', '1つの焦点', '位置の特定']
      : ['合計が同じ → 惑星・医療', '平行な波 ⇔ 1つの焦点', '差が同じ → 位置の特定'];
    for (i = 0; i < 3; i++) {
      x = W * 0.5 - (w * 3 + gap * 2) / 2 + i * (w + gap);
      csCard(x, y, w, h, titles[i], subs[i], i,
        a * csCue(p, cardStarts[i], cardStarts[i] + 0.12));
    }
    var teleTop = y + h + H * (narrow ? 0.015 : 0.03);
    var teleBot = H * (narrow ? 0.86 : 0.875);
    cns5Telescope(narrow ? W * 0.04 : W * 0.16, teleTop,
      W * (narrow ? 0.92 : 0.68), Math.max(60, teleBot - teleTop), a * teleA, p);
    text(narrow ? 'たった1つの立体の切り口が、暮らしと宇宙をつなぐ'
      : '大型天体望遠鏡：放物面で集め、双曲面で折り返す', W * 0.5,
      narrow ? H * 0.94 : teleBot + csNote() * 1.3, {
      size: csNote(), weight: 700,
      /* 狭幅時の最終結論文は S6（p≈0.78〜0.92）に同期、広幅は望遠鏡図に合わせる */
      alpha: a * (narrow ? csCue(p, 0.78, 0.92) : teleA), color: C.ink, maxWidth: W * 0.94
    });
  }

  function cns5Draw(a) {
    if (a <= 0.01) return;
    cns5WrapDraw(a, S.cns5P || 0);
  }

  /* ================================================================== */
  /* 体験（スライダー）                                                   */
  /* ================================================================== */
  function cnsSetCone(v) {
    var d = Math.round(clamp(v, 0, 90));
    S.cnsCone = clamp(d, 0, 90);
    if (nValue) nValue.textContent = String(Math.round(S.cnsCone)) + '°';
  }
  function cnsSetTD(v) {
    var d = Math.round(clamp(v, 0, 3.4) / 0.2) * 0.2;
    S.cnsTD = clamp(d, 0, 3.4);
    if (nValue) nValue.textContent = csFmt(S.cnsTD, 1);
  }

  function cnsConeText() {
    var deg = Math.round(S.cnsCone == null ? 30 : S.cnsCone);
    return '切る角度 ' + deg + '° ／ ' + cnsConeLabel(deg) +
      '（0°円・45°放物線・46°以上双曲線）';
  }
  function cnsTDText() {
    var d = S.cnsTD == null ? 1.2 : S.cnsTD;
    return '距離の差 d = ' + csFmt(d) + ' ／ ' +
      (d <= 0.11 ? 'ちょうど真ん中の直線' : '双曲線の枝が開いている');
  }

  function cnsPromptText() {
    var k = promptKind();
    if (k === 'cns_cone') return cnsConeText();
    if (k === 'cns_tdiff') return cnsTDText();
    return '';
  }

  function cnsSyncReadout() {
    if (!readoutEl) return;
    var want = cnsPromptText();
    if (!want) return;
    if (readoutEl.textContent !== want) readoutEl.textContent = want;
  }

  var CNS_PROMPTS = {
    cns_cone: {
      title: '包丁の角度を変えてみよう',
      hint: 'スライダー（または ← → キー）で円錐を切る角度を動かすと、切り口が 円 → 楕円 → 放物線 → 双曲線 と変わります。45° は円錐の壁とぴったり同じ角度。閉じていた楕円がパカッと開く境目を探してみましょう。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: '切る角度',
        min: 0, max: 90, step: 1,
        get: function () { return S.cnsCone; },
        set: function (v) { cnsSetCone(v); },
        format: function (v) { return String(Math.round(v)); },
        valueText: function () { return cnsConeText(); }
      },
      onShow: function () {
        if (nValue) nValue.textContent = String(Math.round(S.cnsCone)) + '°';
      },
      readout: function () { cnsSyncReadout(); }
    },
    cns_tdiff: {
      title: '到着時間差を変えてみよう',
      hint: 'スライダー（または ← → キー）で、二つの観測点に波が届く時間の差を動かすと、発信源がいそうな双曲線が動きます。差を 0 にすると、ちょうど真ん中の垂直二等分線になります。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: '到着の時間差（距離の差）',
        min: 0, max: 3.4, step: 0.2,
        get: function () { return S.cnsTD; },
        set: function (v) { cnsSetTD(v); },
        format: function (v) { return Number(v).toFixed(1); },
        valueText: function () { return cnsTDText(); }
      },
      onShow: function () {
        if (nValue) nValue.textContent = csFmt(S.cnsTD, 1);
      },
      readout: function () { cnsSyncReadout(); }
    }
  };

  /* ================================================================== */
  /* 12ステップ（docs/app14-scripts/15-二次曲線.md の id / scene / speech）*/
  /* ================================================================== */
  var STEPS_CONIC_STD = [
    /* ---- Scene 1：円錐を包丁で切ると生まれる「カーブの4兄弟」 ---- */
    {
      id: 'cns1-hook', unit: 'conic_std', scene: 1, dur: 26780, voiceAt: 0.2,
      speech: '太陽のまわりを回る惑星の軌道。宇宙の電波を受け取るパラボラアンテナのお皿。そして雷が落ちた場所を突き止めるレーダー。まったく別に見えるこの三つの仕組みですが、実はどれも、ある身近な立体を包丁でスパッと切ったときの「切り口」から生まれた兄弟なんです。その立体とは、アイスクリームのコーンと同じ形、「円錐」です。',
      enter: function () { cns1Enter(0); },
      tick: function (p, ms) { cns1Tick(0, ms, p); }
    },
    {
      id: 'cns1-cone', unit: 'conic_std', scene: 1, dur: 31230, voiceAt: 0.2,
      speech: '二つの円錐を、とがった先端どうしで上下に合わせた形を想像してみてください。これを水平にスパッと切れば、切り口はまん丸の「円」。少し斜めに切ると、細長い「楕円」になります。さらに角度を急にして、円錐の斜めの壁とぴったり同じ角度で切ると、端が閉じない「放物線」に変身します。そしてもっと急に立てて切ると、上下両方の円錐に当たって二本のカーブ――「双曲線」が生まれるんです。',
      enter: function () { cns1Enter(1); },
      tick: function (p, ms) { cns1Tick(1, ms, p); }
    },
    {
      id: 'cns1-play', unit: 'conic_std', scene: 1, dur: 19300, voiceAt: 0.2,
      interactive: true, interactiveKind: 'cns_cone',
      speech: 'スライダーで、円錐を切る角度をゆっくり動かしてみてください。斜めの壁とぴったり同じ角度を通り過ぎた瞬間、閉じていた楕円がパカッと開いて放物線になり、さらに双曲線へ変わる劇的な境目を確かめてみましょう。',
      enter: function () { cns1Enter(2); },
      tick: function (p, ms) { cns1Tick(2, ms, p); }
    },
    /* ---- Scene 2：楕円 — 2つの「焦点」が生む、惑星の道と音のワザ ---- */
    {
      id: 'cns2-string', unit: 'conic_std', scene: 2, dur: 28460, voiceAt: 0.2,
      speech: 'この兄弟たちが世の中で大活躍する秘密は、「焦点」と呼ばれる特別な点からの距離のルールにあります。まずは「楕円」。板に二本の画びょうを刺して、ゆるめに結んだ一本の糸を鉛筆でピンと張りながらぐるっと回すと、きれいな楕円が描けます。糸の長さは変わらないので、楕円の上のどの点でも「二つの焦点からの距離の合計」がずっと同じになるんです。',
      enter: function () { cns2Enter(0); },
      tick: function (p, ms) { cns2Tick(0, ms, p); }
    },
    {
      id: 'cns2-orbit', unit: 'conic_std', scene: 2, dur: 27700, voiceAt: 0.2,
      speech: '実は、地球や火星、遠くからやってくる彗星が太陽のまわりを回る道も、すべてこの楕円です。しかも太陽は楕円のど真ん中ではなく、二つの焦点のうちの一つに置かれています。二つの焦点が近ければ地球のように丸に近い楕円に、離れていればハレー彗星のようにぐっと細長い楕円になって、何十年もかけて宇宙を旅しているんです。',
      enter: function () { cns2Enter(1); },
      tick: function (p, ms) { cns2Tick(1, ms, p); }
    },
    {
      id: 'cns2-reflect', unit: 'conic_std', scene: 2, dur: 35310, voiceAt: 0.2,
      speech: '楕円には、もう一つおどろく性質があります。片方の焦点から出た音や光は、楕円の壁のどこに当たって跳ね返っても、かならず「もう一方の焦点」へ一斉に集まるんです。この性質を使ったドーム状の部屋では、片側で小さくささやいた声が、遠く離れた反対側の焦点にはっきり聞こえます。医療の世界でも、体の外側の焦点から弱い衝撃波を出し、体内のもう一方の焦点にある結石だけに力を集めて、メスを使わずに石を砕く治療に使われているんです。',
      enter: function () { cns2Enter(2); },
      tick: function (p, ms) { cns2Tick(2, ms, p); }
    },
    /* ---- Scene 3：放物線 — 光を1点に「集める」＆まっすぐ「飛ばす」 ---- */
    {
      id: 'cns3-dish', unit: 'conic_std', scene: 3, dur: 34601, voiceAt: 0.2,
      speech: 'では、楕円の二つの焦点のうち、片方をずーっと遠く、無限の彼方まで引っ張っていくとどうなるでしょう。楕円は端が閉まらなくなって、「放物線」に変身します。すると「片方の焦点から来た波がもう一方の焦点に集まる」というルールは、「遠くからまっすぐ平行に飛んできた波が、たった一つの焦点にぜんぶ集まる」というワザに変わります。これが、弱い宇宙の電波を集めるパラボラアンテナや、太陽光で水を沸かすソーラークッカーの仕組みです。',
      enter: function () { cns3Enter(0); },
      tick: function (p, ms) { cns3Tick(0, ms, p); }
    },
    {
      id: 'cns3-light', unit: 'conic_std', scene: 3, dur: 25910, voiceAt: 0.2,
      speech: 'そして光や電波は、来た道をそのまま逆向きにたどれます。つまり、放物線のお皿の「焦点」に小さな電球を置くと、四方八方に飛び出した光が鏡で跳ね返って、ぜんぶ同じ向きにそろった真っすぐなビームになって飛び出します。暗い夜道を遠くまで照らす車のヘッドライトや懐中電灯の中をのぞくと、ちゃんと放物線の反射鏡が使われているんですよ。',
      enter: function () { cns3Enter(1); },
      tick: function (p, ms) { cns3Tick(1, ms, p); }
    },
    /* ---- Scene 4：双曲線 — 「距離の差」から見えない発信源を探す ---- */
    {
      id: 'cns4-diff', unit: 'conic_std', scene: 4, dur: 38270, voiceAt: 0.2,
      speech: '最後は「双曲線」です。楕円が「二つの焦点からの距離の合計が同じ」だったのに対し、双曲線は「二つの焦点からの距離の『差』がずっと同じ」点の集まりです。これがなぜ役立つのか、雷を例に見てみましょう。雷がピカッと光ったあと、A さんの町より B さんの町に音がちょうど一秒遅れて届いたとします。音は一秒でおよそ三百四十メートル進むので、雷は「A さんより B さんの方が三百四十メートル遠い場所」に落ちたはずです。そんな点をつなぐと、きれいな双曲線が一本浮かび上がります。',
      enter: function () { cns4Enter(0); },
      tick: function (p, ms) { cns4Tick(0, ms, p); }
    },
    {
      id: 'cns4-play', unit: 'conic_std', scene: 4, dur: 18400, voiceAt: 0.2,
      interactive: true, interactiveKind: 'cns_tdiff',
      speech: 'スライダーで、二つの観測点に波が届く「時間の差」を変えてみましょう。時間差がゼロならちょうど真ん中の直線になり、時間差が大きくなるほど、双曲線が近い方へギュッと曲がっていくのがわかりますよ。',
      enter: function () { cns4Enter(1); },
      tick: function (p, ms) { cns4Tick(1, ms, p); }
    },
    {
      id: 'cns4-locate', unit: 'conic_std', scene: 4, dur: 22250, voiceAt: 0.2,
      speech: '観測点が二つだけだと、「この双曲線のどこか」までは絞れても、まだ一点には決まりません。そこで三つ目の観測点 C を足して、もう一本の双曲線を重ねます。すると二つの双曲線がピタッと一点で交わり、目に見えない雷や、海で助けを呼ぶ遭難船の居場所がピンポイントで突き止められるんです。',
      enter: function () { cns4Enter(2); },
      tick: function (p, ms) { cns4Tick(2, ms, p); }
    },
    /* ---- Scene 5：まとめ ---- */
    {
      id: 'cns5-wrap', unit: 'conic_std', scene: 5, dur: 36620, voiceAt: 0.2,
      speech: '円錐を切る角度を変えるだけで生まれた三つの兄弟。距離の合計が同じ「楕円」は惑星の道や波の集中に。片方の焦点を無限に遠くした「放物線」はアンテナやライトに。そして距離の差が同じ「双曲線」は雷や船の位置特定に。さらに巨大な天体望遠鏡では、大きな放物面の鏡で集めた星の光を、手前の小さな双曲面の鏡で折り返す合わせ技まで使われています。たった一つの立体の切り口が、私たちの暮らしと宇宙をつないでいるんです。',
      enter: function () { cns5Enter(0); },
      tick: function (p, ms) { cns5Tick(0, ms, p); }
    }
  ];

  /* ================================================================== */
  /* 高校数学メモ（シーンごとに平易なひとこと）                            */
  /* ================================================================== */
  var CNS_MATH_NOTES = {
    1: {
      title: '円錐の切り口 ＝ 二次曲線',
      eqs: '切り口の形は、切断面の角度で決まる\n0°：円 ／ 斜め：楕円\n壁と平行（45°）：放物線 ／ さらに急：双曲線',
      body: '同じ立体を切る角度を変えるだけで、4つの形が生まれます。'
    },
    2: {
      title: '楕円と惑星の軌道（ケプラーの第一法則）',
      eqs: 'x²/a² + y²/b² = 1（a > b > 0）\n焦点は (±c, 0)、c² = a² − b²\nPF₁ + PF₂ = 2a（一定）',
      body: '太陽を一方の焦点に置くと、惑星の通り道は楕円になります。距離の合計はいつも 2a です。'
    },
    3: {
      title: '放物線の焦点と反射',
      eqs: 'y² = 4px の焦点は (p, 0)\n平行光は放物線で反射して、すべて焦点を通る\n焦点から出た光は、反射して平行光になる',
      body: 'パラボラアンテナもヘッドライトも、この「1点に集める・1方向にそろえる」性質を使っています。'
    },
    4: {
      title: '双曲線と距離の差',
      eqs: 'x²/a² − y²/b² = 1\n焦点は (±c, 0)、c² = a² + b²\n|PF₁ − PF₂| = 2a（一定）',
      body: '2つの観測点への距離の差が分かると、発信源は双曲線の上に絞られます。もう1点足せば交点で確定します。'
    },
    5: {
      title: '3つのカーブのまとめ',
      eqs: '楕円：距離の和が一定 → 回る・集める\n放物線：焦点までの距離＝準線までの距離 → 平行と1点を変換\n双曲線：距離の差が一定 → 位置を絞る',
      body: '式は違っても、「円錐の切り口」と「焦点との距離のルール」という見方が3つに共通しています。'
    }
  };

  /* ================================================================== */
  /* ミッション（体験のお題）                                             */
  /* ================================================================== */
  var CNS_MISSION_GOALS = {
    cns_cone: {
      goal: 'お題：角度を45°まで上げて、楕円がパカッと開く境目を見よう',
      clearText: 'クリア！45°は円錐の壁と平行 ― この角度だけ「放物線」！',
      check: function () { return (S.cnsCone | 0) >= 45; }
    },
    cns_tdiff: {
      goal: 'お題：時間差を0.2以下にして、真ん中の直線にしてみよう',
      clearText: 'クリア！差が0なら、2つの観測点から等しい距離 ＝ 垂直二等分線！',
      check: function () { return (S.cnsTD == null ? 9 : S.cnsTD) <= 0.21; }
    }
  };

  /* ================================================================== */
  /* 登録                                                                */
  /* ================================================================== */
  cnsResetAll();

  registerExternalUnit({
    key: 'conic_std',
    order: 14,
    hiddenCard: true,
    title: '二次曲線 — 円錐の切り口から生まれた3兄弟',
    short: '二次曲線',
    sub: '— 楕円・放物線・双曲線は、同じ家族',
    total: 5,
    sceneTitles: {
      1: '円錐を包丁で切ると生まれる「カーブの4兄弟」',
      2: '楕円：2つの焦点が生む、惑星の道と音のワザ',
      3: '放物線：光を1点に集める＆まっすぐ飛ばす',
      4: '双曲線：距離の差から見えない発信源を探す',
      5: '切る角度と焦点がつなぐ、宇宙と日常の家族'
    },
    endTitle: '1つの立体の切り口が、宇宙と暮らしをつなぐ',
    endText: '円錐を切る角度を変えるだけで、楕円・放物線・双曲線の3兄弟が生まれます。距離の和・平行と1点・距離の差。3つのルールが、惑星の道もアンテナも雷の位置特定も支えていました。',
    canvasLabel: '紙に描いた手描き風のアニメーション。3つのアイコンが円錐へ集まる導入、切断角度で変わる円錐の断面、画びょうと糸で描く楕円、焦点を置いた惑星と彗星の軌道、ささやき回廊と結石破砕、焦点が彼方へ遠ざかる放物線とパラボラ集光、ヘッドライトの平行光、雷の時間差から描く双曲線、3観測点の交点特定、まとめの3枚のカードと大型望遠鏡を5つのシーンで表示します。',
    /* 厳密版（conic）の事例図鑑アイコンをそのまま使う。未登録なら null */
    exGlyph: function (a, b, c, d, e) {
      return UNITS.conic && UNITS.conic.exGlyph ? UNITS.conic.exGlyph(a, b, c, d, e) : null;
    },
    steps: STEPS_CONIC_STD,
    audioMs: STD_AUDIO_MS,
    prompts: CNS_PROMPTS,
    mathNotes: CNS_MATH_NOTES,
    missionGoals: CNS_MISSION_GOALS,
    draw: function () {
      if (S.cns1A > 0.01) cns1Draw(S.cns1A);
      if (S.cns2A > 0.01) cns2Draw(S.cns2A);
      if (S.cns3A > 0.01) cns3Draw(S.cns3A);
      if (S.cns4A > 0.01) cns4Draw(S.cns4A);
      if (S.cns5A > 0.01) cns5Draw(S.cns5A);
    },
    resetState: function () { cnsResetAll(); },
    resetStep: function (st) { cnsResetStep(st); },
    alphas: [
      ['cns1A', 'cns1AT'], ['cns2A', 'cns2AT'], ['cns3A', 'cns3AT'],
      ['cns4A', 'cns4AT'], ['cns5A', 'cns5AT']
    ]
  });
}());
