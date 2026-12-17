/* 学問小話 第2話：量子力学――粒か、波か
 * 濃紺の観測室 × シアンの波動干渉 × 古金の観測光
 * 全 25 ステップを実音声進捗 p 1 本で駆動する。
 */
(function () {
  'use strict';

  var G = '#D9B464';
  var INK = '#F2EFE9';
  var LIGHT = '#9AA9C4';
  var CYAN = '#67C3E0';
  var CRIM = '#DF6D6D';
  var AMB = '#E8A855';
  var EMER = '#5CC6A0';
  var VIOLET = '#A78BFA';
  var SURF = '#14223D';
  var BG = '#0B1325';
  var PI = Math.PI;
  var TAU = Math.PI * 2;

  var SCENE_TITLES = [
    '常識が壊れる実験――粒か、波か',
    '1 粒ずつ撃ったらどうなる？',
    '穴を見張れば正体がわかるはず',
    '見ていないあいだ、電子は何なのか',
    'なぜ大きな世界では重ね合わせが起きないのか',
    '奇妙なルールが、ポケットの中で動いている',
    '最初の問いへ――ミクロの自然の素顔'
  ];

  /* ================================================================== */
  /* 共通ユーティリティ                                                   */
  /* ================================================================== */
  function Cue(p, a, b) { return clamp((p - a) / Math.max(0.0001, b - a), 0, 1); }
  function eo(p, a, b) { return easeOutCubic(Cue(p, a, b)); }
  function eio(p, a, b) { return easeInOutCubic(Cue(p, a, b)); }
  function pulse(p, k) { return REDUCED ? 0.5 : 0.5 + 0.5 * Math.sin(p * TAU * (k || 1)); }
  function frac(x) { return x - Math.floor(x); }
  function nowMs() {
    if (typeof performance !== 'undefined' && performance && typeof performance.now === 'function') return performance.now();
    return Date.now();
  }
  function h01(i) {
    var x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  }
  function mulberry32(seed) {
    var a = seed | 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function txt(ctx, s, x, y, size, font, color, alpha, align, baseline, style) {
    if (!s) return;
    if (!isFinite(x) || !isFinite(y)) return;
    var a = (alpha === undefined) ? 1 : alpha;
    if (a <= 0.004) return;
    ctx.save();
    ctx.globalAlpha = clamp(ctx.globalAlpha * clamp(a, 0, 1), 0, 1);
    ctx.font = (style ? style + ' ' : '') + size + 'px ' + font;
    ctx.fillStyle = color;
    ctx.textAlign = align || 'left';
    ctx.textBaseline = baseline || 'alphabetic';
    ctx.fillText(s, x, y);
    ctx.restore();
  }

  function wrapLines(ctx, text, font, size, maxW) {
    ctx.save();
    ctx.font = size + 'px ' + font;
    var out = [], cur = '', curW = 0;
    var noHead = '、。，．）』」】〉》・：；！？';
    for (var i = 0; i < text.length; i++) {
      var ch = text.charAt(i);
      if (ch === '\n') { out.push(cur); cur = ''; curW = 0; continue; }
      var w = ctx.measureText(ch).width;
      if (curW + w > maxW && cur.length > 0) {
        if (noHead.indexOf(ch) >= 0) { cur += ch; curW += w; out.push(cur); cur = ''; curW = 0; continue; }
        out.push(cur); cur = ch; curW = w;
      } else { cur += ch; curW += w; }
    }
    if (cur.length) out.push(cur);
    ctx.restore();
    return out;
  }

  function textWidth(ctx, s, size, font) {
    ctx.save();
    ctx.font = size + 'px ' + font;
    var w = ctx.measureText(String(s)).width;
    ctx.restore();
    return w;
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    var rr = Math.min(r || 0, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y); ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    ctx.lineTo(x + w, y + h - rr); ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    ctx.lineTo(x + rr, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
    ctx.lineTo(x, y + rr); ctx.quadraticCurveTo(x, y, x + rr, y);
    ctx.closePath();
  }

  function rectStroke(ctx, x, y, w, h, color, lw, alpha, radius) {
    if (alpha !== undefined && alpha <= 0.004) return;
    ctx.save();
    if (alpha !== undefined) ctx.globalAlpha = clamp(ctx.globalAlpha * clamp(alpha, 0, 1), 0, 1);
    ctx.strokeStyle = color; ctx.lineWidth = lw || 1.2;
    roundRectPath(ctx, x, y, w, h, radius || 0);
    ctx.stroke();
    ctx.restore();
  }

  function rectFill(ctx, x, y, w, h, color, alpha, radius) {
    if (alpha !== undefined && alpha <= 0.004) return;
    ctx.save();
    if (alpha !== undefined) ctx.globalAlpha = clamp(ctx.globalAlpha * clamp(alpha, 0, 1), 0, 1);
    ctx.fillStyle = color;
    roundRectPath(ctx, x, y, w, h, radius || 0);
    ctx.fill();
    ctx.restore();
  }

  function line(ctx, x1, y1, x2, y2, color, lw, alpha, dash, dashOff) {
    if (alpha !== undefined && alpha <= 0.004) return;
    ctx.save();
    if (alpha !== undefined) ctx.globalAlpha = clamp(ctx.globalAlpha * clamp(alpha, 0, 1), 0, 1);
    ctx.strokeStyle = color; ctx.lineWidth = lw || 1.2;
    ctx.lineCap = 'round';
    if (dash && ctx.setLineDash) { try { ctx.setLineDash(dash); ctx.lineDashOffset = dashOff || 0; } catch (e) {} }
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.restore();
  }

  function ring(ctx, cx, cy, r, color, lw, alpha, dash) {
    if (!(r > 0.2)) return;
    if (alpha !== undefined && alpha <= 0.004) return;
    ctx.save();
    if (alpha !== undefined) ctx.globalAlpha = clamp(ctx.globalAlpha * clamp(alpha, 0, 1), 0, 1);
    ctx.strokeStyle = color; ctx.lineWidth = lw || 1.2;
    if (dash && ctx.setLineDash) { try { ctx.setLineDash(dash); } catch (e) {} }
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.stroke();
    ctx.restore();
  }

  function arcStroke(ctx, cx, cy, r, a0, a1, color, lw, alpha) {
    if (!(r > 0.2)) return;
    if (alpha !== undefined && alpha <= 0.004) return;
    ctx.save();
    if (alpha !== undefined) ctx.globalAlpha = clamp(ctx.globalAlpha * clamp(alpha, 0, 1), 0, 1);
    ctx.strokeStyle = color; ctx.lineWidth = lw || 1.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(cx, cy, r, a0, a1); ctx.stroke();
    ctx.restore();
  }

  function arrowHead(ctx, x, y, ang, size, color, alpha) {
    if (alpha !== undefined && alpha <= 0.004) return;
    ctx.save();
    if (alpha !== undefined) ctx.globalAlpha = clamp(ctx.globalAlpha * clamp(alpha, 0, 1), 0, 1);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - Math.cos(ang - 0.42) * size, y - Math.sin(ang - 0.42) * size);
    ctx.lineTo(x - Math.cos(ang + 0.42) * size, y - Math.sin(ang + 0.42) * size);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function arrow(ctx, x1, y1, x2, y2, color, lw, alpha, head, dash, dashOff) {
    if (alpha !== undefined && alpha <= 0.004) return;
    var ang = Math.atan2(y2 - y1, x2 - x1);
    line(ctx, x1, y1, x2, y2, color, lw || 2, alpha, dash, dashOff);
    if (head !== 0) arrowHead(ctx, x2, y2, ang, head || 9, color, alpha);
  }

  function diamond(ctx, cx, cy, r, color, alpha, filled) {
    if (alpha !== undefined && alpha <= 0.004) return;
    ctx.save();
    if (alpha !== undefined) ctx.globalAlpha = clamp(ctx.globalAlpha * clamp(alpha, 0, 1), 0, 1);
    ctx.beginPath();
    ctx.moveTo(cx, cy - r); ctx.lineTo(cx + r * 0.72, cy); ctx.lineTo(cx, cy + r); ctx.lineTo(cx - r * 0.72, cy);
    ctx.closePath();
    if (filled) { ctx.fillStyle = color; ctx.fill(); }
    else { ctx.strokeStyle = color; ctx.lineWidth = 1.4; ctx.stroke(); }
    ctx.restore();
  }

  function dot(ctx, cx, cy, r, color, alpha) {
    if (!(r > 0) || alpha === undefined || alpha <= 0.004) return;
    if (!isFinite(cx) || !isFinite(cy)) return;
    ctx.save();
    ctx.globalAlpha = clamp(ctx.globalAlpha * clamp(alpha, 0, 1), 0, 1);
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.fill();
    ctx.restore();
  }

  function glowDot(ctx, cx, cy, r, color, alpha) {
    if (alpha <= 0.004) return;
    dot(ctx, cx, cy, r * 2.6, color, 0.12 * alpha);
    dot(ctx, cx, cy, r * 1.7, color, 0.22 * alpha);
    dot(ctx, cx, cy, r, color, 0.95 * alpha);
  }

  /* 枠内に収まる複数行テキスト（サイズは fs* 基準のまま縮小しない） */
  function boxText(ctx, text, x, y, w, h, size, font, color, alpha, opts) {
    if (alpha <= 0.004) return 0;
    opts = opts || {};
    var padX = opts.padX != null ? opts.padX : 14;
    var padY = opts.padY != null ? opts.padY : 6;
    var lh = opts.lineH || Math.round(size * 1.32);
    var align = opts.align || 'center';
    var lines = wrapLines(ctx, text, font, size, w - padX * 2);
    var maxLines = Math.max(1, Math.floor((h - padY * 2) / lh));
    if (lines.length > maxLines) lines = lines.slice(0, maxLines);
    var top = y + (h - lines.length * lh) * 0.5;
    for (var i = 0; i < lines.length; i++) {
      var bx = (align === 'left') ? (x + padX) : (x + w * 0.5);
      txt(ctx, lines[i], bx, top + lh * i + size * 0.86, size, font, color, alpha, align);
    }
    return lines.length;
  }

  function chip(ctx, text, cx, cy, color, alpha, opts) {
    if (alpha <= 0.004) return 0;
    opts = opts || {};
    var size = opts.size || fsNote();
    var font = opts.font || FONT;
    var padX = opts.padX != null ? opts.padX : 16;
    var h = opts.h || (size + 16);
    var w = textWidth(ctx, text, size, font) + padX * 2;
    if (opts.maxW && w > opts.maxW) w = opts.maxW;
    var x = cx - w * 0.5, y = cy - h * 0.5;
    rectFill(ctx, x, y, w, h, 'rgba(11,19,37,0.84)', 0.82 * alpha, 6);
    rectStroke(ctx, x, y, w, h, color, 1.2, 0.72 * alpha, 6);
    boxText(ctx, text, x, y, w, h, size, font, color, alpha, { padX: Math.min(padX, 8), padY: 2, align: 'center' });
    return w;
  }

  /* ================================================================== */
  /* 物理モデル（単一の干渉・二本帯確率密度）                              */
  /* ================================================================== */
  var QM_SIG_E = 0.26;   /* 波の包絡の広がり */
  var QM_K = 15.0;       /* 干渉の波数（縞の細かさ） */
  var QM_Y0 = 0.34;      /* 二本帯の中心 */
  var QM_SIG_P = 0.085;  /* 二本帯の幅 */

  /* I_wave(y) = exp(-y^2 / (2 σe^2)) · cos^2(k y) */
  function qmWaveI(y) {
    var e = Math.exp(-(y * y) / (2 * QM_SIG_E * QM_SIG_E));
    var c = Math.cos(QM_K * y);
    return e * c * c;
  }
  /* 波動関数の振幅イメージ（cos 成分） */
  function qmWavePsi(y) {
    return Math.exp(-(y * y) / (2 * QM_SIG_E * QM_SIG_E)) * Math.cos(QM_K * y);
  }
  /* I_part(y) = 0.5 exp(-(y-y0)^2/(2σp^2)) + 0.5 exp(-(y+y0)^2/(2σp^2)) */
  function qmPartI(y) {
    var d1 = y - QM_Y0, d2 = y + QM_Y0;
    return 0.5 * Math.exp(-(d1 * d1) / (2 * QM_SIG_P * QM_SIG_P)) + 0.5 * Math.exp(-(d2 * d2) / (2 * QM_SIG_P * QM_SIG_P));
  }
  var QM_P_MAX = qmPartI(QM_Y0);
  function qmWaveN(y) { return clamp(qmWaveI(y), 0, 1); }
  function qmPartN(y) { return clamp(qmPartI(y) / QM_P_MAX, 0, 1); }

  /* 決定的サンプリング（固定シード PRNG・事前生成テーブル） */
  var QM_N_SAMPLES = 3000;
  var QM_WAVE_Y = [];
  var QM_PART_Y = [];
  var QM_JIT = [];
  (function buildSamples() {
    var r1 = mulberry32(20260214);
    var guard = 0;
    while (QM_WAVE_Y.length < QM_N_SAMPLES && guard < QM_N_SAMPLES * 400) {
      guard++;
      var y = r1() * 2 - 1;
      if (r1() <= qmWaveN(y)) QM_WAVE_Y.push(y);
    }
    var r2 = mulberry32(775531);
    guard = 0;
    while (QM_PART_Y.length < QM_N_SAMPLES && guard < QM_N_SAMPLES * 400) {
      guard++;
      var y2 = r2() * 2 - 1;
      if (r2() * QM_P_MAX <= qmPartI(y2)) QM_PART_Y.push(y2);
    }
    var r3 = mulberry32(90210);
    for (var i = 0; i < QM_N_SAMPLES; i++) QM_JIT.push(r3());
  })();

  /* 干渉縞の極大・極小位置（モデル cos^2(k y) から導出） */
  var QM_MAXIMA = [];
  var QM_MINIMA = [];
  (function buildFringePos() {
    for (var n = -3; n <= 3; n++) {
      var ym = (n * PI) / QM_K;
      if (Math.abs(ym) <= 0.66) QM_MAXIMA.push(ym);
    }
    for (var m = -3; m <= 3; m++) {
      var yv = ((m + 0.5) * PI) / QM_K;
      if (Math.abs(yv) <= 0.72) QM_MINIMA.push(yv);
    }
  })();

  /* ================================================================== */
  /* 二重スリット装置の共通描画                                            */
  /* ================================================================== */
  var QMR = {
    nozzleX: 226, gunY: 360,
    wallX: 460, wTop: 160, wBot: 580, slitA: 316, slitB: 404, slitHalf: 14,
    scrX0: 980, scrX1: 1024, scrTop: 130, scrBot: 600,
    profX0: 1050, profX1: 1238
  };
  function scrYp(y) { return QMR.scrTop + (QMR.scrBot - QMR.scrTop) * (y + 1) * 0.5; }
  function slitYp(side) { return (side === 'left' || side === 0) ? QMR.slitA : QMR.slitB; }

  function drawGun(ctx, a) {
    if (a <= 0.004) return;
    rectFill(ctx, 92, 338, 104, 44, 'rgba(20,34,61,0.85)', 0.9 * a, 10);
    rectStroke(ctx, 92, 338, 104, 44, G, 1.5, 0.85 * a, 10);
    ctx.save();
    ctx.globalAlpha = clamp(ctx.globalAlpha * a, 0, 1);
    ctx.fillStyle = G;
    ctx.beginPath();
    ctx.moveTo(196, 350); ctx.lineTo(226, 344); ctx.lineTo(226, 376); ctx.lineTo(196, 370);
    ctx.closePath(); ctx.fill();
    ctx.restore();
    dot(ctx, 122, 360, 4.5, CYAN, 0.85 * a);
    txt(ctx, '電子銃', 144, 410, fsAxis(), FONT, LIGHT, 0.88 * a, 'center');
  }

  function drawWallSeg(ctx, y1, y2, a) {
    if (y2 <= y1) return;
    rectFill(ctx, QMR.wallX - 7, y1, 14, y2 - y1, 'rgba(20,34,61,0.92)', 0.95 * a, 3);
    rectStroke(ctx, QMR.wallX - 7, y1, 14, y2 - y1, G, 1.3, 0.8 * a, 3);
  }

  function drawWall(ctx, a, glowL, glowR) {
    if (a <= 0.004) return;
    drawWallSeg(ctx, QMR.wTop, QMR.slitA - QMR.slitHalf, a);
    drawWallSeg(ctx, QMR.slitA + QMR.slitHalf, QMR.slitB - QMR.slitHalf, a);
    drawWallSeg(ctx, QMR.slitB + QMR.slitHalf, QMR.wBot, a);
    if (glowL > 0.01) dot(ctx, QMR.wallX, QMR.slitA, 16, CYAN, 0.20 * glowL * a);
    if (glowR > 0.01) dot(ctx, QMR.wallX, QMR.slitB, 16, CYAN, 0.20 * glowR * a);
  }

  function drawScreenFrame(ctx, a) {
    if (a <= 0.004) return;
    rectFill(ctx, QMR.scrX0 - 10, QMR.scrTop - 12, QMR.scrX1 - QMR.scrX0 + 20, QMR.scrBot - QMR.scrTop + 24, 'rgba(14,25,48,0.72)', 0.9 * a, 8);
    rectStroke(ctx, QMR.scrX0 - 10, QMR.scrTop - 12, QMR.scrX1 - QMR.scrX0 + 20, QMR.scrBot - QMR.scrTop + 24, 'rgba(217,180,100,0.5)', 1.2, 0.85 * a, 8);
    rectFill(ctx, QMR.scrX0, QMR.scrTop, QMR.scrX1 - QMR.scrX0, QMR.scrBot - QMR.scrTop, 'rgba(8,14,28,0.85)', 0.9 * a, 2);
  }

  /* スクリーン上の分布（縦方向に確率密度を描く） */
  function drawPatternStrip(ctx, kind, alpha, x0, x1, top, bot) {
    if (alpha <= 0.004) return;
    var H = bot - top;
    var rows = 120;
    var rh = H / rows;
    ctx.save();
    var base = ctx.globalAlpha;
    for (var i = 0; i < rows; i++) {
      var yn = ((i + 0.5) / rows) * 2 - 1;
      var val = kind === 'wave' ? qmWaveN(yn) : qmPartN(yn);
      if (val < 0.015) continue;
      ctx.globalAlpha = clamp(base * clamp(alpha * (0.14 + 0.86 * val), 0, 1), 0, 1);
      ctx.fillStyle = kind === 'wave' ? CYAN : G;
      ctx.fillRect(x0, top + i * rh, x1 - x0, rh + 0.6);
    }
    ctx.restore();
  }

  function drawProfileCurve(ctx, kind, alpha, color) {
    if (alpha <= 0.004) return;
    var x0 = QMR.profX0, x1 = QMR.profX1, top = QMR.scrTop, bot = QMR.scrBot;
    line(ctx, x0, top, x0, bot, 'rgba(242,239,233,0.22)', 1, alpha);
    ctx.save();
    ctx.globalAlpha = clamp(ctx.globalAlpha * alpha, 0, 1);
    ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.lineJoin = 'round';
    ctx.beginPath();
    var N = 84;
    for (var i = 0; i <= N; i++) {
      var yn = (i / N) * 2 - 1;
      var val = kind === 'wave' ? qmWaveN(yn) : qmPartN(yn);
      var px = x0 + val * (x1 - x0);
      var py = top + ((i / N) * (bot - top));
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawScreenDots(ctx, arr, n, alpha, color) {
    if (alpha <= 0.004 || n <= 0) return;
    ctx.save();
    ctx.globalAlpha = clamp(ctx.globalAlpha * alpha, 0, 1);
    ctx.fillStyle = color;
    var cnt = Math.min(n, arr.length);
    var x0 = QMR.scrX0 + 6, wd = (QMR.scrX1 - QMR.scrX0) - 12;
    for (var i = 0; i < cnt; i++) {
      var y = scrYp(arr[i]);
      if (y < QMR.scrTop + 2 || y > QMR.scrBot - 2) continue;
      var x = x0 + QM_JIT[i] * wd;
      ctx.fillRect(x, y - 1.2, 2.4, 2.4);
    }
    ctx.restore();
  }

  function drawRigBase(ctx, a) {
    if (a <= 0.004) return;
    drawGun(ctx, a);
    drawWall(ctx, a, 0, 0);
    drawScreenFrame(ctx, a);
  }

  /* 電子（または粒）の飛行：gun → slit → screen */
  function flightPoint(t, side, yNorm) {
    var sx = QMR.wallX, sy = slitYp(side);
    var ex = QMR.scrX0, ey = scrYp(yNorm);
    if (t < 0.52) {
      var k = t / 0.52;
      return { x: 232 + (sx - 232) * k, y: QMR.gunY + (sy - QMR.gunY) * k };
    }
    var k2 = (t - 0.52) / 0.48;
    return { x: sx + (ex - sx) * k2, y: sy + (ey - sy) * k2 };
  }

  function drawFlight(ctx, t, side, yNorm, color, alpha) {
    if (t <= 0 || t >= 1 || alpha <= 0.004) return;
    var pt = flightPoint(t, side, yNorm);
    var pt2 = flightPoint(Math.max(0, t - 0.05), side, yNorm);
    line(ctx, pt2.x, pt2.y, pt.x, pt.y, color, 2.2, 0.55 * alpha);
    glowDot(ctx, pt.x, pt.y, 4.2, color, alpha);
  }

  /* 背景（濃紺の観測室） */
  var QM_STARS = (function () {
    var arr = [];
    for (var i = 0; i < 72; i++) {
      arr.push({
        x: 30 + h01(i * 3.1 + 1) * 1220,
        y: 20 + h01(i * 7.7 + 5) * 680,
        r: 0.6 + (i % 4) * 0.32,
        ph: i * 1.37,
        gold: (i % 5) === 0
      });
    }
    return arr;
  })();

  function drawBackdrop(ctx, p, sceneNo) {
    ctx.save();
    var g = ctx.createLinearGradient(0, 0, 0, 720);
    g.addColorStop(0, 'rgba(13,24,47,0.72)');
    g.addColorStop(0.5, 'rgba(10,18,36,0.28)');
    g.addColorStop(1, 'rgba(4,8,18,0.82)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1280, 720);

    ctx.strokeStyle = 'rgba(242,239,233,0.038)';
    ctx.lineWidth = 1;
    for (var x = 40; x < 1280; x += 80) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 720); ctx.stroke();
    }
    for (var y = 0; y < 720; y += 80) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke();
    }
    for (var i = 0; i < QM_STARS.length; i++) {
      var st = QM_STARS[i];
      var tw = REDUCED ? 0.34 : 0.22 + 0.34 * (0.5 + 0.5 * Math.sin(p * TAU * 1.1 + st.ph));
      ctx.globalAlpha = tw;
      ctx.fillStyle = st.gold ? G : '#DCE6F5';
      ctx.fillRect(st.x, st.y, st.r * 2, st.r * 2);
    }
    ctx.globalAlpha = 1;

    if (sceneNo === 3 || sceneNo === 4) {
      var gr = ctx.createRadialGradient(660, 360, 60, 660, 360, 640);
      gr.addColorStop(0, 'rgba(103,195,224,0.07)');
      gr.addColorStop(1, 'rgba(103,195,224,0)');
      ctx.fillStyle = gr; ctx.fillRect(0, 0, 1280, 720);
    } else if (sceneNo === 5 || sceneNo === 6) {
      var gr2 = ctx.createRadialGradient(640, 130, 20, 640, 130, 540);
      gr2.addColorStop(0, 'rgba(217,180,100,0.07)');
      gr2.addColorStop(1, 'rgba(217,180,100,0)');
      ctx.fillStyle = gr2; ctx.fillRect(0, 0, 1280, 720);
    } else if (sceneNo === 1 || sceneNo === 7) {
      var gr3 = ctx.createRadialGradient(640, 360, 60, 640, 360, 640);
      gr3.addColorStop(0, 'rgba(103,195,224,0.05)');
      gr3.addColorStop(1, 'rgba(103,195,224,0)');
      ctx.fillStyle = gr3; ctx.fillRect(0, 0, 1280, 720);
    }

    var vg = ctx.createRadialGradient(640, 360, 260, 640, 360, 760);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(3,7,15,0.55)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, 1280, 720);
    ctx.restore();
  }

  function drawHeader(ctx, sceneNo, stepTitle) {
    var t = SCENE_TITLES[sceneNo - 1] || '';
    txt(ctx, 'SCENE ' + sceneNo + ' / 07', 46, 24, fsAxis(), FONT, G, 0.95, 'left');
    txt(ctx, t, 186, 24, fsAxis(), FONT, LIGHT, 0.95, 'left');
    for (var i = 0; i < 7; i++) {
      var dx = 1168 + i * 11;
      diamond(ctx, dx, 19, 4.2, i === sceneNo - 1 ? G : '#51617F', i === sceneNo - 1 ? 1 : 0.65, i === sceneNo - 1);
    }
    line(ctx, 30, 37, 34, 62, G, 2.6, 0.9);
    txt(ctx, stepTitle, 46, 60, fsTitle(), TITLE_FONT, INK, 0.97, 'left');
    line(ctx, 44, 78, 1236, 78, 'rgba(242,239,233,0.16)', 1, 1);
    line(ctx, 44, 78, 180, 78, G, 1.4, 0.7);
  }

  /* 二重スリットのミニ図（パネル内用） */
  function drawMiniSlit(ctx, x, y, w, h, mode, aWave, aBand, aFrame) {
    if (aFrame <= 0.004) return;
    rectFill(ctx, x, y, w, h, 'rgba(8,14,28,0.6)', 0.8 * aFrame, 6);
    rectStroke(ctx, x, y, w, h, 'rgba(217,180,100,0.35)', 1, 0.8 * aFrame, 6);
    var wx = x + w * 0.32, s1 = y + h * 0.36, s2 = y + h * 0.64;
    var sx0 = x + w * 0.80, sx1 = sx0 + 16;
    var st = y + 10, sb = y + h - 10;
    line(ctx, wx, y + 10, wx, s1 - 10, G, 2, 0.8 * aFrame * (0.4 + 0.6 * Math.max(aWave, aBand, 0.3)));
    line(ctx, wx, s1 + 10, wx, s2 - 10, G, 2, 0.8 * aFrame * (0.4 + 0.6 * Math.max(aWave, aBand, 0.3)));
    line(ctx, wx, s2 + 10, wx, y + h - 10, G, 2, 0.8 * aFrame * (0.4 + 0.6 * Math.max(aWave, aBand, 0.3)));
    if (aWave > 0.01) {
      for (var k = 0; k < 3; k++) {
        var rr = 12 + k * 11;
        arcStroke(ctx, wx, s1, rr, -0.7, 0.7, CYAN, 1.2, 0.55 * aWave * (1 - k * 0.2));
        arcStroke(ctx, wx, s2, rr, -0.7, 0.7, CYAN, 1.2, 0.55 * aWave * (1 - k * 0.2));
      }
    }
    /* スクリーン帯 */
    if (aWave > 0.01) drawPatternStrip(ctx, 'wave', aWave, sx0, sx1, st, sb);
    if (aBand > 0.01) drawPatternStrip(ctx, 'part', aBand, sx0, sx1, st, sb);
    rectStroke(ctx, sx0 - 4, st - 2, sx1 - sx0 + 8, sb - st + 4, 'rgba(217,180,100,0.4)', 1, 0.8 * aFrame, 3);
  }

  /* ================================================================== */
  /* 体験ステップ qm3-play の状態                                         */
  /* ================================================================== */
  var QM_SLIT_MAX = 3000;
  var QM_PLAY = {
    nozzleX: 206, gunY: 360, wallX: 470, wTop: 160, wBot: 580, slitA: 316, slitB: 404, slitHalf: 14,
    scrX0: 816, scrX1: 884, scrTop: 130, scrBot: 600,
    histX0: 942, histX1: 1232
  };
  function playScrY(y) { return QM_PLAY.scrTop + (QM_PLAY.scrBot - QM_PLAY.scrTop) * (y + 1) * 0.5; }
  function playSlitY(side) { return side === 'left' ? QM_PLAY.slitA : QM_PLAY.slitB; }

  var slit = {
    observe: false,
    count: 0,
    dots: [],
    last: null,
    flights: [],
    flashAt: -9999,
    flashSide: null
  };
  var lastMode = 'playing';

  function clearSlitAccum() {
    slit.count = 0;
    slit.dots = [];
    slit.last = null;
    slit.flights = [];
    slit.flashAt = -9999;
    slit.flashSide = null;
  }
  function resetSlitAll() {
    clearSlitAccum();
    slit.observe = false;
  }
  function setObserve(v) {
    v = !!v;
    if (slit.observe === v) return;
    slit.observe = v;
    clearSlitAccum();
  }
  function fireElectrons(n) {
    n = Math.floor(Number(n) || 0);
    if (!(n > 0)) return;
    var now = nowMs();
    var added = 0;
    var ys = [];
    for (var k = 0; k < n; k++) {
      if (slit.count >= QM_SLIT_MAX) break;
      var idx = slit.count;
      var y = slit.observe ? QM_PART_Y[idx] : QM_WAVE_Y[idx];
      slit.dots.push({ y: y, j: QM_JIT[idx], obs: slit.observe });
      slit.count++;
      added++;
      ys.push(y);
    }
    if (!added) return;
    if (slit.observe) {
      var yl = ys[ys.length - 1];
      slit.last = (yl < 0) ? '左スリット' : '右スリット';
    }
    var cap = (n === 1) ? 1 : Math.min(6, 3 + Math.floor(added / 40));
    for (var f = 0; f < cap; f++) {
      var yy = ys[Math.min(ys.length - 1, Math.floor(f * ys.length / cap))];
      slit.flights.push({
        t0: now,
        delay: (n === 1) ? 0 : (f * 74),
        dur: 760,
        obs: slit.observe,
        side: (yy < 0) ? 'left' : 'right',
        y: yy
      });
    }
    if (slit.flights.length > 30) slit.flights.splice(0, slit.flights.length - 30);
    slit.flashAt = now;
    slit.flashSide = slit.last;
  }
  function slitReadout() {
    var mode = slit.observe ? 'ON：経路観測モード' : 'OFF：干渉モード';
    var s = '観測器 ' + mode + '　｜　' + slit.count + ' 粒';
    if (slit.observe && slit.last) s += '　｜　直前：' + slit.last;
    return s;
  }

  /* ================================================================== */
  /* Scene 1：常識が壊れる実験――粒か、波か                               */
  /* ================================================================== */
  function d_qm1_hook(ctx, p) {
    drawHeader(ctx, 1, '導入　二重スリットの実験へ');
    var rise = eo(p, 0.015, 0.19);
    var wallA = eo(p, 0.05, 0.26);
    /* 電子銃 */
    if (rise > 0.004) {
      rectFill(ctx, 140, 406, 92, 46, 'rgba(20,34,61,0.85)', 0.9 * rise, 10);
      rectStroke(ctx, 140, 406, 92, 46, G, 1.5, 0.85 * rise, 10);
      ctx.save();
      ctx.globalAlpha = clamp(ctx.globalAlpha * rise, 0, 1);
      ctx.fillStyle = G;
      ctx.beginPath();
      ctx.moveTo(224, 418); ctx.lineTo(258, 412); ctx.lineTo(262, 439); ctx.lineTo(226, 440);
      ctx.closePath(); ctx.fill();
      ctx.restore();
      dot(ctx, 172, 429, 4.5, CYAN, 0.85 * rise);
      txt(ctx, '電子銃', 186, 480, fsAxis(), FONT, LIGHT, 0.88 * rise, 'center');
    }
    /* 二重スリットの壁（透視） */
    var slA = 311, slB = 351; /* 上段=左スリット、下段=右スリット */
    if (wallA > 0.004) {
      var segs = [[170, slA], [slA + 18, slB], [slB + 18, 580]];
      for (var i = 0; i < segs.length; i++) {
        rectFill(ctx, 632, segs[i][0], 16, segs[i][1] - segs[i][0], 'rgba(20,34,61,0.9)', 0.9 * wallA, 3);
        rectStroke(ctx, 632, segs[i][0], 16, segs[i][1] - segs[i][0], G, 1.3, 0.75 * wallA, 3);
      }
    }
    /* 奥のスクリーン（まだ何も映さない） */
    rectFill(ctx, 1036, 140, 18, 460, 'rgba(8,14,28,0.8)', 0.85 * rise, 4);
    rectStroke(ctx, 1036, 140, 18, 460, 'rgba(217,180,100,0.5)', 1.2, 0.8 * rise, 4);
    for (var t = 0; t < 5; t++) {
      line(ctx, 1028, 180 + t * 90, 1036, 180 + t * 90, 'rgba(242,239,233,0.25)', 1, 0.7 * rise);
    }
    /* かすかなガイド線 */
    var guide = Cue(p, 0.2451, 0.33) * 0.20;
    line(ctx, 264, 426, 632, 339, CYAN, 1.1, guide, [4, 6]);
    line(ctx, 632, 339, 1036, 372, CYAN, 1.1, guide, [4, 6]);

    /* たった一粒の電子（S1 後半） */
    var eTr = Cue(p, 0.3679, 0.49);
    if (eTr > 0.004) {
      var ex = 262 + (632 - 262) * eo(p, 0.3679, 0.49);
      var ey = 426 + (339 - 426) * eo(p, 0.3679, 0.49);
      glowDot(ctx, ex, ey, 4.4, CYAN, 0.9);
    }
    /* 常識なら「左か右か」――二つの候補を点線で示すだけ（結果は出さない） */
    var cand = Cue(p, 0.5494, 0.63) * 0.42;
    if (cand > 0.004) {
      line(ctx, 640, slA + 9, 1036, 300, G, 1.4, cand, [5, 6]);
      line(ctx, 640, slB + 9, 1036, 440, G, 1.4, cand, [5, 6]);
      ring(ctx, 640, slA + 9, 13, CYAN, 1.2, 0.7 * Cue(p, 0.5494, 0.62));
      ring(ctx, 640, slB + 9, 13, CYAN, 1.2, 0.7 * Cue(p, 0.5494, 0.62));
    }
    /* まだ結果は出さない。ゆらぎと「？」だけ（S3） */
    var qA = eo(p, 0.7469, 0.83);
    var qK = Cue(p, 0.8805, 0.95);
    if (qA > 0.004) {
      var sh = (0.35 + 0.35 * pulse(p, 4) + 0.30 * qK);
      glowDot(ctx, 724, 339, 4.0, CYAN, 0.55 * qA * sh);
      ring(ctx, 724, 339, 16 + 8 * pulse(p, 3), CYAN, 1.2, 0.45 * qA * sh);
      ring(ctx, 724, 339, 30 + 12 * pulse(p, 2), CYAN, 1.0, 0.22 * qA * sh);
      txt(ctx, '？', 830, 372, 96, TITLE_FONT, G, 0.92 * qA, 'center');
    }
  }

  function d_qm1_marble(ctx, p) {
    drawHeader(ctx, 1, 'ビー玉を撃ってみる');
    var base = eo(p, 0.01, 0.08);
    drawRigBase(ctx, base);
    /* ビー玉＝粒 */
    chip(ctx, 'ビー玉（粒）', 150, 112, G, Cue(p, 0.0872, 0.14) * (1 - Cue(p, 0.56, 0.64)), { size: fsNote() });
    /* 二つの経路 */
    var pathL = eo(p, 0.2997, 0.35);
    var pathR = eo(p, 0.4135, 0.46);
    if (pathL > 0.004) {
      line(ctx, 232, 360, QMR.wallX, QMR.slitA, G, 1.6, 0.55 * pathL);
      line(ctx, QMR.wallX, QMR.slitA, QMR.scrX0, scrYp(-QM_Y0), G, 1.6, 0.55 * pathL);
      txt(ctx, '左の穴', QMR.wallX - 24, QMR.slitA - 8, fsAxis(), FONT, G, 0.92 * pathL, 'right');
    }
    if (pathR > 0.004) {
      line(ctx, 232, 360, QMR.wallX, QMR.slitB, G, 1.6, 0.55 * pathR);
      line(ctx, QMR.wallX, QMR.slitB, QMR.scrX0, scrYp(QM_Y0), G, 1.6, 0.55 * pathR);
      txt(ctx, '右の穴', QMR.wallX - 24, QMR.slitB + 20, fsAxis(), FONT, G, 0.92 * pathR, 'right');
    }
    /* ビー玉の飛行（決定的な時系列） */
    for (var i = 0; i < 13; i++) {
      var side = (i % 2 === 0) ? 'left' : 'right';
      var yN = (side === 'left') ? -QM_Y0 : QM_Y0;
      var t0 = 0.105 + i * 0.052;
      var tr = Cue(p, t0, t0 + 0.13);
      if (tr > 0 && tr < 0.999) {
        drawFlight(ctx, tr, side, yN, (i % 3 === 0) ? CYAN : G, 0.95 * base);
      }
    }
    /* スクリーンの跡（二本の帯） */
    var nDots = Math.floor(Cue(p, 0.33, 0.80) * 130);
    drawScreenDots(ctx, QM_PART_Y, nDots, 0.9 * base, G);
    var bandA = eo(p, 0.7039, 0.78);
    if (bandA > 0.004) {
      drawPatternStrip(ctx, 'part', 0.62 * bandA, QMR.scrX0, QMR.scrX1, QMR.scrTop, QMR.scrBot);
      drawProfileCurve(ctx, 'part', bandA, G);
    }
    chip(ctx, '粒 ＝ 2 本の帯', 640, 640, G, Cue(p, 0.8113, 0.86), { size: fsTitle(), font: TITLE_FONT, h: 46 });
  }

  function d_qm1_wave(ctx, p) {
    drawHeader(ctx, 1, '水の波を当ててみる');
    var base = eo(p, 0.01, 0.08);
    drawRigBase(ctx, base);
    chip(ctx, '水の波', 150, 112, CYAN, Cue(p, 0.0701, 0.12) * (1 - Cue(p, 0.38, 0.44)), { size: fsNote() });

    /* スリットへ向かう入射波（S0） */
    var inc = Cue(p, 0.02, 0.08) * (1 - Cue(p, 0.17, 0.24));
    if (inc > 0.004) {
      for (var w = 0; w < 4; w++) {
        var xw = 240 + w * 46 + ((REDUCED ? 0 : frac(p * 3) * 22));
        arcStroke(ctx, 110, 360, xw - 110, -0.62, 0.62, CYAN, 1.6, 0.5 * inc * (1 - w * 0.16));
      }
    }
    /* 二つの穴からの同心円波紋（S1） */
    var srcA = eo(p, 0.1621, 0.24) * (0.7 + 0.3 * eo(p, 0.2998, 0.38));
    if (srcA > 0.004) {
      for (var s = 0; s < 2; s++) {
        var sy = (s === 0) ? QMR.slitA : QMR.slitB;
        for (var k = 0; k < 5; k++) {
          var r = 16 + frac(p * 1.7 + k * 0.2) * 198;
          var a = (1 - r / 218) * srcA * 0.78;
          arcStroke(ctx, QMR.wallX, sy, r, -0.85, 0.85, CYAN, 1.6, a);
        }
      }
    }
    /* 山と山＝強め合う / 山と谷＝打ち消し合う */
    var hiC = eo(p, 0.4596, 0.53);
    var hiV = eo(p, 0.5714, 0.64);
    var midY = (QMR.slitA + QMR.slitB) * 0.5;
    if (hiC > 0.004) {
      for (var i = 0; i < QM_MAXIMA.length; i++) {
        var ty = scrYp(QM_MAXIMA[i]);
        line(ctx, QMR.wallX, midY, QMR.scrX0, ty, CYAN, 2.2, 0.62 * hiC * (0.65 + 0.35 * pulse(p, 3)));
      }
      chip(ctx, '山と山：強め合う', 190, 112, CYAN, hiC, { size: fsNote() });
    }
    if (hiV > 0.004) {
      for (var j = 0; j < QM_MINIMA.length; j++) {
        var tyv = scrYp(QM_MINIMA[j]);
        line(ctx, QMR.wallX, midY, QMR.scrX0, tyv, 'rgba(11,19,37,0.9)', 7, 0.85 * hiV);
      }
      chip(ctx, '山と谷：打ち消し合う', 190, 154, AMB, hiV, { size: fsNote() });
    }
    /* 奥の壁の干渉縞（S3） */
    var fr = eo(p, 0.7682, 0.86);
    var frK = Cue(p, 0.8991, 0.94);
    if (fr > 0.004) {
      drawPatternStrip(ctx, 'wave', (0.60 * fr + 0.25 * frK), QMR.scrX0, QMR.scrX1, QMR.scrTop, QMR.scrBot);
      drawProfileCurve(ctx, 'wave', fr, CYAN);
    }
    chip(ctx, '干渉縞', 640, 640, CYAN, frK, { size: fsTitle(), font: TITLE_FONT, h: 46 });
  }

  function d_qm1_shock(ctx, p) {
    drawHeader(ctx, 1, '電子を撃ったら――');
    var base = eo(p, 0.01, 0.07);
    drawRigBase(ctx, base);
    chip(ctx, '極小の「粒」＝電子', 200, 112, G, Cue(p, 0.1693, 0.22) * (1 - Cue(p, 0.42, 0.48)), { size: fsNote() });
    /* 電子ビーム（スクリーンへは届く前＝結果はまだ出さない） */
    var beamA = Cue(p, 0.1351, 0.19);
    if (beamA > 0.004) {
      for (var i = 0; i < 12; i++) {
        var t0 = 0.14 + i * 0.052;
        var tr = Cue(p, t0, t0 + 0.075);
        if (tr > 0.02 && tr < 0.98) {
          var side = (i % 2 === 0) ? 0 : 1;
          var sy = (side === 0) ? QMR.slitA : QMR.slitB;
          var k = eo(p, t0, t0 + 0.075);
          var bx = 232 + (QMR.wallX - 232) * k;
          var by = QMR.gunY + (sy - QMR.gunY) * k;
          line(ctx, bx - 12, by, bx, by, CYAN, 2, 0.5 * beamA);
          glowDot(ctx, bx, by, 3.4, CYAN, 0.9 * beamA);
        }
      }
    }
    /* 前半：2 本の帯？の点線シルエット（S2） */
    var dashA = eo(p, 0.4214, 0.47) * (1 - Cue(p, 0.7456, 0.80));
    if (dashA > 0.004) {
      var yb1 = scrYp(-QM_Y0), yb2 = scrYp(QM_Y0);
      rectStroke(ctx, QMR.scrX0 + 2, yb1 - 42, QMR.scrX1 - QMR.scrX0 - 4, 84, G, 1.6, 0.85 * dashA, 3);
      rectStroke(ctx, QMR.scrX0 + 2, yb2 - 42, QMR.scrX1 - QMR.scrX0 - 4, 84, G, 1.6, 0.85 * dashA, 3);
      /* 破線に見せる内側の刻み */
      for (var d = 0; d < 6; d++) {
        line(ctx, QMR.scrX0 + 6, yb1 - 30 + d * 12, QMR.scrX1 - 6, yb1 - 30 + d * 12, G, 1, 0.35 * dashA, [4, 5]);
        line(ctx, QMR.scrX0 + 6, yb2 - 30 + d * 12, QMR.scrX1 - 6, yb2 - 30 + d * 12, G, 1, 0.35 * dashA, [4, 5]);
      }
      chip(ctx, '2 本の帯？', 1120, 114, G, dashA, { size: fsNote() });
    }
    /* 後半：なんと干渉縞！（0.7456 → 0.8339 で点線が消えシアン干渉縞へ） */
    var fr = eo(p, 0.7456, 0.8339);
    var frK = Cue(p, 0.8339, 0.89);
    if (fr > 0.004) {
      var burst = Cue(p, 0.7456, 0.82);
      ring(ctx, QMR.scrX0 + 22, scrYp(0), 20 + 110 * burst, CYAN, 1.6, (1 - burst) * 0.55 * fr);
      drawPatternStrip(ctx, 'wave', (0.62 * fr + 0.24 * frK), QMR.scrX0, QMR.scrX1, QMR.scrTop, QMR.scrBot);
      drawProfileCurve(ctx, 'wave', fr, CYAN);
    }
    chip(ctx, '干渉縞', 640, 640, CYAN, frK, { size: fsTitle(), font: TITLE_FONT, h: 46 });
  }

  /* ================================================================== */
  /* Scene 2：1 粒ずつ撃ったらどうなる？                                  */
  /* ================================================================== */
  function d_qm2_doubt(ctx, p) {
    drawHeader(ctx, 2, '素朴なツッコミ①');
    /* 左：スリット周辺に群がる電子 */
    var wA = eo(p, 0.01, 0.07);
    var wx = 380, sA = 300, sB = 400;
    var segs = [[160, sA - 14], [sA + 14, sB - 14], [sB + 14, 560]];
    for (var s = 0; s < segs.length; s++) {
      rectFill(ctx, wx - 7, segs[s][0], 14, segs[s][1] - segs[s][0], 'rgba(20,34,61,0.9)', 0.9 * wA, 3);
      rectStroke(ctx, wx - 7, segs[s][0], 14, segs[s][1] - segs[s][0], G, 1.3, 0.78 * wA, 3);
    }
    line(ctx, 180, 360, wx, 360, 'rgba(242,239,233,0.14)', 1, 0.8 * wA, [3, 6]);
    var crowd = eo(p, 0.1757, 0.235);
    if (crowd > 0.004) {
      var hit = eo(p, 0.346, 0.40);
      for (var i = 0; i < 26; i++) {
        var bx = 236 + h01(i * 2.3 + 1) * 224;
        var by = 206 + h01(i * 4.7 + 2) * 292;
        var jx = REDUCED ? 0 : Math.sin(p * 36 + i * 1.7) * 15;
        var jy = REDUCED ? 0 : Math.cos(p * 31 + i * 2.1) * 13;
        var ex = bx + jx, ey = by + jy;
        dot(ctx, ex, ey, 6.5, CYAN, 0.16 * crowd);
        dot(ctx, ex, ey, 3.2, CYAN, 0.82 * crowd);
        if (hit > 0.004 && (i % 3 === 0)) {
          var ang = i * 1.3;
          for (var q = 0; q < 4; q++) {
            var aa = ang + q * PI * 0.25;
            line(ctx, ex + Math.cos(aa) * 7, ey + Math.sin(aa) * 7, ex + Math.cos(aa) * 3, ey + Math.sin(aa) * 3, AMB, 1, 0.75 * hit * pulse(p, 5));
          }
          dot(ctx, ex, ey, 3, AMB, 0.85 * hit * pulse(p, 6));
        }
      }
      /* 波みたいに広がった？イメージ */
      var spread = eo(p, 0.4432, 0.54) * (1 - Cue(p, 0.60, 0.68));
      if (spread > 0.004) {
        for (var k = 0; k < 4; k++) {
          var rr = 40 + k * 44 + (REDUCED ? 0 : frac(p * 2.4) * 18);
          arcStroke(ctx, 300, 360, rr, -0.55, 0.55, CYAN, 1.6, 0.32 * spread * (1 - k * 0.2));
        }
      }
    }
    /* 右：問いカード */
    var c1 = eo(p, 0.346, 0.41);
    if (c1 > 0.004) {
      rectFill(ctx, 690, 160, 530, 236, 'rgba(20,34,61,0.55)', 0.8 * c1, 10);
      rectStroke(ctx, 690, 160, 530, 236, 'rgba(217,180,100,0.5)', 1.2, 0.85 * c1, 10);
      boxText(ctx, '電子どうしがぶつかった？', 710, 182, 490, 74, fsValue(), FONT, INK, c1, { align: 'center' });
      boxText(ctx, 'とてもまっとうな疑問です。', 710, 288, 490, 70, fsNote(), FONT, CYAN, Cue(p, 0.6293, 0.70), { align: 'center' });
    }
    /* 右：物理学者たちも同じことを考えた */
    var c2 = eo(p, 0.7472, 0.81);
    if (c2 > 0.004) {
      rectFill(ctx, 690, 430, 530, 170, 'rgba(20,34,61,0.55)', 0.8 * c2, 10);
      rectStroke(ctx, 690, 430, 530, 170, 'rgba(103,195,224,0.5)', 1.2, 0.85 * c2, 10);
      boxText(ctx, '当時の物理学者たちも、まったく同じことを考えました。', 710, 448, 490, 134, fsNote(), FONT, INK, c2, { align: 'center' });
    }
  }

  function d_qm2_single(ctx, p) {
    drawHeader(ctx, 2, '電子を 1 粒ずつ撃つ');
    var base = eo(p, 0.01, 0.07);
    drawRigBase(ctx, base);
    var launches = [0.2409, 0.3762, 0.50, 0.62];
    var dur = 0.09;
    for (var j = 0; j < launches.length; j++) {
      var t0 = launches[j];
      var yN = QM_WAVE_Y[j];
      var side = (yN < 0) ? 'left' : 'right';
      var tr = Cue(p, t0, t0 + dur);
      if (tr > 0 && tr < 0.999) {
        drawFlight(ctx, tr, side, yN, CYAN, 0.95 * base);
      }
      var tHit = t0 + dur;
      if (p >= tHit) {
        var hx = QMR.scrX0 + 8 + QM_JIT[j] * 28;
        var hy = scrYp(yN);
        var flash = 1 - Cue(p, tHit, tHit + 0.05);
        if (flash > 0.01) glowDot(ctx, hx, hy, 4.5 + 3 * flash, '#FFFFFF', flash * base);
        dot(ctx, hx, hy, 2.8, (j === 0) ? '#FFFFFF' : CYAN, 0.85 * base);
        if (j === 0) {
          var hl = Cue(p, 0.681, 0.73);
          if (hl > 0.004) {
            ring(ctx, hx, hy, 13 + 5 * pulse(p, 4), G, 1.6, 0.85 * hl);
            ring(ctx, hx, hy, 21 + 7 * pulse(p, 3), G, 1.0, 0.4 * hl);
          }
          var white = Cue(p, 0.681, 0.75) * 0.7 + 0.3 * Cue(p, 0.8824, 0.93);
          if (white > 0.004) {
            glowDot(ctx, hx, hy, 5.5 + 1.5 * pulse(p, 5), '#FFFFFF', 0.95 * white);
            var wk = Cue(p, 0.8824, 0.93);
            if (wk > 0.004) ring(ctx, hx, hy, 10 + 14 * (1 - wk), '#FFFFFF', 1.2, 0.55 * wk);
          }
        }
      }
    }
    chip(ctx, '途中で他の電子とぶつからない', 204, 112, EMER, Cue(p, 0.5616, 0.62) * (1 - Cue(p, 0.78, 0.84)), { size: fsNote() });
    chip(ctx, 'ひとつぶめ', 1130, 114, G, Cue(p, 0.681, 0.73), { size: fsNote() });
    chip(ctx, 'スクリーンの小さな「点」', 640, 640, INK, Cue(p, 0.8824, 0.93), { size: fsValue(), h: 44 });
  }

  function d_qm2_accum(ctx, p) {
    drawHeader(ctx, 2, '数千粒を積み上げた結果');
    var base = eo(p, 0.01, 0.07);
    drawRigBase(ctx, base);
    var cN;
    if (p < 0.2) cN = Math.round(20 * Cue(p, 0.02, 0.17));
    else if (p < 0.2257) cN = 100;
    else if (p < 0.2666) cN = 1000;
    else cN = 10000;
    var vis;
    if (cN <= 20) vis = cN;
    else if (cN === 100) vis = 100;
    else if (cN === 1000) vis = 420;
    else vis = 1600;
    drawScreenDots(ctx, QM_WAVE_Y, vis, 0.9 * base, CYAN);
    if (cN > 0) {
      var label = String(cN).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + ' 粒';
      txt(ctx, label, 1238, 116, fsTitle(), TITLE_FONT, G, clamp(0.95 * Cue(p, 0.02, 0.08), 0, 1), 'right');
    }
    /* 濃い列と薄い列（0.658）→ 干渉縞（0.858） */
    var colA = eo(p, 0.658, 0.74);
    var frA = eo(p, 0.858, 0.915);
    if (colA > 0.004) {
      drawPatternStrip(ctx, 'wave', 0.30 * colA + 0.30 * frA, QMR.scrX0, QMR.scrX1, QMR.scrTop, QMR.scrBot);
      drawProfileCurve(ctx, 'wave', 0.55 * colA + 0.45 * frA, CYAN);
    }
    chip(ctx, '干渉縞', 640, 640, CYAN, Cue(p, 0.858, 0.915), { size: fsTitle(), font: TITLE_FONT, h: 46 });
  }

  function d_qm2_paradox(ctx, p) {
    drawHeader(ctx, 2, 'たった 1 粒だけを撃ったのに');
    var base = eo(p, 0.01, 0.07);
    drawRigBase(ctx, base);
    /* たった一粒の電子 */
    var chipA = Cue(p, 0.3721, 0.43) * (1 - Cue(p, 0.45, 0.4775));
    chip(ctx, 'たった一粒の電子', 200, 112, G, chipA, { size: fsNote() });
    var eGo = eo(p, 0.3721, 0.475);
    if (eGo > 0.004 && eGo < 1) {
      var ex = 232 + (446 - 232) * eGo;
      glowDot(ctx, ex, 360, 4.4, CYAN, 0.95);
    }
    /* 両方の穴を同時に通る波 */
    var chipB = Cue(p, 0.4775, 0.54) * (1 - Cue(p, 0.665, 0.6949));
    chip(ctx, '両方の穴を同時に通る波', 200, 112, CYAN, chipB, { size: fsNote() });
    var srcA = eo(p, 0.4775, 0.56);
    if (srcA > 0.004) {
      for (var s = 0; s < 2; s++) {
        var sy = (s === 0) ? QMR.slitA : QMR.slitB;
        for (var k = 0; k < 5; k++) {
          var rr = 14 + frac((p - 0.4775) * 2.4 + k * 0.2) * 214;
          if (rr < 12) continue;
          arcStroke(ctx, QMR.wallX, sy, rr, -0.95, 0.95, CYAN, 1.6, 0.75 * srcA * (1 - rr / 232));
        }
      }
    }
    /* 自分自身と波のように重なり合う */
    chip(ctx, '自分自身と波のように重なる', 200, 112, G, Cue(p, 0.6949, 0.765), { size: fsNote() });
    var ov = eo(p, 0.6949, 0.80);
    if (ov > 0.004) {
      var midY = (QMR.slitA + QMR.slitB) * 0.5;
      for (var i = 0; i < QM_MAXIMA.length; i++) {
        var ty = scrYp(QM_MAXIMA[i]);
        line(ctx, QMR.wallX, midY, QMR.scrX0, ty, CYAN, 2, 0.5 * ov * (0.6 + 0.4 * pulse(p, 3)));
      }
      drawPatternStrip(ctx, 'wave', 0.55 * ov, QMR.scrX0, QMR.scrX1, QMR.scrTop, QMR.scrBot);
    }
    /* 最後はスクリーン上の 1 点へ収束 */
    var focus = Cue(p, 0.88, 0.955);
    if (focus > 0.004) {
      var fy = scrYp(QM_WAVE_Y[0]);
      var fx = QMR.scrX0 + 8 + QM_JIT[0] * 28;
      ring(ctx, fx, fy, 12 + 26 * (1 - focus), CYAN, 1.4, 0.65 * focus);
      glowDot(ctx, fx, fy, 5.2, '#FFFFFF', 0.95 * focus);
    }
  }

  /* ================================================================== */
  /* Scene 3：穴を見張れば正体がわかるはず                                 */
  /* ================================================================== */
  var QM_LEFT_Y = [];
  var QM_RIGHT_Y = [];
  (function () {
    for (var i = 0; i < QM_PART_Y.length; i++) {
      if (QM_PART_Y[i] < 0 && QM_LEFT_Y.length < 900) QM_LEFT_Y.push(QM_PART_Y[i]);
      else if (QM_PART_Y[i] > 0 && QM_RIGHT_Y.length < 900) QM_RIGHT_Y.push(QM_PART_Y[i]);
    }
  })();

  function drawSensorLens(ctx, sx, sy, active, a) {
    if (a <= 0.004) return;
    if (active) {
      dot(ctx, sx, sy, 20, AMB, 0.14 * a * (0.6 + 0.4 * pulse(0, 2)));
      ring(ctx, sx, sy, 12, G, 2, 0.95 * a);
      dot(ctx, sx, sy, 5, AMB, 0.95 * a);
    } else {
      ring(ctx, sx, sy, 12, LIGHT, 1.2, 0.45 * a);
      dot(ctx, sx, sy, 3.5, LIGHT, 0.45 * a);
    }
  }

  function d_qm3_watch(ctx, p) {
    drawHeader(ctx, 3, '観測器を置く');
    var base = eo(p, 0.01, 0.07);
    drawRigBase(ctx, base);
    /* 既に分かっている干渉縞（前段の結果）をうっすら */
    var preFr = eo(p, 0.02, 0.08);
    drawPatternStrip(ctx, 'wave', 0.30 * preFr, QMR.scrX0, QMR.scrX1, QMR.scrTop, QMR.scrBot);

    /* センサーがせり出す（0.312） */
    var sIn = eo(p, 0.312, 0.39);
    var sx = 336 + (428 - 336) * sIn;
    var sy = 254 + (QMR.slitA - 254) * sIn;
    if (sIn > 0.004) {
      drawSensorLens(ctx, sx, sy, sIn > 0.9, sIn);
      line(ctx, sx, sy, QMR.wallX - 8, sy, 'rgba(217,180,100,0.5)', 1.2, 0.6 * sIn);
    }
    /* 探査光（0.4481） */
    var pr = eo(p, 0.4481, 0.54);
    if (pr > 0.004) {
      var pp = 0.55 + 0.45 * pulse(p, 3);
      line(ctx, 440, QMR.slitA - 6, QMR.wallX - 8, QMR.slitA, G, 1.4, 0.65 * pr * pp);
      line(ctx, 440, QMR.slitA - 6, QMR.wallX - 8, QMR.slitB, G, 1.4, 0.65 * pr * pp);
    }
    /* 観測器を取り付けた（0.7379） */
    var lockA = Cue(p, 0.7379, 0.79);
    if (lockA > 0.004) {
      ring(ctx, sx, sy, 13 + 10 * pulse(p, 4), G, 1.4, 0.7 * lockA);
      txt(ctx, '観測器', sx - 24, sy - 4, fsAxis(), FONT, G, 0.95 * lockA, 'right');
    }
    chip(ctx, 'これで決着がつくはず', 640, 640, G, Cue(p, 0.8772, 0.93), { size: fsNote() });
  }

  function d_qm3_collapse(ctx, p) {
    drawHeader(ctx, 3, '観測器を入れて撃ってみる');
    var base = eo(p, 0.01, 0.07);
    drawRigBase(ctx, base);
    /* センサーは観測 ON で点灯 */
    var sx = 428, sy = QMR.slitA;
    ring(ctx, sx, sy, 12, G, 2, 0.95 * base);
    dot(ctx, sx, sy, 5, AMB, 0.9 * base);
    line(ctx, sx + 12, sy, QMR.wallX - 8, QMR.slitA, G, 1.2, 0.5 * base);
    line(ctx, sx + 12, sy, QMR.wallX - 8, QMR.slitB, G, 1.2, 0.5 * base);

    /* スクリーン：干渉縞 → 二本の帯 */
    var fr = 1 - Cue(p, 0.7266, 0.80);
    var band = Cue(p, 0.78, 0.8787);
    if (fr > 0.004) {
      drawPatternStrip(ctx, 'wave', 0.62 * fr, QMR.scrX0, QMR.scrX1, QMR.scrTop, QMR.scrBot);
      drawProfileCurve(ctx, 'wave', 0.8 * fr, CYAN);
    }
    if (band > 0.004) {
      drawPatternStrip(ctx, 'part', 0.68 * band, QMR.scrX0, QMR.scrX1, QMR.scrTop, QMR.scrBot);
      drawProfileCurve(ctx, 'part', band, G);
    }
    /* 観測された電子のドット（左/右の二本帯へ） */
    var nObs = Math.floor(Cue(p, 0.06, 0.90) * 150);
    drawScreenDots(ctx, QM_PART_Y, nObs, 0.85 * base, G);

    /* 1 粒目：左を通った（0.209） */
    var pathL = Cue(p, 0.10, 0.16) * (1 - Cue(p, 0.56, 0.66));
    if (pathL > 0.004) {
      line(ctx, 232, 360, QMR.wallX, QMR.slitA, G, 1.4, 0.55 * pathL);
    }
    var tr1 = Cue(p, 0.10, 0.215);
    if (tr1 > 0 && tr1 < 0.999) drawFlight(ctx, tr1, 'left', QM_LEFT_Y[0], G, 0.95);
    var hit1 = Cue(p, 0.215, 0.26);
    if (hit1 > 0.004) {
      var x1 = QMR.scrX0 + 8 + QM_JIT[0] * 28;
      var y1 = scrYp(QM_LEFT_Y[0]);
      dot(ctx, x1, y1, 2.6, G, 0.9);
      if (p < 0.30) glowDot(ctx, x1, y1, 4.6, AMB, (1 - Cue(p, 0.22, 0.30)) * base);
    }
    /* センサー閃光＋「左！」（0.209） */
    var leftTxt = Cue(p, 0.209, 0.225) * (1 - Cue(p, 0.30, 0.36));
    if (leftTxt > 0.004) {
      dot(ctx, sx, sy, 15, AMB, 0.35 * leftTxt);
      txt(ctx, '左！', QMR.wallX + 26, QMR.slitA - 4, fsValue(), TITLE_FONT, G, 0.96 * leftTxt, 'left');
    }
    /* 2 粒目：次は右（0.2447） */
    var pathR = Cue(p, 0.15, 0.21) * (1 - Cue(p, 0.58, 0.68));
    if (pathR > 0.004) {
      line(ctx, 232, 360, QMR.wallX, QMR.slitB, G, 1.4, 0.55 * pathR);
    }
    var tr2 = Cue(p, 0.155, 0.25);
    if (tr2 > 0 && tr2 < 0.999) drawFlight(ctx, tr2, 'right', QM_RIGHT_Y[0], G, 0.95);
    var hit2 = Cue(p, 0.25, 0.29);
    if (hit2 > 0.004) {
      var x2 = QMR.scrX0 + 8 + QM_JIT[1] * 28;
      var y2 = scrYp(QM_RIGHT_Y[0]);
      dot(ctx, x2, y2, 2.6, G, 0.9);
      if (p < 0.34) glowDot(ctx, x2, y2, 4.6, AMB, (1 - Cue(p, 0.26, 0.34)) * base);
    }
    var rightTxt = Cue(p, 0.2447, 0.26) * (1 - Cue(p, 0.33, 0.40));
    if (rightTxt > 0.004) {
      dot(ctx, sx, sy, 15, AMB, 0.35 * rightTxt);
      txt(ctx, '右！', QMR.wallX + 26, QMR.slitB + 20, fsValue(), TITLE_FONT, G, 0.96 * rightTxt, 'left');
    }
    /* 半分に割れたりしていない（0.447） */
    var notSplit = Cue(p, 0.447, 0.50) * (1 - Cue(p, 0.64, 0.71));
    if (notSplit > 0.004) {
      ring(ctx, QMR.wallX, QMR.slitB, 20 + 8 * pulse(p, 4), G, 1.4, 0.75 * notSplit);
      glowDot(ctx, QMR.wallX, QMR.slitB, 4.4, AMB, 0.9 * notSplit);
      chip(ctx, '半分に割れたりしていない', 360, 640, G, notSplit, { size: fsNote() });
    }
    /* 最後に OFF / ON の対比 */
    var comp = Cue(p, 0.915, 0.955);
    if (comp > 0.004) {
      chip(ctx, '観測 OFF：干渉縞', 220, 640, CYAN, comp, { size: fsNote() });
      chip(ctx, '観測 ON：2 本の帯', 1060, 640, G, comp, { size: fsNote() });
    }
  }

  /* ---- 体験ステップ qm3-play ---- */
  function playRig(ctx, a, observe) {
    if (a <= 0.004) return;
    rectFill(ctx, 86, 338, 96, 44, 'rgba(20,34,61,0.85)', 0.9 * a, 10);
    rectStroke(ctx, 86, 338, 96, 44, G, 1.5, 0.85 * a, 10);
    ctx.save();
    ctx.globalAlpha = clamp(ctx.globalAlpha * a, 0, 1);
    ctx.fillStyle = G;
    ctx.beginPath();
    ctx.moveTo(182, 350); ctx.lineTo(208, 344); ctx.lineTo(208, 376); ctx.lineTo(182, 370);
    ctx.closePath(); ctx.fill();
    ctx.restore();
    txt(ctx, '電子銃', 134, 406, fsAxis(), FONT, LIGHT, 0.86 * a, 'center');
    var segs = [[160, 302], [330, 390], [418, 580]];
    for (var s = 0; s < segs.length; s++) {
      rectFill(ctx, 463, segs[s][0], 14, segs[s][1] - segs[s][0], 'rgba(20,34,61,0.9)', 0.92 * a, 3);
      rectStroke(ctx, 463, segs[s][0], 14, segs[s][1] - segs[s][0], G, 1.3, 0.8 * a, 3);
    }
    var sx = 438, sy = 292;
    if (observe) {
      dot(ctx, sx, sy, 20, AMB, 0.14 * a);
      ring(ctx, sx, sy, 12, G, 2, 0.95 * a);
      dot(ctx, sx, sy, 5, AMB, 0.95 * a);
      line(ctx, sx + 12, sy, 463, 316, G, 1.2, 0.55 * a);
      line(ctx, sx + 12, sy, 463, 404, G, 1.2, 0.55 * a);
    } else {
      ring(ctx, sx, sy, 12, LIGHT, 1.2, 0.38 * a);
      dot(ctx, sx, sy, 3.5, LIGHT, 0.38 * a);
    }
    rectFill(ctx, 806, 118, 88, 494, 'rgba(14,25,48,0.72)', 0.9 * a, 8);
    rectStroke(ctx, 806, 118, 88, 494, 'rgba(217,180,100,0.5)', 1.2, 0.85 * a, 8);
    rectFill(ctx, 816, 130, 68, 470, 'rgba(8,14,28,0.85)', 0.9 * a, 2);
    rectFill(ctx, 930, 118, 306, 494, 'rgba(14,25,48,0.72)', 0.9 * a, 8);
    rectStroke(ctx, 930, 118, 306, 494, 'rgba(217,180,100,0.5)', 1.2, 0.85 * a, 8);
    line(ctx, 942, 132, 942, 598, 'rgba(242,239,233,0.22)', 1, 0.8 * a);
  }

  function playSampleDots(ctx, arr, n, alpha, color) {
    if (alpha <= 0.004 || n <= 0) return;
    ctx.save();
    ctx.globalAlpha = clamp(ctx.globalAlpha * alpha, 0, 1);
    ctx.fillStyle = color;
    var cnt = Math.min(n, arr.length);
    for (var i = 0; i < cnt; i++) {
      var y = playScrY(arr[i]);
      if (y < QM_PLAY.scrTop + 2 || y > QM_PLAY.scrBot - 2) continue;
      var x = 820 + QM_JIT[i] * 60;
      ctx.fillRect(x, y - 1.2, 2.6, 2.6);
    }
    ctx.restore();
  }

  function playHist(ctx, dots, color, alpha) {
    if (alpha <= 0.004) return;
    var bins = 30;
    var counts = new Array(bins);
    var i;
    for (i = 0; i < bins; i++) counts[i] = 0;
    var n = dots.length;
    for (i = 0; i < n; i++) {
      var b = Math.floor((dots[i].y + 1) * 0.5 * bins);
      if (b < 0) b = 0; if (b >= bins) b = bins - 1;
      counts[b]++;
    }
    var maxC = 0;
    for (i = 0; i < bins; i++) if (counts[i] > maxC) maxC = counts[i];
    if (maxC <= 0) return;
    var top = QM_PLAY.scrTop, bot = QM_PLAY.scrBot;
    var cellH = (bot - top) / bins;
    var maxLen = QM_PLAY.histX1 - QM_PLAY.histX0 - 12;
    ctx.save();
    ctx.globalAlpha = clamp(ctx.globalAlpha * alpha, 0, 1);
    ctx.fillStyle = color;
    for (i = 0; i < bins; i++) {
      if (!counts[i]) continue;
      var len = Math.max(2, (counts[i] / maxC) * maxLen);
      var y = top + i * cellH + 2;
      ctx.fillRect(QM_PLAY.histX0 + 2, y, len, Math.max(2, cellH - 4));
    }
    ctx.restore();
  }

  function playFlights(ctx, now, a) {
    if (!slit.flights.length) return;
    for (var i = 0; i < slit.flights.length; i++) {
      var f = slit.flights[i];
      var tf = now - (f.t0 + f.delay);
      if (tf < 0) continue;
      var q = tf / f.dur;
      if (q > 1) continue;
      var sy = playSlitY(f.side);
      if (!f.obs) {
        if (q < 0.5) {
          var k = q / 0.5;
          var x = 208 + (470 - 208) * k;
          glowDot(ctx, x, 360, 4.0, CYAN, 0.95 * a);
        } else {
          var kk = (q - 0.5) / 0.5;
          for (var s = 0; s < 2; s++) {
            var syy = (s === 0) ? QM_PLAY.slitA : QM_PLAY.slitB;
            var rr = 8 + kk * 44;
            arcStroke(ctx, 470, syy, rr, -0.8, 0.8, CYAN, 1.5, 0.75 * a * (1 - kk * 0.7));
            arcStroke(ctx, 470, syy, rr + 9, -0.8, 0.8, CYAN, 1.2, 0.45 * a * (1 - kk));
          }
        }
      } else {
        line(ctx, 208, 360, 470, sy, 'rgba(217,180,100,0.35)', 1.2, 0.5 * a);
        if (q < 0.45) {
          var k1 = q / 0.45;
          glowDot(ctx, 208 + (470 - 208) * k1, 360 + (sy - 360) * k1, 4.2, AMB, 0.95 * a);
        } else {
          var k2 = (q - 0.45) / 0.55;
          var ex = 470 + (850 - 470) * k2;
          var ey = sy + (playScrY(f.y) - sy) * k2;
          line(ctx, 470, sy, ex, ey, AMB, 2.2, 0.75 * a);
          glowDot(ctx, ex, ey, 4.4, '#FFE9B0', 0.95 * a);
          var fa = clamp(1 - Math.abs(q - 0.62) / 0.36, 0, 1);
          if (fa > 0.01) {
            txt(ctx, (f.side === 'left') ? '左！' : '右！', 494, sy - 6, fsValue(), TITLE_FONT, G, 0.95 * fa * a, 'left');
          }
          if (q > 0.94) {
            var fl = (q - 0.94) / 0.06;
            ring(ctx, 850, playScrY(f.y), 4 + 18 * fl, AMB, 1.4, (1 - fl) * 0.8 * a);
          }
        }
      }
    }
  }

  function drawSlitInteractive(ctx) {
    drawHeader(ctx, 3, '体験　二重スリット観測装置');
    var now = nowMs();
    playRig(ctx, 1, slit.observe);
    txt(ctx, 'スクリーン', 850, 106, fsAxis(), FONT, LIGHT, 0.9, 'center');
    txt(ctx, '分布', 1086, 106, fsAxis(), FONT, LIGHT, 0.9, 'center');
    var col = slit.observe ? G : CYAN;
    var modeTxt = slit.observe ? '観測器：ON（経路観測モード）' : '観測器：OFF（干渉モード）';
    chip(ctx, modeTxt, 196, 106, col, 1, { size: fsNote(), font: FONT });
    /* 蓄積ドット */
    if (slit.dots.length) {
      ctx.save();
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = col;
      for (var i = 0; i < slit.dots.length; i++) {
        var d = slit.dots[i];
        var y = playScrY(d.y);
        if (y < QM_PLAY.scrTop + 2 || y > QM_PLAY.scrBot - 2) continue;
        var x = 820 + d.j * 60;
        ctx.fillRect(x, y - 1.3, 2.6, 2.6);
      }
      ctx.restore();
    }
    /* ヒストグラム */
    playHist(ctx, slit.dots, col, 0.85);
    /* 飛翔エフェクト */
    playFlights(ctx, now, 1);
    if (!slit.observe && !slit.flights.length) {
      var since = now - slit.flashAt;
      if (since >= 0 && since < 380) {
        var k = since / 380;
        for (var s = 0; s < 2; s++) {
          var syy = (s === 0) ? QM_PLAY.slitA : QM_PLAY.slitB;
          arcStroke(ctx, 470, syy, 14 + k * 40, -0.8, 0.8, CYAN, 1.4, (1 - k) * 0.5);
        }
      }
    }
  }

  function drawSlitPreview(ctx, p) {
    drawHeader(ctx, 3, '体験　二重スリット観測装置');
    var base = eo(p, 0.01, 0.10);
    var prevObs = (p >= 0.6878 && p < 0.78);
    playRig(ctx, base, prevObs);
    txt(ctx, 'スクリーン', 850, 106, fsAxis(), FONT, LIGHT, 0.9 * base, 'center');
    txt(ctx, '分布', 1086, 106, fsAxis(), FONT, LIGHT, 0.9 * base, 'center');
    /* 操作ボタンの予告チップ（語り順） */
    chip(ctx, '観測器', 105, 106, G, Cue(p, 0.2375, 0.265), { size: fsNote() });
    chip(ctx, 'オンとオフ', 230, 106, G, Cue(p, 0.3029, 0.33), { size: fsNote() });
    chip(ctx, '一粒ずつ', 360, 106, G, Cue(p, 0.4283, 0.455), { size: fsNote() });
    chip(ctx, '連続で', 470, 106, G, Cue(p, 0.5119, 0.54), { size: fsNote() });

    if (p < 0.3029) return;

    /* 0.3029〜: 観測 OFF の干渉プレビュー */
    var offPrev = Cue(p, 0.3029, 0.36) * (1 - Cue(p, 0.6878, 0.75));
    if (p < 0.6878 && offPrev > 0.004) {
      drawPatternStrip(ctx, 'wave', 0.45 * offPrev, 816, 884, QM_PLAY.scrTop, QM_PLAY.scrBot);
      var nW = Math.floor(Cue(p, 0.5119, 0.675) * 620);
      playSampleDots(ctx, QM_WAVE_Y, nW, 0.9 * offPrev, CYAN);
      if (p >= 0.5801) drawPatternStrip(ctx, 'wave', 0.35 * Cue(p, 0.58, 0.675), 816, 884, QM_PLAY.scrTop, QM_PLAY.scrBot);
    }
    /* 1 粒撃つプレビュー（0.4283） */
    if (p >= 0.4283 && p < 0.5119) {
      var tr = Cue(p, 0.4283, 0.4283 + 0.08);
      var ty = playScrY(QM_WAVE_Y[0]);
      if (tr > 0 && tr < 0.999) {
        var ex = 208 + (850 - 208) * eo(p, 0.4283, 0.4283 + 0.08);
        var ey = 360 + (ty - 360) * eo(p, 0.4283, 0.4283 + 0.08);
        glowDot(ctx, ex, ey, 4.4, CYAN, 0.95);
      } else if (p >= 0.4283 + 0.08) {
        var fl = 1 - Cue(p, 0.5083, 0.5119);
        glowDot(ctx, 850, ty, 4.6 + 2 * fl, '#FFFFFF', 0.95 * fl);
      }
    }
    /* 連射プレビュー：飛翔ドット */
    if (p >= 0.5119 && p < 0.6878) {
      for (var i = 0; i < 6; i++) {
        var t0 = 0.5119 + i * 0.026;
        var tr2 = Cue(p, t0, t0 + 0.07);
        if (tr2 > 0.02 && tr2 < 0.98) {
          var yy = QM_WAVE_Y[i];
          var x2 = 208 + (470 - 208) * tr2;
          glowDot(ctx, x2, 360 + ((yy < 0 ? 316 : 404) - 360) * tr2, 2.8, CYAN, 0.8);
        }
      }
    }
    /* 0.6878〜: 観測 ON → OFF の対比プレビュー */
    if (p >= 0.6878) {
      if (prevObs) {
        var onA = Cue(p, 0.6878, 0.72);
        drawPatternStrip(ctx, 'part', 0.65 * onA, 816, 884, QM_PLAY.scrTop, QM_PLAY.scrBot);
        var nP = Math.floor(Cue(p, 0.6878, 0.76) * 260);
        playSampleDots(ctx, QM_PART_Y, nP, 0.85 * onA, G);
        chip(ctx, '見た瞬間：ON → 2 本の帯', 640, 640, G, Cue(p, 0.6878, 0.72), { size: fsNote() });
      } else {
        var offA = Cue(p, 0.78, 0.815);
        drawPatternStrip(ctx, 'wave', 0.55 * offA, 816, 884, QM_PLAY.scrTop, QM_PLAY.scrBot);
        var nW2 = Math.floor(Cue(p, 0.78, 0.86) * 520);
        playSampleDots(ctx, QM_WAVE_Y, nW2, 0.85 * offA, CYAN);
        chip(ctx, '見ていない瞬間：OFF → 干渉縞', 640, 640, CYAN, offA, { size: fsNote() });
        chip(ctx, 'スクリーンの模様', 640, 116, INK, Cue(p, 0.8364, 0.87), { size: fsNote() });
      }
    }
  }

  function d_qm3_play(ctx, p) {
    if (lastMode === 'waiting') { drawSlitInteractive(ctx); return; }
    drawSlitPreview(ctx, Cue(p, 0, 1));
  }

  function d_qm3_meaning(ctx, p) {
    drawHeader(ctx, 3, '自然は「見られているか」で変わるのか');
    /* 左パネル：観測 OFF（波の縞模様） */
    var lf = eo(p, 0.01, 0.06);
    if (lf > 0.004) {
      rectFill(ctx, 60, 120, 460, 380, 'rgba(20,34,61,0.5)', 0.8 * lf, 10);
      rectStroke(ctx, 60, 120, 460, 380, 'rgba(103,195,224,0.45)', 1.2, 0.85 * lf, 10);
      var lw = Cue(p, 0.0742, 0.145);
      drawPatternStrip(ctx, 'wave', 0.7 * lw, 230, 350, 160, 396);
      rectStroke(ctx, 224, 154, 132, 248, 'rgba(217,180,100,0.35)', 1, 0.8 * lf, 6);
      boxText(ctx, 'センサー OFF：波の縞模様', 80, 408, 420, 76, fsValue(), FONT, CYAN, Cue(p, 0.0742, 0.14), { align: 'center' });
    }
    /* 右パネル：観測 ON（粒の二本線） */
    var rf = eo(p, 0.10, 0.15);
    if (rf > 0.004) {
      rectFill(ctx, 760, 120, 460, 380, 'rgba(20,34,61,0.5)', 0.8 * rf, 10);
      rectStroke(ctx, 760, 120, 460, 380, 'rgba(217,180,100,0.45)', 1.2, 0.85 * rf, 10);
      var rw = Cue(p, 0.2617, 0.33);
      drawPatternStrip(ctx, 'part', 0.75 * rw, 930, 1050, 160, 396);
      rectStroke(ctx, 924, 154, 132, 248, 'rgba(217,180,100,0.35)', 1, 0.8 * rf, 6);
      /* 小さな観測センサー */
      ring(ctx, 906, 250, 9, G, 1.6, 0.85 * rw);
      dot(ctx, 906, 250, 3.5, AMB, 0.9 * rw);
      boxText(ctx, 'センサー ON：粒の二本線', 780, 408, 420, 76, fsValue(), FONT, G, Cue(p, 0.2617, 0.33), { align: 'center' });
    }
    /* 中央：問い 1 */
    var q1 = Cue(p, 0.4586, 0.54);
    if (q1 > 0.004) {
      rectFill(ctx, 540, 160, 200, 190, 'rgba(11,19,37,0.7)', 0.8 * q1, 10);
      rectStroke(ctx, 540, 160, 200, 190, 'rgba(217,180,100,0.4)', 1.1, 0.8 * q1, 10);
      boxText(ctx, '見られているかどうかで、振る舞いが変わる？', 544, 168, 192, 174, fsNote(), FONT, INK, q1, { align: 'center' });
    }
    /* 中央下：問い 2 */
    chip(ctx, '電子の正体は何なのか？', 640, 590, G, Cue(p, 0.7604, 0.83), { size: fsTitle(), font: TITLE_FONT, h: 46 });
  }

  /* ================================================================== */
  /* Scene 4：見ていないあいだ、電子は何なのか                             */
  /* ================================================================== */
  function d_qm4_prob(ctx, p) {
    drawHeader(ctx, 4, '見ていないあいだの電子は？');
    /* 小さな硬い玉（最初の姿） */
    var ballA = eo(p, 0.01, 0.07) * (1 - Cue(p, 0.50, 0.58));
    if (ballA > 0.004) {
      dot(ctx, 640, 340, 38 + 3 * pulse(p, 3), CYAN, 0.14 * ballA);
      dot(ctx, 640, 340, 27, '#1B3157', 0.95 * ballA);
      ring(ctx, 640, 340, 27, G, 1.8, 0.9 * ballA);
      dot(ctx, 630, 330, 7, '#DCE6F5', 0.55 * ballA);
    }
    var ballLbl = Cue(p, 0.3834, 0.45) * (1 - Cue(p, 0.49, 0.53));
    chip(ctx, '小さな玉（一点）', 640, 262, G, ballLbl, { size: fsNote() });

    /* 確率の波として広がる */
    var melt = eo(p, 0.50, 0.66);
    var grow = eo(p, 0.87, 0.955);
    if (melt > 0.004) {
      var halfW = 60 + 360 * melt + 80 * grow;
      /* 波動関数 ψ のカーブ */
      ctx.save();
      ctx.globalAlpha = clamp(0.8 * melt, 0, 1);
      ctx.strokeStyle = CYAN; ctx.lineWidth = 2.2; ctx.lineJoin = 'round';
      ctx.beginPath();
      var i;
      for (i = 0; i <= 160; i++) {
        var u = -1 + (i / 160) * 2;
        var px = 640 + u * halfW;
        var py = 330 - qmWavePsi(u) * 85;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();
      /* 確率密度 |ψ|^2 の帯 */
      var cols = 120;
      ctx.save();
      var baseA = ctx.globalAlpha;
      for (i = 0; i < cols; i++) {
        var u2 = -1 + ((i + 0.5) / cols) * 2;
        var val = qmWaveN(u2);
        if (val < 0.02) continue;
        var cx = 640 + u2 * halfW;
        var bw = (2 * halfW) / cols - 1.2;
        var bh = 12 + val * 90;
        ctx.globalAlpha = clamp(baseA * (0.15 + 0.8 * val) * melt, 0, 1);
        ctx.fillStyle = CYAN;
        ctx.fillRect(cx - bw * 0.5, 480 - bh * 0.5, bw, bh);
      }
      ctx.restore();
      /* 空間へ広がっている（両端の矢印） */
      var spanA = Cue(p, 0.8796, 0.94);
      if (spanA > 0.004) {
        var yS = 570;
        line(ctx, 640 - halfW + 16, yS, 640 - 60, yS, CYAN, 1.4, 0.55 * spanA);
        line(ctx, 640 + 60, yS, 640 + halfW - 16, yS, CYAN, 1.4, 0.55 * spanA);
        arrowHead(ctx, 640 - halfW + 16, yS, PI, 8, CYAN, 0.7 * spanA);
        arrowHead(ctx, 640 + halfW - 16, yS, 0, 8, CYAN, 0.7 * spanA);
      }
    }
    chip(ctx, '山が高いほど、見つかりやすい', 640, 610, CYAN, Cue(p, 0.6216, 0.69), { size: fsNote() });
    chip(ctx, '確率の波（波動関数）', 640, 112, CYAN, Cue(p, 0.809, 0.86), { size: fsTitle(), font: TITLE_FONT, h: 44 });
  }

  function d_qm4_super(ctx, p) {
    drawHeader(ctx, 4, 'ふたつの波が重なると');
    var base = eo(p, 0.01, 0.07);
    drawRigBase(ctx, base);
    /* 左の穴を通る波（0.1012）と右の穴を通る波（0.1598） */
    var wl = eo(p, 0.1012, 0.18);
    var wr = eo(p, 0.1598, 0.24);
    if (wl > 0.004) {
      for (var k = 0; k < 4; k++) {
        var rl = 16 + frac((p - 0.1012) * 2.1 + k * 0.25) * 206;
        if (rl > 14) arcStroke(ctx, QMR.wallX, QMR.slitA, rl, -0.82, 0.82, CYAN, 1.5, 0.62 * wl * (1 - rl / 230));
      }
      chip(ctx, '左の穴を通る波', 196, 102, CYAN, wl, { size: fsNote() });
    }
    if (wr > 0.004) {
      for (var k2 = 0; k2 < 4; k2++) {
        var rr = 16 + frac((p - 0.1598) * 2.1 + k2 * 0.25) * 206;
        if (rr > 14) arcStroke(ctx, QMR.wallX, QMR.slitB, rr, -0.82, 0.82, G, 1.5, 0.62 * wr * (1 - rr / 230));
      }
      chip(ctx, '右の穴を通る波', 196, 142, G, wr, { size: fsNote() });
    }
    /* 重ね合わせのバッジ（0.3008） */
    chip(ctx, '左の波 ＋ 右の波 ＝ 重ね合わせ', 640, 104, INK, Cue(p, 0.3008, 0.37), { size: fsNote() });

    var midY = (QMR.slitA + QMR.slitB) * 0.5;
    var hiC = eo(p, 0.4946, 0.56);
    var hiV = eo(p, 0.611, 0.67);
    if (hiC > 0.004) {
      for (var i = 0; i < QM_MAXIMA.length; i++) {
        var ty = scrYp(QM_MAXIMA[i]);
        line(ctx, QMR.wallX, midY, QMR.scrX0, ty, CYAN, 2.2, 0.62 * hiC * (0.65 + 0.35 * pulse(p, 3)));
      }
    }
    if (hiV > 0.004) {
      for (var j = 0; j < QM_MINIMA.length; j++) {
        var tyv = scrYp(QM_MINIMA[j]);
        line(ctx, QMR.wallX, midY, QMR.scrX0, tyv, 'rgba(11,19,37,0.92)', 7, 0.88 * hiV);
      }
    }
    /* スクリーンの干渉縞（S2・0.8815） */
    var fr = eo(p, 0.7581, 0.84);
    var frK = Cue(p, 0.8815, 0.93);
    if (fr > 0.004) {
      drawPatternStrip(ctx, 'wave', (0.45 * fr + 0.30 * frK), QMR.scrX0, QMR.scrX1, QMR.scrTop, QMR.scrBot);
      drawProfileCurve(ctx, 'wave', fr, CYAN);
    }
    chip(ctx, '強め合った場所：明るく', 230, 568, CYAN, hiC, { size: fsNote() });
    chip(ctx, '打ち消し合った場所：暗く', 230, 616, AMB, hiV, { size: fsNote() });
    chip(ctx, '見事な縞模様', 1120, 104, CYAN, frK, { size: fsNote() });
  }

  function d_qm4_interact(ctx, p) {
    drawHeader(ctx, 4, '大切な誤解をひとつ解く');
    /* 右：ミニスクリーン（干渉縞 → 二本の帯） */
    var scrA = eo(p, 0.02, 0.08);
    if (scrA > 0.004) {
      rectFill(ctx, 1060, 130, 70, 470, 'rgba(14,25,48,0.72)', 0.9 * scrA, 8);
      rectStroke(ctx, 1060, 130, 70, 470, 'rgba(217,180,100,0.5)', 1.2, 0.85 * scrA, 8);
      rectFill(ctx, 1070, 145, 50, 440, 'rgba(8,14,28,0.85)', 0.9 * scrA, 2);
      txt(ctx, 'スクリーン', 1095, 116, fsAxis(), FONT, LIGHT, 0.9 * scrA, 'center');
      var fr = 1 - Cue(p, 0.885, 0.945);
      var bd = Cue(p, 0.885, 0.945);
      if (fr > 0.004) drawPatternStrip(ctx, 'wave', 0.50 * fr * scrA, 1070, 1120, 145, 585);
      if (bd > 0.004) drawPatternStrip(ctx, 'part', 0.65 * bd * scrA, 1070, 1120, 145, 585);
    }

    /* 誤解：目 → 電子（×）0.1919 */
    var mis = Cue(p, 0.1661, 0.212) * (1 - Cue(p, 0.34, 0.40));
    if (mis > 0.004) {
      ctx.save();
      ctx.globalAlpha = clamp(ctx.globalAlpha * mis, 0, 1);
      ctx.strokeStyle = G; ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(114, 190); ctx.quadraticCurveTo(150, 156, 186, 190);
      ctx.quadraticCurveTo(150, 224, 114, 190);
      ctx.closePath(); ctx.stroke();
      ctx.restore();
      dot(ctx, 150, 190, 9, 'rgba(20,34,61,0.9)', mis);
      ring(ctx, 150, 190, 9, CYAN, 1.4, 0.85 * mis);
      dot(ctx, 150, 190, 3.6, CYAN, 0.95 * mis);
      arrow(ctx, 196, 190, 452, 190, LIGHT, 1.6, 0.65 * mis, 8);
      glowDot(ctx, 474, 190, 7, CYAN, 0.85 * mis);
      /* バツ印 */
      var xs = 330, ys2 = 190;
      var xa = Cue(p, 0.1919, 0.22);
      if (xa > 0.004) {
        line(ctx, xs - 12, ys2 - 12, xs + 12, ys2 + 12, CRIM, 2.6, 0.95 * xa * mis);
        line(ctx, xs + 12, ys2 - 12, xs - 12, ys2 + 12, CRIM, 2.6, 0.95 * xa * mis);
      }
      chip(ctx, '心の中で見ようと思ったから', 720, 190, CRIM, mis, { size: fsNote() });
    }

    /* 電子本体 */
    var elA = Cue(p, 0.03, 0.09);
    glowDot(ctx, 540, 430, 14, CYAN, 0.95 * elA);
    ring(ctx, 540, 430, 24 + 3 * pulse(p, 3), CYAN, 1.2, 0.35 * elA);
    /* 光子飛来（0.5322） */
    var phA = Cue(p, 0.5322, 0.58) * (1 - Cue(p, 0.726, 0.745));
    if (phA > 0.004) {
      for (var i = 0; i < 5; i++) {
        var ph = frac((p - 0.5322) * 5.2 + i * 0.2);
        var px = 950 - (950 - 560) * ph;
        var py = 430 + Math.sin(i * 2.1 + ph * 3.2) * 24;
        line(ctx, px + 24, py, px, py, G, 2, 0.55 * phA);
        glowDot(ctx, px, py, 3.6, AMB, 0.92 * phA);
      }
      txt(ctx, '光の粒', 760, 372, fsNote(), FONT, G, 0.92 * Cue(p, 0.5322, 0.58) * (1 - Cue(p, 0.70, 0.75)), 'center');
    }
    /* ぶつかった瞬間（0.7298）の閃光 */
    var hit = Cue(p, 0.7298, 0.80);
    if (hit > 0.004 && hit < 0.999) {
      ring(ctx, 540, 430, 18 + 70 * hit, '#FFE9B0', 2, (1 - hit) * 0.85);
      for (var q = 0; q < 8; q++) {
        var ang = q * PI * 0.25;
        var r0 = 22 + hit * 20, r1 = r0 + 16;
        line(ctx, 540 + Math.cos(ang) * r0, 430 + Math.sin(ang) * r0, 540 + Math.cos(ang) * r1, 430 + Math.sin(ang) * r1, AMB, 1.8, (1 - hit) * 0.85);
      }
      glowDot(ctx, 540, 430, 8 + 8 * (1 - hit), '#FFFFFF', 0.9 * (1 - hit * 0.7));
    }
    /* 波のそろい具合（乱れ 0.8012） */
    var waveA = Cue(p, 0.42, 0.49);
    if (waveA > 0.004) {
      var jit = Cue(p, 0.8012, 0.87);
      ctx.save();
      ctx.globalAlpha = clamp(0.85 * waveA, 0, 1);
      ctx.lineWidth = 1.9; ctx.lineJoin = 'round';
      var pass, col;
      for (pass = 0; pass < 2; pass++) {
        col = (pass === 0) ? CYAN : G;
        ctx.strokeStyle = col;
        ctx.beginPath();
        for (var k = 0; k <= 72; k++) {
          var x = 140 + k * 10.8;
          var jj = 0;
          if (jit > 0.004) jj = jit * (h01(k * 3.7 + pass * 11.3) - 0.5) * 5.2;
          var yy = 560 + Math.sin(k * 0.42 + pass * (0.55 + jit * 2.2) + jj) * 22;
          if (k === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
        }
        ctx.stroke();
      }
      ctx.restore();
    }
    /* 下キャプション（語り順に差し替え） */
    var cap1 = Cue(p, 0.7298, 0.755) * (1 - Cue(p, 0.795, 0.8012));
    var cap2 = Cue(p, 0.8012, 0.825) * (1 - Cue(p, 0.878, 0.885));
    var cap3 = Cue(p, 0.885, 0.91);
    if (cap1 > 0.004) chip(ctx, 'ぶつかった瞬間', 540, 642, AMB, cap1, { size: fsValue(), h: 44 });
    if (cap2 > 0.004) chip(ctx, '波のそろい具合が乱れ', 540, 642, AMB, cap2, { size: fsValue(), h: 44 });
    if (cap3 > 0.004) chip(ctx, '重ね合わせが壊れて', 540, 642, G, cap3, { size: fsValue(), h: 44 });
  }

  function d_qm4_core(ctx, p) {
    drawHeader(ctx, 4, 'ふたつの姿を並べてみる');
    /* 左：移動中＝広がる確率の波 */
    var lf = eo(p, 0.01, 0.06);
    if (lf > 0.004) {
      rectFill(ctx, 60, 112, 560, 408, 'rgba(20,34,61,0.5)', 0.8 * lf, 10);
      rectStroke(ctx, 60, 112, 560, 408, 'rgba(103,195,224,0.45)', 1.2, 0.85 * lf, 10);
      boxText(ctx, '移動中：広がる確率の波', 76, 122, 528, 56, fsValue(), FONT, CYAN, Cue(p, 0.0692, 0.135), { align: 'center' });
      var wv = Cue(p, 0.0692, 0.15);
      if (wv > 0.004) {
        var halfW = 210;
        ctx.save();
        ctx.globalAlpha = clamp(0.82 * wv, 0, 1);
        ctx.strokeStyle = CYAN; ctx.lineWidth = 2.1; ctx.lineJoin = 'round';
        ctx.beginPath();
        for (var i = 0; i <= 120; i++) {
          var u = -1 + (i / 120) * 2;
          var px = 340 + u * halfW;
          var py = 300 - qmWavePsi(u) * 58;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.restore();
        var cols = 80;
        ctx.save();
        var ba = ctx.globalAlpha;
        for (i = 0; i < cols; i++) {
          var u2 = -1 + ((i + 0.5) / cols) * 2;
          var val = qmWaveN(u2);
          if (val < 0.02) continue;
          var cxx = 340 + u2 * halfW;
          var bw = (2 * halfW) / cols - 1.2;
          var bh = 10 + val * 70;
          ctx.globalAlpha = clamp(ba * (0.15 + 0.8 * val) * wv, 0, 1);
          ctx.fillStyle = CYAN;
          ctx.fillRect(cxx - bw * 0.5, 420 - bh * 0.5, bw, bh);
        }
        ctx.restore();
      }
    }
    /* 右：衝突・測定の瞬間＝1 点へ収束 */
    var rf = eo(p, 0.15, 0.21);
    if (rf > 0.004) {
      rectFill(ctx, 660, 112, 560, 408, 'rgba(20,34,61,0.5)', 0.8 * rf, 10);
      rectStroke(ctx, 660, 112, 560, 408, 'rgba(217,180,100,0.45)', 1.2, 0.85 * rf, 10);
      boxText(ctx, '衝突・測定の瞬間：1 点へ収束', 676, 122, 528, 56, fsValue(), FONT, G, Cue(p, 0.2326, 0.30), { align: 'center' });
      var conv = Cue(p, 0.2326, 0.4582);
      if (conv > 0.004) {
        for (var d = 0; d < 12; d++) {
          var ang = d * (TAU / 12) + 0.26;
          var r1 = 130 - 106 * conv;
          var r0 = r1 + 26;
          line(ctx, 940 + Math.cos(ang) * r0, 350 + Math.sin(ang) * r0,
            940 + Math.cos(ang) * r1, 350 + Math.sin(ang) * r1, 'rgba(217,180,100,0.65)', 1.6, 0.8 * rf);
        }
        ring(ctx, 940, 350, 120 - 96 * conv, 'rgba(103,195,224,0.45)', 1.2, 0.55 * rf);
      }
      var ptA = Cue(p, 0.4582, 0.53);
      if (ptA > 0.004) {
        var bst = Cue(p, 0.4582, 0.56);
        ring(ctx, 940, 350, 14 + 46 * bst, G, 1.6, (1 - bst) * 0.8);
        glowDot(ctx, 940, 350, 7.5, '#FFFFFF', 0.95 * ptA);
      }
    }
    var coreA = Cue(p, 0.6333, 0.70);
    if (coreA > 0.004) {
      chip(ctx, 'これが、電子のほんとうの姿', 640, 594, G, coreA, { size: fsValue(), h: 46 });
      var em = Cue(p, 0.7749, 0.84);
      if (em > 0.004) line(ctx, 470, 628, 810, 628, G, 2, 0.7 * em * (0.6 + 0.4 * pulse(p, 3)));
    }
  }

  /* ================================================================== */
  /* Scene 5：なぜ大きな世界では重ね合わせが起きないのか                   */
  /* ================================================================== */
  function drawAtomIcon(ctx, cx, cy, col, alpha) {
    if (alpha <= 0.004) return;
    ctx.save();
    ctx.globalAlpha = clamp(ctx.globalAlpha * alpha, 0, 1);
    ctx.strokeStyle = col; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(cx, cy, 34, 13, 0.62, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cx, cy, 34, 13, -0.62, 0, TAU); ctx.stroke();
    ctx.restore();
    dot(ctx, cx, cy, 6.5, G, alpha);
    dot(ctx, cx, cy, 3.5, '#FFF3D0', alpha);
    dot(ctx, cx + 22, cy + 14, 2.6, col, alpha);
    dot(ctx, cx - 22, cy - 14, 2.6, col, alpha);
  }

  function drawDetectorIcon(ctx, cx, cy, col, alpha, chaos) {
    if (alpha <= 0.004) return;
    rectFill(ctx, cx - 32, cy - 23, 64, 46, 'rgba(14,25,48,0.85)', 0.9 * alpha, 6);
    rectStroke(ctx, cx - 32, cy - 23, 64, 46, col, 1.6, 0.9 * alpha, 6);
    ring(ctx, cx - 12, cy, 9, col, 1.5, 0.9 * alpha);
    dot(ctx, cx - 12, cy, 3.6, AMB, 0.95 * alpha);
    ctx.save();
    ctx.globalAlpha = clamp(ctx.globalAlpha * alpha, 0, 1);
    ctx.strokeStyle = (chaos > 0.4) ? AMB : CYAN; ctx.lineWidth = 1.8; ctx.lineJoin = 'round';
    ctx.beginPath();
    for (var k = 0; k <= 10; k++) {
      var xx = cx + 4 + k * 2.6;
      var vv = Math.sin(k * 1.05) * (1 - chaos) + (h01(k * 3.1 + 2) - 0.5) * 2.0 * chaos;
      var yy = cy + vv * 8;
      if (k === 0) ctx.moveTo(xx, yy); else ctx.lineTo(xx, yy);
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawGasIcon(ctx, cx, cy, col, alpha, puff) {
    if (alpha <= 0.004) return;
    rectFill(ctx, cx - 20, cy - 22, 36, 44, 'rgba(14,25,48,0.85)', 0.9 * alpha, 6);
    rectStroke(ctx, cx - 20, cy - 22, 36, 44, col, 1.6, 0.9 * alpha, 6);
    rectFill(ctx, cx - 7, cy - 32, 14, 12, 'rgba(14,25,48,0.85)', 0.9 * alpha, 3);
    rectStroke(ctx, cx - 7, cy - 32, 14, 12, col, 1.4, 0.85 * alpha, 3);
    line(ctx, cx + 16, cy + 6, cx + 30, cy + 6, col, 1.6, 0.85 * alpha);
    for (var i = 0; i < 3; i++) {
      var dx = 34 + i * 10 + (REDUCED ? 0 : frac(puff * 1.4 + i * 0.33) * 12);
      dot(ctx, cx + dx, cy + 6 + Math.sin(i * 1.7 + puff * 5) * 5, 3.2, (i % 2 === 0) ? AMB : col, 0.7 * alpha);
    }
  }

  function drawCatShape(ctx, cx, cy, col, alpha, scale) {
    if (alpha <= 0.004) return;
    var s = scale || 1;
    ctx.save();
    ctx.globalAlpha = clamp(ctx.globalAlpha * alpha, 0, 1);
    ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.arc(cx, cy - 14 * s, 17 * s, 0, TAU); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 15 * s, cy - 24 * s); ctx.lineTo(cx - 12 * s, cy - 40 * s); ctx.lineTo(cx - 4 * s, cy - 30 * s);
    ctx.moveTo(cx + 15 * s, cy - 24 * s); ctx.lineTo(cx + 12 * s, cy - 40 * s); ctx.lineTo(cx + 4 * s, cy - 30 * s);
    ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cx, cy + 16 * s, 22 * s, 24 * s, 0, 0, TAU); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + 20 * s, cy + 22 * s);
    ctx.quadraticCurveTo(cx + 40 * s, cy + 26 * s, cx + 34 * s, cy + 4 * s);
    ctx.stroke();
    ctx.restore();
    dot(ctx, cx - 6 * s, cy - 14 * s, 2.4 * s, col, alpha);
    dot(ctx, cx + 6 * s, cy - 14 * s, 2.4 * s, col, alpha);
  }

  function d_qm5_question(ctx, p) {
    drawHeader(ctx, 5, 'ミクロ全般への一般化と素朴な疑問');
    chip(ctx, '電子の「左か右か」だけの話ではない', 640, 118, INK, Cue(p, 0.0762, 0.13), { size: fsNote() });

    var cards = [
      { x: 70, t: 0.2002 },
      { x: 470, t: 0.2969 },
      { x: 870, t: 0.3715 }
    ];
    var cardW = 340, cardY = 150, cardH = 250;
    var labels = ['光の粒：透過＋反射', '電子の向き：上＋下', '放射性原子：崩壊＋非崩壊'];
    for (var ci = 0; ci < 3; ci++) {
      var c = cards[ci];
      var ca = eo(p, c.t, c.t + 0.05);
      if (ca <= 0.004) continue;
      var cx = c.x + cardW * 0.5;
      rectFill(ctx, c.x, cardY, cardW, cardH, 'rgba(20,34,61,0.55)', 0.8 * ca, 10);
      rectStroke(ctx, c.x, cardY, cardW, cardH, (ci === 0) ? CYAN : (ci === 1 ? G : AMB), 1.4, (0.55 + 0.35 * pulse(p, 2)) * ca, 10);
      var iy = cardY + 105;
      if (ci === 0) {
        /* 半透鏡：透過＋反射 */
        var x0 = c.x + 46, xm = cx, x1 = c.x + cardW - 46;
        line(ctx, x0, iy, xm - 14, iy, G, 2, 0.85 * ca);
        arrowHead(ctx, xm - 14, iy, 0, 7, G, 0.85 * ca);
        ctx.save(); ctx.globalAlpha = clamp(ctx.globalAlpha * ca, 0, 1);
        ctx.strokeStyle = G; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(xm - 20, iy + 20); ctx.lineTo(xm + 20, iy - 20); ctx.stroke();
        ctx.restore();
        line(ctx, xm + 4, iy, x1, iy, CYAN, 2.2, 0.9 * ca);
        arrowHead(ctx, x1, iy, 0, 8, CYAN, 0.9 * ca);
        line(ctx, xm, iy - 4, xm, iy - 62, AMB, 2.2, 0.9 * ca);
        arrowHead(ctx, xm, iy - 62, -PI * 0.5, 8, AMB, 0.9 * ca);
      } else if (ci === 1) {
        /* 電子の向き：上＋下 */
        glowDot(ctx, cx, iy, 8, CYAN, 0.9 * ca);
        ring(ctx, cx, iy, 19, CYAN, 1.2, 0.45 * ca);
        line(ctx, cx, iy - 22, cx, iy - 64, CYAN, 2.2, 0.9 * ca);
        arrowHead(ctx, cx, iy - 64, -PI * 0.5, 8, CYAN, 0.9 * ca);
        line(ctx, cx, iy + 22, cx, iy + 64, G, 2.2, 0.9 * ca);
        arrowHead(ctx, cx, iy + 64, PI * 0.5, 8, G, 0.9 * ca);
      } else {
        /* 放射性原子：崩壊＋非崩壊 */
        drawAtomIcon(ctx, cx - 46, iy, CYAN, 0.9 * ca);
        /* 崩壊の破線ビーム */
        line(ctx, cx - 8, iy, cx + 34, iy, AMB, 1.6, 0.7 * ca, [4, 4]);
        /* 崩壊バースト */
        for (var q = 0; q < 8; q++) {
          var ang = q * PI * 0.25;
          line(ctx, cx + 62 + Math.cos(ang) * 12, iy + Math.sin(ang) * 12,
            cx + 62 + Math.cos(ang) * 26, iy + Math.sin(ang) * 26, AMB, 1.8, 0.85 * ca);
        }
        glowDot(ctx, cx + 62, iy, 5, AMB, 0.85 * ca);
      }
      boxText(ctx, labels[ci], c.x + 10, cardY + 170, cardW - 20, 64, fsNote(), FONT, INK, ca, { align: 'center' });
    }

    /* 下段：原子の集まり（0.7373）→ 大きな世界の問い（0.8412） */
    var clA = Cue(p, 0.6585, 0.73);
    if (clA > 0.004) {
      var grow = Cue(p, 0.7373, 0.79);
      var sc = 0.86 + 0.14 * grow;
      for (var i = 0; i < 36; i++) {
        var col = i % 6, row = Math.floor(i / 6);
        var bx = 330 + (col - 2.5) * 44 * sc + (h01(i * 1.7 + 3) - 0.5) * 14;
        var by = 520 + (row - 2.5) * 30 * sc + (h01(i * 2.9 + 5) - 0.5) * 10;
        dot(ctx, bx, by, 12, CYAN, 0.12 * clA);
        dot(ctx, bx, by, 6, CYAN, 0.55 * clA);
        dot(ctx, bx + 4, by - 3, 2.2, G, 0.8 * clA);
      }
      chip(ctx, '原子の集まり', 330, 626, CYAN, Cue(p, 0.7373, 0.79), { size: fsNote() });
    }
    var qA = Cue(p, 0.7831, 0.845);
    if (qA > 0.004) {
      rectFill(ctx, 640, 430, 560, 210, 'rgba(20,34,61,0.55)', 0.8 * qA, 10);
      rectStroke(ctx, 640, 430, 560, 210, G, 1.4, (0.55 + 0.35 * Cue(p, 0.8412, 0.90)) * qA, 10);
      boxText(ctx, 'なぜ大きな世界では、\n重ね合わせが保てないのか？', 660, 448, 520, 174, fsValue(), FONT, INK, qA, { align: 'center' });
    }
  }

  function d_qm5_cat(ctx, p) {
    drawHeader(ctx, 5, '箱の中の思考実験');
    var boxA = eo(p, 0.02, 0.12);
    if (boxA > 0.004) {
      rectFill(ctx, 80, 140, 1120, 460, 'rgba(14,25,48,0.5)', 0.8 * boxA, 14);
      rectStroke(ctx, 80, 140, 1120, 460, 'rgba(217,180,100,0.5)', 1.4, 0.85 * boxA, 14);
    }
    txt(ctx, 'シュレーディンガーの思考実験', 112, 178, fsNote(), FONT, G, 0.95 * Cue(p, 0.1169, 0.18), 'left');

    var xs = [230, 515, 800, 1060];
    var tAtom = 0.3243, tDet = 0.4251, tGas = 0.4764, tCat = 0.2252;
    var aAtom = eo(p, tAtom, tAtom + 0.05);
    var aDet = eo(p, tDet, tDet + 0.05);
    var aGas = eo(p, tGas, tGas + 0.05);
    var aCat = eo(p, tCat, tCat + 0.055);
    var stA = [aAtom, aDet, aGas, aCat];
    var stLabels = ['放射性原子', '測定器', '毒ガス装置', ''];
    for (var i = 0; i < 4; i++) {
      var a = stA[i];
      if (a <= 0.004) continue;
      var cx = xs[i];
      rectFill(ctx, cx - 95, 230, 190, 200, 'rgba(20,34,61,0.6)', 0.85 * a, 8);
      rectStroke(ctx, cx - 95, 230, 190, 200, (i === 3) ? G : 'rgba(217,180,100,0.6)', 1.3, 0.85 * a, 8);
      if (i === 0) drawAtomIcon(ctx, cx, 320, CYAN, a);
      else if (i === 1) drawDetectorIcon(ctx, cx, 320, CYAN, a, Cue(p, 0.60, 0.70) * 0);
      else if (i === 2) drawGasIcon(ctx, cx, 320, CYAN, a, p);
      else {
        var aliveA = Cue(p, 0.7504, 0.79);
        var deadA = Cue(p, 0.7949, 0.84);
        if (aliveA < 0.01 && deadA < 0.01) {
          drawCatShape(ctx, cx, 320, G, a, 1);
        } else {
          var pp = pulse(p, 4);
          drawCatShape(ctx, cx - 7, 320, CYAN, 0.75 * aliveA * (0.45 + 0.45 * pp) * a, 1);
          drawCatShape(ctx, cx + 7, 320, AMB, 0.75 * deadA * (0.45 + 0.45 * (1 - pp)) * a, 1);
          drawCatShape(ctx, cx, 320, G, 0.85 * a, 1);
        }
      }
      if (i < 3) {
        boxText(ctx, stLabels[i], cx - 85, 364, 170, 54, fsNote(), FONT, INK, a, { align: 'center' });
      } else {
        boxText(ctx, '猫', cx - 85, 246, 170, 40, fsNote(), FONT, G, a, { align: 'center' });
        boxText(ctx, '生きている', cx - 85, 356, 170, 36, fsNote(), FONT, CYAN, Cue(p, 0.7504, 0.79), { align: 'center' });
        boxText(ctx, '死んでいる', cx - 85, 392, 170, 36, fsNote(), FONT, AMB, Cue(p, 0.7949, 0.84), { align: 'center' });
      }
    }
    /* 50% の波 */
    txt(ctx, '50% の波', 230, 252, fsAxis(), FONT, G, 0.95 * Cue(p, 0.2627, 0.31), 'center');

    /* 連動ライン（両端が揃った時刻から） */
    var gaps = [[325, 420, Math.min(aAtom, aDet)], [610, 705, Math.min(aDet, aGas)], [895, 965, Math.min(aGas, aCat)]];
    for (var g = 0; g < gaps.length; g++) {
      var ga = gaps[g][2];
      if (ga <= 0.004) continue;
      arrow(ctx, gaps[g][0] + 4, 330, gaps[g][1] - 4, 330, G, 1.8, 0.8 * ga, 8);
      var dp = frac(p * 2.2 + g * 0.33);
      var dx = gaps[g][0] + 10 + (gaps[g][1] - gaps[g][0] - 20) * dp;
      dot(ctx, dx, 330, 3.2, AMB, 0.85 * ga);
    }
    chip(ctx, '「そんなのおかしいじゃないか」', 640, 640, G, Cue(p, 0.8725, 0.93), { size: fsValue(), h: 44 });
  }

  function d_qm5_decohere(ctx, p) {
    drawHeader(ctx, 5, '謎を解くヒント');
    /* 左：真空の実験室の 1 粒の電子 */
    var lf = eo(p, 0.02, 0.07);
    if (lf > 0.004) {
      rectFill(ctx, 60, 110, 500, 540, 'rgba(20,34,61,0.45)', 0.8 * lf, 12);
      rectStroke(ctx, 60, 110, 500, 540, 'rgba(103,195,224,0.45)', 1.2, 0.85 * lf, 12);
      boxText(ctx, '真空の実験室', 80, 122, 460, 46, fsNote(), FONT, CYAN, Cue(p, 0.1886, 0.26), { align: 'center' });
      var elA = Cue(p, 0.2816, 0.35);
      if (elA > 0.004) {
        glowDot(ctx, 310, 400, 8, CYAN, 0.95 * elA);
        for (var k = 0; k < 3; k++) {
          var rr = 26 + k * 24 + (REDUCED ? 0 : 5 * Math.sin(p * 14 + k));
          ring(ctx, 310, 400, rr, CYAN, 1.2, 0.35 * elA * (1 - k * 0.24));
        }
      }
      boxText(ctx, '1 粒の電子（静かな波紋）', 80, 556, 460, 66, fsNote(), FONT, INK, elA, { align: 'center' });
    }
    /* 右：測定装置・身の回りの大きな物体と環境 */
    var rf = eo(p, 0.18, 0.25);
    if (rf > 0.004) {
      rectFill(ctx, 700, 110, 520, 540, 'rgba(20,34,61,0.45)', 0.8 * rf, 12);
      rectStroke(ctx, 700, 110, 520, 540, 'rgba(217,180,100,0.45)', 1.2, 0.85 * rf, 12);
      boxText(ctx, '測定装置', 720, 122, 480, 44, fsNote(), FONT, G, Cue(p, 0.359, 0.42), { align: 'center' });
      boxText(ctx, '＋ 身の回りの大きな物体', 720, 162, 480, 42, fsNote(), FONT, INK, Cue(p, 0.4554, 0.52), { align: 'center' });
      /* 装置本体 */
      var appA = Cue(p, 0.359, 0.43);
      if (appA > 0.004) {
        rectFill(ctx, 870, 330, 180, 140, 'rgba(14,25,48,0.9)', 0.92 * appA, 10);
        rectStroke(ctx, 870, 330, 180, 140, G, 1.8, 0.9 * appA, 10);
        rectFill(ctx, 892, 352, 84, 44, 'rgba(8,14,28,0.9)', 0.9 * appA, 4);
        rectStroke(ctx, 892, 352, 84, 44, CYAN, 1.2, 0.75 * appA, 4);
        ring(ctx, 1008, 374, 14, G, 1.6, 0.85 * appA);
        dot(ctx, 1008, 374, 5, AMB, 0.9 * appA);
        line(ctx, 892, 424, 1028, 424, 'rgba(242,239,233,0.3)', 1.2, 0.8 * appA);
      }
      /* 身の回りの大きな物体の輪郭 */
      var objA = Cue(p, 0.4554, 0.53);
      if (objA > 0.004) {
        rectStroke(ctx, 742, 232, 436, 290, 'rgba(217,180,100,0.35)', 1.4, 0.8 * objA, 14);
        for (var t = 0; t < 3; t++) {
          var tx = 770 + t * 28, ty = 496;
          line(ctx, tx, ty, tx, ty + 24, 'rgba(217,180,100,0.4)', 1.6, 0.75 * objA);
        }
      }
      /* 空気分子・熱の光 */
      var parA = Cue(p, 0.6436, 0.72);
      var trailA = Cue(p, 0.7671, 0.83);
      if (parA > 0.004) {
        var minX = 732, maxX = 1188, minY = 230, maxY = 538;
        for (var i = 0; i < 34; i++) {
          var sp = 0.5 + h01(i * 1.3 + 4) * 0.9;
          var ph1 = h01(i * 2.7 + 1), ph2 = h01(i * 4.1 + 6);
          var u1 = frac(p * 2.2 * sp + ph1);
          var u2 = frac(p * 2.7 * sp + ph2);
          var px = minX + (maxX - minX) * (1 - Math.abs(2 * u1 - 1));
          var py = minY + (maxY - minY) * (1 - Math.abs(2 * u2 - 1));
          if (trailA > 0.004) {
            var u1b = frac(p * 2.2 * sp - 0.035 + ph1);
            var u2b = frac(p * 2.7 * sp - 0.035 + ph2);
            var qx = minX + (maxX - minX) * (1 - Math.abs(2 * u1b - 1));
            var qy = minY + (maxY - minY) * (1 - Math.abs(2 * u2b - 1));
            line(ctx, qx, qy, px, py, (i % 3 === 0) ? G : CYAN, 1.4, 0.5 * parA * trailA);
          }
          var pc = (i % 3 === 0) ? G : (i % 3 === 1 ? CYAN : '#DCE6F5');
          dot(ctx, px, py, 2.8, pc, 0.78 * parA);
        }
      }
      /* 無数の衝突（0.8813） */
      var colA = Cue(p, 0.8813, 0.94);
      if (colA > 0.004) {
        for (var d = 0; d < 16; d++) {
          var ang = d * (TAU / 16) + 0.12;
          var r1 = 148 + 14 * pulse(p, 3);
          var r0 = r1 + 52;
          /* 上下方向は楕円に圧縮し、下部の説明テキスト（y>=548）へ矢印が重ならないようにする */
          var ky = 0.5;
          var x1 = 960 + Math.cos(ang) * r1;
          var y1 = 400 + Math.sin(ang) * r1 * ky;
          var x0 = 960 + Math.cos(ang) * r0;
          var y0 = 400 + Math.sin(ang) * r0 * ky;
          arrow(ctx, x0, y0, x1, y1, (d % 2 === 0) ? G : AMB, 1.8, 0.75 * colA, 8);
        }
      }
      boxText(ctx, '一秒の何兆分の一のうちに', 720, 548, 480, 42, fsNote(), FONT, AMB, Cue(p, 0.7671, 0.83), { align: 'center' });
      boxText(ctx, '無数の衝突を受け続けている', 720, 594, 480, 42, fsNote(), FONT, G, Cue(p, 0.8813, 0.94), { align: 'center' });
    }
  }

  function d_qm5_macro(ctx, p) {
    drawHeader(ctx, 5, '衝突が伝わって確定する連鎖');
    /* 上段：人間の意識（×）→ 他との衝突（○） */
    var b1 = Cue(p, 0.0824, 0.125) * (0.55 + 0.45 * (1 - Cue(p, 0.17, 0.24)));
    if (b1 > 0.004) {
      rectFill(ctx, 50, 100, 300, 44, 'rgba(20,34,61,0.6)', 0.85 * b1, 8);
      rectStroke(ctx, 50, 100, 300, 44, 'rgba(223,109,109,0.55)', 1.2, 0.85 * b1, 8);
      boxText(ctx, '人間の意識', 64, 102, 190, 40, fsNote(), FONT, INK, b1, { align: 'left' });
      var xx = 320, yy = 122;
      line(ctx, xx - 9, yy - 9, xx + 9, yy + 9, CRIM, 2.6, 0.95 * b1);
      line(ctx, xx + 9, yy - 9, xx - 9, yy + 9, CRIM, 2.6, 0.95 * b1);
    }
    var b2 = Cue(p, 0.1306, 0.175);
    if (b2 > 0.004) {
      rectFill(ctx, 380, 100, 300, 44, 'rgba(20,34,61,0.6)', 0.85 * b2, 8);
      rectStroke(ctx, 380, 100, 300, 44, 'rgba(217,180,100,0.6)', 1.2, 0.85 * b2, 8);
      boxText(ctx, '他との衝突', 394, 102, 190, 40, fsNote(), FONT, G, b2, { align: 'left' });
      ring(ctx, 640, 122, 9, G, 2.2, 0.95 * b2);
    }
    /* キャプション（0.2591 / 0.3722） */
    var capA = Cue(p, 0.2591, 0.30) * (1 - Cue(p, 0.352, 0.3722));
    var capB = Cue(p, 0.3722, 0.405) * (1 - Cue(p, 0.416, 0.44));
    if (capA > 0.004) {
      rectFill(ctx, 360, 168, 560, 40, 'rgba(11,19,37,0.7)', 0.8 * capA, 6);
      boxText(ctx, '測定装置へ環境の衝突が伝わる', 366, 170, 548, 36, fsNote(), FONT, INK, capA, { align: 'center' });
    }
    if (capB > 0.004) {
      rectFill(ctx, 360, 168, 560, 40, 'rgba(11,19,37,0.7)', 0.8 * capB, 6);
      boxText(ctx, '波のそろい具合が一瞬で崩れる', 366, 170, 548, 36, fsNote(), FONT, AMB, capB, { align: 'center' });
    }

    /* 連鎖ボックス */
    var xs = [195, 480, 765, 1050];
    var chainA = eo(p, 0.19, 0.25);
    var labs = ['放射性原子', '測定装置', '毒ガス装置', '猫'];
    var chaos = Cue(p, 0.3722, 0.42);
    for (var i = 0; i < 4; i++) {
      if (chainA <= 0.004) continue;
      var cx = xs[i];
      rectFill(ctx, cx - 100, 226, 200, 200, 'rgba(20,34,61,0.6)', 0.85 * chainA, 8);
      rectStroke(ctx, cx - 100, 226, 200, 200, (i === 1) ? ((chaos > 0.4) ? AMB : 'rgba(217,180,100,0.6)') : 'rgba(217,180,100,0.6)', 1.3, 0.85 * chainA, 8);
      if (i === 0) drawAtomIcon(ctx, cx, 305, CYAN, chainA);
      else if (i === 1) drawDetectorIcon(ctx, cx, 305, CYAN, chainA, chaos);
      else if (i === 2) drawGasIcon(ctx, cx, 305, CYAN, chainA, p);
      else {
        var lockCat = Cue(p, 0.73, 0.78);
        if (lockCat < 0.5) {
          var pp = pulse(p, 4);
          drawCatShape(ctx, cx - 6, 305, CYAN, 0.7 * (0.4 + 0.4 * pp) * chainA, 0.78);
          drawCatShape(ctx, cx + 6, 305, AMB, 0.7 * (0.4 + 0.4 * (1 - pp)) * chainA, 0.78);
        }
        drawCatShape(ctx, cx, 305, G, chainA * (0.5 + 0.5 * lockCat), 0.78);
      }
      boxText(ctx, labs[i], cx - 92, 382, 184, 42, fsNote(), FONT, INK, chainA, { align: 'center' });
      if (i < 3) arrow(ctx, cx + 104, 326, cx + 181, 326, G, 1.8, 0.8 * chainA, 8);
    }
    /* 環境粒子が測定装置へ殺到（0.2591〜0.40） */
    var envA = Cue(p, 0.2591, 0.30) * (1 - Cue(p, 0.385, 0.43));
    if (envA > 0.004) {
      for (var k = 0; k < 16; k++) {
        var ang = k * (TAU / 16) + 0.2;
        var q = frac((p - 0.2591) * 4.0 + k / 16);
        var r = 186 - 84 * q;
        var ex = 480 + Math.cos(ang) * r;
        var ey = 326 + Math.sin(ang) * r * 0.52;
        glowDot(ctx, ex, ey, 2.6, (k % 2 === 0) ? G : '#DCE6F5', 0.85 * envA * (0.4 + 0.6 * q));
      }
      ring(ctx, 480, 326, 100 + 8 * pulse(p, 3), AMB, 1.4, 0.5 * envA);
    }
    /* 波の崩れの閃光（0.3722） */
    var burst = Cue(p, 0.3722, 0.45);
    if (burst > 0.004 && burst < 0.999) {
      ring(ctx, 480, 305, 40 + 70 * burst, AMB, 1.8, (1 - burst) * 0.75);
    }

    /* 確定オプション（各ボックスの下・2 行） */
    function optRow(cx, y, text, alpha, color) {
      if (alpha <= 0.004) return;
      rectFill(ctx, cx - 95, y, 190, 36, 'rgba(11,19,37,0.72)', 0.8 * alpha, 6);
      rectStroke(ctx, cx - 95, y, 190, 36, color, 1.2, 0.75 * alpha, 6);
      boxText(ctx, text, cx - 91, y + 2, 182, 32, fsAxis(), FONT, color, alpha, { align: 'center' });
    }
    /* 放射性原子：半々（0.4413）→ 確定 */
    var aOpt = Cue(p, 0.4413, 0.48);
    if (aOpt > 0.004) {
      var aLock = Cue(p, 0.515, 0.565);
      var aPulse = 0.75 + 0.25 * pulse(p, 4);
      optRow(195, 440, '壊れた', aOpt * (0.55 + 0.45 * aLock) * (aLock < 0.5 ? aPulse : 1), G);
      optRow(195, 484, '壊れていない', aOpt * (0.85 - 0.55 * aLock) * (aLock < 0.5 ? aPulse : 1), LIGHT);
    }
    /* 毒ガス：出るか出ないか（0.5852）→ 確定 */
    var gOpt = Cue(p, 0.5852, 0.62);
    if (gOpt > 0.004) {
      var gLock = Cue(p, 0.612, 0.66);
      var gPulse = 0.75 + 0.25 * pulse(p, 4);
      optRow(765, 440, '出る', gOpt * (0.55 + 0.45 * gLock) * (gLock < 0.5 ? gPulse : 1), AMB);
      optRow(765, 484, '出ない', gOpt * (0.85 - 0.55 * gLock) * (gLock < 0.5 ? gPulse : 1), LIGHT);
    }
    /* 猫：生きるか死ぬか（0.689）→ 確定 */
    var cOpt = Cue(p, 0.689, 0.72);
    if (cOpt > 0.004) {
      var cLock = Cue(p, 0.73, 0.78);
      var cPulse = 0.75 + 0.25 * pulse(p, 4);
      optRow(1050, 440, '生きる', cOpt * (0.85 - 0.55 * cLock) * (cLock < 0.5 ? cPulse : 1), LIGHT);
      optRow(1050, 484, '死ぬ', cOpt * (0.55 + 0.45 * cLock) * (cLock < 0.5 ? cPulse : 1), AMB);
    }

    /* 大きな世界では重ね合わせは保てない（0.8416） */
    var capS4 = Cue(p, 0.8416, 0.875) * (1 - Cue(p, 0.90, 0.925));
    if (capS4 > 0.004) {
      chip(ctx, '大きな世界では重ね合わせは保てない', 640, 580, INK, capS4, { size: fsValue(), h: 44 });
    }
    /* デコヒーレンス（0.9363：発話前は非表示） */
    var decoA = Cue(p, 0.9363, 0.949);
    if (decoA > 0.004) {
      rectFill(ctx, 290, 548, 700, 84, 'rgba(11,19,37,0.86)', 0.9 * decoA, 10);
      rectStroke(ctx, 290, 548, 700, 84, G, 1.6, 0.9 * decoA, 10);
      boxText(ctx, 'デコヒーレンス', 300, 552, 680, 44, fsTitle(), TITLE_FONT, G, decoA, { align: 'center' });
      boxText(ctx, '環境との衝突による波の乱れ', 300, 596, 680, 32, fsNote(), FONT, LIGHT, decoA, { align: 'center' });
    }
  }

  /* ================================================================== */
  /* Scene 6：奇妙なルールが、ポケットの中で動いている                     */
  /* ================================================================== */
  function d_qm6_atom(ctx, p) {
    drawHeader(ctx, 6, 'もし電子がただの粒だったら');
    /* 左：もし粒だけなら → 螺旋墜落 */
    var lf = eo(p, 0.01, 0.06);
    if (lf > 0.004) {
      /* 右の「波なら」が出た後も左パネルを約 42% の濃度で残し、左右の対比を見せる */
      var fadeL = 1 - 0.58 * Cue(p, 0.64, 0.70);
      rectFill(ctx, 60, 115, 500, 525, 'rgba(20,34,61,0.45)', 0.8 * lf * fadeL, 12);
      rectStroke(ctx, 60, 115, 500, 525, 'rgba(223,109,109,0.42)', 1.2, 0.85 * lf * fadeL, 12);
      boxText(ctx, 'もし電子がただの粒なら', 80, 128, 460, 50, fsValue(), FONT, INK, Cue(p, 0.3903, 0.45) * fadeL, { align: 'center' });
      var nucA = Cue(p, 0.4193, 0.47) * fadeL;
      if (nucA > 0.004) {
        glowDot(ctx, 310, 390, 12, G, 0.9 * nucA);
        ring(ctx, 310, 390, 22, G, 1.4, 0.7 * nucA);
      }
      var fall = Cue(p, 0.4193, 0.60);
      if (fall > 0.004) {
        ctx.save();
        ctx.globalAlpha = clamp(0.85 * fadeL, 0, 1);
        ctx.strokeStyle = CYAN; ctx.lineWidth = 2; ctx.lineJoin = 'round';
        ctx.beginPath();
        var N = 84;
        var ex = 310, ey = 390;
        for (var i = 0; i <= N; i++) {
          var t = fall * (i / N);
          var ang = t * 5.4 * PI;
          var r = 150 * (1 - 0.86 * t) + 16;
          var px = 310 + Math.cos(ang) * r;
          var py = 390 + Math.sin(ang) * r * 0.62;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          ex = px; ey = py;
        }
        ctx.stroke();
        ctx.restore();
        glowDot(ctx, ex, ey, 5, CYAN, 0.95 * fall * fadeL);
        var crash = Cue(p, 0.56, 0.63);
        if (crash > 0.004) {
          ring(ctx, 310, 390, 16 + 50 * crash, CRIM, 1.8, (1 - crash) * 0.8 * fadeL);
        }
      }
      chip(ctx, '一瞬で原子核へ墜落', 310, 576, AMB, Cue(p, 0.5244, 0.585) * fadeL, { size: fsNote() });
    }
    /* 右：波なら決まった軌道で安定 */
    var rf = eo(p, 0.01, 0.06);
    if (rf > 0.004) {
      rectFill(ctx, 620, 115, 600, 525, 'rgba(20,34,61,0.45)', 0.8 * rf, 12);
      rectStroke(ctx, 620, 115, 600, 525, 'rgba(103,195,224,0.45)', 1.2, 0.85 * rf, 12);
      boxText(ctx, '電子が「波」なら', 640, 128, 560, 50, fsValue(), FONT, CYAN, Cue(p, 0.1804, 0.24), { align: 'center' });
      boxText(ctx, '決まった軌道にしか収まれない', 640, 178, 560, 44, fsNote(), FONT, INK, Cue(p, 0.7795, 0.84), { align: 'center' });
      var ringA = Cue(p, 0.6565, 0.73);
      if (ringA > 0.004) {
        var R = 108;
        var ph = REDUCED ? 0 : p * TAU * 0.5;
        function waveRing(radius, lobes, amp, col, alpha) {
          ctx.save();
          ctx.globalAlpha = clamp(ctx.globalAlpha * alpha, 0, 1);
          ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.lineJoin = 'round';
          ctx.beginPath();
          for (var k = 0; k <= 180; k++) {
            var th = (k / 180) * TAU;
            var rr = radius + amp * Math.sin(lobes * th + ph);
            var wx = 920 + Math.cos(th) * rr;
            var wy = 420 + Math.sin(th) * rr * 0.82;
            if (k === 0) ctx.moveTo(wx, wy); else ctx.lineTo(wx, wy);
          }
          ctx.stroke();
          ctx.restore();
        }
        waveRing(R, 6, 12 * ringA, CYAN, 0.9 * ringA * rf);
        waveRing(R - 26, 6, 9 * ringA, G, 0.75 * ringA * rf);
        glowDot(ctx, 920, 420, 10, G, 0.9 * ringA * rf);
        /* 定常波の節（共鳴の目印） */
        var lockA = Cue(p, 0.7795, 0.84);
        if (lockA > 0.004) {
          for (var q = 0; q < 6; q++) {
            var th2 = q * (TAU / 6) + (ph / 6);
            dot(ctx, 920 + Math.cos(th2) * R, 420 + Math.sin(th2) * R * 0.82, 3.6, AMB, 0.8 * lockA);
          }
          ring(ctx, 920, 420, R + 22 + 5 * pulse(p, 3), CYAN, 1.1, 0.35 * lockA);
        }
      }
      chip(ctx, '原子は安定して存在する', 920, 588, EMER, Cue(p, 0.8906, 0.94), { size: fsNote() });
    }
  }

  function d_qm6_tech(ctx, p) {
    drawHeader(ctx, 6, '手元でも働くルール');
    var xs = [60, 470, 880];
    var tFrame = [0.2153, 0.4738, 0.5594];
    var tKey = [0.3988, 0.5052, 0.6775];
    var titles = ['半導体トランジスタ', 'レーザー', '医療 MRI'];
    var subs = ['電子波のトンネル制御', '位相のそろった光の波', '原子核スピンの共鳴波'];
    for (var i = 0; i < 3; i++) {
      var fa = eo(p, tFrame[i], tFrame[i] + 0.05);
      var ka = Cue(p, tKey[i], tKey[i] + 0.055);
      if (fa <= 0.004) continue;
      var x = xs[i], w = 340;
      rectFill(ctx, x, 130, w, 340, 'rgba(20,34,61,0.55)', 0.8 * fa, 10);
      rectStroke(ctx, x, 130, w, 340, 'rgba(217,180,100,0.5)', 1.3, (0.4 + 0.5 * ka) * fa, 10);
      var cx = x + w * 0.5;
      boxText(ctx, titles[i], x + 12, 144, w - 24, 58, fsValue(), FONT, ka > 0.5 ? G : INK, ka * fa, { align: 'center' });
      var ia = ka * fa;
      var iy = 286;
      if (i === 0) {
        /* 半導体トランジスタ：ゲートと電子波 */
        rectFill(ctx, cx - 44, iy - 34, 12, 68, G, 0.85 * ia, 3);
        rectFill(ctx, cx + 32, iy - 34, 12, 68, G, 0.85 * ia, 3);
        line(ctx, cx - 18, iy - 34, cx - 18, iy + 34, CYAN, 1.4, 0.6 * ia);
        line(ctx, cx + 6, iy - 34, cx + 6, iy + 34, CYAN, 1.4, 0.6 * ia);
        ctx.save();
        ctx.globalAlpha = clamp(0.9 * ia, 0, 1);
        ctx.strokeStyle = CYAN; ctx.lineWidth = 2; ctx.lineJoin = 'round';
        ctx.beginPath();
        for (var k = 0; k <= 40; k++) {
          var wx = cx - 72 + k * 3.6;
          var wy = iy + Math.sin(k * 0.55) * 9 * Math.exp(-Math.pow((wx - (cx + 6)) / 26, 2)) * (0.5 + 0.5 * Math.exp(-Math.pow((wx - (cx - 44)) / 20, 2) * 0.3));
          if (k === 0) ctx.moveTo(wx, wy); else ctx.lineTo(wx, wy);
        }
        ctx.stroke();
        ctx.restore();
        arrow(ctx, cx - 76, iy + 46, cx + 76, iy + 46, G, 1.6, 0.7 * ia, 7);
      } else if (i === 1) {
        /* レーザー：位相のそろった光の波 */
        for (var wv = 0; wv < 3; wv++) {
          ctx.save();
          ctx.globalAlpha = clamp(0.85 * ia, 0, 1);
          ctx.strokeStyle = (wv === 1) ? G : CYAN; ctx.lineWidth = 1.9; ctx.lineJoin = 'round';
          ctx.beginPath();
          for (var m = 0; m <= 50; m++) {
            var lx = cx - 90 + m * 3.6;
            var ly = iy - 26 + wv * 26 + Math.sin(m * 0.42 + wv * 0.2) * 8;
            if (m === 0) ctx.moveTo(lx, ly); else ctx.lineTo(lx, ly);
          }
          ctx.stroke();
          ctx.restore();
        }
        arrow(ctx, cx - 96, iy + 44, cx + 96, iy + 44, G, 1.8, 0.8 * ia, 8);
      } else {
        /* 医療 MRI：共鳴する原子核スピン */
        for (var r = 0; r < 3; r++) {
          arcStroke(ctx, cx, iy, 34 + r * 22, -0.9 + r * 0.2, 0.9 - r * 0.2, (r % 2 === 0) ? CYAN : G, 1.6, (0.7 - r * 0.14) * ia);
          arcStroke(ctx, cx, iy, 34 + r * 22, PI - 0.9 + r * 0.2, PI + 0.9 - r * 0.2, (r % 2 === 0) ? CYAN : G, 1.6, (0.7 - r * 0.14) * ia);
        }
        glowDot(ctx, cx, iy, 6.5, G, 0.95 * ia);
        var sa = p * 3.2;
        arrow(ctx, cx + Math.cos(sa) * 12, iy + Math.sin(sa) * 12, cx + Math.cos(sa) * 30, iy + Math.sin(sa) * 30, AMB, 2, 0.9 * ia, 7);
      }
      boxText(ctx, subs[i], x + 12, 376, w - 24, 76, fsNote(), FONT, INK, ka * fa, { align: 'center' });
    }
    chip(ctx, '電子や光の「波としての性質」を計算して作られた技術', 640, 572, G, Cue(p, 0.8359, 0.90), { size: fsValue(), h: 46 });
  }

  function d_qm6_qcomp(ctx, p) {
    drawHeader(ctx, 6, '次の時代の計算機へ');
    chip(ctx, '量子コンピュータ', 190, 118, G, Cue(p, 0.176, 0.23), { size: fsValue(), h: 44 });
    /* 左：従来のビット（0 か 1） */
    var bitA = Cue(p, 0.2694, 0.335);
    if (bitA > 0.004) {
      chip(ctx, '従来のビット：0 か 1', 200, 196, LIGHT, bitA, { size: fsNote() });
      var flip = (Math.floor(p * 28) % 2 === 0);
      var b0 = flip ? 1 : 0.32;
      var b1 = flip ? 0.32 : 1;
      rectFill(ctx, 110, 250, 120, 150, 'rgba(20,34,61,0.6)', 0.85 * bitA, 10);
      rectStroke(ctx, 110, 250, 120, 150, CYAN, 1.6, b0 * bitA, 10);
      boxText(ctx, '0', 110, 250, 120, 150, fsTitle(), TITLE_FONT, CYAN, b0 * bitA, { align: 'center' });
      rectFill(ctx, 270, 250, 120, 150, 'rgba(20,34,61,0.6)', 0.85 * bitA, 10);
      rectStroke(ctx, 270, 250, 120, 150, G, 1.6, b1 * bitA, 10);
      boxText(ctx, '1', 270, 250, 120, 150, fsTitle(), TITLE_FONT, G, b1 * bitA, { align: 'center' });
    }
    /* 右：量子ビット（ブロッホ球） */
    if (bitA > 0.004) {
      chip(ctx, '量子ビット：重ね合わせ', 720, 196, CYAN, bitA, { size: fsNote() });
      var bx = 720, by = 330, br = 82;
      ring(ctx, bx, by, br, CYAN, 1.6, 0.85 * bitA);
      ctx.save();
      ctx.globalAlpha = clamp(0.6 * bitA, 0, 1);
      ctx.strokeStyle = G; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.ellipse(bx, by, br, 26, 0, 0, TAU); ctx.stroke();
      ctx.strokeStyle = CYAN;
      ctx.beginPath(); ctx.ellipse(bx, by, 28, br, 0, 0, TAU); ctx.stroke();
      ctx.restore();
      line(ctx, bx, by - br - 12, bx, by + br + 12, 'rgba(242,239,233,0.25)', 1.2, 0.8 * bitA);
      var aT = REDUCED ? 0.9 : 0.9 + 0.35 * Math.sin(p * TAU * 1.3);
      var bT = REDUCED ? 1.1 : p * TAU * 2.2;
      var vx = Math.sin(aT) * Math.cos(bT);
      var vy = Math.cos(aT);
      var vz = Math.sin(aT) * Math.sin(bT);
      var tx = bx + vx * 72;
      var ty = by - vy * 72 + vz * 12;
      arrow(ctx, bx, by, tx, ty, AMB, 2.2, 0.95 * bitA, 8);
      glowDot(ctx, tx, ty, 4.5, '#FFE9B0', 0.95 * bitA);
      dot(ctx, bx, by, 4, INK, 0.85 * bitA);
    }
    /* 正解だけを強め合う柱（0.5192） */
    var pilA = Cue(p, 0.5192, 0.58);
    if (pilA > 0.004) {
      var baseY = 540;
      for (var i = 0; i < 7; i++) {
        var px = 920 + i * 40;
        var h;
        if (i === 2) h = 28 + 164 * eo(p, 0.5192, 0.60);
        else h = 26 + 8 * h01(i * 3.3 + 1);
        var isWin = (i === 2);
        rectFill(ctx, px, baseY - h, 26, h, isWin ? 'rgba(217,180,100,0.35)' : 'rgba(103,195,224,0.14)', 0.9 * pilA, 3);
        rectStroke(ctx, px, baseY - h, 26, h, isWin ? G : 'rgba(103,195,224,0.55)', 1.3, 0.85 * pilA, 3);
      }
      line(ctx, 910, baseY + 4, 1192, baseY + 4, 'rgba(242,239,233,0.3)', 1.2, 0.8 * pilA);
      chip(ctx, '正解だけを強め合う', 1050, 620, G, Cue(p, 0.5192, 0.575), { size: fsNote() });
    }
    /* S2：二重スリットの不思議 → 次の時代の計算機 */
    chip(ctx, '二重スリットの不思議', 210, 640, CYAN, Cue(p, 0.6804, 0.74), { size: fsNote() });
    chip(ctx, '次の時代の計算機', 540, 640, G, Cue(p, 0.7879, 0.84), { size: fsNote() });
  }

  /* ================================================================== */
  /* Scene 7：最初の問いへ――ミクロの自然の素顔                           */
  /* ================================================================== */
  function d_qm7_answer(ctx, p) {
    drawHeader(ctx, 7, '問いへの回答');
    chip(ctx, '一粒の電子は、ふたつの穴を同時に通れるのか', 640, 114, G, Cue(p, 0.0897, 0.15), { size: fsValue(), h: 46 });
    chip(ctx, '答えは、こう言えます', 640, 164, LIGHT, Cue(p, 0.272, 0.33) * (1 - Cue(p, 0.63, 0.69)), { size: fsNote() });

    /* 左パネル：見ないとき */
    var lf = eo(p, 0.03, 0.09);
    if (lf > 0.004) {
      rectFill(ctx, 60, 196, 560, 444, 'rgba(20,34,61,0.45)', 0.8 * lf, 12);
      rectStroke(ctx, 60, 196, 560, 444, 'rgba(103,195,224,0.45)', 1.2, 0.85 * lf, 12);
      var waveA = eo(p, 0.4484, 0.56);
      var frA = Cue(p, 0.5782, 0.66);
      drawMiniSlit(ctx, 100, 222, 480, 240, 'wave', Math.max(waveA, 0.55 * frA), 0, lf);
      if (frA > 0.004) {
        /* 自分自身と干渉する強調 */
        for (var i = 0; i < QM_MAXIMA.length; i++) {
          var yy = 222 + 18 + (QM_MAXIMA[i] + 1) * 0.5 * 204;
          line(ctx, 100 + 480 * 0.80, yy, 100 + 480 * 0.80 + 16, yy, CYAN, 1.6, 0.5 * frA);
        }
      }
      boxText(ctx, '見ないとき', 100, 476, 480, 40, fsNote(), FONT, CYAN, Cue(p, 0.3677, 0.44) * lf, { align: 'center' });
      boxText(ctx, '確率の波と干渉縞', 100, 518, 480, 52, fsValue(), FONT, INK, Cue(p, 0.4484, 0.53) * lf, { align: 'center' });
    }
    /* 右パネル：見るとき */
    var rf = eo(p, 0.20, 0.27);
    if (rf > 0.004) {
      rectFill(ctx, 660, 196, 560, 444, 'rgba(20,34,61,0.45)', 0.8 * rf, 12);
      rectStroke(ctx, 660, 196, 560, 444, 'rgba(217,180,100,0.45)', 1.2, 0.85 * rf, 12);
      var bandA = eo(p, 0.7586, 0.86) * 0.65 + 0.35 * Cue(p, 0.8772, 0.93);
      drawMiniSlit(ctx, 700, 222, 480, 240, 'part', 0, clamp(bandA, 0, 1), rf);
      /* 観測センサー（測ろうとした瞬間 0.7586） */
      var senA = Cue(p, 0.7586, 0.82) * rf;
      if (senA > 0.004) {
        ring(ctx, 700 + 480 * 0.32 - 22, 222 + 240 * 0.36 - 8, 10, G, 1.8, 0.9 * senA);
        dot(ctx, 700 + 480 * 0.32 - 22, 222 + 240 * 0.36 - 8, 4, AMB, 0.95 * senA);
        line(ctx, 700 + 480 * 0.32 - 12, 222 + 240 * 0.36 - 4, 700 + 480 * 0.32 - 4, 222 + 240 * 0.36, G, 1.2, 0.6 * senA);
      }
      boxText(ctx, '見るとき', 700, 476, 480, 40, fsNote(), FONT, G, Cue(p, 0.6775, 0.74) * rf, { align: 'center' });
      boxText(ctx, '相互作用と 2 本の帯', 700, 518, 480, 52, fsValue(), FONT, INK, Cue(p, 0.7586, 0.83) * rf, { align: 'center' });
    }
  }

  function d_qm7_close(ctx, p) {
    drawHeader(ctx, 7, 'ふたつの世界のルール');
    var cardFade = 1 - Cue(p, 0.795, 0.86);
    /* 左：大きな世界の物理学 */
    var lf = eo(p, 0.0306, 0.085) * cardFade;
    if (lf > 0.004) {
      rectFill(ctx, 70, 118, 530, 302, 'rgba(20,34,61,0.5)', 0.85 * lf, 12);
      rectStroke(ctx, 70, 118, 530, 302, 'rgba(103,195,224,0.45)', 1.3, 0.85 * lf, 12);
      boxText(ctx, '大きな世界の物理学', 90, 132, 490, 50, fsValue(), FONT, CYAN, Cue(p, 0.0306, 0.09) * cardFade, { align: 'center' });
      boxText(ctx, '物は、ひとつの場所に\n決まった道を進む', 100, 192, 470, 84, fsNote(), FONT, INK, Cue(p, 0.0306, 0.10) * cardFade, { align: 'center' });
      /* 放物線の軌道 */
      var sz = Cue(p, 0.08, 0.16) * cardFade;
      if (sz > 0.004) {
        ctx.save();
        ctx.globalAlpha = clamp(0.7 * sz, 0, 1);
        ctx.strokeStyle = CYAN; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(150, 378); ctx.quadraticCurveTo(335, 268, 520, 378); ctx.stroke();
        ctx.restore();
        dot(ctx, 150, 378, 5, CYAN, 0.9 * sz);
        dot(ctx, 520, 378, 5, G, 0.9 * sz);
      }
    }
    /* 右：ミクロの世界の量子力学 */
    var rf = eo(p, 0.1566, 0.21) * cardFade;
    if (rf > 0.004) {
      rectFill(ctx, 680, 118, 530, 302, 'rgba(20,34,61,0.5)', 0.85 * rf, 12);
      rectStroke(ctx, 680, 118, 530, 302, 'rgba(217,180,100,0.45)', 1.3, 0.85 * rf, 12);
      boxText(ctx, 'ミクロの世界の量子力学', 700, 132, 490, 50, fsValue(), FONT, G, Cue(p, 0.1566, 0.21) * cardFade, { align: 'center' });
      boxText(ctx, '波として広がり\n干渉し、重ね合わさる', 710, 192, 470, 84, fsNote(), FONT, INK, Cue(p, 0.1566, 0.22) * cardFade, { align: 'center' });
      var wz = Cue(p, 0.1566, 0.24) * cardFade;
      if (wz > 0.004) {
        for (var k = 0; k < 4; k++) {
          var rr = 24 + frac(p * 1.4 + k * 0.25) * 86;
          arcStroke(ctx, 760, 350, rr, -0.62, 0.62, (k % 2 === 0) ? CYAN : G, 1.6, 0.65 * wz * (1 - rr / 130));
        }
        glowDot(ctx, 760, 350, 6, G, 0.9 * wz);
      }
    }
    /* 根本的なルールの違い */
    var neq = Cue(p, 0.2824, 0.34) * cardFade;
    if (neq > 0.004) {
      txt(ctx, '≠', 640, 302, fsTitle(), TITLE_FONT, G, 0.95 * neq, 'center');
      chip(ctx, '根本的なルールがまったく異なります', 640, 476, G, neq, { size: fsNote() });
    }
    chip(ctx, '日常の枠「粒か、波か」', 640, 538, LIGHT, Cue(p, 0.4328, 0.49) * cardFade, { size: fsNote() });
    chip(ctx, '当たり前を疑い、自然に耳を澄ませる', 640, 600, INK, Cue(p, 0.6477, 0.71) * cardFade, { size: fsNote() });

    /* 星図へ溶ける余韻（S3 0.8028〜） */
    var sky = eo(p, 0.8028, 0.91);
    if (sky > 0.004) {
      for (var i = 0; i < 54; i++) {
        var sx = 70 + h01(i * 2.1 + 7) * 1140;
        var sy = 100 + h01(i * 4.3 + 3) * 540;
        var tw = 0.35 + 0.55 * (REDUCED ? 0.5 : 0.5 + 0.5 * Math.sin(p * TAU * 1.6 + i * 1.9));
        dot(ctx, sx, sy, 1.4 + (i % 3) * 0.6, (i % 4 === 0) ? G : '#DCE6F5', tw * sky);
      }
      /* 干渉波が星図の彼方へ溶ける */
      var wA = eo(p, 0.8028, 0.875) * (1 - Cue(p, 0.885, 0.955));
      if (wA > 0.004) {
        for (var pass = 0; pass < 3; pass++) {
          ctx.save();
          ctx.globalAlpha = clamp(0.5 * wA, 0, 1);
          ctx.strokeStyle = (pass === 1) ? G : CYAN; ctx.lineWidth = 1.8; ctx.lineJoin = 'round';
          ctx.beginPath();
          for (var m = 0; m <= 86; m++) {
            var x = 200 + m * 10.2;
            var env = Math.exp(-Math.pow((x - 640) / 420, 2));
            var y = 330 + Math.sin(m * 0.46 + pass * 1.1 + (REDUCED ? 0 : p * 8)) * 22 * env;
            if (m === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.stroke();
          ctx.restore();
        }
      }
    }
    /* 最後のタイトル */
    var tA = eo(p, 0.89, 0.955);
    txt(ctx, '量子力学――粒か、波か', 640, 380, fsTitle(), TITLE_FONT, G, 0.95 * tA, 'center');
    txt(ctx, '新しい見え方', 640, 422, fsNote(), FONT, LIGHT, 0.9 * Cue(p, 0.8773, 0.935), 'center');
  }

  /* ================================================================== */
  /* 描画マップ・ステップ定義                                             */
  /* ================================================================== */
  var QM_DRAW = {
    'qm1-hook': d_qm1_hook,
    'qm1-marble': d_qm1_marble,
    'qm1-wave': d_qm1_wave,
    'qm1-shock': d_qm1_shock,
    'qm2-doubt': d_qm2_doubt,
    'qm2-single': d_qm2_single,
    'qm2-accum': d_qm2_accum,
    'qm2-paradox': d_qm2_paradox,
    'qm3-watch': d_qm3_watch,
    'qm3-collapse': d_qm3_collapse,
    'qm3-play': d_qm3_play,
    'qm3-meaning': d_qm3_meaning,
    'qm4-prob': d_qm4_prob,
    'qm4-super': d_qm4_super,
    'qm4-interact': d_qm4_interact,
    'qm4-core': d_qm4_core,
    'qm5-question': d_qm5_question,
    'qm5-cat': d_qm5_cat,
    'qm5-decohere': d_qm5_decohere,
    'qm5-macro': d_qm5_macro,
    'qm6-atom': d_qm6_atom,
    'qm6-tech': d_qm6_tech,
    'qm6-qcomp': d_qm6_qcomp,
    'qm7-answer': d_qm7_answer,
    'qm7-close': d_qm7_close
  };

  function drawEpisode(ctx, ds) {
    var id = ds.stepId || (ds.step && ds.step.id) || '';
    var st = ds.step || null;
    var sceneNo = st ? (st.scene || 1) : 1;
    var p = clamp(typeof ds.p === 'number' ? ds.p : 0, 0, 1);
    lastMode = ds.mode || 'playing';
    drawBackdrop(ctx, p, sceneNo);
    var fn = QM_DRAW[id];
    if (fn) fn(ctx, p);
  }

  function noopEnter() {}
  function noopTick(p, elapsedMs) {}
  function qm3PlayEnter() {}
  function qm3PlayTick(p, elapsedMs) {
    var now = nowMs();
    if (slit.flights.length) {
      for (var i = slit.flights.length - 1; i >= 0; i--) {
        var f = slit.flights[i];
        if (now - (f.t0 + f.delay) > f.dur + 140) slit.flights.splice(i, 1);
      }
    }
  }

  var QM_AUDIO_MS = {
    'qm1-hook': 20480, 'qm1-marble': 21828, 'qm1-wave': 24620, 'qm1-shock': 18233,
    'qm2-doubt': 16590, 'qm2-single': 25853, 'qm2-accum': 21450, 'qm2-paradox': 16554,
    'qm3-watch': 18080, 'qm3-collapse': 27175, 'qm3-play': 16331, 'qm3-meaning': 13610,
    'qm4-prob': 20800, 'qm4-super': 25437, 'qm4-interact': 24960, 'qm4-core': 13125,
    'qm5-question': 36340, 'qm5-cat': 33838, 'qm5-decohere': 25410, 'qm5-macro': 47260,
    'qm6-atom': 25545, 'qm6-tech': 23475, 'qm6-qcomp': 18590,
    'qm7-answer': 25490, 'qm7-close': 27920
  };

  var QM_STEPS = [
    { id: 'qm1-hook', scene: 1, ms: QM_AUDIO_MS['qm1-hook'],
      speech: "今から、物理学の歴史でいちばん奇妙な実験をお見せします。ふたつの細い隙間が空いた壁に向かって、たった一粒の電子を撃ち込む。常識なら、左か右か、どちらか片方の穴を通るはずです。ところが自然は、私たちの予想を鮮やかに裏切ります。",
      enter: noopEnter, tick: noopTick },
    { id: 'qm1-marble', scene: 1, ms: QM_AUDIO_MS['qm1-marble'],
      speech: "まずは分かりやすく、ビー玉のような小さな粒を、ふたつの隙間へたくさん撃ってみましょう。左の穴を通った粒は左に、右を通った粒は右に当たります。だから奥の壁にできる跡は、隙間の真後ろに、くっきり二本の縦じま。これが、私たちの知る「粒」の振る舞いです。",
      enter: noopEnter, tick: noopTick },
    { id: 'qm1-wave', scene: 1, ms: QM_AUDIO_MS['qm1-wave'],
      speech: "今度は、粒の代わりに「水の波」を当ててみます。波はふたつの隙間を同時にくぐり抜け、向こう側で二つの輪になって広がります。すると、波の山と山が重なる場所は高く強め合い、山と谷がぶつかる場所は打ち消し合って平らになります。その結果、奥の壁には、強弱が何度も並ぶ「干渉縞」ができるのです。",
      enter: noopEnter, tick: noopTick },
    { id: 'qm1-shock', scene: 1, ms: QM_AUDIO_MS['qm1-shock'],
      speech: "さあ、ここからが本番です。物質をつくる極小の「粒」であるはずの電子を、この壁に向かって撃ってみます。二本の帯になるはずですよね。ところがスクリーンに浮かび上がったのは――なんと、水の波と同じ、何本もの「干渉縞」だったのです。",
      enter: noopEnter, tick: noopTick },
    { id: 'qm2-doubt', scene: 2, ms: QM_AUDIO_MS['qm2-doubt'],
      speech: "ちょっと待ってください。こう思いませんか。「たくさんの電子をいっぺんに撃ったから、水の中で粒どうしがぶつかり合って、波みたいに広がっただけでしょ」と。とてもまっとうな疑問です。当時の物理学者たちも、まったく同じことを考えました。",
      enter: noopEnter, tick: noopTick },
    { id: 'qm2-single', scene: 2, ms: QM_AUDIO_MS['qm2-single'],
      speech: "そこで実験装置を極限まで絞り、電子を「一粒ずつ」撃ち出すことにしました。最初の一粒が奥のスクリーンに当たって消えてから、ようやく次の一粒を撃つ。これなら、途中で他の電子とぶつかり合うことは絶対にありません。さて、一粒目はどう映るでしょう。スクリーンには、ぽつんと小さな「点」がひとつ光ります。",
      enter: noopEnter, tick: noopTick },
    { id: 'qm2-accum', scene: 2, ms: QM_AUDIO_MS['qm2-accum'],
      speech: "最初は、まるでデタラメな場所に散らばっているように見えます。百粒、千粒、一万粒と、ひたすら一粒ずつ撃ち続けます。するとどうでしょう。バラバラに見えた無数の点が、少しずつ濃い列と薄い列に分かれ――やがて、あの見事な「干渉縞」が浮かび上がってくるのです。",
      enter: noopEnter, tick: noopTick },
    { id: 'qm2-paradox', scene: 2, ms: QM_AUDIO_MS['qm2-paradox'],
      speech: "ぶつかる相手は、どこにもいなかったはずです。それでも干渉縞ができたということは――たった一粒の電子が、左の穴と右の穴の両方を同時に通り抜け、自分自身と波のように重なり合ったとしか考えられないのです。",
      enter: noopEnter, tick: noopTick },
    { id: 'qm3-watch', scene: 3, ms: QM_AUDIO_MS['qm3-watch'],
      speech: "そんな不思議な話、黙って信じられませんよね。「だったら、隙間のすぐ横に小さなセンサーを置いて、電子が本当にどっちを通ったか見張ればいいじゃないか」。物理学者たちも、さっそく穴の横に観測器を取り付けました。これで決着がつくはずです。",
      enter: noopEnter, tick: noopTick },
    { id: 'qm3-collapse', scene: 3, ms: QM_AUDIO_MS['qm3-collapse'],
      speech: "スイッチを入れて、再び一粒ずつ撃ってみます。するとセンサーは、「いま左を通った」「次は右」と、はっきりどちらか片方だけを捉えます。やはり半分に割れたりしていない。……ところが、奥のスクリーンを見て息をのみます。さっきまで鮮やかに出ていた干渉縞がきれいに消え、ビー玉と同じ、ただの二本の帯に戻ってしまったのです。",
      enter: noopEnter, tick: noopTick },
    { id: 'qm3-play', scene: 3, ms: QM_AUDIO_MS['qm3-play'],
      speech: "あなた自身の手で確かめてみましょう。下のボタンで「観測器」のオンとオフを切り替え、電子を一粒ずつ、あるいは連続で撃ってみてください。見た瞬間と見ていない瞬間で、スクリーンの模様がどう変わるでしょうか。", interactive: true, prompt: 'slit',
      enter: qm3PlayEnter, tick: qm3PlayTick },
    { id: 'qm3-meaning', scene: 3, ms: QM_AUDIO_MS['qm3-meaning'],
      speech: "センサーを切れば、波の縞模様。センサーをつければ、粒の二本線。まるで電子が「見られているかどうか」を知っているかのようです。いったい、電子の正体は何なのでしょうか。",
      enter: noopEnter, tick: noopTick },
    { id: 'qm4-prob', scene: 4, ms: QM_AUDIO_MS['qm4-prob'],
      speech: "ここで物理学は、私たちの常識を丸ごと書き換える答えにたどり着きました。見ていないあいだ、電子は小さな玉としてどこか一点にあるのではありません。「次に測ったとき、どの場所に見つかりやすいか」を運ぶ、目に見えない「確率の波」として空間に広がっているのです。",
      enter: noopEnter, tick: noopTick },
    { id: 'qm4-super', scene: 4, ms: QM_AUDIO_MS['qm4-super'],
      speech: "見ていないとき、電子は「左の穴を通る波」と「右の穴を通る波」が両方同時に存在する、「重ね合わせ」という状態にあります。ふたつの確率の波が重なり、強め合った場所には電子が見つかりやすく、打ち消し合った場所には決して見つからない。だから一粒ずつ撃っても、長い目で見ると見事な縞模様になるのです。",
      enter: noopEnter, tick: noopTick },
    { id: 'qm4-interact', scene: 4, ms: QM_AUDIO_MS['qm4-interact'],
      speech: "ここで、とても大切な誤解をひとつ解いておきましょう。「人間が心の中で見ようと思ったから、電子が変わった」わけではありません。極小の電子がどちらを通ったかを知るには、光の粒などを当てて跳ね返らせる必要があります。その一撃が電子とぶつかった瞬間に、波のそろい具合が乱れ、重ね合わせが壊れてしまうのです。",
      enter: noopEnter, tick: noopTick },
    { id: 'qm4-core', scene: 4, ms: QM_AUDIO_MS['qm4-core'],
      speech: "進んでいるときは「確率の波」として広がり、誰かや何かとぶつかって場所が決まる瞬間に「一粒の点」として現れる。これが、量子力学が描く電子のほんとうの姿です。",
      enter: noopEnter, tick: noopTick },
    { id: 'qm5-question', scene: 5, ms: QM_AUDIO_MS['qm5-question'],
      speech: "しかも、重ね合わせは電子の「左か右か」だけの話ではありません。ミクロの世界では、光の粒が鏡を通り抜けるか跳ね返るか、電子の向きが上か下か、そして放射性原子が壊れるか壊れないか、といったさまざまな現象で同じルールが働きます。……すると、素朴な疑問が湧きますよね。私たちの体も身の回りのものも、ぜんぶ原子の集まりです。それなのに、なぜ私たちの大きな世界では、ものが同時にふたつの状態に重なり合わないのでしょうか。",
      enter: noopEnter, tick: noopTick },
    { id: 'qm5-cat', scene: 5, ms: QM_AUDIO_MS['qm5-cat'],
      speech: "この違和感を極限まで突き詰めたのが、物理学者シュレーディンガーの有名な思考実験です。箱の中に一匹の猫と、五十パーセントの確率で壊れる放射性原子を入れ、原子が壊れたのを測定器が検知すると毒ガスが出る装置をつないだとしたらどうなるか。原子が「壊れた」と「壊れていない」の重ね合わせのままなら、その先の猫も、箱を開けるまで「生きている」と「死んでいる」が重なり合うことになるのか。彼は「そんなのおかしいじゃないか」と問いかけたのです。",
      enter: noopEnter, tick: noopTick },
    { id: 'qm5-decohere', scene: 5, ms: QM_AUDIO_MS['qm5-decohere'],
      speech: "現代の物理学は、この謎に大きなヒントを見つけています。真空の実験室にぽつんと孤立させた一粒の電子と違い、測定装置や私たちの身の回りのような大きな物体は、決してひとりぼっちではいられません。目に見えない空気の分子や熱の光がぎっしり飛び交い、一秒の何兆分の一という一瞬のうちに、無数の衝突を受け続けているのです。",
      enter: noopEnter, tick: noopTick },
    { id: 'qm5-macro', scene: 5, ms: QM_AUDIO_MS['qm5-macro'],
      speech: "先ほど見たとおり、波の重ね合わせを壊すのは「人間の意識」ではなく「他との衝突」でした。だから人間が箱を開けるずっと前、原子の反応が大きな測定装置へ伝わったその瞬間に、周囲との無数の衝突によって波のそろい具合が一瞬で崩れます。放射性原子は半々の確率で、壊れているか、壊れていないか、のどちらかの状態に落ち着いてしまい、毒ガスが出るか出ないかも、どちらか一方の状態に確定。すると、猫も生きるか死ぬか、どちらか一方の状態に落ち着くというわけです。同じ理由で、私たちの大きな世界では重ね合わせは保てません。この仕組みを「デコヒーレンス」と呼びます。",
      enter: noopEnter, tick: noopTick },
    { id: 'qm6-atom', scene: 6, ms: QM_AUDIO_MS['qm6-atom'],
      speech: "「なんだか変な話だな」と感じたかもしれませんが、実は電子が「波」でいてくれるおかげで、この世界は形を保っています。もし電子がただの粒なら、原子核に引き寄せられて一瞬で墜落し、すべての物質は潰れてしまいます。ところが波は、輪の長さがぴったり合う「決まった軌道」にしか収まれないため、原子は安定して存在できるのです。",
      enter: noopEnter, tick: noopTick },
    { id: 'qm6-tech', scene: 6, ms: QM_AUDIO_MS['qm6-tech'],
      speech: "そしてこの量子力学のルールは、いまあなたの手元でも働いています。スマートフォンの中で一秒に何十億回も電気を切り替えている半導体トランジスタ。バーコードを読み取るレーザー。体の中を傷つけずに映す病院のＭＲＩ。これらはすべて、電子や光の「波としての性質」を計算して作られた技術です。",
      enter: noopEnter, tick: noopTick },
    { id: 'qm6-qcomp', scene: 6, ms: QM_AUDIO_MS['qm6-qcomp'],
      speech: "さらに今、世界中の研究者が挑んでいるのが「量子コンピュータ」です。ゼロとイチを重ね合わせたまま計算を進め、干渉の仕組みを使って正解だけを強め合う。百年前に見つかった二重スリットの不思議が、次の時代の計算機を生み出そうとしています。",
      enter: noopEnter, tick: noopTick },
    { id: 'qm7-answer', scene: 7, ms: QM_AUDIO_MS['qm7-answer'],
      speech: "最初の問いに戻りましょう。「一粒の電子は、ふたつの穴を同時に通れるのか」。答えは、こう言えます。見ていないあいだ、電子は確率の波としてふたつの穴を同時に通り抜け、自分自身と干渉する。けれど、どちらを通ったかを測ろうとした瞬間、その波はほどけ、ひとつの粒として姿を見せるのです。",
      enter: noopEnter, tick: noopTick },
    { id: 'qm7-close', scene: 7, ms: QM_AUDIO_MS['qm7-close'],
      speech: "私たちが暮らす大きな世界の物理学と、原子や電子が支配するミクロの世界の量子力学では、そもそも従っている根本的なルールがまったく異なります。日常の常識である「粒か、波か」という枠をそのまま当てはめれば、不思議に見えるのも当然なのです。当たり前を疑い、自然が見せる答えに耳を澄ませること。そこから、私たちの世界の新しい見え方が始まります。",
      enter: noopEnter, tick: noopTick }
  ];

  /* 体験 UI：二重スリット観測装置 */
  var QM_PROMPTS = {
    slit: {
      title: '体験：二重スリット観測装置',
      hint: '「観測器」の ON / OFF を切り替えて電子を撃ち、スクリーンの模様の違いを確かめてみよう',
      readout: slitReadout,
      buttons: [
        { id: 'obs-off', label: '観測器：OFF', active: function () { return !slit.observe; }, onClick: function () { setObserve(false); } },
        { id: 'obs-on', label: '観測器：ON', active: function () { return slit.observe; }, onClick: function () { setObserve(true); } },
        { id: 'fire-1', label: '1 粒撃つ', onClick: function () { fireElectrons(1); } },
        { id: 'fire-100', label: '100 粒連射', onClick: function () { fireElectrons(100); } },
        { id: 'reset', label: 'リセット', onClick: function () { resetSlitAll(); } }
      ]
    }
  };

  var QM_CARD_SVG = (function () {
    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 72" role="img" aria-label="二重スリットと干渉縞">';
    s += '<rect x="0" y="0" width="120" height="72" rx="10" fill="#0E1930"/>';
    s += '<rect x="0.6" y="0.6" width="118.8" height="70.8" rx="9.4" fill="none" stroke="#D9B464" stroke-opacity="0.45" stroke-width="1.2"/>';
    /* 二重スリットの壁 */
    s += '<path d="M30 12 V25 M30 33 V39 M30 47 V60" stroke="#F2EFE9" stroke-opacity="0.85" stroke-width="2.4" stroke-linecap="round"/>';
    /* シアンの波紋 */
    s += '<g fill="none" stroke="#67C3E0" stroke-linecap="round">';
    s += '<path d="M32 29 A18 18 0 0 1 48 36" stroke-width="1.6" stroke-opacity="0.9"/>';
    s += '<path d="M32 43 A18 18 0 0 1 48 50" stroke-width="1.6" stroke-opacity="0.9"/>';
    s += '<path d="M34 26 A28 28 0 0 1 58 37" stroke-width="1.3" stroke-opacity="0.6"/>';
    s += '<path d="M34 46 A28 28 0 0 1 58 56" stroke-width="1.3" stroke-opacity="0.6"/>';
    s += '<path d="M36 23 A40 40 0 0 1 66 38" stroke-width="1.1" stroke-opacity="0.38"/>';
    s += '<path d="M36 49 A40 40 0 0 1 66 62" stroke-width="1.1" stroke-opacity="0.38"/>';
    s += '</g>';
    /* スクリーンと干渉縞の古金ドット */
    s += '<path d="M98 10 V62" stroke="#D9B464" stroke-opacity="0.55" stroke-width="1.5" stroke-linecap="round"/>';
    s += '<g fill="#D9B464">';
    s += '<circle cx="98" cy="16" r="1.4" fill-opacity="0.55"/>';
    s += '<circle cx="98" cy="23" r="1.8" fill-opacity="0.85"/>';
    s += '<circle cx="98" cy="31" r="2.1" fill-opacity="0.95"/>';
    s += '<circle cx="98" cy="36" r="1.5" fill-opacity="0.6"/>';
    s += '<circle cx="98" cy="41" r="2.1" fill-opacity="0.95"/>';
    s += '<circle cx="98" cy="49" r="1.8" fill-opacity="0.85"/>';
    s += '<circle cx="98" cy="56" r="1.4" fill-opacity="0.55"/>';
    s += '</g>';
    s += '</svg>';
    return s;
  })();

  registerEpisode({
    key: 'quantum',
    order: 1,
    fieldKey: 'physics',
    accent: '#67C3E0',
    voiceScale: 1.0,
    title: '量子力学――粒か、波か',
    cardTitle: '量子力学――粒か、波か',
    short: '一粒の電子は、ふたつの穴を同時に通れるのか',
    sub: '二重スリット実験から覗く、ミクロの自然の素顔',
    durationLabel: '約 10 分',
    cardMeta: '物理・全7シーン・体験1・約10分',
    cardSvg: QM_CARD_SVG,
    sceneTitles: SCENE_TITLES,
    endTitle: 'ミクロの自然の素顔',
    endText: '当たり前を疑い、自然が見せる答えに耳を澄ませる。',
    audioMs: QM_AUDIO_MS,
    steps: QM_STEPS,
    prompts: QM_PROMPTS,
    draw: drawEpisode,
    resetState: function () {
      resetSlitAll();
      lastMode = 'playing';
    },
    resetStep: function (st) {
      slit.flights = [];
      slit.flashAt = -9999;
      slit.flashSide = null;
      if (st && st.id === 'qm3-play') resetSlitAll();
    }
  });

})();
