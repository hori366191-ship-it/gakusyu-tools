/* ================================================================== */
/* 単元7.5「ネイピア数 e — 増え続ける世界の基準」(key: napier)         */
/*   状態はすべて S.np* （resetState で毎回初期化する）                */
/*   24ステップ / 6シーン / 体験3つ（npd・npa・npk）                   */
/*   シークで同じ絵になるよう、時刻 ms から決定論的に描画する。        */
/* ================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------ */
  /* 音声の仮尺（一括音声生成後に実測値で上書きする）                    */
  /* ------------------------------------------------------------------ */
  var NP_AUDIO = {
    'np1-drink': 13680, 'np1-half': 23496, 'np1-split': 30480, 'np1-play': 9048,
    'np2-bank': 27048, 'np2-continuous': 17064,
    'np3-why': 18528, 'np3-deriv': 34104, 'np3-bridge': 49800, 'np3-bridge2': 40608, 'np3-play': 15312, 'np3-easy': 19584,
    'np4-grow': 53040, 'np4-cool': 15072, 'np4-play': 10320, 'np4-decay': 11256,
    'np5-normal': 13344, 'np5-ai': 18504, 'np5-euler': 13440,
    'np6-recap': 12288, 'np6-kinds-1': 17472, 'np6-kinds-2': 9984,
    'np6-many': 29616, 'np6-close': 14904
  };

  /* 各シーンの基準尺（tick の進み具合を ms から決める）
     実音声 p 同期後は同期 ms = p × ステップ dur になるため、NP_DUR は
     各ステップの設計尺 dur に合わせ、npT* の P = ms / NP_DUR がちょうど p になるようにする
     （体験ステップのエントリは描画で ms を使わないため従来値を保持） */
  var NP_DUR = [
    [12000, 17000, 18000, 9600],
    [19000, 15000],
    [12000, 16500, 44000, 36000, 15900, 14000],
    [13000, 15500, 10900, 12100],
    [13500, 17000, 14200]
  ];

  /* 実音声同期用：tick の進捗 p (0..1) を設計尺 dur のミリ秒へ変換する。
     音声が仮尺より長いステップでも、内部演出が実音声の長さへ厳密に伸縮して同期する。
     p が無い経路では従来の生 ms へフォールバックする */
  function npSyncMs(p, ms, dur) {
    return (p != null && isFinite(p)) ? clamp(p, 0, 1) * dur : ms;
  }

  var TAU = Math.PI * 2;
  var NP_E = Math.E;
  var NP_N_STEPS = [1, 2, 3, 4, 6, 10, 20, 50, 100, 500, 1000];

  /* ------------------------------------------------------------------ */
  /* 共通レイアウト・手描きヘルパー                                      */
  /* ------------------------------------------------------------------ */
  function npNarrow() { return W < 620; }
  function npShort() { return H < 185; }
  function npReserve() {
    return (typeof sliderReserve === 'function') ? sliderReserve() : 0;
  }
  function npRightLimit() { return W - (W < 620 ? 52 : 58); }

  /* 文字サイズ基準：描画基盤の共通基準（軸 fsAxis / 主要数値 fsValue / 見出し fsTitle）に統一する */
  function npAxisFs() { return fsAxis(); }
  function npNumFs() { return fsValue(); }
  function npHeadFs() { return fsTitle(); }

  function npBox() {
    var n = npNarrow();
    var fs = npHeadFs();
    var as = npAxisFs();
    var topY = Math.max(H * (n ? 0.24 : 0.215), Math.max(14, H * 0.072) + fs * 1.38 + as * 1.15);
    var b = {
      x0: W * (n ? 0.065 : 0.085),
      x1: (typeof qSafeRight === 'function') ? qSafeRight(W * (n ? 0.93 : 0.935)) : W * 0.93,
      y0: topY,
      y1: H - Math.max(16, H * 0.085) - npReserve()
    };
    if (b.y1 < b.y0 + 36) b.y1 = b.y0 + 36;
    return b;
  }

  function npRamp(ms, t0, t1) { return clamp((ms - t0) / ((t1 - t0) || 1), 0, 1); }

  function npHead(a, line1, line2) {
    var fs = npHeadFs();
    var y = Math.max(14, H * 0.072);
    text(line1, W / 2, y, { size: fs, weight: 700, alpha: a, maxWidth: W * 0.93 });
    if (line2 && !npShort()) {
      text(line2, W / 2, y + fs * 1.38, {
        size: npAxisFs(), color: C.indigo, weight: 600, alpha: a * 0.96, maxWidth: W * 0.94
      });
    }
  }

  function npNote(str, x, y, a, opt) {
    opt = opt || {};
    text(str, x, y, {
      size: opt.size || npAxisFs(),
      color: opt.color || C.light,
      alpha: a * (opt.alpha == null ? 1 : opt.alpha),
      align: opt.align || 'center',
      weight: opt.weight || 600,
      maxWidth: opt.maxWidth || W * 0.46,
      family: opt.family || FONT
    });
  }

  function npPoly(pts, a, opt) {
    if (!pts || pts.length < 2 || a <= 0.01) return;
    opt = opt || {};
    inkPts(pts, {
      color: opt.color || C.ink,
      width: opt.width || Math.max(1.4, 1.7 * fx()),
      jitter: opt.jitter == null ? 0.22 : opt.jitter,
      seed: opt.seed || 71,
      alpha: a,
      dash: opt.dash
    });
  }

  function npDash(x1, y1, x2, y2, color, a, opt) {
    opt = opt || {};
    if (a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = color;
    ctx.lineWidth = opt.width || Math.max(1.1, 1.35 * fx());
    ctx.setLineDash(opt.dash || [5, 5]);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  function npBar(x, y, w, h, fill, a) {
    if (w <= 0.3 || h <= 0.3 || a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
  }

  function npRoundBar(x, y, w, h, r, fill, stroke, a) {
    if (w <= 0.3 || h <= 0.3 || a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = a;
    roundRectPath(x, y, w, h, Math.min(r, w / 2, h / 2));
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = Math.max(1, 1.15 * fx());
      ctx.stroke();
    }
    ctx.restore();
  }

  function npDot(x, y, r, color, a) {
    if (a <= 0.01 || r <= 0.2) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  function npChip(cx, cy, w, h, label, opt) {
    opt = opt || {};
    var a = opt.alpha == null ? 1 : opt.alpha;
    if (a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = a;
    roundRectPath(cx - w / 2, cy - h / 2, w, h, Math.min(8, h * 0.28));
    ctx.fillStyle = opt.fill || '#FBF9F2';
    ctx.fill();
    ctx.strokeStyle = opt.stroke || 'rgba(34,34,34,.30)';
    ctx.lineWidth = Math.max(1, 1.2 * fx());
    ctx.stroke();
    ctx.restore();
    text(label, cx, cy + 0.5, {
      size: opt.size || npNumFs(),
      color: opt.color || C.ink,
      weight: opt.weight || 700,
      alpha: a,
      maxWidth: w - 8,
      family: opt.family || FONT
    });
  }

  function npArrow(x1, y1, x2, y2, color, a, w) {
    if (a <= 0.01) return;
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var hl = Math.max(5, Math.min(11, Math.hypot(x2 - x1, y2 - y1) * 0.28));
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = w || Math.max(1.4, 1.6 * fx());
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - hl * Math.cos(ang - 0.42), y2 - hl * Math.sin(ang - 0.42));
    ctx.lineTo(x2 - hl * Math.cos(ang + 0.42), y2 - hl * Math.sin(ang + 0.42));
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  /* 手描き風のパワードリンク瓶 */
  function npBottle(cx, cy, w, h, fillRatio, label, a, accent) {
    if (a <= 0.01 || w < 6 || h < 12) return;
    var nw = w * 0.42, nh = h * 0.16;
    var bx = cx - w / 2, by = cy - h / 2 + nh;
    var bh = h - nh;
    var capY = cy - h / 2;
    ctx.save();
    ctx.globalAlpha = a;
    /* 液体 */
    if (fillRatio > 0.01) {
      var lh = Math.max(2, (bh - 4) * clamp(fillRatio, 0, 1));
      ctx.fillStyle = accent || 'rgba(43,91,132,.26)';
      roundRectPath(bx + 2, by + bh - 2 - lh, w - 4, lh, Math.min(5, w * 0.16));
      ctx.fill();
    }
    /* 本体輪郭 */
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = Math.max(1.2, 1.5 * fx());
    roundRectPath(bx, by, w, bh, Math.min(7, w * 0.22));
    ctx.stroke();
    /* 瓶の首・キャップ */
    roundRectPath(cx - nw / 2, capY, nw, nh + 2, 2);
    ctx.fillStyle = '#FBF9F2';
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    if (label) {
      text(label, cx, by + bh * 0.56, {
        /* 瓶ラベル（1/2・+100% 等）は軸サイズ（npAxisFs）で表示し、小さく潰れないようにする */
        size: npAxisFs(),
        color: C.ink, weight: 700, alpha: a, maxWidth: w - 4
      });
    }
  }

  /* 手描き風のコーヒーカップ＋湯気 */
  function npCoffeeCup(cx, cy, s, steamPhase, a) {
    if (a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = Math.max(1.3, 1.6 * fx());
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    /* カップ本体 */
    var cw = s * 1.1, ch = s * 0.86;
    roundRectPath(cx - cw / 2, cy - ch / 2, cw, ch, s * 0.18);
    ctx.fillStyle = '#FBF9F2';
    ctx.fill();
    ctx.stroke();
    /* 液面 */
    ctx.fillStyle = 'rgba(130,82,48,.34)';
    ctx.fillRect(cx - cw / 2 + 2, cy - ch / 2 + ch * 0.18, cw - 4, ch * 0.22);
    /* 取っ手 */
    ctx.beginPath();
    ctx.arc(cx + cw / 2, cy, ch * 0.28, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
    /* 受け皿 */
    ctx.beginPath();
    ctx.moveTo(cx - cw * 0.72, cy + ch / 2 + s * 0.08);
    ctx.lineTo(cx + cw * 0.72, cy + ch / 2 + s * 0.08);
    ctx.stroke();
    /* 湯気 */
    ctx.strokeStyle = C.verm;
    ctx.lineWidth = Math.max(1.1, 1.3 * fx());
    for (var i = -1; i <= 1; i++) {
      var sx = cx + i * s * 0.26;
      var sy0 = cy - ch / 2 - s * 0.12;
      ctx.beginPath();
      ctx.moveTo(sx, sy0);
      ctx.quadraticCurveTo(
        sx + Math.sin(steamPhase + i) * s * 0.14, sy0 - s * 0.22,
        sx - Math.sin(steamPhase + i) * s * 0.08, sy0 - s * 0.44
      );
      ctx.stroke();
    }
    ctx.restore();
  }

  /* 数値計算ヘルパー */
  function npPowN(n) { return Math.pow(1 + 1 / n, n); }
  function npCurN() { return NP_N_STEPS[clamp(Math.round(S.npdIdx || 0), 0, NP_N_STEPS.length - 1)]; }
  function npCoolTemp(t, k) { return 20 + 70 * Math.exp(-k * t); }

  /* ------------------------------------------------------------------ */
  /* 状態のリセット                                                      */
  /* ------------------------------------------------------------------ */
  function np1Reset() { S.np1Step = 0; S.np1Ms = 0; S.np1P = 0; }
  function np2Reset() { S.np2Step = 0; S.np2Ms = 0; S.np2P = 0; }
  function np3Reset() { S.np3Step = 0; S.np3Ms = 0; S.np3P = 0; }
  function np4Reset() { S.np4Step = 0; S.np4Ms = 0; S.np4P = 0; }
  function np5Reset() { S.np5Step = 0; S.np5Ms = 0; S.np5P = 0; }
  function np6Reset() {
    S.np6 = {
      step: 0, ms: 0,
      dot: [0, 0, 0, 0, 0, 0], cur: -1,
      typeOn: [0, 0, 0, 0, 0], typeLit: [1, 1, 1, 1, 1],
      ex: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      exLit: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      baseA: 1, kindsA: 0, gridA: 0, closeA: 0, tan: 0
    };
  }

  function npResetState() {
    S.np1A = 0; S.np1AT = 0; S.np2A = 0; S.np2AT = 0;
    S.np3A = 0; S.np3AT = 0; S.np4A = 0; S.np4AT = 0;
    S.np5A = 0; S.np5AT = 0; S.np6A = 0; S.np6AT = 0;
    S.npdIdx = 0;    /* 体験① npd：分割回数インデックス（初期値 0 → n=1） */
    S.npaA = 0.50;   /* 体験② npa：y = e^x 上の点 x（-1.00〜1.60、初期値 0.50） */
    S.npkK = 0.15;   /* 体験③ npk：冷却係数 k（0.05〜0.40、初期値 0.15） */
    np1Reset(); np2Reset(); np3Reset(); np4Reset(); np5Reset(); np6Reset();
    s6gReset(S.np6);
  }

  function npEnter(n) {
    S.np1AT = (n === 1) ? 1 : 0;
    S.np2AT = (n === 2) ? 1 : 0;
    S.np3AT = (n === 3) ? 1 : 0;
    S.np4AT = (n === 4) ? 1 : 0;
    S.np5AT = (n === 5) ? 1 : 0;
    S.np6AT = (n === 6) ? 1 : 0;
  }

  function npResetStep(st) {
    var n = st ? st.scene : 0;
    npEnter(n);
    /* 他単元のアルファも落として残像を防ぐ */
    S.carAT = 0; S.graphAT = 0; S.parAT = 0; S.meterAT = 0;
    S.secAT = 0; S.limitAT = 0; S.pAT = 0; S.qAT = 0;
    S.iScene = 0;
    S.i1AT = 0; S.i2AT = 0; S.i3AT = 0; S.i4AT = 0; S.i5AT = 0; S.i6AT = 0;
    S.q1AT = 0; S.q2AT = 0; S.q3AT = 0; S.q4AT = 0; S.q5AT = 0; S.q6AT = 0;
    S.tr1AT = 0; S.tr2AT = 0; S.tr3AT = 0; S.tr4AT = 0; S.tr5AT = 0; S.tr6AT = 0;
    S.el1AT = 0; S.el2AT = 0; S.el3AT = 0; S.el4AT = 0; S.el5AT = 0; S.el6AT = 0;
    S.sq1AT = 0; S.sq2AT = 0; S.sq3AT = 0; S.sq4AT = 0; S.sq5AT = 0; S.sq6AT = 0;
    np1Reset(); np2Reset(); np3Reset(); np4Reset(); np5Reset(); np6Reset();
  }

  /* ================================================================== */
  /* Scene 1：パワードリンクでつかむ e の正体                            */
  /* ================================================================== */
  function npDrawS1Drink(a, ms) {
    var b = npBox(), w = b.x1 - b.x0, h = b.y1 - b.y0;
    var as = npAxisFs(), num = npNumFs();
    var pDrink = easeOutCubic(npRamp(ms, 700, 3200));
    var pGrow = easeOutCubic(npRamp(ms, 3400, 6800));

    npHead(a, 'パワードリンクを1本一気飲みすると？',
      '条件：1本を24時間かけて効かせると力が+100%（1倍→2倍）');

    /* 左：ドリンク瓶 */
    var botW = clamp(w * 0.14, 34, 86);
    var botH = clamp(h * 0.62, 54, 150);
    var botX = b.x0 + w * 0.16;
    var botY = b.y0 + h * 0.48;
    npBottle(botX, botY, botW, botH, 1 - pDrink * 0.85, '+100%', a, 'rgba(43,91,132,.30)');
    npNote('1本一気飲み', botX, botY + botH / 2 + as * 1.3, a, { color: C.ink, maxWidth: w * 0.30 });

    /* 中央：24時間後の矢印 */
    var ax1 = botX + botW * 0.72, ax2 = b.x0 + w * 0.42;
    if (ax2 > ax1 + 14) {
      npArrow(ax1, botY, ax2, botY, C.ink, a * 0.85);
      npNote('24時間後', (ax1 + ax2) / 2, botY - as * 1.25, a * 0.9, { color: C.light, maxWidth: ax2 - ax1 + 24 });
    }

    /* 右：力のゲージ（1.0 → 2.0） */
    var gx0 = b.x0 + w * 0.46, gx1 = b.x1 - w * 0.03;
    var gw = gx1 - gx0;
    var barH = clamp(h * 0.19, 18, 42);
    var yBefore = b.y0 + h * 0.28;
    var yAfter = b.y0 + h * 0.62;
    var unitW = gw * 0.46;

    /* 元の力 1.0 */
    npNote('飲む前（元の力）', gx0, yBefore - as * 1.0, a, { align: 'left', color: C.light, maxWidth: gw });
    npRoundBar(gx0, yBefore, unitW, barH, 6, 'rgba(34,34,34,.14)', C.ink, a);
    text('1.00倍', gx0 + unitW / 2, yBefore + barH / 2, { size: num, weight: 700, alpha: a, maxWidth: unitW - 6 });

    /* 24時間後の力 1.0 + 1.0 = 2.0 */
    npNote('24時間後（+100%アップ）', gx0, yAfter - as * 1.0, a, { align: 'left', color: C.indigo, maxWidth: gw });
    npRoundBar(gx0, yAfter, unitW, barH, 6, 'rgba(34,34,34,.14)', C.ink, a);
    var addW = unitW * pGrow;
    if (addW > 2) {
      npRoundBar(gx0 + unitW, yAfter, addW, barH, 6, 'rgba(43,91,132,.26)', C.indigo, a);
      if (pGrow > 0.55) {
        text('+1.00', gx0 + unitW + addW / 2, yAfter + barH / 2, {
          size: num, color: C.indigo, weight: 700, alpha: a * pGrow, maxWidth: addW - 4
        });
      }
    }
    text('1.00', gx0 + unitW / 2, yAfter + barH / 2, { size: num, weight: 700, alpha: a, maxWidth: unitW - 4 });

    /* 結論チップ */
    var ansA = npRamp(ms, 6200, 7600);
    if (ansA > 0.01) {
      npChip(gx0 + gw * 0.5, b.y1 - as * 0.9, Math.min(gw, w * 0.48), Math.max(24, num * 1.85),
        '1 + 1 = 2.00倍', { alpha: a * ansA, color: C.indigo, stroke: C.indigo, size: num });
    }
  }

  function npDrawS1Half(a, ms) {
    var b = npBox(), w = b.x1 - b.x0, h = b.y1 - b.y0;
    var as = npAxisFs(), num = npNumFs();
    var p1 = easeOutCubic(npRamp(ms, 1200, 4800));
    var p2 = easeOutCubic(npRamp(ms, 6200, 10800));
    var pBonus = easeOutCubic(npRamp(ms, 9200, 12500));

    npHead(a, '半分ずつ12時間おきに2回に分けると、2.25倍に増える！',
      '条件：1本を半分ずつ、12時間おきに2回に分けて飲む（+50% × 2回）');

    /* 左：半分ボトル×2 */
    var botW = clamp(w * 0.10, 26, 60);
    var botH = clamp(h * 0.36, 36, 86);
    var bx = b.x0 + w * 0.12;
    var by1 = b.y0 + h * 0.28;
    var by2 = b.y0 + h * 0.72;
    npBottle(bx, by1, botW, botH, 0.5, '1/2', a, 'rgba(43,91,132,.30)');
    npNote('12時間後(+50%)', bx, by1 + botH / 2 + as * 1.05, a, { color: C.indigo, maxWidth: w * 0.26 });
    npBottle(bx, by2, botW, botH, 0.5, '1/2', a * (0.35 + 0.65 * p2), 'rgba(217,78,65,.28)');
    npNote('24時間後(+50%)', bx, by2 + botH / 2 + as * 1.05, a * (0.35 + 0.65 * p2), { color: C.verm, maxWidth: w * 0.26 });

    /* 右：3段の力ゲージ（最大2.4スケール） */
    var gx0 = b.x0 + w * 0.27, gx1 = b.x1 - w * 0.02;
    var gw = gx1 - gx0;
    var scale = (gw * 0.80) / 2.25;
    var barH = clamp(h * 0.16, 15, 34);
    var ys = [b.y0 + h * 0.16, b.y0 + h * 0.45, b.y0 + h * 0.74];

    /* 段1：元 1.00 */
    npNote('最初', gx0, ys[0] - as * 0.85, a, { align: 'left', maxWidth: gw });
    npRoundBar(gx0, ys[0], 1.0 * scale, barH, 5, 'rgba(34,34,34,.14)', C.ink, a);
    text('1.00', gx0 + 0.5 * scale, ys[0] + barH / 2, { size: as, weight: 700, alpha: a });

    /* 段2：12時間後 1.00 + 0.50 = 1.50 */
    npNote('12時間後：1.0 × 1.5 = 1.50倍', gx0, ys[1] - as * 0.85, a * (0.3 + 0.7 * p1), { align: 'left', color: C.indigo, maxWidth: gw });
    npRoundBar(gx0, ys[1], 1.0 * scale, barH, 5, 'rgba(34,34,34,.14)', C.ink, a);
    if (p1 > 0.02) {
      npRoundBar(gx0 + 1.0 * scale, ys[1], 0.5 * scale * p1, barH, 5, 'rgba(43,91,132,.26)', C.indigo, a);
      if (p1 > 0.5) {
        text('+0.50', gx0 + 1.25 * scale, ys[1] + barH / 2, { size: as, color: C.indigo, weight: 700, alpha: a * p1, maxWidth: 0.48 * scale });
      }
    }
    text('1.00', gx0 + 0.5 * scale, ys[1] + barH / 2, { size: as, weight: 700, alpha: a });

    /* 段3：24時間後 1.00 + 0.50 + 0.50 + 0.25(朱ボーナス) = 2.25 */
    npNote('24時間後：1.5 × 1.5 = 2.25倍', gx0, ys[2] - as * 0.85, a * (0.25 + 0.75 * p2), { align: 'left', color: C.verm, maxWidth: gw });
    npRoundBar(gx0, ys[2], 1.0 * scale, barH, 5, 'rgba(34,34,34,.14)', C.ink, a);
    npRoundBar(gx0 + 1.0 * scale, ys[2], 0.5 * scale * Math.max(p1, p2), barH, 5, 'rgba(43,91,132,.24)', C.indigo, a);
    if (p2 > 0.02) {
      npRoundBar(gx0 + 1.5 * scale, ys[2], 0.5 * scale * p2, barH, 5, 'rgba(43,91,132,.36)', C.indigo, a);
      if (p2 > 0.5) {
        text('+0.50', gx0 + 1.75 * scale, ys[2] + barH / 2, { size: as, color: C.indigo, weight: 700, alpha: a * p2, maxWidth: 0.48 * scale });
      }
    }
    if (pBonus > 0.02) {
      var bxBonus = gx0 + 2.0 * scale;
      var bwBonus = 0.25 * scale * pBonus;
      npRoundBar(bxBonus, ys[2], bwBonus, barH, 5, 'rgba(217,78,65,.34)', C.verm, a);
      text('+0.25', bxBonus + bwBonus / 2, ys[2] + barH / 2, {
        size: as, color: C.verm, weight: 700, alpha: a * pBonus, maxWidth: Math.max(22, bwBonus + 12)
      });
      /* 増えた0.5にも+50%が乗る注記 */
      npNote('増えた0.5にも+50%!', Math.min(bxBonus + bwBonus * 0.5, gx1 - 46), ys[2] + barH + as * 1.15, a * pBonus, {
        color: C.verm, weight: 700, maxWidth: gw * 0.55
      });
    }
    /* 右端に2.25倍の合計表示 */
    if (pBonus > 0.4) {
      text('2.25倍', Math.min(gx0 + 2.25 * scale + as * 0.5, gx1 - 2), ys[2] + barH / 2, {
        size: num, color: C.verm, weight: 700, align: 'left', alpha: a * pBonus, maxWidth: gw * 0.22
      });
    }
  }

  function npDrawS1Split(a, ms) {
    var b = npBox(), w = b.x1 - b.x0, h = b.y1 - b.y0;
    var as = npAxisFs(), num = npNumFs();
    var ns = [1, 2, 3, 10, 100, 1000];
    var g = {
      x0: b.x0 + w * 0.10,
      x1: b.x1 - w * 0.03,
      yt: b.y0 + h * 0.12,
      yb: b.y1 - as * 2.2
    };
    var gw = g.x1 - g.x0, gh = g.yb - g.yt;
    var yMax = 3.15;
    function yOf(v) { return g.yb - (v / yMax) * gh; }

    npHead(a, '細かく分けて飲んでも、天井 2.718… に落ち着く',
      '条件：1本を24時間で n 回に分けて飲む → 力 = (1 + 1/n)^n');

    /* 軸と目盛り */
    npPoly([[g.x0, g.yb], [g.x1, g.yb]], a * 0.85, { seed: 101, jitter: 0.18 });
    npPoly([[g.x0, g.yb], [g.x0, g.yt]], a * 0.85, { seed: 102, jitter: 0.18 });
    var yts = [0, 1, 2, 3], i;
    for (i = 0; i < yts.length; i++) {
      var py = yOf(yts[i]);
      npPoly([[g.x0 - 4, py], [g.x0 + 4, py]], a * 0.5, { width: 1, jitter: 0, seed: 103 + i });
      npNote(String(yts[i]), g.x0 - as * 0.7, py, a * 0.85, { align: 'right', maxWidth: Math.max(44, as * 2.4) });
    }

    /* 天井線 e = 2.71828...（ラベルは棒の低い左上空きスペースへ配置し、右端の棒数値と重ならないようにする）
       実発話では「2.37, 2.59, …と天井に落ち着く」(p≒0.47〜)・「これがネイピア数 e」(p≒0.88) なので、
       棒が揃った後に天井線を引き終えるよう遅らせて先走りを防ぐ */
    var pCeil = easeOutCubic(npRamp(ms, 10800, 14400));
    var ye = yOf(NP_E);
    if (pCeil > 0.01) {
      npDash(g.x0, ye, lerp(g.x0, g.x1, pCeil), ye, C.verm, a * 0.92, { width: Math.max(1.5, 1.8 * fx()), dash: [7, 5] });
      text('天井 e ≒ 2.71828…', g.x0 + 8, ye - as * 1.15, {
        size: num, color: C.verm, weight: 700, align: 'left', alpha: a * pCeil, maxWidth: gw * 0.55
      });
    }

    /* 6本の棒グラフ */
    var slot = gw / ns.length;
    var bw = slot * 0.56;
    for (i = 0; i < ns.length; i++) {
      var val = npPowN(ns[i]);
      var pBar = easeOutCubic(npRamp(ms, 2500 + i * 1400, 3900 + i * 1400));
      var bx = g.x0 + slot * (i + 0.5) - bw / 2;
      var bh = (val / yMax) * gh * pBar;
      var isLast = i >= 4;
      npRoundBar(bx, g.yb - bh, bw, bh, 4,
        isLast ? 'rgba(217,78,65,.28)' : 'rgba(43,91,132,.26)',
        isLast ? C.verm : C.indigo, a);
      npNote('n=' + ns[i], bx + bw / 2, g.yb + as * 1.15, a, { color: C.ink, maxWidth: slot * 0.96 });
      if (pBar > 0.6) {
        var lbl = ns[i] >= 100 ? val.toFixed(3) : val.toFixed(2);
        text(lbl, bx + bw / 2, g.yb - bh - as * 0.85, {
          size: Math.min(num, Math.max(as, slot * 0.20)),
          color: isLast ? C.verm : C.indigo,
          weight: 700, alpha: a * pBar, maxWidth: slot * 0.96
        });
      }
    }
  }

  function npDrawS1Play(a) {
    var b = npBox(), w = b.x1 - b.x0, h = b.y1 - b.y0;
    var as = npAxisFs(), num = npNumFs();
    var n = npCurN();
    var val = npPowN(n);
    var diff = NP_E - val;
    var narrow = npNarrow();

    npHead(a, '分割回数 n を動かして、天井 e に迫ろう',
      '条件：1本を24時間で n 回に分けて飲む → 力 = (1 + 1/n)^n');

    /* 左パネル：小瓶の表示と計算式 */
    var lx0 = b.x0, lx1 = b.x0 + w * (narrow ? 0.44 : 0.40);
    var lw = lx1 - lx0;
    var showCnt = Math.min(n, narrow ? 4 : 6);
    var mbW = clamp((lw * 0.84) / Math.max(showCnt, 2) - 4, 14, 38);
    var mbH = clamp(h * 0.36, 30, 74);
    var rowW = showCnt * (mbW + 4) - 4;
    var sx = lx0 + (lw - rowW) / 2;
    var by = b.y0 + h * 0.28;
    for (var i = 0; i < showCnt; i++) {
      npBottle(sx + i * (mbW + 4) + mbW / 2, by, mbW, mbH, 1 / Math.min(n, 12), '', a,
        n >= 100 ? 'rgba(217,78,65,.30)' : 'rgba(43,91,132,.28)');
    }
    npNote(n === 1 ? '1本 × 1回' : '1/' + n + '本 × ' + n + '回',
      lx0 + lw / 2, by + mbH / 2 + as * 1.1, a, { color: C.ink, maxWidth: lw });

    /* 計算結果カード */
    var cardY = b.y0 + h * 0.72;
    var cardH = clamp(h * 0.34, 40, 76);
    npRoundBar(lx0 + 4, cardY - cardH / 2, lw - 8, cardH, 8, '#FBF9F2',
      n >= 100 ? C.verm : 'rgba(34,34,34,.25)', a);
    text('(1 + 1/' + n + ')^' + n, lx0 + lw / 2, cardY - cardH * 0.20, {
      size: as, color: C.light, family: MATH_FONT, alpha: a, maxWidth: lw - 16
    });
    text('= ' + val.toFixed(4) + '倍', lx0 + lw / 2, cardY + cardH * 0.16, {
      size: num, color: n >= 100 ? C.verm : C.indigo, weight: 700, alpha: a, maxWidth: lw - 16
    });

    /* 右パネル：力ゲージ＋天井 e 比較 */
    var rx0 = lx1 + w * 0.06, rx1 = b.x1 - w * 0.02;
    var rw = rx1 - rx0;
    var yt = b.y0 + h * 0.12, yb = b.y1 - as * 1.9;
    var gh = yb - yt;
    var yMax = 3.0;
    function yOf(v) { return yb - (v / yMax) * gh; }

    npPoly([[rx0, yb], [rx1, yb]], a * 0.85, { seed: 121, jitter: 0.18 });
    npPoly([[rx0, yb], [rx0, yt]], a * 0.85, { seed: 122, jitter: 0.18 });

    /* 基準線 2.00 と 天井線 e */
    var y2 = yOf(2.0), ye = yOf(NP_E);
    npDash(rx0, y2, rx1, y2, C.light, a * 0.65, { dash: [4, 4] });
    npNote('2.00（1回）', rx1 - 2, y2 + as, a * 0.85, { align: 'right', maxWidth: rw * 0.6 });
    npDash(rx0, ye, rx1, ye, C.verm, a * 0.95, { width: Math.max(1.5, 1.8 * fx()), dash: [7, 5] });
    text('天井 e ≒ 2.7183', rx1 - 2, ye - as * 1.0, {
      size: as, color: C.verm, weight: 700, align: 'right', alpha: a, maxWidth: rw * 0.72
    });

    /* 現在値の太い力バー */
    var bw = clamp(rw * 0.34, 34, 90);
    var bx = rx0 + rw * 0.24 - bw / 2;
    var bh = (val / yMax) * gh;
    npRoundBar(bx, yb - bh, bw, bh, 5,
      n >= 100 ? 'rgba(217,78,65,.32)' : 'rgba(43,91,132,.28)',
      n >= 100 ? C.verm : C.indigo, a);
    text(val.toFixed(3), bx + bw / 2, yb - bh - as * 0.85, {
      size: num, color: n >= 100 ? C.verm : C.indigo, weight: 700, alpha: a, maxWidth: bw + 28
    });
    npNote('いまの力', bx + bw / 2, yb + as * 1.1, a, { color: C.ink });

    /* 天井までの差表示 */
    var infoX = rx0 + rw * 0.68;
    var infoY = b.y0 + h * 0.56;
    npNote('天井との差', infoX, infoY - as * 1.1, a, { maxWidth: rw * 0.52 });
    text('あと ' + diff.toFixed(4), infoX, infoY + as * 0.25, {
      size: num, color: n >= 100 ? C.verm : C.ink, weight: 700, alpha: a, maxWidth: rw * 0.52
    });
    if (n >= 100) {
      npChip(infoX, infoY + as * 2.3, Math.min(rw * 0.54, 150), Math.max(22, as * 2.0),
        '天井 e に肉薄！', { alpha: a, color: C.verm, stroke: C.verm, size: as });
    }
  }

  function npDrawScene1(a) {
    var step = S.np1Step | 0;
    var ms = S.np1Ms || 0;
    if (step === 0) npDrawS1Drink(a, ms);
    else if (step === 1) npDrawS1Half(a, ms);
    else if (step === 2) npDrawS1Split(a, ms);
    else npDrawS1Play(a);
  }

  /* ================================================================== */
  /* Scene 2：銀行の複利と「連続成長」の基準                            */
  /* ================================================================== */
  function npDrawS2Bank(a, ms) {
    var b = npBox(), w = b.x1 - b.x0, h = b.y1 - b.y0;
    var as = npAxisFs(), num = npNumFs();
    /* 実発話の列挙「年1回・半年ごと・毎月・毎秒…上限」(p≒0.16〜0.76) と
       結論「同じ数式でつながって」(p≒0.76) に合わせ、行と数式チップを遅らせる */
    var pRow = npRamp(ms, 3000, 14000);
    var pEq = easeOutCubic(npRamp(ms, 13000, 16500));

    npHead(a, 'ドリンクと銀行の複利は、まったく同じ数式',
      '条件：元金1万円・年利100%を年 n 回に分けて複利計算');

    /* 左右2カード */
    var gap = w * 0.05;
    var cw = (w - gap) / 2;
    var ch = h * 0.68;
    var cy0 = b.y0 + h * 0.02;
    var lx = b.x0, rx = b.x0 + cw + gap;

    /* 左カード：パワードリンク */
    npRoundBar(lx, cy0, cw, ch, 10, '#FBF9F2', 'rgba(43,91,132,.35)', a);
    text('パワードリンク', lx + cw / 2, cy0 + as * 1.45, {
      size: num, color: C.indigo, weight: 700, alpha: a, maxWidth: cw - 12
    });
    npBottle(lx + cw * 0.24, cy0 + ch * 0.56, clamp(cw * 0.20, 34, 70), clamp(ch * 0.44, 34, 82),
      0.7, '+100%', a, 'rgba(43,91,132,.28)');
    var dRows = ['1回 → 2.00倍', '2回 → 2.25倍', '12回 → 2.61倍', '毎秒 → 2.718倍'];
    for (var i = 0; i < dRows.length; i++) {
      var ra = clamp(pRow * 4 - i * 0.75, 0.2, 1);
      text(dRows[i], lx + cw * 0.44, cy0 + ch * (0.34 + i * 0.16), {
        size: as, align: 'left', color: i === 3 ? C.verm : C.ink,
        weight: i === 3 ? 700 : 600, alpha: a * ra, maxWidth: cw * 0.52
      });
    }

    /* 右カード：銀行の複利 */
    npRoundBar(rx, cy0, cw, ch, 10, '#FBF9F2', 'rgba(217,78,65,.35)', a);
    text('銀行の複利（1万円）', rx + cw / 2, cy0 + as * 1.45, {
      size: num, color: C.verm, weight: 700, alpha: a, maxWidth: cw - 12
    });
    var bRows = ['年1回 → 2.00万円', '半年ごと → 2.25万円', '毎月 → 2.61万円', '毎秒 → 2.718万円'];
    for (i = 0; i < bRows.length; i++) {
      var rb = clamp(pRow * 4 - i * 0.75, 0.2, 1);
      text(bRows[i], rx + cw * 0.5, cy0 + ch * (0.34 + i * 0.16), {
        size: as, color: i === 3 ? C.verm : C.ink,
        weight: i === 3 ? 700 : 600, alpha: a * rb, maxWidth: cw - 16
      });
    }

    /* 中央等号 */
    text('＝', b.x0 + cw + gap / 2, cy0 + ch * 0.5, { size: npHeadFs(), color: C.verm, weight: 700, alpha: a });

    /* 下部：共通の数式 */
    var eqY = b.y0 + h * 0.86;
    npChip(b.x0 + w / 2, eqY, Math.min(w * 0.86, 420), Math.max(26, num * 1.95),
      '共通の式：(1 + 1/n)^n → e ≒ 2.71828', {
        alpha: a * (0.25 + 0.75 * pEq), color: C.verm, stroke: C.verm, size: num
      });
  }

  function npDrawS2Continuous(a, ms) {
    var b = npBox(), w = b.x1 - b.x0, h = b.y1 - b.y0;
    var as = npAxisFs(), num = npNumFs();
    var pStep1 = easeOutCubic(npRamp(ms, 700, 3500));
    var pStep4 = easeOutCubic(npRamp(ms, 3800, 7200));
    var pCont = easeOutCubic(npRamp(ms, 7500, 12000));

    npHead(a, '階段の複利を極限まで細かくすると、なめらかな曲線 e^t',
      '条件：一瞬も休まず「今の量に比例して増え続ける」＝連続成長');

    var g = {
      x0: b.x0 + w * 0.10, x1: b.x1 - w * 0.14,
      yt: b.y0 + h * 0.08, yb: b.y1 - as * 2.2
    };
    var gw = g.x1 - g.x0, gh = g.yb - g.yt;
    function xOf(t) { return g.x0 + t * gw; }
    function yOf(v) { return g.yb - ((v - 0.8) / 2.2) * gh; }

    /* 軸 */
    npPoly([[g.x0, g.yb], [g.x1, g.yb]], a * 0.85, { seed: 201, jitter: 0.18 });
    npPoly([[g.x0, g.yb], [g.x0, g.yt]], a * 0.85, { seed: 202, jitter: 0.18 });
    var yts = [1, 2, 2.72], i;
    for (i = 0; i < yts.length; i++) {
      var py = yOf(yts[i]);
      npPoly([[g.x0 - 4, py], [g.x0 + 4, py]], a * 0.5, { width: 1, jitter: 0, seed: 203 + i });
      npNote(i === 2 ? 'e' : String(yts[i]), g.x0 - as * 0.7, py, a * 0.9, {
        align: 'right', color: i === 2 ? C.verm : C.light, maxWidth: Math.max(44, as * 2.4)
      });
    }
    npNote('0', xOf(0), g.yb + as * 1.15, a);
    npNote('半年', xOf(0.5), g.yb + as * 1.15, a);
    npNote('1年 (t=1)', xOf(1), g.yb + as * 1.15, a, { maxWidth: 80 });

    /* 年1回の階段（薄墨） */
    if (pStep1 > 0.01) {
      npPoly([[xOf(0), yOf(1)], [xOf(1), yOf(1)], [xOf(1), yOf(2)]], a * 0.65 * pStep1, {
        color: C.light, width: Math.max(1.3, 1.5 * fx()), seed: 210, dash: [5, 4]
      });
      npNote('年1回 (2.00)', g.x1 + as * 0.4, yOf(2), a * pStep1, { align: 'left', color: C.light, maxWidth: w * 0.22 });
    }

    /* 年4回の階段（藍） */
    if (pStep4 > 0.01) {
      var pts4 = [[xOf(0), yOf(1)]];
      var v = 1;
      for (i = 1; i <= 4; i++) {
        pts4.push([xOf(i / 4), yOf(v)]);
        v *= 1.25;
        pts4.push([xOf(i / 4), yOf(v)]);
      }
      npPoly(pts4, a * 0.85 * pStep4, { color: C.indigo, width: Math.max(1.5, 1.8 * fx()), seed: 211 });
      npNote('年4回 (2.44)', g.x1 + as * 0.4, yOf(2.44), a * pStep4, { align: 'left', color: C.indigo, maxWidth: w * 0.22 });
    }

    /* 連続成長 e^t（朱） */
    if (pCont > 0.01) {
      var ptsE = [], steps = 60;
      var maxI = Math.max(2, Math.floor(steps * pCont));
      for (i = 0; i <= maxI; i++) {
        var t = i / steps;
        ptsE.push([xOf(t), yOf(Math.exp(t))]);
      }
      npPoly(ptsE, a, { color: C.verm, width: Math.max(2.2, 2.6 * fx()), seed: 212 });
      var endPt = ptsE[ptsE.length - 1];
      npDot(endPt[0], endPt[1], Math.max(3.5, 4.2 * fx()), C.verm, a);
      if (pCont > 0.75) {
        text('連続 e^t (2.72)', g.x1 + as * 0.4, yOf(NP_E) - as * 0.1, {
          size: num, color: C.verm, weight: 700, align: 'left', alpha: a, maxWidth: w * 0.24
        });
      }
    }
  }

  function npDrawScene2(a) {
    var step = S.np2Step | 0;
    var ms = S.np2Ms || 0;
    if (step === 0) npDrawS2Bank(a, ms);
    else npDrawS2Continuous(a, ms);
  }

  /* ================================================================== */
  /* Scene 3：ネイピア数 e 最大の武器：微分しても形が変わらない          */
  /* ================================================================== */
  function npS3Axes(g, a, xMin, xMax, yMax) {
    var as = npAxisFs();
    function xOf(x) { return g.x0 + ((x - xMin) / (xMax - xMin)) * (g.x1 - g.x0); }
    function yOf(y) { return g.yb - (y / yMax) * (g.yb - g.yt); }
    var x0px = xOf(0);
    npPoly([[g.x0, g.yb], [g.x1, g.yb]], a * 0.8, { seed: 301, jitter: 0.16 });
    npPoly([[x0px, g.yb], [x0px, g.yt]], a * 0.8, { seed: 302, jitter: 0.16 });
    npNote('0', x0px - as * 0.6, g.yb + as * 1.0, a * 0.85, { align: 'right' });
    npNote('1', xOf(1), g.yb + as * 1.0, a * 0.85);
    npPoly([[xOf(1), g.yb - 3], [xOf(1), g.yb + 3]], a * 0.5, { width: 1, jitter: 0, seed: 303 });
    for (var k = 1; k <= Math.floor(yMax); k++) {
      if (yMax > 4 && k % 2 === 1 && k !== 1) continue;
      var py = yOf(k);
      npPoly([[x0px - 3, py], [x0px + 3, py]], a * 0.45, { width: 1, jitter: 0, seed: 304 + k });
      npNote(String(k), x0px - as * 0.6, py, a * 0.8, { align: 'right', maxWidth: Math.max(34, as * 1.9) });
    }
    return { xOf: xOf, yOf: yOf };
  }

  function npPlotExp(tr, base, mult, xMin, xMax, yMax, color, a, opt) {
    opt = opt || {};
    var pts = [], steps = 64, i;
    var prog = opt.prog == null ? 1 : clamp(opt.prog, 0, 1);
    var maxI = Math.max(2, Math.floor(steps * prog));
    for (i = 0; i <= maxI; i++) {
      var x = lerp(xMin, xMax, i / steps);
      var y = mult * Math.pow(base, x);
      if (y > yMax * 1.05) continue;
      pts.push([tr.xOf(x), tr.yOf(y)]);
    }
    if (pts.length >= 2) {
      npPoly(pts, a, { color: color, width: opt.width || Math.max(1.8, 2.2 * fx()), seed: opt.seed || 310, dash: opt.dash });
    }
  }

  function npDrawS3Why(a, ms) {
    var b = npBox(), w = b.x1 - b.x0, h = b.y1 - b.y0;
    var as = npAxisFs(), num = npNumFs();
    var p2 = easeOutCubic(npRamp(ms, 700, 3200));
    var p3 = easeOutCubic(npRamp(ms, 2800, 5600));
    var pE = easeOutCubic(npRamp(ms, 5200, 8800));

    npHead(a, 'なぜ2でも10でもなく、2.718 の e を使うのか？',
      '視点：微分の「傾き」＝ その瞬間の「増えるスピード」に注目して比べる');

    var g = { x0: b.x0 + w * 0.06, x1: b.x1 - w * 0.16, yt: b.y0 + h * 0.06, yb: b.y1 - as * 2.0 };
    var xMin = -1.1, xMax = 1.65, yMax = 5.2;
    var tr = npS3Axes(g, a, xMin, xMax, yMax);

    npPlotExp(tr, 2, 1, xMin, xMax, yMax, C.indigo, a * 0.9, { prog: p2, seed: 311 });
    npPlotExp(tr, 3, 1, xMin, xMax, yMax, C.ink, a * 0.82, { prog: p3, seed: 312 });
    npPlotExp(tr, NP_E, 1, xMin, xMax, yMax, C.verm, a, { prog: pE, width: Math.max(2.4, 2.8 * fx()), seed: 313 });

    /* (0, 1) で交わる点と接線イメージ */
    npDot(tr.xOf(0), tr.yOf(1), Math.max(3.5, 4.2 * fx()), C.verm, a);
    npNote('(0, 1)', tr.xOf(0) + as * 0.7, tr.yOf(1) + as * 1.1, a, { align: 'left', color: C.ink });

    if (pE > 0.7) {
      /* e^x の x=0 での傾き1の接線 */
      npDash(tr.xOf(-0.65), tr.yOf(0.35), tr.xOf(0.75), tr.yOf(1.75), C.verm, a * 0.85, { dash: [5, 4] });
      npNote('x=0 で傾きちょうど1', tr.xOf(0.05), tr.yOf(2.25), a, { color: C.verm, weight: 700, align: 'left', maxWidth: w * 0.34 });
    }

    /* 右側ラベル */
    var lx = g.x1 + as * 0.45;
    if (p3 > 0.5) text('y = 3^x', lx, tr.yOf(Math.min(yMax, Math.pow(3, 1.48))), { size: as, align: 'left', color: C.ink, alpha: a * p3 });
    if (pE > 0.5) text('y = e^x', lx, tr.yOf(Math.exp(1.55)), { size: num, align: 'left', color: C.verm, weight: 700, alpha: a * pE });
    if (p2 > 0.5) text('y = 2^x', lx, tr.yOf(Math.pow(2, 1.65)), { size: as, align: 'left', color: C.indigo, alpha: a * p2 });
  }

  function npDrawS3Deriv(a, ms) {
    var b = npBox(), w = b.x1 - b.x0, h = b.y1 - b.y0;
    var as = npAxisFs(), num = npNumFs();
    /* 実発話「2^x は傾き1.39と少し低く、3^x は3.3と少し急」(p≒0.28〜) と
       「その間2.72に対して傾きも2.72と一致する唯一の数が e」(p≒0.58〜) に合わせる */
    var pShow = easeOutCubic(npRamp(ms, 2500, 7500));
    var pMatch = easeOutCubic(npRamp(ms, 9500, 14000));

    npHead(a, '「今の高さ」と「その場所の坂の急さ（傾き）」を比べる',
      '条件：x = 1 の地点で、グラフの高さと接線の傾き（増えるスピード）を測る');

    /* 左：x=1 での高さと接線の比較グラフ */
    var g = { x0: b.x0 + w * 0.04, x1: b.x0 + w * 0.52, yt: b.y0 + h * 0.06, yb: b.y1 - as * 2.0 };
    var xMin = -0.8, xMax = 1.45, yMax = 4.6;
    var tr = npS3Axes(g, a, xMin, xMax, yMax);

    npPlotExp(tr, 2, 1, xMin, xMax, yMax, C.indigo, a * 0.72, { seed: 321 });
    npPlotExp(tr, 3, 1, xMin, xMax, yMax, C.light, a * 0.72, { seed: 322 });
    npPlotExp(tr, NP_E, 1, xMin, xMax, yMax, C.verm, a, { width: Math.max(2.3, 2.7 * fx()), seed: 323 });

    /* x = 1 の高さラインと 3つの接線（坂道）の比較 */
    var x1p = tr.xOf(1), ye1 = tr.yOf(NP_E);
    npDash(x1p, g.yb, x1p, tr.yOf(3.0), C.light, a * 0.45 * pShow, { dash: [3, 4] });
    if (pShow > 0.05) {
      /* y=2^x の x=1 接線：傾き 2*ln2 ≒ 1.39 */
      var s2 = 2 * Math.log(2);
      npPoly([[tr.xOf(0.65), tr.yOf(2 - 0.35 * s2)], [tr.xOf(1.35), tr.yOf(2 + 0.35 * s2)]], a * 0.85 * pShow, {
        color: C.indigo, width: Math.max(1.3, 1.6 * fx()), seed: 325, dash: [4, 3]
      });
      npDot(x1p, tr.yOf(2), Math.max(3.0, 3.6 * fx()), C.indigo, a * pShow);
      /* y=3^x の x=1 接線：傾き 3*ln3 ≒ 3.30 */
      var s3 = 3 * Math.log(3);
      npPoly([[tr.xOf(0.70), tr.yOf(3 - 0.30 * s3)], [tr.xOf(1.25), tr.yOf(Math.min(yMax, 3 + 0.25 * s3))]], a * 0.75 * pShow, {
        color: C.ink, width: Math.max(1.2, 1.5 * fx()), seed: 326, dash: [4, 3]
      });
      npDot(x1p, tr.yOf(3), Math.max(3.0, 3.6 * fx()), C.ink, a * 0.85 * pShow);
    }
    npDot(x1p, ye1, Math.max(3.8, 4.5 * fx()), C.verm, a);
    /* x=1 における y=e^x の接線：y = e*x（傾き＝高さ＝2.72） */
    if (pMatch > 0.05) {
      npPoly([[tr.xOf(0.45), tr.yOf(NP_E * 0.45)], [tr.xOf(1.38), tr.yOf(NP_E * 1.38)]], a * pMatch, {
        color: C.verm, width: Math.max(1.7, 2.0 * fx()), seed: 324, dash: [6, 4]
      });
      npNote('高さ 2.72 ＝ 傾き 2.72', x1p - as * 0.35, ye1 - as * 1.3, a * pMatch, {
        color: C.verm, weight: 700, align: 'right', maxWidth: (g.x1 - g.x0) * 0.80
      });
    }

    /* 右：3段の具体値比較チップ */
    var rx0 = b.x0 + w * 0.56, rx1 = b.x1 - w * 0.01;
    var rw = rx1 - rx0;
    var ch = clamp(h * 0.24, 28, 56);
    var rows = [
      { title: 'y = 2^x', sub: 'x=1：高さ 2.00 ／ 傾き 1.39（ゆるい）', col: C.indigo, hi: false, al: pShow },
      { title: 'y = e^x', sub: 'x=1：高さ 2.72 ＝ 傾き 2.72（一致！）', col: C.verm, hi: true, al: pMatch },
      { title: 'y = 3^x', sub: 'x=1：高さ 3.00 ／ 傾き 3.30（急）', col: C.ink, hi: false, al: pShow }
    ];
    for (var i = 0; i < 3; i++) {
      var r = rows[i];
      var cy = b.y0 + h * (0.20 + i * 0.31);
      var al = a * (0.25 + 0.75 * r.al);
      npRoundBar(rx0, cy - ch / 2, rw, ch, 8, r.hi ? 'rgba(217,78,65,.09)' : '#FBF9F2',
        r.hi ? C.verm : 'rgba(34,34,34,.25)', al);
      text(r.title, rx0 + 10, cy - ch * 0.18, {
        size: num, align: 'left', color: r.col, weight: 700, alpha: al, maxWidth: rw - 20
      });
      text(r.sub, rx0 + 10, cy + ch * 0.22, {
        size: as, align: 'left', color: r.hi ? C.verm : C.light, weight: r.hi ? 700 : 600, alpha: al, maxWidth: rw - 20
      });
    }
  }

  function npDrawS3Bridge(a) {
    var b = npBox(), w = b.x1 - b.x0, h = b.y1 - b.y0;
    var as = npAxisFs(), num = npNumFs(), hf = npHeadFs();
    var u = clamp(S.np3P || 0, 0, 1);

    /* 音声進行（u = 0..1）に同期した段階：
       0: 1/2日 → 1: 1/3 → 2: 1/4 → 3: 1/10 → 4: 1/100 → 5: 極限(dx, dy) → 6: 結論(dy/dx = y)
       実発話の区間：偶然でない・1/2日 (p≒0.17〜) → 1/3, 1/4ともっと細かく (p≒0.46〜)
       → 極小の dy (p≒0.64) → 両辺を dx で割る (p≒0.76) → つまり傾き＝高さ (p≒0.88) */
    var pTri = easeOutCubic(clamp((u - 0.18) / 0.10, 0, 1));
    var pMorph = easeOutCubic(clamp((u - 0.45) / 0.20, 0, 1));
    var isLimit = (u >= 0.64);
    var pLimNote = easeOutCubic(clamp((u - 0.64) / 0.08, 0, 1));
    var pConc = easeOutCubic(clamp((u - 0.80) / 0.08, 0, 1));

    var fracDen = 2;
    if (u >= 0.61) fracDen = 100;
    else if (u >= 0.56) fracDen = 10;
    else if (u >= 0.51) fracDen = 4;
    else if (u >= 0.46) fracDen = 3;

    var lblDt = isLimit ? 'dx' : ('1/' + fracDen + ' 日');
    var lblDyGraph = isLimit ? 'dy = y × dx' : ('y × 1/' + fracDen);
    var eqHead = isLimit ? '無限に細かく分けると（極限）' : ('1/' + fracDen + ' ずつ分けて効かせると');
    var eqMain = isLimit ? 'dy ＝ y × dx' : ('y の増加量 ＝ y × 1/' + fracDen);

    npHead(a, 'なぜ e は「高さ ＝ 傾き」になるのか？',
      '1日で+100%を細かく分けると微分へつながる');

    /* 左：時間幅が 1/2 → 1/3 → 1/4 → 1/10 → 1/100 → dx へ縮み、斜辺が接線へ一致するグラフ */
    var g = { x0: b.x0 + w * 0.04, x1: b.x0 + w * 0.50, yt: b.y0 + h * 0.07, yb: b.y1 - as * 2.0 };
    var xMin = -0.25, xMax = 1.45, yMax = 4.2;
    var tr = npS3Axes(g, a, xMin, xMax, yMax);
    npPlotExp(tr, NP_E, 1, xMin, xMax, yMax, C.ink, a * 0.85, { width: Math.max(1.9, 2.3 * fx()), seed: 341 });

    var t0 = 0.55, y0 = Math.exp(t0);
    var px0 = tr.xOf(t0), py0 = tr.yOf(y0);
    /* 今の高さ y（青縦線） */
    npPoly([[px0, g.yb], [px0, py0]], a * 0.88, { color: C.indigo, width: Math.max(1.8, 2.2 * fx()), seed: 342 });
    npNote('今の高さ y', px0 - as * 0.45, (g.yb + py0) * 0.52, a * 0.92, {
      align: 'right', color: C.indigo, weight: 700, maxWidth: (px0 - g.x0) * 0.95
    });

    /* 直角三角形：1/2(0.50) → 1/3(0.33) → 1/4(0.25) → 極小(0.11) と滑らかに縮小 */
    if (pTri > 0.02) {
      var dt = lerp(0.50, 0.11, pMorph);
      var dy = y0 * dt;
      var px1 = tr.xOf(t0 + dt), py1 = tr.yOf(y0 + dy);

      ctx.save();
      ctx.globalAlpha = a * pTri * 0.13;
      ctx.fillStyle = C.verm;
      ctx.beginPath();
      ctx.moveTo(px0, py0);
      ctx.lineTo(px1, py0);
      ctx.lineTo(px1, py1);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      npPoly([[px0, py0], [px1, py0]], a * pTri, { color: C.indigo, width: Math.max(1.8, 2.1 * fx()), seed: 343 });
      npPoly([[px1, py0], [px1, py1]], a * pTri, { color: C.verm, width: Math.max(1.8, 2.1 * fx()), seed: 344 });
      npPoly([[px0, py0], [px1, py1]], a * pTri, { color: C.verm, width: Math.max(2.0, 2.4 * fx()), seed: 345 });

      /* 左グラフ上の数式ラベルも右側と同じく 1/2 → 1/3 → … → dx / dy = y × dx へ連動変化 */
      npNote(lblDt, px0 + 4, py0 + as * 1.15, a * pTri, {
        align: 'left', color: C.indigo, weight: 700, maxWidth: Math.max(48, g.x1 - px0)
      });
      npNote(lblDyGraph, px1 + as * 0.45, (py0 + py1) * 0.5, a * pTri, {
        align: 'left', color: C.verm, weight: 700, maxWidth: Math.max(54, g.x1 - px1 + 30)
      });
    }

    /* 結論フェーズ：点 (t0, y0) の赤い接線が斜辺とピタリ重なる */
    if (pConc > 0.02) {
      var txA = t0 - 0.42, tyA = y0 + y0 * (txA - t0);
      var txB = t0 + 0.58, tyB = y0 + y0 * (txB - t0);
      npPoly([[tr.xOf(txA), tr.yOf(tyA)], [tr.xOf(txB), tr.yOf(tyB)]], a * pConc * 0.92, {
        color: C.verm, width: Math.max(1.7, 2.1 * fx()), seed: 346, dash: [6, 4]
      });
      npNote('接線の傾き dy/dx ＝ y', tr.xOf(t0 + 0.02), tr.yOf(Math.min(yMax - 0.35, y0 + 1.38)), a * pConc, {
        align: 'center', color: C.verm, weight: 700, maxWidth: (g.x1 - g.x0) * 0.78
      });
    }
    npDot(px0, py0, Math.max(3.8, 4.4 * fx()), C.verm, a);

    /* 右：変身する式カード（上段）＋ 結論カード（下段）の2段構成 */
    var rx0 = b.x0 + w * 0.54, rx1 = b.x1 - w * 0.01;
    var rw = rx1 - rx0;
    var rcx = rx0 + rw * 0.5;

    /* 上段カード：y の増加量 = y × 1/2 → 1/3 → 1/4 → 1/10 → 1/100 → dy = y × dx */
    var topY = b.y0 + h * 0.09;
    var topH = clamp(h * 0.38, 48, 96);
    var topActive = (pTri > 0.05 && pConc < 0.35);
    var topFill = topActive ? 'rgba(43,91,132,.09)' : '#FBF9F2';
    var topStroke = topActive ? C.indigo : 'rgba(34,34,34,.28)';
    var topA = a * (0.25 + 0.75 * pTri);
    npRoundBar(rx0, topY, rw, topH, 10, topFill, topStroke, topA);
    if (topActive) {
      /* 今話しているカードを示す左端アクセントバー */
      npRoundBar(rx0, topY + 6, 4, topH - 12, 2, C.indigo, C.indigo, topA);
    }
    text(eqHead, rcx, topY + topH * 0.22, {
      size: as, color: C.indigo, weight: 700, alpha: topA, maxWidth: rw - 20
    });
    text(eqMain, rcx, topY + topH * (isLimit ? 0.54 : 0.62), {
      size: Math.min(hf * 1.02, num * 1.15), color: isLimit ? C.verm : C.ink,
      weight: 700, alpha: topA, maxWidth: rw - 20
    });
    if (pLimNote > 0.02) {
      text('※ dy は極小の y の増加量、dx は極小の時間', rcx, topY + topH * 0.84, {
        size: as, color: C.light, weight: 600,
        alpha: a * pLimNote, maxWidth: rw - 16
      });
    }

    /* 矢印＋下段の結論カード：dy / dx = y（傾き = 今の高さ！） */
    var midY = topY + topH + clamp(h * 0.08, 12, 22);
    if (pConc > 0.02) {
      text('↓ 両辺を dx で割ると', rcx, midY, {
        size: as, color: C.verm, weight: 700, alpha: a * pConc, maxWidth: rw - 12
      });
      var botY = midY + clamp(h * 0.07, 10, 18);
      var botH = clamp(h * 0.33, 44, 84);
      npRoundBar(rx0, botY, rw, botH, 10, 'rgba(217,78,65,.11)', C.verm, a * pConc);
      npRoundBar(rx0, botY + 6, 4, botH - 12, 2, C.verm, C.verm, a * pConc);
      text('dy / dx ＝ y', rcx, botY + botH * 0.38, {
        size: Math.min(hf * 1.15, num * 1.28), color: C.verm, weight: 700,
        alpha: a * pConc, maxWidth: rw - 20
      });
      text('その瞬間の傾き ＝ 今の高さ！', rcx, botY + botH * 0.76, {
        size: Math.min(num, as * 1.08), color: C.verm, weight: 700,
        alpha: a * pConc, maxWidth: rw - 20
      });
    }
  }

  function npDrawS3Worldline(a) {
    var b = npBox(), w = b.x1 - b.x0, h = b.y1 - b.y0;
    var as = npAxisFs(), num = npNumFs(), hf = npHeadFs();
    var u = clamp(S.np3P || 0, 0, 1);

    /* 前ステップ np3-bridge 終了フレームと1ピクセル単位で一致する画角からスタートし、
       u = 0.08 → 0.34 でそのままカメラが後ろへズームアウトする */
    var pZoom = easeInOutCubic(clamp((u - 0.08) / 0.26, 0, 1));
    var pPrevLbl = 1 - easeOutCubic(clamp((u - 0.08) / 0.14, 0, 1)); /* 前ステップの細かい文字ラベルを自然に消す */
    var pDay1 = easeOutCubic(clamp((u - 0.20) / 0.12, 0, 1));
    var pDay2 = easeOutCubic(clamp((u - 0.34) / 0.12, 0, 1));
    var pDayX = easeOutCubic(clamp((u - 0.48) / 0.12, 0, 1));
    var pTan = easeOutCubic(clamp((u - 0.64) / 0.16, 0, 1));
    var pEnd = easeOutCubic(clamp((u - 0.78) / 0.12, 0, 1));

    npHead(a, '点滴が何日も続いた世界線が「y = e^x」',
      '1日ごとに e 倍ずつ伸び、どの瞬間も「傾き ＝ 高さ」');

    /* 左グラフ枠 g：前ステップ npDrawS3Bridge と完全一致（4%〜50%、枠が1pxも動かない） */
    var g = { x0: b.x0 + w * 0.04, x1: b.x0 + w * 0.50, yt: b.y0 + h * 0.07, yb: b.y1 - as * 2.0 };
    var xMin = lerp(-0.25, -0.15, pZoom);
    var xMax = lerp(1.45, 2.55, pZoom);
    var yMax = lerp(4.2, 10.8, pZoom);
    function xOf(x) { return g.x0 + ((x - xMin) / (xMax - xMin)) * (g.x1 - g.x0); }
    function yOf(y) { return g.yb - (y / yMax) * (g.yb - g.yt); }
    var x0px = xOf(0);

    /* 軸（前ステップ npS3Axes と同じ seed 301/302 でブレゼロ） */
    npPoly([[g.x0, g.yb], [g.x1, g.yb]], a * 0.8, { seed: 301, jitter: 0.16 });
    npPoly([[x0px, g.yb], [x0px, g.yt]], a * 0.8, { seed: 302, jitter: 0.16 });
    npNote('0', x0px - as * 0.6, g.yb + as * 1.0, a * 0.85, { align: 'right' });

    /* 横軸目盛り：開始時は「1」、ズームアウトが進むと「1日」「2日」へ自然に切替 */
    var x1Axis = xOf(1);
    npPoly([[x1Axis, g.yb - 3], [x1Axis, g.yb + 3]], a * 0.55, { width: 1, jitter: 0, seed: 303 });
    npNote(pZoom > 0.35 ? '1日' : '1', x1Axis, g.yb + as * 1.0, a * 0.88, { color: C.ink });
    if (xMax >= 2.04) {
      var pAxis2 = easeOutCubic(clamp((xMax - 2.04) / 0.25, 0, 1));
      var x2Axis = xOf(2);
      npPoly([[x2Axis, g.yb - 3], [x2Axis, g.yb + 3]], a * 0.55 * pAxis2, { width: 1, jitter: 0, seed: 354 });
      npNote('2日', x2Axis, g.yb + as * 1.0, a * 0.88 * pAxis2, { color: C.ink });
    }

    /* 縦軸目盛り：1 は常時追従、2・4 はズームアウトでフェードアウト、5・10 はフェードイン */
    var y1pAxis = yOf(1);
    npPoly([[x0px - 3, y1pAxis], [x0px + 3, y1pAxis]], a * 0.45, { width: 1, jitter: 0, seed: 305 });
    npNote('1', x0px - as * 0.6, y1pAxis, a * 0.8, { align: 'right', maxWidth: Math.max(34, as * 1.9) });

    var pOldY = 1 - easeOutCubic(clamp((pZoom - 0.18) / 0.38, 0, 1));
    if (pOldY > 0.02) {
      var oldYs = [2, 4];
      for (var oi = 0; oi < oldYs.length; oi++) {
        var oyp = yOf(oldYs[oi]);
        npPoly([[x0px - 3, oyp], [x0px + 3, oyp]], a * 0.45 * pOldY, { width: 1, jitter: 0, seed: 306 + oi * 2 });
        npNote(String(oldYs[oi]), x0px - as * 0.6, oyp, a * 0.8 * pOldY, { align: 'right', maxWidth: Math.max(34, as * 1.9) });
      }
    }
    var pNewY = easeOutCubic(clamp((pZoom - 0.35) / 0.45, 0, 1));
    if (pNewY > 0.02) {
      var newYs = [5, 10];
      for (var ni = 0; ni < newYs.length; ni++) {
        if (newYs[ni] > yMax) continue;
        var nyp = yOf(newYs[ni]);
        npPoly([[x0px - 3, nyp], [x0px + 3, nyp]], a * 0.45 * pNewY, { width: 1, jitter: 0, seed: 356 + ni });
        npNote(String(newYs[ni]), x0px - as * 0.6, nyp, a * 0.8 * pNewY, { align: 'right', maxWidth: Math.max(34, as * 1.9) });
      }
    }

    /* y = e^x の世界線カーブ（前ステップと同じ seed 341 でそのまま伸びる） */
    npPlotExp({ xOf: xOf, yOf: yOf }, NP_E, 1, xMin, xMax, yMax, C.ink, a * 0.86, {
      width: Math.max(1.9, 2.3 * fx()), seed: 341
    });

    /* 前ステップで見ていた x = 0.55 の要素（青縦線・極小三角形・赤い接線）を
       同じ世界座標のままカメラと一緒に縮小させて引き継ぐ！ */
    var t0 = 0.55, y0 = Math.exp(t0);
    var px0 = xOf(t0), py0 = yOf(y0);
    var dt = 0.11, dy = y0 * dt;
    var px1 = xOf(t0 + dt), py1 = yOf(y0 + dy);

    /* 青縦線（ズーム後は 1日/2日 の縦線へ主役を譲るよう控えめに残す） */
    var prevBarA = a * lerp(0.88, 0.28, pZoom);
    npPoly([[px0, g.yb], [px0, py0]], prevBarA, { color: C.indigo, width: Math.max(1.4, 1.8 * fx()), seed: 342 });
    if (pPrevLbl > 0.02) {
      npNote('今の高さ y', px0 - as * 0.45, (g.yb + py0) * 0.52, a * 0.92 * pPrevLbl, {
        align: 'right', color: C.indigo, weight: 700, maxWidth: (px0 - g.x0) * 0.95
      });
    }

    /* 極小三角形（曲線上に貼り付いたまま一緒に小さくなる） */
    ctx.save();
    ctx.globalAlpha = a * 0.14;
    ctx.fillStyle = C.verm;
    ctx.beginPath();
    ctx.moveTo(px0, py0);
    ctx.lineTo(px1, py0);
    ctx.lineTo(px1, py1);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    npPoly([[px0, py0], [px1, py0]], a * lerp(1, 0.72, pZoom), { color: C.indigo, width: Math.max(1.4, 1.8 * fx()), seed: 343 });
    npPoly([[px1, py0], [px1, py1]], a * lerp(1, 0.72, pZoom), { color: C.verm, width: Math.max(1.4, 1.8 * fx()), seed: 344 });
    npPoly([[px0, py0], [px1, py1]], a * lerp(1, 0.82, pZoom), { color: C.verm, width: Math.max(1.6, 2.0 * fx()), seed: 345 });
    if (pPrevLbl > 0.02) {
      npNote('dx', px0 + 4, py0 + as * 1.15, a * pPrevLbl, { align: 'left', color: C.indigo, weight: 700, maxWidth: Math.max(58, as * 3.2) });
      npNote('dy = y × dx', px1 + as * 0.45, (py0 + py1) * 0.5, a * pPrevLbl, { align: 'left', color: C.verm, weight: 700, maxWidth: 80 });
      npNote('接線の傾き dy/dx ＝ y', xOf(t0 + 0.02), yOf(Math.min(yMax - 0.35, y0 + 1.38)), a * pPrevLbl, {
        align: 'center', color: C.verm, weight: 700, maxWidth: (g.x1 - g.x0) * 0.78
      });
    }

    /* x = 0.55 の赤い接線（前ステップの seed 346 のまま引き継ぎ、カメラと一緒に縮小） */
    var tx0A = t0 - 0.42, ty0A = y0 + y0 * (tx0A - t0);
    var tx0B = t0 + 0.58, ty0B = y0 + y0 * (tx0B - t0);
    npPoly([[xOf(tx0A), yOf(ty0A)], [xOf(tx0B), yOf(ty0B)]], a * lerp(0.92, 0.85, pZoom), {
      color: C.verm, width: Math.max(1.7, 2.1 * fx()), seed: 346, dash: [6, 4]
    });
    npDot(px0, py0, Math.max(3.4, 4.2 * fx()), C.verm, a);

    /* スタート点 (0, 1) */
    if (pDay1 > 0.02) {
      npDot(xOf(0), yOf(1), Math.max(3.2, 3.8 * fx()), C.indigo, a * pDay1);
    }

    /* 1日後：(1, e) と ×e */
    if (pDay1 > 0.02) {
      var x1p = xOf(1), y1p = yOf(NP_E);
      npPoly([[x1p, g.yb], [x1p, y1p]], a * pDay1 * 0.78, { color: C.indigo, width: Math.max(1.5, 1.8 * fx()), seed: 361 });
      npDot(x1p, y1p, Math.max(4.0, 4.6 * fx()), C.indigo, a * pDay1);
      npNote('e (2.72)', x1p + as * 0.45, y1p + as * 0.15, a * pDay1, {
        align: 'left', color: C.indigo, weight: 700, maxWidth: (g.x1 - x1p) * 0.95
      });
      npNote('× e', (xOf(0) + x1p) * 0.5, g.yb - as * 0.85, a * pDay1 * 0.92, {
        color: C.indigo, weight: 700
      });
    }

    /* 2日後：(2, e²) と 2つ目の ×e */
    if (pDay2 > 0.02 && xMax >= 2.05) {
      var e2 = NP_E * NP_E;
      var x2p = xOf(2), y2p = yOf(e2);
      npPoly([[x2p, g.yb], [x2p, y2p]], a * pDay2 * 0.78, { color: C.indigo, width: Math.max(1.5, 1.8 * fx()), seed: 362 });
      npDot(x2p, y2p, Math.max(4.0, 4.6 * fx()), C.verm, a * pDay2);
      npNote('e² (7.39)', x2p - as * 0.5, y2p - as * 0.85, a * pDay2, {
        align: 'right', color: C.verm, weight: 700, maxWidth: (x2p - g.x0) * 0.65
      });
      npNote('× e', (xOf(1) + x2p) * 0.5, g.yb - as * 0.85, a * pDay2 * 0.92, {
        color: C.verm, weight: 700
      });
    }

    /* x日後：y = e^x ラベル */
    if (pDayX > 0.02) {
      var lx = xOf(Math.min(xMax - 0.12, 2.34));
      var ly = yOf(Math.min(yMax - 0.45, Math.exp(2.34)));
      text('y = e^x', lx - as * 0.5, ly + as * 0.4, {
        size: num, color: C.ink, weight: 700, align: 'right', alpha: a * pDayX, maxWidth: 90
      });
    }

    /* 元の x=0.55 の接線からさらに 1.0, 1.55, 2.0 へと赤い接線が延長されていく */
    if (pTan > 0.02) {
      var tanXs = [1.0, 1.55, 2.0];
      for (var ti = 0; ti < tanXs.length; ti++) {
        var tx = tanXs[ti];
        if (tx > xMax - 0.15) continue;
        var tLocal = easeOutCubic(clamp((pTan - ti * 0.22) / 0.42, 0, 1));
        if (tLocal <= 0.02) continue;
        var ty = Math.exp(tx);
        var half = tx >= 1.8 ? 0.30 : 0.42;
        var xa = tx - half, ya = ty + ty * (xa - tx);
        var xb = tx + half, yb = ty + ty * (xb - tx);
        if (ya < 0) { xa = tx - ty / ty; ya = 0; }
        if (yb > yMax) { xb = tx + (yMax - ty) / ty; yb = yMax; }
        npPoly([[xOf(xa), yOf(ya)], [xOf(xb), yOf(yb)]], a * tLocal * 0.95, {
          color: C.verm, width: Math.max(2.0, 2.3 * fx()), seed: 366 + ti, dash: [6, 3]
        });
        npDot(xOf(tx), yOf(ty), Math.max(3.6, 4.2 * fx()), C.verm, a * tLocal);
      }
      npNote('どこでも 傾き＝高さ', xOf(0.88), yOf(Math.min(yMax - 1.1, 6.2)), a * pTan, {
        align: 'center', color: C.verm, weight: 700, maxWidth: (g.x1 - g.x0) * 0.68
      });
    }

    /* 右パネル：前ステップと同じ幅（54%〜99%）に揃えて完全一体感を保つ */
    var rx0 = b.x0 + w * 0.54, rx1 = b.x1 - w * 0.01;
    var rw = rx1 - rx0, rcx = rx0 + rw * 0.5;

    var topY = b.y0 + h * 0.09;
    var topH = clamp(h * 0.40, 52, 102);
    var topActive = (pDay1 > 0.05 && pTan < 0.35);
    var topA = a * (0.20 + 0.80 * Math.max(pDay1, pDayX));
    npRoundBar(rx0, topY, rw, topH, 10, topActive ? 'rgba(43,91,132,.09)' : '#FBF9F2',
      topActive ? C.indigo : 'rgba(34,34,34,.26)', topA);
    if (topActive) npRoundBar(rx0, topY + 6, 4, topH - 12, 2, C.indigo, C.indigo, topA);
    text('パワードリンクが何日も続くと…', rcx, topY + topH * 0.21, {
      size: as, color: C.indigo, weight: 700, alpha: topA, maxWidth: rw - 18
    });
    var chainStr = pDayX > 0.2 ? '1日: e → 2日: e² → x日: e^x' : (pDay2 > 0.2 ? '1日後: e → 2日後: e²' : '1日後: e 倍（2.72）');
    text(chainStr, rcx, topY + topH * 0.52, {
      size: Math.min(num, as * 1.08), color: C.ink, weight: 700, alpha: topA, maxWidth: rw - 16
    });
    if (pDayX > 0.05) {
      text('世界線の式：y ＝ e^x', rcx, topY + topH * 0.81, {
        size: num, color: C.indigo, weight: 700, alpha: a * pDayX, maxWidth: rw - 18
      });
    }

    if (pTan > 0.05) {
      var botY = topY + topH + clamp(h * 0.10, 14, 24);
      var botH = clamp(h * 0.38, 48, 96);
      npRoundBar(rx0, botY, rw, botH, 10, 'rgba(217,78,65,.11)', C.verm, a * pTan);
      npRoundBar(rx0, botY + 6, 4, botH - 12, 2, C.verm, C.verm, a * pTan);
      text('どの瞬間も「傾き＝高さ」の延長', rcx, botY + botH * 0.22, {
        size: as, color: C.verm, weight: 700, alpha: a * pTan, maxWidth: rw - 18
      });
      text('dy / dx ＝ y ＝ e^x', rcx, botY + botH * 0.54, {
        size: Math.min(hf * 1.08, num * 1.22), color: C.verm, weight: 700, alpha: a * pTan, maxWidth: rw - 18
      });
      if (pEnd > 0.02) {
        text('e の定義そのものが y = e^x ！', rcx, botY + botH * 0.83, {
          size: as, color: C.ink, weight: 700, alpha: a * pEnd, maxWidth: rw - 16
        });
      }
    }
  }

  function np3PlayGeo() {
    var b = npBox(), w = b.x1 - b.x0, h = b.y1 - b.y0;
    var as = npAxisFs();
    return {
      b: b, w: w, h: h,
      g: { x0: b.x0 + w * 0.05, x1: b.x0 + w * 0.58, yt: b.y0 + h * 0.06, yb: b.y1 - as * 1.9 },
      xMin: -1.2, xMax: 1.8, yMax: 5.4
    };
  }

  function npSetPlayX(v) {
    S.npaA = clamp(Math.round(v * 20) / 20, -1.00, 1.60);
    npReadoutA();
    if (typeof syncCanvasA11y === 'function') syncCanvasA11y();
  }

  function npDrawS3Play(a) {
    var geo = np3PlayGeo();
    var b = geo.b, w = geo.w, h = geo.h, g = geo.g;
    var as = npAxisFs(), num = npNumFs();
    var xv = clamp((typeof S.npaA === 'number') ? S.npaA : 0.50, -1.0, 1.6);
    var yv = Math.exp(xv);          /* 今の高さ y = e^x */
    var sl = yv;                    /* その点の傾き dy/dx = e^x（常に y と一致！） */
    var y2 = Math.pow(2, xv);       /* 比較用 y = 2^x の高さ */
    var s2 = y2 * Math.log(2);      /* 比較用 y = 2^x の傾き */

    npHead(a, 'y = e^x の上の赤い点をドラッグして、高さと傾きを比べよう',
      '青の縦線＝今の高さ y ／ 赤の接線＝その場所の傾き（微分 dy/dx）');

    var xMin = geo.xMin, xMax = geo.xMax, yMax = geo.yMax;
    var tr = npS3Axes(g, a, xMin, xMax, yMax);

    /* y = e^x のグラフ（1本に集中） */
    npPlotExp(tr, NP_E, 1, xMin, xMax, yMax, C.ink, a, { width: Math.max(2.2, 2.6 * fx()), seed: 331 });
    npNote('y = e^x', tr.xOf(1.62), tr.yOf(Math.min(yMax - 0.15, Math.exp(1.62))) - as * 0.9, a * 0.9, {
      color: C.ink, weight: 700, align: 'right', maxWidth: 80
    });

    /* 青の縦線：今の高さ y */
    var px = tr.xOf(xv), py = tr.yOf(yv);
    npPoly([[px, g.yb], [px, py]], a * 0.92, { color: C.indigo, width: Math.max(2.0, 2.5 * fx()), seed: 333 });
    /* x 軸上の目印 */
    npDot(px, g.yb, Math.max(2.4, 3.0 * fx()), C.indigo, a * 0.85);
    /* 高さの横破線（y 軸まで） */
    npDash(tr.xOf(0), py, px, py, C.indigo, a * 0.55, { dash: [4, 3] });

    /* 赤の接線（坂道）：点 (xv, yv) を通り傾き sl = yv */
    var halfDx = clamp(0.45 / Math.max(1, sl * 0.35), 0.18, 0.55);
    var tx0 = Math.max(xMin, xv - halfDx), tx1 = Math.min(xMax, xv + halfDx);
    var ty0 = yv + sl * (tx0 - xv), ty1 = yv + sl * (tx1 - xv);
    if (ty0 < 0) { tx0 = xv - yv / sl; ty0 = 0; }
    if (ty1 > yMax) { tx1 = xv + (yMax - yv) / sl; ty1 = yMax; }
    npPoly([[tr.xOf(tx0), tr.yOf(ty0)], [tr.xOf(tx1), tr.yOf(ty1)]], a, {
      color: C.verm, width: Math.max(2.0, 2.4 * fx()), seed: 332
    });

    /* 注目点（ドラッグつまみ感を出す二重リング＋朱赤ドット） */
    ctx.save();
    ctx.globalAlpha = a * 0.22;
    ctx.fillStyle = C.verm;
    ctx.beginPath();
    ctx.arc(px, py, Math.max(11, 13 * fx()), 0, TAU);
    ctx.fill();
    ctx.globalAlpha = a * 0.72;
    ctx.strokeStyle = C.verm;
    ctx.lineWidth = Math.max(1.3, 1.5 * fx());
    ctx.beginPath();
    ctx.arc(px, py, Math.max(8, 9.5 * fx()), 0, TAU);
    ctx.stroke();
    ctx.restore();
    npDot(px, py, Math.max(4.6, 5.4 * fx()), C.verm, a);

    /* ドラッグ案内（グラフ左下・軸の下に邪魔にならない位置へ） */
    npNote('← 赤い点を左右にドラッグ（または ← → キー） →', (g.x0 + g.x1) / 2, g.yb + as * 2.25, a * 0.88, {
      color: C.verm, weight: 700, maxWidth: g.x1 - g.x0
    });

    /* グラフ内ミニ注記（青＝高さ） */
    npNote('高さ y = ' + yv.toFixed(2), px + (xv > 0.9 ? -as * 0.6 : as * 0.6), (g.yb + py) * 0.5, a * 0.95, {
      align: xv > 0.9 ? 'right' : 'left', color: C.indigo, weight: 700, maxWidth: (g.x1 - g.x0) * 0.45
    });

    /* 右：リアルタイム比較パネル（高さ y と 傾き dy/dx が常に同じ数字！） */
    var rx0 = b.x0 + w * 0.62, rx1 = b.x1 - w * 0.01;
    var rw = rx1 - rx0;
    var cy = b.y0 + h * 0.47;
    var ph = clamp(h * 0.84, 110, 230);
    npRoundBar(rx0, cy - ph / 2, rw, ph, 10, '#FBF9F2', 'rgba(217,78,65,.42)', a);

    var xStr = (xv >= 0 ? '+' : '') + xv.toFixed(2);
    text('点の位置  x = ' + xStr, rx0 + rw / 2, cy - ph * 0.37, {
      size: num, color: C.ink, weight: 700, alpha: a, maxWidth: rw - 14
    });

    /* 高さ y カード（青） */
    var boxW = rw - 24, boxH = clamp(ph * 0.20, 22, 42);
    npRoundBar(rx0 + 12, cy - ph * 0.25, boxW, boxH, 7, 'rgba(43,91,132,.10)', C.indigo, a);
    text('今の高さ y ＝ ' + yv.toFixed(2), rx0 + rw / 2, cy - ph * 0.25 + boxH / 2, {
      size: num, color: C.indigo, weight: 700, alpha: a, maxWidth: boxW - 10
    });

    /* 傾き dy/dx カード（赤） */
    npRoundBar(rx0 + 12, cy - ph * 0.01, boxW, boxH, 7, 'rgba(217,78,65,.11)', C.verm, a);
    text('その点の傾き dy/dx ＝ ' + sl.toFixed(2), rx0 + rw / 2, cy - ph * 0.01 + boxH / 2, {
      size: num, color: C.verm, weight: 700, alpha: a, maxWidth: boxW - 10
    });

    /* 一致強調メッセージ */
    text('どこへ動かしても、ぴったり一致！', rx0 + rw / 2, cy + ph * 0.27, {
      size: as, color: C.verm, weight: 700, alpha: a, maxWidth: rw - 14
    });

    /* 参考比較：y = 2^x との違いを1行で添える */
    text('（参考：2^x は 高さ ' + y2.toFixed(2) + ' ≠ 傾き ' + s2.toFixed(2) + '）', rx0 + rw / 2, cy + ph * 0.41, {
      size: as, color: C.light, alpha: a * 0.95, maxWidth: rw - 12
    });
  }

  function npDrawS3Easy(a, ms) {
    var b = npBox(), w = b.x1 - b.x0, h = b.y1 - b.y0;
    var as = npAxisFs(), num = npNumFs();
    var pTop = easeOutCubic(npRamp(ms, 800, 4800));
    var pBot = easeOutCubic(npRamp(ms, 4200, 8200));
    var pCmp = easeOutCubic(npRamp(ms, 7600, 11200));

    npHead(a, '微分しても積分しても変わらないから、計算が劇的にラク',
      '条件：(e^x)\' = e^x ／ ∫ e^x dx = e^x + C（自然の底と呼ばれる理由）');

    /* 中央：循環図 */
    var cx = b.x0 + w * 0.50, cy = b.y0 + h * 0.44;
    var cw = clamp(w * 0.28, 92, 200), ch = clamp(h * 0.28, 36, 72);
    npRoundBar(cx - cw / 2, cy - ch / 2, cw, ch, 12, '#FBF9F2', C.verm, a);
    text('y = e^x', cx, cy + 1, {
      size: npHeadFs(), color: C.verm, weight: 700, family: MATH_FONT, alpha: a, maxWidth: cw - 12
    });

    /* 上アーチ：微分しても e^x */
    var rArc = Math.min(w * 0.22, h * 0.34);
    if (pTop > 0.02) {
      ctx.save();
      ctx.globalAlpha = a * pTop;
      ctx.strokeStyle = C.indigo;
      ctx.lineWidth = Math.max(1.8, 2.2 * fx());
      ctx.beginPath();
      ctx.arc(cx, cy - ch * 0.35, rArc, Math.PI * 1.15, Math.PI * (1.15 + 0.70 * pTop));
      ctx.stroke();
      ctx.restore();
      npNote('微分（傾き）→ そのまま e^x', cx, cy - ch * 0.35 - rArc - as * 0.9, a * pTop, {
        color: C.indigo, weight: 700, maxWidth: w * 0.78
      });
    }

    /* 下アーチ：積分しても e^x */
    if (pBot > 0.02) {
      ctx.save();
      ctx.globalAlpha = a * pBot;
      ctx.strokeStyle = C.verm;
      ctx.lineWidth = Math.max(1.8, 2.2 * fx());
      ctx.beginPath();
      ctx.arc(cx, cy + ch * 0.35, rArc, Math.PI * 0.15, Math.PI * (0.15 + 0.70 * pBot));
      ctx.stroke();
      ctx.restore();
      npNote('積分（面積）→ そのまま e^x', cx, cy + ch * 0.35 + rArc + as, a * pBot, {
        color: C.verm, weight: 700, maxWidth: w * 0.78
      });
    }

    /* 下部ミニ比較（文面が横圧縮されないようチップ幅を広げる。チップ中心間隔 0.48w 以内に収める） */
    if (pCmp > 0.02) {
      var by = b.y1 - as * 0.85;
      npChip(b.x0 + w * 0.26, by, Math.min(w * 0.44, 350), Math.max(22, as * 1.9),
        '2^x は微分のたび ×0.693 がつく', { alpha: a * pCmp, size: as, color: C.light });
      npChip(b.x0 + w * 0.74, by, Math.min(w * 0.44, 350), Math.max(22, as * 1.9),
        'e^x は微分しても形がそのまま！', { alpha: a * pCmp, size: as, color: C.verm, stroke: C.verm });
    }
  }

  function npDrawScene3(a) {
    var step = S.np3Step | 0;
    var ms = S.np3Ms || 0;
    if (step === 0) npDrawS3Why(a, ms);
    else if (step === 1) npDrawS3Deriv(a, ms);
    else if (step === 2) npDrawS3Bridge(a);
    else if (step === 3) npDrawS3Worldline(a);
    else if (step === 4) npDrawS3Play(a);
    else npDrawS3Easy(a, ms);
  }

  /* ================================================================== */
  /* Scene 4：自然界の「増える・減る」をぜんぶ表す e                     */
  /* ================================================================== */
  function npDrawS4Grow(a, ms) {
    var b = npBox(), w = b.x1 - b.x0, h = b.y1 - b.y0;
    var as = npAxisFs(), num = npNumFs();
    /* 実発話「速い細菌は数秒・ゆっくりな生物は数日・銀行は一年」(p≒0.11〜の列挙) に
       カード点灯を合わせ、曲線側は「調整つまみ k」(p≒0.37)・「kが一なら…e倍」(p≒0.57)
       ・k=1/2 の例 (p≒0.68頃) に合わせて遅らせる（従来はカードが遅れ気味だった） */
    var pCards = easeOutCubic(npRamp(ms, 900, 4200));
    var pCurve = easeOutCubic(npRamp(ms, 5200, 11200));

    npHead(a, '2.72倍になる速さは相手しだい：だから e^(kt)',
      '条件：k × 時間 t ＝ 1 のとき、ちょうど e ≒ 2.72 倍（k ＝ 速さの調整つまみ）');

    /* 左：2.72倍になるまでの時間比較 3段カード */
    var lx0 = b.x0, lw = w * 0.36;
    var items = [
      { title: '速い細菌', sub: '数秒で 2.72 倍（k が大）', col: C.verm },
      { title: 'ゆっくりな生物', sub: '数日で 2.72 倍（k が小）', col: C.indigo },
      { title: '銀行の連続複利', sub: '年利100%で 1年 で 2.72 倍', col: C.ink }
    ];
    var cardH = clamp(h * 0.24, 30, 56);
    for (var s = 0; s < 3; s++) {
      var sa = clamp(pCards * 3 - s * 0.65, 0.22, 1);
      var cy = b.y0 + h * (0.19 + s * 0.30);
      npRoundBar(lx0, cy - cardH / 2, lw, cardH, 8, s === 0 ? 'rgba(217,78,65,.08)' : '#FBF9F2',
        s === 0 ? C.verm : (s === 1 ? C.indigo : 'rgba(34,34,34,.30)'), a * sa);
      text(items[s].title, lx0 + 10, cy - cardH * 0.18, {
        size: num, align: 'left', color: items[s].col, weight: 700, alpha: a * sa, maxWidth: lw - 18
      });
      text(items[s].sub, lx0 + 10, cy + cardH * 0.22, {
        size: as, align: 'left', color: C.light, weight: 600, alpha: a * sa, maxWidth: lw - 18
      });
    }

    /* 右：速い e^(1·t) と ゆっくり e^(0.5·t) の 2本カーブ対比 */
    var g = { x0: b.x0 + w * 0.42, x1: b.x1 - w * 0.03, yt: b.y0 + h * 0.08, yb: b.y1 - as * 2.1 };
    var gw = g.x1 - g.x0, gh = g.yb - g.yt;
    var tMax = 2.4, yMax = 5.2;
    function xOf(t) { return g.x0 + (t / tMax) * gw; }
    function yOf(v) { return g.yb - (v / yMax) * gh; }

    npPoly([[g.x0, g.yb], [g.x1, g.yb]], a * 0.85, { seed: 401, jitter: 0.16 });
    npPoly([[g.x0, g.yb], [g.x0, g.yt]], a * 0.85, { seed: 402, jitter: 0.16 });
    npNote('時間 t', (g.x0 + g.x1) / 2, g.yb + as * 1.2, a);
    npNote('1', g.x0 - as * 0.6, yOf(1), a * 0.8, { align: 'right' });
    npNote('1', xOf(1), g.yb + as * 1.15, a * 0.85, { color: C.verm });
    npNote('2', xOf(2), g.yb + as * 1.15, a * 0.85, { color: C.indigo });

    /* 高さ e ≒ 2.72 の基準破線 */
    var ye = yOf(NP_E);
    npDash(g.x0, ye, g.x1, ye, C.verm, a * 0.72, { dash: [6, 4] });
    npNote('2.72倍', g.x0 - as * 0.5, ye, a * 0.92, { align: 'right', color: C.verm, weight: 700, maxWidth: Math.max(58, as * 3.2) });

    /* 2本のカーブ：速い k=1（赤）と ゆっくり k=0.5（青） */
    var pts1 = [], pts2 = [], steps = 60, maxI = Math.max(2, Math.floor(steps * pCurve)), i;
    for (i = 0; i <= maxI; i++) {
      var t = (i / steps) * tMax;
      var v1 = Math.exp(1.0 * t);
      var v2 = Math.exp(0.5 * t);
      if (v1 <= yMax * 1.03) pts1.push([xOf(t), yOf(v1)]);
      if (v2 <= yMax * 1.03) pts2.push([xOf(t), yOf(v2)]);
    }
    if (pts1.length >= 2) npPoly(pts1, a, { color: C.verm, width: Math.max(2.2, 2.6 * fx()), seed: 403 });
    if (pts2.length >= 2) npPoly(pts2, a * 0.92, { color: C.indigo, width: Math.max(2.0, 2.4 * fx()), seed: 404 });

    /* 到達点（t=1 と t=2 でどちらも高さ 2.72！） */
    if (pCurve > 0.45) {
      var a1 = clamp((pCurve - 0.45) / 0.25, 0, 1);
      npDash(xOf(1), g.yb, xOf(1), ye, C.verm, a * 0.65 * a1, { dash: [3, 3] });
      npDot(xOf(1), ye, Math.max(4.0, 4.8 * fx()), C.verm, a * a1);
      npNote('速い：e^(1·t)', xOf(0.88), yOf(4.15), a * a1, { align: 'right', color: C.verm, weight: 700, maxWidth: gw * 0.46 });
    }
    if (pCurve > 0.72) {
      var a2 = clamp((pCurve - 0.72) / 0.25, 0, 1);
      npDash(xOf(2), g.yb, xOf(2), ye, C.indigo, a * 0.65 * a2, { dash: [3, 3] });
      npDot(xOf(2), ye, Math.max(4.0, 4.8 * fx()), C.indigo, a * a2);
      npNote('ゆっくり：e^(0.5·t)', xOf(1.90), yOf(1.75), a * a2, { align: 'right', color: C.indigo, weight: 700, maxWidth: gw * 0.56 });
    }
  }

  function npDrawS4Cool(a, ms) {
    var b = npBox(), w = b.x1 - b.x0, h = b.y1 - b.y0;
    var as = npAxisFs(), num = npNumFs();
    var pCurve = easeOutCubic(npRamp(ms, 800, 10200));

    npHead(a, '目標との差に比例して減る世界：e^(-kt)',
      '条件：90℃のコーヒーを室温20℃の部屋に置く → 温度差が e^(-kt) で縮む');

    /* 左：熱いコーヒー */
    var cupX = b.x0 + w * 0.11, cupY = b.y0 + h * 0.45;
    npCoffeeCup(cupX, cupY, clamp(Math.min(w * 0.08, h * 0.24), 16, 42), ms * 0.004, a);
    npNote('90℃→20℃', cupX, cupY + clamp(h * 0.24, 24, 48) + as * 0.9, a, { color: C.verm, weight: 700, maxWidth: w * 0.22 });

    /* 右：冷却カーブ */
    var g = { x0: b.x0 + w * 0.27, x1: b.x1 - w * 0.04, yt: b.y0 + h * 0.08, yb: b.y1 - as * 2.0 };
    var gw = g.x1 - g.x0, gh = g.yb - g.yt;
    function xOf(t) { return g.x0 + (t / 30) * gw; }
    function yOf(T) { return g.yb - ((T - 10) / 90) * gh; }

    npPoly([[g.x0, g.yb], [g.x1, g.yb]], a * 0.85, { seed: 411, jitter: 0.16 });
    npPoly([[g.x0, g.yb], [g.x0, g.yt]], a * 0.85, { seed: 412, jitter: 0.16 });
    var yts = [20, 55, 90], i;
    for (i = 0; i < yts.length; i++) {
      var py = yOf(yts[i]);
      npPoly([[g.x0 - 4, py], [g.x0 + 4, py]], a * 0.5, { width: 1, jitter: 0, seed: 413 + i });
      npNote(yts[i] + '℃', g.x0 - as * 0.5, py, a * 0.9, { align: 'right', color: i === 0 ? C.indigo : C.light, maxWidth: Math.max(54, as * 3.0) });
    }
    var xts = [0, 10, 20, 30];
    for (i = 0; i < xts.length; i++) npNote(xts[i] + '分', xOf(xts[i]), g.yb + as * 1.15, a);

    /* 室温 20℃ 漸近線 */
    var y20 = yOf(20);
    npDash(g.x0, y20, g.x1, y20, C.indigo, a * 0.9, { width: Math.max(1.4, 1.7 * fx()), dash: [6, 5] });
    npNote('室温 20℃（漸近線）', g.x1 - 4, y20 - as, a * 0.92, { align: 'right', color: C.indigo, maxWidth: gw * 0.56 });

    /* 冷却曲線 T = 20 + 70*e^(-0.15t) */
    var pts = [], steps = 64, maxI = Math.max(2, Math.floor(steps * pCurve));
    for (i = 0; i <= maxI; i++) {
      var t = (i / steps) * 30;
      pts.push([xOf(t), yOf(npCoolTemp(t, 0.15))]);
    }
    npPoly(pts, a, { color: C.verm, width: Math.max(2.2, 2.6 * fx()), seed: 418 });
    var ep = pts[pts.length - 1];
    npDot(ep[0], ep[1], Math.max(3.6, 4.4 * fx()), C.verm, a);

    if (pCurve > 0.45) {
      npNote('最初は差が大きく急降下', xOf(5), yOf(75), a * pCurve, { align: 'left', color: C.verm, weight: 700, maxWidth: gw * 0.55 });
    }
    if (pCurve > 0.8) {
      npChip(xOf(21), yOf(64), Math.min(gw * 0.48, 220), Math.max(24, as * 2.0),
        'T = 20 + 70·e^(-kt)', { alpha: a * pCurve, color: C.ink, size: as });
    }
  }

  function npDrawS4Play(a) {
    var b = npBox(), w = b.x1 - b.x0, h = b.y1 - b.y0;
    var as = npAxisFs(), num = npNumFs();
    var k = clamp(S.npkK || 0.15, 0.05, 0.40);
    var t10 = npCoolTemp(10, k);
    var kindLabel = k <= 0.08 ? '魔法瓶タイプ（冷めにくい）' : (k >= 0.25 ? '紙コップタイプ（すぐ冷める）' : 'マグカップタイプ');

    npHead(a, '冷める速さ k を変えて、魔法瓶と紙コップを比べよう',
      '条件：90℃のコーヒー → 室温20℃（T = 20 + 70·e^(-kt)）／ 10分後：' + t10.toFixed(1) + '℃');

    var g = { x0: b.x0 + w * 0.09, x1: b.x1 - w * 0.04, yt: b.y0 + h * 0.06, yb: b.y1 - as * 1.9 };
    var gw = g.x1 - g.x0, gh = g.yb - g.yt;
    function xOf(t) { return g.x0 + (t / 30) * gw; }
    function yOf(T) { return g.yb - ((T - 10) / 90) * gh; }

    npPoly([[g.x0, g.yb], [g.x1, g.yb]], a * 0.85, { seed: 421, jitter: 0.16 });
    npPoly([[g.x0, g.yb], [g.x0, g.yt]], a * 0.85, { seed: 422, jitter: 0.16 });
    var yts = [20, 55, 90], i;
    for (i = 0; i < yts.length; i++) {
      var py = yOf(yts[i]);
      npPoly([[g.x0 - 4, py], [g.x0 + 4, py]], a * 0.45, { width: 1, jitter: 0, seed: 423 + i });
      npNote(yts[i] + '℃', g.x0 - as * 0.5, py, a * 0.85, { align: 'right', color: i === 0 ? C.indigo : C.light, maxWidth: Math.max(54, as * 3.0) });
    }
    var xts = [0, 10, 20, 30];
    for (i = 0; i < xts.length; i++) npNote(xts[i] + '分', xOf(xts[i]), g.yb + as * 1.1, a);

    /* 室温20℃ */
    npDash(g.x0, yOf(20), g.x1, yOf(20), C.indigo, a * 0.85, { dash: [6, 5] });

    /* 比較用の基準曲線（魔法瓶 k=0.05・紙コップ k=0.35 を薄く表示） */
    var refs = [{ k: 0.05, lbl: '魔法瓶(0.05)', tx: 23 }, { k: 0.35, lbl: '紙コップ(0.35)', tx: 6.5 }];
    for (var ri = 0; ri < refs.length; ri++) {
      var rpts = [];
      for (i = 0; i <= 48; i++) {
        var rt = (i / 48) * 30;
        rpts.push([xOf(rt), yOf(npCoolTemp(rt, refs[ri].k))]);
      }
      npPoly(rpts, a * 0.36, { color: C.light, width: 1.2, seed: 426 + ri, dash: [4, 4] });
      npNote(refs[ri].lbl, xOf(refs[ri].tx), yOf(npCoolTemp(refs[ri].tx, refs[ri].k)) - as * 0.85, a * 0.65, {
        color: C.light, maxWidth: gw * 0.32
      });
    }

    /* 現在の k の曲線（朱） */
    var pts = [];
    for (i = 0; i <= 64; i++) {
      var t = (i / 64) * 30;
      pts.push([xOf(t), yOf(npCoolTemp(t, k))]);
    }
    npPoly(pts, a, { color: C.verm, width: Math.max(2.3, 2.7 * fx()), seed: 430 });

    /* 10分後の縦線と強調ドット */
    var x10 = xOf(10), y10 = yOf(t10);
    npDash(x10, g.yb, x10, y10, C.verm, a * 0.72, { dash: [4, 4] });
    npDot(x10, y10, Math.max(4.2, 5.0 * fx()), C.verm, a);
    text('10分後：' + t10.toFixed(1) + '℃', x10 + as * 0.6, Math.max(g.yt + as, y10 - as * 0.9), {
      size: num, color: C.verm, weight: 700, align: 'left', alpha: a, maxWidth: gw * 0.56
    });

    /* 右上ステータスバッジ */
    npChip(g.x1 - Math.min(gw * 0.25, 118), g.yt + as * 1.4, Math.min(gw * 0.50, 230), Math.max(24, as * 2.0),
      'k = ' + k.toFixed(2) + '：' + kindLabel, {
        alpha: a, color: k <= 0.08 ? C.indigo : (k >= 0.25 ? C.verm : C.ink),
        stroke: k <= 0.08 ? C.indigo : (k >= 0.25 ? C.verm : 'rgba(34,34,34,.28)'), size: as
      });
  }

  function npDrawS4Decay(a, ms) {
    var b = npBox(), w = b.x1 - b.x0, h = b.y1 - b.y0;
    var as = npAxisFs(), num = npNumFs();
    var p = easeOutCubic(npRamp(ms, 700, 9000));

    npHead(a, '冷却・充電・年代測定、ぜんぶ同じ e^(-kt) の仲間',
      '条件：異なる現象でも、グラフの形は e^(-kt) で一本の設計図になる');

    var gap = w * 0.035;
    var cw = (w - gap * 2) / 3;
    var ch = h * 0.88;
    var cy0 = b.y0 + h * 0.04;
    var cards = [
      { title: 'コーヒー冷却', sub: '20 + 70·e^(-kt)', note: '室温へ近づく', mode: 0, col: C.verm },
      { title: 'コンデンサ充電', sub: '100(1 - e^(-kt))', note: '満充電へ近づく', mode: 1, col: C.indigo },
      { title: '炭素14の崩壊', sub: '100·e^(-kt)', note: '遺跡の年代測定', mode: 2, col: C.ink }
    ];

    for (var c = 0; c < 3; c++) {
      var it = cards[c];
      var cx0 = b.x0 + c * (cw + gap);
      var ca = clamp(p * 3 - c * 0.65, 0.2, 1);
      npRoundBar(cx0, cy0, cw, ch, 9, '#FBF9F2', 'rgba(34,34,34,.24)', a * ca);
      text(it.title, cx0 + cw / 2, cy0 + as * 1.4, {
        size: num, color: it.col, weight: 700, alpha: a * ca, maxWidth: cw - 10
      });

      /* ミニグラフ領域 */
      var gx0 = cx0 + cw * 0.14, gx1 = cx0 + cw * 0.88;
      var gy0 = cy0 + ch * 0.26, gy1 = cy0 + ch * 0.68;
      npPoly([[gx0, gy1], [gx1, gy1]], a * ca * 0.65, { width: 1.1, seed: 440 + c, jitter: 0.1 });
      npPoly([[gx0, gy1], [gx0, gy0]], a * ca * 0.65, { width: 1.1, seed: 445 + c, jitter: 0.1 });
      var pts = [], steps = 32, i;
      for (i = 0; i <= steps; i++) {
        var t = (i / steps) * 3.6;
        var v = it.mode === 0 ? (0.18 + 0.82 * Math.exp(-t)) :
                it.mode === 1 ? (1 - Math.exp(-t)) : Math.exp(-t);
        pts.push([lerp(gx0, gx1, i / steps), lerp(gy1, gy0, v)]);
      }
      if (it.mode === 0) npDash(gx0, lerp(gy1, gy0, 0.18), gx1, lerp(gy1, gy0, 0.18), C.light, a * ca * 0.6, { dash: [3, 3] });
      if (it.mode === 1) npDash(gx0, gy0, gx1, gy0, C.light, a * ca * 0.6, { dash: [3, 3] });
      npPoly(pts, a * ca, { color: it.col, width: Math.max(1.8, 2.1 * fx()), seed: 450 + c });

      text(it.sub, cx0 + cw / 2, cy0 + ch * 0.80, {
        size: as, color: C.ink, family: MATH_FONT, alpha: a * ca, maxWidth: cw - 10
      });
      npNote(it.note, cx0 + cw / 2, cy0 + ch * 0.91, a * ca, { maxWidth: cw - 10 });
    }
  }

  function npDrawScene4(a) {
    var step = S.np4Step | 0;
    var ms = S.np4Ms || 0;
    if (step === 0) npDrawS4Grow(a, ms);
    else if (step === 1) npDrawS4Cool(a, ms);
    else if (step === 2) npDrawS4Play(a);
    else npDrawS4Decay(a, ms);
  }

  /* ================================================================== */
  /* Scene 5：確率・AI・波までつながる e の広がり                        */
  /* ================================================================== */
  function npDrawS5Normal(a, ms) {
    var b = npBox(), w = b.x1 - b.x0, h = b.y1 - b.y0;
    var as = npAxisFs(), num = npNumFs();
    var pCurve = easeOutCubic(npRamp(ms, 700, 6200));
    var pFill = easeOutCubic(npRamp(ms, 5600, 9600));

    npHead(a, 'テストや身長のばらつき：正規分布も e でできている',
      '条件：釣鐘カーブの正体 ＝ e^(-x² / 2)（真ん中が高く、端へ急になめらかに下がる）');

    var g = { x0: b.x0 + w * 0.06, x1: b.x1 - w * 0.06, yt: b.y0 + h * 0.14, yb: b.y1 - as * 2.2 };
    var gw = g.x1 - g.x0, gh = g.yb - g.yt;
    function xOf(x) { return g.x0 + ((x + 3.2) / 6.4) * gw; }
    function yOf(v) { return g.yb - v * gh; }

    /* 中央 ±1σ の塗り（約68%） */
    if (pFill > 0.01) {
      ctx.save();
      ctx.globalAlpha = a * 0.22 * pFill;
      ctx.fillStyle = C.indigo;
      ctx.beginPath();
      ctx.moveTo(xOf(-1), g.yb);
      for (var fi = 0; fi <= 32; fi++) {
        var fxv = lerp(-1, 1, fi / 32);
        ctx.lineTo(xOf(fxv), yOf(Math.exp(-0.5 * fxv * fxv)));
      }
      ctx.lineTo(xOf(1), g.yb);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      npNote('平均付近に多く集まる（約68%）', xOf(0), yOf(0.42), a * pFill, {
        color: C.indigo, weight: 700, maxWidth: gw * 0.44
      });
    }

    /* 軸と目盛り */
    npPoly([[g.x0, g.yb], [g.x1, g.yb]], a * 0.85, { seed: 501, jitter: 0.16 });
    npDash(xOf(0), g.yb, xOf(0), yOf(1), C.light, a * 0.65, { dash: [4, 4] });
    npNote('-2σ', xOf(-2), g.yb + as * 1.15, a);
    npNote('-1σ', xOf(-1), g.yb + as * 1.15, a);
    npNote('平均 0', xOf(0), g.yb + as * 1.15, a, { color: C.ink, weight: 700 });
    npNote('+1σ', xOf(1), g.yb + as * 1.15, a);
    npNote('+2σ', xOf(2), g.yb + as * 1.15, a);

    /* 釣鐘曲線 */
    var pts = [], steps = 80, maxI = Math.max(2, Math.floor(steps * pCurve)), i;
    for (i = 0; i <= maxI; i++) {
      var xv = lerp(-3.2, 3.2, i / steps);
      pts.push([xOf(xv), yOf(Math.exp(-0.5 * xv * xv))]);
    }
    npPoly(pts, a, { color: C.verm, width: Math.max(2.3, 2.7 * fx()), seed: 502 });

    /* 上部数式チップ */
    npChip(g.x1 - Math.min(gw * 0.20, 100), g.yt + as * 0.9, Math.min(gw * 0.40, 190), Math.max(26, num * 1.9),
      'y = e^(-x² / 2)', { alpha: a, color: C.verm, stroke: C.verm, size: num, family: MATH_FONT });
  }

  function npDrawS5AI(a, ms) {
    var b = npBox(), w = b.x1 - b.x0, h = b.y1 - b.y0;
    var as = npAxisFs(), num = npNumFs();
    var p1 = easeOutCubic(npRamp(ms, 600, 3800));
    var p2 = easeOutCubic(npRamp(ms, 4200, 8200));
    var p3 = easeOutCubic(npRamp(ms, 8600, 12800));

    npHead(a, '生成AIが確率を決める計算（ソフトマックス）にも e',
      '条件：AIの点数 [猫 3.2, 犬 0.5] → e^x で重みづけ → 合計100%の確率へ');

    var cw = w * 0.28, ch = h * 0.78;
    var y0 = b.y0 + h * 0.08;
    var x1 = b.x0, x2 = b.x0 + w * 0.36, x3 = b.x0 + w * 0.72;

    /* ステップ1：AIの点数 */
    npRoundBar(x1, y0, cw, ch, 9, '#FBF9F2', 'rgba(34,34,34,.26)', a * p1);
    text('1. AIの点数', x1 + cw / 2, y0 + as * 1.4, { size: num, weight: 700, alpha: a * p1, maxWidth: cw - 10 });
    npChip(x1 + cw / 2, y0 + ch * 0.44, cw * 0.76, Math.max(24, num * 1.8), '猫：3.2', {
      alpha: a * p1, color: C.verm, stroke: C.verm, size: num
    });
    npChip(x1 + cw / 2, y0 + ch * 0.74, cw * 0.76, Math.max(24, num * 1.8), '犬：0.5', {
      alpha: a * p1, color: C.indigo, stroke: C.indigo, size: num
    });

    /* 矢印1→2 */
    npArrow(x1 + cw + 4, y0 + ch * 0.52, x2 - 4, y0 + ch * 0.52, C.ink, a * p2);

    /* ステップ2：e^x に通す */
    npRoundBar(x2, y0, cw, ch, 9, '#FBF9F2', 'rgba(217,78,65,.36)', a * p2);
    text('2. e^x で変換', x2 + cw / 2, y0 + as * 1.4, { size: num, color: C.verm, weight: 700, alpha: a * p2, maxWidth: cw - 10 });
    text('e^3.2 ≒ 24.5', x2 + cw / 2, y0 + ch * 0.40, { size: num, color: C.verm, weight: 700, alpha: a * p2, maxWidth: cw - 10 });
    text('e^0.5 ≒ 1.65', x2 + cw / 2, y0 + ch * 0.62, { size: num, color: C.indigo, weight: 700, alpha: a * p2, maxWidth: cw - 10 });
    npNote('合計 ≒ 26.2', x2 + cw / 2, y0 + ch * 0.84, a * p2, { color: C.light, maxWidth: cw - 10 });

    /* 矢印2→3 */
    npArrow(x2 + cw + 4, y0 + ch * 0.52, x3 - 4, y0 + ch * 0.52, C.ink, a * p3);

    /* ステップ3：確率バー */
    npRoundBar(x3, y0, cw, ch, 9, '#FBF9F2', 'rgba(43,91,132,.36)', a * p3);
    text('3. 確率（合計100%）', x3 + cw / 2, y0 + as * 1.4, { size: as, color: C.indigo, weight: 700, alpha: a * p3, maxWidth: cw - 8 });
    var bx = x3 + cw * 0.12, bwMax = cw * 0.76, bh = clamp(ch * 0.15, 14, 28);
    /* 猫 94% */
    npNote('猫 94%', bx, y0 + ch * 0.34, a * p3, { align: 'left', color: C.verm, weight: 700 });
    npRoundBar(bx, y0 + ch * 0.42, bwMax, bh, 4, 'rgba(34,34,34,.08)', null, a * p3);
    npRoundBar(bx, y0 + ch * 0.42, bwMax * 0.94 * p3, bh, 4, 'rgba(217,78,65,.34)', C.verm, a * p3);
    /* 犬 6% */
    npNote('犬 6%', bx, y0 + ch * 0.68, a * p3, { align: 'left', color: C.indigo, weight: 700 });
    npRoundBar(bx, y0 + ch * 0.76, bwMax, bh, 4, 'rgba(34,34,34,.08)', null, a * p3);
    npRoundBar(bx, y0 + ch * 0.76, Math.max(4, bwMax * 0.06 * p3), bh, 4, 'rgba(43,91,132,.34)', C.indigo, a * p3);
  }

  function npDrawS5Euler(a, ms) {
    var b = npBox(), w = b.x1 - b.x0, h = b.y1 - b.y0;
    var as = npAxisFs(), num = npNumFs();
    var pRot = clamp(npRamp(ms, 600, 12500), 0, 1);
    var theta = 0.45 + pRot * TAU * 1.35;

    npHead(a, 'オイラーの公式：e が指数と「波・回転」を一本につなぐ',
      '条件：e^(iθ) = cos θ + i sin θ（複素数平面の回転 ＝ サイン・コサインの波）');

    /* 左：単位円 */
    var r = clamp(Math.min(w * 0.16, h * 0.34), 26, 92);
    var cx = b.x0 + w * 0.22, cy = b.y0 + h * 0.50;

    /* 軸と単位円 */
    npPoly([[cx - r * 1.25, cy], [cx + r * 1.25, cy]], a * 0.55, { width: 1.1, seed: 521, jitter: 0.1 });
    npPoly([[cx, cy - r * 1.25], [cx, cy + r * 1.25]], a * 0.55, { width: 1.1, seed: 522, jitter: 0.1 });
    ctx.save();
    ctx.globalAlpha = a * 0.8;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = Math.max(1.4, 1.7 * fx());
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, TAU);
    ctx.stroke();
    ctx.restore();

    var px = cx + Math.cos(theta) * r;
    var py = cy - Math.sin(theta) * r;
    /* 射影（cos・sin） */
    npPoly([[cx, cy], [px, cy]], a * 0.85, { color: C.light, width: Math.max(1.6, 2.0 * fx()), seed: 523 });
    npPoly([[px, cy], [px, py]], a * 0.9, { color: C.indigo, width: Math.max(1.8, 2.2 * fx()), seed: 524 });
    /* 動径 e^(iθ) */
    npPoly([[cx, cy], [px, py]], a, { color: C.verm, width: Math.max(2.2, 2.6 * fx()), seed: 525 });
    npDot(px, py, Math.max(4, 4.8 * fx()), C.verm, a);

    npNote('実軸 (cos θ)', cx, cy + r * 1.38, a, { maxWidth: w * 0.36 });
    npNote('虚軸 (i sin θ)', cx, cy - r * 1.36, a, { color: C.indigo, maxWidth: w * 0.36 });

    /* 右：連動するサイン波 */
    var wx0 = b.x0 + w * 0.48, wx1 = b.x1 - w * 0.03;
    var ww = wx1 - wx0;
    npPoly([[wx0, cy], [wx1, cy]], a * 0.55, { width: 1.1, seed: 526, jitter: 0.1 });
    /* 点から波頭への水平リンク破線 */
    npDash(px, py, wx0, py, C.verm, a * 0.72, { dash: [4, 4] });
    npDot(wx0, py, Math.max(3.5, 4.2 * fx()), C.verm, a);

    var wPts = [], steps = 72, i;
    for (i = 0; i <= steps; i++) {
      var u = i / steps;
      var ang = theta - u * TAU * 1.4;
      wPts.push([lerp(wx0, wx1, u), cy - Math.sin(ang) * r]);
    }
    npPoly(wPts, a, { color: C.indigo, width: Math.max(2.0, 2.4 * fx()), seed: 527 });

    /* オイラーの公式チップ */
    npChip(wx0 + ww * 0.5, b.y0 + h * 0.13, Math.min(ww * 0.94, 290), Math.max(26, num * 1.9),
      'e^(iθ) = cos θ + i sin θ', {
        alpha: a, color: C.verm, stroke: C.verm, size: num, family: MATH_FONT
      });
    npNote('回転の縦の高さ ＝ 波（sin θ）', wx0 + ww * 0.5, cy + r * 1.34, a, { color: C.indigo, maxWidth: ww });
  }

  function npDrawScene5(a) {
    var step = S.np5Step | 0;
    var ms = S.np5Ms || 0;
    if (step === 0) npDrawS5Normal(a, ms);
    else if (step === 1) npDrawS5AI(a, ms);
    else npDrawS5Euler(a, ms);
  }

  /* ================================================================== */
  /* Scene 6：汎用エンジン（6 / 5 / 24 / close）                         */
  /* ================================================================== */
  /* 実発話の列挙区間に合わせた点灯時刻（設計尺 ms）：
     recap は6項目の列挙 (p≒0.02〜0.68) が結論「どれも e が支えて」(p≒0.68) より前に終わるよう圧縮し、
     kinds-2 の5つ目は発話開始 (p≒0.42) に合わせる */
  var NP6_RECAP_T = [400, 2000, 3600, 5200, 6800, 8400];
  var NP6_K1_T = [3800, 8200, 12400];
  var NP6_K2_T = [400, 4600];
  var NP6_EX_T = [
    3310, 4530, 5850, 6980, 8200, 9280, 10410, 11400, 12480, 14000, 15020, 16270,
    17330, 18340, 19370, 20530, 21650, 22700, 23990, 25050, 26050, 27150, 28140, 29120
  ];

  var NP6_EX_LABELS = [
    '連続複利', '細菌増殖', '感染推移', '飲料冷却', '薬の代謝', '充電曲線',
    '放射崩壊', '正規分布', 'AI確率', '株価予測', '人口予測', '音響減衰',
    'バネ減衰', '熱伝導', '通信信号', '機械学習', '待ち行列', '故障予測',
    '保険数理', '化学反応', '露光調整', 'オイラー式', '交流回路', '量子波'
  ];

  /* --- recap 6場面の線画 --- */
  function np6RecapIcon(kind, c, x, y, s) {
    var i, t, px, py;
    if (kind === 0) {
      /* パワードリンク瓶 */
      c.beginPath();
      c.rect(x - s * 0.36, y - s * 0.30, s * 0.72, s * 0.88);
      c.rect(x - s * 0.16, y - s * 0.62, s * 0.32, s * 0.32);
      c.moveTo(x - s * 0.36, y + s * 0.10);
      c.lineTo(x + s * 0.36, y + s * 0.10);
      c.stroke();
    } else if (kind === 1) {
      /* 銀行複利（屋根＋柱） */
      c.beginPath();
      c.moveTo(x - s * 0.68, y - s * 0.20);
      c.lineTo(x, y - s * 0.64);
      c.lineTo(x + s * 0.68, y - s * 0.20);
      c.closePath();
      c.moveTo(x - s * 0.44, y - s * 0.20);
      c.lineTo(x - s * 0.44, y + s * 0.50);
      c.moveTo(x, y - s * 0.20);
      c.lineTo(x, y + s * 0.50);
      c.moveTo(x + s * 0.44, y - s * 0.20);
      c.lineTo(x + s * 0.44, y + s * 0.50);
      c.moveTo(x - s * 0.68, y + s * 0.50);
      c.lineTo(x + s * 0.68, y + s * 0.50);
      c.stroke();
    } else if (kind === 2) {
      /* 傾き一致（指数曲線＋接線） */
      c.beginPath();
      c.moveTo(x - s * 0.70, y + s * 0.46);
      c.quadraticCurveTo(x + s * 0.10, y + s * 0.34, x + s * 0.64, y - s * 0.56);
      c.moveTo(x - s * 0.20, y + s * 0.42);
      c.lineTo(x + s * 0.68, y - s * 0.28);
      c.stroke();
    } else if (kind === 3) {
      /* 冷却カーブ */
      c.beginPath();
      c.moveTo(x - s * 0.68, y - s * 0.52);
      c.quadraticCurveTo(x - s * 0.20, y + s * 0.22, x + s * 0.70, y + s * 0.34);
      c.moveTo(x - s * 0.70, y + s * 0.48);
      c.lineTo(x + s * 0.70, y + s * 0.48);
      c.stroke();
    } else if (kind === 4) {
      /* 正規分布（釣鐘） */
      c.beginPath();
      c.moveTo(x - s * 0.76, y + s * 0.46);
      for (i = 1; i <= 20; i++) {
        t = i / 20;
        px = x - s * 0.76 + t * s * 1.52;
        py = y + s * 0.46 - Math.exp(-Math.pow((t - 0.5) * 3.4, 2)) * s * 0.96;
        c.lineTo(px, py);
      }
      c.stroke();
    } else {
      /* AI確率バー */
      c.beginPath();
      c.rect(x - s * 0.66, y - s * 0.44, s * 1.32, s * 0.32);
      c.rect(x - s * 0.66, y + s * 0.10, s * 0.46, s * 0.32);
      c.stroke();
    }
  }

  /* --- 5つの使い方の線画 --- */
  function np6TypeGlyph(kind, c, x, y, s) {
    var i, t, px, py;
    if (kind === 0) {
      /* 連続成長を測る */
      c.beginPath();
      c.moveTo(x - s * 0.76, y + s * 0.52);
      c.lineTo(x + s * 0.76, y + s * 0.52);
      c.moveTo(x - s * 0.70, y + s * 0.44);
      c.quadraticCurveTo(x + s * 0.08, y + s * 0.32, x + s * 0.66, y - s * 0.56);
      c.stroke();
    } else if (kind === 1) {
      /* 傾きを変えず解く（ループ矢印） */
      c.beginPath();
      c.arc(x, y, s * 0.52, -Math.PI * 0.8, Math.PI * 0.85);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.54, y + s * 0.18);
      c.lineTo(x - s * 0.32, y + s * 0.44);
      c.lineTo(x - s * 0.16, y + s * 0.14);
      c.stroke();
    } else if (kind === 2) {
      /* 減衰や冷却を表す */
      c.beginPath();
      c.moveTo(x - s * 0.74, y - s * 0.54);
      c.quadraticCurveTo(x - s * 0.24, y + s * 0.24, x + s * 0.74, y + s * 0.36);
      c.stroke();
      c.setLineDash([s * 0.16, s * 0.14]);
      c.beginPath();
      c.moveTo(x - s * 0.74, y + s * 0.50);
      c.lineTo(x + s * 0.74, y + s * 0.50);
      c.stroke();
      c.setLineDash([]);
    } else if (kind === 3) {
      /* 確率の山を描く */
      c.beginPath();
      c.moveTo(x - s * 0.80, y + s * 0.50);
      for (i = 1; i <= 20; i++) {
        t = i / 20;
        px = x - s * 0.80 + t * s * 1.60;
        py = y + s * 0.50 - Math.exp(-Math.pow((t - 0.5) * 3.4, 2)) * s * 0.98;
        c.lineTo(px, py);
      }
      c.stroke();
    } else {
      /* AIや波を結ぶ（円と波） */
      c.beginPath();
      c.arc(x - s * 0.36, y, s * 0.38, 0, TAU);
      c.stroke();
      c.beginPath();
      for (i = 0; i <= 14; i++) {
        t = i / 14;
        px = x + s * 0.08 + t * s * 0.72;
        py = y - Math.sin(t * TAU) * s * 0.36;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke();
    }
  }

  /* --- 24事例の線画（0..23 すべて個別アイコン） --- */
  function np6ExGlyph(k, c, x, y, s) {
    var i, t, px, py;
    if (k === 0) {
      /* 連続複利：コイン積み上げ＋曲線 */
      c.beginPath();
      c.ellipse(x - s * 0.26, y + s * 0.26, s * 0.32, s * 0.14, 0, 0, TAU);
      c.moveTo(x - s * 0.58, y + s * 0.26); c.lineTo(x - s * 0.58, y + s * 0.50);
      c.moveTo(x + s * 0.06, y + s * 0.26); c.lineTo(x + s * 0.06, y + s * 0.50);
      c.moveTo(x - s * 0.10, y + s * 0.14);
      c.quadraticCurveTo(x + s * 0.36, y + s * 0.06, x + s * 0.64, y - s * 0.54);
      c.stroke();
    } else if (k === 1) {
      /* 細菌増殖：分裂する円 */
      c.beginPath();
      c.arc(x - s * 0.32, y - s * 0.14, s * 0.26, 0, TAU);
      c.stroke();
      c.beginPath();
      c.arc(x + s * 0.28, y - s * 0.14, s * 0.26, 0, TAU);
      c.stroke();
      c.beginPath();
      c.arc(x, y + s * 0.34, s * 0.24, 0, TAU);
      c.stroke();
    } else if (k === 2) {
      /* 感染推移：急上昇から頭打ちのS字 */
      c.beginPath();
      c.moveTo(x - s * 0.72, y + s * 0.46);
      c.bezierCurveTo(x - s * 0.10, y + s * 0.44, x + s * 0.04, y - s * 0.46, x + s * 0.72, y - s * 0.46);
      c.stroke();
    } else if (k === 3) {
      /* コーヒー冷却：カップと湯気 */
      c.beginPath();
      c.rect(x - s * 0.44, y - s * 0.10, s * 0.72, s * 0.60);
      c.arc(x + s * 0.28, y + s * 0.20, s * 0.20, -Math.PI / 2, Math.PI / 2);
      c.moveTo(x - s * 0.20, y - s * 0.26); c.lineTo(x - s * 0.20, y - s * 0.54);
      c.moveTo(x + s * 0.08, y - s * 0.26); c.lineTo(x + s * 0.08, y - s * 0.54);
      c.stroke();
    } else if (k === 4) {
      /* 薬の代謝：カプセル */
      c.beginPath();
      c.arc(x - s * 0.26, y, s * 0.28, Math.PI / 2, Math.PI * 1.5);
      c.arc(x + s * 0.26, y, s * 0.28, -Math.PI / 2, Math.PI / 2);
      c.closePath();
      c.moveTo(x, y - s * 0.28); c.lineTo(x, y + s * 0.28);
      c.stroke();
    } else if (k === 5) {
      /* 充電カーブ：電池＋稲妻 */
      c.beginPath();
      c.rect(x - s * 0.62, y - s * 0.34, s * 1.12, s * 0.68);
      c.rect(x + s * 0.50, y - s * 0.14, s * 0.16, s * 0.28);
      c.moveTo(x - s * 0.12, y - s * 0.18); c.lineTo(x + s * 0.10, y); c.lineTo(x - s * 0.06, y + s * 0.20);
      c.stroke();
    } else if (k === 6) {
      /* 放射崩壊：核と放射線 */
      c.beginPath();
      c.arc(x, y, s * 0.24, 0, TAU);
      c.stroke();
      for (i = 0; i < 6; i++) {
        t = i * Math.PI / 3;
        c.beginPath();
        c.moveTo(x + Math.cos(t) * s * 0.36, y + Math.sin(t) * s * 0.36);
        c.lineTo(x + Math.cos(t) * s * 0.66, y + Math.sin(t) * s * 0.66);
        c.stroke();
      }
    } else if (k === 7) {
      /* 正規分布：釣鐘 */
      c.beginPath();
      c.moveTo(x - s * 0.74, y + s * 0.44);
      for (i = 1; i <= 18; i++) {
        t = i / 18;
        c.lineTo(x - s * 0.74 + t * s * 1.48, y + s * 0.44 - Math.exp(-Math.pow((t - 0.5) * 3.4, 2)) * s * 0.88);
      }
      c.stroke();
    } else if (k === 8) {
      /* AI確率計算：棒2本 */
      c.beginPath();
      c.rect(x - s * 0.62, y - s * 0.42, s * 1.24, s * 0.30);
      c.rect(x - s * 0.62, y + s * 0.10, s * 0.44, s * 0.30);
      c.stroke();
    } else if (k === 9) {
      /* 株価モデル：折れ線グラフ */
      c.beginPath();
      c.moveTo(x - s * 0.72, y + s * 0.46); c.lineTo(x + s * 0.72, y + s * 0.46);
      c.moveTo(x - s * 0.68, y + s * 0.24);
      c.lineTo(x - s * 0.24, y - s * 0.04);
      c.lineTo(x + s * 0.10, y + s * 0.12);
      c.lineTo(x + s * 0.64, y - s * 0.46);
      c.stroke();
    } else if (k === 10) {
      /* 人口予測：人の頭と増える棒 */
      c.beginPath();
      c.arc(x - s * 0.42, y - s * 0.32, s * 0.18, 0, TAU);
      c.moveTo(x - s * 0.62, y + s * 0.36); c.lineTo(x - s * 0.42, y - s * 0.06); c.lineTo(x - s * 0.22, y + s * 0.36);
      c.moveTo(x + s * 0.04, y + s * 0.36); c.lineTo(x + s * 0.04, y);
      c.moveTo(x + s * 0.32, y + s * 0.36); c.lineTo(x + s * 0.32, y - s * 0.24);
      c.moveTo(x + s * 0.60, y + s * 0.36); c.lineTo(x + s * 0.60, y - s * 0.50);
      c.stroke();
    } else if (k === 11) {
      /* 音響減衰：減衰する波 */
      c.beginPath();
      for (i = 0; i <= 24; i++) {
        t = i / 24;
        px = x - s * 0.74 + t * s * 1.48;
        py = y - Math.sin(t * TAU * 2.5) * Math.exp(-t * 2.2) * s * 0.54;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke();
    } else if (k === 12) {
      /* バネ減衰：ジグザグばね */
      c.beginPath();
      c.moveTo(x - s * 0.72, y);
      for (i = 1; i <= 6; i++) {
        c.lineTo(x - s * 0.72 + i * s * 0.22, y + (i % 2 ? -s * 0.34 : s * 0.34));
      }
      c.lineTo(x + s * 0.72, y);
      c.stroke();
    } else if (k === 13) {
      /* 熱伝導：温度計 */
      c.beginPath();
      c.arc(x, y + s * 0.34, s * 0.22, 0, TAU);
      c.moveTo(x - s * 0.12, y + s * 0.14); c.lineTo(x - s * 0.12, y - s * 0.52);
      c.lineTo(x + s * 0.12, y - s * 0.52); c.lineTo(x + s * 0.12, y + s * 0.14);
      c.stroke();
    } else if (k === 14) {
      /* 通信信号：アンテナと弧 */
      c.beginPath();
      c.moveTo(x, y + s * 0.54); c.lineTo(x, y - s * 0.22);
      c.arc(x, y - s * 0.22, s * 0.28, -Math.PI * 0.85, -Math.PI * 0.15);
      c.stroke();
      c.beginPath();
      c.arc(x, y - s * 0.22, s * 0.52, -Math.PI * 0.85, -Math.PI * 0.15);
      c.stroke();
    } else if (k === 15) {
      /* 機械学習：ノードと辺 */
      var nx = [-0.50, 0.50, 0.0], ny = [-0.30, -0.30, 0.38];
      c.beginPath();
      c.moveTo(x + nx[0] * s, y + ny[0] * s); c.lineTo(x + nx[1] * s, y + ny[1] * s);
      c.lineTo(x + nx[2] * s, y + ny[2] * s); c.closePath();
      c.stroke();
      for (i = 0; i < 3; i++) {
        c.beginPath();
        c.arc(x + nx[i] * s, y + ny[i] * s, s * 0.14, 0, TAU);
        c.fill();
      }
    } else if (k === 16) {
      /* 待ち行列：列と窓口 */
      c.beginPath();
      c.rect(x + s * 0.30, y - s * 0.42, s * 0.38, s * 0.84);
      c.stroke();
      for (i = 0; i < 3; i++) {
        c.beginPath();
        c.arc(x - s * 0.56 + i * s * 0.32, y, Math.max(1, s * 0.12), 0, TAU);
        c.fill();
      }
    } else if (k === 17) {
      /* 故障率予測：スパナ風／バスタブ曲線 */
      c.beginPath();
      c.moveTo(x - s * 0.72, y - s * 0.38);
      c.quadraticCurveTo(x - s * 0.44, y + s * 0.38, x, y + s * 0.38);
      c.quadraticCurveTo(x + s * 0.44, y + s * 0.38, x + s * 0.72, y - s * 0.38);
      c.stroke();
    } else if (k === 18) {
      /* 保険数理：盾 */
      c.beginPath();
      c.moveTo(x, y - s * 0.58);
      c.lineTo(x + s * 0.50, y - s * 0.36);
      c.lineTo(x + s * 0.42, y + s * 0.16);
      c.lineTo(x, y + s * 0.58);
      c.lineTo(x - s * 0.42, y + s * 0.16);
      c.lineTo(x - s * 0.50, y - s * 0.36);
      c.closePath();
      c.stroke();
    } else if (k === 19) {
      /* 化学反応：フラスコ */
      c.beginPath();
      c.moveTo(x - s * 0.18, y - s * 0.54); c.lineTo(x - s * 0.18, y - s * 0.14);
      c.lineTo(x - s * 0.54, y + s * 0.50); c.lineTo(x + s * 0.54, y + s * 0.50);
      c.lineTo(x + s * 0.18, y - s * 0.14); c.lineTo(x + s * 0.18, y - s * 0.54);
      c.stroke();
    } else if (k === 20) {
      /* 露光調整：カメラレンズ */
      c.beginPath();
      c.rect(x - s * 0.64, y - s * 0.38, s * 1.28, s * 0.76);
      c.stroke();
      c.beginPath();
      c.arc(x, y, s * 0.26, 0, TAU);
      c.stroke();
    } else if (k === 21) {
      /* オイラー式：単位円と回転矢印 */
      c.beginPath();
      c.arc(x, y, s * 0.52, 0, TAU);
      c.moveTo(x, y); c.lineTo(x + s * 0.38, y - s * 0.36);
      c.stroke();
    } else if (k === 22) {
      /* 交流回路：サイン波と〇 */
      c.beginPath();
      c.arc(x, y, s * 0.56, 0, TAU);
      c.stroke();
      c.beginPath();
      for (i = 0; i <= 14; i++) {
        t = i / 14;
        px = x - s * 0.34 + t * s * 0.68;
        py = y - Math.sin(t * TAU) * s * 0.22;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke();
    } else {
      /* 量子波：波束 */
      c.beginPath();
      for (i = 0; i <= 26; i++) {
        t = i / 26;
        var env = Math.exp(-Math.pow((t - 0.5) * 4.0, 2));
        px = x - s * 0.74 + t * s * 1.48;
        py = y - Math.sin(t * TAU * 3.5) * env * s * 0.56;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke();
    }
  }

  /* --- 結び：指数曲線・冷却・波が「e」の基準で結ばれる --- */
  function np6DrawClose(c, w, h, a, st) {
    var tan = st && st.tan != null ? st.tan : 1;
    /* タグラインは結論の発話「増え続ける世界を読み解く静かなものさし」(p≒0.54〜、語句はp≒0.8頃) に
       合わせて出すため、曲線・数字を描く tan とは分離し、同期 ms から決める */
    var tagA = (st && st.ms != null && isFinite(st.ms)) ? clamp((st.ms - 8200) / 2300, 0, 1) : tan;
    var f = Math.max(0.8, Math.min(1.4, w / 1000));
    var cy = h * 0.50;
    var gx0 = w * 0.16, gx1 = w * 0.84;
    var gw = gx1 - gx0, gh = h * 0.42;
    var i, t, px, py;

    c.save();
    c.globalAlpha = a;
    c.lineCap = 'round';
    c.lineJoin = 'round';

    /* 基準線 */
    c.strokeStyle = 'rgba(34,34,34,.28)';
    c.lineWidth = Math.max(1.2, 1.4 * f);
    c.beginPath();
    c.moveTo(gx0, cy + gh * 0.45);
    c.lineTo(gx1, cy + gh * 0.45);
    c.stroke();

    /* 減衰カーブ（藍） */
    c.strokeStyle = '#2B5B84';
    c.lineWidth = Math.max(1.6, 2.0 * f);
    c.beginPath();
    for (i = 0; i <= 40; i++) {
      t = i / 40;
      px = lerp(gx0, gx1, t);
      py = cy + gh * 0.40 - Math.exp(-t * 3.2) * gh * 0.82;
      if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.stroke();

    /* 成長カーブ y=e^x（朱・アニメーション） */
    c.strokeStyle = '#D94E41';
    c.lineWidth = Math.max(2.2, 2.8 * f);
    var maxI = Math.max(2, Math.floor(44 * clamp(tan * 1.15, 0.08, 1)));
    c.beginPath();
    for (i = 0; i <= maxI; i++) {
      t = i / 44;
      px = lerp(gx0, gx1, t);
      py = cy + gh * 0.44 - ((Math.exp(t * 2.1) - 1) / (Math.exp(2.1) - 1)) * gh * 0.96;
      if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.stroke();
    c.restore();

    /* 中央に象徴的な「e ≒ 2.71828…」 */
    text('e ≒ 2.71828…', w / 2, cy - gh * 0.48, {
      size: npHeadFs(), weight: 700,
      color: C.verm, family: MATH_FONT, alpha: a * clamp(tan * 1.3, 0, 1), maxWidth: w * 0.86
    });
    text('増え続ける世界の、静かなものさし', w / 2, cy + gh * 0.72, {
      size: npAxisFs(), weight: 700,
      color: C.ink, alpha: a * clamp(tagA * 1.2, 0, 1), maxWidth: w * 0.90
    });
  }

  var NP6 = {
    heading: '連続して変化する場面なら、なんでも。',
    kindsTitle: 'ネイピア数 e の使い方 5つ',
    recap: [
      { label: 'パワードリンク', lines: ['パワー', 'ドリンク'], draw: function (c, x, y, s) { np6RecapIcon(0, c, x, y, s); } },
      { label: '銀行複利', lines: ['銀行', '複利'], draw: function (c, x, y, s) { np6RecapIcon(1, c, x, y, s); } },
      { label: '傾き一致', lines: ['傾き', '一致'], draw: function (c, x, y, s) { np6RecapIcon(2, c, x, y, s); } },
      { label: '冷却カーブ', lines: ['冷却', 'カーブ'], draw: function (c, x, y, s) { np6RecapIcon(3, c, x, y, s); } },
      { label: '正規分布', lines: ['正規', '分布'], draw: function (c, x, y, s) { np6RecapIcon(4, c, x, y, s); } },
      { label: 'AI確率', lines: ['AI', '確率'], draw: function (c, x, y, s) { np6RecapIcon(5, c, x, y, s); } }
    ],
    types: [
      { title: '連続成長を測る', sub: '複利・増殖', draw: function (c, x, y, s) { np6TypeGlyph(0, c, x, y, s); } },
      { title: '傾きを変えず解く', sub: '微分・積分', draw: function (c, x, y, s) { np6TypeGlyph(1, c, x, y, s); } },
      { title: '減衰や冷却を表す', sub: '温度・崩壊', draw: function (c, x, y, s) { np6TypeGlyph(2, c, x, y, s); } },
      { title: '確率の山を描く', sub: '正規分布', draw: function (c, x, y, s) { np6TypeGlyph(3, c, x, y, s); } },
      { title: 'AIや波を結ぶ', sub: '確率変換・回転', draw: function (c, x, y, s) { np6TypeGlyph(4, c, x, y, s); } }
    ],
    examples: [],
    close: np6DrawClose,
    t: { recap: NP6_RECAP_T, k1: NP6_K1_T, k2: NP6_K2_T, ex: NP6_EX_T }
  };
  (function () {
    for (var i = 0; i < 24; i++) {
      (function (idx) {
        NP6.examples.push({
          label: NP6_EX_LABELS[idx],
          draw: function (c, x, y, s) { np6ExGlyph(idx, c, x, y, s); }
        });
      }(i));
    }
  }());

  function np6Enter(step) { npEnter(6); s6gEnter(NP6, S.np6, step); }
  function np6Tick(step, ms) { s6gTick(NP6, S.np6, step, ms); }

  function np6Draw(a) {
    var st = S.np6;
    if (!st || a <= 0.01) return;
    var savedHeading = NP6.heading;
    if (st.gridA > 0.01) NP6.heading = '';
    drawScene6Generic(NP6, st, a);
    NP6.heading = savedHeading;
    if (st.gridA > 0.01) {
      var L = s6gGridGeo(NP6);
      text(savedHeading, L.hcx, L.headTop + L.hLH * 0.5, {
        size: npHeadFs(),
        weight: 700, alpha: a * st.gridA, maxWidth: W * 0.92
      });
    }
  }

  /* ================================================================== */
  /* 各ステップの enter / tick                                           */
  /* ================================================================== */
  function npE1(s) { npEnter(1); np1Reset(); S.np1Step = s; }
  function npT1(s, ms) { S.np1Step = s; S.np1Ms = ms; S.np1P = clamp(ms / Math.max(1000, NP_DUR[0][s]), 0, 1); }
  function npE2(s) { npEnter(2); np2Reset(); S.np2Step = s; }
  function npT2(s, ms) { S.np2Step = s; S.np2Ms = ms; S.np2P = clamp(ms / Math.max(1000, NP_DUR[1][s]), 0, 1); }
  function npE3(s) { npEnter(3); np3Reset(); S.np3Step = s; }
  function npT3(s, ms) { S.np3Step = s; S.np3Ms = ms; S.np3P = clamp(ms / Math.max(1000, NP_DUR[2][s]), 0, 1); }
  function npE4(s) { npEnter(4); np4Reset(); S.np4Step = s; }
  function npT4(s, ms) { S.np4Step = s; S.np4Ms = ms; S.np4P = clamp(ms / Math.max(1000, NP_DUR[3][s]), 0, 1); }
  function npE5(s) { npEnter(5); np5Reset(); S.np5Step = s; }
  function npT5(s, ms) { S.np5Step = s; S.np5Ms = ms; S.np5P = clamp(ms / Math.max(1000, NP_DUR[4][s]), 0, 1); }

  /* ================================================================== */
  /* 体験（スライダー）の読み上げとガード                                */
  /* ================================================================== */
  function npUpdateReadout(str) {
    if (!readoutEl) return;
    if (readoutEl.textContent !== str) readoutEl.textContent = str;
  }
  function npReadoutD() {
    var n = npCurN();
    var v = npPowN(n);
    npUpdateReadout('分割 n = ' + n + ' 回 ／ 力 = ' + v.toFixed(4) + ' 倍 ／ 天井 e まであと ' + (NP_E - v).toFixed(4));
    if (nValue) nValue.textContent = String(n);
  }
  function npReadoutA() {
    var x = clamp(Math.round(((typeof S.npaA === 'number') ? S.npaA : 0.50) * 20) / 20, -1.0, 1.6);
    var y = Math.exp(x);
    npUpdateReadout('点 x = ' + x.toFixed(2) + ' ／ 高さ y = ' + y.toFixed(2) + ' ／ 傾き dy/dx = ' + y.toFixed(2) + '（一致！）');
    if (nValue) nValue.textContent = x.toFixed(2);
  }
  function npReadoutK() {
    var k = clamp(Math.round((S.npkK || 0.15) * 100) / 100, 0.05, 0.40);
    var t10 = npCoolTemp(10, k);
    npUpdateReadout('冷める速さ k = ' + k.toFixed(2) + ' ／ 10分後の温度 ' + t10.toFixed(1) + ' ℃');
    if (nValue) nValue.textContent = k.toFixed(2);
  }

  function npPromptActive() {
    if (mode !== 'waiting' || !promptEl || promptEl.hidden) return false;
    var k = promptKind();
    return k === 'npd' || k === 'npa' || k === 'npk';
  }

  var npGuardSet = null;
  function npEnsureGuard() {
    if (!readoutEl) return;
    try {
      var cur = Object.getOwnPropertyDescriptor(readoutEl, 'textContent') ||
        Object.getOwnPropertyDescriptor(Node.prototype, 'textContent');
      if (!cur || !cur.set || cur.set === npGuardSet) return;
      var prevSet = cur.set, prevGet = cur.get;
      var mine = function (v) {
        if (npPromptActive() && /^x = /.test(String(v))) return;
        prevSet.call(this, v);
      };
      Object.defineProperty(readoutEl, 'textContent', {
        configurable: true,
        get: function () { return prevGet ? prevGet.call(this) : ''; },
        set: mine
      });
      npGuardSet = mine;
    } catch (e) { /* 失敗しても描画には影響しない */ }
  }
  npEnsureGuard();

  /* ================================================================== */
  /* 本描画（シーン別）                                                  */
  /* ================================================================== */
  function npDraw() {
    if (S.np1A > 0.01) npDrawScene1(S.np1A);
    if (S.np2A > 0.01) npDrawScene2(S.np2A);
    if (S.np3A > 0.01) npDrawScene3(S.np3A);
    if (S.np4A > 0.01) npDrawScene4(S.np4A);
    if (S.np5A > 0.01) npDrawScene5(S.np5A);
    if (S.np6A > 0.01) np6Draw(S.np6A);
    if (npPromptActive()) {
      npEnsureGuard();
      var k = promptKind();
      if (k === 'npd') npReadoutD();
      else if (k === 'npa') npReadoutA();
      else npReadoutK();
    }
  }

  /* ================================================================== */
  /* ステップ定義（24ステップ・subCues なし）                            */
  /* ================================================================== */
  var STEPS_NAPIER = [
    /* ---- Scene 1：パワードリンクでつかむ e の正体 ---- */
    {
      id: 'np1-drink', scene: 1, dur: 12000, voiceAt: 0.3,
      speech: '一本飲んで二十四時間たつと、力が二倍になる不思議なパワードリンクを想像してみましょう。一本を一気に飲むと、二十四時間後の力は一たす一でちょうど二倍になります。',
      enter: function () { npE1(0); },
      tick: function (p, ms) { npT1(0, npSyncMs(p, ms, 12000)); }
    },
    {
      id: 'np1-half', scene: 1, dur: 17000, voiceAt: 0.3,
      speech: 'では、これを半分ずつ、十二時間おきに二回に分けて飲んだらどうなるでしょう。最初の半分で、十二時間後に力は一・五倍。残りの半分で、次の十二時間後にはその一・五倍になるため、一・五かける一・五で二・二五倍になります。飲む量は同じ一本ぶんなのに、分けて飲むだけでお得になるんです。',
      enter: function () { npE1(1); },
      tick: function (p, ms) { npT1(1, npSyncMs(p, ms, 17000)); }
    },
    {
      id: 'np1-split', scene: 1, dur: 18000, voiceAt: 0.3,
      speech: 'では、八時間おきに三回、一時間おきに二十四回、さらには点滴のように一秒おきに少しずつと、どんどん細かく分けて飲んだら、力は無限に増えるでしょうか。実はそうならず、二・三七、二・五九、二・七一七と増え方がだんだん緩やかになり、二・七一八二八という不思議な天井にピタリと落ち着きます。これがネイピア数 e です。',
      enter: function () { npE1(2); },
      tick: function (p, ms) { npT1(2, npSyncMs(p, ms, 18000)); }
    },
    {
      id: 'np1-play', scene: 1, dur: 10000, voiceAt: 0.3,
      interactive: true, interactiveKind: 'npd',
      speech: '分割回数のスライダーを動かして、細かく分けるほど力が天井の二・七一八へ迫っていく様子を確かめてみましょう。',
      enter: function () { npE1(3); },
      tick: function (p, ms) { npT1(3, ms); }
    },
    /* ---- Scene 2：銀行の複利と「連続成長」の基準 ---- */
    {
      id: 'np2-bank', scene: 2, dur: 19000, voiceAt: 0.3,
      speech: 'この仕組みはお金の複利計算とまったく同じです。一万円を年利百パーセントの銀行に預けると、一年に一回なら二万円、半年ごと二回なら二・二五万円、毎月なら二・六一万円、毎日や毎秒と休みなく利息がつき続けても上限はおよそ二・七一八万円。パワードリンクも銀行の複利も、同じ数式でつながっているんです。',
      enter: function () { npE2(0); },
      tick: function (p, ms) { npT2(0, npSyncMs(p, ms, 19000)); }
    },
    {
      id: 'np2-continuous', scene: 2, dur: 15000, voiceAt: 0.3,
      speech: '自然界の細菌やお金の成長は、年末にまとめて増えるのではなく、一瞬ごとに休みなく増え続けます。ネイピア数 e は、今の量に比例して一瞬も休まず増え続ける成長を表すための、自然界の標準のものさしなんです。',
      enter: function () { npE2(1); },
      tick: function (p, ms) { npT2(1, npSyncMs(p, ms, 15000)); }
    },
    /* ---- Scene 3：ネイピア数 e 最大の武器：微分しても形が変わらない ---- */
    {
      id: 'np3-why', scene: 3, dur: 12000, voiceAt: 0.3,
      speech: 'でも、どうして科学やAIの公式は、わかりやすい二や十ではなく、二・七一八なんて中途半端な e を使うのでしょうか。ここで、微分の単元で学んだ「グラフの傾き」、つまり「その瞬間の増えるスピード」に注目してみましょう。',
      enter: function () { npE3(0); },
      tick: function (p, ms) { npT3(0, npSyncMs(p, ms, 12000)); }
    },
    {
      id: 'np3-deriv', scene: 3, dur: 16500, voiceAt: 0.3,
      speech: 'たとえば x が一の場所で、「今の高さ」と「その場所の坂の急さ、つまり傾き」を比べてみます。二のx乗は高さ二に対して傾きが一・三九と少しゆるく、三のx乗は高さ三に対して傾きが三・三〇と少し急になります。ちょうどその間、高さ二・七二に対して傾きもちょうど二・七二と、どこで測っても高さと傾きが一ミリもズレずに一致する唯一の数が、e なんです。',
      enter: function () { npE3(1); },
      tick: function (p, ms) { npT3(1, npSyncMs(p, ms, 16500)); }
    },
    {
      id: 'np3-bridge', scene: 3, dur: 44000, voiceAt: 0.3,
      speech: 'でも、なぜパワードリンクや複利から出てきた e が、ちょうど「高さイコール傾き」になるんでしょう。実は偶然ではありません。一日で今の力が百パーセント増えるドリンクを、半分飲んで、二分の一日、つまり十二時間だけ効かせると、y の増加量は「y かける二分の一」になりますよね。では、三分の一、四分の一と、もっともっと細かく分けて、ごく短い時間 dx だけ効かせるとどうなるでしょう。そのときの極小の y の増加量 dy は、「y かける dx」になります。ここで両辺を dx で割ってみると、dx ぶんの dy イコール y。つまり微分した傾きが、ちょうど今の高さ y と同じになるんです。',
      enter: function () { npE3(2); },
      tick: function (p, ms) { npT3(2, npSyncMs(p, ms, 44000)); }
    },
    {
      id: 'np3-bridge2', scene: 3, dur: 36000, voiceAt: 0.3,
      speech: 'さて、今は一日の中で細かく分けていく話をしましたが、このように細かく点滴のように飲み続けていくと、一日後には e 倍のパワーになり、二日後にはさらにその e 倍、つまり e の二乗になります。x 日後には e の x 乗になるわけです。つまり、冒頭のパワードリンクの話が、ずーっと何日も続いた世界線が「y イコール e の x 乗」であり、それは今お話ししたように、微分した傾きが常に今の高さになる世界線の延長なんです。e の定義そのものが、y イコール e の x 乗の関数を表していたんですね。',
      enter: function () { npE3(3); },
      tick: function (p, ms) { npT3(3, npSyncMs(p, ms, 36000)); }
    },
    {
      id: 'np3-play', scene: 3, dur: 11000, voiceAt: 0.3,
      interactive: true, interactiveKind: 'npa',
      speech: 'グラフ上の赤い点を左右にドラッグして動かしてみましょう。今の高さyの値と、その場所の傾き、つまり微分した値が、どこへ動かしてもぴったり同じ数字になり続けるのを確かめてみましょう。',
      enter: function () { npE3(4); },
      tick: function (p, ms) { npT3(4, ms); }
    },
    {
      id: 'np3-easy', scene: 3, dur: 14000, voiceAt: 0.3,
      speech: '自然界の増殖や冷却は、今の量に比例する速さで変化します。底が二や十だと微分のたびに余計な倍率がくっつきますが、e なら微分しても積分しても式の形がそのまま変わりません。だから科学や工学の方程式がいちばんシンプルに解けるんです。',
      enter: function () { npE3(5); },
      tick: function (p, ms) { npT3(5, npSyncMs(p, ms, 14000)); }
    },
    /* ---- Scene 4：自然界の「増える・減る」をぜんぶ表す e ---- */
    {
      id: 'np4-grow', scene: 4, dur: 13000, voiceAt: 0.3,
      speech: '自然界では、今の量に比例して増え続ける現象がすべて e で表せます。ただ、成長が速い細菌なら数秒、ゆっくりな生物なら数日、さっきの銀行の複利は無限に細かく利息を分けても一年と、二・七二倍になるまでの時間は相手によって違いますよね。そこで増える速さの調整つまみ k を掛けた、e の kt 乗という形を使えば、どんな速さの成長もすべて同じ基準 e で表せるんです。たとえば、k が一なら時間が一増えるごとに e 倍、k が二分の一なら時間が二増えるごとに e 倍というように、成長の速さに合わせて調整できます。そう考えると、どんな生物の成長も、時間の刻みが違うだけで常に e 倍ずつ増えている、とみなすことができるんです。',
      enter: function () { npE4(0); },
      tick: function (p, ms) { npT4(0, npSyncMs(p, ms, 13000)); }
    },
    {
      id: 'np4-cool', scene: 4, dur: 15500, voiceAt: 0.3,
      speech: '逆に、熱いコーヒーが部屋で冷めていく様子や、スマホの充電、体から薬が抜ける速さのように、目標との差が大きいほど速く変化する現象は、マイナスをつけた e のマイナス kt 乗のカーブになります。',
      enter: function () { npE4(1); },
      tick: function (p, ms) { npT4(1, npSyncMs(p, ms, 15500)); }
    },
    {
      id: 'np4-play', scene: 4, dur: 11000, voiceAt: 0.3,
      interactive: true, interactiveKind: 'npk',
      speech: '冷める速さ k のスライダーを動かして、九十度のコーヒーが室温二十度へ近づく様子を、魔法瓶と紙コップで見比べてみましょう。',
      enter: function () { npE4(2); },
      tick: function (p, ms) { npT4(2, ms); }
    },
    {
      id: 'np4-decay', scene: 4, dur: 12100, voiceAt: 0.3,
      speech: '同じ e のマイナス kt 乗の式は、遺跡の年代測定に使う炭素の減り方や、電子回路のコンデンサの充電カーブまで、まったく同じ形で計算できるんです。',
      enter: function () { npE4(3); },
      tick: function (p, ms) { npT4(3, npSyncMs(p, ms, 12100)); }
    },
    /* ---- Scene 5：確率・AI・波までつながる e の広がり ---- */
    {
      id: 'np5-normal', scene: 5, dur: 13500, voiceAt: 0.3,
      speech: 'e の活躍は変化のグラフだけにとどまりません。テストの点数や身長のばらつきを表す釣鐘型の曲線、正規分布の式も、e のマイナス二乗でできています。',
      enter: function () { npE5(0); },
      tick: function (p, ms) { npT5(0, npSyncMs(p, ms, 13500)); }
    },
    {
      id: 'np5-ai', scene: 5, dur: 17000, voiceAt: 0.3,
      speech: 'いま話題の画像認識AIや生成AIが、猫九十四パーセント、犬六パーセントのように候補の点数を合計百パーセントの確率へ変換する計算、ソフトマックス関数にも、必ず e のべき乗が使われています。点数の差をメリハリよく確率に変えてくれるからです。',
      enter: function () { npE5(1); },
      tick: function (p, ms) { npT5(1, npSyncMs(p, ms, 17000)); }
    },
    {
      id: 'np5-euler', scene: 5, dur: 14200, voiceAt: 0.3,
      speech: 'さらに複素数の世界では、オイラーの公式によって、指数と三角関数の波や回転までが一本につながります。e は数学のあちこちを結ぶハブのような存在なんです。',
      enter: function () { npE5(2); },
      tick: function (p, ms) { npT5(2, npSyncMs(p, ms, 14200)); }
    },
    /* ---- Scene 6：まとめ・5つの使い方・24事例図鑑 ---- */
    {
      id: 'np6-recap', scene: 6, dur: 13100, voiceAt: 0.3,
      speech: 'パワードリンク、銀行の複利、傾きの一致、コーヒーの冷却カーブ、正規分布、AIの確率計算。どれもネイピア数 e が支えていました。',
      enter: function () { np6Enter(0); },
      tick: function (p, ms) { np6Tick(0, npSyncMs(p, ms, 13100)); }
    },
    {
      id: 'np6-kinds-1', scene: 6, dur: 17000, voiceAt: 0.3,
      speech: 'ネイピア数 e の使い方は、大きく五つあります。一つ目は、連続した成長や複利を測ること。二つ目は、微分や積分でも形を変えずに方程式を解くこと。三つ目は、冷却や減衰のカーブを表すこと。',
      enter: function () { np6Enter(1); },
      tick: function (p, ms) { np6Tick(1, npSyncMs(p, ms, 17000)); }
    },
    {
      id: 'np6-kinds-2', scene: 6, dur: 10800, voiceAt: 0.3,
      speech: '四つ目は、データのばらつきを確率の山で描くこと。五つ目は、AIの確率判断や、波と回転を一本に結ぶことです。',
      enter: function () { np6Enter(2); },
      tick: function (p, ms) { np6Tick(2, npSyncMs(p, ms, 10800)); }
    },
    {
      id: 'np6-many', scene: 6, dur: 30400, voiceAt: 0.3,
      speech: '連続して変化する場面なら、なんでも。連続複利、細菌増殖、感染推移、コーヒー冷却、薬の代謝、充電カーブ、放射崩壊、正規分布、AI確率計算、株価モデル、人口予測、音響減衰、バネ減衰、熱伝導、通信信号、機械学習、待ち行列、故障率予測、保険数理、化学反応、露光調整、オイラー式、交流回路、量子波。',
      enter: function () { np6Enter(3); },
      tick: function (p, ms) { np6Tick(3, npSyncMs(p, ms, 30400)); }
    },
    {
      id: 'np6-close', scene: 6, dur: 13000, voiceAt: 0.5,
      speech: '二・七一八二八という一見ふしぎな数字は、実は自然が変化するときのいちばん素直な歩幅です。ネイピア数 e は、増え続ける世界を読み解く静かなものさしなんです。',
      enter: function () { np6Enter(4); },
      tick: function (p, ms) { np6Tick(4, npSyncMs(p, ms, 13000)); }
    }
  ];

  /* ================================================================== */
  /* 登録                                                                */
  /* ================================================================== */
  /* Scene 3 体験（npa）：グラフ上の赤い点を直接ドラッグ（または ← → キー）で動かす */
  var npDragging = false;
  function npDragActive() {
    return UNIT === 'napier' && mode === 'waiting' && promptKind() === 'npa';
  }
  function npMoveDrag(ev) {
    var rect = canvas.getBoundingClientRect();
    if (!rect.width) return;
    var geo = np3PlayGeo();
    var px = (ev.clientX - rect.left) * (W / rect.width);
    var frac = clamp((px - geo.g.x0) / ((geo.g.x1 - geo.g.x0) || 1), 0, 1);
    var xv = lerp(geo.xMin, geo.xMax, frac);
    npSetPlayX(xv);
  }
  canvas.addEventListener('pointerdown', function (ev) {
    if (!npDragActive()) return;
    npDragging = true;
    try { canvas.setPointerCapture(ev.pointerId); } catch (e) { /* noop */ }
    npMoveDrag(ev);
    ev.preventDefault();
  });
  canvas.addEventListener('pointermove', function (ev) {
    if (!npDragging) return;
    if (!npDragActive()) { npDragging = false; return; }
    npMoveDrag(ev);
    ev.preventDefault();
  });
  canvas.addEventListener('pointerup', function () { npDragging = false; });
  canvas.addEventListener('pointercancel', function () { npDragging = false; });
  canvas.addEventListener('pointerleave', function () { npDragging = false; });

  registerExternalUnit({
    key: 'napier',
    exGlyph: np6ExGlyph,
    order: 7.5,
    title: 'ネイピア数 e — 増え続ける世界の基準',
    short: 'ネイピア数 e',
    sub: '— 増え続ける世界の基準',
    sceneTitles: {
      1: 'パワードリンクでつかむ e の正体',
      2: '銀行の複利と「連続成長」の基準',
      3: '微分しても形が変わらない武器',
      4: '自然界の「増える・減る」を表す e',
      5: '確率・AI・波までつながる広がり',
      6: '増え続ける世界の静かなものさし'
    },
    total: 6,
    endTitle: '自然の変化を測る、いちばん素直なものさし',
    endText: 'パワードリンクの分割も、銀行の複利も、微分しても変わらない曲線も、コーヒーの冷却も、正規分布やAIの確率計算も。ネイピア数 e は、増え続ける世界を一本につなぐ基準です。',
    canvasLabel: 'ネイピア数 e の手描き風アニメーション。パワードリンクの分割と上限 2.718、銀行の連続複利、y = a^x と導関数の重なり、コーヒーの冷却カーブ、正規分布とAIのソフトマックス関数、オイラーの公式の回転と波を6つのシーンで表示します。',
    cardMeta: '全6シーン・約6分',
    cardSvg:
      '<svg viewBox="0 0 120 72" fill="none" stroke="currentColor" stroke-width="2.2" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M12 60 H108" opacity=".4"/>' +
      '<path d="M22 62 V10" opacity=".4"/>' +
      '<path d="M16 56 C46 53 72 41 98 14"/>' +
      '<path d="M48 52 L100 22" stroke="#D94E41" stroke-dasharray="5 4"/>' +
      '<circle cx="76" cy="36" r="3" fill="#D94E41" stroke="none"/>' +
      '<path d="M36 27 H49 C49 21 44 19 41 19 C36 19 34 23 34 27 C34 32 37 35 42 35 C45 35 47 34 49 32" stroke="#D94E41" stroke-width="2.1"/>' +
      '</svg>',
    steps: STEPS_NAPIER,
    audioMs: NP_AUDIO,
    prompts: {
      npd: {
        title: '分割回数 n を変えてみよう',
        hint: 'スライダー（または左右の矢印キー）で分ける回数 n を増やすと、力 = (1 + 1/n)^n が天井 e ≒ 2.71828 に迫っていきます。',
        slider: {
          box: stageSlider, range: nRange, labelEl: nLabel, labelText: '分割回数 n',
          min: 0, max: NP_N_STEPS.length - 1, step: 1,
          get: function () { return clamp(Math.round(S.npdIdx || 0), 0, NP_N_STEPS.length - 1); },
          set: function (v) {
            S.npdIdx = clamp(Math.round(v), 0, NP_N_STEPS.length - 1);
            npReadoutD();
          },
          format: function (v) { return String(NP_N_STEPS[clamp(Math.round(v), 0, NP_N_STEPS.length - 1)]); },
          valueText: function () {
            var n = npCurN();
            return '分割 ' + n + ' 回、力 ' + npPowN(n).toFixed(4) + ' 倍';
          }
        },
        onShow: npReadoutD,
        readout: npReadoutD
      },
      npa: {
        title: 'グラフ上の赤い点を左右にドラッグしてみよう',
        hint: 'y = e^x の上の赤い点を左右にドラッグ（または ← → キー）すると、青の高さ y と赤の接線の傾き（微分 dy/dx）が、どこへ動かしても常にぴったり等しい数字になり続けます。',
        drag: {
          min: -1.00, max: 1.60, step: 0.05,
          label: 'y = e^x の上の赤い点。左右の矢印キーで x を 0.05 ずつ動かせます。',
          get: function () { return clamp(Math.round(((typeof S.npaA === 'number') ? S.npaA : 0.50) * 20) / 20, -1.00, 1.60); },
          set: function (v) { npSetPlayX(v); },
          valueNow: function () {
            var x = clamp(Math.round(((typeof S.npaA === 'number') ? S.npaA : 0.50) * 20) / 20, -1.00, 1.60);
            return x.toFixed(2);
          },
          valueText: function () {
            var x = clamp(Math.round(((typeof S.npaA === 'number') ? S.npaA : 0.50) * 20) / 20, -1.00, 1.60);
            var y = Math.exp(x);
            return '点 x = ' + x.toFixed(2) + '、高さ ' + y.toFixed(2) + '、傾き ' + y.toFixed(2);
          }
        },
        onShow: npReadoutA,
        readout: npReadoutA
      },
      npk: {
        title: '冷める速さ k を変えてみよう',
        hint: 'スライダーで冷める速さ k（0.05〜0.40）を動かすと、90℃のコーヒーが室温20℃へ近づくカーブと10分後の温度が変わります。',
        slider: {
          box: stageSlider, range: nRange, labelEl: nLabel, labelText: '冷める速さ k',
          min: 0.05, max: 0.40, step: 0.01,
          get: function () { return clamp(Math.round((S.npkK || 0.15) * 100) / 100, 0.05, 0.40); },
          set: function (v) {
            S.npkK = clamp(Math.round(v * 100) / 100, 0.05, 0.40);
            npReadoutK();
          },
          format: function (v) { return clamp(Math.round(v * 100) / 100, 0.05, 0.40).toFixed(2); },
          valueText: function () {
            var k = clamp(Math.round((S.npkK || 0.15) * 100) / 100, 0.05, 0.40);
            return '冷める速さ ' + k.toFixed(2) + '、10分後 ' + npCoolTemp(10, k).toFixed(1) + ' 度';
          }
        },
        onShow: npReadoutK,
        readout: npReadoutK
      }
    },
    draw: npDraw,
    resetState: npResetState,
    resetStep: npResetStep,
    alphas: [
      ['np1A', 'np1AT'], ['np2A', 'np2AT'], ['np3A', 'np3AT'],
      ['np4A', 'np4AT'], ['np5A', 'np5AT'], ['np6A', 'np6AT']
    ]
  });
}());
