/* ================================================================== */
/* 単元17（標準版）「行列とネットワーク」                               */
/*   src/units/std-17-matnet.js                                        */
/*   台本正本: docs/app14-scripts/17-行列とネットワーク.md              */
/*   厳密版 matnet.js とは完全に分離（S.mns* / mns1-* / mns_mat・mns_pr） */
/*   build.mjs が template.html の IIFE 内へ結合する独立した断片。        */
/* ================================================================== */
(function () {
  'use strict';

  var MNS_TAU = Math.PI * 2;
  var MNS_GREEN = '#2E7D52';
  var MNS_AMBER = '#B97A14';

  /* 音声の想定尺（台本の約秒 ×1000。後続で generate-tts.py が実測長を同期） */
  var STD_AUDIO_MS = {
    /*__AUTO_AUDIO_MS__*/
    'mns1-hook': 30840,
    'mns1-grid': 27750,
    'mns1-scale': 40380,
    'mns1-rot': 32670,
    'mns1-play': 16070,
    'mns2-compose': 39540,
    'mns3-search-q': 32040,
    'mns3-link-table': 28140,
    'mns3-pr': 48060,
    'mns3-play': 10150,
    'mns4-ai': 42144,
    'mns4-learn': 25400,
    'mns4-gpu': 32750,
    'mns5-wrap': 28590,
  };

  /* ------------------------------------------------------------------ */
  /* 小道具（1280 で 軸11px・主要14px・見出し16px 以上、狭幅は1行見出し）  */
  /* ------------------------------------------------------------------ */
  function mnsAxis() { return fsAxis(); }
  function mnsNote() { return fsNote(); }
  function mnsVal() { return fsValue(); }
  function mnsTitle() { return fsTitle(); }
  function mnsLW() { return Math.max(1.3, 1.45 * fx()); }
  function mnsCue(p, a, b) { return clamp((p - a) / ((b - a) || 1), 0, 1); }
  function mnsRnd(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function mnsEase(p, a, b) { return easeInOutCubic(mnsCue(p, a, b)); }
  function mnsRight() { return W - (W < 620 ? 54 : 58); }
  function mnsFmt(v) {
    if (!isFinite(v)) return '0';
    var r = Math.round(v * 10) / 10;
    if (Math.abs(r - Math.round(r)) < 1e-9) return String(Math.round(r));
    return r.toFixed(1);
  }
  function mnsPct(v) { return Math.round((isFinite(v) ? v : 0) * 100) + '%'; }
  function mnsDot(x, y, r, color, a) {
    if (a <= 0.01 || !isFinite(x) || !isFinite(y)) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, Math.max(1.1, r), 0, MNS_TAU);
    ctx.fill();
    ctx.restore();
  }
  function mnsDash(x1, y1, x2, y2, color, a, wdt) {
    if (a <= 0.01) return;
    var dx = x2 - x1, dy = y2 - y1;
    var len = Math.sqrt(dx * dx + dy * dy);
    if (!(len > 0.5)) return;
    var ux = dx / len, uy = dy / len;
    var dash = 6, gap = 5, d = 0, i;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = color;
    ctx.lineWidth = wdt || Math.max(1, 1.1 * fx());
    ctx.beginPath();
    for (i = 0; d < len; i++) {
      var s0 = d, s1 = Math.min(len, d + dash);
      ctx.moveTo(x1 + ux * s0, y1 + uy * s0);
      ctx.lineTo(x1 + ux * s1, y1 + uy * s1);
      d += dash + gap;
    }
    ctx.stroke();
    ctx.restore();
  }
  function mnsTag(x, y, str, color, a, align) {
    if (a <= 0.01) return;
    var s = mnsAxis();
    ctx.save();
    ctx.font = '700 ' + s + 'px ' + FONT;
    var tw = ctx.measureText(str).width;
    ctx.restore();
    var pad = 6, bw = tw + pad * 2, bh = s * 1.7;
    var bx = align === 'left' ? x : (align === 'right' ? x - bw : x - bw / 2);
    bx = clamp(bx, 2, Math.max(2, W - bw - 2));
    var by = clamp(y - bh / 2, 2, Math.max(2, H - bh - 2));
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(247,244,236,0.92)';
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(1, 1.1 * fx());
    roundRectPath(bx, by, bw, bh, Math.min(6, bh * 0.3));
    ctx.fill();
    ctx.globalAlpha = a;
    ctx.stroke();
    ctx.restore();
    text(str, bx + bw / 2, by + bh / 2 + 1, {
      size: s, weight: 700, color: color, alpha: a, maxWidth: bw * 0.96
    });
  }
  /* 見出し：狭幅でも必ず1行（12px）。右上の全画面ボタンは避ける */
  function mnsHead(txt, alpha, yTop) {
    var y = yTop == null ? H * 0.05 : yTop;
    if (alpha <= 0.01) return y + mnsTitle() * 1.45;
    var s = W < 620 ? 12 : mnsTitle();
    text(txt, W / 2, y + s * 0.7, {
      size: s, weight: 700, alpha: alpha, maxWidth: W * 0.94
    });
    return y + s * 1.45;
  }
  function mnsCaption(lines, alpha, color) {
    if (alpha <= 0.01) return;
    var arr = typeof lines === 'string' ? [lines] : lines;
    var s = mnsVal(), i;
    for (i = 0; i < arr.length; i++) {
      text(arr[i], W / 2, H * (0.905 + i * 0.045), {
        size: s, weight: 700, color: color || C.ink, alpha: alpha, maxWidth: W * 0.94
      });
    }
  }
  function mnsBrackets(cx, cy, w, h, alpha, color, seed) {
    var bk = Math.max(3.5, Math.min(w, h) * 0.16);
    var lw = Math.max(1.2, 1.45 * fx());
    var x0 = cx - w / 2, x1 = cx + w / 2, y0 = cy - h / 2, y1 = cy + h / 2;
    inkPts([[x0 + bk, y0], [x0, y0], [x0, y1], [x0 + bk, y1]], {
      color: color || C.ink, width: lw, jitter: 0.15, seed: seed || 1301, alpha: alpha
    });
    inkPts([[x1 - bk, y0], [x1, y0], [x1, y1], [x1 - bk, y1]], {
      color: color || C.ink, width: lw, jitter: 0.15, seed: (seed || 1301) + 1, alpha: alpha
    });
  }
  /* 2×2 行列カード：左列＝青枠、右列＝赤枠（vals=[[a,b],[c,d]]、文字列可） */
  function mnsMatCard(cx, cy, w, h, vals, alpha, opt) {
    opt = opt || {};
    if (alpha <= 0.01) return;
    var cw = w / 2, ch = h / 2;
    var fsz = opt.size || Math.max(mnsVal(), Math.min(ch * 0.52, cw * 0.42));
    var c, r;
    /* 列の色枠（opt.colAlpha 指定時は列ごとに表示タイミングを分ける） */
    var cols = [C.indigo, C.verm];
    var lw = Math.max(1.2, 1.5 * fx());
    for (c = 0; c < 2; c++) {
      if (opt.noColFrame) continue;
      if (opt.colAlpha && opt.colAlpha[c] <= 0.01) continue;
      ctx.save();
      ctx.globalAlpha = (opt.colAlpha ? opt.colAlpha[c] : alpha) * 0.85;
      ctx.strokeStyle = cols[c];
      ctx.lineWidth = lw;
      roundRectPath(cx - w / 2 + c * cw + 3, cy - h / 2 + 3, cw - 6, h - 6, 7);
      ctx.stroke();
      ctx.restore();
    }
    mnsBrackets(cx, cy, w, h, alpha, C.ink, opt.seed || 1701);
    /* セル中心へ描く */
    for (r = 0; r < 2; r++) {
      for (c = 0; c < 2; c++) {
        text(String(vals[r][c]), cx + (c - 0.5) * cw, cy + (r - 0.5) * ch, {
          size: fsz, weight: 700, color: opt.noColFrame ? C.ink : cols[c],
          alpha: opt.colAlpha ? opt.colAlpha[c] : alpha, maxWidth: cw * 0.92
        });
      }
    }
    if (opt.labels) {
      /* ラベルはカード幅いっぱいに縦積みし、横圧縮せずに収める */
      var ls = mnsAxis();
      text(opt.labels[0], cx, cy + h / 2 + ls * 1.15, {
        size: ls, weight: 700, color: C.indigo,
        alpha: opt.colAlpha ? opt.colAlpha[0] : alpha, maxWidth: w * 0.98
      });
      text(opt.labels[1], cx, cy + h / 2 + ls * 2.7, {
        size: ls, weight: 700, color: C.verm,
        alpha: opt.colAlpha ? opt.colAlpha[1] : alpha, maxWidth: w * 0.98
      });
    }
  }
  /* N×N の表（4×4 配り方表など）。vals は文字列2次元 */
  function mnsMatrixN(cx, cy, cell, vals, alpha, opt) {
    opt = opt || {};
    if (alpha <= 0.01) return 0;
    var n = vals.length;
    var w = cell * n, h = cell * n;
    var fsz = opt.size || Math.max(mnsAxis(), Math.min(mnsVal(), cell * 0.42));
    mnsBrackets(cx, cy, w, h, alpha, C.ink, opt.seed || 1801);
    var r, c;
    for (r = 0; r < n; r++) {
      for (c = 0; c < n; c++) {
        var col = C.ink;
        if (opt.hi) col = opt.hi(r, c, vals[r][c]) || col;
        if (opt.cellVisible && !opt.cellVisible(r, c)) continue;
        text(String(vals[r][c]), cx + (c - (n - 1) / 2) * cell, cy + (r - (n - 1) / 2) * cell, {
          size: fsz, weight: 700, color: col, alpha: alpha, maxWidth: cell * 0.98
        });
      }
    }
    return h;
  }
  function mnsTP(M, x, y, g) {
    return [g.ox + (M[0] * x + M[1] * y) * g.unit,
      g.oy - (M[2] * x + M[3] * y) * g.unit];
  }
  function mnsGridDraw(g, M, alpha, lim) {
    if (alpha <= 0.01) return;
    var box = g.box;
    var lw = Math.max(1, 1.1 * fx());
    ctx.save();
    ctx.beginPath();
    ctx.rect(box.x0, box.y0, box.x1 - box.x0, box.y1 - box.y0);
    ctx.clip();
    var i, p0, p1;
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = 'rgba(43,91,132,0.34)';
    ctx.lineWidth = lw;
    ctx.beginPath();
    for (i = -lim; i <= lim; i++) {
      p0 = mnsTP(M, i, -lim, g); p1 = mnsTP(M, i, lim, g);
      ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]);
      p0 = mnsTP(M, -lim, i, g); p1 = mnsTP(M, lim, i, g);
      ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]);
    }
    ctx.stroke();
    /* 数軸（変形後の x軸・y軸） */
    ctx.strokeStyle = 'rgba(34,34,34,0.55)';
    ctx.lineWidth = Math.max(1.2, 1.4 * fx());
    ctx.beginPath();
    p0 = mnsTP(M, -lim, 0, g); p1 = mnsTP(M, lim, 0, g);
    ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]);
    p0 = mnsTP(M, 0, -lim, g); p1 = mnsTP(M, 0, lim, g);
    ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]);
    ctx.stroke();
    ctx.restore();
  }
  function mnsPoly(pts, M, g, alpha, fill, strokeColor, close) {
    if (alpha <= 0.01) return;
    var i, p, path = [];
    for (i = 0; i < pts.length; i++) path.push(mnsTP(M, pts[i][0], pts[i][1], g));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    for (i = 0; i < path.length; i++) {
      p = path[i];
      if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]);
    }
    if (close) ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    ctx.restore();
    var line = path.slice(0);
    if (close && line.length) line.push(line[0]);
    inkPts(line, {
      color: strokeColor || C.ink, width: Math.max(1.2, 1.5 * fx()),
      jitter: 0.22, seed: 1901, alpha: alpha
    });
  }
  /* 家（非対称の目印つき）：胴体・屋根・ドア・窓・旗 */
  function mnsHouseDraw(g, M, alpha, opt) {
    opt = opt || {};
    var vermFill = 'rgba(217,78,65,0.13)';
    mnsPoly([[-1.45, -1.5], [1.45, -1.5], [1.45, 0.55], [-1.45, 0.55]], M, g, alpha, 'rgba(43,91,132,0.08)', C.ink, true);
    mnsPoly([[-1.85, 0.55], [0, 1.95], [1.85, 0.55]], M, g, alpha, vermFill, C.ink, true);
    /* ドア（右下・非対称） */
    mnsPoly([[0.55, -1.5], [1.15, -1.5], [1.15, -0.35], [0.55, -0.35]], M, g, alpha, 'rgba(34,34,34,0.18)', C.ink, true);
    /* 窓（左） */
    mnsPoly([[-1.1, -0.75], [-0.45, -0.75], [-0.45, -0.1], [-1.1, -0.1]], M, g, alpha, 'rgba(217,78,65,0.20)', C.ink, true);
    /* 屋根の旗（左右が分かる非対称マーク） */
    var fy = 1.95;
    mnsPoly([[0, fy], [0, fy + 0.75]], M, g, alpha, null, C.ink, false);
    mnsPoly([[0, fy + 0.75], [0.85, fy + 0.55], [0, fy + 0.35]], M, g, alpha, 'rgba(217,78,65,0.55)', C.verm, true);
    if (opt.eye) {
      var ep = mnsTP(M, opt.eye[0], opt.eye[1], g);
      mnsDot(ep[0], ep[1], Math.max(3, g.unit * 0.09), C.ink, alpha);
    }
  }
  function mnsAxisTicks(g, M, alpha, lim) {
    if (alpha <= 0.01) return;
    var s = mnsAxis(), i, p;
    for (i = -lim; i <= lim; i++) {
      if (i === 0) continue;
      p = mnsTP(M, i, 0, g);
      mnsDot(p[0], p[1], Math.max(1.6, g.unit * 0.035), C.ink, alpha * 0.7);
      text(String(i), p[0], p[1] + s * 1.15, { size: s, color: C.light, alpha: alpha * 0.95, maxWidth: g.unit * 0.9 });
      p = mnsTP(M, 0, i, g);
      mnsDot(p[0], p[1], Math.max(1.6, g.unit * 0.035), C.ink, alpha * 0.7);
      text(String(i), p[0] - s * 0.85, p[1], { size: s, color: C.light, alpha: alpha * 0.95, maxWidth: g.unit * 0.9 });
    }
    text('0', g.ox - s * 0.7, g.oy + s * 1.05, { size: s, color: C.light, alpha: alpha });
  }
  function mnsBasisArrows(g, va, vb, alpha, lwScale) {
    if (alpha <= 0.01) return;
    var lw = Math.max(1.8, 2.4 * fx()) * (lwScale || 1);
    var pa = [g.ox + va[0] * g.unit, g.oy - va[1] * g.unit];
    var pb = [g.ox + vb[0] * g.unit, g.oy - vb[1] * g.unit];
    lineWithArrow(g.ox, g.oy, pa[0], pa[1], C.indigo, lw, alpha);
    lineWithArrow(g.ox, g.oy, pb[0], pb[1], C.verm, lw, alpha);
    mnsDot(g.ox, g.oy, Math.max(2.4, g.unit * 0.06), C.ink, alpha);
  }
  function mnsGhostBasis(g, alpha) {
    if (alpha <= 0.01) return;
    var pa = [g.ox + g.unit, g.oy];
    var pb = [g.ox, g.oy - g.unit];
    mnsDash(g.ox, g.oy, pa[0], pa[1], C.indigo, alpha * 0.55, 1.2);
    mnsDash(g.ox, g.oy, pb[0], pb[1], C.verm, alpha * 0.55, 1.2);
    mnsDot(pa[0], pa[1], Math.max(2, g.unit * 0.045), C.indigo, alpha * 0.6);
    mnsDot(pb[0], pb[1], Math.max(2, g.unit * 0.045), C.verm, alpha * 0.6);
  }
  function mnsCubePts(cx, cy, s, ry, rx) {
    var pts = [], i;
    for (i = 0; i < 8; i++) {
      var x = (i & 1) ? 1 : -1, y = (i & 2) ? 1 : -1, z = (i & 4) ? 1 : -1;
      var x1 = x * Math.cos(ry) + z * Math.sin(ry);
      var z1 = -x * Math.sin(ry) + z * Math.cos(ry);
      var y2 = y * Math.cos(rx) - z1 * Math.sin(rx);
      pts.push([cx + x1 * s, cy + y2 * s]);
    }
    return pts;
  }
  var MNS_CUBE_EDGES = [[0, 1], [1, 3], [3, 2], [2, 0], [4, 5], [5, 7], [7, 6], [6, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
  function mnsCubeDraw(cx, cy, s, ry, rx, alpha, dotEvery) {
    if (alpha <= 0.01) return;
    var pts = mnsCubePts(cx, cy, s, ry, rx), i, a, b, t;
    ctx.save();
    ctx.globalAlpha = alpha * 0.85;
    ctx.strokeStyle = C.indigo;
    ctx.lineWidth = Math.max(1.2, 1.5 * fx());
    ctx.beginPath();
    for (i = 0; i < MNS_CUBE_EDGES.length; i++) {
      a = pts[MNS_CUBE_EDGES[i][0]]; b = pts[MNS_CUBE_EDGES[i][1]];
      ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]);
    }
    ctx.stroke();
    ctx.restore();
    for (i = 0; i < pts.length; i++) mnsDot(pts[i][0], pts[i][1], Math.max(2, s * 0.07), C.verm, alpha);
    if (dotEvery) {
      for (i = 0; i < MNS_CUBE_EDGES.length; i++) {
        a = pts[MNS_CUBE_EDGES[i][0]]; b = pts[MNS_CUBE_EDGES[i][1]];
        for (t = 0.2; t < 0.95; t += 0.27) {
          mnsDot(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, Math.max(1.3, s * 0.04), C.indigo, alpha * 0.8);
        }
      }
    }
  }

  /* ================================================================== */
  /* 状態（mns 接頭辞）                                                  */
  /* ================================================================== */
  function mnsMatReset() {
    S.mnsMatT = [1, 0, 0, 1];
    S.mnsMatC = [1, 0, 0, 1];
    S.mnsMatFrom = [1, 0, 0, 1];
    S.mnsMatStart = 0;
    S.mnsMatDet = 1;
  }
  function mnsMatTarget() {
    if (!S.mnsMatT || S.mnsMatT.length !== 4) mnsMatReset();
    return S.mnsMatT;
  }
  function mnsMatCur() {
    if (!S.mnsMatC || S.mnsMatC.length !== 4) mnsMatReset();
    if (!S.mnsMatFrom || S.mnsMatFrom.length !== 4) S.mnsMatFrom = S.mnsMatC.slice(0);
    var now = 0;
    try { now = Date.now(); } catch (e) { now = 0; }
    var t = S.mnsMatStart ? clamp((now - S.mnsMatStart) / 480, 0, 1) : 1;
    var e2 = easeInOutCubic(t), i;
    for (i = 0; i < 4; i++) {
      var v = lerp(S.mnsMatFrom[i], S.mnsMatT[i], e2);
      S.mnsMatC[i] = isFinite(v) ? v : S.mnsMatT[i];
    }
    return S.mnsMatC;
  }
  function mnsMatSet(arr) {
    var cur = mnsMatTarget().slice(0);
    /* 現在の表示位置から滑らかに始め直す */
    if (S.mnsMatC && S.mnsMatC.length === 4) cur = S.mnsMatC.slice(0);
    var i, v;
    for (i = 0; i < 4; i++) {
      v = parseFloat(arr[i]);
      if (!isFinite(v)) v = 0;
      cur[i] = cur[i]; /* 現在地維持 */
      S.mnsMatT[i] = clamp(v, -2, 2);
    }
    S.mnsMatFrom = S.mnsMatC && S.mnsMatC.length === 4 ? S.mnsMatC.slice(0) : S.mnsMatT.slice(0);
    try { S.mnsMatStart = Date.now(); } catch (e) { S.mnsMatStart = 0; }
    S.mnsMatDet = S.mnsMatT[0] * S.mnsMatT[3] - S.mnsMatT[1] * S.mnsMatT[2];
    if (mnsPanelInputs) mnsPanelSyncInputs();
    mnsSyncReadout();
  }
  function mnsDetOf(M) { return M[0] * M[3] - M[1] * M[2]; }

  function mnsEnter(n) {
    var i;
    for (i = 1; i <= 5; i++) S['mns' + i + 'AT'] = (n === i) ? 1 : 0;
  }
  function mnsSceneEnter(n, step) {
    mnsEnter(n);
    S['mns' + n + 'Step'] = step;
    S['mns' + n + 'P'] = 0;
    if (!(n === 1 && step === 4)) mnsPanelHide();
    if (n === 1 && step === 4) { mnsMatReset(); mnsPanelHide(); }
    if (n === 3 && step === 3) S.mnsIter = 0;
  }
  function mnsSceneTick(n, step, p, ms, dur) {
    S['mns' + n + 'Step'] = step;
    var v;
    if (p != null && isFinite(p)) v = clamp(p, 0, 1);
    else v = clamp((ms || 0) / (dur || 9000), 0, 1);
    S['mns' + n + 'P'] = v;
  }
  function mnsResetAll() {
    var i;
    for (i = 1; i <= 5; i++) {
      S['mns' + i + 'A'] = 0; S['mns' + i + 'AT'] = 0;
      S['mns' + i + 'Step'] = 0; S['mns' + i + 'P'] = 0;
    }
    S.mnsIter = 0;
    mnsMatReset();
    mnsPanelHide();
  }
  function mnsResetStep(st) {
    var n = st ? (st.scene | 0) : 0, i;
    for (i = 1; i <= 5; i++) S['mns' + i + 'AT'] = (n === i) ? 1 : 0;
    S.mnsIter = 0;
    mnsMatReset();
    mnsPanelHide();
  }
  function mnsProg(n) {
    var v = S['mns' + n + 'P'];
    return (v == null || !isFinite(v)) ? 0 : clamp(v, 0, 1);
  }
  function mnsStepOf(n) { return S['mns' + n + 'Step'] | 0; }

  /* ================================================================== */
  /* Scene 1：たった4つの数字で方眼紙ごと動かす                          */
  /* ================================================================== */
  function mns1HookDraw(a, p) {
    var small = W < 560;
    var hb = mnsHead('3Dゲームの瞬きの裏側は？', a * 0.95, H * 0.04);
    var ry = p * Math.PI * 1.6, rx = 0.42;
    /* スマホも左右2カラム：左＝立方体、右＝カウンタ＋2×2行列（縦積み見切れ解消） */
    var cx = W * 0.25, cy = H * 0.54, s = Math.min(W * (small ? 0.13 : 0.11), H * 0.28);
    mnsCubeDraw(cx, cy, s, ry, rx, a, true);
    /* 点カウンタは「何万点も計算し直す」（S2）の発話に合わせ前倒し */
    var n = Math.round(10000 * mnsEase(p, 0.12, 0.34));
    var xs = W * 0.58, vs = small ? mnsVal() : mnsVal() * 1.25;
    text('点 ' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + ' 個', xs, H * 0.38, {
      size: vs, weight: 700, alpha: a, maxWidth: W * 0.40
    });
    text('× 毎秒 ' + Math.round(60 * mnsEase(p, 0.25, 0.8)) + ' 回', xs, H * 0.50, {
      size: vs, weight: 700, color: C.verm, alpha: a * mnsCue(p, 0.2, 0.5), maxWidth: W * 0.40
    });
    /* 行列カードは答え「行列」（S6）の発話まで待つ */
    var ma = a * mnsEase(p, 0.78, 0.92);
    if (ma > 0.01) {
      var mw = Math.min(W * 0.17, 150), mh = Math.min(H * 0.19, 92);
      mnsMatCard(xs, H * 0.76, mw, mh,
        [['1', '0'], ['0', '1']], ma, { noColFrame: true, size: mnsVal() });
      if (!small) {
        text('行列（数字の表）', xs, H * 0.76 + mh / 2 + mnsAxis() * 1.4, {
          size: mnsAxis(), weight: 700, color: C.indigo, alpha: ma, maxWidth: W * 0.3
        });
      }
    }
    if (!small) {
      text('1個ずつでは間に合わない！', xs, H * 0.63, {
        size: mnsNote(), color: C.light, alpha: a * mnsCue(p, 0.35, 0.65), maxWidth: W * 0.40
      });
    }
    void hb;
  }
  function mnsGridGeo(box) {
    return { ox: (box.x0 + box.x1) / 2 - (box.x1 - box.x0) * 0.06, oy: (box.y0 + box.y1) / 2 + (box.y1 - box.y0) * 0.10,
      unit: Math.min((box.x1 - box.x0) / 6.4, (box.y1 - box.y0) / 6.2), box: box };
  }
  function mnsVecLabel(v) {
    return '右へ ' + mnsFmt(v[0]) + '・上へ ' + mnsFmt(v[1]);
  }
  function mns1GridDraw(a, p) {
    var narrow = W < 620;
    var hb = mnsHead('方眼紙は2本の矢印で決まる', a * 0.95, H * 0.04);
    var box = narrow
      ? { x0: W * 0.05, x1: mnsRight(), y0: hb + H * 0.02, y1: H * 0.82 }
      : { x0: W * 0.20, x1: mnsRight(), y0: hb + H * 0.02, y1: H * 0.84 };
    if (!narrow) {
      text('方眼紙の上の絵', W * 0.11, hb + H * 0.10, {
        size: mnsVal(), weight: 700, alpha: a, maxWidth: W * 0.18
      });
      text('マス目は2本の矢印で決まる', W * 0.11, hb + H * 0.20, {
        size: mnsNote(), color: C.light, alpha: a * mnsCue(p, 0.2, 0.4), maxWidth: W * 0.18
      });
    }
    var g = mnsGridGeo(box);
    var M = [1, 0, 0, 1];
    var ga = a * mnsEase(p, 0.05, 0.35);
    mnsGridDraw(g, M, ga, 3);
    var ha = a * mnsEase(p, 0.2, 0.55);
    mnsHouseDraw(g, M, ha, { eye: [0.85, 1.15] });
    var ba = a * mnsEase(p, 0.35, 0.62);
    mnsBasisArrows(g, [1, 0], [0, 1], ba, 1.25);
    if (ba > 0.02) {
      var pa = [g.ox + g.unit, g.oy];
      var pb = [g.ox, g.oy - g.unit];
      /* 目盛り「1」と重ならないよう、タグを軸の外側へずらす */
      mnsTag(pa[0] + g.unit * 0.35, pa[1] + mnsAxis() * 2.6, '青（1, 0）右へ1', C.indigo, ba, 'left');
      mnsTag(pb[0] - g.unit * 0.35, pb[1] - mnsAxis() * 0.9, '赤（0, 1）上へ1', C.verm, ba, 'right');
    }
    /* 目 (2,3)：青2本＋赤3本の合字 */
    var ea = a * mnsEase(p, 0.55, 0.9);
    if (ea > 0.01) {
      var eye = [g.ox + 2 * g.unit, g.oy - 3 * g.unit];
      var i, q0, q1;
      for (i = 0; i < 2; i++) {
        q0 = [g.ox + i * g.unit, g.oy]; q1 = [g.ox + (i + 1) * g.unit, g.oy];
        lineWithArrow(q0[0], q0[1] - g.unit * 0.22, q1[0], q1[1] - g.unit * 0.22, C.indigo, Math.max(1.4, 1.7 * fx()), ea * 0.9);
      }
      for (i = 0; i < 3; i++) {
        q0 = [g.ox + 2 * g.unit, g.oy - i * g.unit]; q1 = [g.ox + 2 * g.unit, g.oy - (i + 1) * g.unit];
        lineWithArrow(q0[0] + g.unit * 0.22, q0[1], q1[0] + g.unit * 0.22, q1[1], C.verm, Math.max(1.4, 1.7 * fx()), ea * 0.9);
      }
      mnsDash(g.ox, g.oy, eye[0], eye[1], C.ink, ea * 0.5, 1.2);
      mnsDot(eye[0], eye[1], Math.max(3.4, g.unit * 0.09), C.ink, ea);
      mnsTag(eye[0] + g.unit * 0.3, eye[1] - mnsAxis() * 1.7, '目：右に2・上に3', C.ink, ea, 'left');
    }
    mnsAxisTicks(g, M, a * mnsCue(p, 0.3, 0.6), 3);
  }
  /* 拡大・回転の共通土台（左カード＋右方眼紙） */
  function mns1TransformDraw(a, p, mode) {
    var narrow = W < 620;
    var title = mode === 'scale' ? '左列は青、右列は赤の行き先' : '書き換えると90°回転！';
    var hb = mnsHead(title, a * 0.95, H * 0.04);
    /* 変形と列の出現は発話に合わせる：拡大は列を書くS3→伸びるS4、回転は左列S2→右列S3→回転S4 */
    var t = mode === 'scale' ? mnsEase(p, 0.56, 0.84) : mnsEase(p, 0.51, 0.76);
    var colA = mode === 'scale'
      ? [a * mnsCue(p, 0.36, 0.46), a * mnsCue(p, 0.46, 0.56)]
      : [a * mnsCue(p, 0.14, 0.30), a * mnsCue(p, 0.31, 0.49)];
    var vals, va, vb, M;
    if (mode === 'scale') {
      vals = [['2', '0'], ['0', '1']];
      va = [1 + t, 0];
      vb = [0, 1];
      M = [va[0], vb[0], va[1], vb[1]];
    } else {
      vals = [['0', '−1'], ['1', '0']];
      var th = t * Math.PI / 2;
      va = [Math.cos(th), Math.sin(th)];
      vb = [-Math.sin(th), Math.cos(th)];
      M = [va[0], vb[0], va[1], vb[1]];
    }
    var cardW = narrow ? W * 0.40 : Math.min(W * 0.26, 280);
    var cardH = narrow ? H * 0.30 : Math.min(H * 0.34, 150);
    var cardCx = narrow ? W * 0.22 : W * 0.155;
    var cardCy = hb + H * 0.16 + cardH / 2;
    /* カードの数値と下ラベルは列ごとに発話順で出現させる */
    var cardA = Math.max(colA[0], colA[1]);
    mnsMatCard(cardCx, cardCy, cardW, cardH, vals, cardA, {
      size: narrow ? mnsVal() : Math.max(mnsVal(), 20),
      colAlpha: colA,
      labels: narrow ? ['青：横の行き先', '赤：縦の行き先'] : ['青：横矢印の行き先', '赤：縦矢印の行き先']
    });
    var boxX0 = narrow ? W * 0.445 : W * 0.31;
    var box = { x0: boxX0, x1: mnsRight(), y0: hb + H * 0.02, y1: H * 0.84 };
    var g = mnsGridGeo(box);
    if (narrow) g.unit *= 0.8;
    var ga = a * mnsCue(p, 0.05, 0.25);
    mnsGridDraw(g, M, ga, 3);
    mnsHouseDraw(g, M, a * mnsCue(p, 0.15, 0.4), {});
    mnsGhostBasis(g, a * 0.9);
    var ba = a * mnsCue(p, 0.12, 0.3);
    mnsBasisArrows(g, va, vb, ba, 1.3);
    var pa = [g.ox + va[0] * g.unit, g.oy - va[1] * g.unit];
    var pb = [g.ox + vb[0] * g.unit, g.oy - vb[1] * g.unit];
    /* 行き先ガイドとタグも列ごとに分ける（左列＝青、右列＝赤の発話順） */
    var laL = colA[0], laR = colA[1];
    if (laL > 0.01 || laR > 0.01) {
      /* 先端への点線ガイド（軸方向） */
      if (laL > 0.01) {
        mnsDash(g.ox, pa[1], pa[0], pa[1], C.indigo, laL * 0.8, 1.4);
        mnsDash(pa[0], g.oy, pa[0], pa[1], C.indigo, laL * 0.8, 1.4);
        mnsDot(pa[0], pa[1], Math.max(3, g.unit * 0.07), C.indigo, laL);
      }
      if (laR > 0.01) {
        mnsDash(g.ox, pb[1], pb[0], pb[1], C.verm, laR * 0.8, 1.4);
        mnsDash(pb[0], g.oy, pb[0], pb[1], C.verm, laR * 0.8, 1.4);
        mnsDot(pb[0], pb[1], Math.max(3, g.unit * 0.07), C.verm, laR);
      }
      if (mode === 'scale') {
        /* 目盛りと重ならないようタグを軸から離す */
        mnsTag(clamp(pa[0], box.x0 + 62, box.x1 - 62), pa[1] + mnsAxis() * 2.7, '青：右へ 2・上へ 0', C.indigo, laL);
        mnsTag(clamp(pb[0], box.x0 + 62, box.x1 - 62), pb[1] - mnsAxis() * 2.3, '赤：右へ 0・上へ 1', C.verm, laR);
        text('1 → ' + mnsFmt(va[0]), pa[0] - g.unit * 0.15, pa[1] + mnsAxis() * 3.6, {
          size: mnsAxis(), weight: 700, color: C.indigo, alpha: laL, maxWidth: g.unit * 1.6
        });
      } else {
        /* 目盛り「1」と重ならないよう、青タグは縦軸の右側へ寄せる */
        mnsTag(clamp(pa[0] + g.unit * 0.45, box.x0 + 62, box.x1 - 62), pa[1] - mnsAxis() * 0.9, '青：右へ 0・上へ 1', C.indigo, laL, 'left');
        mnsTag(clamp(pb[0] - g.unit * 0.3, box.x0 + 62, box.x1 - 62), pb[1] - mnsAxis() * 1.9, '赤：左へ −1・上へ 0', C.verm, laR);
        /* 回転の弧（両列が出そろってから） */
        ctx.save();
        ctx.globalAlpha = laR * 0.55;
        ctx.strokeStyle = C.light;
        ctx.lineWidth = Math.max(1, 1.2 * fx());
        ctx.beginPath();
        ctx.arc(g.ox, g.oy, g.unit, -Math.PI / 2, 0, false);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(g.ox, g.oy, g.unit, Math.PI, Math.PI * 1.5, false);
        ctx.stroke();
        ctx.restore();
      }
    }
    mnsAxisTicks(g, [1, 0, 0, 1], a * 0.75, 2);
    if (mode === 'scale') {
      mnsCaption(narrow ? '青が伸びると方眼紙ぜんたい横2倍！' : '青い横矢印が伸びて、方眼紙ぜんたいが横に2倍！', a * mnsCue(p, 0.7, 0.95));
    } else {
      mnsCaption(narrow ? '2本の行き先＝変形レシピ！' : 'たった2本の矢印の行き先 ＝ 方眼紙ぜんたいの変形レシピ！', a * mnsCue(p, 0.7, 0.95));
    }
  }
  function mns1PlayDraw(a, p) {
    var narrow = W < 620;
    /* 体験ステップにいる間（waiting 前・シーク直後含む）は常時パネル表示を保証 */
    mnsPanelShow();
    var hb = mnsHead('4つの数字を直接打ち込もう', a * 0.95, H * (narrow ? 0.035 : 0.045));
    var M = mnsMatCur().slice(0);
    var T = mnsMatTarget();
    var det = detOfSafe(T);
    /* PC（W>=640）では scale/rot と同じ右側配置（左に絶対配置パネル） */
    var box = W >= 640
      ? { x0: W * 0.34, x1: mnsRight(), y0: hb + H * 0.02, y1: H * 0.80 }
      : (narrow
        ? { x0: W * 0.04, x1: W * 0.84, y0: hb + H * 0.015, y1: H * 0.80 }
        : { x0: W * 0.10, x1: W * 0.90, y0: hb + H * 0.02, y1: H * 0.78 });
    var g = mnsGridGeo(box);
    g.unit = Math.min(g.unit, (box.y1 - box.y0) / 5.6);
    mnsGridDraw(g, M, a, 3);
    mnsHouseDraw(g, M, a, {});
    mnsGhostBasis(g, a * 0.8);
    var va = [M[0], M[2]], vb = [M[1], M[3]];
    mnsBasisArrows(g, va, vb, a, 1.35);
    var pa = [g.ox + va[0] * g.unit, g.oy - va[1] * g.unit];
    var pb = [g.ox + vb[0] * g.unit, g.oy - vb[1] * g.unit];
    mnsDash(g.ox, pa[1], pa[0], pa[1], C.indigo, a * 0.85, 1.4);
    mnsDash(pa[0], g.oy, pa[0], pa[1], C.indigo, a * 0.85, 1.4);
    mnsDash(g.ox, pb[1], pb[0], pb[1], C.verm, a * 0.85, 1.4);
    mnsDash(pb[0], g.oy, pb[0], pb[1], C.verm, a * 0.85, 1.4);
    mnsDot(pa[0], pa[1], Math.max(3, g.unit * 0.07), C.indigo, a);
    mnsDot(pb[0], pb[1], Math.max(3, g.unit * 0.07), C.verm, a);
    mnsTag(clamp(pa[0], box.x0 + 40, box.x1 - 40), pa[1] - mnsAxis() * 1.9,
      '青：右へ ' + mnsFmt(T[0]) + '・上へ ' + mnsFmt(T[2]), C.indigo, a, narrow ? null : 'left');
    mnsTag(clamp(pb[0], box.x0 + 40, box.x1 - 40), pb[1] - mnsAxis() * 1.9,
      '赤：右へ ' + mnsFmt(T[1]) + '・上へ ' + mnsFmt(T[3]), C.verm, a, narrow ? null : 'left');
    mnsAxisTicks(g, [1, 0, 0, 1], a * 0.65, 2);
    /* 面積倍率（目標値ベースで mission と一致させる） */
    var detStr = mnsFmt(det);
    var badge = '', badgeCol = C.ink;
    if (Math.abs(det) < 0.01) { badge = 'ペチャンコ！'; badgeCol = C.verm; }
    else if (det < 0) { badge = '裏返った！'; badgeCol = C.verm; }
    var by = H * (narrow ? 0.865 : 0.845);
    text('面積倍率：' + detStr + ' 倍（a×d − b×c）' + (badge ? '　' + badge : ''), W / 2, by, {
      size: mnsVal(), weight: 700, color: badge ? badgeCol : C.ink, alpha: a, maxWidth: W * 0.94
    });
    if (badge) {
      /* バッジの枠を強調 */
      var s = mnsVal();
      ctx.save();
      ctx.globalAlpha = a * 0.9;
      ctx.strokeStyle = badgeCol;
      ctx.lineWidth = Math.max(1.2, 1.5 * fx());
      ctx.font = '700 ' + s + 'px ' + FONT;
      var tw = ctx.measureText('面積倍率：' + detStr + ' 倍（a×d − b×c）　' + badge).width;
      roundRectPath(W / 2 - tw / 2 - 8, by - s * 0.95, tw + 16, s * 1.9, 8);
      ctx.stroke();
      ctx.restore();
    }
    mnsSyncReadout();
  }
  function detOfSafe(M) {
    var v = M[0] * M[3] - M[1] * M[2];
    return isFinite(v) ? v : 0;
  }
  function mns1Draw(a) {
    if (a <= 0.01) { mnsPanelHide(); return; }
    var step = mnsStepOf(1), p = mnsProg(1);
    if (step !== 4) mnsPanelHide();
    if (step === 0) mns1HookDraw(a, p);
    else if (step === 1) mns1GridDraw(a, p);
    else if (step === 2) mns1TransformDraw(a, p, 'scale');
    else if (step === 3) mns1TransformDraw(a, p, 'rot');
    else mns1PlayDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 2：3D ゲームが毎秒60回なめらかに動くワケ（合体レシピ）        */
  /* ================================================================== */
  function mns2Draw(a) {
    if (a <= 0.01) return;
    var narrow = W < 620;
    var p = mnsProg(2);
    var hb = mnsHead('4枚の表を1枚に合体！', a * 0.95, H * 0.04);
    var labels = ['拡大の表', '回転の表', '移動の表', 'カメラの表'];
    var miniVals = [
      [['1.2', '0'], ['0', '1.2']],
      [['0.87', '−0.5'], ['0.5', '0.87']],
      [['1', '2'], ['0', '1']],
      [['1', '0'], ['0', '0.6']]
    ];
    var merge = mnsEase(p, 0.12, 0.55);
    var topY = hb + H * 0.06;
    var cardW = narrow ? W * 0.205 : Math.min(W * 0.155, 170);
    var cardH = narrow ? H * 0.20 : Math.min(H * 0.26, 120);
    var totalW = cardW * 4 + (narrow ? W * 0.045 : 34) * 3;
    var x0 = (W - totalW) / 2;
    var cy = topY + cardH / 2 + H * 0.04;
    var mergedCx = W / 2, mergedCy = cy;
    var i;
    for (i = 0; i < 4; i++) {
      var cx = lerp(x0 + cardW * (i + 0.5) + (narrow ? W * 0.045 : 34) * i, mergedCx, merge);
      var sc = 1 - merge * 0.55;
      var ca = a * (1 - merge) * mnsCue(p, 0.02 + i * 0.05, 0.16 + i * 0.05);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(sc, sc);
      ctx.translate(-cx, -cy);
      mnsMatCard(cx, cy, cardW, cardH, miniVals[i], Math.max(0, ca), { noColFrame: true, size: narrow ? mnsAxis() : mnsVal() });
      ctx.restore();
      ctx.save();
      ctx.globalAlpha = Math.max(0, ca);
      ctx.restore();
      text(labels[i], cx, cy - cardH * sc / 2 - mnsAxis() * 1.5, {
        size: mnsAxis(), weight: 700, alpha: Math.max(0, ca), maxWidth: cardW * 1.3
      });
      if (i < 3) {
        var mx = (x0 + cardW * (i + 1) + (narrow ? W * 0.045 : 34) * i + x0 + cardW * (i + 1.5) + (narrow ? W * 0.045 : 34) * (i + 0.5)) / 2;
        text('×', clamp(mx, W * 0.04, W * 0.96), cy, {
          size: mnsVal(), weight: 700, color: C.light, alpha: a * (1 - merge) * 0.9, maxWidth: 30
        });
      }
    }
    var ma = a * mnsEase(p, 0.5, 0.72);
    if (ma > 0.01) {
      var mw = narrow ? W * 0.34 : Math.min(W * 0.20, 220);
      var mh = narrow ? H * 0.24 : Math.min(H * 0.30, 138);
      ctx.save();
      ctx.globalAlpha = ma * 0.25;
      ctx.fillStyle = MNS_AMBER;
      roundRectPath(mergedCx - mw / 2 - 7, mergedCy - mh / 2 - 7, mw + 14, mh + 14, 12);
      ctx.fill();
      ctx.restore();
      mnsMatCard(mergedCx, mergedCy, mw, mh, [['合', '体'], ['1', '枚']], ma, {
        noColFrame: true, size: narrow ? mnsVal() : Math.max(18, mnsVal())
      });
      text('たった1枚の合体レシピ！', mergedCx, mergedCy + mh / 2 + mnsAxis() * 1.5, {
        size: mnsVal(), weight: 700, color: MNS_AMBER, alpha: ma, maxWidth: W * 0.6
      });
    }
    /* 下段：点の集まり → 3D 画面 */
    var botY = narrow ? H * 0.60 : H * 0.63;
    var ba = a * mnsEase(p, 0.45, 0.7);
    if (ba > 0.01) {
      /* 点群から立方体へのモーフは「何万点に一枚を一回掛けるだけ」（S4）に合わせる */
      var morph = mnsEase(p, 0.72, 0.92);
      var ccx = narrow ? W * 0.28 : W * 0.30;
      var ccy = botY + H * 0.055;
      var cs = Math.min(W * (narrow ? 0.085 : 0.065), H * 0.115);
      var target = mnsCubePts(ccx, ccy, cs, 0.6, 0.42);
      var k, src, dst;
      /* 角＋辺上の点を、ばらけた点から立方体へ */
      var pts = [];
      for (k = 0; k < target.length; k++) pts.push(target[k]);
      for (k = 0; k < MNS_CUBE_EDGES.length; k++) {
        for (var tt = 0.25; tt < 1; tt += 0.25) {
          var e0 = target[MNS_CUBE_EDGES[k][0]], e1 = target[MNS_CUBE_EDGES[k][1]];
          pts.push([e0[0] + (e1[0] - e0[0]) * tt, e0[1] + (e1[1] - e0[1]) * tt]);
        }
      }
      for (k = 0; k < pts.length; k++) {
        src = [ccx + (mnsRnd(k * 3 + 7) - 0.5) * cs * 3.1, ccy + (mnsRnd(k * 5 + 11) - 0.5) * cs * 2.1];
        dst = pts[k];
        mnsDot(lerp(src[0], dst[0], morph), lerp(src[1], dst[1], morph),
          Math.max(1.6, cs * 0.055), k < 8 ? C.verm : C.indigo, ba * 0.95);
      }
      if (morph > 0.75) mnsCubeDraw(ccx, ccy, cs, 0.6, 0.42, ba * mnsCue(morph, 0.75, 1), false);
      text(narrow ? '点が一斉に3D画面へ！' : '何万もの点に1回だけ掛けて3D画面が完成！', narrow ? W * 0.5 : W * 0.68, ccy, {
        size: mnsVal(), weight: 700, alpha: ba, maxWidth: narrow ? W * 0.5 : W * 0.34, align: narrow ? 'center' : 'center'
      });
      text('毎秒60回でも間に合う！', narrow ? W * 0.5 : W * 0.68, ccy + mnsVal() * 1.9, {
        size: mnsNote(), weight: 700, color: C.verm, alpha: ba * mnsCue(p, 0.8, 1), maxWidth: narrow ? W * 0.5 : W * 0.34
      });
    }
    mnsCaption(narrow ? '4回ぶんを1回にまとめる技！' : '何段階もの変形を、1枚の表にまとめておける！', a * mnsCue(p, 0.75, 0.98));
  }

  /* ================================================================== */
  /* Scene 3：つながりも表になる——検索エンジンの秘密（ページランク）      */
  /* ================================================================== */
  var MNS_PR_M = [
    [0, 0, 0.5, 0],
    [0.5, 0, 0, 0],
    [0.5, 1, 0, 1],
    [0, 0, 0.5, 0]
  ];
  var MNS_NAMES = ['A', 'B', 'C', 'D'];
  var MNS_LINKS = [[0, 1], [0, 2], [1, 2], [2, 0], [2, 3], [3, 2]];
  function mnsPR(t) {
    var p = [0.25, 0.25, 0.25, 0.25];
    var k, i, j;
    t = clamp(Math.round(t), 0, 12);
    for (k = 0; k < t; k++) {
      var q = [];
      for (i = 0; i < 4; i++) {
        var s = 0;
        for (j = 0; j < 4; j++) s += MNS_PR_M[i][j] * p[j];
        q.push(s);
      }
      p = q;
    }
    return p;
  }
  function mnsPRf(f) {
    f = clamp(f, 0, 12);
    var i = Math.floor(f), fr = f - i;
    var p0 = mnsPR(i), p1 = mnsPR(Math.min(12, i + 1)), out = [], k;
    for (k = 0; k < 4; k++) out.push(lerp(p0[k], p1[k], fr));
    return out;
  }
  function mnsGraphGeo(box) {
    var rel = [[-1.7, 0.95], [-1.85, -1.05], [1.55, 0.65], [1.65, -1.15]];
    var unit = Math.min((box.x1 - box.x0) / 5.2, (box.y1 - box.y0) / 3.9);
    var ox = (box.x0 + box.x1) / 2, oy = (box.y0 + box.y1) / 2;
    var pts = [], i;
    for (i = 0; i < 4; i++) pts.push([ox + rel[i][0] * unit, oy - rel[i][1] * unit]);
    return { pts: pts, unit: unit, box: box };
  }
  function mnsNodeR(geo, pct) {
    return geo.unit * clamp(0.30 + (pct - 0.25) * 0.85, 0.24, 0.66);
  }
  function mnsGraphDraw(geo, pcts, alpha, opt) {
    opt = opt || {};
    if (alpha <= 0.01) return;
    var i, lk, a, b, pa, pb, ra, rb, ux, uy, len;
    var thick = opt.bySource ? 1 : 0;
    for (lk = 0; lk < MNS_LINKS.length; lk++) {
      a = MNS_LINKS[lk][0]; b = MNS_LINKS[lk][1];
      pa = geo.pts[a]; pb = geo.pts[b];
      ra = mnsNodeR(geo, pcts[a]); rb = mnsNodeR(geo, pcts[b]);
      ux = pb[0] - pa[0]; uy = pb[1] - pa[1];
      len = Math.sqrt(ux * ux + uy * uy) || 1;
      ux /= len; uy /= len;
      var wdt = thick
        ? Math.max(1, (1.1 + pcts[a] * 5.2) * fx())
        : Math.max(1.1, 1.6 * fx());
      var col = (b === 2) ? C.indigo : 'rgba(34,34,34,0.55)';
      lineWithArrow(pa[0] + ux * (ra + 2), pa[1] + uy * (ra + 2),
        pb[0] - ux * (rb + 7), pb[1] - uy * (rb + 7), col, wdt, alpha * 0.9);
    }
    for (i = 0; i < 4; i++) {
      var r = mnsNodeR(geo, pcts[i]);
      var p = geo.pts[i];
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = i === 2 ? 'rgba(217,78,65,0.16)' : 'rgba(43,91,132,0.10)';
      ctx.strokeStyle = i === 2 ? C.verm : C.indigo;
      ctx.lineWidth = Math.max(1.3, 1.7 * fx());
      ctx.beginPath();
      ctx.arc(p[0], p[1], r, 0, MNS_TAU);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      text(MNS_NAMES[i], p[0], p[1] - r * 0.18, {
        size: Math.max(mnsVal(), r * 0.62), weight: 700,
        color: i === 2 ? C.verm : C.indigo, alpha: alpha, maxWidth: r * 1.7
      });
      if (opt.pctLabels) {
        text(mnsPct(pcts[i]), p[0], p[1] + r * 0.52, {
          size: mnsAxis(), weight: 700, color: C.ink, alpha: alpha, maxWidth: r * 2.1
        });
      }
    }
  }
  function mnsPRBars(x, y, w, alpha, pcts, rowH) {
    if (alpha <= 0.01) return;
    var i, ls = mnsAxis(), vs = mnsVal();
    var labelW = Math.min(56, w * 0.16);
    for (i = 0; i < 4; i++) {
      var ry = y + i * rowH;
      text(MNS_NAMES[i], x + labelW / 2, ry, {
        size: vs, weight: 700, color: i === 2 ? C.verm : C.ink, alpha: alpha, maxWidth: labelW
      });
      var bx0 = x + labelW + 4, bx1 = x + w - vs * 3.4;
      var bw = Math.max(4, (bx1 - bx0) * clamp(pcts[i] / 0.6, 0, 1));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = 'rgba(34,34,34,0.10)';
      roundRectPath(bx0, ry - rowH * 0.30, Math.max(4, bx1 - bx0), rowH * 0.60, Math.min(7, rowH * 0.3));
      ctx.fill();
      ctx.fillStyle = i === 2 ? C.verm : C.indigo;
      roundRectPath(bx0, ry - rowH * 0.30, bw, rowH * 0.60, Math.min(7, rowH * 0.3));
      ctx.fill();
      ctx.restore();
      text(mnsPct(pcts[i]), bx1 + vs * 1.55, ry, {
        size: vs, weight: 700, color: i === 2 ? C.verm : C.ink, alpha: alpha, maxWidth: vs * 3.2
      });
      void ls;
    }
  }
  function mns3SearchDraw(a, p) {
    var narrow = W < 620;
    var hb = mnsHead('大事なページはどう探す？', a * 0.95, H * 0.04);
    var box = narrow
      ? { x0: W * 0.03, x1: mnsRight(), y0: hb + H * 0.03, y1: H * 0.78 }
      : { x0: W * 0.08, x1: W * 0.92, y0: hb + H * 0.03, y1: H * 0.80 };
    var geo = mnsGraphGeo(box);
    var grow = mnsEase(p, 0.15, 0.7);
    var pcts = [0.20, 0.18, 0.25 + grow * 0.28, 0.17];
    var s = pcts[0] + pcts[1] + pcts[2] + pcts[3], i;
    for (i = 0; i < 4; i++) pcts[i] /= s;
    pcts[2] = clamp(pcts[2] + grow * 0.10, 0, 0.62);
    mnsGraphDraw(geo, pcts, a * mnsCue(p, 0.05, 0.3), { bySource: true, pctLabels: false });
    /* 「みんなから紹介されている＝大事！」のタグはS5の発話に合わせる */
    var la = a * mnsEase(p, 0.66, 0.84);
    if (la > 0.01) {
      var cp = geo.pts[2];
      var cr = mnsNodeR(geo, pcts[2]);
      mnsTag(clamp(cp[0], W * 0.3, W * 0.92), cp[1] - cr - mnsAxis() * 1.9,
        narrow ? 'C＝みんなに紹介されている！' : 'C：みんなから紹介されている＝大事！', C.verm, la);
    }
    mnsCaption(narrow ? '紹介が多いページほど大事！' : '「たくさんの紹介＝大事」。でも本当の順位はどう決める？', a * mnsCue(p, 0.7, 0.95));
  }
  function mns3LinkTableDraw(a, p) {
    var narrow = W < 620;
    var hb = mnsHead('つながりを表にすると行列！', a * 0.95, H * 0.04);
    var ga = a * mnsCue(p, 0.02, 0.25);
    var small = W < 560;
    var box, geo;
    if (narrow && !small) {
      box = { x0: W * 0.03, x1: mnsRight(), y0: hb + H * 0.02, y1: H * 0.46 };
    } else {
      /* スマホも左右2カラム（左＝リンク図、右＝4×4行列）で高さ内に収める */
      box = { x0: W * 0.03, x1: W * 0.44, y0: hb + H * 0.04, y1: H * 0.80 };
    }
    geo = mnsGraphGeo(box);
    mnsGraphDraw(geo, [0.25, 0.25, 0.25, 0.25], ga, { bySource: false, pctLabels: false });
    /* A→B / A→C に 0.5 タグ */
    var ta = ga * mnsEase(p, 0.3, 0.55);
    if (ta > 0.01) {
      var pa = geo.pts[0], pb = geo.pts[1], pc = geo.pts[2];
      mnsTag((pa[0] + pb[0]) / 2, (pa[1] + pb[1]) / 2 - mnsAxis() * 1.8, '0.5', C.indigo, ta);
      mnsTag((pa[0] + pc[0]) / 2, (pa[1] + pc[1]) / 2 - mnsAxis() * 1.8, '0.5', C.indigo, ta);
    }
    /* 4×4 配り方表：列Aから書き込まれる */
    var vals = [
      ['0', '0', '0.5', '0'],
      ['0.5', '0', '0', '0'],
      ['0.5', '1', '0', '1'],
      ['0', '0', '0.5', '0']
    ];
    var cell = small ? Math.min(W * 0.088, H * 0.115) : (narrow ? Math.min(W * 0.115, H * 0.085) : Math.min(W * 0.052, H * 0.115));
    var cx = small ? W * 0.71 : (narrow ? W * 0.5 : W * 0.72);
    var cy = small ? H * 0.52 : (narrow ? H * 0.66 : hb + H * 0.34);
    var colA = a * mnsEase(p, 0.4, 0.65);
    var restA = a * mnsEase(p, 0.62, 0.88);
    /* 列見出し + 行見出し */
    var hA = Math.max(colA, restA);
    if (hA > 0.01) {
      var i, ls = mnsAxis();
      for (i = 0; i < 4; i++) {
        text(MNS_NAMES[i], cx + (i - 1.5) * cell, cy - cell * 2 - ls * 1.1, {
          size: ls, weight: 700, color: i === 0 ? C.indigo : C.light, alpha: hA, maxWidth: cell * 0.9
        });
        text(MNS_NAMES[i], cx - cell * 2 - ls * 1.15, cy + (i - 1.5) * cell, {
          size: ls, weight: 700, color: i === 2 ? C.verm : C.light, alpha: hA, maxWidth: cell * 0.9
        });
      }
      if (!small) {
        text(narrow ? '人気の配り方表（行列）' : '人気の配り方表 ＝ 行列', cx, cy + cell * 2 + ls * 2.1, {
          size: mnsVal(), weight: 700, alpha: restA, maxWidth: W * 0.44
        });
      }
    }
    mnsMatrixN(cx, cy, cell, vals, hA, {
      seed: 2101,
      hi: function (r, c) {
        if (c === 0 && (r === 1 || r === 2)) return C.indigo;
        if (c === 0) return C.light;
        return C.ink;
      },
      cellVisible: function (r, c) { return c === 0 ? colA > 0.05 : restA > 0.05; }
    });
    /* A列の枠（青）を重ねる */
    if (colA > 0.01) {
      ctx.save();
      ctx.globalAlpha = colA * 0.9;
      ctx.strokeStyle = C.indigo;
      ctx.lineWidth = Math.max(1.3, 1.6 * fx());
      roundRectPath(cx - 2 * cell - 3, cy - 2 * cell - 3, cell + 6, cell * 4 + 6, 6);
      ctx.stroke();
      ctx.restore();
      text(narrow ? 'Aの列：Bへ0.5、Cへ0.5' : 'Aの列 → B行0.5・C行0.5・D行0', cx - 1.5 * cell, cy + cell * 2 + mnsAxis() * 3.4, {
        size: mnsAxis(), weight: 700, color: C.indigo, alpha: colA, maxWidth: W * 0.5
      });
    }
  }
  function mns3PrDraw(a, p) {
    var narrow = W < 620;
    var hb = mnsHead('なぜ何回も掛けるのか？', a * 0.95, H * 0.04);
    var box = narrow
      ? { x0: W * 0.03, x1: mnsRight(), y0: hb + H * 0.02, y1: H * 0.52 }
      : { x0: W * 0.04, x1: W * 0.56, y0: hb + H * 0.03, y1: H * 0.80 };
    var geo = mnsGraphGeo(box);
    /* 段階：0回（仮25%）→1回 →2回 → 落ち着く */
    var iterF;
    if (p < 0.45) iterF = mnsEase(p, 0.12, 0.42) * 1;
    else if (p < 0.70) iterF = 1 + mnsEase(p, 0.48, 0.7) * 1;
    /* 落ち着くまでの反復はS6で完了させる */
    else iterF = 2 + mnsEase(p, 0.70, 0.87) * 8;
    var pcts = mnsPRf(iterF);
    var stageTxt, stageCol = C.ink;
    if (p < 0.42) stageTxt = '仮の25%ずつスタート → 1回配り直すと…';
    else if (p < 0.85) stageTxt = '新しい点数でもう1回配り直す！';
    /* 「計算ストップ！」はS7の発話に合わせる */
    else { stageTxt = 'ほとんど動かない → 計算ストップ！'; stageCol = C.verm; }
    text(stageTxt, W / 2, narrow ? H * 0.565 : hb + H * 0.045, {
      size: mnsVal(), weight: 700, color: stageCol,
      alpha: a * mnsCue(p, 0.06, 0.2), maxWidth: W * 0.94
    });
    /* 人気が高いページからの矢印ほど太く */
    mnsGraphDraw(geo, pcts, a * mnsCue(p, 0.03, 0.2), { bySource: true, pctLabels: true });
    var barsX = narrow ? W * 0.06 : W * 0.62;
    var barsY = narrow ? H * 0.655 : hb + H * 0.16;
    var barsW = narrow ? W * 0.88 : W * 0.34;
    var rowH = narrow ? H * 0.052 : Math.min(H * 0.085, 44);
    mnsPRBars(barsX, barsY, barsW, a * mnsCue(p, 0.1, 0.3), pcts, rowH);
    var la = a * mnsEase(p, 0.8, 0.98);
    if (la > 0.01) {
      var q0 = mnsPR(9), q1 = mnsPR(10);
      var diff = Math.max(Math.abs(q0[0] - q1[0]), Math.abs(q0[1] - q1[1]), Math.abs(q0[2] - q1[2]), Math.abs(q0[3] - q1[3])) * 100;
      text('もう1回掛けてもズレは約' + mnsFmt(diff) + '%だけ！', W / 2, H * 0.915, {
        size: mnsVal(), weight: 700, color: C.verm, alpha: la, maxWidth: W * 0.94
      });
    }
  }
  function mns3PlayDraw(a, p) {
    var narrow = W < 620;
    var hb = mnsHead('回数を増やして様子を見よう', a * 0.95, H * 0.04);
    var it = clamp(Math.round(S.mnsIter || 0), 0, 12);
    var pcts = mnsPR(it);
    var box = narrow
      ? { x0: W * 0.03, x1: mnsRight(), y0: hb + H * 0.02, y1: H * 0.54 }
      : { x0: W * 0.04, x1: W * 0.56, y0: hb + H * 0.03, y1: H * 0.82 };
    var geo = mnsGraphGeo(box);
    mnsGraphDraw(geo, pcts, a, { bySource: true, pctLabels: true });
    var barsX = narrow ? W * 0.06 : W * 0.62;
    var barsY = narrow ? H * 0.665 : hb + H * 0.15;
    var barsW = narrow ? W * 0.88 : W * 0.34;
    var rowH = narrow ? H * 0.052 : Math.min(H * 0.085, 44);
    mnsPRBars(barsX, barsY, barsW, a, pcts, rowH);
    var prev = it > 0 ? mnsPR(it - 1) : pcts;
    var diff = 0, i;
    for (i = 0; i < 4; i++) diff = Math.max(diff, Math.abs(pcts[i] - prev[i]));
    text(it + '回目 ／ 前回とのズレ ' + (it === 0 ? '―' : mnsFmt(diff * 100) + '%'), W / 2, H * 0.915, {
      size: mnsVal(), weight: 700, alpha: a, maxWidth: W * 0.94
    });
    mnsSyncReadout();
  }
  function mns3Draw(a) {
    if (a <= 0.01) return;
    var step = mnsStepOf(3), p = mnsProg(3);
    if (step === 0) mns3SearchDraw(a, p);
    else if (step === 1) mns3LinkTableDraw(a, p);
    else if (step === 2) mns3PrDraw(a, p);
    else mns3PlayDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 4：AI の頭脳と GPU の偶然                                    */
  /* ================================================================== */
  var MNS_CAT = [
    '.d....d.',
    '.dd..dd.',
    '.dooood.',
    '.oooooo.',
    '.oBooBo.',
    '.ooddoo.',
    '.ogooog.',
    '..oooo..'
  ];
  /* 数値 v（0〜255）をそのまま明るさで塗る：明るいマスほど大きい数字 */
  var MNS_CAT_VAL = { '.': 240, 'o': 165, 'g': 110, 'd': 75, 'B': 10 };
  function mnsCatCell(x, y, cell, ch, alpha, noNum) {
    var v = MNS_CAT_VAL[ch];
    if (v == null) v = 165;
    var gcol = ch === 'B' ? 15 : v;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = 'rgb(' + gcol + ',' + gcol + ',' + gcol + ')';
    ctx.fillRect(x + 1, y + 1, cell - 2, cell - 2);
    ctx.strokeStyle = 'rgba(34,34,34,0.35)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 1, y + 1, cell - 2, cell - 2);
    ctx.restore();
    if (noNum) return;
    text(ch === 'B' ? '0' : String(v), x + cell / 2, y + cell / 2 + 1, {
      size: Math.max(mnsAxis(), Math.min(15, cell * 0.44)), weight: 700,
      color: v >= 128 ? C.ink : '#FFFFFF', alpha: alpha, maxWidth: cell * 0.94
    });
  }
  function mnsCatDraw(x0, y0, cell, alpha, p, whiskerA, noNum) {
    var r, c;
    for (r = 0; r < 8; r++) {
      var rowA = alpha * mnsCue(p == null ? 1 : p, 0.02 + r * 0.045, 0.20 + r * 0.045);
      if (rowA <= 0.01 && p != null) continue;
      for (c = 0; c < 8; c++) {
        mnsCatCell(x0 + c * cell, y0 + r * cell, cell, MNS_CAT[r].charAt(c) || '.', rowA > 0.01 ? rowA : alpha, noNum);
      }
    }
    if (whiskerA > 0.01) {
      var y1 = y0 + 5.55 * cell, y2 = y0 + 6.1 * cell;
      inkPts([[x0 + 1.3 * cell, y1], [x0 - 0.7 * cell, y1 - 0.35 * cell]], {
        color: C.ink, width: Math.max(1.2, 1.4 * fx()), jitter: 0.2, seed: 3101, alpha: whiskerA
      });
      inkPts([[x0 + 1.3 * cell, y2], [x0 - 0.7 * cell, y2 + 0.3 * cell]], {
        color: C.ink, width: Math.max(1.2, 1.4 * fx()), jitter: 0.2, seed: 3102, alpha: whiskerA
      });
      inkPts([[x0 + 6.7 * cell, y1], [x0 + 8.7 * cell, y1 - 0.35 * cell]], {
        color: C.ink, width: Math.max(1.2, 1.4 * fx()), jitter: 0.2, seed: 3103, alpha: whiskerA
      });
      inkPts([[x0 + 6.7 * cell, y2], [x0 + 8.7 * cell, y2 + 0.3 * cell]], {
        color: C.ink, width: Math.max(1.2, 1.4 * fx()), jitter: 0.2, seed: 3104, alpha: whiskerA
      });
    }
  }
  function mnsOutBars(x, y, w, alpha, catPct, dogPct, rowH, opt) {
    opt = opt || {};
    var vs = mnsVal();
    var rows = [
      ['猫', catPct, MNS_GREEN], ['犬', dogPct, C.verm]
    ];
    var i;
    for (i = 0; i < 2; i++) {
      var ry = y + i * rowH;
      var col = rows[i][2];
      text(rows[i][0], x + vs * 0.9, ry, { size: vs, weight: 700, color: col, alpha: alpha, maxWidth: vs * 2.2 });
      var bx0 = x + vs * 2.2, bx1 = x + w - vs * 3.4;
      var bw = Math.max(3, (bx1 - bx0) * clamp(rows[i][1] / 100, 0, 1));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = 'rgba(34,34,34,0.10)';
      roundRectPath(bx0, ry - rowH * 0.30, Math.max(4, bx1 - bx0), rowH * 0.60, 7);
      ctx.fill();
      ctx.fillStyle = col;
      roundRectPath(bx0, ry - rowH * 0.30, bw, rowH * 0.60, 7);
      ctx.fill();
      ctx.restore();
      text(Math.round(rows[i][1]) + '%', bx1 + vs * 1.55, ry, {
        size: vs, weight: 700, color: col, alpha: alpha, maxWidth: vs * 3.2
      });
      if (opt.badge && i === opt.badge) {
        mnsTag(bx1 + vs * 1.55, ry - rowH * 0.85, opt.badgeOk ? '正解！' : '間違い…', opt.badgeOk ? MNS_GREEN : C.verm, alpha);
      }
    }
  }
  function mns4AiDraw(a, p) {
    var narrow = W < 620;
    var small = W < 560;
    var hb = mnsHead('写真は明暗の数字の列！', a * 0.95, H * 0.04);
    var cell = small ? Math.min(W * 0.0425, H * 0.075) : (narrow ? Math.min(W * 0.062, H * 0.055) : Math.min(W * 0.045, H * 0.096));
    var catX, catY;
    if (narrow) { catX = W * 0.05; catY = hb + H * 0.03; }
    else { catX = W * 0.07; catY = hb + H * 0.06; }
    var catA = a * mnsCue(p, 0.02, 0.15);
    /* 「明るいマス＝大きい数字」は明暗を数字に変えるS3の発話に合わせる */
    var labA = a * mnsCue(p, 0.29, 0.45);
    if (small) {
      /* スマホ横3列：左＝猫ドット絵＋凡例、中央＝行列、右＝猫94%／犬6%バー */
      var sCatX = W * 0.04, sCatY = hb + H * 0.035;
      mnsCatDraw(sCatX, sCatY, cell, catA, p, 0);
      text('明=大 / 暗=小', sCatX + 4 * cell, sCatY + 8 * cell + mnsAxis() * 1.25, {
        size: mnsAxis(), weight: 700, alpha: labA, maxWidth: 8 * cell * 1.05
      });
      /* 行列を掛ける（S4）の発話に合わせる */
      var sMa = a * mnsEase(p, 0.47, 0.62);
      var sCx = W * 0.525, sCy = sCatY + 4 * cell;
      var sMc = Math.min(W * 0.052, cell * 1.15);
      if (sMa > 0.01) {
        lineWithArrow(sCatX + 8 * cell + 3, sCatY + 4 * cell, sCx - sMc * 1.5 - 3, sCy, C.indigo, Math.max(1.4, 1.8 * fx()), sMa * 0.9);
        mnsMatrixN(sCx, sCy, sMc, [['8', '−3', '1'], ['2', '9', '−4'], ['0', '5', '7']], sMa, { seed: 3201, size: mnsVal() });
        text('行列', sCx, sCy + sMc * 1.5 + mnsAxis() * 1.5, {
          size: mnsAxis(), weight: 700, color: C.indigo, alpha: sMa, maxWidth: sMc * 3.4
        });
      }
      var sOa = a * mnsEase(p, 0.55, 0.9);
      if (sOa > 0.01) {
        var sBarsX = W * 0.675, sBarsY = sCatY + 2.6 * cell;
        var sRowH = Math.max(22, H * 0.085);
        lineWithArrow(sCx + sMc * 1.5 + 3, sCy, sBarsX - 5, sBarsY + sRowH * 0.5, C.indigo, Math.max(1.4, 1.8 * fx()), sOa * 0.9);
        var sCatPct = lerp(50, 94, mnsEase(p, 0.66, 0.94));
        mnsOutBars(sBarsX, sBarsY, W * 0.305, sOa, sCatPct, 100 - sCatPct, sRowH, {});
      }
      return;
    }
    mnsCatDraw(catX, catY, cell, catA, p, a * mnsEase(p, 0.6, 0.8));
    text(narrow ? '明るい＝大きい数' : '明るいマス＝大きい数字（240など）', catX + 4 * cell, catY - mnsVal() * 0.9, {
      size: narrow ? mnsAxis() : mnsNote(), weight: 700, alpha: labA, maxWidth: W * 0.7, align: 'left'
    });
    text(narrow ? '暗い＝小さい数' : '暗いマス＝小さい数字（75・0など）', catX + 4 * cell, catY + 8 * cell + mnsVal() * 1.1, {
      size: narrow ? mnsAxis() : mnsNote(), weight: 700, color: C.light, alpha: labA, maxWidth: W * 0.7, align: 'left'
    });
    var midX = narrow ? W * 0.60 : W * 0.47;
    var midY = narrow ? catY + cell * 1.2 : catY + cell * 1.4;
    /* 行列を掛ける（S4）の発話に合わせる */
    var ma = a * mnsEase(p, 0.47, 0.62);
    if (ma > 0.01) {
      var mc = narrow ? cell * 0.52 : cell * 0.62;
      mnsMatrixN(midX + mc * 1.5, midY + mc * 1.5, mc, [
        ['8', '−3', '1'], ['2', '9', '−4'], ['0', '5', '7']
      ], ma, { seed: 3201, size: mnsVal() });
      text('巨大な行列', midX + mc * 1.5, midY + mc * 3 + mnsAxis() * 1.5, {
        size: mnsAxis(), weight: 700, color: C.indigo, alpha: ma, maxWidth: mc * 4.4
      });
      lineWithArrow(catX + 8 * cell + 4, catY + 4 * cell, midX - 2, midY + 1.5 * mc, C.indigo, Math.max(1.5, 2 * fx()), ma * 0.9);
    }
    /* 特徴ノード（途中で光る） */
    var outX = narrow ? W * 0.60 : W * 0.70;
    var outY = narrow ? catY + 4.4 * cell : catY + cell * 1.2;
    var fa = a * mnsEase(p, 0.48, 0.68);
    if (fa > 0.01) {
      var feats = [['耳っぽさ', 0.55], ['ひげっぽさ', 0.45]];
      var i, fy;
      for (i = 0; i < 2; i++) {
        fy = outY + i * (narrow ? H * 0.075 : H * 0.11);
        var pulse = 0.75 + 0.25 * Math.sin((p * 9) + i * 2);
        ctx.save();
        ctx.globalAlpha = fa * pulse * 0.20;
        ctx.fillStyle = MNS_AMBER;
        ctx.beginPath(); ctx.arc(outX, fy, mnsVal() * 1.5, 0, MNS_TAU); ctx.fill();
        ctx.restore();
        mnsDot(outX, fy, Math.max(4, mnsVal() * 0.42), MNS_AMBER, fa);
        text(feats[i][0], outX, fy - mnsVal() * 1.25, {
          size: mnsAxis(), weight: 700, color: MNS_AMBER, alpha: fa, maxWidth: W * 0.3
        });
        lineWithArrow(outX, fy, narrow ? W * 0.60 : W * 0.70, narrow ? catY + 5.6 * cell : catY + cell * 3.4, 'rgba(34,34,34,0.45)', 1.4, fa * 0.7);
      }
    }
    var oa = a * mnsEase(p, 0.62, 0.9);
    if (oa > 0.01) {
      var barsW = narrow ? W * 0.36 : W * 0.26;
      var catPct = lerp(50, 94, mnsEase(p, 0.66, 0.94));
      mnsOutBars(outX + (narrow ? 0 : W * 0.01), narrow ? catY + 5.9 * cell : catY + cell * 4.1, barsW, oa, catPct, 100 - catPct,
        narrow ? H * 0.075 : H * 0.115, {});
    }
  }
  function mns4LearnDraw(a, p) {
    var narrow = W < 620;
    var small = W < 560;
    var hb = mnsHead('学習＝表の数字を書き直す', a * 0.95, H * 0.04);
    var cell = narrow ? Math.min(W * 0.052, H * 0.050) : Math.min(W * 0.040, H * 0.088);
    var catX = narrow ? W * 0.06 : W * 0.08;
    var catY = narrow ? hb + H * 0.04 : hb + H * 0.07;
    mnsCatDraw(catX, catY, cell, a * mnsCue(p, 0.02, 0.15), 1, a * mnsCue(p, 0.3, 0.5));
    text('猫の写真', catX + 4 * cell, catY + 8 * cell + mnsVal() * 1.1, {
      size: mnsAxis(), weight: 700, alpha: a, maxWidth: 8 * cell
    });
    /* 最初は「犬！」と間違える */
    var wrongA = a * mnsCue(p, 0.12, 0.3);
    var midX = narrow ? W * 0.66 : W * 0.42;
    var barsX = narrow ? W * 0.52 : W * 0.68;
    var barsY = small ? catY + cell * 9.5 : (narrow ? catY + cell * 7.2 : catY + cell * 2.2);
    var barsW = narrow ? W * 0.44 : W * 0.28;
    var rowH = narrow ? H * 0.07 : H * 0.11;
    if (wrongA > 0.01) {
      mnsOutBars(barsX, barsY, barsW, wrongA * (1 - mnsEase(p, 0.62, 0.8)), 30, 70, rowH, { badge: 1, badgeOk: false });
      text('犬！と間違えた…', barsX + barsW / 2, barsY - mnsVal() * 1.8, {
        size: mnsVal(), weight: 700, color: C.verm, alpha: wrongA * (1 - mnsEase(p, 0.62, 0.8)), maxWidth: barsW * 1.2
      });
    }
    /* 間違い → 行列へ矢印 */
    var ea = a * mnsEase(p, 0.3, 0.5);
    /* 「-0.4」などを圧縮せず収めるため、行列セルを広く取る */
    var mcA = narrow ? clamp(Math.min(W * 0.052, H * 0.085), cell * 0.58, 21) : cell * 1.02;
    var mcxA = midX + mcA * 1.5;
    var mcyA = narrow ? catY + cell * 2.0 : catY + cell * 4;
    if (ea > 0.01) {
      if (!narrow) {
        /* 行列の上を通る：横線 → 下向き矢印（行列の数字には被らない） */
        var ayT = mcyA - mcA * 1.5 - mnsAxis() * 3.4;
        inkPts([[catX + 8 * cell + 3, ayT], [mcxA, ayT]], {
          color: C.verm, width: Math.max(1.5, 2 * fx()), jitter: 0.2, seed: 3401, alpha: ea * 0.9
        });
        lineWithArrow(mcxA, ayT, mcxA, mcyA - mcA * 1.5 - 3, C.verm, Math.max(1.5, 2 * fx()), ea * 0.9);
        text('正解は猫だよ！', mcxA, ayT - mnsAxis() * 1.7, {
          size: mnsAxis(), weight: 700, color: C.verm, alpha: ea, maxWidth: W * 0.3
        });
      } else {
        /* スマホ：行列の下を通る（横線 → 上向き矢印）。文言は猫の下に置く */
        var ayB = mcyA + mcA * 1.5 + mnsAxis() * 3.0;
        inkPts([[catX + 8 * cell + 3, ayB], [mcxA, ayB]], {
          color: C.verm, width: Math.max(1.5, 2 * fx()), jitter: 0.2, seed: 3402, alpha: ea * 0.9
        });
        lineWithArrow(mcxA, ayB, mcxA, mcyA + mcA * 1.5 + 3, C.verm, Math.max(1.5, 2 * fx()), ea * 0.9);
        text('正解は猫だよ！', catX + 4 * cell, catY + 8 * cell + mnsVal() * 3.6, {
          size: mnsAxis(), weight: 700, color: C.verm, alpha: ea, maxWidth: 8 * cell * 1.05
        });
      }
    }
    /* 行列の数字を少しずつ書き換える */
    var edit = mnsEase(p, 0.42, 0.78);
    var ma = a * mnsCue(p, 0.2, 0.4);
    if (ma > 0.01) {
      var mc = mcA;
      var base = [[2, 0, 1], [0, 3, 1], [1, 1, 2]];
      var jump = [[0.7, -0.4, 0.3], [-0.5, 0.8, -0.2], [0.4, 0.2, -0.6]];
      var vals = [], r, c;
      for (r = 0; r < 3; r++) {
        vals.push([]);
        for (c = 0; c < 3; c++) vals[r].push(mnsFmt(base[r][c] + jump[r][c] * edit));
      }
      var mcx = midX + mc * 1.5, mcy = catY + (narrow ? 2.0 : 4) * cell;
      mnsMatrixN(mcx, mcy, mc, vals, ma, {
        seed: 3301, size: mnsVal(),
        hi: function (r2, c2) { return edit > 0.03 && (r2 + c2) % 2 === 0 ? C.verm : C.ink; }
      });
      if (small) {
        /* スマホ：行列の下・左寄せ（見出しとも縦矢印とも分離） */
        text(edit > 0.05 ? '数字を少し書き換える…' : '表の数字（何億個も）', mcx - mc * 0.9, mcy + mc * 1.5 + mnsAxis() * 1.3, {
          size: mnsAxis(), weight: 700, color: C.verm, alpha: ma, maxWidth: W * 0.36, align: 'right'
        });
      } else if (narrow) {
        text(edit > 0.05 ? '数字を少し書き換える…' : '表の数字（何億個も）', mcx, mcy - mc * 1.5 - mnsAxis() * 1.9, {
          size: mnsAxis(), weight: 700, color: C.verm, alpha: ma, maxWidth: W * 0.36
        });
      } else {
        text(edit > 0.05 ? '数字を少し書き換える…' : '表の数字（何億個も）', mcx, mcy + mc * 1.5 + mnsAxis() * 1.6, {
          size: mnsAxis(), weight: 700, color: C.verm, alpha: ma, maxWidth: mc * 5.2
        });
      }
    }
    /* 直った出力 */
    var okA = a * mnsEase(p, 0.72, 0.95);
    if (okA > 0.01) {
      mnsOutBars(barsX, barsY, barsW, okA, lerp(30, 94, mnsEase(p, 0.72, 0.97)), lerp(70, 6, mnsEase(p, 0.72, 0.97)), rowH, { badge: 0, badgeOk: true });
      text('猫！', barsX + barsW / 2, barsY - mnsVal() * 1.8, {
        size: mnsVal(), weight: 700, color: MNS_GREEN, alpha: okA, maxWidth: barsW
      });
    }
    mnsCaption(narrow ? 'ズレが小さくなるよう書き直す！' : '正解とのズレが小さくなるように、表を調整し続ける作業！', a * mnsCue(p, 0.8, 0.99));
  }
  function mnsChip(x, y, w, h, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = 'rgba(34,34,34,0.88)';
    roundRectPath(x, y, w, h, 8);
    ctx.fill();
    ctx.fillStyle = 'rgba(247,244,236,0.16)';
    roundRectPath(x + w * 0.18, y + h * 0.18, w * 0.64, h * 0.64, 6);
    ctx.fill();
    ctx.strokeStyle = 'rgba(34,34,34,0.8)';
    ctx.lineWidth = Math.max(1.2, 1.5 * fx());
    var i, pins = 5, px, py;
    ctx.beginPath();
    for (i = 0; i < pins; i++) {
      px = x + w * (0.15 + 0.7 * i / (pins - 1));
      ctx.moveTo(px, y); ctx.lineTo(px, y - h * 0.16);
      ctx.moveTo(px, y + h); ctx.lineTo(px, y + h + h * 0.16);
      py = y + h * (0.18 + 0.64 * i / (pins - 1));
      ctx.moveTo(x, py); ctx.lineTo(x - h * 0.16, py);
      ctx.moveTo(x + w, py); ctx.lineTo(x + w + h * 0.16, py);
    }
    ctx.stroke();
    ctx.restore();
    text('GPU', x + w / 2, y + h / 2, {
      size: Math.max(mnsVal(), Math.min(w, h) * 0.34), weight: 700, color: '#F7F4EC', alpha: alpha, maxWidth: w * 0.9
    });
  }
  function mns4GpuDraw(a, p) {
    var narrow = W < 620;
    var hb = mnsHead('GPUがAI革命を起こした！', a * 0.95, H * 0.04);
    var cardW = narrow ? W * 0.36 : Math.min(W * 0.24, 260);
    var cardH = narrow ? H * 0.34 : Math.min(H * 0.38, 170);
    var cardY = hb + H * 0.05;
    var leftX = narrow ? W * 0.06 : W * 0.10;
    var rightX = W - cardW - (narrow ? W * 0.06 : W * 0.10);
    var i;
    function card(x, title, sub, alpha, kind) {
      if (alpha <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = 'rgba(247,244,236,0.9)';
      ctx.strokeStyle = 'rgba(34,34,34,0.35)';
      ctx.lineWidth = Math.max(1.2, 1.4 * fx());
      roundRectPath(x, cardY, cardW, cardH, 12);
      ctx.fill(); ctx.stroke();
      ctx.restore();
      text(title, x + cardW / 2, cardY + mnsVal() * 1.15, {
        size: mnsVal(), weight: 700, alpha: alpha, maxWidth: cardW * 0.92
      });
      text(sub, x + cardW / 2, cardY + cardH - mnsVal() * 1.05, {
        size: mnsAxis(), color: C.light, alpha: alpha, maxWidth: cardW * 0.92
      });
      if (kind === 0) {
        mnsCubeDraw(x + cardW / 2, cardY + cardH * 0.52, Math.min(cardW, cardH) * 0.24, p * 2.2, 0.42, alpha, false);
      } else {
        var cell = Math.min(cardW, cardH) * 0.052;
        mnsCatDraw(x + cardW / 2 - 4 * cell, cardY + cardH * 0.30, cell, alpha, null, 0, true);
      }
      void i;
    }
    card(leftX, '3Dゲーム', '何万点 × 毎秒60回の一斉計算', a * mnsCue(p, 0.05, 0.25), 0);
    /* AIカードは「3DゲームとAIで中身が同じ」（S4）の発話に合わせる */
    card(rightX, 'AI', '巨大な行列を一斉に掛ける計算', a * mnsCue(p, 0.42, 0.60), 1);
    /* 下中央 GPU チップ → 左右へ太矢印 */
    var chipW = narrow ? W * 0.24 : Math.min(W * 0.155, 150);
    var chipH = chipW * 0.62;
    var chipX = W / 2 - chipW / 2;
    var chipY = H * (H < 300 ? 0.58 : (narrow ? 0.64 : 0.66));
    var ga = a * mnsEase(p, 0.35, 0.6);
    if (ga > 0.01) {
      var lw = Math.max(2.2, 3.2 * fx());
      lineWithArrow(W / 2 - chipW * 0.32, chipY, leftX + cardW * 0.55, cardY + cardH + 4, C.indigo, lw, ga * 0.95);
      lineWithArrow(W / 2 + chipW * 0.32, chipY, rightX + cardW * 0.45, cardY + cardH + 4, C.verm, lw, ga * 0.95);
      text('一斉計算のチップ', W * 0.5, chipY - chipH * 0.55, {
        size: mnsAxis(), weight: 700, color: C.ink, alpha: ga, maxWidth: W * 0.4
      });
    }
    mnsChip(chipX, chipY, chipW, chipH, a * mnsEase(p, 0.22, 0.45));
    mnsCaption(narrow ? '同じ「一斉に掛ける」計算だった！' : 'ゲーム用のGPUをAIに使うと、計算が一気に何百倍も速くなった！', a * mnsCue(p, 0.7, 0.95));
  }
  function mns4Draw(a) {
    if (a <= 0.01) return;
    var step = mnsStepOf(4), p = mnsProg(4);
    if (step === 0) mns4AiDraw(a, p);
    else if (step === 1) mns4LearnDraw(a, p);
    else mns4GpuDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 5：ゲーム・検索・AI を貫く「数字の表」                        */
  /* ================================================================== */
  function mnsWrapCard(x, y, w, h, title, sub, alpha, col) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = 'rgba(247,244,236,0.92)';
    ctx.strokeStyle = col;
    ctx.lineWidth = Math.max(1.3, 1.6 * fx());
    roundRectPath(x, y, w, h, 12);
    ctx.fill(); ctx.stroke();
    ctx.restore();
    text(title, x + w / 2, y + h * 0.38, {
      size: mnsVal(), weight: 700, color: col, alpha: alpha, maxWidth: w * 0.92
    });
    text(sub, x + w / 2, y + h * 0.72, {
      size: mnsAxis(), color: C.ink, alpha: alpha, maxWidth: w * 0.92
    });
  }
  function mns5Draw(a) {
    if (a <= 0.01) return;
    var narrow = W < 620;
    var p = mnsProg(5);
    var hb = mnsHead('ぜんぶ「数字の表」でつながる', a * 0.95, H * 0.04);
    var centerA = a * mnsCue(p, 0.02, 0.2);
    /* 3カードの列挙（S1〜S3）に合わせた出現区間 */
    var wrapWin = [[0.03, 0.16], [0.16, 0.30], [0.32, 0.48]];
    if (narrow) {
      var ccx = W * 0.5, ccy = hb + H * 0.13;
      var mw = W * 0.40, mh = H * 0.18;
      mnsMatCard(ccx, ccy, mw, mh, [['a', 'b'], ['c', 'd']], centerA, { size: mnsVal() * 1.15, seed: 4101 });
      text('行列（数字の表）', ccx, ccy + mh / 2 + mnsAxis() * 1.3, {
        size: mnsAxis(), weight: 700, alpha: centerA, maxWidth: mw * 1.4
      });
      var cw2 = W * 0.40, ch2 = H * 0.16;
      var ly = H * 0.49;
      var cards = [
        [W * 0.06, ly, '3Dゲーム', '変形レシピの表', C.indigo],
        [W * 0.54, ly, '検索エンジン', '人気の配り方表', C.verm],
        [W * 0.30, H * 0.695, 'AI', '頭脳の表（学習で書き直す）', MNS_GREEN]
      ];
      var i, ca, x, y;
      /* 接続線：上辺・左辺の中央へ。カード内部は横切らない */
      var barY = ccy + mh / 2 + mnsAxis() * 2.2;
      for (i = 0; i < 3; i++) {
        ca = a * mnsEase(p, wrapWin[i][0], wrapWin[i][1]);
        if (ca <= 0.01) continue;
        x = cards[i][0]; y = cards[i][1];
        ctx.save();
        ctx.globalAlpha = ca;
        ctx.strokeStyle = cards[i][4];
        ctx.lineWidth = Math.max(1.3, 1.7 * fx());
        ctx.beginPath();
        if (i === 2) {
          ctx.moveTo(ccx, ccy + mh / 2);
          ctx.lineTo(ccx, y);
        } else {
          ctx.moveTo(ccx, ccy + mh / 2);
          ctx.lineTo(ccx, barY);
          ctx.lineTo(x + cw2 / 2, barY);
          ctx.lineTo(x + cw2 / 2, y);
        }
        ctx.stroke();
        ctx.restore();
        mnsWrapCard(x, y, cw2, ch2, cards[i][2], cards[i][3], ca, cards[i][4]);
      }
    } else {
      var ccx2 = W * 0.5, ccy2 = H * 0.44;
      var mw2 = Math.min(W * 0.17, 190), mh2 = Math.min(H * 0.26, 120);
      mnsMatCard(ccx2, ccy2, mw2, mh2, [['a', 'b'], ['c', 'd']], centerA, { size: Math.max(20, mnsVal() * 1.2), seed: 4101 });
      text('行列（数字の表）', ccx2, ccy2 + mh2 / 2 + mnsAxis() * 1.4, {
        size: mnsVal(), weight: 700, alpha: centerA, maxWidth: mw2 * 1.5
      });
      var cw3 = Math.min(W * 0.22, 250), ch3 = Math.min(H * 0.24, 110);
      var cards2 = [
        [W * 0.07, ccy2 - ch3 / 2, '3Dゲーム', '変形レシピの表', C.indigo],
        [W * 0.93 - cw3, ccy2 - ch3 / 2, '検索エンジン', '人気の配り方表', C.verm],
        [W * 0.5 - cw3 / 2, H * 0.72, 'AI', '頭脳の表（学習で書き直す）', MNS_GREEN]
      ];
      var j, ca2, x2, y2;
      for (j = 0; j < 3; j++) {
        ca2 = a * mnsEase(p, wrapWin[j][0], wrapWin[j][1]);
        if (ca2 <= 0.01) continue;
        x2 = cards2[j][0]; y2 = cards2[j][1];
        ctx.save();
        ctx.globalAlpha = ca2;
        ctx.strokeStyle = cards2[j][4];
        ctx.lineWidth = Math.max(1.4, 1.8 * fx());
        ctx.beginPath();
        if (j === 0) { ctx.moveTo(ccx2 - mw2 / 2, ccy2); ctx.lineTo(x2 + cw3, ccy2); }
        else if (j === 1) { ctx.moveTo(ccx2 + mw2 / 2, ccy2); ctx.lineTo(x2, ccy2); }
        else { ctx.moveTo(ccx2, ccy2 + mh2 / 2); ctx.lineTo(ccx2, y2); }
        ctx.stroke();
        ctx.restore();
        mnsWrapCard(x2, y2, cw3, ch3, cards2[j][2], cards2[j][3], ca2, cards2[j][4]);
      }
    }
    if (!narrow) mnsCaption('ぜんぶ「たくさんの数字を表にまとめて一気に計算する」行列！', a * mnsCue(p, 0.65, 0.95));
  }

  /* ================================================================== */
  /* 体験①：4マス直接入力パネル（#prompt の直後に動的生成）              */
  /* ================================================================== */
  var mnsPanel = null;
  var mnsPanelInputs = null;
  function mnsPanelHide() {
    try {
      if (mnsPanel) mnsPanel.style.display = 'none';
    } catch (e) { /* スタブ環境では無視 */ }
  }
  function mnsPanelSyncInputs() {
    if (!mnsPanelInputs) return;
    var T = mnsMatTarget();
    var ae = null;
    try { ae = document.activeElement; } catch (e) { ae = null; }
    var i;
    for (i = 0; i < 4; i++) {
      if (ae && mnsPanelInputs[i] === ae) continue; /* 入力中の一欄は上書きしない */
      mnsPanelInputs[i].value = String(T[i]);
    }
  }
  function mnsPanelCSS(el, css) { try { el.style.cssText = css; } catch (e) {} }
  function mnsEnsurePanel() {
    if (mnsPanel) return mnsPanel;
    if (typeof document === 'undefined' || !promptEl || typeof promptEl.appendChild !== 'function') return null;
    try {
      var panel = document.createElement('div');
      panel.id = 'mnsMatPanel';
      mnsPanelCSS(panel, 'display:none;flex-direction:column;gap:8px;align-items:center;margin:10px 0 4px;padding:10px 12px;background:rgba(247,244,236,0.97);border:2px solid rgba(34,34,34,0.35);border-radius:14px;max-width:100%;box-sizing:border-box;');
      var title = document.createElement('div');
      title.textContent = '2×2 行列の 4 つの数字（−2〜2）';
      mnsPanelCSS(title, 'font-weight:700;font-size:14px;color:#222222;text-align:center;');
      panel.appendChild(title);
      var row = document.createElement('div');
      mnsPanelCSS(row, 'display:flex;gap:14px;align-items:flex-start;justify-content:center;flex-wrap:wrap;');
      panel.appendChild(row);
      var specs = [
        { label: '青：横矢印の行き先', col: '#2B5B84', idx: [0, 2] },
        { label: '赤：縦矢印の行き先', col: '#D94E41', idx: [1, 3] }
      ];
      var inputs = [null, null, null, null];
      /* idx順（a,b,c,d）：上マス＝右、下マス＝上 */
      var dirLabels = ['右', '右', '上', '上'];
      var si, ii;
      for (si = 0; si < 2; si++) {
        var colBox = document.createElement('div');
        mnsPanelCSS(colBox, 'display:flex;flex-direction:column;gap:4px;align-items:center;padding:6px 8px;border:2px solid ' + specs[si].col + ';border-radius:10px;');
        var lab = document.createElement('div');
        lab.textContent = specs[si].label;
        mnsPanelCSS(lab, 'font-size:12px;font-weight:700;color:' + specs[si].col + ';text-align:center;');
        colBox.appendChild(lab);
        for (ii = 0; ii < 2; ii++) {
          var idx = specs[si].idx[ii];
          var wrap = document.createElement('label');
          mnsPanelCSS(wrap, 'display:flex;align-items:center;gap:6px;font-weight:700;font-size:15px;color:' + specs[si].col + ';');
          var inp = document.createElement('input');
          inp.type = 'number';
          inp.min = '-2';
          inp.max = '2';
          inp.step = '0.5';
          inp.value = idx === 0 || idx === 3 ? '1' : '0';
          inp.setAttribute('aria-label', dirLabels[idx]);
          mnsPanelCSS(inp, 'width:72px;height:44px;font-size:17px;text-align:center;border:2px solid ' + specs[si].col + ';border-radius:8px;background:#fff;color:#222222;');
          inputs[idx] = inp;
          wrap.appendChild(document.createTextNode(dirLabels[idx]));
          wrap.appendChild(inp);
          colBox.appendChild(wrap);
        }
        row.appendChild(colBox);
      }
      var btnRow = document.createElement('div');
      mnsPanelCSS(btnRow, 'display:flex;gap:7px;flex-wrap:wrap;justify-content:center;');
      var presets = [
        ['元に戻す', [1, 0, 0, 1]],
        ['横2倍', [2, 0, 0, 1]],
        ['90°回転', [0, -1, 1, 0]],
        ['ペチャンコ', [0, 0, 0, 1]],
        ['裏返し', [-1, 0, 0, 1]]
      ];
      var bi;
      for (bi = 0; bi < presets.length; bi++) {
        (function (pr) {
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.textContent = pr[0];
          mnsPanelCSS(btn, 'min-height:42px;padding:8px 12px;font-size:14px;font-weight:700;border-radius:999px;border:2px solid #2B5B84;background:#F7F4EC;color:#222222;cursor:pointer;');
          btn.addEventListener('click', function () {
            mnsMatSet(pr[1].slice(0));
          });
          btnRow.appendChild(btn);
        })(presets[bi]);
      }
      panel.appendChild(btnRow);
      var readInput = function () {
        var vals = [0, 0, 0, 0], i, v, ok = true;
        for (i = 0; i < 4; i++) {
          v = parseFloat(inputs[i].value);
          if (!isFinite(v)) { ok = false; break; }
          vals[i] = clamp(v, -2, 2);
        }
        if (ok) mnsMatSet(vals);
      };
      for (ii = 0; ii < 4; ii++) {
        inputs[ii].addEventListener('input', readInput);
        inputs[ii].addEventListener('change', readInput);
      }
      mnsPanelInputs = inputs;
      /* #prompt の直後（親要素内）へ置く：waiting 前後・シーク直後でも
         prompt の hidden に左右されず、ステップ中は常時表示できる */
      var host = promptEl.parentNode;
      if (host && typeof host.insertBefore === 'function') {
        host.insertBefore(panel, promptEl.nextSibling || null);
      } else {
        promptEl.appendChild(panel);
      }
      mnsPanel = panel;
      return panel;
    } catch (e) {
      return null;
    }
  }
  var mnsPanelMode = '';
  /* 配置：PCはキャンバス左の絶対配置、スマホはキャンバス直下インライン。
     リサイズ時はモードを判定し直して追従する（描画ごとに呼ばれる） */
  function mnsPanelPlace(panel) {
    try {
      var iw = 0;
      try { iw = (typeof window !== 'undefined' && window.innerWidth) || 0; } catch (e) { iw = 0; }
      var pc = (W >= 640 || iw >= 640);
      var mode = pc ? 'pc' : 'sp';
      var host = null, before = null, moved = false;
      if (pc) {
        if (typeof stageBox !== 'undefined' && stageBox && typeof stageBox.appendChild === 'function') host = stageBox;
      } else {
        var seekEl = null;
        try { seekEl = document.getElementById('seekRow'); } catch (e) { seekEl = null; }
        if (seekEl && seekEl.parentNode) { host = seekEl.parentNode; before = seekEl; }
      }
      if (host && panel.parentNode !== host) { host.insertBefore(panel, before); moved = true; }
      else if (host && before && panel.nextSibling !== before) { host.insertBefore(panel, before); moved = true; }
      if (mode === mnsPanelMode && !moved) return;
      mnsPanelMode = mode;
      var st = panel.style;
      var titleEl = panel.children && panel.children[0] ? panel.children[0] : null;
      var rowEl = panel.children && panel.children[1] ? panel.children[1] : null;
      var btnEl = panel.children && panel.children[2] ? panel.children[2] : null;
      var i, ch;
      if (pc) {
        st.position = 'absolute'; st.left = '3%'; st.top = '50%';
        st.transform = 'translateY(-50%)'; st.width = 'min(30%, 340px)';
        st.zIndex = '6'; st.margin = '0'; st.flexDirection = 'column';
        st.flexWrap = 'nowrap'; st.alignItems = 'center'; st.padding = '10px 12px'; st.gap = '8px';
        if (titleEl) titleEl.style.display = 'block';
        if (rowEl) { rowEl.style.gap = '14px'; rowEl.style.flexWrap = 'wrap'; rowEl.style.justifyContent = 'center'; }
        if (mnsPanelInputs) {
          for (i = 0; i < 4; i++) { mnsPanelInputs[i].style.width = '72px'; mnsPanelInputs[i].style.height = '44px'; mnsPanelInputs[i].style.fontSize = '17px'; }
        }
        if (rowEl && rowEl.children) {
          for (i = 0; i < rowEl.children.length; i++) {
            ch = rowEl.children[i];
            ch.style.padding = '6px 8px'; ch.style.gap = '4px';
            if (ch.children && ch.children[0]) ch.children[0].style.fontSize = '12px';
          }
        }
        if (btnEl) {
          btnEl.style.display = 'flex'; btnEl.style.gridTemplateColumns = '';
          btnEl.style.gap = '7px'; btnEl.style.flexWrap = 'wrap'; btnEl.style.justifyContent = 'center'; btnEl.style.width = '';
          if (btnEl.children) {
            for (i = 0; i < btnEl.children.length; i++) {
              btnEl.children[i].style.minHeight = '42px';
              btnEl.children[i].style.padding = '8px 12px';
              btnEl.children[i].style.fontSize = '14px';
              btnEl.children[i].style.whiteSpace = '';
            }
          }
        }
      } else {
        st.position = 'static'; st.left = ''; st.top = '';
        st.transform = 'none'; st.width = 'auto';
        st.zIndex = ''; st.margin = '6px 0'; st.flexDirection = 'row';
        st.flexWrap = 'wrap'; st.alignItems = 'center'; st.justifyContent = 'space-between';
        st.padding = '6px 8px'; st.gap = '10px';
        if (titleEl) titleEl.style.display = 'none';
        if (rowEl) { rowEl.style.gap = '8px'; rowEl.style.flexWrap = 'nowrap'; rowEl.style.justifyContent = 'center'; }
        if (mnsPanelInputs) {
          for (i = 0; i < 4; i++) { mnsPanelInputs[i].style.width = '56px'; mnsPanelInputs[i].style.height = '34px'; mnsPanelInputs[i].style.fontSize = '16px'; }
        }
        if (rowEl && rowEl.children) {
          for (i = 0; i < rowEl.children.length; i++) {
            ch = rowEl.children[i];
            ch.style.padding = '4px 6px'; ch.style.gap = '2px';
            if (ch.children && ch.children[0]) ch.children[0].style.fontSize = '11px';
          }
        }
        if (btnEl) {
          btnEl.style.display = 'grid'; btnEl.style.gridTemplateColumns = '1fr 1fr';
          btnEl.style.gap = '5px'; btnEl.style.flexWrap = ''; btnEl.style.justifyContent = ''; btnEl.style.width = '132px';
          if (btnEl.children) {
            for (i = 0; i < btnEl.children.length; i++) {
              btnEl.children[i].style.minHeight = '29px';
              btnEl.children[i].style.padding = '4px 6px';
              btnEl.children[i].style.fontSize = '11px';
              btnEl.children[i].style.whiteSpace = 'nowrap';
            }
          }
        }
      }
    } catch (e) { /* スタブ環境では無視 */ }
  }
  function mnsPanelShow() {
    var panel = mnsEnsurePanel();
    if (!panel) return;
    mnsPanelPlace(panel);
    mnsPanelSyncInputs();
    try { panel.style.display = 'flex'; } catch (e) {}
  }
  function mnsSetIter(v) {
    S.mnsIter = clamp(Math.round(v), 0, 12);
    if (typeof nValue !== 'undefined' && nValue) {
      try { nValue.textContent = String(S.mnsIter); } catch (e) {}
    }
  }
  function mnsPRText() {
    var pv = mnsPR(S.mnsIter | 0);
    return (S.mnsIter | 0) + '回 ／ ' + MNS_NAMES.map(function (n, i) {
      return n + ' ' + mnsPct(pv[i]);
    }).join(' ');
  }
  function mnsPromptText() {
    var kind = '';
    try { kind = promptKind(); } catch (e) { kind = ''; }
    if (kind === 'mns_mat') {
      var T = mnsMatTarget();
      return '青（' + mnsFmt(T[0]) + ', ' + mnsFmt(T[2]) + '） ／ 赤（' + mnsFmt(T[1]) + ', ' + mnsFmt(T[3]) + '） ／ 面積倍率 ' + mnsFmt(detOfSafe(T)) + '倍';
    }
    if (kind === 'mns_pr') return mnsPRText();
    return '';
  }
  function mnsSyncReadout() {
    if (typeof readoutEl === 'undefined' || !readoutEl) return;
    var want = mnsPromptText();
    if (!want) return;
    try {
      if (readoutEl.textContent !== want) readoutEl.textContent = want;
    } catch (e) {}
  }

  var MNS_PROMPTS = {
    mns_mat: {
      title: '行列の4つの数字を打ち込んでみよう',
      hint: '4つのマス（青＝横矢印、赤＝縦矢印）に数字を入れるか、下の例ボタンを押すと、矢印と方眼紙・家が動きます。図形がペチャンコか裏返しになる数字を探してみましょう。',
      onShow: function () { mnsPanelShow(); },
      readout: function () { mnsSyncReadout(); }
    },
    mns_pr: {
      title: 'くり返す回数を増やしてみよう',
      hint: 'スライダーで回数を増やすと、新しい点数で配り直すたびに順位が分かれ、やがてピタッと落ち着きます。ページCの人気が40%を超える瞬間を確かめましょう。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: 'くり返す回数',
        min: 0, max: 12, step: 1,
        get: function () { return S.mnsIter | 0; },
        set: function (v) { mnsSetIter(v); },
        format: function (v) { return String(Math.round(v)); },
        valueText: function () { return mnsPRText(); }
      },
      onShow: function () {
        if (typeof nValue !== 'undefined' && nValue) {
          try { nValue.textContent = String(S.mnsIter | 0); } catch (e) {}
        }
      },
      readout: function () { mnsSyncReadout(); }
    }
  };

  /* ================================================================== */
  /* 14ステップ（ナレーションは台本正本と一字一句一致させる）            */
  /* ================================================================== */
  var STEPS_MATNET_STD = [
    {
      id: 'mns1-hook', unit: 'matnet_std', scene: 1, dur: 31840, voiceAt: 0.25,
      speech: '3D ゲームでキャラクターがくるっと振り向く一瞬。じつは裏側では、何万個もの点の場所をぜんぶ計算し直しています。しかもそれを、一秒間に六十回も。点を一個ずつ計算していたら、とても間に合いません。どうやってコンピュータは、何万もの点や、何億ページもの検索順位、さらには最新の AI まで一瞬で計算しているのでしょうか。カギを握るのが、数字を縦と横に並べただけの表、「行列」です。',
      enter: function () { mnsSceneEnter(1, 0); },
      tick: function (p, ms) { mnsSceneTick(1, 0, p, ms, 31840); }
    },
    {
      id: 'mns1-grid', unit: 'matnet_std', scene: 1, dur: 28750, voiceAt: 0.25,
      speech: 'なぜ、たった一枚の数字の表で図形ぜんたいを動かせるのでしょう。秘密は「方眼紙」にあります。方眼紙の上に絵が描かれているとき、マス目を決めているのは、じつはたった二本の短い矢印だけ。「右に一マスの横矢印」と、「上に一マスの縦矢印」です。たとえばキャラの目の位置が「右に二、上に三」なら、横矢印二本ぶんと縦矢印三本ぶんの場所にある、というわけです。',
      enter: function () { mnsSceneEnter(1, 1); },
      tick: function (p, ms) { mnsSceneTick(1, 1, p, ms, 28750); }
    },
    {
      id: 'mns1-scale', unit: 'matnet_std', scene: 1, dur: 41380, voiceAt: 0.25,
      speech: 'そこで、この二本の基準矢印を「どこへ移すか」の行き先だけを、縦二マス、横二マスの表に書いてみます。左の列が青い横矢印の行き先、右の列が赤い縦矢印の行き先です。まず左の列を「右に二、上にゼロ」、右の列を「右にゼロ、上に一」と書いてみましょう。すると青い横矢印が右へ一から二へと伸び、それにつられて方眼紙のマス目ぜんたいが横に二倍へ広がります。上に描かれていた家の絵も、何万個もの点も、ぜんぶ一斉に横に二倍になるんです。',
      enter: function () { mnsSceneEnter(1, 2); },
      tick: function (p, ms) { mnsSceneTick(1, 2, p, ms, 41380); }
    },
    {
      id: 'mns1-rot', unit: 'matnet_std', scene: 1, dur: 33670, voiceAt: 0.25,
      speech: 'では、表の四つの数字を書き換えてみましょう。左の列を「右にゼロ、上に一」にして、青い横矢印を真上へ向けます。右の列は「左にマイナス一、上にゼロ」にして、赤い縦矢印を真左へ向けます。すると二本の矢印につられて、方眼紙ごと家の絵がぴったり九十度回転するんです。行列とは、空間ぜんたいをどう動かすかをたった四つの数字に書き込んだ、「変形レシピの表」だったんです。',
      enter: function () { mnsSceneEnter(1, 3); },
      tick: function (p, ms) { mnsSceneTick(1, 3, p, ms, 33670); }
    },
    {
      id: 'mns1-play', unit: 'matnet_std', scene: 1, dur: 17070, voiceAt: 0.25,
      interactive: true, interactiveKind: 'mns_mat',
      speech: '今度は自分で、行列の四つの数字を直接打ち込んでみましょう。青い横矢印と赤い縦矢印が指定した目盛りへ動き、方眼紙と図形が伸びたり、ペチャンコに潰れたり、裏返ったりする様子を確かめてみてください。',
      enter: function () { mnsSceneEnter(1, 4); },
      tick: function (p, ms) { mnsSceneTick(1, 4, p, ms, 17070); }
    },
    {
      id: 'mns2-compose', unit: 'matnet_std', scene: 2, dur: 40540, voiceAt: 0.25,
      speech: '実際の 3D ゲームでは、キャラクターを「少し大きくして」「三十度回して」「右へ動かして」、さらに「カメラから見た立体を平らな画面へ映す」というように、何段階もの変形を続けて行います。点の一個一個に四回も計算をくり返していたら大変ですが、行列にはすごい特技があります。四枚の変形レシピの表を、あらかじめ掛け合わせて「たった一枚の合体レシピ」にまとめておけるんです。あとは何万個もの点に、その一枚の表をドンッと一回掛けるだけ。だからゲームの画面が毎秒六十回も滑らかに動くんです。',
      enter: function () { mnsSceneEnter(2, 0); },
      tick: function (p, ms) { mnsSceneTick(2, 0, p, ms, 40540); }
    },
    {
      id: 'mns3-search-q', unit: 'matnet_std', scene: 3, dur: 33040, voiceAt: 0.25,
      speech: '行列が表せるのは、図形の動きだけではありません。「どことどこがつながっているか」というネットワークも、そのまま数字の表にできます。たとえばインターネット上にある何億ものページの中から、検索エンジンはどうやって「本当にみんなが頼りにしている大事なページ」を一番上に出しているのでしょう。アイデアはシンプルです。「たくさんのページから紹介されているページは大事。しかも、大事なページから紹介されたページは、もっと大事！」という考え方です。',
      enter: function () { mnsSceneEnter(3, 0); },
      tick: function (p, ms) { mnsSceneTick(3, 0, p, ms, 33040); }
    },
    {
      id: 'mns3-link-table', unit: 'matnet_std', scene: 3, dur: 29140, voiceAt: 0.25,
      speech: 'たとえば四つのページ A、B、C、D があるとします。ページ A から B と C の二か所へリンクが張られていたら、A が持っている人気ポイントを「B に半分、つまり〇・五、C に〇・五配る」と表に書きます。つながっていない D にはゼロ。こうして全ページぶんの「人気の配り方」を縦と横に並べた表も、じつは行列なんです。',
      enter: function () { mnsSceneEnter(3, 1); },
      tick: function (p, ms) { mnsSceneTick(3, 1, p, ms, 29140); }
    },
    {
      id: 'mns3-pr', unit: 'matnet_std', scene: 3, dur: 49060, voiceAt: 0.25,
      speech: 'ところが最初、どのページが本当に人気なのかはまだ誰にも分かりません。だからスタートは全員おなじ、仮の二十五パーセントずつから始めます。そこに「人気の配り方表」、つまり行列を一回掛けると、全員ぶんの点数がリンク先へいっせいに配り直され、人気なページとそうでないページの差がつきます。すると次は、その新しい点数を使ってもう一回配り直します。人気が上がったページからの紹介は重く、人気の低いページからの紹介は軽くなっていくんです。こうして配り直しをくり返すと、やがて「もう一回掛けても点数がほとんど変わらない」ところでピタッと落ち着きます。そこで計算ストップ。これが検索エンジンの順位づけを生んだ仕組みです。',
      enter: function () { mnsSceneEnter(3, 2); },
      tick: function (p, ms) { mnsSceneTick(3, 2, p, ms, 49060); }
    },
    {
      id: 'mns3-play', unit: 'matnet_std', scene: 3, dur: 11150, voiceAt: 0.25,
      interactive: true, interactiveKind: 'mns_pr',
      speech: '行列を掛ける回数を一回ずつ増やして、新しい点数で配り直すたびに順位がくっきり分かれ、やがて動かなくなる様子を確かめてみましょう。',
      enter: function () { mnsSceneEnter(3, 3); },
      tick: function (p, ms) { mnsSceneTick(3, 3, p, ms, 11150); }
    },
    {
      id: 'mns4-ai', unit: 'matnet_std', scene: 4, dur: 43144, voiceAt: 0.25,
      speech: 'そして今、世界を動かしている画像認識 AI や生成 AI の頭脳も、じつは巨大な行列のかたまりです。たとえば写真を見て「猫か犬か」を見分ける AI。まず写真を細かいマス目に分け、明るいマスほど大きい数字、暗いマスほど小さい数字に変えます。そのズラッと並んだ数字の列に、「どこに注目するか」を書き込んだ巨大な行列を掛けます。すると「とがった耳っぽさ」や「ひげっぽさ」といった特徴の点数が一気に出てきて、さらに次の行列を何層も通すことで、「猫九十四パーセント、犬六パーセント」という答えをはじき出すんです。',
      enter: function () { mnsSceneEnter(4, 0); },
      tick: function (p, ms) { mnsSceneTick(4, 0, p, ms, 43144); }
    },
    {
      id: 'mns4-learn', unit: 'matnet_std', scene: 4, dur: 26400, voiceAt: 0.25,
      speech: '最初は表の数字がデタラメなので、猫の写真を見せても「犬！」と間違えてしまいます。そこで「正解は猫だよ」と教え、正解とのズレが小さくなるように、行列の中の何億個もの数字をほんの少しずつ書き直していきます。この「表の数字を調整し続ける作業」こそが、私たちが呼んでいる「AI の学習」の正体なんです。',
      enter: function () { mnsSceneEnter(4, 1); },
      tick: function (p, ms) { mnsSceneTick(4, 1, p, ms, 26400); }
    },
    {
      id: 'mns4-gpu', unit: 'matnet_std', scene: 4, dur: 33750, voiceAt: 0.25,
      speech: 'ここで、歴史を動かした面白い偶然があります。もともと 3D ゲームの画面で、何万もの点に「行列を一斉に掛ける」ためだけに作られた専用チップがあります。それが GPU です。ところが、「巨大な行列を一斉に掛ける」という計算は、3D ゲームと AI で中身がまったく同じでした。そのためゲーム用の GPU をそのまま AI に使ってみたら、計算が一気に何百倍も速くなり、今の AI 革命が起きたんです。',
      enter: function () { mnsSceneEnter(4, 2); },
      tick: function (p, ms) { mnsSceneTick(4, 2, p, ms, 33750); }
    },
    {
      id: 'mns5-wrap', unit: 'matnet_std', scene: 5, dur: 29590, voiceAt: 0.25,
      speech: '方眼紙ごとキャラクターを動かす「変形レシピの表」。ネットのつながりから大事なページを見つけ出す「人気の配り方表」。そして、何億もの数字を書き直して賢くなる「AI の頭脳の表」。一見まったく別の世界に見える 3D ゲーム、検索エンジン、AI の三つは、じつはぜんぶ「たくさんの数字を表にまとめて一気に計算する」行列という一つの道具でつながっていたんです。',
      enter: function () { mnsSceneEnter(5, 0); },
      tick: function (p, ms) { mnsSceneTick(5, 0, p, ms, 29590); }
    }
  ];

  /* 高校数学メモ（新5シーン構成） */
  var MNS_MATH_NOTES = {
    1: {
      title: '行列は「行き先」の表',
      eqs: '行列 [a b / c d]：左列＝(a, c)、右列＝(b, d)\n点 (x, y) → (ax + by, cx + dy)\n行列式 ad − bc ＝面積倍率',
      body: '2本の基準矢印（1,0）と（0,1）の行き先を書くと、方眼紙ぜんたいの変形が決まります。行列式が0ならペチャンコ、負なら裏返ります。詳しい計算は厳密版で扱います。'
    },
    2: {
      title: '変形を1枚に合体',
      eqs: 'M = Mカメラ M移動 M回転 M拡大\n先に1枚へ合成しておく\n点には1回の掛け算だけでよい',
      body: '拡大・回転・移動・カメラ映写のような何段階もの変形も、あらかじめ1つの行列に掛け合わせておけます。3Dゲームが毎秒60回動くのはこのためです。'
    },
    3: {
      title: 'ページランク',
      eqs: 'p(k+1) = M p(k)\np(0) = (0.25, 0.25, 0.25, 0.25)\n変化がほぼ0になったら計算ストップ',
      body: 'リンクの割合を並べた配り方行列（各列の合計は1）を使って人気を配り直し続けると、点数がほとんど変わらなくなり、大事なページの順位が決まります。'
    },
    4: {
      title: 'AIとGPUは行列計算',
      eqs: '画像 ＝ 0〜255 の数字の列\n巨大な行列を何層も通して特徴を計算\n学習＝誤差が減るよう数字を書き直す\nGPU は並列計算の専門チップ',
      body: 'ニューラルネットワークは行列とベクトルの掛け算の積み重ねです。GPUは3Dゲーム用に「行列を一斉に掛ける」ために生まれ、そのままAI計算を何百倍も速くしました。'
    },
    5: {
      title: 'まとめ：数字の表という1本の軸',
      eqs: '変形レシピの表（3Dゲーム）\n人気の配り方表（検索）\n頭脳の表（AI・学習）',
      body: '図形の動き、検索の順位、AIの頭脳は、ぜんぶ「たくさんの数字を表にまとめて一気に計算する」行列でつながっています。'
    }
  };

  /* ミッション（体験のお題） */
  var MNS_MISSION_GOALS = {
    mns_mat: {
      goal: 'お題：4つの数字を打ち込んで、図形が「ペチャンコ（面積 0 倍）」か「裏返し（面積がマイナス）」になる行列を作ってみよう',
      clearText: 'クリア！ペチャンコ（面積0）か裏返し（面積マイナス）になった！',
      check: function () {
        var det = detOfSafe(mnsMatTarget());
        return Math.abs(det) < 0.01 || det < -0.01;
      }
    },
    mns_pr: {
      goal: 'お題：表を掛ける回数を増やして、ページ C の人気が 40% を超えてピタッと落ち着く瞬間を確かめよう',
      clearText: 'クリア！ページCの人気が40%を超えて、ピタッと落ち着いた！',
      check: function () {
        return mnsPR(S.mnsIter | 0)[2] > 0.40 && (S.mnsIter | 0) >= 6;
      }
    }
  };

  /* ================================================================== */
  /* 登録                                                                */
  /* ================================================================== */
  mnsResetAll();

  registerExternalUnit({
    key: 'matnet_std',
    order: 16,
    hiddenCard: true,
    title: '行列とネットワーク — たった4つの数字で方眼紙・検索・AIを動かす表',
    short: '行列・網',
    sub: '— 横矢印と縦矢印の行き先で、方眼紙も順位もAIも動かす',
    sceneTitles: {
      1: 'たった 4 つの数字で、方眼紙ごと動かす仕組み',
      2: '3D ゲームが毎秒 60 回なめらかに動くワケ',
      3: 'つながりも表になる——検索エンジンの秘密',
      4: 'AI の頭脳と、ゲーム用チップ GPU のすごい偶然',
      5: 'ゲーム・検索・AI を貫く「数字の表」'
    },
    total: 5,
    endTitle: 'ぜんぶ「数字の表」でつながっていた',
    endText: '方眼紙ごとキャラクターを動かす「変形レシピの表」。ネットのつながりから大事なページを見つけ出す「人気の配り方表」。そして、何億もの数字を書き直して賢くなる「AI の頭脳の表」。3Dゲーム、検索エンジン、AIは、ぜんぶ行列という一つの道具でつながっていました。',
    canvasLabel: '紙に描いた手描き風のアニメーション。回転する3Dキャラクターと点1万個×毎秒60回のカウンタ、方眼紙の上の家と青の横矢印・赤の縦矢印、左列青・右列赤の2×2行列カードから横2倍と90°回転をゆっくり示すアニメーション、4マス直接入力で方眼紙がペチャンコや裏返しにもなる体験、拡大・回転・移動・カメラの4表が1枚の合体レシピになる図、リンクが集まるページC、4×4人気の配り方表、仮の25%から配り直してピタッと落ち着くページランクと回数スライダーの体験、明暗の数字240・180・30・0で塗られた猫のマス目と巨大な行列・耳とひげの特徴・猫94%、学習で表の数字を書き直す様子、3DゲームとAIへつながるGPUチップ、中央の行列から3枚のカードへつながるまとめを5つのシーンで表示します。',
    /* 厳密版（matnet）の事例図鑑アイコンをそのまま使う。未登録なら null */
    exGlyph: function (a, b, c, d, e) {
      return UNITS.matnet && UNITS.matnet.exGlyph ? UNITS.matnet.exGlyph(a, b, c, d, e) : null;
    },
    steps: STEPS_MATNET_STD,
    audioMs: STD_AUDIO_MS,
    prompts: MNS_PROMPTS,
    mathNotes: MNS_MATH_NOTES,
    missionGoals: MNS_MISSION_GOALS,
    draw: function () {
      if (S.mns1A > 0.01) mns1Draw(S.mns1A);
      else mnsPanelHide();
      if (S.mns2A > 0.01) mns2Draw(S.mns2A);
      if (S.mns3A > 0.01) mns3Draw(S.mns3A);
      if (S.mns4A > 0.01) mns4Draw(S.mns4A);
      if (S.mns5A > 0.01) mns5Draw(S.mns5A);
    },
    resetState: function () { mnsResetAll(); },
    resetStep: function (st) { mnsResetStep(st); },
    alphas: [
      ['mns1A', 'mns1AT'], ['mns2A', 'mns2AT'], ['mns3A', 'mns3AT'],
      ['mns4A', 'mns4AT'], ['mns5A', 'mns5AT']
    ]
  });
}());
