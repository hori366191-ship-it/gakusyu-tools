/* ================================================================== */
/* 単元01「微分 — その瞬間の「変化の勢い」を知る道具」（標準版）        */
/*   src/units/std-01-diff.js                                          */
/*   台本 docs/app14-scripts/01-微分.md（全6シーン・15ステップ）に準拠  */
/*   したゼロベース刷新版。                                            */
/*   共通ヘルパ（W/H/ctx/C/text/clamp/fx など）だけを使い、6 シーンを  */
/*   すべて単元側で自前描画する。                                      */
/*   build.mjs が template.html の IIFE 内（registerExternalUnit の位置）*/
/*   へ結合する独立した断片。外側とは registerExternalUnit だけでつながる。*/
/* ================================================================== */
(function () {
  'use strict';

  var DS_TAU = Math.PI * 2;

  /* ------------------------------------------------------------------ */
  /* 音声の実測長（ビルド後に自動更新される。手で書き換えない）           */
  /*   generate-tts.py が「1 行 1 キー」で書き戻すので、この形を保つ。     */
  /* ------------------------------------------------------------------ */
  var STD_AUDIO_MS = {
    /*__AUTO_AUDIO_MS__*/
    'ds1-hook': 23450,
    'ds1-avg': 21880,
    'ds1-shrink': 32010,
    'ds1-zoom': 17890,
    'ds2-trend': 30910,
    'ds2-peak': 36530,
    'ds3-wobble': 31560,
    'ds3-brake': 32040,
    'ds4-hill': 20840,
    'ds4-zero': 31720,
    'ds4-play': 10756,
    'ds5-fog': 29580,
    'ds5-down': 35350,
    'ds5-step': 36210,
    'ds6-wrap': 31000,
  };

  /* ------------------------------------------------------------------ */
  /* 各ステップの設計尺（tick の進み具合を ms から決めるための定数）       */
  /* ------------------------------------------------------------------ */
  var DS1_DUR = [17000, 19000, 24000, 15000];
  var DS2_DUR = [21000, 23000];
  var DS3_DUR = [22000, 22000];
  var DS4_DUR = [16000, 19000, 14000];
  var DS5_DUR = [21000, 24000, 21000];
  var DS6_DUR = [22000];

  function dsDurFor(scene, step) {
    var arr = [null, DS1_DUR, DS2_DUR, DS3_DUR, DS4_DUR, DS5_DUR, DS6_DUR][scene];
    if (!arr) return 16000;
    return arr[step] || arr[0] || 16000;
  }

  /* ------------------------------------------------------------------ */
  /* 小道具（文字サイズは 1280 で 軸11px・数値14px・見出し16px を下限に）  */
  /* ------------------------------------------------------------------ */
  function dsNarrow() { return W < 560; }
  function dsPad() { return dsNarrow() ? 10 : 22; }
  function dsLw(k) { return Math.max(1, (k == null ? 1.35 : k) * fx()); }
  function dsCue(p, a, b) { return clamp((p - a) / ((b - a) || 1), 0, 1); }
  function dsAs() { return fsAxis(); }
  function dsNote() { return fsNote(); }
  function dsVal() { return fsValue(); }
  function dsTtl() { return fsTitle(); }
  function dsFmt(v, n) {
    var x = (Math.abs(v) < 0.0005) ? 0 : v;
    return x.toFixed(n == null ? 1 : n);
  }
  function dsSigned(v, n) {
    var s = dsFmt(v, n == null ? 1 : n);
    return (v > 0.0005 ? '+' : '') + s;
  }

  function dsLine(x1, y1, x2, y2, color, a, w, dash) {
    if (a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = color;
    ctx.lineWidth = dsLw(w);
    ctx.setLineDash(dash || []);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
  }

  function dsDot(x, y, r, color, a) {
    if (a <= 0.01 || !isFinite(x) || !isFinite(y)) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, Math.max(1, r), 0, DS_TAU);
    ctx.fill();
    ctx.restore();
  }

  /* 角丸パネル（下地） */
  function dsPanel(x, y, w, h, a, opt) {
    if (a <= 0.01 || w < 2 || h < 2) return;
    opt = opt || {};
    ctx.save();
    ctx.globalAlpha = a;
    roundRectPath(x, y, w, h, opt.r == null ? 10 : opt.r);
    ctx.fillStyle = opt.fill || 'rgba(253,251,245,.86)';
    ctx.fill();
    ctx.strokeStyle = opt.stroke || 'rgba(34,34,34,.14)';
    ctx.lineWidth = dsLw(1.05);
    ctx.stroke();
    ctx.restore();
  }

  /* 角丸チップ（結論・タグ） */
  function dsChip(cx, cy, w, h, label, opt) {
    opt = opt || {};
    var a = opt.alpha == null ? 1 : opt.alpha;
    if (a <= 0.01 || w < 6 || h < 6) return;
    ctx.save();
    ctx.globalAlpha = a;
    roundRectPath(cx - w / 2, cy - h / 2, w, h, Math.min(8, h * 0.3));
    ctx.fillStyle = opt.fill || 'rgba(253,251,245,.94)';
    ctx.fill();
    ctx.strokeStyle = opt.stroke || 'rgba(34,34,34,.26)';
    ctx.lineWidth = dsLw(1.1);
    ctx.stroke();
    ctx.restore();
    if (label) {
      text(label, cx, cy + 0.5, {
        size: opt.size || dsVal(),
        color: opt.color || C.ink,
        weight: opt.weight || 700,
        alpha: a,
        maxWidth: w - 8
      });
    }
  }

  /* 矢印（微分＝向きの説明に使う） */
  function dsArrow(x1, y1, x2, y2, color, a, w) {
    if (a <= 0.01) return;
    var ang = Math.atan2(y2 - y1, x2 - x1), hs = Math.max(4.5, 6.5 * fx());
    dsLine(x1, y1, x2, y2, color, a, w);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - Math.cos(ang - 0.42) * hs, y2 - Math.sin(ang - 0.42) * hs);
    ctx.lineTo(x2 - Math.cos(ang + 0.42) * hs, y2 - Math.sin(ang + 0.42) * hs);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  /* 関数の折れ線（mx は x→px、my は y→py の写像） */
  function dsPlot(fn, x0, x1, n, mx, my, color, a, w, dash) {
    if (a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = color;
    ctx.lineWidth = dsLw(w);
    ctx.setLineDash(dash || []);
    ctx.lineJoin = 'round';
    ctx.beginPath();
    var started = false;
    for (var i = 0; i <= n; i++) {
      var t = x0 + (x1 - x0) * i / n;
      var px = mx(t), py = my(fn(t));
      if (!isFinite(px) || !isFinite(py)) continue;
      if (!started) { ctx.moveTo(px, py); started = true; } else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();
  }

  /* ロケット線画（厳密版 drawS5Rocket から移植。cx,cy=中心、rl=半長、ang=傾きrad） */
  function ds3StrictRocket(cx, cy, rl, ang, a) {
    if (a <= 0.01 || rl < 4) return;
    var rw = rl * 0.30;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(cx, cy);
    ctx.rotate(ang);
    ctx.strokeStyle = C.ink;
    ctx.fillStyle = '#FDFBF5';
    ctx.lineWidth = Math.max(1.6, 2 * fx());
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    /* 機体（丸いノーズ） */
    ctx.beginPath();
    ctx.moveTo(0, -rl);
    ctx.quadraticCurveTo(rw * 1.0, -rl * 0.50, rw * 0.72, rl * 0.44);
    ctx.quadraticCurveTo(0, rl * 0.6, -rw * 0.72, rl * 0.44);
    ctx.quadraticCurveTo(-rw * 1.0, -rl * 0.50, 0, -rl);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    /* 丸窓 */
    ctx.beginPath();
    ctx.arc(0, -rl * 0.30, rw * 0.36, 0, Math.PI * 2);
    ctx.stroke();
    /* 左右のシャープなフィン */
    ctx.beginPath();
    ctx.moveTo(-rw * 0.60, rl * 0.10);
    ctx.lineTo(-rw * 1.55, rl * 0.68);
    ctx.lineTo(-rw * 0.62, rl * 0.50);
    ctx.moveTo(rw * 0.60, rl * 0.10);
    ctx.lineTo(rw * 1.55, rl * 0.68);
    ctx.lineTo(rw * 0.62, rl * 0.50);
    ctx.stroke();
    /* 下部2ノズル */
    ctx.beginPath();
    ctx.moveTo(-rw * 0.30, rl * 0.56);
    ctx.lineTo(-rw * 0.36, rl * 0.78);
    ctx.moveTo(rw * 0.30, rl * 0.56);
    ctx.lineTo(rw * 0.36, rl * 0.78);
    ctx.stroke();
    ctx.restore();
  }

  /* スピードメーター（0〜60 km/h の 270° ゲージ） */
  function dsMeter(cx, cy, r, kmh, a, opt) {
    opt = opt || {};
    if (a <= 0.01 || r < 6) return;
    var a0 = Math.PI * 0.74, a1 = Math.PI * 2.26;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = 'rgba(34,34,34,.22)';
    ctx.lineWidth = dsLw(2.6);
    ctx.beginPath();
    ctx.arc(cx, cy, r, a0, a1);
    ctx.stroke();
    var i, ang, r1, r2;
    for (i = 0; i <= 6; i++) {
      ang = a0 + (a1 - a0) * (i / 6);
      r1 = r - 2 * fx();
      r2 = r - (i % 2 === 0 ? 8 : 5.5) * fx();
      dsLine(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1,
        cx + Math.cos(ang) * r2, cy + Math.sin(ang) * r2,
        'rgba(34,34,34,.4)', a, 1);
    }
    var v = clamp(kmh / 60, 0, 1);
    var na = a0 + (a1 - a0) * v;
    dsLine(cx - Math.cos(na) * r * 0.12, cy - Math.sin(na) * r * 0.12,
      cx + Math.cos(na) * (r - 7 * fx()), cy + Math.sin(na) * (r - 7 * fx()),
      C.verm, a, 2.3);
    dsDot(cx, cy, Math.max(1.6, 2.4 * fx()), C.ink, a);
    text(opt.label || (Math.round(kmh) + ' km/h'), cx, cy + r * 0.46, {
      size: opt.size || dsVal(), color: opt.color || C.ink, weight: 700, alpha: a,
      maxWidth: r * 1.9
    });
    if (opt.caption) {
      text(opt.caption, cx, cy + r * 0.46 + (opt.size || dsVal()) * 1.15, {
        size: dsAs(), color: C.light, weight: 600, alpha: a, maxWidth: r * 2.0
      });
    }
    ctx.restore();
  }

  /* ================================================================== */
  /* 状態（S に ds* を足す。resetState / resetStep で漏れなく初期化）      */
  /* ================================================================== */
  function dsResetAll() {
    for (var i = 1; i <= 6; i++) {
      S['ds' + i + 'A'] = 0;
      S['ds' + i + 'AT'] = 0;
      S['ds' + i + 'Step'] = 0;
      S['ds' + i + 'P'] = 0;
    }
    S.dsScene = 0;
    /* 体験②（値段） */
    S.dsPrice = 90;
  }

  /* シーン別アルファを全シーン分まとめて決め直す */
  function dsSceneAlphas(n) {
    for (var i = 1; i <= 6; i++) S['ds' + i + 'AT'] = (i === n) ? 1 : 0;
    S.dsScene = n;
    /* テンプレート側の既存シーン状態は使わないので、すべて消しておく */
    S.carAT = 0; S.graphAT = 0; S.parAT = 0; S.meterAT = 0;
    S.secAT = 0; S.limitAT = 0; S.pAT = 0; S.qAT = 0;
    S.tanAT = 0; S.slopeAT = 0; S.triAT = 0; S.cardAT = 0;
    S.s3AT = 0; S.s4AT = 0; S.s5AT = 0; S.s5VT = 0; S.s5RT = 0; S.s6AT = 0;
    S.iScene = 0;
    S.i1AT = 0; S.i2AT = 0; S.i3AT = 0; S.i4AT = 0; S.i5AT = 0; S.i6AT = 0;
    S.q1AT = 0; S.q2AT = 0; S.q3AT = 0; S.q4AT = 0; S.q5AT = 0; S.q6AT = 0;
  }

  /* ステップ移動時：他シーンの絵を落とし、該当シーンだけを立てる */
  function dsResetStep(st) {
    var n = st ? st.scene : 0;
    dsSceneAlphas(n);
    S.ds3T0 = S.now;
  }

  /* シーン入場（enter） */
  function dsEnter(scene, step) {
    dsSceneAlphas(scene);
    S['ds' + scene + 'Step'] = step;
    S['ds' + scene + 'P'] = 0;
    if (scene === 3 && step === 2) S.ds3T0 = S.now;
  }

  /* シーン進行（tick）: 実測音声長から得られる進捗 p があればそれを優先し、なければ経過時間 ms で補完する */
  function dsTick(scene, step, ms, p) {
    var dur = dsDurFor(scene, step);
    S['ds' + scene + 'Step'] = step;
    S['ds' + scene + 'P'] = (p != null && isFinite(p)) ? clamp(p, 0, 1) : clamp(ms / dur, 0, 1);
  }

  /* ================================================================== */
  /* Scene 1：止まった一瞬の「スピード」をどう測る？                      */
  /*   距離 f(t) = 0.9t^2 + 0.3t （t=6 秒の瞬間の速さ 11.1m/s ＝ 40km/h） */
  /* ================================================================== */
  function ds1F(t) { return 0.9 * t * t + 0.3 * t; }
  function ds1V(t) { return 1.8 * t + 0.3; }
  var DS1_TP = 6;

  function ds1Geo() {
    var pad = dsPad(), narrow = dsNarrow();
    if (narrow) {
      return {
        x: pad + 26, y: pad + 24, w: W - pad * 2 - 34, h: H * 0.38,
        px: pad, py: H * 0.60, pw: W - pad * 2, ph: H * 0.32, narrow: true
      };
    }
    return {
      x: pad + 40, y: pad + 34, w: (W - pad * 2) * 0.58, h: H * 0.68,
      px: W - pad - (W - pad * 2) * 0.30, py: pad + 44,
      pw: (W - pad * 2) * 0.30, ph: H * 0.62, narrow: false
    };
  }

  /* 導入：写真で止まった車とスピードメーター */
  function ds1DrawHook(a, p) {
    var pad = dsPad(), narrow = dsNarrow();
    var bx = pad, by = pad + (narrow ? 18 : 26);
    var bw = W - pad * 2, bh = narrow ? H * 0.50 : H * 0.54;
    /* 道路 */
    dsLine(bx, by + bh * 0.28, bx + bw, by + bh * 0.28, 'rgba(34,34,34,.30)', a, 1.2);
    dsLine(bx, by + bh * 0.92, bx + bw, by + bh * 0.92, 'rgba(34,34,34,.30)', a, 1.2);
    var i, dx;
    for (i = 0; i < 9; i++) {
      dx = bx + (bw / 9) * (i + 0.15);
      dsLine(dx, by + bh * 0.60, dx + bw / 9 * 0.5, by + bh * 0.60, 'rgba(34,34,34,.16)', a, 1.6);
    }
    /* 車（横から見た形） */
    var cx = bx + bw * (narrow ? 0.40 : 0.42), cy = by + bh * 0.78;
    var s = Math.min(bw * 0.055, bh * 0.30);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = dsLw(1.6);
    ctx.fillStyle = '#F3EFE4';
    ctx.beginPath();
    ctx.moveTo(cx - s * 2.0, cy);
    ctx.lineTo(cx - s * 1.85, cy - s * 0.62);
    ctx.lineTo(cx - s * 0.9, cy - s * 1.28);
    ctx.lineTo(cx + s * 0.75, cy - s * 1.28);
    ctx.lineTo(cx + s * 1.7, cy - s * 0.6);
    ctx.lineTo(cx + s * 2.0, cy);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#CFE0EA';
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.78, cy - s * 1.16);
    ctx.lineTo(cx - s * 0.2, cy - s * 1.16);
    ctx.lineTo(cx - s * 0.2, cy - s * 0.7);
    ctx.lineTo(cx - s * 1.05, cy - s * 0.7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + s * 0.05, cy - s * 1.16);
    ctx.lineTo(cx + s * 0.68, cy - s * 1.16);
    ctx.lineTo(cx + s * 1.02, cy - s * 0.7);
    ctx.lineTo(cx + s * 0.05, cy - s * 0.7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = C.ink;
    ctx.beginPath(); ctx.arc(cx - s * 1.15, cy, Math.max(2, s * 0.34), 0, DS_TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + s * 1.2, cy, Math.max(2, s * 0.34), 0, DS_TAU); ctx.fill();
    ctx.restore();
    /* フラッシュ（パシャッ） */
    var fl = 0.45 + 0.55 * Math.abs(Math.sin(p * Math.PI));
    var ra = a * fl, r0 = s * 2.6, r1 = s * 3.5;
    if (ra > 0.02) {
      for (i = 0; i < 8; i++) {
        var ang = (i / 8) * DS_TAU + 0.2;
        dsLine(cx + Math.cos(ang) * r0, cy - s * 0.6 + Math.sin(ang) * r0,
          cx + Math.cos(ang) * r1, cy - s * 0.6 + Math.sin(ang) * r1,
          'rgba(217,78,65,.85)', ra, 2);
      }
    }
    /* 上部ラベル（S3「時間もゼロ、進んだ距離もゼロ」p≈0.32 に合わせて出現） */
    var cap = narrow ? '時間 0秒 ／ 距離 0m' : '時間 ＝ 0秒 ／ 進んだ距離 ＝ 0m';
    dsChip(W / 2, by + (narrow ? 12 : 15), Math.min(W - pad * 2, narrow ? 210 : 340),
      dsVal() * 1.9, cap, { alpha: a * dsCue(p, 0.30, 0.42), color: C.ink, size: dsVal() });
    /* 「？」 */
    text('？', cx + s * 3.0, cy - s * 2.5, {
      size: dsTtl() * (narrow ? 1.5 : 1.9), color: C.verm, weight: 700, alpha: a, maxWidth: s * 3
    });
    /* メーター（右下。S4「メーターは40キロ」p≈0.44 に合わせて出現） */
    var mr = Math.min(W * 0.13, H * 0.20);
    dsMeter(W - pad - mr * 1.1, by + bh * 0.86, mr, 40, a * dsCue(p, 0.40, 0.52), {
      size: dsVal(), caption: narrow ? '' : 'スピードメーター'
    });
    /* 補足（S5 の結論文 p≈0.70 に合わせて出現） */
    if (!narrow) {
      text('写真の中の車はピタッと停止。でもメーターは 40km/h を指している。',
        pad + 2, H - pad - dsAs() * 1.4, {
          size: dsNote(), color: C.light, weight: 600, alpha: a * dsCue(p, 0.66, 0.78), align: 'left',
          maxWidth: W - pad * 2
        });
    }
  }

  /* 割線（平均）〜接線への収束までを共通化 */
  function ds1DrawGraph(a, h, opt) {
    opt = opt || {};
    var pad = dsPad();
    var g = ds1Geo();
    var narrow = g.narrow;
    var mx = function (t) { return g.x + g.w * clamp(t / 10, 0, 1); };
    var my = function (v) { return g.y + g.h * (1 - clamp(v / 100, 0, 1)); };

    /* 軸（狭幅は目盛りの文字を図の内側に置いて高さを節約する） */
    dsLine(g.x, g.y + g.h, g.x + g.w, g.y + g.h, 'rgba(34,34,34,.42)', a, 1.2);
    dsLine(g.x, g.y, g.x, g.y + g.h, 'rgba(34,34,34,.42)', a, 1.2);
    text('時間（秒）', g.x + g.w - (narrow ? 2 : 0),
      g.y + g.h + (narrow ? -dsAs() * 0.9 : dsAs() * 1.5), {
        size: dsAs(), color: C.light, weight: 600, alpha: a, align: 'right', maxWidth: g.w
      });
    text('距離（m）', g.x, g.y - dsAs() * 1.1, {
      size: dsAs(), color: C.light, weight: 600, alpha: a, align: 'left', maxWidth: g.w * 0.5
    });
    /* 曲線 */
    dsPlot(ds1F, 0, 10, 60, mx, my, C.indigo, a * 0.85, 2.2);

    /* P（いま）と Q（h 秒後） */
    var tp = DS1_TP, tq = tp + h;
    var pv = ds1F(tp), qv = ds1F(tq);
    var px = mx(tp), py = my(pv), qx = mx(tq), qy = my(qv);
    var secSlope = (qv - pv) / h;

    /* 段階表示（平均ステップのみ）: 枠・曲線→2点→割線と傾き計算（p≈0.38以降） */
    var prog = (opt.p != null) ? opt.p : 1;
    var pointA = opt.staged ? a * dsCue(prog, 0.15, 0.28) : a;
    var secA = opt.staged ? a * dsCue(prog, 0.38, 0.52) : a;

    /* 直角三角形：横 h 秒・縦 進んだ距離 */
    if (h > 0.02) {
      dsLine(px, py, qx, py, 'rgba(34,34,34,.35)', secA, 1.1, [3, 3]);
      dsLine(qx, py, qx, qy, 'rgba(34,34,34,.35)', secA, 1.1, [3, 3]);
      if (!narrow && h > 0.3) {
        text('h = ' + (h >= 1 ? dsFmt(h, 0) : dsFmt(h, 2)) + '秒',
          (px + qx) / 2 + dsAs() * 0.4, py + dsAs() * 2.1, {
            size: dsAs(), color: C.ink, weight: 700, alpha: secA, maxWidth: Math.abs(qx - px) + 40
          });
        text('進んだ距離', qx + dsAs() * 0.9, (py + qy) / 2 + dsAs() * 0.6, {
          size: dsAs(), color: C.ink, weight: 700, alpha: secA, align: 'left', maxWidth: g.w * 0.4
        });
      }
    }

    /* 割線（朱の太線）と接線はグラフ枠でクリップする */
    /* 画面 y は下向きなので、データの傾き → 画面の傾きは符号反転 */
    var kY = (my(0) - my(100)) / 100; /* 1 単位あたりの px（正の値） */
    var kX = (mx(1) - mx(0));
    var tanA = -secSlope * kY / kX;
    ctx.save();
    ctx.beginPath();
    ctx.rect(g.x, g.y - 1, g.w, g.h + 2);
    ctx.clip();
    dsLine(px - g.w * 0.22, py - tanA * g.w * 0.22,
      px + g.w * 0.42, py + tanA * g.w * 0.42, C.verm, secA * 0.95, 2.6);
    if (opt.showTangent) {
      var vt = ds1V(tp);
      var tanB = -vt * kY / kX;
      dsLine(px - g.w * 0.22, py - tanB * g.w * 0.22,
        px + g.w * 0.42, py + tanB * g.w * 0.42, '#B3763C', a * 0.9, 2, [6, 4]);
    }
    ctx.restore();
    /* 点 */
    dsDot(qx, qy, 4.4 * fx(), C.verm, pointA);
    dsDot(px, py, 5.2 * fx(), C.ink, pointA);
    text('P（いま）', px - dsAs() * 0.6, py - dsAs() * 1.5, {
      size: dsAs(), color: C.ink, weight: 700, alpha: pointA, align: 'right', maxWidth: g.w * 0.4
    });
    if (h > 0.05) {
      text('Q', qx + dsAs() * 0.5, qy - dsAs() * 1.1, {
        size: dsAs(), color: C.verm, weight: 700, alpha: pointA, align: 'left', maxWidth: 40
      });
    }

    /* 右（下）パネル：平均スピードと式（傾き計算の段階で出現） */
    dsPanel(g.px, g.py, g.pw, g.ph, secA, { r: 12 });
    var cy0 = g.py + (narrow ? 14 : 18);
    text(opt.caption || '割線の傾き ＝ 平均スピード', g.px + g.pw / 2, cy0, {
      size: dsAs(), color: C.light, weight: 700, alpha: secA, maxWidth: g.pw - 10
    });
    text(dsFmt(secSlope, 1) + ' m/s', g.px + g.pw / 2, cy0 + dsAs() * 1.9, {
      size: dsVal() * (narrow ? 1.25 : 1.7), color: C.verm, weight: 700, alpha: secA,
      maxWidth: g.pw - 10
    });
    text('＝ ' + dsFmt(secSlope * 3.6, 0) + ' km/h', g.px + g.pw / 2, cy0 + dsAs() * (narrow ? 3.8 : 4.4), {
      size: dsVal() * (narrow ? 1.0 : 1.05), color: C.ink, weight: 700, alpha: secA, maxWidth: g.pw - 10
    });
    if (!narrow) {
      var mr = Math.min(g.pw * 0.32, g.ph * 0.26);
      dsMeter(g.px + g.pw / 2, cy0 + dsAs() * 6.4 + mr * 0.5, mr, secSlope * 3.6, secA, {
        size: dsAs() * 1.1, caption: 'スピードメーター'
      });
      text('傾き ＝ 距離 ÷ 時間', g.px + g.pw / 2, g.py + g.ph - dsAs() * 1.4, {
        size: dsAs(), color: C.light, weight: 600, alpha: secA, maxWidth: g.pw - 12
      });
    }
    /* 見出し */
    text(opt.title || '2 秒間の平均スピード＝2 点を結ぶ線の傾き', W / 2, pad + dsAs() * 0.2, {
      size: dsTtl() * (narrow ? 0.92 : 1), color: C.ink, weight: 700, alpha: a,
      maxWidth: W - pad * 2
    });
  }

  /* 拡大すると直線に見える */
  function ds1DrawZoom(a, p) {
    var pad = dsPad(), narrow = dsNarrow();
    /* 点 P（レンズ中心）。ローカル座標 t=1.0、傾き ds1V(1.0)=2.1 */
    var TPZ = 1.0;
    var yP = ds1F(TPZ);
    var mxV = ds1V(TPZ);
    /* 縦横等倍ズーム 1→14 */
    var zoom = 1 + 13 * easeInOutCubic(clamp(p / 0.85, 0, 1));
    var titleH = dsTtl() * 1.6;
    var cx, cy, R;
    if (narrow) {
      cx = W / 2;
      R = Math.min(W * 0.36, H * 0.20);
      cy = pad + titleH + R + dsAs() * 0.4;
    } else {
      cx = W * 0.44;
      cy = H * 0.52;
      R = Math.min(W * 0.20, H * 0.33);
    }
    /* 1倍時の縦横スケール。接線の画面角 = atan(mxV*sy/sx) ≒ 41°（斜め右上がり） */
    var sx = (R * 0.82 / 1.15) * zoom;
    var sy = (R * 0.34 / 1.15) * zoom;
    var X = function (t) { return cx + (t - TPZ) * sx; };
    var Y = function (y) { return cy - (y - yP) * sy; };

    text('虫眼鏡で点 P を拡大', W / 2, pad + dsAs() * 0.3, {
      size: dsTtl() * (narrow ? 0.92 : 1), color: C.ink, weight: 700, alpha: a, maxWidth: W - pad * 2
    });

    /* 広幅：左に元のグラフ全体図＋点 P の赤枠から虫眼鏡への破線接続 */
    if (!narrow) {
      var mw = W * 0.17, mh = H * 0.34;
      var mx0 = pad, my0 = H * 0.28;
      var mmx = function (t) { return mx0 + 14 + (mw - 24) * clamp(t / 2.3, 0, 1); };
      var mmy = function (y) { return my0 + mh - 16 - (mh - 30) * clamp(y / ds1F(2.3), 0, 1); };
      text('元のグラフ', mx0 + mw / 2, my0 - dsAs() * 0.9, {
        size: dsAs(), color: C.light, weight: 700, alpha: a, maxWidth: mw
      });
      dsLine(mx0 + 10, mmy(0), mx0 + mw - 6, mmy(0), 'rgba(34,34,34,.30)', a, 1.1);
      dsLine(mmx(0), my0 + 4, mmx(0), my0 + mh - 10, 'rgba(34,34,34,.30)', a, 1.1);
      dsPlot(ds1F, 0, 2.3, 50, mmx, mmy, C.indigo, a, 2.2);
      var ppx = mmx(TPZ), ppy = mmy(yP), bh2 = Math.max(7, 9 * fx());
      ctx.save();
      ctx.globalAlpha = a;
      ctx.strokeStyle = C.verm;
      ctx.lineWidth = dsLw(2.2);
      ctx.strokeRect(ppx - bh2, ppy - bh2, bh2 * 2, bh2 * 2);
      ctx.restore();
      dsDot(ppx, ppy, 2.6 * fx(), C.verm, a);
      text('P', ppx - bh2 - 6, ppy - bh2 - 2, {
        size: dsAs(), color: C.verm, weight: 700, alpha: a, align: 'right', maxWidth: 24
      });
      /* 赤枠右側2頂点からレンズ円への厳密な接線（幾何計算による接続） */
      var tangentPt = function (px, py, isUpper) {
        var dx = px - cx, dy = py - cy;
        var d = Math.hypot(dx, dy);
        if (!(d > R)) return null;
        var base = Math.atan2(dy, dx);
        var phi = Math.acos(R / d);
        var a1 = base + phi, a2 = base - phi;
        var y1 = cy + R * Math.sin(a1), y2 = cy + R * Math.sin(a2);
        var ang = isUpper ? (y1 < y2 ? a1 : a2) : (y1 > y2 ? a1 : a2);
        return [cx + R * Math.cos(ang), cy + R * Math.sin(ang)];
      };
      var upPt = tangentPt(ppx + bh2, ppy - bh2, true);
      var loPt = tangentPt(ppx + bh2, ppy + bh2, false);
      if (upPt) dsLine(ppx + bh2, ppy - bh2, upPt[0], upPt[1], C.verm, a * 0.55, 1.4, [5, 5]);
      if (loPt) dsLine(ppx + bh2, ppy + bh2, loPt[0], loPt[1], C.verm, a * 0.55, 1.4, [5, 5]);
    }

    /* レンズ内（クリップ）：方眼 → 斜め接線 → 青い曲線 */
    var tSpan = (R * 1.35) / sx;
    var t1 = TPZ - tSpan, t2 = TPZ + tSpan;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, DS_TAU);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255,255,255,.92)';
    ctx.globalAlpha = a;
    ctx.fill();
    ctx.clip();
    ctx.globalAlpha = a;
    /* 方眼グリッド（間隔 0.25）。zoom が上がるとマスが大きくなって外へ流れる */
    var gi, gv;
    ctx.strokeStyle = 'rgba(43,91,132,.16)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (gi = -40; gi <= 40; gi++) {
      gv = TPZ + gi * 0.25;
      if (X(gv) < cx - R - 2 || X(gv) > cx + R + 2) continue;
      ctx.moveTo(X(gv), cy - R);
      ctx.lineTo(X(gv), cy + R);
    }
    for (gi = -40; gi <= 40; gi++) {
      gv = yP + gi * 0.25;
      if (Y(gv) < cy - R - 2 || Y(gv) > cy + R + 2) continue;
      ctx.moveTo(cx - R, Y(gv));
      ctx.lineTo(cx + R, Y(gv));
    }
    ctx.stroke();
    /* 斜め右上がりの赤い接線（先に描く） */
    ctx.strokeStyle = C.verm;
    ctx.lineWidth = dsLw(2.4);
    ctx.setLineDash([7 * fx(), 5 * fx()]);
    ctx.beginPath();
    ctx.moveTo(X(t1), Y(yP + mxV * (t1 - TPZ)));
    ctx.lineTo(X(t2), Y(yP + mxV * (t2 - TPZ)));
    ctx.stroke();
    ctx.setLineDash([]);
    /* 青い曲線（ds1F そのもの）。拡大するほど斜め接線に重なる */
    ctx.strokeStyle = C.indigo;
    ctx.lineWidth = dsLw(2.6);
    ctx.beginPath();
    for (var i = 0; i <= 90; i++) {
      var tx = t1 + (t2 - t1) * i / 90;
      var pxv = X(tx), pyv = Y(ds1F(tx));
      if (i === 0) ctx.moveTo(pxv, pyv); else ctx.lineTo(pxv, pyv);
    }
    ctx.stroke();
    ctx.restore();

    /* レンズの縁と持ち手 */
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = 'rgba(34,34,34,.55)';
    ctx.lineWidth = dsLw(2.4);
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, DS_TAU);
    ctx.stroke();
    ctx.restore();
    dsLine(cx + R * 0.72, cy + R * 0.72, cx + R * 1.25, cy + R * 1.25, 'rgba(34,34,34,.55)', a, dsLw(3.4));
    dsDot(cx, cy, 4 * fx(), C.ink, a);
    text('P', cx - dsAs() * 0.5, cy - dsAs() * 1.1, {
      size: dsAs(), color: C.ink, weight: 700, alpha: a, align: 'right', maxWidth: 30
    });
    text('拡大倍率 ×' + dsFmt(zoom, 0), cx, cy + R + (narrow ? dsAs() * 1.1 : R * 0.34), {
      size: dsAs(), color: C.light, weight: 700, alpha: a, maxWidth: R * 2.2
    });

    /* 説明（狭幅は下に 2 行、広幅は右にパネル） */
    if (narrow) {
      var ph = dsNote() * 3.4;
      var py = H - pad - ph;
      dsPanel(pad, py, W - pad * 2, ph, a, { r: 10 });
      text('まっすぐな斜めの直線 ＝ 接線', W / 2, py + dsNote() * 1.0, {
        size: dsNote(), color: C.ink, weight: 700, alpha: a, maxWidth: W - pad * 2 - 10
      });
      text('その傾き ＝ 一瞬のスピード（40 km/h）', W / 2, py + dsNote() * 2.4, {
        size: dsNote(), color: C.verm, weight: 700, alpha: a, maxWidth: W - pad * 2 - 10
      });
      return;
    }
    var txX = W * 0.66;
    var txW = W * 0.31;
    var ty = H * 0.34;
    dsPanel(txX, ty - 16, txW, H * 0.34, a, { r: 12 });
    text('どこまで拡大しても', txX + txW / 2, ty + dsAs() * 0.2, {
      size: dsAs(), color: C.light, weight: 600, alpha: a, maxWidth: txW - 10
    });
    text('まっすぐな斜めの直線 ＝ 接線', txX + txW / 2, ty + dsAs() * 1.9, {
      size: dsNote(), color: C.ink, weight: 700, alpha: a, maxWidth: txW - 10
    });
    text('その傾き ＝ 一瞬のスピード（40 km/h）', txX + txW / 2, ty + dsAs() * 3.6, {
      size: dsNote(), color: C.verm, weight: 700, alpha: a, maxWidth: txW - 10
    });
    text('カーブが接線にピタッと重なる', txX + txW / 2, ty + dsAs() * 5.2, {
      size: dsAs(), color: C.light, weight: 600, alpha: a, maxWidth: txW - 10
    });
  }

  /* ================================================================== */
  /* Scene 2：流行や感染症の「ピーク」を先読みする                        */
  /*   感染者数 c(t) = 240 exp(-(t-6.5)^2 / 11.52)                        */
  /* ================================================================== */
  function ds2C(t) { var d = t - 6.5; return 240 * Math.exp(-(d * d) / 11.52); }
  function ds2S(t) { var d = t - 6.5; return ds2C(t) * (-d / 5.76); }

  function ds2Geo() {
    var pad = dsPad(), narrow = dsNarrow();
    var gx = pad + (narrow ? 24 : 32);
    var gy = pad + (narrow ? 26 : 36);
    var gw = W - gx - pad - (narrow ? 4 : 10);
    var gh = H - gy - (narrow ? 74 : 96);
    return { x: gx, y: gy, w: gw, h: gh, narrow: narrow, pad: pad };
  }

  function ds2Phase(t) {
    if (t < 4.6) return 0;
    if (t < 6.0) return 1;
    if (t <= 7.0) return 2;
    return 3;
  }
  var DS2_TAGS = [
    { col: '#C0503F', txt: '勢いが加速中！' },
    { col: '#C98A2E', txt: '★ 傾きがゆるんだ＝もうすぐピーク！' },
    { col: C.verm, txt: '★ ピーク到達！' },
    { col: C.indigo, txt: '減少フェーズへ' }
  ];

  function ds2Draw(a, step, p) {
    var g = ds2Geo(), narrow = g.narrow;
    var mx = function (t) { return g.x + g.w * clamp(t / 13, 0, 1); };
    var my = function (v) { return g.y + g.h * (1 - clamp(v / 260, 0, 1)); };
    var kY = (my(0) - my(260)) / 260, kX = mx(1) - mx(0);

    dsLine(g.x, g.y + g.h, g.x + g.w, g.y + g.h, 'rgba(34,34,34,.42)', a, 1.2);
    dsLine(g.x, g.y, g.x, g.y + g.h, 'rgba(34,34,34,.42)', a, 1.2);
    text('日付', g.x + g.w, g.y + g.h + dsAs() * 1.5,
      { size: dsAs(), color: C.light, weight: 600, alpha: a, align: 'right', maxWidth: 60 });
    text('1 日の感染者数', g.x, g.y - dsAs() * 1.1,
      { size: dsAs(), color: C.light, weight: 600, alpha: a, align: 'left', maxWidth: g.w * 0.6 });
    /* 目盛（0・120・240） */
    var gv = [0, 120, 240], gi;
    for (gi = 0; gi < gv.length; gi++) {
      dsLine(g.x, my(gv[gi]), g.x + g.w, my(gv[gi]), 'rgba(34,34,34,.10)', a, 1, [2, 4]);
      if (!narrow) {
        text(String(gv[gi]), g.x - dsAs() * 0.5, my(gv[gi]),
          { size: dsAs(), color: C.light, weight: 600, alpha: a, align: 'right', maxWidth: 40 });
      }
    }
    /* 山カーブ */
    dsPlot(ds2C, 0.4, 12.6, 80, mx, my, C.indigo, a * 0.9, 2.4);

    /* 進行位置: trend は固定点、peak は p≈0.50〜0.67 の間ピーク付近を維持し、減少フェーズへは p≈0.67 以降に移る */
    var t;
    if (step === 0) t = 4.4;
    else if (p < 0.50) t = lerp(1.6, 6.5, easeInOutCubic(clamp(p / 0.50, 0, 1)));
    else if (p < 0.67) t = 6.5;
    else t = lerp(6.5, 11.4, easeInOutCubic(clamp((p - 0.67) / 0.33, 0, 1)));
    var v = ds2C(t), sl = ds2S(t), ph = ds2Phase(t);
    var col = DS2_TAGS[ph].col;

    /* 接線（グラフ枠でクリップして、タイトルや凡例へはみ出させない）
       画面 y は下向きなので傾きは符号反転する */
    var tanA = -sl * kY / kX;
    var px = mx(t), py = my(v);
    ctx.save();
    ctx.beginPath();
    ctx.rect(g.x, g.y - 1, g.w, g.h + 2);
    ctx.clip();
    /* trend では接線強調を S5「傾きを見るべき」p≈0.65〜0.75 に合わせて後ろ倒しする */
    var tanAlpha = (step === 0) ? a * dsCue(p, 0.62, 0.75) : a;
    dsLine(px - g.w * 0.30, py - tanA * g.w * 0.30,
      px + g.w * 0.30, py + tanA * g.w * 0.30, col, tanAlpha, 2.5);
    ctx.restore();
    dsDot(px, py, 5 * fx(), col, a);

    /* 高さの吹き出し（Step 2-1） */
    if (step === 0) {
      var bw = Math.min(g.w * 0.62, narrow ? 170 : 260);
      var byy = Math.max(g.y + dsVal(), py - g.h * 0.30);
      dsChip(px - bw * 0.10 + bw * 0.5, byy, bw, dsVal() * 2, '高さ：昨日より多い！',
        { alpha: a, color: C.ink, size: dsNote() });
      dsLine(px, py - 4, px, byy + dsVal() * 1.0, 'rgba(34,34,34,.35)', a, 1, [3, 3]);
      dsChip(W / 2, g.y + g.h + (narrow ? 34 : 42),
        Math.min(W - g.pad * 2, narrow ? 240 : 360), dsVal() * 2.0,
        '傾き ＝ いま増える勢い（微分）',
        { alpha: a * dsCue(p, 0.65, 0.75), color: C.verm, size: dsNote() });
    }

    /* 4 段階タグ（Step 2-2） */
    if (step === 1) {
      var tagW = Math.min(W - g.pad * 2, narrow ? 300 : 420);
      dsChip(W / 2, g.pad + dsAs() * 0.2, tagW, dsVal() * 2.1, DS2_TAGS[ph].txt,
        { alpha: a, color: col, size: dsNote() });
      /* 現在の傾き */
      text('傾き ' + dsSigned(sl, 0), W - g.pad - dsAs(), g.y - dsAs() * 1.2,
        { size: dsVal(), color: col, weight: 700, alpha: a, align: 'right', maxWidth: 110 });
      /* 凡例（4 段階） */
      var ly = g.y + g.h + (narrow ? 30 : 40);
      var i, cw = Math.min((W - g.pad * 2) / 4 - 4, 110);
      for (i = 0; i < 4; i++) {
        var cxx = g.pad + (W - g.pad * 2) * (i + 0.5) / 4;
        var lit = (i <= ph) ? 1 : 0.35;
        dsDot(cxx - cw * 0.30, ly, 3.2 * fx(), DS2_TAGS[i].col, a * lit);
        text(['急上昇', '鈍化', '頂上', '下り坂'][i], cxx - cw * 0.30 + dsAs() * 1.0, ly,
          {
            size: dsAs(), color: i === ph ? DS2_TAGS[i].col : C.light,
            weight: i === ph ? 700 : 600, alpha: a, align: 'left', maxWidth: cw * 0.9
          });
      }
      text('接線が水平になる場所＝ピーク', W / 2, ly + dsAs() * 2.0,
        { size: dsAs(), color: C.light, weight: 600, alpha: a, maxWidth: W - g.pad * 2 });
    }
    if (step === 0) {
      text('接線が水平になる場所＝ピーク', W / 2, g.y + g.h + (narrow ? 58 : 70),
        { size: dsAs(), color: C.light, weight: 600, alpha: a, maxWidth: W - g.pad * 2 });
    }
  }

  /* ================================================================== */
  /* Scene 3：風で倒れないロケットの秘密 ― 「勢い」の制御                 */
  /* ================================================================== */
  function ds3Wobble(t) {
    /* 角度だけ見て逆噴射 → 勢いが余って振動が続く（振幅一定） */
    return 28 * Math.sin(DS_TAU * t / 1.7);
  }
  function ds3Damped(t) {
    /* 勢い（微分）を読んで早めにブレーキ → 一発で収束 */
    return 28 * Math.exp(-1.55 * t) * Math.cos(DS_TAU * t / 2.6);
  }

  /* 角度グラフの共通描画 */
  function ds3Graph(x, y, w, h, fn, a, opt) {
    opt = opt || {};
    var narrow = dsNarrow();
    dsPanel(x, y, w, h, a, { r: 10 });
    var y0 = y + h / 2;
    dsLine(x + 8, y0, x + w - 8, y0, 'rgba(34,34,34,.28)', a, 1, [4, 4]);
    text('0°', x + w - 9, y0 - dsAs() * 0.9,
      { size: dsAs(), color: C.light, weight: 600, alpha: a, align: 'right', maxWidth: 40 });
    var mx = function (t) { return x + 10 + (w - 20) * clamp(t / 8, 0, 1); };
    var my = function (v) { return y0 - clamp(v / 40, -1, 1) * (h * 0.40); };
    dsPlot(fn, 0, 8, 70, mx, my, opt.color || C.indigo, a, 2.2);
    if (opt.trace != null) {
      dsPlot(fn, 0, opt.trace, 60, mx, my, opt.traceColor || C.verm, a, 2.6);
    }
    text(opt.label || '', x + w / 2, y + dsAs() * 0.9,
      { size: dsAs(), color: opt.labelColor || C.light, weight: 700, alpha: a, maxWidth: w - 12 });
    if (!narrow) {
      /* 横圧縮を防ぐため最大幅を十分に確保する（18px で約90px必要） */
      text('時間（秒）', x + w - 10, y + h - dsAs() * 0.8,
        { size: dsAs(), color: C.light, weight: 600, alpha: a, align: 'right', maxWidth: 120 });
    }
  }

  function ds3DrawWobble(a, p) {
    var pad = dsPad(), narrow = dsNarrow();
    var tt = 8 * clamp(p / 0.9, 0, 1);
    /* 導入中は直立〜小さな揺れ、S3「傾くのは…」p≈0.34 から傾きと揺れを拡大する */
    var ampScale = 0.15 + 0.85 * dsCue(p, 0.30, 0.50);
    var deg = ds3Wobble(tt) * ampScale;
    var th = deg * Math.PI / 180;
    var omDeg = 28 * (DS_TAU / 1.7) * Math.cos(DS_TAU * tt / 1.7) * ampScale;
    var om = omDeg * Math.PI / 180;
    var i;

    /* 配置（広幅：左ゲージ＋右ロケット / 狭幅：上ゲージ＋下ロケット） */
    var lx, barW, cx, cy, rl, y1, y2, noteY, headY;
    if (narrow) {
      lx = pad; barW = W - pad * 2;
      cx = W / 2; cy = H * 0.66;
      rl = Math.min(W * 0.26, H * 0.15);
      headY = pad + dsAs() * 0.9;
      y1 = H * 0.20; y2 = H * 0.32; noteY = H * 0.42;
    } else {
      lx = W * 0.055; barW = W * 0.40;
      cx = W * 0.745; cy = H * 0.50;
      rl = Math.max(30, H * 0.19);
      headY = H * 0.16;
      y1 = H * 0.34; y2 = H * 0.58; noteY = H * 0.79;
    }
    var rw = rl * 0.30;
    var vs = dsVal(), as = dsAs();
    var barH = Math.max(8, 10 * fx());

    /* ---- 左：2つの横軸ゲージバー ---- */
    text('角度だけを見る制御（✕ 勢いを読んでいない）', lx, headY,
      { size: dsTtl() * (narrow ? 0.9 : 1), weight: 700, color: C.ink, align: 'left', alpha: a, maxWidth: narrow ? W - pad * 2 : W * 0.52 });

    var degStr = (deg >= 0.05 ? '+' : '') + deg.toFixed(1) + '°';
    text('① 今の角度', lx, y1 - vs * 1.15,
      { size: as, weight: 700, color: C.indigo, align: 'left', alpha: a, maxWidth: barW * 0.62 });
    text(degStr, lx + barW, y1 - vs * 1.15,
      { size: vs, weight: 700, color: C.indigo, align: 'right', alpha: a });
    ctx.save();
    ctx.globalAlpha = a * 0.25;
    ctx.fillStyle = C.light;
    roundRectPath(lx, y1 - barH / 2, barW, barH, barH / 2);
    ctx.fill();
    ctx.globalAlpha = a * 0.65;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(lx + barW / 2, y1 - barH * 0.9);
    ctx.lineTo(lx + barW / 2, y1 + barH * 0.9);
    ctx.stroke();
    var r1 = clamp(th / 0.50, -1, 1);
    ctx.globalAlpha = a * 0.85;
    ctx.fillStyle = C.indigo;
    var b1x = r1 >= 0 ? lx + barW / 2 : lx + barW / 2 + r1 * (barW / 2);
    roundRectPath(b1x, y1 - barH / 2, Math.max(2, Math.abs(r1) * (barW / 2)), barH, barH / 2);
    ctx.fill();
    ctx.restore();

    /* ②倒れる勢いバーと結論文は S5「勢いが余って暴走」p≈0.64〜0.74 に合わせて出現する */
    var omA = a * dsCue(p, 0.64, 0.74);
    var omStr = (omDeg >= 0.5 ? '+' : '') + omDeg.toFixed(0) + ' °/秒';
    text('② 倒れる勢い（微分）', lx, y2 - vs * 1.15,
      { size: as, weight: 700, color: C.verm, align: 'left', alpha: omA, maxWidth: barW * 0.66 });
    text(omStr, lx + barW, y2 - vs * 1.15,
      { size: vs, weight: 700, color: C.verm, align: 'right', alpha: omA });
    ctx.save();
    ctx.globalAlpha = omA * 0.25;
    ctx.fillStyle = C.light;
    roundRectPath(lx, y2 - barH / 2, barW, barH, barH / 2);
    ctx.fill();
    ctx.globalAlpha = omA * 0.65;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(lx + barW / 2, y2 - barH * 0.9);
    ctx.lineTo(lx + barW / 2, y2 + barH * 0.9);
    ctx.stroke();
    var r2 = clamp(om / 1.85, -1, 1);
    ctx.globalAlpha = omA * 0.9;
    ctx.fillStyle = C.verm;
    var b2x = r2 >= 0 ? lx + barW / 2 : lx + barW / 2 + r2 * (barW / 2);
    roundRectPath(b2x, y2 - barH / 2, Math.max(2, Math.abs(r2) * (barW / 2)), barH, barH / 2);
    ctx.fill();
    ctx.restore();

    text('→ 角度だけ見て逆噴射 → 勢いが余って左右に暴走', lx, noteY,
      { size: vs, weight: 700, color: C.verm, alpha: omA, align: 'left', maxWidth: narrow ? W - pad * 2 : W * 0.50 });

    /* ---- 右：ロケット本体と角度・勢いの可視化 ---- */
    ctx.save();
    ctx.globalAlpha = a * 0.55;
    ctx.strokeStyle = C.light;
    ctx.lineWidth = 1.1;
    ctx.setLineDash([3, 4]);
    ctx.beginPath();
    ctx.moveTo(cx, cy - rl * 1.45);
    ctx.lineTo(cx, cy + rl * 1.4);
    ctx.stroke();
    ctx.restore();

    if (Math.abs(th) > 0.015) {
      ctx.save();
      ctx.globalAlpha = a * 0.85;
      ctx.strokeStyle = C.indigo;
      ctx.lineWidth = Math.max(1.5, 1.8 * fx());
      ctx.beginPath();
      ctx.arc(cx, cy, rl * 1.08, -Math.PI / 2, -Math.PI / 2 + th, th < 0);
      ctx.stroke();
      ctx.restore();
    }

    if (Math.abs(om) > 0.04) {
      var tipX = cx + Math.sin(th) * (rl * 1.24);
      var tipY = cy - Math.cos(th) * (rl * 1.24);
      var tanX = Math.cos(th), tanY = Math.sin(th);
      var vLen = clamp(Math.abs(om) * rl * 0.58, 12, rl * 0.65);
      var dir = om >= 0 ? 1 : -1;
      dsArrow(tipX, tipY, tipX + tanX * dir * vLen, tipY + tanY * dir * vLen,
        C.verm, omA * 0.95, Math.max(1.8, 2.2 * fx()));
      text('倒れる勢い', clamp(tipX + tanX * dir * (vLen * 0.5), W * 0.06, W * 0.92),
        Math.max(as * 1.2, tipY - as * 1.25),
        { size: as, weight: 700, color: C.verm, alpha: omA * 0.9, maxWidth: 110 });
    }

    /* 横向き噴射：角度だけを見て逆噴射するので、側は th の符号だけで決める */
    var jetSide = th >= 0 ? 1 : -1;
    var axX = Math.sin(th), axY = -Math.cos(th);
    var nx = -jetSide * Math.cos(th), ny = -jetSide * Math.sin(th);
    var jbx = cx + axX * (-rl * 0.28) + nx * (rw * 0.85);
    var jby = cy + axY * (-rl * 0.28) + ny * (rw * 0.85);
    var jetA = 0.35 + 0.65 * clamp(Math.abs(th) / 0.30, 0, 1);
    for (i = 0; i < 5; i++) {
      var d = rw * (0.55 + i * 0.62);
      ctx.save();
      ctx.globalAlpha = a * jetA * (1 - i * 0.17);
      ctx.fillStyle = C.verm;
      ctx.beginPath();
      ctx.arc(jbx + nx * d, jby + ny * d, Math.max(1.5, (2.6 - i * 0.34) * fx()), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ds3StrictRocket(cx, cy, rl, th, a);
  }

  function ds3DrawBrake(a, p) {
    var pad = dsPad(), narrow = dsNarrow();
    var top = pad + (narrow ? 22 : 30);
    var tt = 8 * clamp(p / 0.9, 0, 1);
    var gap = narrow ? 10 : 18;
    if (narrow) {
      var bh = (H * 0.30);
      ds3Graph(pad, top, W - pad * 2, bh, ds3Wobble, a, {
        label: '✕ 角度だけ見る制御', labelColor: C.verm, trace: tt, traceColor: C.verm
      });
      ds3Graph(pad, top + bh + gap, W - pad * 2, bh, ds3Damped, a, {
        label: '✓ 角度＋勢い（微分）でブレーキ', labelColor: '#2E7D4F',
        color: C.indigo, trace: tt, traceColor: '#2E7D4F'
      });
      /* 結論チップは S3「立て直し効果」p≈0.52〜0.65 に合わせてフェードインする */
      dsChip(W / 2, H - pad - 6, W - pad * 2, dsVal() * 1.9,
        '垂直手前で早めにブレーキ → ピタッと静止',
        { alpha: a * dsCue(p, 0.52, 0.65), color: '#2E7D4F', size: dsNote() });
      return;
    }
    var pw = (W - pad * 2 - gap) / 2;
    var ph = H - top - 148;
    ds3Graph(pad, top, pw, ph, ds3Wobble, a, {
      label: '✕ 角度だけ見る制御', labelColor: C.verm, trace: tt, traceColor: C.verm
    });
    ds3Graph(pad + pw + gap, top, pw, ph, ds3Damped, a, {
      label: '✓ 角度＋勢い（微分）', labelColor: '#2E7D4F', trace: tt, traceColor: '#2E7D4F'
    });
    /* ゲージ（角度・動く勢い） */
    var gy2 = top + ph + dsVal() * 2.2;
    var gw2 = pw * 0.86;
    var angN = clamp(Math.abs(ds3Damped(tt)) / 40, 0, 1);
    var spd = (ds3Damped(tt + 0.06) - ds3Damped(tt - 0.06)) / 0.12;
    var spdN = clamp(Math.abs(spd) / 60, 0, 1);
    var gauges = [
      { cx: pad + pw / 2, label: '角度', v: angN, col: C.indigo },
      { cx: pad + pw + gap + pw / 2, label: '動く勢い（微分）', v: spdN, col: C.verm }
    ];
    for (var i = 0; i < gauges.length; i++) {
      var gg = gauges[i];
      text(gg.label, gg.cx, gy2 - dsAs() * 0.2,
        { size: dsAs(), color: C.light, weight: 700, alpha: a, maxWidth: gw2 });
      roundRectPath(gg.cx - gw2 / 2, gy2 + dsAs() * 0.7, gw2, Math.max(6, dsAs() * 0.8), 4);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = 'rgba(34,34,34,.10)';
      ctx.fill();
      ctx.restore();
      roundRectPath(gg.cx - gw2 / 2, gy2 + dsAs() * 0.7, Math.max(2, gw2 * gg.v), Math.max(6, dsAs() * 0.8), 4);
      ctx.save();
      ctx.globalAlpha = a * 0.85;
      ctx.fillStyle = gg.col;
      ctx.fill();
      ctx.restore();
    }
    dsChip(W / 2, gy2 + dsVal() * 3.0, Math.min(W - pad * 2, 420), dsVal() * 2.0,
      '勢いを読んで早めにブレーキ → ピタッと立つ！',
      { alpha: a * dsCue(p, 0.52, 0.65), color: '#2E7D4F', size: dsNote() });
  }

  /* ================================================================== */
  /* Scene 4：「一番得する答え」を一発で見つける                          */
  /*   f(x) = 120 - (x-120)^2/50 （値段 60〜180 円、利益 万円）           */
  /* ================================================================== */
  function ds4P(x) { return 120 - (x - 120) * (x - 120) / 50; }
  function ds4Slope(x) { return -(x - 120) / 25; }

  function ds4Geo() {
    var pad = dsPad(), narrow = dsNarrow();
    /* グラフ上端に軸ラベル（利益／値段）が入る高さを確保し、見出しと重ねない */
    if (narrow) {
      return {
        x: pad + 26, y: pad + 52, w: W - pad * 2 - 34, h: H * 0.345,
        px: pad, py: H * 0.66, pw: W - pad * 2, ph: H * 0.28, narrow: true
      };
    }
    return {
      x: pad + 40, y: pad + 64, w: (W - pad * 2) * 0.58, h: H * 0.68,
      px: W - pad - (W - pad * 2) * 0.30, py: pad + 44,
      pw: (W - pad * 2) * 0.30, ph: H * 0.68, narrow: false
    };
  }

  function ds4DrawCurve(g, a) {
    var mx = function (x) { return g.x + g.w * clamp((x - 60) / 120, 0, 1); };
    var my = function (v) { return g.y + g.h * (1 - clamp((v - 30) / 100, 0, 1)); };
    dsLine(g.x, g.y + g.h, g.x + g.w, g.y + g.h, 'rgba(34,34,34,.42)', a, 1.2);
    dsLine(g.x, g.y, g.x, g.y + g.h, 'rgba(34,34,34,.42)', a, 1.2);
    text('利益（万円）', g.x, g.y - dsAs() * 1.1,
      { size: dsAs(), color: C.light, weight: 600, alpha: a, align: 'left', maxWidth: g.w * 0.4 });
    text('値段（円）', g.x + g.w, g.y - dsAs() * 1.1,
      { size: dsAs(), color: C.light, weight: 600, alpha: a, align: 'right', maxWidth: g.w * 0.4 });
    /* 60 / 120 / 180 の目盛 */
    var ticks = [60, 120, 180], i;
    for (i = 0; i < ticks.length; i++) {
      dsLine(mx(ticks[i]), g.y + g.h, mx(ticks[i]), g.y + g.h + 3, 'rgba(34,34,34,.4)', a, 1);
      text(String(ticks[i]), mx(ticks[i]), g.y + g.h + dsAs() * 1.4,
        { size: dsAs(), color: C.light, weight: 600, alpha: a, maxWidth: 60 });
    }
    dsPlot(ds4P, 60, 180, 70, mx, my, C.indigo, a * 0.9, 2.4);
    return { mx: mx, my: my, w: g.w, h: g.h, x: g.x, y: g.y };
  }

  function ds4Tangent(geo, x, a, col, w) {
    var v = ds4P(x), sl = ds4Slope(x);
    /* 値段 120 円分が geo.w px、利益 100 万円分が geo.h px。
       画面 y は下向きなので、データの傾きは符号反転して描く */
    var kY = geo.h / 100, kX = geo.w / 120;
    var tanA = -sl * kY / kX;
    var px = geo.mx(x), py = geo.my(v);
    var halfW = geo.w * 0.20;
    ctx.save();
    ctx.beginPath();
    ctx.rect(geo.x, geo.y - 1, geo.w, geo.h + 2);
    ctx.clip();
    dsLine(px - halfW, py - tanA * halfW,
      px + halfW, py + tanA * halfW, col || C.verm, a, w || 2.5);
    ctx.restore();
    return { px: px, py: py, v: v, sl: sl };
  }

  function ds4DrawInfo(g, a, x, big) {
    var v = ds4P(x), sl = ds4Slope(x);
    var near = Math.abs(x - 120) <= 2;
    dsPanel(g.px, g.py, g.pw, g.ph, a, { r: 12 });
    var cx = g.px + g.pw / 2;
    /* 狭幅は 3 行に圧縮（値段／傾き／利益＋クリア表示） */
    if (g.narrow) {
      text('値段 ' + Math.round(x) + ' 円 ／ 利益 ' + Math.round(v) + ' 万円', cx, g.py + dsNote() * 1.1, {
        size: dsNote(), color: C.ink, weight: 700, alpha: a, maxWidth: g.pw - 10
      });
      text('接線の傾き ' + dsSigned(sl, 1), cx, g.py + dsNote() * 2.6, {
        size: dsVal() * 1.15,
        color: near ? '#2E7D4F' : (sl > 0 ? C.indigo : C.verm),
        weight: 700, alpha: a, maxWidth: g.pw - 10
      });
      if (near) {
        text('★ 傾き 0・最大利益！', cx, g.py + dsNote() * 4.3, {
          size: dsNote(), color: '#2E7D4F', weight: 700, alpha: a, maxWidth: g.pw - 10
        });
      }
      return near;
    }
    var y = g.py + 18;
    text('現在の値段', cx, y, { size: dsAs(), color: C.light, weight: 600, alpha: a, maxWidth: g.pw - 10 });
    text(Math.round(x) + ' 円', cx, y + dsAs() * 1.7,
      { size: dsVal() * 1.2, color: C.ink, weight: 700, alpha: a, maxWidth: g.pw - 10 });
    y += dsAs() * 3.8;
    text('傾き', cx, y, { size: dsAs(), color: C.light, weight: 600, alpha: a, maxWidth: g.pw - 10 });
    text(dsSigned(sl, 1), cx, y + dsAs() * (big ? 1.9 : 1.6), {
      size: dsVal() * (big ? 1.9 : 1.3),
      color: near ? '#2E7D4F' : (sl > 0 ? C.indigo : C.verm),
      weight: 700, alpha: a, maxWidth: g.pw - 10
    });
    var y2 = y + dsAs() * (big ? 4.2 : 3.4);
    text('利益', cx, y2, { size: dsAs(), color: C.light, weight: 600, alpha: a, maxWidth: g.pw - 10 });
    text(Math.round(v) + ' 万円', cx, y2 + dsAs() * (big ? 1.9 : 1.6), {
      size: dsVal() * (big ? 1.7 : 1.25),
      color: C.ink, weight: 700, alpha: a, maxWidth: g.pw - 10
    });
    if (near) {
      var cyy = g.py + g.ph - dsVal() * 1.4;
      dsChip(cx, cyy, Math.min(g.pw - 12, 240), dsVal() * 1.9,
        '★ 傾き 0・最大利益！', { alpha: a, color: '#2E7D4F', size: dsNote() });
    }
    return near;
  }

  function ds4DrawHill(a, p) {
    var g = ds4Geo();
    var geo = ds4DrawCurve(g, a);
    var pad = dsPad();
    /* 3 つのゾーン */
    var yb = g.y + g.h - dsAs() * 1.2;
    /* ゾーンラベルは S2「安い／高い」p≈0.30〜、頂点チップは S3「山形」p≈0.66〜0.82 に合わせる */
    text('安すぎ＝儲け少ない', geo.mx(78), yb, {
      size: dsAs(), color: C.light, weight: 700, alpha: a * dsCue(p, 0.30, 0.42),
      maxWidth: g.w * 0.4
    });
    text('高すぎ＝売れない', geo.mx(162), yb, {
      size: dsAs(), color: C.light, weight: 700, alpha: a * dsCue(p, 0.30, 0.42),
      maxWidth: g.w * 0.4
    });
    var apex = dsCue(p, 0.66, 0.82);
    dsDot(geo.mx(120), geo.my(ds4P(120)), 5 * fx(), C.verm, a * apex);
    dsChip(geo.mx(120), geo.my(ds4P(120)) + (g.narrow ? dsAs() * 2.6 : -dsAs() * 2.6),
      Math.min(g.w * 0.7, 220), dsVal() * 1.9, 'ベストな値段はここ！',
      { alpha: a * apex, color: C.verm, size: dsNote() });
    text('値段と利益は「山」の形', W / 2, pad + dsAs() * 0.2, {
      size: dsTtl() * (g.narrow ? 0.92 : 1), color: C.ink, weight: 700, alpha: a, maxWidth: W - pad * 2
    });
  }

  function ds4DrawZero(a, p) {
    var g = ds4Geo(), pad = dsPad();
    var geo = ds4DrawCurve(g, a);
    var x = lerp(72, 168, easeInOutCubic(p));
    var r = ds4Tangent(geo, x, a, C.verm, 2.6);
    dsDot(r.px, r.py, 5 * fx(), C.verm, a);
    var near = Math.abs(x - 120) <= 3;
    text('傾き ' + dsSigned(r.sl, 1), W / 2, pad + dsAs() * 0.2, {
      size: dsTtl() * (g.narrow ? 0.92 : 1),
      color: near ? C.verm : C.ink, weight: 700, alpha: a, maxWidth: W - pad * 2
    });
    /* 頂上の強調（S4「頂点ゼロ」p≈0.49〜に合わせる） */
    var apexA = a * dsCue(p, 0.49, 0.62);
    dsDot(geo.mx(120), geo.my(ds4P(120)), 7 * fx(), 'rgba(217,78,65,.45)', apexA);
    dsDot(geo.mx(120), geo.my(ds4P(120)), 3.6 * fx(), C.verm, apexA);
    /* 下の余白に合わせて 2 段を配置（狭いときは補足文を省く） */
    var chipY = H - pad - dsVal() * 1.0;
    var txtY = chipY - dsVal() * 2.3;
    if (txtY > g.y + g.h + dsAs() * 1.3) {
      /* 凡例は S3「傾き±」p≈0.34〜に合わせて出現する */
      text('上り＝＋／下り＝−／てっぺん＝0', W / 2, txtY,
        { size: dsAs(), color: C.light, weight: 600, alpha: a * dsCue(p, 0.34, 0.46), maxWidth: W - pad * 2 });
    }
    dsChip(W / 2, chipY, Math.min(W - pad * 2, 340), dsVal() * 2.1,
      '傾き ＝ 0 → 利益が最大！',
      { alpha: a * dsCue(p, 0.5, 0.85), color: C.verm, size: dsNote() });
  }

  function ds4DrawPlay(a) {
    var g = ds4Geo(), pad = dsPad();
    var geo = ds4DrawCurve(g, a);
    var x = clamp(S.dsPrice, 60, 180);
    var r = ds4Tangent(geo, x, a, C.verm, 2.8);
    dsDot(r.px, r.py, 5.6 * fx(), C.verm, a);
    dsLine(r.px, r.py, r.px, g.y + g.h, 'rgba(34,34,34,.20)', a, 1, [3, 3]);
    ds4DrawInfo(g, a, x, true);
    text('値段を動かして、接線が水平になる場所を探そう', W / 2, pad + dsAs() * 0.2, {
      size: dsTtl() * (g.narrow ? 0.86 : 0.95), color: C.ink, weight: 700, alpha: a,
      maxWidth: W - pad * 2
    });
  }

  /* ================================================================== */
  /* Scene 5：霧の中で AI が賢くなる仕組み                                */
  /* ================================================================== */
  function ds5Err(x) {
    var d = x - 0.56;
    return 0.90 + 1.35 * d * d;
  }
  function ds5Slope(x) {
    return 2.70 * (x - 0.56);
  }

  function ds5Geo() {
    var pad = dsPad(), narrow = dsNarrow();
    var top = pad + (narrow ? 34 : 66);
    var h = H - top - pad - (narrow ? 8 : 14);
    return {
      x: pad + 12, y: top, w: W - pad * 2 - 24, h: h,
      knobsY: pad + (narrow ? 13 : 20), narrow: narrow, pad: pad
    };
  }

  function ds5TerrainMap(g) {
    var mx = function (x) { return g.x + g.w * clamp(x, 0, 1); };
    var my = function (e) {
      /* 誤差 0.88（谷底）〜 1.46（左右の高い場所）を上下いっぱいに割り当てる */
      return g.y + g.h * (1 - clamp((e - 0.88) / 0.58, 0, 1) * 0.98) - g.h * 0.01;
    };
    return { mx: mx, my: my };
  }

  function ds5Knobs(g, a) {
    var n = g.narrow ? 6 : 9, i;
    var kw = Math.min(g.w / n, 46);
    var total = kw * n;
    var x0 = W / 2 - total / 2;
    for (i = 0; i < n; i++) {
      var cx = x0 + kw * (i + 0.5), cy = g.knobsY, r = Math.min(kw * 0.32, dsAs() * 1.6);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.strokeStyle = 'rgba(34,34,34,.45)';
      ctx.lineWidth = dsLw(1.2);
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, DS_TAU);
      ctx.stroke();
      ctx.beginPath();
      var ang = -Math.PI * 0.75 + (i * 0.9) % (Math.PI * 1.5);
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(ang) * r * 0.86, cy + Math.sin(ang) * r * 0.86);
      ctx.stroke();
      ctx.restore();
    }
    if (g.narrow) return;
    text('何億個もの設定ツマミ', W / 2, g.knobsY + dsAs() * 2.0,
      { size: dsAs(), color: C.light, weight: 600, alpha: a, maxWidth: W * 0.7 });
  }

  /* 霧（AI の足元だけ晴れている）。放射グラデ 1 枚で滑らかにかける */
  function ds5Fog(g, a, aiX, aiY, strength) {
    if (strength <= 0.02) return;
    var s = clamp(strength, 0, 1);
    var R = Math.max(g.w, g.h) * 0.95;
    ctx.save();
    ctx.globalAlpha = a;
    var rg = ctx.createRadialGradient(aiX, aiY, R * 0.03, aiX, aiY, R * 0.62);
    rg.addColorStop(0, 'rgba(247,244,236,0)');
    rg.addColorStop(0.30, 'rgba(247,244,236,' + (0.42 * s).toFixed(3) + ')');
    rg.addColorStop(0.62, 'rgba(247,244,236,' + (0.80 * s).toFixed(3) + ')');
    rg.addColorStop(1, 'rgba(247,244,236,' + (0.90 * s).toFixed(3) + ')');
    ctx.fillStyle = rg;
    ctx.fillRect(g.x - 6, g.y - 6, g.w + 12, g.h + 12);
    ctx.restore();
  }

  /* AI アイコン（丸頭＋体） */
  function ds5AI(x, y, s, a) {
    if (a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = dsLw(1.4);
    ctx.fillStyle = '#E8EEF3';
    roundRectPath(x - s * 0.7, y - s * 1.5, s * 1.4, s * 1.1, s * 0.35);
    ctx.fill();
    ctx.stroke();
    dsDot(x - s * 0.28, y - s * 1.0, Math.max(1.2, s * 0.12), C.ink, a);
    dsDot(x + s * 0.28, y - s * 1.0, Math.max(1.2, s * 0.12), C.ink, a);
    dsLine(x - s * 0.2, y - s * 0.62, x + s * 0.2, y - s * 0.62, 'rgba(34,34,34,.5)', a, 1.2);
    ctx.beginPath();
    ctx.moveTo(x, y - s * 0.4);
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.restore();
  }

  function ds5DrawFog(a, p) {
    var g = ds5Geo(), m = ds5TerrainMap(g);
    /* ツマミは S2 p≈0.18〜に合わせて出現する */
    ds5Knobs(g, a * dsCue(p, 0.18, 0.30));
    /* 地形（谷の形が分かるように少し濃く） */
    dsPlot(ds5Err, 0.02, 0.98, 90, m.mx, m.my, C.indigo, a * 0.95, 2.6);
    var aiX = m.mx(0.22), aiY = m.my(ds5Err(0.22));
    ds5AI(aiX, aiY, Math.min(16 * fx(), g.h * 0.20), a);
    ds5Fog(g, a, aiX, aiY - g.h * 0.06, 0.95);
    /* 霧の説明（S4「霧で見えない」p≈0.62〜0.76 に合わせて出現する） */
    dsChip(W / 2, g.y + dsVal() * 1.9, Math.min(g.w * 0.9, 300), dsVal() * 1.9,
      '霧で全体の地形が見えない', { alpha: a * dsCue(p, 0.62, 0.76), color: C.ink, size: dsNote() });
    text('誤差の地形', g.x + g.w, g.y + dsAs() * 1.2,
      { size: dsAs(), color: C.light, weight: 600, alpha: a * 0.9, align: 'right', maxWidth: g.w * 0.4 });
  }

  function ds5DrawDown(a, p) {
    var g = ds5Geo(), m = ds5TerrainMap(g);
    dsPlot(ds5Err, 0.02, 0.98, 90, m.mx, m.my, C.indigo, a * 0.95, 2.6);
    /* 降りていく足取り（12 歩） */
    var x = 0.14, i, steps = [], sl;
    steps.push(x);
    for (i = 0; i < 11; i++) {
      sl = ds5Slope(x);
      x = clamp(x - sl * 0.11, 0.02, 0.98);
      steps.push(x);
    }
    /* 降下は S3「一歩ずつ下る」p≈0.32〜開始し p≈0.76 で完了する（S2 中は開始地点で傾き矢印を見せる） */
    var dp = dsCue(p, 0.32, 0.76);
    var k = dp * (steps.length - 1);
    var cur = Math.min(steps.length - 1, Math.floor(k));
    var frac = k - Math.floor(k);
    var px = lerp(steps[cur], steps[Math.min(steps.length - 1, cur + 1)], easeInOutCubic(frac));
    var py = m.my(ds5Err(px));
    /* 足跡 */
    for (i = 0; i <= cur; i++) {
      dsDot(m.mx(steps[i]), m.my(ds5Err(steps[i])), 3.2 * fx(), 'rgba(43,91,132,.55)', a);
    }
    /* 現在地の接線（ピクセル座標から厳密に計算し、谷底では水平になる） */
    var eps = 0.002;
    var dX = m.mx(px + eps) - m.mx(px - eps);
    var dY = m.my(ds5Err(px + eps)) - m.my(ds5Err(px - eps));
    var tLen = Math.hypot(dX, dY) || 1;
    var ux = dX / tLen, uy = dY / tLen;
    var seg = Math.min(g.w * 0.11, 90 * fx());
    dsLine(m.mx(px) - ux * seg, py - uy * seg, m.mx(px) + ux * seg, py + uy * seg, C.verm, a, 2.8);
    ds5AI(m.mx(px), py, Math.min(16 * fx(), g.h * 0.20), a);
    /* 霧は少しずつ晴れる */
    ds5Fog(g, a, m.mx(px), py - g.h * 0.06, 0.88 - 0.74 * dp);
    if (p > 0.72) {
      var ca = a * dsCue(p, 0.72, 0.92);
      dsChip(W / 2, g.y + dsAs() * 1.6, Math.min(g.w * 0.94, 330), dsVal() * 2.1,
        '傾き 0 ＝ 誤差最小！学習完了', { alpha: ca, color: '#2E7D4F', size: dsNote() });
    }
    text('足元の傾きだけを頼りに一歩ずつ', W / 2, g.y - dsAs() * 0.8,
      { size: dsAs(), color: C.light, weight: 600, alpha: a, maxWidth: g.w });
  }

  var DS5_TRACKS = null;
  function ds5Tracks() {
    if (DS5_TRACKS) return DS5_TRACKS;
    var small = [], big = [], good = [], i, x, v, sl;
    x = 0.14;
    for (i = 0; i < 26; i++) { small.push(x); x += 0.006; }
    x = 0.16; v = 0.34;
    for (i = 0; i < 26; i++) {
      big.push(x);
      x += v;
      if (x > 0.92) { x = 0.92; v = -Math.abs(v); }
      if (x < 0.08) { x = 0.08; v = Math.abs(v); }
    }
    x = 0.16;
    for (i = 0; i < 26; i++) {
      good.push(x);
      sl = ds5Slope(x);
      x = clamp(x - sl * 0.10, 0.02, 0.98);
    }
    DS5_TRACKS = { small: small, big: big, good: good };
    return DS5_TRACKS;
  }

  /* 3 つのミニ谷（歩幅の比較）。top はパネル上端をそのまま受け取る */
  function ds5MiniValley(x0, top, w, h, track, label, ok, a, idx) {
    dsPanel(x0, top, w, h, a, { r: 10 });
    dsLine(x0 + 6, top + h - 6, x0 + w - 6, top + h - 6, 'rgba(34,34,34,.20)', a, 1);
    var mx = function (x) { return x0 + 8 + (w - 16) * clamp(x, 0, 1); };
    var my = function (e) {
      var base = top + h - 8;
      return base - clamp((e - 0.88) / 0.52, 0, 1) * (h - 32) * 0.82;
    };
    dsPlot(ds5Err, 0.05, 0.95, 40, mx, my, 'rgba(43,91,132,.55)', a, 1.6);
    var t = (S.now / 1000 + idx * 0.7) % 4.4;
    var n = Math.min(track.length - 1, Math.floor(t / 4.4 * track.length));
    var bx = mx(track[n]), byv = my(ds5Err(track[n]));
    dsDot(bx, byv, 3.6 * fx(), ok ? '#2E7D4F' : C.verm, a);
    text(label, x0 + w / 2, top + dsAs() * 0.95,
      { size: dsAs(), color: ok ? '#2E7D4F' : C.verm, weight: 700, alpha: a, maxWidth: w - 8 });
    text(ok ? '✓ 傾き 0 へ着地' : '✕ ' + (idx === 0 ? 'たどり着けない' : '飛び越えて暴走'),
      x0 + w / 2, top + h - dsAs() * 0.9,
      { size: dsAs(), color: ok ? '#2E7D4F' : C.light, weight: 600, alpha: a, maxWidth: w - 8 });
  }

  function ds5DrawStep(a, p) {
    var g = ds5Geo(), pad = dsPad();
    var narrow = g.narrow;
    var tr = ds5Tracks();
    var top = pad + (narrow ? 22 : 30);
    text('一歩の大きさ（歩幅）の決め方', W / 2, top,
      { size: dsTtl() * (narrow ? 0.86 : 0.95), color: C.ink, weight: 700, alpha: a, maxWidth: W - pad * 2 });
    var gap = narrow ? 6 : 14;
    var cols = 3;
    var cw = (W - pad * 2 - gap * (cols - 1)) / cols;
    var panelTop = top + dsAs() * 1.9;
    var panelH = H - pad - panelTop;
    var i;
    var labels = narrow ? ['小', '大', '最適'] : ['歩幅が小さすぎ', '歩幅が大きすぎ', 'ちょうどいい'];
    var tracks = [tr.small, tr.big, tr.good];
    /* 語り順に段階表示する: ①小さすぎ S3 p≈0.21〜 → ②大きすぎ S4 p≈0.35〜 → ③最適・着地 S5 p≈0.58〜 */
    var cueStarts = [0.21, 0.35, 0.58];
    for (i = 0; i < cols; i++) {
      var trackA = a * dsCue(p, cueStarts[i], cueStarts[i] + 0.14);
      ds5MiniValley(pad + (cw + gap) * i, panelTop, cw, panelH, tracks[i], labels[i], i === 2, trackA, i);
    }
  }

  /* ================================================================== */
  /* Scene 6：変わり続ける世界を読むレンズ（まとめ）                      */
  /* ================================================================== */
  function ds6CurveIcon(cx, cy, s, a, prog) {
    if (a <= 0.01) return;
    var mx = function (t) { return cx + (t - 0.5) * s * 2.0; };
    var my = function (v) { return cy + s * 0.9 - v * s * 1.8; };
    dsPlot(function (t) { return 0.28 + 0.9 * (t - 0.5) * (t - 0.5) * 1.1; }, 0, 1, 40,
      mx, my, C.indigo, a, 2.4);
    /* 接線（傾き） */
    var tx = 0.5 + 0.28 * (prog - 0.5) * 2;
    var tv = 0.28 + 0.9 * (tx - 0.5) * (tx - 0.5) * 1.1;
    var sl = 0.9 * 1.1 * 2 * (tx - 0.5);
    var kY = (my(0) - my(1)), kX = (mx(1) - mx(0));
    var tanA = -sl * kY / kX;
    dsLine(mx(tx) - s * 0.8, my(tv) - tanA * s * 0.8,
      mx(tx) + s * 0.8, my(tv) + tanA * s * 0.8, C.verm, a, 2.4);
    dsDot(mx(tx), my(tv), 4 * fx(), C.verm, a);
  }

  function ds6Cards(a, p) {
    var pad = dsPad(), narrow = dsNarrow();
    var cards = [
      { t: '流行ピークの先読み', s: '傾きが緩む＝もうすぐ頂上', c: C.verm },
      { t: 'ロケット・ドローンの姿勢制御', s: '勢いを読んで早めにブレーキ', c: C.indigo },
      { t: '一番得する値段＝最大利益', s: '傾き 0 の場所がベスト', c: '#C98A2E' },
      { t: 'AI の学習：誤差最小の谷底', s: '傾き 0 へ一歩ずつ下る', c: '#2E7D4F' }
    ];
    var i, box;
    if (narrow) {
      var top = H * 0.34;
      var gap = 6;
      var cw = (W - pad * 2 - gap) / 2;
      var chh = (H - pad - top - gap) / 2;
      ds6CurveIcon(W / 2, H * 0.16, Math.min(W * 0.11, H * 0.10), a, p);
      text('傾き ＝ その瞬間の勢い', W / 2, H * 0.28,
        { size: dsNote(), color: C.ink, weight: 700, alpha: a, maxWidth: W - pad * 2 });
      for (i = 0; i < 4; i++) {
        box = {
          x: pad + (cw + gap) * (i % 2), y: top + (chh + gap) * Math.floor(i / 2),
          w: cw, h: chh
        };
        /* 4応用の列挙 S2 p≈0.289〜に合わせ、カード出現を 0.28+i*0.11 付近へ後ろ倒しする */
        ds6Card(box, cards[i], a * dsCue(p, 0.28 + i * 0.11, 0.46 + i * 0.11), true);
      }
      return;
    }
    var lx = pad, ly = pad + 24, lwid = (W - pad * 2) * 0.30, lh = H - pad * 2 - 8;
    dsPanel(lx, ly, lwid, lh, a, { r: 14 });
    ds6CurveIcon(lx + lwid / 2, ly + lh * 0.38, Math.min(lwid * 0.32, lh * 0.16), a, p);
    text('微分 ＝ その瞬間の傾き', lx + lwid / 2, ly + lh * 0.72,
      { size: dsVal(), color: C.ink, weight: 700, alpha: a, maxWidth: lwid - 14 });
    text('変化の勢いを読むレンズ', lx + lwid / 2, ly + lh * 0.84,
      { size: dsAs(), color: C.light, weight: 600, alpha: a, maxWidth: lwid - 14 });
    var gx = lx + lwid + (W < 900 ? 14 : 22);
    var gw = W - pad - gx;
    var gapP = 12;
    var cw2 = (gw - gapP) / 2;
    var ch2 = (lh - gapP) / 2;
    for (i = 0; i < 4; i++) {
      box = {
        x: gx + (cw2 + gapP) * (i % 2), y: ly + (ch2 + gapP) * Math.floor(i / 2),
        w: cw2, h: ch2
      };
      ds6Card(box, cards[i], a * dsCue(p, 0.28 + i * 0.11, 0.46 + i * 0.11), false);
      dsLine(lx + lwid, ly + lh * 0.5, box.x, box.y + box.h / 2,
        'rgba(34,34,34,.18)', a * 0.7, 1, [4, 5]);
    }
  }

  function ds6Card(box, data, a, narrow) {
    if (a <= 0.02) return;
    dsPanel(box.x, box.y, box.w, box.h, a, { r: 12 });
    dsLine(box.x + 6, box.y + 8, box.x + 6, box.y + box.h - 8, data.c, a * 0.7, 2.6);
    var tx = box.x + (narrow ? 12 : 16);
    text(data.t, tx, box.y + box.h * (narrow ? 0.36 : 0.42), {
      size: dsNote() * (narrow ? 0.92 : 1.05), color: C.ink, weight: 700, alpha: a,
      align: 'left', maxWidth: box.w - (narrow ? 18 : 26)
    });
    text(data.s, tx, box.y + box.h * (narrow ? 0.70 : 0.60), {
      size: dsAs() * (narrow ? 0.95 : 1), color: C.light, weight: 600, alpha: a,
      align: 'left', maxWidth: box.w - (narrow ? 18 : 26)
    });
  }

  /* ================================================================== */
  /* フレーム描画                                                        */
  /* ================================================================== */
  function dsDrawFrame() {
    if (S.ds1A > 0.01) { ctx.save(); ctx.globalAlpha = 1; dsScene1(S.ds1A); ctx.restore(); }
    if (S.ds2A > 0.01) { ctx.save(); ctx.globalAlpha = 1; dsScene2(S.ds2A); ctx.restore(); }
    if (S.ds3A > 0.01) { ctx.save(); ctx.globalAlpha = 1; dsScene3(S.ds3A); ctx.restore(); }
    if (S.ds4A > 0.01) { ctx.save(); ctx.globalAlpha = 1; dsScene4(S.ds4A); ctx.restore(); }
    if (S.ds5A > 0.01) { ctx.save(); ctx.globalAlpha = 1; dsScene5(S.ds5A); ctx.restore(); }
    if (S.ds6A > 0.01) { ctx.save(); ctx.globalAlpha = 1; dsScene6(S.ds6A); ctx.restore(); }
  }

  function dsScene1(a) {
    var step = S.ds1Step, p = S.ds1P;
    if (step === 0) ds1DrawHook(a, p);
    else if (step === 1) ds1DrawGraph(a, 2, { title: '2 秒間の平均スピード＝2 点を結ぶ線の傾き', p: p, staged: true });
    else if (step === 2) {
      /* h の縮小を p≈0.18〜0.52 の間に完了させ、接線一致表示は p≈0.51 以降に合わせる */
      var HS = [2, 1, 0.5, 0.1, 0.01];
      var q = clamp((p - 0.18) / (0.52 - 0.18), 0, 1);
      var k = q * (HS.length - 1);
      var i = Math.floor(k), fr = k - i;
      if (i >= HS.length - 1) i = HS.length - 2;
      var h = HS[i] + (HS[i + 1] - HS[i]) * easeInOutCubic(clamp(fr, 0, 1));
      ds1DrawGraph(a, h, {
        title: '測る幅を縮めると、割線は接線へ',
        showTangent: p >= 0.51,
        caption: '測る幅 h = ' + (h >= 1 ? dsFmt(h, 0) : dsFmt(h, 2)) + ' 秒'
      });
    } else ds1DrawZoom(a, p);
  }

  function dsScene2(a) {
    ds2Draw(a, S.ds2Step, S.ds2P);
  }

  function dsScene3(a) {
    var step = S.ds3Step, p = S.ds3P;
    if (step === 0) ds3DrawWobble(a, p);
    else ds3DrawBrake(a, p);
  }

  function dsScene4(a) {
    var step = S.ds4Step, p = S.ds4P;
    if (step === 0) ds4DrawHill(a, p);
    else if (step === 1) ds4DrawZero(a, p);
    else ds4DrawPlay(a);
  }

  function dsScene5(a) {
    var step = S.ds5Step, p = S.ds5P;
    if (step === 0) ds5DrawFog(a, p);
    else if (step === 1) ds5DrawDown(a, p);
    else ds5DrawStep(a, p);
  }

  function dsScene6(a) {
    ds6Cards(a, S.ds6P);
  }

  /* ================================================================== */
  /* 体験（スライダー）とミッション                                      */
  /* ================================================================== */
  function dsSetPrice(v) {
    S.dsPrice = clamp(Math.round(v), 60, 180);
  }
  function dsPriceOut() {
    if (!readoutEl) return;
    var x = clamp(S.dsPrice, 60, 180);
    var want = '値段 ' + Math.round(x) + ' 円 ／ 傾き ' + dsFmt(ds4Slope(x), 1) +
      ' ／ 利益 ' + Math.round(ds4P(x)) + ' 万円' +
      (Math.abs(x - 120) <= 2 ? ' ／ ★ 傾き 0・最大利益！' : '');
    if (readoutEl.textContent !== want) readoutEl.textContent = want;
  }
  function dsPriceText() {
    var x = clamp(S.dsPrice, 60, 180);
    return Math.round(x) + ' 円（傾き ' + dsFmt(ds4Slope(x), 1) + '）';
  }

  var DS_PROMPTS = {
    ds_price: {
      title: '値段を動かして頂上を探そう',
      hint: 'スライダー（または ← → キー）で商品の値段を動かすと、山の上の点と接線が動きます。接線がぴったり水平（傾き 0）になる場所が、一番もうかる値段です。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: '値段（円）',
        min: 60, max: 180, step: 1,
        get: function () { return clamp(S.dsPrice, 60, 180); },
        set: function (v) { dsSetPrice(v); },
        format: function (v) { return String(Math.round(v)); },
        valueText: function () { return dsPriceText(); }
      },
      onShow: function () {
        if (nValue) nValue.textContent = String(Math.round(clamp(S.dsPrice, 60, 180)));
      },
      readout: function () { dsPriceOut(); }
    }
  };

  var DS_MISSION_GOALS = {
    ds_price: {
      goal: 'お題：値段を動かして、接線の傾きがぴったり 0 になる一番お得な値段を見つけよう',
      clearText: 'クリア！傾き 0 の頂点が、一番利益が大きい値段！',
      check: function (v) { return Math.abs(v - 120) <= 2; }
    }
  };

  /* ================================================================== */
  /* 高校数学メモ（6 シーン）                                            */
  /* ================================================================== */
  var DS_MATH_NOTES = {
    1: {
      title: '微分係数＝接線の傾き',
      eqs: 'f′(a) = lim(h→0) { f(a+h) − f(a) } / h',
      body: '測る幅 h を 0 に近づけたときの平均変化率の行き先が微分係数。グラフでは点 P における接線の傾きになります。'
    },
    2: {
      title: '増減と極大（ピークの先読み）',
      eqs: 'f′(x) > 0 → 増加 ／ f′(x) = 0 → 極値の候補 ／ f′(x) < 0 → 減少',
      body: '傾きの符号を追えば、まだ増えていても「勢いが緩んだ＝まもなくピーク」と先読みできます。'
    },
    3: {
      title: '変化の勢いを使った制御',
      eqs: 'θ″ = −kθ − cθ′ （c が「微分のブレーキ」）',
      body: '角度 θ だけでなく角速度 θ′（＝微分）も使って逆向きの力を調整すると、振動せず一発で目標の姿勢に収まります。'
    },
    4: {
      title: '最大・最小を求める',
      eqs: '利益 P(x) = 120 − (x − 120)² / 50 → P′(x) = −(x − 120) / 25',
      body: 'P′(x) = 0 となる x = 120 が利益最大の値段。上り（＋）から下り（−）に変わる点が山の頂上です。'
    },
    5: {
      title: '勾配降下法（AI の学習）',
      eqs: 'x_{n+1} = x_n − η · f′(x_n)',
      body: '足元の傾き f′(x) の逆向きに、歩幅 η だけ進む。傾きが 0 になった場所が誤差最小の谷底です。'
    },
    6: {
      title: '傾きと傾きゼロのまとめ',
      eqs: '「今の勢い」＝ f′(x) ／ 「山頂・谷底」＝ f′(x) = 0',
      body: '流行のピーク、ロケットの姿勢、利益最大の値段、AI の誤差最小。すべて同じ 1 つのレンズで読み解けます。'
    }
  };

  /* ================================================================== */
  /* 15 ステップ                                                         */
  /* ================================================================== */
  var STEPS_DIFF_STD = [
    /* ---- Scene 1：止まった一瞬の「スピード」をどう測る？ ---- */
    {
      id: 'ds1-hook', unit: 'diff_std', scene: 1, dur: 17000, voiceAt: 0.25,
      speech: '走っている車をカメラでパシャッと写真に撮ったとしましょう。写真の中の車はピタッと止まっています。時間もゼロ、進んだ距離もゼロ。なのに、車のスピードメーターは「いま時速四十キロ」とはっきり指しています。時間がゼロの「この一瞬」のスピードって、いったいどうやって測っているんでしょう。',
      enter: function () { dsEnter(1, 0); },
      tick: function (p, ms) { dsTick(1, 0, ms, p); }
    },
    {
      id: 'ds1-avg', unit: 'diff_std', scene: 1, dur: 19000, voiceAt: 0.25,
      speech: '時間ゼロでは割り算ができないので、まずは「いま」から「二秒後」までに進んだ距離を、二秒で割ってみましょう。時間と距離のグラフに描くと、二つの点をまっすぐ結んだ線の「傾き」が、その二秒間の平均スピードを表します。坂が急なら速く、ゆるやかなら遅い、というわけです。',
      enter: function () { dsEnter(1, 1); },
      tick: function (p, ms) { dsTick(1, 1, ms, p); }
    },
    {
      id: 'ds1-shrink', unit: 'diff_std', scene: 1, dur: 24000, voiceAt: 0.25,
      speech: 'でも車はどんどん加速しているので、二秒間の平均だと大ざっぱすぎますよね。そこで測る時間を、一秒、〇・五秒、〇・一秒、〇・〇一秒と、点 Q を P へギュッと近づけていきます。すると二点を結んでいた線は、曲線にそっと触れる一本の線、「接線」にピタッと重なります。ごく短い時間での変化の勢いを「グラフの傾き」として読み取ること。これが微分の正体です。',
      enter: function () { dsEnter(1, 2); },
      tick: function (p, ms) { dsTick(1, 2, ms, p); }
    },
    {
      id: 'ds1-zoom', unit: 'diff_std', scene: 1, dur: 15000, voiceAt: 0.25,
      speech: '曲がった曲線の点 P を、虫眼鏡でぐぐっと拡大してみてください。どんなに急なカーブでも、すごく近くまで寄ってみると、まるでまっすぐな直線のように見えてきます。そのまっすぐな線の傾きこそが、「まさにこの一瞬のスピード」なんです。',
      enter: function () { dsEnter(1, 3); },
      tick: function (p, ms) { dsTick(1, 3, ms, p); }
    },
    /* ---- Scene 2：流行や感染症の「ピーク」を先読みする ---- */
    {
      id: 'ds2-trend', unit: 'diff_std', scene: 2, dur: 21000, voiceAt: 0.25,
      speech: 'この「いまの変化の勢い＝傾き」を読む力は、ニュースのグラフを見るときにも大活躍します。たとえば、インフルエンザなどの流行グラフを思い浮かべてください。「今日の感染者数」というグラフの高さだけ見ていると、「今日も昨日より増えた！まだどんどん広がるのかな」と不安になりますよね。でも見るべきなのは高さだけでなく、グラフの「傾き」――つまり一日あたりどれくらいの勢いで増えているかなんです。',
      enter: function () { dsEnter(2, 0); },
      tick: function (p, ms) { dsTick(2, 0, ms, p); }
    },
    {
      id: 'ds2-peak', unit: 'diff_std', scene: 2, dur: 23000, voiceAt: 0.25,
      speech: '流行の初めは、接線が急な上り坂になって一気に増えます。ところが途中から、人数はまだ増え続けているのに、接線の傾きがだんだんゆるやかになってきます。これこそ「増える勢いが落ちてきた。もうすぐ頭打ちだ！」という大事なサインです。そして接線がぴったり水平、つまり傾きがゼロになった瞬間が流行のピーク。そこを過ぎると傾きがマイナスに変わり、減少へ向かいます。微分で傾きを追うから、病院も社会もピークを先読みして備えられるんです。',
      enter: function () { dsEnter(2, 1); },
      tick: function (p, ms) { dsTick(2, 1, ms, p); }
    },
    /* ---- Scene 3：風で倒れないロケットの秘密――「勢い」の制御 ---- */
    {
      id: 'ds3-wobble', unit: 'diff_std', scene: 3, dur: 22000, voiceAt: 0.25,
      speech: '「今の勢い（微分）」を読むと、機械をピタッと操ることもできます。空へ飛び立つロケットや、空中で静止するドローンを想像してみてください。横風でロケットが右へ傾いたとします。もしコンピュータが「いま右へ傾いている」という角度だけを見て左へ逆噴射し続けたらどうなるでしょう。まっすぐ立った瞬間にも左向きの勢いが余ってしまい、今度は反対側へグラッと倒れすぎて、左右に揺れ続けて墜落してしまうんです。',
      enter: function () { dsEnter(3, 0); },
      tick: function (p, ms) { dsTick(3, 0, ms, p); }
    },
    {
      id: 'ds3-brake', unit: 'diff_std', scene: 3, dur: 22000, voiceAt: 0.25,
      speech: 'そこでコンピュータは、今の角度だけでなく、微分を使って「いまどれくらいの勢いで動きつつあるか」も毎瞬間読み取ります。まっすぐへ戻る勢いが強すぎると思ったら、直立する少し手前で早めに逆噴射を弱めてブレーキをかけるんです。この「変化の勢いを読むブレーキ」のおかげで、ロケットは強風の中でもピタッとまっすぐ立て直せます。ドローンの空中静止や車の自動運転のハンドル操作も、同じ微分の仕組みで動いています。',
      enter: function () { dsEnter(3, 1); },
      tick: function (p, ms) { dsTick(3, 1, ms, p); }
    },
    /* ---- Scene 4：「一番得する答え」を一発で見つける ---- */
    {
      id: 'ds4-hill', unit: 'diff_std', scene: 4, dur: 16000, voiceAt: 0.25,
      speech: '微分は動きを操るだけでなく、「一番得するベストな答え」を一発で探す道具にもなります。たとえば商品の値段を決めるとき、安すぎると一個あたりの儲けが少なく、高すぎると今度は売れなくなります。値段と利益をグラフにすると、真ん中がふくらんだ山のような形になります。',
      enter: function () { dsEnter(4, 0); },
      tick: function (p, ms) { dsTick(4, 0, ms, p); }
    },
    {
      id: 'ds4-zero', unit: 'diff_std', scene: 4, dur: 19000, voiceAt: 0.25,
      speech: 'すべての値段を一円ずつ試して調べるのは大変ですよね。でもさっきの流行のピークと同じように、山のグラフをよく見てください。上り坂では接線の傾きはプラス、下り坂ではマイナス。そして利益が一番高い山のてっぺんだけは、接線がぴったり水平、つまり「傾きがゼロ」になるんです。「傾きがゼロになる場所」を探せば、一番得する答えが一発で見つかります。',
      enter: function () { dsEnter(4, 1); },
      tick: function (p, ms) { dsTick(4, 1, ms, p); }
    },
    {
      id: 'ds4-play', unit: 'diff_std', scene: 4, dur: 14000, voiceAt: 0.25,
      interactive: true, interactiveKind: 'ds_price',
      speech: 'スライダーで商品の値段を左右に動かして、接線がぴったり水平――つまり傾きがゼロになって利益が最大になる場所を探してみましょう。',
      enter: function () { dsEnter(4, 2); },
      tick: function (p, ms) { dsTick(4, 2, ms, p); }
    },
    /* ---- Scene 5：霧の中で AI が賢くなる仕組み ---- */
    {
      id: 'ds5-fog', unit: 'diff_std', scene: 5, dur: 21000, voiceAt: 0.25,
      speech: '最後に、最先端の AI が賢くなる仕組みをのぞいてみましょう。画像を見分けたり文章を作ったりする AI の中には、何億個もの設定ツマミが入っています。ツマミを動かすと「答えの間違いの大きさ」、つまり誤差が変わります。本当は誤差が一番小さい「一番低い谷底」を探したいのですが、ツマミが多すぎて全体の地形は濃い霧に包まれて見えません。',
      enter: function () { dsEnter(5, 0); },
      tick: function (p, ms) { dsTick(5, 0, ms, p); }
    },
    {
      id: 'ds5-down', unit: 'diff_std', scene: 5, dur: 24000, voiceAt: 0.25,
      speech: 'そこで AI が使うのが微分です。霧の中で山を下るように、全体が見えなくても、いま立っている場所の「足元の傾き」だけは微分で測れます。右下がりなら右へ一歩、左下がりなら左へ一歩。誤差が減る下り坂の向きへ何万回も一歩ずつ降り続け、ついに足元の傾きがぴったりゼロ――真っ平らになったとき、「ここが一番低い谷底だ！」とわかるんです。これが、AI が学習して賢くなる仕組みそのものなんです。',
      enter: function () { dsEnter(5, 1); },
      tick: function (p, ms) { dsTick(5, 1, ms, p); }
    },
    {
      id: 'ds5-step', unit: 'diff_std', scene: 5, dur: 21000, voiceAt: 0.25,
      speech: '実はここで、もう一つ大事な工夫があります。「一歩の大きさ」、つまり歩幅の決め方です。歩幅が小さすぎると、何年たっても谷底にたどり着けません。逆に歩幅が大きすぎると、谷底をびゅんと飛び越えてしまい、反対側の坂を行ったり来たり暴走してしまいます。だから AI は、坂が急なときは大きく進み、谷底に近づいて足元の傾きがゆるやかになるほど歩幅も小さくしながら、傾きゼロの一番低い場所へピタッと着地しているんです。',
      enter: function () { dsEnter(5, 2); },
      tick: function (p, ms) { dsTick(5, 2, ms, p); }
    },
    /* ---- Scene 6：変わり続ける世界を読むレンズ ---- */
    {
      id: 'ds6-wrap', unit: 'diff_std', scene: 6, dur: 22000, voiceAt: 0.25,
      speech: '止まった一瞬のスピードを測るために、「測る時間の幅をギュッと縮めて傾きを読む」という発想から生まれた微分。流行のピークの先読みも、風で倒れないロケットの姿勢制御も、傾きゼロで一番得する値段探しも、そして霧の中で誤差最小の谷底――傾きゼロを目指す AI の学習も。すべて「今の変化の勢い＝傾き」を読み取る、たった一つのレンズでつながっていたんです。',
      enter: function () { dsEnter(6, 0); },
      tick: function (p, ms) { dsTick(6, 0, ms, p); }
    }
  ];

  /* ================================================================== */
  /* 登録                                                                */
  /* ================================================================== */
  dsResetAll();

  registerExternalUnit({
    key: 'diff_std',
    order: 1,
    hiddenCard: true,
    title: '微分 — その瞬間の「変化の勢い」を知る道具',
    short: '微分',
    total: 6,
    sceneTitles: {
      1: '止まった一瞬の「スピード」をどう測る？',
      2: '流行や感染症の「ピーク」を先読みする',
      3: '風で倒れないロケットの秘密――「勢い」の制御',
      4: '「一番得する答え」を一発で見つける',
      5: '霧の中で AI が賢くなる仕組み',
      6: '変わり続ける世界を読むレンズ'
    },
    endTitle: '傾きと傾きゼロで、変わり続ける世界が読める',
    endText: '流行のピークの先読みも、風で倒れないロケットの姿勢制御も、一番得する値段探しも、霧の中で誤差最小の谷底を目指す AI の学習も。すべて「今の変化の勢い＝傾き」を読み取る、たった一つのレンズでつながっていました。',
    canvasLabel: '紙に描いた手描き風のアニメーション。写真で止まった車とスピードメーター、時間と距離のグラフで割線が接線へ収束する様子、虫眼鏡で拡大すると直線に見える接線、流行グラフを滑る接線と4段階のタグ、角度だけで制御して暴走するロケットと微分で早めにブレーキをかける比較、値段と利益の山で傾きゼロの頂上を探す体験、霧の誤差地形を一歩ずつ下るAI、歩幅の3つの比較、そして4つの世界をつなぐまとめを6つのシーンで表示します。',
    exGlyph: s6ExGlyph,
    steps: STEPS_DIFF_STD,
    audioMs: STD_AUDIO_MS,
    prompts: DS_PROMPTS,
    mathNotes: DS_MATH_NOTES,
    missionGoals: DS_MISSION_GOALS,
    draw: function () { dsDrawFrame(); },
    resetState: function () { dsResetAll(); },
    resetStep: function (st) { dsResetStep(st); },
    alphas: [
      ['ds1A', 'ds1AT'], ['ds2A', 'ds2AT'], ['ds3A', 'ds3AT'],
      ['ds4A', 'ds4AT'], ['ds5A', 'ds5AT'], ['ds6A', 'ds6AT']
    ]
  });
}());
