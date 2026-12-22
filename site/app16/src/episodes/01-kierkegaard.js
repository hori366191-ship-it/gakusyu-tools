/* 学問小話 第1話：キルケゴール『死に至る病』
 * 濃紺アカデミック × 古金の幾何学線とキネティック・タイポグラフィ
 * 全 30 ステップを実音声進捗 p 1 本で駆動する。
 */
(function () {
  'use strict';

  var G = '#D9B464';
  var INK = '#F2EFE9';
  var LIGHT = '#9AA9C4';
  var CYAN = '#67C3E0';
  var CRIM = '#DF6D6D';
  var AMB = '#E8A855';
  var SURF = '#14223D';
  var PI = Math.PI;
  var TAU = Math.PI * 2;

  var SCENE_TITLES = [
    '冒頭の定義――世界で最も奇妙な一節',
    '総合と自己――「モノ」ではなく「働き」としての自分',
    '与えられた土台――なぜ絶望に「ふたつ」の形が生まれるのか',
    '「死に至る病」の正体――気分ではなく、関係の仕組みの乱れ',
    '気づかない絶望――なぜ「悩みがない」ことが病なのか',
    '病になりうることの誇り、そして最上階「二階」の公式',
    '生活と学問をつなぐ橋――もう一度、冒頭の定義を読む'
  ];

  /* ================================================================== */
  /* 共通ユーティリティ                                                   */
  /* ================================================================== */
  function Cue(p, a, b) { return clamp((p - a) / Math.max(0.001, b - a), 0, 1); }
  function eo(p, a, b) { return easeOutCubic(Cue(p, a, b)); }
  function eio(p, a, b) { return easeInOutCubic(Cue(p, a, b)); }
  function pulse(p, k) { return REDUCED ? 0.5 : 0.5 + 0.5 * Math.sin(p * TAU * (k || 1)); }

  function txt(ctx, s, x, y, size, font, color, alpha, align, baseline, style) {
    if (!s) return;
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

  function underlineOcc(ctx, line, kw, x0, y, font, size, color, alpha) {
    if (!line || !kw || alpha <= 0.004) return;
    ctx.save();
    ctx.font = size + 'px ' + font;
    var base = ctx.globalAlpha;
    var idx = line.indexOf(kw);
    while (idx >= 0) {
      var pre = ctx.measureText(line.slice(0, idx)).width;
      var w = ctx.measureText(kw).width;
      ctx.globalAlpha = clamp(base * alpha, 0, 1);
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x0 + pre, y + 7);
      ctx.lineTo(x0 + pre + w, y + 7);
      ctx.stroke();
      idx = line.indexOf(kw, idx + kw.length);
    }
    ctx.restore();
  }

  function line(ctx, x1, y1, x2, y2, color, lw, alpha, dash) {
    if (alpha !== undefined && alpha <= 0.004) return;
    ctx.save();
    if (alpha !== undefined) ctx.globalAlpha = clamp(ctx.globalAlpha * clamp(alpha, 0, 1), 0, 1);
    ctx.strokeStyle = color;
    ctx.lineWidth = lw || 1;
    if (dash) ctx.setLineDash(dash);
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.restore();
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

  function roundRectPath(ctx, x, y, w, h, r) {
    r = Math.min(r || 0, Math.abs(w) / 2, Math.abs(h) / 2);
    ctx.beginPath();
    if (!r) { ctx.rect(x, y, w, h); return; }
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function ring(ctx, cx, cy, r, color, lw, alpha, dash, dashOff) {
    if (alpha !== undefined && alpha <= 0.004) return;
    if (!(r > 0.2)) return;
    ctx.save();
    if (alpha !== undefined) ctx.globalAlpha = clamp(ctx.globalAlpha * clamp(alpha, 0, 1), 0, 1);
    ctx.strokeStyle = color; ctx.lineWidth = lw || 1.5;
    if (dash) { ctx.setLineDash(dash); ctx.lineDashOffset = dashOff || 0; }
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.stroke();
    ctx.restore();
  }

  function disc(ctx, cx, cy, r, color, alpha) {
    if (alpha !== undefined && alpha <= 0.004) return;
    if (!(r > 0.2)) return;
    ctx.save();
    if (alpha !== undefined) ctx.globalAlpha = clamp(ctx.globalAlpha * clamp(alpha, 0, 1), 0, 1);
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.fill();
    ctx.restore();
  }

  function arcStroke(ctx, cx, cy, r, a0, a1, color, lw, alpha, dash) {
    if (alpha !== undefined && alpha <= 0.004) return;
    ctx.save();
    if (alpha !== undefined) ctx.globalAlpha = clamp(ctx.globalAlpha * clamp(alpha, 0, 1), 0, 1);
    ctx.strokeStyle = color; ctx.lineWidth = lw || 1.5;
    if (dash) ctx.setLineDash(dash);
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

  function arrow(ctx, x1, y1, x2, y2, color, lw, alpha, head, dashOff) {
    if (alpha !== undefined && alpha <= 0.004) return;
    var ang = Math.atan2(y2 - y1, x2 - x1);
    line(ctx, x1, y1, x2, y2, color, lw || 2, alpha, dashOff !== undefined ? [7, 7] : null);
    arrowHead(ctx, x2, y2, ang, head || 9, color, alpha);
  }

  function bezierPoint(a, b, c, d, t) {
    var u = 1 - t;
    return {
      x: u * u * u * a.x + 3 * u * u * t * b.x + 3 * u * t * t * c.x + t * t * t * d.x,
      y: u * u * u * a.y + 3 * u * u * t * b.y + 3 * u * t * t * c.y + t * t * t * d.y
    };
  }
  function bezierArrow(ctx, p0, c1, c2, p1, prog, color, lw, alpha, head, dashed, dashOff) {
    if (prog <= 0.004 || (alpha !== undefined && alpha <= 0.004)) return;
    ctx.save();
    if (alpha !== undefined) ctx.globalAlpha = clamp(ctx.globalAlpha * clamp(alpha, 0, 1), 0, 1);
    ctx.strokeStyle = color; ctx.lineWidth = lw || 2;
    if (dashed) { ctx.setLineDash([6, 8]); ctx.lineDashOffset = dashOff || 0; }
    ctx.beginPath();
    var N = 36, last = null, prev = null;
    for (var i = 0; i <= N; i++) {
      var t = (i / N) * prog;
      var pt = bezierPoint(p0, c1, c2, p1, t);
      if (i === 0) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y);
      prev = last; last = pt;
    }
    ctx.stroke();
    ctx.restore();
    if (prev && last) arrowHead(ctx, last.x, last.y, Math.atan2(last.y - prev.y, last.x - prev.x), head || 10, color, alpha);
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

  /* ================================================================== */
  /* 背景・ヘッダ                                                         */
  /* ================================================================== */
  var STARS = (function () {
    var a = [];
    for (var i = 0; i < 78; i++) {
      var s = Math.sin(i * 127.1 + 7.3) * 43758.5453;
      var t = Math.sin(i * 311.7 + 11.9) * 43758.5453;
      a.push({
        x: (s - Math.floor(s)) * 1280,
        y: (t - Math.floor(t)) * 720,
        r: 0.55 + (i % 4) * 0.32,
        ph: i * 1.37,
        gold: (i % 5) === 0
      });
    }
    return a;
  })();

  function drawBackdrop(ctx, p, sceneNo) {
    ctx.save();
    var g = ctx.createLinearGradient(0, 0, 0, 720);
    g.addColorStop(0, 'rgba(13,24,47,0.72)');
    g.addColorStop(0.5, 'rgba(10,18,36,0.28)');
    g.addColorStop(1, 'rgba(4,8,18,0.82)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1280, 720);

    /* 方眼（藍図） */
    ctx.strokeStyle = 'rgba(242,239,233,0.038)';
    ctx.lineWidth = 1;
    for (var x = 40; x < 1280; x += 80) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 720); ctx.stroke();
    }
    for (var y = 0; y < 720; y += 80) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke();
    }
    /* 星図の微光 */
    for (var i = 0; i < STARS.length; i++) {
      var st = STARS[i];
      var tw = 0.22 + 0.34 * (0.5 + 0.5 * Math.sin(p * TAU * 1.1 + st.ph));
      if (REDUCED) tw = 0.34;
      ctx.globalAlpha = tw;
      ctx.fillStyle = st.gold ? G : '#DCE6F5';
      ctx.fillRect(st.x, st.y, st.r, st.r);
    }
    ctx.globalAlpha = 1;

    /* シーン別の淡い色光 */
    if (sceneNo === 4) {
      var gr = ctx.createRadialGradient(1080, 560, 20, 1080, 560, 420);
      gr.addColorStop(0, 'rgba(223,109,109,0.10)');
      gr.addColorStop(1, 'rgba(223,109,109,0)');
      ctx.fillStyle = gr; ctx.fillRect(0, 0, 1280, 720);
    } else if (sceneNo === 5 || sceneNo === 6) {
      var gr2 = ctx.createRadialGradient(640, 120, 20, 640, 120, 520);
      gr2.addColorStop(0, 'rgba(217,180,100,0.07)');
      gr2.addColorStop(1, 'rgba(217,180,100,0)');
      ctx.fillStyle = gr2; ctx.fillRect(0, 0, 1280, 720);
    } else if (sceneNo === 1 || sceneNo === 7) {
      var gr3 = ctx.createRadialGradient(640, 360, 60, 640, 360, 640);
      gr3.addColorStop(0, 'rgba(217,180,100,0.05)');
      gr3.addColorStop(1, 'rgba(217,180,100,0)');
      ctx.fillStyle = gr3; ctx.fillRect(0, 0, 1280, 720);
    }

    /* 四隅のビネット */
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

  function pageCorners(ctx, alpha) {
    if (alpha <= 0.004) return;
    ctx.save();
    ctx.globalAlpha = clamp(ctx.globalAlpha * alpha, 0, 1);
    ctx.strokeStyle = 'rgba(217,180,100,0.55)';
    ctx.lineWidth = 1.4;
    var x0 = 56, y0 = 92, x1 = 1224, y1 = 664, L = 26;
    [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]].forEach(function (c) {
      ctx.beginPath();
      ctx.moveTo(c[0] + c[2] * L, c[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(c[0], c[1] + c[3] * L);
      ctx.stroke();
    });
    ctx.restore();
  }

  /* ================================================================== */
  /* Scene 1：原典全文の組版                                              */
  /* ================================================================== */
  var S1_CUES = [
    [0, 0.0874, 0.1763, 0.2747, 0.3658, 0.5151, 0.7505],
    [0, 0.5498, 0.7507],
    [0, 0.4332, 0.6720],
    [0, 0.2892, 0.7028, 0.8208]
  ];
  var S1_KWS = [
    { 4: [{ t: '自己自身に関係する関係', p: 0.3993 }], 5: [{ t: '関係が自己自身に関係する', p: 0.5858 }] },
    { 0: [{ t: '総合', p: 0.3507 }] },
    { 0: [{ t: '消極的統一', p: 0.1085 }], 2: [{ t: '積極的な第三者', p: 0.8324 }] },
    { 2: [{ t: '派生的な、措定された関係', p: 0.746 }] }
  ];
  var S1_SENT = [
    [
      '「人間は精神である。',
      'だが、精神とは何か。',
      '精神とは自己である。',
      'だが、自己とは何か。',
      '自己とは、自己自身に関係する関係である。',
      'あるいは、関係において、関係が自己自身に関係する、そのことである。',
      '自己とは関係そのものではなく、関係が自己自身に関係する、そのことである。」'
    ],
    [
      '「人間は、無限と有限、時間的なものと永遠的なもの、自由と必然の総合、要するにひとつの総合である。',
      '総合とはふたつのもののあいだの関係である。',
      'このように見られたかぎりでは、人間はまだ自己ではない。」'
    ],
    [
      '「ふたつのもののあいだの関係において、関係は消極的統一としての第三者であり、ふたつのものはこの関係に関係し、また関係において関係に関係する。',
      'こうして魂という規定のもとでは、魂と肉体との関係はひとつの関係である。',
      'これに反して、関係が自己自身に関係するとき、この関係は積極的な第三者であり、これこそが自己なのである。」'
    ],
    [
      '「このように自己自身に関係する関係、すなわち自己は、みずから自分を措定したか、それとも他者によって措定されたかの、いずれかでなければならない。',
      '自己自身に関係する関係が他者によって措定されているならば、その関係はなるほど第三者ではあるが、しかしこの関係、この第三者は、さらにまたひとつの関係であって、この関係全体を措定したところのものに関係するのである。',
      '人間の自己とは、このような派生的な、措定された関係である。',
      'すなわち、自己自身に関係し、しかも自己自身に関係しつつ、他者に関係する関係なのである。」'
    ]
  ];
  var S1_RESID = [
    [],
    ['1/4　人間は精神である。精神とは自己である。自己とは、自己自身に関係する関係である。'],
    [
      '1/4　人間は精神である。精神とは自己である。自己とは、自己自身に関係する関係である。',
      '2/4　人間は、無限と有限、時間的なものと永遠的なもの、自由と必然の総合である。'
    ],
    [
      '1/4　人間は精神である。精神とは自己である。自己とは、自己自身に関係する関係である。',
      '2/4　人間は、無限と有限、時間的なものと永遠的なもの、自由と必然の総合である。',
      '3/4　関係は消極的統一としての第三者であり、自己自身に関係するとき、積極的な第三者であり、これこそが自己なのである。'
    ]
  ];

  function drawSentenceStack(ctx, p, seg, x, areaTop, areaH, maxW, size, lineH, gap) {
    var sentences = S1_SENT[seg], cues = S1_CUES[seg], kws = S1_KWS[seg];
    ctx.save();
    ctx.font = size + 'px ' + TITLE_FONT;
    var layouts = [], total = 0, i, j;
    for (i = 0; i < sentences.length; i++) {
      var ls = wrapLines(ctx, sentences[i], TITLE_FONT, size, maxW);
      layouts.push(ls);
      total += ls.length * lineH + (i < sentences.length - 1 ? gap : 0);
    }
    ctx.restore();
    var y = areaTop + Math.max(0, (areaH - total) / 2) + size * 0.82;
    for (i = 0; i < sentences.length; i++) {
      var inA = Cue(p, cues[i], cues[i] + 0.028);
      var nextC = (i + 1 < cues.length) ? cues[i + 1] : 1.2;
      var active = (p >= cues[i]) && (p < nextC);
      if (inA > 0.004) {
        var a = (active ? 1 : 0.48) * inA;
        for (j = 0; j < layouts[i].length; j++) {
          var ly = y + j * lineH;
          if (active) {
            ctx.save();
            ctx.shadowColor = REDUCED ? 'rgba(217,180,100,0.25)' : 'rgba(217,180,100,0.55)';
            ctx.shadowBlur = REDUCED ? 4 : 12;
            txt(ctx, layouts[i][j], x, ly, size, TITLE_FONT, INK, a, 'left');
            ctx.restore();
          } else {
            txt(ctx, layouts[i][j], x, ly, size, TITLE_FONT, INK, a, 'left');
          }
          if (kws && kws[i]) {
            var uw = active ? 1 : 0.4;
            for (var k = 0; k < kws[i].length; k++) {
              var kd = kws[i][k];
              var uA = uw * Cue(p, kd.p, kd.p + 0.055) * inA;
              underlineOcc(ctx, layouts[i][j], kd.t, x, ly, TITLE_FONT, size, G, uA);
            }
          }
        }
        if (active) {
          var dotA = inA * (0.6 + 0.4 * pulse(p, 1.4));
          disc(ctx, x - 22, y + lineH * 0.18, 3.2, G, dotA);
        }
      }
      y += layouts[i].length * lineH + gap;
    }
  }

  function drawS1Residual(ctx, p, seg, fade) {
    var rows = S1_RESID[seg];
    if (!rows || !rows.length) return;
    var a = (1 - fade) * 0.9;
    for (var i = 0; i < rows.length; i++) {
      txt(ctx, rows[i], 106, 112 + i * 22, fsAxis(), TITLE_FONT, LIGHT, a * 0.62, 'left');
    }
    line(ctx, 100, 112 + rows.length * 22 - 8, 1180, 112 + rows.length * 22 - 8, G, 1, 0.22 * (1 - fade));
  }

  function drawClassicCollate(ctx, alpha, bibAlpha) {
    if (alpha <= 0.004) return;
    ctx.save();
    ctx.globalAlpha = clamp(ctx.globalAlpha * alpha, 0, 1);
    rectStroke(ctx, 84, 94, 1112, 552, 'rgba(217,180,100,0.38)', 1.2, 1, 3);
    line(ctx, 630, 140, 630, 616, 'rgba(217,180,100,0.22)', 1, 1);
    /* 左カラム：1/4 + 2/4 */
    var y = 158;
    for (var s = 0; s < 2; s++) {
      var text = S1_SENT[s].join('');
      var lines = wrapLines(ctx, text, TITLE_FONT, fsAxis(), 486);
      for (var i = 0; i < lines.length; i++) {
        txt(ctx, lines[i], 112, y, fsAxis(), TITLE_FONT, INK, 0.93, 'left');
        y += 26;
      }
      y += 12;
    }
    /* 右カラム：3/4 + 4/4 */
    y = 158;
    for (var s2 = 2; s2 < 4; s2++) {
      var text2 = S1_SENT[s2].join('');
      var lines2 = wrapLines(ctx, text2, TITLE_FONT, fsAxis(), 480);
      for (var j = 0; j < lines2.length; j++) {
        txt(ctx, lines2[j], 656, y, fsAxis(), TITLE_FONT, INK, 0.93, 'left');
        y += 26;
      }
      y += 12;
    }
    line(ctx, 112, 622, 1170, 622, 'rgba(217,180,100,0.28)', 1, 1);
    txt(ctx, '『死に至る病』第一篇 A・冒頭「自己の定義」全文', 112, 634, fsAxis(), FONT, LIGHT, 0.8, 'left');
    ctx.restore();
    if (bibAlpha > 0.004) {
      txt(ctx, 'Søren Kierkegaard, Sygdommen til Døden (1849)', 1170, 116, fsNote(), TITLE_FONT, G, 0.95 * bibAlpha, 'right', 'alphabetic', 'italic');
    }
  }

  function drawS1Frame(ctx, p) {
    pageCorners(ctx, Cue(p, 0.01, 0.10));
    line(ctx, 100, 96, 100, 650, G, 1, 0.14);
  }

  function d_kg1_text1(ctx, p) {
    drawHeader(ctx, 1, '原典 1/4　精神・自己・自己関係');
    drawS1Frame(ctx, p);
    drawSentenceStack(ctx, p, 0, 124, 186, 430, 1020, fsTitle(), 42, 8);
  }

  function d_kg1_text2(ctx, p) {
    drawHeader(ctx, 1, '原典 2/4　人間は総合である');
    drawS1Frame(ctx, p);
    drawS1Residual(ctx, p, 1, 0);
    drawSentenceStack(ctx, p, 1, 124, 186, 430, 1020, fsTitle(), 42, 10);
  }

  function d_kg1_text3(ctx, p) {
    drawHeader(ctx, 1, '原典 3/4　消極的統一と積極的な第三者');
    drawS1Frame(ctx, p);
    drawS1Residual(ctx, p, 2, 0);
    /* 関係に関係するリズムの共鳴罫線 */
    var res = Cue(p, 0.03, 0.22) * (1 - Cue(p, 0.40, 0.55));
    for (var i = 0; i < 4; i++) {
      var rr = 120 + i * 74 + (REDUCED ? 0 : 6 * Math.sin(p * 6 + i));
      arcStroke(ctx, 140, 420, rr, -0.9, 0.5, G, 1, 0.10 * res * (1 - i * 0.16));
    }
    drawSentenceStack(ctx, p, 2, 124, 186, 430, 1020, fsTitle(), 42, 8);
  }

  function d_kg1_text4(ctx, p) {
    drawHeader(ctx, 1, '原典 4/4　派生的な、措定された関係');
    drawS1Frame(ctx, p);
    var oldF = Cue(p, 0.935, 0.96);
    if (oldF < 0.999) {
      ctx.save();
      ctx.globalAlpha *= (1 - oldF);
      drawS1Residual(ctx, p, 3, Cue(p, 0.935, 0.955));
      drawSentenceStack(ctx, p, 3, 124, 186, 430, 1020, fsTitle(), 42, 8);
      ctx.restore();
    }
    drawClassicCollate(ctx, Cue(p, 0.955, 0.98), Cue(p, 0.965, 0.985));
  }

  function d_kg1_hook(ctx, p) {
    drawHeader(ctx, 1, '問い　呪文のような一節と、私たちの日常');
    pageCorners(ctx, Cue(p, 0.01, 0.08));
    /* 左：全文の小さな書物ページ */
    var leftA = Cue(p, 0.005, 0.06);
    rectStroke(ctx, 66, 96, 572, 576, 'rgba(217,180,100,0.32)', 1.2, 0.9 * leftA, 3);
    txt(ctx, '冒頭の定義（全文）', 88, 120, fsAxis(), FONT, G, 0.9 * Cue(p, 0.01, 0.06), 'left');
    var y = 146, fullA = Cue(p, 0.02, 0.10);
    for (var s = 0; s < 4; s++) {
      var lines = wrapLines(ctx, S1_SENT[s].join(''), TITLE_FONT, fsAxis(), 530);
      for (var i = 0; i < lines.length; i++) {
        txt(ctx, lines[i], 88, y, fsAxis(), TITLE_FONT, INK, 0.86 * fullA, 'left');
        y += 21;
      }
      y += 3;
    }
    /* 文[0]：作品と時代 */
    var a0 = Cue(p, 0.005, 0.05);
    rectStroke(ctx, 652, 100, 560, 74, 'rgba(217,180,100,0.45)', 1.2, a0, 4);
    rectFill(ctx, 652, 100, 560, 74, 'rgba(20,34,61,0.5)', 0.7 * a0, 4);
    txt(ctx, '1849年・デンマーク　『死に至る病』', 678, 132, fsNote(), TITLE_FONT, G, 0.97 * a0, 'left');
    txt(ctx, 'その最初のページに書かれた「自己の定義」', 678, 158, fsAxis(), FONT, LIGHT, 0.9 * Cue(p, 0.10, 0.18), 'left');
    /* 文[1]：数式か呪文のように */
    var a1 = Cue(p, 0.3303, 0.37);
    txt(ctx, '「まるで数式か、呪文のように聞こえる」', 664, 226, fsValue(), TITLE_FONT, INK, 0.97 * a1, 'left');
    line(ctx, 664, 240, 664 + 420 * eo(p, 0.3303, 0.40), 240, G, 1.2, 0.55 * a1);
    /* 文[2]：わざと難しく書いたのではない */
    var a2 = Cue(p, 0.4165, 0.455);
    txt(ctx, 'けれど、わざと難しく書いたのではない', 664, 286, fsNote(), FONT, LIGHT, 0.95 * a2, 'left');
    /* 文[3]：身近な問いの奥にある仕組み */
    var a3f = 1 - 0.55 * Cue(p, 0.78, 0.84);
    var a3a = Cue(p, 0.5145, 0.55) * a3f;
    var a3b = Cue(p, 0.5496, 0.585) * a3f;
    var a3c = Cue(p, 0.5798, 0.615) * a3f;
    var a3d = Cue(p, 0.615, 0.66) * a3f;
    txt(ctx, 'ふだん感じる', 664, 340, fsAxis(), FONT, LIGHT, 0.9 * a3a, 'left');
    txt(ctx, '「自分とは何か」', 664, 376, fsValue(), TITLE_FONT, INK, 0.97 * a3b, 'left');
    txt(ctx, '「なぜ人は苦しむのか」', 664, 414, fsValue(), TITLE_FONT, INK, 0.97 * a3c, 'left');
    txt(ctx, 'その気持ちの奥にある仕組みを解き明かす', 664, 452, fsNote(), FONT, LIGHT, 0.92 * a3d, 'left');
    /* 文[4]：難解な一節と身近な経験のあいだに橋をかける */
    var a4 = Cue(p, 0.7718, 0.81);
    if (a4 > 0.004) {
      rectStroke(ctx, 648, 486, 566, 150, 'rgba(217,180,100,0.55)', 1.4, a4, 6);
      rectFill(ctx, 648, 486, 566, 150, 'rgba(20,34,61,0.55)', 0.7 * a4, 6);
      txt(ctx, '今日は、この難解な一節と', 676, 528, fsValue(), TITLE_FONT, G, a4, 'left');
      txt(ctx, '私たちの身近な経験のあいだに橋をかける', 676, 568, fsValue(), TITLE_FONT, G, 0.97 * Cue(p, 0.78, 0.82), 'left');
      /* 橋のアーチ */
      var br = Cue(p, 0.8691, 0.91);
      if (br > 0.004) {
        var bx0 = 690, bx1 = lerp(690, 1140, eo(p, 0.80, 0.88));
        ctx.save();
        ctx.strokeStyle = G; ctx.lineWidth = 2.2;
        ctx.globalAlpha = clamp(0.9 * br, 0, 1);
        ctx.beginPath();
        ctx.moveTo(bx0, 606);
        ctx.quadraticCurveTo((bx0 + bx1) / 2, 582, bx1, 606);
        ctx.stroke();
        ctx.restore();
        var dx = lerp(bx0, bx1, eo(p, 0.8691, 0.90));
        disc(ctx, dx, 596, 4, '#F8E7BC', br);
      }
    }
  }

  /* ================================================================== */
  /* Scene 2：総合と自己                                                  */
  /* ================================================================== */
  var PH_V = [
    [-1, 1.618, 0], [1, 1.618, 0], [-1, -1.618, 0], [1, -1.618, 0],
    [0, -1, 1.618], [0, 1, 1.618], [0, -1, -1.618], [0, 1, -1.618],
    [1.618, 0, -1], [1.618, 0, 1], [-1.618, 0, -1], [-1.618, 0, 1]
  ];
  var PH_E = (function () {
    var e = [];
    for (var i = 0; i < PH_V.length; i++) {
      for (var j = i + 1; j < PH_V.length; j++) {
        var dx = PH_V[i][0] - PH_V[j][0], dy = PH_V[i][1] - PH_V[j][1], dz = PH_V[i][2] - PH_V[j][2];
        var d2 = dx * dx + dy * dy + dz * dz;
        if (d2 > 3.7 && d2 < 4.3) e.push([i, j]);
      }
    }
    return e;
  })();

  function drawPolyhedron(ctx, cx, cy, R, rot, color, alpha, dashed, crack, spread) {
    if (alpha <= 0.004) return;
    var pts = [], i;
    var ca = Math.cos(rot), sa = Math.sin(rot);
    var cb = Math.cos(0.42), sb = Math.sin(0.42);
    for (i = 0; i < PH_V.length; i++) {
      var v = PH_V[i];
      var x1 = v[0] * ca + v[2] * sa;
      var z1 = -v[0] * sa + v[2] * ca;
      var y1 = v[1] * cb - z1 * sb;
      var z2 = v[1] * sb + z1 * cb;
      var sc = 1 / (1 + z2 * 0.14);
      var n = Math.sqrt(x1 * x1 + y1 * y1) || 1;
      var ox = x1 + (x1 / n) * (spread || 0) * 0.35;
      var oy = y1 + (y1 / n) * (spread || 0) * 0.35;
      pts.push({ x: cx + ox * R * 0.66 * sc, y: cy - oy * R * 0.66 * sc, z: z2 });
    }
    ctx.save();
    ctx.globalAlpha = clamp(ctx.globalAlpha * alpha, 0, 1);
    /* 奥行きの淡い面 */
    var g = ctx.createRadialGradient(cx - R * 0.25, cy - R * 0.3, 8, cx, cy, R * 0.82);
    g.addColorStop(0, 'rgba(217,180,100,0.10)');
    g.addColorStop(1, 'rgba(217,180,100,0.01)');
    ctx.fillStyle = g;
    ctx.beginPath();
    for (i = 0; i < pts.length; i++) {
      var a0 = Math.atan2(pts[i].y - cy, pts[i].x - cx);
      var rr = Math.sqrt((pts[i].x - cx) * (pts[i].x - cx) + (pts[i].y - cy) * (pts[i].y - cy));
      ctx[i === 0 ? 'moveTo' : 'lineTo'](cx + Math.cos(a0) * rr, cy + Math.sin(a0) * rr);
    }
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.1;
    if (dashed) ctx.setLineDash([5, 8]);
    for (i = 0; i < PH_E.length; i++) {
      var a = pts[PH_E[i][0]], b = pts[PH_E[i][1]];
      var depth = (a.z + b.z) * 0.5;
      ctx.globalAlpha = clamp(ctx.globalAlpha * (0.55 + (depth < 0 ? 0.4 : 0.15)), 0, 1);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
    ctx.restore();
    if (crack > 0.004) {
      var cracks = [
        [[-0.1, -0.15], [0.18, 0.05], [0.05, 0.32], [0.36, 0.52]],
        [[0.05, 0.12], [-0.25, 0.28], [-0.18, 0.58]],
        [[-0.05, -0.2], [-0.42, -0.35], [-0.55, -0.12]]
      ];
      ctx.save();
      ctx.strokeStyle = '#F6E6BF'; ctx.lineWidth = 1.6;
      ctx.globalAlpha = clamp(ctx.globalAlpha * 0.9 * crack, 0, 1);
      for (var c = 0; c < cracks.length; c++) {
        var seg = cracks[c];
        ctx.beginPath();
        ctx.moveTo(cx + seg[0][0] * R, cy + seg[0][1] * R);
        for (var j = 1; j < seg.length; j++) {
          ctx.lineTo(cx + seg[j][0] * R, cy + seg[j][1] * R);
        }
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function d_kg2_substance(ctx, p) {
    drawHeader(ctx, 2, '「自分」を「モノ」のように考えてしまう');
    var inA = eo(p, 0.03, 0.16);
    var rot = 0.32 + p * 1.1 + (REDUCED ? 0 : 0.08 * Math.sin(p * 7));
    /* 宝石のように奥に隠れた硬い「モノ」のイメージ（解体しない） */
    ring(ctx, 640, 300, 176, G, 1, 0.12 * inA, [3, 9], p * 20);
    ring(ctx, 640, 300, 208, LIGHT, 1, 0.08 * inA);
    var gemA = Cue(p, 0.2756, 0.34);
    if (gemA > 0.004) {
      var gg = ctx.createRadialGradient(640, 300, 10, 640, 300, 190);
      gg.addColorStop(0, 'rgba(248,231,188,' + (0.18 * gemA * (0.7 + 0.3 * pulse(p, 1.2))) + ')');
      gg.addColorStop(1, 'rgba(248,231,188,0)');
      ctx.save(); ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(640, 300, 190, 0, TAU); ctx.fill(); ctx.restore();
    }
    drawPolyhedron(ctx, 640, 300, 152, rot, G, inA, false, 0, 0);
    /* 文[0]：宝石のように、心の奥に隠れている */
    txt(ctx, 'ふだんのイメージ：自分 ＝ 心の奥に隠れた「モノ」？', 640, 500, fsValue(), TITLE_FONT, INK, 0.96 * Cue(p, 0.03, 0.10), 'center');
    line(ctx, 340, 516, 940, 516, G, 1, 0.35 * Cue(p, 0.08, 0.16));
    txt(ctx, '宝石のように、ぽつんと隠れている存在', 640, 548, fsNote(), FONT, LIGHT, 0.92 * Cue(p, 0.2756, 0.35), 'center');
    /* 文[1]：石ころや鉛筆のように、決まった形の「モノ」 */
    var m1 = Cue(p, 0.5067, 0.58);
    txt(ctx, '石ころや鉛筆のように、決まった形をして置かれている「モノ」…？', 640, 594, fsNote(), FONT, LIGHT, 0.94 * m1, 'center');
    txt(ctx, '「モノ」のように自分をイメージしてしまう', 640, 634, fsValue(), TITLE_FONT, G, 0.92 * Cue(p, 0.7619, 0.84), 'center');
  }

  function drawTensionLine(ctx, p, x1, y1, x2, y2, prog, alpha, seed) {
    if (prog <= 0.004 || alpha <= 0.004) return;
    var xe = lerp(x1, x2, prog);
    ctx.save();
    ctx.strokeStyle = G; ctx.lineWidth = 2; ctx.globalAlpha = clamp(ctx.globalAlpha * alpha, 0, 1);
    ctx.beginPath();
    var N = 46;
    for (var i = 0; i <= N; i++) {
      var u = i / N;
      var x = lerp(x1, xe, u);
      var env = Math.sin(u * PI);
      var amp = REDUCED ? 1.2 : 3.4 * (0.6 + 0.4 * Math.sin(p * TAU * 1.6 + seed));
      var y = y1 + Math.sin(u * 26 + p * 18 + seed) * amp * env;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
    arrowHead(ctx, xe, y1, 0, 8, G, alpha * 0.9);
    arrowHead(ctx, x1, y1, PI, 8, G, alpha * 0.9);
  }

  function axisNode(ctx, x, y, label, sub, color, alpha, size) {
    if (alpha <= 0.004) return;
    disc(ctx, x, y, 6, color, alpha);
    ring(ctx, x, y, 13 + (REDUCED ? 0 : 2 * Math.sin(alpha * 20)), color, 1.3, alpha * 0.7);
    txt(ctx, label, x, y - 26, size || fsValue(), TITLE_FONT, INK, alpha, 'center');
    if (sub) txt(ctx, sub, x, y + 42, fsNote(), FONT, LIGHT, alpha * 0.92, 'center');
  }

  function d_kg2_synthesis(ctx, p) {
    drawHeader(ctx, 2, '原典→日常　人間は正反対のふたつの極の「総合」');
    /* 原典引用バー（文[1] 実測 0.0914） */
    var qA = Cue(p, 0.0914, 0.17);
    rectFill(ctx, 64, 96, 1152, 56, 'rgba(20,34,61,0.55)', 0.8 * qA, 4);
    rectFill(ctx, 64, 96, 4, 56, G, qA, 2);
    txt(ctx, '「人間は、無限と有限、時間的なものと永遠的なもの、自由と必然の総合である」', 88, 132, fsNote(), TITLE_FONT, INK, qA, 'left');
    /* 引用内で語られる「永遠的なもの⟷時間的なもの」（文[1] 実測 0.1545 に同期） */
    var tA = Cue(p, 0.1545, 0.21) * (1 - Cue(p, 0.34, 0.44));
    if (tA > 0.004) {
      line(ctx, 388, 198, 892, 198, LIGHT, 1.2, 0.5 * tA, [5, 7]);
      txt(ctx, '永遠的なもの', 370, 204, fsNote(), TITLE_FONT, LIGHT, 0.9 * tA, 'right');
      txt(ctx, '時間的なもの', 910, 204, fsNote(), TITLE_FONT, LIGHT, 0.9 * tA, 'left');
      disc(ctx, 388, 198, 4, LIGHT, 0.8 * tA);
      disc(ctx, 892, 198, 4, LIGHT, 0.8 * tA);
    }
    var cx = 640;
    line(ctx, cx, 224, cx, 528, G, 1, 0.16 * Cue(p, 0.0914, 0.20));
    /* 軸1：無限（文[4] 0.4655）→張力線（有限の語り出し後 0.5047）→有限（文[6] 0.6122） */
    var y1 = 296;
    axisNode(ctx, 310, y1, '無限', '想像・可能性', CYAN, Cue(p, 0.4655, 0.53), fsValue());
    axisNode(ctx, 970, y1, '有限', '体・時間の限り', G, Cue(p, 0.6122, 0.67), fsValue());
    drawTensionLine(ctx, p, 330, y1, 950, y1, eo(p, 0.5047, 0.612), Cue(p, 0.5047, 0.56), 0.4);
    /* 軸2：自由（文[7] 0.7169）⟷ 必然（0.8118） */
    var y2 = 408;
    axisNode(ctx, 310, y2, '自由', 'これからの選択', G, Cue(p, 0.7169, 0.77), fsValue());
    axisNode(ctx, 970, y2, '必然', '変えられない過去・環境', CRIM, Cue(p, 0.8118, 0.845), fsValue());
    drawTensionLine(ctx, p, 330, y2, 950, y2, eo(p, 0.72, 0.812), Cue(p, 0.72, 0.76), 1.9);
    /* 結論（文[8] 0.8455、キーワード 引き合い続ける関係 @0.9044） */
    var cA = Cue(p, 0.8455, 0.90);
    line(ctx, 190, 556, 1090, 556, G, 1, 0.32 * cA);
    txt(ctx, '人間 ＝ 正反対のふたつが引き合い続ける「関係」', 640, 600, fsValue(), TITLE_FONT, G, cA, 'center');
    var kA = Cue(p, 0.9044, 0.95);
    if (kA > 0.004) {
      ctx.save();
      ctx.strokeStyle = G; ctx.lineWidth = 1.6; ctx.globalAlpha = clamp(0.8 * kA, 0, 1);
      ctx.beginPath(); ctx.moveTo(330, 614); ctx.lineTo(950, 614); ctx.stroke();
      ctx.restore();
    }
  }

  function drawGear(ctx, cx, cy, r, teeth, rot, color, alpha, lw) {
    if (alpha <= 0.004) return;
    ctx.save();
    ctx.globalAlpha = clamp(ctx.globalAlpha * alpha, 0, 1);
    ctx.strokeStyle = color; ctx.lineWidth = lw || 1.6;
    ctx.beginPath();
    var steps = teeth * 4;
    for (var i = 0; i <= steps; i++) {
      var a = rot + (i / steps) * TAU;
      var rr = (i % 4 === 0 || i % 4 === 1) ? r : r * 0.84;
      var x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath(); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.5, 0, TAU); ctx.stroke();
    ctx.restore();
  }

  function d_kg2_negative(ctx, p) {
    drawHeader(ctx, 2, '原典→整理　ただ結びついているだけでは「自己」ではない');
    var qA = Cue(p, 0.1687, 0.25);
    rectFill(ctx, 220, 92, 840, 50, 'rgba(20,34,61,0.55)', 0.8 * qA, 4);
    rectFill(ctx, 220, 92, 4, 50, G, qA, 2);
    txt(ctx, '「このように見られたかぎりでは、人間はまだ自己ではない」', 244, 126, fsNote(), TITLE_FONT, INK, qA, 'left');
    var elsA = Cue(p, 0.3441, 0.42);
    var ax = 300, bx = 980, ay = 330;
    ring(ctx, ax, ay, 54, CYAN, 1.8, elsA * 0.85);
    ring(ctx, bx, ay, 54, G, 1.8, elsA * 0.85);
    txt(ctx, 'A', ax, ay + 9, fsValue(), TITLE_FONT, INK, elsA, 'center');
    txt(ctx, 'B', bx, ay + 9, fsValue(), TITLE_FONT, INK, elsA, 'center');
    txt(ctx, 'ふたつの要素', ax, ay + 88, fsNote(), FONT, LIGHT, elsA * 0.9, 'center');
    txt(ctx, 'ふたつの要素', bx, ay + 88, fsNote(), FONT, LIGHT, elsA * 0.9, 'center');
    var lp = eo(p, 0.40, 0.50);
    line(ctx, ax + 56, ay, lerp(ax + 56, bx - 56, lp), ay, LIGHT, 2, 0.8 * Cue(p, 0.40, 0.45));
    /* 歯車（文[3] 開始 0.5821 / 時計の歯車 0.588） */
    var gA = Cue(p, 0.588, 0.65);
    drawGear(ctx, 606, ay + 14, 54, 10, p * 1.4, LIGHT, 0.55 * gA, 1.5);
    drawGear(ctx, 674, ay + 14, 54, 10, -p * 1.4 + 0.3, LIGHT, 0.55 * gA, 1.5);
    /* 中央の消極的統一（キーワード実測 0.4874） */
    var nA = Cue(p, 0.4874, 0.54);
    var gl = 0.5 + 0.5 * pulse(p, 1.2);
    disc(ctx, 640, ay, 9, CYAN, nA);
    ring(ctx, 640, ay, 20 + gl * 6, CYAN, 1.4, nA * 0.6);
    txt(ctx, '消極的統一', 640, 206, fsValue(), TITLE_FONT, CYAN, Cue(p, 0.4874, 0.55), 'center');
    txt(ctx, '＝ ただ結びついているだけの状態', 640, 236, fsNote(), FONT, LIGHT, Cue(p, 0.51, 0.58), 'center');
    txt(ctx, '時計の歯車：見事な関係でも「自己」とは呼ばない', 640, 506, fsNote(), FONT, LIGHT, 0.92 * Cue(p, 0.63, 0.71), 'center');
    txt(ctx, 'ただふたつのものが合わさっているだけでは、まだ「自分」は生まれていない', 640, 566, fsValue(), TITLE_FONT, INK, Cue(p, 0.7997, 0.88), 'center');
    var kA = Cue(p, 0.8929, 0.94);
    if (kA > 0.004) {
      line(ctx, 330, 580, 330 + 620 * eo(p, 0.8929, 0.945), 580, G, 1.6, 0.75 * kA);
    }
  }

  function d_kg2_mirror(ctx, p) {
    drawHeader(ctx, 2, '原典→日常　「積極的な第三者」を鏡で掴む');
    /* 文[0][1]：問いの導入 */
    var introF = 1 - Cue(p, 0.28, 0.36);
    if (introF > 0.004) {
      txt(ctx, 'では、いつ「自己」が生まれるのか', 520, 300, fsTitle(), TITLE_FONT, INK, 0.96 * Cue(p, 0.0, 0.05) * introF, 'center');
      txt(ctx, '――冒頭の核心', 520, 350, fsValue(), TITLE_FONT, G, 0.95 * Cue(p, 0.0671, 0.12) * introF, 'center');
    }
    var qA = Cue(p, 0.1218, 0.20);
    rectFill(ctx, 64, 92, 1152, 50, 'rgba(20,34,61,0.55)', 0.8 * qA, 4);
    rectFill(ctx, 64, 92, 4, 50, G, qA, 2);
    txt(ctx, '「関係が自己自身に関係するとき、この関係は積極的な第三者であり、これこそが自己なのである」', 86, 125, fsNote(), TITLE_FONT, INK, qA, 'left');
    /* キーワード 積極的な第三者 @0.1987 の強調 */
    var kwA = Cue(p, 0.1987, 0.24);
    if (kwA > 0.004) {
      ctx.save();
      ctx.font = fsNote() + 'px ' + TITLE_FONT;
      var preW = ctx.measureText('「関係が自己自身に関係するとき、この関係は').width;
      var kwW = ctx.measureText('積極的な第三者').width;
      ctx.strokeStyle = G; ctx.lineWidth = 1.4; ctx.globalAlpha = clamp(0.75 * kwA, 0, 1);
      ctx.beginPath(); ctx.moveTo(86 + preW, 132); ctx.lineTo(86 + preW + kwW, 132); ctx.stroke();
      ctx.restore();
    }
    var cx = 520, cy = 372;
    var pull = eio(p, 0.6968, 0.82);
    var s = lerp(1, 0.60, pull);
    var r1 = 142 * s;
    /* 外側の2重目フレーム */
    var outerA = Cue(p, 0.70, 0.82);
    if (outerA > 0.004) {
      ring(ctx, cx, cy, 168, G, 2.4, outerA);
      ring(ctx, cx, cy, 154, G, 1, 0.5 * outerA, [5, 7], -p * 26);
      arcStroke(ctx, cx, cy, 184, -PI * 0.75, -PI * 0.75 + TAU * 0.55 * pull, G, 2, outerA * 0.9);
      var ea = -PI * 0.75 + TAU * 0.55 * pull;
      arrowHead(ctx, cx + Math.cos(ea) * 184, cy + Math.sin(ea) * 184, ea + PI / 2, 10, G, outerA);
      disc(ctx, cx + Math.cos(-PI * 0.75) * 184, cy + Math.sin(-PI * 0.75) * 184, 4, G, outerA);
    }
    /* 1重目の円形フレーム（文[4] テスト 0.3644） */
    var inA = Cue(p, 0.3644, 0.44);
    ring(ctx, cx, cy, r1, G, 2.2, 0.95 * inA);
    ring(ctx, cx, cy, r1 - 9, 'rgba(242,239,233,0.4)', 1, 0.7 * inA);
    /* 中身：理想 ⟷ 現実の天秤 */
    if (inA > 0.004) {
      var tilt = 0.16 + 0.07 * (REDUCED ? 0 : Math.sin(p * TAU * 1.8)) + 0.05 * pull;
      var bx = cx, by = cy - 4;
      var half = 58 * s;
      var lx = bx - Math.cos(tilt) * half, ly = by - Math.sin(tilt) * half;
      var rx = bx + Math.cos(tilt) * half, ry = by + Math.sin(tilt) * half;
      line(ctx, lx, ly, rx, ry, INK, 2, 0.9 * inA);
      line(ctx, bx, by, bx, by + 44 * s, LIGHT, 1.6, 0.8 * inA);
      line(ctx, bx - 20 * s, by + 44 * s, bx + 20 * s, by + 44 * s, LIGHT, 1.6, 0.8 * inA);
      disc(ctx, lx, ly + 12 * s, 4, G, inA);
      disc(ctx, rx, ry + 12 * s, 4, CYAN, inA);
      /* 縮小時はゆっくりフェードさせ、パツンと消さない */
      var lblFade = clamp((s - 0.72) / 0.10, 0, 1);
      var idealA = Cue(p, 0.5301, 0.57) * lblFade;
      var realA = Cue(p, 0.5770, 0.615) * lblFade;
      if (idealA > 0.004) txt(ctx, '理想', lx, ly - 18, fsValue(), TITLE_FONT, G, idealA, 'center');
      if (realA > 0.004) txt(ctx, '現実', rx, ry + 44, fsValue(), TITLE_FONT, CYAN, realA, 'center');
    }
    /* 文[4]：テストで落ち込む自分 */
    var testA = Cue(p, 0.3913, 0.46) * (1 - 0.6 * Cue(p, 0.66, 0.76));
    txt(ctx, '大事なテストに失敗し、ひどく落ち込む自分', cx, 592, fsNote(), FONT, LIGHT, 0.93 * testA, 'center');
    /* 右カラム：文[6][7][8] の実測に同期 */
    txt(ctx, '一段目：理想 ⟷ 現実のあいだで揺れる「関係」', 800, 250, fsNote(), TITLE_FONT, INK, Cue(p, 0.6443, 0.69), 'left');
    line(ctx, 800, 264, 1180, 264, G, 1, 0.3 * Cue(p, 0.6443, 0.69));
    txt(ctx, '二段目：落ち込む自分を、', 800, 330, fsValue(), TITLE_FONT, G, Cue(p, 0.6968, 0.75), 'left');
    txt(ctx, '一歩後ろから見つめる視線', 800, 366, fsValue(), TITLE_FONT, G, Cue(p, 0.7676, 0.81), 'left');
    txt(ctx, '「いま自分はすごく悔しがっているな」', 800, 500, fsNote(), TITLE_FONT, INK, 0.96 * Cue(p, 0.8399, 0.88), 'left');
    txt(ctx, '「もしかして、他人の目ばかり', 800, 552, fsNote(), TITLE_FONT, INK, 0.96 * Cue(p, 0.9113, 0.945), 'left');
    txt(ctx, '　気にしているのかな」', 800, 580, fsNote(), TITLE_FONT, INK, 0.96 * Cue(p, 0.9113, 0.945), 'left');
    txt(ctx, 'これが「積極的な第三者」＝ 自己', 800, 632, fsNote(), FONT, G, 0.9 * Cue(p, 0.94, 0.98), 'left');
  }

  function d_kg2_positive(ctx, p) {
    drawHeader(ctx, 2, '整理　自己とは「関係に向き合い続ける働き」');
    var cx = 640, cy = 290;
    /* 文[0]：揺れている自分という関係に関わる（0.00..0.2444） */
    var s0F = 1 - Cue(p, 0.25, 0.34);
    var s0 = Cue(p, 0.01, 0.07) * s0F;
    if (s0 > 0.004) {
      var w = REDUCED ? 0 : Math.sin(p * TAU * 2.0) * 10;
      line(ctx, cx - 80, cy + w, cx + 80, cy - w, LIGHT, 2, 0.7 * s0);
      disc(ctx, cx - 80, cy + w, 8, CYAN, s0);
      disc(ctx, cx + 80, cy - w, 8, G, s0);
      txt(ctx, '揺れている「自分」という関係', cx, cy - 70, fsValue(), TITLE_FONT, INK, 0.97 * s0, 'center');
      txt(ctx, 'その関係に、さらに自分自身で関わっていく', cx, cy + 90, fsNote(), FONT, LIGHT, 0.95 * Cue(p, 0.12, 0.20) * s0F, 'center');
    }
    /* 文[1]前半：動かないモノではなく（0.4368） */
    var notF = 1 - Cue(p, 0.50, 0.58);
    var notA = Cue(p, 0.4368, 0.49) * notF;
    if (notA > 0.004) {
      txt(ctx, 'どこかにある動かない「モノ」ではなく', cx, 322, fsValue(), TITLE_FONT, LIGHT, 0.95 * notA, 'center');
      line(ctx, cx - 230 * eo(p, 0.4368, 0.50), 332, cx + 230 * eo(p, 0.4368, 0.50), 332, CRIM, 2.4, 0.8 * notA);
    }
    /* 中盤：見つめ直す（0.5738）→ 選び続ける「働き」（0.716） */
    var inA = eio(p, 0.5738, 0.66);
    if (inA > 0.004) {
      ring(ctx, cx, cy, 90, G, 2.2, inA * 0.95);
      ring(ctx, cx, cy, 132, G, 1.3, inA * 0.65, [9, 8], p * 24);
      ring(ctx, cx, cy, 170, LIGHT, 1, inA * 0.35, [3, 10], -p * 18);
      var glowA = inA * Cue(p, 0.60, 0.70);
      var rot = REDUCED ? 0.6 : p * TAU * 1.15;
      for (var i = 0; i < 5; i++) {
        var a = rot + i * TAU / 5;
        var x = cx + Math.cos(a) * 132, y = cy + Math.sin(a) * 132;
        disc(ctx, x, y, 4 - i * 0.45, i % 2 ? G : INK, glowA * (0.85 - i * 0.13));
        var a2 = a - 0.28;
        arcStroke(ctx, cx, cy, 132, a2, a, G, 2.4, glowA * 0.35);
      }
      var br = 0.5 + 0.5 * pulse(p, 1.3);
      disc(ctx, cx, cy, 7, G, inA * (0.7 + 0.3 * br));
      ring(ctx, cx, cy, 20 + br * 8, G, 1.4, inA * 0.45);
      var m1A = Cue(p, 0.5738, 0.63);
      var m2A = Cue(p, 0.716, 0.76);
      txt(ctx, '見つめ直し', cx, cy - 6, fsValue(), TITLE_FONT, G, m1A, 'center');
      txt(ctx, '選び続ける「働き」', cx, cy + 28, fsNote(), TITLE_FONT, INK, 0.97 * m2A, 'center');
    }
    /* 最末尾：積極的な第三者（0.8298） */
    var wA = Cue(p, 0.716, 0.77);
    line(ctx, 340, 500, 940, 500, G, 1, 0.35 * wA);
    txt(ctx, '自己 ＝ 関係を見つめ直し、どう引き受けるかを選び続ける「働き」', cx, 548, fsValue(), TITLE_FONT, INK, wA, 'center');
    var fA = Cue(p, 0.8298, 0.88);
    txt(ctx, '――それが、あの「積極的な第三者」の正体', cx, 606, fsTitle(), TITLE_FONT, G, fA, 'center');
  }

  /* ================================================================== */
  /* Scene 3：与えられた土台                                              */
  /* ================================================================== */
  function selfRing(ctx, cx, cy, r, alpha, p) {
    if (alpha <= 0.004) return;
    ring(ctx, cx, cy, r, G, 2.2, alpha);
    ring(ctx, cx, cy, r - 8, 'rgba(242,239,233,0.4)', 1, alpha * 0.7);
    var a0 = -PI * 0.72 + (REDUCED ? 0 : Math.sin(p * 4) * 0.12);
    arcStroke(ctx, cx, cy, r + 12, a0, a0 + TAU * 0.62, G, 1.8, alpha * 0.85);
    var ea = a0 + TAU * 0.62;
    arrowHead(ctx, cx + Math.cos(ea) * (r + 12), cy + Math.sin(ea) * (r + 12), ea + PI / 2, 8, G, alpha * 0.9);
    disc(ctx, cx, cy, 5, G, alpha * (0.65 + 0.35 * pulse(p, 1.1)));
  }

  function d_kg3_posited(ctx, p) {
    drawHeader(ctx, 3, '原典の問い　みずから措定したか、他者によって措定されたか？');
    var qA = Cue(p, 0.2595, 0.34);
    if (qA > 0.004) {
      rectFill(ctx, 70, 90, 1140, 64, 'rgba(20,34,61,0.55)', 0.8 * qA, 4);
      rectFill(ctx, 70, 90, 4, 64, G, qA, 2);
      txt(ctx, '「このように自己自身に関係する関係は、みずから自分を措定したか、', 94, 118, fsNote(), TITLE_FONT, INK, qA, 'left');
      txt(ctx, '　それとも他者によって措定されたかの、いずれかでなければならない」', 94, 144, fsNote(), TITLE_FONT, INK, qA, 'left');
    }
    /* 自己の環 */
    selfRing(ctx, 640, 268, 58, Cue(p, 0.04, 0.14), p);
    txt(ctx, '自己の環', 722, 260, fsNote(), FONT, LIGHT, 0.9 * Cue(p, 0.08, 0.16), 'left');
    /* 分岐線：仮説 A（みずから自分を措定したか @0.4147）／仮説 B（他者によって措定されたか @0.5139） */
    var lc = Cue(p, 0.4147, 0.46), rc = Cue(p, 0.5139, 0.56);
    line(ctx, 640, 326, 640, 356, G, 1.8, 0.7 * lc);
    line(ctx, 640, 356, 350, 356, G, 1.8, 0.7 * lc);
    line(ctx, lerp(640, 350, eo(p, 0.4147, 0.46)), 356, lerp(640, 350, eo(p, 0.4147, 0.46)), 410, G, 1.8, 0.7 * lc);
    line(ctx, 640, 356, 930, 356, G, 1.8, 0.7 * rc);
    line(ctx, lerp(640, 930, eo(p, 0.5139, 0.56)), 356, lerp(640, 930, eo(p, 0.5139, 0.56)), 410, G, 1.8, 0.7 * rc);
    /* 仮説 A */
    var aA = Cue(p, 0.4147, 0.47);
    rectStroke(ctx, 110, 410, 470, 122, 'rgba(217,180,100,0.45)', 1.4, aA, 5);
    rectFill(ctx, 110, 410, 470, 122, 'rgba(20,34,61,0.5)', 0.6 * aA, 5);
    txt(ctx, '仮説 A', 136, 444, fsNote(), FONT, G, aA, 'left');
    txt(ctx, '自分で自分をゼロから作った', 136, 482, fsValue(), TITLE_FONT, INK, Cue(p, 0.435, 0.48), 'left');
    txt(ctx, '（みずから措定した）', 136, 512, fsAxis(), FONT, LIGHT, Cue(p, 0.455, 0.50), 'left');
    /* 仮説 B */
    var aB = Cue(p, 0.5139, 0.57);
    rectStroke(ctx, 700, 410, 470, 122, 'rgba(217,180,100,0.65)', 1.6, aB, 5);
    rectFill(ctx, 700, 410, 470, 122, 'rgba(20,34,61,0.55)', 0.65 * aB, 5);
    txt(ctx, '仮説 B', 726, 444, fsNote(), FONT, G, aB, 'left');
    txt(ctx, '自分以外の力によって据え置かれた', 726, 482, fsValue(), TITLE_FONT, INK, Cue(p, 0.532, 0.58), 'left');
    txt(ctx, '（他者によって措定された）', 726, 512, fsAxis(), FONT, LIGHT, Cue(p, 0.548, 0.60), 'left');
    /* 措定の注記（文[2] 0.7193 / 措定する 0.723） */
    txt(ctx, '「措定する」＝ それを成り立たせて、そこに据え置く', 640, 612, fsValue(), TITLE_FONT, G, Cue(p, 0.7193, 0.78), 'center');
  }

  function d_kg3_derived(ctx, p) {
    drawHeader(ctx, 3, '素朴な事実　私たちは「与えられた土台」の上にいる');
    /* 上部の仮説タグ：A は文[1]で退色、B は「すでに与えられています」0.6453 で初出 */
    var dimA = 1 - 0.72 * Cue(p, 0.20, 0.30);
    var aTagA = Cue(p, 0.1208, 0.18);
    rectStroke(ctx, 70, 94, 390, 54, 'rgba(154,169,196,0.35)', 1.2, 0.85 * aTagA * dimA, 5);
    txt(ctx, '仮説 A：自分で作った', 96, 128, fsNote(), TITLE_FONT, LIGHT, 0.9 * aTagA * dimA, 'left');
    var bA = Cue(p, 0.6453, 0.71);
    if (bA > 0.004) {
      rectStroke(ctx, 820, 94, 390, 54, G, 1.6, 0.45 + 0.55 * bA, 5);
      rectFill(ctx, 820, 94, 390, 54, 'rgba(217,180,100,0.08)', bA, 5);
      txt(ctx, '仮説 B：他者によって据え置かれた', 846, 128, fsNote(), TITLE_FONT, INK, 0.95 * bA, 'left');
    }
    /* 自己の環 */
    selfRing(ctx, 640, 248, 54, Cue(p, 0.04, 0.15), p);
    txt(ctx, '自己の環', 706, 244, fsAxis(), FONT, LIGHT, 0.85 * Cue(p, 0.05, 0.14), 'left');
    /* 垂直基軸 */
    var axisP = eo(p, 0.2992, 0.52);
    var yTop = 302, yBot = 516;
    var yCur = lerp(yTop, yBot, axisP);
    line(ctx, 640, yTop, 640, yCur, G, 3, 0.9 * Cue(p, 0.2992, 0.36));
    if (axisP > 0.05) {
      ctx.save();
      var gl = ctx.createLinearGradient(0, yBot, 0, yTop);
      gl.addColorStop(0, 'rgba(217,180,100,0.22)');
      gl.addColorStop(1, 'rgba(217,180,100,0)');
      ctx.fillStyle = gl;
      ctx.fillRect(628, yTop, 24, yBot - yTop);
      ctx.restore();
    }
    /* 流れる光の粒 */
    var tdot = (p * 1.7) % 1;
    disc(ctx, 640, lerp(yTop, yBot, tdot), 4, '#F8E7BC', 0.85 * axisP * (1 - tdot * 0.4));
    /* 事実タグ：この体 0.2992 → 生まれた時代 0.3283 → いまここに存在している 0.4368 */
    var facts = [
      { t: 'この体', x: 662, y: 352, a: 'left', c: 0.2992 },
      { t: '生まれた時代', x: 618, y: 404, a: 'right', c: 0.3283 },
      { t: 'いまここに存在している出発点', x: 662, y: 458, a: 'left', c: 0.4368 }
    ];
    for (var i = 0; i < facts.length; i++) {
      var f = facts[i], a = Cue(p, f.c, f.c + 0.07);
      var lx = f.a === 'left' ? f.x - 12 : f.x + 12;
      line(ctx, lx, f.y - 6, f.a === 'left' ? 648 : 632, f.y - 6, G, 1.2, 0.65 * a);
      disc(ctx, 640, f.y - 6, 3.2, G, a);
      txt(ctx, f.t, f.x, f.y, fsNote(), TITLE_FONT, INK, 0.96 * a, f.a);
    }
    /* 土台：「すでに与えられています」0.6453 で確立 */
    var baseA = Cue(p, 0.6453, 0.71);
    rectFill(ctx, 500, 516, 280, 14, 'rgba(217,180,100,0.22)', baseA);
    rectStroke(ctx, 500, 516, 280, 14, G, 1.6, baseA);
    for (var h = 0; h < 9; h++) {
      var hx = 520 + h * 30;
      line(ctx, hx, 532, hx - 10, 546, G, 1, 0.5 * baseA);
    }
    txt(ctx, '自分で作ったわけではない土台 ＝ 他者', 640, 580, fsValue(), TITLE_FONT, G, Cue(p, 0.66, 0.73), 'center');
    /* 原典の結論（文[4] 0.8045 / キーワード 0.8648） */
    var qA = Cue(p, 0.8045, 0.87);
    rectFill(ctx, 190, 606, 900, 48, 'rgba(20,34,61,0.55)', 0.75 * qA, 4);
    txt(ctx, '「人間の自己とは、このような派生的な、措定された関係である」', 640, 638, fsNote(), TITLE_FONT, INK, qA, 'center');
    var kwA = Cue(p, 0.8648, 0.905);
    if (kwA > 0.004) {
      line(ctx, 360, 648, 360 + 560 * eo(p, 0.8648, 0.91), 648, G, 1.6, 0.75 * kwA);
    }
  }

  function d_kg3_deduction(ctx, p) {
    drawHeader(ctx, 3, '原典の推論　もし自分で作ったなら、絶望はひとつ？');
    /* 冒頭文[0][1]（0.00..0.31）の導入枠 */
    var iA = Cue(p, 0.005, 0.06) * (1 - Cue(p, 0.28, 0.33));
    if (iA > 0.004) {
      rectStroke(ctx, 160, 220, 960, 180, 'rgba(217,180,100,0.42)', 1.4, iA, 8);
      rectFill(ctx, 160, 220, 960, 180, 'rgba(20,34,61,0.45)', 0.65 * iA, 8);
      txt(ctx, 'キルケゴールのすじの通った推論', 640, 286, fsTitle(), TITLE_FONT, G, iA, 'center');
      txt(ctx, '彼自身の言葉を引きましょう', 640, 344, fsValue(), TITLE_FONT, INK, 0.96 * Cue(p, 0.2431, 0.31) * (1 - Cue(p, 0.28, 0.33)), 'center');
    }
    /* 引用枠（文[2] 0.3272） */
    var boxA = Cue(p, 0.3272, 0.40);
    rectStroke(ctx, 100, 94, 1080, 226, 'rgba(217,180,100,0.35)', 1.2, boxA, 5);
    rectFill(ctx, 100, 94, 1080, 226, 'rgba(20,34,61,0.45)', 0.65 * boxA, 5);
    txt(ctx, 'キルケゴール『死に至る病』', 126, 122, fsAxis(), FONT, G, 0.9 * boxA, 'left');
    var q1 = Cue(p, 0.3272, 0.41);
    txt(ctx, '「もし人間の自己がみずから自分を措定していたならば、', 144, 172, fsValue(), TITLE_FONT, INK, q1, 'left');
    txt(ctx, '　絶望にはひとつの形しかありえなかっただろう。', 144, 208, fsValue(), TITLE_FONT, INK, q1, 'left');
    underlineOcc(ctx, '　絶望にはひとつの形しかありえなかっただろう。', 'ひとつの形しかありえなかった', 144, 208, TITLE_FONT, fsValue(), G, 0.9 * Cue(p, 0.5035, 0.555));
    var q2 = Cue(p, 0.5976, 0.67);
    txt(ctx, 'すなわち、自己自身であろうとしない形だけである。', 144, 250, fsValue(), TITLE_FONT, INK, q2, 'left');
    var q3 = Cue(p, 0.7314, 0.81);
    txt(ctx, '絶望して自己自身であろうとすることなど、問題にもなりえなかったはずだ」', 144, 292, fsValue(), TITLE_FONT, INK, q3, 'left');
    /* 論理の枠組み（文[2] キーワード 0.5035） */
    var r1 = Cue(p, 0.5035, 0.57);
    line(ctx, 640, 326, 640, 356, G, 1.6, 0.6 * r1);
    rectStroke(ctx, 120, 362, 480, 88, 'rgba(154,169,196,0.4)', 1.3, r1, 6);
    txt(ctx, 'もし「自分でゼロから作った」なら', 360, 412, fsNote(), TITLE_FONT, INK, 0.95 * Cue(p, 0.5035, 0.56), 'center');
    arrow(ctx, 612, 406, 704, 406, G, 1.8, r1, 9);
    rectStroke(ctx, 716, 362, 444, 88, G, 1.8, r1, 6);
    rectFill(ctx, 716, 362, 444, 88, 'rgba(217,180,100,0.08)', r1, 6);
    txt(ctx, '絶望は 1 通りだけ', 938, 416, fsTitle(), TITLE_FONT, G, Cue(p, 0.5035, 0.56), 'center');
    /* 文[3]：自己自身であろうとしない形だけ（0.5976 / 0.6286） */
    var r2 = Cue(p, 0.5976, 0.66);
    rectStroke(ctx, 120, 486, 480, 88, 'rgba(217,180,100,0.5)', 1.3, r2, 6);
    txt(ctx, 'すなわち、残る絶望は', 360, 536, fsNote(), TITLE_FONT, INK, 0.95 * Cue(p, 0.5976, 0.66), 'center');
    arrow(ctx, 612, 530, 704, 530, G, 1.8, r2, 9);
    rectStroke(ctx, 716, 486, 444, 88, G, 1.8, r2, 6);
    rectFill(ctx, 716, 486, 444, 88, 'rgba(217,180,100,0.08)', r2, 6);
    txt(ctx, '自己自身であろうとしない形だけ', 938, 540, fsValue(), TITLE_FONT, G, Cue(p, 0.5976, 0.66), 'center');
    var kw3 = Cue(p, 0.6286, 0.68);
    if (kw3 > 0.004) {
      line(ctx, 750, 554, 750 + 376 * eo(p, 0.6286, 0.68), 554, G, 1.6, 0.75 * kw3);
    }
    /* 文[4]：問題にもなりえなかった（0.7314） */
    var s4A = Cue(p, 0.7314, 0.78) * (1 - Cue(p, 0.89, 0.925));
    txt(ctx, '絶望して自己自身であろうとすることは、そもそも問題にならない', 640, 626, fsNote(), TITLE_FONT, INK, 0.95 * s4A, 'center');
    /* 文[5]：問いかけ（0.9112） */
    txt(ctx, 'これは、どういうことでしょうか', 640, 662, fsTitle(), TITLE_FONT, G, Cue(p, 0.9112, 0.955), 'center');
  }

  function drawPenIcon(ctx, x, y, wobble, alpha) {
    /* 万年筆の細線イラスト */
    if (alpha <= 0.004) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.62 + wobble);
    ctx.globalAlpha = clamp(ctx.globalAlpha * alpha, 0, 1);
    ctx.strokeStyle = G; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-86, 0); ctx.lineTo(40, 0);
    ctx.lineTo(62, -7); ctx.lineTo(84, 0); ctx.lineTo(62, 7); ctx.closePath();
    ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-86, 0); ctx.lineTo(-70, -7); ctx.lineTo(-70, 7); ctx.closePath(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-52, -6); ctx.lineTo(-52, 6); ctx.stroke();
    ctx.beginPath(); ctx.arc(-20, 0, 5, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(40, -7); ctx.lineTo(68, 0); ctx.lineTo(40, 7); ctx.stroke();
    ctx.strokeStyle = 'rgba(242,239,233,0.7)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(52, 0); ctx.lineTo(80, 0); ctx.stroke();
    ctx.restore();
  }

  function d_kg3_author(ctx, p) {
    drawHeader(ctx, 3, 'たとえ　もし小説の「作者」なら？');
    /* 原稿用紙 */
    var sA = Cue(p, 0.02, 0.10);
    ctx.save();
    ctx.translate(300, 320);
    ctx.rotate(-0.035);
    ctx.globalAlpha = clamp(sA, 0, 1);
    ctx.fillStyle = 'rgba(242,239,233,0.93)';
    ctx.fillRect(-185, -150, 370, 300);
    ctx.strokeStyle = 'rgba(20,34,61,0.35)';
    ctx.lineWidth = 1;
    for (var i = 0; i < 9; i++) {
      var yy = -118 + i * 30;
      ctx.beginPath(); ctx.moveTo(-160, yy); ctx.lineTo(160, yy); ctx.stroke();
    }
    /* 書かれていく線（語りに同期） */
    var wp = eio(p, 0.14, 0.52);
    ctx.strokeStyle = 'rgba(16,26,48,0.78)';
    ctx.lineWidth = 2.2;
    var rows = 7;
    for (var r = 0; r < rows; r++) {
      var seg = clamp(wp * rows - r, 0, 1);
      if (seg <= 0) continue;
      var rw = (r === 0 ? 130 : (r === 6 ? 90 : 230 + (r % 3) * 18));
      ctx.beginPath(); ctx.moveTo(-152, -104 + r * 30); ctx.lineTo(-152 + rw * seg, -104 + r * 30); ctx.stroke();
    }
    ctx.restore();
    drawPenIcon(ctx, 500, 262, REDUCED ? 0 : 0.05 * Math.sin(p * 22), Cue(p, 0.06, 0.18));
    txt(ctx, '自分で書く「作者」の場合', 300, 606, fsValue(), TITLE_FONT, G, Cue(p, 0.0459, 0.14), 'center');
    /* 右：1 本だけの矢印（文[1]「気に入らなくても」0.5089 →「設定を書き直すか」0.5594） */
    var a1 = Cue(p, 0.5089, 0.56);
    arrow(ctx, 640, 240, 720, 240, G, 2.4, a1, 11);
    rectStroke(ctx, 726, 190, 452, 100, 'rgba(217,180,100,0.55)', 1.5, a1, 6);
    rectFill(ctx, 726, 190, 452, 100, 'rgba(20,34,61,0.55)', 0.7 * a1, 6);
    txt(ctx, '気に入らなければ', 952, 232, fsNote(), FONT, LIGHT, 0.95 * Cue(p, 0.5089, 0.55), 'center');
    txt(ctx, '書き直す・閉じる', 952, 270, fsTitle(), TITLE_FONT, INK, Cue(p, 0.5594, 0.61), 'center');
    txt(ctx, '（1 通りだけ）', 952, 344, fsValue(), TITLE_FONT, G, Cue(p, 0.61, 0.66), 'center');
    /* 逆らう相手は存在しない */
    var dA = Cue(p, 0.6983, 0.77);
    if (dA > 0.004) {
      ctx.save();
      ctx.globalAlpha = clamp(dA, 0, 1);
      ctx.setLineDash([6, 7]);
      rectStroke(ctx, 726, 408, 452, 110, 'rgba(154,169,196,0.6)', 1.3, 1, 6);
      ctx.setLineDash([]);
      line(ctx, 726, 408, 1178, 518, CRIM, 1.8, 0.85);
      line(ctx, 1178, 408, 726, 518, CRIM, 1.8, 0.85);
      ctx.restore();
    }
    txt(ctx, '逆らう相手（変えられない設定）', 952, 452, fsNote(), TITLE_FONT, LIGHT, 0.95 * dA, 'center');
    txt(ctx, '＝ 存在しない', 952, 492, fsValue(), TITLE_FONT, G, Cue(p, 0.73, 0.79), 'center');
    /* 最後の一言（文[3] 0.9037） */
    var fA = Cue(p, 0.9037, 0.95);
    line(ctx, 700, 574, 1200, 574, G, 1, 0.35 * fA);
    txt(ctx, '作者と主人公が同じだから', 950, 616, fsValue(), TITLE_FONT, INK, fA, 'center');
  }

  function drawBookPage(ctx, x, y, w, h, alpha, p) {
    if (alpha <= 0.004) return;
    ctx.save();
    ctx.globalAlpha = clamp(ctx.globalAlpha * alpha, 0, 1);
    ctx.fillStyle = 'rgba(20,34,61,0.55)';
    roundRectPath(ctx, x, y, w, h, 4); ctx.fill();
    ctx.strokeStyle = 'rgba(217,180,100,0.55)'; ctx.lineWidth = 1.8;
    roundRectPath(ctx, x, y, w, h, 4); ctx.stroke();
    ctx.strokeStyle = 'rgba(217,180,100,0.28)'; ctx.lineWidth = 1;
    roundRectPath(ctx, x + 9, y + 9, w - 18, h - 18, 3); ctx.stroke();
    /* 綴じ目 */
    ctx.beginPath(); ctx.moveTo(x + w / 2, y + 12); ctx.lineTo(x + w / 2, y + h - 12); ctx.stroke();
    /* 刻まれた文字列の抽象 */
    var cols = [x + 28, x + w / 2 + 22];
    var colW = w / 2 - 44;
    for (var c = 0; c < 2; c++) {
      var yy = y + 38;
      var row = 0;
      while (yy < y + h - 26) {
        var len = colW * (0.62 + 0.34 * Math.abs(Math.sin(c * 3.1 + row * 1.7)));
        if ((row + c) % 5 === 4) { yy += 20; row++; continue; }
        var shimmer = REDUCED ? 1 : 0.6 + 0.4 * Math.sin(p * 3 + row * 0.6 + c);
        ctx.strokeStyle = 'rgba(242,239,233,' + (0.26 + 0.16 * shimmer) + ')';
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(cols[c], yy); ctx.lineTo(cols[c] + len, yy); ctx.stroke();
        yy += 11; row++;
      }
    }
    ctx.restore();
  }

  function d_kg3_two_axes(ctx, p) {
    drawHeader(ctx, 3, '現実　物語の途中から目を覚ました「登場人物」');
    /* 左：物語の途中 */
    var lA = Cue(p, 0.005, 0.06);
    txt(ctx, 'ところが現実の私たちは', 70, 128, fsValue(), TITLE_FONT, INK, 0.95 * lA, 'left');
    txt(ctx, '物語の途中から、ふと目を覚ました', 70, 170, fsNote(), TITLE_FONT, G, Cue(p, 0.0766, 0.17), 'left');
    txt(ctx, '「登場人物」のようなもの', 70, 202, fsNote(), TITLE_FONT, G, Cue(p, 0.1739, 0.24), 'left');
    var chips = [
      { t: '生まれた時代', y: 266, c: 0.2289 },
      { t: 'この体', y: 312, c: 0.2573 },
      { t: '最初の舞台設定', y: 358, c: 0.2722 }
    ];
    for (var i = 0; i < chips.length; i++) {
      var ch = chips[i], a = Cue(p, ch.c, ch.c + 0.06);
      disc(ctx, 82, ch.y - 6, 3.5, G, a);
      txt(ctx, ch.t, 98, ch.y, fsNote(), TITLE_FONT, INK, 0.95 * a, 'left');
      txt(ctx, '自分の手では書いていない', 250, ch.y, fsAxis(), FONT, LIGHT, 0.8 * a, 'left');
    }
    txt(ctx, '自分の力では変えられない', 70, 420, fsNote(), TITLE_FONT, LIGHT, 0.9 * Cue(p, 0.3717, 0.45), 'left');
    /* 右：古典書物のページ */
    var pgA = Cue(p, 0.02, 0.11);
    drawBookPage(ctx, 530, 104, 660, 328, pgA, p);
    /* ページの上に立つ自己の環 */
    var ringA = Cue(p, 0.0766, 0.20);
    disc(ctx, 860, 262, 70, 'rgba(11,19,37,0.88)', ringA);
    selfRing(ctx, 860, 262, 74, ringA, p);
    txt(ctx, '自己', 860, 272, fsTitle(), TITLE_FONT, G, ringA, 'center');
    /* 与えられた土台（文[3] 0.3717 / キーワード 0.4166） */
    var baseA = Cue(p, 0.4166, 0.48);
    rectFill(ctx, 510, 444, 700, 40, 'rgba(217,180,100,0.12)', baseA, 4);
    rectStroke(ctx, 510, 444, 700, 40, G, 1.6, baseA, 4);
    for (var h = 0; h < 20; h++) {
      line(ctx, 530 + h * 34, 484, 520 + h * 34, 496, G, 1, 0.45 * baseA);
    }
    txt(ctx, '変えられない与えられた土台', 860, 470, fsValue(), TITLE_FONT, G, Cue(p, 0.43, 0.50), 'center');
    /* 2 方向の深紅ベクトル：文[4] 分岐点 0.5836 → 左 S5 0.638 → 右 S6 0.7253 / 0.7553 / 0.9069 */
    var joint = { x: 860, y: 500 };
    var lProg = eio(p, 0.638, 0.71);
    var rProg = eio(p, 0.7253, 0.85);
    bezierArrow(ctx, joint, { x: 690, y: 528 }, { x: 590, y: 572 }, { x: 470, y: 604 }, lProg, CRIM, 3, Cue(p, 0.638, 0.675), 12, true, p * 30);
    bezierArrow(ctx, joint, { x: 1010, y: 520 }, { x: 1080, y: 536 }, { x: 1130, y: 548 }, rProg, CRIM, 3, Cue(p, 0.7253, 0.77), 12, true, p * 30);
    disc(ctx, joint.x, joint.y, 5, CRIM, 0.9 * Cue(p, 0.5836, 0.63));
    /* 左矢印ラベル（文[5] 0.638） */
    var lL = Cue(p, 0.638, 0.70);
    txt(ctx, '① 自分でありたくない', 80, 592, fsValue(), TITLE_FONT, CRIM, lL, 'left');
    txt(ctx, 'こんな役から降りてしまいたい', 80, 622, fsNote(), FONT, LIGHT, 0.95 * Cue(p, 0.66, 0.73), 'left');
    /* 右矢印ラベル：語り順「作者の設定を認めず…」（0.7553）→「土台に逆らって…」（0.9069） */
    var rL = Cue(p, 0.9069, 0.95);
    txt(ctx, '② 土台に逆らって、自力で自分であろうとする', 680, 596, fsValue(), TITLE_FONT, CRIM, rL, 'left');
    txt(ctx, '作者の設定を認めず、物語を書き換えようとする', 680, 628, fsNote(), FONT, LIGHT, 0.95 * Cue(p, 0.7553, 0.81), 'left');
  }

  /* ================================================================== */
  /* Scene 4：「死に至る病」の正体                                        */
  /* ================================================================== */
  function d_kg4_concept(ctx, p) {
    drawHeader(ctx, 4, '言葉の整理　日常の「絶望」と、キルケゴールの「絶望」');
    var dimL = 1 - 0.4 * Cue(p, 0.56, 0.68);
    /* 左カード（文[1] 0.1536） */
    var lA = Cue(p, 0.1536, 0.24);
    rectStroke(ctx, 78, 110, 522, 428, 'rgba(154,169,196,0.35)', 1.3, lA, 8);
    rectFill(ctx, 78, 110, 522, 428, 'rgba(20,34,61,0.45)', 0.65 * lA, 8);
    txt(ctx, 'ふだんの言葉の「絶望」', 339, 160, fsValue(), TITLE_FONT, LIGHT, lA * dimL, 'center');
    line(ctx, 150, 180, 528, 180, LIGHT, 1, 0.35 * lA * dimL);
    /* 語り順：落ち込んだり（0.2607）→ 気分（0.3844） */
    txt(ctx, '落ち込み・悲しみ・希望を失う', 339, 342, fsNote(), FONT, LIGHT, Cue(p, 0.2607, 0.34) * dimL, 'center');
    var lB = Cue(p, 0.3844, 0.44);
    txt(ctx, '気分', 339, 292, fsTitle(), TITLE_FONT, '#C4D0E4', lB * dimL, 'center');
    /* 沈む気分の波形 */
    var wA = Cue(p, 0.27, 0.40);
    if (wA > 0.004) {
      ctx.save();
      ctx.globalAlpha = clamp(0.75 * wA * dimL, 0, 1);
      ctx.strokeStyle = LIGHT; ctx.lineWidth = 2;
      ctx.beginPath();
      for (var i = 0; i <= 40; i++) {
        var u = i / 40, x = lerp(130, 548, u);
        var y = 432 + Math.sin(u * PI * 2.2 + p * 2) * 10 + u * 34;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    }
    /* 中央の仕切り（文[2] 0.4581） */
    line(ctx, 640, 128, 640, 520, 'rgba(242,239,233,0.18)', 1, 1);
    diamond(ctx, 640, 322, 12, G, 0.8 * Cue(p, 0.4581, 0.52), true);
    /* 右カード（文[2] 0.4581 で枠のみ、「バランスの崩れ」は文[3] 0.7891） */
    var rA = Cue(p, 0.4581, 0.54);
    rectStroke(ctx, 680, 110, 522, 428, 'rgba(217,180,100,0.55)', 1.5, rA, 8);
    rectFill(ctx, 680, 110, 522, 428, 'rgba(217,180,100,0.05)', 0.8 * rA, 8);
    txt(ctx, 'キルケゴールの「絶望」', 941, 160, fsValue(), TITLE_FONT, G, rA, 'center');
    line(ctx, 752, 180, 1130, 180, G, 1, 0.4 * rA);
    var rB = Cue(p, 0.7891, 0.85);
    txt(ctx, 'バランスの崩れ', 941, 286, fsTitle(), TITLE_FONT, G, rB, 'center');
    txt(ctx, '自分という関係の仕組みに起きた崩れ', 941, 338, fsNote(), TITLE_FONT, INK, Cue(p, 0.83, 0.89), 'center');
    /* 傾いた天秤（文[3] 0.7891） */
    var scA = Cue(p, 0.7891, 0.86);
    if (scA > 0.004) {
      var tilt = 0.17 + 0.13 * eo(p, 0.83, 0.93) + (REDUCED ? 0 : 0.035 * Math.sin(p * 16));
      var sx = 941, sy = 402, half = 92;
      var lx = sx - Math.cos(tilt) * half, ly = sy - Math.sin(tilt) * half;
      var rx = sx + Math.cos(tilt) * half, ry = sy + Math.sin(tilt) * half;
      line(ctx, lx, ly, rx, ry, G, 2.4, scA);
      line(ctx, sx, sy, sx, sy + 62, G, 1.8, scA * 0.8);
      line(ctx, sx - 28, sy + 62, sx + 28, sy + 62, G, 1.8, scA * 0.8);
      var pan = function (px, py, col) {
        line(ctx, px, py, px - 22, py + 26, col, 1.4, scA);
        line(ctx, px, py, px + 22, py + 26, col, 1.4, scA);
        line(ctx, px - 26, py + 26, px + 26, py + 26, col, 1.8, scA);
      };
      pan(lx, ly, CYAN); pan(rx, ry, CRIM);
      txt(ctx, '無限', lx, ly - 12, fsAxis(), FONT, CYAN, scA, 'center');
      txt(ctx, '有限', rx, ry + 48, fsAxis(), FONT, CRIM, scA, 'center');
      disc(ctx, sx, sy, 5, G, scA);
    }
    /* 下部の結論 */
    var cA = Cue(p, 0.86, 0.94);
    rectStroke(ctx, 220, 574, 840, 56, 'rgba(217,180,100,0.6)', 1.5, cA, 28);
    rectFill(ctx, 220, 574, 840, 56, 'rgba(217,180,100,0.08)', 0.9 * cA, 28);
    txt(ctx, '絶望 ＝ 悲しい気分ではなく「関係のバランスの崩れ」', 640, 610, fsValue(), TITLE_FONT, G, cA, 'center');
  }

  function d_kg4_unable_to_die(ctx, p) {
    drawHeader(ctx, 4, '原典定義　絶望の苦悶とは「死ぬことができない」こと');
    /* 引用 2 行（文[3] 0.3648 / 文[4] 0.5128） */
    var q1 = Cue(p, 0.3648, 0.44);
    rectFill(ctx, 76, 90, 1128, 34, 'rgba(20,34,61,0.5)', 0.7 * q1, 3);
    rectFill(ctx, 76, 90, 4, 34, CRIM, q1, 2);
    txt(ctx, '「絶望の苦悶とは、ほかならぬ『死ぬことができない』ということである。', 96, 114, fsNote(), TITLE_FONT, INK, q1, 'left');
    var q2 = Cue(p, 0.5128, 0.58);
    txt(ctx, '　絶望とは、最後の希望であるはずの死さえも存在しない、ということなのである」', 96, 148, fsNote(), TITLE_FONT, INK, q2, 'left');
    /* 左：体の病気（文[1] 0.1602 / 命が終われば 0.196） */
    var lhA = Cue(p, 0.1602, 0.23);
    txt(ctx, '体の病気', 300, 240, fsValue(), TITLE_FONT, LIGHT, lhA, 'center');
    var lp = eo(p, 0.1602, 0.27);
    var ly = 360;
    line(ctx, 130, ly, lerp(130, 520, lp), ly, LIGHT, 2.4, 0.9 * Cue(p, 0.1602, 0.20));
    /* 心拍のような小さな脈 */
    if (lp > 0.2) {
      var px0 = 220, pw = 180;
      ctx.save(); ctx.strokeStyle = LIGHT; ctx.lineWidth = 1.8; ctx.globalAlpha = 0.65 * Math.min(1, (lp - 0.2) * 3);
      ctx.beginPath();
      for (var i = 0; i <= 40; i++) {
        var u = i / 40, x = px0 + u * pw;
        var ph = (u * 3 - (p * 1.2) % 1);
        var y = ly - (Math.abs(ph - 0.5) < 0.06 ? 16 : 0);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke(); ctx.restore();
    }
    var epA = Cue(p, 0.196, 0.27);
    line(ctx, 520, ly - 26, 520, ly + 26, '#F2EFE9', 2.4, 0.9 * epA);
    txt(ctx, '死', 520, ly - 42, fsTitle(), TITLE_FONT, '#F2EFE9', epA, 'center');
    line(ctx, 520, ly, 556, ly, LIGHT, 1.4, 0.4 * epA, [4, 6]);
    txt(ctx, '命が終われば、苦しみも終わる', 310, 480, fsNote(), TITLE_FONT, LIGHT, Cue(p, 0.196, 0.28), 'center');
    /* 中央の区切り */
    line(ctx, 630, 210, 630, 590, 'rgba(242,239,233,0.14)', 1, 1);
    /* 右：漸近螺旋（文[3] 0.3648 開始） */
    var spA = Cue(p, 0.088, 0.16);
    txt(ctx, '死に至る病', 945, 236, fsValue(), TITLE_FONT, G, spA, 'center');
    var spP = eio(p, 0.3648, 0.70);
    var cx = 945, cy = 392, maxT = 1;
    ctx.save();
    ctx.strokeStyle = CRIM; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    ctx.beginPath();
    var steps = 140, started = false;
    for (var k = 0; k <= steps; k++) {
      var t = (k / steps) * spP;
      var theta = t * TAU * 3.1 + 0.5;
      var rr = 168 * Math.exp(-2.55 * t);
      var x = cx + Math.cos(theta) * rr, y = cy + Math.sin(theta) * rr;
      if (!started) { ctx.moveTo(x, y); started = true; } else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
    /* 回り続ける光の粒（終わらないループ） */
    if (spP > 0.5) {
      var tt = (p * 2.2) % 1;
      var th = tt * TAU * 3.1 + 0.5;
      var rr2 = 168 * Math.exp(-2.55 * tt);
      disc(ctx, cx + Math.cos(th) * rr2, cy + Math.sin(th) * rr2, 4.2, '#F6D7D7', 0.9 * spP);
    }
    var corePulse = 0.5 + 0.5 * pulse(p, 1.6);
    disc(ctx, cx, cy, 8, '#0B1325', 0.95 * spP);
    ring(ctx, cx, cy, 9 + corePulse * 3, CRIM, 1.6, spP * 0.85);
    txt(ctx, '中心へ渦を巻き続けても、決して消えない', cx, 576, fsNote(), TITLE_FONT, INK, 0.95 * Cue(p, 0.70, 0.80), 'center');
    txt(ctx, '自分自身を削り続けても終わらない病', cx, 616, fsValue(), TITLE_FONT, CRIM, Cue(p, 0.8845, 0.945), 'center');
  }

  function d_kg4_weakness(ctx, p) {
    drawHeader(ctx, 4, '弱さの絶望　原典→日常');
    txt(ctx, '弱さの絶望', 420, 112, fsTitle(), TITLE_FONT, G, Cue(p, 0.3746, 0.44), 'center');
    txt(ctx, '― 絶望して自己自身であろうとしない', 780, 112, fsValue(), TITLE_FONT, INK, Cue(p, 0.2107, 0.30), 'center');
    /* 自己の環 */
    var cx = 360, cy = 372, r = 104;
    var inA = Cue(p, 0.03, 0.14);
    var brk = eio(p, 0.4487, 0.62);
    selfRing(ctx, cx, cy, r, inA * (1 - 0.45 * brk), p);
    if (brk > 0.01) {
      for (var b = 0; b < 3; b++) {
        ring(ctx, cx + (b - 1) * 6 * brk, cy, r + 6 + b * 7 * brk, G, 1, 0.22 * brk * (1 - b * 0.25), [2, 9 + b * 2], p * 24);
      }
    }
    txt(ctx, '自己の環', cx, cy - r - 20, fsNote(), FONT, LIGHT, 0.9 * inA, 'center');
    /* 引き寄せ線（文[2]「消えてしまいたい」0.5935 から） */
    var maskX = 930, maskY = 352;
    var att = Cue(p, 0.5935, 0.73);
    if (att > 0.004) {
      for (var k = 0; k < 5; k++) {
        var y0 = cy - 64 + k * 32;
        var c1 = { x: lerp(cx + r, maskX - 110, k / 5), y: y0 - 20 + k * 10 };
        var c2 = { x: lerp(cx + r, maskX - 110, k / 5), y: y0 + 26 + k * 8 };
        var p0 = { x: cx + r - 4, y: y0 };
        var p1 = { x: maskX - 92, y: maskY - 36 + k * 18 };
        bezierArrow(ctx, p0, c1, c2, p1, att, G, 1.5, 0.5 * att, 8, true, p * 26 + k * 9);
        var mt = (p * 1.5 + k * 0.21) % 1;
        var mp = bezierPoint(p0, c1, c2, p1, mt);
        disc(ctx, mp.x, mp.y, 3, '#F4E3BC', 0.8 * att * (1 - mt * 0.5));
      }
    }
    /* 光る他人の仮面（「もっと優秀な誰かにすり替われたら」0.6911） */
    var mA = Cue(p, 0.6911, 0.76);
    if (mA > 0.004) {
      var halo = 0.5 + 0.5 * pulse(p, 1.1);
      ring(ctx, maskX, maskY, 102 + halo * 8, CYAN, 1.4, 0.35 * mA);
      ring(ctx, maskX, maskY, 116 + halo * 10, CYAN, 1, 0.2 * mA, [4, 9], -p * 20);
      ctx.save();
      ctx.globalAlpha = clamp(mA, 0, 1);
      ctx.strokeStyle = '#BFE2F0'; ctx.lineWidth = 2.2;
      /* 顔の輪郭 */
      ctx.beginPath();
      ctx.moveTo(maskX, maskY - 72);
      ctx.bezierCurveTo(maskX + 52, maskY - 72, maskX + 62, maskY - 24, maskX + 54, maskY + 12);
      ctx.bezierCurveTo(maskX + 44, maskY + 52, maskX + 16, maskY + 76, maskX, maskY + 82);
      ctx.bezierCurveTo(maskX - 16, maskY + 76, maskX - 44, maskY + 52, maskX - 54, maskY + 12);
      ctx.bezierCurveTo(maskX - 62, maskY - 24, maskX - 52, maskY - 72, maskX, maskY - 72);
      ctx.stroke();
      /* 目 */
      ctx.beginPath();
      ctx.moveTo(maskX - 36, maskY - 14); ctx.quadraticCurveTo(maskX - 22, maskY - 26, maskX - 8, maskY - 14);
      ctx.moveTo(maskX + 36, maskY - 14); ctx.quadraticCurveTo(maskX + 22, maskY - 26, maskX + 8, maskY - 14);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(maskX - 16, maskY + 40); ctx.quadraticCurveTo(maskX, maskY + 50, maskX + 16, maskY + 40);
      ctx.stroke();
      ctx.restore();
    }
    txt(ctx, '別の誰か（他人の仮面）', maskX, 488, fsNote(), TITLE_FONT, CYAN, 0.95 * Cue(p, 0.6911, 0.75), 'center');
    txt(ctx, '「こんな自分なんて消えてしまいたい」', maskX, 524, fsNote(), TITLE_FONT, INK, 0.95 * Cue(p, 0.5935, 0.66), 'center');
    txt(ctx, '「もっと優秀な誰かにすり替われたら」', maskX, 554, fsNote(), TITLE_FONT, INK, 0.95 * Cue(p, 0.6911, 0.75), 'center');
    /* まとめ（文[3] 0.8405） */
    var cA = Cue(p, 0.8405, 0.91);
    line(ctx, 170, 606, 1110, 606, G, 1, 0.3 * cA);
    txt(ctx, '与えられた自分から降りて、別の誰かへ逃げようとするねじれ', 640, 648, fsValue(), TITLE_FONT, INK, cA, 'center');
  }

  function armorPoly(ctx, cx, cy, r, sides, rot, color, lw, alpha) {
    if (alpha <= 0.004) return;
    ctx.save();
    ctx.globalAlpha = clamp(ctx.globalAlpha * alpha, 0, 1);
    ctx.strokeStyle = color; ctx.lineWidth = lw;
    ctx.beginPath();
    for (var i = 0; i <= sides; i++) {
      var a = rot + (i / sides) * TAU;
      var x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  }

  function d_kg4_defiance(ctx, p) {
    drawHeader(ctx, 4, '反抗の絶望　原典→日常→統合');
    txt(ctx, '反抗の絶望　―　絶望して自己自身であろうとする', 640, 112, fsValue(), TITLE_FONT, G, Cue(p, 0.0673, 0.16), 'center');
    txt(ctx, '誰にも頼らず、完璧な自分を自力で作ろうとする', 640, 150, fsNote(), TITLE_FONT, INK, 0.95 * Cue(p, 0.2452, 0.33), 'center');
    var cx = 640, cy = 302, r = 74;
    var inA = Cue(p, 0.03, 0.13);
    /* 土台 */
    var gA = Cue(p, 0.05, 0.14);
    line(ctx, 330, 514, 950, 514, G, 1.8, 0.75 * gA);
    for (var h = 0; h < 22; h++) {
      line(ctx, 350 + h * 28, 516, 340 + h * 28, 528, G, 1, 0.4 * gA);
    }
    txt(ctx, '与えられた土台', 880, 500, fsNote(), TITLE_FONT, LIGHT, 0.9 * gA, 'center');
    /* 接続線と断ち切り */
    var cut = eio(p, 0.2452, 0.43);
    var y0 = cy + r, y1 = 514;
    if (cut < 0.5) {
      line(ctx, cx, y0, cx, lerp(y0, y1, eo(p, 0.08, 0.22)), G, 2.2, 0.8 * inA);
    }
    if (cut > 0.01) {
      var gapY = lerp(y0, y1, 0.62);
      line(ctx, cx, gapY - 18, cx, y1, G, 2, 0.22 * (1 - cut * 0.6), [4, 8]);
      line(ctx, cx - 14, gapY - 10, cx + 14, gapY + 8, CRIM, 2.4, cut);
      line(ctx, cx + 14, gapY - 10, cx - 14, gapY + 8, CRIM, 2.4, cut);
      txt(ctx, '接続を自ら断ち切る', cx + 36, gapY + 2, fsNote(), TITLE_FONT, CRIM, 0.95 * Cue(p, 0.2452, 0.35), 'left');
    }
    /* 自己の環＋内なる赤 */
    selfRing(ctx, cx, cy, r, inA, p);
    var crackA = Cue(p, 0.6686, 0.74);
    if (crackA > 0.004) {
      var cg = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
      cg.addColorStop(0, 'rgba(223,109,109,' + (0.34 * crackA) + ')');
      cg.addColorStop(1, 'rgba(223,109,109,0)');
      ctx.save(); ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(cx, cy, r - 4, 0, TAU); ctx.fill(); ctx.restore();
      ctx.save();
      ctx.strokeStyle = CRIM; ctx.lineWidth = 1.6;
      ctx.globalAlpha = clamp(crackA * (0.55 + 0.4 * pulse(p, 2.2)), 0, 1);
      for (var i = 0; i < 5; i++) {
        var a = i * 1.26 + 0.3;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * 14, cy + Math.sin(a) * 14);
        ctx.lineTo(cx + Math.cos(a + 0.12) * 34, cy + Math.sin(a + 0.12) * 34);
        ctx.lineTo(cx + Math.cos(a - 0.08) * 52, cy + Math.sin(a - 0.08) * 52);
        ctx.stroke();
      }
      ctx.restore();
    }
    /* 重い多角形の鎧 */
    var a1 = eo(p, 0.36, 0.48), a2 = eo(p, 0.46, 0.58), a3 = eo(p, 0.56, 0.68);
    if (a1 > 0.004) {
      var r1 = lerp(150, 116, a1);
      armorPoly(ctx, cx, cy, r1, 6, 0.26, 'rgba(154,169,196,0.75)', 2.2, a1 * 0.9);
      armorPoly(ctx, cx, cy, r1 - 5, 6, 0.26, 'rgba(217,180,100,0.55)', 1, a1 * 0.7);
      for (var v = 0; v < 6; v++) {
        var av = 0.26 + v * TAU / 6;
        disc(ctx, cx + Math.cos(av) * r1, cy + Math.sin(av) * r1, 4, '#CBD6E8', a1 * 0.9);
      }
    }
    if (a2 > 0.004) {
      var r2 = lerp(142, 132, a2);
      armorPoly(ctx, cx, cy, r2, 8, 0.6, 'rgba(154,169,196,0.55)', 2, a2 * 0.8);
      armorPoly(ctx, cx, cy, r2 - 4, 8, 0.6, 'rgba(217,180,100,0.35)', 1, a2 * 0.5);
    }
    if (a3 > 0.004) {
      var r3 = lerp(154, 146, a3);
      armorPoly(ctx, cx, cy, r3, 5, 0.1, 'rgba(242,239,233,0.38)', 1.6, a3 * 0.8);
    }
    txt(ctx, '心の奥は硬くこわばっていく', 640, 572, fsNote(), TITLE_FONT, LIGHT, 0.95 * Cue(p, 0.6686, 0.74), 'center');
    /* 下部 1 点で統合（文[3] キーワード 同じひとつのねじれの裏表 0.9119） */
    var uA = eio(p, 0.9119, 0.962);
    if (uA > 0.004) {
      bezierArrow(ctx, { x: 140, y: 600 }, { x: 320, y: 640 }, { x: 500, y: 640 }, { x: 640, y: 634 }, uA, CRIM, 2.4, 0.9, 10, true, p * 24);
      bezierArrow(ctx, { x: 1140, y: 600 }, { x: 960, y: 640 }, { x: 780, y: 640 }, { x: 640, y: 634 }, uA, CRIM, 2.4, 0.9, 10, true, p * 24);
      disc(ctx, 640, 634, 6 + 2 * pulse(p, 1.8), CRIM, uA);
      txt(ctx, '弱さの絶望', 160, 590, fsAxis(), FONT, LIGHT, 0.9 * uA, 'center');
      txt(ctx, '反抗の絶望', 1120, 590, fsAxis(), FONT, LIGHT, 0.9 * uA, 'center');
      txt(ctx, '同じひとつのねじれ（与えられた自分を引き受けられない）', 640, 672, fsNote(), TITLE_FONT, G, uA, 'center');
    }
  }

  /* ================================================================== */
  /* 建物（三階建ての家）共通描画                                          */
  /* ================================================================== */
  function houseGeom(cx, baseY, w, h) {
    var hb = h * 0.22, h1 = h * 0.27, h2 = h * 0.27, hr = h * 0.24;
    var gy = baseY - hb;
    var f1t = gy - h1;
    var f2t = f1t - h2;
    var apexY = f2t - hr;
    return {
      cx: cx, baseY: baseY, w: w, h: h, hb: hb, h1: h1, h2: h2, hr: hr,
      gy: gy, left: cx - w / 2, right: cx + w / 2,
      bl: cx - w * 0.45, br: cx + w * 0.45,
      f1t: f1t, f1b: gy, f2t: f2t, f2b: f1t,
      apexY: apexY,
      f1c: (f1t + gy) / 2, f2c: (f2t + f1t) / 2, bc: (gy + baseY) / 2
    };
  }

  function drawHouseArt(ctx, cx, baseY, w, h, lights, alpha, opts) {
    opts = opts || {};
    var g = houseGeom(cx, baseY, w, h);
    if (alpha !== undefined && alpha <= 0.004) return g;
    var lc = opts.line || G;
    var lb = lights.b || 0, l1 = lights.f1 || 0, l2 = lights.f2 || 0;
    ctx.save();
    if (alpha !== undefined) ctx.globalAlpha = clamp(ctx.globalAlpha * alpha, 0, 1);
    /* 室内の灯り */
    var fillFloor = function (x0, x1, y0, y1, l, warm) {
      if (l <= 0.004) return;
      var gr = ctx.createLinearGradient(0, y0, 0, y1);
      var c = warm || '217,180,100';
      gr.addColorStop(0, 'rgba(' + c + ',' + (0.26 * l) + ')');
      gr.addColorStop(1, 'rgba(' + c + ',' + (0.07 * l) + ')');
      ctx.fillStyle = gr;
      ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    };
    fillFloor(g.bl, g.br, g.gy, g.baseY, lb, '232,168,85');
    fillFloor(g.left, g.right, g.f1t, g.f1b, l1, '217,180,100');
    fillFloor(g.left, g.right, g.f2t, g.f2b, l2, '230,196,120');
    /* 窓 */
    var winCols = ['rgba(245,222,160,', 'rgba(28,42,68,'];
    var drawFloorWindows = function (x0, x1, y0, y1, l) {
      var n = 3;
      var ww = Math.min(30, (x1 - x0) * 0.14);
      var wh = (y1 - y0) * 0.42;
      var span = (x1 - x0) * 0.56;
      var startX = (x0 + x1) / 2 - span / 2;
      for (var i = 0; i < n; i++) {
        var wx = startX + (span / (n - 1)) * i - ww / 2;
        var wy = (y0 + y1) / 2 - wh / 2;
        if (l > 0.02) {
          ctx.save();
          ctx.shadowColor = 'rgba(245,215,140,0.7)';
          ctx.shadowBlur = REDUCED ? 4 : 12 * l;
          ctx.fillStyle = 'rgba(245,222,160,' + (0.2 + 0.7 * l) + ')';
          ctx.fillRect(wx, wy, ww, wh);
          ctx.restore();
        } else {
          ctx.fillStyle = 'rgba(8,14,28,0.75)';
          ctx.fillRect(wx, wy, ww, wh);
        }
        ctx.strokeStyle = lc;
        ctx.lineWidth = 1.2;
        ctx.strokeRect(wx, wy, ww, wh);
        ctx.beginPath();
        ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh);
        ctx.moveTo(wx, wy + wh / 2); ctx.lineTo(wx + ww, wy + wh / 2);
        ctx.stroke();
      }
    };
    drawFloorWindows(g.bl, g.br, g.gy, g.baseY, lb);
    drawFloorWindows(g.left, g.right, g.f1t, g.f1b, l1);
    drawFloorWindows(g.left, g.right, g.f2t, g.f2b, l2);
    /* 地面 */
    ctx.strokeStyle = lc; ctx.lineWidth = 1.6; ctx.globalAlpha *= 0.8;
    ctx.beginPath(); ctx.moveTo(cx - w * 0.9, g.gy); ctx.lineTo(g.bl, g.gy); ctx.moveTo(g.br, g.gy); ctx.lineTo(cx + w * 0.9, g.gy); ctx.stroke();
    ctx.globalAlpha /= 0.8;
    /* 地面のハッチ */
    ctx.strokeStyle = 'rgba(154,169,196,0.5)'; ctx.lineWidth = 1;
    var gx;
    for (gx = cx - w * 0.88; gx < g.bl - 6; gx += 14) {
      ctx.beginPath(); ctx.moveTo(gx, g.gy + 2); ctx.lineTo(gx - 7, g.gy + 12); ctx.stroke();
    }
    for (gx = g.br + 10; gx < cx + w * 0.88; gx += 14) {
      ctx.beginPath(); ctx.moveTo(gx, g.gy + 2); ctx.lineTo(gx - 7, g.gy + 12); ctx.stroke();
    }
    /* 外壁・床スラブ */
    ctx.strokeStyle = lc; ctx.lineWidth = 2; ctx.globalAlpha = clamp(ctx.globalAlpha * 0.95, 0, 1);
    ctx.strokeRect(g.left, g.f2t, g.right - g.left, g.gy - g.f2t);
    ctx.strokeRect(g.bl, g.gy, g.br - g.bl, g.baseY - g.gy);
    /* 床板 */
    ctx.beginPath();
    ctx.moveTo(g.left, g.f1t); ctx.lineTo(g.right, g.f1t);
    ctx.moveTo(g.left, g.f2t); ctx.lineTo(g.right, g.f2t);
    ctx.stroke();
    /* 屋根 */
    ctx.beginPath();
    ctx.moveTo(g.left - 12, g.f2t); ctx.lineTo(cx, g.apexY); ctx.lineTo(g.right + 12, g.f2t);
    ctx.closePath(); ctx.stroke();
    /* 屋根のハッチ */
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(g.left - 12, g.f2t); ctx.lineTo(cx, g.apexY); ctx.lineTo(g.right + 12, g.f2t);
    ctx.closePath(); ctx.clip();
    ctx.strokeStyle = 'rgba(217,180,100,0.35)'; ctx.lineWidth = 1;
    for (var hx = g.left - 40; hx < g.right + 60; hx += 12) {
      ctx.beginPath(); ctx.moveTo(hx, g.f2t + 2); ctx.lineTo(hx + (g.f2t - g.apexY) * 0.8, g.apexY); ctx.stroke();
    }
    ctx.restore();
    /* 壁のハッチ（外壁の内側） */
    ctx.strokeStyle = 'rgba(217,180,100,0.28)'; ctx.lineWidth = 1;
    for (var wy2 = g.f2t + 8; wy2 < g.gy - 2; wy2 += 9) {
      ctx.beginPath(); ctx.moveTo(g.left + 2, wy2); ctx.lineTo(g.left + 8, wy2 - 6); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(g.right - 2, wy2); ctx.lineTo(g.right - 8, wy2 - 6); ctx.stroke();
    }
    for (var wyb = g.gy + 8; wyb < g.baseY - 4; wyb += 9) {
      ctx.beginPath(); ctx.moveTo(g.bl + 2, wyb); ctx.lineTo(g.bl + 8, wyb - 6); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(g.br - 2, wyb); ctx.lineTo(g.br - 8, wyb - 6); ctx.stroke();
    }
    /* 設計寸法線 */
    ctx.strokeStyle = 'rgba(154,169,196,0.45)'; ctx.lineWidth = 1;
    ctx.setLineDash([3, 5]);
    ctx.beginPath(); ctx.moveTo(g.left - 24, g.f2t); ctx.lineTo(g.left - 24, g.baseY); ctx.stroke();
    ctx.setLineDash([]);
    for (var ty = 0; ty < 4; ty++) {
      var yy2 = [g.f2t, g.f1t, g.gy, g.baseY][ty];
      ctx.beginPath(); ctx.moveTo(g.left - 30, yy2); ctx.lineTo(g.left - 18, yy2); ctx.stroke();
    }
    /* 煙突 */
    ctx.strokeStyle = lc; ctx.lineWidth = 1.6;
    ctx.strokeRect(cx + w * 0.22, g.apexY + g.hr * 0.28, Math.max(10, w * 0.05), g.hr * 0.42);
    ctx.restore();
    return g;
  }

  /* ================================================================== */
  /* Scene 5：気づかない絶望                                              */
  /* ================================================================== */
  function d_kg5_question(ctx, p) {
    drawHeader(ctx, 5, '素朴な疑問　「絶望を感じていない」は反論になるか？');
    /* 緊張した深紅の線が引いていく */
    var ret = eo(p, 0.02, 0.12);
    var ta = (1 - ret) * Cue(p, 0.0, 0.03);
    if (ta > 0.004) {
      line(ctx, 0, 132, 380 * (1 - ret), 132, CRIM, 2, ta);
      line(ctx, 1280, 600, 1280 - 420 * (1 - ret), 600, CRIM, 2, ta);
      line(ctx, 0, 660, 300 * (1 - ret), 660, CRIM, 1.5, ta * 0.7);
    }
    /* 穏やかな銀青の波形 */
    var grow = eio(p, 0.05, 0.26);
    if (grow > 0.004) {
      ctx.save();
      ctx.strokeStyle = CYAN; ctx.lineWidth = 2.4; ctx.globalAlpha = 0.82;
      ctx.beginPath();
      var N = 120, xe = lerp(80, 1200, grow);
      for (var i = 0; i <= N; i++) {
        var u = i / N, x = lerp(80, xe, u);
        var amp = REDUCED ? 2.5 : 6;
        var y = 292 + Math.sin(x * 0.012 + p * 6) * amp + Math.sin(x * 0.031 + p * 4) * amp * 0.34;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
      line(ctx, 80, 292, 1200, 292, 'rgba(154,169,196,0.28)', 1, 0.6, [3, 7]);
    }
    txt(ctx, '平穏な日常の波形', 90, 256, fsNote(), FONT, LIGHT, 0.9 * Cue(p, 0.08, 0.16), 'left');
    /* 反論の引用 */
    var q1 = Cue(p, 0.1839, 0.26);
    txt(ctx, '「でも、そんなに自分と戦って苦しんでいる人ばかりではない。', 170, 386, fsValue(), TITLE_FONT, INK, q1, 'left');
    var q2 = Cue(p, 0.4100, 0.50);
    txt(ctx, '毎日それなりに楽しく暮らし、絶望なんて一度も感じていない人の方が', 170, 434, fsValue(), TITLE_FONT, INK, q2, 'left');
    txt(ctx, 'ずっと多いじゃないか」と。', 170, 474, fsValue(), TITLE_FONT, INK, q2, 'left');
    txt(ctx, '「', 122, 386, fsTitle(), TITLE_FONT, G, q1, 'left');
    /* 問いの枠（文[2] 終盤〜終了直前 0.66..0.71） */
    var bA = Cue(p, 0.66, 0.71);
    if (bA > 0.004) {
      rectStroke(ctx, 190, 520, 900, 70, 'rgba(217,180,100,0.65)', 1.6, bA, 8);
      rectFill(ctx, 190, 520, 900, 70, 'rgba(217,180,100,0.07)', 0.9 * bA, 8);
      txt(ctx, '「絶望を感じていない」＝「絶望していない」と言えるか？', 640, 564, fsTitle(), TITLE_FONT, G, bA, 'center');
    }
    txt(ctx, 'まさにここから、キルケゴールのいちばん鋭い逆転が始まる', 640, 642, fsNote(), TITLE_FONT, LIGHT, 0.92 * Cue(p, 0.7673, 0.84), 'center');
  }

  function distortionY(x) {
    return 352 + Math.sin(x * 0.021) * 20 + Math.sin(x * 0.057 + 1.2) * 10;
  }

  function d_kg5_physician(ctx, p) {
    drawHeader(ctx, 5, '医師のたとえ　「思い込みの健康」');
    var qA = Cue(p, 0.1491, 0.24);
    rectFill(ctx, 64, 90, 1152, 52, 'rgba(20,34,61,0.55)', 0.78 * qA, 4);
    rectFill(ctx, 64, 90, 4, 52, G, qA, 2);
    txt(ctx, '「一般に医師は、まさに医師であるからこそ、本人が自分の状態について語ることを、そのまま信用しない」', 86, 123, fsAxis(), TITLE_FONT, INK, qA, 'left');
    /* モニター枠 */
    var mA = Cue(p, 0.03, 0.12);
    rectStroke(ctx, 90, 180, 1100, 230, 'rgba(103,195,224,0.35)', 1.4, mA, 8);
    rectFill(ctx, 90, 180, 1100, 230, 'rgba(10,22,42,0.55)', 0.8 * mA, 8);
    for (var gy = 220; gy < 410; gy += 40) {
      line(ctx, 100, gy, 1180, gy, 'rgba(103,195,224,0.10)', 1, mA);
    }
    txt(ctx, '本人の気持ち：痛みなし・楽しい', 116, 212, fsNote(), FONT, CYAN, 0.95 * Cue(p, 0.3570, 0.43), 'left');
    /* 主観の波形（文[3] 0.3570 開始） */
    var wp = eio(p, 0.3570, 0.49);
    if (wp > 0.004) {
      ctx.save();
      ctx.strokeStyle = CYAN; ctx.lineWidth = 2.4; ctx.globalAlpha = 0.82;
      ctx.beginPath();
      var N = 130, xe = lerp(116, 1164, wp);
      for (var i = 0; i <= N; i++) {
        var x = lerp(116, xe, i / N);
        var amp = REDUCED ? 3 : 7;
        var y = 300 + Math.sin(x * 0.014 + p * 5) * amp + Math.sin(x * 0.04 + p * 3) * amp * 0.3;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    }
    /* 思い込みの健康（文[4] 0.5649） */
    var hA = Cue(p, 0.5649, 0.63);
    if (hA > 0.004) {
      rectStroke(ctx, 900, 196, 260, 36, G, 1.4, hA, 18);
      rectFill(ctx, 900, 196, 260, 36, 'rgba(217,180,100,0.12)', hA, 18);
      txt(ctx, '思い込みの健康', 1030, 222, fsNote(), TITLE_FONT, G, hA, 'center');
    }
    /* 透視スキャン（文[5] 0.6392 開始 / バランスの崩れ 0.7604） */
    var scanCue = eio(p, 0.6392, 0.82);
    var scanX = lerp(100, 1180, scanCue);
    var scanVisible = Cue(p, 0.6392, 0.675) * (1 - Cue(p, 0.90, 0.96));
    if (p >= 0.6392 && scanVisible > 0.004) {
      /* 隠れた構造（バランスの崩れ） */
      ctx.save();
      ctx.beginPath();
      ctx.rect(90, 180, Math.max(0, scanX - 90), 230);
      ctx.clip();
      ctx.strokeStyle = CRIM; ctx.lineWidth = 2;
      ctx.globalAlpha = 0.9 * scanVisible;
      ctx.beginPath();
      for (var k = 0; k <= 120; k++) {
        var xx = lerp(116, 1164, k / 120);
        var yy = distortionY(xx);
        if (k === 0) ctx.moveTo(xx, yy); else ctx.lineTo(xx, yy);
      }
      ctx.stroke();
      /* 乱れた関係のループ */
      ctx.strokeStyle = 'rgba(223,109,109,0.55)';
      ctx.lineWidth = 1.4;
      for (var d = 0; d < 6; d++) {
        var dx = 250 + d * 150;
        ctx.beginPath();
        ctx.ellipse(dx, 360 + (d % 2) * 14, 42, 16, (d % 3) * 0.5, 0, TAU);
        ctx.stroke();
      }
      ctx.restore();
      /* スキャン線 */
      line(ctx, scanX, 180, scanX, 410, G, 2.4, scanVisible);
      ctx.save();
      ctx.shadowColor = 'rgba(217,180,100,0.8)';
      ctx.shadowBlur = REDUCED ? 6 : 16;
      ctx.fillStyle = G;
      ctx.fillRect(scanX - 2, 180, 4, 230);
      ctx.restore();
      arrowHead(ctx, scanX, 180, -PI / 2, 9, G, scanVisible);
    }
    txt(ctx, '隠れた「関係のバランスの崩れ」', 900, 448, fsNote(), TITLE_FONT, CRIM, 0.95 * Cue(p, 0.7604, 0.83), 'left');
    /* 結論（文[6] 0.8342 / キーワード 0.9112） */
    var cA = Cue(p, 0.8342, 0.91);
    line(ctx, 190, 500, 1090, 500, G, 1, 0.28 * cA);
    txt(ctx, '本人が苦しんでいない ≠ 絶望していない証拠にはならない', 640, 544, fsValue(), TITLE_FONT, INK, cA, 'center');
    txt(ctx, '医師は、本人の自己申告をそのまま信用しない', 640, 592, fsNote(), TITLE_FONT, G, 0.92 * Cue(p, 0.90, 0.95), 'center');
  }

  function drawLeader(ctx, x1, y1, x2, y2, alpha) {
    line(ctx, x1, y1, x2, y2, G, 1.2, 0.7 * alpha);
    disc(ctx, x1, y1, 3, G, alpha);
  }

  function d_kg5_house(ctx, p) {
    drawHeader(ctx, 5, '三階建ての家のたとえ――地下室・一階・最上階');
    /* 原典引用（文[2] 0.1618） */
    var qA = Cue(p, 0.1618, 0.25);
    if (qA > 0.004) {
      rectFill(ctx, 66, 88, 1148, 56, 'rgba(20,34,61,0.55)', 0.78 * qA, 4);
      rectFill(ctx, 66, 88, 4, 56, G, qA, 2);
      txt(ctx, '「人間のあり方を、地下室と一階と二階のある家にたとえるなら、ほとんどの人間は、', 88, 110, fsAxis(), TITLE_FONT, INK, qA, 'left');
      txt(ctx, '　立派な二階が空いているのに、あえて地下室――感覚的なものの領域――に住むことを好む」', 88, 134, fsAxis(), TITLE_FONT, INK, qA, 'left');
    }
    var q2 = Cue(p, 0.3974, 0.48);
    txt(ctx, '「二階へ上がりませんか」と勧められると、腹を立てさえする', 880, 166, fsNote(), TITLE_FONT, LIGHT, 0.95 * q2, 'center');
    /* 家：文[2][3] で断面＋地下室だけ灯る。文[6] 一階、文[7] 最上階（最後まで消さない） */
    var houseA = Cue(p, 0.088, 0.17);
    var lB = eio(p, 0.1863, 0.27) * (0.85 + 0.15 * pulse(p, 1.3));
    var l1 = eio(p, 0.7291, 0.79);
    var l2 = eio(p, 0.8589, 0.92);
    var g = drawHouseArt(ctx, 400, 630, 350, 450, { b: lB, f1: l1, f2: l2 }, houseA);
    /* ラベル接続 */
    /* 地下室（文[5] 0.6166） */
    var bA = Cue(p, 0.6166, 0.68);
    if (bA > 0.004) {
      drawLeader(ctx, 575, g.bc, 640, g.bc, bA);
      txt(ctx, '地下室：感覚の世界（美的段階）', 650, g.bc - 6, fsValue(), TITLE_FONT, G, bA, 'left');
      txt(ctx, '目の前の快・心地よさで生きる', 650, g.bc + 26, fsNote(), FONT, LIGHT, 0.95 * Cue(p, 0.64, 0.71), 'left');
    }
    /* 一階（文[6] 0.7291） */
    var f1A = Cue(p, 0.7291, 0.79);
    if (f1A > 0.004) {
      drawLeader(ctx, 575, g.f1c, 640, g.f1c, f1A);
      txt(ctx, '一階：理性・倫理の世界（倫理的段階）', 650, g.f1c - 6, fsValue(), TITLE_FONT, G, f1A, 'left');
      txt(ctx, '責任を持ち「どう生きるか」と向き合う', 650, g.f1c + 26, fsNote(), FONT, LIGHT, 0.95 * Cue(p, 0.76, 0.82), 'left');
    }
    /* 最上階（文[7] 0.8589） */
    var f2A = Cue(p, 0.8589, 0.92);
    if (f2A > 0.004) {
      drawLeader(ctx, 575, g.f2c, 640, g.f2c, f2A);
      txt(ctx, '二階：精神 ＝ 自己の世界（宗教的段階）', 650, g.f2c - 6, fsValue(), TITLE_FONT, G, f2A, 'left');
      txt(ctx, 'この家の主人が本来住むべき最上階', 650, g.f2c + 26, fsNote(), FONT, LIGHT, 0.95 * Cue(p, 0.88, 0.93), 'left');
    }
    /* 最上階の輝きを最後まで保つ */
    if (l2 > 0.05) {
      var halo = 0.5 + 0.5 * pulse(p, 1.0);
      ring(ctx, 400, g.f2c, 56 + halo * 8, 'rgba(248,231,188,0.55)', 1.6, 0.7 * l2);
      disc(ctx, 400, g.f2c, 12 + halo * 3, 'rgba(248,231,188,0.35)', 0.8 * l2);
    }
  }

  function drawCoin(ctx, cx, cy, r, alpha, worn, idx) {
    if (alpha <= 0.004) return;
    ctx.save();
    ctx.globalAlpha = clamp(ctx.globalAlpha * alpha, 0, 1);
    disc(ctx, cx, cy, r, 'rgba(190,164,104,0.25)', 1);
    ring(ctx, cx, cy, r, G, 2, 0.95);
    ring(ctx, cx, cy, r * 0.82, 'rgba(242,239,233,0.55)', 1.1, 0.8);
    /* すり減った刻印 */
    ctx.strokeStyle = 'rgba(242,239,233,0.55)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.28, cy - r * 0.18 + (idx % 2) * 2);
    ctx.lineTo(cx, cy - r * 0.34);
    ctx.lineTo(cx + r * 0.28, cy - r * 0.18);
    ctx.moveTo(cx - r * 0.24, cy + r * 0.06);
    ctx.lineTo(cx + r * 0.24, cy + r * 0.06 + (1 - worn) * 3);
    ctx.moveTo(cx, cy - r * 0.32);
    ctx.lineTo(cx, cy + r * 0.30);
    ctx.stroke();
    ctx.restore();
  }

  function rockPoints(cx, cy, R, m) {
    var n = 9, pts = [];
    for (var i = 0; i < n; i++) {
      var a = i * TAU / n;
      var raw = 0.72 + 0.30 * Math.abs(Math.sin(i * 2.3 + 0.7));
      var rr = R * lerp(raw, 0.9, m);
      pts.push({ x: cx + Math.cos(a) * rr, y: cy + Math.sin(a) * rr * 0.88 });
    }
    return pts;
  }

  function d_kg5_coin(ctx, p) {
    drawHeader(ctx, 5, '地下室に居座る暮らし　丸くなった石と使い古された硬貨');
    var qA = Cue(p, 0.6204, 0.71);
    if (qA > 0.004) {
      rectFill(ctx, 64, 88, 1152, 48, 'rgba(20,34,61,0.55)', 0.75 * qA, 4);
      rectFill(ctx, 64, 88, 4, 48, G, qA, 2);
      txt(ctx, '「他の人々と同じになり、ひとつの模造品、群衆のなかのひとつの番号になることの方が、はるかに楽で安全だと感じる」', 86, 118, fsAxis(), TITLE_FONT, INK, qA, 'left');
    }
    /* 左：縮小した家（地下室だけ灯る） */
    var hA = Cue(p, 0.03, 0.12);
    var miniG = drawHouseArt(ctx, 210, 452, 210, 268, { b: 0.95 * (0.85 + 0.15 * pulse(p, 1.2)), f1: 0.04, f2: 0.03 }, hA);
    txt(ctx, '地下室だけが灯る家', 210, 490, fsAxis(), FONT, LIGHT, 0.9 * Cue(p, 0.1589, 0.24), 'center');
    var arrP = eo(p, 0.36, 0.46);
    bezierArrow(ctx, { x: 320, y: 420 }, { x: 400, y: 420 }, { x: 440, y: 400 }, { x: 500, y: 400 }, arrP, G, 2.4, 0.85, 10, false);
    /* 右：流れの台（文[2] 0.4258） */
    var baseA = Cue(p, 0.4258, 0.52);
    line(ctx, 500, 448, 1180, 448, 'rgba(154,169,196,0.55)', 1.6, baseA);
    for (var t = 0; t < 24; t++) {
      var tx = 510 + ((t * 32 + (REDUCED ? 0 : p * 160)) % 660);
      line(ctx, tx, 450, tx - 6, 460, LIGHT, 1, 0.5 * baseA);
    }
    /* 角のある多面体 → 丸石（文[5] 小石のように角が取れて丸くなり 0.8592） */
    var rockA = Cue(p, 0.8511, 0.89);
    var morph = eio(p, 0.8592, 0.91);
    var rx = lerp(585, 735, morph);
    var ry = lerp(392, 414, morph);
    if (rockA > 0.004) {
      var pts = rockPoints(rx, ry, 58, morph);
      ctx.save();
      ctx.globalAlpha = clamp(rockA, 0, 1);
      ctx.fillStyle = 'rgba(154,169,196,0.14)';
      ctx.beginPath();
      for (var i = 0; i < pts.length; i++) { if (i === 0) ctx.moveTo(pts[i].x, pts[i].y); else ctx.lineTo(pts[i].x, pts[i].y); }
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = morph > 0.6 ? 'rgba(217,180,100,0.9)' : G;
      ctx.lineWidth = 2.2 - morph * 0.5;
      if (morph > 0.25) ctx.setLineDash([4 * morph, 10 * morph]);
      ctx.beginPath();
      for (var j = 0; j < pts.length; j++) { if (j === 0) ctx.moveTo(pts[j].x, pts[j].y); else ctx.lineTo(pts[j].x, pts[j].y); }
      ctx.closePath(); ctx.stroke();
      ctx.restore();
    }
    /* 削られて丸くなった小石 */
    var pebA = Cue(p, 0.90, 0.945);
    if (pebA > 0.004) {
      disc(ctx, 735, 416, 36, 'rgba(190,164,104,0.28)', pebA);
      ring(ctx, 735, 416, 36, G, 2.2, pebA);
      ring(ctx, 735, 416, 22, 'rgba(242,239,233,0.4)', 1, pebA * 0.8);
    }
    /* 中盤（文[4]）：ひとつの模造品 0.6552 → 群衆のなかのひとつの番号 0.7074 */
    txt(ctx, 'ひとつの模造品', 950, 286, fsNote(), TITLE_FONT, G, 0.95 * Cue(p, 0.6552, 0.70), 'center');
    txt(ctx, '群衆のなかの、ひとつの番号', 950, 322, fsNote(), TITLE_FONT, G, 0.95 * Cue(p, 0.7074, 0.76), 'center');
    /* 終盤（文[5]）：硬貨の列は「使い古された硬貨のように」0.9118 で出現 */
    for (var c = 0; c < 5; c++) {
      var cCue = Cue(p, 0.9118 + c * 0.011, 0.945 + c * 0.011);
      if (cCue > 0.004) {
        var cx2 = 820 + c * 74;
        var bob = REDUCED ? 0 : Math.sin(p * 14 + c * 1.3) * 2;
        drawCoin(ctx, cx2, 410 + bob, 30, cCue, 0.4 + c * 0.08, c);
      }
    }
    line(ctx, 790, 448, 1180, 448, 'rgba(217,180,100,0.45)', 1.2, Cue(p, 0.90, 0.94));
    var cA = Cue(p, 0.925, 0.97);
    line(ctx, 200, 572, 1080, 572, G, 1, 0.3 * cA);
    txt(ctx, '小石のように角が取れて丸くなり、使い古された硬貨のように世間で流通する', 640, 616, fsNote(), TITLE_FONT, INK, cA, 'center');
  }

  function d_kg5_unaware_summary(ctx, p) {
    drawHeader(ctx, 5, '現代の日常と三つの階　気づかない絶望');
    /* 現代の指標（前半）：文[1] ① 流行の波 0.0522 → ② SNS 0.0832 → ③ 偏差値 0.1064 */
    var p1 = 1 - Cue(p, 0.295, 0.332);
    if (p1 > 0.004) {
      /* ① 流行の波 */
      var m3 = Cue(p, 0.0522, 0.10) * p1;
      if (m3 > 0.004) {
        ctx.save(); ctx.strokeStyle = LIGHT; ctx.lineWidth = 1.8; ctx.globalAlpha = 0.7 * m3;
        ctx.beginPath();
        for (var i = 0; i <= 60; i++) {
          var xx = lerp(300, 980, i / 60);
          var yy = 530 + Math.sin(i * 0.42 + p * 5) * 12;
          if (i === 0) ctx.moveTo(xx, yy); else ctx.lineTo(xx, yy);
        }
        ctx.stroke(); ctx.restore();
        line(ctx, 300, 556, 980, 556, LIGHT, 1, 0.4 * m3);
      }
      txt(ctx, '流行・タイムラインの波', 640, 590, fsNote(), FONT, LIGHT, 0.9 * m3, 'center');
      /* ② SNS の数字 */
      var m2 = Cue(p, 0.0832, 0.13) * p1;
      rectStroke(ctx, 900, 170, 270, 74, 'rgba(103,195,224,0.55)', 1.4, m2, 12);
      txt(ctx, '♡  1,284    フォロー 32', 1035, 214, fsNote(), FONT, CYAN, 0.95 * m2, 'center');
      txt(ctx, 'SNS の数字', 1035, 270, fsNote(), FONT, LIGHT, 0.9 * m2, 'center');
      /* ③ 偏差値のものさし */
      var m1 = Cue(p, 0.1064, 0.16) * p1;
      var gx = 250, gy = 286, gr = 82;
      arcStroke(ctx, gx, gy, gr, PI * 0.85, PI * 0.15, LIGHT, 2, 0.7 * m1);
      for (var t = 0; t < 9; t++) {
        var ta = PI * 0.85 + (PI * 0.7) * (t / 8);
        line(ctx, gx + Math.cos(ta) * (gr - 8), gy + Math.sin(ta) * (gr - 8), gx + Math.cos(ta) * (gr + 8), gy + Math.sin(ta) * (gr + 8), LIGHT, 1.2, 0.6 * m1);
      }
      var needleA = PI * 0.85 + PI * 0.7 * (0.62 + (REDUCED ? 0 : 0.03 * Math.sin(p * 8)));
      line(ctx, gx, gy, gx + Math.cos(needleA) * (gr - 14), gy + Math.sin(needleA) * (gr - 14), G, 2, 0.9 * m1);
      disc(ctx, gx, gy, 4, G, m1);
      txt(ctx, '偏差値のものさし', gx, gy + 46, fsNote(), FONT, LIGHT, 0.9 * m1, 'center');
      /* 中央の硬貨の列（0.15..0.22） */
      var m4 = Cue(p, 0.15, 0.22) * p1;
      for (var c = 0; c < 5; c++) drawCoin(ctx, 490 + c * 66, 360, 24, 0.55 * m4, 0.5, c);
      txt(ctx, '周囲と同じ形に合わせる', 640, 414, fsNote(), FONT, LIGHT, 0.95 * m4, 'center');
      /* 文[2]：順調で、悩みがない */
      txt(ctx, 'はたから見れば「順調で、悩みがない」ように見える', 640, 132, fsValue(), TITLE_FONT, INK, 0.95 * Cue(p, 0.2422, 0.30) * p1, 'center');
    }
    /* 後半：三階建ての家（文[3] 0.3284 で出現、地下室点灯、一階は暗く保つ） */
    var hA = Cue(p, 0.3284, 0.42);
    var lB = eio(p, 0.3284, 0.40) * (0.85 + 0.15 * pulse(p, 1.3));
    var fl1 = eio(p, 0.7273, 0.80);
    var g = drawHouseArt(ctx, 380, 630, 300, 390, { b: lB, f1: 0.02 + 0.62 * fl1, f2: 0.02 }, hA);
    /* 一階の赤い揺らぎ（文[5] 一階 0.7273） */
    var flA = Cue(p, 0.7273, 0.80);
    if (flA > 0.004) {
      ctx.save();
      ctx.strokeStyle = CRIM; ctx.lineWidth = 2;
      ctx.globalAlpha = clamp(flA * (0.55 + 0.4 * pulse(p, 2.4)), 0, 1);
      ctx.beginPath();
      for (var k = 0; k <= 40; k++) {
        var x = lerp(g.left + 14, g.right - 14, k / 40);
        var y = g.f1c + Math.sin(k * 0.9 + p * 18) * 11 + Math.sin(k * 0.3 + p * 7) * 6;
        if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    }
    /* 右ラベル：二階（文[3] 0.3502） */
    var f2A = Cue(p, 0.3502, 0.43);
    if (f2A > 0.004) {
      drawLeader(ctx, 535, g.f2c, 600, g.f2c, f2A);
      txt(ctx, '二階：精神・自己（閉ざされたまま）', 612, g.f2c - 4, fsValue(), TITLE_FONT, LIGHT, 0.92 * f2A, 'left');
      txt(ctx, '本来住むべき最上階', 612, g.f2c + 28, fsNote(), FONT, LIGHT, 0.85 * Cue(p, 0.40, 0.47), 'left');
    }
    /* 地下室ラベル：文[4]「気づかない絶望」0.6499 で強調 */
    var bA = Cue(p, 0.6499, 0.71);
    if (bA > 0.004) {
      drawLeader(ctx, 535, g.bc, 600, g.bc, bA);
      txt(ctx, '地下室：① 気づかない絶望', 612, g.bc - 4, fsValue(), TITLE_FONT, G, bA, 'left');
      txt(ctx, '痛みがないから、空いている階に気づくきっかけすらない', 612, g.bc + 28, fsNote(), FONT, LIGHT, 0.95 * Cue(p, 0.66, 0.73), 'left');
    }
    /* 一階ラベル（文[5] 一階 0.7273 → 弱さの絶望 0.8957 → 反抗の絶望 0.9158） */
    var f1A = Cue(p, 0.7273, 0.80);
    if (f1A > 0.004) {
      drawLeader(ctx, 535, g.f1c, 600, g.f1c, f1A);
      txt(ctx, '一階：自分と向き合い始める階', 612, g.f1c - 4, fsValue(), TITLE_FONT, CRIM, f1A, 'left');
      txt(ctx, '② 弱さの絶望', 612, g.f1c + 28, fsNote(), TITLE_FONT, CRIM, 0.95 * Cue(p, 0.8957, 0.935), 'left');
      txt(ctx, '／ ③ 反抗の絶望', 790, g.f1c + 28, fsNote(), TITLE_FONT, CRIM, 0.95 * Cue(p, 0.9158, 0.945), 'left');
      txt(ctx, '自分と向き合い始めたからこそ起きる赤い葛藤', 612, g.f1c + 56, fsNote(), FONT, INK, 0.9 * Cue(p, 0.75, 0.83), 'left');
    }
    /* 文[4] 末尾：気づかない絶望の強調 */
    txt(ctx, 'いちばん一般的で、気づきにくい「気づかない絶望」', 640, 680, fsValue(), TITLE_FONT, G, Cue(p, 0.6499, 0.72), 'center');
  }

  /* ================================================================== */
  /* Scene 6：誇りと最上階の公式                                          */
  /* ================================================================== */
  function d_kg6_superiority(ctx, p) {
    drawHeader(ctx, 6, '原典の反転　病になりうることは、人間の優越');
    /* 文[0][1] の問いかけ導入パネル */
    var iA = Cue(p, 0.005, 0.06) * (1 - Cue(p, 0.33, 0.39));
    if (iA > 0.004) {
      rectStroke(ctx, 160, 220, 960, 190, 'rgba(217,180,100,0.42)', 1.4, iA, 8);
      rectFill(ctx, 160, 220, 960, 190, 'rgba(20,34,61,0.5)', 0.7 * iA, 8);
      txt(ctx, '「一階へ上がると、そんなに苦しいなら、', 640, 292, fsValue(), TITLE_FONT, INK, 0.97 * iA, 'center');
      txt(ctx, '　いっそ絶望なんて起こらない方が幸せなのでは？」', 640, 332, fsValue(), TITLE_FONT, INK, 0.97 * iA, 'center');
      txt(ctx, '――ところが、キルケゴールはここで鮮やかな逆転を見せます', 640, 384, fsNote(), TITLE_FONT, G, 0.95 * Cue(p, 0.2446, 0.33) * (1 - Cue(p, 0.33, 0.39)), 'center');
    }
    /* 引用枠（文[2] 0.3687） */
    var boxA = Cue(p, 0.3687, 0.45);
    rectStroke(ctx, 70, 90, 1140, 96, 'rgba(217,180,100,0.3)', 1.2, boxA, 5);
    rectFill(ctx, 70, 90, 1140, 96, 'rgba(20,34,61,0.45)', 0.65 * boxA, 5);
    txt(ctx, '「この病の可能性こそ、動物に対する人間の優越である。', 94, 118, fsAxis(), TITLE_FONT, INK, Cue(p, 0.3687, 0.45), 'left');
    txt(ctx, '　それは人間の直立歩行とはまったく別のかたちで人間を際立たせる。', 94, 144, fsAxis(), TITLE_FONT, INK, Cue(p, 0.4972, 0.57), 'left');
    txt(ctx, '　なぜならそれは、無限の直立性、すなわち精神であることの崇高さを示しているからである」', 94, 170, fsAxis(), TITLE_FONT, INK, Cue(p, 0.6471, 0.72), 'left');
    /* 左：直立歩行（文[3] キーワード 直立歩行 0.5363） */
    var lA = Cue(p, 0.5363, 0.60);
    line(ctx, 130, 520, 470, 520, G, 1.8, 0.7 * lA);
    for (var h = 0; h < 12; h++) line(ctx, 150 + h * 26, 522, 142 + h * 26, 532, G, 1, 0.4 * lA);
    /* 人間のシルエット線画 */
    if (lA > 0.004) {
      var ha = 0.5 + 0.5 * lA;
      ring(ctx, 238, 306, 16, '#DCE6F5', 1.8, ha);
      line(ctx, 238, 322, 238, 432, '#DCE6F5', 2, ha);
      line(ctx, 238, 356, 196, 392, '#DCE6F5', 1.8, ha);
      line(ctx, 238, 356, 280, 392, '#DCE6F5', 1.8, ha);
      line(ctx, 238, 432, 206, 520, '#DCE6F5', 1.8, ha);
      line(ctx, 238, 432, 270, 520, '#DCE6F5', 1.8, ha);
    }
    /* 有限の高さの寸法線 */
    line(ctx, 320, 268, 320, 520, LIGHT, 1.4, 0.75 * lA);
    line(ctx, 308, 268, 332, 268, LIGHT, 1.4, 0.75 * lA);
    line(ctx, 308, 520, 332, 520, LIGHT, 1.4, 0.75 * lA);
    txt(ctx, '直立歩行（有限の高さ）', 300, 566, fsValue(), TITLE_FONT, INK, Cue(p, 0.5363, 0.62), 'center');
    txt(ctx, '体の高さには限りがある', 300, 596, fsNote(), FONT, LIGHT, 0.9 * Cue(p, 0.57, 0.65), 'center');
    /* 中央の区切り */
    line(ctx, 590, 210, 590, 610, 'rgba(242,239,233,0.12)', 1, 1);
    /* 右：家と星図へ伸びる無限の直立性（文[4] キーワード 0.6826） */
    var rA = Cue(p, 0.6826, 0.76);
    var hg = drawHouseArt(ctx, 900, 640, 220, 260, { b: 0.15, f1: 0.2, f2: 0.55 * Cue(p, 0.6826, 0.78) }, rA);
    /* 星図の星 */
    for (var s = 0; s < 16; s++) {
      var sx = 760 + (s % 8) * 52 + (s % 3) * 9;
      var sy = 214 + Math.floor(s / 8) * 54 + (s % 4) * 8;
      disc(ctx, sx, sy, 1.6 + (s % 2), '#E4ECF8', (0.35 + 0.35 * pulse(p, 0.8 + (s % 4) * 0.2)) * rA);
    }
    var upP = eio(p, 0.6826, 0.82);
    if (upP > 0.004) {
      var yBase = gBaseY(hg), yTop = 236;
      var yCur = lerp(yBase, yTop, upP);
      line(ctx, 900, yBase, 900, yCur, G, 3, 0.95);
      ctx.save();
      ctx.shadowColor = 'rgba(217,180,100,0.65)';
      ctx.shadowBlur = REDUCED ? 6 : 16;
      ctx.fillStyle = 'rgba(217,180,100,0.85)';
      ctx.fillRect(898, yCur, 4, yBase - yCur);
      ctx.restore();
      arrowHead(ctx, 900, yCur, -PI / 2, 12, G, 1);
      for (var d = 0; d < 3; d++) {
        var dp = ((p * 1.1 + d * 0.33) % 1);
        disc(ctx, 900, lerp(yBase, yCur, dp), 3.5, '#F8E7BC', 0.85 * (1 - dp * 0.5));
      }
    }
    function gBaseY(g) { return g.apexY; }
    txt(ctx, '無限の直立性（精神の軸）', 900, 208, fsValue(), TITLE_FONT, G, Cue(p, 0.6826, 0.76), 'center');
    txt(ctx, '人間：屋根を突き抜けて星図へ伸びる', 900, 664, fsNote(), TITLE_FONT, LIGHT, 0.95 * Cue(p, 0.70, 0.78), 'center');
    /* 問い（文[5] 0.8428） */
    txt(ctx, 'なぜ、病になりうることが「人間のすぐれた点」なのか？', 640, 696, fsValue(), TITLE_FONT, G, Cue(p, 0.8428, 0.91), 'center');
  }

  function d_kg6_dialectic(ctx, p) {
    drawHeader(ctx, 6, '家のたとえとの接続　上の階があるからこそ、迷いも苦しみも生まれる');
    /* 左：石・動物（文[1] 石ころ 0.0895 / 文[2] 動物 0.1741 / 文[3] 一階も二階もない 0.3051） */
    txt(ctx, '石・動物', 310, 112, fsValue(), TITLE_FONT, LIGHT, Cue(p, 0.0895, 0.17), 'center');
    txt(ctx, '上の階がないため、絶望も起きない', 310, 144, fsNote(), TITLE_FONT, INK, 0.95 * Cue(p, 0.2797, 0.36), 'center');
    var lA = Cue(p, 0.03, 0.12);
    line(ctx, 90, 560, 540, 560, G, 1.8, 0.7 * lA);
    for (var h = 0; h < 16; h++) line(ctx, 110 + h * 26, 562, 102 + h * 26, 572, G, 1, 0.4 * lA);
    /* 平屋の単一フレーム */
    rectStroke(ctx, 190, 496, 230, 64, G, 2, 0.9 * lA, 2);
    rectFill(ctx, 190, 496, 230, 64, 'rgba(20,34,61,0.5)', 0.7 * lA, 2);
    ctx.save();
    ctx.strokeStyle = 'rgba(217,180,100,0.3)'; ctx.lineWidth = 1;
    for (var hh = 0; hh < 6; hh++) {
      line(ctx, 204 + hh * 36, 552, 212 + hh * 36, 506, G, 1, 0.35 * lA);
    }
    ctx.restore();
    /* 石ころ */
    var sA = Cue(p, 0.0895, 0.16);
    disc(ctx, 135, 536, 22, 'rgba(154,169,196,0.25)', sA);
    ring(ctx, 135, 536, 22, LIGHT, 1.8, sA);
    txt(ctx, '石ころ', 135, 594, fsNote(), FONT, LIGHT, 0.9 * sA, 'center');
    /* 動物 */
    var anA = Cue(p, 0.1741, 0.24);
    if (anA > 0.004) {
      ctx.save();
      ctx.strokeStyle = '#C9D5E6'; ctx.lineWidth = 1.8; ctx.globalAlpha = clamp(anA, 0, 1);
      ctx.beginPath();
      ctx.ellipse(462, 510, 34, 17, 0, 0, TAU); ctx.stroke();
      ctx.beginPath(); ctx.arc(506, 492, 12, 0, TAU); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(506, 480); ctx.lineTo(502, 466); ctx.moveTo(512, 480); ctx.lineTo(516, 466);
      ctx.moveTo(440, 524); ctx.lineTo(436, 560); ctx.moveTo(456, 526); ctx.lineTo(456, 560);
      ctx.moveTo(478, 524); ctx.lineTo(482, 560); ctx.moveTo(492, 520); ctx.lineTo(500, 560);
      ctx.moveTo(430, 504); ctx.lineTo(414, 492);
      ctx.stroke();
      ctx.restore();
    }
    txt(ctx, '動物', 466, 594, fsNote(), FONT, LIGHT, 0.9 * anA, 'center');
    /* 上の階の不在 */
    var noA = Cue(p, 0.3051, 0.37);
    if (noA > 0.004) {
      ctx.save();
      ctx.setLineDash([5, 7]);
      rectStroke(ctx, 190, 432, 230, 64, 'rgba(154,169,196,0.45)', 1.2, noA, 2);
      ctx.setLineDash([]);
      line(ctx, 196, 436, 414, 492, CRIM, 1.8, 0.65 * noA);
      line(ctx, 414, 436, 196, 492, CRIM, 1.8, 0.65 * noA);
      ctx.restore();
    }
    txt(ctx, '一階も二階もない', 310, 636, fsNote(), TITLE_FONT, LIGHT, 0.95 * noA, 'center');
    /* 右：人間（文[5]「地下室から這い出て苦しめる」0.6902 以降に出現） */
    var rA = Cue(p, 0.6902, 0.78);
    txt(ctx, '人間', 945, 112, fsValue(), TITLE_FONT, G, rA, 'center');
    txt(ctx, '二階まで備わった高い建物', 945, 146, fsValue(), TITLE_FONT, INK, Cue(p, 0.8741, 0.93), 'center');
    var fl1 = 0.45 + 0.35 * pulse(p, 1.8);
    var hg = drawHouseArt(ctx, 945, 626, 280, 392, { b: 0.28, f1: fl1, f2: 0.14 }, rA);
    /* 階の小さなラベル（家の右手） */
    txt(ctx, '地下室', hg.right + 16, hg.bc + 6, fsAxis(), FONT, LIGHT, 0.9 * rA, 'left');
    txt(ctx, '一階', hg.right + 16, hg.f1c + 6, fsAxis(), FONT, LIGHT, 0.9 * rA, 'left');
    txt(ctx, '二階', hg.right + 16, hg.f2c + 6, fsAxis(), FONT, LIGHT, 0.8 * rA, 'left');
    /* 一階の赤い揺らぎ（0.6902 以降） */
    ctx.save();
    ctx.strokeStyle = CRIM; ctx.lineWidth = 2;
    ctx.globalAlpha = clamp(Cue(p, 0.6902, 0.78) * (0.45 + 0.35 * pulse(p, 2.2)), 0, 1);
    ctx.beginPath();
    for (var k = 0; k <= 36; k++) {
      var x = lerp(hg.left + 12, hg.right - 12, k / 36);
      var y = hg.f1c + 32 + Math.sin(k * 0.95 + p * 16) * 8;
      if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
    /* 一階から二階へ伸びる古金の階段の光（文[5] キーワード 0.8741） */
    var stP = eio(p, 0.8741, 0.95);
    if (stP > 0.004) {
      ctx.save();
      ctx.strokeStyle = G; ctx.lineWidth = 2.4;
      ctx.globalAlpha = clamp(stP, 0, 1);
      ctx.beginPath();
      var sx0 = 1000, sy0 = hg.f1b - 14, sx1 = 1052, sy1 = hg.f2t + 14;
      ctx.moveTo(sx0, sy0);
      ctx.lineTo(sx0 + 10, sy0 - 14);
      ctx.lineTo(sx0 + 14, sy0 - 14);
      ctx.lineTo(sx0 + 24, sy0 - 28);
      ctx.lineTo(sx0 + 28, sy0 - 28);
      ctx.lineTo(sx0 + 38, sy0 - 42);
      ctx.stroke();
      arrow(ctx, sx0 + 38, sy0 - 42, sx1, sy1, G, 2, 0.95 * stP, 9);
      ctx.restore();
    }
    txt(ctx, '地下室にとどまることも、一階で苦しむことも、二階へ上がることもできる', 640, 682, fsNote(), TITLE_FONT, LIGHT, 0.95 * Cue(p, 0.8741, 0.94), 'center');
  }

  function d_kg6_formula(ctx, p) {
    drawHeader(ctx, 6, '最上階にともる光　絶望が消えた状態の「公式」');
    /* 文[0] 前半は一階の葛藤、最上階「二階」0.2066 で光と光軸がともる */
    var hA = Cue(p, 0.02, 0.10);
    var l2 = eio(p, 0.2066, 0.30) * (0.88 + 0.12 * pulse(p, 1.2));
    var hg = drawHouseArt(ctx, 240, 614, 280, 360, { b: 0.12, f1: 0.16, f2: l2 }, hA);
    /* 最上階に灯る光の輪 */
    if (l2 > 0.004) {
      ring(ctx, 240, hg.f2c, 96 + (REDUCED ? 0 : 4 * Math.sin(p * TAU * 0.9)), 'rgba(248,231,188,0.35)', 1.2, 0.7 * l2);
    }
    /* 土台から最上階へ貫く光の軸（0.2066 開始） */
    var shaftP = eio(p, 0.2066, 0.42);
    if (shaftP > 0.004) {
      var yTop = 150, yBot = 640;
      var yCur = lerp(yBot, yTop, shaftP);
      ctx.save();
      var gr = ctx.createLinearGradient(0, yBot, 0, yTop);
      gr.addColorStop(0, 'rgba(217,180,100,0.30)');
      gr.addColorStop(0.55, 'rgba(244,231,190,0.22)');
      gr.addColorStop(1, 'rgba(217,180,100,0)');
      ctx.fillStyle = gr;
      ctx.fillRect(230, yCur, 20, yBot - yCur);
      ctx.strokeStyle = 'rgba(248,231,188,0.75)';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(240, yBot); ctx.lineTo(240, yCur); ctx.stroke();
      ctx.restore();
      for (var d = 0; d < 4; d++) {
        var dp = ((p * 0.9 + d * 0.25) % 1);
        var dy = lerp(yBot, yCur, dp);
        disc(ctx, 240, dy, 3.2, '#F8E7BC', 0.75 * (1 - dp * 0.5) * shaftP);
      }
    }
    /* 左上の説明 */
    txt(ctx, '一階で「自分の力だけでは完璧になれない」', 240, 112, fsNote(), TITLE_FONT, INK, 0.95 * Cue(p, 0.028, 0.12), 'center');
    txt(ctx, '限界にぶつかった先の、最上階「二階」', 240, 142, fsNote(), TITLE_FONT, G, 0.95 * Cue(p, 0.2066, 0.30), 'center');
    /* 右：公式の額縁（文[1] キーワード 公式 0.4575） */
    var frA = Cue(p, 0.4575, 0.54);
    rectStroke(ctx, 430, 168, 800, 270, 'rgba(217,180,100,0.65)', 1.8, frA, 4);
    rectStroke(ctx, 440, 178, 780, 250, 'rgba(217,180,100,0.28)', 1, frA, 2);
    txt(ctx, '絶望が消えた状態の「公式」', 452, 152, fsNote(), FONT, G, 0.95 * Cue(p, 0.4575, 0.54), 'left');
    /* 公式の文：1 行目（0.5203）→ 2 行目（0.62）、下線は 透明に根拠づいている 0.7303 */
    var f1A = Cue(p, 0.5203, 0.60);
    var fLine2 = '自己は、自己を措定した力のうちに透明に根拠づいている」。';
    var f2A = Cue(p, 0.62, 0.68);
    txt(ctx, '「自己自身に関係し、自己自身であろうと欲しつつ、', 478, 264, fsValue(), TITLE_FONT, INK, f1A, 'left');
    txt(ctx, fLine2, 478, 312, fsValue(), TITLE_FONT, INK, f2A, 'left');
    var uA = Cue(p, 0.7303, 0.80);
    underlineOcc(ctx, fLine2, '透明に根拠づいている', 478, 312, TITLE_FONT, fsValue(), G, uA);
    /* キーワードの淡い囲み */
    if (uA > 0.004) {
      ctx.save();
      ctx.font = fsValue() + 'px ' + TITLE_FONT;
      var pre = ctx.measureText('自己は、自己を措定した力のうちに').width;
      var w = ctx.measureText('透明に根拠づいている').width;
      ctx.globalAlpha = clamp(uA * 0.5, 0, 1);
      ctx.strokeStyle = G; ctx.lineWidth = 1.2;
      roundRectPath(ctx, 478 + pre - 6, 312 - fsValue() - 4, w + 12, fsValue() + 12, 4);
      ctx.stroke();
      ctx.restore();
    }
    /* 神（文[3] 0.7925） */
    var gA = Cue(p, 0.7925, 0.87);
    line(ctx, 480, 500, 1180, 500, G, 1, 0.3 * gA);
    txt(ctx, '「自己を措定した力」＝ 神', 830, 552, fsTitle(), TITLE_FONT, G, gA, 'center');
    txt(ctx, 'キリスト教思想家としてのキルケゴールにとって', 830, 594, fsNote(), TITLE_FONT, LIGHT, 0.95 * Cue(p, 0.83, 0.90), 'center');
    /* 光の軸から公式へ架かる橋 */
    line(ctx, 380, 334, 430, 334, 'rgba(217,180,100,0.5)', 1.2, 0.6 * Cue(p, 0.5203, 0.60));
  }

  function d_kg6_model(ctx, p) {
    drawHeader(ctx, 6, '三階建ての見取り図　心のバランスの紋章');
    /* 文[1] 前半：地下室の気楽さ ×（0.2757） */
    var dimSide = 1 - 0.55 * Cue(p, 0.8289, 0.90);
    var leftA = Cue(p, 0.2757, 0.34) * dimSide;
    txt(ctx, '地下室：目先の気楽さに', 170, 142, fsNote(), FONT, LIGHT, 0.9 * leftA, 'center');
    txt(ctx, '隠れる', 170, 170, fsNote(), FONT, LIGHT, 0.9 * leftA, 'center');
    drawHouseArt(ctx, 170, 510, 160, 200, { b: 0.55 * leftA, f1: 0.02, f2: 0.02 }, 0.62 * Cue(p, 0.2757, 0.34));
    var xA = Cue(p, 0.32, 0.38) * dimSide;
    if (xA > 0.004) {
      line(ctx, 110, 430, 230, 500, CRIM, 2, 0.75 * xA);
      line(ctx, 230, 430, 110, 500, CRIM, 2, 0.75 * xA);
    }
    /* 文[1] 後半：一階の自力完璧主義 ×（0.3841） */
    var rightA = Cue(p, 0.3841, 0.45) * dimSide;
    txt(ctx, '一階：自力だけで', 1110, 142, fsNote(), FONT, LIGHT, 0.9 * rightA, 'center');
    txt(ctx, '完璧になろうと意地を張る', 1110, 170, fsNote(), FONT, LIGHT, 0.9 * rightA, 'center');
    drawHouseArt(ctx, 1110, 510, 160, 200, { b: 0.02, f1: 0.5 * rightA, f2: 0.02 }, 0.62 * Cue(p, 0.3841, 0.45));
    var x2A = Cue(p, 0.43, 0.49) * dimSide;
    if (x2A > 0.004) {
      line(ctx, 1045, 430, 1165, 500, CRIM, 2, 0.75 * x2A);
      line(ctx, 1165, 430, 1045, 500, CRIM, 2, 0.75 * x2A);
    }
    /* 中央：三階建ての見取り図（文[0] キーワード 0.1155） */
    var hA = Cue(p, 0.02, 0.12);
    var l2 = eio(p, 0.8289, 0.94) * (0.85 + 0.15 * pulse(p, 1.1));
    var hg = drawHouseArt(ctx, 640, 560, 260, 330, { b: 0.06, f1: 0.08, f2: 0.65 * l2 }, hA);
    txt(ctx, '三階建ての見取り図', 640, 126, fsValue(), TITLE_FONT, G, Cue(p, 0.1155, 0.20), 'center');
    var fl = Cue(p, 0.1155, 0.21);
    txt(ctx, '地下室', hg.right + 14, hg.bc + 6, fsAxis(), FONT, LIGHT, 0.85 * fl, 'left');
    txt(ctx, '一階', hg.right + 14, hg.f1c + 6, fsAxis(), FONT, LIGHT, 0.85 * fl, 'left');
    txt(ctx, '二階', hg.right + 14, hg.f2c + 6, fsAxis(), FONT, LIGHT, 0.85 * fl, 'left');
    /* 文[2] 前半：土台と光軸（0.6016） */
    var shA = eio(p, 0.6016, 0.80);
    if (shA > 0.004) {
      var yTop = hg.apexY - 12, yBot = 566;
      var yCur = lerp(yBot, yTop, shA);
      line(ctx, 640, yBot, 640, yCur, G, 2.4, 0.85 * shA);
      ctx.save();
      var sg = ctx.createLinearGradient(0, yBot, 0, yCur);
      sg.addColorStop(0, 'rgba(248,231,188,0.22)');
      sg.addColorStop(1, 'rgba(248,231,188,0)');
      ctx.fillStyle = sg; ctx.fillRect(634, yCur, 12, yBot - yCur);
      ctx.restore();
      rectFill(ctx, 540, 566, 200, 14, 'rgba(217,180,100,0.22)', shA);
      rectStroke(ctx, 540, 566, 200, 14, G, 1.5, shA);
      for (var h = 0; h < 9; h++) {
        line(ctx, 554 + h * 21, 566, 546 + h * 21, 556, G, 1, 0.5 * shA);
      }
      txt(ctx, '与えられた土台', 640, 604, fsNote(), TITLE_FONT, G, 0.95 * Cue(p, 0.6016, 0.68), 'center');
    }
    /* 文[2] 後半：建物の最上階に、静かな光がともる（0.8289） */
    if (l2 > 0.004) {
      var f2cx = 640, f2cy = hg.f2c;
      var gl = ctx.createRadialGradient(f2cx, f2cy, 6, f2cx, f2cy, 170);
      gl.addColorStop(0, 'rgba(248,231,188,' + (0.42 * l2) + ')');
      gl.addColorStop(0.45, 'rgba(230,196,120,' + (0.18 * l2) + ')');
      gl.addColorStop(1, 'rgba(248,231,188,0)');
      ctx.save(); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(f2cx, f2cy, 170, 0, TAU); ctx.fill(); ctx.restore();
      var halo = 0.5 + 0.5 * pulse(p, 1.1);
      ring(ctx, f2cx, f2cy, 74 + halo * 6, 'rgba(248,231,188,0.65)', 1.8, 0.8 * l2);
      ring(ctx, f2cx, f2cy, 92 + halo * 8, G, 1.2, 0.5 * l2, [6, 8], p * 18);
      disc(ctx, f2cx, f2cy, 14 + halo * 3, 'rgba(248,231,188,0.5)', 0.9 * l2);
      for (var ray = 0; ray < 8; ray++) {
        var ra = ray * TAU / 8 + (REDUCED ? 0 : p * 0.3);
        line(ctx, f2cx + Math.cos(ra) * 104, f2cy + Math.sin(ra) * 104,
          f2cx + Math.cos(ra) * (128 + halo * 8), f2cy + Math.sin(ra) * (128 + halo * 8), 'rgba(248,231,188,0.7)', 1.3, 0.65 * l2);
      }
    }
    var open = Cue(p, 0.8289, 0.90);
    txt(ctx, '最上階に、静かな光がともる', 640, 196, fsValue(), TITLE_FONT, G, open, 'center');
    /* まとめ */
    line(ctx, 180, 630, 1100, 630, G, 1, 0.3 * Cue(p, 0.6016, 0.70));
    txt(ctx, '自分の限界と、自分を支えている土台をありのまま引き受ける', 640, 666, fsValue(), TITLE_FONT, INK, Cue(p, 0.6016, 0.72), 'center');
  }

  /* ================================================================== */
  /* Scene 7：生活と学問をつなぐ橋                                        */
  /* ================================================================== */
  function d_kg7_reread(ctx, p) {
    drawHeader(ctx, 7, '原典再読　いま一度、冒頭の一節を読み直す');
    pageCorners(ctx, Cue(p, 0.01, 0.10));
    /* 背後に透ける設計図の透かし（文[4] 0.6989 以降に同期） */
    var w1 = Cue(p, 0.6989, 0.77), w2 = Cue(p, 0.74, 0.81), w3 = Cue(p, 0.78, 0.85), w4 = Cue(p, 0.82, 0.89);
    if (w1 > 0.004) {
      /* ① 二極の総合 */
      var x1 = 170, y1 = 420, x2 = 320, y2 = 420;
      line(ctx, x1, y1, x2, y2, G, 1.4, 0.16 * w1);
      ring(ctx, x1, y1, 24, G, 1.2, 0.16 * w1);
      ring(ctx, x2, y2, 24, CYAN, 1.2, 0.16 * w1);
      line(ctx, 128, 460, 360, 460, LIGHT, 1, 0.10 * w1);
    }
    if (w2 > 0.004) {
      /* ② 見つめ直す環 */
      ring(ctx, 640, 372, 210, G, 1.4, 0.10 * w2);
      ring(ctx, 640, 372, 196, G, 1, 0.07 * w2, [6, 10], p * 18);
      arcStroke(ctx, 640, 372, 224, -PI * 0.7, -PI * 0.7 + TAU * 0.55 * w2, G, 1.4, 0.09 * w2);
    }
    if (w3 > 0.004) {
      /* ③ 与えられた土台 */
      line(ctx, 640, 470, 640, 640, G, 1.4, 0.14 * w3);
      line(ctx, 560, 640, 720, 640, G, 1.4, 0.14 * w3);
      for (var h = 0; h < 8; h++) line(ctx, 574 + h * 18, 646, 566 + h * 18, 655, G, 1, 0.1 * w3);
    }
    if (w4 > 0.004) {
      /* ④ 三階建て最上階の光 */
      var mg = drawHouseArt(ctx, 1130, 560, 130, 172, { b: 0.05, f1: 0.05, f2: 0.5 * w4 }, 0.3 * w4);
      line(ctx, 1130, mg.f2c, 1130, 230, G, 1.4, 0.22 * w4);
      disc(ctx, 1130, mg.f2c, 26, 'rgba(248,231,188,0.16)', 0.8 * w4);
    }
    /* 中央の核心文 */
    var cx = 640;
    var l1 = '「自己とは、自己自身に関係する関係である。';
    var l2a = '人間は、無限と有限、時間的なものと永遠的なもの、';
    var l2b = '自由と必然の総合である。';
    var l3 = '人間の自己とは、派生的な、措定された関係である」。';
    var a1 = Cue(p, 0.1639, 0.25);
    var a2 = Cue(p, 0.2917, 0.38);
    var a3 = Cue(p, 0.5393, 0.62);
    var drawCentered = function (s, y, a, active, kw, kwA) {
      if (a <= 0.004) return;
      if (active) {
        ctx.save();
        ctx.shadowColor = REDUCED ? 'rgba(217,180,100,0.25)' : 'rgba(217,180,100,0.5)';
        ctx.shadowBlur = REDUCED ? 4 : 11;
        txt(ctx, s, cx, y, fsTitle(), TITLE_FONT, INK, a, 'center');
        ctx.restore();
      } else {
        txt(ctx, s, cx, y, fsTitle(), TITLE_FONT, INK, a, 'center');
      }
      if (kw) {
        ctx.save();
        ctx.font = fsTitle() + 'px ' + TITLE_FONT;
        var tw = ctx.measureText(s).width;
        var x0 = cx - tw / 2;
        underlineOcc(ctx, s, kw, x0, y, TITLE_FONT, fsTitle(), G, kwA !== undefined ? kwA : 0.95 * a);
        ctx.restore();
      }
    };
    var active1 = p >= 0.1639 && p < 0.2917;
    var active2 = p >= 0.2917 && p < 0.5393;
    var active3 = p >= 0.5393 && p < 0.6989;
    drawCentered(l1, 262, a1, active1, '自己自身に関係する関係', Cue(p, 0.1658, 0.22));
    drawCentered(l2a, 332, a2, active2, null, null);
    drawCentered(l2b, 376, a2, active2, '総合', Cue(p, 0.4847, 0.525));
    drawCentered(l3, 468, a3, active3, '派生的な、措定された関係', Cue(p, 0.5862, 0.625));
    /* 締めの言葉（文[4] 0.6989 以降） */
    var eA = Cue(p, 0.6989, 0.82);
    line(ctx, 240, 540, 1040, 540, G, 1, 0.28 * eA);
    txt(ctx, '冒頭では呪文にしか聞こえなかった言葉が、いまは身近な心の動きを映す設計図として透けて見える', 640, 584, fsNote(), TITLE_FONT, G, eA, 'center');
  }

  function d_kg7_close(ctx, p) {
    var vis = 1 - 0.86 * eio(p, 0.93, 1.0);
    ctx.save();
    ctx.globalAlpha *= vis;
    drawHeader(ctx, 7, '日常と学問のあいだにかかる橋　思考のレンズ');
    /* 前半：日常の言葉（文[0] ただつらい 0.1192 → なんとなく楽しい 0.1352） */
    var fadeQ = 1 - Cue(p, 0.2251, 0.32);
    var dLA = Cue(p, 0.1192, 0.17) * fadeQ;
    var dRA = Cue(p, 0.1352, 0.185) * fadeQ;
    if (dLA > 0.004) {
      txt(ctx, '「ただつらい」', 200, 250, fsValue(), TITLE_FONT, LIGHT, 0.9 * dLA, 'center');
      line(ctx, 100, 284, 300, 284, LIGHT, 1, 0.4 * dLA);
    }
    if (dRA > 0.004) {
      txt(ctx, '「なんとなく楽しい」', 1080, 250, fsValue(), TITLE_FONT, LIGHT, 0.9 * dRA, 'center');
      line(ctx, 980, 284, 1180, 284, LIGHT, 1, 0.4 * dRA);
    }
    /* 中盤：日常と学問を結ぶ橋（文[1] 0.2251 / 厳密な言葉の地図 0.3273） */
    var brFade = 1 - Cue(p, 0.53, 0.62);
    var brA = Cue(p, 0.2251, 0.34) * brFade;
    if (brA > 0.004) {
      var prog = eio(p, 0.2251, 0.46);
      var p0 = { x: 200, y: 490 }, p1 = { x: 1080, y: 490 };
      var peak = { x: 640, y: 300 };
      /* アーチ（二次ベジェ） */
      ctx.save();
      ctx.strokeStyle = G; ctx.lineWidth = 2.6;
      ctx.globalAlpha = clamp(0.85 * brA, 0, 1);
      ctx.beginPath();
      var N = 60, first = true;
      for (var i = 0; i <= N; i++) {
        var t = (i / N) * prog;
        var u = 1 - t;
        var x = u * u * p0.x + 2 * u * t * peak.x + t * t * p1.x;
        var y = u * u * p0.y + 2 * u * t * peak.y + t * t * p1.y;
        if (first) { ctx.moveTo(x, y); first = false; } else ctx.lineTo(x, y);
      }
      ctx.stroke();
      /* デッキ */
      ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.globalAlpha = clamp(0.55 * brA, 0, 1);
      ctx.setLineDash([10, 6]);
      ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(lerp(p0.x, p1.x, prog), p0.y); ctx.stroke();
      ctx.setLineDash([]);
      /* 吊りケーブル */
      ctx.strokeStyle = 'rgba(217,180,100,0.65)'; ctx.lineWidth = 1.2;
      for (var k = 1; k < 8; k++) {
        var kt = k / 8;
        if (kt > prog) break;
        var uu = 1 - kt;
        var ax = uu * uu * p0.x + 2 * uu * kt * peak.x + kt * kt * p1.x;
        var ay = uu * uu * p0.y + 2 * uu * kt * peak.y + kt * kt * p1.y;
        ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax, p0.y); ctx.stroke();
      }
      ctx.restore();
      txt(ctx, '日常の経験', 200, 526, fsValue(), TITLE_FONT, INK, 0.95 * Cue(p, 0.2251, 0.30) * brFade, 'center');
      txt(ctx, '学問の言葉', 1080, 526, fsValue(), TITLE_FONT, G, 0.95 * Cue(p, 0.30, 0.38) * brFade, 'center');
      txt(ctx, '厳密な言葉の地図', 640, 266, fsNote(), TITLE_FONT, G, 0.95 * Cue(p, 0.3273, 0.41) * brFade, 'center');
    }
    /* 後半：光の収束（文[2] 0.5414 以降） */
    var conv = eio(p, 0.5414, 0.74);
    var cx = 640, cy = 336;
    if (conv > 0.004 && p < 0.80) {
      for (var m = 0; m < 22; m++) {
        var ang = m * 2.399963 + 0.3;
        var rad = 210 + (m % 5) * 68;
        var sx = cx + Math.cos(ang) * rad;
        var sy = cy + Math.sin(ang) * rad * 0.78;
        var dx = lerp(sx, cx, conv * 0.94);
        var dy = lerp(sy, cy, conv * 0.94);
        disc(ctx, dx, dy, 2.6 * (1 - conv * 0.5), m % 3 === 0 ? '#F8E7BC' : G, 0.8 * (1 - conv * 0.55));
      }
    }
    /* 思考のレンズ */
    var lensA = eio(p, 0.68, 0.84);
    if (lensA > 0.004) {
      var br = 0.5 + 0.5 * pulse(p, 1.2);
      /* 外周の同心円 */
      ring(ctx, cx, cy, 132, G, 2.2, 0.95 * lensA);
      ring(ctx, cx, cy, 108, 'rgba(242,239,233,0.65)', 1.4, 0.85 * lensA);
      ring(ctx, cx, cy, 146, G, 1.2, 0.5 * lensA, [7, 9], p * 20);
      ring(ctx, cx, cy, 74, G, 1.2, 0.55 * lensA);
      arcStroke(ctx, cx, cy, 158, -PI * 0.8, -PI * 0.8 + TAU * 0.42 * lensA, G, 1.8, 0.7 * lensA);
      /* レンズ本体（2 つの弧） */
      var lens = eio(p, 0.78, 0.93);
      if (lens > 0.004) {
        var halfH = 78, bulge = 40;
        ctx.save();
        ctx.globalAlpha = clamp(lens, 0, 1);
        ctx.strokeStyle = '#F6E9C8'; ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(cx - 18, cy - halfH);
        ctx.quadraticCurveTo(cx - 18 - bulge, cy, cx - 18, cy + halfH);
        ctx.quadraticCurveTo(cx - 18 + bulge * 0.4, cy, cx - 18, cy - halfH);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(cx + 18, cy - halfH);
        ctx.quadraticCurveTo(cx + 18 + bulge, cy, cx + 18, cy + halfH);
        ctx.quadraticCurveTo(cx + 18 - bulge * 0.4, cy, cx + 18, cy - halfH);
        ctx.stroke();
        ctx.restore();
      }
      /* 光軸 */
      line(ctx, cx - 210, cy, cx + 210, cy, G, 1, 0.35 * lensA, [4, 6]);
      for (var t2 = -2; t2 <= 2; t2++) {
        line(ctx, cx + t2 * 40, cy - 6, cx + t2 * 40, cy + 6, G, 1, 0.4 * lensA);
      }
      /* 中心の光点 */
      disc(ctx, cx, cy, 8 + br * 3, '#F8E7BC', lensA);
      ring(ctx, cx, cy, 22 + br * 10, G, 1.4, 0.45 * lensA);
      /* 外周の刻み */
      for (var k = 0; k < 24; k++) {
        var ka = k * TAU / 24 + (REDUCED ? 0 : p * 0.4);
        line(ctx, cx + Math.cos(ka) * 138, cy + Math.sin(ka) * 138,
          cx + Math.cos(ka) * 150, cy + Math.sin(ka) * 150, G, 1, 0.4 * lensA);
      }
    }
    /* キャプション（文[2] 各キーワード実測へ同期） */
    txt(ctx, '百七十年前のデンマークで書かれた『死に至る病』', 640, 556, fsNote(), TITLE_FONT, LIGHT, 0.95 * Cue(p, 0.5414, 0.62), 'center');
    txt(ctx, '日常と学問をつなぎ、「自分であるとはどういうことか」を考えるレンズ', 640, 596, fsValue(), TITLE_FONT, G, Cue(p, 0.7193, 0.80), 'center');
    txt(ctx, 'いまも錆びない、思考のレンズ', 640, 640, fsNote(), TITLE_FONT, INK, 0.9 * Cue(p, 0.9142, 0.955), 'center');
    ctx.restore();
  }

  /* ================================================================== */
  /* 描画ディスパッチ                                                     */
  /* ================================================================== */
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

  function drawEpisode(ctx, ds) {
    var id = ds.stepId || (ds.step && ds.step.id) || '';
    var st = ds.step || null;
    var sceneNo = st ? (st.scene || 1) : 1;
    var p = clamp(typeof ds.p === 'number' ? ds.p : 0, 0, 1);
    drawBackdrop(ctx, p, sceneNo);
    var fn = KG_DRAW[id];
    if (fn) fn(ctx, p);
  }

  /* ================================================================== */
  /* ステップ定義                                                         */
  /* ================================================================== */
  function noopEnter() {}
  function noopTick(p, elapsedMs) {}

  var AUDIO_MS = {
    'kg1-text1': 26400, 'kg1-text2': 18558, 'kg1-text3': 28684, 'kg1-text4': 46050, 'kg1-hook': 37430,
    'kg2-substance': 16080, 'kg2-synthesis': 39849, 'kg2-negative': 28360, 'kg2-mirror': 43958, 'kg2-positive': 23619,
    'kg3-posited': 20610, 'kg3-derived': 27090, 'kg3-deduction': 26760, 'kg3-author': 29910, 'kg3-two-axes': 44960,
    'kg4-concept': 27200, 'kg4-unable-to-die': 33274, 'kg4-weakness': 32740, 'kg4-defiance': 41665,
    'kg5-question': 21680, 'kg5-physician': 37717, 'kg5-house': 61000, 'kg5-coin': 40990, 'kg5-unaware-summary': 51593,
    'kg6-superiority': 36160, 'kg6-dialectic': 39640, 'kg6-formula': 31857, 'kg6-model': 27341,
    'kg7-reread': 31660, 'kg7-close': 36994
  };

  var STEPS = [
    { id: 'kg1-text1', scene: 1, ms: 26400,
      speech: '「人間は精神である。だが、精神とは何か。精神とは自己である。だが、自己とは何か。自己とは、自己自身に関係する関係である。あるいは、関係において、関係が自己自身に関係する、そのことである。自己とは関係そのものではなく、関係が自己自身に関係する、そのことである。」',
      enter: noopEnter, tick: noopTick },
    { id: 'kg1-text2', scene: 1, ms: 18558,
      speech: '「人間は、無限と有限、時間的なものと永遠的なもの、自由と必然の総合、要するにひとつの総合である。総合とはふたつのもののあいだの関係である。このように見られたかぎりでは、人間はまだ自己ではない。」',
      enter: noopEnter, tick: noopTick },
    { id: 'kg1-text3', scene: 1, ms: 28684,
      speech: '「ふたつのもののあいだの関係において、関係は消極的統一としての第三者であり、ふたつのものはこの関係に関係し、また関係において関係に関係する。こうして魂という規定のもとでは、魂と肉体との関係はひとつの関係である。これに反して、関係が自己自身に関係するとき、この関係は積極的な第三者であり、これこそが自己なのである。」',
      enter: noopEnter, tick: noopTick },
    { id: 'kg1-text4', scene: 1, ms: 46050,
      speech: '「このように自己自身に関係する関係、すなわち自己は、みずから自分を措定したか、それとも他者によって措定されたかの、いずれかでなければならない。自己自身に関係する関係が他者によって措定されているならば、その関係はなるほど第三者ではあるが、しかしこの関係、この第三者は、さらにまたひとつの関係であって、この関係全体を措定したところのものに関係するのである。人間の自己とは、このような派生的な、措定された関係である。すなわち、自己自身に関係し、しかも自己自身に関係しつつ、他者に関係する関係なのである。」',
      scriptFrames: [{ p: 0.90, label: '原典 4/4' }, { p: 0.985, label: '原典「自己の定義」全文' }],
      enter: noopEnter, tick: noopTick },
    { id: 'kg1-hook', scene: 1, ms: 37430,
      speech: 'いまお聞きいただいたのは、十九世紀デンマークの哲学者、セーレン・キルケゴールが『死に至る病』の、まさに最初のページに書いた「自己の定義」の全文です。まるで数式か呪文のように聞こえますね。けれど彼は、わざと難しく書いたのではありません。私たちがふだん感じる「自分とは何か」「なぜ人は苦しむのか」という気持ちの奥にある仕組みを、きちんと解き明かそうとしたのです。今日はこの難解な一節と、私たちの身近な経験のあいだに橋をかけながら、一文ずつ読み解いていきましょう。',
      scriptP: 0.92,
      enter: noopEnter, tick: noopTick },
    { id: 'kg2-substance', scene: 2, ms: 16080,
      speech: '私たちはつい、「本当の自分」というものが、心の奥に宝石のようにぽつんと隠れていると考えがちです。石ころや鉛筆のように、どこか決まった形をしてそこに置かれている「モノ」のように、自分をイメージしてしまうのです。',
      enter: noopEnter, tick: noopTick },
    { id: 'kg2-synthesis', scene: 2, ms: 39849,
      speech: 'けれど、キルケゴールは、冒頭でこう書きました。「人間は、無限と有限、時間的なものと永遠的なもの、自由と必然の総合である」。身近な感覚に引き寄せてみましょう。頭の中では世界中のどこへでも行けそうで、何にでもなれる気がする。これが「無限」。けれど現実の体はひとつしかなく、時間も限られている。これが「有限」です。同じように、これから何でも選べる「自由」と、生まれた時代や家族、変えられない過去という「必然」。人間とは、正反対のふたつが引き合い続ける「関係」そのものなのです。',
      scriptP: 0.95,
      enter: noopEnter, tick: noopTick },
    { id: 'kg2-negative', scene: 2, ms: 28360,
      speech: 'ところが、キルケゴールは、すぐ次にこう続けます。「このように見られたかぎりでは、人間はまだ自己ではない」。ふたつの要素がただ結びついているだけの状態を、彼は「消極的統一」と呼びます。時計の歯車どうしにも見事な関係はありますが、時計を「自己」とは呼びませんよね。ただふたつのものが合わさっているだけでは、まだ「自分」は生まれていないのです。',
      scriptP: 0.95,
      enter: noopEnter, tick: noopTick },
    { id: 'kg2-mirror', scene: 2, ms: 43958,
      speech: 'では、いつ「自己」が生まれるのか。冒頭の核心です。「関係が自己自身に関係するとき、この関係は積極的な第三者であり、これこそが自己なのである」。身近な場面に置き換えてみましょう。たとえば大事なテストで思うように点が取れず、ひどく落ち込んでいるあなたがいたとします。「もっとできたはず」という理想と「この点数だった」という現実のあいだで揺れている。これが一段目の「関係」です。ところがあなたは、落ち込んでいるその自分を、もう一歩後ろから眺めることができます。「いま自分はすごく悔しがっているな」「もしかして、他人の目ばかり気にしているのかな」と。',
      scriptP: 0.97,
      enter: noopEnter, tick: noopTick },
    { id: 'kg2-positive', scene: 2, ms: 23619,
      speech: 'この瞬間、あなたは「揺れている自分という関係」に対して、さらに自分自身で関わっています。つまりキルケゴールの言う「自己」とは、どこかにある動かないモノではなく、「今の自分」という関係を見つめ直し、どう引き受けるかを選び続けている「働き」そのもの――それが、あの「積極的な第三者」の正体なのです。',
      enter: noopEnter, tick: noopTick },
    { id: 'kg3-posited', scene: 3, ms: 20610,
      speech: 'さて、冒頭の定義には、もうひとつ大事な後半がありました。「このように自己自身に関係する関係は、みずから自分を措定したか、それとも他者によって措定されたかの、いずれかでなければならない」。「措定する」とは、それを成り立たせて、そこに据え置くという意味です。',
      enter: noopEnter, tick: noopTick },
    { id: 'kg3-derived', scene: 3, ms: 27090,
      speech: '素朴な事実を思い返してみてください。私たちは、自分の意思でゼロからこの世に生まれたわけではありません。この体も、生まれた時代も、そもそも自分が「いまここに存在している」という出発点そのものも、自分で設計したのではなく、すでに与えられています。だからキルケゴールは言い切ります。「人間の自己とは、このような派生的な、措定された関係である」と。',
      enter: noopEnter, tick: noopTick },
    { id: 'kg3-deduction', scene: 3, ms: 26760,
      speech: 'そして、この一点から、キルケゴールは、驚くほどすじの通った結論を導き出します。彼自身の言葉を引きましょう。「もし人間の自己がみずから自分を措定していたならば、絶望にはひとつの形しかありえなかっただろう。すなわち、自己自身であろうとしない形だけである。絶望して自己自身であろうとすることなど、問題にもなりえなかったはずだ」。これは、どういうことでしょうか。',
      scriptP: 0.96,
      enter: noopEnter, tick: noopTick },
    { id: 'kg3-author', scene: 3, ms: 29910,
      speech: 'たとえば、あなたが小説の「作者」として、主人公をゼロから自分で書いている場面を想像してみてください。性格も、生い立ちも、物語の展開も、すべて自分の手で自由に決められるなら、もしその主人公が気に入らなくても、設定を書き直すか、原稿を閉じてやめるだけです。「与えられた設定に逆らって、無理やり意地を張る」なんてことは、そもそも起きようがありません。作者と主人公が同じだからです。',
      scriptP: 0.96,
      enter: noopEnter, tick: noopTick },
    { id: 'kg3-two-axes', scene: 3, ms: 44960,
      speech: 'ところが現実の私たちは違います。自分で書いたわけではない物語の途中から、ふと目を覚ました「登場人物」のようなものです。生まれた時代も、この体も、最初の舞台設定も、自分の手では書いていません。自分の力では変えられない「与えられた土台」の上に置かれています。だからこそ、思い通りにならない現実とぶつかったとき、心の動きはふたつに分かれます。ひとつは「こんな役から降りてしまいたい」と逃げる方向。そしてもうひとつが、「作者の書いた設定や限界なんて絶対に認めない、自分の力だけで物語を書き換えてやる」と、土台に逆らって意地を張る方向なのです。',
      scriptP: 0.96,
      enter: noopEnter, tick: noopTick },
    { id: 'kg4-concept', scene: 4, ms: 27200,
      speech: 'ここで、言葉の意味をはっきり分けておきましょう。ふだんの生活で「絶望」と言うと、ひどく落ち込んだり、希望を失って悲しんだりする「気分」のことを指します。けれどキルケゴールにとって、絶望とはただの感情ではありません。ここまで見てきた「自分という関係の仕組みに起きたバランスの崩れ」――その状態そのものを、彼は「絶望」と呼んだのです。',
      scriptP: 0.95,
      enter: noopEnter, tick: noopTick },
    { id: 'kg4-unable-to-die', scene: 4, ms: 33274,
      speech: 'そして彼は、このバランスの崩れを「死に至る病」と名づけます。体の病気なら、命が終われば苦しみも終わります。しかしキルケゴールはこう書きました。「絶望の苦悶とは、ほかならぬ『死ぬことができない』ということである。絶望とは、最後の希望であるはずの死さえも存在しない、ということなのである」。嫌いな自分を消し去ろうとしながら、けっして自分自身から逃げ切ることも、消し去ることもできない。自分自身を削り続けても終わらない病なのです。',
      scriptP: 0.96,
      enter: noopEnter, tick: noopTick },
    { id: 'kg4-weakness', scene: 4, ms: 32740,
      speech: 'このバランスの崩れを自分で意識したとき、先ほど見つけたふたつの形が現れます。ひとつ目は、「絶望して自己自身であろうとしない」――キルケゴールが「弱さの絶望」と呼ぶ形です。身近な感覚で言えば、自分の弱さや限界を見るのがつらくて、「こんな自分なんて消えてしまいたい」「あのもっと優秀な誰かにすり替われたらいいのに」と願う状態です。与えられた自分から降りて、別の誰かへ逃げようとするねじれです。',
      scriptP: 0.94,
      enter: noopEnter, tick: noopTick },
    { id: 'kg4-defiance', scene: 4, ms: 41665,
      speech: 'ふたつ目は、一見すると正反対の「絶望して自己自身であろうとする」――「反抗の絶望」です。身近な感覚で言えば、誰にも頼らず、自分の弱さも限界も認めないまま、「思い通りの完璧な自分」を自分の力だけで無理やり作り上げようとする状態です。けれど人間には変えられない限界がありますから、思い通りにいかない現実とぶつかるたび、心の奥は硬くこわばっていきます。正反対に見えるこのふたつの気持ちは、どちらも「与えられた自分」をまっすぐ引き受けられない、同じひとつのねじれの裏表なのです。',
      scriptP: 0.975,
      enter: noopEnter, tick: noopTick },
    { id: 'kg5-question', scene: 5, ms: 21680,
      speech: 'ここまで聞いて、こう思う人は多いはずです。「でも、そんなに自分と戦って苦しんでいる人ばかりではない。毎日それなりに楽しく暮らし、絶望なんて一度も感じていない人の方がずっと多いじゃないか」と。――まさにここから、キルケゴールのいちばん鋭い逆転が始まります。',
      scriptP: 0.90,
      enter: noopEnter, tick: noopTick },
    { id: 'kg5-physician', scene: 5, ms: 37717,
      speech: 'キルケゴールは、ここで「医師」のたとえを持ち出します。本人の言葉を引きましょう。「一般に医師は、まさに医師であるからこそ、本人が自分の状態について語ることを、そのまま信用しない」。体の中に重い病が隠れていても、痛みがなければ本人は「自分は健康だ」と言い張ります。彼はそれを「思い込みの健康」と呼びました。先ほど確認した通り、絶望とは「悲しい気分」ではなく「心の仕組みのバランスの崩れ」です。だから、本人が苦しんでいないこと自体は、絶望していない証拠にはならないのです。',
      scriptP: 0.95,
      enter: noopEnter, tick: noopTick },
    { id: 'kg5-house', scene: 5, ms: 61000,
      speech: 'では、悩みなく暮らしている人の内側で、何が起きているのか。キルケゴールは有名な「家のたとえ」で説明します。「人間のあり方を、地下室と一階と二階のある家にたとえるなら、ほとんどの人間は、立派な二階が空いているのに、あえて地下室――すなわち感覚的なものの領域――に住むことを好む」。しかも、誰かに「二階へ上がりませんか」と勧められると、腹を立てさえすると彼は言います。キルケゴールが考えた生き方の三つの段階に照らして、三つの階を整理しましょう。地下室は、楽しい・気持ちいいといった目の前の気分や心地よさで生きる「感覚の世界」。一階は、自分の行動に責任を持ち、「どう生きるべきか」と自分で考え始める「理性や倫理の世界」。そして二階こそが、この家の主人が本来住むべき最上階――「精神」、つまり本当の「自己」の世界です。',
      scriptFrames: [{ p: 0.50, label: '三階建ての家の断面図' }, { p: 0.96, label: '三階建ての家――地下室・一階・二階' }],
      enter: noopEnter, tick: noopTick },
    { id: 'kg5-coin', scene: 5, ms: 40990,
      speech: 'なぜ多くの人は、立派な上の階が空いているのに地下室に居座り続けるのでしょうか。上の階へ上がって「自分とは何か」と向き合うのは重くて苦しいけれど、地下室で波風を立てずに暮らすほうが、ずっと気楽だからです。その暮らしが世の中との付き合い方に表れると、どうなるか。キルケゴールの辛辣な言葉を引きましょう。「他の人々と同じになり、ひとつの模造品、群衆のなかのひとつの番号になることの方が、はるかに楽で安全だと感じる。……小石のように角が取れて丸くなり、使い古された硬貨のように世間で流通する」。',
      scriptFrames: [{ p: 0.77, label: '模造品と群衆の番号' }, { p: 0.985, label: '丸い小石と硬貨' }],
      enter: noopEnter, tick: noopTick },
    { id: 'kg5-unaware-summary', scene: 5, ms: 51593,
      speech: '現代の暮らしに重ねてみましょう。周囲の空気や流行、SNS の数字や偏差値のものさしに自分をぴったり合わせて、ぶつからずに気楽に日々をこなしている状態です。はたから見れば「順調で、悩みがない」ように見えます。けれど本来、二階まで備わった家を持っているのに、上の階を閉じたまま地下室だけで済ませてしまっている。しかも痛みがないから、上の階が空いていることに気づくきっかけすらない――これが、いちばん一般的で気づきにくい「気づかない絶望」です。そして逆に、地下室を出て「一階」――つまり自分の生き方に責任を持って自分と向き合い始める階――へ上がると、はじめて先ほど見た「弱さの絶望」や「反抗の絶望」という苦しい葛藤にぶつかるのです。',
      scriptFrames: [{ p: 0.28, label: '現代の暮らし' }, { p: 0.90, label: '気づかない絶望と三階建て' }],
      enter: noopEnter, tick: noopTick },
    { id: 'kg6-superiority', scene: 6, ms: 36160,
      speech: 'ここまで聞くと、「一階へ上がると、そんなに苦しいなら、いっそ絶望なんて起こらない方が幸せなのでは」と思えてきます。ところが、キルケゴールは、ここで鮮やかな逆転を見せます。「この病の可能性こそ、動物に対する人間の優越である。それは人間の直立歩行とはまったく別のかたちで人間を際立たせる。なぜならそれは、無限の直立性、すなわち精神であることの崇高さを示しているからである」。なぜ、病になりうることが「人間のすぐれた点」なのでしょうか。',
      scriptP: 0.95,
      enter: noopEnter, tick: noopTick },
    { id: 'kg6-dialectic', scene: 6, ms: 39640,
      speech: '答えは、さきほどの建物にあります。石ころは絶望しません。本能のままに生きる動物も、「自分でありたくない」とは悩みません。動物にはそもそも、一階も二階もないからです。ふだん私たちは、自分が情けなく感じたり、どう生きるか迷ったりする時間を、ただのマイナスや欠陥だと考えがちです。けれどキルケゴールの見方に立てば、地下室から這い出て苦しめるということ、絶望が起こりうるという事実そのものが、人間には最上階の「二階」まで備わった高い建物が与えられていることの証明なのです。',
      scriptFrames: [{ p: 0.35, label: '石・動物と人間の違い' }, { p: 0.95, label: '二階まで備わった人間' }],
      enter: noopEnter, tick: noopTick },
    { id: 'kg6-formula', scene: 6, ms: 31857,
      speech: 'では、一階で「自分の力だけでは完璧になれない」という限界にぶつかった先、最上階の「二階」にたどり着いた状態とはどのようなものか。キルケゴールは、本の冒頭と終わりで、たった一文の「公式」を掲げています。「自己自身に関係し、自己自身であろうと欲しつつ、自己は、自己を措定した力のうちに透明に根拠づいている」。キリスト教思想家であった彼にとって、「自己を措定した力」とは神を意味します。',
      enter: noopEnter, tick: noopTick },
    { id: 'kg6-model', scene: 6, ms: 27341,
      speech: 'けれど宗教の枠を超えて見ても、この三階建ての見取り図には時代を超える鋭さがあります。地下室で目先の気楽さに隠れても、一階で自分の力だけで完璧になろうと意地を張っても、心のバランスは整わない。自分の限界と、自分を支えている土台を曇りなくありのまま引き受けたとき、はじめて建物の最上階に、静かな光がともるのです。',
      scriptFrames: [{ p: 0.56, label: '三階建ての見取り図' }, { p: 0.94, label: '最上階に光がともる' }],
      enter: noopEnter, tick: noopTick },
    { id: 'kg7-reread', scene: 7, ms: 31660,
      speech: 'さあ、最後にもう一度だけ、あの冒頭の言葉を振り返ってみましょう。「自己とは、自己自身に関係する関係である。人間は、無限と有限、時間的なものと永遠的なもの、自由と必然の総合である。……人間の自己とは、派生的な、措定された関係である」。……冒頭では呪文にしか聞こえなかった言葉が、いまは私たちの身近な心の動きを映し出す設計図として、透けて見えてこないでしょうか。',
      enter: noopEnter, tick: noopTick },
    { id: 'kg7-close', scene: 7, ms: 36994,
      speech: 'ふだんの生活の中にいるだけでは、私たちは自分の揺れを「ただつらい」「なんとなく楽しい」としか捉えられません。けれど哲学という学問は、そこから一歩離れて厳密な言葉の地図を描くことで、私たちの身近な暮らしに、まったく新しい輪郭を与えてくれます。百七十年前のデンマークで書かれた『死に至る病』は、誰かから与えられる正解ではなく、自分の日常と学問の世界をつなぎ、「自分であるとはどういうことか」を自分の頭で考え直すための、いまも錆びないレンズなのです。',
      scriptFrames: [{ p: 0.48, label: '日常と学問をつなぐ橋' }, { p: 0.90, label: '思考のレンズ' }],
      enter: noopEnter, tick: noopTick }
  ];

  var CARD_SVG = (function () {
    var s = '<svg viewBox="0 0 120 72" xmlns="http://www.w3.org/2000/svg" fill="none" aria-hidden="true">';
    s += '<rect x="2" y="2" width="116" height="68" rx="10" fill="#0E1930" stroke="#D9B464" stroke-opacity="0.45" stroke-width="1.2"/>';
    s += '<circle cx="60" cy="31" r="19" stroke="#D9B464" stroke-width="1.8"/>';
    s += '<circle cx="60" cy="31" r="12.5" stroke="#F2EFE9" stroke-opacity="0.8" stroke-width="1.3"/>';
    s += '<path d="M73 20 A19 19 0 0 1 79 31" stroke="#D9B464" stroke-width="2" stroke-linecap="round"/>';
    s += '<path d="M47 42 A19 19 0 0 1 41 31" stroke="#D9B464" stroke-width="2" stroke-linecap="round"/>';
    s += '<path d="M79 31 l-4 -3 M41 31 l4 3" stroke="#D9B464" stroke-width="1.8" stroke-linecap="round"/>';
    s += '<circle cx="60" cy="31" r="3" fill="#D9B464"/>';
    s += '<path d="M60 44 V58" stroke="#D9B464" stroke-width="1.8" stroke-linecap="round"/>';
    s += '<path d="M40 60 H80" stroke="#F2EFE9" stroke-opacity="0.8" stroke-width="1.6" stroke-linecap="round"/>';
    s += '<path d="M46 63 l-4 4 M54 63 l-4 4 M62 63 l-4 4 M70 63 l-4 4 M78 63 l-4 4" stroke="#D9B464" stroke-opacity="0.55" stroke-width="1"/>';
    s += '<path d="M60 40 l-3.5 -3.5 M60 40 l3.5 -3.5" stroke="#F2EFE9" stroke-opacity="0.65" stroke-width="1.2"/>';
    s += '</svg>';
    return s;
  })();

  registerEpisode({
    key: 'kierkegaard',
    order: 2,
    fieldKey: 'philosophy',
    accent: '#D9B464',
    voiceScale: 1.0,
    title: 'キルケゴール『死に至る病』',
    cardTitle: 'キルケゴール『死に至る病』',
    short: '「自己とは、自己自身に関係する関係である」',
    sub: '難解な一節から、日常と学問をつなぐ橋をかける',
    durationLabel: '約 17 分',
    cardMeta: '哲学・全7シーン・約17分',
    cardSvg: CARD_SVG,
    sceneTitles: SCENE_TITLES,
    endTitle: '思考のレンズを手にして',
    endText: '日常の素朴な揺れを、哲学の設計図から見つめ直す。',
    audioMs: AUDIO_MS,
    steps: STEPS,
    draw: drawEpisode,
    resetState: function () {},
    resetStep: function () {}
  });
})();
