/* ================================================================== */
/* 単元08（標準版）「ネイピア数 e — 一瞬も止まらない世界の基準のものさし」*/
/*   src/units/std-08-napier.js                                        */
/*   確定台本 docs/app14-scripts/08-ネイピア数e.md（5 シーン・13 ステップ）*/
/*   に一字一句合わせた実装。                                          */
/*   厳密版 napier.js とは完全に分離したキー・状態・プロンプトを使う。   */
/*   （key: napier_std / S.nps1A〜5A / ステップID nps1-*〜nps5-* /       */
/*     プロンプト nps_cool・nps_x / ミッション nps_cool・nps_x）          */
/*   build.mjs が template.html の IIFE 内（registerExternalUnit の位置）*/
/*   へ結合する独立した断片。外側とは registerExternalUnit だけでつながる。*/
/* ================================================================== */
(function () {
  'use strict';

  var NPS_E = Math.E;
  var NPS_TAU = Math.PI * 2;

  /* ------------------------------------------------------------------ */
  /* 音声の実測長（build 時に自動で埋まる。空なら dur だけで進行する）     */
  /* ------------------------------------------------------------------ */
  var STD_AUDIO_MS = {
    /*__AUTO_AUDIO_MS__*/
    'nps1-drink': 13620,
    'nps1-half': 23436,
    'nps1-split': 30420,
    'nps1-bridge': 20300,
    'nps2-grow': 19510,
    'nps2-cool': 18900,
    'nps2-play': 8710,
    'nps3-why': 13240,
    'nps3-compare': 53710,
    'nps3-play': 11020,
    'nps4-bell': 12580,
    'nps4-ai': 43830,
    'nps5-wrap': 27440,
  };

  /* 各ステップの設計尺（tick の進み具合を ms から決める） */
  var T1_DUR = [14300, 24100, 31100, 18300];
  var T2_DUR = [18500, 19000, 8460];
  var T3_DUR = [13500, 48500, 9640];
  var T4_DUR = [12400, 41800];
  var T5_DUR = [25500];

  /* ------------------------------------------------------------------ */
  /* 小道具（文字サイズは 1280 で 軸11px・数値14px・見出し16px を下限に）  */
  /* ------------------------------------------------------------------ */
  function npsAs() { return fsAxis(); }
  function npsNote() { return fsNote(); }
  function npsVal() { return fsValue(); }
  function npsTitle() { return fsTitle(); }
  function npsLW() { return Math.max(1.3, 1.45 * fx()); }
  function npsCue(p, a, b) { return clamp((p - a) / ((b - a) || 1), 0, 1); }
  function npsRight() { return W - (W < 620 ? 54 : 58); }
  function npsFmt(v, n) { return v.toFixed(n == null ? 1 : n); }

  function npsDot(x, y, r, color, a) {
    if (a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, Math.max(1.2, r), 0, NPS_TAU);
    ctx.fill();
    ctx.restore();
  }

  /* 効果の立ち上がり（ms の区間を 0..1 に） */
  function npsRamp(ms, t0, t1) { return clamp((ms - t0) / ((t1 - t0) || 1), 0, 1); }

  /* 注記テキスト（既定は中央寄せ・注記サイズ） */
  function npsSmall(str, x, y, a, opt) {
    opt = opt || {};
    text(str, x, y, {
      size: opt.size || npsAs(),
      color: opt.color || C.light,
      alpha: a * (opt.alpha == null ? 1 : opt.alpha),
      align: opt.align || 'center',
      weight: opt.weight || 600,
      maxWidth: opt.maxWidth || W * 0.46
    });
  }

  /* 手描き風の破線 */
  function npsDash(x1, y1, x2, y2, color, a, opt) {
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

  /* 角丸の帯（ゲージ・棒グラフ用） */
  function npsRoundBar(x, y, w, h, r, fill, stroke, a) {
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

  /* 角丸のチップ（結論・橋渡しの帯） */
  function npsChip(cx, cy, w, h, label, opt) {
    opt = opt || {};
    var a = opt.alpha == null ? 1 : opt.alpha;
    if (a <= 0.01 || w < 8 || h < 8) return;
    ctx.save();
    ctx.globalAlpha = a;
    roundRectPath(cx - w / 2, cy - h / 2, w, h, Math.min(8, h * 0.28));
    ctx.fillStyle = opt.fill || '#FBF9F2';
    ctx.fill();
    ctx.strokeStyle = opt.stroke || 'rgba(34,34,34,.30)';
    ctx.lineWidth = Math.max(1, 1.2 * fx());
    ctx.stroke();
    ctx.restore();
    if (label) {
      text(label, cx, cy + 0.5, {
        size: opt.size || npsVal(),
        color: opt.color || C.ink,
        weight: opt.weight || 700,
        alpha: a,
        maxWidth: w - 8
      });
    }
  }

  /* 手描き風の矢印 */
  function npsArrow(x1, y1, x2, y2, color, a, w) {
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
  function npsBottle(cx, cy, w, h, fillRatio, label, a, accent) {
    if (a <= 0.01 || w < 6 || h < 12) return;
    var nw = w * 0.42, nh = h * 0.16;
    var bx = cx - w / 2, by = cy - h / 2 + nh;
    var bh = h - nh;
    var capY = cy - h / 2;
    ctx.save();
    ctx.globalAlpha = a;
    /* 液体（飲むほど減る） */
    if (fillRatio > 0.01) {
      var lh = Math.max(2, (bh - 4) * clamp(fillRatio, 0, 1));
      ctx.fillStyle = accent || 'rgba(43,91,132,.26)';
      roundRectPath(bx + 2, by + bh - 2 - lh, w - 4, lh, Math.min(5, w * 0.16));
      ctx.fill();
    }
    /* 本体の輪郭 */
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = Math.max(1.2, 1.5 * fx());
    roundRectPath(bx, by, w, bh, Math.min(7, w * 0.22));
    ctx.stroke();
    /* 首とキャップ */
    roundRectPath(cx - nw / 2, capY, nw, nh + 2, 2);
    ctx.fillStyle = '#FBF9F2';
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    if (label) {
      /* 瓶ラベルも軸サイズに統一し、横圧縮しないよう最大幅を広く確保する */
      text(label, cx, by + bh * 0.56, {
        size: npsAs(),
        color: C.ink, weight: 700, alpha: a, maxWidth: Math.max(w - 4, npsAs() * 3.6)
      });
    }
  }

  /* 見出し（狭幅では「≒」や「＝」の位置で2行に分ける） */
  function npsHeading(txt, alpha, yTop) {
    var str = String(txt);
    var s = npsTitle();
    var y = yTop == null ? H * 0.06 : yTop;
    if (alpha <= 0.01) return y;
    var lines = [str], i;
    if (W < 620 && str.length > 15) {
      var ix = str.indexOf('≒');
      if (ix < 0) ix = str.indexOf('＝');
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
  function npsTopStrip(lines, alpha, yTop) {
    /* 描画後の次行 Y を常に返す（npsHeading と同じ規約） */
    var y = yTop == null ? H * 0.075 : yTop;
    if (alpha <= 0.01) return y;
    for (var i = 0; i < lines.length; i++) {
      var str = String(lines[i]);
      var s = (i === 0 && str.length <= 36) ? npsVal() : npsNote();
      text(str, W / 2, y, {
        size: s, weight: i === 0 ? 700 : 600, alpha: alpha,
        color: i === 0 ? C.ink : C.light, maxWidth: W * 0.94
      });
      y += s * 1.65;
    }
    return y;
  }

  /* 下部キャプション */
  function npsCaption(lines, alpha, color) {
    if (alpha <= 0.01) return;
    var s = npsNote();
    var y = H * (W < 620 ? 0.925 : 0.918) - (lines.length - 1) * s * 1.45;
    for (var i = 0; i < lines.length; i++) {
      text(lines[i], W / 2, y + i * s * 1.45, {
        size: s, alpha: alpha, color: color || C.ink, maxWidth: W * 0.94
      });
    }
  }

  /* ================================================================== */
  /* 状態（nps 接頭辞だけを触る）                                         */
  /* ================================================================== */
  function nps1Reset() { S.nps1Step = 0; S.nps1P = 0; S.nps1Ms = 0; }
  function nps2Reset() { S.nps2Step = 0; S.nps2P = 0; }
  function nps3Reset() { S.nps3Step = 0; S.nps3P = 0; }
  function nps4Reset() { S.nps4Step = 0; S.nps4P = 0; }
  function nps5Reset() { S.nps5Step = 0; S.nps5P = 0; }

  function npsResetAll() {
    var i;
    for (i = 1; i <= 5; i++) { S['nps' + i + 'A'] = 0; S['nps' + i + 'AT'] = 0; }
    S.npsK = 0.12;
    S.npsX = 0.5;
    nps1Reset();
    nps2Reset();
    nps3Reset();
    nps4Reset();
    nps5Reset();
  }

  /* 厳密版（napier.js）のシーン別アルファを落とす（切替時の残像防止） */
  function npsKillStrict() {
    var i;
    for (i = 1; i <= 6; i++) { S['np' + i + 'A'] = 0; S['np' + i + 'AT'] = 0; }
  }

  function npsResetStep(st) {
    var n = st ? st.scene : 0, i;
    for (i = 1; i <= 5; i++) S['nps' + i + 'AT'] = (n === i) ? 1 : 0;
    nps1Reset();
    nps2Reset();
    nps3Reset();
    nps4Reset();
    nps5Reset();
    npsKillStrict();
  }

  function npsEnter(n) {
    var i;
    for (i = 1; i <= 5; i++) S['nps' + i + 'AT'] = (n === i) ? 1 : 0;
  }

  /* ================================================================== */
  /* Scene 1：パワードリンクでつかむ e の正体                              */
  /* ================================================================== */
  function nps1Enter(step) {
    npsEnter(1);
    nps1Reset();
    S.nps1Step = step;
    S.nps1P = 0;
    S.nps1Ms = 0;
  }
  function nps1Tick(step, ms, p) {
    S.nps1Step = step;
    S.nps1Ms = ms;
    /* 全ステップ実音声 p を優先する（ms は p が無いときだけのフォールバック） */
    if (p != null && isFinite(p)) S.nps1P = clamp(p, 0, 1);
    else S.nps1P = clamp(ms / (T1_DUR[step] || 10000), 0, 1);
  }

  /* Scene 1 用の見出し（狭幅では読点・「＝」など区切りの良い位置で2行にする） */
  function nps1Heading(title, a, yTop) {
    var str = String(title);
    var s = npsTitle();
    var y = yTop == null ? H * 0.055 : yTop;
    var lines = [str], i;
    if (W < 620 && str.length > 15) {
      var ix = str.indexOf('≒');
      if (ix < 0) ix = str.indexOf('＝');
      if (ix < 0) ix = str.indexOf('、');
      if (ix < 0) ix = str.indexOf('を');
      if (ix > 0 && ix < str.length - 1) {
        lines = [str.slice(0, ix + 1).trim(), str.slice(ix + 1).trim()];
      } else {
        var cut = Math.ceil(str.length / 2);
        lines = [str.slice(0, cut), str.slice(cut)];
      }
    }
    for (i = 0; i < lines.length; i++) {
      text(lines[i], W / 2, y + i * s * 1.45, {
        size: s, weight: 700, alpha: a, maxWidth: W * 0.94
      });
    }
    return y + s * 1.45 * lines.length;
  }

  /* 見出し・サブ行・描画領域をまとめて用意する（戻り値は常に有限値） */
  function nps1Layout(title, sub, a) {
    var narrow = W < 620;
    var as = npsAs();
    var hb = nps1Heading(title, a * 0.95, H * 0.055);
    if (!isFinite(hb)) hb = H * 0.075;
    var rs = Math.max(sliderReserve(), 0);
    var ySub = hb + as * 0.5;
    if (sub) {
      text(sub, W / 2, ySub, {
        size: as, color: C.indigo, weight: 600, alpha: a * 0.96, maxWidth: W * 0.94
      });
    }
    var y0 = ySub + as * (narrow ? 2.1 : 2.3);
    var y1 = H - Math.max(24, H * 0.06) - rs;
    if (y1 < y0 + 64) y1 = y0 + 64;
    return {
      x0: W * (narrow ? 0.07 : 0.09),
      x1: Math.min(W * 0.95, npsRight()),
      y0: y0, y1: y1, narrow: narrow
    };
  }

  /* Step 0：1本を一気に飲む（1 + 1 = 2.00倍） */
  function nps1DrinkDraw(a, p) {
    var as = npsAs(), num = npsVal();
    var L = nps1Layout('パワードリンクを1本一気飲みすると？',
      '条件：1本を24時間かけて効かせると力が +100%（1倍→2倍）', a);
    var narrow = L.narrow;
    var w = L.x1 - L.x0, h = L.y1 - L.y0;
    /* 実音声に合わせる：一気飲みは前半、力の成長と答えは「1＋1で2倍」の発話（p≈0.78）付近 */
    var pDrink = easeOutCubic(npsCue(p, 0.06, 0.30));
    var pGrow = easeOutCubic(npsCue(p, 0.50, 0.80));

    /* 左：パワードリンクの瓶（飲むほど液面が下がる） */
    var botW = clamp(w * (narrow ? 0.21 : 0.13), 34, 84);
    var botH = clamp(h * 0.62, 58, 150);
    var botX = L.x0 + w * (narrow ? 0.13 : 0.14);
    var botY = L.y0 + h * 0.46;
    npsBottle(botX, botY, botW, botH, 1 - pDrink * 0.85, '+100%', a, 'rgba(43,91,132,.30)');
    npsSmall('1本一気飲み', botX, botY + botH / 2 + as * 1.4, a, {
      color: C.ink, maxWidth: w * (narrow ? 0.34 : 0.26)
    });

    /* 右：2段の力ゲージ */
    var gx0 = L.x0 + w * (narrow ? 0.50 : 0.46);
    var gx1 = L.x1 - w * 0.02;
    var gw = gx1 - gx0;
    var barH = clamp(h * 0.15, 18, 40);
    var unitW = Math.min(gw * 0.42, 240);
    var yBefore = L.y0 + h * 0.26;
    var yAfter = L.y0 + h * 0.60;

    /* 中央：24時間後の矢印 */
    var ax1 = botX + botW * 0.62, ax2 = gx0 - as * 0.5;
    if (ax2 > ax1 + 12) {
      npsArrow(ax1, botY, ax2, botY, C.ink, a * 0.85);
      npsSmall('24時間後', (ax1 + ax2) / 2, botY - as * 1.3, a * 0.9, {
        color: C.light, maxWidth: Math.max(ax2 - ax1 + 30, 60)
      });
    }

    npsSmall('飲む前（元の力）', gx0, yBefore - as * 1.05, a, {
      align: 'left', color: C.light, maxWidth: gw
    });
    npsRoundBar(gx0, yBefore, unitW, barH, 6, 'rgba(34,34,34,.14)', C.ink, a);
    text('1.00倍', gx0 + unitW / 2, yBefore + barH / 2, {
      size: num, weight: 700, alpha: a, maxWidth: unitW - 6
    });

    npsSmall('24時間後（+100%アップ）', gx0, yAfter - as * 1.05, a, {
      align: 'left', color: C.indigo, maxWidth: gw
    });
    npsRoundBar(gx0, yAfter, unitW, barH, 6, 'rgba(34,34,34,.14)', C.ink, a);
    text('1.00', gx0 + unitW / 2, yAfter + barH / 2, {
      size: num, weight: 700, alpha: a, maxWidth: unitW - 4
    });
    if (pGrow > 0.02) {
      var addW = unitW * pGrow;
      npsRoundBar(gx0 + unitW, yAfter, addW, barH, 6, 'rgba(43,91,132,.26)', C.indigo, a);
      if (pGrow > 0.5) {
        text('+1.00', gx0 + unitW + addW / 2, yAfter + barH / 2, {
          size: num, color: C.indigo, weight: 700, alpha: a * pGrow, maxWidth: Math.max(addW - 4, 34)
        });
      }
    }

    /* 結論チップ */
    var ansA = npsCue(p, 0.74, 0.88);
    if (ansA > 0.01) {
      npsChip(gx0 + gw * 0.45, L.y1 - as * 0.9, Math.min(gw, w * (narrow ? 0.54 : 0.44)),
        Math.max(26, num * 1.9), '1 + 1 = 2.00倍', {
          alpha: a * ansA, color: C.indigo, stroke: C.indigo, size: num
        });
    }
  }

  /* Step 1：半分ずつ2回に分ける（1.5 × 1.5 = 2.25倍） */
  function nps1HalfDraw(a, p) {
    var as = npsAs(), num = npsVal();
    var L = nps1Layout('半分ずつ12時間おきに2回に分けると、2.25倍に増える！',
      '条件：1本を半分ずつ、12時間おきに2回に分けて飲む（+50% × 2回）', a);
    var narrow = L.narrow;
    var w = L.x1 - L.x0, h = L.y1 - L.y0;
    /* 実音声に合わせる：問い（S1）中は値を見せず、1.5倍（p≈0.36）→2.25倍・ボーナス（p≈0.65）の順に出す */
    var p1 = easeOutCubic(npsCue(p, 0.30, 0.46));
    var p2 = easeOutCubic(npsCue(p, 0.55, 0.72));
    var pBonus = easeOutCubic(npsCue(p, 0.64, 0.82));

    /* 左：1/2 ボトル×2（狭幅は小さめにして間隔を確保する） */
    var botW = clamp(w * (narrow ? 0.09 : 0.10), 24, 58);
    var botH = narrow ? clamp(h * 0.27, 26, 46) : clamp(h * 0.34, 40, 82);
    var bx = L.x0 + w * (narrow ? 0.11 : 0.10);
    var by1 = L.y0 + h * (narrow ? 0.19 : 0.26);
    var by2 = L.y0 + h * (narrow ? 0.67 : 0.70);
    npsBottle(bx, by1, botW, botH, 0.5, '1/2', a, 'rgba(43,91,132,.30)');
    npsSmall('12時間後 +50%', bx, by1 + botH / 2 + as * 1.15, a, {
      color: C.indigo, maxWidth: w * (narrow ? 0.30 : 0.20)
    });
    npsBottle(bx, by2, botW, botH, 0.5, '1/2', a * (0.35 + 0.65 * p2), 'rgba(217,78,65,.28)');
    npsSmall('24時間後 +50%', bx, by2 + botH / 2 + as * 1.15, a * (0.35 + 0.65 * p2), {
      color: C.verm, maxWidth: w * (narrow ? 0.30 : 0.20)
    });

    /* 右：3段の力ゲージ（2.25 まで伸びるスケール） */
    var gx0 = L.x0 + w * (narrow ? 0.32 : 0.26);
    var gx1 = L.x1 - w * 0.02;
    var gw = gx1 - gx0;
    var scale = (gw * (narrow ? 0.74 : 0.72)) / 2.25;
    var barH = clamp(h * 0.13, 15, 32);
    var ys = [L.y0 + h * 0.15, L.y0 + h * 0.44, L.y0 + h * 0.73];

    /* 段1：最初 1.00 */
    npsSmall('最初', gx0, ys[0] - as * 0.85, a, { align: 'left', maxWidth: gw });
    npsRoundBar(gx0, ys[0], 1.0 * scale, barH, 5, 'rgba(34,34,34,.14)', C.ink, a);
    text('1.00', gx0 + 0.5 * scale, ys[0] + barH / 2, {
      size: as, weight: 700, alpha: a, maxWidth: scale * 0.9
    });

    /* 段2：12時間後 1.00 + 0.50 = 1.50 */
    npsSmall('12時間後：1.0 × 1.5 = 1.50倍', gx0, ys[1] - as * 0.85, a * p1, {
      align: 'left', color: C.indigo, maxWidth: gw
    });
    npsRoundBar(gx0, ys[1], 1.0 * scale, barH, 5, 'rgba(34,34,34,.14)', C.ink, a);
    if (p1 > 0.02) {
      npsRoundBar(gx0 + 1.0 * scale, ys[1], 0.5 * scale * p1, barH, 5, 'rgba(43,91,132,.26)', C.indigo, a);
      if (p1 > 0.5) {
        text('+0.50', gx0 + 1.25 * scale, ys[1] + barH / 2, {
          size: as, color: C.indigo, weight: 700, alpha: a * p1, maxWidth: Math.max(0.48 * scale, 34)
        });
      }
    }
    text('1.00', gx0 + 0.5 * scale, ys[1] + barH / 2, {
      size: as, weight: 700, alpha: a, maxWidth: scale * 0.9
    });

    /* 段3：24時間後 1.00 + 0.50 + 0.50 + 0.25（朱ボーナス）= 2.25 */
    npsSmall('24時間後：1.5 × 1.5 = 2.25倍', gx0, ys[2] - as * 0.85, a * pBonus, {
      align: 'left', color: C.verm, maxWidth: gw
    });
    npsRoundBar(gx0, ys[2], 1.0 * scale, barH, 5, 'rgba(34,34,34,.14)', C.ink, a);
    npsRoundBar(gx0 + 1.0 * scale, ys[2], 0.5 * scale * p2, barH, 5,
      'rgba(43,91,132,.24)', C.indigo, a);
    if (p2 > 0.02) {
      npsRoundBar(gx0 + 1.5 * scale, ys[2], 0.5 * scale * p2, barH, 5, 'rgba(43,91,132,.36)', C.indigo, a);
      if (p2 > 0.5) {
        /* 狭幅は枠が狭いので朱ボーナス欄とぶつからない位置（2本の中央）に寄せる */
        text('+0.50', gx0 + (narrow ? 1.5 : 1.75) * scale, ys[2] + barH / 2, {
          size: as, color: C.indigo, weight: 700, alpha: a * p2, maxWidth: Math.max(0.48 * scale, 34)
        });
      }
    }
    if (pBonus > 0.02) {
      var bxBonus = gx0 + 2.0 * scale;
      var bwBonus = 0.25 * scale * pBonus;
      npsRoundBar(bxBonus, ys[2], bwBonus, barH, 5, 'rgba(217,78,65,.34)', C.verm, a);
      /* ボーナス欄の値も軸サイズに統一する（欄幅に収まるよう最大幅を確保済み） */
      text('+0.25', bxBonus + bwBonus / 2, ys[2] + barH / 2, {
        size: as,
        color: C.verm, weight: 700, alpha: a * pBonus,
        maxWidth: Math.max(narrow ? 18 : 22, bwBonus + 14)
      });
      /* 増えた 0.5 にも +50% が乗る注記 */
      npsSmall('増えた0.5にも+50%!', Math.min(bxBonus + bwBonus * 0.5, gx1 - gw * 0.18),
        ys[2] + barH + as * 1.15, a * pBonus, {
          color: C.verm, weight: 700, maxWidth: gw * 0.6
        });
    }
    /* 右端（狭幅は右寄せ）に合計 2.25 倍を表示 */
    if (pBonus > 0.4) {
      if (narrow) {
        text('2.25倍', gx1 - as * 0.2, ys[2] + barH / 2, {
          size: num, color: C.verm, weight: 700, align: 'right', alpha: a * pBonus, maxWidth: gw * 0.4
        });
      } else {
        text('2.25倍', Math.min(gx0 + 2.25 * scale + as * 0.5, gx1 - 2), ys[2] + barH / 2, {
          size: num, color: C.verm, weight: 700, align: 'left', alpha: a * pBonus, maxWidth: gw * 0.22
        });
      }
    }
  }

  /* Step 2：細かく分けるほど、天井 e に近づく */
  function nps1SplitDraw(a, p) {
    var as = npsAs(), num = npsVal();
    var L = nps1Layout('細かく分けて飲んでも、天井 2.718… に落ち着く',
      '1本を24時間で細かく分けて飲むほど、力は 2.718… の天井に近づく', a);
    var narrow = L.narrow;
    var ns = [1, 2, 3, 10, 100, 1000];
    var fullW = L.x1 - L.x0;
    var x0 = L.x0 + fullW * 0.06;
    var x1 = L.x1 - fullW * 0.03;
    var yTop = L.y0 + (L.y1 - L.y0) * 0.04;
    var yBot = L.y1 - as * 2.2;
    var vMin = 1.9, vMax = 2.9;
    var i;
    function yOf(v) { return yBot - (v - vMin) / (vMax - vMin) * (yBot - yTop); }

    npsAxes(x0, yTop, x1, yBot, a, 851);
    var ticks = [2.0, 2.25, 2.5, 2.75];
    for (i = 0; i < ticks.length; i++) {
      text(npsFmt(ticks[i], 2), x0 - as * 0.5, yOf(ticks[i]), {
        size: as, align: 'right', color: C.light, alpha: a * 0.9, maxWidth: x0 - as
      });
    }

    /* 天井 e の破線（ラベルは左の空きスペースへ置き、右端の棒の数値と重ねない）。
       実音声に合わせ、値の列挙（S2）の後半・2.718倍天井の発話（p≈0.80）付近で出す */
    var pCeil = easeOutCubic(npsCue(p, 0.76, 0.88));
    var ye = yOf(NPS_E);
    if (pCeil > 0.01) {
      npsDash(x0, ye, lerp(x0, x1, pCeil), ye, C.verm, a * 0.92, {
        width: Math.max(1.4, 1.7 * fx()), dash: [7, 5]
      });
      text('天井 e ≒ 2.71828…', x0 + as * 0.4, ye - as * 1.15, {
        size: num, color: C.verm, weight: 700, align: 'left', alpha: a * pCeil,
        maxWidth: (x1 - x0) * 0.55
      });
    }

    /* 6本の棒グラフ（n=1,2,3,10,100,1000）。
       問い（S1 p≈0.009〜0.470）中は軸の導入表示にとどめ、S2 の値の列挙（p≈0.470〜0.885）に
       合わせて棒を順次出す（最後の2本は天井付近で出現） */
    var barStarts = [0.48, 0.55, 0.62, 0.69, 0.75, 0.80];
    var slot = (x1 - x0) / ns.length;
    var bw = slot * 0.56;
    for (i = 0; i < ns.length; i++) {
      var val = Math.pow(1 + 1 / ns[i], ns[i]);
      var pBar = easeOutCubic(npsCue(p, barStarts[i], barStarts[i] + 0.08));
      if (pBar <= 0.01) continue;
      var bx = x0 + slot * (i + 0.5) - bw / 2;
      var bh = (val - vMin) / (vMax - vMin) * (yBot - yTop) * pBar;
      var isLast = i >= 4;
      npsRoundBar(bx, yBot - bh, bw, bh, 4,
        isLast ? 'rgba(217,78,65,.28)' : 'rgba(43,91,132,.26)',
        isLast ? C.verm : C.indigo, a);
      text('n=' + ns[i], bx + bw / 2, yBot + as * 1.25, {
        size: as, color: C.light, alpha: a, maxWidth: slot * 0.96
      });
      var lbl = ns[i] >= 100 ? val.toFixed(3) : val.toFixed(2);
      text(lbl, bx + bw / 2, yBot - bh - as * 0.85, {
        size: Math.min(num, Math.max(as, slot * 0.20)),
        color: isLast ? C.verm : C.indigo, weight: 700, alpha: a * pBar, maxWidth: slot * 0.96
      });
    }
    /* 細幅では横軸の意味をひとこと添える */
    if (narrow) {
      npsSmall('分け方 n 回（n が大きいほど天井 e へ）', (x0 + x1) / 2, yBot + as * 2.9, a * 0.85, {
        color: C.light, maxWidth: x1 - x0
      });
    }
  }

  function npsAxes(x0, yTop, x1, yBot, a, seed) {
    var f = fx();
    inkPts([[x0, yBot], [x1, yBot]], {
      color: C.ink, width: Math.max(1.2, 1.5 * f), jitter: 0.22, seed: seed, alpha: a * 0.85
    });
    inkPts([[x0, yBot], [x0, yTop]], {
      color: C.ink, width: Math.max(1.2, 1.5 * f), jitter: 0.22, seed: seed + 1, alpha: a * 0.85
    });
  }

  /* 小さな線画（まとめカード・橋渡し用） */
  function npsCardGlyph(kind, x, y, s, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = Math.max(1.1, 1.3 * fx());
    ctx.lineCap = 'round';
    var i, t, px, py;
    if (kind === 0) {
      /* 休まず増える：右上がりの曲線＋軸 */
      ctx.beginPath();
      ctx.moveTo(x - s * 0.74, y + s * 0.52);
      ctx.lineTo(x + s * 0.72, y + s * 0.52);
      ctx.moveTo(x - s * 0.74, y + s * 0.52);
      ctx.lineTo(x - s * 0.74, y - s * 0.56);
      ctx.stroke();
      ctx.beginPath();
      for (i = 0; i <= 18; i++) {
        t = i / 18;
        px = x - s * 0.68 + t * s * 1.34;
        py = y + s * 0.46 - (Math.exp(2.1 * t) - 1) / (Math.exp(2.1) - 1) * s * 0.92;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
    } else if (kind === 1) {
      /* 休まず冷める：右下がりの曲線 */
      ctx.beginPath();
      ctx.moveTo(x - s * 0.74, y + s * 0.52);
      ctx.lineTo(x + s * 0.72, y + s * 0.52);
      ctx.stroke();
      ctx.beginPath();
      for (i = 0; i <= 18; i++) {
        t = i / 18;
        px = x - s * 0.68 + t * s * 1.3;
        py = y - s * 0.36 + (1 - Math.exp(-2.6 * t)) * s * 0.80;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
    } else if (kind === 2) {
      /* 釣鐘型 */
      ctx.beginPath();
      ctx.moveTo(x - s * 0.74, y + s * 0.46);
      for (i = 1; i <= 18; i++) {
        t = i / 18;
        ctx.lineTo(x - s * 0.74 + t * s * 1.48,
          y + s * 0.46 - Math.exp(-Math.pow((t - 0.5) * 3.4, 2)) * s * 0.92);
      }
      ctx.stroke();
    } else if (kind === 3) {
      /* 高さと傾きが一致：曲線＋接線 */
      ctx.beginPath();
      for (i = 0; i <= 18; i++) {
        t = i / 18;
        px = x - s * 0.7 + t * s * 1.4;
        py = y + s * 0.42 - Math.exp(t * 1.7) / Math.exp(1.7) * s * 0.86;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - s * 0.2, y + s * 0.06);
      ctx.lineTo(x + s * 0.44, y - s * 0.5);
      ctx.stroke();
    } else {
      /* AI の判断：棒グラフ */
      ctx.beginPath();
      ctx.rect(x - s * 0.62, y - s * 0.40, s * 0.30, s * 0.84);
      ctx.rect(x + s * 0.04, y - s * 0.06, s * 0.30, s * 0.50);
      ctx.moveTo(x - s * 0.70, y + s * 0.44);
      ctx.lineTo(x + s * 0.70, y + s * 0.44);
      ctx.stroke();
    }
    ctx.restore();
  }

  function npsCard(x, y, w, h, title, sub, kind, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = 'rgba(34,34,34,0.26)';
    ctx.lineWidth = Math.max(1, 1.1 * fx());
    roundRectPath(x, y, w, h, Math.min(10, w * 0.05));
    ctx.stroke();
    ctx.restore();
    var gs = Math.min(w, h) * 0.20;
    npsCardGlyph(kind, x + w * 0.16, y + h * 0.42, gs, alpha);
    var tsz = Math.max(14, Math.min(npsTitle(), w * 0.13));
    text(title, x + w * 0.30, y + h * 0.36, {
      size: tsz, weight: 700, align: 'left', alpha: alpha, maxWidth: w * 0.66
    });
    text(sub, x + w * 0.30, y + h * 0.68, {
      size: npsNote(), align: 'left', alpha: alpha * 0.9, color: C.light, maxWidth: w * 0.66
    });
  }

  /* Step 3：点滴ドリンクから自然界のルールへ橋渡し */
  function nps1BridgeDraw(a, p) {
    var narrow = W < 620;
    var as = npsAs(), num = npsVal();
    var hb = npsHeading('点滴ドリンク ＝ 休まず変わり続ける自然界のルール',
      a * 0.95, H * (narrow ? 0.045 : 0.055));
    if (!isFinite(hb)) hb = H * 0.06;
    var titles = ['倍々で増える', '休まず冷める', '確率で選ぶ'];
    var subs = ['細菌・複利', 'コーヒー・薬', 'AIの判断'];
    var i;

    /* 上部：橋渡しチップ（狭幅は1行のコンパクト表示） */
    var chipA = a * npsCue(p, 0.04, 0.26);
    var chipW = Math.min(W * (narrow ? 0.90 : 0.88), 640);
    var chipH = narrow ? clamp(H * 0.12, 20, 28) : Math.max(34, num * 2.1);
    var chipCY = hb + as * (narrow ? 0.6 : 1.5) + chipH / 2;
    if (chipA > 0.01) {
      npsChip(W / 2, chipCY, chipW, chipH, '', {
        alpha: chipA, stroke: C.indigo, fill: 'rgba(43,91,132,.10)'
      });
      npsSmall(narrow ? '点滴のように、増えた分にも効果が乗る'
        : '点滴のように、増えた分にも一瞬ごとに効果が乗る', W / 2, chipCY, chipA, {
          color: C.ink, weight: 700, size: narrow ? as : num,
          maxWidth: chipW - (narrow ? 12 : 20)
        });
    }

    /* チップから下向きの小矢印 */
    var arrowA = a * npsCue(p, 0.14, 0.32);
    var arY0 = chipCY + chipH / 2 + as * 0.3;
    var arY1 = arY0 + (narrow ? H * 0.06 : as * 1.6);
    npsArrow(W / 2, arY0, W / 2, arY1, C.ink, arrowA * 0.8);

    var cardA = function (k) { return a * npsCue(p, 0.24 + k * 0.14, 0.46 + k * 0.14); };
    if (narrow) {
      /* 狭幅はキャンバスが横長なので 3 枚横並び（カード内は縦配置） */
      var nGapX = W * 0.02;
      var nCardW = (W * 0.92 - nGapX * 2) / 3;
      var nCardH = H * 0.30;
      var nCy = arY1 + as * 0.5;
      var nCx0 = W * 0.5 - (nCardW * 3 + nGapX * 2) / 2;
      for (i = 0; i < 3; i++) {
        var nCx = nCx0 + i * (nCardW + nGapX);
        var nA = cardA(i);
        if (nA <= 0.01) continue;
        ctx.save();
        ctx.globalAlpha = nA;
        ctx.strokeStyle = 'rgba(34,34,34,0.26)';
        ctx.lineWidth = Math.max(1, 1.1 * fx());
        roundRectPath(nCx, nCy, nCardW, nCardH, Math.min(8, nCardW * 0.10));
        ctx.stroke();
        ctx.restore();
        /* 上：小さな線画アイコン（中央揃え） */
        npsCardGlyph(i, nCx + nCardW / 2, nCy + nCardH * 0.30,
          Math.min(nCardW, nCardH) * 0.18, nA);
        /* 中：タイトル（軸サイズに統一） */
        text(titles[i], nCx + nCardW / 2, nCy + nCardH * 0.62, {
          size: as, weight: 700, alpha: nA, maxWidth: nCardW - 8
        });
        /* 下：サブ（軸サイズに統一） */
        text(subs[i], nCx + nCardW / 2, nCy + nCardH * 0.84, {
          size: as, alpha: nA * 0.9, color: C.light, maxWidth: nCardW - 8
        });
      }
    } else {
      var gapX = W * 0.018;
      var cw = (W * 0.86 - gapX * 2) / 3;
      var ch = H * 0.34;
      var capY = H * 0.918;
      var cy = (arY1 + H * 0.02 + capY - as * 2.2 - ch) / 2;
      for (i = 0; i < 3; i++) {
        npsCard(W * 0.07 + i * (cw + gapX), cy, cw, ch, titles[i], subs[i], i, cardA(i));
      }
    }

    /* 下部キャプション（狭幅は1行にまとめてカード下端と分離する） */
    npsCaption(narrow ? ['e は「休みない変化のものさし」']
      : ['e は「休みない変化を測る、自然界のものさし」'], a * 0.9);
  }

  function nps1Draw(a) {
    if (a <= 0.01) return;
    var step = S.nps1Step | 0;
    /* 全ステップ実音声 p で描く（S.nps1P は nps1Tick で p 優先に変換済み） */
    var p = S.nps1P || 0;
    if (step === 0) nps1DrinkDraw(a, p);
    else if (step === 1) nps1HalfDraw(a, p);
    else if (step === 2) nps1SplitDraw(a, p);
    else nps1BridgeDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 2：休まず増える・休まず冷めるカーブ                            */
  /* ================================================================== */
  function nps2Enter(step) {
    npsEnter(2);
    nps2Reset();
    S.nps2Step = step;
    S.nps2P = 0;
  }
  function nps2Tick(step, ms, p) {
    S.nps2Step = step;
    /* 音声長に同期する（p が無いときだけ設計尺 ms/dur へ戻す） */
    S.nps2P = (p != null && isFinite(p)) ? clamp(p, 0, 1) : clamp(ms / (T2_DUR[step] || 9500), 0, 1);
  }

  function nps2GrowDraw(a, p) {
    var narrow = W < 620;
    var as = npsAs(), ns = npsVal(), f = fx();
    var hb = npsHeading('いま多いほど、速く増える', a * 0.95, H * 0.055);
    var x0 = W * (narrow ? 0.18 : 0.20);
    var x1 = Math.min(W * 0.90, npsRight());
    var yTop = Math.max(hb + H * 0.06, H * (narrow ? 0.30 : 0.28));
    var yBot = H * (narrow ? 0.80 : 0.82);
    var i;
    function yOf(v) { return yBot - v * (yBot - yTop); }

    npsAxes(x0, yTop, x1, yBot, a, 861);
    var grow = easeInOutCubic(npsCue(p, 0.04, 0.9));

    /* 1匹→2匹→4匹→8匹の2倍比に合わせる（u=0,1/3,2/3,1 で高さ 1/8,2/8,4/8,8/8） */
    function growY(u) { return Math.pow(2, 3 * u) / 8; }

    /* 均等な時間ごとの点（後半ほど増分が大きい） */
    var pts = [], u, yv;
    for (i = 0; i <= 48; i++) {
      u = (i / 48) * grow;
      yv = growY(u);
      pts.push([lerp(x0, x1, u), yOf(yv)]);
    }
    if (pts.length >= 2) {
      inkPts(pts, { color: C.verm, width: Math.max(1.9, 2.3 * f), jitter: 0.22, seed: 862, alpha: a });
    }

    /* 細菌の数 1 → 2 → 4 → 8 の4点に、垂直破線＋赤ドット＋ラベルを1回だけ描く */
    var counts = ['1 匹', '2 匹', '4 匹', '8 匹'];
    for (i = 0; i < 4; i++) {
      var ub = i / 3;
      if (ub > grow + 0.004) break;
      var xb = lerp(x0, x1, ub);
      var yb = yOf(growY(ub));
      inkPts([[xb, yBot], [xb, yb]], {
        color: C.light, width: 1, jitter: 0.1, seed: 863 + i, alpha: a * 0.55, dash: [3, 4]
      });
      npsDot(xb, yb, Math.max(2.4, 3.0 * f), C.verm, a);
      text(counts[i], xb + (i === 3 ? -as * 0.3 : as * 0.5), yb - as * 1.4, {
        size: as, align: i === 3 ? 'right' : 'left', color: C.verm, weight: 700,
        alpha: a * 0.95, maxWidth: W * 0.18
      });
    }

    text('時間', x1, yBot + as * 1.4, { size: as, align: 'right', color: C.light, alpha: a, maxWidth: W * 0.2 });
    text('量', x0 - as * 0.55, yTop + as * 0.2, { size: as, align: 'right', color: C.light, alpha: a, maxWidth: W * 0.15 });
    text('同じ時間でも、増える量はどんどん大きくなる', W / 2, H * 0.86, {
      size: Math.max(16, 13.5 * fx()), weight: 700, alpha: a * npsCue(p, 0.45, 0.85), maxWidth: W * 0.94
    });
    if (hb < 0) return;
    npsCaption(narrow ? ['細菌の増殖・連続複利', 'すべてこのカーブ'] : ['細菌の増殖も連続複利も、すべてこのカーブで表せる'], a * 0.9);
  }

  function npsCoolTemp(k, t) { return 20 + 70 * Math.exp(-k * t); }

  function nps2CoolChart(a, p, kSet, isPlay) {
    var narrow = W < 620;
    var as = npsAs(), ns = npsVal(), f = fx();
    var rs = Math.max(sliderReserve(), 0);
    var x0 = W * (narrow ? 0.18 : 0.19);
    var x1 = Math.min(W * 0.90, npsRight());
    var yTop = H * (narrow ? 0.28 : 0.25);
    var yBot = H * (narrow ? 0.80 : 0.81);
    if (rs > 0) yBot = Math.min(yBot, H - rs - H * 0.04);
    var i, j;
    function yOf(v) { return yBot - (v - 15) / (95 - 15) * (yBot - yTop); }

    npsAxes(x0, yTop, x1, yBot, a, 871);
    var ticks = [20, 40, 60, 80];
    for (i = 0; i < ticks.length; i++) {
      text(ticks[i] + '℃', x0 - as * 0.5, yOf(ticks[i]), {
        size: as, align: 'right', color: C.light, alpha: a * 0.95, maxWidth: x0 - as
      });
    }
    var xs = [0, 5, 10, 15, 20];
    for (i = 0; i < xs.length; i++) {
      text(String(xs[i]), lerp(x0, x1, xs[i] / 20), yBot + as * 1.3, {
        size: as, color: C.light, alpha: a * 0.9, maxWidth: W * 0.12
      });
    }
    text('分', x1 + as * 0.7, yBot + as * 1.3, { size: as, align: 'left', color: C.light, alpha: a * 0.9, maxWidth: W * 0.1 });

    /* 室温の破線 */
    inkPts([[x0, yOf(20)], [x1, yOf(20)]], {
      color: C.light, width: 1.1, jitter: 0.15, seed: 872, alpha: a * 0.7, dash: [4, 5]
    });
    text('室温 20℃', x0 + as * 0.4, yOf(20) - as * 0.75, {
      size: as, align: 'left', color: C.light, alpha: a, maxWidth: W * 0.3
    });

    var curves = [];
    if (isPlay) {
      curves = [
        { k: 0.06, col: C.indigo, dash: [5, 4], label: '魔法瓶' },
        { k: 0.34, col: C.light, dash: [5, 4], label: '紙コップ' },
        { k: kSet, col: C.verm, dash: null, label: 'いまの設定' }
      ];
    } else {
      curves = [{ k: kSet, col: C.verm, dash: null, label: '' }];
    }

    for (j = 0; j < curves.length; j++) {
      var cu = curves[j];
      var lim = isPlay ? 1 : easeInOutCubic(npsCue(p, 0.05, 0.9));
      var pts = [], t, tt;
      for (i = 0; i <= 60; i++) {
        /* 横軸は 0〜20 分。20 を掛けて全幅（0→20 分）まで描く */
        t = (i / 60) * 20 * lim;
        tt = lerp(x0, x1, t / 20);
        pts.push([tt, yOf(npsCoolTemp(cu.k, t))]);
      }
      if (pts.length >= 2) {
        inkPts(pts, {
          color: cu.col, width: Math.max(1.7, (j === curves.length - 1 ? 2.3 : 1.7) * f),
          jitter: 0.2, seed: 880 + j, alpha: a * (j === curves.length - 1 ? 1 : 0.8), dash: cu.dash
        });
      }
      if (cu.label) {
        var lt, lalign, ldy;
        if (j === 0) {
          /* 魔法瓶: 減衰が緩やかなので上側余白に置く（T(12)≒54.1℃） */
          lt = 12; lalign = 'center'; ldy = -as * 1.1;
        } else if (j === 1) {
          if (!narrow) {
            /* 紙コップ（広い画面）: 曲線の左下・完全な余白側へ右寄せで配置（T(5)≒32.4℃） */
            lt = 5.0; lalign = 'right'; ldy = as * 1.0;
          } else {
            /* 紙コップ（狭い画面）: 急降下の下側空きスペースへ（T(4.5)≒35.2℃） */
            lt = 4.5; lalign = 'left'; ldy = as * 1.35;
          }
        } else {
          /* いまの設定: 右端・上側 */
          lt = 20; lalign = 'right'; ldy = -as * 1.1;
        }
        var lx = lerp(x0, x1, lt / 20);
        var ly = yOf(npsCoolTemp(cu.k, lt));
        text(cu.label, lx, ly + ldy, {
          size: as, align: lalign, color: cu.col, weight: 700,
          alpha: a, maxWidth: W * 0.3
        });
      }
    }

    /* スタート 90℃ */
    npsDot(x0, yOf(90), Math.max(2.6, 3.2 * f), C.verm, a);
    text('90℃', x0 + as * 0.5, yOf(90) - as * 1.0, {
      size: ns, align: 'left', color: C.verm, weight: 700, alpha: a, maxWidth: W * 0.2
    });

    if (!isPlay) {
      var t10 = npsCoolTemp(kSet, 10);
      var xm = lerp(x0, x1, 0.5);
      npsDot(xm, yOf(t10), Math.max(2.4, 3.0 * f), C.ink, a * npsCue(p, 0.35, 0.6));
      text('10分後 ' + npsFmt(t10, 1) + '℃', xm, yOf(t10) + as * 1.4, {
        size: ns, color: C.ink, weight: 700, alpha: a * npsCue(p, 0.35, 0.6), maxWidth: W * 0.4
      });
      /* 結論句（S2 p≈0.352〜）に合わせて出す（常駐表示にしない） */
      npsCaption(narrow ? ['目標との差が大きいほど', '速く近づく'] : ['目標との差が大きいほど、速く近づいていく'], a * npsCue(p, 0.35, 0.60) * 0.92);
    } else {
      var now = npsCoolTemp(kSet, 10);
      /* 10 分後の位置を薄い縦破線と朱ドットで示す */
      var xmp = lerp(x0, x1, 0.5);
      var ymp = yOf(now);
      inkPts([[xmp, yBot], [xmp, ymp]], {
        color: C.light, width: 1.0, jitter: 0.15, seed: 890, alpha: a * 0.5, dash: [3, 5]
      });
      npsDot(xmp, ymp, Math.max(2.6, 3.2 * f), C.verm, a);
      npsTopStrip([
        '冷める速さ k = ' + kSet.toFixed(2) + ' ／ 10分後 ' + npsFmt(now, 1) + '℃',
        'k が大きいほど、早く室温へ近づく'
      ], a, H * 0.065);
    }
  }

  function nps2CoolDraw(a, p) {
    var hb = npsHeading('目標との差が大きいほど、速く近づく', a * 0.95, H * 0.055);
    nps2CoolChart(a, p, 0.12, false);
    if (hb < 0) return;
  }

  function nps2PlayDraw(a, p) {
    var k = clamp(typeof S.npsK === 'number' ? S.npsK : 0.12, 0.05, 0.40);
    nps2CoolChart(a, p, k, true);
  }

  function nps2Draw(a) {
    if (a <= 0.01) return;
    var step = S.nps2Step | 0;
    var p = S.nps2P || 0;
    if (step === 0) nps2GrowDraw(a, p);
    else if (step === 1) nps2CoolDraw(a, p);
    else nps2PlayDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 3：なぜ 2 や 10 でなく 2.718 なの？                            */
  /* ================================================================== */
  function nps3Enter(step) {
    npsEnter(3);
    nps3Reset();
    S.nps3Step = step;
    S.nps3P = 0;
  }
  function nps3Tick(step, ms, p) {
    S.nps3Step = step;
    /* 音声長に同期する（p が無いときだけ設計尺 ms/dur へ戻す） */
    S.nps3P = (p != null && isFinite(p)) ? clamp(p, 0, 1) : clamp(ms / (T3_DUR[step] || 9500), 0, 1);
  }

  /* Step 3-1：素朴な疑問（2・10 の横で、2.71828… にスポットライト） */
  function nps3WhyDraw(a, p) {
    var narrow = W < 620;
    var as = npsAs(), ns = npsVal(), f = fx();
    var hb = npsHeading('なぜ 2 や 10 でなく 2.718 なの？', a * 0.95, H * 0.055);
    var big = Math.max(narrow ? 26 : 34, (narrow ? 34 : 46) * f);
    var mid = Math.max(narrow ? 24 : 30, 40 * f);
    var spot = easeInOutCubic(npsCue(p, 0.30, 0.72));
    var plainA = a * npsCue(p, 0.05, 0.28);

    /* 左：分かりやすい 2 と 10 */
    var ly = narrow ? H * 0.30 : H * 0.44;
    var lx2 = narrow ? W * 0.22 : W * 0.17;
    var lx10 = narrow ? W * 0.44 : W * 0.30;
    text('2', lx2, ly, {
      size: mid, color: C.light, weight: 700, alpha: plainA, maxWidth: W * 0.16
    });
    text('10', lx10, ly, {
      size: mid, color: C.light, weight: 700, alpha: plainA, maxWidth: W * 0.18
    });
    text(narrow ? '分かりやすい底' : '分かりやすい 2 と 10', (lx2 + lx10) * 0.5,
      ly + as * 2.2, {
        size: as, color: C.light, weight: 600, alpha: plainA * 0.95, maxWidth: W * 0.5
      });

    /* 右：e にスポットライト */
    var R = narrow ? Math.min(W * 0.30, H * 0.135) : Math.min(W * 0.15, H * 0.235);
    var cx = narrow ? W * 0.5 : W * 0.69;
    var cy = narrow ? H * 0.60 : H * 0.47;
    if (spot > 0.01) {
      ctx.save();
      ctx.globalAlpha = a * spot * 0.10;
      ctx.fillStyle = C.verm;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, NPS_TAU);
      ctx.fill();
      ctx.restore();
      for (var k = 1; k <= 3; k++) {
        ctx.save();
        ctx.globalAlpha = a * spot * Math.max(0.02, 0.18 - k * 0.045);
        ctx.strokeStyle = C.verm;
        ctx.lineWidth = Math.max(1, 1.15 * f);
        ctx.beginPath();
        ctx.arc(cx, cy, R * (0.60 + k * 0.14), 0, NPS_TAU);
        ctx.stroke();
        ctx.restore();
      }
      for (var r = 0; r < 6; r++) {
        var ang = -Math.PI * 0.95 + r * (Math.PI * 0.9 / 5);
        inkPts([[cx + Math.cos(ang) * R * 0.74, cy + Math.sin(ang) * R * 0.74],
          [cx + Math.cos(ang) * R * 1.24, cy + Math.sin(ang) * R * 1.24]], {
          color: C.verm, width: Math.max(1, 1.2 * f), jitter: 0.18, seed: 905 + r,
          alpha: a * spot * 0.5
        });
      }
    }
    text('2.71828…', cx, cy, {
      size: big, color: C.verm, weight: 700, alpha: a * spot, maxWidth: R * 1.9
    });
    text('＝ e', cx, cy + big * 0.86, {
      size: ns, color: C.verm, weight: 700, alpha: a * spot * 0.95, maxWidth: R * 1.4
    });
    text('？', cx + R * 0.94, cy - R * 0.86, {
      size: Math.max(narrow ? 28 : 34, 44 * f), color: C.ink, weight: 700,
      alpha: a * npsCue(p, 0.55, 0.85), maxWidth: R * 0.8
    });

    if (hb < 0) return;
    npsCaption(narrow ? ['科学や工学の式が、わざわざ中途半端な e を', '基準にするのはなぜ？']
      : ['科学や工学の式が、わざわざ中途半端な 2.718 を基準にするのはなぜ？'], a * 0.9);
  }

  /* 3 本比較用の小さな k^x グラフ（x = 1 の高さと接線） */
  function npsMiniCurve(x, y, w, h, b, col, alpha, reveal, seed) {
    if (alpha <= 0.01 || w < 12 || h < 12) return;
    var f = fx();
    var xMin = -1.3, xMax = 1.9, yMax = 6.4;
    function xOf(xv) { return x + (xv - xMin) / (xMax - xMin) * w; }
    function yOf(yv) { return y + h - clamp(yv / yMax, 0, 1) * h; }
    inkPts([[x, y + h], [x + w, y + h]], {
      color: C.ink, width: Math.max(1, 1.2 * f), jitter: 0.18, seed: seed, alpha: alpha * 0.7
    });
    inkPts([[x, y + h], [x, y]], {
      color: C.ink, width: Math.max(1, 1.2 * f), jitter: 0.18, seed: seed + 1, alpha: alpha * 0.7
    });
    var pts = [], i, xv, yv;
    for (i = 0; i <= 48; i++) {
      xv = lerp(xMin, xMax, i / 48);
      yv = Math.pow(b, xv);
      if (yv > yMax) break;
      pts.push([xOf(xv), yOf(yv)]);
    }
    if (pts.length >= 2) {
      var lim = Math.max(2, Math.round(pts.length * clamp(reveal, 0, 1)));
      inkPts(pts.slice(0, lim), {
        color: col, width: Math.max(1.7, 2.1 * f), jitter: 0.18, seed: seed + 2, alpha: alpha
      });
    }
    /* x = 1 の接線と、その点 */
    var tA = alpha * clamp((reveal - 0.55) / 0.45, 0, 1);
    if (tA > 0.01) {
      var y1 = Math.pow(b, 1);
      var sl = Math.log(b) * y1;
      inkPts([[xOf(0.35), yOf(y1 - sl * 0.65)], [xOf(1.62), yOf(y1 + sl * 0.62)]], {
        color: col, width: Math.max(1.2, 1.5 * f), jitter: 0.14, seed: seed + 3,
        alpha: tA * 0.92, dash: [4, 3]
      });
      npsDot(xOf(1), yOf(y1), Math.max(2.2, 2.9 * f), col, tA);
      text('x=1', xOf(1) + 3, yOf(y1) - 6, {
        size: npsAs(), align: 'left', color: col, weight: 700,
        alpha: tA * 0.9, maxWidth: w * 0.4
      });
    }
  }

  /* Step 3-2：2^x / e^x / 3^x の 3 本比較（高さ vs 傾き） */
  function nps3CompareDraw(a, p) {
    var narrow = W < 620;
    var as = npsAs(), ns = npsVal(), f = fx();
    var hb = npsHeading('2 は足りない、3 は行き過ぎ、e だけ一致', a * 0.95, H * 0.055);
    var items = [
      { form: 'y = 2^x', name: '2 のカーブ', b: 2, h: '2.00', s: '1.39', ok: false,
        verdict: '足りない…', col: C.indigo },
      { form: 'y = e^x', name: 'e のカーブ', b: NPS_E, h: '2.72', s: '2.72', ok: true,
        verdict: 'ピタリ一致！', col: C.verm },
      { form: 'y = 3^x', name: '3 のカーブ', b: 3, h: '3.00', s: '3.30', ok: false,
        verdict: '行き過ぎ…', col: C.ink }
    ];
    /* 出現順はナレーション順：左（底2 p≈0.335）→右（底3 p≈0.476）→中央（e p≈0.628）。
       配置（左=2 / 中=e / 右=3）は維持し、出現タイミングだけ items 添字順から切り離す */
    var cueStarts = [0.32, 0.62, 0.47];
    var i, rv, y, x, cw, ch, px, pw, py, ph, xc, vs;

    if (narrow) {
      /* 狭幅：1 行 1 関数の比較表（数字は 1 行に収める） */
      var yHead = Math.max(hb + H * 0.055, H * 0.235);
      var rowH = H * 0.128;
      var lx = W * 0.07;
      for (i = 0; i < 3; i++) {
        rv = npsCue(p, cueStarts[i], cueStarts[i] + 0.16);
        if (rv <= 0.01) continue;
        y = yHead + i * rowH;
        if (items[i].ok) {
          ctx.save();
          ctx.globalAlpha = a * rv * 0.12;
          ctx.fillStyle = C.verm;
          roundRectPath(lx - W * 0.02, y - rowH * 0.40, W * 0.90, rowH * 0.86, Math.min(10, W * 0.02));
          ctx.fill();
          ctx.restore();
        }
        text(items[i].form, lx, y, {
          size: ns, color: items[i].col, weight: 700, align: 'left',
          alpha: a * rv, maxWidth: W * 0.30
        });
        text('高さ ' + items[i].h, W * 0.40, y - as * 0.55, {
          size: ns, color: items[i].col, weight: 700, align: 'left',
          alpha: a * rv, maxWidth: W * 0.30
        });
        text('傾き ' + items[i].s, W * 0.40, y + as * 1.15, {
          size: ns, color: items[i].col, weight: 700, align: 'left',
          alpha: a * rv, maxWidth: W * 0.30
        });
        text(items[i].verdict, W * 0.95, y + as * 0.3, {
          size: as, color: items[i].col, weight: 700, align: 'right',
          alpha: a * rv, maxWidth: W * 0.28
        });
      }
      text('x = 1 の地点で「今の高さ」と「その傾き」を比べる', W / 2, yHead + rowH * 3 + as * 0.6, {
        size: as, color: C.light, alpha: a * npsCue(p, 0.45, 0.8), maxWidth: W * 0.94
      });
    } else {
      /* 広幅：3 枚の比較カード（曲線＋高さ＋傾き＋判定） */
      var gap = W * 0.02;
      cw = (W * 0.88 - gap * 2) / 3;
      var cy0 = Math.max(hb + H * 0.06, H * 0.20);
      ch = H * 0.50;
      vs = Math.max(14, ns);
      for (i = 0; i < 3; i++) {
        rv = npsCue(p, cueStarts[i], cueStarts[i] + 0.18);
        if (rv <= 0.01) continue;
        x = W * 0.06 + i * (cw + gap);
        xc = x + cw * 0.5;
        ctx.save();
        ctx.globalAlpha = a * rv;
        if (items[i].ok) {
          ctx.fillStyle = 'rgba(217,78,65,.07)';
          roundRectPath(x, cy0, cw, ch, Math.min(12, cw * 0.04));
          ctx.fill();
          ctx.strokeStyle = C.verm;
          ctx.lineWidth = Math.max(1.4, 2.0 * f);
        } else {
          ctx.fillStyle = 'rgba(255,255,255,.35)';
          roundRectPath(x, cy0, cw, ch, Math.min(12, cw * 0.04));
          ctx.fill();
          ctx.strokeStyle = 'rgba(34,34,34,.24)';
          ctx.lineWidth = Math.max(1, 1.1 * f);
        }
        roundRectPath(x, cy0, cw, ch, Math.min(12, cw * 0.04));
        ctx.stroke();
        ctx.restore();

        text(items[i].form, xc, cy0 + ch * 0.085, {
          size: Math.max(16, Math.min(npsTitle(), cw * 0.16)), color: items[i].col,
          weight: 700, alpha: a * rv, maxWidth: cw * 0.92
        });
        text(items[i].name, xc, cy0 + ch * 0.155, {
          size: as, color: C.light, weight: 600, alpha: a * rv * 0.95, maxWidth: cw * 0.92
        });

        px = x + cw * 0.10;
        pw = cw * 0.80;
        py = cy0 + ch * 0.215;
        ph = ch * 0.34;
        npsMiniCurve(px, py, pw, ph, items[i].b, items[i].col, a * rv, rv, 921 + i * 5);

        y = cy0 + ch * 0.665;
        text('高さ', x + cw * 0.10, y, {
          size: as, color: C.light, weight: 700, align: 'left', alpha: a * rv, maxWidth: cw * 0.4
        });
        text(items[i].h, x + cw * 0.90, y, {
          size: vs, color: items[i].col, weight: 700, align: 'right', alpha: a * rv, maxWidth: cw * 0.5
        });
        y = cy0 + ch * 0.775;
        text('傾き', x + cw * 0.10, y, {
          size: as, color: C.light, weight: 700, align: 'left', alpha: a * rv, maxWidth: cw * 0.4
        });
        text(items[i].s, x + cw * 0.90, y, {
          size: vs, color: items[i].col, weight: 700, align: 'right', alpha: a * rv, maxWidth: cw * 0.5
        });
        text(items[i].verdict, xc, cy0 + ch * 0.905, {
          size: Math.max(15, 13.5 * f), color: items[i].col, weight: 700,
          alpha: a * npsCue(p, cueStarts[i] + 0.08, cueStarts[i] + 0.24), maxWidth: cw * 0.94
        });
      }
      text('x = 1 の地点で「今の高さ」と「その傾き」を比べる', W / 2, cy0 + ch + H * 0.055, {
        size: as, color: C.light, alpha: a * npsCue(p, 0.5, 0.8), maxWidth: W * 0.94
      });
    }

    if (hb < 0) return;
    npsCaption(narrow ? ['点滴ドリンクで「今の量にぴったり比例して増える」', 'から、e だけが一致する']
      : ['点滴ドリンクで「今の量にぴったりそのまま比例して増える」から、e だけが一致する'],
      a * npsCue(p, 0.80, 0.95) * 0.92);
  }

  function nps3PlayDraw(a, p) {
    var narrow = W < 620;
    var as = npsAs(), ns = npsVal(), f = fx();
    var rs = Math.max(sliderReserve(), 0);
    var x = clamp(typeof S.npsX === 'number' ? S.npsX : 0.5, -1, 2);
    var y = Math.exp(x);
    var hb = npsTopStrip([
      '点 x = ' + x.toFixed(2) + ' ／ 高さ e^x = ' + npsFmt(y, 2) + ' ／ 傾き = ' + npsFmt(y, 2),
      '高さと、その場所の傾きが、いつでも同じ数字'
    ], a * 0.95, H * 0.065);
    var x0 = W * (narrow ? 0.16 : 0.18);
    var x1 = Math.min(W * 0.90, npsRight());
    var yTop = Math.max(hb + H * 0.04, H * (narrow ? 0.30 : 0.27));
    var yBot = H * (narrow ? 0.78 : 0.80);
    /* 左下スライダーと横軸が重ならないよう下辺を引き上げる */
    if (rs > 0) yBot = Math.min(yBot, H - rs - H * 0.04);
    var xMin = -1.2, xMax = 2.2, yMax = 9.2;
    var i;
    function xOf(xv) { return lerp(x0, x1, (xv - xMin) / (xMax - xMin)); }
    function yOf(yv) { return yBot - (yv / yMax) * (yBot - yTop); }

    npsAxes(x0, yTop, x1, yBot, a, 931);
    var xs = [-1, 0, 1, 2];
    for (i = 0; i < xs.length; i++) {
      text(String(xs[i]), xOf(xs[i]), yBot + as * 1.3, {
        size: as, color: C.light, alpha: a * 0.9, maxWidth: W * 0.12
      });
    }
    var ys = [2, 4, 6, 8];
    for (i = 0; i < ys.length; i++) {
      text(String(ys[i]), x0 - as * 0.5, yOf(ys[i]), {
        size: as, align: 'right', color: C.light, alpha: a * 0.9, maxWidth: x0 - as
      });
    }

    var pts = [];
    for (i = 0; i <= 64; i++) {
      var xv = lerp(xMin, xMax, i / 64);
      var yv = Math.exp(xv);
      if (yv > yMax) break;
      pts.push([xOf(xv), yOf(yv)]);
    }
    if (pts.length >= 2) {
      inkPts(pts, { color: C.ink, width: Math.max(1.8, 2.2 * f), jitter: 0.22, seed: 932, alpha: a });
    }

    var px = xOf(x), py = yOf(y);
    /* 高さの縦線 */
    inkPts([[px, yBot], [px, py]], {
      color: C.indigo, width: Math.max(2.0, 2.6 * f), jitter: 0.18, seed: 933, alpha: a
    });
    /* 接線（傾き = y）。両端で軸からはみ出さないよう左右の幅を別々に制限する */
    var dxL = Math.min(0.42, x - xMin);
    var dxR = Math.min(0.42, xMax - x, Math.max(0.05, (yMax - y) / y * 0.92));
    var txL = x - dxL, tyL = Math.max(0, y - y * dxL);
    var txR = x + dxR, tyR = Math.min(yMax, y + y * dxR);
    inkPts([[xOf(txL), yOf(tyL)], [xOf(txR), yOf(tyR)]], {
      color: C.verm, width: Math.max(2.0, 2.6 * f), jitter: 0.2, seed: 934, alpha: a
    });
    npsDot(px, py, Math.max(3.0, 4.0 * f), C.verm, a);

    var hLeft = x >= 0.2;
    /* 高さが低いときも横軸に被らないよう下辺でクランプ */
    text('高さ ' + npsFmt(y, 2), hLeft ? px - as * 0.7 : px + as * 0.7,
      Math.min(yBot - as * 0.9, (yBot + py) * 0.5), {
        size: ns, align: hLeft ? 'right' : 'left', color: C.indigo, weight: 700, alpha: a,
        maxWidth: hLeft ? Math.max(W * 0.26, px - x0) : Math.max(W * 0.26, x1 - px)
      });
    /* 右端でも上部見出しに被らないよう上辺でクランプ */
    text('傾き ' + npsFmt(y, 2), xOf(txR), Math.max(yTop + as * 0.9, yOf(tyR) - as * 1.1), {
      size: ns, align: 'right', color: C.verm, weight: 700, alpha: a, maxWidth: W * 0.36
    });

    /* スライダー表示中は下部キャプションが重なるため非表示にする */
    if (rs <= 0) {
      npsCaption(narrow ? ['赤い点を動かしても、', '高さと傾きはいつも同じ']
        : ['赤い点をどこへ動かしても、高さと傾きはいつも同じ数字'], a * 0.92);
    }
  }

  function nps3Draw(a) {
    if (a <= 0.01) return;
    var step = S.nps3Step | 0;
    var p = S.nps3P || 0;
    if (step === 0) nps3WhyDraw(a, p);
    else if (step === 1) nps3CompareDraw(a, p);
    else nps3PlayDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 4：データのばらつきとAIの判断の裏側                            */
  /* ================================================================== */
  function nps4Enter(step) {
    npsEnter(4);
    nps4Reset();
    S.nps4Step = step;
    S.nps4P = 0;
  }
  function nps4Tick(step, ms, p) {
    S.nps4Step = step;
    /* 音声長に同期する（p が無いときだけ設計尺 ms/dur へ戻す） */
    S.nps4P = (p != null && isFinite(p)) ? clamp(p, 0, 1) : clamp(ms / (T4_DUR[step] || 9500), 0, 1);
  }

  function nps4BellDraw(a, p) {
    var narrow = W < 620;
    var as = npsAs(), ns = npsVal(), f = fx();
    var hb = npsHeading('ばらつきを表す、釣鐘型のカーブ', a * 0.95, H * 0.055);
    var x0 = W * (narrow ? 0.16 : 0.18);
    var x1 = Math.min(W * 0.90, npsRight());
    var yTop = Math.max(hb + H * 0.07, H * (narrow ? 0.30 : 0.28));
    var yBot = H * (narrow ? 0.79 : 0.81);
    var xMin = -3, xMax = 3, i;
    function xOf(xv) { return lerp(x0, x1, (xv - xMin) / (xMax - xMin)); }
    function yOf(yv) { return yBot - yv * (yBot - yTop); }
    function g(v) { return Math.exp(-v * v / 2); }

    npsAxes(x0, yTop, x1, yBot, a, 941);
    var grow = easeInOutCubic(npsCue(p, 0.05, 0.75));

    /* 中心線 */
    inkPts([[xOf(0), yOf(0)], [xOf(0), yOf(1)]], {
      color: C.light, width: 1.1, jitter: 0.12, seed: 942, alpha: a * 0.7, dash: [4, 4]
    });
    var sd = [1, -1];
    for (i = 0; i < sd.length; i++) {
      inkPts([[xOf(sd[i]), yOf(0)], [xOf(sd[i]), yOf(g(sd[i]))]], {
        color: C.light, width: 1, jitter: 0.1, seed: 943 + i, alpha: a * 0.45, dash: [3, 4]
      });
    }

    var pts = [];
    for (i = 0; i <= 64; i++) {
      var xv = lerp(xMin, xMax, i / 64);
      pts.push([xOf(xv), yOf(g(xv))]);
    }
    var lim = Math.max(2, Math.round(pts.length * grow));
    if (lim >= 2) {
      inkPts(pts.slice(0, lim), {
        color: C.verm, width: Math.max(2.0, 2.4 * f), jitter: 0.22, seed: 944, alpha: a
      });
    }

    text('平均', xOf(0), yOf(1) - as * 1.1, {
      size: as, color: C.light, weight: 700, alpha: a * npsCue(p, 0.25, 0.6), maxWidth: W * 0.2
    });
    npsChip(W / 2, H * 0.19, Math.min(W * 0.62, 300), Math.max(26, ns * 2.1),
      'e が作る自然のカーブ', {
        alpha: a * npsCue(p, 0.30, 0.62), stroke: C.verm,
        fill: 'rgba(217,78,65,.10)', color: C.verm
      });
    text(narrow ? 'テストの点・身長のばらつき' : 'テストの点や身長のばらつきが、この形になる',
      W / 2, H * 0.86, {
        size: Math.max(16, 13.5 * fx()), weight: 700, alpha: a * npsCue(p, 0.4, 0.8), maxWidth: W * 0.94
      });
    if (hb < 0) return;
    /* 結論句「eの式から生まれています」（p≈0.75〜0.85）に合わせて出す */
    npsCaption(['釣鐘型の式の真ん中にも、e が登場する'], a * npsCue(p, 0.74, 0.88) * 0.9);
  }

  function npsAiRow(x, y, w, label, frac, valText, col, alpha) {
    var as = npsAs();
    text(label, x, y, {
      size: as, align: 'left', color: C.ink, weight: 700, alpha: alpha, maxWidth: w * 0.30
    });
    var bx = x + w * 0.30;
    var bw = w * 0.46;
    ctx.save();
    ctx.globalAlpha = alpha * 0.18;
    ctx.fillStyle = col;
    ctx.fillRect(bx, y - as * 0.55, bw, as * 1.1);
    ctx.restore();
    ctx.save();
    ctx.globalAlpha = alpha * 0.85;
    ctx.fillStyle = col;
    ctx.fillRect(bx, y - as * 0.55, bw * clamp(frac, 0, 1), as * 1.1);
    ctx.restore();
    text(valText, bx + bw + as * 0.5, y, {
      size: npsVal(), align: 'left', color: col, weight: 700, alpha: alpha,
      maxWidth: Math.max(W * 0.14, x + w - (bx + bw) - as * 0.5)
    });
  }

  /* Step 4-2：AI の生点数 → e の何乗 → 確率 の 3 ステップ */
  function nps4AiDraw(a, p) {
    var narrow = W < 620;
    var as = npsAs(), ns = npsVal(), f = fx();
    var hb = npsHeading('AI の「猫 95%・犬 5%」の作り方', a * 0.95, H * 0.055);
    var sCat = 2, sDog = -1;
    var vCat = Math.exp(sCat), vDog = Math.exp(sDog);       /* 7.389 / 0.3679 */
    var sum = vCat + vDog;
    var pCat = vCat / sum, pDog = vDog / sum;               /* 0.953 / 0.047 */
    var t2 = easeInOutCubic(npsCue(p, 0.30, 0.60));
    var t3 = easeInOutCubic(npsCue(p, 0.58, 0.88));
    var i, x, y, w, h;

    function frame(bx, by, bw, bh, title, alpha) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = 'rgba(255,255,255,.32)';
      roundRectPath(bx, by, bw, bh, Math.min(12, bw * 0.05));
      ctx.fill();
      ctx.strokeStyle = 'rgba(34,34,34,.24)';
      ctx.lineWidth = Math.max(1, 1.1 * f);
      ctx.stroke();
      ctx.restore();
      text(title, bx + bw * 0.5, by + bh * 0.13, {
        size: Math.max(16, Math.min(npsTitle(), bw * 0.17)), weight: 700,
        alpha: alpha, maxWidth: bw * 0.94
      });
    }

    /* 左ラベル＋右寄せ数値の 1 行 */
    function rowLR(bx, by, bw, label, val, col, alpha) {
      text(label, bx + bw * 0.12, by, {
        size: ns, weight: 700, align: 'left', alpha: alpha, maxWidth: bw * 0.28
      });
      text(val, bx + bw * 0.88, by, {
        size: ns, weight: 700, align: 'right', color: col, alpha: alpha, maxWidth: bw * 0.70
      });
    }

    function note(bx, by, bw, str, alpha, col) {
      text(str, bx + bw * 0.5, by, {
        size: as, color: col || C.light, weight: 600, alpha: alpha, maxWidth: bw * 0.94
      });
    }

    if (narrow) {
      var bw = W * 0.86;
      var bx = W * 0.07;
      var bh = H * 0.152;
      var y0 = Math.max(hb + H * 0.045, H * 0.205);
      var ay = H * 0.028;

      /* ① 生点数 */
      var a1 = a * npsCue(p, 0.03, 0.24);
      frame(bx, y0, bw, bh, '① AI の生点数', a1);
      rowLR(bx, y0 + bh * 0.50, bw, '猫', '+2 点', C.indigo, a1);
      rowLR(bx, y0 + bh * 0.72, bw, '犬', '−1 点', C.verm, a1);
      note(bx, y0 + bh * 0.93, bw, 'マイナスがあって、確率にできない', a1 * 0.95);

      /* ② e の何乗 */
      y = y0 + bh + ay;
      var a2 = a * t2;
      frame(bx, y, bw, bh, '② 点数を e の何乗に通す', a2);
      rowLR(bx, y + bh * 0.50, bw, '猫', '2.718² ≒ 7.39', C.indigo, a2);
      rowLR(bx, y + bh * 0.72, bw, '犬', '2.718⁻¹ ≒ 0.37', C.verm, a2);
      note(bx, y + bh * 0.93, bw, '全部プラス！大きいほど差が広がる', a2 * 0.95, C.verm);

      /* ③ 合計で割って確率 */
      y += bh + ay;
      var a3 = a * t3;
      frame(bx, y, bw, bh, '③ 合計で割って確率に', a3);
      npsAiRow(bx + bw * 0.06, y + bh * 0.45, bw * 0.88, '猫',
        pCat * t3, Math.round(pCat * 100) + '%', C.indigo, a3);
      npsAiRow(bx + bw * 0.06, y + bh * 0.70, bw * 0.88, '犬',
        pDog * t3, Math.max(1, Math.round(pDog * 100)) + '%', C.verm, a3);
      note(bx, y + bh * 0.92, bw, '合計がいつも 100% になる', a3 * 0.95);
      text('↓ 変換', W / 2, y0 + bh + ay * 0.5, {
        size: as, color: C.verm, weight: 700, alpha: a * t2 * 0.9, maxWidth: W * 0.4
      });
    } else {
      var gapX = W * 0.055;
      var cw = (W * 0.88 - gapX * 2) / 3;
      var chh = H * 0.42;
      var cy0 = Math.max(hb + H * 0.06, H * 0.21);

      /* ① 生点数 */
      x = W * 0.06;
      var b1 = a * npsCue(p, 0.03, 0.24);
      frame(x, cy0, cw, chh, '① AI の生点数', b1);
      rowLR(x, cy0 + chh * 0.36, cw, '猫', '+2 点', C.indigo, b1);
      rowLR(x, cy0 + chh * 0.52, cw, '犬', '−1 点', C.verm, b1);
      note(x, cy0 + chh * 0.72, cw, 'マイナスがあって', b1 * 0.95);
      note(x, cy0 + chh * 0.85, cw, 'そのままでは確率にできない', b1 * 0.95);

      /* ② e の何乗 */
      x = W * 0.06 + cw + gapX;
      frame(x, cy0, cw, chh, '② 点数を e の何乗に通す', a * t2);
      rowLR(x, cy0 + chh * 0.36, cw, '猫', '2.718² ≒ 7.39', C.indigo, a * t2);
      rowLR(x, cy0 + chh * 0.52, cw, '犬', '2.718⁻¹ ≒ 0.37', C.verm, a * t2);
      note(x, cy0 + chh * 0.72, cw, 'マイナスも全部プラス！', a * t2 * 0.95, C.verm);
      note(x, cy0 + chh * 0.85, cw, '大きい点数ほど、ぐんと差が広がる', a * t2 * 0.95);

      /* ③ 合計で割って確率 */
      x = W * 0.06 + (cw + gapX) * 2;
      frame(x, cy0, cw, chh, '③ 合計で割って確率に', a * t3);
      npsAiRow(x + cw * 0.05, cy0 + chh * 0.33, cw * 0.90, '猫',
        pCat * t3, Math.round(pCat * 100) + '%', C.indigo, a * t3);
      npsAiRow(x + cw * 0.05, cy0 + chh * 0.51, cw * 0.90, '犬',
        pDog * t3, Math.max(1, Math.round(pDog * 100)) + '%', C.verm, a * t3);
      note(x, cy0 + chh * 0.72, cw, '7.39 + 0.37 = 7.76 で割る', a * t3 * 0.95);
      note(x, cy0 + chh * 0.85, cw, '合計がいつも 100% になる', a * t3 * 0.95);

      /* カード間の矢印 */
      var ay2 = cy0 + chh * 0.46;
      for (i = 0; i < 2; i++) {
        var ax0 = W * 0.06 + (cw + gapX) * i + cw + W * 0.006;
        var ax1 = W * 0.06 + (cw + gapX) * (i + 1) - W * 0.006;
        lineWithArrow(ax0, ay2, ax1, ay2, C.verm, Math.max(1.4, 1.8 * f),
          a * (i === 0 ? npsCue(p, 0.12, 0.34) : npsCue(p, 0.45, 0.66)));
      }
    }

    if (hb < 0) return;
    npsCaption(narrow ? ['この「e で変換する」仕組みが、', 'ソフトマックス関数']
      : ['この「e で変換する」仕組みが、AI の確率づくりで使われるソフトマックス関数'],
      a * npsCue(p, 0.6, 0.95) * 0.92);
  }

  function nps4Draw(a) {
    if (a <= 0.01) return;
    var step = S.nps4Step | 0;
    var p = S.nps4P || 0;
    if (step === 0) nps4BellDraw(a, p);
    else nps4AiDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 5：まとめ                                                     */
  /* ================================================================== */
  /* まとめカード（成長と冷却／高さ＝傾き／データの山と AI）              */
  var TITLES_5 = ['成長と冷却', '高さ＝傾き', 'データとAI'];
  var SUBS_5 = ['細菌・複利・コーヒー', '2 と 3 の間の唯一の数', '釣鐘カーブと確率判断'];
  var KINDS_5 = [0, 3, 2];

  function nps5Enter(step) {
    npsEnter(5);
    nps5Reset();
    S.nps5Step = step;
    S.nps5P = 0;
  }
  function nps5Tick(step, ms, p) {
    S.nps5Step = step;
    /* 音声長に同期する（p が無いときだけ設計尺 ms/dur へ戻す） */
    S.nps5P = (p != null && isFinite(p)) ? clamp(p, 0, 1) : clamp(ms / (T5_DUR[step] || 9500), 0, 1);
  }

  /* Step 5-1：まとめ（点滴の天井＋高さ＝傾きから 3 枚のカードへ） */
  function nps5WrapDraw(a, p) {
    var narrow = W < 620;
    var as = npsAs(), ns = npsVal(), f = fx();
    var hb = npsHeading('一瞬も止まらない世界の「基準のものさし」', a * 0.95, H * 0.055);
    var reveal = easeInOutCubic(npsCue(p, 0.04, 0.42));
    var eSize = Math.max(narrow ? 44 : 58, (narrow ? 56 : 74) * f);
    var cx = W * 0.5;
    var heroY = narrow ? H * 0.225 : H * 0.29;
    var i, cw, ch, gap, cy0, chW, chH, y, sx, totalW;

    /* 中央：e ≒ 2.71828… */
    text('e', cx, heroY, {
      size: eSize, weight: 700, color: C.verm, alpha: a * reveal, maxWidth: W * 0.4
    });
    text('≒ 2.71828…', cx, heroY + eSize * 0.92, {
      size: Math.max(16, 20 * f), weight: 700,
      alpha: a * npsCue(p, 0.14, 0.50), maxWidth: W * 0.82
    });

    /* 2 つのマーク（点滴の天井／高さ＝傾き） */
    var chipA = a * npsCue(p, 0.22, 0.55);
    chW = narrow ? W * 0.40 : W * 0.19;
    chH = Math.max(22, ns * 2.0);
    y = heroY + eSize * (narrow ? 1.55 : 1.42);
    totalW = chW * 2 + W * 0.03;
    sx = cx - totalW / 2;
    npsChip(sx + chW / 2, y, chW, chH, '点滴の天井', {
      alpha: chipA, stroke: C.verm, fill: 'rgba(217,78,65,.10)', color: C.verm
    });
    npsChip(sx + chW + W * 0.03 + chW / 2, y, chW, chH, '高さ＝傾き', {
      alpha: chipA, stroke: C.verm, fill: 'rgba(217,78,65,.10)', color: C.verm
    });

    /* 3 枚のカード */
    gap = narrow ? H * 0.026 : W * 0.02;
    if (narrow) {
      cw = W * 0.86;
      ch = H * 0.123;
      cy0 = Math.max(heroY + eSize * 1.9, H * 0.365);
    } else {
      cw = (W * 0.86 - gap * 2) / 3;
      ch = H * 0.26;
      cy0 = Math.max(heroY + eSize * 1.9, H * 0.545);
    }
    /* カードは各発話に合わせて前倒しする（成長 p≈0.35 / 冷却・高さ＝傾き p≈0.50前後 /
       釣鐘・AI p≈0.65〜0.80）。3枚構成のため開始位置を添字ごとに明示する */
    var cardStarts5 = [0.24, 0.38, 0.62];
    for (i = 0; i < 3; i++) {
      var cardA = a * npsCue(p, cardStarts5[i], cardStarts5[i] + 0.14);
      var bx = narrow ? W * 0.07 : W * 0.07 + i * (cw + gap);
      var by = narrow ? cy0 + i * (ch + gap) : cy0;
      if (cardA > 0.01 && !narrow) {
        /* 中央からカードへの接続線 */
        inkPts([[cx, y + chH * 0.6], [bx + cw * 0.5, by - H * 0.008]], {
          color: C.verm, width: Math.max(1, 1.1 * f), jitter: 0.16,
          seed: 961 + i, alpha: cardA * 0.45, dash: [5, 4]
        });
      }
      npsCard(bx, by, cw, ch, TITLES_5[i], SUBS_5[i], KINDS_5[i], cardA);
    }

    var tailY = narrow ? cy0 + 3 * (ch + gap) + H * 0.012 : cy0 + ch + H * 0.055;
    text(narrow ? '成長・冷却・データ・AI まで、ぜんぶ e' : '成長・冷却・データの山・AI の確率まで、ぜんぶ e のものさし',
      W / 2, tailY, {
        size: Math.max(16, 13.5 * f), weight: 700,
        alpha: a * npsCue(p, 0.74, 0.90), maxWidth: W * 0.94
      });

    if (hb < 0) return;
    npsCaption(['一瞬も休まず変化し続ける世界の、基準のものさし'], a * 0.9);
  }

  function nps5Draw(a) {
    if (a <= 0.01) return;
    nps5WrapDraw(a, S.nps5P || 0);
  }

  /* ================================================================== */
  /* 体験（nps_cool / nps_x）の状態とプロンプト                          */
  /* ================================================================== */
  function npsSetK(v) {
    S.npsK = clamp(Math.round(v * 100) / 100, 0.05, 0.40);
    if (nValue) nValue.textContent = S.npsK.toFixed(2);
  }
  function npsSetX(v) {
    S.npsX = clamp(Math.round(v * 20) / 20, -1, 2);
    if (nValue) nValue.textContent = S.npsX.toFixed(2);
  }

  function npsCoolText() {
    var k = clamp(typeof S.npsK === 'number' ? S.npsK : 0.12, 0.05, 0.40);
    return 'k = ' + k.toFixed(2) + ' ／ 10分後 ' + npsFmt(npsCoolTemp(k, 10), 1) + '℃';
  }
  function npsXText() {
    var x = clamp(typeof S.npsX === 'number' ? S.npsX : 0.5, -1, 2);
    var y = Math.exp(x);
    return 'x = ' + x.toFixed(2) + ' ／ 高さ ' + npsFmt(y, 2) + ' ／ 傾き ' + npsFmt(y, 2);
  }

  function npsPromptText() {
    var k = promptKind();
    if (k === 'nps_cool') return npsCoolText();
    if (k === 'nps_x') return npsXText();
    return '';
  }

  function npsSyncReadout() {
    if (!readoutEl) return;
    var want = npsPromptText();
    if (!want) return;
    if (readoutEl.textContent !== want) readoutEl.textContent = want;
  }

  var NPS_PROMPTS = {
    nps_cool: {
      title: '冷める速さを変えてみよう',
      hint: 'スライダー（または ← → キー）で冷める速さ k を動かすと、90℃のコーヒーが室温20℃へ近づく速さが変わります。魔法瓶はゆっくり、紙コップはすぐ冷めます。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: '冷める速さ k',
        min: 0.05, max: 0.40, step: 0.01,
        get: function () { return clamp(typeof S.npsK === 'number' ? S.npsK : 0.12, 0.05, 0.40); },
        set: function (v) { npsSetK(v); },
        format: function (v) { return v.toFixed(2); },
        valueText: function () { return npsCoolText(); }
      },
      onShow: function () {
        if (nValue) nValue.textContent = clamp(typeof S.npsK === 'number' ? S.npsK : 0.12, 0.05, 0.40).toFixed(2);
      },
      readout: function () { npsSyncReadout(); }
    },
    nps_x: {
      title: 'グラフ上の赤い点を動かしてみよう',
      hint: 'スライダー（または ← → キー）で点を左右に動かすと、y = e^x の「高さ」と「その場所の傾き」が、どこでもぴったり同じ数字になります。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: '点の位置 x',
        min: -1, max: 2, step: 0.05,
        get: function () { return clamp(typeof S.npsX === 'number' ? S.npsX : 0.5, -1, 2); },
        set: function (v) { npsSetX(v); },
        format: function (v) { return v.toFixed(2); },
        valueText: function () { return npsXText(); }
      },
      onShow: function () {
        if (nValue) nValue.textContent = clamp(typeof S.npsX === 'number' ? S.npsX : 0.5, -1, 2).toFixed(2);
      },
      readout: function () { npsSyncReadout(); }
    }
  };

  /* ================================================================== */
  /* 13ステップ                                                          */
  /* ================================================================== */
  var STEPS_NAPIER_STD = [
/* ---- Scene 1：パワードリンクでつかむ e の正体 ---- */
    {
      id: 'nps1-drink', unit: 'napier_std', scene: 1, dur: 13620, voiceAt: 0.3,
      speech: '一本飲んで二十四時間たつと、力が二倍になる不思議なパワードリンクを想像してみましょう。一本を一気に飲むと、二十四時間後の力は一たす一でちょうど二倍になります。',
      enter: function () { nps1Enter(0); },
      tick: function (p, ms) { nps1Tick(0, ms, p); }
    },
    {
      id: 'nps1-half', unit: 'napier_std', scene: 1, dur: 23436, voiceAt: 0.3,
      speech: 'では、これを半分ずつ、十二時間おきに二回に分けて飲んだらどうなるでしょう。最初の半分で、十二時間後に力は一・五倍。残りの半分で、次の十二時間後にはその一・五倍になるため、一・五かける一・五で二・二五倍になります。飲む量は同じ一本ぶんなのに、分けて飲むだけでお得になるんです。',
      enter: function () { nps1Enter(1); },
      tick: function (p, ms) { nps1Tick(1, ms, p); }
    },
    {
      id: 'nps1-split', unit: 'napier_std', scene: 1, dur: 30420, voiceAt: 0.3,
      speech: 'では、八時間おきに三回、一時間おきに二十四回、さらには点滴のように一秒おきに少しずつと、どんどん細かく分けて飲んだら、力は無限に増えるでしょうか。実はそうならず、二・三七、二・五九、二・七一七と増え方がだんだん緩やかになり、二・七一八二八という不思議な天井にピタリと落ち着きます。これがネイピア数 e です。',
      enter: function () { nps1Enter(2); },
      tick: function (p, ms) { nps1Tick(2, ms, p); }
    },
    {
      id: 'nps1-bridge', unit: 'napier_std', scene: 1, dur: 18300, voiceAt: 0.3,
      speech: '点滴のように、増えた分にもまた一瞬ごとに効果が乗っていく。実はこれ、銀行の複利や細菌の増殖とまったく同じ仕組みです。ネイピア数イーは、「今の量に応じて、一瞬も休まず変化し続ける世界」を測るための、自然界のものさしなんです。',
      enter: function () { nps1Enter(3); },
      tick: function (p, ms) { nps1Tick(3, ms, p); }
    },
/* ---- Scene 2：増え続ける世界・冷めていく世界のカーブ ---- */
    {
      id: 'nps2-grow', unit: 'napier_std', scene: 2, dur: 18500, voiceAt: 0.25,
      speech: '細菌は一匹が二匹に、二匹が四匹にと分裂するので、いまの数が多いほど増えるスピードも速くなります。こんなふうに「今の量が多いほど速く増える」現象は、銀行の複利も生き物の増殖も、ぜんぶイーを使った同じカーブで表せるんです。',
      enter: function () { nps2Enter(0); },
      tick: function (p, ms) { nps2Tick(0, ms, p); }
    },
    {
      id: 'nps2-cool', unit: 'napier_std', scene: 2, dur: 19000, voiceAt: 0.25,
      speech: '逆に、入れたての熱いコーヒーは最初はぐんぐん冷めますが、部屋の温度に近づくほど冷め方がゆっくりになります。このように「目標との差が大きいほど速く近づく」現象は、イーを逆向きにしたカーブで表せるんです。スマホの充電や、体から薬が抜ける速さなども、これにあたります。',
      enter: function () { nps2Enter(1); },
      tick: function (p, ms) { nps2Tick(1, ms, p); }
    },
    {
      id: 'nps2-play', unit: 'napier_std', scene: 2, dur: 8460, voiceAt: 0.25,
      interactive: true, interactiveKind: 'nps_cool',
      speech: '冷める速さのスライダーを動かして、九十度のコーヒーが室温二十度へ近づく様子を、魔法瓶と紙コップで見比べてみましょう。',
      enter: function () { nps2Enter(2); },
      tick: function (p, ms) { nps2Tick(2, ms, p); }
    },
/* ---- Scene 3：なぜ 2 でも 10 でもなく 2.718 なの？ ---- */
    {
      id: 'nps3-why', unit: 'napier_std', scene: 3, dur: 13500, voiceAt: 0.25,
      speech: 'でも、ちょっと不思議ですよね。どうして科学や工学の世界では、分かりやすい「二」や「十」ではなく、二・七一八なんて中途半端なイーをわざわざ基準に使うのでしょう。',
      enter: function () { nps3Enter(0); },
      tick: function (p, ms) { nps3Tick(0, ms, p); }
    },
    {
      id: 'nps3-compare', unit: 'napier_std', scene: 3, dur: 48500, voiceAt: 0.25,
      speech: 'これには、冒頭のパワードリンクの説明が密接に関わることなんですが、ここに関する詳細は厳密版の動画を見てください。ここでは、シンプルにグラフの「今の高さ」と「増える勢い、つまり傾き」を見比べてみましょう。底が「二」のカーブでは、高さ二の場所で傾きは一・三九。高さより勢いが少し足りません。逆に底が「三」のカーブでは、高さ三の場所で傾きは三・三〇。今度は勢いが行き過ぎてしまいます。ところが、そのちょうど間にある二・七一八、イーのカーブだけは、高さ二・七二に対して傾きもぴったり二・七二！どの場所を測っても「今の高さ」と「今の増える勢い」が一ミリもズレずに一致する、世界でたった一つの特別な数なんです。',
      enter: function () { nps3Enter(1); },
      tick: function (p, ms) { nps3Tick(1, ms, p); }
    },
    {
      id: 'nps3-play', unit: 'napier_std', scene: 3, dur: 9636, voiceAt: 0.25,
      interactive: true, interactiveKind: 'nps_x',
      speech: 'グラフ上の赤い点を左右に動かして、イーのグラフだけはどの場所でも「今の高さ」と「その場所の傾き」がぴったり同じ数字になるのを確かめてみましょう。',
      enter: function () { nps3Enter(2); },
      tick: function (p, ms) { nps3Tick(2, ms, p); }
    },
/* ---- Scene 4：データの山と、AI の「猫 95%」を作る力 ---- */
    {
      id: 'nps4-bell', unit: 'napier_std', scene: 4, dur: 12400, voiceAt: 0.25,
      speech: 'イーの活躍は成長や冷却だけではありません。テストの点数や人の身長のばらつきを表す、あのきれいな釣鐘型のカーブも、じつはイーの式から生まれています。',
      enter: function () { nps4Enter(0); },
      tick: function (p, ms) { nps4Tick(0, ms, p); }
    },
    {
      id: 'nps4-ai', unit: 'napier_std', scene: 4, dur: 41800, voiceAt: 0.25,
      speech: 'さらに、最新の画像認識 AI や生成 AI でもイーは大活躍しています。AI が計算した直後の点数は、たとえば「猫プラス二点、犬マイナス一点」のようにマイナスも混じっていて、そのままでは確率にできません。そこで点数を「イーの何乗」に通してみます。二・七一八の二乗は約七・四、マイナス一乗はプラスの〇・三七。マイナスだった点数もぜんぶプラスになり、しかも大きい点数ほどぐんと差が広がります。あとは合計で割るだけで、「猫九十五パーセント、犬五パーセント」という分かりやすい確率に変えられるんです。',
      enter: function () { nps4Enter(1); },
      tick: function (p, ms) { nps4Tick(1, ms, p); }
    },
/* ---- Scene 5：一瞬も止まらない世界の「基準のものさし」 ---- */
    {
      id: 'nps5-wrap', unit: 'napier_std', scene: 5, dur: 25500, voiceAt: 0.25,
      speech: 'パワードリンクを点滴のように細かく分けた先に現れた、二・七一八二八という不思議な天井。どの場所でも「今の高さ」と「増える勢い」がぴったり一致するからこそ、生き物の成長やコーヒーの冷却、データの釣鐘カーブ、そして AI の確率判断まで、一瞬も止まらず変化し続ける世界の基準のものさしになっているんです。',
      enter: function () { nps5Enter(0); },
      tick: function (p, ms) { nps5Tick(0, ms, p); }
    },
  ];

  /* ================================================================== */
  /* 高校数学メモ（シーンごとに平易なひとこと）                            */
  /* ================================================================== */
  var NPS_MATH_NOTES = {
    1: {
      title: 'パワードリンクと連続変化の基準 e',
      eqs: '(1 + 1/n)^n → e ≒ 2.71828…（n → ∞）',
      body: '1本を n 回に分けて飲むと力は (1 + 1/n)^n 倍。点滴のように細かく区切るほど天井 e に近づき、休まず変わり続ける変化の基準になります。'
    },
    2: {
      title: '成長と冷却の式',
      eqs: '成長：y = y₀ e^(kt)\n冷却：T = 室温 + (T₀ − 室温) e^(−kt)',
      body: 'どちらも「今の量（差）に比例して変化する」形。e^(kt) を逆向きに使うだけで冷却も表せます。'
    },
    3: {
      title: 'e^x は微分しても形が変わらない',
      eqs: "(e^x)' = e^x\n2^x の傾き = (ln 2)·2^x → x = 1 で 1.39\n3^x の傾き = (ln 3)·3^x → x = 1 で 3.30",
      body: 'x = 1 で、2^x は高さ 2.00 に傾き 1.39（足りない）、3^x は高さ 3.00 に傾き 3.30（行き過ぎ）。e^x だけが高さ 2.72 ＝ 傾き 2.72 で完全一致します。'
    },
    4: {
      title: '釣鐘カーブと確率の変換',
      eqs: '正規分布：y = (1/√(2π)) e^(−x²/2)\nソフトマックス：pᵢ = e^(sᵢ) / Σ e^(sⱼ)',
      body: 'ばらつきの山も、AI が生点数を確率へ変える計算（猫 +2 → 7.39、犬 −1 → 0.37 → 95%・5%）も、e の指数が主役です。'
    },
    5: {
      title: 'e のまとめ',
      eqs: "(e^x)' = e^x ／ e ≒ 2.71828…（自然対数の底）\n成長：y = y₀e^(kt) ／ 冷却：T = 室温 + (T₀ − 室温)e^(−kt)",
      body: '点滴の天井・高さ＝傾き・データの山・AI の確率まで、一瞬も休まず変化する現象のいちばん自然なものさしが e です。'
    }
  };

  /* ================================================================== */
  /* ミッション（体験のお題）                                             */
  /* ================================================================== */
  var NPS_MISSION_GOALS = {
    nps_cool: {
      goal: 'お題：冷める速さを変えて、10分後でも60℃以上を保てる「魔法瓶レベル」を探そう',
      clearText: 'クリア！冷めにくいほど、10分後も熱いまま＝魔法瓶！',
      check: function (v) { return npsCoolTemp(v, 10) >= 60; }
    },
    nps_x: {
      goal: 'お題：赤い点を x = 1.0 や x = 2.0 へ動かして、どこでも高さと傾きがぴったり一致するのを確かめよう',
      clearText: 'クリア！x = 1 でも x = 2 でも、高さと傾きがぴったり同じ！',
      check: function (v) { return Math.abs(v - 1) <= 0.05 || Math.abs(v - 2) <= 0.05; }
    }
  };

  /* ================================================================== */
  /* 登録                                                                */
  /* ================================================================== */
  npsResetAll();

  registerExternalUnit({
    key: 'napier_std',
    order: 7.5,
    hiddenCard: true,
    title: 'ネイピア数 e — 一瞬も止まらない世界の基準のものさし',
    short: 'ネイピア数 e',
    sub: '— 休まず変化し続ける世界を測る特別な数',
    sceneTitles: {
      1: 'パワードリンクでつかむ e の正体',
      2: '増え続ける世界・冷めていく世界のカーブ',
      3: 'なぜ 2 でも 10 でもなく 2.718 なの？',
      4: 'データの山と、AI の「猫 95%」を作る力',
      5: '一瞬も止まらない世界の「基準のものさし」'
    },
    total: 5,
    endTitle: '一瞬も止まらない世界の「基準のものさし」',
    endText: 'パワードリンクを点滴のように細かく分けた先に現れた、二・七一八二八という不思議な天井。どの場所でも「今の高さ」と「増える勢い」がぴったり一致するからこそ、生き物の成長やコーヒーの冷却、データの釣鐘カーブ、そして AI の確率判断まで、一瞬も止まらず変化し続ける世界の基準のものさしになっているんです。',
    canvasLabel: '紙に描いた手描き風のアニメーション。パワードリンクを一気飲み・半分ずつ・細かく分けて飲む導入と、天井 e に近づく棒グラフ、自然界のルールへの橋渡しカード、細菌の成長カーブ、コーヒーの冷却カーブ（魔法瓶と紙コップ）、2^x と e^x と 3^x の高さと傾きの 3 本比較、高さと傾きが一致する e^x の体験、正規分布の釣鐘カーブ、生点数から e の何乗を経て確率 95%・5% へ変わる 3 ステップ、まとめの 3 枚のカードを 5 つのシーンで表示します。',
    /* 厳密版（napier）の事例図鑑アイコンを遅延参照する（未登録なら null） */
    exGlyph: function (a, b, c, d, e) {
      return UNITS.napier && UNITS.napier.exGlyph ? UNITS.napier.exGlyph(a, b, c, d, e) : null;
    },
    steps: STEPS_NAPIER_STD,
    audioMs: STD_AUDIO_MS,
    prompts: NPS_PROMPTS,
    mathNotes: NPS_MATH_NOTES,
    missionGoals: NPS_MISSION_GOALS,
    draw: function () {
      if (S.nps1A > 0.01) nps1Draw(S.nps1A);
      if (S.nps2A > 0.01) nps2Draw(S.nps2A);
      if (S.nps3A > 0.01) nps3Draw(S.nps3A);
      if (S.nps4A > 0.01) nps4Draw(S.nps4A);
      if (S.nps5A > 0.01) nps5Draw(S.nps5A);
    },
    resetState: function () { npsResetAll(); },
    resetStep: function (st) { npsResetStep(st); },
    alphas: [
      ['nps1A', 'nps1AT'], ['nps2A', 'nps2AT'], ['nps3A', 'nps3AT'],
      ['nps4A', 'nps4AT'], ['nps5A', 'nps5AT']
    ]
  });
}());
