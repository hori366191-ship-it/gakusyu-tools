/* ================================================================== */
/* 単元07.5（標準版）「ネイピア数 e — 休まず変化し続ける自然界の基準」   */
/*   src/units/std-08-napier.js                                        */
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
    'nps1-bridge': 20730,
    'nps2-grow': 9732,
    'nps2-cool': 13956,
    'nps2-play': 8460,
    'nps3-why': 9588,
    'nps3-same': 15420,
    'nps3-play': 9636,
    'nps4-bell': 11484,
    'nps4-ai': 21732,
    'nps5-recap': 13140,
    'nps5-close': 9540,
  };

  /* 各ステップの設計尺（tick の進み具合を ms から決める） */
  var T1_DUR = [14300, 24100, 31100, 12500];
  var T2_DUR = [9500, 10000, 6500];
  var T3_DUR = [7500, 9500, 6500];
  var T4_DUR = [9500, 10000];
  var T5_DUR = [9500, 7500];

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
      text(label, cx, by + bh * 0.56, {
        size: Math.min(npsAs(), Math.max(9.5, w * 0.26)),
        color: C.ink, weight: 700, alpha: a, maxWidth: w - 4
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
  function nps1Tick(step, ms) {
    S.nps1Step = step;
    S.nps1Ms = ms;
    S.nps1P = clamp(ms / (T1_DUR[step] || 10000), 0, 1);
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
  function nps1DrinkDraw(a, ms) {
    var as = npsAs(), num = npsVal();
    var L = nps1Layout('パワードリンクを1本一気飲みすると？',
      '条件：1本を24時間かけて効かせると力が +100%（1倍→2倍）', a);
    var narrow = L.narrow;
    var w = L.x1 - L.x0, h = L.y1 - L.y0;
    var pDrink = easeOutCubic(npsRamp(ms, 900, 4200));
    var pGrow = easeOutCubic(npsRamp(ms, 4600, 8800));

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
    var ansA = npsRamp(ms, 7600, 9200);
    if (ansA > 0.01) {
      npsChip(gx0 + gw * 0.45, L.y1 - as * 0.9, Math.min(gw, w * (narrow ? 0.54 : 0.44)),
        Math.max(26, num * 1.9), '1 + 1 = 2.00倍', {
          alpha: a * ansA, color: C.indigo, stroke: C.indigo, size: num
        });
    }
  }

  /* Step 1：半分ずつ2回に分ける（1.5 × 1.5 = 2.25倍） */
  function nps1HalfDraw(a, ms) {
    var as = npsAs(), num = npsVal();
    var L = nps1Layout('半分ずつ12時間おきに2回に分けると、2.25倍に増える！',
      '条件：1本を半分ずつ、12時間おきに2回に分けて飲む（+50% × 2回）', a);
    var narrow = L.narrow;
    var w = L.x1 - L.x0, h = L.y1 - L.y0;
    var p1 = easeOutCubic(npsRamp(ms, 1500, 5200));
    var p2 = easeOutCubic(npsRamp(ms, 6800, 11800));
    var pBonus = easeOutCubic(npsRamp(ms, 10200, 13800));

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
    npsSmall('12時間後：1.0 × 1.5 = 1.50倍', gx0, ys[1] - as * 0.85, a * (0.3 + 0.7 * p1), {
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
    npsSmall('24時間後：1.5 × 1.5 = 2.25倍', gx0, ys[2] - as * 0.85, a * (0.25 + 0.75 * p2), {
      align: 'left', color: C.verm, maxWidth: gw
    });
    npsRoundBar(gx0, ys[2], 1.0 * scale, barH, 5, 'rgba(34,34,34,.14)', C.ink, a);
    npsRoundBar(gx0 + 1.0 * scale, ys[2], 0.5 * scale * Math.max(p1, p2), barH, 5,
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
      text('+0.25', bxBonus + bwBonus / 2, ys[2] + barH / 2, {
        size: narrow ? Math.max(8.5, as * 0.78) : Math.max(9.5, as * 0.92),
        allowTiny: narrow,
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
  function nps1SplitDraw(a, ms) {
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

    /* 天井 e の破線（ラベルは左の空きスペースへ置き、右端の棒の数値と重ねない） */
    var pCeil = easeOutCubic(npsRamp(ms, 9000, 13000));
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

    /* 6本の棒グラフ（n=1,2,3,10,100,1000） */
    var slot = (x1 - x0) / ns.length;
    var bw = slot * 0.56;
    for (i = 0; i < ns.length; i++) {
      var val = Math.pow(1 + 1 / ns[i], ns[i]);
      var pBar = easeOutCubic(npsRamp(ms, 700 + i * 1600, 2100 + i * 1600));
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
        /* 中：タイトル */
        text(titles[i], nCx + nCardW / 2, nCy + nCardH * 0.62, {
          size: 11, weight: 700, alpha: nA, maxWidth: nCardW - 8
        });
        /* 下：サブ */
        text(subs[i], nCx + nCardW / 2, nCy + nCardH * 0.84, {
          size: 9.5, alpha: nA * 0.9, color: C.light, maxWidth: nCardW - 8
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
      : ['難しい数式はあとで大丈夫：e は「休みない変化のものさし」'], a * 0.9);
  }

  function nps1Draw(a) {
    if (a <= 0.01) return;
    var step = S.nps1Step | 0;
    var ms = S.nps1Ms || 0;
    if (step === 0) nps1DrinkDraw(a, ms);
    else if (step === 1) nps1HalfDraw(a, ms);
    else if (step === 2) nps1SplitDraw(a, ms);
    else nps1BridgeDraw(a, S.nps1P || 0);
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
  function nps2Tick(step, ms) {
    S.nps2Step = step;
    S.nps2P = clamp(ms / (T2_DUR[step] || 9500), 0, 1);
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

    /* 均等な時間ごとの点（後半ほど増分が大きい） */
    var pts = [], u, yv;
    for (i = 0; i <= 48; i++) {
      u = (i / 48) * grow;
      yv = (Math.exp(2.6 * u) - 1) / (Math.exp(2.6) - 1);
      pts.push([lerp(x0, x1, u), yOf(yv)]);
    }
    if (pts.length >= 2) {
      inkPts(pts, { color: C.verm, width: Math.max(1.9, 2.3 * f), jitter: 0.22, seed: 862, alpha: a });
    }
    for (i = 0; i <= 4; i++) {
      u = i / 4;
      if (u > grow + 0.004) break;
      var xx = lerp(x0, x1, u);
      var yy = yOf((Math.exp(2.6 * u) - 1) / (Math.exp(2.6) - 1));
      inkPts([[xx, yBot], [xx, yy]], {
        color: C.light, width: 1, jitter: 0.1, seed: 863 + i, alpha: a * 0.55, dash: [3, 4]
      });
      npsDot(xx, yy, Math.max(2.2, 2.8 * f), C.verm, a);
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
      npsCaption(narrow ? ['目標との差が大きいほど', '速く近づく'] : ['目標との差が大きいほど、速く近づいていく'], a * 0.92);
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
  function nps3Tick(step, ms) {
    S.nps3Step = step;
    S.nps3P = clamp(ms / (T3_DUR[step] || 9500), 0, 1);
  }

  function nps3WhyDraw(a, p) {
    var narrow = W < 620;
    var as = npsAs(), ns = npsVal(), f = fx();
    var hb = npsHeading('なぜ 2 や 10 でなく 2.718 なの？', a * 0.95, H * 0.055);
    var rows = [
      { name: '2^x', h: '2.00', s: '1.39', col: C.indigo },
      { name: 'e^x', h: '2.72', s: '2.72', col: C.verm },
      { name: '3^x', h: '3.00', s: '3.30', col: C.ink }
    ];
    var cxName = W * (narrow ? 0.24 : 0.29);
    var cxH = W * (narrow ? 0.56 : 0.60);
    var cxS = W * (narrow ? 0.82 : 0.80);
    var yHead = Math.max(hb + H * 0.08, H * (narrow ? 0.30 : 0.31));
    var rowH = H * (narrow ? 0.115 : 0.115);
    var i;

    text('関数', cxName, yHead, { size: as, weight: 700, color: C.light, alpha: a, maxWidth: W * 0.2 });
    text('高さ', cxH, yHead, { size: as, weight: 700, color: C.light, alpha: a, maxWidth: W * 0.2 });
    text('傾き', cxS, yHead, { size: as, weight: 700, color: C.light, alpha: a, maxWidth: W * 0.2 });
    inkPts([[W * 0.10, yHead + as * 1.1], [W * 0.90, yHead + as * 1.1]], {
      color: C.ink, width: 1, jitter: 0.12, seed: 901, alpha: a * 0.35
    });

    for (i = 0; i < 3; i++) {
      var rv = npsCue(p, 0.10 + i * 0.16, 0.30 + i * 0.16);
      if (rv <= 0.01) continue;
      var y = yHead + as * 2.0 + i * rowH;
      if (i === 1) {
        ctx.save();
        ctx.globalAlpha = a * rv * 0.14;
        ctx.fillStyle = C.verm;
        roundRectPath(W * 0.08, y - rowH * 0.34, W * 0.84, rowH * 0.72, Math.min(10, W * 0.02));
        ctx.fill();
        ctx.restore();
      }
      text(rows[i].name, cxName, y, {
        size: ns, color: rows[i].col, weight: 700, alpha: a * rv, maxWidth: W * 0.3
      });
      text(rows[i].h, cxH, y, {
        size: ns, color: rows[i].col, weight: 700, alpha: a * rv, maxWidth: W * 0.25
      });
      text(rows[i].s, cxS, y, {
        size: ns, color: rows[i].col, weight: 700, alpha: a * rv, maxWidth: W * 0.25
      });
    }

    var note = npsCue(p, 0.55, 0.9);
    text(narrow ? 'x=1 のときの高さと傾き' : 'x = 1 のときの高さと、その点の傾き',
      W / 2, H * 0.78, { size: as, color: C.light, alpha: a * note, maxWidth: W * 0.9 });
    text('高さと傾きがそろうのは、e^x だけ', W / 2, H * 0.84, {
      size: Math.max(16, 13.5 * fx()), weight: 700, alpha: a * note, maxWidth: W * 0.94
    });
    if (hb < 0) return;
    npsCaption(['だから科学や工学の式は、e を使うと一番シンプルに書ける'], a * 0.9);
  }

  function nps3CompareDraw(a, p) {
    var narrow = W < 620;
    var as = npsAs(), ns = npsVal(), f = fx();
    var hb = npsHeading('どの関数が「高さ＝傾き」になる？', a * 0.95, H * 0.055);
    var x0 = W * (narrow ? 0.16 : 0.18);
    var x1 = Math.min(W * 0.90, npsRight());
    var yTop = Math.max(hb + H * 0.06, H * (narrow ? 0.28 : 0.26));
    var yBot = H * (narrow ? 0.78 : 0.80);
    var xMin = -1, xMax = 1.6, yMax = 5.4;
    var i, j;
    function xOf(xv) { return lerp(x0, x1, (xv - xMin) / (xMax - xMin)); }
    function yOf(yv) { return yBot - (yv / yMax) * (yBot - yTop); }

    npsAxes(x0, yTop, x1, yBot, a, 911);
    inkPts([[xOf(0), yTop], [xOf(0), yBot]], {
      color: C.ink, width: 1, jitter: 0.12, seed: 912, alpha: a * 0.25
    });

    var funcs = [
      { b: 2, col: C.indigo, lab: '2^x' },
      { b: Math.E, col: C.verm, lab: 'e^x' },
      { b: 3, col: C.ink, lab: '3^x' }
    ];
    var rev = easeInOutCubic(npsCue(p, 0.05, 0.65));
    for (j = 0; j < funcs.length; j++) {
      var fn = funcs[j], pts = [], xv, yv;
      for (i = 0; i <= 60; i++) {
        xv = lerp(xMin, xMax, i / 60);
        yv = Math.pow(fn.b, xv);
        if (yv > yMax) break;
        pts.push([xOf(xv), yOf(yv)]);
      }
      if (pts.length >= 2) {
        var lim = Math.max(2, Math.round(pts.length * rev));
        inkPts(pts.slice(0, lim), {
          color: fn.col, width: Math.max(1.7, (fn.b === Math.E ? 2.3 : 1.8) * f),
          jitter: 0.2, seed: 913 + j, alpha: a
        });
      }
      /* 右端のラベル */
      var xl = xMax;
      var yl = Math.pow(fn.b, xl);
      if (yl <= yMax) {
        text(fn.lab, xOf(xl) - as * 0.2, yOf(yl) - as * 1.0, {
          size: ns, align: 'right', color: fn.col, weight: 700, alpha: a * rev, maxWidth: W * 0.2
        });
      }
    }

    /* x=1 の接線 */
    if (rev > 0.3) {
      var ra = a * npsCue(p, 0.45, 0.85);
      for (j = 0; j < funcs.length; j++) {
        var f2 = funcs[j];
        var y1 = Math.pow(f2.b, 1);
        var sl = Math.log(f2.b) * y1;
        var xa = 0.62, xb = 1.34;
        inkPts([[xOf(xa), yOf(y1 - sl * (1 - xa))], [xOf(xb), yOf(y1 + sl * (xb - 1))]], {
          color: f2.col, width: Math.max(1.2, 1.5 * f), jitter: 0.16, seed: 920 + j,
          alpha: ra * 0.9, dash: [5, 4]
        });
        npsDot(xOf(1), yOf(y1), Math.max(2.2, 2.8 * f), f2.col, ra);
      }
    }

    npsTopStrip(['x = 1 で、e^x は 高さ 2.72・傾き 2.72（ぴったり一致）'],
      a * npsCue(p, 0.5, 0.9), Math.max(hb + npsVal() * 0.3, H * 0.16));
    npsCaption(narrow ? ['2^x や 3^x は高さと傾きがずれる', 'e だけは「今の量」にぴったり比例']
      : ['2^x や 3^x は高さと傾きがずれる — e だけは「今の量」にぴったり比例'], a * 0.92);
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
  function nps4Tick(step, ms) {
    S.nps4Step = step;
    S.nps4P = clamp(ms / (T4_DUR[step] || 9500), 0, 1);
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
    text(narrow ? 'テストの点・身長のばらつき' : 'テストの点や身長のばらつきが、この形になる',
      W / 2, H * 0.86, {
        size: Math.max(16, 13.5 * fx()), weight: 700, alpha: a * npsCue(p, 0.4, 0.8), maxWidth: W * 0.94
      });
    if (hb < 0) return;
    npsCaption(['釣鐘型の式の真ん中にも、e が登場する'], a * 0.9);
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

  function nps4AiDraw(a, p) {
    var narrow = W < 620;
    var as = npsAs(), ns = npsVal(), f = fx();
    var hb = npsHeading('AI の「94%・6%」の裏側にも e', a * 0.95, H * 0.055);
    var s1 = 3.0, s2 = 0.25;
    var e1 = Math.exp(s1), e2 = Math.exp(s2);
    var p1 = e1 / (e1 + e2), p2 = e2 / (e1 + e2);
    var mix = easeInOutCubic(npsCue(p, 0.35, 0.8));

    var panelW = narrow ? W * 0.84 : W * 0.40;
    var lx = narrow ? W * 0.08 : W * 0.05;
    var rx = narrow ? W * 0.08 : W * 0.55;
    var ly = narrow ? H * 0.27 : H * 0.30;
    var ry = narrow ? H * 0.62 : H * 0.30;
    var rowGap = narrow ? H * 0.075 : H * 0.10;
    var i;

    function panelFrame(x, y, w, title, alpha) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = 'rgba(34,34,34,0.22)';
      ctx.lineWidth = Math.max(1, 1.1 * f);
      roundRectPath(x, y - H * 0.055, w, H * 0.235, Math.min(10, W * 0.02));
      ctx.stroke();
      ctx.restore();
      text(title, x + w * 0.5, y - H * 0.025, {
        size: Math.max(14, ns), weight: 700, alpha: alpha, maxWidth: w * 0.9
      });
    }

    /* 左：生スコア */
    panelFrame(lx, ly, panelW, 'AI の生スコア', a * npsCue(p, 0.03, 0.25));
    npsAiRow(lx + panelW * 0.05, ly + as * 1.2, panelW * 0.90, '猫', s1 / s1, '3.00', C.indigo,
      a * npsCue(p, 0.05, 0.30));
    npsAiRow(lx + panelW * 0.05, ly + as * 1.2 + rowGap, panelW * 0.90, '犬', s2 / s1, '0.25', C.light,
      a * npsCue(p, 0.10, 0.35));

    /* 変換の矢印 */
    var arrowA = a * npsCue(p, 0.28, 0.5);
    if (narrow) {
      var mx = W * 0.5, ay0 = ly + H * 0.215, ay1 = ry - H * 0.075;
      lineWithArrow(mx, ay0, mx, ay1, C.verm, Math.max(1.4, 1.8 * f), arrowA);
      text('e の力で変換', mx + as * 0.7, (ay0 + ay1) * 0.5, {
        size: as, align: 'left', color: C.verm, weight: 700, alpha: arrowA, maxWidth: W * 0.4
      });
    } else {
      var ay = ly + H * 0.06, ax0 = lx + panelW + W * 0.01, ax1 = rx - W * 0.01;
      lineWithArrow(ax0, ay, ax1, ay, C.verm, Math.max(1.4, 1.8 * f), arrowA);
      text('e の力で変換', (ax0 + ax1) * 0.5, ay - as * 1.6, {
        size: as, color: C.verm, weight: 700, alpha: arrowA, maxWidth: W * 0.2
      });
    }

    /* 右：確率（%） */
    var panelA = a * npsCue(p, 0.35, 0.6);
    panelFrame(rx, ry, panelW, '候補の確率（合計100%）', panelA);
    npsAiRow(rx + panelW * 0.05, ry + as * 1.2, panelW * 0.90, '猫',
      p1 * mix, Math.round(p1 * 100) + '%', C.verm, panelA * mix);
    npsAiRow(rx + panelW * 0.05, ry + as * 1.2 + rowGap, panelW * 0.90, '犬',
      p2 * mix, Math.round(p2 * 100) + '%', C.indigo, panelA * mix);

    text(narrow ? '合計がいつも100%になるよう変換' : 'スコアの差を、合計100%のメリハリある確率へ',
      W / 2, H * (narrow ? 0.87 : 0.88), {
        size: Math.max(16, 13.5 * fx()), weight: 700, alpha: a * npsCue(p, 0.5, 0.9), maxWidth: W * 0.94
      });
    if (hb < 0) return;
    npsCaption(narrow ? ['この変換の名前が', 'ソフトマックス関数'] : ['この「e で変換する」仕組みが、ソフトマックス関数'], a * 0.9);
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
  function nps5Enter(step) {
    npsEnter(5);
    nps5Reset();
    S.nps5Step = step;
    S.nps5P = 0;
  }
  function nps5Tick(step, ms) {
    S.nps5Step = step;
    S.nps5P = clamp(ms / (T5_DUR[step] || 9500), 0, 1);
  }

  function nps5RecapDraw(a, p) {
    var narrow = W < 620;
    var hb = npsHeading('3つの場面、1つの数 e', a * 0.95, H * 0.06);
    var i;
    var titles = ['成長と冷却', '変化の法則', 'データとAI'];
    var subs = ['e^(kt) のカーブ', '傾き＝高さ', '釣鐘と確率'];
    if (narrow) {
      var cw = W * 0.86, chh = H * 0.135, gap = H * 0.026;
      var y0 = Math.max(hb + H * 0.04, H * 0.27);
      for (i = 0; i < 3; i++) {
        npsCard(W * 0.07, y0 + i * (chh + gap), cw, chh, titles[i], subs[i], i === 0 ? 0 : (i === 1 ? 3 : 4),
          a * npsCue(p, 0.10 + i * 0.16, 0.34 + i * 0.16));
      }
    } else {
      var gapX = W * 0.018;
      var cardW = (W * 0.86 - gapX * 2) / 3;
      var cardH = H * 0.34;
      var cy0 = Math.max(hb + H * 0.05, H * 0.31);
      for (i = 0; i < 3; i++) {
        npsCard(W * 0.07 + i * (cardW + gapX), cy0, cardW, cardH, titles[i], subs[i],
          i === 0 ? 0 : (i === 1 ? 3 : 4), a * npsCue(p, 0.10 + i * 0.16, 0.34 + i * 0.16));
      }
    }
    npsCaption(['生き物の成長も、コーヒーの冷却も、AI の確率判断も'], a * npsCue(p, 0.5, 0.85) * 0.92);
  }

  function nps5CloseDraw(a, p) {
    var narrow = W < 620;
    var as = npsAs(), ns = npsVal(), f = fx();
    var hb = npsHeading('連続する変化を、一番シンプルに表す数', a * 0.95, H * 0.07);
    var cx = W * 0.5;
    var eSize = Math.max(narrow ? 52 : 64, 86 * f);
    var reveal = easeInOutCubic(npsCue(p, 0.05, 0.6));

    text('e', cx, H * (narrow ? 0.40 : 0.41), {
      size: eSize, weight: 700, color: C.verm, alpha: a * reveal, maxWidth: W * 0.5
    });
    text('≒ 2.718', cx, H * (narrow ? 0.55 : 0.55), {
      size: Math.max(20, 26 * f), weight: 700, alpha: a * npsCue(p, 0.25, 0.65), maxWidth: W * 0.8
    });

    var tags = ['休まず増える', '休まず減る', '確率で選ぶ'];
    var tagY = H * (narrow ? 0.68 : 0.69);
    var i, tw = W * (narrow ? 0.28 : 0.19);
    var gap = W * 0.02;
    var totalW = tw * 3 + gap * 2;
    var sx = cx - totalW / 2;
    for (i = 0; i < 3; i++) {
      var ta = a * npsCue(p, 0.45 + i * 0.10, 0.70 + i * 0.10);
      var tx = sx + i * (tw + gap);
      ctx.save();
      ctx.globalAlpha = ta;
      ctx.strokeStyle = 'rgba(34,34,34,0.28)';
      ctx.lineWidth = Math.max(1, 1.1 * f);
      roundRectPath(tx, tagY - as * 1.1, tw, as * 2.2, Math.min(9, tw * 0.12));
      ctx.stroke();
      ctx.restore();
      text(tags[i], tx + tw / 2, tagY, {
        size: as, alpha: ta, maxWidth: tw * 0.9
      });
    }

    text('一瞬も止まらず変化し続ける世界の、特別な数', W / 2, H * (narrow ? 0.80 : 0.81), {
      size: Math.max(16, 13.5 * f), weight: 700,
      alpha: a * npsCue(p, 0.55, 0.9), maxWidth: W * 0.94
    });
    npsCaption(narrow ? ['詳しい計算は、これから学べば大丈夫']
      : ['詳しい計算の仕方は、これから学べば大丈夫'], a * 0.9);
    if (hb < 0 || ns < 0) return;
  }

  function nps5Draw(a) {
    if (a <= 0.01) return;
    var step = S.nps5Step | 0;
    var p = S.nps5P || 0;
    if (step === 0) nps5RecapDraw(a, p);
    else nps5CloseDraw(a, p);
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
      id: 'nps1-drink', unit: 'napier_std', scene: 1, dur: 12000, voiceAt: 0.3,
      speech: '一本飲んで二十四時間たつと、力が二倍になる不思議なパワードリンクを想像してみましょう。一本を一気に飲むと、二十四時間後の力は一たす一でちょうど二倍になります。',
      enter: function () { nps1Enter(0); },
      tick: function (p, ms) { nps1Tick(0, ms); }
    },
    {
      id: 'nps1-half', unit: 'napier_std', scene: 1, dur: 17000, voiceAt: 0.3,
      speech: 'では、これを半分ずつ、十二時間おきに二回に分けて飲んだらどうなるでしょう。最初の半分で、十二時間後に力は一・五倍。残りの半分で、次の十二時間後にはその一・五倍になるため、一・五かける一・五で二・二五倍になります。飲む量は同じ一本ぶんなのに、分けて飲むだけでお得になるんです。',
      enter: function () { nps1Enter(1); },
      tick: function (p, ms) { nps1Tick(1, ms); }
    },
    {
      id: 'nps1-split', unit: 'napier_std', scene: 1, dur: 18000, voiceAt: 0.3,
      speech: 'では、八時間おきに三回、一時間おきに二十四回、さらには点滴のように一秒おきに少しずつと、どんどん細かく分けて飲んだら、力は無限に増えるでしょうか。実はそうならず、二・三七、二・五九、二・七一七と増え方がだんだん緩やかになり、二・七一八二八という不思議な天井にピタリと落ち着きます。これがネイピア数 e です。',
      enter: function () { nps1Enter(2); },
      tick: function (p, ms) { nps1Tick(2, ms); }
    },
    {
      id: 'nps1-bridge', unit: 'napier_std', scene: 1, dur: 12500, voiceAt: 0.25,
      speech: '点滴のように、増えた分にもまた一瞬ごとに効果が乗っていく。実はこれ、銀行の複利や細菌の増殖とまったく同じ仕組みです。難しい数式はあとで大丈夫。ネイピア数イーは「今の量に応じて、一瞬も休まず変化し続ける世界のものさし」なんです。',
      enter: function () { nps1Enter(3); },
      tick: function (p, ms) { nps1Tick(3, ms); }
    },
    /* ---- Scene 2：休まず増える・休まず冷めるカーブ ---- */
    {
      id: 'nps2-grow', unit: 'napier_std', scene: 2, dur: 9500, voiceAt: 0.25,
      speech: '細菌の増殖や連続する複利のように「いま多いほど速く増える」現象は、すべてイーを使った同じカーブで表せます。',
      enter: function () { nps2Enter(0); },
      tick: function (p, ms) { nps2Tick(0, ms); }
    },
    {
      id: 'nps2-cool', unit: 'napier_std', scene: 2, dur: 10000, voiceAt: 0.25,
      speech: '逆に、熱いコーヒーが部屋で冷めていく様子や、スマホの充電、体から薬が抜ける速さのように「目標との差が大きいほど速く近づく」現象も、イーを逆向きにした同じカーブで表せるんです。',
      enter: function () { nps2Enter(1); },
      tick: function (p, ms) { nps2Tick(1, ms); }
    },
    {
      id: 'nps2-play', unit: 'napier_std', scene: 2, dur: 6500, voiceAt: 0.25,
      interactive: true, interactiveKind: 'nps_cool',
      speech: '冷める速さのスライダーを動かして、九十度のコーヒーが室温二十度へ近づく様子を、魔法瓶と紙コップで見比べてみましょう。',
      enter: function () { nps2Enter(2); },
      tick: function (p, ms) { nps2Tick(2, ms); }
    },
    /* ---- Scene 3：なぜ 2 や 10 でなく 2.718 なの？ ---- */
    {
      id: 'nps3-why', unit: 'napier_std', scene: 3, dur: 7500, voiceAt: 0.25,
      speech: 'でも、どうして科学や工学の式は、分かりやすい二や十ではなく、二・七一八なんて中途半端なイーを使うのでしょう。',
      enter: function () { nps3Enter(0); },
      tick: function (p, ms) { nps3Tick(0, ms); }
    },
    {
      id: 'nps3-same', unit: 'napier_std', scene: 3, dur: 9500, voiceAt: 0.25,
      speech: '実はイーのグラフだけは、どの場所を測っても「今の高さ」と「その瞬間の増える勢い、つまり傾き」が一ミリもズレずにぴったり一致します。だから方程式が一番シンプルに書けるんです。',
      enter: function () { nps3Enter(1); },
      tick: function (p, ms) { nps3Tick(1, ms); }
    },
    {
      id: 'nps3-play', unit: 'napier_std', scene: 3, dur: 6500, voiceAt: 0.25,
      interactive: true, interactiveKind: 'nps_x',
      speech: 'グラフ上の赤い点を左右に動かして、今の高さとその場所の傾きがどこでもぴったり同じ数字になるのを確かめてみましょう。',
      enter: function () { nps3Enter(2); },
      tick: function (p, ms) { nps3Tick(2, ms); }
    },
    /* ---- Scene 4：データのばらつきとAIの判断の裏側 ---- */
    {
      id: 'nps4-bell', unit: 'napier_std', scene: 4, dur: 9500, voiceAt: 0.25,
      speech: 'イーの活躍は成長や冷却だけではありません。テストの点数や身長のばらつきを表す釣鐘型のカーブも、イーの式でできています。',
      enter: function () { nps4Enter(0); },
      tick: function (p, ms) { nps4Tick(0, ms); }
    },
    {
      id: 'nps4-ai', unit: 'napier_std', scene: 4, dur: 11500, voiceAt: 0.25,
      speech: '画像認識AIや生成AIが計算した直後の点数は、マイナスも混じってそのままでは確率になっていません。そこでイーのべき乗に通すと全部プラスになり、しかも大きい点数ほどぐんと強調されて「猫九十四パーセント、犬六パーセント」のように合計百パーセントの分かりやすい確率へ変換できるんです。',
      enter: function () { nps4Enter(1); },
      tick: function (p, ms) { nps4Tick(1, ms); }
    },
    /* ---- Scene 5：まとめ ---- */
    {
      id: 'nps5-recap', unit: 'napier_std', scene: 5, dur: 9500, voiceAt: 0.25,
      speech: '生き物の成長やコーヒーの冷却も、一番シンプルな変化の法則も、データの釣鐘カーブやAIの確率判断も。すべて自然界の基準の数イーの力でした。',
      enter: function () { nps5Enter(0); },
      tick: function (p, ms) { nps5Tick(0, ms); }
    },
    {
      id: 'nps5-close', unit: 'napier_std', scene: 5, dur: 7500, voiceAt: 0.25,
      speech: '詳しい計算の仕方はこれから学べば大丈夫。ネイピア数イーは、一瞬も止まらず変化し続ける世界を読み解くための特別な数です。',
      enter: function () { nps5Enter(1); },
      tick: function (p, ms) { nps5Tick(1, ms); }
    }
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
      eqs: '(e^x)\' = e^x\n2^x の傾き = (ln 2) · 2^x ／ 3^x の傾き = (ln 3) · 3^x',
      body: '高さと傾きがぴったり一致するのは e^x だけ。だから変化の方程式が最もシンプルに書けます。'
    },
    4: {
      title: '釣鐘カーブと確率の変換',
      eqs: '正規分布：y = (1/√(2π)) e^(−x²/2)\nソフトマックス：pᵢ = e^(sᵢ) / Σ e^(sⱼ)',
      body: 'ばらつきの山も、AI がスコアを確率へ変える計算も、e の指数が主役です。'
    },
    5: {
      title: 'e のまとめ',
      eqs: 'e ≒ 2.71828…（自然対数の底）',
      body: '成長・冷却・確率まで、連続して変化する現象のいちばん自然なものさしが e です。'
    }
  };

  /* ================================================================== */
  /* ミッション（体験のお題）                                             */
  /* ================================================================== */
  var NPS_MISSION_GOALS = {
    nps_cool: {
      goal: 'お題：冷める速さを上げて、コーヒーを10分後に40℃以下まで冷やそう',
      clearText: 'クリア！速く冷めるほど、早く室温へ近づく！',
      check: function (v) { return v >= 0.14; }
    },
    nps_x: {
      goal: 'お題：点を動かして、高さと傾きがそろって 2.718 になる場所（x = 1）を探そう',
      clearText: 'クリア！x = 1 で 高さも傾きも 2.718 にそろった！',
      check: function (v) { return Math.abs(v - 1) <= 0.05; }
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
    title: 'ネイピア数 e — 休まず変化し続ける自然界の基準',
    short: 'ネイピア数 e',
    sub: '— 一瞬も休まず増減する世界の特別な数',
    sceneTitles: {
      1: 'パワードリンクでつかむ e の正体',
      2: '休まず増える・休まず冷めるカーブ',
      3: 'なぜ 2 や 10 でなく 2.718 なの？',
      4: 'データのばらつきとAIの判断の裏側',
      5: 'まとめ：連続する変化を一番シンプルに表す数'
    },
    total: 5,
    endTitle: '連続する変化を、一番シンプルに表す数',
    endText: '生き物の成長やコーヒーの冷却も、一番シンプルな変化の法則も、データの釣鐘カーブやAIの確率判断も。すべて自然界の基準の数イーの力でした。',
    canvasLabel: '紙に描いた手描き風のアニメーション。パワードリンクを一気飲み・半分ずつ・細かく分けて飲む導入と、天井 e に近づく棒グラフ、自然界のルールへの橋渡しカード、細菌の成長カーブ、コーヒーの冷却カーブ（魔法瓶と紙コップ）、高さと傾きが一致する e^x、正規分布の釣鐘カーブ、ソフトマックスでスコアが確率へ変わる様子、まとめの3枚のカードを5つのシーンで表示します。',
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
