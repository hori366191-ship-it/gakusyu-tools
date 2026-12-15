/* ================================================================== */
/* 単元16（標準版）「複素数 — 「90°回す数」と回転・波・安定」             */
/*   src/units/std-16-complex.js                                       */
/*   docs/app14-scripts/16-複素数.md の確定台本（全5シーン・12ステップ）  */
/*   厳密版 complex.js とは完全に分離したキー・状態・プロンプトを使う。  */
/*   （key: complex_std / S.cxs* / ステップID cxs1-*〜cxs5-*）           */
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
  var CS1_DUR = [37980, 32456, 41280, 22890];
  var CS2_DUR = [47670, 14280];
  var CS3_DUR = [24040, 36540];
  var CS4_DUR = [42210, 56015, 10640];
  var CS5_DUR = [33060];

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
  /* 複素数を読みやすい形に整形（-0.00 は 0.00 に正規化、負の虚部は − で表示） */
  function csFmtComplex(re, im) {
    function f2(v) {
      var s = v.toFixed(2);
      return s === '-0.00' ? '0.00' : s;
    }
    var imAbsStr = f2(Math.abs(im));
    var sign = (im < 0 && imAbsStr !== '0.00') ? ' − ' : ' + ';
    return f2(re) + sign + imAbsStr + 'i';
  }
  /* 体験①で掛けている複素数の表示（±90°・180°・0° は直感的な注記付き） */
  function csMulText(theta) {
    var re = Math.cos(theta * CS_DEG), im = Math.sin(theta * CS_DEG);
    var suffix = '';
    if (theta === 0) suffix = '（= 1）';
    else if (theta === 90) suffix = '（= i）';
    else if (theta === 180) suffix = '（= -1）';
    else if (theta === 270) suffix = '（= -i）';
    return '× (' + csFmtComplex(re, im) + ')' + suffix;
  }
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

  /* 見出し（狭幅では必ず1行：12px・maxWidth = W - 92・上寄り配置） */
  function csHeading(txt, alpha, yTop) {
    var s = csTitle();
    var narrowH = W < 620;
    if (narrowH) s = Math.min(s, 12);
    var y = yTop == null ? (narrowH ? H * 0.085 : H * 0.065) : yTop;
    text(txt, W / 2, y + s * 0.7, {
      size: s, weight: 700, alpha: alpha,
      maxWidth: narrowH ? Math.max(120, W - 92) : W * 0.94
    });
    return y + s * 1.5;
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
  function cs2Reset() { S.cxs2Step = 0; S.cxs2P = 0; S.cxsr = 60; S.cxsl = 1.12; }
  function cs3Reset() { S.cxs3Step = 0; S.cxs3P = 0; }
  function cs4Reset() { S.cxs4Step = 0; S.cxs4P = 0; }
  function cs5Reset() { S.cxs5Step = 0; S.cxs5P = 0; }

  function csResetAll() {
    var i;
    for (i = 1; i <= 5; i++) { S['cxs' + i + 'A'] = 0; S['cxs' + i + 'AT'] = 0; }
    S.cxsr = 60;
    S.cxsl = 1.12;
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
  function csPlaneBox() {
    var narrow = W < 620;
    var bottom = H - Math.max(sliderReserve(), 0) - H * 0.09;
    var bx = narrow ? W * 0.07 : W * 0.13;
    var bw = narrow ? W * 0.86 : W * 0.62;
    var by = H * 0.30;
    var bh = Math.max(H * 0.34, Math.min(H * 0.50, bottom - by));
    return { x: bx, y: by, w: bw, h: bh, narrow: narrow };
  }

  /* ================================================================== */
  /* 新規描画用小道具（cxs 接頭辞のみ）                                   */
  /* ================================================================== */
  var CS_GREEN = '#2E7D32';

  function csIsNarrow() { return W < 560; }
  function csBotLimit() { return H - Math.max(sliderReserve(), 0) - H * 0.045; }

  function csSeg(pts, color, a, w, seed, dash) {
    if (a <= 0.01 || !pts || pts.length < 2) return;
    inkPts(pts, {
      color: color, width: w == null ? csLW() : w, jitter: 0.22,
      seed: seed || 1910, alpha: a, dash: dash
    });
  }
  function csRectStroke(x, y, w, h, color, a, seed) {
    csSeg([[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]],
      color, a, Math.max(1.1, 1.3 * fx()), seed || 1911);
  }
  function csFillRR(x, y, w, h, r, fill, a, strokeCol) {
    if (a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = a;
    roundRectPath(x, y, w, h, r);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (strokeCol) {
      ctx.strokeStyle = strokeCol; ctx.lineWidth = Math.max(1.2, 1.4 * fx());
      ctx.stroke();
    }
    ctx.restore();
  }
  function csCircleStroke(x, y, r, color, a, w, seed) {
    csArc(x, y, r, 0, CS_TAU, color, a, w == null ? Math.max(1.4, 1.7 * fx()) : w);
  }
  /* gs は csBox の写像。pts（数学座標）を len 倍＆deg 回転して描く */
  function csShape(gs, pts, len, deg, color, a, opt) {
    opt = opt || {};
    var arr = [], i, z;
    for (i = 0; i < pts.length; i++) {
      z = cs2Rot([pts[i][0] * len, pts[i][1] * len], deg);
      arr.push([gs.X(z[0]), gs.Y(z[1])]);
    }
    if (a > 0.01) {
      var out = opt.noClose ? arr : arr.concat([arr[0]]);
      csSeg(out, color, a, opt.width == null ? csLW() : opt.width,
        opt.seed || 1921, opt.dash);
      if (opt.dotFirst !== false) {
        csDot(arr[0][0], arr[0][1], Math.max(2.4, 3 * fx()), color, a);
      }
    }
    return arr;
  }
  /* ドローンアイコン（tilt はラジアン） */
  function csDrone(cx, cy, s, color, a, tilt) {
    if (a <= 0.01) return;
    var ct = Math.cos(tilt || 0), st = Math.sin(tilt || 0), i;
    function rot(dx, dy) { return [cx + dx * ct - dy * st, cy + dx * st + dy * ct]; }
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = color; ctx.fillStyle = color;
    ctx.lineWidth = Math.max(1.4, 1.7 * fx());
    ctx.lineCap = 'round';
    var offs = [[-1, -0.55], [1, -0.55], [-1, 0.55], [1, 0.55]];
    for (i = 0; i < 4; i++) {
      var p = rot(offs[i][0] * s, offs[i][1] * s);
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(p[0], p[1]); ctx.stroke();
      ctx.beginPath(); ctx.arc(p[0], p[1], s * 0.30, 0, CS_TAU); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(p[0] - s * 0.30, p[1]);
      ctx.lineTo(p[0] + s * 0.30, p[1]); ctx.stroke();
    }
    ctx.beginPath();
    ctx.ellipse(cx, cy, s * 0.62, s * 0.36, tilt || 0, 0, CS_TAU);
    ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, Math.max(1.8, s * 0.12), 0, CS_TAU); ctx.fill();
    ctx.restore();
  }
  function csPhoneIcon(cx, cy, s, color, a) {
    if (a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = color; ctx.fillStyle = color;
    ctx.lineWidth = Math.max(1.4, 1.7 * fx());
    roundRectPath(cx - s * 0.42, cy - s * 0.85, s * 0.84, s * 1.7, s * 0.16);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.16, cy - s * 0.62); ctx.lineTo(cx + s * 0.16, cy - s * 0.62);
    ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy + s * 0.58, Math.max(1.6, s * 0.09), 0, CS_TAU); ctx.fill();
    ctx.restore();
    /* 電波の弧 */
    csArc(cx + s * 0.55, cy - s * 0.85, s * 0.34, Math.PI * 1.15, Math.PI * 1.75,
      color, a * 0.8, Math.max(1.2, 1.4 * fx()));
    csArc(cx + s * 0.55, cy - s * 0.85, s * 0.58, Math.PI * 1.15, Math.PI * 1.75,
      color, a * 0.55, Math.max(1.2, 1.4 * fx()));
  }
  function csGameIcon(cx, cy, s, color, a) {
    if (a <= 0.01) return;
    csCircleStroke(cx, cy, s * 0.85, color, a, Math.max(1.4, 1.7 * fx()));
    csSeg([[cx, cy - s * 0.5], [cx + s * 0.45, cy + s * 0.32], [cx - s * 0.45, cy + s * 0.32],
      [cx, cy - s * 0.5]], color, a, Math.max(1.4, 1.7 * fx()), 1931);
  }
  /* 矢印型の図形（向きが分かりやすい） */
  var CS_FLAG_PTS = [[1.15, 0], [-0.45, 0.62], [-0.18, 0], [-0.45, -0.62]];

  /* ================================================================== */
  /* Scene 1：「存在しない数」ではなく「90 度回す数」                      */
  /* ================================================================== */
  function cs1Enter(step) {
    csEnter(1);
    cs1Reset();
    S.cxs1Step = step;
    S.cxs1P = 0;
  }
  /* 実音声 p 優先（無ければ ms から推定） */
  function cs1Tick(step, ms, p) {
    S.cxs1Step = step;
    S.cxs1P = (p != null && isFinite(p)) ? clamp(p, 0, 1) : clamp(ms / (CS1_DUR[step] || 20000), 0, 1);
  }

  function cs1Draw(a) {
    if (a <= 0.01) return;
    var narrow = csIsNarrow();
    var step = S.cxs1Step | 0, p = S.cxs1P || 0;
    var as = csAs(), val = csVal(), note = csNote();

    if (step === 0) {
      /* ---- cxs1-hook ---- */
      csHeading('2回かけるとマイナス1になる数？', a);
      var y1 = H * (narrow ? 0.30 : 0.27);
      var big = csTitle() * 1.55;
      text('2 × 2 ＝ +4', W / 2, y1, {
        size: val * 1.25, weight: 700, alpha: a * csCue(p, 0.02, 0.22), maxWidth: W * 0.8
      });
      text('(-2) × (-2) ＝ +4', W / 2, y1 + val * 2.0, {
        size: val * 1.25, weight: 700, alpha: a * csCue(p, 0.16, 0.36), maxWidth: W * 0.8
      });
      text('? × ? = -1', W / 2, y1 + val * 4.6, {
        size: big, weight: 700, color: C.verm,
        alpha: a * csCue(p, 0.34, 0.52), maxWidth: W * 0.9
      });
      text('現実にはないはず…？', W / 2, y1 + val * 4.6 + big * 1.15, {
        size: val, weight: 700,
        alpha: a * csCue(p, 0.5, 0.66), maxWidth: W * 0.9
      });
      var iy = H * (narrow ? 0.73 : 0.70);
      var is2 = Math.min(W * 0.085, H * 0.055);
      var ix = [W * 0.20, W * 0.50, W * 0.80];
      var ilab = ['スマホの電波', 'ゲームの回転', 'ドローンの飛行'];
      csPhoneIcon(ix[0], iy, is2, C.indigo, a * csCue(p, 0.55, 0.7));
      csGameIcon(ix[1], iy, is2, C.indigo, a * csCue(p, 0.68, 0.82));
      csDrone(ix[2], iy, is2 * 0.9, C.indigo, a * csCue(p, 0.8, 0.94), 0.12);
      var li;
      for (li = 0; li < 3; li++) {
        text(ilab[li], ix[li], iy + is2 * 1.75, {
          size: as, weight: 700, color: C.indigo,
          alpha: a * csCue(p, 0.55 + li * 0.13, 0.7 + li * 0.13), maxWidth: W * 0.3
        });
      }
      return;
    }

    if (step === 1) {
      /* ---- cxs1-neg：数直線と ×(-1) の半回転（実発話に同期） ---- */
      /* 帯「×(−1)＝180°半回転」は180°解釈の発話（p≈0.62〜0.78）に合わせる */
      csHeading('× (−1) を見直してみよう', a, narrow ? H * 0.08 : null);
      csTopStrip(['× (−1) ＝ 180° 半回転'], a * csCue(p, 0.62, 0.78), narrow ? H * 0.19 : H * 0.145);
      var ny = H * (narrow ? 0.56 : 0.50);
      var nx0 = W * (narrow ? 0.09 : 0.13), nx1 = W * (narrow ? 0.91 : 0.87);
      var unit = (nx1 - nx0) / 5; /* -2.5 .. +2.5 */
      var ox = (nx0 + nx1) / 2;
      csSeg([[nx0, ny], [nx1, ny]], C.ink, a * 0.85, Math.max(1.3, 1.6 * fx()), 1941);
      var ticks = [-2, -1, 0, 1, 2], ti;
      for (ti = 0; ti < ticks.length; ti++) {
        var tx = ox + ticks[ti] * unit;
        csSeg([[tx, ny - unit * 0.09], [tx, ny + unit * 0.09]], C.ink, a * 0.85,
          Math.max(1.1, 1.4 * fx()), 1942 + ti);
        text(String(ticks[ti]), tx, ny + as * 1.7, {
          size: as, color: C.light, alpha: a * 0.95, maxWidth: unit * 0.9
        });
      }
      text('+1', ox + unit, ny - as * 2.1, {
        size: val, weight: 700, color: C.indigo, alpha: a * 0.9, maxWidth: unit
      });
      text('0', ox + as * 0.2, ny - as * 2.1, {
        size: as, color: C.light, alpha: a * 0.9, maxWidth: unit * 0.8
      });
      /* 1回目（+1→−1）は p≈0.18〜0.42、2回目（−1→+1）は「もう一度掛けると戻る」発話（p≈0.46〜0.64） */
      var rot1 = csCue(p, 0.18, 0.42), rot2 = csCue(p, 0.46, 0.64);
      var totalAng = rot1 * Math.PI + rot2 * Math.PI;
      var ang = totalAng % CS_TAU;
      var tipx = ox + Math.cos(ang) * unit, tipy = ny - Math.sin(ang) * unit;
      csArc(ox, ny, unit, 0, -totalAng, C.verm, a * 0.9, Math.max(1.5, 1.9 * fx()));
      lineWithArrow(ox, ny, tipx, tipy, C.verm, Math.max(1.9, 2.3 * fx()), a);
      csDot(ox, ny, Math.max(2.2, 2.8 * fx()), C.ink, a);
      csDot(tipx, tipy, Math.max(2.6, 3.2 * fx()), C.verm, a);
      if (rot1 > 0.85) {
        text('−1', ox - unit, ny - as * 2.1, {
          size: val, weight: 700, color: C.verm,
          alpha: a * clamp((rot1 - 0.85) / 0.15, 0, 1), maxWidth: unit
        });
      }
      /* キャプションは2回目の回転発話（p≈0.48〜0.64）に合わせる */
      csCaption(['もう一度掛けると +1 へ戻る'], a * csCue(p, 0.48, 0.64));
      return;
    }

    if (step === 2) {
      /* ---- cxs1-rot90：90°回転を2回で −1（実発話に同期） ---- */
      /* TopStrip「虚数i＝90°くるっと回す数」は虚数i定義の発話（p≈0.74〜0.88） */
      csHeading('かけると 90° 回転する数', a, narrow ? H * 0.08 : null);
      csTopStrip(['虚数 i ＝「90° くるっと回す数」'], a * csCue(p, 0.74, 0.88), narrow ? H * 0.19 : H * 0.145);
      var lim = csBotLimit() - (narrow ? val * 4.4 : val * 4.2);
      var bw2 = narrow ? W * 0.86 : W * 0.44;
      var by2 = narrow ? H * 0.28 : H * 0.25;
      var bh2 = Math.max(H * 0.26, Math.min(H * 0.46, lim - by2));
      var P2 = csBox(-1.75, 1.75, -1.75, 1.75,
        W / 2 - bw2 / 2, by2, bw2, bh2);
      csAxes(P2, a, { seed: 1950 });
      csTicks(P2, [{ v: -1, label: '−1' }, { v: 1, label: '+1' }], a);
      /* 1回目回転は p≈0.28〜0.46、2回目回転は p≈0.48〜0.64 */
      var r1 = csCue(p, 0.28, 0.46), r2 = csCue(p, 0.48, 0.64);
      var r1c = clamp(r1, 0, 1), r2c = clamp(r2, 0, 1);
      var ang2 = (r1c * 90 + r2c * 90) * CS_DEG;
      var tip2x = P2.X(Math.cos(ang2)), tip2y = P2.Y(Math.sin(ang2));
      if (r1c > 0.005) csArc(P2.X(0), P2.Y(0), P2.s * 0.55, 0, -Math.PI / 2 * r1c, C.verm, a * (0.35 + 0.65 * r1c), Math.max(1.5, 1.9 * fx()));
      if (r2c > 0.005) csArc(P2.X(0), P2.Y(0), P2.s * 0.55, -Math.PI / 2, -Math.PI / 2 - (Math.PI / 2) * r2c, C.verm, a * (0.2 + 0.8 * r2c), Math.max(1.5, 1.9 * fx()));
      lineWithArrow(P2.X(0), P2.Y(0), tip2x, tip2y, C.verm,
        Math.max(1.9, 2.4 * fx()), a);
      csDot(tip2x, tip2y, Math.max(2.6, 3.2 * fx()), C.verm, a);
      if (r1 > 0.35 && r2 < 0.2) {
        text('i', P2.X(0) + as * 1.1, P2.Y(1) - as * 0.4, {
          size: val * 1.2, weight: 700, color: C.verm, align: 'left',
          alpha: a * clamp((r1 - 0.35) / 0.4, 0, 1), maxWidth: P2.s * 0.6
        });
      }
      var fy = lim + val * 0.9;
      /* 1回目の着地後に「1×i=i」、結論発話（p≈0.58〜0.72）に「i×i=−1」 */
      text('1 × i = i （90° 回転）', W / 2, fy, {
        size: val, weight: 700,
        alpha: a * csCue(p, 0.44, 0.58), maxWidth: W * 0.94
      });
      text('i × i = −1 （90° → さらに 90° ＝ −1！）', W / 2, fy + val * 1.85, {
        size: val, weight: 700, color: C.verm,
        alpha: a * csCue(p, 0.58, 0.72), maxWidth: W * 0.94
      });
      return;
    }

    /* ---- cxs1-plane：縦軸が立ち上がり地図に広がる ---- */
    csHeading('数が「線」から「地図」へ広がった', a);
    var grow = csCue(p, 0.02, 0.4);
    var lim3 = csBotLimit() - val * 2.6;
    var bw3 = narrow ? W * 0.9 : W * 0.58;
    var bh3 = Math.max(H * 0.28, Math.min(H * 0.5, lim3 - H * 0.26));
    var P3 = csBox(-0.7, 3.9, -0.7, 2.9, W / 2 - bw3 / 2, H * 0.26, bw3, bh3);
    var gi;
    for (gi = 1; gi <= 3; gi++) {
      csSeg([[P3.X(gi), P3.Y(P3.ymin)], [P3.X(gi), P3.Y(P3.ymax)]],
        C.light, a * 0.28 * grow, 1, 1960 + gi);
    }
    for (gi = 1; gi <= 2; gi++) {
      csSeg([[P3.X(P3.xmin), P3.Y(gi)], [P3.X(P3.xmax), P3.Y(gi)]],
        C.light, a * 0.28 * grow, 1, 1970 + gi);
    }
    csAxes(P3, a, { seed: 1980 });
    csSeg([[P3.X(0), P3.Y(0)], [P3.X(0), P3.Y(P3.ymax * grow)]],
      C.ink, a * 0.85, Math.max(1.3, 1.6 * fx()), 1985);
    csTicks(P3, [
      { v: 0, label: '0' }, { v: 1, label: '1' }, { v: 2, label: '2' }, { v: 3, label: '3' }
    ], a * grow);
    text('1', P3.X(0) - as * 1.2, P3.Y(1), {
      size: as, color: C.light, alpha: a * grow, maxWidth: as * 1.4
    });
    text('2', P3.X(0) - as * 1.2, P3.Y(2), {
      size: as, color: C.light, alpha: a * grow, maxWidth: as * 1.4
    });
    var draw3 = csCue(p, 0.45, 0.8);
    var ex3 = P3.X(3 * draw3), ey3 = P3.Y(2 * draw3);
    if (draw3 > 0.02) {
      csSeg([[P3.X(0), P3.Y(0)], [ex3, ey3]], C.indigo, a,
        Math.max(1.9, 2.4 * fx()), 1990);
      csDot(ex3, ey3, Math.max(3, 3.6 * fx()), C.indigo, a);
    }
    if (draw3 > 0.92) {
      csSeg([[P3.X(3), P3.Y(0)], [P3.X(3), P3.Y(2)]], C.light, a * 0.8,
        1.1, 1991, [5, 4]);
      csSeg([[P3.X(0), P3.Y(2)], [P3.X(3), P3.Y(2)]], C.light, a * 0.8,
        1.1, 1992, [5, 4]);
      text('3 + 2i', P3.X(3) + as * 0.4, P3.Y(2) - as * 1.3, {
        size: val, weight: 700, color: C.indigo, align: 'left',
        alpha: a * csCue(p, 0.78, 0.92), maxWidth: P2Safe(P3)
      });
    }
    text('右に 3・上に 2 （3 + 2i）', W / 2, lim3 + val * 1.2, {
      size: val, weight: 700,
      alpha: a * csCue(p, 0.8, 0.95), maxWidth: W * 0.94
    });
  }
  function P2Safe(P) { return Math.max(60, P.xmax - 3) * P.s; }

  /* ================================================================== */
  /* Scene 2：かけ算 1 回で「伸び縮み」と「回転」をこなす                  */
  /* ================================================================== */
  function cs2Enter(step) {
    csEnter(2);
    cs2Reset();
    S.cxs2Step = step;
    S.cxs2P = 0;
    if (step === 1) S.cxsr = 60;
  }
  /* 実音声 p 優先（無ければ ms から推定） */
  function cs2Tick(step, ms, p) {
    S.cxs2Step = step;
    S.cxs2P = (p != null && isFinite(p)) ? clamp(p, 0, 1) : clamp(ms / (CS2_DUR[step] || 20000), 0, 1);
  }
  function cs2Rot(z, deg) {
    var r = deg * CS_DEG, c = Math.cos(r), s = Math.sin(r);
    return [z[0] * c - z[1] * s, z[0] * s + z[1] * c];
  }

  function csBadge(cx, cy, w, h, txt, color, a) {
    if (a <= 0.01) return;
    csFillRR(cx - w / 2, cy - h / 2, w, h, h * 0.32, C.paper, a, color);
    text(txt, cx, cy, {
      size: csVal(), weight: 700, color: color, alpha: a, maxWidth: w * 0.94
    });
  }

  function cs2Draw(a) {
    if (a <= 0.01) return;
    var narrow = csIsNarrow();
    var step = S.cxs2Step | 0, p = S.cxs2P || 0;
    var as = csAs(), val = csVal(), note = csNote();

    if (step === 0) {
      /* ---- cxs2-mul：2つのルールバッジ＋左右比較 ---- */
      csHeading('かけ算1回で、回転と伸び縮みを両方！', a);
      var bh = Math.max(34, val * 2.1);
      if (!narrow) {
        csBadge(W * 0.255, H * 0.185, W * 0.43, bh,
          '角度 ＝ 望む角度だけ回転', C.indigo, a * csCue(p, 0.02, 0.16));
        csBadge(W * 0.745, H * 0.185, W * 0.43, bh,
          '長さ ＝ 伸ばしたり縮めたり', C.verm, a * csCue(p, 0.1, 0.24));
      } else {
        var bhN = Math.min(bh, 30);
        var badgeCyN = Math.max(H * 0.085 + 34, H * 0.17);
        csBadge(W * 0.255, badgeCyN, W * 0.46, bhN,
          '角度 ＝ 望む角度だけ回転', C.indigo, a * csCue(p, 0.02, 0.16));
        csBadge(W * 0.745, badgeCyN, W * 0.46, bhN,
          '長さ ＝ 伸ばしたり縮めたり', C.verm, a * csCue(p, 0.1, 0.24));
      }
      /* 長さ1の例は p≈0.44〜0.70、長さ2の例・結論ラベルは p≈0.72〜0.92 */
      var degL = 30 * csCue(p, 0.44, 0.7);
      var degR = 30 * csCue(p, 0.72, 0.92);
      /* パネルも発話に合わせて段階出現させる（右パネルの先行を解消） */
      var panelCues = [csCue(p, 0.42, 0.56), csCue(p, 0.7, 0.82)];
      var bot = csBotLimit() - val * 1.7;
      var topY = narrow ? badgeCyN + Math.min(bh, 30) / 2 + 8 : H * 0.245;
      var boxes = [];
      if (!narrow) {
        boxes.push({ x: W * 0.04, y: topY, w: W * 0.43, h: Math.max(H * 0.3, bot - topY - val * 2) });
        boxes.push({ x: W * 0.53, y: topY, w: W * 0.43, h: Math.max(H * 0.3, bot - topY - val * 2) });
      } else {
        var hh = Math.max(30, bot - topY - val * 1.9);
        boxes.push({ x: W * 0.03, y: topY, w: W * 0.45, h: hh });
        boxes.push({ x: W * 0.52, y: topY, w: W * 0.45, h: hh });
      }
      var cfgs = [
        { len: 1, grayLen: 1, deg: degL, range: 2.4, color: C.indigo, lab: '長さ 1・角度 30°', sub: '大きさそのまま 30° 回転' },
        { len: 2, grayLen: 1, deg: degR, range: 2.4, color: C.verm, lab: '長さ 2・角度 30°', sub: '2倍に拡大しながら 30° 回転' }
      ];
      var bi;
      for (bi = 0; bi < 2; bi++) {
        var bx = boxes[bi], cf = cfgs[bi];
        var pa = a * panelCues[bi];
        var PP = csBox(-cf.range, cf.range, -cf.range, cf.range, bx.x, bx.y, bx.w, bx.h);
        csAxes(PP, pa, { seed: 2010 + bi * 7, xLabel: '', yLabel: '' });
        csShape(PP, CS_FLAG_PTS, cf.grayLen, 0, C.light, pa * 0.45, { seed: 2020 + bi });
        csShape(PP, CS_FLAG_PTS, cf.len, cf.deg, cf.color, pa, { seed: 2030 + bi });
        csArc(PP.X(0), PP.Y(0), PP.s * 0.62, 0, -cf.deg * CS_DEG,
          cf.color, pa * 0.85, Math.max(1.3, 1.6 * fx()));
        var ly = bx.y + bx.h + val * 1.15;
        text(cf.lab, bx.x + bx.w / 2, ly, {
          size: val, weight: 700, color: cf.color, alpha: pa, maxWidth: bx.w * 0.96
        });
        if (!narrow) {
          text(cf.sub, bx.x + bx.w / 2, ly + val * 1.55, {
            size: note, alpha: pa * 0.95, maxWidth: bx.w * 0.96
          });
        }
      }
      return;
    }

    /* ---- cxs2-play（体験①）：回転角スライダー ---- */
    csHeading('体験① 回転角を動かして回してみよう', a);
    var theta = ((Math.round(S.cxsr || 0) % 360) + 360) % 360;
    var bot2 = csBotLimit();
    var planeBox, panelBox;
    if (!narrow) {
      planeBox = { x: W * 0.04, y: H * 0.24, w: W * 0.5, h: Math.max(H * 0.34, bot2 - H * 0.24) };
      panelBox = { x: W * 0.59, y: H * 0.27, w: W * 0.37 };
    } else {
      var ph = Math.max(H * 0.3, Math.min(H * 0.4, bot2 - H * 0.22 - val * 6.6));
      planeBox = { x: W * 0.05, y: H * 0.22, w: W * 0.9, h: ph };
      panelBox = { x: W * 0.05, y: H * 0.22 + ph + val * 1.2, w: W * 0.9 };
    }
    var PP2 = csBox(-1.65, 1.65, -1.65, 1.65,
      planeBox.x, planeBox.y, planeBox.w, planeBox.h);
    csAxes(PP2, a, { seed: 2040 });
    csTicks(PP2, [{ v: -1, label: '−1' }, { v: 1, label: '+1' }], a);
    /* いま掛けている複素数：単位円上の点＋細い矢印 */
    csCircleStroke(PP2.X(0), PP2.Y(0), PP2.s, C.light, a * 0.55, Math.max(1.1, 1.3 * fx()));
    var ux2 = PP2.X(Math.cos(theta * CS_DEG)), uy2 = PP2.Y(Math.sin(theta * CS_DEG));
    lineWithArrow(PP2.X(0), PP2.Y(0), ux2, uy2, C.verm,
      Math.max(1.1, 1.35 * fx()), a * 0.95);
    csDot(ux2, uy2, Math.max(2.4, 3 * fx()), C.verm, a);
    csShape(PP2, CS_FLAG_PTS, 1, 0, C.light, a * 0.55, { dash: [6, 4], seed: 2041 });
    csShape(PP2, CS_FLAG_PTS, 1, theta, C.indigo, a, { seed: 2042 });
    csArc(PP2.X(0), PP2.Y(0), PP2.s * 0.6, 0, -theta * CS_DEG,
      C.verm, a * 0.9, Math.max(1.3, 1.6 * fx()));
    var onI = Math.abs(theta - 90) <= 4, onM = Math.abs(theta - 180) <= 4;
    var px = panelBox.x, pw = panelBox.w;
    if (!narrow) {
      text('掛ける複素数', px + pw / 2, panelBox.y, {
        size: note, weight: 700, alpha: a, maxWidth: pw * 0.95
      });
      text('長さ 1.0', px + pw / 2, panelBox.y + val * 1.9, {
        size: val, weight: 700, alpha: a, maxWidth: pw * 0.95
      });
      text('角度 ' + theta + '°', px + pw / 2, panelBox.y + val * 3.7, {
        size: val * 1.25, weight: 700, color: C.indigo, alpha: a, maxWidth: pw * 0.95
      });
      text(csMulText(theta), px + pw / 2, panelBox.y + val * 5.4, {
        size: val, weight: 700, color: C.verm, alpha: a, maxWidth: pw * 0.98
      });
      var bw3b = Math.min(pw * 0.72, W * 0.3), bh3b = val * 2.3;
      var by1 = panelBox.y + val * 7.3, by2 = by1 + bh3b + val * 1.1;
      csFillRR(px + pw / 2 - bw3b / 2, by1 - bh3b / 2, bw3b, bh3b, bh3b * 0.3,
        onI ? C.verm : null, a, onI ? null : C.indigo);
      text('× i （90°）', px + pw / 2, by1, {
        size: val, weight: 700, color: onI ? '#FBF9F2' : C.indigo,
        alpha: a, maxWidth: bw3b * 0.92
      });
      csFillRR(px + pw / 2 - bw3b / 2, by2 - bh3b / 2, bw3b, bh3b, bh3b * 0.3,
        onM ? C.verm : null, a, onM ? null : C.indigo);
      text('× (−1) （180°）', px + pw / 2, by2, {
        size: val, weight: 700, color: onM ? '#FBF9F2' : C.indigo,
        alpha: a, maxWidth: bw3b * 0.92
      });
    } else {
      text('長さ 1.0 ／ 角度 ' + theta + '°', W / 2, panelBox.y + val * 0.6, {
        size: val, weight: 700, color: C.indigo, alpha: a, maxWidth: W * 0.94
      });
      text(csMulText(theta), W / 2, panelBox.y + val * 2.1, {
        size: val, weight: 700, color: C.verm, alpha: a, maxWidth: W * 0.94
      });
      var bw4 = W * 0.42, bh4 = val * 2.2;
      var by3 = panelBox.y + val * 4.0;
      csFillRR(W * 0.27 - bw4 / 2, by3 - bh4 / 2, bw4, bh4, bh4 * 0.3,
        onI ? C.verm : null, a, onI ? null : C.indigo);
      text('× i （90°）', W * 0.27, by3, {
        size: val, weight: 700, color: onI ? '#FBF9F2' : C.indigo,
        alpha: a, maxWidth: bw4 * 0.92
      });
      csFillRR(W * 0.73 - bw4 / 2, by3 - bh4 / 2, bw4, bh4, bh4 * 0.3,
        onM ? C.verm : null, a, onM ? null : C.indigo);
      text('× (−1) （180°）', W * 0.73, by3, {
        size: val, weight: 700, color: onM ? '#FBF9F2' : C.indigo,
        alpha: a, maxWidth: bw4 * 0.92
      });
    }
  }

  /* ================================================================== */
  /* Scene 3：電気や電波の「波」を、回る矢印に言い換える                    */
  /* ================================================================== */
  function cs3Enter(step) {
    csEnter(3);
    cs3Reset();
    S.cxs3Step = step;
    S.cxs3P = 0;
  }
  /* 実音声 p 優先（無ければ ms から推定） */
  function cs3Tick(step, ms, p) {
    S.cxs3Step = step;
    S.cxs3P = (p != null && isFinite(p)) ? clamp(p, 0, 1) : clamp(ms / (CS3_DUR[step] || 20000), 0, 1);
  }
  /* 回る矢印＋波グラフの共通ジオメトリ */
  function cs3Geo2() {
    var narrow = csIsNarrow();
    var bot = csBotLimit();
    if (narrow) {
      var r = Math.min(W * 0.21, H * 0.115);
      return {
        narrow: true, cx: W * 0.30, cy: H * 0.40, r: r,
        gx: W * 0.56, gw: W * 0.40, midY: H * 0.40, amp: r,
        bot: bot
      };
    }
    var r2 = Math.min(W * 0.165, H * 0.19);
    return {
      narrow: false, cx: W * 0.255, cy: H * 0.50, r: r2,
      gx: W * 0.50, gw: Math.min(W * 0.44, csRight() - W * 0.50),
      midY: H * 0.50, amp: r2, bot: bot
    };
  }
  function cs3WavePts(g, theta, totalRot, shiftRad, ampScale) {
    var pts = [], i, N = 90;
    for (i = 0; i <= N; i++) {
      var s = theta * i / N;
      var gx = g.gx + (s / (totalRot * CS_TAU)) * g.gw;
      var gy = g.midY - Math.sin(s + shiftRad) * g.amp * (ampScale == null ? 1 : ampScale);
      pts.push([gx, gy]);
    }
    return pts;
  }

  function cs3Draw(a) {
    if (a <= 0.01) return;
    var narrow = csIsNarrow();
    var step = S.cxs3Step | 0, p = S.cxs3P || 0;
    var as = csAs(), val = csVal(), note = csNote();
    var g = cs3Geo2();
    var totalRot = 2;
    var theta = p * CS_TAU * totalRot;

    if (step === 0) {
      /* ---- cxs3-wave ---- */
      csHeading('波は、回る矢印を横から見た影', a);
    } else {
      csHeading('タイミングのズレは「角度の差」', a);
    }

    /* 左：複素平面の円 */
    csSeg([[g.cx - g.r * 1.28, g.cy], [g.cx + g.r * 1.28, g.cy]],
      C.light, a * 0.8, 1.1, 2050);
    csSeg([[g.cx, g.cy - g.r * 1.28], [g.cx, g.cy + g.r * 1.28]],
      C.light, a * 0.8, 1.1, 2051);
    csCircleStroke(g.cx, g.cy, g.r, C.indigo, a * 0.75, Math.max(1.3, 1.6 * fx()));
    text('実', g.cx + g.r * 1.28, g.cy + as * 1.5, {
      size: as, color: C.light, alpha: a, align: 'right', maxWidth: as * 2
    });
    text('虚', g.cx + as * 0.8, g.cy - g.r * 1.28, {
      size: as, color: C.light, alpha: a, align: 'left', maxWidth: as * 2
    });

    /* 右：波グラフの枠 */
    var gy0 = g.midY - g.amp - as * 2.2 + (narrow ? 12 : 0), gy1 = g.midY + g.amp + as * 2.2;
    csRectStroke(g.gx, gy0, g.gw, gy1 - gy0, C.ink, a * 0.55, 2052);
    csSeg([[g.gx, g.midY], [g.gx + g.gw, g.midY]], C.light, a * 0.85, 1.1, 2053, [6, 4]);
    text('時間', g.gx + g.gw - as * 0.4, gy1 + as * 1.15, {
      size: as, color: C.light, alpha: a, align: 'right', maxWidth: g.gw * 0.4
    });

    if (step === 0) {
      /* 薄い全波ゴースト */
      var ghost = [];
      var gi2;
      for (gi2 = 0; gi2 <= 90; gi2++) {
        var gs2 = CS_TAU * totalRot * gi2 / 90;
        ghost.push([g.gx + g.gw * gi2 / 90, g.midY - Math.sin(gs2) * g.amp]);
      }
      csSeg(ghost, C.indigo, a * 0.22, Math.max(1.2, 1.5 * fx()), 2054);
      /* 回る矢印と波の軌跡 */
      var tip = [g.cx + Math.cos(theta) * g.r, g.cy - Math.sin(theta) * g.r];
      lineWithArrow(g.cx, g.cy, tip[0], tip[1], C.indigo,
        Math.max(1.9, 2.4 * fx()), a);
      csDot(g.cx, g.cy, Math.max(2.2, 2.8 * fx()), C.ink, a);
      csDot(tip[0], tip[1], Math.max(2.8, 3.4 * fx()), C.verm, a);
      var trail = cs3WavePts(g, theta, totalRot, 0, 1);
      csSeg(trail, C.verm, a, Math.max(1.9, 2.4 * fx()), 2055);
      var head = trail[trail.length - 1];
      if (p > 0.02) {
        csSeg([[tip[0], tip[1]], [head[0], head[1]]], C.verm, a * 0.85,
          Math.max(1.2, 1.5 * fx()), 2056, [6, 4]);
        csDot(head[0], head[1], Math.max(3, 3.6 * fx()), C.verm, a);
      }
      text('矢印を横から見た影 ＝ 波', W / 2,
        Math.min(g.bot - val * 0.4, (narrow ? gy1 + as * 3.2 : gy1 + as * 3.4)), {
          size: val, weight: 700,
          alpha: a * csCue(p, 0.55, 0.8), maxWidth: W * 0.94
        });
      text('ぐるぐる回る矢印', g.cx,
        g.cy + g.r * 1.28 + as * 1.6, {
          size: note, color: C.indigo, alpha: a,
          maxWidth: Math.max(80, g.r * 2.1)
        });
      return;
    }

    /* ---- cxs3-shift：2本の矢印と2本の波 ---- */
    var lag = 60 * CS_DEG;
    var focusA = 0.25 + 0.75 * csCue(p, 0.3, 0.6);
    var tipB = [g.cx + Math.cos(theta) * g.r, g.cy - Math.sin(theta) * g.r];
    var tipR = [g.cx + Math.cos(theta - lag) * g.r, g.cy - Math.sin(theta - lag) * g.r];
    lineWithArrow(g.cx, g.cy, tipB[0], tipB[1], C.indigo,
      Math.max(1.9, 2.4 * fx()), a);
    lineWithArrow(g.cx, g.cy, tipR[0], tipR[1], C.verm,
      Math.max(1.9, 2.4 * fx()), a * (0.35 + 0.65 * focusA));
    csDot(g.cx, g.cy, Math.max(2.2, 2.8 * fx()), C.ink, a);
    csArc(g.cx, g.cy, g.r * 0.55, -(theta - lag), -theta,
      C.verm, a * focusA, Math.max(1.4, 1.8 * fx()));
    text('間は 60° のまま回る', g.cx,
      g.cy + g.r * 1.28 + as * 1.6, {
      size: note, weight: 700, color: C.verm,
      alpha: a * csCue(p, 0.4, 0.6), maxWidth: Math.max(90, g.r * 2.3)
    });
    var trailB = cs3WavePts(g, theta, totalRot, 0, 1);
    var trailR = cs3WavePts(g, theta, totalRot, -lag, 1);
    csSeg(trailR, C.verm, a * (0.35 + 0.65 * focusA),
      Math.max(1.8, 2.2 * fx()), 2060);
    csSeg(trailB, C.indigo, a, Math.max(1.8, 2.2 * fx()), 2061);
    /* 凡例（グラフ上部の行間へ分離） */
    var ly1 = gy0 - as * (narrow ? 0.9 : 1.5);
    csDot(g.gx + as * 0.7, ly1, Math.max(2.4, 3 * fx()), C.indigo, a);
    text('青の波', g.gx + as * 1.8, ly1, {
      size: as, weight: 700, color: C.indigo, align: 'left', alpha: a,
      maxWidth: g.gw * 0.45
    });
    csDot(g.gx + g.gw * 0.5, ly1, Math.max(2.4, 3 * fx()), C.verm, a * focusA);
    text('赤の波', g.gx + g.gw * 0.5 + as * 1.1, ly1, {
      size: as, weight: 700, color: C.verm, align: 'left',
      alpha: a * focusA, maxWidth: g.gw * 0.45
    });
    /* 「波のままでは計算が大変」の発話（p≈0.21〜0.38）に合わせる。結論側は維持 */
    var capA = csCue(p, 0.21, 0.38), capB = csCue(p, 0.62, 0.85);
    if (capA > 0.02 && capB < 0.5) {
      text('波のまま計算するのは大変…', W / 2, gy1 + as * 3.4, {
        size: val, color: C.light, alpha: a * capA * (1 - capB),
        maxWidth: W * 0.94
      });
    }
    if (capB > 0.02) {
      text('タイミングのズレ ＝ 矢印の角度の差！', W / 2, gy1 + as * 3.4, {
        size: val, weight: 700, color: C.verm,
        alpha: a * capB, maxWidth: W * 0.94
      });
    }
  }

  /* ================================================================== */
  /* Scene 4：ドローンが風で落ちない理由——「半径 1 の円」                  */
  /* ================================================================== */
  function cs4Enter(step) {
    csEnter(4);
    cs4Reset();
    S.cxs4Step = step;
    S.cxs4P = 0;
    if (step === 2) S.cxsl = 1.12;
  }
  /* 実音声 p 優先（無ければ ms から推定） */
  function cs4Tick(step, ms, p) {
    S.cxs4Step = step;
    S.cxs4P = (p != null && isFinite(p)) ? clamp(p, 0, 1) : clamp(ms / (CS4_DUR[step] || 20000), 0, 1);
  }
  /* 渦巻き点列（n 回掛け） */
  function csSpiralPts(rVal, degStep, nMax, maxR) {
    var pts = [], n;
    for (n = 0; n <= nMax; n++) {
      var rad = Math.pow(rVal, n);
      if (maxR != null && rad > maxR) break;
      var ang = n * degStep * CS_DEG;
      pts.push([rad * Math.cos(ang), rad * Math.sin(ang)]);
    }
    return pts;
  }
  /* 揺れ波形（横から見た様子）を box 内に描く */
  function csShakeWave(box, rVal, degStep, color, a, seed, nMax) {
    var midY = box.y + box.h / 2;
    var maxAbs = 1, n, t;
    for (n = 0; n <= (nMax || 10); n++) {
      maxAbs = Math.max(maxAbs, Math.abs(Math.pow(rVal, n) * Math.cos(n * degStep * CS_DEG)));
    }
    var amp = box.h * 0.38 / maxAbs;
    var pts = [];
    for (t = 0; t <= (nMax || 10) + 0.001; t += 0.1) {
      var v = Math.pow(rVal, t) * Math.cos(t * degStep * CS_DEG);
      pts.push([box.x + (t / (nMax || 10)) * box.w, midY - v * amp]);
    }
    csSeg([[box.x, midY], [box.x + box.w, midY]], C.light, a * 0.8, 1.1, seed);
    csSeg(pts, color, a, Math.max(1.7, 2.1 * fx()), seed + 1);
    return pts;
  }

  function cs4Draw(a) {
    if (a <= 0.01) return;
    var narrow = csIsNarrow();
    var step = S.cxs4Step | 0, p = S.cxs4P || 0;
    var as = csAs(), val = csVal(), note = csNote();

    if (step === 0) {
      /* ---- cxs4-repeat ---- */
      csHeading('揺れの未来は、かけ算のくり返しで見える', a);
      var theta = p * CS_TAU * 1.5;
      var droneX = narrow ? W * 0.34 : W * 0.20;
      var droneY = H * (narrow ? 0.36 : 0.42);
      var ds = Math.min(W * 0.055, H * 0.05);
      /* 風の線 */
      var wi;
      for (wi = 0; wi < 3; wi++) {
        var wy = droneY - ds * (1.4 - wi * 0.9);
        var wpts = [], wx;
        for (wx = 0; wx <= 10; wx++) {
          wpts.push([W * (narrow ? 0.04 : 0.05) + wx * W * (narrow ? 0.022 : 0.012),
            wy + Math.sin(wx * 1.4 + wi) * 3]);
        }
        csSeg(wpts, C.light, a * 0.85, Math.max(1.2, 1.5 * fx()), 2070 + wi);
      }
      csDrone(droneX, droneY, ds, C.indigo, a, Math.sin(theta) * 0.18);
      /* 右：回る矢印イメージ */
      var px2 = narrow ? W * 0.74 : W * 0.66;
      var py2 = droneY;
      var pr = Math.min(W * (narrow ? 0.13 : 0.09), H * 0.11);
      csCircleStroke(px2, py2, pr, C.indigo, a * 0.7, Math.max(1.3, 1.6 * fx()));
      csSeg([[px2 - pr * 1.25, py2], [px2 + pr * 1.25, py2]], C.light, a * 0.8, 1.1, 2075);
      csSeg([[px2, py2 - pr * 1.25], [px2, py2 + pr * 1.25]], C.light, a * 0.8, 1.1, 2076);
      var atx = px2 + Math.cos(theta) * pr, aty = py2 - Math.sin(theta) * pr;
      lineWithArrow(px2, py2, atx, aty, C.verm, Math.max(1.9, 2.4 * fx()), a);
      csDot(atx, aty, Math.max(2.6, 3.2 * fx()), C.verm, a);
      /* 下段カードの「× 同じ複素数」と重ならないよう、円の上側へ置く */
      var midY2 = py2 - pr * 1.25 - as * 1.0;
      text('1歩ごとに回る矢印', px2, midY2, {
        size: note, color: C.indigo, alpha: a, maxWidth: Math.max(160, pr * 2.6)
      });
      /* 下段：流れカード */
      var cardY = narrow ? H * 0.72 : H * 0.64;
      var cardH = Math.max(44, val * 2.6);
      var names = ['今の揺れ', '1秒後', '2秒後', '3秒後'];
      var cw = narrow ? W * 0.205 : W * 0.19;
      var totalW = cw * 4 + W * 0.055 * 3;
      var cx0 = W / 2 - totalW / 2;
      /* 未来カードは発話に合わせて段階出現（1秒後 p≈0.66／2秒後 p≈0.76／3秒後 p≈0.86） */
      var cardCues = [1, csCue(p, 0.66, 0.73), csCue(p, 0.76, 0.83), csCue(p, 0.86, 0.93)];
      var hi = (p >= 0.86) ? 3 : (p >= 0.76 ? 2 : (p >= 0.66 ? 1 : 0));
      var ci;
      for (ci = 0; ci < 4; ci++) {
        var ccx = cx0 + ci * (cw + W * 0.055);
        var cardA = a * cardCues[ci];
        var on = (ci === hi) && (cardCues[ci] > 0.02);
        csFillRR(ccx, cardY, cw, cardH, 8, on ? C.indigo : C.paper, cardA,
          on ? null : C.indigo);
        text(names[ci], ccx + cw / 2, cardY + cardH / 2, {
          size: note, weight: 700, color: on ? '#FBF9F2' : C.ink,
          alpha: cardA, maxWidth: cw * 0.92
        });
        if (ci < 3) {
          /* 矢印と「×複素数」ラベルは次のカード出現に合わせる */
          var arrowA = a * cardCues[ci + 1];
          var ax0 = ccx + cw + 2, ax1 = ccx + cw + W * 0.055 - 2;
          var ay2 = cardY + cardH / 2;
          lineWithArrow(ax0, ay2, ax1, ay2, C.verm,
            Math.max(1.5, 1.9 * fx()), arrowA);
          text(narrow ? '× 複素数' : (ci === 0 ? '× 機体の複素数' : '× 同じ複素数'),
            (ax0 + ax1) / 2, cardY - (narrow ? as * 1.5 : as * 1.8), {
              size: as, weight: 700, color: C.verm, alpha: arrowA,
              maxWidth: Math.max(64, W * 0.16)
            });
        }
      }
      return;
    }

    if (step === 1) {
      /* ---- cxs4-circle：半径1の円と左右ミニ比較 ---- */
      csHeading('運命の分かれ道は「長さ ＝ 1」の円', a);
      var bot = csBotLimit();
      var centerBox, leftBox, rightBox;
      if (!narrow) {
        centerBox = { x: W * 0.375, y: H * 0.27, w: W * 0.25, h: Math.max(H * 0.36, bot - H * 0.30) };
        leftBox = { x: W * 0.035, y: H * 0.29, w: W * 0.27, h: Math.max(H * 0.34, bot - H * 0.32) };
        rightBox = { x: csRight() - W * 0.27, y: H * 0.29, w: W * 0.27, h: Math.max(H * 0.34, bot - H * 0.32) };
      } else {
        var colTop = Math.max(H * 0.085 + 34, H * 0.17);
        var colY = colTop + as * 1.6;
        var colWm = W * 0.29;
        var colH = Math.max(60, bot - 6 - colY);
        leftBox = { x: W * 0.02, y: colY, w: colWm, h: colH };
        centerBox = { x: W * 0.355, y: colY, w: W * 0.29, h: Math.min(colH - val * 3.2, W * 0.29) };
        rightBox = { x: W * 0.69, y: colY, w: colWm, h: colH };
      }
      /* 中央：安全円 */
      var PC = csBox(-1.7, 1.7, -1.7, 1.7, centerBox.x, centerBox.y, centerBox.w, centerBox.h);
      ctx.save();
      ctx.globalAlpha = a * 0.10; ctx.fillStyle = C.verm;
      ctx.fillRect(PC.X(PC.xmin), PC.Y(PC.ymax), PC.X(PC.xmax) - PC.X(PC.xmin), PC.Y(PC.ymin) - PC.Y(PC.ymax));
      ctx.restore();
      ctx.save();
      ctx.globalAlpha = a * 0.16; ctx.fillStyle = CS_GREEN;
      ctx.beginPath(); ctx.arc(PC.X(0), PC.Y(0), PC.s, 0, CS_TAU); ctx.fill();
      ctx.restore();
      /* p段階演出：導入（p<0.26）は安全円と軸・基本枠のみ。
         安全S3（p≈0.26〜0.55）で内側の渦巻き、危険S4（p≈0.55〜0.80）で外側の渦巻き、
         結論S5（p≈0.80〜0.95）で安全円ハイライト＋結論文を出す */
      var safeP = csCue(p, 0.26, 0.55), dangerP = csCue(p, 0.55, 0.8);
      var conclP = csCue(p, 0.8, 0.95);
      var miniCues = [csCue(p, 0.32, 0.48), csCue(p, 0.6, 0.76)];
      csAxes(PC, a, { seed: 2080, xLabel: '', yLabel: '' });
      csCircleStroke(PC.X(0), PC.Y(0), PC.s, CS_GREEN, a,
        Math.max(2, 2.6 * fx()) * (1 + conclP * 0.7));
      if (conclP > 0.01) {
        csCircleStroke(PC.X(0), PC.Y(0), PC.s * 1.05, CS_GREEN, a * conclP * 0.85,
          Math.max(1.5, 1.8 * fx()));
      }
      /* 内側渦巻き（収束）は安全の発話に合わせて順に描く */
      var safePtsAll = csSpiralPts(0.8, 45, 7).map(function (z) { return [PC.X(z[0]), PC.Y(z[1])]; });
      if (safeP > 0.01) {
        var safeN = Math.min(safePtsAll.length, Math.max(2, Math.round(1 + safeP * (safePtsAll.length - 1))));
        csSeg(safePtsAll.slice(0, safeN), CS_GREEN, a * 0.9, Math.max(1.5, 1.9 * fx()), 2081);
      }
      /* 外側渦巻き（発散）は危険の発話に合わせて順に描く */
      var dangerPtsAll = csSpiralPts(1.2, 45, 4, 1.62).map(function (z) { return [PC.X(z[0]), PC.Y(z[1])]; });
      if (dangerP > 0.01) {
        var dangerN = Math.min(dangerPtsAll.length, Math.max(2, Math.round(1 + dangerP * (dangerPtsAll.length - 1))));
        csSeg(dangerPtsAll.slice(0, dangerN), C.verm, a * 0.9, Math.max(1.5, 1.9 * fx()), 2082);
      }
      if (!narrow) {
        /* 注記欄を広げ、軸サイズのまま横圧縮せずに収める */
        text('安全ゾーン：揺れが縮む', PC.X(0), PC.Y(0.52), {
          size: as, weight: 700, color: CS_GREEN, alpha: a * safeP,
          maxWidth: PC.s * 2.6
        });
        text('危険ゾーン：揺れが暴走！', PC.X(PC.xmax) - as * 0.4, PC.Y(PC.ymax) + as * 1.2, {
          size: as, weight: 700, color: C.verm, align: 'right', alpha: a * dangerP,
          maxWidth: PC.s * 2.6
        });
        text('長さ ＝ 1 の円', PC.X(0), PC.Y(-1) + as * 1.8, {
          size: val, weight: 700, color: CS_GREEN, alpha: a,
          maxWidth: PC.s * 2.4
        });
      } else {
        /* 狭幅：ラベルは円の外（上と下）へ分離 */
        text('長さ ＝ 1 の円', centerBox.x + centerBox.w / 2, centerBox.y - as * 0.9, {
          size: val, weight: 700, color: CS_GREEN, alpha: a,
          maxWidth: centerBox.w * 0.98
        });
        text('安全ゾーン：縮む', centerBox.x + centerBox.w / 2,
          centerBox.y + centerBox.h + as * 1.7, {
            size: as, weight: 700, color: CS_GREEN, alpha: a * safeP,
            maxWidth: centerBox.w * 0.98
          });
        text('危険ゾーン：暴走！', centerBox.x + centerBox.w / 2,
          centerBox.y + centerBox.h + as * 1.7 + val * 1.5, {
            size: as, weight: 700, color: C.verm, alpha: a * dangerP,
            maxWidth: centerBox.w * 0.98
          });
      }
      /* 左右ミニ比較 */
      var minis = [
        { box: leftBox, r: 0.8, range: 1.5, color: CS_GREEN, lab: '長さ 0.8', cap: '揺れはピタッと止まる' },
        { box: rightBox, r: 1.2, range: 3.9, color: C.verm, lab: '長さ 1.2', cap: '揺れが暴走！' }
      ];
      var mi;
      for (mi = 0; mi < 2; mi++) {
        var mb = minis[mi].box, mm = minis[mi];
        /* 左ミニ比較は安全S3、右ミニ比較は危険S4に合わせて出現させる */
        var miniA = a * miniCues[mi];
        /* 虚軸ラベル「虚」と重ならないよう、長さラベルをミニ図の上へ分離する */
        text(mm.lab, mb.x + mb.w / 2, mb.y - as * 2.2, {
          size: val, weight: 700, color: mm.color, alpha: miniA, maxWidth: mb.w * 0.95
        });
        var spH = mb.h * (narrow ? 0.52 : 0.58);
        var PM = csBox(-mm.range, mm.range, -mm.range, mm.range, mb.x, mb.y, mb.w, spH);
        csAxes(PM, miniA, { seed: 2090 + mi * 5, xLabel: '', yLabel: '' });
        var nMax = mm.r < 1 ? 10 : 7;
        var sptsAll = csSpiralPts(mm.r, 45, nMax).map(function (z) {
          return [PM.X(z[0]), PM.Y(z[1])];
        });
        /* ミニ渦巻きも出現に合わせて順に描く */
        var spts = [];
        if (miniCues[mi] > 0.01) {
          var sn = Math.min(sptsAll.length, Math.max(2, Math.round(1 + miniCues[mi] * (sptsAll.length - 1))));
          spts = sptsAll.slice(0, sn);
        }
        csSeg(spts, mm.color, miniA, Math.max(1.6, 2 * fx()), 2095 + mi);
        var pi2;
        for (pi2 = 0; pi2 < spts.length; pi2++) {
          csDot(spts[pi2][0], spts[pi2][1], Math.max(1.8, 2.3 * fx()), mm.color, miniA);
        }
        var wbox = { x: mb.x + mb.w * 0.04, y: mb.y + spH + as * 1.2,
          w: mb.w * 0.92, h: Math.max(26, mb.h * (narrow ? 0.22 : 0.26)) };
        csShakeWave(wbox, mm.r, 45, mm.color, miniA, 2100 + mi * 10, nMax);
        text(mm.cap, mb.x + mb.w / 2, wbox.y + wbox.h + as * 1.5, {
          size: as, weight: 700, color: mm.color, alpha: miniA, maxWidth: mb.w * 0.96
        });
      }
      /* 結論S5：安全円ハイライトに合わせて結論キャプションを出す */
      if (conclP > 0.01) {
        text('必ず円の内側に設計する', centerBox.x + centerBox.w / 2,
          centerBox.y - as * 1.3, {
            size: val, weight: 700, color: CS_GREEN, alpha: a * conclP,
            maxWidth: narrow ? Math.max(centerBox.w * 1.8, 190) : centerBox.w * 1.5
          });
      }
      return;
    }

    /* ---- cxs4-play（体験②）：長さスライダー ---- */
    csHeading('体験② ドローンの揺れを止めよう', a);
    var rLen = clamp(S.cxsl == null ? 1.12 : S.cxsl, 0.7, 1.2);
    var bot3 = csBotLimit();
    var planeB, waveB;
    if (!narrow) {
      planeB = { x: W * 0.035, y: H * 0.25, w: W * 0.44, h: Math.max(H * 0.36, bot3 - H * 0.25 - val * 3.4) };
      waveB = { x: W * 0.52, y: H * 0.33, w: Math.min(W * 0.44, csRight() - W * 0.52), h: Math.max(H * 0.3, bot3 - H * 0.40) };
    } else {
      var top6 = Math.max(H * 0.085 + 34, H * 0.17);
      planeB = { x: W * 0.02, y: top6, w: W * 0.46, h: Math.max(40, bot3 - top6 - val * 3.4) };
      waveB = { x: W * 0.52, y: top6 + val * 2.4, w: W * 0.46,
        h: Math.max(30, bot3 - top6 - val * 2.4 - val * 2.2) };
    }
    var PP3 = csBox(-1.9, 1.9, -1.9, 1.9, planeB.x, planeB.y, planeB.w, planeB.h);
    csAxes(PP3, a, { seed: 2110 });
    csTicks(PP3, [{ v: -1, label: '−1' }, { v: 1, label: '+1' }], a);
    ctx.save();
    ctx.globalAlpha = a * 0.14; ctx.fillStyle = CS_GREEN;
    ctx.beginPath(); ctx.arc(PP3.X(0), PP3.Y(0), PP3.s, 0, CS_TAU); ctx.fill();
    ctx.restore();
    csCircleStroke(PP3.X(0), PP3.Y(0), PP3.s, CS_GREEN, a, Math.max(2, 2.6 * fx()));
    text('半径 1 の安全円', PP3.X(0), PP3.Y(1) - as * 1.5, {
      size: as, weight: 700, color: CS_GREEN, alpha: a, maxWidth: PP3.s * 2.4
    });
    var stateCol = rLen > 1 ? C.verm : (rLen < 0.98 ? CS_GREEN : C.indigo);
    var spts3 = csSpiralPts(rLen, 45, 10, 1.9).map(function (z) { return [PP3.X(z[0]), PP3.Y(z[1])]; });
    ctx.save();
    ctx.beginPath();
    ctx.rect(PP3.X(PP3.xmin), PP3.Y(PP3.ymax), PP3.X(PP3.xmax) - PP3.X(PP3.xmin), PP3.Y(PP3.ymin) - PP3.Y(PP3.ymax));
    ctx.clip();
    csSeg(spts3, stateCol, a, Math.max(1.7, 2.1 * fx()), 2111);
    ctx.restore();
    var ni3;
    for (ni3 = 0; ni3 < spts3.length; ni3++) {
      if (spts3[ni3][0] >= PP3.X(PP3.xmin) && spts3[ni3][0] <= PP3.X(PP3.xmax) &&
          spts3[ni3][1] >= PP3.Y(PP3.ymax) && spts3[ni3][1] <= PP3.Y(PP3.ymin)) {
        csDot(spts3[ni3][0], spts3[ni3][1], Math.max(2, 2.6 * fx()), stateCol, a);
      }
    }
    text('長さ r ＝ ' + rLen.toFixed(2) + ' ／ 角度 45°', planeB.x + planeB.w / 2,
      planeB.y + planeB.h + val * 1.2, {
        size: val, weight: 700, color: stateCol, alpha: a, maxWidth: planeB.w * 0.96
      });
    text('機体のクセ ＝ ' + csFmtComplex(rLen * Math.SQRT1_2, rLen * Math.SQRT1_2),
      planeB.x + planeB.w / 2, planeB.y + planeB.h + val * 2.9, {
        size: narrow ? note : val, weight: 700, color: stateCol, alpha: a,
        maxWidth: planeB.w * 0.96
      });
    /* 右：揺れグラフ＋ドローン */
    text(narrow ? 'ドローンの揺れ' : 'ドローンの揺れ（横から見た様子）',
      narrow ? waveB.x + 4 : waveB.x + waveB.w / 2, waveB.y - as * 2.6, {
        size: note, weight: 700, alpha: a, align: narrow ? 'left' : 'center',
        maxWidth: waveB.w * 0.96
      });
    csRectStroke(waveB.x, waveB.y, waveB.w, waveB.h, C.ink, a * 0.55, 2112);
    csShakeWave(waveB, rLen, 45, stateCol, a, 2113, 10);
    var statusTxt = rLen > 1.02 ? '暴走中！' : (rLen < 0.98 ? '安定！ピタッと止まった' : '揺れ続ける（長さ ＝ 1）');
    var drift = rLen > 1 ? Math.sin(p * CS_TAU * 3) * as * 0.45 : 0;
    var dSize = Math.min(W * 0.04, H * 0.045);
    var dX = waveB.x + waveB.w - dSize * 1.4 - (narrow ? 32 : 0) + drift;
    var dY = waveB.y - as * 3.4;
    csDrone(dX, dY, dSize, stateCol, a, rLen > 1 ? Math.sin(p * CS_TAU * 3) * 0.3 : 0);
    text(statusTxt, waveB.x + waveB.w / 2, waveB.y + waveB.h + val * 1.4, {
      size: val, weight: 700, color: stateCol, alpha: a, maxWidth: waveB.w * 0.98
    });
  }

  /* ================================================================== */
  /* Scene 5：回転と揺れを操る、実用的な数                                */
  /* ================================================================== */
  function cs5Enter(step) {
    csEnter(5);
    cs5Reset();
    S.cxs5Step = step;
    S.cxs5P = 0;
  }
  /* 実音声 p 優先（無ければ ms から推定） */
  function cs5Tick(step, ms, p) {
    S.cxs5Step = step;
    S.cxs5P = (p != null && isFinite(p)) ? clamp(p, 0, 1) : clamp(ms / (CS5_DUR[step] || 20000), 0, 1);
  }

  function cs5Draw(a) {
    if (a <= 0.01) return;
    var narrow = csIsNarrow();
    var p = S.cxs5P || 0;
    var as = csAs(), val = csVal(), note = csNote();
    csHeading('回転と揺れを操る、実用的な数', a);
    var icx = narrow ? W * 0.20 : W / 2;
    var icy = narrow ? H * 0.42 : H * 0.36;
    var ir = Math.min(W * (narrow ? 0.16 : 0.12), H * (narrow ? 0.26 : 0.14));
    var grow = csCue(p, 0.02, 0.25);
    if (grow > 0.01) {
      csSeg([[icx - ir * 1.3, icy], [icx + ir * 1.3, icy]], C.light, a * grow, 1.1, 2120);
      csSeg([[icx, icy - ir * 1.3], [icx, icy + ir * 1.3]], C.light, a * grow, 1.1, 2121);
      csCircleStroke(icx, icy, ir, C.indigo, a * grow, Math.max(1.6, 2 * fx()));
      var a35 = 35 * CS_DEG;
      var ax2 = icx + Math.cos(a35) * ir, ay2 = icy - Math.sin(a35) * ir;
      lineWithArrow(icx, icy, ax2, ay2, C.verm, Math.max(1.9, 2.4 * fx()), a * grow);
      csArc(icx, icy, ir * 0.5, 0, -a35, C.verm, a * grow, Math.max(1.3, 1.6 * fx()));
      csDot(icx, icy, Math.max(2.2, 2.8 * fx()), C.ink, a * grow);
    }
    text('伸び縮み（長さ）× 回転（角度）', icx, icy + ir * 1.3 + as * 1.7, {
      size: val, weight: 700,
      alpha: a * csCue(p, 0.12, 0.3),
      maxWidth: narrow ? Math.max(80, icx * 2 - 8) : W * 0.94
    });
    var cards = [
      { no: '①', title: '図形を回す', sub: 'かけ算1回でくるっと回転＋拡大' },
      { no: '②', title: '電気・電波の波のズレ', sub: 'タイミングのズレ＝角度の差' },
      { no: '③', title: 'ドローンの揺れを止める安全円', sub: '長さ1の円の内側に設計する' }
    ];
    var ci5;
    if (!narrow) {
      var cw5 = W * 0.29, ch5 = H * 0.19, cyw = H * 0.63;
      var centers = [W * 0.175, W * 0.5, W * 0.825];
      for (ci5 = 0; ci5 < 3; ci5++) {
        var ca = a * csCue(p, 0.3 + ci5 * 0.13, 0.48 + ci5 * 0.13);
        if (ca <= 0.01) continue;
        csSeg([[icx, icy + ir * 1.3 + as * 3.4], [centers[ci5], cyw]], C.indigo, ca * 0.65,
          Math.max(1.2, 1.5 * fx()), 2130 + ci5);
        var x5 = centers[ci5] - cw5 / 2;
        csFillRR(x5, cyw, cw5, ch5, 10, C.paper, ca, C.indigo);
        cs5CardGlyph(ci5, centers[ci5], cyw + ch5 * 0.30, Math.min(cw5 * 0.16, H * 0.05), ca);
        text(cards[ci5].no + ' ' + cards[ci5].title, centers[ci5], cyw + ch5 * 0.58, {
          size: val, weight: 700, alpha: ca, maxWidth: cw5 * 0.94
        });
        text(cards[ci5].sub, centers[ci5], cyw + ch5 * 0.83, {
          size: note, alpha: ca * 0.95, maxWidth: cw5 * 0.94
        });
      }
    } else {
      /* 狭幅：左に小さい円、右に縦3枚のコンパクトカード */
      var cardX6 = W * 0.44, cw6 = W * 0.53;
      var top6b = Math.max(H * 0.085 + 34, H * 0.17);
      var bot6 = csBotLimit();
      var gap6 = Math.min(10, H * 0.03);
      var ch6 = Math.max(26, (bot6 - top6b - gap6 * 2) / 3);
      var y6 = top6b;
      for (ci5 = 0; ci5 < 3; ci5++) {
        var ca2 = a * csCue(p, 0.3 + ci5 * 0.13, 0.48 + ci5 * 0.13);
        if (ca2 <= 0.01) continue;
        csSeg([[icx + ir * 1.05, icy], [cardX6, y6 + ch6 / 2]],
          C.indigo, ca2 * 0.65, Math.max(1.2, 1.5 * fx()), 2130 + ci5);
        csFillRR(cardX6, y6, cw6, ch6, 8, C.paper, ca2, C.indigo);
        cs5CardGlyph(ci5, cardX6 + Math.min(Math.max(22, ch6 * 0.5), cw6 * 0.18),
          y6 + ch6 / 2, Math.min(ch6 * 0.34, W * 0.06), ca2);
        var tx6 = cardX6 + Math.min(ch6 * 1.05, cw6 * 0.34);
        var tw6 = Math.max(60, cardX6 + cw6 - 6 - tx6);
        text(cards[ci5].no + ' ' + cards[ci5].title, tx6 + tw6 / 2,
          y6 + ch6 * 0.32, {
            size: note, weight: 700, alpha: ca2, maxWidth: tw6
          });
        text(cards[ci5].sub, tx6 + tw6 / 2, y6 + ch6 * 0.72, {
          size: note, alpha: ca2 * 0.95, maxWidth: tw6
        });
        y6 += ch6 + gap6;
      }
    }
  }
  function cs5CardGlyph(kind, cx, cy, s, a) {
    if (a <= 0.01) return;
    if (kind === 0) {
      csGameIcon(cx, cy, s, C.indigo, a);
    } else if (kind === 1) {
      var pts = [], i;
      for (i = 0; i <= 20; i++) {
        pts.push([cx - s + (2 * s) * i / 20, cy - Math.sin(i / 20 * CS_TAU) * s * 0.55]);
      }
      csSeg(pts, C.verm, a, Math.max(1.5, 1.9 * fx()), 2140);
    } else {
      csDrone(cx, cy, s * 0.62, C.indigo, a, 0);
    }
  }

  /* ================================================================== */
  /* スライダー連携（体験①②）                                            */
  /* ================================================================== */
  function cs2SetTheta(v) {
    var d = Math.round(v / 5) * 5;
    d = ((d % 360) + 360) % 360;
    S.cxsr = d;
    if (nValue) nValue.textContent = d + '°';
  }
  function cs4SetLen(v) {
    var d = clamp(Math.round(v / 0.02) * 0.02, 0.7, 1.2);
    S.cxsl = Math.round(d * 100) / 100;
    if (nValue) nValue.textContent = S.cxsl.toFixed(2);
  }

  function csPromptText() {
    var k = promptKind();
    if (k === 'cxs_r') {
      var th = ((Math.round(S.cxsr || 0) % 360) + 360) % 360;
      var c = Math.cos(th * CS_DEG), s = Math.sin(th * CS_DEG);
      return '回転角 ' + th + '° ／ w = ' + csFmt(c, 2) +
        (s >= 0 ? ' + ' : ' − ') + csFmt(Math.abs(s), 2) + 'i';
    }
    if (k === 'cxs_len') {
      var r = clamp(S.cxsl == null ? 1.12 : S.cxsl, 0.7, 1.2);
      var st = r > 1 ? '暴走中！' : (r < 0.98 ? '安定（安全な円の内側）' : '揺れ続ける');
      return '長さ r ＝ ' + r.toFixed(2) + ' ／ ' + st;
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

  /* ================================================================== */
  /* プロンプト（体験①②）                                                */
  /* ================================================================== */
  var CS_PROMPTS = {
    cxs_r: {
      title: '回転角を動かしてみよう',
      hint: 'スライダー（または ← → キー）で角度を変えると、図形が原点を中心に回ります。90°で「× i」、180°で「× (−1)」のバッジが光るのを確認しましょう。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: '回転角 θ',
        min: 0, max: 360, step: 5,
        get: function () { return S.cxsr; },
        set: function (v) { cs2SetTheta(v); },
        format: function (v) { return String(Math.round(v)); },
        valueText: function () { return csPromptText(); }
      },
      onShow: function () { if (nValue) nValue.textContent = String(Math.round(S.cxsr || 0)) + '°'; },
      readout: function () { csSyncReadout(); }
    },
    cxs_len: {
      title: '長さを動かしてドローンを安定させよう',
      hint: 'スライダーで長さを 1.00 より小さくすると、渦巻きが中心へ吸い込まれ、ドローンの揺れグラフもピタッと収まります。角度は 45° 固定です。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: '複素数の長さ r',
        min: 0.7, max: 1.2, step: 0.02,
        get: function () { return S.cxsl == null ? 1.12 : S.cxsl; },
        set: function (v) { cs4SetLen(v); },
        format: function (v) { return Number(v).toFixed(2); },
        valueText: function () { return csPromptText(); }
      },
      onShow: function () {
        if (nValue) nValue.textContent = (S.cxsl == null ? 1.12 : S.cxsl).toFixed(2);
      },
      readout: function () { csSyncReadout(); }
    }
  };

  /* ================================================================== */
  /* 12ステップ（16-複素数.md の確定台本）                                */
  /* ================================================================== */
  var STEPS_COMPLEX_STD = [
    {
      id: 'cxs1-hook', unit: 'complex_std', scene: 1, dur: 37980, voiceAt: 0.25,
      speech: '同じ数を二回かけると、答えはプラスになるのが算数の常識ですよね。二かける二は四。マイナス二かけるマイナス二も、やっぱりプラスの四です。ところが数学の世界には、「二回かけるとマイナス一になる数」が登場します。「そんな数、現実には存在しないじゃん！」と思いますよね。なのに実は、スマホの電波も、ゲームの回転も、ドローンが風で落ちずに飛ぶ仕組みも、ぜんぶこの不思議な数に支えられているんです。いったいどういうことなのか、その正体をほどいてみましょう。',
      enter: function () { cs1Enter(0); },
      tick: function (p, ms) { cs1Tick(0, ms, p); }
    },
    {
      id: 'cxs1-neg', unit: 'complex_std', scene: 1, dur: 32456, voiceAt: 0.25,
      speech: 'まずはふつうの数を、横に一本の線の上へ並べてみましょう。真ん中がゼロ、右がプラス、左がマイナスです。ここで、「一」に「マイナス一」を掛けると、答えは反対側の「マイナス一」。もう一度「マイナス一」を掛けると、元の「一」へ戻ります。これを動きとして見てみると、「マイナス一を掛ける」というのは、ゼロを中心にくるっと百八十度、ちょうど半回転させる操作になっているんです。',
      enter: function () { cs1Enter(1); },
      tick: function (p, ms) { cs1Tick(1, ms, p); }
    },
    {
      id: 'cxs1-rot90', unit: 'complex_std', scene: 1, dur: 41280, voiceAt: 0.25,
      speech: 'ここで発想をくるっと変えてみましょう。マイナス一をかけると百八十度回転でしたよね。では、かけると九十度だけ回転する数を考えてみるんです。右向きの「一」を九十度上へ回せば、線の外の上向きへ飛び出す。さらにもう一回九十度回せば、ぴったり左向きの「マイナス一」に着地します。つまり、九十度回転する数こそが、二回かけるとマイナス一になる数なんです。二回かけてマイナス一になる「虚数 i 」は、怪しいオバケの数ではなく、「九十度くるっと回す数」だったんです。',
      enter: function () { cs1Enter(2); },
      tick: function (p, ms) { cs1Tick(2, ms, p); }
    },
    {
      id: 'cxs1-plane', unit: 'complex_std', scene: 1, dur: 22890, voiceAt: 0.25,
      speech: '横の線だけだったふつうの数に、縦の方向、つまり「九十度回した方向」が加わったことで、数の世界は一本の線から「二次元の地図」へと一気に広がりました。たとえば「右に三、上に二」の場所を、まとめてたった一つの数として表す。これが「複素数」の正体です。',
      enter: function () { cs1Enter(3); },
      tick: function (p, ms) { cs1Tick(3, ms, p); }
    },
    {
      id: 'cxs2-mul', unit: 'complex_std', scene: 2, dur: 47670, voiceAt: 0.25,
      speech: '数を地図の上の「矢印」として見られるようになると、かけ算にとんでもない特技が生まれます。i は掛けたら九十度回転する数でしたね。このように、複素数を掛けると、矢印を望む角度だけ回転させたり、あるいは、伸ばしたり縮めたりすることもできるようになります。たとえば、「長さが一、角度が三十度」の複素数を、図形のすべての点に一回掛けるだけで、大きさは変えずに図形ぜんたいをぴったり三十度くるっと回せます。もし「長さ二、角度三十度」の複素数を掛ければ、二倍に拡大しながら三十度回す、という二つの操作もたった一回のかけ算で終わってしまうんです。',
      enter: function () { cs2Enter(0); },
      tick: function (p, ms) { cs2Tick(0, ms, p); }
    },
    {
      id: 'cxs2-play', unit: 'complex_std', scene: 2, dur: 14280, voiceAt: 0.25,
      interactive: true, interactiveKind: 'cxs_r',
      speech: '掛ける複素数の角度をスライダーで動かして、かけ算たった一回で図形が形を崩さずなめらかに回る様子と、九十度・百八十度でどう動くか確かめてみましょう。',
      enter: function () { cs2Enter(1); },
      tick: function (p, ms) { cs2Tick(1, ms, p); }
    },
    {
      id: 'cxs3-wave', unit: 'complex_std', scene: 3, dur: 24040, voiceAt: 0.25,
      speech: '回転がかけ算ひとつで表せるようになると、次にすごい威力を発揮するのが「電気や電波の波」の世界です。コンセントの電気や Wi-Fi の電波は、プラスとマイナスを行ったり来たりする波ですが、じつはこれ、地図の上をぐるぐる回る複素数の矢印を、横から見たときの影とまったく同じ動きなんです。',
      enter: function () { cs3Enter(0); },
      tick: function (p, ms) { cs3Tick(0, ms, p); }
    },
    {
      id: 'cxs3-shift', unit: 'complex_std', scene: 3, dur: 36540, voiceAt: 0.25,
      speech: '電気回路やスマホの通信では、何本もの波が少しずつタイミングをずらしながら重なり合います。波のグラフのまま「二つの波を合わせたらどうなるか」を計算しようとすると、山と谷の位置がずれていてとても面倒です。ところが、波を「回る矢印」、つまり複素数に言い換えてしまえば、タイミングのズレはただの「矢印どうしの角度の差」に変わります。だから電気やスマホの設計では、世界中のエンジニアが波を複素数に直して計算しているんです。',
      enter: function () { cs3Enter(1); },
      tick: function (p, ms) { cs3Tick(1, ms, p); }
    },
    {
      id: 'cxs4-repeat', unit: 'complex_std', scene: 4, dur: 42210, voiceAt: 0.25,
      speech: 'もう一つ、複素数が命を守るほど大活躍しているのが、飛行機やドローン、ロボットの「揺れを止める」設計です。風でドローンがゆらゆら揺れたとき、行ったり来たりする揺れは回る矢印で表せます。そして一秒たつごとに「矢印が少し回って、揺れの幅が何倍になるか」――これってまさに、さっき見た「回転と伸び縮み」そのものですよね。だから今の揺れに、機体のクセを表す「ある一つの複素数」を一回掛けると一秒後、もう一回掛けると二秒後、三秒後と、未来の揺れがぜんぶ計算できるんです。',
      enter: function () { cs4Enter(0); },
      tick: function (p, ms) { cs4Tick(0, ms, p); }
    },
    {
      id: 'cxs4-circle', unit: 'complex_std', scene: 4, dur: 56015, voiceAt: 0.25,
      speech: 'ここで、さっき見た複素数のかけ算の特技を思い出してみましょう。複素数を掛けると、「矢印がぐるっと回転しながら、長さのぶんだけ伸び縮みする」でしたよね。もし掛ける複素数の長さが「一より小さい」、たとえば〇・八なら、掛けるたびに〇・八、〇・六四、〇・五一と矢印は回りながらどんどん縮み、揺れはすぐピタッと止まります。逆に長さが「一より大きい」、たとえば一・二なら、掛けるたびに一・二、一・四四、一・七三と矢印が外へ広がり、揺れが暴走して墜落してしまうんです。だからエンジニアは、機体のクセを表す複素数が「必ず半径一の安全な円の内側におさまる」ように設計するんです。',
      enter: function () { cs4Enter(1); },
      tick: function (p, ms) { cs4Tick(1, ms, p); }
    },
    {
      id: 'cxs4-play', unit: 'complex_std', scene: 4, dur: 10640, voiceAt: 0.25,
      interactive: true, interactiveKind: 'cxs_len',
      speech: '掛ける複素数の「長さ」を動かして、半径一の円の内側と外側で、ドローンの揺れがどう劇的に変わるか確かめてみましょう。',
      enter: function () { cs4Enter(2); },
      tick: function (p, ms) { cs4Tick(2, ms, p); }
    },
    {
      id: 'cxs5-wrap', unit: 'complex_std', scene: 5, dur: 33060, voiceAt: 0.25,
      speech: '「二乗するとマイナス一になる、現実には存在しない数」と聞くと、どこか怪しく感じてしまう虚数と複素数。でもその正体は、数の世界を線から地図へ広げ、「伸び縮み」と「回転」をたった一回のかけ算にまとめた、とびきり実用的な道具でした。ゲームの図形を滑らかに回すことも、スマホの電波を操ることも、ドローンが風で落ちないように守ることも、ぜんぶこの「回転する数」が裏側で支えているんです。',
      enter: function () { cs5Enter(0); },
      tick: function (p, ms) { cs5Tick(0, ms, p); }
    }
  ];

  /* 高校数学メモ（シーンごとに平易なひとこと） */
  var CS_MATH_NOTES = {
    1: {
      title: '虚数 i と複素平面',
      eqs: 'i × i = −1（90°回転を2回）\n× (−1) ＝ 180°半回転\n3 + 2i ＝ 右に3・上に2',
      body: '「2乗して−1になる数」は、数を線から平面に広げた先にある「90°回す数」です。'
    },
    2: {
      title: 'かけ算＝回転＋伸び縮み',
      eqs: '長さ1・角度30°：そのまま回転\n長さ2・角度30°：2倍に拡大＋回転\n× i ＝ 90°、× (−1) ＝ 180°',
      body: '複素数を掛けると、矢印は望む角度だけ回り、長さのぶんだけ伸び縮みします。'
    },
    3: {
      title: '波＝回る矢印の影',
      eqs: '回る矢印の横からの影 ＝ サイン波\nタイミングのズレ ＝ 矢印の角度の差',
      body: '電気や電波の波を複素数の回転に言い換えると、ズレの計算が角度の差だけになります。'
    },
    4: {
      title: '安全円（半径1）',
      eqs: '長さ0.8：0.8，0.64，0.51…と縮む\n長さ1.2：1.2，1.44，1.73…と広がる\nくり返し掛け算 ＝ 揺れの未来',
      body: '長さが1より小さければ揺れは止まり、大きければ暴走します。設計では半径1の円の内側に収めます。'
    },
    5: {
      title: '実用的な道具としての複素数',
      eqs: '回転：図形をなめらかに回す\n波：電気・電波のズレを角度に\n安定：ドローンの揺れを止める安全円',
      body: '「伸び縮み×回転」を1回のかけ算にしたことで、回転・波・安定をまとめて見える化できます。'
    }
  };

  /* ミッション（体験のお題） */
  var CS_MISSION_GOALS = {
    cxs_r: {
      goal: 'お題：角度を 90°（× i）または 180°（× (-1)）に合わせて、図形が直角・半回転するのを確かめよう',
      clearText: 'クリア！90°で × i、180°で × (-1)。図形が直角・半回転したね',
      check: function (v) {
        var d = ((Math.round(v) % 360) + 360) % 360;
        return Math.abs(d - 90) <= 4 || Math.abs(d - 180) <= 4;
      }
    },
    cxs_len: {
      goal: 'お題：長さを 1.00 より小さく（安全な円の内側）にして、暴走しているドローンの揺れをピタッと止めよう',
      clearText: 'クリア！安全な円の内側に入り、ドローンの揺れがピタッと止まった！',
      check: function (v) { return Number(v) <= 0.96; }
    }
  };

  /* ================================================================== */
  /* 登録                                                                */
  /* ================================================================== */
  csResetAll();

  registerExternalUnit({
    key: 'complex_std',
    order: 15,
    hiddenCard: true,
    title: '複素数 — 「90°回す数」と回転・波・安定',
    short: '複素数',
    sceneTitles: {
      1: '「存在しない数」ではなく「90 度回す数」',
      2: 'かけ算 1 回で「伸び縮み」と「回転」をこなす',
      3: '電気や電波の「波」を、回る矢印に言い換える',
      4: 'ドローンが風で落ちない理由——「半径 1 の円」',
      5: '回転と揺れを操る、実用的な数'
    },
    total: 5,
    endTitle: '「90°回す数」が、回転・波・安定をつなぐ',
    endText: '数の世界を線から地図へ広げ、「伸び縮み」と「回転」をたった1回のかけ算にまとめた道具でした。ゲームの回転も、電波のズレも、ドローンの安全も、ぜんぶこの数で見える化できます。',
    canvasLabel: '紙に描いた手描き風のアニメーション。2×2と?×?=−1の疑問、数直線の半回転、90°回転する虚数i、複素平面、かけ算で伸び縮みと回転をする図形と回転角スライダー体験、回る矢印と波のグラフ、波のズレと角度の差、ドローンの揺れと安全円、長さスライダーで渦巻きを安定させる体験、まとめの3カードを5つのシーンで表示します。',
    /* 厳密版（complex）の事例図鑑アイコンをそのまま使う。未登録なら簡易フォールバック */
    exGlyph: function () {
      var u = UNITS.complex;
      if (u && typeof u.exGlyph === 'function') {
        return u.exGlyph.apply(this, arguments);
      }
      return csExGlyphFallback.apply(this, arguments);
    },
    mathNotes: CS_MATH_NOTES,
    missionGoals: CS_MISSION_GOALS,
    steps: STEPS_COMPLEX_STD,
    audioMs: {
      'cxs1-hook': 36980,
      'cxs1-neg': 31456,
      'cxs1-rot90': 40280,
      'cxs1-plane': 21890,
      'cxs2-mul': 46670,
      'cxs2-play': 13280,
      'cxs3-wave': 23040,
      'cxs3-shift': 35540,
      'cxs4-repeat': 41210,
      'cxs4-circle': 55015,
      'cxs4-play': 9640,
      'cxs5-wrap': 32060
    },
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
