/* ================================================================== */
/* 単元09ファイル（標準版 prob_std：order 8）「確率」                      */
/*   src/units/std-09-prob.js                                          */
/*   ※冒頭の旧表記「単元08」は order:8 由来。ファイル名は std-09。        */
/*   厳密版 prob.js とは完全に分離したキー・状態・プロンプトを使う。      */
/*   （key: prob_std / S.prs* / ステップID prs1-* 〜 prs5-* /           */
/*     プロンプト prs_ev・prs_rare / アルファ S.prs1A〜S.prs5A）          */
/*   build.mjs が template.html の IIFE 内（registerExternalUnit の位置）*/
/*   へ結合する独立した断片。外側とは registerExternalUnit だけでつながる。*/
/*   台本正本：docs/app14-scripts/09-確率.md（全5シーン・12ステップ）     */
/*   数値は精度95%（感度95%・特異度95%）に統一する。                      */
/* ================================================================== */
(function () {
  'use strict';

  var PRS_TAU = Math.PI * 2;

  /* ------------------------------------------------------------------ */
  /* 音声の実測長（build 時に自動で埋まる。空なら dur だけで進行する）     */
  /* ------------------------------------------------------------------ */
  var STD_AUDIO_MS = {
    /*__AUTO_AUDIO_MS__*/
    'prs1-hook': 30372,
    'prs1-law': 33036,
    'prs2-tree': 28644,
    'prs2-pass': 33108,
    'prs3-ev': 36228,
    'prs3-play': 14268,
    'prs3-risk': 38076,
    'prs4-setup': 28260,
    'prs4-grid': 39276,
    'prs4-play': 13710,
    'prs4-update': 27204,
    'prs5-wrap': 33084,
  };

  /* 各ステップの設計尺（tick の進み具合を ms から決める） */
  var P1_DUR = [24000, 26000];
  var P2_DUR = [24000, 27000];
  var P3_DUR = [27000, 16000, 27000];
  var P4_DUR = [25000, 30000, 16000, 24000];
  var P5_DUR = [24000];

  /* ------------------------------------------------------------------ */
  /* 色（テンプレ C を基本に、図の意味づけ色だけ足す）                      */
  /* ------------------------------------------------------------------ */
  var PRS_RED = '#D94E41';
  var PRS_BLUE = '#2B5B84';
  var PRS_LBLUE = '#A9C6DE';
  var PRS_ORANGE = '#E08A2E';
  var PRS_GOLD = '#D9A404';
  var PRS_GREEN = '#2E7D52';
  var PRS_GRAY = '#B8B4A8';

  /* ------------------------------------------------------------------ */
  /* 小道具（文字サイズは 1280 で 軸11px・数値14px・見出し16px を下限に）  */
  /* ------------------------------------------------------------------ */
  function prsNarrow() { return W < 620; }
  function prsAs() { return fsAxis(); }
  function prsNote() { return fsNote(); }
  function prsVal() { return fsValue(); }
  function prsTitle() { return fsTitle(); }
  function prsLW() { return Math.max(1.3, 1.45 * fx()); }
  function prsCue(p, a, b) { return clamp((p - a) / ((b - a) || 1), 0, 1); }
  /* 右端は全画面ボタン（右上）と再生ボタン（右下）を避ける */
  function prsRight() {
    var x = W - (prsNarrow() ? 56 : 66);
    return (typeof qSafeRight === 'function') ? qSafeRight(x) : x;
  }
  function prsReserve() {
    return (typeof sliderReserve === 'function') ? sliderReserve() : 0;
  }
  function prsFmt(v, n) { return Number(v).toFixed(n == null ? 1 : n); }
  function prsComma(v) {
    var s = String(Math.round(v)), out = '', i;
    for (i = 0; i < s.length; i++) {
      if (i > 0 && (s.length - i) % 3 === 0) out += ',';
      out += s.charAt(i);
    }
    return out;
  }

  /* 見出し（std-12-logic の lgsHeading と同等の自然改行）。
     狭幅では中央付近の自然な区切り（、！＝ で の を は が 「 の前）で2行に分け、
     行頭句読点・閉じ括弧を起こさない。戻り値は見出し下端 y。 */
  function prsHeading(txt, alpha, yTop) {
    var str = String(txt);
    var s = prsTitle();
    var y = yTop == null ? H * 0.045 : yTop;
    if (alpha <= 0.01) return y + s * 1.45;
    var lines = [str], i;
    if (W < 620 && str.length > 14) {
      var len = str.length, center = len / 2;
      var bestCut = -1, bestScore = Infinity;
      var inQ = false, j, ch, cut, score, rank;
      for (j = 0; j < len; j++) {
        ch = str.charAt(j);
        if (ch === '「') {
          if (j > 0) {
            cut = j; rank = 1;
            if (cut >= len * 0.18 && cut <= len * 0.85) {
              score = Math.abs(cut - center) + rank * 1.5;
              if (score < bestScore) { bestScore = score; bestCut = cut; }
            }
          }
          inQ = true;
          continue;
        }
        if (ch === '」') { inQ = false; continue; }
        if (inQ) continue;
        cut = -1; rank = 2;
        if (ch === '、') { cut = j + 1; rank = 0; }
        else if (ch === '！') { cut = j + 1; rank = 0.5; }
        else if (ch === '＝') { cut = j + 1; rank = 2; }
        else if (ch === 'で' || ch === 'の' || ch === 'を' || ch === 'は' || ch === 'が') { cut = j + 1; rank = 1; }
        if (cut <= 0 || cut >= len) continue;
        if (cut < len * 0.18 || cut > len * 0.85) continue;
        var nextCh = str.charAt(cut);
        if (nextCh === '、' || nextCh === '」' || nextCh === '！') continue;
        score = Math.abs(cut - center) + rank * 1.5;
        if (score < bestScore) { bestScore = score; bestCut = cut; }
      }
      if (bestCut < 0) bestCut = Math.ceil(len / 2);
      while (bestCut > 0 && bestCut < len) {
        var s0 = str.charAt(bestCut);
        if (s0 === '、' || s0 === '」' || s0 === '！') bestCut--;
        else break;
      }
      var l1 = str.slice(0, bestCut).trim();
      var l2 = str.slice(bestCut).trim();
      if (l1 && l2) lines = [l1, l2];
    }
    for (i = 0; i < lines.length; i++) {
      text(lines[i], W / 2, y + s * 0.7 + i * s * 1.45, {
        size: s, weight: 700, alpha: alpha, maxWidth: W * 0.94
      });
    }
    return y + s * 1.45 * lines.length;
  }

  /* 見出し下の描画領域。体験ステップではスライダーぶん下を空ける。
     狭幅でも左右2パネルが基本（上下に潰さない）。 */
  function prsArea(hb) {
    var n = prsNarrow();
    var y0 = hb + H * 0.028;
    var y1 = H - Math.max(10, H * (n ? 0.045 : 0.055)) - prsReserve();
    if (y1 < y0 + 40) y1 = y0 + 40;
    return {
      x0: W * (n ? 0.055 : 0.065),
      x1: prsRight(),
      y0: y0,
      y1: y1,
      w: 0,
      h: 0
    };
  }
  function prsAreaWH(ar) { ar.w = ar.x1 - ar.x0; ar.h = ar.y1 - ar.y0; return ar; }

  function prsDot(x, y, r, color, a) {
    if (a <= 0.01 || r <= 0.2) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, PRS_TAU);
    ctx.fill();
    ctx.restore();
  }

  function prsBar(x, y, w, h, fill, a) {
    if (w <= 0.3 || h <= 0.3 || a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
  }

  function prsRoundBox(x, y, w, h, fill, stroke, a, lw) {
    if (a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = a;
    roundRectPath(x, y, w, h, Math.min(9, h * 0.16));
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lw || Math.max(1.1, 1.2 * fx());
      ctx.stroke();
    }
    ctx.restore();
  }

  function prsChip(cx, cy, w, h, label, opt) {
    opt = opt || {};
    var a = opt.alpha == null ? 1 : opt.alpha;
    if (a <= 0.01) return;
    prsRoundBox(cx - w / 2, cy - h / 2, w, h, opt.fill || '#FBF9F2', opt.stroke || 'rgba(34,34,34,.3)', a);
    text(label, cx, cy + 0.5, {
      size: opt.size || prsNote(), color: opt.color || C.ink,
      weight: opt.weight || 700, alpha: a, maxWidth: w - 8
    });
  }

  /* 複数行テキスト（左寄せ/中央）。行間は size*1.45。maxW 省略時は画面幅いっぱい */
  function prsLines(lines, x, y, size, align, alpha, color, weight, maxW) {
    if (alpha <= 0.01) return;
    var lh = size * 1.45;
    for (var i = 0; i < lines.length; i++) {
      text(lines[i], x, y + i * lh, {
        size: size, align: align || 'center', alpha: alpha,
        color: color || C.ink, weight: weight || 600,
        maxWidth: maxW || W * 0.94
      });
    }
  }

  function prsArrow(x0, y0, x1, y1, color, a, seed) {
    if (a <= 0.01) return;
    inkPts([[x0, y0], [x1, y1]], {
      color: color, width: prsLW(), jitter: 0.15, seed: seed || 77, alpha: a
    });
    var ang = Math.atan2(y1 - y0, x1 - x0);
    var hs = Math.max(6, 7 * fx());
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = color;
    ctx.lineWidth = prsLW();
    ctx.beginPath();
    ctx.moveTo(x1 - Math.cos(ang - 0.42) * hs, y1 - Math.sin(ang - 0.42) * hs);
    ctx.lineTo(x1, y1);
    ctx.lineTo(x1 - Math.cos(ang + 0.42) * hs, y1 - Math.sin(ang + 0.42) * hs);
    ctx.stroke();
    ctx.restore();
  }

  /* 横バー（track + 値）。frac は 0..1 に丸める */
  function prsHBar(x, y, w, h, frac, fill, a) {
    prsRoundBox(x, y, w, h, 'rgba(34,34,34,.08)', 'rgba(34,34,34,.25)', a, 1);
    var fw = clamp(frac, 0, 1) * (w - 4);
    if (fw > 1) prsBar(x + 2, y + 2, fw, h - 4, fill, a);
  }

  /* ================================================================== */
  /* 数値モデル（固定シードのコイン投げ列・検査の混同行列：精度95%）        */
  /* ================================================================== */
  var PRS_COIN = null;
  function prsCoinTable() {
    if (PRS_COIN) return PRS_COIN;
    var prop = [0], h = 0, k;
    for (k = 1; k <= 500; k++) {
      if (rnd(k * 23.7 + 9.3) < 0.5) h++;
      prop.push(h / k);
    }
    PRS_COIN = { prop: prop };
    return PRS_COIN;
  }
  function prsProp(n) { return prsCoinTable().prop[clamp(Math.round(n), 0, 500)]; }

  /* 検査：感度95%・特異度95%・1000人中 D 人が有病。
     TP = 0.95*D（D=10 → 9.5人 ≒ 約10人）
     FP = 0.05*(1000-D)（D=10 → 49.5人 ≒ 約50人）
     ppv = TP/(TP+FP)（D=10 → 9.5/59.0 ≒ 16.1% → 約16%・6人に1人） */
  function prs4Mix(D) {
    D = clamp(D, 0, 1000);
    var TP = 0.95 * D;
    var FP = 0.05 * (1000 - D);
    var pos = TP + FP;
    return { D: D, TP: TP, FP: FP, pos: pos, ppv: pos > 0 ? TP / pos : 0 };
  }

  /* ================================================================== */
  /* 状態（prs 接頭辞だけを触る）                                        */
  /* ================================================================== */
  function prs1Reset() { S.prs1Step = 0; S.prs1P = 0; }
  function prs2Reset() { S.prs2Step = 0; S.prs2P = 0; }
  function prs3Reset() { S.prs3Step = 0; S.prs3P = 0; }
  function prs4Reset() { S.prs4Step = 0; S.prs4P = 0; }
  function prs5Reset() { S.prs5Step = 0; S.prs5P = 0; }

  function prsResetAll() {
    var i;
    for (i = 1; i <= 5; i++) { S['prs' + i + 'A'] = 0; S['prs' + i + 'AT'] = 0; }
    S.prsP = 10;   /* 当たり確率 %（体験 prs_ev） */
    S.prsD = 10;   /* 病気の人数（体験 prs_rare） */
    prs1Reset();
    prs2Reset();
    prs3Reset();
    prs4Reset();
    prs5Reset();
  }

  /* 厳密版（prob.js）のシーン別アルファを落とす（切替時の残像防止） */
  function prsKillStrict() {
    var i;
    for (i = 1; i <= 6; i++) { S['pr' + i + 'AT'] = 0; S['pr' + i + 'A'] = 0; }
  }

  function prsResetStep(st) {
    var n = st ? st.scene : 0, i;
    for (i = 1; i <= 5; i++) S['prs' + i + 'AT'] = (n === i) ? 1 : 0;
    prs1Reset();
    prs2Reset();
    prs3Reset();
    prs4Reset();
    prs5Reset();
    prsKillStrict();
  }

  function prsEnter(n) {
    var i;
    for (i = 1; i <= 5; i++) S['prs' + i + 'AT'] = (n === i) ? 1 : 0;
  }

  function prsSceneEnter(n, step) {
    prsEnter(n);
    if (n === 1) { prs1Reset(); S.prs1Step = step; }
    else if (n === 2) { prs2Reset(); S.prs2Step = step; }
    else if (n === 3) { prs3Reset(); S.prs3Step = step; }
    else if (n === 4) { prs4Reset(); S.prs4Step = step; }
    else { prs5Reset(); S.prs5Step = step; }
  }
  /* 実音声の進行率 p を優先し、無い場合だけ設計尺 ms でフォールバックする（実MP3同期） */
  function prsSceneTick(n, step, ms, p) {
    var durs = n === 1 ? P1_DUR : n === 2 ? P2_DUR : n === 3 ? P3_DUR : n === 4 ? P4_DUR : P5_DUR;
    var prog = (p != null && isFinite(p)) ? clamp(p, 0, 1) : clamp(ms / (durs[step] || 9500), 0, 1);
    p = prog;
    if (n === 1) { S.prs1Step = step; S.prs1P = p; }
    else if (n === 2) { S.prs2Step = step; S.prs2P = p; }
    else if (n === 3) { S.prs3Step = step; S.prs3P = p; }
    else if (n === 4) { S.prs4Step = step; S.prs4P = p; }
    else { S.prs5Step = step; S.prs5P = p; }
  }

  /* ================================================================== */
  /* Scene 1：運まかせの中にひそむ「確かな数字」                            */
  /* ================================================================== */
  function prs1Draw(a) {
    var step = S.prs1Step | 0;
    var p = S.prs1P || 0;
    if (step === 0) prsHookDraw(a, p);
    else prsLawDraw(a, p);
  }

  /* --- Step 1-1：陽性カードのフリップ --- */
  function prsHookDraw(a, p) {
    var hb = prsHeading('精度95%で陽性なのに、病気は6人に1人！？', a * 0.95, H * 0.045);
    var ar = prsAreaWH(prsArea(hb));
    var appear = prsCue(p, 0, 0.14);
    if (appear <= 0.01) return;
    var cw = Math.min(ar.w * (prsNarrow() ? 0.82 : 0.60), 760);
    var ch = Math.min(ar.h * 0.72, cw * 0.52);
    var cx = (ar.x0 + ar.x1) / 2, cy = ar.y0 + ar.h * 0.46;
    var x = cx - cw / 2, y = cy - ch / 2;
    /* 裏返しは答え「16%」の発話（S5 p≈0.506）に合わせ、中心で裏面が見えるようにする */
    var flip = prsCue(p, 0.45, 0.57);
    var sq = Math.abs(Math.cos(flip * Math.PI));
    var wNow = Math.max(2, cw * sq);
    /* 「？」は質問文（S3 p≈0.288〜）に合わせる */
    var qA = prsCue(p, 0.28, 0.40);

    /* 表面：検査結果カード */
    if (flip < 0.5) {
      prsRoundBox(x + (cw - wNow) / 2, y, wNow, ch, '#FBF9F2', C.ink, a * appear, 1.6 * fx());
      if (sq > 0.25) {
        var al = a * appear * clamp(sq * 1.6, 0, 1);
        text('検査結果：陽性', cx, cy - ch * 0.16, {
          size: prsTitle(), weight: 700, alpha: al, maxWidth: cw * 0.9
        });
        text('（精度 95% の検査）', cx, cy + ch * 0.10, {
          size: prsNote(), alpha: al * 0.85, maxWidth: cw * 0.9
        });
        text('本当に病気の確率は？', cx, cy + ch * 0.32, {
          size: prsNote(), alpha: al * 0.7, maxWidth: cw * 0.9
        });
        if (qA > 0.01) {
          ctx.save();
          ctx.globalAlpha = a * qA;
          ctx.fillStyle = PRS_RED;
          ctx.font = '700 ' + Math.round(Math.min(ch * 0.62, prsTitle() * 2)) + 'px ' + FONT;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('？', cx + cw * 0.34, cy - ch * 0.30);
          ctx.restore();
        }
      }
    } else {
      /* 裏面：衝撃カード */
      var ba = a * clamp(sq * 1.6, 0, 1);
      prsRoundBox(x + (cw - wNow) / 2, y, wNow, ch, '#FBE7E2', PRS_RED, a * appear, 1.8 * fx());
      if (sq > 0.2 && ba > 0.01) {
        text('実は 約 16%（6人に1人）！？', cx, cy - ch * 0.08, {
          size: Math.min(prsTitle() * 1.3, 36), weight: 700, color: PRS_RED,
          alpha: ba, maxWidth: cw * 0.92
        });
        text('「95%でしょ！」と思いがち…でもカラクリがあるんです', cx, cy + ch * 0.26, {
          size: prsAs(), alpha: ba * 0.9, maxWidth: cw * 0.92
        });
      }
    }
    /* 結論キャプションは締めの発話（S8 p≈0.838）に合わせる */
    var capA = prsCue(p, 0.84, 0.95);
    if (capA > 0.01) {
      text('そのカラクリを、確率の目で解き明かしていきましょう', cx, ar.y1 - prsAs() * 0.8, {
        size: prsAs(), alpha: a * capA, maxWidth: ar.w * 0.94
      });
    }
  }

  /* --- Step 1-2：大数の法則（対数横軸の収束折れ線） --- */
  function prsLawDraw(a, p) {
    var hb = prsHeading('コインを500回投げると、50%にピタッと落ち着く', a * 0.95, H * 0.045);
    var ar = prsAreaWH(prsArea(hb));
    var as = prsAs(), val = prsVal();
    var padL = Math.max(60, as * 3.4), padB = as * 4.4, padT = ar.h * 0.14;
    var gx0 = ar.x0 + padL, gx1 = ar.x1 - 6;
    var gy0 = ar.y0 + padT, gy1 = ar.y1 - padB;
    function X(n) { return gx0 + (gx1 - gx0) * Math.log(1 + n) / Math.log(501); }
    function Y(v) { return gy1 - (gy1 - gy0) * clamp(v, 0, 1); }

    /* 軸と目盛り */
    inkPts([[gx0, gy1], [gx1, gy1]], { color: C.ink, width: prsLW(), jitter: 0.15, seed: 101, alpha: a * 0.85 });
    inkPts([[gx0, gy0 - as * 0.5], [gx0, gy1]], { color: C.ink, width: prsLW(), jitter: 0.15, seed: 102, alpha: a * 0.85 });
    var yt = [0, 0.5, 1], i;
    for (i = 0; i < yt.length; i++) {
      text(yt[i] === 0.5 ? '50%' : (yt[i] === 1 ? '100%' : '0%'), gx0 - as * 0.7, Y(yt[i]), {
        size: as, align: 'right', alpha: a * 0.85, maxWidth: padL - 4
      });
    }
    var xs = [1, 10, 100, 500];
    for (i = 0; i < xs.length; i++) {
      text(String(xs[i]) + '回', X(xs[i]), gy1 + as * 1.25, {
        size: as, alpha: a * 0.85, maxWidth: 84
      });
    }
    /* 横軸サブ文字（狭幅では省略して目盛りラベルのみ。下部キャプションと分離する） */
    if (!prsNarrow()) {
      text('投げた回数（対数）', gx1, gy1 + as * 2.2, {
        size: as, align: 'right', alpha: a * 0.65, maxWidth: 280
      });
    }
    /* 50% 赤点線 */
    ctx.save();
    ctx.globalAlpha = a * 0.9;
    ctx.strokeStyle = PRS_RED;
    ctx.lineWidth = Math.max(1.2, 1.5 * fx());
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    ctx.moveTo(gx0, Y(0.5));
    ctx.lineTo(gx1, Y(0.5));
    ctx.stroke();
    ctx.restore();

    /* 折れ線：1→500回への伸びは「百回・五百回」の発話（S4 p≈0.431〜）に合わせる */
    var grow = prsCue(p, 0.05, 0.70);
    var nMax = Math.max(1, Math.round(Math.exp(grow * Math.log(500))));
    var pts = [], k;
    for (k = 1; k <= nMax; k++) pts.push([X(k), Y(prsProp(k))]);
    if (pts.length > 1) {
      ctx.save();
      ctx.globalAlpha = a;
      ctx.strokeStyle = PRS_BLUE;
      ctx.lineWidth = Math.max(1.6, 2 * fx());
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (k = 1; k < pts.length; k++) ctx.lineTo(pts[k][0], pts[k][1]);
      ctx.stroke();
      ctx.restore();
    }

    /* マーカーと吹き出し（10回＝上 / 100回＝下 / 500回＝上右寄り。3チップは互いに重ねない） */
    var chipW = Math.min(ar.w * (prsNarrow() ? 0.52 : 0.34), 380);
    var chipH = prsNote() * 1.9;
    var marks = [
      { n: 10, cue: [0.23, 0.34], label: '10回：けっこうバラつく！', ly: ar.y0 + as * 1.05 },
      { n: 100, cue: [0.48, 0.60], label: '100回：近づいてくる', ly: gy1 - as * 2.2 },
      { n: 500, cue: [0.66, 0.80], label: '500回：50%にピタッと張り付く！', ly: ar.y0 + as * 1.05 + chipH * 1.3 }
    ];
    for (i = 0; i < marks.length; i++) {
      var m = marks[i], ma = prsCue(p, m.cue[0], m.cue[1]);
      if (ma <= 0.01 || nMax < m.n) continue;
      var mx = X(m.n), my = Y(prsProp(m.n));
      var last = m.n === 500;
      var ly = clamp(m.ly, ar.y0 + chipH * 0.6, gy1 - chipH * 0.4);
      var lx = clamp(mx, ar.x0 + chipW / 2 + 3, ar.x1 - chipW / 2 - 3);
      /* チップ枠端 → データ点への引き出し線（薄い点線、500回だけ赤） */
      var ex = clamp(mx, lx - chipW / 2, lx + chipW / 2);
      var ey2 = clamp(my, ly - chipH / 2, ly + chipH / 2);
      ctx.save();
      ctx.globalAlpha = a * ma * 0.9;
      ctx.strokeStyle = last ? PRS_RED : 'rgba(34,34,34,.35)';
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 3]);
      ctx.beginPath();
      ctx.moveTo(ex, ey2);
      ctx.lineTo(mx, my);
      ctx.stroke();
      ctx.restore();
      prsDot(mx, my, last ? Math.max(4, 5 * fx()) : Math.max(3, 4 * fx()), last ? PRS_RED : PRS_BLUE, a * ma);
      prsChip(lx, ly, chipW, chipH, m.label, {
        alpha: a * ma, size: prsNote(),
        fill: last ? '#FBE7E2' : '#FBF9F2', stroke: last ? PRS_RED : 'rgba(34,34,34,.3)',
        color: last ? PRS_RED : C.ink
      });
    }
    /* キャプションは「たくさん集まれば…」（S5 p≈0.740）に合わせる */
    var capA = prsCue(p, 0.74, 0.88);
    if (capA > 0.01) {
      text('たくさん集まれば確かな数字が見える ―― これが確率の出発点', (ar.x0 + ar.x1) / 2, ar.y1 - as * 0.5, {
        size: as, alpha: a * capA, maxWidth: ar.w * 0.94
      });
    }
  }

  /* ================================================================== */
  /* Scene 2：枝分かれの「掛け算」がパスワードを守る                        */
  /* ================================================================== */
  /* Tシャツ一枚：colorIdx 0=朱 1=青 / patternIdx 0=無地 1=縞 2=ドット / big=大きい方 */
  function prsShirt(cx, cy, s, colorIdx, patternIdx, big, a) {
    if (a <= 0.01 || s <= 1) return;
    var k = big ? 1 : 0.72;
    var col = colorIdx === 0 ? PRS_RED : PRS_BLUE;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.beginPath();
    var P = [
      [-0.17, -0.42], [0.17, -0.42], [0.31, -0.31], [0.52, -0.07], [0.34, 0.06],
      [0.30, 0.42], [-0.30, 0.42], [-0.34, 0.06], [-0.52, -0.07], [-0.31, -0.31]
    ];
    var i;
    for (i = 0; i < P.length; i++) {
      var px = cx + P[i][0] * s * k, py = cy + P[i][1] * s * k;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = col;
    ctx.fill();
    ctx.strokeStyle = 'rgba(34,34,34,.45)';
    ctx.lineWidth = Math.max(0.8, 0.9 * fx());
    ctx.stroke();
    ctx.clip();
    ctx.strokeStyle = 'rgba(255,255,255,.65)';
    ctx.lineWidth = Math.max(1, 1.6 * fx());
    if (patternIdx === 1) {
      ctx.beginPath();
      for (i = -1; i <= 1; i++) {
        ctx.moveTo(cx - 0.32 * s * k, cy + i * 0.20 * s * k);
        ctx.lineTo(cx + 0.32 * s * k, cy + i * 0.20 * s * k);
      }
      ctx.stroke();
    } else if (patternIdx === 2) {
      ctx.fillStyle = 'rgba(255,255,255,.8)';
      var dots = [[-0.14, -0.16], [0.10, -0.02], [-0.06, 0.14], [0.16, 0.22], [-0.18, 0.26]];
      for (i = 0; i < dots.length; i++) {
        ctx.beginPath();
        ctx.arc(cx + dots[i][0] * s * k, cy + dots[i][1] * s * k, Math.max(1.2, 0.055 * s * k), 0, PRS_TAU);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function prs2Draw(a) {
    var step = S.prs2Step | 0;
    var p = S.prs2P || 0;
    if (step === 0) prsTreeDraw(a, p);
    else prsPassDraw(a, p);
  }

  /* --- Step 2-1：樹形図 色2 × 柄3 × サイズ2 ＝ 12通り（1→2→6→12 の学校式水平樹形図） --- */
  function prsTreeDraw(a, p) {
    var hb = prsHeading('枝分かれは「掛け算」でふくらむ', a * 0.95, H * 0.045);
    var ar = prsAreaWH(prsArea(hb));
    var n = prsNarrow();
    var as = prsAs(), title = prsTitle();

    /* 色→柄→サイズ→結論式は Tシャツの例（S2 p≈0.226〜）と「12通り」（S3 p≈0.514〜）に合わせる */
    var cue1 = prsCue(p, 0.24, 0.38);
    var cue2 = prsCue(p, 0.38, 0.52);
    var cue3 = prsCue(p, 0.50, 0.66);
    var cue4 = prsCue(p, 0.63, 0.79);

    /* 縦配分：見出し＋列ヘッダの下から結論式の上までを12行に割く（行間約41px前後） */
    var formulaY = ar.y1 - title * 0.8;
    var topY = ar.y0 + as * 1.85;
    var botY = formulaY - title * 1.15;
    var rowH = (botY - topY) / 12;
    var shirtS = Math.min(rowH * 1.04, 46);
    function rowY(k) { return topY + rowH * (k + 0.5); }

    /* 横配分：始点 → 色 → 柄（ピル状ノード） → サイズ枝分かれ → 完成シャツ */
    /* 横配分（4列を均等に）：始点7% → 色22% → 柄44% → サイズ69% → 完成86%。
       狭幅ではサイズ／完成ヘッダが重ならないよう完成側を少し右へ寄せる */
    var rootX = ar.x0 + ar.w * 0.07;
    var col1X = ar.x0 + ar.w * 0.22;
    var col2X = ar.x0 + ar.w * 0.44;
    var sizeLabX = ar.x0 + ar.w * (n ? 0.64 : 0.69);
    var shirtCX = ar.x0 + ar.w * (n ? 0.88 : 0.86);
    var pillW = Math.min(104, Math.max(82, ar.w * 0.085));
    var pillH = Math.min(32, rowH * 0.74);
    var midY = (topY + botY) / 2;
    /* 色ノードY＝その色の6枚の縦中央、柄ノードY＝対応する大・小2枚の中点 */
    var col1Ys = [topY + rowH * 3, topY + rowH * 9];
    var patYs = [], i, j, k;
    for (i = 0; i < 6; i++) patYs.push(topY + rowH * (2 * i + 1));
    var patNames = ['無地', 'しま', 'ドット'];

    /* 列ヘッダ（各列の真上に置き、列とヘッダの対応をはっきりさせる） */
    var headY = ar.y0 + as * 0.7;
    text('色（2通り）', col1X, headY, { size: as, alpha: a * cue1, maxWidth: ar.w * 0.16 });
    text('柄（3通り）', col2X, headY, { size: as, alpha: a * cue2, maxWidth: ar.w * 0.16 });
    text('サイズ（2通り）', sizeLabX, headY, { size: as, alpha: a * cue3, maxWidth: ar.w * 0.16 });
    text('完成（12通り）', shirtCX, headY, { size: as, alpha: a * cue3, maxWidth: ar.w * 0.15 });

    /* 枝：root → 色（2本） */
    if (cue1 > 0.01) {
      for (i = 0; i < 2; i++) {
        inkPts([[rootX + shirtS * 0.3, midY], [col1X - 12, col1Ys[i]]], {
          color: C.ink, width: prsLW(), jitter: 0.15, seed: 210 + i, alpha: a * cue1 * 0.8
        });
      }
      prsShirt(rootX, midY, Math.min(shirtS * 1.05, 44), 0, 0, true, a * 0.4);
    }
    /* 色ノード（色丸＋「赤」「青」ラベル） */
    var rC = Math.max(11, Math.min(15, rowH * 0.36));
    for (i = 0; i < 2; i++) {
      if (cue1 <= 0.01) break;
      prsDot(col1X, col1Ys[i], rC, i === 0 ? PRS_RED : PRS_BLUE, a * cue1);
      ctx.save();
      ctx.globalAlpha = a * cue1;
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 ' + Math.round(as) + 'px ' + FONT;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(i === 0 ? '赤' : '青', col1X, col1Ys[i] + 0.5);
      ctx.restore();
    }
    /* 枝：色 → 柄（各色から3本） */
    if (cue2 > 0.01) {
      for (i = 0; i < 2; i++) {
        for (j = 0; j < 3; j++) {
          var idx = i * 3 + j;
          inkPts([[col1X + rC, col1Ys[i]], [col2X - pillW / 2, patYs[idx]]], {
            color: C.ink, width: prsLW() * 0.85, jitter: 0.15, seed: 220 + idx, alpha: a * cue2 * 0.7
          });
        }
      }
    }
    /* 柄ノード（柄見本丸＋名前のピル） */
    for (i = 0; i < 6; i++) {
      if (cue2 <= 0.01) break;
      var pi = i % 3;
      var py = patYs[i];
      var pAl = a * clamp(cue2 * 1.7 - i * 0.07, 0, 1);
      prsRoundBox(col2X - pillW / 2, py - pillH / 2, pillW, pillH, '#FBF9F2', 'rgba(34,34,34,.55)', pAl, 1.2 * fx());
      var icx = col2X - pillW * 0.30, ir = pillH * 0.30;
      ctx.save();
      ctx.globalAlpha = pAl;
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(icx, py, ir, 0, PRS_TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(34,34,34,.55)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.strokeStyle = C.ink;
      if (pi === 1) {
        ctx.beginPath();
        ctx.moveTo(icx - ir * 0.7, py - ir * 0.3);
        ctx.lineTo(icx + ir * 0.7, py - ir * 0.3);
        ctx.moveTo(icx - ir * 0.7, py + ir * 0.3);
        ctx.lineTo(icx + ir * 0.7, py + ir * 0.3);
        ctx.stroke();
      } else if (pi === 2) {
        ctx.fillStyle = C.ink;
        ctx.beginPath(); ctx.arc(icx, py, Math.max(1.2, ir * 0.3), 0, PRS_TAU); ctx.fill();
      }
      ctx.restore();
      text(patNames[pi], col2X + pillW * 0.17, py, {
        size: as, weight: 700, alpha: pAl, maxWidth: pillW * 0.66
      });
    }
    /* 枝：柄 → サイズ（各柄から大・小へV字に2本） ＆ 完成シャツ12枚 */
    if (cue3 > 0.01) {
      for (i = 0; i < 6; i++) {
        var colIdx = i < 3 ? 0 : 1;
        var patIdx = i % 3;
        for (j = 0; j < 2; j++) {
          k = i * 2 + j;
          var rowA = a * clamp(cue3 * 1.8 - k * 0.05, 0, 1);
          var ry = rowY(k);
          inkPts([[col2X + pillW / 2, patYs[i]], [sizeLabX - 15, ry]], {
            color: C.ink, width: prsLW() * 0.85, jitter: 0.15, seed: 240 + k, alpha: rowA * 0.85
          });
          text(j === 0 ? '大' : '小', sizeLabX, ry, {
            size: as, weight: 700, alpha: rowA, maxWidth: 26
          });
          /* ガイド線：サイズラベルの右から完成シャツの左端へ（対応をはっきりさせる） */
          var shirtHalf = shirtS * 0.52 * (j === 0 ? 1 : 0.72);
          inkPts([[sizeLabX + 14, ry], [shirtCX - shirtHalf - 3, ry]], {
            color: C.ink, width: prsLW() * 0.55, jitter: 0.1, seed: 300 + k, alpha: rowA * 0.45
          });
          prsShirt(shirtCX, ry, shirtS, colIdx, patIdx, j === 0, rowA);
        }
      }
    }
    /* 結論の式 */
    if (cue4 > 0.01) {
      text('2 × 3 × 2 ＝ 12 通り', (ar.x0 + ar.x1) / 2, formulaY, {
        size: title, weight: 700, color: PRS_RED,
        alpha: a * cue4, maxWidth: ar.w * 0.94
      });
    }
  }
  /* --- Step 2-2：パスワードの爆発（左：危険 / 右：不可能） --- */
  function prsPassDraw(a, p) {
    var hb = prsHeading('掛け算の爆発がパスワードを守る', a * 0.95, H * 0.045);
    var ar = prsAreaWH(prsArea(hb));
    var n = prsNarrow();
    var val = prsVal(), note = prsNote(), title = prsTitle();
    var gap = ar.w * 0.035;
    var cw = (ar.w - gap) / 2;
    var ch = ar.h * (n ? 0.88 : 0.84);
    var xL = ar.x0, xR = ar.x0 + cw + gap;
    var y = ar.y0 + (ar.h - ch) / 2;
    /* 左カードは「数字4桁」（S2 p≈0.166）、右カードは「70種12桁」（S4 p≈0.450）の発話に合わせる */
    var inL = prsCue(p, 0.16, 0.28), inR = prsCue(p, 0.44, 0.58);
    var cntL = prsCue(p, 0.18, 0.38);
    var cntR = prsCue(p, 0.52, 0.76);
    /* warnA は「1秒未満で突破」（S3 p≈0.324〜）に合わせて維持する */
    var warnA = prsCue(p, 0.34, 0.48);
    /* シールドは「何万年かかる」（S5 p≈0.727）に合わせる */
    var shieldA = prsCue(p, 0.72, 0.86);

    /* 左カード：数字4桁（見出し＝値サイズ、式と結論＝見出しサイズ、カウンタ＝注記サイズ） */
    if (inL > 0.01) {
      prsRoundBox(xL, y, cw, ch, '#FBF9F2', PRS_RED, a * inL, 1.6 * fx());
      var cxL = xL + cw / 2;
      text('数字 4 桁だけ', cxL, y + ch * 0.15, { size: val, weight: 700, alpha: a * inL, maxWidth: cw * 0.9 });
      text('10⁴ ＝ 10,000 通り', cxL, y + ch * 0.33, {
        size: title, weight: 700, color: PRS_RED, alpha: a * inL, maxWidth: cw * 0.92
      });
      var num = Math.floor(10000 * (1 - Math.pow(1 - cntL, 3)));
      text('試行回数 ' + prsComma(num) + ' 回', cxL, y + ch * 0.56, {
        size: note, alpha: a * inL, maxWidth: cw * 0.92
      });
      prsHBar(xL + cw * 0.12, y + ch * 0.67, cw * 0.76, Math.max(10, ch * 0.11), cntL, PRS_RED, a * inL);
      if (warnA > 0.01) {
        text('1秒未満で突破・危険！', cxL, y + ch * 0.88, {
          size: title, weight: 700, color: PRS_RED, alpha: a * warnA, maxWidth: cw * 0.94
        });
      }
    }
    /* 右カード：英数字＋記号12桁（シールド分の幅を空けて見出しを左寄せ） */
    if (inR > 0.01) {
      prsRoundBox(xR, y, cw, ch, '#EFF6F1', PRS_GREEN, a * inR, 1.6 * fx());
      var cxR = xR + cw / 2;
      text('英数字＋記号 12 桁', xR + cw * 0.47, y + ch * 0.15, { size: val, weight: 700, alpha: a * inR, maxWidth: cw * 0.82 });
      text('約 70¹² 通り', cxR, y + ch * 0.30, {
        size: title, weight: 700, color: PRS_GREEN, alpha: a * inR, maxWidth: cw * 0.92
      });
      text('（1兆の100億倍！）', cxR, y + ch * 0.44, {
        size: val, weight: 700, color: PRS_GREEN, alpha: a * inR, maxWidth: cw * 0.92
      });
      /* カウンターは高速で増え続けるのに全体は1ミリも進まない（バーほぼ0） */
      var numR = Math.floor(cntR * 12345678);
      text('試行回数 ' + prsComma(numR) + ' 回…', cxR, y + ch * 0.56, {
        size: note, alpha: a * inR, maxWidth: cw * 0.92
      });
      prsHBar(xR + cw * 0.12, y + ch * 0.67, cw * 0.76, Math.max(10, ch * 0.11), 0.004 * cntR + 0.002, PRS_GREEN, a * inR);
      if (shieldA > 0.01) {
        /* シールド（右カードの右上。見出し文字と接触しないよう右端に小さく） */
        var sx = xR + cw * 0.93, sy = y + ch * 0.15, ss = n ? Math.max(4.5, ch * 0.045) : Math.max(6, ch * 0.055);
        ctx.save();
        ctx.globalAlpha = a * shieldA;
        ctx.fillStyle = PRS_GREEN;
        ctx.beginPath();
        ctx.moveTo(sx - ss, sy - ss);
        ctx.lineTo(sx + ss, sy - ss);
        ctx.lineTo(sx + ss, sy + ss * 0.3);
        ctx.lineTo(sx, sy + ss * 1.15);
        ctx.lineTo(sx - ss, sy + ss * 0.3);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        text('★ 総当たり不可能！', cxR, y + ch * 0.88, {
          size: title, weight: 700, color: PRS_GREEN, alpha: a * shieldA, maxWidth: cw * 0.94
        });
      }
    }
  }
  /* ================================================================== */
  /* Scene 3：くじ・保険の「損得」を見抜く――期待値とブレ                    */
  /* ================================================================== */
  function prs3Draw(a) {
    var step = S.prs3Step | 0;
    var p = S.prs3P || 0;
    if (step === 0) prsEvDraw(a, p);
    else if (step === 1) prsEvPlayDraw(a, p);
    else prsRiskDraw(a, p);
  }

  /* --- Step 3-1：100枚シートと期待値バー --- */
  function prsEvDraw(a, p) {
    var hb = prsHeading('200円のくじは、得か損か？', a * 0.95, H * 0.045);
    var ar = prsAreaWH(prsArea(hb));
    var n = prsNarrow();
    var as = prsAs(), val = prsVal();
    var sheetIn = prsCue(p, 0.05, 0.25);
    /* 金の10枚は「10%で1,000円」（S2 p≈0.095〜）に合わせる */
    var winA = prsCue(p, 0.18, 0.34);
    /* 平均100円バーは「一回あたり平均百円」（S6 p≈0.628）に合わせる */
    var barA = prsCue(p, 0.62, 0.76);
    /* 「続けるほど損」は結論（S8 p≈0.836）に合わせる */
    var lossA = prsCue(p, 0.83, 0.95);

    var sheetW = ar.w * (n ? 0.42 : 0.36);
    var cell = Math.min(sheetW / 10, (ar.h * 0.68) / 10);
    var gx0 = ar.x0 + (sheetW - cell * 10) / 2;
    var gy0 = ar.y0 + ar.h * 0.06;
    var i, c, r;
    if (sheetIn > 0.01) {
      for (i = 0; i < 100; i++) {
        c = i % 10; r = Math.floor(i / 10);
        var win = (c === 3);
        var fill = win && winA > 0.01 ? PRS_GOLD : 'rgba(169,198,222,.55)';
        var al = a * (win ? Math.max(sheetIn * 0.4, winA) : sheetIn);
        prsBar(gx0 + c * cell + 0.6, gy0 + r * cell + 0.6, cell - 1.2, cell - 1.2, fill, al);
      }
      ctx.save();
      ctx.globalAlpha = a * sheetIn;
      ctx.strokeStyle = 'rgba(34,34,34,.4)';
      ctx.lineWidth = 1;
      ctx.strokeRect(gx0, gy0, cell * 10, cell * 10);
      ctx.restore();
      if (winA > 0.01) {
        text('金の10枚が「1000円当たり」', gx0 + cell * 5, gy0 + cell * 10 + as * 1.4, {
          size: prsNote(), color: PRS_GOLD, weight: 700, alpha: a * winA, maxWidth: sheetW * 1.15
        });
      }
    }

    /* 右：棒グラフ比較（縦を比率で分離し、ラベルがバーに突き刺さらないようにする） */
    var bx0 = ar.x0 + sheetW + ar.w * 0.05;
    var bx1 = ar.x1 - 4;
    var bw = bx1 - bx0;
    var rowH = Math.max(14, Math.min(30, ar.h * 0.12));
    if (barA > 0.01) {
      /* 参加費 200円（上段） */
      text('参加費', bx0, ar.y0 + ar.h * 0.14, { size: as, align: 'left', alpha: a * barA, maxWidth: bw * 0.5 });
      text('200円', bx1, ar.y0 + ar.h * 0.14, { size: val, align: 'right', weight: 700, color: PRS_RED, alpha: a * barA, maxWidth: bw * 0.5 });
      prsHBar(bx0, ar.y0 + ar.h * 0.20, bw, rowH, 1, PRS_RED, a * barA);
      /* 期待値 100円（中段） */
      text('もらえる平均（期待値）', bx0, ar.y0 + ar.h * 0.42, { size: as, align: 'left', alpha: a * barA, maxWidth: bw * 0.72 });
      text('100円', bx1, ar.y0 + ar.h * 0.42, { size: val, align: 'right', weight: 700, color: PRS_BLUE, alpha: a * barA, maxWidth: bw * 0.4 });
      prsHBar(bx0, ar.y0 + ar.h * 0.48, bw, rowH, 0.5, PRS_BLUE, a * barA);
      text('1000円 × 10% ＝ 100円', (bx0 + bx1) / 2, ar.y0 + ar.h * 0.66, {
        size: val, alpha: a * barA * 0.9, maxWidth: bw
      });
    }
    if (lossA > 0.01) {
      text('−100円の損！', (bx0 + bx1) / 2, ar.y0 + ar.h * 0.84, {
        size: prsTitle(), weight: 700, color: PRS_RED,
        alpha: a * lossA, maxWidth: bw
      });
    }
  }

  /* --- Step 3-2（体験 prs_ev）：当たり確率スライダー --- */
  function prsEvPlayDraw(a, p) {
    var hb = prsHeading('トントンになる確率を探そう！', a * 0.95, H * 0.045);
    var ar = prsAreaWH(prsArea(hb));
    var as = prsAs(), val = prsVal();
    var pct = clamp(S.prsP | 0, 5, 40);
    var E = 1000 * pct / 100;
    var inA = prsCue(p, 0, 0.15);
    if (inA <= 0.01) return;
    var cx = (ar.x0 + ar.x1) / 2;

    text('当たり確率 ' + pct + '% ／ 期待値 ' + Math.round(E) + '円', cx, ar.y0 + ar.h * 0.16, {
      size: prsTitle(), weight: 700, alpha: a * inA, maxWidth: ar.w * 0.94
    });
    /* バースケール 0〜400円 */
    var bx0 = ar.x0 + ar.w * 0.06, bx1 = ar.x1 - ar.w * 0.06;
    var by = ar.y0 + ar.h * 0.38, bh = Math.max(16, ar.h * 0.16);
    var frac = clamp(E / 400, 0, 1);
    var fill = pct === 20 ? PRS_GOLD : (pct > 20 ? PRS_GREEN : PRS_BLUE);
    prsHBar(bx0, by, bx1 - bx0, bh, frac, fill, a * inA);
    /* 参加費200円ライン */
    var lx = bx0 + (bx1 - bx0) * 0.5;
    ctx.save();
    ctx.globalAlpha = a * inA;
    ctx.strokeStyle = PRS_RED;
    ctx.lineWidth = Math.max(1.6, 2 * fx());
    ctx.beginPath();
    ctx.moveTo(lx, by - bh * 0.55);
    ctx.lineTo(lx, by + bh + as * 0.7);
    ctx.stroke();
    ctx.restore();
    text('参加費 200円', lx, by + bh + as * 1.6, {
      size: prsNote(), color: PRS_RED, weight: 700, alpha: a * inA, maxWidth: 200
    });
    text('0円', bx0, by + bh + as * 1.6, { size: as, align: 'left', alpha: a * inA * 0.8, maxWidth: 90 });
    text('400円', bx1, by + bh + as * 1.6, { size: as, align: 'right', alpha: a * inA * 0.8, maxWidth: 100 });

    /* 判定表示 */
    var msg, col, msize;
    if (pct === 20) { msg = '★ ちょうどトントン（期待値 200円）！'; col = PRS_RED; msize = prsTitle(); }
    else if (pct > 20) { msg = 'お得ゾーン！期待値 ' + Math.round(E) + '円'; col = PRS_GREEN; msize = prsTitle(); }
    else { msg = '損ゾーン…期待値 ' + Math.round(E) + '円（参加費に届かない）'; col = PRS_BLUE; msize = prsTitle(); }
    text(msg, cx, ar.y0 + ar.h * 0.87, {
      size: msize, weight: 700, color: col, alpha: a * inA, maxWidth: ar.w * 0.96
    });
  }

  /* --- Step 3-3：ブレの大きさ（コツコツ型 vs 一発勝負型）＋保険帯 --- */
  function prsRiskDraw(a, p) {
    var hb = prsHeading('平均が同じでも「ブレ」は大違い！', a * 0.95, H * 0.045);
    var ar = prsAreaWH(prsArea(hb));
    var n = prsNarrow();
    var as = prsAs(), val = prsVal();
    /* 左・右パネルは「20%で千円」「2%で一万円」（S2 p≈0.170〜）に合わせる */
    var cueL = prsCue(p, 0.16, 0.30);
    var cueR = prsCue(p, 0.26, 0.42);
    /* 保険帯は保険の結論（S6 p≈0.726）に合わせる */
    var cueBand = prsCue(p, 0.72, 0.86);

    var gap = ar.w * 0.03;
    var pw = (ar.w - gap) / 2;
    var ph = ar.h * (n ? 0.62 : 0.66);
    var py = ar.y0 + ar.h * 0.04;
    var xL = ar.x0, xR = ar.x0 + pw + gap;

    function panel(x, title, sub, winCount, total, accent) {
      var al = a * (x === xL ? cueL : cueR);
      if (al <= 0.01) return;
      prsRoundBox(x, py, pw, ph, '#FBF9F2', accent, al, 1.4 * fx());
      var cx = x + pw / 2;
      text(title, cx, py + ph * 0.16, { size: val, weight: 700, color: accent, alpha: al, maxWidth: pw * 0.92 });
      text(sub, cx, py + ph * 0.32, { size: prsNote(), alpha: al * 0.9, maxWidth: pw * 0.92 });
      /* 当たり/はずれピクトグラム */
      var cols = total <= 10 ? 5 : 10;
      var rows = Math.ceil(total / cols);
      var cellW = pw * 0.82 / cols;
      var areaH = ph * 0.40;
      var cellH = Math.min(cellW, areaH / rows);
      var gx0 = cx - cellW * cols / 2;
      /* 縦方向に中央揃え：1行（5マス）と複数行の両方が美しく収まるようにする */
      var gy0 = py + ph * 0.42 + (areaH - cellH * rows) / 2;
      /* マス間の余白：5マスのときは区切りをはっきり見せる */
      var m = total <= 5 ? 3 : 1;
      for (var idx = 0; idx < total; idx++) {
        var cc = idx % cols, rr = Math.floor(idx / cols);
        var isWin = idx < winCount;
        var bx = gx0 + cc * cellW + m, byy = gy0 + rr * cellH + m;
        if (isWin) prsBar(bx, byy, cellW - m * 2, cellH - m * 2, PRS_GOLD, al);
        else prsBar(bx, byy, cellW - m * 2, cellH - m * 2, 'rgba(169,198,222,.6)', al);
      }
      text('期待値はどちらも 200円', cx, py + ph * 0.90, {
        size: prsNote(), weight: 700, alpha: al, maxWidth: pw * 0.92
      });
    }
    panel(xL, 'コツコツ型', '20% で 1,000円（5回に1回）', 1, 5, PRS_BLUE);
    panel(xR, '一発勝負型', '2% で 10,000円（50回に1回）', 1, 50, PRS_RED);

    if (cueBand > 0.01) {
      var by1 = py + ph + ar.h * 0.05;
      var bh2 = ar.y1 - by1;
      prsRoundBox(ar.x0, by1, ar.w, bh2, '#EFF6F1', PRS_GREEN, a * cueBand, 1.4 * fx());
      text('めったに起きない巨大な損をみんなで少しずつ分け合う', (ar.x0 + ar.x1) / 2, by1 + bh2 * 0.30, {
        size: val, weight: 700, alpha: a * cueBand, maxWidth: ar.w * 0.95
      });
      text('＝ 保険の安心', (ar.x0 + ar.x1) / 2, by1 + bh2 * 0.68, {
        size: prsTitle(), weight: 700, color: PRS_GREEN, alpha: a * cueBand, maxWidth: ar.w * 0.95
      });
    }
  }

  /* ================================================================== */
  /* Scene 4：精度95%なのに6人に1人！？――「1000人の図」の衝撃            */
  /* ================================================================== */
  /* 1000人格子ジオメトリ（40列×25行を領域に収める） */
  function prsGridGeo(x, y, w, h) {
    var cell = Math.min(w / 40, h / 25);
    var gw = cell * 40, gh = cell * 25;
    return {
      x0: x + (w - gw) / 2, y0: y + (h - gh) / 2,
      x1: x + (w - gw) / 2 + gw, y1: y + (h - gh) / 2 + gh,
      gw: gw, gh: gh, cell: cell
    };
  }

  /* 1000人ドット格子。
     mode 'setup'：左上隅から nSick 個が赤（病気）・残り青。
     mode 'test' ：左上から nSick 個が病気エリア（うち round(0.95*nSick) 個が赤＝本当の陽性、
                   残りの病気はグレー＝見逃し陰性）、続く round(0.05*(1000-nSick)) 個が
                   オレンジ＝間違い陽性、残り薄青＝陰性。 */
  function prsDrawGrid(g, D, mode, a) {
    var total = 1000;
    var nSick = clamp(Math.round(D), 0, total);
    var tp = Math.round(0.95 * nSick);
    var fp = Math.round(0.05 * (total - nSick));
    var i, c, r;
    /* 背景：健康（薄青）。plain/sick は発話前の舞台として中立色にする */
    prsBar(g.x0, g.y0, g.gw, g.gh, (mode === 'plain' || mode === 'sick') ? '#F5F3EC' : PRS_LBLUE, a * 0.9);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = 'rgba(34,34,34,.45)';
    ctx.lineWidth = 1;
    ctx.strokeRect(g.x0, g.y0, g.gw, g.gh);
    ctx.restore();

    function cellRect(idx, fill, al) {
      c = idx % 40; r = Math.floor(idx / 40);
      prsBar(g.x0 + c * g.cell, g.y0 + r * g.cell, g.cell, g.cell, fill, al);
    }
    if (mode === 'setup') {
      for (i = 0; i < nSick; i++) cellRect(i, PRS_RED, a);
    } else if (mode === 'sick') {
      /* 病気10人だけを赤くする段階（健康990人の青はまだ出さない） */
      for (i = 0; i < nSick; i++) cellRect(i, PRS_RED, a);
    } else if (mode === 'tp') {
      /* 本当の陽性だけを示す段階（間違い陽性の橙はまだ出さない） */
      for (i = 0; i < nSick; i++) cellRect(i, i < tp ? PRS_RED : PRS_GRAY, a);
    } else if (mode !== 'plain') {
      for (i = 0; i < nSick; i++) cellRect(i, i < tp ? PRS_RED : PRS_GRAY, a);
      for (i = nSick; i < nSick + fp && i < total; i++) cellRect(i, PRS_ORANGE, a);
    }
    /* 薄いマス目（5マスごと） */
    ctx.save();
    ctx.globalAlpha = a * 0.12;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    for (c = 0; c <= 40; c += 5) {
      ctx.moveTo(g.x0 + c * g.cell, g.y0);
      ctx.lineTo(g.x0 + c * g.cell, g.y1);
    }
    for (r = 0; r <= 25; r += 5) {
      ctx.moveTo(g.x0, g.y0 + r * g.cell);
      ctx.lineTo(g.x1, g.y0 + r * g.cell);
    }
    ctx.stroke();
    ctx.restore();
  }

  /* 内訳バー（本当の陽性 TP vs 間違い陽性 FP）。ppv ラベル付き */
  function prsBreakdownBar(x, y, w, h, D, a) {
    var m = prs4Mix(D);
    var tot = Math.max(0.001, m.TP + m.FP);
    var fw = w * clamp(m.TP / tot, 0.02, 0.98);
    prsBar(x, y, fw, h, PRS_RED, a);
    prsBar(x + fw, y, w - fw, h, PRS_ORANGE, a);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = 'rgba(34,34,34,.4)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x, y, w, h);
    ctx.restore();
    return m;
  }

  function prs4Draw(a) {
    var step = S.prs4Step | 0;
    var p = S.prs4P || 0;
    if (step === 0) prsSetupDraw(a, p);
    else if (step === 1) prsGridStepDraw(a, p);
    else if (step === 2) prsRarePlayDraw(a, p);
    else prsUpdateDraw(a, p);
  }

  /* --- Step 4-1：1000人の町（病気10人・健康990人） --- */
  function prsSetupDraw(a, p) {
    var hb = prsHeading('1000人の町を想像しよう', a * 0.95, H * 0.045);
    var ar = prsAreaWH(prsArea(hb));
    var n = prsNarrow();
    var as = prsAs(), val = prsVal();
    var gridW = ar.w * (n ? 0.46 : 0.44);
    /* 段階化：S1〜S3はクイズ条件の再掲のみ → S4「千人の町」で格子 →
       S5「病気10人」で赤10人 → S6「健康990人」で青990人、の順に出す */
    var gridIn = prsCue(p, 0.50, 0.64);
    var townA = prsCue(p, 0.50, 0.64);
    var sickA = prsCue(p, 0.65, 0.79);
    var healthA = prsCue(p, 0.82, 0.94);
    var introA = prsCue(p, 0.02, 0.12) * (1 - gridIn);

    /* 導入中（S1〜S3）はクイズ条件のサマリだけを中央に置く */
    if (introA > 0.01) {
      var icx = (ar.x0 + ar.x1) / 2, icy = (ar.y0 + ar.y1) / 2;
      text('精度95%の検査で「陽性」なのに…', icx, icy - as * 1.7, {
        size: prsTitle(), weight: 700, alpha: a * introA, maxWidth: ar.w * 0.92
      });
      text('本当に病気な確率は なぜ 16% だけ？', icx, icy, {
        size: prsTitle(), weight: 700, color: PRS_RED, alpha: a * introA, maxWidth: ar.w * 0.92
      });
      text('このワナの正体を見破れるかな？', icx, icy + as * 1.7, {
        size: as, alpha: a * introA * 0.85, maxWidth: ar.w * 0.9
      });
    }

    var g = prsGridGeo(ar.x0, ar.y0, gridW, ar.h);
    /* 格子（中立）→ 赤10人 → 青990人（最終形は従来の setup と同じ） */
    if (gridIn > 0.01) prsDrawGrid(g, 0, 'plain', a * gridIn);
    if (sickA > 0.01) prsDrawGrid(g, 10, 'sick', a * sickA);
    if (healthA > 0.01) prsDrawGrid(g, 10, 'setup', a * healthA);
    if (sickA > 0.01) {
      /* 左上の赤10個に丸をつけて強調 */
      var hw = g.cell * 10, hh = g.cell * (10 / 40 > 0 ? 1 : 1);
      hh = g.cell * 1;
      ctx.save();
      ctx.globalAlpha = a * sickA;
      ctx.strokeStyle = PRS_RED;
      ctx.lineWidth = Math.max(1.4, 1.8 * fx());
      roundRectPath(g.x0 - 3, g.y0 - 3, Math.min(g.gw, g.cell * 10) + 6, Math.min(g.gh, g.cell) + 6, 4);
      ctx.stroke();
      ctx.restore();
      text('病気はたった10人', g.x0, g.y0 - as * 1.25, {
        size: val, align: 'left', weight: 700, color: PRS_RED, alpha: a * sickA, maxWidth: gridW * 1.1
      });
    }

    var cx0 = ar.x0 + gridW + ar.w * 0.04;
    var cx1 = ar.x1;
    var cw2 = cx1 - cx0;
    var cy0 = ar.y0 + ar.h * 0.10;
    var ch2 = ar.h * 0.80;
    if (townA > 0.01) {
      prsRoundBox(cx0, cy0, cw2, ch2, '#FBF9F2', 'rgba(34,34,34,.35)', a * townA, 1.3 * fx());
      var ccx = cx0 + cw2 / 2;
      text('1000人の町', ccx, cy0 + ch2 * 0.16, {
        size: prsTitle(), weight: 700, alpha: a * townA, maxWidth: cw2 * 0.92
      });
      /* 左半分：病気10人（S5「千人の中に病気の人は十人だけ」） */
      if (sickA > 0.01) {
        prsHBar(cx0 + cw2 * 0.10, cy0 + ch2 * 0.30, cw2 * 0.80, Math.max(10, ch2 * 0.09), 0.01, PRS_RED, a * sickA);
        text('病気 10人（1%）', ccx, cy0 + ch2 * 0.47, { size: prsNote(), weight: 700, color: PRS_RED, alpha: a * sickA, maxWidth: cw2 * 0.92 });
      }
      /* 右半分：健康990人（S6「残りの九百九十人は健康な人」） */
      if (healthA > 0.01) {
        prsHBar(cx0 + cw2 * 0.10, cy0 + ch2 * 0.58, cw2 * 0.80, Math.max(10, ch2 * 0.09), 0.99, PRS_BLUE, a * healthA);
        text('健康 990人（99%）', ccx, cy0 + ch2 * 0.75, { size: prsNote(), weight: 700, color: PRS_BLUE, alpha: a * healthA, maxWidth: cw2 * 0.92 });
        text('健康な人が圧倒的に多い！', ccx, cy0 + ch2 * 0.90, {
          size: val, weight: 700, alpha: a * healthA, maxWidth: cw2 * 0.94
        });
      }
    }
  }

  /* --- Step 4-2：陽性60人の内訳（約16%） --- */
  function prsGridStepDraw(a, p) {
    var hb = prsHeading('陽性約60人のうち、本当に病気は約16%！', a * 0.95, H * 0.045);
    var ar = prsAreaWH(prsArea(hb));
    var n = prsNarrow();
    var as = prsAs(), val = prsVal();
    /* 全員検査（S1）→ 病気10人の陽性（S2〜S3）→ 間違い陽性 約50人（S5）→ 結論（S7）の順に合わせる */
    var cueGrid = prsCue(p, 0.02, 0.16);
    var cueTest = prsCue(p, 0.22, 0.38);
    var cueBar = prsCue(p, 0.58, 0.76);
    var cueMsg = prsCue(p, 0.84, 0.96);

    var gridW = ar.w * (n ? 0.44 : 0.42);
    var g = prsGridGeo(ar.x0, ar.y0, gridW, ar.h * 0.80);
    if (cueGrid > 0.01) {
      /* 検査前（setup）→ 本当の陽性（tp）→ 間違い陽性も含む最終形（test）の順に切替 */
      prsDrawGrid(g, 10, cueBar > 0.5 ? 'test' : (cueTest > 0.5 ? 'tp' : 'setup'), a * cueGrid);
    }
    text('1000人全員が検査を受けた', ar.x0 + gridW / 2, ar.y1 - as * 0.9, {
      size: prsNote(), alpha: a * cueGrid * 0.85, maxWidth: gridW * 1.1
    });

    /* 中央の矢印 */
    var ax0 = ar.x0 + gridW + ar.w * 0.015;
    var ax1 = ar.x0 + gridW + ar.w * (n ? 0.075 : 0.065);
    var midY = ar.y0 + ar.h * 0.46;
    if (cueTest > 0.01) {
      prsArrow(ax0, midY, ax1, midY, PRS_RED, a * cueTest * 0.9, 410);
      ctx.save();
      ctx.globalAlpha = a * cueTest;
      ctx.fillStyle = PRS_RED;
      ctx.font = '700 ' + Math.round(as * 1.15) + 'px ' + FONT;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('陽性', (ax0 + ax1) / 2, midY - as * 1.4);
      ctx.restore();
    }

    /* 右：内訳バーと式 */
    var rx0 = ax1 + ar.w * 0.02;
    var rw = ar.x1 - rx0;
    var rcx = rx0 + rw / 2;
    if (cueBar > 0.01) {
      var barY = ar.y0 + ar.h * 0.24;
      var barH = Math.max(14, ar.h * 0.13);
      var m = prsBreakdownBar(rx0, barY, rw, barH, 10, a * cueBar);
      text(n ? '本当 約10人' : '本当の陽性 約10人', rx0, barY - as * 1.3, {
        size: prsNote(), align: 'left', color: PRS_RED, weight: 700, alpha: a * cueBar, maxWidth: rw * (n ? 0.47 : 0.55)
      });
      text(n ? '間違い 約50人' : '間違い陽性 約50人', rx0 + rw, barY - as * 1.3, {
        size: prsNote(), align: 'right', color: PRS_ORANGE, weight: 700, alpha: a * cueBar, maxWidth: rw * (n ? 0.47 : 0.55)
      });
      text('正しくは 9.5人 と 49.5人', rcx, barY + barH + as * 1.45, {
        size: prsNote(), alpha: a * cueBar * 0.85, maxWidth: rw
      });
      text('10 ÷ 60 ≒ 約16%', rcx, ar.y0 + ar.h * (n ? 0.60 : 0.55), {
        size: prsTitle(), weight: 700, alpha: a * cueBar, maxWidth: rw
      });
      text('（6人に1人！）', rcx, ar.y0 + ar.h * (n ? 0.72 : 0.65), {
        size: val, weight: 700, color: PRS_RED, alpha: a * cueBar, maxWidth: rw
      });
      void m;
    }
    if (cueMsg > 0.01) {
      text('8割以上は健康な人のうっかり陽性！', rcx, ar.y0 + ar.h * 0.88, {
        size: val, weight: 700, color: PRS_RED, alpha: a * cueMsg, maxWidth: rw * 1.02
      });
    }
  }

  /* --- Step 4-3（体験 prs_rare）：病気人数スライダー --- */
  function prsRarePlayDraw(a, p) {
    var hb = prsHeading('病気の人数を動かすと、的中率が変わる！', a * 0.95, H * 0.045);
    var ar = prsAreaWH(prsArea(hb));
    var n = prsNarrow();
    var as = prsAs(), val = prsVal();
    var inA = prsCue(p, 0, 0.15);
    if (inA <= 0.01) return;
    var D = clamp(S.prsD | 0, 5, 200);
    var m = prs4Mix(D);
    var ppvPct = Math.round(m.ppv * 100);

    var gridW = ar.w * (n ? 0.44 : 0.42);
    var g = prsGridGeo(ar.x0, ar.y0, gridW, ar.h * 0.80);
    prsDrawGrid(g, D, 'test', a * inA);

    var rx0 = ar.x0 + gridW + ar.w * 0.045;
    var rw = ar.x1 - rx0;
    var rcx = rx0 + rw / 2;
    text('病気 ' + D + '人 ／ 1000人', rcx, ar.y0 + ar.h * 0.06, {
      size: val, weight: 700, alpha: a * inA, maxWidth: rw
    });
    var barY = ar.y0 + ar.h * (n ? 0.36 : 0.30);
    var barH = Math.max(14, ar.h * 0.13);
    prsBreakdownBar(rx0, barY, rw, barH, D, a * inA);
    text(n ? '本当 約' + Math.round(m.TP) + '人' : '本当の陽性 約' + Math.round(m.TP) + '人', rx0, barY - as * 1.05, {
      size: prsNote(), align: 'left', color: PRS_RED, weight: 700, alpha: a * inA, maxWidth: rw * (n ? 0.47 : 0.58)
    });
    text(n ? '間違い 約' + Math.round(m.FP) + '人' : '間違い陽性 約' + Math.round(m.FP) + '人', rx0 + rw, barY - as * 1.05, {
      size: prsNote(), align: 'right', color: PRS_ORANGE, weight: 700, alpha: a * inA, maxWidth: rw * (n ? 0.47 : 0.58)
    });
    text('陽性 → 本当に病気：' + ppvPct + '%', rcx, ar.y0 + ar.h * 0.66, {
      size: prsTitle(), weight: 700,
      color: m.ppv >= 0.5 ? PRS_GREEN : PRS_RED, alpha: a * inA, maxWidth: rw * 1.02
    });
    var note = m.ppv >= 0.5 ? '半数を超えた！珍しさのワナから解放' : 'まだ埋もれている…もっと増やしてみよう';
    text(note, rcx, ar.y0 + ar.h * 0.85, {
      size: prsNote(), alpha: a * inA * 0.95, maxWidth: rw
    });
    text('赤＝本当の陽性　オレンジ＝間違い陽性　薄青＝陰性', ar.x0 + gridW / 2, ar.y1 - as * 0.8, {
      size: prsNote(), alpha: a * inA * 0.8, maxWidth: gridW * 1.18
    });
  }

  /* --- Step 4-4：確率の更新（1% → 16% → 99%） --- */
  function prsUpdateDraw(a, p) {
    var hb = prsHeading('新しい証拠で確率を更新していく', a * 0.95, H * 0.045);
    var ar = prsAreaWH(prsArea(hb));
    var n = prsNarrow();
    var as = prsAs(), val = prsVal();
    var stages = [
      { label: '検査前', sub: '（珍しい病気）', pct: 1, col: PRS_BLUE, cue: [0.05, 0.20] },
      { label: '1回目 陽性', sub: '精度95%の検査', pct: 16, col: PRS_ORANGE, cue: [0.30, 0.48] },
      { label: '精密検査も陽性', sub: '証拠がもう1つ', pct: 99, col: PRS_RED, cue: [0.55, 0.75] }
    ];
    /* 下部帯は「スマホの迷惑メール判定やAIの診断も…」（S3 p≈0.652〜）に合わせる */
    var bandA = prsCue(p, 0.68, 0.84);
    /* 下部帯を先に確保し、その上の領域を比率で分割する（スマホでも帯が飛び出さない） */
    var bandH = Math.max(24, ar.h * (n ? 0.25 : 0.22));
    var bandY = ar.y1 - bandH;
    var stageBot = bandY - ar.h * 0.04;
    var gaugeTop = ar.y0 + as * 3.6;
    var pctY = stageBot - as * 0.9;
    var gaugeY1 = pctY - as * 1.1;
    var gaugeH = Math.max(10, gaugeY1 - gaugeTop);
    var arrowGap = ar.w * 0.055;
    var cw = (ar.w - arrowGap * 2) / 3;
    var i;
    for (i = 0; i < 3; i++) {
      var st = stages[i];
      var al = a * prsCue(p, st.cue[0], st.cue[1]);
      if (al <= 0.01) continue;
      var x = ar.x0 + i * (cw + arrowGap);
      var cx = x + cw / 2;
      text(st.label, cx, ar.y0 + as * 0.95, { size: val, weight: 700, alpha: al, maxWidth: cw * 0.96 });
      text(st.sub, cx, ar.y0 + as * 2.35, { size: prsNote(), alpha: al * 0.8, maxWidth: cw * 0.96 });
      /* ゲージ（縦バー：%に素直な比例。1%だけ下限の高さで見えるようにする） */
      var frac = st.pct / 100;
      var bh = Math.max(3, gaugeH * frac);
      var bx = cx - Math.min(cw * 0.22, 30) / 2;
      var bw2 = Math.min(cw * 0.22, 30);
      prsRoundBox(bx, gaugeTop, bw2, gaugeH, 'rgba(34,34,34,.07)', 'rgba(34,34,34,.3)', al, 1);
      if (bh > 1.5) prsBar(bx + 2, gaugeY1 - bh, bw2 - 4, bh - 2, st.col, al);
      text(st.pct + '%', cx, pctY, {
        size: prsTitle(), weight: 700, color: st.col, alpha: al, maxWidth: cw * 0.96
      });
      if (i < 2) {
        var ax0 = x + cw + arrowGap * 0.15;
        var ax1 = x + cw + arrowGap * 0.85;
        prsArrow(ax0, gaugeY1 - gaugeH * 0.5, ax1, gaugeY1 - gaugeH * 0.5, C.ink, al * 0.85, 430 + i);
      }
    }
    if (bandA > 0.01) {
      prsRoundBox(ar.x0, bandY, ar.w, bandH, '#FBF9F2', 'rgba(34,34,34,.3)', a * bandA, 1.2 * fx());
      text('新しい証拠が来るたびに確率をアップデート（ベイズの考え方）', (ar.x0 + ar.x1) / 2, bandY + bandH * 0.34, {
        size: val, weight: 700, alpha: a * bandA, maxWidth: ar.w * 0.96
      });
      text('医療・迷惑メール判定・AI診断にも使われています', (ar.x0 + ar.x1) / 2, bandY + bandH * 0.70, {
        size: prsNote(), alpha: a * bandA * 0.9, maxWidth: ar.w * 0.96
      });
    }
  }

  /* ================================================================== */
  /* Scene 5：運まかせを卒業し、冷静に選ぶための道具                        */
  /* ================================================================== */
  function prsWrapDraw(a, p) {
    var hb = prsHeading('確率は「冷静に選ぶレンズ」', a * 0.95, H * 0.045);
    var ar = prsAreaWH(prsArea(hb));
    var n = prsNarrow();
    var as = prsAs(), val = prsVal();
    var cards = [
      { t: '1. 大数の法則', s: ['たくさん試すと', '50%に落ち着く'], col: PRS_BLUE, kind: 0 },
      { t: '2. 掛け算の数え方', s: ['枝分かれの爆発が', '長いパスワードを守る'], col: PRS_GREEN, kind: 1 },
      { t: '3. 期待値とブレ', s: ['くじの損得を見抜き', '保険の安心を知る'], col: PRS_ORANGE, kind: 2 },
      { t: '4. 1000人の図', s: ['珍しさで確率を', '更新していく'], col: PRS_RED, kind: 3 }
    ];
    var cols = n ? 2 : 4;
    var rows = n ? 2 : 1;
    var gapX = ar.w * 0.018, gapY = rows > 1 ? ar.h * 0.05 : 0;
    var cw = (ar.w - gapX * (cols - 1)) / cols;
    var ch = (ar.h * 0.80 - gapY * (rows - 1)) / rows;
    var i;
    for (i = 0; i < 4; i++) {
      /* 各カードは対応する文（S1 p≈0.007 / S2≈0.145 / S3≈0.287 / S4≈0.389）の開始に合わせる */
      var al = a * prsCue(p, 0.02 + i * 0.13, 0.16 + i * 0.13);
      if (al <= 0.01) continue;
      var cc = i % cols, rr = Math.floor(i / cols);
      var x = ar.x0 + cc * (cw + gapX);
      var y = ar.y0 + rr * (ch + gapY);
      prsRoundBox(x, y, cw, ch, '#FBF9F2', cards[i].col, al, 1.5 * fx());
      /* ミニアイコン（PC：上段中央 / スマホ：左寄せ横並び・小さく） */
      var cx = n ? x + cw * 0.145 : x + cw / 2;
      var gy = n ? y + ch * 0.50 : y + ch * 0.30;
      var gs = n ? Math.min(cw * 0.075, ch * 0.20) : Math.min(cw, ch) * 0.20;
      if (cards[i].kind === 0) {
        prsDot(cx - gs * 0.9, gy, gs * 0.45, PRS_BLUE, al);
        prsDot(cx + gs * 0.9, gy, gs * 0.45, PRS_RED, al);
        ctx.save();
        ctx.globalAlpha = al * 0.8;
        ctx.strokeStyle = PRS_RED;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(cx - gs * 1.6, gy + gs * 0.9);
        ctx.lineTo(cx + gs * 1.6, gy + gs * 0.9);
        ctx.stroke();
        ctx.restore();
      } else if (cards[i].kind === 1) {
        /* 小さな樹形図：純粋な木構造 1 → 2 → 4（合流なし） */
        var tN = [
          [cx - gs * 0.95, gy],
          [cx, gy - gs * 0.55], [cx, gy + gs * 0.55],
          [cx + gs * 0.95, gy - gs * 1.05], [cx + gs * 0.95, gy - gs * 0.35],
          [cx + gs * 0.95, gy + gs * 0.35], [cx + gs * 0.95, gy + gs * 1.05]
        ];
        var tE = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]];
        ctx.save();
        ctx.globalAlpha = al * 0.85;
        ctx.strokeStyle = PRS_GREEN;
        ctx.lineWidth = Math.max(0.8, gs * 0.09);
        ctx.beginPath();
        for (var te = 0; te < tE.length; te++) {
          ctx.moveTo(tN[tE[te][0]][0], tN[tE[te][0]][1]);
          ctx.lineTo(tN[tE[te][1]][0], tN[tE[te][1]][1]);
        }
        ctx.stroke();
        ctx.restore();
        for (var tn = 0; tn < tN.length; tn++) prsDot(tN[tn][0], tN[tn][1], gs * 0.28, PRS_GREEN, al);
      } else if (cards[i].kind === 2) {
        prsBar(cx - gs * 1.5, gy - gs * 0.4, gs * 0.8, gs * 1.1, PRS_BLUE, al);
        prsBar(cx - gs * 0.3, gy - gs * 1.2, gs * 0.8, gs * 1.9, PRS_ORANGE, al);
        prsBar(cx + gs * 0.9, gy - gs * 0.7, gs * 0.8, gs * 1.4, PRS_RED, al);
      } else {
        var mini = gs * 0.32, mc = 5, mr = 3, mrow, mcol, midx = 0;
        for (mrow = 0; mrow < mr; mrow++) {
          for (mcol = 0; mcol < mc; mcol++) {
            var mcolr = midx < 2 ? PRS_RED : (midx < 4 ? PRS_ORANGE : PRS_LBLUE);
            prsBar(cx + (mcol - (mc - 1) / 2) * mini * 1.25 - mini / 2,
              gy + (mrow - (mr - 1) / 2) * mini * 1.25 - mini / 2, mini, mini, mcolr, al);
            midx++;
          }
        }
      }
      if (n) {
        /* スマホ横並びカード：右にタイトル＋2行要約（カード幅内に収める） */
        var tx = x + cw * 0.29;
        text(cards[i].t, tx, y + ch * 0.32, {
          size: val, weight: 700, color: cards[i].col, alpha: al, align: 'left', maxWidth: cw * 0.67
        });
        prsLines(cards[i].s, tx, y + ch * 0.56, as, 'left', al * 0.92, C.ink, 600, cw * 0.67);
      } else {
        text(cards[i].t, cx, y + ch * 0.56, {
          size: val, weight: 700, color: cards[i].col, alpha: al, maxWidth: cw * 0.92
        });
        prsLines(cards[i].s, cx, y + ch * 0.68, as, 'center', al * 0.92, C.ink, 600, cw * 0.92);
      }
    }
    /* 結論メッセージは「確率は…魔法ではありません」（S5 p≈0.542）に合わせる */
    var msgA = prsCue(p, 0.55, 0.73);
    if (msgA > 0.01) {
      var my = ar.y0 + ar.h * 0.87;
      text('確率は未来を当てる魔法ではない ―― だまされず、冷静に選ぶためのレンズ', (ar.x0 + ar.x1) / 2, my, {
        size: val, weight: 700, alpha: a * msgA, maxWidth: ar.w * 0.96
      });
    }
  }

  function prs5Draw(a) {
    prsWrapDraw(a, S.prs5P || 0);
  }

  /* ================================================================== */
  /* 体験（prs_ev / prs_rare）の状態とプロンプト                          */
  /* ================================================================== */
  function prsSetPct(v) {
    var d = clamp(Math.round(v), 5, 40) | 0;   /* 1% 刻み */
    S.prsP = d;
    if (nValue) nValue.textContent = d + '%';
  }
  function prsSetSick(v) {
    var d = Math.round(clamp(v, 5, 200) / 5) * 5;
    S.prsD = d;
    if (nValue) nValue.textContent = String(d);
  }

  function prsEvText() {
    var pct = clamp(S.prsP | 0, 5, 40);
    var E = 1000 * pct / 100;
    return '当たり ' + pct + '% ／ 平均 ' + Math.round(E) + '円（参加費 200円）';
  }
  function prsRareText() {
    var D = clamp(S.prsD | 0, 5, 200);
    var m = prs4Mix(D);
    return '病気 ' + D + '人／1000人 ／ 陽性→本当に病気 ' + Math.round(m.ppv * 100) + '%';
  }

  function prsSyncEv() {
    if (!readoutEl) return;
    var pct = clamp(S.prsP | 0, 5, 40);
    var E = 1000 * pct / 100;
    var d = E - 200;
    var tail = d < 0 ? '（平均が参加費より ' + Math.abs(Math.round(d)) + '円少ない）'
      : (d > 0 ? '（平均が参加費より ' + Math.round(d) + '円多い）' : '（ちょうど損得ゼロ）');
    var want = '当たり ' + pct + '% ／ 平均 ' + Math.round(E) + '円' + tail;
    if (readoutEl.textContent !== want) readoutEl.textContent = want;
  }
  function prsSyncRare() {
    if (!readoutEl) return;
    var D = clamp(S.prsD | 0, 5, 200);
    var m = prs4Mix(D);
    var want = '病気 ' + D + '人／1000人 ／ 陽性→本当に病気 ' + Math.round(m.ppv * 100) + '%';
    if (readoutEl.textContent !== want) readoutEl.textContent = want;
  }

  var PRS_PROMPTS = {
    prs_ev: {
      title: '当たり確率を動かして、トントンのラインを探そう',
      hint: 'スライダー（または ← → キー）で当たり確率を動かすと、1回あたりの戻りの平均（期待値）が変わります。平均が参加費の200円とちょうどつり合う（トントンになる）確率を探してみましょう。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: '当たり確率',
        min: 5, max: 40, step: 1,
        get: function () { return S.prsP | 0; },
        set: function (v) { prsSetPct(v); },
        format: function (v) { return String(Math.round(v)); },
        valueText: function () { return prsEvText(); }
      },
      onShow: function () {
        if (nValue) nValue.textContent = (S.prsP | 0) + '%';
      },
      readout: function () { prsSyncEv(); }
    },
    prs_rare: {
      title: '病気の人数を動かして、的中率の変化を見よう',
      hint: 'スライダー（または ← → キー）で1000人中の病気の人数を動かすと、陽性が出たときに本当に病気である確率が変わります。珍しい病気ほど、この確率は低くなります。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: '病気の人数（1000人中）',
        min: 5, max: 200, step: 5,
        get: function () { return S.prsD | 0; },
        set: function (v) { prsSetSick(v); },
        format: function (v) { return String(Math.round(v)); },
        valueText: function () { return prsRareText(); }
      },
      onShow: function () {
        if (nValue) nValue.textContent = String(S.prsD | 0);
      },
      readout: function () { prsSyncRare(); }
    }
  };

  /* ================================================================== */
  /* 12ステップ（台本 docs/app14-scripts/09-確率.md と完全一致）          */
  /* ================================================================== */
  var STEPS_PROB_STD = [
    /* ---- Scene 1：運まかせの中にひそむ「確かな数字」 ---- */
    {
      id: 'prs1-hook', unit: 'prob_std', scene: 1, dur: 24000, voiceAt: 0.25,
      speech: '突然ですが、クイズです。珍しい病気を見つける「精度九十五パーセント」の検査を受けて、結果が「陽性」と出ました。あなたが本当に病気である確率は、何パーセントだと思いますか？「九十五パーセントでしょ！」と思いがちですが、実はなんと、たったの十六パーセント――六人に一人しかいないことがあるんです。えっ、どうして！？そのカラクリを、確率の目で解き明かしていきましょう。',
      enter: function () { prsSceneEnter(1, 0); },
      tick: function (p, ms) { prsSceneTick(1, 0, ms, p); }
    },
    {
      id: 'prs1-law', unit: 'prob_std', scene: 1, dur: 26000, voiceAt: 0.25,
      speech: 'まずは確率の基本から。コインを一回投げたとき、表が出るか裏が出るかは完全に運まかせです。十回投げても、表が七回出たり三回しか出なかったり、けっこうバラつきますよね。ところが百回、五百回とどんどん回数を増やすと、表が出る割合は不思議なくらい「五十パーセント」の線にピタッと張り付いていきます。一回ごとは読めなくても、たくさん集まれば確かな数字が見える。これが確率の出発点です。',
      enter: function () { prsSceneEnter(1, 1); },
      tick: function (p, ms) { prsSceneTick(1, 1, ms, p); }
    },
    /* ---- Scene 2：枝分かれの「掛け算」がパスワードを守る ---- */
    {
      id: 'prs2-tree', unit: 'prob_std', scene: 2, dur: 24000, voiceAt: 0.25,
      speech: '確率を調べるうえでまず大事なのが、「ぜんぶで何通りあるか」を正確に数えることです。たとえばオリジナルの T シャツを作るとき、色が二種類、柄が三種類、サイズが二種類あったとしましょう。枝分かれの図を描くと、二かける三かける二で、ぜんぶで十二通りになります。選択肢が一つ増えるたびに、組み合わせの数は足し算ではなく「掛け算」で一気にふくらんでいくんです。',
      enter: function () { prsSceneEnter(2, 0); },
      tick: function (p, ms) { prsSceneTick(2, 0, ms, p); }
    },
    {
      id: 'prs2-pass', unit: 'prob_std', scene: 2, dur: 27000, voiceAt: 0.25,
      speech: 'この掛け算の爆発が、スマホやネットのパスワードを守っています。もしパスワードが「数字四桁」だけなら、十を四回かけて一万通り。コンピュータなら一秒もかからず全部試せてしまいます。ところが「大文字・小文字・数字・記号」のおよそ七十種類を十二文字並べると、七十を十二回かけた天文学的な数になります。何千台ものパソコンで総当たりしても何万年とかかるため、長いパスワードは絶対に破られないんです。',
      enter: function () { prsSceneEnter(2, 1); },
      tick: function (p, ms) { prsSceneTick(2, 1, ms, p); }
    },
    /* ---- Scene 3：くじ・保険の「損得」を見抜く――期待値とブレ ---- */
    {
      id: 'prs3-ev', unit: 'prob_std', scene: 3, dur: 27000, voiceAt: 0.25,
      speech: '次は、お金の損得を見抜くワザです。一回二百円で、「十パーセントの確率で千円が当たる」くじがあるとしましょう。これ、得でしょうか、損でしょうか。もし百回引いたと想像してみてください。十回くらい当たって合計一万円もらえますが、払ったお金は二百円かける百回で二万円。一回あたり平均百円しか戻ってきません。この「一回あたりの平均の取り分」を「期待値」と呼びます。期待値が参加費より安ければ、続けるほど確実に損をするんです。',
      enter: function () { prsSceneEnter(3, 0); },
      tick: function (p, ms) { prsSceneTick(3, 0, ms, p); }
    },
    {
      id: 'prs3-play', unit: 'prob_std', scene: 3, dur: 16000, voiceAt: 0.25,
      interactive: true, interactiveKind: 'prs_ev',
      speech: 'スライダーで、くじの「当たり確率」を動かしてみましょう。期待値のバーが参加費の二百円ラインにちょうど並ぶ――つまり損も得もしないトントンの確率が何パーセントか、確かめてみてください。',
      enter: function () { prsSceneEnter(3, 1); },
      tick: function (p, ms) { prsSceneTick(3, 1, ms, p); }
    },
    {
      id: 'prs3-risk', unit: 'prob_std', scene: 3, dur: 27000, voiceAt: 0.25,
      speech: 'ただし、判断するときは「平均（期待値）」だけでなく「ブレの大きさ」も大切です。たとえば「二十パーセントで千円」と「二パーセントで一万円」は、期待値はどちらも同じ二百円です。でも一万円の方はほとんどハズレて、たまにドカンと当たる大勝負ですよね。この逆が「保険」です。火事や事故はめったに起きませんが、もし起きたら何千万円もの巨大な損になります。その恐ろしいブレを避けるため、みんなで少しずつお金を出し合って支え合うのが、確率から生まれた保険の知恵なんです。',
      enter: function () { prsSceneEnter(3, 2); },
      tick: function (p, ms) { prsSceneTick(3, 2, ms, p); }
    },
    /* ---- Scene 4：精度95%なのに6人に1人！？――「1000人の図」の衝撃 ---- */
    {
      id: 'prs4-setup', unit: 'prob_std', scene: 4, dur: 25000, voiceAt: 0.25,
      speech: 'さあ、一番最初のクイズの謎を解きましょう！「精度九十五パーセント」の検査で陽性が出たのに、なぜ本当に病気な確率がたった十六パーセントになってしまうのか。公式は使いません。「千人の町」を想像して、人数を数えてみましょう。これはとても珍しい病気で、千人の中に病気の人は十人だけ。残りの九百九十人は、ぜんぶ健康な人だとします。',
      enter: function () { prsSceneEnter(4, 0); },
      tick: function (p, ms) { prsSceneTick(4, 0, ms, p); }
    },
    {
      id: 'prs4-grid', unit: 'prob_std', scene: 4, dur: 30000, voiceAt: 0.25,
      speech: 'この千人全員に、精度九十五パーセント――つまり五パーセントは間違えてしまう検査を受けてもらいます。まず病気の十人。九十五パーセント正しく反応するので、ほぼ全員――およそ十人が「陽性」になります。次に、健康な九百九十人。九十五パーセントは正しく陰性ですが、残りの五パーセント、なんとおよそ五十人が間違って「陽性」になってしまうんです！すると陽性になったのは合計およそ六十人。そのうち本当に病気なのは十人だけ――およそ十六パーセント、六人に一人しかいないんです！',
      enter: function () { prsSceneEnter(4, 1); },
      tick: function (p, ms) { prsSceneTick(4, 1, ms, p); }
    },
    {
      id: 'prs4-play', unit: 'prob_std', scene: 4, dur: 16000, voiceAt: 0.25,
      interactive: true, interactiveKind: 'prs_rare',
      speech: 'スライダーで、千人の中にいる「病気の人数」を増やしてみてください。病気が珍しいほど間違い陽性に埋もれてしまい、流行して人数が増えるほど検査の的中率がグンと跳ね上がるのがわかりますよ。',
      enter: function () { prsSceneEnter(4, 2); },
      tick: function (p, ms) { prsSceneTick(4, 2, ms, p); }
    },
    {
      id: 'prs4-update', unit: 'prob_std', scene: 4, dur: 24000, voiceAt: 0.25,
      speech: 'だからお医者さんは、一回目の検査で陽性が出ても、それだけで「病気だ」と決めつけません。「もともと珍しい病気か」「症状はあるか」を考え、さらに二回目の精密検査を重ねることで、十六パーセントだった確率を九十九パーセントへと更新していくんです。スマホの迷惑メール判定や AI の診断も、新しい証拠が届くたびに確率を書き換える、この考え方を使っています。',
      enter: function () { prsSceneEnter(4, 3); },
      tick: function (p, ms) { prsSceneTick(4, 3, ms, p); }
    },
    /* ---- Scene 5：運まかせを卒業し、冷静に選ぶための道具 ---- */
    {
      id: 'prs5-wrap', unit: 'prob_std', scene: 5, dur: 24000, voiceAt: 0.25,
      speech: 'たくさん試せば確かな数字に落ち着く「大数の法則」。枝分かれの掛け算でパスワードを守る「何通り」の計算。平均とブレで損得を見抜く「期待値」。そして千人の図で直感のワナを見破る「もともとの珍しさ」。確率は、未来を百パーセント当てる魔法ではありません。わからないことが多い世界の中で、だまされず、冷静にベストな選択をするための最強のレンズなんです。',
      enter: function () { prsSceneEnter(5, 0); },
      tick: function (p, ms) { prsSceneTick(5, 0, ms, p); }
    }
  ];

  /* ================================================================== */
  /* 高校数学メモ（台本・精度95%に完全整合）                                */
  /* ================================================================== */
  var PRS_MATH_NOTES = {
    1: {
      title: '確率は「たくさんくり返したときの割合」',
      eqs: '試行回数を増やすほど、割合は一定の値に近づく\n（コイン500回：表はおよそ250回 → 50%に収束）',
      body: '1回ごとは運まかせでも、たくさん集まれば確かな数字が見えます。これが大数の法則です。'
    },
    2: {
      title: '場合の数は「掛け算」で数える',
      eqs: '全部の通り数 ＝ 色の種類 × 柄の種類 × サイズの種類\n2 × 3 × 2 ＝ 12通り\n数字4桁：10⁴通り ／ 英数字＋記号12桁：約70¹²通り',
      body: '選択肢が増えるたび組み合わせは掛け算で爆発します。長いパスワードが破られない理由です。'
    },
    3: {
      title: '期待値と「ブレ」で損得を見抜く',
      eqs: '期待値 ＝ 1,000円 × 10% ＝ 100円（参加費は200円）\n20%で1,000円 ／ 2%で10,000円 → ともに期待値200円',
      body: '平均が同じでもブレの大きさは違います。めったに起きない巨大な損をみんなで分け合うのが保険の知恵です。'
    },
    4: {
      title: '1000人の図で「珍しさ」の威力を数える',
      eqs: '本当の陽性 ＝ 0.95 × 10人 ＝ 9.5人（約10人）\n間違い陽性 ＝ 0.05 × 990人 ＝ 49.5人（約50人）\n9.5 ÷ (9.5 ＋ 49.5) ≒ 16%（6人に1人）',
      body: '珍しい病気ほど、健康な人のわずかな誤陽性が本当の患者を上回ります。新しい証拠で確率を更新するのがベイズの考え方です。'
    },
    5: {
      title: '確率は「冷静に選ぶレンズ」',
      eqs: '大数の法則 → 割合の落ち着き先\n掛け算 → 何通りの爆発\n期待値 → 平均とブレの損得\n1000人の図 → 珍しさで確率を更新',
      body: '未来を100%当てる魔法ではありません。だまされず、冷静にベストな選択をするための道具です。'
    }
  };

  /* ================================================================== */
  /* ミッション（体験のお題）                                             */
  /* ================================================================== */
  var PRS_MISSION_GOALS = {
    prs_ev: {
      goal: 'お題：当たり確率を動かして、期待値が参加費200円とちょうどトントンになる確率を探そう',
      clearText: 'クリア！当たり20%で期待値200円、ちょうどトントンになった！',
      check: function () { return (S.prsP | 0) === 20; }
    },
    prs_rare: {
      goal: 'お題：病気の人数を動かして、陽性なのに本当に病気の割合が50%を超える条件を探そう',
      clearText: 'クリア！珍しさが和らぐと、的中率は50%を超える！',
      check: function () { return prs4Mix(S.prsD).ppv >= 0.5; }
    }
  };

  /* ================================================================== */
  /* 登録                                                                */
  /* ================================================================== */
  prsResetAll();

  registerExternalUnit({
    key: 'prob_std',
    order: 8,
    hiddenCard: true,
    title: '確率 — 運まかせの中にひそむ「確かな数字」を見抜く道具',
    short: '確率',
    sub: '— 精度95%の検査で陽性なのに、なぜ6人に1人なのか',
    sceneTitles: {
      1: '運まかせの中にひそむ「確かな数字」',
      2: '枝分かれの「掛け算」がパスワードを守る',
      3: 'くじ・保険の「損得」を見抜く――期待値とブレ',
      4: '精度95%なのに6人に1人！？――「1000人の図」の衝撃',
      5: '運まかせを卒業し、冷静に選ぶための道具'
    },
    total: 5,
    endTitle: '運まかせを卒業し、冷静に選ぶための道具',
    endText: '大数の法則、掛け算の数え方、期待値とブレ、そして1000人の図。確率は、だまされず冷静に選ぶための最強のレンズです。',
    canvasLabel: 'Scene1は精度95%の検査で陽性なのに本当に病気は約16%というクイズカードのフリップと、コイン500回の収束折れ線。Scene2はTシャツの樹形図（色2×柄3×サイズ2＝12通り）とパスワードの通り数の爆発。Scene3は100枚のくじシートと期待値の棒、当たり確率を動かす体験、ブレの大きさと保険の帯。Scene4は1000人の点格子で本当の陽性約10人と間違い陽性約50人の内訳（約16%）、病気人数を動かす体験、確率の更新。Scene5は4つのレンズのまとめカード、を5つのシーンで表示します。',
    /* 厳密版（prob）の事例図鑑アイコンを遅延参照する（未登録なら null） */
    exGlyph: function (a, b, c, d, e) {
      return UNITS.prob && UNITS.prob.exGlyph ? UNITS.prob.exGlyph(a, b, c, d, e) : null;
    },
    steps: STEPS_PROB_STD,
    audioMs: STD_AUDIO_MS,
    prompts: PRS_PROMPTS,
    mathNotes: PRS_MATH_NOTES,
    missionGoals: PRS_MISSION_GOALS,
    draw: function () {
      if (S.prs1A > 0.01) prs1Draw(S.prs1A);
      if (S.prs2A > 0.01) prs2Draw(S.prs2A);
      if (S.prs3A > 0.01) prs3Draw(S.prs3A);
      if (S.prs4A > 0.01) prs4Draw(S.prs4A);
      if (S.prs5A > 0.01) prs5Draw(S.prs5A);
    },
    resetState: function () { prsResetAll(); },
    resetStep: function (st) { prsResetStep(st); },
    alphas: [
      ['prs1A', 'prs1AT'], ['prs2A', 'prs2AT'], ['prs3A', 'prs3AT'],
      ['prs4A', 'prs4AT'], ['prs5A', 'prs5AT']
    ]
  });
}());
