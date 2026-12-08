/* ================================================================== */
/* 単元08（標準版）「確率 — 偶然の世界を見通して賢く判断する道具」       */
/*   src/units/std-09-prob.js                                          */
/*   厳密版 prob.js とは完全に分離したキー・状態・プロンプトを使う。      */
/*   （key: prob_std / S.prs* / ステップID prs1-* 〜 prs5-* /           */
/*     プロンプト prs_ev・prs_rare / アルファ S.prs1A〜S.prs5A）          */
/*   build.mjs が template.html の IIFE 内（registerExternalUnit の位置）*/
/*   へ結合する独立した断片。外側とは registerExternalUnit だけでつながる。*/
/*   ＜標準版コンセプト＞                                               */
/*     順列・組合せの割り算、誕生日パラドックス、二項分布 1/√N、        */
/*     モンテカルロ π/4 のような計算は削り、                          */
/*     「たくさんくり返したときにどれくらい起きるかを見通して            */
/*       賢く判断する」の1本軸で展開する。                              */
/* ================================================================== */
(function () {
  'use strict';

  var PRS_TAU = Math.PI * 2;

  /* ------------------------------------------------------------------ */
  /* 音声の実測長（build 時に自動で埋まる。空なら dur だけで進行する）     */
  /* ------------------------------------------------------------------ */
  var STD_AUDIO_MS = {
    /*__AUTO_AUDIO_MS__*/
    'prs1-def': 10212,
    'prs1-law': 15540,
    'prs1-bridge': 10908,
    'prs2-pass': 16044,
    'prs2-branch': 12094,
    'prs3-ev': 14388,
    'prs3-play': 7884,
    'prs3-use': 20298,
    'prs4-rare1': 18693,
    'prs4-rare2': 19673,
    'prs4-play': 8196,
    'prs4-update': 12397,
    'prs5-recap': 12132,
    'prs5-close': 10116,
  };

  /* 各ステップの設計尺（tick の進み具合を ms から決める） */
  var P1_DUR = [10500, 10000, 7000];
  var P2_DUR = [10000, 9500];
  var P3_DUR = [10000, 7000, 9500];
  var P4_DUR = [11000, 11500, 7000, 9500];
  var P5_DUR = [9500, 7000];

  /* ------------------------------------------------------------------ */
  /* 小道具（文字サイズは 1280 で 軸11px・数値14px・見出し16px を下限に）  */
  /* ------------------------------------------------------------------ */
  function prsNarrow() { return W < 620; }
  function prsAs() { return fsAxis(); }
  function prsNote() { return fsNote(); }
  function prsVal() { return fsValue(); }
  function prsTitle() { return fsTitle(); }
  function prsLW() { return Math.max(1.3, 1.45 * fx()); }
  function prsCue(p, a, b) { return clamp((p - a) / ((b - a) || 1), 0, 1); }
  function prsRight() { return W - (prsNarrow() ? 54 : 58); }
  function prsFmt(v, n) { return v.toFixed(n == null ? 1 : n); }

  /* 描画領域（待機中のスライダーぶん下を空ける） */
  function prsBox() {
    var n = prsNarrow();
    var y0 = H * (n ? 0.235 : 0.215);
    var y1 = H - Math.max(18, H * 0.10) - sliderReserve();
    if (y1 < y0 + 30) y1 = y0 + 30;
    return { x0: W * (n ? 0.075 : 0.095), x1: prsRight(), y0: y0, y1: y1 };
  }

  function prsDot(x, y, r, color, a) {
    if (a <= 0.01 || r <= 0.2) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, PRS_TAU);
    ctx.fill();
    ctx.restore();
  }

  function prsBar(x, y, w, h, fill, a) {
    if (w <= 0.3 || h <= 0.3 || a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
  }

  function prsChip(cx, cy, w, h, label, opt) {
    opt = opt || {};
    var a = opt.alpha == null ? 1 : opt.alpha;
    if (a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = a;
    roundRectPath(cx - w / 2, cy - h / 2, w, h, Math.min(7, h * 0.3));
    ctx.fillStyle = opt.fill || '#FBF9F2';
    ctx.fill();
    ctx.strokeStyle = opt.stroke || 'rgba(34,34,34,.3)';
    ctx.lineWidth = Math.max(1, 1.15 * fx());
    ctx.stroke();
    ctx.restore();
    text(label, cx, cy + 0.5, {
      size: opt.size || prsNote(), color: opt.color || C.ink,
      weight: opt.weight || 700, alpha: a, maxWidth: w - 8
    });
  }

  /* 見出し（狭幅では「＝」の位置で2行に分ける）。戻り値は見出し下端 */
  function prsHeading(txt, alpha, yTop) {
    var str = String(txt);
    var s = prsTitle();
    var y = yTop == null ? H * 0.055 : yTop;
    var lines = [str], i;
    if (alpha <= 0.01) return y + s * 1.5;
    if (prsNarrow() && str.length > 15) {
      var ix = str.indexOf('＝');
      if (ix > 0 && ix < str.length - 1) {
        lines = [str.slice(0, ix + 1).trim(), str.slice(ix + 1).trim()];
      } else {
        var cut = Math.ceil(str.length / 2);
        lines = [str.slice(0, cut), str.slice(cut)];
      }
    }
    for (i = 0; i < lines.length; i++) {
      text(lines[i], W / 2, y + s * 0.7 + i * s * 1.5, {
        size: s, weight: 700, alpha: alpha, maxWidth: W * 0.94
      });
    }
    return y + s * 1.5 * lines.length;
  }

  /* 下部キャプション */
  function prsCaption(lines, alpha, color) {
    if (alpha <= 0.01) return;
    var s = prsNote();
    var y = H * (prsNarrow() ? 0.935 : 0.925) - (lines.length - 1) * s * 1.45;
    for (var i = 0; i < lines.length; i++) {
      text(lines[i], W / 2, y + i * s * 1.45, {
        size: s, alpha: alpha, color: color || C.ink, maxWidth: W * 0.94
      });
    }
  }

  /* ================================================================== */
  /* 数値モデル（固定シードのコイン投げ列・検査の混同行列）                */
  /* ================================================================== */
  var PRS_COIN = null;
  function prsCoinTable() {
    if (PRS_COIN) return PRS_COIN;
    var heads = [0], prop = [0], h = 0, k;
    for (k = 1; k <= 500; k++) {
      if (rnd(k * 23.7 + 9.3) < 0.5) h++;
      heads.push(h);
      prop.push(h / k);
    }
    PRS_COIN = { heads: heads, prop: prop };
    return PRS_COIN;
  }
  function prsHeads(n) { return prsCoinTable().heads[clamp(Math.round(n), 0, 500)]; }
  function prsProp(n) { return prsCoinTable().prop[clamp(Math.round(n), 0, 500)]; }

  /* 検査：感度90%・偽陽性5%・1000人中 D 人が有病 */
  function prs4Mix(D) {
    D = clamp(D, 0, 1000);
    var TP = 0.90 * D;
    var FP = 0.05 * (1000 - D);
    var pos = TP + FP;
    return { D: D, TP: TP, FP: FP, pos: pos, ppv: pos > 0 ? TP / pos : 0 };
  }

  /* ================================================================== */
  /* 状態（prs 接頭辞だけを触る）                                        */
  /* ================================================================== */
  function prs1Reset() { S.prs1Step = 0; S.prs1P = 0; }
  function prs2Reset() { S.prs2Step = 0; S.prs2P = 0; }
  function prs3Reset() { S.prs3Step = 0; S.prs3P = 0; }
  function prs4Reset() { S.prs4Step = 0; S.prs4P = 0; }
  function prs5Reset() { S.prs5Step = 0; S.prs5P = 0; }

  function prsResetAll() {
    var i;
    for (i = 1; i <= 5; i++) { S['prs' + i + 'A'] = 0; S['prs' + i + 'AT'] = 0; }
    S.prsP = 10;   /* 当たり確率 %（体験 prs_ev） */
    S.prsD = 10;   /* 病気の人数（体験 prs_rare） */
    prs1Reset();
    prs2Reset();
    prs3Reset();
    prs4Reset();
    prs5Reset();
  }

  /* 厳密版（prob.js）のシーン別アルファを落とす（切替時の残像防止） */
  function prsKillStrict() {
    var i;
    for (i = 1; i <= 6; i++) { S['pr' + i + 'AT'] = 0; S['pr' + i + 'A'] = 0; }
  }

  function prsResetStep(st) {
    var n = st ? st.scene : 0, i;
    for (i = 1; i <= 5; i++) S['prs' + i + 'AT'] = (n === i) ? 1 : 0;
    prs1Reset();
    prs2Reset();
    prs3Reset();
    prs4Reset();
    prs5Reset();
    prsKillStrict();
  }

  function prsEnter(n) {
    var i;
    for (i = 1; i <= 5; i++) S['prs' + i + 'AT'] = (n === i) ? 1 : 0;
  }

  /* ================================================================== */
  /* Scene 1：確率ってざっくり何？                                       */
  /* ================================================================== */
  function prs1Enter(step) {
    prsEnter(1);
    prs1Reset();
    S.prs1Step = step;
    S.prs1P = 0;
  }
  function prs1Tick(step, ms) {
    S.prs1Step = step;
    S.prs1P = clamp(ms / (P1_DUR[step] || 9500), 0, 1);
  }

  function prs1ChartGeo() {
    var b = prsBox();
    var n = prsNarrow();
    return {
      x0: b.x0 + W * (n ? 0.10 : 0.075),
      x1: b.x1 - W * 0.01,
      y0: b.y0 + H * (n ? 0.095 : 0.075),
      y1: b.y1 - H * (n ? 0.125 : 0.10)
    };
  }
  function prs1X(g, n) { return g.x0 + (g.x1 - g.x0) * Math.log(1 + n) / Math.log(501); }
  function prs1Y(g, v) { return g.y1 - (g.y1 - g.y0) * clamp(v, 0, 1); }

  function prs1Frame(g, a) {
    var as = prsAs(), f = fx(), i;
    var ticks = [0, 0.5, 1];
    inkPts([[g.x0, g.y1], [g.x1, g.y1]], {
      color: C.ink, width: Math.max(1.1, 1.3 * f), jitter: 0.2, seed: 101, alpha: a * 0.85
    });
    inkPts([[g.x0, g.y1], [g.x0, g.y0 - as * 0.4]], {
      color: C.ink, width: Math.max(1.1, 1.3 * f), jitter: 0.2, seed: 102, alpha: a * 0.85
    });
    for (i = 0; i < ticks.length; i++) {
      var ty = prs1Y(g, ticks[i]);
      inkPts([[g.x0 - as * 0.35, ty], [g.x0 + as * 0.30, ty]], {
        color: C.ink, width: 1, jitter: 0, seed: 110 + i, alpha: a * 0.5
      });
      text(ticks[i] === 1 ? '1' : String(ticks[i]), g.x0 - as * 0.6, ty, {
        size: as, align: 'right', alpha: a * 0.85, maxWidth: 34
      });
    }
    var xs = [1, 10, 100, 500];
    for (i = 0; i < xs.length; i++) {
      var px = prs1X(g, xs[i]);
      inkPts([[px, g.y1], [px, g.y1 + as * 0.38]], {
        color: C.ink, width: 1, jitter: 0, seed: 120 + i, alpha: a * 0.45
      });
      text(String(xs[i]), px, g.y1 + as * 1.3, {
        size: as, alpha: a * 0.85, maxWidth: 44
      });
    }
    text('投げた回数', (g.x0 + g.x1) / 2, g.y1 + as * 2.7, {
      size: as, alpha: a * 0.7, maxWidth: W * 0.5
    });
    inkPts([[g.x0, prs1Y(g, 0.5)], [g.x1, prs1Y(g, 0.5)]], {
      color: C.verm, width: Math.max(1.2, 1.5 * f), jitter: 0, seed: 130,
      alpha: a * 0.8, dash: [6, 5]
    });
    text('半分', g.x0 + as * 0.75, prs1Y(g, 0.5) - as * 1.0, {
      size: as, align: 'left', color: C.verm, alpha: a * 0.9, maxWidth: 40
    });
  }

  function prs1Line(g, upto, a) {
    var u = clamp(upto, 1, 500);
    var stepN = Math.max(1, Math.round(500 / 160));
    var pts = [], i;
    for (i = 1; i <= u; i += stepN) pts.push([prs1X(g, i), prs1Y(g, prsProp(i))]);
    var nEnd = Math.max(1, Math.round(u));
    pts.push([prs1X(g, nEnd), prs1Y(g, prsProp(nEnd))]);
    if (pts.length >= 2) {
      inkPts(pts, {
        color: C.verm, width: Math.max(1.7, 2.1 * fx()), jitter: 0.16, seed: 141, alpha: a
      });
    }
    var last = pts[pts.length - 1];
    prsDot(last[0], last[1], Math.max(2.2, 2.8 * fx()), C.verm, a);
    return last;
  }

  function prs1DefDraw(a, p) {
    var g = prs1ChartGeo();
    var as = prsAs(), ns = prsVal();
    prsHeading('確率 ＝ たくさんくり返したときの割合を見通す道具', a * 0.96, H * 0.05);
    prs1Frame(g, a * 0.95);
    var rev = Math.max(1, Math.round(500 * easeOutCubic(prsCue(p, 0.05, 0.95))));
    prs1Line(g, rev, a);

    /* 10回・100回・500回の通過点 */
    var marks = [10, 100, 500], i;
    for (i = 0; i < marks.length; i++) {
      var n = marks[i];
      if (rev < n) continue;
      var mx = prs1X(g, n), my = prs1Y(g, prsProp(n));
      prsDot(mx, my, Math.max(1.9, 2.4 * fx()), C.indigo, a * 0.9);
      var up = prsProp(n) < 0.46;
      text(n + '回 ' + prsFmt(prsProp(n), 2), mx, my + (up ? as * 1.7 : -as * 1.5), {
        size: as, color: C.indigo, alpha: a * 0.95, maxWidth: W * 0.24
      });
    }

    text('n = ' + rev + ' 回 ／ 表の割合 ' + prsFmt(prsProp(rev), 2),
      (g.x0 + g.x1) / 2, g.y0 - as * 1.4, {
        size: ns, weight: 700, alpha: a, maxWidth: W * 0.9
      });

    prsCaption(prsNarrow()
      ? ['一回ごとは運まかせでも、', 'たくさんくり返すと割合が安定する']
      : ['一回ごとは運まかせでも、たくさんくり返すと割合が安定する'], a * 0.9);
  }

  function prs1LawDraw(a, p) {
    var b = prsBox();
    var as = prsAs(), ns = prsVal();
    var narrow = prsNarrow();
    var hb = prsHeading('回数を増やすほど、半分に近づく', a * 0.95, H * 0.05);

    /* 10回ぶんのコイン（固定シード） */
    var n = 10, i, r, cw;
    r = Math.min((b.x1 - b.x0) / (n * 2.5), H * 0.030);
    cw = r * 2.35;
    var cy = hb + H * (narrow ? 0.035 : 0.030);
    var cx0 = W / 2 - (n - 1) * cw / 2;
    for (i = 0; i < n; i++) {
      var on = prsCue(p, 0.02 + i * 0.04, 0.10 + i * 0.04);
      if (on <= 0.01) continue;
      var head = prsHeads(i + 1) - prsHeads(i) === 1;
      ctx.save();
      ctx.globalAlpha = a * on;
      ctx.beginPath();
      ctx.arc(cx0 + i * cw, cy, r * (0.68 + 0.32 * on), 0, PRS_TAU);
      ctx.fillStyle = head ? 'rgba(217,78,65,0.16)' : 'rgba(34,34,34,0.05)';
      ctx.fill();
      ctx.strokeStyle = head ? C.verm : C.ink;
      ctx.lineWidth = Math.max(1.1, 1.4 * fx());
      ctx.stroke();
      ctx.restore();
      text(head ? '表' : '裏', cx0 + i * cw, cy + 0.5, {
        size: Math.max(10, prsNote() * 0.9), weight: 700,
        alpha: a * on, color: head ? C.verm : C.ink
      });
    }

    /* 3本の棒（10回・100回・500回の表の割合） */
    var g = {
      x0: b.x0 + W * (narrow ? 0.11 : 0.075),
      x1: b.x1 - W * 0.01,
      y0: cy + r + H * (narrow ? 0.055 : 0.045),
      y1: b.y1 - as * 3.0
    };
    if (g.y1 < g.y0 + 40) g.y1 = g.y0 + 40;
    inkPts([[g.x0, g.y1], [g.x1, g.y1]], {
      color: C.ink, width: Math.max(1.1, 1.3 * fx()), jitter: 0.2, seed: 151, alpha: a * 0.8
    });
    var ticks = [0, 0.5, 1];
    for (i = 0; i < ticks.length; i++) {
      var ty = prs1Y(g, ticks[i]);
      inkPts([[g.x0 - as * 0.35, ty], [g.x0 + as * 0.3, ty]], {
        color: C.ink, width: 1, jitter: 0, seed: 155 + i, alpha: a * 0.45
      });
      text(ticks[i] === 1 ? '1' : String(ticks[i]), g.x0 - as * 0.6, ty, {
        size: as, align: 'right', alpha: a * 0.85, maxWidth: 32
      });
    }
    inkPts([[g.x0, prs1Y(g, 0.5)], [g.x1, prs1Y(g, 0.5)]], {
      color: C.verm, width: Math.max(1.2, 1.4 * fx()), jitter: 0, seed: 161,
      alpha: a * 0.75, dash: [6, 5]
    });

    var marks = [10, 100, 500];
    var labels = ['10回', '100回', '500回'];
    var fx3 = [0.22, 0.5, 0.78];
    var bw = (g.x1 - g.x0) * 0.17;
    for (i = 0; i < 3; i++) {
      var rv = prsCue(p, 0.18 + i * 0.20, 0.42 + i * 0.20);
      if (rv <= 0.01) continue;
      var value = prsProp(marks[i]);
      var bx = g.x0 + (g.x1 - g.x0) * fx3[i] - bw / 2;
      var topY = lerp(g.y1, prs1Y(g, value), rv);
      prsBar(bx, topY, bw, g.y1 - topY, i === 2 ? 'rgba(217,78,65,0.22)' : 'rgba(43,91,132,0.16)', a * rv);
      inkPts([[bx, g.y1], [bx, topY], [bx + bw, topY], [bx + bw, g.y1]], {
        color: i === 2 ? C.verm : C.indigo, width: Math.max(1.3, 1.6 * fx()),
        jitter: 0.14, seed: 170 + i, alpha: a * rv * 0.9
      });
      text(prsFmt(value, 2), bx + bw / 2, topY - as * 1.35, {
        size: ns, weight: 700, color: i === 2 ? C.verm : C.ink, alpha: a * rv, maxWidth: bw * 2.2
      });
      text(labels[i], bx + bw / 2, g.y1 + as * 1.5, {
        size: as, alpha: a * rv, maxWidth: bw * 2.2
      });
    }

    prsCaption(prsNarrow()
      ? ['増やすほど、0.5 に落ち着く']
      : ['少ない回数はブレるが、増やすほど 0.5 に落ち着く'], a * 0.9);
  }

  /* まとめ用の小さな線画（割合＝折れ線／通り数＝点の格子） */
  function prs1Glyph(kind, cx, cy, s, alpha) {
    if (alpha <= 0.01) return;
    var i, t, pts;
    if (kind === 0) {
      pts = [];
      for (i = 0; i <= 20; i++) {
        t = i / 20;
        pts.push([cx - s + t * s * 2, cy + Math.sin(t * 11) * s * 0.42 * (1 - 0.85 * t)]);
      }
      inkPts(pts, {
        color: C.verm, width: Math.max(1.3, 1.6 * fx()), jitter: 0.15, seed: 301, alpha: alpha
      });
    } else {
      for (i = 0; i < 9; i++) {
        var gx = cx + ((i % 3) - 1) * s * 0.55;
        var gy = cy + (Math.floor(i / 3) - 1) * s * 0.55;
        prsDot(gx, gy, Math.max(1.7, s * 0.15), i === 4 ? C.verm : C.ink, alpha * 0.9);
      }
    }
  }

  function prs1BridgeDraw(a, p) {
    var b = prsBox();
    var as = prsAs(), ns = prsVal();
    var narrow = prsNarrow();
    var hb = prsHeading('割合と通り数から、偶然を見通す', a * 0.95, H * 0.05);

    var top = hb + H * (narrow ? 0.035 : 0.045);
    var cardW, cardH, ax, bx2, ay;
    if (narrow) {
      cardW = b.x1 - b.x0 - W * 0.02;
      cardH = Math.min(H * 0.17, (b.y1 - top - H * 0.14) / 2 - H * 0.02);
      ax = b.x0 + W * 0.01;
      ay = top;
      bx2 = ax;
    } else {
      cardW = (b.x1 - b.x0) * 0.42;
      cardH = Math.min(H * 0.26, (b.y1 - top) * 0.52);
      ax = b.x0;
      bx2 = b.x1 - cardW;
      ay = top;
    }
    var titles = ['たくさん起きたときの割合', '全部で何通りあるか'];
    var subs = ['コイン・くじ・検査の結果', '色の選び方・パスワードの桁'];
    var i, x, y;
    for (i = 0; i < 2; i++) {
      var rv = prsCue(p, 0.05 + i * 0.18, 0.32 + i * 0.18);
      if (rv <= 0.01) continue;
      x = i === 0 ? ax : bx2;
      y = narrow ? (top + i * (cardH + H * 0.06)) : ay;
      ctx.save();
      ctx.globalAlpha = a * rv * 0.9;
      ctx.strokeStyle = 'rgba(34,34,34,0.24)';
      ctx.lineWidth = Math.max(1, 1.1 * fx());
      roundRectPath(x, y, cardW, cardH, Math.min(10, cardW * 0.05));
      ctx.stroke();
      ctx.restore();
      prs1Glyph(i, x + cardW * 0.17, y + cardH * 0.42, Math.min(cardW, cardH) * 0.20, a * rv);
      text(titles[i], x + cardW * 0.30, y + cardH * 0.36, {
        size: Math.max(11, ns * 0.94), weight: 700, align: 'left',
        alpha: a * rv, maxWidth: cardW * 0.66
      });
      text(subs[i], x + cardW * 0.30, y + cardH * 0.68, {
        size: as, align: 'left', alpha: a * rv * 0.92, color: C.light, maxWidth: cardW * 0.66
      });
    }

    var ja = prsCue(p, 0.5, 0.78);
    if (ja > 0.01) {
      var jy = narrow ? Math.min(top + 2 * (cardH + H * 0.06) + as * 1.4, b.y1 - as * 2.0)
        : Math.min(top + cardH + H * 0.10, b.y1 - as * 2.0);
      lineWithArrow(W / 2, jy - as * 2.3, W / 2, jy - as * 0.9, C.ink, Math.max(1.3, 1.6 * fx()), a * ja * 0.8);
      prsChip(W / 2, jy, Math.min(W * 0.86, 420), Math.max(24, as * 2.1),
        narrow ? '偶然にだまされない判断' : '偶然にだまされない、損をしないための判断',
        { alpha: a * ja, size: Math.max(11, as * 1.02), color: C.verm, stroke: 'rgba(217,78,65,.42)' });
    }

    prsCaption(prsNarrow()
      ? ['割合と通り数の見方だけで、', '世の中の役立ち方が見えてくる']
      : ['割合と通り数の見方だけで、世の中の役立ち方が見えてくる'], a * 0.9);
  }

  function prs1Draw(a) {
    if (a <= 0.01) return;
    var step = S.prs1Step | 0;
    var p = S.prs1P || 0;
    if (step === 0) prs1DefDraw(a, p);
    else if (step === 1) prs1LawDraw(a, p);
    else prs1BridgeDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 2：パスワードの安全を守る「何通りあるか」                      */
  /* ================================================================== */
  function prs2Enter(step) {
    prsEnter(2);
    prs2Reset();
    S.prs2Step = step;
    S.prs2P = 0;
  }
  function prs2Tick(step, ms) {
    S.prs2Step = step;
    S.prs2P = clamp(ms / (P2_DUR[step] || 9500), 0, 1);
  }

  function prs2PassDraw(a, p) {
    var b = prsBox();
    var as = prsAs(), vs = prsVal();
    var narrow = prsNarrow();
    var hb = prsHeading('桁を増やすだけで、総当たりでは破れなくなる', a * 0.95, H * 0.05);
    var rows = [
      { n: '数字4桁（暗証番号）', v: '10⁴ ＝ 1万通り', p: 0.04, t: '総当たり：一瞬' },
      { n: '英小文字＋数字8桁', v: '36⁸ ≈ 2.8兆通り', p: 0.50, t: '総当たり：約9年' },
      { n: '英数記号12桁', v: '70¹² ≈ 1.4×10²²通り', p: 1.00, t: '宇宙年齢の3倍' }
    ];
    var y0 = hb + H * (narrow ? 0.045 : 0.040);
    var bottom = b.y1 - H * 0.02;
    var stepY = (bottom - y0) / 3;
    var x0 = b.x0 + W * 0.008;
    var x1 = b.x1 - W * 0.004;
    var areaW = x1 - x0;
    var i;
    for (i = 0; i < 3; i++) {
      var rv = prsCue(p, 0.05 + i * 0.22, 0.34 + i * 0.22);
      if (rv <= 0.01) continue;
      var y = y0 + i * stepY + stepY * 0.42;
      text(rows[i].n, x0, y, {
        size: narrow ? as + 0.5 : vs * 0.94, weight: 700, align: 'left',
        alpha: a * rv, maxWidth: areaW * (narrow ? 0.98 : 0.68)
      });
      if (!narrow) {
        text(rows[i].t, x1, y, {
          size: as, align: 'right', alpha: a * rv * 0.95, color: C.light, maxWidth: areaW * 0.3
        });
      }
      var barY = y + as * 1.25;
      var barH = Math.max(9, H * 0.028);
      var bw = Math.max(3, areaW * rows[i].p * rv);
      prsBar(x0, barY, bw, barH, i === 2 ? 'rgba(217,78,65,0.20)' : 'rgba(43,91,132,0.14)', a * rv);
      inkPts([[x0, barY], [x0, barY + barH], [x0 + bw, barY + barH], [x0 + bw, barY]], {
        color: i === 2 ? C.verm : C.indigo, width: Math.max(1.3, 1.6 * fx()),
        jitter: 0.12, seed: 330 + i, alpha: a * rv * 0.92
      });
      text(rows[i].v, x0, barY + barH + as * 1.3, {
        size: as, align: 'left', weight: 700,
        color: i === 2 ? C.verm : C.indigo, alpha: a * rv, maxWidth: areaW * 0.92
      });
      if (narrow) {
        text(rows[i].t, x0, barY + barH + as * 2.75, {
          size: as, align: 'left', alpha: a * rv * 0.9, color: C.light, maxWidth: areaW * 0.92
        });
      }
    }
  }

  function prs2BranchDraw(a, p) {
    var b = prsBox();
    var as = prsAs(), vs = prsVal();
    var narrow = prsNarrow();
    var hb = prsHeading('全部で何通りかを知れば、偶然の低さが確かめられる', a * 0.95, H * 0.05);
    var rows = [
      { t: '色の選び方', e: '5色 × 4形 × 3サイズ ＝ 60通り', s: '選ぶ組合せが多いほど、偶然は当たりにくい' },
      { t: 'パスワードの文字数', e: '1文字増えるごとに、通り数は ×70', s: '桁を増やすだけで、偶然当たる確率はほぼゼロ' },
      { t: '通信の暗号', e: '鍵の通り数は天文学的', s: '総当たりで破れないから、安心して送れる' }
    ];
    var top = hb + H * (narrow ? 0.035 : 0.05);
    var bottom = b.y1 - H * 0.02;
    var stepY = (bottom - top) / 3;
    var x0 = b.x0 + W * 0.01;
    var x1 = b.x1 - W * 0.005;
    var i;
    for (i = 0; i < 3; i++) {
      var rv = prsCue(p, 0.05 + i * 0.20, 0.32 + i * 0.20);
      if (rv <= 0.01) continue;
      var y = top + i * stepY + stepY * 0.38;
      prsDot(x0 + as * 0.55, y, Math.max(2.4, as * 0.32), i === 0 ? C.verm : C.indigo, a * rv * 0.9);
      if (narrow) {
        text(rows[i].t, x0 + as * 1.7, y, {
          size: vs * 0.9, weight: 700, align: 'left', alpha: a * rv, maxWidth: x1 - x0 - as * 1.8
        });
        text(rows[i].e, x0 + as * 1.7, y + as * 1.85, {
          size: as, align: 'left', color: C.ink, alpha: a * rv * 0.95, maxWidth: x1 - x0 - as * 1.8
        });
        text(rows[i].s, x0 + as * 1.7, y + as * 3.5, {
          size: as, align: 'left', color: C.light, alpha: a * rv * 0.92, maxWidth: x1 - x0 - as * 1.8
        });
      } else {
        text(rows[i].t, x0 + as * 1.7, y, {
          size: vs, weight: 700, align: 'left', alpha: a * rv, maxWidth: (x1 - x0) * 0.30
        });
        text(rows[i].e, x0 + (x1 - x0) * 0.34, y - as * 0.55, {
          size: as + 0.5, align: 'left', color: C.verm, alpha: a * rv, maxWidth: (x1 - x0) * 0.64
        });
        text(rows[i].s, x0 + (x1 - x0) * 0.34, y + as * 1.35, {
          size: as, align: 'left', color: C.light, alpha: a * rv * 0.92, maxWidth: (x1 - x0) * 0.64
        });
      }
      if (i < 2) {
        inkPts([[x0, top + (i + 1) * stepY], [x1, top + (i + 1) * stepY]], {
          color: C.ink, width: 1, jitter: 0.15, seed: 345 + i, alpha: a * rv * 0.18
        });
      }
    }
    prsCaption(prsNarrow()
      ? ['通り数が分かれば、偶然当たる低さが分かる']
      : ['通り数が分かれば、「偶然当たってしまう確率」がはっきり分かる'], a * 0.9);
  }

  function prs2Draw(a) {
    if (a <= 0.01) return;
    var step = S.prs2Step | 0;
    var p = S.prs2P || 0;
    if (step === 0) prs2PassDraw(a, p);
    else prs2BranchDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 3：くじ・保険・仕入れの損得を見抜く                           */
  /* ================================================================== */
  function prs3Enter(step) {
    prsEnter(3);
    prs3Reset();
    S.prs3Step = step;
    S.prs3P = 0;
  }
  function prs3Tick(step, ms) {
    S.prs3Step = step;
    S.prs3P = clamp(ms / (P3_DUR[step] || 9500), 0, 1);
  }

  function prs3EvDraw(a, p, isPlay) {
    var b = prsBox();
    var as = prsAs(), vs = prsVal();
    var narrow = prsNarrow();
    var hb = prsHeading('たくさん引いたときの、1回あたりの平均＝期待値', a * 0.95, H * 0.05);

    var chipY = hb + as * 1.9;
    prsChip(W / 2, chipY, Math.min(W * 0.94, 640), Math.max(24, as * 2.1),
      'くじ：1回 200円 ／ 当たり ' + p + '% で 1,000円',
      {
        alpha: a, size: narrow ? as : Math.max(11, vs * 0.95),
        color: C.indigo, stroke: 'rgba(43,91,132,.42)'
      });

    var E = 1000 * p / 100;
    var top = chipY + as * 2.7;
    var bot = b.y1 - as * 4.4;
    if (bot < top + 40) bot = top + 40;
    var labelW = W * (narrow ? 0.32 : 0.24);
    var barX = b.x0 + labelW;
    var barMax = b.x1 - W * 0.13 - barX;
    if (barMax < 40) barMax = 40;
    var rows = [
      { lab: '当たるとき', v: 1000, txt: '1,000円', fill: 'rgba(217,78,65,0.20)', line: C.verm },
      { lab: '平均（期待値）', v: E, txt: prsFmt(E, 0) + '円', fill: 'rgba(217,78,65,0.34)', line: C.verm },
      { lab: '参加費', v: 200, txt: '200円', fill: 'rgba(43,91,132,0.18)', line: C.indigo }
    ];
    var rowH = (bot - top) / 3;
    var barH = Math.min(H * 0.05, rowH * 0.42);
    var i;
    for (i = 0; i < 3; i++) {
      var rv = prsCue(p, 0.06 + i * 0.14, 0.30 + i * 0.14);
      if (rv <= 0.01) continue;
      var y = top + i * rowH + rowH * 0.5;
      text(rows[i].lab, b.x0, y, {
        size: narrow ? as : vs * 0.92, align: 'left', alpha: a * rv, maxWidth: labelW * 0.96
      });
      var bw = Math.max(3, barMax * (rows[i].v / 1000) * rv);
      prsBar(barX, y - barH / 2, bw, barH, rows[i].fill, a * rv);
      inkPts([[barX, y - barH / 2], [barX + bw, y - barH / 2],
        [barX + bw, y + barH / 2], [barX, y + barH / 2], [barX, y - barH / 2]], {
        color: rows[i].line, width: Math.max(1.4, 1.7 * fx()),
        jitter: 0.14, seed: 340 + i, alpha: a * rv * 0.95
      });
      text(rows[i].txt, barX + bw + as * 0.7, y, {
        size: as, align: 'left', weight: 700, color: rows[i].line,
        alpha: a * rv, maxWidth: W * 0.16
      });
    }

    var da = prsCue(p, 0.45, 0.72);
    var diff = E - 200;
    var dstr = (diff > 0 ? '+' : (diff < 0 ? '−' : '±')) + Math.abs(Math.round(diff)) + '円';
    var note = diff < 0 ? '（続けるほど損）' : (diff > 0 ? '（参加者側が得）' : '（ちょうど損得ゼロ）');
    pill([
      '期待値 ＝ 1,000円 × ' + p + '% ＝ ' + prsFmt(E, 0) + '円',
      '戻り − 参加費 ＝ ' + dstr + note
    ], W / 2, b.y1 - as * 2.3, {
      size: as * 1.02, alpha: a * da, maxW: Math.min(W * 0.92, 560),
      border: diff < 0 ? 'rgba(43,91,132,.36)' : 'rgba(217,78,65,.42)'
    });

    if (!isPlay) {
      prsCaption(['1回ごとは偶然でも、平均で見れば損得が見抜ける'],
        a * prsCue(p, 0.55, 0.85) * 0.9);
    }
  }

  function prs3UseDraw(a, p) {
    var b = prsBox();
    var as = prsAs(), vs = prsVal();
    var narrow = prsNarrow();
    var hb = prsHeading('平均が同じでも、結果のブレは大違い', a * 0.95, H * 0.05);
    var panels = [
      { t: 'コツコツ型', s: '当たり 20%で1,000円', p: 20, tag: 'ブレは小さい' },
      { t: '一発勝負型', s: '当たり 2%で10,000円', p: 2, tag: 'ブレは大きい' }
    ];
    var top = hb + as * 2.2;
    var availH = b.y1 - top - as * 3.2;
    if (availH < 60) availH = 60;
    var i;
    for (i = 0; i < 2; i++) {
      var rv = prsCue(p, 0.06 + i * 0.24, 0.32 + i * 0.24);
      if (rv <= 0.01) continue;
      var x, y, w, h;
      if (narrow) {
        x = b.x0 + W * 0.01;
        w = b.x1 - b.x0 - W * 0.02;
        h = availH / 2 - H * 0.02;
        y = top + i * (h + H * 0.05);
      } else {
        w = (b.x1 - b.x0 - W * 0.04) / 2;
        h = Math.min(availH, H * 0.34);
        x = b.x0 + i * (w + W * 0.04);
        y = top;
      }
      ctx.save();
      ctx.globalAlpha = a * rv * 0.85;
      ctx.strokeStyle = 'rgba(34,34,34,.22)';
      ctx.lineWidth = Math.max(1, 1.1 * fx());
      roundRectPath(x, y, w, h, Math.min(9, w * 0.05));
      ctx.stroke();
      ctx.restore();
      text(panels[i].t, x + w / 2, y + h * 0.17, {
        size: vs, weight: 700, alpha: a * rv, maxWidth: w * 0.9
      });
      text(panels[i].s, x + w / 2, y + h * 0.33, {
        size: as, alpha: a * rv * 0.95, color: C.ink, maxWidth: w * 0.92
      });

      var bx = x + w * 0.08, bwAll = w * 0.84, bh = Math.max(11, h * 0.13);
      var by = y + h * 0.44;
      prsBar(bx, by, bwAll, bh, 'rgba(34,34,34,0.07)', a * rv);
      prsBar(bx, by, bwAll * panels[i].p / 100, bh, 'rgba(217,78,65,0.60)', a * rv);
      text(panels[i].p + '%', bx + bwAll * panels[i].p / 100 + as * 0.6, by + bh / 2, {
        size: as, align: 'left', weight: 700, color: C.verm, alpha: a * rv, maxWidth: w * 0.26
      });
      text('期待値 200円', x + w / 2, y + h * 0.68, {
        size: vs * 0.95, alpha: a * rv, maxWidth: w * 0.9
      });
      text(panels[i].tag, x + w / 2, y + h * 0.85, {
        size: as, weight: 700, color: i === 1 ? C.verm : C.indigo,
        alpha: a * rv * 0.95, maxWidth: w * 0.9
      });
    }
    prsCaption(['保険料の設計も、お店の仕入れも、平均とブレで決めている'],
      a * prsCue(p, 0.5, 0.82) * 0.9);
  }

  function prs3Draw(a) {
    if (a <= 0.01) return;
    var step = S.prs3Step | 0;
    var p = S.prs3P || 0;
    if (step === 0) prs3EvDraw(a, p, false);
    else if (step === 1) prs3EvDraw(a, p, true);
    else prs3UseDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 4：検査結果のワナを見抜く「もともとの珍しさ」                  */
  /* ================================================================== */
  function prs4Enter(step) {
    prsEnter(4);
    prs4Reset();
    S.prs4Step = step;
    S.prs4P = 0;
  }
  function prs4Tick(step, ms) {
    S.prs4Step = step;
    S.prs4P = clamp(ms / (P4_DUR[step] || 9500), 0, 1);
  }

  function prs4GridGeo(wFrac) {
    var b = prsBox();
    var n = prsNarrow();
    var cols = 40, rows = 25;
    var y0 = b.y0 + H * 0.03;
    var maxW = (b.x1 - b.x0) * (wFrac == null ? (n ? 0.56 : 0.60) : wFrac);
    var maxH = Math.max(36, b.y1 - y0 - H * 0.02);
    var cw = Math.min(maxW / cols, maxH / rows);
    return {
      x0: b.x0, y0: y0, cw: cw, gw: cw * cols, gh: cw * rows,
      x1: b.x0 + cw * cols, y1: y0 + cw * rows,
      cols: cols, rows: rows, narrow: n
    };
  }

  function prs4DrawGrid(g, D, a) {
    var total = g.cols * g.rows;
    var nSick = clamp(Math.round(D), 0, total);
    var tp = Math.round(0.90 * nSick);
    var fp = Math.round(0.05 * (total - nSick));
    var sickFrom = total - nSick;
    var i, c, r, x, y;

    ctx.save();
    ctx.globalAlpha = a * 0.14;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 1;
    ctx.strokeRect(g.x0, g.y0, g.gw, g.gh);
    ctx.restore();

    /* 病気の帯（薄い朱） */
    prsBar(g.x0, g.y0 + g.gh - g.gh * nSick / total, g.gw, g.gh * nSick / total,
      'rgba(217,78,65,0.12)', a);

    for (i = 0; i < total; i++) {
      var isTP = i >= sickFrom && i < sickFrom + tp;
      var isFP = i < fp;
      if (!isTP && !isFP) continue;
      c = i % g.cols;
      r = Math.floor(i / g.cols);
      x = g.x0 + c * g.cw;
      y = g.y0 + r * g.cw;
      prsBar(x + 0.2, y + 0.2, g.cw - 0.4, g.cw - 0.4,
        isTP ? 'rgba(217,78,65,0.78)' : 'rgba(43,91,132,0.40)', a);
    }

    /* 薄いマス目の線（粗く間引いて軽くする） */
    ctx.save();
    ctx.globalAlpha = a * 0.10;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    for (c = 0; c <= g.cols; c += 5) {
      ctx.moveTo(g.x0 + c * g.cw, g.y0);
      ctx.lineTo(g.x0 + c * g.cw, g.y1);
    }
    for (r = 0; r <= g.rows; r += 5) {
      ctx.moveTo(g.x0, g.y0 + r * g.cw);
      ctx.lineTo(g.x1, g.y0 + r * g.cw);
    }
    ctx.stroke();
    ctx.restore();
  }

  function prs4Legend(g, b, D, a) {
    var as = prsAs();
    var m = prs4Mix(D);
    var tpTxt = prsFmt(m.TP, 1) + '人';
    var fpTxt = Math.abs(m.FP - 49.5) < 0.05 ? '約50人' : prsFmt(m.FP, 1) + '人';
    var i;
    if (g.narrow) {
      var nx = g.x1 + W * 0.035;
      var nw = Math.max(40, b.x1 - nx);
      var lines = [
        ['病気 ' + Math.round(D) + '人', C.verm],
        ['病気で陽性 ' + tpTxt, C.verm],
        ['健康で陽性 ' + fpTxt, C.indigo]
      ];
      for (i = 0; i < 3; i++) {
        text(lines[i][0], nx, g.y0 + as * (1.0 + i * 2.2), {
          size: as, align: 'left', color: lines[i][1], alpha: a, maxWidth: nw
        });
      }
      return;
    }
    var x = g.x1 + W * 0.04;
    var rows = [
      ['rgba(217,78,65,0.78)', '病気で正しく陽性 ' + tpTxt],
      ['rgba(43,91,132,0.40)', '健康なのに陽性 ' + fpTxt],
      ['rgba(217,78,65,0.12)', '病気だが陰性 ' + prsFmt(m.D - m.TP, 1) + '人']
    ];
    for (i = 0; i < 3; i++) {
      var y = g.y0 + H * 0.03 + i * as * 2.6;
      prsBar(x, y - as * 0.45, as * 0.95, as * 0.95, rows[i][0], a);
      text(rows[i][1], x + as * 1.35, y, {
        size: as, align: 'left', alpha: a, maxWidth: b.x1 - x - as * 1.35
      });
    }
  }

  function prs4PpvCard(g, b, D, a) {
    var as = prsAs();
    var m = prs4Mix(D);
    var pct = Math.round(m.ppv * 100);
    if (g.narrow) {
      var cy = g.y1 + as * 2.8;
      prsChip((g.x0 + g.x1) / 2, cy, Math.min(g.gw, W * 0.8), Math.max(22, as * 2.0),
        '陽性 → 本当に病気 ' + pct + '%',
        { alpha: a, size: as, color: C.verm, stroke: 'rgba(217,78,65,.45)' });
      text(prsFmt(m.TP, 1) + ' ÷ (' + prsFmt(m.TP, 1) + ' + ' + prsFmt(m.FP, 1) + ')人',
        (g.x0 + g.x1) / 2, cy + as * 2.3, {
          size: as, alpha: a * 0.85, color: C.light, maxWidth: g.gw
        });
      return;
    }
    var cx = (g.x1 + b.x1) / 2;
    var yy = g.y0 + H * 0.36;
    prsChip(cx, yy, Math.min(W * 0.30, b.x1 - g.x1 - W * 0.06), Math.max(24, as * 2.2),
      '陽性 → 本当に病気 ' + pct + '%',
      { alpha: a, size: Math.max(11, as * 1.02), color: C.verm, stroke: 'rgba(217,78,65,.45)' });
    text(prsFmt(m.TP, 1) + '人 ÷ (' + prsFmt(m.TP, 1) + ' + ' + prsFmt(m.FP, 1) + ')人',
      cx, yy + as * 2.5, {
        size: as, alpha: a * 0.9, color: C.light, maxWidth: b.x1 - g.x1 - W * 0.02
      });
  }

  function prs4RareDraw(a, p, isPlay) {
    var b = prsBox();
    var as = prsAs();
    var narrow = prsNarrow();
    var D = isPlay ? clamp(Math.round((S.prsD | 0) / 5) * 5, 5, 200) : 10;
    var hb = prsHeading('陽性でも、本当に病気とは限らない', a * 0.95, H * 0.05);
    var chipY = hb + as * 1.7;
    prsChip(W / 2, chipY, Math.min(W * 0.94, 660), Math.max(22, as * 2.05),
      '1000人中 病気 ' + Math.round(D) + '人 ／ 検査：感度90%・誤陽性5%',
      {
        alpha: a, size: narrow ? as : Math.max(11, as * 0.98),
        color: C.indigo, stroke: 'rgba(43,91,132,.4)'
      });

    var g = prs4GridGeo();
    if (g.y0 < chipY + as * 1.6) g.y0 = chipY + as * 1.6;
    g.y1 = g.y0 + g.gh;
    prs4DrawGrid(g, D, a);
    prs4Legend(g, b, D, a);
    prs4PpvCard(g, b, D, a);

    if (!narrow) {
      text('1000人 ＝ 病気 ' + Math.round(D) + '人（朱） ＋ 健康 ' + (1000 - Math.round(D)) + '人',
        (g.x0 + g.x1) / 2, g.y0 - as * 1.2, {
          size: as, weight: 700, alpha: a * 0.95, maxWidth: g.gw
        });
    }
    if (!isPlay) {
      prsCaption(prsNarrow()
        ? ['健康な人のわずかな誤判定が、', '本当の患者より多くなってしまう']
        : ['健康な人の数が圧倒的に多いので、わずかな誤判定が本当の患者より多くなる'],
        a * prsCue(p, 0.5, 0.85) * 0.9);
    }
  }

  /* 1000人のドット格子（病気10人＝朱、健康990人＝グレー）と検査の前提カード */
  function prs4DotsDraw(a, p) {
    var b = prsBox();
    var as = prsAs(), vs = prsVal();
    var narrow = prsNarrow();
    var hb = prsHeading('千人に十人。全体の内訳から見る', a * 0.95, H * 0.05);
    var total = 1000, nSick = 10, sickFrom = total - nSick;
    var g = prs4GridGeo(narrow ? 0.94 : 0.60);
    var top = hb + as * 1.3;
    if (g.y0 < top) g.y0 = top;
    g.y1 = g.y0 + g.gh;
    var i, c, r, x, y;

    /* 健康な人を先に、病気の10人をあとから浮かび上がらせる */
    for (i = 0; i < total; i++) {
      var isSick = i >= sickFrom;
      var on = isSick
        ? prsCue(p, 0.58 + (i - sickFrom) * 0.02, 0.70 + (i - sickFrom) * 0.02)
        : prsCue(p, 0.02, 0.55);
      if (on <= 0.01) continue;
      c = i % g.cols;
      r = Math.floor(i / g.cols);
      x = g.x0 + c * g.cw;
      y = g.y0 + r * g.cw;
      prsBar(x + g.cw * 0.12, y + g.cw * 0.12, g.cw * 0.76, g.cw * 0.76,
        isSick ? 'rgba(217,78,65,0.85)' : 'rgba(34,34,34,0.18)', a * on);
    }
    ctx.save();
    ctx.globalAlpha = a * 0.16;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 1;
    ctx.strokeRect(g.x0, g.y0, g.gw, g.gh);
    ctx.restore();

    var rows = [
      { col: 'rgba(217,78,65,0.85)', t: '病気の人：10人', tc: C.verm },
      { col: 'rgba(34,34,34,0.18)', t: '健康な人：990人', tc: C.ink },
      { col: 'rgba(217,78,65,0.45)', t: '感度 90%（病気→陽性）', tc: C.verm },
      { col: 'rgba(43,91,132,0.45)', t: '誤陽性 5%（健康→陽性）', tc: C.indigo }
    ];

    if (!narrow) {
      text('1マス ＝ 1人（1000人）', (g.x0 + g.x1) / 2, g.y0 - as * 1.3, {
        size: as, weight: 700, alpha: a * 0.95, maxWidth: g.gw
      });
      var cx0 = g.x1 + W * 0.045;
      var cardW = Math.max(120, b.x1 - cx0);
      var cardH = as * 2.3 * rows.length + as * 3.6;
      ctx.save();
      ctx.globalAlpha = a * 0.85;
      ctx.strokeStyle = 'rgba(34,34,34,0.24)';
      ctx.lineWidth = Math.max(1, 1.1 * fx());
      roundRectPath(cx0, g.y0, cardW, cardH, Math.min(9, cardW * 0.04));
      ctx.stroke();
      ctx.restore();
      text('検査の前提', cx0 + cardW / 2, g.y0 + as * 1.8, {
        size: Math.max(11, vs * 0.92), weight: 700, alpha: a, maxWidth: cardW * 0.9
      });
      for (i = 0; i < rows.length; i++) {
        var ry = g.y0 + as * 4.2 + i * as * 2.3;
        prsBar(cx0 + as * 0.9, ry - as * 0.45, as * 0.9, as * 0.9, rows[i].col, a);
        text(rows[i].t, cx0 + as * 2.5, ry, {
          size: as, align: 'left', color: rows[i].tc, alpha: a, maxWidth: cardW - as * 3.2
        });
      }
    } else {
      var cy0 = g.y1 + as * 2.6;
      var cw2 = b.x1 - b.x0 - W * 0.02;
      var cx2 = b.x0 + W * 0.01;
      var ch2 = as * 2.3 * rows.length + as * 3.4;
      ctx.save();
      ctx.globalAlpha = a * 0.85;
      ctx.strokeStyle = 'rgba(34,34,34,0.24)';
      ctx.lineWidth = Math.max(1, 1.1 * fx());
      roundRectPath(cx2, cy0, cw2, ch2, Math.min(8, cw2 * 0.03));
      ctx.stroke();
      ctx.restore();
      text('検査の前提', cx2 + cw2 / 2, cy0 + as * 1.6, {
        size: Math.max(11, vs * 0.92), weight: 700, alpha: a, maxWidth: cw2 * 0.9
      });
      for (i = 0; i < rows.length; i++) {
        var ry2 = cy0 + as * 4.0 + i * as * 2.3;
        prsBar(cx2 + as * 1.0, ry2 - as * 0.45, as * 0.9, as * 0.9, rows[i].col, a);
        text(rows[i].t, cx2 + as * 2.6, ry2, {
          size: as, align: 'left', color: rows[i].tc, alpha: a, maxWidth: cw2 - as * 3.4
        });
      }
    }

    prsCaption(prsNarrow()
      ? ['千人に十人。だから健康な人は990人もいる']
      : ['千人に十人。健康な人が990人もいることが、次の計算の出発点になる'],
      a * prsCue(p, 0.55, 0.85) * 0.9);
  }

  /* 陽性59人の内訳（本当の陽性9人 / 誤陽性 約50人）と 9÷59≒15% の直感バー */
  function prs4CountDraw(a, p) {
    var b = prsBox();
    var as = prsAs(), vs = prsVal();
    var narrow = prsNarrow();
    var hb = prsHeading('陽性でも、本当に病気は15%ほど', a * 0.95, H * 0.05);
    var rowW = b.x1 - b.x0;
    var colC = [b.x0 + rowW * 0.27, b.x0 + rowW * 0.73];
    var statY = hb + as * (narrow ? 3.4 : 4.4);
    var stats = [
      { v: '9人', c: '病気で正しく陽性', color: C.verm },
      { v: '約50人', c: '健康なのに誤って陽性', color: C.indigo }
    ];
    var i;
    for (i = 0; i < 2; i++) {
      var rv = prsCue(p, 0.04 + i * 0.08, 0.26 + i * 0.08);
      if (rv <= 0.01) continue;
      text(stats[i].v, colC[i], statY, {
        size: Math.max(14, vs * 1.6), weight: 700, color: stats[i].color,
        alpha: a * rv, maxWidth: rowW * 0.42
      });
      text(stats[i].c, colC[i], statY + as * 2.4, {
        size: as, alpha: a * rv * 0.95, maxWidth: rowW * 0.44
      });
    }

    var tp = 9, posN = 59;
    var barX = b.x0 + rowW * (narrow ? 0.04 : 0.08);
    var barW = rowW * (narrow ? 0.92 : 0.84);
    var barH = Math.max(24, Math.min(H * 0.075, 72));
    var barTop = statY + as * (narrow ? 7.6 : 6.8);
    var reveal = prsCue(p, 0.20, 0.58);
    var tpW = barW * tp / posN;

    /* 全体（陽性59人）を薄く、本当に病気の9人を朱で */
    prsBar(barX, barTop, barW, barH, 'rgba(43,91,132,0.16)', a * reveal);
    prsBar(barX, barTop, tpW * reveal, barH, 'rgba(217,78,65,0.62)', a * reveal);
    inkPts([[barX, barTop], [barX + barW, barTop],
      [barX + barW, barTop + barH], [barX, barTop + barH], [barX, barTop]], {
      color: C.ink, width: Math.max(1.1, 1.3 * fx()), jitter: 0.16, seed: 417,
      alpha: a * reveal * 0.7
    });
    if (reveal > 0.01) {
      text('9人', barX + tpW / 2, barTop - as * 1.5, {
        size: as, weight: 700, color: C.verm, alpha: a * reveal, maxWidth: tpW * 1.8
      });
      text('約50人', barX + tpW + (barW - tpW) / 2, barTop - as * 1.5, {
        size: as, weight: 700, color: C.indigo, alpha: a * reveal, maxWidth: (barW - tpW) * 0.9
      });
    }
    text('陽性 59人（9人 ＋ 約50人）', barX + barW / 2, barTop + barH + as * 1.7, {
      size: as, weight: 700, alpha: a * reveal * 0.95, maxWidth: barW
    });

    var da = prsCue(p, 0.48, 0.78);
    pill(['9 ÷ 59 ≒ 15%'], W / 2, barTop + barH + as * (narrow ? 5.8 : 5.4), {
      size: as * 1.08, alpha: a * da, maxW: Math.min(W * 0.86, 480),
      border: 'rgba(217,78,65,.42)'
    });

    prsCaption(prsNarrow()
      ? ['陽性が出ても、本当に病気は15%ほど']
      : ['陽性が出ても、本当に病気なのはおよそ15%だけ'], a * prsCue(p, 0.60, 0.9) * 0.9);
  }

  function prs4UpdateDraw(a, p) {
    var b = prsBox();
    var as = prsAs(), vs = prsVal();
    var narrow = prsNarrow();
    var hb = prsHeading('「もともとの珍しさ」で、確率は見直される', a * 0.95, H * 0.05);
    var wide = !narrow;
    var top = hb + as * 2.0;
    var gx0 = b.x0 + W * (wide ? 0.09 : 0.10);
    var gx1 = wide ? b.x0 + (b.x1 - b.x0) * 0.60 : b.x1 - W * 0.02;
    var gy0 = top + as * 2.2;
    var gy1 = wide ? Math.min(b.y1 - H * 0.02, gy0 + H * 0.32)
      : top + (b.y1 - top) * 0.52;
    if (gy1 < gy0 + 50) gy1 = gy0 + 50;
    var i;

    /* 軸 */
    inkPts([[gx0, gy1], [gx1, gy1]], {
      color: C.ink, width: Math.max(1.1, 1.3 * fx()), jitter: 0.18, seed: 371, alpha: a * 0.8
    });
    inkPts([[gx0, gy1], [gx0, gy0 - as * 0.4]], {
      color: C.ink, width: Math.max(1.1, 1.3 * fx()), jitter: 0.18, seed: 372, alpha: a * 0.8
    });
    var yt = [0, 0.5, 1];
    for (i = 0; i < yt.length; i++) {
      var yy = gy1 - (gy1 - gy0) * yt[i];
      inkPts([[gx0 - as * 0.32, yy], [gx0 + as * 0.26, yy]], {
        color: C.ink, width: 1, jitter: 0, seed: 376 + i, alpha: a * 0.42
      });
      text((yt[i] * 100) + '%', gx0 - as * 0.55, yy, {
        size: as, align: 'right', alpha: a * 0.82, maxWidth: 36
      });
    }
    var xt = [5, 100, 200];
    for (i = 0; i < xt.length; i++) {
      var xx = gx0 + (gx1 - gx0) * (xt[i] - 5) / 195;
      inkPts([[xx, gy1], [xx, gy1 + as * 0.34]], {
        color: C.ink, width: 1, jitter: 0, seed: 380 + i, alpha: a * 0.4
      });
      text(String(xt[i]), xx, gy1 + as * 1.25, {
        size: as, alpha: a * 0.82, maxWidth: 40
      });
    }
    text('1000人中の病人数', (gx0 + gx1) / 2, gy1 + as * 2.8, {
      size: as, alpha: a * 0.72, maxWidth: gx1 - gx0
    });

    /* 曲線：珍しいほど、陽性でも本当に病気の割合は低い */
    var pts = [];
    for (i = 0; i <= 40; i++) {
      var Dv = 5 + 195 * i / 40;
      pts.push([gx0 + (gx1 - gx0) * i / 40, gy1 - (gy1 - gy0) * prs4Mix(Dv).ppv]);
    }
    inkPts(pts, {
      color: C.verm, width: Math.max(1.6, 2.0 * fx()), jitter: 0.18, seed: 385, alpha: a
    });

    var marks = [10, 50, 150];
    var dy = [-as * 1.7, -as * 1.7, as * 1.9];
    for (i = 0; i < marks.length; i++) {
      var rv = prsCue(p, 0.10 + i * 0.18, 0.34 + i * 0.18);
      if (rv <= 0.01) continue;
      var Dm = marks[i];
      var mx = gx0 + (gx1 - gx0) * (Dm - 5) / 195;
      var my = gy1 - (gy1 - gy0) * prs4Mix(Dm).ppv;
      prsDot(mx, my, Math.max(2.2, 2.8 * fx()), C.verm, a * rv);
      text(Dm + '人 → ' + Math.round(prs4Mix(Dm).ppv * 100) + '%',
        mx, my + dy[i], {
          size: as, color: C.verm, weight: 700, alpha: a * rv, maxWidth: W * 0.3
        });
    }

    /* 右（狭幅は下）：見直しの使い道 */
    var cards = [
      { t: '迷惑メールの自動判定', s: '「当選」の言葉だけで決めず、普段の頻度も合わせる' },
      { t: 'AI の予測の調整', s: 'めったにない答えほど、自信を割り引いて出す' }
    ];
    var cy0 = wide ? gy0 + H * 0.03 : gy1 + as * 5.0;
    var cardX = wide ? b.x0 + (b.x1 - b.x0) * 0.66 : b.x0 + W * 0.01;
    var cardW = wide ? b.x1 - cardX : b.x1 - b.x0 - W * 0.02;
    var cardH = wide ? Math.min(H * 0.14, 90) : Math.min(H * 0.11, (b.y1 - cy0) / 2 - H * 0.02);
    for (i = 0; i < 2; i++) {
      if (cardH < 26) break;
      var ra = prsCue(p, 0.45 + i * 0.16, 0.68 + i * 0.16);
      if (ra <= 0.01) continue;
      var cy = cy0 + i * (cardH + H * 0.025);
      ctx.save();
      ctx.globalAlpha = a * ra * 0.85;
      ctx.strokeStyle = 'rgba(34,34,34,.20)';
      ctx.lineWidth = Math.max(1, 1.1 * fx());
      roundRectPath(cardX, cy, cardW, cardH, Math.min(8, cardW * 0.03));
      ctx.stroke();
      ctx.restore();
      text(cards[i].t, cardX + cardW * 0.5, cy + cardH * 0.30, {
        size: Math.max(11, vs * 0.92), weight: 700, alpha: a * ra, maxWidth: cardW * 0.92
      });
      text(cards[i].s, cardX + cardW * 0.5, cy + cardH * 0.68, {
        size: as, alpha: a * ra * 0.92, color: C.light, maxWidth: cardW * 0.92
      });
    }

    prsCaption(prsNarrow()
      ? ['珍しさが変われば、同じ検査でも意味が変わる']
      : ['検査の正確さだけでなく「もともとの珍しさ」も合わせて、確率を見直す'],
      a * prsCue(p, 0.6, 0.9) * 0.9);
  }

  function prs4Draw(a) {
    if (a <= 0.01) return;
    var step = S.prs4Step | 0;
    var p = S.prs4P || 0;
    if (step === 0) prs4DotsDraw(a, p);
    else if (step === 1) prs4CountDraw(a, p);
    else if (step === 2) prs4RareDraw(a, p, true);
    else prs4UpdateDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 5：まとめ                                                     */
  /* ================================================================== */
  function prs5Enter(step) {
    prsEnter(5);
    prs5Reset();
    S.prs5Step = step;
    S.prs5P = 0;
  }
  function prs5Tick(step, ms) {
    S.prs5Step = step;
    S.prs5P = clamp(ms / (P5_DUR[step] || 9500), 0, 1);
  }

  function prs5Glyph(kind, x, y, s, alpha) {
    if (alpha <= 0.01) return;
    var i;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = Math.max(1.1, 1.3 * fx());
    ctx.lineCap = 'round';
    if (kind === 0) {
      /* 鍵のかかったスマホ（暗証番号）：本体と鍵穴 */
      roundRectPath(x - s * 0.52, y - s * 0.62, s * 1.04, s * 1.24, s * 0.16);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y - s * 0.10, s * 0.22, Math.PI, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x, y + s * 0.02);
      ctx.lineTo(x, y + s * 0.30);
      ctx.stroke();
    } else if (kind === 1) {
      /* くじ・保険：コインと、のこぎり状の損益 */
      ctx.beginPath();
      ctx.arc(x - s * 0.30, y + s * 0.26, s * 0.30, 0, PRS_TAU);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x - s * 0.30, y + s * 0.26, s * 0.15, 0, PRS_TAU);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + s * 0.06, y + s * 0.52);
      ctx.lineTo(x + s * 0.30, y - s * 0.20);
      ctx.lineTo(x + s * 0.50, y + s * 0.10);
      ctx.lineTo(x + s * 0.72, y - s * 0.46);
      ctx.stroke();
    } else {
      /* 検査：点の格子のうち1つが朱 */
      for (i = 0; i < 16; i++) {
        var gx = x + ((i % 4) - 1.5) * s * 0.36;
        var gy = y + (Math.floor(i / 4) - 1.5) * s * 0.36;
        prsDot(gx, gy, Math.max(1.5, s * 0.075), i === 6 ? C.verm : C.ink, alpha * 0.75);
      }
    }
    ctx.restore();
  }

  function prs5Card(x, y, w, h, title, sub, kind, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = 'rgba(34,34,34,0.24)';
    ctx.lineWidth = Math.max(1, 1.1 * fx());
    roundRectPath(x, y, w, h, Math.min(10, w * 0.05));
    ctx.stroke();
    ctx.restore();
    var gs = Math.min(w, h) * 0.24;
    prs5Glyph(kind, x + w * 0.17, y + h * 0.40, gs, alpha);
    text(title, x + w * 0.32, y + h * 0.36, {
      size: Math.max(11, Math.min(prsTitle(), w * 0.14)), weight: 700,
      align: 'left', alpha: alpha, maxWidth: w * 0.64
    });
    text(sub, x + w * 0.32, y + h * 0.68, {
      size: prsNote(), align: 'left', alpha: alpha * 0.9, color: C.light, maxWidth: w * 0.64
    });
  }

  function prs5RecapDraw(a, p) {
    var narrow = prsNarrow();
    var hb = prsHeading('3つの場面、1つの道具', a * 0.95, H * 0.055);
    var i;
    var titles = ['パスワードの安全', 'くじ・保険・仕入れ', '検査結果のワナ'];
    var subs = ['通り数で守る', '期待値で損得を見る', '珍しさで見直す'];
    if (narrow) {
      var cw = W * 0.86, chh = H * 0.145, gap = H * 0.028;
      var y0 = Math.max(hb + H * 0.03, H * 0.24);
      for (i = 0; i < 3; i++) {
        prs5Card(W * 0.07, y0 + i * (chh + gap), cw, chh, titles[i], subs[i], i,
          a * prsCue(p, 0.10 + i * 0.16, 0.34 + i * 0.16));
      }
    } else {
      var gapX = W * 0.018;
      var cardW = (W * 0.88 - gapX * 2) / 3;
      var cardH = H * 0.30;
      var cy0 = Math.max(hb + H * 0.04, H * 0.28);
      for (i = 0; i < 3; i++) {
        prs5Card(W * 0.06 + i * (cardW + gapX), cy0, cardW, cardH, titles[i], subs[i], i,
          a * prsCue(p, 0.10 + i * 0.16, 0.34 + i * 0.16));
      }
    }
    prsCaption(['すべて、偶然を見通す確率の力'],
      a * prsCue(p, 0.55, 0.85) * 0.9);
  }

  function prs5CloseDraw(a, p) {
    var narrow = prsNarrow();
    var as = prsAs(), vs = prsVal();
    prsHeading('偶然を見通して、賢く判断する', a * 0.95, H * 0.06);

    var cx = W * (narrow ? 0.30 : 0.24);
    var cy = H * (narrow ? 0.50 : 0.52);
    var R = Math.min(W * (narrow ? 0.15 : 0.095), H * (narrow ? 0.13 : 0.19));
    var i, u;

    var circ = [];
    for (i = 0; i <= 52; i++) {
      u = i / 52 * PRS_TAU;
      circ.push([cx + Math.cos(u) * R, cy + Math.sin(u) * R]);
    }
    inkPts(circ, { color: C.ink, width: Math.max(1.3, 1.6 * fx()), jitter: 0.22, seed: 601, alpha: a });

    /* 右半分（表）をうっすら塗る */
    ctx.save();
    ctx.globalAlpha = a * 0.14;
    ctx.fillStyle = C.verm;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, R, -Math.PI / 2, Math.PI / 2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    text('表', cx + R * 0.46, cy, {
      size: Math.max(11, vs * 0.95), weight: 700, color: C.verm, alpha: a, maxWidth: R
    });
    text('裏', cx - R * 0.46, cy, {
      size: Math.max(11, vs * 0.95), weight: 700, color: C.ink, alpha: a * 0.8, maxWidth: R
    });
    var ra = prsCue(p, 0.15, 0.5);
    prsChip(cx, cy + R + as * 2.2, Math.min(R * 2.6, W * 0.62), Math.max(22, as * 2.0),
      'たくさん投げると 0.5 に落ち着く',
      { alpha: a * ra, size: as, color: C.ink, stroke: 'rgba(34,34,34,.3)' });

    var tx = narrow ? W / 2 : W * 0.52;
    var ty = narrow ? cy + R + as * 6.0 : cy - as * 3.0;
    var lines = narrow
      ? ['確率は、先が読めない世界で', '冷静にベストな判断をする道具']
      : ['確率は、先が読めない世界で', '冷静にベストな判断をするための道具'];
    var ta = prsCue(p, 0.35, 0.7);
    for (i = 0; i < lines.length; i++) {
      text(lines[i], tx, ty + i * prsTitle() * 1.7, {
        size: Math.max(13, prsTitle() * 0.98), weight: 700, alpha: a * ta,
        maxWidth: narrow ? W * 0.9 : W * 0.44
      });
    }

    prsCaption(['詳しい計算の仕方は、これから学べば大丈夫'], a * 0.9);
  }

  function prs5Draw(a) {
    if (a <= 0.01) return;
    var step = S.prs5Step | 0;
    var p = S.prs5P || 0;
    if (step === 0) prs5RecapDraw(a, p);
    else prs5CloseDraw(a, p);
  }

  /* ================================================================== */
  /* 体験（prs_ev / prs_rare）の状態とプロンプト                          */
  /* ================================================================== */
  function prsSetPct(v) {
    var d = Math.round(clamp(v, 5, 40) / 5) * 5;
    S.prsP = d;
    if (nValue) nValue.textContent = d + '%';
  }
  function prsSetSick(v) {
    var d = Math.round(clamp(v, 5, 200) / 5) * 5;
    S.prsD = d;
    if (nValue) nValue.textContent = String(d);
  }

  function prsEvText() {
    var pct = clamp(S.prsP | 0, 5, 40);
    var E = 1000 * pct / 100;
    return '当たり ' + pct + '% ／ 平均 ' + Math.round(E) + '円（参加費 200円）';
  }
  function prsRareText() {
    var D = clamp(S.prsD | 0, 5, 200);
    var m = prs4Mix(D);
    return '病気 ' + D + '人／1000人 ／ 陽性→本当に病気 ' + Math.round(m.ppv * 100) + '%';
  }

  function prsSyncEv() {
    if (!readoutEl) return;
    var pct = clamp(S.prsP | 0, 5, 40);
    var E = 1000 * pct / 100;
    var d = E - 200;
    var tail = d < 0 ? '（平均が参加費より ' + Math.abs(Math.round(d)) + '円少ない）'
      : (d > 0 ? '（平均が参加費より ' + Math.round(d) + '円多い）' : '（ちょうど損得ゼロ）');
    var want = '当たり ' + pct + '% ／ 平均 ' + Math.round(E) + '円' + tail;
    if (readoutEl.textContent !== want) readoutEl.textContent = want;
  }
  function prsSyncRare() {
    if (!readoutEl) return;
    var D = clamp(S.prsD | 0, 5, 200);
    var m = prs4Mix(D);
    var want = '病気 ' + D + '人／1000人 ／ 陽性→本当に病気 ' + Math.round(m.ppv * 100) + '%';
    if (readoutEl.textContent !== want) readoutEl.textContent = want;
  }

  var PRS_PROMPTS = {
    prs_ev: {
      title: '当たり確率を動かして、損得の分かれ目を探そう',
      hint: 'スライダー（または ← → キー）で当たり確率を動かすと、1回あたりの戻りの平均（期待値）が変わります。平均が参加費の200円とちょうどつり合うのは、当たり確率20%のときです。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: '当たり確率',
        min: 5, max: 40, step: 5,
        get: function () { return S.prsP | 0; },
        set: function (v) { prsSetPct(v); },
        format: function (v) { return String(Math.round(v)); },
        valueText: function () { return prsEvText(); }
      },
      onShow: function () {
        if (nValue) nValue.textContent = (S.prsP | 0) + '%';
      },
      readout: function () { prsSyncEv(); }
    },
    prs_rare: {
      title: '病気の人数を動かして、的中率の変化を見よう',
      hint: 'スライダー（または ← → キー）で1000人中の病気の人数を動かすと、陽性が出たときに本当に病気である確率が変わります。珍しい病気ほど、この確率は低くなります。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: '病気の人数（1000人中）',
        min: 5, max: 200, step: 5,
        get: function () { return S.prsD | 0; },
        set: function (v) { prsSetSick(v); },
        format: function (v) { return String(Math.round(v)); },
        valueText: function () { return prsRareText(); }
      },
      onShow: function () {
        if (nValue) nValue.textContent = String(S.prsD | 0);
      },
      readout: function () { prsSyncRare(); }
    }
  };

  /* ================================================================== */
  /* 14ステップ                                                          */
  /* ================================================================== */
  var STEPS_PROB_STD = [
    /* ---- Scene 1：確率ってざっくり何？ ---- */
    {
      id: 'prs1-def', unit: 'prob_std', scene: 1, dur: 10500, voiceAt: 0.25,
      speech: '確率は、ざっくり言うと「一回ごとは運まかせでも、たくさんくり返したときにどれくらい起きるか」を見通して、賢く判断するための道具です。',
      enter: function () { prs1Enter(0); },
      tick: function (p, ms) { prs1Tick(0, ms); }
    },
    {
      id: 'prs1-law', unit: 'prob_std', scene: 1, dur: 10000, voiceAt: 0.25,
      speech: 'コインを十回投げただけでは表の割合はバラつきますが、百回、五百回と増やすと不思議なくらい半分に落ち着きます。未来を百パーセント当てる魔法ではなく、損をしないための目安なんです。',
      enter: function () { prs1Enter(1); },
      tick: function (p, ms) { prs1Tick(1, ms); }
    },
    {
      id: 'prs1-bridge', unit: 'prob_std', scene: 1, dur: 7000, voiceAt: 0.25,
      speech: '複雑な計算の公式は今は知らなくて大丈夫。「たくさん起きたときの割合と通り数を見通す」とだけ知っていれば、世の中の役立ち方が見えてきます。',
      enter: function () { prs1Enter(2); },
      tick: function (p, ms) { prs1Tick(2, ms); }
    },
    /* ---- Scene 2：パスワードの安全を守る「何通りあるか」 ---- */
    {
      id: 'prs2-pass', unit: 'prob_std', scene: 2, dur: 10000, voiceAt: 0.25,
      speech: 'スマホの暗証番号の安全も、全部で何通りあるかの掛け算で決まります。数字四桁なら一万通りしかありませんが、英数字と記号を十二桁にすると天文学的な数になり、総当たりではほぼ破れなくなるんです。',
      enter: function () { prs2Enter(0); },
      tick: function (p, ms) { prs2Tick(0, ms); }
    },
    {
      id: 'prs2-branch', unit: 'prob_std', scene: 2, dur: 9500, voiceAt: 0.25,
      speech: '色の選び方、パスワードの文字数、通信の暗号まで。全部で何通りあるかを知れば「偶然当たってしまう確率がどれほど低いか」をはっきり確かめられます。',
      enter: function () { prs2Enter(1); },
      tick: function (p, ms) { prs2Tick(1, ms); }
    },
    /* ---- Scene 3：くじ・保険・仕入れの損得を見抜く ---- */
    {
      id: 'prs3-ev', unit: 'prob_std', scene: 3, dur: 10000, voiceAt: 0.25,
      speech: '一回二百円で、十パーセントの確率で千円が当たるくじ。何回も引いたときに一回あたり平均いくら戻るかを表すのが期待値です。千円掛ける十パーセントで百円なので、続けるほど損をします。',
      enter: function () { prs3Enter(0); },
      tick: function (p, ms) { prs3Tick(0, ms); }
    },
    {
      id: 'prs3-play', unit: 'prob_std', scene: 3, dur: 7000, voiceAt: 0.25,
      interactive: true, interactiveKind: 'prs_ev',
      speech: '当たる確率を動かして、戻ってくる平均が参加費の二百円とちょうどつり合うラインを探してみましょう。',
      enter: function () { prs3Enter(1); },
      tick: function (p, ms) { prs3Tick(1, ms); }
    },
    {
      id: 'prs3-use', unit: 'prob_std', scene: 3, dur: 12000, voiceAt: 0.25,
      speech: 'たとえば「二割で千円」と「二パーセントで一万円」のくじは、平均の戻りはどちらも同じ二百円です。でも後者は九十八パーセントがハズレで結果のブレがずっと大きくなります。保険料の設計やお店の仕入れでは、平均だけでなくこのブレの大きさも見て判断しているんです。',
      enter: function () { prs3Enter(2); },
      tick: function (p, ms) { prs3Tick(2, ms); }
    },
    /* ---- Scene 4：検査結果のワナを見抜く「もともとの珍しさ」 ---- */
    {
      id: 'prs4-rare1', unit: 'prob_std', scene: 4, dur: 11000, voiceAt: 0.25,
      speech: 'とても珍しい病気の検査で「陽性」が出たとき、本当に病気の確率はどれくらいでしょう。たとえば千人の中に病気の人は十人だけ、健康な人は九百九十人いて、健康な人の五パーセントが誤って陽性になる検査だとします。',
      enter: function () { prs4Enter(0); },
      tick: function (p, ms) { prs4Tick(0, ms); }
    },
    {
      id: 'prs4-rare2', unit: 'prob_std', scene: 4, dur: 11500, voiceAt: 0.25,
      speech: '病気の十人のうち正しく陽性になるのは九人。一方、健康な九百九十人の五パーセント、およそ五十人も誤って陽性になってしまいます。つまり陽性全体およそ五十九人のうち、本当に病気の人はわずか十五パーセントほどなんです。',
      enter: function () { prs4Enter(1); },
      tick: function (p, ms) { prs4Tick(1, ms); }
    },
    {
      id: 'prs4-play', unit: 'prob_std', scene: 4, dur: 7000, voiceAt: 0.25,
      interactive: true, interactiveKind: 'prs_rare',
      speech: '千人あたりの病気の人数を動かして、陽性が出たときに本当に病気である確率がどう変わるか確かめてみましょう。',
      enter: function () { prs4Enter(2); },
      tick: function (p, ms) { prs4Tick(2, ms); }
    },
    {
      id: 'prs4-update', unit: 'prob_std', scene: 4, dur: 9500, voiceAt: 0.25,
      speech: '検査の正確さだけでなく「もともとの珍しさ」も合わせて確率を見直す。この考え方は医療の診断だけでなく、迷惑メールの自動判定やAIの予測精度も高めているんです。',
      enter: function () { prs4Enter(3); },
      tick: function (p, ms) { prs4Tick(3, ms); }
    },
    /* ---- Scene 5：まとめ ---- */
    {
      id: 'prs5-recap', unit: 'prob_std', scene: 5, dur: 9500, voiceAt: 0.25,
      speech: 'パスワードの安全を守ることも、保険や仕入れの損得を見抜くことも、検査結果のワナを見抜くことも。すべて偶然を見通す確率の力でした。',
      enter: function () { prs5Enter(0); },
      tick: function (p, ms) { prs5Tick(0, ms); }
    },
    {
      id: 'prs5-close', unit: 'prob_std', scene: 5, dur: 7000, voiceAt: 0.25,
      speech: '詳しい計算の仕方はこれから学べば大丈夫。確率は、先が読めない世界で冷静にベストな判断をするための道具です。',
      enter: function () { prs5Enter(1); },
      tick: function (p, ms) { prs5Tick(1, ms); }
    }
  ];

  /* ================================================================== */
  /* 高校数学メモ（シーンごとに平易なひとこと）                            */
  /* ================================================================== */
  var PRS_MATH_NOTES = {
    1: {
      title: '確率は「たくさんくり返したときの割合」',
      eqs: '確率 p ＝ たくさん試したときの、起きた回数 ÷ 試した回数\n（コイン：500回でおよそ 250回 → 0.5）',
      body: '回数が少ないうちはブレますが、増やすほど割合は一定の値に近づきます。この落ち着く先が確率です。'
    },
    2: {
      title: '場合の数は「かけ算」で数える',
      eqs: '全部の通り数 ＝ 選択肢1 × 選択肢2 × …\n数字4桁：10 × 10 × 10 × 10 ＝ 10⁴通り',
      body: '通り数が多いほど、偶然ぴったり当たる確率は小さくなります。パスワードの強さはこの数で決まります。'
    },
    3: {
      title: '期待値 ＝ 金額 × 確率 の合計',
      eqs: '期待値 ＝ 1,000円 × 10% ＋ 0円 × 90% ＝ 100円\n損得 ＝ 期待値 − 参加費',
      body: '1回ごとの結果は偶然でも、何度も続けたときの1回あたりの平均は期待値に近づきます。'
    },
    4: {
      title: 'もともとの珍しさで、確率は見直される',
      eqs: '陽性の中で本当に病気の割合\n＝ 本当の患者 ÷ 陽性が出た全員\n＝ 9 ÷ (9 ＋ 49.5) ≒ 15%',
      body: '珍しいものほど、わずかな誤判定の人数が本当の患者を上回ります。検査の精度だけでは判断できません。'
    },
    5: {
      title: '確率は「判断のための道具」',
      eqs: '通り数 → 偶然の低さ\n期待値 → 長い目で見た損得\n珍しさ → 結果の意味の見直し',
      body: 'どれも「たくさん起きたらどうなるか」を見通す見方です。未来を当てるのではなく、損をしない判断に使います。'
    }
  };

  /* ================================================================== */
  /* ミッション（体験のお題）                                             */
  /* ================================================================== */
  var PRS_MISSION_GOALS = {
    prs_ev: {
      goal: 'お題：当たり確率を動かして、平均の戻りが参加費200円とちょうどつり合う確率を探そう',
      clearText: 'クリア！当たり20%で平均200円、ちょうど損得ゼロになった！',
      check: function () { return Math.abs((S.prsP | 0) - 20) <= 2; }
    },
    prs_rare: {
      goal: 'お題：病気の人数を動かして、陽性なのに本当に病気の割合が50%を超える条件を探そう',
      clearText: 'クリア！珍しさが和らぐと、的中率は50%を超える！',
      check: function () { return prs4Mix(S.prsD).ppv >= 0.5; }
    }
  };

  /* ================================================================== */
  /* 登録                                                                */
  /* ================================================================== */
  prsResetAll();

  registerExternalUnit({
    key: 'prob_std',
    order: 8,
    hiddenCard: true,
    title: '確率 — 偶然の世界を見通して賢く判断する道具',
    short: '確率',
    sub: '— たくさんくり返したときの割合を見通す',
    sceneTitles: {
      1: '確率ってざっくり何？',
      2: 'パスワードの安全を守る「何通りあるか」',
      3: 'くじ・保険・仕入れの損得を見抜く',
      4: '検査結果のワナを見抜く「もともとの珍しさ」',
      5: 'まとめ：偶然にだまされないための判断基準'
    },
    total: 5,
    endTitle: '偶然にだまされないための判断基準',
    endText: 'パスワードの安全を守ることも、保険や仕入れの損得を見抜くことも、検査結果のワナを見抜くことも。すべて偶然を見通す確率の力でした。',
    canvasLabel: '紙に描いた手描き風のアニメーション。コインを投げた回数と表の割合の折れ線、10回と100回と500回の比較、割合と通り数のカード、暗証番号と長いパスワードの通り数の棒、色の選び方と暗号の例、くじの期待値の棒、当たり確率を動かす体験、コツコツ型と一発勝負型のブレの比較、1000人の点の格子と検査の前提カード、本当の陽性9人と誤陽性約50人の内訳バー、病人数を動かす体験、珍しさと的中率の曲線、まとめの3枚のカードを5つのシーンで表示します。',
    /* 厳密版（prob）の事例図鑑アイコンを遅延参照する（未登録なら null） */
    exGlyph: function (a, b, c, d, e) {
      return UNITS.prob && UNITS.prob.exGlyph ? UNITS.prob.exGlyph(a, b, c, d, e) : null;
    },
    steps: STEPS_PROB_STD,
    audioMs: STD_AUDIO_MS,
    prompts: PRS_PROMPTS,
    mathNotes: PRS_MATH_NOTES,
    missionGoals: PRS_MISSION_GOALS,
    draw: function () {
      if (S.prs1A > 0.01) prs1Draw(S.prs1A);
      if (S.prs2A > 0.01) prs2Draw(S.prs2A);
      if (S.prs3A > 0.01) prs3Draw(S.prs3A);
      if (S.prs4A > 0.01) prs4Draw(S.prs4A);
      if (S.prs5A > 0.01) prs5Draw(S.prs5A);
    },
    resetState: function () { prsResetAll(); },
    resetStep: function (st) { prsResetStep(st); },
    alphas: [
      ['prs1A', 'prs1AT'], ['prs2A', 'prs2AT'], ['prs3A', 'prs3AT'],
      ['prs4A', 'prs4AT'], ['prs5A', 'prs5AT']
    ]
  });
}());
