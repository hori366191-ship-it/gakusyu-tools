/* ================================================================== */
/* 単元8「確率 — 不確かさを数字で読む」(key: prob)                      */
/*   設計書: docs/数学は世の中でどのように使われるか 残り単元/8_ai.md    */
/*   状態はすべて S.pr* （resetState で毎回初期化する）                 */
/*   23ステップ / 6シーン / 体験3つ（prn・prb・pre）                     */
/*   シークで同じ絵になるよう、乱数は rnd(固定シード) だけを使う。       */
/* ================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------ */
  /* 音声の実測長（round(ファイルサイズ / 12) - 60 ms）                    */
  /*   audio/nemo/pr*.mp3（男声2）から算出。作り直したら更新する。        */
  /* ------------------------------------------------------------------ */
  var PR_AUDIO = {
    'pr1-coin': 8208, 'pr1-law': 18720, 'pr1-play': 6768,
    'pr2-tree': 15312, 'pr2-perm': 28680, 'pr2-pass': 15072, 'pr2-birth': 23664,
    'pr3-test': 23568, 'pr3-bayes': 17664, 'pr3-se': 13872, 'pr3-play': 7512,
    'pr4-ev': 15888, 'pr4-play': 5856, 'pr4-insure': 12432, 'pr4-risk': 18840,
    'pr5-galton': 18936, 'pr5-spread': 20712, 'pr5-monte': 32688,
    'pr6-recap': 12648, 'pr6-kinds-1': 17736, 'pr6-kinds-2': 11208,
    'pr6-many': 29376, 'pr6-close': 9912
  };

  /* 設計尺（tick の進み具合を ms から決めるための定数） */
  var PR1_DUR = [8800, 19300, 7400];
  var PR2_DUR = [15900, 29300, 15700, 24300];
  var PR3_DUR = [24200, 18300, 14500, 8100];
  var PR4_DUR = [16500, 7000, 13000, 19400];
  var PR5_DUR = [19500, 21300, 33300];

  var TAU = Math.PI * 2;

  /* ------------------------------------------------------------------ */
  /* 小道具（手描き風の共通部品）                                          */
  /* ------------------------------------------------------------------ */
  function prNarrow() { return W < 620; }
  function prShort() { return H < 240; }
  /* ステージ内スライダーが出ている間は、その高さぶん下を空ける */
  function prReserve() {
    return (typeof sliderReserve === 'function') ? sliderReserve() : 0;
  }
  function prBox() {
    var n = prNarrow();
    var b = {
      x0: W * (n ? 0.075 : 0.095),
      /* 右下の再生ボタンに図を重ねない */
      x1: (typeof qSafeRight === 'function') ? qSafeRight(W * (n ? 0.925 : 0.93)) : W * 0.93,
      y0: H * (n ? 0.225 : 0.205),
      y1: H - Math.max(18, H * 0.10) - prReserve()
    };
    if (b.y1 < b.y0 + 30) b.y1 = b.y0 + 30;
    return b;
  }
  /* 文字サイズ：軸・注記 11px / 数値 14px / 見出し 16px（1280 幅）を守る */
  function prAxisFs() { return prNarrow() ? Math.max(9.5, 9.9 * fx()) : Math.max(11, 10.2 * fx()); }
  function prNumFs() { return prNarrow() ? Math.max(11, 11.4 * fx()) : Math.max(14, 12.4 * fx()); }
  function prHeadFs() { return prNarrow() ? Math.max(13, 12.2 * fx()) : Math.max(16, 14.2 * fx()); }
  function prRightLimit() { return W - (W < 620 ? 54 : 58); }
  function prRamp(ms, t0, t1) { return clamp((ms - t0) / ((t1 - t0) || 1), 0, 1); }
  function prPct(v, d) { return (v * 100).toFixed(d == null ? 1 : d); }
  function prFmt(v, d) { return v.toFixed(d == null ? 1 : d); }

  function prPoly(pts, a, opt) {
    if (!pts || pts.length < 2 || a <= 0.01) return;
    opt = opt || {};
    inkPts(pts, {
      color: opt.color || C.ink,
      width: opt.width || Math.max(1.4, 1.6 * fx()),
      jitter: opt.jitter == null ? 0.24 : opt.jitter,
      seed: opt.seed || 41,
      alpha: a,
      dash: opt.dash
    });
  }
  function prDot(x, y, r, color, a) {
    if (a <= 0.01 || r <= 0.2) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  function prBar(x, y, w, h, fill, a) {
    if (w <= 0.3 || h <= 0.3 || a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
  }
  function prPolyFill(pts, fill, a) {
    if (!pts || pts.length < 3 || a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  function prChip(cx, cy, w, h, label, opt) {
    opt = opt || {};
    var a = opt.alpha == null ? 1 : opt.alpha;
    if (a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = a;
    roundRectPath(cx - w / 2, cy - h / 2, w, h, Math.min(7, h * 0.28));
    ctx.fillStyle = opt.fill || '#FBF9F2';
    ctx.fill();
    ctx.strokeStyle = opt.stroke || 'rgba(34,34,34,.3)';
    ctx.lineWidth = Math.max(1, 1.15 * fx());
    ctx.stroke();
    ctx.restore();
    text(label, cx, cy + 0.5, {
      size: opt.size || prNumFs(), color: opt.color || C.ink,
      weight: opt.weight || 700, alpha: a, maxWidth: w - 6
    });
  }
  /* 見出し（16px 以上）＋補足の1行 */
  function prHead(a, line1, line2) {
    var fs = prHeadFs();
    var y = Math.max(16, H * 0.078);
    text(line1, W / 2, y, { size: fs, weight: 700, alpha: a, maxWidth: W * 0.92 });
    if (line2 && !prShort()) {
      text(line2, W / 2, y + fs * 1.30, {
        size: prAxisFs(), color: C.light, alpha: a * 0.95, maxWidth: W * 0.92
      });
      return y + fs * 1.30;
    }
    return y;
  }
  function prNote(str, x, y, a, opt) {
    opt = opt || {};
    text(str, x, y, {
      size: opt.size || prAxisFs(),
      color: opt.color || C.light,
      alpha: a * (opt.alpha == null ? 1 : opt.alpha),
      align: opt.align || 'center',
      weight: opt.weight || 600,
      maxWidth: opt.maxWidth || W * 0.44
    });
  }

  /* ================================================================== */
  /* 数値モデル（設計書 §2）                                              */
  /* ================================================================== */
  /* Scene 1：固定シードのコイン投げ列（表=1）。n 回目までの表の割合を事前計算 */
  var PR_COIN = null;
  function prCoinTable() {
    if (PR_COIN) return PR_COIN;
    var heads = [0], prop = [0], h = 0, k;
    for (k = 1; k <= 500; k++) {
      if (rnd(k * 17.3 + 4.1) < 0.5) h++;
      heads.push(h);
      prop.push(h / k);
    }
    PR_COIN = { heads: heads, prop: prop };
    return PR_COIN;
  }
  function prHeads(n) { return prCoinTable().heads[clamp(Math.round(n), 0, 500)]; }
  function prProp(n) { return prCoinTable().prop[clamp(Math.round(n), 0, 500)]; }

  /* Scene 3：検査（感度 90%・偽陽性 5%・1000人中 D 人が有病） */
  function pr3Mix(D) {
    D = clamp(D, 0, 1000);
    var TP = 0.90 * D;
    var FP = 0.05 * (1000 - D);
    var pos = TP + FP;
    return { D: D, TP: TP, FP: FP, pos: pos, ppv: pos > 0 ? TP / pos : 0 };
  }
  /* Scene 4：期待値（賞金1000円・参加費200円・当たり p%） */
  function pr4EV(p) { return 1000 * p / 100; }

  /* Scene 5：二項分布（n 回・p=1/2）とモンテカルロ点 */
  var PR_BINOM = {};
  function prBinom(n) {
    if (PR_BINOM[n]) return PR_BINOM[n];
    var arr = [], k, c;
    for (k = 0; k <= n; k++) {
      /* log で桁落ちを避ける */
      c = 0;
      var j;
      for (j = 0; j < k; j++) c += Math.log((n - j) / (j + 1));
      arr.push(Math.exp(c - n * Math.log(2)));
    }
    PR_BINOM[n] = arr;
    return arr;
  }
  function prMontePt(i) {
    /* 400点で 4×内側/全体 ≈ 3.14 になるよう、固定シードを選んである */
    return [rnd(i * 1.7 + 2.6), rnd(i * 2.3 + 5.9)];
  }

  /* ================================================================== */
  /* 状態のリセット                                                       */
  /* ================================================================== */
  function pr1Reset() { S.pr1Step = 0; S.pr1Ms = 0; S.pr1P = 0; }
  function pr2Reset() { S.pr2Step = 0; S.pr2Ms = 0; S.pr2P = 0; }
  function pr3Reset() { S.pr3Step = 0; S.pr3Ms = 0; S.pr3P = 0; }
  function pr4Reset() { S.pr4Step = 0; S.pr4Ms = 0; S.pr4Prog = 0; }
  function pr5Reset() { S.pr5Step = 0; S.pr5Ms = 0; S.pr5P = 0; }
  function pr6Reset() {
    S.pr6 = {
      step: 0, ms: 0,
      dot: [0, 0, 0, 0, 0, 0], cur: -1,
      typeOn: [0, 0, 0, 0, 0], typeLit: [1, 1, 1, 1, 1],
      ex: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      exLit: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      baseA: 1, kindsA: 0, gridA: 0, closeA: 0, tan: 0
    };
  }

  function prResetState() {
    S.pr1A = 0; S.pr1AT = 0; S.pr2A = 0; S.pr2AT = 0;
    S.pr3A = 0; S.pr3AT = 0; S.pr4A = 0; S.pr4AT = 0;
    S.pr5A = 0; S.pr5AT = 0; S.pr6A = 0; S.pr6AT = 0;
    S.pr1N = 20;      /* 試行回数（体験 prn） */
    S.pr3D = 10;      /* 有病者数（体験 prb） */
    S.pr4P = 10;      /* 当たり確率 %（体験 pre） */
    pr1Reset(); pr2Reset(); pr3Reset(); pr4Reset(); pr5Reset(); pr6Reset();
    s6gReset(S.pr6);
  }

  /* ステップ移動時：他単元の絵を落とし、該当シーンだけを立てる */
  function prResetStep(st) {
    var n = st ? st.scene : 0;
    S.pr1AT = (n === 1) ? 1 : 0;
    S.pr2AT = (n === 2) ? 1 : 0;
    S.pr3AT = (n === 3) ? 1 : 0;
    S.pr4AT = (n === 4) ? 1 : 0;
    S.pr5AT = (n === 5) ? 1 : 0;
    S.pr6AT = (n === 6) ? 1 : 0;
    /* 他単元のアルファも落とす（残像防止） */
    S.carAT = 0; S.graphAT = 0; S.parAT = 0; S.meterAT = 0;
    S.secAT = 0; S.limitAT = 0; S.pAT = 0; S.qAT = 0;
    S.iScene = 0;
    S.i1AT = 0; S.i2AT = 0; S.i3AT = 0; S.i4AT = 0; S.i5AT = 0; S.i6AT = 0;
    S.q1AT = 0; S.q2AT = 0; S.q3AT = 0; S.q4AT = 0; S.q5AT = 0; S.q6AT = 0;
    S.tr1AT = 0; S.tr2AT = 0; S.tr3AT = 0; S.tr4AT = 0; S.tr5AT = 0; S.tr6AT = 0;
    S.el1AT = 0; S.el2AT = 0; S.el3AT = 0; S.el4AT = 0; S.el5AT = 0; S.el6AT = 0;
    S.sq1AT = 0; S.sq2AT = 0; S.sq3AT = 0; S.sq4AT = 0; S.sq5AT = 0; S.sq6AT = 0;
    pr1Reset(); pr2Reset(); pr3Reset(); pr4Reset(); pr5Reset(); pr6Reset();
  }

  /* シーン別アルファは、どのステップの enter でも全シーン分を決め直す */
  function prEnter(n) {
    S.pr1AT = (n === 1) ? 1 : 0;
    S.pr2AT = (n === 2) ? 1 : 0;
    S.pr3AT = (n === 3) ? 1 : 0;
    S.pr4AT = (n === 4) ? 1 : 0;
    S.pr5AT = (n === 5) ? 1 : 0;
    S.pr6AT = (n === 6) ? 1 : 0;
  }

  /* ================================================================== */
  /* Scene 1：試行回数と大数の法則                                        */
  /* ================================================================== */
  function pr1ChartGeo(compact) {
    var b = prBox();
    var n = prNarrow();
    var top = compact ? H * (n ? 0.36 : 0.20) : H * (n ? 0.22 : 0.02);
    return {
      x0: b.x0 + W * (n ? 0.075 : 0.05),
      x1: b.x1,
      y0: b.y0 + top,
      y1: b.y1 - H * 0.02
    };
  }
  function pr1X(g, n) { return g.x0 + (g.x1 - g.x0) * Math.log(1 + n) / Math.log(501); }
  function pr1Y(g, p) { return g.y1 - (g.y1 - g.y0) * clamp(p, 0, 1); }

  function pr1Frame(g, a) {
    var as = prAxisFs();
    var f = fx();
    var i, ticks = [0, 0.5, 1];
    prPoly([[g.x0, g.y1], [g.x1, g.y1]], a * 0.85, { width: Math.max(1.1, 1.3 * f), seed: 101, jitter: 0.2 });
    prPoly([[g.x0, g.y1], [g.x0, g.y0 - as * 0.4]], a * 0.85, { width: Math.max(1.1, 1.3 * f), seed: 102, jitter: 0.2 });
    for (i = 0; i < ticks.length; i++) {
      var ty = pr1Y(g, ticks[i]);
      prPoly([[g.x0 - as * 0.35, ty], [g.x0 + as * 0.30, ty]], a * 0.5, { width: 1, seed: 110 + i, jitter: 0 });
      prNote(ticks[i] === 1 ? '1' : String(ticks[i]), g.x0 - as * 0.55, ty, a * 0.85,
        { size: as, align: 'right', maxWidth: 30 });
    }
    var xs = [1, 10, 100, 500];
    for (i = 0; i < xs.length; i++) {
      var px = pr1X(g, xs[i]);
      prPoly([[px, g.y1], [px, g.y1 + as * 0.38]], a * 0.45, { width: 1, seed: 120 + i, jitter: 0 });
      prNote(String(xs[i]), px, g.y1 + as * 1.25, a * 0.85, { size: as, maxWidth: 40 });
    }
    if (!prShort()) {
      prNote('投げた回数 n', (g.x0 + g.x1) / 2, g.y1 + as * 2.65, a * 0.8, { size: as, maxWidth: W * 0.5 });
    }
    /* 理論値 0.5 の朱の破線 */
    prPoly([[g.x0, pr1Y(g, 0.5)], [g.x1, pr1Y(g, 0.5)]], a * 0.85, {
      color: C.verm, width: Math.max(1.2, 1.5 * f), seed: 130, dash: [6, 5]
    });
    prNote('0.5', g.x1 - prAxisFs() * 0.2, pr1Y(g, 0.5) - as * 1.0, a * 0.9,
      { size: as, color: C.verm, align: 'right', maxWidth: 40 });
  }

  function pr1Line(g, upto, a) {
    var pts = [], i, n;
    if (upto < 1) return;
    var stepN = Math.max(1, Math.round(500 / 220));
    for (i = 1; i <= upto; i += stepN) {
      n = i;
      pts.push([pr1X(g, n), pr1Y(g, prProp(n))]);
    }
    n = Math.round(upto);
    pts.push([pr1X(g, Math.max(1, n)), pr1Y(g, prProp(Math.max(1, n)))]);
    prPoly(pts, a, { color: C.verm, width: Math.max(1.8, 2.2 * fx()), seed: 140, jitter: 0.18 });
    var last = pts[pts.length - 1];
    prDot(last[0], last[1], Math.max(2.4, 3.0 * fx()), C.verm, a);
  }

  function pr1Coins(ms, a) {
    var b = prBox();
    var tbl = prCoinTable();
    var n = 10, i, k, r, cw;
    var cy = b.y0 + H * (prNarrow() ? 0.13 : 0.085);
    var avail = b.x1 - b.x0;
    r = Math.min(avail / (n * 2.55), H * 0.055);
    cw = r * 2.3;
    var x0 = (b.x0 + b.x1) / 2 - (n - 1) * cw / 2;
    for (i = 0; i < n; i++) {
      k = i + 1;
      var on = prRamp(ms, 350 + i * 620, 350 + i * 620 + 380);
      if (on <= 0.01) continue;
      var x = x0 + i * cw;
      var head = tbl.heads[k] - tbl.heads[k - 1] === 1;
      ctx.save();
      ctx.globalAlpha = a * on;
      ctx.beginPath();
      ctx.arc(x, cy, r * (0.6 + 0.4 * on), 0, TAU);
      ctx.fillStyle = head ? 'rgba(217,78,65,0.16)' : 'rgba(34,34,34,0.06)';
      ctx.fill();
      ctx.strokeStyle = head ? C.verm : C.ink;
      ctx.lineWidth = Math.max(1.2, 1.5 * fx());
      ctx.stroke();
      ctx.restore();
      text(head ? '表' : '裏', x, cy + 0.5, {
        size: Math.max(10, prNumFs() * 0.86), weight: 700, alpha: a * on,
        color: head ? C.verm : C.ink
      });
    }
    var shown = 0;
    for (i = 0; i < n; i++) if (ms >= 350 + i * 620 + 380) shown = i + 1;
    if (shown > 0) {
      var hh = prHeads(shown);
      prNote('表 ' + hh + ' / ' + shown + ' 回 = ' + prFmt(hh / shown, 2), W / 2, cy - r - H * 0.045,
        a, { size: prNumFs(), color: C.ink, maxWidth: W * 0.8 });
    }
    return cy + r + H * 0.03;
  }

  function prDrawScene1(a) {
    var step = S.pr1Step | 0;
    var ms = S.pr1Ms || 0;
    var b = prBox();
    var tbl = prCoinTable();
    var i, n, h;

    if (step === 0) {
      prHead(a, '10回投げても、表はちょうど半分にならない', '少ない回数ほど、結果は大きくブレる');
      pr1Coins(ms, a);
      var g0 = pr1ChartGeo(true);
      var rev0 = clamp(prRamp(ms, 4200, 8200) * 10, 0, 10);
      pr1Frame(g0, a * 0.9);
      if (rev0 > 0.2) pr1Line(g0, rev0, a);
      var n0 = Math.max(1, Math.round(rev0));
      prNote('n = ' + n0 + ' ／ 表の割合 ' + prFmt(prProp(n0), 2), (g0.x0 + g0.x1) / 2, g0.y0 - prAxisFs() * 1.6,
        a, { size: prNumFs(), maxWidth: W * 0.9 });
      return;
    }

    if (step === 1) {
      var g1 = pr1ChartGeo(false);
      prHead(a, '回数を増やすと、0.5 に近づいていく', 'これが大数の法則');
      var rev = clamp(Math.pow(prRamp(ms, 600, 9200), 1.6) * 500, 1, 500);
      pr1Frame(g1, a * 0.9);
      pr1Line(g1, rev, a);
      /* 通過点の目印 */
      var marks = [10, 100, 500], j;
      for (j = 0; j < marks.length; j++) {
        n = marks[j];
        if (rev < n) continue;
        var mx = pr1X(g1, n), my = pr1Y(g1, prProp(n));
        prDot(mx, my, Math.max(2.0, 2.6 * fx()), C.indigo, a * 0.9);
        prNote('n=' + n + '：' + prFmt(prProp(n), 2), mx, (prProp(n) <= 0.52 ? my + prAxisFs() * 1.65 : my - prAxisFs() * 1.65), a * 0.95,
          { size: prAxisFs(), color: C.indigo, maxWidth: W * 0.3 });
      }
      prNote('n = ' + Math.round(rev) + ' ／ 表の割合 ' + prFmt(prProp(rev), 3),
        W / 2, g1.y0 - prAxisFs() * 1.5, a, { size: prNumFs(), maxWidth: W * 0.9 });
      return;
    }

    /* 体験：n を動かす */
    var g2 = pr1ChartGeo(false);
    n = clamp(Math.round((S.pr1N || 20) / 5) * 5, 5, 500);
    h = prHeads(n);
    prHead(a, n < 40 ? '少ないと、まだ大きくブレる' : '増やすほど、0.5 に落ち着く',
      'スライダーで試行回数を変えてみよう');
    pr1Frame(g2, a * 0.9);
    pr1Line(g2, n, a);
    var bx = W / 2;
    var by = prShort() ? b.y0 + prAxisFs() * 1.6 : g2.y0 - prAxisFs() * 2.0;
    prChip(bx, by, Math.min(W * 0.9, 330), Math.max(24, H * (prShort() ? 0.13 : 0.085)),
      'n = ' + n + ' ／ 表 ' + h + ' 回 ／ 割合 ' + prFmt(h / n, 3),
      { alpha: a, size: prNumFs() });
    if (!prShort()) {
      prNote('n = ' + n, pr1X(g2, n), pr1Y(g2, prProp(n)) - prAxisFs() * 1.8, a,
        { size: prAxisFs(), color: C.verm, maxWidth: W * 0.22 });
    }
  }

  /* ================================================================== */
  /* Scene 2：樹形図とパスワードを守る力                                   */
  /* ================================================================== */
  function prDrawTree(a, ms) {
    var b = prBox();
    var levels = [1, 2, 6, 12];
    var branch = [2, 3, 2];
    var stageNames = ['色 2通り', '形 3通り', 'サイズ 2通り'];
    var opt1 = ['赤', '青'];
    var opt2 = ['丸', '三角', '四角'];
    var opt3 = ['大', '小'];
    var as = prAxisFs();
    var narrow = prNarrow();
    var i, k;
    var xs = [];
    for (k = 0; k <= 3; k++) xs.push(b.x0 + (b.x1 - b.x0) * (0.04 + 0.28 * k));
    var yc = b.y0 + (b.y1 - b.y0) * 0.54;
    var availH = b.y1 - b.y0 - as * 5.0;
    var gap = [0, availH / 2.2, availH / 6.0, availH / 11.8];
    var nodeY = [];
    for (k = 0; k <= 3; k++) {
      var arr = [], m = levels[k];
      for (i = 0; i < m; i++) arr.push(yc + (i - (m - 1) / 2) * gap[k]);
      nodeY.push(arr);
    }
    prNote('色 2 × 形 3 × サイズ 2 ＝ 12 通り', (b.x0 + b.x1) / 2, b.y0 + as * 0.3, a * 0.98,
      { size: prNumFs(), color: C.verm, maxWidth: W * 0.92 });
    for (k = 0; k < 3; k++) {
      var rv = prRamp(ms, 500 + k * 1900, 500 + k * 1900 + 1500);
      if (rv <= 0.01) continue;
      var from = nodeY[k], to = nodeY[k + 1];
      var mp = levels[k], mc = levels[k + 1];
      for (i = 0; i < mc; i++) {
        var py = from[Math.min(mp - 1, Math.floor(i * mp / mc))];
        var qy = to[i];
        var ex = lerp(xs[k], xs[k + 1], rv);
        var ey = lerp(py, qy, rv);
        prPoly([[xs[k], py], [ex, ey]], a * 0.85, {
          width: Math.max(1.1, 1.3 * fx()), seed: 210 + k * 20 + i, jitter: 0.2
        });
        prDot(ex, ey, Math.max(1.8, 2.2 * fx()), k === 2 ? C.verm : C.ink, a * 0.9);
        /* 具体的な選択肢ラベルを枝の先に添える（見やすい範囲で間引きなし） */
        if (rv > 0.85 && !prShort()) {
          if (k === 0) {
            prNote(opt1[i], xs[1], qy - as * 1.05, a * rv,
              { size: as, color: C.indigo, maxWidth: 40 });
          } else if (k === 1 && !narrow) {
            prNote(opt2[i % 3], xs[2] - as * 0.5, qy - as * 0.72, a * rv * 0.92,
              { size: Math.max(11, as * 0.95), align: 'right', color: C.ink, maxWidth: 42 });
          } else if (k === 2 && !narrow) {
            prNote(opt3[i % 2], xs[3] + as * 0.55, qy, a * rv * 0.92,
              { size: Math.max(11, as * 0.95), align: 'left', color: C.verm, maxWidth: 36 });
          }
        }
      }
      var midX = (xs[k] + xs[k + 1]) / 2;
      prNote(stageNames[k] + '（×' + branch[k] + '）', midX, b.y0 + as * 2.15, a * rv,
        { size: as, color: k === 2 ? C.verm : C.indigo, maxWidth: (xs[k + 1] - xs[k]) * 1.15 });
    }
    for (k = 0; k <= 3; k++) {
      var lab = k === 0 ? 'はじめ' : levels[k] + '通り';
      prNote(lab, xs[k], b.y1 - as * 0.4, a * 0.95,
        { size: k === 0 ? as : prNumFs(), color: k === 3 ? C.verm : C.ink, maxWidth: W * 0.22 });
    }
  }

  function prDrawPerm(a, ms) {
    var b = prBox();
    var as = prAxisFs();
    var narrow = prNarrow();
    var i;
    if (narrow) {
      var y1 = b.y0 + (b.y1 - b.y0) * 0.22;
      var y2 = b.y0 + (b.y1 - b.y0) * 0.54;
      prChip((b.x0 + b.x1) / 2, y1, b.x1 - b.x0, Math.max(26, H * 0.08),
        'A・B・Cを並べる（順列）：3×2×1＝6通り', { alpha: a * prRamp(ms, 300, 900), size: prAxisFs() });
      prChip((b.x0 + b.x1) / 2, y2, b.x1 - b.x0, Math.max(26, H * 0.08),
        'A・B・Cを選ぶだけ（組合せ）：1通り', { alpha: a * prRamp(ms, 2800, 3600), size: prAxisFs(), color: C.verm });
      prNote('10人から3人なら：並べる 720通り ／ 選ぶだけ 120通り', (b.x0 + b.x1) / 2, b.y1 - as,
        a * prRamp(ms, 5600, 6800), { size: as, maxWidth: W * 0.94 });
      return;
    }
    /* 左：順列（A・B・Cの3人を1列に並べる＝6通り） */
    var lx0 = b.x0 + W * 0.02;
    var lx1 = b.x0 + W * 0.135;
    var lx2 = b.x0 + W * 0.29;
    var rx0 = b.x1 - W * 0.255, rx1 = b.x1 - W * 0.08;
    var yc = b.y0 + (b.y1 - b.y0) * 0.44;
    var leaf = ['ABC', 'ACB', 'BAC', 'BCA', 'CAB', 'CBA'];
    var heads = ['A', 'B', 'C'];
    var revA = prRamp(ms, 400, 1600);
    var revA2 = prRamp(ms, 1400, 2800);
    var lgap = Math.min(H * 0.056, (b.y1 - b.y0) * 0.09);
    var mgap = lgap * 2.25;
    prNote('並べる（順列）', (lx0 + lx2) / 2, b.y0 + as * 0.2, a * 0.95,
      { size: prNumFs(), color: C.ink, maxWidth: W * 0.3 });
    prNote('選ぶだけ（組合せ）', (rx0 + rx1) / 2, b.y0 + as * 0.2, a * 0.95,
      { size: prNumFs(), color: C.verm, maxWidth: W * 0.3 });
    /* 根 → 1人目（3ノード） */
    for (i = 0; i < 3; i++) {
      var my = yc + (i - 1) * mgap;
      var mx = lerp(lx0, lx1, revA);
      prPoly([[lx0, yc], [mx, lerp(yc, my, revA)]], a * 0.8, {
        width: 1.2, seed: 260 + i, jitter: 0.18
      });
      prDot(lx1, my, Math.max(1.6, 2.0 * fx()), C.ink, a * revA);
      if (revA > 0.85) {
        prNote(heads[i], lx1, my - as * 1.0, a, { size: as, maxWidth: 24 });
      }
      /* 1人目 → 残り（各2本） */
      for (var j = 0; j < 2; j++) {
        var li = i * 2 + j;
        var ly = yc + (li - 2.5) * lgap;
        var ex = lerp(lx1, lx2, revA2);
        var ey = lerp(my, ly, revA2);
        prPoly([[lx1, my], [ex, ey]], a * 0.7, {
          width: 1.15, seed: 280 + li, jitter: 0.16
        });
        if (revA2 > 0.85) {
          prNote(leaf[li], lx2 + W * 0.008, ly, a, { size: as, align: 'left', maxWidth: W * 0.12 });
        }
      }
    }
    prNote('3×2×1 ＝ 6通り', (lx0 + lx2) / 2, yc + lgap * 3.8, a * revA2,
      { size: prNumFs(), maxWidth: W * 0.3 });
    /* 右：組合せ（3人を選ぶだけ＝1通り） */
    var revB = prRamp(ms, 3000, 4800);
    for (i = 0; i < 3; i++) {
      var sy = yc + (i - 1) * mgap;
      prPoly([[rx0, sy], [lerp(rx0, rx1, revB), lerp(sy, yc, revB)]], a * 0.85, {
        width: 1.3, seed: 300 + i, jitter: 0.18, color: C.verm
      });
      prDot(rx0, sy, Math.max(1.8, 2.2 * fx()), C.ink, a * 0.85);
      prNote(heads[i], rx0 - as * 0.55, sy, a, { size: as, align: 'right', maxWidth: 24 });
    }
    if (revB > 0.85) {
      prDot(rx1, yc, Math.max(2.2, 2.8 * fx()), C.verm, a);
      prNote('3人ひと組', rx1 + W * 0.008, yc, a,
        { size: as, align: 'left', color: C.verm, maxWidth: W * 0.14 });
    }
    prNote('順番なし ＝ 1通り', (rx0 + rx1) / 2, yc + lgap * 3.8, a * revB,
      { size: prNumFs(), color: C.verm, maxWidth: W * 0.3 });
    /* 10人から3人の応用例を音声の後半に合わせて余裕を持って表示 */
    if (ms > 5600) {
      var ca = prRamp(ms, 5600, 6600);
      pill([
        '例：10人から3人を選ぶとき',
        '並べる（順列）＝ 10×9×8 ＝ 720通り ／ 選ぶだけ（組合せ）＝ 720÷6 ＝ 120通り'
      ], W / 2, b.y1 - as * 1.1, {
        size: prAxisFs() * 1.05, alpha: a * ca, maxW: Math.min(W * 0.86, 760),
        border: 'rgba(43,91,132,.32)'
      });
    }
  }

  function prDrawPass(a, ms) {
    var b = prBox();
    var as = prAxisFs();
    var rows = [
      { n: '数字4桁（PIN）', v: 1e4, val: '10⁴ = 1万通り', t: '総当たり 1秒', p: 0.06 },
      { n: '英小文字＋数字8桁', v: 2.8e12, val: '36⁸ ≈ 2.8兆通り', t: '総当たり 約9年', p: 0.52 },
      { n: '英数記号12桁', v: 1.38e22, val: '70¹² ≈ 1.4×10²²通り', t: '宇宙年齢の3倍', p: 1 }
    ];
    var i;
    var y0 = b.y0 + H * 0.035;
    var stepY = (b.y1 - y0) / 3.3;
    var barX = b.x0 + W * 0.02;
    var barW = (b.x1 - barX) * 0.60;
    /* 鍵のアイコン */
    var kx = b.x1 - W * 0.06, ky = b.y0 + H * 0.03;
    if (!prNarrow()) {
      ctx.save();
      ctx.globalAlpha = a * 0.85;
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = Math.max(1.4, 1.8 * fx());
      ctx.beginPath();
      ctx.arc(kx, ky, H * 0.038, 0, TAU);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(kx, ky + H * 0.038);
      ctx.lineTo(kx, ky + H * 0.11);
      ctx.moveTo(kx, ky + H * 0.085);
      ctx.lineTo(kx + H * 0.028, ky + H * 0.085);
      ctx.stroke();
      ctx.restore();
    }
    for (i = 0; i < rows.length; i++) {
      var rv = prRamp(ms, 700 + i * 2600, 700 + i * 2600 + 1600);
      if (rv <= 0.01) continue;
      var y = y0 + stepY * i;
      prNote(rows[i].n, barX, y, a * rv * 0.95, { size: as, align: 'left', maxWidth: barW * 0.95 });
      var w = barW * rows[i].p * rv;
      prBar(barX, y + as * 0.85, w, Math.max(9, H * 0.030),
        i === 2 ? 'rgba(217,78,65,0.22)' : 'rgba(43,91,132,0.16)', a * rv);
      prPoly([[barX, y + as * 0.85], [barX, y + as * 0.85 + Math.max(9, H * 0.030)],
        [barX + w, y + as * 0.85 + Math.max(9, H * 0.030)]], a * rv * 0.9, {
        color: i === 2 ? C.verm : C.indigo, width: Math.max(1.4, 1.7 * fx()), seed: 330 + i, jitter: 0.15
      });
      prNote(rows[i].val, barX, y + as * 2.35, a * rv,
        { size: prNumFs(), align: 'left', maxWidth: barW * 0.95 });
      prNote(rows[i].t, barX + barW * 0.62 + W * 0.05, y + as * 1.5, a * rv * 0.95,
        { size: as, align: 'left', color: i === 2 ? C.verm : C.light, maxWidth: W * 0.3 });
    }
    prNote('桁を増やすだけで、通り数は天文学的に増える', W / 2, b.y1 - as * 0.2,
      a * prRamp(ms, 7000, 8200), { size: prNumFs(), maxWidth: W * 0.94 });
  }

  function pr2BirthP() {
    var p = 1, i;
    for (i = 0; i < 40; i++) p *= (1 - i / 365);
    return 1 - p;
  }

  function prDrawBirth(a, ms) {
    var b = prBox();
    var as = prAxisFs();
    var narrow = prNarrow();
    var cx = (b.x0 + b.x1) / 2;
    var cy = b.y0 + (b.y1 - b.y0) * (narrow ? 0.42 : 0.40);
    var R = Math.min((b.x1 - b.x0) * (narrow ? 0.42 : 0.36),
      (b.y1 - b.y0) * (narrow ? 0.30 : 0.32));
    var i, p, x, y;
    for (i = 0; i < 40; i++) {
      p = TAU * i / 40 - Math.PI / 2;
      x = cx + Math.cos(p) * R;
      y = cy + Math.sin(p) * R;
      var on = prRamp(ms, 300 + i * 60, 300 + i * 60 + 400);
      prDot(x, y, Math.max(2.0, 2.8 * fx()), i % 5 === 0 ? C.verm : C.ink, a * on * 0.85);
    }
    /* 同じ誕生日のペア（固定シードで再現） */
    var pairs = 5;
    for (i = 0; i < pairs; i++) {
      var a1 = Math.floor(rnd(i * 3.7 + 1.3) * 40);
      var a2 = Math.floor(rnd(i * 9.1 + 5.7) * 40);
      if (a1 === a2) a2 = (a2 + 7) % 40;
      var rv = prRamp(ms, 2600 + i * 620, 2600 + i * 620 + 700);
      if (rv <= 0.01) continue;
      var p1 = TAU * a1 / 40 - Math.PI / 2, p2 = TAU * a2 / 40 - Math.PI / 2;
      prPoly([[cx + Math.cos(p1) * R, cy + Math.sin(p1) * R],
        [cx + Math.cos(p2) * R, cy + Math.sin(p2) * R]], a * rv * 0.9, {
        color: C.verm, width: Math.max(1.3, 1.6 * fx()), seed: 350 + i, jitter: 0.2
      });
    }
    /* 40人から2人を選ぶペア数 780組を明示 */
    var pairInfoA = prRamp(ms, 1400, 2400);
    if (pairInfoA > 0.01) {
      prChip(cx, cy, Math.min(R * 1.65, 210), Math.max(24, H * 0.085),
        '40人 → 2人ペアは 780組！',
        { alpha: a * pairInfoA, size: prAxisFs() * 1.05, color: C.indigo, stroke: 'rgba(43,91,132,.42)' });
    }
    /* 確率メーター */
    var pBirth = pr2BirthP();
    var meterY = b.y1 - as * 0.6;
    var mW = (b.x1 - b.x0) * 0.62, mX = (b.x0 + b.x1) / 2 - mW / 2;
    var revM = prRamp(ms, 5200, 8000);
    var mh = Math.max(7, H * 0.022);
    prPoly([[mX, meterY], [mX + mW, meterY]], a * 0.55, { width: 1.2, seed: 360, jitter: 0 });
    prBar(mX, meterY - mh, mW * pBirth * revM, mh, 'rgba(217,78,65,0.22)', a);
    prPoly([[mX + mW * pBirth * revM, meterY], [mX + mW * pBirth * revM, meterY - mh * 1.3]],
      a, { color: C.verm, width: Math.max(1.8, 2.2 * fx()), seed: 361, jitter: 0.2 });
    prNote('同じ誕生日のペアがいる確率 約' + Math.round(pBirth * 100) + '%（40×39÷2＝780組もチャンスがある）', W / 2,
      meterY - mh - as * 1.5, a * revM, { size: prNumFs(), maxWidth: W * 0.94 });
  }

  function prDrawScene2(a) {
    var step = S.pr2Step | 0;
    var ms = S.pr2Ms || 0;
    if (step === 0) {
      prHead(a, '全部で何通りかを、かけ算で数える', '色2通り × 形3通り × サイズ2通り ＝ 12通り');
      prDrawTree(a, ms);
    } else if (step === 1) {
      prHead(a, '並べる順まで区別するのが順列、選ぶだけが組合せ', 'まずA・B・Cの3人で数え方を比べてみよう');
      prDrawPerm(a, ms);
    } else if (step === 2) {
      prHead(a, '桁を増やすと、総当たりは不可能になる', 'パスワードの強さは「通り数」で決まる');
      prDrawPass(a, ms);
    } else {
      prHead(a, '直感とズレる偶然も、数えれば正しく見抜ける', '1年は365日なのに、40人の2人ペアは 780組もある → 同じ誕生日は約89%');
      prDrawBirth(a, ms);
    }
  }

  /* ================================================================== */
  /* Scene 3：条件付き確率と検査のワナ（ベイズ）                           */
  /* ================================================================== */
  /* Scene 3 共通：問題条件バッジを上部に常設（狭幅含む） */
  function pr3CondBadge(a, D) {
    var n = prNarrow(), sh = prShort();
    var as = prAxisFs();
    var txt = '条件：1000人中 病気' + Math.round(D) + '人 ／ 検査精度：病気の90%陽性・健康の5%誤陽性';
    var yHead = Math.max(16, H * 0.078);
    var cy = sh ? (yHead + prHeadFs() * 0.5 + 12) : (yHead + prHeadFs() * 1.30 + as * 2.15);
    var bw = n ? W * 0.94 : Math.min(W * 0.88, 660);
    var bh = sh ? 19 : Math.max(24, as * 1.95);
    prChip(W / 2, cy, bw, bh, txt, {
      alpha: a * 0.96, size: n ? as : Math.max(11, as * 0.96),
      color: C.indigo, stroke: 'rgba(43,91,132,.38)', fill: '#FBF9F2'
    });
    return cy + bh / 2;
  }

  function pr3GridGeo() {
    var b = prBox();
    var n = prNarrow();
    var sh = prShort();
    var y0 = b.y0 + (sh ? 4 : H * 0.022);
    var cols = 40, rows = 25;
    var maxW = (b.x1 - b.x0) * (n ? 0.56 : 0.66);
    var maxH = Math.max(30, (b.y1 - y0) * (n ? 0.98 : 0.80));
    var cw = Math.min(maxW / cols, maxH / rows);
    var gw = cw * cols, gh = cw * rows;
    return {
      x0: b.x0, y0: y0, cw: cw, gw: gw, gh: gh,
      x1: b.x0 + gw, y1: y0 + gh,
      cols: cols, rows: rows, narrow: n
    };
  }

  /* 1000人（40×25）のマス目。病気=朱、陽性=濃く塗る */
  function pr3DrawGrid(g, D, a, ht) {
    var cols = g.cols, rows = g.rows, total = cols * rows;
    var nSick = clamp(Math.round(D), 0, total);
    var tp = Math.round(0.90 * nSick);
    var fp = Math.round(0.05 * (total - nSick));
    var sickFrom = total - nSick;
    var i, c, r, x, y;
    /* 枠 */
    ctx.save();
    ctx.globalAlpha = a * 0.16;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 1;
    ctx.strokeRect(g.x0, g.y0, g.gw, g.gh);
    ctx.restore();
    /* 病気の帯 */
    prBar(g.x0, g.y0 + g.gh - g.gh * nSick / total, g.gw, g.gh * nSick / total,
      'rgba(217,78,65,0.13)', a);
    /* 真陽性（朱の濃いマス） */
    var tpFrom = sickFrom, tpTo = sickFrom + tp;
    var fpFrom = 0, fpTo = fp;
    for (i = 0; i < total; i++) {
      c = i % cols;
      r = Math.floor(i / cols);
      x = g.x0 + c * g.cw;
      y = g.y0 + r * g.cw;
      var isTP = i >= tpFrom && i < tpTo;
      var isFP = i >= fpFrom && i < fpTo;
      if (isTP) {
        prBar(x + 0.2, y + 0.2, g.cw - 0.4, g.cw - 0.4, 'rgba(217,78,65,0.78)', a);
      } else if (isFP) {
        prBar(x + 0.2, y + 0.2, g.cw - 0.4, g.cw - 0.4, 'rgba(43,91,132,0.42)', a);
      }
    }
    /* マス目の細い線（粗く間引いて軽くする） */
    ctx.save();
    ctx.globalAlpha = a * 0.10;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    for (c = 0; c <= cols; c += 2) {
      ctx.moveTo(g.x0 + c * g.cw, g.y0);
      ctx.lineTo(g.x0 + c * g.cw, g.y1);
    }
    for (r = 0; r <= rows; r += 2) {
      ctx.moveTo(g.x0, g.y0 + r * g.cw);
      ctx.lineTo(g.x1, g.y0 + r * g.cw);
    }
    ctx.stroke();
    ctx.restore();
    return { nSick: nSick, tp: tp, fp: fp };
  }

  function pr3Legend(g, D, a) {
    var b = prBox();
    var as = prAxisFs();
    var m = pr3Mix(D);
    var fpTxt = Math.abs(m.FP - 49.5) < 0.05 ? '約50人（49.5人）' : prFmt(m.FP, 1) + '人';
    if (g.narrow) {
      /* 狭幅は右側に3行でまとめる（マス目に重ねない） */
      var nx = g.x1 + W * 0.035;
      var nw = Math.max(40, b.x1 - nx);
      var gapN = prShort() ? 1.65 : 1.9;
      var lines = ['病気 ' + Math.round(D) + '人',
        '病気で陽性 ' + prFmt(m.TP, 1) + '人',
        '健康で陽性 ' + (Math.abs(m.FP - 49.5) < 0.05 ? '約50人' : prFmt(m.FP, 1) + '人')];
      var cols2 = [C.verm, C.verm, C.indigo];
      for (var k = 0; k < lines.length; k++) {
        prNote(lines[k], nx, g.y0 + as * (1.0 + k * gapN), a, {
          size: as, align: 'left', color: cols2[k], maxWidth: nw
        });
      }
      return;
    }
    var x = g.x1 + W * 0.035;
    var rows = [
      { c: 'rgba(217,78,65,0.78)', t: '病気で正しく陽性 ' + prFmt(m.TP, 1) + '人' },
      { c: 'rgba(43,91,132,0.42)', t: '健康なのに陽性 ' + fpTxt },
      { c: 'rgba(217,78,65,0.13)', t: '病気だが見逃し ' + prFmt(m.D - m.TP, 1) + '人' }
    ];
    var i;
    for (i = 0; i < rows.length; i++) {
      var y = g.y0 + H * 0.04 + i * as * 2.5;
      prBar(x, y - as * 0.42, as * 0.9, as * 0.9, rows[i].c, a);
      prNote(rows[i].t, x + as * 1.3, y, a, { size: as, align: 'left', maxWidth: b.x1 - x });
    }
  }

  function pr3PPVCard(D, a, yTop) {
    var b = prBox();
    var m = pr3Mix(D);
    var cv = prPct(m.ppv);
    var g0 = pr3GridGeo();
    if (prNarrow()) {
      /* 狭幅：マス目の右に「的中率」を縦に積む（重なりを避ける） */
      var nx = g0.x1 + W * 0.035;
      var nw = Math.max(40, b.x1 - nx);
      var sh = prShort();
      prNote('陽性 →', nx, g0.y0 + prAxisFs() * (sh ? 5.9 : 6.8), a,
        { size: prAxisFs(), align: 'left', maxWidth: nw });
      prNote('本当に病気', nx, g0.y0 + prAxisFs() * (sh ? 7.4 : 8.6), a * 0.95,
        { size: prAxisFs(), align: 'left', maxWidth: nw });
      text(cv + '%', nx, g0.y0 + prAxisFs() * (sh ? 9.4 : 11.0), {
        size: Math.max(14, prNumFs() * 1.05), weight: 700, alpha: a,
        color: C.verm, align: 'left', maxWidth: nw
      });
      return;
    }
    var cx = b.x1 - W * 0.125;
    var y = yTop == null ? g0.y0 + H * 0.32 : yTop;
    var lh = Math.max(18, H * 0.056);
    prChip(cx, y, Math.min(W * 0.9, 250), lh,
      '陽性 → 本当に病気 ' + cv + '%',
      { alpha: a, size: prNumFs(), color: C.verm, stroke: 'rgba(217,78,65,.45)' });
    prNote(prFmt(m.TP, 1) + '人 ÷ (' + prFmt(m.TP, 1) + ' + ' + prFmt(m.FP, 1) + ')人',
      cx, y + lh * 0.86, a * 0.9, { size: prAxisFs(), maxWidth: W * 0.5 });
  }

  function prDrawScene3(a) {
    var step = S.pr3Step | 0;
    var ms = S.pr3Ms || 0;
    var b = prBox();
    var as = prAxisFs();
    var D, g, mix, i;

    if (step === 0) {
      prHead(a, '検査で陽性が出た。本当に病気の確率は？',
        '1000人に10人（100人に1人）だけかかる珍しい病気');
      D = 10;
      pr3CondBadge(a, D);
      g = pr3GridGeo();
      var rev = prRamp(ms, 400, 3200);
      pr3DrawGrid(g, D * rev, a, 0);
      pr3Legend(g, D * rev, a * rev);
      if (!prNarrow()) {
        if (ms > 1800) {
          prNote('1000人 ＝ 病気10人（朱） ＋ 健康990人', W / 2, g.y0 - as * 1.15,
            a * prRamp(ms, 1800, 2600), { size: prNumFs(), maxWidth: W * 0.94 });
        }
        /* 検査の精度条件を必ず明示 */
        var condA = prRamp(ms, 2800, 4200);
        if (condA > 0.01) {
          var cx0 = g.x1 + W * 0.035;
          var cw0 = Math.max(120, b.x1 - cx0 - W * 0.005);
          pill([
            'この検査のルール（陽性＝病気の反応）',
            '・病気の人：90%を正しく陽性',
            '・健康な人：5%を誤って陽性'
          ], cx0 + cw0 / 2, g.y0 + H * 0.42, {
            size: as * 1.02, alpha: a * condA, maxW: cw0 * 1.04,
            color: C.ink, border: 'rgba(43,91,132,.36)'
          });
        }
      }
      return;
    }

    if (step === 1) {
      prHead(a, '陽性の中身は、健康な人の誤りのほうが多い',
        '病気で陽性 9人 対 健康なのに陽性 約50人（49.5人）＝ 的中率 約15%');
      D = 10;
      pr3CondBadge(a, D);
      g = pr3GridGeo();
      pr3DrawGrid(g, D, a, 0);
      pr3Legend(g, D, a * 0.9);
      mix = pr3Mix(D);
      if (g.narrow) return;
      var revB = prRamp(ms, 800, 3400);
      /* 陽性の内訳バー（1000人グリッドの右側・凡例の下に重ならないよう配置） */
      var barX = g.x1 + W * 0.035;
      var barW = Math.max(120, b.x1 - barX - W * 0.01);
      var barY = g.y0 + H * 0.32;
      var barH = Math.max(14, H * 0.040);
      var tot = mix.pos > 0 ? mix.pos : 1;
      prNote('陽性 約59人（58.5人）の内訳', barX + barW / 2, barY - as * 1.35,
        a * revB, { size: prNumFs(), maxWidth: barW });
      prBar(barX, barY, barW * (mix.TP / tot) * revB, barH,
        'rgba(217,78,65,0.78)', a);
      prBar(barX + barW * (mix.TP / tot) * revB, barY,
        barW * (mix.FP / tot) * revB, barH,
        'rgba(43,91,132,0.42)', a);
      prNote('病気 9人', barX, barY + barH + as * 1.15,
        a * revB, { size: prAxisFs(), align: 'left', color: C.verm, maxWidth: barW * 0.42 });
      prNote('健康の誤り 約50人（49.5人）', barX + barW, barY + barH + as * 1.15,
        a * revB, { size: prAxisFs(), align: 'right', color: C.indigo, maxWidth: barW * 0.62 });
      /* 途中式カード（9 ÷ (9 + 49.5) ≈ 15.4% を明示） */
      var eqA = prRamp(ms, 3400, 5000);
      if (eqA > 0.01) {
        pill(['陽性の中で本当に病気の割合', '9 ÷ (9 + 49.5) = 9 ÷ 58.5 ≒ 15.4%（約15%）'],
          barX + barW / 2, barY + barH + as * 5.2, {
            size: prAxisFs() * 1.05, alpha: a * eqA, maxW: barW * 1.04,
            color: C.ink, border: 'rgba(217,78,65,.42)'
          });
      }
      return;
    }

    if (step === 2) {
      prHead(a, 'もともと病気がどれくらい珍しいかで、的中率は大きく変わる',
        '同じ検査でも、珍しい病気ほど健康な人の誤りが目立つ');
      var Ds = [10, 50, 150];
      var names = ['1000人中 病気10人（1%）', '1000人中 病気50人（5%）', '1000人中 病気150人（15%）'];
      var idx = ms < 4000 ? 0 : (ms < 8200 ? 1 : 2);
      var rv = clamp((ms - (idx === 0 ? 500 : (idx === 1 ? 4000 : 8200))) / 1200, 0, 1);
      D = lerp(idx === 0 ? Ds[0] : Ds[idx - 1], Ds[idx], rv);
      pr3CondBadge(a, D);
      g = pr3GridGeo();
      pr3DrawGrid(g, D, a, 0);
      pr3Legend(g, D, a * 0.9);
      pr3PPVCard(D, a);
      if (!g.narrow) {
        prNote(names[idx], W / 2, g.y0 - as * 1.15, a,
          { size: prNumFs(), color: idx === 2 ? C.verm : C.ink, maxWidth: W * 0.9 });
        /* 日本語でスッキリした計算過程カード */
        var m2 = pr3Mix(D);
        pill([
          '陽性で本当に病気の割合 ＝ 病気で陽性 ÷ 陽性ぜんぶ',
          '= ' + prFmt(m2.TP, 1) + '人 ÷ ' + prFmt(m2.pos, 1) + '人 ＝ ' + prPct(m2.ppv) + '%'
        ], W / 2, b.y1 - as * 0.5, {
          size: prAxisFs() + 1, alpha: a * 0.98,
          maxW: W * 0.68, border: 'rgba(43,91,132,.3)'
        });
      }
      return;
    }

    /* 体験：病気の人数 D を動かす */
    D = clamp(Math.round((S.pr3D || 10) / 5) * 5, 5, 200);
    mix = pr3Mix(D);
    prHead(a, '病気の人数を動かすと、的中率が変わる', '1000人あたりの病気の人数を変えてみよう');
    pr3CondBadge(a, D);
    g = pr3GridGeo();
    pr3DrawGrid(g, D, a, 0);
    pr3Legend(g, D, a * 0.9);
    pr3PPVCard(D, a);
    if (!g.narrow) {
      prNote('病気 ' + Math.round(D) + '人（' + prFmt(D / 10, 1) + '%）', W / 2, g.y0 - as * 1.15,
        a, { size: prNumFs(), maxWidth: W * 0.9 });
    }
    for (i = 0; i < 1; i++) { /* noop（未使用よけ） */ }
  }

  /* ================================================================== */
  /* Scene 4：期待値で「損か得か」を読む                                   */
  /* ================================================================== */
  /* Scene 4 共通：くじの問題条件カードを上部に常設（狭幅含む） */
  function pr4CondCard(a, p) {
    var n = prNarrow(), sh = prShort();
    var as = prAxisFs();
    var txt = '問題：1回 200円のくじ ／ 当たり ' + p + '%で 1,000円（ハズレ ' + (100 - p) + '%で 0円）';
    var yHead = Math.max(16, H * 0.078);
    var cy = sh ? (yHead + prHeadFs() * 0.5 + 12) : (yHead + prHeadFs() * 1.30 + as * 2.35);
    var bw = n ? W * 0.94 : Math.min(W * 0.90, 680);
    var bh = sh ? 19 : Math.max(28, prNumFs() * 1.85);
    prChip(W / 2, cy, bw, bh, txt, {
      alpha: a * 0.98, size: n ? as : prNumFs(),
      color: C.indigo, stroke: 'rgba(43,91,132,.42)', fill: '#FBF9F2'
    });
    return cy + bh / 2;
  }

  function pr4Beam(a, cx, cy, w, tilt, lText, rText, lSub, rSub) {
    var f = fx();
    var sh = prShort();
    var hh = Math.max(10, w * 0.13);
    var lw = Math.max(1.4, 1.8 * f);
    prPoly([[cx, cy], [cx - w * 0.11, cy + hh], [cx + w * 0.11, cy + hh], [cx, cy]], a * 0.85, {
      width: lw, seed: 402, jitter: 0.16
    });
    var dx = Math.cos(tilt) * w * 0.5, dy = Math.sin(tilt) * w * 0.5;
    prPoly([[cx - dx, cy - dy], [cx + dx, cy + dy]], a, {
      width: Math.max(2, 2.5 * f), seed: 403, jitter: 0.14
    });
    var drop = Math.max(sh ? 10 : 14, w * (sh ? 0.14 : 0.16));
    var ends = [[cx - dx, cy - dy], [cx + dx, cy + dy]];
    var texts = [lText, rText], subs = [lSub, rSub];
    for (var i = 0; i < 2; i++) {
      var ex = ends[i][0], ey = ends[i][1];
      prPoly([[ex, ey], [ex, ey + drop]], a * 0.7, { width: 1.1, seed: 410 + i, jitter: 0 });
      var pw = Math.max(82, w * 0.36), ph = Math.max(17, w * 0.095);
      prChip(ex, ey + drop + ph * 0.5, pw, ph, texts[i], {
        alpha: a, size: Math.max(10.5, prNumFs() * 0.9),
        color: i === 0 ? C.verm : C.ink
      });
      if (subs[i] && !(sh && prReserve() > 0)) {
        prNote(subs[i], ex, ey + drop + ph * (sh ? 1.32 : 1.45), a * 0.9,
          { size: prAxisFs(), maxWidth: pw * 1.9 });
      }
    }
  }

  function prDrawEV(a, ms, p, isPlay) {
    var b = prBox();
    var as = prAxisFs();
    var sh = prShort();
    var condBot = pr4CondCard(a, p);
    var E = pr4EV(p);
    var diff = E - 200;
    var tilt = clamp((200 - E) / 260, -1, 1) * 0.26;
    var cx = (b.x0 + b.x1) / 2;
    /* 見出し・前提カード・計算カードと重ならないよう天秤の幅と縦位置を調整 */
    var availH = Math.max(60, b.y1 - condBot);
    var w = Math.min((b.x1 - b.x0) * 0.62, 440, availH * (sh ? 1.42 : 1.65));
    var cy = sh
      ? condBot + Math.max(22, availH * 0.24)
      : condBot + (availH - as * 5.8) * 0.32;
    pr4Beam(a, cx, cy, w, tilt,
      '期待値 ' + prFmt(E, 0) + '円', '参加費 200円',
      '1000円 × ' + p + '%', '毎回はらう');
    /* 計算カード（体験中は常時表示、解説中は式変形に合わせて表示） */
    var ca = isPlay ? 1 : prRamp(ms, 2000, 3400);
    var diffStr = (diff >= 0 ? '+' : '−') + Math.abs(Math.round(diff)) + '円';
    if (sh) {
      prNote('E = ' + prFmt(E, 0) + '円 ／ 収支 ' + diffStr + '（' +
        (diff >= 0 ? '参加者側が得' : '主催者側が得') + '）',
        cx, b.y1 - as * 0.9, a * ca, {
          size: prNumFs(), color: diff >= 0 ? C.verm : C.indigo, maxWidth: W * 0.94
        });
    } else {
      pill(['E = 1000 × ' + p + '/100 = ' + prFmt(E, 0) + '円',
        '収支 = ' + prFmt(E, 0) + ' − 200 = ' + diffStr],
        cx, b.y1 - as * 4.2, {
          size: prAxisFs(), alpha: a * ca, maxW: W * 0.72,
          border: diff >= 0 ? 'rgba(217,78,65,.4)' : 'rgba(43,91,132,.32)'
        });
      prNote(diff >= 0 ? '参加者側が得' : '主催者側が得', cx, b.y1 - as * 0.7, a * ca * 0.95,
        { size: prNumFs(), color: diff >= 0 ? C.verm : C.indigo, maxWidth: W * 0.6 });
    }
  }

  function prDrawScene4(a) {
    var step = S.pr4Step | 0;
    var ms = S.pr4Ms || 0;
    var b = prBox();
    var as = prAxisFs();
    var i;

    if (step === 0) {
      prHead(a, '何回も引いたときの、1回あたりの平均＝期待値', '当たり10%なら 1000円 × 0.1 = 100円');
      prDrawEV(a, ms, 10, false);
      return;
    }

    if (step === 1) {
      var p = clamp(Math.round(S.pr4P || 10), 5, 40);
      prHead(a, p < 20 ? 'まだ主催者の黒字。損益分岐は20%' : (p === 20 ? 'ちょうど トントン（20%）' : '参加者側がプラス'),
        'スライダーで当たり確率を動かしてみよう');
      prDrawEV(a, ms, p, true);
      return;
    }

    if (step === 2) {
      prHead(a, '保険も、ガチャも、仕入れも。土台は期待値', '長い目で見た平均で、値段と損得を決める');
      var panels = [
        { t: '保険', s: 'かけ金 × 確率', v: '保険料 = 支払い期待値 + 経費' },
        { t: 'ガチャ', s: '賞品 × 排出率', v: '還元率で設計する' },
        { t: '傘の仕入れ', s: '売れる数 × 利益', v: '売れ残りの損と比べる' }
      ];
      if (prNarrow()) {
        /* 狭い画面はカードを積まず、1行ずつ読める形にする */
        for (i = 0; i < 3; i++) {
          var rvn = prRamp(ms, 700 + i * 1900, 700 + i * 1900 + 900);
          if (rvn <= 0.01) continue;
          var yy = b.y0 + (b.y1 - b.y0) * (0.18 + i * 0.30);
          text(panels[i].t, b.x0 + W * 0.12, yy, {
            size: prNumFs(), weight: 700, alpha: a * rvn, align: 'left', maxWidth: W * 0.24
          });
          text(panels[i].s + ' → ' + panels[i].v, b.x0 + W * 0.28, yy, {
            size: as, alpha: a * rvn * 0.95, align: 'left', color: C.ink,
            maxWidth: b.x1 - (b.x0 + W * 0.28)
          });
        }
        return;
      }
      var cols = 3;
      var gapX = W * 0.025;
      var areaW = (b.x1 - b.x0);
      var cw = (areaW - gapX * (cols - 1)) / cols;
      var ch = Math.min((b.y1 - b.y0) * 0.34, H * 0.28);
      var cy0 = b.y0 + ((b.y1 - b.y0) - ch) / 2;
      for (i = 0; i < 3; i++) {
        var rv = prRamp(ms, 700 + i * 1900, 700 + i * 1900 + 900);
        if (rv <= 0.01) continue;
        var cx = b.x0 + i * (cw + gapX);
        var cy = cy0;
        ctx.save();
        ctx.globalAlpha = a * rv * 0.9;
        ctx.fillStyle = '#FBF9F2';
        roundRectPath(cx, cy, cw, ch, Math.min(8, ch * 0.14));
        ctx.fill();
        ctx.strokeStyle = 'rgba(34,34,34,.16)';
        ctx.lineWidth = Math.max(1, 1.1 * fx());
        ctx.stroke();
        ctx.restore();
        text(panels[i].t, cx + cw / 2, cy + ch * 0.30, {
          size: prNumFs(), weight: 700, alpha: a * rv, maxWidth: cw * 0.92
        });
        text(panels[i].s, cx + cw / 2, cy + ch * 0.54, {
          size: as, alpha: a * rv * 0.95, color: C.verm, maxWidth: cw * 0.92
        });
        text(panels[i].v, cx + cw / 2, cy + ch * 0.78, {
          size: as, alpha: a * rv * 0.9, color: C.light, maxWidth: cw * 0.92
        });
      }
      return;
    }

    /* 期待値が同じでも、ばらつきが違う */
    prHead(a, '期待値が同じ200円でも、結果のブレは大きく違う',
      '横軸＝もらえる金額、縦軸＝起きる確率（どちらも平均200円）');
    var lotteries = [
      { name: 'くじA（コツコツ型）', pct: 20, lose: 80, prize: 1000, sd: 400, tag: 'ブレ小' },
      { name: 'くじB（一発勝負型）', pct: 2, lose: 98, prize: 10000, sd: 1400, tag: 'ブレ大' }
    ];
    if (prNarrow()) {
      /* 狭い画面は2段のテキスト対比 */
      for (i = 0; i < 2; i++) {
        var Ln = lotteries[i];
        var rvN = prRamp(ms, 700 + i * 2800, 700 + i * 2800 + 1200);
        if (rvN <= 0.01) continue;
        var yN = b.y0 + (b.y1 - b.y0) * (0.20 + i * 0.36);
        text(Ln.name, b.x0 + W * 0.06, yN, {
          size: prNumFs(), weight: 700, alpha: a * rvN, align: 'left', maxWidth: W * 0.88
        });
        text('当たり ' + Ln.pct + '%で' + Ln.prize + '円 ／ ハズレ ' + Ln.lose + '%',
          b.x0 + W * 0.08, yN + prAxisFs() * 1.65, {
            size: prAxisFs(), alpha: a * rvN, align: 'left', maxWidth: W * 0.86
          });
        text('期待値 200円 ／ 平均からのズレ目安 ±' + Ln.sd + '円（' + Ln.tag + '）',
          b.x0 + W * 0.08, yN + prAxisFs() * 3.2, {
            size: prAxisFs(), alpha: a * rvN * 0.95, align: 'left',
            color: i === 1 ? C.verm : C.indigo, maxWidth: W * 0.86
          });
      }
      prNote('平均は同じ200円でも、一発勝負ほど結果が大きくブレる',
        W / 2, b.y1 - prAxisFs() * 0.5, a * prRamp(ms, 6200, 7600),
        { size: prAxisFs(), maxWidth: W * 0.94 });
      return;
    }
    var baseY = b.y1 - H * 0.14;
    var topY = b.y0 + as * 3.4;
    var chartH = Math.max(40, baseY - topY);
    for (i = 0; i < 2; i++) {
      var L = lotteries[i];
      var gx = b.x0 + (b.x1 - b.x0) * (i === 0 ? 0.05 : 0.55);
      var gw = (b.x1 - b.x0) * 0.40;
      var rv2 = prRamp(ms, 600 + i * 2600, 600 + i * 2600 + 1400);
      if (rv2 <= 0.01) continue;
      /* 横軸・縦軸（縦軸＝確率 0%〜100%） */
      prPoly([[gx, baseY], [gx + gw, baseY]], a * rv2 * 0.7, { width: 1.2, seed: 430 + i, jitter: 0 });
      prPoly([[gx, baseY], [gx, topY]], a * rv2 * 0.65, { width: 1.1, seed: 435 + i, jitter: 0 });
      text('100%', gx - as * 0.4, topY, { size: as, align: 'right', alpha: a * rv2 * 0.75, color: C.light });
      text('50%', gx - as * 0.4, topY + chartH * 0.5, { size: as, align: 'right', alpha: a * rv2 * 0.75, color: C.light });
      text('0%', gx - as * 0.4, baseY, { size: as, align: 'right', alpha: a * rv2 * 0.75, color: C.light });
      text(L.name, gx + gw / 2, b.y0 + as * 0.7, {
        size: prNumFs(), weight: 700, alpha: a * rv2, color: i === 1 ? C.verm : C.indigo, maxWidth: gw
      });
      /* ハズレ（0円）の確率棒と当たり（賞金）の確率棒 */
      var hLose = chartH * (L.lose / 100) * rv2;
      var hWin = Math.max(6, chartH * (L.pct / 100) * rv2);
      var bw = gw * 0.24;
      var xLose = gx + gw * 0.16;
      var xWin = gx + gw * 0.60;
      prBar(xLose, baseY - hLose, bw, hLose, 'rgba(34,34,34,0.10)', a * rv2);
      prPoly([[xLose, baseY], [xLose, baseY - hLose], [xLose + bw, baseY - hLose], [xLose + bw, baseY]],
        a * rv2 * 0.8, { width: 1.2, seed: 440 + i, jitter: 0.1 });
      prBar(xWin, baseY - hWin, bw, hWin, 'rgba(217,78,65,0.28)', a * rv2);
      prPoly([[xWin, baseY], [xWin, baseY - hWin], [xWin + bw, baseY - hWin], [xWin + bw, baseY]],
        a * rv2 * 0.95, { color: C.verm, width: Math.max(1.4, 1.7 * fx()), seed: 450 + i, jitter: 0.1 });
      /* 各棒の上に確率%、下に金額を表示 */
      text(L.lose + '%', xLose + bw / 2, baseY - hLose - as * 0.9,
        { size: as, weight: 700, alpha: a * rv2, color: C.light });
      text(L.pct + '%', xWin + bw / 2, baseY - hWin - as * 0.9,
        { size: as, weight: 700, alpha: a * rv2, color: C.verm });
      text('ハズレ 0円', xLose + bw / 2, baseY + as * 1.25,
        { size: as, alpha: a * rv2, color: C.light, maxWidth: gw * 0.45 });
      text('当たり ' + L.prize.toLocaleString() + '円', xWin + bw / 2, baseY + as * 1.25,
        { size: as, weight: 700, alpha: a * rv2, color: C.verm, maxWidth: gw * 0.48 });
      /* 期待値とばらつきのまとめ */
      text('期待値 200円 ／ 平均からのズレ目安 ±' + L.sd + '円（' + L.tag + '）',
        gx + gw / 2, baseY + as * 2.9, {
          size: as, weight: 700, alpha: a * rv2, color: i === 1 ? C.verm : C.indigo, maxWidth: gw * 1.06
        });
    }
    if (ms > 5600) {
      prNote('平均の期待値はどちらも同じ 200円。でも一発勝負ほど結果のブレが大きい',
        W / 2, b.y1 - as * 0.2, a * prRamp(ms, 5600, 6800),
        { size: prNumFs(), maxWidth: W * 0.94 });
    }
  }

  /* ================================================================== */
  /* Scene 5：二項分布の広がりとモンテカルロ法                             */
  /* ================================================================== */
  function pr5BallPath(i) {
    var k, x = 0, path = [0];
    for (k = 0; k < 8; k++) {
      if (rnd(i * 13.7 + k * 7.1) < 0.5) x++;
      path.push(x);
    }
    return path;   /* path[k] = 右に進んだ回数（= ポケット番号） */
  }

  function prDrawGalton(a, ms) {
    var b = prBox();
    var as = prAxisFs();
    var rows = 8;
    var boardW = Math.min((b.x1 - b.x0) * 0.78, 620);
    var boardX = (b.x0 + b.x1 - boardW) / 2;
    var gapX = boardW / (rows + 1);
    var topY = b.y0 + H * 0.05;
    var botY = b.y1 - H * (prShort() ? 0.16 : 0.13);
    var totalH = Math.max(80, botY - topY);
    var pegSpan = totalH * 0.56;
    var rowH = pegSpan / Math.max(1, rows - 1);
    var i, r, x, y;
    /* 釘（上半分の領域に8段を収め、下の棒グラフと重ならないようにする） */
    for (r = 0; r < rows; r++) {
      var on = prRamp(ms, 300 + r * 130, 300 + r * 130 + 500);
      for (i = 0; i <= r; i++) {
        x = boardX + boardW / 2 + (i - r / 2) * gapX;
        y = topY + r * rowH;
        if (on > 0.01) prDot(x, y, Math.max(1.8, 2.4 * fx()), C.ink, a * on * 0.75);
      }
    }
    /* 棒グラフ（0〜8番の9本）を最下段の釘のちょうど真下・中央揃えで一致させる */
    var baseX = boardX;
    var binW = gapX;
    var bins = [], j;
    for (i = 0; i <= rows; i++) bins.push(0);
    var nBalls = 96;
    var perBall = 78;                 /* 1個が落ちきるまでのおおよその ms */
    var revealed = Math.floor(clamp((ms - 900) / perBall, 0, nBalls));
    for (i = 0; i < revealed; i++) bins[pr5BallPath(i)[rows]]++;
    /* 落ちている途中の玉（最後の2個）。最終到達点 q=1 で対応する棒の真上に落ちる */
    if (!prShort()) for (i = Math.max(0, revealed - 1); i <= Math.min(revealed, nBalls - 1); i++) {
      var path = pr5BallPath(i);
      var q = clamp(((ms - 900) / perBall) - i, 0, 1);       /* 0=上, 1=下 */
      var segF = q * rows;
      var k0 = Math.min(rows - 1, Math.floor(segF));
      var off = (path[k0] - k0 / 2) * gapX + (path[k0 + 1] - path[k0] - 0.5) * gapX * (segF - k0);
      var px = boardX + boardW / 2 + off;
      var py = topY + (botY - topY - H * 0.015) * q;
      prDot(px, py, Math.max(2.0, 2.6 * fx()), C.verm, a * (i === revealed ? 1 : 0.7));
    }
    /* ヒストグラム（釘の最下段より下にすっきり収める） */
    var maxBin = 1;
    for (i = 0; i <= rows; i++) maxBin = Math.max(maxBin, bins[i]);
    var maxBarH = totalH * 0.36;
    for (i = 0; i <= rows; i++) {
      var h = maxBarH * bins[i] / maxBin;
      var bx = baseX + i * binW + binW * 0.12;
      prBar(bx, botY - h, binW * 0.76, h, 'rgba(43,91,132,0.18)', a * 0.95);
      prPoly([[bx, botY], [bx, botY - h], [bx + binW * 0.76, botY - h], [bx + binW * 0.76, botY]],
        a * 0.85, { width: 1.1, seed: 480 + i, jitter: 0.12 });
      text(String(i), bx + binW * 0.38, botY + as * 1.2, { size: as, alpha: a * 0.8, color: C.light });
    }
    if (!prShort()) {
      prNote('右に進んだ回数（0〜8回）', baseX + (rows + 1) * binW / 2, botY + as * 2.75,
        a * 0.85, { size: as, color: C.light, maxWidth: W * 0.6 });
    }
    prNote('落とした玉 ' + revealed + ' 個。左右1/2ずつ分かれると、真ん中が高い釣鐘型に積み上がる',
      (b.x0 + b.x1) / 2, b.y0 - as * 0.1, a,
      { size: prAxisFs(), maxWidth: W * 0.94 });
  }

  function prDrawSpread(a, ms) {
    var b = prBox();
    var as = prAxisFs();
    var gx0 = b.x0 + W * 0.03, gx1 = b.x1 - W * 0.02;
    var yb = b.y1 - H * 0.12, yt = b.y0 + H * 0.08;
    var ns = [10, 40, 160];
    var tags = ['（基準）', '（回数4倍 → 幅は半分！）', '（さらに4倍 → さらに半分！）'];
    var i;
    /* 横軸・縦軸（縦軸＝出やすさ（確率）） */
    prPoly([[gx0, yb], [gx1, yb]], a * 0.7, { width: 1.1, seed: 501, jitter: 0.1 });
    prPoly([[gx0, yb], [gx0, yt]], a * 0.65, { width: 1.1, seed: 502, jitter: 0.1 });
    text('出やすさ（確率）', gx0 + as * 0.4, yt - as * 0.55,
      { size: as, align: 'left', alpha: a * 0.88, color: C.light, maxWidth: W * 0.36 });
    var xs = [0.15, 0.35, 0.5, 0.65, 0.85];
    for (i = 0; i < xs.length; i++) {
      var px = lerp(gx0, gx1, (xs[i] - 0.15) / 0.7);
      prPoly([[px, yb], [px, yb + as * 0.35]], a * 0.4, { width: 1, seed: 510 + i, jitter: 0 });
      text(String(xs[i]), px, yb + as * 1.2, { size: as, alpha: a * 0.8, color: C.light });
    }
    text('コインを投げたときの「表の割合」', (gx0 + gx1) / 2, yb + as * 2.55,
      { size: as, alpha: a * 0.85, color: C.light });
    for (i = 0; i < ns.length; i++) {
      var n = ns[i];
      var rv = prRamp(ms, 500 + i * 2400, 500 + i * 2400 + 1500);
      if (rv <= 0.01) continue;
      var pts = [];
      var sigma = Math.sqrt(0.25 / n);
      var N2 = 120, j;
      for (j = 0; j <= N2; j++) {
        var xVal = 0.15 + 0.70 * j / N2;
        var z = (xVal - 0.5) / sigma;
        var v = Math.exp(-0.5 * z * z);
        pts.push([lerp(gx0, gx1, j / N2), yb - (yb - yt) * 0.90 * v * rv]);
      }
      prPoly(pts, a, {
        color: i === 0 ? C.ink : (i === 1 ? C.indigo : C.verm),
        width: Math.max(1.5, (i === 2 ? 2.4 : 1.9) * fx()), seed: 520 + i, jitter: 0.18
      });
      var sd = Math.sqrt(n * 0.25);
      prNote(n + '回：ブレ幅 ±' + prFmt(sd / n * 100, 1) + '% ' + (prNarrow() ? '' : tags[i]),
        lerp(gx0, gx1, 0.54), b.y0 + as * (0.6 + i * 1.65), a * rv * 0.95,
        { size: as, align: 'left', color: i === 0 ? C.ink : (i === 1 ? C.indigo : C.verm), maxWidth: W * 0.44 });
    }
    prNote('回数4倍でブレ幅は半分（1/√n）', W / 2, b.y1 - as * 0.1,
      a * prRamp(ms, 6200, 7600), { size: prNumFs(), maxWidth: W * 0.94 });
  }

  function prDrawMonte(a, ms) {
    var b = prBox();
    var as = prAxisFs();
    var side = Math.min((b.x1 - b.x0) * 0.42, (b.y1 - b.y0) * 0.76);
    var x0 = b.x0 + W * 0.06, y0 = b.y1 - side - H * 0.04;
    var i, pt, inside, cnt = 0;
    var N = 400;
    var revealed = Math.floor(clamp((ms - 600) / 26, 0, N));
    ctx.save();
    ctx.globalAlpha = a * 0.9;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = Math.max(1.2, 1.4 * fx());
    ctx.strokeRect(x0, y0, side, side);
    ctx.beginPath();
    ctx.arc(x0, y0 + side, side, -Math.PI / 2, 0);
    ctx.stroke();
    ctx.restore();
    for (i = 0; i < N; i++) {
      pt = prMontePt(i);
      inside = pt[0] * pt[0] + pt[1] * pt[1] <= 1;
      if (i >= revealed) continue;
      if (inside) cnt++;
      prDot(x0 + pt[0] * side, y0 + side - pt[1] * side, Math.max(1.1, 1.6 * fx()),
        inside ? C.verm : C.light, a * 0.75);
    }
    var shown = Math.max(1, revealed);
    var est = cnt > 0 ? 4 * cnt / shown : 0;
    text('中の点の割合 × 4 ≒ ' + est.toFixed(2), x0 + side / 2, y0 - as * 1.35, {
      size: prNumFs(), weight: 700, alpha: a, color: C.verm, maxWidth: side * 1.25
    });
    /* 右：面積比3行メモ ＋ 推移の折れ線 */
    var rx0 = x0 + side + W * 0.08, rx1 = Math.min(b.x1, prRightLimit());
    var memoH = as * 4.4;
    var memoY = b.y0 + as * 2.9;
    var ry0 = Math.max(b.y0 + H * 0.12, memoY + memoH * 0.56 + as * 1.0);
    var ry1 = b.y1 - H * 0.10;
    if (rx1 - rx0 > 60) {
      /* 面積比のタネ明かし3行メモ */
      pill([
        '正方形面積＝1',
        '四分円面積＝π÷4',
        '点の割合×4 ≒ π'
      ], (rx0 + rx1) / 2, memoY, {
        size: as, alpha: a * 0.96, maxW: rx1 - rx0,
        color: C.indigo, border: 'rgba(43,91,132,.36)'
      });
      if (ry1 - ry0 > 32) {
        prPoly([[rx0, ry1], [rx1, ry1]], a * 0.6, { width: 1.1, seed: 540, jitter: 0.1 });
        prPoly([[rx0, ry1], [rx0, ry0]], a * 0.6, { width: 1.1, seed: 541, jitter: 0.1 });
        var py = ry1 - (ry1 - ry0) * (Math.PI - 2.6) / 1.0;
        prPoly([[rx0, py], [rx1, py]], a * 0.8, {
          color: C.indigo, width: 1.2, seed: 542, dash: [5, 4]
        });
        text('円周率 π (3.14)', rx0 + as * 0.6, py - as * 0.95, {
          size: as, align: 'left', alpha: a * 0.9, color: C.indigo, maxWidth: rx1 - rx0
        });
        var pts = [], j2, c2, q2, frac, v2;
        var shownRun = Math.max(8, shown);
        for (j2 = 1; j2 <= shownRun; j2 += Math.max(1, Math.floor(shownRun / 120))) {
          c2 = 0;
          for (q2 = 0; q2 < j2; q2++) {
            frac = prMontePt(q2);
            if (frac[0] * frac[0] + frac[1] * frac[1] <= 1) c2++;
          }
          v2 = 4 * c2 / j2;
          pts.push([lerp(rx0, rx1, j2 / N), ry1 - (ry1 - ry0) * clamp((v2 - 2.6) / 1.0, 0, 1)]);
        }
        if (pts.length > 1) prPoly(pts, a, { color: C.verm, width: Math.max(1.6, 2.0 * fx()), seed: 543 });
        text('中の点の割合 × 4 ≒ π（3.14に近づく）', (rx0 + rx1) / 2, b.y1 - as * 0.3, {
          size: as, weight: 700, alpha: a * 0.95, color: C.ink, maxWidth: rx1 - rx0
        });
      }
    }
    prNote('打った点 ' + revealed + ' 個（円の中 ' + cnt + ' 個） → (' + cnt + ' ÷ ' + shown + ') × 4 ≒ ' + est.toFixed(2),
      W / 2, b.y0 - as * 0.05, a, { size: prAxisFs(), maxWidth: W * 0.94 });
  }

  function prDrawScene5(a) {
    var step = S.pr5Step | 0;
    var ms = S.pr5Ms || 0;
    if (step === 0) {
      prHead(a, 'たくさんの偶然が重なると、決まった形が現れる', '8段の釘で左右に半分ずつ分かれると、真ん中が高い釣鐘型（二項分布）になる');
      prDrawGalton(a, ms);
    } else if (step === 1) {
      prHead(a, '回数を4倍にすると、ブレの幅はちょうど半分に縮む', '『n回投げる実験』を何度も繰り返した分布');
      prDrawSpread(a, ms);
    } else {
      prHead(a, '乱数で複雑な面積や現象を模擬する＝モンテカルロ法', '正方形の中の四分円に点を打ち、中の点の割合 × 4 ≒ π');
      prDrawMonte(a, ms);
    }
  }

  /* ================================================================== */
  /* Scene 6：汎用エンジン（6 / 5 / 24 / close）                          */
  /* ================================================================== */
  /* 点灯時刻は MP3 の無音区間を実測して同期（voiceAt 0.3s 加算済み） */
  var PR6_RECAP_T = [300, 2160, 3900, 5640, 7200, 8940];
  var PR6_K1_T = [4500, 9180, 14220];
  var PR6_K2_T = [300, 5120];
  var PR6_EX_T = [
    2970, 4090, 5200, 6240, 7130, 7960, 9470, 10110, 11550, 12590, 13690, 14610,
    16160, 17190, 18290, 19610, 20710, 21680, 22800, 24000, 25020, 26440, 27660, 28660
  ];

  var PR6_EX_LABELS = [
    '降水確率', '地震確率', '医療検査', '保険料', 'パスワード', '迷惑対策',
    'ゲーム設計', '作戦選択', '在庫判断', '混雑予測', '投資リスク', '品質検査',
    'ABテスト', '翻訳AI', '将棋AI', '渋滞模擬', '株価予測', '待ち行列',
    '通信補正', '暗号鍵', '公平抽選', '遺伝確率', '放射崩壊', '台風進路'
  ];

  /* --- recap の線画（コイン / 鍵 / 面積図 / 天秤 / 釣鐘 / 点群） --- */
  function pr6RecapIcon(kind, c, x, y, s) {
    var i, t, px, py;
    if (kind === 0) {
      /* コイン */
      c.beginPath();
      c.arc(x, y, s * 0.66, 0, TAU);
      c.stroke();
      c.beginPath();
      c.moveTo(x, y - s * 0.36);
      c.lineTo(x, y + s * 0.36);
      c.stroke();
      c.beginPath();
      c.arc(x + s * 0.02, y - s * 0.12, s * 0.16, Math.PI, Math.PI * 1.9);
      c.stroke();
    } else if (kind === 1) {
      /* 鍵（パスワード） */
      c.beginPath();
      c.arc(x - s * 0.30, y - s * 0.10, s * 0.30, 0, TAU);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.02, y + s * 0.06);
      c.lineTo(x + s * 0.62, y + s * 0.06);
      c.moveTo(x + s * 0.40, y + s * 0.06);
      c.lineTo(x + s * 0.40, y + s * 0.34);
      c.stroke();
    } else if (kind === 2) {
      /* 面積図（4分割） */
      c.beginPath();
      c.rect(x - s * 0.66, y - s * 0.50, s * 1.32, s * 1.00);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.66 + s * 0.30, y - s * 0.50);
      c.lineTo(x - s * 0.66 + s * 0.30, y + s * 0.50);
      c.moveTo(x - s * 0.66, y + s * 0.10);
      c.lineTo(x + s * 0.66, y + s * 0.10);
      c.stroke();
    } else if (kind === 3) {
      /* 天秤 */
      c.beginPath();
      c.moveTo(x, y + s * 0.52);
      c.lineTo(x, y - s * 0.42);
      c.moveTo(x - s * 0.52, y - s * 0.24);
      c.lineTo(x + s * 0.52, y - s * 0.24);
      c.stroke();
      c.beginPath();
      c.arc(x - s * 0.52, y - s * 0.02, s * 0.22, 0, Math.PI);
      c.stroke();
      c.beginPath();
      c.arc(x + s * 0.52, y - s * 0.02, s * 0.22, 0, Math.PI);
      c.stroke();
    } else if (kind === 4) {
      /* 釣鐘（二項分布） */
      c.beginPath();
      c.moveTo(x - s * 0.78, y + s * 0.44);
      for (i = 1; i <= 20; i++) {
        t = i / 20;
        px = x - s * 0.78 + t * s * 1.56;
        py = y + s * 0.44 - Math.exp(-Math.pow((t - 0.5) * 3.2, 2)) * s * 0.94;
        c.lineTo(px, py);
      }
      c.stroke();
    } else {
      /* 点群と四分円 */
      c.beginPath();
      c.rect(x - s * 0.60, y - s * 0.60, s * 1.20, s * 1.20);
      c.stroke();
      c.beginPath();
      c.arc(x - s * 0.60, y + s * 0.60, s * 1.20, -Math.PI / 2, 0);
      c.stroke();
      for (i = 0; i < 6; i++) {
        px = x - s * 0.60 + rnd(i * 5.1 + 2.3) * s * 1.05;
        py = y + s * 0.60 - rnd(i * 8.9 + 7.7) * s * 1.05;
        c.beginPath();
        c.arc(px, py, Math.max(0.8, s * 0.06), 0, TAU);
        c.fill();
      }
    }
  }

  /* --- 5つの型の線画 --- */
  function pr6TypeGlyph(kind, c, x, y, s) {
    var i, t, px, py;
    if (kind === 0) {
      /* 場合を数える：樹形図 */
      c.beginPath();
      c.moveTo(x - s * 0.80, y);
      c.lineTo(x - s * 0.28, y - s * 0.48);
      c.moveTo(x - s * 0.80, y);
      c.lineTo(x - s * 0.28, y);
      c.moveTo(x - s * 0.80, y);
      c.lineTo(x - s * 0.28, y + s * 0.48);
      c.stroke();
      for (i = -1; i <= 1; i++) {
        c.beginPath();
        c.moveTo(x - s * 0.28, y + i * s * 0.48);
        c.lineTo(x + s * 0.30, y + i * s * 0.60);
        c.moveTo(x - s * 0.28, y + i * s * 0.48);
        c.lineTo(x + s * 0.30, y + i * s * 0.20);
        c.stroke();
      }
      c.beginPath();
      c.arc(x - s * 0.80, y, s * 0.09, 0, TAU);
      c.fill();
    } else if (kind === 1) {
      /* 情報を更新：4分割の面積図 */
      c.beginPath();
      c.rect(x - s * 0.72, y - s * 0.56, s * 1.44, s * 1.12);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.72 + s * 0.34, y - s * 0.56);
      c.lineTo(x - s * 0.72 + s * 0.34, y + s * 0.56);
      c.moveTo(x - s * 0.72, y + s * 0.12);
      c.lineTo(x + s * 0.72, y + s * 0.12);
      c.stroke();
      c.beginPath();
      c.rect(x - s * 0.72, y - s * 0.56, s * 0.34, s * 0.68);
      c.fill();
    } else if (kind === 2) {
      /* 期待値で選ぶ：天秤 */
      c.beginPath();
      c.moveTo(x, y + s * 0.56);
      c.lineTo(x, y - s * 0.40);
      c.moveTo(x - s * 0.62, y - s * 0.18);
      c.lineTo(x + s * 0.52, y - s * 0.34);
      c.stroke();
      c.beginPath();
      c.arc(x - s * 0.62, y + s * 0.10, s * 0.24, 0, Math.PI);
      c.stroke();
      c.beginPath();
      c.arc(x + s * 0.52, y - s * 0.06, s * 0.24, 0, Math.PI);
      c.stroke();
    } else if (kind === 3) {
      /* 偶然の形：積み上がる棒 */
      c.beginPath();
      c.moveTo(x - s * 0.82, y + s * 0.54);
      c.lineTo(x + s * 0.82, y + s * 0.54);
      c.stroke();
      var hs = [0.16, 0.34, 0.62, 0.92, 0.62, 0.34, 0.16];
      for (i = 0; i < 7; i++) {
        var bw = s * 0.20;
        px = x - s * 0.74 + i * s * 0.213;
        c.beginPath();
        c.rect(px, y + s * 0.54 - hs[i] * s * 0.92, bw, hs[i] * s * 0.92);
        c.stroke();
      }
    } else {
      /* 乱数で模擬：四分円と点 */
      c.beginPath();
      c.rect(x - s * 0.68, y - s * 0.42, s * 1.16, s * 1.16);
      c.stroke();
      c.beginPath();
      c.arc(x - s * 0.68, y + s * 0.74, s * 1.16, -Math.PI / 2, 0);
      c.stroke();
      for (i = 0; i < 7; i++) {
        px = x - s * 0.68 + rnd(i * 4.3 + 1.9) * s * 1.05;
        py = y + s * 0.74 - rnd(i * 6.7 + 3.1) * s * 1.05;
        c.beginPath();
        c.arc(px, py, Math.max(0.8, s * 0.07), 0, TAU);
        c.fill();
      }
    }
  }

  /* --- 24事例の線画（1つ3〜6本の簡略な図） --- */
  function pr6ExGlyph(k, c, x, y, s) {
    var i, t, px, py;
    if (k === 0) {
      /* 降水確率：雲と雨粒 */
      c.beginPath();
      c.arc(x - s * 0.26, y - s * 0.16, s * 0.26, Math.PI * 0.6, Math.PI * 1.9);
      c.arc(x + s * 0.08, y - s * 0.30, s * 0.30, Math.PI * 1.0, Math.PI * 1.95);
      c.arc(x + s * 0.40, y - s * 0.14, s * 0.22, Math.PI * 1.2, Math.PI * 2.1);
      c.stroke();
      for (i = 0; i < 3; i++) {
        c.beginPath();
        c.moveTo(x - s * 0.34 + i * s * 0.34, y + s * 0.22);
        c.lineTo(x - s * 0.44 + i * s * 0.34, y + s * 0.60);
        c.stroke();
      }
    } else if (k === 1) {
      /* 地震確率：地面と揺れ */
      c.beginPath();
      c.moveTo(x - s * 0.86, y + s * 0.48);
      c.lineTo(x + s * 0.86, y + s * 0.48);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.70, y + s * 0.30);
      c.lineTo(x - s * 0.36, y - s * 0.10);
      c.lineTo(x - s * 0.06, y + s * 0.16);
      c.lineTo(x + s * 0.24, y - s * 0.32);
      c.lineTo(x + s * 0.56, y + s * 0.10);
      c.stroke();
    } else if (k === 2) {
      /* 医療検査：試験管 */
      c.beginPath();
      c.moveTo(x - s * 0.22, y - s * 0.62);
      c.lineTo(x - s * 0.22, y + s * 0.20);
      c.arc(x, y + s * 0.20, s * 0.22, Math.PI, 0, true);
      c.lineTo(x + s * 0.22, y - s * 0.62);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.26, y - s * 0.62);
      c.lineTo(x + s * 0.26, y - s * 0.62);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.16, y + s * 0.02);
      c.lineTo(x + s * 0.16, y + s * 0.02);
      c.stroke();
      c.beginPath();
      c.moveTo(x + s * 0.44, y - s * 0.30);
      c.lineTo(x + s * 0.70, y - s * 0.30);
      c.moveTo(x + s * 0.57, y - s * 0.44);
      c.lineTo(x + s * 0.57, y - s * 0.16);
      c.stroke();
    } else if (k === 3) {
      /* 保険料：盾 */
      c.beginPath();
      c.moveTo(x, y - s * 0.66);
      c.lineTo(x + s * 0.54, y - s * 0.42);
      c.lineTo(x + s * 0.46, y + s * 0.26);
      c.lineTo(x, y + s * 0.66);
      c.lineTo(x - s * 0.46, y + s * 0.26);
      c.lineTo(x - s * 0.54, y - s * 0.42);
      c.closePath();
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.16, y);
      c.lineTo(x - s * 0.02, y + s * 0.18);
      c.lineTo(x + s * 0.22, y - s * 0.16);
      c.stroke();
    } else if (k === 4) {
      /* パスワード：錠前 */
      c.beginPath();
      c.rect(x - s * 0.50, y - s * 0.10, s * 1.00, s * 0.72);
      c.stroke();
      c.beginPath();
      c.arc(x, y - s * 0.10, s * 0.32, Math.PI, 0);
      c.stroke();
      c.beginPath();
      c.arc(x, y + s * 0.24, Math.max(1, s * 0.10), 0, TAU);
      c.fill();
    } else if (k === 5) {
      /* 迷惑対策：封筒と斜線 */
      c.beginPath();
      c.rect(x - s * 0.70, y - s * 0.44, s * 1.40, s * 0.88);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.70, y - s * 0.44);
      c.lineTo(x, y + s * 0.06);
      c.lineTo(x + s * 0.70, y - s * 0.44);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.62, y + s * 0.58);
      c.lineTo(x + s * 0.62, y - s * 0.58);
      c.stroke();
    } else if (k === 6) {
      /* ゲーム設計：サイコロ */
      c.beginPath();
      c.rect(x - s * 0.54, y - s * 0.54, s * 1.08, s * 1.08);
      c.stroke();
      for (i = 0; i < 3; i++) {
        c.beginPath();
        c.arc(x - s * 0.24 + (i % 2) * s * 0.48, y - s * 0.24 + Math.floor(i / 2) * s * 0.48,
          Math.max(1, s * 0.09), 0, TAU);
        c.fill();
      }
    } else if (k === 7) {
      /* 作戦選択：分岐する矢印 */
      c.beginPath();
      c.moveTo(x - s * 0.74, y);
      c.lineTo(x - s * 0.10, y);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.10, y);
      c.lineTo(x + s * 0.66, y - s * 0.44);
      c.moveTo(x - s * 0.10, y);
      c.lineTo(x + s * 0.66, y + s * 0.44);
      c.stroke();
      c.beginPath();
      c.moveTo(x + s * 0.66, y - s * 0.44);
      c.lineTo(x + s * 0.40, y - s * 0.36);
      c.moveTo(x + s * 0.66, y + s * 0.44);
      c.lineTo(x + s * 0.40, y + s * 0.36);
      c.stroke();
    } else if (k === 8) {
      /* 在庫判断：箱の山 */
      c.beginPath();
      c.rect(x - s * 0.66, y + s * 0.06, s * 0.52, s * 0.52);
      c.rect(x - s * 0.06, y + s * 0.06, s * 0.52, s * 0.52);
      c.rect(x - s * 0.36, y - s * 0.52, s * 0.52, s * 0.52);
      c.stroke();
    } else if (k === 9) {
      /* 混雑予測：人の群れ */
      for (i = 0; i < 7; i++) {
        c.beginPath();
        c.arc(x - s * 0.52 + (i % 4) * s * 0.34, y - s * 0.30 + Math.floor(i / 4) * s * 0.56,
          Math.max(1, s * 0.11), 0, TAU);
        c.fill();
      }
    } else if (k === 10) {
      /* 投資リスク：上下に振れる線 */
      c.beginPath();
      c.moveTo(x - s * 0.80, y + s * 0.10);
      c.lineTo(x - s * 0.44, y - s * 0.40);
      c.lineTo(x - s * 0.12, y + s * 0.26);
      c.lineTo(x + s * 0.22, y - s * 0.52);
      c.lineTo(x + s * 0.54, y + s * 0.04);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.80, y + s * 0.10);
      c.lineTo(x + s * 0.80, y + s * 0.10);
      c.stroke();
    } else if (k === 11) {
      /* 品質検査：拡大鏡とチェック */
      c.beginPath();
      c.arc(x - s * 0.12, y - s * 0.10, s * 0.42, 0, TAU);
      c.stroke();
      c.beginPath();
      c.moveTo(x + s * 0.20, y + s * 0.20);
      c.lineTo(x + s * 0.58, y + s * 0.58);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.32, y - s * 0.10);
      c.lineTo(x - s * 0.14, y + s * 0.08);
      c.lineTo(x + s * 0.10, y - s * 0.26);
      c.stroke();
    } else if (k === 12) {
      /* ABテスト：2本の棒 */
      c.beginPath();
      c.rect(x - s * 0.62, y - s * 0.16, s * 0.40, s * 0.62);
      c.stroke();
      c.beginPath();
      c.rect(x + s * 0.06, y - s * 0.44, s * 0.40, s * 0.90);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.60, y + s * 0.54);
      c.lineTo(x + s * 0.64, y + s * 0.54);
      c.stroke();
    } else if (k === 13) {
      /* 翻訳AI：2つの吹き出し */
      c.beginPath();
      c.rect(x - s * 0.76, y - s * 0.52, s * 0.74, s * 0.52);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.42, y);
      c.lineTo(x - s * 0.52, y + s * 0.22);
      c.stroke();
      c.beginPath();
      c.rect(x + s * 0.02, y + s * 0.00, s * 0.74, s * 0.52);
      c.stroke();
      c.beginPath();
      c.moveTo(x + s * 0.42, y + s * 0.52);
      c.lineTo(x + s * 0.52, y + s * 0.72);
      c.stroke();
    } else if (k === 14) {
      /* 将棋AI：五角形の駒 */
      c.beginPath();
      c.moveTo(x - s * 0.42, y - s * 0.58);
      c.lineTo(x + s * 0.42, y - s * 0.58);
      c.lineTo(x + s * 0.54, y + s * 0.26);
      c.lineTo(x, y + s * 0.62);
      c.lineTo(x - s * 0.54, y + s * 0.26);
      c.closePath();
      c.stroke();
      c.beginPath();
      c.moveTo(x, y - s * 0.34);
      c.lineTo(x, y + s * 0.18);
      c.stroke();
    } else if (k === 15) {
      /* 渋滞模擬：車の列 */
      for (i = 0; i < 3; i++) {
        c.beginPath();
        c.rect(x - s * 0.78 + i * s * 0.54, y - s * 0.28, s * 0.42, s * 0.36);
        c.stroke();
        c.beginPath();
        c.arc(x - s * 0.62 + i * s * 0.54, y + s * 0.14, Math.max(1, s * 0.09), 0, TAU);
        c.arc(x - s * 0.50 + i * s * 0.54, y + s * 0.14, Math.max(1, s * 0.09), 0, TAU);
        c.fill();
      }
    } else if (k === 16) {
      /* 株価予測：折れ線 */
      c.beginPath();
      c.moveTo(x - s * 0.82, y + s * 0.50);
      c.lineTo(x + s * 0.82, y + s * 0.50);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.78, y + s * 0.30);
      c.lineTo(x - s * 0.36, y - s * 0.06);
      c.lineTo(x + s * 0.04, y + s * 0.14);
      c.lineTo(x + s * 0.44, y - s * 0.38);
      c.lineTo(x + s * 0.78, y - s * 0.16);
      c.stroke();
      c.setLineDash([s * 0.14, s * 0.12]);
      c.beginPath();
      c.moveTo(x + s * 0.44, y - s * 0.38);
      c.lineTo(x + s * 0.78, y - s * 0.52);
      c.stroke();
      c.setLineDash([]);
    } else if (k === 17) {
      /* 待ち行列：行列と窓口 */
      c.beginPath();
      c.rect(x + s * 0.34, y - s * 0.44, s * 0.40, s * 0.88);
      c.stroke();
      for (i = 0; i < 3; i++) {
        c.beginPath();
        c.arc(x - s * 0.56 + i * s * 0.34, y, Math.max(1, s * 0.12), 0, TAU);
        c.fill();
      }
    } else if (k === 18) {
      /* 通信補正：電波の強さ */
      for (i = 0; i < 4; i++) {
        c.beginPath();
        c.moveTo(x - s * 0.60 + i * s * 0.34, y + s * 0.52);
        c.lineTo(x - s * 0.60 + i * s * 0.34, y + s * 0.52 - (0.22 + i * 0.22) * s);
        c.stroke();
      }
      c.beginPath();
      c.moveTo(x - s * 0.72, y + s * 0.52);
      c.lineTo(x + s * 0.72, y + s * 0.52);
      c.stroke();
    } else if (k === 19) {
      /* 暗号鍵：鍵穴 */
      c.beginPath();
      c.arc(x, y + s * 0.06, s * 0.34, 0, TAU);
      c.stroke();
      c.beginPath();
      c.moveTo(x, y + s * 0.34);
      c.lineTo(x, y + s * 0.64);
      c.stroke();
      c.beginPath();
      c.arc(x, y + s * 0.06, s * 0.56, Math.PI * 1.1, Math.PI * 1.9);
      c.stroke();
    } else if (k === 20) {
      /* 公平抽選：抽選球 */
      c.beginPath();
      c.arc(x, y, s * 0.56, 0, TAU);
      c.stroke();
      c.beginPath();
      c.arc(x, y, s * 0.24, 0, TAU);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.16, y + s * 0.02);
      c.lineTo(x + s * 0.16, y + s * 0.02);
      c.stroke();
    } else if (k === 21) {
      /* 遺伝確率：二重らせん */
      for (i = 0; i <= 8; i++) {
        t = i / 8;
        px = x - s * 0.66 + t * s * 1.32;
        py = s * 0.34 * Math.sin(t * TAU);
        c.beginPath();
        c.arc(px, y - py, Math.max(0.9, s * 0.07), 0, TAU);
        c.fill();
        c.beginPath();
        c.arc(px, y + py, Math.max(0.9, s * 0.07), 0, TAU);
        c.fill();
      }
      c.beginPath();
      c.moveTo(x - s * 0.66, y);
      c.lineTo(x + s * 0.66, y);
      c.stroke();
    } else if (k === 22) {
      /* 放射崩壊：核と飛び出す線 */
      c.beginPath();
      c.arc(x, y, s * 0.28, 0, TAU);
      c.stroke();
      for (i = 0; i < 6; i++) {
        t = i * Math.PI / 3 + 0.3;
        c.beginPath();
        c.moveTo(x + Math.cos(t) * s * 0.42, y + Math.sin(t) * s * 0.42);
        c.lineTo(x + Math.cos(t) * s * 0.74, y + Math.sin(t) * s * 0.74);
        c.stroke();
      }
    } else {
      /* 台風進路：渦 */
      c.beginPath();
      for (i = 0; i <= 26; i++) {
        t = i / 26;
        var ang = t * TAU * 1.6;
        var rr = s * 0.72 * t;
        px = x + Math.cos(ang) * rr;
        py = y + Math.sin(ang) * rr;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke();
      c.beginPath();
      c.arc(x, y, Math.max(1, s * 0.09), 0, TAU);
      c.fill();
    }
  }

  /* --- 結び：サイコロと天秤、その向こうに光る1本の道 --- */
  function pr6DrawClose(c, w, h, a, st) {
    var tan = st && st.tan != null ? st.tan : 1;
    var f = Math.max(0.8, Math.min(1.4, w / 1000));
    var cy = h * 0.52;
    var s = Math.min(w * 0.075, h * 0.16);
    var i, t, px, py;

    c.save();
    c.globalAlpha = a;
    c.strokeStyle = '#222222';
    c.lineWidth = Math.max(1.6, 2.0 * f);
    c.lineCap = 'round';
    c.lineJoin = 'round';

    /* サイコロ */
    var dx = w * 0.26;
    c.beginPath();
    c.rect(dx - s * 0.80, cy - s * 0.80, s * 1.60, s * 1.60);
    c.stroke();
    c.fillStyle = '#222222';
    for (i = 0; i < 3; i++) {
      c.beginPath();
      c.arc(dx - s * 0.34 + (i % 2) * s * 0.68, cy - s * 0.34 + Math.floor(i / 2) * s * 0.68,
        Math.max(1.4, s * 0.13), 0, TAU);
      c.fill();
    }

    /* 天秤（皿は糸で吊る） */
    var bx = w * 0.50;
    c.beginPath();
    c.moveTo(bx, cy + s * 0.90);
    c.lineTo(bx, cy - s * 0.50);
    c.moveTo(bx - s * 0.80, cy - s * 0.30);
    c.lineTo(bx + s * 0.80, cy - s * 0.30);
    c.stroke();
    c.beginPath();
    c.moveTo(bx - s * 0.80, cy - s * 0.30);
    c.lineTo(bx - s * 0.80, cy - s * 0.06);
    c.moveTo(bx + s * 0.80, cy - s * 0.30);
    c.lineTo(bx + s * 0.80, cy - s * 0.06);
    c.stroke();
    c.beginPath();
    c.arc(bx - s * 0.80, cy - s * 0.04, s * 0.30, 0, Math.PI);
    c.stroke();
    c.beginPath();
    c.arc(bx + s * 0.80, cy - s * 0.04, s * 0.30, 0, Math.PI);
    c.stroke();

    /* 分岐する可能性の枝（朱） */
    var ox = w * 0.68, oy = cy;
    for (i = 0; i < 5; i++) {
      var rv = clamp((tan * 5 - i) / 1.0, 0, 1);
      if (rv <= 0.01) continue;
      var ang = -0.62 + i * 0.31;
      var ex = ox + Math.cos(ang) * w * 0.16 * rv;
      var ey = oy + Math.sin(ang) * h * 0.30 * rv;
      c.strokeStyle = i === 2 ? '#D94E41' : 'rgba(34,34,34,.42)';
      c.lineWidth = Math.max(1.4, (i === 2 ? 2.6 : 1.6) * f);
      c.beginPath();
      c.moveTo(ox, oy);
      c.lineTo(ex, ey);
      c.stroke();
      c.beginPath();
      c.arc(ex, ey, Math.max(1.4, s * 0.10), 0, TAU);
      c.fillStyle = i === 2 ? '#D94E41' : 'rgba(34,34,34,.42)';
      c.fill();
    }
    c.restore();

    var tx = w / 2, ty = cy + h * 0.30;
    text('1本の道が、光り出す', tx, ty, {
      size: Math.max(12, Math.min(16, 14 * f)), weight: 700,
      alpha: a * clamp(tan * 1.2, 0, 1), maxWidth: w * 0.9
    });
    if (px || py) { /* 未使用よけ */ }
  }

  var PR6 = {
    heading: '不確かさの場面なら、何でも。',
    kindsTitle: '確率の使い方 5つ',
    recap: [
      { label: 'コイン', draw: function (c, x, y, s) { pr6RecapIcon(0, c, x, y, s); } },
      { label: 'パスワード', lines: ['パス', 'ワード'], draw: function (c, x, y, s) { pr6RecapIcon(1, c, x, y, s); } },
      { label: '検査', draw: function (c, x, y, s) { pr6RecapIcon(2, c, x, y, s); } },
      { label: '期待値', draw: function (c, x, y, s) { pr6RecapIcon(3, c, x, y, s); } },
      { label: '釣鐘', draw: function (c, x, y, s) { pr6RecapIcon(4, c, x, y, s); } },
      { label: '乱数', draw: function (c, x, y, s) { pr6RecapIcon(5, c, x, y, s); } }
    ],
    types: [
      { title: '場合を数える', sub: '暗号・安全性', draw: function (c, x, y, s) { pr6TypeGlyph(0, c, x, y, s); } },
      { title: '情報を更新', sub: '検査・ベイズ', draw: function (c, x, y, s) { pr6TypeGlyph(1, c, x, y, s); } },
      { title: '期待値で選ぶ', sub: '保険・判断', draw: function (c, x, y, s) { pr6TypeGlyph(2, c, x, y, s); } },
      { title: '偶然の形', sub: '二項分布', draw: function (c, x, y, s) { pr6TypeGlyph(3, c, x, y, s); } },
      { title: '乱数で模擬', sub: 'シミュレーション', draw: function (c, x, y, s) { pr6TypeGlyph(4, c, x, y, s); } }
    ],
    examples: [],
    close: pr6DrawClose,
    t: { recap: PR6_RECAP_T, k1: PR6_K1_T, k2: PR6_K2_T, ex: PR6_EX_T }
  };
  (function () {
    for (var i = 0; i < 24; i++) {
      (function (idx) {
        PR6.examples.push({
          label: PR6_EX_LABELS[idx],
          draw: function (c, x, y, s) { pr6ExGlyph(idx, c, x, y, s); }
        });
      }(i));
    }
  }());

  function pr6Enter(step) { prEnter(6); s6gEnter(PR6, S.pr6, step); }
  function pr6Tick(step, ms) { s6gTick(PR6, S.pr6, step, ms); }

  /* 汎用エンジンの見出し（14px 目安）を 16px で描き直す。
     エンジン側は空文字にして、同じ位置・同じ行数で描く */
  function pr6Draw(a) {
    var st = S.pr6;
    if (!st || a <= 0.01) return;
    var savedHeading = PR6.heading;
    if (st.gridA > 0.01) PR6.heading = '';
    drawScene6Generic(PR6, st, a);
    PR6.heading = savedHeading;
    if (st.gridA > 0.01) {
      var L = s6gGridGeo(PR6);
      text(savedHeading, L.hcx, L.headTop + L.hLH * 0.5, {
        size: Math.max(13, Math.min(16, prHeadFs())),
        weight: 700, alpha: a * st.gridA, maxWidth: W * 0.92
      });
    }
  }

  /* ================================================================== */
  /* 各ステップの enter / tick（ms から決定論的に決める）                  */
  /* ================================================================== */
  function pr1Sub(s) { pr1Reset(); S.pr1Step = s; S.pr1P = 0; S.pr1Ms = 0; }
  function pr2Sub(s) { pr2Reset(); S.pr2Step = s; S.pr2P = 0; S.pr2Ms = 0; }
  function pr3Sub(s) { pr3Reset(); S.pr3Step = s; S.pr3P = 0; S.pr3Ms = 0; }
  function pr4Sub(s) { pr4Reset(); S.pr4Step = s; S.pr4Prog = 0; S.pr4Ms = 0; }
  function pr5Sub(s) { pr5Reset(); S.pr5Step = s; S.pr5P = 0; S.pr5Ms = 0; }

  function prE1(s) { prEnter(1); pr1Sub(s); }
  function prT1(s, ms) { S.pr1Step = s; S.pr1Ms = ms; S.pr1P = clamp(ms / PR1_DUR[s], 0, 1); }
  function prE2(s) { prEnter(2); pr2Sub(s); }
  function prT2(s, ms) { S.pr2Step = s; S.pr2Ms = ms; S.pr2P = clamp(ms / PR2_DUR[s], 0, 1); }
  function prE3(s) { prEnter(3); pr3Sub(s); }
  function prT3(s, ms) { S.pr3Step = s; S.pr3Ms = ms; S.pr3P = clamp(ms / PR3_DUR[s], 0, 1); }
  function prE4(s) { prEnter(4); pr4Sub(s); }
  function prT4(s, ms) { S.pr4Step = s; S.pr4Ms = ms; S.pr4Prog = clamp(ms / PR4_DUR[s], 0, 1); }
  function prE5(s) { prEnter(5); pr5Sub(s); }
  function prT5(s, ms) { S.pr5Step = s; S.pr5Ms = ms; S.pr5P = clamp(ms / PR5_DUR[s], 0, 1); }

  /* ================================================================== */
  /* 体験（スライダー）の読み上げ                                          */
  /* ================================================================== */
  function prUpdateReadout(str) {
    if (!readoutEl) return;
    if (readoutEl.textContent !== str) readoutEl.textContent = str;
  }
  function prReadoutN() {
    var n = clamp(Math.round((S.pr1N || 20) / 5) * 5, 5, 500);
    prUpdateReadout('試行 ' + n + ' 回 ／ 表 ' + prHeads(n) + ' 回 ／ 割合 ' + prFmt(prHeads(n) / n, 3));
    if (nValue) nValue.textContent = String(n);
  }
  function prReadoutB() {
    var D = clamp(Math.round((S.pr3D || 10) / 5) * 5, 5, 200);
    var m = pr3Mix(D);
    prUpdateReadout('有病 ' + D + ' 人 ／ 陽性 ' + prFmt(m.pos, 1) + ' 人 ／ 的中率 ' + prPct(m.ppv) + '%');
    if (nValue) nValue.textContent = String(D);
  }
  function prReadoutE() {
    var p = clamp(Math.round(S.pr4P || 10), 5, 40);
    var E = pr4EV(p);
    prUpdateReadout('当たり ' + p + '% ／ 期待値 ' + prFmt(E, 0) + ' 円 ／ 収支 ' +
      (E - 200 >= 0 ? '+' : '−') + Math.abs(Math.round(E - 200)) + ' 円');
    if (nValue) nValue.textContent = String(p);
  }

  /* テンプレートの draw() は未知の kind で「x = …」を書き込むので、
     この3つの体験のあいだだけ、その1行を止める */
  function prPromptActive() {
    if (mode !== 'waiting' || !promptEl || promptEl.hidden) return false;
    var k = promptKind();
    return k === 'prn' || k === 'prb' || k === 'pre';
  }
  /* 他単元（explog / seq）も同じ readoutEl を包むため、鎖を切らないよう
     「いま付いている setter」を前段として呼ぶ形で包み直す。
     seq.js は後から読み込まれて包み直すので、描画のたびに自分の番か確かめる */
  var prGuardSet = null;
  function prEnsureGuard() {
    if (!readoutEl) return;
    try {
      var cur = Object.getOwnPropertyDescriptor(readoutEl, 'textContent') ||
        Object.getOwnPropertyDescriptor(Node.prototype, 'textContent');
      if (!cur || !cur.set || cur.set === prGuardSet) return;
      var prevSet = cur.set, prevGet = cur.get;
      var mine = function (v) {
        if (prPromptActive() && /^x = /.test(String(v))) return;
        prevSet.call(this, v);
      };
      Object.defineProperty(readoutEl, 'textContent', {
        configurable: true,
        get: function () { return prevGet ? prevGet.call(this) : ''; },
        set: mine
      });
      prGuardSet = mine;
    } catch (e) { /* 失敗しても表示が少し残るだけ */ }
  }
  prEnsureGuard();

  /* ================================================================== */
  /* 本描画（シーン別）                                                  */
  /* ================================================================== */
  function prDraw() {
    if (S.pr1A > 0.01) prDrawScene1(S.pr1A);
    if (S.pr2A > 0.01) prDrawScene2(S.pr2A);
    if (S.pr3A > 0.01) prDrawScene3(S.pr3A);
    if (S.pr4A > 0.01) prDrawScene4(S.pr4A);
    if (S.pr5A > 0.01) prDrawScene5(S.pr5A);
    if (S.pr6A > 0.01) pr6Draw(S.pr6A);
    /* 体験中の読み上げ（テンプレートは未知の kind を知らないため） */
    if (prPromptActive()) {
      prEnsureGuard();
      var k = promptKind();
      if (k === 'prn') prReadoutN();
      else if (k === 'prb') prReadoutB();
      else prReadoutE();
    }
  }

  /* ================================================================== */
  /* ステップ定義（23ステップ）                                          */
  /* ================================================================== */
  var STEPS_PROB = [
    /* ---- Scene 1：偶然の中にある確かな数字 ---- */
    {
      id: 'pr1-coin', scene: 1, dur: 9000, voiceAt: 0.3,
      speech: 'コインを十回投げても、おもてが五回ちょうどになるとは限りません。少ない回数では、結果は大きくバラつきます。',
      enter: function () { prE1(0); },
      tick: function (p, ms) { prT1(0, ms); }
    },
    {
      id: 'pr1-law', scene: 1, dur: 11400, voiceAt: 0.3,
      speech: 'でも、百回、五百回と回数を増やしていくと、おもての割合は、不思議なくらい〇・五、つまり半分に近づいていきます。これを大数の法則と呼び、たくさん繰り返したときに近づくこの割合こそが『確率』の正体なんです。',
      enter: function () { prE1(1); },
      tick: function (p, ms) { prT1(1, ms); }
    },
    {
      id: 'pr1-play', scene: 1, dur: 7500, voiceAt: 0.3,
      interactive: true, interactiveKind: 'prn',
      speech: '投げる回数のスライダーを動かして、少ないときのブレと、増やしたときの落ち着きを比べてみましょう。',
      enter: function () { prE1(2); },
      tick: function (p, ms) { prT1(2, ms); }
    },
    /* ---- Scene 2：樹形図とパスワードを守る力 ---- */
    {
      id: 'pr2-tree', scene: 2, dur: 12000, voiceAt: 0.3,
      speech: '確率を計算する第一歩は、全部で何通りあるかを漏れなく数えること。たとえば色二通り、形三通り、サイズ二通りなら、枝分かれの数をかけて、二かける三かける二の十二通りになります。',
      enter: function () { prE2(0); },
      tick: function (p, ms) { prT2(0, ms); }
    },
    {
      id: 'pr2-perm', scene: 2, dur: 15000, voiceAt: 0.3,
      speech: '並べる順番まで区別するのが順列、選ぶだけなら組合せです。たとえば、A、B、Cの三人を一列に並べると、三かける二かける一で六通り。でも順番を気にせず三人を選ぶだけなら、一通りだけになります。十人から三人を選ぶときも、並べるなら七百二十通り、選ぶだけなら同じ三人の並び替え六通りぶんの重複を割って、百二十通りになるんです。',
      enter: function () { prE2(1); },
      tick: function (p, ms) { prT2(1, ms); }
    },
    {
      id: 'pr2-pass', scene: 2, dur: 13200, voiceAt: 0.3,
      speech: 'スマホの暗証番号も掛け算です。数字四桁なら十を四回かけて一万通り。でも、英数字と記号を十二桁にすれば通り数は天文学的な数になり、候補を全部ためす総当たりではほぼ破れなくなるんです。',
      enter: function () { prE2(2); },
      tick: function (p, ms) { prT2(2, ms); }
    },
    {
      id: 'pr2-birth', scene: 2, dur: 14500, voiceAt: 0.3,
      speech: 'ちなみに、四十人のクラスに同じ誕生日のペアがいる確率は、およそ九割もあります。一年は三百六十五日しかないのに、四十人から二人を選ぶ組合せは四十かける三十九わる二で七百八十組もあります。それだけチャンスが多いので、およそ九割もの確率で重なるんです。',
      enter: function () { prE2(3); },
      tick: function (p, ms) { prT2(3, ms); }
    },
    /* ---- Scene 3：新しい情報で確率を更新する ---- */
    {
      id: 'pr3-test', scene: 3, dur: 13500, voiceAt: 0.3,
      speech: '新しい結果が分かったときに確率を見直すのが『条件付き確率』です。千人に十人だけかかる珍しい病気。病気の人の九割を正しく陽性、つまり病気の反応ありとし、健康な人の五パーセントを誤って陽性にしてしまう検査で陽性が出ました。本当に病気の確率は何パーセントでしょう。',
      enter: function () { prE3(0); },
      tick: function (p, ms) { prT3(0, ms); }
    },
    {
      id: 'pr3-bayes', scene: 3, dur: 14000, voiceAt: 0.3,
      speech: '病気の十人のうち正しく陽性は九人。一方、健康な九百九十人の五パーセント、およそ五十人も誤って陽性になります。陽性全体の中で本当に病気の人は、およそ十五パーセントなんです。',
      enter: function () { prE3(1); },
      tick: function (p, ms) { prT3(1, ms); }
    },
    {
      id: 'pr3-se', scene: 3, dur: 12500, voiceAt: 0.3,
      speech: '検査の正確さだけでなく、もともと病気がどれくらい珍しいかで、陽性の的中率は大きく変わるんです。病気の人数が増えるほど、陽性が出たときに本当に病気である確率はぐんと高くなります。',
      enter: function () { prE3(2); },
      tick: function (p, ms) { prT3(2, ms); }
    },
    {
      id: 'pr3-play', scene: 3, dur: 7600, voiceAt: 0.3,
      interactive: true, interactiveKind: 'prb',
      speech: '千人あたりの病気の人数を動かして、陽性が出たときの本当の確率がどう変わるか確かめてみましょう。',
      enter: function () { prE3(3); },
      tick: function (p, ms) { prT3(3, ms); }
    },
    /* ---- Scene 4：期待値で「損か得か」を読む ---- */
    {
      id: 'pr4-ev', scene: 4, dur: 13000, voiceAt: 0.3,
      speech: '一回二百円で、十パーセントの確率で千円が当たるくじ。何回も引いたとき、一回あたり平均いくら戻ってくるかを表すのが、期待値です。千円かける十パーセントで、期待値は百円になります。',
      enter: function () { prE4(0); },
      tick: function (p, ms) { prT4(0, ms); }
    },
    {
      id: 'pr4-play', scene: 4, dur: 7600, voiceAt: 0.3,
      interactive: true, interactiveKind: 'pre',
      speech: '当たる確率を動かして、期待値が参加費二百円とつり合うラインを探してみましょう。',
      enter: function () { prE4(1); },
      tick: function (p, ms) { prT4(1, ms); }
    },
    {
      id: 'pr4-insure', scene: 4, dur: 10000, voiceAt: 0.3,
      speech: '事故の確率と補償額から決める保険料、当たり確率と景品から設計するガチャ、天気ごとの売上と売れ残りを比べる仕入れ数など、どれも期待値を土台に判断されているんです。',
      enter: function () { prE4(2); },
      tick: function (p, ms) { prT4(2, ms); }
    },
    {
      id: 'pr4-risk', scene: 4, dur: 11500, voiceAt: 0.3,
      speech: '二割で千円が当たるコツコツ型と、二パーセントで一万円が当たる一発勝負型。どちらも平均の期待値は同じ二百円ですが、後者は九十八パーセントがハズレで結果のブレがずっと大きくなります。平均だけでなく、ばらつきも見る必要があるんです。',
      enter: function () { prE4(3); },
      tick: function (p, ms) { prT4(3, ms); }
    },
    /* ---- Scene 5：偶然が生む美しい山と、乱数のシミュレーション ---- */
    {
      id: 'pr5-galton', scene: 5, dur: 10900, voiceAt: 0.3,
      speech: '釘の間を左右ランダムに落ちる玉を落とします。全部右や全部左へ偏る道筋は少なく、左右半々になる真ん中へ行く道筋が一番多いため、たくさん落とすと釣鐘型の山、二項分布がつみ上がります。',
      enter: function () { prE5(0); },
      tick: function (p, ms) { prT5(0, ms); }
    },
    {
      id: 'pr5-spread', scene: 5, dur: 13000, voiceAt: 0.3,
      speech: '『コインを十回投げる実験』を何度も繰り返して、おもての割合がどれくらい出やすいかをグラフにすると、真ん中が高い山になります。一回あたりの投げる回数を四倍の四十回、さらに百六十回と増やすたび、この山の横幅、つまり結果のブレはちょうど半分ずつに縮んでいくんです。',
      enter: function () { prE5(1); },
      tick: function (p, ms) { prT5(1, ms); }
    },
    {
      id: 'pr5-monte', scene: 5, dur: 14500, voiceAt: 0.3,
      speech: '偶然の力、つまり乱数は計算の道具にもなります。一辺一の正方形の面積は一、その中の四ぶんの一の円の面積は円周率わる四なので、ランダムに点をたくさん打つと、円に入る割合は面積比の『円周率わる四』に近づきます。だから割合を四倍すると三・一四が求まるんです。このように、式で解きにくい面積や天気を大量の乱数で調べる技を、モンテカルロ法と言います。',
      enter: function () { prE5(2); },
      tick: function (p, ms) { prT5(2, ms); }
    },
    /* ---- Scene 6：不確かな世界を納得して選ぶ ---- */
    {
      id: 'pr6-recap', scene: 6, dur: 13400, voiceAt: 0.3,
      speech: 'コインの収束、パスワードの守り、検査の確率、くじの期待値、偶然の釣鐘、乱数の模擬。どれも確率の考え方が生きていました。',
      enter: function () { pr6Enter(0); },
      tick: function (p, ms) { pr6Tick(0, ms); }
    },
    {
      id: 'pr6-kinds-1', scene: 6, dur: 16000, voiceAt: 0.3,
      speech: '確率の使い方は、大きく五つあります。一つ目は、起こりやすさを数えて安全性を測ること。二つ目は、新しい情報で確率を正しく更新すること。三つ目は、期待値で長い目の損得を見積もること。',
      enter: function () { pr6Enter(1); },
      tick: function (p, ms) { pr6Tick(1, ms); }
    },
    {
      id: 'pr6-kinds-2', scene: 6, dur: 12000, voiceAt: 0.3,
      speech: '四つ目は、たくさんの偶然から全体の分布を読むこと。五つ目は、乱数を大量に使って複雑な現象をシミュレーションすることです。',
      enter: function () { pr6Enter(2); },
      tick: function (p, ms) { pr6Tick(2, ms); }
    },
    {
      id: 'pr6-many', scene: 6, dur: 26500, voiceAt: 0.3,
      speech: '不確かさと向き合う場面なら、なんでも。降水確率、地震確率、医療検査、保険料、パスワード、迷惑メール、ゲーム設計、スポーツ戦略、在庫判断、混雑予測、投資リスク、品質検査。A/Bテスト、翻訳AI、囲碁将棋AI、渋滞模擬、株価モデル、待ち行列、通信エラー、暗号鍵、抽選の公平、遺伝の法則、放射崩壊、台風進路。',
      enter: function () { pr6Enter(3); },
      tick: function (p, ms) { pr6Tick(3, ms); }
    },
    {
      id: 'pr6-close', scene: 6, dur: 10900, voiceAt: 0.5,
      speech: '未来は百パーセント決まっていないからこそ、確率が役に立つ。偶然に振り回されず、納得して一歩を選ぶための知恵なんです。',
      enter: function () { pr6Enter(4); },
      tick: function (p, ms) { pr6Tick(4, ms); }
    }
  ];

  /* ================================================================== */
  /* 登録                                                                */
  /* ================================================================== */
  registerExternalUnit({
    key: 'prob',
    exGlyph: pr6ExGlyph,
    order: 8,
    title: '確率 — 不確かさを数字で読む',
    short: '確率',
    sub: '不確かさを数字で読む',
    sceneTitles: {
      1: '偶然の中にある確かな数字',
      2: '樹形図とパスワードを守る力',
      3: '新しい情報で確率を更新する',
      4: '期待値で「損か得か」を読む',
      5: '偶然が生む山と、乱数のシミュレーション',
      6: '不確かな世界を納得して選ぶ'
    },
    total: 6,
    endTitle: '偶然を数字にすれば、迷わず選べる',
    endText: 'コインの収束も、パスワードの守りも、検査結果の読み方も、保険やゲームの期待値も。確率は、不確かな世界で納得して選ぶための羅針盤です。',
    canvasLabel: '確率の手描き風アニメーション。コインの表の割合が0.5へ収束する折れ線、樹形図と通り数、パスワードの総当たり時間、1000人のマス目による検査の面積図、くじの期待値の天秤、ゴルトンボードの二項分布、モンテカルロ法の点群を6つのシーンで表示します。',
    cardMeta: '全6シーン・約5分',
    cardSvg:
      '<svg viewBox="0 0 120 72" fill="none" stroke="currentColor" stroke-width="2.2" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<rect x="14" y="12" width="26" height="26" rx="4" transform="rotate(-12 27 25)"/>' +
      '<circle cx="22" cy="20" r="1.9" fill="currentColor" stroke="none"/>' +
      '<circle cx="33" cy="30" r="1.9" fill="currentColor" stroke="none"/>' +
      '<path d="M52 60 H110" opacity=".45"/>' +
      '<path d="M56 58 L64 44 L72 50 L82 30 L92 38 L104 22" stroke="#D94E41"/>' +
      '<path d="M54 32 H108" stroke="#D94E41" stroke-width="1.2" stroke-dasharray="4 4" opacity=".7"/>' +
      '</svg>',
    steps: STEPS_PROB,
    audioMs: PR_AUDIO,
    prompts: {
      prn: {
        title: '試行回数を変えてみよう',
        hint: 'スライダー（または左右の矢印キー）で投げる回数を動かすと、表の割合の折れ線が伸び縮みします。少ないときと、増やしたときを見比べてみましょう。',
        slider: {
          box: stageSlider, range: nRange, labelEl: nLabel, labelText: '試行回数',
          min: 5, max: 500, step: 5,
          get: function () { return S.pr1N; },
          set: function (v) { S.pr1N = clamp(Math.round(v / 5) * 5, 5, 500); },
          format: function (v) { return String(Math.round(v / 5) * 5); },
          valueText: function () {
            var n = clamp(Math.round(S.pr1N / 5) * 5, 5, 500);
            return '試行 ' + n + ' 回、表 ' + prHeads(n) + ' 回、割合 ' + prFmt(prHeads(n) / n, 3);
          }
        },
        readout: prReadoutN
      },
      prb: {
        title: '病人の数を変えてみよう',
        hint: 'スライダーで1000人中の有病者数を動かすと、陽性が出たときに本当に病気である確率が変わります。',
        slider: {
          box: stageSlider, range: nRange, labelEl: nLabel, labelText: '有病者数',
          min: 5, max: 200, step: 5,
          get: function () { return S.pr3D; },
          set: function (v) { S.pr3D = clamp(Math.round(v / 5) * 5, 5, 200); },
          format: function (v) { return String(Math.round(v / 5) * 5); },
          valueText: function () {
            var D = clamp(Math.round(S.pr3D / 5) * 5, 5, 200);
            return '有病 ' + D + ' 人、陽性的中率 ' + prPct(pr3Mix(D).ppv) + ' パーセント';
          }
        },
        readout: prReadoutB
      },
      pre: {
        title: '当たる確率を変えてみよう',
        hint: 'スライダーで当たり確率を動かすと、期待値と収支が変わります。参加費200円とつり合うのは何パーセントでしょう。',
        slider: {
          box: stageSlider, range: nRange, labelEl: nLabel, labelText: '当たり確率（%）',
          min: 5, max: 40, step: 1,
          get: function () { return S.pr4P; },
          set: function (v) { S.pr4P = clamp(Math.round(v), 5, 40); },
          format: function (v) { return String(Math.round(v)); },
          valueText: function () {
            var p = clamp(Math.round(S.pr4P), 5, 40);
            return '当たり ' + p + ' パーセント、期待値 ' + prFmt(pr4EV(p), 0) + ' 円';
          }
        },
        readout: prReadoutE
      }
    },
    draw: prDraw,
    resetState: prResetState,
    resetStep: prResetStep,
    alphas: [
      ['pr1A', 'pr1AT'], ['pr2A', 'pr2AT'], ['pr3A', 'pr3AT'],
      ['pr4A', 'pr4AT'], ['pr5A', 'pr5AT'], ['pr6A', 'pr6AT']
    ]
  });
}());
