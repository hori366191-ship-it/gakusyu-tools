/* ================================================================== */
/* 単元10（標準版）「整数・暗号 — 「余りと素数」でデジタル世界を守る道具」   */
/*   src/units/std-11-num.js                                          */
/*   厳密版 num.js とは完全に分離したキー・状態・プロンプトを使う。        */
/*   （key: num_std / S.nms* / ステップID nms1-* / プロンプト            */
/*     nms_msg・nms_bit / アルファ S.nms1A〜S.nms5A）                     */
/*   build.mjs が template.html の IIFE 内（registerExternalUnit の位置） */
/*   へ結合する独立した断片。外側とは registerExternalUnit だけでつながる。 */
/* ================================================================== */
(function () {
  'use strict';

  var NMS_TAU = Math.PI * 2;

  /* RSA の小さなモデル（3乗して33で割る／7乗で戻す） */
  var NMS_E = 3, NMS_N = 33, NMS_D = 7;
  var NMS_OK = '#2E7D32';   /* 正しい判定の緑 */

  /* ------------------------------------------------------------------ */
  /* 音声の実測長（build 時に自動で埋まる。空なら dur だけで進行する）     */
  /* ------------------------------------------------------------------ */
  var STD_AUDIO_MS = {
    /*__AUTO_AUDIO_MS__*/
    'nms1-def': 12358,
    'nms1-clock': 13778,
    'nms1-bridge': 12396,
    'nms2-barcode': 20078,
    'nms2-qr': 14258,
    'nms3-prime': 15857,
    'nms3-lock': 20400,
    'nms3-play': 9742,
    'nms4-bit': 14792,
    'nms4-play': 6091,
    'nms4-media': 15432,
    'nms5-recap': 12506,
    'nms5-close': 9598,
  };

  /* 各ステップの設計尺（tick の進み具合を ms から決める） */
  var NMS1_DUR = [10000, 9500, 7500];
  var NMS2_DUR = [10000, 9500];
  var NMS3_DUR = [10000, 9500, 7000];
  var NMS4_DUR = [10000, 7000, 9500];
  var NMS5_DUR = [9500, 7500];

  /* ================================================================== */
  /* 小道具（文字サイズは 1280 で 軸11px・数値14px・見出し16px を下限に）  */
  /* ================================================================== */
  function nmsAs() { return fsAxis(); }
  function nmsNote() { return fsNote(); }
  function nmsVal() { return fsValue(); }
  function nmsTitle() { return fsTitle(); }
  function nmsLW() { return Math.max(1.3, 1.45 * fx()); }
  function nmsCue(p, a, b) { return clamp((p - a) / ((b - a) || 1), 0, 1); }
  function nmsSafeRight(x) { return (typeof qSafeRight === 'function') ? qSafeRight(x) : x; }
  function nmsReserve() { return (typeof sliderReserve === 'function') ? sliderReserve() : 0; }

  function nmsBox() {
    var narrow = W < 620;
    return {
      narrow: narrow,
      x0: W * (narrow ? 0.07 : 0.08),
      x1: nmsSafeRight(W * (narrow ? 0.93 : 0.92)),
      y0: H * (narrow ? 0.235 : 0.205),
      y1: H - Math.max(14, H * 0.055) - nmsReserve()
    };
  }

  function nmsPoly(pts, a, opt) {
    if (!pts || pts.length < 2 || a <= 0.01) return;
    opt = opt || {};
    inkPts(pts, {
      color: opt.color || C.ink,
      width: opt.width || nmsLW(),
      jitter: opt.jitter == null ? 0.25 : opt.jitter,
      seed: opt.seed || 21,
      alpha: a,
      dash: opt.dash
    });
  }

  /* 円弧（角度はラジアン・画面座標） */
  function nmsArc(cx, cy, r, a0, a1, color, alpha, width) {
    if (alpha <= 0.01 || r <= 0.5) return;
    var pts = [], N = Math.max(10, Math.round(Math.abs(a1 - a0) / 0.12)), i, t;
    for (i = 0; i <= N; i++) {
      t = a0 + (a1 - a0) * i / N;
      pts.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]);
    }
    inkPts(pts, {
      color: color || C.verm, width: width == null ? nmsLW() : width,
      jitter: 0.2, seed: 71, alpha: alpha
    });
  }

  function nmsDot(x, y, r, color, a) {
    if (a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, Math.max(1.2, r), 0, NMS_TAU);
    ctx.fill();
    ctx.restore();
  }

  /* 見出し（狭幅では区切り記号の位置で2行に分ける） */
  function nmsHeading(txt, alpha, yTop) {
    var str = String(txt);
    var s = nmsTitle();
    var y = yTop == null ? H * 0.055 : yTop;
    if (alpha <= 0.01) return y + s * 1.5;
    var lines = [str], i;
    if (W < 620 && str.length > 15) {
      var keys = ['＝', '／', '—', '、'];
      var cutAt = -1;
      for (i = 0; i < keys.length; i++) {
        var ix = str.indexOf(keys[i]);
        if (ix > 3 && ix < str.length - 3) { cutAt = ix + keys[i].length; break; }
      }
      if (cutAt > 0) {
        lines = [str.slice(0, cutAt).trim(), str.slice(cutAt).trim()];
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
  function nmsCaption(lines, alpha, color) {
    if (alpha <= 0.01) return;
    var s = nmsNote();
    var y = H * (W < 620 ? 0.93 : 0.925) - (lines.length - 1) * s * 1.45;
    for (var i = 0; i < lines.length; i++) {
      text(lines[i], W / 2, y + i * s * 1.45, {
        size: s, alpha: alpha, color: color || C.ink, maxWidth: W * 0.94
      });
    }
  }

  /* 角丸カード */
  function nmsCard(x, y, w, h, alpha, hot) {
    if (alpha <= 0.01 || w < 4 || h < 4) return;
    ctx.save();
    ctx.globalAlpha = alpha * 0.96;
    roundRectPath(x, y, w, h, Math.min(10, h * 0.12));
    ctx.fillStyle = '#FBF9F2';
    ctx.fill();
    ctx.strokeStyle = hot ? 'rgba(217,78,65,.62)' : 'rgba(34,34,34,.22)';
    ctx.lineWidth = Math.max(1, 1.1 * fx());
    ctx.stroke();
    ctx.restore();
  }

  /* 電球（2進法のビット） */
  function nmsBulb(x, y, r, on, a, label, weight) {
    var f = fx(), i, ang;
    ctx.save();
    ctx.globalAlpha = a * (on > 0.5 ? 1 : 0.55);
    ctx.strokeStyle = on > 0.5 ? C.verm : C.ink;
    ctx.lineWidth = Math.max(1.3, 1.6 * f);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, NMS_TAU);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - r * 0.44, y + r * 0.96);
    ctx.lineTo(x - r * 0.44, y + r * 1.24);
    ctx.moveTo(x + r * 0.44, y + r * 0.96);
    ctx.lineTo(x + r * 0.44, y + r * 1.24);
    ctx.stroke();
    if (on > 0.5) {
      ctx.beginPath();
      ctx.moveTo(x - r * 0.30, y + r * 0.22);
      ctx.lineTo(x, y - r * 0.26);
      ctx.lineTo(x + r * 0.30, y + r * 0.22);
      ctx.stroke();
      for (i = 0; i < 8; i++) {
        ang = i / 8 * NMS_TAU;
        ctx.beginPath();
        ctx.moveTo(x + Math.cos(ang) * r * 1.24, y + Math.sin(ang) * r * 1.24);
        ctx.lineTo(x + Math.cos(ang) * r * 1.60, y + Math.sin(ang) * r * 1.60);
        ctx.stroke();
      }
    }
    ctx.restore();
    if (label != null) {
      text(label, x, y + r * 1.95, {
        size: Math.max(9.5, Math.min(nmsAs(), r * 0.62)), weight: 700,
        alpha: a, color: on > 0.5 ? C.verm : C.light, maxWidth: r * 2.6
      });
    }
    if (weight != null) {
      text(weight, x, y - r * 1.85, {
        size: Math.max(9.5, Math.min(nmsAs(), r * 0.58)), alpha: a * 0.9,
        color: C.light, maxWidth: r * 2.6
      });
    }
  }

  /* 南京錠（open=true で開いた状態） */
  function nmsLock(x, y, s, open, alpha, color) {
    if (alpha <= 0.01 || s < 3) return;
    var f = fx();
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color || C.verm;
    ctx.lineWidth = Math.max(1.4, 1.8 * f);
    roundRectPath(x - s * 0.68, y - s * 0.04, s * 1.36, s * 1.02, Math.min(5, s * 0.15));
    ctx.stroke();
    ctx.beginPath();
    if (open) {
      ctx.arc(x + s * 0.36, y - s * 0.18, s * 0.40, Math.PI * 0.92, Math.PI * 2.04);
    } else {
      ctx.arc(x, y - s * 0.04, s * 0.40, Math.PI, 0);
    }
    ctx.stroke();
    ctx.fillStyle = color || C.verm;
    ctx.beginPath();
    ctx.arc(x, y + s * 0.38, Math.max(1.2, s * 0.10), 0, NMS_TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x, y + s * 0.46);
    ctx.lineTo(x, y + s * 0.72);
    ctx.stroke();
    ctx.restore();
  }

  /* 2進法のビット（5ビット） */
  function nmsBits(n) {
    var out = [], k;
    for (k = 4; k >= 0; k--) out.push((Math.round(n) >> k) & 1);
    return out;
  }
  function nmsBinStr(n) {
    var s = (Math.round(n) & 31).toString(2);
    while (s.length < 5) s = '0' + s;
    return s;
  }

  /* まとめカードの小さな線画 */
  function nmsGlyph(kind, x, y, s, alpha) {
    if (alpha <= 0.01 || s < 3) return;
    var f = fx(), i;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = Math.max(1.1, 1.3 * f);
    ctx.lineCap = 'round';
    if (kind === 0) {
      /* バーコードと検査のチェック */
      for (i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.moveTo(x - s * 0.82 + i * s * 0.26, y - s * 0.55);
        ctx.lineTo(x - s * 0.82 + i * s * 0.26, y + s * 0.32);
        ctx.stroke();
      }
      ctx.strokeStyle = C.verm;
      ctx.beginPath();
      ctx.moveTo(x + s * 0.30, y + s * 0.02);
      ctx.lineTo(x + s * 0.46, y + s * 0.24);
      ctx.lineTo(x + s * 0.86, y - s * 0.34);
      ctx.stroke();
    } else if (kind === 1) {
      /* 南京錠 */
      ctx.strokeStyle = C.verm;
      roundRectPath(x - s * 0.46, y - s * 0.02, s * 0.92, s * 0.66, Math.min(4, s * 0.12));
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y - s * 0.02, s * 0.30, Math.PI, 0);
      ctx.stroke();
      ctx.fillStyle = C.verm;
      ctx.beginPath();
      ctx.arc(x, y + s * 0.28, Math.max(1.2, s * 0.08), 0, NMS_TAU);
      ctx.fill();
    } else {
      /* 0 と 1 */
      text('0', x - s * 0.38, y, {
        size: Math.max(12, s * 0.9), weight: 700, color: C.light, alpha: alpha
      });
      text('1', x + s * 0.34, y, {
        size: Math.max(12, s * 0.9), weight: 700, color: C.verm, alpha: alpha
      });
    }
    ctx.restore();
  }

  /* 時計（hNow は 0〜24 の時刻） */
  function nmsHourAng(h) { return (h / 12) * NMS_TAU - Math.PI / 2; }

  function nmsClock(cx, cy, R, hNow, alpha, labelNums) {
    var f = fx(), i, ang, x, y;
    if (alpha <= 0.01 || R < 4) return;
    ctx.save();
    ctx.globalAlpha = alpha * 0.9;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = Math.max(1.4, 1.7 * f);
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, NMS_TAU);
    ctx.stroke();
    ctx.restore();
    for (i = 0; i < 12; i++) {
      ang = nmsHourAng(i);
      nmsPoly([
        [cx + Math.cos(ang) * R * 0.90, cy + Math.sin(ang) * R * 0.90],
        [cx + Math.cos(ang) * R * 0.98, cy + Math.sin(ang) * R * 0.98]
      ], alpha * 0.6, { width: 1, seed: 40 + i, jitter: 0 });
    }
    if (labelNums !== false) {
      var hh = [12, 3, 6, 9], hx;
      for (i = 0; i < hh.length; i++) {
        ang = nmsHourAng(hh[i] % 12);
        x = cx + Math.cos(ang) * R * 0.78;
        y = cy + Math.sin(ang) * R * 0.78;
        text(String(hh[i]), x, y, {
          size: Math.max(9.5, Math.min(nmsVal() * 0.9, R * 0.24)), alpha: alpha * 0.9,
          color: hh[i] === 3 ? C.verm : C.ink, weight: 700, maxWidth: R * 0.5
        });
      }
    }
    nmsArc(cx, cy, R * 0.70, nmsHourAng(10), nmsHourAng(hNow), C.verm, alpha * 0.8,
      Math.max(1.6, 2.0 * f));
    ang = nmsHourAng(hNow);
    inkPts([[cx, cy], [cx + Math.cos(ang) * R * 0.62, cy + Math.sin(ang) * R * 0.62]], {
      color: C.verm, width: Math.max(2.2, 2.8 * f), jitter: 0.2, seed: 62, alpha: alpha
    });
    nmsDot(cx, cy, Math.max(2.4, 3.0 * f), C.ink, alpha);
  }

  /* ================================================================== */
  /* 状態（nms 接頭辞だけを触る）                                         */
  /* ================================================================== */
  function nms1Reset() { S.nms1Step = 0; S.nms1P = 0; }
  function nms2Reset() { S.nms2Step = 0; S.nms2P = 0; }
  function nms3Reset() { S.nms3Step = 0; S.nms3P = 0; }
  function nms4Reset() { S.nms4Step = 0; S.nms4P = 0; }
  function nms5Reset() { S.nms5Step = 0; S.nms5P = 0; }

  function nmsResetAll() {
    var i;
    for (i = 1; i <= 5; i++) { S['nms' + i + 'A'] = 0; S['nms' + i + 'AT'] = 0; }
    S.nmsMsg = 7;
    S.nmsBit = 13;
    nms1Reset(); nms2Reset(); nms3Reset(); nms4Reset(); nms5Reset();
  }

  /* 厳密版（num.js）のシーン別アルファを落とす（切替時の残像防止） */
  function nmsKillStrict() {
    S.nm1AT = 0; S.nm2AT = 0; S.nm3AT = 0;
    S.nm4AT = 0; S.nm5AT = 0; S.nm6AT = 0;
    S.nm1A = 0; S.nm2A = 0; S.nm3A = 0;
    S.nm4A = 0; S.nm5A = 0; S.nm6A = 0;
    S.nmScene = 0;
  }

  function nmsEnter(n) {
    var i;
    for (i = 1; i <= 5; i++) S['nms' + i + 'AT'] = (n === i) ? 1 : 0;
  }

  function nmsResetStep(st) {
    var n = st ? st.scene : 0, i;
    for (i = 1; i <= 5; i++) S['nms' + i + 'AT'] = (n === i) ? 1 : 0;
    nms1Reset(); nms2Reset(); nms3Reset(); nms4Reset(); nms5Reset();
    nmsKillStrict();
  }

  /* ================================================================== */
  /* Scene 1：整数と暗号ってざっくり何？                                  */
  /* ================================================================== */
  function nms1Enter(step) {
    nmsEnter(1);
    nms1Reset();
    S.nms1Step = step;
  }
  function nms1Tick(step, ms) {
    S.nms1Step = step;
    S.nms1P = clamp(ms / (NMS1_DUR[step] || 9500), 0, 1);
  }

  function nms1DefDraw(a, p) {
    var b = nmsBox();
    var as = nmsAs(), num = nmsVal(), f = fx();
    var hb = nmsHeading('整数 ＝ 余りと素数でミスを防ぎ秘密を守る', a * 0.95, H * 0.05);

    var gap = W * (b.narrow ? 0.05 : 0.055);
    var cw = (b.x1 - b.x0 - gap) / 2;
    var top = Math.max(hb + H * 0.02, b.y0 + H * 0.005);
    var ch = Math.min((b.y1 - top) * 0.80, H * 0.50);
    var rvA = nmsCue(p, 0.02, 0.30);
    var rvB = nmsCue(p, 0.26, 0.58);
    var rvS = nmsCue(p, 0.58, 0.92);

    /* 左：余りの時計 */
    nmsCard(b.x0, top, cw, ch, a * rvA, false);
    var lcx = b.x0 + cw / 2;
    var lcy = top + ch * 0.40;
    var R = Math.min(cw * 0.24, ch * 0.25, H * 0.13);
    nmsClock(lcx, lcy, R, 15, a * rvA, true);
    text('割り算の余り', lcx, top + ch * 0.76, {
      size: Math.min(num, Math.max(11, cw * 0.14)), weight: 700, alpha: a * rvA,
      color: C.verm, maxWidth: cw * 0.92
    });
    text('ミスを防ぐ', lcx, top + ch * 0.88, {
      size: as, alpha: a * rvA, color: C.ink, maxWidth: cw * 0.92
    });

    /* 右：素数の粒（掛け算は一瞬、分解は至難） */
    var rx0 = b.x0 + cw + gap;
    var rcx = rx0 + cw / 2;
    nmsCard(rx0, top, cw, ch, a * rvB, false);
    var bsz = Math.min(cw * 0.20, ch * 0.26, H * 0.085);
    text('33', rcx, top + ch * 0.34, {
      size: Math.min(bsz * 1.55, ch * 0.30), weight: 700, alpha: a * rvB,
      color: C.indigo, maxWidth: cw * 0.9
    });
    text('= 3 × 11', rcx, top + ch * 0.54, {
      size: Math.min(num, Math.max(11, cw * 0.14)), weight: 700, alpha: a * rvB,
      color: C.ink, maxWidth: cw * 0.9
    });
    /* 分解の壁（破線） */
    nmsPoly([[rcx - cw * 0.34, top + ch * 0.64], [rcx + cw * 0.34, top + ch * 0.64]], a * rvB * 0.6, {
      color: C.verm, width: Math.max(1.1, 1.3 * f), seed: 311, dash: [5, 4]
    });
    text('分解は超難関', rcx, top + ch * 0.76, {
      size: Math.min(num, Math.max(11, cw * 0.14)), weight: 700, alpha: a * rvB,
      color: C.verm, maxWidth: cw * 0.9
    });
    text('秘密を守る', rcx, top + ch * 0.88, {
      size: as, alpha: a * rvB, color: C.ink, maxWidth: cw * 0.92
    });

    var sy = Math.min(b.y1 - as * 0.4, top + ch + as * 1.9);
    text('この2つが、整数のいちばん実用的な力', W / 2, sy, {
      size: as, weight: 700, alpha: a * rvS, color: C.ink, maxWidth: b.x1 - b.x0
    });
  }

  function nms1ClockDraw(a, p) {
    var b = nmsBox();
    var as = nmsAs(), num = nmsVal(), f = fx();
    var hb = nmsHeading('十時の五時間後は、十五時ではなく三時', a * 0.95, H * 0.05);
    var narrow = b.narrow;
    var cx, cy, R;

    if (!narrow) {
      cx = b.x0 + (b.x1 - b.x0) * 0.24;
      cy = H * 0.53;
      R = Math.min(W * 0.14, H * 0.26);
    } else {
      cx = W * 0.5;
      R = Math.min(W * 0.26, H * 0.17);
      cy = Math.min(H * 0.46, b.y1 - R - as * 5.2);
      if (cy < b.y0 + R + as * 1.4) cy = b.y0 + R + as * 1.4;
    }

    var hNow = 10 + 5 * easeInOutCubic(nmsCue(p, 0.03, 0.55));
    nmsClock(cx, cy, R, hNow, a, true);
    text('10時 + 5時間', cx, cy + R + as * 1.5, {
      size: as, alpha: a * 0.95, color: C.light, maxWidth: R * 2.6
    });

    /* 式（広い画面は右、狭い画面は下） */
    var px = narrow ? b.x0 : b.x0 + (b.x1 - b.x0) * 0.47;
    var pw = narrow ? (b.x1 - b.x0) : (b.x1 - px);
    var py = narrow ? cy + R + as * 3.2 : H * 0.30;
    if (narrow && py > b.y1 - as * 4.2) py = b.y1 - as * 4.2;
    var lines = [
      '10 + 5 = 15',
      '15 ÷ 12 = 1 あまり 3',
      '→ 時計は 3時'
    ];
    var cols = [C.ink, C.verm, C.indigo];
    var la = [nmsCue(p, 0.10, 0.35), nmsCue(p, 0.35, 0.60), nmsCue(p, 0.58, 0.82)];
    if (!narrow) nmsCard(px - as * 0.4, py - as * 1.1, pw + as * 0.5, as * 6.4, a * 0.75, false);
    for (var i = 0; i < lines.length; i++) {
      text(lines[i], narrow ? W / 2 : px, py + i * as * 1.75, {
        size: i === 1 ? Math.min(num, as * 1.15) : as, weight: 700,
        alpha: a * la[i], color: cols[i], align: narrow ? 'center' : 'left',
        maxWidth: pw
      });
    }

    var pa = nmsCue(p, 0.68, 0.95);
    var ny = narrow ? b.y1 - as * 1.9 : py + as * 5.8;
    text('大きな数を素数に分ける難しさが、秘密を守る鍵になる', narrow ? W / 2 : px, ny, {
      size: as, weight: 600, alpha: a * pa, color: C.ink,
      align: narrow ? 'center' : 'left', maxWidth: narrow ? b.x1 - b.x0 : pw
    });
    if (f < 0) return;
  }

  function nms1BridgeDraw(a, p) {
    var b = nmsBox();
    var as = nmsAs(), num = nmsVal(), f = fx();
    var hb = nmsHeading('余りでミスを見抜き、素数で秘密を守る', a * 0.95, H * 0.055);

    var top = Math.max(hb + H * 0.035, b.y0 + H * 0.01);
    var gap = W * (b.narrow ? 0.055 : 0.06);
    var cw = (b.x1 - b.x0 - gap) / 2;
    var ch = Math.min((b.y1 - top - as * 2.4) * 0.94, H * 0.50);
    var rvL = nmsCue(p, 0.05, 0.42);
    var rvR = nmsCue(p, 0.34, 0.72);
    var rvC = nmsCue(p, 0.66, 0.95);

    var cards = [
      { x: b.x0, t: '余り', s: 'ミスを見抜く', glyph: 0, rv: rvL },
      { x: b.x0 + cw + gap, t: '素数', s: '秘密を守る', glyph: 1, rv: rvR }
    ];
    for (var i = 0; i < cards.length; i++) {
      var cd = cards[i];
      nmsCard(cd.x, top, cw, ch, a * cd.rv, i === 1);
      var gs = Math.min(cw * 0.20, ch * 0.22, H * 0.11);
      nmsGlyph(cd.glyph, cd.x + cw / 2, top + ch * 0.38, gs, a * cd.rv);
      text(cd.t, cd.x + cw / 2, top + ch * 0.66, {
        size: Math.min(nmsTitle(), Math.max(13, cw * 0.16)), weight: 700,
        alpha: a * cd.rv, color: i === 1 ? C.verm : C.ink, maxWidth: cw * 0.92
      });
      text(cd.s, cd.x + cw / 2, top + ch * 0.82, {
        size: as, alpha: a * cd.rv * 0.95, color: C.ink, maxWidth: cw * 0.92
      });
    }

    /* 中央の「＋」 */
    var mx = W / 2;
    nmsDot(mx, top + ch * 0.40, Math.max(3, 4 * f), C.light, a * rvC);
    text('＋', mx, top + ch * 0.40, {
      size: Math.min(num + 4, 20), weight: 700, alpha: a * rvC, color: C.light, maxWidth: 30
    });

    var sy = Math.min(b.y1 - as * 0.4, top + ch + as * 2.2);
    text('この2つが、整数の大活躍', W / 2, sy, {
      size: as, weight: 700, alpha: a * rvC, color: C.ink, maxWidth: b.x1 - b.x0
    });
  }

  function nms1Draw(a) {
    if (a <= 0.01) return;
    var step = S.nms1Step | 0;
    var p = S.nms1P || 0;
    if (step === 0) nms1DefDraw(a, p);
    else if (step === 1) nms1ClockDraw(a, p);
    else nms1BridgeDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 2：ミスを一瞬で見つけ・直す仕組み                              */
  /* ================================================================== */
  function nms2Enter(step) {
    nmsEnter(2);
    nms2Reset();
    S.nms2Step = step;
  }
  function nms2Tick(step, ms) {
    S.nms2Step = step;
    S.nms2P = clamp(ms / (NMS2_DUR[step] || 9500), 0, 1);
  }

  function nms2Bars(x, y, w, h, alpha, badIdx) {
    var n = 8, cw = w / n, i, j;
    for (i = 0; i < n; i++) {
      for (j = 0; j < 4; j++) {
        var bw = cw * (0.07 + 0.09 * rnd(i * 9 + j * 3 + 1));
        var bx = x + i * cw + cw * (0.10 + j * 0.24);
        ctx.save();
        ctx.globalAlpha = alpha * (badIdx === i ? 0.55 : 0.92);
        ctx.fillStyle = badIdx === i ? C.verm : C.ink;
        ctx.fillRect(bx, y, Math.max(1, bw), h);
        ctx.restore();
      }
    }
  }

  function nms2BarcodeDraw(a, p) {
    var b = nmsBox();
    var as = nmsAs(), num = nmsVal(), f = fx();
    var narrow = b.narrow;
    var hb = nmsHeading('バーコードの最後の一桁は、ミス発見の見張り番', a * 0.95, H * 0.05);

    var digits = [4, 9, 0, 1, 2, 3, 4];
    var check = 7;
    var sum = 0, i;
    for (i = 0; i < digits.length; i++) sum += digits[i];
    var badOn = p > 0.58 ? 1 : 0;
    var badIdx = 3;
    var badSum = sum - digits[badIdx] + 6;
    var badTotal = badSum + check;

    var top = Math.max(hb + H * 0.035, b.y0 + H * 0.01);
    var bw = Math.min(b.x1 - b.x0, W * (narrow ? 0.94 : 0.82));
    var bx = b.x0 + (b.x1 - b.x0 - bw) / 2;
    var bh = Math.min(H * 0.13, (b.y1 - top) * 0.20);
    if (bh < 18) bh = 18;
    nms2Bars(bx, top, bw, bh, a, badOn ? badIdx : -1);
    var cw = bw / 8;
    for (i = 0; i < 8; i++) {
      var isBad = badOn && i === badIdx;
      var isCheck = i === 7;
      var val = isCheck ? check : (isBad ? 6 : digits[i]);
      text(String(val), bx + cw * (i + 0.5), top + bh + as * 1.2, {
        size: Math.min(num, Math.max(10, cw * 0.8)), weight: 700, alpha: a,
        color: isBad ? C.verm : (isCheck ? NMS_OK : C.ink), maxWidth: cw
      });
    }
    text('検査数字', bx + cw * 7.5, top + bh + as * 2.7, {
      size: Math.max(9.5, as * 0.9), alpha: a * 0.9, color: NMS_OK, maxWidth: cw * 1.8
    });

    var ly = top + bh + as * (narrow ? 4.2 : 4.0);
    var lw = b.x1 - b.x0;
    var l1 = nmsCue(p, 0.06, 0.28);
    var l2 = nmsCue(p, 0.26, 0.48);
    text('7桁の合計 = ' + sum + ' → 10で割り切れるよう最後を ' + check + ' に',
      W / 2, ly, { size: as, weight: 700, alpha: a * l1, color: C.ink, maxWidth: lw });
    text('検算：' + sum + ' + ' + check + ' = ' + (sum + check) + ' → 余り 0 ✓',
      W / 2, ly + as * 1.7, { size: as, weight: 700, alpha: a * l2, color: NMS_OK, maxWidth: lw });

    var ea = nmsCue(p, 0.56, 0.82);
    var ey = Math.min(ly + as * 3.6, b.y1 - as * 4.4);
    text('1桁を ' + digits[badIdx] + ' → 6 に読み違えると…', W / 2, ey, {
      size: as, weight: 700, alpha: a * ea, color: C.verm, maxWidth: lw
    });
    text('合計 ' + badTotal + ' → 余り ' + (badTotal % 10) + '（0にならない！）', W / 2, ey + as * 1.7, {
      size: as, weight: 700, alpha: a * ea, color: C.ink, maxWidth: lw
    });
    text('読み取る前に、その場でミスに気づける', W / 2, ey + as * 3.4, {
      size: as, alpha: a * ea * 0.95, color: C.light, maxWidth: lw
    });
    if (f < 0) return;
  }

  /* QR風のセル（11×11・3隅に3×3の位置検出パターン） */
  function nmsQrCell(i, j) {
    var finder = [[0, 0], [0, 8], [8, 0]], k;
    for (k = 0; k < finder.length; k++) {
      var li = i - finder[k][0], lj = j - finder[k][1];
      if (li >= 0 && li < 3 && lj >= 0 && lj < 3) {
        return (li === 0 || li === 2 || lj === 0 || lj === 2 || (li === 1 && lj === 1)) ? 1 : 0;
      }
    }
    return rnd(i * 13 + j * 7 + 5) > 0.5 ? 1 : 0;
  }

  function nms2QrDraw(a, p) {
    var b = nmsBox();
    var as = nmsAs(), num = nmsVal(), f = fx();
    var narrow = b.narrow, wide = !narrow;
    var hb = nmsHeading('三つの数字と合計なら、一つ汚れても戻せる', a * 0.95, H * 0.05);
    var n = 11, i, j;

    var top = Math.max(hb + H * 0.025, b.y0 + H * 0.005);
    var availH = b.y1 - top;
    var maxSide = wide ? Math.min(W * 0.32, availH * 0.80) : Math.min(b.x1 - b.x0, availH * 0.42, H * 0.36);
    var cell = maxSide / n;
    var gridW = cell * n;
    var ox = wide ? b.x0 + W * 0.01 : b.x0 + (b.x1 - b.x0 - gridW) / 2;
    var oy = top;
    var bcx = ox + gridW * 0.46, bcy = oy + gridW * 0.54;
    var blotR = gridW * 0.17;
    var blotOn = p > 0.30 ? 1 : 0;

    for (i = 0; i < n; i++) {
      for (j = 0; j < n; j++) {
        if (!nmsQrCell(i, j)) continue;
        var px = ox + i * cell + cell * 0.5;
        var py = oy + j * cell + cell * 0.5;
        var inBlot = blotOn && Math.pow(px - bcx, 2) + Math.pow(py - bcy, 2) < Math.pow(blotR, 2);
        var restored = inBlot && p > 0.62;
        var rv = restored ? nmsCue(p, 0.62 + rnd(i * 3 + j) * 0.10, 0.90) : 1;
        ctx.save();
        if (inBlot && !restored) {
          ctx.globalAlpha = a * 0.12;
          ctx.fillStyle = C.light;
        } else if (restored) {
          ctx.globalAlpha = a * rv;
          ctx.fillStyle = C.verm;
        } else {
          ctx.globalAlpha = a * 0.9;
          ctx.fillStyle = C.ink;
        }
        ctx.fillRect(ox + i * cell + cell * 0.10, oy + j * cell + cell * 0.10, cell * 0.80, cell * 0.80);
        ctx.restore();
      }
    }
    /* 汚れの輪郭 */
    var ba = nmsCue(p, 0.30, 0.45);
    if (ba > 0.01) {
      nmsArc(bcx, bcy, blotR, 0, NMS_TAU, C.ink, a * ba * 0.5, Math.max(1.1, 1.3 * f));
    }
    text('汚れ', bcx, bcy - blotR - as * 0.9, {
      size: Math.max(9.5, as * 0.95), alpha: a * ba * 0.95, color: C.light, maxWidth: gridW
    });

    var tx = wide ? ox + gridW + W * 0.06 : b.x0;
    var ty = wide ? oy + as * 0.4 : oy + gridW + as * 2.2;
    if (ty + as * 6.0 > b.y1) ty = Math.max(oy + as * 0.4, b.y1 - as * 6.0);
    var tw = wide ? b.x1 - tx : b.x1 - b.x0;
    var xT = wide ? tx : b.x0 + (b.x1 - b.x0) / 2;
    var alignT = wide ? 'left' : 'center';

    var ma = nmsCue(p, 0.10, 0.36);
    text('しくみの例（合計も記録する）', xT, ty, {
      size: as, align: alignT, weight: 700, alpha: a * ma, color: C.indigo, maxWidth: tw
    });
    text('2, ？, 4（合計 11）→ 11 − 2 − 4 = 5！', xT, ty + as * 1.8, {
      size: Math.min(num, as * 1.18), align: alignT, weight: 700, alpha: a * ma, color: C.ink, maxWidth: tw
    });

    var ra = nmsCue(p, 0.55, 0.82);
    text('QRは余りの計算でこの考えを広げ、', xT, ty + as * 3.8, {
      size: as, align: alignT, weight: 700, alpha: a * ra, color: C.verm, maxWidth: tw
    });
    text('汚れたマス（朱色）を自動で復元する', xT, ty + as * 5.3, {
      size: as, align: alignT, alpha: a * ra * 0.95, color: C.ink, maxWidth: tw
    });
    if (f < 0) return;
  }

  function nms2Draw(a) {
    if (a <= 0.01) return;
    var step = S.nms2Step | 0;
    var p = S.nms2P || 0;
    if (step === 0) nms2BarcodeDraw(a, p);
    else nms2QrDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 3：世界じゅうに見られても破られない片道鍵                      */
  /* ================================================================== */
  function nms3Enter(step) {
    nmsEnter(3);
    nms3Reset();
    S.nms3Step = step;
  }
  function nms3Tick(step, ms) {
    S.nms3Step = step;
    S.nms3P = clamp(ms / (NMS3_DUR[step] || 9500), 0, 1);
  }

  function nms3PrimeDraw(a, p) {
    var b = nmsBox();
    var as = nmsAs(), num = nmsVal(), f = fx();
    var narrow = b.narrow;
    var hb = nmsHeading('掛け算は一瞬、分解は何百年', a * 0.95, H * 0.05);

    var top = Math.max(hb + H * 0.03, b.y0 + H * 0.01);
    var gap = W * (narrow ? 0.055 : 0.06);
    var cw = (b.x1 - b.x0 - gap) / 2;
    var ch = Math.min((b.y1 - top - as * 4.6) * 0.94, H * 0.44);
    var rv0 = nmsCue(p, 0.04, 0.34);
    var rv1 = nmsCue(p, 0.26, 0.58);
    var rv2 = nmsCue(p, 0.58, 0.90);

    var cards = [
      { x: b.x0, head: 'かけるのは一瞬', eq: '17 × 23 = 391', sub: '0.001 秒', rv: rv0, hot: false },
      { x: b.x0 + cw + gap, head: '元の2つを探すのは至難', eq: '391 = ? × ?', sub: '何百年', rv: rv1, hot: true }
    ];
    for (var i = 0; i < cards.length; i++) {
      var cd = cards[i];
      nmsCard(cd.x, top, cw, ch, a * cd.rv, cd.hot);
      text(cd.head, cd.x + cw / 2, top + ch * 0.22, {
        size: as, weight: 700, alpha: a * cd.rv, color: cd.hot ? C.verm : C.ink, maxWidth: cw * 0.92
      });
      text(cd.eq, cd.x + cw / 2, top + ch * 0.53, {
        size: Math.min(num + 2, Math.max(12, cw * 0.14)), weight: 700, alpha: a * cd.rv,
        color: cd.hot ? C.verm : C.ink, maxWidth: cw * 0.92
      });
      text(cd.sub, cd.x + cw / 2, top + ch * 0.82, {
        size: Math.min(nmsTitle(), Math.max(13, cw * 0.14)), weight: 700, alpha: a * cd.rv,
        color: cd.hot ? C.verm : C.indigo, maxWidth: cw * 0.92
      });
    }

    /* 手間の比較バー */
    var by = top + ch + as * 2.2;
    var bx = b.x0 + Math.min(W * 0.20, 110);
    var bw = Math.max(40, b.x1 - bx - as * 7);
    var bars = [
      { label: 'かけ算', v: 0.10, col: 'rgba(43,91,132,0.45)', text: '一瞬' },
      { label: '素因数分解', v: 0.96, col: 'rgba(217,78,65,0.55)', text: '爆発的に増える' }
    ];
    for (var k = 0; k < bars.length; k++) {
      var yy = by + k * as * 2.5;
      if (yy > b.y1 - as * 0.8) break;
      text(bars[k].label, b.x0, yy, {
        size: as, align: 'left', weight: 700, alpha: a * rv2, color: C.ink, maxWidth: bx - b.x0 - 4
      });
      ctx.save();
      ctx.globalAlpha = a * rv2;
      ctx.fillStyle = bars[k].col;
      ctx.fillRect(bx, yy - as * 0.62, Math.max(3, bw * bars[k].v), as * 1.24);
      ctx.restore();
      text(bars[k].text, bx + bw + as * 0.5, yy, {
        size: as, align: 'left', alpha: a * rv2 * 0.95, color: C.light,
        maxWidth: Math.max(50, b.x1 - bx - bw - as * 0.6)
      });
    }
    if (f < 0) return;
  }

  function nms3LockDraw(a, p) {
    var b = nmsBox();
    var as = nmsAs(), num = nmsVal(), f = fx();
    var narrow = b.narrow;
    var hb = nmsHeading('誰でも閉められる公開鍵、本人だけ開ける秘密鍵', a * 0.95, H * 0.05);

    var top = Math.max(hb + H * 0.06, b.y0 + H * 0.04);
    var cy = top + Math.min((b.y1 - top) * 0.30, H * 0.16);
    var cols = [b.x0 + (b.x1 - b.x0) * 0.14, W * 0.5, b.x1 - (b.x1 - b.x0) * 0.14];
    var ls = Math.min(W * 0.06, H * 0.10, 42);
    var rvA = nmsCue(p, 0.05, 0.32);
    var rvB = nmsCue(p, 0.30, 0.58);
    var rvC = nmsCue(p, 0.56, 0.84);
    var rvN = nmsCue(p, 0.80, 0.98);

    /* 公開鍵（開いた錠） */
    nmsLock(cols[0], cy, ls, true, a * rvA, C.indigo);
    text('公開鍵', cols[0], cy + ls * 1.9, {
      size: Math.min(nmsTitle(), Math.max(13, ls * 0.42)), weight: 700, alpha: a * rvA,
      color: C.indigo, maxWidth: W * 0.30
    });
    text('世界に配る', cols[0], cy + ls * 2.7, {
      size: Math.max(9.5, as * 0.95), alpha: a * rvA * 0.95, color: C.light, maxWidth: W * 0.30
    });

    /* 暗号文（閉じた錠） */
    nmsLock(cols[1], cy, ls * 1.08, false, a * rvB, C.verm);
    text('暗号文', cols[1], cy + ls * 2.05, {
      size: Math.min(nmsTitle(), Math.max(13, ls * 0.42)), weight: 700, alpha: a * rvB,
      color: C.verm, maxWidth: W * 0.30
    });

    /* 秘密鍵（鍵穴の開いた錠） */
    nmsLock(cols[2], cy, ls, true, a * rvC, C.verm);
    text('秘密鍵', cols[2], cy + ls * 1.9, {
      size: Math.min(nmsTitle(), Math.max(13, ls * 0.42)), weight: 700, alpha: a * rvC,
      color: C.verm, maxWidth: W * 0.30
    });
    text('本人だけ', cols[2], cy + ls * 2.7, {
      size: Math.max(9.5, as * 0.95), alpha: a * rvC * 0.95, color: C.light, maxWidth: W * 0.30
    });

    /* 矢印 */
    var ay = cy - ls * 0.2;
    lineWithArrow(cols[0] + ls * 0.85, ay, cols[1] - ls * 0.90, ay, C.indigo,
      Math.max(1.3, 1.6 * f), a * clamp(rvA * 1.1, 0, 1));
    text('閉める', (cols[0] + cols[1]) / 2, ay - as * 1.3, {
      size: Math.max(9.5, as * 0.95), alpha: a * rvA * 0.95, color: C.indigo, maxWidth: W * 0.20
    });
    lineWithArrow(cols[1] + ls * 0.90, ay, cols[2] - ls * 0.85, ay, C.verm,
      Math.max(1.3, 1.6 * f), a * clamp(rvB * 1.1, 0, 1));
    text('開ける', (cols[1] + cols[2]) / 2, ay - as * 1.3, {
      size: Math.max(9.5, as * 0.95), alpha: a * rvB * 0.95, color: C.verm, maxWidth: W * 0.20
    });

    var sy = Math.min(b.y1 - as * 1.2, cy + ls * 3.8);
    text('中身をのぞかれても、秘密鍵を知らないと開けられない', W / 2, sy, {
      size: as, weight: 700, alpha: a * rvN, color: C.ink, maxWidth: b.x1 - b.x0
    });

    var ny = Math.min(b.y1 - as * 0.3, sy + as * 2.0);
    text('これがネットショッピングを守る公開鍵暗号', W / 2, ny, {
      size: as, alpha: a * rvN * 0.95, color: C.light, maxWidth: b.x1 - b.x0
    });
    if (narrow && num < 0) return;
  }

  function nms3PlayDraw(a) {
    var b = nmsBox();
    var as = nmsAs(), num = nmsVal(), f = fx();
    var narrow = b.narrow;
    var hb = nmsHeading('送る数字を動かして、暗号文と復号をためそう', a * 0.95, H * 0.05);

    var m = nmsMsgVal();
    var c = modPow(m, NMS_E, NMS_N);
    var m2 = modPow(c, NMS_D, NMS_N);

    var top = Math.max(hb + H * 0.05, b.y0 + H * 0.02);
    var gap = Math.max((b.x1 - b.x0) * (narrow ? 0.05 : 0.06), 24);
    var cw = (b.x1 - b.x0 - gap * 2) / 3;
    var ch = Math.min((b.y1 - top - as * 5.0) * 0.92, H * 0.26);
    if (ch < as * 5) ch = Math.max(as * 5, (b.y1 - top) * 0.44);

    var cards = [
      { t: '元の数字', v: String(m), s: '送りたい数字', col: C.ink },
      { t: '暗号文', v: String(c), s: '3乗して33で割った余り', col: C.verm },
      { t: '戻した数字', v: String(m2), s: '7乗して33で割った余り', col: C.indigo }
    ];
    var keys = [
      ['公開鍵', '3乗の余り'],
      ['秘密鍵', '7乗の余り']
    ];
    var i, x;

    for (i = 0; i < 3; i++) {
      x = b.x0 + i * (cw + gap);
      nmsCard(x, top, cw, ch, a, i === 1);
      text(cards[i].t, x + cw / 2, top + ch * 0.22, {
        size: as, alpha: a, color: C.light, maxWidth: cw - 6
      });
      text(cards[i].v, x + cw / 2, top + ch * 0.50, {
        size: Math.min(nmsTitle() + 4, Math.max(num + 6, cw * 0.32)), weight: 700, alpha: a,
        color: i === 2 ? (m2 === m ? C.indigo : C.verm) : cards[i].col, maxWidth: cw - 8
      });
      text(cards[i].s, x + cw / 2, top + ch * 0.80, {
        size: Math.max(9.5, as * 0.92), alpha: a * 0.9, maxWidth: cw - 6
      });
      if (i < 2) {
        var ax0 = x + cw + 2, ax1 = x + cw + gap - 2;
        var ay = top + ch * 0.46;
        lineWithArrow(ax0, ay, ax1, ay, i === 0 ? C.verm : C.indigo,
          Math.max(1.2, 1.5 * f), a);
        var mx = (ax0 + ax1) / 2;
        var ks = Math.max(9.5, Math.min(as * 0.9, 11));
        text(keys[i][0], mx, ay - ks * 2.3, {
          size: ks, alpha: a, color: i === 0 ? C.verm : C.indigo, weight: 700, maxWidth: gap + 12
        });
        text(keys[i][1], mx, ay + ks * 1.6, {
          size: ks, alpha: a * 0.95, color: i === 0 ? C.verm : C.indigo, maxWidth: gap + 14
        });
      }
    }

    var ly = Math.min(b.y1 - as * 3.8, top + ch + as * 2.2);
    text('暗号化：' + m + '³ を 33 で割った余り ＝ ' + c, W / 2, ly, {
      size: as, weight: 700, alpha: a, color: C.ink, maxWidth: b.x1 - b.x0
    });
    text('復号：' + c + '⁷ を 33 で割った余り ＝ ' + m2 + (m2 === m ? ' ✓ ぴったり戻った！' : ''),
      W / 2, ly + as * 1.7, { size: as, weight: 700, alpha: a, color: m2 === m ? C.indigo : C.verm, maxWidth: b.x1 - b.x0 });
    text('33 = 3 × 11 の分解を知る本人だけが「7乗」を作れる', W / 2, ly + as * 3.4, {
      size: as, alpha: a * 0.95, color: C.light, maxWidth: b.x1 - b.x0
    });
    if (f < 0) return;
  }

  function nms3Draw(a) {
    if (a <= 0.01) return;
    var step = S.nms3Step | 0;
    var p = S.nms3P || 0;
    if (step === 0) nms3PrimeDraw(a, p);
    else if (step === 1) nms3LockDraw(a, p);
    else nms3PlayDraw(a);
  }

  /* ================================================================== */
  /* Scene 4：文字も写真も音も、すべて整数でできている                    */
  /* ================================================================== */
  function nms4Enter(step) {
    nmsEnter(4);
    nms4Reset();
    S.nms4Step = step;
  }
  function nms4Tick(step, ms) {
    S.nms4Step = step;
    S.nms4P = clamp(ms / (NMS4_DUR[step] || 9500), 0, 1);
  }

  function nms4BitDraw(a, p) {
    var b = nmsBox();
    var as = nmsAs(), num = nmsVal(), f = fx();
    var hb = nmsHeading('1と0のスイッチ — 重みは 1・2・4・8・16', a * 0.95, H * 0.05);
    var N = 13;
    var bits = nmsBits(N);
    var narrow = b.narrow;
    var spanW = Math.min(b.x1 - b.x0, W * (narrow ? 0.82 : 0.66));
    var stepX = spanW / 5;
    var x0 = b.x0 + (b.x1 - b.x0 - spanW) / 2 + stepX / 2;
    var top = Math.max(hb + H * 0.06, b.y0 + H * 0.03);
    var cy = top + Math.min((b.y1 - top) * 0.36, H * 0.24);
    var r = Math.min(stepX * 0.32, (b.y1 - top) * 0.16, 44);

    text('13 を 5つのスイッチでつくる', W / 2, hb + as * 1.2, {
      size: Math.min(num, as * 1.18), weight: 700, alpha: a, color: C.indigo, maxWidth: b.x1 - b.x0
    });
    for (var i = 0; i < 5; i++) {
      var flick = rnd(i * 5 + Math.floor(p * 24));
      var on = (p < 0.42) ? (flick > 0.5 ? 1 : 0) : bits[i];
      nmsBulb(x0 + i * stepX, cy, r, on, a, String(bits[i]), String(16 >> i));
    }
    var eqY = Math.min(b.y1 - as * 2.8, cy + r * 2.0);
    var la = nmsCue(p, 0.40, 0.62);
    text('13 = 8 + 4 + 1 = (' + nmsBinStr(N) + ')₂', W / 2, eqY, {
      size: Math.min(num + 1, as * 1.2), weight: 700, alpha: a * la, color: C.ink, maxWidth: b.x1 - b.x0
    });
    text('点いている電球の重みを足すと、その数になる', W / 2, eqY + as * 2.2, {
      size: as, alpha: a * nmsCue(p, 0.55, 0.85) * 0.95, color: C.light, maxWidth: b.x1 - b.x0
    });
    if (f < 0) return;
  }

  function nms4PlayDraw(a) {
    var b = nmsBox();
    var as = nmsAs(), num = nmsVal();
    var hb = nmsHeading('N を5つの電球でつくってみよう', a * 0.95, H * 0.05);
    var N = nmsBitVal();
    var bits = nmsBits(N);
    var narrow = b.narrow;
    var spanW = Math.min(b.x1 - b.x0, W * (narrow ? 0.82 : 0.66));
    var stepX = spanW / 5;
    var x0 = b.x0 + (b.x1 - b.x0 - spanW) / 2 + stepX / 2;
    var top = Math.max(hb + H * 0.06, b.y0 + H * 0.02);
    var cy = top + Math.min((b.y1 - top) * 0.38, H * 0.24);
    var r = Math.min(stepX * 0.32, (b.y1 - top) * 0.16, 44);
    var i, sum = 0, terms = [];

    for (i = 0; i < 5; i++) {
      nmsBulb(x0 + i * stepX, cy, r, bits[i], a, String(bits[i]), String(16 >> i));
      if (bits[i]) { sum += (16 >> i); terms.push(String(16 >> i)); }
    }
    var eqY = Math.min(b.y1 - as * 2.9, cy + r * 2.0);
    var eq = N + ' = ' + (terms.length ? terms.join(' + ') : '0') + ' = (' + nmsBinStr(N) + ')₂';
    text(eq, W / 2, eqY, {
      size: Math.min(num + 1, as * 1.2), weight: 700, alpha: a, color: C.ink, maxWidth: b.x1 - b.x0
    });
    text('重み  16   8   4   2   1', W / 2, eqY + as * 2.2, {
      size: as, alpha: a * 0.9, color: C.light, maxWidth: b.x1 - b.x0
    });
  }

  function nms4MediaDraw(a, p) {
    var b = nmsBox();
    var as = nmsAs(), num = nmsVal(), f = fx();
    var narrow = b.narrow;
    var hb = nmsHeading('文字も写真も音も、すべて整数のビット列', a * 0.95, H * 0.05);
    var i, j;

    var rows = [
      { label: '文字「あ」', bits: '01000001', kind: 0, col: C.indigo, note: '文字コード' },
      { label: '写真の色', bits: '10110010', kind: 1, col: C.verm, note: '赤・緑・青の強さ' },
      { label: '音楽の音', bits: '01101001', kind: 2, col: C.indigo, note: '波の高さ' }
    ];
    var top = Math.max(hb + H * 0.04, b.y0 + H * 0.01);
    var labelW = Math.min(b.x1 - b.x0, narrow ? W * 0.30 : W * 0.20);
    var bx0 = b.x0 + labelW + as * 0.8;
    var rowH = Math.min((b.y1 - top) / 3, H * 0.18);
    var n = 8;
    var bw = Math.min(26, (b.x1 - bx0 - as * 1.2) / n);

    for (i = 0; i < 3; i++) {
      var rv = nmsCue(p, 0.05 + i * 0.16, 0.30 + i * 0.16);
      if (rv <= 0.01) continue;
      var cy = top + rowH * (i + 0.5);
      text(rows[i].label, b.x0, cy - as * 0.55, {
        size: as, align: 'left', weight: 700, alpha: a * rv, color: rows[i].col, maxWidth: labelW
      });
      text(rows[i].note, b.x0, cy + as * 0.8, {
        size: Math.max(9.5, as * 0.88), align: 'left', alpha: a * rv * 0.9,
        color: C.light, maxWidth: labelW
      });
      /* 小アイコン */
      var ix = b.x0 + labelW * 0.42;
      if (rows[i].kind === 0) {
        text('あ', ix, cy + as * 0.1, {
          size: Math.min(22, as * 1.7), weight: 700, alpha: a * rv * 0.85, color: C.ink, maxWidth: labelW * 0.5
        });
      } else if (rows[i].kind === 1) {
        for (j = 0; j < 4; j++) {
          ctx.save();
          ctx.globalAlpha = a * rv * (0.28 + 0.18 * j);
          ctx.fillStyle = j % 2 ? C.indigo : C.verm;
          ctx.fillRect(ix - as * 1.0 + (j % 2) * as * 0.55, cy - as * 0.6 + Math.floor(j / 2) * as * 0.55, as * 0.5, as * 0.5);
          ctx.restore();
        }
      } else {
        var pts = [];
        for (j = 0; j <= 16; j++) {
          pts.push([ix - as * 1.1 + as * 2.2 * j / 16, cy - Math.sin(j / 16 * NMS_TAU * 2) * as * 0.55]);
        }
        nmsPoly(pts, a * rv, { color: C.indigo, width: Math.max(1.2, 1.5 * f), seed: 160 });
      }
      /* ビット列 */
      for (j = 0; j < n; j++) {
        var on = rows[i].bits.charAt(j) === '1';
        text(rows[i].bits.charAt(j), bx0 + bw * (j + 0.5), cy, {
          size: Math.min(num, Math.max(10, bw * 0.72)), weight: 700, alpha: a * rv,
          color: on ? C.verm : C.light, maxWidth: bw
        });
      }
    }
    var ny = Math.min(b.y1 - as * 0.4, top + rowH * 3 + as * 0.8);
    text('どれも 0 と 1 の列に翻訳して記録する', W / 2, ny, {
      size: as, weight: 700, alpha: a * nmsCue(p, 0.55, 0.9), color: C.ink, maxWidth: b.x1 - b.x0
    });
  }

  function nms4Draw(a) {
    if (a <= 0.01) return;
    var step = S.nms4Step | 0;
    var p = S.nms4P || 0;
    if (step === 0) nms4BitDraw(a, p);
    else if (step === 1) nms4PlayDraw(a);
    else nms4MediaDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 5：まとめ                                                     */
  /* ================================================================== */
  function nms5Enter(step) {
    nmsEnter(5);
    nms5Reset();
    S.nms5Step = step;
  }
  function nms5Tick(step, ms) {
    S.nms5Step = step;
    S.nms5P = clamp(ms / (NMS5_DUR[step] || 9500), 0, 1);
  }

  function nms5Card(x, y, w, h, title, sub, kind, alpha) {
    if (alpha <= 0.01) return;
    nmsCard(x, y, w, h, alpha, false);
    var gs = Math.min(w, h) * 0.20;
    nmsGlyph(kind, x + w * 0.18, y + h * 0.40, gs, alpha);
    var tsz = Math.max(13, Math.min(nmsTitle(), w * 0.15));
    text(title, x + w * 0.33, y + h * 0.36, {
      size: tsz, weight: 700, align: 'left', alpha: alpha, maxWidth: w * 0.62
    });
    text(sub, x + w * 0.33, y + h * 0.68, {
      size: nmsNote(), align: 'left', alpha: alpha * 0.9, color: C.light, maxWidth: w * 0.62
    });
  }

  function nms5RecapDraw(a, p) {
    var b = nmsBox();
    var as = nmsAs();
    var narrow = b.narrow;
    var hb = nmsHeading('3つの場面、1つの道具', a * 0.95, H * 0.05);
    var i;
    var titles = ['ミスを見つける', '秘密を守る', 'すべて0と1で運ぶ'];
    var subs = ['バーコード・QR', '素数の公開鍵', '文字・写真・音'];
    var top = Math.max(hb + H * 0.04, b.y0);

    if (narrow) {
      var cw = b.x1 - b.x0, chh = Math.min(H * 0.14, (b.y1 - top) / 3 - H * 0.02), gap = H * 0.02;
      for (i = 0; i < 3; i++) {
        nms5Card(b.x0, top + i * (chh + gap), cw, chh, titles[i], subs[i], i,
          a * nmsCue(p, 0.10 + i * 0.18, 0.34 + i * 0.18));
      }
    } else {
      var gapX = W * 0.018;
      var cardW = (b.x1 - b.x0 - gapX * 2) / 3;
      var cardH = Math.min(H * 0.38, (b.y1 - top) * 0.86);
      for (i = 0; i < 3; i++) {
        nms5Card(b.x0 + i * (cardW + gapX), top, cardW, cardH, titles[i], subs[i], i,
          a * nmsCue(p, 0.10 + i * 0.18, 0.34 + i * 0.18));
      }
    }
    nmsCaption(['バーコードの検算も、素数の鍵も、0と1の列も'], a * nmsCue(p, 0.5, 0.85) * 0.92);
  }

  function nms5CloseDraw(a, p) {
    var b = nmsBox();
    var as = nmsAs(), f = fx();
    var narrow = b.narrow;
    var hb = nmsHeading('整数は、デジタル社会の縁の下の力持ち', a * 0.95, H * 0.06);

    var cy = Math.max(hb + H * 0.10, H * 0.34);
    if (cy > b.y1 - H * 0.22) cy = Math.max(hb + as * 2, b.y1 - H * 0.22);
    var xs = [W * (narrow ? 0.22 : 0.28), W * 0.5, W * (narrow ? 0.78 : 0.72)];
    var r = Math.min(W * 0.075, H * 0.10, 46);
    var labels = ['余り', '素数', '0と1'];
    var cols = [C.indigo, C.verm, C.ink];
    var i;

    for (i = 0; i < 3; i++) {
      var rv = nmsCue(p, 0.05 + i * 0.14, 0.32 + i * 0.14);
      ctx.save();
      ctx.globalAlpha = a * rv * 0.95;
      ctx.strokeStyle = cols[i];
      ctx.lineWidth = Math.max(1.3, 1.6 * f);
      ctx.beginPath();
      ctx.arc(xs[i], cy, r, 0, NMS_TAU);
      ctx.stroke();
      ctx.restore();
      if (i === 0) {
        nmsClock(xs[0], cy, r * 0.72, 15, a * rv, false);
      } else if (i === 1) {
        nmsLock(xs[1], cy - r * 0.05, r * 0.72, false, a * rv, C.verm);
      } else {
        text('01', xs[2], cy, {
          size: Math.min(r * 0.86, 30), weight: 700, alpha: a * rv, color: C.ink, maxWidth: r * 1.7
        });
      }
      text(labels[i], xs[i], cy + r + as * 1.3, {
        size: Math.min(nmsTitle(), Math.max(13, r * 0.42)), weight: 700, alpha: a * rv,
        color: cols[i], maxWidth: W * 0.3
      });
    }

    var sa = nmsCue(p, 0.60, 0.95);
    var sy = Math.min(b.y1 - as * 2.2, cy + r + as * 4.0);
    text('余りでミスを防ぎ、素数で秘密を守り、0と1で運ぶ', W / 2, sy, {
      size: Math.min(nmsTitle(), Math.max(13, as * 1.24)), weight: 700, alpha: a * sa,
      color: C.ink, maxWidth: b.x1 - b.x0
    });
    text('詳しい計算の仕方は、これから学べば大丈夫', W / 2, sy + as * 2.2, {
      size: as, alpha: a * sa * 0.95, color: C.light, maxWidth: b.x1 - b.x0
    });
    if (f < 0) return;
  }

  function nms5Draw(a) {
    if (a <= 0.01) return;
    var step = S.nms5Step | 0;
    var p = S.nms5P || 0;
    if (step === 0) nms5RecapDraw(a, p);
    else nms5CloseDraw(a, p);
  }

  /* ================================================================== */
  /* 体験（nms_msg / nms_bit）の状態とプロンプト                          */
  /* ================================================================== */
  function nmsMsgVal() {
    var v = S.nmsMsg;
    if (v == null || !isFinite(v)) v = 7;
    return clamp(Math.round(v), 2, 15);
  }
  function nmsSetMsg(v) {
    S.nmsMsg = clamp(Math.round(v), 2, 15);
    if (nValue) nValue.textContent = String(nmsMsgVal());
  }

  function nmsBitVal() {
    var v = S.nmsBit;
    if (v == null || !isFinite(v)) v = 13;
    return clamp(Math.round(v), 0, 31);
  }
  function nmsSetBit(v) {
    S.nmsBit = clamp(Math.round(v), 0, 31);
    if (nValue) nValue.textContent = String(nmsBitVal());
  }

  function nmsMsgText() {
    var m = nmsMsgVal();
    var c = modPow(m, NMS_E, NMS_N);
    var r = modPow(c, NMS_D, NMS_N);
    return '送る数字 ' + m + ' ／ 暗号文 ' + c + ' ／ 復号すると ' + r;
  }
  function nmsBitText() {
    var n = nmsBitVal();
    return 'N = ' + n + ' ／ 2進数 (' + nmsBinStr(n) + ')₂';
  }

  function nmsPromptText() {
    var k = promptKind();
    if (k === 'nms_msg') return nmsMsgText();
    if (k === 'nms_bit') return nmsBitText();
    return '';
  }

  function nmsSyncReadout() {
    if (!readoutEl) return;
    var want = nmsPromptText();
    if (!want) return;
    if (readoutEl.textContent !== want) readoutEl.textContent = want;
  }

  var NMS_PROMPTS = {
    nms_msg: {
      title: '送る数字を動かしてみよう',
      hint: 'スライダー（または ← → キー）で送りたい数字を動かすと、公開鍵で暗号の数字に変わり、秘密鍵でぴったり元の数字に戻ります。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: '送る数字',
        min: 2, max: 15, step: 1,
        get: function () { return nmsMsgVal(); },
        set: function (v) { nmsSetMsg(v); },
        format: function (v) { return String(Math.round(v)); },
        valueText: function () { return nmsMsgText(); }
      },
      onShow: function () { if (nValue) nValue.textContent = String(nmsMsgVal()); },
      readout: function () { nmsSyncReadout(); }
    },
    nms_bit: {
      title: '数字を2進法にしてみよう',
      hint: 'スライダー（または ← → キー）で0〜31の数を動かすと、5つの電球の点き方と2進数の式が同時に変わります。どの重みを足せばその数になるか探してみましょう。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: '10進数 N',
        min: 0, max: 31, step: 1,
        get: function () { return nmsBitVal(); },
        set: function (v) { nmsSetBit(v); },
        format: function (v) { return String(Math.round(v)); },
        valueText: function () { return nmsBitText(); }
      },
      onShow: function () { if (nValue) nValue.textContent = String(nmsBitVal()); },
      readout: function () { nmsSyncReadout(); }
    }
  };

  /* ================================================================== */
  /* 13ステップ                                                          */
  /* ================================================================== */
  var STEPS_NUM_STD = [
    /* ---- Scene 1：整数と暗号ってざっくり何？ ---- */
    {
      id: 'nms1-def', unit: 'num_std', scene: 1, dur: 10000, voiceAt: 0.25,
      speech: '整数の数学は、ざっくり言うと「割り算の余り」と「素数という数の粒」の性質を使って、デジタル情報を正確に、そして安全にやり取りするための道具です。',
      enter: function () { nms1Enter(0); },
      tick: function (p, ms) { nms1Tick(0, ms); }
    },
    {
      id: 'nms1-clock', unit: 'num_std', scene: 1, dur: 9500, voiceAt: 0.25,
      speech: '十時の五時間後は十五時ではなく三時。このように「割った余りだけを見るルール」と、「大きな数を素数に分ける難しさ」が、今のインターネット社会をまるごと支えているんです。',
      enter: function () { nms1Enter(1); },
      tick: function (p, ms) { nms1Tick(1, ms); }
    },
    {
      id: 'nms1-bridge', unit: 'num_std', scene: 1, dur: 7500, voiceAt: 0.25,
      speech: '難しい証明や計算手順は今は覚えなくて大丈夫。「余りでミスを見抜き、素数で秘密を守る」とだけ知っていれば、整数の大活躍が見えてきます。',
      enter: function () { nms1Enter(2); },
      tick: function (p, ms) { nms1Tick(2, ms); }
    },
    /* ---- Scene 2：ミスを一瞬で見つけ・直す仕組み ---- */
    {
      id: 'nms2-barcode', unit: 'num_std', scene: 2, dur: 11500, voiceAt: 0.25,
      speech: 'レジで読み取るバーコードや本の番号の最後の一桁は、ミス発見専用の見張り番です。全部の桁を足した合計が、必ず十で割り切れるように最後の一桁を決めてあります。だから途中で一桁でも読み間違えると十で割り切れなくなり、レジが一瞬でミスに気づくんです。',
      enter: function () { nms2Enter(0); },
      tick: function (p, ms) { nms2Tick(0, ms); }
    },
    {
      id: 'nms2-qr', unit: 'num_std', scene: 2, dur: 9500, voiceAt: 0.25,
      speech: 'たとえば三つの数字と一緒に合計も記録しておけば、一つ汚れても引き算で元に戻せます。QRコードが一部汚れても読めるのは、余りの計算を使って欠けた部分を自動復元しているからなんです。',
      enter: function () { nms2Enter(1); },
      tick: function (p, ms) { nms2Tick(1, ms); }
    },
    /* ---- Scene 3：世界じゅうに見られても破られない片道鍵 ---- */
    {
      id: 'nms3-prime', unit: 'num_std', scene: 3, dur: 10000, voiceAt: 0.25,
      speech: 'ネット通販でカード番号を送るとき、相手に合鍵を手渡しできません。そこで使うのが「二つの大きな素数を掛けるのは一瞬なのに、掛け合わせた数から元の二つを見つけるのは何百年もかかる」という片道ルールです。',
      enter: function () { nms3Enter(0); },
      tick: function (p, ms) { nms3Tick(0, ms); }
    },
    {
      id: 'nms3-lock', unit: 'num_std', scene: 3, dur: 11500, voiceAt: 0.25,
      speech: '掛け合わせた巨大な数だけを世界中に公開しても、元の二つの素数はバレません。だから誰でも鍵をかけられる「公開鍵」を全員に配り、元の素数を作った本人だけが「秘密鍵」で開ける。これがネットショッピングやメッセージを守る公開鍵暗号なんです。',
      enter: function () { nms3Enter(1); },
      tick: function (p, ms) { nms3Tick(1, ms); }
    },
    {
      id: 'nms3-play', unit: 'num_std', scene: 3, dur: 7000, voiceAt: 0.25,
      interactive: true, interactiveKind: 'nms_msg',
      speech: '送りたい数字を動かして、公開鍵で暗号の数字に変わり、秘密鍵でぴったり元の数字へ戻る様子を確かめてみましょう。',
      enter: function () { nms3Enter(2); },
      tick: function (p, ms) { nms3Tick(2, ms); }
    },
    /* ---- Scene 4：文字も写真も音も、すべて整数でできている ---- */
    {
      id: 'nms4-bit', unit: 'num_std', scene: 4, dur: 10000, voiceAt: 0.25,
      speech: 'そもそもコンピュータの中にあるのは、電気のオンとオフ、つまり一とゼロのスイッチだけです。一、二、四、八、十六と二倍ずつ増える重みを組み合わせれば、どんな数字も表せます。',
      enter: function () { nms4Enter(0); },
      tick: function (p, ms) { nms4Tick(0, ms); }
    },
    {
      id: 'nms4-play', unit: 'num_std', scene: 4, dur: 7000, voiceAt: 0.25,
      interactive: true, interactiveKind: 'nms_bit',
      speech: 'スライダーで数字を動かして、どの電球が光ればその数字を作れるか確かめてみましょう。',
      enter: function () { nms4Enter(1); },
      tick: function (p, ms) { nms4Tick(1, ms); }
    },
    {
      id: 'nms4-media', unit: 'num_std', scene: 4, dur: 9500, voiceAt: 0.25,
      speech: '文字には番号表を、色は赤緑青の強さを、音は波の高さをすべて整数に翻訳してゼロと一で記録します。だから写真も音楽もコピーして劣化せず、世界じゅうへ一瞬で届くんです。',
      enter: function () { nms4Enter(2); },
      tick: function (p, ms) { nms4Tick(2, ms); }
    },
    /* ---- Scene 5：まとめ ---- */
    {
      id: 'nms5-recap', unit: 'num_std', scene: 5, dur: 9500, voiceAt: 0.25,
      speech: 'バーコードやQRコードのミス防止も、ネット通販を守る素数の鍵も、文字や写真を運ぶゼロと一も。すべて整数の性質が生み出した仕組みでした。',
      enter: function () { nms5Enter(0); },
      tick: function (p, ms) { nms5Tick(0, ms); }
    },
    {
      id: 'nms5-close', unit: 'num_std', scene: 5, dur: 7500, voiceAt: 0.25,
      speech: '詳しい計算の仕方はこれから学べば大丈夫。整数は、デジタル社会を正確で安全に動かすための縁の下の力持ちです。',
      enter: function () { nms5Enter(1); },
      tick: function (p, ms) { nms5Tick(1, ms); }
    }
  ];

  /* ================================================================== */
  /* 高校数学メモ（シーンごとに平易なひとこと）                            */
  /* ================================================================== */
  var NMS_MATH_NOTES = {
    1: {
      title: '余りと素数',
      eqs: '15 ÷ 12 = 1 あまり 3\n17 × 23 = 391（一瞬）\n391 = 17 × 23 を見つけるのは大変',
      body: '整数の性質は「割り算の余り」と「素数（1と自分以外で割れない数）」の2つが主役です。'
    },
    2: {
      title: '検査数字と誤り訂正',
      eqs: '検査数字：合計が 10 で割り切れるように最後の桁を決める\n誤り訂正：3つの数と合計を記録 → 1つ欠けても引き算で復元',
      body: '余りがルール通りかを確かめるだけで、読み違いや欠けたデータに気づけます。'
    },
    3: {
      title: '公開鍵暗号と素因数分解',
      eqs: '暗号化：c = m³ mod 33\n復号：m = c⁷ mod 33\n33 = 3 × 11 を知る人だけが「7乗」を作れる',
      body: 'かけ算は誰でもすぐできますが、大きな数の素因数分解は非常に困難。この片道性が秘密を守ります。'
    },
    4: {
      title: '2進法とビット',
      eqs: '13 = 8 + 4 + 1 = (01101)₂\n5ビットで 2⁵ = 32 通り（0〜31）\n8ビットで 256 通り',
      body: 'コンピュータは0と1しか扱いません。文字・色・音もすべて整数のビット列に翻訳されます。'
    },
    5: {
      title: '整数が支えるデジタル社会',
      eqs: '余り → 検査・誤り訂正\n素数 → 公開鍵暗号\n0と1 → すべてのデータ',
      body: '小学校で習う割り算の余りから、高度な暗号まで、整数のルールがデジタル社会を支えています。'
    }
  };

  /* ================================================================== */
  /* ミッション（体験のお題）                                             */
  /* ================================================================== */
  var NMS_MISSION_GOALS = {
    nms_msg: {
      goal: 'お題：暗号にしても数字が変わらない「送る数字」を探そう',
      clearText: 'クリア！10・11・12 は暗号にしても同じ数になる！',
      check: function (v) {
        var m = Math.round(v);
        return m === 10 || m === 11 || m === 12;
      }
    },
    nms_bit: {
      goal: 'お題：5つの電球を全部点けて 31 を作ってみよう',
      clearText: 'クリア！31 = 16 + 8 + 4 + 2 + 1、全部の電球が点いた！',
      check: function (v) { return Math.round(v) >= 31; }
    }
  };

  /* ================================================================== */
  /* 登録                                                                */
  /* ================================================================== */
  nmsResetAll();

  registerExternalUnit({
    key: 'num_std',
    order: 10,
    hiddenCard: true,
    title: '整数・暗号 — 「余りと素数」でデジタル世界を守る道具',
    short: '整数・暗号',
    sub: '— ミスを見つけ、ネットの秘密を守る',
    sceneTitles: {
      1: '整数と暗号ってざっくり何？',
      2: 'ミスを一瞬で見つけ・直す仕組み',
      3: '世界じゅうに見られても破られない片道鍵',
      4: '文字も写真も音も、すべて整数でできている',
      5: 'まとめ：デジタル社会を支える整数の力'
    },
    total: 5,
    endTitle: '「余り」と素数が、デジタル社会を正確で安全にする',
    endText: 'バーコードやQRコードのミス防止も、ネット通販を守る素数の鍵も、文字や写真を運ぶゼロと一も。すべて整数の性質が生み出した仕組みでした。',
    canvasLabel: '紙に描いた手描き風のアニメーション。余りの時計と素数の粒、十時から五時間後で三時になる時計、バーコードと検査数字のミス発見、汚れて復元されるQRコード、素数の掛け算と分解の難しさ、公開鍵と秘密鍵の南京錠、送る数字を暗号にして戻す体験、5つの電球で表す2進法、文字・写真・音が0と1になる図、まとめの3枚のカードを5つのシーンで表示します。',
    /* 厳密版（num）の事例図鑑アイコンをそのまま使う。未登録なら null */
    exGlyph: function (a, b, c, d, e) {
      return UNITS.num && UNITS.num.exGlyph ? UNITS.num.exGlyph(a, b, c, d, e) : null;
    },
    mathNotes: NMS_MATH_NOTES,
    missionGoals: NMS_MISSION_GOALS,
    steps: STEPS_NUM_STD,
    audioMs: STD_AUDIO_MS,
    prompts: NMS_PROMPTS,
    draw: function () {
      if (S.nms1A > 0.01) nms1Draw(S.nms1A);
      if (S.nms2A > 0.01) nms2Draw(S.nms2A);
      if (S.nms3A > 0.01) nms3Draw(S.nms3A);
      if (S.nms4A > 0.01) nms4Draw(S.nms4A);
      if (S.nms5A > 0.01) nms5Draw(S.nms5A);
    },
    resetState: function () { nmsResetAll(); },
    resetStep: function (st) { nmsResetStep(st); },
    alphas: [
      ['nms1A', 'nms1AT'], ['nms2A', 'nms2AT'], ['nms3A', 'nms3AT'],
      ['nms4A', 'nms4AT'], ['nms5A', 'nms5AT']
    ]
  });
}());
