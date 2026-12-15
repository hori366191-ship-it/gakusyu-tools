/* ================================================================== */
/* 単元14（標準版）「ベクトル — 「大きさと向き」の矢印で世界を動かす道具」 */
/*   src/units/std-14-vec.js                                           */
/*   確定台本 docs/app14-scripts/14-ベクトル.md（5シーン・13ステップ）準拠 */
/*   （key: vec_std / S.vcs* / ステップID vcs1-* 〜 vcs5-* /            */
/*     プロンプト vcs_boat・vcs_sun / アルファ S.vcs1A 〜 S.vcs5A）      */
/*   build.mjs が template.html の IIFE 内（registerExternalUnit の位置） */
/*   へ結合する独立した断片。外側とは registerExternalUnit だけでつながる。 */
/* ================================================================== */
(function () {
  'use strict';

  var VCS_DEG = Math.PI / 180;
  var VCS_TAU = Math.PI * 2;

  /* 船の速さと川の流れ（m/s）。合成はこの2本の矢印で描く */
  var VCS_BOAT_SPEED = 5;
  var VCS_RIVER_SPEED = 3;

  /* ------------------------------------------------------------------ */
  /* 音声の実測長（build 時に自動で埋まる。空なら dur だけで進行する）     */
  /* ------------------------------------------------------------------ */
  var STD_AUDIO_MS = {
    /*__AUTO_AUDIO_MS__*/
    'vcs1-hook': 24370,
    'vcs1-add': 25470,
    'vcs1-comp': 31260,
    'vcs2-cancel': 31280,
    'vcs2-play': 12660,
    'vcs2-bounce': 27780,
    'vcs3-dot': 35910,
    'vcs3-cg': 37310,
    'vcs3-play': 13370,
    'vcs4-rec': 30750,
    'vcs4-word': 42293,
    'vcs4-rel': 31240,
    'vcs5-wrap': 27690,
  };

  /* 各シーンの「絵が動ききるまで」の設計尺（台本の想定秒数に合わせる） */
  var VCS1_DUR = [22000, 22000, 25000];
  var VCS2_DUR = [24000, 16000, 26000];
  var VCS3_DUR = [25000, 29000, 15000];
  var VCS4_DUR = [27000, 31000, 24000];
  var VCS5_DUR = [24000];

  /* ------------------------------------------------------------------ */
  /* 小道具（文字サイズは 1280 で 軸11px・数値14px・見出し16px を下限に）  */
  /* ------------------------------------------------------------------ */
  function vcsAs() { return fsAxis(); }
  function vcsNs() { return fsValue(); }
  function vcsTS() { return fsTitle(); }
  function vcsLW() { return Math.max(1.2, 1.4 * fx()); }
  function vcsAW() { return Math.max(1.7, 2.1 * fx()); }
  function vcsCue(p, a, b) { return clamp((p - a) / ((b - a) || 1), 0, 1); }
  function vcsFmt(v, n) { return v.toFixed(n == null ? 1 : n); }

  /* 符号つきの数値表示（＋3.0 ／ −3.0 ／ 0.0） */
  function vcsNum(v, n) {
    var d = n == null ? 1 : n;
    if (Math.abs(v) < Math.pow(10, -d) * 0.5) return (0).toFixed(d);
    return (v < 0 ? '\u2212' : '\uFF0B') + Math.abs(v).toFixed(d);
  }

  /* 描画領域（体験ステップはスライダー分だけ下を空ける） */
  function vcsArea() {
    var narrow = W < 620;
    var rs = 0;
    if (typeof sliderReserve === 'function') {
      try { rs = Math.max(0, sliderReserve() || 0); } catch (e) { rs = 0; }
    }
    var top = H * (narrow ? 0.18 : 0.19);
    var bot = H * (narrow ? 0.84 : 0.82);
    if (rs > 0) bot = Math.min(bot, H - rs - H * 0.03);
    return {
      narrow: narrow, slider: rs > 0, rs: rs,
      top: top, bot: bot, left: W * 0.07, right: W * 0.93,
      cx: W / 2, cy: (top + bot) / 2
    };
  }

  /* 矢印（軸・頭） */
  function vcsArrow(x1, y1, x2, y2, color, width, alpha, head) {
    if (alpha <= 0.01) return;
    var dx = x2 - x1, dy = y2 - y1;
    var len = Math.sqrt(dx * dx + dy * dy);
    if (len < 1) return;
    var hs = head == null ? Math.max(6, 8 * fx()) : head;
    hs = Math.min(hs, len * 0.5);
    var ang = Math.atan2(dy, dx);
    inkPts([[x1, y1], [x2, y2]], {
      color: color, width: width, jitter: 0.18, seed: 801, alpha: alpha
    });
    inkPts([[x2, y2], [x2 - Math.cos(ang - 0.42) * hs, y2 - Math.sin(ang - 0.42) * hs]], {
      color: color, width: width * 0.95, jitter: 0.1, seed: 802, alpha: alpha
    });
    inkPts([[x2, y2], [x2 - Math.cos(ang + 0.42) * hs, y2 - Math.sin(ang + 0.42) * hs]], {
      color: color, width: width * 0.95, jitter: 0.1, seed: 803, alpha: alpha
    });
  }

  /* 線分 */
  function vcsSeg(x1, y1, x2, y2, color, width, alpha, seed, dash) {
    if (alpha <= 0.01) return;
    inkPts([[x1, y1], [x2, y2]], {
      color: color || C.ink, width: width == null ? vcsLW() : width,
      jitter: 0.16, seed: seed == null ? 820 : seed, alpha: alpha, dash: dash || null
    });
  }

  /* 塗り多角形 */
  function vcsPolyFill(pts, color, alpha) {
    if (alpha <= 0.01 || !pts || pts.length < 3) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  /* 点 */
  function vcsDot(x, y, r, color, a) {
    if (a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, Math.max(1.6, r), 0, VCS_TAU);
    ctx.fill();
    ctx.restore();
  }

  /* 円弧（角度はラジアン・画面座標） */
  function vcsArc(cx, cy, r, a0, a1, color, alpha, width) {
    if (alpha <= 0.01 || r <= 0.5) return;
    var pts = [], N = Math.max(10, Math.round(Math.abs(a1 - a0) / 0.10)), i, t;
    for (i = 0; i <= N; i++) {
      t = a0 + (a1 - a0) * i / N;
      pts.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]);
    }
    inkPts(pts, {
      color: color || C.verm, width: width == null ? vcsLW() : width,
      jitter: 0.2, seed: 805, alpha: alpha
    });
  }

  /* 見出し（狭幅は「＝」や読点の位置で2行に分ける） */
  function vcsHeading(txt, alpha, yTop) {
    var str = String(txt);
    var s = vcsTS();
    var y = yTop == null ? H * 0.055 : yTop;
    if (alpha <= 0.01) return y;
    var lines = [str], i;
    if (W < 560 && str.length > 15 && str.length * s > W * 0.92) {
      var ix = str.indexOf('＝');
      if (ix > 0 && ix < str.length - 1) {
        lines = [str.slice(0, ix + 1).trim(), str.slice(ix + 1).trim()];
      } else {
        var marks = ['、', '：', '，'], best = -1, mi;
        for (mi = 0; mi < marks.length; mi++) {
          var pos = str.indexOf(marks[mi]);
          if (pos >= 3 && pos < str.length - 2) { best = pos + 1; break; }
        }
        if (best < 0) best = Math.ceil(str.length / 2);
        lines = [str.slice(0, best), str.slice(best)];
      }
    }
    for (i = 0; i < lines.length; i++) {
      text(lines[i], W / 2, y + s * 0.7 + i * s * 1.4, {
        size: s, weight: 700, alpha: alpha, maxWidth: W * 0.94
      });
    }
    return y + s * 1.4 * lines.length;
  }

  /* 上部の式・数値（1行目は数値サイズ、2行目以降は注記サイズ）。次の y を返す */
  function vcsTopStrip(lines, alpha, yTop) {
    if (alpha <= 0.01) return (yTop == null ? H * 0.075 : yTop);
    var y = yTop == null ? H * 0.075 : yTop;
    for (var i = 0; i < lines.length; i++) {
      var str = String(lines[i]);
      var s = (i === 0 && str.length <= 34) ? vcsNs() : vcsAs();
      text(str, W / 2, y, {
        size: s, weight: i === 0 ? 700 : 600, alpha: alpha,
        color: i === 0 ? C.ink : C.light, maxWidth: W * 0.94
      });
      y += s * 1.65;
    }
    return y;
  }

  /* 下部キャプション（狭い画面では図の余白が無いので出さない） */
  function vcsCaption(lines, alpha, color) {
    if (alpha <= 0.01 || W < 620) return;
    var s = vcsAs();
    var y = H * (W < 620 ? 0.930 : 0.920) - (lines.length - 1) * s * 1.45;
    for (var i = 0; i < lines.length; i++) {
      text(lines[i], W / 2, y + i * s * 1.45, {
        size: s, alpha: alpha, color: color || C.ink, maxWidth: W * 0.94
      });
    }
  }

  /* 小さな角丸チップ（数字ひとつで表せる量など） */
  function vcsChip(label, x, y, alpha, color, highlight, widthScale) {
    if (alpha <= 0.01) return;
    var s = vcsAs();
    var w = Math.min(W * 0.86, Math.max(62, label.length * s * 1.02 + 24)) * (widthScale == null ? 1 : widthScale);
    var h = Math.max(24, s * 2.1);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = highlight ? (color || C.verm) : (color || 'rgba(34,34,34,0.28)');
    ctx.lineWidth = highlight ? Math.max(1.4, 1.7 * fx()) : Math.max(1, 1.1 * fx());
    roundRectPath(x - w / 2, y - h / 2, w, h, Math.min(9, h / 2));
    ctx.stroke();
    ctx.restore();
    text(label, x, y, {
      size: s, alpha: alpha, weight: highlight ? 700 : 600,
      color: highlight ? (color || C.verm) : C.ink, maxWidth: w - 12
    });
  }

  /* 符号つきゲージ（−1〜＋1・内積の表示用） */
  function vcsSignedGauge(x0, y, w, val, alpha) {
    if (alpha <= 0.01 || w < 24) return;
    var as = vcsAs(), ns = vcsNs();
    var v = clamp(val, -1, 1);
    var mx = x0 + w * (v + 1) / 2;
    vcsSeg(x0, y, x0 + w, y, C.light, 1.3, alpha * 0.55, 912);
    vcsSeg(x0 + w / 2, y - as * 0.75, x0 + w / 2, y + as * 0.75, C.light, 1, alpha * 0.6, 913);
    vcsSeg(x0 + w * (v + 1) / 2, y, x0 + w / 2, y, v >= 0 ? C.verm : C.indigo,
      Math.max(4, 5 * fx()), alpha * 0.55, 914);
    vcsDot(mx, y, Math.max(3.6, 4.4 * fx()), v >= 0 ? C.verm : C.indigo, alpha);
    text('\u22121', x0, y + as * 1.7, { size: as, color: C.light, alpha: alpha, maxWidth: w * 0.25 });
    text('0', x0 + w / 2, y + as * 1.7, { size: as, color: C.light, alpha: alpha, maxWidth: w * 0.2 });
    text('\uFF0B1', x0 + w, y + as * 1.7, { size: as, color: C.light, alpha: alpha, maxWidth: w * 0.25 });
    text(vcsNum(v, 2), clamp(mx, x0 + ns, x0 + w - ns), y - as * 1.5, {
      size: ns, color: v >= 0 ? C.verm : C.indigo, weight: 700, alpha: alpha, maxWidth: w * 0.45
    });
  }

  /* 数値の表（ラベル左・数値右）。次の y を返す */
  function vcsStats(items, x, y, w, alpha, gapScale) {
    if (alpha <= 0.01) return y;
    var as = vcsAs(), ns = vcsNs();
    var gap = ns * (gapScale == null ? 2.3 : gapScale);
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      var yy = y + i * gap;
      /* 値側の欄を広げ、「＋0.95 → 明るい」などを横圧縮せずに収める */
      text(it.label, x, yy, {
        size: as, align: 'left', color: C.light, alpha: alpha, maxWidth: w * 0.40
      });
      text(it.value, x + w, yy, {
        size: ns, align: 'right', color: it.color || C.ink, weight: 700,
        alpha: alpha, maxWidth: w * 0.60
      });
    }
    return y + items.length * gap;
  }

  /* 数値の横一列（狭い画面用）：ラベル 値 ／ ラベル 値 … */
  function vcsStatRow(items, y, alpha) {
    if (alpha <= 0.01) return;
    var parts = [], i;
    for (i = 0; i < items.length; i++) {
      parts.push((items[i].short || items[i].label) + ' ' + items[i].value);
    }
    text(parts.join(' ／ '), W / 2, y, {
      size: vcsAs(), weight: 700, alpha: alpha, maxWidth: W * 0.95
    });
  }

  /* 方眼（左下原点から上・右へ） */
  function vcsGrid(x0, y0, x1, y1, step, alpha, seed) {
    var i;
    if (alpha <= 0.01) return;
    for (i = 1; x0 + i * step <= x1 + 0.5; i++) {
      vcsSeg(x0 + i * step, y0, x0 + i * step, y1, C.light, 0.8, alpha * 0.5, seed + i, [2, 6]);
    }
    for (i = 1; y0 - i * step >= y1 - 0.5; i++) {
      vcsSeg(x0, y0 - i * step, x1, y0 - i * step, C.light, 0.8, alpha * 0.5, seed + 40 + i, [2, 6]);
    }
  }

  /* ボートの絵（進行方向へ回す） */
  function vcsBoatGlyph(x, y, ang, s, alpha, color) {
    if (alpha <= 0.01) return;
    var col = color || C.indigo;
    var pts = [
      [s * 0.60, 0], [s * 0.12, -s * 0.26], [-s * 0.48, -s * 0.22],
      [-s * 0.34, 0], [-s * 0.48, s * 0.22], [s * 0.12, s * 0.26]
    ];
    var out = [], i, c = Math.cos(ang), sn = Math.sin(ang);
    for (i = 0; i < pts.length; i++) {
      out.push([
        x + pts[i][0] * c - pts[i][1] * sn,
        y + pts[i][0] * sn + pts[i][1] * c
      ]);
    }
    vcsPolyFill(out, col, alpha * 0.16);
    for (i = 0; i < out.length; i++) {
      vcsSeg(out[i][0], out[i][1], out[(i + 1) % out.length][0], out[(i + 1) % out.length][1],
        col, Math.max(1, 1.2 * fx()), alpha, 840 + i);
    }
  }

  /* 太陽の絵 */
  function vcsSunGlyph(x, y, r, alpha) {
    if (alpha <= 0.01) return;
    vcsDot(x, y, r, C.verm, alpha * 0.85);
    for (var i = 0; i < 8; i++) {
      var t = i * Math.PI / 4;
      vcsSeg(x + Math.cos(t) * r * 1.3, y + Math.sin(t) * r * 1.3,
        x + Math.cos(t) * r * 1.9, y + Math.sin(t) * r * 1.9,
        C.verm, Math.max(1, 1.2 * fx()), alpha * 0.8, 850 + i);
    }
  }

  /* ボールの絵 */
  function vcsBallGlyph(x, y, r, alpha, color) {
    if (alpha <= 0.01) return;
    vcsDot(x, y, r, color || C.verm, alpha * 0.22);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color || C.verm;
    ctx.lineWidth = Math.max(1.2, 1.5 * fx());
    ctx.beginPath();
    ctx.arc(x, y, Math.max(3, r), 0, VCS_TAU);
    ctx.stroke();
    ctx.restore();
  }

  /* カード（シーン5の成果カード） */
  function vcsCard(x, y, w, h, title, sub, kind, alpha, titleSize) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = 'rgba(34,34,34,0.24)';
    ctx.lineWidth = Math.max(1, 1.1 * fx());
    roundRectPath(x, y, w, h, Math.min(10, w * 0.06));
    ctx.stroke();
    ctx.restore();
    var gs = Math.min(w, h) * 0.20;
    vcsCardGlyph(kind, x + w * 0.17, y + h * 0.46, gs, alpha);
    var tsz = titleSize || Math.max(13, Math.min(vcsTS(), w * 0.17));
    text(title, x + w * 0.29, y + h * 0.32, {
      size: tsz, weight: 700, align: 'left', alpha: alpha, maxWidth: w * 0.68
    });
    /* 補足文は配列なら複数行で描く（1行に押し込んで横圧縮しない） */
    var subLines = Array.isArray(sub) ? sub : [sub];
    var subSize = vcsAs();
    var subY = subLines.length > 1 ? y + h * 0.56 : y + h * 0.66;
    for (var si = 0; si < subLines.length; si++) {
      text(subLines[si], x + w * 0.29, subY + si * subSize * 1.45, {
        size: subSize, align: 'left', alpha: alpha * 0.9, color: C.light, maxWidth: w * 0.68
      });
    }
  }

  /* カードのアイコン（0:分解 1:光 2:ことば） */
  function vcsCardGlyph(kind, x, y, s, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha * 0.9;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = Math.max(1.1, 1.35 * fx());
    ctx.lineCap = 'round';
    var i;
    if (kind === 0) {
      /* 斜めの矢印と、横・縦の点線成分 */
      ctx.beginPath();
      ctx.moveTo(x - s * 0.55, y + s * 0.55);
      ctx.lineTo(x + s * 0.55, y - s * 0.45);
      ctx.stroke();
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(x - s * 0.55, y + s * 0.55);
      ctx.lineTo(x + s * 0.55, y + s * 0.55);
      ctx.moveTo(x + s * 0.55, y + s * 0.55);
      ctx.lineTo(x + s * 0.55, y - s * 0.45);
      ctx.stroke();
    } else if (kind === 1) {
      /* 面と太陽 */
      ctx.beginPath();
      ctx.arc(x - s * 0.15, y - s * 0.25, s * 0.30, 0, VCS_TAU);
      ctx.stroke();
      for (i = 0; i < 6; i++) {
        var t = i * Math.PI / 3;
        ctx.beginPath();
        ctx.moveTo(x - s * 0.15 + Math.cos(t) * s * 0.42, y - s * 0.25 + Math.sin(t) * s * 0.42);
        ctx.lineTo(x - s * 0.15 + Math.cos(t) * s * 0.56, y - s * 0.25 + Math.sin(t) * s * 0.56);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(x - s * 0.60, y + s * 0.60);
      ctx.lineTo(x + s * 0.30, y + s * 0.60);
      ctx.stroke();
    } else {
      /* ことばの点クラスター */
      var pts = [[-0.45, 0.42], [0.10, 0.50], [-0.30, 0.05], [0.42, 0.18], [0.02, -0.10]];
      for (i = 0; i < pts.length; i++) {
        ctx.beginPath();
        ctx.arc(x + pts[i][0] * s, y + pts[i][1] * s, s * 0.11, 0, VCS_TAU);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  /* ================================================================== */
  /* 状態（vcs 接頭辞だけを触る）                                         */
  /* ================================================================== */
  function vcs1Reset() { S.vcs1Step = 0; S.vcs1P = 0; }
  function vcs2Reset() { S.vcs2Step = 0; S.vcs2P = 0; }
  function vcs3Reset() { S.vcs3Step = 0; S.vcs3P = 0; }
  function vcs4Reset() { S.vcs4Step = 0; S.vcs4P = 0; }
  function vcs5Reset() { S.vcs5Step = 0; S.vcs5P = 0; }

  function vcsResetAll() {
    var i;
    for (i = 1; i <= 5; i++) { S['vcs' + i + 'A'] = 0; S['vcs' + i + 'AT'] = 0; }
    S.vcsBoat = 0;
    S.vcsSun = -55;
    vcs1Reset();
    vcs2Reset();
    vcs3Reset();
    vcs4Reset();
    vcs5Reset();
  }

  /* 厳密版（vec.js）のシーン別アルファを落とす（切替時の残像防止） */
  function vcsKillStrict() {
    var i;
    for (i = 1; i <= 6; i++) { S['vc' + i + 'AT'] = 0; S['vc' + i + 'A'] = 0; }
  }

  /* ステップ移動時：自単元のシーンだけを立て、厳密版の残像を落とす */
  function vcsResetStep(st) {
    var n = st ? st.scene : 0, i;
    for (i = 1; i <= 5; i++) S['vcs' + i + 'AT'] = (n === i) ? 1 : 0;
    vcs1Reset();
    vcs2Reset();
    vcs3Reset();
    vcs4Reset();
    vcs5Reset();
    vcsKillStrict();
  }

  function vcsEnter(n) {
    var i;
    for (i = 1; i <= 5; i++) S['vcs' + i + 'AT'] = (n === i) ? 1 : 0;
  }

  /* ================================================================== */
  /* Scene 1：向きと大きさをセットにした「矢印」の発明                     */
  /* ================================================================== */
  function vcs1Enter(step) {
    vcsEnter(1);
    vcs1Reset();
    S.vcs1Step = step;
    S.vcs1P = 0;
  }
  function vcs1Tick(step, ms, p) {
    S.vcs1Step = step;
    /* 実測音声長（p）があればそちらを優先し、無ければ推定値で割る */
    S.vcs1P = (p != null && isFinite(p)) ? clamp(p, 0, 1) : clamp(ms / (VCS1_DUR[step] || 20000), 0, 1);
  }

  /* 1-1：真向かいを目指したのに流される */
  function vcs1HookDraw(a, p) {
    var A = vcsArea(), as = vcsAs(), ns = vcsNs(), f = fx();
    var yTop = vcsHeading('ベクトル ＝ 大きさと向きの矢印', a * 0.95, H * 0.055);
    var yb = vcsTopStrip(['大きさだけでは足りない。向きまでセットで1本の矢印'],
      a * vcsCue(p, 0.02, 0.22), yTop + as * 1.1);
    var top = Math.max(H * 0.21, yb + as * 1.9);

    /* 川は横流れ（右へ）で統一：下の岸から上の桟橋へまっすぐ渡ろうとし、右へ押される */
    var oy = A.bot - H * (A.narrow ? 0.05 : 0.06);
    var u = Math.max(14, Math.min((oy - top) / 6.4, W * (A.narrow ? 0.085 : 0.075), H * 0.072));
    var farY = oy - 5 * u;
    var pierX = W * 0.5 - 1.5 * u;
    var landX = pierX + 3 * u;
    var bankL = pierX - 2.3 * u;
    var bankR = landX + 2.3 * u;

    var rBank = vcsCue(p, 0.00, 0.18);
    /* 実音声同期:「下流へ流されてしまいます」(S2, p=0.201〜0.440) の時点で
       流れコース(斜めの軌跡)を前倒しで見せ、2本の力の矢印と原因の強調は
       「ボートの進む力と川の水が押す力は向きが違う」(S4, p=0.495〜0.716) に揃える */
    var rBoat = vcsCue(p, 0.50, 0.62);
    var rRiver = vcsCue(p, 0.58, 0.72);
    var rDrift = vcsCue(p, 0.22, 0.46);

    /* 岸（上下の横線）と水面 */
    vcsSeg(bankL, oy, bankR, oy, C.ink, Math.max(1.8, 2.2 * f),
      a * rBank, 830);
    vcsSeg(bankL, farY, bankR, farY, C.ink, Math.max(1.8, 2.2 * f),
      a * rBank, 831);
    var i;
    for (i = 0; i < 4; i++) {
      var wy = farY + (i + 1) * u;
      vcsSeg(bankL + W * 0.02, wy, bankR - W * 0.02, wy, C.light, 0.9,
        a * rBank * 0.25, 834 + i, [3, 9]);
    }
    /* 流れの向き（右＝下流） */
    if (rBank > 0.01) {
      vcsArrow(landX + 0.7 * u, farY + 1.1 * u,
        bankR - 0.4 * u, farY + 1.1 * u, C.light, Math.max(1.4, 1.7 * f), a * rBank * 0.7);
      text('流れ', landX + 0.7 * u, farY + 1.1 * u + as * 1.5, {
        size: as, align: 'left', color: C.light, alpha: a * rBank * 0.9, maxWidth: W * 0.2
      });
    }

    /* 桟橋（真向かい＝真上） */
    vcsSeg(pierX - W * 0.022, farY, pierX + W * 0.022, farY, C.ink, Math.max(2, 2.6 * f), a * rBank, 836);
    text('桟橋', pierX - W * 0.026, farY - as * 1.1, {
      size: as, align: 'right', alpha: a * rBank * 0.95, maxWidth: W * 0.22
    });
    text('岸', bankL + as * 0.4, oy + as * 1.7, {
      size: as, align: 'left', alpha: a * rBank * 0.9, color: C.light, maxWidth: W * 0.2
    });

    /* ボートの力（藍）＝まっすぐ上の桟橋へ */
    vcsArrow(pierX, oy, pierX, lerp(oy, farY, rBoat), C.indigo, vcsAW(), a);
    if (rBoat > 0.5) {
      text(A.narrow ? 'ボート 5' : 'ボートの力 5', pierX - as * 0.8, (oy + farY) / 2, {
        size: ns, align: 'right', color: C.indigo, weight: 700, alpha: a * rBoat, maxWidth: W * 0.4
      });
    }

    /* 川の流れ（薄墨）＝右へ */
    vcsArrow(pierX, oy, pierX + 3 * u * rRiver, oy, C.light, vcsAW(), a);
    if (rRiver > 0.5) {
      text('川の流れ 3', pierX + 1.5 * u, oy + as * 1.7, {
        size: ns, color: C.light, weight: 700,
        alpha: a * rRiver, maxWidth: W * 0.42
      });
    }

    /* 実際のコース（右斜め上へ流される）と着地点 */
    if (rDrift > 0.01) {
      var ax = pierX, ay = oy;
      var tx = lerp(pierX, landX, rDrift);
      var ty = lerp(oy, farY, rDrift);
      vcsSeg(ax, ay, tx, ty, C.verm, Math.max(1.6, 2 * f), a * 0.85, 838, [6, 5]);
      var bs = Math.min(16, u * 0.9);
      /* 船体はボートの力（真上）向きのまま、位置だけ流されるコース上を進む */
      vcsBoatGlyph(lerp(ax, tx, 0.62), lerp(ay, ty, 0.62), -Math.PI / 2, bs, a * rDrift, C.indigo);
      if (rDrift > 0.8) {
        vcsDot(tx, ty, Math.max(3, 3.6 * f), C.verm, a * 0.9);
        text('流されて到着', tx + W * 0.012, ty + as * 1.5, {
          size: as, align: 'left', color: C.verm, alpha: a * 0.95, maxWidth: W * 0.32
        });
      }
    }

    vcsCaption(['向きがちがうと、まっすぐこいでも斜めに流される'], a * vcsCue(p, 0.55, 0.9));
  }

  /* 1-2：矢印のしりとり（先っぽに次の矢印） */
  function vcs1AddDraw(a, p) {
    var A = vcsArea(), as = vcsAs(), ns = vcsNs(), f = fx();
    var yTop = vcsHeading('矢印の足し算 ＝ 先っぽにつなぐ', a * 0.95, H * 0.055);
    var yb = vcsTopStrip(['力を2本つなぐと、実際に進むコースが1本でわかる'],
      a * vcsCue(p, 0.02, 0.2), yTop + as * 1.1);
    var top = Math.max(H * 0.21, yb + as * 1.9);

    var oy = A.bot - H * (A.narrow ? 0.05 : 0.06);
    var u = Math.max(14, Math.min(H * 0.070, (oy - top) / 5.0, W * (A.narrow ? 0.090 : 0.075)));
    /* 図のブロック（出発点〜合成の先っぽ）を画面中央へ寄せる */
    var ox = W * 0.5 - 1.5 * u;
    var tipY = oy - 4 * u;
    var endX = ox + 3 * u;

    var rBoat = vcsCue(p, 0.05, 0.38);
    var rSlide = vcsCue(p, 0.34, 0.66);
    /* 実音声同期:「斜めの矢印がコースに」(S3, p=0.507〜0.796) に合わせて合体矢印を前倒し */
    var rSum = vcsCue(p, 0.51, 0.74);

    /* 平行四辺形（補助） */
    if (rSlide > 0.2) {
      vcsSeg(ox, tipY, endX, tipY, C.light, 1, a * rSlide * 0.5, 841, [4, 5]);
      vcsSeg(endX, oy, endX, tipY, C.light, 1, a * rSlide * 0.5, 842, [4, 5]);
    }

    /* ボートの矢印（上向き 4） */
    vcsArrow(ox, oy, ox, lerp(oy, tipY, rBoat), C.indigo, vcsAW(), a);
    if (rBoat > 0.4) {
      if (A.narrow) {
        text('ボート 4', ox - as * 0.8, (oy + tipY) / 2, {
          size: as, align: 'right', color: C.indigo, weight: 700, alpha: a * rBoat, maxWidth: W * 0.36
        });
      } else {
        text('ボート 4（上）', ox - as * 0.7, (oy + tipY) / 2, {
          size: ns, align: 'right', color: C.indigo, weight: 700, alpha: a * rBoat, maxWidth: W * 0.42
        });
      }
    }

    /* 川の矢印（右向き 3）が先っぽへスライドしてつながる */
    if (rSlide > 0.01) {
      var sx = ox, sy = lerp(oy, tipY, rSlide);
      vcsArrow(sx, sy, sx + 3 * u * Math.min(1, rSlide * 1.6), sy, C.light, vcsAW(), a * 0.95);
      if (rSlide > 0.7) {
        text('川 3（右）', ox + 1.5 * u, tipY - as * 1.4, {
          size: ns, color: C.light, weight: 700, alpha: a * (rSlide - 0.4) / 0.6, maxWidth: W * 0.4
        });
      }
    }

    /* 合成（朱）：出発点から最後の先っぽへ */
    if (rSum > 0.01) {
      vcsArrow(ox, oy, lerp(ox, endX, rSum), lerp(oy, tipY, rSum), C.verm, vcsAW() * 1.15, a);
      if (rSum > 0.7) {
        text(A.narrow ? '合成 5' : '合成 5（ななめ）', endX + as * 0.8, (oy + tipY) / 2, {
          size: ns, align: 'left', color: C.verm, weight: 700, alpha: a * rSum, maxWidth: W * 0.4
        });
      }
    }

    vcsDot(ox, oy, Math.max(3, 3.4 * f), C.ink, a * 0.8);
    vcsCaption(['しりとりのように、先っぽへ次の矢印をつなぐだけ'], a * vcsCue(p, 0.6, 0.92));
  }

  /* 1-3：横と縦に分ければ足し算（目玉図解） */
  function vcs1CompDraw(a, p) {
    var A = vcsArea(), as = vcsAs(), ns = vcsNs(), f = fx();
    var yTop = vcsHeading('横と縦に分ければ、ただの足し算', a * 0.95, H * 0.055);
    var lines = A.narrow
      ? ['川 (＋3, 0) ＋ 船 (0, ＋4)', '＝ 合体 (＋3, ＋4)']
      : ['川 (＋3, 0) ＋ 船 (0, ＋4) ＝ 合体 (＋3, ＋4)'];
    var yb = vcsTopStrip(lines, a * vcsCue(p, 0.02, 0.2), yTop + as * 1.1);
    var top = Math.max(H * 0.22, yb + as * 1.8);

    var oy = A.bot - H * (A.narrow ? 0.04 : 0.05);
    var u = Math.max(14, Math.min((oy - top) / 5.2, H * 0.078, W * (A.narrow ? 0.085 : 0.075)));
    /* 図のブロック（出発点〜合体の先っぽ）を画面中央へ寄せる */
    var ox = W * 0.5 - 1.5 * u;
    var gx = ox + 3 * u, gy = oy - 4 * u;

    vcsGrid(ox, oy, ox + 4 * u, oy - 5 * u, u, a * vcsCue(p, 0.02, 0.3), 900);

    /* 実音声同期:例の数値(横+3/縦0、横0/縦+4)が語られる S2(p=0.253〜0.659)に合わせて
       川の成分の開始を後ろ倒しする(合体・ガイド線・キャプションは従来どおり) */
    var rRiver = vcsCue(p, 0.25, 0.46);
    var rShip = vcsCue(p, 0.22, 0.50);
    var rSum = vcsCue(p, 0.48, 0.74);
    var rGuide = vcsCue(p, 0.66, 0.9);

    /* 点線ガイド（横・縦） */
    if (rGuide > 0.01) {
      vcsSeg(gx, oy, gx, gy, C.light, 1, a * rGuide * 0.75, 902, [4, 5]);
      vcsSeg(ox, gy, gx, gy, C.light, 1, a * rGuide * 0.75, 903, [4, 5]);
    }

    /* 川（＋3, 0） */
    vcsArrow(ox, oy, ox + 3 * u * rRiver, oy, C.light, vcsAW(), a);
    /* 船（0, ＋4） */
    vcsArrow(ox, oy, ox, oy - 4 * u * rShip, C.indigo, vcsAW(), a);
    /* 合体（＋3, ＋4） */
    if (rSum > 0.01) {
      vcsArrow(ox, oy, lerp(ox, gx, rSum), lerp(oy, gy, rSum), C.verm, vcsAW() * 1.2, a);
    }

    if (rRiver > 0.5) {
      text('川 (＋3, 0)', ox + 1.5 * u, oy + as * 1.5, {
        size: ns, color: C.light, weight: 700, alpha: a * rRiver, maxWidth: W * 0.4
      });
    }
    if (rShip > 0.5) {
      text('船 (0, ＋4)', ox - as * 0.8, oy - 2 * u, {
        size: ns, align: 'right', color: C.indigo, weight: 700, alpha: a * rShip, maxWidth: W * 0.42
      });
    }
    if (rSum > 0.7) {
      text('合体 (＋3, ＋4)', gx + as * 0.8, gy + as * 0.6, {
        size: ns, align: 'left', color: C.verm, weight: 700, alpha: a * rSum, maxWidth: W * 0.42
      });
    }

    /* 横どうし・縦どうしの足し算 */
    if (rGuide > 0.35) {
      text('横 0＋3 ＝ 3', gx, oy + as * 2.9, {
        size: as, color: C.verm, alpha: a * rGuide, maxWidth: W * 0.42
      });
      text('縦 4＋0 ＝ 4', ox - as * 0.6, gy - as * 1.1, {
        size: as, align: 'right', color: C.verm, alpha: a * rGuide, maxWidth: W * 0.42
      });
    }

    vcsCaption(['定規で測らなくても、横と縦の足し算だけで合体できる'],
      a * vcsCue(p, 0.7, 0.94));
  }

  function vcs1Draw(a) {
    var st = S.vcs1Step || 0, p = S.vcs1P || 0;
    if (st === 0) vcs1HookDraw(a, p);
    else if (st === 1) vcs1AddDraw(a, p);
    else vcs1CompDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 2：横と縦に分けると、進路も「跳ね返り」も一発！                 */
  /* ================================================================== */
  function vcs2Enter(step) {
    vcsEnter(2);
    vcs2Reset();
    S.vcs2Step = step;
    S.vcs2P = 0;
  }
  function vcs2Tick(step, ms, p) {
    S.vcs2Step = step;
    /* 実測音声長（p）があればそちらを優先し、無ければ推定値で割る */
    S.vcs2P = (p != null && isFinite(p)) ? clamp(p, 0, 1) : clamp(ms / (VCS2_DUR[step] || 20000), 0, 1);
  }

  function vcsBoatAngle() {
    var v = S.vcsBoat;
    if (v == null) v = 0;
    return clamp(Math.round(v), -60, 60);
  }
  function vcsSetBoat(v) {
    S.vcsBoat = clamp(Math.round(v), -60, 60);
    if (nValue) nValue.textContent = S.vcsBoat + '°';
    vcsSyncReadout();
  }
  /* 横ズレ（＋＝下流へ流される／−＝上流へずれる） */
  function vcsBoatVx(deg) {
    return VCS_RIVER_SPEED - VCS_BOAT_SPEED * Math.sin(deg * VCS_DEG);
  }
  /* 船の横の力（＝−5 sin θ） */
  function vcsBoatSide(deg) {
    return -VCS_BOAT_SPEED * Math.sin(deg * VCS_DEG);
  }

  /* 船の場面（2-1 の図解と 2-2 の体験で共用） */
  function vcsBoatScene(a, p, deg, play, detail, topMin) {
    var A = vcsArea(), as = vcsAs(), ns = vcsNs(), f = fx();
    var narrow = A.narrow;
    var top = Math.max(A.top, topMin || 0);
    var startX = W * (narrow ? 0.22 : 0.24);
    var oy = A.bot;
    var u = Math.max(9, Math.min((A.right - startX) / 8.4, (oy - top) / 5.2, W * 0.075, H * 0.080));
    var Wd = 5 * u;                   /* 川はば（見た目）＝まっすぐ進んだ距離 */
    var riverTop = oy - Wd;
    var th = deg * VCS_DEG;
    var vx = vcsBoatVx(deg);
    var side = vcsBoatSide(deg);
    var k = Wd / Math.max(0.6, VCS_BOAT_SPEED * Math.cos(th));
    var landX = clamp(startX + vx * k, A.left + W * 0.03, A.right - W * 0.03);
    var ok = Math.abs(vx) <= 0.3;

    var rBoat = play ? 1 : vcsCue(p, 0.04, 0.30);
    var rRiver = play ? 1 : vcsCue(p, 0.22, 0.46);
    var rComp = play ? 1 : vcsCue(p, 0.44, 0.68);
    var rDec = play ? 0 : vcsCue(p, 0.56, 0.80);
    var rPath = play ? 1 : vcsCue(p, 0.60, 0.88);

    /* 水面（近い岸・遠い岸・流れ） */
    vcsSeg(A.left, oy, A.right, oy, C.ink, Math.max(1.6, 2 * f), a * 0.85, 860);
    vcsSeg(A.left, riverTop, A.right, riverTop, C.ink, Math.max(1.8, 2.2 * f), a * 0.9, 861);
    var i;
    for (i = 0; i < 4; i++) {
      var wy = riverTop + (i + 1) * Wd / 5;
      vcsSeg(A.left + W * 0.02, wy, A.right - W * 0.02, wy, C.light, 0.9,
        a * 0.22, 862 + i, [3, 9]);
    }
    /* 流れの向き（右＝下流） */
    vcsArrow(A.right - W * 0.11, riverTop + Wd * 0.5, A.right - W * 0.04, riverTop + Wd * 0.5,
      C.light, Math.max(1.2, 1.5 * f), a * 0.45);

    /* 桟橋（真向かい＝真上） */
    vcsSeg(startX - W * 0.022, riverTop, startX + W * 0.022, riverTop, C.ink,
      Math.max(2, 2.6 * f), a * 0.9, 864);
    if (narrow) {
      text('桟橋', startX + W * 0.030, riverTop + as * 1.0, {
        size: as, align: 'left', alpha: a * 0.9, maxWidth: W * 0.2
      });
    } else {
      text('桟橋', startX - W * 0.026, riverTop - as * 1.1, {
        size: as, align: 'right', alpha: a * 0.9, maxWidth: W * 0.2
      });
    }
    vcsSeg(startX, riverTop, startX, oy, C.light, 1, a * 0.35, 865, [3, 6]);

    /* 船の力（藍） */
    var bx = startX - VCS_BOAT_SPEED * Math.sin(th) * u;
    var by = oy - VCS_BOAT_SPEED * Math.cos(th) * u;
    vcsArrow(startX, oy, lerp(startX, bx, rBoat), lerp(oy, by, rBoat), C.indigo, vcsAW(), a);

    /* 川の流れ（薄墨・右） */
    vcsArrow(startX, oy, startX + 3 * u * rRiver, oy, C.light, vcsAW(), a);

    /* 合体（朱） */
    if (rComp > 0.01) {
      vcsArrow(startX, oy,
        lerp(startX, bx + 3 * u, rComp),
        lerp(oy, by, rComp), C.verm, vcsAW() * 1.15, a);
    }

    /* 船の力の分解（2-1）：横 −3 ・ 縦 ＋4 */
    if (detail && rDec > 0.01) {
      vcsSeg(startX, oy, bx, oy, C.indigo, Math.max(1.4, 1.7 * f), a * rDec * 0.85, 866, [5, 5]);
      vcsSeg(bx, oy, bx, by, C.indigo, Math.max(1.4, 1.7 * f), a * rDec * 0.85, 867, [5, 5]);
      vcsArrow(startX, oy, lerp(startX, bx, rDec), oy, C.indigo, Math.max(1.4, 1.7 * f), a * rDec * 0.9);
      if (rDec > 0.6) {
        text('船の横 −3', lerp(startX, bx, 0.5), oy + as * 1.5, {
          size: ns, color: C.indigo, weight: 700, alpha: a * rDec, maxWidth: W * 0.4
        });
        if (!narrow) {
          text('前 ＋4', bx - as * 0.8, (oy + by) / 2, {
            size: ns, align: 'right', color: C.indigo, alpha: a * rDec, maxWidth: W * 0.3
          });
        }
      }
    }

    /* 実際のコースと着地点 */
    if (rPath > 0.01) {
      var tx = lerp(startX, landX, rPath);
      vcsSeg(startX, oy, tx, riverTop, C.verm, Math.max(1.5, 1.9 * f), a * 0.8, 870, [6, 5]);
      var bs = Math.min(15, u * 0.9);
      /* 船体は青い矢印（ボートの力＝斜め上流）向きに傾けたまま、位置だけ合成の進路に沿う */
      var bang = Math.atan2(by - oy, bx - startX);
      vcsBoatGlyph(lerp(startX, landX, 0.58), lerp(oy, riverTop, 0.58), bang, bs, a, C.indigo);
      vcsDot(landX, riverTop, Math.max(2.6, 3.2 * f), ok ? C.verm : C.light, a * 0.9);
    }

    /* 到着の祝福（旗） */
    if (ok && rPath > 0.6) {
      var fh = Math.min(H * 0.06, 26);
      vcsSeg(landX, riverTop, landX, riverTop - fh, C.verm, Math.max(1.8, 2.2 * f), a, 871);
      vcsPolyFill([
        [landX, riverTop - fh],
        [landX + fh * 0.9, riverTop - fh * 0.72],
        [landX, riverTop - fh * 0.44]
      ], C.verm, a * 0.75);
      if (!narrow) {
        text('★ 打ち消して まっすぐ到着！', clamp(landX, W * 0.26, W * 0.74),
          riverTop - fh - as * 1.2, {
            size: ns, color: C.verm, weight: 700, alpha: a, maxWidth: W * 0.86
          });
      }
    }

    /* 3つの数値（川・船・合計） */
    var items = [
      { label: '川の横の力', short: '川', value: vcsNum(VCS_RIVER_SPEED, 1), color: C.light },
      { label: '船の横の力', short: '船', value: vcsNum(side, 1), color: C.indigo },
      { label: '横ズレ合計', short: '横ズレ', value: vcsNum(vx, 1), color: ok ? C.verm : C.ink }
    ];
    var ra = a * (play ? 1 : vcsCue(p, 0.6, 0.85));
    if (narrow) {
      if (play) {
        vcsStatRow(items, top - as * 1.5, ra);
      } else {
        vcsStatRow(items, Math.min(A.bot + as * 1.7, H - as), ra);
      }
    } else {
      vcsStats(items, W * 0.66, A.top + (A.bot - A.top) * 0.16, W * 0.26, ra);
      vcsCaption(['横の合計を 0 にできれば、斜めを向いたまま真向かいへ'], a * 0.9);
    }
  }

  /* 2-1：＋3 を −3 で打ち消す */
  function vcs2CancelDraw(a, p) {
    var as = vcsAs();
    var yTop = vcsHeading('横をゼロにすれば、まっすぐ渡れる', a * 0.95, H * 0.055);
    var yb = vcsTopStrip(['川の ＋3 に、船の −3 をぶつけて 横 ＝ 0 にする'],
      a * vcsCue(p, 0.02, 0.2), yTop + as * 1.1);
    vcsBoatScene(a, p, 37, false, true, yb + as * 1.4);
  }

  /* 2-2：体験①（スライダー） */
  function vcs2PlayDraw(a, p) {
    var as = vcsAs();
    var yTop = vcsHeading('船の向きを変えて、まっすぐ渡ろう', a * 0.95, H * 0.05);
    var yb = yTop + as * 1.2;
    if (W >= 620) {
      yb = vcsTopStrip(['川の ＋3 と 船の横の力を、ちょうど打ち消す向きを探そう'],
        a, yTop + as * 1.1);
    }
    vcsBoatScene(a, Math.max(p, 1), vcsBoatAngle(), true, false, yb + as * 1.2);
  }

  /* 2-3：跳ね返り（壁に沿う成分はそのまま・ぶつかる成分だけ反転） */
  function vcs2BounceDraw(a, p) {
    var A = vcsArea(), as = vcsAs(), ns = vcsNs(), f = fx();
    var narrow = A.narrow;
    var yTop = vcsHeading('跳ね返りは、ぶつかる成分だけ反転', a * 0.95, H * 0.055);
    var yb = vcsTopStrip(['壁に沿う向き ＋2 はそのまま／壁へ向かう ＋3 が −3 に'],
      a * vcsCue(p, 0.02, 0.2), yTop + as * 1.1);
    var top = Math.max(A.top, yb + as * 1.2);

    var wallX = W * (narrow ? 0.64 : 0.56);
    var hy = top + (A.bot - top) * 0.45;
    var u = Math.max(8, Math.min((hy - top) / 2.4, (A.bot - hy) / 2.4,
      (wallX - A.left) / 3.6, W * 0.090, H * 0.115));

    var rWall = vcsCue(p, 0.02, 0.18);
    var rIn = vcsCue(p, 0.10, 0.40);
    var rComp = vcsCue(p, 0.34, 0.56);
    var rFlip = vcsCue(p, 0.56, 0.76);
    var rOut = vcsCue(p, 0.72, 0.92);

    /* 壁（上端は見出しの下に下げ、見出し線へ突き刺さない） */
    var wallTop = top + as * 1.8;
    var wallBot = A.bot + H * 0.02;
    vcsSeg(wallX, wallTop, wallX, wallBot, C.ink, Math.max(2, 2.6 * f), a * rWall, 880);
    var i;
    for (i = 0; i < 10; i++) {
      var hy2 = wallTop + (wallBot - wallTop - H * 0.030) * i / 9;
      vcsSeg(wallX, hy2, wallX + W * 0.024, hy2 + H * 0.030, C.light, 1, a * rWall * 0.4, 882 + i);
    }
    text('壁', wallX + W * 0.032, hy - 2.6 * u, {
      size: as, align: 'left', alpha: a * rWall * 0.9, maxWidth: W * 0.14
    });

    /* 入射（左上から右下へ） */
    var sx = wallX - 3 * u, sy = hy - 2 * u;
    if (rIn > 0.01) {
      vcsSeg(sx, sy, lerp(sx, wallX, rIn), lerp(sy, hy, rIn), C.ink,
        Math.max(1.6, 2 * f), a * 0.8, 884, [5, 4]);
      var bp = [lerp(sx, wallX, rIn), lerp(sy, hy, rIn)];
      vcsBallGlyph(bp[0], bp[1], Math.max(3.4, 4.6 * f), a * rIn, C.ink);
      if (rIn > 0.5) {
        text('入射', sx + as * 1.0, sy - as * 0.9, {
          size: as, align: 'left', alpha: a * rIn, maxWidth: W * 0.2
        });
      }
    }

    /* 成分（壁に沿う＝そのまま／壁へ向かう＝反転） */
    if (rComp > 0.01) {
      vcsArrow(wallX, hy, wallX, hy + 2 * u * rComp, C.indigo, Math.max(1.6, 1.9 * f), a * 0.95);
      vcsArrow(wallX, hy, wallX + 3 * u * rComp, hy, C.verm, Math.max(1.6, 1.9 * f), a * 0.95);
      if (rComp > 0.65) {
        text('ぶつかる ＋3', wallX + 1.5 * u, hy - as * 1.3, {
          size: as, color: C.verm, weight: 700, alpha: a * rComp, maxWidth: W * 0.30
        });
        if (!narrow) {
          /* 反射矢印と重ならないよう、壁の右側の空きスペースへ置く */
          text('沿う ＋2（そのまま）', wallX + W * 0.034, hy + u, {
            size: as, align: 'left', color: C.indigo, weight: 700,
            alpha: a * rComp, maxWidth: W * 0.38
          });
        }
      }
    }

    /* 反転（＋3 → −3） */
    if (rFlip > 0.01) {
      vcsArrow(wallX, hy, wallX - 3 * u * rFlip, hy, C.verm, Math.max(1.6, 1.9 * f), a * 0.95);
      text('−3 に反転！', wallX - 1.5 * u, hy + as * 1.7, {
        size: ns, color: C.verm, weight: 700, alpha: a * rFlip, maxWidth: W * 0.4
      });
    }

    /* 反射（左上へ） */
    if (rOut > 0.01) {
      vcsArrow(wallX, hy, lerp(wallX, wallX - 3 * u, rOut), lerp(hy, hy + 2 * u, rOut),
        C.verm, vcsAW() * 1.05, a);
      var ox2 = lerp(wallX, wallX - 3 * u, rOut);
      var oy2 = lerp(hy, hy + 2 * u, rOut);
      vcsBallGlyph(ox2, oy2, Math.max(3.4, 4.6 * f), a * rOut, C.verm);
      if (rOut > 0.7) {
        text('反射 (−3, ＋2)', ox2 - as * 0.7, oy2 + as * 1.5, {
          size: as, align: 'right', color: C.verm, weight: 700, alpha: a * rOut, maxWidth: W * 0.34
        });
      }
    }

    vcsCaption(['入射角と反射角がそろう。符号を1回変えるだけ'], a * vcsCue(p, 0.8, 0.96));
  }

  function vcs2Draw(a) {
    var st = S.vcs2Step || 0, p = S.vcs2P || 0;
    if (st === 0) vcs2CancelDraw(a, p);
    else if (st === 1) vcs2PlayDraw(a, p);
    else vcs2BounceDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 3：2本の矢印の「向きの近さ」が3Dゲームを照らす                 */
  /* ================================================================== */
  function vcs3Enter(step) {
    vcsEnter(3);
    vcs3Reset();
    S.vcs3Step = step;
    S.vcs3P = 0;
  }
  function vcs3Tick(step, ms, p) {
    S.vcs3Step = step;
    /* 実測音声長（p）があればそちらを優先し、無ければ推定値で割る */
    S.vcs3P = (p != null && isFinite(p)) ? clamp(p, 0, 1) : clamp(ms / (VCS3_DUR[step] || 20000), 0, 1);
  }

  function vcsSunAngle() {
    var v = S.vcsSun;
    if (v == null) v = -55;
    return clamp(Math.round(v), -80, 80);
  }
  function vcsSetSun(v) {
    S.vcsSun = clamp(Math.round(v), -80, 80);
    if (nValue) nValue.textContent = S.vcsSun + '°';
    vcsSyncReadout();
  }
  /* 面の正面と太陽の向きのそろい具合（＝内積 cos） */
  function vcsBright(deg) { return Math.max(0, Math.cos(deg * VCS_DEG)); }

  /* 3-1：内積＝向きの近さを1つの数字に */
  function vcs3DotDraw(a, p) {
    var A = vcsArea(), as = vcsAs(), ns = vcsNs(), f = fx();
    var yTop = vcsHeading('内積 ＝ 向きの近さを1つの数字に', a * 0.95, H * 0.055);
    var yb = vcsTopStrip(['同じ向き ＋1 ／ 直角 0 ／ 真逆 −1'],
      a * vcsCue(p, 0.02, 0.2), yTop + as * 1.1);
    var top = Math.max(H * 0.21, yb + as * 1.9);

    /* 広幅は縦割り（見出し→矢印→ゲージ→カード）。狭幅は上段を左右並列＋下段1列にし、L<0で潰れないようにする */
    var cardH = Math.max(24, as * 2.1);
    var cardStep = cardH + as * 0.9;
    var lastCardY = A.bot - cardH * 0.5 - as * 0.4;
    var firstCardY = lastCardY - (A.narrow ? cardStep : 0);
    var gaugeY = firstCardY - cardH * 0.5 - as * 3.4;
    var arrowTopBound = top + as * 2.4;
    var arrowBotBound = gaugeY - as * 3.4;
    var ox = W * 0.5;
    var oy = (arrowTopBound + arrowBotBound) / 2;
    var L = Math.max(16, Math.min((arrowBotBound - arrowTopBound) / 2, W * 0.20, H * 0.32));
    var gaugeW = Math.min(W * 0.66, W - 60);
    var gaugeX = (W - gaugeW) / 2;
    if (A.narrow) {
      /* 狭幅：左に2本の矢印、右にゲージ（上段並列）。下段にカード4枚を横1列 */
      firstCardY = A.bot - cardH * 0.6;
      var cardsTop = firstCardY - cardH * 0.5;
      ox = W * 0.28;
      oy = (top + cardsTop) / 2;
      L = Math.max(18, Math.min(H * 0.16, W * 0.12));
      gaugeX = W * 0.50;
      gaugeW = W * 0.44;
      gaugeY = oy;
    }

    /* 実音声同期:値の列挙「同じ向きなら+1、45°で0.7、直角で0、反対で−1」
       (S3, p=0.446〜0.813)に合わせて矢印を区分回転させる。
       p<0.44 は基準0°のまま、0.44→0° / 0.55→45° / 0.66→90° / 0.76→180° と進み、
       各目安の角度で一度止まるため、台詞の値と絵・ゲージが一致する */
    var deg;
    if (p < 0.44) deg = 0;
    else if (p < 0.55) deg = 45 * easeInOutCubic(vcsCue(p, 0.44, 0.55));
    else if (p < 0.66) deg = 45 + 45 * easeInOutCubic(vcsCue(p, 0.55, 0.66));
    else if (p < 0.76) deg = 90 + 90 * easeInOutCubic(vcsCue(p, 0.66, 0.76));
    else deg = 180;
    var rad = deg * VCS_DEG;
    var cosv = Math.cos(rad);

    /* 基準の矢印（上向き） */
    vcsArrow(ox, oy, ox, oy - L, C.ink, vcsAW(), a * 0.9);
    text('基準', ox - as * 0.8, oy - L - as * 0.6, {
      size: as, align: 'right', alpha: a * 0.9, maxWidth: W * 0.2
    });

    /* 回転する矢印 */
    vcsArrow(ox, oy, ox + Math.sin(rad) * L, oy - Math.cos(rad) * L,
      cosv >= 0 ? C.verm : C.indigo, vcsAW() * 1.15, a);

    /* なす角の弧 */
    vcsArc(ox, oy, L * 0.34, -Math.PI / 2, -Math.PI / 2 + rad,
      C.light, a * 0.7, vcsLW());
    text('θ ' + Math.round(deg) + '°',
      ox + Math.sin(rad / 2) * L * 0.46, oy - Math.cos(rad / 2) * L * 0.46, {
        size: ns, color: C.light, weight: 700, alpha: a * 0.9, maxWidth: W * 0.24
      });

    /* 内積ゲージ（広幅は矢印の下・カードの上、狭幅は右側並列） */
    vcsSignedGauge(gaugeX, gaugeY, gaugeW, cosv, a * vcsCue(p, 0.2, 0.5));

    /* 4つの目安 */
    var marks = [
      { t: '0° → ＋1.0', d: 0 }, { t: '45° → ＋0.7', d: 45 },
      { t: '90° → 0.0', d: 90 }, { t: '180° → −1.0', d: 180 }
    ];
    /* 実音声同期:目安チップ4種を値が語られる順(0°/45°/90°/180°)に出現させる */
    var chipAt = [0.44, 0.54, 0.65, 0.75];
    var mi;
    for (mi = 0; mi < marks.length; mi++) {
      var near = Math.abs(deg - marks[mi].d) < 12;
      var cx2 = A.narrow
        ? W * (0.14 + mi * 0.24)
        : W * (0.16 + mi * 0.226);
      var cy2 = firstCardY;
      vcsChip(marks[mi].t, cx2, cy2, a * vcsCue(p, chipAt[mi], chipAt[mi] + 0.07),
        near ? C.verm : null, near, A.narrow ? 0.72 : 1);
    }

    vcsCaption(['2本の矢印の向きの近さが、たった1つの数字になる'],
      a * vcsCue(p, 0.75, 0.96));
  }

  /* 3-2：3Dの明るさ＝面と太陽の内積（目玉図解） */
  function vcs3CgDraw(a, p) {
    var A = vcsArea(), as = vcsAs(), ns = vcsNs(), f = fx();
    var yTop = vcsHeading('3Dの明るさ ＝ 面と太陽の内積', a * 0.95, H * 0.055);
    var yb = vcsTopStrip(['面の正面矢印と太陽矢印がそろうほど、明るく塗る'],
      a * vcsCue(p, 0.02, 0.2), yTop + as * 1.1);
    var top = Math.max(H * 0.21, yb + as * 1.9);

    var cx = W * (A.narrow ? 0.50 : 0.42);
    var cy = top + (A.bot - top) * 0.46;
    var hw = Math.min(W * (A.narrow ? 0.24 : 0.13), H * 0.17);
    var hh = hw * 0.66;

    var pA = [cx, cy - hh * 2.15];
    var pB = [cx + hw, cy - hh * 1.58];
    var pC = [cx, cy - hh * 1.02];
    var pD = [cx - hw, cy - hh * 1.58];
    var pE = [cx - hw, cy + hh * 0.02];
    var pF = [cx, cy + hh * 0.58];
    var pG = [cx + hw, cy + hh * 0.02];

    var rCube = vcsCue(p, 0.04, 0.34);
    var rSun = vcsCue(p, 0.26, 0.5);
    var rNrm = vcsCue(p, 0.46, 0.7);
    var rVal = vcsCue(p, 0.64, 0.9);

    /* 面の塗り（明るさ）：右上の太陽に最もそろう上面がいちばん明るく、右面が斜め光で中間、背を向ける左面が影 */
    vcsPolyFill([pA, pB, pC, pD], C.verm, a * rCube * 0.30);
    vcsPolyFill([pB, pG, pF, pC], C.verm, a * rCube * 0.14);
    vcsPolyFill([pD, pC, pF, pE], C.ink, a * rCube * 0.22);

    var faces = [[pA, pB, pC, pD], [pD, pC, pF, pE], [pB, pG, pF, pC]];
    var fi;
    for (fi = 0; fi < faces.length; fi++) {
      var fp = faces[fi], k;
      for (k = 0; k < fp.length; k++) {
        vcsSeg(fp[k][0], fp[k][1], fp[(k + 1) % fp.length][0], fp[(k + 1) % fp.length][1],
          C.ink, Math.max(1.1, 1.4 * f), a * rCube * 0.85, 890 + fi * 7 + k);
      }
    }

    /* 太陽（右上寄り：上面の法線に近く、右面へ斜めに当たり、左面には背を向ける向き） */
    var sunX = clamp(cx + hw * 1.3, W * 0.12, W * 0.88);
    var sunY = cy - hh * 3.05;
    if (rSun > 0.01) {
      vcsSunGlyph(sunX, sunY, Math.max(6, 8 * f), a * rSun);
      vcsArrow(cx + hw * 0.45, cy - hh * 2.05, lerp(cx + hw * 0.45, sunX, rSun),
        lerp(cy - hh * 2.05, sunY, rSun), C.verm, Math.max(1.6, 1.9 * f), a * rSun);
      if (rSun > 0.6) {
        /* 太陽の真右（狭幅は少し下右）へ置き、見出しにも赤い矢印にも触れさせない */
        if (A.narrow) {
          text('太陽へ向かう矢印', Math.min(sunX, W * 0.76), sunY + as * 2.4, {
            size: as, align: 'left', color: C.verm, alpha: a * rSun, maxWidth: W * 0.5
          });
        } else {
          text('太陽へ向かう矢印', sunX + as * 1.8, sunY + as * 0.4, {
            size: as, align: 'left', color: C.verm, alpha: a * rSun, maxWidth: W * 0.5
          });
        }
      }
    }

    /* 面の正面矢印（法線） */
    if (rNrm > 0.01) {
      var nA = [[cx, cy - hh * 1.58], [0, -1]];
      var nL = [[cx - hw * 0.5, cy - hh * 0.78], [-0.86, -0.5]];
      var nR = [[cx + hw * 0.5, cy - hh * 0.78], [0.86, -0.5]];
      var ns3 = [nA, nL, nR];
      for (fi = 0; fi < 3; fi++) {
        var st0 = ns3[fi][0], dir = ns3[fi][1];
        var ln = hh * 0.95;
        vcsArrow(st0[0], st0[1], lerp(st0[0], st0[0] + dir[0] * ln, rNrm),
          lerp(st0[1], st0[1] + dir[1] * ln, rNrm), C.indigo, Math.max(1.4, 1.7 * f), a * rNrm * 0.95);
      }
      if (rNrm > 0.7 && !A.narrow) {
        text('面の正面（法線）', cx - hw * 1.15, cy - hh * 1.9, {
          size: as, align: 'right', color: C.indigo, alpha: a * rNrm, maxWidth: W * 0.3
        });
      }
    }

    /* 面ごとの内積と明るさ（正面＝上面＋0.95／斜め＝右面＋0.45／裏＝左面−0.30） */
    var vals = [
      { label: '正面の面', value: '＋0.95 → 明るい', color: C.verm },
      { label: '斜めの面', value: '＋0.45 → 中間', color: C.ink },
      { label: '裏の面', value: '−0.30 → 影', color: C.indigo }
    ];
    if (A.narrow) {
      vcsStats(vals, W * 0.08, top + (A.bot - top) * 0.82, W * 0.84, a * rVal, 2.1);
    } else {
      vcsStats(vals, W * 0.64, cy - hh * 0.6, W * 0.30, a * rVal, 2.2);
    }

    vcsCaption(['内積が＋1に近いほど明るく、0や−なら影'], a * vcsCue(p, 0.72, 0.95));
  }

  /* 3-3：体験②（スライダーで太陽を動かす） */
  function vcs3PlayDraw(a, p) {
    var A = vcsArea(), as = vcsAs(), ns = vcsNs(), f = fx();
    var yTop = vcsHeading('太陽を動かして、明るさを見よう', a * 0.95, H * 0.05);
    vcsTopStrip(['面の正面と太陽の向きがそろうほど、内積が＋1に近づく'],
      a, yTop + as * 1.1);

    var deg = vcsSunAngle();
    var rad = deg * VCS_DEG;
    var bright = vcsBright(deg);

    var cx = W * 0.5;
    var cy = A.top + (A.bot - A.top) * 0.60;
    var hw = Math.min(W * 0.30, H * 0.24);
    var hh = hw * 0.34;

    var face = [
      [cx - hw, cy],
      [cx + hw, cy],
      [cx + hw * 0.72, cy - hh * 2.0],
      [cx - hw * 0.72, cy - hh * 2.0]
    ];
    vcsPolyFill(face, C.verm, a * (0.03 + 0.32 * bright));
    var i;
    for (i = 0; i < 4; i++) {
      vcsSeg(face[i][0], face[i][1], face[(i + 1) % 4][0], face[(i + 1) % 4][1],
        C.ink, Math.max(1.2, 1.6 * f), a * 0.85, 895 + i);
    }

    var nY = cy - hh * 0.95;
    var Ln = Math.min(H * 0.16, (nY - A.top) * 0.55);
    vcsArrow(cx, nY, cx, nY - Ln, C.indigo, vcsAW(), a);
    text('面の正面', cx - as * 0.9, nY - Ln - as * 0.3, {
      size: as, align: 'right', color: C.indigo, alpha: a, maxWidth: W * 0.3
    });

    var Ls = Math.min(H * 0.24, W * 0.34);
    var sx = cx + Math.sin(rad) * Ls;
    var sy = nY - Math.cos(rad) * Ls;
    vcsArrow(cx, nY, sx, sy, C.verm, vcsAW(), a);
    vcsSunGlyph(sx, sy, Math.max(6, 8 * f), a);

    vcsArc(cx, nY, Math.min(Ln, Ls) * 0.5, -Math.PI / 2, -Math.PI / 2 + rad,
      C.light, a * 0.75, vcsLW());
    /* 角度ラベルが面の上辺の線に触れないよう、上辺より下（弧の内側寄り）へ逃がす */
    var thR = Math.min(Ln, Ls) * 0.66;
    var thX = cx + Math.sin(rad / 2) * thR;
    var thY = nY - Math.cos(rad / 2) * thR;
    var faceTopY = cy - hh * 2.0;
    if (thY < faceTopY + as * 1.8) thY = faceTopY + as * 1.8;
    text('θ ' + Math.abs(deg) + '°', thX, thY, {
        size: as, color: C.light, weight: 700, alpha: a, maxWidth: W * 0.2
      });

    var items = [
      { label: 'なす角', value: Math.abs(deg) + '°', color: C.light },
      { label: '内積 cos', value: vcsFmt(bright, 2), color: C.indigo },
      { label: '面の明るさ', value: Math.round(bright * 100) + '%', color: C.verm }
    ];
    if (A.narrow) vcsStats(items, W * 0.10, A.bot - H * 0.12, W * 0.80, a, 2.0);
    else vcsStats(items, W * 0.66, A.top + (A.bot - A.top) * 0.26, W * 0.26, a, 2.2);

    if (bright > 0.97) {
      text('★ 真上から当たって、いちばん明るい！', W / 2, A.bot - H * 0.045, {
        size: ns, color: C.verm, weight: 700, alpha: a, maxWidth: W * 0.9
      });
    }
  }

  function vcs3Draw(a) {
    var st = S.vcs3Step || 0, p = S.vcs3P || 0;
    if (st === 0) vcs3DotDraw(a, p);
    else if (st === 1) vcs3CgDraw(a, p);
    else vcs3PlayDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 4：「好み」も「言葉」も矢印にすると、AIが考えられる             */
  /* ================================================================== */
  function vcs4Enter(step) {
    vcsEnter(4);
    vcs4Reset();
    S.vcs4Step = step;
    S.vcs4P = 0;
  }
  function vcs4Tick(step, ms, p) {
    S.vcs4Step = step;
    /* 実測音声長（p）があればそちらを優先し、無ければ推定値で割る */
    S.vcs4P = (p != null && isFinite(p)) ? clamp(p, 0, 1) : clamp(ms / (VCS4_DUR[step] || 20000), 0, 1);
  }

  /* 4-1：映画を2つの数字の矢印にする */
  function vcs4RecDraw(a, p) {
    var A = vcsArea(), as = vcsAs(), ns = vcsNs(), f = fx();
    var yTop = vcsHeading('好みも矢印、向きが近いとおすすめ', a * 0.95, H * 0.055);
    var yb = vcsTopStrip(['あなた (8, 3) と 向きが近い作品ほど、おすすめ度が高い'],
      a * vcsCue(p, 0.02, 0.2), yTop + as * 1.1);
    var top = Math.max(H * 0.21, yb + as * 1.9);

    var oy = A.bot - H * (A.narrow ? 0.05 : 0.07);
    var unit = Math.min((oy - top) / 11.0, W * (A.narrow ? 0.068 : 0.070));
    /* 軸のブロック（原点〜軸の先）を画面中央へ寄せる */
    var ox = A.narrow ? Math.max(W * 0.16, W * 0.5 - 5.4 * unit) : (W * 0.5 - 5.4 * unit);

    /* 軸 */
    vcsArrow(ox, oy, ox + 10.8 * unit, oy, C.light, Math.max(1.4, 1.8 * f), a * 0.8);
    vcsArrow(ox, oy, ox, oy - 10.6 * unit, C.light, Math.max(1.4, 1.8 * f), a * 0.8);
    text('アクション度', ox + 10.8 * unit, oy + as * 1.7, {
      size: as, align: 'right', color: C.light, alpha: a * 0.9, maxWidth: W * 0.32
    });
    text(A.narrow ? '感動度' : '感動度', A.narrow ? ox - as * 0.7 : ox + as * 0.9, oy - 10.6 * unit, {
      size: as, align: A.narrow ? 'right' : 'left', color: C.light, alpha: a * 0.9, maxWidth: W * 0.24
    });

    var rMine = vcsCue(p, 0.06, 0.30);
    var rA = vcsCue(p, 0.26, 0.50);
    var rB = vcsCue(p, 0.46, 0.68);
    var rLab = vcsCue(p, 0.6, 0.86);

    /* あなたの好み (8, 3) */
    vcsArrow(ox, oy, ox + 8 * unit * rMine, oy - 3 * unit * rMine, C.ink, vcsAW(), a);
    /* 候補A (9, 3)：向きが近い＝おすすめ */
    vcsArrow(ox, oy, ox + 9 * unit * rA, oy - 3 * unit * rA, C.verm, vcsAW(), a);
    /* 候補B (2, 9)：ほぼ直角＝タイプが違う */
    vcsArrow(ox, oy, ox + 2 * unit * rB, oy - 9 * unit * rB, C.light, vcsAW(), a);

    if (rLab > 0.01) {
      text('あなた (8, 3)', clamp(ox + 8 * unit, W * 0.18, W * 0.80), oy - 3 * unit - as * 1.4, {
        size: ns, alpha: a * rLab, weight: 700, maxWidth: W * 0.32
      });
      text('候補A・0.99 ★おすすめ', ox + 9 * unit, oy - 3 * unit - as * 3.4, {
        size: as, align: 'right', color: C.verm, weight: 700, alpha: a * rLab, maxWidth: W * 0.44
      });
      text(A.narrow ? '候補B・0.45' : '候補B・0.45 タイプが違う', ox + 2 * unit, oy - 9 * unit - as * 1.6, {
        size: as, align: 'left', color: C.light, weight: 700, alpha: a * rLab, maxWidth: W * 0.46
      });
    }

    vcsCaption(['向きの近さ＝内積。大きいほど「これも好き」'], a * vcsCue(p, 0.72, 0.95));
  }

  /* 4-2：特徴を何百個に増やすと、言葉の意味まで矢印になる */
  function vcs4WordDraw(a, p) {
    var A = vcsArea(), as = vcsAs(), ns = vcsNs(), f = fx();
    var yTop = vcsHeading('言葉も、何百個の数字の矢印に', a * 0.95, H * 0.055);
    var yb = A.narrow ? yTop + as * 0.4 : vcsTopStrip(['項目を増やすほど、意味の近さが「向きの近さ」になる'],
      a * vcsCue(p, 0.02, 0.2), yTop + as * 1.1);
    var paramLabel = A.narrow ? 'パラメータ（座標軸）：[生き物, 大きさ, 可愛さ, …]'
      : 'パラメータ（座標軸）：[ 生き物,  大きさ,  可愛さ,  … ]';
    var paramSize = A.narrow ? Math.max(9.5, as * 0.92) : Math.max(12, as * 1.05);
    var paramH = A.narrow ? Math.max(19, as * 2.0) : Math.max(26, as * 2.25);
    var paramW = Math.min(W * 0.92, Math.max(62, paramLabel.length * paramSize * 1.02 + 24));
    var paramY = yb + paramH * 0.5 + (A.narrow ? as * 0.35 : as * 0.55);
    var paramBot = paramY + paramH * 0.5;
    var top = A.narrow ? Math.max(H * 0.27, paramBot + as * 1.4)
      : Math.max(H * 0.27, paramBot + as * 2.8);

    var ox = W * (A.narrow ? 0.5 : 0.5);
    var oy = A.bot - H * (A.narrow ? 0.08 : 0.07);
    var L = Math.min((oy - top) * (A.narrow ? 0.72 : 0.74), W * (A.narrow ? 0.28 : 0.22));

    var rAxis = vcsCue(p, 0.01, 0.08);
    var rParam = vcsCue(p, 0.145, 0.215);
    /* 実音声同期:犬と猫の例が語られる文(p=0.643〜0.805)に合わせて、犬・猫クラスタと
       例示タグを後ろ倒しする。対になる遠い言葉クラスタ(スマホ/パソコン)も、
       クラスタが揃って見えるよう同じ文で遅れて出す */
    var rPet = vcsCue(p, 0.62, 0.74);
    var rDev = vcsCue(p, 0.68, 0.80);
    var rTag = vcsCue(p, 0.70, 0.80);

    /* 常駐「パラメータ（座標軸）」バッジ（音声の指標を画面に残す） */
    if (rParam > 0.01) {
      ctx.save();
      ctx.globalAlpha = a * rParam;
      ctx.fillStyle = 'rgba(251,249,242,0.94)';
      ctx.strokeStyle = C.indigo;
      ctx.lineWidth = Math.max(1.2, 1.5 * fx());
      roundRectPath(W / 2 - paramW / 2, paramY - paramH / 2, paramW, paramH, Math.min(9, paramH / 2));
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      text(paramLabel, W / 2, paramY, {
        size: paramSize, weight: 700, color: C.indigo, alpha: a * rParam, maxWidth: paramW - 12
      });
    }

    /* 元の2軸（フェードして消える） */
    if (rAxis > 0.01) {
      var fade = 1 - vcsCue(p, 0.18, 0.28);
      vcsSeg(ox - W * 0.22, oy, ox + W * 0.22, oy, C.light, 1, a * rAxis * 0.5 * fade, 870, [3, 8]);
      vcsSeg(ox, oy, ox, oy - L * 0.7, C.light, 1, a * rAxis * 0.5 * fade, 871, [3, 8]);
      if (fade > 0.3) {
        text('アクション度', ox + W * 0.22, oy + as * 1.6, {
          size: as, align: 'right', color: C.light, alpha: a * rAxis * fade * 0.9, maxWidth: W * 0.3
        });
        text('感動度', ox + as * 0.8, oy - L * 0.7, {
          size: as, align: 'left', color: C.light, alpha: a * rAxis * fade * 0.9, maxWidth: W * 0.2
        });
      }
    }

    /* 生き物クラスター（左上方向）。ラベルは点の外側へ逃がし、矢印線と交差させない */
    var pets = [
      { name: '犬', tag: '[＋0.90, ＋0.15, ＋0.75, …]', st: '[0.9, 0.2, 0.8,…]', dx: -0.62, dy: -1.00,
        nx: 0, ny: -1.35, na: 'center', cx: 0, cy: -3.9, ca: 'center' },
      { name: '猫', tag: '[＋0.88, −0.10, ＋0.82, …]', st: '[0.9, −0.1, 0.8,…]', dx: -0.36, dy: -0.84,
        nx: 1.2, ny: -1.2, na: 'left', cx: 1.2, cy: -3.9, ca: 'left' },
      { name: '子犬', tag: '[＋0.92, −0.35, ＋0.90, …]', st: '[0.9, −0.4, 0.9,…]', dx: -0.84, dy: -0.62,
        nx: -1.2, ny: -1.2, na: 'right', cx: -1.2, cy: -3.4, ca: 'right' }
    ];
    var petR = A.narrow ? 0.96 : 1.05;
    if (A.narrow) pets[0].cy = -2.7; /* 狭幅限定：「犬」の座標を見出し2行目から離す */
    if (A.narrow) {
      pets[0].nx = -0.6; pets[0].ny = -1.1; pets[0].na = 'right';
      pets[1].nx = 0.8; pets[1].ny = -0.9; pets[1].na = 'left';
    }
    var i, px, py;
    for (i = 0; i < pets.length; i++) {
      var r = rPet;
      px = ox + pets[i].dx * L * petR * r;
      py = oy + pets[i].dy * L * petR * r;
      if (r > 0.01) {
        vcsSeg(ox, oy, px, py, C.indigo, Math.max(1.3, 1.6 * f), a * r * 0.75, 872 + i);
        vcsDot(px, py, Math.max(3.4, 4.2 * f), C.indigo, a * r);
        text(pets[i].name, px + pets[i].nx * as, py + pets[i].ny * as, {
          size: ns, align: pets[i].na, weight: 700, color: C.indigo, alpha: a * r, maxWidth: W * 0.24
        });
        if (rTag > 0.05 && (!A.narrow || i === 0)) {
          var tagX = px + pets[i].cx * as;
          var tagY = py + pets[i].cy * as;
          var tagAlign = pets[i].ca;
          if (A.narrow) {
            tagX = clamp(px - as * 1.2, W * 0.22, W * 0.42);
            tagY = Math.max(paramBot + as * 0.9, py - as * 2.5);
            tagAlign = 'center';
          }
          text(A.narrow ? pets[i].st : pets[i].tag,
            tagX, tagY, {
              size: as, color: C.light, alpha: a * rTag * 0.85,
              align: tagAlign, maxWidth: A.narrow ? W * 0.44 : W * 0.36
            });
        }
      }
    }

    /* 道具クラスター（右上方向）。ラベルは点の外側へ逃がし、矢印線と交差させない */
    var devs = [
      { name: 'スマホ', tag: '[−0.90, −0.65, −0.20, …]', st: '[−0.9, −0.7, −0.2,…]', dx: 0.72, dy: -0.72,
        nx: 0, ny: -1.35, na: 'center', cx: 0, cy: -3.9, ca: 'center' },
      { name: 'パソコン', tag: '[−0.88, −0.25, −0.30, …]', st: '[−0.9, −0.3, −0.3,…]', dx: 0.98, dy: -0.44,
        nx: 0, ny: -1.35, na: 'center', cx: 0, cy: 2.6, ca: 'center' }
    ];
    var devR = A.narrow ? 0.96 : 1.02;
    if (A.narrow) {
      devs[1].nx = 0.9; devs[1].ny = 0.3; devs[1].na = 'left';
    }
    if (!A.narrow) {
      devs[1].cx = 0.6; devs[1].cy = 1.8; devs[1].ca = 'left';
    }
    for (i = 0; i < devs.length; i++) {
      px = ox + devs[i].dx * L * devR * rDev;
      py = oy + devs[i].dy * L * devR * rDev;
      if (rDev > 0.01) {
        vcsSeg(ox, oy, px, py, C.verm, Math.max(1.3, 1.6 * f), a * rDev * 0.75, 876 + i);
        vcsDot(px, py, Math.max(3.4, 4.2 * f), C.verm, a * rDev);
        text(devs[i].name, px + devs[i].nx * as, py + devs[i].ny * as, {
          size: ns, align: devs[i].na, weight: 700, color: C.verm, alpha: a * rDev, maxWidth: W * 0.26
        });
        if (rTag > 0.05 && (!A.narrow || i === 0)) {
          var devTagX = px + devs[i].cx * as;
          var devTagY = py + devs[i].cy * as;
          var devTagAlign = devs[i].ca;
          if (A.narrow) {
            devTagX = clamp(px + as * 0.8, W * 0.62, W * 0.80);
            devTagY = Math.max(paramBot + as * 0.9, py - as * 2.5);
            devTagAlign = 'center';
          }
          text(A.narrow ? devs[i].st : devs[i].tag,
            devTagX, devTagY, {
              size: as, color: C.light, alpha: a * rTag * 0.85,
              align: devTagAlign, maxWidth: A.narrow ? W * 0.44 : W * 0.36
            });
        }
      }
    }

    vcsDot(ox, oy, Math.max(3, 3.6 * f), C.ink, a * 0.8);
    if (rTag > 0.2) {
      text('特徴の数だけ数字が並ぶ ＝ 何百次元の矢印', W / 2, A.bot - H * 0.035, {
        size: as, color: C.light, alpha: a * rTag, maxWidth: W * 0.92
      });
    }
  }

  /* 4-3：言葉の矢印の足し引きで関係性が見える */
  function vcs4RelDraw(a, p) {
    var A = vcsArea(), as = vcsAs(), ns = vcsNs(), f = fx();
    var yTop = vcsHeading('矢印の足し算、言葉の関係まで', a * 0.95, H * 0.055);
    var yb = vcsTopStrip(['東京→日本 ＝ パリ→フランス（同じ向き・同じ長さ）'],
      a * vcsCue(p, 0.02, 0.2), yTop + as * 1.1);
    var top = Math.max(H * 0.21, yb + as * 1.9);

    /* 実音声同期:左例(東京→日本、p=0.272〜0.556)で左図を完結させてから、
       右例(男→女＋王様→女王、p=0.556〜0.805)に合わせて右図の開始を後ろ倒しする */
    var rGeo = vcsCue(p, 0.24, 0.50);
    var rAna = vcsCue(p, 0.56, 0.82);
    var rLab = vcsCue(p, 0.66, 0.92);

    if (!A.narrow) {
      /* 左：地理の平行な矢印 */
      var gx = W * 0.10, gy1 = top + (A.bot - top) * 0.34;
      var dx = W * 0.20, dy = H * 0.085;
      var gy2 = top + (A.bot - top) * 0.72;
      vcsArrow(gx, gy1, gx + dx * rGeo, gy1 - dy * rGeo, C.indigo, vcsAW(), a * rGeo);
      vcsArrow(gx, gy2, gx + dx * rGeo, gy2 - dy * rGeo, C.verm, vcsAW(), a * rGeo);
      text('東京', gx - as * 0.7, gy1 + as * 0.4, {
        size: ns, align: 'right', alpha: a * rGeo, weight: 700, maxWidth: W * 0.14
      });
      text('日本', gx + dx + as * 0.8, gy1 - dy, {
        size: ns, align: 'left', color: C.indigo, alpha: a * rGeo, weight: 700, maxWidth: W * 0.14
      });
      text('パリ', gx - as * 0.7, gy2 + as * 0.4, {
        size: ns, align: 'right', alpha: a * rGeo, weight: 700, maxWidth: W * 0.14
      });
      text('フランス', gx + dx + as * 0.8, gy2 - dy, {
        size: ns, align: 'left', color: C.verm, alpha: a * rGeo, weight: 700, maxWidth: W * 0.2
      });
      vcsSeg(gx + dx * 0.5, gy1 - dy * 0.5, gx + dx * 0.5, gy2 - dy * 0.5,
        C.light, 1, a * rGeo * 0.4, 880, [4, 6]);
      if (rLab > 0.3) {
        text('同じ向き・同じ長さ', gx + dx * 0.5, (gy1 + gy2) / 2 - dy * 0.5, {
          size: as, color: C.light, alpha: a * rLab, maxWidth: W * 0.3
        });
      }

      /* 右：男→女 を 王様 に足すと 女王 */
      var bx0 = W * 0.57, by0 = top + (A.bot - top) * 0.34;
      var ex = W * 0.18, ey = H * 0.085;
      vcsArrow(bx0, by0 + ey + H * 0.12, bx0 + ex * rAna, by0 + ey + H * 0.12 - ey * rAna,
        C.verm, vcsAW(), a * rAna);
      text('男', bx0 - as * 0.7, by0 + ey + H * 0.12 + as * 0.4, {
        size: ns, align: 'right', alpha: a * rAna, weight: 700, maxWidth: W * 0.1
      });
      text('女', bx0 + ex + as * 0.8, by0 + ey + H * 0.12 - ey, {
        size: ns, align: 'left', color: C.verm, alpha: a * rAna, weight: 700, maxWidth: W * 0.1
      });
      /* 王様 → 女王（同じ矢印を平行移動） */
      vcsArrow(bx0, by0, bx0 + ex * rAna, by0 - ey * rAna, C.verm, vcsAW(), a * rAna);
      /* 補助点線は始点（男→王様）と終点（女→女王）を両端ぴたっと結ぶ */
      vcsSeg(bx0, by0, bx0, by0 + ey + H * 0.12, C.light, 1, a * rAna * 0.45, 882, [4, 5]);
      vcsSeg(bx0 + ex * rAna, by0 - ey * rAna,
        bx0 + ex * rAna, by0 + H * 0.12 + ey - ey * rAna, C.light, 1, a * rAna * 0.45, 883, [4, 5]);
      text('王様', bx0 - as * 0.7, by0 + as * 0.4, {
        size: ns, align: 'right', alpha: a * rAna, weight: 700, maxWidth: W * 0.14
      });
      text('女王', bx0 + ex + as * 0.8, by0 - ey, {
        size: ns, align: 'left', color: C.verm, alpha: a * rAna, weight: 700, maxWidth: W * 0.14
      });
      if (rLab > 0.3) {
        text('男→女 の矢印を 王様 に足す', W * 0.75, A.bot - H * 0.05, {
          size: as, color: C.verm, alpha: a * rLab, maxWidth: W * 0.44
        });
      }
    } else {
      /* 狭幅：上下2段 */
      var gy = top + (A.bot - top) * 0.16;
      var dx2 = W * 0.24, dy2 = H * 0.055;
      vcsArrow(W * 0.16, gy, W * 0.16 + dx2 * rGeo, gy - dy2 * rGeo, C.indigo, vcsAW(), a * rGeo);
      vcsArrow(W * 0.16, gy + H * 0.10, W * 0.16 + dx2 * rGeo, gy + H * 0.10 - dy2 * rGeo,
        C.verm, vcsAW(), a * rGeo);
      text('東京', W * 0.14, gy + as * 0.4, {
        size: as, align: 'right', alpha: a * rGeo, weight: 700, maxWidth: W * 0.16
      });
      text('日本', W * 0.16 + dx2 + as * 0.5, gy - dy2, {
        size: as, align: 'left', color: C.indigo, alpha: a * rGeo, weight: 700, maxWidth: W * 0.2
      });
      text('パリ', W * 0.14, gy + H * 0.10 + as * 0.4, {
        size: as, align: 'right', alpha: a * rGeo, weight: 700, maxWidth: W * 0.16
      });
      text('フランス', W * 0.16 + dx2 + as * 0.5, gy + H * 0.10 - dy2, {
        size: as, align: 'left', color: C.verm, alpha: a * rGeo, weight: 700, maxWidth: W * 0.24
      });

      var by1 = gy + H * 0.24;
      vcsArrow(W * 0.34, by1, W * 0.34 + dx2 * 0.8 * rAna, by1 - dy2 * rAna, C.verm, vcsAW(), a * rAna);
      text('王様', W * 0.32, by1 + as * 0.4, {
        size: as, align: 'right', alpha: a * rAna, weight: 700, maxWidth: W * 0.18
      });
      text('女王', W * 0.34 + dx2 * 0.8 + as * 0.5, by1 - dy2, {
        size: as, align: 'left', color: C.verm, alpha: a * rAna, weight: 700, maxWidth: W * 0.24
      });
      vcsArrow(W * 0.34, by1 + H * 0.075, W * 0.34 + dx2 * 0.8 * rAna, by1 + H * 0.075 - dy2 * rAna,
        C.light, vcsAW(), a * rAna * 0.9);
      text('男', W * 0.32, by1 + H * 0.075 + as * 0.4, {
        size: as, align: 'right', alpha: a * rAna, weight: 700, maxWidth: W * 0.14
      });
      text('女', W * 0.34 + dx2 * 0.8 + as * 0.5, by1 + H * 0.075 - dy2, {
        size: as, align: 'left', color: C.light, alpha: a * rAna, weight: 700, maxWidth: W * 0.14
      });
    }

    vcsCaption(['足し算で、言葉の「関係」まで動かせる'], a * vcsCue(p, 0.75, 0.96));
  }

  function vcs4Draw(a) {
    var st = S.vcs4Step || 0, p = S.vcs4P || 0;
    if (st === 0) vcs4RecDraw(a, p);
    else if (st === 1) vcs4WordDraw(a, p);
    else vcs4RelDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 5：力・光・言葉まで――ぜんぶ「矢印」という共通語                */
  /* ================================================================== */
  function vcs5Enter(step) {
    vcsEnter(5);
    vcs5Reset();
    S.vcs5Step = step;
    S.vcs5P = 0;
  }
  function vcs5Tick(step, ms, p) {
    S.vcs5Step = step;
    /* 実測音声長（p）があればそちらを優先し、無ければ推定値で割る */
    S.vcs5P = (p != null && isFinite(p)) ? clamp(p, 0, 1) : clamp(ms / (VCS5_DUR[step] || 20000), 0, 1);
  }

  function vcs5WrapDraw(a, p) {
    var A = vcsArea(), as = vcsAs(), ns = vcsNs(), f = fx();
    var narrow = A.narrow;
    var yTop = vcsHeading('ぜんぶ「矢印」という共通語', a * 0.95, H * 0.055);
    var yb = vcsTopStrip(['分解・向きの近さ・意味の地図が、1本の矢印でつながる'],
      a * vcsCue(p, 0.02, 0.2), yTop + as * 1.1);

    /* 中央の大きな矢印 */
    var rArrow = vcsCue(p, 0.04, 0.34);
    var cx = W / 2;
    var ay = (narrow ? Math.max(yb, A.top) : A.top) + (narrow ? H * 0.05 : (A.bot - A.top) * 0.14);
    var half = narrow ? Math.min(W * 0.20, H * 0.08) : Math.min(W * 0.20, H * 0.13);
    var ax0 = cx - half, ax1 = cx + half;
    if (rArrow > 0.01) {
      vcsArrow(ax0, ay + half * 0.30, lerp(ax0, ax1, rArrow), ay - half * 0.26,
        C.verm, Math.max(2.4, 3.4 * f), a * rArrow, Math.max(8, 11 * f));
    }
    text('ベクトル', cx, ay + half * 0.62, {
      size: narrow ? as : ns, color: C.verm, weight: 700, alpha: a * rArrow, maxWidth: W * 0.4
    });

    var cards = [
      { t: '横と縦に分解', s: narrow ? '川渡り・跳ね返り' : '川渡りの打ち消し・ゲームの跳ね返り', k: 0 },
      { t: '内積（向きの近さ）', s: narrow ? '3Dの光と影' : '3Dゲームのリアルな光と影', k: 1 },
      { t: '意味の矢印', s: narrow ? 'おすすめ・AI' : '映画のおすすめ・生成AIの言葉マップ', k: 2 }
    ];
    /* 広幅カードでは補足文を2行に分けて圧縮ゼロで収める */
    var cardsWideSub = [
      ['川渡りの打ち消し・', 'ゲームの跳ね返り'],
      ['3Dゲームの', 'リアルな光と影'],
      ['映画のおすすめ・', '生成AIの言葉マップ']
    ];
    var i;
    if (narrow) {
      /* 狭い画面は1行カードを3段（見出し＋補足を同じ行に並べる） */
      var rw = W * 0.88, rh = Math.min(H * 0.115, 30), rg = H * 0.014;
      var ry = Math.max(yb, A.top) + (A.bot - Math.max(yb, A.top)) * 0.30;
      for (i = 0; i < 3; i++) {
        var ca = a * vcsCue(p, 0.16 + i * 0.12, 0.40 + i * 0.12);
        if (ca <= 0.01) continue;
        ctx.save();
        ctx.globalAlpha = ca;
        ctx.strokeStyle = 'rgba(34,34,34,0.24)';
        ctx.lineWidth = Math.max(1, 1.1 * fx());
        roundRectPath(W * 0.06, ry + i * (rh + rg), rw, rh, Math.min(8, rh * 0.4));
        ctx.stroke();
        ctx.restore();
        vcsCardGlyph(cards[i].k, W * 0.06 + rh * 0.62, ry + i * (rh + rg) + rh * 0.5, rh * 0.30, ca);
        text(cards[i].t, W * 0.06 + rh * 1.05, ry + i * (rh + rg) + rh * 0.5, {
          size: Math.max(11, Math.min(vcsTS() - 1, rw * 0.075)), weight: 700,
          align: 'left', alpha: ca, maxWidth: rw * 0.56
        });
        text(cards[i].s, W * 0.06 + rw - as * 0.8, ry + i * (rh + rg) + rh * 0.5, {
          size: as, align: 'right', color: C.light, alpha: ca * 0.9, maxWidth: rw * 0.36
        });
      }
    } else {
      var cardTop = ay + H * 0.12;
      var gapX = W * 0.018;
      var cw2 = (W * 0.86 - gapX * 2) / 3;
      var ch2 = Math.min(H * 0.30, A.bot - cardTop);
      for (i = 0; i < 3; i++) {
        vcsCard(W * 0.07 + i * (cw2 + gapX), cardTop, cw2, ch2, cards[i].t, cardsWideSub[i], cards[i].k,
          a * vcsCue(p, 0.16 + i * 0.12, 0.40 + i * 0.12));
      }
    }

    vcsCaption(['分解・向きの近さ・意味の地図、ぜんぶ同じ道具'], a * vcsCue(p, 0.7, 0.95));
  }

  function vcs5Draw(a) {
    var p = S.vcs5P || 0;
    vcs5WrapDraw(a, p);
  }

  /* ================================================================== */
  /* 体験（vcs_boat / vcs_sun）の状態とプロンプト                         */
  /* ================================================================== */
  function vcsBoatPrompt() {
    var th = vcsBoatAngle();
    var vx = vcsBoatVx(th);
    return '船の向き ' + vcsNum(th, 0) + '° ／ 横ズレ ' + vcsNum(vx, 1) +
      (Math.abs(vx) <= 0.3 ? ' ／ まっすぐ到着' : '');
  }
  function vcsSunPrompt() {
    var d = vcsSunAngle();
    var b = vcsBright(d);
    return '太陽 ' + vcsNum(d, 0) + '° ／ 内積 cos ' + vcsFmt(b, 2) +
      ' ／ 明るさ ' + Math.round(b * 100) + '%';
  }

  function vcsPromptText() {
    var k = promptKind();
    if (k === 'vcs_boat') return vcsBoatPrompt();
    if (k === 'vcs_sun') return vcsSunPrompt();
    return '';
  }

  function vcsSyncReadout() {
    if (!readoutEl) return;
    if (typeof mode !== 'undefined' && mode !== 'waiting') return;
    var want = vcsPromptText();
    if (!want) return;
    if (readoutEl.textContent !== want) readoutEl.textContent = want;
  }

  var VCS_PROMPTS = {
    vcs_boat: {
      title: '船の向きを変えてみよう',
      hint: 'スライダー（または ← → キー）で船の向きを動かします。＋で上流側、−で下流側。川の横の力＋3と打ち消し合って、横ズレが0になる角度を探しましょう。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: '船の向き',
        min: -60, max: 60, step: 1,
        get: function () { return vcsBoatAngle(); },
        set: function (v) { vcsSetBoat(v); },
        format: function (v) { return String(Math.round(v)); },
        valueText: function () { return vcsBoatPrompt(); }
      },
      onShow: function () {
        if (nValue) nValue.textContent = vcsBoatAngle() + '°';
      },
      readout: function () { vcsSyncReadout(); }
    },
    vcs_sun: {
      title: '太陽を動かしてみよう',
      hint: 'スライダー（または ← → キー）で太陽の位置を動かします。面の正面と太陽の向きがそろうほど、内積が＋1に近づいて面が明るくなります。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: '太陽の位置',
        min: -80, max: 80, step: 1,
        get: function () { return vcsSunAngle(); },
        set: function (v) { vcsSetSun(v); },
        format: function (v) { return String(Math.round(v)); },
        valueText: function () { return vcsSunPrompt(); }
      },
      onShow: function () {
        if (nValue) nValue.textContent = vcsSunAngle() + '°';
      },
      readout: function () { vcsSyncReadout(); }
    }
  };

  /* ================================================================== */
  /* 13ステップ（確定台本 14-ベクトル.md と一字一句一致）                  */
  /* ================================================================== */
  var STEPS_VEC_STD = [
    /* ---- Scene 1：向きと大きさをセットにした「矢印」の発明 ---- */
    {
      id: 'vcs1-hook', unit: 'vec_std', scene: 1, dur: 10000, voiceAt: 0.25,
      speech: '流れのある川を、ボートで真向かいの桟橋へ渡りたいとしましょう。桟橋をまっすぐ向いて全力でこいだのに、気づくとずいぶん下流へ流されてしまいます。原因はシンプル。ボートの進む力と、川の水が押す力は、大きさと「向き」が違うからです。こんなふうに「大きさと向き」をセットで表した矢印を、数学では「ベクトル」と呼びます。',
      enter: function () { vcs1Enter(0); },
      tick: function (p, ms) { vcs1Tick(0, ms, p); }
    },
    {
      id: 'vcs1-add', unit: 'vec_std', scene: 1, dur: 10000, voiceAt: 0.25,
      speech: '二つの力が同時に働くとき、ボートが実際にどっちへ進むかは、矢印を「しりとり」のようにつなぐだけでわかります。ボートの矢印の先っぽに、川の流れの矢印をつなげてみる。すると、出発点から最後の先っぽまでを結んだ斜めの矢印が、ボートが本当に進むコースになるんです。どんなに複雑な力も、矢印をつなげば一発で合体できます。',
      enter: function () { vcs1Enter(1); },
      tick: function (p, ms) { vcs1Tick(1, ms, p); }
    },
    {
      id: 'vcs1-comp', unit: 'vec_std', scene: 1, dur: 11000, voiceAt: 0.25,
      speech: 'さらに便利なのが、矢印を「横向きにいくつ、縦向きにいくつ」と二つの数字に分けてしまうワザです。たとえば川の流れが「横へプラス三、縦はゼロ」、ボートが「横はゼロ、縦へプラス四」なら、合体した矢印は横どうし・縦どうしをそのまま足して「横三、縦四」。絵を描いて定規で測らなくても、ただの足し算と引き算だけで、コンピュータが矢印を自由自在に計算できるようになるんです。',
      enter: function () { vcs1Enter(2); },
      tick: function (p, ms) { vcs1Tick(2, ms, p); }
    },
    /* ---- Scene 2：横と縦に分けると、進路も「跳ね返り」も一発！ ---- */
    {
      id: 'vcs2-cancel', unit: 'vec_std', scene: 2, dur: 10500, voiceAt: 0.25,
      speech: 'では、さっきの川で真向かいの桟橋へまっすぐ渡るには、どうすればいいでしょう。答えは「横の合計をゼロにする」ことです。川が横へ「プラス三」押してくるなら、ボートを少し上流へ向けて、横向きに「マイナス三」の成分をつくってあげます。するとプラス三とマイナス三がちょうど打ち消し合って横ズレはゼロ！ボートは斜めを向いたまま、不思議なことに真向かいへまっすぐ進んでいくんです。',
      enter: function () { vcs2Enter(0); },
      tick: function (p, ms) { vcs2Tick(0, ms, p); }
    },
    {
      id: 'vcs2-play', unit: 'vec_std', scene: 2, dur: 8000, voiceAt: 0.25,
      interactive: true, interactiveKind: 'vcs_boat',
      speech: 'スライダーでボートの向きを変えてみましょう。ボートの横の力と川の流れがちょうど打ち消し合う角度を見つけると、横ズレがゼロになって、真向かいの桟橋へピタッと着きますよ。',
      enter: function () { vcs2Enter(1); },
      tick: function (p, ms) { vcs2Tick(1, ms, p); }
    },
    {
      id: 'vcs2-bounce', unit: 'vec_std', scene: 2, dur: 11000, voiceAt: 0.25,
      speech: '「横と縦に分ける」ワザは、ゲームのボールが壁で跳ね返る動きにもそのまま使われています。斜めに飛んでくるボールの矢印を、「壁に沿う向き」と「壁にぶつかる向き」の二つに分けます。そして壁に当たった瞬間、壁に沿う向きはそのままで、壁にぶつかる向きだけプラスとマイナスをひっくり返すんです。たった符号を一回変えるだけで、ブロック崩しもビリヤードも、どんな角度の壁でもリアルに跳ね返ります。',
      enter: function () { vcs2Enter(2); },
      tick: function (p, ms) { vcs2Tick(2, ms, p); }
    },
    /* ---- Scene 3：2本の矢印の「向きの近さ」が3Dゲームを照らす ---- */
    {
      id: 'vcs3-dot', unit: 'vec_std', scene: 3, dur: 10500, voiceAt: 0.25,
      speech: 'ベクトルには、足し算の他にもう一つ、世の中で大活躍する計算があります。それは「二本の矢印が、どれくらい同じ向きを向いているか」を一つの数字で表すワザ、「内積」です。二本がぴったり同じ向きなら「プラス一」、斜めなら「〇・七」くらい、ちょうど直角にすれ違うなら「ゼロ」、そして真逆を向いていれば「マイナス一」。このたった一つの数字が、3D ゲームの世界に命を吹き込みます。',
      enter: function () { vcs3Enter(0); },
      tick: function (p, ms) { vcs3Tick(0, ms, p); }
    },
    {
      id: 'vcs3-cg', unit: 'vec_std', scene: 3, dur: 12000, voiceAt: 0.25,
      speech: '3D ゲームのキャラクターや建物は、じつは細かい三角形の面を何万枚も張り合わせてできています。では、それぞれの面をどれくらい明るく塗れば立体らしく見えるでしょう。コンピュータは、一つひとつの面の「正面を向く矢印」と、「太陽へ向かう矢印」の内積を計算します。二つの矢印が同じ向きなら、光が真正面から当たっているのでピカッと明るく。直角や裏向きなら、光が当たらないので暗い影にするんです。その間であれば、少しだけ暗い光になります。',
      enter: function () { vcs3Enter(1); },
      tick: function (p, ms) { vcs3Tick(1, ms, p); }
    },
    {
      id: 'vcs3-play', unit: 'vec_std', scene: 3, dur: 8000, voiceAt: 0.25,
      interactive: true, interactiveKind: 'vcs_sun',
      speech: 'スライダーで太陽の位置を動かしてみてください。面の正面の矢印と太陽の矢印の向きがそろうほど、内積の数字が「一」に近づいて、面がパッと明るく輝くのがわかりますよ。',
      enter: function () { vcs3Enter(2); },
      tick: function (p, ms) { vcs3Tick(2, ms, p); }
    },
    /* ---- Scene 4：「好み」も「言葉」も矢印にすると、AIが考えられる ---- */
    {
      id: 'vcs4-rec', unit: 'vec_std', scene: 4, dur: 11000, voiceAt: 0.25,
      speech: '「向きの近さ」を比べる内積のワザは、光や力だけじゃなく、なんと「人の好み」まで計算できます。たとえば映画を、「アクションの激しさ」と「泣ける感動度」という二つの数字で表してみましょう。すると、一本の映画が一本の矢印になります。あなたが好きな映画の矢印と、向きがそっくりな――つまり内積が大きい矢印の映画を探せば、「これもきっと好きですよ！」とおすすめできるんです。',
      enter: function () { vcs4Enter(0); },
      tick: function (p, ms) { vcs4Tick(0, ms, p); }
    },
    {
      id: 'vcs4-word', unit: 'vec_std', scene: 4, dur: 12000, voiceAt: 0.25,
      speech: 'さっきは映画の特徴を「アクション」と「感動」の二つの数字で表しましたよね。ではもし、「生き物か」「大きいか」「可愛いか」といった特徴の項目を何百個、何千個にも増やしたらどうなるでしょう。映画だけでなく、世の中のあらゆる「言葉」まで、ぜんぶ数字が並んだ矢印に翻訳できるようになるんです。いま話題の生成 AI は、まさにこの方法で言葉を矢印にして覚えています。だから「犬」と「猫」のように特徴や意味が近い言葉は、似た向きの矢印になって近くに集まります。AI が文章の意味を理解できるのも、言葉をぜんぶ矢印にして「向きの近さ」を計算しているからなんです。',
      enter: function () { vcs4Enter(1); },
      tick: function (p, ms) { vcs4Tick(1, ms, p); }
    },
    {
      id: 'vcs4-rel', unit: 'vec_std', scene: 4, dur: 10500, voiceAt: 0.25,
      speech: 'さらに面白いことが起きます。言葉の矢印の世界では、向きと距離に「関係性のルール」まで自然に並ぶんです。たとえば「東京」から「日本」へ向かう矢印は、「パリ」から「フランス」へ向かう矢印とほぼ同じ向き・同じ長さになります。同じように「男」から「女」への変化の矢印を「王様」に足すと、ちゃんと「女王」の近くにたどり着きます。矢印の足し算が、言葉のひらめきまで生み出しているんです。',
      enter: function () { vcs4Enter(2); },
      tick: function (p, ms) { vcs4Tick(2, ms, p); }
    },
    /* ---- Scene 5：力・光・言葉まで――ぜんぶ「矢印」という共通語 ---- */
    {
      id: 'vcs5-wrap', unit: 'vec_std', scene: 5, dur: 10500, voiceAt: 0.25,
      speech: '川を渡る船やボールの跳ね返りは、矢印を横と縦に分けて足し引きする。3D ゲームのリアルな光の影は、面の矢印と太陽の矢印の向きを比べる。そして動画のおすすめや生成 AI は、好みや言葉まで矢印にして「近さ」を計算する。バラバラに見える最先端の技術が、たった一本の「矢印」という共通語でつながっているんです。',
      enter: function () { vcs5Enter(0); },
      tick: function (p, ms) { vcs5Tick(0, ms, p); }
    }
  ];

  /* ================================================================== */
  /* 高校数学メモ（シーンごとに平易なひとこと）                            */
  /* ================================================================== */
  var VCS_MATH_NOTES = {
    1: {
      title: '大きさと向きを持つ量',
      eqs: 'ベクトル v ＝（大きさ, 向き）\n船 (0, ＋4) ＋ 川 (＋3, 0) ＝ (＋3, ＋4)',
      body: '温度・重さは数字1つで表せますが、風・力・動きは「どっちへ」が必要です。大きさと向きをセットにしたものがベクトルで、矢印の先っぽに次の矢印をつなぐと足し算になります。'
    },
    2: {
      title: '成分に分けると足し引きだけ',
      eqs: 'v ＝ (x, y) ／ |v| ＝ √(x² ＋ y²)\n横：＋3 ＋ (−3) ＝ 0 ／ 縦：＋4 ＋ 0 ＝ ＋4',
      body: '矢印は「横にいくつ・縦にいくつ」の2つの数字に分けられます。横どうし・縦どうしを足せば合成でき、跳ね返りはぶつかる向きの符号を反転させるだけです。'
    },
    3: {
      title: '内積と向きの近さ',
      eqs: 'u · v ＝ |u||v| cos θ\n長さ1どうしなら u · v ＝ cos θ（同じ向き ＋1、直角 0、真逆 −1）',
      body: '向きがそろうほど大きく、直角で0になるのが内積です。CGの明るさは、面の正面の矢印と太陽の矢印の内積（cos）で決まります。'
    },
    4: {
      title: '好みと言葉もベクトル',
      eqs: '近さの度合い ＝ cos θ（コサイン類似度）\n「王様」−「男」＋「女」≒「女王」',
      body: '特徴を数字の並びにすれば、映画の好みも言葉も矢印になります。向きの近さでおすすめし、矢印の足し算で「東京→日本」と「パリ→フランス」のような関係まで扱えます。'
    },
    5: {
      title: '足す・比べる、2つの使い方',
      eqs: '足す：成分の足し引きで進路や跳ね返り\n比べる：内積で向きの近さ（光・好み・言葉）',
      body: '進路の補正も、光の明るさも、好みや言葉の意味も。矢印の足し算と向き比べが、ぜんぶの場面で共通の道具として働いています。'
    }
  };

  /* ================================================================== */
  /* ミッション（体験のお題）                                             */
  /* ================================================================== */
  var VCS_MISSION_GOALS = {
    vcs_boat: {
      goal: 'お題：船の向きを動かして、横ズレを0にして桟橋へまっすぐ着こう',
      clearText: 'クリア！川の＋3と船の−3が打ち消し合って、まっすぐ到着！',
      check: function () {
        return Math.abs(vcsBoatVx(vcsBoatAngle())) <= 0.3;
      }
    },
    vcs_sun: {
      goal: 'お題：太陽を動かして、面がいちばん明るくなる向きを探そう',
      clearText: 'クリア！面の正面と太陽の向きがそろって、明るさほぼ100%！',
      check: function () {
        return Math.abs(vcsSunAngle()) <= 3;
      }
    }
  };

  /* ================================================================== */
  /* 登録                                                                */
  /* ================================================================== */
  vcsResetAll();

  registerExternalUnit({
    key: 'vec_std',
    order: 13,
    hiddenCard: true,
    title: 'ベクトル — 「大きさと向き」の矢印で世界を動かす道具',
    short: 'ベクトル',
    sub: '— 矢印の足し算と向き比べで計算する',
    sceneTitles: {
      1: '向きと大きさをセットにした「矢印」の発明',
      2: '横と縦に分けると、進路も「跳ね返り」も一発！',
      3: '2つの矢印の「向きの近さ」が3Dゲームを照らす',
      4: '「好み」も「言葉」も矢印にすると、AIが考えられる',
      5: '力・光・言葉まで――ぜんぶ「矢印」という共通語'
    },
    total: 5,
    endTitle: 'ぜんぶ「矢印」という共通語',
    endText: '川を渡る船やボールの跳ね返りは横と縦に分けて足し引きする。3Dゲームの光の影は面と太陽の向きを比べる。そして映画のおすすめや生成AIは、好みや言葉まで矢印にして「近さ」を計算する。ぜんぶ、たった1本の矢印でつながっています。',
    canvasLabel: '紙に描いた手描き風のアニメーション。流れに押されるボート、矢印のしりとり、方眼の上の成分分解、＋3と−3の打ち消し、船の向きを変える体験、壁でのボールの跳ね返り、向きの近さを表す内積ゲージ、面の法線と太陽の矢印による明るさ、太陽を動かす体験、映画の好みの2軸マップ、言葉の多次元マップ、言葉の関係の足し算、まとめの3枚のカードを5つのシーンで表示します。',
    /* 厳密版（vec）の事例図鑑アイコンをそのまま使う。未登録なら null */
    exGlyph: function (a, b, c, d, e) {
      return UNITS.vec && UNITS.vec.exGlyph ? UNITS.vec.exGlyph(a, b, c, d, e) : null;
    },
    steps: STEPS_VEC_STD,
    audioMs: STD_AUDIO_MS,
    prompts: VCS_PROMPTS,
    mathNotes: VCS_MATH_NOTES,
    missionGoals: VCS_MISSION_GOALS,
    draw: function () {
      if (S.vcs1A > 0.01) vcs1Draw(S.vcs1A);
      if (S.vcs2A > 0.01) vcs2Draw(S.vcs2A);
      if (S.vcs3A > 0.01) vcs3Draw(S.vcs3A);
      if (S.vcs4A > 0.01) vcs4Draw(S.vcs4A);
      if (S.vcs5A > 0.01) vcs5Draw(S.vcs5A);
    },
    resetState: function () { vcsResetAll(); },
    resetStep: function (st) { vcsResetStep(st); },
    alphas: [
      ['vcs1A', 'vcs1AT'], ['vcs2A', 'vcs2AT'], ['vcs3A', 'vcs3AT'],
      ['vcs4A', 'vcs4AT'], ['vcs5A', 'vcs5AT']
    ]
  });
}());
