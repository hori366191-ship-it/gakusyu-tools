/* ================================================================== */
/* 単元14「ベクトル — 向きと大きさで世界を動かす」                       */
/*   src/units/vec.js                                                  */
/*   build.mjs が template.html の IIFE 内（registerExternalUnit の位置） */
/*   へ結合する独立した断片。外側とは registerExternalUnit だけでつながる。 */
/*   数値モデル・セリフ・dur / voiceAt は 14_ai.md（設計書）を正とする。   */
/* ================================================================== */
(function () {
  'use strict';

  var DEG = Math.PI / 180;
  var TAU = Math.PI * 2;

  /* ------------------------------------------------------------------ */
  /* 音声の実測長（round(ファイルサイズ / 12) - 60 ms）                    */
  /*   audio/nemo/vc*.mp3 のサイズから算出。作り直したらここを更新する。   */
  /*   ※この単元のナレーションは男性（男声2）。                            */
  /* ------------------------------------------------------------------ */
  var VC_AUDIO = {
    'vc1-arrow': 12384, 'vc1-river': 11160, 'vc1-balance': 15624,
    'vc2-comp': 20304, 'vc2-play': 8712, 'vc2-flight': 9648, 'vc2-rel': 19872,
    'vc3-dot': 12648, 'vc3-cg': 14304, 'vc3-work': 13464, 'vc3-play': 7632,
    'vc4-ai': 16008, 'vc4-play': 6336, 'vc4-word': 16872, 'vc4-dim': 19200,
    'vc5-reflect': 9864, 'vc5-3d': 14952, 'vc5-normal': 8520,
    'vc6-recap': 14904, 'vc6-kinds-1': 18264, 'vc6-kinds-2': 11568,
    'vc6-many': 32328, 'vc6-close': 12936
  };

  /* 各シーンの設計尺（tick の進み具合を ms から決めるための定数） */
  var VC1_DUR = [13000, 11800, 16200];
  var VC2_DUR = [20900, 9300, 10200, 20500];
  var VC3_DUR = [13200, 14900, 8200, 14100];
  var VC4_DUR = [16600, 7900, 17500, 19800];
  var VC5_DUR = [10500, 9100, 15600];

  /* ------------------------------------------------------------------ */
  /* 小道具（手描き風の共通部品）                                          */
  /* ------------------------------------------------------------------ */
  function vcF() { return fx(); }
  /* 文字サイズ（1280 で 軸11 / 数値14 / 見出し16 を目安に下限を守る） */
  function vcAxisSize() { return Math.max(9.5, 9.7 * vcF()); }
  function vcNumSize() { return Math.max(11, 11.9 * vcF()); }
  function vcHeadSize(txt) {
    var base = Math.max(12, 13.6 * vcF());
    if (!txt) return base;
    var fit = (W * 0.94) / Math.max(1, String(txt).length) * 0.96;
    return Math.max(11.5, Math.min(16, Math.min(base + 4, fit)));
  }
  function vcLineW() { return Math.max(1.3, 1.45 * vcF()); }
  function vcArrowW() { return Math.max(1.8, 2.2 * vcF()); }
  function vcRightLimit() { return W - (W < 620 ? 54 : 58); }
  function vcCue(p, a, b) { return clamp((p - a) / ((b - a) || 1), 0, 1); }
  function vcFmt(v, n) { return v.toFixed(n == null ? 1 : n); }

  /* 矢印（軸・頭）。head を省略すると画面幅に応じた大きさ */
  function vcArrow(x1, y1, x2, y2, color, width, alpha, head) {
    if (alpha <= 0.01) return;
    var dx = x2 - x1, dy = y2 - y1;
    var len = Math.sqrt(dx * dx + dy * dy);
    if (len < 1) return;
    var hs = head == null ? Math.max(6.5, 8.5 * vcF()) : head;
    hs = Math.min(hs, len * 0.55);
    var ang = Math.atan2(dy, dx);
    inkPts([[x1, y1], [x2, y2]], {
      color: color, width: width, jitter: 0.22, seed: 501, alpha: alpha
    });
    inkPts([[x2, y2], [x2 - Math.cos(ang - 0.40) * hs, y2 - Math.sin(ang - 0.40) * hs]], {
      color: color, width: width * 0.95, jitter: 0.12, seed: 502, alpha: alpha
    });
    inkPts([[x2, y2], [x2 - Math.cos(ang + 0.40) * hs, y2 - Math.sin(ang + 0.40) * hs]], {
      color: color, width: width * 0.95, jitter: 0.12, seed: 503, alpha: alpha
    });
  }

  /* 点（節点） */
  function vcDot(x, y, alpha, color, r) {
    if (alpha <= 0.01) return;
    var rr = r == null ? Math.max(2.2, 2.8 * vcF()) : r;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color || C.ink;
    ctx.beginPath();
    ctx.arc(x, y, rr, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  /* 円弧（角度はラジアン・画面座標） */
  function vcArc(cx, cy, r, a0, a1, color, alpha, width) {
    if (alpha <= 0.01 || r <= 0.5) return;
    var pts = [], N = Math.max(8, Math.round(Math.abs(a1 - a0) / 0.12)), i, t;
    for (i = 0; i <= N; i++) {
      t = a0 + (a1 - a0) * i / N;
      pts.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]);
    }
    inkPts(pts, {
      color: color || C.verm, width: width == null ? vcLineW() : width,
      jitter: 0.22, seed: 510, alpha: alpha
    });
  }

  /* 角度の目盛り付き円弧＋ラベル */
  function vcAngle(cx, cy, r, a0, a1, label, alpha, color, dx, dy) {
    if (alpha <= 0.01) return;
    vcArc(cx, cy, r, a0, a1, color || C.verm, alpha);
    var mid = (a0 + a1) / 2;
    text(label, cx + Math.cos(mid) * r * 1.36 + (dx || 0),
      cy + Math.sin(mid) * r * 1.36 + (dy || 0), {
        size: vcAxisSize(), color: color || C.verm, alpha: alpha, weight: 700,
        maxWidth: W * 0.36
      });
  }

  /* 見出し（広い画面は1行、狭幅は行分け。16px を上限に入る範囲で最大化） */
  function vcHeading(lines, alpha, yTop) {
    var narrow = W < 620;
    var arr = narrow ? lines : [lines.join('')];
    var maxLen = 0, i, s;
    for (i = 0; i < arr.length; i++) maxLen = Math.max(maxLen, arr[i].length);
    s = Math.min(16, Math.max(12, (W * 0.94) / Math.max(1, maxLen) * 0.96));
    var y = yTop == null ? H * 0.045 : yTop;
    for (i = 0; i < arr.length; i++) {
      text(arr[i], W / 2, y + s * 0.7 + i * s * 1.35, {
        size: s, weight: 700, alpha: alpha, maxWidth: W * 0.94
      });
    }
    return y + s * 1.35 * arr.length;
  }

  /* 行を重ねて描く（行間は文字サイズから決める） */
  function vcStack(items, alpha, yTop) {
    var y = yTop == null ? H * 0.10 : yTop;
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      var s = it.size == null ? vcNumSize() : it.size;
      text(it.text, W / 2, y + s * 0.62, {
        size: s, weight: it.weight || 700, color: it.color || C.ink,
        alpha: alpha * (it.alpha == null ? 1 : it.alpha), maxWidth: W * 0.94
      });
      y += s * 1.5;
    }
    return y;
  }

  function vcValueStrip(lines, alpha, yTop) {
    var items = [], i;
    for (i = 0; i < lines.length; i++) {
      items.push(typeof lines[i] === 'string' ? { text: lines[i] } : lines[i]);
    }
    return vcStack(items, alpha, yTop);
  }

  function vcCaption(lines, alpha, color) {
    var s = vcNumSize();
    var y = H * 0.90 - (lines.length - 1) * s * 1.5;
    for (var i = 0; i < lines.length; i++) {
      text(lines[i], W / 2, y + i * s * 1.5, {
        size: s, alpha: alpha, color: color || C.ink, maxWidth: W * 0.94
      });
    }
  }

  /* 地面・水面の線 */
  function vcLine(x0, y0, x1, y1, color, alpha, seed, width, dash) {
    inkPts([[x0, y0], [x1, y1]], {
      color: color, width: width == null ? vcLineW() : width,
      jitter: 0.28, seed: seed || 520, alpha: alpha, dash: dash
    });
  }

  /* ================================================================== */
  /* 状態のリセット（vc 接頭辞のフィールドだけを触る）                     */
  /* ================================================================== */
  function vc1Reset() { S.vc1Step = 0; S.vc1Ms = 0; S.vc1P = 0; }
  function vc2Reset() {
    S.vc2Step = 0; S.vc2Ms = 0; S.vc2P = 0;
    S.vc2Theta = 90;
  }
  function vc3Reset() {
    S.vc3Step = 0; S.vc3Ms = 0; S.vc3P = 0;
    S.vc3Theta = 35;
  }
  function vc4Reset() {
    S.vc4Step = 0; S.vc4Ms = 0; S.vc4P = 0;
    S.vc4Phi = 70;
  }
  function vc5Reset() { S.vc5Step = 0; S.vc5Ms = 0; S.vc5P = 0; }
  function vc6Reset() {
    if (!S.vc6) {
      S.vc6 = {
        step: 0, ms: 0, dot: [], cur: -1, typeOn: [], typeLit: [], ex: [], exLit: [],
        baseA: 0, kindsA: 0, gridA: 0, closeA: 0, tan: 0
      };
    }
    s6gReset(S.vc6);
  }

  function vcResetAll() {
    S.vc1A = 0; S.vc1AT = 0; S.vc2A = 0; S.vc2AT = 0;
    S.vc3A = 0; S.vc3AT = 0; S.vc4A = 0; S.vc4AT = 0;
    S.vc5A = 0; S.vc5AT = 0; S.vc6A = 0; S.vc6AT = 0;
    vc1Reset(); vc2Reset(); vc3Reset(); vc4Reset(); vc5Reset(); vc6Reset();
  }

  function vcResetStep(st) {
    S.vc1AT = 0; S.vc2AT = 0; S.vc3AT = 0;
    S.vc4AT = 0; S.vc5AT = 0; S.vc6AT = 0;
    S.vc1A = 0; S.vc2A = 0; S.vc3A = 0;
    S.vc4A = 0; S.vc5A = 0; S.vc6A = 0;
    vc1Reset(); vc2Reset(); vc3Reset(); vc4Reset(); vc5Reset(); vc6Reset();
    S.vcScene = st ? st.scene : 0;
  }

  /* シーン別アルファは、どのステップの enter でも全シーン分を決め直す */
  function vcEnter(n) {
    S.vc1AT = (n === 1) ? 1 : 0;
    S.vc2AT = (n === 2) ? 1 : 0;
    S.vc3AT = (n === 3) ? 1 : 0;
    S.vc4AT = (n === 4) ? 1 : 0;
    S.vc5AT = (n === 5) ? 1 : 0;
    S.vc6AT = (n === 6) ? 1 : 0;
  }

  /* ================================================================== */
  /* Scene 1：向きと大きさをセットで扱う                                   */
  /* ================================================================== */
  function vc1Enter(step) {
    vcEnter(1);
    vc1Reset();
    S.vc1Step = step;
    S.vc1P = 0;
  }
  function vc1Tick(step, ms) {
    S.vc1Step = step;
    S.vc1Ms = ms;
    S.vc1P = clamp(ms / VC1_DUR[step], 0, 1);
  }

  function vc1Geo() {
    var narrow = W < 620;
    var u = Math.min(W * (narrow ? 0.062 : 0.055), H * (narrow ? 0.115 : 0.085));
    var oy = H * (narrow ? 0.90 : 0.80);
    return {
      narrow: narrow,
      u: u,
      ox: W * (narrow ? 0.28 : 0.34),
      oy: oy,
      bankY: oy - 4.6 * u
    };
  }

  /* 水面（波線と流れの向き） */
  function vc1Water(g, a) {
    var i, k, y, pts;
    for (i = 0; i < 3; i++) {
      y = lerp(g.bankY, g.oy, (i + 0.6) / 3.4);
      pts = [];
      for (k = 0; k <= 56; k++) {
        var uu = k / 56;
        pts.push([lerp(W * 0.06, W * 0.94, uu), y + Math.sin(uu * 9 + i * 1.7) * H * 0.008]);
      }
      inkPts(pts, { color: C.light, width: 1, jitter: 0.18, seed: 530 + i, alpha: a * 0.45 });
    }
    vcLine(W * 0.06, g.bankY, W * 0.94, g.bankY, C.ink, a * 0.8, 534);
    vcLine(W * 0.06, g.oy, W * 0.94, g.oy, C.ink, a * 0.8, 535);
    /* 流れの向き（右へ） */
    for (i = 0; i < 3; i++) {
      var ax = W * (0.74 + i * 0.06);
      vcArrow(ax, g.oy + H * 0.045, ax + W * 0.03, g.oy + H * 0.045, C.light, 1.4, a * 0.6, 5);
    }
  }

  function vc1Draw(a) {
    if (a <= 0.01) return;
    var step = S.vc1Step | 0;
    var p = S.vc1P || 0;
    var g = vc1Geo();
    var f = vcF();
    var as = vcAxisSize();
    var ns = vcNumSize();

    if (step === 0) {
      /* 1本の矢印：長さ＝大きさ、向き＝角度 */
      var gr = vcCue(p, 0.05, 0.44);
      var lb = vcCue(p, 0.38, 0.70);
      var eq = vcCue(p, 0.66, 0.94);
      var u = g.u;
      var ex = g.ox + 3 * u * gr, ey = g.oy - 4 * u * gr;
      inkPts([[g.ox, g.oy], [ex, g.oy]], {
        color: C.indigo, width: 1.2, jitter: 0.12, seed: 540, alpha: a * 0.45 * gr, dash: [4, 4]
      });
      inkPts([[ex, g.oy], [ex, ey]], {
        color: C.verm, width: 1.2, jitter: 0.12, seed: 541, alpha: a * 0.45 * gr, dash: [4, 4]
      });
      vcArrow(g.ox, g.oy, ex, ey, C.ink, vcArrowW(), a);
      vcDot(g.ox, g.oy, a, C.ink);
      if (lb > 0.01) {
        var mx = (g.ox + ex) / 2, my = (g.oy + ey) / 2;
        var px = -0.8, py = -0.6;   /* 矢印の左上手前へ逃がす */
        text('大きさ 5.0', mx + px * as * 3.0, my + py * as * 3.0, {
          size: ns, color: C.ink, alpha: a * lb, weight: 700, maxWidth: W * 0.4
        });
        vcAngle(g.ox, g.oy, Math.max(16, u * 0.62), 0, -Math.atan2(4, 3),
          '向き 53°', a * lb, C.verm, as * (g.narrow ? 2.2 : 2.4),
          as * (g.narrow ? -1.8 : 0.9));
      }
      if (eq > 0.01 && !g.narrow) {
        text('横 3・縦 4 の矢印は、長さ √(3²+4²) = 5', W * 0.5, H * 0.86, {
          size: ns, alpha: a * eq, weight: 700, maxWidth: W * 0.94
        });
      }
      vcHeading(['向きと大きさを、1本の矢印に'], a, H * 0.045);
      vcValueStrip(['v = (3, 4) ／ |v| = 5.0 ／ 向き 53°'], a * 0.9,
        H * (g.narrow ? 0.17 : 0.135));
      if (!g.narrow) {
        text('温度や重さは数字1つ。動きや力は、向きまでセットで扱う',
          W * 0.5, H * 0.955, { size: as, alpha: a * 0.9, maxWidth: W * 0.94 });
      }

    } else if (step === 1) {
      /* 川と船：平行四辺形の法則 */
      var grow = vcCue(p, 0.04, 0.30);
      var par = vcCue(p, 0.26, 0.52);
      var mv = vcCue(p, 0.48, 0.94);
      var u2 = g.u;
      var btx = g.ox, bty = g.oy - 4 * u2 * grow;
      vc1Water(g, a);
      /* 平行四辺形（破線）：船の先 → 合成の先 */
      if (par > 0.01) {
        inkPts([[g.ox + 3 * u2 * par, g.oy], [g.ox + 3 * u2 * par, bty], [btx, bty]],
          {
            color: C.light, width: 1, jitter: 0.2, seed: 550, alpha: a * par * 0.85,
            dash: [4, 4]
          });
      }
      vcArrow(g.ox, g.oy, btx, bty, C.indigo, vcArrowW(), a);
      vcArrow(g.ox, g.oy, g.ox + 3 * u2 * grow, g.oy, C.light, vcArrowW(), a);
      /* 合成（朱）：川を足した先 */
      var sx2 = g.ox + 3 * u2 * par, sy2 = g.oy - 4 * u2 * grow;
      vcArrow(g.ox, g.oy, sx2, sy2, C.verm, vcArrowW() * 1.15, a * par);
      /* 進む船（点） */
      if (mv > 0.01) {
        var px2 = g.ox + 3 * u2 * mv, py2 = g.oy - 4 * u2 * mv;
        vcDot(px2, py2, a * mv, C.verm, Math.max(3, 3.6 * f));
      }
      if (par > 0.01) {
        text('船 4.0 m/s', g.ox - as * 0.6, g.oy - 2 * u2 * grow, {
          size: ns, align: 'right', color: C.indigo, alpha: a * par, weight: 700, maxWidth: W * 0.3
        });
        text('川 3.0 m/s', g.ox + 1.5 * u2, g.oy + as * 1.4, {
          size: ns, color: C.light, alpha: a * par, weight: 700, maxWidth: W * 0.3
        });
        text('合成 5.0 m/s', sx2 + as * 0.7, sy2 + as * 1.1, {
          size: ns, align: 'left', color: C.verm, alpha: a * par, weight: 700, maxWidth: W * 0.4
        });
      }
      vcHeading(['向きを足すと、実際の進路になる'], a, H * 0.045);
      vcValueStrip(['船 (0, 4.0) ＋ 川 (3.0, 0) = (3.0, 4.0)',
        '速さ √(3²+4²) = 5.0 m/s'], a * 0.92, H * (g.narrow ? 0.16 : 0.135));
      if (!g.narrow) {
        text('まっすぐ漕いでも、流れのぶん斜めに流される',
          W * 0.5, H * 0.955, { size: as, alpha: a * 0.9, maxWidth: W * 0.94 });
      }

    } else {
      /* 1点から3方向に引っ張る力を平行移動し、三角形が閉じてスタートに戻る流れ */
      var u3 = Math.min(W * (g.narrow ? 0.036 : 0.044), H * (g.narrow ? 0.048 : 0.046));
      /* 3つの力ベクトル（画面座標：右(+6,0)・上(0,-8)・左下(-6,+8)） */
      var f1 = [6 * u3, 0];
      var f2 = [0, -8 * u3];
      var f3 = [-6 * u3, 8 * u3];
      var ocx = W * (g.narrow ? 0.44 : 0.46), ocy = H * (g.narrow ? 0.62 : 0.56);
      var A = [W * (g.narrow ? 0.28 : 0.36), H * (g.narrow ? 0.84 : 0.74)];
      var B = [A[0] + f1[0], A[1] + f1[1]];
      var Cc = [B[0] + f2[0], B[1] + f2[1]];

      var show3 = vcCue(p, 0.02, 0.22);
      var slide = easeInOutCubic(vcCue(p, 0.34, 0.72));
      var done = vcCue(p, 0.74, 0.94);

      /* 各矢印の始点を、中心点 O から三角形の頂点 (A, B, C) へ平行移動 */
      var s1x = lerp(ocx, A[0], slide), s1y = lerp(ocy, A[1], slide);
      var s2x = lerp(ocx, B[0], slide), s2y = lerp(ocy, B[1], slide);
      var s3x = lerp(ocx, Cc[0], slide), s3y = lerp(ocy, Cc[1], slide);

      /* 最初は中心点 O を表示 */
      if (slide < 0.95) {
        vcDot(ocx, ocy, a * (1 - slide * 0.8), C.ink, Math.max(3, 4 * f));
        if (slide < 0.35) {
          text('1点にかかる3つの力', ocx, ocy + as * 2.2, {
            size: as, color: C.light, alpha: a * show3 * (1 - slide / 0.35), maxWidth: W * 0.45
          });
        }
      }
      /* 3本の力矢印 */
      vcArrow(s1x, s1y, s1x + f1[0] * show3, s1y + f1[1] * show3, C.indigo, vcArrowW(), a * show3);
      vcArrow(s2x, s2y, s2x + f2[0] * show3, s2y + f2[1] * show3, C.verm, vcArrowW(), a * show3);
      vcArrow(s3x, s3y, s3x + f3[0] * show3, s3y + f3[1] * show3, C.ink, vcArrowW(), a * show3);

      if (show3 > 0.4) {
        var lbA = a * clamp((show3 - 0.4) / 0.6, 0, 1);
        text('6 N', s1x + f1[0] * 0.5, s1y + as * 1.6, {
          size: ns, color: C.indigo, alpha: lbA, weight: 700, maxWidth: W * 0.2
        });
        text('8 N', s2x + as * 0.85, s2y + f2[1] * 0.5, {
          size: ns, align: 'left', color: C.verm, alpha: lbA, weight: 700, maxWidth: W * 0.2
        });
        text('10 N', s3x + f3[0] * 0.5 - as * 1.2, s3y + f3[1] * 0.5 - as * 0.6, {
          size: ns, align: 'right', color: C.ink, alpha: lbA, weight: 700, maxWidth: W * 0.2
        });
      }
      if (done > 0.02) {
        /* スタート地点 A にピタッと戻った印 */
        vcArc(A[0], A[1], Math.max(8, u3 * 0.55), 0, TAU, C.verm, a * done, Math.max(1.5, 1.8 * f));
        vcDot(A[0], A[1], a * done, C.verm, Math.max(3, 3.8 * f));
        text('スタートに戻る！', A[0] - as * 0.4, A[1] - as * 1.6, {
          size: as, align: 'right', color: C.verm, alpha: a * done, weight: 700, maxWidth: W * 0.34
        });
      }
      vcHeading(['3つの力がつり合うとき、矢印は三角形を閉じる'], a, H * 0.045);
      vcValueStrip([slide < 0.5 ? '1点から3方向へ引っ張る力（6 N・8 N・10 N）'
        : '平行移動してつなぐと、元のスタート地点に戻る（合力 0）'], a * 0.92,
        H * (g.narrow ? 0.17 : 0.135));
      if (done > 0.02) {
        text('元の点に戻る ＝ 力が打ち消し合って動かない', W * 0.5, H * 0.955, {
          size: vcHeadSize('元の点に戻る ＝ 力が打ち消し合って動かない'), color: C.verm, alpha: a * done,
          weight: 700, maxWidth: W * 0.94
        });
      }
    }
  }

  /* ================================================================== */
  /* Scene 2：矢印を足して、進路を操る                                     */
  /* ================================================================== */
  function vc2Enter(step) {
    vcEnter(2);
    vc2Reset();
    S.vc2Step = step;
    S.vc2P = 0;
  }
  function vc2Tick(step, ms) {
    S.vc2Step = step;
    S.vc2Ms = ms;
    S.vc2P = clamp(ms / VC2_DUR[step], 0, 1);
  }
  function vc2ThetaDeg() {
    var th = S.vc2Theta;
    if (th == null) th = 90;
    return clamp(Math.round(th), 30, 160);
  }
  function vc2SetTheta(v) {
    S.vc2Theta = clamp(Math.round(v), 30, 160);
    if (typeof syncCanvasA11y === 'function') syncCanvasA11y();
    vcReadoutB();
  }

  function vc2Geo() {
    var narrow = W < 620;
    var u = Math.min(W * (narrow ? 0.048 : 0.050), H * (narrow ? 0.085 : 0.088));
    var oy = H * (narrow ? 0.90 : 0.84);
    return {
      narrow: narrow,
      u: u,
      ox: W * (narrow ? 0.32 : 0.40),
      oy: oy,
      bankY: oy - 4.55 * u
    };
  }

  function vc2River(g, a) {
    var i, k, y, pts;
    for (i = 0; i < 3; i++) {
      y = lerp(g.bankY, g.oy, (i + 0.6) / 3.4);
      pts = [];
      for (k = 0; k <= 56; k++) {
        var uu = k / 56;
        pts.push([lerp(W * 0.05, W * 0.95, uu), y + Math.sin(uu * 8 + i * 2.1) * H * 0.007]);
      }
      inkPts(pts, { color: C.light, width: 1, jitter: 0.18, seed: 560 + i, alpha: a * 0.4 });
    }
    vcLine(W * 0.05, g.bankY, W * 0.95, g.bankY, C.ink, a * 0.75, 564);
    vcLine(W * 0.05, g.oy, W * 0.95, g.oy, C.ink, a * 0.75, 565);
  }

  function vc2DrawRiver(step, a, p) {
    var g = vc2Geo();
    var f = vcF();
    var as = vcAxisSize();
    var ns = vcNumSize();
    var th = (step === 0) ? 127 : vc2ThetaDeg();
    var rad = th * DEG;
    var u = g.u;
    var vx = 5 * Math.cos(rad) + 3;
    var vy = 5 * Math.sin(rad);
    var btx = g.ox + 5 * u * Math.cos(rad);
    var bty = g.oy - 5 * u * Math.sin(rad);
    var rtx = btx + 3 * u, rty = bty;
    var ok = Math.abs(vx) <= 0.18;

    vc2River(g, a);

    /* 桟橋（真向かい） */
    vcLine(g.ox, g.bankY - H * 0.035, g.ox, g.bankY, C.ink, a * 0.9, 570, Math.max(2, 2.6 * f));
    vcLine(g.ox - W * 0.022, g.bankY - H * 0.035, g.ox + W * 0.022, g.bankY - H * 0.035,
      C.ink, a * 0.9, 571, Math.max(2, 2.6 * f));
    text('桟橋', g.ox + W * 0.030, g.bankY - H * 0.045, {
      size: as, align: 'left', alpha: a * 0.9, maxWidth: W * 0.2
    });

    /* 平行四辺形の破線 */
    inkPts([[g.ox, g.oy], [g.ox + 3 * u, g.oy], [rtx, rty], [btx, bty]], {
      color: C.light, width: 1, jitter: 0.2, seed: 572, alpha: a * 0.6, dash: [4, 4]
    });
    inkPts([[g.ox, g.oy], [g.ox + 3 * u, g.oy]], {
      color: C.light, width: 1.1, jitter: 0.16, seed: 573, alpha: a * 0.7, dash: [4, 4]
    });

    /* 船の推進力（藍） */
    vcArrow(g.ox, g.oy, btx, bty, C.indigo, vcArrowW(), a);
    /* 川の流れ（薄墨） */
    vcArrow(g.ox, g.oy, g.ox + 3 * u, g.oy, C.light, vcArrowW(), a);
    /* 合成（朱） */
    vcArrow(g.ox, g.oy, rtx, rty, C.verm, vcArrowW() * 1.2, a);

    /* 船首角 */
    vcAngle(g.ox, g.oy, Math.max(15, u * 0.85), 0, -rad,
      '\u03B8 = ' + th + '\u00B0', a * 0.95, C.indigo, as * 1.9, as * 1.3);

    /* 船 */
    var hx = g.ox + Math.cos(rad) * 5 * u * 0.42;
    var hy = g.oy - Math.sin(rad) * 5 * u * 0.42;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = C.indigo;
    ctx.lineWidth = Math.max(1.6, 2.0 * f);
    ctx.beginPath();
    ctx.moveTo(hx + Math.cos(rad + Math.PI * 0.55) * as * 0.9, hy - Math.sin(rad + Math.PI * 0.55) * as * 0.9);
    ctx.lineTo(hx + Math.cos(rad) * as * 1.6, hy - Math.sin(rad) * as * 1.6);
    ctx.lineTo(hx + Math.cos(rad - Math.PI * 0.55) * as * 0.9, hy - Math.sin(rad - Math.PI * 0.55) * as * 0.9);
    ctx.stroke();
    ctx.restore();

    if (step === 0) {
      /* 成分分解：横の流れ +3.0 を、船の横成分 −3.0 で打ち消す */
      var cA = vcCue(p, 0.30, 0.55);
      var cB = vcCue(p, 0.48, 0.72);
      var cC = vcCue(p, 0.68, 0.92);
      if (cA > 0.01) {
        inkPts([[g.ox, g.oy], [btx, g.oy]], {
          color: C.verm, width: Math.max(1.6, 2.0 * f), jitter: 0.2, seed: 580, alpha: a * cA
        });
        text('船の横成分 −3.0', (g.ox + btx) / 2, g.oy - as * 1.1, {
          size: ns, color: C.verm, alpha: a * cA, weight: 700, maxWidth: W * 0.45
        });
      }
      if (cB > 0.01) {
        inkPts([[btx, g.oy], [btx, bty]], {
          color: C.indigo, width: Math.max(1.6, 2.0 * f), jitter: 0.2, seed: 581, alpha: a * cB
        });
        text('船の縦成分 +4.0', btx - as * 0.6, (g.oy + bty) / 2, {
          size: ns, align: g.narrow ? 'left' : 'right',
          color: C.indigo, alpha: a * cB, weight: 700, maxWidth: W * 0.4
        });
      }
      if (cC > 0.01) {
        pill(['横：船 −3.0 ＋ 川 +3.0 ＝ 0', '縦 +4.0 だけ残り、真向かいに着く'],
          W * 0.5, H * (g.narrow ? 0.30 : 0.30), {
            size: vcNumSize(), alpha: a * cC, maxW: W * 0.68,
            border: 'rgba(217,78,65,.35)', color: C.verm
          });
      }
      vcValueStrip(['船の横成分 −3.0 ＋ 川の流れ +3.0 = 0 ／ 縦 +4.0'], a * 0.9,
        H * (g.narrow ? 0.17 : 0.115));
      if (!g.narrow) vcCaption(['横の成分で川の流れを打ち消せば、縦の成分だけでまっすぐ渡れる'], a * 0.9);
      return;
    }

    /* 体験：横ズレの表示（桟橋のラベルと重ならないよう、岸の下へ） */
    if (!g.narrow) {
      text('川 +3.0 m/s', g.ox + 1.5 * u, g.oy + as * 1.35, {
        size: as, color: C.light, alpha: a * 0.95, weight: 700, maxWidth: W * 0.28
      });
    }
    inkPts([[g.ox, g.bankY + H * 0.012], [rtx, g.bankY + H * 0.012]], {
      color: ok ? C.verm : C.light, width: Math.max(1.2, 1.5 * f),
      jitter: 0.16, seed: 590, alpha: a * 0.9, dash: [5, 4]
    });
    text((vx >= 0 ? '+' : '\u2212') + vcFmt(Math.abs(vx), 1), (g.ox + rtx) / 2,
      g.bankY + H * 0.012 + as * 1.1, {
        size: ns, color: ok ? C.verm : C.light, alpha: a, weight: 700, maxWidth: W * 0.3
      });
    if (ok) {
      text('桟橋にまっすぐ到着！', W * 0.5, H * (g.narrow ? 0.34 : 0.235), {
        size: vcHeadSize('桟橋にまっすぐ到着！'), color: C.verm, alpha: a * 0.95,
        weight: 700, maxWidth: W * 0.94
      });
    }
    vcValueStrip([
      { text: '条件：川の流れ 右へ +3.0 m/s ／ 船の速さ 5.0 m/s', size: g.narrow ? as : Math.max(14, as), color: C.indigo },
      '\u03B8 = ' + th + '\u00B0 ／ vx = 5cos\u03B8 + 3 = ' + vcFmt(vx, 1) +
        ' ／ vy = 5sin\u03B8 = ' + vcFmt(vy, 1),
      ok ? 'vx \u2248 0：真向かいに着く角度' : 'vx が 0 に近づく角度を探そう'
    ], a, H * 0.045);
    if (!g.narrow) {
      text('船の速さは 5.0 のまま。向きだけで進路を決めている',
        W * 0.5, H * 0.955, { size: as, alpha: a * 0.9, maxWidth: W * 0.94 });
    }
  }

  /* 飛行機のクラブ角（横風 60 / 対気速度 300） */
  function vc2DrawFlight(a, p) {
    var narrow = W < 620;
    var as = vcAxisSize();
    var ns = vcNumSize();
    var f = vcF();
    var trackX = W * (narrow ? 0.52 : 0.54);
    var topY = H * 0.24, botY = H * 0.84;
    var py = H * 0.60;
    var crab = Math.asin(60 / 300);
    var la = Math.min(W * 0.16, H * 0.28);
    var grow = vcCue(p, 0.05, 0.45);
    var wind = vcCue(p, 0.30, 0.62);
    var note = vcCue(p, 0.60, 0.92);

    /* 航路（目的地までまっすぐ） */
    inkPts([[trackX, botY], [trackX, topY]], {
      color: C.ink, width: 1.2, jitter: 0.2, seed: 600, alpha: a * 0.55, dash: [6, 5]
    });
    vcDot(trackX, topY, a, C.verm, Math.max(3, 3.6 * f));
    text('目的地', trackX + as * 2.4, topY, {
      size: as, align: 'left', color: C.verm, alpha: a, maxWidth: W * 0.2
    });

    /* 横風（朱・左→右の +60 方向：機首の左向き横成分 −60 と打ち消し合う） */
    vcArrow(trackX + W * 0.03, py, trackX + W * 0.03 + W * 0.11 * wind, py, C.verm,
      vcArrowW(), a * wind);
    if (wind > 0.02) {
      text('横風 +60 km/h', trackX + W * 0.03, py - as * 1.4, {
        size: ns, align: 'left', color: C.verm, alpha: a * wind, weight: 700, maxWidth: W * 0.4
      });
    }

    /* 機首の向き（藍）：上流へ 11° 傾ける */
    var ang = -Math.PI / 2 - crab * grow;
    var tx = trackX + Math.cos(ang) * la, ty = py + Math.sin(ang) * la;
    vcArrow(trackX, py, tx, ty, C.indigo, vcArrowW(), a * grow);
    if (grow > 0.02) {
      text('対気速度 300', (trackX + tx) / 2 - as * 0.4, (py + ty) / 2 - as * 1.4, {
        size: ns, align: 'right', color: C.indigo, alpha: a * grow, weight: 700, maxWidth: W * 0.34
      });
      vcAngle(trackX, py, Math.max(16, la * 0.34), -Math.PI / 2, ang,
        Math.round(crab / DEG) + '°', a * grow, C.ink, as * 0.6, -as * 0.2);
    }
    /* 実航路（朱・上向き） */
    vcArrow(trackX, py, trackX, py - la * 0.96 * grow, C.verm, vcArrowW() * 1.15, a * grow * 0.9);

    /* 機体（簡略） */
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = Math.max(1.5, 1.9 * f);
    ctx.translate(trackX, py);
    ctx.rotate(ang + Math.PI / 2);
    ctx.beginPath();
    ctx.moveTo(0, -as * 1.5);
    ctx.lineTo(0, as * 1.7);
    ctx.moveTo(-as * 2.0, as * 0.5);
    ctx.lineTo(as * 2.0, as * 0.5);
    ctx.moveTo(-as * 0.9, as * 1.5);
    ctx.lineTo(as * 0.9, as * 1.5);
    ctx.stroke();
    ctx.restore();

    /* 横風を打ち消す機首の横成分（破線） */
    if (grow > 0.3) {
      inkPts([[tx, ty], [trackX, ty]], {
        color: C.indigo, width: 1.3, jitter: 0.12, seed: 601, alpha: a * grow * 0.75, dash: [4, 4]
      });
      text('横成分 −60', (tx + trackX) / 2 - as * 0.4, ty - as * 1.1, {
        size: as, color: C.indigo, alpha: a * grow, weight: 700, maxWidth: W * 0.3
      });
    }
    if (note > 0.01) {
      pill(['横風 +60 を、機首の横成分 −60 で打ち消す', '風上へ少し傾ければ、目的地へまっすぐ！'],
        W * 0.5, H * 0.33, {
          size: vcNumSize(), alpha: a * note, maxW: W * 0.78,
          border: 'rgba(43,91,132,.32)'
        });
    }
    vcValueStrip(['横風 +60 ＋ 機体の横成分 −60 = 0 ／ 機首を約 11° 風上へ'], a * 0.92,
      H * (narrow ? 0.17 : 0.115));
    if (!narrow) {
      vcCaption(['船と同じく、横の成分で横風を打ち消してまっすぐ飛ぶ'], a * 0.9);
    }
  }

  /* 相対速度（すれ違う車） */
  function vc2DrawRel(a, p) {
    var narrow = W < 620;
    var as = vcAxisSize();
    var ns = vcNumSize();
    var f = vcF();
    var roadY = H * 0.63;
    var x0 = W * 0.08, x1 = W * 0.92;
    var u = Math.min(W * 0.0045, H * 0.005);
    var axx = lerp(W * 0.20, W * 0.42, vcCue(p, 0.05, 0.95));
    var bxx = lerp(W * 0.80, W * 0.58, vcCue(p, 0.05, 0.95));

    /* 道路 */
    vcLine(x0, roadY - H * 0.055, x1, roadY - H * 0.055, C.ink, a * 0.75, 610);
    vcLine(x0, roadY + H * 0.055, x1, roadY + H * 0.055, C.ink, a * 0.75, 611);
    inkPts([[x0, roadY], [x1, roadY]], {
      color: C.light, width: 1.1, jitter: 0.15, seed: 612, alpha: a * 0.6, dash: [10, 9]
    });

    /* 車（四角＋車輪） */
    function car(x, dir, label, color) {
      ctx.save();
      ctx.globalAlpha = a;
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(1.5, 1.9 * f);
      var cw = Math.max(16, W * 0.055), ch = Math.max(10, H * 0.032);
      ctx.beginPath();
      ctx.rect(x - cw / 2, roadY - ch / 2, cw, ch);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x - cw * 0.28, roadY + ch / 2, Math.max(2, 2.6 * f), 0, TAU);
      ctx.arc(x + cw * 0.28, roadY + ch / 2, Math.max(2, 2.6 * f), 0, TAU);
      ctx.stroke();
      ctx.restore();
      text(label, x, roadY - ch * 1.5, { size: as, color: color, alpha: a, weight: 700, maxWidth: W * 0.2 });
    }
    car(axx, 1, 'A', C.indigo);
    car(bxx, -1, 'B', C.ink);

    /* 速度ベクトル（道路の上） */
    var vay = roadY - H * 0.13, vby = roadY - H * 0.20;
    vcArrow(axx, vay, axx + 60 * u, vay, C.indigo, vcArrowW(), a);
    text('vA = +60', axx + 60 * u + as * 0.6, vay, {
      size: ns, align: 'left', color: C.indigo, alpha: a, weight: 700, maxWidth: W * 0.25
    });
    vcArrow(bxx, vby, bxx - 50 * u, vby, C.ink, vcArrowW(), a);
    text(narrow ? '反対向き −50' : 'vB = −50（反対向きなので −50）', bxx - 50 * u - as * 0.6, vby, {
      size: ns, align: 'right', alpha: a, weight: 700, maxWidth: W * 0.44
    });

    /* 相対速度：vA − vB = 110（下段） */
    var relY = roadY + H * 0.135;
    var rel = vcCue(p, 0.35, 0.8);
    if (rel > 0.01) {
      vcArrow(W * 0.30, relY, W * 0.30 + 110 * u * rel, relY, C.verm, vcArrowW() * 1.2, a * rel);
      text('vA − vB = 60 − (−50) = 110 km/h', W * 0.5, relY + H * 0.045, {
        size: ns, color: C.verm, alpha: a * rel, weight: 700, maxWidth: W * 0.94
      });
      text('Aから見たBの速さ（引き算）', W * 0.5, relY + H * 0.045 + ns * 1.6, {
        size: as, alpha: a * rel * 0.95, weight: 700, maxWidth: W * 0.94
      });
    }
    vcHeading(['すれ違う速さは、引き算で決まる'], a, H * 0.045);
    vcValueStrip(['vA = +60 ／ vB = −50 ／ 相対速度 = 110 km/h'], a * 0.9,
      H * (narrow ? 0.17 : 0.135));
    if (!narrow) {
      text('同じ向きなら 60 − 50 = 10 km/h', W * 0.5, H * 0.955, {
        size: as, alpha: a * 0.85, maxWidth: W * 0.94
      });
    }
  }

  function vc2Draw(a) {
    if (a <= 0.01) return;
    var step = S.vc2Step | 0;
    var p = S.vc2P || 0;
    if (step === 2) { vc2DrawFlight(a, p); return; }
    if (step === 3) { vc2DrawRel(a, p); return; }
    vc2DrawRiver(step, a, p);
  }

  /* ================================================================== */
  /* Scene 3：内積が「光の明るさ」を決める                                 */
  /* ================================================================== */
  function vc3Enter(step) {
    vcEnter(3);
    vc3Reset();
    S.vc3Step = step;
    S.vc3P = 0;
  }
  function vc3Tick(step, ms) {
    S.vc3Step = step;
    S.vc3Ms = ms;
    S.vc3P = clamp(ms / VC3_DUR[step], 0, 1);
  }
  function vc3ThetaDeg() {
    var th = S.vc3Theta;
    if (th == null) th = 35;
    return clamp(Math.round(th), 5, 175);
  }
  function vc3SetTheta(v) {
    S.vc3Theta = clamp(Math.round(v), 5, 175);
    if (typeof syncCanvasA11y === 'function') syncCanvasA11y();
    vcReadoutL();
  }

  function vc3Geo() {
    var narrow = W < 620;
    return {
      narrow: narrow,
      cx: W * (narrow ? 0.30 : 0.27),
      cy: H * (narrow ? 0.52 : 0.52),
      R: Math.min(W * (narrow ? 0.20 : 0.15), H * 0.24)
    };
  }

  /* 内積の矢印2本（0°→90°） */
  function vc3DrawDot(a, p) {
    var g = vc3Geo();
    var as = vcAxisSize();
    var ns = vcNumSize();
    var th = 90 * vcCue(p, 0.06, 0.84);
    var base = 20 * DEG;
    var r2 = base + th * DEG;
    var cs = Math.cos(th * DEG);
    var ax = g.cx + Math.cos(base) * g.R, ay = g.cy - Math.sin(base) * g.R;
    var bx = g.cx + Math.cos(r2) * g.R, by = g.cy - Math.sin(r2) * g.R;
    var ap = vcCue(p, 0.02, 0.18);

    vcArrow(g.cx, g.cy, lerp(g.cx, ax, ap), lerp(g.cy, ay, ap), C.indigo, vcArrowW(), a);
    vcArrow(g.cx, g.cy, lerp(g.cx, bx, ap), lerp(g.cy, by, ap), C.verm, vcArrowW(), a);
    vcDot(g.cx, g.cy, a, C.ink);
    vcAngle(g.cx, g.cy, Math.max(18, g.R * 0.36), -base, -r2,
      vcFmt(th, 0) + '\u00B0', a * clamp((ap - 0.2) * 2, 0, 1), C.verm, as * 0.5, 0);
    text('u', g.cx + Math.cos(base) * g.R + as * 1.2,
      g.cy - Math.sin(base) * g.R - as * 0.4, {
        size: ns, color: C.indigo, alpha: a, weight: 700, maxWidth: W * 0.2
      });
    text('v', g.cx + Math.cos(r2) * g.R + as * 1.2,
      g.cy - Math.sin(r2) * g.R - as * 0.4, {
        size: ns, color: C.verm, alpha: a, weight: 700, maxWidth: W * 0.2
      });

    /* 内積の値（右側） */
    var vx0 = W * (g.narrow ? 0.60 : 0.64);
    var barW = Math.min(W * 0.26, vcRightLimit() - vx0);
    var barY = H * 0.58;
    if (barW > 12) {
      text('長さ 1 どうしの内積  u·v = cos\u03B8', vx0, barY - H * 0.10, {
        size: as, align: 'left', alpha: a * 0.9, maxWidth: W * 0.36
      });
      vcLine(vx0, barY, vx0 + barW, barY, C.light, a * 0.6, 620, 1.2);
      if (cs > 0.005) {
        inkPts([[vx0, barY], [vx0 + barW * cs, barY]], {
          color: C.verm, width: Math.max(4, 5.5 * vcF()), jitter: 0.1, seed: 621, alpha: a * 0.85
        });
      }
      text(vcFmt(cs, 2), vx0 + barW * cs + as * 0.6, barY, {
        size: Math.max(vcNumSize(), 15), align: 'left', color: C.verm, alpha: a,
        weight: 700, maxWidth: W * 0.2
      });
      text('1.00', vx0 - as * 0.4, barY - as * 1.4, { size: as, align: 'right', alpha: a * 0.7 });
      text('0.00', vx0 - as * 0.4, barY + as * 1.6, { size: as, align: 'right', alpha: a * 0.7 });
    }
    vcHeading(['向きがそろうほど大きく、直角でゼロ'], a, H * 0.045);
    vcValueStrip(['長さ 1 どうしの矢印 ／ なす角 ' + vcFmt(th, 0) + '\u00B0 ／ u·v = cos ' + vcFmt(th, 0) +
      '\u00B0 = ' + vcFmt(cs, 2)], a, H * (g.narrow ? 0.17 : 0.135));
    if (!g.narrow) {
      vcCaption(['長さ 1 の矢印なら、同じ向きで 1.00、直角で 0.00'], a * 0.9);
    }
  }

  /* 光の当たり方（法線 n と太陽 l のなす角 θ で n·l = cos θ に統一） */
  function vc3DrawLight(elevDeg, a, play) {
    var narrow = W < 620;
    var f = vcF();
    var as = vcAxisSize();
    var ns = vcNumSize();
    var gy = H * (narrow ? 0.80 : 0.76);
    var cx = W * (narrow ? 0.50 : 0.46);
    var bw = Math.min(W * (narrow ? 0.32 : 0.22), H * 0.55);
    var sh = bw * 0.30;
    /* elevDeg: 水平からの仰角(5°〜175°、90°が真上)。theta: 法線 n と太陽 l のなす角(0°〜85°) */
    var elevRad = elevDeg * DEG;
    var theta = Math.abs(90 - elevDeg);
    var bright = Math.max(0, Math.cos(theta * DEG));
    var i;

    var face = [
      [cx - bw, gy], [cx + bw, gy],
      [cx + bw * 0.62, gy - sh], [cx - bw * 0.62, gy - sh]
    ];
    /* 明るさ（暖色の塗り） */
    if (bright > 0.01) {
      ctx.save();
      ctx.globalAlpha = a * (0.04 + 0.30 * bright);
      ctx.fillStyle = C.verm;
      ctx.beginPath();
      ctx.moveTo(face[0][0], face[0][1]);
      for (i = 1; i < 4; i++) ctx.lineTo(face[i][0], face[i][1]);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    hatchPoly(face, { alpha: a * 0.42, stroke: C.ink, width: vcLineW(), seed: 630 });

    var ccy = gy - sh * 0.5;
    var nl = Math.min(H * 0.22, bw * 0.72);
    /* 面の向き n（藍・面の真上） */
    vcArrow(cx, ccy, cx, ccy - nl, C.indigo, vcArrowW(), a);
    text('面の向き n（真上）', cx - as * 0.8, ccy - nl - as * 0.9, {
      size: as, align: 'right', color: C.indigo, alpha: a, maxWidth: W * 0.32
    });

    /* 太陽（朱）：面の中心から太陽への向き l */
    var L = Math.min(H * 0.34, W * 0.26);
    var lx = cx + Math.cos(elevRad) * L;
    var ly = ccy - Math.sin(elevRad) * L;
    vcArrow(cx, ccy, lx, ly, C.verm, vcArrowW(), a * 0.95);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = C.verm;
    ctx.beginPath();
    ctx.arc(lx, ly, Math.max(4, 5.2 * f), 0, TAU);
    ctx.fill();
    ctx.restore();
    for (i = 0; i < 8; i++) {
      var aa = i / 8 * TAU;
      inkPts([[lx + Math.cos(aa) * Math.max(7, 9 * f), ly + Math.sin(aa) * Math.max(7, 9 * f)],
        [lx + Math.cos(aa) * Math.max(10, 13 * f), ly + Math.sin(aa) * Math.max(10, 13 * f)]], {
          color: C.verm, width: 1.4, jitter: 0.1, seed: 640 + i, alpha: a * 0.8
        });
    }
    text('太陽へ l', lx + (elevDeg >= 90 ? -as * 2.4 : as * 2.4), ly - as * 2.0, {
      size: as, align: elevDeg >= 90 ? 'right' : 'left', color: C.verm, alpha: a, maxWidth: W * 0.24
    });
    /* 法線 n (-π/2) と太陽 l (-elevRad) のなす角 θ を正しく描く */
    if (theta >= 2) {
      vcAngle(cx, ccy, Math.max(18, nl * 0.44), -Math.PI / 2, -elevRad,
        '\u03B8 = ' + vcFmt(theta, 0) + '\u00B0', a * 0.95, C.verm,
        (elevDeg < 90 ? as * 0.8 : -as * 0.8), -as * 0.4);
    } else {
      text('\u03B8 = 0\u00B0', cx + as * 1.1, ccy - nl * 0.45, {
        size: as, align: 'left', color: C.verm, alpha: a * 0.95, weight: 700, maxWidth: W * 0.2
      });
    }

    /* 明るさのバー（面の下） */
    var bx0 = cx - bw, bx1 = cx + bw, by = gy + H * 0.075;
    vcLine(bx0, by, bx1, by, C.light, a * 0.65, 650, 1.3);
    inkPts([[bx0, by], [bx0 + (bx1 - bx0) * bright, by]], {
      color: C.verm, width: Math.max(4, 5.5 * f), jitter: 0.1, seed: 651, alpha: a * 0.9
    });
    text('明るさ ' + Math.round(bright * 100) + '%', cx, by + as * 1.6, {
      size: ns, color: C.verm, alpha: a, weight: 700, maxWidth: W * 0.4
    });

    vcValueStrip(['面の向きと太陽のなす角 \u03B8 = ' + vcFmt(theta, 0) + '\u00B0 ／ n·l = cos ' +
      vcFmt(theta, 0) + '\u00B0 = ' + vcFmt(bright, 2) + ' ／ 明るさ ' + Math.round(bright * 100) + '%'],
      a, H * (narrow ? 0.17 : 0.095));
    vcHeading(['面の向きと光の向きの内積が、明るさになる'], a, H * 0.045);
    if (!narrow) {
      vcCaption([play ? '真上（\u03B8 = 0\u00B0）で n·l = cos 0\u00B0 = 1.00、真横（90\u00B0）で 0.00'
        : '真上（\u03B8 = 0\u00B0）なら 1.00 で明るく、斜め（\u03B8 が大きい）ほど暗くなる'], a * 0.9);
    }
  }

  /* 仕事（力と移動の内積） */
  function vc3DrawWork(a, p) {
    var narrow = W < 620;
    var f = vcF();
    var as = vcAxisSize();
    var ns = vcNumSize();
    var gy = H * (narrow ? 0.78 : 0.74);
    var bx = W * (narrow ? 0.24 : 0.22);
    var th = 60 * vcCue(p, 0.08, 0.86);
    var rad = th * DEG;
    var Lf = Math.min(W * 0.20, H * 0.26);
    var Ld = Math.min(W * 0.34, H * 0.34);
    var Wj = 10 * 5 * Math.cos(rad);

    vcLine(W * 0.05, gy, W * 0.95, gy, C.ink, a * 0.85, 660);
    /* 箱 */
    var bwd = Math.max(18, W * 0.075), bht = Math.max(14, H * 0.055);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = Math.max(1.6, 2.0 * f);
    ctx.beginPath();
    ctx.rect(bx - bwd / 2, gy - bht, bwd, bht);
    ctx.stroke();
    ctx.restore();
    /* 力（藍） */
    vcArrow(bx, gy - bht * 0.55, bx + Math.cos(rad) * Lf, gy - bht * 0.55 - Math.sin(rad) * Lf,
      C.indigo, vcArrowW(), a);
    text('F = 10 N', bx + Math.cos(rad) * Lf + as * 0.6,
      gy - bht * 0.55 - Math.sin(rad) * Lf - as * 1.2, {
        size: ns, align: 'left', color: C.indigo, alpha: a, weight: 700, maxWidth: W * 0.3
      });
    vcAngle(bx, gy - bht * 0.55, Math.max(16, Lf * 0.30), 0, -rad,
      vcFmt(th, 0) + '\u00B0', a, C.ink, as * 0.4, -as * 0.2);
    /* 移動（朱） */
    vcArrow(bx, gy + H * 0.045, bx + Ld, gy + H * 0.045, C.verm, vcArrowW(), a);
    text('移動 5 m', bx + Ld * 0.5, gy + H * 0.045 + as * 1.5, {
      size: ns, color: C.verm, alpha: a, weight: 700, maxWidth: W * 0.3
    });
    /* 移動方向への射影（破線） */
    inkPts([[bx + Math.cos(rad) * Lf, gy - bht * 0.55 - Math.sin(rad) * Lf],
      [bx + Math.cos(rad) * Lf, gy - bht * 0.55]], {
        color: C.light, width: 1, jitter: 0.1, seed: 661, alpha: a * 0.55, dash: [4, 4]
      });

    vcHeading(['力の向きと動いた向きがそろうほど、仕事は大きい'], a, H * 0.045);
    vcValueStrip([
      '仕事 W（物を動かすのに効いた力のぶん）',
      'W = F・d = 10 × 5 × cos ' + vcFmt(th, 0) + '\u00B0 = ' + vcFmt(Wj, 0) + ' J'
    ], a, H * (narrow ? 0.16 : 0.115));
    if (!narrow) {
      vcCaption(['cos 0\u00B0 = 1 で最大 50 J。真上（90\u00B0）に引くと仕事は 0'], a * 0.9);
    }
  }

  function vc3Draw(a) {
    if (a <= 0.01) return;
    var step = S.vc3Step | 0;
    var p = S.vc3P || 0;
    if (step === 0) { vc3DrawDot(a, p); return; }
    if (step === 2) { vc3DrawLight(vc3ThetaDeg(), a, true); return; }
    if (step === 3) { vc3DrawWork(a, p); return; }
    /* vc3-cg: 真上(θ=0°, 100%) から 斜め(θ=60°, 50%) へ傾いて明るさが変わる様子を見せる */
    var demoElev = lerp(90, 30, easeInOutCubic(vcCue(p, 0.22, 0.84)));
    vc3DrawLight(demoElev, a, false);
  }

  /* ================================================================== */
  /* Scene 4：AIは「言葉や好み」もベクトルにする                           */
  /* ================================================================== */
  function vc4Enter(step) {
    vcEnter(4);
    vc4Reset();
    S.vc4Step = step;
    S.vc4P = 0;
  }
  function vc4Tick(step, ms) {
    S.vc4Step = step;
    S.vc4Ms = ms;
    S.vc4P = clamp(ms / VC4_DUR[step], 0, 1);
  }
  function vc4PhiDeg() {
    var ph = S.vc4Phi;
    if (ph == null) ph = 70;
    ph = clamp(Math.round(ph / 2) * 2, 0, 120);
    return ph;
  }
  function vc4SetPhi(v) {
    S.vc4Phi = clamp(Math.round(v / 2) * 2, 0, 120);
    vcReadoutS();
  }
  function vc4Sim(phi) { return Math.cos((phi - 30) * DEG); }
  function vc4Verdict(sim) {
    if (sim >= 0.90) return '相性ばっちり（おすすめ！）';
    if (sim >= 0.55) return 'けっこう近い';
    if (sim > 0.15) return 'まあまあ';
    return '別ジャンル';
  }

  function vc4Geo() {
    var narrow = W < 620;
    return {
      narrow: narrow,
      ox: W * (narrow ? 0.28 : 0.26),
      oy: H * (narrow ? 0.78 : 0.76),
      R: Math.min(W * (narrow ? 0.24 : 0.19), H * 0.38)
    };
  }

  /* 好み空間（アクション度・感動度） */
  function vc4Axes(g, a) {
    var as = vcAxisSize();
    vcArrow(g.ox, g.oy, g.ox + g.R * 1.2, g.oy, C.ink, vcLineW(), a * 0.75, 6);
    vcArrow(g.ox, g.oy, g.ox, g.oy - g.R * 1.2, C.ink, vcLineW(), a * 0.75, 6);
    text('アクション度', g.ox + g.R * 1.2, g.oy + as * 1.4, {
      size: as, alpha: a * 0.85, maxWidth: W * 0.34
    });
    text('感動度', g.ox - as * 0.4, g.oy - g.R * 1.2 - as * 1.2, {
      size: as, alpha: a * 0.85, maxWidth: W * 0.2
    });
  }

  function vc4DrawAi(a, p) {
    var g = vc4Geo();
    var as = vcAxisSize();
    var ns = vcNumSize();
    var grow = vcCue(p, 0.04, 0.45);
    var works = [12, 58, 84, 108];
    var i, ang;
    vc4Axes(g, a);
    for (i = 0; i < works.length; i++) {
      ang = works[i] * DEG;
      vcArrow(g.ox, g.oy, g.ox + Math.cos(ang) * g.R * 0.82 * grow,
        g.oy - Math.sin(ang) * g.R * 0.82 * grow, C.light, vcLineW(), a * 0.8);
      text(['A', 'B', 'C', 'D'][i],
        g.ox + Math.cos(ang) * g.R * 0.92, g.oy - Math.sin(ang) * g.R * 0.92, {
          size: as, color: C.light, alpha: a * 0.9, maxWidth: W * 0.1
        });
    }
    ang = 30 * DEG;
    vcArrow(g.ox, g.oy, g.ox + Math.cos(ang) * g.R * grow,
      g.oy - Math.sin(ang) * g.R * grow, C.indigo, vcArrowW() * 1.2, a);
    text('あなたの好み', g.ox + Math.cos(ang) * g.R + as * 0.8,
      g.oy - Math.sin(ang) * g.R - as * 0.8, {
        size: ns, align: 'left', color: C.indigo, alpha: a, weight: 700, maxWidth: W * 0.32
      });
    vcHeading(['映画の好みも、言葉の意味も、数字の並び＝矢印になる'], a, H * 0.045);
    vcValueStrip(['あなた (0.87, 0.50) ／ 作品A〜D も同じ平面の矢印'], a * 0.9,
      H * (g.narrow ? 0.17 : 0.135));
    if (!g.narrow) {
      vcCaption(['向きが近い作品ほど、あなたの好みに似ている'], a * 0.9);
    }
  }

  function vc4DrawPlay(a) {
    var g = vc4Geo();
    var as = vcAxisSize();
    var ns = vcNumSize();
    var phi = vc4PhiDeg();
    var sim = vc4Sim(phi);
    var ar = phi * DEG, au = 30 * DEG;
    vc4Axes(g, a);
    /* 作品ベクトル（朱） */
    vcArrow(g.ox, g.oy, g.ox + Math.cos(ar) * g.R, g.oy - Math.sin(ar) * g.R,
      C.verm, vcArrowW() * 1.2, a);
    /* 好みベクトル（藍） */
    vcArrow(g.ox, g.oy, g.ox + Math.cos(au) * g.R, g.oy - Math.sin(au) * g.R,
      C.indigo, vcArrowW() * 1.2, a);
    vcDot(g.ox, g.oy, a, C.ink);
    text('作品B', g.ox + Math.cos(ar) * g.R + as * 0.9,
      g.oy - Math.sin(ar) * g.R - as * 0.6, {
        size: ns, align: 'left', color: C.verm, alpha: a, weight: 700, maxWidth: W * 0.2
      });
    text(g.narrow ? 'あなた(30\u00B0)' : 'あなたの好み（30\u00B0固定）', g.ox + Math.cos(au) * g.R + as * 0.9,
      g.oy - Math.sin(au) * g.R + as * 0.9, {
        size: ns, align: 'left', color: C.indigo, alpha: a, weight: 700, maxWidth: W * (g.narrow ? 0.18 : 0.22)
      });
    vcAngle(g.ox, g.oy, Math.max(18, g.R * 0.32), -au, -ar,
      'φ − 30\u00B0 = ' + (phi - 30) + '\u00B0', a * 0.95, C.ink, as * 1.4, 0);

    /* 類似度（右） */
    var vx0 = W * (g.narrow ? 0.60 : 0.64);
    var barW = Math.min(W * 0.24, vcRightLimit() - vx0);
    var by = H * 0.50;
    if (barW > 14) {
      text('コサイン類似度', vx0, by - H * 0.09, {
        size: as, align: 'left', alpha: a * 0.9, maxWidth: W * 0.32
      });
      text(vcFmt(sim, 2), vx0, by - H * 0.03, {
        size: Math.max(vcNumSize(), 17), align: 'left', color: C.verm, alpha: a,
        weight: 700, maxWidth: W * 0.3
      });
      vcLine(vx0, by + H * 0.02, vx0 + barW, by + H * 0.02, C.light, a * 0.6, 670, 1.3);
      if (sim > 0.005) {
        inkPts([[vx0, by + H * 0.02], [vx0 + barW * sim, by + H * 0.02]], {
          color: C.verm, width: Math.max(4, 5.5 * vcF()), jitter: 0.1, seed: 671, alpha: a * 0.9
        });
      }
      text(vc4Verdict(sim), vx0, by + H * 0.075, {
        size: vcHeadSize(vc4Verdict(sim)), align: 'left',
        color: sim >= 0.90 ? C.verm : C.ink, alpha: a, weight: 700, maxWidth: W * 0.45
      });
    }
    vcValueStrip([
      { text: 'あなたの好み（30\u00B0固定）と、作品B（向き φ）の近さ', size: g.narrow ? as : Math.max(14, as), color: C.indigo },
      'φ = ' + phi + '\u00B0 ／ cos(φ − 30\u00B0) = ' + vcFmt(sim, 2)
    ], a, H * (g.narrow ? 0.05 : 0.055));
    if (!g.narrow) {
      text('向きが近いほど 1.00、直角なら 0.00', W * 0.5, H * 0.955, {
        size: as, alpha: a * 0.9, maxWidth: W * 0.94
      });
    }
  }

  function vc4DrawWord(a, p) {
    var as = vcAxisSize();
    var ns = vcNumSize();
    var f = vcF();
    var narrow = W < 620;
    var r1 = vcCue(p, 0.06, 0.40);
    var r2 = vcCue(p, 0.34, 0.72);
    var r3 = vcCue(p, 0.66, 0.94);
    var M = [W * 0.30, H * (narrow ? 0.90 : 0.74)];
    var K = [W * 0.54, H * (narrow ? 0.66 : 0.54)];
    var Wm = [W * 0.26, H * (narrow ? 0.52 : 0.44)];
    var Q = [W * 0.50, H * (narrow ? 0.30 : 0.24)];
    var i, pts;

    /* 薄い補助線 */
    inkPts([[M[0], M[1]], [K[0], K[1]]], {
      color: C.light, width: 1, jitter: 0.15, seed: 680, alpha: a * 0.5, dash: [3, 4]
    });
    inkPts([[Wm[0], Wm[1]], [Q[0], Q[1]]], {
      color: C.light, width: 1, jitter: 0.15, seed: 681, alpha: a * 0.5, dash: [3, 4]
    });
    inkPts([[M[0], M[1]], [Wm[0], Wm[1]]], {
      color: C.light, width: 1, jitter: 0.15, seed: 682, alpha: a * 0.5, dash: [3, 4]
    });
    inkPts([[K[0], K[1]], [Q[0], Q[1]]], {
      color: C.light, width: 1, jitter: 0.15, seed: 683, alpha: a * 0.5, dash: [3, 4]
    });

    /* 男→王様 の矢印（王族にする変化・藍） */
    vcArrow(M[0], M[1], lerp(M[0], K[0], r1), lerp(M[1], K[1], r1), C.indigo, vcArrowW(), a * r1);
    if (r1 > 0.5 && !narrow) {
      text('王族にする矢印', (M[0] + K[0]) / 2 + as * 1.4, (M[1] + K[1]) / 2 + as * 1.3, {
        size: as, align: 'left', color: C.indigo, alpha: a * r1, weight: 700, maxWidth: W * 0.28
      });
    }
    /* 同じ矢印を「女」に足すと「女王」（朱） */
    vcArrow(Wm[0], Wm[1], lerp(Wm[0], Q[0], r2), lerp(Wm[1], Q[1], r2), C.verm, vcArrowW(), a * r2);
    if (r2 > 0.5 && !narrow) {
      text('同じ矢印を足す', (Wm[0] + Q[0]) / 2 - as * 1.0, (Wm[1] + Q[1]) / 2 - as * 1.2, {
        size: as, align: 'right', color: C.verm, alpha: a * r2, weight: 700, maxWidth: W * 0.28
      });
    }

    var labels = [
      { pt: M, name: '男', color: C.ink },
      { pt: Wm, name: '女', color: C.ink },
      { pt: K, name: '王様', color: C.indigo },
      { pt: Q, name: '女王', color: C.verm }
    ];
    for (i = 0; i < labels.length; i++) {
      vcDot(labels[i].pt[0], labels[i].pt[1], a, labels[i].color, Math.max(2.6, 3.2 * f));
      text(labels[i].name, labels[i].pt[0], labels[i].pt[1] - as * 1.6, {
        size: ns, color: labels[i].color, alpha: a, weight: 700, maxWidth: W * 0.2
      });
    }
    vcHeading(['「王様」−「男」＋「女」＝「女王」'], a, H * 0.045);
    if (r3 > 0.01 && !narrow) {
      text('同じ向き・同じ長さの矢印だから、意味の足し算ができる',
        W * 0.5, H * 0.90, { size: ns, alpha: a * r3, weight: 700, maxWidth: W * 0.94 });
    }
    vcValueStrip(['「男→王様」の矢印（王族にする変化）を「女」に足すと「女王」'], a * 0.92,
      H * (narrow ? 0.17 : 0.135));
  }

  function vc4DrawDim(a, p) {
    var narrow = W < 620;
    var as = vcAxisSize();
    var ns = vcNumSize();
    var f = vcF();
    var x0 = W * (narrow ? 0.06 : 0.10);
    var uVals = narrow ? [0.62, -0.31, 0.44, 0.18, -0.09] : [0.62, -0.31, 0.44, 0.18, -0.09, 0.71, 0.05, 0.33];
    var wVals = narrow ? [0.58, -0.22, 0.49, 0.11, -0.16] : [0.58, -0.22, 0.49, 0.11, -0.16, 0.66, 0.12, 0.28];
    var boxW = narrow ? Math.min(W * 0.155, (W * 0.78) / uVals.length) : Math.min(W * 0.058, (W * 0.78) / 10);
    var boxH = narrow ? Math.max(16, H * 0.088) : H * 0.068;
    var y1 = narrow ? H * 0.28 : H * 0.32;
    var y2 = narrow ? H * 0.47 : H * 0.47;
    var labOff = narrow ? Math.max(as * 2.2, H * 0.085) : H * 0.072;
    var i, grow = vcCue(p, 0.05, 0.50);
    var mulA = vcCue(p, 0.35, 0.68);
    var simA = vcCue(p, 0.56, 0.88);

    if (grow > 0.01) {
      text('あなた u（300個の特徴）', x0, y1 - labOff, {
        size: as, align: 'left', color: C.indigo, alpha: a * grow, weight: 700, maxWidth: W * 0.7
      });
      text('作品 w（300個の特徴）', x0, y2 - Math.max(as * 1.15, H * 0.045), {
        size: as, align: 'left', color: C.verm, alpha: a * grow, weight: 700, maxWidth: W * 0.7
      });
      for (i = 0; i < uVals.length; i++) {
        var bx = x0 + i * boxW;
        if (i < (narrow ? 3 : 5)) {
          text('特徴' + (i + 1), bx + boxW * 0.44, y1 - as * 1.05, {
            size: Math.max(9.5, as * 0.92), color: C.light, alpha: a * grow, maxWidth: boxW * 0.95
          });
        }
        ctx.save();
        ctx.globalAlpha = a * grow;
        ctx.strokeStyle = i < 3 && mulA > 0.05 ? 'rgba(217,78,65,.45)' : 'rgba(34,34,34,.22)';
        ctx.lineWidth = i < 3 && mulA > 0.05 ? 1.4 : 1;
        ctx.strokeRect(bx, y1, boxW * 0.88, boxH);
        ctx.strokeRect(bx, y2, boxW * 0.88, boxH);
        ctx.restore();
        text(vcFmt(uVals[i], 2), bx + boxW * 0.44, y1 + boxH * 0.5, {
          size: Math.max(9.5, 9.8 * f), color: C.indigo, alpha: a * grow, maxWidth: boxW * 0.84
        });
        text(vcFmt(wVals[i], 2), bx + boxW * 0.44, y2 + boxH * 0.5, {
          size: Math.max(9.5, 9.8 * f), color: C.verm, alpha: a * grow, maxWidth: boxW * 0.84
        });
        /* 先頭3要素に「同じ場所どうしを掛ける ×」の結びを表示 */
        if (i < 3 && mulA > 0.01) {
          var midX = bx + boxW * 0.44;
          var midY = (y1 + boxH + y2) * 0.5;
          text('×', midX, midY, {
            size: Math.max(11, as * 1.05), color: C.verm, alpha: a * mulA, weight: 700, maxWidth: boxW
          });
        }
      }
      text('…', x0 + uVals.length * boxW + boxW * 0.35, y1 + boxH * 0.5, {
        size: ns, alpha: a * grow, maxWidth: boxW * 2
      });
      text('…', x0 + uVals.length * boxW + boxW * 0.35, y2 + boxH * 0.5, {
        size: ns, alpha: a * grow, maxWidth: boxW * 2
      });
    }
    vcHeading(['何百次元の矢印も、同じ特徴どうし掛けて足す＝内積'], a, H * 0.045);
    if (simA > 0.01) {
      pill(narrow
        ? ['同じ特徴どうし掛けて足す＝内積', '0.62×0.58 ＋ (−0.31)×(−0.22) ＋ … ＝ 0.82']
        : ['0.62×0.58 ＋ (−0.31)×(−0.22) ＋ 0.44×0.49 ＋ … ＝ 0.82',
          '同じ特徴どうし掛けて足す＝内積（何百次元でも向きの近さが分かる）'],
        W * 0.5, narrow ? H * 0.70 : H * 0.67, {
          size: vcNumSize(), alpha: a * simA, maxW: W * 0.92,
          border: 'rgba(43,91,132,.32)'
        });
      var barY = narrow ? H * 0.88 : H * 0.80;
      var mx0 = W * (narrow ? 0.12 : 0.22), mx1 = Math.min(W * (narrow ? 0.62 : 0.78), vcRightLimit());
      vcLine(mx0, barY, mx1, barY, C.light, a * simA * 0.6, 690, 1.3);
      inkPts([[mx0, barY], [lerp(mx0, mx1, 0.82), barY]], {
        color: C.verm, width: Math.max(4, 5.5 * vcF()), jitter: 0.1, seed: 691, alpha: a * simA
      });
      text('似ている 0.82', lerp(mx0, mx1, 0.82) + as * 0.6, barY, {
        size: ns, align: 'left', color: C.verm, alpha: a * simA, weight: 700, maxWidth: W * 0.32
      });
    }
  }

  function vc4Draw(a) {
    if (a <= 0.01) return;
    var step = S.vc4Step | 0;
    var p = S.vc4P || 0;
    if (step === 0) { vc4DrawAi(a, p); return; }
    if (step === 1) { vc4DrawPlay(a); return; }
    if (step === 2) { vc4DrawWord(a, p); return; }
    vc4DrawDim(a, p);
  }

  /* ================================================================== */
  /* Scene 5：跳ね返りの計算と、3D空間の制御                               */
  /* ================================================================== */
  function vc5Enter(step) {
    vcEnter(5);
    vc5Reset();
    S.vc5Step = step;
    S.vc5P = 0;
  }
  function vc5Tick(step, ms) {
    S.vc5Step = step;
    S.vc5Ms = ms;
    S.vc5P = clamp(ms / VC5_DUR[step], 0, 1);
  }

  function vc5Geo() {
    var narrow = W < 620;
    return {
      narrow: narrow,
      gy: H * (narrow ? 0.80 : 0.76),
      u: Math.min(W * (narrow ? 0.075 : 0.060), H * 0.085),
      cx: W * (narrow ? 0.30 : 0.26)
    };
  }

  /* 反射（入射・法線・反射ベクトル） */
  function vc5DrawBounce(a, p, detailed) {
    var g = vc5Geo();
    var f = vcF();
    var as = vcAxisSize();
    var ns = vcNumSize();
    var cx = g.narrow ? W * 0.32 : W * 0.28;
    var cy = g.gy;
    var u = g.u;
    var travel = vcCue(p, 0.02, 0.55);

    vcLine(W * 0.05, cy, W * 0.95, cy, C.ink, a * 0.9, 700, Math.max(1.8, 2.2 * f));
    /* 床の斜線 */
    var i;
    for (i = 0; i < 16; i++) {
      var hx = W * 0.06 + (W * 0.88) * i / 15;
      inkPts([[hx, cy], [hx - W * 0.012, cy + H * 0.028]], {
        color: C.ink, width: 1, jitter: 0.2, seed: 710 + i, alpha: a * 0.35
      });
    }

    /* 入射の軌跡（左上から接触点へ） */
    var sx = cx - 3 * u, sy = cy - 2 * u;
    var ex = cx + 3 * u, ey = cy - 2 * u;
    inkPts([[sx, sy], [cx, cy]], {
      color: C.light, width: 1.2, jitter: 0.2, seed: 730, alpha: a * 0.55, dash: [5, 4]
    });
    inkPts([[cx, cy], [ex, ey]], {
      color: C.light, width: 1.2, jitter: 0.2, seed: 731, alpha: a * 0.55, dash: [5, 4]
    });

    /* 法線（藍・破線） */
    inkPts([[cx, cy], [cx, cy - 4.0 * u]], {
      color: C.indigo, width: Math.max(1.5, 1.9 * f), jitter: 0.18, seed: 732,
      alpha: a * (detailed ? 0.95 : 0.75), dash: detailed ? null : [5, 4]
    });
    if (detailed) {
      vcArrow(cx, cy, cx, cy - 3.6 * u, C.indigo, vcArrowW() * 1.1, a * 0.95);
    }
    text(detailed ? '法線 n（面に垂直）' : '壁に垂直な向き', cx + as * 0.7, cy - 3.9 * u, {
      size: as, align: 'left', color: C.indigo, alpha: a * 0.95, weight: 700, maxWidth: W * 0.32
    });

    /* 壁に沿う横の速さ +3（そのまま・破線） */
    vcArrow(cx, cy, cx + 3 * u, cy, C.light, Math.max(1.5, 1.8 * f), a * 0.85);
    text('横 +3（そのまま）', cx + 1.5 * u, cy + as * 1.5, {
      size: as, color: C.light, alpha: a * 0.95, weight: 700, maxWidth: W * 0.3
    });

    /* 入射速度 v = (3, −2)（接触点から床の中へ） */
    vcArrow(cx, cy, cx + 3 * u, cy + 2 * u, C.ink, vcArrowW(), a * 0.85);
    text('前 v = (3, \u22122)', cx + 3 * u + as * 0.6, cy + 2 * u + as * 0.6, {
      size: ns, align: 'left', alpha: a * 0.95, weight: 700, maxWidth: W * 0.34
    });
    /* 反射速度 v' = (3, +2) */
    vcArrow(cx, cy, cx + 3 * u, cy - 2 * u, C.verm, vcArrowW() * 1.15, a);
    text('後 v\u2032 = (3, +2)', cx + 3 * u + as * 0.6, cy - 2 * u - as * 0.6, {
      size: ns, align: 'left', color: C.verm, alpha: a, weight: 700, maxWidth: W * 0.34
    });
    /* 縦成分だけ逆向きに反転（−2 → +2） */
    inkPts([[cx + 3 * u, cy], [cx + 3 * u, cy + 2 * u]], {
      color: C.ink, width: Math.max(1.4, 1.7 * f), jitter: 0.12, seed: 733, alpha: a * 0.7, dash: [4, 4]
    });
    vcArrow(cx + 3 * u, cy, cx + 3 * u, cy - 2 * u, C.indigo, Math.max(1.5, 1.9 * f), a * 0.92);
    text('縦だけ反転（\u22122 → +2）', cx + 3.4 * u, cy - 0.8 * u, {
      size: as, align: 'left', color: C.indigo, alpha: a * 0.95, weight: 700, maxWidth: W * 0.36
    });

    /* ボールの位置 */
    var bx, by;
    if (travel < 0.55) {
      bx = lerp(sx, cx, travel / 0.55);
      by = lerp(sy, cy, travel / 0.55);
    } else {
      bx = lerp(cx, ex, (travel - 0.55) / 0.45);
      by = lerp(cy, ey, (travel - 0.55) / 0.45);
    }
    vcDot(bx, by, a, C.ink, Math.max(3, 3.8 * f));

    vcHeading(detailed
      ? ['斜めの壁でも、面に垂直な「法線」を基準に反転できる']
      : ['壁に向かう成分だけを、逆向きにひっくり返す'], a, H * 0.045);
    vcValueStrip(detailed
      ? ['法線 n（面に垂直な矢印）に向かう成分だけを取り出して逆向きに',
        'どんな角度の壁でも、同じ計算で跳ね返りが決まる']
      : ['前 v = (横 +3, 縦 \u22122)  →  後 v\u2032 = (横 +3, 縦 +2)',
        '横の速さ 3 はそのまま、縦の速さだけ \u22122 → +2 に反転'],
      a, H * (g.narrow ? 0.17 : 0.115));
    if (!g.narrow) {
      text(detailed ? '法線ベクトルがあれば、斜めの壁や3Dの曲面でも跳ね返りを計算できる'
        : '横はそのまま、壁にぶつかる成分だけを逆向きにするだけ', W * 0.5, H * 0.955, {
          size: as, alpha: a * 0.92, maxWidth: W * 0.94
        });
    }
  }

  /* 3D空間（ドローンと風） */
  function vc5Draw3d(a, p) {
    var narrow = W < 620;
    var as = vcAxisSize();
    var ns = vcNumSize();
    var f = vcF();
    var ox = W * (narrow ? 0.22 : 0.24);
    var oy = H * 0.78;
    var ux = W * (narrow ? 0.14 : 0.11), uy = H * 0.055;
    var vx2 = W * 0.055, vy2 = -H * 0.070;
    var vz = H * 0.105;
    var hover = vcCue(p, 0.1, 0.5);
    var wind = vcCue(p, 0.45, 0.9);

    /* 床のグリッド */
    var i, j, gx, gy;
    for (i = 0; i <= 3; i++) {
      inkPts([[ox + i * ux, oy - i * uy], [ox + i * ux + 2 * vx2, oy - i * uy + 2 * vy2]], {
        color: C.light, width: 1, jitter: 0.18, seed: 740 + i, alpha: a * 0.35
      });
    }
    for (j = 0; j <= 2; j++) {
      inkPts([[ox + j * vx2, oy + j * vy2], [ox + j * vx2 + 3 * ux, oy + j * vy2 - 3 * uy]], {
        color: C.light, width: 1, jitter: 0.18, seed: 744 + j, alpha: a * 0.35
      });
    }
    /* 軸 */
    vcArrow(ox, oy, ox + 3.1 * ux, oy - 3.1 * uy, C.ink, vcLineW(), a * 0.9, 6);
    vcArrow(ox, oy, ox + 2.2 * vx2, oy + 2.2 * vy2, C.ink, vcLineW(), a * 0.9, 6);
    vcArrow(ox, oy, ox, oy - 3.0 * vz, C.ink, vcLineW(), a * 0.9, 6);
    text('x', ox + 3.3 * ux, oy - 3.3 * uy, { size: ns, alpha: a * 0.9, weight: 700 });
    text('y', ox + 2.4 * vx2, oy + 2.4 * vy2, { size: ns, alpha: a * 0.9, weight: 700 });
    text('z', ox - as * 0.6, oy - 3.2 * vz, { size: ns, alpha: a * 0.9, weight: 700 });

    /* ドローン位置 (2, 1.5, 2) */
    var dx = ox + 2 * ux + 1.5 * vx2;
    var dy = oy - 2 * uy + 1.5 * vy2 - 2 * vz;
    gx = dx; gy = dy;
    /* 本体 */
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = Math.max(1.5, 1.9 * f);
    ctx.beginPath();
    ctx.moveTo(gx - as * 1.5, gy);
    ctx.lineTo(gx + as * 1.5, gy);
    ctx.moveTo(gx, gy - as * 1.1);
    ctx.lineTo(gx, gy + as * 1.1);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(gx - as * 1.5, gy - as * 1.1, Math.max(3, 3.8 * f), 0, TAU);
    ctx.arc(gx + as * 1.5, gy - as * 1.1, Math.max(3, 3.8 * f), 0, TAU);
    ctx.stroke();
    ctx.restore();
    if (!narrow) {
      text('ドローン (2, 1.5, 2)', gx + as * 2.2, gy - H * 0.045, {
        size: as, align: 'left', alpha: a * 0.9, maxWidth: W * 0.34
      });
    }

    /* 風（朱）と打ち消し推力（藍）：x軸の向き (ux, -uy) と完全に一致させる */
    var wx = ux * 1.05 * wind, wy = -uy * 1.05 * wind;
    var tx2 = -ux * 1.05 * hover, ty2 = uy * 1.05 * hover;
    vcArrow(gx, gy, gx + wx, gy + wy, C.verm, vcArrowW(), a * wind);
    text('風 (2, 0, 0)', gx + wx + as * 0.5, gy + wy - as * 0.8, {
      size: as, align: 'left', color: C.verm, alpha: a * wind, maxWidth: W * 0.28
    });
    vcArrow(gx, gy, gx + tx2, gy + ty2, C.indigo, vcArrowW(), a * hover);
    text('打ち消し (\u22122, 0, 0)', gx + tx2 - as * 0.5, gy + ty2 + as * 1.1, {
      size: as, align: 'right', color: C.indigo, alpha: a * hover, maxWidth: W * 0.34
    });
    /* 上向きの揚力と下向きの重力 */
    vcArrow(gx, gy, gx, gy - H * 0.14 * hover, C.light, vcArrowW(), a * hover * 0.8);
    vcArrow(gx, gy, gx, gy + H * 0.14 * hover, C.light, vcArrowW(), a * hover * 0.8);
    text('揚力', gx + as * 1.0, gy - H * 0.09, { size: as, align: 'left', alpha: a * hover * 0.85, maxWidth: W * 0.2 });

    vcHeading(['3つの成分で、空間の位置と動きを表す'], a, H * 0.045);
    vcValueStrip(['ドローン (2, 1.5, 2) ／ 風 (2, 0, 0) ／ 打ち消し (\u22122, 0, 0)',
      '横の合力 0 → その場でホバリング'], a, H * (narrow ? 0.17 : 0.135));
    if (!narrow) {
      vcCaption(['x・y・z の3成分があれば、3D空間もそのまま計算できる'], a * 0.9);
    }
  }

  /* 斜めの壁の反射（約28°傾いた壁と、面に垂直な法線ベクトル n） */
  function vc5DrawNormal(a, p) {
    var g = vc5Geo();
    var f = vcF();
    var as = vcAxisSize();
    var ns = vcNumSize();
    var cx = g.narrow ? W * 0.48 : W * 0.46;
    var cy = H * (g.narrow ? 0.68 : 0.66);
    var u = g.u * 0.92;
    var travel = vcCue(p, 0.04, 0.72);
    var showRef = vcCue(p, 0.30, 0.68);
    /* 壁は右上がりに 28° 傾く：接線 t = (cos 28°, -sin 28°)、法線 n = (-sin 28°, -cos 28°) */
    var wRad = 28 * DEG;
    var tx = Math.cos(wRad), ty = -Math.sin(wRad);
    var nx = -Math.sin(wRad), ny = -Math.cos(wRad);
    var halfW = Math.min(W * (g.narrow ? 0.36 : 0.30), H * 0.44);
    var wx0 = cx - tx * halfW, wy0 = cy - ty * halfW;
    var wx1 = cx + tx * halfW, wy1 = cy + ty * halfW;

    /* 斜めの壁（実線）と裏側のハッチ斜線 */
    vcLine(wx0, wy0, wx1, wy1, C.ink, a * 0.92, 715, Math.max(2.0, 2.5 * f));
    var i, hm = Math.max(10, H * 0.030);
    for (i = 0; i < 14; i++) {
      var frac = -0.92 + 1.84 * i / 13;
      var hx = cx + tx * halfW * frac;
      var hy = cy + ty * halfW * frac;
      inkPts([[hx, hy], [hx - nx * hm - tx * hm * 0.45, hy - ny * hm - ty * hm * 0.45]], {
        color: C.ink, width: 1, jitter: 0.16, seed: 716 + i, alpha: a * 0.35
      });
    }
    text('斜めの壁（28°）', wx1 - tx * as * 0.8 + nx * as * 1.6, wy1 - ty * as * 0.8 + ny * as * 1.6, {
      size: as, align: 'right', color: C.ink, alpha: a * 0.9, weight: 700, maxWidth: W * 0.32
    });

    /* 壁に垂直な法線ベクトル n（藍・接触点から左上へ垂直） */
    var nLen = 3.2 * u;
    vcArrow(cx, cy, cx + nx * nLen, cy + ny * nLen, C.indigo, vcArrowW() * 1.15, a * 0.95);
    text('法線ベクトル n（面に垂直）', cx + nx * nLen - as * 0.5, cy + ny * nLen - as * 1.3, {
      size: as, align: 'center', color: C.indigo, alpha: a * 0.95, weight: 700, maxWidth: W * 0.44
    });
    /* 直角マーク（壁の接線 t と法線 n の間） */
    var rm = Math.max(7, u * 0.32);
    inkPts([
      [cx + tx * rm, cy + ty * rm],
      [cx + tx * rm + nx * rm, cy + ty * rm + ny * rm],
      [cx + nx * rm, cy + ny * rm]
    ], { color: C.indigo, width: 1.3, jitter: 0.08, seed: 734, alpha: a * 0.9 });

    /* 入射速度 v = +vt*t - vn*n、反射速度 v' = +vt*t + vn*n（法線成分だけ反転） */
    var vt = 2.4 * u, vn = 2.0 * u;
    var vx = vt * tx - vn * nx, vy = vt * ty - vn * ny;
    var rx = vt * tx + vn * nx, ry = vt * ty + vn * ny;
    var sx = cx - vx * 1.15, sy = cy - vy * 1.15;
    var ex = cx + rx * 1.15, ey = cy + ry * 1.15;

    /* 軌跡の破線 */
    inkPts([[sx, sy], [cx, cy]], {
      color: C.light, width: 1.2, jitter: 0.16, seed: 735, alpha: a * 0.60, dash: [5, 4]
    });
    inkPts([[cx, cy], [ex, ey]], {
      color: C.light, width: 1.2, jitter: 0.16, seed: 736, alpha: a * 0.60 * showRef, dash: [5, 4]
    });

    /* 入射の矢印 v（壁に向かって入る方向・墨） */
    vcArrow(sx, sy, cx, cy, C.ink, vcArrowW(), a * 0.9);
    text('入射 v', (sx + cx) * 0.5 - as * 1.2, (sy + cy) * 0.5, {
      size: ns, align: 'right', color: C.ink, alpha: a * 0.95, weight: 700, maxWidth: W * 0.24
    });
    /* 反射の矢印 v'（法線方向だけ反転・朱） */
    if (showRef > 0.01) {
      /* 壁の向こう側への延長（入射 v の続き・薄破線）と、法線方向への反転ガイド */
      inkPts([[cx, cy], [cx + vx * 0.78, cy + vy * 0.78]], {
        color: C.ink, width: 1.2, jitter: 0.12, seed: 737, alpha: a * showRef * 0.45, dash: [4, 4]
      });
      vcArrow(cx + vx * 0.78, cy + vy * 0.78, cx + rx * 0.78, cy + ry * 0.78,
        C.indigo, Math.max(1.4, 1.8 * f), a * showRef * 0.85);
      vcArrow(cx, cy, cx + rx * 1.05, cy + ry * 1.05, C.verm, vcArrowW() * 1.2, a * showRef);
      text('反射 v\u2032', cx + rx * 1.08 + as * 0.6, cy + ry * 1.08 - as * 0.5, {
        size: ns, align: 'left', color: C.verm, alpha: a * showRef, weight: 700, maxWidth: W * 0.24
      });
      if (!g.narrow) {
        text('法線方向だけ反転', cx + (vx + rx) * 0.40 + as * 0.8, cy + (vy + ry) * 0.40 + as * 0.8, {
          size: as, align: 'left', color: C.indigo, alpha: a * showRef * 0.95, weight: 700, maxWidth: W * 0.30
        });
      }
    }

    /* ボールの位置 */
    var bx, by;
    if (travel < 0.5) {
      bx = lerp(sx, cx, travel / 0.5);
      by = lerp(sy, cy, travel / 0.5);
    } else {
      bx = lerp(cx, ex, (travel - 0.5) / 0.5);
      by = lerp(cy, ey, (travel - 0.5) / 0.5);
    }
    vcDot(bx, by, a, C.verm, Math.max(3.2, 4.0 * f));

    vcHeading(['斜めの壁でも、面に垂直な「法線」を基準に反転できる'], a, H * 0.045);
    vcValueStrip([
      '法線ベクトル n（斜めの壁に垂直）に向かう成分だけを逆向きに反転',
      'どんな角度の壁でも、同じ計算で跳ね返りが決まる'
    ], a, H * (g.narrow ? 0.16 : 0.115));
    if (!g.narrow) {
      text('法線ベクトルがあれば、斜めの壁や3Dの曲面でも跳ね返りを計算できる', W * 0.5, H * 0.955, {
        size: as, alpha: a * 0.92, maxWidth: W * 0.94
      });
    }
  }

  function vc5Draw(a) {
    if (a <= 0.01) return;
    var step = S.vc5Step | 0;
    var p = S.vc5P || 0;
    if (step === 1) { vc5DrawNormal(a, p); return; }
    if (step === 2) { vc5Draw3d(a, p); return; }
    vc5DrawBounce(a, p, false);
  }

  /* ================================================================== */
  /* Scene 6：矢印で空間と情報を操る                                       */
  /* ================================================================== */
  /* 点灯時刻は MP3 の無音区間を実測して同期（voiceAt 0.3s 加算済み） */
  var VC6_RECAP_T = [300, 2140, 3760, 6100, 8180, 9920];
  var VC6_K1_T = [4460, 9680, 14500];
  var VC6_K2_T = [300, 5680];
  var VC6_EX_T = [
    4440, 5250, 5550, 6640, 7770, 9070, 10360, 11590, 12830, 13990, 14890, 15950,
    16770, 18200, 20800, 21970, 23140, 24260, 25260, 26390, 27790, 29030, 30110, 31360
  ];

  var VC6_EX_LABELS = [
    '風速図', '海流予測', '航空航路', 'ドローン', '力の均衡', '橋の構造',
    '3D照明', '光の反射', 'キャラ移動', '物理演算', 'カメラ角', '衝突反射',
    'AI検索', 'おすすめ', '翻訳AI', '画像特徴', '音声認識', 'ロボ腕',
    '電場磁場', 'GPS速度', '日照計算', '宇宙軌道', 'VR空間', '天気図'
  ];

  var VC6_TYPE_TEXT = [
    ['力と動きを合成', '風・航路'],
    ['向きの一致度', '内積・光'],
    ['意味を比べる', 'AI・おすすめ'],
    ['反射と物理', 'ゲーム・衝突'],
    ['3D空間を操る', 'ドローン・VR']
  ];

  /* --- recap の6アイコン --------------------------------------------- */
  function vc6RecapIcon(k, c, x, y, s) {
    var i, t;
    if (k === 0) {
      /* 川と船（平行四辺形＋対角線） */
      c.beginPath();
      c.moveTo(x - s * 0.85, y + s * 0.62);
      c.lineTo(x - s * 0.85, y - s * 0.62);
      c.moveTo(x - s * 0.85, y + s * 0.62);
      c.lineTo(x + s * 0.40, y + s * 0.62);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.85, y + s * 0.62);
      c.lineTo(x + s * 0.40, y - s * 0.62);
      c.stroke();
    } else if (k === 1) {
      /* 飛行機と航路 */
      c.beginPath();
      c.moveTo(x, y - s * 0.90);
      c.lineTo(x, y + s * 0.90);
      c.moveTo(x - s * 0.80, y + s * 0.30);
      c.lineTo(x + s * 0.80, y + s * 0.30);
      c.moveTo(x - s * 0.34, y + s * 0.74);
      c.lineTo(x + s * 0.34, y + s * 0.74);
      c.stroke();
      c.setLineDash([s * 0.2, s * 0.16]);
      c.beginPath();
      c.moveTo(x, y + s * 0.95);
      c.lineTo(x, y - s * 0.95);
      c.stroke();
      c.setLineDash([]);
    } else if (k === 2) {
      /* 太陽と面 */
      c.beginPath();
      c.arc(x - s * 0.30, y - s * 0.55, s * 0.24, 0, TAU);
      c.stroke();
      for (i = 0; i < 5; i++) {
        t = -Math.PI * 0.9 + i * 0.45;
        c.beginPath();
        c.moveTo(x - s * 0.30 + Math.cos(t) * s * 0.36, y - s * 0.55 + Math.sin(t) * s * 0.36);
        c.lineTo(x - s * 0.30 + Math.cos(t) * s * 0.54, y - s * 0.55 + Math.sin(t) * s * 0.54);
        c.stroke();
      }
      c.beginPath();
      c.moveTo(x - s * 0.86, y + s * 0.56);
      c.lineTo(x + s * 0.86, y + s * 0.56);
      c.stroke();
      c.beginPath();
      c.moveTo(x + s * 0.10, y + s * 0.06);
      c.lineTo(x + s * 0.10, y + s * 0.54);
      c.stroke();
    } else if (k === 3) {
      /* AIマップ（2本の矢印） */
      c.beginPath();
      c.moveTo(x - s * 0.80, y + s * 0.70);
      c.lineTo(x + s * 0.80, y + s * 0.70);
      c.moveTo(x - s * 0.80, y + s * 0.70);
      c.lineTo(x - s * 0.80, y - s * 0.80);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.80, y + s * 0.70);
      c.lineTo(x + s * 0.50, y - s * 0.20);
      c.moveTo(x - s * 0.80, y + s * 0.70);
      c.lineTo(x - s * 0.10, y - s * 0.52);
      c.stroke();
    } else if (k === 4) {
      /* 反射するボール */
      c.beginPath();
      c.moveTo(x - s * 0.90, y + s * 0.55);
      c.lineTo(x + s * 0.90, y + s * 0.55);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.55, y - s * 0.70);
      c.lineTo(x, y + s * 0.45);
      c.lineTo(x + s * 0.62, y - s * 0.70);
      c.stroke();
      c.beginPath();
      c.arc(x, y + s * 0.20, s * 0.18, 0, TAU);
      c.stroke();
    } else {
      /* 3Dドローン */
      c.beginPath();
      c.moveTo(x, y - s * 0.72);
      c.lineTo(x, y + s * 0.30);
      c.moveTo(x - s * 0.62, y - s * 0.20);
      c.lineTo(x + s * 0.62, y - s * 0.20);
      c.stroke();
      c.beginPath();
      c.arc(x - s * 0.62, y - s * 0.20, s * 0.20, 0, TAU);
      c.arc(x + s * 0.62, y - s * 0.20, s * 0.20, 0, TAU);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.50, y + s * 0.70);
      c.lineTo(x + s * 0.50, y + s * 0.70);
      c.stroke();
    }
  }

  /* --- 型カードの5アイコン ------------------------------------------- */
  function vc6TypeGlyph(k, c, x, y, s) {
    if (k === 0) {
      /* 平行四辺形と対角線 */
      c.beginPath();
      c.moveTo(x - s * 0.85, y + s * 0.65);
      c.lineTo(x - s * 0.85, y - s * 0.65);
      c.lineTo(x + s * 0.35, y - s * 0.65);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.85, y + s * 0.65);
      c.lineTo(x + s * 0.35, y + s * 0.65);
      c.stroke();
      c.setLineDash([s * 0.18, s * 0.16]);
      c.beginPath();
      c.moveTo(x + s * 0.35, y - s * 0.65);
      c.lineTo(x + s * 0.35, y + s * 0.65);
      c.stroke();
      c.setLineDash([]);
      c.beginPath();
      c.moveTo(x - s * 0.85, y + s * 0.65);
      c.lineTo(x + s * 0.35, y - s * 0.65);
      c.stroke();
    } else if (k === 1) {
      /* 2本の矢印と角度弧 */
      c.beginPath();
      c.moveTo(x - s * 0.85, y + s * 0.65);
      c.lineTo(x + s * 0.85, y + s * 0.65);
      c.moveTo(x - s * 0.85, y + s * 0.65);
      c.lineTo(x + s * 0.50, y - s * 0.65);
      c.stroke();
      c.beginPath();
      c.arc(x - s * 0.85, y + s * 0.65, s * 0.62, -Math.PI * 0.28, 0);
      c.stroke();
    } else if (k === 2) {
      /* 同じ向きに並ぶ矢印 */
      c.beginPath();
      c.moveTo(x - s * 0.80, y + s * 0.34);
      c.lineTo(x + s * 0.34, y + s * 0.34);
      c.moveTo(x - s * 0.80, y - s * 0.40);
      c.lineTo(x + s * 0.34, y - s * 0.40);
      c.stroke();
      c.beginPath();
      c.moveTo(x + s * 0.34, y + s * 0.34);
      c.lineTo(x + s * 0.02, y + s * 0.10);
      c.moveTo(x + s * 0.34, y + s * 0.34);
      c.lineTo(x + s * 0.02, y + s * 0.58);
      c.moveTo(x + s * 0.34, y - s * 0.40);
      c.lineTo(x + s * 0.02, y - s * 0.64);
      c.moveTo(x + s * 0.34, y - s * 0.40);
      c.lineTo(x + s * 0.02, y - s * 0.16);
      c.stroke();
    } else if (k === 3) {
      /* 壁で跳ね返るV字 */
      c.beginPath();
      c.moveTo(x - s * 0.90, y + s * 0.55);
      c.lineTo(x + s * 0.90, y + s * 0.55);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.55, y - s * 0.65);
      c.lineTo(x, y + s * 0.48);
      c.lineTo(x + s * 0.62, y - s * 0.65);
      c.stroke();
    } else {
      /* 3軸（x, y, z） */
      c.beginPath();
      c.moveTo(x - s * 0.30, y + s * 0.55);
      c.lineTo(x + s * 0.70, y + s * 0.20);
      c.moveTo(x - s * 0.30, y + s * 0.55);
      c.lineTo(x + s * 0.30, y - s * 0.20);
      c.moveTo(x - s * 0.30, y + s * 0.55);
      c.lineTo(x - s * 0.30, y - s * 0.75);
      c.stroke();
    }
  }

  /* --- 24事例のアイコン ---------------------------------------------- */
  function vc6ExGlyph(k, c, x, y, s) {
    var i, t;
    if (k === 0) {           /* 風速図：長さの違う矢印 */
      for (i = 0; i < 3; i++) {
        c.beginPath();
        c.moveTo(x - s * 0.85, y - s * 0.55 + i * s * 0.55);
        c.lineTo(x - s * 0.10 + i * s * 0.35, y - s * 0.55 + i * s * 0.55);
        c.stroke();
      }
    } else if (k === 1) {    /* 海流予測：波線と矢印 */
      c.beginPath();
      for (i = 0; i <= 18; i++) {
        t = i / 18;
        if (i === 0) c.moveTo(x - s * 0.85 + t * s * 1.7, y + Math.sin(t * 8) * s * 0.24);
        else c.lineTo(x - s * 0.85 + t * s * 1.7, y + Math.sin(t * 8) * s * 0.24);
      }
      c.stroke();
      c.beginPath();
      c.moveTo(x + s * 0.30, y + s * 0.60);
      c.lineTo(x + s * 0.80, y + s * 0.60);
      c.stroke();
    } else if (k === 2) {    /* 航空航路：破線と機体 */
      c.setLineDash([s * 0.18, s * 0.16]);
      c.beginPath();
      c.moveTo(x - s * 0.10, y + s * 0.90);
      c.lineTo(x - s * 0.10, y - s * 0.90);
      c.stroke();
      c.setLineDash([]);
      c.beginPath();
      c.moveTo(x - s * 0.10, y - s * 0.55);
      c.lineTo(x - s * 0.62, y + s * 0.22);
      c.moveTo(x - s * 0.10, y - s * 0.55);
      c.lineTo(x + s * 0.42, y + s * 0.22);
      c.moveTo(x - s * 0.10, y - s * 0.55);
      c.lineTo(x - s * 0.10, y + s * 0.30);
      c.stroke();
    } else if (k === 3) {    /* ドローン */
      c.beginPath();
      c.moveTo(x - s * 0.70, y);
      c.lineTo(x + s * 0.70, y);
      c.moveTo(x, y - s * 0.45);
      c.lineTo(x, y + s * 0.45);
      c.stroke();
      c.beginPath();
      c.arc(x - s * 0.70, y - s * 0.45, s * 0.22, 0, TAU);
      c.arc(x + s * 0.70, y - s * 0.45, s * 0.22, 0, TAU);
      c.stroke();
    } else if (k === 4) {    /* 力の均衡：三角 */
      c.beginPath();
      c.moveTo(x - s * 0.75, y + s * 0.62);
      c.lineTo(x + s * 0.70, y + s * 0.62);
      c.lineTo(x - s * 0.10, y - s * 0.68);
      c.closePath();
      c.stroke();
    } else if (k === 5) {    /* 橋の構造：トラス */
      c.beginPath();
      c.moveTo(x - s * 0.85, y + s * 0.55);
      c.lineTo(x + s * 0.85, y + s * 0.55);
      c.moveTo(x - s * 0.85, y - s * 0.45);
      c.lineTo(x + s * 0.85, y - s * 0.45);
      c.stroke();
      c.beginPath();
      for (i = 0; i < 3; i++) {
        c.moveTo(x - s * 0.85 + i * s * 0.56, y - s * 0.45);
        c.lineTo(x - s * 0.57 + i * s * 0.56, y + s * 0.55);
        c.lineTo(x - s * 0.29 + i * s * 0.56, y - s * 0.45);
      }
      c.stroke();
    } else if (k === 6) {    /* 3D照明 */
      c.beginPath();
      c.arc(x - s * 0.45, y - s * 0.50, s * 0.24, 0, TAU);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.28, y - s * 0.28);
      c.lineTo(x + s * 0.16, y + s * 0.40);
      c.moveTo(x - s * 0.70, y + s * 0.62);
      c.lineTo(x + s * 0.78, y + s * 0.62);
      c.stroke();
    } else if (k === 7) {    /* 光の反射 */
      c.beginPath();
      c.moveTo(x - s * 0.86, y + s * 0.50);
      c.lineTo(x + s * 0.86, y + s * 0.50);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.60, y - s * 0.60);
      c.lineTo(x, y + s * 0.44);
      c.lineTo(x + s * 0.58, y - s * 0.60);
      c.stroke();
    } else if (k === 8) {    /* キャラ移動 */
      c.beginPath();
      c.rect(x - s * 0.62, y + s * 0.10, s * 0.42, s * 0.42);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.40, y + s * 0.30);
      c.lineTo(x + s * 0.68, y - s * 0.60);
      c.stroke();
    } else if (k === 9) {    /* 物理演算：放物線 */
      c.beginPath();
      c.moveTo(x - s * 0.85, y + s * 0.60);
      c.quadraticCurveTo(x, y - s * 1.10, x + s * 0.85, y + s * 0.60);
      c.stroke();
      c.beginPath();
      c.arc(x, y - s * 0.20, s * 0.16, 0, TAU);
      c.stroke();
    } else if (k === 10) {   /* カメラ角：視錐 */
      c.beginPath();
      c.moveTo(x - s * 0.75, y - s * 0.20);
      c.lineTo(x + s * 0.15, y - s * 0.75);
      c.lineTo(x + s * 0.15, y + s * 0.35);
      c.closePath();
      c.stroke();
      c.beginPath();
      c.moveTo(x + s * 0.15, y - s * 0.20);
      c.lineTo(x + s * 0.85, y - s * 0.20);
      c.stroke();
    } else if (k === 11) {   /* 衝突反射：2円と矢印 */
      c.beginPath();
      c.arc(x - s * 0.45, y - s * 0.10, s * 0.34, 0, TAU);
      c.stroke();
      c.beginPath();
      c.arc(x + s * 0.50, y + s * 0.30, s * 0.22, 0, TAU);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.05, y - s * 0.05);
      c.lineTo(x + s * 0.78, y + s * 0.78);
      c.stroke();
    } else if (k === 12) {   /* AI検索：虫めがね */
      c.beginPath();
      c.arc(x - s * 0.12, y - s * 0.10, s * 0.52, 0, TAU);
      c.stroke();
      c.beginPath();
      c.moveTo(x + s * 0.26, y + s * 0.30);
      c.lineTo(x + s * 0.80, y + s * 0.84);
      c.stroke();
    } else if (k === 13) {   /* おすすめ：星 */
      c.beginPath();
      for (i = 0; i < 5; i++) {
        var a1 = -Math.PI / 2 + i * TAU / 5;
        var a2 = a1 + TAU / 10;
        c.lineTo(x + Math.cos(a1) * s * 0.85, y + Math.sin(a1) * s * 0.85);
        c.lineTo(x + Math.cos(a2) * s * 0.36, y + Math.sin(a2) * s * 0.36);
      }
      c.closePath();
      c.stroke();
    } else if (k === 14) {   /* 翻訳AI：双方向矢印 */
      c.beginPath();
      c.moveTo(x - s * 0.80, y - s * 0.34);
      c.lineTo(x + s * 0.70, y - s * 0.34);
      c.moveTo(x - s * 0.80, y + s * 0.34);
      c.lineTo(x + s * 0.70, y + s * 0.34);
      c.stroke();
      c.beginPath();
      c.moveTo(x + s * 0.70, y - s * 0.34);
      c.lineTo(x + s * 0.38, y - s * 0.60);
      c.moveTo(x + s * 0.70, y - s * 0.34);
      c.lineTo(x + s * 0.38, y - s * 0.08);
      c.moveTo(x - s * 0.80, y + s * 0.34);
      c.lineTo(x - s * 0.48, y + s * 0.08);
      c.moveTo(x - s * 0.80, y + s * 0.34);
      c.lineTo(x - s * 0.48, y + s * 0.60);
      c.stroke();
    } else if (k === 15) {   /* 画像特徴：格子 */
      c.beginPath();
      c.rect(x - s * 0.72, y - s * 0.72, s * 1.44, s * 1.44);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.24, y - s * 0.72);
      c.lineTo(x - s * 0.24, y + s * 0.72);
      c.moveTo(x + s * 0.24, y - s * 0.72);
      c.lineTo(x + s * 0.24, y + s * 0.72);
      c.moveTo(x - s * 0.72, y - s * 0.24);
      c.lineTo(x + s * 0.72, y - s * 0.24);
      c.moveTo(x - s * 0.72, y + s * 0.24);
      c.lineTo(x + s * 0.72, y + s * 0.24);
      c.stroke();
    } else if (k === 16) {   /* 音声認識：波形 */
      for (i = 0; i < 6; i++) {
        var hgt = s * (0.25 + 0.55 * Math.abs(Math.sin(i * 1.1)));
        c.beginPath();
        c.moveTo(x - s * 0.75 + i * s * 0.30, y - hgt);
        c.lineTo(x - s * 0.75 + i * s * 0.30, y + hgt);
        c.stroke();
      }
    } else if (k === 17) {   /* ロボ腕：2節 */
      c.beginPath();
      c.moveTo(x - s * 0.70, y + s * 0.70);
      c.lineTo(x - s * 0.10, y);
      c.lineTo(x + s * 0.72, y - s * 0.30);
      c.stroke();
      c.beginPath();
      c.arc(x - s * 0.10, y, s * 0.16, 0, TAU);
      c.stroke();
    } else if (k === 18) {   /* 電場磁場 */
      c.beginPath();
      c.arc(x - s * 0.50, y, s * 0.28, 0, TAU);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.64, y);
      c.lineTo(x - s * 0.36, y);
      c.moveTo(x - s * 0.50, y - s * 0.14);
      c.lineTo(x - s * 0.50, y + s * 0.14);
      c.stroke();
      c.beginPath();
      c.arc(x + s * 0.52, y, s * 0.28, 0, TAU);
      c.stroke();
      c.beginPath();
      c.moveTo(x + s * 0.38, y);
      c.lineTo(x + s * 0.66, y);
      c.stroke();
    } else if (k === 19) {   /* GPS速度：点と矢印 */
      c.beginPath();
      c.arc(x - s * 0.35, y + s * 0.35, s * 0.26, 0, TAU);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.35, y + s * 0.35);
      c.lineTo(x + s * 0.70, y - s * 0.60);
      c.stroke();
    } else if (k === 20) {   /* 日照計算：家と太陽 */
      c.beginPath();
      c.moveTo(x - s * 0.80, y + s * 0.70);
      c.lineTo(x + s * 0.30, y + s * 0.70);
      c.lineTo(x + s * 0.30, y + s * 0.10);
      c.lineTo(x - s * 0.25, y - s * 0.40);
      c.lineTo(x - s * 0.80, y + s * 0.10);
      c.closePath();
      c.stroke();
      c.beginPath();
      c.arc(x + s * 0.62, y - s * 0.58, s * 0.22, 0, TAU);
      c.stroke();
    } else if (k === 21) {   /* 宇宙軌道：楕円と点 */
      c.beginPath();
      c.ellipse(x, y, s * 0.86, s * 0.44, -0.4, 0, TAU);
      c.stroke();
      c.beginPath();
      c.arc(x - s * 0.10, y - s * 0.30, s * 0.16, 0, TAU);
      c.stroke();
      c.beginPath();
      c.arc(x, y, s * 0.14, 0, TAU);
      c.stroke();
    } else if (k === 22) {   /* VR空間：立方体 */
      c.beginPath();
      c.rect(x - s * 0.68, y - s * 0.30, s * 1.06, s * 0.90);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.68, y - s * 0.30);
      c.lineTo(x - s * 0.28, y - s * 0.78);
      c.lineTo(x + s * 0.78, y - s * 0.78);
      c.lineTo(x + s * 0.38, y - s * 0.30);
      c.stroke();
      c.beginPath();
      c.moveTo(x + s * 0.38, y - s * 0.30);
      c.lineTo(x + s * 0.38, y + s * 0.60);
      c.moveTo(x + s * 0.78, y - s * 0.78);
      c.lineTo(x + s * 0.78, y + s * 0.12);
      c.stroke();
    } else {                 /* 天気図：前線 */
      c.beginPath();
      c.moveTo(x - s * 0.85, y + s * 0.10);
      c.lineTo(x + s * 0.85, y + s * 0.10);
      c.stroke();
      for (i = 0; i < 4; i++) {
        c.beginPath();
        c.moveTo(x - s * 0.65 + i * s * 0.42, y + s * 0.10);
        c.lineTo(x - s * 0.45 + i * s * 0.42, y - s * 0.34);
        c.lineTo(x - s * 0.25 + i * s * 0.42, y + s * 0.10);
        c.stroke();
      }
    }
  }

  /* --- 結び：原点から伸びる矢印の調和 -------------------------------- */
  function vc6Close(c, w, h, a, st) {
    if (a <= 0.01) return;
    var tan = clamp(st ? (st.tan || 0) : 0, 0, 1);
    var f = fx();
    var narrow = w < 620;
    var ox = w * (narrow ? 0.26 : 0.27);
    var oy = h * (narrow ? 0.74 : 0.72);
    var R = Math.min(w * (narrow ? 0.24 : 0.20), h * 0.40);
    var g1 = clamp(tan / 0.35, 0, 1);
    var g2 = clamp((tan - 0.25) / 0.40, 0, 1);
    var g3 = clamp((tan - 0.60) / 0.40, 0, 1);
    var i, ang;

    /* 2本の矢印（平行四辺形の2辺） */
    if (g1 > 0.01) {
      c.save();
      c.globalAlpha = a * g1;
      c.strokeStyle = C.indigo;
      c.lineWidth = Math.max(1.8, 2.2 * f);
      c.beginPath();
      c.moveTo(ox, oy);
      c.lineTo(ox, oy - R * 0.95);
      c.moveTo(ox, oy);
      c.lineTo(ox + R * 0.86, oy);
      c.stroke();
      c.restore();
    }
    /* 合成の対角線（朱） */
    if (g2 > 0.01) {
      c.save();
      c.globalAlpha = a * g2;
      c.strokeStyle = C.verm;
      c.lineWidth = Math.max(2.2, 2.8 * f);
      c.beginPath();
      c.moveTo(ox, oy);
      c.lineTo(ox + R * 0.86, oy - R * 0.95);
      c.stroke();
      c.restore();
    }
    /* 放射する矢印の軌跡 */
    if (g3 > 0.01) {
      c.save();
      c.globalAlpha = a * g3 * 0.85;
      c.lineWidth = Math.max(1.2, 1.5 * f);
      for (i = 0; i < 7; i++) {
        ang = -Math.PI * 0.10 - i * Math.PI * 0.13;
        c.strokeStyle = i % 2 ? C.light : C.ink;
        c.beginPath();
        c.moveTo(ox + Math.cos(ang) * R * 0.12, oy + Math.sin(ang) * R * 0.12);
        c.lineTo(ox + Math.cos(ang) * R * 1.15, oy + Math.sin(ang) * R * 1.15);
        c.stroke();
      }
      c.restore();
    }
    text(narrow ? '向きと大きさ → 空間と情報' : '向きと大きさ → 力・光・意味・空間',
      w / 2, Math.max(14, h * 0.11), {
        size: vcHeadSize('向きと大きさ'), weight: 700, alpha: a * g2, maxWidth: w * 0.92
      });
    text('1本の矢印が、空もゲームも言葉もつなぐ', w / 2, h * 0.90, {
      size: vcNumSize(), alpha: a * g3, maxWidth: w * 0.92
    });
  }

  /* --- Scene 6 のデータ ---------------------------------------------- */
  var VC6 = {
    heading: '向きと大きさや特徴の並びを扱う場面なら、何でも。',
    headingLines: ['向きと大きさや特徴の並びを', '扱う場面なら、何でも。'],
    kindsTitle: 'ベクトルの使い方 5つ',
    recap: [
      { label: '船と川', draw: function (c, x, y, s) { vc6RecapIcon(0, c, x, y, s); } },
      { label: '飛行機', draw: function (c, x, y, s) { vc6RecapIcon(1, c, x, y, s); } },
      { label: '光と面', draw: function (c, x, y, s) { vc6RecapIcon(2, c, x, y, s); } },
      { label: '好み map', lines: ['好み', 'map'], draw: function (c, x, y, s) { vc6RecapIcon(3, c, x, y, s); } },
      { label: '反射', draw: function (c, x, y, s) { vc6RecapIcon(4, c, x, y, s); } },
      { label: '3Dドローン', lines: ['3D', 'ドローン'], draw: function (c, x, y, s) { vc6RecapIcon(5, c, x, y, s); } }
    ],
    types: [
      { title: VC6_TYPE_TEXT[0][0], sub: VC6_TYPE_TEXT[0][1], draw: function (c, x, y, s) { vc6TypeGlyph(0, c, x, y, s); } },
      { title: VC6_TYPE_TEXT[1][0], sub: VC6_TYPE_TEXT[1][1], draw: function (c, x, y, s) { vc6TypeGlyph(1, c, x, y, s); } },
      { title: VC6_TYPE_TEXT[2][0], sub: VC6_TYPE_TEXT[2][1], draw: function (c, x, y, s) { vc6TypeGlyph(2, c, x, y, s); } },
      { title: VC6_TYPE_TEXT[3][0], sub: VC6_TYPE_TEXT[3][1], draw: function (c, x, y, s) { vc6TypeGlyph(3, c, x, y, s); } },
      { title: VC6_TYPE_TEXT[4][0], sub: VC6_TYPE_TEXT[4][1], draw: function (c, x, y, s) { vc6TypeGlyph(4, c, x, y, s); } }
    ],
    examples: [],
    close: vc6Close,
    t: { recap: VC6_RECAP_T, k1: VC6_K1_T, k2: VC6_K2_T, ex: VC6_EX_T }
  };
  (function () {
    for (var i = 0; i < 24; i++) {
      (function (idx) {
        VC6.examples.push({
          label: VC6_EX_LABELS[idx],
          draw: function (c, x, y, s) { vc6ExGlyph(idx, c, x, y, s); }
        });
      }(i));
    }
  }());

  function vc6Enter(step) { vcEnter(6); s6gEnter(VC6, S.vc6, step); }
  function vc6Tick(step, ms) { s6gTick(VC6, S.vc6, step, ms); }

  /* ================================================================== */
  /* 体験（vcb / vcl / vcs）の読み上げとプロンプト                        */
  /* ================================================================== */
  /* 読み上げ行の文言（体験の種類ごと） */
  function vcPromptText() {
    var k = promptKind();
    if (k === 'vcb') {
      var th = vc2ThetaDeg();
      var rad = th * DEG;
      var vx = 5 * Math.cos(rad) + 3;
      var vy = 5 * Math.sin(rad);
      return '\u03B8 = ' + th + '\u00B0 ／ vx = ' + vcFmt(vx, 1) +
        ' ／ vy = ' + vcFmt(vy, 1) + (Math.abs(vx) <= 0.18 ? ' ／ 桟橋に到着' : '');
    }
    if (k === 'vcl') {
      var elev = vc3ThetaDeg();
      var thN = Math.abs(90 - elev);
      var dot = Math.cos(thN * DEG);
      return '\u03B8 = ' + thN + '\u00B0 ／ n·l = cos ' + thN + '\u00B0 = ' + vcFmt(dot, 2) +
        ' ／ 明るさ ' + Math.round(dot * 100) + '%';
    }
    if (k === 'vcs') {
      var phi = vc4PhiDeg();
      return '作品 ' + phi + '\u00B0 ／ 類似度 ' + vcFmt(vc4Sim(phi), 2) + ' ／ ' + vc4Verdict(vc4Sim(phi));
    }
    return '';
  }

  /* コアの draw() は未登録の kind で汎用の「x = …」を書き込む。
     その行だけを自前の文言へ戻す（他単元の表示・監視には触れない） */
  var vcReadoutBusy = false;
  function vcSyncReadout() {
    if (!readoutEl) return;
    if (mode !== 'waiting' || !promptEl || promptEl.hidden) return;
    var want = vcPromptText();
    if (!want || readoutEl.textContent === want) return;
    vcReadoutBusy = true;
    readoutEl.textContent = want;
    vcReadoutBusy = false;
  }
  function vcInstallReadoutFix() {
    if (!readoutEl || !window.MutationObserver) return;
    try {
      new window.MutationObserver(function () {
        if (vcReadoutBusy) return;
        if (mode !== 'waiting') return;
        vcSyncReadout();
      }).observe(readoutEl, { childList: true, characterData: true, subtree: true });
    } catch (e) { /* 監視できない環境では従来どおり */ }
  }
  function vcReadoutB() { vcSyncReadout(); }
  function vcReadoutL() { vcSyncReadout(); }
  function vcReadoutS() { vcSyncReadout(); }

  /* --- キャンバス直接ドラッグ（vcb / vcl） --------------------------- */
  var vcDragging = false;
  function vcDragKind() {
    if (mode !== 'waiting' || !promptEl || promptEl.hidden) return '';
    var k = promptKind();
    return (k === 'vcb' || k === 'vcl') ? k : '';
  }
  function vcPointerAngle(ev, cx, cy) {
    var rect = canvas.getBoundingClientRect();
    if (!rect || rect.width < 1) return null;
    var px = (ev.clientX - rect.left) * (W / rect.width);
    var py = (ev.clientY - rect.top) * (H / rect.height);
    var deg = Math.atan2(cy - py, px - cx) / DEG;
    if (deg < 0) deg += 360;
    return deg;
  }
  function vcDragMove(ev) {
    var k = vcDragKind();
    if (!k) return;
    if (k === 'vcb') {
      var g2 = vc2Geo();
      var d2 = vcPointerAngle(ev, g2.ox, g2.oy);
      if (d2 == null) return;
      vc2SetTheta(clamp(d2, 30, 160));
    } else {
      var g3 = vc3Geo();
      var gy = H * (W < 620 ? 0.80 : 0.76);
      var ccx = W * (W < 620 ? 0.50 : 0.46);
      var bw = Math.min(W * (W < 620 ? 0.32 : 0.22), H * 0.55);
      var d3 = vcPointerAngle(ev, ccx, gy - bw * 0.30 * 0.5);
      if (d3 == null) return;
      if (d3 > 180) d3 = 360 - d3;
      vc3SetTheta(clamp(d3, 5, 175));
    }
  }
  if (typeof canvas !== 'undefined' && canvas && canvas.addEventListener) {
    canvas.addEventListener('pointerdown', function (ev) {
      if (!vcDragKind()) return;
      vcDragging = true;
      try { canvas.setPointerCapture(ev.pointerId); } catch (e) { /* noop */ }
      vcDragMove(ev);
      ev.preventDefault();
    });
    canvas.addEventListener('pointermove', function (ev) {
      if (!vcDragging) return;
      if (!vcDragKind()) { vcDragging = false; return; }
      vcDragMove(ev);
      ev.preventDefault();
    });
    canvas.addEventListener('pointerup', function () { vcDragging = false; });
    canvas.addEventListener('pointercancel', function () { vcDragging = false; });
    canvas.addEventListener('pointerleave', function () { vcDragging = false; });
  }

  var VC_PROMPTS = {
    vcb: {
      title: '船首の向きを変えてみよう',
      hint: '船のまわりをドラッグ（または ← → キー）すると、船首角と横ズレ vx が変わります。合成の矢印が真上を指す角度を探しましょう。',
      drag: {
        min: 30, max: 160, step: 1,
        label: '船首の向き。左右の矢印キーで1度ずつ動かせます。',
        get: function () { return vc2ThetaDeg(); },
        set: function (v) { vc2SetTheta(v); },
        valueNow: function () { return String(vc2ThetaDeg()); },
        valueText: function () { return vcPromptText(); }
      },
      onShow: vcReadoutB, readout: vcReadoutB
    },
    vcl: {
      title: '太陽を動かしてみよう',
      hint: '太陽をドラッグ（または ← → キー）すると、内積 n·l と面の明るさが同時に変わります。真上に来たときが最大です。',
      drag: {
        min: 5, max: 175, step: 1,
        label: '太陽の高さ。左右の矢印キーで1度ずつ動かせます。',
        get: function () { return vc3ThetaDeg(); },
        set: function (v) { vc3SetTheta(v); },
        valueNow: function () { return String(vc3ThetaDeg()); },
        valueText: function () { return vcPromptText(); }
      },
      onShow: vcReadoutL, readout: vcReadoutL
    },
    vcs: {
      title: '作品の向きを変えてみよう',
      hint: 'スライダー（または ← → キー）で作品の矢印を回すと、好みとの類似度とおすすめ度が変わります。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: '作品の向き φ',
        min: 0, max: 120, step: 2,
        get: function () { return vc4PhiDeg(); },
        set: function (v) { vc4SetPhi(v); },
        format: function (v) { return String(vc4PhiDeg()); },
        valueText: function () { return vcPromptText(); }
      },
      onShow: vcReadoutS, readout: vcReadoutS
    }
  };

  /* ================================================================== */
  /* 23ステップ（14_ai.md §3 のセリフ・dur・voiceAt をそのまま）           */
  /* ================================================================== */
  var STEPS_VEC = [
    /* ---- Scene 1：向きと大きさをセットで扱う ---- */
    {
      id: 'vc1-arrow', scene: 1, dur: 9000, voiceAt: 0.3,
      speech: '温度や重さは数字だけで表せます。でも、風や力や動きには、「大きさ」だけでなく「向き」も必要です。この二つを矢印にしたものがベクトルです。',
      enter: function () { vc1Enter(0); },
      tick: function (p, ms) { vc1Tick(0, ms); }
    },
    {
      id: 'vc1-river', scene: 1, dur: 10000, voiceAt: 0.3,
      speech: '川をまっすぐ向こう岸へ渡ろうとしても、川の流れが横から押すので、船は斜めに流されていきます。二つの矢印を足し合わせた向きに進むんです。',
      enter: function () { vc1Enter(1); },
      tick: function (p, ms) { vc1Tick(1, ms); }
    },
    {
      id: 'vc1-balance', scene: 1, dur: 12500, voiceAt: 0.3,
      speech: '看板を三本のロープで引っ張ってピタッと止めるような「力のつり合い」も矢印で確かめられます。向きと長さを保ったまま矢印をつなぎ直して元の点へ戻れば、合計がゼロ、つまり動かないんです。',
      enter: function () { vc1Enter(2); },
      tick: function (p, ms) { vc1Tick(2, ms); }
    },
    /* ---- Scene 2：矢印を足して、進路を操る ---- */
    {
      id: 'vc2-comp', scene: 2, dur: 13500, voiceAt: 0.3,
      speech: '今度は、川に流されずに真向かいの桟橋へまっすぐ渡りたいとします。矢印を「横の進み」と「縦の進み」の二つの数字、成分に分けると、ただの足し算で計算できます。川の流れを打ち消すよう斜め上流へ向ければいいんです。',
      enter: function () { vc2Enter(0); },
      tick: function (p, ms) { vc2Tick(0, ms); }
    },
    {
      id: 'vc2-play', scene: 2, dur: 7500, voiceAt: 0.3,
      interactive: true, interactiveKind: 'vcb',
      speech: '船の向きを左右に動かして、合成した矢印が真向かいの桟橋をまっすぐ指す角度を探してみましょう。',
      enter: function () { vc2Enter(1); },
      tick: function (p, ms) { vc2Tick(1, ms); }
    },
    {
      id: 'vc2-flight', scene: 2, dur: 8500, voiceAt: 0.3,
      speech: '飛行機が横からの風を受けながら目的地へまっすぐ飛ぶときも、自動操縦がこのベクトルの足し算を毎秒計算しています。',
      enter: function () { vc2Enter(2); },
      tick: function (p, ms) { vc2Tick(2, ms); }
    },
    {
      id: 'vc2-rel', scene: 2, dur: 14500, voiceAt: 0.3,
      speech: '足し算だけでなく、引き算も役立ちます。走っている車から見た相手の速さ、「相対速度」です。右向きをプラス、反対の左向きをマイナスで表すと、すれ違うときは「六十ひくマイナス五十」で百十になり、ものすごく速く感じるんです。',
      enter: function () { vc2Enter(3); },
      tick: function (p, ms) { vc2Tick(3, ms); }
    },
    /* ---- Scene 3：内積が「光の明るさ」を決める ---- */
    {
      id: 'vc3-dot', scene: 3, dur: 12000, voiceAt: 0.3,
      speech: '二つの矢印がどれくらい同じ向きを向いているかを、一つの数字にする計算が「内積」です。長さ一どうしの矢印なら、同じ向きで一、直角ならゼロになります。',
      enter: function () { vc3Enter(0); },
      tick: function (p, ms) { vc3Tick(0, ms); }
    },
    {
      id: 'vc3-cg', scene: 3, dur: 9500, voiceAt: 0.3,
      speech: '3DゲームやCGで物の表面の明るさを決めるとき、面の真上を向く矢印と、太陽へ向かう矢印の内積を使います。真上から当たれば明るく、斜めなら暗くなるんです。',
      enter: function () { vc3Enter(1); },
      tick: function (p, ms) { vc3Tick(1, ms); }
    },
    {
      id: 'vc3-play', scene: 3, dur: 7500, voiceAt: 0.3,
      interactive: true, interactiveKind: 'vcl',
      speech: '太陽の位置を左右に動かして、内積の数字と面の明るさが同時に変わる様子を確かめてみましょう。',
      enter: function () { vc3Enter(2); },
      tick: function (p, ms) { vc3Tick(2, ms); }
    },
    {
      id: 'vc3-work', scene: 3, dur: 12500, voiceAt: 0.3,
      speech: '物理で物を動かしたときのエネルギーの量を「仕事」と呼びますが、これも内積です。斜めに引っ張るより、進む向きと同じ向きに押すほど力がムダなく伝わり、仕事は大きくなるんです。',
      enter: function () { vc3Enter(3); },
      tick: function (p, ms) { vc3Tick(3, ms); }
    },
    /* ---- Scene 4：AIは「言葉や好み」もベクトルにする ---- */
    {
      id: 'vc4-ai', scene: 4, dur: 13500, voiceAt: 0.3,
      speech: 'たとえば映画の「アクション度」を横、「感動度」を縦の数字にすれば、あなたの好みも各作品も一本の矢印で表せます。最新のAIやおすすめ機能は、このように特徴を数字の矢印にしているんです。',
      enter: function () { vc4Enter(0); },
      tick: function (p, ms) { vc4Tick(0, ms); }
    },
    {
      id: 'vc4-play', scene: 4, dur: 8500, voiceAt: 0.3,
      interactive: true, interactiveKind: 'vcs',
      speech: '向きが近いほど一に近づく「コサイン類似度」で、好みにどれくらい似ているか確かめてみましょう。',
      enter: function () { vc4Enter(1); },
      tick: function (p, ms) { vc4Tick(1, ms); }
    },
    {
      id: 'vc4-word', scene: 4, dur: 14500, voiceAt: 0.3,
      speech: '言葉の矢印どうしを比べると、「男」から「王様」へ向かう矢印が「王族にする」という変化を表します。だから同じ矢印を「女」に足すと「女王」にたどり着く、つまり意味の足し算までできてしまうんです。',
      enter: function () { vc4Enter(2); },
      tick: function (p, ms) { vc4Tick(2, ms); }
    },
    {
      id: 'vc4-dim', scene: 4, dur: 15500, voiceAt: 0.3,
      speech: '実際のAIでは、アクション度や感動度だけでなく、何百もの特徴を並べた「何百次元の矢印」を使います。実は内積は、同じ場所の数字どうしを掛けて全部足すだけで計算できるので、目で見えない何百次元でも向きの近さが一瞬で分かるんです。',
      enter: function () { vc4Enter(3); },
      tick: function (p, ms) { vc4Tick(3, ms); }
    },
    /* ---- Scene 5：跳ね返りの計算と、3D空間の制御 ---- */
    {
      id: 'vc5-reflect', scene: 5, dur: 10700, voiceAt: 0.3,
      speech: 'ゲームでボールが壁に跳ね返るとき、壁に沿う横の速さはそのままで、壁にぶつかる縦の速さだけを逆向きにひっくり返して計算しているんです。',
      enter: function () { vc5Enter(0); },
      tick: function (p, ms) { vc5Tick(0, ms); }
    },
    {
      id: 'vc5-normal', scene: 5, dur: 9300, voiceAt: 0.3,
      speech: '斜めの壁でも、面に垂直な矢印、法線ベクトルを基準にすれば、同じように壁に向かう成分だけをひっくり返せるんです。',
      enter: function () { vc5Enter(1); },
      tick: function (p, ms) { vc5Tick(1, ms); }
    },
    {
      id: 'vc5-3d', scene: 5, dur: 13500, voiceAt: 0.3,
      speech: '横、縦に、高さを加えた三つの数字にすれば、3D空間もそのまま計算できます。ドローンが風に流されず空中でピタッと止まるのも、風の矢印を逆向きの推力で打ち消しているからなんです。',
      enter: function () { vc5Enter(2); },
      tick: function (p, ms) { vc5Tick(2, ms); }
    },
    /* ---- Scene 6：矢印で空間と情報を操る ---- */
    {
      id: 'vc6-recap', scene: 6, dur: 14000, voiceAt: 0.3,
      speech: '川を渡る船、進路の補正、3Dの光の明るさ、AIの好み検索、壁の跳ね返り、3D空間のドローン。どれもベクトルが働いていました。',
      enter: function () { vc6Enter(0); },
      tick: function (p, ms) { vc6Tick(0, ms); }
    },
    {
      id: 'vc6-kinds-1', scene: 6, dur: 16000, voiceAt: 0.3,
      speech: 'ベクトルの使い方は、大きく五つあります。一つ目は、複数の力や動きを矢印で足し合わせること。二つ目は、内積で角度や光の当たり具合を測ること。三つ目は、言葉やデータの似ている度合いを比べること。',
      enter: function () { vc6Enter(1); },
      tick: function (p, ms) { vc6Tick(1, ms); }
    },
    {
      id: 'vc6-kinds-2', scene: 6, dur: 12400, voiceAt: 0.3,
      speech: '四つ目は、壁の反射や物理の動きを正確に計算すること。五つ目は、三つの成分で3D空間の位置と動きを操ることです。',
      enter: function () { vc6Enter(2); },
      tick: function (p, ms) { vc6Tick(2, ms); }
    },
    {
      id: 'vc6-many', scene: 6, dur: 26500, voiceAt: 0.3,
      speech: '向きと大きさや特徴の並びを扱う場面なら、なんでも。風速マップ、海流予測、航空航路、ドローン制御、力のつり合い、橋の構造、3D照明、光の反射、ゲーム移動、物理エンジン、カメラ向き、衝突処理。AI意味検索、推薦システム、翻訳AI、画像特徴、音声認識、ロボット腕、磁場と電場、GPS速度、建築日照、宇宙軌道、VR空間、天気前線。',
      enter: function () { vc6Enter(3); },
      tick: function (p, ms) { vc6Tick(3, ms); }
    },
    {
      id: 'vc6-close', scene: 6, dur: 13500, voiceAt: 0.5,
      speech: '向きと大きさを束ねた一本の矢印が、空を飛ぶ力からAIの言葉の世界までをつないでいる。ベクトルは、現代の空間と情報を動かす言葉です。',
      enter: function () { vc6Enter(4); },
      tick: function (p, ms) { vc6Tick(4, ms); }
    }
  ];

  /* ================================================================== */
  /* 登録                                                                */
  /* ================================================================== */
  vcInstallReadoutFix();

  registerExternalUnit({
    key: 'vec',
    exGlyph: vc6ExGlyph,
    order: 14,
    title: 'ベクトル — 向きと大きさで世界を動かす',
    short: 'ベクトル',
    sub: '— 向きと大きさで世界を動かす',
    sceneTitles: {
      1: '向きと大きさをセットで扱う',
      2: '矢印を足して、進路を操る',
      3: '内積が「光の明るさ」を決める',
      4: 'AIは「言葉や好み」もベクトルにする',
      5: '跳ね返りの計算と、3D空間の制御',
      6: '矢印で空間と情報を操る'
    },
    total: 6,
    endTitle: '向きと大きさをそろえれば、世界の動きが見えてくる',
    endText: '川と風の合成も、船の進路補正も、3Dの光の当たり方も、AIが言葉の意味を比べる計算も。ベクトルは、空間と情報を矢印で操る万能の道具です。',
    canvasLabel: '紙に描いた手描き風のアニメーション。向きと大きさを持つ矢印、川と船の合成、力のつり合う閉じた三角形、進路を補正する船、横風を受ける飛行機、すれ違う車の相対速度、内積と光の当たり方、力と移動の仕事、好みと作品の類似度、言葉の足し算、多次元の成分、壁の跳ね返り、3D空間のドローンを6つのシーンで表示します。',
    cardMeta: '全6シーン・約5分',
    cardSvg: '<svg viewBox="0 0 120 72" fill="none" stroke="currentColor" stroke-width="2.2" ' +
      'stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M22 54 L22 22"/>' +
      '<path d="M22 22 L15 30 M22 22 L29 30"/>' +
      '<path d="M22 54 L68 54"/>' +
      '<path d="M68 54 L60 47 M68 54 L60 61"/>' +
      '<path d="M22 22 L68 22" stroke-width="1.2" opacity=".45" stroke-dasharray="3 3"/>' +
      '<path d="M68 54 L68 22" stroke-width="1.2" opacity=".45" stroke-dasharray="3 3"/>' +
      '<path d="M22 54 L68 22" stroke="#D94E41" stroke-width="2.6"/>' +
      '<path d="M68 22 L60.5 24.5 M68 22 L65 29.5" stroke="#D94E41" stroke-width="2.6"/>' +
      '</svg>',
    steps: STEPS_VEC,
    audioMs: VC_AUDIO,
    prompts: VC_PROMPTS,
    draw: function () {
      if (S.vc1A > 0.01) vc1Draw(S.vc1A);
      if (S.vc2A > 0.01) vc2Draw(S.vc2A);
      if (S.vc3A > 0.01) vc3Draw(S.vc3A);
      if (S.vc4A > 0.01) vc4Draw(S.vc4A);
      if (S.vc5A > 0.01) vc5Draw(S.vc5A);
      if (S.vc6A > 0.01) drawScene6Generic(VC6, S.vc6, S.vc6A);
    },
    resetState: function () { vcResetAll(); },
    resetStep: function (st) { vcResetStep(st); },
    alphas: [
      ['vc1A', 'vc1AT'], ['vc2A', 'vc2AT'], ['vc3A', 'vc3AT'],
      ['vc4A', 'vc4AT'], ['vc5A', 'vc5AT'], ['vc6A', 'vc6AT']
    ]
  });
}());
