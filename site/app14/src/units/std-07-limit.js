/* ================================================================== */
/* 単元07（標準版）「極限 — 果てしなく続けた先の「行き先」を見極める」   */
/*   src/units/std-07-limit.js                                         */
/*   確定台本 docs/app14-scripts/07-極限.md（全5シーン・11ステップ）に   */
/*   一字一句合わせてゼロベースで書き直した標準版。                      */
/*   key: limit_std / 状態 S.lms* / 体験 lms_keep・lms_sides             */
/*   厳密版 limit.js とはキー・状態・プロンプトを完全に分離している。     */
/* ================================================================== */
(function () {
  'use strict';

  var LMS_TAU = Math.PI * 2;

  /* ------------------------------------------------------------------ */
  /* 音声の実測長（build 時に generate-tts.py が自動で書き戻す）           */
  /*   1 行 1 キー形式を崩さないこと（正規表現で丸ごと置換される）          */
  /* ------------------------------------------------------------------ */
  var STD_AUDIO_MS = {
    /*__AUTO_AUDIO_MS__*/
    'lms1-hook': 29310,
    'lms1-contrast': 29350,
    'lms1-0999': 31460,
    'lms2-med': 39190,
    'lms2-play': 7930,
    'lms2-safe': 18660,
    'lms3-arch': 25820,
    'lms3-play': 10530,
    'lms3-real': 23020,
    'lms4-calc': 27160,
    'lms5-wrap': 21350,
  };

  /* 各ステップの設計尺（ms）。tick はこの尺で進み具合を決める */
  var T1_DUR = [22000, 22000, 24000];
  var T2_DUR = [28000, 8200, 18000];
  var T3_DUR = [22000, 10800, 18000];
  var T4_DUR = [24000];
  var T5_DUR = [22000];

  /* ------------------------------------------------------------------ */
  /* 文字・線の小道具（1280 で 軸11.9 / 数値14.3 / 見出し16.4 を下限に）   */
  /* ------------------------------------------------------------------ */
  function lmsAs() { return fsAxis(); }
  function lmsNote() { return fsNote(); }
  function lmsVal() { return fsValue(); }
  function lmsTitle() { return fsTitle(); }
  function lmsBig() { return Math.max(16, 15 * fx()); }
  function lmsLW() { return Math.max(1.3, 1.45 * fx()); }
  function lmsCue(p, a, b) { return clamp((p - a) / ((b - a) || 1), 0, 1); }
  function lmsFmt(v, n) { return v.toFixed(n == null ? 1 : n); }

  /* 半透明の塗り（枠付き） */
  function lmsFillRect(x, y, w, h, color, alpha, seed) {
    if (alpha <= 0.01 || w <= 0 || h <= 0) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
    inkPts([[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]], {
      color: C.ink, width: 1, jitter: 0.2, seed: seed || 5, alpha: alpha * 0.35
    });
  }

  /* 角丸の枠だけを描く */
  function lmsPanel(x, y, w, h, alpha, seed) {
    if (alpha <= 0.01 || w <= 0 || h <= 0) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = 'rgba(34,34,34,0.24)';
    ctx.lineWidth = Math.max(1, 1.1 * fx());
    roundRectPath(x, y, w, h, Math.min(12, w * 0.05));
    ctx.stroke();
    ctx.restore();
    inkPts([[x + 2, y + h - 1], [x + w - 2, y + h - 1]], {
      color: C.ink, width: 1, jitter: 0.6, seed: seed || 9, alpha: alpha * 0.10
    });
  }

  /* 点 */
  function lmsDot(x, y, r, color, a) {
    if (a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, Math.max(1.2, r), 0, LMS_TAU);
    ctx.fill();
    ctx.restore();
  }

  /* 円弧（画面座標） */
  function lmsArc(cx, cy, r, a0, a1, color, alpha, width) {
    if (alpha <= 0.01 || r <= 0.5) return;
    var pts = [], N = Math.max(12, Math.round(Math.abs(a1 - a0) / 0.10)), i, t;
    for (i = 0; i <= N; i++) {
      t = a0 + (a1 - a0) * i / N;
      pts.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]);
    }
    inkPts(pts, {
      color: color || C.verm, width: width == null ? lmsLW() : width,
      jitter: 0.22, seed: 71, alpha: alpha
    });
  }

  /* 見出し（狭幅では区切りのよい位置で 2 行に分ける） */
  function lmsHeading(txt, alpha, yTop) {
    var str = String(txt);
    var s = lmsTitle();
    var y = yTop == null ? H * 0.05 : yTop;
    if (alpha <= 0.01) return y;
    var lines = [str], i;
    if (W < 620 && str.length > 14) {
      var seps = ['｜', '＝', '、'];
      var cut = -1;
      for (i = 0; i < seps.length && cut < 0; i++) {
        var ix = str.indexOf(seps[i]);
        if (ix >= 3 && ix <= str.length - 4) cut = ix + seps[i].length;
      }
      if (cut < 0) cut = Math.ceil(str.length / 2);
      lines = [str.slice(0, cut).trim(), str.slice(cut).trim()];
    }
    for (i = 0; i < lines.length; i++) {
      text(lines[i], W / 2, y + s * 0.7 + i * s * 1.45, {
        size: s, weight: 700, alpha: alpha, maxWidth: W * 0.94
      });
    }
    return y + s * 1.45 * lines.length;
  }

  /* 下部キャプション（1〜2 行） */
  function lmsCaption(lines, alpha, color) {
    if (alpha <= 0.01) return;
    var s = lmsNote();
    var y = H * (W < 620 ? 0.925 : 0.905) - (lines.length - 1) * s * 1.45;
    for (var i = 0; i < lines.length; i++) {
      text(lines[i], W / 2, y + i * s * 1.45, {
        size: s, alpha: alpha, color: color || C.ink, maxWidth: W * 0.94
      });
    }
  }

  /* 角丸チップ */
  function lmsChip(x, y, w, h, txt, color, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = 'rgba(34,34,34,0.28)';
    ctx.lineWidth = Math.max(1, 1.1 * fx());
    roundRectPath(x, y, w, h, Math.min(10, h * 0.30));
    ctx.stroke();
    ctx.restore();
    text(txt, x + w * 0.5, y + h * 0.5, {
      size: Math.max(11, Math.min(lmsNote(), h * 0.42)), weight: 600,
      color: color || C.ink, alpha: alpha, maxWidth: w * 0.90
    });
  }

  /* 正多角形の頂点（閉じた配列） */
  function lmsPolyPts(cx, cy, R, n, rot) {
    var pts = [], i, t;
    for (i = 0; i < n; i++) {
      t = rot + i * LMS_TAU / n;
      pts.push([cx + Math.cos(t) * R, cy + Math.sin(t) * R]);
    }
    pts.push(pts[0]);
    return pts;
  }

  /* 円の折れ線 */
  function lmsCirclePts(cx, cy, R, N) {
    var pts = [], i, t;
    N = N || 96;
    for (i = 0; i <= N; i++) {
      t = i / N * LMS_TAU;
      pts.push([cx + Math.cos(t) * R, cy + Math.sin(t) * R]);
    }
    return pts;
  }

  /* ================================================================== */
  /* 状態                                                                */
  /* ================================================================== */
  function lmsSetStep(n, step) { S['lms' + n + 'Step'] = step; S['lms' + n + 'P'] = 0; }
  function lmsResetAll() {
    var i;
    for (i = 1; i <= 5; i++) {
      S['lms' + i + 'A'] = 0; S['lms' + i + 'AT'] = 0;
      lmsSetStep(i, 0);
    }
    S.lmsKeep = 0.5;    /* 体に残る割合（20〜80%） */
    S.lmsSides = 6;     /* 内接正多角形の辺の数（3〜64） */
    lmsKillStrict();
  }

  /* 厳密版（limit.js）のシーン別アルファを落とす（切替時の残像防止） */
  function lmsKillStrict() {
    var i;
    for (i = 1; i <= 6; i++) { S['lm' + i + 'AT'] = 0; S['lm' + i + 'A'] = 0; }
  }

  function lmsEnter(n) {
    var i;
    for (i = 1; i <= 5; i++) S['lms' + i + 'AT'] = (n === i) ? 1 : 0;
  }

  function lmsSceneEnter(n, step) {
    lmsEnter(n);
    lmsSetStep(n, step);
  }

  function lmsSceneTick(n, step, p, ms, dur) {
    var v;
    S['lms' + n + 'Step'] = step;
    if (p != null && isFinite(p)) v = clamp(p, 0, 1);
    else v = clamp((ms || 0) / (dur || 9000), 0, 1);
    S['lms' + n + 'P'] = v;
  }

  function lmsResetStep(st) {
    var n = st ? (st.scene | 0) : 0, i;
    for (i = 1; i <= 5; i++) S['lms' + i + 'AT'] = (n === i) ? 1 : 0;
    for (i = 1; i <= 5; i++) lmsSetStep(i, 0);
    lmsKillStrict();
  }

  function lmsProg(n) {
    var v = S['lms' + n + 'P'];
    return (v == null || !isFinite(v)) ? 0 : clamp(v, 0, 1);
  }
  function lmsStepOf(n) { return S['lms' + n + 'Step'] | 0; }

  /* ================================================================== */
  /* Scene 1：永遠に足しても「1」を超えない不思議                          */
  /* ================================================================== */
  function lms1HookDraw(a, p) {
    var as = lmsAs(), ns = lmsVal(), big = lmsBig(), narrow = W < 560;
    var hb = lmsHeading('永遠に足しても、「1」を超えない', a * 0.95, H * 0.05);
    var S0 = Math.min(W * (narrow ? 0.58 : 0.42), H * (narrow ? 0.33 : 0.37));
    var x0 = W * 0.5 - S0 * 0.5;
    var y0 = Math.max(hb + H * 0.035, H * (narrow ? 0.25 : 0.21));
    var i, rx, ry, rw, rh, pieces;

    /* 枠（紙一枚＝1）：実音声で紙が紹介される p≈0.31 に合わせて提示する */
    inkPts([[x0, y0], [x0 + S0, y0], [x0 + S0, y0 + S0], [x0, y0 + S0], [x0, y0]], {
      color: C.ink, width: Math.max(2.0, 2.4 * fx()), jitter: 0.3, seed: 701,
      alpha: a * 0.9 * lmsCue(p, 0.28, 0.42)
    });

    /* 残りを半分ずつ塗り進める（各段で領域を半分に切る）：「まず半分を塗る」p≈0.47 から開始 */
    pieces = Math.min(8, Math.floor(lmsCue(p, 0.45, 0.84) * 9));
    rx = x0; ry = y0; rw = S0; rh = S0;
    for (i = 0; i < 8; i++) {
      if (i >= pieces) break;
      if (i % 2 === 0) {
        var w1 = rw * 0.5;
        lmsFillRect(rx, ry, w1, rh, 'rgba(217,78,65,0.20)', a, 710 + i);
        rx += w1; rw -= w1;
      } else {
        var h1 = rh * 0.5;
        lmsFillRect(rx, ry, rw, h1, 'rgba(217,78,65,0.20)', a, 720 + i);
        ry += h1; rh -= h1;
      }
    }

    /* まだ塗っていない残り（枠の提示に合わせて出す） */
    if (pieces < 8 && rw > 1 && rh > 1) {
      inkPts([[rx, ry], [rx + rw, ry], [rx + rw, ry + rh], [rx, ry + rh], [rx, ry]], {
        color: C.verm, width: 1.1, jitter: 0.2, seed: 733,
        alpha: a * 0.55 * lmsCue(p, 0.28, 0.42), dash: [4, 4]
      });
    }

    text('紙一枚 ＝ 1', W * 0.5, y0 - as * 1.7, {
      size: as, color: C.light, alpha: a * 0.95 * lmsCue(p, 0.28, 0.42), maxWidth: W * 0.8
    });

    /* 足し算の式と累計（塗り始めに合わせて出す） */
    var sumV = 1 - Math.pow(0.5, pieces);
    var ty = y0 + S0 + H * (narrow ? 0.075 : 0.065);
    text('1/2 + 1/4 + 1/8 + 1/16 + …', W * 0.5, ty, {
      size: ns, weight: 700, color: C.ink,
      alpha: a * 0.95 * lmsCue(p, 0.45, 0.60), maxWidth: W * 0.92
    });
    text('塗った面積 ' + lmsFmt(sumV, 3) + ' …  まだ 1 に届かない', W * 0.5, ty + ns * 1.85, {
      size: as, color: C.light, alpha: a * lmsCue(p, 0.45, 0.60), maxWidth: W * 0.92
    });
    /* 結論は実音声の S7 付近（p≈0.66）から出す */
    text('絶対に 1 を超えない！', W * 0.5, ty + ns * 3.75, {
      size: big, weight: 700, color: C.verm, alpha: a * lmsCue(p, 0.65, 0.82), maxWidth: W * 0.94
    });

    lmsCaption(['永遠に足し続けても、枠から 1 ミリもはみ出さない'],
      a * 0.9 * lmsCue(p, 0.65, 0.82));
  }

  /* 収束／発散の 2 パネル */
  function lms1ContrastDraw(a, p) {
    var narrow = W < 620;
    var hb = lmsHeading('落ち着くか、あふれ出すか', a * 0.95, H * 0.05);
    var top = Math.max(hb + H * 0.04, H * 0.17);
    var pw = narrow ? W * 0.84 : W * 0.39;
    var ph = narrow ? H * 0.27 : H * 0.45;
    var x1 = narrow ? (W - pw) * 0.5 : W * 0.07;
    var x2 = narrow ? (W - pw) * 0.5 : W * 0.54;
    var y1 = top;
    var y2 = narrow ? top + ph + H * 0.055 : top;

    /* tt はパネル個別の進行量（実音声の説明順に合わせて後から切替える） */
    function panel(bx, by, bw, bh, title, kind, aa, tt) {
      if (aa <= 0.01) return;
      var as = lmsAs(), ns = lmsVal();
      lmsPanel(bx, by, bw, bh, aa, kind === 0 ? 741 : 751);
      text(title, bx + bw * 0.5, by + bh * 0.11, {
        size: Math.max(12, Math.min(ns, bw * 0.072)), weight: 700, alpha: aa, maxWidth: bw * 0.92
      });
      var ix0 = bx + bw * 0.13, ix1 = bx + bw * 0.93;
      var iyB = by + bh * 0.87, iyT = by + bh * 0.28;
      var yMax = kind === 0 ? 1.25 : 4.3;
      var X = function (i) { return ix0 + (ix1 - ix0) * (i - 0.5) / 8; };
      var Y = function (v) { return iyB - (iyB - iyT) * clamp(v / yMax, 0, 1); };

      inkPts([[ix0, iyB], [ix1, iyB]], { color: C.ink, width: 1, jitter: 0.14, seed: 742, alpha: aa * 0.5 });
      inkPts([[ix0, iyB], [ix0, iyT]], { color: C.ink, width: 1, jitter: 0.14, seed: 743, alpha: aa * 0.5 });

      /* 進行前は棒を描かず、軸とタイトルだけ見せる */
      var upto = (tt <= 0.001) ? 0 : Math.min(8, Math.max(1, Math.floor(tt * 8) + 1));
      var i, v, barW = (ix1 - ix0) / 9 * 0.62;

      if (kind === 0) {
        inkPts([[ix0, Y(1)], [ix1, Y(1)]], {
          color: C.verm, width: 1.2, jitter: 0.1, seed: 744, alpha: aa * 0.75, dash: [5, 4]
        });
        text('1（天井）', ix1, Y(1) - as * 1.0, {
          size: as, align: 'right', color: C.verm, alpha: aa * 0.95, maxWidth: bw * 0.55
        });
      } else {
        text('天井なし', ix0 + bw * 0.04, iyT + as * 0.4, {
          size: as, align: 'left', color: C.verm, alpha: aa * 0.95, maxWidth: bw * 0.5
        });
      }

      var pts = [];
      for (i = 1; i <= upto; i++) {
        v = kind === 0 ? (1 - Math.pow(0.5, i)) : i * 0.5;
        var cx = X(i), cy = Y(v);
        lmsFillRect(cx - barW * 0.5, cy, barW, iyB - cy,
          kind === 0 ? 'rgba(43,91,132,0.16)' : 'rgba(217,78,65,0.16)', aa, 760 + i);
        pts.push([cx, cy]);
      }
      if (pts.length >= 2) {
        inkPts(pts, {
          color: kind === 0 ? C.indigo : C.verm,
          width: Math.max(1.7, 2.1 * fx()), jitter: 0.2, seed: kind ? 772 : 771, alpha: aa
        });
      }
      var last = pts[pts.length - 1];
      if (last) lmsDot(last[0], last[1], Math.max(2.4, 3.0 * fx()), kind === 0 ? C.indigo : C.verm, aa);
      /* 天井なし：8 本目の先へ突き抜ける赤い破線矢印 */
      if (kind === 1 && pts.length >= 8) {
        var ax1 = Math.min(bx + bw * 0.97, last[0] + bw * 0.055);
        var ay1 = Math.max(by + bh * 0.19, last[1] - (iyB - iyT) * 0.16);
        inkPts([[last[0], last[1]], [ax1, ay1]], {
          color: C.verm, width: Math.max(1.6, 2.0 * fx()), jitter: 0.15, seed: 773, alpha: aa, dash: [6, 4]
        });
        inkPts([[ax1 - bw * 0.045, ay1 + as * 0.9], [ax1, ay1], [ax1 - as * 0.9, ay1 + as * 0.55]], {
          color: C.verm, width: Math.max(1.4, 1.8 * fx()), jitter: 0.1, seed: 774, alpha: aa
        });
        text('↑ 無限へ', ax1 - bw * 0.01, ay1 - as * 1.05, {
          size: as, align: 'right', weight: 700, color: C.verm, alpha: aa, maxWidth: bw * 0.4
        });
      }

      if (kind === 0) {
        text('0.5, 0.75, 0.875, …', bx + bw * 0.5, by + bh * 0.955, {
          size: as, color: C.light, alpha: aa, maxWidth: bw * 0.9
        });
      } else {
        text('0.5, 1.0, 1.5, 2.0, …', bx + bw * 0.5, by + bh * 0.955, {
          size: as, color: C.light, alpha: aa, maxWidth: bw * 0.9
        });
      }
    }

    /* 実音声は「同じ数を足し続ければあふれ出す」→「半分ずつ足せば落ち着く」の順。
       左パネル（発散）を先に、右パネル（収束）を後から進行させる */
    panel(x1, y1, pw, ph, '同じ数を足し続ける（発散）', 1, a, lmsCue(p, 0.05, 0.42));
    panel(x2, y2, pw, ph, '半分ずつ足す（収束）', 0, a, lmsCue(p, 0.38, 0.84));

    /* 結論キャプションは収束側の説明後半で出す */
    lmsCaption(['同じ「永遠に足す」でも、行き先は落ち着くか、あふれ出すか'],
      a * 0.9 * lmsCue(p, 0.65, 0.82));
  }

  /* 0.999… が 1 になる（虫眼鏡で拡大） */
  function lms1DecimalDraw(a, p) {
    var as = lmsAs(), ns = lmsVal(), big = lmsBig(), narrow = W < 620;
    var hb = lmsHeading('0.999… は、本当に 1 なの？', a * 0.95, H * 0.05);
    /* 9 の個数 k：隙間 0.1 / 0.01 / 0.001 の言及（p≈0.40 / 0.48 / 0.55）に合わせ、
       言及中はその桁を維持し、次の言及で1桁ずつ増やす。ぴったり1は p≈0.78 で k=6 */
    var k = 1 + (p >= 0.48 ? 1 : 0) + (p >= 0.55 ? 1 : 0) + (p >= 0.66 ? 1 : 0) +
      (p >= 0.72 ? 1 : 0) + (p >= 0.78 ? 1 : 0);   /* 9 の個数 1〜6 */
    var done = k >= 6;
    var gap = done ? 0 : Math.pow(10, -k);
    var cur = done ? 1 : 1 - gap;
    var lineY = Math.max(hb + H * 0.055, H * (narrow ? 0.29 : 0.31));
    var x0 = W * (narrow ? 0.12 : 0.14), x1 = W * (narrow ? 0.88 : 0.86);
    var X = function (v) { return x0 + (x1 - x0) * clamp((v - 0.8) / 0.2, 0, 1); };
    var ticks = [0.8, 0.9, 1.0], i, tx, nines = '';

    for (i = 0; i < Math.min(k, 5); i++) nines += '9';

    /* 数直線 */
    inkPts([[x0, lineY], [x1, lineY]], { color: C.ink, width: 1, jitter: 0.14, seed: 861, alpha: a * 0.6 });
    for (i = 0; i < ticks.length; i++) {
      tx = X(ticks[i]);
      inkPts([[tx, lineY - as * 0.35], [tx, lineY + as * 0.35]], {
        color: C.ink, width: 1, jitter: 0.1, seed: 862 + i, alpha: a * 0.6
      });
      text(ticks[i].toFixed(1), tx, lineY + as * 1.5, {
        size: as, color: C.light, alpha: a * 0.95, maxWidth: W * 0.12
      });
    }

    /* 近づいてくる点 */
    lmsDot(X(cur), lineY, Math.max(3.0, 4.0 * fx()), C.verm, a);
    text('0.' + nines + (done ? '…' : ''), W * 0.5, lineY - H * (narrow ? 0.045 : 0.035), {
      size: ns, weight: 700, color: C.verm, alpha: a, maxWidth: W * 0.6
    });

    /* すき間の表示 */
    var gapTxt = done ? '0' : gap.toFixed(k);
    text('1 とのすき間  ' + gapTxt + (done ? '' : '（1/' + Math.pow(10, k) + '）'),
      W * 0.5, lineY + H * (narrow ? 0.075 : 0.065), {
        size: as, color: C.ink, alpha: a * 0.95, maxWidth: W * 0.94
      });

    /* 虫眼鏡の拡大ボックス */
    var bx = W * (narrow ? 0.10 : 0.17), bw = W * (narrow ? 0.80 : 0.66);
    var by = lineY + H * (narrow ? 0.115 : 0.105);
    var bh = H * (narrow ? 0.17 : 0.19);
    lmsPanel(bx, by, bw, bh, a * 0.95, 871);
    var t1 = bx + bw * (done ? 0.66 : 0.40), t2 = bx + bw * 0.76;
    var my = by + bh * 0.50;
    inkPts([[t1, my - bh * 0.26], [t1, my + bh * 0.26]], {
      color: C.indigo, width: Math.max(1.6, 2.0 * fx()), jitter: 0.18, seed: 872, alpha: a
    });
    inkPts([[t2, my - bh * 0.26], [t2, my + bh * 0.26]], {
      color: C.ink, width: Math.max(1.6, 2.0 * fx()), jitter: 0.18, seed: 873, alpha: a
    });
    if (!done && t2 - t1 > 6) {
      inkPts([[t1 + 4, my], [t2 - 4, my]], {
        color: C.verm, width: 1.1, jitter: 0.2, seed: 874, alpha: a * 0.8, dash: [4, 3]
      });
      text(gapTxt, (t1 + t2) * 0.5, my - bh * 0.34, {
        size: as, color: C.verm, alpha: a * 0.95, maxWidth: bw * 0.4
      });
    } else {
      text('すき間 0', (t1 + t2) * 0.5 + (done ? bw * 0.0 : 0), my - bh * 0.34, {
        size: as, color: C.verm, alpha: a * 0.95, maxWidth: bw * 0.4
      });
    }
    if (done) {
      text('0.999… と 1 が重なる', (t1 + t2) * 0.5, by + bh * 0.88, {
        size: as, color: C.verm, alpha: a, maxWidth: bw * 0.9
      });
    } else {
      text('1 に近づく数', t1, by + bh * 0.88, { size: as, color: C.indigo, alpha: a, maxWidth: bw * 0.5 });
      text('1', t2, by + bh * 0.88, { size: as, color: C.ink, alpha: a, maxWidth: bw * 0.2 });
    }

    /* 結末 */
    var fy = by + bh + H * (narrow ? 0.055 : 0.05);
    if (done) {
      text('0.999… ＝ 1', W * 0.5, fy, {
        size: big, weight: 700, color: C.verm,
        alpha: a * lmsCue(p, 0.76, 0.90), maxWidth: W * 0.94
      });
      lmsCaption(['果てしなく続けた行き先には、すき間が 1 ミリも残らない'],
        a * 0.9 * lmsCue(p, 0.76, 0.90));
    } else {
      text('9 が増えるほど、すき間はどんどん縮む', W * 0.5, fy, {
        size: as, weight: 600, color: C.ink, alpha: a * 0.95, maxWidth: W * 0.94
      });
      /* 中間キャプションは隙間の言及が始まる頃に出す */
      lmsCaption(['1/10 → 1/100 → 1/1000 …  すき間はゼロへ'],
        a * 0.9 * lmsCue(p, 0.38, 0.55));
    }
  }

  function lms1Draw(a) {
    if (a <= 0.01) return;
    var step = lmsStepOf(1), p = lmsProg(1);
    if (step === 0) lms1HookDraw(a, p);
    else if (step === 1) lms1ContrastDraw(a, p);
    else lms1DecimalDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 2：毎日飲むお薬は、体の中でどこまで溜まる？                     */
  /* ================================================================== */
  /* n 日目に飲んだ直後の体内量（毎日 100mg・残存率 r） */
  function lms2Amt(n, r) {
    var s = 0, k;
    for (k = 0; k < n; k++) s = s * r + 100;
    return s;
  }
  function lms2Limit(r) { return 100 / (1 - r); }

  /* 残存率から見たゾーン */
  function lms2Zone(lim) {
    if (lim >= 350) return { name: '危険ゾーン', color: C.verm };
    if (lim > 300) return { name: 'やや高め', color: C.verm };
    if (lim >= 150) return { name: '安全ゾーン', color: C.indigo };
    return { name: '効き目不足', color: C.light };
  }

  function lms2StairDraw(a, p, r, mode) {
    var as = lmsAs(), ns = lmsVal(), big = lmsBig(), narrow = W < 620;
    var play = mode === 'play';
    var hb = lmsHeading(play ? '残存率を変えると、上限はこう変わる' : '200mg で、飲む量と抜ける量が釣り合う',
      a * 0.95, H * 0.05);
    var lim = lms2Limit(r);
    var yMax = play ? 550 : Math.max(260, Math.min(600, lim * 1.15));
    var bx0 = narrow ? W * 0.17 : W * 0.12;
    var bx1 = narrow ? W * 0.92 : W * 0.58;
    var byT = Math.max(hb + H * 0.05, H * 0.235);
    var byB = narrow ? H * 0.70 : H * 0.79;
    var XN = 12;
    var X = function (n) { return bx0 + (bx1 - bx0) * n / XN; };
    var Y = function (v) { return byB - (byB - byT) * clamp(v / yMax, 0, 1); };
    var i, v, n, amt, px, py, prevX, prevY;

    /* 背景ゾーン（体験時のみ） */
    if (play) {
      var sTop = Y(Math.min(yMax, 300)), sBot = Y(150);
      if (sBot > sTop) lmsFillRect(bx0, sTop, bx1 - bx0, sBot - sTop, 'rgba(43,91,132,0.10)', a, 901);
      if (yMax > 350) {
        lmsFillRect(bx0, Y(yMax), bx1 - bx0, Y(350) - Y(yMax), 'rgba(217,78,65,0.12)', a, 902);
        text('危険 ' + (narrow ? '350mg〜' : '350mg 以上'), bx1 - W * 0.012, Y(350) - as * 1.3, {
          size: as, align: 'right', color: C.verm, alpha: a * 0.95, maxWidth: W * 0.4
        });
      }
      text(narrow ? '安全 150〜300mg' : '安全で効くゾーン 150〜300mg', bx0 + W * 0.012, (Y(300) + Y(150)) * 0.5, {
        size: as, align: 'left', color: C.indigo, alpha: a * 0.95, maxWidth: W * 0.5
      });
    }

    /* 軸 */
    inkPts([[bx0, byB], [bx1, byB]], { color: C.ink, width: 1, jitter: 0.14, seed: 761, alpha: a * 0.55 });
    inkPts([[bx0, byB], [bx0, byT]], { color: C.ink, width: 1, jitter: 0.14, seed: 762, alpha: a * 0.55 });

    /* y 目盛り */
    for (i = 0; i * 100 <= yMax; i++) {
      v = i * 100;
      inkPts([[bx0, Y(v)], [bx0 - as * 0.4, Y(v)]], {
        color: C.ink, width: 1, jitter: 0.1, seed: 763 + i, alpha: a * 0.6
      });
      text(String(v), bx0 - as * 0.7, Y(v), {
        size: as, align: 'right', color: C.light, alpha: a, maxWidth: W * 0.12
      });
    }
    text('mg', bx0, byT - as * 1.1, { size: as, align: 'left', color: C.light, alpha: a * 0.9, maxWidth: W * 0.2 });

    /* 上限の破線 */
    inkPts([[bx0, Y(lim)], [bx1, Y(lim)]], {
      color: C.verm, width: Math.max(1.3, 1.6 * fx()), jitter: 0.12, seed: 770, alpha: a * 0.85, dash: [6, 5]
    });
    text('上限 ' + Math.round(lim) + ' mg', bx1, Y(lim) - as * 1.15, {
      size: ns, weight: 700, align: 'right', color: C.verm, alpha: a, maxWidth: W * 0.5
    });

    /* のこぎり波：毎朝 +100mg 飲んで垂直に上がり、1日かけて残存率 r 倍まで減衰する。
       実音声の言及（一日目100 p≈0.37、二日目150 p≈0.41、三日目175 p≈0.50）に合わせ、
       1日目を p≈0.36〜0.41、2日目を 0.41〜0.49、3日目を 0.49〜0.56、
       4〜12日目を 0.56〜0.88 と区分的に進める（設定説明の間は軸だけ） */
    var dayProg;
    if (play) dayProg = XN;
    else if (p < 0.36) dayProg = 0;
    else if (p < 0.41) dayProg = lmsCue(p, 0.36, 0.41);
    else if (p < 0.49) dayProg = 1 + lmsCue(p, 0.41, 0.49);
    else if (p < 0.56) dayProg = 2 + lmsCue(p, 0.49, 0.56);
    else dayProg = 3 + lmsCue(p, 0.56, 0.88) * 9;
    var uptoFull = Math.min(XN, Math.floor(dayProg));
    var dayFrac = play ? 1 : (dayProg - uptoFull);
    var drawDays = play ? XN : Math.min(XN, uptoFull + (dayFrac > 0.001 ? 1 : 0));
    var wavePts = [[X(0), Y(0)]], peakPts = [];
    var dDay, dAmt, dValley, dMx, dVx, dK, dU, uEnd;
    for (dDay = 1; dDay <= drawDays; dDay++) {
      dAmt = lms2Amt(dDay, r);              /* 飲んだ直後の量（山） */
      dValley = dAmt - 100;                 /* 飲む直前の残量（谷）= 前日の山 × r */
      dMx = X(dDay - 1); dVx = X(dDay);
      wavePts.push([dMx, Y(dValley)]);      /* 谷から垂直に立ち上がる */
      wavePts.push([dMx, Y(dAmt)]);
      peakPts.push([dMx, Y(dAmt)]);
      uEnd = (!play && dDay > uptoFull) ? dayFrac : 1;
      for (dK = 0; dK <= 6; dK++) {
        dU = uEnd * dK / 6;
        wavePts.push([dMx + (dVx - dMx) * dU, Y(dAmt * Math.pow(r, dU))]);
      }
    }
    if (wavePts.length >= 2) {
      inkPts(wavePts, {
        color: C.indigo, width: Math.max(1.7, 2.1 * fx()), jitter: 0.14, seed: 771, alpha: a * 0.9
      });
    }
    var pkI;
    for (pkI = 0; pkI < peakPts.length; pkI++) {
      lmsDot(peakPts[pkI][0], peakPts[pkI][1], Math.max(2.0, 2.6 * fx()), C.indigo, a);
    }

    /* 最初 3 日の山・谷の数値（半分抜けて、また 100 飲む） */
    if (!play) {
      var labDay, labAmt, labEndValley;
      var fmtVal = function (v) { return (v % 1 === 0) ? String(Math.round(v)) : v.toFixed(1); };
      for (labDay = 1; labDay <= 3 && labDay <= drawDays; labDay++) {
        labAmt = lms2Amt(labDay, r);
        labEndValley = labAmt * r;   /* その日の終わりに減った谷（山 × 残存率） */
        text(fmtVal(labAmt), X(labDay - 1) + as * 0.45, Y(labAmt) - as * 0.9, {
          size: as, align: 'left', weight: 700, color: C.indigo, alpha: a, maxWidth: W * 0.14
        });
        if (labDay <= uptoFull) {
          text(fmtVal(labEndValley), X(labDay), Y(labEndValley) + as * 1.35, {
            size: as, align: 'center', color: C.light, alpha: a, maxWidth: W * 0.14
          });
        }
      }
    }
    text('日数', bx1, byB + as * 1.5, { size: as, align: 'right', color: C.light, alpha: a, maxWidth: W * 0.2 });

    if (play) {
      /* 残存率・上限・ゾーン */
      var pct = Math.round(S.lmsKeep * 100), zn = lms2Zone(lim);
      if (narrow) {
        text('残存率 ' + pct + '%', bx0, byB + as * 1.5, {
          size: as, align: 'left', color: C.ink, alpha: a, maxWidth: W * 0.4
        });
        text('上限 ' + Math.round(lim) + ' mg', W * 0.5, byB + as * 3.6, {
          size: big, weight: 700, color: zn.color, alpha: a, maxWidth: W * 0.94
        });
        lmsChip(W * 0.5 - W * 0.16, byB + as * 5.6, W * 0.32, as * 2.4, zn.name, zn.color, a);
      } else {
        var rx0 = W * 0.64, rx1 = W * 0.93;
        lmsPanel(rx0, byT, rx1 - rx0, H * 0.30, a * 0.9, 905);
        text('残存率 ' + pct + '%', (rx0 + rx1) * 0.5, byT + H * 0.05, {
          size: ns, weight: 700, color: C.ink, alpha: a, maxWidth: rx1 - rx0
        });
        text('上限', (rx0 + rx1) * 0.5, byT + H * 0.11, {
          size: as, color: C.light, alpha: a, maxWidth: rx1 - rx0
        });
        text(Math.round(lim) + ' mg', (rx0 + rx1) * 0.5, byT + H * 0.18, {
          size: big, weight: 700, color: zn.color, alpha: a, maxWidth: rx1 - rx0
        });
        text(zn.name, (rx0 + rx1) * 0.5, byT + H * 0.25, {
          size: as, weight: 700, color: zn.color, alpha: a, maxWidth: rx1 - rx0
        });
      }
    } else {
      /* 釣り合いの図（飲む量 ⇔ 抜ける量） */
      var upy = byT + H * 0.10;
      if (narrow) {
        text('＋100mg 飲む ⇔ −' + Math.round(lim * (1 - r)) + 'mg 抜ける', W * 0.5, byB + as * 2.2, {
          size: as, color: C.ink, alpha: a, maxWidth: W * 0.94
        });
        text('釣り合うと、それ以上増えない', W * 0.5, byB + as * 4.0, {
          size: as, color: C.verm, alpha: a * 0.95, maxWidth: W * 0.94
        });
      } else {
        var gx0 = W * 0.64, gx1 = W * 0.93;
        lmsPanel(gx0, byT, gx1 - gx0, H * 0.30, a * 0.9, 906);
        text('毎日飲む', (gx0 + gx1) * 0.5, byT + H * 0.06, {
          size: as, color: C.light, alpha: a, maxWidth: gx1 - gx0
        });
        text('＋100 mg', (gx0 + gx1) * 0.5, byT + H * 0.12, {
          size: ns, weight: 700, color: C.verm, alpha: a, maxWidth: gx1 - gx0
        });
        text('⇔', (gx0 + gx1) * 0.5, byT + H * 0.18, {
          size: big, color: C.ink, alpha: a, maxWidth: gx1 - gx0
        });
        text('1日で抜ける −' + Math.round(lim * (1 - r)) + ' mg', (gx0 + gx1) * 0.5, byT + H * 0.24, {
          size: as, weight: 700, color: C.indigo, alpha: a, maxWidth: gx1 - gx0
        });
      }
    }

    /* 結論キャプションは収束語りの後半で出す */
    if (!play) lmsCaption(['飲む量と抜ける量が釣り合うと、量は 200mg でピタッと止まる'],
      a * 0.9 * lmsCue(p, 0.72, 0.88));
  }

  /* 安全な処方設計（帯グラフ） */
  function lms2SafeDraw(a, p) {
    var as = lmsAs(), ns = lmsVal(), big = lmsBig(), narrow = W < 620;
    var hb = lmsHeading('効き目と安全のあいだに収める', a * 0.95, H * 0.05);
    var vMax = 500;
    var gx = narrow ? W * 0.24 : W * 0.24;
    var yT = Math.max(hb + H * 0.045, H * 0.22);
    var yB = narrow ? H * 0.74 : H * 0.80;
    var Y = function (v) { return yB - (yB - yT) * clamp(v / vMax, 0, 1); };
    var halfW = Math.min(W * 0.075, 54);

    /* 3 つの帯 */
    lmsFillRect(gx - halfW, Y(150), halfW * 2, Y(0) - Y(150), 'rgba(140,137,128,0.16)', a, 801);
    lmsFillRect(gx - halfW, Y(300), halfW * 2, Y(150) - Y(300), 'rgba(43,91,132,0.17)', a, 802);
    lmsFillRect(gx - halfW, Y(vMax), halfW * 2, Y(350) - Y(vMax), 'rgba(217,78,65,0.17)', a, 803);

    inkPts([[gx, Y(0)], [gx, Y(vMax)]], { color: C.ink, width: 1.2, jitter: 0.14, seed: 804, alpha: a * 0.6 });
    inkPts([[gx - halfW, Y(150)], [gx + halfW, Y(150)]], {
      color: C.indigo, width: Math.max(1.3, 1.6 * fx()), jitter: 0.12, seed: 805, alpha: a, dash: [5, 4]
    });
    inkPts([[gx - halfW, Y(300)], [gx + halfW, Y(300)]], {
      color: C.indigo, width: Math.max(1.3, 1.6 * fx()), jitter: 0.12, seed: 806, alpha: a * 0.9, dash: [5, 4]
    });
    inkPts([[gx - halfW, Y(350)], [gx + halfW, Y(350)]], {
      color: C.verm, width: Math.max(1.3, 1.6 * fx()), jitter: 0.12, seed: 807, alpha: a, dash: [5, 4]
    });

    /* 目盛り */
    var ticks = [0, 150, 300, 350, 500], i;
    for (i = 0; i < ticks.length; i++) {
      inkPts([[gx - halfW, Y(ticks[i])], [gx - halfW - as * 0.4, Y(ticks[i])]], {
        color: C.ink, width: 1, jitter: 0.1, seed: 811 + i, alpha: a * 0.6
      });
      text(ticks[i] === 0 ? '0' : String(ticks[i]), gx - halfW - as * 0.75, Y(ticks[i]), {
        size: as, align: 'right', color: C.light, alpha: a, maxWidth: W * 0.12
      });
    }

    /* 帯の名前 */
    var lx = gx + halfW + W * 0.03;
    text('安全で効くゾーン', lx, (Y(150) + Y(300)) * 0.5 - as * 0.9, {
      size: as, align: 'left', weight: 700, color: C.indigo, alpha: a, maxWidth: W * 0.5
    });
    text('150〜300mg', lx, (Y(150) + Y(300)) * 0.5 + as * 0.9, {
      size: as, align: 'left', color: C.indigo, alpha: a * 0.95, maxWidth: W * 0.5
    });
    text('副作用の危険ゾーン', lx, (Y(350) + Y(500)) * 0.5 - as * 0.9, {
      size: as, align: 'left', weight: 700, color: C.verm, alpha: a, maxWidth: W * 0.5
    });
    text('350mg 以上', lx, (Y(350) + Y(500)) * 0.5 + as * 0.9, {
      size: as, align: 'left', color: C.verm, alpha: a * 0.95, maxWidth: W * 0.5
    });
    text('効き目が足りない', lx, (Y(0) + Y(150)) * 0.5, {
      size: as, align: 'left', color: C.light, alpha: a, maxWidth: W * 0.5
    });

    /* 2 つの処方（1日1回／1日3回） */
    var cw = Math.min(W * 0.20, 150), ch = Math.max(26, as * 2.6);
    var cx0 = narrow ? W * 0.06 : W * 0.66;
    var cy0 = narrow ? H * 0.80 : H * 0.24;
    lmsChip(cx0, cy0, cw, ch, '1日1回', C.ink, a * lmsCue(p, 0.25, 0.55));
    lmsChip(cx0 + cw + W * 0.02, cy0, cw, ch, '1日3回', C.ink, a * lmsCue(p, 0.40, 0.70));

    text('この薬の上限', gx, Y(200) - H * 0.045, {
      size: as, color: C.light, alpha: a * lmsCue(p, 0.18, 0.40), maxWidth: W * 0.6
    });
    lineWithArrow(gx + halfW + W * 0.09, Y(200), gx + halfW + 3, Y(200), C.ink,
      Math.max(1.5, 1.9 * fx()), a * lmsCue(p, 0.18, 0.40));
    /* 数値ラベルは矢印の下に置き、帯ラベル「150〜300mg」と分離する */
    text('200 mg', gx + halfW + W * 0.10, Y(200) + as * 1.6, {
      size: ns, align: 'left', weight: 700, color: C.ink,
      alpha: a * lmsCue(p, 0.18, 0.40), maxWidth: W * 0.3
    });

    /* 結論キャプションは結論文（S2）の開始に合わせて出す */
    lmsCaption(narrow ? ['飲む量と間隔は、極限の計算で決められている']
      : ['飲む量や飲む間隔は、この極限の計算で安全な範囲に収められている'],
      a * 0.9 * lmsCue(p, 0.41, 0.62));
  }

  function lms2Draw(a) {
    if (a <= 0.01) return;
    var step = lmsStepOf(2), p = lmsProg(2);
    if (step === 0) lms2StairDraw(a, p, 0.5, 'med');
    else if (step === 1) lms2StairDraw(a, p, S.lmsKeep, 'play');
    else lms2SafeDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 3：まっすぐな線だけで「丸い円」を測る                          */
  /* ================================================================== */
  function lmsPiApprox(n) { return n * Math.sin(Math.PI / n); }

  function lms3PolyDraw(a, p, n, mode) {
    var as = lmsAs(), ns = lmsVal(), big = lmsBig(), narrow = W < 620;
    var hb = lmsHeading(mode === 'arch' ? 'まっすぐな線で、丸い円を測る' : '辺を増やすと、角がとれて円に近づく',
      a * 0.95, H * 0.05);
    var cx = narrow ? W * 0.5 : W * 0.32;
    var cy = narrow ? Math.max(hb + H * 0.15, H * 0.36) : Math.max(hb + H * 0.20, H * 0.50);
    var R = narrow ? Math.min(W * 0.28, H * 0.16) : Math.min(W * 0.185, H * 0.23);
    /* n=0 は問題提起中（円のみ）で、多角形も近似値もまだ出さない */
    var pi = n >= 3 ? lmsPiApprox(n) : 0;
    var diff = n >= 3 ? Math.abs(Math.PI - pi) : 0;
    var i;

    /* 円（直径 1 のイメージ） */
    inkPts(lmsCirclePts(cx, cy, R, 96), {
      color: C.light, width: Math.max(1.3, 1.6 * fx()), jitter: 0.3, seed: 821, alpha: a * 0.85
    });
    /* 直径の補助線 */
    inkPts([[cx - R, cy], [cx + R, cy]], {
      color: C.light, width: 1, jitter: 0.3, seed: 822, alpha: a * 0.35, dash: [5, 5]
    });

    /* 内接正 n 角形（問題提起の間は出さず、円だけを見せる） */
    if (n >= 3) {
      var poly = lmsPolyPts(cx, cy, R, n, -Math.PI / 2);
      inkPts(poly, { color: C.verm, width: Math.max(1.7, 2.1 * fx()), jitter: 0.22, seed: 823, alpha: a });
      if (n <= 24) {
        for (i = 0; i < n; i++) lmsDot(poly[i][0], poly[i][1], Math.max(1.8, 2.3 * fx()), C.verm, a);
      }
    }

    text(n >= 3 ? '辺の数 n = ' + n : '円の周りの長さは？', cx, cy - R - as * 1.9, {
      size: ns, weight: 700, color: C.ink, alpha: a, maxWidth: W * 0.7
    });

    if (narrow) {
      var iy = cy + R + as * 2.2;
      text(n >= 3 ? '多角形の周 ' + pi.toFixed(4) : '多角形の周 ―', W * 0.5, iy, {
        size: ns, weight: 700, color: C.verm, alpha: a, maxWidth: W * 0.94
      });
      text('本当の円周率 3.14159…', W * 0.5, iy + as * 2.3, {
        size: as, color: C.ink, alpha: a * 0.95, maxWidth: W * 0.94
      });
      text(n >= 3 ? '差 ' + diff.toFixed(4) : 'まだ測れない', W * 0.5, iy + as * 4.4, {
        size: as, color: C.light, alpha: a, maxWidth: W * 0.94
      });
      if (n >= 48) {
        text('もう、ほぼ円！', W * 0.5, iy + as * 6.5, {
          size: big, weight: 700, color: C.verm, alpha: a, maxWidth: W * 0.94
        });
      }
    } else {
      var px = W * 0.63, pw = W * 0.31;
      var py = Math.max(hb + H * 0.08, H * 0.30);
      lmsPanel(px, py, pw, H * 0.38, a * 0.9, 831);
      text('多角形の周', px + pw * 0.5, py + H * 0.052, {
        size: as, color: C.light, alpha: a, maxWidth: pw * 0.9
      });
      text(n >= 3 ? pi.toFixed(4) : '―', px + pw * 0.5, py + H * 0.110, {
        size: big, weight: 700, color: C.verm, alpha: a, maxWidth: pw * 0.9
      });
      text('本当の円周率', px + pw * 0.5, py + H * 0.176, {
        size: as, color: C.light, alpha: a, maxWidth: pw * 0.9
      });
      text('3.14159…', px + pw * 0.5, py + H * 0.228, {
        size: ns, weight: 700, color: C.ink, alpha: a, maxWidth: pw * 0.9
      });
      text(n >= 3 ? '差 ' + diff.toFixed(4) : 'まだ測れない', px + pw * 0.5, py + H * 0.286, {
        size: as, weight: 700,
        color: (n >= 3 && diff < 0.01) ? C.verm : C.light, alpha: a, maxWidth: pw * 0.9
      });
      if (n >= 48) {
        text('もう、ほぼ円！', px + pw * 0.5, py + H * 0.340, {
          size: as, weight: 700, color: C.verm, alpha: a, maxWidth: pw * 0.9
        });
      }
    }

    if (mode === 'arch') {
      /* 結論キャプションは多角形列挙の後半で出す */
      lmsCaption(['正三角形 → 正六角形 → 正十二角形 → 正二十四角形'],
        a * 0.9 * lmsCue(p, 0.76, 0.90));
    } else if (n >= 48) {
      lmsCaption(['辺を増やすほど、まっすぐな線の集まりが円になる'], a * 0.9);
    } else {
      lmsCaption(['スライダーで辺の数を 48 以上にしてみよう'], a * 0.9);
    }
  }

  function lms3ArchDraw(a, p) {
    /* 実音声に合わせる：問題提起（p<0.43）は円のみ → 三角形（着想）
       → 六角形の言及 p≈0.72 で六角形 → 12角形 → 24角形と段階切替 */
    var n = (p < 0.43) ? 0 : (p < 0.71) ? 3 : (p < 0.80) ? 6 : (p < 0.88) ? 12 : 24;
    lms3PolyDraw(a, p, n, 'arch');
  }

  /* 曲面再現（64 角形→円／粗いメッシュ→なめらかな球） */
  function lms3RealDraw(a, p) {
    var as = lmsAs(), ns = lmsVal(), narrow = W < 620;
    var hb = lmsHeading('曲がった世界を、細かいパーツで再現する', a * 0.95, H * 0.05);
    var t = lmsCue(p, 0.10, 0.85);
    var cx1 = narrow ? W * 0.5 : W * 0.27;
    var cy1 = narrow ? Math.max(hb + H * 0.11, H * 0.30) : H * 0.50;
    var R1 = narrow ? Math.min(W * 0.24, H * 0.12) : Math.min(W * 0.16, H * 0.21);
    var cx2 = narrow ? W * 0.5 : W * 0.73;
    var cy2 = narrow ? H * 0.60 : H * 0.50;
    var R2 = narrow ? Math.min(W * 0.22, H * 0.13) : Math.min(W * 0.16, H * 0.21);
    var i, j;

    /* 左：正64角形 → 円 */
    inkPts(lmsPolyPts(cx1, cy1, R1, 64, -Math.PI / 2), {
      color: C.verm, width: Math.max(1.5, 1.9 * fx()), jitter: 0.22, seed: 881, alpha: a * (1 - t * 0.55)
    });
    inkPts(lmsCirclePts(cx1, cy1, R1, 96), {
      color: C.verm, width: Math.max(1.6, 2.0 * fx()), jitter: 0.3, seed: 882, alpha: a * (0.25 + t * 0.75)
    });
    text('π ＝ 3.14159…', cx1, cy1 + R1 + as * 1.9, {
      size: ns, weight: 700, color: C.verm, alpha: a, maxWidth: W * 0.6
    });
    text('正64角形 → 円', cx1, cy1 - R1 - as * 1.7, {
      size: as, color: C.light, alpha: a, maxWidth: W * 0.6
    });

    /* 球メッシュ：粗い多面体 → なめらかな球（三角形ポリゴンで描く） */
    var lon = 6 + Math.round(t * 14);
    var lat = 3 + Math.round(t * 7);
    var tiltX = 22 * Math.PI / 180;
    var rotY = t * 0.4;
    var cosX = Math.cos(tiltX), sinX = Math.sin(tiltX);
    var cosY = Math.cos(rotY), sinY = Math.sin(rotY);
    /* 球面座標 (th, phi) → 3D点 → Y軸回転 → X軸回転（傾き）→ 正射影 */
    function sphPt(th, phi) {
      var px0 = Math.sin(th) * Math.cos(phi);
      var py0 = Math.cos(th);
      var pz0 = Math.sin(th) * Math.sin(phi);
      var px1 = px0 * cosY + pz0 * sinY;
      var pz1 = -px0 * sinY + pz0 * cosY;
      var py2 = py0 * cosX - pz1 * sinX;
      var pz2 = py0 * sinX + pz1 * cosX;
      return [cx2 + px1 * R2, cy2 - py2 * R2, pz2, px1, py2];
    }
    var grid = [], gi2, gj2;
    for (gi2 = 0; gi2 <= lat; gi2++) {
      var grow = [];
      for (gj2 = 0; gj2 < lon; gj2++) {
        grow.push(sphPt(Math.PI * gi2 / lat, LMS_TAU * gj2 / lon));
      }
      grid.push(grow);
    }
    /* 四角パッチを対角線で2枚の三角形へ分割（極周辺は1枚の三角形） */
    var tris = [], ti2, tj2;
    for (ti2 = 0; ti2 < lat; ti2++) {
      for (tj2 = 0; tj2 < lon; tj2++) {
        var tj3 = (tj2 + 1) % lon;
        var q00 = grid[ti2][tj2], q01 = grid[ti2][tj3];
        var q10 = grid[ti2 + 1][tj2], q11 = grid[ti2 + 1][tj3];
        if (ti2 === 0) tris.push([q00, q11, q10]);
        else if (ti2 === lat - 1) tris.push([q00, q01, q10]);
        else { tris.push([q00, q01, q11]); tris.push([q00, q11, q10]); }
      }
    }
    /* 正面を向く三角形だけを陰影付きで塗る（背面カリング＋z順ソート） */
    var lx3 = -0.45, ly3 = 0.75, lz3 = 0.65;
    var ll3 = Math.sqrt(lx3 * lx3 + ly3 * ly3 + lz3 * lz3);
    lx3 /= ll3; ly3 /= ll3; lz3 /= ll3;
    var front = [], triI, tri;
    for (triI = 0; triI < tris.length; triI++) {
      tri = tris[triI];
      var ax3 = tri[0][3], ay3 = tri[0][4], az3 = tri[0][2];
      var ex3 = tri[1][3] - ax3, ey3 = tri[1][4] - ay3, ez3 = tri[1][2] - az3;
      var fx3 = tri[2][3] - ax3, fy3 = tri[2][4] - ay3, fz3 = tri[2][2] - az3;
      var nx3 = ey3 * fz3 - ez3 * fy3;
      var ny3 = ez3 * fx3 - ex3 * fz3;
      var nz3 = ex3 * fy3 - ey3 * fx3;
      var nl3 = Math.sqrt(nx3 * nx3 + ny3 * ny3 + nz3 * nz3) || 1;
      nx3 /= nl3; ny3 /= nl3; nz3 /= nl3;
      if (nz3 <= 0.02) continue;
      var shade3 = clamp(nx3 * lx3 + ny3 * ly3 + nz3 * lz3, 0, 1);
      front.push({ p: tri, sh: shade3, z: (tri[0][2] + tri[1][2] + tri[2][2]) / 3 });
    }
    front.sort(function (u, v) { return u.z - v.z; });
    if (a > 0.01) {
      ctx.save();
      ctx.globalAlpha = a;
      ctx.lineWidth = Math.max(0.7, 0.9 * fx());
      ctx.strokeStyle = 'rgba(43,91,132,0.55)';
      for (triI = 0; triI < front.length; triI++) {
        tri = front[triI].p;
        var sh3 = front[triI].sh;
        ctx.fillStyle = 'rgba(' + Math.round(70 + 105 * sh3) + ',' +
          Math.round(115 + 90 * sh3) + ',' + Math.round(155 + 75 * sh3) + ',0.92)';
        ctx.beginPath();
        ctx.moveTo(tri[0][0], tri[0][1]);
        ctx.lineTo(tri[1][0], tri[1][1]);
        ctx.lineTo(tri[2][0], tri[2][1]);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
    text('三角形を細かく → なめらかな曲面', cx2, cy2 + R2 + as * 1.9, {
      size: as, weight: 600, color: C.ink, alpha: a, maxWidth: W * 0.7
    });
    text(t > 0.8 ? 'つるつる！' : 'まだ角ばっている', cx2, cy2 - R2 - as * 1.7, {
      size: as, weight: 700, color: t > 0.8 ? C.verm : C.light, alpha: a, maxWidth: W * 0.7
    });

    /* 結論キャプションは応用の語り（S2, p≈0.43）に合わせて出す */
    lmsCaption(narrow ? ['細かいパーツの極限が、なめらかな曲面をつくる']
      : ['3D 映画やゲームのなめらかな曲面も、細かい三角形の極限でできている'],
      a * 0.9 * lmsCue(p, 0.43, 0.65));
  }

  function lms3Draw(a) {
    if (a <= 0.01) return;
    var step = lmsStepOf(3), p = lmsProg(3);
    if (step === 0) lms3ArchDraw(a, p);
    else if (step === 1) lms3PolyDraw(a, p, S.lmsSides, 'play');
    else lms3RealDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 4：実は「微分」も「積分」も、極限が土台！                      */
  /* ================================================================== */
  function lms4CalcDraw(a, p) {
    var as = lmsAs(), ns = lmsVal(), big = lmsBig(), narrow = W < 620;
    var hb = lmsHeading('微分も積分も、土台は極限', a * 0.95, H * 0.05);
    /* 実音声は微分（S2, p≈0.31〜0.53）の後に積分（S3, p≈0.53〜0.73）。
       左ピラー（微分）と右ピラー（積分）を別々に進める */
    var t1 = lmsCue(p, 0.30, 0.55);
    var t2 = lmsCue(p, 0.53, 0.78);
    var baseY = narrow ? H * 0.72 : H * 0.70;
    var baseH = narrow ? H * 0.085 : H * 0.10;
    var bx0 = narrow ? W * 0.05 : W * 0.13, bx1 = narrow ? W * 0.95 : W * 0.87;

    /* 土台 */
    lmsFillRect(bx0, baseY, bx1 - bx0, baseH, 'rgba(34,34,34,0.10)', a, 921);
    if (narrow) {
      text('極限', W * 0.5, baseY + baseH * 0.34, {
        size: big, weight: 700, color: C.ink, alpha: a, maxWidth: bx1 - bx0
      });
      text('（限りなく近づけた行き先）', W * 0.5, baseY + baseH * 0.74, {
        size: as, color: C.ink, alpha: a * 0.9, maxWidth: bx1 - bx0
      });
    } else {
      text('極限（限りなく近づけた行き先）', W * 0.5, baseY + baseH * 0.5, {
        size: ns, weight: 700, color: C.ink, alpha: a, maxWidth: bx1 - bx0
      });
    }

    /* 柱 2 本 */
    var pw = narrow ? W * 0.88 : W * 0.36;
    var ph = narrow ? H * 0.205 : H * 0.40;
    var p1x = narrow ? W * 0.06 : W * 0.10;
    var p2x = narrow ? W * 0.06 : W * 0.54;
    var p1y = narrow ? Math.max(hb + H * 0.025, H * 0.21) : Math.max(hb + H * 0.06, H * 0.24);
    var p2y = narrow ? p1y + ph + H * 0.025 : p1y;

    /* tt はピラー個別の進行量 */
    function pillar(bx, by, bw, bh, title, kind, aa, tt) {
      lmsPanel(bx, by, bw, bh, aa * 0.95, kind === 0 ? 931 : 941);
      text(title, bx + bw * 0.5, by + bh * 0.11, {
        size: Math.max(12, Math.min(ns, bw * 0.085)), weight: 700,
        color: kind === 0 ? C.indigo : C.verm, alpha: aa, maxWidth: bw * 0.92
      });
      var ix0 = bx + bw * 0.12, ix1 = bx + bw * 0.90;
      var iyB = by + bh * 0.86, iyT = by + bh * 0.30;
      var i, fx0;
      inkPts([[ix0, iyB], [ix1, iyB]], { color: C.ink, width: 1, jitter: 0.12, seed: 951, alpha: aa * 0.45 });

      if (kind === 0) {
        /* 微分：2 点の幅を 0 へ → 接線 */
        var curve = [], X = function (u) { return ix0 + (ix1 - ix0) * u; };
        var Y = function (v) { return iyB - (iyB - iyT) * clamp(v, 0, 1); };
        for (i = 0; i <= 40; i++) {
          fx0 = i / 40;
          curve.push([X(fx0), Y(0.15 + 0.75 * fx0 * fx0)]);
        }
        inkPts(curve, { color: C.ink, width: Math.max(1.4, 1.8 * fx()), jitter: 0.24, seed: 952, alpha: aa * 0.85 });
        var h = lerp(0.34, 0.06, tt);
        var u0 = clamp(0.46 - h * 0.5, 0.14, 0.72);
        var v0 = 0.15 + 0.75 * u0 * u0, v1 = 0.15 + 0.75 * (u0 + h) * (u0 + h);
        lmsDot(X(u0), Y(v0), Math.max(2.2, 2.8 * fx()), C.indigo, aa);
        lmsDot(X(u0 + h), Y(v1), Math.max(2.2, 2.8 * fx()), C.verm, aa);
        inkPts([[X(u0), Y(v0)], [X(u0 + h), Y(v1)]], {
          color: C.indigo, width: Math.max(1.2, 1.5 * fx()), jitter: 0.2, seed: 953, alpha: aa * 0.9, dash: [4, 3]
        });
        /* 接線（幅が 0 に近づくほど濃く） */
        var dvdu = (v1 - v0) / Math.max(0.001, h);
        var slopeScreen = -(iyB - iyT) * dvdu / Math.max(1, ix1 - ix0);
        var tx0 = ix0, tx1 = ix1;
        var ty1 = Y(v0) + slopeScreen * (tx1 - X(u0));
        var ty0 = Y(v0) - slopeScreen * (X(u0) - tx0);
        inkPts([[tx0, clamp(ty0, iyT - 6, iyB + 6)], [tx1, clamp(ty1, iyT - 6, iyB + 6)]], {
          color: C.verm, width: Math.max(1.5, 1.9 * fx()), jitter: 0.16, seed: 954, alpha: aa * (0.25 + tt * 0.75)
        });
        text('幅 → 0', bx + bw * 0.5, by + bh * 0.945, {
          size: Math.max(11, Math.min(as, bw * 0.10)), color: C.light, alpha: aa, maxWidth: bw * 0.9
        });
      } else {
        /* 積分：短冊の数を増やす */
        var n2 = 3 + Math.round(tt * 13), k;
        var X2 = function (u) { return ix0 + (ix1 - ix0) * u; };
        var Y2 = function (v) { return iyB - (iyB - iyT) * clamp(v, 0, 1); };
        var w2 = (ix1 - ix0) / n2;
        for (k = 0; k < n2; k++) {
          var uu = (k + 0.5) / n2;
          var hh = 0.18 + 0.72 * Math.sin(Math.PI * uu * 0.85 + 0.15);
          lmsFillRect(X2(k / n2) + 0.5, Y2(hh), Math.max(1, w2 - 1.2), iyB - Y2(hh),
            'rgba(217,78,65,0.16)', aa, 960 + k);
        }
        var curve2 = [];
        for (i = 0; i <= 40; i++) {
          fx0 = i / 40;
          curve2.push([X2(fx0), Y2(0.18 + 0.72 * Math.sin(Math.PI * fx0 * 0.85 + 0.15))]);
        }
        inkPts(curve2, { color: C.ink, width: Math.max(1.4, 1.8 * fx()), jitter: 0.24, seed: 955, alpha: aa * 0.85 });
        text('本数 → ∞', bx + bw * 0.5, by + bh * 0.945, {
          size: Math.max(11, Math.min(as, bw * 0.10)), color: C.light, alpha: aa, maxWidth: bw * 0.9
        });
      }
    }

    pillar(p1x, p1y, pw, ph, '微分：一瞬のスピード', 0, a, t1);
    pillar(p2x, p2y, pw, ph, '積分：曲がった面積', 1, a, t2);

    /* 結論キャプションは積分の説明後半で出す */
    if (!narrow) {
      lmsCaption(['変わり続ける世界を読み解く土台が、極限'],
        a * 0.9 * lmsCue(p, 0.72, 0.88));
    } else {
      lmsCaption(['どちらも「限りなく近づける」が主役'],
        a * 0.9 * lmsCue(p, 0.72, 0.88));
    }
  }

  function lms4Draw(a) {
    if (a <= 0.01) return;
    lms4CalcDraw(a, lmsProg(4));
  }

  /* ================================================================== */
  /* Scene 5：果てしなく続けた先の「本当の姿」                            */
  /* ================================================================== */
  function lms5WrapDraw(a, p) {
    var as = lmsAs(), ns = lmsVal(), big = lmsBig(), narrow = W < 620;
    var hb = lmsHeading('果てしなく続けた先の「本当の行き先」', a * 0.95, H * 0.05);
    var t = lmsCue(p, 0.05, 0.70);

    /* 中央：収束カーブと天井ライン */
    var iw = narrow ? W * 0.66 : W * 0.34;
    var ix0 = W * 0.5 - iw * 0.5, ix1 = W * 0.5 + iw * 0.5;
    var iyT = Math.max(hb + H * 0.045, H * 0.16);
    var iyB = iyT + H * (narrow ? 0.17 : 0.20);
    var X = function (u) { return ix0 + (ix1 - ix0) * u; };
    var Y = function (v) { return iyB - (iyB - iyT) * clamp(v, 0, 1); };

    inkPts([[ix0, Y(0.86)], [ix1, Y(0.86)]], {
      color: C.verm, width: 1.2, jitter: 0.1, seed: 971, alpha: a * 0.75, dash: [6, 5]
    });
    text('天井', ix1, Y(0.86) - as * 1.1, {
      size: as, align: 'right', color: C.verm, alpha: a * 0.9, maxWidth: iw * 0.4
    });
    var pts = [], i, u, span = Math.max(0.10, t);
    for (i = 0; i <= 30; i++) {
      u = span * i / 30;
      pts.push([X(0.03 + 0.94 * u), Y(0.86 * (1 - Math.pow(0.5, u * 7)))]);
    }
    if (pts.length >= 2) {
      inkPts(pts, { color: C.indigo, width: Math.max(1.7, 2.1 * fx()), jitter: 0.2, seed: 972, alpha: a });
    }
    var lastP = pts[pts.length - 1];
    if (lastP) lmsDot(lastP[0], lastP[1], Math.max(2.6, 3.2 * fx()), C.indigo, a);

    /* 3 枚のカード */
    var cards = ['① お薬の安全な上限', '② 円周率 3.14 と曲面再現', '③ 微分・積分の土台'];
    var cTop = narrow ? H * 0.52 : H * 0.55;
    var cH = narrow ? H * 0.085 : H * 0.15;
    var cW = narrow ? W * 0.88 : W * 0.28;
    var gapY = narrow ? H * 0.025 : 0;
    var gapX = narrow ? 0 : W * 0.028;
    var totalW = narrow ? cW : cW * 3 + gapX * 2;
    var sx = W * 0.5 - totalW * 0.5;
    var k;
    for (k = 0; k < cards.length; k++) {
      var cx = narrow ? sx : sx + k * (cW + gapX);
      var cy = narrow ? cTop + k * (cH + gapY) : cTop;
      /* 列挙（S1〜S3）に合わせ、3枚を 0.04 / 0.22 / 0.42 から各幅0.16で出す */
      var aa = a * lmsCue(p, [0.04, 0.22, 0.42][k], [0.04, 0.22, 0.42][k] + 0.16);
      lmsPanel(cx, cy, cW, cH, aa, 980 + k);
      text(cards[k], cx + cW * 0.5, cy + cH * 0.5, {
        size: Math.max(11.5, Math.min(ns, cW * 0.075)), weight: 700,
        color: k === 0 ? C.indigo : (k === 1 ? C.verm : C.ink), alpha: aa, maxWidth: cW * 0.9
      });
    }

    text('見抜くこと。それが、極限の力。', W * 0.5, narrow ? H * 0.875 : H * 0.80, {
      size: big, weight: 700, color: C.verm, alpha: a * lmsCue(p, 0.60, 0.85), maxWidth: W * 0.94
    });
  }

  function lms5Draw(a) {
    if (a <= 0.01) return;
    lms5WrapDraw(a, lmsProg(5));
  }

  /* ================================================================== */
  /* 体験（lms_keep / lms_sides）の状態とプロンプト                        */
  /* ================================================================== */
  function lmsSetKeep(v) {
    S.lmsKeep = clamp(Math.round(v / 5) * 5, 20, 80) / 100;
    if (nValue) nValue.textContent = String(Math.round(S.lmsKeep * 100));
  }
  function lmsSetSides(v) {
    S.lmsSides = clamp(Math.round(v), 3, 64);
    if (nValue) nValue.textContent = String(S.lmsSides);
  }

  function lmsKeepText() {
    var lim = lms2Limit(S.lmsKeep), zn = lms2Zone(lim);
    return '残存率 ' + Math.round(S.lmsKeep * 100) + '% ／ 上限 ' +
      Math.round(lim) + ' mg（' + zn.name + '）';
  }
  function lmsSidesText() {
    var n = S.lmsSides | 0, pi = lmsPiApprox(n);
    return '辺の数 ' + n + ' ／ 円周率 ' + pi.toFixed(3) +
      ' ／ 差 ' + Math.abs(Math.PI - pi).toFixed(3);
  }

  function lmsPromptText() {
    var k = promptKind();
    if (k === 'lms_keep') return lmsKeepText();
    if (k === 'lms_sides') return lmsSidesText();
    return '';
  }

  function lmsSyncReadout() {
    if (!readoutEl) return;
    var want = lmsPromptText();
    if (!want) return;
    if (readoutEl.textContent !== want) readoutEl.textContent = want;
  }

  var LMS_PROMPTS = {
    lms_keep: {
      title: '残存率を動かして、上限の変わり方を見よう',
      hint: 'スライダー（または ← → キー）で残存率を変えると、お薬の上限が変わります。残存率が上がるほど、上限は急に高くなります。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: '残存率（%）',
        min: 20, max: 80, step: 5,
        get: function () { return Math.round(S.lmsKeep * 100); },
        set: function (v) { lmsSetKeep(v); lmsSyncReadout(); },
        format: function (v) { return String(Math.round(v)); },
        valueText: function () { return lmsKeepText(); }
      },
      onShow: function () {
        if (nValue) nValue.textContent = String(Math.round(S.lmsKeep * 100));
      },
      readout: function () { lmsSyncReadout(); }
    },
    lms_sides: {
      title: '辺の数を動かして、円への近づき方を見よう',
      hint: 'スライダー（または ← → キー）で辺の数を増やすと、多角形が円に近づき、円周率の近似値と本当の値との差が小さくなります。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: '辺の数 n',
        min: 3, max: 64, step: 1,
        get: function () { return S.lmsSides | 0; },
        set: function (v) { lmsSetSides(v); lmsSyncReadout(); },
        format: function (v) { return String(Math.round(v)); },
        valueText: function () { return lmsSidesText(); }
      },
      onShow: function () {
        if (nValue) nValue.textContent = String(S.lmsSides | 0);
      },
      readout: function () { lmsSyncReadout(); }
    }
  };

  /* ================================================================== */
  /* 11ステップ（docs/app14-scripts/07-極限.md と一字一句一致）            */
  /* ================================================================== */
  var STEPS_LIMIT_STD = [
    /* ---- Scene 1：永遠に足しても「1」を超えない不思議 ---- */
    {
      id: 'lms1-hook', unit: 'limit_std', scene: 1, dur: 22000, voiceAt: 0.25,
      speech: '「数字を永遠に足し続けたら、答えはどこまでも大きくなって無限にあふれる」。ふつうはそう思いますよね。でも、ここに一枚の正方形の紙があるとしましょう。まず半分を塗る。残りの半分を塗る。さらに残りの半分を塗る。これを一億回、一兆回と永遠にくり返しても、塗った面積は絶対に紙一枚ぶん、「一」を超えないんです。',
      enter: function () { lmsSceneEnter(1, 0); },
      tick: function (p, ms) { lmsSceneTick(1, 0, p, ms, T1_DUR[0]); }
    },
    {
      id: 'lms1-contrast', unit: 'limit_std', scene: 1, dur: 22000, voiceAt: 0.25,
      speech: '同じ「永遠に足し続ける」操作でも、毎回おなじ「〇・五」を足し続ければ、一、一・五、二、二・五と天井なくあふれ出します。一方、さっきのように半分ずつ足せば、ピタッと「一」というゴールに落ち着く。このように、同じ操作を果てしなく続けたとき、決まった値に落ち着くのか、あふれ出すのかを見極める道具。それが「極限」です。',
      enter: function () { lmsSceneEnter(1, 1); },
      tick: function (p, ms) { lmsSceneTick(1, 1, p, ms, T1_DUR[1]); }
    },
    {
      id: 'lms1-0999', unit: 'limit_std', scene: 1, dur: 24000, voiceAt: 0.25,
      speech: 'よく話題になる「〇・九九九九……と九が永遠に続く数は、本当に一と同じなの？」という疑問も、極限で見るとスッキリします。九を増やすたびに、一とのすき間は〇・一、〇・〇一、〇・〇〇一と、どこまでもゼロに縮んでいきます。果てしなく続けた行き先には、もうすき間が一ミリも残らない。だから極限の世界では、〇・九九九……はぴったり「一」なんです。',
      enter: function () { lmsSceneEnter(1, 2); },
      tick: function (p, ms) { lmsSceneTick(1, 2, p, ms, T1_DUR[2]); }
    },
    /* ---- Scene 2：毎日飲むお薬は、体の中でどこまで溜まる？ ---- */
    {
      id: 'lms2-med', unit: 'limit_std', scene: 2, dur: 28000, voiceAt: 0.25,
      speech: '極限が私たちの命を守っている身近な例が、毎日飲むお薬です。たとえば毎日百ミリグラムのお薬を飲み、一日たつと体から半分が抜けて、半分だけ残るとしましょう。一日目は百。二日目は残りの五十に百を足して百五十。三日目は百七十五。どんどん溜まって危険になるかと思いきや、二百ミリグラムに近づくと「一日で抜ける半分、つまり百ミリグラム」と「毎日飲む百ミリグラム」がちょうど釣り合って、それ以上は一ミリも増えないんです。',
      enter: function () { lmsSceneEnter(2, 0); },
      tick: function (p, ms) { lmsSceneTick(2, 0, p, ms, T2_DUR[0]); }
    },
    {
      id: 'lms2-play', unit: 'limit_std', scene: 2, dur: 8200, voiceAt: 0.25,
      interactive: true, interactiveKind: 'lms_keep',
      speech: '一日たって体に残る割合をスライダーで動かして、お薬の上限がどれくらい劇的に変わるか確かめてみましょう。',
      enter: function () { lmsSceneEnter(2, 1); },
      tick: function (p, ms) { lmsSceneTick(2, 1, p, ms, T2_DUR[1]); }
    },
    {
      id: 'lms2-safe', unit: 'limit_std', scene: 2, dur: 18000, voiceAt: 0.25,
      speech: 'もし体から抜けにくいお薬を同じペースで飲み続けたら、上限が一気に跳ね上がって副作用が出てしまいます。効き目があり、しかも安全な範囲に上限が収まるよう、私たちが飲むお薬の量や間隔は、この極限の計算で決められているんです。',
      enter: function () { lmsSceneEnter(2, 2); },
      tick: function (p, ms) { lmsSceneTick(2, 2, p, ms, T2_DUR[2]); }
    },
    /* ---- Scene 3：まっすぐな線だけで「丸い円」を測る ---- */
    {
      id: 'lms3-arch', unit: 'limit_std', scene: 3, dur: 22000, voiceAt: 0.25,
      speech: 'もう一つ、大昔から人類を悩ませてきたのが「曲がった円の周りの長さ」です。定規はまっすぐなので、丸い円はそのままでは測れません。そこで昔の数学者アルキメデスは、円の中にまっすぐな辺の正多角形を描き、六角形、十二角形、二十四角形と、辺の数をどんどん増やしていく発想を思いつきました。',
      enter: function () { lmsSceneEnter(3, 0); },
      tick: function (p, ms) { lmsSceneTick(3, 0, p, ms, T3_DUR[0]); }
    },
    {
      id: 'lms3-play', unit: 'limit_std', scene: 3, dur: 10800, voiceAt: 0.25,
      interactive: true, interactiveKind: 'lms_sides',
      speech: '正多角形の辺の数をスライダーで増やして、角張った形が円に近づき、円周率三・一四の正体が見えてくる様子を確かめてみましょう。',
      enter: function () { lmsSceneEnter(3, 1); },
      tick: function (p, ms) { lmsSceneTick(3, 1, p, ms, T3_DUR[1]); }
    },
    {
      id: 'lms3-real', unit: 'limit_std', scene: 3, dur: 18000, voiceAt: 0.25,
      speech: '辺の数をどこまでも増やせば、まっすぐな線の集まりから、丸い円の本当の長さ「三・一四一五九……」が浮かび上がります。曲がった世界を細かいまっすぐなパーツの極限として再現するこの技は、3D 映画やゲームのなめらかな曲面づくりにも、そのまま活かされているんです。',
      enter: function () { lmsSceneEnter(3, 2); },
      tick: function (p, ms) { lmsSceneTick(3, 2, p, ms, T3_DUR[2]); }
    },
    /* ---- Scene 4：実は「微分」も「積分」も、極限が土台！ ---- */
    {
      id: 'lms4-calc', unit: 'limit_std', scene: 4, dur: 24000, voiceAt: 0.25,
      speech: 'そして実は、高校数学の大きな主役である「微分」と「積分」も、どちらも極限が土台になっています。測る時間の幅を限りなくゼロに近づけた極限で「一瞬のスピード」を読むのが微分。刻む短冊の数を限りなく増やした極限で「曲がった面積」を出すのが積分。極限は、変わり続ける世界を数学で読み解くための土台そのものなんです。',
      enter: function () { lmsSceneEnter(4, 0); },
      tick: function (p, ms) { lmsSceneTick(4, 0, p, ms, T4_DUR[0]); }
    },
    /* ---- Scene 5：果てしなく続けた先の「本当の姿」 ---- */
    {
      id: 'lms5-wrap', unit: 'limit_std', scene: 5, dur: 22000, voiceAt: 0.25,
      speech: '半分ずつ塗り続けても超えない「一」の壁。体の中で安全に釣り合うお薬の上限。まっすぐな多角形から浮かび上がる円周率、そして微分と積分の土台まで。果てしなく続けた先にある「本当の行き先」を見抜くこと。それが、極限の力なんです。',
      enter: function () { lmsSceneEnter(5, 0); },
      tick: function (p, ms) { lmsSceneTick(5, 0, p, ms, T5_DUR[0]); }
    }
  ];

  /* ================================================================== */
  /* 高校数学メモ（シーンごとに平易なひとこと）                            */
  /* ================================================================== */
  var LMS_MATH_NOTES = {
    1: {
      title: '収束と発散、そして 0.999… ＝ 1',
      eqs: '1/2 + 1/4 + 1/8 + … = 1（収束）\n0.5 + 0.5 + 0.5 + … = ∞（発散）\n0.999… = 1',
      body: '足し続けた合計がある値に限りなく近づくことを収束、限りなく大きくなることを発散といいます。すき間が 0 に縮めば、その値に等しいとみなせます。'
    },
    2: {
      title: '等比数列の和と上限',
      eqs: '毎日の量 A、残存率 r のとき\n上限 = A / (1 − r)\nA = 100mg、r = 1/2 なら 200mg\nr = 0.8 なら 500mg',
      body: '飲む量と抜ける量がつり合うところが上限です。残存率が 1 に近いほど上限は高くなり、危険な量に跳ね上がります。'
    },
    3: {
      title: '正多角形による円周率',
      eqs: '直径 1 の円に内接する正 n 角形の周 = n·sin(π/n)\nn → ∞ で π = 3.14159… に近づく',
      body: 'まっすぐな辺の数を増やしていくと、角張った図形が円に近づき、円周率が浮かび上がります。'
    },
    4: {
      title: '微分・積分と極限',
      eqs: '微分：f′(x) = lim(h→0) (f(x+h) − f(x)) / h\n積分：∫f(x)dx = lim(n→∞) Σ f(xᵢ)Δx',
      body: '間隔 h や短冊の幅 Δx を限りなく 0 に近づける操作が、微分と積分の土台になっています。'
    },
    5: {
      title: '極限は「行き先」を見る道具',
      eqs: 'lim(aₙ) が有限値 → 落ち着く（収束）\nlim(aₙ) = ±∞ → あふれ出す（発散）\nlim f(x) で曲線や面積をとらえる',
      body: 'くり返した先がどこへ向かうかを見極めるのが極限。数学の多くの道具を支える土台です。'
    }
  };

  /* ================================================================== */
  /* ミッション（体験のお題）                                             */
  /* ================================================================== */
  var LMS_MISSION_GOALS = {
    lms_keep: {
      goal: 'お題：残る割合を 80% まで上げて、上限が一気に 500mg まで跳ね上がるのを確かめよう',
      clearText: 'クリア！残存率 80% で上限 500mg。危険ゾーンに突入した！',
      check: function () {
        return S.lmsKeep >= 0.795 && lms2Limit(S.lmsKeep) >= 349;
      }
    },
    lms_sides: {
      goal: 'お題：辺の数を 48 以上にして、多角形の長さが円周率 3.14 にピタッと近づくのを確かめよう',
      clearText: 'クリア！辺を増やすほど角がとれて、円周率 3.14 に近づいた！',
      check: function () {
        return (S.lmsSides | 0) >= 48;
      }
    }
  };

  /* ================================================================== */
  /* 登録                                                                */
  /* ================================================================== */
  lmsResetAll();

  registerExternalUnit({
    key: 'limit_std',
    order: 7,
    hiddenCard: true,
    title: '極限 — 果てしなく続けた先の「行き先」を見極める',
    short: '極限',
    sub: '— 落ち着くのか、あふれ出すのか',
    sceneTitles: {
      1: '永遠に足しても「1」を超えない不思議',
      2: '毎日飲むお薬は、体の中でどこまで溜まる？',
      3: 'まっすぐな線だけで「丸い円」を測る',
      4: '実は「微分」も「積分」も、極限が土台！',
      5: '果てしなく続けた先の「本当の姿」'
    },
    total: 5,
    endTitle: '果てしなく続けた先の「本当の行き先」',
    endText: '半分ずつ塗っても超えない「1」の壁。体の中で安全に釣り合うお薬の上限。多角形から浮かぶ円周率、そして微分と積分の土台。果てしなく続けた先の行き先を見抜くのが、極限の力でした。',
    canvasLabel: '紙に描いた手描き風のアニメーション。正方形を半分ずつ塗る図、収束と発散の対比、虫眼鏡で 1 に近づく 0.999…、体内の薬の量が上限へ落ち着く階段グラフ、円に近づく内接正多角形と円周率、細かくなる三角形メッシュの球、極限を土台にした微分と積分、まとめの 3 枚のカードを 5 つのシーンで表示します。',
    /* 厳密版（limit）の事例図鑑アイコンをそのまま使う。未登録なら null */
    exGlyph: function (a, b, c, d, e) {
      return UNITS.limit && UNITS.limit.exGlyph ? UNITS.limit.exGlyph(a, b, c, d, e) : null;
    },
    steps: STEPS_LIMIT_STD,
    audioMs: STD_AUDIO_MS,
    prompts: LMS_PROMPTS,
    mathNotes: LMS_MATH_NOTES,
    missionGoals: LMS_MISSION_GOALS,
    draw: function () {
      if (S.lms1A > 0.01) lms1Draw(S.lms1A);
      if (S.lms2A > 0.01) lms2Draw(S.lms2A);
      if (S.lms3A > 0.01) lms3Draw(S.lms3A);
      if (S.lms4A > 0.01) lms4Draw(S.lms4A);
      if (S.lms5A > 0.01) lms5Draw(S.lms5A);
    },
    resetState: function () { lmsResetAll(); },
    resetStep: function (st) { lmsResetStep(st); },
    alphas: [
      ['lms1A', 'lms1AT'], ['lms2A', 'lms2AT'], ['lms3A', 'lms3AT'],
      ['lms4A', 'lms4AT'], ['lms5A', 'lms5AT']
    ]
  });
}());
