/* ================================================================== */
/* 単元14（標準版）「2次曲線 — 宇宙と自然が選ぶ3つの特別なカーブ」      */
/*   src/units/std-15-conic.js                                          */
/*   厳密版 conic.js とは完全に分離したキー・状態・プロンプトを使う。      */
/*   （key: conic_std / S.cns* / ステップID cns1-*〜cns5-* /           */
/*     プロンプト cns_ell・cns_tdiff / アルファ S.cns1A〜S.cns5A）        */
/*   離心率の用語・双曲線の漸近線・極座標・カージオイド・螺旋は扱わず、   */
/*   「基準点＝焦点からの距離のルールが生む3つのカーブ」の1本軸で展開する。*/
/*   build.mjs が template.html の IIFE 内へ結合する独立した断片。        */
/*   外側とは registerExternalUnit だけでつながる。                      */
/* ================================================================== */
(function () {
  'use strict';

  var CNS_TAU = Math.PI * 2;

  /* ------------------------------------------------------------------ */
  /* 音声の実測長（build 時に自動で埋まる。空なら dur だけで進行する）     */
  /* ------------------------------------------------------------------ */
  var STD_AUDIO_MS = {
    /*__AUTO_AUDIO_MS__*/
    'cns1-def': 15280,
    'cns1-cone': 13314,
    'cns1-bridge': 12278,
    'cns2-orbit': 22854,
    'cns2-play': 9308,
    'cns2-med': 15361,
    'cns3-dish': 15417,
    'cns3-light': 13519,
    'cns4-diff': 21678,
    'cns4-play': 7961,
    'cns4-space': 15584,
    'cns5-recap': 13951,
    'cns5-close': 9906,
  };

  /* 各ステップの設計尺（tick の進み具合を ms から決める） */
  var C1_DUR = [10500, 9500, 7500];
  var C2_DUR = [12000, 9500, 10000];
  var C3_DUR = [9500, 9500];
  var C4_DUR = [12500, 9500, 10500];
  var C5_DUR = [9500, 7500];

  /* ------------------------------------------------------------------ */
  /* 小道具（文字サイズは 1280 で 軸11px・数値14px・見出し16px を下限に）  */
  /* ------------------------------------------------------------------ */
  function csNarrow() { return W < 620; }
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

  /* 焦点が「光る」ための淡いハロー（時間 p でゆっくり脈打つ・決定的） */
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

  /* 見出し（狭幅では「＝」の位置で2行に分けて重なりを避ける） */
  function csHeading(txt, alpha, yTop) {
    var str = String(txt);
    var s = csTitle();
    var y = yTop == null ? H * 0.055 : yTop;
    if (alpha <= 0.01) return y;
    var lines = [str], i;
    if (W < 620 && str.length > 15) {
      var ix = str.indexOf('＝');
      if (ix > 0 && ix < str.length - 1) {
        lines = [str.slice(0, ix + 1).trim(), str.slice(ix + 1).trim()];
      } else {
        var cut = Math.ceil(str.length / 2);
        lines = [str.slice(0, cut), str.slice(cut)];
      }
    }
    for (i = 0; i < lines.length; i++) {
      text(lines[i], W / 2, y + s * 0.7 + i * s * 1.45, {
        size: s, weight: 700, alpha: alpha, maxWidth: W * 0.94
      });
    }
    return y + s * 1.45 * lines.length;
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
    var y = H * (csNarrow() ? 0.928 : 0.918) - (lines.length - 1) * s * 1.45;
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
  /* 3つのカーブの表情（楕円=0 / 放物線=1 / 双曲線=2）                     */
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
      csLine(x - cx0, y, x + cx0, y, a * 0.35, { color: C.light, width: 1, seed: 212, dash: [3, 4] });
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
      csLine(x, vY, x, vY - p0, a * 0.4, { color: C.light, width: 1, seed: 222, dash: [3, 4] });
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
    S.cnsEll = 0.55;
    S.cnsTD = 1.6;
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

  /* 楕円・放物線・双曲線の汎用パーツ（画面座標で計算） */
  function csParaPoint(cx, vy, p, x) {
    return [cx + x, vy - x * x / (4 * p)];
  }

  function csParaPts(cx, vy, p, hw, n) {
    var pts = [], i, x;
    for (i = 0; i <= n; i++) {
      x = -hw + 2 * hw * i / n;
      pts.push(csParaPoint(cx, vy, p, x));
    }
    return pts;
  }

  /* 2焦点 f1,f2 と距離の差 d（符号つき）から双曲線の片側の枝 */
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

  function csDist(ax, ay, bx, by) {
    return Math.sqrt((ax - bx) * (ax - bx) + (ay - by) * (ay - by));
  }

  /* 双曲線の枝を枠内に収めるための t の上限（縦に gap だけ開ける） */
  function csAsinh(x) {
    return Math.log(x + Math.sqrt(x * x + 1));
  }
  function csHyperTMax(aPx, cPx, gap) {
    var b = Math.sqrt(Math.max(1, cPx * cPx - aPx * aPx));
    return clamp(csAsinh(Math.max(0.2, gap) / b), 0.35, 2.2);
  }

  /* ================================================================== */
  /* Scene 1：2次曲線ってざっくり何？                                     */
  /* ================================================================== */
  function cns1Enter(step) {
    cnsEnter(1);
    cns1Reset();
    S.cns1Step = step;
    S.cns1P = 0;
  }
  function cns1Tick(step, ms) {
    S.cns1Step = step;
    S.cns1P = clamp(ms / (C1_DUR[step] || 9500), 0, 1);
  }

  function cns1DefDraw(a, p) {
    var narrow = csNarrow();
    var hb = csHeading('2次曲線 ＝ 焦点が生み出す3つの特別なカーブ', a * 0.95, H * 0.055);
    var names = ['楕円', '放物線', '双曲線'];
    var subs = ['回る', '集める', '絞る'];
    var i, x, y, s, rv;

    if (narrow) {
      var top = Math.max(hb + H * 0.03, H * 0.24);
      var bot = H * 0.86;
      var span = (bot - top) / 3;
      s = Math.max(15, Math.min(W * 0.15, span * 0.30));
      for (i = 0; i < 3; i++) {
        rv = a * csCue(p, 0.04 + i * 0.17, 0.26 + i * 0.17);
        if (rv <= 0.01) continue;
        y = top + span * (i + 0.5);
        x = W * 0.26;
        csGlyph(i, x, y, s, rv, p);
        text(names[i], W * 0.52, y - s * 0.28, {
          size: csTitle(), weight: 700, align: 'left', alpha: rv, maxWidth: W * 0.42
        });
        text(subs[i], W * 0.52, y + s * 0.34, {
          size: csVal(), weight: 600, align: 'left', alpha: rv * 0.92,
          color: i === 1 ? C.verm : C.indigo, maxWidth: W * 0.42
        });
      }
    } else {
      var cTop = Math.max(hb + H * 0.04, H * 0.27);
      var cW = W * 0.30;
      s = Math.max(22, Math.min(cW * 0.30, H * 0.115));
      for (i = 0; i < 3; i++) {
        rv = a * csCue(p, 0.04 + i * 0.17, 0.26 + i * 0.17);
        if (rv <= 0.01) continue;
        x = W * 0.5 + (i - 1) * cW;
        y = cTop + H * 0.12;
        csGlyph(i, x, y, s, rv, p);
        text(names[i], x, y + s * 1.50, {
          size: csTitle(), weight: 700, alpha: rv, maxWidth: cW * 0.92
        });
        text(subs[i], x, y + s * 1.50 + csVal() * 1.55, {
          size: csVal(), weight: 600, alpha: rv * 0.92,
          color: i === 1 ? C.verm : C.indigo, maxWidth: cW * 0.92
        });
      }
    }

    csCaption(narrow ? ['3つとも「焦点」という', '基準点がカギになる']
      : ['3つとも「焦点」という基準点が、カーブの形を決めている'], a * csCue(p, 0.45, 0.85) * 0.92);
  }

  function cns1ConeDraw(a, p) {
    var narrow = csNarrow(), f = fx();
    var hb = csHeading('円錐の切り口も、同じ3つのカーブ', a * 0.95, H * 0.055);
    var names = ['楕円', '放物線', '双曲線'];
    var i, rv, cx, apexY, baseY, baseRX, baseRY, rvCone;

    if (narrow) {
      cx = W * 0.5;
      apexY = Math.max(hb + H * 0.02, H * 0.19);
      baseY = apexY + H * 0.26;
      baseRX = W * 0.20;
      baseRY = H * 0.032;
    } else {
      cx = W * 0.27;
      apexY = Math.max(hb + H * 0.03, H * 0.21);
      baseY = Math.min(H * 0.78, apexY + H * 0.46);
      baseRX = W * 0.105;
      baseRY = H * 0.042;
    }

    rvCone = a * csCue(p, 0.02, 0.22);
    if (rvCone > 0.01) {
      var w = Math.max(1.6, 2.1 * f);
      csLine(cx - baseRX, baseY, cx, apexY, rvCone, { width: w, seed: 301 });
      csLine(cx + baseRX, baseY, cx, apexY, rvCone, { width: w, seed: 302 });
      csEllipse(cx, baseY, baseRX, baseRY, rvCone * 0.9, { seed: 303, width: Math.max(1.2, 1.5 * f) });
    }

    /* 3本の切断面（水平 → 斜め → 急） */
    var cuts = [
      { t: 0.52, ang: 0.03, label: '①', rv: csCue(p, 0.16, 0.36) },
      { t: 0.62, ang: -0.42, label: '②', rv: csCue(p, 0.32, 0.52) },
      { t: 0.48, ang: -0.80, label: '③', rv: csCue(p, 0.48, 0.68) }
    ];
    for (i = 0; i < cuts.length; i++) {
      var cut = cuts[i];
      if (cut.rv <= 0.01) continue;
      var yy = apexY + (baseY - apexY) * cut.t;
      var rr = baseRX * (yy - apexY) / (baseY - apexY) * 0.96;
      var len = rr * 1.05;
      var ca = cut.ang;
      var x1 = cx - Math.cos(ca) * len, y1 = yy - Math.sin(ca) * len;
      var x2 = cx + Math.cos(ca) * len, y2 = yy + Math.sin(ca) * len;
      csLine(x1, y1, x2, y2, a * cut.rv * 0.95, {
        color: C.verm, width: Math.max(1.5, 1.9 * f), seed: 310 + i, dash: [6, 4]
      });
      text(cut.label, x1 - csAs() * 0.7, y1 - csAs() * 0.2, {
        size: csAs(), color: C.verm, weight: 700, alpha: a * cut.rv,
        align: 'right', maxWidth: W * 0.12
      });
    }

    /* 右（狭幅は下）に切り口の形を並べる */
    if (narrow) {
      var gy = baseY + H * 0.16;
      var gw = W * 0.24;
      var gs = Math.max(14, Math.min(gw * 0.34, H * 0.065));
      for (i = 0; i < 3; i++) {
        rv = a * csCue(p, 0.30 + i * 0.12, 0.52 + i * 0.12);
        if (rv <= 0.01) continue;
        var gx = W * 0.19 + i * W * 0.31;
        csGlyph(i, gx, gy, gs, rv, p);
        text(names[i], gx, gy + gs * 1.35, {
          size: csNote(), weight: 700, alpha: rv, maxWidth: W * 0.29
        });
      }
    } else {
      var colX = W * 0.73;
      var gs2 = Math.max(15, Math.min(W * 0.075, H * 0.075));
      var ys = [H * 0.34, H * 0.55, H * 0.76];
      for (i = 0; i < 3; i++) {
        rv = a * csCue(p, 0.30 + i * 0.12, 0.52 + i * 0.12);
        if (rv <= 0.01) continue;
        csGlyph(i, colX, ys[i], gs2, rv, p);
        text(names[i], colX + gs2 * 1.35, ys[i], {
          size: csVal(), weight: 700, align: 'left', alpha: rv, maxWidth: W * 0.18
        });
        text('切り口', colX + gs2 * 1.35, ys[i] + csNote() * 1.7, {
          size: csNote(), align: 'left', alpha: rv * 0.8,
          color: C.light, maxWidth: W * 0.18
        });
      }
    }

    csCaption(narrow ? ['切る向きを変えると、', '丸・楕円・放物線・双曲線に']
      : ['コーンを斜めに切る向きで、丸・楕円・放物線・双曲線が生まれる'], a * csCue(p, 0.5, 0.9) * 0.92);
  }

  function cns1BridgeDraw(a, p) {
    var narrow = csNarrow();
    var hb = csHeading('焦点に向かって「集める・回る・絞る」', a * 0.95, H * 0.06);
    var rows = [
      { name: '回る', tail: '楕円：2つの焦点からの距離の合計が同じ', kind: 0, col: C.indigo },
      { name: '集める', tail: '放物線：焦点へ光と電波を集める', kind: 1, col: C.verm },
      { name: '絞る', tail: '双曲線：距離の差で場所を絞る', kind: 2, col: C.indigo }
    ];
    var top = Math.max(hb + H * 0.04, narrow ? H * 0.24 : H * 0.26);
    var bot = H * 0.87;
    var rowH = (bot - top) / 3;
    var i, rv, cy, gs;

    for (i = 0; i < 3; i++) {
      rv = a * csCue(p, 0.06 + i * 0.22, 0.32 + i * 0.22);
      if (rv <= 0.01) continue;
      cy = top + rowH * (i + 0.5);
      gs = Math.max(12, Math.min(W * (narrow ? 0.10 : 0.062), rowH * 0.26));
      csGlyph(rows[i].kind, narrow ? W * 0.16 : W * 0.17, cy, gs, rv, p);
      if (narrow) {
        text(rows[i].name, W * 0.32, cy - gs * 0.42, {
          size: csTitle(), weight: 700, align: 'left', alpha: rv, maxWidth: W * 0.62
        });
        text(rows[i].tail, W * 0.32, cy + gs * 0.62, {
          size: csNote(), align: 'left', alpha: rv * 0.92, color: C.light, maxWidth: W * 0.64
        });
      } else {
        text(rows[i].name, W * 0.30, cy - csTitle() * 0.72, {
          size: csTitle(), weight: 700, align: 'left', alpha: rv, maxWidth: W * 0.30
        });
        text(rows[i].tail, W * 0.30, cy + csNote() * 0.75, {
          size: csVal(), align: 'left', alpha: rv * 0.92, color: C.light, maxWidth: W * 0.62
        });
      }
      if (i < 2 && !narrow) {
        csLine(W * 0.12, cy + rowH * 0.34, W * 0.12, cy + rowH * 0.66, a * rv * 0.35, {
          color: C.light, width: 1.2, seed: 330 + i, dash: [4, 5]
        });
      }
    }

    csCaption(narrow ? ['式を覚えなくても、', '焦点との距離のルールで見える']
      : ['式を覚えなくても、「焦点との距離のルール」で活躍の場面が見えてくる'], a * csCue(p, 0.55, 0.92) * 0.92);
  }

  function cns1Draw(a) {
    if (a <= 0.01) return;
    var step = S.cns1Step | 0;
    var p = S.cns1P || 0;
    if (step === 0) cns1DefDraw(a, p);
    else if (step === 1) cns1ConeDraw(a, p);
    else cns1BridgeDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 2：楕円 — 星の通り道と、お腹を切らない医療                     */
  /* ================================================================== */
  function cns2Enter(step) {
    cnsEnter(2);
    cns2Reset();
    S.cns2Step = step;
    S.cns2P = 0;
  }
  function cns2Tick(step, ms) {
    S.cns2Step = step;
    S.cns2P = clamp(ms / (C2_DUR[step] || 9500), 0, 1);
  }

  function cns2OrbitDraw(a, p) {
    var narrow = csNarrow(), f = fx();
    var hb = csHeading('惑星の通り道は、太陽を焦点にした楕円', a * 0.95, H * 0.055);
    var cx = W * 0.5;
    var cy = H * (narrow ? 0.55 : 0.57);
    var rx = Math.min(W * (narrow ? 0.37 : 0.30), H * 0.50);
    var ry = rx * 0.60;
    var cxx = rx * 0.62;
    var F1 = [cx - cxx, cy], F2 = [cx + cxx, cy];
    var th = -2.35 + 3.2 * easeInOutCubic(csCue(p, 0.05, 0.9));
    var P = [cx + Math.cos(th) * rx, cy + Math.sin(th) * ry];
    var rvOrbit = a * csCue(p, 0.02, 0.20);
    var rvLine = a * csCue(p, 0.26, 0.55);

    if (rvOrbit > 0.01) {
      var trail = [], i;
      for (i = 0; i <= 34; i++) {
        var tt = -2.35 + (th + 2.35) * i / 34;
        trail.push([cx + Math.cos(tt) * rx, cy + Math.sin(tt) * ry]);
      }
      csPoly(trail, rvOrbit, {
        color: C.indigo, width: Math.max(2.0, 2.6 * f), seed: 340, jitter: 0.2
      });
      csEllipse(cx, cy, rx, ry, rvOrbit * 0.55, {
        color: C.ink, width: 1.2, seed: 341, dash: [5, 5]
      });
    }

    if (rvLine > 0.01) {
      csLine(F1[0], F1[1], lerp(F1[0], P[0], rvLine), lerp(F1[1], P[1], rvLine), a * 0.95, {
        color: C.verm, width: Math.max(1.5, 1.9 * f), seed: 342, dash: [5, 4]
      });
      csLine(F2[0], F2[1], lerp(F2[0], P[0], rvLine), lerp(F2[1], P[1], rvLine), a * 0.95, {
        color: C.indigo, width: Math.max(1.5, 1.9 * f), seed: 343, dash: [5, 4]
      });
    }

    /* 太陽（F1）ともう片方の焦点 */
    csGlow(F1[0], F1[1], Math.max(3.2, 4.4 * f), C.verm, a);
    csDot(F1[0], F1[1], Math.max(3.2, 4.2 * f), C.verm, a);
    csDot(F2[0], F2[1], Math.max(2.0, 2.6 * f), C.light, a * 0.9);
    text('太陽（焦点）', F1[0], F1[1] + Math.max(14, csAs() * 1.9), {
      size: csNote(), color: C.verm, weight: 700, alpha: a, maxWidth: W * 0.28
    });
    text('もう一つの焦点', F2[0], F2[1] - Math.max(12, csAs() * 1.7), {
      size: csAs(), color: C.light, alpha: a * 0.9, maxWidth: W * 0.26
    });
    csDot(P[0], P[1], Math.max(3.0, 3.8 * f), C.ink, a * csCue(p, 0.1, 0.3));
    text('惑星', P[0] + (P[0] > cx ? 1 : -1) * Math.max(12, csAs() * 1.6), P[1] - csAs() * 1.2, {
      size: csNote(), weight: 700, alpha: a * csCue(p, 0.1, 0.3), maxWidth: W * 0.2
    });

    csTopStrip(['PF₁ + PF₂ = いつも同じ長さ'], a * csCue(p, 0.42, 0.75),
      Math.max(hb + csVal() * 0.6, H * 0.165));
    csCaption(narrow ? ['2つの焦点からの距離の合計が', '一定になる点を集めたカーブ']
      : ['2つの焦点からの距離の合計が、いつも一定になる点を集めたカーブが楕円'], a * 0.92);
  }

  function cns2PlayDraw(a) {
    var narrow = csNarrow(), f = fx();
    var e = clamp(S.cnsEll == null ? 0.55 : S.cnsEll, 0, 0.8);
    var hb = csHeading('つぶれ具合を変えても、合計は同じ', a * 0.95, H * 0.055);
    var cx = W * 0.5;
    var bottom = H - Math.max(16, H * 0.06) - csReserve();
    var cy = (Math.max(hb + H * 0.03, H * 0.24) + bottom) * 0.5;
    var A = Math.min(W * (narrow ? 0.38 : 0.31), H * 0.27, (bottom - cy) * 1.7);
    var B = A * Math.sqrt(Math.max(0.04, 1 - e * e));
    var cxx = A * e;
    var F1 = [cx - cxx, cy], F2 = [cx + cxx, cy];
    var th = -0.62;
    var P = [cx + Math.cos(th) * A, cy + Math.sin(th) * B];

    csEllipse(cx, cy, A, B, a, {
      color: e > 0.62 ? C.verm : C.ink, width: Math.max(2.0, 2.6 * f), seed: 350
    });
    csGlow(F1[0], F1[1], Math.max(2.8, 3.6 * f), C.verm, a);
    csGlow(F2[0], F2[1], Math.max(2.8, 3.6 * f), C.verm, a);
    csDot(F1[0], F1[1], Math.max(2.6, 3.4 * f), C.verm, a);
    csDot(F2[0], F2[1], Math.max(2.6, 3.4 * f), C.verm, a);
    csLine(F1[0], F1[1], P[0], P[1], a, { color: C.verm, width: Math.max(1.6, 2.0 * f), seed: 351, dash: [5, 4] });
    csLine(F2[0], F2[1], P[0], P[1], a, { color: C.indigo, width: Math.max(1.6, 2.0 * f), seed: 352, dash: [5, 4] });
    csDot(P[0], P[1], Math.max(3.0, 3.8 * f), C.ink, a);

    /* 抽象単位（長半径3）で距離を出し、合計が 6.0 で一定であることを見せる */
    var a3 = 3, b3 = 3 * Math.sqrt(Math.max(0.04, 1 - e * e));
    var px3 = Math.cos(th) * a3, py3 = Math.sin(th) * b3;
    var r1 = csDist(px3, py3, -3 * e, 0);
    var r2 = csDist(px3, py3, 3 * e, 0);

    text('F₁', F1[0], F1[1] - Math.max(11, csAs() * 1.6), {
      size: csAs(), color: C.verm, weight: 700, alpha: a, maxWidth: W * 0.16
    });
    text('F₂', F2[0], F2[1] - Math.max(11, csAs() * 1.6), {
      size: csAs(), color: C.verm, weight: 700, alpha: a, maxWidth: W * 0.16
    });

    if (narrow) {
      csTopStrip([
        'PF₁ ' + csFmt(r1) + ' ／ PF₂ ' + csFmt(r2) + ' ／ 合計 ' + csFmt(r1 + r2),
        'つぶれ具合 ' + csFmt(e, 2) + '（0 = 円、0.8 = 細長い）'
      ], a, Math.max(hb + csVal() * 0.55, H * 0.15));
    } else {
      text('PF₁ ' + csFmt(r1), (F1[0] + P[0]) * 0.5 - W * 0.02, (F1[1] + P[1]) * 0.5 - csNote() * 0.9, {
        size: csVal(), color: C.verm, weight: 700, alpha: a, maxWidth: W * 0.24
      });
      text('PF₂ ' + csFmt(r2), (F2[0] + P[0]) * 0.5 + W * 0.02, (F2[1] + P[1]) * 0.5 - csNote() * 0.9, {
        size: csVal(), color: C.indigo, weight: 700, alpha: a, maxWidth: W * 0.24
      });
      csTopStrip([
        'PF₁ + PF₂ = ' + csFmt(r1 + r2) + '（いつも 6.0 で一定）',
        'つぶれ具合 ' + csFmt(e, 2) + ' ／ 0 で円、0.8 で細長い彗星の軌道'
      ], a, Math.max(hb + csVal() * 0.5, H * 0.15));
    }
  }

  function cns2MedDraw(a, p) {
    var narrow = csNarrow(), f = fx();
    var hb = csHeading('楕円の壁は、衝撃波を1点に集める', a * 0.95, H * 0.055);
    var cx = W * 0.5;
    var cy = H * (narrow ? 0.56 : 0.58);
    var rx = Math.min(W * (narrow ? 0.36 : 0.29), H * 0.46);
    var ry = rx * 0.66;
    var cxx = rx * 0.60;
    var F1 = [cx - cxx, cy], F2 = [cx + cxx, cy];
    var rvWall = a * csCue(p, 0.02, 0.24);
    var i, th, P, rv, dEnd = [F2[0], F2[1]];

    csEllipse(cx, cy, rx, ry, rvWall, {
      color: C.ink, width: Math.max(2.2, 2.9 * f), seed: 360
    });
    csGlow(F1[0], F1[1], Math.max(2.8, 3.6 * f), C.verm, a);
    csDot(F1[0], F1[1], Math.max(2.8, 3.6 * f), C.verm, a * rvWall);
    csDot(F2[0], F2[1], Math.max(2.8, 3.6 * f), C.verm, a * rvWall);

    var angles = [-2.45, -2.05, -1.65];
    for (i = 0; i < angles.length; i++) {
      rv = a * csCue(p, 0.22 + i * 0.12, 0.52 + i * 0.12);
      if (rv <= 0.01) continue;
      th = angles[i];
      P = [cx + Math.cos(th) * rx, cy + Math.sin(th) * ry];
      csLine(F1[0], F1[1], P[0], P[1], a * rv, {
        color: C.verm, width: Math.max(1.2, 1.5 * f), seed: 361 + i, dash: [4, 5]
      });
      var ex = lerp(P[0], F2[0], rv), ey = lerp(P[1], F2[1], rv);
      csLine(P[0], P[1], ex, ey, a * rv, {
        color: C.verm, width: Math.max(1.8, 2.3 * f), seed: 365 + i
      });
      if (rv > 0.6) {
        var ang = Math.atan2(F2[1] - P[1], F2[0] - P[0]);
        var tip = Math.max(6, Math.min(10, csDist(P[0], P[1], F2[0], F2[1]) * 0.12));
        csLine(ex, ey, ex - Math.cos(ang - 0.4) * tip, ey - Math.sin(ang - 0.4) * tip,
          a * rv * (rv - 0.6) / 0.4, { color: C.verm, width: 1.4, seed: 369 + i });
      }
    }

    csDot(dEnd[0], dEnd[1], Math.max(4.0, 5.0 * f), C.ink, a * csCue(p, 0.5, 0.75));
    text('体の中の石', dEnd[0], dEnd[1] + Math.max(15, csAs() * 2.1), {
      size: csNote(), weight: 700, alpha: a * csCue(p, 0.5, 0.75), maxWidth: W * 0.3
    });
    text('F₁', F1[0] - csAs() * 1.4, F1[1] + csAs() * 0.4, {
      size: csAs(), color: C.verm, weight: 700, alpha: a * rvWall, maxWidth: W * 0.14
    });
    text('F₂', F2[0] + csAs() * 1.4, F2[1] + csAs() * 0.4, {
      size: csAs(), color: C.verm, weight: 700, alpha: a * rvWall, maxWidth: W * 0.14
    });

    csCaption(narrow ? ['片方の焦点から出た衝撃波が', 'もう片方の焦点に集まる']
      : ['片方の焦点から出た衝撃波が壁で跳ね返り、もう片方の焦点にピンポイントで集まる'], a * 0.92);
  }

  function cns2Draw(a) {
    if (a <= 0.01) return;
    var step = S.cns2Step | 0;
    var p = S.cns2P || 0;
    if (step === 0) cns2OrbitDraw(a, p);
    else if (step === 1) cns2PlayDraw(a);
    else cns2MedDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 3：放物線 — 光と電波をたった1点に集める                        */
  /* ================================================================== */
  function cns3Enter(step) {
    cnsEnter(3);
    cns3Reset();
    S.cns3Step = step;
    S.cns3P = 0;
  }
  function cns3Tick(step, ms) {
    S.cns3Step = step;
    S.cns3P = clamp(ms / (C3_DUR[step] || 9500), 0, 1);
  }

  function cns3Geo() {
    var narrow = csNarrow();
    var cx = W * 0.5;
    var bottom = H - Math.max(16, H * 0.055);
    var vy = bottom - H * (narrow ? 0.16 : 0.18);
    var hw = Math.min(W * (narrow ? 0.34 : 0.30), H * 0.42);
    var p = hw * 0.44;
    var yTop = H * (narrow ? 0.30 : 0.28);
    return { narrow: narrow, cx: cx, vy: vy, hw: hw, p: p, yTop: yTop, fy: vy - p };
  }

  function cns3Rays(kind, a, p, t) {
    var g = cns3Geo(), f = fx(), i;
    var xs = [-0.86, -0.5, 0, 0.5, 0.86];
    var rv = csCue(t, 0.06, 0.42);
    if (rv <= 0.01) return;
    for (i = 0; i < xs.length; i++) {
      var x = xs[i] * g.hw;
      var P = csParaPoint(g.cx, g.vy, g.p, x);
      var col = i % 2 === 0 ? C.verm : C.indigo;
      if (kind === 0) {
        /* 上から平行に入り、焦点へ集まる */
        csLine(P[0], g.yTop, P[0], lerp(g.yTop, P[1], rv), a * rv * 0.9, {
          color: col, width: Math.max(1.2, 1.5 * f), seed: 380 + i, dash: [5, 4]
        });
        if (rv > 0.75) {
          var ra = (rv - 0.75) / 0.25;
          csLine(P[0], P[1], lerp(P[0], g.cx, ra), lerp(P[1], g.fy, ra), a * ra, {
            color: C.verm, width: Math.max(1.6, 2.0 * f), seed: 390 + i
          });
        }
      } else {
        /* 焦点から出て、平行なビームになる */
        csLine(lerp(g.cx, P[0], rv), lerp(g.fy, P[1], rv), P[0], P[1], a * rv, {
          color: C.verm, width: Math.max(1.5, 1.9 * f), seed: 400 + i
        });
        var outA = clamp((rv - 0.5) / 0.5, 0, 1);
        if (outA > 0.01) {
          var top = lerp(P[1], g.yTop, outA);
          csLine(P[0], P[1], P[0], top, a * outA, {
            color: col, width: Math.max(1.4, 1.8 * f), seed: 410 + i
          });
          if (outA > 0.85) {
            lineWithArrow(P[0], top + 6, P[0], top, col, Math.max(1.2, 1.5 * f), a * (outA - 0.85) / 0.15);
          }
        }
      }
    }
  }

  function cns3DishDraw(a, p) {
    var g = cns3Geo(), f = fx();
    var hb = csHeading('お皿の形は、放物線', a * 0.95, H * 0.055);
    var rvDish = a * csCue(p, 0.02, 0.24);

    csPoly(csParaPts(g.cx, g.vy, g.p, g.hw, 60), rvDish, {
      color: C.ink, width: Math.max(2.4, 3.2 * f), seed: 370
    });
    /* 反射面の厚み */
    csPoly(csParaPts(g.cx, g.vy + Math.max(5, 7 * f), g.p, g.hw * 0.94, 52), rvDish * 0.7, {
      color: C.ink, width: 1.2, seed: 371
    });

    cns3Rays(0, a, p, p);

    csGlow(g.cx, g.fy, Math.max(3.0, 4.0 * f), C.verm, a * csCue(p, 0.3, 0.5));
    csDot(g.cx, g.fy, Math.max(2.8, 3.6 * f), C.verm, a * csCue(p, 0.25, 0.45));
    csLine(g.cx, g.vy, g.cx, g.fy, a * 0.5, { color: C.light, width: 1, seed: 372, dash: [4, 4] });
    text('焦点', g.cx + csAs() * 1.6, g.fy, {
      size: csNote(), color: C.verm, weight: 700, align: 'left', alpha: a * csCue(p, 0.3, 0.5),
      maxWidth: W * 0.18
    });
    text('パラボラアンテナ・望遠鏡', g.cx, g.vy + Math.max(18, csVal() * 1.8), {
      size: csVal(), weight: 700, alpha: a * rvDish, maxWidth: W * 0.8
    });

    csTopStrip(['平行に入った電波は、どこに当たっても必ず焦点へ'], a * csCue(p, 0.4, 0.8),
      Math.max(hb + csVal() * 0.55, H * 0.155));
    if (hb < 0) return;
  }

  function cns3LightDraw(a, p) {
    var g = cns3Geo(), f = fx();
    var hb = csHeading('焦点に灯りを置くと、まっすぐな光になる', a * 0.95, H * 0.055);
    var rvDish = a * csCue(p, 0.02, 0.22);

    csPoly(csParaPts(g.cx, g.vy, g.p, g.hw, 60), rvDish, {
      color: C.ink, width: Math.max(2.4, 3.2 * f), seed: 375
    });
    csPoly(csParaPts(g.cx, g.vy + Math.max(5, 7 * f), g.p, g.hw * 0.94, 52), rvDish * 0.7, {
      color: C.ink, width: 1.2, seed: 376
    });

    cns3Rays(1, a, p, p);

    /* 電球 */
    var bulb = a * csCue(p, 0.02, 0.28);
    csGlow(g.cx, g.fy, Math.max(4.0, 5.4 * f), '#E7B54A', bulb);
    csDot(g.cx, g.fy, Math.max(3.4, 4.4 * f), '#E7B54A', bulb);
    csDot(g.cx, g.fy, Math.max(1.6, 2.0 * f), C.cream, bulb);
    text('電球（焦点）', g.cx + csAs() * 1.8, g.fy, {
      size: csNote(), weight: 700, align: 'left', alpha: bulb, maxWidth: W * 0.24
    });
    text('ヘッドライト・懐中電灯', g.cx, g.vy + Math.max(18, csVal() * 1.8), {
      size: csVal(), weight: 700, alpha: a * rvDish, maxWidth: W * 0.8
    });

    csCaption(csNarrow() ? ['焦点から出た光は、', 'すべて平行に前へ飛ぶ']
      : ['焦点に灯りを置くと、光はすべてまっすぐ前へ飛び出す'], a * csCue(p, 0.45, 0.85) * 0.92);
    if (hb < 0) return;
  }

  function cns3Draw(a) {
    if (a <= 0.01) return;
    var step = S.cns3Step | 0;
    var p = S.cns3P || 0;
    if (step === 0) cns3DishDraw(a, p);
    else cns3LightDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 4：双曲線 — 発信源を突き止め、宇宙船を加速する                 */
  /* ================================================================== */
  function cns4Enter(step) {
    cnsEnter(4);
    cns4Reset();
    S.cns4Step = step;
    S.cns4P = 0;
  }
  function cns4Tick(step, ms) {
    S.cns4Step = step;
    S.cns4P = clamp(ms / (C4_DUR[step] || 9500), 0, 1);
  }

  function cns4Station(x, y, label, a, col, f) {
    csDot(x, y, Math.max(3.0, 3.8 * f), col, a);
    csGlow(x, y, Math.max(3.0, 3.8 * f), col, a * 0.7);
    text(label, x, y + Math.max(14, csAs() * 1.9), {
      size: csAs(), weight: 700, alpha: a, color: col, maxWidth: W * 0.2
    });
  }

  function cns4DiffDraw(a, p) {
    var narrow = csNarrow(), f = fx();
    var hb = csHeading('距離の差が一定 → 双曲線', a * 0.95, H * 0.055);
    var cx = W * 0.5;
    var cy = H * (narrow ? 0.58 : 0.60);
    var half = W * (narrow ? 0.31 : 0.27);
    var A = [cx - half, cy + H * 0.07], B = [cx + half, cy + H * 0.07];
    var Q = [cx + half * 0.28, cy - H * (narrow ? 0.20 : 0.18)];
    var rvSt = a * csCue(p, 0.02, 0.22);
    var rvQ = a * csCue(p, 0.16, 0.42);
    var rvH = a * csCue(p, 0.38, 0.75);
    var d = csDist(Q[0], Q[1], A[0], A[1]) - csDist(Q[0], Q[1], B[0], B[1]);

    if (rvH > 0.01) {
      var mY = (A[1] + B[1]) * 0.5;
      var topLim = Math.max(hb + H * 0.02, H * 0.17);
      var botLim = H * 0.865;
      var tMax = csHyperTMax(Math.abs(d) / 2, csDist(A[0], A[1], B[0], B[1]) / 2,
        Math.min(mY - topLim, botLim - mY));
      var pts = csHyperPts(A, B, d, tMax, 48);
      csPoly(pts, rvH * a * 0.95, {
        color: C.verm, width: Math.max(2.0, 2.6 * f), seed: 430, jitter: 0.2
      });
    }
    if (rvSt > 0.01) {
      cns4Station(A[0], A[1], '受信局A', a * rvSt, C.indigo, f);
      cns4Station(B[0], B[1], '受信局B', a * rvSt, C.indigo, f);
      csLine(A[0], A[1], B[0], B[1], a * rvSt * 0.35, {
        color: C.light, width: 1, seed: 431, dash: [4, 5]
      });
    }
    if (rvQ > 0.01) {
      csLine(A[0], A[1], lerp(A[0], Q[0], rvQ), lerp(A[1], Q[1], rvQ), a * 0.9, {
        color: C.indigo, width: Math.max(1.4, 1.7 * f), seed: 432, dash: [5, 4]
      });
      csLine(B[0], B[1], lerp(B[0], Q[0], rvQ), lerp(B[1], Q[1], rvQ), a * 0.9, {
        color: C.verm, width: Math.max(1.4, 1.7 * f), seed: 433, dash: [5, 4]
      });
      csDot(Q[0], Q[1], Math.max(3.0, 4.0 * f), C.ink, a * rvQ);
      text('発信源', Q[0], Q[1] - Math.max(13, csAs() * 1.9), {
        size: csNote(), weight: 700, alpha: a * rvQ, maxWidth: W * 0.24
      });
    }

    csTopStrip(['届いた時間の差 → 距離の差 → カーブ1本に絞れる'],
      a * csCue(p, 0.4, 0.8), Math.max(hb + csVal() * 0.55, H * 0.155));
    csCaption(narrow ? ['距離の差が一定になる点を集めると', '双曲線になる']
      : ['距離の差が一定になる点を集めると、双曲線になる'], a * 0.92);
  }

  function cns4PlayDraw(a) {
    var narrow = csNarrow(), f = fx();
    var hb = csHeading('時間差を変えると、カーブが動く', a * 0.95, H * 0.055);
    var cx = W * 0.5;
    var bottom = H - Math.max(16, H * 0.06) - csReserve();
    var cy = (Math.max(hb + H * 0.03, H * 0.24) + bottom) * 0.5;
    var half = Math.min(W * (narrow ? 0.34 : 0.29), H * 0.34);
    var A = [cx - half, cy], B = [cx + half, cy];
    var d = clamp(S.cnsTD == null ? 1.6 : S.cnsTD, 0.2, 3.4);
    var dPx = d / 4 * (2 * half);
    var textTop = bottom - csVal() * 1.05 - csNote() * 1.25;
    var tMax = csHyperTMax(dPx / 2, half, Math.min(cy - Math.max(hb + H * 0.03, H * 0.24), textTop - cy));

    csLine(A[0], A[1], B[0], B[1], a * 0.3, {
      color: C.light, width: 1, seed: 440, dash: [4, 5]
    });
    csPoly(csHyperPts(A, B, dPx, tMax, 52), a, {
      color: C.verm, width: Math.max(2.0, 2.6 * f), seed: 441, jitter: 0.2
    });
    csPoly(csHyperPts(A, B, -dPx, tMax, 52), a, {
      color: C.indigo, width: Math.max(2.0, 2.6 * f), seed: 442, jitter: 0.2
    });

    cns4Station(A[0], A[1], '受信局A', a, C.indigo, f);
    cns4Station(B[0], B[1], '受信局B', a, C.indigo, f);

    text('距離の差 d = ' + csFmt(d), cx, bottom - csVal() * 1.05, {
      size: csVal(), weight: 700, alpha: a, maxWidth: W * 0.8
    });
    text(d <= 0.7 ? '差が小さい → 中央のまっすぐな線に近づく'
      : '差が大きい → カーブが外へ開いて動く', cx, bottom - csVal() * 1.05 + csNote() * 1.7, {
      size: csNote(), alpha: a * 0.9, color: d <= 0.7 ? C.verm : C.light, maxWidth: W * 0.9
    });
  }

  function cns4SpaceDraw(a, p) {
    var narrow = csNarrow(), f = fx();
    var hb = csHeading('3つの受信局と、宇宙船の加速', a * 0.95, H * 0.055);
    var top = Math.max(hb + H * 0.02, H * 0.16);
    var rvTri = a * csCue(p, 0.02, 0.24);
    var rvCross = a * csCue(p, 0.26, 0.58);
    var rvShip = a * csCue(p, 0.58, 0.94);

    /* 上：3局の双曲線が1点で交わる（雷の位置） */
    var panelH = (H * 0.84 - top) * (narrow ? 0.52 : 0.50);
    var A = [W * 0.16, top + panelH * 0.72];
    var B = [W * 0.50, top + panelH * 0.16];
    var Cc = [W * 0.84, top + panelH * 0.72];
    var Q = [W * 0.51, top + panelH * 0.86];

    if (rvTri > 0.01) {
      csLine(A[0], A[1], B[0], B[1], a * rvTri * 0.4, { color: C.light, width: 1, seed: 450, dash: [4, 5] });
      csLine(B[0], B[1], Cc[0], Cc[1], a * rvTri * 0.4, { color: C.light, width: 1, seed: 451, dash: [4, 5] });
      cns4Station(A[0], A[1], 'A', a * rvTri, C.indigo, f);
      cns4Station(B[0], B[1], 'B', a * rvTri, C.indigo, f);
      cns4Station(Cc[0], Cc[1], 'C', a * rvTri, C.indigo, f);
    }
    if (rvCross > 0.01) {
      var dAB = csDist(Q[0], Q[1], A[0], A[1]) - csDist(Q[0], Q[1], B[0], B[1]);
      var dBC = csDist(Q[0], Q[1], B[0], B[1]) - csDist(Q[0], Q[1], Cc[0], Cc[1]);
      csPoly(csHyperPts(A, B, dAB, 1.5, 44), a * rvCross, {
        color: C.verm, width: Math.max(1.6, 2.0 * f), seed: 452, jitter: 0.18
      });
      csPoly(csHyperPts(B, Cc, dBC, 1.5, 44), a * rvCross, {
        color: C.indigo, width: Math.max(1.6, 2.0 * f), seed: 453, jitter: 0.18
      });
      var rr = Math.max(3.2, 4.2 * f);
      for (var k = 0; k < 4; k++) {
        var aa2 = k / 4 * CNS_TAU;
        csLine(Q[0] + Math.cos(aa2) * rr * 2.0, Q[1] + Math.sin(aa2) * rr * 2.0,
          Q[0] + Math.cos(aa2) * rr * 3.1, Q[1] + Math.sin(aa2) * rr * 3.1,
          a * rvCross, { color: C.verm, width: 1.2, seed: 460 + k });
      }
      csGlow(Q[0], Q[1], rr, C.verm, a * rvCross);
      csDot(Q[0], Q[1], rr, C.verm, a * rvCross);
      text('雷の落ちた場所', Q[0], Q[1] + Math.max(16, csAs() * 2.1), {
        size: csNote(), weight: 700, alpha: a * rvCross, maxWidth: W * 0.4
      });
    }

    /* 下：惑星のそばを曲がって加速する宇宙船 */
    if (narrow) {
      csLine(W * 0.06, top + panelH + H * 0.055, W * 0.94, top + panelH + H * 0.055,
        a * rvShip * 0.2, { color: C.light, width: 1, seed: 470, dash: [4, 6] });
    }
    var seatY = top + panelH + (H * 0.84 - top - panelH) * 0.55;
    var planet = [W * (narrow ? 0.62 : 0.68), seatY + H * 0.02];
    var pr = Math.max(14, Math.min(W * 0.055, H * 0.075));
    var t0 = [W * 0.04, seatY + H * 0.075];
    var ctrl = [planet[0] - pr * 0.6, planet[1] + pr * 1.6];
    var t1 = [W * 0.96, seatY - H * 0.075];
    var ship = [], i, tt, bx, by;
    for (i = 0; i <= 40; i++) {
      tt = i / 40;
      bx = (1 - tt) * (1 - tt) * t0[0] + 2 * (1 - tt) * tt * ctrl[0] + tt * tt * t1[0];
      by = (1 - tt) * (1 - tt) * t0[1] + 2 * (1 - tt) * tt * ctrl[1] + tt * tt * t1[1];
      ship.push([bx, by]);
    }
    if (rvShip > 0.01) {
      csPoly(ship, a * rvShip, {
        color: C.verm, width: Math.max(2.0, 2.6 * f), seed: 471, jitter: 0.18
      });
      csDot(planet[0], planet[1], pr, C.indigo, a * rvShip * 0.85);
      csArc(planet[0], planet[1], pr * 1.35, -0.4, 2.4, C.indigo, a * rvShip * 0.45, 1.6);
      var tipX = lerp(t0[0], t1[0], easeInOutCubic(clamp(0.15 + 0.7 * rvShip, 0, 1)));
      var tipY = lerp(t0[1], t1[1], easeInOutCubic(clamp(0.15 + 0.7 * rvShip, 0, 1)));
      csDot(tipX, tipY, Math.max(2.6, 3.4 * f), C.ink, a * rvShip);
      text('惑星の重力で加速（スイングバイ）', W * 0.5, H * 0.875, {
        size: csVal(), weight: 700, alpha: a * rvShip, maxWidth: W * 0.9
      });
    }
  }

  function cns4Draw(a) {
    if (a <= 0.01) return;
    var step = S.cns4Step | 0;
    var p = S.cns4P || 0;
    if (step === 0) cns4DiffDraw(a, p);
    else if (step === 1) cns4PlayDraw(a);
    else cns4SpaceDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 5：まとめ                                                     */
  /* ================================================================== */
  function cns5Enter(step) {
    cnsEnter(5);
    cns5Reset();
    S.cns5Step = step;
    S.cns5P = 0;
  }
  function cns5Tick(step, ms) {
    S.cns5Step = step;
    S.cns5P = clamp(ms / (C5_DUR[step] || 9500), 0, 1);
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

  function cns5RecapDraw(a, p) {
    var narrow = csNarrow();
    var hb = csHeading('3つのカーブ、1つの基準点', a * 0.95, H * 0.06);
    var titles = ['楕円', '放物線', '双曲線'];
    var subs = ['星の通り道・切らない医療', '光と電波を集める', '発信源を突き止め加速'];
    var i, rv;

    if (narrow) {
      var cw = W * 0.86, chh = H * 0.145, gap = H * 0.026;
      var y0 = Math.max(hb + H * 0.03, H * 0.25);
      for (i = 0; i < 3; i++) {
        rv = a * csCue(p, 0.10 + i * 0.17, 0.34 + i * 0.17);
        csCard(W * 0.07, y0 + i * (chh + gap), cw, chh, titles[i], subs[i], i, rv);
      }
    } else {
      var gapX = W * 0.018;
      var cardW = (W * 0.88 - gapX * 2) / 3;
      var cardH = Math.min(H * 0.40, H * 0.44);
      var cy0 = Math.max(hb + H * 0.04, H * 0.28);
      for (i = 0; i < 3; i++) {
        rv = a * csCue(p, 0.10 + i * 0.17, 0.34 + i * 0.17);
        csCard(W * 0.06 + i * (cardW + gapX), cy0, cardW, cardH, titles[i], subs[i], i, rv);
      }
    }
    csCaption(['惑星の軌道も、集めるアンテナも、位置を絞る測位も'],
      a * csCue(p, 0.5, 0.85) * 0.92);
  }

  function cns5CloseDraw(a, p) {
    var narrow = csNarrow(), f = fx();
    var hb = csHeading('焦点が生む、3つの特別なカーブ', a * 0.95, H * 0.06);
    var cy = Math.max(hb + H * 0.10, H * 0.40);
    var s = Math.max(16, Math.min(W * (narrow ? 0.085 : 0.056), H * 0.10));
    var xs = [W * 0.22, W * 0.5, W * 0.78];
    var names = ['楕円', '放物線', '双曲線'];
    var i, rv;

    for (i = 0; i < 3; i++) {
      rv = a * csCue(p, 0.06 + i * 0.16, 0.30 + i * 0.16);
      if (rv <= 0.01) continue;
      csGlyph(i, xs[i], cy, s, rv, 0.25 + i * 0.2);
      text(names[i], xs[i], cy + s * 1.55, {
        size: csNote(), weight: 700, alpha: rv, maxWidth: W * 0.3
      });
    }
    /* 3つをつなぐ「焦点」の共通軸 */
    var rvAxis = a * csCue(p, 0.3, 0.65);
    csLine(W * 0.12, cy + s * 2.15, W * 0.88, cy + s * 2.15, rvAxis * 0.4, {
      color: C.verm, width: 1.4, seed: 480, dash: [6, 6]
    });
    text('焦点＝基準点', W * 0.5, cy + s * 2.15 + csNote() * 1.6, {
      size: csNote(), color: C.verm, weight: 700, alpha: rvAxis, maxWidth: W * 0.6
    });

    text(narrow ? '2次曲線 ＝ 宇宙と自然のカーブ' : '2次曲線 ＝ 宇宙と自然が選んだカーブ',
      W * 0.5, H * (narrow ? 0.80 : 0.81), {
        size: Math.max(16, 13.5 * f), weight: 700, alpha: a * 0.95, maxWidth: W * 0.94
      });
    csCaption(narrow ? ['詳しい式は、これから学べば大丈夫']
      : ['詳しい式の計算は、これから学べば大丈夫'], a * 0.9);
  }

  function cns5Draw(a) {
    if (a <= 0.01) return;
    var step = S.cns5Step | 0;
    var p = S.cns5P || 0;
    if (step === 0) cns5RecapDraw(a, p);
    else cns5CloseDraw(a, p);
  }

  /* ================================================================== */
  /* 体験（cns_ell / cns_tdiff）の状態とプロンプト                         */
  /* ================================================================== */
  function cnsSetEll(v) {
    var e = Math.round(clamp(v, 0, 0.8) / 0.05) * 0.05;
    S.cnsEll = clamp(e, 0, 0.8);
    if (nValue) nValue.textContent = csFmt(S.cnsEll, 2);
  }
  function cnsSetTD(v) {
    var d = Math.round(clamp(v, 0.2, 3.4) / 0.2) * 0.2;
    S.cnsTD = clamp(d, 0.2, 3.4);
    if (nValue) nValue.textContent = csFmt(S.cnsTD, 1);
  }

  function cnsEllText() {
    var e = S.cnsEll == null ? 0.55 : S.cnsEll;
    return 'つぶれ具合 ' + csFmt(e, 2) + ' ／ 焦点間 ' + csFmt(2 * e, 2) +
      ' ／ PF₁ + PF₂ = 6.0';
  }
  function cnsTDText() {
    var d = S.cnsTD == null ? 1.6 : S.cnsTD;
    return '距離の差 d = ' + csFmt(d, 1) + '（時間差に比例） ／ ' +
      (d <= 0.7 ? 'ほぼ一直線' : 'カーブが開いている');
  }

  function cnsPromptText() {
    var k = promptKind();
    if (k === 'cns_ell') return cnsEllText();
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
    cns_ell: {
      title: 'つぶれ具合を変えて、楕円を見よう',
      hint: 'スライダー（または ← → キー）でつぶれ具合を動かすと、真ん丸の円から細長い彗星の軌道まで形が変わります。それでも2つの焦点からの距離の合計は、いつも同じ 6.0 のままです。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: 'つぶれ具合',
        min: 0, max: 0.8, step: 0.05,
        get: function () { return S.cnsEll; },
        set: function (v) { cnsSetEll(v); },
        format: function (v) { return Number(v).toFixed(2); },
        valueText: function () { return cnsEllText(); }
      },
      onShow: function () {
        if (nValue) nValue.textContent = csFmt(S.cnsEll, 2);
      },
      readout: function () { cnsSyncReadout(); }
    },
    cns_tdiff: {
      title: '到着時間差を変えてみよう',
      hint: 'スライダー（または ← → キー）で2つの受信局に届いた時間の差を動かすと、発信源がいそうな双曲線が左右に動きます。差が0に近いほど、カーブは中央のまっすぐな線に近づきます。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: '到着時間差（距離の差）',
        min: 0.2, max: 3.4, step: 0.2,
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
  /* 13ステップ                                                          */
  /* ================================================================== */
  var STEPS_CONIC_STD = [
    /* ---- Scene 1：2次曲線ってざっくり何？ ---- */
    {
      id: 'cns1-def', unit: 'conic_std', scene: 1, dur: 10500, voiceAt: 0.25,
      speech: '二次曲線は、ざっくり言うと「ある基準点、焦点からの距離のルール」から生まれる、自然界と宇宙の特別な三つのカーブ、楕円・放物線・双曲線を使いこなすための道具です。',
      enter: function () { cns1Enter(0); },
      tick: function (p, ms) { cns1Tick(0, ms); }
    },
    {
      id: 'cns1-cone', unit: 'conic_std', scene: 1, dur: 9500, voiceAt: 0.25,
      speech: '不思議なことに、この三つのカーブはどれもアイスクリームのコーンのような円錐を斜めに切ったときの切り口と同じ形。丸だけでは表せない宇宙や光の仕組みが詰まっています。',
      enter: function () { cns1Enter(1); },
      tick: function (p, ms) { cns1Tick(1, ms); }
    },
    {
      id: 'cns1-bridge', unit: 'conic_std', scene: 1, dur: 7500, voiceAt: 0.25,
      speech: '難しい方程式や専門用語は今は覚えなくて大丈夫。『焦点に向かって集める・回る・場所を絞る三つのカーブ』と知っていれば、活躍の場面が見えてきます。',
      enter: function () { cns1Enter(2); },
      tick: function (p, ms) { cns1Tick(2, ms); }
    },
    /* ---- Scene 2：楕円：星の通り道と、お腹を切らない医療 ---- */
    {
      id: 'cns2-orbit', unit: 'conic_std', scene: 2, dur: 12000, voiceAt: 0.25,
      speech: '二本の画びょうに一本の糸をかけて、ピンと張ったまま鉛筆を回すと楕円が描けます。この画びょうのような基準点を「焦点」と呼び、二つの焦点からの距離の合計がいつも同じになるカーブです。地球や火星、ハレー彗星が太陽のまわりを回る通り道も、太陽を一つの焦点に置いた楕円なんです。',
      enter: function () { cns2Enter(0); },
      tick: function (p, ms) { cns2Tick(0, ms); }
    },
    {
      id: 'cns2-play', unit: 'conic_std', scene: 2, dur: 9500, voiceAt: 0.25,
      interactive: true, interactiveKind: 'cns_ell',
      speech: 'つぶれ具合のスライダーを動かして、真ん丸の円から細長い彗星の軌道まで、焦点の位置と距離の合計を比べてみましょう。',
      enter: function () { cns2Enter(1); },
      tick: function (p, ms) { cns2Tick(1, ms); }
    },
    {
      id: 'cns2-med', unit: 'conic_std', scene: 2, dur: 10000, voiceAt: 0.25,
      speech: '楕円には、片方の焦点から出た音や波が壁に跳ね返ってもう片方の焦点にピンポイントで集まる性質もあります。お腹を切らずに体の中の石だけを衝撃波で砕く医療にも使われているんです。',
      enter: function () { cns2Enter(2); },
      tick: function (p, ms) { cns2Tick(2, ms); }
    },
    /* ---- Scene 3：放物線：光と電波をたった1点に集める ---- */
    {
      id: 'cns3-dish', unit: 'conic_std', scene: 3, dur: 9500, voiceAt: 0.25,
      speech: 'パラボラアンテナや大型望遠鏡、太陽熱発電所のお皿はすべて放物線のカーブです。まっすぐ届いた電波や太陽光は、どこに当たっても必ずたった一点、焦点に集まります。',
      enter: function () { cns3Enter(0); },
      tick: function (p, ms) { cns3Tick(0, ms); }
    },
    {
      id: 'cns3-light', unit: 'conic_std', scene: 3, dur: 9500, voiceAt: 0.25,
      speech: '逆に焦点の位置に電球を置けば、光はすべてまっすぐ前へ飛び出します。車のヘッドライトや懐中電灯が遠くまで明るく照らせるのも、この放物線のおかげなんです。',
      enter: function () { cns3Enter(1); },
      tick: function (p, ms) { cns3Tick(1, ms); }
    },
    /* ---- Scene 4：双曲線：発信源を突き止め、宇宙船を加速する ---- */
    {
      id: 'cns4-diff', unit: 'conic_std', scene: 4, dur: 12500, voiceAt: 0.25,
      speech: '楕円が二つの焦点からの距離の合計が一定なのに対し、距離の差が一定になる点を集めたのが双曲線です。遭難した船の電波は一定の速さで届くので、離れた二つの受信局へ届いた時間のズレがそのまま「距離の差」になり、発信源がいる場所がこのカーブ一本に絞れるんです。',
      enter: function () { cns4Enter(0); },
      tick: function (p, ms) { cns4Tick(0, ms); }
    },
    {
      id: 'cns4-play', unit: 'conic_std', scene: 4, dur: 9500, voiceAt: 0.25,
      interactive: true, interactiveKind: 'cns_tdiff',
      speech: '電波の到着時間差を動かして、発信源がいそうな双曲線のカーブが左右に動く様子を確かめてみましょう。',
      enter: function () { cns4Enter(1); },
      tick: function (p, ms) { cns4Tick(1, ms); }
    },
    {
      id: 'cns4-space', unit: 'conic_std', scene: 4, dur: 10500, voiceAt: 0.25,
      speech: '受信局をもう一つ足せば二本の双曲線が一点で交わり、雷の落ちた場所や船の位置が確定します。さらに宇宙探査機が惑星の重力に引かれて一気に加速する進路も、この双曲線なんです。',
      enter: function () { cns4Enter(2); },
      tick: function (p, ms) { cns4Tick(2, ms); }
    },
    /* ---- Scene 5：まとめ：基準点が生み出す3つの美しいカーブ ---- */
    {
      id: 'cns5-recap', unit: 'conic_std', scene: 5, dur: 9500, voiceAt: 0.25,
      speech: '星の楕円軌道や切らない医療も、光と電波を集める放物線も、発信源を突き止め宇宙船を加速する双曲線も。すべて焦点が生む二次曲線の力でした。',
      enter: function () { cns5Enter(0); },
      tick: function (p, ms) { cns5Tick(0, ms); }
    },
    {
      id: 'cns5-close', unit: 'conic_std', scene: 5, dur: 7500, voiceAt: 0.25,
      speech: '詳しい式の計算はこれから学べば大丈夫。二次曲線は、宇宙と自然が選んだ美しいカーブを使いこなすための道具です。',
      enter: function () { cns5Enter(1); },
      tick: function (p, ms) { cns5Tick(1, ms); }
    }
  ];

  /* ================================================================== */
  /* 高校数学メモ（シーンごとに平易なひとこと）                            */
  /* ================================================================== */
  var CNS_MATH_NOTES = {
    1: {
      title: '2次曲線は「焦点からの距離」で決まる',
      eqs: '楕円：PF₁ + PF₂ = 一定\n放物線：焦点までの距離 = 準線までの距離\n双曲線：|PF₁ − PF₂| = 一定',
      body: '円錐の切り口としても、距離のルールとしても、同じ3つのカーブが現れます。'
    },
    2: {
      title: '楕円と惑星の軌道（ケプラーの第一法則）',
      eqs: 'x²/a² + y²/b² = 1（a > b > 0）\n焦点は (±c, 0)、c² = a² − b²\nPF₁ + PF₂ = 2a（一定）',
      body: '太陽を一方の焦点に置くと、惑星の通り道は楕円になります。距離の合計はいつも 2a です。'
    },
    3: {
      title: '放物線の焦点と反射',
      eqs: 'y = x²/(4p) の焦点は (0, p)\n平行光は放物線で反射して、すべて焦点を通る\n焦点から出た光は、反射して平行光になる',
      body: 'パラボラアンテナもヘッドライトも、この1点に集める・1方向にそろえる性質を使っています。'
    },
    4: {
      title: '双曲線と距離の差',
      eqs: 'x²/a² − y²/b² = 1\n焦点は (±c, 0)、c² = a² + b²\n|PF₁ − PF₂| = 2a（一定）',
      body: '2つの受信局への距離の差が分かると、発信源は双曲線の上に絞られます。もう1局足せば交点で確定します。'
    },
    5: {
      title: '3つのカーブのまとめ',
      eqs: '楕円：距離の和が一定 → 回る\n放物線：焦点と準線の距離が等しい → 集める\n双曲線：距離の差が一定 → 絞る',
      body: '式は違っても、「焦点との距離のルール」という見方は3つに共通しています。'
    }
  };

  /* ================================================================== */
  /* ミッション（体験のお題）                                             */
  /* ================================================================== */
  var CNS_MISSION_GOALS = {
    cns_ell: {
      goal: 'お題：つぶれ具合を0.70まで上げて、細長い彗星の軌道にしよう',
      clearText: 'クリア！細長くなっても、2つの焦点からの距離の合計は 6.0 のまま！',
      check: function (v) { return Number(v) >= 0.7; }
    },
    cns_tdiff: {
      goal: 'お題：到着時間差（距離の差）を0.6以下にして、双曲線をほぼ一直線に近づけよう',
      clearText: 'クリア！差が0に近づくと、カーブは中央のまっすぐな線になる！',
      check: function (v) { return Number(v) <= 0.6; }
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
    title: '2次曲線 — 宇宙と自然が選ぶ「3つの特別なカーブ」',
    short: '2次曲線',
    sub: '— 楕円・放物線・双曲線の集める・回る力',
    sceneTitles: {
      1: '2次曲線ってざっくり何？',
      2: '楕円：星の通り道と、お腹を切らない医療',
      3: '放物線：光と電波をたった1点に集める',
      4: '双曲線：発信源を突き止め、宇宙船を加速する',
      5: 'まとめ：基準点が生み出す3つの美しいカーブ'
    },
    total: 5,
    endTitle: '焦点が生む3つのカーブが、宇宙と暮らしを支える',
    endText: '星の楕円軌道や切らない医療も、光と電波を集める放物線も、発信源を突き止め宇宙船を加速する双曲線も。すべて焦点が生む二次曲線の力でした。',
    canvasLabel: '紙に描いた手描き風のアニメーション。焦点をもつ3つのカーブ、円錐の切り口と3種類の断面、惑星の楕円軌道、楕円の壁で集まる衝撃波、パラボラアンテナの集光、ヘッドライトの平行光、時間差で位置を絞る双曲線、3局の交点と惑星スイングバイ、まとめの3枚のカードを5つのシーンで表示します。',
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
