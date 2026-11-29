/* ================================================================== */
/* 単元11「論理と条件 — 迷わず正しく絞り込む」                          */
/*   src/units/logic.js                                                 */
/*   build.mjs が template.html の IIFE 内（registerExternalUnit の位置） */
/*   へ結合する独立した断片。外側とは registerExternalUnit だけでつながる。 */
/*   数値モデル・セリフ・dur / voiceAt は 11_ai.md（設計書）を正とする。   */
/* ================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------ */
  /* 音声の実測長（round(ファイルサイズ / 12) - 60 ms）                    */
  /*   audio/nemo/lg*.mp3 のサイズから算出。作り直したらここを更新する。   */
  /* ------------------------------------------------------------------ */
  var LG_AUDIO = {
    'lg1-search': 15192, 'lg1-venn': 11112, 'lg1-play': 8016,
    'lg2-ineq': 10896, 'lg2-overlap': 9456, 'lg2-three': 8136, 'lg2-play': 7536,
    'lg3-if': 11544, 'lg3-counter': 11904, 'lg3-contra': 20184, 'lg3-converse': 14400,
    'lg4-gate': 16272, 'lg4-adder': 21600, 'lg4-truth': 9408, 'lg4-play': 7848,
    'lg5-demorgan': 13752, 'lg5-test': 24528, 'lg5-auto': 10680,
    'lg6-recap': 12048, 'lg6-kinds-1': 19560, 'lg6-kinds-2': 11496,
    'lg6-many': 34680, 'lg6-close': 9960
  };

  /* 各ステップの設計尺（アニメーションの目安。実際の尺は音声込みで伸びる） */
  var LG1_DUR = [15800, 11700, 8600];
  var LG2_DUR = [11500, 10100, 8700, 8100];
  var LG3_DUR = [12100, 12500, 20800, 15000];
  var LG4_DUR = [16900, 22200, 10000, 8400];
  var LG5_DUR = [14400, 25100, 11300];

  var TAU2 = Math.PI * 2;

  /* ステップID（tick で「実際の尺」から進み具合を出すために使う） */
  var LG1_IDS = ['lg1-search', 'lg1-venn', 'lg1-play'];
  var LG2_IDS = ['lg2-ineq', 'lg2-overlap', 'lg2-three', 'lg2-play'];
  var LG3_IDS = ['lg3-if', 'lg3-counter', 'lg3-contra', 'lg3-converse'];
  var LG4_IDS = ['lg4-gate', 'lg4-adder', 'lg4-truth', 'lg4-play'];
  var LG5_IDS = ['lg5-demorgan', 'lg5-test', 'lg5-auto'];

  /* 実際のスロット（dur と音声長の大きい方）。音声長は register 後に埋まるので
     呼び出し時に読む（最初の tick 以降は必ず入っている） */
  function lgSlotOf(ids, durs, i) {
    var id = ids[i];
    if (!id) return durs[i] || 8000;
    var va = (id === 'lg6-close') ? 0.5 : 0.3;
    return Math.max(durs[i], va * 1000 + (AUDIO_MS[id] || 0) + 260);
  }

  /* ------------------------------------------------------------------ */
  /* 文字サイズ・共通の小道具                                              */
  /*   軸ラベル・注記 : 1280 で 11px 以上 / 狭幅 9.5px 以上                */
  /*   数値・式       : 1280 で 14px 以上 / 狭幅 11px 以上                 */
  /*   見出し・結論   : 1280 で 16px（狭幅は入る範囲で最大化）             */
  /* ------------------------------------------------------------------ */
  function lgF() { return fx(); }
  function lgAxis() { return Math.max(9.5, 9.7 * lgF()); }
  function lgNum() { return Math.max(11, 11.9 * lgF()); }
  function lgHeadSize(txt) {
    var base = Math.max(12, 13.6 * lgF());
    if (!txt) return base;
    var fit = (W * 0.94) / Math.max(1, String(txt).length) * 0.96;
    return Math.max(11.5, Math.min(16, Math.min(base + 4, fit)));
  }
  function lgLineW() { return Math.max(1.3, 1.45 * lgF()); }
  /* 右下のフローティング再生ボタンに掛からない右端 */
  function lgRight() { return W - (W < 620 ? 54 : 58); }
  function lgCue(p, a, b) { return clamp((p - a) / ((b - a) || 1), 0, 1); }
  function lgFmt(v, n) { return Number(v).toFixed(n == null ? 1 : n); }

  /* 見出し（広い画面は1行、狭幅は渡した行に分ける） */
  function lgHeading(lines, alpha, yTop) {
    var narrow = W < 620;
    var arr = narrow ? lines : [lines.join('')];
    var maxLen = 0, i;
    for (i = 0; i < arr.length; i++) maxLen = Math.max(maxLen, arr[i].length);
    var s = Math.min(16, Math.max(12, (W * 0.94) / Math.max(1, maxLen) * 0.96));
    var y = yTop == null ? H * 0.045 : yTop;
    for (i = 0; i < arr.length; i++) {
      text(arr[i], W / 2, y + s * 0.7 + i * s * 1.35, {
        size: s, weight: 700, alpha: alpha, maxWidth: W * 0.94
      });
    }
    return y + s * 1.35 * arr.length;
  }

  /* 上部の数値帯（文字列でも {text,size,color} でもよい） */
  function lgValueStrip(lines, alpha, yTop) {
    var y = yTop == null ? H * 0.08 : yTop;
    for (var i = 0; i < lines.length; i++) {
      var it = (typeof lines[i] === 'string') ? { text: lines[i] } : lines[i];
      var s = it.size == null ? lgNum() : it.size;
      text(it.text, W / 2, y + s * 0.62, {
        size: s, weight: it.weight || 700, color: it.color || C.ink,
        alpha: alpha * (it.alpha == null ? 1 : it.alpha), maxWidth: W * 0.94
      });
      y += s * 1.5;
    }
    return y;
  }

  /* 図の下の注記（1〜2行） */
  function lgCaption(lines, alpha, yBase, color) {
    var s = lgNum();
    var y = (yBase == null ? H * 0.90 : yBase) - (lines.length - 1) * s * 1.5;
    for (var i = 0; i < lines.length; i++) {
      text(lines[i], W / 2, y + i * s * 1.5, {
        size: s, alpha: alpha, color: color || C.ink, maxWidth: W * 0.94
      });
    }
  }

  /* 円（手描き風の1周） */
  function lgCircle(cx, cy, r, a, seed, color, width) {
    if (a <= 0.01 || r < 1) return;
    var pts = [], n = 64, i, t;
    for (i = 0; i <= n; i++) {
      t = i / n * TAU2;
      pts.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]);
    }
    inkPts(pts, {
      color: color || C.ink, width: width == null ? lgLineW() : width,
      jitter: 0.35, seed: seed || 7, alpha: a
    });
  }

  /* 塗り点（真理値・整数解などの「点」） */
  function lgDot(x, y, r, color, a) {
    if (a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = color || C.ink;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU2);
    ctx.fill();
    ctx.restore();
  }

  /* ベン図の領域をクリップで切り抜き、斜線ハッチで塗る                  */
  function lgClipCircle(cx, cy, r) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, TAU2);
    ctx.clip();
  }
  function lgClipNotCircle(cx, cy, r, box) {
    ctx.beginPath();
    ctx.rect(box.x0, box.y0, box.w, box.h);
    /* arc は前のサブパスと連結されるので、moveTo で切り離す
       （切り離さないと evenodd が「和」になり、内側まで塗ってしまう） */
    ctx.moveTo(cx + r, cy);
    ctx.arc(cx, cy, r, 0, TAU2);
    ctx.clip('evenodd');
  }
  function lgHatchBox(box, alpha, verm) {
    if (alpha <= 0.02) return;
    var u = clamp(W / 1000, 0.8, 1.4);
    var gap = Math.max(4, 6 * u);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = verm ? 'rgba(217,78,65,0.16)' : 'rgba(43,91,132,0.10)';
    ctx.fillRect(box.x0, box.y0, box.w, box.h);
    ctx.strokeStyle = verm ? 'rgba(217,78,65,0.36)' : 'rgba(43,91,132,0.26)';
    ctx.lineWidth = Math.max(0.8, 1.0 * u);
    ctx.beginPath();
    for (var d = box.x0 - box.h; d < box.x0 + box.w + box.h; d += gap) {
      ctx.moveTo(d, box.y0 + box.h);
      ctx.lineTo(d + box.h, box.y0);
    }
    ctx.stroke();
    ctx.restore();
  }

  /* ================================================================== */
  /* 状態のリセット（lg 接頭辞のフィールドだけを触る）                     */
  /* ================================================================== */
  function lg1Reset() { S.lg1Step = 0; S.lg1Ms = 0; S.lg1P = 0; }
  function lg2Reset() { S.lg2Step = 0; S.lg2Ms = 0; S.lg2P = 0; }
  function lg3Reset() { S.lg3Step = 0; S.lg3Ms = 0; S.lg3P = 0; }
  function lg4Reset() { S.lg4Step = 0; S.lg4Ms = 0; S.lg4P = 0; }
  function lg5Reset() { S.lg5Step = 0; S.lg5Ms = 0; S.lg5P = 0; }
  function lg6Reset() {
    if (!S.lg6) {
      S.lg6 = {
        step: 0, ms: 0, dot: [], cur: -1, typeOn: [], typeLit: [], ex: [], exLit: [],
        baseA: 0, kindsA: 0, gridA: 0, closeA: 0, tan: 0
      };
    }
    s6gReset(S.lg6);
  }

  function lgResetAll() {
    S.lg1A = 0; S.lg1AT = 0; S.lg2A = 0; S.lg2AT = 0;
    S.lg3A = 0; S.lg3AT = 0; S.lg4A = 0; S.lg4AT = 0;
    S.lg5A = 0; S.lg5AT = 0; S.lg6A = 0; S.lg6AT = 0;
    /* 体験の初期値（スライダーを動かす前の見え方） */
    S.lgvK = 0;
    S.lgiB = 950;
    S.lgaS = 3;
    lg1Reset(); lg2Reset(); lg3Reset(); lg4Reset(); lg5Reset(); lg6Reset();
  }

  function lgResetStep(st) {
    S.lg1AT = 0; S.lg2AT = 0; S.lg3AT = 0;
    S.lg4AT = 0; S.lg5AT = 0; S.lg6AT = 0;
    S.lg1A = 0; S.lg2A = 0; S.lg3A = 0;
    S.lg4A = 0; S.lg5A = 0; S.lg6A = 0;
    lg1Reset(); lg2Reset(); lg3Reset(); lg4Reset(); lg5Reset(); lg6Reset();
    S.lgScene = st ? st.scene : 0;
  }

  /* シーン別アルファは、どのステップの enter でも全シーン分を決め直す */
  function lgEnter(n) {
    S.lg1AT = (n === 1) ? 1 : 0;
    S.lg2AT = (n === 2) ? 1 : 0;
    S.lg3AT = (n === 3) ? 1 : 0;
    S.lg4AT = (n === 4) ? 1 : 0;
    S.lg5AT = (n === 5) ? 1 : 0;
    S.lg6AT = (n === 6) ? 1 : 0;
  }

  /* ================================================================== */
  /* Scene 1：「かつ・または・でない」で絞り込む（ベン図）                 */
  /* ================================================================== */
  /* 100件の商品データ：|A|=52（送料無料）, |B|=46（評価4以上）, |A∩B|=24 */
  var LG1_MODES = [
    { name: 'A のみ', key: 'A', hit: 52, note: '送料無料' },
    { name: 'B のみ', key: 'B', hit: 46, note: '評価4以上' },
    { name: 'A かつ B', key: 'AB', hit: 24, note: '両方を満たす' },
    { name: 'A または B', key: 'AUB', hit: 74, note: 'どちらかを満たす' },
    { name: 'A でない', key: 'notA', hit: 48, note: '送料無料でない' },
    { name: 'A かつ B でない', key: 'AnotB', hit: 28, note: '無料で評価4未満' }
  ];

  function lg1Mode() {
    var k = clamp(Math.round(S.lgvK || 0), 0, 5);
    return { k: k, mode: LG1_MODES[k] };
  }

  function lg1Geo() {
    var narrow = W < 620;
    var r = Math.min(W * (narrow ? 0.20 : 0.135), H * (narrow ? 0.215 : 0.27));
    var sep = r * 1.0;
    var cxA = narrow ? W * 0.33 : W * 0.30;
    var cy = H * (narrow ? 0.50 : 0.55);
    return {
      narrow: narrow, r: r, sep: sep,
      cxA: cxA, cxB: cxA + sep, cy: cy,
      box: {
        x0: cxA - r * 1.18, y0: cy - r * 1.14,
        w: (sep + r * 2.36), h: r * 2.28
      }
    };
  }

  /* 領域の切り抜き（Aのみ / Bのみ / 共通 / Aでない / どちらでもない）    */
  function lg1Fill(key, g, alpha) {
    if (alpha <= 0.02) return;
    var box = g.box;
    ctx.save();
    if (key === 'A') {
      lgClipCircle(g.cxA, g.cy, g.r);
    } else if (key === 'B') {
      lgClipCircle(g.cxB, g.cy, g.r);
    } else if (key === 'AB') {
      lgClipCircle(g.cxA, g.cy, g.r);
      lgClipCircle(g.cxB, g.cy, g.r);
    } else if (key === 'AnotB') {
      lgClipCircle(g.cxA, g.cy, g.r);
      lgClipNotCircle(g.cxB, g.cy, g.r, box);
    } else if (key === 'notA') {
      lgClipNotCircle(g.cxA, g.cy, g.r, box);
    } else if (key === 'notBoth') {
      lgClipNotCircle(g.cxA, g.cy, g.r, box);
      lgClipNotCircle(g.cxB, g.cy, g.r, box);
    }
    lgHatchBox(box, alpha, true);
    ctx.restore();
  }
  function lg1FillUnion(g, alpha) {
    if (alpha <= 0.02) return;
    ctx.save();
    lgClipCircle(g.cxA, g.cy, g.r);
    lgHatchBox(g.box, alpha, true);
    ctx.restore();
    /* B 側は「B かつ A でない」だけを塗る（共通部分を二重に塗らない） */
    ctx.save();
    lgClipCircle(g.cxB, g.cy, g.r);
    lgClipNotCircle(g.cxA, g.cy, g.r, g.box);
    lgHatchBox(g.box, alpha, true);
    ctx.restore();
  }

  /* 100件の点を4領域へ分類（形状ごとに1回だけ計算して使い回す）          */
  var LG1_DOTS = null;
  function lgInCircle(px, py, cx, cy, r) {
    var dx = px - cx, dy = py - cy;
    return dx * dx + dy * dy <= r * r;
  }
  function lg1Classify(g) {
    var key = [Math.round(g.cxA), Math.round(g.cy), Math.round(g.r), W, H].join(',');
    if (LG1_DOTS && LG1_DOTS.key === key) return LG1_DOTS.d;
    var cap = { a: 28, ab: 24, b: 22, out: 26 };
    var all = { a: [], ab: [], b: [], out: [] };
    var box = g.box;
    var cols = 64, rows = 44, i, j, px, py, inA, inB, k;
    for (j = 0; j < rows; j++) {
      for (i = 0; i < cols; i++) {
        px = box.x0 + box.w * (i + 0.5) / cols +
          (rnd(i * 7.31 + j * 13.17) - 0.5) * (box.w / cols) * 0.6;
        py = box.y0 + box.h * (j + 0.5) / rows +
          (rnd(i * 3.71 + j * 5.93) - 0.5) * (box.h / rows) * 0.6;
        inA = lgInCircle(px, py, g.cxA, g.cy, g.r * 0.94);
        inB = lgInCircle(px, py, g.cxB, g.cy, g.r * 0.94);
        k = (inA && inB) ? 'ab' : (inA ? 'a' : (inB ? 'b' : 'out'));
        all[k].push([px, py]);
      }
    }
    /* 走査順の先頭を採ると片側に固まるので、等間隔に間引いて散らす */
    var out = { a: [], ab: [], b: [], out: [] };
    var keys = ['a', 'ab', 'b', 'out'];
    for (i = 0; i < keys.length; i++) {
      var arr = all[keys[i]], want = cap[keys[i]], t, idx;
      if (!arr.length) continue;
      for (t = 0; t < want; t++) {
        idx = Math.min(arr.length - 1, Math.floor(t * arr.length / want));
        out[keys[i]].push(arr[idx]);
      }
    }
    LG1_DOTS = { key: key, d: out };
    return out;
  }
  function lg1DrawDots(g, a, rev) {
    var pool = lg1Classify(g);
    var keys = ['a', 'ab', 'b', 'out'], i, j, arr, n;
    var rad = Math.max(1.1, 1.6 * lgF());
    for (i = 0; i < keys.length; i++) {
      arr = pool[keys[i]];
      n = Math.round(arr.length * rev);
      for (j = 0; j < n; j++) lgDot(arr[j][0], arr[j][1], rad, C.light, a * 0.62);
    }
  }

  function lg1Enter(step) {
    lgEnter(1);
    lg1Reset();
    S.lg1Step = step;
    S.lg1P = 0;
  }
  function lg1Tick(step, ms) {
    S.lg1Step = step;
    S.lg1Ms = ms;
    S.lg1P = clamp(ms / lgSlotOf(LG1_IDS, LG1_DUR, step), 0, 1);
  }

  function lg1Draw(a) {
    if (a <= 0.01) return;
    var step = S.lg1Step | 0;
    var p = S.lg1P || 0;
    var g = lg1Geo();
    var num = lgNum(), ax = lgAxis();
    var i, r2;

    /* 進み具合（play は常に完成した絵） */
    var rev = (step === 2) ? 1 : lgCue(p, 0.02, step === 0 ? 0.30 : 0.18);
    var dotsRev = (step === 2) ? 1 : lgCue(p, step === 0 ? 0.10 : 0.02, step === 0 ? 0.72 : 0.26);
    var hat = lgCue(p, 0.30, 0.52);

    /* 該当領域のハッチ（点の下） */
    var active = null;
    if (step === 1) {
      var phases = [[0.02, 0.34, 'AB'], [0.34, 0.66, 'AUB'], [0.66, 0.98, 'notA']];
      for (i = 0; i < phases.length; i++) {
        var ph = phases[i];
        var al = lgCue(p, ph[0], ph[0] + 0.05) * (1 - lgCue(p, ph[1], ph[1] + 0.04));
        if (al <= 0.01) continue;
        if (ph[2] === 'AUB') lg1FillUnion(g, a * al);
        else lg1Fill(ph[2], g, a * al);
        if (al > 0.25) active = ph[2];
      }
    } else if (step === 2) {
      var m = lg1Mode();
      if (m.mode.key === 'AUB') lg1FillUnion(g, a);
      else lg1Fill(m.mode.key, g, a);
      active = m.mode.key;
    } else {
      lg1Fill('AB', g, a * hat);
      if (hat > 0.02) active = 'AB';
    }

    /* 100件の点 */
    lg1DrawDots(g, a, dotsRev);

    /* 2つの円 */
    lgCircle(g.cxA, g.cy, g.r, a * rev, 21);
    lgCircle(g.cxB, g.cy, g.r, a * rev, 31);

    /* 件数（領域の中） */
    var cA = (step === 0) ? Math.round(28 * lgCue(p, 0.32, 0.48)) : 28;
    var cAB = (step === 0) ? Math.round(24 * lgCue(p, 0.40, 0.56)) : 24;
    var cB = (step === 0) ? Math.round(22 * lgCue(p, 0.48, 0.64)) : 22;
    var cOut = (step === 0) ? Math.round(26 * lgCue(p, 0.56, 0.72)) : 26;
    var show = (step === 0) ? 1 : rev;
    text(String(cA), g.cxA - g.sep * 0.52, g.cy, {
      size: num, weight: 700, alpha: a * show, maxWidth: g.r * 1.1
    });
    text(String(cAB), (g.cxA + g.cxB) / 2, g.cy, {
      size: num, weight: 700, alpha: a * show, maxWidth: g.r * 0.9
    });
    text(String(cB), g.cxB + g.sep * 0.52, g.cy, {
      size: num, weight: 700, alpha: a * show, maxWidth: g.r * 1.1
    });
    if (g.narrow) {
      text(String(cOut), (g.cxA + g.cxB) / 2, g.cy + g.r * 1.10, {
        size: ax, color: C.light, alpha: a * show, maxWidth: W * 0.4
      });
    }

    /* 円の名前（上側に常時「A：送料無料」「B：評価4以上」を明記） */
    text('A：送料無料', g.cxA - g.r * 0.28, g.cy - g.r - ax * 0.95, {
      size: g.narrow ? ax : num, weight: 700, color: C.indigo, alpha: a * rev, maxWidth: g.r * 2.1
    });
    text('B：評価4以上', g.cxB + g.r * 0.28, g.cy - g.r - ax * 0.95, {
      size: g.narrow ? ax : num, weight: 700, color: C.indigo, alpha: a * rev, maxWidth: g.r * 2.1
    });

    /* 右上：領域の件数リスト（PC） */
    if (!g.narrow && rev > 0.5) {
      var lx = W * 0.68, ly = H * 0.28, lh = num * 1.9;
      var rows = [
        { t: 'A のみ', v: 28, k: 'A' },
        { t: 'A かつ B', v: 24, k: 'AB' },
        { t: 'B のみ', v: 22, k: 'B' },
        { t: 'どちらも外', v: 26, k: 'notBoth' }
      ];
      for (r2 = 0; r2 < rows.length; r2++) {
        var hot = (active === rows[r2].k) ||
          (active === 'AUB' && (rows[r2].k === 'A' || rows[r2].k === 'B' || rows[r2].k === 'AB')) ||
          (active === 'notA' && (rows[r2].k === 'B' || rows[r2].k === 'notBoth')) ||
          (active === 'AnotB' && rows[r2].k === 'A');
        text(rows[r2].t, lx, ly + r2 * lh, {
          size: ax, align: 'left', color: hot ? C.verm : C.light,
          weight: hot ? 700 : 600, alpha: a * rev, maxWidth: W * 0.20
        });
        text(rows[r2].v + ' 件', lx + W * 0.215, ly + r2 * lh, {
          size: num, align: 'right', color: hot ? C.verm : C.ink,
          weight: 700, alpha: a * rev, maxWidth: W * 0.10
        });
      }
    }

    /* 上部の数値帯と下部の結論 */
    if (step === 0) {
      lgValueStrip(['全 100 件の商品から絞り込む'], a * 0.92, H * 0.055);
      lgCaption(['両方に入るのが「かつ」、どちらかなら「または」'], a * lgCue(p, 0.62, 0.86),
        H * 0.90);
    } else if (step === 1) {
      lgValueStrip(['A かつ B → A または B → A でない の順に塗る'], a * 0.92, H * 0.055);
      var lab = '';
      if (active === 'AB') lab = 'A かつ B = 24 件';
      else if (active === 'AUB') lab = 'A または B = 74 件';
      else if (active === 'notA') lab = 'A でない = 48 件';
      if (lab && g.narrow) {
        lgValueStrip([lab], a, H * 0.055 + lgNum() * 1.10);
      } else if (lab) {
        pill([lab], W * 0.5, H * 0.885, {
          size: num + 0.5, alpha: a, maxW: W * 0.84, border: 'rgba(217,78,65,.35)'
        });
      }
    } else {
      var mm = lg1Mode();
      lgValueStrip(['条件「' + mm.mode.name + '」：' + mm.mode.note], a * 0.92, H * 0.055);
      if (g.narrow) {
        lgValueStrip([mm.mode.hit + ' 件ヒット'], a, H * 0.055 + lgNum() * 1.10);
      } else {
        pill([mm.mode.hit + ' 件ヒット'], W * 0.5, H * 0.885, {
          size: num + 2, alpha: a, maxW: W * 0.84, border: 'rgba(217,78,65,.4)'
        });
      }
    }
  }

  /* ================================================================== */
  /* Scene 2：不等式で「ちょうどよい範囲」を決める（数直線）               */
  /* ================================================================== */
  /* ノート 1冊 150 円 ＋ 送料 200 円。条件1: x>=3、条件2: 150x+200<=B   */
  function lg2Budget() {
    return clamp(Math.round((S.lgiB || 950) / 50) * 50, 500, 1400);
  }
  function lg2MaxX(B) { return (B - 200) / 150; }
  /* 5.0 ではなく 5 と出す（整数のとき） */
  function lgNumStr(v) {
    var r = Math.round(v);
    return (Math.abs(v - r) < 0.02) ? String(r) : lgFmt(v, 1);
  }
  function lg2Ints(B) {
    var out = [], mx = Math.floor(lg2MaxX(B) + 1e-9), x;
    for (x = 3; x <= mx && x <= 9; x++) out.push(x);
    return out;
  }

  function lg2Geo() {
    var narrow = W < 620;
    var rs = sliderReserve();
    var bot = H - Math.max(0, rs);
    var y = bot * (rs > 0 ? (narrow ? 0.58 : 0.56) : (narrow ? 0.60 : 0.66));
    var g = {
      narrow: narrow, rs: rs, bot: bot, y: y, n: 9,
      x0: W * (narrow ? 0.10 : 0.12),
      x1: Math.min(W * (narrow ? 0.90 : 0.89), lgRight())
    };
    g.xOf = function (v) { return lerp(g.x0, g.x1, clamp(v, 0, g.n) / g.n); };
    return g;
  }

  /* Scene 2 共通：ノートの予算・最低冊数の条件バッジを上部に常設（狭幅含む） */
  function lg2CondBadge(a, B, isPlay) {
    var narrow = W < 620;
    var ax = lgAxis();
    var txt = isPlay
      ? '条件：予算 ' + B + '円（1冊150円＋送料200円）・最低3冊'
      : '条件：予算950円以内（ノート1冊150円＋送料200円）・最低3冊';
    var cy = narrow ? Math.max(30, H * 0.145) : Math.max(52, H * 0.105);
    var bw = narrow ? W * 0.94 : Math.min(W * 0.88, 620);
    var bh = narrow ? 17 : Math.max(24, ax * 1.95);
    ctx.save();
    ctx.globalAlpha = a * 0.96;
    roundRectPath(W / 2 - bw / 2, cy - bh / 2, bw, bh, Math.min(7, bh * 0.35));
    ctx.fillStyle = '#FBF9F2';
    ctx.fill();
    ctx.strokeStyle = 'rgba(43,91,132,.38)';
    ctx.lineWidth = Math.max(1, 1.1 * lgF());
    ctx.stroke();
    ctx.restore();
    text(txt, W / 2, cy + 0.5, {
      size: narrow ? ax : Math.max(11, ax * 0.98), color: C.indigo,
      weight: 700, alpha: a * 0.96, maxWidth: bw - 8
    });
  }

  function lg2Bar(g, v0, v1, dir, y, color, alpha, seed) {
    if (alpha <= 0.02) return;
    var xa = g.xOf(v0), xb = g.xOf(v1);
    if (Math.abs(xb - xa) < 1.5) return;
    var f = lgF();
    inkPts([[xa, y], [xb, y]], {
      color: color, width: Math.max(2.2, 3 * f), jitter: 0.2, seed: seed, alpha: alpha
    });
    var tip = (dir === 'right') ? xb : xa;
    var sgn = (dir === 'right') ? 1 : -1;
    var al = Math.max(5, 7 * f);
    inkPts([[tip, y], [tip - sgn * al, y - al * 0.8], [tip - sgn * al, y + al * 0.8], [tip, y]], {
      color: color, width: Math.max(1.4, 1.8 * f), jitter: 0.1, seed: seed + 1, alpha: alpha
    });
    /* 閉じた端は塗り点（以上・以下を含む） */
    lgDot((dir === 'right') ? xa : xb, y, Math.max(2.6, 3.4 * f), color, alpha);
  }

  function lg2Enter(step) {
    lgEnter(2);
    lg2Reset();
    S.lg2Step = step;
    S.lg2P = 0;
  }
  function lg2Tick(step, ms) {
    S.lg2Step = step;
    S.lg2Ms = ms;
    S.lg2P = clamp(ms / lgSlotOf(LG2_IDS, LG2_DUR, step), 0, 1);
  }

  function lg2Draw(a) {
    if (a <= 0.01) return;
    var step = S.lg2Step | 0;
    var p = S.lg2P || 0;
    var g = lg2Geo();
    var num = lgNum(), ax = lgAxis(), f = lgF();
    var B = (step === 3) ? lg2Budget() : 950;
    var maxX = lg2MaxX(B);
    var hi = Math.min(maxX, g.n);
    var i;

    /* 数直線 */
    inkPts([[g.x0, g.y], [g.x1 + W * 0.012, g.y]], {
      color: C.ink, width: Math.max(1.2, 1.4 * f), jitter: 0.2, seed: 601, alpha: a
    });
    inkPts([[g.x1 + W * 0.012, g.y], [g.x1 + W * 0.012 - 7, g.y - 5],
      [g.x1 + W * 0.012 - 7, g.y + 5], [g.x1 + W * 0.012, g.y]], {
      color: C.ink, width: Math.max(1.2, 1.5 * f), jitter: 0.1, seed: 602, alpha: a
    });
    for (i = 0; i <= g.n; i++) {
      var tx = g.xOf(i);
      inkPts([[tx, g.y - H * 0.008], [tx, g.y + H * 0.008]], {
        color: C.ink, width: 1.1, jitter: 0.1, seed: 610 + i, alpha: a * 0.6
      });
      text(String(i), tx, g.y + num * 1.45, {
        size: ax, color: C.light, alpha: a, maxWidth: W * 0.06
      });
    }
    text('冊数 x', g.x1, g.y + num * 2.9, {
      size: ax, align: 'right', color: C.light, alpha: a, maxWidth: W * 0.2
    });

    /* 条件バー */
    var bars = [];
    if (step === 2) {
      bars.push({ v0: 3, v1: 9, dir: 'right', color: C.indigo, label: 'x ≥ 3（最低3冊）', seed: 620 });
      bars.push({ v0: 0, v1: 5, dir: 'left', color: C.verm, label: '予算950円：150x+200 ≤ 950 → x ≤ 5', seed: 630 });
      bars.push({
        v0: 0, v1: 4, dir: 'left', color: C.ink,
        label: g.narrow ? '重さ上限1200g（1冊300g）→ x ≤ 4' : '重さ上限1200g（1冊300g）：300x ≤ 1200 → x ≤ 4',
        seed: 640
      });
    } else {
      bars.push({ v0: 3, v1: 9, dir: 'right', color: C.indigo, label: 'x ≥ 3', seed: 620 });
      bars.push({
        v0: 0, v1: Math.max(0, hi), dir: 'left', color: C.verm,
        label: '150x+200 ≤ ' + B + ' → x ≤ ' + lgNumStr(Math.max(0, maxX)), seed: 630
      });
    }
    var ys = [];
    for (i = 0; i < bars.length; i++) ys.push(g.y - H * (0.055 + i * 0.078));

    for (i = 0; i < bars.length; i++) {
      var br = bars[i];
      var rev;
      if (step === 0) rev = lgCue(p, 0.06 + i * 0.30, 0.34 + i * 0.30);
      else if (step === 2) rev = lgCue(p, 0.05 + i * 0.20, 0.22 + i * 0.20);
      else rev = 1;
      if (rev <= 0.01) continue;
      var vEnd = (br.dir === 'right') ? br.v0 + (br.v1 - br.v0) * rev : br.v1 * rev;
      lg2Bar(g, (br.dir === 'right') ? br.v0 : 0, vEnd, br.dir, ys[i], br.color,
        a * clamp(rev * 1.3, 0, 1), br.seed);
      if (rev > 0.3) {
        text(br.label, (g.narrow ? W * 0.5 : (g.xOf(br.v0) + g.xOf(br.v1)) / 2),
          ys[i] - num * 0.95, {
            size: g.narrow ? ax : ax + 0.6, alpha: a * rev, color: br.color, weight: 700,
            maxWidth: W * (g.narrow ? 0.92 : 0.62)
          });
      }
    }

    /* 重なり区間のハッチ（step === 2 は 3本目の条件 x ≤ 4 も反映する） */
    var lo = 3, ovA;
    var effHi = (step === 2) ? Math.min(hi, 4) : hi;
    if (step === 0) ovA = lgCue(p, 0.62, 0.86);
    else if (step === 1) ovA = lgCue(p, 0.05, 0.30);
    else if (step === 2) ovA = lgCue(p, 0.66, 0.84);
    else ovA = 1;
    var hasSol = (effHi >= lo - 1e-9);
    if (ovA > 0.02 && hasSol) {
      var poly = [
        [g.xOf(lo), ys[ys.length - 1] - num * 0.6],
        [g.xOf(effHi), ys[ys.length - 1] - num * 0.6],
        [g.xOf(effHi), g.y + num * 0.4],
        [g.xOf(lo), g.y + num * 0.4]
      ];
      hatchPoly(poly, { verm: true, alpha: a * ovA * 0.9, stroke: C.verm, width: 1 });
    }

    /* 整数解のバッジ（step === 2 は上限4で絞り込む） */
    var showDots = (step !== 0) ? ovA : 0;
    if (showDots > 0.05) {
      var sol = (step === 2) ? [3, 4] : lg2Ints(B);
      var by = g.y + num * (g.narrow ? 2.9 : 3.0);
      if (sol.length === 0) {
        text('条件を満たす解なし', W * 0.5, by, {
          size: num, color: C.verm, weight: 700, alpha: a * showDots, maxWidth: W * 0.9
        });
      } else {
        var gap = Math.min(W * 0.10, 44);
        var cxs = (W - gap * (sol.length - 1)) / 2;
        for (i = 0; i < sol.length; i++) {
          var bx = cxs + i * gap;
          ctx.save();
          ctx.globalAlpha = a * showDots;
          ctx.beginPath();
          ctx.arc(bx, by, Math.max(9, num * 0.86), 0, TAU2);
          ctx.fillStyle = '#FBF9F2';
          ctx.fill();
          ctx.strokeStyle = C.verm;
          ctx.lineWidth = Math.max(1.2, 1.6 * f);
          ctx.stroke();
          ctx.restore();
          text(String(sol[i]), bx, by, {
            size: num, weight: 700, color: C.verm, alpha: a * showDots, maxWidth: gap * 0.9
          });
        }
        text(sol.join(' ・ ') + ' 冊 が買える', W * 0.5, by + num * 1.7, {
          size: num, alpha: a * showDots * (g.narrow ? 0 : 1), weight: 700, maxWidth: W * 0.92
        });
      }
    }
    if (step === 3 && !hasSol) {
      text('予算が足りず、条件を満たす解なし！', W * 0.5,
        Math.max(g.narrow ? 48 : 98, g.y - H * 0.24), {
          size: num, color: C.verm, weight: 700, alpha: a, maxWidth: W * 0.92
        });
    }

    /* 見出し・前提条件バッジ・注記（全4ステップ・狭幅含む常設） */
    var headY = g.narrow ? H * 0.025 : H * 0.042;
    lg2CondBadge(a, B, step === 3);
    if (step === 0) {
      lgValueStrip(['「以上」と「以下」を、数直線と不等式で表す'], a * 0.92, headY);
      lgCaption(['「以上」と「以下」を式にしたものが不等式'], a * lgCue(p, 0.70, 0.92),
        g.bot - num * 1.1);
    } else if (step === 1) {
      lgValueStrip(['重なった区間だけが、すべての条件を満たす'], a * 0.92, headY);
      lgCaption(['「以上」と「以下」の重なりが答え'], a * 0.9, g.bot - num * 1.1);
    } else if (step === 2) {
      lgValueStrip(['条件が3つでも、重なりを順に取れば絞れる'], a * 0.92, headY);
      lgCaption(['3 ≤ x ≤ 4 → 3・4 冊'], a * lgCue(p, 0.74, 0.94), g.bot - num * 1.1, C.verm);
    } else {
      lgValueStrip(['予算 B = ' + B + ' 円'], a * 0.92, headY);
      lgCaption([hasSol ? '予算を小さくすると、買える冊数が減る' : '予算が足りず、買える冊数はゼロ'],
        a * (g.narrow ? 0 : 1), g.bot - num * 1.1, hasSol ? C.ink : C.verm);
    }
  }

  /* ================================================================== */
  /* Scene 3：「正しい」を確かめる反例と対偶（包含図）                     */
  /* ================================================================== */
  function lg3Geo() {
    var narrow = W < 620;
    return {
      narrow: narrow,
      cx: W * 0.50,
      cy: H * (narrow ? 0.50 : 0.54),
      R: Math.min(W * (narrow ? 0.27 : 0.17), H * (narrow ? 0.24 : 0.27))
    };
  }

  function lg3Enter(step) {
    lgEnter(3);
    lg3Reset();
    S.lg3Step = step;
    S.lg3P = 0;
  }
  function lg3Tick(step, ms) {
    S.lg3Step = step;
    S.lg3Ms = ms;
    S.lg3P = clamp(ms / lgSlotOf(LG3_IDS, LG3_DUR, step), 0, 1);
  }

  function lg3Circles(a) {
    var step = S.lg3Step | 0;
    var p = S.lg3P || 0;
    var g = lg3Geo();
    var num = lgNum(), ax = lgAxis(), f = lgF();
    var R = g.R;
    var innerR = R * 0.42;
    var icx = g.cx - R * 0.12, icy = g.cy + R * 0.10;
    var rev = lgCue(p, 0.02, 0.30);
    var names = lgCue(p, 0.24, 0.44);
    var extra = lgCue(p, 0.42, 0.66);
    var badge = lgCue(p, 0.62, 0.88);

    /* 対偶：具体例「正方形／長方形」のまま、外側を1色ずつ段階的に塗る */
    if (step === 2) {
      var box = { x0: g.cx - R * 1.55, y0: g.cy - R * 1.40, w: R * 3.1, h: R * 2.8 };
      /* 1段階目：赤＝長方形でない（一番外側） */
      var oa = lgCue(p, 0.16, 0.40);
      /* 2段階目：青＝正方形でない（正方形の外側ぜんぶ） */
      var ia = lgCue(p, 0.44, 0.68);
      ctx.save();
      lgClipNotCircle(icx, icy, innerR, box);
      lgHatchBox(box, a * ia * 0.55, false);
      ctx.restore();
      ctx.save();
      lgClipNotCircle(g.cx, g.cy, R, box);
      lgHatchBox(box, a * oa, true);
      ctx.restore();
    }

    lgCircle(g.cx, g.cy, R, a * rev, 701);
    lgCircle(icx, icy, innerR, a * rev, 711);

    /* 名前（対偶も具体例のまま「正方形」「長方形」で説明する） */
    var outerName = (step === 1) ? '偶数' : '長方形';
    var innerName = (step === 1) ? '4の倍数' : '正方形';
    text(outerName, g.cx, g.cy - R * 0.60, {
      size: g.narrow ? num : num + 1, weight: 700, alpha: a * names, maxWidth: R * 1.5
    });
    text(innerName, icx, g.narrow ? (icy + innerR + ax * 1.05) : icy, {
      size: ax + 1, weight: 700, alpha: a * names, maxWidth: innerR * 2.2
    });

    if (step === 0) {
      /* 内側が外側にすっぽり入る＝真 */
      var ma = lgCue(p, 0.36, 0.58);
      if (ma > 0.01) {
        lgDot(icx + innerR * 0.72, icy - innerR * 0.72, Math.max(2.6, 3.4 * f), C.verm, a * ma);
      }
      if (badge > 0.01) {
        pill(['正方形ならば長方形 → 真'], W * 0.5, H * 0.885, {
          size: num, alpha: a * badge, maxW: W * 0.9, border: 'rgba(43,91,132,.4)'
        });
      }
      lgValueStrip(['内側の丸が外側にすっぽり入れば「真」'], a * 0.92, H * 0.055);
    } else if (step === 1) {
      /* 反例：偶数の中、4の倍数の外にある 6 */
      var bx = g.cx - R * 0.62, by = g.cy - R * 0.46;
      var pa = lgCue(p, 0.40, 0.58);
      if (pa > 0.01) {
        lgDot(bx, by, Math.max(3.4, 4.6 * f), C.verm, a * pa);
        text('6', bx - num * 0.9, by - num * 0.7, {
          size: num, color: C.verm, weight: 700, alpha: a * pa, maxWidth: W * 0.2
        });
        if (!g.narrow) {
          text('反例', bx + num * 1.3, by + num * 0.2, {
            size: ax, color: C.verm, alpha: a * pa, maxWidth: W * 0.2
          });
        }
      }
      if (badge > 0.01) {
        pill(['反例が1つでもあれば → 偽'], W * 0.5, H * 0.885, {
          size: num, alpha: a * badge, maxW: W * 0.9, border: 'rgba(217,78,65,.45)'
        });
      }
      lgValueStrip(['「偶数ならば4の倍数」は正しい？'], a * 0.92, H * 0.055);
    } else {
      if (badge > 0.01) {
        pill(['赤「長方形でない」は、青「正方形でない」にすっぽり入る → 真偽一致！'], W * 0.5, H * 0.885, {
          size: g.narrow ? ax : num, alpha: a * badge, maxW: W * 0.94, border: 'rgba(217,78,65,.45)'
        });
      }
      lgValueStrip(['対偶（両方否定して逆）：「長方形でない ならば 正方形でない」'], a * 0.92, H * 0.055);
      if (!g.narrow) {
        text('赤：長方形でない', g.cx - R * 1.48, g.cy - R * 1.15, {
          size: ax, align: 'left', weight: 700, alpha: a * lgCue(p, 0.20, 0.38), color: C.verm, maxWidth: W * 0.3
        });
        text('青：正方形でない', g.cx + R * 1.48, g.cy - R * 1.15, {
          size: ax, align: 'right', weight: 700, alpha: a * lgCue(p, 0.46, 0.66), color: C.indigo, maxWidth: W * 0.3
        });
      }
    }
  }

  function lg3Table(a) {
    var p = S.lg3P || 0;
    var narrow = W < 620;
    var num = lgNum(), ax = lgAxis(), f = lgF();
    var rows = [
      { k: '命題', sub: '元の文', s: '偶数 → 4の倍数', t: '偽' },
      { k: '逆', sub: '矢印を逆に', s: '4の倍数 → 偶数', t: '真' },
      { k: '裏', sub: '両方否定', s: '偶数でない → 4の倍数でない', t: '真' },
      { k: '対偶', sub: '否定して逆', s: '4の倍数でない → 偶数でない', t: '偽' }
    ];
    var x0 = W * 0.06;
    var w = Math.min(W * 0.88, lgRight() - x0);
    var top = H * 0.20;
    var rowH = Math.min(H * 0.135, (H * 0.78 - top) / 4);
    var i;

    lgHeading(['「ならば」の4つの形と真偽'], a, H * 0.045);

    for (i = 0; i < rows.length; i++) {
      var on = lgCue(p, 0.05 + i * 0.19, 0.12 + i * 0.19);
      if (on <= 0.01) continue;
      var y = top + i * rowH;
      ctx.save();
      ctx.globalAlpha = a * (0.25 + 0.75 * on);
      ctx.fillStyle = '#FBF9F2';
      roundRectPath(x0, y + rowH * 0.08, w, rowH * 0.84, Math.min(8, rowH * 0.2));
      ctx.fill();
      ctx.strokeStyle = (i === 3) ? 'rgba(217,78,65,.45)' : 'rgba(34,34,34,.14)';
      ctx.lineWidth = Math.max(1, 1.1 * f);
      ctx.stroke();
      ctx.restore();
      text(rows[i].k, x0 + w * 0.11, y + rowH * (narrow ? 0.5 : 0.36), {
        size: ax + 1, weight: 700, color: (i === 3) ? C.verm : C.indigo,
        alpha: a * on, maxWidth: w * 0.18
      });
      if (!narrow) {
        text(rows[i].sub, x0 + w * 0.11, y + rowH * 0.68, {
          size: Math.max(11, ax * 0.92), color: C.light,
          alpha: a * on * 0.92, maxWidth: w * 0.18
        });
      }
      text(rows[i].s, x0 + w * 0.23, y + rowH * 0.5, {
        size: narrow ? ax + 0.6 : num, align: 'left', alpha: a * on, maxWidth: w * 0.60
      });
      text(rows[i].t, x0 + w * 0.92, y + rowH * 0.5, {
        size: num, weight: 700, align: 'right',
        color: rows[i].t === '真' ? C.indigo : C.verm, alpha: a * on, maxWidth: w * 0.14
      });
    }

    /* 真偽が一致するペア（命題と対偶／逆と裏） */
    var pairA = lgCue(p, 0.88, 0.98);
    if (pairA > 0.01) {
      text('真偽がそろうのは「命題と対偶」「逆と裏」のペアだけ', W * 0.5,
        Math.min(H * 0.93, top + 4 * rowH + num * 1.1), {
          size: num, weight: 700, alpha: a * pairA, color: C.verm, maxWidth: W * 0.94
        });
    }
  }

  function lg3Draw(a) {
    if (a <= 0.01) return;
    if ((S.lg3Step | 0) === 3) lg3Table(a);
    else lg3Circles(a);
  }

  /* ================================================================== */
  /* Scene 4：0と1の回路が「足し算」を生む（半加算器）                    */
  /* ================================================================== */
  function lg4Geo() {
    var narrow = W < 620;
    var rs = sliderReserve();
    var bot = H - Math.max(0, rs);
    var g = { narrow: narrow, rs: rs, bot: bot };
    if (narrow) {
      g.circuit = { x0: W * 0.05, x1: W * 0.95, y0: H * 0.13, y1: H * 0.44 };
      g.table = { x0: W * 0.08, x1: W * 0.80, y0: H * 0.46, y1: H * 0.92 };
    } else {
      g.circuit = { x0: W * 0.04, x1: W * 0.55, y0: H * 0.18, y1: H * 0.80 };
      g.table = { x0: W * 0.61, x1: Math.min(W * 0.94, lgRight()), y0: H * 0.26, y1: H * 0.78 };
    }
    return g;
  }

  /* 論理ゲート（AND / XOR）のシンボル */
  function lg4Gate(x, y, w, h, kind, alpha, color) {
    if (alpha <= 0.01) return;
    var hh = h / 2, wb = w * 0.38, pts = [], i, t;
    var col = color || C.ink;
    pts.push([x, y - hh]);
    pts.push([x + wb, y - hh]);
    for (i = 1; i <= 10; i++) {
      t = -Math.PI / 2 + Math.PI * i / 10;
      pts.push([x + wb + Math.cos(t) * hh * 0.92, y + Math.sin(t) * hh]);
    }
    pts.push([x, y + hh]);
    pts.push([x, y - hh]);
    inkPts(pts, { color: col, width: lgLineW(), jitter: 0.25, seed: 801, alpha: alpha });
    if (kind === 'xor') {
      var arc = [];
      for (i = 0; i <= 10; i++) {
        t = -Math.PI / 2 + Math.PI * i / 10;
        arc.push([x - w * 0.10 + Math.cos(t) * hh * 0.34, y + Math.sin(t) * hh]);
      }
      inkPts(arc, { color: col, width: lgLineW(), jitter: 0.2, seed: 802, alpha: alpha });
    }
  }

  function lg4Lamp(x, y, r, on, alpha, f) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha * (on ? 1 : 0.45);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU2);
    if (on) {
      ctx.fillStyle = C.verm;
      ctx.fill();
    }
    ctx.strokeStyle = on ? C.verm : C.light;
    ctx.lineWidth = Math.max(1.2, 1.6 * f);
    ctx.stroke();
    ctx.restore();
    text(on ? '1' : '0', x, y, {
      size: Math.max(10, r * 1.1), weight: 700,
      color: on ? '#FBF9F2' : C.light, alpha: alpha
    });
  }

  function lg4Wire(pts, on, a, seed) {
    inkPts(pts, {
      color: on ? C.verm : C.light,
      width: Math.max(1.4, (on ? 2.2 : 1.5) * lgF()),
      jitter: 0.2, seed: seed, alpha: a * (on ? 1 : 0.65)
    });
  }

  function lg4Circuit(box, A, B, a) {
    var f = lgF(), num = lgNum();
    var bw = box.x1 - box.x0, bh = box.y1 - box.y0;
    var cy = box.y0 + bh / 2;
    var yA = cy - bh * 0.24, yB = cy + bh * 0.22;
    var gw = Math.min(bw * 0.26, bh * 0.34);
    var gh = gw * 1.02;
    var gx = box.x0 + bw * 0.34;
    var yX = cy - bh * 0.24, yAnd = cy + bh * 0.22;
    var sum = A ^ B, carry = A & B;
    var lx = box.x0 + bw * 0.78;
    var nodeX = box.x0 + bw * 0.04;
    var i;

    /* 入力ノード */
    var inputs = [['A', yA, A], ['B', yB, B]];
    for (i = 0; i < 2; i++) {
      lgDot(nodeX, inputs[i][1], Math.max(5, 6.5 * f), inputs[i][2] ? C.verm : C.light, a);
      text(inputs[i][0], nodeX - num * 0.9, inputs[i][1], {
        size: num, weight: 700, align: 'right', alpha: a, maxWidth: W * 0.12
      });
      text(inputs[i][2] ? '1' : '0', nodeX, inputs[i][1] + num * 1.35, {
        size: lgAxis(), color: inputs[i][2] ? C.verm : C.light, alpha: a, maxWidth: W * 0.1
      });
    }

    /* 配線（A は上寄り、B は下寄りに分岐） */
    var xSplitA = box.x0 + bw * 0.13;
    var xSplitB = box.x0 + bw * 0.21;
    lg4Wire([[nodeX, yA], [xSplitA, yA]], A, a, 831);
    lg4Wire([[nodeX, yB], [xSplitB, yB]], B, a, 832);
    lg4Wire([[xSplitA, yA], [xSplitA, yX - gh * 0.24], [gx, yX - gh * 0.24]], A, a, 833);
    lg4Wire([[xSplitA, yA], [xSplitA, yAnd - gh * 0.24], [gx, yAnd - gh * 0.24]], A, a, 834);
    lg4Wire([[xSplitB, yB], [xSplitB, yX + gh * 0.24], [gx, yX + gh * 0.24]], B, a, 835);
    lg4Wire([[xSplitB, yB], [xSplitB, yAnd + gh * 0.24], [gx, yAnd + gh * 0.24]], B, a, 836);

    /* ゲート */
    lg4Gate(gx, yX, gw, gh, 'xor', a, C.ink);
    lg4Gate(gx, yAnd, gw, gh, 'and', a, C.ink);
    var narrowC = W < 620;
    /* ゲート名は左側へ（上に置くと隣のゲートに重なる） */
    text('XOR', gx - num * 0.45, yX, {
      size: narrowC ? Math.max(9, gh * 0.5) : lgAxis(), align: 'right',
      color: C.light, alpha: a, maxWidth: gw
    });
    text('AND', gx - num * 0.45, yAnd, {
      size: narrowC ? Math.max(9, gh * 0.5) : lgAxis(), align: 'right',
      color: C.light, alpha: a, maxWidth: gw
    });

    /* 出力配線と電球 */
    lg4Wire([[gx + gw * 0.94, yX], [lx - gh * 0.42, yX]], sum, a, 841);
    lg4Wire([[gx + gw * 0.94, yAnd], [lx - gh * 0.42, yAnd]], carry, a, 842);
    lg4Lamp(lx, yX, Math.max(8, gh * 0.34), sum, a, f);
    lg4Lamp(lx, yAnd, Math.max(8, gh * 0.34), carry, a, f);
    text('S（1の位）', lx + Math.max(8, gh * 0.34) + num * 0.4, yX, {
      size: lgAxis(), align: 'left', alpha: a, maxWidth: W * 0.16
    });
    text('C（2の位）', lx + Math.max(8, gh * 0.34) + num * 0.4, yAnd, {
      size: lgAxis(), align: 'left', alpha: a, maxWidth: W * 0.16
    });
  }

  function lg4Table(box, cur, a, big) {
    var rows = [[0, 0, 0, 0], [0, 1, 1, 0], [1, 0, 1, 0], [1, 1, 0, 1]];
    var bw = box.x1 - box.x0;
    var narrow = W < 620;
    var units = narrow ? 4.6 : 5;
    var rowH = Math.min((box.y1 - box.y0) / units, narrow ? 26 : W * 0.10);
    var headH = narrow ? rowH * 0.6 : rowH;
    var top = box.y0;
    var num = Math.min(lgNum(), rowH * (narrow ? 0.62 : 0.52));
    var head = ['A', 'B', 'S', 'C'];
    var i, j;

    if (!narrow) {
      text('真理値表', box.x0 + bw / 2, top - rowH * 0.62, {
        size: lgHeadSize('真理値表') * 0.92, weight: 700, alpha: a, maxWidth: bw
      });
    }
    for (j = 0; j < 4; j++) {
      text(head[j], box.x0 + bw * (0.14 + j * 0.24), top + headH * 0.5, {
        size: Math.max(9.5, num * (narrow ? 0.82 : 0.85)), color: C.light, weight: 700,
        alpha: a, maxWidth: bw * 0.2
      });
    }
    for (i = 0; i < 4; i++) {
      var y = top + headH + rowH * i;
      var hot = (i === cur);
      if (hot) {
        ctx.save();
        ctx.globalAlpha = a * 0.14;
        ctx.fillStyle = C.verm;
        ctx.fillRect(box.x0, y, bw, rowH);
        ctx.restore();
      }
      inkPts([[box.x0, y], [box.x0 + bw, y]], {
        color: C.ink, width: 1, jitter: 0.1, seed: 860 + i, alpha: a * 0.22
      });
      var vals = rows[i];
      for (j = 0; j < 4; j++) {
        var out = (j >= 2);
        text(String(vals[j]), box.x0 + bw * (0.14 + j * 0.24), y + rowH * 0.5, {
          size: out ? num : num * 0.95,
          weight: out ? 700 : 600,
          color: out ? (vals[j] ? C.verm : C.light) : C.ink,
          alpha: a * (hot ? 1 : 0.86), maxWidth: bw * 0.2
        });
      }
    }
    var yEnd = top + headH + rowH * 4;
    inkPts([[box.x0, yEnd], [box.x0 + bw, yEnd]], {
      color: C.ink, width: 1, jitter: 0.1, seed: 869, alpha: a * 0.3
    });
    if (big && !narrow) {
      text('1の位 S ＝ 片方だけ1（XOR）', box.x0 + bw / 2, yEnd + num * 1.15, {
        size: Math.max(11, lgAxis()), alpha: a * 0.95, color: C.ink, maxWidth: bw * 1.08
      });
      text('くり上がり C ＝ 両方1（AND）', box.x0 + bw / 2, yEnd + num * 2.35, {
        size: Math.max(11, lgAxis()), alpha: a * 0.95, color: C.verm, maxWidth: bw * 1.08
      });
    }
  }

  /* ステップ0専用：AND（両方オンで光る）と XOR（片方だけオンで光る）の2つの基本ゲートを分かりやすく並べる */
  function lg4BasicGates(A, B, a) {
    var narrow = W < 620;
    var f = lgF(), num = lgNum(), ax = lgAxis();
    var x0 = W * (narrow ? 0.08 : 0.14);
    var x1 = Math.min(W * (narrow ? 0.92 : 0.86), lgRight());
    var bw = x1 - x0;
    var rows = [
      {
        kind: 'and', name: 'AND（かつ）', desc: '両方オン（1と1）のときだけ光る',
        out: A & B, yc: H * (narrow ? 0.34 : 0.36)
      },
      {
        kind: 'xor', name: 'XOR（どちらか一方）', desc: '片方だけオン（0と1／1と0）で光る',
        out: A ^ B, yc: H * (narrow ? 0.68 : 0.66)
      }
    ];
    var gw = Math.min(bw * 0.18, H * 0.17);
    var gh = gw * 0.92;
    var gx = x0 + bw * 0.34;
    var nodeX = x0 + bw * 0.10;
    var lampX = x0 + bw * 0.64;
    var i;
    for (i = 0; i < 2; i++) {
      var r = rows[i];
      var yA = r.yc - gh * 0.28, yB = r.yc + gh * 0.28;
      /* タイトル */
      text(r.name, x0 + bw * 0.5, r.yc - gh * 0.88, {
        size: num, weight: 700, color: i === 0 ? C.indigo : C.verm, alpha: a, maxWidth: bw
      });
      /* 入力 A, B */
      lgDot(nodeX, yA, Math.max(4.5, 5.8 * f), A ? C.verm : C.light, a);
      lgDot(nodeX, yB, Math.max(4.5, 5.8 * f), B ? C.verm : C.light, a);
      text('A=' + A, nodeX - num * 0.8, yA, {
        size: ax, align: 'right', weight: 700, color: A ? C.verm : C.light, alpha: a, maxWidth: bw * 0.18
      });
      text('B=' + B, nodeX - num * 0.8, yB, {
        size: ax, align: 'right', weight: 700, color: B ? C.verm : C.light, alpha: a, maxWidth: bw * 0.18
      });
      lg4Wire([[nodeX, yA], [gx, yA]], A, a, 870 + i * 10);
      lg4Wire([[nodeX, yB], [gx, yB]], B, a, 871 + i * 10);
      /* ゲート */
      lg4Gate(gx, r.yc, gw, gh, r.kind, a, C.ink);
      /* 出力配線とランプ */
      lg4Wire([[gx + gw * 0.92, r.yc], [lampX - gh * 0.38, r.yc]], r.out, a, 872 + i * 10);
      lg4Lamp(lampX, r.yc, Math.max(9, gh * 0.36), r.out, a, f);
      text(r.out ? 'ON（光る）' : 'OFF', lampX + Math.max(10, gh * 0.42) + ax * 0.4, r.yc, {
        size: ax, align: 'left', weight: 700, color: r.out ? C.verm : C.light, alpha: a,
        maxWidth: Math.max(40, x1 - lampX - gh * 0.45)
      });
      text(r.desc, x0 + bw * 0.5, r.yc + gh * 0.86, {
        size: ax, color: C.light, alpha: a * 0.95, maxWidth: bw
      });
    }
  }

  function lg4Enter(step) {
    lgEnter(4);
    lg4Reset();
    S.lg4Step = step;
    S.lg4P = 0;
  }
  function lg4Tick(step, ms) {
    S.lg4Step = step;
    S.lg4Ms = ms;
    S.lg4P = clamp(ms / lgSlotOf(LG4_IDS, LG4_DUR, step), 0, 1);
  }

  function lg4Draw(a) {
    if (a <= 0.01) return;
    var step = S.lg4Step | 0;
    var p = S.lg4P || 0;
    var g = lg4Geo();
    var num = lgNum(), ax = lgAxis();
    var sel, A, B;
    if (step === 3) {
      sel = clamp(Math.round(S.lgaS || 0), 0, 3);
    } else if (step === 2) {
      sel = Math.min(3, Math.floor(p * 4.4));
    } else if (step === 1) {
      sel = 3;
    } else {
      sel = Math.floor(p * 4.2) % 4;
    }
    var seq = [[0, 0], [0, 1], [1, 0], [1, 1]];
    A = seq[sel][0];
    B = seq[sel][1];
    var reveal = (step === 0) ? 1 : lgCue(p, 0.02, 0.22);

    if (step === 0) {
      lgValueStrip(['基本の2つのゲート：AND（両方オン）と XOR（片方だけオン）'], a * 0.92, H * 0.055);
      lg4BasicGates(A, B, a);
      text('いまの入力：A = ' + A + ' ／ B = ' + B, W * 0.5, H * 0.91, {
        size: num, weight: 700, alpha: a * 0.92, color: C.ink, maxWidth: W * 0.94
      });
    } else {
      lg4Circuit(g.circuit, A, B, a * reveal);
      var showTable = lgCue(p, step === 1 ? 0.30 : 0.06, step === 1 ? 0.55 : 0.24);
      if (showTable > 0.01) lg4Table(g.table, sel, a * showTable, step === 2);
      if (step === 1) {
        lgValueStrip(['2進法の 1 + 1 ＝ 10：ANDがくり上がり、XORが1の位'], a * 0.92, H * 0.055);
        lgCaption(['両方1で光る AND＝2の位 ／ 片方だけで光る XOR＝1の位'], a * lgCue(p, 0.35, 0.60),
          g.bot - num * 0.9, C.verm);
      } else if (step === 2) {
        lgValueStrip(['入力4通り × 出力を、漏れなく並べる（真理値表）'], a * 0.92, H * 0.055);
      } else {
        lgValueStrip(['入力 ' + A + ' と ' + B + ' ／ 和 ' + (A ^ B) + '・くり上がり ' + (A & B)],
          a * 0.92, H * 0.055);
        lgCaption([A + ' + ' + B + ' = (' + (A & B) + '' + (A ^ B) + ')₂ = ' + (A + B)],
          a, g.bot - num * 0.9, C.verm);
      }
    }
  }

  /* ================================================================== */
  /* Scene 5：条件を整理し、ミスを防ぐ                                    */
  /* ================================================================== */
  function lg5Geo() {
    var narrow = W < 620;
    var rs = sliderReserve();
    var bot = H - Math.max(0, rs);
    return {
      narrow: narrow, bot: bot,
      cx: W * (narrow ? 0.50 : 0.30),
      cy: H * (narrow ? 0.38 : 0.48),
      r: Math.min(W * (narrow ? 0.24 : 0.125), H * (narrow ? 0.16 : 0.22))
    };
  }

  function lg5Enter(step) {
    lgEnter(5);
    lg5Reset();
    S.lg5Step = step;
    S.lg5P = 0;
  }
  function lg5Tick(step, ms) {
    S.lg5Step = step;
    S.lg5Ms = ms;
    S.lg5P = clamp(ms / lgSlotOf(LG5_IDS, LG5_DUR, step), 0, 1);
  }

  /* ド・モルガン：A∪B の外側を塗る */
  function lg5Demorgan(a) {
    var p = S.lg5P || 0;
    var g = lg5Geo();
    var num = lgNum(), ax = lgAxis();
    var r = g.r;
    var sep = r * 1.0;
    var cxA = g.cx - sep / 2, cxB = g.cx + sep / 2;
    var rev = lgCue(p, 0.02, 0.24);
    var fill = lgCue(p, 0.18, 0.42);
    var cards = lgCue(p, 0.44, 0.72);
    var box = { x0: cxA - r * 1.2, y0: g.cy - r * 1.2, w: sep + r * 2.4, h: r * 2.4 };

    ctx.save();
    lgClipNotCircle(cxA, g.cy, r, box);
    lgClipNotCircle(cxB, g.cy, r, box);
    lgHatchBox(box, a * fill, true);
    ctx.restore();

    lgCircle(cxA, g.cy, r, a * rev, 901);
    lgCircle(cxB, g.cy, r, a * rev, 911);
    text('雨', cxA, g.cy, { size: num, weight: 700, alpha: a * rev, maxWidth: r * 1.2 });
    text('強風', cxB, g.cy, { size: num, weight: 700, alpha: a * rev, maxWidth: r * 1.2 });

    /* 式カード（日本語カード主役・PC は右側、狭幅は図の下） */
    var cardX = g.narrow ? W * 0.5 : W * 0.72;
    var cardY = g.narrow ? H * 0.655 : H * 0.34;
    if (cards > 0.01) {
      pill(['「雨 または 強風」でない'], cardX, cardY, {
        size: num, alpha: a * cards, maxW: W * (g.narrow ? 0.9 : 0.42), border: 'rgba(34,34,34,.22)'
      });
      pill(['＝「雨でない かつ 強風でない」'], cardX,
        g.narrow ? H * 0.815 : cardY + num * 3.0, {
          size: num, alpha: a * cards, maxW: W * (g.narrow ? 0.9 : 0.44),
          border: 'rgba(217,78,65,.45)', color: C.verm
        });
    }
    lgValueStrip(['赤く塗った外側が「でない」（雨も強風もない領域）'], a * 0.92, H * 0.055);

    var eqA = lgCue(p, 0.72, 0.92);
    if (eqA > 0.01) {
      text('「または」を否定すると「かつ」に変わる（ド・モルガンの法則）',
        g.narrow ? W * 0.5 : cardX, g.narrow ? H * 0.945 : cardY + num * 6.0, {
          size: ax + 0.5, weight: 700, alpha: a * eqA, color: C.indigo,
          maxWidth: W * (g.narrow ? 0.94 : 0.46)
        });
    }
  }

  /* 境界値テスト：0冊 / 5冊 / 6冊 */
  function lg5Test(a) {
    var p = S.lg5P || 0;
    var g = lg5Geo();
    var num = lgNum(), ax = lgAxis(), f = lgF();
    var cards = [
      { n: 0, calc: '150×0+200 = 200 円', ok: false, why: '最低3冊に足りない' },
      { n: 5, calc: '150×5+200 = 950 円', ok: true, why: 'ギリギリOK（上限ちょうど）' },
      { n: 6, calc: '150×6+200 = 1,100 円', ok: false, why: '1つ超えてNG（150円超過）' }
    ];
    var i;
    var cols = 3;
    var gapX = W * (g.narrow ? 0.02 : 0.03);
    var areaW = Math.min(W * (g.narrow ? 0.94 : 0.90), lgRight() - W * 0.04);
    var cw = (areaW - gapX * 2) / cols;
    var ch = g.narrow ? Math.min(H * 0.44, 126) : Math.min(H * 0.38, 200);
    var y0 = g.narrow ? H * 0.27 : (H - ch) / 2;
    var gapY = 0;
    var x0 = (W - (cw * cols + gapX * (cols - 1))) / 2;

    for (i = 0; i < 3; i++) {
      var on = lgCue(p, 0.06 + i * 0.24, 0.14 + i * 0.24);
      if (on <= 0.01) continue;
      var cx = x0 + (i % cols) * (cw + gapX);
      var cy = y0 + Math.floor(i / cols) * (ch + gapY);
      var cd = cards[i];
      ctx.save();
      ctx.globalAlpha = a * (0.35 + 0.65 * on);
      ctx.fillStyle = '#FBF9F2';
      roundRectPath(cx, cy, cw, ch, Math.min(10, ch * 0.12));
      ctx.fill();
      ctx.strokeStyle = cd.ok ? 'rgba(43,91,132,.35)' : 'rgba(217,78,65,.45)';
      ctx.lineWidth = Math.max(1, 1.1 * f);
      ctx.stroke();
      ctx.restore();
      text(cd.n + ' 冊', cx + cw / 2, cy + ch * 0.24, {
        size: num + 1, weight: 700, alpha: a * on, maxWidth: cw * 0.9
      });
      text(cd.calc, cx + cw / 2, cy + ch * 0.50, {
        size: Math.max(9.5, ax), alpha: a * on, maxWidth: cw * 0.92
      });
      text(cd.why, cx + cw / 2, cy + ch * 0.70, {
        size: Math.max(9.5, ax), color: cd.ok ? C.indigo : C.verm,
        alpha: a * on, maxWidth: cw * 0.92
      });
      var by = cy + ch * 0.87;
      var rr = Math.max(9, ch * 0.10);
      ctx.save();
      ctx.globalAlpha = a * on;
      ctx.beginPath();
      ctx.arc(cx + cw / 2, by, rr, 0, TAU2);
      ctx.fillStyle = cd.ok ? C.indigo : C.verm;
      ctx.fill();
      ctx.restore();
      text(cd.ok ? 'OK' : 'NG', cx + cw / 2, by, {
        size: Math.max(9.5, rr * 0.95), weight: 700, color: '#FBF9F2',
        alpha: a * on, maxWidth: rr * 2
      });
    }

    /* 5冊と6冊の境界に「≤ と ＜ の書き間違いを検出」を添える */
    var boundA = lgCue(p, 0.58, 0.78);
    if (boundA > 0.01) {
      var bx = x0 + 2 * cw + 1.5 * gapX;
      inkPts([[bx, y0 - ax * 0.6], [bx, y0 + ch + ax * 0.6]], {
        color: C.verm, width: Math.max(1.4, 1.8 * f), dash: [5, 4], jitter: 0.1, seed: 940, alpha: a * boundA * 0.9
      });
      var bLabelY = Math.min(g.bot - num * 2.5, y0 + ch + ax * (g.narrow ? 1.5 : 1.9));
      pill(['5と6の境目：≤ と ＜ の書き間違いを検出'], g.narrow ? W * 0.5 : Math.min(bx, W * 0.68), bLabelY, {
        size: g.narrow ? ax : ax + 0.5, alpha: a * boundA, color: C.verm,
        maxW: W * (g.narrow ? 0.92 : 0.56), border: 'rgba(217,78,65,.45)'
      });
    }

    lgValueStrip([
      '境目の3点（0冊・ギリギリOKの5冊・1つ超えたNGの6冊）を試す',
      { text: '前提：予算950円（1冊150円＋送料200円）・最低3冊', size: ax, color: C.indigo }
    ], a * 0.92, H * 0.042);
    text('条件が切り替わる「境目」はミスが起きやすい → 端の数で必ずテストする', W * 0.5, g.bot - num * 0.9, {
      size: ax + 0.6, alpha: a * lgCue(p, 0.78, 0.96), maxWidth: W * 0.94
    });
  }

  /* 自動ブレーキの判定ツリー */
  function lg5Auto(a) {
    var p = S.lg5P || 0;
    var g = lg5Geo();
    var num = lgNum(), ax = lgAxis(), f = lgF();
    var conds = ['障害物あり', '速度 10km/h 以上', 'ブレーキ未操作'];
    var top = H * 0.17;
    var botY = Math.min(g.bot - num * 2.2, H * 0.84);
    var span = botY - top;
    var bh = g.narrow ? H * 0.13 : Math.min(span / 4.4, H * 0.125);
    var bw = Math.min(W * 0.62, 330);
    var cx = W * 0.5;
    var i;

    for (i = 0; i < 3; i++) {
      var on = lgCue(p, 0.05 + i * 0.22, 0.14 + i * 0.22);
      if (on <= 0.01) continue;
      var y = top + i * (bh * 1.42);
      ctx.save();
      ctx.globalAlpha = a * (0.4 + 0.6 * on);
      ctx.fillStyle = '#FBF9F2';
      roundRectPath(cx - bw / 2, y, bw, bh, Math.min(10, bh * 0.3));
      ctx.fill();
      ctx.strokeStyle = 'rgba(34,34,34,.2)';
      ctx.lineWidth = Math.max(1, 1.1 * f);
      ctx.stroke();
      ctx.restore();
      text(conds[i] + ' ?', cx, y + bh * 0.5, {
        size: Math.min(num, bh * 0.42), weight: 700, alpha: a * on, maxWidth: bw * 0.9
      });
      var ay0 = y + bh, ay1 = y + bh * 1.40;
      lineWithArrow(cx, ay0, cx, ay1, C.verm, Math.max(1.2, 1.6 * f), a * on);
      if (bh > 42) {
        text('はい', cx + num * 1.6, (ay0 + ay1) / 2, {
          size: ax, color: C.verm, alpha: a * on, maxWidth: W * 0.2
        });
      }
    }

    /* 結論 */
    var fin = lgCue(p, 0.72, 0.90);
    if (fin > 0.01) {
      var fy = top + 3 * (bh * 1.42);
      var fy2 = Math.min(fy + bh * 1.05, g.bot - num * 0.6);
      ctx.save();
      ctx.globalAlpha = a * fin;
      ctx.fillStyle = 'rgba(217,78,65,.14)';
      roundRectPath(cx - bw / 2, fy, bw, fy2 - fy, Math.min(10, bh * 0.3));
      ctx.fill();
      ctx.strokeStyle = 'rgba(217,78,65,.55)';
      ctx.lineWidth = Math.max(1.2, 1.6 * f);
      ctx.stroke();
      ctx.restore();
      text('自動ブレーキ 作動', cx, (fy + fy2) / 2, {
        size: Math.min(num + 1, bh * 0.44), weight: 700, color: C.verm,
        alpha: a * fin, maxWidth: bw * 0.94
      });
    }
    lgValueStrip(['3つの条件が、順にすべて真なら作動'], a * 0.92, H * 0.055);
    text('条件の組み合わせが、安全な自動判断を支える', W * 0.5, g.bot - num * 0.4, {
      size: ax, alpha: a * lgCue(p, 0.9, 1) * (g.narrow ? 0 : 1), maxWidth: W * 0.94
    });
  }

  function lg5Draw(a) {
    if (a <= 0.01) return;
    var step = S.lg5Step | 0;
    if (step === 0) lg5Demorgan(a);
    else if (step === 1) lg5Test(a);
    else lg5Auto(a);
  }

  /* ================================================================== */
  /* Scene 6：論理の力で迷わず選ぶ（汎用エンジン＋独自データ）            */
  /* ================================================================== */
  /* 点灯時刻は MP3 の無音区間を実測して同期（voiceAt 0.3s 加算済み） */
  var LG6_RECAP_T = [300, 2120, 3960, 5640, 7660, 9280];
  var LG6_K1_T = [4820, 9920, 15220];
  var LG6_K2_T = [300, 5760];
  var LG6_EX_T = [
    4690, 5960, 7410, 8390, 9620, 10990, 12090, 13420, 14450, 15650, 16750, 18350,
    19830, 22200, 23510, 24770, 26090, 27350, 27540, 28640, 29920, 31640, 32810, 33920
  ];
  var LG6_EX_LABELS = [
    'ネット検索', '商品絞込', 'データ抽出', '条件分岐', 'CPU回路', '自動停止',
    '信号制御', '昇降機', '予算設計', '栄養基準', '用量範囲', '安全基準',
    'バグ検証', '法解釈', '契約条件', '緊急判定', '迷惑除去', '権限管理',
    '保険適用', '日程調整', '勝敗条件', '推理解法', 'AIルール', '暗号回路'
  ];

  /* --- recap の6アイコン ---------------------------------------------- */
  function lg6RecapIcon(k, c, x, y, s) {
    var i, a;
    if (k === 0) {
      c.beginPath();
      c.arc(x - s * 0.34, y, s * 0.62, 0, TAU2);
      c.stroke();
      c.beginPath();
      c.arc(x + s * 0.34, y, s * 0.62, 0, TAU2);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.05, y - s * 0.5);
      c.lineTo(x + s * 0.12, y + s * 0.5);
      c.stroke();
    } else if (k === 1) {
      c.beginPath();
      c.moveTo(x - s * 0.92, y + s * 0.30);
      c.lineTo(x + s * 0.92, y + s * 0.30);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.30, y - s * 0.30);
      c.lineTo(x + s * 0.40, y - s * 0.30);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.30, y - s * 0.62);
      c.lineTo(x - s * 0.30, y + s * 0.62);
      c.moveTo(x + s * 0.40, y - s * 0.62);
      c.lineTo(x + s * 0.40, y + s * 0.62);
      c.stroke();
    } else if (k === 2) {
      c.beginPath();
      c.arc(x, y + s * 0.10, s * 0.66, 0, TAU2);
      c.stroke();
      c.beginPath();
      c.arc(x - s * 0.10, y - s * 0.10, s * 0.34, 0, TAU2);
      c.stroke();
      c.beginPath();
      c.moveTo(x + s * 0.22, y + s * 0.44);
      c.lineTo(x + s * 0.44, y + s * 0.66);
      c.lineTo(x + s * 0.88, y + s * 0.10);
      c.stroke();
    } else if (k === 3) {
      c.beginPath();
      c.moveTo(x - s * 0.80, y - s * 0.52);
      c.lineTo(x - s * 0.34, y - s * 0.52);
      c.arc(x - s * 0.34, y, s * 0.52, -Math.PI / 2, Math.PI / 2);
      c.lineTo(x - s * 0.80, y + s * 0.52);
      c.closePath();
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.98, y);
      c.lineTo(x - s * 0.80, y);
      c.moveTo(x + s * 0.20, y);
      c.lineTo(x + s * 0.86, y);
      c.stroke();
    } else if (k === 4) {
      c.beginPath();
      c.arc(x, y, s * 0.52, 0, TAU2);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.86, y - s * 0.30);
      c.lineTo(x - s * 0.86, y + s * 0.30);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.2, y - s * 0.92);
      c.lineTo(x + s * 0.2, y - s * 0.92);
      c.moveTo(x - s * 0.2, y + s * 0.92);
      c.lineTo(x + s * 0.2, y + s * 0.92);
      c.stroke();
    } else {
      c.beginPath();
      c.rect(x - s * 0.80, y - s * 0.60, s * 1.60, s * 0.92);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.80, y + s * 0.32);
      c.lineTo(x - s * 0.10, y + s * 0.90);
      c.lineTo(x + s * 0.60, y + s * 0.32);
      c.stroke();
      for (i = 0; i < 3; i++) {
        a = Math.PI * (0.25 + i * 0.5);
        c.beginPath();
        c.moveTo(x + Math.cos(a) * s * 0.9, y + s * 0.64);
        c.lineTo(x + Math.cos(a) * s * 0.9, y + s * 1.0);
        c.stroke();
      }
    }
  }

  /* --- 型カードの5アイコン -------------------------------------------- */
  function lg6TypeGlyph(k, c, x, y, s) {
    var i;
    if (k === 0) {
      c.beginPath();
      c.arc(x - s * 0.34, y, s * 0.60, 0, TAU2);
      c.stroke();
      c.beginPath();
      c.arc(x + s * 0.34, y, s * 0.60, 0, TAU2);
      c.stroke();
      for (i = 0; i < 4; i++) {
        c.beginPath();
        c.moveTo(x - s * 0.22 + i * s * 0.16, y - s * 0.34);
        c.lineTo(x - s * 0.02 + i * s * 0.16, y + s * 0.34);
        c.stroke();
      }
    } else if (k === 1) {
      c.beginPath();
      c.moveTo(x - s * 0.94, y + s * 0.10);
      c.lineTo(x + s * 0.94, y + s * 0.10);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.94, y - s * 0.44);
      c.lineTo(x + s * 0.30, y - s * 0.44);
      c.moveTo(x + s * 0.30, y - s * 0.24);
      c.lineTo(x + s * 0.94, y - s * 0.24);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.10, y - s * 0.60);
      c.lineTo(x - s * 0.10, y + s * 0.44);
      c.moveTo(x + s * 0.44, y - s * 0.60);
      c.lineTo(x + s * 0.44, y + s * 0.44);
      c.stroke();
    } else if (k === 2) {
      c.beginPath();
      c.arc(x - s * 0.10, y, s * 0.82, 0, TAU2);
      c.stroke();
      c.beginPath();
      c.arc(x - s * 0.10, y + s * 0.10, s * 0.36, 0, TAU2);
      c.stroke();
      c.beginPath();
      c.moveTo(x + s * 0.36, y - s * 0.50);
      c.lineTo(x + s * 0.60, y - s * 0.26);
      c.lineTo(x + s * 1.0, y - s * 0.92);
      c.stroke();
    } else if (k === 3) {
      c.beginPath();
      c.moveTo(x - s * 0.80, y - s * 0.56);
      c.lineTo(x - s * 0.34, y - s * 0.56);
      c.arc(x - s * 0.34, y, s * 0.56, -Math.PI / 2, Math.PI / 2);
      c.lineTo(x - s * 0.80, y + s * 0.56);
      c.closePath();
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 1.0, y - s * 0.30);
      c.lineTo(x - s * 0.80, y - s * 0.30);
      c.moveTo(x - s * 1.0, y + s * 0.30);
      c.lineTo(x - s * 0.80, y + s * 0.30);
      c.moveTo(x + s * 0.24, y);
      c.lineTo(x + s * 0.92, y);
      c.stroke();
    } else {
      c.beginPath();
      c.rect(x - s * 0.34, y - s * 0.94, s * 0.68, s * 0.44);
      c.stroke();
      c.beginPath();
      c.moveTo(x, y - s * 0.50);
      c.lineTo(x, y - s * 0.14);
      c.moveTo(x - s * 0.66, y - s * 0.14);
      c.lineTo(x + s * 0.66, y - s * 0.14);
      c.stroke();
      c.beginPath();
      c.rect(x - s * 0.92, y + s * 0.14, s * 0.54, s * 0.46);
      c.rect(x + s * 0.38, y + s * 0.14, s * 0.54, s * 0.46);
      c.stroke();
    }
  }

  /* --- 24事例のアイコン（1つ3〜7本の簡略な線画） ---------------------- */
  function lg6ExGlyph(k, c, x, y, s) {
    var i, hs;
    if (k === 0) {
      c.beginPath();
      c.arc(x - s * 0.14, y - s * 0.14, s * 0.58, 0, TAU2);
      c.stroke();
      c.beginPath();
      c.moveTo(x + s * 0.30, y + s * 0.30);
      c.lineTo(x + s * 0.86, y + s * 0.86);
      c.stroke();
    } else if (k === 1) {
      c.beginPath();
      c.moveTo(x - s * 0.86, y - s * 0.62);
      c.lineTo(x + s * 0.86, y - s * 0.62);
      c.lineTo(x + s * 0.20, y + s * 0.10);
      c.lineTo(x + s * 0.20, y + s * 0.84);
      c.lineTo(x - s * 0.20, y + s * 0.62);
      c.lineTo(x - s * 0.20, y + s * 0.10);
      c.closePath();
      c.stroke();
    } else if (k === 2) {
      c.beginPath();
      c.ellipse(x, y - s * 0.56, s * 0.62, s * 0.20, 0, 0, TAU2);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.62, y - s * 0.56);
      c.lineTo(x - s * 0.62, y + s * 0.56);
      c.moveTo(x + s * 0.62, y - s * 0.56);
      c.lineTo(x + s * 0.62, y + s * 0.56);
      c.stroke();
      c.beginPath();
      c.ellipse(x, y + s * 0.56, s * 0.62, s * 0.20, 0, 0, Math.PI);
      c.stroke();
    } else if (k === 3) {
      c.beginPath();
      c.moveTo(x, y - s * 0.86);
      c.lineTo(x, y - s * 0.10);
      c.lineTo(x - s * 0.52, y + s * 0.60);
      c.moveTo(x, y - s * 0.10);
      c.lineTo(x + s * 0.52, y + s * 0.60);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.24, y - s * 0.10);
      c.lineTo(x + s * 0.24, y - s * 0.10);
      c.stroke();
    } else if (k === 4) {
      c.beginPath();
      c.rect(x - s * 0.54, y - s * 0.54, s * 1.08, s * 1.08);
      c.stroke();
      c.beginPath();
      c.rect(x - s * 0.24, y - s * 0.24, s * 0.48, s * 0.48);
      c.stroke();
      for (i = 0; i < 3; i++) {
        c.beginPath();
        c.moveTo(x - s * 0.34 + i * s * 0.34, y - s * 0.54);
        c.lineTo(x - s * 0.34 + i * s * 0.34, y - s * 0.86);
        c.moveTo(x - s * 0.34 + i * s * 0.34, y + s * 0.54);
        c.lineTo(x - s * 0.34 + i * s * 0.34, y + s * 0.86);
        c.stroke();
      }
    } else if (k === 5) {
      c.beginPath();
      c.moveTo(x - s * 0.80, y + s * 0.30);
      c.lineTo(x - s * 0.60, y - s * 0.14);
      c.lineTo(x + s * 0.52, y - s * 0.14);
      c.lineTo(x + s * 0.74, y + s * 0.30);
      c.stroke();
      c.beginPath();
      c.arc(x - s * 0.40, y + s * 0.44, s * 0.18, 0, TAU2);
      c.stroke();
      c.beginPath();
      c.arc(x + s * 0.36, y + s * 0.44, s * 0.18, 0, TAU2);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.10, y - s * 0.54);
      c.lineTo(x + s * 0.36, y - s * 0.90);
      c.stroke();
    } else if (k === 6) {
      c.beginPath();
      c.rect(x - s * 0.32, y - s * 0.86, s * 0.64, s * 1.56);
      c.stroke();
      c.beginPath();
      c.arc(x, y - s * 0.52, s * 0.16, 0, TAU2);
      c.stroke();
      c.beginPath();
      c.arc(x, y, s * 0.16, 0, TAU2);
      c.stroke();
      c.beginPath();
      c.arc(x, y + s * 0.52, s * 0.16, 0, TAU2);
      c.stroke();
    } else if (k === 7) {
      c.beginPath();
      c.rect(x - s * 0.56, y - s * 0.82, s * 1.12, s * 1.64);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.56, y);
      c.lineTo(x + s * 0.56, y);
      c.stroke();
      c.beginPath();
      c.moveTo(x, y - s * 0.34);
      c.lineTo(x, y - s * 0.62);
      c.moveTo(x - s * 0.18, y - s * 0.46);
      c.lineTo(x, y - s * 0.62);
      c.lineTo(x + s * 0.18, y - s * 0.46);
      c.stroke();
    } else if (k === 8) {
      for (i = 0; i < 3; i++) {
        c.beginPath();
        c.ellipse(x, y + s * 0.50 - i * s * 0.40, s * 0.60, s * 0.18, 0, 0, TAU2);
        c.stroke();
      }
    } else if (k === 9) {
      c.beginPath();
      c.arc(x, y + s * 0.14, s * 0.62, 0, TAU2);
      c.stroke();
      c.beginPath();
      c.arc(x, y + s * 0.14, s * 0.32, 0, TAU2);
      c.stroke();
    } else if (k === 10) {
      c.save();
      c.translate(x, y);
      c.rotate(-0.6);
      c.beginPath();
      c.moveTo(-s * 0.76, 0);
      c.arc(-s * 0.30, 0, s * 0.46, Math.PI, Math.PI * 1.5);
      c.lineTo(s * 0.30, -s * 0.46);
      c.arc(s * 0.30, 0, s * 0.46, -Math.PI / 2, 0);
      c.lineTo(-s * 0.30, s * 0.46);
      c.stroke();
      c.beginPath();
      c.moveTo(0, -s * 0.46);
      c.lineTo(0, s * 0.46);
      c.stroke();
      c.restore();
    } else if (k === 11) {
      c.beginPath();
      c.moveTo(x, y - s * 0.86);
      c.lineTo(x + s * 0.68, y - s * 0.50);
      c.lineTo(x + s * 0.68, y + s * 0.16);
      c.quadraticCurveTo(x + s * 0.68, y + s * 0.76, x, y + s * 0.94);
      c.quadraticCurveTo(x - s * 0.68, y + s * 0.76, x - s * 0.68, y + s * 0.16);
      c.lineTo(x - s * 0.68, y - s * 0.50);
      c.closePath();
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.28, y);
      c.lineTo(x - s * 0.04, y + s * 0.26);
      c.lineTo(x + s * 0.34, y - s * 0.24);
      c.stroke();
    } else if (k === 12) {
      c.beginPath();
      c.ellipse(x, y + s * 0.06, s * 0.40, s * 0.54, 0, 0, TAU2);
      c.stroke();
      c.beginPath();
      c.arc(x, y - s * 0.58, s * 0.20, 0, TAU2);
      c.stroke();
      for (i = 0; i < 3; i++) {
        c.beginPath();
        c.moveTo(x - s * 0.40, y - s * 0.20 + i * s * 0.34);
        c.lineTo(x - s * 0.82, y - s * 0.38 + i * s * 0.34);
        c.moveTo(x + s * 0.40, y - s * 0.20 + i * s * 0.34);
        c.lineTo(x + s * 0.82, y - s * 0.38 + i * s * 0.34);
        c.stroke();
      }
    } else if (k === 13) {
      c.beginPath();
      c.moveTo(x, y - s * 0.84);
      c.lineTo(x, y + s * 0.56);
      c.moveTo(x - s * 0.60, y - s * 0.50);
      c.lineTo(x + s * 0.60, y - s * 0.50);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.60, y - s * 0.50);
      c.lineTo(x - s * 0.84, y + s * 0.10);
      c.lineTo(x - s * 0.36, y + s * 0.10);
      c.closePath();
      c.stroke();
      c.beginPath();
      c.moveTo(x + s * 0.60, y - s * 0.50);
      c.lineTo(x + s * 0.84, y + s * 0.10);
      c.lineTo(x + s * 0.36, y + s * 0.10);
      c.closePath();
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.40, y + s * 0.70);
      c.lineTo(x + s * 0.40, y + s * 0.70);
      c.stroke();
    } else if (k === 14) {
      c.beginPath();
      c.rect(x - s * 0.66, y - s * 0.86, s * 1.32, s * 1.72);
      c.stroke();
      for (i = 0; i < 3; i++) {
        c.beginPath();
        c.moveTo(x - s * 0.44, y - s * 0.48 + i * s * 0.34);
        c.lineTo(x + s * 0.44, y - s * 0.48 + i * s * 0.34);
        c.stroke();
      }
      c.beginPath();
      c.moveTo(x - s * 0.40, y + s * 0.62);
      c.quadraticCurveTo(x - s * 0.10, y + s * 0.24, x + s * 0.10, y + s * 0.60);
      c.quadraticCurveTo(x + s * 0.28, y + s * 0.84, x + s * 0.46, y + s * 0.52);
      c.stroke();
    } else if (k === 15) {
      c.beginPath();
      c.moveTo(x - s * 0.24, y - s * 0.82);
      c.lineTo(x + s * 0.24, y - s * 0.82);
      c.lineTo(x + s * 0.24, y - s * 0.24);
      c.lineTo(x + s * 0.82, y - s * 0.24);
      c.lineTo(x + s * 0.82, y + s * 0.24);
      c.lineTo(x + s * 0.24, y + s * 0.24);
      c.lineTo(x + s * 0.24, y + s * 0.82);
      c.lineTo(x - s * 0.24, y + s * 0.82);
      c.lineTo(x - s * 0.24, y + s * 0.24);
      c.lineTo(x - s * 0.82, y + s * 0.24);
      c.lineTo(x - s * 0.82, y - s * 0.24);
      c.lineTo(x - s * 0.24, y - s * 0.24);
      c.closePath();
      c.stroke();
    } else if (k === 16) {
      c.beginPath();
      c.rect(x - s * 0.80, y - s * 0.52, s * 1.60, s * 1.04);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.80, y - s * 0.52);
      c.lineTo(x, y + s * 0.10);
      c.lineTo(x + s * 0.80, y - s * 0.52);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.86, y + s * 0.84);
      c.lineTo(x + s * 0.86, y - s * 0.84);
      c.stroke();
    } else if (k === 17) {
      c.beginPath();
      c.arc(x - s * 0.40, y - s * 0.30, s * 0.40, 0, TAU2);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.12, y - s * 0.02);
      c.lineTo(x + s * 0.76, y + s * 0.76);
      c.moveTo(x + s * 0.40, y + s * 0.40);
      c.lineTo(x + s * 0.62, y + s * 0.18);
      c.stroke();
    } else if (k === 18) {
      c.beginPath();
      c.arc(x, y - s * 0.10, s * 0.86, Math.PI, 0);
      c.stroke();
      c.beginPath();
      c.moveTo(x, y - s * 0.10);
      c.lineTo(x, y + s * 0.62);
      c.quadraticCurveTo(x, y + s * 0.92, x - s * 0.34, y + s * 0.80);
      c.stroke();
    } else if (k === 19) {
      c.beginPath();
      c.rect(x - s * 0.74, y - s * 0.62, s * 1.48, s * 1.36);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.74, y - s * 0.24);
      c.lineTo(x + s * 0.74, y - s * 0.24);
      c.moveTo(x - s * 0.40, y - s * 0.86);
      c.lineTo(x - s * 0.40, y - s * 0.50);
      c.moveTo(x + s * 0.40, y - s * 0.86);
      c.lineTo(x + s * 0.40, y - s * 0.50);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.40, y + s * 0.14);
      c.lineTo(x - s * 0.16, y + s * 0.38);
      c.lineTo(x + s * 0.36, y - s * 0.08);
      c.stroke();
    } else if (k === 20) {
      c.beginPath();
      c.moveTo(x - s * 0.52, y - s * 0.86);
      c.lineTo(x - s * 0.52, y + s * 0.86);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.52, y - s * 0.86);
      c.lineTo(x + s * 0.72, y - s * 0.48);
      c.lineTo(x - s * 0.52, y - s * 0.10);
      c.closePath();
      c.stroke();
    } else if (k === 21) {
      c.beginPath();
      c.rect(x - s * 0.62, y - s * 0.62, s * 1.24, s * 1.24);
      c.stroke();
      c.beginPath();
      c.arc(x + s * 0.62, y, s * 0.26, -Math.PI / 2, Math.PI / 2);
      c.stroke();
      c.beginPath();
      c.arc(x, y - s * 0.62, s * 0.26, 0, Math.PI, true);
      c.stroke();
    } else if (k === 22) {
      c.beginPath();
      c.rect(x - s * 0.66, y - s * 0.50, s * 1.32, s * 1.00);
      c.stroke();
      c.beginPath();
      c.arc(x - s * 0.28, y - s * 0.06, s * 0.12, 0, TAU2);
      c.stroke();
      c.beginPath();
      c.arc(x + s * 0.28, y - s * 0.06, s * 0.12, 0, TAU2);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.24, y + s * 0.28);
      c.lineTo(x + s * 0.24, y + s * 0.28);
      c.moveTo(x, y - s * 0.50);
      c.lineTo(x, y - s * 0.84);
      c.stroke();
    } else {
      c.beginPath();
      c.rect(x - s * 0.66, y - s * 0.10, s * 1.32, s * 0.96);
      c.stroke();
      c.beginPath();
      c.arc(x, y - s * 0.10, s * 0.40, Math.PI, 0);
      c.stroke();
      c.beginPath();
      c.moveTo(x, y + s * 0.22);
      c.lineTo(x, y + s * 0.56);
      c.stroke();
    }
    hs = 0;
    if (hs < 0) return;
  }

  /* --- 結び：2つの円と論理ゲートが1本の道でつながる ------------------- */
  function lg6Close(c, w, h, a, st) {
    if (a <= 0.01) return;
    var f = fx();
    var narrow = w < 620;
    var tan = clamp(st ? (st.tan || 0) : 0, 0, 1);
    var fs = narrow ? Math.max(11, 10.4 * f) : Math.max(14, 12.0 * f);
    var r = Math.min(w * (narrow ? 0.10 : 0.075), h * (narrow ? 0.10 : 0.14));
    var cy = h * (narrow ? 0.52 : 0.56);
    var ax = w * (narrow ? 0.24 : 0.20);
    var bx = w * (narrow ? 0.76 : 0.80);
    var i, t, pts;

    text(narrow ? '集合 → 論理 → 仕組み' : '集合の重なり → 論理ゲート → 確かな仕組み',
      w / 2, Math.max(14, h * 0.10), {
        size: lgHeadSize('集合'), weight: 700, alpha: a * 0.85, maxWidth: w * 0.92
      });

    /* 左：2つの円（集合） */
    var g1 = clamp(tan / 0.45, 0, 1);
    if (g1 > 0.01) {
      var sa = g1 * TAU2;
      c.save();
      c.globalAlpha = a;
      c.strokeStyle = C.ink;
      c.lineWidth = Math.max(1.4, 1.7 * f);
      c.beginPath();
      c.arc(ax - r * 0.5, cy, r, -Math.PI / 2, -Math.PI / 2 + sa);
      c.stroke();
      c.beginPath();
      c.arc(ax + r * 0.5, cy, r, -Math.PI / 2, -Math.PI / 2 + sa);
      c.stroke();
      c.restore();
    }
    text('集合', ax, cy + r * 1.55, {
      size: Math.max(9.5, 9.8 * f), color: C.light, alpha: a * g1, maxWidth: w * 0.2
    });

    /* 右：論理ゲート */
    var g2 = clamp((tan - 0.30) / 0.40, 0, 1);
    if (g2 > 0.01) {
      var gw = r * 1.5, gh = r * 1.1, gx = bx - gw * 0.5, gy = cy;
      c.save();
      c.globalAlpha = a * g2;
      c.strokeStyle = C.ink;
      c.lineWidth = Math.max(1.4, 1.7 * f);
      c.beginPath();
      c.moveTo(gx - gw * 0.5, gy - gh * 0.5);
      c.lineTo(gx - gw * 0.05, gy - gh * 0.5);
      c.arc(gx - gw * 0.05, gy, gh * 0.5, -Math.PI / 2, Math.PI / 2);
      c.lineTo(gx - gw * 0.5, gy + gh * 0.5);
      c.closePath();
      c.stroke();
      c.beginPath();
      c.moveTo(gx - gw * 0.9, gy - gh * 0.22);
      c.lineTo(gx - gw * 0.5, gy - gh * 0.22);
      c.moveTo(gx - gw * 0.9, gy + gh * 0.22);
      c.lineTo(gx - gw * 0.5, gy + gh * 0.22);
      c.moveTo(gx + gw * 0.45, gy);
      c.lineTo(gx + gw * 0.95, gy);
      c.stroke();
      c.restore();
      text('論理', bx, cy + r * 1.55, {
        size: Math.max(9.5, 9.8 * f), color: C.light, alpha: a * g2, maxWidth: w * 0.2
      });
    }

    /* つながる道（点線の弧） */
    var g3 = clamp((tan - 0.55) / 0.45, 0, 1);
    if (g3 > 0.01) {
      pts = [];
      var x0 = ax + r * 1.05, x1 = bx - r * 1.55;
      for (i = 0; i <= 20; i++) {
        t = i / 20 * g3;
        pts.push([lerp(x0, x1, t), cy - Math.sin(t * Math.PI) * h * 0.10]);
      }
      inkPts(pts, {
        color: C.verm, width: Math.max(1.4, 1.8 * f),
        jitter: 0.2, seed: 990, alpha: a, dash: [5, 5]
      });
      for (i = 1; i <= 3; i++) {
        var u = i / 4 * g3;
        lgDot(lerp(x0, x1, u), cy - Math.sin(u * Math.PI) * h * 0.10,
          Math.max(2.4, 3.2 * f), C.verm, a * clamp(g3 * 2 - i * 0.2, 0, 1));
      }
      text('条件を式にする', (x0 + x1) / 2, cy - h * 0.16, {
        size: Math.max(9.5, 9.8 * f), color: C.verm, alpha: a * g3, maxWidth: w * 0.4
      });
    }

    /* 下の一文 */
    var g4 = clamp((tan - 0.72) / 0.28, 0, 1);
    if (g4 > 0.01) {
      text(narrow ? '迷わず、正しく絞り込む' : 'あいまいさを消せば、仕組みは正確に動く',
        w / 2, h * (narrow ? 0.84 : 0.86), {
          size: fs, weight: 700, alpha: a * g4, maxWidth: w * 0.94
        });
    }
  }

  /* --- Scene 6 のデータ ---------------------------------------------- */
  var LG6 = {
    heading: '条件を組み合わせて正しく判断する場面なら、何でも。',
    headingLines: ['条件を組み合わせて', '正しく判断する場面なら、何でも。'],
    kindsTitle: '論理と条件の使い方 5つ',
    recap: [
      { label: 'ベン図', draw: function (c, x, y, s) { lg6RecapIcon(0, c, x, y, s); } },
      { label: '数直線', draw: function (c, x, y, s) { lg6RecapIcon(1, c, x, y, s); } },
      { label: '包含円', lines: ['包含', '円'], draw: function (c, x, y, s) { lg6RecapIcon(2, c, x, y, s); } },
      { label: '論理ゲート', lines: ['論理', 'ゲート'], draw: function (c, x, y, s) { lg6RecapIcon(3, c, x, y, s); } },
      { label: '式整理', draw: function (c, x, y, s) { lg6RecapIcon(4, c, x, y, s); } },
      { label: 'フロー図', lines: ['フロー', '図'], draw: function (c, x, y, s) { lg6RecapIcon(5, c, x, y, s); } }
    ],
    types: [
      { title: '絞り込む', sub: '検索・集合', draw: function (c, x, y, s) { lg6TypeGlyph(0, c, x, y, s); } },
      { title: '範囲を決める', sub: '不等式・予算', draw: function (c, x, y, s) { lg6TypeGlyph(1, c, x, y, s); } },
      { title: '正しさを検証', sub: '反例・対偶', draw: function (c, x, y, s) { lg6TypeGlyph(2, c, x, y, s); } },
      { title: '回路をつくる', sub: 'CPU・計算', draw: function (c, x, y, s) { lg6TypeGlyph(3, c, x, y, s); } },
      { title: '条件を整理', sub: 'バグ防止', draw: function (c, x, y, s) { lg6TypeGlyph(4, c, x, y, s); } }
    ],
    examples: [],
    close: lg6Close,
    t: { recap: LG6_RECAP_T, k1: LG6_K1_T, k2: LG6_K2_T, ex: LG6_EX_T }
  };
  (function () {
    for (var i = 0; i < 24; i++) {
      (function (idx) {
        LG6.examples.push({
          label: LG6_EX_LABELS[idx],
          draw: function (c, x, y, s) { lg6ExGlyph(idx, c, x, y, s); }
        });
      }(i));
    }
  }());

  function lg6Enter(step) { lgEnter(6); s6gEnter(LG6, S.lg6, step); }
  function lg6Tick(step, ms) { s6gTick(LG6, S.lg6, step, ms); }

  /* ================================================================== */
  /* 体験（interactiveKind: lgv / lgi / lga）の読み上げ                   */
  /* ================================================================== */
  /* 読み上げ用の文字列（現在の体験の種類で決める） */
  var lgReadoutLock = false;
  function lgReadoutText() {
    if (mode !== 'waiting') return '';
    var k = promptKind();
    if (k === 'lgv') {
      var m = lg1Mode();
      return '条件「' + m.mode.name + '」 ／ ' + m.mode.hit + ' 件';
    }
    if (k === 'lgi') {
      var B = lg2Budget();
      var sol = lg2Ints(B);
      return '予算 ' + B + ' 円 ／ ' +
        (sol.length ? '買えるのは ' + sol.join('・') + ' 冊' : '条件を満たす解なし');
    }
    if (k === 'lga') {
      var s = clamp(Math.round(S.lgaS || 0), 0, 3);
      var seq = [[0, 0], [0, 1], [1, 0], [1, 1]];
      var A = seq[s][0], B2 = seq[s][1];
      return 'A = ' + A + ' ／ B = ' + B2 + ' ／ 和 ' + (A ^ B2) + '・くり上がり ' + (A & B2);
    }
    return '';
  }
  function lgSyncReadout() {
    var want = lgReadoutText();
    if (!want || !readoutEl) return;
    if (readoutEl.textContent === want) return;
    lgReadoutLock = true;
    readoutEl.textContent = want;
    lgReadoutLock = false;
  }
  /* draw() の待機中フォールバック（未知の種類は x の読み上げ）が毎フレーム
     #readout を上書きするため、外部単元側で書き戻す（trig と同じ手当て） */
  function lgInstallReadoutFix() {
    if (!readoutEl || !window.MutationObserver) return;
    try {
      new window.MutationObserver(function () {
        if (lgReadoutLock) return;
        if (mode !== 'waiting') return;
        lgSyncReadout();
      }).observe(readoutEl, { childList: true, characterData: true, subtree: true });
    } catch (e) { /* 監視できない環境では諦める */ }
  }

  function lgReadoutV() { lgSyncReadout(); }
  function lgReadoutI() { lgSyncReadout(); }
  function lgReadoutA() { lgSyncReadout(); }

  /* スライダー横の数値（#nValue）も体験の値に合わせる */
  function lgSetNValue(txt) {
    if (nValue && nValue.textContent !== txt) nValue.textContent = txt;
  }
  function lgOnShowV() { lgSyncReadout(); lgSetNValue(String(clamp(Math.round(S.lgvK || 0), 0, 5))); }
  function lgOnShowI() { lgSyncReadout(); lgSetNValue(String(lg2Budget())); }
  function lgOnShowA() { lgSyncReadout(); lgSetNValue(String(clamp(Math.round(S.lgaS || 0), 0, 3))); }

  var LG_PROMPTS = {
    lgv: {
      title: '条件を切り替えてみよう',
      hint: 'スライダー（または左右の矢印キー）で条件の組み合わせを変えると、ベン図の塗られる場所とヒット件数が同時に変わります。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: '条件の組み合わせ',
        min: 0, max: 5, step: 1,
        get: function () { return clamp(Math.round(S.lgvK || 0), 0, 5); },
        set: function (v) { S.lgvK = clamp(Math.round(v), 0, 5); },
        format: function (v) { return String(Math.round(v)); },
        valueText: function () {
          var m = lg1Mode();
          return m.mode.name + '、' + m.mode.hit + '件';
        }
      },
      onShow: lgOnShowV, readout: lgReadoutV
    },
    lgi: {
      title: '予算を動かしてみよう',
      hint: 'スライダーで予算を動かすと、数直線の重なりと買える冊数が変わります。予算を小さくしていくと、どこで買えなくなるでしょう。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: '予算 B（円）',
        min: 500, max: 1400, step: 50,
        get: function () { return lg2Budget(); },
        set: function (v) { S.lgiB = clamp(Math.round(v / 50) * 50, 500, 1400); },
        format: function (v) { return String(Math.round(v)); },
        valueText: function () {
          var sol = lg2Ints(lg2Budget());
          return '予算 ' + lg2Budget() + '円、' +
            (sol.length ? sol.join('・') + '冊買える' : '買える冊数なし');
        }
      },
      onShow: lgOnShowI, readout: lgReadoutI
    },
    lga: {
      title: '入力の組み合わせを変えてみよう',
      hint: 'スライダーで入力AとBの組み合わせを変えると、回路の導線・2つの電球・真理値表の行が連動します。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: '入力 A・B',
        min: 0, max: 3, step: 1,
        get: function () { return clamp(Math.round(S.lgaS || 0), 0, 3); },
        set: function (v) { S.lgaS = clamp(Math.round(v), 0, 3); },
        format: function (v) { return String(Math.round(v)); },
        valueText: function () {
          var seq = [[0, 0], [0, 1], [1, 0], [1, 1]];
          var s = clamp(Math.round(S.lgaS || 0), 0, 3);
          return 'A = ' + seq[s][0] + '、B = ' + seq[s][1];
        }
      },
      onShow: lgOnShowA, readout: lgReadoutA
    }
  };

  /* ================================================================== */
  /* 23ステップ（11_ai.md §3 のセリフ・dur・voiceAt をそのまま）           */
  /* ================================================================== */
  var STEPS_LOGIC = [
    /* ---- Scene 1：かつ・または・でない で絞り込む ---- */
    {
      id: 'lg1-search', unit: 'logic', scene: 1, dur: 9500, voiceAt: 0.3,
      speech: '条件に当てはまるものの集まりを『集合』と呼びます。ネット通販で「送料無料」かつ「評価四以上」とチェックを入れると、欲しい商品だけが一瞬で残ります。これが集合の考え方です。',
      enter: function () { lg1Enter(0); },
      tick: function (p, ms) { lg1Tick(0, ms); }
    },
    {
      id: 'lg1-venn', unit: 'logic', scene: 1, dur: 9500, voiceAt: 0.3,
      speech: '両方に入る部分が「かつ」、どちらかに入ればよいのが「または」、円の外が「でない」。ベン図を描くと、条件のかさなりが一目で見えます。',
      enter: function () { lg1Enter(1); },
      tick: function (p, ms) { lg1Tick(1, ms); }
    },
    {
      id: 'lg1-play', unit: 'logic', scene: 1, dur: 7500, voiceAt: 0.3,
      interactive: true, interactiveKind: 'lgv',
      speech: '条件の組み合わせを切り替えて、ベン図の塗られる場所と、ヒットする件数がどう変わるか確かめてみましょう。',
      enter: function () { lg1Enter(2); },
      tick: function (p, ms) { lg1Tick(2, ms); }
    },
    /* ---- Scene 2：不等式で「ちょうどよい範囲」を決める ---- */
    {
      id: 'lg2-ineq', unit: 'logic', scene: 2, dur: 9500, voiceAt: 0.3,
      speech: '予算は九百五十円以内、でもノートは最低三冊必要。こんな「以上・以下」の条件を式にしたものが、不等式です。',
      enter: function () { lg2Enter(0); },
      tick: function (p, ms) { lg2Tick(0, ms); }
    },
    {
      id: 'lg2-overlap', unit: 'logic', scene: 2, dur: 9000, voiceAt: 0.3,
      speech: '二つの範囲が重なった場所だけが、すべての条件を満たす答え。すう直線に並べれば、迷わず候補をしぼり込めます。',
      enter: function () { lg2Enter(1); },
      tick: function (p, ms) { lg2Tick(1, ms); }
    },
    {
      id: 'lg2-three', unit: 'logic', scene: 2, dur: 9000, voiceAt: 0.3,
      speech: '条件が三つ、四つと増えても、すう直線のかさなりを順に取っていけば、答えの範囲は必ず絞れます。',
      enter: function () { lg2Enter(2); },
      tick: function (p, ms) { lg2Tick(2, ms); }
    },
    {
      id: 'lg2-play', unit: 'logic', scene: 2, dur: 7500, voiceAt: 0.3,
      interactive: true, interactiveKind: 'lgi',
      speech: '予算のスライダーを動かして、買える冊数の範囲がどう広がったり、なくなったりするか確かめてみましょう。',
      enter: function () { lg2Enter(3); },
      tick: function (p, ms) { lg2Tick(3, ms); }
    },
    /* ---- Scene 3：「正しい」を確かめる反例と対偶 ---- */
    {
      id: 'lg3-if', unit: 'logic', scene: 3, dur: 9500, voiceAt: 0.3,
      speech: '「正方形ならば長方形である」のように、正しいか間違いかハッキリ決まる文を命題と言います。内側の丸が外側にすっぽり入れば、真です。',
      enter: function () { lg3Enter(0); },
      tick: function (p, ms) { lg3Tick(0, ms); }
    },
    {
      id: 'lg3-counter', unit: 'logic', scene: 3, dur: 10000, voiceAt: 0.3,
      speech: 'でも、「偶数ならば四の倍数」は間違い。六のように、たった一つでも当てはまらない例、反例が見つかれば、命題は「ぎ」と決まります。',
      enter: function () { lg3Enter(1); },
      tick: function (p, ms) { lg3Tick(1, ms); }
    },
    {
      id: 'lg3-contra', unit: 'logic', scene: 3, dur: 14000, voiceAt: 0.3,
      speech: '「長方形でない ならば 正方形でない」のように、両方否定して逆にしたのが対偶です。元の丸がすっぽり入るなら、外側の領域も逆向きにすっぽり入ります。元の文が確かめにくいときも、真偽が必ず一致する対偶に言い換えれば簡単に検証できるんです。',
      enter: function () { lg3Enter(2); },
      tick: function (p, ms) { lg3Tick(2, ms); }
    },
    {
      id: 'lg3-converse', unit: 'logic', scene: 3, dur: 13500, voiceAt: 0.3,
      speech: '矢印をひっくり返す「逆」や、両方否定するだけの「裏」は、元の命題と真偽が変わることもあります。必ず真偽が同じになるのは対偶だけ。ここを混同すると、証明が崩れます。',
      enter: function () { lg3Enter(3); },
      tick: function (p, ms) { lg3Tick(3, ms); }
    },
    /* ---- Scene 4：0と1の回路が「足し算」を生む ---- */
    {
      id: 'lg4-gate', unit: 'logic', scene: 4, dur: 13500, voiceAt: 0.3,
      speech: 'スマホやパソコンの頭脳であるCPUは、小さな論理ゲートの集まりです。両方オンなら光るANDと、片方だけオンなら光るXOR。こうした単純なスイッチで、ゼロと一を計算しています。',
      enter: function () { lg4Enter(0); },
      tick: function (p, ms) { lg4Tick(0, ms); }
    },
    {
      id: 'lg4-adder', unit: 'logic', scene: 4, dur: 15000, voiceAt: 0.3,
      speech: 'ゼロと一しかない二進法では、一足す一は一の位がゼロになり、次の二のくらいへ一、くりあがります。つまり、両方一のとき光るANDがくりあがり、片方だけのとき光るXORが一の位。たった二つのゲートで足し算回路ができるんです。',
      enter: function () { lg4Enter(1); },
      tick: function (p, ms) { lg4Tick(1, ms); }
    },
    {
      id: 'lg4-truth', unit: 'logic', scene: 4, dur: 10300, voiceAt: 0.3,
      speech: '入力の組み合わせと出力を全部並べた表が、真理値表です。回路の動きは、この表で漏れなく確かめられます。',
      enter: function () { lg4Enter(2); },
      tick: function (p, ms) { lg4Tick(2, ms); }
    },
    {
      id: 'lg4-play', unit: 'logic', scene: 4, dur: 7500, voiceAt: 0.3,
      interactive: true, interactiveKind: 'lga',
      speech: '入力AとBの組み合わせを切り替えて、くり上がりと一の位の電球がどう光るか試してみましょう。',
      enter: function () { lg4Enter(3); },
      tick: function (p, ms) { lg4Tick(3, ms); }
    },
    /* ---- Scene 5：条件を整理し、ミスを防ぐ ---- */
    {
      id: 'lg5-demorgan', unit: 'logic', scene: 5, dur: 10000, voiceAt: 0.3,
      speech: '「雨または強風、ではない」は、「雨でない、かつ、強風でない」と同じ。ド・モルガンの法則を使えば、複雑な条件をスッキリ整理してプログラムのバグを防げます。',
      enter: function () { lg5Enter(0); },
      tick: function (p, ms) { lg5Tick(0, ms); }
    },
    {
      id: 'lg5-test', unit: 'logic', scene: 5, dur: 14000, voiceAt: 0.3,
      speech: '別の場面も見てみましょう。プログラムでは『五冊以下』を『五冊未満』と書き違えるなど、条件が切り替わる境目でバグが起きがちです。さっきの予算九百五十円のノートなら、中間の四冊だけでなく、最低数の境目やギリギリ買える五冊、一つ超えて買えない六冊といった『端の数』で必ずテストするんです。',
      enter: function () { lg5Enter(1); },
      tick: function (p, ms) { lg5Tick(1, ms); }
    },
    {
      id: 'lg5-auto', unit: 'logic', scene: 5, dur: 10000, voiceAt: 0.3,
      speech: '車の自動ブレーキや医療の診断支援、データベースの高速検索まで。正確な条件の組み合わせが、安全な自動判断を支えているんです。',
      enter: function () { lg5Enter(2); },
      tick: function (p, ms) { lg5Tick(2, ms); }
    },
    /* ---- Scene 6：論理の力で迷わず選ぶ ---- */
    {
      id: 'lg6-recap', unit: 'logic', scene: 6, dur: 12900, voiceAt: 0.3,
      speech: '検索のベン図、予算の不等式、反例と対偶、足し算の論理回路、条件の整理、安全な自動判定。どれも論理と条件が支えていました。',
      enter: function () { lg6Enter(0); },
      tick: function (p, ms) { lg6Tick(0, ms); }
    },
    {
      id: 'lg6-kinds-1', unit: 'logic', scene: 6, dur: 16000, voiceAt: 0.3,
      speech: '論理と条件の使い方は、大きく五つあります。一つ目は、集合のかさなりでデータを正確に絞り込むこと。二つ目は、不等式で安全や予算のちょうどよい範囲を決めること。三つ目は、反例や対偶で主張の正しさを確かめること。',
      enter: function () { lg6Enter(1); },
      tick: function (p, ms) { lg6Tick(1, ms); }
    },
    {
      id: 'lg6-kinds-2', unit: 'logic', scene: 6, dur: 12400, voiceAt: 0.3,
      speech: '四つ目は、論理ゲートをつないでコンピュータの計算回路をつくること。五つ目は、複雑な条件を整理してプログラムや設計のミスを防ぐことです。',
      enter: function () { lg6Enter(2); },
      tick: function (p, ms) { lg6Tick(2, ms); }
    },
    {
      id: 'lg6-many', unit: 'logic', scene: 6, dur: 26500, voiceAt: 0.3,
      speech: '条件を組み合わせて正しく判断する場面なら、なんでも。ネット検索、商品絞り込み、データベース、プログラム分岐、CPU回路、自動ブレーキ、信号機制御、エレベーター、予算設計、栄養バランス、薬の用量範囲、安全基準。バグ検証、法律の解釈、契約条件、医療トリアージ、迷惑フィルタ、アクセス権限、保険の適用、日程調整、試合の勝敗条件、パズル解法、AIルール、暗号回路。',
      enter: function () { lg6Enter(3); },
      tick: function (p, ms) { lg6Tick(3, ms); }
    },
    {
      id: 'lg6-close', unit: 'logic', scene: 6, dur: 11100, voiceAt: 0.5,
      speech: 'あいまいな言葉をスッキリした条件に変える力。論理の土台があれば、複雑な問題も迷わず一つずつ解きほぐせます。',
      enter: function () { lg6Enter(4); },
      tick: function (p, ms) { lg6Tick(4, ms); }
    }
  ];

  /* ================================================================== */
  /* 登録                                                                */
  /* ================================================================== */
  lgInstallReadoutFix();

  registerExternalUnit({
    key: 'logic',
    exGlyph: lg6ExGlyph,
    order: 11,
    title: '論理と条件 — 迷わず正しく絞り込む',
    short: '論理',
    sub: '— 迷わず正しく絞り込む',
    sceneTitles: {
      1: '「かつ・または・でない」で絞り込む',
      2: '不等式で「ちょうどよい範囲」を決める',
      3: '「正しい」を確かめる反例と対偶',
      4: '0と1の回路が「足し算」を生む',
      5: '条件を整理し、ミスを防ぐ',
      6: '論理の力で迷わず選ぶ'
    },
    total: 6,
    endTitle: 'あいまいさをなくせば、仕組みが正確に動く',
    endText: '検索を絞るベン図も、予算の範囲を決める不等式も、反例や対偶のチェックも、0と1を足す論理回路も。論理と条件は、迷わず正しく判断するための設計図です。',
    canvasLabel: '紙に描いた手描き風のアニメーション。2つの円のベン図と件数、数直線上の条件の重なり、包含する円と反例、論理ゲートと真理値表、ド・モルガンの法則、自動ブレーキの判定を6つのシーンで表示します。',
    cardMeta: '全6シーン・約5分',
    cardSvg: '<svg viewBox="0 0 120 72" fill="none" stroke="currentColor" stroke-width="2.2" ' +
      'stroke-linecap="round" stroke-linejoin="round">' +
      '<circle cx="46" cy="36" r="22"/>' +
      '<circle cx="74" cy="36" r="22"/>' +
      '<path d="M55 22 L50 28 M59 19 L54 25 M63 17.5 L58 23.5 M67 17.5 L62 23.5 M71 19 L66 25 M75 22 L70 28" ' +
      'stroke-width="1.2" opacity=".85"/>' +
      '<path d="M52 44 L57 50 M56 47 L61 53 M60 50 L65 56" stroke-width="1.2" opacity=".85"/>' +
      '<circle cx="60" cy="36" r="2.4" fill="#D94E41" stroke="none"/>' +
      '</svg>',
    steps: STEPS_LOGIC,
    audioMs: LG_AUDIO,
    prompts: LG_PROMPTS,
    draw: function () {
      if (S.lg1A > 0.01) lg1Draw(S.lg1A);
      if (S.lg2A > 0.01) lg2Draw(S.lg2A);
      if (S.lg3A > 0.01) lg3Draw(S.lg3A);
      if (S.lg4A > 0.01) lg4Draw(S.lg4A);
      if (S.lg5A > 0.01) lg5Draw(S.lg5A);
      if (S.lg6A > 0.01) drawScene6Generic(LG6, S.lg6, S.lg6A);
    },
    resetState: function () { lgResetAll(); },
    resetStep: function (st) { lgResetStep(st); },
    alphas: [
      ['lg1A', 'lg1AT'], ['lg2A', 'lg2AT'], ['lg3A', 'lg3AT'],
      ['lg4A', 'lg4AT'], ['lg5A', 'lg5AT'], ['lg6A', 'lg6AT']
    ]
  });
}());
