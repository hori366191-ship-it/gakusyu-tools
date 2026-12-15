/* ================================================================== */
/* 単元11（標準版）「整数と暗号 — 「余りと素数」でデジタル社会を守る」     */
/*   src/units/std-11-num.js                                          */
/*   厳密版 num.js とは完全に分離したキー・状態・プロンプトを使う。        */
/*   （key: num_std / S.nms* / ステップID nms1-* / プロンプト            */
/*     nms_digits・nms_dh / アルファ S.nms1A〜S.nms5A）                    */
/*   build.mjs が template.html の IIFE 内（registerExternalUnit の位置） */
/*   へ結合する独立した断片。外側とは registerExternalUnit だけでつながる。 */
/* ================================================================== */
(function () {
  'use strict';

  var NMS_TAU = Math.PI * 2;

  var NMS_OK = '#2E7D32';   /* 正しい判定の緑 */

  /* ------------------------------------------------------------------ */
  /* 音声の実測長（build 時に自動で埋まる。空なら dur だけで進行する）     */
  /* ------------------------------------------------------------------ */
  var STD_AUDIO_MS = {
    /*__AUTO_AUDIO_MS__*/
    'nms1-hook': 25680,
    'nms1-clock': 31060,
    'nms2-barcode': 29350,
    'nms2-qr': 31270,
    'nms3-easy': 25932,
    'nms3-scale': 47868,
    'nms3-play': 10668,
    'nms3-why-oneway': 29268,
    'nms3-how-prime': 39348,
    'nms4-color': 51950,
    'nms4-clockmix': 57390,
    'nms4-play': 15610,
    'nms5-wrap': 28320,
  };

  /* 各ステップの設計尺（tick の進み具合を ms から決める） */
  var NMS1_DUR = [22000, 24000];
  var NMS2_DUR = [27000, 26000];
  var NMS3_DUR = [12000, 18000, 9000, 14000, 18000];
  var NMS4_DUR = [29000, 32000, 14000];
  var NMS5_DUR = [24000];

  /* 桁数スライダーの6段階（かける時間は一瞬のまま、戻す時間だけが爆発的に増える） */
  var NMS_DIGIT_LEVELS = [
    { digits: 2, label: '2桁', eq: '2 × 7 = 14', mulTime: '0.0001秒（一瞬）', mulFrac: 0.04, facTime: '0.0001秒（すぐバレる！）', facFrac: 0.05, note: 'これなら誰でもすぐ「2 × 7」と分かってしまう' },
    { digits: 5, label: '5桁', eq: '103 × 107 = 11,021', mulTime: '0.0001秒（一瞬）', mulFrac: 0.04, facTime: '暗算はムリ（PCなら一瞬）', facFrac: 0.14, note: '人間には大変だが、コンピュータならすぐ解ける' },
    { digits: 20, label: '20桁', eq: '10桁 × 10桁 ＝ 20桁', mulTime: '0.0001秒（一瞬）', mulFrac: 0.05, facTime: 'パソコンで数秒', facFrac: 0.28, note: 'まだ普通のパソコンでも数秒で元の2つが見つかる' },
    { digits: 100, label: '100桁', eq: '50桁 × 50桁 ＝ 100桁', mulTime: '0.0002秒（一瞬）', mulFrac: 0.06, facTime: 'スパコンで数年', facFrac: 0.56, note: '桁が増えると、戻す手間だけ一気に跳ね上がる' },
    { digits: 300, label: '300桁', eq: '150桁 × 150桁 ＝ 300桁', mulTime: '0.0005秒（一瞬）', mulFrac: 0.07, facTime: '何万年〜何億年', facFrac: 0.80, note: 'もはや現実的な時間では元に戻せない' },
    { digits: 600, label: '600桁', eq: '300桁 × 300桁 ＝ 600桁', mulTime: '0.001秒（一瞬！）', mulFrac: 0.08, facTime: '何億年以上（宇宙が終わっても無理！）', facFrac: 0.98, note: '本番のネット暗号レベル！行くのは一瞬、戻るのだけは不可能' }
  ];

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
      /* 右端の縦バーから少し離し、バー下端より下で折り返す */
      ctx.moveTo(x + s * 0.62, y + s * 0.12);
      ctx.lineTo(x + s * 0.74, y + s * 0.44);
      ctx.lineTo(x + s * 1.06, y - s * 0.24);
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
      /* 時計の文字盤＋下に黄・赤・青の3色丸（時計の掛け算・混ぜ合わせ） */
      var cols = ['#E8C547', '#D94E41', '#2B5B84'], ci;
      var clockR = Math.max(3, s * 0.40);
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = Math.max(1.1, 1.3 * f);
      ctx.beginPath();
      ctx.arc(x, y - s * 0.34, clockR, 0, NMS_TAU);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x, y - s * 0.34);
      ctx.lineTo(x, y - s * 0.34 - clockR * 0.68);
      ctx.moveTo(x, y - s * 0.34);
      ctx.lineTo(x + clockR * 0.55, y - s * 0.34 + clockR * 0.30);
      ctx.stroke();
      for (ci = 0; ci < 3; ci++) {
        ctx.fillStyle = cols[ci];
        ctx.beginPath();
        ctx.arc(x - s * 0.52 + ci * s * 0.52, y + s * 0.42, Math.max(2.5, s * 0.24), 0, NMS_TAU);
        ctx.fill();
      }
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

  /* 累乗剰余（ループ計算。5^a mod 23 等に使う） */
  function nmsModPow(base, exp, mod) {
    var r = 1 % mod, b = ((base % mod) + mod) % mod, e = Math.round(exp);
    while (e > 0) {
      if (e & 1) r = (r * b) % mod;
      b = (b * b) % mod;
      e >>= 1;
    }
    return r;
  }

  /* 絵の具バケツ（台形＋縁） */
  function nmsBucket(cx, cy, r, color, alpha) {
    if (alpha <= 0.01 || r < 3) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(cx - r, cy - r * 0.72);
    ctx.lineTo(cx - r * 0.70, cy + r * 0.88);
    ctx.lineTo(cx + r * 0.70, cy + r * 0.88);
    ctx.lineTo(cx + r, cy - r * 0.72);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(34,34,34,.55)';
    ctx.lineWidth = Math.max(1.1, 1.3 * fx());
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - r * 1.10, cy - r * 0.72);
    ctx.lineTo(cx + r * 1.10, cy - r * 0.72);
    ctx.stroke();
    ctx.restore();
  }

  /* 23文字盤のミニ時計（K を針でさす） */
  function nmsClock23(cx, cy, R, K, alpha) {
    var f = fx(), i, ang;
    if (alpha <= 0.01 || R < 4) return;
    ctx.save();
    ctx.globalAlpha = alpha * 0.92;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = Math.max(1.2, 1.5 * f);
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, NMS_TAU);
    ctx.stroke();
    ctx.restore();
    for (i = 0; i < 23; i++) {
      ang = (i / 23) * NMS_TAU - Math.PI / 2;
      nmsPoly([
        [cx + Math.cos(ang) * R * 0.87, cy + Math.sin(ang) * R * 0.87],
        [cx + Math.cos(ang) * R * 0.98, cy + Math.sin(ang) * R * 0.98]
      ], alpha * 0.65, { width: 1, seed: 80 + i, jitter: 0 });
    }
    text('0', cx, cy - R * 0.70, {
      size: Math.max(9, Math.min(nmsAs(), R * 0.36)), weight: 700,
      alpha: alpha, color: C.ink, maxWidth: R * 0.5
    });
    ang = (K / 23) * NMS_TAU - Math.PI / 2;
    inkPts([[cx, cy], [cx + Math.cos(ang) * R * 0.64, cy + Math.sin(ang) * R * 0.64]], {
      color: C.verm, width: Math.max(2, 2.4 * f), jitter: 0.15, seed: 63, alpha: alpha
    });
    nmsDot(cx, cy, Math.max(2, 2.6 * f), C.ink, alpha);
  }

  /* 緑のチェック印（円＋✓） */
  function nmsCheckMark(cx, cy, r, alpha, color) {
    if (alpha <= 0.01 || r < 3) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color || NMS_OK;
    ctx.lineWidth = Math.max(1.4, 1.8 * fx());
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, NMS_TAU);
    ctx.stroke();
    ctx.restore();
    nmsPoly([
      [cx - r * 0.52, cy + r * 0.02],
      [cx - r * 0.16, cy + r * 0.38],
      [cx + r * 0.58, cy - r * 0.42]
    ], alpha, { color: color || NMS_OK, width: Math.max(1.8, 2.2 * fx()), seed: 91, jitter: 0.08 });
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
    S.nmsDigIdx = 0;
    S.nmsDhA = 2;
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
  /* Scene 1：レジのミス発見とスマホの秘密 ― 余りと素数                     */
  /* ================================================================== */
  function nms1Enter(step) {
    nmsEnter(1);
    nms1Reset();
    S.nms1Step = step;
  }
  function nms1Tick(step, p) {
    S.nms1Step = step;
    S.nms1P = clamp(p || 0, 0, 1);
  }

  function nms1HookDraw(a, p) {
    var b = nmsBox();
    var as = nmsAs(), num = nmsVal(), f = fx(), narrow = b.narrow;
    var hb = nmsHeading('レジのミス発見とスマホの秘密、正体は？', a * 0.95, H * 0.05);
    var top = Math.max(hb + H * 0.03, b.y0 + H * 0.005);
    var availH = b.y1 - top;
    var badgeH = as * 2.1;
    var cardH = (availH - badgeH - H * (narrow ? 0.02 : 0.035)) * (narrow ? 0.97 : 0.88);
    if (cardH < H * 0.30) cardH = Math.max(H * 0.30, availH - badgeH - H * 0.03);
    var gap = W * (narrow ? 0.05 : 0.055);
    var cw = (b.x1 - b.x0 - gap) / 2;
    var rvA = nmsCue(p, 0.03, 0.30);
    var rvB = nmsCue(p, 0.24, 0.52);
    var rvS = nmsCue(p, 0.50, 0.85);
    var pad = cw * 0.09;
    var subSize = narrow ? Math.max(9.5, as * 0.85) : Math.max(9.5, as * 0.92);

    /* 左：バーコードスキャン（エラー検出シールド） */
    nmsCard(b.x0, top, cw, cardH, a * rvA, false);
    var lcx = b.x0 + cw / 2;
    text('レジのバーコード', lcx, top + as * 1.25, {
      size: Math.min(num, Math.max(11, cw * 0.13)), weight: 700, alpha: a * rvA,
      color: C.ink, maxWidth: cw * 0.92
    });
    var barsY = top + as * (narrow ? 2.0 : 2.6);
    var barsH = narrow ? Math.min(cardH * 0.22, H * 0.11) : Math.min(cardH * 0.34, H * 0.16);
    nms2Bars(b.x0 + pad, barsY, cw - pad * 2, barsH, a * rvA, -1, 8);
    /* スキャン線 */
    nmsPoly([[b.x0 + pad * 0.6, barsY + barsH * 0.5], [b.x0 + cw - pad * 0.6, barsY + barsH * 0.5]],
      a * rvA * 0.85, { color: C.verm, width: Math.max(1.4, 1.7 * f), seed: 131, jitter: 0.1 });
    /* 狭幅ではイラストを小さく上に寄せ、サブ文とチェック丸を分離する */
    var subLY = barsY + barsH + as * (narrow ? 1.05 : 1.5);
    text('少し曲がって読まれても…', lcx, subLY, {
      size: subSize, alpha: a * rvA * 0.95, color: C.light, maxWidth: cw * 0.92
    });
    var chkR = narrow ? Math.min(as * 0.8, cardH * 0.07) : Math.min(as * 1.05, cardH * 0.09);
    var chkY = narrow
      ? Math.min(subLY + as * 1.35, top + cardH - as * 2.45)
      : top + cardH - as * 3.0;
    nmsCheckMark(lcx, chkY, chkR, a * rvA, NMS_OK);
    text('ピッと止まって、間違った値段にしない', lcx, top + cardH - as * 1.1, {
      size: Math.min(as, Math.max(10, cw * 0.115)), weight: 700, alpha: a * rvA,
      color: NMS_OK, maxWidth: cw * 0.92
    });

    /* 右：スマホ送信（南京錠シールド） */
    var rx0 = b.x0 + cw + gap;
    var rcx = rx0 + cw / 2;
    nmsCard(rx0, top, cw, cardH, a * rvB, false);
    text('スマホで送信', rcx, top + as * 1.25, {
      size: Math.min(num, Math.max(11, cw * 0.13)), weight: 700, alpha: a * rvB,
      color: C.ink, maxWidth: cw * 0.92
    });
    var phW = narrow ? Math.min(cw * 0.28, H * 0.12) : Math.min(cw * 0.36, H * 0.16);
    var phH = narrow ? Math.min(cardH * 0.27, phW * 1.9) : Math.min(cardH * 0.42, phW * 2.0);
    var phX = rcx - phW / 2, phY = top + as * (narrow ? 2.1 : 2.5);
    ctx.save();
    ctx.globalAlpha = a * rvB * 0.95;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = Math.max(1.4, 1.7 * f);
    roundRectPath(phX, phY, phW, phH, Math.min(8, phW * 0.12));
    ctx.stroke();
    ctx.restore();
    var lockS = Math.min(phW * 0.62, phH * 0.34, H * 0.075);
    nmsLock(rcx, phY + phH * 0.52, lockS, false, a * rvB, C.verm);
    var subRY = phY + phH + as * (narrow ? 1.05 : 1.5);
    text('パスワードやカード情報も', rcx, subRY, {
      size: subSize, alpha: a * rvB * 0.95, color: C.light, maxWidth: cw * 0.92
    });
    chkY = narrow
      ? Math.min(subRY + as * 1.35, top + cardH - as * 2.45)
      : top + cardH - as * 3.0;
    nmsCheckMark(rcx, chkY, chkR, a * rvB, NMS_OK);
    text('途中で誰にも盗み見られない', rcx, top + cardH - as * 1.1, {
      size: Math.min(as, Math.max(10, cw * 0.115)), weight: 700, alpha: a * rvB,
      color: NMS_OK, maxWidth: cw * 0.92
    });

    /* 下：2つのバッジが支える */
    var by = top + cardH + H * 0.022;
    var bw2 = cw * 0.74;
    var bx1 = b.x0 + (cw - bw2) / 2;
    var bx2 = rx0 + (cw - bw2) / 2;
    if (rvS > 0.55) {
      lineWithArrow(lcx, by - 2, lcx, top + cardH + H * 0.012, C.verm, Math.max(1.1, 1.4 * f), a * rvS);
      lineWithArrow(rcx, by - 2, rcx, top + cardH + H * 0.012, C.indigo, Math.max(1.1, 1.4 * f), a * rvS);
    }
    nmsCard(bx1, by, bw2, badgeH, a * rvS, true);
    text('割り算の余り', bx1 + bw2 / 2, by + badgeH * 0.52, {
      size: Math.min(num, Math.max(11, bw2 * 0.16)), weight: 700, alpha: a * rvS,
      color: C.verm, maxWidth: bw2 * 0.94
    });
    nmsCard(bx2, by, bw2, badgeH, a * rvS, false);
    text('素数', bx2 + bw2 / 2, by + badgeH * 0.52, {
      size: Math.min(num, Math.max(11, bw2 * 0.16)), weight: 700, alpha: a * rvS,
      color: C.indigo, maxWidth: bw2 * 0.94
    });
    if (f < 0) return;
  }

  function nms1ClockDraw(a, p) {
    var b = nmsBox();
    var as = nmsAs(), num = nmsVal(), f = fx();
    var hb = nmsHeading('十時の五時間後は、ぐるっと一周して三時', a * 0.95, H * 0.05);
    var narrow = b.narrow;
    var cx, cy, R;

    if (!narrow) {
      cx = b.x0 + (b.x1 - b.x0) * 0.24;
      cy = H * 0.53;
      R = Math.min(W * 0.14, H * 0.26);
    } else {
      cx = W * 0.5;
      R = Math.min(W * 0.26, H * 0.17);
      cy = Math.min(H * 0.44, b.y1 - R - as * 5.4);
      if (cy < b.y0 + R + as * 1.4) cy = b.y0 + R + as * 1.4;
    }

    /* 10時から +5 進んで 12 をまたぎ 3 にピタッと止まる */
    var hNow = 10 + 5 * easeInOutCubic(nmsCue(p, 0.03, 0.55));
    nmsClock(cx, cy, R, hNow, a, true);
    text('10時 + 5時間', cx, cy + R + as * 1.5, {
      size: as, alpha: a * 0.95, color: C.light, maxWidth: R * 2.6
    });
    if (hNow > 11.4 && hNow < 12.6) {
      text('12をまたいだ！', cx, cy - R - as * 1.1, {
        size: as, weight: 700, alpha: a * 0.95, color: C.verm, maxWidth: R * 2.8
      });
    }

    /* 式カード：10 ＋ 5 ＝ 15（15時） → 15 ÷ 12 ＝ 1 あまり 3 */
    var px = narrow ? b.x0 : b.x0 + (b.x1 - b.x0) * 0.47;
    var pw = narrow ? (b.x1 - b.x0) : (b.x1 - px);
    var py = narrow ? cy + R + as * 3.4 : H * 0.30;
    if (narrow && py > b.y1 - as * 4.4) py = b.y1 - as * 4.4;
    var lines = [
      '10 ＋ 5 ＝ 15（15時）',
      '15 ÷ 12 ＝ 1 あまり 3',
      '→ 時計は 3時'
    ];
    var cols = [C.ink, C.verm, C.indigo];
    var la = [nmsCue(p, 0.10, 0.35), nmsCue(p, 0.35, 0.60), nmsCue(p, 0.58, 0.82)];
    if (!narrow) nmsCard(px - as * 0.4, py - as * 1.1, pw + as * 0.5, as * 6.6, a * 0.75, false);
    for (var i = 0; i < lines.length; i++) {
      text(lines[i], narrow ? W / 2 : px, py + i * as * 1.8, {
        size: i === 1 ? Math.min(num, as * 1.18) : as, weight: 700,
        alpha: a * la[i], color: cols[i], align: narrow ? 'center' : 'left',
        maxWidth: pw
      });
    }

    var pa = nmsCue(p, 0.68, 0.95);
    var ny = narrow ? b.y1 - as * 1.2 : py + as * 6.0;
    text('ぐるっと一周して「余り3」の場所に戻るルール', narrow ? W / 2 : px, ny, {
      size: as, weight: 600, alpha: a * pa, color: C.ink,
      align: narrow ? 'center' : 'left', maxWidth: narrow ? b.x1 - b.x0 : pw
    });
    if (f < 0) return;
  }

  function nms1Draw(a) {
    if (a <= 0.01) return;
    var step = S.nms1Step | 0;
    var p = S.nms1P || 0;
    if (step === 0) nms1HookDraw(a, p);
    else nms1ClockDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 2：割り算の「余り」でミスを見抜き・直す                           */
  /* ================================================================== */
  function nms2Enter(step) {
    nmsEnter(2);
    nms2Reset();
    S.nms2Step = step;
  }
  function nms2Tick(step, p) {
    S.nms2Step = step;
    S.nms2P = clamp(p || 0, 0, 1);
  }

  function nms2Bars(x, y, w, h, alpha, badIdx, nArg) {
    var n = nArg || 8, cw = w / n, i, j;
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
    var hb = nmsHeading('バーコード最後の一桁は、余り0の見張り番', a * 0.95, H * 0.05);

    /* 正常：4＋9＋0＋1＋2＋4 ＝ 20 → 余り0 ／ ミス：2→1 で合計19 → 余り9 */
    var digits = [4, 9, 0, 1, 2];
    var check = 4;
    var sum = 0, i;
    for (i = 0; i < digits.length; i++) sum += digits[i];
    var total = sum + check;
    var badIdx = 4;
    var badTotal = total - digits[badIdx] + 1;
    var badOn = p > 0.55 ? 1 : 0;

    var top = Math.max(hb + H * 0.035, b.y0 + H * 0.01);
    var bw = Math.min(b.x1 - b.x0, W * (narrow ? 0.94 : 0.82));
    var bx = b.x0 + (b.x1 - b.x0 - bw) / 2;
    var bh = Math.min(H * 0.13, (b.y1 - top) * 0.20);
    if (bh < 18) bh = 18;
    nms2Bars(bx, top, bw, bh, a, badOn ? badIdx : -1, 6);
    var cw = bw / 6;
    var dY = top + bh + as * 1.25;
    for (i = 0; i < 6; i++) {
      var isBad = !!badOn && i === badIdx;
      var isCheck = i === 5;
      var val = isCheck ? check : (isBad ? 1 : digits[i]);
      if (isCheck) {
        /* 見張り番の朱枠 */
        nmsCard(bx + cw * 5 + 2, dY - as * 1.15, cw - 4, as * 2.1, a, true);
      }
      text(String(val), bx + cw * (i + 0.5), dY, {
        size: Math.min(num, Math.max(10, cw * 0.8)), weight: 700, alpha: a,
        color: isBad ? C.verm : (isCheck ? NMS_OK : C.ink), maxWidth: cw
      });
    }
    text('見張り番', bx + cw * 5.5, dY + as * 1.75, {
      size: Math.max(9.5, as * 0.95), weight: 700, alpha: a, color: C.verm, maxWidth: cw * 1.7
    });
    if (badOn) {
      /* 誤読桁の下に「2 → 1」を赤太字で示し、バーの上に小さな赤の×を添える */
      var badA = a * nmsCue(p, 0.55, 0.70);
      text('2 → 1', bx + cw * (badIdx + 0.5), dY + as * 1.75, {
        size: Math.max(9.5, as * 0.95), weight: 700, alpha: badA, color: C.verm, maxWidth: cw * 1.35
      });
      text('×', bx + cw * (badIdx + 0.5), top - as * 0.38, {
        size: Math.max(9.5, as * 0.9), weight: 700, alpha: badA, color: C.verm, maxWidth: cw * 0.6
      });
    }

    var ly = top + bh + as * (narrow ? 4.6 : 4.2);
    var lw = b.x1 - b.x0;
    var l1 = nmsCue(p, 0.05, 0.28);
    var l2 = nmsCue(p, 0.24, 0.48);
    text('前の数字を足して、最後の一桁で調整する', W / 2, ly, {
      size: as, alpha: a * l1, color: C.ink, maxWidth: lw
    });
    text('合計 ＝ ' + total + ' → 10で割ると余り 0 → OK！', W / 2, ly + as * 1.75, {
      size: Math.min(num, as * 1.18), weight: 700, alpha: a * l2, color: NMS_OK, maxWidth: lw
    });

    var ea = nmsCue(p, 0.56, 0.82);
    var ey = Math.min(ly + as * 3.9, b.y1 - as * 4.2);
    text('2 を 1 と読み違えると…', W / 2, ey, {
      size: as, weight: 700, alpha: a * ea, color: C.verm, maxWidth: lw
    });
    text('合計 ＝ ' + badTotal + ' → 10で割ると余り ' + (badTotal % 10) + ' → ピーッ！ミス発見！',
      W / 2, ey + as * 1.75, {
        size: Math.min(num, as * 1.18), weight: 700, alpha: a * ea, color: C.verm, maxWidth: lw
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
    var hb = nmsHeading('合計があれば、欠けた数字も元どおり', a * 0.95, H * 0.05);
    var i, j;

    var top = Math.max(hb + H * 0.025, b.y0 + H * 0.005);
    var availH = b.y1 - top;
    /* 狭幅でもPCと同じ左右2分割（左：数字・式、右：QRコード） */
    var leftW = (b.x1 - b.x0) * (wide ? 0.54 : 0.52);
    var leftX = b.x0;
    var leftCx = b.x0 + leftW / 2;

    /* 左上：［3］［5］［2］＋［合計：10］ */
    var ma = nmsCue(p, 0.05, 0.28);
    text('3つの数字と［ 合計：10 ］も記録', leftCx, top + as * 1.0, {
      size: as, weight: 700, alpha: a * ma, color: C.indigo, maxWidth: leftW
    });
    var gap3 = leftW * 0.045;
    var cardW3 = (leftW - gap3 * 2) / 3;
    var cardH3 = Math.min(cardW3 * 0.72, availH * 0.22);
    if (cardH3 < as * 2.4) cardH3 = as * 2.4;
    var cardsY = top + as * 2.2;
    var vals = [3, 5, 2];
    var dirty = p > 0.30 ? 1 : 0;
    var restored = p > 0.62 ? 1 : 0;
    var midX = leftX + cardW3 + gap3 + cardW3 / 2;
    for (i = 0; i < 3; i++) {
      var cx3 = leftX + i * (cardW3 + gap3);
      nmsCard(cx3, cardsY, cardW3, cardH3, a * ma, i === 1 && dirty && !restored);
      if (i === 1 && dirty && !restored) {
        /* 真ん中の汚れ */
        ctx.save();
        ctx.globalAlpha = a * 0.92;
        ctx.fillStyle = '#3A3A3A';
        ctx.fillRect(cx3 + cardW3 * 0.16, cardsY + cardH3 * 0.16, cardW3 * 0.68, cardH3 * 0.62);
        ctx.restore();
        text('■', cx3 + cardW3 / 2, cardsY + cardH3 * 0.52, {
          size: Math.min(nmsTitle(), cardH3 * 0.42), weight: 700,
          alpha: a * nmsCue(p, 0.30, 0.45), color: '#FFFFFF', maxWidth: cardW3 * 0.8
        });
      } else {
        var col3 = (i === 1 && restored) ? NMS_OK : C.ink;
        text(String(vals[i]), cx3 + cardW3 / 2, cardsY + cardH3 * 0.54, {
          size: Math.min(nmsTitle(), cardH3 * 0.44), weight: 700,
          alpha: a * (i === 1 && restored ? nmsCue(p, 0.62, 0.80) : ma),
          color: col3, maxWidth: cardW3 * 0.8
        });
      }
    }
    if (dirty && !restored) {
      text('真ん中が汚れた！', midX, cardsY + cardH3 + as * 1.25, {
        size: Math.max(9.5, as * 0.95), weight: 700, alpha: a * nmsCue(p, 0.30, 0.45),
        color: C.verm, maxWidth: cardW3 * 1.6
      });
    } else if (restored) {
      /* 真ん中の5カードの真下に中央揃えで出す（右端カードの下にずらさない） */
      text('5 が復活！', midX, cardsY + cardH3 + as * 1.25, {
        size: Math.max(9.5, as * 0.95), weight: 700, alpha: a * nmsCue(p, 0.62, 0.80),
        color: NMS_OK, maxWidth: cardW3 * 1.6
      });
    }

    /* 引き算の矢印と式（矢印はラベルと重ならないよう左下から5カード左下へ） */
    var eqY = cardsY + cardH3 + as * (narrow ? 2.7 : 3.1);
    var ea = nmsCue(p, 0.42, 0.62);
    if (ea > 0.05) {
      lineWithArrow(leftCx - cardW3 * 0.62, eqY - as * 1.5,
        midX - cardW3 * 0.38, cardsY + cardH3 + as * 0.55,
        NMS_OK, Math.max(1.2, 1.5 * f), a * ea);
    }
    text('10 − 3 − 2 ＝ 5', leftCx, eqY, {
      size: Math.min(nmsTitle(), as * 1.35), weight: 700, alpha: a * ea,
      color: NMS_OK, maxWidth: leftW
    });
    var ra = nmsCue(p, 0.62, 0.85);
    text('「5だったはずだ！」と完全に復元できる', leftCx, eqY + as * 1.8, {
      size: as, alpha: a * ra, color: C.ink, maxWidth: leftW
    });

    /* QRコード（欠け → 復元で緑チェック） */
    var n = 11;
    var qrSide, qrX, qrY;
    /* 右側領域（左カラムと重ならない範囲）にQRを収める */
    var qrGap = (b.x1 - b.x0) * (narrow ? 0.06 : 0.04);
    var qrRightW = (b.x1 - b.x0) - leftW - qrGap;
    if (wide) {
      qrSide = Math.min(W * 0.30, availH * 0.78, qrRightW);
      qrX = b.x1 - qrSide;
      qrY = top + (availH - qrSide) * 0.42;
    } else {
      qrSide = Math.min(qrRightW, availH - as * 2.6);
      if (qrSide < 40) qrSide = Math.min(qrRightW, 40);
      qrX = b.x0 + leftW + qrGap + (qrRightW - qrSide) / 2;
      qrY = top + Math.max(0, (availH - qrSide - as * 1.8) * 0.38);
    }
    var cell = qrSide / n;
    var bcx = qrX + qrSide * 0.56, bcy = qrY + qrSide * 0.44;
    var blotR = qrSide * 0.17;
    var blotOn = p > 0.30 ? 1 : 0;
    for (i = 0; i < n; i++) {
      for (j = 0; j < n; j++) {
        if (!nmsQrCell(i, j)) continue;
        var px = qrX + i * cell + cell * 0.5;
        var py = qrY + j * cell + cell * 0.5;
        var inBlot = blotOn && Math.pow(px - bcx, 2) + Math.pow(py - bcy, 2) < Math.pow(blotR, 2);
        var cellRestored = inBlot && p > 0.62;
        var rv = cellRestored ? nmsCue(p, 0.62 + rnd(i * 3 + j) * 0.10, 0.90) : 1;
        ctx.save();
        if (inBlot && !cellRestored) {
          ctx.globalAlpha = a * 0.12;
          ctx.fillStyle = C.light;
        } else if (cellRestored) {
          ctx.globalAlpha = a * rv;
          ctx.fillStyle = C.verm;
        } else {
          ctx.globalAlpha = a * 0.9;
          ctx.fillStyle = C.ink;
        }
        ctx.fillRect(qrX + i * cell + cell * 0.10, qrY + j * cell + cell * 0.10, cell * 0.80, cell * 0.80);
        ctx.restore();
      }
    }
    var ba = nmsCue(p, 0.30, 0.45);
    if (ba > 0.01) {
      nmsArc(bcx, bcy, blotR, 0, NMS_TAU, C.ink, a * ba * 0.5, Math.max(1.1, 1.3 * f));
    }
    var ca = nmsCue(p, 0.78, 0.98);
    if (ca > 0.01) {
      nmsCheckMark(qrX + qrSide - cell * 0.9, qrY + cell * 0.9, cell * 1.15, a * ca, NMS_OK);
    }
    text('汚れても自動で直せる', qrX + qrSide / 2, qrY + qrSide + as * 1.3, {
      size: as, weight: 700, alpha: a * ra, color: NMS_OK, maxWidth: qrSide * 1.4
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
  /* Scene 3：「掛けた答え」でロックし「元の2つの素数」で外す              */
  /* ================================================================== */
  function nms3Enter(step) {
    nmsEnter(3);
    nms3Reset();
    S.nms3Step = step;
  }
  /* 実音声の進捗 p で進める（他のシーンと統一。ms ÷ 設計尺では音声途中で絵が終わってしまう） */
  function nms3Tick(step, p) {
    S.nms3Step = step;
    S.nms3P = clamp(p || 0, 0, 1);
  }

  /* 桁数レベルの現在値（0〜5）と対応する段階データ */
  function nmsDigIdxVal() {
    var v = S.nmsDigIdx;
    if (v == null || !isFinite(v)) v = 0;
    return clamp(Math.round(v), 0, 5);
  }
  function nmsDigLevel(idx) {
    var i = (idx == null) ? nmsDigIdxVal() : clamp(Math.round(idx), 0, 5);
    return NMS_DIGIT_LEVELS[i];
  }

  /* 水平比較バー（背景トラック＋塗りバー） */
  function nms3Bar(x, y, w, h, frac, color, alpha) {
    var f;
    if (alpha <= 0.01 || w < 4 || h < 2) return;
    f = clamp(isFinite(frac) ? frac : 0, 0, 1);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = 'rgba(34,34,34,0.10)';
    ctx.fillRect(x, y, w, h);
    ctx.restore();
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.fillRect(x, y, Math.max(2, w * f), h);
    ctx.restore();
  }

  /* 下部キャプション（行数ぶんを b.y1 の内側に収める前提で呼ぶ） */
  function nms3CaptionLines(lines, y, size, alpha, color) {
    var i;
    if (alpha <= 0.01 || !lines.length) return;
    for (i = 0; i < lines.length; i++) {
      text(lines[i], W / 2, y + i * size * 1.45, {
        size: size, alpha: alpha, color: color || C.ink, maxWidth: W * 0.94
      });
    }
  }

  /* Step 0：2 × 7 ＝ 14 の算数クイズ（進むのは一瞬、戻すのもすぐバレる） */
  function nms3EasyDraw(a, p) {
    var b = nmsBox();
    var as = nmsAs(), num = nmsVal();
    var narrow = b.narrow;
    var hb = nmsHeading('まずは算数クイズ：2 × 7 ＝ 14', a * 0.95, H * 0.05);
    var capSize = Math.max(9.5, as * 0.98);
    var capLines = narrow
      ? ['「これなら簡単すぎる…', '本当に秘密を守れるの？」']
      : ['「これなら簡単すぎる…本当に秘密を守れるの？」'];
    var capH = capLines.length * capSize * 1.45 + as * 0.8;
    var top = Math.max(hb + H * 0.02, b.y0 + H * 0.01);
    var bottom = Math.max(top + 30, b.y1 - capH);
    var gap = W * (narrow ? 0.05 : 0.06);
    var cw = Math.max(20, (b.x1 - b.x0 - gap) / 2);
    var ch = Math.max(24, bottom - top);
    var rvL = nmsCue(p, 0.05, 0.32);
    var rvR = nmsCue(p, 0.30, 0.58);
    /* キャプションは「秘密を守れるの？」を語る文（p≈0.77〜）に合わせて後ろ倒し */
    var rvC = nmsCue(p, 0.72, 0.92);
    var eqSize = Math.min(num + 6, Math.max(13, cw * 0.12));
    var subSize = Math.min(num, Math.max(11, cw * 0.09));

    /* 左（青系）：かける */
    nmsCard(b.x0, top, cw, ch, a * rvL, false);
    text('かける（進む）', b.x0 + cw / 2, top + ch * 0.22, {
      size: as, weight: 700, alpha: a * rvL, color: C.indigo, maxWidth: cw * 0.92
    });
    text('2 × 7 ＝ 14', b.x0 + cw / 2, top + ch * 0.53, {
      size: eqSize, weight: 700, alpha: a * rvL, color: C.indigo, maxWidth: cw * 0.92
    });
    text('一瞬でわかる！', b.x0 + cw / 2, top + ch * 0.82, {
      size: subSize, weight: 700, alpha: a * rvL, color: C.indigo, maxWidth: cw * 0.92
    });

    /* 右（赤枠）：もどす */
    var rx = b.x0 + cw + gap;
    nmsCard(rx, top, cw, ch, a * rvR, true);
    text('もどす（逆向き）', rx + cw / 2, top + ch * 0.22, {
      size: as, weight: 700, alpha: a * rvR, color: C.verm, maxWidth: cw * 0.92
    });
    text('14 ＝ ? × ?', rx + cw / 2, top + ch * 0.53, {
      size: eqSize, weight: 700, alpha: a * rvR, color: C.verm, maxWidth: cw * 0.92
    });
    text('すぐ 2 × 7 ってバレる！', rx + cw / 2, top + ch * 0.82, {
      size: subSize, weight: 700, alpha: a * rvR, color: C.verm, maxWidth: cw * 0.92
    });

    nms3CaptionLines(capLines, bottom + as * 0.4 + capSize * 0.7, capSize, a * rvC * 0.95, C.ink);
  }

  /* Step 1：桁数を増やすと「一方通行」になる3段エスカレーション */
  function nms3ScaleDraw(a, p) {
    var b = nmsBox();
    var as = nmsAs(), num = nmsVal();
    var narrow = b.narrow;
    var hb = nmsHeading('桁数を増やすと、一気に「一方通行」になる！', a * 0.95, H * 0.05);
    var capSize = Math.max(9.5, as * 0.98);
    var capLines = narrow
      ? ['行くのは一瞬、戻るのだけは不可能', '── 素数の「一方通行」']
      : ['行くのは一瞬、戻るのだけは不可能 ── 素数の「一方通行」'];
    var capH = capLines.length * capSize * 1.45 + as * 0.8;
    var top = Math.max(hb + H * 0.02, b.y0 + H * 0.01);
    var bottom = Math.max(top + 40, b.y1 - capH);
    var totalH = Math.max(30, bottom - top);
    var contentH = Math.min(totalH, Math.max(30, H * 0.68));
    var startY = top + (totalH - contentH) / 2;
    var gapY = Math.max(5, contentH * 0.045);
    var availH = Math.max(24, contentH - gapY * 2);
    var h1 = availH * 0.25;
    var h2 = availH * 0.27;
    var h3 = Math.max(20, availH - h1 - h2);
    var y1 = startY;
    var y2 = y1 + h1 + gapY;
    var y3 = y2 + h2 + gapY;
    /* 1桁行は導入文の間、3桁行は「103×107」を語る文（p≈0.08〜）に合わせて出す */
    var rv0 = nmsCue(p, 0.03, 0.15);
    var rv1 = nmsCue(p, 0.08, 0.26);
    var rv2 = nmsCue(p, 0.48, 0.76);
    var rvC = nmsCue(p, 0.78, 0.95);
    var badgeW = narrow ? 48 : 92;
    var textX = b.x0 + badgeW + 8;
    var textW = Math.max(40, b.x1 - textX - 6);
    var badgeSize = Math.min(num, Math.max(11, badgeW * 0.30));
    var eqSize = Math.min(num + 1, Math.max(10.5, textW * 0.045));
    var subSize = Math.max(9, Math.min(as, textW * 0.040));
    var rows = [
      { badge: '1桁', eq: '2 × 7 ＝ 14', sub: narrow ? 'かける：一瞬 ／ もどす：すぐバレる' : 'かける：一瞬　もどす：すぐバレる', y: y1, h: h1, rv: rv0 },
      { badge: '3桁', eq: '103 × 107 ＝ 11,021', sub: narrow ? 'かける：数秒 ／ もどす：暗算はムリ！' : 'かける：数秒　もどす：暗算はムリ！', y: y2, h: h2, rv: rv1 }
    ];
    var i, cy;

    for (i = 0; i < rows.length; i++) {
      var rw = rows[i];
      cy = rw.y + rw.h / 2;
      nmsCard(b.x0, rw.y, b.x1 - b.x0, rw.h, a * rw.rv, false);
      text(rw.badge, b.x0 + badgeW / 2, cy + badgeSize * 0.35, {
        size: badgeSize, weight: 700, alpha: a * rw.rv, color: C.indigo, maxWidth: badgeW * 0.9
      });
      text(rw.eq, textX, cy - (narrow ? eqSize * 0.15 : as * 0.75), {
        size: eqSize, align: 'left', weight: 700, alpha: a * rw.rv, color: C.ink, maxWidth: textW
      });
      text(rw.sub, textX, cy + (narrow ? subSize * 1.05 : as * 1.15), {
        size: subSize, align: 'left', alpha: a * rw.rv * 0.95, color: C.light, maxWidth: textW
      });
    }

    /* 600桁（赤枠ハイライト）：式＋2本の比較バー */
    nmsCard(b.x0, y3, b.x1 - b.x0, h3, a * rv2, true);
    var eqY = y3 + Math.max(14, h3 * 0.24);
    text('600桁', b.x0 + badgeW / 2, eqY, {
      size: badgeSize, weight: 700, alpha: a * rv2, color: C.verm, maxWidth: badgeW * 0.9
    });
    text('300桁 × 300桁 ＝ 600桁', textX, eqY, {
      size: eqSize, align: 'left', weight: 700, alpha: a * rv2, color: C.verm, maxWidth: textW
    });
    /* ラベル欄を広げ、「もどす：何百年・何億年！」を軸サイズのまま収める（横圧縮の解消） */
    var labelW = narrow ? 150 : 250;
    var barX = textX + labelW + 8;
    var barW = Math.max(30, b.x1 - barX - 4);
    var bh = Math.max(5, Math.min(16, h3 * 0.15));
    var barGap = Math.max(4, h3 * 0.13);
    var barY1 = y3 + h3 * 0.42;
    var barY2 = barY1 + bh + barGap;
    var barLabels = narrow
      ? ['かける：0.001秒', 'もどす：何億年！']
      : ['かける：0.001秒', 'もどす：何百年・何億年！'];
    /* 文字は縮小せず軸サイズ基準で描く（欄幅を広げて収める） */
    var barSize = as;
    text(barLabels[0], barX - 8, barY1 + bh * 0.72, {
      size: barSize, align: 'right', weight: 700, alpha: a * rv2, color: C.indigo, maxWidth: labelW
    });
    nms3Bar(barX, barY1, barW, bh, 0.06, C.indigo, a * rv2);
    text(barLabels[1], barX - 8, barY2 + bh * 0.72, {
      size: barSize, align: 'right', weight: 700, alpha: a * rv2, color: C.verm, maxWidth: labelW
    });
    nms3Bar(barX, barY2, barW, bh, 0.97, C.verm, a * rv2);

    nms3CaptionLines(capLines, bottom + as * 0.4 + capSize * 0.7, capSize, a * rvC * 0.95, C.ink);
  }

  /* Step 2（体験）：桁数スライダーで「一方通行」の差を確かめる */
  function nms3PlayDraw(a) {
    var b = nmsBox();
    var as = nmsAs(), num = nmsVal();
    var narrow = b.narrow;
    var hb = nmsHeading('桁数を変えて「一方通行」の差を確かめよう', a * 0.95, H * 0.05);
    var lv = nmsDigLevel();
    var top = Math.max(hb + H * 0.015, b.y0 + H * 0.008);
    var avail = Math.max(30, b.y1 - top);
    var compact = avail < 130;
    var cardH = Math.max(22, avail * 0.24);
    var gap1 = Math.max(4, avail * 0.05);
    var labelSize = compact ? Math.max(8.5, as * 0.9) : as;
    var barH = Math.max(6, Math.min(20, avail * 0.085));
    var barGap = Math.max(5, avail * 0.06);

    /* 上段コンパクトカード（桁数バッジ＋式） */
    nmsCard(b.x0, top, b.x1 - b.x0, cardH, a, false);
    var badgeW = narrow ? 62 : 110;
    var badgeH = Math.max(14, cardH * 0.62);
    var bx0 = b.x0 + 8;
    var by0 = top + (cardH - badgeH) / 2;
    ctx.save();
    ctx.globalAlpha = a;
    roundRectPath(bx0, by0, badgeW, badgeH, Math.min(8, badgeH * 0.3));
    ctx.fillStyle = C.indigo;
    ctx.fill();
    ctx.restore();
    /* バッジ内中央に収まるよう文字サイズをバッジ高さで制限する */
    var badgeSize = Math.min(num, badgeH * 0.58);
    text(lv.label, bx0 + badgeW / 2, by0 + badgeH / 2, {
      size: badgeSize, weight: 700, alpha: a, color: '#FFFFFF', maxWidth: badgeW * 0.92
    });
    var eqX = bx0 + badgeW + 10;
    var eqSize = Math.min(num + 1, Math.max(10.5, (b.x1 - eqX - 6) * 0.052));
    text(lv.eq, eqX, top + cardH / 2 + eqSize * 0.35, {
      size: eqSize, align: 'left', weight: 700, alpha: a, color: C.ink, maxWidth: b.x1 - eqX - 6
    });

    /* 中段：2本の水平比較バー */
    var y = top + cardH + gap1;
    var labelW1 = (b.x1 - b.x0) * 0.42;
    var labelW2 = (b.x1 - b.x0) * 0.56;
    text('かける時間', b.x0, y + labelSize * 0.7, {
      size: labelSize, align: 'left', weight: 700, alpha: a, color: C.indigo, maxWidth: labelW1
    });
    text(lv.mulTime, b.x1, y + labelSize * 0.7, {
      size: labelSize, align: 'right', weight: 700, alpha: a, color: C.indigo, maxWidth: labelW2
    });
    var barY1 = y + labelSize * 1.15;
    nms3Bar(b.x0, barY1, b.x1 - b.x0, barH, lv.mulFrac, C.indigo, a);

    var y2 = barY1 + barH + barGap;
    text('元の2つに戻す時間', b.x0, y2 + labelSize * 0.7, {
      size: labelSize, align: 'left', weight: 700, alpha: a, color: C.verm, maxWidth: labelW1
    });
    text(lv.facTime, b.x1, y2 + labelSize * 0.7, {
      size: labelSize, align: 'right', weight: 700, alpha: a, color: C.verm, maxWidth: labelW2
    });
    var barY2 = y2 + labelSize * 1.15;
    nms3Bar(b.x0, barY2, b.x1 - b.x0, barH, lv.facFrac, C.verm, a);

    /* 下段：補足（b.y1 の内側に収める） */
    var noteSize = Math.max(8.5, Math.min(as, (b.x1 - b.x0) / Math.max(12, lv.note.length * 0.98)));
    var noteY = barY2 + barH + Math.max(5, avail * 0.05) + noteSize * 0.7;
    if (noteY + noteSize * 0.4 > b.y1) noteY = Math.max(barY2 + barH + 4, b.y1 - noteSize * 0.9);
    text(lv.note, W / 2, noteY, {
      size: noteSize, weight: 700, alpha: a * 0.95, color: C.light, maxWidth: b.x1 - b.x0
    });
  }

  /* Step 3 の横フロー（箱 → 矢印＋ラベル → 箱 → 矢印＋ラベル → 箱） */
  function nms3Flow(x, w, cy, boxH, items, labels, alpha, hot, lastColor, labelYAbs) {
    var b = nmsBox();
    var as = nmsAs(), num = nmsVal(), f = fx();
    var innerX = x + 10;
    var innerW = Math.max(30, w - 20);
    var arrowW = innerW * 0.17;
    var boxW = Math.max(16, (innerW - arrowW * 2) / 3);
    var labelSize = Math.max(8.5, Math.min(as * 0.95, arrowW * 0.15));
    var itemSize = Math.max(10, Math.min(num, boxW * 0.18));
    var i, bx, ax0, ax1, mx;
    for (i = 0; i < 3; i++) {
      bx = innerX + i * (boxW + arrowW);
      nmsCard(bx, cy - boxH / 2, boxW, boxH, alpha, false);
      text(items[i], bx + boxW / 2, cy + itemSize * 0.35, {
        size: itemSize, weight: 700, alpha: alpha,
        color: (i === 2 ? lastColor : C.ink), maxWidth: boxW * 0.92
      });
      if (i < 2) {
        ax0 = bx + boxW + 3;
        ax1 = bx + boxW + arrowW - 3;
        lineWithArrow(ax0, cy, ax1, cy, hot ? C.verm : C.indigo,
          Math.max(1.2, 1.5 * f), alpha);
        mx = (ax0 + ax1) / 2;
        /* 狭幅では箱の下（カード内側の指定位置）に置いてタイトルと重ねない */
        var ly = b.narrow
          ? ((labelYAbs != null) ? labelYAbs : cy + boxH / 2 + labelSize * 1.05)
          : cy - boxH / 2 - labelSize * 0.55;
        text(labels[i], mx, ly, {
          size: labelSize, weight: 700, alpha: alpha,
          color: hot ? C.verm : C.indigo, maxWidth: arrowW + 22
        });
      }
    }
  }

  /* Step 3：単純なロックは逆手順で外される／欲しいのは一方通行のロック */
  function nms3WhyOnewayDraw(a, p) {
    var b = nmsBox();
    var as = nmsAs(), num = nmsVal();
    var narrow = b.narrow;
    var hb = nmsHeading('単純なロックは「逆の手順」で外されてしまう', a * 0.95, H * 0.05);
    var capSize = Math.max(9.5, Math.min(as * 0.98, (b.x1 - b.x0) / 20));
    var capLines = narrow
      ? ['かけ方が見られても、外し方だけ作れない「一方通行」が必要']
      : ['かけ方が見られても、外し方だけ作れない「一方通行」が必要'];
    var capH = capSize * 1.45 + as * 0.8;
    var top = Math.max(hb + H * 0.02, b.y0 + H * 0.01);
    var bottom = Math.max(top + 40, b.y1 - capH);
    var totalH = Math.max(30, bottom - top);
    var gapC = Math.max(6, totalH * 0.06);
    var cardH = Math.max(24, (totalH - gapC) / 2);
    var y1 = top;
    var y2 = top + cardH + gapC;
    /* 単純なロックは「+5」の文（p≈0.32〜）、一方通行のロックは最後の文（p≈0.69〜）に合わせる */
    var rv1 = nmsCue(p, 0.15, 0.44);
    var rv2 = nmsCue(p, 0.62, 0.88);
    var rvC = nmsCue(p, 0.74, 0.95);
    var titleSize = Math.min(num, Math.max(10.5, (b.x1 - b.x0) * 0.034));
    var boxH = Math.max(18, Math.min(46, cardH * (narrow ? 0.32 : 0.36)));
    var titleOff = narrow ? Math.max(12, cardH * 0.20) : Math.max(15, cardH * 0.24);
    var titleY1 = y1 + titleOff;
    var titleY2 = y2 + titleOff;
    /* 狭幅ではボックスをカード上寄りにし、下ラベルはカード内側下部へ */
    var flowY1 = y1 + cardH * (narrow ? 0.48 : 0.64);
    var flowY2 = y2 + cardH * (narrow ? 0.48 : 0.64);
    if (flowY1 + boxH / 2 > y1 + cardH - 4) flowY1 = y1 + cardH - 4 - boxH / 2;
    if (flowY2 + boxH / 2 > y2 + cardH - 4) flowY2 = y2 + cardH - 4 - boxH / 2;
    var w = b.x1 - b.x0;

    /* 上段：単純なロック */
    nmsCard(b.x0, y1, w, cardH, a * rv1, false);
    text(narrow ? '単純なロック（×）' : '単純なロック（× すぐ外される）', b.x0 + 12, titleY1, {
      size: titleSize, align: 'left', weight: 700, alpha: a * rv1, color: C.light, maxWidth: w - 24
    });
    nms3Flow(b.x0, w, flowY1, boxH,
      ['元の数字', '別の数字', 'バレた ×'],
      narrow ? ['＋5でロック', '−5で外せる！'] : ['＋5でロック', '−5で誰でも外せる！'],
      a * rv1, false, C.verm, narrow ? y1 + cardH * 0.84 : null);

    /* 下段：一方通行のロック */
    nmsCard(b.x0, y2, w, cardH, a * rv2, true);
    text(narrow ? '欲しい仕組み（○）' : '欲しい仕組み（○ 一方通行のロック）', b.x0 + 12, titleY2, {
      size: titleSize, align: 'left', weight: 700, alpha: a * rv2, color: C.verm, maxWidth: w - 24
    });
    nms3Flow(b.x0, w, flowY2, boxH,
      ['元の数字', '暗号', '安全 ✓'],
      narrow ? ['ロック：誰でもOK', '外す：本人だけ'] : ['ロック：誰でもOK', '外す：本人だけ！'],
      a * rv2, true, C.indigo, narrow ? y2 + cardH * 0.84 : null);

    nms3CaptionLines(capLines, bottom + as * 0.4 + capSize * 0.7, capSize, a * rvC * 0.95, C.ink);
  }

  /* Step 4：「掛けた答え」でロックをかけ「元の2つの素数」で外す見取り図 */
  function nms3HowPrimeDraw(a, p) {
    var b = nmsBox();
    var as = nmsAs(), num = nmsVal(), f = fx();
    var narrow = b.narrow;
    var hb = nmsHeading('「掛けた答え」でロックをかけ、「元の2つの素数」で外す', a * 0.95, H * 0.05);
    var capSize = Math.max(9.5, as * 0.98);
    var capLines = narrow
      ? ['600桁から元の2つに戻せないから秘密が守られる']
      : ['600桁の数から元の2つの素数に戻せないから、秘密が守られる'];
    var capH = capLines.length * capSize * 1.45 + as * 0.8;
    /* ラベルが見出しと矢印の双方から離れるよう上部帯を広く取る */
    var arrowBand = narrow ? 32 : Math.max(40, as * 2.8);
    var cardsTop = Math.max(hb + arrowBand, b.y0 + H * 0.01);
    var arrowY = cardsTop - 8;
    var contentBottom = Math.max(cardsTop + 40, b.y1 - capH);
    var totalH = Math.max(30, contentBottom - cardsTop);
    var gapB = Math.max(5, totalH * 0.06);
    var bottomCardH = Math.max(32, totalH * (narrow ? 0.38 : 0.34));
    var topCardH = Math.max(26, totalH - bottomCardH - gapB);
    var totalW = b.x1 - b.x0;
    var gapX = Math.max(8, totalW * (narrow ? 0.04 : 0.05));
    var leftW = totalW * (narrow ? 0.29 : 0.27);
    var rightW = leftW;
    var centerW = Math.max(30, totalW - leftW - rightW - gapX * 2);
    var leftX = b.x0;
    var centerX = leftX + leftW + gapX;
    var rightX = centerX + centerW + gapX;
    var bottomY = cardsTop + topCardH + gapB;
    var rvR = nmsCue(p, 0.05, 0.26);
    var rvA = nmsCue(p, 0.22, 0.40);
    var rvL = nmsCue(p, 0.34, 0.54);
    var rvM = nmsCue(p, 0.50, 0.70);
    /* 見ている人のカードは「のぞき見ても戻せない」の文（p≈0.74〜）に合わせて出す */
    var rvE = nmsCue(p, 0.70, 0.88);
    var rvC = nmsCue(p, 0.82, 0.97);
    var titleSize = Math.min(num, Math.max(10.5, leftW * 0.13));
    var lineSize = Math.max(9, Math.min(as, leftW * 0.10));

    /* 上部矢印：右カード左端〜左カード右端への長い水平破線（右→左） */
    var arrX0 = rightX - 2;
    var arrX1 = leftX + leftW + 2;
    nmsPoly([[arrX0, arrowY], [arrX1, arrowY]], a * rvA, {
      color: C.indigo, width: Math.max(1.2, 1.5 * f), seed: 913, dash: [6, 4]
    });
    /* 左向き矢印頭 */
    nmsPoly([[arrX1 + 8, arrowY - 5], [arrX1, arrowY], [arrX1 + 8, arrowY + 5]], a * rvA, {
      color: C.indigo, width: Math.max(1.2, 1.5 * f), seed: 914
    });
    /* ラベルは矢印の上側・画面中央に離して置く（文字と矢印を重ねない） */
    var arrLabelSize = Math.max(8.5, Math.min(as, W * 0.045));
    text(narrow ? '600桁の答えだけ渡す' : '600桁の答えだけ渡す（0.001秒）',
      W / 2, arrowY - arrLabelSize * 1.05 - 2, {
        size: arrLabelSize, weight: 700, alpha: a * rvA, color: C.indigo,
        maxWidth: W * 0.9
      });

    /* 左右カード共通の行位置（狭幅では行間を詰めて3行＋注記が収まるように） */
    var cardTitleOff = narrow ? Math.max(12, topCardH * 0.22) : Math.max(14, topCardH * 0.24);
    var leftStep = Math.max(lineSize * (narrow ? 1.20 : 1.35), topCardH * 0.20);

    /* 左カード：送る人 */
    nmsCard(leftX, cardsTop, leftW, topCardH, a * rvL, false);
    var lcx = leftX + leftW / 2;
    text(narrow ? '送る人' : '送る人（スマホ）', lcx, cardsTop + cardTitleOff, {
      size: titleSize, weight: 700, alpha: a * rvL, color: C.indigo, maxWidth: leftW * 0.92
    });
    var leftLines = narrow
      ? ['600桁で', 'ロックして', '右へ送信 →']
      : ['600桁の数を使って', 'データにロックをかけて', '右へ送信 →'];
    var li;
    for (li = 0; li < leftLines.length; li++) {
      text(leftLines[li], lcx, cardsTop + cardTitleOff + leftStep * (li + 1), {
        size: lineSize, alpha: a * rvL * 0.95, color: C.ink, maxWidth: leftW * 0.92
      });
    }

    /* 右カード：受け取る人（本人） */
    nmsCard(rightX, cardsTop, rightW, topCardH, a * rvR, false);
    var rcx = rightX + rightW / 2;
    text(narrow ? '受け取る人' : '受け取る人（本人）', rcx, cardsTop + cardTitleOff, {
      size: titleSize, weight: 700, alpha: a * rvR, color: C.indigo, maxWidth: rightW * 0.92
    });
    var rightLines = ['秘密の「2つの', '巨大な素数」を保持'];
    for (li = 0; li < rightLines.length; li++) {
      text(rightLines[li], rcx, cardsTop + cardTitleOff + leftStep * (li + 1), {
        size: lineSize, alpha: a * rvR * 0.95, color: C.ink, maxWidth: rightW * 0.92
      });
    }
    var recvNote = narrow ? ['外す手順を作れる ✓'] : ['元の2つの素数で', '外す手順を作れる ✓'];
    var noteBaseY = cardsTop + topCardH - Math.max(5, topCardH * 0.08) - (recvNote.length - 1) * lineSize * 1.45;
    for (li = 0; li < recvNote.length; li++) {
      text(recvNote[li], rcx, noteBaseY + li * lineSize * 1.45, {
        size: lineSize, weight: 700, alpha: a * rvR, color: NMS_OK, maxWidth: rightW * 0.92
      });
    }

    /* 中央上部：ロック済みデータの通過（狭幅では下部の見ている人カードから離すため上寄り） */
    var mcx = centerX + centerW / 2;
    var lockSize = Math.max(10, Math.min(centerW * (narrow ? 0.16 : 0.20), topCardH * (narrow ? 0.30 : 0.34), narrow ? 20 : 38));
    var lockCy = cardsTop + topCardH * (narrow ? 0.24 : 0.32);
    nmsLock(mcx, lockCy, lockSize, false, a * rvM, C.verm);
    text(narrow ? 'ロック済み' : 'ロック済みのデータ', mcx, lockCy + lockSize * 1.35, {
      size: lineSize, weight: 700, alpha: a * rvM, color: C.verm, maxWidth: centerW * 0.96
    });
    if (narrow) {
      text('データ', mcx, lockCy + lockSize * 1.35 + lineSize * 1.45, {
        size: lineSize, alpha: a * rvM * 0.95, color: C.verm, maxWidth: centerW * 0.96
      });
    }
    lineWithArrow(leftX + leftW + 3, lockCy, centerX - 3, lockCy, C.indigo,
      Math.max(1.2, 1.5 * f), a * rvM);
    lineWithArrow(centerX + centerW + 3, lockCy, rightX - 3, lockCy, C.verm,
      Math.max(1.2, 1.5 * f), a * rvM);

    /* 中央下部（赤枠）：途中で見ている人 */
    nmsCard(centerX, bottomY, centerW, bottomCardH, a * rvE, true);
    var eTitleSize = Math.min(num, Math.max(10, centerW * 0.10));
    var eLineSize = Math.max(8.5, Math.min(as, centerW * 0.085));
    /* 狭幅では見出し＋1行の2行に絞り、枠内に収めて下部キャプションと分離する */
    var eTitleY = bottomY + (narrow
      ? bottomCardH * 0.32
      : Math.max(12, bottomCardH * 0.28));
    text('途中で見ている人', mcx, eTitleY, {
      size: eTitleSize, weight: 700, alpha: a * rvE, color: C.verm, maxWidth: centerW * 0.94
    });
    var eLines = narrow
      ? ['600桁から戻せず外せない ×']
      : ['600桁を見ても元の2つに戻せない（何億年！）', '→ 外せない ×'];
    for (li = 0; li < eLines.length; li++) {
      text(eLines[li], mcx, eTitleY + eLineSize * 1.45 * (li + 1), {
        size: eLineSize, alpha: a * rvE * 0.95, color: C.ink, maxWidth: centerW * 0.94
      });
    }

    nms3CaptionLines(capLines, contentBottom + as * 0.4 + capSize * 0.7, capSize, a * rvC * 0.95, C.ink);
  }

  function nms3Draw(a) {
    if (a <= 0.01) return;
    var step = S.nms3Step | 0;
    var p = S.nms3P || 0;
    if (step === 0) nms3EasyDraw(a, p);
    else if (step === 1) nms3ScaleDraw(a, p);
    else if (step === 2) nms3PlayDraw(a);
    else if (step === 3) nms3WhyOnewayDraw(a, p);
    else nms3HowPrimeDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 4：見られながら「秘密のカギ」を作る ― 絵の具と時計の掛け算       */
  /* ================================================================== */
  function nms4Enter(step) {
    nmsEnter(4);
    nms4Reset();
    S.nms4Step = step;
  }
  function nms4Tick(step, p) {
    S.nms4Step = step;
    S.nms4P = clamp(p || 0, 0, 1);
  }

  /* 絵の具／時計掛け算 共通：3段レイアウトの左右ボックス位置 */
  function nms4Cols(b) {
    var gapC = (b.x1 - b.x0) * (b.narrow ? 0.25 : 0.17);
    var colW = ((b.x1 - b.x0) - gapC) / 2;
    return { gapC: gapC, colW: colW, lx: b.x0, rx: b.x1 - colW, midX: (b.x0 + b.x1) / 2 };
  }

  function nms4ColorDraw(a, p) {
    var b = nmsBox();
    var as = nmsAs(), num = nmsVal(), f = fx(), narrow = b.narrow;
    var hb = nmsHeading('絵の具でわかる「秘密のカギ」交換', a * 0.95, H * 0.05);
    var top = Math.max(hb + H * 0.03, b.y0 + H * 0.005);
    var availH = b.y1 - top;
    var rowH = availH / 3;
    var G = nms4Cols(b);
    var formSize = narrow
      ? Math.min(num, Math.max(9.5, G.colW * 0.078))
      : Math.min(num, Math.max(10.5, G.colW * 0.088));
    /* 共通の黄色は実際に語られる文（p≈0.31〜0.38）に合わせて出す（導入中の先出しを解消） */
    var r0 = nmsCue(p, 0.30, 0.38);
    var r1A = nmsCue(p, 0.445, 0.480);
    var r1B = nmsCue(p, 0.515, 0.550);
    var r2 = nmsCue(p, 0.650, 0.688);
    var glow = nmsCue(p, 0.745, 0.785);

    /* 上段中央：共通の黄色（みんなに見える） */
    var c0w = Math.min(b.x1 - b.x0, narrow ? (b.x1 - b.x0) * 0.86 : W * 0.40);
    var c0x = G.midX - c0w / 2;
    var c0y = top + rowH * 0.06;
    var c0h = rowH * 0.88;
    nmsCard(c0x, c0y, c0w, c0h, a * r0, false);
    var br0 = Math.min(c0w * 0.11, rowH * 0.24, 30);
    nmsBucket(c0x + c0w * 0.20, c0y + c0h * 0.48, br0, '#E8C547', a * r0);
    text('共通の黄色', c0x + c0w * 0.62, c0y + c0h * (narrow ? 0.32 : 0.36), {
      size: narrow
        ? Math.min(nmsTitle(), Math.max(11, c0w * 0.08))
        : Math.min(nmsTitle(), Math.max(12, c0w * 0.10)), weight: 700, alpha: a * r0,
      color: C.ink, maxWidth: c0w * 0.62
    });
    text('みんなに見える', c0x + c0w * 0.62, c0y + c0h * (narrow ? 0.70 : 0.66), {
      size: narrow ? Math.max(9.5, as * 0.85) : as, alpha: a * r0 * 0.95, color: C.light, maxWidth: c0w * 0.62
    });

    /* 中段：A 黄＋秘密の赤＝オレンジ ／ B 黄＋秘密の青＝緑 */
    var rows = [
      { h: 1, x: G.lx, title: 'Aさん', line1: '黄 ＋ 秘密の赤', line2: '＝ オレンジ', col: '#E07B39', resCol: '#E07B39' },
      { h: 1, x: G.rx, title: 'Bさん', line1: '黄 ＋ 秘密の青', line2: '＝ 緑', col: '#3B8E59', resCol: '#3B8E59' },
      { h: 2, x: G.lx, title: 'Aさん', line1: '緑 ＋ 秘密の赤', line2: '＝ 茶色', col: '#7A4E2D', resCol: '#7A4E2D' },
      { h: 2, x: G.rx, title: 'Bさん', line1: 'オレンジ ＋ 秘密の青', line2: '＝ 茶色', col: '#7A4E2D', resCol: '#7A4E2D' }
    ];
    var i, rw;
    for (i = 0; i < rows.length; i++) {
      rw = rows[i];
      var rv = rw.h === 1 ? (rw.x === G.lx ? r1A : r1B) : r2;
      var by = top + rowH * (rw.h === 1 ? 1.06 : 2.06);
      var bh2 = rowH * 0.88;
      nmsCard(rw.x, by, G.colW, bh2, a * rv, rw.h === 2 && glow > 0.05);
      /* 狭幅では見出しを上端に小さく、式を中央下寄りに置いて重ねない */
      text(rw.title, rw.x + G.colW / 2, by + (narrow ? as * 0.78 : as * 1.05), {
        size: narrow ? Math.max(9.5, as * 0.82) : Math.max(10.5, as * 0.98), weight: 700, alpha: a * rv,
        color: C.light, maxWidth: G.colW * 0.9
      });
      var br = Math.min(G.colW * 0.17, bh2 * (narrow ? 0.24 : 0.26), 28);
      var bcx = rw.x + G.colW * 0.22;
      var bcy = by + bh2 * (narrow ? 0.52 : 0.42);
      if (rw.h === 2 && glow > 0.01) {
        nmsArc(bcx, bcy, br * 1.45, 0, NMS_TAU, C.verm, a * glow * 0.7, Math.max(1.3, 1.6 * f));
      }
      nmsBucket(bcx, bcy, br, rw.col, a * rv);
      var tx = rw.x + G.colW * 0.40;
      var tw = G.colW * 0.58;
      text(rw.line1, tx + tw / 2, by + bh2 * (narrow ? 0.50 : 0.36), {
        size: formSize, weight: 700, alpha: a * rv, color: C.ink, maxWidth: tw
      });
      text(rw.line2, tx + tw / 2, by + bh2 * (narrow ? 0.50 : 0.36) + as * (narrow ? 1.30 : 1.55), {
        size: formSize, weight: 700, alpha: a * rv, color: rw.resCol, maxWidth: tw
      });
      if (rw.h === 2 && glow > 0.05) {
        nmsCheckMark(rw.x + G.colW - br * 0.9, by + br * 0.9, Math.max(7, br * 0.42), a * glow, NMS_OK);
      }
    }

    /* 中央の通信路：オレンジと緑が交差交換＋盗み見 */
    var cy1 = top + rowH * 1.06 + rowH * 0.44;
    var exA = nmsCue(p, 0.575, 0.605);
    if (exA > 0.01) {
      var ax0 = G.lx + G.colW + 3, ax1 = G.rx - 3;
      var dy = Math.min(as * 0.9, rowH * 0.10);
      lineWithArrow(ax0, cy1 - dy, ax1, cy1 + dy, C.indigo, Math.max(1.2, 1.5 * f), a * exA);
      lineWithArrow(ax1, cy1 - dy, ax0, cy1 + dy, C.verm, Math.max(1.2, 1.5 * f), a * exA);
    }
    var spyA = nmsCue(p, 0.808, 0.842);
    var spyDy = Math.min(as * 0.9, rowH * 0.10);
    text('オレンジと緑', G.midX, cy1 + spyDy + as * 1.15, {
      size: Math.max(9.5, as * 0.92), weight: 700, alpha: a * spyA,
      color: C.light, maxWidth: G.gapC * 0.94
    });
    text('分離は無理！', G.midX, cy1 + spyDy + as * 2.3, {
      size: Math.max(9.5, as * 0.92), weight: 700, alpha: a * spyA,
      color: C.verm, maxWidth: G.gapC * 0.94
    });

    /* 中段→下段の矢印＋仕上げラベル */
    var dA = nmsCue(p, 0.625, 0.655);
    if (dA > 0.01) {
      var ly1 = top + rowH * 1.94, ly2 = top + rowH * 2.06;
      lineWithArrow(G.lx + G.colW / 2, ly1, G.lx + G.colW / 2, ly2 - 2, C.indigo, Math.max(1.2, 1.5 * f), a * dA);
      lineWithArrow(G.rx + G.colW / 2, ly1, G.rx + G.colW / 2, ly2 - 2, C.verm, Math.max(1.2, 1.5 * f), a * dA);
    }
    if (glow > 0.01) {
      text('同じ茶色！', G.midX, top + rowH * 2.50, {
        size: Math.max(10.5, as * 1.05), weight: 700, alpha: a * glow,
        color: '#7A4E2D', maxWidth: G.gapC * 0.94
      });
    }
    if (f < 0) return;
  }

  function nms4ClockmixDraw(a, p) {
    var b = nmsBox();
    var as = nmsAs(), num = nmsVal(), f = fx(), narrow = b.narrow;
    var hb = nmsHeading('絵の具を「23の時計」の掛け算に変えると…', a * 0.95, H * 0.05);
    var top = Math.max(hb + H * 0.03, b.y0 + H * 0.005);
    var availH = b.y1 - top;
    var bannerH = as * (narrow ? 3.2 : 3.6);
    var rowsH = availH - bannerH - as * 0.8;
    var rowH = rowsH / 3;
    var G = nms4Cols(b);
    var formSize = narrow
      ? Math.min(num, Math.max(9.5, G.colW * 0.078))
      : Math.min(num, Math.max(10.5, G.colW * 0.088));
    var r0 = nmsCue(p, 0.095, 0.125);
    var r1A = nmsCue(p, 0.195, 0.220);
    var r1A2 = nmsCue(p, 0.262, 0.287);
    var r1B = nmsCue(p, 0.320, 0.345);
    var r1B2 = nmsCue(p, 0.382, 0.407);
    var r2A = nmsCue(p, 0.455, 0.485);
    var r2B = nmsCue(p, 0.568, 0.595);
    var r3 = nmsCue(p, 0.675, 0.710);
    var r3Sub = nmsCue(p, 0.775, 0.810);

    /* 上段中央：共通のタネ 23の時計 ＆ 数字の5 */
    var c0w = Math.min(b.x1 - b.x0, narrow ? (b.x1 - b.x0) * 0.86 : W * 0.40);
    var c0x = G.midX - c0w / 2;
    var c0y = top + rowH * 0.06;
    var c0h = rowH * 0.88;
    nmsCard(c0x, c0y, c0w, c0h, a * r0, false);
    text('23 の時計', c0x + c0w / 2, c0y + c0h * (narrow ? 0.30 : 0.34), {
      size: narrow
        ? Math.min(nmsTitle(), Math.max(10.5, as * 1.0))
        : Math.min(nmsTitle(), Math.max(12, c0w * 0.11)), weight: 700, alpha: a * r0,
      color: C.indigo, maxWidth: c0w * 0.92
    });
    text('共通のタネ：数字の 5', c0x + c0w / 2, c0y + c0h * (narrow ? 0.68 : 0.68), {
      size: narrow ? Math.max(9.5, as * 0.85) : as, alpha: a * r0 * 0.95, color: C.ink, maxWidth: c0w * 0.92
    });

    /* 中段：A 5×5＝25→余り2 ／ B 5×5×5＝125→余り10 */
    var rows = [
      { h: 1, x: G.lx, title: 'Aさん（秘密 2回）', line1: '5×5 ＝ 25', line2: '余り 2 を送る' },
      { h: 1, x: G.rx, title: 'Bさん（秘密 3回）', line1: '5×5×5 ＝ 125', line2: '余り 10 を送る' },
      { h: 2, x: G.lx, title: 'Aさん', line1: '10×10＝100 → 余り 8', line2: '' },
      { h: 2, x: G.rx, title: 'Bさん', line1: '2×2×2 ＝ 8', line2: '' }
    ];
    var i, rw;
    for (i = 0; i < rows.length; i++) {
      rw = rows[i];
      var rv = rw.h === 1 ? (rw.x === G.lx ? r1A : r1B) : (rw.x === G.lx ? r2A : r2B);
      var rv2 = rw.h === 1 ? (rw.x === G.lx ? r1A2 : r1B2) : rv;
      var by = top + rowH * (rw.h === 1 ? 1.06 : 2.06);
      var bh2 = rowH * 0.88;
      nmsCard(rw.x, by, G.colW, bh2, a * rv, rw.h === 2 && r3 > 0.05);
      if (a * rv > 0.01) {
        /* 狭幅では見出し・1行目・2行目（秘密のカギ）を等間隔に分け、重ねない */
        text(rw.title, rw.x + G.colW / 2, by + bh2 * (narrow ? 0.17 : 0.20), {
          size: narrow ? Math.max(9.5, as * 0.82) : Math.max(10.5, as * 0.98), weight: 700, alpha: a * rv,
          color: C.light, maxWidth: G.colW * 0.92
        });
        text(rw.line1, rw.x + G.colW / 2, by + bh2 * (narrow ? 0.47 : 0.48), {
          size: formSize, weight: 700, alpha: a * rv, color: C.ink, maxWidth: G.colW * 0.94
        });
      }
      if (rw.line2 && a * rv2 > 0.01) {
        text(rw.line2, rw.x + G.colW / 2, by + bh2 * (narrow ? 0.80 : 0.78), {
          size: formSize, weight: 700, alpha: a * rv2, color: C.verm, maxWidth: G.colW * 0.94
        });
      }
      if (rw.h === 2 && r3 > 0.05) {
        text('秘密のカギ 8', rw.x + G.colW / 2, by + bh2 * (narrow ? 0.80 : 0.78), {
          size: narrow
            ? Math.max(9.5, as * 0.95)
            : Math.min(nmsTitle(), Math.max(12, G.colW * 0.11)), weight: 700,
          alpha: a * r3, color: '#7A4E2D', maxWidth: G.colW * 0.94
        });
      }
    }

    /* 中央：交換と盗み見 */
    var cy1 = top + rowH * 1.06 + rowH * 0.44;
    var exA = nmsCue(p, 0.405, 0.435);
    if (exA > 0.01) {
      var ax0 = G.lx + G.colW + 3, ax1 = G.rx - 3;
      var dy = Math.min(as * 0.9, rowH * 0.10);
      lineWithArrow(ax0, cy1 - dy, ax1, cy1 + dy, C.indigo, Math.max(1.2, 1.5 * f), a * exA);
      lineWithArrow(ax1, cy1 - dy, ax0, cy1 + dy, C.verm, Math.max(1.2, 1.5 * f), a * exA);
    }
    var spyA = nmsCue(p, 0.815, 0.848);
    var spyDy = Math.min(as * 0.9, rowH * 0.10);
    text('2 と 10 だけ', G.midX, cy1 + spyDy + as * (narrow ? 1.05 : 1.15), {
      size: narrow ? Math.max(9.5, as * 0.82) : Math.max(9.5, as * 0.92), weight: 700, alpha: a * spyA,
      color: C.light, maxWidth: G.gapC * 0.94
    });
    text('秘密は不明！', G.midX, cy1 + spyDy + as * (narrow ? 2.2 : 2.3), {
      size: narrow ? Math.max(9.5, as * 0.82) : Math.max(9.5, as * 0.92), weight: 700, alpha: a * spyA,
      color: C.verm, maxWidth: G.gapC * 0.94
    });
    if (r3 > 0.01) {
      text('一致！', G.midX, top + rowH * 2.50, {
        size: narrow ? Math.max(9.5, as * 0.95) : Math.max(10.5, as * 1.05), weight: 700, alpha: a * r3,
        color: NMS_OK, maxWidth: G.gapC * 0.94
      });
    }

    /* 下部バナー */
    var banY = top + rowsH + as * 0.7;
    nmsCard(b.x0, banY - as * 0.9, b.x1 - b.x0, bannerH, a * r3, true);
    text('どちらも「5を6回掛けた数」の余り ＝ 秘密のカギ 8', W / 2, banY + as * (narrow ? 0.25 : 0.45), {
      size: narrow ? Math.max(9.5, as * 0.95) : Math.min(num, as * 1.12), weight: 700, alpha: a * r3,
      color: C.verm, maxWidth: (b.x1 - b.x0) * 0.96
    });
    text('何百桁の素数時計なら「何回掛けたか」の逆算に何億年＝絶対に分離できない！',
      W / 2, banY + as * (narrow ? 1.55 : 2.1), {
        size: narrow ? Math.max(9.5, as * 0.85) : Math.max(9.5, as * 0.95), weight: 700, alpha: a * r3Sub,
        color: C.indigo, maxWidth: (b.x1 - b.x0) * 0.96
      });
    if (f < 0) return;
  }

  function nmsDhCard(x, y, w, h, title, clockCx, clockCy, clockR, line1, line2, K, alpha) {
    var as = nmsAs();
    var narrow = W < 620;
    nmsCard(x, y, w, h, alpha, true);
    text(title, x + w / 2, y + as * 1.05, {
      size: Math.max(10.5, as * 0.98), weight: 700, alpha: alpha,
      color: C.light, maxWidth: w * 0.92
    });
    if (narrow) {
      /* 狭幅：時計を上半分中央に置き、説明文を縦に並べて読める幅を確保する */
      var Rr = Math.min(w * 0.22, h * 0.20, 22);
      if (Rr < 14) Rr = 14;
      var ccx = x + w / 2;
      var ccy = y + as * 2.3 + Rr;
      nmsClock23(ccx, ccy, Rr, K, alpha);
      text(line1, x + w / 2, ccy + Rr + as * 1.45, {
        size: Math.min(nmsTitle(), Math.max(11.5, w * 0.13)), weight: 700, alpha: alpha,
        color: C.ink, maxWidth: w * 0.92
      });
      text(line2, x + w / 2, ccy + Rr + as * 2.95, {
        size: Math.min(nmsTitle(), Math.max(12, w * 0.15)), weight: 700, alpha: alpha,
        color: C.verm, maxWidth: w * 0.92
      });
    } else {
      nmsClock23(clockCx, clockCy, clockR, K, alpha);
      var tx = clockCx + clockR + w * 0.06;
      var tw = x + w - tx - w * 0.04;
      text(line1, tx + tw / 2, clockCy - as * 0.7, {
        size: Math.min(nmsVal(), Math.max(10.5, tw * 0.14)), weight: 700, alpha: alpha,
        color: C.ink, maxWidth: tw
      });
      text(line2, tx + tw / 2, clockCy + as * 0.85, {
        size: Math.min(nmsTitle(), Math.max(11.5, tw * 0.17)), weight: 700, alpha: alpha,
        color: C.verm, maxWidth: tw
      });
    }
    nmsCheckMark(x + w - Math.max(9, h * 0.07), y + Math.max(9, h * 0.07),
      Math.max(7, h * 0.055), alpha, NMS_OK);
    text('ピタッと一致！✓', x + w / 2, y + h - as * 0.85, {
      size: Math.max(10.5, as * 1.02), weight: 700, alpha: alpha,
      color: NMS_OK, maxWidth: w * 0.92
    });
  }

  function nms4PlayDraw(a) {
    var b = nmsBox();
    var as = nmsAs(), num = nmsVal(), f = fx(), narrow = b.narrow;
    var hb = nmsHeading('時計の掛け算で「秘密のカギ交換」体験', a * 0.95, H * 0.05);
    var secretA = nmsDhVal();
    var pubA = nmsModPow(5, secretA, 23);
    var pubB = nmsModPow(5, 3, 23);
    var keyA = nmsModPow(pubB, secretA, 23);
    var keyB = nmsModPow(pubA, 3, 23);
    var K = keyA;
    var top = Math.max(hb + H * 0.03, b.y0 + H * 0.005);
    var availH = b.y1 - top;
    var G = nms4Cols(b);

    /* 共通のタネ */
    text('共通のタネ：23の時計 と 数字の 5', G.midX, top + as * 0.9, {
      size: as, weight: 700, alpha: a * 0.95, color: C.indigo, maxWidth: b.x1 - b.x0
    });

    /* 上段：公開数の交換（中央で交差） */
    var pubY = top + as * 2.0;
    var pubH = Math.min(availH * 0.30, as * 6.2);
    var pubGap = G.gapC;
    var pubW = G.colW;
    nmsCard(G.lx, pubY, pubW, pubH, a, false);
    text('A公開 ＝ ' + pubA, G.lx + pubW / 2, pubY + pubH * 0.32, {
      size: Math.min(nmsTitle(), Math.max(12, pubW * 0.12)), weight: 700, alpha: a,
      color: C.indigo, maxWidth: pubW * 0.92
    });
    text('5 を ' + secretA + ' 回掛けた余り', G.lx + pubW / 2, pubY + pubH * 0.62, {
      size: Math.max(9.5, as * 0.92), alpha: a * 0.95, color: C.ink, maxWidth: pubW * 0.92
    });
    nmsCard(G.rx, pubY, pubW, pubH, a, false);
    text('B公開 ＝ ' + pubB, G.rx + pubW / 2, pubY + pubH * 0.32, {
      size: Math.min(nmsTitle(), Math.max(12, pubW * 0.12)), weight: 700, alpha: a,
      color: C.verm, maxWidth: pubW * 0.92
    });
    text('5 を 3 回掛けた余り', G.rx + pubW / 2, pubY + pubH * 0.62, {
      size: Math.max(9.5, as * 0.92), alpha: a * 0.95, color: C.ink, maxWidth: pubW * 0.92
    });
    var pcy = pubY + pubH * 0.5;
    var pdy = Math.min(as * 0.8, pubH * 0.16);
    lineWithArrow(G.lx + pubW + 3, pcy - pdy, G.rx - 3, pcy + pdy, C.indigo, Math.max(1.2, 1.5 * f), a);
    lineWithArrow(G.rx - 3, pcy - pdy, G.lx + pubW + 3, pcy + pdy, C.verm, Math.max(1.2, 1.5 * f), a);
    text('公開数だけ', G.midX, pubY + pubH + as * 1.15, {
      size: Math.max(9.5, as * 0.9), weight: 700, alpha: a * 0.9, color: C.light,
      maxWidth: pubGap * 0.94
    });
    text('秘密は不明', G.midX, pubY + pubH + as * 2.45, {
      size: Math.max(9.5, as * 0.9), weight: 700, alpha: a * 0.9, color: C.light,
      maxWidth: pubGap * 0.94
    });

    /* 下段：A/B の手元（同じ K をさす23時計） */
    var botY = pubY + pubH + as * 3.6;
    var botH = b.y1 - botY;
    if (botH < H * 0.18) {
      botY = Math.max(pubY + pubH + as * 3.2, b.y1 - H * 0.18);
      botH = b.y1 - botY;
    }
    var clockR = Math.min(G.colW * 0.27, botH * 0.30, H * 0.115);
    if (clockR < 24) clockR = 24;
    var clockCy = botY + botH * 0.46;
    nmsDhCard(G.lx, botY, G.colW, botH, 'Aさんの手元',
      G.lx + G.colW * 0.27, clockCy, clockR,
      '10 を ' + secretA + ' 回掛けた余り', '秘密のカギ ＝ ' + K + (keyA === keyB ? '' : '？'), K, a);
    nmsDhCard(G.rx, botY, G.colW, botH, 'Bさんの手元',
      G.rx + G.colW * 0.27, clockCy, clockR,
      'A公開（' + pubA + '）を 3 回', '秘密のカギ ＝ ' + K + (keyA === keyB ? '' : '？'), K, a);
    if (f < 0) return;
  }

  function nms4Draw(a) {
    if (a <= 0.01) return;
    var step = S.nms4Step | 0;
    var p = S.nms4P || 0;
    if (step === 0) nms4ColorDraw(a, p);
    else if (step === 1) nms4ClockmixDraw(a, p);
    else nms4PlayDraw(a);
  }

  /* ================================================================== */
  /* Scene 5：整数のルールが支える、正確で安全なデジタル世界                    */
  /* ================================================================== */
  function nms5Enter(step) {
    nmsEnter(5);
    nms5Reset();
    S.nms5Step = step;
  }
  function nms5Tick(step, p) {
    S.nms5Step = step;
    S.nms5P = clamp(p || 0, 0, 1);
  }

  function nms5Card(x, y, w, h, title, sub, kind, alpha) {
    if (alpha <= 0.01) return;
    nmsCard(x, y, w, h, alpha, false);
    var gs = Math.min(w, h) * 0.20;
    nmsGlyph(kind, x + w * 0.18, y + h * 0.40, gs, alpha);
    var tsz = Math.max(13, Math.min(nmsTitle(), w * 0.15));
    text(title, x + w * 0.33, y + h * 0.34, {
      size: tsz, weight: 700, align: 'left', alpha: alpha, maxWidth: w * 0.62
    });
    /* 補足文は配列なら複数行で描く（1行に押し込んで横圧縮しない） */
    var subLines = Array.isArray(sub) ? sub : [sub];
    var subSize = nmsNote();
    var subY = h > subSize * 4 ? y + h * 0.52 : y + h * 0.68;
    for (var si = 0; si < subLines.length; si++) {
      text(subLines[si], x + w * 0.33, subY + si * subSize * 1.45, {
        size: subSize, align: 'left', alpha: alpha * 0.9, color: C.light, maxWidth: w * 0.62
      });
    }
  }

  function nms5WrapDraw(a, p) {
    var b = nmsBox();
    var as = nmsAs();
    var narrow = b.narrow;
    var hb = nmsHeading('余りと素数 ― デジタル社会の縁の下の力持ち', a * 0.95, H * 0.05);
    var i;
    var titles = ['1. 割り算の余り', '2. 素数の一方通行', '3. 時計の掛け算'];
    var subs = [
      'バーコード検査・QRコードの汚れ復元',
      '600桁の掛け算は一瞬・元に戻すのは何億年',
      '絵の具のように、見られながら秘密のカギ交換'
    ];
    /* 広幅カードでは補足文を2〜3行に分けて圧縮ゼロで収める */
    var subsWide = [
      ['バーコード検査・', 'QRコードの汚れ復元'],
      ['600桁の掛け算は一瞬・', '元に戻すのは何億年'],
      ['絵の具のように、', '見られながら', '秘密のカギ交換']
    ];
    var top = Math.max(hb + H * 0.04, b.y0);
    var closeSize = Math.min(nmsTitle(), Math.max(12.5, as * 1.22));
    var closeH = closeSize * 2.6;
    var cardsBottom = b.y1 - closeH;
    var cardCues = [[0.02, 0.06], [0.22, 0.26], [0.39, 0.43]];

    if (narrow) {
      var cw = b.x1 - b.x0;
      var chh = Math.min(H * 0.13, (cardsBottom - top) / 3 - H * 0.02);
      if (chh < as * 3) chh = Math.max(as * 3, (cardsBottom - top) / 3 - H * 0.015);
      var gap = H * 0.02;
      for (i = 0; i < 3; i++) {
        nms5Card(b.x0, top + i * (chh + gap), cw, chh, titles[i], subs[i], i,
          a * nmsCue(p, cardCues[i][0], cardCues[i][1]));
      }
    } else {
      var gapX = W * 0.018;
      var cardW = (b.x1 - b.x0 - gapX * 2) / 3;
      var cardH = Math.min(H * 0.36, (cardsBottom - top) * 0.94);
      for (i = 0; i < 3; i++) {
        nms5Card(b.x0 + i * (cardW + gapX), top, cardW, cardH, titles[i], subsWide[i], i,
          a * nmsCue(p, cardCues[i][0], cardCues[i][1]));
      }
    }
    var sa = nmsCue(p, 0.67, 0.72);
    var sy = b.y1 - closeSize * 1.35;
    text('余りと素数のルールが、正確で安全なデジタル社会を支える', W / 2, sy, {
      size: closeSize, weight: 700, alpha: a * sa,
      color: C.ink, maxWidth: b.x1 - b.x0
    });
  }

  function nms5Draw(a) {
    if (a <= 0.01) return;
    var p = S.nms5P || 0;
    nms5WrapDraw(a, p);
  }

  /* ================================================================== */
  /* 体験（nms_digits / nms_dh）の状態とプロンプト                        */
  /* ================================================================== */
  /* 桁数スライダーの現在段階（nmsDigIdxVal / nmsDigLevel は Scene 3 節で定義） */
  function nmsSetDigIdx(v) {
    S.nmsDigIdx = clamp(Math.round(v), 0, 5);
    if (nValue) nValue.textContent = nmsDigLevel().label;
  }

  function nmsDhVal() {
    var v = S.nmsDhA;
    if (v == null || !isFinite(v)) v = 2;
    return clamp(Math.round(v), 1, 9);
  }
  function nmsSetDh(v) {
    S.nmsDhA = clamp(Math.round(v), 1, 9);
    if (nValue) nValue.textContent = String(nmsDhVal()) + '回';
  }

  function nmsDigText() {
    var lv = nmsDigLevel();
    return '桁数 ' + lv.label + ' ／ かける ' + lv.mulTime + ' ／ もどす ' + lv.facTime;
  }
  function nmsDhText() {
    var a = nmsDhVal();
    var pubA = nmsModPow(5, a, 23);
    var K = nmsModPow(10, a, 23);
    return 'Aさんの秘密 ' + a + '回 ／ A公開 ＝ ' + pubA + ' ／ B公開 ＝ 10 ／ 秘密のカギ ＝ ' + K + '（ピタッと一致！）';
  }

  function nmsPromptText() {
    var k = promptKind();
    if (k === 'nms_digits') return nmsDigText();
    if (k === 'nms_dh') return nmsDhText();
    return '';
  }

  function nmsSyncReadout() {
    if (!readoutEl) return;
    var want = nmsPromptText();
    if (!want) return;
    if (readoutEl.textContent !== want) readoutEl.textContent = want;
  }

  var NMS_PROMPTS = {
    nms_digits: {
      title: '桁数を変えて「一方通行」を確かめよう',
      hint: 'スライダー（または ← → キー）で桁数を2桁から600桁まで増やすと、かけ算は一瞬のままなのに、元の2つの素数に戻す時間だけが爆発的に増えていきます。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: '数字の桁数',
        min: 0, max: 5, step: 1,
        get: function () { return nmsDigIdxVal(); },
        set: function (v) { nmsSetDigIdx(v); },
        format: function (v) { return nmsDigLevel(v).label; },
        valueText: function () { return nmsDigText(); }
      },
      onShow: function () { if (nValue) nValue.textContent = nmsDigLevel().label; },
      readout: function () { nmsSyncReadout(); }
    },
    nms_dh: {
      title: '時計の掛け算で「秘密のカギ」を作ってみよう',
      hint: 'スライダー（または ← → キー）でAさんの秘密の回数（1〜9回）を動かすと、途中でやりとりする公開数はバラバラに変わります。でもAさんとBさんの手元の時計は、毎回同じ秘密のカギをさしてピタッと一致します。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: 'Aさんの秘密の回数',
        min: 1, max: 9, step: 1,
        get: function () { return nmsDhVal(); },
        set: function (v) { nmsSetDh(v); },
        format: function (v) { return String(Math.round(v)) + '回'; },
        valueText: function () { return nmsDhText(); }
      },
      onShow: function () { if (nValue) nValue.textContent = String(nmsDhVal()) + '回'; },
      readout: function () { nmsSyncReadout(); }
    }

  };

  /* ================================================================== */
  /* 13ステップ                                                          */
  /* ================================================================== */
  var STEPS_NUM_STD = [
    /* ---- Scene 1：デジタル社会を守る「余り」と「素数」 ---- */
    {
      id: 'nms1-hook', unit: 'num_std', scene: 1, dur: 22000, voiceAt: 0.25,
      speech: "コンビニのレジでバーコードが少し曲がって読まれても、ピッとエラーが出て間違った値段になりませんよね。また、スマホでパスワードやカード情報を送っても、途中で誰にも盗み見られません。そんな最先端のデジタル社会を守っているのは、実は小学校で習う「割り算の余り」と、一と自分自身でしか割れない「素数」の性質なんです。",
      enter: function () { nms1Enter(0); },
      tick: function (p, ms) { nms1Tick(0, p); }
    },
    {
      id: 'nms1-clock', unit: 'num_std', scene: 1, dur: 24000, voiceAt: 0.25,
      speech: "まずは「割り算の余り」の不思議な力から見てみましょう。アナログ時計の文字盤は十二までしかありませんよね。針が十をさしているところから五時間進む、つまり十五時になると、ぐるっと一周して「三時」をさします。十五を十二で割ったときの「余り三」の場所に戻るからです。このように、ぐるっと一周して元に戻る「余りのルール」を使うと、データの読み間違いを一瞬で見抜いたり、暗号を作ったりできるんです。",
      enter: function () { nms1Enter(1); },
      tick: function (p, ms) { nms1Tick(1, p); }
    },
    /* ---- Scene 2：割り算の「余り」でミスを見抜き・直す ---- */
    {
      id: 'nms2-barcode', unit: 'num_std', scene: 2, dur: 27000, voiceAt: 0.25,
      speech: "スーパーの商品のバーコードや、本の裏についている番号の「最後の一桁」には、実は大事な役割があります。前の数字をルールどおりに足した合計が、必ず十で割り切れる――つまり「余りがゼロ」になるように、最後の一桁が計算して付けてあるんです。だからもし途中で一桁でも読み間違えると、合計を十で割った余りがゼロにならず、レジが一瞬で「おかしいぞ！」と気づいてやり直せるんです。",
      enter: function () { nms2Enter(0); },
      tick: function (p, ms) { nms2Tick(0, p); }
    },
    {
      id: 'nms2-qr', unit: 'num_std', scene: 2, dur: 26000, voiceAt: 0.25,
      speech: "さらに進んだワザが、ミスを見つけるだけでなく「元どおりに直す」仕組みです。たとえば「三、五、二」という三つの数字と一緒に、合計の「十」も記録しておきましょう。もし真ん中が汚れて見えなくなっても、十から三と二を引けば「五だったはずだ！」と完全に復元できますよね。QR コードが多少汚れたり欠けたりしても読めるのは、余りの計算を何重にも組み合わせて、最大で三割くらい欠けても自動で直せるようにしてあるからなんです。",
      enter: function () { nms2Enter(1); },
      tick: function (p, ms) { nms2Tick(1, p); }
    },
    /* ---- Scene 3：「掛けた答え」でロックし「元の2つの素数」で外す ---- */
    {
      id: 'nms3-easy', unit: 'num_std', scene: 3, dur: 12000, voiceAt: 0.25,
      speech: 'ここで、かんたんなかけ算クイズです。素数の「二かける七」はいくつでしょう。これは誰でも一瞬で「十四」と答えられますよね。では逆向き。「十四は、何と何を掛けた数でしょう」と聞かれたらどうでしょう。これも「二かける七だ」と、すぐバレてしまいますよね。「こんなの、秘密を守る暗号になんてなるの？」と思うはずです。',
      enter: function () { nms3Enter(0); },
      tick: function (p, ms) { nms3Tick(0, p); }
    },
    {
      id: 'nms3-scale', unit: 'num_std', scene: 3, dur: 18000, voiceAt: 0.25,
      speech: 'では、少しだけ桁数を増やしてみましょう。三桁の素数どうし、「百三かける百七」です。筆算すれば何秒かで「一万千二十一」と計算できます。でも逆に、「一万千二十一は、どの素数とどの素数を掛けた数でしょう」とだけ聞かれたらどうでしょう。二で割れるか、三か、七かと順番に試すしかなく、急に大変になります。さらに、桁数をぐんと増やして「三百桁の素数どうし」を掛けると、答えは六百桁の巨大な数になります。これ、コンピュータならかけ算は〇・〇〇一秒、一瞬で終わります。ところが逆に、六百桁の数から元の二つを探し出すには、世界中のコンピュータを合わせても、何百年、何億年とかかっても終わらないんです。',
      enter: function () { nms3Enter(1); },
      tick: function (p, ms) { nms3Tick(1, p); }
    },
    {
      id: 'nms3-play', unit: 'num_std', scene: 3, dur: 9000, voiceAt: 0.25,
      interactive: true, interactiveKind: 'nms_digits',
      speech: 'スライダーで数字の桁数を増やして、かけ算の時間はほとんど変わらないのに、元の素数に戻す時間だけが爆発的に増えていく様子を確かめてみましょう。',
      enter: function () { nms3Enter(2); },
      tick: function (p, ms) { nms3Tick(2, p); }
    },
    {
      id: 'nms3-why-oneway', unit: 'num_std', scene: 3, dur: 14000, voiceAt: 0.25,
      speech: 'スマホでメッセージやパスワードを送るとき、途中で誰かに見られても中身が読めないように、データを別の数字に変えてロックをかけます。でもたとえば、「数字に五を足す」みたいな単純なロックだと、ロックのかけ方が知られた瞬間に「じゃあ五を引けばいいんだ」と、誰にでも外されてしまいますよね。だから欲しいのは、ロックのかけ方が誰に見られても、外し方だけは作った本人しかわからない「一方通行のロック」なんです。',
      enter: function () { nms3Enter(3); },
      tick: function (p, ms) { nms3Tick(3, p); }
    },
    {
      id: 'nms3-how-prime', unit: 'num_std', scene: 3, dur: 18000, voiceAt: 0.25,
      speech: 'ここで、さっきの素数の「一方通行」がそのまま役に立ちます。データを受け取る人は、自分だけが知っている「二つの巨大な素数」を用意し、それを掛け合わせた「六百桁の答え」だけを相手に渡します。送る人は、その「六百桁の数」を使ってデータにロックをかけて送ります。でも、そのロックを外す手順を組み立てるには、掛け合わせる前の「元の二つの素数」が絶対に必要になるように仕組みが作られているんです。途中で誰かが「六百桁の数」をのぞき見ても、元の二つの素数に戻すのに何億年もかかるから、絶対にロックを外せないんです。',
      enter: function () { nms3Enter(4); },
      tick: function (p, ms) { nms3Tick(4, p); }
    },
    /* ---- Scene 4：見られながら「秘密のカギ」を作る ― 絵の具と時計の掛け算 ---- */
    {
      id: 'nms4-color', unit: 'num_std', scene: 4, dur: 29000, voiceAt: 0.25,
      speech: "もう一つ、私たちが毎日使う LINE のやりとりや、鍵マークのついたウェブサイトを開くたびに動いているすごいワザがあります。一度も会ったことがない二人で、誰かに見られながら「二人だけの秘密の合言葉」を作る方法です。絵の具で考えてみましょう。まず、みんなが見ている前で、二人は共通の「黄色」を用意します。次に、A さんは秘密の「赤」を混ぜてオレンジに、B さんは秘密の「青」を混ぜて緑にして、混ざった色を交換します。最後に、届いた色に自分の秘密の色をもう一回混ぜると――どちらも「黄・赤・青」を混ぜた、まったく同じ「茶色」が完成します。途中で見ている人にはオレンジと緑しか見えず、混ざった絵の具から元の色を分離できないため、二人だけの秘密の色ができあがるんです。",
      enter: function () { nms4Enter(0); },
      tick: function (p, ms) { nms4Tick(0, p); }
    },
    {
      id: 'nms4-clockmix', unit: 'num_std', scene: 4, dur: 32000, voiceAt: 0.25,
      speech: "これを数字でやるのが、最初の「時計の余り」を使った掛け算です。共通の黄色のかわりに、「二十三の時計」と「数字の五」を使います。A さんは五を秘密の「二回」掛けて二十五、二十三で割った余りの「二」を送ります。B さんは五を「三回」掛けて百二十五、二十三で割った余りの「十」を送ります。仕上げに、A さんは届いた十を自分の「二回」掛けて百、二十三で割った余りは「八」。B さんは届いた二を自分の「三回」掛けて「八」。まったく違う計算をしたのに、どちらも「五を六回掛けた数」の余りになるため、ピタッと「八」で一致するんです。そして時計を何百桁もの素数に増やすと、途中で見えた余りから「何回掛けたか」を逆算するには何億年もかかり、混ざった絵の具と同じように絶対に分離できないんです。",
      enter: function () { nms4Enter(1); },
      tick: function (p, ms) { nms4Tick(1, p); }
    },
    {
      id: 'nms4-play', unit: 'num_std', scene: 4, dur: 14000, voiceAt: 0.25,
      interactive: true, interactiveKind: 'nms_dh',
      speech: "スライダーで A さんの秘密の回数を動かしてみましょう。途中でやりとりする数字はバラバラに変わりますが、A さんと B さんの手元には、毎回ピタッとまったく同じ「秘密のカギ」が生まれるのを確かめてみてください。",
      enter: function () { nms4Enter(2); },
      tick: function (p, ms) { nms4Tick(2, p); }
    },
    /* ---- Scene 5：整数のルールが支える、正確で安全なデジタル世界 ---- */
    {
      id: 'nms5-wrap', unit: 'num_std', scene: 5, dur: 24000, voiceAt: 0.25,
      speech: "「割り算の余り」でバーコードのミスを見抜き、QR コードの汚れまで元どおりに直す。三百桁の「素数」が生む一方通行の壁で、外されないロックをつくる。さらに、絵の具のように「時計の余りの掛け算」を使えば、見られながらでも二人だけの秘密のカギを共有できる。小学校で出会う「余り」と「素数」のルールこそが、現代のデジタル社会を正確で安全に動かす縁の下の力持ちなんです。",
      enter: function () { nms5Enter(0); },
      tick: function (p, ms) { nms5Tick(0, p); }
    }
  ];

  /* ================================================================== */
  /* 高校数学メモ（シーンごとに平易なひとこと）                            */
  /* ================================================================== */
  var NMS_MATH_NOTES = {
    1: {
      title: '余りのある時計算',
      eqs: '10 ＋ 5 ＝ 15（15時）\n15 ÷ 12 ＝ 1 あまり 3\n→ 時計は 3時（余りだけを見る）',
      body: '「割り算の余り」は、小学校で習う基本のルールです。ぐるっと一周を省いて余りだけを見ることで、データの読み間違いを見抜いたり暗号を作ったりできます。'
    },
    2: {
      title: '検査数字と誤り訂正',
      eqs: '4＋9＋0＋1＋2＋4 ＝ 20 → 10で割ると余り 0（OK）\n1桁ミス → 合計 19 → 余り 9（ミス発見）\n3＋5＋2 ＝ 10 → 汚れた5も 10−3−2 で復元',
      body: '余りがルール通りかを確かめるだけで、読み違いや欠けたデータに気づけます。QRコードはこの考えを何重にも重ね、最大で三割くらい欠けても自動で直せます。'
    },
    3: {
      title: '素数の「一方通行」と暗号',
      eqs: 'かける：300桁 × 300桁 ＝ 600桁（0.001秒）\nもどす：600桁 → 元の2つの素数（何億年以上）\n※この仕組みを「公開鍵暗号（RSA暗号）」と呼ぶ',
      body: '「掛けた答え（600桁）」でロックをかけ、ロックを外す手順は「元の2つの素数」を知る本人だけが作れるように設計されています。'
    },
    4: {
      title: 'ディフィー・ヘルマン鍵交換',
      eqs: 'A公開 ＝ 5^a mod 23、B公開 ＝ 5^b mod 23\n共通の秘密のカギ ＝ 5^(a×b) mod 23\n例：a＝2、b＝3 → どちらも 8',
      body: '公開された数（5を何回掛けたかの余り）から「何回掛けたか」を逆算するのはとても難しい問題（離散対数問題）です。そのため、やりとりを誰かに見られながらでも、二人だけのカギを作れます。時計を何百桁もの素数に増やすと、逆算には何億年もかかります。'
    },
    5: {
      title: '整数が支えるデジタル社会',
      eqs: '余り → バーコード検査・QRコード復元\n素数 → 一方通行のロック（公開鍵暗号 RSA）\n時計の掛け算 → ディフィー・ヘルマン鍵交換',
      body: '小学校で習う「割り算の余り」と「素数」のルールが結びつくと、現代のデジタル社会を正確で安全に動かす力になります。'
    }
  };

  /* ================================================================== */
  /* ミッション（体験のお題）                                             */
  /* ================================================================== */
  var NMS_MISSION_GOALS = {
    nms_digits: {
      goal: 'お題：桁数を600桁まで増やして、かけ算と「元に戻す時間」の圧倒的な差を見てみよう',
      clearText: 'クリア！600桁ではかけ算は0.001秒、もどすのは何億年以上！',
      check: function (v) { return Math.round(v) >= 5; }
    },
    nms_dh: {
      goal: 'お題：Aさんの秘密の回数を5回以上にして、公開数が変わっても手元のカギが毎回一致するのを確かめよう',
      clearText: 'クリア！公開数は変わっても、AさんとBさんの秘密のカギは毎回ピタッと一致する！',
      check: function () { return nmsDhVal() >= 5; }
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
    sub: '— ミスを見抜き直し、見られながら秘密のカギを作る',
    sceneTitles: {
      1: 'デジタル社会を守る「余り」と「素数」',
      2: '割り算の「余り」でミスを見抜き・直す',
      3: 'なぜ「素数」がネットの秘密を守れるの？',
      4: '見られながら「秘密のカギ」を作る ― 絵の具と時計の掛け算',
      5: '整数のルールが支える、正確で安全なデジタル世界'
    },
    total: 5,
    endTitle: '余りと素数のルールが、正確で安全なデジタル社会を支える',
    endText: '「割り算の余り」でバーコードのミスを見抜き、QRコードの汚れまで復元する。素数の「一方通行」で外されないロックをつくり、時計の余りの掛け算で見られながら二人だけの秘密のカギを共有する。',
    canvasLabel: '紙に描いた手描き風のアニメーション。レジのバーコードとスマホ送信を「割り算の余り」と「素数」のバッジが支える導入、10時から5時間進んで12をまたいで3時に止まるアナログ時計と式カード、バーコード最後の見張り番で合計20の余り0のOK判定と1桁ミスで余り9になるピーッの対比、［3］［5］［2］と合計10から汚れた真ん中を10−3−2＝5で復元するQRコード、2かける7の算数クイズから桁数を増やすと一方通行になる様子と桁数スライダー体験、単純なロックと一方通行のロックの比較、掛けた答えでロックして元の2つの素数で外す仕組みの見取り図、絵の具の混ぜ合わせ（共通の黄、Aの秘密の赤、Bの秘密の青から同じ茶色へ）、23の時計の掛け算で秘密のカギ8が一致する図解、Aさんの秘密回数を変えても毎回ピタッと一致する時計掛け算スライダー体験、まとめの3枚の盾カードを5つのシーンで表示します',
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
