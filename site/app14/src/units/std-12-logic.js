/* ================================================================== */
/* 単元12（標準版）「論理 — 3つのことばでスマホも考える力も動く」          */
/*   src/units/std-12-logic.js                                        */
/*   厳密版 logic.js とは完全に分離したキー・状態・プロンプトを使う。    */
/*   （key: logic_std / S.lgs* / ステップID lgs1-*〜lgs4-* / プロンプト */
/*     lgs_venn・lgs_gate / アルファ S.lgs1A〜S.lgs4A）                  */
/*   build.mjs が template.html の IIFE 内（registerExternalUnit の位置）*/
/*   へ結合する独立した断片。外側とは registerExternalUnit だけでつながる。*/
/* ================================================================== */
(function () {
  'use strict';

  var LGS_TAU = Math.PI * 2;

  /* ------------------------------------------------------------------ */
  /* 音声の実測長（build 時に自動で埋まる。空なら dur だけで進行する）     */
  /* ------------------------------------------------------------------ */
  var STD_AUDIO_MS = {
    /*__AUTO_AUDIO_MS__*/
    'lgs1-hook': 28210,
    'lgs1-venn': 32609,
    'lgs1-play': 11040,
    'lgs2-counter': 36325,
    'lgs2-converse': 39630,
    'lgs2-demorgan': 34330,
    'lgs3-cpu': 35160,
    'lgs3-adder': 37410,
    'lgs3-play': 14820,
    'lgs3-scale': 29820,
    'lgs4-wrap': 31260,
  };

  /* 各ステップの設計尺（tick の進み具合を ms から決める） */
  var S1_DUR = [25000, 28000, 17000];
  var S2_DUR = [27000, 28000, 30000];
  var S3_DUR = [27000, 30000, 17000, 25000];
  var S4_DUR = [26000];

  /* ------------------------------------------------------------------ */
  /* 小道具（文字サイズは 1280 で 軸11px・数値14px・見出し16px を下限に）  */
  /* ------------------------------------------------------------------ */
  function lgsAs() { return fsAxis(); }
  function lgsNote() { return fsNote(); }
  function lgsVal() { return fsValue(); }
  function lgsTitle() { return fsTitle(); }
  function lgsLW() { return Math.max(1.3, 1.45 * fx()); }
  function lgsCue(p, a, b) { return clamp((p - a) / ((b - a) || 1), 0, 1); }
  function lgsRight() {
    var x = W - (W < 620 ? 54 : 58);
    return (typeof qSafeRight === 'function') ? qSafeRight(x) : x;
  }
  function lgsReserve() {
    return (typeof sliderReserve === 'function') ? sliderReserve() : 0;
  }
  function lgsFmt(v, n) { return Number(v).toFixed(n == null ? 1 : n); }

  /* 見出し（狭幅では中央付近の自然な区切りで2行に分ける） */
  function lgsHeading(txt, alpha, yTop) {
    var str = String(txt);
    var s = lgsTitle();
    var y = yTop == null ? H * 0.06 : yTop;
    if (alpha <= 0.01) return y;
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
      /* 行頭に句読点・閉じ括弧が来ないよう念のため前にずらす */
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

  /* 上部の数値帯（1行目は数値サイズ、2行目以降は注記サイズ） */
  function lgsTopStrip(lines, alpha, yTop) {
    if (alpha <= 0.01) return;
    var y = yTop == null ? H * 0.075 : yTop;
    for (var i = 0; i < lines.length; i++) {
      var str = String(lines[i]);
      var s = (i === 0 && str.length <= 38) ? lgsVal() : lgsNote();
      text(str, W / 2, y, {
        size: s, weight: i === 0 ? 700 : 600, alpha: alpha,
        color: i === 0 ? C.ink : C.light, maxWidth: W * 0.94
      });
      y += s * 1.65;
    }
  }

  /* 下部キャプション */
  function lgsCaption(lines, alpha, color, yBase) {
    if (alpha <= 0.01) return;
    var s = lgsNote();
    var y = (yBase == null ? H * (W < 620 ? 0.925 : 0.918) : yBase) -
      (lines.length - 1) * s * 1.45;
    for (var i = 0; i < lines.length; i++) {
      text(lines[i], W / 2, y + i * s * 1.45, {
        size: s, alpha: alpha, color: color || C.ink, maxWidth: W * 0.94
      });
    }
  }

  /* 塗り点 */
  function lgsDot(x, y, r, color, a) {
    if (a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = color || C.ink;
    ctx.beginPath();
    ctx.arc(x, y, Math.max(1.2, r), 0, LGS_TAU);
    ctx.fill();
    ctx.restore();
  }

  /* 角丸の枠（紙色で塗ってから縁取る） */
  function lgsFrame(x, y, w, h, alpha, stroke, seed) {
    if (alpha <= 0.01 || w < 2 || h < 2) return;
    ctx.save();
    ctx.globalAlpha = alpha * 0.96;
    ctx.fillStyle = '#FBF9F2';
    roundRectPath(x, y, w, h, Math.min(10, Math.min(w, h) * 0.14));
    ctx.fill();
    ctx.strokeStyle = stroke || 'rgba(34,34,34,.22)';
    ctx.lineWidth = Math.max(1, 1.1 * fx());
    ctx.stroke();
    ctx.restore();
    if (seed) {
      /* 手描き風に上辺をもう一度なぞる（塗りや枠を二重に見せない） */
      inkPts([[x + w * 0.06, y + 0.5], [x + w * 0.94, y + 0.5]], {
        color: C.ink, width: 0.9, jitter: 0.3, seed: seed, alpha: alpha * 0.18
      });
    }
  }

  /* チェックボックス */
  function lgsCheckbox(x, y, s, on, alpha) {
    if (alpha <= 0.01) return;
    var f = fx();
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = on ? C.verm : C.light;
    ctx.lineWidth = Math.max(1.2, 1.5 * f);
    roundRectPath(x - s / 2, y - s / 2, s, s, Math.min(4, s * 0.24));
    ctx.stroke();
    ctx.restore();
    if (on) {
      inkPts([[x - s * 0.28, y + s * 0.02], [x - s * 0.05, y + s * 0.26],
        [x + s * 0.32, y - s * 0.26]], {
        color: C.verm, width: Math.max(1.6, 2.2 * f), jitter: 0.15, seed: 71, alpha: alpha
      });
    }
  }

  /* 論理ゲート（AND / XOR）のシンボル（中心 x,y） */
  function lgsGate(x, y, w, h, kind, alpha, col) {
    if (alpha <= 0.01) return;
    var hh = h / 2, wb = w * 0.38, pts = [], i, t;
    var c = col || C.ink;
    pts.push([x, y - hh]);
    pts.push([x + wb, y - hh]);
    for (i = 1; i <= 10; i++) {
      t = -Math.PI / 2 + Math.PI * i / 10;
      pts.push([x + wb + Math.cos(t) * hh * 0.92, y + Math.sin(t) * hh]);
    }
    pts.push([x, y + hh]);
    pts.push([x, y - hh]);
    inkPts(pts, { color: c, width: lgsLW(), jitter: 0.25, seed: 801, alpha: alpha });
    if (kind === 'xor') {
      var arc = [];
      for (i = 0; i <= 10; i++) {
        t = -Math.PI / 2 + Math.PI * i / 10;
        arc.push([x - w * 0.10 + Math.cos(t) * hh * 0.34, y + Math.sin(t) * hh]);
      }
      inkPts(arc, { color: c, width: lgsLW(), jitter: 0.2, seed: 802, alpha: alpha });
    }
  }

  /* 電球（点灯で朱に塗る） */
  function lgsLamp(x, y, r, on, alpha) {
    if (alpha <= 0.01) return;
    var f = fx();
    ctx.save();
    ctx.globalAlpha = alpha * (on ? 1 : 0.5);
    ctx.beginPath();
    ctx.arc(x, y, Math.max(3, r), 0, LGS_TAU);
    if (on) {
      ctx.fillStyle = C.verm;
      ctx.fill();
    }
    ctx.strokeStyle = on ? C.verm : C.light;
    ctx.lineWidth = Math.max(1.2, 1.6 * f);
    ctx.stroke();
    ctx.restore();
    text(on ? '1' : '0', x, y, {
      size: Math.max(9.5, r * 1.05), weight: 700,
      color: on ? '#FBF9F2' : C.light, alpha: alpha
    });
  }

  /* 配線（通電すると朱・太め） */
  function lgsWire(pts, on, a, seed) {
    if (a <= 0.01) return;
    inkPts(pts, {
      color: on ? C.verm : C.light,
      width: Math.max(1.4, (on ? 2.2 : 1.5) * fx()),
      jitter: 0.2, seed: seed, alpha: a * (on ? 1 : 0.65)
    });
  }

  /* ベン図の塗り（切り抜き＋斜線） */
  function lgsClipCircle(cx, cy, r) {
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(1, r), 0, LGS_TAU);
    ctx.clip();
  }
  function lgsClipNotCircle(cx, cy, r, box) {
    var rr = Math.max(1, r);
    ctx.beginPath();
    ctx.rect(box.x0, box.y0, Math.max(1, box.w), Math.max(1, box.h));
    /* arc は前のサブパスに連結されるので moveTo で切り離す（evenodd で外側だけ） */
    ctx.moveTo(cx + rr, cy);
    ctx.arc(cx, cy, rr, 0, LGS_TAU);
    ctx.clip('evenodd');
  }
  function lgsHatchBox(box, alpha, verm) {
    if (alpha <= 0.02) return;
    var u = clamp(W / 1000, 0.8, 1.4);
    var gap = Math.max(4, 6 * u);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = verm ? 'rgba(217,78,65,0.15)' : 'rgba(43,91,132,0.10)';
    ctx.fillRect(box.x0, box.y0, box.w, box.h);
    ctx.strokeStyle = verm ? 'rgba(217,78,65,0.34)' : 'rgba(43,91,132,0.25)';
    ctx.lineWidth = Math.max(0.8, 1.0 * u);
    ctx.beginPath();
    for (var d = box.x0 - box.h; d < box.x0 + box.w + box.h; d += gap) {
      ctx.moveTo(d, box.y0 + box.h);
      ctx.lineTo(d + box.h, box.y0);
    }
    ctx.stroke();
    ctx.restore();
  }

  /* 円（手描き風の1周） */
  function lgsCircle(cx, cy, r, a, seed, color, width) {
    if (a <= 0.01 || r < 1) return;
    var pts = [], n = 64, i, t;
    for (i = 0; i <= n; i++) {
      t = i / n * LGS_TAU;
      pts.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]);
    }
    inkPts(pts, {
      color: color || C.ink, width: width == null ? lgsLW() : width,
      jitter: 0.35, seed: seed || 7, alpha: a
    });
  }

  /* 数直線の矢印バー（先端に矢印、閉じた端に塗り点） */
  function lgsBarArrow(xa, xb, y, dir, color, alpha, seed) {
    if (alpha <= 0.02) return;
    if (Math.abs(xb - xa) < 2) return;
    var f = fx();
    inkPts([[xa, y], [xb, y]], {
      color: color, width: Math.max(2.2, 3 * f), jitter: 0.2, seed: seed, alpha: alpha
    });
    var tip = (dir === 'right') ? xb : xa;
    var sgn = (dir === 'right') ? 1 : -1;
    var al = Math.max(6, 8 * f);
    inkPts([[tip, y], [tip - sgn * al, y - al * 0.8], [tip - sgn * al, y + al * 0.8], [tip, y]], {
      color: color, width: Math.max(1.4, 1.8 * f), jitter: 0.1, seed: seed + 1, alpha: alpha
    });
    lgsDot((dir === 'right') ? xa : xb, y, Math.max(2.6, 3.4 * f), color, alpha);
  }

  /* ================================================================== */
  /* 状態（lgs 接頭辞だけを触る）                                         */
  /* ================================================================== */
  /* 状態（lgs 接頭辞だけを触る）                                         */
  /* ================================================================== */
  function lgs1Reset() { S.lgs1Step = 0; S.lgs1P = 0; }
  function lgs2Reset() { S.lgs2Step = 0; S.lgs2P = 0; }
  function lgs3Reset() { S.lgs3Step = 0; S.lgs3P = 0; }
  function lgs4Reset() { S.lgs4Step = 0; S.lgs4P = 0; }

  function lgsResetAll() {
    var i;
    for (i = 1; i <= 4; i++) { S['lgs' + i + 'A'] = 0; S['lgs' + i + 'AT'] = 0; }
    S.lgsVenn = 0;
    S.lgsGate = 0;
    lgs1Reset();
    lgs2Reset();
    lgs3Reset();
    lgs4Reset();
  }

  /* 厳密版（logic.js）のシーン別アルファを落とす（切替時の残像防止） */
  function lgsKillStrict() {
    var i;
    for (i = 1; i <= 6; i++) { S['lg' + i + 'AT'] = 0; S['lg' + i + 'A'] = 0; }
  }

  /* ステップ移動時：自単元のシーンだけを立て、厳密版の残像を落とす */
  function lgsResetStep(st) {
    var n = st ? st.scene : 0, i;
    for (i = 1; i <= 4; i++) S['lgs' + i + 'AT'] = (n === i) ? 1 : 0;
    lgs1Reset();
    lgs2Reset();
    lgs3Reset();
    lgs4Reset();
    lgsKillStrict();
  }

  function lgsEnter(n) {
    var i;
    for (i = 1; i <= 4; i++) S['lgs' + i + 'AT'] = (n === i) ? 1 : 0;
  }

  /* ================================================================== */
  /* 小道具（追加分）                                                     */
  /* ================================================================== */
  function lgsProg(p, ms, dur) {
    /* 実音声の進捗 p があれば最優先（std-15 と同じ仕様） */
    return (p != null && isFinite(p)) ? clamp(p, 0, 1)
      : clamp((ms || 0) / (dur || 10000), 0, 1);
  }
  function lgsTxt(str, x, y, size, weight, color, a, align, maxW) {
    if (a <= 0.02) return;
    text(str, x, y, {
      size: size, weight: weight || 600, color: color || C.ink,
      alpha: a, align: align || 'center', maxWidth: maxW || W * 0.94
    });
  }
  function lgsArrow(x1, y1, x2, y2, color, a, seed) {
    if (a <= 0.02) return;
    var dx = x2 - x1, dy = y2 - y1, len = Math.max(1, Math.hypot(dx, dy));
    var ux = dx / len, uy = dy / len, al = Math.max(5, 7 * fx());
    inkPts([[x1, y1], [x2 - ux * al * 0.7, y2 - uy * al * 0.7]], {
      color: color || C.verm, width: Math.max(1.5, 2.0 * fx()),
      jitter: 0.15, seed: seed || 901, alpha: a
    });
    inkPts([[x2, y2], [x2 - ux * al - uy * al * 0.62, y2 - uy * al + ux * al * 0.62],
      [x2 - ux * al * 0.35, y2 - uy * al * 0.35],
      [x2 - ux * al + uy * al * 0.62, y2 - uy * al - ux * al * 0.62], [x2, y2]], {
      color: color || C.verm, width: Math.max(1.4, 1.8 * fx()),
      jitter: 0.12, seed: (seed || 901) + 1, alpha: a
    });
  }
  function lgsChip(cx, cy, w, h, main, sub, on, a, seed) {
    if (a <= 0.02 || w < 4 || h < 4) return;
    var x = cx - w / 2, y = cy - h / 2;
    lgsFrame(x, y, w, h, a, on ? C.verm : 'rgba(34,34,34,.28)', seed || 911);
    if (on) lgsDot(cx, y + h * 0.10, Math.max(2, h * 0.045), C.verm, a);
    lgsTxt(main, cx, sub ? cy - h * 0.10 : cy, lgsVal(), 700,
      on ? C.verm : C.ink, a, 'center', w * 0.92);
    if (sub) lgsTxt(sub, cx, cy + h * 0.27, lgsAs(), 600, C.light, a, 'center', w * 0.92);
  }
  function lgsVennGeo(cx, cy, r) {
    var rr = Math.max(2, r), sep = rr * 0.95;
    var cxA = cx - sep / 2, cxB = cx + sep / 2;
    return {
      r: rr, sep: sep, cxA: cxA, cxB: cxB, cy: cy,
      box: {
        x0: cxA - rr * 1.16, y0: cy - rr * 1.18,
        w: sep + rr * 2.32, h: rr * 2.36
      }
    };
  }
  function lgsVennFill(key, g, alpha, verm) {
    if (alpha <= 0.02) return;
    ctx.save();
    if (key === 'A') {
      lgsClipCircle(g.cxA, g.cy, g.r);
    } else if (key === 'B') {
      lgsClipCircle(g.cxB, g.cy, g.r);
    } else if (key === 'AB') {
      lgsClipCircle(g.cxA, g.cy, g.r);
      lgsClipCircle(g.cxB, g.cy, g.r);
    } else if (key === 'AUB') {
      lgsClipCircle(g.cxA, g.cy, g.r);
      lgsHatchBox(g.box, alpha, verm);
      ctx.restore();
      ctx.save();
      lgsClipCircle(g.cxB, g.cy, g.r);
      lgsClipNotCircle(g.cxA, g.cy, g.r, g.box);
      lgsHatchBox(g.box, alpha, verm);
      ctx.restore();
      return;
    } else if (key === 'Aonly') {
      lgsClipCircle(g.cxA, g.cy, g.r);
      lgsClipNotCircle(g.cxB, g.cy, g.r, g.box);
    } else if (key === 'notA') {
      lgsClipNotCircle(g.cxA, g.cy, g.r, g.box);
    } else if (key === 'notAB') {
      lgsClipNotCircle(g.cxA, g.cy, g.r, g.box);
      lgsClipNotCircle(g.cxB, g.cy, g.r, g.box);
    }
    lgsHatchBox(g.box, alpha, verm);
    ctx.restore();
  }
  function lgsVennBase(g, a, labelA, labelB, seedBase) {
    var as = lgsAs();
    lgsCircle(g.cxA, g.cy, g.r, a, (seedBase || 21));
    lgsCircle(g.cxB, g.cy, g.r, a, (seedBase || 21) + 10);
    if (labelA) lgsTxt(labelA, g.cxA - g.r * 0.38, g.cy - g.r - as * 0.85,
      as, 700, C.indigo, a, 'center', g.r * 1.75);
    if (labelB) lgsTxt(labelB, g.cxB + g.r * 0.38, g.cy - g.r - as * 0.85,
      as, 700, C.verm, a, 'center', g.r * 1.75);
  }

  var LGS_VENN_MODES = [
    { name: 'かつ', key: 'AB', hit: 24, note: '両方を満たす' },
    { name: 'または', key: 'AUB', hit: 74, note: 'どちらかを満たす' },
    { name: 'A でない', key: 'notA', hit: 48, note: '送料無料でない' },
    { name: 'A だけ（B でない）', key: 'Aonly', hit: 3, note: '無料だが評価4未満' }
  ];
  function lgsVennMode() {
    var k = clamp(Math.round(S.lgsVenn || 0), 0, 3);
    return { k: k, mode: LGS_VENN_MODES[k] };
  }
  var LGS_GATE_SEQ = [[0, 0], [0, 1], [1, 0], [1, 1]];
  function lgsGateIn() {
    var s = clamp(Math.round(S.lgsGate || 0), 0, 3);
    return LGS_GATE_SEQ[s];
  }
  /* サンプル商品12件：両方2 / Aのみ3 / Bのみ2 / どちらでもない5 */
  var LGS_PRODUCTS = [
    { a: 1, b: 1 }, { a: 1, b: 0 }, { a: 0, b: 1 }, { a: 0, b: 0 },
    { a: 1, b: 1 }, { a: 1, b: 0 }, { a: 0, b: 0 }, { a: 0, b: 1 },
    { a: 1, b: 0 }, { a: 0, b: 0 }, { a: 0, b: 0 }, { a: 0, b: 0 }
  ];
  function lgsProductHit(pr, key) {
    if (key === 'AB') return !!(pr.a && pr.b);
    if (key === 'AUB') return !!(pr.a || pr.b);
    if (key === 'notA') return !pr.a;
    if (key === 'Aonly') return !!(pr.a && !pr.b);
    return false;
  }

  /* ================================================================== */
  /* Scene 1：スマホも検索も動かす「3つのことば」                            */
  /* ================================================================== */
  function lgs1Enter(step) {
    lgsEnter(1);
    lgs1Reset();
    S.lgs1Step = step;
    S.lgs1P = 0;
  }
  function lgs1Tick(step, ms, p) {
    S.lgs1Step = step;
    S.lgs1P = lgsProg(p, ms, S1_DUR[step]);
  }

  function lgs1HookDraw(a, p) {
    var hb = lgsHeading('オンとオフだけのスマホが、どうやって計算するの？', a * 0.95, H * 0.045);
    var R = lgsRight();
    var y0 = hb + H * 0.03, y1 = H * 0.96;
    var midY = (y0 + y1) / 2;
    var f = fx();
    /* 点滅（p<0.36までパチパチ、以降は点灯で固定） */
    var flick = (p < 0.36) ? (Math.floor(p * 14) % 2 === 0) : true;
    var onA = a * lgsCue(p, 0.0, 0.08);
    /* 左：電球スイッチ */
    var sx = W * 0.155;
    var sR = Math.max(10, Math.min(W * 0.048, (y1 - y0) * 0.14));
    var lampY = midY - sR * 0.65;
    lgsLamp(sx, lampY, sR, flick, onA);
    lgsTxt(flick ? 'ON ＝ はい ＝ 1' : 'OFF ＝ いいえ ＝ 0', sx, lampY + sR + lgsAs() * 1.15,
      lgsVal(), 700, flick ? C.verm : C.light, onA, 'center', W * 0.26);
    lgsTxt('電気のオン・オフ', sx, lampY + sR + lgsAs() * 1.15 + lgsAs() * 1.45,
      lgsAs(), 600, C.light, onA, 'center', W * 0.26);
    /* 中央：魔法ブロック3つ（応用カードより後に、音声順で順次出現）。
       左右の配線も対応する中央チップの出現 ca に連動させる */
    var words = ['かつ', 'または', 'でない'];
    var wordCues = [[0.77, 0.81], [0.81, 0.85], [0.85, 0.89]];
    var mx = W * 0.465, mw = Math.min(W * 0.20, R * 0.30);
    var mh = Math.min((y1 - y0) * 0.18, W * 0.08);
    var i, cy3;
    var cas = [0, 0, 0];
    for (i = 0; i < 3; i++) {
      cy3 = midY + (i - 1) * (mh * 1.38);
      var ca = a * lgsCue(p, wordCues[i][0], wordCues[i][1]);
      cas[i] = ca;
      lgsWire([[sx + sR, lampY], [mx - mw / 2, cy3]], flick, ca * 0.85, 930 + i);
      lgsChip(mx, cy3, mw, mh, words[i], null, true, ca, 931 + i);
    }
    /* 右：3つの応用カード（中央の3ことばより先に、音声順で順次出現） */
    var apps = ['通販検索', '1＋1＝2 計算', '安全判断'];
    var appCues = [[0.39, 0.45], [0.48, 0.54], [0.56, 0.63]];
    var aw = Math.min(W * 0.26, R - (mx + mw / 2) - W * 0.035);
    aw = Math.max(aw, W * 0.17);
    var ax0 = R - aw, acx = ax0 + aw / 2;
    var ah = mh * 1.25;
    for (i = 0; i < 3; i++) {
      cy3 = midY + (i - 1) * (mh * 1.38);
      var aa = a * lgsCue(p, appCues[i][0], appCues[i][1]);
      /* 中央→右の配線は対応する中央チップの出現に連動（応用カードだけ先行中は未接続） */
      lgsWire([[mx + mw / 2, cy3], [ax0, cy3]], true, cas[i] * 0.9, 950 + i);
      lgsChip(acx, cy3, aw, ah, apps[i], null, i === 0, aa, 951 + i);
    }
    lgsTxt('たった3つのことば「論理」', W * 0.5, y1 - lgsNote() * 0.4,
      lgsNote(), 700, C.ink, a * lgsCue(p, 0.89, 0.95), 'center', R * 0.9);
    void f;
  }

  function lgs1VennDraw(a, p) {
    var hb = lgsHeading('「かつ」「または」「でない」のベン図', a * 0.95, H * 0.045);
    var R = lgsRight();
    var y0 = hb + H * 0.05, y1 = H * 0.97;
    var availH = Math.max(10, y1 - y0);
    /* 実音声ポーズ時刻に合わせたフェーズ切替（0.33未満は導入フェーズ） */
    var intro = (p < 0.33);
    var phase = intro ? 0 : ((p < 0.53) ? 0 : (p < 0.68 ? 1 : 2));
    var keys = ['AB', 'AUB', 'notA'];
    var names = ['A かつ B', 'A または B', 'A でない'];
    var hits = [24, 74, 48];
    var notes = ['両方満たす商品だけ', 'どちらか入っていれば全部', 'A の外側ぜんぶ'];
    var cx = W * 0.285;
    var r = Math.min(W * 0.125, availH * 0.30);
    var g = lgsVennGeo(cx, y0 + availH * 0.54, r);
    /* フェーズ切替直後の短いクロスフェード（区間長 0.20 / 0.15 / 0.32 で計算） */
    var localP = intro ? 0 : (phase === 0 ? (p - 0.33) / 0.20
      : (phase === 1 ? (p - 0.53) / 0.15 : (p - 0.68) / 0.32));
    var fade = lgsCue(localP, 0.0, 0.18);
    if (intro) {
      /* 導入：A円・B円だけを音声順に登場させ、塗りつぶしはまだしない */
      var aA = a * lgsCue(p, 0.13, 0.21), aB = a * lgsCue(p, 0.21, 0.29);
      lgsCircle(g.cxA, g.cy, g.r, aA, 21);
      lgsCircle(g.cxB, g.cy, g.r, aB, 31);
      lgsTxt('A：送料無料', g.cxA - g.r * 0.38, g.cy - g.r - lgsAs() * 0.85,
        lgsAs(), 700, C.indigo, aA, 'center', g.r * 1.75);
      lgsTxt('B：評価4以上', g.cxB + g.r * 0.38, g.cy - g.r - lgsAs() * 0.85,
        lgsAs(), 700, C.verm, aB, 'center', g.r * 1.75);
      lgsTxt('2つの条件を重ねる', cx, g.cy - r - lgsAs() * 2.1, lgsVal(), 700, C.verm,
        a * lgsCue(p, 0.02, 0.10), 'center', W * 0.5);
    } else {
      lgsVennFill(keys[phase], g, a * (0.55 + 0.45 * fade), true);
      lgsVennBase(g, a, 'A：送料無料', 'B：評価4以上', 21);
      lgsTxt(names[phase], cx, g.cy - r - lgsAs() * 2.1, lgsVal(), 700, C.verm,
        a * fade, 'center', W * 0.5);
    }
    /* 右パネル：件数と3条件の凡例（導入中は「— 件」で3条件すべてグレー） */
    var px = W * 0.525, pw = R - px;
    var ph = availH * 0.78, py = y0 + availH * 0.06;
    lgsFrame(px, py, pw, ph, a, 'rgba(34,34,34,.24)', 961);
    lgsTxt('ヒット商品（100件中）', px + pw / 2, py + ph * 0.14, lgsAs(), 700, C.light, a, 'center', pw * 0.94);
    lgsTxt(intro ? '— 件' : (hits[phase] + ' 件'), px + pw / 2, py + ph * 0.34, lgsTitle(), 700, C.verm,
      intro ? a : a * fade, 'center', pw * 0.92);
    lgsTxt(intro ? '条件で絞り込もう' : notes[phase], px + pw / 2, py + ph * 0.52, lgsAs(), 600, C.ink, a, 'center', pw * 0.9);
    var i, ry;
    for (i = 0; i < 3; i++) {
      var act = (!intro && i === phase);
      ry = py + ph * 0.68 + i * ph * 0.11;
      lgsDot(px + pw * 0.14, ry, Math.max(2, 3 * fx()), act ? C.verm : C.light,
        a * (act ? 1 : 0.55));
      lgsTxt(names[i], px + pw * 0.22, ry, lgsAs(), act ? 700 : 600,
        act ? C.verm : C.light, a, 'left', pw * 0.72);
    }
  }

  function lgs1PlayDraw(a) {
    var hb = lgsHeading('条件を切り替えて、塗られる場所を確かめよう！', a * 0.95, H * 0.045);
    var R = lgsRight();
    var rs = lgsReserve();
    var bot = H - rs;
    var y0 = hb + H * 0.055;
    var availH = Math.max(10, bot - y0 - H * 0.02);
    var vm = lgsVennMode();
    /* 左：ベン図 */
    var cx = W * 0.245;
    var r = Math.min(W * 0.105, availH * 0.27);
    var g = lgsVennGeo(cx, y0 + availH * 0.55, r);
    lgsVennFill(vm.mode.key, g, a, true);
    lgsVennBase(g, a, 'A：送料無料', 'B：評価4以上', 21);
    lgsTxt(vm.mode.name, cx, g.cy - r - lgsAs() * 2.0, lgsVal(), 700, C.verm, a, 'center', W * 0.42);
    /* 右：商品カード 4×3 */
    var gx = W * 0.47, gw = R - gx;
    var cols = 4, rows = 3, i, hitCount = 0;
    var gapX = W * 0.008, gapY = availH * 0.025;
    var cw = (gw - gapX * (cols - 1)) / cols;
    var ch = Math.min((availH * 0.78 - gapY * (rows - 1)) / rows, cw * 0.92);
    var gy0 = y0 + availH * 0.05;
    for (i = 0; i < 12; i++) {
      var c = i % cols, rw = Math.floor(i / cols);
      var x = gx + c * (cw + gapX), y = gy0 + rw * (ch + gapY);
      var pr = LGS_PRODUCTS[i];
      var hit = lgsProductHit(pr, vm.mode.key);
      if (hit) hitCount++;
      lgsFrame(x, y, cw, ch, a * (hit ? 1 : 0.45), hit ? C.verm : 'rgba(34,34,34,.18)', 970 + i);
      if (hit) lgsDot(x + cw * 0.82, y + ch * 0.16, Math.max(2, 2.6 * fx()), C.verm, a);
      if (W < 560) {
        var cardSize = Math.min(lgsAs(), Math.max(8, ch * 0.36));
        lgsTxt('#' + (i + 1), x + cw / 2, y + ch * 0.32, cardSize, 700,
          hit ? C.ink : C.light, a * (hit ? 1 : 0.7), 'center', cw * 0.92);
        lgsTxt((pr.a ? '無料' : '') + (pr.b ? '★4' : '') || '—', x + cw / 2, y + ch * 0.72,
          cardSize, 600, hit ? C.verm : C.light, a * (hit ? 1 : 0.7), 'center', cw * 0.92);
      } else {
        lgsTxt('商品' + (i + 1), x + cw / 2, y + ch * 0.30, lgsAs(), 700,
          hit ? C.ink : C.light, a * (hit ? 1 : 0.7), 'center', cw * 0.92);
        lgsTxt((pr.a ? '無料' : '—') + (pr.b ? ' ★4' : ''), x + cw / 2, y + ch * 0.62,
          lgsAs(), 600, hit ? C.verm : C.light, a * (hit ? 1 : 0.7), 'center', cw * 0.92);
      }
    }
    lgsTxt('ヒット ' + hitCount + ' / 12 件', gx + gw / 2, gy0 + rows * (ch + gapY) + lgsAs() * 1.1,
      lgsVal(), 700, C.verm, a, 'center', gw * 0.95);
  }

  /* ================================================================== */
  /* Scene 2：思い込みとミスを見抜く「論理のレンズ」                          */
  /* ================================================================== */
  function lgs2Enter(step) {
    lgsEnter(2);
    lgs2Reset();
    S.lgs2Step = step;
    S.lgs2P = 0;
  }
  function lgs2Tick(step, ms, p) {
    S.lgs2Step = step;
    S.lgs2P = lgsProg(p, ms, S2_DUR[step]);
  }

  function lgs2CounterDraw(a, p) {
    var hb = lgsHeading('たった1つの反例で、ウソを見抜く！', a * 0.95, H * 0.045);
    var R = lgsRight();
    var y0 = hb + H * 0.05, y1 = H * 0.97;
    var availH = Math.max(10, y1 - y0);
    var cx = W * 0.27, cy = y0 + availH * 0.55;
    var bigR = Math.min(W * 0.145, availH * 0.34);
    var inR = bigR * 0.54;
    var ix = cx + bigR * 0.16, iy = cy + bigR * 0.10;
    /* 外円・内円とラベルは 0.00〜0.12 で表示 */
    var circA = a * lgsCue(p, 0.00, 0.12);
    lgsCircle(cx, cy, bigR, circA, 41, C.indigo);
    lgsCircle(ix, iy, inR, circA, 42, C.verm);
    lgsTxt('偶数（2, 4, 6, 8…）', cx, cy - bigR - lgsAs() * 0.95, lgsAs(), 700, C.indigo, circA, 'center', W * 0.5);
    if (W < 560) {
      lgsTxt('4の倍数', ix, iy + inR * 0.22, lgsAs(), 700, C.verm, circA, 'center', inR * 1.6);
    } else {
      lgsTxt('4の倍数（4, 8, 12…）', ix, iy + inR * 0.35, lgsAs(), 700, C.verm, circA, 'center', inR * 2.2);
    }
    /* 数の配置：偶数だけのゾーン（左側）と内側 */
    var spots = (W < 560) ? [
      { n: '2', x: cx - bigR * 0.68, y: cy - bigR * 0.42, hot: 0 },
      { n: '6', x: cx - bigR * 0.72, y: cy + bigR * 0.08, hot: 1 },
      { n: '10', x: cx - bigR * 0.55, y: cy + bigR * 0.58, hot: 0 },
      { n: '4', x: ix - inR * 0.35, y: iy - inR * 0.48, hot: 0 },
      { n: '8', x: ix + inR * 0.42, y: iy - inR * 0.05, hot: 0 },
      { n: '12', x: ix - inR * 0.15, y: iy + inR * 0.62, hot: 0 }
    ] : [
      { n: '2', x: cx - bigR * 0.68, y: cy - bigR * 0.42, hot: 0 },
      { n: '6', x: cx - bigR * 0.72, y: cy + bigR * 0.08, hot: 1 },
      { n: '10', x: cx - bigR * 0.55, y: cy + bigR * 0.58, hot: 0 },
      { n: '4', x: ix - inR * 0.35, y: iy - inR * 0.45, hot: 0 },
      { n: '8', x: ix + inR * 0.35, y: iy + inR * 0.05, hot: 0 },
      { n: '12', x: ix, y: iy + inR * 0.75, hot: 0 }
    ];
    var i, sp, hotA, numA;
    /* 数字は 0.29〜0.38 で登場（6も最初は通常の墨色）。
       6の赤強調＋波紋＋★は 0.39〜0.46 で開始する */
    numA = a * lgsCue(p, 0.29, 0.38);
    for (i = 0; i < spots.length; i++) {
      sp = spots[i];
      hotA = sp.hot ? a * lgsCue(p, 0.39, 0.46) : 0;
      /* 6は二重描画せず1回だけ描く（強調前は墨・通常サイズ、強調後は赤・大サイズ） */
      var hotOn = !!(sp.hot && hotA >= 0.5);
      lgsTxt(sp.n, sp.x, sp.y, hotOn ? lgsTitle() : lgsVal(), 700,
        hotOn ? C.verm : C.ink, numA, 'center', bigR * 0.6);
      if (sp.hot) {
        /* 波紋・★は強調フェーズに同期 */
        var frac = (p * 2.4) % 1;
        lgsCircle(sp.x, sp.y, Math.max(2, bigR * (0.16 + frac * 0.22)), hotA * (1 - frac), 43, C.verm);
        lgsTxt('★', sp.x + bigR * 0.28, sp.y - bigR * 0.30, lgsVal(), 700, C.verm, hotA, 'center', bigR * 0.4);
      }
    }
    /* 右パネル：判定カード2つ */
    var px = W * 0.535, pw = R - px;
    var cw2 = pw, ch2 = availH * 0.34;
    var yA = y0 + availH * 0.08, yB = y0 + availH * 0.52;
    /* 上カード：枠＋問題文は 0.15〜0.24 で先に提示し、答えは 0.52〜0.60 で表示 */
    var aA = a * lgsCue(p, 0.15, 0.24), aAns = a * lgsCue(p, 0.52, 0.60);
    var aB = a * lgsCue(p, 0.73, 0.82);
    lgsFrame(px, yA, cw2, ch2, aA, C.verm, 51);
    lgsTxt('偶数 → 必ず4の倍数？', px + cw2 / 2, yA + ch2 * 0.22, lgsAs(), 700, C.ink, aA, 'center', cw2 * 0.92);
    lgsTxt('✕ ウソ！', px + cw2 / 2, yA + ch2 * 0.52, lgsTitle(), 700, C.verm, aAns, 'center', cw2 * 0.9);
    lgsTxt('★ 反例 6 → ウソ！', px + cw2 / 2, yA + ch2 * 0.82, lgsAs(), 700, C.verm, aAns, 'center', cw2 * 0.92);
    lgsFrame(px, yB, cw2, ch2, aB, C.indigo, 52);
    lgsTxt('4の倍数 → 必ず偶数？', px + cw2 / 2, yB + ch2 * 0.22, lgsAs(), 700, C.ink, aB, 'center', cw2 * 0.92);
    lgsTxt('◯ 本当！', px + cw2 / 2, yB + ch2 * 0.52, lgsTitle(), 700, C.indigo, aB, 'center', cw2 * 0.9);
    lgsTxt('すっぽり入る → 100%', px + cw2 / 2, yB + ch2 * 0.82, lgsAs(), 700, C.indigo, aB, 'center', cw2 * 0.92);
    /* 内→外の矢印（下カード全体と同時の 0.73〜0.82 で表示） */
    var aArr = aB;
    lgsArrow(ix + inR * 0.55, iy - inR * 0.55, cx + bigR * 0.78, cy - bigR * 0.62, C.indigo, aArr, 55);
  }

  function lgs2ConverseDraw(a, p) {
    var hb = lgsHeading('矢印を勝手にひっくり返さない！逆のワナ', a * 0.95, H * 0.045);
    var R = lgsRight();
    var y0 = hb + H * 0.04, y1 = H * 0.97;
    var availH = Math.max(10, y1 - y0);
    /* 左パネル：長方形の中に正方形 */
    var lx = W * 0.015, lw = W * 0.465;
    var ly = y0, lh = availH * 0.88;
    /* 左パネルの枠＋「長方形」＋「正方形」は 0.00〜0.14 で表示 */
    var aLeft0 = a * lgsCue(p, 0.00, 0.14);
    lgsFrame(lx, ly, lw, lh, aLeft0, 'rgba(34,34,34,.24)', 61);
    lgsTxt('長方形', lx + lw * 0.50, ly + lh * 0.10, lgsAs(), 700, C.indigo, aLeft0, 'center', lw * 0.8);
    var sqS = Math.min(lw * 0.28, lh * 0.28);
    var sqX = lx + lw * 0.10, sqY = ly + lh * 0.20;
    lgsFrame(sqX, sqY, sqS, sqS, aLeft0, C.verm, 62);
    lgsTxt('正方形', sqX + sqS / 2, sqY + sqS * 0.55, lgsAs(), 700, C.verm, aLeft0, 'center', sqS * 0.9);
    /* 横長長方形（反例）：正方形の右に明確に離して置く */
    var exX = sqX + sqS + lw * 0.08;
    var exW = Math.max(20, Math.min(lw * 0.40, lx + lw * 0.94 - exX));
    var exH = sqS * 0.52;
    var exY = sqY + (sqS - exH) / 2;
    /* 横長長方形＋下部注記は 0.44〜0.51 で表示 */
    var aEx = a * lgsCue(p, 0.44, 0.51);
    lgsFrame(exX, exY, exW, exH, aEx, C.verm, 63);
    lgsTxt('横長', exX + exW / 2, exY + exH * 0.55, lgsAs(), 700, C.verm,
      aEx, 'center', exW * 0.9);
    /* 判定行：左に色付きマーク、中央に矢印、右横に1行テキスト */
    var a1 = a * lgsCue(p, 0.17, 0.25), a2 = a * lgsCue(p, 0.32, 0.40);
    var ay1 = ly + lh * 0.62, ay2 = ly + lh * 0.80;
    lgsTxt('◯', lx + lw * 0.10, ay1, lgsVal(), 700, C.indigo, a1, 'center', lw * 0.12);
    lgsArrow(lx + lw * 0.18, ay1, lx + lw * 0.44, ay1, C.indigo, a1, 65);
    lgsTxt('正方形 → 長方形 本当！', lx + lw * 0.48, ay1, lgsAs(), 700, C.indigo, a1, 'left', lw * 0.50);
    lgsTxt('✕', lx + lw * 0.10, ay2, lgsVal(), 700, C.verm, a2, 'center', lw * 0.12);
    lgsArrow(lx + lw * 0.44, ay2, lx + lw * 0.18, ay2, C.verm, a2, 67);
    lgsTxt('長方形 → 正方形 ウソ！', lx + lw * 0.48, ay2, lgsAs(), 700, C.verm, a2, 'left', lw * 0.50);
    lgsTxt('横長の長方形が反例', lx + lw * 0.50, ay2 + lgsAs() * 1.35, lgsAs(), 600, C.verm, aEx, 'center', lw * 0.95);
    /* 右パネル：広告カード */
    var rx = W * 0.52, rw = R - rx;
    var ry = ly, rh = lh;
    /* 右パネルの枠＋「広告のワナ」＋上段は 0.54〜0.63 で表示（正方形の話の最中に出さない） */
    var aR1 = a * lgsCue(p, 0.54, 0.63), aR2 = a * lgsCue(p, 0.74, 0.82);
    lgsFrame(rx, ry, rw, rh, aR1, 'rgba(34,34,34,.24)', 71);
    lgsTxt('広告のワナ', rx + rw / 2, ry + rh * 0.10, lgsVal(), 700, C.ink, aR1, 'center', rw * 0.9);
    var rowY1 = ry + rh * 0.26, rowY2 = ry + rh * 0.68;
    lgsTxt('満点者 → この問題集', rx + rw / 2, rowY1, lgsAs(), 700, C.ink, aR1, 'center', rw * 0.94);
    lgsTxt('（仮に本当でも）', rx + rw / 2, rowY1 + lgsAs() * 1.5, lgsAs(), 600, C.light, aR1, 'center', rw * 0.9);
    lgsArrow(rx + rw * 0.5, rowY1 + lgsAs() * 2.2, rx + rw * 0.5, rowY2 - lgsAs() * 1.15, C.verm, aR2, 75);
    lgsTxt('逆にする？', rx + rw * 0.56, (rowY1 + lgsAs() * 2.2 + rowY2 - lgsAs() * 1.15) / 2,
      lgsAs(), 700, C.verm, aR2, 'left', rw * 0.42);
    lgsTxt('この問題集 → 満点', rx + rw / 2, rowY2, lgsAs(), 700, C.verm, aR2, 'center', rw * 0.94);
    lgsTxt('✕ 逆は別問題！', rx + rw / 2, rowY2 + lgsAs() * 1.5, lgsAs(), 700, C.verm, aR2, 'center', rw * 0.9);
  }

  function lgs2DemorganDraw(a, p) {
    var hb = lgsHeading('否定すると「または」と「かつ」が入れかわる', a * 0.95, H * 0.045);
    var R = lgsRight();
    var y0 = hb + H * 0.05, y1 = H * 0.97;
    var availH = Math.max(10, y1 - y0);
    var cy = y0 + availH * 0.52;
    var r = Math.min(W * 0.082, availH * 0.26);
    var gL = lgsVennGeo(W * 0.225, cy, r);
    var gR = lgsVennGeo(W * 0.775, cy, r);
    /* 左ベン図：0.00〜0.16で枠表示、0.16〜0.28で塗り・ラベル強調。p>0.64で少し薄くして右へ視線を移す */
    var thinL = (p > 0.64) ? 0.65 : 1;
    var aLeftFrame = a * lgsCue(p, 0.00, 0.16) * thinL;
    var aLeft = a * lgsCue(p, 0.16, 0.28) * thinL;
    /* 右ベン図の枠は 0.32〜0.42 から薄めに待機表示（まだ塗り・「開催！」は出さない） */
    var aRightFrame = a * lgsCue(p, 0.32, 0.42);
    var aRight = a * lgsCue(p, 0.64, 0.73);
    lgsVennFill('AUB', gL, aLeft, true);
    lgsVennBase(gL, aLeftFrame, null, null, 81);
    lgsTxt('雨', gL.cxA - r * 0.3, gL.cy + r * 0.1, lgsVal(), 700, C.ink, aLeft, 'center', r);
    lgsTxt('強風', gL.cxB + r * 0.3, gL.cy + r * 0.1, lgsVal(), 700, C.ink, aLeft, 'center', r * 1.2);
    lgsVennFill('notAB', gR, aRight, false);
    lgsVennBase(gR, aRightFrame, null, null, 83);
    lgsTxt('雨', gR.cxA - r * 0.3, gR.cy + r * 0.1, lgsVal(), 700, C.light, aRightFrame, 'center', r);
    lgsTxt('強風', gR.cxB + r * 0.3, gR.cy + r * 0.1, lgsVal(), 700, C.light, aRightFrame, 'center', r * 1.2);
    /* 中央：入れかえマーク */
    var mx = W * 0.5, mw = Math.min(W * 0.17, (gR.box.x0 - gL.box.x0 - gL.box.w) * 0.9 + W * 0.05);
    mw = Math.max(44, mw);
    var swapA = a * lgsCue(p, 0.79, 0.87);
    var mh = availH * 0.30;
    lgsChip(mx, cy - mh * 0.18, mw, mh * 0.52, 'でない', null, true, swapA, 91);
    lgsTxt('または ⇄ かつ', mx, cy + mh * 0.34, lgsVal(), 700, C.verm, swapA, 'center', mw * 1.9);
    lgsTxt('入れかえ！', mx, cy + mh * 0.34 + lgsAs() * 1.8, lgsAs(), 700, C.verm, swapA, 'center', mw * 1.9);
    /* 下部ラベル */
    lgsTxt('雨 または 強風 → 中止', gL.cxA + gL.sep / 2, gL.cy + r + lgsAs() * 1.9,
      lgsVal(), 700, C.verm, aLeft, 'center', gL.box.w * 0.98);
    lgsTxt('雨でない かつ 強風でない → 開催！', gR.cxA + gR.sep / 2, gR.cy + r + lgsAs() * 1.9,
      lgsVal(), 700, C.indigo, aRight, 'center', gR.box.w * 1.05);
    lgsTxt('中止エリア', gL.cxA + gL.sep / 2, gL.cy - r - lgsAs() * 1.7, lgsAs(), 700, C.verm, aLeft, 'center', gL.box.w * 0.9);
    lgsTxt('開催エリア', gR.cxA + gR.sep / 2, gR.cy - r - lgsAs() * 1.7, lgsAs(), 700, C.indigo, aRightFrame, 'center', gR.box.w * 0.9);
  }

  /* ================================================================== */
  /* Scene 3：電気のスイッチだけで「1＋1＝2」                                */
  /* ================================================================== */
  function lgs3Enter(step) {
    lgsEnter(3);
    lgs3Reset();
    S.lgs3Step = step;
    S.lgs3P = 0;
  }
  function lgs3Tick(step, ms, p) {
    S.lgs3Step = step;
    S.lgs3P = lgsProg(p, ms, S3_DUR[step]);
  }

  function lgsCpuCard(x, y, w, h, kind, A, B, a, seed) {
    var out = (kind === 'and') ? (A && B) : (A ^ B);
    var midY = y + h * 0.46;
    lgsFrame(x, y, w, h, a, out ? C.verm : 'rgba(34,34,34,.24)', seed);
    lgsTxt(kind === 'and' ? 'AND' : 'XOR', x + w / 2, y + h * 0.13, lgsVal(), 700,
      out ? C.verm : C.ink, a, 'center', w * 0.9);
    lgsTxt(kind === 'and' ? 'かつ' : 'ちがうよ', x + w / 2, y + h * 0.13 + lgsAs() * 1.55,
      lgsAs(), 600, C.light, a, 'center', w * 0.9);
    /* lgsGate は x＝左端。出力右端は x + w*0.38 + (h/2)*0.92 */
    var gw = w * 0.26, gh = h * 0.30;
    var gx = x + w * 0.40, ox = x + w * 0.86;
    var jx = x + w * 0.32;
    var inX = (kind === 'xor') ? gx - gw * 0.06 : gx;
    var outX = gx + gw * 0.38 + (gh / 2) * 0.92;
    var glowX = gx + (gw * 0.38 + gh * 0.46) * 0.5;
    var lx2 = x + w * 0.20;
    var lr = Math.max(8, Math.min(w, h) * 0.075);
    lgsTxt('A', lx2 - lr * 1.7, y + h * 0.33, lgsAs(), 700, C.ink, a, 'center', lr * 2);
    lgsTxt('B', lx2 - lr * 1.7, y + h * 0.59, lgsAs(), 700, C.ink, a, 'center', lr * 2);
    lgsWire([[lx2 + lr, y + h * 0.33], [jx, y + h * 0.33], [jx, midY - gh * 0.22], [inX, midY - gh * 0.22]], !!A, a, seed + 1);
    lgsWire([[lx2 + lr, y + h * 0.59], [jx, y + h * 0.59], [jx, midY + gh * 0.22], [inX, midY + gh * 0.22]], !!B, a, seed + 2);
    lgsLamp(lx2, y + h * 0.33, lr, !!A, a);
    lgsLamp(lx2, y + h * 0.59, lr, !!B, a);
    if (out) lgsDot(glowX, midY, Math.max(6, gh * 0.62), C.verm, a * 0.16);
    lgsGate(gx, midY, gw, gh, kind, a, out ? C.verm : C.ink);
    lgsWire([[outX, midY], [ox - lr, midY]], out, a, seed + 3);
    lgsLamp(ox, midY, lr, out, a);
    lgsTxt(out ? '点灯！' : '消灯', ox, midY + lr * 1.9, lgsAs(), 700, out ? C.verm : C.light, a, 'center', w * 0.3);
    lgsTxt(kind === 'and' ? '両方オンで光る' : '片方だけオンで光る', x + w / 2, y + h * 0.79,
      lgsAs(), 700, out ? C.verm : C.ink, a, 'center', w * 0.92);
    lgsTxt('いま A=' + A + ' B=' + B + ' → ' + (out ? '1' : '0'), x + w / 2, y + h * 0.92,
      lgsAs(), 600, C.light, a, 'center', w * 0.92);
  }

  function lgs3CpuDraw(a, p) {
    var hb = lgsHeading('スマホの頭脳は小さな電気スイッチの集合', a * 0.95, H * 0.045);
    var R = lgsRight();
    var y0 = hb + H * 0.04, y1 = H * 0.97;
    var availH = Math.max(10, y1 - y0);
    /* 実音声の発話に連動した入力シーケンス（機械的4等分は廃止） */
    var seq = (p < 0.50) ? [0, 0] : (p < 0.64 ? [1, 1] : (p < 0.76 ? [1, 0] : (p < 0.86 ? [0, 1] : [1, 1])));
    var gap = W * 0.025;
    var cw = (R - W * 0.015 - gap) / 2;
    var ch = availH * 0.86;
    var cyTop = y0 + availH * 0.04;
    /* カードは 0.28〜0.38 でフェードイン（0.50までは (0,0) で落ち着かせる） */
    var cardA = a * lgsCue(p, 0.28, 0.38);
    lgsCpuCard(W * 0.015, cyTop, cw, ch, 'and', seq[0], seq[1], cardA, 101);
    lgsCpuCard(W * 0.015 + cw + gap, cyTop, cw, ch, 'xor', seq[0], seq[1], cardA, 111);
    lgsTxt('A=' + seq[0] + ' ／ B=' + seq[1] + ' の組み合わせ', W * 0.5, y1 - lgsNote() * 0.5,
      lgsNote(), 700, C.ink, cardA, 'center', R * 0.9);
  }

  function lgsAdderCircuit(x, y, w, h, A, B, a, seed) {
    var carry = A && B, sum = A ^ B;
    var lr = Math.max(8, Math.min(w * 0.09, h * 0.11));
    var ax = x + w * 0.10, ayTop = y + h * 0.26, ayBot = y + h * 0.74;
    /* lgsGate は x＝左端。入力は左端、出力右端は x + w*0.38 + (h/2)*0.92 */
    var gx = x + w * 0.44, gateW = w * 0.20, gateH = h * 0.26;
    var ox = x + w * 0.88;
    var jxA = x + w * 0.24, jxB = x + w * 0.32;
    var andInTopY = ayTop - gateH * 0.22, andInBotY = ayTop + gateH * 0.22;
    var xorInTopY = ayBot - gateH * 0.22, xorInBotY = ayBot + gateH * 0.22;
    var xorInX = gx - gateW * 0.06;
    var outX = gx + gateW * 0.38 + (gateH / 2) * 0.92;
    var glowX = gx + (gateW * 0.38 + gateH * 0.46) * 0.5;
    lgsTxt('A', ax - lr * 1.6, ayTop, lgsAs(), 700, C.ink, a, 'center', lr * 2);
    lgsTxt('B', ax - lr * 1.6, ayBot, lgsAs(), 700, C.ink, a, 'center', lr * 2);
    lgsLamp(ax, ayTop, lr, !!A, a);
    lgsLamp(ax, ayBot, lr, !!B, a);
    /* A 配線：AND 上入力へ ＋ XOR 上入力へ分岐（分岐点 jxA） */
    lgsWire([[ax + lr, ayTop], [jxA, ayTop], [jxA, andInTopY], [gx, andInTopY]], !!A, a, seed + 1);
    lgsWire([[jxA, ayTop], [jxA, xorInTopY], [xorInX, xorInTopY]], !!A, a, seed + 2);
    /* B 配線：XOR 下入力へ ＋ AND 下入力へ分岐（分岐点 jxB） */
    lgsWire([[ax + lr, ayBot], [jxB, ayBot], [jxB, xorInBotY], [xorInX, xorInBotY]], !!B, a, seed + 3);
    lgsWire([[jxB, ayBot], [jxB, andInBotY], [gx, andInBotY]], !!B, a, seed + 4);
    lgsDot(jxA, ayTop, Math.max(1.8, lr * 0.24), A ? C.verm : C.light, a);
    lgsDot(jxB, ayBot, Math.max(1.8, lr * 0.24), B ? C.verm : C.light, a);
    if (carry) lgsDot(glowX, ayTop, Math.max(6, gateH * 0.62), C.verm, a * 0.16);
    if (sum) lgsDot(glowX, ayBot, Math.max(6, gateH * 0.62), C.verm, a * 0.16);
    lgsGate(gx, ayTop, gateW, gateH, 'and', a, carry ? C.verm : C.ink);
    lgsGate(gx, ayBot, gateW, gateH, 'xor', a, sum ? C.verm : C.ink);
    lgsWire([[outX, ayTop], [ox - lr, ayTop]], carry, a, seed + 5);
    lgsWire([[outX, ayBot], [ox - lr, ayBot]], sum, a, seed + 6);
    lgsLamp(ox, ayTop, lr, carry, a);
    lgsLamp(ox, ayBot, lr, sum, a);
    lgsTxt('AND・2の位', glowX, ayTop - gateH * 0.95, lgsAs(), 700, carry ? C.verm : C.ink, a, 'center', w * 0.34);
    lgsTxt('くり上がり', ox, ayTop - lr * 1.9, lgsAs(), 600, carry ? C.verm : C.light, a, 'center', w * 0.24);
    lgsTxt('XOR・1の位', glowX, ayBot + gateH * 0.95, lgsAs(), 700, sum ? C.verm : C.ink, a, 'center', w * 0.34);
    lgsTxt('答え', ox, ayBot + lr * 1.9, lgsAs(), 600, sum ? C.verm : C.light, a, 'center', w * 0.24);
  }

  function lgs3AdderDraw(a, p) {
    var hb = lgsHeading('ANDとXORで「1＋1＝2」が完成！', a * 0.95, H * 0.045);
    var R = lgsRight();
    var y0 = hb + H * 0.04, y1 = H * 0.97;
    var availH = Math.max(10, y1 - y0);
    var rows = [
      { A: 0, B: 0, label: '0＋0 → 00（0）' },
      { A: 1, B: 0, label: '1＋0 → 01（1）' },
      { A: 0, B: 1, label: '0＋1 → 01（1）' },
      { A: 1, B: 1, label: '1＋1 → 10（2）★くり上がり' }
    ];
    /* 実音声の4パターン発話タイミングに完全同期（機械的4等分は廃止）。
       p>=0.44 は最後まで 1＋1 で AND 点灯を維持する */
    var idx = (p < 0.21) ? 0 : (p < 0.32 ? 1 : (p < 0.44 ? 2 : 3));
    var cur = rows[idx];
    /* 左：半加算器回路 */
    var lw = W * 0.46;
    var lh = availH * 0.72;
    lgsAdderCircuit(W * 0.02, y0 + availH * 0.10, lw, lh, cur.A, cur.B, a, 121);
    /* 右：4パターン一覧 */
    var px = W * 0.525, pw = R - px;
    var rowH = availH * 0.15, i;
    for (i = 0; i < 4; i++) {
      var ry = y0 + availH * 0.03 + i * (rowH + availH * 0.027);
      var act = (i === idx);
      /* 右一覧カードの出現キューも各 idx の開始時刻に揃える（開始から +0.06 でフェードイン） */
      var rowStarts = [0.10, 0.21, 0.32, 0.44];
      var ra = a * (act ? 1 : 0.45) * lgsCue(p, rowStarts[i], rowStarts[i] + 0.06);
      lgsFrame(px, ry, pw, rowH, ra, act ? C.verm : 'rgba(34,34,34,.2)', 131 + i);
      lgsTxt(rows[i].label, px + pw / 2, ry + rowH * 0.55, lgsAs(), 700,
        act ? C.verm : C.ink, ra, 'center', pw * 0.92);
    }
    /* 下部：決めポーズ */
    var showBig = a * lgsCue(p, 0.73, 0.81);
    lgsTxt('1 ＋ 1 ＝ 10₂（＝ 2）！', W * 0.5, y1 - lgsTitle() * 0.55, lgsTitle(), 700, C.verm,
      showBig, 'center', R * 0.92);
  }

  function lgs3PlayDraw(a) {
    var hb = lgsHeading('AとBを切り替えて「1＋1＝2」を見よう！', a * 0.95, H * 0.045);
    var R = lgsRight();
    var rs = lgsReserve();
    var bot = H - rs;
    var y0 = hb + H * 0.045;
    var availH = Math.max(10, bot - y0);
    var inp = lgsGateIn();
    var A = inp[0], B = inp[1];
    var carry = A && B, sum = A ^ B;
    /* 左：半加算器回路 */
    var lw = W * 0.52;
    lgsAdderCircuit(W * 0.015, y0 + availH * 0.10, lw, availH * 0.74, A, B, a, 141);
    /* 右：大きな二進数表示 */
    var px = W * 0.565, pw = R - px;
    var ph = availH * 0.80, py = y0 + availH * 0.06;
    lgsFrame(px, py, pw, ph, a, (carry) ? C.verm : 'rgba(34,34,34,.24)', 151);
    lgsTxt('A ＋ B ＝', px + pw / 2, py + ph * 0.13, lgsVal(), 700, C.ink, a, 'center', pw * 0.92);
    var bigSize = Math.min(lgsTitle() * 1.7, pw * 0.42);
    lgsTxt((carry ? '1' : '0') + (sum ? '1' : '0') + '₂', px + pw / 2, py + ph * 0.36,
      bigSize, 700, carry ? C.verm : C.ink, a, 'center', pw * 0.95);
    lgsTxt(A + ' ＋ ' + B + ' ＝ ' + ((carry ? '1' : '0') + (sum ? '1' : '0') + '₂') +
      (carry ? '（＝ 2）' : (sum ? '（＝ 1）' : '（＝ 0）')),
      px + pw / 2, py + ph * 0.55, lgsAs(), 700, carry ? C.verm : C.ink, a, 'center', pw * 0.92);
    var lr = Math.max(7, Math.min(pw * 0.10, ph * 0.09));
    lgsLamp(px + pw * 0.30, py + ph * 0.74, lr, carry, a);
    lgsTxt('2の位', px + pw * 0.30, py + ph * 0.90, lgsAs(), 600, carry ? C.verm : C.light, a, 'center', pw * 0.4);
    lgsLamp(px + pw * 0.70, py + ph * 0.74, lr, sum, a);
    lgsTxt('1の位', px + pw * 0.70, py + ph * 0.90, lgsAs(), 600, sum ? C.verm : C.light, a, 'center', pw * 0.4);
  }

  function lgsMiniBlock(x, y, w, h, a, seed) {
    lgsFrame(x, y, w, h, a, 'rgba(34,34,34,.3)', seed);
    lgsDot(x + w * 0.34, y + h * 0.42, Math.max(1.6, h * 0.09), C.verm, a);
    lgsDot(x + w * 0.66, y + h * 0.42, Math.max(1.6, h * 0.09), C.indigo, a);
    lgsDot(x + w * 0.5, y + h * 0.70, Math.max(1.6, h * 0.09), C.ink, a * 0.7);
  }

  function lgs3ScaleDraw(a, p) {
    var hb = lgsHeading('何億個も並べれば、ゲームもAIも動く！', a * 0.95, H * 0.045);
    var R = lgsRight();
    var y0 = hb + H * 0.04, y1 = H * 0.97;
    var availH = Math.max(10, y1 - y0);
    /* 左：1ビット → たくさんのブロックへズームアウト */
    var spread = lgsCue(p, 0.15, 0.38);
    var areaX = W * 0.02, areaW = W * 0.46;
    var blockY = y0 + availH * 0.30;
    var bw = Math.min(areaW / 14, availH * 0.20), bh = bw * 0.72;
    var startX = areaX + areaW / 2 - bw / 2;
    var i, bx;
    for (i = 0; i < 14; i++) {
      bx = startX + (areaX + i * (areaW / 13) - bw / 2 - startX) * spread;
      lgsMiniBlock(bx, blockY, bw, bh, a * lgsCue(p, 0.02, 0.14), 161 + i);
    }
    lgsTxt(spread < 0.95 ? '1ビットの足し算ブロック' : '64ビット並べれば何百京通りも！',
      areaX + areaW / 2, blockY + bh + lgsAs() * 1.9, lgsAs(), 700, C.indigo, a, 'center', areaW * 0.98);
    lgsTxt('くり返すと掛け算・割り算も', areaX + areaW / 2, blockY + bh + lgsAs() * 3.6,
      lgsAs(), 600, C.light, a * lgsCue(p, 0.39, 0.48), 'center', areaW * 0.98);
    /* 右：CPUチップ */
    var chipW = Math.min(W * 0.30, (R - W * 0.54) * 0.70);
    chipW = Math.max(36, chipW);
    var chipH = Math.min(chipW * 0.62, availH * 0.38);
    var chipCx = (W * 0.54 + R) / 2;
    var chipX = chipCx - chipW / 2, chipY = y0 + availH * 0.14;
    var chipA = a * lgsCue(p, 0.55, 0.65);
    var pin, pinN = 6;
    for (pin = 0; pin < pinN; pin++) {
      var pxp = chipX + chipW * (0.12 + pin * 0.76 / (pinN - 1));
      lgsWire([[pxp, chipY], [pxp, chipY - chipH * 0.16]], true, chipA, 181 + pin);
      lgsWire([[pxp, chipY + chipH], [pxp, chipY + chipH * 1.16]], true, chipA, 191 + pin);
      var pyp = chipY + chipH * (0.14 + pin * 0.72 / (pinN - 1));
      lgsWire([[chipX, pyp], [chipX - chipW * 0.13, pyp]], true, chipA, 201 + pin);
      lgsWire([[chipX + chipW, pyp], [chipX + chipW * 1.13, pyp]], true, chipA, 211 + pin);
    }
    lgsFrame(chipX, chipY, chipW, chipH, chipA, C.ink, 221);
    lgsTxt('CPU', chipX + chipW / 2, chipY + chipH * 0.42, lgsTitle(), 700, C.ink, chipA, 'center', chipW * 0.9);
    lgsTxt('論理スイッチ何十億個', chipX + chipW / 2, chipY + chipH * 0.70, lgsAs(), 600, C.light, chipA, 'center', chipW * 0.94);
    /* チップ直下に横3列のアイコン（縦積みにしない） */
    var icons = ['ゲーム', '動画', 'AI'];
    var iconRowW = Math.min(chipW * 1.35, R - W * 0.54);
    iconRowW = Math.max(48, iconRowW);
    var igap = iconRowW * 0.06;
    var iw = (iconRowW - igap * 2) / 3;
    var ih = Math.max(16, Math.min(chipH * 0.42, availH * 0.16));
    var iyTop = chipY + chipH + availH * 0.07;
    for (i = 0; i < 3; i++) {
      var ia = a * lgsCue(p, 0.68 + i * 0.07, 0.75 + i * 0.07);
      var icx = chipCx - iconRowW / 2 + iw / 2 + i * (iw + igap);
      var srcX = chipX + chipW * (0.20 + i * 0.30);
      lgsWire([[srcX, chipY + chipH], [srcX, chipY + chipH + ih * 0.25], [icx, iyTop]], true, ia, 231 + i);
      lgsDot(icx, iyTop, Math.max(2, 3 * fx()), C.verm, ia);
      lgsFrame(icx - iw / 2, iyTop, iw, ih, ia, C.verm, 241 + i);
      lgsTxt(icons[i], icx, iyTop + ih * 0.55, lgsAs(), 700, C.verm, ia, 'center', iw * 0.92);
    }
  }

  /* ================================================================== */
  /* Scene 4：まとめ                                                       */
  /* ================================================================== */
  function lgs4Enter(step) {
    lgsEnter(4);
    lgs4Reset();
    S.lgs4Step = step;
    S.lgs4P = 0;
  }
  function lgs4Tick(step, ms, p) {
    S.lgs4Step = step;
    S.lgs4P = lgsProg(p, ms, S4_DUR[step]);
  }

  function lgs4WrapDraw(a, p) {
    var hb = lgsHeading('「はい・いいえ」の3ルールが、すべてをつくる', a * 0.95, H * 0.045);
    var R = lgsRight();
    var y0 = hb + H * 0.03, y1 = H * 0.97;
    var availH = Math.max(10, y1 - y0);
    /* 下部カードの中心を先に決め、上部バッジも同じ中心に置く */
    var words = ['かつ', 'または', 'でない'];
    var gapW = W * 0.03;
    var cw = (R - W * 0.015 - gapW * 2) / 3;
    var chh = availH * 0.42;
    var cy0 = y0 + availH * 0.34;
    var bw = Math.min(cw * 0.86, W * 0.22), bh = availH * 0.20;
    var by = y0 + bh / 2 + availH * 0.02;
    var i;
    /* 上部3バッジ（かつ / または / でない）は下部成果カードの後に出現。
       開始 0.56 / 0.60 / 0.64 から各 +0.05 でフェードイン */
    for (i = 0; i < 3; i++) {
      var cardCxB = W * 0.015 + i * (cw + gapW) + cw * 0.5;
      var ca = a * lgsCue(p, 0.56 + i * 0.04, 0.61 + i * 0.04);
      lgsChip(cardCxB, by, bw, bh, words[i], null, true, ca, 251 + i);
    }
    /* 下部：横3列の成果カード */
    var cards = [
      { no: '1', t: '条件で絞り込む', s: 'ネット通販・データ検索' },
      { no: '2', t: '思い込みとミスを防ぐ', s: '反例・逆のワナ・否定の入れ替え' },
      { no: '3', t: '電気で計算する', s: 'AND＋XOR → スマホの頭脳' }
    ];
    var numR = Math.min(Math.max(6, cw * 0.09), chh * 0.16);
    /* 下部成果カードは音声順に先に出現（1→2→3） */
    var cardCues = [[0.02, 0.09], [0.13, 0.22], [0.32, 0.41]];
    for (i = 0; i < 3; i++) {
      var ca2 = a * lgsCue(p, cardCues[i][0], cardCues[i][1]);
      var cx3 = W * 0.015 + i * (cw + gapW);
      var cardCx = cx3 + cw * 0.5;
      lgsFrame(cx3, cy0, cw, chh, ca2, 'rgba(34,34,34,.26)', 261 + i);
      lgsDot(cardCx, cy0 + chh * 0.22, numR, C.verm, ca2);
      lgsTxt(cards[i].no, cardCx, cy0 + chh * 0.22, lgsAs(), 700, '#FBF9F2', ca2, 'center', cw * 0.6);
      lgsTxt(cards[i].t, cardCx, cy0 + chh * 0.42, lgsAs(), 700, C.ink, ca2, 'center', cw * 0.92);
      lgsTxt(cards[i].s, cardCx, cy0 + chh * 0.68, lgsAs(), 600, C.light, ca2, 'center', cw * 0.92);
      /* 上部バッジ→下部カードの矢印3本は 0.66〜0.72 で表示 */
      lgsArrow(cardCx, by + bh / 2 + 4, cardCx, cy0 - 4, C.verm,
        a * lgsCue(p, 0.66, 0.72), 271 + i);
    }
    lgsTxt('論理は、考える力もデジタルの世界も支える設計図！', W * 0.5, y1 - lgsNote() * 0.6,
      lgsNote(), 700, C.ink, a * lgsCue(p, 0.73, 0.82), 'center', R * 0.92);
  }

  /* ================================================================== */
  /* シーン振り分け                                                        */
  /* ================================================================== */
  function lgsDrawScene(n, a) {
    var step = S['lgs' + n + 'Step'] | 0;
    var p = S['lgs' + n + 'P'] || 0;
    if (n === 1) {
      if (step === 0) lgs1HookDraw(a, p);
      else if (step === 1) lgs1VennDraw(a, p);
      else lgs1PlayDraw(a);
    } else if (n === 2) {
      if (step === 0) lgs2CounterDraw(a, p);
      else if (step === 1) lgs2ConverseDraw(a, p);
      else lgs2DemorganDraw(a, p);
    } else if (n === 3) {
      if (step === 0) lgs3CpuDraw(a, p);
      else if (step === 1) lgs3AdderDraw(a, p);
      else if (step === 2) lgs3PlayDraw(a);
      else lgs3ScaleDraw(a, p);
    } else if (n === 4) {
      lgs4WrapDraw(a, p);
    }
  }

  /* ================================================================== */
  /* 体験（lgs_venn / lgs_gate）の状態とプロンプト                        */
  /* ================================================================== */
  function lgsSetVenn(v) {
    S.lgsVenn = clamp(Math.round(v), 0, 3);
    if (nValue) nValue.textContent = String(S.lgsVenn);
  }
  function lgsSetGate(v) {
    S.lgsGate = clamp(Math.round(v), 0, 3);
    if (nValue) nValue.textContent = String(S.lgsGate);
  }

  function lgsVennText() {
    var m = lgsVennMode();
    var hit = 0, i;
    for (i = 0; i < LGS_PRODUCTS.length; i++) {
      if (lgsProductHit(LGS_PRODUCTS[i], m.mode.key)) hit++;
    }
    return '条件「' + m.mode.name + '」 ／ ' + hit + ' / 12 件';
  }
  function lgsGateText() {
    var inp = lgsGateIn();
    var A = inp[0], B = inp[1];
    return 'A = ' + A + ' ／ B = ' + B + ' ／ 和 ' + (A ^ B) + '・くり上がり ' + (A & B);
  }

  function lgsPromptText() {
    var k = promptKind();
    if (k === 'lgs_venn') return lgsVennText();
    if (k === 'lgs_gate') return lgsGateText();
    return '';
  }

  function lgsSyncReadout() {
    if (!readoutEl) return;
    var want = lgsPromptText();
    if (!want) return;
    if (readoutEl.textContent !== want) readoutEl.textContent = want;
  }

  var LGS_PROMPTS = {
    lgs_venn: {
      title: '条件を切り替えてみよう',
      hint: 'スライダー（または ← → キー）で「かつ／または／Aでない／Aだけ（Bでない）」を切り替えると、ベン図の塗られる場所と商品カードのヒットが同時に変わります。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: '条件の組み合わせ',
        min: 0, max: 3, step: 1,
        get: function () { return clamp(Math.round(S.lgsVenn || 0), 0, 3); },
        set: function (v) { lgsSetVenn(v); },
        format: function (v) { return String(Math.round(v)); },
        valueText: function () { return lgsVennText(); }
      },
      onShow: function () { if (nValue) nValue.textContent = String(clamp(Math.round(S.lgsVenn || 0), 0, 3)); },
      readout: function () { lgsSyncReadout(); }
    },
    lgs_gate: {
      title: '入力を切り替えて、足し算を見よう',
      hint: 'スライダー（または ← → キー）で入力 A と B の組み合わせを変えると、1の位とくり上がりの電球、式の答えが連動します。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: '入力 A・B',
        min: 0, max: 3, step: 1,
        get: function () { return clamp(Math.round(S.lgsGate || 0), 0, 3); },
        set: function (v) { lgsSetGate(v); },
        format: function (v) { return String(Math.round(v)); },
        valueText: function () { return lgsGateText(); }
      },
      onShow: function () { if (nValue) nValue.textContent = String(clamp(Math.round(S.lgsGate || 0), 0, 3)); },
      readout: function () { lgsSyncReadout(); }
    }
  };

  /* ================================================================== */
  /* 11ステップ                                                          */
  /* ================================================================== */
  var STEPS_LOGIC_STD = [
    /* ---- Scene 1：スマホも検索も動かす「3つのことば」 ---- */
    {
      id: 'lgs1-hook', unit: 'logic_std', scene: 1, dur: 25000, voiceAt: 0.25,
      speech: 'スマホやパソコンの中にあるのは、実は「電気のオンとオフ」――つまり「はい」と「いいえ」、もしくは「ゼロ」と「いち」の二種類だけです。なのにどうして、ネットの商品を検索したり、一たす一は二と計算したり、車の自動ブレーキを判断したりできるのでしょう。その秘密は、たった三つのことば――「かつ」「または」「でない」を組み合わせる「論理」のルールにあります。',
      enter: function () { lgs1Enter(0); },
      tick: function (p, ms) { lgs1Tick(0, ms, p); }
    },
    {
      id: 'lgs1-venn', unit: 'logic_std', scene: 1, dur: 28000, voiceAt: 0.25,
      speech: 'まずは身近なネット通販の絞り込みで見てみましょう。二つの条件、「A：送料無料」の円と、「B：評価四以上」の円を重ねます。「A かつ B」は、二つの円が重なったど真ん中だけ。両方満たす商品です。「A または B」は、どちらかの円に入っていれば全部オッケー。そして「A でない」は、A の円の外側ぜんぶになります。たったこの三つで、どんな複雑な条件もハッキリ切り分けられます。',
      enter: function () { lgs1Enter(1); },
      tick: function (p, ms) { lgs1Tick(1, ms, p); }
    },
    {
      id: 'lgs1-play', unit: 'logic_std', scene: 1, dur: 17000, voiceAt: 0.25,
      interactive: true, interactiveKind: 'lgs_venn',
      speech: 'スライダーで条件を切り替えてみてください。「かつ」「または」「でない」を選ぶだけで、選ばれるエリアと商品の件数がガラッと変わるのが一目でわかりますよ。',
      enter: function () { lgs1Enter(2); },
      tick: function (p, ms) { lgs1Tick(2, ms, p); }
    },
    /* ---- Scene 2：思い込みとミスを見抜く「論理のレンズ」 ---- */
    {
      id: 'lgs2-counter', unit: 'logic_std', scene: 2, dur: 27000, voiceAt: 0.25,
      speech: 'この円の重なりを使うと、思い込みやウソも一瞬で見抜けます。たとえば「偶数なら、かならず四の倍数だ」と言われたら本当でしょうか。二、四、六、八……ほら、「六」は偶数なのに四の倍数ではありませんよね。こんなふうに当てはまらない例――「反例」をたった一つ見つけるだけで、その主張はウソだと確定します。逆に「四の倍数なら、かならず偶数だ」は、四の倍数の円が偶数の円にすっぽり入るので、百パーセント本当です。',
      enter: function () { lgs2Enter(0); },
      tick: function (p, ms) { lgs2Tick(0, ms, p); }
    },
    {
      id: 'lgs2-converse', unit: 'logic_std', scene: 2, dur: 28000, voiceAt: 0.25,
      speech: '日常のニュースや広告でとても多いのが、矢印を勝手にひっくり返してしまう「逆のワナ」です。たとえば「正方形なら、かならず長方形の仲間」は本当ですよね。でも矢印を逆にした「長方形なら、かならず正方形」はウソです。横長の長方形という反例があるからです。たとえば広告で「満点をとった人はみんな、この問題集を使っていた」と書いてあって、それが仮に本当だとしても、「この問題集を使えば必ず満点がとれる」とは限りません。矢印の向きを確かめるだけで、思い込みにだまされなくなります。',
      enter: function () { lgs2Enter(1); },
      tick: function (p, ms) { lgs2Tick(1, ms, p); }
    },
    {
      id: 'lgs2-demorgan', unit: 'logic_std', scene: 2, dur: 30000, voiceAt: 0.25,
      speech: 'もう一つ、安全チェックのプログラムで絶対に間違えてはいけないルールがあります。運動会の案内で「雨、または、強風なら中止」と決めたとしましょう。では逆に、「開催できる」のはどんな日でしょう。「雨でない、または、強風でない」ではありません！それだと大雨でも無風なら開催になってしまいますよね。正しくは「雨でない、かつ、強風でない」――両方クリアが必須です。こんなふうに条件を裏返すときは、「または」と「かつ」がパチンと入れ替わるんです。',
      enter: function () { lgs2Enter(2); },
      tick: function (p, ms) { lgs2Tick(2, ms, p); }
    },
    /* ---- Scene 3：電気のスイッチだけで「1＋1＝2」を計算する奇跡！ ---- */
    {
      id: 'lgs3-cpu', unit: 'logic_std', scene: 3, dur: 27000, voiceAt: 0.25,
      speech: 'さあ、最初の謎に戻りましょう。電気のオンとオフしか知らないスマホが、どうやって「一たす一は二」を計算しているのでしょう。実はスマホの頭脳の中には、二本の電気信号から答えを出す超ちいさなスイッチが並んでいます。両方オンのときだけ光る「かつ（AND）スイッチ」。そして、片方だけがオン、つまり、二つの入力がちがうときだけ光る「ちがうよ（XOR）スイッチ」。なんと、この二つを並べるだけで足し算ができちゃうんです。',
      enter: function () { lgs3Enter(0); },
      tick: function (p, ms) { lgs3Tick(0, ms, p); }
    },
    {
      id: 'lgs3-adder', unit: 'logic_std', scene: 3, dur: 30000, voiceAt: 0.25,
      speech: '実際に「A たす B」を二進数で試してみましょう。ゼロたすゼロは、どちらも消えて「ゼロゼロ」。一たすゼロや、ゼロたす一は、片方だけオンなので XOR が光って「ゼロ一」、つまり「一」です。そして運命の「一たす一」！両方オンなので、左の AND がピカッと光って「くり上がり」になり、右の XOR は消えてゼロになります。並べて読むと「一ゼロ」――二進数でぴったり「二」！電気のオンとオフだけで、本当に足し算ができたんです。',
      enter: function () { lgs3Enter(1); },
      tick: function (p, ms) { lgs3Tick(1, ms, p); }
    },
    {
      id: 'lgs3-play', unit: 'logic_std', scene: 3, dur: 17000, voiceAt: 0.25,
      interactive: true, interactiveKind: 'lgs_gate',
      speech: 'スライダーで入力 A と B のスイッチをオン・オフしてみましょう。「一たす一」にした瞬間、左の「くり上がり電球」がピカッと光って二進数の「一ゼロ」、つまり二になるのを確認してみてください。',
      enter: function () { lgs3Enter(2); },
      tick: function (p, ms) { lgs3Tick(2, ms, p); }
    },
    {
      id: 'lgs3-scale', unit: 'logic_std', scene: 3, dur: 25000, voiceAt: 0.25,
      speech: 'たった二つのスイッチで一桁の足し算ができましたよね。この足し算回路を横に六十四個並べれば、何百京という巨大な足し算が一瞬でできます。足し算をくり返せば掛け算になり、引き算も割り算もできます。今あなたがこの動画を見ているスマホもパソコンも、実は「かつ・または・でない」の超ちいさなスイッチが何十億個も詰まった、巨大な論理の積み木なんです。',
      enter: function () { lgs3Enter(3); },
      tick: function (p, ms) { lgs3Tick(3, ms, p); }
    },
    /* ---- Scene 4：「はい・いいえ」の3ルールが、考える力もスマホもつくる ---- */
    {
      id: 'lgs4-wrap', unit: 'logic_std', scene: 4, dur: 26000, voiceAt: 0.25,
      speech: '通販でぴったりの商品を探す絞り込み。反例や「逆のワナ」、そして否定のひっくり返しで思い込みやミスを防ぐ知恵。さらに、電気のオンとオフだけで一たす一は二を計算するスマホの頭脳。すべて、たった三つのことば――「かつ」「または」「でない」から生まれています。論理は、私たちの考える力も、デジタルの世界そのものも支える一番シンプルな設計図なんです。',
      enter: function () { lgs4Enter(0); },
      tick: function (p, ms) { lgs4Tick(0, ms, p); }
    }
  ];

  /* ================================================================== */
  /* 高校数学メモ（シーンごとに平易なひとこと）                            */
  /* ================================================================== */
  var LGS_MATH_NOTES = {
    1: {
      title: '条件は「はい・いいえ」で表せる',
      eqs: '条件 A を満たす → はい（真）\n満たさない → いいえ（偽）\n1 ＝ はい ／ 0 ＝ いいえ',
      body: 'コンピュータは「はい／いいえ」しか扱えません。だから条件を「かつ・または・でない」で組み合わせ、図（ベン図）で重なりを整理します。'
    },
    2: {
      title: '反例・逆・否定の入れ替え',
      eqs: '「A ならば B」が偽 ⇔ 反例が1つある\n「A または B」の否定 ＝ 「A でない かつ B でない」\n（ド・モルガンの法則）',
      body: '反例を1つ見つければ主張は偽。矢印を逆にすると別の主張になるので要注意。否定すると「または」と「かつ」が入れ替わります（ド・モルガンの法則）。'
    },
    3: {
      title: '論理ゲートと半加算器',
      eqs: 'AND：両方1のときだけ1（くり上がり）\nXOR：ちがうときだけ1（1の位）\n半加算器：1＋1 ＝ 10₂（＝2）',
      body: 'ANDとXORを1つずつ組み合わせた回路（半加算器）で、1桁の足し算ができます。これを64個並べたのがCPUの加算器の基本です。'
    },
    4: {
      title: '論理のまとめ',
      eqs: 'かつ ＝ 両方 ／ または ＝ どちらか\nでない ＝ 外側',
      body: '検索の絞り込みも、思い込みのチェックも、CPUの計算も、すべて「かつ・または・でない」の組み合わせです。'
    }
  };

  /* ================================================================== */
  /* ミッション（体験のお題）                                             */
  /* ================================================================== */
  var LGS_MISSION_GOALS = {
    lgs_venn: {
      goal: 'お題：スライダーを「A でない」まで動かして、塗られる場所が丸の外側に変わるのを見よう',
      clearText: 'クリア！「でない」は丸の外側ぜんぶを塗る！',
      check: function (v) { return Math.round(v) === 2; }
    },
    lgs_gate: {
      goal: 'お題：入力 A・B を 1 と 1 にして、くり上がりの電球が光るのを確かめよう',
      clearText: 'クリア！1＋1 でくり上がりが光って 10（2）になった！',
      check: function (v) { return Math.round(v) === 3; }
    }
  };

  /* ================================================================== */
  /* 登録                                                                */
  /* ================================================================== */
  lgsResetAll();

  registerExternalUnit({
    key: 'logic_std',
    order: 11,
    hiddenCard: true,
    title: '論理 — 3つのことばでスマホも考える力も動く',
    short: '論理',
    sub: '— かつ・または・でないで検索も計算もつくる',
    sceneTitles: {
      1: 'スマホも検索も動かす「3つのことば」',
      2: '思い込みとミスを見抜く「論理のレンズ」',
      3: '電気のスイッチだけで「1＋1＝2」を計算する奇跡！',
      4: '「はい・いいえ」の3ルールが、考える力もスマホもつくる'
    },
    total: 4,
    endTitle: '3つのことばが、考える力もスマホもつくる',
    endText: '通販の絞り込みも、反例や逆のワナを見抜く目も、1＋1＝2 を計算するスマホの頭脳も。すべて「かつ・または・でない」の論理から生まれています。',
    canvasLabel: 'Scene1は、電気のオン・オフ（はい・いいえ）から「かつ・または・でない」の3つのことばが生まれ、通販検索のベン図で条件の絞り込みを学ぶ場面。Scene2は、反例1つでウソを見抜く包含図、矢印を逆にする「逆のワナ」、否定すると「または」と「かつ」が入れ替わるド・モルガンの法則を、雨と強風の中止・開催条件で確かめる場面。Scene3は、ANDとXORという小さな電気スイッチを組み合わせた半加算器で「1＋1＝10₂（2）」を作る回路と、それを何億個も並べたCPUのスケール演出。Scene4は、検索・思い込み防止・計算という3つの成果が同じ論理から生まれることをまとめる場面。',
    steps: STEPS_LOGIC_STD,
    draw: function () {
      var i;
      for (i = 1; i <= 4; i++) {
        if (S['lgs' + i + 'A'] > 0.01) lgsDrawScene(i, S['lgs' + i + 'A']);
      }
    },
    prompts: LGS_PROMPTS,
    exGlyph: function (a, b, c, d, e) {
      return UNITS.logic && UNITS.logic.exGlyph ? UNITS.logic.exGlyph(a, b, c, d, e) : null;
    },
    audioMs: STD_AUDIO_MS,
    mathNotes: LGS_MATH_NOTES,
    missionGoals: LGS_MISSION_GOALS,
    resetState: function () { lgsResetAll(); },
    resetStep: function (st) { lgsResetStep(st); },
    alphas: [
      ['lgs1A', 'lgs1AT'], ['lgs2A', 'lgs2AT'], ['lgs3A', 'lgs3AT'], ['lgs4A', 'lgs4AT']
    ]
  });
}());
