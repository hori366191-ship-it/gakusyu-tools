/* ================================================================== */
/* 単元6（標準版）「数列 — 「すぐ前から次の一歩」で未来をたどる道具」   */
/*   src/units/std-06-seq.js                                          */
/*   台本正本: docs/app14-scripts/06-数列.md（ゼロベース再設計版）     */
/*   厳密版 seq.js とは完全に分離したキー・状態・プロンプトを使う。        */
/*   （key: seq_std / S.sqs* / ステップID sqs1-*〜sqs5-* /              */
/*     プロンプト sqs_ratio / sqs_rate / アルファ S.sqs1A〜S.sqs5A）    */
/*   build.mjs が template.html の IIFE 内（registerExternalUnit の位置） */
/*   へ結合する独立した断片。外側とは registerExternalUnit だけでつながる。 */
/* ================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------ */
  /* 音声の実測長（新台本へ刷新中のため空。音声生成後に build.mjs が埋める） */
  /* ------------------------------------------------------------------ */
  var STD_AUDIO_MS = {
    /*__AUTO_AUDIO_MS__*/
    'sqs1-hook': 28150,
    'sqs1-fibo': 33950,
    'sqs1-rules': 32800,
    'sqs2-piano': 32540,
    'sqs2-guitar': 22820,
    'sqs2-play': 16090,
    'sqs3-save': 29820,
    'sqs3-play': 15410,
    'sqs3-loan': 32960,
    'sqs4-weather': 38370,
    'sqs4-drift': 29870,
    'sqs4-ai': 35740,
    'sqs5-wrap': 30790,
  };

  /* 数値モデル（万円） */
  var SQS_DEPOSIT = 10;            /* 毎年 10 万円ずつ積み立てる */
  var SQS_YEARS = 20;              /* 積立は 20 年 */
  var SQS_HALF = Math.pow(2, 1 / 12); /* 半音の周波数比 ≒ 1.0595（表示は約1.06倍） */
  var SQS_FIB = [1, 1, 2, 3, 5, 8, 13, 21];

  /* 取り崩し（ローン・年金の逆算）のモデル：年240万円×10年・年利4%の現在価値。
     最初に用意する元本 約1947万円＋運用中の利息 約453万円 ＝ 受取合計2400万円。
     毎年の残高は「残高×1.04 − 240万円」でたどり、10年目で自然に0円に着地する。 */
  var SQS_PENSION_PV = 240 * (1 - Math.pow(1.04, -10)) / 0.04; /* ≒1946.615万円 */
  var SQS_PENSION_PAY = 240;       /* 毎年の受取額（万円） */
  var SQS_PENSION_YEARS = 10;      /* 取り崩しは 10 年 */
  var SQS_PENSION_RATE = 0.04;     /* 年利 4% */
  var SQS_PENSION_TOTAL = SQS_PENSION_PAY * SQS_PENSION_YEARS; /* 2400 万円 */

  /* ------------------------------------------------------------------ */
  /* 共通ヘルパー（template.html のグローバル描画関数を使う）            */
  /* ------------------------------------------------------------------ */
  function sqsAs() { return fsAxis(); }
  function sqsNote() { return fsNote(); }
  function sqsVal() { return fsValue(); }
  function sqsTitle() { return fsTitle(); }
  function sqsLW() { return Math.max(1.3, 1.45 * fx()); }
  function sqsCue(p, a, b) { return clamp((p - a) / ((b - a) || 1), 0, 1); }
  function sqsFmt(v, n) { return v.toFixed(n == null ? 1 : n); }

  /* 色（青＝元本・収束、朱＝利息・爆発、オレンジ＝利息の強調） */
  var SQS_BLUE = 'rgba(43,91,132,0.62)';
  var SQS_BLUE_LT = 'rgba(43,91,132,0.28)';
  var SQS_ORANGE = 'rgba(224,123,57,0.72)';
  var SQS_VERM_LT = 'rgba(217,78,65,0.55)';

  /* 3桁区切り */
  function sqsNum(n) {
    var s = String(Math.round(n)), out = '', c = 0, i;
    for (i = s.length - 1; i >= 0; i--) {
      out = s.charAt(i) + out;
      c++;
      if (c % 3 === 0 && i > 0) out = ',' + out;
    }
    return out;
  }

  /* 合計などの表示フォーマット（小さい数は小数、大きい数は整数） */
  function sqsSumFmt(v) {
    if (v < 10) return v.toFixed(2);
    if (v < 100) return v.toFixed(1);
    return sqsNum(v);
  }

  /* 棒1項目の値ラベル用フォーマット */
  function sqsTermFmt(v) {
    if (v < 0.1) return v.toFixed(3);
    if (v < 1) return v.toFixed(2);
    if (v < 10) return v.toFixed(1);
    if (v < 100) return String(Math.round(v));
    return sqsNum(v);
  }

  /* 点 */
  function sqsDot(x, y, r, color, a) {
    if (a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, Math.max(1.2, r), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  /* 折れ線（手描き風） */
  function sqsPoly(pts, color, width, alpha, seed, dash) {
    if (!pts || pts.length < 2 || alpha <= 0.01) return;
    inkPts(pts, {
      color: color || C.verm, width: width == null ? sqsLW() : width,
      jitter: 0.2, seed: seed || 11, alpha: alpha, dash: dash
    });
  }

  /* 折れ線の部分表示（0..1） */
  function sqsPartial(pts, frac) {
    var f = clamp(frac, 0, 1);
    if (f >= 1) return pts;
    if (f <= 0) return [];
    var last = pts.length - 1;
    var fIdx = f * last;
    var i = Math.floor(fIdx);
    var out = pts.slice(0, i + 1);
    if (i < last) {
      var t = fIdx - i;
      out.push([lerp(pts[i][0], pts[i + 1][0], t), lerp(pts[i][1], pts[i + 1][1], t)]);
    }
    return out;
  }

  /* 塗りつぶし矩形 */
  function sqsFillRect(x, y, w, h, fill, alpha) {
    if (alpha <= 0.01 || w <= 0 || h <= 0) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
  }

  /* 角丸の枠 */
  function sqsFrame(x, y, w, h, alpha, radius) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = 'rgba(34,34,34,0.30)';
    ctx.lineWidth = Math.max(1, 1.1 * fx());
    roundRectPath(x, y, w, h, radius == null ? Math.min(10, w * 0.06) : radius);
    ctx.stroke();
    ctx.restore();
  }

  /* 角丸の塗りカード */
  function sqsFillCard(x, y, w, h, fill, alpha, radius) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = fill;
    roundRectPath(x, y, w, h, radius == null ? Math.min(12, w * 0.05) : radius);
    ctx.fill();
    ctx.restore();
  }

  /* 矢印（直線＋矢じり） */
  function sqsArrow(x1, y1, x2, y2, color, alpha, width) {
    if (alpha <= 0.01) return;
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var hl = Math.min(Math.max(7, 9 * fx()), Math.hypot(x2 - x1, y2 - y1) * 0.45);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = width == null ? sqsLW() : width;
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

  /* 見出し（狭幅では「＝」の位置で2行に分ける） */
  function sqsHeading(txt, alpha, yTop) {
    var str = String(txt);
    var s = sqsTitle();
    var y = yTop == null ? H * 0.06 : yTop;
    if (alpha <= 0.01) return y;
    var lines = [str], i;
    if (W < 620 && str.length > 15) {
      var ix = str.indexOf('＝');
      var ix2 = str.indexOf('、');
      if (ix > 0 && ix < str.length - 1) {
        lines = [str.slice(0, ix + 1).trim(), str.slice(ix + 1).trim()];
      } else if (ix2 > 1 && ix2 < str.length - 2) {
        /* 読点の位置で切る（例：「フレット間隔は、」／「先端へ行くほど広がる」） */
        lines = [str.slice(0, ix2 + 1).trim(), str.slice(ix2 + 1).trim()];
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

  /* 中央の大きな式カード（狭幅では自動で2行） */
  function sqsBigCard(str, yTop, alpha, accent) {
    var narrow = W < 620;
    var lines = [str];
    var s = sqsVal();
    if (narrow) {
      var ix = str.indexOf('＝');
      if (ix > 0) lines = [str.slice(0, ix + 1).trim(), str.slice(ix + 1).trim()];
      else {
        var cut = Math.ceil(str.length / 2);
        lines = [str.slice(0, cut), str.slice(cut)];
      }
    }
    var cw = W * (narrow ? 0.92 : 0.80);
    var ch = s * 1.5 * lines.length + s * 0.9;
    var x = (W - cw) / 2;
    sqsFillCard(x, yTop, cw, ch, accent ? 'rgba(217,78,65,0.10)' : SQS_BLUE_LT, alpha, 12);
    sqsFrame(x, yTop, cw, ch, alpha * 0.8, 12);
    var cy = yTop + ch / 2 - ((lines.length - 1) * s * 1.5) / 2;
    for (var i = 0; i < lines.length; i++) {
      text(lines[i], W / 2, cy + i * s * 1.5, {
        size: s, weight: 700, alpha: alpha, color: accent ? C.verm : C.indigo,
        maxWidth: cw * 0.96
      });
    }
    return yTop + ch;
  }

  /* 下部キャプション */
  function sqsCaption(lines, alpha, color) {
    if (alpha <= 0.01) return;
    var s = sqsNote();
    var y = H * (W < 620 ? 0.93 : 0.92) - (lines.length - 1) * s * 1.45;
    for (var i = 0; i < lines.length; i++) {
      text(lines[i], W / 2, y + i * s * 1.45, {
        size: s, alpha: alpha, color: color || C.ink, maxWidth: W * 0.94
      });
    }
  }

  /* 座標変換つきの箱 */
  function sqsBox(xmin, xmax, ymin, ymax, bx, by, bw, bh) {
    var sx = bw / ((xmax - xmin) || 1);
    var sy = bh / ((ymax - ymin) || 1);
    return {
      X: function (x) { return bx + (x - xmin) * sx; },
      Y: function (y) { return by + bh - (y - ymin) * sy; },
      x0: bx, y0: by, w: bw, h: bh
    };
  }

  /* ------------------------------------------------------------------ */
  /* 数値モデル                                                          */
  /* ------------------------------------------------------------------ */
  /* 毎年 10 万円を積み立てたときの年ごとの残高（単位は万円） */
  function sqsSavePath(rate) {
    var arr = [0], bal = 0, i;
    for (i = 0; i < SQS_YEARS; i++) {
      bal = bal * (1 + rate) + SQS_DEPOSIT;
      arr.push(bal);
    }
    return arr;
  }

  /* 取り崩しの残高推移（万円）：現在価値から年240万円を取り崩し、10年目で0円 */
  function sqsPensionPath() {
    var arr = [SQS_PENSION_PV], bal = SQS_PENSION_PV, i;
    for (i = 1; i <= SQS_PENSION_YEARS; i++) {
      bal = bal * (1 + SQS_PENSION_RATE) - SQS_PENSION_PAY;
      arr.push(Math.max(0, bal));
    }
    return arr;
  }

  /* 倍率 r の8本（初項1）とその合計 */
  function sqsRatioVals(r) {
    var vals = [], sum = 0, i;
    for (i = 0; i < 8; i++) {
      var v = Math.pow(r, i);
      vals.push(v);
      sum += v;
    }
    return { vals: vals, sum: sum };
  }

  /* ------------------------------------------------------------------ */
  /* アイコン風グリフ                                                    */
  /* ------------------------------------------------------------------ */
  function sqsGlyph(kind, x, y, s, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = Math.max(1.1, 1.3 * fx());
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    var i, k, t, px, py, ang, rr;
    if (kind === 'sunny') {
      /* 晴れの太陽：丸＋放射線（ひまわりの渦とは別物） */
      ctx.save();
      ctx.strokeStyle = '#E07B39';
      ctx.beginPath();
      ctx.arc(x, y, s * 0.34, 0, Math.PI * 2);
      ctx.stroke();
      for (i = 0; i < 8; i++) {
        ang = i / 8 * Math.PI * 2 + Math.PI / 8;
        ctx.beginPath();
        ctx.moveTo(x + Math.cos(ang) * s * 0.48, y + Math.sin(ang) * s * 0.48);
        ctx.lineTo(x + Math.cos(ang) * s * 0.66, y + Math.sin(ang) * s * 0.66);
        ctx.stroke();
      }
      ctx.restore();
    } else if (kind === 'sun') {
      /* ひまわり：渦＋花びら（カード枠・文字に触れないよう従来の約0.72倍に縮小） */
      for (i = 0; i < 12; i++) {
        ang = i / 12 * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(x + Math.cos(ang) * s * 0.38, y + Math.sin(ang) * s * 0.38);
        ctx.lineTo(x + Math.cos(ang) * s * 0.63, y + Math.sin(ang) * s * 0.63);
        ctx.stroke();
      }
      ctx.beginPath();
      for (k = 0; k <= 36; k++) {
        t = k / 36;
        ang = t * Math.PI * 3;
        rr = s * (0.06 + 0.29 * t);
        px = x + Math.cos(ang) * rr;
        py = y + Math.sin(ang) * rr;
        if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
    } else if (kind === 'piano') {
      /* ピアノ鍵盤 */
      var kw = s * 0.34, kh = s * 0.95;
      for (i = 0; i < 5; i++) {
        ctx.strokeRect(x - kw * 2.5 + i * kw, y - kh / 2, kw, kh);
      }
      ctx.fillStyle = C.ink;
      for (i = 0; i < 4; i++) {
        ctx.fillRect(x - kw * 2.5 + (i + 1) * kw - kw * 0.22, y - kh / 2, kw * 0.44, kh * 0.58);
      }
    } else if (kind === 'weather' || kind === 'rain') {
      /* 天気／雨：ふわっと丸い雲（左丸・中央大丸・右丸＋平らな底辺を閉じたパス）。
         weather は左上に小さな太陽丸、rain は雲の下に斜めの雨粒線3本 */
      if (kind === 'weather') {
        ctx.beginPath();
        ctx.arc(x - s * 0.52, y - s * 0.30, s * 0.17, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(x - s * 0.58, y + s * 0.30);
      ctx.bezierCurveTo(x - s * 0.66, y + s * 0.02, x - s * 0.48, y - s * 0.18, x - s * 0.28, y - s * 0.16);
      ctx.bezierCurveTo(x - s * 0.18, y - s * 0.46, x + s * 0.22, y - s * 0.48, x + s * 0.30, y - s * 0.14);
      ctx.bezierCurveTo(x + s * 0.52, y - s * 0.22, x + s * 0.66, y + s * 0.02, x + s * 0.60, y + s * 0.30);
      ctx.lineTo(x - s * 0.58, y + s * 0.30);
      ctx.closePath();
      ctx.stroke();
      if (kind === 'rain') {
        for (i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.moveTo(x - s * 0.28 + i * s * 0.30, y + s * 0.42);
          ctx.lineTo(x - s * 0.40 + i * s * 0.30, y + s * 0.62);
          ctx.stroke();
        }
      }
    } else if (kind === 'chat') {
      /* チャット画面（吹き出しを少し上げてしっぽを短くし、下の文字と被らせない） */
      roundRectPath(x - s * 0.66, y - s * 0.70, s * 1.32, s * 0.95, s * 0.16);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - s * 0.26, y + s * 0.25);
      ctx.lineTo(x - s * 0.26, y + s * 0.50);
      ctx.lineTo(x + s * 0.06, y + s * 0.25);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - s * 0.40, y - s * 0.28);
      ctx.lineTo(x + s * 0.40, y - s * 0.28);
      ctx.moveTo(x - s * 0.40, y - s * 0.02);
      ctx.lineTo(x + s * 0.22, y - s * 0.02);
      ctx.stroke();
    } else if (kind === 'money') {
      /* お金：コイン */
      ctx.beginPath();
      ctx.arc(x, y, s * 0.62, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, s * 0.42, 0, Math.PI * 2);
      ctx.stroke();
      text('円', x, y, { size: Math.max(11, s * 0.52), weight: 700, alpha: alpha });
    } else if (kind === 'house') {
      /* 家（住宅ローン） */
      ctx.beginPath();
      ctx.moveTo(x - s * 0.70, y + s * 0.05);
      ctx.lineTo(x, y - s * 0.55);
      ctx.lineTo(x + s * 0.70, y + s * 0.05);
      ctx.stroke();
      ctx.strokeRect(x - s * 0.48, y - s * 0.02, s * 0.96, s * 0.62);
      ctx.strokeRect(x - s * 0.14, y + s * 0.22, s * 0.28, s * 0.38);
    } else {
      /* 点と点をつなぐ鎖 */
      for (i = 0; i < 4; i++) {
        var cx0 = x - s * 0.66 + i * s * 0.44;
        ctx.beginPath();
        ctx.arc(cx0, y, s * 0.13, 0, Math.PI * 2);
        ctx.stroke();
        if (i < 3) {
          ctx.beginPath();
          ctx.moveTo(cx0 + s * 0.15, y);
          ctx.lineTo(cx0 + s * 0.29, y);
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  }

  /* ------------------------------------------------------------------ */
  /* 状態（sqs 接頭辞だけを触る）                                         */
  /* ------------------------------------------------------------------ */
  function sqs1Reset() { S.sqs1Step = 0; S.sqs1P = 0; }
  function sqs2Reset() { S.sqs2Step = 0; S.sqs2P = 0; }
  function sqs3Reset() { S.sqs3Step = 0; S.sqs3P = 0; }
  function sqs4Reset() { S.sqs4Step = 0; S.sqs4P = 0; }
  function sqs5Reset() { S.sqs5Step = 0; S.sqs5P = 0; }

  function sqsResetAll() {
    var i;
    for (i = 1; i <= 5; i++) { S['sqs' + i + 'A'] = 0; S['sqs' + i + 'AT'] = 0; }
    S.sqs2Ratio = 1.2;   /* 体験①の倍率の初期値 */
    S.sqs3Rate = 1.0;    /* 体験②の年利の初期値（%） */
    sqs1Reset();
    sqs2Reset();
    sqs3Reset();
    sqs4Reset();
    sqs5Reset();
  }

  /* 厳密版（seq.js）のシーン別アルファを落とす（切替時の残像防止） */
  function sqsKillStrict() {
    var i;
    for (i = 1; i <= 6; i++) { S['sq' + i + 'AT'] = 0; S['sq' + i + 'A'] = 0; }
    S.sqScene = 0;
  }

  /* ステップ移動時：自単元のシーンだけを立て、厳密版の残像を落とす */
  function sqsResetStep(st) {
    var n = st ? st.scene : 0, i;
    for (i = 1; i <= 5; i++) S['sqs' + i + 'AT'] = (n === i) ? 1 : 0;
    sqs1Reset();
    sqs2Reset();
    sqs3Reset();
    sqs4Reset();
    sqs5Reset();
    sqsKillStrict();
  }

  function sqsEnter(n) {
    var i;
    for (i = 1; i <= 5; i++) S['sqs' + i + 'AT'] = (n === i) ? 1 : 0;
  }

  /* tick は p（0..1、音声長に自動連動）基準で滑らかに進める */
  function sqs1Tick(step, p) { S.sqs1Step = step; S.sqs1P = clamp(p, 0, 1); }
  function sqs2Tick(step, p) { S.sqs2Step = step; S.sqs2P = clamp(p, 0, 1); }
  function sqs3Tick(step, p) { S.sqs3Step = step; S.sqs3P = clamp(p, 0, 1); }
  function sqs4Tick(step, p) { S.sqs4Step = step; S.sqs4P = clamp(p, 0, 1); }
  function sqs5Tick(step, p) { S.sqs5Step = step; S.sqs5P = clamp(p, 0, 1); }

  function sqs1Enter(step) { sqsEnter(1); sqs1Reset(); S.sqs1Step = step; }
  function sqs2Enter(step) { sqsEnter(2); sqs2Reset(); S.sqs2Step = step; }
  function sqs3Enter(step) { sqsEnter(3); sqs3Reset(); S.sqs3Step = step; }
  function sqs4Enter(step) { sqsEnter(4); sqs4Reset(); S.sqs4Step = step; }
  function sqs5Enter(step) { sqsEnter(5); sqs5Reset(); S.sqs5Step = step; }

  /* ================================================================== */
  /* Scene 1：「すぐ前から次の一歩」を決めるルール――数列                   */
  /* ================================================================== */

  /* 1-1：ひまわり・ピアノ・天気・AIの共通リボン */
  function sqs1HookDraw(a, p) {
    var narrow = W < 620;
    var as = sqsAs(), ns = sqsVal();
    var headEnd = sqsHeading('バラバラの四つに、共通の秘密がある？', a * 0.95, H * 0.05);
    var items = [
      { kind: 'sun', label: 'ひまわりの渦', sub: '種のうずまき' },
      { kind: 'piano', label: 'ピアノの鍵盤', sub: '音の並び' },
      { kind: 'weather', label: '明日の天気予報', sub: '天気図' },
      { kind: 'chat', label: '生成AI', sub: 'チャット画面' }
    ];
    var i, ap;
    var cw, chh;
    if (narrow) {
      cw = W * 0.42; chh = H * 0.20;
      /* 見出し（2行）の下端から十分に空けて2×2カードを配置する */
      var gyTop = Math.max(H * 0.17, headEnd + H * 0.045);
      for (i = 0; i < 4; i++) {
        ap = a * sqsCue(p, 0.04 + i * 0.10, 0.18 + i * 0.10);
        if (ap <= 0.01) continue;
        var gx = W * 0.06 + (i % 2) * (cw + W * 0.04);
        var gy = gyTop + Math.floor(i / 2) * (chh + H * 0.03);
        sqsFrame(gx, gy, cw, chh, ap, 10);
        sqsGlyph(items[i].kind, gx + cw / 2, gy + chh * 0.38, Math.min(cw, chh) * 0.42, ap);
        text(items[i].label, gx + cw / 2, gy + chh * 0.76, {
          size: ns, weight: 700, alpha: ap, maxWidth: cw * 0.94
        });
      }
    } else {
      cw = W * 0.205; chh = H * 0.30;
      var totalW = cw * 4 + W * 0.025 * 3;
      var x0 = (W - totalW) / 2;
      for (i = 0; i < 4; i++) {
        ap = a * sqsCue(p, 0.04 + i * 0.10, 0.18 + i * 0.10);
        if (ap <= 0.01) continue;
        var gx2 = x0 + i * (cw + W * 0.025);
        var gy2 = Math.max(H * 0.17, headEnd + H * 0.045);
        sqsFrame(gx2, gy2, cw, chh, ap, 12);
        sqsGlyph(items[i].kind, gx2 + cw / 2, gy2 + chh * 0.38, Math.min(cw, chh) * 0.46, ap);
        text(items[i].label, gx2 + cw / 2, gy2 + chh * 0.74, {
          size: ns, weight: 700, alpha: ap, maxWidth: cw * 0.94
        });
        text(items[i].sub, gx2 + cw / 2, gy2 + chh * 0.89, {
          size: as, alpha: ap * 0.85, color: C.light, maxWidth: cw * 0.94
        });
      }
    }
    /* 下部リレー・リボン：1歩目 → 2歩目 → 3歩目 → … */
    var ry = narrow ? H * 0.83 : H * 0.62;
    var rx0 = W * 0.08, rx1 = W * 0.92;
    var prog = sqsCue(p, 0.30, 0.95);
    sqsPoly([[rx0, ry], [rx1, ry]], 'rgba(34,34,34,0.35)', 1.4, a * 0.7, 101);
    if (prog > 0.01) {
      sqsPoly([[rx0, ry], [lerp(rx0, rx1, prog), ry]], C.verm, sqsLW() + 0.6, a, 102);
    }
    var steps = ['1歩目', '2歩目', '3歩目', '…'];
    for (i = 0; i < 4; i++) {
      var nx = lerp(rx0, rx1, i / 3);
      var na = a * sqsCue(p, 0.32 + i * 0.16, 0.46 + i * 0.16);
      if (na <= 0.01) continue;
      sqsDot(nx, ry, Math.max(4, 5 * fx()), C.verm, na);
      text(steps[i], nx, ry - as * 1.7, {
        size: as, weight: 700, alpha: na, color: C.verm, maxWidth: W * 0.18
      });
    }
    sqsCaption(narrow
      ? ['どれも「すぐ前の結果から次の一歩を決める」仕組み']
      : ['どれも「すぐ前の結果から、次の一歩を決める」という仕組みで動いている'], a * sqsCue(p, 0.55, 0.9), C.indigo);
  }

  /* 1-2：フィボナッチ（前2つを足す）と黄金の渦 */
  function sqs1FiboDraw(a, p) {
    var narrow = W < 620;
    var as = sqsAs(), ns = sqsVal();
    var headEnd = sqsHeading('「前2つを足す」だけで、渦が生まれる', a * 0.95, narrow ? H * 0.025 : H * 0.05);
    /* 数字の並び（弧の矢印つき）。狭幅は見出し下に赤ラベル→赤矢印→カード列を順に積む */
    var n0 = W * (narrow ? 0.07 : 0.10), n1 = W * (narrow ? 0.93 : 0.90);
    var sz = Math.max(narrow ? 22 : 26, Math.min(ns * (narrow ? 2.0 : 2.4), (n1 - n0) / SQS_FIB.length * 0.72));
    var baseNY = H * (narrow ? 0.24 : 0.22);
    var labY = narrow ? headEnd + as * 0.75 : baseNY - as * 4.2;
    var arrowY = narrow ? labY + as * 1.1 : baseNY - sz * 0.62;
    var nY = narrow ? arrowY + sz * 0.65 : baseNY;
    var i, ap;
    for (i = 0; i < SQS_FIB.length; i++) {
      /* 実測: 数字列挙S2はp=0.270〜0.448のため、出現をp≈0.24〜0.46へ前倒し */
      ap = a * sqsCue(p, 0.24 + i * 0.025, 0.28 + i * 0.025);
      if (ap <= 0.01) continue;
      var nx = lerp(n0, n1, i / (SQS_FIB.length - 1));
      sqsFrame(nx - sz / 2, nY - sz / 2, sz, sz, ap, 6);
      text(String(SQS_FIB[i]), nx, nY, { size: ns, weight: 700, alpha: ap, maxWidth: sz * 0.95 });
      /* 前2つを足す弧：i から i+2 へ */
      if (i + 2 < SQS_FIB.length) {
        var ax2 = lerp(n0, n1, (i + 2) / (SQS_FIB.length - 1));
        var aap = a * sqsCue(p, 0.30 + i * 0.07, 0.44 + i * 0.07);
        if (aap > 0.01) {
          sqsArrow(nx + sz * 0.3, arrowY, ax2 - sz * 0.3, arrowY, C.verm, aap * 0.85, 1.3);
        }
      }
    }
    var labA = a * sqsCue(p, 0.55, 0.8);
    if (labA > 0.01) {
      text('すぐ前の二つを足して、次をつくる', W / 2, labY, {
        size: as, weight: 700, alpha: labA, color: C.verm, maxWidth: W * 0.94
      });
    }
    /* 黄金比の正方形タイルと螺旋 */
    var bw2 = narrow ? W * 0.86 : W * 0.52;
    var bh2 = narrow ? H * 0.30 : H * 0.42;
    var bx = narrow ? (W - bw2) / 2 : W * 0.06;
    var by = narrow ? Math.max(H * 0.43, nY + sz / 2 + as * 0.55) : H * 0.34;
    var u = Math.min(bw2 / 13, bh2 / 8);
    var ox = bx + (bw2 - 13 * u) / 2;
    var oy = by + (bh2 - 8 * u) / 2;
    var squares = [
      { x: 9, y: 5, s: 1 }, { x: 8, y: 5, s: 1 }, { x: 8, y: 6, s: 2 },
      { x: 10, y: 5, s: 3 }, { x: 8, y: 0, s: 5 }, { x: 0, y: 0, s: 8 }
    ];
    var fills = ['rgba(224,123,57,0.18)', 'rgba(217,78,65,0.16)', 'rgba(43,91,132,0.16)',
      'rgba(224,123,57,0.12)', 'rgba(217,78,65,0.10)', 'rgba(43,91,132,0.10)'];
    for (i = 0; i < squares.length; i++) {
      var sq = squares[i];
      /* 実測: 正方形の言及S3はp≈0.45〜のため、p≈0.40〜0.76で描き切る */
      ap = a * sqsCue(p, 0.40 + i * 0.055, 0.48 + i * 0.055);
      if (ap <= 0.01) continue;
      sqsFillRect(ox + sq.x * u, oy + sq.y * u, sq.s * u, sq.s * u, fills[i], ap);
      sqsFrame(ox + sq.x * u, oy + sq.y * u, sq.s * u, sq.s * u, ap, 2);
      text(String(sq.s), ox + (sq.x + sq.s / 2) * u, oy + (sq.y + sq.s / 2) * u, {
        size: sq.s === 1 ? Math.max(9, Math.min(as, u * 0.78)) : as,
        weight: 700, alpha: ap * 0.95, color: C.ink, maxWidth: sq.s * u * 0.9
      });
    }
    /* 螺旋（四分円弧のつながり）を p でぐるっと描く */
    /* 実測: うずまき言及S3（p≈0.45〜0.78）に合わせてp≈0.48〜0.76で描き切る */
    var spiralA = a * sqsCue(p, 0.48, 0.76);
    if (spiralA > 0.01) {
      var segs = [
        { cx: 9, cy: 6, r: 1, a0: Math.PI * 2, a1: Math.PI * 1.5 },
        { cx: 9, cy: 6, r: 1, a0: Math.PI * 1.5, a1: Math.PI },
        { cx: 10, cy: 6, r: 2, a0: Math.PI, a1: Math.PI * 0.5 },
        { cx: 10, cy: 5, r: 3, a0: Math.PI * 0.5, a1: 0 },
        { cx: 8, cy: 5, r: 5, a0: Math.PI * 2, a1: Math.PI * 1.5 },
        { cx: 8, cy: 8, r: 8, a0: Math.PI * 1.5, a1: Math.PI }
      ];
      ctx.save();
      ctx.globalAlpha = spiralA;
      ctx.strokeStyle = C.verm;
      ctx.lineWidth = sqsLW() + 0.5;
      ctx.lineCap = 'round';
      for (i = 0; i < segs.length; i++) {
        var sg = segs[i];
        var local = clamp(spiralA * segs.length - i, 0, 1);
        if (local <= 0) break;
        var sweep = (sg.a1 - sg.a0) * local;
        ctx.beginPath();
        ctx.arc(ox + sg.cx * u, oy + sg.cy * u, sg.r * u, sg.a0, sg.a0 + sweep, sweep < 0); /* sweep<0: 内→外・反時計回り */
        ctx.stroke();
      }
      ctx.restore();
    }
    /* 右側（狭幅は下）の説明 */
    var tx = narrow ? W / 2 : W * 0.67;
    var ty = narrow ? Math.max(H * 0.84, by + bh2 + as * 1.45) : H * 0.42;
    var ta = a * sqsCue(p, 0.62, 0.9);
    if (ta > 0.01) {
      sqsGlyph('sun', tx + (narrow ? -W * 0.30 : -W * 0.10), ty, 26 * fx(), ta * 0.85);
      text('ひまわりの種や貝殻そっくりの渦', tx + (narrow ? W * 0.02 : W * 0.03), ty - as * 0.9, {
        size: ns, weight: 700, alpha: ta, align: narrow ? 'center' : 'left',
        maxWidth: narrow ? W * 0.6 : W * 0.30
      });
      text('前の成長を土台に、次の一歩を足す', tx + (narrow ? W * 0.02 : W * 0.03), ty + as * 1.1, {
        size: as, alpha: ta * 0.9, color: C.light, align: narrow ? 'center' : 'left',
        maxWidth: narrow ? W * 0.7 : W * 0.30
      });
    }
  }

  /* 1-3：足し算の並び vs 掛け算の並び */
  function sqs1RulesDraw(a, p) {
    var narrow = W < 620;
    var as = sqsAs(), ns = sqsVal();
    var headEnd = sqsHeading('基本の2パターン：足す／かける', a * 0.95, H * 0.05);
    var panels = [
      { title: '足し算の並び（＋2）', vals: [3, 5, 7, 9, 11], max: 11, col: C.indigo, op: '+2', note: '一定の段差で階段を上る' },
      { title: '掛け算の並び（×2）', vals: [1, 2, 4, 8, 16], max: 16, col: C.verm, op: '×2', note: '倍率で急カーブを描く' }
    ];
    var i, j, ap;
    for (var pi = 0; pi < 2; pi++) {
      var pn = panels[pi];
      var px, py, pw, ph;
      /* 狭幅でもPCと同じ左右2列並列（上下積みだと棒グラフが潰れるため） */
      if (narrow) {
        pw = W * 0.44; ph = H * 0.46;
        px = pi === 0 ? W * 0.04 : W * 0.52;
        py = Math.max(H * 0.17, headEnd + H * 0.03);
      } else {
        pw = W * 0.40; ph = H * 0.44;
        px = pi === 0 ? W * 0.06 : W * 0.54; py = H * 0.20;
      }
      var pap = a * sqsCue(p, 0.05 + pi * 0.35, 0.20 + pi * 0.35);
      if (pap <= 0.01) continue;
      sqsFrame(px, py, pw, ph, pap, 12);
      text(pn.title, px + pw / 2, py + ns * 0.9, {
        size: ns, weight: 700, alpha: pap, color: pn.col, maxWidth: pw * 0.94
      });
      var baseY = py + ph - as * 2.6;
      /* 棒グラフ上端の余白を広げ、 tallest バーの上の +2/×2 がカード枠内に収まるようにする */
      var topY = py + ns * 2.0 + as * 3.4;
      var bw = pw * 0.68 / 5;
      var bx0 = px + pw * 0.16;
      var tops = [];
      for (j = 0; j < 5; j++) {
        ap = pap * sqsCue(p, 0.15 + pi * 0.10 + j * 0.09, 0.26 + pi * 0.10 + j * 0.09);
        if (ap <= 0.01) continue;
        var bh = (pn.vals[j] / pn.max) * (baseY - topY);
        var bx = bx0 + j * bw * 1.32;
        sqsFillRect(bx, baseY - bh, bw, bh, pi === 0 ? SQS_BLUE : SQS_VERM_LT, ap * 0.9);
        sqsFrame(bx, baseY - bh, bw, bh, ap * 0.7, 2);
        text(String(pn.vals[j]), bx + bw / 2, baseY - bh - as * 0.9, {
          size: as, weight: 700, alpha: ap, maxWidth: bw * 1.5
        });
        tops.push([bx + bw / 2, baseY - bh]);
        /* 間の演算子 */
        if (j > 0) {
          var oa = pap * sqsCue(p, 0.35 + pi * 0.10 + j * 0.09, 0.46 + pi * 0.10 + j * 0.09);
          if (oa > 0.01) {
            text(pn.op, bx - bw * 0.32, baseY - bh - as * 2.4, {
              size: as, weight: 700, alpha: oa, color: pn.col, maxWidth: bw
            });
          }
        }
      }
      sqsPoly([[bx0, baseY], [bx0 + bw * 1.32 * 4 + bw, baseY]], C.ink, 1.2, pap * 0.55, 201 + pi);
      /* カーブ線（掛け算側は急カーブ、足し算側はまっすぐ） */
      if (tops.length >= 2) {
        var cap = pap * sqsCue(p, 0.55 + pi * 0.10, 0.9 + pi * 0.05);
        if (cap > 0.01) sqsPoly(sqsPartial(tops, cap), pn.col, sqsLW(), cap, 210 + pi);
      }
      var nap = pap * sqsCue(p, 0.70 + pi * 0.08, 0.95);
      if (nap > 0.01) {
        text(pn.note, px + pw / 2, py + ph - as * 0.95, {
          size: as, alpha: nap, color: C.light, maxWidth: pw * 0.94
        });
      }
    }
    {
      var vap = a * sqsCue(p, 0.45, 0.75);
      if (vap > 0.01) {
        var vsY = narrow ? Math.max(H * 0.17, headEnd + H * 0.03) + H * 0.23 : H * 0.42;
        text('VS', W / 2, vsY, {
          size: narrow ? ns : sqsTitle(), weight: 700, alpha: vap, color: C.light,
          maxWidth: narrow ? W * 0.035 : W * 0.06
        });
      }
    }
  }

  function sqs1Draw(a) {
    var st = S.sqs1Step, p = S.sqs1P;
    if (st === 0) sqs1HookDraw(a, p);
    else if (st === 1) sqs1FiboDraw(a, p);
    else sqs1RulesDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 2：掛け算の数列が生む「音階」と「不思議な合計」                  */
  /* ================================================================== */

  /* 2-1：ピアノ鍵盤（1.06倍×12回で2倍） */
  function sqs2PianoDraw(a, p) {
    var narrow = W < 620;
    var as = sqsAs(), ns = sqsVal();
    sqsHeading('ピアノの鍵盤は、掛け算の数列', a * 0.95, H * 0.05);
    /* 白鍵8つ（ド〜高いド）と黒鍵5つ */
    var whiteSemi = [0, 2, 4, 5, 7, 9, 11, 12];
    var blackSemi = [1, 3, 6, 8, 10];
    var kw = W * (narrow ? 0.105 : 0.095);
    var kh = H * (narrow ? 0.30 : 0.34);
    var ky = H * (narrow ? 0.38 : 0.36);
    var kx0 = (W - kw * 8) / 2;
    var i, ap, semiX = {};
    for (i = 0; i < 8; i++) {
      var wx = kx0 + i * kw;
      var semi = whiteSemi[i];
      semiX[semi] = wx + kw / 2;
      var isEnd = (semi === 0 || semi === 12);
      ap = a * sqsCue(p, 0.03 + i * 0.04, 0.12 + i * 0.04);
      ctx.save();
      ctx.globalAlpha = ap;
      ctx.strokeStyle = 'rgba(34,34,34,0.45)';
      ctx.lineWidth = Math.max(1.1, 1.2 * fx());
      if (isEnd) {
        ctx.fillStyle = 'rgba(217,78,65,0.14)';
        ctx.fillRect(wx, ky, kw, kh);
      }
      ctx.strokeRect(wx, ky, kw, kh);
      ctx.restore();
      if (isEnd) {
        text(semi === 0 ? 'ド' : '高いド', semiX[semi], ky + kh - as * 1.3, {
          size: as, weight: 700, alpha: ap, color: C.verm, maxWidth: kw * 1.6
        });
      }
    }
    for (i = 0; i < blackSemi.length; i++) {
      var bs = blackSemi[i];
      /* 黒鍵の位置：左隣の白鍵の右端を中心に */
      var leftWhite = 0;
      for (var wi = 0; wi < 8; wi++) if (whiteSemi[wi] < bs) leftWhite = wi;
      var bxPos = kx0 + (leftWhite + 1) * kw - kw * 0.30;
      semiX[bs] = bxPos + kw * 0.30;
      ap = a * sqsCue(p, 0.10 + i * 0.05, 0.20 + i * 0.05);
      sqsFillRect(bxPos, ky, kw * 0.60, kh * 0.58, C.ink, ap);
    }
    /* バトンライン：ドから高いドへ ×1.06 をつなぐ */
    var pts = [];
    for (i = 0; i <= 12; i++) pts.push([semiX[i], ky - as * 2.2]);
    var prog = a * sqsCue(p, 0.25, 0.92);
    if (prog > 0.01) {
      sqsPoly(sqsPartial(pts, prog), C.verm, sqsLW() + 0.4, prog, 301);
      for (i = 0; i <= 12; i++) {
        var da = a * sqsCue(p, 0.25 + i * 0.05, 0.33 + i * 0.05);
        if (da > 0.01) sqsDot(semiX[i], ky - as * 2.2, Math.max(3, 3.6 * fx()), C.verm, da);
      }
    }
    /* ×1.06 ラベル（数を絞って重なりを防ぐ） */
    var labIdx = narrow ? [0, 3, 6, 9] : [0, 2, 4, 6, 8, 10];
    for (i = 0; i < labIdx.length; i++) {
      var li = labIdx[i];
      var la = a * sqsCue(p, 0.35 + li * 0.045, 0.48 + li * 0.045);
      if (la <= 0.01) continue;
      text('×1.06', (semiX[li] + semiX[li + 1]) / 2, ky - as * 4.1, {
        size: as, weight: 700, alpha: la, color: C.verm, maxWidth: kw * 1.1
      });
    }
    /* 周波数の数値 */
    var fa = a * sqsCue(p, 0.15, 0.4);
    text('262 Hz', semiX[0], ky + kh + as * 1.6, {
      size: ns, weight: 700, alpha: fa, color: C.indigo, maxWidth: W * 0.18
    });
    var fb = a * sqsCue(p, 0.80, 0.97);
    if (fb > 0.01) {
      text('523 Hz', semiX[12], ky + kh + as * 1.6, {
        size: ns, weight: 700, alpha: fb, color: C.verm, maxWidth: W * 0.18
      });
      text('ぴったり 2.00 倍！', semiX[12], ky - as * 6.4, {
        size: ns, weight: 700, alpha: fb, color: C.verm, align: 'right', maxWidth: W * 0.30
      });
    }
    var ca = a * sqsCue(p, 0.55, 0.85);
    if (ca > 0.01) {
      text('1.06 × 1.06 × …（12回）＝ 2.00倍で「高いド」', W / 2, ky + kh + (narrow ? as * 5.2 : as * 4.6), {
        size: as, weight: 700, alpha: ca, color: C.indigo, maxWidth: W * 0.94
      });
    }
  }

  /* 2-2：ギターのフレット間隔（ボディ側から先端へ ×1.06 で広がる） */
  function sqs2GuitarDraw(a, p) {
    var narrow = W < 620;
    var as = sqsAs(), ns = sqsVal();
    var headEnd = sqsHeading('フレット間隔は、先端へ行くほど広がる', a * 0.95, H * 0.05);
    /* ネック図：左＝先端（ナット）、右＝ボディ側（ボディの曲線のための右余白を確保） */
    var nx0 = W * (narrow ? 0.07 : 0.10);
    var nx1 = W * (narrow ? 0.80 : 0.82);
    /* 見出しの下端から、矢印ラベル（赤矢印の上）が収まる分だけ下げてネックを置く */
    var ny = Math.max(H * (narrow ? 0.30 : 0.28), headEnd + as * 6.4 + H * 0.015);
    var nh = H * (narrow ? 0.10 : 0.12);
    var L = nx1 - nx0;
    var i, ap;
    /* ボディ */
    ap = a * sqsCue(p, 0.05, 0.2);
    if (ap > 0.01) {
      ctx.save();
      ctx.globalAlpha = ap;
      ctx.fillStyle = 'rgba(217,78,65,0.16)';
      ctx.strokeStyle = 'rgba(34,34,34,0.45)';
      ctx.lineWidth = Math.max(1.1, 1.2 * fx());
      /* ネック右端に繋がるギターボディの曲線＋丸いサウンドホール */
      ctx.beginPath();
      ctx.moveTo(nx1 - 2, ny + nh * 0.16);
      ctx.bezierCurveTo(nx1 + L * 0.10, ny - nh * 0.28, nx1 + L * 0.17, ny + nh * 0.28, nx1 + L * 0.12, ny + nh * 0.60);
      ctx.bezierCurveTo(nx1 + L * 0.17, ny + nh * 0.98, nx1 + L * 0.07, ny + nh * 1.26, nx1 - 2, ny + nh * 0.84);
      ctx.lineTo(nx1 - 2, ny + nh * 0.16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(120,72,40,0.40)';
      ctx.beginPath();
      ctx.arc(nx1 + L * 0.055, ny + nh / 2, nh * 0.30, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      /* ネック外枠 */
      sqsFrame(nx0, ny, L, nh, ap, 4);
      /* 弦（3本） */
      for (i = 0; i < 3; i++) {
        var sy = ny + nh * (0.28 + i * 0.22);
        sqsPoly([[nx0, sy], [nx1 + L * 0.04, sy]], C.ink, 1.1, ap * 0.75, 401 + i);
      }
    }
    /* フレット位置：ナットからの距離は 1−2^(−n/12)。間隔は先端（左）ほど広い。
       12フレット目がネック全長の94%に来るよう正規化し、等比間隔を保ったまま全域に並べる */
    var fretN = 12;
    var maxFrac = 1 - Math.pow(2, -fretN / 12);
    var fretX = [nx0];
    for (i = 1; i <= fretN; i++) {
      fretX.push(nx0 + L * 0.94 * (1 - Math.pow(2, -i / 12)) / maxFrac);
    }
    for (i = 0; i <= fretN; i++) {
      var stepIdx = fretN - i;
      ap = a * sqsCue(p, 0.12 + stepIdx * 0.04, 0.22 + stepIdx * 0.04);
      if (ap <= 0.01) continue;
      ctx.save();
      ctx.globalAlpha = ap;
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = i === 0 ? Math.max(2.4, 3 * fx()) : Math.max(1.4, 1.7 * fx());
      ctx.beginPath();
      ctx.moveTo(fretX[i], ny);
      ctx.lineTo(fretX[i], ny + nh);
      ctx.stroke();
      ctx.restore();
    }
    /* ナット側ラベルとボディ側ラベル */
    var la = a * sqsCue(p, 0.35, 0.6);
    if (la > 0.01) {
      text('先端（ナット）', fretX[0] + as * 2.2, ny - as * 1.2, {
        size: as, weight: 700, alpha: la, align: 'left', color: C.indigo, maxWidth: W * 0.22
      });
      text('ボディ側（弦が短い）', nx1, ny + nh + as * 1.7, {
        size: as, weight: 700, alpha: la, align: 'right', color: C.verm, maxWidth: W * 0.30
      });
    }
    /* ボディ側から先端へ向かう矢印（×1.06で広がる方向） */
    var aa = a * sqsCue(p, 0.45, 0.75);
    if (aa > 0.01) {
      var ay = ny - as * 3.4;
      sqsArrow(nx1 - L * 0.04, ay, nx0 + L * 0.10, ay, C.verm, aa, sqsLW() + 0.4);
      text('ボディ側から先端へ：間隔がぐんぐん広がる', W / 2, ay - as * 1.7, {
        size: as, weight: 700, alpha: aa, color: C.verm, maxWidth: W * 0.9
      });
    }
    /* 下部：間隔の比をバーで見せる（ボディ側→先端側へ ×1.06 ずつ） */
    var bars = [
      { label: 'ボディ側の間隔', ratio: 1.00 },
      { label: '1つ先端へ', ratio: 1.06 },
      { label: 'さらに先端へ', ratio: 1.12 },
      { label: '先端側の間隔', ratio: 1.19 }
    ];
    /* 「ボディ側（弦が短い）」ラベルの下からバーを始め、×1.00 と絶対に被らせない */
    var by0 = Math.max(H * (narrow ? 0.54 : 0.48), ny + nh + as * 3.4);
    var rowH = (narrow ? H * 0.050 : H * 0.062);
    var barX = narrow ? W * 0.30 : W * 0.34;
    var barMaxW = narrow ? W * 0.52 : W * 0.44;
    for (i = 0; i < bars.length; i++) {
      ap = a * sqsCue(p, 0.40 + i * 0.12, 0.54 + i * 0.12);
      if (ap <= 0.01) continue;
      var bw = barMaxW * bars[i].ratio / 1.19;
      var ry2 = by0 + i * rowH;
      sqsFillRect(barX, ry2, bw, rowH * 0.52, i === 0 ? SQS_BLUE : SQS_ORANGE, ap * 0.85);
      sqsFrame(barX, ry2, bw, rowH * 0.52, ap * 0.6, 2);
      text(bars[i].label, barX - as * 1.0, ry2 + rowH * 0.26, {
        size: as, alpha: ap, align: 'right', maxWidth: W * 0.26
      });
      text('× ' + bars[i].ratio.toFixed(2), barX + bw + as * 0.8, ry2 + rowH * 0.26, {
        size: as, weight: 700, alpha: ap, color: C.verm, align: 'left', maxWidth: W * 0.14
      });
      /* バー間の ×1.06 矢印 */
      if (i < bars.length - 1) {
        var va = a * sqsCue(p, 0.52 + i * 0.12, 0.64 + i * 0.12);
        if (va > 0.01) {
          text('×1.06', barX + bw * 0.55, ry2 + rowH * 0.76, {
            size: as, weight: 700, alpha: va, color: C.verm, maxWidth: W * 0.12
          });
        }
      }
    }
    var ca = a * sqsCue(p, 0.85, 1.0);
    if (ca > 0.01) {
      text('毎回同じ倍率（約1.06倍）で広がるから、先端ほど大きく見える', W / 2, by0 + 4 * rowH + as * 0.6, {
        size: as, weight: 700, alpha: ca, color: C.indigo, maxWidth: W * 0.94
      });
    }
  }

  /* 2-3：体験① 倍率スライダー（バーと合計をリアルタイム表示） */
  function sqs2PlayDraw(a, p) {
    var narrow = W < 620;
    var as = sqsAs(), ns = sqsVal();
    var r = sqsRatio();
    var dat = sqsRatioVals(r);
    var vals = dat.vals, sum = dat.sum;
    var i;
    /* 固定スケール：初項 1（1歩目）の棒の高さが r によらず常に不動 */
    var ymax = 6.0;
    var rs = Math.max(sliderReserve(), 0);
    /* グラフ領域（スライダーの上端を避ける） */
    var gx0 = narrow ? Math.max(W * 0.125, as * 3.8) : W * 0.08;
    var gx1 = narrow ? W * 0.95 : W * 0.92;
    var gy0 = H * 0.25;
    var gy1 = H * 0.80 - rs;
    if (gy1 - gy0 < H * 0.22) { gy0 = H * 0.22; gy1 = H * 0.82 - rs; }
    var P = sqsBox(0, 8, 0, ymax, gx0, gy0, gx1 - gx0, gy1 - gy0);
    var bw = (P.X(1) - P.X(0)) * 0.62;
    var col = r > 1 ? C.verm : C.indigo;
    var fill = r > 1 ? SQS_VERM_LT : SQS_BLUE;
    /* 収束・一定・爆発のガイド（和紙カード内に収めるため先に決める） */
    var guide = '';
    if (r < 0.95) guide = (r <= 0.55)
      ? 'どんどん半分になって、合計は 2 に近づく！'
      : '縮んでいって、合計は頭打ちに落ち着く…';
    else if (r <= 1.05) guide = '倍率1なら、ずっと同じ1が並ぶ';
    else if (r >= 1.45) guide = '一気に爆発！';
    else guide = 'ぐんぐん伸びていく！';
    var subGuide = (r < 0.95 && r > 0.55)
      ? 'ずっと続けても合計は約 ' + sqsSumFmt(1 / (1 - r)) + ' まで' : '';
    /* 上部ヘッダーの和紙カード配置（右上の全画面ボタンを避ける） */
    var titleSz = sqsTitle();
    var btnReserve = narrow ? 46 : 64;
    var cardX = W * (narrow ? 0.02 : 0.03);
    var cardRight = Math.max(cardX + W * 0.4, W - btnReserve - W * 0.02);
    var headTitleY = Math.max(titleSz * 1.05 + 4, H * 0.075);
    var condY = headTitleY + titleSz * 1.35;
    var guideY = condY + as * 2.2;
    var subY = guideY + ns * 1.5;
    var cardY = Math.max(2, headTitleY - titleSz * 1.15 - as * 0.4);
    var cardBot = (subGuide ? subY : (guide ? guideY : condY)) + as * 1.5;
    var headerBot = cardBot;
    var overflowLabels = [];
    for (i = 0; i < 8; i++) {
      var v = vals[i];
      /* 天井を突き抜けてもキャップせず、画面上端 y=0 までそのまま伸ばす */
      var barTop = Math.max(0, P.Y(v));
      var hh = P.Y(0) - barTop;
      var bx = P.X(i) + (P.X(1) - P.X(0)) * 0.19;
      sqsFillRect(bx, barTop, bw, hh, fill, a * 0.92);
      sqsFrame(bx, barTop, bw, hh, a * 0.65, 2);
      /* 値ラベル（狭幅では1・4・8本目だけ表示して重なりを防ぐ）。
         突き抜けた棒のラベルはカード直下のピルへ回すため一旦退避する */
      if (!narrow || i === 0 || i === 3 || i === 7) {
        if (P.Y(v) < headerBot + as * 1.6) {
          overflowLabels.push({ v: v, cx: bx + bw / 2 });
        } else {
          text(sqsTermFmt(v), bx + bw / 2, Math.max(P.Y(v) - ns * 0.75, gy0 + ns * 0.4), {
            size: Math.min(ns, Math.max(as, bw * 0.55)), weight: 700, alpha: a,
            color: col, maxWidth: bw * 1.45
          });
        }
      }
      text(String(i + 1), bx + bw / 2, P.Y(0) + as * 1.35, {
        size: as, alpha: a * 0.9, color: C.light, maxWidth: bw * 1.2
      });
    }
    /* 基準線 1（初項の高さが不動であることの目安） */
    sqsPoly([[P.X(0), P.Y(1)], [P.X(8), P.Y(1)]], 'rgba(43,91,132,0.35)', 1.2, a * 0.9, 502, [5, 4]);
    if (a > 0.01) {
      /* 基準線ラベルは線の下に置き、初項の値ラベル「1.0」と分離する */
      if (narrow) {
        text('基準 1', P.X(0) - 4, P.Y(1) + as * 1.15, {
          size: as, alpha: a * 0.9, color: C.indigo, align: 'right', maxWidth: gx0 - 6
        });
      } else {
        text('基準 1', P.X(0) + as * 0.6, P.Y(1) + as * 1.15, {
          size: as, alpha: a * 0.9, color: C.indigo, align: 'left', maxWidth: W * 0.18
        });
      }
    }
    sqsPoly([[P.X(0), P.Y(0)], [P.X(8), P.Y(0)]], C.ink, 1.3, a * 0.6, 501);
    text('歩目の番号', W / 2, P.Y(0) + as * 3.0, {
      size: as, alpha: a * 0.8, color: C.light, maxWidth: W * 0.7
    });
    /* 上部ヘッダー＆ガイドを最前面の半透明和紙カードに収める
       （棒が画面上端まで突き抜けても文字が読めるようにする） */
    if (a > 0.01) {
      sqsFillCard(cardX, cardY, cardRight - cardX, cardBot - cardY,
        'rgba(251,249,242,0.92)', a, 10);
      sqsFrame(cardX, cardY, cardRight - cardX, cardBot - cardY, a * 0.8, 10);
      text('倍率 r = ' + r.toFixed(1), cardX + as * 1.2, headTitleY, {
        size: titleSz, weight: 700, alpha: a, align: 'left', maxWidth: W * 0.36
      });
      /* 合計は右上の全画面ボタン [ ] を避けて少し左へ寄せる */
      text('8歩目までの合計 ＝ ' + sqsSumFmt(sum), cardRight - as * 1.2, headTitleY, {
        size: titleSz, weight: 700, alpha: a, align: 'right', color: C.verm,
        maxWidth: narrow ? W * 0.44 : W * 0.54
      });
      text('条件：初項 1 に、毎回 r をかける（8本）', W / 2, condY, {
        size: as, weight: 700, alpha: a * 0.95, color: C.indigo, maxWidth: W * 0.96
      });
      if (guide) {
        text(guide, W / 2, guideY, {
          size: ns, weight: 700, alpha: a, color: col, maxWidth: W * 0.94
        });
      }
      if (subGuide) {
        text(subGuide, W / 2, subY, {
          size: as, alpha: a * 0.9, color: C.light, maxWidth: W * 0.9
        });
      }
    }
    /* 突き抜けた棒の数値ラベル：和紙カードのすぐ下に半透明ピルでくっきり表示 */
    if (a > 0.01) {
      for (i = 0; i < overflowLabels.length; i++) {
        var olab = sqsTermFmt(overflowLabels[i].v);
        var osz = Math.min(ns, Math.max(as, bw * 0.55));
        var ocy = headerBot + ns * 0.95;
        var opw = Math.max(bw * 1.1, olab.length * osz * 0.72 + as * 1.2);
        var oph = osz * 1.9;
        var opx = clamp(overflowLabels[i].cx - opw / 2, 4, Math.max(4, W - opw - 4));
        sqsFillCard(opx, ocy - oph / 2, opw, oph, 'rgba(251,249,242,0.92)', a, oph * 0.45);
        sqsFrame(opx, ocy - oph / 2, opw, oph, a * 0.7, oph * 0.45);
        text(olab, opx + opw / 2, ocy, {
          size: osz, weight: 700, alpha: a, color: col, maxWidth: opw * 0.95
        });
      }
    }
  }

  function sqs2Draw(a) {
    var st = S.sqs2Step, p = S.sqs2P;
    if (st === 0) sqs2PianoDraw(a, p);
    else if (st === 1) sqs2GuitarDraw(a, p);
    else sqs2PlayDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 3：1歩ずつたどる「貯金・ローン・年金」の未来                    */
  /* ================================================================== */

  /* 積み上げ棒（元本＝青／利息＝オレンジ）を描く共通処理 */
  function sqsSaveBars(a, bx0, by0, bx1, by1, path, maxV, upto) {
    var as = sqsAs();
    var P = sqsBox(0, SQS_YEARS, 0, maxV, bx0, by0, bx1 - bx0, by1 - by0);
    var i;
    sqsPoly([[P.X(0), P.Y(0)], [P.X(SQS_YEARS), P.Y(0)]], C.ink, 1.1, a * 0.5, 601);
    sqsPoly([[P.X(0), P.Y(0)], [P.X(0), P.Y(maxV)]], C.ink, 1.1, a * 0.5, 602);
    /* 縦軸の固定目盛り（500万円スケール） */
    var vTicks = [[0, '0'], [200, '200万'], [400, '400万']];
    for (i = 0; i < vTicks.length; i++) {
      text(vTicks[i][1], bx0 - as * 0.6, P.Y(vTicks[i][0]), {
        size: as, color: C.light, alpha: a * 0.9, align: 'right', maxWidth: W * 0.16
      });
    }
    for (i = 0; i <= 4; i++) {
      var yr = i * 5;
      text(String(yr) + '年', P.X(yr), P.Y(0) + as * 1.45, {
        size: as, color: C.light, alpha: a * 0.9, maxWidth: W * 0.16
      });
    }
    var gw = (P.X(1) - P.X(0));
    var bw = Math.max(2, gw * 0.64);
    var last = Math.min(SQS_YEARS, upto);
    for (i = 1; i <= last; i++) {
      var v = path[i];
      var dep = i * SQS_DEPOSIT;
      var x = P.X(i) - bw / 2;
      sqsFillRect(x, P.Y(dep), bw, P.Y(0) - P.Y(dep), SQS_BLUE, a * 0.9);
      if (v > dep) sqsFillRect(x, P.Y(v), bw, P.Y(dep) - P.Y(v), SQS_ORANGE, a * 0.9);
      sqsFrame(x, P.Y(v), bw, P.Y(0) - P.Y(v), a * 0.55, 1);
    }
    /* 元本 200万円の高さの破線（棒の上に重ねて見せる） */
    sqsPoly([[P.X(0), P.Y(200)], [P.X(SQS_YEARS), P.Y(200)]],
      'rgba(43,91,132,0.35)', 1.2, a * 0.9, 603, [5, 4]);
    if (a > 0.01) {
      text('元本 200万', P.X(0) + as * 0.6, P.Y(200) - as * 1.0, {
        size: as, alpha: a * 0.9, color: C.indigo, align: 'left', maxWidth: W * 0.2
      });
    }
    return P;
  }

  /* 凡例（元本／利息） */
  function sqsSaveLegend(a, lx, ly) {
    var as = sqsAs();
    sqsDot(lx, ly, 3.4, C.indigo, a);
    text('元本（自分で入れた分）', lx + as * 0.9, ly, {
      size: as, align: 'left', alpha: a, maxWidth: W * 0.3
    });
    sqsDot(lx + W * (W < 620 ? 0.34 : 0.22), ly, 3.4, '#E07B39', a);
    text('増えた利息', lx + W * (W < 620 ? 0.34 : 0.22) + as * 0.9, ly, {
      size: as, align: 'left', alpha: a, maxWidth: W * 0.2
    });
  }

  /* 3-1：積立貯金の1歩ルール */
  function sqs3SaveDraw(a, p) {
    var narrow = W < 620;
    var as = sqsAs(), ns = sqsVal();
    sqsHeading('積立貯金の「1歩ルール」', a * 0.95, H * 0.05);
    var cardY = H * (narrow ? 0.17 : 0.15);
    /* 実測: 残高ルール言及S3はp=0.359〜0.660（核心句p≈0.50）のため後ろ倒し */
    var cardA = a * sqsCue(p, 0.36, 0.52);
    var bottom = sqsBigCard('今年の貯金 ＝ 去年の貯金 × (1＋利息) ＋ 10万円', cardY, cardA, false);
    /* グラフ（年利は体験②の初期値1.0%で描く） */
    var path = sqsSavePath(sqsRate() / 100);
    var final = path[SQS_YEARS];
    var interest = Math.max(0, final - SQS_YEARS * SQS_DEPOSIT);
    var maxV = 500;
    var bx0 = Math.max(W * (narrow ? 0.14 : 0.11), as * 4.4);
    var bx1 = W * (narrow ? 0.94 : 0.90);
    var by0 = bottom + as * 2.4;
    var by1 = H * (narrow ? 0.80 : 0.82);
    /* 実測: ルール説明S3はp≈0.35〜0.88のため、棒グラフの伸びをこの区間に合わせる */
    sqsSaveLegend(a * sqsCue(p, 0.38, 0.55), bx0, by0 - as * 1.1);
    var upto = Math.ceil(sqsCue(p, 0.35, 0.88) * SQS_YEARS);
    if (upto < 1 && p > 0.35) upto = 1;
    sqsSaveBars(a * sqsCue(p, 0.35, 0.52), bx0, by0, bx1, by1, path, maxV, upto);
    /* 最終値の注記 */
    var fa = a * sqsCue(p, 0.80, 1.0);
    if (fa > 0.01) {
      text('20年目：元本200万円 ＋ 利息 ' + sqsNum(interest) + '万円 ＝ ' + sqsNum(final) + '万円',
        W / 2, by1 + as * 3.1, {
          size: ns, weight: 700, alpha: fa, color: C.indigo, maxWidth: W * 0.94
        });
    }
  }

  /* 3-2：体験② 年利スライダー */
  function sqs3PlayDraw(a, p) {
    var narrow = W < 620;
    var as = sqsAs(), ns = sqsVal();
    var rate = sqsRate();
    var path = sqsSavePath(rate / 100);
    var final = path[SQS_YEARS];
    var interest = Math.max(0, final - SQS_YEARS * SQS_DEPOSIT);
    var rs = Math.max(sliderReserve(), 0);
    /* 狭幅の KPI／凡例の縦位置（PC版は現状維持） */
    var kpiLabY = narrow ? Math.max(as * 0.85, H * 0.045) : H * 0.065;
    var kpiValY = narrow ? kpiLabY + as * 1.35 : H * 0.065 + as * 1.8;
    var legY = narrow ? kpiValY + ns * 0.6 + as * 1.1 : 0;
    /* 上部の3つの数値 */
    if (a > 0.01) {
      var stats = [
        { label: '元本', val: '200万円', col: C.indigo },
        { label: '増えた利息', val: sqsNum(interest) + '万円', col: '#C85A1E' },
        { label: '合計', val: sqsNum(final) + '万円', col: C.verm }
      ];
      var i;
      if (narrow) {
        /* 狭幅は横並びのまま幅を均等に割る */
        for (i = 0; i < 3; i++) {
          var cx = W * (0.16 + i * 0.29);
          text(stats[i].label, cx, kpiLabY, {
            size: as, alpha: a * 0.9, color: C.light, maxWidth: W * 0.28
          });
          text(stats[i].val, cx, kpiValY, {
            size: ns, weight: 700, alpha: a, color: stats[i].col, maxWidth: W * 0.30
          });
        }
      } else {
        for (i = 0; i < 3; i++) {
          var cx2 = W * (0.20 + i * 0.30);
          text(stats[i].label, cx2, H * 0.065, {
            size: as, alpha: a * 0.9, color: C.light, maxWidth: W * 0.28
          });
          text(stats[i].val, cx2, H * 0.065 + as * 1.8, {
            size: sqsTitle(), weight: 700, alpha: a, color: stats[i].col, maxWidth: W * 0.30
          });
        }
      }
    }
    var maxV = 500;
    var bx0 = Math.max(W * (narrow ? 0.14 : 0.11), as * 4.4);
    var bx1 = W * (narrow ? 0.94 : 0.90);
    var by0 = narrow ? Math.max(H * 0.24, legY + as * 1.2) : H * 0.24;
    var by1 = H * 0.82 - rs;
    if (by1 - by0 < H * 0.25) by0 = narrow ? legY + as * 1.1 : H * 0.20;
    sqsSaveLegend(a, bx0, narrow ? legY : by0 - as * 1.2);
    sqsSaveBars(a, bx0, by0, bx1, by1, path, maxV, SQS_YEARS);
    /* 年利に応じたひとこと */
    var guide = '';
    if (rate <= 0.01) guide = '利息は0円。元本200万円のまま積み上がるだけ';
    else if (rate <= 2) guide = '利息は少しずつ付いて、20年目に厚みが出てくる';
    else if (rate <= 5) guide = '利息の厚みが元本に迫ってくる！';
    else guide = '利息だけで元本を超えて大きくふくらむ！';
    if (guide && a > 0.01) {
      text('年利 ' + rate.toFixed(1) + '% ―― ' + guide, W / 2, by1 + as * 3.2, {
        size: as, weight: 700, alpha: a, color: C.indigo, maxWidth: W * 0.94
      });
    }
  }

  /* 3-3：逆算（取り崩し）とローン */
  function sqs3LoanDraw(a, p) {
    var narrow = W < 620;
    var as = sqsAs(), ns = sqsVal();
    sqsHeading('逆からたどると、設計ができる', a * 0.95, H * 0.05);
    var fa = a * sqsCue(p, 0.08, 0.3);
    if (fa > 0.01) {
      text('残高 × (1＋年利4%) － 240万円 をくり返す（10年分）', W / 2, H * 0.155, {
        size: as, weight: 700, alpha: fa, color: C.indigo, maxWidth: W * 0.94
      });
    }
    var path = sqsPensionPath();
    var bx0 = W * (narrow ? 0.13 : 0.10);
    var bx1 = W * (narrow ? 0.86 : 0.84);
    var by0 = H * (narrow ? 0.26 : 0.24);
    /* 狭幅はグラフ下端を上げ、横軸目盛りと下部テキストの間に余白を確保する */
    var by1 = H * (narrow ? 0.68 : 0.74);
    var P = sqsBox(0, SQS_PENSION_YEARS, 0, SQS_PENSION_TOTAL, bx0, by0, bx1 - bx0, by1 - by0);
    var i;
    sqsPoly([[P.X(0), P.Y(0)], [P.X(SQS_PENSION_YEARS), P.Y(0)]], C.ink, 1.1, a * 0.5, 701);
    sqsPoly([[P.X(0), P.Y(0)], [P.X(0), P.Y(SQS_PENSION_TOTAL)]], C.ink, 1.1, a * 0.5, 702);
    /* 2400万円の受け取り合計ライン */
    var la = a * sqsCue(p, 0.35, 0.6);
    if (la > 0.01) {
      sqsPoly([[P.X(0), P.Y(SQS_PENSION_TOTAL)], [P.X(SQS_PENSION_YEARS), P.Y(SQS_PENSION_TOTAL)]],
        C.light, 1.2, la * 0.8, 703, [5, 4]);
      text('受取合計 2,400万円（240万円×10年）', P.X(SQS_PENSION_YEARS), P.Y(SQS_PENSION_TOTAL) - as * 1.1, {
        size: as, alpha: la, align: 'right', color: C.light, maxWidth: W * 0.5
      });
    }
    /* 年ごとの残高バー */
    var gw = (P.X(1) - P.X(0));
    var bw = Math.max(3, gw * 0.62);
    var reveal = clamp(p, 0, 1) * (SQS_PENSION_YEARS + 1);
    for (i = 0; i <= SQS_PENSION_YEARS; i++) {
      var ba = a * sqsCue(p, 0.12 + i * 0.06, 0.22 + i * 0.06);
      if (ba <= 0.01 || i > reveal) continue;
      var v = path[i];
      if (v > 0) {
        sqsFillRect(P.X(i) - bw / 2, P.Y(v), bw, P.Y(0) - P.Y(v), SQS_BLUE, ba * 0.9);
        sqsFrame(P.X(i) - bw / 2, P.Y(v), bw, P.Y(0) - P.Y(v), ba * 0.6, 1);
      }
      /* 横軸目盛り：狭幅は 0 / 5 / 10年 に間引き、下部テキストと被らせない */
      var showTick = narrow ? (i % 5 === 0 || i === SQS_PENSION_YEARS)
        : (i % 2 === 0 || i === SQS_PENSION_YEARS);
      if (showTick) {
        text(String(i) + '年目', P.X(i), P.Y(0) + as * 1.45, {
          size: as, color: C.light, alpha: ba, maxWidth: W * 0.13
        });
      }
    }
    /* 残高カーブ */
    var pts = [];
    for (i = 0; i <= SQS_PENSION_YEARS; i++) pts.push([P.X(i), P.Y(path[i])]);
    var ca2 = a * sqsCue(p, 0.45, 0.95);
    if (ca2 > 0.01) sqsPoly(sqsPartial(pts, ca2), C.indigo, sqsLW() + 0.3, ca2, 710);
    /* 開始・着地の数値ラベル */
    /* 実測: 答え「約1,947万円ですみます」はp≈0.62のため、結論ラベルを後ろ倒し */
    var sa = a * sqsCue(p, 0.58, 0.74);
    if (sa > 0.01) {
      text('最初に用意する元本 約1,947万円', P.X(0) + as * 0.8, P.Y(path[0]) - as * 1.4, {
        size: ns, weight: 700, alpha: sa, align: 'left', color: C.indigo, maxWidth: W * 0.52
      });
    }
    var ea = a * sqsCue(p, 0.82, 1.0);
    if (ea > 0.01) {
      /* 10年目の赤点の右上、折れ線の上側の空きスペースへ置く（左端まで線を避ける高さ） */
      text('10年目でちょうど0円に着地！', P.X(SQS_PENSION_YEARS), P.Y(path[narrow ? 3 : 6]) - as * 1.2, {
        size: ns, weight: 700, alpha: ea, align: 'right', color: C.verm, maxWidth: W * 0.5
      });
      sqsDot(P.X(SQS_PENSION_YEARS), P.Y(0), Math.max(4, 5 * fx()), C.verm, ea);
    }
    /* 下部の内訳とローンのアイコン */
    var ba2 = a * sqsCue(p, 0.60, 0.9);
    if (ba2 > 0.01) {
      var iy = narrow ? H * 0.86 : H * 0.83;
      sqsGlyph('house', W * (narrow ? 0.14 : 0.16), iy, 30 * fx(), ba2);
      text('元本 約1,947万円 ＋ 運用中の利息 約453万円 ＝ 2,400万円', W / 2 + (narrow ? W * 0.06 : W * 0.02), iy - as * 0.8, {
        size: ns, weight: 700, alpha: ba2, color: C.indigo, maxWidth: narrow ? W * 0.72 : W * 0.66
      });
      text('住宅ローンの返済や老後の資金計画も、この逆算から生まれる', W / 2 + (narrow ? W * 0.06 : W * 0.02), iy + as * 1.2, {
        size: as, alpha: ba2 * 0.9, color: C.light, maxWidth: narrow ? W * 0.72 : W * 0.66
      });
    }
  }

  function sqs3Draw(a) {
    var st = S.sqs3Step, p = S.sqs3P;
    if (st === 0) sqs3SaveDraw(a, p);
    else if (st === 1) sqs3PlayDraw(a, p);
    else sqs3LoanDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 4：公式がない未来をたどる――天気予報と生成AI                    */
  /* ================================================================== */

  /* 4-1：10分後のバトンリレー */
  function sqs4WeatherDraw(a, p) {
    var narrow = W < 620;
    var as = sqsAs(), ns = sqsVal();
    sqsHeading('一発の公式なし！「次の10分」をつなぐ', a * 0.95, H * 0.04);
    var panels = [
      { label: '今', temp: '18℃' }, { label: '10分後', temp: '18℃' },
      { label: '20分後', temp: '19℃' }, { label: '30分後', temp: '19℃' },
      { label: '…', temp: '…' }, { label: '24時間後', temp: '晴れ' }
    ];
    var i, ap;
    var cols = narrow ? 3 : 6;
    var rows = narrow ? 2 : 1;
    var pw = W * (narrow ? 0.27 : 0.135);
    var ph = H * (narrow ? 0.24 : 0.30);
    var gapX = W * (narrow ? 0.03 : 0.018);
    var gapY = H * 0.05;
    var totalW = pw * cols + gapX * (cols - 1);
    var x0 = (W - totalW) / 2;
    var y0 = narrow ? H * 0.20 : H * 0.24;
    var centers = [];
    for (i = 0; i < panels.length; i++) {
      /* 実測: 「明日の天気を予報」S6はp=0.785〜のため、最終パネルがp≈0.68〜0.80で完成するよう展開 */
      ap = a * sqsCue(p, 0.08 + i * 0.12, 0.20 + i * 0.12);
      if (ap <= 0.01) continue;
      var col = i % cols;
      var row = Math.floor(i / cols);
      var gx = x0 + col * (pw + gapX);
      var gy = y0 + row * (ph + gapY);
      centers.push([gx + pw / 2, gy + ph / 2]);
      sqsFrame(gx, gy, pw, ph, ap, 10);
      /* 天気図：等圧線風の薄いカーブ＋少しずつ右へ移動する雲（最終カードは太陽） */
      var wcx = gx + pw / 2, wcy = gy + ph * 0.42;
      var wsz = Math.min(pw, ph) * 0.42;
      var iso1 = [], iso2, kk;
      for (kk = 0; kk <= 4; kk++) {
        iso1.push([gx + pw * (0.10 + kk * 0.20), gy + ph * 0.16 + Math.sin(kk * 1.1 + i) * ph * 0.025]);
      }
      sqsPoly(iso1, C.light, 1.1, ap * 0.45, 810 + i);
      iso2 = [];
      for (kk = 0; kk <= 4; kk++) {
        iso2.push([gx + pw * (0.10 + kk * 0.20), gy + ph * 0.66 + Math.sin(kk * 1.3 + i * 0.7) * ph * 0.025]);
      }
      sqsPoly(iso2, C.light, 1.1, ap * 0.45, 820 + i);
      if (i === panels.length - 1) {
        sqsGlyph('sunny', wcx, wcy, wsz * 1.15, ap);
      } else {
        sqsGlyph('weather', wcx - pw * 0.14 + i * pw * 0.055, wcy, wsz, ap);
      }
      text(panels[i].label, gx + pw / 2, gy + ph * 0.78, {
        size: ns, weight: 700, alpha: ap, color: panels[i].label === '今' ? C.indigo : C.ink,
        maxWidth: pw * 0.94
      });
      if (panels[i].temp !== '…') {
        text(panels[i].temp, gx + pw / 2, gy + ph * 0.92, {
          size: as, alpha: ap * 0.9, color: C.light, maxWidth: pw * 0.9
        });
      }
      /* パネル間のバトン矢印 */
      if (i > 0 && col > 0) {
        var va = a * sqsCue(p, 0.14 + i * 0.11, 0.26 + i * 0.11);
        if (va > 0.01) {
          sqsArrow(gx - gapX + 2, gy + ph / 2, gx - 2, gy + ph / 2, C.verm, va, sqsLW());
        }
      }
    }
    /* 今のパネルの下にデータのチップ */
    var ca = a * sqsCue(p, 0.10, 0.3);
    if (ca > 0.01 && centers.length > 0) {
      var chips = ['気温', '風', '湿気'];
      var chipY = narrow ? (y0 + ph + gapY * 0.5) : (y0 + ph + as * 2.8);
      for (i = 0; i < chips.length; i++) {
        var ccx = W * (narrow ? 0.30 + i * 0.20 : 0.36 + i * 0.14);
        sqsFrame(ccx - W * 0.055, chipY - as * 1.1, W * 0.11, as * 2.2, ca, 8);
        text(chips[i], ccx, chipY, { size: as, weight: 700, alpha: ca, color: C.indigo, maxWidth: W * 0.1 });
      }
    }
    /* 中央の大きなラベル */
    /* 実測: S6（p=0.785〜）に合わせて結論カードをp≈0.76〜0.90へ後ろ倒し */
    var ba = a * sqsCue(p, 0.76, 0.9);
    if (ba > 0.01) {
      var by = narrow ? H * 0.76 : H * 0.72;
      sqsBigCard('一発の公式はナシ！『次の10分』を何千歩もつなぐ', by, ba, true);
    }
  }

  /* 4-2：0.1℃のズレが広がる */
  function sqs4DriftDraw(a, p) {
    var narrow = W < 620;
    var as = sqsAs(), ns = sqsVal();
    sqsHeading('0.1℃のズレが、大きな分かれ道に', a * 0.95, H * 0.05);
    var bx0 = W * (narrow ? 0.14 : 0.12);
    /* 右端に余白を残し、縦は下端を少し上げて「雨」アイコンと7日目目盛りの衝突を避ける */
    var bx1 = W * (narrow ? 0.86 : 0.86);
    var by0 = H * (narrow ? 0.26 : 0.24);
    var by1 = H * (narrow ? 0.70 : 0.74);
    var P = sqsBox(0, 7, -4.5, 4, bx0, by0, bx1 - bx0, by1 - by0);
    var i;
    /* 軸と目盛り */
    sqsPoly([[P.X(0), P.Y(0)], [P.X(7), P.Y(0)]], C.ink, 1.1, a * 0.5, 901);
    var days = [0, 1, 3, 5, 7];
    for (i = 0; i < days.length; i++) {
      text(String(days[i]) + '日目', P.X(days[i]), P.Y(-4.5) + as * 1.5, {
        size: as, color: C.light, alpha: a * 0.9, maxWidth: W * 0.14
      });
      sqsPoly([[P.X(days[i]), P.Y(-4.5)], [P.X(days[i]), P.Y(4)]],
        'rgba(34,34,34,0.14)', 1, a * 0.7, 910 + i, [3, 4]);
    }
    /* 2本の予報ルート：青＝正しい、オレンジ＝0.1℃ズレた開始 */
    var blue = [], orange = [];
    for (i = 0; i <= 7; i++) {
      var base = 1.2 * Math.sin(i * 0.7) + (i === 0 ? 0 : 0.1 * i);
      var div = 0.06 * Math.pow(1.85, i); /* 0日目0.06 → 7日目 約2.7 */
      blue.push([P.X(i), P.Y(base + div / 2)]);
      orange.push([P.X(i), P.Y(base - div / 2)]);
    }
    /* 実測: ズレが広がる説明S4はp=0.449〜のため、乖離の広がり開始を後ろ倒し */
    var prog = sqsCue(p, 0.40, 0.85);
    if (prog > 0.01) {
      sqsPoly(sqsPartial(blue, prog), C.indigo, sqsLW() + 0.6, a, 920);
      sqsPoly(sqsPartial(orange, prog), '#E07B39', sqsLW() + 0.6, a, 921);
    }
    /* スタートの0.1℃ズレの注記（折れ線の上側の空き空間へ置き、線に刺させない） */
    var sa = a * sqsCue(p, 0.08, 0.3);
    if (sa > 0.01) {
      text('スタートで0.1℃だけ違う', P.X(0) + as * 0.8, P.Y(4) + as * 1.1, {
        size: as, weight: 700, alpha: sa, align: 'left', color: '#C85A1E', maxWidth: W * 0.4
      });
      sqsDot(P.X(0), blue[0][1], 3.4, C.indigo, sa);
      sqsDot(P.X(0), orange[0][1], 3.4, '#E07B39', sa);
    }
    /* 段階の注記 */
    var na1 = a * sqsCue(p, 0.30, 0.5);
    if (na1 > 0.01) {
      /* 基準線（グレー横線）の下側の空き空間へ置く */
      text('1日目：ほとんど重なる', P.X(1), P.Y(0) + as * 2.6, {
        size: as, alpha: na1, color: C.light, maxWidth: W * 0.3
      });
    }
    var na2 = a * sqsCue(p, 0.50, 0.7);
    if (na2 > 0.01) {
      /* オレンジ線の下・基準線の上の空き空間へ置く（青線にもオレンジ線にも触れない） */
      text('3日目から、じわじわ離れる', P.X(3), orange[3][1] + as * 1.4, {
        size: as, weight: 700, alpha: na2, color: '#C85A1E', maxWidth: W * 0.36
      });
    }
    /* 7日目の「晴れ」と「雨」 */
    var ea = a * sqsCue(p, 0.78, 1.0);
    if (ea > 0.01) {
      var exBlue = blue[7], exOr = orange[7];
      sqsDot(exBlue[0], exBlue[1], Math.max(4, 5 * fx()), C.indigo, ea);
      sqsDot(exOr[0], exOr[1], Math.max(4, 5 * fx()), '#E07B39', ea);
      /* 晴れは丸＋放射線の太陽、雨は雲＋雨粒線（右端・目盛りと衝突しない位置へ） */
      sqsGlyph('sunny', exBlue[0] - W * 0.015, exBlue[1] - as * 1.7, 16 * fx(), ea);
      text('晴れ', exBlue[0], exBlue[1] - as * 3.0, {
        size: ns, weight: 700, alpha: ea, color: C.indigo, align: 'right', maxWidth: W * 0.16
      });
      sqsGlyph('rain', exOr[0] - W * 0.015, exOr[1] + as * 1.6, 16 * fx(), ea);
      text('雨', exOr[0], exOr[1] + as * 3.1, {
        size: ns, weight: 700, alpha: ea, color: '#C85A1E', align: 'right', maxWidth: W * 0.16
      });
      /* 狭幅ではスタート注記と同線に置かず一段下げ、右上の「晴れ」とも離す */
      text('7日目：大きく枝分かれ', P.X(7), P.Y(4) + (narrow ? as * 3.4 : as * 1.1), {
        size: ns, weight: 700, alpha: ea, align: 'right', color: C.verm, maxWidth: W * 0.4
      });
    }
    sqsCaption(['何百歩もリレーを重ねると、小さなズレが大きな分かれ道になる'], a * sqsCue(p, 0.70, 0.95), C.indigo);
  }

  /* 4-3：生成AIが「次の1語」を予測する */
  function sqs4AiDraw(a, p) {
    var narrow = W < 620;
    var as = sqsAs(), ns = sqsVal();
    sqsHeading('AIも「次の1語」のリレー', a * 0.95, H * 0.05);
    /* チャット画面の枠 */
    var cx0 = W * (narrow ? 0.05 : 0.14);
    var cx1 = W * (narrow ? 0.95 : 0.86);
    var cy0 = H * (narrow ? 0.17 : 0.16);
    var cy1 = H * (narrow ? 0.70 : 0.72);
    var fa = a * sqsCue(p, 0.02, 0.18);
    if (fa > 0.01) {
      sqsFillCard(cx0, cy0, cx1 - cx0, cy1 - cy0, 'rgba(239,236,226,0.85)', fa, 14);
      sqsFrame(cx0, cy0, cx1 - cx0, cy1 - cy0, fa, 14);
      text('AIチャット', cx0 + as * 1.2, cy0 + as * 1.3, {
        size: as, weight: 700, alpha: fa, align: 'left', color: C.light, maxWidth: W * 0.3
      });
      /* ユーザーの質問（右吹き出し） */
      var qa = fa * sqsCue(p, 0.08, 0.22);
      if (qa > 0.01) {
        var qw = Math.min((cx1 - cx0) * 0.42, as * 11.5);
        sqsFillCard(cx1 - qw - as * 1.2, cy0 + as * 2.6, qw, as * 2.6, SQS_BLUE_LT, qa, 10);
        text('明日の天気は？', cx1 - qw / 2 - as * 1.2, cy0 + as * 2.6 + as * 1.3, {
          size: as, weight: 700, alpha: qa, color: C.indigo, maxWidth: qw * 0.92
        });
      }
    }
    /* 1語ずつのリレー行 */
    var rows = [
      { done: '明日の天気は', next: '晴れ' },
      { done: '明日の天気は晴れ', next: 'でしょう' },
      { done: '明日の天気は晴れでしょう', next: '。' }
    ];
    var rowYs = narrow
      ? [cy0 + H * 0.17, cy0 + H * 0.30, cy0 + H * 0.43]
      : [cy0 + H * 0.18, cy0 + H * 0.32, cy0 + H * 0.46];
    var i;
    for (i = 0; i < rows.length; i++) {
      var ra = a * sqsCue(p, 0.22 + i * 0.24, 0.38 + i * 0.24);
      if (ra <= 0.01) continue;
      var ry = rowYs[i];
      /* 次の一語の予測チップ（先に幅を決め、確定文と重ならない位置に置く） */
      var chipW = Math.max(as * 6.5, (rows[i].next.length + 4) * as * 1.15);
      var chipX = cx1 - chipW - W * (narrow ? 0.04 : 0.05);
      /* 確定した文章（チップと矢印の分を残して左側に収める） */
      var doneX = cx0 + W * (narrow ? 0.04 : 0.05);
      var doneMaxW = Math.max(as * 5, chipX - doneX - as * 2.6);
      text('「' + rows[i].done + '」', doneX, ry, {
        size: ns, weight: 700, alpha: ra, align: 'left', color: C.ink,
        maxWidth: doneMaxW
      });
      var na = ra * sqsCue(p, 0.36 + i * 0.24, 0.50 + i * 0.24);
      if (na > 0.01) {
        sqsFillCard(chipX, ry - as * 1.35, chipW, as * 2.7, 'rgba(217,78,65,0.12)', na, 10);
        sqsFrame(chipX, ry - as * 1.35, chipW, as * 2.7, na, 10);
        text('次は「' + rows[i].next + '」', chipX + chipW / 2, ry, {
          size: as, weight: 700, alpha: na, color: C.verm, maxWidth: chipW * 0.94
        });
        /* 矢印は確定文の右端からチップへ（文の推定末端を超えたぶんはチップ手前で止める） */
        var doneEnd = doneX + Math.min(doneMaxW, (rows[i].done.length + 2) * ns);
        var ax1 = Math.min(doneEnd + as * 0.8, chipX - as * 1.2);
        sqsArrow(ax1, ry, chipX - 4, ry, C.verm, na * 0.85, 1.4);
      }
    }
    /* 完成文とリレー矢印 */
    var ea = a * sqsCue(p, 0.82, 1.0);
    if (ea > 0.01) {
      var fy = cy1 - as * 2.2;
      text('完成！「明日の天気は晴れでしょう。」', W / 2, fy, {
        size: ns, weight: 700, alpha: ea, color: C.indigo, maxWidth: W * 0.94
      });
    }
    var ba = a * sqsCue(p, 0.65, 0.9);
    if (ba > 0.01) {
      text('すぐ前までの全部 → 次の1語を1歩ずつ！', W / 2, H * (narrow ? 0.80 : 0.81), {
        size: ns, weight: 700, alpha: ba, color: C.verm, maxWidth: W * 0.94
      });
    }
  }

  function sqs4Draw(a) {
    var st = S.sqs4Step, p = S.sqs4P;
    if (st === 0) sqs4WeatherDraw(a, p);
    else if (st === 1) sqs4DriftDraw(a, p);
    else sqs4AiDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 5：遠い未来も「次の一歩」の積み重ねで見えてくる                  */
  /* ================================================================== */

  /* まとめカード */
  function sqsWrapCard(x, y, w, h, num, title, sub, kind, alpha) {
    if (alpha <= 0.01) return;
    sqsFillCard(x, y, w, h, 'rgba(239,236,226,0.9)', alpha, 12);
    sqsFrame(x, y, w, h, alpha, 12);
    var ns = sqsVal();
    text(num, x + w * 0.16, y + h * 0.24, {
      size: sqsTitle(), weight: 700, alpha: alpha, color: C.verm, maxWidth: w * 0.3
    });
    sqsGlyph(kind, x + w * 0.55, y + h * 0.30, Math.min(w, h) * 0.30, alpha);
    text(title, x + w / 2, y + h * 0.60, {
      size: ns, weight: 700, alpha: alpha, maxWidth: w * 0.94
    });
    text(sub, x + w / 2, y + h * 0.80, {
      size: sqsAs(), alpha: alpha * 0.9, color: C.light, maxWidth: w * 0.94
    });
  }

  /* 5-1：1枚見取り図（黄金リレーライン＋4枚カード） */
  function sqs5WrapDraw(a, p) {
    var narrow = W < 620;
    var as = sqsAs(), ns = sqsVal();
    sqsHeading('未来を貫く「次の一歩」の力', a * 0.95, H * 0.05);
    var cards = [
      { num: '1', title: '自然＆音楽', sub: '渦・ピアノ1.06倍', kind: 'sun' },
      { num: '2', title: 'お金の設計', sub: '積立・ローン・年金', kind: 'money' },
      { num: '3', title: '天気予報', sub: '10分後のバトンリレー', kind: 'weather' },
      { num: '4', title: '生成AI', sub: '次の1語を1歩ずつ予測', kind: 'chat' }
    ];
    var i, ap;
    if (narrow) {
      var cw = W * 0.42, chh = H * 0.20;
      for (i = 0; i < 4; i++) {
        /* 実測: テーマ列挙S1〜S3はp=0.008〜0.388のため、カード出現を前倒し */
        ap = a * sqsCue(p, 0.04 + i * 0.095, 0.16 + i * 0.095);
        if (ap <= 0.01) continue;
        var gx = W * 0.06 + (i % 2) * (cw + W * 0.04);
        var gy = H * 0.15 + Math.floor(i / 2) * (chh + H * 0.04);
        sqsWrapCard(gx, gy, cw, chh, cards[i].num, cards[i].title, cards[i].sub, cards[i].kind, ap);
      }
    } else {
      var cw2 = W * 0.205, chh2 = H * 0.32;
      var totalW = cw2 * 4 + W * 0.025 * 3;
      var x0 = (W - totalW) / 2;
      for (i = 0; i < 4; i++) {
        /* 実測: テーマ列挙S1〜S3はp=0.008〜0.388のため、カード出現を前倒し */
        ap = a * sqsCue(p, 0.04 + i * 0.095, 0.16 + i * 0.095);
        if (ap <= 0.01) continue;
        sqsWrapCard(x0 + i * (cw2 + W * 0.025), H * 0.16, cw2, chh2,
          cards[i].num, cards[i].title, cards[i].sub, cards[i].kind, ap);
      }
    }
    /* 黄金のリレーライン：1歩目 → 2歩目 → 3歩目 → … */
    var ry = narrow ? H * 0.80 : H * 0.66;
    var rx0 = W * 0.07, rx1 = W * 0.93;
    var prog = sqsCue(p, 0.45, 0.98);
    if (prog > 0.01) {
      sqsPoly([[rx0, ry], [rx1, ry]], 'rgba(34,34,34,0.30)', 1.6, a * 0.7, 1001);
      sqsPoly([[rx0, ry], [lerp(rx0, rx1, prog), ry]], '#C8911E', sqsLW() + 1.2, a, 1002);
    }
    var labels = ['1歩目', '2歩目', '3歩目', '…'];
    for (i = 0; i < 4; i++) {
      var na = a * sqsCue(p, 0.48 + i * 0.13, 0.60 + i * 0.13);
      if (na <= 0.01) continue;
      var nx = lerp(rx0, rx1, i / 3);
      sqsDot(nx, ry, Math.max(4.5, 5.5 * fx()), '#C8911E', na);
      text(labels[i], nx, ry + as * 1.9, {
        size: as, weight: 700, alpha: na, color: '#A8740F', maxWidth: W * 0.18
      });
    }
    var ca = a * sqsCue(p, 0.75, 1.0);
    if (ca > 0.01) {
      text('「すぐ前の結果から、次の一歩をどう決めるか」 ―― それが数列', W / 2, ry + as * 4.6, {
        size: ns, weight: 700, alpha: ca, color: C.indigo, maxWidth: W * 0.94
      });
    }
  }

  function sqs5Draw(a) {
    sqs5WrapDraw(a, S.sqs5P);
  }

  /* ================================================================== */
  /* 体験（sqs_ratio / sqs_rate）の状態とプロンプト                        */
  /* ================================================================== */
  function sqsRatio() {
    var r = S.sqs2Ratio;
    if (!isFinite(r)) r = 1.2;
    return clamp(Math.round(r * 10) / 10, 0.5, 2.0);
  }
  function sqsSetRatio(v) {
    S.sqs2Ratio = clamp(Math.round(v * 10) / 10, 0.5, 2.0);
    if (nValue) nValue.textContent = S.sqs2Ratio.toFixed(1);
  }
  function sqsRatioText() {
    var r = sqsRatio();
    return '毎回かける倍率 r = ' + r.toFixed(1) + ' ／ 8歩目までの合計 ＝ ' + sqsSumFmt(sqsRatioVals(r).sum);
  }

  function sqsRate() {
    var r = S.sqs3Rate;
    if (!isFinite(r)) r = 1.0;
    return clamp(Math.round(r * 2) / 2, 0, 8);
  }
  function sqsSetRate(v) {
    S.sqs3Rate = clamp(Math.round(v * 2) / 2, 0, 8);
    if (nValue) nValue.textContent = S.sqs3Rate.toFixed(1) + '%';
  }
  function sqsRateText() {
    var rate = sqsRate();
    var final = sqsSavePath(rate / 100)[SQS_YEARS];
    var interest = Math.max(0, final - SQS_YEARS * SQS_DEPOSIT);
    return '年利 ' + rate.toFixed(1) + '% ／ 20年後 ' + sqsNum(final) +
      '万円（元本200万円＋利息' + sqsNum(interest) + '万円）';
  }

  function sqsPromptText() {
    var k = promptKind();
    if (k === 'sqs_ratio') return sqsRatioText();
    if (k === 'sqs_rate') return sqsRateText();
    return '';
  }

  function sqsSyncReadout() {
    if (!readoutEl) return;
    var want = sqsPromptText();
    if (!want) return;
    if (readoutEl.textContent !== want) readoutEl.textContent = want;
  }

  var SQS_PROMPTS = {
    sqs_ratio: {
      title: '倍率を動かして、爆発と収束を見よう',
      hint: 'スライダー（または左右キー）で倍率 r を動かすと、8本の棒と合計が同時に変わります。r＝0.5のとき合計が2に近づく様子や、rが大きいときの一気の伸びを確かめてみましょう。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: '倍率 r',
        min: 0.5, max: 2.0, step: 0.1,
        get: function () { return sqsRatio(); },
        set: function (v) { sqsSetRatio(v); },
        format: function (v) { return Number(v).toFixed(1); },
        valueText: function () { return '倍率 ' + sqsRatio().toFixed(1); }
      },
      onShow: function () { if (nValue) nValue.textContent = sqsRatio().toFixed(1); },
      readout: function () { sqsSyncReadout(); }
    },
    sqs_rate: {
      title: '年利を動かして、20年後を見てみよう',
      hint: 'スライダー（または左右キー）で年利を変えると、20年後の残高と利息のふくらみ方が変わります。毎年10万円ずつ、20年で元本は200万円です。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: '年利',
        min: 0, max: 8, step: 0.5,
        get: function () { return sqsRate(); },
        set: function (v) { sqsSetRate(v); },
        format: function (v) { return Number(v).toFixed(1); },
        valueText: function () { return sqsRateText(); }
      },
      onShow: function () { if (nValue) nValue.textContent = sqsRate().toFixed(1) + '%'; },
      readout: function () { sqsSyncReadout(); }
    }
  };

  /* ================================================================== */
  /* 13ステップ（台本 docs/app14-scripts/06-数列.md に一字一句準拠）        */
  /* ================================================================== */
  var STEPS_SEQ_STD = [
    /* ---- Scene 1：「すぐ前から次の一歩」を決めるルール――数列 ---- */
    {
      id: 'sqs1-hook', unit: 'seq_std', scene: 1, dur: 22000, voiceAt: 0.25,
      speech: 'ひまわりの種のうずまき。ピアノの鍵盤の並び。明日の天気予報。そして質問にスラスラ答えてくれる生成 AI。まったくバラバラに見えるこの四つですが、実はどれも「すぐ前の結果から、次の一歩を決める」というたった一つの仕組みで動いています。そんなふうにルールに沿って並んだ数の列を、「数列」と呼びます。',
      enter: function () { sqs1Enter(0); },
      tick: function (p, ms) { sqs1Tick(0, p); }
    },
    {
      id: 'sqs1-fibo', unit: 'seq_std', scene: 1, dur: 25000, voiceAt: 0.25,
      speech: 'たとえば、一、一から始めて「すぐ前の二つを足して次をつくる」というシンプルなルールで数を並べてみましょう。一、一、二、三、五、八、十三、二十一……。この大きさの正方形をくるくると並べていくと、不思議なことに、ひまわりの種やオウムガイの貝殻そっくりの美しいうずまきが現れます。植物や生き物も、前の成長を土台に次の一歩を足すことで、無駄のない形を作っているんです。',
      enter: function () { sqs1Enter(1); },
      tick: function (p, ms) { sqs1Tick(1, p); }
    },
    {
      id: 'sqs1-rules', unit: 'seq_std', scene: 1, dur: 23000, voiceAt: 0.25,
      speech: '世の中で一番よく使われる数列のルールは、大きく分けて二つあります。一つ目は「毎回同じ数を足す」ルール。三、五、七、九のように、一定の段差でまっすぐ階段を上っていきます。二つ目は「毎回同じ数をかける」ルール。一、二、四、八、十六と、かける倍率によって急激に増えたり、逆にどんどん縮んだりします。この「毎回同じ数をかける」ルールが、実は私たちの耳を楽しませる音楽を作っているんです。',
      enter: function () { sqs1Enter(2); },
      tick: function (p, ms) { sqs1Tick(2, p); }
    },
    /* ---- Scene 2：掛け算の数列が生む「音階」と「不思議な合計」 ---- */
    {
      id: 'sqs2-piano', unit: 'seq_std', scene: 2, dur: 27000, voiceAt: 0.25,
      speech: 'ピアノの「ド」から一つ高い「ド」まで、白と黒の鍵盤を数えるとちょうど十二個あります。音の高さは空気のふるえる回数で決まり、一つ高い「ド」はちょうど二倍の速さでふるえています。では、そのあいだの十二個を均等なひびきにするには、どう並べればいいでしょう。足し算ではなく、「毎回およそ一・〇六倍をかける」掛け算の数列にするんです。一・〇六を十二回かけると、ぴったり二倍の「高いド」に着地します。',
      enter: function () { sqs2Enter(0); },
      tick: function (p, ms) { sqs2Tick(0, p); }
    },
    {
      id: 'sqs2-guitar', unit: 'seq_std', scene: 2, dur: 23000, voiceAt: 0.25,
      speech: 'ギターのネックを見てみると、この掛け算の数列がそのまま目に見えます。音を一歩低くするたびに、弦の長さを「同じ倍率、およそ一・〇六倍で少しずつ長く」していくため、ボディ側の短いほうから先端へ向かうほど、仕切りの幅がぐんぐん広くなっていくんです。楽器の美しいデザインも、掛け算の数列が支えているんですね。',
      enter: function () { sqs2Enter(1); },
      tick: function (p, ms) { sqs2Tick(1, p); }
    },
    {
      id: 'sqs2-play', unit: 'seq_std', scene: 2, dur: 16000, voiceAt: 0.25,
      interactive: true, interactiveKind: 'sqs_ratio',
      speech: 'スライダーで、毎回かける「倍率」を動かしてみましょう。倍率が一より大きいと棒がぐんぐん伸びていきますが、一より小さくするとどんどん縮んで、全部を足した合計もある数字でピタッと落ち着くのがわかりますよ。',
      enter: function () { sqs2Enter(2); },
      tick: function (p, ms) { sqs2Tick(2, p); }
    },
    /* ---- Scene 3：1歩ずつたどる「貯金・ローン・年金」の未来 ---- */
    {
      id: 'sqs3-save', unit: 'seq_std', scene: 3, dur: 26000, voiceAt: 0.25,
      speech: '今度は、足し算と掛け算が合体した「お金の未来」を見てみましょう。毎年十万円ずつ貯金しながら、預けているお金に利息がつくとします。すると、今年の残高は「去年の残高に利息をかけたものに、新しく十万円を足す」というたった一行のルールで決まります。このように「前の結果から次を決めるルール」をくり返すだけで、十年後、二十年後の通帳の残高がはっきり予測できるんです。',
      enter: function () { sqs3Enter(0); },
      tick: function (p, ms) { sqs3Tick(0, p); }
    },
    {
      id: 'sqs3-play', unit: 'seq_std', scene: 3, dur: 15000, voiceAt: 0.25,
      interactive: true, interactiveKind: 'sqs_rate',
      speech: 'スライダーで年利を動かしてみてください。毎年十万円ずつ、二十年で入れた元本は二百万円のままなのに、利息のパーセントが上がるだけで、二十年後の合計がどれくらい大きく変わるか確かめてみましょう。',
      enter: function () { sqs3Enter(1); },
      tick: function (p, ms) { sqs3Tick(1, p); }
    },
    {
      id: 'sqs3-loan', unit: 'seq_std', scene: 3, dur: 25000, voiceAt: 0.25,
      speech: 'この「利息をかけて、決まった額を足し引きする」ルールは、逆向きにも使えます。たとえば将来、毎年二百四十万円ずつ十年で合計二千四百万円を使いたいとき、利息がつけば最初に用意しておくお金は二千四百万円よりずっと少なく――年利四パーセントならおよそ千九百四十七万円ですみます。住宅ローンの毎月の返済額や、老後の資金計画も、すべてこの数列の計算から生まれているんです。',
      enter: function () { sqs3Enter(2); },
      tick: function (p, ms) { sqs3Tick(2, p); }
    },
    /* ---- Scene 4：公式がない未来をたどる――天気予報と生成AI ---- */
    {
      id: 'sqs4-weather', unit: 'seq_std', scene: 4, dur: 26000, voiceAt: 0.25,
      speech: '世の中には、十年後や一週間後の答えを一発で出せる公式が存在しない問題もたくさんあります。その代表が「天気予報」です。明日の天気をいきなり計算することはできません。そこでスーパーコンピュータは、今の気温・風・湿気のデータから「十分後の天気」だけを計算します。そして、出た十分後の結果を新しい「今」にして、また次の十分後を計算する。この一歩ずつのバトンリレーを何千回もつなぐことで、明日の天気を予報しているんです。',
      enter: function () { sqs4Enter(0); },
      tick: function (p, ms) { sqs4Tick(0, p); }
    },
    {
      id: 'sqs4-drift', unit: 'seq_std', scene: 4, dur: 24000, voiceAt: 0.25,
      speech: 'この仕組みを知っていると、天気予報の不思議なナゾも解けます。「どうして明日の予報はよく当たるのに、一週間後の予報はコロコロ変わるんだろう？」答えはバトンリレーにあります。最初に測った気温にたった〇・一度のズレがあるだけで、そのズレが次の十分後、また次の十分後へと少しずつ広がっていきます。何百歩もリレーを重ねるうちに、最初は小さかった違いが大きな分かれ道になってしまうんです。',
      enter: function () { sqs4Enter(1); },
      tick: function (p, ms) { sqs4Tick(1, p); }
    },
    {
      id: 'sqs4-ai', unit: 'seq_std', scene: 4, dur: 27000, voiceAt: 0.25,
      speech: 'そしていま世界中を驚かせている生成 AI の文章づくりも、実はまったく同じ「次の一歩」の数列です。AI は長い答えを一気に考えているわけではありません。まず質問の言葉から「次に来そうな一語」を一つだけ予測して出します。次に、その一語をくっつけた文章全体を見て、また「その次の一語」を予測します。この一歩ずつのバトンリレーを超高速でくり返すことで、まるで人間が書いたような自然な文章が生まれているんです。',
      enter: function () { sqs4Enter(2); },
      tick: function (p, ms) { sqs4Tick(2, p); }
    },
    /* ---- Scene 5：遠い未来も「次の一歩」の積み重ねで見えてくる ---- */
    {
      id: 'sqs5-wrap', unit: 'seq_std', scene: 5, dur: 23000, voiceAt: 0.25,
      speech: 'ひまわりのうずまきやピアノの美しい音階。二十年後の貯金やローンの設計。そして、公式のない未来をたどる天気予報や生成 AI の文章づくり。どれも遠くのゴールをいきなり当てようとはしません。「すぐ前の結果から、次の一歩をどう決めるか」。たった一つのルールを決め、一歩ずつバトンをつないでいくことで、私たちは複雑な未来を見通す力を手に入れているんです。',
      enter: function () { sqs5Enter(0); },
      tick: function (p, ms) { sqs5Tick(0, p); }
    }
  ];

  /* ================================================================== */
  /* 数学ノート（各シーンの式と読み解き）                                  */
  /* ================================================================== */
  var SQS_MATH_NOTES = {
    1: {
      title: '数列とそのルール',
      eqs: 'フィボナッチ：1, 1, 2, 3, 5, 8, 13, 21（前2つを足す）\n足し算の並び：+2 ずつ → 3, 5, 7, 9, 11\n掛け算の並び：×2 ずつ → 1, 2, 4, 8, 16',
      body: '「すぐ前の結果から次の一歩を決める」ルールで並んだ数の列が数列。同じ数を足す階段と、同じ数をかける倍率が基本の2パターンです。'
    },
    2: {
      title: '掛け算の数列と音階',
      eqs: 'aₙ = a₁ × r^(n−1)\n半音の倍率 r = 2^(1/12) ≈ 1.06\n1.06を12回かけると 2.00倍（1オクターブ）',
      body: '同じ倍率で並ぶのが掛け算の数列。ピアノの鍵盤もギターのフレット間隔（先端へ行くほど約1.06倍ずつ広がる）も、このルールで作られています。倍率が1より大きいと爆発的に伸び、1より小さいと縮んで合計が落ち着きます。'
    },
    3: {
      title: '貯金・ローン・年金の計算',
      eqs: '今年の貯金 ＝ 去年の貯金 ×(1＋利息) ＋ 10万円\n取り崩し：残高ₙ₊₁ ＝ 残高ₙ ×(1＋年利) − 240万円\n元本 約1,947万円 ＋ 利息 約453万円 ＝ 2,400万円',
      body: '「前の結果に利息を足し引きする」だけの式をくり返すと、20年後の貯金も、逆算すれば必要な元本（住宅ローン返済や老後資金）も設計できます。'
    },
    4: {
      title: '次の一歩のくり返しと予測',
      eqs: '次 ＝ f（いま）\n天気：10分後を何千歩もリレーする\nAI：次の1語を1歩ずつ予測する',
      body: '一発の公式がない未来も、「次の10分」「次の1語」をつなぐことでたどれます。ただ、最初の0.1℃のズレのように小さな誤差も、リレーを重ねると大きく広がります。'
    },
    5: {
      title: '数列の見方',
      eqs: '初項と「次の一歩」のルール\n→ 未来の項がすべて決まる',
      body: '渦・音階・お金・天気・AIはすべて「すぐ前の結果から次の一歩をどう決めるか」でつながっています。遠くのゴールをいきなり当てず、一歩ずつバトンをつないでいくのが数列の力です。'
    }
  };

  /* ================================================================== */
  /* ミッション（体験のお題）                                             */
  /* ================================================================== */
  var SQS_MISSION_GOALS = {
    sqs_ratio: {
      goal: 'お題：倍率を1より小さくして、8歩目までの合計が2.5以下に収まるのを確認しよう',
      clearText: 'クリア！倍率を小さくすると、棒は縮んで合計がピタッと落ち着く！',
      check: function () {
        return sqsRatio() < 1 && sqsRatioVals(sqsRatio()).sum <= 2.5;
      }
    },
    sqs_rate: {
      goal: 'お題：年利を動かして、20年後の利息が100万円を超える年利を探そう',
      clearText: 'クリア！利息が100万円を超えて、元本200万円が大きくふくらんだ！',
      check: function () {
        var final = sqsSavePath(sqsRate() / 100)[SQS_YEARS];
        return (final - SQS_YEARS * SQS_DEPOSIT) >= 100;
      }
    }
  };

  /* ================================================================== */
  /* 登録                                                                */
  /* ================================================================== */
  sqsResetAll();

  registerExternalUnit({
    key: 'seq_std',
    order: 6,
    hiddenCard: true,
    title: '数列 — 「すぐ前から次の一歩」で未来をたどる道具',
    short: '数列',
    sub: '— ひまわり・ピアノ・お金・天気・AIをつなぐルール',
    sceneTitles: {
      1: '「すぐ前から次の一歩」を決めるルール――数列',
      2: '掛け算の数列が生む「音階」と「不思議な合計」',
      3: '1歩ずつたどる「貯金・ローン・年金」の未来',
      4: '公式がない未来をたどる――天気予報と生成AI',
      5: '遠い未来も「次の一歩」の積み重ねで見えてくる'
    },
    total: 5,
    endTitle: '遠い未来も「次の一歩」の積み重ねで見えてくる',
    endText: 'ひまわりの渦もピアノの音階も、20年後の貯金やローンの設計も、天気予報と生成AIの予測も。どれも遠くのゴールをいきなり当てようとはしません。「すぐ前の結果から、次の一歩をどう決めるか」——たった一つのルールを決めて一歩ずつバトンをつないでいくことで、私たちは複雑な未来を見通す力を手に入れているんです。',
    canvasLabel: '手描き風のアニメーション。ひまわり・ピアノ鍵盤・天気図・チャット画面の4アイコンと共通リレーリボン、フィボナッチの正方形タイルと螺旋、足し算と掛け算の棒グラフ、ピアノ鍵盤の×1.06バトン、ギターのフレット間隔が先端へ広がる図、倍率スライダーによる8本の棒と合計、積立貯金の積み上げ棒と年利スライダー、取り崩しの逆算グラフ、天気予報の10分バトンと誤差の分かれ道、生成AIが次の1語を予測するチャット、黄金リレーライン上の4枚カードのまとめを5つのシーンで表示します。',
    /* 厳密版（seq）の事例図鑑アイコンをそのまま使う。未登録なら null */
    exGlyph: function (a, b, c, d, e) {
      return UNITS.seq && UNITS.seq.exGlyph ? UNITS.seq.exGlyph(a, b, c, d, e) : null;
    },
    steps: STEPS_SEQ_STD,
    audioMs: STD_AUDIO_MS,
    prompts: SQS_PROMPTS,
    mathNotes: SQS_MATH_NOTES,
    missionGoals: SQS_MISSION_GOALS,
    draw: function () {
      if (S.sqs1A > 0.01) sqs1Draw(S.sqs1A);
      if (S.sqs2A > 0.01) sqs2Draw(S.sqs2A);
      if (S.sqs3A > 0.01) sqs3Draw(S.sqs3A);
      if (S.sqs4A > 0.01) sqs4Draw(S.sqs4A);
      if (S.sqs5A > 0.01) sqs5Draw(S.sqs5A);
    },
    resetState: function () { sqsResetAll(); },
    resetStep: function (st) { sqsResetStep(st); },
    alphas: [
      ['sqs1A', 'sqs1AT'], ['sqs2A', 'sqs2AT'], ['sqs3A', 'sqs3AT'],
      ['sqs4A', 'sqs4AT'], ['sqs5A', 'sqs5AT']
    ]
  });
}());
