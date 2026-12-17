/* ================================================================== */
/* app14 数学描画ヘルパー（既存単元・内蔵単元が参照する共通関数群）      */
/*   旧 template.html から機能をそのまま移設（単一の共有プレイヤー上で   */
/*   動かすため、W/H/DPR・DOMエイリアス・Scene6 汎用エンジンを提供）      */
/* ================================================================== */
  var W = LOGICAL_W || 1280;
  var H = LOGICAL_H || 720;
  var DPR = 1;

  /* 旧 template のタイミング定数（diff 内蔵単元が参照） */
  var LIMIT_CUE = 10600;
  var METER_CUE = 5160;
  var TRI_BASE_FROM = 1250, TRI_BASE_TO = 2500;
  var TRI_BASE_LAB = 5000;
  var TRI_H_FROM = 8650, TRI_H_TO = 9800;
  var TRI_H_LAB = 11550;
  var CARD_SKEL = 1600, CARD_NUM = 5900, CARD_RES = 8800;
  var SHRINK_FROM = 3200, SHRINK_TO = 9000;

  /* 共有プレイヤーの DOM を app14 旧来の名前で参照するエイリアス */
  var nRange = sliderRange;
  var nLabel = sliderLabel;
  var nValue = sliderValue;
  var stageGravity = document.getElementById('stageGravity');
  var gLabel = document.getElementById('gLabel');
  var gRange = document.getElementById('gRange');
  var gValue = document.getElementById('gValue');
  var xLabel = document.getElementById('xLabel');
  var pLabel = document.getElementById('pLabel');
  var xRange = document.getElementById('xRange');
  var pRange = document.getElementById('pRange');
  var carImg = new Image();
  var carReady = false;
  carImg.onload = function () { carReady = true; };
  carImg.src = 'car.svg';

  /* 旧コアの draw() / movePoint() 互換（外部単元がラッパーを重ねるため） */
  var draw = function () {};
  function app14LegacyMovePoint(ev) {
    var rect = canvas.getBoundingClientRect();
    var px = (ev.clientX - rect.left) * (W / Math.max(1, rect.width));
    var k = (typeof promptKind === 'function') ? promptKind() : '';
    if (k === 'x') {
      var ppm = pBase() * S.zoom;
      setX(S.cx + (px - W / 2) / (ppm || 1));
    } else if (k === 'p') {
      var r = s4Rect();
      var bx = clamp(px, r.x0, r.x1);
      setPrice(S4_AX_XMIN + (bx - r.x0) / ((r.x1 - r.x0) || 1) * (S4_AX_XMAX - S4_AX_XMIN));
    } else if (k === 'd') {
      var g = i4Geo().g;
      var bx2 = clamp(px, g.x0, g.x1);
      setBoundary(I4_XMIN + (bx2 - g.x0) / ((g.x1 - g.x0) || 1) * (I4_XMAX - I4_XMIN));
    } else if (k === 'qf') {
      var qg = q3Boxes().graph;
      var bx3 = clamp(px, qg.x0, qg.x1);
      setQ3X((bx3 - qg.x0) / Math.max(1, qg.x1 - qg.x0) * 10);
    } else if (k === 'qp') {
      var qq = q4Geo();
      setQ4X(clamp(qq.xInv(px), Q4_X0MIN, Q4_X0MAX));
    }
  }
  var movePoint = app14LegacyMovePoint;

  /* app14 の和紙テクスチャ（論理座標 1280×720 の粒子をそのまま 1:1 で敷く） */
  function makePaper14Pattern() {
    var c = document.createElement('canvas');
    c.width = 1280;
    c.height = 720;
    var g = c.getContext('2d');
    var n = Math.round((1280 * 720) / 2400);
    for (var i = 0; i < n; i++) {
      var x = rnd(i * 3.1 + 0.7) * 1280;
      var y = rnd(i * 7.7 + 5.3) * 720;
      var r = 0.35 + rnd(i * 1.7 + 2.1) * 0.9;
      g.fillStyle = 'rgba(120,112,96,' + (0.025 + rnd(i * 2.3) * 0.045).toFixed(3) + ')';
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
    }
    try { return ctx.createPattern(c, 'repeat'); } catch (e) { return null; }
  }

  function modPow(base, exp, mod) {
    var m = Math.round(mod);
    if (!(m > 0) || !isFinite(m)) return NaN;
    var e = Math.round(exp);
    if (!isFinite(e) || e < 0) return NaN;
    var b = ((Math.round(base) % m) + m) % m;
    var r = 1 % m;
    while (e > 0) {
      if (e % 2 === 1) r = (r * b) % m;
      b = (b * b) % m;
      e = Math.floor(e / 2);
    }
    return r;
  }

  function fx() { return clamp(W / 1000, 0.8, 1.4); }

  function fsAxis() { return 18; }

  function fsNote() { return 19; }

  function fsValue() { return 23; }

  function fsTitle() { return 27; }

  function pillScale() { return 1; }

  function inkPts(pts, opt) {
    if (!pts || pts.length < 2) return;
    opt = opt || {};
    var color = opt.color || C.ink;
    var width = opt.width == null ? 2 : opt.width;
    var jitter = opt.jitter == null ? 0.5 : opt.jitter;
    var seed = opt.seed == null ? 3 : opt.seed;
    var alpha = opt.alpha == null ? 1 : opt.alpha;
    if (alpha <= 0.01) return;
    if (REDUCED) jitter = 0;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (opt.dash) ctx.setLineDash(opt.dash);
    ctx.beginPath();
    for (var i = 0; i < pts.length; i++) {
      var jx = jitter ? (rnd(seed + i * 1.7) - 0.5) * jitter * 2 : 0;
      var jy = jitter ? (rnd(seed + i * 3.3 + 11) - 0.5) * jitter * 2 : 0;
      var px = pts[i][0] + jx, py = pts[i][1] + jy;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();
  }

  function partial(pts, frac) {
    var f = clamp(frac, 0, 1);
    if (f >= 1) return pts;
    if (f <= 0) return [];
    var last = pts.length - 1;
    var fIdx = f * last;
    var i = Math.floor(fIdx);
    var out = pts.slice(0, i + 1);
    if (i < last) {
      var t = fIdx - i;
      out.push([lerp(pts[i][0], pts[i + 1][0], t), lerp(pts[i][1], pts[i + 1][1], t)]);
    }
    return out;
  }

  function text(str, x, y, opt) {
    opt = opt || {};
    var size = opt.size == null ? fsNote() : opt.size;
    var minSz = 14;   /* 固定論理座標系での共通下限 */
    if (!opt.allowTiny && size < minSz) size = minSz;
    ctx.save();
    ctx.globalAlpha = opt.alpha == null ? 1 : opt.alpha;
    ctx.fillStyle = opt.color || C.ink;
    ctx.font = (opt.weight || 600) + ' ' + size + 'px ' + (opt.family || FONT);
    ctx.textAlign = opt.align || 'center';
    ctx.textBaseline = opt.baseline || 'middle';
    if (opt.maxWidth) ctx.fillText(str, x, y, opt.maxWidth);
    else ctx.fillText(str, x, y);
    ctx.restore();
  }

  function roundRectPath(x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function pill(lines, x, y, opt) {
    opt = opt || {};
    var u = pillScale();                            /* 吹き出し専用の連続スケール */
    var size = Math.max(14, (opt.size == null ? fsNote() : opt.size) * u);
    var weight = opt.weight || 600;
    var padX = Math.max(5, (opt.padX == null ? 12 : opt.padX) * u);
    var padY = Math.max(4, (opt.padY == null ? 8 : opt.padY) * u);
    var alpha = opt.alpha == null ? 1 : opt.alpha;
    if (alpha <= 0.02) return;
    var color = opt.color || C.ink;
    var bg = opt.bg || C.cream;
    var align = opt.align || 'center';
    var lineH = size * 1.34;                        /* 行間も文字と同じ比率 */
    var maxW = opt.maxW == null ? W * 0.46 : opt.maxW;

    ctx.save();
    ctx.font = weight + ' ' + size.toFixed(2) + 'px ' + FONT;
    var rendered = [];
    var maxLineW = 0;
    for (var i = 0; i < lines.length; i++) {
      var str = String(lines[i]);
      var wpx = ctx.measureText(str).width;
      /* 狭い画面で重要部分を覆わないよう、広すぎるときは2行に折り返す */
      if (wpx + padX * 2 > maxW && str.length > 4) {
        var cut = Math.ceil(str.length / 2);
        var a1 = str.slice(0, cut), a2 = str.slice(cut);
        rendered.push(a1, a2);
        wpx = Math.max(ctx.measureText(a1).width, ctx.measureText(a2).width);
      } else {
        rendered.push(str);
      }
      maxLineW = Math.max(maxLineW, wpx);
    }
    var bw = Math.min(maxLineW + padX * 2, maxW);
    var bh = lineH * rendered.length + padY * 2;
    var bx = x - bw / 2;
    if (align === 'left') bx = x;
    if (align === 'right') bx = x - bw;
    bx = clamp(bx, 4, Math.max(4, W - bw - 4));
    var by = y - bh / 2;
    by = clamp(by, 4, Math.max(4, H - bh - 4));
    roundRectPath(bx, by, bw, bh, Math.min(9 * clamp(u, 0.9, 1.3), bh / 2));
    ctx.globalAlpha = alpha * 0.95;
    ctx.fillStyle = bg;
    ctx.fill();
    if (opt.border) {
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = opt.border;
      ctx.lineWidth = Math.max(1, 0.9 * u);
      ctx.stroke();
    }
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (var k = 0; k < rendered.length; k++) {
      ctx.fillText(rendered[k], bx + bw / 2, by + padY + lineH / 2 + k * lineH, bw - padX * 2);
    }
    ctx.restore();
  }

  function clipSegment(x1, y1, x2, y2, box) {
    var dx = x2 - x1, dy = y2 - y1;
    var t0 = 0, t1 = 1;
    var p = [-dx, dx, -dy, dy];
    var q = [x1 - box.x0, box.x1 - x1, y1 - box.yT, box.yB - y1];
    for (var i = 0; i < 4; i++) {
      if (Math.abs(p[i]) < 1e-9) {
        if (q[i] < 0) return null;
        continue;
      }
      var rr = q[i] / p[i];
      if (p[i] < 0) {
        if (rr > t1) return null;
        if (rr > t0) t0 = rr;
      } else {
        if (rr < t0) return null;
        if (rr < t1) t1 = rr;
      }
    }
    return [[x1 + t0 * dx, y1 + t0 * dy], [x1 + t1 * dx, y1 + t1 * dy]];
  }

  function lineWithArrow(x1, y1, x2, y2, color, width, alpha) {    inkPts([[x1, y1], [x2, y2]], { color: color, width: width, jitter: 0.3, seed: 5, alpha: alpha });
    var ang = Math.atan2(y2 - y1, x2 - x1), s = 8;
    inkPts([[x2, y2], [x2 - Math.cos(ang - 0.42) * s, y2 - Math.sin(ang - 0.42) * s]],
      { color: color, width: width * 0.9, jitter: 0.15, seed: 6, alpha: alpha });
    inkPts([[x2, y2], [x2 - Math.cos(ang + 0.42) * s, y2 - Math.sin(ang + 0.42) * s]],
      { color: color, width: width * 0.9, jitter: 0.15, seed: 7, alpha: alpha });
  }

  function hatchPoly(pts, opt) {
    if (!pts || pts.length < 3) return;
    opt = opt || {};
    var alpha = opt.alpha == null ? 1 : opt.alpha;
    if (alpha <= 0.02) return;
    var verm = !!opt.verm;
    var u = clamp(W / 1000, 0.8, 1.4);
    var gap = Math.max(4, 6 * u);                 /* 狭幅でも線が潰れない間隔 */
    var fill = verm ? 'rgba(217,78,65,0.16)' : 'rgba(43,91,132,0.10)';
    var line = verm ? 'rgba(217,78,65,0.34)' : 'rgba(43,91,132,0.25)';
    var x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    var i;
    for (i = 0; i < pts.length; i++) {
      if (pts[i][0] < x0) x0 = pts[i][0];
      if (pts[i][0] > x1) x1 = pts[i][0];
      if (pts[i][1] < y0) y0 = pts[i][1];
      if (pts[i][1] > y1) y1 = pts[i][1];
    }
    var spanY = Math.max(1, y1 - y0);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.clip();
    ctx.strokeStyle = line;
    ctx.lineWidth = Math.max(0.8, 0.9 * u);
    ctx.beginPath();
    for (var d = x0 - spanY - gap; d < x1 + gap; d += gap) {
      ctx.moveTo(d, y1 + 1);
      ctx.lineTo(d + spanY + 2, y0 - 1);
    }
    ctx.stroke();
    ctx.restore();
    if (opt.stroke) {
      var outline = pts.slice(0);
      outline.push(pts[0]);
      inkPts(outline, {
        color: opt.stroke, width: opt.width == null ? Math.max(1.2, 1.4 * u) : opt.width,
        jitter: 0.2, seed: opt.seed == null ? 8 : opt.seed, alpha: alpha
      });
    }
  }

  function fmtNum(v, step) {
    if (Math.abs(v) < step * 0.001) return '0';
    if (step < 0.1) return v.toFixed(2);
    if (step < 1) return v.toFixed(1);
    return String(Math.round(v));
  }

  function qSafeRight(x1) {
    if (stagePlay && canvas && !stagePlay.hidden) {
      var cr = canvas.getBoundingClientRect();
      var br = stagePlay.getBoundingClientRect();
      if (cr.width > 1 && br.width > 1) {
        var limit = (br.left - cr.left) * (W / cr.width) - 28;
        if (limit > 40 && limit < x1) return limit;
      }
    }
    if (W >= 620) return x1;
    return Math.min(x1, W - 60);
  }

  function s6Pt(u) {
    return [lerp(W * 0.07, W * 0.82, u), H * 0.655 - H * 0.10 * u - H * 0.12 * u * u];
  }

  function s6SlopePx() {
    var dx = W * 0.75;
    var dy = -H * 0.22;
    return dy / (dx || 1);
  }

  function s6Icon(kind, x, y, s, color, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = Math.max(1.3, s * 0.14);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (kind === 0) {
      roundRectPath(x - s * 0.62, y - s * 0.20, s * 1.24, s * 0.40, s * 0.14);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - s * 0.34, y - s * 0.20);
      ctx.lineTo(x - s * 0.16, y - s * 0.48);
      ctx.lineTo(x + s * 0.18, y - s * 0.48);
      ctx.lineTo(x + s * 0.34, y - s * 0.20);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x - s * 0.34, y + s * 0.28, s * 0.14, 0, Math.PI * 2);
      ctx.arc(x + s * 0.34, y + s * 0.28, s * 0.14, 0, Math.PI * 2);
      ctx.stroke();
    } else if (kind === 1) {
      ctx.beginPath();
      ctx.moveTo(x - s * 0.62, y + s * 0.34);
      ctx.quadraticCurveTo(x - s * 0.10, y + s * 0.00, x + s * 0.62, y - s * 0.36);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - s * 0.58, y + s * 0.30);
      ctx.lineTo(x + s * 0.58, y - s * 0.30);
      ctx.stroke();
    } else if (kind === 2) {
      ctx.beginPath();
      ctx.moveTo(x - s * 0.64, y + s * 0.34);
      ctx.quadraticCurveTo(x, y - s * 0.82, x + s * 0.64, y + s * 0.34);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y - s * 0.24, Math.max(1.4, s * 0.13), 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === 3) {
      ctx.beginPath();
      ctx.moveTo(x - s * 0.66, y + s * 0.34);
      ctx.lineTo(x - s * 0.12, y - s * 0.44);
      ctx.lineTo(x + s * 0.18, y + s * 0.02);
      ctx.lineTo(x + s * 0.40, y - s * 0.20);
      ctx.lineTo(x + s * 0.70, y + s * 0.34);
      ctx.stroke();
    } else if (kind === 4) {
      ctx.beginPath();
      ctx.moveTo(x - s * 0.64, y - s * 0.30);
      ctx.quadraticCurveTo(x, y + s * 0.88, x + s * 0.64, y - s * 0.30);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y + s * 0.36, Math.max(1.8, s * 0.16), 0, Math.PI * 2);
      ctx.fill();
    } else {
      /* ロケット（斜めに飛ぶ形。炎の線でロケットと分かるように） */
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(0.5);
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.62);
      ctx.lineTo(s * 0.20, -s * 0.26);
      ctx.lineTo(s * 0.20, s * 0.26);
      ctx.lineTo(-s * 0.20, s * 0.26);
      ctx.lineTo(-s * 0.20, -s * 0.26);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -s * 0.14, Math.max(1.2, s * 0.09), 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-s * 0.20, s * 0.04);
      ctx.lineTo(-s * 0.44, s * 0.34);
      ctx.lineTo(-s * 0.20, s * 0.26);
      ctx.moveTo(s * 0.20, s * 0.04);
      ctx.lineTo(s * 0.44, s * 0.34);
      ctx.lineTo(s * 0.20, s * 0.26);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-s * 0.09, s * 0.30);
      ctx.lineTo(-s * 0.06, s * 0.46);
      ctx.moveTo(s * 0.09, s * 0.30);
      ctx.lineTo(s * 0.06, s * 0.46);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  function s6gSafeRight(x) {
    return (typeof qSafeRight === 'function') ? qSafeRight(x) : x;
  }

  function s6gIcon(fn, x, y, s, color, alpha, ratio) {
    if (!fn || alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = Math.min(2.8, Math.max(1.1, s * (ratio || 0.14)));
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    fn(ctx, x, y, s, alpha);
    ctx.restore();
  }

  function s6gReset(st) {
    var i;
    st.step = 0; st.ms = 0;
    st.baseA = 1; st.kindsA = 0; st.gridA = 0; st.closeA = 0;
    st.cur = -1; st.tan = 0;
    for (i = 0; i < 6; i++) st.dot[i] = 0;
    for (i = 0; i < 5; i++) { st.typeOn[i] = 0; st.typeLit[i] = 1; }
    for (i = 0; i < 24; i++) { st.ex[i] = 0; st.exLit[i] = 1; }
  }

  function s6gTypeSet(st, k, since) {
    st.typeOn[k] = clamp(since / 240, 0, 1);
    st.typeLit[k] = 1 - clamp((since - 280) / 700, 0, 1);
  }

  function s6gRecapGeo() {
    var narrow = W < 620;
    return {
      narrow: narrow,
      x0: W * (narrow ? 0.06 : 0.08),
      x1: W * (narrow ? 0.94 : 0.92),
      yb: H * (narrow ? 0.64 : 0.70),
      amp: H * (narrow ? 0.30 : 0.40)
    };
  }

  function s6gRecapPt(u, g) {
    return [lerp(g.x0, g.x1, u), g.yb - g.amp * (0.30 * u + 0.70 * u * u)];
  }

  function s6gDrawRecap(data, st, a) {
    if (a <= 0.01) return;
    var g = s6gRecapGeo();
    var f = fx();
    var pts = [], i;
    for (i = 0; i <= 72; i++) pts.push(s6gRecapPt(i / 72, g));
    inkPts(pts, { color: C.ink, width: Math.max(1.7, 2.0 * f), jitter: 0.16, seed: 901, alpha: a });

    var rad = clamp(H * (g.narrow ? 0.058 : 0.052), 8.5, 30);
    /* 固定論理座標系での共通サイズ（軸ラベル相当18px） */
    var fs = fsAxis();
    var span = (g.x1 - g.x0) * 0.158;
    for (i = 0; i < 6; i++) {
      var item = data.recap[i];
      if (!item) continue;
      var p = s6gRecapPt(0.10 + i * 0.158, g);
      var on = clamp(st.dot[i] || 0, 0, 1);
      var cur = (st.cur === i);
      var col = cur ? C.verm : (on > 0.02 ? C.ink : C.light);
      var ia = on > 0.02 ? 1 : 0.5;

      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = '#FBF9F2';
      ctx.beginPath();
      ctx.arc(p[0], p[1], rad, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = cur ? 'rgba(217,78,65,.5)' : 'rgba(34,34,34,.14)';
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.restore();
      if (cur) {
        ctx.save();
        ctx.globalAlpha = a * 0.16;
        ctx.fillStyle = C.verm;
        ctx.beginPath();
        ctx.arc(p[0], p[1], rad * 1.16, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      s6gIcon(item.draw, p[0], p[1], rad * 0.70, col, a * ia, 0.14);
      /* ラベル（狭幅では lines があれば2行に分ける） */
      var labLines = (g.narrow && item.lines) ? item.lines : [item.label];
      var lfs = fs;
      var lgap = lfs * 1.18;
      for (var li = 0; li < labLines.length; li++) {
        text(labLines[li], p[0], p[1] + rad + lfs * 0.95 + lgap * li, {
          size: lfs, color: col, alpha: a * (on > 0.02 ? 0.95 : 0.55), maxWidth: span * 1.35
        });
      }
    }
  }

  function s6gCardBody(data, i, x, y, w, h, color, alpha) {
    if (alpha <= 0.01) return;
    var f = fx();
    var it = data.types[i];
    if (!it) return;
    if (W < 560) {
      var box = Math.min(h * 0.58, w * 0.24);
      s6gIcon(it.draw, x + w * 0.06 + box / 2, y + h / 2, box * 0.5, color, alpha, 0.13);
      var tx = x + w * 0.06 + box + w * 0.05;
      var tw = Math.max(20, w - (tx - x) - w * 0.03);
      text(it.title, tx, y + h * 0.37, {
        size: fsNote(), align: 'left', color: color, alpha: alpha, maxWidth: tw
      });
      text(it.sub, tx, y + h * 0.72, {
        size: fsAxis(), align: 'left', color: color, alpha: alpha * 0.88, maxWidth: tw
      });
    } else {
      var box2 = Math.min(w * 0.62, h * 0.42);
      s6gIcon(it.draw, x + w / 2, y + h * 0.29, box2 * 0.5, color, alpha, 0.13);
      text(it.title, x + w / 2, y + h * 0.60, {
        size: fsValue(), color: color, alpha: alpha, maxWidth: w * 0.92
      });
      text(it.sub, x + w / 2, y + h * 0.84, {
        size: fsNote(), color: color, alpha: alpha * 0.86, maxWidth: w * 0.92
      });
    }
  }

  function s6gDrawCards(data, st, a) {
    if (a <= 0.01) return;
    var f = fx();
    var mobile = W < 560;
    var cols = mobile ? 2 : 5, rows = mobile ? 3 : 1;
    var gapX = W * (mobile ? 0.03 : 0.018);
    var gapY = H * (mobile ? 0.05 : 0);
    var areaW = W * (mobile ? 0.90 : 0.92);
    var areaH = H * (mobile ? 0.74 : 0.56);
    var cardW = (areaW - gapX * (cols - 1)) / cols;
    var cardH = mobile ? (areaH - gapY * (rows - 1)) / rows : areaH;
    var y0 = H * (mobile ? 0.12 : 0.24);
    var i;

    if (!mobile && data.kindsTitle) {
      text(data.kindsTitle, W / 2, H * 0.13, {
        size: fsTitle(), color: C.ink, alpha: a * 0.62, weight: 700,
        maxWidth: W * 0.92
      });
    }

    for (i = 0; i < 5; i++) {
      var row = Math.floor(i / cols);
      var inRow = Math.min(cols, 5 - row * cols);
      var rowW = cardW * inRow + gapX * (inRow - 1);
      var cx = (W - rowW) / 2 + (i % cols) * (cardW + gapX);
      var cy = y0 + row * (cardH + gapY);
      var on = st.typeOn[i] || 0;
      var lit = (on > 0) ? (st.typeLit[i] == null ? 0 : st.typeLit[i]) : 0;

      ctx.save();
      ctx.globalAlpha = a * (0.34 + 0.66 * on);
      ctx.fillStyle = '#FBF9F2';
      roundRectPath(cx, cy, cardW, cardH, Math.min(8, cardH * 0.16));
      ctx.fill();
      ctx.strokeStyle = (on > 0 && lit > 0.25) ? 'rgba(217,78,65,.5)' : 'rgba(34,34,34,.13)';
      ctx.lineWidth = Math.max(1, 1.05 * f);
      ctx.stroke();
      ctx.restore();

      if (on < 0.999) s6gCardBody(data, i, cx, cy, cardW, cardH, C.light, a * 0.40 * (1 - on));
      if (on > 0.001) {
        if (lit > 0.02) s6gCardBody(data, i, cx, cy, cardW, cardH, C.verm, a * on * lit);
        if (lit < 0.98) s6gCardBody(data, i, cx, cy, cardW, cardH, C.ink, a * on * (1 - lit));
      }
    }
  }

  function s6gGridGeo(data) {
    var f = fx();
    var mobile = W < 560;
    var cols = mobile ? 4 : 6, rows = mobile ? 6 : 4;
    /* 見出しは固定論理座標系での共通サイズ（主要数値相当23px） */
    var hfs = fsValue();
    var lines = (W < 350 && data.headingLines) ? data.headingLines : [data.heading];
    var hLH = hfs * 1.45;
    var headTop = H * 0.045;
    var gy0 = headTop + hLH * lines.length + Math.max(2, H * 0.014);
    /* 狭幅は右下の再生ボタンに掛からないよう、グリッドの右端を手前で止める */
    var gx0 = mobile ? Math.max(4, W * 0.02) : W * 0.05;
    var gAreaW = mobile
      ? Math.max(W * 0.55, Math.min(W - gx0 - 58, s6gSafeRight(W) - gx0))
      : W * 0.90;
    return {
      mobile: mobile, cols: cols, rows: rows, lines: lines,
      hfs: hfs, hLH: hLH, headTop: headTop,
      hcx: mobile ? (gx0 + gAreaW / 2) : W / 2,
      gx0: gx0, gy0: gy0,
      /* 狭すぎる（4列で1行に収まらない）ときは、アイコンの下にラベルを置く */
      stack: mobile && (gAreaW / cols) < 74,
      cw: gAreaW / cols,
      ch: Math.max(1, (H * 0.94 - gy0) / rows)
    };
  }

  function s6gDrawMany(data, st, a) {
    if (a <= 0.01) return;
    var f = fx();
    var L = s6gGridGeo(data);
    var hv;
    for (hv = 0; hv < L.lines.length; hv++) {
      text(L.lines[hv], L.hcx, L.headTop + L.hLH * (hv + 0.5), {
        size: L.hfs, weight: 700, color: C.ink, alpha: a, maxWidth: W * 0.92
      });
    }
    for (var i = 0; i < 24; i++) {
      var ap = st.ex[i] || 0;
      if (ap <= 0.01) continue;
      var it = data.examples[i];
      if (!it) continue;
      var lit = st.exLit[i] == null ? 0 : st.exLit[i];
      var cx = L.gx0 + (i % L.cols) * L.cw;
      var cy = L.gy0 + Math.floor(i / L.cols) * L.ch;
      var alpha = a * ap;
      if (L.stack) {
        /* 狭幅：アイコンの下にラベル（1列の幅が足りないとき） */
        var boxS = Math.min(L.ch * 0.36, 17);
        /* 共通サイズへ引き上げ、下のラベルとは間隔を空けて重なりを防ぐ */
        var lszS = fsAxis();
        var icyS = cy + L.ch * 0.37;
        if (lit > 0.02) s6gIcon(it.draw, cx + L.cw / 2, icyS, boxS * 0.5, C.verm, alpha * lit, 0.11);
        if (lit < 0.98) s6gIcon(it.draw, cx + L.cw / 2, icyS, boxS * 0.5, C.ink, alpha * (1 - lit), 0.11);
        /* ラベルは1回だけ描く（強調は色の切替で表し、二重描画による重なりを防ぐ） */
        text(it.label, cx + L.cw / 2, cy + L.ch * 0.76, { size: lszS, color: lit >= 0.5 ? C.verm : C.ink, alpha: alpha, maxWidth: L.cw - 2 });
      } else if (L.mobile) {
        var lsz = fsAxis();
        var box = Math.min(L.ch * 0.42, L.cw * 0.24, 17);
        ctx.save();
        ctx.font = '600 ' + lsz + 'px ' + FONT;
        var lw = Math.min(ctx.measureText(it.label).width, L.cw - box - 6);
        ctx.restore();
        var gw = box + 4 + lw;
        var sx = cx + Math.max(0, (L.cw - gw) / 2);
        var icy = cy + L.ch / 2;
        var tx = sx + box + 4;
        if (lit > 0.02) s6gIcon(it.draw, sx + box / 2, icy, box * 0.5, C.verm, alpha * lit, 0.11);
        if (lit < 0.98) s6gIcon(it.draw, sx + box / 2, icy, box * 0.5, C.ink, alpha * (1 - lit), 0.11);
        /* ラベルは1回だけ描く（強調は色の切替で表し、二重描画による重なりを防ぐ） */
        text(it.label, tx, icy + 0.5, { size: lsz, align: 'left', color: lit >= 0.5 ? C.verm : C.ink, alpha: alpha, maxWidth: lw + 1 });
      } else {
        /* アイコンとラベルの間隔を広げ、ラベル幅はセル内に収めて隣のタイルへの重なりを防ぐ */
        var box2 = Math.min(L.cw * 0.56, L.ch * 0.42);
        var icy2 = cy + L.ch * 0.34;
        var lsz2 = fsAxis();
        if (lit > 0.02) s6gIcon(it.draw, cx + L.cw / 2, icy2, box2 * 0.5, C.verm, alpha * lit, 0.11);
        if (lit < 0.98) s6gIcon(it.draw, cx + L.cw / 2, icy2, box2 * 0.5, C.ink, alpha * (1 - lit), 0.11);
        /* ラベルは1回だけ描く（強調は色の切替で表し、同一位置への二重描画による重なり検出を防ぐ） */
        text(it.label, cx + L.cw / 2, cy + L.ch * 0.74, { size: lsz2, color: lit >= 0.5 ? C.verm : C.ink, alpha: alpha, maxWidth: L.cw * 0.9 });
      }
    }
  }

  function drawScene6Generic(data, st, a) {
    if (!data || !st || a <= 0.01) return;
    if (st.baseA > 0.01) s6gDrawRecap(data, st, a * st.baseA);
    if (st.kindsA > 0.01) s6gDrawCards(data, st, a * st.kindsA);
    if (st.gridA > 0.01) s6gDrawMany(data, st, a * st.gridA);
    if (st.closeA > 0.01 && data.close) data.close(ctx, W, H, a * st.closeA, st);
  }

  function s6gEnter(data, st, step) {
    s6gReset(st);
    st.step = step; st.ms = 0;
    var i;
    if (step === 0) {
      st.baseA = 1;
    } else if (step === 1) {
      st.baseA = 0; st.kindsA = 1;
    } else if (step === 2) {
      st.baseA = 0; st.kindsA = 1;
      for (i = 0; i < 3; i++) { st.typeOn[i] = 1; st.typeLit[i] = 0; }
    } else if (step === 3) {
      st.baseA = 0; st.kindsA = 1;
      for (i = 0; i < 5; i++) { st.typeOn[i] = 1; st.typeLit[i] = 0; }
    } else {
      /* close：tick(0) と同じ「グリッドが満ちた」見え方から始める */
      st.baseA = 0; st.kindsA = 0; st.gridA = 1; st.closeA = 0;
      for (i = 0; i < 24; i++) { st.ex[i] = 1; st.exLit[i] = 0; }
    }
  }

  function s6gTick(data, st, step, ms) {
    ms = ms == null ? 0 : ms;
    var T = data.t || {};
    var recapT = T.recap || [], k1T = T.k1 || [], k2T = T.k2 || [], exT = T.ex || [];
    st.step = step; st.ms = ms;
    var t = ms, i, since;
    if (step === 0) {
      st.baseA = 1; st.kindsA = 0; st.gridA = 0; st.closeA = 0;
      st.cur = -1;
      for (i = 0; i < 6; i++) {
        since = t - (recapT[i] == null ? 0 : recapT[i]);
        st.dot[i] = clamp(since / 300, 0, 1);
        if (since >= 0) st.cur = i;
      }
      /* 最後の円も、灯り終えたら墨へ戻す（朱のまま残さない） */
      var lastCue = recapT[5] == null ? 0 : recapT[5];
      if (t - lastCue > 1400) st.cur = -1;
    } else if (step === 1) {
      st.baseA = 0; st.kindsA = 1; st.gridA = 0; st.closeA = 0;
      for (i = 0; i < 5; i++) { st.typeOn[i] = 0; st.typeLit[i] = 1; }
      for (i = 0; i < 3; i++) s6gTypeSet(st, i, t - (k1T[i] == null ? 0 : k1T[i]));
    } else if (step === 2) {
      st.baseA = 0; st.kindsA = 1; st.gridA = 0; st.closeA = 0;
      for (i = 0; i < 3; i++) { st.typeOn[i] = 1; st.typeLit[i] = 0; }
      for (i = 3; i < 5; i++) s6gTypeSet(st, i, t - (k2T[i - 3] == null ? 0 : k2T[i - 3]));
    } else if (step === 3) {
      st.baseA = 0; st.closeA = 0;
      var cf3 = easeInOutCubic(clamp((t - 3500) / 650, 0, 1));
      st.kindsA = 1 - cf3;
      st.gridA = cf3;
      for (i = 0; i < 5; i++) { st.typeOn[i] = 1; st.typeLit[i] = 0; }
      for (i = 0; i < 24; i++) {
        since = t - (exT[i] == null ? 0 : exT[i]);
        st.ex[i] = clamp(since / 220, 0, 1);
        /* 各項目はキュー+0.4秒まで朱を保ち、そこから墨へ戻す（次の項目までに消える） */
        st.exLit[i] = 1 - clamp((since - 420) / 620, 0, 1);
      }
    } else {
      st.baseA = 0; st.kindsA = 0;
      var cf4 = easeInOutCubic(clamp(t / 650, 0, 1));
      st.gridA = 1 - cf4;
      st.closeA = cf4;
      for (i = 0; i < 24; i++) { st.ex[i] = 1; st.exLit[i] = 0; }
      st.tan = clamp((t - 1500) / 1300, 0, 1);
    }
  }
