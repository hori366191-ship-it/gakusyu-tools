/* 学問小話 第3話：カミュ『シーシュポスの神話』
 * 濃紺の夜と静寂 × 古金の意識と稜線 × 銀青の沈黙と岩肌 × 深紅の緊張
 * 全 25 ステップを実音声進捗 p 1 本（実測 03-sisyphus-timings.json 基準）で駆動する。
 *
 * ※ sp6-hope-trap 第3文（「……考えてみてください。」）の開始境界は、
 *    ポーズ吸着の都合で JSON 上 0.295 となっているため実音声値 0.349
 *    （「どこに彼の苦しみがあるだろう」は 0.303）を使用する。
 * ※ 脚本用 scriptP / scriptFrames は全 25 ステップに設定済み（1 ステップ内で大きく
 *    2 段階に切り替わる 6 ステップは scriptFrames で 2 枚、他は scriptP で 1 枚）。
 */
(function () {
  'use strict';

  var W = 1280;
  var H = 720;
  var BG = '#0B1325';
  var BG_DEEP = '#070D1A';
  var SURF = '#14223D';
  var G = '#D9B464';
  var G_HI = '#F2D894';
  var INK = '#F2EFE9';
  var LIGHT = '#9AA9C4';
  var CYAN = '#67C3E0';
  var CRIM = '#DF6D6D';
  var PI = Math.PI;
  var TAU = Math.PI * 2;

  /* 共有プレイヤー外（VM スモーク環境等）でも動作させる安全参照 */
  var _FONT = (typeof FONT === 'string' && FONT) ? FONT : '"Zen Kaku Gothic New","Hiragino Kaku Gothic ProN","Yu Gothic","Noto Sans JP",sans-serif';
  var _TITLE_FONT = (typeof TITLE_FONT === 'string' && TITLE_FONT) ? TITLE_FONT : '"Shippori Mincho","Yu Mincho","Noto Serif JP",serif';
  function isReduced() { return (typeof REDUCED !== 'undefined') ? !!REDUCED : false; }
  function fAxis() { return (typeof fsAxis === 'function') ? fsAxis() : 18; }
  function fNote() { return (typeof fsNote === 'function') ? fsNote() : 19; }
  function fValue() { return (typeof fsValue === 'function') ? fsValue() : 23; }
  function fTitle() { return (typeof fsTitle === 'function') ? fsTitle() : 27; }

  function cVal(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lVal(a, b, t) { return a + (b - a) * t; }
  function eoCubic(t) { var u = 1 - cVal(t, 0, 1); return 1 - u * u * u; }
  function eioCubic(t) {
    var x = cVal(t, 0, 1);
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  }

  /* 進行度 p から直接 [0,1] の進行を作る（二重イージングを避ける） */
  function Cue(p, a, b) { return cVal((p - a) / Math.max(0.0005, b - a), 0, 1); }
  function eo(p, a, b) { return eoCubic(Cue(p, a, b)); }
  function eio(p, a, b) { return eioCubic(Cue(p, a, b)); }
  function pulse(p, k) { return isReduced() ? 0.5 : 0.5 + 0.5 * Math.sin(p * TAU * (k || 1)); }
  function hash01(i) {
    var x = Math.sin(i * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
  }
  function hexToRgb(hex) {
    var h = hex.replace('#', '');
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  function mixColor(c1, c2, t) {
    var k = cVal(t, 0, 1);
    var a = hexToRgb(c1), b = hexToRgb(c2);
    var r = Math.round(lVal(a[0], b[0], k));
    var g = Math.round(lVal(a[1], b[1], k));
    var bl = Math.round(lVal(a[2], b[2], k));
    return 'rgb(' + r + ',' + g + ',' + bl + ')';
  }
  function rgbaStr(hex, a) {
    var rgb = hexToRgb(hex);
    return 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',' + cVal(a, 0, 1).toFixed(4) + ')';
  }

  var SCENE_TITLES = [
    '舞台装置が崩れるとき',
    '「不条理」の正体――人間の問いと、世界の沈黙',
    'キルケゴールとの対決――三階建ての家の問い',
    '中盤の反論――「意味がないなら、何をしても無駄ではないか？」',
    '冥界の斜面――シーシュポスと巨岩の罰',
    '山を下りる時間――カミュが見つめた帰り道',
    '夜に満ちた山と、結びの言葉'
  ];

  /* ================================================================== */
  /* 基本描画ヘルパー                                                     */
  /* ================================================================== */
  function txt(ctx, s, x, y, size, font, color, alpha, align, baseline, style) {
    if (!s) return;
    if (!isFinite(x) || !isFinite(y)) return;
    var a = (alpha === undefined) ? 1 : alpha;
    if (a <= 0.004) return;
    ctx.save();
    ctx.globalAlpha = cVal(ctx.globalAlpha * cVal(a, 0, 1), 0, 1);
    ctx.font = (style ? style + ' ' : '') + size + 'px ' + font;
    ctx.fillStyle = color;
    ctx.textAlign = align || 'left';
    ctx.textBaseline = baseline || 'alphabetic';
    ctx.fillText(s, x, y);
    ctx.restore();
  }

  function textW(ctx, s, size, font) {
    ctx.save();
    ctx.font = size + 'px ' + font;
    var w = ctx.measureText(String(s)).width;
    ctx.restore();
    return w;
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
      } else { cur += ch; curW = w; }
    }
    if (cur.length) out.push(cur);
    ctx.restore();
    return out;
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    var rr = Math.min(r || 0, Math.abs(w) / 2, Math.abs(h) / 2);
    ctx.beginPath();
    if (!rr) { ctx.rect(x, y, w, h); return; }
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y); ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    ctx.lineTo(x + w, y + h - rr); ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    ctx.lineTo(x + rr, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
    ctx.lineTo(x, y + rr); ctx.quadraticCurveTo(x, y, x + rr, y);
    ctx.closePath();
  }

  function rectFill(ctx, x, y, w, h, color, alpha, r) {
    if (alpha !== undefined && alpha <= 0.004) return;
    ctx.save();
    if (alpha !== undefined) ctx.globalAlpha = cVal(ctx.globalAlpha * cVal(alpha, 0, 1), 0, 1);
    ctx.fillStyle = color;
    roundRectPath(ctx, x, y, w, h, r || 0);
    ctx.fill();
    ctx.restore();
  }

  function rectStroke(ctx, x, y, w, h, color, lw, alpha, r, dash) {
    if (alpha !== undefined && alpha <= 0.004) return;
    ctx.save();
    if (alpha !== undefined) ctx.globalAlpha = cVal(ctx.globalAlpha * cVal(alpha, 0, 1), 0, 1);
    ctx.strokeStyle = color;
    ctx.lineWidth = lw || 1.2;
    if (dash && ctx.setLineDash) { try { ctx.setLineDash(dash); } catch (e) {} }
    roundRectPath(ctx, x, y, w, h, r || 0);
    ctx.stroke();
    ctx.restore();
  }

  function line(ctx, x1, y1, x2, y2, color, lw, alpha, dash, dashOff) {
    if (alpha !== undefined && alpha <= 0.004) return;
    ctx.save();
    if (alpha !== undefined) ctx.globalAlpha = cVal(ctx.globalAlpha * cVal(alpha, 0, 1), 0, 1);
    ctx.strokeStyle = color;
    ctx.lineWidth = lw || 1.2;
    ctx.lineCap = 'round';
    if (dash && ctx.setLineDash) { try { ctx.setLineDash(dash); ctx.lineDashOffset = dashOff || 0; } catch (e) {} }
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.restore();
  }

  function ring(ctx, cx, cy, r, color, lw, alpha, dash, dashOff) {
    if (!(r > 0.2) || (alpha !== undefined && alpha <= 0.004)) return;
    ctx.save();
    if (alpha !== undefined) ctx.globalAlpha = cVal(ctx.globalAlpha * cVal(alpha, 0, 1), 0, 1);
    ctx.strokeStyle = color;
    ctx.lineWidth = lw || 1.4;
    if (dash && ctx.setLineDash) { try { ctx.setLineDash(dash); ctx.lineDashOffset = dashOff || 0; } catch (e) {} }
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.stroke();
    ctx.restore();
  }

  function arcStroke(ctx, cx, cy, r, a0, a1, color, lw, alpha, dash, dashOff) {
    if (!(r > 0.2) || (alpha !== undefined && alpha <= 0.004)) return;
    ctx.save();
    if (alpha !== undefined) ctx.globalAlpha = cVal(ctx.globalAlpha * cVal(alpha, 0, 1), 0, 1);
    ctx.strokeStyle = color;
    ctx.lineWidth = lw || 1.4;
    ctx.lineCap = 'round';
    if (dash && ctx.setLineDash) { try { ctx.setLineDash(dash); ctx.lineDashOffset = dashOff || 0; } catch (e) {} }
    ctx.beginPath(); ctx.arc(cx, cy, r, a0, a1); ctx.stroke();
    ctx.restore();
  }

  function disc(ctx, cx, cy, r, color, alpha) {
    if (!(r > 0.2) || (alpha !== undefined && alpha <= 0.004)) return;
    ctx.save();
    if (alpha !== undefined) ctx.globalAlpha = cVal(ctx.globalAlpha * cVal(alpha, 0, 1), 0, 1);
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.fill();
    ctx.restore();
  }

  function glowDisc(ctx, cx, cy, r, hexColor, alpha) {
    if (!(r > 1) || alpha <= 0.004) return;
    ctx.save();
    var gr = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    gr.addColorStop(0, rgbaStr(hexColor, alpha));
    gr.addColorStop(0.45, rgbaStr(hexColor, alpha * 0.32));
    gr.addColorStop(1, rgbaStr(hexColor, 0));
    ctx.fillStyle = gr;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.fill();
    ctx.restore();
  }

  function arrowHead(ctx, x, y, ang, size, color, alpha) {
    if (alpha !== undefined && alpha <= 0.004) return;
    ctx.save();
    if (alpha !== undefined) ctx.globalAlpha = cVal(ctx.globalAlpha * cVal(alpha, 0, 1), 0, 1);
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
    arrowHead(ctx, x2, y2, ang, head || 9, color, alpha);
  }

  function diamond(ctx, cx, cy, r, color, alpha, filled) {
    if (alpha !== undefined && alpha <= 0.004) return;
    ctx.save();
    if (alpha !== undefined) ctx.globalAlpha = cVal(ctx.globalAlpha * cVal(alpha, 0, 1), 0, 1);
    ctx.beginPath();
    ctx.moveTo(cx, cy - r); ctx.lineTo(cx + r * 0.72, cy); ctx.lineTo(cx, cy + r); ctx.lineTo(cx - r * 0.72, cy);
    ctx.closePath();
    if (filled) { ctx.fillStyle = color; ctx.fill(); }
    else { ctx.strokeStyle = color; ctx.lineWidth = 1.4; ctx.stroke(); }
    ctx.restore();
  }

  function bezierPt(p0, c1, c2, p1, t) {
    var u = 1 - t;
    return {
      x: u * u * u * p0.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * p1.x,
      y: u * u * u * p0.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * p1.y
    };
  }

  function bezierArrow(ctx, p0, c1, c2, p1, prog, color, lw, alpha, head, dash, dashOff) {
    if (prog <= 0.004 || (alpha !== undefined && alpha <= 0.004)) return;
    ctx.save();
    if (alpha !== undefined) ctx.globalAlpha = cVal(ctx.globalAlpha * cVal(alpha, 0, 1), 0, 1);
    ctx.strokeStyle = color;
    ctx.lineWidth = lw || 2;
    ctx.lineCap = 'round';
    if (dash && ctx.setLineDash) { try { ctx.setLineDash(dash); ctx.lineDashOffset = dashOff || 0; } catch (e) {} }
    ctx.beginPath();
    var N = 40, last = null, prev = null;
    for (var i = 0; i <= N; i++) {
      var t = (i / N) * cVal(prog, 0, 1);
      var pt = bezierPt(p0, c1, c2, p1, t);
      if (i === 0) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y);
      prev = last; last = pt;
    }
    ctx.stroke();
    ctx.restore();
    if (prev && last && head !== 0) {
      arrowHead(ctx, last.x, last.y, Math.atan2(last.y - prev.y, last.x - prev.x), head || 10, color, alpha);
    }
  }

  /* 枠の高さを自動算出し、文字のはみ出し・重なりを防ぐ引用ボックス */
  function drawQuoteBox(ctx, lines, x, y, w, opts) {
    opts = opts || {};
    var a = (opts.alpha === undefined) ? 1 : opts.alpha;
    if (a <= 0.004 || !lines || !lines.length) return 0;
    var size = opts.size || fNote();
    var font = opts.font || _TITLE_FONT;
    var lineH = opts.lineH || Math.round(size * 1.56);
    var padX = opts.padX || 26;
    var padY = opts.padY || 14;
    var barColor = opts.bar || G;
    var textColor = opts.color || INK;
    var bgColor = opts.bg || 'rgba(16,28,52,0.72)';
    var border = opts.border;
    var boxH = padY * 2 + (lines.length - 1) * lineH + size;
    rectFill(ctx, x, y, w, boxH, bgColor, a, opts.radius || 5);
    if (border) rectStroke(ctx, x, y, w, boxH, border, 1.1, a * 0.65, opts.radius || 5);
    if (barColor) rectFill(ctx, x, y, 4, boxH, barColor, a, 2);
    for (var i = 0; i < lines.length; i++) {
      var item = lines[i];
      if (typeof item === 'string') {
        txt(ctx, item, x + padX, y + padY + size * 0.86 + i * lineH, size, font, textColor, a, opts.align || 'left');
      } else if (item && item.t) {
        var ia = a * (item.a === undefined ? 1 : item.a);
        if (ia > 0.004) {
          txt(ctx, item.t, x + padX, y + padY + size * 0.86 + i * lineH, item.size || size, font, item.color || textColor, ia, opts.align || 'left');
        }
      }
    }
    return boxH;
  }

  /* 枠付きラベルカード（折り返し行数から高さを算出） */
  function drawCard(ctx, x, y, w, minH, title, bodyLines, accent, alpha, opts) {
    opts = opts || {};
    if (alpha <= 0.004) return minH;
    var tSize = opts.titleSize || fValue();
    var bSize = opts.bodySize || fNote();
    var lineH = opts.lineH || Math.round(bSize * 1.48);
    var padX = opts.padX || 24;
    var padY = opts.padY || 18;
    var contentH = padY * 2 + (title ? tSize + 14 : 0) + (bodyLines ? bodyLines.length * lineH : 0);
    var h = Math.max(minH || 0, contentH);
    rectFill(ctx, x, y, w, h, opts.bg || 'rgba(18,31,56,0.72)', alpha, opts.radius || 10);
    rectStroke(ctx, x, y, w, h, accent, opts.lw || 1.5, alpha * 0.88, opts.radius || 10, opts.dash);
    if (opts.bar !== false) rectFill(ctx, x, y + 10, 4, h - 20, accent, alpha * 0.9, 2);
    var ty = y + padY + tSize * 0.82;
    if (title) {
      txt(ctx, title, opts.center ? x + w / 2 : x + padX, ty, tSize, opts.titleFont || _TITLE_FONT, opts.titleColor || accent, alpha, opts.center ? 'center' : 'left');
      ty += 14 + bSize * 0.92;
    } else {
      ty = y + padY + bSize * 0.88;
    }
    if (bodyLines) {
      for (var i = 0; i < bodyLines.length; i++) {
        txt(ctx, bodyLines[i], opts.center ? x + w / 2 : x + padX, ty + i * lineH, bSize, _FONT, opts.bodyColor || INK, alpha * 0.95, opts.center ? 'center' : 'left');
      }
    }
    return h;
  }

  /* ================================================================== */
  /* 背景・ヘッダー                                                       */
  /* ================================================================== */
  var STARS = (function () {
    var a = [];
    for (var i = 0; i < 110; i++) {
      a.push({
        x: hash01(i * 3 + 1) * W,
        y: hash01(i * 3 + 2) * H,
        r: 0.6 + hash01(i * 3 + 3) * 1.45,
        ph: i * 1.19,
        kind: i % 7
      });
    }
    return a;
  })();

  function drawBackdrop(ctx, p, sceneNo) {
    ctx.save();
    var isMyth = sceneNo >= 5;
    var g = ctx.createLinearGradient(0, 0, 0, H);
    if (isMyth) {
      g.addColorStop(0, '#070E1F');
      g.addColorStop(0.55, '#0A1326');
      g.addColorStop(1, '#050914');
    } else {
      g.addColorStop(0, '#0C1730');
      g.addColorStop(0.5, '#0A1325');
      g.addColorStop(1, '#060B18');
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    /* 前半（思考の骨格パート）のみ極薄の設計方眼を描く */
    if (!isMyth) {
      ctx.strokeStyle = 'rgba(242,239,233,0.032)';
      ctx.lineWidth = 1;
      for (var x = 40; x < W; x += 80) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
      }
      for (var y = 0; y < H; y += 80) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
      }
    }

    /* 夜空の静かな星粒 */
    var starMaxY = isMyth ? 460 : H;
    for (var i = 0; i < STARS.length; i++) {
      var st = STARS[i];
      if (st.y > starMaxY) continue;
      var tw = isReduced() ? 0.30 : (0.18 + 0.34 * (0.5 + 0.5 * Math.sin(p * TAU * 0.9 + st.ph)));
      ctx.globalAlpha = isMyth ? tw * 1.15 : tw * 0.72;
      ctx.fillStyle = st.kind === 0 ? G_HI : (st.kind === 3 ? CYAN : '#DCE6F5');
      ctx.fillRect(st.x, st.y, st.r, st.r);
    }
    ctx.globalAlpha = 1;

    /* シーン別の淡い環境光 */
    if (sceneNo === 2) {
      glowDisc(ctx, 260, 380, 420, G, 0.055);
      glowDisc(ctx, 1080, 380, 400, CYAN, 0.055);
    } else if (sceneNo === 3) {
      glowDisc(ctx, 860, 260, 380, G, 0.06);
    } else if (sceneNo === 4) {
      glowDisc(ctx, 640, 370, 500, G, 0.05);
    } else if (sceneNo === 6 || sceneNo === 7) {
      glowDisc(ctx, 640, 180, 480, G, 0.05);
    }

    /* 四隅ビネット */
    var vg = ctx.createRadialGradient(W / 2, H / 2, 260, W / 2, H / 2, 790);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(2,5,12,0.58)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  function drawHeader(ctx, sceneNo, stepTitle) {
    var t = SCENE_TITLES[sceneNo - 1] || '';
    txt(ctx, 'SCENE ' + sceneNo + ' / 07', 46, 26, fAxis(), _FONT, G, 0.96, 'left');
    txt(ctx, t, 186, 26, fAxis(), _FONT, LIGHT, 0.92, 'left');
    /* 7連ひし形のシーン進捗。共有プレイヤーの全画面ボタン（#stageFsBtn, 右上 42px 円形）は
       Canvas が縮小表示されるモバイルほど相対的に右上領域が広がるため、
       右端から余裕を取り左寄り（右端 x=1000 / 右余白 280px 以上）に配置する */
    for (var i = 0; i < 7; i++) {
      var dx = 934 + i * 11;
      diamond(ctx, dx, 21, 4.2, i === sceneNo - 1 ? G : '#51617F', i === sceneNo - 1 ? 1 : 0.65, i === sceneNo - 1);
    }
    line(ctx, 30, 38, 34, 64, G, 2.6, 0.92);
    txt(ctx, stepTitle, 46, 62, fTitle(), _TITLE_FONT, INK, 0.97, 'left');
    line(ctx, 44, 79, 1236, 79, 'rgba(242,239,233,0.16)', 1, 1);
    line(ctx, 44, 79, 184, 79, G, 1.5, 0.72);
  }

  /* ================================================================== */
  /* 共有アート：三階建ての家（前作 01-kierkegaard.js と呼応）            */
  /* ================================================================== */
  function houseGeom(cx, baseY, w, h) {
    var hb = h * 0.25, h1 = h * 0.26, h2 = h * 0.26, hr = h * 0.23;
    var gy = baseY - hb;
    var f1t = gy - h1;
    var f2t = f1t - h2;
    var apexY = f2t - hr;
    return {
      cx: cx, w: w, h: h, baseY: baseY, hb: hb, h1: h1, h2: h2, hr: hr,
      gy: gy, left: cx - w / 2, right: cx + w / 2,
      bl: cx - w * 0.45, br: cx + w * 0.45,
      f1t: f1t, f1b: gy, f2t: f2t, f2b: f1t, apexY: apexY,
      f1c: (f1t + gy) / 2, f2c: (f2t + f1t) / 2, bc: (gy + baseY) / 2
    };
  }

  function drawHouseSection(ctx, cx, baseY, w, h, lights, alpha, opts) {
    opts = opts || {};
    var g = houseGeom(cx, baseY, w, h);
    if (alpha <= 0.004) return g;
    var lc = opts.line || G;
    var lb = lights.b || 0, l1 = lights.f1 || 0, l2 = lights.f2 || 0;
    ctx.save();
    ctx.globalAlpha = cVal(ctx.globalAlpha * alpha, 0, 1);

    var fillFloor = function (x0, x1, y0, y1, l, rgb) {
      if (l <= 0.004) return;
      var gr = ctx.createLinearGradient(0, y0, 0, y1);
      gr.addColorStop(0, 'rgba(' + rgb + ',' + (0.28 * l).toFixed(3) + ')');
      gr.addColorStop(1, 'rgba(' + rgb + ',' + (0.07 * l).toFixed(3) + ')');
      ctx.fillStyle = gr;
      ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    };
    fillFloor(g.bl, g.br, g.gy, g.baseY, lb, '232,168,85');
    fillFloor(g.left, g.right, g.f1t, g.f1b, l1, '154,169,196');
    fillFloor(g.left, g.right, g.f2t, g.f2b, l2, '230,196,120');

    var drawWindows = function (x0, x1, y0, y1, l) {
      var n = 3;
      var ww = Math.min(28, (x1 - x0) * 0.14);
      var wh = (y1 - y0) * 0.42;
      var span = (x1 - x0) * 0.56;
      var startX = (x0 + x1) / 2 - span / 2;
      for (var i = 0; i < n; i++) {
        var wx = startX + (span / (n - 1)) * i - ww / 2;
        var wy = (y0 + y1) / 2 - wh / 2;
        ctx.fillStyle = l > 0.04 ? ('rgba(245,222,160,' + (0.16 + 0.68 * l).toFixed(3) + ')') : 'rgba(8,14,28,0.78)';
        ctx.fillRect(wx, wy, ww, wh);
        ctx.strokeStyle = lc; ctx.lineWidth = 1.15;
        ctx.strokeRect(wx, wy, ww, wh);
        ctx.beginPath();
        ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh);
        ctx.moveTo(wx, wy + wh / 2); ctx.lineTo(wx + ww, wy + wh / 2);
        ctx.stroke();
      }
    };
    drawWindows(g.bl, g.br, g.gy, g.baseY, lb);
    drawWindows(g.left, g.right, g.f1t, g.f1b, l1);
    drawWindows(g.left, g.right, g.f2t, g.f2b, l2);

    /* 地面線とハッチ */
    ctx.strokeStyle = lc; ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.85, g.gy); ctx.lineTo(g.bl, g.gy);
    ctx.moveTo(g.br, g.gy); ctx.lineTo(cx + w * 0.85, g.gy);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(154,169,196,0.45)'; ctx.lineWidth = 1;
    var gx;
    for (gx = cx - w * 0.82; gx < g.bl - 6; gx += 14) {
      ctx.beginPath(); ctx.moveTo(gx, g.gy + 2); ctx.lineTo(gx - 7, g.gy + 12); ctx.stroke();
    }
    for (gx = g.br + 10; gx < cx + w * 0.82; gx += 14) {
      ctx.beginPath(); ctx.moveTo(gx, g.gy + 2); ctx.lineTo(gx - 7, g.gy + 12); ctx.stroke();
    }

    /* 外壁・床スラブ */
    ctx.strokeStyle = lc; ctx.lineWidth = 2;
    ctx.strokeRect(g.left, g.f2t, g.right - g.left, g.gy - g.f2t);
    ctx.strokeRect(g.bl, g.gy, g.br - g.bl, g.baseY - g.gy);
    ctx.beginPath();
    ctx.moveTo(g.left, g.f1t); ctx.lineTo(g.right, g.f1t);
    ctx.moveTo(g.left, g.f2t); ctx.lineTo(g.right, g.f2t);
    ctx.stroke();

    /* 屋根と銅版画ハッチ */
    ctx.beginPath();
    ctx.moveTo(g.left - 12, g.f2t); ctx.lineTo(cx, g.apexY); ctx.lineTo(g.right + 12, g.f2t);
    ctx.closePath(); ctx.stroke();
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(g.left - 12, g.f2t); ctx.lineTo(cx, g.apexY); ctx.lineTo(g.right + 12, g.f2t);
    ctx.closePath(); ctx.clip();
    ctx.strokeStyle = 'rgba(217,180,100,0.32)'; ctx.lineWidth = 1;
    for (var hx = g.left - 36; hx < g.right + 56; hx += 12) {
      ctx.beginPath(); ctx.moveTo(hx, g.f2t + 2); ctx.lineTo(hx + (g.f2t - g.apexY) * 0.78, g.apexY); ctx.stroke();
    }
    ctx.restore();

    /* 外壁ハッチ */
    ctx.strokeStyle = 'rgba(217,180,100,0.24)'; ctx.lineWidth = 1;
    for (var wy2 = g.f2t + 8; wy2 < g.gy - 6; wy2 += 10) {
      ctx.beginPath(); ctx.moveTo(g.left + 2, wy2); ctx.lineTo(g.left + 8, wy2 - 6); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(g.right - 2, wy2); ctx.lineTo(g.right - 8, wy2 - 6); ctx.stroke();
    }

    /* 寸法線 */
    ctx.strokeStyle = 'rgba(154,169,196,0.42)'; ctx.lineWidth = 1;
    if (ctx.setLineDash) ctx.setLineDash([3, 5]);
    ctx.beginPath(); ctx.moveTo(g.left - 22, g.f2t); ctx.lineTo(g.left - 22, g.baseY); ctx.stroke();
    if (ctx.setLineDash) ctx.setLineDash([]);
    var ticks = [g.f2t, g.f1t, g.gy, g.baseY];
    for (var ti = 0; ti < ticks.length; ti++) {
      ctx.beginPath(); ctx.moveTo(g.left - 28, ticks[ti]); ctx.lineTo(g.left - 16, ticks[ti]); ctx.stroke();
    }

    /* 煙突 */
    ctx.strokeStyle = lc; ctx.lineWidth = 1.5;
    ctx.strokeRect(cx + w * 0.22, g.apexY + g.hr * 0.28, Math.max(10, w * 0.05), g.hr * 0.42);
    ctx.restore();
    return g;
  }

  /* ================================================================== */
  /* 共有アート：冥界の斜面・多面体巨岩・シーシュポス                      */
  /* ================================================================== */
  var ROCK_POLY = [
    [-0.98, -0.14], [-0.82, -0.64], [-0.30, -0.95], [0.28, -0.92],
    [0.78, -0.58], [0.98, -0.06], [0.84, 0.50], [0.42, 0.86],
    [-0.18, 0.94], [-0.72, 0.72], [-0.94, 0.34]
  ];
  var ROCK_FACETS = [
    { idx: [0, 1, 2, 10], shade: 0.08 },
    { idx: [2, 3, 4, 5], shade: -0.04 },
    { idx: [5, 6, 7, 8], shade: -0.22 },
    { idx: [8, 9, 10, 0], shade: -0.14 }
  ];
  var ROCK_VEINS = [
    [[-0.30, -0.95], [-0.14, -0.30], [0.16, 0.14], [0.42, 0.86]],
    [[-0.82, -0.64], [-0.14, -0.30], [0.56, -0.26], [0.98, -0.06]],
    [[-0.94, 0.34], [-0.36, 0.18], [0.16, 0.14], [0.84, 0.50]],
    [[-0.36, 0.18], [-0.18, 0.94]]
  ];

  function drawBoulder(ctx, cx, cy, r, rot, opts) {
    opts = opts || {};
    var a = (opts.alpha === undefined) ? 1 : opts.alpha;
    if (a <= 0.004 || r <= 1) return;
    var warmth = cVal(opts.warmth || 0, 0, 1);
    var sparkles = cVal(opts.sparkles || 0, 0, 1);
    var pAnim = opts.p || 0;

    if (warmth > 0.02) {
      glowDisc(ctx, cx, cy, r * (1.8 + warmth * 0.6), G, 0.24 * warmth * a);
    }

    ctx.save();
    ctx.globalAlpha = cVal(ctx.globalAlpha * a, 0, 1);
    ctx.translate(cx, cy);
    ctx.rotate(rot || 0);

    var makePath = function (pts) {
      ctx.beginPath();
      for (var i = 0; i < pts.length; i++) {
        var px = pts[i][0] * r, py = pts[i][1] * r;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };

    /* ベース本体グラデーション */
    var baseTop = mixColor('#3B4B69', '#8A7140', warmth * 0.65);
    var baseBot = mixColor('#131D30', '#382C18', warmth * 0.55);
    var gr = ctx.createLinearGradient(-r * 0.7, -r * 0.85, r * 0.8, r * 0.9);
    gr.addColorStop(0, baseTop);
    gr.addColorStop(0.58, mixColor('#23314D', '#524226', warmth * 0.6));
    gr.addColorStop(1, baseBot);
    makePath(ROCK_POLY);
    ctx.fillStyle = gr;
    ctx.fill();

    /* ファセット陰影 */
    for (var fi = 0; fi < ROCK_FACETS.length; fi++) {
      var f = ROCK_FACETS[fi];
      ctx.beginPath();
      for (var k = 0; k < f.idx.length; k++) {
        var v = ROCK_POLY[f.idx[k]];
        if (k === 0) ctx.moveTo(v[0] * r, v[1] * r); else ctx.lineTo(v[0] * r, v[1] * r);
      }
      ctx.closePath();
      if (f.shade > 0) {
        ctx.fillStyle = warmth > 0.05 ? rgbaStr(G_HI, f.shade * 0.9 + warmth * 0.14) : rgbaStr('#DCE6F5', f.shade * 1.1);
      } else {
        ctx.fillStyle = 'rgba(5,9,20,' + (-f.shade * 1.4).toFixed(3) + ')';
      }
      ctx.fill();
    }

    /* 内部結晶線（warmth が上がると古金色に灯る） */
    var veinCol = mixColor('#6F82A6', G_HI, warmth);
    ctx.strokeStyle = veinCol;
    ctx.lineWidth = lVal(1.2, 2.0, warmth);
    ctx.globalAlpha = cVal(a * lVal(0.42, 0.95, warmth), 0, 1);
    for (var vi = 0; vi < ROCK_VEINS.length; vi++) {
      var ln = ROCK_VEINS[vi];
      ctx.beginPath();
      for (var j = 0; j < ln.length; j++) {
        if (j === 0) ctx.moveTo(ln[j][0] * r, ln[j][1] * r);
        else ctx.lineTo(ln[j][0] * r, ln[j][1] * r);
      }
      ctx.stroke();
    }

    /* 外周リムライト */
    makePath(ROCK_POLY);
    ctx.strokeStyle = mixColor(LIGHT, G_HI, warmth);
    ctx.lineWidth = lVal(2.0, 2.8, warmth);
    ctx.globalAlpha = cVal(a * lVal(0.86, 1, warmth), 0, 1);
    ctx.stroke();

    /* 岩肌の鉱物粒子きらめき（Scene 7 用） */
    if (sparkles > 0.01) {
      for (var si = 0; si < 34; si++) {
        var ang = hash01(si * 5 + 1) * TAU;
        var rad = Math.sqrt(hash01(si * 5 + 2)) * 0.80 * r;
        var sx = Math.cos(ang) * rad;
        var sy = Math.sin(ang) * rad;
        var tw = isReduced() ? 0.72 : (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(pAnim * TAU * (1.2 + (si % 3) * 0.4) + si * 1.9)));
        var col = (si % 3 === 0) ? G_HI : ((si % 3 === 1) ? INK : CYAN);
        ctx.fillStyle = col;
        ctx.globalAlpha = cVal(a * sparkles * tw, 0, 1);
        var sr = 1.1 + hash01(si * 5 + 3) * 1.9;
        ctx.beginPath(); ctx.arc(sx, sy, sr, 0, TAU); ctx.fill();
      }
    }
    ctx.restore();
  }

  /* 緻密な線画シルエットのシーシュポス（原点 = 足元の中心） */
  function drawSisyphus(ctx, x, y, sc, pose, alpha, opts) {
    opts = opts || {};
    if (alpha <= 0.004) return;
    var face = (opts.face === undefined) ? 1 : opts.face; /* 1: 右向き, -1: 左向き */
    var phase = opts.phase || 0;
    var col = opts.color || INK;
    var lineCol = opts.edge || G;
    var headPitch = opts.headPitch || 0;
    var lean = opts.lean || 0;

    ctx.save();
    ctx.globalAlpha = cVal(ctx.globalAlpha * alpha, 0, 1);
    ctx.translate(x, y);
    ctx.scale(sc * face, sc);

    var joints;
    if (pose === 'push') {
      /* 急斜面で肩と頬を岩に押し当て全身で踏ん張る（両足を斜面ラインへ接地） */
      var strain = isReduced() ? 0 : Math.sin(phase * TAU * 2) * 1.4;
      joints = {
        backFoot: [-28, 12],
        frontFoot: [2, 1],
        backKnee: [-10, -21 + strain * 0.3],
        frontKnee: [14, -30 - strain * 0.3],
        hip: [-2, -50 + strain * 0.4],
        shoulder: [32, -80 + strain * 0.5],
        head: [46, -93 + strain * 0.6],
        elbowA: [48, -74],
        handA: [64, -82],
        elbowB: [45, -62],
        handB: [62, -60]
      };
    } else if (pose === 'walkDown') {
      var sw = Math.sin(phase * TAU) * 14;
      var lift = Math.max(0, Math.cos(phase * TAU)) * 4;
      var lift2 = Math.max(0, -Math.cos(phase * TAU)) * 4;
      joints = {
        backFoot: [-sw, -lift2],
        frontFoot: [sw, -lift],
        backKnee: [-sw * 0.45 + 3, -24 - lift2 * 0.5],
        frontKnee: [sw * 0.45 + 4, -24 - lift * 0.5],
        hip: [0, -48 + Math.abs(Math.sin(phase * TAU)) * 1.8],
        shoulder: [4 + lean * 8, -82],
        head: [6 + lean * 10, -98 + headPitch * 4],
        elbowA: [12 - sw * 0.4, -64],
        handA: [16 - sw * 0.6, -46],
        elbowB: [-4 + sw * 0.4, -64],
        handB: [-6 + sw * 0.6, -46]
      };
    } else if (pose === 'reach') {
      var t = cVal(opts.reach || 0, 0, 1);
      joints = {
        backFoot: [-12 - 6 * t, 0],
        frontFoot: [10 + 10 * t, 0],
        backKnee: [-4 - 2 * t, -25],
        frontKnee: [12 + 8 * t, -25],
        hip: [2 + 6 * t, -50 + 2 * t],
        shoulder: [4 + 18 * t, -83 + 4 * t],
        head: [6 + 21 * t, -99 + 5 * t],
        elbowA: [12 + 24 * t, -68 - 4 * t],
        handA: [14 + 40 * t, -52 - 18 * t],
        elbowB: [6 + 22 * t, -66 + 4 * t],
        handB: [10 + 38 * t, -48 - 10 * t]
      };
    } else {
      /* 'stand' 静かな直立 */
      var br = isReduced() ? 0 : Math.sin(phase * TAU) * 1.2;
      joints = {
        backFoot: [-9, 0],
        frontFoot: [9, 0],
        backKnee: [-5, -24],
        frontKnee: [6, -24],
        hip: [0, -49],
        shoulder: [2 + lean * 10, -83 + br],
        head: [4 + lean * 12, -99 + br + headPitch * 5],
        elbowA: [8 + lean * 8, -64 + br],
        handA: [10 + lean * 8, -45 + br],
        elbowB: [-6 + lean * 6, -64 + br],
        handB: [-7 + lean * 6, -45 + br]
      };
    }

    var strokeLimb = function (a, b, c, w, color) {
      ctx.strokeStyle = color;
      ctx.lineWidth = w;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.lineTo(c[0], c[1]);
      ctx.stroke();
    };

    /* 奥の手足 */
    strokeLimb(joints.hip, joints.backKnee, joints.backFoot, 8.5, rgbaStr('#0E1729', 0.96));
    strokeLimb(joints.hip, joints.backKnee, joints.backFoot, 6.2, mixColor(col, LIGHT, 0.55));
    strokeLimb(joints.shoulder, joints.elbowB, joints.handB, 6.4, mixColor(col, LIGHT, 0.55));

    /* 胴体（くさび形シルエット＋リム） */
    ctx.beginPath();
    ctx.moveTo(joints.hip[0] - 8, joints.hip[1] + 2);
    ctx.lineTo(joints.hip[0] + 9, joints.hip[1] + 2);
    ctx.lineTo(joints.shoulder[0] + 10, joints.shoulder[1] - 2);
    ctx.lineTo(joints.shoulder[0] - 11, joints.shoulder[1] + 2);
    ctx.closePath();
    ctx.fillStyle = col;
    ctx.fill();
    ctx.strokeStyle = lineCol;
    ctx.lineWidth = 1.1;
    ctx.stroke();

    /* 手前の脚 */
    strokeLimb(joints.hip, joints.frontKnee, joints.frontFoot, 7.6, col);
    /* 手前の腕 */
    strokeLimb(joints.shoulder, joints.elbowA, joints.handA, 6.2, col);
    /* 頭部 */
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(joints.head[0], joints.head[1], 9.2, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = lineCol;
    ctx.lineWidth = 1.25;
    ctx.stroke();
    /* 首 */
    ctx.strokeStyle = col;
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(joints.shoulder[0] + 1, joints.shoulder[1]);
    ctx.lineTo(joints.head[0] - 1, joints.head[1] + 6);
    ctx.stroke();

    /* ストレス線（押し上げ時） */
    if (opts.stress && opts.stress > 0.02) {
      ctx.strokeStyle = rgbaStr(CRIM, 0.85 * opts.stress);
      ctx.lineWidth = 1.8;
      for (var si = 0; si < 3; si++) {
        var angS = -2.4 + si * 0.45;
        ctx.beginPath();
        ctx.moveTo(joints.shoulder[0] + Math.cos(angS) * 14, joints.shoulder[1] + Math.sin(angS) * 14);
        ctx.lineTo(joints.shoulder[0] + Math.cos(angS) * (24 + si * 3), joints.shoulder[1] + Math.sin(angS) * (24 + si * 3));
        ctx.stroke();
      }
      for (var fi = 0; fi < 3; fi++) {
        var angF = 0.6 + fi * 0.5;
        ctx.beginPath();
        ctx.moveTo(joints.backFoot[0] - Math.cos(angF) * 8, joints.backFoot[1] + 2);
        ctx.lineTo(joints.backFoot[0] - Math.cos(angF) * 20, joints.backFoot[1] + 8 + fi * 2);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  /* 急斜面の描画（左下 f -> 右上 s） */
  function drawSlope(ctx, x0, y0, x1, y1, opts) {
    opts = opts || {};
    var a = (opts.alpha === undefined) ? 1 : opts.alpha;
    if (a <= 0.004) return;
    var ridgeCol = opts.ridge || LIGHT;
    var ridgeGlow = opts.ridgeGlow || 0;
    var sparkles = opts.sparkles || 0;
    var pAnim = opts.p || 0;
    var extendR = opts.extendR || 1280;

    ctx.save();
    ctx.globalAlpha = cVal(ctx.globalAlpha * a, 0, 1);

    /* 山体のシルエット */
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, Math.min(H, y0 + 28));
    ctx.lineTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.lineTo(x1 + 90, y1 + 42);
    ctx.lineTo(extendR, y1 + 148);
    ctx.lineTo(extendR, H);
    ctx.closePath();

    var gr = ctx.createLinearGradient(0, y1, 0, H);
    gr.addColorStop(0, '#142038');
    gr.addColorStop(0.55, '#0C1528');
    gr.addColorStop(1, '#060B16');
    ctx.fillStyle = gr;
    ctx.fill();

    /* 地層の微かな線 */
    ctx.strokeStyle = 'rgba(154,169,196,0.12)';
    ctx.lineWidth = 1.1;
    for (var li = 1; li <= 4; li++) {
      var dy = li * 42;
      ctx.beginPath();
      ctx.moveTo(x0 - 60, y0 + dy);
      ctx.lineTo(x1 + 20, y1 + dy * 0.9);
      ctx.lineTo(extendR, y1 + dy * 0.9 + 110);
      ctx.stroke();
    }

    /* 稜線ハイライト */
    if (ridgeGlow > 0.02) {
      ctx.strokeStyle = rgbaStr(G, 0.32 * ridgeGlow);
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    }
    ctx.strokeStyle = ridgeCol;
    ctx.lineWidth = opts.ridgeW || 2.4;
    ctx.beginPath();
    ctx.moveTo(0, Math.min(H, y0 + 28));
    ctx.lineTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.lineTo(x1 + 90, y1 + 42);
    ctx.lineTo(extendR, y1 + 148);
    ctx.stroke();

    /* 山肌の鉱物きらめき（Scene 7 用） */
    if (sparkles > 0.01) {
      for (var si = 0; si < 72; si++) {
        var u = hash01(si * 7 + 11);
        var sx = lVal(40, W - 40, u);
        var topY = sx < x0 ? lVal(Math.min(H, y0 + 28), y0, sx / Math.max(1, x0))
          : (sx <= x1 ? lVal(y0, y1, (sx - x0) / Math.max(1, x1 - x0))
            : lVal(y1, y1 + 148, (sx - x1) / Math.max(1, extendR - x1)));
        var sy = topY + 10 + hash01(si * 7 + 12) * Math.max(12, H - topY - 24);
        var tw = isReduced() ? 0.65 : (0.28 + 0.72 * (0.5 + 0.5 * Math.sin(pAnim * TAU * (0.9 + (si % 4) * 0.35) + si * 2.1)));
        ctx.fillStyle = (si % 4 === 0) ? G_HI : ((si % 4 === 1) ? CYAN : INK);
        ctx.globalAlpha = cVal(a * sparkles * tw * 0.9, 0, 1);
        var sr = 0.9 + hash01(si * 7 + 13) * 1.8;
        ctx.fillRect(sx - sr / 2, sy - sr / 2, sr, sr);
      }
    }
    ctx.restore();
  }

  /* ================================================================== */
  /* Scene 1：舞台装置が崩れるとき（シーシュポス・岩はまだ一切出さない）  */
  /* ================================================================== */
  function drawRoutineIcon(ctx, type, cx, cy, col, alpha) {
    if (alpha <= 0.004) return;
    ctx.save();
    ctx.globalAlpha = cVal(ctx.globalAlpha * alpha, 0, 1);
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.9;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (type === 'wake') {
      /* 昇る太陽と地平線 */
      ctx.beginPath(); ctx.moveTo(cx - 14, cy + 6); ctx.lineTo(cx + 14, cy + 6); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy + 6, 7.5, PI, 0); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx, cy - 6); ctx.lineTo(cx, cy - 11); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx - 9, cy - 2); ctx.lineTo(cx - 12, cy - 6); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + 9, cy - 2); ctx.lineTo(cx + 12, cy - 6); ctx.stroke();
    } else if (type === 'move') {
      /* 電車・車輪 */
      roundRectPath(ctx, cx - 10, cy - 10, 20, 17, 4); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx - 7, cy - 2); ctx.lineTo(cx + 7, cy - 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx - 6, cy + 10); ctx.lineTo(cx - 3, cy + 7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + 6, cy + 10); ctx.lineTo(cx + 3, cy + 7); ctx.stroke();
    } else if (type === 'work') {
      /* 窓の並ぶ建物 */
      ctx.strokeRect(cx - 11, cy - 11, 22, 22);
      ctx.beginPath();
      ctx.moveTo(cx - 4, cy - 5); ctx.lineTo(cx - 4, cy + 5);
      ctx.moveTo(cx + 4, cy - 5); ctx.lineTo(cx + 4, cy + 5);
      ctx.moveTo(cx - 7, cy); ctx.lineTo(cx + 7, cy);
      ctx.stroke();
    } else if (type === 'meal') {
      /* 椀と湯気 */
      ctx.beginPath(); ctx.arc(cx, cy + 2, 10, 0, PI); ctx.closePath(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx - 4, cy - 3); ctx.lineTo(cx - 4, cy - 9); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + 4, cy - 3); ctx.lineTo(cx + 4, cy - 9); ctx.stroke();
    } else if (type === 'sleep') {
      /* 三日月 */
      ctx.beginPath();
      ctx.arc(cx + 2, cy, 10, 0.35 * PI, 1.65 * PI);
      ctx.arc(cx + 6, cy - 2, 7.5, 1.55 * PI, 0.45 * PI, true);
      ctx.closePath();
      ctx.stroke();
    }
    ctx.restore();
  }

  function d_sp1_rhythm(ctx, p) {
    drawHeader(ctx, 1, '繰り返される日常のリズム');
    var cx = 640, cy = 368, R = 178;

    /* 細く端正な銀青の円環と時計目盛り */
    var ringA = Cue(p, 0.0, 0.04);
    ring(ctx, cx, cy, R, rgbaStr(LIGHT, 0.42), 1.6, ringA);
    ring(ctx, cx, cy, R - 20, rgbaStr(LIGHT, 0.16), 1.0, ringA, [4, 8]);
    for (var ti = 0; ti < 60; ti++) {
      var ta = -PI / 2 + ti * TAU / 60;
      var maj = (ti % 12 === 0);
      line(ctx,
        cx + Math.cos(ta) * (R - (maj ? 12 : 6)),
        cy + Math.sin(ta) * (R - (maj ? 12 : 6)),
        cx + Math.cos(ta) * (R + (maj ? 6 : 2)),
        cy + Math.sin(ta) * (R + (maj ? 6 : 2)),
        maj ? rgbaStr(LIGHT, 0.7) : rgbaStr(LIGHT, 0.28),
        maj ? 1.8 : 1.0, ringA);
    }

    /* 滑らかに一定速度で周回する光点 */
    var orbitAng = -PI / 2 + p * TAU * 1.45;
    var ox = cx + Math.cos(orbitAng) * R;
    var oy = cy + Math.sin(orbitAng) * R;
    arcStroke(ctx, cx, cy, R, orbitAng - 0.55, orbitAng, CYAN, 2.8, 0.65 * ringA);
    glowDisc(ctx, ox, oy, 22, G_HI, 0.42 * ringA);
    disc(ctx, ox, oy, 5.2, G_HI, 0.98 * ringA);

    /* 5つの日常ノード（実測発話時刻順：起床0.00 / 移動0.0513 / 学校・仕事0.1607 / 食事0.2761 / 睡眠0.3781） */
    var nodes = [
      { id: 'wake', label: '起床', a: -PI / 2, p0: 0.00, lx: 0, ly: -52, align: 'center' },
      { id: 'move', label: '移動', a: -PI / 2 + TAU * 0.2, p0: 0.0513, lx: 46, ly: -4, align: 'left' },
      { id: 'work', label: '学校・仕事', a: -PI / 2 + TAU * 0.4, p0: 0.1607, lx: 44, ly: 28, align: 'left' },
      { id: 'meal', label: '食事', a: -PI / 2 + TAU * 0.6, p0: 0.2761, lx: -44, ly: 28, align: 'right' },
      { id: 'sleep', label: '睡眠', a: -PI / 2 + TAU * 0.8, p0: 0.3781, lx: -46, ly: -4, align: 'right' }
    ];
    for (var ni = 0; ni < nodes.length; ni++) {
      var nd = nodes[ni];
      var na = ni === 0 ? 1 : eo(p, nd.p0, nd.p0 + 0.05);
      if (na <= 0.004) continue;
      var nx = cx + Math.cos(nd.a) * (R + 4);
      var ny = cy + Math.sin(nd.a) * (R + 4);
      disc(ctx, nx, ny, 24, '#0E1A32', na * 0.96);
      ring(ctx, nx, ny, 24, na > 0.85 ? G : LIGHT, 1.5, na * 0.92);
      drawRoutineIcon(ctx, nd.id, nx, ny, INK, na);
      txt(ctx, nd.label, nx + nd.lx, ny + nd.ly + 6, fNote(), _FONT, INK, na * 0.96, nd.align);
    }

    /* 曜日の静かなパルス（0.5179〜0.6737：月・火・水・木・金・土） */
    var days = ['月', '火', '水', '木', '金', '土'];
    for (var di = 0; di < days.length; di++) {
      var dp0 = 0.5179 + di * 0.0312;
      var da = Cue(p, dp0, dp0 + 0.035);
      if (da <= 0.004) continue;
      var dx = 415 + di * 90;
      var dy = 636;
      var act = Math.max(0, 1 - Math.abs(p - (dp0 + 0.015)) / 0.04);
      rectFill(ctx, dx - 30, dy - 22, 60, 44, act > 0.2 ? 'rgba(217,180,100,0.18)' : 'rgba(20,34,61,0.7)', da, 22);
      rectStroke(ctx, dx - 30, dy - 22, 60, 44, act > 0.2 ? G : rgbaStr(LIGHT, 0.45), 1.3, da, 22);
      txt(ctx, days[di], dx, dy + 7, fNote(), _FONT, act > 0.2 ? G_HI : INK, da, 'center');
    }

    /* 決まったリズムの穏やかな結語（0.8129：円環内側に2行で収める） */
    var rA = Cue(p, 0.8129, 0.89);
    txt(ctx, '決まったリズムの上を、', cx, cy - 8, fNote(), _TITLE_FONT, G, rA * 0.92, 'center');
    txt(ctx, '迷わず歩く日々', cx, cy + 24, fNote(), _TITLE_FONT, G, rA * 0.92, 'center');
  }

  function d_sp1_collapse(ctx, p) {
    drawHeader(ctx, 1, '日常が揺らぐ瞬間');
    var cx = 640, cy = 376, R = 172;
    /* 0.1367（足が止まる瞬間）でピタリと急停止 */
    var stopT = 0.1367;
    var angle = p < stopT ? (-PI / 2 + p * TAU * 2.2) : (-PI / 2 + stopT * TAU * 2.2);
    var stopped = Cue(p, stopT, stopT + 0.03);
    /* 書き割りパネルの傾き（0.5349 教室・街並み / 0.6546 芝居の書き割り / 0.7228 よそよそしく） */
    var tilt = eio(p, 0.5349, 0.78);
    var gap = tilt * 124;

    /* 背後に現れる深い濃紺の奥行き */
    if (tilt > 0.01) {
      var bgDepth = ctx.createRadialGradient(cx, cy, 12, cx, cy, 360);
      bgDepth.addColorStop(0, rgbaStr(BG_DEEP, 0.98 * tilt));
      bgDepth.addColorStop(0.6, rgbaStr(G, 0.08 * tilt));
      bgDepth.addColorStop(1, 'rgba(5,9,20,0)');
      ctx.fillStyle = bgDepth;
      ctx.fillRect(cx - 420, 120, 840, 520);
      /* 奥の微細な星 */
      for (var bi = 0; bi < 14; bi++) {
        var bx = cx + (hash01(bi * 11 + 1) - 0.5) * gap * 1.9;
        var by = cy + (hash01(bi * 11 + 2) - 0.5) * 300;
        disc(ctx, bx, by, 1.4, INK, tilt * 0.55 * (0.6 + 0.4 * pulse(p, 1.1 + bi * 0.05)));
      }
    }

    /* 左右の舞台書き割りパネル */
    var drawPanel = function (side) {
      ctx.save();
      var px = cx + side * (170 + gap * 0.5);
      var py = cy;
      ctx.translate(px, py);
      ctx.rotate(side * tilt * 0.14);
      var pw = 330, ph = 360;
      rectFill(ctx, -pw / 2, -ph / 2, pw, ph, 'rgba(18,32,58,0.86)', 0.9 - tilt * 0.18, 6);
      rectStroke(ctx, -pw / 2, -ph / 2, pw, ph, tilt > 0.1 ? rgbaStr(LIGHT, 0.55) : rgbaStr(LIGHT, 0.36), 1.4, 0.9, 6);
      /* 書き割りの窓枠・街並み風の簡潔な幾何線 */
      if (side < 0) {
        rectStroke(ctx, -110, -110, 92, 74, rgbaStr(LIGHT, 0.25), 1.2, 0.85, 3);
        rectStroke(ctx, 10, -110, 92, 74, rgbaStr(LIGHT, 0.25), 1.2, 0.85, 3);
        line(ctx, -110, -73, -18, -73, rgbaStr(LIGHT, 0.2), 1, 0.8);
        line(ctx, 10, -73, 102, -73, rgbaStr(LIGHT, 0.2), 1, 0.8);
        line(ctx, -130, 88, 120, 88, rgbaStr(LIGHT, 0.25), 1.4, 0.85);
      } else {
        rectStroke(ctx, -110, -90, 56, 178, rgbaStr(LIGHT, 0.24), 1.2, 0.85, 2);
        rectStroke(ctx, -38, -124, 68, 212, rgbaStr(LIGHT, 0.24), 1.2, 0.85, 2);
        rectStroke(ctx, 46, -64, 58, 152, rgbaStr(LIGHT, 0.24), 1.2, 0.85, 2);
        line(ctx, -130, 88, 120, 88, rgbaStr(LIGHT, 0.25), 1.4, 0.85);
      }
      /* 書き割りの斜め支柱（薄っぺらさの示唆） */
      if (tilt > 0.15) {
        line(ctx, side * pw / 2, ph / 2 - 4, side * (pw / 2 + 26), ph / 2 + 16, G, 1.3, tilt * 0.6, [4, 4]);
      }
      ctx.restore();
    };
    drawPanel(-1);
    drawPanel(1);

    /* 中央の円環（書き割りが開くと左右へ割れるように薄れる） */
    var rFade = 1 - tilt * 0.55;
    ring(ctx, cx, cy, R, rgbaStr(LIGHT, 0.42), 1.5, rFade);
    var ox = cx + Math.cos(angle) * R;
    var oy = cy + Math.sin(angle) * R;
    if (stopped > 0.02) {
      ring(ctx, ox, oy, 10 + 26 * stopped, G, 1.6, (1 - Cue(p, 0.28, 0.52)) * 0.8);
    }
    glowDisc(ctx, ox, oy, 22, stopped > 0.5 ? G : CYAN, 0.45 * rFade);
    disc(ctx, ox, oy, 5.8, stopped > 0.5 ? G_HI : INK, 0.96 * rFade);

    /* 中央に静かに浮かぶ古金色の「なぜ？」（0.2543 発話開始まで未描画） */
    var whyA = Cue(p, 0.2543, 0.34);
    if (whyA > 0.004) {
      glowDisc(ctx, cx, cy, 90, G, 0.14 * whyA);
      txt(ctx, 'なぜ？', cx, cy + 16, 48, _TITLE_FONT, G_HI, whyA, 'center');
    }

    /* 問いかけの短い字幕的ライン（0.3178） */
    var qA = Cue(p, 0.3178, 0.40);
    txt(ctx, '何のために、これを繰り返しているんだろう？', cx, 616, fValue(), _TITLE_FONT, INK, qA * 0.92, 'center');
    /* 書き割りラベル（0.6546） */
    var kA = Cue(p, 0.6546, 0.72);
    txt(ctx, '薄っぺらな芝居の「書き割り」のように見える瞬間', cx, 658, fNote(), _FONT, LIGHT, kA * 0.95, 'center');
  }

  function d_sp1_camus(ctx, p) {
    drawHeader(ctx, 1, 'アルベール・カミュという問い');

    /* 左：傾いた舞台フレーム（前ステップから継続） */
    var fA = Cue(p, 0.0, 0.08);
    ctx.save();
    ctx.translate(226, 372);
    ctx.rotate(-0.08);
    rectFill(ctx, -110, -162, 220, 324, 'rgba(18,32,58,0.75)', fA, 6);
    rectStroke(ctx, -110, -162, 220, 324, rgbaStr(LIGHT, 0.5), 1.4, fA, 6);
    ctx.rotate(0.16);
    rectStroke(ctx, -68, -120, 180, 240, rgbaStr(G, 0.42), 1.3, fA * 0.85, 4);
    ctx.restore();
    /* 小さな「なぜ？」は 0.3563 以降に静かに灯る */
    var qMarkA = Cue(p, 0.3563, 0.43);
    txt(ctx, 'なぜ？', 240, 382, 34, _TITLE_FONT, G, qMarkA * (0.75 + 0.25 * pulse(p, 1.3)), 'center');

    /* 哲学者名（0.0876） */
    var nA = Cue(p, 0.0876, 0.16);
    txt(ctx, 'アルベール・カミュ', 420, 168, fTitle(), _TITLE_FONT, INK, nA, 'left');
    txt(ctx, '20世紀フランスの哲学者・作家', 420, 200, fNote(), _FONT, LIGHT, nA * 0.9, 'left');

    /* 原典引用ボックス（0.1816 → 0.3563 → 0.4836 順） */
    var bA = Cue(p, 0.1816, 0.26);
    if (bA > 0.004) {
      drawQuoteBox(ctx, [
        { t: '「舞台装置が崩れ落ちることがある。', a: bA },
        { t: '　ある日ふと『なぜ？』という問いが立ち上がり、', a: Cue(p, 0.3563, 0.44) },
        { t: '　驚きを帯びたこの疲れのなかで、すべてが始まるのだ」', a: Cue(p, 0.4836, 0.57) }
      ], 420, 248, 792, { size: fValue(), lineH: 48, padX: 30, padY: 24, alpha: bA, border: rgbaStr(G, 0.28) });
    }

    /* 書誌（0.6365 / 0.7848） */
    var yrA = Cue(p, 0.6365, 0.71);
    var bkA = Cue(p, 0.7848, 0.86);
    if (yrA > 0.004) {
      line(ctx, 420, 476, 1212, 476, rgbaStr(G, 0.32), 1, yrA);
      txt(ctx, '1942年、戦火のヨーロッパで著された哲学エッセイ', 420, 514, fNote(), _FONT, LIGHT, yrA, 'left');
    }
    if (bkA > 0.004) {
      txt(ctx, '『シーシュポスの神話』', 420, 560, fTitle(), _TITLE_FONT, G_HI, bkA, 'left');
      txt(ctx, 'Albert Camus, Le Mythe de Sisyphe (1942)', 420, 594, fAxis(), _TITLE_FONT, G, bkA * 0.9, 'left', 'alphabetic', 'italic');
    }
  }

  function d_sp1_question(ctx, p) {
    drawHeader(ctx, 1, 'この本が突きつける根本の問い');

    /* 目的の連鎖レーン（0.0426 / 0.0917 / 0.3340 で途切れて「？」） */
    var baseLineA = Cue(p, 0.0, 0.04);
    var dimTop = 1 - Cue(p, 0.5251, 0.66) * 0.45;
    line(ctx, 90, 260, 1080, 260, rgbaStr(LIGHT, 0.2), 1.4, baseLineA * dimTop, [4, 6]);

    var chain = [
      { x: 185, label: '勉強する', sub: '今日', p0: 0.0426 },
      { x: 435, label: 'いい進路へ', sub: '次の目標', p0: 0.0680 },
      { x: 695, label: 'いつか意味がある', sub: 'その先', p0: 0.0917 }
    ];
    for (var i = 0; i < chain.length; i++) {
      var ch = chain[i];
      var ca = Cue(p, ch.p0, ch.p0 + 0.06) * dimTop;
      if (ca <= 0.004) continue;
      rectFill(ctx, ch.x - 95, 224, 190, 72, 'rgba(20,34,61,0.82)', ca, 10);
      rectStroke(ctx, ch.x - 95, 224, 190, 72, rgbaStr(LIGHT, 0.62), 1.4, ca, 10);
      txt(ctx, ch.sub, ch.x, 248, fAxis(), _FONT, LIGHT, ca * 0.9, 'center');
      txt(ctx, ch.label, ch.x, 278, fNote(), _FONT, INK, ca, 'center');
      if (i < chain.length - 1) {
        arrow(ctx, ch.x + 100, 260, chain[i + 1].x - 102, 260, LIGHT, 1.8, ca, 9);
      }
    }

    /* 右端：深い闇で途切れ「？」に変わる（0.2650 / 0.3340） */
    var endA = Cue(p, 0.2650, 0.35) * dimTop;
    if (endA > 0.004) {
      arrow(ctx, 795, 260, 916, 260, LIGHT, 1.8, endA, 8, [5, 5]);
      glowDisc(ctx, 1030, 260, 92, BG_DEEP, 0.9 * endA);
      ring(ctx, 1030, 260, 48, rgbaStr(G, 0.68), 1.8, endA, [5, 6]);
      txt(ctx, '？', 1030, 278, 52, _TITLE_FONT, G_HI, endA, 'center');
      txt(ctx, '人生そのものの意味は？', 1030, 344, fNote(), _FONT, LIGHT, Cue(p, 0.3340, 0.42) * dimTop, 'center');
    }

    /* 古金罫線に挟まれた中心命題（0.6787 / 0.7163 / 0.8609） */
    var ruleA = Cue(p, 0.5640, 0.66);
    if (ruleA > 0.004) {
      var rw = lVal(0, 1040, eo(p, 0.5640, 0.68));
      line(ctx, 640 - rw / 2, 424, 640 + rw / 2, 424, G, 1.8, ruleA);
      line(ctx, 640 - rw / 2, 588, 640 + rw / 2, 588, G, 1.8, ruleA);
      diamond(ctx, 640, 424, 5.5, G_HI, ruleA, true);
      diamond(ctx, 640, 588, 5.5, G_HI, ruleA, true);
    }
    var m1A = Cue(p, 0.7163, 0.80);
    var m2A = Cue(p, 0.8609, 0.93);
    txt(ctx, '最初から用意された究極の意味がないとしても、', 640, 486, fTitle(), _TITLE_FONT, INK, m1A, 'center');
    txt(ctx, 'それでも、この人生は生きるに値するか？', 640, 542, 31, _TITLE_FONT, G_HI, m2A, 'center');
  }

  /* ================================================================== */
  /* Scene 2：「不条理」の正体                                            */
  /* ================================================================== */
  function d_sp2_word(ctx, p) {
    drawHeader(ctx, 2, '言葉の整理――ふたつの「不条理」');

    /* 中央の上部キーワード（0.0940） */
    var kwA = Cue(p, 0.0940, 0.17);
    if (kwA > 0.004) {
      rectFill(ctx, 510, 126, 260, 58, 'rgba(217,180,100,0.12)', kwA, 29);
      rectStroke(ctx, 510, 126, 260, 58, G, 1.6, kwA, 29);
      txt(ctx, '「不条理」', 640, 165, fTitle(), _TITLE_FONT, G_HI, kwA, 'center');
    }

    /* 枠の待機表示（0.1933） */
    var frameA = Cue(p, 0.1933, 0.28);
    if (frameA > 0.004) {
      rectStroke(ctx, 84, 244, 490, 320, rgbaStr(LIGHT, 0.28), 1.3, frameA, 12, [6, 6]);
      rectStroke(ctx, 706, 244, 490, 320, rgbaStr(G, 0.28), 1.3, frameA, 12, [6, 6]);
    }

    /* 左パネル：日常語（0.3504 / 0.4752） */
    var lA = Cue(p, 0.3504, 0.44);
    if (lA > 0.004) {
      drawCard(ctx, 84, 244, 490, 320, 'ふだんの言葉の「不条理」', [
        '＝ 理不尽な目にあう',
        '＝ 納得のいかないひどい扱い',
        '',
        '（日常会話での使い方）'
      ], LIGHT, lA, { titleSize: fValue(), bodySize: fNote(), lineH: 38, padX: 34, padY: 44, bg: 'rgba(18,30,52,0.82)' });
    }

    /* 右パネル：カミュの哲学語（0.7137 / 0.7791） */
    var rA = Cue(p, 0.7137, 0.80);
    if (rA > 0.004) {
      drawCard(ctx, 706, 244, 490, 320, 'カミュの言う「不条理」', [
        '日常の「理不尽」とは別の概念',
        '',
        '人間と世界の関係に宿る',
        'ある張りつめた状態'
      ], G, rA, { titleSize: fValue(), bodySize: fNote(), lineH: 38, padX: 34, padY: 44, bg: 'rgba(26,35,58,0.85)' });
    }

    /* 中央 ≠（0.8950） */
    var neA = Cue(p, 0.8950, 0.95);
    if (neA > 0.004) {
      glowDisc(ctx, 640, 404, 46, CRIM, 0.16 * neA);
      disc(ctx, 640, 404, 34, BG_DEEP, 0.96 * neA);
      ring(ctx, 640, 404, 34, CRIM, 1.8, neA);
      txt(ctx, '≠', 640, 418, 40, _TITLE_FONT, CRIM, neA, 'center');
      txt(ctx, 'まったく別の意味', 640, 622, fValue(), _TITLE_FONT, INK, neA * 0.94, 'center');
    }
  }

  function d_sp2_silence(ctx, p) {
    drawHeader(ctx, 2, '意味を求める心と、答えない世界');
    var srcX = 240, srcY = 392;
    var wallX = 960;

    /* 左：温かい古金波紋の光源（0.0439 / 0.1583） */
    var hA = Cue(p, 0.0439, 0.13);
    if (hA > 0.004) {
      glowDisc(ctx, srcX, srcY, 130, G, 0.20 * hA);
      disc(ctx, srcX, srcY, 18, G_HI, hA);
      ring(ctx, srcX, srcY, 32, G, 1.5, hA * 0.72);
      txt(ctx, '人間の心', srcX, 232, fValue(), _TITLE_FONT, G_HI, hA, 'center');
      txt(ctx, '「はっきりした理由が知りたい」', srcX, 534, fNote(), _FONT, INK, hA * 0.95, 'center');
      txt(ctx, '「生きる意味を確かめて安心したい」', srcX, 568, fNote(), _FONT, LIGHT, Cue(p, 0.1583, 0.24), 'center');

      /* 問いかけの波紋が右へ進む（壁より手前・上下余白の内側でクリップ） */
      var wallActive = Cue(p, 0.3858, 0.48);
      ctx.save();
      ctx.beginPath();
      ctx.rect(80, 128, wallX - 80, 482);
      ctx.clip();
      for (var wi = 0; wi < 6; wi++) {
        var ph = ((p * 2.2) + wi / 6) % 1;
        if (isReduced()) ph = (wi + 0.5) / 6;
        var rad = 36 + ph * (wallX - srcX + 30);
        var wa = Math.sin(ph * PI) * 0.72 * hA;
        /* 壁に達したら音もなく吸い込まれて消える */
        if (wallActive > 0.2 && srcX + rad > wallX) {
          var over = (srcX + rad - wallX) / 40;
          wa *= Math.max(0, 1 - over * wallActive);
        }
        arcStroke(ctx, srcX, srcY, rad, -0.52, 0.52, G, 2.0, wa);
      }
      ctx.restore();
    }

    /* 右：冷たい銀青の垂直な壁・星空の深淵（0.3858 / 0.4506） */
    var wA = Cue(p, 0.3858, 0.48);
    if (wA > 0.004) {
      var gr = ctx.createLinearGradient(wallX, 0, W, 0);
      gr.addColorStop(0, rgbaStr('#0E1B33', 0.92 * wA));
      gr.addColorStop(1, rgbaStr(BG_DEEP, 0.98 * wA));
      ctx.fillStyle = gr;
      ctx.fillRect(wallX, 130, W - wallX - 44, 480);
      /* 冷たい星々 */
      for (var si = 0; si < 26; si++) {
        var sx = wallX + 18 + hash01(si * 9 + 1) * (W - wallX - 80);
        var sy = 152 + hash01(si * 9 + 2) * 436;
        disc(ctx, sx, sy, 0.9 + hash01(si * 9 + 3) * 1.4, si % 3 === 0 ? CYAN : '#DCE6F5', wA * 0.65);
      }
      line(ctx, wallX, 130, wallX, 610, LIGHT, 3.0, wA * 0.92);
      line(ctx, wallX + 2, 130, wallX + 2, 610, CYAN, 1.0, wA * 0.45);
      txt(ctx, '宇宙・自然の世界', wallX + 136, 232, fValue(), _TITLE_FONT, LIGHT, wA, 'center');
      txt(ctx, '何も答えない', wallX + 136, 534, fNote(), _FONT, CYAN, Cue(p, 0.6817, 0.76), 'center');
      txt(ctx, 'ただ静かな沈黙', wallX + 136, 568, fNote(), _FONT, LIGHT, Cue(p, 0.8918, 0.95), 'center');
    }

    /* 下部補足（0.7627） */
    txt(ctx, '意地悪で隠しているのではない ―― どこまでも静かに沈黙しているだけ', 640, 668, fNote(), _TITLE_FONT, LIGHT, Cue(p, 0.7627, 0.84) * 0.92, 'center');
  }

  function d_sp2_relation(ctx, p) {
    drawHeader(ctx, 2, '「不条理」が宿る場所');
    var lx = 260, rx = 1020, cy = 330;

    /* ケース比較のフェード係数 */
    var caseA = Cue(p, 0.2760, 0.36) * (1 - Cue(p, 0.4242, 0.48));
    var caseB = Cue(p, 0.4242, 0.50) * (1 - Cue(p, 0.60, 0.65));
    var climax = Cue(p, 0.6280, 0.72);
    var cord = Cue(p, 0.7524, 0.84);

    /* 左ノード：人間の叫び */
    var leftOn = 1 - caseA * 0.78;
    glowDisc(ctx, lx, cy, 88, G, 0.16 * leftOn);
    disc(ctx, lx, cy, 34, rgbaStr(G, 0.18 + 0.12 * climax), leftOn);
    ring(ctx, lx, cy, 34, G, 2.2, leftOn);
    txt(ctx, '人間の問い', lx, cy + 88, fValue(), _TITLE_FONT, G_HI, leftOn, 'center');
    if (climax > 0.02) {
      txt(ctx, '「意味を求める叫び」', lx, cy + 122, fNote(), _FONT, INK, climax, 'center');
    }

    /* 右ノード：世界の沈黙 */
    glowDisc(ctx, rx, cy, 88, CYAN, 0.14);
    rectFill(ctx, rx - 30, cy - 52, 60, 104, 'rgba(14,27,51,0.9)', 0.95, 6);
    rectStroke(ctx, rx - 30, cy - 52, 60, 104, LIGHT, 2.2, 0.95, 6);
    txt(ctx, '世界の沈黙', rx, cy + 88, fValue(), _TITLE_FONT, LIGHT, 0.96, 'center');
    if (climax > 0.02) {
      txt(ctx, '「答えを持たない壁」', rx, cy + 122, fNote(), _FONT, INK, Cue(p, 0.6866, 0.76), 'center');
    }

    /* 0.0817〜0.24 単体ではないことの控えめなリング */
    var notSingleA = Cue(p, 0.0817, 0.15) * (1 - Cue(p, 0.27, 0.32));
    if (notSingleA > 0.01) {
      ring(ctx, lx, cy, 52, CRIM, 1.4, notSingleA * 0.7, [5, 5]);
      ring(ctx, rx, cy, 68, CRIM, 1.4, notSingleA * 0.7, [5, 5]);
      txt(ctx, 'ここ単体ではない', lx, cy - 68, fAxis(), _FONT, CRIM, notSingleA * 0.9, 'center');
      txt(ctx, 'ここ単体ではない', rx, cy - 82, fAxis(), _FONT, CRIM, notSingleA * 0.9, 'center');
    }

    /* 反事実ケース表示 */
    if (caseA > 0.01) {
      txt(ctx, 'もし人間が何も問わなければ ―― 不条理は生まれない', 640, cy + 6, fValue(), _TITLE_FONT, LIGHT, caseA, 'center');
    }
    if (caseB > 0.01) {
      arrow(ctx, rx - 40, cy, lx + 46, cy, CYAN, 2.4, caseB, 11);
      txt(ctx, 'もし世界が明快な答えを返してくれたら ―― 不条理は生まれない', 640, cy - 36, fNote(), _TITLE_FONT, CYAN, caseB, 'center');
    }

    /* クライマックス：ピーンと張りつめた一本の光弦（古金×深紅） */
    if (cord > 0.004) {
      var x0 = lx + 38, x1 = rx - 34;
      var xEnd = lVal(x0, x1, eo(p, 0.7524, 0.85));
      var amp = isReduced() ? 0 : Math.sin(p * 42) * 3.2;
      /* 光彩 */
      ctx.save();
      var lg = ctx.createLinearGradient(x0, cy, x1, cy);
      lg.addColorStop(0, G_HI);
      lg.addColorStop(0.5, CRIM);
      lg.addColorStop(1, CYAN);
      ctx.strokeStyle = lg;
      ctx.lineWidth = 10;
      ctx.globalAlpha = 0.22 * cord;
      ctx.beginPath(); ctx.moveTo(x0, cy); ctx.lineTo(xEnd, cy); ctx.stroke();

      ctx.globalAlpha = 0.96 * cord;
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      for (var i = 0; i <= 48; i++) {
        var u = i / 48;
        var xx = lVal(x0, xEnd, u);
        var yy = cy + Math.sin(u * PI) * amp * Math.sin(u * 12);
        if (i === 0) ctx.moveTo(xx, yy); else ctx.lineTo(xx, yy);
      }
      ctx.stroke();
      ctx.restore();

      var lblA = Cue(p, 0.8255, 0.90);
      if (lblA > 0.004) {
        rectFill(ctx, 495, cy - 68, 290, 44, 'rgba(11,19,37,0.9)', lblA, 22);
        rectStroke(ctx, 495, cy - 68, 290, 44, G, 1.5, lblA, 22);
        txt(ctx, '緊張関係 ＝「不条理」', 640, cy - 39, fValue(), _TITLE_FONT, G_HI, lblA, 'center');
      }
    }

    /* 原典引用（0.0507 → 0.1854 で順に出現し、最後まで残る） */
    var qA = Cue(p, 0.0507, 0.14);
    if (qA > 0.004) {
      drawQuoteBox(ctx, [
        { t: '「不条理は、人間の中にあるのでも、世界の中にあるのでもない。', a: qA },
        { t: '　ふたつのものが共にその場にあることのうちにある」', a: Cue(p, 0.1854, 0.26) }
      ], 140, 514, 1000, { size: fNote(), lineH: 36, padX: 28, padY: 18, alpha: qA, border: rgbaStr(G, 0.26) });
    }
  }

  /* ================================================================== */
  /* Scene 3：キルケゴールとの対決（最上階への「飛躍」を拒む）             */
  /* ================================================================== */
  function d_sp3_temptation(ctx, p) {
    drawHeader(ctx, 3, '緊張の中で、人はどう反応するか');
    var cy = 360, x0 = 220, x1 = 1060;

    /* 震える不条理の光弦 */
    var tremble = isReduced() ? 0 : Math.sin(p * 38) * (3 + 4 * Cue(p, 0.0987, 0.24));
    disc(ctx, x0 - 20, cy, 18, G, 0.9);
    rectFill(ctx, x1, cy - 42, 22, 84, LIGHT, 0.72, 4);
    ctx.save();
    var lg = ctx.createLinearGradient(x0, cy, x1, cy);
    lg.addColorStop(0, G_HI); lg.addColorStop(0.5, CRIM); lg.addColorStop(1, CYAN);
    ctx.strokeStyle = lg; ctx.lineWidth = 2.6;
    ctx.globalAlpha = 1 - Cue(p, 0.7955, 0.95) * 0.45;
    ctx.beginPath();
    for (var i = 0; i <= 56; i++) {
      var u = i / 56;
      var xx = lVal(x0, x1, u);
      var yy = cy + Math.sin(u * PI) * tremble;
      if (i === 0) ctx.moveTo(xx, yy); else ctx.lineTo(xx, yy);
    }
    ctx.stroke();
    ctx.restore();

    txt(ctx, '宙ぶらりんの緊張（苦しい状態）', 640, 290, fValue(), _TITLE_FONT, CRIM, Cue(p, 0.1194, 0.20) * (1 - Cue(p, 0.79, 0.90)), 'center');

    /* 選択肢①：元の歯車へ戻る（0.4929） */
    var gearA = Cue(p, 0.4929, 0.58);
    if (gearA > 0.004) {
      var gx = 320, gy = 530;
      var ga = isReduced() ? 0 : p * 2.2;
      ctx.save();
      ctx.translate(gx, gy);
      ctx.rotate(ga);
      ring(ctx, 0, 0, 42, LIGHT, 2.0, gearA * 0.75);
      for (var gi = 0; gi < 8; gi++) {
        var ang = gi * TAU / 8;
        line(ctx, Math.cos(ang) * 38, Math.sin(ang) * 38, Math.cos(ang) * 52, Math.sin(ang) * 52, LIGHT, 5, gearA * 0.75);
      }
      ctx.restore();
      txt(ctx, '考えるのをやめ、元の歯車へ戻る', gx + 76, gy + 7, fNote(), _FONT, LIGHT, gearA, 'left');
    }

    /* 選択肢②：甘い霧のベールが降りて覆い隠す（0.6277 / 0.7955 / 0.9130） */
    var veil = eio(p, 0.6277, 0.90);
    if (veil > 0.004) {
      var topY = 120;
      var botY = lVal(120, 448, veil);
      var vg = ctx.createLinearGradient(0, topY, 0, botY);
      vg.addColorStop(0, 'rgba(217,180,100,0.22)');
      vg.addColorStop(0.6, 'rgba(180,165,140,0.26)');
      vg.addColorStop(1, 'rgba(154,169,196,0.0)');
      ctx.fillStyle = vg;
      ctx.fillRect(150, topY, 980, botY - topY);

      var m1 = Cue(p, 0.6277, 0.71);
      if (m1 > 0.004) {
        txt(ctx, '「きっといつかすべてが報われる特別な意味があるはず」', 640, 224, fValue(), _TITLE_FONT, G_HI, m1, 'center');
      }
      var m2 = Cue(p, 0.7955, 0.87);
      txt(ctx, '心地よい希望の物語（目隠し）', 640, 266, fNote(), _FONT, INK, m2 * 0.94, 'center');
    }
    var lidA = Cue(p, 0.9130, 0.96);
    if (lidA > 0.004) {
      rectFill(ctx, 412, 326, 456, 68, 'rgba(11,19,37,0.94)', lidA, 34);
      rectStroke(ctx, 412, 326, 456, 68, G, 1.8, lidA, 34);
      txt(ctx, '問いそのものに、蓋をしてしまう', 640, 368, fNote(), _TITLE_FONT, G_HI, lidA, 'center');
    }
  }

  function d_sp3_kierkegaard(ctx, p) {
    drawHeader(ctx, 3, 'キルケゴール「三階建ての家」の答え');

    /* 左側：キルケゴール紹介（0.0823 / 0.1495） */
    var kA = Cue(p, 0.0823, 0.16);
    txt(ctx, 'セーレン・キルケゴール', 76, 152, fTitle(), _TITLE_FONT, INK, kA, 'left');
    txt(ctx, '19世紀デンマークの哲学者', 76, 184, fNote(), _FONT, LIGHT, kA * 0.9, 'left');
    txt(ctx, '『死に至る病』（1849）', 76, 220, fNote(), _TITLE_FONT, G, Cue(p, 0.1495, 0.23), 'left');

    /* 三階建ての家の断面図（0.2422） */
    var houseA = Cue(p, 0.2422, 0.33);
    var lB = eio(p, 0.3378, 0.40);
    var l1 = eio(p, 0.3772, 0.48);
    var l2 = eio(p, 0.6113, 0.72);
    var cx = 690, baseY = 636, hw = 300, hh = 420;
    var g = drawHouseSection(ctx, cx, baseY, hw, hh, { b: lB * 0.75, f1: l1 * 0.8, f2: l2 }, houseA);

    /* 上方からの神の光軸（0.6899 / 0.8324） */
    var beamA = Cue(p, 0.6899, 0.80);
    if (beamA > 0.004) {
      var bg = ctx.createLinearGradient(0, 88, 0, g.f2b);
      bg.addColorStop(0, rgbaStr(G_HI, 0.34 * beamA));
      bg.addColorStop(0.5, rgbaStr(G, 0.16 * beamA));
      bg.addColorStop(1, rgbaStr(G, 0));
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.moveTo(cx - 56, 88); ctx.lineTo(cx + 56, 88);
      ctx.lineTo(cx + 118, g.f2b); ctx.lineTo(cx - 118, g.f2b);
      ctx.closePath(); ctx.fill();
      txt(ctx, '神（人間を超えた絶対的な力）', cx, 126, fNote(), _TITLE_FONT, G_HI, beamA, 'center');
    }

    /* 引き出しラベル */
    var lbA = Cue(p, 0.3378, 0.42);
    if (lbA > 0.004) {
      line(ctx, g.br + 6, g.bc, 880, g.bc, G, 1.2, lbA * 0.75);
      disc(ctx, g.br + 6, g.bc, 3.2, G, lbA);
      txt(ctx, '地下室：感覚・気楽さ', 892, g.bc + 6, fNote(), _TITLE_FONT, INK, lbA, 'left');
    }
    var l1A = Cue(p, 0.3772, 0.46);
    if (l1A > 0.004) {
      line(ctx, g.right + 6, g.f1c, 880, g.f1c, LIGHT, 1.2, l1A * 0.8);
      disc(ctx, g.right + 6, g.f1c, 3.2, LIGHT, l1A);
      txt(ctx, '一階：理性・自力の葛藤', 892, g.f1c - 6, fNote(), _TITLE_FONT, INK, l1A, 'left');
      txt(ctx, '自力の限界にぶつかる', 892, g.f1c + 24, fAxis(), _FONT, LIGHT, l1A * 0.92, 'left');
    }
    var l2A = Cue(p, 0.6113, 0.70);
    if (l2A > 0.004) {
      line(ctx, g.right + 6, g.f2c, 880, g.f2c, G, 1.3, l2A * 0.9);
      disc(ctx, g.right + 6, g.f2c, 3.5, G_HI, l2A);
      txt(ctx, '二階（最上階）：精神', 892, g.f2c - 18, fValue(), _TITLE_FONT, G_HI, l2A, 'left');
      txt(ctx, '「自己を措定した力（神）」に', 892, g.f2c + 14, fAxis(), _FONT, INK, Cue(p, 0.6899, 0.77), 'left');
      txt(ctx, '「透明に根拠づく」', 892, g.f2c + 42, fNote(), _TITLE_FONT, G_HI, Cue(p, 0.8324, 0.91), 'left');
    }

    /* 左下：前作との接続注記（静かに） */
    drawQuoteBox(ctx, [
      { t: '自力の限界を超え、', a: Cue(p, 0.5580, 0.64) },
      { t: '最上階で神に根拠づくことで', a: Cue(p, 0.6899, 0.77) },
      { t: '本当の自己を回復する', a: Cue(p, 0.8324, 0.91) }
    ], 76, 360, 410, { size: fNote(), lineH: 36, padX: 22, padY: 18, alpha: Cue(p, 0.5580, 0.64), border: rgbaStr(G, 0.25) });
  }

  function d_sp3_leap(ctx, p) {
    drawHeader(ctx, 3, 'カミュが向けたひとつの問い');
    var cx = 690, baseY = 636, hw = 300, hh = 420;
    /* 後半 0.8440 以降に二階の灯りと神の光軸がすっとフェードアウト */
    var fadeTop = 1 - eio(p, 0.8440, 0.95);

    var g = drawHouseSection(ctx, cx, baseY, hw, hh, {
      b: 0.25,
      f1: 0.82,
      f2: 0.95 * fadeTop
    }, 0.92);

    /* 上方からの神の光軸（0.8440 以降消える） */
    if (fadeTop > 0.01) {
      var bg = ctx.createLinearGradient(0, 88, 0, g.f2b);
      bg.addColorStop(0, rgbaStr(G_HI, 0.28 * fadeTop));
      bg.addColorStop(1, rgbaStr(G, 0));
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.moveTo(cx - 56, 88); ctx.lineTo(cx + 56, 88);
      ctx.lineTo(cx + 118, g.f2b); ctx.lineTo(cx - 118, g.f2b);
      ctx.closePath(); ctx.fill();
    }

    /* 左側：カミュの評価（0.00〜）と違和感（0.2286） */
    var evA = Cue(p, 0.03, 0.14);
    txt(ctx, 'カミュの姿勢', 76, 152, fTitle(), _TITLE_FONT, INK, evA, 'left');
    txt(ctx, '不条理の痛みを誠実に見つめた', 76, 194, fNote(), _FONT, LIGHT, Cue(p, 0.1046, 0.20), 'left');
    txt(ctx, '先人として高く評価', 76, 228, fNote(), _FONT, LIGHT, Cue(p, 0.1046, 0.20), 'left');
    txt(ctx, 'しかし、最後の結論には', 76, 286, fNote(), _TITLE_FONT, INK, Cue(p, 0.2286, 0.31), 'left');
    txt(ctx, 'どうしても頷けなかった', 76, 322, fValue(), _TITLE_FONT, CRIM, Cue(p, 0.3264, 0.40), 'left');

    /* 一階側の明晰な現実（0.4049） */
    txt(ctx, '一階：わからない', 890, g.f1c + 6, fNote(), _FONT, INK, Cue(p, 0.4049, 0.48), 'left');
    /* 二階側（0.6051） */
    txt(ctx, '二階：神・永遠の力へ預ける', 890, g.f2c + 6, fNote(), _FONT, G, Cue(p, 0.6051, 0.69) * (0.35 + 0.65 * fadeTop), 'left');

    /* 一階 → 二階へ向かう放物線矢印（0.6051〜0.6900）、0.8440 で深紅破線「飛躍」 */
    var leapProg = eo(p, 0.6051, 0.78);
    var isCrit = Cue(p, 0.8440, 0.90);
    if (leapProg > 0.004) {
      bezierArrow(
        ctx,
        { x: g.left - 8, y: g.f1c },
        { x: g.left - 130, y: g.f1c - 10 },
        { x: g.left - 130, y: g.f2c + 10 },
        { x: g.left - 8, y: g.f2c },
        leapProg,
        mixColor(G, CRIM, isCrit),
        3.0,
        0.95,
        12,
        isCrit > 0.1 ? [8, 6] : null
      );
    }
    var lblLeap = Cue(p, 0.8737, 0.94);
    if (lblLeap > 0.004) {
      rectFill(ctx, 290, 356, 206, 56, 'rgba(20,16,24,0.92)', lblLeap, 10);
      rectStroke(ctx, 290, 356, 206, 56, CRIM, 2.0, lblLeap, 10);
      txt(ctx, '飛躍（le saut）', 393, 392, fValue(), _TITLE_FONT, CRIM, lblLeap, 'center');
    }

    /* 人間の理解の境界線（0.8440 以降、水平にくっきり引く） */
    var bdA = Cue(p, 0.8440, 0.94);
    if (bdA > 0.004) {
      var bx0 = lVal(cx, 500, eo(p, 0.8440, 0.94));
      var bx1 = lVal(cx, 1180, eo(p, 0.8440, 0.94));
      line(ctx, bx0, g.f1t, bx1, g.f1t, CYAN, 2.6, bdA);
      txt(ctx, '人間の理解が届く境界線', 1170, g.f1t - 12, fAxis(), _FONT, CYAN, bdA, 'right');
    }
  }

  function d_sp3_ground(ctx, p) {
    drawHeader(ctx, 3, '境界線の上に踏みとどまる');

    /* 建物の残像が消え、地上の床（水平線）だけが残る */
    var ghost = 1 - Cue(p, 0.4225, 0.56);
    if (ghost > 0.01) {
      drawHouseSection(ctx, 640, 626, 290, 380, { b: 0, f1: 0, f2: 0 }, ghost * 0.24, { line: LIGHT });
    }

    /* 原典引用（0.0648 → 0.2416） */
    var qA = Cue(p, 0.0648, 0.14);
    if (qA > 0.004) {
      drawQuoteBox(ctx, [
        { t: '「私にはわからないが、人間を超えた神のもとでは意味があるはずだ、などと言わせないでほしい。', a: qA },
        { t: '　……何ものにも頼らずに生きられるかどうかを知ること、私の関心はただその一点にある」', a: Cue(p, 0.2416, 0.34) }
      ], 96, 108, 1088, { size: fNote(), lineH: 38, padX: 28, padY: 20, alpha: qA, border: rgbaStr(G, 0.3) });
    }

    /* 力強い白金・古金の地上の水平線（0.4225 / 0.5852） */
    var floorA = Cue(p, 0.4225, 0.56);
    var floorY = 548;
    if (floorA > 0.004) {
      var fw = lVal(0, 1080, eo(p, 0.4225, 0.62));
      line(ctx, 640 - fw / 2, floorY, 640 + fw / 2, floorY, INK, 3.0, floorA);
      line(ctx, 640 - fw / 2, floorY + 3, 640 + fw / 2, floorY + 3, G, 1.4, floorA * 0.8);
      txt(ctx, '神も救いも約束されない「地上の床」', 640, floorY + 38, fNote(), _FONT, LIGHT, Cue(p, 0.5852, 0.66), 'center');
    }

    /* 地上に立つ視点・光学的な明晰さのシンボル（0.6250 / 0.7431 / 0.9096） */
    var figA = Cue(p, 0.6250, 0.72);
    if (figA > 0.004) {
      drawSisyphus(ctx, 470, floorY, 1.15, 'stand', figA, { color: INK, edge: G, phase: p });
      /* 目隠しのない明晰な水平視線 */
      var eyeA = Cue(p, 0.7431, 0.84);
      if (eyeA > 0.004) {
        var ex = 482, ey = floorY - 114;
        line(ctx, ex, ey, 990, ey - 42, G_HI, 1.5, eyeA * 0.75);
        line(ctx, ex, ey, 990, ey + 42, G_HI, 1.5, eyeA * 0.75);
        line(ctx, ex, ey, 1000, ey, CYAN, 1.8, eyeA * 0.85, [6, 6]);
        /* 光学レンズ・目シンボル */
        ctx.save();
        ctx.strokeStyle = G_HI;
        ctx.lineWidth = 2.0;
        ctx.globalAlpha = eyeA;
        ctx.beginPath();
        ctx.moveTo(820, ey);
        ctx.quadraticCurveTo(860, ey - 26, 900, ey);
        ctx.quadraticCurveTo(860, ey + 26, 820, ey);
        ctx.stroke();
        disc(ctx, 860, ey, 7, CYAN, eyeA);
        ring(ctx, 860, ey, 13, G, 1.3, eyeA * 0.8);
        ctx.restore();
        txt(ctx, '境界をごまかさず見据える', 860, ey + 74, fNote(), _FONT, LIGHT, eyeA, 'center');
      }
    }

    var clarA = Cue(p, 0.9096, 0.96);
    if (clarA > 0.004) {
      rectFill(ctx, 510, 610, 260, 48, 'rgba(217,180,100,0.16)', clarA, 24);
      rectStroke(ctx, 510, 610, 260, 48, G, 1.8, clarA, 24);
      txt(ctx, '「明晰さ」', 640, 642, fTitle(), _TITLE_FONT, G_HI, clarA, 'center');
    }
  }

  /* ================================================================== */
  /* Scene 4：中盤の反論（反抗・自由・情熱）                              */
  /* ================================================================== */
  function d_sp4_doubt(ctx, p) {
    drawHeader(ctx, 4, '素朴な疑問を受け止める');

    /* 沈む地上の線 */
    var sink = eio(p, 0.5145, 0.72) * 58;
    line(ctx, 110, 210 + sink, 1170, 210 + sink, rgbaStr(LIGHT, 0.36), 2.0, 0.9);

    /* 3つの前提（実測 0.2255 / 0.3139 / 0.4181） */
    var items = [
      { t: '最初から用意された意味もない', p0: 0.2255, x: 260 },
      { t: 'いつか報われる保証もない', p0: 0.3139, x: 640 },
      { t: '神のような救いにも頼らない', p0: 0.4181, x: 1020 }
    ];
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      var a = Cue(p, it.p0, it.p0 + 0.07);
      if (a <= 0.004) continue;
      rectFill(ctx, it.x - 166, 128, 332, 62, 'rgba(20,34,61,0.82)', a, 10);
      rectStroke(ctx, it.x - 166, 128, 332, 62, rgbaStr(LIGHT, 0.55), 1.4, a, 10);
      txt(ctx, it.t, it.x, 166, fNote(), _FONT, INK, a, 'center');
    }

    /* 下へ垂れ下がる矢印（0.6492 / 0.6994） */
    var arrP = eo(p, 0.60, 0.76);
    if (arrP > 0.004) {
      bezierArrow(
        ctx,
        { x: 640, y: 214 + sink },
        { x: 640, y: 290 + sink },
        { x: 640, y: 340 + sink },
        { x: 640, y: 404 + sink },
        arrP,
        rgbaStr(LIGHT, 0.8),
        3.2,
        arrP,
        13
      );
    }

    var qA = Cue(p, 0.6994, 0.79);
    if (qA > 0.004) {
      rectFill(ctx, 190, 488, 900, 90, 'rgba(18,28,48,0.88)', qA, 12);
      rectStroke(ctx, 190, 488, 900, 90, rgbaStr(LIGHT, 0.6), 1.5, qA, 12);
      txt(ctx, '「究極の意味がない ＝ 何をしても無駄・投げやりになるしかない？」', 640, 542, fValue(), _TITLE_FONT, INK, qA, 'center');
    }
    txt(ctx, '――とても自然な疑問です', 640, 636, fNote(), _FONT, G, Cue(p, 0.9207, 0.96), 'center');
  }

  function d_sp4_revolt_freedom(ctx, p) {
    drawHeader(ctx, 4, 'カミュが引き出した逆転');

    /* 0.0322 正反対の結論 */
    txt(ctx, '正反対の結論へ', 640, 118, fNote(), _TITLE_FONT, G, Cue(p, 0.0322, 0.09), 'center');

    /* 左右のカード（語り順：左 ①反抗 → 右 ②自由） */
    var lFrame = Cue(p, 0.0875, 0.16);
    if (lFrame > 0.004) {
      rectFill(ctx, 64, 148, 552, 480, 'rgba(16,28,52,0.78)', lFrame, 12);
      rectStroke(ctx, 64, 148, 552, 480, rgbaStr(G, 0.62), 1.6, lFrame, 12);

      /* 沈黙の壁の前で折れず立つ垂直軸 */
      var wallX = 480;
      line(ctx, wallX, 232, wallX, 462, LIGHT, 3.0, lFrame * 0.85);
      line(ctx, 120, 462, 560, 462, rgbaStr(LIGHT, 0.35), 1.5, lFrame);
      var rise = eo(p, 0.0875, 0.28);
      line(ctx, 290, 462, 290, lVal(462, 240, rise), G_HI, 4.2, lFrame);
      glowDisc(ctx, 290, lVal(462, 240, rise), 36, G, 0.25 * lFrame);
      arrow(ctx, 298, 350, wallX - 18, 350, G, 1.8, Cue(p, 0.2044, 0.29), 9, [5, 5]);
      txt(ctx, '自分の目で向き合い続ける', 290, 498, fNote(), _FONT, INK, Cue(p, 0.2044, 0.29), 'center');

      /* 0.3776 ① 反抗 */
      var r1 = Cue(p, 0.3776, 0.44);
      txt(ctx, '① 反抗', 340, 200, fTitle(), _TITLE_FONT, G_HI, r1, 'center');
      txt(ctx, '目隠しをせず、引き受け続ける誇り', 340, 564, fNote(), _TITLE_FONT, G, r1, 'center');
    }

    var rFrame = Cue(p, 0.4170, 0.49);
    if (rFrame > 0.004) {
      rectFill(ctx, 664, 148, 552, 480, 'rgba(16,28,52,0.78)', rFrame, 12);
      rectStroke(ctx, 664, 148, 552, 480, rgbaStr(CYAN, 0.62), 1.6, rFrame, 12);

      var ox = 768, oy = 354;
      /* 一本道の脚本レール（0.5127 → 0.7033 でほどける） */
      var dissolve = eio(p, 0.7033, 0.84);
      var railA = rFrame * (1 - dissolve * 0.88);
      if (railA > 0.01) {
        line(ctx, ox, oy - 7, 1136, oy - 7, LIGHT, 2.0, railA);
        line(ctx, ox, oy + 7, 1136, oy + 7, LIGHT, 2.0, railA);
        var tx = lVal(ox + 20, 1080, (p * 1.8) % 1);
        disc(ctx, tx, oy, 7, INK, railA);
        txt(ctx, '決められた一本の脚本', 940, oy - 28, fNote(), _FONT, LIGHT, Cue(p, 0.5127, 0.59) * (1 - dissolve), 'center');
      }

      /* 無数の開かれた軌跡（0.7033 / 0.7861：カード枠・上下文字の内側へ美しく収める） */
      var fanA = Cue(p, 0.7033, 0.84);
      if (fanA > 0.004) {
        var rayAngs = [-0.52, -0.38, -0.25, -0.12, 0.0, 0.12, 0.25, 0.38, 0.52];
        for (var ri = 0; ri < rayAngs.length; ri++) {
          var ra = rayAngs[ri];
          var len = lVal(0, 260, eo(p, 0.72 + ri * 0.01, 0.88 + ri * 0.005));
          line(ctx, ox, oy, ox + Math.cos(ra) * len, oy + Math.sin(ra) * len, ri % 2 === 0 ? CYAN : G_HI, ri === 4 ? 2.8 : 1.8, fanA * 0.88);
        }
        glowDisc(ctx, ox, oy, 38, G_HI, 0.35 * fanA);
        disc(ctx, ox, oy, 8, INK, fanA);
        txt(ctx, '次の一歩は、自分に開かれている', 940, 520, fNote(), _FONT, INK, Cue(p, 0.7861, 0.86), 'center');
      }

      /* 0.9302 ② 自由 */
      var r2 = Cue(p, 0.9302, 0.97);
      txt(ctx, '② 自由', 940, 198, fTitle(), _TITLE_FONT, CYAN, r2, 'center');
      txt(ctx, '決まった脚本がないからこそ選べる', 940, 574, fNote(), _TITLE_FONT, CYAN, r2, 'center');
    }
  }

  function d_sp4_passion(ctx, p) {
    drawHeader(ctx, 4, '三つ目の帰結、そしてひとりの男へ');

    /* 0.7545 以降で幾何学が闇へ溶け、奥に急峻な山の稜線の影だけが浮かぶ */
    var fadeGeo = 1 - eio(p, 0.7863, 0.93);
    var mtnA = eio(p, 0.80, 0.96);

    if (mtnA > 0.01) {
      /* 奥の山の稜線の影だけ（岩・人物はまだ出さない） */
      ctx.save();
      ctx.globalAlpha = mtnA * 0.85;
      ctx.beginPath();
      ctx.moveTo(0, H);
      ctx.lineTo(140, 570);
      ctx.lineTo(440, 496);
      ctx.lineTo(930, 210);
      ctx.lineTo(1060, 268);
      ctx.lineTo(W, 430);
      ctx.lineTo(W, H);
      ctx.closePath();
      var mg = ctx.createLinearGradient(0, 210, 0, H);
      mg.addColorStop(0, '#101B32');
      mg.addColorStop(1, BG_DEEP);
      ctx.fillStyle = mg;
      ctx.fill();
      ctx.strokeStyle = rgbaStr(G, 0.36 * mtnA);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(140, 570);
      ctx.lineTo(440, 496);
      ctx.lineTo(930, 210);
      ctx.lineTo(1060, 268);
      ctx.stroke();
      ctx.restore();
      txt(ctx, 'あるひとりの男の姿へ ――', 640, 622, fValue(), _TITLE_FONT, G_HI, Cue(p, 0.8914, 0.96), 'center');
    }

    if (fadeGeo <= 0.004) return;
    ctx.save();
    ctx.globalAlpha = fadeGeo;

    var p1 = { x: 340, y: 196 };
    var p2 = { x: 940, y: 196 };
    var p3 = { x: 640, y: 416 };

    /* 遠い未来のゴールが淡く退き（0.1288）、いまここ（0.2164）が脈動 */
    var oldGoalA = 0.65 * (1 - Cue(p, 0.1288, 0.24));
    if (oldGoalA > 0.01) {
      rectStroke(ctx, 972, 340, 196, 62, LIGHT, 1.2, oldGoalA, 8, [5, 5]);
      txt(ctx, '遠い未来のゴール', 1070, 378, fAxis(), _FONT, LIGHT, oldGoalA, 'center');
    }

    /* 脈動する「今ここ」の光波（0.2164） */
    var nowA = Cue(p, 0.2164, 0.30);
    if (nowA > 0.004) {
      var pr = pulse(p, 2.2);
      glowDisc(ctx, p3.x, p3.y, 76 + pr * 18, G, 0.26 * nowA);
      ring(ctx, p3.x, p3.y, 40 + pr * 12, G_HI, 1.6, 0.55 * nowA);
      /* 左右の斜線と交差しないよう三角形の上寄りへ置き、背後に濃紺の角丸ピルを敷く */
      rectFill(ctx, p3.x - 164, 238, 328, 38, 'rgba(11,19,37,0.90)', nowA, 19);
      txt(ctx, 'いま目の前の風や光、行動の手触り', p3.x, 264, fNote(), _FONT, INK, nowA * 0.95, 'center');
    }

    /* 三角形の結線（0.4803 ③情熱 点灯） */
    var triA = Cue(p, 0.4803, 0.58);
    if (triA > 0.004) {
      line(ctx, p1.x, p1.y, p2.x, p2.y, G, 1.8, triA * 0.8);
      line(ctx, p1.x, p1.y, p3.x, p3.y, G, 1.8, triA * 0.8);
      line(ctx, p2.x, p2.y, p3.x, p3.y, G, 1.8, triA * 0.8);
    }

    /* 頂点ノード */
    disc(ctx, p1.x, p1.y, 18, G, 0.95);
    txt(ctx, '① 反抗', p1.x, p1.y - 34, fValue(), _TITLE_FONT, G_HI, 0.98, 'center');
    disc(ctx, p2.x, p2.y, 18, CYAN, 0.95);
    txt(ctx, '② 自由', p2.x, p2.y - 34, fValue(), _TITLE_FONT, CYAN, 0.98, 'center');

    var p3A = Cue(p, 0.4803, 0.55);
    if (p3A > 0.004) {
      disc(ctx, p3.x, p3.y, 24, G_HI, p3A);
      txt(ctx, '③ 情熱', p3.x, p3.y + 84, fTitle(), _TITLE_FONT, G_HI, p3A, 'center');
    }

    /* 生きるルールへの変換引用（0.6343） */
    var qA = Cue(p, 0.6343, 0.72);
    if (qA > 0.004) {
      drawQuoteBox(ctx, [
        '「投げ出すことへの誘いだったものを、意識の働きひとつで、生きるルールへと変えるのだ」'
      ], 140, 560, 1000, { size: fNote(), lineH: 34, padX: 28, padY: 16, alpha: qA, border: rgbaStr(G, 0.28) });
    }
    ctx.restore();
  }

  /* ================================================================== */
  /* Scene 5：【神話初登場】冥界の斜面――シーシュポスと巨岩の罰            */
  /* ================================================================== */
  function d_sp5_mortal(ctx, p) {
    drawHeader(ctx, 5, '地上の生を愛した男、シーシュポス');

    /* 上部：きらめく水面・太陽の光（地上の生の記憶：0.4100 / 0.5212 → 0.7003 で沈み消える） */
    var sunIn = Cue(p, 0.4100, 0.52);
    var sunFade = 1 - eio(p, 0.7003, 0.85);
    var memA = sunIn * sunFade;
    if (memA > 0.004) {
      glowDisc(ctx, 640, 178, 360, G_HI, 0.16 * memA);
      glowDisc(ctx, 640, 224, 340, CYAN, 0.14 * memA);
      /* きらめく太陽 */
      glowDisc(ctx, 640, 168, 92, G_HI, 0.36 * memA);
      disc(ctx, 640, 168, 28, G_HI, 0.92 * memA);
      /* 水面の反射粒子 */
      for (var i = 0; i < 40; i++) {
        var px = 180 + hash01(i * 13 + 1) * 920;
        var py = 216 + hash01(i * 13 + 2) * 78;
        var w = 10 + hash01(i * 13 + 3) * 26;
        var tw = isReduced() ? 0.75 : (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(p * TAU * 2.2 + i)));
        line(ctx, px - w / 2, py, px + w / 2, py, i % 2 === 0 ? CYAN : G_HI, 1.8, memA * tw * 0.75);
      }
      txt(ctx, 'きらめく水面・太陽の光・温かな石と海の匂い', 640, 344, fNote(), _TITLE_FONT, G_HI, Cue(p, 0.5212, 0.60) * sunFade, 'center');
    }

    /* 名前（0.0305〜地上の太陽が出る前に完全フェードアウト） */
    var nameA = Cue(p, 0.0305, 0.10) * (1 - Cue(p, 0.34, 0.40));
    txt(ctx, 'シーシュポス（ギリシャ神話）', 640, 180, fTitle(), _TITLE_FONT, INK, nameA, 'center');

    /* 神々の怒りの象徴（0.1271〜0.34） */
    var wrathA = Cue(p, 0.1271, 0.22) * (1 - Cue(p, 0.36, 0.44));
    if (wrathA > 0.004) {
      for (var wi = 0; wi < 3; wi++) {
        ring(ctx, 640, 290, 42 + wi * 24, CRIM, 1.5, wrathA * (0.7 - wi * 0.2));
      }
      txt(ctx, '神々の秘密を漏らし、死神を欺いた罪', 640, 412, fNote(), _FONT, LIGHT, wrathA, 'center');
    }

    /* 冥界の闇と冷たい多面体巨岩（0.8314 / 0.9325） */
    var rockA = Cue(p, 0.8314, 0.93);
    if (rockA > 0.004) {
      line(ctx, 80, 622, 1200, 622, rgbaStr(LIGHT, 0.32), 1.6, rockA);
      drawBoulder(ctx, 640, 526, 108, -0.1, { alpha: rockA, warmth: 0 });
      txt(ctx, '冥界の闇で待つ、ひとつの巨岩', 640, 668, fNote(), _TITLE_FONT, LIGHT, Cue(p, 0.9325, 0.98), 'center');
    }
  }

  function d_sp5_punishment(ctx, p) {
    drawHeader(ctx, 5, '神々が与えた罰');
    var x0 = 150, y0 = 568, x1 = 1030, y1 = 200;

    /* 急な山の白い稜線（0.0566 / 0.1663） */
    var slA = Cue(p, 0.02, 0.12);
    drawSlope(ctx, x0, y0, x1, y1, { alpha: slA, ridge: INK, ridgeW: 2.6 });

    /* 巨岩と押し上げるシーシュポス（0.0566〜0.3979 で往復イメージ） */
    var up = eo(p, 0.0566, 0.30);
    var dn = eio(p, 0.3979, 0.56);
    var uPos = p < 0.3979 ? up * 0.92 : lVal(0.92, 0.04, dn);
    var rx = lVal(x0 + 90, x1 - 24, uPos);
    var ry = lVal(y0 - 38, y1 - 12, uPos);
    var r = 42;
    drawBoulder(ctx, rx, ry - r * 0.65, r, uPos * 4.5, { alpha: Cue(p, 0.0566, 0.14), warmth: 0 });
    drawSisyphus(ctx, rx - 52, ry + 20, 0.68, 'push', Cue(p, 0.0566, 0.14), { color: INK, edge: LIGHT, phase: p * 6 });

    /* 押し上げ矢印と、無限循環の落下破線アーク（0.3979 / 0.5794） */
    var arcA = Cue(p, 0.3979, 0.52);
    if (arcA > 0.004) {
      bezierArrow(
        ctx,
        { x: x1 - 10, y: y1 - 36 },
        { x: 640, y: 74 },
        { x: 250, y: 150 },
        { x: x0 + 62, y: y0 - 78 },
        eo(p, 0.3979, 0.58),
        CRIM,
        2.4,
        arcA * 0.85,
        12,
        [8, 7],
        isReduced() ? 0 : -p * 120
      );
      txt(ctx, '転がり落ち、また最初から', 550, 232, fNote(), _FONT, CRIM, arcA * 0.95, 'center');
    }
    txt(ctx, 'これが、永遠に続く', 550, 272, fNote(), _TITLE_FONT, LIGHT, Cue(p, 0.5794, 0.65), 'center');

    /* 原典の言葉（0.7133 / 0.9353） */
    var qA = Cue(p, 0.7133, 0.80);
    if (qA > 0.004) {
      drawQuoteBox(ctx, [
        { t: '「何の成果も残らず、いつか終わるという希望も一切ない労働ほど、', a: qA },
        { t: '　人間の心を打ち砕く恐ろしい罰はない」', a: Cue(p, 0.9353, 0.98) }
      ], 140, 586, 1000, { size: fNote(), lineH: 34, padX: 28, padY: 16, alpha: qA, bar: LIGHT, color: INK, border: rgbaStr(LIGHT, 0.28) });
    }
  }

  function d_sp5_climb(ctx, p) {
    drawHeader(ctx, 5, '押し上げる身体');

    /* クローズアップ斜面 */
    var x0 = -80, y0 = 670, x1 = 1180, y1 = 198;
    drawSlope(ctx, x0, y0, x1, y1, { alpha: 1, ridge: LIGHT, ridgeW: 2.8, extendR: 1360 });

    /* 進捗に応じて一寸ずつせり上がる */
    var climb = eio(p, 0.10, 0.95);
    var u = lVal(0.28, 0.77, climb);
    var bx = lVal(x0, x1, u);
    var by = lVal(y0, y1, u);
    var slopeAng = Math.atan2(y1 - y0, x1 - x0);
    var R = 148;
    var rockCx = bx + Math.sin(slopeAng) * (-R * 0.94);
    var rockCy = by - Math.cos(slopeAng) * R * 0.94;
    var tremor = isReduced() ? 0 : Math.sin(p * 65) * 1.4;

    /* 巨岩のクローズアップ */
    drawBoulder(ctx, rockCx + tremor, rockCy, R, climb * 2.1, { alpha: 1, warmth: 0 });

    /* 斜面に全身を傾けて肩と頬を密着させるシーシュポス */
    var sx = bx - Math.cos(slopeAng) * 158;
    var sy = by - Math.sin(slopeAng) * 158;
    var stress = Cue(p, 0.3914, 0.65);
    drawSisyphus(ctx, sx, sy, 1.85, 'push', 1, {
      color: '#D8DFEB',
      edge: G,
      phase: p * 12,
      stress: stress
    });

    /* 実測キーワード別のフォーカス注釈（各文の切替で完全排他・重なりゼロ） */
    var cheekA = Cue(p, 0.2907, 0.35) * (1 - Cue(p, 0.46, 0.49));
    if (cheekA > 0.004) {
      txt(ctx, '冷たい岩肌に押し当てた頬', 78, 168, fValue(), _TITLE_FONT, CYAN, cheekA, 'left');
    }
    var footA = Cue(p, 0.4926, 0.55) * (1 - Cue(p, 0.66, 0.69));
    if (footA > 0.004) {
      txt(ctx, '重みを受け止める肩と、砂利を踏ん張る足', 78, 168, fValue(), _TITLE_FONT, CRIM, footA, 'left');
    }
    var inchA = Cue(p, 0.6933, 0.75) * (1 - Cue(p, 0.81, 0.845));
    if (inchA > 0.004) {
      txt(ctx, '肺は焼けつき、腕は震え ―― 一寸、また一寸', 78, 168, fValue(), _TITLE_FONT, INK, inchA, 'left');
    }
    var topA = Cue(p, 0.8507, 0.91);
    if (topA > 0.004) {
      ring(ctx, x1, y1, 20 + 28 * pulse(p, 2.0), G_HI, 1.6, topA * 0.75);
      txt(ctx, 'あと少し、あと一歩で頂上 ――', 78, 168, fTitle(), _TITLE_FONT, G_HI, topA, 'left');
    }
  }

  function d_sp5_fall(ctx, p) {
    drawHeader(ctx, 5, '頂上、その直後');
    var x0 = 110, y0 = 610, x1 = 1040, y1 = 210;
    drawSlope(ctx, x0, y0, x1, y1, { alpha: 1, ridge: LIGHT, ridgeW: 2.5 });

    /* 0.00〜0.20 頂上で手を離す → 0.20〜0.52 急激な崩落 → 0.57 以降 静寂 */
    var tip = eio(p, 0.16, 0.32);
    var fallT = eio(p, 0.3116, 0.55);
    var dustFade = 1 - Cue(p, 0.56, 0.70);

    var rockR = 46;
    var rx, ry, rot, rockA = 1;
    if (p < 0.3116) {
      rx = lVal(x1 - 24, x1 - 54, tip);
      ry = lVal(y1 - 36, y1 - 28, tip);
      rot = -tip * 0.7;
    } else {
      var u = fallT;
      rx = lVal(x1 - 54, x0 - 40, u);
      var bounce = Math.abs(Math.sin(u * PI * 3.8)) * 34 * (1 - u);
      ry = lVal(y1 - 28, y0 - 20, u) - bounce;
      rot = -0.7 - u * 11;
      rockA = 1 - Cue(p, 0.48, 0.58);
    }

    /* 白い砂塵と転落の軌跡 */
    if (p >= 0.3116 && dustFade > 0.01) {
      line(ctx, x1 - 40, y1 - 20, Math.max(x0 - 20, rx), Math.min(y0 - 8, ry), rgbaStr(INK, 0.55 * dustFade), 3.0, dustFade, [10, 8]);
      for (var di = 0; di < 18; di++) {
        var du = hash01(di * 17 + 1) * fallT;
        var dx = lVal(x1 - 54, x0 - 40, du) + (hash01(di * 17 + 2) - 0.5) * 32;
        var dy = lVal(y1 - 28, y0 - 20, du) - 10 - hash01(di * 17 + 3) * 38;
        disc(ctx, dx, dy, 2 + hash01(di * 17 + 4) * 5, INK, dustFade * 0.35);
      }
    }

    if (rockA > 0.004) {
      drawBoulder(ctx, rx, ry, rockR, rot, { alpha: rockA, warmth: 0 });
    }

    /* 右上山頂に取り残された小さなシーシュポス */
    drawSisyphus(ctx, x1 + 14, y1 + 4, 0.86, 'stand', 0.96, { color: INK, edge: LIGHT, lean: 0.28, headPitch: 0.5, phase: p });

    /* 荒い呼吸の微かな波紋（0.7639 静寂） */
    var breathA = Cue(p, 0.72, 0.84);
    if (breathA > 0.004) {
      var br = (isReduced() ? 0.5 : (p * 1.4) % 1);
      ring(ctx, x1 + 14, y1 - 52, 22 + br * 68, CYAN, 1.3, breathA * (1 - br) * 0.55);
      var br2 = (isReduced() ? 0.2 : ((p * 1.4 + 0.5) % 1));
      ring(ctx, x1 + 14, y1 - 52, 22 + br2 * 68, LIGHT, 1.1, breathA * (1 - br2) * 0.4);
    }

    /* キャプション */
    txt(ctx, 'たった数秒で、すべてがゼロに還る', 430, 178, fValue(), _TITLE_FONT, INK, Cue(p, 0.5715, 0.65) * (1 - Cue(p, 0.80, 0.88)), 'center');
    txt(ctx, '山頂に残るのは、荒い息と深い静寂だけ', 640, 668, fValue(), _TITLE_FONT, LIGHT, Cue(p, 0.7639, 0.86), 'center');
  }

  /* ================================================================== */
  /* Scene 6：【最大の山場】山を下りる時間――罰が「自分の岩」に変わる瞬間  */
  /* ================================================================== */
  function d_sp6_return(ctx, p) {
    drawHeader(ctx, 6, 'カミュが見つめた場面');
    var x0 = 130, y0 = 602, x1 = 1040, y1 = 212;
    drawSlope(ctx, x0, y0, x1, y1, { alpha: 1, ridge: LIGHT, ridgeW: 2.3 });

    /* 上り坂の残像（0.00〜0.2850 でフェードアウト） */
    var ghostUp = 1 - Cue(p, 0.2008, 0.34);
    if (ghostUp > 0.01) {
      drawBoulder(ctx, 560, 386, 48, 0.6, { alpha: ghostUp * 0.35, warmth: 0 });
      drawSisyphus(ctx, 512, 434, 0.78, 'push', ghostUp * 0.38, { color: LIGHT, edge: LIGHT });
      txt(ctx, '誰もが目を奪われる「上り坂」', 530, 290, fNote(), _FONT, LIGHT, ghostUp * 0.85, 'center');
    }

    /* 下り坂へ向く・歩き出すシーシュポス（0.4897 向き変更 → 0.6678 歩み開始） */
    var turned = p >= 0.4897;
    var walkT = eio(p, 0.4897, 0.96);
    var u = lVal(0.98, 0.66, walkT);
    var sx = lVal(x0, x1, u);
    var sy = lVal(y0, y1, u);

    /* 古金色の淡いスポット（0.6678） */
    var spotA = Cue(p, 0.62, 0.74);
    if (spotA > 0.004) {
      glowDisc(ctx, sx, sy - 46, 128, G, 0.22 * spotA);
    }

    drawSisyphus(ctx, sx, sy, 0.92, turned ? 'walkDown' : 'stand', 1, {
      color: INK,
      edge: spotA > 0.1 ? G_HI : LIGHT,
      face: turned ? -1 : 1,
      phase: p * 6
    });

    /* 原典引用（0.7867 / 0.8641 / 0.9081） */
    var qA = Cue(p, 0.7867, 0.86);
    if (qA > 0.004) {
      drawQuoteBox(ctx, [
        { t: '「シーシュポスが私の心を捉えるのは、', a: qA },
        { t: '　この帰り道、この休止のあいだである」', a: Cue(p, 0.8641, 0.93) }
      ], 110, 126, 620, { size: fValue(), lineH: 40, padX: 26, padY: 20, alpha: qA, bar: G, border: rgbaStr(G, 0.3) });
    }
  }

  function d_sp6_conscience(ctx, p) {
    drawHeader(ctx, 6, '下り坂の休止');
    var x0 = 120, y0 = 610, x1 = 1090, y1 = 224;
    drawSlope(ctx, x0, y0, x1, y1, { alpha: 1, ridge: LIGHT, ridgeW: 2.2 });

    var u = lVal(0.76, 0.38, p);
    var sx = lVal(x0, x1, u);
    var sy = lVal(y0, y1, u);

    /* 静かな同心円（呼吸の休止 ＝ 意識の時間：0.1928〜） */
    var waveA = Cue(p, 0.1928, 0.32);
    if (waveA > 0.004) {
      var clarify = Cue(p, 0.4096, 0.56);
      for (var i = 0; i < 4; i++) {
        var ph = isReduced() ? (0.25 * (i + 1)) : ((p * 1.6 + i * 0.25) % 1);
        var rad = 32 + ph * 165;
        var col = clarify > 0.3 ? mixColor(CYAN, G, i % 2) : CYAN;
        ring(ctx, sx, sy - 54, rad, col, 1.5, waveA * (1 - ph) * 0.65);
      }
      txt(ctx, '意識の時間', sx, sy - 140, fTitle(), _TITLE_FONT, G_HI, Cue(p, 0.5270, 0.60), 'center');
    }

    drawSisyphus(ctx, sx, sy, 0.96, 'walkDown', 1, { color: INK, edge: G, face: -1, phase: p * 6.5 });

    /* 発話後半：頭上を覆う重く暗い無限ループの影（0.6012 / 0.7717 / 0.8886） */
    var loopA = Cue(p, 0.6012, 0.74);
    if (loopA > 0.004) {
      ctx.save();
      ctx.globalAlpha = loopA * 0.78;
      ctx.strokeStyle = '#3B4866';
      ctx.lineWidth = 22;
      ctx.beginPath();
      ctx.ellipse(640, 206, 370, 68, -0.05, 0, TAU);
      ctx.stroke();
      ctx.strokeStyle = rgbaStr(CRIM, 0.52 * loopA);
      ctx.lineWidth = 1.6;
      if (ctx.setLineDash) ctx.setLineDash([8, 8]);
      ctx.beginPath();
      ctx.ellipse(640, 206, 370, 68, -0.05, 0, TAU);
      ctx.stroke();
      ctx.restore();

      txt(ctx, '「また最初からだ ―― この苦しみに終わりは二度と来ない」', 640, 668, fValue(), _TITLE_FONT, LIGHT, Cue(p, 0.7717, 0.86), 'center');
    }
  }

  function d_sp6_hope_trap(ctx, p) {
    drawHeader(ctx, 6, '希望という罠を見つめる');
    var x0 = 90, y0 = 626, x1 = 1090, y1 = 278;
    drawSlope(ctx, x0, y0, x1, y1, { alpha: 0.92, ridge: LIGHT, ridgeW: 2.0 });

    /* 下り坂を歩くシーシュポス（0.8246 以降、幻から静かに目を離す） */
    var lookAway = Cue(p, 0.8246, 0.92);
    var u = lVal(0.42, 0.16, p);
    var sx = lVal(x0, x1, u);
    var sy = lVal(y0, y1, u);
    drawSisyphus(ctx, sx, sy, 0.92, 'walkDown', 1, { color: INK, edge: G, face: -1, phase: p * 5.2, headPitch: lookAway * 0.45 });

    /* 上方に浮かぶ「偽りの希望」の幻（0.1729〜0.6277、0.6755 でガラスのように砕け散る） */
    var illIn = Cue(p, 0.1729, 0.25);
    var shatter = eio(p, 0.6755, 0.82);
    var illCx = 650, illCy = 196;

    if (illIn > 0.004 && shatter < 0.98) {
      var ia = illIn * (1 - shatter);
      glowDisc(ctx, illCx, illCy, 118, G_HI, 0.22 * ia);
      ring(ctx, illCx, illCy, 76, G_HI, 1.5, ia * 0.7, [5, 5]);
      drawBoulder(ctx, illCx, illCy, 34, 0, { alpha: ia * 0.8, warmth: 0.85 });
      txt(ctx, '「今度こそ頂上で止まるかも」', illCx, illCy - 92, fNote(), _TITLE_FONT, G_HI, ia, 'center');
    }

    /* 0.303 / 0.349（実音声補正値！）：問いかけの間 */
    var qMid = Cue(p, 0.303, 0.345) * (1 - Cue(p, 0.56, 0.64));
    if (qMid > 0.004) {
      txt(ctx, '「どこに彼の苦しみがあるだろう？」', 330, 198, fValue(), _TITLE_FONT, G_HI, qMid, 'center');
      txt(ctx, '……考えてみてください。', 330, 238, fNote(), _FONT, LIGHT, Cue(p, 0.349, 0.40) * (1 - Cue(p, 0.56, 0.64)), 'center');
    }

    /* 砕け散るガラス破片と深紅の棘（0.6755） */
    if (shatter > 0.004) {
      var spFade = 1 - lookAway * 0.42;
      for (var si = 0; si < 16; si++) {
        var ang = hash01(si * 23 + 1) * TAU;
        var dist = shatter * (48 + hash01(si * 23 + 2) * 145);
        var px = illCx + Math.cos(ang) * dist;
        var py = illCy + Math.sin(ang) * dist + shatter * shatter * 46;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(ang + shatter * 2.4);
        ctx.fillStyle = si % 2 === 0 ? CRIM : rgbaStr(G_HI, 0.7);
        ctx.globalAlpha = spFade * 0.9;
        ctx.beginPath();
        ctx.moveTo(0, -14); ctx.lineTo(5, 8); ctx.lineTo(-4, 6);
        ctx.closePath(); ctx.fill();
        ctx.restore();
      }
    }

    /* サイクル図（0.4560 → 0.6755 → 0.7610：斜面より上方の夜空へすっきり配置） */
    var cycA = Cue(p, 0.4560, 0.54);
    if (cycA > 0.004) {
      /* 山の稜線（右端 x=832, y=368 付近）と交差しないよう左上の夜空余白へ配置 */
      var nodes = [
        { x: 250, y: 306, t: '希望を抱く', col: G, p0: 0.4560 },
        { x: 490, y: 306, t: '裏切られる', col: CRIM, p0: 0.6755 },
        { x: 730, y: 306, t: '絶望に砕かれる', col: CRIM, p0: 0.7610 }
      ];
      for (var ni = 0; ni < nodes.length; ni++) {
        var nd = nodes[ni];
        var na = Cue(p, nd.p0, nd.p0 + 0.06);
        if (na <= 0.004) continue;
        rectFill(ctx, nd.x - 102, nd.y - 30, 204, 60, 'rgba(14,22,40,0.92)', na, 10);
        rectStroke(ctx, nd.x - 102, nd.y - 30, 204, 60, nd.col, 1.6, na, 10);
        txt(ctx, nd.t, nd.x, nd.y + 7, fNote(), _TITLE_FONT, nd.col, na, 'center');
        if (ni < 2 && Cue(p, nodes[ni + 1].p0 - 0.02, nodes[ni + 1].p0 + 0.04) > 0.01) {
          arrow(ctx, nd.x + 106, nd.y, nodes[ni + 1].x - 108, nd.y, CRIM, 2.0, na, 9);
        }
      }
    }

    /* 結語（0.8724 / 0.9428） */
    txt(ctx, '傷つけていたのは、岩の重さではなく「淡い幻想」だった', 750, 566, fValue(), _TITLE_FONT, G_HI, Cue(p, 0.8724, 0.94), 'center');
  }

  function d_sp6_scorn(ctx, p) {
    drawHeader(ctx, 6, '眼差しが変わる瞬間');
    var flip = eio(p, 0.4874, 0.72);
    /* 反転前は中腹の斜面、反転後は「山とループ全体を見下ろす」俯瞰構図へ */
    var x0 = lVal(120, 190, flip);
    var y0 = lVal(586, 594, flip);
    var x1 = lVal(1040, 1090, flip);
    var y1 = lVal(226, 392, flip);
    drawSlope(ctx, x0, y0, x1, y1, { alpha: 1, ridge: flip > 0.5 ? G : LIGHT, ridgeW: 2.3, ridgeGlow: flip * 0.4 });

    /* 上空の「神々の罰」の鎖線（0.6941〜0.7863 で音もなくほどけて消える） */
    var chainFade = 1 - eio(p, 0.6941, 0.84);
    if (chainFade > 0.01) {
      ctx.save();
      ctx.strokeStyle = rgbaStr(LIGHT, 0.42 * chainFade);
      ctx.lineWidth = 2;
      if (ctx.setLineDash) ctx.setLineDash([7, 7]);
      ctx.beginPath();
      ctx.moveTo(310, 134); ctx.lineTo(970, 134);
      ctx.stroke();
      for (var ci = 0; ci < 5; ci++) {
        line(ctx, 360 + ci * 140, 134, 360 + ci * 140, 224 + flip * 60, LIGHT, 1.3, 0.3 * chainFade, [4, 6]);
      }
      ctx.restore();
    }

    /* 暗い無限ループの影 */
    ctx.save();
    ctx.globalAlpha = 0.55 - flip * 0.25;
    ctx.strokeStyle = '#3B4866';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.ellipse(640, lVal(260, 488, flip), 340, 56, -0.05, 0, TAU);
    ctx.stroke();
    ctx.restore();

    /* 反転前：立ち止まるシーシュポス＋現実の直視（0.3044） */
    var truthA = Cue(p, 0.3044, 0.38) * (1 - Cue(p, 0.52, 0.60));
    if (truthA > 0.004) {
      drawQuoteBox(ctx, [
        '「この岩は、次も必ず落ちる。奇跡も救いも来ない。',
        '　これが、自分に与えられた運命のすべてだ」'
      ], 140, 148, 700, { size: fNote(), lineH: 36, padX: 26, padY: 18, alpha: truthA, bar: LIGHT, border: rgbaStr(LIGHT, 0.28) });
    }

    /* 意識の視点が上空へ立ち上がり、山と岩と運命全体を見下ろす（0.4874 / 0.5883 / 0.6941） */
    if (flip < 0.99) {
      drawSisyphus(ctx, lVal(640, 640, flip), lVal(368, 476, flip), lVal(0.92, 0.62, flip), 'stand', 1 - flip * 0.65, { color: INK, edge: G, face: -1 });
    }
    if (flip > 0.02) {
      var eyeX = 640, eyeY = lVal(300, 198, flip);
      glowDisc(ctx, eyeX, eyeY, 90, G, 0.28 * flip);
      /* 扇状の明晰な視野線 */
      ctx.save();
      var cone = ctx.createLinearGradient(eyeX, eyeY, eyeX, 580);
      cone.addColorStop(0, rgbaStr(G_HI, 0.22 * flip));
      cone.addColorStop(1, rgbaStr(G, 0.0));
      ctx.fillStyle = cone;
      ctx.beginPath();
      ctx.moveTo(eyeX, eyeY);
      ctx.lineTo(150, 610);
      ctx.lineTo(1130, 610);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      line(ctx, eyeX, eyeY, 190, 594, G_HI, 1.3, flip * 0.55);
      line(ctx, eyeX, eyeY, 1090, 392, G_HI, 1.3, flip * 0.55);
      /* 高い視点のシンボル */
      disc(ctx, eyeX, eyeY, 10, G_HI, flip);
      ring(ctx, eyeX, eyeY, 22, G, 1.6, flip * 0.9);
      txt(ctx, '運命を澄んだ目で見下ろす「意識」', eyeX, eyeY - 38, fValue(), _TITLE_FONT, G_HI, Cue(p, 0.5883, 0.68), 'center');
    }

    /* 原典引用（0.8844） */
    var qEnd = Cue(p, 0.8844, 0.95);
    if (qEnd > 0.004) {
      drawQuoteBox(ctx, [
        '「毅然と見下ろすことによって、乗り越えられない運命などひとつもない」'
      ], 160, 584, 960, { size: fValue(), lineH: 36, padX: 28, padY: 18, alpha: qEnd, bar: G, color: G_HI, border: rgbaStr(G, 0.35) });
    }
  }

  function d_sp6_own_rock(ctx, p) {
    drawHeader(ctx, 6, 'ふもとの巨岩の前で');
    var floorY = 516;
    line(ctx, 70, floorY, 1210, floorY, rgbaStr(LIGHT, 0.4), 2.2, 1);

    /* 0.00〜0.2388 ふもとへ降り立つ → 0.4177 静止の間 → 0.5291 自ら一歩踏み出す → 0.6054 両手を添え、古金光が灯る！ */
    var walkIn = eo(p, 0.0, 0.22);
    var stepFwd = eio(p, 0.5291, 0.62);
    var touchWarm = eio(p, 0.6054, 0.80);

    var rockCx = 748, rockCy = floorY - 86, rockR = 104;
    var sx = lVal(260, 520, walkIn) + stepFwd * 104;
    var pose = p < 0.22 ? 'walkDown' : (stepFwd > 0.02 ? 'reach' : 'stand');

    /* 0.3068〜0.40「神々の罰」の記号影が浮かび、やがて消える */
    var penA = Cue(p, 0.3068, 0.36) * (1 - Cue(p, 0.41, 0.50));
    if (penA > 0.004) {
      ring(ctx, rockCx, rockCy, 128, CRIM, 1.4, penA * 0.65, [6, 6]);
      txt(ctx, '無理やり押させるための「罰」', rockCx, rockCy - 148, fNote(), _FONT, LIGHT, penA, 'center');
    }

    /* 巨岩：冷たい灰青 → 内側から古金色の結晶光がじわりと灯る */
    drawBoulder(ctx, rockCx, rockCy, rockR, -0.06, { alpha: 1, warmth: touchWarm });

    /* シーシュポス */
    drawSisyphus(ctx, sx, floorY, 1.32, pose, 1, {
      color: INK,
      edge: touchWarm > 0.2 ? G_HI : LIGHT,
      face: 1,
      phase: p * 6,
      reach: stepFwd
    });

    /* 両手が触れた瞬間の波紋 */
    if (p >= 0.6054 && p < 0.84) {
      var rp = Cue(p, 0.6054, 0.80);
      ring(ctx, 646, rockCy + 8, 12 + rp * 110, G_HI, 2.0, (1 - rp) * 0.85);
    }

    /* 原典引用（0.8326 / 0.9040） */
    var q1 = Cue(p, 0.8326, 0.90);
    if (q1 > 0.004) {
      drawQuoteBox(ctx, [
        { t: '「彼の運命は、彼自身のものとなる。', a: q1 },
        { t: '　彼の岩は、彼自身のものとなるのだ。」', a: Cue(p, 0.9040, 0.96), color: G_HI }
      ], 210, 558, 860, { size: fValue(), lineH: 42, padX: 30, padY: 18, alpha: q1, bar: G, border: rgbaStr(G, 0.35) });
    }
  }

  /* ================================================================== */
  /* Scene 7：結び（日常解説に戻らず、夜の山と粒と想像の余白で閉じる）     */
  /* ================================================================== */
  function d_sp7_grains(ctx, p) {
    drawHeader(ctx, 7, '夜に満ちた山と、岩の粒');
    var x0 = 120, y0 = 602, x1 = 1090, y1 = 236;
    var spark = eio(p, 0.2737, 0.56);

    /* 夜に満ちた山の斜面（無数の鉱物粒子がきめ細かにきらめく） */
    drawSlope(ctx, x0, y0, x1, y1, {
      alpha: 1,
      ridge: mixColor(LIGHT, G, spark * 0.72),
      ridgeW: 2.3,
      ridgeGlow: spark * 0.5,
      sparkles: spark,
      p: p
    });

    /* 斜面に向き直り、古金を宿した巨岩に肩を寄せるシーシュポス */
    var u = lVal(0.28, 0.38, eio(p, 0.1079, 0.92));
    var bx = lVal(x0, x1, u);
    var by = lVal(y0, y1, u);
    drawBoulder(ctx, bx + 54, by - 58, 56, u * 3.2, {
      alpha: 1,
      warmth: 0.78,
      sparkles: spark,
      p: p
    });
    drawSisyphus(ctx, bx - 22, by + 10, 0.95, 'push', 1, {
      color: INK,
      edge: G_HI,
      phase: p * 7
    });

    /* 原典引用（0.2771 / 0.3828 / 0.4650） */
    var qA = Cue(p, 0.2771, 0.36);
    if (qA > 0.004) {
      drawQuoteBox(ctx, [
        { t: '「この岩のひとつひとつの粒、', a: qA },
        { t: '　夜に満ちたこの山の鉱物のひとつひとつのきらめきが、', a: Cue(p, 0.3828, 0.46) },
        { t: '　それだけでひとつの世界を形づくる」', a: Cue(p, 0.4650, 0.54), color: G_HI }
      ], 96, 114, 720, { size: fNote(), lineH: 38, padX: 28, padY: 20, alpha: qA, bar: G, border: rgbaStr(G, 0.3) });
    }

    /* 結びの鮮やかさ（0.9191） */
    txt(ctx, '石の冷たさ、夜の静けさ、踏みしめる足の力 ―― いま、ここに', 640, 668, fNote(), _TITLE_FONT, G_HI, Cue(p, 0.70, 0.88), 'center');
  }

  function d_sp7_close(ctx, p) {
    drawHeader(ctx, 7, '結び');

    /* 終盤 0.94 以降でゆるやかに濃紺へ溶ける（p=0.90 は完全視認） */
    var fadeOut = 1 - eio(p, 0.945, 1.0) * 0.65;
    ctx.save();
    ctx.globalAlpha = fadeOut;

    var x0 = 110, y0 = 636, x1 = 1120, y1 = 278;
    drawSlope(ctx, x0, y0, x1, y1, {
      alpha: 1,
      ridge: G,
      ridgeW: 2.5,
      ridgeGlow: 0.8,
      sparkles: 0.9,
      p: p
    });

    /* 頂へと続くひとすじの古金稜線を力強く押し上げる後ろ姿 */
    var u = lVal(0.24, 0.42, eio(p, 0.0, 0.96));
    var bx = lVal(x0, x1, u);
    var by = lVal(y0, y1, u);
    drawBoulder(ctx, bx + 48, by - 52, 50, u * 3.0, {
      alpha: 1,
      warmth: 0.92,
      sparkles: 0.95,
      p: p
    });
    drawSisyphus(ctx, bx - 22, by + 10, 0.92, 'push', 1, {
      color: INK,
      edge: G_HI,
      phase: p * 6
    });

    /* 結びの二文（明朝体：0.1727 → 0.3768） */
    var l1A = Cue(p, 0.1727, 0.25);
    var l2A = Cue(p, 0.3459, 0.44);
    if (l1A > 0.004) {
      txt(ctx, '「頂上へと向かう闘いそのものだけで、人間の心を満たすには十分である。', 640, 178, fTitle(), _TITLE_FONT, INK, l1A, 'center');
    }
    if (l2A > 0.004) {
      txt(ctx, '私たちは、シーシュポスを幸福なのだと想像しなければならない。」', 640, 232, 29, _TITLE_FONT, G_HI, l2A, 'center');
    }

    /* 0.7982 / 0.8942 控えめなアンダーラインと余白の添え書き */
    var ulA = Cue(p, 0.7982, 0.88);
    if (ulA > 0.004) {
      var ulW = lVal(0, 560, eo(p, 0.7982, 0.89));
      line(ctx, 640 - ulW / 2, 250, 640 + ulW / 2, 250, G, 1.4, ulA * 0.8);
    }
    txt(ctx, 'Albert Camus, Le Mythe de Sisyphe (1942)', 640, 286, fAxis(), _TITLE_FONT, LIGHT, Cue(p, 0.5095, 0.60) * 0.85, 'center', 'alphabetic', 'italic');
    txt(ctx, '最後の想像を、私たち自身の手に委ねて', 640, 672, fNote(), _TITLE_FONT, G_HI, Cue(p, 0.865, 0.915) * 0.95, 'center');
    ctx.restore();
  }

  /* ================================================================== */
  /* 描画ディスパッチ                                                     */
  /* ================================================================== */
  var SP_DRAW = {
    'sp1-rhythm': d_sp1_rhythm,
    'sp1-collapse': d_sp1_collapse,
    'sp1-camus': d_sp1_camus,
    'sp1-question': d_sp1_question,
    'sp2-word': d_sp2_word,
    'sp2-silence': d_sp2_silence,
    'sp2-relation': d_sp2_relation,
    'sp3-temptation': d_sp3_temptation,
    'sp3-kierkegaard': d_sp3_kierkegaard,
    'sp3-leap': d_sp3_leap,
    'sp3-ground': d_sp3_ground,
    'sp4-doubt': d_sp4_doubt,
    'sp4-revolt-freedom': d_sp4_revolt_freedom,
    'sp4-passion': d_sp4_passion,
    'sp5-mortal': d_sp5_mortal,
    'sp5-punishment': d_sp5_punishment,
    'sp5-climb': d_sp5_climb,
    'sp5-fall': d_sp5_fall,
    'sp6-return': d_sp6_return,
    'sp6-conscience': d_sp6_conscience,
    'sp6-hope-trap': d_sp6_hope_trap,
    'sp6-scorn': d_sp6_scorn,
    'sp6-own-rock': d_sp6_own_rock,
    'sp7-grains': d_sp7_grains,
    'sp7-close': d_sp7_close
  };

  function drawEpisode(ctx, ds) {
    var id = ds.stepId || (ds.step && ds.step.id) || '';
    var st = ds.step || null;
    var sceneNo = st ? (st.scene || 1) : 1;
    var p = cVal(typeof ds.p === 'number' ? ds.p : 0, 0, 1);
    drawBackdrop(ctx, p, sceneNo);
    var fn = SP_DRAW[id];
    if (fn) fn(ctx, p);
  }

  /* ================================================================== */
  /* ステップ定義（AUDIO_MS = 03-sisyphus-pauses.json 実測完全一致）      */
  /* ================================================================== */
  function noopEnter() {}
  function noopTick(p, elapsedMs) {}

  var AUDIO_MS = {
    'sp1-rhythm': 28568,
    'sp1-collapse': 23882,
    'sp1-camus': 27350,
    'sp1-question': 35765,
    'sp2-word': 23780,
    'sp2-silence': 28398,
    'sp2-relation': 38470,
    'sp3-temptation': 33794,
    'sp3-kierkegaard': 43900,
    'sp3-leap': 36400,
    'sp3-ground': 36970,
    'sp4-doubt': 25150,
    'sp4-revolt-freedom': 52870,
    'sp4-passion': 35680,
    'sp5-mortal': 42613,
    'sp5-punishment': 31951,
    'sp5-climb': 33487,
    'sp5-fall': 33071,
    'sp6-return': 35510,
    'sp6-conscience': 34380,
    'sp6-hope-trap': 50250,
    'sp6-scorn': 44910,
    'sp6-own-rock': 45509,
    'sp7-grains': 34760,
    'sp7-close': 33580
  };

  var STEPS = [
    { id: 'sp1-rhythm', scene: 1, ms: AUDIO_MS['sp1-rhythm'],
      speech: '朝、目が覚める。支度をして、電車や自転車に乗る。学校や職場へ行き、決まった時間を過ごし、食事をして、また帰ってくる。夜になれば眠りにつき、翌朝また目が覚める。月曜、火曜、水曜、木曜、金曜、土曜……。たいていの日、私たちはこの決まったリズムの上を、ほとんど迷うことなく滑らかに歩いています。',
      scriptP: 0.93,
      enter: noopEnter, tick: noopTick },
    { id: 'sp1-collapse', scene: 1, ms: AUDIO_MS['sp1-collapse'],
      speech: 'ところが、ある日ふと、何の前触れもなく足が止まる瞬間が訪れます。「……あれ。自分はいったい、何のためにこれを繰り返しているんだろう？」。昨日まであんなに当たり前だった教室の風景や街並みが、急に薄っぺらな芝居の書き割りのように、よそよそしく見えてくる。……そんな不思議な感覚に襲われたことは、ないでしょうか。',
      scriptP: 0.9,
      enter: noopEnter, tick: noopTick },
    { id: 'sp1-camus', scene: 1, ms: AUDIO_MS['sp1-camus'],
      speech: '二十世紀フランスの哲学者であり作家のアルベール・カミュは、まさにこの瞬間を「舞台装置が崩れ落ちることがある」と書き留めました。「ある日ふと『なぜ？』という問いが立ち上がり、驚きを帯びたこの疲れのなかで、すべてが始まるのだ」と。一九四二年、戦火のヨーロッパで彼が著した一冊の哲学エッセイ『シーシュポスの神話』は、この小さな「なぜ？」から出発します。',
      scriptP: 0.92,
      enter: noopEnter, tick: noopTick },
    { id: 'sp1-question', scene: 1, ms: AUDIO_MS['sp1-question'],
      speech: 'ふだん私たちは、「勉強すればいい進路につながる」「頑張ればいつかきっと意味がある」と、先にある目的を信じて歩いています。けれど、「では、その先の人生そのものには、何の意味があるのか？」とどこまでも問い詰めていったら、どうなるでしょう。カミュはこの本で、たったひとつの根本的な問いを真っ正面から突きつけました。「もし私たちの人生に、最初から用意された究極のゴールや意味などないとしたら――それでも、この人生は生きるに値するのだろうか？」と。',
      scriptP: 0.97,
      enter: noopEnter, tick: noopTick },
    { id: 'sp2-word', scene: 2, ms: AUDIO_MS['sp2-word'],
      speech: 'カミュは、この問いの根っこにある状態を「不条理」と呼びました。ここでまず、言葉の意味をはっきりさせておきましょう。ふだんの会話で「不条理だ」と言うと、「理不尽な目にあう」「納得のいかないひどい扱いを受ける」といった意味で使いますよね。けれどカミュが哲学の言葉として使う「不条理」は、それとはまったく意味が違います。',
      scriptP: 0.97,
      enter: noopEnter, tick: noopTick },
    { id: 'sp2-silence', scene: 2, ms: AUDIO_MS['sp2-silence'],
      speech: '私たちの心の奥には、「はっきりした理由が知りたい」「自分がここに生きている意味を確かめて安心したい」という、どうしても抑えきれない強い願いがあります。ところが、私たちが立っているこの宇宙や自然の世界は、どれだけ真剣に問いかけても、「あなたの生きる意味はこれですよ」とは一言も答えてくれません。意地悪で隠しているのではなく、世界はただ、どこまでも静かに沈黙しているだけです。',
      scriptP: 0.97,
      enter: noopEnter, tick: noopTick },
    { id: 'sp2-relation', scene: 2, ms: AUDIO_MS['sp2-relation'],
      speech: 'カミュはこう書いています。「不条理は、人間の中にあるのでも、世界の中にあるのでもない。ふたつのものが共にその場にあることのうちにある」。もし世界が沈黙していても、人間が何も問わなければ、不条理は生まれません。逆に、人間が意味を求めても、世界が明快な答えを返してくれるなら、やはり不条理は生まれません。「意味を求める人間の叫び」と「答えを持たない世界の沈黙」。このふたつが引き裂かれることなく向き合い、張りつめている緊張関係そのもの――それが、カミュの言う「不条理」なのです。',
      scriptP: 0.96,
      enter: noopEnter, tick: noopTick },
    { id: 'sp3-temptation', scene: 3, ms: AUDIO_MS['sp3-temptation'],
      speech: '問いかけても、決して答えが返ってこない。この宙ぶらりんの緊張の中に立ち続けるのは、とても苦しいことです。だから人はつい、どうにかしてこの緊張を消して楽になろうとします。考えること自体をやめて再び元の歯車へ戻ってしまうか、あるいは、「今はわからなくても、きっといつかすべてが報われる特別な意味が用意されているはずだ」と、心地よい希望の物語で自分に目隠しをして、問いそのものに蓋をしてしまうのです。',
      scriptP: 0.97,
      enter: noopEnter, tick: noopTick },
    { id: 'sp3-kierkegaard', scene: 3, ms: AUDIO_MS['sp3-kierkegaard'],
      speech: 'ここでカミュは、先人である十九世紀の哲学者、キルケゴールと正面から向き合います。『死に至る病』を著したキルケゴールは、人間のあり方を「三階建ての家」にたとえました。目先の気楽さに流される地下室を出て、一階で自分の力だけで完璧に生きようともがく人間は、やがて自力の限界という壁にぶつかります。その限界の先、最上階の「二階」において、自分をこの世に成り立たせた「自己を措定した力」――すなわち、人間を超えた絶対的な存在である「神」のうちに「透明に根拠づく」ことで、人間はほんとうの自己を回復できるとキルケゴールは考えました。',
      scriptP: 0.96,
      enter: noopEnter, tick: noopTick },
    { id: 'sp3-leap', scene: 3, ms: AUDIO_MS['sp3-leap'],
      speech: 'カミュは、キルケゴールが不条理の痛みを誰よりも深く、誠実に見つめた思想家であることを高く評価していました。けれど、最後の最後でその結論にだけは、どうしても頷きませんでした。人間の頭ではどうしても意味がわからない、という苦しみから出発したはずなのに、最後に人間を超えた「神」や「永遠の力」を持ち出してそこに答えを預けてしまうなら――それは、「わからない」という現実を飛び越えて目をつぶる「思考の飛躍」ではないか、とカミュは問いかけたのです。',
      scriptFrames: [{ p: 0.78, label: '神の光軸と二階へ向かう放矢' }, { p: 0.97, label: '飛躍（le saut）と境界線' }],
      enter: noopEnter, tick: noopTick },
    { id: 'sp3-ground', scene: 3, ms: AUDIO_MS['sp3-ground'],
      speech: 'カミュ自身の言葉を引きましょう。「私にはわからないが、人間を超えた神のもとでは意味があるはずだ、などと言わせないでほしい。……何ものにも頼らずに生きられるかどうかを知ること、私の関心はただその一点にある」。最上階の二階へ飛び移って安心を得るのではなく、神も、約束された救いもないこの地上の床に、自分の二本の足だけで踏みとどまること。わかることと、わからないことの境界をごまかさず、澄み切った目で見つめ続けること。カミュはこの徹底した「明晰さ」を選び取ったのです。',
      scriptP: 0.97,
      enter: noopEnter, tick: noopTick },
    { id: 'sp4-doubt', scene: 4, ms: AUDIO_MS['sp4-doubt'],
      speech: 'ここまで聞いて、きっとこう思う人が多いはずです。「ちょっと待ってほしい。最初から用意された意味もない、いつか報われるという保証もない、神様のような救いにも頼らない。そんな冷たい現実を認めてしまったら、人間は絶望して、『どうせ何をやっても無駄だ』と投げやりになるしかないじゃないか」と。……とても自然な疑問です。',
      scriptP: 0.97,
      enter: noopEnter, tick: noopTick },
    { id: 'sp4-revolt-freedom', scene: 4, ms: AUDIO_MS['sp4-revolt-freedom'],
      speech: 'ところがカミュは、そこから正反対の結論を引き出します。第一に、意味がないと知りながら、投げ出さず、都合のいい嘘にも逃げず、自分の目で世界と向き合い続けること。その一歩も引かない態度そのものが、人間の気高い誇り――カミュの言う「反抗」になります。そして第二に、もし仮に、あなたの人生に「最初から決められたたったひとつの正解や脚本」が用意されていたとしたら、どうでしょう。あなたはただ、その脚本どおりに演じるだけの存在になってしまいます。最初から決まった意味や脚本などないということは、裏を返せば、次の一歩をどう踏み出すかは、他の誰でもないあなた自身に開かれている――つまり、ほんとうの「自由」がそこにあるということなのです。',
      scriptP: 0.98,
      enter: noopEnter, tick: noopTick },
    { id: 'sp4-passion', scene: 4, ms: AUDIO_MS['sp4-passion'],
      speech: 'さらに第三に、「いつか遠い未来にある究極のゴール」のために今日を犠牲にする必要がなくなるからこそ、いま目の前にある風や光、自分の行動のひとつひとつの手触りを、余すところなく味わい尽くすことができる。カミュはそれを「情熱」と呼び、「投げ出すことへの誘いだったものを、意識の働きひとつで、生きるルールへと変えるのだ」と宣言しました。……そしてこの本の最後の章で、カミュはこの生き方のすべてを、あるひとりの男の姿に重ね合わせます。',
      scriptFrames: [{ p: 0.78, label: '反抗・自由・情熱の三角形' }, { p: 0.97, label: '山の稜線の影' }],
      enter: noopEnter, tick: noopTick },
    { id: 'sp5-mortal', scene: 5, ms: AUDIO_MS['sp5-mortal'],
      speech: '本の題名にもなっているギリシャ神話の人物、シーシュポスです。彼は神々の秘密を漏らし、死神を欺いたことで神々の怒りを買いました。けれどカミュが何より心を寄せたのは、彼が罰を受けたもうひとつの理由です。死の間際、一度だけ地上へ戻る許しを得たシーシュポスは、きらめく水面や太陽の光、温かな石や海の匂いといった「この地上の生」があまりにも愛おしくて、冥界へ戻る約束を破り、地上に居残り続けたのです。やがて彼は神々に引きずり戻され、冥界の闇の中で、ひとつの岩が彼を待っていました。',
      scriptFrames: [{ p: 0.62, label: '地上の水面と太陽の記憶' }, { p: 0.99, label: '冥界の闇で待つ巨岩' }],
      enter: noopEnter, tick: noopTick },
    { id: 'sp5-punishment', scene: 5, ms: AUDIO_MS['sp5-punishment'],
      speech: '神々がシーシュポスに与えた罰は、自分の背丈よりも大きな巨岩を、急な山の頂上まで押し上げることでした。しかも、ようやく頂上へ届いた瞬間、岩は自らの重みでふもとまで転がり落ちてしまい、また最初から押し上げなければなりません。これが永遠に続きます。神々はこう考えました。「何の成果も残らず、いつか終わるという希望も一切ない労働ほど、人間の心を打ち砕く恐ろしい罰はない」と。',
      scriptP: 0.985,
      enter: noopEnter, tick: noopTick },
    { id: 'sp5-climb', scene: 5, ms: AUDIO_MS['sp5-climb'],
      speech: 'カミュの筆は、岩を押し上げるシーシュポスの体を、息づかいが聞こえるほど生々しく描き出します。苦しみに歪む顔。冷たい岩肌にぴたりと押し当てられた頬。泥にまみれた巨岩の重みを必死に受け止める肩と、砂利を踏みしめて突っ張る足。肺は焼けつき、腕は震え、それでも一寸、また一寸と、彼は斜面を押し上げていきます。あと少し、あと一歩で、ついに頂上へ届く――。',
      scriptP: 0.96,
      enter: noopEnter, tick: noopTick },
    { id: 'sp5-fall', scene: 5, ms: AUDIO_MS['sp5-fall'],
      speech: 'そして、頂上にたどり着いた、まさにその瞬間です。限界まで張りつめていた彼の手をすり抜け、巨岩は自らの重みに引かれてぐらりと傾き――轟音とともに斜面を跳ねながら、あっという間に遠い谷底の闇へと転がり落ちていきます。何時間もかけた全身の苦闘が、たった数秒で跡形もなくゼロに還る。頂上には、ひとり取り残されたシーシュポスの荒い息と、深い静寂だけが残されます。',
      scriptFrames: [{ p: 0.47, label: '斜面を跳ね落ちる巨岩' }, { p: 0.90, label: '山頂に残された静寂' }],
      enter: noopEnter, tick: noopTick },
    { id: 'sp6-return', scene: 6, ms: AUDIO_MS['sp6-return'],
      speech: 'この神話を聞くとき、誰もが「必死に岩を押し上げている苦しい姿」に目を奪われます。けれどカミュがじっと目を凝らしたのは、まったく別の場面でした。岩が谷底へ転がり落ちていったあと、頂上に立つシーシュポスがくるりと向きを変え、ふもとの岩へ向かって一歩ずつ山を下りていく――あの「下り坂の時間」です。カミュは書きます。「シーシュポスが私の心を捉えるのは、この帰り道、この休止のあいだである」と。',
      scriptP: 0.96,
      enter: noopEnter, tick: noopTick },
    { id: 'sp6-conscience', scene: 6, ms: AUDIO_MS['sp6-conscience'],
      speech: '岩を押している最中は、ただ目の前の重さに耐えることで精一杯です。けれど、岩から離れたこの下り坂のあいだ、張りつめていた筋肉がゆるみ、呼吸が整うにつれて、彼の頭は氷のように澄みわたっていきます。カミュはこの下り坂を「意識の時間」と呼びました。澄みわたった彼の心に、まず重くのしかかってくるのは、冷たい現実です。「また最初からだ。あのふもとには岩が待っていて、この苦しみに終わりは二度と来ないのだ」と。',
      scriptP: 0.93,
      enter: noopEnter, tick: noopTick },
    { id: 'sp6-hope-trap', scene: 6, ms: AUDIO_MS['sp6-hope-trap'],
      speech: '下り坂を一歩ずつ踏みしめながら、シーシュポスはその苦しみの正体を見つめます。カミュはこう問いかけます。「もし一歩ごとに『今度こそ頂上で岩が止まるかもしれない』という希望が彼を支えていたとしたら、いったいどこに彼の苦しみがあるだろう？」。……考えてみてください。もしシーシュポスが、「次こそは岩が止まるかもしれない」「いつか神々が許して、この罰を終わらせてくれるかもしれない」という希望にしがみついて岩を押していたら、どうなるでしょうか。岩が転がり落ちるたび、彼の心は何度でも期待を裏切られ、そのたびに神々の狙いどおり、深い絶望に打ち砕かれ続けたはずです。自分をほんとうに傷つけていたのは、岩の重さではなく、「いつか救われるかもしれない」という淡い幻想の方だったのです。',
      scriptFrames: [{ p: 0.55, label: '偽りの希望の幻' }, { p: 0.97, label: '砕けた幻想と3つの局面' }],
      enter: noopEnter, tick: noopTick },
    { id: 'sp6-scorn', scene: 6, ms: AUDIO_MS['sp6-scorn'],
      speech: '下り坂の途中で、シーシュポスの眼差しが変わります。彼はもう、空の上にいる神々を仰いで許しを乞うこともしません。「次こそ止まるかもしれない」と自分に嘘をつくこともしません。「この岩は、次も必ず落ちる。奇跡も救いも来ない。これが、自分に与えられた運命のすべてだ」。そう一点の曇りもなく見極めた瞬間――不思議な逆転が起きます。絶望をごまかす希望さえ手放し、自分の運命を隅から隅まで澄んだ目で見下ろしている人間を、神々はそれ以上、どんな罰で脅すことができるでしょうか。カミュは書きます。「毅然と見下ろすことによって、乗り越えられない運命などひとつもない」と。',
      scriptP: 0.97,
      enter: noopEnter, tick: noopTick },
    { id: 'sp6-own-rock', scene: 6, ms: AUDIO_MS['sp6-own-rock'],
      speech: '重く、しかし乱れのない確かな足取りで、シーシュポスはふもとへ降り立ちます。目の前には、さきほど転がり落ちた巨大な岩が、冷たく静かに横たわっています。神々はそれを、「無理やり押させるための罰」としてそこに置きました。けれど今、誰に急かされるでも、誰に命じられるでもなく、自ら一歩前へ進み出て、そのざらついた岩肌に自分の両手を重ねるのは――他の誰でもない、シーシュポス自身の意思です。その瞬間、カミュの言葉が響きます。「彼の運命は、彼自身のものとなる。彼の岩は、彼自身のものとなるのだ」。',
      scriptFrames: [{ p: 0.37, label: '冷たい灰青の巨岩と罰' }, { p: 0.97, label: '内から灯る古金の光' }],
      enter: noopEnter, tick: noopTick },
    { id: 'sp7-grains', scene: 7, ms: AUDIO_MS['sp7-grains'],
      speech: '神々の支配が消え去った静かな山で、シーシュポスは再び斜面へと向き直ります。カミュは最後の情景を、こう描いています。「この岩のひとつひとつの粒、夜に満ちたこの山の鉱物のひとつひとつのきらめきが、それだけでひとつの世界を形づくる」。約束されたゴールはどこにもありません。けれど、頬に触れる石の確かな冷たさも、夜の山の深い静けさも、大地を踏みしめる自分の足の力も、いまこの瞬間、驚くほど鮮やかにそこにあります。',
      scriptP: 0.94,
      enter: noopEnter, tick: noopTick },
    { id: 'sp7-close', scene: 7, ms: AUDIO_MS['sp7-close'],
      speech: 'そしてカミュは、この本の最後を、たったふたつの文で締めくくりました。「頂上へと向かう闘いそのものだけで、人間の心を満たすには十分である。私たちは、シーシュポスを幸福なのだと想像しなければならない」。……カミュは、「シーシュポスは幸福だった」と物語を閉じてはいません。「幸福なのだと想像しなければならない」――そう書き残して、最後の想像を、いまこの山を見つめている私たち自身の手に委ねたのです。',
      scriptP: 0.93,
      enter: noopEnter, tick: noopTick }
  ];

  /* カードサムネイル SVG：冥界の急斜面・巨岩・古金色の稜線・意識の光 */
  var CARD_SVG = (function () {
    var s = '<svg viewBox="0 0 120 72" xmlns="http://www.w3.org/2000/svg" fill="none" aria-hidden="true">';
    s += '<rect x="2" y="2" width="116" height="68" rx="10" fill="#0B1325" stroke="#D9B464" stroke-opacity="0.48" stroke-width="1.2"/>';
    s += '<circle cx="88" cy="18" r="10" fill="#D9B464" fill-opacity="0.14"/>';
    s += '<circle cx="88" cy="18" r="2.2" fill="#F2D894"/>';
    s += '<path d="M8 62 L94 20 L114 34 L114 68 L8 68 Z" fill="#14223D"/>';
    s += '<path d="M8 62 L94 20" stroke="#D9B464" stroke-width="2" stroke-linecap="round"/>';
    s += '<path d="M94 20 L114 34" stroke="#9AA9C4" stroke-opacity="0.55" stroke-width="1.2"/>';
    s += '<polygon points="48,38 56,28 69,29 74,38 68,48 54,48" fill="#1C2C4A" stroke="#D9B464" stroke-width="1.6"/>';
    s += '<path d="M56 28 L61 39 L68 48" stroke="#F2D894" stroke-opacity="0.85" stroke-width="1.1"/>';
    s += '<path d="M36 52 L44 43 L50 41" stroke="#F2EFE9" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>';
    s += '<circle cx="46" cy="37" r="2.6" fill="#F2EFE9"/>';
    s += '<circle cx="24" cy="20" r="1" fill="#F2EFE9" fill-opacity="0.55"/>';
    s += '<circle cx="42" cy="15" r="0.9" fill="#67C3E0" fill-opacity="0.6"/>';
    s += '<circle cx="64" cy="13" r="1" fill="#F2D894" fill-opacity="0.7"/>';
    s += '</svg>';
    return s;
  })();

  registerEpisode({
    key: 'sisyphus',
    order: 3,
    fieldKey: 'philosophy',
    accent: '#D9B464',
    voiceScale: 1.0,
    title: 'カミュ『シーシュポスの神話』',
    cardTitle: 'カミュ『シーシュポスの神話』',
    short: '「不条理」のなかで、なお生きるということ',
    sub: '日常の「なぜ？」から、冥界の下り坂へ',
    durationLabel: '約 15 分',
    cardMeta: '哲学・全7シーン・約15分',
    cardSvg: CARD_SVG,
    sceneTitles: SCENE_TITLES,
    endTitle: 'シーシュポスを幸福なのだと想像する',
    endText: '最後の想像を、いまこの山を見つめているあなた自身の手に。',
    audioMs: AUDIO_MS,
    steps: STEPS,
    draw: drawEpisode,
    resetState: function () {},
    resetStep: function () {}
  });
})();
