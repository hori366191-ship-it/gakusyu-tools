/* ================================================================== */
/* 単元10「整数と暗号 — 「余り」が守るデジタル社会」(key: num)          */
/*   設計書: docs/数学は世の中でどのように使われるか 残り単元/10_ai.md  */
/*   状態はすべて S.nm* （resetState で毎回初期化する）                 */
/*   23ステップ / 6シーン / 体験3つ（nmg・nmb・nmr）                    */
/*   数値モデル・セリフ・dur / voiceAt は 10_ai.md（設計書）を正とする。 */
/* ================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------ */
  /* 音声の実測長（round(ファイルサイズ / 12) - 60 ms）                    */
  /*   audio/nemo/nm*.mp3 のサイズから算出。作り直したらここを更新する。   */
  /* ------------------------------------------------------------------ */
  var NM_AUDIO = {
    'nm1-clock': 8112, 'nm1-mod': 9120, 'nm1-barcode': 15480, 'nm1-isbn': 10512,
    'nm2-gcd': 11160, 'nm2-euclid': 19200, 'nm2-why': 13248, 'nm2-play': 7680,
    'nm3-bit': 18384, 'nm3-play': 6336, 'nm3-media': 18720, 'nm3-hex': 15528,
    'nm4-prime': 25320, 'nm4-rsa': 17400, 'nm4-play': 7320,
    'nm5-https': 9720, 'nm5-qr': 15480, 'nm5-hash': 19128,
    'nm6-recap': 13632, 'nm6-kinds-1': 16896, 'nm6-kinds-2': 9936,
    'nm6-many': 33384, 'nm6-close': 9936
  };

  /* 各ステップの設計尺（tick の進み具合を ms から決めるための定数） */
  var NM1_DUR = [8700, 9700, 16100, 11100];
  var NM2_DUR = [11800, 19800, 13800, 8300];
  var NM3_DUR = [19000, 6900, 19300, 16100];
  var NM4_DUR = [25900, 18000, 7900];
  var NM5_DUR = [10300, 16100, 19700];

  var TAU = Math.PI * 2;

  /* --- Scene 1 の固定データ（バーコード・ISBN） --------------------- */
  var NM1_BAR = [4, 9, 0, 1, 2, 3, 4];
  var NM1_BAR_BAD = 3;                  /* この桁を読み違える（1 → 2） */
  var NM1_ISBN = [9, 7, 8, 4, 0, 6, 5, 1, 9, 2, 4, 7];

  /* ================================================================== */
  /* 共通の小道具                                                        */
  /* ================================================================== */
  function nmNarrow() { return W < 620; }
  /* ステージの高さが足りない画面（スマホの横長ステージ）では、
     説明の行を減らし、図を優先する */
  function nmShort() { return H < 330; }

  /* ステージ内スライダーが出ている間は、その高さぶん下を空ける */
  function nmReserve() {
    return (typeof sliderReserve === 'function') ? sliderReserve() : 0;
  }
  function nmSafeRight(x) {
    return (typeof qSafeRight === 'function') ? qSafeRight(x) : x;
  }

  function nmBox() {
    var narrow = nmNarrow();
    return {
      narrow: narrow,
      x0: W * (narrow ? 0.075 : 0.09),
      x1: nmSafeRight(W * (narrow ? 0.925 : 0.93)),
      y0: H * (narrow ? 0.20 : 0.165),
      y1: H - Math.max(16, H * 0.065) - nmReserve()
    };
  }

  /* 文字サイズ（1280 で 軸11 / 数値14 / 見出し16 を下回らせない） */
  function nmAxisFs() {
    return nmNarrow() ? Math.max(9.5, 9.8 * fx()) : Math.max(11, 10.0 * fx());
  }
  function nmNumFs() {
    return nmNarrow() ? Math.max(11, 11.0 * fx()) : Math.max(14, 12.0 * fx());
  }
  function nmHeadSize(txt) {
    var base = Math.max(12, 13.6 * fx());
    var cap = 16;
    if (!txt) return Math.min(cap, base + 4);
    var fit = (W * 0.94) / Math.max(1, String(txt).length) * 0.96;
    return Math.max(11.5, Math.min(cap, Math.min(base + 4, fit)));
  }
  function nmLineW() { return Math.max(1.2, 1.4 * fx()); }
  function nmCue(p, a, b) { return clamp((p - a) / ((b - a) || 1), 0, 1); }

  /* 見出し（1行＋任意の2行目） */
  function nmTop(a, line1, line2) {
    var s1 = nmHeadSize(line1);
    var y1 = Math.max(s1 * 0.85, H * 0.062);
    text(line1, W / 2, y1, { size: s1, weight: 700, alpha: a, maxWidth: W * 0.94 });
    var y = y1 + s1 * 0.72;
    if (line2) {
      var as = nmAxisFs();
      text(line2, W / 2, y + as * 0.65, {
        size: as, color: C.light, alpha: a * 0.95, maxWidth: W * 0.94
      });
      y += as * 1.5;
    }
    return y;
  }

  /* 注記（1行） */
  function nmNote(str, x, y, a, opt) {
    opt = opt || {};
    text(str, x, y, {
      size: opt.size || nmAxisFs(),
      color: opt.color || C.light,
      alpha: a * (opt.alpha == null ? 1 : opt.alpha),
      align: opt.align || 'center',
      weight: opt.weight || 600,
      maxWidth: opt.maxWidth || W * 0.94
    });
  }

  /* 角丸カード（薄い紙色＋細い枠） */
  function nmCard(x, y, w, h, opt) {
    opt = opt || {};
    var a = opt.alpha == null ? 1 : opt.alpha;
    if (a <= 0.01 || w < 4 || h < 4) return;
    ctx.save();
    ctx.globalAlpha = a * 0.95;
    roundRectPath(x, y, w, h, Math.min(8, h * 0.16));
    ctx.fillStyle = opt.fill || '#FBF9F2';
    ctx.fill();
    ctx.strokeStyle = opt.hot ? 'rgba(217,78,65,.55)' : (opt.stroke || 'rgba(34,34,34,.20)');
    ctx.lineWidth = Math.max(1, 1.1 * fx());
    ctx.stroke();
    ctx.restore();
  }

  /* 角丸のチップ（数字1つを囲む） */
  function nmChip(cx, cy, w, h, label, opt) {
    opt = opt || {};
    var a = opt.alpha == null ? 1 : opt.alpha;
    if (a <= 0.01 || w < 2 || h < 2) return;
    ctx.save();
    ctx.globalAlpha = a;
    roundRectPath(cx - w / 2, cy - h / 2, w, h, Math.min(6, h * 0.28));
    ctx.fillStyle = opt.fill || '#FBF9F2';
    ctx.fill();
    ctx.strokeStyle = opt.stroke || 'rgba(34,34,34,.30)';
    ctx.lineWidth = Math.max(1, 1.1 * fx());
    ctx.stroke();
    ctx.restore();
    text(label, cx, cy + 0.5, {
      size: opt.size || nmNumFs(), color: opt.color || C.ink,
      weight: opt.weight || 700, alpha: a, maxWidth: Math.max(4, w - 4)
    });
  }

  function nmDot(x, y, r, color, a) {
    if (a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  function nmPoly(pts, a, opt) {
    if (!pts || pts.length < 2 || a <= 0.01) return;
    opt = opt || {};
    inkPts(pts, {
      color: opt.color || C.ink,
      width: opt.width || nmLineW(),
      jitter: opt.jitter == null ? 0.25 : opt.jitter,
      seed: opt.seed || 21,
      alpha: a,
      dash: opt.dash
    });
  }

  /* ================================================================== */
  /* 状態のリセット                                                      */
  /* ================================================================== */
  function nm1Reset() { S.nm1Step = 0; S.nm1Ms = 0; S.nm1P = 0; }
  function nm2Reset() { S.nm2Step = 0; S.nm2Ms = 0; S.nm2P = 0; }
  function nm3Reset() { S.nm3Step = 0; S.nm3Ms = 0; S.nm3P = 0; }
  function nm4Reset() { S.nm4Step = 0; S.nm4Ms = 0; S.nm4P = 0; }
  function nm5Reset() { S.nm5Step = 0; S.nm5Ms = 0; S.nm5P = 0; }

  function nmResetAll() {
    S.nm1A = 0; S.nm1AT = 0; S.nm2A = 0; S.nm2AT = 0;
    S.nm3A = 0; S.nm3AT = 0; S.nm4A = 0; S.nm4AT = 0;
    S.nm5A = 0; S.nm5AT = 0; S.nm6A = 0; S.nm6AT = 0;
    nm1Reset(); nm2Reset(); nm3Reset(); nm4Reset(); nm5Reset();
  }

  /* シーン別のアルファは、どのステップの enter でも全シーン分を決め直す */
  function nmEnter(n) {
    S.nm1AT = (n === 1) ? 1 : 0;
    S.nm2AT = (n === 2) ? 1 : 0;
    S.nm3AT = (n === 3) ? 1 : 0;
    S.nm4AT = (n === 4) ? 1 : 0;
    S.nm5AT = (n === 5) ? 1 : 0;
    S.nm6AT = (n === 6) ? 1 : 0;
  }

  function nmE1(s) { nmEnter(1); nm1Reset(); S.nm1Step = s; }
  function nmT1(s, ms) { S.nm1Step = s; S.nm1Ms = ms; S.nm1P = clamp(ms / NM1_DUR[s], 0, 1); }
  function nmE2(s) { nmEnter(2); nm2Reset(); S.nm2Step = s; }
  function nmT2(s, ms) { S.nm2Step = s; S.nm2Ms = ms; S.nm2P = clamp(ms / NM2_DUR[s], 0, 1); }
  function nmE3(s) { nmEnter(3); nm3Reset(); S.nm3Step = s; }
  function nmT3(s, ms) { S.nm3Step = s; S.nm3Ms = ms; S.nm3P = clamp(ms / NM3_DUR[s], 0, 1); }
  function nmE4(s) { nmEnter(4); nm4Reset(); S.nm4Step = s; }
  function nmT4(s, ms) { S.nm4Step = s; S.nm4Ms = ms; S.nm4P = clamp(ms / NM4_DUR[s], 0, 1); }
  function nmE5(s) { nmEnter(5); nm5Reset(); S.nm5Step = s; }
  function nmT5(s, ms) { S.nm5Step = s; S.nm5Ms = ms; S.nm5P = clamp(ms / NM5_DUR[s], 0, 1); }

  /* ================================================================== */
  /* Scene 1：時計の算数「余り」がミスを見つける                          */
  /* ================================================================== */
  function nm1ClockGeo() {
    var b = nmBox();
    var narrow = b.narrow;
    var short = nmShort();
    var R = short
      ? Math.min(W * 0.20, H * 0.30)
      : Math.min(W * (narrow ? 0.30 : 0.145), H * (narrow ? 0.19 : 0.235));
    return {
      b: b, R: R, short: short,
      cx: W * (short ? 0.26 : (narrow ? 0.5 : 0.30)),
      cy: b.y0 + (b.y1 - b.y0) * (short ? 0.55 : (narrow ? 0.34 : 0.44))
    };
  }
  function nmHourAng(h) { return (h / 12) * TAU - Math.PI / 2; }

  function nm1DrawClock(a) {
    var g = nm1ClockGeo(), b = g.b, f = fx();
    var p = S.nm1P || 0;
    var as = nmAxisFs(), num = nmNumFs();
    var i, ang, x, y;
    var hNow = 10 + 5 * easeInOutCubic(clamp(p * 1.1, 0, 1));

    nmTop(a, '時計の算数「余り」', '10時から5時間後は、15時ではなく3時');

    /* 文字盤 */
    ctx.save();
    ctx.globalAlpha = a * 0.9;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = Math.max(1.4, 1.7 * f);
    ctx.beginPath();
    ctx.arc(g.cx, g.cy, g.R, 0, TAU);
    ctx.stroke();
    ctx.restore();
    for (i = 0; i < 12; i++) {
      ang = nmHourAng(i);
      x = g.cx + Math.cos(ang) * g.R * 0.90;
      y = g.cy + Math.sin(ang) * g.R * 0.90;
      nmPoly([[x, y], [g.cx + Math.cos(ang) * g.R * 0.98, g.cy + Math.sin(ang) * g.R * 0.98]], a * 0.6,
        { width: 1, seed: 40 + i, jitter: 0 });
    }
    for (i = 1; i <= 12; i++) {
      if (g.short && i !== 12 && i !== 3 && i !== 6 && i !== 9) continue;
      ang = nmHourAng(i % 12);
      x = g.cx + Math.cos(ang) * g.R * 0.79;
      y = g.cy + Math.sin(ang) * g.R * 0.79;
      text(String(i), x, y, {
        size: Math.max(9.5, Math.min(num * 0.9, g.R * 0.24)), alpha: a * 0.9,
        color: i === 3 ? C.verm : C.ink, weight: 700, maxWidth: g.R * 0.5
      });
    }
    /* 進んだ道すじ（10 → 15） */
    var arcPts = [];
    var steps = 26;
    for (i = 0; i <= steps; i++) {
      ang = nmHourAng(10 + (hNow - 10) * i / steps);
      arcPts.push([g.cx + Math.cos(ang) * g.R * 0.70, g.cy + Math.sin(ang) * g.R * 0.70]);
    }
    if (arcPts.length > 1) {
      nmPoly(arcPts, a * 0.85, { color: C.verm, width: Math.max(1.6, 2.0 * f), seed: 61, jitter: 0.2 });
    }
    /* 針 */
    ang = nmHourAng(hNow);
    nmPoly([[g.cx, g.cy], [g.cx + Math.cos(ang) * g.R * 0.66, g.cy + Math.sin(ang) * g.R * 0.66]],
      a, { color: C.verm, width: Math.max(2.2, 2.8 * f), seed: 62, jitter: 0.2 });
    nmDot(g.cx, g.cy, Math.max(2.4, 3.0 * f), C.ink, a);

    /* 式（広い画面は右、狭い画面は下） */
    var eq = ['10時 + 5時間 = 15時', '15 を 12 で割った余り ＝ 3時'];
    var note1 = '短針は、12で割った余りの位置で止まる';
    var note2 = '15 ÷ 12 = 1 あまり 3 ／ 余り 0 は 12時';
    if (g.short) {
      /* 高さが足りない画面：時計の右に2行だけ置く */
      var sx2 = W * 0.55, sw2 = b.x1 - sx2;
      text('10時 + 5時間 = 15時', sx2 + sw2 / 2, g.cy - as * 1.6, {
        size: Math.min(num, 12), weight: 700, alpha: a, maxWidth: sw2
      });
      text('15 ÷ 12 ＝ 余り 3時', sx2 + sw2 / 2, g.cy, {
        size: Math.min(num, 12), weight: 700, color: C.verm,
        alpha: a * clamp((p - 0.4) * 4, 0, 1), maxWidth: sw2
      });
      nmNote('12で割った余りが、時計の位置', sx2 + sw2 / 2, g.cy + as * 1.7, a * 0.9,
        { size: as, maxWidth: sw2 });
      nmNote('15 − 12 = 3', sx2 + sw2 / 2, g.cy + as * 3.1, a * 0.9,
        { size: as, maxWidth: sw2 });
    } else if (b.narrow) {
      var cy = Math.min(b.y1 - as * 3.4, g.cy + g.R + as * 2.6);
      pill(eq, W / 2, cy, { size: num, alpha: a * clamp((p - 0.45) * 4, 0, 1), maxW: W * 0.9, border: 'rgba(43,91,132,.35)' });
      nmNote(note1, W / 2, cy + num * 1.9, a * 0.9, { size: as, maxWidth: W * 0.92 });
      nmNote(note2, W / 2, cy + num * 2.9, a * 0.9, { size: as, maxWidth: W * 0.92 });
    } else {
      var rx = W * 0.575, rw = b.x1 - rx;
      nmCard(rx, b.y0 + (b.y1 - b.y0) * 0.18, rw, H * 0.20, { alpha: a * clamp((p - 0.3) * 3, 0, 1) });
      text(eq[0], rx + rw / 2, b.y0 + (b.y1 - b.y0) * 0.18 + H * 0.067, {
        size: num, weight: 700, alpha: a * clamp((p - 0.35) * 3, 0, 1), maxWidth: rw * 0.9
      });
      text(eq[1], rx + rw / 2, b.y0 + (b.y1 - b.y0) * 0.18 + H * 0.135, {
        size: num, weight: 700, color: C.verm, alpha: a * clamp((p - 0.5) * 3, 0, 1), maxWidth: rw * 0.9
      });
      nmNote(note1, rx + rw / 2, b.y0 + (b.y1 - b.y0) * 0.52, a * 0.95,
        { size: as, maxWidth: rw });
      nmNote(note2, rx + rw / 2, b.y0 + (b.y1 - b.y0) * 0.60, a * 0.9,
        { size: as, maxWidth: rw });
      nmNote('どんなに大きくても、余りだけを見れば同じ', rx + rw / 2, b.y0 + (b.y1 - b.y0) * 0.70,
        a * clamp((p - 0.62) * 3, 0, 1), { size: as, maxWidth: rw, color: C.ink });
    }
    if (p < -1) return;
  }

  /* 1〜21 を余り 0/1/2 のレーンへ */
  function nm1DrawMod(a) {
    var b = nmBox(), p = S.nm1P || 0;
    var as = nmAxisFs(), num = nmNumFs();
    var lanes = ['余り 0', '余り 1', '余り 2'], r, i, n;
    var rows = 3;
    var top = b.y0 + Math.max(as * 2.0, (b.y1 - b.y0) * 0.14);
    var rowH = (b.y1 - top) / rows;
    var labelW = Math.min(W * (nmNarrow() ? 0.22 : 0.15), 108);
    var laneX0 = b.x0 + labelW;
    var laneX1 = b.x1;
    var chipW = Math.min((laneX1 - laneX0 - 6 * 6) / 7, 48);
    var chipH = Math.min(chipW * 0.86, rowH * 0.46);

    nmTop(a, '余りでグループ分け＝合同式（mod）', '1〜21 を、3で割った余りごとに並べる');

    for (r = 0; r < rows; r++) {
      var cy = top + rowH * (r + 0.5);
      nmPoly([[laneX0 - 6, cy + rowH * 0.30], [laneX1, cy + rowH * 0.30]], a * 0.5,
        { width: 1, seed: 70 + r, jitter: 0.1 });
      text(lanes[r], b.x0, cy, {
        size: as, align: 'left', weight: 700, alpha: a * 0.95,
        color: r === 0 ? C.indigo : C.ink, maxWidth: labelW - 4
      });
      var uniq = 0;
      for (n = 1; n <= 21; n++) {
        if (n % 3 !== r) continue;
        var cue = 0.04 + (n / 22) * 0.82;
        var rv = clamp((p - cue) * 6, 0, 1);
        var cx = laneX0 + chipW * 0.5 + 4 + uniq * (chipW + 6);
        if (rv > 0.01) {
          nmChip(cx, cy, chipW, chipH, String(n), {
            alpha: a * rv, size: Math.min(num, Math.max(10, chipW * 0.42)),
            stroke: r === 0 ? 'rgba(43,91,132,.45)' : 'rgba(34,34,34,.30)',
            color: r === 0 ? C.indigo : C.ink
          });
        }
        uniq++;
      }
    }
    if (p > 0.5) {
      var la = clamp((p - 0.5) * 3, 0, 1);
      nmNote('同じ余りの数は同じグループ（例：4 と 7 は3で割った余りが同じ1 → 合同式で 4 ≡ 7 (mod 3)）',
        b.x0 + (b.x1 - b.x0) / 2, b.y1 - as * 0.4, a * la,
        { size: as, maxWidth: b.x1 - b.x0, color: C.ink });
    }
  }

  /* 単純な縞（バーコードの見た目） */
  function nm1Bars(x, y, w, h, a, badIdx) {
    var n = 8, cw = w / n, i, j;
    for (i = 0; i < n; i++) {
      for (j = 0; j < 4; j++) {
        var bw = cw * (0.07 + 0.09 * rnd(i * 9 + j * 3 + 1));
        var bx = x + i * cw + cw * (0.10 + j * 0.24);
        ctx.save();
        ctx.globalAlpha = a * (badIdx === i ? 0.55 : 0.92);
        ctx.fillStyle = badIdx === i ? C.verm : C.ink;
        ctx.fillRect(bx, y, Math.max(1, bw), h);
        ctx.restore();
      }
    }
  }

  function nm1DrawBarcode(a) {
    var b = nmBox(), p = S.nm1P || 0;
    var as = nmAxisFs(), num = nmNumFs();
    var f = fx();
    var wide = !b.narrow && W >= 760;
    var i;
    var digs = [], sum = 0;
    for (i = 0; i < 7; i++) { digs.push(NM1_BAR[i]); sum += NM1_BAR[i] * (i % 2 === 0 ? 3 : 1); }
    var check = (10 - (sum % 10)) % 10;
    var sumBad = sum + (1);
    var badW = sumBad, badCheck = (badW + check) % 10;

    nmTop(a, 'バーコードは「余り」で読み違いを見つける', '10で割った余りが0になるよう、最後の1桁を決める');

    var short = nmShort();
    var bcodeH = short ? Math.min(H * 0.13, (b.y1 - b.y0) * 0.20) : Math.min(H * 0.15, (b.y1 - b.y0) * 0.26);
    var bx = b.x0 + W * 0.02;
    var bw = Math.min(b.x1 - b.x0 - W * 0.04, W * 0.62);
    var by = b.y0 + Math.max(short ? as * 1.5 : as * 2.2, (b.y1 - b.y0) * 0.10);
    nm1Bars(bx, by, bw, bcodeH, a, (p > 0.62) ? NM1_BAR_BAD : -1);
    var cw = bw / 8;
    for (i = 0; i < 7; i++) {
      var isBad = (p > 0.62 && i === NM1_BAR_BAD);
      text(String(isBad ? 2 : NM1_BAR[i]), bx + cw * (i + 0.5), by + bcodeH + as * 1.2, {
        size: num, weight: 700, alpha: a, color: isBad ? C.verm : C.ink, maxWidth: cw
      });
    }
    text(String(check), bx + cw * 7.5, by + bcodeH + as * 1.2, {
      size: num, weight: 700, alpha: a, color: C.verm, maxWidth: cw
    });
    if (!short) {
      nmNote('前の7桁（重み 3・1 を交互に掛ける） ／ 最後の1桁（検査数字）', bx + bw / 2, by + bcodeH + as * 2.7, a * 0.85,
        { size: as, maxWidth: bw * 1.15 });
    }

    /* 計算カード（核心に絞ってスッキリ表示） */
    var cy = by + bcodeH + (short ? as * 2.8 : as * 4.0);
    var leftW = wide ? (b.x1 - b.x0) * 0.52 : (b.x1 - b.x0);
    var lines = short
      ? [
        '前7桁の合計 ＝ ' + sum + ' → 最後の桁を ' + check + ' に決める',
        '合計 ' + (sum + check) + '（10で割った余り 0 ✓）'
      ]
      : [
        '前の7桁の重み付き合計 ＝ ' + sum + '（余り ' + (sum % 10) + '）',
        '10で割り切れるように、最後の桁を ' + check + ' に決める',
        '検算：' + sum + ' + ' + check + ' = ' + (sum + check) + ' → 10で割った余り 0 ✓'
      ];
    var ly = cy;
    for (i = 0; i < lines.length; i++) {
      var lv = clamp((p - 0.12 - i * 0.14) * 4, 0, 1);
      text(lines[i], b.x0, ly, {
        size: as, align: 'left', alpha: a * lv, weight: i === lines.length - 1 ? 700 : 600,
        color: i === lines.length - 1 ? C.indigo : C.ink, maxWidth: leftW
      });
      ly += as * 1.55;
    }

    /* 読み違いのデモ（4桁目の 1 → 2） */
    var ea = clamp((p - 0.62) * 4, 0, 1);
    if (ea > 0.01) {
      var ex = wide ? b.x0 + (b.x1 - b.x0) * 0.56 : b.x0;
      var ey = wide ? cy : Math.min(ly + as * 0.4, b.y1 - as * 3.2);
      if (wide) {
        nmCard(ex, cy - as * 0.9, b.x1 - ex, as * 5.2, { alpha: a * ea, hot: true });
      }
      text('4桁目の 1 → 2 に読み違えると', ex + (wide ? (b.x1 - ex) / 2 : (b.x1 - b.x0) / 2), ey, {
        size: as, weight: 700, alpha: a * ea, color: C.verm,
        maxWidth: wide ? b.x1 - ex - 8 : b.x1 - b.x0
      });
      text('合計 ' + (badW + check) + ' → 10で割った余り ' + badCheck + '（0にならない！）',
        ex + (wide ? (b.x1 - ex) / 2 : (b.x1 - b.x0) / 2), ey + as * 1.5, {
          size: as, weight: 700, alpha: a * ea, color: C.ink,
          maxWidth: wide ? b.x1 - ex - 8 : b.x1 - b.x0
        });
      text('余り不一致！', ex + (wide ? (b.x1 - ex) / 2 : (b.x1 - b.x0) / 2), ey + as * 2.9, {
        size: Math.min(nmHeadSize('余り不一致！'), 15), weight: 700, alpha: a * ea, color: C.verm,
        maxWidth: wide ? b.x1 - ex - 8 : b.x1 - b.x0
      });
      if (!short) {
        nmNote('レジはその場で読み取りエラーに気づける', b.x0 + (b.x1 - b.x0) / 2, b.y1 - as * 0.3,
          a * ea * 0.95, { size: as, maxWidth: b.x1 - b.x0 });
      }
    }
    if (f < 0) return;
  }

  function nm1DrawIsbn(a) {
    var b = nmBox(), p = S.nm1P || 0;
    var as = nmAxisFs(), num = nmNumFs();
    var i, sum = 0, w;
    var digs = NM1_ISBN.slice();
    for (i = 0; i < 12; i++) sum += digs[i] * (i % 2 === 0 ? 1 : 3);
    var check = (10 - (sum % 10)) % 10;

    nmTop(a, '本の番号も、最後の一桁まで足して10で割る', '重み 1 と 3 を交互にかけて足し、全部の合計が10で割り切れるか確かめる');

    var nAll = 13;
    var gap = nmNarrow() ? 2 : 4;
    var cw = Math.min(46, (b.x1 - b.x0 - gap * (nAll - 1)) / nAll);
    var chh = Math.min(cw * 1.15, H * 0.10);
    var totalW = cw * nAll + gap * (nAll - 1);
    var x0 = b.x0 + (b.x1 - b.x0 - totalW) / 2;
    var cy = b.y0 + Math.max(as * 2.0, (b.y1 - b.y0) * 0.17);
    for (i = 0; i < nAll; i++) {
      var rv = clamp((p - 0.05 - i * 0.035) * 6, 0, 1);
      var isCheck = (i === 12);
      var val = isCheck ? check : digs[i];
      nmChip(x0 + cw * 0.5 + i * (cw + gap), cy, cw, chh, String(val), {
        alpha: a * rv, size: Math.min(num, Math.max(9.5, cw * 0.5)),
        color: isCheck ? C.verm : C.ink,
        stroke: isCheck ? 'rgba(217,78,65,.55)' : 'rgba(34,34,34,.30)'
      });
      var wt = isCheck ? '検査' : String(i % 2 === 0 ? 1 : 3);
      text(wt, x0 + cw * 0.5 + i * (cw + gap), cy + chh * 0.5 + as * 1.0, {
        size: nmNarrow() ? 9.5 : as, alpha: a * rv * 0.95, color: isCheck ? C.verm : C.light,
        maxWidth: cw + gap
      });
    }
    if (!nmShort()) {
      nmNote('ISBN 978-4-06-519247-4 ／ 重みは 1・3 の繰り返し', b.x0 + (b.x1 - b.x0) / 2,
        cy - chh * 0.5 - as * 0.6, a * 0.9, { size: as, maxWidth: b.x1 - b.x0 });
    }

    var lines = nmNarrow()
      ? [
        '前12桁の重み付き合計 ＝ ' + sum + ' ／ 最後の桁 ＝ ' + check,
        '全13桁の合計 ＝ ' + (sum + check) + '（ちょうど10で割り切れる ✓）'
      ]
      : [
        '前12桁の重み付き合計 ＝ ' + sum + '（10で割った余りは ' + (sum % 10) + '）',
        'ちょうど10の倍数になるように、最後の桁を ' + check + ' に決める',
        '全13桁の合計 ＝ ' + sum + ' + ' + check + ' = ' + (sum + check) + ' → 10で割り切れる ✓'
      ];
    var ly = cy + chh * 0.5 + as * 3.0;
    for (i = 0; i < lines.length; i++) {
      var lv = clamp((p - 0.35 - i * 0.12) * 4, 0, 1);
      text(lines[i], b.x0, ly, {
        size: as, align: 'left', alpha: a * lv, weight: i === lines.length - 1 ? 700 : 600,
        color: i === lines.length - 1 ? C.indigo : C.ink, maxWidth: b.x1 - b.x0
      });
      ly += as * 1.6;
    }
    if (p > 0.75 && !nmNarrow()) {
      var la = clamp((p - 0.75) * 4, 0, 1);
      nmNote('1桁でも違えば、余りが 0 にならない＝番号の打ち間違いに気づく', b.x0 + (b.x1 - b.x0) / 2,
        Math.min(b.y1 - as * 0.2, ly + as * 0.7), a * la, { size: as, maxWidth: b.x1 - b.x0 });
    }
    if (w) { /* 未使用よけ */ }
  }

  function nm1Draw(a) {
    var step = S.nm1Step | 0;
    if (step === 0) nm1DrawClock(a);
    else if (step === 1) nm1DrawMod(a);
    else if (step === 2) nm1DrawBarcode(a);
    else nm1DrawIsbn(a);
  }

  /* ================================================================== */
  /* Scene 2：タイルを敷き詰める「ユークリッドの互除法」                    */
  /* ================================================================== */
  function nmGcd(a, b) {
    a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b));
    var t;
    while (b) { t = a % b; a = b; b = t; }
    return a;
  }
  /* 正方形分割（左上から順に、長い辺に沿って切り出す） */
  function nm2Split(a, b) {
    var x = 0, y = 0, w = a, h = b, out = [], guard = 0;
    while (w > 0.0001 && h > 0.0001 && guard++ < 80) {
      if (w >= h) { out.push({ x: x, y: y, s: h }); x += h; w -= h; }
      else { out.push({ x: x, y: y, s: w }); y += w; h -= w; }
    }
    return out;
  }
  /* 互除法の割り算手順 */
  function nm2Steps(a, b) {
    var out = [], x = Math.round(a), y = Math.round(b), guard = 0;
    while (y > 0 && guard++ < 24) {
      out.push({ x: x, y: y, q: Math.floor(x / y), r: x % y });
      var t = x % y; x = y; y = t;
    }
    return out;
  }

  /* 長方形と正方形タイル（左上原点） */
  function nm2Tiles(a, b, bx, by, bw, bh, a2, reveal) {
    var s = Math.min(bw / a, bh / b);
    var ox = bx + (bw - a * s) / 2;
    var oy = by + (bh - b * s) / 2;
    var tiles = nm2Split(a, b);
    var f = fx();
    var n = tiles.length;
    var shown = reveal == null ? n : reveal * n;
    var i;
    nmPoly([[ox, oy], [ox + a * s, oy], [ox + a * s, oy + b * s], [ox, oy + b * s], [ox, oy]],
      a2 * 0.9, { width: Math.max(1.4, 1.7 * f), seed: 101 });
    for (i = 0; i < n; i++) {
      var tp = clamp(shown - i, 0, 1);
      if (tp <= 0.01) continue;
      var isLast = (i === n - 1);
      var x = ox + tiles[i].x * s, y = oy + tiles[i].y * s, side = tiles[i].s * s;
      ctx.save();
      ctx.globalAlpha = a2 * tp;
      ctx.fillStyle = isLast ? 'rgba(217,78,65,0.18)' : 'rgba(43,91,132,0.10)';
      ctx.fillRect(x, y, side, side);
      ctx.strokeStyle = isLast ? C.verm : 'rgba(34,34,34,.70)';
      ctx.lineWidth = Math.max(1, (isLast ? 2.0 : 1.15) * f);
      ctx.strokeRect(x, y, side, side);
      ctx.restore();
      if (side > 17) {
        text(String(Math.round(tiles[i].s)), x + side / 2, y + side / 2, {
          size: Math.min(nmNumFs(), Math.max(9.5, side * 0.30)), weight: 700,
          alpha: a2 * tp, color: isLast ? C.verm : C.ink, maxWidth: side - 4
        });
      }
    }
    return { s: s, ox: ox, oy: oy, tiles: tiles };
  }

  function nm2DrawGcd(a) {
    var b = nmBox(), p = S.nm2P || 0;
    var as = nmAxisFs(), num = nmNumFs();
    var wide = !b.narrow;
    var areaW = wide ? (b.x1 - b.x0) * 0.56 : (b.x1 - b.x0);
    var areaH = (b.y1 - b.y0) * (wide ? 0.70 : 0.58);
    var g = nm2Tiles(30, 18, b.x0, b.y0 + (b.y1 - b.y0) * 0.08, areaW, areaH, a * nmCue(p, 0, 0.22), 0);

    nmTop(a, '縦18・横30 を、同じ正方形で隙間なく', 'タイルの1辺はいくつでしょう');

    /* 寸法ラベル */
    text('横 30', g.ox + 30 * g.s / 2, g.oy + 18 * g.s + as * 1.3, {
      size: num, weight: 700, alpha: a * nmCue(p, 0.10, 0.3), color: C.indigo, maxWidth: areaW
    });
    text('縦 18', g.ox - as * 0.7, g.oy + 18 * g.s / 2, {
      size: num, weight: 700, alpha: a * nmCue(p, 0.10, 0.3), color: C.indigo, align: 'right', maxWidth: W * 0.2
    });
    /* 18×18 の正方形を1枚だけ示す */
    var qa = nmCue(p, 0.35, 0.62);
    if (qa > 0.01) {
      var qx = g.ox, qy = g.oy, qs = 18 * g.s;
      ctx.save();
      ctx.globalAlpha = a * qa * 0.9;
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = C.verm;
      ctx.lineWidth = Math.max(1.2, 1.5 * fx());
      ctx.strokeRect(qx, qy, qs, qs);
      ctx.setLineDash([]);
      ctx.restore();
      text('18×18 が 1枚', qx + qs / 2, qy + qs / 2, {
        size: num, weight: 700, color: C.verm, alpha: a * qa, maxWidth: qs - 6
      });
    }
    if (p > 0.7 && !nmShort()) {
      var la = clamp((p - 0.7) * 4, 0, 1);
      nmNote('残りは 12×18 … さらに小さい正方形で切り分けていく', b.x0 + (b.x1 - b.x0) / 2,
        b.y1 - as * 0.2, a * la, { size: as, maxWidth: b.x1 - b.x0 });
    }
  }

  function nm2DrawEuclid(a) {
    var b = nmBox(), p = S.nm2P || 0;
    var as = nmAxisFs(), num = nmNumFs();
    var short = nmShort();
    var wide = !b.narrow;
    var headEnd = nmTop(a, '端から正方形を切り取り、余りに置き換える', '割り切れた最後の正方形が、最大公約数');

    /* 元サイズ（縦18 × 横30）の条件バッジを上部に常設（狭幅含む） */
    var chipH = short ? 17 : Math.max(24, num * 1.75);
    var chipY = short ? (headEnd + chipH * 0.5 + 2) : (headEnd + chipH * 0.5 + as * 0.55);
    var chipW = b.narrow ? W * 0.86 : Math.min(W * 0.60, 340);
    nmChip(W / 2, chipY, chipW, chipH, '条件：縦 18 × 横 30 の長方形', {
      alpha: a * 0.96, size: short ? as : num, color: C.indigo, stroke: 'rgba(43,91,132,.38)'
    });

    var tileTop = Math.max(b.y0 + (b.y1 - b.y0) * 0.06, chipY + chipH * 0.5 + (short ? 4 : 8));
    var areaW = wide ? (b.x1 - b.x0) * 0.52 : (b.x1 - b.x0);
    var areaH = Math.max(36, (b.y1 - tileTop) * (wide ? 0.66 : (short ? 0.36 : 0.48)));
    var g = nm2Tiles(30, 18, b.x0, tileTop, areaW, areaH,
      a, clamp((p - 0.06) * 1.5, 0, 1));
    var stp = nm2Steps(30, 18);
    var i;

    /* 図にも元の寸法（縦18・横30）を常設して消えないようにする */
    text('横 30', g.ox + 30 * g.s / 2, g.oy + 18 * g.s + as * (short ? 1.15 : 1.35), {
      size: short ? as : num, weight: 700, alpha: a, color: C.indigo, maxWidth: areaW
    });
    text('縦 18', g.ox - as * 0.65, g.oy + 18 * g.s / 2, {
      size: short ? as : num, weight: 700, alpha: a, color: C.indigo, align: 'right', maxWidth: W * 0.22
    });

    /* 割り算の手順 */
    var lx = wide ? b.x0 + (b.x1 - b.x0) * 0.56 : b.x0;
    var ly = wide ? Math.max(tileTop + (b.y1 - tileTop) * 0.06, b.y0 + (b.y1 - b.y0) * 0.10)
      : g.oy + 18 * g.s + as * (short ? 2.6 : 3.8);
    var lw = b.x1 - lx;
    var gap = Math.min(as * 1.9, (b.y1 - ly) / 4.6);
    for (i = 0; i < stp.length; i++) {
      var rv = clamp((p - 0.14 - i * 0.16) * 4, 0, 1);
      var txt = stp[i].x + ' ÷ ' + stp[i].y + ' = ' + stp[i].q + ' あまり ' + stp[i].r;
      text(txt, lx, ly + i * gap, {
        size: as, align: 'left', alpha: a * rv,
        weight: stp[i].r === 0 ? 700 : 600,
        color: stp[i].r === 0 ? C.verm : C.ink, maxWidth: lw
      });
    }
    var gd = nmGcd(30, 18);
    var ga = clamp((p - 0.74) * 4, 0, 1);
    if (ga > 0.01) {
      var gy = Math.min(b.y1 - as * (short ? 0.4 : 1.6), ly + stp.length * gap + gap * 0.4);
      text('最大公約数（gcd）＝ ' + gd, lx, gy, {
        size: Math.min(nmHeadSize('最大公約数（gcd）＝ 6'), num + 1), align: 'left', weight: 700,
        color: C.verm, alpha: a * ga, maxWidth: lw
      });
      if (!short) {
        text('朱色の正方形が ' + gd + '×' + gd + ' のタイル', lx, Math.min(b.y1 - as * 0.2, gy + gap * 1.2), {
          size: as, align: 'left', alpha: a * ga * 0.95, color: C.ink, maxWidth: lw
        });
      }
    }
  }

  function nm2DrawWhy(a) {
    var b = nmBox(), p = S.nm2P || 0;
    var as = nmAxisFs(), num = nmNumFs();
    var panels = [
      { a: 30, b: 18, cols: 5, rows: 3, label: '30 × 18' },
      { a: 18, b: 12, cols: 3, rows: 2, label: '18 × 12' },
      { a: 12, b: 6, cols: 2, rows: 1, label: '12 × 6' }
    ];
    var i, c, r;
    var rowH = (b.y1 - b.y0) * 0.28;
    var rectW = Math.min((b.x1 - b.x0) * 0.46, W * 0.42);
    var rectH = rowH * 0.72;
    var f = fx();

    nmTop(a, '余りに置き換えても、共通のタイルは変わらない', '最大公約数（gcd）はどれも 6（30と18 → 18と12 → 12と6）');

    if (nmShort()) {
      /* 高さが足りない画面：12×6 の1枚だけ描き、等式は右に置く */
      var s3 = Math.min((b.x1 - b.x0) * 0.34 / 12, (b.y1 - b.y0) * 0.44 / 6);
      var ox3 = b.x0 + W * 0.02;
      var oy3 = b.y0 + (b.y1 - b.y0) * 0.16;
      var rv3 = clamp((p - 0.05) * 3, 0, 1);
      nmPoly([[ox3, oy3], [ox3 + 12 * s3, oy3], [ox3 + 12 * s3, oy3 + 6 * s3], [ox3, oy3 + 6 * s3], [ox3, oy3]],
        a * rv3 * 0.9, { width: Math.max(1.2, 1.5 * f), seed: 132 });
      for (c = 0; c < 2; c++) {
        ctx.save();
        ctx.globalAlpha = a * rv3 * 0.95;
        ctx.fillStyle = 'rgba(217,78,65,0.16)';
        ctx.fillRect(ox3 + c * 6 * s3, oy3, 6 * s3, 6 * s3);
        ctx.strokeStyle = C.verm;
        ctx.lineWidth = Math.max(1, 1.1 * f);
        ctx.strokeRect(ox3 + c * 6 * s3, oy3, 6 * s3, 6 * s3);
        ctx.restore();
      }
      text('12 × 6', ox3 + 6 * s3, oy3 + 6 * s3 + as * 1.2, {
        size: num, weight: 700, alpha: a * rv3, color: C.indigo, maxWidth: 12 * s3 + 24
      });
      var tx3 = ox3 + 12 * s3 + as * 1.8;
      var tw3 = Math.max(30, b.x1 - tx3);
      var lines3 = ['最大公約数（gcd）は同じ', '30と18 → 18と12 → 12と6 ＝ 6', '18を切り取った残りの12も', '必ず同じタイルで敷き詰められる'];
      for (var q3 = 0; q3 < lines3.length; q3++) {
        text(lines3[q3], tx3, oy3 + as * (0.6 + q3 * 1.5), {
          size: as, align: 'left', alpha: a * clamp((p - 0.2 - q3 * 0.08) * 3, 0, 1),
          weight: q3 < 2 ? 700 : 600, color: q3 === 1 ? C.verm : C.ink, maxWidth: tw3
        });
      }
      return;
    }

    for (i = 0; i < panels.length; i++) {
      var pn = panels[i];
      var rv = clamp((p - 0.08 - i * 0.22) * 4, 0, 1);
      var top = b.y0 + Math.max(as * 1.6, (b.y1 - b.y0) * 0.10) + i * rowH;
      var s = Math.min(rectW / pn.a, rectH / pn.b);
      var ox = b.x0 + W * 0.02, oy = top + (rectH - pn.b * s) / 2;
      nmPoly([[ox, oy], [ox + pn.a * s, oy], [ox + pn.a * s, oy + pn.b * s], [ox, oy + pn.b * s], [ox, oy]],
        a * rv * 0.85, { width: Math.max(1.2, 1.5 * f), seed: 120 + i });
      for (c = 0; c < pn.cols; c++) {
        for (r = 0; r < pn.rows; r++) {
          var crv = clamp((p - 0.14 - i * 0.22 - (c + r) * 0.02) * 4, 0, 1);
          if (crv <= 0.01) continue;
          ctx.save();
          ctx.globalAlpha = a * crv * 0.95;
          ctx.fillStyle = 'rgba(217,78,65,0.16)';
          ctx.fillRect(ox + c * 6 * s, oy + r * 6 * s, 6 * s, 6 * s);
          ctx.strokeStyle = C.verm;
          ctx.lineWidth = Math.max(1, 1.1 * f);
          ctx.strokeRect(ox + c * 6 * s, oy + r * 6 * s, 6 * s, 6 * s);
          ctx.restore();
        }
      }
      text(pn.label, ox + pn.a * s / 2, oy + pn.b * s + as * 1.15, {
        size: num, weight: 700, alpha: a * rv, color: C.indigo, maxWidth: rectW
      });
      var rx2 = ox + pn.a * s + as * 1.6;
      text('6 のタイルが ' + pn.cols + '×' + pn.rows + ' 枚', rx2, oy + pn.b * s / 2, {
        size: as, align: 'left', weight: 700, alpha: a * rv, color: C.ink,
        maxWidth: Math.max(24, b.x1 - rx2)
      });
      if (i < panels.length - 1) {
        var ay = oy + pn.b * s + as * 2.1;
        lineWithArrow(ox + W * 0.015, ay, ox + W * 0.015, ay + rowH * 0.16, C.light,
          Math.max(1.1, 1.3 * f), a * rv * 0.8);
      }
    }
    if (p > 0.82) {
      nmNote('割り切れる数どうしは、余りを取っても共通のまま', b.x0 + (b.x1 - b.x0) / 2,
        b.y1 - as * 0.2, a * clamp((p - 0.82) * 5, 0, 1), { size: as, maxWidth: b.x1 - b.x0 });
    }
  }

  function nm2DrawPlay(a) {
    var b = nmBox();
    var as = nmAxisFs(), num = nmNumFs();
    var A = clamp(Math.round(S.nmgA || 30), 12, 36), B = 18;
    var gd = nmGcd(A, B);
    var short = nmShort();
    var wide = !b.narrow;
    var areaW = wide ? (b.x1 - b.x0) * 0.56 : (b.x1 - b.x0);
    var areaH = (b.y1 - b.y0) * (wide ? 0.66 : (short ? 0.34 : 0.50));
    var g = nm2Tiles(A, B, b.x0, b.y0 + (b.y1 - b.y0) * 0.06, areaW, areaH, a, 1);
    var stp = nm2Steps(A, B);
    var i;

    nmTop(a, '横を変えて、最大公約数をたしかめる', 'a = ' + A + ' ／ 縦は 18 のまま');

    text(A + ' × 18', g.ox + A * g.s / 2, g.oy + 18 * g.s + as * 1.3, {
      size: num, weight: 700, alpha: a, color: C.indigo, maxWidth: areaW
    });

    var lx = wide ? b.x0 + (b.x1 - b.x0) * 0.60 : b.x0;
    var ly = wide ? b.y0 + (b.y1 - b.y0) * 0.12 : g.oy + 18 * g.s + as * (short ? 2.4 : 3.6);
    var lw = b.x1 - lx;
    var gap = Math.min(as * 1.8, (b.y1 - ly - as * (short ? 1.4 : 3)) / Math.max(1, stp.length));
    for (i = 0; i < stp.length; i++) {
      text(stp[i].x + ' ÷ ' + stp[i].y + ' = ' + stp[i].q + ' あまり ' + stp[i].r, lx, ly + i * gap, {
        size: as, align: 'left', alpha: a,
        weight: stp[i].r === 0 ? 700 : 600,
        color: stp[i].r === 0 ? C.verm : C.ink, maxWidth: lw
      });
    }
    var gy = Math.min(b.y1 - as * (short ? 0.4 : 1.4), ly + stp.length * gap + gap * 0.4);
    text('最大公約数（gcd）＝ ' + gd, lx, gy, {
      size: Math.min(nmHeadSize('最大公約数（gcd）＝ 18'), num + 1), align: 'left', weight: 700,
      color: C.verm, alpha: a, maxWidth: lw
    });
    if (!short) {
      nmNote('横が 12・24・36 のときは、18 とぴったり組になる', b.x0 + (b.x1 - b.x0) / 2,
        b.y1 - as * 0.5, a * 0.95, { size: as, maxWidth: b.x1 - b.x0 });
    }
  }

  function nm2Draw(a) {
    var step = S.nm2Step | 0;
    if (step === 0) nm2DrawGcd(a);
    else if (step === 1) nm2DrawEuclid(a);
    else if (step === 2) nm2DrawWhy(a);
    else nm2DrawPlay(a);
  }

  /* ================================================================== */
  /* Scene 3：0と1だけで世界を表す「2進法」                                */
  /* ================================================================== */
  function nm3Bits(n) {
    var out = [], k;
    for (k = 4; k >= 0; k--) out.push((Math.round(n) >> k) & 1);
    return out;
  }
  function nm3BinStr(n) {
    var s = (Math.round(n) & 31).toString(2);
    while (s.length < 5) s = '0' + s;
    return s;
  }

  function nm3Bulb(x, y, r, on, a, label, weight) {
    var f = fx();
    var i, ang;
    ctx.save();
    ctx.globalAlpha = a * (on > 0.5 ? 1 : 0.55);
    ctx.strokeStyle = on > 0.5 ? C.verm : C.ink;
    ctx.lineWidth = Math.max(1.3, 1.6 * f);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - r * 0.46, y + r * 0.96);
    ctx.lineTo(x - r * 0.46, y + r * 1.24);
    ctx.moveTo(x + r * 0.46, y + r * 0.96);
    ctx.lineTo(x + r * 0.46, y + r * 1.24);
    ctx.stroke();
    if (on > 0.5) {
      ctx.beginPath();
      ctx.moveTo(x - r * 0.30, y + r * 0.24);
      ctx.lineTo(x, y - r * 0.26);
      ctx.lineTo(x + r * 0.30, y + r * 0.24);
      ctx.stroke();
      for (i = 0; i < 8; i++) {
        ang = i / 8 * TAU;
        ctx.beginPath();
        ctx.moveTo(x + Math.cos(ang) * r * 1.24, y + Math.sin(ang) * r * 1.24);
        ctx.lineTo(x + Math.cos(ang) * r * 1.60, y + Math.sin(ang) * r * 1.60);
        ctx.stroke();
      }
    }
    ctx.restore();
    if (label != null) {
      text(label, x, y + r * 1.95, {
        size: Math.max(9.5, Math.min(nmAxisFs(), r * 0.62)), weight: 700,
        alpha: a, color: on > 0.5 ? C.verm : C.light, maxWidth: r * 2.6
      });
    }
    if (weight != null) {
      text(weight, x, y - r * 1.9, {
        size: Math.max(9.5, Math.min(nmAxisFs(), r * 0.58)), alpha: a * 0.9,
        color: C.light, maxWidth: r * 2.6
      });
    }
  }

  function nm3DrawBit(a) {
    var b = nmBox(), p = S.nm3P || 0;
    var as = nmAxisFs(), num = nmNumFs();
    var N = 13, bits = nm3Bits(N), i;
    var n = 5;
    var spanW = Math.min(b.x1 - b.x0, W * (b.narrow ? 0.84 : 0.66));
    var stepX = spanW / n;
    var x0 = b.x0 + (b.x1 - b.x0 - spanW) / 2 + stepX / 2;
    var r = Math.min(stepX * 0.34, (b.y1 - b.y0) * 0.22, 44);
    var cy = b.y0 + (b.y1 - b.y0) * 0.40;

    nmTop(a, 'コンピュータの中は、1と0だけ（2進法）', '10進法は1・10・100（10倍ずつ）、2進法は1・2・4・8・16（2倍ずつ）');

    for (i = 0; i < n; i++) {
      var flick = (p < 0.45) ? (rnd(i * 5 + Math.floor(p * 30)) > 0.5 ? 1 : 0) : bits[i];
      var on = (p < 0.45) ? flick : bits[i];
      var vis = clamp((p - i * 0.05) * 6, 0, 1);
      nm3Bulb(x0 + i * stepX, cy, r, on, a * vis, String(bits[i]), String(16 >> i));
    }
    if (p > 0.45) {
      var la = clamp((p - 0.45) * 3, 0, 1);
      var eq = '13 = 8 + 4 + 1 = (' + nm3BinStr(N) + ')₂';
      var eqY = Math.min(b.y1 - as * 1.2, cy + r * 1.95 + as * 1.2);
      text(eq, b.x0 + (b.x1 - b.x0) / 2, eqY, {
        size: num, weight: 700, alpha: a * la, maxWidth: b.x1 - b.x0
      });
      if (!nmShort()) {
        nmNote('点いている電球の重みを足すと、その数になる', b.x0 + (b.x1 - b.x0) / 2,
          Math.min(b.y1 - as * 0.2, eqY + as * 2.3), a * la * 0.95,
          { size: as, maxWidth: b.x1 - b.x0 });
      }
    }
  }

  function nm3DrawPlay(a) {
    var b = nmBox();
    var as = nmAxisFs(), num = nmNumFs();
    var N = clamp(Math.round(S.nmbN || 0), 0, 31);
    var bits = nm3Bits(N), i, sum = 0;
    var n = 5;
    var spanW = Math.min(b.x1 - b.x0, W * (b.narrow ? 0.84 : 0.68));
    var stepX = spanW / n;
    var x0 = b.x0 + (b.x1 - b.x0 - spanW) / 2 + stepX / 2;
    var r = Math.min(stepX * 0.34, (b.y1 - b.y0) * 0.22, 44);
    var cy = b.y0 + (b.y1 - b.y0) * 0.38;

    nmTop(a, 'N = ' + N + ' を、5つの電球でつくる', '点いている重みを足すと、N になる');

    for (i = 0; i < n; i++) {
      nm3Bulb(x0 + i * stepX, cy, r, bits[i], a, String(bits[i]), String(16 >> i));
      if (bits[i]) sum += (16 >> i);
    }
    var eq = N + ' = ' + (sum === 0 ? '0' : bits.map(function (v, k) {
      return v ? String(16 >> k) : '';
    }).filter(function (v) { return v; }).join(' + ')) + ' = (' + nm3BinStr(N) + ')₂';
    var eqY = Math.min(b.y1 - as * (nmShort() ? 1.0 : 2.6), cy + r * 1.95 + as * 1.2);
    text(eq, b.x0 + (b.x1 - b.x0) / 2, eqY, {
      size: num, weight: 700, alpha: a, maxWidth: b.x1 - b.x0
    });
    if (!nmShort()) {
      /* 重みの対応表 */
      var ty = eqY + as * 2.3;
      text('重み  16   8   4   2   1', b.x0 + (b.x1 - b.x0) / 2, ty, {
        size: as, alpha: a * 0.95, maxWidth: b.x1 - b.x0
      });
      nmNote('5ビットなら 0〜31 の32通り。8ビットで256通り', b.x0 + (b.x1 - b.x0) / 2,
        Math.min(b.y1 - as * 0.2, ty + as * 1.9), a * 0.9, { size: as, maxWidth: b.x1 - b.x0 });
    }
  }

  function nm3DrawMedia(a) {
    var b = nmBox(), p = S.nm3P || 0;
    var as = nmAxisFs(), num = nmNumFs();
    var i, j;
    var bits = '0100000101000010';
    var wide = !b.narrow && W >= 720;
    var rowY = b.y0 + Math.max(as * 2.2, (b.y1 - b.y0) * 0.16);

    nmTop(a, '文字も、写真の色も、音楽も、すべて整数に', '0と1の列に変換して記録される');

    var vis = clamp((p - 0.05) * 2.2, 0, 1);
    var n = bits.length;
    var bw = Math.min(26, (b.x1 - b.x0 - 2 * (n - 1)) / n);
    var bx0 = b.x0 + (b.x1 - b.x0 - (bw * n + 2 * (n - 1))) / 2;
    for (i = 0; i < n; i++) {
      var on = bits.charAt(i) === '1';
      var rv = clamp((p - 0.05 - i * 0.02) * 8, 0, 1);
      text(bits.charAt(i), bx0 + bw / 2 + i * (bw + 2), rowY, {
        size: Math.min(num, Math.max(9.5, bw * 0.7)), weight: 700, alpha: a * rv,
        color: on ? C.verm : C.light, maxWidth: bw
      });
    }
    nmNote('16ビットの0と1（例：文字コードの並び）', b.x0 + (b.x1 - b.x0) / 2, rowY + as * 2.0,
      a * vis * 0.9, { size: as, maxWidth: b.x1 - b.x0 });

    /* 3つの行き先：文字・画像・音 */
    var items = ['文字「あ」', '写真の色', '音楽の音'];
    var top = rowY + as * 3.4;
    var areaH = Math.max(as * 4, b.y1 - top - as * 0.4);
    var cellH = areaH / 3;
    for (i = 0; i < 3; i++) {
      var cy = top + cellH * (i + 0.5);
      var ia = clamp((p - 0.28 - i * 0.14) * 4, 0, 1);
      if (ia <= 0.01) continue;
      var iconX = wide ? b.x0 + W * 0.055 : b.x0 + as * 2.2;
      var r = Math.min(cellH * 0.30, as * 1.9);
      if (i === 0) {
        text('あ', iconX, cy, { size: Math.min(r * 1.5, 26), weight: 700, alpha: a * ia, maxWidth: r * 2 });
      } else if (i === 1) {
        for (j = 0; j < 4; j++) {
          ctx.save();
          ctx.globalAlpha = a * ia * (0.25 + 0.18 * j);
          ctx.fillStyle = j % 2 ? C.indigo : C.verm;
          ctx.fillRect(iconX - r + (j % 2) * r, cy - r + Math.floor(j / 2) * r, r - 1, r - 1);
          ctx.restore();
        }
      } else {
        var pts = [];
        for (j = 0; j <= 16; j++) {
          pts.push([iconX - r + (2 * r) * j / 16, cy - Math.sin(j / 16 * TAU * 2) * r * 0.7]);
        }
        nmPoly(pts, a * ia, { color: C.indigo, width: Math.max(1.2, 1.5 * fx()), seed: 160 });
      }
      text(items[i], iconX + (wide ? W * 0.09 : r + as * 2.4), cy, {
        size: num, weight: 700, align: wide ? 'left' : 'center', alpha: a * ia,
        maxWidth: wide ? W * 0.4 : b.x1 - iconX - r
      });
      if (!nmShort()) {
        nmNote(i === 0 ? '文字コード（Unicode など）' : (i === 1 ? '色の数値（RGB）' : '音の数値（サンプリング）'),
          wide ? iconX + W * 0.09 : b.x0 + (b.x1 - b.x0) / 2, cy + as * 1.4,
          a * ia * 0.9, { size: as, align: wide ? 'left' : 'center', maxWidth: wide ? W * 0.42 : b.x1 - b.x0 });
      }
    }
  }

  function nm3DrawHex(a) {
    var b = nmBox(), p = S.nm3P || 0;
    var as = nmAxisFs(), num = nmNumFs();
    var groups = [
      { bits: '00101011', hex: '2B', name: '赤' },
      { bits: '01011011', hex: '5B', name: '緑' },
      { bits: '10000100', hex: '84', name: '青' }
    ];
    var i, j;
    var narrow = nmNarrow();
    /* 右側に色見本を置くので、3組は左寄せの 0.70 幅に収める */
    var sw = Math.min((b.x1 - b.x0) * (narrow ? 0.15 : 0.20), H * 0.20);
    var areaW = (b.x1 - b.x0) - sw - W * 0.03;
    var gw = areaW / 3;
    var colW = Math.min(gw * (narrow ? 0.115 : 0.098), 34);
    var bitsY = narrow
      ? b.y0 + Math.max(as * 2.6, (b.y1 - b.y0) * 0.16)
      : b.y0 + Math.max(as * 3.0, (b.y1 - b.y0) * 0.30);

    nmTop(a, '16進法は、2進の4桁（0〜15）を1文字で表す', '0〜9 に加え、10〜15 を A〜F の1文字に割り当てた表記');

    /* 10=A 〜 15=F の対応表を1行で明示 */
    text('16進法の対応：0〜9 と  10=A, 11=B, 12=C, 13=D, 14=E, 15=F',
      b.x0 + (b.x1 - b.x0) / 2, b.y0 + as * 0.9, {
        size: as, weight: 700, color: C.indigo, alpha: a * 0.96, maxWidth: b.x1 - b.x0
      });

    if (narrow) {
      /* 狭い画面：1組を1行にして、3組を縦に積む */
      var rowH2 = Math.min(as * 3.6, (b.y1 - bitsY - as * 2.4) / 3);
      for (i = 0; i < 3; i++) {
        var ga2 = clamp((p - 0.08 - i * 0.18) * 4, 0, 1);
        if (ga2 <= 0.01) continue;
        var ry = bitsY + rowH2 * (i + 0.35);
        for (j = 0; j < 8; j++) {
          var off2 = (j < 4) ? j : j + 0.6;
          var bit2 = groups[i].bits.charAt(j);
          text(bit2, b.x0 + colW * (0.8 + off2 * 1.02), ry, {
            size: Math.min(num, Math.max(9.5, colW * 1.15)), weight: 700, alpha: a * ga2,
            color: bit2 === '1' ? C.verm : C.light, family: MATH_FONT, maxWidth: colW * 1.3
          });
        }
        text('→ ' + groups[i].hex, b.x0 + colW * 10.4, ry, {
          size: Math.min(num + 2, 15), weight: 700, alpha: a * ga2,
          color: C.indigo, family: MATH_FONT, align: 'left', maxWidth: W * 0.24
        });
        text(groups[i].name, b.x0 + colW * 13.4, ry, {
          size: as, alpha: a * ga2 * 0.9, color: C.light, align: 'left', maxWidth: W * 0.12
        });
      }
    } else {
      for (i = 0; i < 3; i++) {
        var gx = b.x0 + i * gw;
        var ga = clamp((p - 0.08 - i * 0.18) * 4, 0, 1);
        if (ga <= 0.01) continue;
        /* 8ビットを1列に並べ、4桁ずつ区切る */
        for (j = 0; j < 8; j++) {
          var off = (j < 4) ? j : j + 0.55;
          var bit = groups[i].bits.charAt(j);
          text(bit, gx + colW * (0.9 + off * 0.98), bitsY, {
            size: Math.min(num, Math.max(9.5, colW * 1.05)), weight: 700, alpha: a * ga,
            color: bit === '1' ? C.verm : C.light, family: MATH_FONT, maxWidth: colW * 1.2
          });
        }
        text('↓', gx + colW * 4.4, bitsY + as * 1.55, { size: as, alpha: a * ga * 0.9, maxWidth: gw });
        text(groups[i].hex, gx + colW * 4.4, bitsY + as * 3.1, {
          size: Math.min(num + 4, Math.max(13, colW * 2.0)), weight: 700, alpha: a * ga,
          color: C.indigo, family: MATH_FONT, maxWidth: gw
        });
        text(groups[i].name, gx + colW * 4.4, bitsY + as * 4.7, {
          size: as, alpha: a * ga * 0.9, color: C.light, maxWidth: gw
        });
      }
    }

    /* 色見本 */
    var sx = b.x1 - sw - W * 0.01;
    var sy = narrow ? bitsY + Math.max(0, (b.y1 - bitsY) * 0.30) : bitsY - sw * 0.55;
    var sa = clamp((p - 0.6) * 3, 0, 1);
    if (sa > 0.01) {
      ctx.save();
      ctx.globalAlpha = a * sa;
      ctx.fillStyle = '#2B5B84';
      roundRectPath(sx, sy, sw, sw, 6);
      ctx.fill();
      ctx.strokeStyle = 'rgba(34,34,34,.35)';
      ctx.lineWidth = Math.max(1, 1.1 * fx());
      ctx.stroke();
      ctx.restore();
      text('#2B5B84', sx + sw / 2, sy + sw + as * 1.3, {
        size: Math.min(num, Math.max(9.5, sw * (narrow ? 0.30 : 0.22))), weight: 700, alpha: a * sa,
        family: MATH_FONT, maxWidth: sw * 2.0
      });
    }
    if (!narrow) {
      text('0010 = 2 ／ 1011 = B ／ 0101 = 5 ／ 1000 = 8 ／ 0100 = 4', b.x0 + (b.x1 - b.x0) / 2,
        Math.min(b.y1 - as * 2.4, bitsY + as * 7.0), {
          size: as, alpha: a * clamp((p - 0.4) * 3, 0, 1) * 0.95, maxWidth: b.x1 - b.x0
        });
    }
    nmNote('16進の2桁＝8ビット。3組で24ビット＝約1677万色', b.x0 + (b.x1 - b.x0) / 2,
      b.y1 - as * (nmShort() ? 0.2 : 0.4), a * clamp((p - 0.7) * 3, 0, 1),
      { size: as, maxWidth: b.x1 - b.x0 });
    if (j < 0) return;
  }

  function nm3Draw(a) {
    var step = S.nm3Step | 0;
    if (step === 0) nm3DrawBit(a);
    else if (step === 1) nm3DrawPlay(a);
    else if (step === 2) nm3DrawMedia(a);
    else nm3DrawHex(a);
  }

  /* ================================================================== */
  /* Scene 4：素数と余りがつくる「ネットの暗号」                            */
  /* ================================================================== */
  var NM4_P = 3, NM4_Q = 11, NM4_N = 33, NM4_E = 3, NM4_D = 7;

  function nm4Cards(a, m, p) {
    var b = nmBox();
    var as = nmAxisFs(), num = nmNumFs();
    var narrow = nmNarrow();
    var short = nmShort();
    var gap = Math.max((b.x1 - b.x0) * 0.06, narrow ? 36 : 0);
    var cw = (b.x1 - b.x0 - gap * 2) / 3;
    var ch = Math.max(H * 0.17, as * 6.4);
    var cy = b.y0 + (b.y1 - b.y0) * (b.narrow ? 0.22 : 0.26);
    var i;
    var cVal = modPow(m, NM4_E, NM4_N);
    var m2 = modPow(cVal, NM4_D, NM4_N);
    var m3 = m * m * m;

    /* 素因数分解との繋がりを画面上部に明示 */
    if (!short) {
      nmChip(b.x0 + (b.x1 - b.x0) / 2, b.y0 + as * 1.4,
        Math.min(b.x1 - b.x0, 480), Math.max(22, as * 2.1),
        '秘密の土台：33 ＝ 3 × 11（素因数分解を知る本人だけが「7乗」を作れる）',
        { alpha: a * clamp(p * 3, 0, 1), size: Math.max(10, as * 0.96), color: C.indigo, stroke: 'rgba(43,91,132,.36)' });
    }

    var cards = [
      { t: '元の数字 m', v: String(m), s: '送りたい数字', col: C.ink },
      { t: '暗号文 c', v: String(cVal), s: '3乗して33で割った余り', col: C.verm },
      { t: '戻した数字', v: String(m2), s: '7乗して33で割った余り', col: C.indigo }
    ];
    var keys = [
      ['公開鍵', '誰でも鍵かけ', '3乗の余り'],
      ['秘密鍵', '本人だけ開ける', '7乗の余り']
    ];
    for (i = 0; i < 3; i++) {
      var x = b.x0 + i * (cw + gap);
      var rv = clamp((p - 0.06 - i * 0.16) * 4, 0, 1);
      if (rv <= 0.01) continue;
      nmCard(x, cy, cw, ch, { alpha: a * rv, hot: i === 1 });
      text(cards[i].t, x + cw / 2, cy + ch * 0.22, {
        size: as, alpha: a * rv, color: C.light, maxWidth: cw - 6
      });
      text(cards[i].v, x + cw / 2, cy + ch * 0.50, {
        size: Math.min(nmHeadSize('00') + 2, Math.max(num + 6, cw * 0.30)), weight: 700,
        alpha: a * rv, color: cards[i].col, family: MATH_FONT, maxWidth: cw - 8
      });
      text(cards[i].s, x + cw / 2, cy + ch * 0.82, {
        size: Math.max(9.5, as * 0.92), alpha: a * rv * 0.9, maxWidth: cw - 6
      });
      if (i < 2) {
        var ka = clamp((p - 0.16 - i * 0.16) * 4, 0, 1);
        var ax0 = x + cw + 2, ax1 = x + cw + gap - 2;
        var ay = cy + ch * 0.5;
        lineWithArrow(ax0, ay, ax1, ay, i === 0 ? C.verm : C.indigo,
          Math.max(1.2, 1.5 * fx()), a * ka);
        var ks = Math.max(9.5, Math.min(as * 0.92, 11));
        var mx = (ax0 + ax1) / 2;
        var kcol = i === 0 ? C.verm : C.indigo;
        text(keys[i][0], mx, ay - ks * 2.45, {
          size: ks, alpha: a * ka, color: kcol,
          weight: 700, maxWidth: gap + 12
        });
        text(keys[i][1], mx, ay - ks * 1.15, {
          size: ks, alpha: a * ka, color: kcol,
          weight: 700, maxWidth: gap + 16
        });
        text(keys[i][2], mx, ay + ks * 1.45, {
          size: ks, alpha: a * ka, color: kcol,
          maxWidth: gap + 12
        });
      }
    }
    /* 任意の m で常に正確な計算過程（ハードコード完全撤去） */
    var c2 = (cVal * cVal) % NM4_N;
    var c4 = (c2 * c2) % NM4_N;
    var lines = short
      ? ['暗号：' + m + '³ を33で割った余り＝' + cVal + ' ／ 元に戻す（復号）：' + cVal + '⁷ の余り＝' + m2]
      : [
        '暗号化（公開鍵・誰でも鍵かけ）：' + m + '³ = ' + m3 + ' ＝ 33 × ' + Math.floor(m3 / NM4_N) +
          ' ＋ 余り ' + cVal,
        '元に戻す（復号・秘密鍵）：' + cVal + '⁷ ＝ ' + cVal + '⁴×' + cVal + '²×' + cVal +
          ' の余り → ' + c4 + '×' + c2 + '×' + cVal + ' ＝ ' + (c4 * c2 * cVal) +
          ' → 33で割った余り ＝ ' + m2
      ];
    var ly = cy + ch + as * (short ? 1.5 : 2.0);
    for (i = 0; i < lines.length; i++) {
      var lv = clamp((p - 0.5 - i * 0.12) * 4, 0, 1);
      text(lines[i], b.x0, ly, {
        size: as, align: 'left', alpha: a * lv, maxWidth: b.x1 - b.x0
      });
      ly += as * 1.75;
    }
    if (p > 0.72) {
      var la = clamp((p - 0.72) * 4, 0, 1);
      text(m2 === m ? '✓ 33＝3×11 の分解を知る本人だけが「7乗」でぴったり元に戻せる' : '…',
        b.x0 + (b.x1 - b.x0) / 2, b.y1 - as * 0.4, {
          size: Math.min(nmHeadSize('✓ 秘密鍵を知る本人だけが、元に戻せる'), num),
          weight: 700, alpha: a * la, color: m2 === m ? C.verm : C.ink, maxWidth: b.x1 - b.x0
        });
    }
  }

  function nm4DrawPrime(a) {
    var b = nmBox(), p = S.nm4P || 0;
    var as = nmAxisFs(), num = nmNumFs();
    var wide = !b.narrow;
    var gap = (b.x1 - b.x0) * 0.06;
    var cw = (b.x1 - b.x0 - gap) / 2;
    var ch = (b.y1 - b.y0) * (wide ? 0.34 : 0.30);
    var top = b.y0 + Math.max(as * 2.2, (b.y1 - b.y0) * 0.10);
    var i;

    nmTop(a, '素数の積は一瞬、分解は至難', 'この「片道通行」が暗号の土台');

    var cards = [
      { head: 'かけるのは一瞬', eq: '17 × 23 = 391', sub: '計算は一瞬で終わる', hot: false, cue: 0.06 },
      { head: '元の素数を探すのは困難', eq: '391 = ? × ?', sub: '総当たりで探すしかない', hot: true, cue: 0.28 }
    ];
    for (i = 0; i < 2; i++) {
      var x = b.x0 + i * (cw + gap);
      var rv = clamp((p - cards[i].cue) * 4, 0, 1);
      if (rv <= 0.01) continue;
      nmCard(x, top, cw, ch, { alpha: a * rv, hot: cards[i].hot });
      text(cards[i].head, x + cw / 2, top + ch * 0.22, {
        size: as, alpha: a * rv, color: cards[i].hot ? C.verm : C.light, weight: 700, maxWidth: cw - 8
      });
      text(cards[i].eq, x + cw / 2, top + ch * 0.55, {
        size: Math.min(num + 2, Math.max(11, cw * 0.13)), weight: 700, alpha: a * rv,
        family: MATH_FONT, color: cards[i].hot ? C.verm : C.ink, maxWidth: cw - 8
      });
      text(cards[i].sub, x + cw / 2, top + ch * 0.84, {
        size: Math.max(9.5, as * 0.95), alpha: a * rv * 0.92, maxWidth: cw - 8
      });
    }

    /* 手間の比較バー */
    var bars = [
      { label: 'かけ算の手間', v: 0.06, text: '桁の2乗ほど（一瞬）', col: 'indigo' },
      { label: '素因数分解の手間', v: 0.94, text: '桁が増えると爆発的に増える', col: 'verm' }
    ];
    var by = top + ch + Math.max(as * 2.4, (b.y1 - top - ch) * (wide ? 0.20 : 0.16));
    var bx = b.x0 + W * (wide ? 0.22 : 0.30);
    var bw = wide ? Math.min(b.x1 - bx - as * 14, W * 0.44) : Math.max(40, (b.x1 - bx) * 0.38);
    for (i = 0; i < 2; i++) {
      var ba = clamp((p - 0.55 - i * 0.08) * 4, 0, 1);
      if (ba <= 0.01) continue;
      var yy = by + i * Math.max(as * (wide ? 3.2 : 2.9), H * 0.09);
      text(bars[i].label, b.x0, yy, {
        size: as, align: 'left', alpha: a * ba, color: C.ink, weight: 700,
        maxWidth: bx - b.x0 - 4
      });
      ctx.save();
      ctx.globalAlpha = a * ba;
      ctx.fillStyle = bars[i].col === 'verm' ? 'rgba(217,78,65,0.55)' : 'rgba(43,91,132,0.45)';
      ctx.fillRect(bx, yy - as * 0.65, Math.max(3, bw * bars[i].v), as * 1.3);
      ctx.restore();
      text(bars[i].text, bx + bw + as * 0.5, yy, {
        size: Math.max(wide ? 11 : 9.5, as * 0.96), align: 'left', alpha: a * ba * 0.95,
        maxWidth: Math.max(60, b.x1 - bx - bw - as * 0.6)
      });
    }
    if (p > 0.8) {
      var na = clamp((p - 0.8) * 4, 0, 1);
      nmNote('2048ビット（約600桁）の鍵なら、事実上破れない', b.x0 + (b.x1 - b.x0) / 2,
        b.y1 - as * 0.5, a * na, { size: as, maxWidth: b.x1 - b.x0, color: C.ink });
    }
  }

  function nm4DrawRsa(a) {
    var p = S.nm4P || 0;
    var b = nmBox();
    nmTop(a, '公開鍵で包み、秘密鍵で開ける', '元の数字 ' + 7 + ' → 暗号文 → 元に戻す（復号）');
    nm4Cards(a, 7, p);
  }

  function nm4DrawPlay(a) {
    var m = clamp(Math.round(S.nmrM || 7), 2, 31);
    var b = nmBox();
    var c = modPow(m, NM4_E, NM4_N);
    nmTop(a, '元の数字 ' + m + ' を暗号にして、戻してみる', '暗号文 c = ' + c + ' ／ 元に戻す（復号）と ' + modPow(c, NM4_D, NM4_N));
    nm4Cards(a, m, 1);
  }

  function nm4Draw(a) {
    var step = S.nm4Step | 0;
    if (step === 0) nm4DrawPrime(a);
    else if (step === 1) nm4DrawRsa(a);
    else nm4DrawPlay(a);
  }

  /* ================================================================== */
  /* Scene 5：見えない鍵と、傷を直すコード                                 */
  /* ================================================================== */
  function nm5DrawHttps(a) {
    var b = nmBox(), p = S.nm5P || 0;
    var as = nmAxisFs(), num = nmNumFs();
    var f = fx();
    var midY = b.y0 + (b.y1 - b.y0) * 0.38;
    var phoneX = b.x0 + (b.x1 - b.x0) * 0.12;
    var serverX = b.x1 - (b.x1 - b.x0) * 0.12;
    var i;

    nmTop(a, '何百桁もの素数が、通信を守っている', '途中で見られても、中身は読めない');

    /* スマホ */
    var pw = Math.min(W * 0.13, H * 0.13), ph = pw * 1.8;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = Math.max(1.3, 1.6 * f);
    roundRectPath(phoneX - pw / 2, midY - ph / 2, pw, ph, Math.min(8, pw * 0.16));
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(phoneX - pw * 0.18, midY - ph / 2 + ph * 0.08);
    ctx.lineTo(phoneX + pw * 0.18, midY - ph / 2 + ph * 0.08);
    ctx.stroke();
    ctx.restore();
    text('スマホ', phoneX, midY + ph * 0.5 + as * 1.2, { size: as, alpha: a, maxWidth: pw * 2 });

    /* サーバー */
    var sw = pw * 1.15, sh = ph * 0.92;
    for (i = 0; i < 3; i++) {
      ctx.save();
      ctx.globalAlpha = a;
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = Math.max(1.2, 1.4 * f);
      roundRectPath(serverX - sw / 2, midY - sh / 2 + i * (sh / 3), sw, sh / 3 - 2, 3);
      ctx.stroke();
      ctx.restore();
    }
    text('サーバー', serverX, midY + ph * 0.5 + as * 1.2, { size: as, alpha: a, maxWidth: sw * 2 });

    /* 経路とパケット */
    var x0 = phoneX + pw * 0.6, x1 = serverX - sw * 0.6;
    nmPoly([[x0, midY], [x1, midY]], a * 0.6, { width: 1.2, seed: 200, dash: [5, 5], jitter: 0.1 });
    var cw = Math.min(W * 0.045, 30), chh = cw * 0.68;
    for (i = 0; i < 3; i++) {
      var u = ((p * 1.5 + i * 0.34) % 1);
      var px = lerp(x0, x1, u);
      ctx.save();
      ctx.globalAlpha = a * 0.9;
      ctx.strokeStyle = C.verm;
      ctx.lineWidth = Math.max(1.2, 1.4 * f);
      roundRectPath(px - cw / 2, midY - chh / 2, cw, chh, 3);
      ctx.stroke();
      ctx.restore();
      text('■', px, midY, {
        size: Math.max(9.5, chh * 0.62), alpha: a * 0.8, color: C.verm, maxWidth: cw
      });
    }
    text('公開鍵で包んだ中身', (x0 + x1) / 2, midY - Math.max(as * 2.2, chh * 1.8), {
      size: as, alpha: a * 0.95, maxWidth: x1 - x0
    });

    /* 盗聴者 */
    var ex = (x0 + x1) / 2, ey = midY + Math.max(as * 5.0, H * 0.20);
    var ea = clamp((p - 0.3) * 3, 0, 1);
    if (ea > 0.01) {
      nmPoly([[ex, ey - as * 1.6], [ex, ey + as * 0.6]], a * ea * 0.8, { width: 1.4, seed: 210 });
      nmDot(ex, ey - as * 2.3, Math.max(2.4, 3.0 * f), C.ink, a * ea * 0.9);
      text('7F 3A 91 …', ex + W * 0.075, ey - as * 1.2, {
        size: Math.max(9.5, as * 0.95), alpha: a * ea, color: C.light, align: 'left',
        family: MATH_FONT, maxWidth: W * 0.3
      });
      text('盗み見ても、乱数にしか見えない', ex, ey + as * 2.0, {
        size: as, alpha: a * ea * 0.95, color: C.ink, maxWidth: W * 0.6
      });
    }
    nmNote('2048ビット ≒ 600桁の素数を掛け合わせた鍵', b.x0 + (b.x1 - b.x0) / 2,
      Math.min(b.y1 - as * 1.6, ey + as * 3.6), a * clamp((p - 0.55) * 3, 0, 1),
      { size: as, maxWidth: b.x1 - b.x0 });
    if (num < 0) return;
  }

  function nm5QrCells() {
    var out = [], i, j;
    for (i = 0; i < 15; i++) {
      out.push([]);
      for (j = 0; j < 15; j++) out[i].push(0);
    }
    return out;
  }
  function nm5QrFinder(i, j) {
    /* 15×15 の3隅に 5×5 の位置検出パターン */
    var inTL = (i < 5 && j < 5);
    var inTR = (i < 5 && j >= 10);
    var inBL = (i >= 10 && j < 5);
    if (!(inTL || inTR || inBL)) return -1;
    var li = i % 10, lj = j % 10;
    if (inTR) { li = i % 10; lj = j - 10; }
    if (inBL) { li = i - 10; lj = j % 10; }
    if (inTL) { li = i; lj = j; }
    var ring = (li === 0 || li === 4 || lj === 0 || lj === 4);
    var core = (li >= 1 && li <= 3 && lj >= 1 && lj <= 3 && !(li === 2 && lj === 2) &&
      !(li === 1 && lj === 1) && !(li === 3 && lj === 3) && (li === 2 || lj === 2));
    return (ring || core) ? 1 : 0;
  }

  function nm5DrawQr(a) {
    var b = nmBox(), p = S.nm5P || 0;
    var as = nmAxisFs(), num = nmNumFs();
    var n = 15, i, j;
    var wide = !b.narrow && W >= 760;
    var areaW = wide ? (b.x1 - b.x0) * 0.46 : Math.min(b.x1 - b.x0, (b.y1 - b.y0) * 0.66);
    var cell = Math.min(areaW / n, (b.y1 - b.y0) * 0.70 / n);
    var ox = wide ? b.x0 + W * 0.02 : b.x0 + (b.x1 - b.x0 - cell * n) / 2;
    var oy = b.y0 + Math.max(as * 2.4, (b.y1 - b.y0) * 0.10);
    var f = fx();
    var blotR = cell * 3.6;
    var bcx = ox + cell * 8.2, bcy = oy + cell * 8.0;

    nmTop(a, 'QRコードは、傷を計算で直している', '余りの式（誤り訂正）が欠けたマスを復元する');

    for (i = 0; i < n; i++) {
      for (j = 0; j < n; j++) {
        var v = nm5QrFinder(i, j);
        if (v < 0) v = (rnd(i * 17 + j * 5 + 3) > 0.48) ? 1 : 0;
        if (!v) continue;
        var inBlot = (Math.pow((i + 0.5) * cell + ox - bcx, 2) + Math.pow((j + 0.5) * cell + oy - bcy, 2)) <
          Math.pow(blotR * 0.80, 2);
        var covered = (p > 0.38) && inBlot;
        var restored = covered && (p > 0.62);
        if (restored) continue;
        ctx.save();
        ctx.globalAlpha = a * (covered ? 0.30 : 0.92);
        ctx.fillStyle = C.ink;
        ctx.fillRect(ox + i * cell + cell * 0.10, oy + j * cell + cell * 0.10, cell * 0.80, cell * 0.80);
        ctx.restore();
      }
    }
    /* インクのシミ */
    var ba = clamp((p - 0.38) * 5, 0, 1);
    if (ba > 0.01) {
      ctx.save();
      ctx.globalAlpha = a * ba * 0.55;
      ctx.fillStyle = C.ink;
      ctx.beginPath();
      ctx.arc(bcx, bcy, blotR, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
    /* 復元（朱） */
    var ra = clamp((p - 0.62) * 4, 0, 1);
    if (ra > 0.01) {
      for (i = 0; i < n; i++) {
        for (j = 0; j < n; j++) {
          var v2 = nm5QrFinder(i, j);
          if (v2 < 0) v2 = (rnd(i * 17 + j * 5 + 3) > 0.48) ? 1 : 0;
          if (!v2) continue;
          var inB = (Math.pow((i + 0.5) * cell + ox - bcx, 2) + Math.pow((j + 0.5) * cell + oy - bcy, 2)) <
            Math.pow(blotR * 0.80, 2);
          if (!inB) continue;
          var rv = clamp((p - 0.62 - rnd(i * 3 + j) * 0.12) * 5, 0, 1);
          if (rv <= 0.01) continue;
          ctx.save();
          ctx.globalAlpha = a * rv;
          ctx.fillStyle = C.verm;
          ctx.fillRect(ox + i * cell + cell * 0.10, oy + j * cell + cell * 0.10, cell * 0.80, cell * 0.80);
          ctx.restore();
        }
      }
    }

    var tx = wide ? ox + cell * n + W * 0.05 : b.x0;
    var ty = wide ? oy + cell * 1.4 : oy + cell * n + as * 2.4;
    var tw = wide ? b.x1 - tx : b.x1 - b.x0;
    var alignT = wide ? 'left' : 'center';
    var xT = wide ? tx : b.x0 + (b.x1 - b.x0) / 2;
    /* 直感モデル：3つの数字と合計を記録しておけば1つ欠けても引き算で復元できる */
    var mA = clamp((p - 0.12) * 3.5, 0, 1);
    if (mA > 0.01) {
      text('しくみの例（合計も記録する）', xT, ty, {
        size: as, align: alignT, weight: 700, alpha: a * mA, color: C.indigo, maxWidth: tw
      });
      text('2, ？, 4（合計 11）→ 11−2−4 ＝ 5！', xT, ty + as * 1.65, {
        size: Math.min(num, as * 1.15), align: alignT, weight: 700, alpha: a * mA, color: C.ink, maxWidth: tw
      });
    }
    var lines = [
      'QRは余りの計算でこの考えを応用',
      '汚れたマス（朱色）を自動で復元できる'
    ];
    for (i = 0; i < lines.length; i++) {
      var la = clamp((p - 0.50 - i * 0.12) * 3, 0, 1);
      text(lines[i], xT, ty + as * (4.0 + i * 1.8), {
        size: i === 0 ? Math.min(num, as * 1.12) : as, align: alignT,
        weight: i === 0 ? 700 : 600, alpha: a * la * (i === 0 ? 1 : 0.95),
        color: i === 0 ? C.verm : C.ink, maxWidth: tw
      });
    }
    if (f < 0) return;
  }

  /* データの番号（棚は 番号 % 7） */
  var NM5_KEYS = [5, 12, 19, 26, 7, 14, 21, 9, 16, 23, 30, 11];

  function nm5DrawHash(a) {
    var b = nmBox(), p = S.nm5P || 0;
    var as = nmAxisFs(), num = nmNumFs();
    var rows = 7, i, k, r;
    var short = nmShort();
    var top = b.y0 + Math.max(as * (short ? 1.6 : 2.4), (b.y1 - b.y0) * 0.10);
    var rowH = (b.y1 - top - as * (short ? 1.0 : 2.4)) / rows;
    var labelW = Math.min(W * 0.16, 74);
    var x0 = b.x0 + labelW;
    var cw = Math.min(W * 0.10, 46);
    var chh = Math.min(rowH * (short ? 0.80 : 0.62), 30);
    var f = fx();

    nmTop(a, 'しまう時のルール：番号 ÷ 7 の余りの棚へ入れる（ハッシュ）', '例：番号26を探す → 26 ÷ 7 ＝ 余り5 → 5番の棚だけ見れば一発！');

    for (r = 0; r < rows; r++) {
      var cy = top + rowH * (r + 0.5);
      nmPoly([[x0 - 4, cy + rowH * 0.34], [b.x1, cy + rowH * 0.34]], a * 0.35,
        { width: 1, seed: 240 + r, jitter: 0.05 });
      text('棚 ' + r, b.x0, cy, {
        size: as, align: 'left', alpha: a * 0.9, weight: 700,
        color: r === 5 ? C.verm : C.ink, maxWidth: labelW - 2
      });
    }
    /* データ番号を余りの棚に配置 */
    var counts = [];
    for (r = 0; r < rows; r++) counts.push(0);
    var pos26 = null;
    for (i = 0; i < NM5_KEYS.length; i++) {
      var key = NM5_KEYS[i];
      var bucket = key % 7;
      var cue = 0.06 + i * 0.05;
      var rv = clamp((p - cue) * 6, 0, 1);
      var col = counts[bucket];
      var cx = x0 + cw * 0.5 + col * (cw + 6);
      var cy2 = top + rowH * (bucket + 0.5);
      if (col > 0) {
        nmPoly([[cx - cw - 6 + cw, cy2], [cx - cw * 0.5 + 2, cy2]], a * rv * 0.6,
          { width: 1.1, seed: 260 + i, jitter: 0.1 });
      }
      var isTarget = (key === 26);
      if (isTarget) pos26 = [cx, cy2];
      if (rv > 0.01) {
        nmChip(cx, cy2, cw, chh, String(key), {
          alpha: a * rv, size: Math.min(num, Math.max(9, chh * 0.66)),
          fill: isTarget ? 'rgba(217,78,65,0.14)' : '#FBF9F2',
          stroke: bucket === 5 ? 'rgba(217,78,65,.65)' : 'rgba(34,34,34,.30)',
          color: bucket === 5 ? C.verm : C.ink
        });
      }
      counts[bucket]++;
    }
    var la = clamp((p - 0.55) * 3, 0, 1);
    if (pos26 && la > 0.01 && !nmNarrow()) {
      text('← 26 ÷ 7 ＝ 余り 5', pos26[0] + cw * 0.65, pos26[1], {
        size: as, align: 'left', weight: 700, alpha: a * la, color: C.verm,
        maxWidth: Math.max(60, b.x1 - (pos26[0] + cw * 0.65))
      });
    }
    if (!short) {
      nmNote('12個のデータ番号が、7で割った余り（0〜6）の棚に自動で入る', b.x0 + (b.x1 - b.x0) / 2,
        b.y1 - as * 1.55, a * la * 0.95, { size: as, maxWidth: b.x1 - b.x0 });
    }
    if (la > 0.25) {
      text('割った余りがデータの住所になる → 5番の棚だけ見れば一発で見つかる', b.x0 + (b.x1 - b.x0) / 2, b.y1 - as * 0.35, {
        size: as, weight: 700, alpha: a * la * 0.95, color: C.verm, maxWidth: b.x1 - b.x0
      });
    }
    if (k < 0) return;
  }

  function nm5Draw(a) {
    var step = S.nm5Step | 0;
    if (step === 0) nm5DrawHttps(a);
    else if (step === 1) nm5DrawQr(a);
    else nm5DrawHash(a);
  }

  /* ================================================================== */
  /* Scene 6：整数が支えるデジタル社会（汎用エンジン＋独自データ）          */
  /* ================================================================== */
  function nm6RecapIcon(kind, c, x, y, s) {
    var i, ang;
    if (kind === 0) {
      /* 時計 */
      c.beginPath();
      c.arc(x, y, s * 0.92, 0, TAU);
      c.stroke();
      for (i = 0; i < 12; i++) {
        ang = i / 12 * TAU;
        c.beginPath();
        c.moveTo(x + Math.cos(ang) * s * 0.74, y + Math.sin(ang) * s * 0.74);
        c.lineTo(x + Math.cos(ang) * s * 0.86, y + Math.sin(ang) * s * 0.86);
        c.stroke();
      }
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + s * 0.42, y - s * 0.10);
      c.moveTo(x, y);
      c.lineTo(x - s * 0.10, y - s * 0.48);
      c.stroke();
    } else if (kind === 1) {
      /* バーコード */
      for (i = 0; i < 7; i++) {
        c.beginPath();
        c.moveTo(x - s * 0.86 + i * s * 0.28, y - s * 0.80);
        c.lineTo(x - s * 0.86 + i * s * 0.28, y + s * 0.80);
        c.stroke();
        if (i % 2 === 0) {
          c.beginPath();
          c.moveTo(x - s * 0.72 + i * s * 0.28, y - s * 0.80);
          c.lineTo(x - s * 0.72 + i * s * 0.28, y + s * 0.80);
          c.stroke();
        }
      }
    } else if (kind === 2) {
      /* タイル分割 */
      c.strokeRect(x - s * 0.92, y - s * 0.62, s * 1.84, s * 1.24);
      c.beginPath();
      c.moveTo(x + s * 0.30, y - s * 0.62);
      c.lineTo(x + s * 0.30, y + s * 0.62);
      c.moveTo(x + s * 0.30, y + s * 0.10);
      c.lineTo(x + s * 0.92, y + s * 0.10);
      c.stroke();
    } else if (kind === 3) {
      /* 電球3つ */
      for (i = 0; i < 3; i++) {
        c.beginPath();
        c.arc(x - s * 0.62 + i * s * 0.62, y - s * 0.12, s * 0.26, 0, TAU);
        c.stroke();
        c.beginPath();
        c.moveTo(x - s * 0.70 + i * s * 0.62, y + s * 0.42);
        c.lineTo(x - s * 0.54 + i * s * 0.62, y + s * 0.42);
        c.stroke();
      }
    } else if (kind === 4) {
      /* 南京錠 */
      c.strokeRect(x - s * 0.62, y - s * 0.10, s * 1.24, s * 0.86);
      c.beginPath();
      c.arc(x, y - s * 0.10, s * 0.40, Math.PI, 0);
      c.stroke();
      c.beginPath();
      c.arc(x, y + s * 0.28, s * 0.13, 0, TAU);
      c.fill();
    } else {
      /* QR */
      var q = [[0, 0], [1, 0], [0, 1]];
      for (i = 0; i < 3; i++) {
        c.strokeRect(x - s * 0.86 + q[i][0] * s * 1.00, y - s * 0.86 + q[i][1] * s * 1.00, s * 0.72, s * 0.72);
        c.strokeRect(x - s * 0.70 + q[i][0] * s * 1.00, y - s * 0.70 + q[i][1] * s * 1.00, s * 0.40, s * 0.40);
      }
      for (i = 0; i < 3; i++) {
        c.beginPath();
        c.rect(x + s * 0.22 + (i % 2) * s * 0.34, y + s * 0.10 + Math.floor(i / 2) * s * 0.34, s * 0.24, s * 0.24);
        c.fill();
      }
    }
  }

  function nm6TypeGlyph(kind, c, x, y, s) {
    var i, ang;
    if (kind === 0) {
      /* 12目盛りの時計円 */
      c.beginPath();
      c.arc(x, y, s * 0.88, 0, TAU);
      c.stroke();
      for (i = 0; i < 12; i++) {
        ang = i / 12 * TAU;
        c.beginPath();
        c.moveTo(x + Math.cos(ang) * s * 0.68, y + Math.sin(ang) * s * 0.68);
        c.lineTo(x + Math.cos(ang) * s * 0.82, y + Math.sin(ang) * s * 0.82);
        c.stroke();
      }
    } else if (kind === 1) {
      /* 正方形で切り分けた長方形 */
      c.strokeRect(x - s * 0.94, y - s * 0.56, s * 1.88, s * 1.12);
      c.beginPath();
      c.moveTo(x + s * 0.24, y - s * 0.56);
      c.lineTo(x + s * 0.24, y + s * 0.56);
      c.moveTo(x + s * 0.24, y + s * 0.16);
      c.lineTo(x + s * 0.94, y + s * 0.16);
      c.stroke();
    } else if (kind === 2) {
      /* 3つのビット電球 */
      for (i = 0; i < 3; i++) {
        c.beginPath();
        c.arc(x - s * 0.58 + i * s * 0.58, y - s * 0.14, s * 0.24, 0, TAU);
        c.stroke();
        c.beginPath();
        c.moveTo(x - s * 0.66 + i * s * 0.58, y + s * 0.36);
        c.lineTo(x - s * 0.50 + i * s * 0.58, y + s * 0.36);
        c.stroke();
      }
      c.beginPath();
      c.moveTo(x - s * 0.86, y + s * 0.72);
      c.lineTo(x + s * 0.86, y + s * 0.72);
      c.stroke();
    } else if (kind === 3) {
      /* 鍵穴のある南京錠 */
      c.strokeRect(x - s * 0.58, y - s * 0.06, s * 1.16, s * 0.80);
      c.beginPath();
      c.arc(x, y - s * 0.06, s * 0.36, Math.PI, 0);
      c.stroke();
      c.beginPath();
      c.arc(x, y + s * 0.26, s * 0.12, 0, TAU);
      c.fill();
      c.beginPath();
      c.moveTo(x, y + s * 0.36);
      c.lineTo(x, y + s * 0.62);
      c.stroke();
    } else {
      /* 欠けたマスが戻る格子 */
      for (i = 0; i < 3; i++) {
        c.strokeRect(x - s * 0.86 + (i % 2) * s * 0.56, y - s * 0.72 + Math.floor(i / 2) * s * 0.62, s * 0.44, s * 0.44);
      }
      c.strokeRect(x + s * 0.16, y - s * 0.10, s * 0.44, s * 0.44);
      c.beginPath();
      c.arc(x + s * 0.38, y + s * 0.12, s * 0.34, 0, TAU);
      c.stroke();
    }
  }

  /* 24事例のアイコン（3〜7本の簡略な線画） */
  function nm6ExGlyph(k, c, x, y, s) {
    var i, ang, t, px, py;
    if (k === 0) {
      /* ネット暗号：鍵穴 */
      c.beginPath();
      c.arc(x, y - s * 0.10, s * 0.30, 0, TAU);
      c.stroke();
      c.beginPath();
      c.moveTo(x, y + s * 0.18);
      c.lineTo(x, y + s * 0.62);
      c.stroke();
      c.beginPath();
      c.arc(x, y, s * 0.72, Math.PI * 1.15, Math.PI * 1.85);
      c.stroke();
    } else if (k === 1) {
      /* 電子決済：カード */
      c.strokeRect(x - s * 0.84, y - s * 0.52, s * 1.68, s * 1.04);
      c.beginPath();
      c.moveTo(x - s * 0.84, y - s * 0.16);
      c.lineTo(x + s * 0.84, y - s * 0.16);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.60, y + s * 0.34);
      c.lineTo(x - s * 0.20, y + s * 0.34);
      c.stroke();
    } else if (k === 2) {
      /* 個人番号：身分証 */
      c.strokeRect(x - s * 0.56, y - s * 0.72, s * 1.12, s * 1.44);
      c.beginPath();
      c.arc(x, y - s * 0.28, s * 0.20, 0, TAU);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.34, y + s * 0.48);
      c.lineTo(x + s * 0.34, y + s * 0.48);
      c.stroke();
    } else if (k === 3) {
      /* バーコード */
      for (i = 0; i < 6; i++) {
        c.beginPath();
        c.moveTo(x - s * 0.80 + i * s * 0.30, y - s * 0.56);
        c.lineTo(x - s * 0.80 + i * s * 0.30, y + s * 0.56);
        c.stroke();
      }
    } else if (k === 4) {
      /* QRコード */
      c.strokeRect(x - s * 0.76, y - s * 0.76, s * 0.56, s * 0.56);
      c.strokeRect(x + s * 0.20, y - s * 0.76, s * 0.56, s * 0.56);
      c.strokeRect(x - s * 0.76, y + s * 0.20, s * 0.56, s * 0.56);
      c.beginPath();
      c.rect(x + s * 0.24, y + s * 0.24, s * 0.20, s * 0.20);
      c.fill();
    } else if (k === 5) {
      /* 書籍番号：本 */
      c.strokeRect(x - s * 0.40, y - s * 0.76, s * 0.94, s * 1.52);
      c.beginPath();
      c.moveTo(x - s * 0.40, y - s * 0.76);
      c.lineTo(x - s * 0.56, y - s * 0.64);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.22, y - s * 0.40);
      c.lineTo(x + s * 0.36, y - s * 0.40);
      c.moveTo(x - s * 0.22, y - s * 0.16);
      c.lineTo(x + s * 0.36, y - s * 0.16);
      c.stroke();
    } else if (k === 6) {
      /* カード検算：カードとチェック */
      c.strokeRect(x - s * 0.86, y - s * 0.52, s * 1.44, s * 0.92);
      c.beginPath();
      c.moveTo(x + s * 0.46, y + s * 0.16);
      c.lineTo(x + s * 0.62, y + s * 0.36);
      c.lineTo(x + s * 0.90, y - s * 0.24);
      c.stroke();
    } else if (k === 7) {
      /* 口座番号：通帳 */
      c.strokeRect(x - s * 0.72, y - s * 0.60, s * 1.44, s * 1.20);
      for (i = 0; i < 3; i++) {
        c.beginPath();
        c.moveTo(x - s * 0.56, y - s * 0.26 + i * s * 0.34);
        c.lineTo(x + s * 0.56, y - s * 0.26 + i * s * 0.34);
        c.stroke();
      }
    } else if (k === 8) {
      /* 2進法：0と1 */
      c.beginPath();
      c.ellipse(x - s * 0.44, y, s * 0.28, s * 0.62, 0, 0, TAU);
      c.stroke();
      c.beginPath();
      c.moveTo(x + s * 0.42, y - s * 0.62);
      c.lineTo(x + s * 0.42, y + s * 0.62);
      c.moveTo(x + s * 0.18, y - s * 0.40);
      c.lineTo(x + s * 0.42, y - s * 0.62);
      c.stroke();
    } else if (k === 9) {
      /* 文字コード：あ */
      c.strokeRect(x - s * 0.22, y - s * 0.80, s * 0.44, s * 1.60);
      c.beginPath();
      c.moveTo(x - s * 0.54, y - s * 0.20);
      c.lineTo(x + s * 0.54, y - s * 0.20);
      c.moveTo(x - s * 0.30, y + s * 0.28);
      c.quadraticCurveTo(x, y + s * 0.60, x + s * 0.34, y + s * 0.18);
      c.stroke();
    } else if (k === 10) {
      /* 色の数値：3つの丸 */
      for (i = 0; i < 3; i++) {
        c.beginPath();
        c.arc(x - s * 0.56 + (i % 2) * s * 0.56, y - s * 0.30 + Math.floor(i / 2) * s * 0.56, s * 0.30, 0, TAU);
        c.stroke();
      }
      c.beginPath();
      c.moveTo(x - s * 0.86, y + s * 0.72);
      c.lineTo(x + s * 0.86, y + s * 0.72);
      c.stroke();
    } else if (k === 11) {
      /* デジタル音：波形 */
      c.beginPath();
      for (i = 0; i <= 18; i++) {
        t = i / 18;
        px = x - s * 0.86 + t * s * 1.72;
        py = y - Math.sin(t * TAU * 2) * s * 0.50;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke();
    } else if (k === 12) {
      /* ハッシュ：棚と鎖 */
      c.strokeRect(x - s * 0.84, y - s * 0.52, s * 0.60, s * 0.52);
      c.strokeRect(x - s * 0.10, y - s * 0.52, s * 0.44, s * 0.34);
      c.strokeRect(x - s * 0.10, y - s * 0.06, s * 0.44, s * 0.34);
      c.beginPath();
      c.moveTo(x + s * 0.34, y - s * 0.35);
      c.lineTo(x + s * 0.58, y - s * 0.35);
      c.stroke();
    } else if (k === 13) {
      /* 電子署名：ペン先 */
      c.beginPath();
      c.moveTo(x - s * 0.72, y + s * 0.56);
      c.lineTo(x + s * 0.34, y - s * 0.66);
      c.lineTo(x + s * 0.52, y - s * 0.44);
      c.lineTo(x - s * 0.52, y + s * 0.62);
      c.closePath();
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.72, y + s * 0.56);
      c.lineTo(x - s * 0.24, y + s * 0.50);
      c.stroke();
    } else if (k === 14) {
      /* 分散台帳：つながるブロック */
      for (i = 0; i < 3; i++) {
        c.strokeRect(x - s * 0.86 + i * s * 0.60, y - s * 0.34, s * 0.44, s * 0.68);
      }
      c.beginPath();
      c.moveTo(x - s * 0.42, y);
      c.lineTo(x - s * 0.26, y);
      c.moveTo(x + s * 0.18, y);
      c.lineTo(x + s * 0.34, y);
      c.stroke();
    } else if (k === 15) {
      /* 乱数生成：散らばる点 */
      for (i = 0; i < 8; i++) {
        c.beginPath();
        c.arc(x + (rnd(i * 3.7 + 2) - 0.5) * s * 1.60, y + (rnd(i * 8.3 + 5) - 0.5) * s * 1.30,
          Math.max(1, s * 0.10), 0, TAU);
        c.fill();
      }
    } else if (k === 16) {
      /* カレンダー */
      c.strokeRect(x - s * 0.76, y - s * 0.60, s * 1.52, s * 1.20);
      c.beginPath();
      c.moveTo(x - s * 0.76, y - s * 0.20);
      c.lineTo(x + s * 0.76, y - s * 0.20);
      c.moveTo(x - s * 0.36, y - s * 0.76);
      c.lineTo(x - s * 0.36, y - s * 0.48);
      c.moveTo(x + s * 0.36, y - s * 0.76);
      c.lineTo(x + s * 0.36, y - s * 0.48);
      c.stroke();
      for (i = 0; i < 2; i++) {
        c.beginPath();
        c.rect(x - s * 0.46 + i * s * 0.56, y + s * 0.02, s * 0.24, s * 0.24);
        c.fill();
      }
    } else if (k === 17) {
      /* うるう年：2月と+1 */
      c.strokeRect(x - s * 0.62, y - s * 0.64, s * 1.10, s * 1.28);
      c.beginPath();
      c.moveTo(x + s * 0.62, y - s * 0.30);
      c.lineTo(x + s * 0.62, y + s * 0.36);
      c.moveTo(x + s * 0.32, y + s * 0.04);
      c.lineTo(x + s * 0.62, y + s * 0.36);
      c.lineTo(x + s * 0.92, y + s * 0.04);
      c.stroke();
    } else if (k === 18) {
      /* 時間割：表 */
      c.strokeRect(x - s * 0.82, y - s * 0.62, s * 1.64, s * 1.24);
      c.beginPath();
      for (i = 1; i < 3; i++) {
        c.moveTo(x - s * 0.82, y - s * 0.62 + i * s * 0.42);
        c.lineTo(x + s * 0.82, y - s * 0.62 + i * s * 0.42);
      }
      c.moveTo(x - s * 0.24, y - s * 0.62);
      c.lineTo(x - s * 0.24, y + s * 0.62);
      c.moveTo(x + s * 0.30, y - s * 0.62);
      c.lineTo(x + s * 0.30, y + s * 0.62);
      c.stroke();
    } else if (k === 19) {
      /* タイル割：正方形の並び */
      c.strokeRect(x - s * 0.86, y - s * 0.56, s * 0.66, s * 0.66);
      c.strokeRect(x - s * 0.20, y - s * 0.56, s * 0.66, s * 0.66);
      c.strokeRect(x - s * 0.20, y + s * 0.10, s * 0.66, s * 0.46);
    } else if (k === 20) {
      /* 歯車の数：歯車 */
      c.beginPath();
      c.arc(x, y, s * 0.50, 0, TAU);
      c.stroke();
      for (i = 0; i < 8; i++) {
        ang = i / 8 * TAU;
        c.beginPath();
        c.moveTo(x + Math.cos(ang) * s * 0.62, y + Math.sin(ang) * s * 0.62);
        c.lineTo(x + Math.cos(ang) * s * 0.92, y + Math.sin(ang) * s * 0.92);
        c.stroke();
      }
    } else if (k === 21) {
      /* 音階比率：鍵盤 */
      c.strokeRect(x - s * 0.88, y - s * 0.34, s * 1.76, s * 0.72);
      c.beginPath();
      for (i = 1; i < 5; i++) {
        c.moveTo(x - s * 0.88 + i * s * 0.35, y - s * 0.34);
        c.lineTo(x - s * 0.88 + i * s * 0.35, y + s * 0.38);
      }
      c.stroke();
      for (i = 0; i < 3; i++) {
        c.beginPath();
        c.rect(x - s * 0.70 + i * s * 0.35, y - s * 0.34, s * 0.18, s * 0.44);
        c.fill();
      }
    } else if (k === 22) {
      /* 衛星通信：アンテナと電波 */
      c.beginPath();
      c.arc(x - s * 0.10, y + s * 0.20, s * 0.52, Math.PI * 0.15, Math.PI * 0.85, true);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.10, y + s * 0.20);
      c.lineTo(x + s * 0.46, y - s * 0.62);
      c.stroke();
      for (i = 0; i < 2; i++) {
        c.beginPath();
        c.arc(x + s * 0.50, y - s * 0.68, s * (0.24 + i * 0.20), Math.PI * 0.9, Math.PI * 1.6);
        c.stroke();
      }
    } else {
      /* データ修復：欠けたマスが戻る */
      for (i = 0; i < 4; i++) {
        c.strokeRect(x - s * 0.80 + (i % 2) * s * 0.44, y - s * 0.56 + Math.floor(i / 2) * s * 0.44, s * 0.34, s * 0.34);
      }
      c.strokeRect(x + s * 0.10, y - s * 0.06, s * 0.34, s * 0.34);
      c.beginPath();
      c.arc(x + s * 0.28, y + s * 0.16, s * 0.30, 0, TAU);
      c.stroke();
    }
  }

  /* 結び：循環する余りの円と、素数の鍵が重なって光る */
  function nm6DrawClose(c, w, h, a, st) {
    if (a <= 0.01) return;
    var f = Math.max(0.8, Math.min(1.4, w / 1000));
    var tan = clamp(st && st.tan != null ? st.tan : 0, 0, 1);
    var short = h < 330;
    var cx = w * 0.5, cy = h * (short ? 0.44 : 0.50);
    var R = Math.min(w * (short ? 0.20 : 0.23), h * (short ? 0.24 : 0.27));
    var i, ang, x, y;

    c.save();
    c.globalAlpha = a;
    c.strokeStyle = C.ink;
    c.lineWidth = Math.max(1.4, 1.7 * f);
    c.beginPath();
    c.arc(cx, cy, R, 0, TAU);
    c.stroke();
    c.restore();

    /* 12の目盛りと余りの数字 */
    for (i = 0; i < 12; i++) {
      ang = i / 12 * TAU - Math.PI / 2;
      x = cx + Math.cos(ang) * R * 0.90;
      y = cy + Math.sin(ang) * R * 0.90;
      nmPoly([[x, y], [cx + Math.cos(ang) * R * 0.98, cy + Math.sin(ang) * R * 0.98]], a * 0.55,
        { width: 1, seed: 300 + i, jitter: 0 });
      text(String(i), cx + Math.cos(ang) * R * 0.78, cy + Math.sin(ang) * R * 0.78, {
        size: Math.max(9.5, Math.min(13, R * 0.16)), alpha: a * 0.85, maxWidth: R * 0.3
      });
    }
    /* 回り続ける針（南京錠の下に潜らせないよう短めにする） */
    ang = -Math.PI / 2 + TAU * (0.25 + 0.75 * tan);
    nmPoly([[cx, cy], [cx + Math.cos(ang) * R * 0.62, cy + Math.sin(ang) * R * 0.62]], a,
      { color: C.verm, width: Math.max(2, 2.6 * f), seed: 320 });

    /* 素数の鍵（南京錠） */
    var la = clamp(tan * 1.3, 0, 1);
    if (la > 0.01) {
      var ls = R * 0.34;
      c.save();
      c.globalAlpha = a * la;
      /* 本体は紙色で塗り、下の針を隠す */
      c.fillStyle = '#F7F4EC';
      c.fillRect(cx - ls * 0.70, cy + ls * 0.05, ls * 1.40, ls * 1.15);
      c.strokeStyle = C.verm;
      c.lineWidth = Math.max(1.6, 2.0 * f);
      c.strokeRect(cx - ls * 0.70, cy + ls * 0.05, ls * 1.40, ls * 1.15);
      c.beginPath();
      c.arc(cx, cy + ls * 0.05, ls * 0.50, Math.PI, 0);
      c.stroke();
      c.fillStyle = C.verm;
      c.beginPath();
      c.arc(cx, cy + ls * 0.48, ls * 0.15, 0, TAU);
      c.fill();
      c.beginPath();
      c.moveTo(cx, cy + ls * 0.58);
      c.lineTo(cx, cy + ls * 0.98);
      c.lineWidth = Math.max(1.4, 1.8 * f);
      c.stroke();
      c.restore();
    }
    /* 光るリング */
    var ga = clamp((tan - 0.4) / 0.6, 0, 1);
    if (ga > 0.01) {
      for (i = 0; i < 2; i++) {
        c.save();
        c.globalAlpha = a * ga * (0.30 - i * 0.12);
        c.strokeStyle = C.verm;
        c.lineWidth = Math.max(2, 3 * f);
        c.beginPath();
        c.arc(cx, cy, R * (1.08 + i * 0.10), 0, TAU);
        c.stroke();
        c.restore();
      }
    }
    var tx = w / 2;
    var lineH = Math.max(12, h * 0.030);
    var ty = Math.min(h * 0.94 - lineH * 1.5, cy + R * 1.14 + lineH * 1.2);
    text('「余り」の円と、素数の鍵', tx, ty, {
      size: nmHeadSize('「余り」の円と、素数の鍵'), weight: 700, alpha: a * clamp(tan * 1.4, 0, 1),
      maxWidth: w * 0.94
    });
    text('小学校からなじみの割り算が、デジタルの信頼を守る', tx, ty + lineH * 1.25, {
      size: Math.max(10.5, Math.min(14, 12 * f)), alpha: a * clamp((tan - 0.4) * 2, 0, 1) * 0.92,
      color: C.ink, maxWidth: w * 0.94
    });
  }

  /* 点灯時刻は MP3 の無音区間を実測して同期（voiceAt 0.3s 加算済み） */
  var NM6_RECAP_T = [300, 1940, 3720, 5720, 7820, 9580];
  var NM6_K1_T = [5080, 9980, 15480];
  var NM6_K2_T = [300, 5800];
  var NM6_EX_T = [
    4290, 4640, 7330, 9460, 11050, 12120, 13970, 14880, 15840, 17110, 19150, 19970,
    20910, 21260, 21970, 23340, 24120, 25070, 26380, 28290, 28870, 29720, 30940, 32160
  ];

  var NM6_EX_LABELS = [
    'ネット暗号', '電子決済', '個人番号', 'バーコード', 'QRコード', '書籍番号',
    'カード検算', '口座番号', '2進法', '文字コード', '色の数値', 'デジタル音',
    'ハッシュ', '電子署名', '分散台帳', '乱数生成', 'カレンダー', 'うるう年',
    '時間割', 'タイル割', '歯車の数', '音階比率', '衛星通信', 'データ修復'
  ];

  var NM6 = {
    heading: 'デジタルや安全を支える場面なら、何でも。',
    headingLines: ['デジタルや安全を', '支える場面なら、何でも。'],
    kindsTitle: '整数と暗号の使い方 5つ',
    recap: [
      { label: '時計', draw: function (c, x, y, s) { nm6RecapIcon(0, c, x, y, s); } },
      { label: 'バーコード', lines: ['バー', 'コード'], draw: function (c, x, y, s) { nm6RecapIcon(1, c, x, y, s); } },
      { label: 'タイル', draw: function (c, x, y, s) { nm6RecapIcon(2, c, x, y, s); } },
      { label: '電球', draw: function (c, x, y, s) { nm6RecapIcon(3, c, x, y, s); } },
      { label: '南京錠', lines: ['南京', '錠'], draw: function (c, x, y, s) { nm6RecapIcon(4, c, x, y, s); } },
      { label: 'QR', draw: function (c, x, y, s) { nm6RecapIcon(5, c, x, y, s); } }
    ],
    types: [
      { title: '余りで検算', sub: 'バーコード・周期', draw: function (c, x, y, s) { nm6TypeGlyph(0, c, x, y, s); } },
      { title: '共通単位', sub: '互除法・約分', draw: function (c, x, y, s) { nm6TypeGlyph(1, c, x, y, s); } },
      { title: '0と1で表す', sub: '2進法・デジタル', draw: function (c, x, y, s) { nm6TypeGlyph(2, c, x, y, s); } },
      { title: '素数で守る', sub: '公開鍵暗号', draw: function (c, x, y, s) { nm6TypeGlyph(3, c, x, y, s); } },
      { title: '傷を修復', sub: 'QR・通信補正', draw: function (c, x, y, s) { nm6TypeGlyph(4, c, x, y, s); } }
    ],
    examples: [],
    close: nm6DrawClose,
    t: { recap: NM6_RECAP_T, k1: NM6_K1_T, k2: NM6_K2_T, ex: NM6_EX_T }
  };
  (function () {
    for (var i = 0; i < 24; i++) {
      (function (idx) {
        NM6.examples.push({
          label: NM6_EX_LABELS[idx],
          draw: function (c, x, y, s) { nm6ExGlyph(idx, c, x, y, s); }
        });
      }(i));
    }
  }());

  function nm6Enter(step) { nmEnter(6); s6gEnter(NM6, S.nm6, step); }
  function nm6Tick(step, ms) { s6gTick(NM6, S.nm6, step, ms); }

  /* 汎用エンジンの見出し（14px 目安）を 16px で描き直す */
  function nm6Draw(a) {
    var st = S.nm6;
    if (!st || a <= 0.01) return;
    var savedH = NM6.heading, savedK = NM6.kindsTitle;
    if (st.gridA > 0.01) NM6.heading = '';
    if (st.kindsA > 0.01) NM6.kindsTitle = '';
    drawScene6Generic(NM6, st, a);
    NM6.heading = savedH;
    NM6.kindsTitle = savedK;
    var i;
    if (st.gridA > 0.01) {
      var L = s6gGridGeo(NM6);
      text(savedH, L.hcx, L.headTop + L.hLH * 0.5, {
        size: Math.min(16, Math.max(13, nmHeadSize(savedH))), weight: 700,
        alpha: a * st.gridA, maxWidth: W * 0.92
      });
    }
    if (st.kindsA > 0.01) {
      var kt = savedK;
      text(kt, W / 2, (W < 560) ? H * 0.055 : H * 0.13, {
        size: Math.min(16, Math.max(13, nmHeadSize(kt))), weight: 700,
        alpha: a * st.kindsA * 0.78, maxWidth: W * 0.94
      });
    }
    if (i < 0) return;
  }

  /* ================================================================== */
  /* 体験（nmg ／ nmb ／ nmr）の読み上げ                                  */
  /* ================================================================== */
  function nmUpdateReadout(str) {
    if (!readoutEl) return;
    if (readoutEl.textContent !== str) readoutEl.textContent = str;
  }
  function nmReadoutG() {
    var A = clamp(Math.round(S.nmgA || 30), 12, 36);
    nmUpdateReadout('横 a = ' + A + ' ／ 縦 18 ／ 最大公約数 ' + nmGcd(A, 18));
    if (nValue) nValue.textContent = String(A);
  }
  function nmReadoutB() {
    var N = clamp(Math.round(S.nmbN || 0), 0, 31);
    nmUpdateReadout('N = ' + N + ' ／ 2進数 (' + nm3BinStr(N) + ')₂');
    if (nValue) nValue.textContent = String(N);
  }
  function nmReadoutR() {
    var m = clamp(Math.round(S.nmrM || 7), 2, 31);
    var c = modPow(m, NM4_E, NM4_N);
    nmUpdateReadout('元の数字 ' + m + ' ／ 暗号文 ' + c + ' ／ 元に戻す（復号） ' + modPow(c, NM4_D, NM4_N));
    if (nValue) nValue.textContent = String(m);
  }

  /* 体験中は、テンプレートの既定の読み上げ（x = …）に上書きさせない */
  function nmPromptActive() {
    if (mode !== 'waiting' || !promptEl || promptEl.hidden) return false;
    var k = promptKind();
    return k === 'nmg' || k === 'nmb' || k === 'nmr';
  }
  /* 読み上げ行の textContent に「x = …」を書き込ませないフック。
     他単元も同じ要素にフックを付けるため、単元を選び直すたびに付け直して
     この単元のぶんが有効になるようにする（他単元の表示には触れない）。 */
  function nmInstallGuard() {
    try {
      if (!readoutEl) return;
      var desc = Object.getOwnPropertyDescriptor(Node.prototype, 'textContent');
      if (!desc || !desc.set) return;
      Object.defineProperty(readoutEl, 'textContent', {
        configurable: true,
        get: function () { return desc.get.call(this); },
        set: function (v) {
          if (nmPromptActive() && /^x = /.test(String(v))) return;
          desc.set.call(this, v);
        }
      });
    } catch (e) { /* 失敗しても表示が少し残るだけ */ }
  }
  nmInstallGuard();

  /* ================================================================== */
  /* 本描画                                                              */
  /* ================================================================== */
  function nmDraw() {
    if (S.nm1A > 0.01) nm1Draw(S.nm1A);
    if (S.nm2A > 0.01) nm2Draw(S.nm2A);
    if (S.nm3A > 0.01) nm3Draw(S.nm3A);
    if (S.nm4A > 0.01) nm4Draw(S.nm4A);
    if (S.nm5A > 0.01) nm5Draw(S.nm5A);
    if (S.nm6A > 0.01) nm6Draw(S.nm6A);
  }

  /* ================================================================== */
  /* ステップ定義（23ステップ）                                          */
  /* ================================================================== */
  var STEPS_NUM = [
    /* ---- Scene 1：時計の算数「余り」がミスを見つける ---- */
    {
      id: 'nm1-clock', scene: 1, dur: 9000, voiceAt: 0.3,
      speech: '今の十時から五時間後は、十五時ではなく三時になります。十二で割った余りだけを見る、時計の算数です。',
      enter: function () { nmE1(0); },
      tick: function (p, ms) { nmT1(0, ms); }
    },
    {
      id: 'nm1-mod', scene: 1, dur: 9000, voiceAt: 0.3,
      speech: 'どんなに大きな数でも、割った余りでグループ分けする考え方を、合同式と呼びます。曜日やカレンダーの計算もこれです。',
      enter: function () { nmE1(1); },
      tick: function (p, ms) { nmT1(1, ms); }
    },
    {
      id: 'nm1-barcode', scene: 1, dur: 10500, voiceAt: 0.3,
      speech: '商品のバーコードの最後の一桁は、ミス発見専用の検査数字です。桁ごとに一倍・三倍と重みを変えて足した余りから決まっているので、一桁の読み違いや入れ違いもすぐ見抜けます。',
      enter: function () { nmE1(2); },
      tick: function (p, ms) { nmT1(2, ms); }
    },
    {
      id: 'nm1-isbn', scene: 1, dur: 11500, voiceAt: 0.3,
      speech: '本の番号にも同じ仕組みがあります。桁ごとに重みをかけて足し、最後の一桁まで全部足した合計が、ちょうど十で割り切れるかを確かめるんです。',
      enter: function () { nmE1(3); },
      tick: function (p, ms) { nmT1(3, ms); }
    },
    /* ---- Scene 2：タイルを敷き詰める「ユークリッドの互除法」 ---- */
    {
      id: 'nm2-gcd', scene: 2, dur: 9500, voiceAt: 0.3,
      speech: '縦十八、横三十の長方形を、できるだけ大きな同じ正方形のタイルで隙間なく敷き詰めたいとき、タイルの大きさはいくつでしょう。',
      enter: function () { nmE2(0); },
      tick: function (p, ms) { nmT2(0, ms); }
    },
    {
      id: 'nm2-euclid', scene: 2, dur: 10500, voiceAt: 0.3,
      speech: '短いへんと同じ正方形を端から切り取り、余った長方形に同じことを繰り返します。縦と横の両方を割り切る最大の数が最大公約数です。このように余りで割り算を繰り返して素早く見つける方法を、ユークリッドの互除法と呼びます。',
      enter: function () { nmE2(1); },
      tick: function (p, ms) { nmT2(1, ms); }
    },
    {
      id: 'nm2-why', scene: 2, dur: 12000, voiceAt: 0.3,
      speech: 'なぜ余りで置き換えてよいのか。三十と十八を同じ大きさのタイルで敷けるなら、十八を切り取った残りの十二も、必ず同じタイルでぴったり敷き詰められるからです。',
      enter: function () { nmE2(2); },
      tick: function (p, ms) { nmT2(2, ms); }
    },
    {
      id: 'nm2-play', scene: 2, dur: 7500, voiceAt: 0.3,
      interactive: true, interactiveKind: 'nmg',
      speech: '横の長さを変えて、正方形に切り分けられる手順と、最大公約数がどう変わるか確かめてみましょう。',
      enter: function () { nmE2(3); },
      tick: function (p, ms) { nmT2(3, ms); }
    },
    /* ---- Scene 3：0と1だけで世界を表す「2進法」 ---- */
    {
      id: 'nm3-bit', scene: 3, dur: 13000, voiceAt: 0.3,
      speech: 'コンピュータの中にあるのは、電気のオンとオフ、つまり一とゼロだけ。十進法が一、十、百と十倍ずつ増えるのに対し、二進法は一、二、四、八、十六と二倍ずつ増える重みを使います。',
      enter: function () { nmE3(0); },
      tick: function (p, ms) { nmT3(0, ms); }
    },
    {
      id: 'nm3-play', scene: 3, dur: 7500, voiceAt: 0.3,
      interactive: true, interactiveKind: 'nmb',
      speech: 'スライダーで数字を動かして、どの電球が光ればその数を作れるか、確かめてみましょう。',
      enter: function () { nmE3(1); },
      tick: function (p, ms) { nmT3(1, ms); }
    },
    {
      id: 'nm3-media', scene: 3, dur: 9000, voiceAt: 0.3,
      speech: '文字には番号表を割り当て、色は赤・緑・青の強さをゼロから二百五十五の数字に、音は波の高さを細かい時間ごとの数字に換えて、すべてゼロと一、ビットで記録します。デジタルの土台は整数の世界なんです。',
      enter: function () { nmE3(2); },
      tick: function (p, ms) { nmT3(2, ms); }
    },
    {
      id: 'nm3-hex', scene: 3, dur: 14000, voiceAt: 0.3,
      speech: '二進法の四桁は、ゼロから十五までの十六通りを表せます。十から十五をAからFの一文字に割り当てたのが十六進法。だから長いゼロと一の並びを、画面の色コードのように短く書けるんです。',
      enter: function () { nmE3(3); },
      tick: function (p, ms) { nmT3(3, ms); }
    },
    /* ---- Scene 4：素数と余りがつくる「ネットの暗号」 ---- */
    {
      id: 'nm4-prime', scene: 4, dur: 9500, voiceAt: 0.3,
      speech: 'ネット通販では事前に合鍵を手渡しできないため、誰でも鍵をかけられる『公開鍵』と、本人だけが開けられる『秘密鍵』に分ける公開鍵暗号を使います。支えているのは素数のかけ算。二つの素数をかけるのは一瞬ですが、掛け合わせた巨大な数から元の二つを見つけるのはスーパーコンピュータでも気が遠くなるほど大変なんです。',
      enter: function () { nmE4(0); },
      tick: function (p, ms) { nmT4(0, ms); }
    },
    {
      id: 'nm4-rsa', scene: 4, dur: 15500, voiceAt: 0.3,
      speech: '送りたい数字を三乗して三十三で割った余りに変える『鍵かけルール』は世界中に公開しても安全です。元の数に戻す秘密の鍵、七乗を作るには、三十三を三かける十一に素因数分解する知識が本人だけに必要だからです。',
      enter: function () { nmE4(1); },
      tick: function (p, ms) { nmT4(1, ms); }
    },
    {
      id: 'nm4-play', scene: 4, dur: 7500, voiceAt: 0.3,
      interactive: true, interactiveKind: 'nmr',
      speech: '送りたい数字を動かして、暗号の数字に変わり、秘密の鍵でぴったり元に戻る様子を試してみましょう。',
      enter: function () { nmE4(2); },
      tick: function (p, ms) { nmT4(2, ms); }
    },
    /* ---- Scene 5：見えない鍵と、傷を直すコード ---- */
    {
      id: 'nm5-https', scene: 5, dur: 10000, voiceAt: 0.3,
      speech: 'ネットショッピングやメッセージのやり取りでは、何百桁もの素数が鍵となり、途中の誰かに見られても中身が読めないよう守っています。',
      enter: function () { nmE5(0); },
      tick: function (p, ms) { nmT5(0, ms); }
    },
    {
      id: 'nm5-qr', scene: 5, dur: 14000, voiceAt: 0.3,
      speech: 'たとえば三つの数字の合計も一緒に記録しておけば、一つ汚れて読めなくなっても、残りの引き算で元に戻せます。QRコードもこの考え方を整数の余りで広げ、欠けた部分を計算で復元しているんです。',
      enter: function () { nmE5(1); },
      tick: function (p, ms) { nmT5(1, ms); }
    },
    {
      id: 'nm5-hash', scene: 5, dur: 12500, voiceAt: 0.3,
      speech: '大量のデータから目的の番号を端から探すと時間がかかります。そこでデータをしまうときに、『番号を七で割った余り』の棚へ振り分けておくのがハッシュの仕組みです。番号二十六を探すときも、余り五から五番の棚だけを見れば一発で見つかります。',
      enter: function () { nmE5(2); },
      tick: function (p, ms) { nmT5(2, ms); }
    },
    /* ---- Scene 6：整数が支えるデジタル社会 ---- */
    {
      id: 'nm6-recap', scene: 6, dur: 14000, voiceAt: 0.3,
      speech: '時計の余り、バーコード検算、タイルを切る互除法、ゼロと一の二進法、素数の暗号、QRの復元。どれも整数の性質が支えていました。',
      enter: function () { nm6Enter(0); },
      tick: function (p, ms) { nm6Tick(0, ms); }
    },
    {
      id: 'nm6-kinds-1', scene: 6, dur: 16000, voiceAt: 0.3,
      speech: '整数と暗号の使い方は、大きく五つあります。一つ目は、余りの循環で周期やミスを検算すること。二つ目は、互除法で大きな数の共通単位を素早く見つけること。三つ目は、二進法で情報をデジタル化すること。',
      enter: function () { nm6Enter(1); },
      tick: function (p, ms) { nm6Tick(1, ms); }
    },
    {
      id: 'nm6-kinds-2', scene: 6, dur: 10700, voiceAt: 0.3,
      speech: '四つ目は、素数の分解の難しさで通信を暗号化すること。五つ目は、余りのルールで欠けたデータを自動修復することです。',
      enter: function () { nm6Enter(2); },
      tick: function (p, ms) { nm6Tick(2, ms); }
    },
    {
      id: 'nm6-many', scene: 6, dur: 26500, voiceAt: 0.3,
      speech: 'デジタルや安全を支える場面なら、なんでも。ネット暗号、電子決済、マイナンバー、バーコード、QRコード、書籍ISBN、クレカ検算、銀行口座番号、二進法、文字コード、画像色番号、音楽デジタル。ハッシュ値、電子署名、ブロックチェーン、乱数生成、カレンダー、うるう年、時間割作成、タイル設計、ギア歯数、音階の比率、衛星通信、DVD修復。',
      enter: function () { nm6Enter(3); },
      tick: function (p, ms) { nm6Tick(3, ms); }
    },
    {
      id: 'nm6-close', scene: 6, dur: 10900, voiceAt: 0.5,
      speech: '小学校からなじみのある割り算の余りと素数。その奥深いルールが、目には見えないデジタル社会の信頼を守り続けています。',
      enter: function () { nm6Enter(4); },
      tick: function (p, ms) { nm6Tick(4, ms); }
    }
  ];

  /* ================================================================== */
  /* 登録                                                                */
  /* ================================================================== */
  registerExternalUnit({
    key: 'num',
    exGlyph: nm6ExGlyph,
    order: 10,
    title: '整数と暗号 — 「余り」が守るデジタル社会',
    short: '整数・暗号',
    sub: '— 「余り」が守るデジタル社会',
    sceneTitles: {
      1: '時計の算数「余り」がミスを見つける',
      2: 'タイルを敷き詰める「ユークリッドの互除法」',
      3: '0と1だけで世界を表す「2進法」',
      4: '素数と余りがつくる「ネットの暗号」',
      5: '見えない鍵と、傷を直すコード',
      6: '整数が支えるデジタル社会'
    },
    total: 6,
    endTitle: '「余り」と素数が、デジタル社会の安全を守っている',
    endText: '時計の余りも、バーコードの検算も、タイルを敷き詰める互除法も、0と1の2進法も、素数が支えるネット暗号も。整数のルールが、私たちの通信を静かに守っています。',
    canvasLabel: '整数と暗号の手描き風アニメーション。12目盛りの時計と合同式、余りごとに並ぶ数のレーン、バーコードと検査数字の計算、ISBNの重み付き和、30×18の長方形を正方形で切り分ける互除法、2進法の5つの電球、16進法の色コード、RSA暗号の暗号化と復号、通信を守る公開鍵、QRコードの誤り訂正、余りで振り分けるハッシュの棚を6つのシーンで表示します。',
    cardMeta: '全6シーン・約5分',
    cardSvg:
      '<svg viewBox="0 0 120 72" fill="none" stroke="currentColor" stroke-width="2.2" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<circle cx="44" cy="36" r="24"/>' +
      '<path d="M44 20 V36 L56 42" stroke="#D94E41"/>' +
      '<path d="M44 12 V16 M44 56 V60 M20 36 H24 M64 36 H68 M27 19 L30 22 M58 50 L61 53 M61 19 L58 22 M30 50 L27 53" opacity=".55"/>' +
      '<rect x="80" y="40" width="26" height="20" rx="3"/>' +
      '<path d="M85 40 V32 A8 8 0 0 1 101 32 V40" stroke="#D94E41"/>' +
      '<circle cx="93" cy="49" r="2.4" fill="#D94E41" stroke="none"/>' +
      '<path d="M93 51 V56" stroke="#D94E41"/>' +
      '</svg>',
    steps: STEPS_NUM,
    audioMs: NM_AUDIO,
    prompts: {
      nmg: {
        title: '横の長さを変えてみよう',
        hint: 'スライダー（または左右の矢印キー）で横の長さを動かすと、正方形の切り分け方と最大公約数が同時に変わります。縦は18のままです。',
        slider: {
          box: stageSlider, range: nRange, labelEl: nLabel, labelText: '横の長さ a',
          min: 12, max: 36, step: 1,
          get: function () { return S.nmgA; },
          set: function (v) { S.nmgA = clamp(Math.round(v), 12, 36); },
          format: function (v) { return String(Math.round(v)); },
          valueText: function () {
            var A = clamp(Math.round(S.nmgA), 12, 36);
            return '横 ' + A + '、縦 18、最大公約数 ' + nmGcd(A, 18);
          }
        },
        readout: nmReadoutG
      },
      nmb: {
        title: '数字を2進法にしてみよう',
        hint: 'スライダーで0〜31の数を動かすと、5つの電球の点き方と2進数の式が同時に変わります。どの重みを足せばその数になるか探してみましょう。',
        slider: {
          box: stageSlider, range: nRange, labelEl: nLabel, labelText: '10進数 N',
          min: 0, max: 31, step: 1,
          get: function () { return S.nmbN; },
          set: function (v) { S.nmbN = clamp(Math.round(v), 0, 31); },
          format: function (v) { return String(Math.round(v)); },
          valueText: function () {
            var N = clamp(Math.round(S.nmbN), 0, 31);
            return 'N = ' + N + '、2進数 ' + nm3BinStr(N);
          }
        },
        readout: nmReadoutB
      },
      nmr: {
        title: '暗号にして、戻してみよう',
        hint: 'スライダーで送りたい数字を動かすと、暗号文と元に戻す（復号）結果が同時に変わります。秘密鍵（7, 33）で必ず元に戻ることを確かめましょう。',
        slider: {
          box: stageSlider, range: nRange, labelEl: nLabel, labelText: '元の数字 m',
          min: 2, max: 31, step: 1,
          get: function () { return S.nmrM; },
          set: function (v) { S.nmrM = clamp(Math.round(v), 2, 31); },
          format: function (v) { return String(Math.round(v)); },
          valueText: function () {
            var m = clamp(Math.round(S.nmrM), 2, 31);
            return '元の数字 ' + m + '、暗号文 ' + modPow(m, NM4_E, NM4_N) +
              '、元に戻す（復号） ' + modPow(modPow(m, NM4_E, NM4_N), NM4_D, NM4_N);
          }
        },
        readout: nmReadoutR
      }
    },
    draw: nmDraw,
    resetState: function () {
      nmResetAll();
      nmInstallGuard();
      S.nmScene = 0;
      S.nmgA = 30; S.nmbN = 13; S.nmrM = 7;
      if (!S.nm6) {
        S.nm6 = { step: 0, ms: 0, dot: [], cur: -1, typeOn: [], typeLit: [], ex: [], exLit: [],
          baseA: 0, kindsA: 0, gridA: 0, closeA: 0, tan: 0 };
      }
      var i;
      for (i = 0; i < 6; i++) { S.nm6.dot[i] = 0; S.nm6.typeOn[i] = 0; S.nm6.typeLit[i] = 1; }
      for (i = 0; i < 5; i++) { S.nm6.typeOn[i] = 0; S.nm6.typeLit[i] = 1; }
      for (i = 0; i < 24; i++) { S.nm6.ex[i] = 0; S.nm6.exLit[i] = 1; }
      s6gReset(S.nm6);
    },
    resetStep: function (st) {
      S.nm1AT = 0; S.nm2AT = 0; S.nm3AT = 0;
      S.nm4AT = 0; S.nm5AT = 0; S.nm6AT = 0;
      S.nmScene = st ? st.scene : 0;
    },
    alphas: [
      ['nm1A', 'nm1AT'], ['nm2A', 'nm2AT'], ['nm3A', 'nm3AT'],
      ['nm4A', 'nm4AT'], ['nm5A', 'nm5AT'], ['nm6A', 'nm6AT']
    ]
  });
}());
