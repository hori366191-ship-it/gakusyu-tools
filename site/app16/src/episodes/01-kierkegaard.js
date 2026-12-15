/* =====================================================================
 * 学問小話 01 キルケゴール『死に至る病』（第5稿・全7シーン30ステップ）
 * 濃紺アカデミック Canvas 実装
 *
 *   - 進行は実音声進捗 p（drawState.p）1本のみ。Cue(p, a, b) で同期。
 *   - 音声時刻表は docs/app16-scripts/02-kierkegaard-pauses.json の p_slot に一致。
 *   - 文字サイズ: fsAxis()=18 / fsNote()=19 / fsValue()=23 / fsTitle()=27 基準。
 * ===================================================================== */
(function () {
  'use strict';

  var KG = {
    gold: '#D9B464',
    ink: '#F2EFE9',
    light: '#9AA9C4',
    cyan: '#67C3E0',
    crimson: '#DF6D6D',
    emerald: '#5CC6A0',
    amber: '#E8A855',
    p: 0,
    el: 0
  };

  var KG_TITLES = [
    '冒頭の定義――世界で最も奇妙な一節',
    '総合と自己――「モノ」ではなく「働き」としての自分',
    '与えられた土台――なぜ絶望に「ふたつ」の形が生まれるのか',
    '「死に至る病」の正体――気分ではなく、バランスの崩れ',
    '気づかない絶望――なぜ「悩みがない」ことが病なのか',
    '病になりうることの誇り、そして最上階「二階」の公式',
    '生活と学問をつなぐ橋――もう一度、冒頭の定義を読む'
  ];

  /* ------------------------------------------------------------------
   * 基本ヘルパー
   * ------------------------------------------------------------------ */
  function Cue(p, a, b) { return clamp((p - a) / Math.max(0.001, b - a), 0, 1); }
  function rnd(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function amb() {
    var t = (typeof performance !== 'undefined' && performance.now) ? performance.now() / 1000 : 0;
    return REDUCED ? t * 0.18 : t;
  }
  function ease(t) { return easeOutCubic(clamp(t, 0, 1)); }
  function easeIO(t) { return easeInOutCubic(clamp(t, 0, 1)); }
  function withA(ctx, a, fn) {
    if (!(a > 0.001)) return;
    ctx.save();
    ctx.globalAlpha *= clamp(a, 0, 1);
    fn();
    ctx.restore();
  }

  function kFont(size, opt) {
    opt = opt || {};
    return (opt.italic ? 'italic ' : '') + (opt.weight || '400') + ' ' + size + 'px ' +
      (opt.serif ? TITLE_FONT : FONT);
  }
  function kText(ctx, s, x, y, opt) {
    opt = opt || {};
    ctx.save();
    ctx.font = kFont(opt.size || 19, opt);
    ctx.fillStyle = opt.color || KG.ink;
    ctx.globalAlpha *= clamp(opt.alpha === undefined ? 1 : opt.alpha, 0, 1);
    ctx.textAlign = opt.align || 'left';
    ctx.textBaseline = opt.baseline || 'middle';
    if (opt.glow) { ctx.shadowColor = opt.glowColor || 'rgba(217,180,100,0.55)'; ctx.shadowBlur = opt.glow; }
    ctx.fillText(s, x, y);
    ctx.restore();
  }

  var KG_NO_START = '、。」』）！？：；…';
  var KG_NO_END = '「『（';
  function kWrap(ctx, s, maxW, size, opt) {
    opt = opt || {};
    ctx.save();
    ctx.font = kFont(size, opt);
    var lines = [];
    var cur = '';
    for (var i = 0; i < s.length; i++) {
      var ch = s.charAt(i);
      if (ch === '\n') { lines.push(cur); cur = ''; continue; }
      var test = cur + ch;
      if (cur && ctx.measureText(test).width > maxW && KG_NO_START.indexOf(ch) < 0) {
        if (KG_NO_END.indexOf(cur.charAt(cur.length - 1)) >= 0) {
          var last = cur.charAt(cur.length - 1);
          lines.push(cur.slice(0, -1));
          cur = last + ch;
        } else {
          lines.push(cur);
          cur = ch;
        }
      } else {
        cur = test;
      }
    }
    if (cur) lines.push(cur);
    ctx.restore();
    return lines;
  }

  function kPara(ctx, s, x, top, maxW, opt) {
    opt = opt || {};
    var size = opt.size || 19;
    var lh = opt.lh || Math.round(size * 1.5);
    var lines = kWrap(ctx, s, maxW, size, opt);
    for (var i = 0; i < lines.length; i++) {
      kText(ctx, lines[i], x, top + i * lh, {
        size: size, color: opt.color, alpha: opt.alpha, serif: opt.serif,
        weight: opt.weight, align: opt.align, baseline: 'top', glow: opt.glow
      });
    }
    return lines.length * lh;
  }

  function kRichLine(ctx, line, x, top, size, opt, keywords, alpha) {
    opt = opt || {};
    if (!(alpha > 0.001)) return;
    ctx.save();
    ctx.font = kFont(size, opt);
    var w = ctx.measureText(line).width;
    var left = opt.align === 'center' ? x - w / 2 : (opt.align === 'right' ? x - w : x);
    ctx.globalAlpha *= clamp(alpha, 0, 1);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = opt.color || KG.ink;
    if (opt.glow) { ctx.shadowColor = opt.glowColor || 'rgba(217,180,100,0.55)'; ctx.shadowBlur = opt.glow; }
    ctx.fillText(line, left, top);
    ctx.shadowBlur = 0;
    for (var k = 0; k < keywords.length; k++) {
      var kw = keywords[k];
      if (!kw) continue;
      var from = 0;
      while (from < line.length) {
        var idx = line.indexOf(kw, from);
        if (idx < 0) break;
        var px = left + ctx.measureText(line.slice(0, idx)).width;
        var sw = ctx.measureText(kw).width;
        ctx.strokeStyle = 'rgba(217,180,100,0.9)';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(px, top + size + 3);
        ctx.lineTo(px + sw, top + size + 3);
        ctx.stroke();
        from = idx + kw.length;
      }
    }
    ctx.restore();
  }

  function kRR(ctx, x, y, w, h, r) {
    r = Math.min(r === undefined ? 10 : r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }
  function kPanel(ctx, x, y, w, h, opt) {
    opt = opt || {};
    ctx.save();
    var a = opt.alpha === undefined ? 1 : clamp(opt.alpha, 0, 1);
    if (!(a > 0.001)) { ctx.restore(); return; }
    ctx.globalAlpha *= a;
    kRR(ctx, x, y, w, h, opt.r === undefined ? 14 : opt.r);
    if (opt.fill !== false) {
      ctx.fillStyle = opt.fill || 'rgba(20,34,61,0.58)';
      ctx.fill();
    }
    if (opt.stroke !== false) {
      ctx.strokeStyle = opt.stroke || 'rgba(217,180,100,0.38)';
      ctx.lineWidth = opt.lw || 1.2;
      ctx.stroke();
    }
    ctx.restore();
  }
  function kArrow(ctx, x1, y1, x2, y2, color, lw, head, alpha) {
    ctx.save();
    ctx.globalAlpha *= clamp(alpha === undefined ? 1 : alpha, 0, 1);
    if (!(alpha > 0.001)) { ctx.restore(); return; }
    ctx.strokeStyle = color || KG.gold;
    ctx.fillStyle = color || KG.gold;
    ctx.lineWidth = lw || 1.8;
    ctx.lineCap = 'round';
    var dx = x2 - x1, dy = y2 - y1;
    var len = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / len, uy = dy / len;
    var hs = head || 10;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2 - ux * hs * 0.7, y2 - uy * hs * 0.7);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - ux * hs - uy * hs * 0.5, y2 - uy * hs + ux * hs * 0.5);
    ctx.lineTo(x2 - ux * hs + uy * hs * 0.5, y2 - uy * hs - ux * hs * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  function kRing(ctx, cx, cy, r, color, lw, alpha, dash) {
    ctx.save();
    var a = alpha === undefined ? 1 : clamp(alpha, 0, 1);
    if (!(a > 0.001)) { ctx.restore(); return; }
    ctx.globalAlpha *= a;
    ctx.strokeStyle = color || KG.gold;
    ctx.lineWidth = lw || 1.5;
    if (dash) ctx.setLineDash(dash);
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(0.1, r), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  function kArc(ctx, cx, cy, r, a0, a1, color, lw, alpha, dash) {
    ctx.save();
    var a = alpha === undefined ? 1 : clamp(alpha, 0, 1);
    if (!(a > 0.001)) { ctx.restore(); return; }
    ctx.globalAlpha *= a;
    ctx.strokeStyle = color || KG.gold;
    ctx.lineWidth = lw || 1.5;
    if (dash) ctx.setLineDash(dash);
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(0.1, r), a0, a1);
    ctx.stroke();
    ctx.restore();
  }
  function kPill(ctx, label, x, y, opt) {
    opt = opt || {};
    var size = opt.size || 19;
    ctx.save();
    ctx.font = kFont(size, opt);
    var w = ctx.measureText(label).width + (opt.padX === undefined ? 16 : opt.padX) * 2;
    var h = opt.h || Math.round(size * 1.85);
    var left = opt.align === 'center' ? x - w / 2 : (opt.align === 'right' ? x - w : x);
    kPanel(ctx, left, y - h / 2, w, h, {
      r: h / 2, fill: opt.fill || 'rgba(16,28,52,0.86)',
      stroke: opt.stroke || 'rgba(217,180,100,0.45)', alpha: opt.alpha, lw: opt.lw || 1.2
    });
    kText(ctx, label, left + w / 2, y + 1, {
      size: size, color: opt.color || KG.ink, align: 'center',
      serif: opt.serif, weight: opt.weight, alpha: opt.alpha
    });
    ctx.restore();
    return w;
  }
  function kGear(ctx, cx, cy, r, teeth, rot, color, lw, alpha) {
    ctx.save();
    var a = alpha === undefined ? 1 : clamp(alpha, 0, 1);
    if (!(a > 0.001)) { ctx.restore(); return; }
    ctx.globalAlpha *= a;
    ctx.strokeStyle = color || KG.cyan;
    ctx.lineWidth = lw || 1.5;
    var n = teeth * 2;
    ctx.beginPath();
    for (var i = 0; i < n * 2; i++) {
      var ang = rot + (Math.PI * 2 * i) / (n * 2);
      var rr = (i % 2 === 0) ? r : r * 1.16;
      var px = cx + Math.cos(ang) * rr;
      var py = cy + Math.sin(ang) * rr;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.42, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.14, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
  function kSpiral(ctx, cx, cy, rIn, rOut, turns, rot, color, lw, alpha) {
    ctx.save();
    var a = alpha === undefined ? 1 : clamp(alpha, 0, 1);
    if (!(a > 0.001)) { ctx.restore(); return; }
    ctx.globalAlpha *= a;
    ctx.strokeStyle = color || KG.crimson;
    ctx.lineWidth = lw || 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    var steps = 420;
    for (var i = 0; i <= steps; i++) {
      var u = i / steps;
      var ang = rot + u * turns * Math.PI * 2;
      var r = rIn + (rOut - rIn) * Math.pow(1 - u, 1.5);
      var px = cx + Math.cos(ang) * r;
      var py = cy + Math.sin(ang) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();
  }

  /* 自己回帰の環（弧＋矢印） */
  function kSelfRing(ctx, cx, cy, r, rot, color, lw, alpha, dash) {
    ctx.save();
    var a = alpha === undefined ? 1 : clamp(alpha, 0, 1);
    if (!(a > 0.001)) { ctx.restore(); return; }
    ctx.globalAlpha *= a;
    ctx.strokeStyle = color || KG.gold;
    ctx.lineWidth = lw || 2;
    if (dash) ctx.setLineDash(dash);
    var a0 = rot - Math.PI * 0.72;
    var a1 = rot + Math.PI * 1.18;
    ctx.beginPath();
    ctx.arc(cx, cy, r, a0, a1);
    ctx.stroke();
    ctx.setLineDash([]);
    var hx = cx + Math.cos(a1) * r;
    var hy = cy + Math.sin(a1) * r;
    var tx = -Math.sin(a1), ty = Math.cos(a1);
    var nx = Math.cos(a1), ny = Math.sin(a1);
    var hs = Math.min(12, r * 0.24);
    ctx.beginPath();
    ctx.moveTo(hx + tx * hs, hy + ty * hs);
    ctx.lineTo(hx - nx * hs * 0.6, hy - ny * hs * 0.6);
    ctx.lineTo(hx + nx * hs * 0.6, hy + ny * hs * 0.6);
    ctx.closePath();
    ctx.fillStyle = color || KG.gold;
    ctx.fill();
    ctx.restore();
  }

  /* 幾何学歯車・多面体 */
  function kPolyhedron(ctx, cx, cy, R, rotY, rotX, op) {
    op = op || {};
    var phi = (1 + Math.sqrt(5)) / 2;
    var raw = [
      [0, 1, phi], [0, -1, phi], [0, 1, -phi], [0, -1, -phi],
      [1, phi, 0], [-1, phi, 0], [1, -phi, 0], [-1, -phi, 0],
      [phi, 0, 1], [-phi, 0, 1], [phi, 0, -1], [-phi, 0, -1]
    ];
    var edges = [];
    for (var i = 0; i < raw.length; i++) {
      for (var j = i + 1; j < raw.length; j++) {
        var dx = raw[i][0] - raw[j][0], dy = raw[i][1] - raw[j][1], dz = raw[i][2] - raw[j][2];
        var d = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (Math.abs(d - 2) < 0.01) edges.push([i, j]);
      }
    }
    var pts = raw.map(function (v) {
      var x = v[0], y = v[1], z = v[2];
      var x1 = x * Math.cos(rotY) + z * Math.sin(rotY);
      var z1 = -x * Math.sin(rotY) + z * Math.cos(rotY);
      var y1 = y * Math.cos(rotX) - z1 * Math.sin(rotX);
      var z2 = y * Math.sin(rotX) + z1 * Math.cos(rotX);
      var s = 1 / (1 + z2 * 0.10);
      return { x: cx + (x1 * R * s) / 1.902, y: cy + (y1 * R * s) / 1.902, z: z2 };
    });
    var baseA = op.alpha === undefined ? 1 : clamp(op.alpha, 0, 1);
    if (!(baseA > 0.001)) return pts;
    ctx.save();
    ctx.strokeStyle = op.color || KG.gold;
    ctx.lineWidth = op.lw || 1.5;
    ctx.lineJoin = 'round';
    for (var k = 0; k < edges.length; k++) {
      var a = pts[edges[k][0]], b = pts[edges[k][1]];
      ctx.globalAlpha = baseA * (0.45 + 0.55 * clamp((a.z + b.z + 2) / 4, 0, 1));
      if (op.dash) ctx.setLineDash(op.dash);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    ctx.restore();
    return pts;
  }

  /* 三階建ての家（建築断面図） */
  function kHouseWindow(ctx, x, y, w, h, lit, rgb, strokeC, closed) {
    ctx.save();
    if (lit > 0.001 && !closed) {
      var lg = ctx.createLinearGradient(0, y, 0, y + h);
      lg.addColorStop(0, 'rgba(' + rgb + ',' + (0.85 * lit).toFixed(3) + ')');
      lg.addColorStop(1, 'rgba(' + rgb + ',' + (0.38 * lit).toFixed(3) + ')');
      ctx.fillStyle = lg;
      ctx.fillRect(x, y, w, h);
    } else {
      ctx.fillStyle = 'rgba(6,11,22,0.78)';
      ctx.fillRect(x, y, w, h);
    }
    ctx.strokeStyle = closed ? 'rgba(154,169,196,0.55)' : strokeC;
    ctx.lineWidth = 1.3;
    ctx.strokeRect(x, y, w, h);
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h);
    ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2);
    ctx.stroke();
    ctx.restore();
  }

  function kHouse(ctx, x, y, w, h, op) {
    op = op || {};
    var L = op.lights || {};
    var baseA = op.alpha === undefined ? 1 : clamp(op.alpha, 0, 1);
    if (!(baseA > 0.001)) return null;
    ctx.save();
    ctx.globalAlpha *= baseA;
    var eave = y + h * 0.20;
    var base = y + h;
    var fh = (base - eave) / 3;
    var wallX = x + w * 0.07;
    var wallW = w * 0.86;
    var strokeC = op.stroke || 'rgba(242,239,233,0.74)';
    var hatchC = op.hatch || 'rgba(242,239,233,0.20)';
    var lw = op.lw || 1.7;

    function glowAt(top, bottom, rgb, a, w0) {
      if (!(a > 0.001)) return;
      var grd = ctx.createLinearGradient(0, top, 0, bottom);
      grd.addColorStop(0, 'rgba(' + rgb + ',' + (0.36 * a).toFixed(3) + ')');
      grd.addColorStop(1, 'rgba(' + rgb + ',' + (0.10 * a).toFixed(3) + ')');
      ctx.fillStyle = grd;
      ctx.fillRect(wallX + 2, top + 2, wallW - 4, bottom - top - 4);
    }
    glowAt(eave + 2 * fh, base, '217,180,100', L.basement || 0);
    glowAt(eave + fh, eave + 2 * fh, '170,184,210', L.first || 0);
    glowAt(eave, eave + fh, '217,180,100', L.second || 0);
    if (op.firstCrimson) {
      var fc = op.firstCrimson;
      ctx.save();
      ctx.globalAlpha *= 0.55 * fc;
      var wg = ctx.createLinearGradient(wallX, 0, wallX + wallW, 0);
      wg.addColorStop(0, 'rgba(223,109,109,0)');
      wg.addColorStop(0.5, 'rgba(223,109,109,0.5)');
      wg.addColorStop(1, 'rgba(223,109,109,0)');
      ctx.fillStyle = wg;
      ctx.fillRect(wallX + 2, eave + fh + 2, wallW - 4, fh - 4);
      ctx.restore();
    }

    /* 外壁・屋根 */
    ctx.strokeStyle = strokeC;
    ctx.lineWidth = lw;
    ctx.lineJoin = 'round';
    ctx.strokeRect(wallX, eave, wallW, base - eave);
    ctx.beginPath();
    ctx.moveTo(x - w * 0.03, eave);
    ctx.lineTo(x + w * 0.5, y);
    ctx.lineTo(x + w * 1.03, eave);
    ctx.closePath();
    ctx.stroke();

    /* 屋根のハッチング */
    ctx.save();
    ctx.lineWidth = 1;
    ctx.strokeStyle = hatchC;
    for (var ri = 1; ri < 6; ri++) {
      var ry = y + (eave - y) * (ri / 6);
      var rw = (w * 0.5) * (ri / 6);
      ctx.beginPath();
      ctx.moveTo(x + w * 0.5 - rw, ry);
      ctx.lineTo(x + w * 0.5 + rw, ry);
      ctx.stroke();
    }
    ctx.restore();

    /* 階の区切り */
    ctx.beginPath();
    ctx.moveTo(wallX, eave + fh); ctx.lineTo(wallX + wallW, eave + fh);
    ctx.moveTo(wallX, eave + 2 * fh); ctx.lineTo(wallX + wallW, eave + 2 * fh);
    ctx.stroke();

    /* 壁の細かな陰影 */
    ctx.save();
    ctx.strokeStyle = hatchC;
    ctx.lineWidth = 1;
    for (var fy = 0; fy < 3; fy++) {
      var fyTop = eave + fy * fh;
      for (var hi = 0; hi < 7; hi++) {
        var hx = wallX + wallW * (0.03 + hi * 0.14);
        ctx.beginPath();
        ctx.moveTo(hx, fyTop + 9); ctx.lineTo(hx + 5, fyTop + 4);
        ctx.moveTo(hx, fyTop + fh - 4); ctx.lineTo(hx + 5, fyTop + fh - 9);
        ctx.stroke();
      }
    }
    ctx.restore();

    /* 基礎 */
    ctx.save();
    ctx.strokeStyle = strokeC;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(x - w * 0.05, base); ctx.lineTo(x + w * 1.05, base);
    ctx.stroke();
    ctx.strokeStyle = hatchC;
    ctx.lineWidth = 1;
    for (var fi = 0; fi < 11; fi++) {
      var fx = x + w * (0.03 + fi * 0.095);
      ctx.beginPath();
      ctx.moveTo(fx, base); ctx.lineTo(fx + 8, base + 9);
      ctx.stroke();
    }
    ctx.restore();

    /* 窓・扉 */
    var bw = wallW * 0.15;
    kHouseWindow(ctx, wallX + wallW * 0.18, eave + 2 * fh + fh * 0.28, bw, fh * 0.34, L.basement || 0, '217,180,100', strokeC);
    kHouseWindow(ctx, wallX + wallW * 0.64, eave + 2 * fh + fh * 0.28, bw, fh * 0.34, L.basement || 0, '217,180,100', strokeC);
    kHouseWindow(ctx, wallX + wallW * 0.15, eave + fh + fh * 0.24, wallW * 0.11, fh * 0.52, L.first || 0, '210,220,238', strokeC);
    kHouseWindow(ctx, wallX + wallW * 0.62, eave + fh + fh * 0.26, wallW * 0.22, fh * 0.36, L.first || 0, '210,220,238', strokeC);
    if (op.secondClosed) {
      kHouseWindow(ctx, wallX + wallW * 0.36, eave + fh * 0.20, wallW * 0.28, fh * 0.42, 0, '217,180,100', strokeC, true);
    } else {
      kHouseWindow(ctx, wallX + wallW * 0.34, eave + fh * 0.18, wallW * 0.32, fh * 0.44, L.second || 0, '217,180,100', strokeC);
    }

    /* 階段の気配 */
    ctx.save();
    ctx.globalAlpha *= 0.45;
    ctx.strokeStyle = strokeC;
    ctx.lineWidth = 1;
    var stX = wallX + wallW * 0.46;
    for (var si = 0; si < 5; si++) {
      ctx.beginPath();
      ctx.moveTo(stX + si * 8, eave + 2 * fh - 3 - si * 2);
      ctx.lineTo(stX + si * 8 + 7, eave + 2 * fh - 3 - si * 2);
      ctx.stroke();
    }
    ctx.restore();

    /* 最上階の外への光 */
    if ((L.second || 0) > 0.01) {
      ctx.save();
      ctx.globalAlpha *= clamp(L.second, 0, 1);
      var rg = ctx.createRadialGradient(x + w * 0.5, eave + fh * 0.5, 8, x + w * 0.5, eave + fh * 0.5, w * 0.7);
      rg.addColorStop(0, 'rgba(217,180,100,0.40)');
      rg.addColorStop(0.45, 'rgba(217,180,100,0.14)');
      rg.addColorStop(1, 'rgba(217,180,100,0)');
      ctx.fillStyle = rg;
      ctx.fillRect(x - w * 0.35, y - h * 0.4, w * 1.7, h * 1.3);
      ctx.restore();
    }
    ctx.restore();

    return {
      x: x, y: y, w: w, h: h,
      eave: eave, base: base, fh: fh, wallX: wallX, wallW: wallW, wallRight: wallX + wallW,
      basement: { x: wallX, y: eave + 2 * fh, w: wallW, h: fh, cy: eave + 2.5 * fh },
      first: { x: wallX, y: eave + fh, w: wallW, h: fh, cy: eave + 1.5 * fh },
      second: { x: wallX, y: eave, w: wallW, h: fh, cy: eave + 0.5 * fh }
    };
  }

  /* 開いた古典書物のページ（透かし文字入り） */
  function kBookPage(ctx, x, y, w, h, alpha, textAlpha) {
    ctx.save();
    ctx.globalAlpha *= clamp(alpha === undefined ? 1 : alpha, 0, 1);
    if (!(alpha > 0.001)) { ctx.restore(); return; }
    kPanel(ctx, x, y, w, h, { r: 8, fill: 'rgba(18,32,58,0.72)', stroke: 'rgba(217,180,100,0.38)', lw: 1.3 });
    ctx.strokeStyle = 'rgba(217,180,100,0.16)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 12, y + 12, w - 24, h - 24);
    ctx.save();
    kRR(ctx, x + 12, y + 12, w - 24, h - 24, 4);
    ctx.clip();
    var lines = kWrap(ctx, KG_FULL[0] + KG_FULL[1] + KG_FULL[2] + KG_FULL[3], w - 70, 18, { serif: true });
    for (var i = 0; i < lines.length; i++) {
      kText(ctx, lines[i], x + 34, y + 30 + i * 27, {
        size: 18, serif: true, color: KG.light, baseline: 'top',
        alpha: textAlpha === undefined ? 0.30 : textAlpha
      });
    }
    ctx.restore();
    ctx.restore();
  }

  /* 背景（濃紺の書斎・講堂） */
  function kgBackdrop(ctx) {
    var w = LOGICAL_W, h = LOGICAL_H;
    ctx.save();
    var g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#0E1A35');
    g.addColorStop(0.5, '#0B1325');
    g.addColorStop(1, '#070D1A');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    var rg = ctx.createRadialGradient(640, 330, 80, 640, 330, 800);
    rg.addColorStop(0, 'rgba(36,56,98,0.34)');
    rg.addColorStop(0.55, 'rgba(11,19,37,0)');
    rg.addColorStop(1, 'rgba(2,5,11,0.58)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, w, h);

    /* 極薄い幾何学方眼 */
    ctx.strokeStyle = 'rgba(154,169,196,0.05)';
    ctx.lineWidth = 1;
    for (var gx = 64; gx < w; gx += 64) {
      ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke();
    }
    for (var gy = 48; gy < h; gy += 64) {
      ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke();
    }

    /* 星図の弧 */
    var t = amb();
    ctx.strokeStyle = 'rgba(217,180,100,0.055)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(1060, 540, 260, Math.PI * 1.02, Math.PI * 1.72); ctx.stroke();
    ctx.beginPath(); ctx.arc(1060, 540, 190, Math.PI * 1.05, Math.PI * 1.68); ctx.stroke();
    ctx.strokeStyle = 'rgba(103,195,224,0.05)';
    ctx.beginPath(); ctx.arc(190, 150, 150, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();

    /* 微細な星 */
    for (var si = 0; si < 34; si++) {
      var sx = rnd(si * 2.1 + 3) * w;
      var sy = rnd(si * 4.3 + 11) * h * 0.82;
      var tw = 0.5 + 0.5 * Math.sin(t * (0.5 + rnd(si) * 0.9) + si * 1.7);
      ctx.fillStyle = (si % 5 === 0) ? 'rgba(217,180,100,' + (0.10 + 0.14 * tw).toFixed(3) + ')'
        : 'rgba(226,232,240,' + (0.06 + 0.12 * tw).toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(sx, sy, 1 + (si % 3) * 0.45, 0, Math.PI * 2);
      ctx.fill();
    }

    /* 微細な光の塵 */
    for (var di = 0; di < 34; di++) {
      var bx = rnd(di * 1.7 + 2) * w;
      var by = rnd(di * 3.3 + 7) * h;
      var sp = 3 + rnd(di * 1.3) * 6;
      var px = bx + Math.sin(t * (0.18 + rnd(di) * 0.14) + di) * 14;
      var py = ((by - t * sp) % h + h) % h;
      var pa = 0.05 + rnd(di + 4) * 0.10;
      ctx.fillStyle = 'rgba(217,180,100,' + pa.toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(px, py, 0.8 + rnd(di + 2) * 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  /* シーン見出し（画面上部） */
  function kgHeader(ctx, sceneNo) {
    ctx.save();
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = KG.gold;
    ctx.fillRect(64, 28, 3, 28);
    kText(ctx, 'SCENE ' + sceneNo + ' / 7', 80, 34, { size: 18, color: KG.light });
    kText(ctx, KG_TITLES[sceneNo - 1] || '', 80, 56, { size: 19, serif: true, color: 'rgba(242,239,233,0.88)' });
    ctx.restore();
  }

  /* ------------------------------------------------------------------
   * Scene 1 原典冒頭「自己の定義」完全全文
   * ------------------------------------------------------------------ */
  var KG_FULL = [
    '「人間は精神である。だが、精神とは何か。精神とは自己である。だが、自己とは何か。自己とは、自己自身に関係する関係である。あるいは、関係において、関係が自己自身に関係する、そのことである。自己とは関係そのものではなく、関係が自己自身に関係する、そのことである。」',
    '「人間は、無限と有限、時間的なものと永遠的なもの、自由と必然の総合、要するにひとつの総合である。総合とはふたつのもののあいだの関係である。このように見られたかぎりでは、人間はまだ自己ではない。」',
    '「ふたつのもののあいだの関係において、関係は消極的統一としての第三者であり、ふたつのものはこの関係に関係し、また関係において関係に関係する。こうして魂という規定のもとでは、魂と肉体との関係はひとつの関係である。これに反して、関係が自己自身に関係するとき、この関係は積極的な第三者であり、これこそが自己なのである。」',
    '「このように自己自身に関係する関係、すなわち自己は、みずから自分を措定したか、それとも他者によって措定されたかの、いずれかでなければならない。自己自身に関係する関係が他者によって措定されているならば、その関係はなるほど第三者ではあるが、しかしこの関係、この第三者は、さらにまたひとつの関係であって、この関係全体を措定したところのものに関係するのである。人間の自己とは、このような派生的な、措定された関係である。すなわち、自己自身に関係し、しかも自己自身に関係しつつ、他者に関係する関係なのである。」'
  ];

  var KG_S1 = [
    {
      sents: [
        '「人間は精神である。',
        'だが、精神とは何か。',
        '精神とは自己である。',
        'だが、自己とは何か。',
        '自己とは、自己自身に関係する関係である。',
        'あるいは、関係において、関係が自己自身に関係する、そのことである。',
        '自己とは関係そのものではなく、関係が自己自身に関係する、そのことである。」'
      ],
      cues: [0.00, 0.10, 0.165, 0.222, 0.295, 0.50, 0.73],
      keywords: ['自己自身に関係する関係']
    },
    {
      sents: [
        '「人間は、無限と有限、時間的なものと永遠的なもの、自由と必然の総合、要するにひとつの総合である。',
        '総合とはふたつのもののあいだの関係である。',
        'このように見られたかぎりでは、人間はまだ自己ではない。」'
      ],
      cues: [0.00, 0.53, 0.74],
      keywords: ['総合', 'まだ自己ではない']
    },
    {
      sents: [
        '「ふたつのもののあいだの関係において、関係は消極的統一としての第三者であり、ふたつのものはこの関係に関係し、また関係において関係に関係する。',
        'こうして魂という規定のもとでは、魂と肉体との関係はひとつの関係である。',
        'これに反して、関係が自己自身に関係するとき、この関係は積極的な第三者であり、これこそが自己なのである。」'
      ],
      cues: [0.00, 0.46, 0.66],
      keywords: ['消極的統一', '積極的な第三者']
    },
    {
      sents: [
        '「このように自己自身に関係する関係、すなわち自己は、みずから自分を措定したか、それとも他者によって措定されたかの、いずれかでなければならない。',
        '自己自身に関係する関係が他者によって措定されているならば、その関係はなるほど第三者ではあるが、しかしこの関係、この第三者は、さらにまたひとつの関係であって、この関係全体を措定したところのものに関係するのである。',
        '人間の自己とは、このような派生的な、措定された関係である。',
        'すなわち、自己自身に関係し、しかも自己自身に関係しつつ、他者に関係する関係なのである。」'
      ],
      cues: [0.00, 0.27, 0.69, 0.81],
      keywords: ['派生的な、措定された関係']
    }
  ];

  function kgTextStep(ctx, p, idx) {
    var spec = KG_S1[idx - 1];
    var prevCount = idx - 1;

    var pageK = idx === 4 ? Cue(p, 0.78, 0.92) : 0;
    var centerA = 1 - pageK;

    /* 前のブロックの残像（上段。全文ページ組版へ切り替わるときは一緒に消す） */
    if (prevCount > 0 && centerA > 0.001) {
      ctx.save();
      ctx.globalAlpha *= centerA;
      var py = 92;
      for (var b = 0; b < prevCount; b++) {
        var bh = kPara(ctx, KG_FULL[b], 86, py, 1108, {
          size: 18, lh: 22, serif: true, color: KG.light, alpha: 0.28
        });
        py += bh + 5;
      }
      ctx.strokeStyle = 'rgba(217,180,100,0.22)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(86, py + 2);
      ctx.lineTo(1194, py + 2);
      ctx.stroke();
      ctx.restore();
    }

    if (centerA > 0.001) {
      ctx.save();
      ctx.globalAlpha *= centerA;
      var maxW = 1000;
      var size = fsTitle();
      var lh = 38;
      var layout = [];
      var totalH = 0;
      for (var s = 0; s < spec.sents.length; s++) {
        var lines = kWrap(ctx, spec.sents[s], maxW, size, { serif: true });
        layout.push(lines);
        totalH += lines.length * lh + 6;
      }
      totalH -= 6;
      var top0 = prevCount > 0 ? Math.max(296, 372 - totalH / 2) : Math.max(150, 382 - totalH / 2);

      /* 上下の古金罫線 */
      var ruleK = ease(Cue(p, 0, 0.07));
      if (ruleK > 0.001) {
        ctx.save();
        ctx.strokeStyle = 'rgba(217,180,100,0.55)';
        ctx.lineWidth = 1.2;
        var half = 480 * ruleK;
        ctx.beginPath();
        ctx.moveTo(640 - half, 80); ctx.lineTo(640 + half, 80);
        ctx.moveTo(640 - half, 700); ctx.lineTo(640 + half, 700);
        ctx.stroke();
        ctx.restore();
      }

      var active = -1;
      for (var q = 0; q < spec.cues.length; q++) {
        if (p >= spec.cues[q]) active = q;
      }
      var y = top0;
      for (var si = 0; si < spec.sents.length; si++) {
        var ls = layout[si];
        var a = p >= spec.cues[si] ? Cue(p, spec.cues[si], spec.cues[si] + 0.045) : 0;
        var isActive = (si === active);
        var col = isActive ? KG.ink : 'rgba(242,239,233,0.80)';
        var glow = isActive ? 10 + 3 * Math.sin(amb() * 2.0) : 0;
        var alpha = a * (isActive ? 1 : 0.82);
        if (a > 0.001) {
          for (var li = 0; li < ls.length; li++) {
            kRichLine(ctx, ls[li], 640, y + li * lh, size, {
              serif: true, align: 'center', color: col, glow: glow
            }, isActive ? spec.keywords : [], alpha);
          }
        }
        y += ls.length * lh + 6;
      }
      ctx.restore();
    }

    if (pageK > 0.001) {
      /* 古典書物のページ組版へ整列 */
      ctx.save();
      ctx.globalAlpha *= pageK;
      kPanel(ctx, 74, 92, 846, 556, { r: 6, fill: 'rgba(11,22,44,0.80)', stroke: 'rgba(217,180,100,0.34)', lw: 1.2 });
      ctx.strokeStyle = 'rgba(217,180,100,0.16)';
      ctx.lineWidth = 1;
      ctx.strokeRect(88, 106, 818, 528);
      var yy = 122;
      for (var bb = 0; bb < KG_FULL.length; bb++) {
        var plines = kWrap(ctx, KG_FULL[bb], 766, 19, { serif: true });
        for (var pi = 0; pi < plines.length; pi++) {
          kText(ctx, plines[pi], 112, yy, {
            size: 19, serif: true, baseline: 'top',
            color: bb === 3 ? KG.ink : 'rgba(242,239,233,0.86)'
          });
          yy += 27;
        }
        yy += 9;
      }
      /* 書誌 */
      kText(ctx, 'Søren Kierkegaard,', 1200, 146, { size: 21, serif: true, italic: true, color: KG.gold, align: 'right' });
      kText(ctx, 'Sygdommen til Døden (1849)', 1200, 178, { size: 21, serif: true, italic: true, color: KG.gold, align: 'right' });
      ctx.strokeStyle = 'rgba(217,180,100,0.5)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(1010, 202); ctx.lineTo(1200, 202);
      ctx.stroke();
      kText(ctx, '19世紀デンマーク・哲学', 1200, 228, { size: 18, color: KG.light, align: 'right', alpha: 0.82 });
      ctx.restore();
    }
  }

  function d_kg1_text1(ctx, p) { kgTextStep(ctx, p, 1); }
  function d_kg1_text2(ctx, p) { kgTextStep(ctx, p, 2); }
  function d_kg1_text3(ctx, p) { kgTextStep(ctx, p, 3); }
  function d_kg1_text4(ctx, p) { kgTextStep(ctx, p, 4); }

  function d_kg1_hook(ctx, p) {
    /* 左：全文の組版 */
    ctx.save();
    ctx.globalAlpha *= Cue(p, 0.02, 0.10);
    kPanel(ctx, 54, 88, 566, 560, { r: 8, fill: 'rgba(12,24,46,0.72)', stroke: 'rgba(217,180,100,0.32)', lw: 1.2 });
    var yy = 108;
    for (var b = 0; b < KG_FULL.length; b++) {
      var lines = kWrap(ctx, KG_FULL[b], 506, 18, { serif: true });
      for (var i = 0; i < lines.length; i++) {
        kText(ctx, lines[i], 84, yy, { size: 18, serif: true, baseline: 'top', color: 'rgba(242,239,233,0.82)' });
        yy += 22;
      }
      yy += 6;
    }
    ctx.restore();

    /* 4 本の古金インデックス線とラベル */
    var items = [
      '① 二つの極の総合',
      '② 関係に関係する働き',
      '③ 与えられた土台',
      '④ バランスの崩れ'
    ];
    var cues = [0.32, 0.42, 0.52, 0.62];
    var ys = [150, 232, 314, 396];
    for (var k = 0; k < items.length; k++) {
      var a = Cue(p, cues[k], cues[k] + 0.07);
      if (a <= 0.001) continue;
      var x1 = 620, x2 = 620 + 110 * ease(a);
      ctx.save();
      ctx.globalAlpha *= a;
      ctx.strokeStyle = 'rgba(217,180,100,0.75)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x1, ys[k]); ctx.lineTo(x2, ys[k]);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x1, ys[k], 4, 0, Math.PI * 2);
      ctx.fillStyle = KG.gold;
      ctx.fill();
      ctx.restore();
      kText(ctx, items[k], 748, ys[k] + 1, {
        size: fsValue(), serif: true, color: KG.ink, alpha: a
      });
      /* 下の薄い補助線 */
      ctx.save();
      ctx.globalAlpha *= a * 0.35;
      ctx.strokeStyle = 'rgba(242,239,233,0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(748, ys[k] + 22);
      ctx.lineTo(748 + 360 * ease(a), ys[k] + 22);
      ctx.stroke();
      ctx.restore();
    }

    /* 静かな問い（終盤） */
    var qa = Cue(p, 0.78, 0.88);
    if (qa > 0.001) {
      var breathe = 0.85 + 0.15 * Math.sin(amb() * 1.6);
      kPanel(ctx, 640, 486, 566, 138, {
        r: 14, fill: 'rgba(18,32,58,0.85)', stroke: 'rgba(217,180,100,' + (0.55 * breathe).toFixed(3) + ')', lw: 1.5, alpha: qa
      });
      kPara(ctx, '「自分」という仕組みが崩れるとき、人間に何が起きるのか？', 923, 516, 500, {
        size: 25, serif: true, lh: 36, color: KG.ink, alpha: qa, align: 'center'
      });
      ctx.save();
      ctx.globalAlpha *= qa * 0.7;
      ctx.strokeStyle = 'rgba(217,180,100,0.55)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(700, 600); ctx.lineTo(1146, 600);
      ctx.stroke();
      ctx.restore();
    }
  }

  /* ------------------------------------------------------------------
   * Scene 2 総合と自己――「モノ」ではなく「働き」としての自分
   * ------------------------------------------------------------------ */
  function d_kg2_substance(ctx, p) {
    var t = amb();
    var crack = Cue(p, 0.50, 0.84);
    var R = 158;
    var rotY = t * 0.16 + 0.5;
    var rotX = 0.42 + Math.sin(t * 0.4) * 0.05;

    /* 固定されたモノの威光（背後に淡い光輪） */
    withA(ctx, 0.9, function () {
      var rg = ctx.createRadialGradient(640, 360, 30, 640, 360, 300);
      rg.addColorStop(0, 'rgba(217,180,100,0.10)');
      rg.addColorStop(1, 'rgba(217,180,100,0)');
      ctx.fillStyle = rg;
      ctx.fillRect(300, 60, 680, 600);
    });

    /* 硬い輪郭 → ひびで点線へ */
    kPolyhedron(ctx, 640, 360, R, rotY, rotX, {
      color: KG.gold, lw: 1.8, alpha: 1 - 0.55 * crack
    });
    if (crack > 0.001) {
      kPolyhedron(ctx, 640, 360, R, rotY, rotX, {
        color: KG.light, lw: 1.5, alpha: crack, dash: [5, 8]
      });
      /* 内部に走るひび */
      ctx.save();
      ctx.globalAlpha *= crack * 0.85;
      ctx.strokeStyle = 'rgba(232,168,85,0.85)';
      ctx.lineWidth = 1.4;
      var ck = ease(Cue(p, 0.52, 0.82));
      for (var i = 0; i < 5; i++) {
        var ang = i * 1.26 + 0.4;
        var len = (40 + rnd(i + 3) * 70) * ck;
        var x = 640 + Math.cos(ang) * 14;
        var y = 360 + Math.sin(ang) * 14;
        ctx.beginPath();
        ctx.moveTo(x, y);
        for (var s = 1; s <= 4; s++) {
          var rr = (len * s) / 4;
          var wob = (s % 2 === 0 ? 1 : -1) * 8;
          var nx = 640 + Math.cos(ang + 0.10) * rr - Math.sin(ang) * wob;
          var ny = 360 + Math.sin(ang + 0.10) * rr + Math.cos(ang) * wob;
          ctx.lineTo(nx, ny);
        }
        ctx.stroke();
      }
      ctx.restore();
    }
    /* 漂う点線のかけら */
    if (crack > 0.001) {
      ctx.save();
      for (var d = 0; d < 16; d++) {
        var a = rnd(d * 2.3) * Math.PI * 2;
        var rad = R + 18 + (rnd(d + 5) * 60) * crack;
        var fx = 640 + Math.cos(a) * rad;
        var fy = 360 + Math.sin(a) * rad * 0.82;
        ctx.globalAlpha *= 1;
        kText(ctx, '·', fx, fy, {
          size: 22, color: KG.light, align: 'center', alpha: crack * (0.25 + rnd(d) * 0.45)
        });
      }
      ctx.restore();
    }

    /* ラベル */
    var a1 = Cue(p, 0.10, 0.24);
    if (a1 > 0.001) {
      kPill(ctx, 'ふだんのイメージ：自分 ＝ 心の奥に隠れた「モノ」？', 640, 646, {
        size: 21, serif: true, align: 'center', alpha: a1, color: KG.ink, padX: 22
      });
    }
    var a2 = Cue(p, 0.48, 0.62);
    if (a2 > 0.001) {
      kText(ctx, '石ころや鉛筆のように、決まった形をしてそこにある「モノ」', 640, 112, {
        size: fsNote(), color: KG.light, align: 'center', alpha: a2
      });
    }
  }

  function kgAxis(ctx, p, y, startCue, leftCue, rightCue, leftLabel, rightLabel, opt) {
    opt = opt || {};
    var t = amb();
    var a0 = Cue(p, startCue, startCue + 0.06);
    if (a0 <= 0.001) return;
    var alphaMul = opt.alpha === undefined ? 1 : opt.alpha;
    var col = opt.color || KG.gold;
    var x1 = 340, x2 = 940;
    var amp = opt.wave === undefined ? 4 : opt.wave;
    /* 振動する張力線 */
    ctx.save();
    ctx.globalAlpha *= a0 * alphaMul;
    ctx.strokeStyle = col;
    ctx.lineWidth = opt.lw || 2;
    ctx.shadowColor = 'rgba(217,180,100,0.45)';
    ctx.shadowBlur = 6;
    ctx.beginPath();
    var N = 64;
    for (var i = 0; i <= N; i++) {
      var u = i / N;
      var x = x1 + (x2 - x1) * u;
      var env = Math.sin(u * Math.PI);
      var wy = y + Math.sin(u * Math.PI * 6 + t * 2.2 + (opt.phase || 0)) * amp * env;
      if (i === 0) ctx.moveTo(x, wy); else ctx.lineTo(x, wy);
    }
    ctx.stroke();
    ctx.restore();

    /* 中央の結び目 */
    var pulse = 0.7 + 0.3 * Math.sin(t * 2.0 + (opt.phase || 0));
    ctx.save();
    ctx.globalAlpha *= a0 * alphaMul;
    ctx.fillStyle = col;
    ctx.shadowColor = 'rgba(217,180,100,0.7)';
    ctx.shadowBlur = 10 * pulse;
    ctx.beginPath();
    ctx.arc(640, y, 4.5 + pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    /* 左右のラベル（語り順に左→右） */
    var lc = opt.labelColor || KG.ink;
    var lsize = opt.labelSize || fsAxis();
    var la = Cue(p, leftCue, leftCue + 0.05);
    if (la > 0.001) {
      kText(ctx, leftLabel, 310, y + 1, { size: lsize, color: lc, align: 'right', alpha: la * alphaMul });
      kRing(ctx, 326, y, 5, col, 1.5, la * alphaMul);
    }
    var ra = Cue(p, rightCue, rightCue + 0.05);
    if (ra > 0.001) {
      kText(ctx, rightLabel, 970, y + 1, { size: lsize, color: lc, align: 'left', alpha: ra * alphaMul });
      kRing(ctx, 954, y, 5, col, 1.5, ra * alphaMul);
    }
  }

  function d_kg2_synthesis(ctx, p) {
    /* 原典引用バー */
    var qa = Cue(p, 0.06, 0.15);
    if (qa > 0.001) {
      kPanel(ctx, 84, 88, 1112, 66, {
        r: 10, fill: 'rgba(18,32,58,0.78)', stroke: 'rgba(217,180,100,0.36)', alpha: qa
      });
      kText(ctx, '「人間は、無限と有限、時間的なものと永遠的なもの、自由と必然の総合である」', 640, 122, {
        size: 21, serif: true, color: KG.gold, align: 'center', alpha: qa
      });
    }

    /* 第3の軸（背後に淡く） */
    kgAxis(ctx, p, 540, 0.76, 0.80, 0.83, '永遠的なもの', '時間的なもの', {
      alpha: 0.52, color: 'rgba(154,169,196,0.9)', wave: 3, lw: 1.4, labelColor: KG.light, phase: 1.3
    });

    /* 軸1：無限 ⟷ 有限 */
    kgAxis(ctx, p, 262, 0.29, 0.44, 0.59, '無限（想像・可能性）', '有限（体・時間の限り）', {
      labelColor: KG.ink, phase: 0
    });
    /* 軸2：自由 ⟷ 必然 */
    kgAxis(ctx, p, 402, 0.64, 0.68, 0.78, '自由（これからの選択）', '必然（変えられない過去・環境）', {
      labelColor: KG.ink, phase: 0.7
    });

    /* 結論 */
    var ca = Cue(p, 0.88, 0.96);
    if (ca > 0.001) {
      kPill(ctx, '人間とは、正反対のふたつが引き合い続ける「関係」そのもの', 640, 644, {
        size: fsValue(), serif: true, align: 'center', alpha: ca, color: KG.gold, padX: 24
      });
    }
  }

  function d_kg2_negative(ctx, p) {
    var t = amb();
    /* 原典の一句 */
    var qa = Cue(p, 0.15, 0.25);
    if (qa > 0.001) {
      kText(ctx, '「このように見られたかぎりでは、人間はまだ自己ではない」', 640, 122, {
        size: 23, serif: true, color: KG.gold, align: 'center', alpha: qa
      });
    }

    /* A ─── B の単一線 */
    var la = Cue(p, 0.07, 0.15);
    if (la > 0.001) {
      ctx.save();
      ctx.globalAlpha *= la;
      ctx.strokeStyle = 'rgba(154,169,196,0.85)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(320, 300);
      ctx.lineTo(960, 300);
      ctx.stroke();
      ctx.restore();
      kRing(ctx, 320, 300, 11, KG.light, 2, la);
      kRing(ctx, 960, 300, 11, KG.light, 2, la);
      kText(ctx, '極 A', 320, 262, { size: fsAxis(), color: KG.light, align: 'center', alpha: la });
      kText(ctx, '極 B', 960, 262, { size: fsAxis(), color: KG.light, align: 'center', alpha: la });
    }

    /* 中央の銀青色の点：消極的統一 */
    var ca = Cue(p, 0.33, 0.42);
    if (ca > 0.001) {
      var pulse = 0.7 + 0.3 * Math.sin(t * 2.4);
      ctx.save();
      ctx.globalAlpha *= ca;
      ctx.fillStyle = KG.cyan;
      ctx.shadowColor = 'rgba(103,195,224,0.85)';
      ctx.shadowBlur = 16 * pulse;
      ctx.beginPath();
      ctx.arc(640, 300, 10 + pulse * 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      kText(ctx, '消極的統一（ただの結びつき）', 640, 346, {
        size: fsValue(), color: KG.cyan, align: 'center', alpha: Cue(p, 0.36, 0.46)
      });
    }

    /* 噛み合う2つの歯車 */
    var ga = Cue(p, 0.56, 0.68);
    if (ga > 0.001) {
      var rot = t * 0.45;
      kGear(ctx, 576, 486, 40, 9, rot, KG.cyan, 1.5, ga * 0.9);
      kGear(ctx, 644, 470, 29, 7, -rot * 1.25 + 0.3, KG.light, 1.5, ga * 0.9);
      kText(ctx, '時計の歯車：関係はあるが「自己」ではない', 640, 566, {
        size: fsNote(), color: KG.light, align: 'center', alpha: Cue(p, 0.68, 0.78)
      });
    }

    /* 結論 */
    var fa = Cue(p, 0.78, 0.88);
    if (fa > 0.001) {
      kPill(ctx, 'ただ結びついているだけでは、まだ「自分」は生まれていない', 640, 644, {
        size: fsValue(), serif: true, align: 'center', alpha: fa, color: KG.ink, padX: 24
      });
    }
  }

  function d_kg2_mirror(ctx, p) {
    var t = amb();
    /* 原典引用 */
    var qa = Cue(p, 0.07, 0.16);
    if (qa > 0.001) {
      kPanel(ctx, 84, 88, 1112, 66, {
        r: 10, fill: 'rgba(18,32,58,0.78)', stroke: 'rgba(217,180,100,0.36)', alpha: qa
      });
      kText(ctx, '「関係が自己自身に関係するとき、この関係は積極的な第三者であり、これこそが自己なのである」', 640, 122, {
        size: 20, serif: true, color: KG.gold, align: 'center', alpha: qa
      });
    }

    var cx = 640, cy = 362;
    /* 1重目の円形フレーム */
    var f1 = Cue(p, 0.20, 0.31);
    if (f1 > 0.001) {
      var br = 0.75 + 0.25 * Math.sin(t * 1.8);
      kRing(ctx, cx, cy, 100, KG.cyan, 2, f1 * 0.9);
      ctx.save();
      ctx.globalAlpha *= f1 * 0.25 * br;
      ctx.strokeStyle = KG.cyan;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(cx, cy, 100, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    /* 1重目：理想 ⟷ 現実の天秤 */
    if (f1 > 0.001) {
      var ang = -0.17 + Math.sin(t * 1.3) * 0.05;
      var hl = 66;
      var lx = cx - Math.cos(ang) * hl;
      var ly = cy + 8 - Math.sin(ang) * hl;
      var rx = cx + Math.cos(ang) * hl;
      var ry = cy + 8 + Math.sin(ang) * hl;
      ctx.save();
      ctx.globalAlpha *= f1;
      ctx.strokeStyle = 'rgba(242,239,233,0.85)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(lx, ly); ctx.lineTo(rx, ry);
      ctx.stroke();
      /* 支点 */
      ctx.beginPath();
      ctx.moveTo(cx, cy + 8);
      ctx.lineTo(cx - 9, cy + 26);
      ctx.lineTo(cx + 9, cy + 26);
      ctx.closePath();
      ctx.stroke();
      /* 皿の紐 */
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(lx, ly); ctx.lineTo(lx, ly + 28);
      ctx.moveTo(rx, ry); ctx.lineTo(rx, ry + 28);
      ctx.stroke();
      ctx.restore();
      var ia = Cue(p, 0.36, 0.44);
      if (ia > 0.001) {
        kRing(ctx, lx, ly + 40, 17, KG.gold, 1.6, ia);
        kText(ctx, '理想', lx, ly + 40, { size: 18, color: KG.gold, align: 'center', alpha: ia });
      }
      var ra = Cue(p, 0.47, 0.55);
      if (ra > 0.001) {
        kRing(ctx, rx, ry + 40, 17, KG.light, 1.6, ra);
        kText(ctx, '現実', rx, ry + 40, { size: 18, color: KG.light, align: 'center', alpha: ra });
      }
    }

    /* 一段目のラベル */
    var la1 = Cue(p, 0.62, 0.72);
    if (la1 > 0.001) {
      kPill(ctx, '1重目：理想 ⟷ 現実のあいだで揺れる「関係」', 370, 580, {
        size: fsNote(), align: 'center', alpha: la1, color: KG.ink, padX: 14
      });
    }

    /* 2重目の古金フレーム（一歩後ろから見つめる視線） */
    var f2 = Cue(p, 0.68, 0.84);
    if (f2 > 0.001) {
      var r2 = 100 + 74 * easeIO(f2);
      var pulse = 0.65 + 0.35 * Math.sin(t * 1.9);
      ctx.save();
      ctx.globalAlpha *= f2;
      ctx.strokeStyle = KG.gold;
      ctx.lineWidth = 2.4;
      ctx.shadowColor = 'rgba(217,180,100,0.55)';
      ctx.shadowBlur = 12 * pulse;
      ctx.beginPath();
      ctx.arc(cx, cy, r2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      kRing(ctx, cx, cy, r2 + 9, 'rgba(217,180,100,0.35)', 1.2, f2);
      kPill(ctx, '2重目：一歩後ろから見つめる視線', 916, 580, {
        size: fsNote(), align: 'center', alpha: Cue(p, 0.72, 0.82), color: KG.gold, padX: 14
      });
    }

    /* 自分へ戻ってくる弧線 */
    var ra2 = Cue(p, 0.83, 0.92);
    if (ra2 > 0.001) {
      var rr = 138;
      kArc(ctx, cx, cy, rr, -Math.PI * 0.62, -Math.PI * 0.62 + Math.PI * 0.55 * ease(ra2), KG.crimson, 2.4, ra2);
      var ea = -Math.PI * 0.62 + Math.PI * 0.55 * ease(ra2);
      var hx = cx + Math.cos(ea) * rr;
      var hy = cy + Math.sin(ea) * rr;
      kArrow(ctx, hx - Math.cos(ea) * 2, hy - Math.sin(ea) * 2, hx + Math.cos(ea) * 16, hy + Math.sin(ea) * 16, KG.crimson, 2.4, 11, ra2);
    }

    /* 一歩後ろから見つめる自分の声（発話に合わせて明るく表示） */
    var ga = Cue(p, 0.82, 0.85);
    if (ga > 0.001) {
      kText(ctx, '「いま自分は悔しがっているな」「他人の目ばかり気にしているのかな」', 640, 640, {
        size: 21, color: KG.ink, align: 'center', alpha: ga, glow: 6, glowColor: 'rgba(103,195,224,0.45)'
      });
    }
  }

  function d_kg2_positive(ctx, p) {
    var t = amb();
    var cx = 640, cy = 322;
    var f = Cue(p, 0.04, 0.14);
    var breathe = 0.5 + 0.5 * Math.sin(t * 1.8);
    if (f > 0.001) {
      /* 二重フレームの継承 */
      kRing(ctx, cx, cy, 94, KG.cyan, 1.8, f * 0.85);
      kRing(ctx, cx, cy, 148, KG.gold, 2.4, f);
      /* 光の循環リング（回転する破線） */
      var loop = Cue(p, 0.10, 0.22);
      if (loop > 0.001) {
        ctx.save();
        ctx.globalAlpha *= loop;
        ctx.strokeStyle = KG.gold;
        ctx.lineWidth = 2;
        ctx.setLineDash([16, 12]);
        ctx.lineDashOffset = -t * 26;
        ctx.shadowColor = 'rgba(217,180,100,0.6)';
        ctx.shadowBlur = 10 * (0.5 + 0.5 * breathe);
        ctx.beginPath();
        ctx.arc(cx, cy, 121, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        /* 循環の矢印 */
        var ea = -Math.PI * 0.5 + t * 0.35;
        var ex = cx + Math.cos(ea) * 121;
        var ey = cy + Math.sin(ea) * 121;
        kArrow(ctx, ex - Math.cos(ea) * 16, ey - Math.sin(ea) * 16, ex, ey, KG.gold, 2, 10, loop);
      }
      /* 内側の視線の点 */
      ctx.save();
      ctx.globalAlpha *= f * (0.5 + 0.5 * breathe);
      ctx.fillStyle = KG.cyan;
      ctx.shadowColor = 'rgba(103,195,224,0.9)';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(cx, cy, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    var l1 = Cue(p, 0.30, 0.38);
    if (l1 > 0.001) {
      kText(ctx, '動かない「モノ」ではなく', 640, 512, {
        size: 21, color: KG.light, align: 'center', alpha: l1
      });
    }
    var l2 = Cue(p, 0.52, 0.62);
    if (l2 > 0.001) {
      kText(ctx, '「今の自分」という関係を見つめ直し、選び続ける「働き」', 640, 554, {
        size: fsValue(), serif: true, color: KG.ink, align: 'center', alpha: l2
      });
    }
    var l3 = Cue(p, 0.80, 0.90);
    if (l3 > 0.001) {
      kPill(ctx, '積極的な第三者 ＝ 自己', 640, 630, {
        size: 25, serif: true, align: 'center', alpha: l3, color: KG.gold, padX: 30
      });
    }
  }

  /* ------------------------------------------------------------------
   * Scene 3 与えられた土台――なぜ絶望に「ふたつ」の形が生まれるのか
   * ------------------------------------------------------------------ */
  function d_kg3_posited(ctx, p) {
    var t = amb();
    /* 原典引用（2行） */
    var qa = Cue(p, 0.21, 0.32);
    if (qa > 0.001) {
      kPanel(ctx, 84, 88, 1112, 80, {
        r: 10, fill: 'rgba(18,32,58,0.78)', stroke: 'rgba(217,180,100,0.36)', alpha: qa
      });
      var qlines = [
        '「このように自己自身に関係する関係は、みずから自分を措定したか、',
        'それとも他者によって措定されたかの、いずれかでなければならない」'
      ];
      for (var qi = 0; qi < qlines.length; qi++) {
        kText(ctx, qlines[qi], 640, 110 + qi * 30, {
          size: 19, serif: true, color: KG.gold, align: 'center', alpha: qa
        });
      }
    }

    /* 完成した自己の環 */
    var ra = Cue(p, 0.04, 0.14);
    if (ra > 0.001) {
      kSelfRing(ctx, 640, 262, 54, -Math.PI * 0.35 + t * 0.10, KG.gold, 2.4, ra);
      kRing(ctx, 640, 262, 30, 'rgba(217,180,100,0.4)', 1.2, ra);
      kText(ctx, '自己', 640, 263, { size: 21, serif: true, color: KG.ink, align: 'center', alpha: ra });
    }

    /* 分岐の建築図的ライン */
    var ba = Cue(p, 0.33, 0.44);
    if (ba > 0.001) {
      kArrow(ctx, 640, 318, lerp(640, 345, ease(ba)), lerp(318, 415, ease(ba)), KG.gold, 1.8, 10, ba);
    }
    var bb = Cue(p, 0.47, 0.58);
    if (bb > 0.001) {
      kArrow(ctx, 640, 318, lerp(640, 935, ease(bb)), lerp(318, 415, ease(bb)), KG.gold, 1.8, 10, bb);
    }

    /* 仮説 A */
    if (ba > 0.001) {
      kPanel(ctx, 70, 415, 550, 142, {
        r: 12, fill: 'rgba(16,29,54,0.80)', stroke: 'rgba(217,180,100,0.42)', alpha: ba
      });
      kText(ctx, '仮説 A', 96, 446, { size: fsAxis(), color: KG.gold, alpha: ba });
      kText(ctx, '自分で自分をゼロから作った', 96, 486, { size: fsValue(), color: KG.ink, alpha: Cue(p, 0.35, 0.45) });
      kText(ctx, '（みずから措定した）', 96, 526, { size: fsNote(), color: KG.light, alpha: Cue(p, 0.38, 0.48) });
    }
    /* 仮説 B */
    if (bb > 0.001) {
      kPanel(ctx, 660, 415, 550, 142, {
        r: 12, fill: 'rgba(16,29,54,0.80)', stroke: 'rgba(217,180,100,0.42)', alpha: bb
      });
      kText(ctx, '仮説 B', 686, 446, { size: fsAxis(), color: KG.gold, alpha: bb });
      kText(ctx, '自分以外の力によって据え置かれた', 686, 486, { size: fsValue(), color: KG.ink, alpha: Cue(p, 0.49, 0.59) });
      kText(ctx, '（他者によって措定された）', 686, 526, { size: fsNote(), color: KG.light, alpha: Cue(p, 0.52, 0.62) });
    }

    /* 措定するの定義 */
    var da = Cue(p, 0.70, 0.80);
    if (da > 0.001) {
      kPill(ctx, '「措定する」＝ それを成り立たせて、そこに据え置くこと', 640, 640, {
        size: 21, serif: true, align: 'center', alpha: da, color: KG.ink, padX: 22
      });
    }
  }

  function d_kg3_derived(ctx, p) {
    /* 仮説 A・B の小パネル */
    var pa = Cue(p, 0.04, 0.12);
    if (pa > 0.001) {
      kPanel(ctx, 70, 96, 550, 112, {
        r: 12, fill: 'rgba(16,29,54,0.55)', stroke: 'rgba(154,169,196,0.30)', alpha: pa * 0.45
      });
      kText(ctx, '仮説 A：自分でゼロから作った', 96, 132, { size: fsNote(), color: KG.light, alpha: pa * 0.55 });
      kText(ctx, '（みずから措定した）', 96, 170, { size: fsAxis(), color: KG.light, alpha: pa * 0.45 });
    }
    var pb = Cue(p, 0.28, 0.40);
    if (pb > 0.001) {
      kPanel(ctx, 660, 96, 550, 112, {
        r: 12, fill: 'rgba(24,40,72,0.88)', stroke: 'rgba(217,180,100,0.65)', alpha: pb
      });
      kText(ctx, '仮説 B：他者によって据え置かれた', 686, 132, { size: fsNote(), color: KG.gold, alpha: pb });
      kText(ctx, '（他者によって措定された）', 686, 170, { size: fsAxis(), color: KG.ink, alpha: Cue(p, 0.31, 0.42) });
    }

    /* 自己の環 */
    var ra = Cue(p, 0.05, 0.15);
    if (ra > 0.001) {
      var t = amb();
      kSelfRing(ctx, 640, 310, 52, -Math.PI * 0.35 + t * 0.10, KG.gold, 2.4, ra);
      kText(ctx, '自己', 640, 311, { size: 21, serif: true, color: KG.ink, align: 'center', alpha: ra });
    }

    /* 下方の垂直基軸（与えられた土台） */
    var ax = ease(Cue(p, 0.50, 0.66));
    if (ax > 0.001) {
      var yTop = 362, yBase = 540;
      ctx.save();
      ctx.globalAlpha *= 0.95;
      ctx.strokeStyle = KG.gold;
      ctx.lineWidth = 2.4;
      ctx.shadowColor = 'rgba(217,180,100,0.5)';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.moveTo(640, yTop);
      ctx.lineTo(640, yTop + (yBase - yTop) * ax);
      ctx.stroke();
      ctx.restore();
    }
    var baseA = Cue(p, 0.54, 0.68);
    if (baseA > 0.001) {
      ctx.save();
      ctx.globalAlpha *= baseA;
      ctx.strokeStyle = 'rgba(242,239,233,0.8)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(460, 542); ctx.lineTo(820, 542);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(242,239,233,0.28)';
      ctx.lineWidth = 1;
      for (var i = 0; i < 12; i++) {
        var fx = 470 + i * 30;
        ctx.beginPath();
        ctx.moveTo(fx, 542); ctx.lineTo(fx + 9, 553);
        ctx.stroke();
      }
      ctx.restore();
      kText(ctx, '与えられた土台（自分で作ったわけではない）', 640, 594, {
        size: 21, serif: true, color: KG.gold, align: 'center', alpha: baseA
      });
    }

    /* 軸沿いのタグ：この体 → 生まれた時代 → 出発点 */
    var tags = [
      { cue: 0.30, y: 398, s: 'この体' },
      { cue: 0.37, y: 432, s: '生まれた時代' },
      { cue: 0.44, y: 466, s: '「いまここに存在している」出発点' }
    ];
    for (var k = 0; k < tags.length; k++) {
      var a = Cue(p, tags[k].cue, tags[k].cue + 0.05);
      if (a <= 0.001) continue;
      ctx.save();
      ctx.globalAlpha *= a;
      ctx.strokeStyle = 'rgba(217,180,100,0.7)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(640, tags[k].y);
      ctx.lineTo(660, tags[k].y);
      ctx.stroke();
      ctx.restore();
      kText(ctx, tags[k].s, 668, tags[k].y + 1, { size: fsAxis(), color: KG.ink, alpha: a });
    }

    /* 原典引用 */
    var qa = Cue(p, 0.88, 0.96);
    if (qa > 0.001) {
      kText(ctx, '「人間の自己とは、このような派生的な、措定された関係である」', 640, 652, {
        size: 20, serif: true, color: KG.gold, align: 'center', alpha: qa
      });
    }
  }

  function d_kg3_deduction(ctx, p) {
    /* 導入キャプション */
    var ia = Cue(p, 0.04, 0.13);
    if (ia > 0.001) {
      kText(ctx, 'この一点から導かれる、すじの通った結論', 640, 108, {
        size: fsNote(), color: KG.light, align: 'center', alpha: ia
      });
    }

    /* 原典引用：文節同期 */
    var qlines = [
      { t: '「もし人間の自己がみずから自分を措定していたならば、', cue: 0.30 },
      { t: '絶望にはひとつの形しかありえなかっただろう。', cue: 0.41 },
      { t: 'すなわち、自己自身であろうとしない形だけである。', cue: 0.58 },
      { t: '絶望して自己自身であろうとすることなど、問題にもなりえなかったはずだ」', cue: 0.72 }
    ];
    var active = -1;
    for (var q = 0; q < qlines.length; q++) { if (p >= qlines[q].cue) active = q; }
    for (var k = 0; k < qlines.length; k++) {
      var a = p >= qlines[k].cue ? Cue(p, qlines[k].cue, qlines[k].cue + 0.05) : 0;
      if (a <= 0.001) continue;
      var glow = (k === active) ? 8 + 2 * Math.sin(amb() * 2) : 0;
      kRichLine(ctx, qlines[k].t, 640, 146 + k * 46, fsValue(), {
        serif: true, align: 'center', color: k === active ? KG.ink : 'rgba(242,239,233,0.82)', glow: glow
      }, k === active ? ['ひとつの形', '自己自身であろうとしない形だけ'] : [], a);
    }

    /* 論理の枠組み：1 通りだけ */
    var l1 = Cue(p, 0.60, 0.68);
    if (l1 > 0.001) {
      kPanel(ctx, 130, 372, 430, 96, {
        r: 12, fill: 'rgba(16,29,54,0.80)', stroke: 'rgba(154,169,196,0.42)', alpha: l1
      });
      kText(ctx, '条件：みずから自分を措定していたなら', 345, 420, {
        size: 19, color: KG.light, align: 'center', alpha: l1
      });
    }
    var ar = Cue(p, 0.63, 0.68);
    if (ar > 0.001) {
      kArrow(ctx, 572, 420, 572 + 130 * ease(ar), 420, KG.gold, 2.2, 11, ar);
    }
    var l2 = Cue(p, 0.66, 0.74);
    if (l2 > 0.001) {
      kPanel(ctx, 716, 372, 430, 96, {
        r: 12, fill: 'rgba(26,42,74,0.86)', stroke: 'rgba(217,180,100,0.6)', alpha: l2
      });
      kText(ctx, '結論：絶望は 1 通りだけ', 931, 420, {
        size: fsValue(), serif: true, color: KG.gold, align: 'center', alpha: l2
      });
    }

    /* 現実の行：2 通り（問いとして提示） */
    var l3 = Cue(p, 0.82, 0.90);
    if (l3 > 0.001) {
      kPanel(ctx, 230, 492, 820, 66, {
        r: 12, fill: 'rgba(30,26,44,0.72)', stroke: 'rgba(223,109,109,0.45)', alpha: l3
      });
      kText(ctx, '実際は、与えられた土台の上にある → 絶望は 2 通り生まれる', 640, 526, {
        size: 21, color: KG.ink, align: 'center', alpha: l3
      });
    }
    /* 問いかけ */
    var qa = Cue(p, 0.90, 0.97);
    if (qa > 0.001) {
      kText(ctx, '……これは、どういうことでしょうか。', 640, 628, {
        size: fsValue(), serif: true, color: KG.gold, align: 'center', alpha: qa
      });
    }
  }

  function d_kg3_author(ctx, p) {
    /* 見出し */
    var ha = Cue(p, 0.04, 0.14);
    if (ha > 0.001) {
      kText(ctx, '自分で書く「作者」の場合', 330, 118, {
        size: fsValue(), serif: true, color: KG.gold, align: 'center', alpha: ha
      });
    }

    /* 白紙の原稿 */
    var pa = Cue(p, 0.06, 0.16);
    if (pa > 0.001) {
      ctx.save();
      ctx.globalAlpha *= pa;
      /* 少し傾けた原稿用紙 */
      ctx.translate(336, 356);
      ctx.rotate(-0.025);
      ctx.translate(-336, -356);
      ctx.fillStyle = 'rgba(242,239,233,0.94)';
      ctx.fillRect(112, 158, 448, 400);
      ctx.strokeStyle = 'rgba(30,44,72,0.55)';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(112, 158, 448, 400);
      /* 原稿の罫線 */
      ctx.strokeStyle = 'rgba(40,58,92,0.18)';
      ctx.lineWidth = 1;
      for (var g = 0; g < 9; g++) {
        var gy = 208 + g * 38;
        ctx.beginPath();
        ctx.moveTo(136, gy); ctx.lineTo(536, gy);
        ctx.stroke();
      }
      /* 書かれていく本文（万年筆の線） */
      var writeK = Cue(p, 0.28, 0.66);
      for (var i = 0; i < 8; i++) {
        var ls = 0.30 + i * 0.045;
        var w = Cue(p, ls, ls + 0.085);
        if (w <= 0) continue;
        var fullLen = 250 + rnd(i + 3) * 130;
        ctx.strokeStyle = 'rgba(30,44,72,0.72)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(140, 203 + i * 38);
        ctx.lineTo(140 + fullLen * ease(w), 203 + i * 38);
        ctx.stroke();
      }
      /* 万年筆の細線イラスト */
      ctx.save();
      ctx.translate(492, 440);
      ctx.rotate(-0.78);
      ctx.strokeStyle = 'rgba(22,36,64,0.9)';
      ctx.lineWidth = 1.6;
      ctx.fillStyle = 'rgba(22,36,64,0.15)';
      kRR(ctx, -96, -9, 130, 18, 7);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-96, -9);
      ctx.lineTo(-138, 0);
      ctx.lineTo(-96, 9);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-138, 0); ctx.lineTo(-112, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(34, -9); ctx.lineTo(52, -9); ctx.quadraticCurveTo(60, 0, 52, 9); ctx.lineTo(34, 9);
      ctx.stroke();
      ctx.restore();
      ctx.restore();
    }

    /* 1 本だけの矢印 */
    var aa = Cue(p, 0.66, 0.78);
    if (aa > 0.001) {
      kArrow(ctx, 600, 360, 600 + 320 * ease(aa), 360, KG.gold, 2.4, 13, aa);
      kText(ctx, '気に入らなければ、書き直す・閉じる', 947, 322, {
        size: fsValue(), serif: true, color: KG.ink, align: 'center', alpha: Cue(p, 0.68, 0.78)
      });
      kText(ctx, '（1 通りだけ）', 947, 404, {
        size: fsNote(), color: KG.gold, align: 'center', alpha: Cue(p, 0.78, 0.86)
      });
    }
    /* まとめ */
    var na = Cue(p, 0.89, 0.97);
    if (na > 0.001) {
      kPara(ctx, '作者と主人公が同じだから、逆らう相手（変えられない設定）が存在しない', 947, 450, 430, {
        size: fsNote(), serif: true, lh: 30, color: KG.light, alpha: na, align: 'center'
      });
    }
  }

  function d_kg3_two_axes(ctx, p) {
    var t = amb();
    /* 左：登場人物の状況 */
    var a1 = Cue(p, 0.06, 0.18);
    if (a1 > 0.001) {
      kText(ctx, '物語の途中から、ふと目を覚ました', 64, 132, {
        size: fsValue(), serif: true, color: KG.ink, alpha: a1
      });
      kText(ctx, '「登場人物」', 64, 182, {
        size: fsTitle(), serif: true, color: KG.gold, alpha: Cue(p, 0.10, 0.22), glow: 8
      });
    }
    var a2 = Cue(p, 0.22, 0.34);
    if (a2 > 0.001) {
      kPara(ctx, '生まれた時代も、この体も、最初の舞台設定も、自分の手では書いていない', 64, 240, 390, {
        size: fsNote(), lh: 29, color: KG.light, alpha: a2
      });
    }
    var a3 = Cue(p, 0.47, 0.57);
    if (a3 > 0.001) {
      kPara(ctx, 'だからこそ、思い通りにならない現実とぶつかったとき、心の動きはふたつに分かれる', 64, 356, 390, {
        size: fsNote(), lh: 29, color: KG.ink, alpha: a3
      });
    }

    /* 右：古典書物のページと、その上に立つ自己の環 */
    var pa = Cue(p, 0.24, 0.36);
    if (pa > 0.001) {
      kBookPage(ctx, 500, 300, 720, 356, pa, 0.22);
    }
    var ra = Cue(p, 0.10, 0.20);
    if (ra > 0.001) {
      kSelfRing(ctx, 860, 196, 44, -Math.PI * 0.35 + t * 0.10, KG.gold, 2.2, ra);
      kRing(ctx, 860, 196, 24, 'rgba(217,180,100,0.4)', 1.2, ra);
      kText(ctx, '自己', 860, 197, { size: fsAxis(), serif: true, color: KG.ink, align: 'center', alpha: ra });
      /* 土台となるページとの接続 */
      var stem = Cue(p, 0.28, 0.38);
      ctx.save();
      ctx.globalAlpha *= stem;
      ctx.strokeStyle = KG.gold;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(860, 240);
      ctx.lineTo(860, 300);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(860, 306, 34, 8, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    var ca = Cue(p, 0.34, 0.44);
    if (ca > 0.001) {
      kText(ctx, '変えられない与えられた土台', 860, 342, {
        size: 21, serif: true, color: KG.gold, align: 'center', alpha: ca
      });
    }

    /* 左右2方向の深紅ベクトル */
    var l = ease(Cue(p, 0.60, 0.71));
    if (l > 0.001) {
      var lx = lerp(838, 600, l), ly = lerp(380, 474, l);
      kArrow(ctx, 838, 380, lx, ly, KG.crimson, 2.6, 13, 1);
      kText(ctx, '① 自分でありたくない', 548, 506, {
        size: fsNote(), color: KG.crimson, alpha: Cue(p, 0.62, 0.72)
      });
      kText(ctx, '（この役から降りる）', 548, 534, {
        size: fsNote(), color: 'rgba(223,109,109,0.85)', alpha: Cue(p, 0.65, 0.75)
      });
    }
    var r = ease(Cue(p, 0.72, 0.83));
    if (r > 0.001) {
      var rx = lerp(882, 1120, r), ry = lerp(380, 474, r);
      kArrow(ctx, 882, 380, rx, ry, KG.crimson, 2.6, 13, 1);
      kText(ctx, '② 土台に逆らって、', 1195, 506, {
        size: fsNote(), color: KG.crimson, align: 'right', alpha: Cue(p, 0.72, 0.82)
      });
      kText(ctx, '自力で自分であろうとする', 1195, 534, {
        size: fsNote(), color: KG.crimson, align: 'right', alpha: Cue(p, 0.75, 0.85)
      });
    }
  }

  /* ------------------------------------------------------------------
   * Scene 4 「死に至る病」の正体――気分ではなく、バランスの崩れ
   * ------------------------------------------------------------------ */
  function d_kg4_concept(ctx, p) {
    var t = amb();
    /* 左：ふだんの言葉の「絶望」 */
    var la = Cue(p, 0.13, 0.23);
    if (la > 0.001) {
      kPanel(ctx, 80, 140, 530, 420, {
        r: 14, fill: 'rgba(22,34,56,0.62)', stroke: 'rgba(154,169,196,0.35)', alpha: la
      });
      kText(ctx, 'ふだんの言葉の「絶望」', 112, 184, {
        size: fsValue(), serif: true, color: '#C3CEE0', alpha: la
      });
      /* 沈む波（気分） */
      var wa = Cue(p, 0.20, 0.32);
      if (wa > 0.001) {
        ctx.save();
        ctx.globalAlpha *= wa;
        ctx.strokeStyle = 'rgba(154,169,196,0.85)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (var i = 0; i <= 60; i++) {
          var u = i / 60;
          var x = 130 + u * 430;
          var y = 320 + Math.sin(u * Math.PI * 2.2 + t * 1.1) * 20 + u * 26;
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.restore();
        kText(ctx, '落ち込み・悲しみという「気分」', 345, 424, {
          size: 21, color: '#C3CEE0', align: 'center', alpha: Cue(p, 0.24, 0.34)
        });
        kText(ctx, '一時的な感情', 345, 472, {
          size: fsNote(), color: KG.light, align: 'center', alpha: Cue(p, 0.33, 0.42)
        });
      }
    }

    /* 右：キルケゴールの「絶望」 */
    var ra = Cue(p, 0.42, 0.53);
    if (ra > 0.001) {
      kPanel(ctx, 670, 140, 530, 420, {
        r: 14, fill: 'rgba(28,32,52,0.72)', stroke: 'rgba(217,180,100,0.5)', alpha: ra
      });
      kText(ctx, 'キルケゴールの「絶望」', 702, 184, {
        size: fsValue(), serif: true, color: KG.gold, alpha: ra
      });
      /* バランスの崩れ */
      var til = 0.10 + 0.38 * easeIO(Cue(p, 0.54, 0.74)) + Math.sin(t * 2.4) * 0.025;
      var cx = 935, cy = 320;
      var hl = 96;
      var lx = cx - Math.cos(til) * hl;
      var ly = cy - Math.sin(til) * hl;
      var rx = cx + Math.cos(til) * hl;
      var ry = cy + Math.sin(til) * hl;
      ctx.save();
      ctx.globalAlpha *= ra;
      ctx.strokeStyle = KG.gold;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(lx, ly); ctx.lineTo(rx, ry);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx - 12, cy + 34);
      ctx.lineTo(cx + 12, cy + 34);
      ctx.closePath();
      ctx.stroke();
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(lx, ly); ctx.lineTo(lx, ly + 34);
      ctx.moveTo(rx, ry); ctx.lineTo(rx, ry + 34);
      ctx.stroke();
      ctx.restore();
      /* 重い側（深紅）と軽い側（古金） */
      var pan = Cue(p, 0.54, 0.70);
      if (pan > 0.001) {
        ctx.save();
        ctx.globalAlpha *= pan;
        ctx.fillStyle = 'rgba(223,109,109,0.55)';
        ctx.strokeStyle = KG.crimson;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(lx, ly + 48, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = 'rgba(217,180,100,0.35)';
        ctx.strokeStyle = KG.gold;
        ctx.beginPath();
        ctx.arc(rx, ry + 34, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      var ta = Cue(p, 0.56, 0.66);
      if (ta > 0.001) {
        kText(ctx, '自分という関係に起きた「バランスの崩れ」', 935, 440, {
          size: 21, color: KG.ink, align: 'center', alpha: ta
        });
        kText(ctx, '状態そのもの', 935, 484, {
          size: fsNote(), color: KG.gold, align: 'center', alpha: Cue(p, 0.66, 0.76)
        });
      }
    }

    /* まとめ */
    var sa = Cue(p, 0.82, 0.93);
    if (sa > 0.001) {
      kText(ctx, 'キルケゴールの「絶望」＝ 悲しい気分ではなく、仕組みのバランスの崩れ', 640, 630, {
        size: 21, serif: true, color: KG.ink, align: 'center', alpha: sa
      });
    }
  }

  function d_kg4_unable_to_die(ctx, p) {
    var t = amb();
    /* 原典引用 2 行 */
    var q1 = Cue(p, 0.36, 0.44);
    if (q1 > 0.001) {
      kText(ctx, '「絶望の苦悶とは、ほかならぬ『死ぬことができない』ということである。', 640, 104, {
        size: fsNote(), serif: true, color: KG.gold, align: 'center', alpha: q1
      });
    }
    var q2 = Cue(p, 0.50, 0.58);
    if (q2 > 0.001) {
      kText(ctx, '絶望とは、最後の希望であるはずの死さえも存在しない、ということなのである」', 640, 132, {
        size: fsNote(), serif: true, color: KG.gold, align: 'center', alpha: q2
      });
    }

    /* 左：体の病気の直線 */
    var la = Cue(p, 0.14, 0.24);
    if (la > 0.001) {
      kPanel(ctx, 70, 166, 520, 440, {
        r: 14, fill: 'rgba(22,34,56,0.60)', stroke: 'rgba(154,169,196,0.34)', alpha: la
      });
      kText(ctx, '体の病気', 100, 204, { size: fsValue(), serif: true, color: '#C3CEE0', alpha: la });
      var prog = ease(Cue(p, 0.16, 0.34));
      ctx.save();
      ctx.globalAlpha *= la;
      ctx.strokeStyle = 'rgba(154,169,196,0.9)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(120, 360);
      ctx.lineTo(120 + 330 * prog, 360);
      ctx.stroke();
      /* 進行の目盛り */
      for (var i = 1; i <= 4; i++) {
        var tx = 120 + i * 64;
        if (tx > 120 + 330 * prog) break;
        ctx.beginPath();
        ctx.moveTo(tx, 350); ctx.lineTo(tx, 370);
        ctx.stroke();
      }
      ctx.restore();
      var da = Cue(p, 0.27, 0.36);
      if (da > 0.001) {
        ctx.save();
        ctx.globalAlpha *= da;
        ctx.fillStyle = KG.crimson;
        ctx.shadowColor = 'rgba(223,109,109,0.8)';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(470, 360, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        kText(ctx, '死', 470, 404, { size: fsValue(), serif: true, color: KG.crimson, align: 'center', alpha: da });
        kText(ctx, '命が終われば、苦しみも終わる', 330, 470, {
          size: fsNote(), color: KG.light, align: 'center', alpha: Cue(p, 0.30, 0.40)
        });
      }
    }

    /* 右：死に至る病の漸近螺旋 */
    var ra = Cue(p, 0.27, 0.38);
    if (ra > 0.001) {
      kPanel(ctx, 630, 166, 580, 440, {
        r: 14, fill: 'rgba(30,26,44,0.66)', stroke: 'rgba(223,109,109,0.42)', alpha: ra
      });
      kText(ctx, '「死に至る病」', 660, 204, { size: fsValue(), serif: true, color: KG.crimson, alpha: ra });
      var sp = Cue(p, 0.30, 0.54);
      if (sp > 0.001) {
        var rot = t * 0.45;
        kSpiral(ctx, 920, 390, 16, 122, 4.2, rot, KG.crimson, 2.2, sp);
        kSpiral(ctx, 920, 390, 16, 122, 4.2, rot + Math.PI, KG.crimson, 1.2, sp * 0.55);
        /* 中心へ届かず消えない点 */
        var pulse = 0.65 + 0.35 * Math.sin(t * 2.6);
        ctx.save();
        ctx.globalAlpha *= sp;
        ctx.fillStyle = KG.crimson;
        ctx.shadowColor = 'rgba(223,109,109,0.9)';
        ctx.shadowBlur = 16 * pulse;
        ctx.beginPath();
        ctx.arc(920, 390, 7 + pulse * 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        /* 外縁の矢印が回り続ける */
        var ea = rot * 1.0;
        kArrow(ctx, 920 + Math.cos(ea) * 132, 390 + Math.sin(ea) * 132,
          920 + Math.cos(ea + 0.22) * 132, 390 + Math.sin(ea + 0.22) * 132, KG.crimson, 2.2, 11, sp * 0.9);
      }
      kText(ctx, 'けっして消し去ることも、逃げ切ることもできない', 920, 542, {
        size: fsNote(), color: 'rgba(242,239,233,0.9)', align: 'center', alpha: Cue(p, 0.68, 0.78)
      });
      kText(ctx, '終わらない苦悶＝「死に至る病」', 920, 582, {
        size: 21, serif: true, color: KG.gold, align: 'center', alpha: Cue(p, 0.87, 0.95)
      });
    }
  }

  function d_kg4_weakness(ctx, p) {
    var t = amb();
    /* 見出し */
    var ha = Cue(p, 0.18, 0.28);
    if (ha > 0.001) {
      kText(ctx, '① 弱さの絶望', 640, 112, {
        size: fsTitle(), serif: true, color: KG.gold, align: 'center', alpha: ha, glow: 8
      });
      kText(ctx, '絶望して自己自身であろうとしない', 640, 152, {
        size: fsNote(), color: KG.light, align: 'center', alpha: Cue(p, 0.20, 0.30)
      });
    }
    /* 左パネル（点灯）・右パネルはまだ暗い */
    var pa = Cue(p, 0.06, 0.16);
    if (pa > 0.001) {
      kPanel(ctx, 90, 176, 610, 396, {
        r: 14, fill: 'rgba(16,29,54,0.76)', stroke: 'rgba(103,195,224,0.38)', alpha: pa
      });
      kPanel(ctx, 730, 176, 460, 396, {
        r: 14, fill: 'rgba(16,29,54,0.25)', stroke: 'rgba(242,239,233,0.12)', alpha: pa
      });
    }

    /* 破線へ拡散していく自己の環 */
    var pull = Cue(p, 0.55, 0.82);
    var cx = 300 + 20 * ease(pull);
    var cy = 372;
    if (pa > 0.001) {
      kRing(ctx, cx, cy, 62, 'rgba(103,195,224,0.45)', 2, pa);
      ctx.save();
      ctx.globalAlpha *= pa * 0.85;
      ctx.strokeStyle = KG.cyan;
      ctx.lineWidth = 2;
      ctx.setLineDash([7, 9]);
      ctx.lineDashOffset = -t * 14;
      ctx.beginPath();
      ctx.arc(cx, cy, 62, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      kText(ctx, '自分の環', cx, 470, { size: fsAxis(), color: KG.light, align: 'center', alpha: pa });
      /* 溶け出す粒 */
      ctx.save();
      for (var i = 0; i < 18; i++) {
        var ang = rnd(i * 1.7) * Math.PI * 2;
        var dist = 62 + (rnd(i + 4) * 80 + 10) * pull;
        var px = cx + Math.cos(ang) * dist + pull * 26;
        var py = cy + Math.sin(ang) * dist * 0.85;
        ctx.globalAlpha *= 1;
        kText(ctx, '·', px, py, {
          size: 22, color: KG.cyan, align: 'center', alpha: pull * (0.3 + rnd(i) * 0.5) * pa
        });
      }
      ctx.restore();
    }

    /* 光る他人の仮面 */
    var ma = Cue(p, 0.44, 0.56);
    if (ma > 0.001) {
      var mx = 560, my = 372;
      var pulse = 0.6 + 0.4 * Math.sin(t * 2.2);
      ctx.save();
      ctx.globalAlpha *= ma;
      ctx.strokeStyle = KG.gold;
      ctx.lineWidth = 2;
      ctx.shadowColor = 'rgba(217,180,100,0.8)';
      ctx.shadowBlur = 14 * pulse;
      ctx.beginPath();
      ctx.ellipse(mx, my, 42, 54, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.shadowBlur = 0;
      /* 目と口 */
      ctx.beginPath();
      ctx.arc(mx - 17, my - 12, 8, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(mx + 17, my - 12, 8, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(mx, my + 8, 16, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
      /* 光の後光 */
      for (var k = 0; k < 12; k++) {
        var aa = (k / 12) * Math.PI * 2 + t * 0.2;
        ctx.beginPath();
        ctx.moveTo(mx + Math.cos(aa) * 56, my + Math.sin(aa) * 68);
        ctx.lineTo(mx + Math.cos(aa) * 68, my + Math.sin(aa) * 82);
        ctx.stroke();
      }
      ctx.restore();
      kText(ctx, '「もっと優秀な誰か」の仮面', mx, 470, {
        size: fsAxis(), color: KG.gold, align: 'center', alpha: ma
      });
      /* 引き寄せられる弧 */
      var la = Cue(p, 0.62, 0.78);
      if (la > 0.001) {
        for (var q = 0; q < 3; q++) {
          var y0 = 330 + q * 42;
          kArrow(ctx, 380, y0, lerp(380, 500, ease(la)), y0 + (q - 1) * 10, KG.gold, 1.5, 9, la * 0.85);
        }
      }
    }

    /* まとめ */
    var sa = Cue(p, 0.83, 0.93);
    if (sa > 0.001) {
      kText(ctx, '与えられた自分から降りて、別の誰かへ逃げようとするねじれ', 640, 624, {
        size: 21, serif: true, color: KG.ink, align: 'center', alpha: sa
      });
    }
  }

  function d_kg4_defiance(ctx, p) {
    var t = amb();
    /* 左：弱さの絶望（淡く保持） */
    var la = Cue(p, 0.05, 0.15);
    if (la > 0.001) {
      kPanel(ctx, 60, 150, 320, 390, {
        r: 14, fill: 'rgba(16,29,54,0.40)', stroke: 'rgba(103,195,224,0.22)', alpha: la * 0.6
      });
      kRing(ctx, 160, 330, 34, 'rgba(103,195,224,0.5)', 1.6, la * 0.6, [5, 7]);
      kRing(ctx, 262, 330, 20, 'rgba(217,180,100,0.5)', 1.4, la * 0.6);
      kText(ctx, '弱さの絶望', 220, 494, {
        size: fsAxis(), color: KG.light, align: 'center', alpha: la * 0.65
      });
    }

    /* 右：反抗の絶望 */
    var ra = Cue(p, 0.02, 0.10);
    if (ra > 0.001) {
      kPanel(ctx, 410, 136, 800, 404, {
        r: 14, fill: 'rgba(28,26,44,0.72)', stroke: 'rgba(223,109,109,0.42)', alpha: ra
      });
      kText(ctx, '② 反抗の絶望', 448, 178, {
        size: fsTitle(), serif: true, color: KG.gold, alpha: Cue(p, 0.04, 0.14), glow: 8
      });
      kText(ctx, '絶望して自己自身であろうとする', 448, 214, {
        size: fsNote(), color: KG.light, alpha: Cue(p, 0.10, 0.20)
      });
    }

    var cx = 840, cy = 336;
    /* 自己の環 */
    var ringA = Cue(p, 0.10, 0.20);
    if (ringA > 0.001) {
      kSelfRing(ctx, cx, cy, 54, -Math.PI * 0.35 + t * 0.10, KG.gold, 2.2, ringA);
      /* 内側の深紅の軋み */
      var cr = Cue(p, 0.30, 0.52);
      if (cr > 0.001) {
        var pulse = 0.5 + 0.5 * Math.sin(t * 4.2);
        ctx.save();
        ctx.globalAlpha *= cr * (0.55 + 0.3 * pulse);
        var rg = ctx.createRadialGradient(cx, cy, 2, cx, cy, 46);
        rg.addColorStop(0, 'rgba(223,109,109,0.75)');
        rg.addColorStop(1, 'rgba(223,109,109,0)');
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.arc(cx, cy, 46, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        /* 高速で揺らぐ内枠 */
        kPolyhedron(ctx, cx, cy, 22, t * 2.2, t * 1.4, { color: KG.crimson, lw: 1.4, alpha: cr * 0.8 });
      }
    }
    /* 重い多角形の鎧（3 層） */
    var armors = [
      { cue: 0.24, r: 72, teeth: 6, rot: t * 0.12, col: KG.light },
      { cue: 0.34, r: 88, teeth: 5, rot: -t * 0.10 + 0.4, col: KG.gold },
      { cue: 0.44, r: 104, teeth: 7, rot: t * 0.08 + 0.9, col: 'rgba(242,239,233,0.8)' }
    ];
    for (var k = 0; k < armors.length; k++) {
      var a = Cue(p, armors[k].cue, armors[k].cue + 0.07);
      if (a <= 0.001) continue;
      var ar = armors[k];
      ctx.save();
      ctx.globalAlpha *= a * 0.85;
      ctx.strokeStyle = ar.col;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (var i = 0; i <= ar.teeth; i++) {
        var ang = ar.rot + (Math.PI * 2 * i) / ar.teeth;
        var px = cx + Math.cos(ang) * ar.r;
        var py = cy + Math.sin(ang) * ar.r;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();
    }
    /* 鎧の注記 */
    var na = Cue(p, 0.34, 0.44);
    if (na > 0.001) {
      kPara(ctx, '「思い通りの完璧な自分」で身を固める', 1000, 288, 200, {
        size: 18, lh: 26, color: KG.light, alpha: na
      });
    }

    /* 土台との接続線と、断ち切りの瞬間 */
    var stemA = Cue(p, 0.38, 0.50);
    var cutK = Cue(p, 0.50, 0.62);
    if (stemA > 0.001) {
      var gap = 26 * ease(cutK);
      ctx.save();
      ctx.globalAlpha *= stemA;
      ctx.strokeStyle = cutK > 0.05 ? KG.crimson : KG.gold;
      ctx.lineWidth = 2.2;
      /* 上片 */
      ctx.beginPath();
      ctx.moveTo(cx, cy + 56);
      ctx.lineTo(cx, cy + 110 - gap);
      ctx.stroke();
      /* 下片 */
      ctx.beginPath();
      ctx.moveTo(cx, cy + 110 + gap);
      ctx.lineTo(cx, cy + 158);
      ctx.stroke();
      /* 土台の横線 */
      ctx.strokeStyle = 'rgba(242,239,233,0.7)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(cx - 100, cy + 158);
      ctx.lineTo(cx + 100, cy + 158);
      ctx.stroke();
      ctx.restore();
      if (cutK > 0.01) {
        /* 断ち切りの火花 */
        ctx.save();
        ctx.globalAlpha *= cutK;
        ctx.strokeStyle = KG.crimson;
        ctx.lineWidth = 1.8;
        for (var s = 0; s < 4; s++) {
          var sx = cx + (s - 1.5) * 14;
          ctx.beginPath();
          ctx.moveTo(sx, cy + 110 - gap - 4);
          ctx.lineTo(sx + (s - 1.5) * 3, cy + 110 - gap - 20);
          ctx.stroke();
        }
        ctx.restore();
      }
      kText(ctx, '与えられた土台', cx, cy + 186, {
        size: fsAxis(), color: KG.light, align: 'center', alpha: stemA * (1 - 0.25 * cutK)
      });
    }

    /* 共通のねじれ */
    var ca = Cue(p, 0.73, 0.84);
    if (ca > 0.001) {
      kText(ctx, '正反対に見えるふたつは、同じひとつのねじれの裏表', 640, 574, {
        size: 22, serif: true, color: KG.ink, align: 'center', alpha: ca
      });
    }
    var fa = Cue(p, 0.88, 0.96);
    if (fa > 0.001) {
      kLineConverge(ctx, fa);
      kPill(ctx, '与えられた自分を引き受けられないねじれ', 640, 632, {
        size: fsValue(), serif: true, align: 'center', alpha: fa, color: KG.gold, padX: 22
      });
    }
  }

  function kLineConverge(ctx, k) {
    var e = ease(k);
    ctx.save();
    ctx.globalAlpha *= k * 0.9;
    ctx.strokeStyle = KG.crimson;
    ctx.lineWidth = 1.8;
    var pts = [[220, 540, 640, 632], [840, 500, 640, 632]];
    for (var i = 0; i < pts.length; i++) {
      var p0 = pts[i];
      ctx.beginPath();
      ctx.moveTo(p0[0], p0[1]);
      ctx.lineTo(lerp(p0[0], p0[2], e), lerp(p0[1], p0[3], e));
      ctx.stroke();
    }
    ctx.restore();
  }

  /* ------------------------------------------------------------------
   * Scene 5 気づかない絶望――なぜ「悩みがない」ことが病なのか
   * ------------------------------------------------------------------ */
  function d_kg5_question(ctx, p) {
    var t = amb();
    /* 前シーンの深紅がすっと引く */
    var fadeA = 1 - Cue(p, 0, 0.09);
    if (fadeA > 0.001) {
      ctx.save();
      ctx.globalAlpha *= fadeA * 0.5;
      ctx.strokeStyle = KG.crimson;
      ctx.lineWidth = 1.6;
      var corners = [[640, 360, 40, 40], [640, 360, 1240, 40], [640, 360, 40, 680], [640, 360, 1240, 680]];
      for (var i = 0; i < corners.length; i++) {
        var c = corners[i];
        ctx.beginPath();
        ctx.moveTo(lerp(c[0], c[2], 0.55), lerp(c[1], c[3], 0.55));
        ctx.lineTo(c[2], c[3]);
        ctx.stroke();
      }
      ctx.restore();
    }

    /* 平穏な日常の波形 */
    var wa = Cue(p, 0.06, 0.18);
    if (wa > 0.001) {
      ctx.save();
      ctx.globalAlpha *= wa;
      ctx.strokeStyle = 'rgba(154,182,214,0.9)';
      ctx.lineWidth = 2.2;
      ctx.shadowColor = 'rgba(103,195,224,0.35)';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      for (var k = 0; k <= 90; k++) {
        var u = k / 90;
        var x = 100 + u * 1080;
        var y = 342 + Math.sin(u * 18 + t * 1.4) * 8 + Math.sin(u * 7 - t * 0.9) * 5;
        if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
      kText(ctx, '平穏な日常', 116, 300, { size: fsNote(), color: KG.light, alpha: wa });
    }
    var sa = Cue(p, 0.39, 0.49);
    if (sa > 0.001) {
      kText(ctx, '毎日それなりに楽しく、絶望なんて一度も感じていない', 640, 286, {
        size: fsNote(), color: '#C3CEE0', align: 'center', alpha: sa
      });
    }

    /* 問い */
    var qa = Cue(p, 0.16, 0.27);
    if (qa > 0.001) {
      var pulse = 0.75 + 0.25 * Math.sin(t * 1.8);
      kPanel(ctx, 200, 414, 880, 100, {
        r: 16, fill: 'rgba(18,32,58,0.84)', stroke: 'rgba(217,180,100,' + (0.42 + 0.22 * pulse).toFixed(3) + ')', lw: 1.4, alpha: qa
      });
      kText(ctx, '「絶望を感じていない」＝「絶望していない」と言えるか？', 640, 465, {
        size: 25, serif: true, color: KG.ink, align: 'center', alpha: qa
      });
    }

    /* 逆転の予告 */
    var ta = Cue(p, 0.74, 0.85);
    if (ta > 0.001) {
      kText(ctx, '――ここから、キルケゴールのいちばん鋭い逆転が始まる', 640, 580, {
        size: 21, serif: true, color: KG.crimson, align: 'center', alpha: ta
      });
    }
  }

  function d_kg5_physician(ctx, p) {
    var t = amb();
    var pa = Cue(p, 0.03, 0.11);
    if (pa <= 0.001) return;
    kPanel(ctx, 80, 90, 1120, 508, {
      r: 14, fill: 'rgba(14,26,50,0.78)', stroke: 'rgba(217,180,100,0.36)', alpha: pa
    });
    kText(ctx, '本人の気持ち：痛みなし・楽しい', 110, 128, {
      size: 21, color: '#BFD3E8', alpha: Cue(p, 0.08, 0.18)
    });

    /* 穏やかな波形 */
    ctx.save();
    ctx.globalAlpha *= pa;
    ctx.strokeStyle = 'rgba(154,190,226,0.92)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (var i = 0; i <= 100; i++) {
      var u = i / 100;
      var x = 120 + u * 1040;
      var y = 198 + Math.sin(u * 16 + t * 1.3) * 7 + Math.sin(u * 5.5 - t * 0.8) * 4;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();

    /* 境界の破線 */
    kText(ctx, '見えない内側', 110, 248, {
      size: fsAxis(), color: 'rgba(154,169,196,0.75)', alpha: Cue(p, 0.12, 0.22) * 0.85
    });
    ctx.save();
    ctx.globalAlpha *= 0.25;
    ctx.strokeStyle = 'rgba(242,239,233,0.6)';
    ctx.lineWidth = 1;
    ctx.setLineDash([6, 8]);
    ctx.beginPath();
    ctx.moveTo(110, 266); ctx.lineTo(1170, 266);
    ctx.stroke();
    ctx.restore();

    /* 透視スキャン */
    var scanK = easeIO(Cue(p, 0.40, 0.62));
    var scanX = 110 + 1060 * scanK;
    var showScan = (p >= 0.40 && p <= 0.78);
    if (showScan) {
      var fadeScan = 1 - Cue(p, 0.68, 0.78);
      ctx.save();
      ctx.globalAlpha *= fadeScan;
      var sg = ctx.createLinearGradient(scanX - 46, 0, scanX + 4, 0);
      sg.addColorStop(0, 'rgba(217,180,100,0)');
      sg.addColorStop(0.85, 'rgba(217,180,100,0.28)');
      sg.addColorStop(1, 'rgba(217,180,100,0.7)');
      ctx.fillStyle = sg;
      ctx.fillRect(scanX - 46, 98, 50, 492);
      ctx.strokeStyle = 'rgba(217,180,100,0.95)';
      ctx.lineWidth = 2;
      ctx.shadowColor = 'rgba(217,180,100,0.8)';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.moveTo(scanX, 100); ctx.lineTo(scanX, 588);
      ctx.stroke();
      ctx.restore();
    }

    /* 隠れたバランスの崩れ（スキャンされた領域だけ透ける） */
    if (scanK > 0.001) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(110, 270, Math.max(0, scanX - 110), 290);
      ctx.clip();
      ctx.save();
      ctx.globalAlpha *= pa;
      var cx = 640, cy = 372;
      var til = 0.27 + Math.sin(t * 2.0) * 0.03;
      var hl = 140;
      var lx = cx - Math.cos(til) * hl, ly = cy - Math.sin(til) * hl;
      var rx = cx + Math.cos(til) * hl, ry = cy + Math.sin(til) * hl;
      ctx.strokeStyle = KG.gold;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(lx, ly); ctx.lineTo(rx, ry);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx - 14, cy + 36);
      ctx.lineTo(cx + 14, cy + 36);
      ctx.closePath();
      ctx.stroke();
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(lx, ly); ctx.lineTo(lx, ly + 40);
      ctx.moveTo(rx, ry); ctx.lineTo(rx, ry + 40);
      ctx.stroke();
      /* 重い側（深紅）と軽い側（古金） */
      ctx.fillStyle = 'rgba(223,109,109,0.45)';
      ctx.strokeStyle = KG.crimson;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(rx, ry + 62, 32, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(217,180,100,0.3)';
      ctx.strokeStyle = KG.gold;
      ctx.beginPath();
      ctx.arc(lx, ly + 34, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      kText(ctx, '心の仕組みのバランスの崩れ', 640, 500, {
        size: 21, serif: true, color: KG.crimson, align: 'center', alpha: Cue(p, 0.44, 0.56) * pa
      });
      ctx.restore();
    }

    /* 「思い込みの健康」 */
    var ba = Cue(p, 0.54, 0.64);
    if (ba > 0.001) {
      kPill(ctx, '「思い込みの健康」', 1050, 128, {
        size: fsNote(), align: 'center', alpha: ba, color: KG.gold, padX: 18
      });
    }

    /* 原典引用（下部） */
    var qa = Cue(p, 0.18, 0.28);
    if (qa > 0.001) {
      kText(ctx, '「一般に医師は、まさに医師であるからこそ、本人が自分の状態について語ることを、', 640, 622, {
        size: fsNote(), serif: true, color: KG.gold, align: 'center', alpha: qa
      });
      kText(ctx, 'そのまま信用しない」', 640, 652, {
        size: fsNote(), serif: true, color: KG.gold, align: 'center', alpha: Cue(p, 0.22, 0.32)
      });
    }
    /* 結論 */
    var ca = Cue(p, 0.83, 0.93);
    if (ca > 0.001) {
      kText(ctx, '苦しんでいないことは、絶望していない証拠にならない', 640, 556, {
        size: 21, serif: true, color: KG.gold, align: 'center', alpha: ca
      });
    }
  }

  function d_kg5_house(ctx, p) {
    var offK = Cue(p, 0.955, 0.995);
    var bL = Cue(p, 0.62, 0.72);
    var f1 = Cue(p, 0.74, 0.84) * (1 - offK);
    var f2 = Cue(p, 0.88, 0.96) * (1 - offK);

    /* 原典引用（右上） */
    var qa = Cue(p, 0.14, 0.24);
    if (qa > 0.001) {
      kPanel(ctx, 646, 90, 572, 122, {
        r: 12, fill: 'rgba(16,29,54,0.78)', stroke: 'rgba(217,180,100,0.34)', alpha: qa
      });
      kPara(ctx, '「人間のあり方を、地下室と一階と二階のある家にたとえるなら、ほとんどの人間は、立派な二階が空いているのに、あえて地下室――すなわち感覚的なものの領域――に住むことを好む」', 664, 102, 536, {
        size: 18, serif: true, lh: 24, color: KG.gold, alpha: qa
      });
    }
    var na = Cue(p, 0.39, 0.48);
    if (na > 0.001) {
      kPara(ctx, '「二階へ上がりませんか」と勧められると、腹を立てさえする', 664, 224, 536, {
        size: 18, serif: true, lh: 24, color: KG.light, alpha: na
      });
    }

    /* 家の断面図 */
    var ha = Cue(p, 0.02, 0.12);
    if (ha > 0.001) {
      var hx = 120, hy = 150, hw = 500, hh = 470;
      var H = kHouse(ctx, hx, hy, hw, hh, {
        alpha: ha,
        lights: { basement: bL, first: f1, second: f2 }
      });

      /* 語り順：下から 1 階ずつライトとラベル */
      var ry = H.wallRight + 6;
      var items = [
        {
          cue: 0.62, subCue: 0.66, cy: H.basement.cy, ly: 548,
          title: '地下室：感覚の世界', sub: '（美的段階）／目の前の快・不快、心地よさ・気楽さ', col: KG.gold, a: bL
        },
        {
          cue: 0.74, subCue: 0.78, cy: H.first.cy, ly: 408,
          title: '一階：理性・倫理の世界', sub: '（倫理的段階）／行動に責任を持ち「どう生きるか」と向き合う', col: KG.ink, a: Cue(p, 0.74, 0.84)
        },
        {
          cue: 0.88, subCue: 0.91, cy: H.second.cy, ly: 272,
          title: '二階：精神 ＝ 自己の世界', sub: '（宗教的段階）／この家の主人が本来住むべき最上階', col: KG.gold, a: Cue(p, 0.88, 0.96)
        }
      ];
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        var ia = Cue(p, it.cue, it.cue + 0.06);
        if (ia <= 0.001) continue;
        /* コネクタ */
        ctx.save();
        ctx.globalAlpha *= ia;
        ctx.strokeStyle = 'rgba(217,180,100,0.65)';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(ry, it.cy);
        ctx.lineTo(lerp(ry, 682, ease(ia)), it.ly + 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(ry, it.cy, 4, 0, Math.PI * 2);
        ctx.fillStyle = KG.gold;
        ctx.fill();
        ctx.restore();
        kText(ctx, it.title, 690, it.ly, { size: fsValue(), serif: true, color: it.col, alpha: ia });
        var sa = Cue(p, it.subCue, it.subCue + 0.05);
        if (sa > 0.001) {
          kPara(ctx, it.sub, 690, it.ly + 22, 520, {
            size: fsNote(), lh: 25, color: KG.light, alpha: sa
          });
        }
      }
    }
  }

  function d_kg5_coin(ctx, p) {
    var t = amb();
    /* 左：縮小した三階建ての家 */
    var la = Cue(p, 0.02, 0.12);
    if (la > 0.001) {
      var H = kHouse(ctx, 56, 220, 250, 300, {
        alpha: la, lights: { basement: 0.95, first: 0, second: 0 }
      });
      /* 地下室の窓から伸びる矢印 */
      var aa = Cue(p, 0.14, 0.30);
      if (aa > 0.001) {
        var sx = H.wallRight - 20, sy = H.basement.cy + 6;
        kArrow(ctx, sx, sy, lerp(sx, 442, ease(aa)), lerp(sy, 372, ease(aa)), KG.gold, 2.2, 11, aa);
      }
      kText(ctx, '地下室の窓から', 180, 562, {
        size: fsAxis(), color: KG.light, align: 'center', alpha: Cue(p, 0.10, 0.20)
      });
    }

    /* 流れの細線 */
    var flowA = Cue(p, 0.18, 0.34);
    if (flowA > 0.001) {
      ctx.save();
      ctx.globalAlpha *= flowA * 0.30;
      ctx.strokeStyle = KG.gold;
      ctx.lineWidth = 1.2;
      ctx.setLineDash([10, 14]);
      ctx.lineDashOffset = -t * 30;
      for (var i = 0; i < 6; i++) {
        var yy = 244 + i * 46;
        ctx.beginPath();
        ctx.moveTo(400, yy);
        ctx.bezierCurveTo(620, yy - 18, 900, yy + 22, 1190, yy + 6);
        ctx.stroke();
      }
      ctx.restore();
    }

    /* 角のある多面体 → 丸石 → 硬貨 */
    var moveK = ease(Cue(p, 0.30, 0.62));
    var mx = 560 + 200 * moveK;
    var my = 312;
    var polyA = 1 - Cue(p, 0.46, 0.60);
    if (polyA > 0.001) {
      kPolyhedron(ctx, mx, my, 78, t * 0.5 + 0.4, 0.5, { color: KG.gold, lw: 1.8, alpha: polyA });
      kText(ctx, '角のある個別の自己', mx, my + 106, {
        size: fsNote(), color: KG.gold, align: 'center', alpha: polyA * Cue(p, 0.06, 0.14)
      });
    }
    var stoneK = ease(Cue(p, 0.46, 0.68));
    if (stoneK > 0.001) {
      var coinK = ease(Cue(p, 0.68, 0.82));
      var rr = lerp(66, 44, coinK);
      /* 削られて丸くなる */
      ctx.save();
      ctx.globalAlpha *= stoneK;
      ctx.fillStyle = 'rgba(30,44,70,0.85)';
      ctx.strokeStyle = coinK > 0.5 ? KG.gold : KG.light;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(mx, my, rr, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      /* 削りくず */
      var shave = Cue(p, 0.46, 0.74) * (1 - Cue(p, 0.78, 0.88));
      if (shave > 0.001) {
        ctx.save();
        ctx.globalAlpha *= shave;
        ctx.strokeStyle = 'rgba(217,180,100,0.75)';
        ctx.lineWidth = 1.4;
        for (var q = 0; q < 12; q++) {
          var aa2 = rnd(q * 1.3) * Math.PI * 2 + t * 0.2;
          var d0 = rr + 8 + rnd(q + 2) * 26 * (1 - shave * 0.5);
          ctx.beginPath();
          ctx.moveTo(mx + Math.cos(aa2) * d0, my + Math.sin(aa2) * d0);
          ctx.lineTo(mx + Math.cos(aa2) * (d0 + 12), my + Math.sin(aa2) * (d0 + 12));
          ctx.stroke();
        }
        ctx.restore();
      }
      /* 硬貨の縁と刻印 */
      if (coinK > 0.01) {
        var coinA = Cue(p, 0.68, 0.80);
        kRing(ctx, mx, my, rr * 0.80, 'rgba(217,180,100,0.75)', 1.4, coinA * stoneK);
        kRing(ctx, mx, my, rr * 0.62, 'rgba(217,180,100,0.40)', 1.2, coinA * stoneK);
        /* すり減った刻印 */
        ctx.save();
        ctx.globalAlpha *= coinA * (0.55 - 0.2 * Cue(p, 0.82, 0.92));
        ctx.strokeStyle = 'rgba(242,239,233,0.65)';
        ctx.lineWidth = 1.5;
        for (var e = 0; e < 4; e++) {
          var ea = e * Math.PI / 2 + 0.5;
          ctx.beginPath();
          ctx.moveTo(mx + Math.cos(ea) * 8, my + Math.sin(ea) * 8);
          ctx.lineTo(mx + Math.cos(ea) * 20, my + Math.sin(ea) * 20);
          ctx.stroke();
        }
        ctx.restore();
        kText(ctx, '小石のように、角が取れて丸くなる', mx, my + 102, {
          size: fsNote(), color: KG.ink, align: 'center', alpha: Cue(p, 0.54, 0.64)
        });
      }
    }

    /* 同じ形の硬貨の列が群衆へ流れる */
    var crowdA = Cue(p, 0.82, 0.90);
    if (crowdA > 0.001) {
      ctx.save();
      ctx.globalAlpha *= crowdA;
      for (var c = 0; c < 7; c++) {
        var u = ((p - 0.82) * 4.2 + c * 0.16) % 1;
        if (u < 0) u += 1;
        var px = lerp(820, 1170, u);
        var py = lerp(330, 470, u) + Math.sin(c * 1.3 + u * 3) * 6;
        ctx.save();
        ctx.globalAlpha *= Math.sin(u * Math.PI) * 0.9 + 0.1;
        ctx.strokeStyle = KG.gold;
        ctx.lineWidth = 1.5;
        ctx.fillStyle = 'rgba(30,44,70,0.8)';
        ctx.beginPath();
        ctx.arc(px, py, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(px, py, 9.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      /* 群衆の列の目盛り */
      ctx.strokeStyle = 'rgba(154,169,196,0.4)';
      ctx.lineWidth = 1;
      for (var v = 0; v < 6; v++) {
        ctx.beginPath();
        ctx.moveTo(1180, 400 + v * 22);
        ctx.lineTo(1196, 400 + v * 22);
        ctx.stroke();
      }
      ctx.restore();
      kText(ctx, '同じ形の硬貨が、群衆の列へ', 990, 310, {
        size: fsNote(), color: KG.light, align: 'center', alpha: Cue(p, 0.85, 0.93)
      });
    }

    /* 原典引用（下部） */
    var q1 = Cue(p, 0.52, 0.60);
    if (q1 > 0.001) {
      kText(ctx, '「他の人々と同じになり、ひとつの模造品、群衆のなかのひとつの番号になることの方が、', 640, 576, {
        size: fsNote(), serif: true, color: KG.gold, align: 'center', alpha: q1
      });
      kText(ctx, 'はるかに楽で安全だと感じる。', 640, 604, {
        size: fsNote(), serif: true, color: KG.gold, align: 'center', alpha: Cue(p, 0.56, 0.64)
      });
    }
    var q2 = Cue(p, 0.84, 0.92);
    if (q2 > 0.001) {
      kText(ctx, '……小石のように角が取れて丸くなり、使い古された硬貨のように世間で流通する」', 640, 650, {
        size: fsNote(), serif: true, color: KG.gold, align: 'center', alpha: q2
      });
    }
  }

  function d_kg5_unaware_summary(ctx, p) {
    var t = amb();
    var fade = 1 - 0.82 * Cue(p, 0.34, 0.44);

    /* 現代の評価の細線（タイムライン・ゲージ・順位） */
    var ga = Cue(p, 0.04, 0.14) * fade;
    if (ga > 0.001) {
      ctx.save();
      ctx.globalAlpha *= ga;
      /* タイムラインの波 */
      ctx.strokeStyle = 'rgba(154,182,214,0.85)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (var i = 0; i <= 80; i++) {
        var u = i / 80;
        var x = 140 + u * 1000;
        var y = 136 + Math.sin(u * 22 + t * 1.5) * 9 + Math.sin(u * 8) * 5;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      kText(ctx, 'SNS の数字・タイムライン', 640, 108, {
        size: fsNote(), color: KG.light, align: 'center'
      });
      /* 評価ゲージ */
      var gcx = 960, gcy = 292, gr = 92;
      kArc(ctx, gcx, gcy, gr, Math.PI * 0.82, Math.PI * 2.18, 'rgba(154,169,196,0.8)', 2);
      for (var k = 0; k <= 10; k++) {
        var aa = Math.PI * 0.82 + (Math.PI * 1.36) * (k / 10);
        ctx.beginPath();
        ctx.moveTo(gcx + Math.cos(aa) * (gr - 12), gcy + Math.sin(aa) * (gr - 12));
        ctx.lineTo(gcx + Math.cos(aa) * gr, gcy + Math.sin(aa) * gr);
        ctx.stroke();
      }
      var needle = Math.PI * 1.1 + Math.sin(t * 1.6) * 0.25;
      kArrow(ctx, gcx, gcy, gcx + Math.cos(needle) * (gr - 22), gcy + Math.sin(needle) * (gr - 22), KG.gold, 1.8, 9, 1);
      kRing(ctx, gcx, gcy, 5, KG.gold, 1.5, 1);
      kText(ctx, '偏差値・ものさし', gcx, gcy + 76, { size: fsNote(), color: KG.light, align: 'center' });
      /* 順位の目盛り */
      ctx.strokeStyle = 'rgba(154,169,196,0.8)';
      ctx.lineWidth = 2;
      for (var b = 0; b < 5; b++) {
        var bx = 140, by = 240 + b * 30;
        var bwid = 120 + rnd(b + 2) * 180;
        ctx.beginPath();
        ctx.moveTo(bx, by); ctx.lineTo(bx + bwid, by);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(bx + bwid + 10, by - 5); ctx.lineTo(bx + bwid + 10, by + 5);
        ctx.stroke();
      }
      kText(ctx, '順位の目盛り', 230, 412, { size: fsNote(), color: KG.light, align: 'center' });
      ctx.restore();
    }

    /* 三階建ての家の断面図 */
    var ha = Cue(p, 0.30, 0.42);
    if (ha > 0.001) {
      var bL = Cue(p, 0.34, 0.44);
      var f1c = Cue(p, 0.70, 0.80) * 0.85;
      var H = kHouse(ctx, 430, 160, 420, 430, {
        alpha: ha,
        lights: { basement: bL, first: 0.35 + 0.4 * f1c, second: 0 },
        firstCrimson: f1c,
        secondClosed: true
      });
      var rr = H.wallRight + 6;

      /* 地下室：① 気づかない絶望 */
      var ba = Cue(p, 0.34, 0.44);
      if (ba > 0.001) {
        ctx.save();
        ctx.globalAlpha *= ba;
        ctx.strokeStyle = 'rgba(217,180,100,0.65)';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(rr, H.basement.cy);
        ctx.lineTo(lerp(rr, 868, ease(ba)), 520);
        ctx.stroke();
        ctx.restore();
        kText(ctx, '① 気づかない絶望', 878, 516, { size: fsValue(), serif: true, color: KG.gold, alpha: ba });
        kPara(ctx, '地下室＝感覚の気楽さ／痛みがなく、上の階が空いていることにも気づかない', 878, 536, 330, {
          size: fsNote(), lh: 26, color: KG.light, alpha: Cue(p, 0.49, 0.59)
        });
      }

      /* 一階：② 弱さの絶望 ／ ③ 反抗の絶望 */
      var fa = Cue(p, 0.71, 0.79);
      if (fa > 0.001) {
        ctx.save();
        ctx.globalAlpha *= fa;
        ctx.strokeStyle = 'rgba(223,109,109,0.65)';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(rr, H.first.cy);
        ctx.lineTo(lerp(rr, 868, ease(fa)), 392);
        ctx.stroke();
        ctx.restore();
        kText(ctx, '② 弱さの絶望', 878, 388, { size: fsValue(), serif: true, color: KG.ink, alpha: fa });
        kText(ctx, '③ 反抗の絶望', 878, 420, { size: fsValue(), serif: true, color: KG.crimson, alpha: Cue(p, 0.76, 0.84) });
        kPara(ctx, '一階＝自分と向き合い始めたからこそ起きる、赤い葛藤の揺らぎ', 878, 440, 330, {
          size: fsNote(), lh: 26, color: KG.light, alpha: Cue(p, 0.80, 0.89)
        });
      }

      /* 二階：暗く閉ざされたまま */
      var sa = Cue(p, 0.86, 0.94);
      if (sa > 0.001) {
        ctx.save();
        ctx.globalAlpha *= sa;
        ctx.strokeStyle = 'rgba(154,169,196,0.45)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(rr, H.second.cy);
        ctx.lineTo(868, 286);
        ctx.stroke();
        ctx.restore();
        kText(ctx, '二階：まだ暗く閉ざされたまま', 878, 284, {
          size: fsNote(), serif: true, color: 'rgba(154,169,196,0.9)', alpha: sa
        });
      }
    }
  }

  /* ------------------------------------------------------------------
   * Scene 6 病になりうることの誇り、そして最上階「二階」の公式
   * ------------------------------------------------------------------ */
  function d_kg6_superiority(ctx, p) {
    var t = amb();
    /* 導入の思念（左上） */
    var ta = Cue(p, 0.06, 0.18);
    if (ta > 0.001) {
      kText(ctx, '「一階へ上がると、そんなに苦しいなら……」', 290, 606, {
        size: fsNote(), color: KG.light, align: 'center', alpha: ta
      });
    }

    /* 三階建ての家（左シーンから継承） */
    var ha = Cue(p, 0.06, 0.16);
    if (ha > 0.001) {
      kHouse(ctx, 700, 250, 310, 310, {
        alpha: ha,
        lights: { basement: 0.35, first: 0.25, second: 0.0 }
      });
    }

    /* 原典引用 */
    var qa = Cue(p, 0.36, 0.46);
    if (qa > 0.001) {
      kPanel(ctx, 64, 88, 590, 62, {
        r: 10, fill: 'rgba(18,32,58,0.82)', stroke: 'rgba(217,180,100,0.4)', alpha: qa
      });
      kText(ctx, '「この病の可能性こそ、動物に対する人間の優越である」', 84, 120, {
        size: 20, serif: true, color: KG.gold, alpha: qa
      });
    }

    /* 左：有限の直立歩行（垂直線） */
    var wa = Cue(p, 0.48, 0.60);
    if (wa > 0.001) {
      var grow = ease(Cue(p, 0.50, 0.62));
      ctx.save();
      ctx.globalAlpha *= wa;
      ctx.strokeStyle = 'rgba(242,239,233,0.7)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(160, 520); ctx.lineTo(420, 520);
      ctx.stroke();
      ctx.strokeStyle = KG.light;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(290, 520);
      ctx.lineTo(290, 520 - 210 * grow);
      ctx.stroke();
      for (var i = 1; i <= 5; i++) {
        var yy = 520 - i * 42 * grow;
        if (i * 42 * grow > 210) break;
        ctx.beginPath();
        ctx.moveTo(280, yy); ctx.lineTo(300, yy);
        ctx.stroke();
      }
      ctx.restore();
      kText(ctx, '直立歩行（有限の高さ）', 290, 560, {
        size: fsNote(), color: KG.light, align: 'center', alpha: Cue(p, 0.51, 0.61)
      });
    }

    /* 星図（右上） */
    var sa = Cue(p, 0.64, 0.82);
    if (sa > 0.001) {
      ctx.save();
      ctx.globalAlpha *= sa;
      ctx.strokeStyle = 'rgba(217,180,100,0.16)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(940, 250, 150, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
      ctx.beginPath(); ctx.arc(940, 250, 110, Math.PI * 1.12, Math.PI * 1.85); ctx.stroke();
      for (var s = 0; s < 26; s++) {
        var sx = 640 + rnd(s * 2.7 + 1) * 580;
        var sy = 92 + rnd(s * 4.1 + 6) * 160;
        var tw = 0.5 + 0.5 * Math.sin(t * (0.6 + rnd(s) * 0.8) + s * 1.4);
        ctx.fillStyle = 'rgba(242,239,233,' + (0.25 + 0.55 * tw).toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(sx, sy, 1 + (s % 3) * 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    /* 古金の無限の直立性（屋根を突き抜けて星図へ） */
    var ga = Cue(p, 0.62, 0.80);
    if (ga > 0.001) {
      var e = ease(ga);
      var yBot = 596, yTopMax = 100;
      var yNow = lerp(yBot, yTopMax, e);
      var x = 855;
      ctx.save();
      var lg = ctx.createLinearGradient(0, yBot, 0, yTopMax);
      lg.addColorStop(0, 'rgba(217,180,100,0.35)');
      lg.addColorStop(0.5, 'rgba(217,180,100,0.9)');
      lg.addColorStop(1, 'rgba(217,180,100,0.95)');
      ctx.strokeStyle = lg;
      ctx.lineWidth = 3;
      ctx.shadowColor = 'rgba(217,180,100,0.75)';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.moveTo(x, yBot);
      ctx.lineTo(x, yNow);
      ctx.stroke();
      ctx.restore();
      if (e > 0.9) {
        kArrow(ctx, x, yNow + 8, x, yNow - 14, KG.gold, 3, 13, (e - 0.9) * 10);
      }
      kText(ctx, '無限の直立性（精神の軸）', 876, 150, {
        size: 21, serif: true, color: KG.gold, alpha: Cue(p, 0.66, 0.76)
      });
    }

    /* 問い */
    var qq = Cue(p, 0.86, 0.94);
    if (qq > 0.001) {
      kText(ctx, 'なぜ、病になりうることが「人間のすぐれた点」なのでしょうか', 640, 652, {
        size: fsValue(), serif: true, color: KG.ink, align: 'center', alpha: qq
      });
    }
  }

  function d_kg6_dialectic(ctx, p) {
    var t = amb();
    /* 左：石・動物（平屋以下の単一フレーム） */
    var la = Cue(p, 0.04, 0.14);
    if (la > 0.001) {
      kPanel(ctx, 70, 160, 490, 400, {
        r: 14, fill: 'rgba(16,29,54,0.66)', stroke: 'rgba(154,169,196,0.34)', alpha: la
      });
      kText(ctx, '石・動物：上の階がない', 96, 194, { size: 21, serif: true, color: KG.light, alpha: Cue(p, 0.14, 0.24) });
      kText(ctx, '本能のままに生き、絶望も起きない', 96, 228, { size: fsNote(), color: KG.light, alpha: Cue(p, 0.24, 0.34) });
      /* 平屋の単一フレーム */
      ctx.save();
      ctx.globalAlpha *= la;
      ctx.strokeStyle = 'rgba(242,239,233,0.75)';
      ctx.lineWidth = 1.8;
      ctx.strokeRect(150, 350, 330, 150);
      ctx.beginPath();
      ctx.moveTo(138, 350); ctx.lineTo(492, 350);
      ctx.stroke();
      /* 地面 */
      ctx.strokeStyle = 'rgba(242,239,233,0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(138, 500); ctx.lineTo(492, 500);
      ctx.stroke();
      /* 石ころ */
      kPolyhedron(ctx, 240, 470, 22, t * 0.3, 0.5, { color: KG.light, lw: 1.4, alpha: 0.85 });
      /* 動物の線画 */
      ctx.strokeStyle = KG.light;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(340, 458); ctx.lineTo(400, 458);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(410, 448, 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(350, 458); ctx.lineTo(350, 490);
      ctx.moveTo(365, 458); ctx.lineTo(365, 490);
      ctx.moveTo(385, 458); ctx.lineTo(385, 490);
      ctx.moveTo(398, 458); ctx.lineTo(398, 490);
      ctx.moveTo(340, 458); ctx.lineTo(326, 444);
      ctx.stroke();
      ctx.restore();
    }

    /* 右：人間の三階建て */
    var ha = Cue(p, 0.28, 0.42);
    if (ha > 0.001) {
      kText(ctx, '人間：二階まで備わっている', 925, 136, {
        size: 21, serif: true, color: KG.gold, align: 'center', alpha: Cue(p, 0.30, 0.42)
      });
      var f1c = Cue(p, 0.44, 0.58);
      var stairK = Cue(p, 0.66, 0.86);
      var secondL = 0.22 * Cue(p, 0.72, 0.90);
      var H = kHouse(ctx, 760, 186, 330, 372, {
        alpha: ha,
        lights: { basement: 0.45, first: 0.35 + 0.3 * f1c, second: secondL },
        firstCrimson: f1c * 0.9
      });
      /* 二階へ向かって伸びる古金の階段の光 */
      if (stairK > 0.001) {
        ctx.save();
        var steps = 6;
        for (var s = 0; s < steps; s++) {
          var u = (s + 0.5) / steps;
          if (u > ease(stairK)) break;
          var sx = lerp(815, 1000, u);
          var sy = lerp(556, 300, u);
          var pulse = 0.6 + 0.4 * Math.sin(t * 2.4 + s);
          ctx.globalAlpha = ha * (0.35 + 0.65 * pulse);
          ctx.fillStyle = KG.gold;
          ctx.shadowColor = 'rgba(217,180,100,0.9)';
          ctx.shadowBlur = 14;
          ctx.beginPath();
          ctx.arc(sx, sy, 6 + pulse * 2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    /* 左の補足 */
    var na = Cue(p, 0.44, 0.54);
    if (na > 0.001) {
      kText(ctx, 'ふだんは「マイナス」と捉えがち', 315, 600, {
        size: fsNote(), color: KG.light, align: 'center', alpha: na
      });
    }
    /* 結論 */
    var ca = Cue(p, 0.82, 0.92);
    if (ca > 0.001) {
      kText(ctx, '絶望が起こりうる ＝ 最上階「二階」まで備わった証', 640, 652, {
        size: fsValue(), serif: true, color: KG.gold, align: 'center', alpha: ca
      });
    }
  }

  function d_kg6_formula(ctx, p) {
    var t = amb();
    /* 上部キャプション */
    var ta = Cue(p, 0.04, 0.15);
    if (ta > 0.001) {
      kText(ctx, '一階の限界の先に開かれる、最上階「二階」', 640, 112, {
        size: 21, serif: true, color: KG.light, align: 'center', alpha: ta
      });
    }

    /* 左：三階建ての家、最上階に初めて光が灯る */
    var ha = Cue(p, 0.04, 0.14);
    if (ha > 0.001) {
      var f2 = Cue(p, 0.30, 0.46);
      kHouse(ctx, 110, 176, 340, 400, {
        alpha: ha,
        lights: { basement: 0.3, first: 0.45, second: f2 }
      });
      /* 与えられた土台から二階へ透明に貫く光 */
      var ax = ease(Cue(p, 0.45, 0.62));
      if (ax > 0.001) {
        var yBot = 640, yTop = 318;
        ctx.save();
        ctx.globalAlpha *= ax;
        var lg = ctx.createLinearGradient(0, yBot, 0, yTop);
        lg.addColorStop(0, 'rgba(217,180,100,0.15)');
        lg.addColorStop(0.55, 'rgba(217,180,100,0.65)');
        lg.addColorStop(1, 'rgba(255,236,190,0.85)');
        ctx.strokeStyle = lg;
        ctx.lineWidth = 6;
        ctx.shadowColor = 'rgba(217,180,100,0.8)';
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.moveTo(280, yBot);
        ctx.lineTo(280, lerp(yBot, yTop, ax));
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255,243,214,0.9)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(280, yBot);
        ctx.lineTo(280, lerp(yBot, yTop, ax));
        ctx.stroke();
        ctx.restore();
        kText(ctx, '与えられた土台', 280, 660, {
          size: fsAxis(), color: KG.light, align: 'center', alpha: ax
        });
      }
    }

    /* 右：公式の額縁 */
    var pa = Cue(p, 0.48, 0.58);
    if (pa > 0.001) {
      kPanel(ctx, 560, 168, 650, 324, {
        r: 12, fill: 'rgba(18,32,58,0.82)', stroke: 'rgba(217,180,100,0.65)', lw: 1.6, alpha: pa
      });
      ctx.save();
      ctx.globalAlpha *= pa;
      ctx.strokeStyle = 'rgba(217,180,100,0.28)';
      ctx.lineWidth = 1;
      ctx.strokeRect(576, 184, 618, 292);
      ctx.restore();
      kText(ctx, '絶望が消えた状態の公式', 594, 214, {
        size: fsNote(), color: KG.gold, alpha: pa
      });
      var l1 = Cue(p, 0.51, 0.59);
      if (l1 > 0.001) {
        kText(ctx, '「自己自身に関係し、自己自身であろうと欲しつつ、', 885, 282, {
          size: 22, serif: true, color: KG.ink, align: 'center', alpha: l1
        });
      }
      var l2 = Cue(p, 0.59, 0.67);
      if (l2 > 0.001) {
        kText(ctx, '自己は、自己を措定した力のうちに透明に根拠づいている」', 885, 330, {
          size: 22, serif: true, color: KG.ink, align: 'center', alpha: l2
        });
      }
      var l3 = Cue(p, 0.68, 0.78);
      if (l3 > 0.001) {
        kText(ctx, 'Scene 3 の「与えられた土台」が、最上階まで透明に貫く', 885, 408, {
          size: fsNote(), color: KG.light, align: 'center', alpha: l3
        });
      }
    }

    /* 注記：措定した力＝神 */
    var na = Cue(p, 0.78, 0.88);
    if (na > 0.001) {
      kText(ctx, 'キリスト教思想家であった彼にとって、「自己を措定した力」とは神', 880, 540, {
        size: 21, serif: true, color: KG.gold, align: 'center', alpha: na
      });
    }
  }

  function d_kg6_model(ctx, p) {
    var t = amb();
    var cx = 640, cy = 328;

    /* 無限と有限の 2 円 */
    var c1 = ease(Cue(p, 0.08, 0.24));
    if (c1 > 0.001) {
      kArc(ctx, 594, cy, 88, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * c1, KG.cyan, 2.2, 0.9);
      kText(ctx, '無限', 568, 218, { size: fsNote(), color: KG.cyan, align: 'center', alpha: Cue(p, 0.10, 0.20) });
    }
    var c2 = ease(Cue(p, 0.26, 0.42));
    if (c2 > 0.001) {
      kArc(ctx, 686, cy, 88, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * c2, KG.gold, 2.2, 0.95);
      kText(ctx, '有限', 712, 218, { size: fsNote(), color: KG.gold, align: 'center', alpha: Cue(p, 0.28, 0.38) });
    }

    /* 下方の土台 */
    var fa = Cue(p, 0.40, 0.56);
    if (fa > 0.001) {
      var yTop = 402, yBase = 560;
      ctx.save();
      ctx.globalAlpha *= fa;
      ctx.strokeStyle = KG.gold;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(cx, yTop);
      ctx.lineTo(cx, lerp(yTop, yBase, ease(fa)));
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - 120, yBase);
      ctx.lineTo(cx + 120, yBase);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(242,239,233,0.25)';
      ctx.lineWidth = 1;
      for (var i = 0; i < 9; i++) {
        var fx = cx - 110 + i * 28;
        ctx.beginPath();
        ctx.moveTo(fx, yBase); ctx.lineTo(fx + 8, yBase + 9);
        ctx.stroke();
      }
      ctx.restore();
      kText(ctx, '与えられた土台', cx, 592, {
        size: fsNote(), color: KG.light, align: 'center', alpha: Cue(p, 0.48, 0.58)
      });
    }

    /* 開かれたバランスの外周リング */
    var ring = ease(Cue(p, 0.55, 0.72));
    if (ring > 0.001) {
      kArc(ctx, cx, cy, 148, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ring, KG.gold, 2.6, 1);
      kRing(ctx, cx, cy, 138, 'rgba(217,180,100,0.28)', 1.2, ring);
      /* 回転する目盛り */
      var tickA = Cue(p, 0.60, 0.78);
      if (tickA > 0.001) {
        ctx.save();
        ctx.globalAlpha *= tickA * 0.8;
        ctx.strokeStyle = 'rgba(217,180,100,0.75)';
        ctx.lineWidth = 1.2;
        for (var k = 0; k < 24; k++) {
          var aa = (k / 24) * Math.PI * 2 + t * 0.06;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(aa) * 148, cy + Math.sin(aa) * 148);
          ctx.lineTo(cx + Math.cos(aa) * 158, cy + Math.sin(aa) * 158);
          ctx.stroke();
        }
        ctx.restore();
      }
      /* 中心の光 */
      var pulse = 0.5 + 0.5 * Math.sin(t * 1.9);
      ctx.save();
      ctx.globalAlpha *= ring;
      ctx.fillStyle = 'rgba(255,243,214,' + (0.6 + 0.3 * pulse).toFixed(3) + ')';
      ctx.shadowColor = 'rgba(217,180,100,0.9)';
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.arc(cx, cy, 8 + pulse * 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    /* 最上階の光（放射線） */
    var rayA = Cue(p, 0.86, 0.96);
    if (rayA > 0.001) {
      ctx.save();
      ctx.globalAlpha *= rayA;
      ctx.strokeStyle = KG.gold;
      ctx.lineWidth = 1.8;
      for (var r = 0; r < 12; r++) {
        var ra = (r / 12) * Math.PI * 2 + 0.2;
        var len = 20 + 10 * Math.sin(t * 2.2 + r);
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ra) * 162, cy + Math.sin(ra) * 162);
        ctx.lineTo(cx + Math.cos(ra) * (176 + len), cy + Math.sin(ra) * (176 + len));
        ctx.stroke();
      }
      ctx.restore();
      kPill(ctx, '開かれたバランスの紋章', 640, 640, {
        size: 25, serif: true, align: 'center', alpha: rayA, color: KG.gold, padX: 28
      });
    }

    /* 周囲の注記：地下室の逃避・一階の自力葛藤 */
    var la = Cue(p, 0.26, 0.36);
    if (la > 0.001) {
      kPara(ctx, '地下室：目先の気楽さに隠れる', 110, 468, 300, {
        size: fsNote(), lh: 26, color: KG.light, alpha: la
      });
    }
    var ra = Cue(p, 0.36, 0.46);
    if (ra > 0.001) {
      kPara(ctx, '一階：自分の力だけで完璧になろうと意地を張る', 1160, 468, 300, {
        size: fsNote(), lh: 26, color: KG.light, alpha: ra, align: 'right'
      });
    }
  }

  /* ------------------------------------------------------------------
   * Scene 7 生活と学問をつなぐ橋――もう一度、冒頭の定義を読む
   * ------------------------------------------------------------------ */
  function d_kg7_reread(ctx, p) {
    var t = amb();
    /* 上下の古金罫線（Scene 1 と同じレイアウト） */
    ctx.save();
    ctx.strokeStyle = 'rgba(217,180,100,0.55)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(160, 80); ctx.lineTo(1120, 80);
    ctx.moveTo(160, 700); ctx.lineTo(1120, 700);
    ctx.stroke();
    ctx.restore();

    /* 透かしの設計図（背後） */
    /* ① 二極の総合 */
    var a1 = Cue(p, 0.22, 0.34);
    if (a1 > 0.001) {
      ctx.save();
      ctx.globalAlpha *= a1 * 0.42;
      ctx.strokeStyle = KG.gold;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (var i = 0; i <= 50; i++) {
        var u = i / 50;
        var x = 300 + u * 680;
        var y = 452 + Math.sin(u * Math.PI * 6 + t * 1.4) * 5 * Math.sin(u * Math.PI);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
      kRing(ctx, 300, 452, 7, KG.gold, 1.5, a1 * 0.65);
      kRing(ctx, 980, 452, 7, KG.gold, 1.5, a1 * 0.65);
      kText(ctx, '① 二極の総合', 300, 424, { size: fsAxis(), color: KG.gold, alpha: a1 * 0.75 });
    }
    /* ② 見つめ直す環 */
    var a2 = Cue(p, 0.38, 0.52);
    if (a2 > 0.001) {
      kArc(ctx, 640, 452, 108, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * ease(a2), KG.cyan, 1.6, a2 * 0.42);
      kArc(ctx, 640, 452, 70, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * ease(a2), KG.cyan, 1.6, a2 * 0.42);
      kText(ctx, '② 見つめ直す環', 640, 330, { size: fsAxis(), color: KG.cyan, align: 'center', alpha: a2 * 0.75 });
    }
    /* ③ 与えられた土台 */
    var a3 = Cue(p, 0.52, 0.64);
    if (a3 > 0.001) {
      ctx.save();
      ctx.globalAlpha *= a3 * 0.45;
      ctx.strokeStyle = KG.gold;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(640, 566);
      ctx.lineTo(640, 566 + 62 * ease(a3));
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(560, 628); ctx.lineTo(720, 628);
      ctx.stroke();
      ctx.restore();
      kText(ctx, '③ 与えられた土台', 660, 600, { size: fsAxis(), color: KG.gold, alpha: a3 * 0.75 });
    }
    /* ④ 最上階の光（小さな家） */
    var a4 = Cue(p, 0.68, 0.80);
    if (a4 > 0.001) {
      kHouse(ctx, 1000, 372, 140, 168, {
        alpha: a4 * 0.55,
        lights: { basement: 0.2, first: 0.2, second: ease(a4) },
        lw: 1.4
      });
      kText(ctx, '④ 最上階の光', 1070, 566, { size: fsAxis(), color: KG.gold, align: 'center', alpha: a4 * 0.75 });
    }

    /* 冒頭核心文 */
    var lines = [
      { t: '「自己とは、自己自身に関係する関係である。', cue: 0.18, y: 146 },
      { t: '人間は、無限と有限、時間的なものと永遠的なもの、自由と必然の総合である。', cue: 0.28, y: 202 },
      { t: '……人間の自己とは、派生的な、措定された関係である」', cue: 0.53, y: 264 }
    ];
    var active = -1;
    for (var q = 0; q < lines.length; q++) { if (p >= lines[q].cue) active = q; }
    for (var k = 0; k < lines.length; k++) {
      var a = p >= lines[k].cue ? Cue(p, lines[k].cue, lines[k].cue + 0.045) : 0;
      if (a <= 0.001) continue;
      var glow = (k === active) ? 10 + 3 * Math.sin(t * 2.0) : 0;
      kRichLine(ctx, lines[k].t, 640, lines[k].y, fsTitle(), {
        serif: true, align: 'center', color: k === active ? KG.ink : 'rgba(242,239,233,0.8)', glow: glow
      }, k === active ? ['関係', '総合', '派生的な、措定された関係'] : [], a);
    }

    /* 余韻の一文 */
    var ca = Cue(p, 0.74, 0.86);
    if (ca > 0.001) {
      kText(ctx, '呪文にしか聞こえなかった言葉が、身近な心の動きの設計図として透けて見える', 640, 682, {
        size: 20, serif: true, color: KG.gold, align: 'center', alpha: ca
      });
    }
  }

  function d_kg7_close(ctx, p) {
    var t = amb();
    var fadeK = 1 - 0.86 * Cue(p, 0.93, 1.0);
    ctx.save();
    ctx.globalAlpha *= fadeK;
    var cx = 640, cy = 376;

    /* ① 日常の言葉（揺れながら中央へ） */
    var m1 = Cue(p, 0.06, 0.16);
    var d1 = Cue(p, 0.26, 0.42);
    if (m1 > 0.001 && d1 < 0.999) {
      var x1 = lerp(470, 620, ease(d1));
      var x2 = lerp(810, 660, ease(d1));
      var wob = Math.sin(t * 1.8) * 4;
      kText(ctx, '「ただつらい」', x1, 300 + wob, {
        size: 23, serif: true, color: KG.ink, align: 'center', alpha: m1 * (1 - d1)
      });
      kText(ctx, '「なんとなく楽しい」', x2, 300 - wob, {
        size: 23, serif: true, color: KG.ink, align: 'center', alpha: Cue(p, 0.12, 0.22) * (1 - d1)
      });
    }

    /* ② 哲学という言葉の地図（同心の弧） */
    var mapA = Cue(p, 0.24, 0.42);
    if (mapA > 0.001) {
      var mapFade = 1 - 0.5 * Cue(p, 0.66, 0.82);
      var rot = t * 0.12;
      for (var i = 0; i < 3; i++) {
        var rr = 236 + i * 44;
        kArc(ctx, cx, cy, rr, rot + i * 0.7, rot + i * 0.7 + Math.PI * 1.25, 'rgba(154,169,196,0.55)', 1.3, mapA * mapFade * 0.5, [8, 10]);
      }
      kText(ctx, '哲学という「言葉の地図」', 640, 150, {
        size: 21, serif: true, color: KG.light, align: 'center', alpha: mapA * mapFade
      });
    }

    /* ③ 思考のレンズ（同心円の光学フレーム） */
    var lensA = ease(Cue(p, 0.53, 0.78));
    if (lensA > 0.001) {
      var pulse = 0.5 + 0.5 * Math.sin(t * 1.9);
      /* 外側から順に弧を描く */
      kArc(ctx, cx, cy, 186, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * lensA, KG.gold, 2.8, 1);
      kArc(ctx, cx, cy, 146, -Math.PI / 2 + Math.PI * 0.5, -Math.PI / 2 + Math.PI * 0.5 + Math.PI * 2 * lensA, 'rgba(217,180,100,0.7)', 1.6, 1);
      kArc(ctx, cx, cy, 106, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * lensA, KG.gold, 2.2, 0.9);
      kArc(ctx, cx, cy, 58, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * lensA, KG.cyan, 1.8, 0.85);
      /* 十字線 */
      ctx.save();
      ctx.globalAlpha *= lensA * 0.5;
      ctx.strokeStyle = 'rgba(154,169,196,0.8)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(cx - 186 * lensA, cy); ctx.lineTo(cx + 186 * lensA, cy);
      ctx.moveTo(cx, cy - 186 * lensA); ctx.lineTo(cx, cy + 186 * lensA);
      ctx.stroke();
      ctx.restore();
      /* 絞り羽根のような内接線 */
      ctx.save();
      ctx.globalAlpha *= lensA * 0.35;
      ctx.strokeStyle = KG.gold;
      ctx.lineWidth = 1.2;
      for (var b = 0; b < 6; b++) {
        var b0 = (b / 6) * Math.PI * 2 + t * 0.08;
        var b1 = b0 + Math.PI / 3;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(b0) * 106, cy + Math.sin(b0) * 106);
        ctx.lineTo(cx + Math.cos(b1) * 106, cy + Math.sin(b1) * 106);
        ctx.stroke();
      }
      ctx.restore();
      /* フォーカスリングの目盛り */
      var tickA = Cue(p, 0.60, 0.80);
      if (tickA > 0.001) {
        ctx.save();
        ctx.globalAlpha *= tickA * 0.85;
        ctx.strokeStyle = 'rgba(217,180,100,0.8)';
        ctx.lineWidth = 1.2;
        for (var k = 0; k < 36; k++) {
          var aa = (k / 36) * Math.PI * 2 + t * 0.10;
          var r0 = 186, r1 = (k % 3 === 0) ? 200 : 193;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(aa) * r0, cy + Math.sin(aa) * r0);
          ctx.lineTo(cx + Math.cos(aa) * r1, cy + Math.sin(aa) * r1);
          ctx.stroke();
        }
        ctx.restore();
      }
      /* 中心の光 */
      ctx.save();
      ctx.globalAlpha *= lensA;
      ctx.fillStyle = 'rgba(255,243,214,' + (0.7 + 0.25 * pulse).toFixed(3) + ')';
      ctx.shadowColor = 'rgba(217,180,100,0.95)';
      ctx.shadowBlur = 20;
      ctx.beginPath();
      ctx.arc(cx, cy, 7 + pulse * 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    /* 書誌（小さく） */
    var ba = Cue(p, 0.56, 0.66);
    if (ba > 0.001) {
      kText(ctx, 'Søren Kierkegaard, Sygdommen til Døden (1849)', 640, 94, {
        size: fsAxis(), serif: true, italic: true, color: KG.light, align: 'center', alpha: ba
      });
    }

    /* 結びの言葉 */
    var la = Cue(p, 0.80, 0.90);
    if (la > 0.001) {
      kText(ctx, '日常と学問をつなぐ、いまも錆びないレンズ', 640, 636, {
        size: 24, serif: true, color: KG.gold, align: 'center', alpha: la, glow: 10
      });
    }
    ctx.restore();
  }

  /* ------------------------------------------------------------------
   * 描画ディスパッチ・ステップ定義・登録
   * ------------------------------------------------------------------ */
  var KG_DRAW = {
    'kg1-text1': d_kg1_text1,
    'kg1-text2': d_kg1_text2,
    'kg1-text3': d_kg1_text3,
    'kg1-text4': d_kg1_text4,
    'kg1-hook': d_kg1_hook,
    'kg2-substance': d_kg2_substance,
    'kg2-synthesis': d_kg2_synthesis,
    'kg2-negative': d_kg2_negative,
    'kg2-mirror': d_kg2_mirror,
    'kg2-positive': d_kg2_positive,
    'kg3-posited': d_kg3_posited,
    'kg3-derived': d_kg3_derived,
    'kg3-deduction': d_kg3_deduction,
    'kg3-author': d_kg3_author,
    'kg3-two-axes': d_kg3_two_axes,
    'kg4-concept': d_kg4_concept,
    'kg4-unable-to-die': d_kg4_unable_to_die,
    'kg4-weakness': d_kg4_weakness,
    'kg4-defiance': d_kg4_defiance,
    'kg5-question': d_kg5_question,
    'kg5-physician': d_kg5_physician,
    'kg5-house': d_kg5_house,
    'kg5-coin': d_kg5_coin,
    'kg5-unaware-summary': d_kg5_unaware_summary,
    'kg6-superiority': d_kg6_superiority,
    'kg6-dialectic': d_kg6_dialectic,
    'kg6-formula': d_kg6_formula,
    'kg6-model': d_kg6_model,
    'kg7-reread': d_kg7_reread,
    'kg7-close': d_kg7_close
  };

  function kgDraw(ctx, ds) {
    kgBackdrop(ctx);
    var scene = (ds.step && typeof ds.step.scene === 'number') ? ds.step.scene : 1;
    kgHeader(ctx, scene);
    var fn = KG_DRAW[ds.stepId];
    if (fn) {
      ctx.save();
      fn(ctx, ds.p, ds);
      ctx.restore();
    }
  }

  function kgEnter() { KG.p = 0; KG.el = 0; }
  function kgTick(p, el) { KG.p = p; KG.el = el; }

  var KG_SPECS = {};
  (function () {
    var ids = [
      'kg1-text1', 'kg1-text2', 'kg1-text3', 'kg1-text4', 'kg1-hook',
      'kg2-substance', 'kg2-synthesis', 'kg2-negative', 'kg2-mirror', 'kg2-positive',
      'kg3-posited', 'kg3-derived', 'kg3-deduction', 'kg3-author', 'kg3-two-axes',
      'kg4-concept', 'kg4-unable-to-die', 'kg4-weakness', 'kg4-defiance',
      'kg5-question', 'kg5-physician', 'kg5-house', 'kg5-coin', 'kg5-unaware-summary',
      'kg6-superiority', 'kg6-dialectic', 'kg6-formula', 'kg6-model',
      'kg7-reread', 'kg7-close'
    ];
    for (var i = 0; i < ids.length; i++) {
      KG_SPECS[ids[i]] = { enter: kgEnter, tick: kgTick };
    }
  })();

  /* 実測音声長（docs/app16-scripts/02-kierkegaard-pauses.json の audio_ms） */
  var KG_AUDIO_MS = {
    'kg1-text1': 26400,
    'kg1-text2': 18558,
    'kg1-text3': 28684,
    'kg1-text4': 46050,
    'kg1-hook': 37430,
    'kg2-substance': 16080,
    'kg2-synthesis': 39849,
    'kg2-negative': 28360,
    'kg2-mirror': 43958,
    'kg2-positive': 23619,
    'kg3-posited': 20610,
    'kg3-derived': 27090,
    'kg3-deduction': 26760,
    'kg3-author': 29910,
    'kg3-two-axes': 44960,
    'kg4-concept': 27200,
    'kg4-unable-to-die': 33274,
    'kg4-weakness': 32740,
    'kg4-defiance': 41665,
    'kg5-question': 21680,
    'kg5-physician': 37717,
    'kg5-house': 61000,
    'kg5-coin': 40990,
    'kg5-unaware-summary': 51593,
    'kg6-superiority': 36160,
    'kg6-dialectic': 39640,
    'kg6-formula': 31857,
    'kg6-model': 27341,
    'kg7-reread': 31660,
    'kg7-close': 36994
  };

  var KG_STEP_DATA = [
    { id: 'kg1-text1', scene: 1, ms: 26400, speech: '「人間は精神である。だが、精神とは何か。精神とは自己である。だが、自己とは何か。自己とは、自己自身に関係する関係である。あるいは、関係において、関係が自己自身に関係する、そのことである。自己とは関係そのものではなく、関係が自己自身に関係する、そのことである。」' },
    { id: 'kg1-text2', scene: 1, ms: 18558, speech: '「人間は、無限と有限、時間的なものと永遠的なもの、自由と必然の総合、要するにひとつの総合である。総合とはふたつのもののあいだの関係である。このように見られたかぎりでは、人間はまだ自己ではない。」' },
    { id: 'kg1-text3', scene: 1, ms: 28684, speech: '「ふたつのもののあいだの関係において、関係は消極的統一としての第三者であり、ふたつのものはこの関係に関係し、また関係において関係に関係する。こうして魂という規定のもとでは、魂と肉体との関係はひとつの関係である。これに反して、関係が自己自身に関係するとき、この関係は積極的な第三者であり、これこそが自己なのである。」' },
    { id: 'kg1-text4', scene: 1, ms: 46050, speech: '「このように自己自身に関係する関係、すなわち自己は、みずから自分を措定したか、それとも他者によって措定されたかの、いずれかでなければならない。自己自身に関係する関係が他者によって措定されているならば、その関係はなるほど第三者ではあるが、しかしこの関係、この第三者は、さらにまたひとつの関係であって、この関係全体を措定したところのものに関係するのである。人間の自己とは、このような派生的な、措定された関係である。すなわち、自己自身に関係し、しかも自己自身に関係しつつ、他者に関係する関係なのである。」' },
    { id: 'kg1-hook', scene: 1, ms: 37430, speech: '……いまお聞きいただいたのは、十九世紀デンマークの哲学者、セーレン・キルケゴールが『死に至る病』の、まさに最初のページに書いた「自己の定義」の全文です。まるで数式か呪文のように聞こえますね。けれど彼は、わざと難しく書いたのではありません。私たちがふだん感じる「自分とは何か」「なぜ人は苦しむのか」という気持ちの奥にある仕組みを、きちんと解き明かそうとしたのです。今日はこの難解な一節と、私たちの身近な経験のあいだに橋をかけながら、一文ずつ読み解いていきましょう。' },
    { id: 'kg2-substance', scene: 2, ms: 16080, speech: '私たちはつい、「本当の自分」というものが、心の奥に宝石のようにぽつんと隠れていると考えがちです。石ころや鉛筆のように、どこか決まった形をしてそこに置かれている「モノ」のように、自分をイメージしてしまうのです。' },
    { id: 'kg2-synthesis', scene: 2, ms: 39849, speech: 'けれどキルケゴールは、冒頭でこう書きました。「人間は、無限と有限、時間的なものと永遠的なもの、自由と必然の総合である」。身近な感覚に引き寄せてみましょう。頭の中では世界中のどこへでも行けそうで、何にでもなれる気がする。これが「無限」。けれど現実の体はひとつしかなく、時間も限られている。これが「有限」です。同じように、これから何でも選べる「自由」と、生まれた時代や家族、変えられない過去という「必然」。人間とは、正反対のふたつが引き合い続ける「関係」そのものなのです。' },
    { id: 'kg2-negative', scene: 2, ms: 28360, speech: 'ところがキルケゴールは、すぐ次にこう続けます。「このように見られたかぎりでは、人間はまだ自己ではない」。ふたつの要素がただ結びついているだけの状態を、彼は「消極的統一」と呼びます。時計の歯車どうしにも見事な関係はありますが、時計を「自己」とは呼びませんよね。ただふたつのものが合わさっているだけでは、まだ「自分」は生まれていないのです。' },
    { id: 'kg2-mirror', scene: 2, ms: 43958, speech: 'では、いつ「自己」が生まれるのか。冒頭の核心です。「関係が自己自身に関係するとき、この関係は積極的な第三者であり、これこそが自己なのである」。身近な場面に置き換えてみましょう。たとえば大事なテストで思うように点が取れず、ひどく落ち込んでいるあなたがいたとします。「もっとできたはず」という理想と「この点数だった」という現実のあいだで揺れている。これが一段目の「関係」です。ところがあなたは、落ち込んでいるその自分を、もう一歩後ろから眺めることができます。「いま自分はすごく悔しがっているな」「もしかして、他人の目ばかり気にしているのかな」と。' },
    { id: 'kg2-positive', scene: 2, ms: 23619, speech: 'この瞬間、あなたは「揺れている自分という関係」に対して、さらに自分自身で関わっています。つまりキルケゴールの言う「自己」とは、どこかにある動かないモノではなく、「今の自分」という関係を見つめ直し、どう引き受けるかを選び続けている「働き」そのもの――それが、あの「積極的な第三者」の正体なのです。' },
    { id: 'kg3-posited', scene: 3, ms: 20610, speech: 'さて、冒頭の定義には、もうひとつ大事な後半がありました。「このように自己自身に関係する関係は、みずから自分を措定したか、それとも他者によって措定されたかの、いずれかでなければならない」。「措定する」とは、それを成り立たせて、そこに据え置くという意味です。' },
    { id: 'kg3-derived', scene: 3, ms: 27090, speech: '素朴な事実を思い返してみてください。私たちは、自分の意思でゼロからこの世に生まれたわけではありません。この体も、生まれた時代も、そもそも自分が「いまここに存在している」という出発点そのものも、自分で設計したのではなく、すでに与えられています。だからキルケゴールは言い切ります。「人間の自己とは、このような派生的な、措定された関係である」と。' },
    { id: 'kg3-deduction', scene: 3, ms: 26760, speech: 'そして、この一点から、キルケゴールは驚くほどすじの通った結論を導き出します。彼自身の言葉を引きましょう。「もし人間の自己がみずから自分を措定していたならば、絶望にはひとつの形しかありえなかっただろう。すなわち、自己自身であろうとしない形だけである。絶望して自己自身であろうとすることなど、問題にもなりえなかったはずだ」。……これは、どういうことでしょうか。' },
    { id: 'kg3-author', scene: 3, ms: 29910, speech: 'たとえば、あなたが小説の「作者」として、主人公をゼロから自分で書いている場面を想像してみてください。性格も、生い立ちも、物語の展開も、すべて自分の手で自由に決められるなら、もしその主人公が気に入らなくても、設定を書き直すか、原稿を閉じてやめるだけです。「与えられた設定に逆らって、無理やり意地を張る」なんてことは、そもそも起きようがありません。作者と主人公が同じだからです。' },
    { id: 'kg3-two-axes', scene: 3, ms: 44960, speech: 'ところが現実の私たちは違います。自分で書いたわけではない物語の途中から、ふと目を覚ました「登場人物」のようなものです。生まれた時代も、この体も、最初の舞台設定も、自分の手では書いていません。自分の力では変えられない「与えられた土台」の上に置かれています。だからこそ、思い通りにならない現実とぶつかったとき、心の動きはふたつに分かれます。ひとつは「こんな役から降りてしまいたい」と逃げる方向。そしてもうひとつが、「作者の書いた設定や限界なんて絶対に認めない、自分の力だけで物語を書き換えてやる」と、土台に逆らって意地を張る方向なのです。' },
    { id: 'kg4-concept', scene: 4, ms: 27200, speech: 'ここで、言葉の意味をはっきり分けておきましょう。ふだんの生活で「絶望」と言うと、ひどく落ち込んだり、希望を失って悲しんだりする「気分」のことを指します。けれどキルケゴールにとって、絶望とはただの感情ではありません。ここまで見てきた「自分という関係の仕組みに起きたバランスの崩れ」――その状態そのものを、彼は「絶望」と呼んだのです。' },
    { id: 'kg4-unable-to-die', scene: 4, ms: 33274, speech: 'そして彼は、このバランスの崩れを「死に至る病」と名づけます。体の病気なら、命が終われば苦しみも終わります。しかしキルケゴールはこう書きました。「絶望の苦悶とは、ほかならぬ『死ぬことができない』ということである。絶望とは、最後の希望であるはずの死さえも存在しない、ということなのである」。嫌いな自分を消し去ろうとしながら、けっして自分自身から逃げ切ることも、消し去ることもできない。自分自身を削り続けても終わらない病なのです。' },
    { id: 'kg4-weakness', scene: 4, ms: 32740, speech: 'このバランスの崩れを自分で意識したとき、先ほど見つけたふたつの形が現れます。ひとつ目は、「絶望して自己自身であろうとしない」――キルケゴールが「弱さの絶望」と呼ぶ形です。身近な感覚で言えば、自分の弱さや限界を見るのがつらくて、「こんな自分なんて消えてしまいたい」「あのもっと優秀な誰かにすり替われたらいいのに」と願う状態です。与えられた自分から降りて、別の誰かへ逃げようとするねじれです。' },
    { id: 'kg4-defiance', scene: 4, ms: 41665, speech: 'ふたつ目は、一見すると正反対の「絶望して自己自身であろうとする」――「反抗の絶望」です。身近な感覚で言えば、誰にも頼らず、自分の弱さも限界も認めないまま、「思い通りの完璧な自分」を自分の力だけで無理やり作り上げようとする状態です。けれど人間には変えられない限界がありますから、思い通りにいかない現実とぶつかるたび、心の奥は硬くこわばっていきます。正反対に見えるこのふたつの気持ちは、どちらも「与えられた自分」をまっすぐ引き受けられない、同じひとつのねじれの裏表なのです。' },
    { id: 'kg5-question', scene: 5, ms: 21680, speech: 'ここまで聞いて、こう思う人は多いはずです。「でも、そんなに自分と戦って苦しんでいる人ばかりではない。毎日それなりに楽しく暮らし、絶望なんて一度も感じていない人の方がずっと多いじゃないか」と。――まさにここから、キルケゴールのいちばん鋭い逆転が始まります。' },
    { id: 'kg5-physician', scene: 5, ms: 37717, speech: 'キルケゴールは、ここで「医師」のたとえを持ち出します。本人の言葉を引きましょう。「一般に医師は、まさに医師であるからこそ、本人が自分の状態について語ることを、そのまま信用しない」。体の中に重い病が隠れていても、痛みがなければ本人は「自分は健康だ」と言い張ります。彼はそれを「思い込みの健康」と呼びました。先ほど確認した通り、絶望とは「悲しい気分」ではなく「心の仕組みのバランスの崩れ」です。だから、本人が苦しんでいないこと自体は、絶望していない証拠にはならないのです。' },
    { id: 'kg5-house', scene: 5, ms: 61000, speech: 'では、悩みなく暮らしている人の内側で、何が起きているのか。キルケゴールは有名な「家のたとえ」で説明します。「人間のあり方を、地下室と一階と二階のある家にたとえるなら、ほとんどの人間は、立派な二階が空いているのに、あえて地下室――すなわち感覚的なものの領域――に住むことを好む」。しかも、誰かに「二階へ上がりませんか」と勧められると、腹を立てさえすると彼は言います。キルケゴールが考えた生き方の三つの段階に照らして、三つの階を整理しましょう。地下室は、楽しい・気持ちいいといった目の前の気分や心地よさで生きる「感覚の世界」。一階は、自分の行動に責任を持ち、「どう生きるべきか」と自分で考え始める「理性や倫理の世界」。そして二階こそが、この家の主人が本来住むべき最上階――「精神」、つまり本当の「自己」の世界です。' },
    { id: 'kg5-coin', scene: 5, ms: 40990, speech: 'なぜ多くの人は、立派な上の階が空いているのに地下室に居座り続けるのでしょうか。上の階へ上がって「自分とは何か」と向き合うのは重くて苦しいけれど、地下室で波風を立てずに暮らすほうが、ずっと気楽だからです。その暮らしが世の中との付き合い方に表れると、どうなるか。キルケゴールの辛辣な言葉を引きましょう。「他の人々と同じになり、ひとつの模造品、群衆のなかのひとつの番号になることの方が、はるかに楽で安全だと感じる。……小石のように角が取れて丸くなり、使い古された硬貨のように世間で流通する」。' },
    { id: 'kg5-unaware-summary', scene: 5, ms: 51593, speech: '現代の暮らしに重ねてみましょう。周囲の空気や流行、SNS の数字や偏差値のものさしに自分をぴったり合わせて、ぶつからずに気楽に日々をこなしている状態です。はたから見れば「順調で、悩みがない」ように見えます。けれど本来、二階まで備わった家を持っているのに、上の階を閉じたまま地下室だけで済ませてしまっている。しかも痛みがないから、上の階が空いていることに気づくきっかけすらない――これが、いちばん一般的で気づきにくい「気づかない絶望」です。そして逆に、地下室を出て「一階」――つまり自分の生き方に責任を持って自分と向き合い始める階――へ上がると、はじめて先ほど見た「弱さの絶望」や「反抗の絶望」という苦しい葛藤にぶつかるのです。' },
    { id: 'kg6-superiority', scene: 6, ms: 36160, speech: 'ここまで聞くと、「一階へ上がるとそんなに苦しいなら、いっそ絶望なんて起こらない方が幸せなのでは」と思えてきます。ところがキルケゴールは、ここで鮮やかな逆転を見せます。「この病の可能性こそ、動物に対する人間の優越である。それは人間の直立歩行とはまったく別のかたちで人間を際立たせる。なぜならそれは、無限の直立性、すなわち精神であることの崇高さを示しているからである」。……なぜ、病になりうることが「人間のすぐれた点」なのでしょうか。' },
    { id: 'kg6-dialectic', scene: 6, ms: 39640, speech: '答えは、さきほどの建物にあります。石ころは絶望しません。本能のままに生きる動物も、「自分でありたくない」とは悩みません。動物にはそもそも、一階も二階もないからです。ふだん私たちは、自分が情けなく感じたり、どう生きるか迷ったりする時間を、ただのマイナスや欠陥だと考えがちです。けれどキルケゴールの見方に立てば、地下室から這い出て苦しめるということ、絶望が起こりうるという事実そのものが、人間には最上階の「二階」まで備わった高い建物が与えられていることの証明なのです。' },
    { id: 'kg6-formula', scene: 6, ms: 31857, speech: 'では、一階で「自分の力だけでは完璧になれない」という限界にぶつかった先、最上階の「二階」にたどり着いた状態とはどのようなものか。キルケゴールは、本の冒頭と終わりで、たった一文の「公式」を掲げています。「自己自身に関係し、自己自身であろうと欲しつつ、自己は、自己を措定した力のうちに透明に根拠づいている」。キリスト教思想家であった彼にとって、「自己を措定した力」とは神を意味します。' },
    { id: 'kg6-model', scene: 6, ms: 27341, speech: 'けれど宗教の枠を超えて見ても、この三階建ての見取り図には時代を超える鋭さがあります。地下室で目先の気楽さに隠れても、一階で自分の力だけで完璧になろうと意地を張っても、心のバランスは整わない。自分の限界と、自分を支えている土台を曇りなくありのまま引き受けたとき、はじめて建物の最上階に、静かな光がともるのです。' },
    { id: 'kg7-reread', scene: 7, ms: 31660, speech: 'さあ、最後にもう一度だけ、あの冒頭の言葉を振り返ってみましょう。「自己とは、自己自身に関係する関係である。人間は、無限と有限、時間的なものと永遠的なもの、自由と必然の総合である。……人間の自己とは、派生的な、措定された関係である」。……冒頭では呪文にしか聞こえなかった言葉が、いまは私たちの身近な心の動きを映し出す設計図として、透けて見えてこないでしょうか。' },
    { id: 'kg7-close', scene: 7, ms: 36994, speech: 'ふだんの生活の中にいるだけでは、私たちは自分の揺れを「ただつらい」「なんとなく楽しい」としか捉えられません。けれど哲学という学問は、そこから一歩離れて厳密な言葉の地図を描くことで、私たちの身近な暮らしに、まったく新しい輪郭を与えてくれます。百七十年前のデンマークで書かれた『死に至る病』は、誰かから与えられる正解ではなく、自分の日常と学問の世界をつなぎ、「自分であるとはどういうことか」を自分の頭で考え直すための、いまも錆びないレンズなのです。' }
  ];

  var KG_STEPS = KG_STEP_DATA.map(function (d) {
    var spec = KG_SPECS[d.id] || { enter: kgEnter, tick: kgTick };
    return {
      id: d.id,
      scene: d.scene,
      speech: d.speech,
      ms: d.ms,
      enter: function () { spec.enter(); },
      tick: function (p, el) { spec.tick(p, el); }
    };
  });

  var KG_CARD_SVG = '' +
    '<svg viewBox="0 0 120 72" fill="none" stroke="#D9B464" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<line x1="60" y1="5" x2="60" y2="60"/>' +
    '<line x1="43" y1="62" x2="77" y2="62"/>' +
    '<line x1="49" y1="66" x2="71" y2="66"/>' +
    '<circle cx="60" cy="35" r="24"/>' +
    '<circle cx="60" cy="35" r="13"/>' +
    '<path d="M77.5 18.5 L71.9 16.9 L75.5 24.0 Z" fill="#D9B464" stroke="none"/>' +
    '<path d="M69.7 26.2 L66.5 25.2 L68.8 29.7 Z" fill="#D9B464" stroke="none"/>' +
    '<circle cx="60" cy="35" r="2.4" fill="#D9B464" stroke="none"/>' +
    '</svg>';

  registerEpisode({
    key: 'kierkegaard',
    order: 1,
    fieldKey: 'philosophy',
    accent: '#D9B464',
    voiceScale: 1.0,
    title: 'キルケゴール『死に至る病』',
    cardTitle: 'キルケゴール『死に至る病』',
    short: '「自己とは、自己自身に関係する関係である」',
    sub: '難解な一節から、日常と学問をつなぐ橋をかける',
    durationLabel: '約 17 分',
    cardMeta: '哲学・全7シーン・約17分',
    cardSvg: KG_CARD_SVG,
    sceneTitles: KG_TITLES,
    endTitle: '思考のレンズを手にして',
    endText: '日常の素朴な揺れを、哲学の設計図から見つめ直す。',
    audioMs: KG_AUDIO_MS,
    steps: KG_STEPS,
    draw: kgDraw
  });
})();
