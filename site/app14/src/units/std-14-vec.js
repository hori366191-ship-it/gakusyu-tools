/* ================================================================== */
/* 単元14（標準版）「ベクトル — 「大きさと向き」の矢印で世界を動かす道具」 */
/*   src/units/std-14-vec.js                                           */
/*   厳密版 vec.js とは完全に分離したキー・状態・プロンプトを使う。      */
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
    'vcs1-def': 11400,
    'vcs1-add': 12920,
    'vcs1-bridge': 12810,
    'vcs2-boat': 9200,
    'vcs2-play': 7530,
    'vcs2-fly': 12020,
    'vcs3-dot': 9030,
    'vcs3-cg': 15200,
    'vcs3-play': 7540,
    'vcs4-rec': 14260,
    'vcs4-word': 18840,
    'vcs5-recap': 12250,
    'vcs5-close': 9410,
  };

  /* 各ステップの設計尺（tick の進み具合を ms から決める） */
  var T1_DUR = [10000, 9500, 7500];
  var T2_DUR = [9500, 7500, 9000];
  var T3_DUR = [9500, 9500, 7500];
  var T4_DUR = [9500, 9000];
  var T5_DUR = [9500, 7000];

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
  function vcsRight() { return W - (W < 620 ? 54 : 58); }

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

  /* 見出し（狭幅は「＝」の位置で2行に分ける） */
  function vcsHeading(txt, alpha, yTop) {
    var str = String(txt);
    var s = vcsTS();
    var y = yTop == null ? H * 0.055 : yTop;
    if (alpha <= 0.01) return y;
    var lines = [str], i;
    if (W < 560 && str.length > 15) {
      var ix = str.indexOf('＝');
      if (ix > 0 && ix < str.length - 1) {
        lines = [str.slice(0, ix + 1).trim(), str.slice(ix + 1).trim()];
      } else {
        /* 句読点があればそこで、無ければ中央で2行に分ける */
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

  /* 上部の式・数値（1行目は数値サイズ、2行目以降は注記サイズ） */
  function vcsTopStrip(lines, alpha, yTop) {
    if (alpha <= 0.01) return;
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
  }

  /* 下部キャプション */
  function vcsCaption(lines, alpha, color) {
    if (alpha <= 0.01) return;
    var s = vcsAs();
    var y = H * (W < 620 ? 0.928 : 0.918) - (lines.length - 1) * s * 1.45;
    for (var i = 0; i < lines.length; i++) {
      text(lines[i], W / 2, y + i * s * 1.45, {
        size: s, alpha: alpha, color: color || C.ink, maxWidth: W * 0.94
      });
    }
  }

  /* 小さな角丸チップ（数字ひとつで表せる量など） */
  function vcsChip(label, x, y, alpha, color) {
    if (alpha <= 0.01) return;
    var s = vcsAs();
    var w = Math.min(W * 0.80, Math.max(62, label.length * s * 1.02 + 24));
    var h = Math.max(24, s * 2.1);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color || 'rgba(34,34,34,0.28)';
    ctx.lineWidth = Math.max(1, 1.1 * fx());
    roundRectPath(x - w / 2, y - h / 2, w, h, Math.min(9, h / 2));
    ctx.stroke();
    ctx.restore();
    text(label, x, y, { size: s, alpha: alpha, maxWidth: w - 12 });
  }

  /* 川の水面（岸の線＋波線） */
  function vcsWaterBand(yTop, yBot, a, seed) {
    var i, k, y, pts, uu;
    for (i = 0; i < 3; i++) {
      y = lerp(yTop, yBot, (i + 0.7) / 3.3);
      pts = [];
      for (k = 0; k <= 40; k++) {
        uu = k / 40;
        pts.push([lerp(W * 0.05, W * 0.95, uu), y + Math.sin(uu * 7 + i * 1.9) * H * 0.007]);
      }
      inkPts(pts, { color: C.light, width: 1, jitter: 0.15, seed: (seed || 850) + i, alpha: a * 0.38 });
    }
    inkPts([[W * 0.05, yTop], [W * 0.95, yTop]], {
      color: C.ink, width: vcsLW(), jitter: 0.25, seed: (seed || 850) + 10, alpha: a * 0.72
    });
    inkPts([[W * 0.05, yBot], [W * 0.95, yBot]], {
      color: C.ink, width: vcsLW(), jitter: 0.25, seed: (seed || 850) + 11, alpha: a * 0.72
    });
  }

  /* 向きのそろい具合ゲージ（0〜1） */
  function vcsGauge(x0, y, w, val, alpha, label) {
    if (alpha <= 0.01 || w <= 20) return;
    var as = vcsAs(), ns = vcsNs();
    text(label, x0, y - as * 2.4, {
      size: as, align: 'left', alpha: alpha * 0.9, maxWidth: w * 1.2
    });
    inkPts([[x0, y], [x0 + w, y]], {
      color: C.light, width: 1.2, jitter: 0.1, seed: 910, alpha: alpha * 0.55
    });
    if (val > 0.004) {
      inkPts([[x0, y], [x0 + w * val, y]], {
        color: C.verm, width: Math.max(4, 5 * fx()), jitter: 0.08, seed: 911, alpha: alpha * 0.9
      });
    }
    var nx = clamp(x0 + w * val, x0 + as * 0.9, x0 + w - as * 0.9);
    text(vcsFmt(val, 2), nx, y - as * 1.2, {
      size: ns, color: C.verm, weight: 700, alpha: alpha, maxWidth: w * 0.4
    });
    text('0', x0, y + as * 1.5, { size: as, color: C.light, alpha: alpha, maxWidth: w * 0.2 });
    text('1', x0 + w, y + as * 1.5, { size: as, color: C.light, alpha: alpha, maxWidth: w * 0.2 });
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
    S.vcsSun = 60;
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
  /* Scene 1：ベクトルってざっくり何？                                    */
  /* ================================================================== */
  function vcs1Enter(step) {
    vcsEnter(1);
    vcs1Reset();
    S.vcs1Step = step;
    S.vcs1P = 0;
  }
  function vcs1Tick(step, ms) {
    S.vcs1Step = step;
    S.vcs1P = clamp(ms / (T1_DUR[step] || 9500), 0, 1);
  }

  function vcs1DefDraw(a, p) {
    var narrow = W < 620;
    var as = vcsAs(), ns = vcsNs();
    vcsHeading('ベクトル ＝ 大きさと向きを持つ矢印の道具', a * 0.95, H * 0.055);
    var rNum = vcsCue(p, 0.02, 0.26);
    var rArr = vcsCue(p, 0.24, 0.56);
    var rLbl = vcsCue(p, 0.50, 0.76);

    if (narrow) {
      text('温度・重さ → 数字ひとつ', W / 2, H * 0.185, {
        size: as, alpha: a * rNum, color: C.light, maxWidth: W * 0.92
      });
      vcsChip('気温 23 ℃', W * 0.29, H * 0.255, a * rNum);
      vcsChip('重さ 5 kg', W * 0.71, H * 0.255, a * rNum);
      text('風・力・動き → 大きさ＋向き', W / 2, H * 0.36, {
        size: as, alpha: a * rArr, color: C.light, maxWidth: W * 0.92
      });

      var ox2 = W * 0.24, oy2 = H * 0.66;
      var L2 = Math.min(W * 0.50, H * 0.20);
      var ang2 = 32 * VCS_DEG;
      var ex2 = ox2 + Math.cos(ang2) * L2 * rArr;
      var ey2 = oy2 - Math.sin(ang2) * L2 * rArr;
      vcsArrow(ox2, oy2, ex2, ey2, C.ink, vcsAW(), a);
      vcsDot(ox2, oy2, Math.max(2.4, 3 * fx()), C.ink, a);
      if (rLbl > 0.01) {
        text('大きさ 5.0', (ox2 + ex2) / 2 + as * 1.6, (oy2 + ey2) / 2 - as * 1.6, {
          size: ns, color: C.indigo, alpha: a * rLbl, weight: 700, maxWidth: W * 0.42
        });
        vcsArc(ox2, oy2, Math.max(14, L2 * 0.30), 0, -ang2, C.verm, a * rLbl, vcsLW());
        text('向き 32°', ox2 + L2 * 0.44, oy2 - as * 1.4, {
          size: as, color: C.verm, alpha: a * rLbl, weight: 700, maxWidth: W * 0.3
        });
      }
      vcsCaption(['数字ひとつでは、', '「どっちへ」が伝わらない'], a * vcsCue(p, 0.70, 0.95));
      return;
    }

    /* 左：数字ひとつで表せる量 */
    text('温度・重さ → 数字ひとつ', W * 0.26, H * 0.22, {
      size: as, align: 'left', alpha: a * rNum, color: C.light, maxWidth: W * 0.36
    });
    vcsChip('気温 23 ℃', W * 0.26, H * 0.335, a * rNum);
    vcsChip('重さ 5 kg', W * 0.26, H * 0.455, a * rNum);

    /* 右：向きまでセットの矢印 */
    text('風・力・動き → 大きさ＋向き', W * 0.56, H * 0.22, {
      size: as, align: 'left', alpha: a * rArr, color: C.light, maxWidth: W * 0.38
    });
    var ox = W * 0.60, oy = H * 0.74;
    var L = Math.min(W * 0.28, H * 0.36);
    var ang = 35 * VCS_DEG;
    var ex = ox + Math.cos(ang) * L * rArr;
    var ey = oy - Math.sin(ang) * L * rArr;
    vcsArrow(ox, oy, ex, ey, C.ink, vcsAW(), a);
    vcsDot(ox, oy, Math.max(2.6, 3.2 * fx()), C.ink, a);
    if (rLbl > 0.01) {
      text('大きさ 5.0', (ox + ex) / 2 - as * 0.4, (oy + ey) / 2 - as * 2.2, {
        size: ns, color: C.indigo, alpha: a * rLbl, weight: 700, maxWidth: W * 0.3
      });
      vcsArc(ox, oy, Math.max(16, L * 0.28), 0, -ang, C.verm, a * rLbl, vcsLW());
      text('向き 35°', ox + L * 0.40, oy - as * 1.6, {
        size: as, color: C.verm, alpha: a * rLbl, weight: 700, maxWidth: W * 0.3
      });
    }

    text('同じ「5」でも、向きがあると動きや力になる', W / 2, H * 0.925, {
      size: as, alpha: a * vcsCue(p, 0.72, 0.96) * 0.92, maxWidth: W * 0.92
    });
  }

  function vcs1AddDraw(a, p) {
    var narrow = W < 620;
    var as = vcsAs(), ns = vcsNs();
    var f = fx();
    vcsHeading('矢印をつなぐと、動きが合体する', a * 0.95, H * 0.055);

    var u = Math.min(W * (narrow ? 0.055 : 0.050), H * (narrow ? 0.082 : 0.088));
    var ox = W * (narrow ? 0.34 : 0.34);
    var oy = H * (narrow ? 0.80 : 0.80);
    var bankY = oy - 4 * u;

    var rBoat = vcsCue(p, 0.05, 0.34);
    var rCur = vcsCue(p, 0.30, 0.55);
    var rRes = vcsCue(p, 0.54, 0.84);
    var rLab = vcsCue(p, 0.46, 0.72);

    vcsWaterBand(bankY, oy, a, 860);

    var bx = ox, by = oy - 4 * u * rBoat;
    var cxEnd = ox + 3 * u;
    var rxEnd = ox + 3 * u * rRes, ryEnd = oy - 4 * u;

    /* 平行四辺形（破線） */
    if (rRes > 0.01) {
      inkPts([[ox + 3 * u * rRes, oy], [ox + 3 * u * rRes, oy - 4 * u], [rxEnd, ryEnd]], {
        color: C.light, width: 1, jitter: 0.18, seed: 870, alpha: a * rRes * 0.8, dash: [4, 4]
      });
    }
    /* 船の矢印（藍） */
    vcsArrow(ox, oy, bx, by, C.indigo, vcsAW(), a);
    /* 川の流れ（薄墨） */
    vcsArrow(ox, oy, ox + 3 * u * rCur, oy, C.light, vcsAW(), a);
    /* 合成（朱） */
    if (rRes > 0.01) {
      vcsArrow(ox, oy, rxEnd, ryEnd, C.verm, vcsAW() * 1.15, a);
      vcsDot(rxEnd, ryEnd, Math.max(2.8, 3.4 * f), C.verm, a * rRes);
    }

    if (rLab > 0.01) {
      text('船 4.0', ox - as * 0.7, oy - 2 * u, {
        size: ns, align: 'right', color: C.indigo, alpha: a * rLab, weight: 700, maxWidth: W * 0.26
      });
      text('川 3.0', ox + 1.5 * u, oy + as * 1.4, {
        size: ns, color: C.light, alpha: a * rLab, weight: 700, maxWidth: W * 0.26
      });
      text('合成 5.0', rxEnd + as * 0.7, ryEnd + as * 1.2, {
        size: ns, align: 'left', color: C.verm, alpha: a * rLab, weight: 700, maxWidth: W * 0.34
      });
    }

    vcsTopStrip(['船の矢印 ＋ 川の矢印 ＝ 実際に進む矢印'], a * vcsCue(p, 0.30, 0.62),
      Math.max(vcsTS() * 2.4, H * 0.165));
    if (!narrow) {
      text('まっすぐ漕いでも、流れのぶん斜めに流される', W / 2, H * 0.928, {
        size: as, alpha: a * 0.9, maxWidth: W * 0.92
      });
    }
  }

  function vcs1BridgeDraw(a, p) {
    var narrow = W < 620;
    var as = vcsAs(), ns = vcsNs();
    var f = fx();
    var hb = vcsHeading('つなぐと合体、向きを比べると近さが分かる', a * 0.95, H * 0.055);

    var la = a * vcsCue(p, 0.04, 0.40);
    var ra = a * vcsCue(p, 0.38, 0.78);

    /* 左：2本の矢印を頭とおしりでつなぐ */
    var lx0, ly0, lx1, ly1;
    if (narrow) {
      lx0 = W * 0.10; lx1 = W * 0.90; ly0 = H * 0.27; ly1 = H * 0.52;
    } else {
      lx0 = W * 0.08; lx1 = W * 0.44; ly0 = Math.max(hb + H * 0.05, H * 0.28); ly1 = H * 0.74;
    }
    if (la > 0.01) {
      var u = Math.min((lx1 - lx0) * 0.34, (ly1 - ly0) * 0.62);
      var A = [lx0 + u * 0.4, ly1 - u * 0.4];
      var B = [A[0] + u, A[1]];
      var Cc = [B[0], B[1] - u];
      vcsArrow(A[0], A[1], B[0], B[1], C.indigo, vcsAW(), la);
      vcsArrow(B[0], B[1], Cc[0], Cc[1], C.indigo, vcsAW(), la);
      vcsArrow(A[0], A[1], Cc[0], Cc[1], C.verm, vcsAW() * 1.15, la);
      vcsDot(A[0], A[1], Math.max(2.4, 3 * f), C.ink, la);
      text('①', (A[0] + B[0]) / 2, A[1] + as * 1.4, {
        size: as, color: C.indigo, alpha: la, maxWidth: W * 0.14
      });
      text('②', B[0] + as * 0.9, (B[1] + Cc[1]) / 2, {
        size: as, align: 'left', color: C.indigo, alpha: la, maxWidth: W * 0.14
      });
      text('①＋②', (A[0] + Cc[0]) / 2 - as * 1.5, (A[1] + Cc[1]) / 2, {
        size: ns, align: 'right', color: C.verm, alpha: la, weight: 700, maxWidth: W * 0.3
      });
      text('つなぐ → 動きが合体', lx0, ly1 + as * 2.2, {
        size: ns, align: 'left', color: C.ink, alpha: la, weight: 700, maxWidth: lx1 - lx0
      });
    }

    /* 右：同じ点から出た2本の矢印の向きを比べる */
    var rx0, ry0, rx1, ry1;
    if (narrow) {
      rx0 = W * 0.12; rx1 = W * 0.88; ry0 = H * 0.58; ry1 = H * 0.82;
    } else {
      rx0 = W * 0.54; rx1 = W * 0.94; ry0 = Math.max(hb + H * 0.05, H * 0.28); ry1 = H * 0.74;
    }
    if (ra > 0.01) {
      var ox = rx0 + (rx1 - rx0) * 0.12;
      var oy = ry1 - (ry1 - ry0) * 0.12;
      var R = Math.min((rx1 - rx0) * 0.7, (ry1 - ry0) * 0.74);
      var a1 = 18 * VCS_DEG, a2 = 52 * VCS_DEG;
      vcsArrow(ox, oy, ox + Math.cos(a1) * R, oy - Math.sin(a1) * R, C.indigo, vcsAW(), ra);
      vcsArrow(ox, oy, ox + Math.cos(a2) * R, oy - Math.sin(a2) * R, C.verm, vcsAW(), ra);
      vcsArc(ox, oy, Math.max(16, R * 0.34), -a2, -a1, C.ink, ra * 0.9, vcsLW());
      text('向きの差 ' + Math.round((a2 - a1) / VCS_DEG) + '°', ox + R * 0.42, oy - R * 0.62, {
        size: as, color: C.ink, alpha: ra, weight: 700, maxWidth: W * 0.34
      });
      text('近さ ' + vcsFmt(Math.cos(a2 - a1), 2), ox + R * 0.42, oy - R * 0.62 - as * 1.6, {
        size: ns, color: C.verm, alpha: ra, weight: 700, maxWidth: W * 0.34
      });
      text('向きを比べる → 近さが分かる', rx0, ry1 + as * 2.2, {
        size: ns, align: 'left', color: C.ink, alpha: ra, weight: 700, maxWidth: rx1 - rx0
      });
    }
    if (!narrow) {
      vcsCaption(['動きは「足し算」、意味の近さは「向きの比べっこ」'], a * vcsCue(p, 0.5, 0.9) * 0.92);
    }
  }

  function vcs1Draw(a) {
    if (a <= 0.01) return;
    var step = S.vcs1Step | 0;
    var p = S.vcs1P || 0;
    if (step === 0) vcs1DefDraw(a, p);
    else if (step === 1) vcs1AddDraw(a, p);
    else vcs1BridgeDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 2：風に負けずまっすぐ進む                                      */
  /* ================================================================== */
  function vcs2Enter(step) {
    vcsEnter(2);
    vcs2Reset();
    S.vcs2Step = step;
    S.vcs2P = 0;
  }
  function vcs2Tick(step, ms) {
    S.vcs2Step = step;
    S.vcs2P = clamp(ms / (T2_DUR[step] || 8000), 0, 1);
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
  function vcsBoatVx(deg) {
    return VCS_RIVER_SPEED - VCS_BOAT_SPEED * Math.sin(deg * VCS_DEG);
  }

  function vcsBoatGeo() {
    var narrow = W < 620;
    var bot = H * (narrow ? 0.80 : 0.81);
    var rs = 0;
    if (typeof sliderReserve === 'function') {
      try { rs = Math.max(0, sliderReserve() || 0); } catch (e) { rs = 0; }
    }
    if (rs > 0) bot = Math.min(bot, H - rs - H * 0.045);
    var u = Math.min(W * (narrow ? 0.055 : 0.048), H * (narrow ? 0.072 : 0.076));
    return {
      narrow: narrow, u: u, oy: bot,
      ox: W * (narrow ? 0.34 : 0.36),
      bankY: bot - 4.0 * u
    };
  }

  function vcsBoatScene(a, p, deg, isPlay) {
    var g = vcsBoatGeo();
    var as = vcsAs(), ns = vcsNs(), f = fx();
    var u = g.u, ox = g.ox, oy = g.oy;
    var rad = deg * VCS_DEG;
    var bx = ox - Math.sin(rad) * VCS_BOAT_SPEED * u;
    var by = oy - Math.cos(rad) * VCS_BOAT_SPEED * u;
    var rx = bx + VCS_RIVER_SPEED * u, ry = by;
    var vx = vcsBoatVx(deg);
    var ok = Math.abs(vx) <= 0.3;

    var rBoat = isPlay ? 1 : vcsCue(p, 0.05, 0.34);
    var rCur = isPlay ? 1 : vcsCue(p, 0.26, 0.52);
    var rRes = isPlay ? 1 : vcsCue(p, 0.48, 0.78);
    var rLab = isPlay ? 1 : vcsCue(p, 0.40, 0.68);

    vcsWaterBand(g.bankY, oy, a, 880);

    /* 桟橋（真向かい） */
    inkPts([[ox, g.bankY - H * 0.030], [ox, g.bankY]], {
      color: C.ink, width: Math.max(2, 2.6 * f), jitter: 0.18, seed: 890, alpha: a * 0.9
    });
    inkPts([[ox - W * 0.020, g.bankY - H * 0.030], [ox + W * 0.020, g.bankY - H * 0.030]], {
      color: C.ink, width: Math.max(2, 2.6 * f), jitter: 0.18, seed: 891, alpha: a * 0.9
    });
    text('桟橋', clamp(ox + W * 0.030, W * 0.1, W * 0.9), g.bankY - H * 0.048, {
      size: as, align: 'left', alpha: a * 0.9, maxWidth: W * 0.2
    });

    /* 平行四辺形（破線） */
    if (rRes > 0.01) {
      inkPts([[ox, oy], [ox + VCS_RIVER_SPEED * u, oy], [rx, ry], [bx, by]], {
        color: C.light, width: 1, jitter: 0.18, seed: 892, alpha: a * rRes * 0.62, dash: [4, 4]
      });
    }

    /* 船の推進力（藍） */
    vcsArrow(ox, oy, lerp(ox, bx, rBoat), lerp(oy, by, rBoat), C.indigo, vcsAW(), a);
    /* 川の流れ（薄墨） */
    vcsArrow(ox, oy, ox + VCS_RIVER_SPEED * u * rCur, oy, C.light, vcsAW(), a);
    /* 合成（朱） */
    if (rRes > 0.01) {
      vcsArrow(ox, oy, lerp(ox, rx, rRes), lerp(oy, ry, rRes), C.verm, vcsAW() * 1.2, a);
    }

    /* 船首角 */
    vcsArc(ox, oy, Math.max(15, u * 0.8), 0, -rad, C.indigo, a * rLab * 0.95, vcsLW());
    if (rLab > 0.01) {
      text('θ = ' + deg + '°', ox + Math.cos(rad * 0.5) * u * 1.5,
        oy - Math.sin(rad * 0.5) * u * 1.5 - as * 0.4, {
          size: ns, color: C.indigo, alpha: a * rLab, weight: 700, maxWidth: W * 0.24
        });
    }

    /* 船の形（船首方向を向いた小さな三角） */
    var hx = ox - Math.sin(rad) * VCS_BOAT_SPEED * u * 0.42;
    var hy = oy - Math.cos(rad) * VCS_BOAT_SPEED * u * 0.42;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = C.indigo;
    ctx.lineWidth = Math.max(1.5, 1.9 * f);
    ctx.beginPath();
    ctx.moveTo(hx + Math.cos(rad + Math.PI * 0.62) * as * 0.9, hy + Math.sin(rad + Math.PI * 0.62) * as * 0.9);
    ctx.lineTo(hx - Math.sin(rad) * as * 1.5, hy - Math.cos(rad) * as * 1.5);
    ctx.lineTo(hx + Math.cos(rad - Math.PI * 0.62) * as * 0.9, hy + Math.sin(rad - Math.PI * 0.62) * as * 0.9);
    ctx.stroke();
    ctx.restore();

    /* 横ズレのめやす（岸ぎわ） */
    var markY = g.bankY + H * 0.014;
    inkPts([[ox, markY], [rx, markY]], {
      color: ok ? C.verm : C.light, width: Math.max(1.2, 1.5 * f),
      jitter: 0.14, seed: 893, alpha: a * 0.9, dash: [5, 4]
    });
    text((vx >= 0 ? '+' : '−') + vcsFmt(Math.abs(vx), 1), (ox + rx) / 2, markY + as * 1.1, {
      size: ns, color: ok ? C.verm : C.light, alpha: a, weight: 700, maxWidth: W * 0.3
    });

    if (ok) {
      text('まっすぐ桟橋へ！', W / 2, H * (g.narrow ? 0.30 : 0.225), {
        size: vcsTS(), color: C.verm, alpha: a * 0.95, weight: 700, maxWidth: W * 0.9
      });
    }

    vcsHeading(isPlay ? '船の向きを変えて、真向かいを指そう'
      : '川の流れを打ち消す向きに漕ぐ', a * 0.95, H * 0.055);

    if (isPlay) {
      vcsTopStrip([
        '船の向き ' + deg + '°（＋で上流） ／ 横ズレ ' +
          (vx >= 0 ? '+' : '−') + vcsFmt(Math.abs(vx), 1),
        ok ? '川の流れと打ち消し合って、まっすぐ到着！'
          : '横ズレが 0 に近づく向きを探そう'
      ], a, Math.max(vcsTS() * 2.4, H * 0.16));
    } else {
      vcsTopStrip([
        '川の流れ 右へ +3.0 m/s ／ 船の速さ 5.0 m/s ／ 向き ' + deg + '°',
        '横：船の −3.0 ＋ 川の +3.0 ＝ 0 ／ 縦の +4.0 だけが残る'
      ], a, Math.max(vcsTS() * 2.4, H * 0.16));
      if (!g.narrow) {
        vcsCaption(['船の速さは 5.0 のまま。向きだけで進路を決めている'], a * 0.9);
      }
    }
  }

  function vcs2BoatDraw(a, p) {
    vcsBoatScene(a, p, 37, false);
  }

  function vcs2PlayDraw(a, p) {
    vcsBoatScene(a, p, vcsBoatAngle(), true);
  }

  function vcs2FlyDraw(a, p) {
    var narrow = W < 620;
    var as = vcsAs(), ns = vcsNs(), f = fx();
    vcsHeading('風を打ち消す向きに、推力を出す', a * 0.95, H * 0.055);

    var cx = W * 0.5;
    var cy = H * (narrow ? 0.56 : 0.55);
    var L = Math.min(W * (narrow ? 0.24 : 0.17), H * (narrow ? 0.16 : 0.22));
    var rWind = vcsCue(p, 0.10, 0.42);
    var rThrust = vcsCue(p, 0.42, 0.76);
    var rStill = vcsCue(p, 0.76, 0.96);

    /* 止まる位置の目安（縦の破線） */
    inkPts([[cx, cy - L * 1.15], [cx, cy + L * 1.15]], {
      color: C.light, width: 1, jitter: 0.1, seed: 894, alpha: a * 0.45, dash: [5, 5]
    });

    /* 風（朱・右向き） */
    vcsArrow(cx, cy, cx + L * rWind, cy, C.verm, vcsAW(), a);
    /* 打ち消し（藍・左向き） */
    vcsArrow(cx, cy, cx - L * rThrust, cy, C.indigo, vcsAW(), a);
    /* 同じ長さの目印 */
    if (rWind > 0.9 && rThrust > 0.9) {
      inkPts([[cx + L, cy - as * 0.9], [cx + L, cy + as * 0.9]], {
        color: C.verm, width: 1, jitter: 0.08, seed: 895, alpha: a * 0.7
      });
      inkPts([[cx - L, cy - as * 0.9], [cx - L, cy + as * 0.9]], {
        color: C.indigo, width: 1, jitter: 0.08, seed: 896, alpha: a * 0.7
      });
    }

    /* ドローン本体 */
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = Math.max(1.5, 1.9 * f);
    ctx.beginPath();
    ctx.moveTo(cx - as * 1.5, cy - as * 0.4);
    ctx.lineTo(cx + as * 1.5, cy - as * 0.4);
    ctx.moveTo(cx, cy - as * 1.2);
    ctx.lineTo(cx, cy + as * 0.4);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx - as * 1.4, cy - as * 1.0, Math.max(3.2, 4 * f), 0, VCS_TAU);
    ctx.arc(cx + as * 1.4, cy - as * 1.0, Math.max(3.2, 4 * f), 0, VCS_TAU);
    ctx.stroke();
    ctx.restore();

    /* 揚力と重力（上下） */
    vcsArrow(cx + as * 2.6, cy, cx + as * 2.6, cy - H * 0.09, C.light, vcsLW(), a * 0.7);
    vcsArrow(cx + as * 2.6, cy, cx + as * 2.6, cy + H * 0.09, C.light, vcsLW(), a * 0.7);

    if (rWind > 0.02) {
      text('風 +' + VCS_BOAT_SPEED, cx + L * 0.5, cy - as * 1.6, {
        size: ns, color: C.verm, alpha: a * rWind, weight: 700, maxWidth: W * 0.3
      });
    }
    if (rThrust > 0.02) {
      text('打ち消し −' + VCS_BOAT_SPEED, cx - L * 0.5, cy - as * 1.6, {
        size: ns, color: C.indigo, alpha: a * rThrust, weight: 700, maxWidth: W * 0.3
      });
    }
    if (rStill > 0.01) {
      text('横の合力 0 → その場でホバリング', W / 2, H * (narrow ? 0.80 : 0.79), {
        size: vcsTS(), color: C.ink, alpha: a * rStill, weight: 700, maxWidth: W * 0.92
      });
    }
    if (!narrow) {
      vcsCaption(['自動操縦も、風の矢印を打ち消す向きを毎秒計算している'], a * 0.9);
    }
  }

  function vcs2Draw(a) {
    if (a <= 0.01) return;
    var step = S.vcs2Step | 0;
    var p = S.vcs2P || 0;
    if (step === 0) vcs2BoatDraw(a, p);
    else if (step === 1) vcs2PlayDraw(a, p);
    else vcs2FlyDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 3：向きのそろい具合で、3Dゲームの光を描く                      */
  /* ================================================================== */
  function vcs3Enter(step) {
    vcsEnter(3);
    vcs3Reset();
    S.vcs3Step = step;
    S.vcs3P = 0;
  }
  function vcs3Tick(step, ms) {
    S.vcs3Step = step;
    S.vcs3P = clamp(ms / (T3_DUR[step] || 9000), 0, 1);
  }

  function vcsSunAngle() {
    var v = S.vcsSun;
    if (v == null) v = 60;
    return clamp(Math.round(v), -80, 80);
  }
  function vcsSetSun(v) {
    S.vcsSun = clamp(Math.round(v), -80, 80);
    if (nValue) nValue.textContent = S.vcsSun + '°';
    vcsSyncReadout();
  }
  function vcsBright(deg) { return Math.max(0, Math.cos(deg * VCS_DEG)); }

  function vcs3DotDraw(a, p) {
    var narrow = W < 620;
    var as = vcsAs(), ns = vcsNs(), f = fx();
    var cx = W * (narrow ? 0.30 : 0.26);
    var cy = H * (narrow ? 0.50 : 0.56);
    var R = Math.min(W * (narrow ? 0.19 : 0.14), H * 0.23);
    var th = 90 * easeInOutCubic(vcsCue(p, 0.05, 0.85));
    var base = 16 * VCS_DEG;
    var r2 = (16 + th) * VCS_DEG;
    var cs = Math.cos(th * VCS_DEG);
    var ax = cx + Math.cos(base) * R, ay = cy - Math.sin(base) * R;
    var bx = cx + Math.cos(r2) * R, by = cy - Math.sin(r2) * R;
    var ap = vcsCue(p, 0.02, 0.16);

    vcsArrow(cx, cy, lerp(cx, ax, ap), lerp(cy, ay, ap), C.indigo, vcsAW(), a);
    vcsArrow(cx, cy, lerp(cx, bx, ap), lerp(cy, by, ap), C.verm, vcsAW(), a);
    vcsDot(cx, cy, Math.max(2.2, 2.8 * f), C.ink, a);
    if (ap > 0.2) {
      vcsArc(cx, cy, Math.max(18, R * 0.36), -base, -r2, C.verm,
        a * clamp((ap - 0.2) * 2, 0, 1), vcsLW());
      text(vcsFmt(th, 0) + '°', cx + Math.cos((base + r2) * 0.5) * R * 0.56,
        cy - Math.sin((base + r2) * 0.5) * R * 0.56, {
          size: ns, color: C.verm, alpha: a * ap, weight: 700, maxWidth: W * 0.2
        });
    }
    text('矢印1', cx + Math.cos(base) * R + as * 1.1, cy - Math.sin(base) * R - as * 0.4, {
      size: as, color: C.indigo, alpha: a, weight: 700, maxWidth: W * 0.2
    });
    text('矢印2', cx + Math.cos(r2) * R + as * 1.1, cy - Math.sin(r2) * R - as * 0.4, {
      size: as, color: C.verm, alpha: a, weight: 700, maxWidth: W * 0.2
    });

    if (narrow) {
      vcsGauge(W * 0.14, H * 0.79, W * 0.72, cs, a, '向きのそろい具合（同じ向き1／直角0）');
    } else {
      vcsGauge(W * 0.58, H * 0.54, Math.min(W * 0.30, vcsRight() - W * 0.58), cs, a,
        '向きのそろい具合（同じ向き1／直角0）');
    }

    vcsHeading('向きがそろうほど大きく、直角でゼロ', a * 0.95, H * 0.055);
    if (!narrow) {
      vcsCaption(['この「そろい具合」を一つの数字にするのが内積'], a * 0.9);
    }
  }

  function vcsSunScene(a, sunDeg, isPlay, p) {
    var narrow = W < 620;
    var as = vcsAs(), ns = vcsNs(), f = fx();
    var gy = H * (narrow ? 0.64 : 0.66);
    var cx = W * (narrow ? 0.44 : 0.40);
    var bw = Math.min(W * (narrow ? 0.30 : 0.20), H * 0.28);
    var sh = bw * 0.28;
    var bright = vcsBright(sunDeg);
    var i;

    /* 面（台） */
    var face = [
      [cx - bw, gy], [cx + bw, gy],
      [cx + bw * 0.66, gy - sh], [cx - bw * 0.66, gy - sh]
    ];
    if (bright > 0.01) {
      ctx.save();
      ctx.globalAlpha = a * (0.04 + 0.28 * bright);
      ctx.fillStyle = C.verm;
      ctx.beginPath();
      ctx.moveTo(face[0][0], face[0][1]);
      for (i = 1; i < 4; i++) ctx.lineTo(face[i][0], face[i][1]);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    hatchPoly(face, { alpha: a * 0.4, stroke: C.ink, width: vcsLW(), seed: 900 });

    var ccy = gy - sh * 0.5;
    var nl = Math.min(H * 0.19, bw * 0.82);
    /* 面の向き n（藍・真上） */
    vcsArrow(cx, ccy, cx, ccy - nl, C.indigo, vcsAW(), a);
    text(narrow ? '面の向き n' : '面の向き n（真上）', cx - as * 0.7, ccy - nl - as * 0.9, {
      size: as, align: 'right', color: C.indigo, alpha: a, maxWidth: W * 0.32
    });

    /* 太陽（朱・法線から sunDeg だけ傾いた向き） */
    var L = Math.min(H * 0.26, W * 0.24);
    var srad = -Math.PI / 2 + sunDeg * VCS_DEG;
    var lx = cx + Math.cos(srad) * L;
    var ly = ccy + Math.sin(srad) * L;
    vcsArrow(cx, ccy, lx, ly, C.verm, vcsAW(), a * 0.95);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = C.verm;
    ctx.beginPath();
    ctx.arc(lx, ly, Math.max(4, 5 * f), 0, VCS_TAU);
    ctx.fill();
    ctx.restore();
    for (i = 0; i < 8; i++) {
      var aa = i / 8 * VCS_TAU;
      inkPts([[lx + Math.cos(aa) * Math.max(7, 9 * f), ly + Math.sin(aa) * Math.max(7, 9 * f)],
        [lx + Math.cos(aa) * Math.max(10, 12.5 * f), ly + Math.sin(aa) * Math.max(10, 12.5 * f)]], {
          color: C.verm, width: 1.3, jitter: 0.1, seed: 905 + i, alpha: a * 0.8
        });
    }
    text('太陽へ l', clamp(lx + (sunDeg >= 0 ? as * 2.0 : -as * 2.0), W * 0.12, W * 0.88),
      ly - as * 1.8, {
        size: as, align: sunDeg >= 0 ? 'left' : 'right', color: C.verm, alpha: a, maxWidth: W * 0.22
      });

    /* 角度の弧（法線から太陽まで） */
    if (Math.abs(sunDeg) >= 2) {
      vcsArc(cx, ccy, Math.max(18, nl * 0.42), -Math.PI / 2, srad, C.verm, a * 0.92, vcsLW());
      text('θ = ' + Math.abs(sunDeg) + '°', cx + Math.sin(sunDeg * VCS_DEG) * nl * 0.75,
        ccy - Math.cos(sunDeg * VCS_DEG) * nl * 0.75 - as * 0.4, {
          size: ns, color: C.verm, alpha: a, weight: 700, maxWidth: W * 0.24
        });
    } else {
      text('θ = 0°', cx + as * 1.0, ccy - nl * 0.45, {
        size: ns, align: 'left', color: C.verm, alpha: a, weight: 700, maxWidth: W * 0.2
      });
    }

    /* 明るさのバー */
    var bx0 = cx - bw, bx1 = cx + bw, by = gy + H * 0.09;
    inkPts([[bx0, by], [bx1, by]], {
      color: C.light, width: 1.3, jitter: 0.1, seed: 915, alpha: a * 0.6
    });
    inkPts([[bx0, by], [bx0 + (bx1 - bx0) * bright, by]], {
      color: C.verm, width: Math.max(4, 5.5 * f), jitter: 0.08, seed: 916, alpha: a * 0.9
    });
    text('明るさ ' + Math.round(bright * 100) + '%', cx, by + as * 1.7, {
      size: ns, color: C.verm, alpha: a, weight: 700, maxWidth: W * 0.4
    });

    vcsHeading(isPlay ? '太陽を動かして、明るさを変えてみよう'
      : '向きがそろうほど、面は明るく描かれる', a * 0.95, H * 0.055);

    vcsTopStrip([
      '面の向きと太陽のなす角 θ = ' + Math.abs(sunDeg) + '° ／ そろい具合 cos θ = ' +
        vcsFmt(bright, 2),
      '明るさ ' + Math.round(bright * 100) + '%'
    ], a, Math.max(vcsTS() * 2.4, H * 0.155));

    if (!narrow) {
      vcsCaption([isPlay ? '真上（θ = 0°）で 1.00、真横（90°）で 0.00'
        : '正面から当たれば明るく、斜めになるほど暗くなる'], a * 0.9);
    }
  }

  function vcs3CgDraw(a, p) {
    var d = 68 * easeInOutCubic(vcsCue(p, 0.16, 0.86));
    vcsSunScene(a, d, false, p);
  }

  function vcs3PlayDraw(a, p) {
    vcsSunScene(a, vcsSunAngle(), true, p);
  }

  function vcs3Draw(a) {
    if (a <= 0.01) return;
    var step = S.vcs3Step | 0;
    var p = S.vcs3P || 0;
    if (step === 0) vcs3DotDraw(a, p);
    else if (step === 1) vcs3CgDraw(a, p);
    else vcs3PlayDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 4：おすすめ機能とAIは「好みや言葉も矢印にする」                */
  /* ================================================================== */
  function vcs4Enter(step) {
    vcsEnter(4);
    vcs4Reset();
    S.vcs4Step = step;
    S.vcs4P = 0;
  }
  function vcs4Tick(step, ms) {
    S.vcs4Step = step;
    S.vcs4P = clamp(ms / (T4_DUR[step] || 9000), 0, 1);
  }

  function vcs4Axes(ox, oy, R, a, narrow) {
    var as = vcsAs();
    vcsArrow(ox, oy, ox + R * 1.12, oy, C.ink, vcsLW(), a * 0.7, 6);
    vcsArrow(ox, oy, ox, oy - R * 1.12, C.ink, vcsLW(), a * 0.7, 6);
    text(narrow ? 'アクション' : 'アクション度', ox + R * 1.12, oy + as * 1.5, {
      size: as, alpha: a * 0.82, maxWidth: W * 0.3
    });
    text(narrow ? '感動' : '感動度', ox - as * 0.3, oy - R * 1.12 - as * 1.1, {
      size: as, alpha: a * 0.82, maxWidth: W * 0.2
    });
  }

  function vcs4RecDraw(a, p) {
    var narrow = W < 620;
    var as = vcsAs(), ns = vcsNs(), f = fx();
    var ox = W * (narrow ? 0.14 : 0.11);
    var oy = H * (narrow ? 0.78 : 0.76);
    var R = Math.min(W * (narrow ? 0.52 : 0.32), H * (narrow ? 0.36 : 0.40));
    var taste = 42;
    var works = [12, 36, 68, 92];
    var names = ['A', 'B', 'C', 'D'];
    var grow = vcsCue(p, 0.05, 0.55);
    var hl = vcsCue(p, 0.50, 0.86);
    var i, ang, ex, ey, near;

    vcs4Axes(ox, oy, R, a, narrow);

    /* 好みの向きの帯（近い作品が光る範囲） */
    if (hl > 0.01) {
      ctx.save();
      ctx.globalAlpha = a * 0.16 * hl;
      ctx.fillStyle = C.verm;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.arc(ox, oy, R * 0.98, -(taste + 15) * VCS_DEG, -(taste - 15) * VCS_DEG);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    for (i = 0; i < works.length; i++) {
      ang = works[i] * VCS_DEG;
      near = Math.abs(works[i] - taste) <= 15;
      ex = ox + Math.cos(ang) * R * 0.86 * grow;
      ey = oy - Math.sin(ang) * R * 0.86 * grow;
      vcsArrow(ox, oy, ex, ey, near && hl > 0.2 ? C.verm : C.light,
        near ? vcsAW() : vcsLW(), a * (near ? 0.85 + 0.15 * hl : 0.7));
      text(names[i], clamp(ox + Math.cos(ang) * R * 0.95, as * 1.4, W - as * 1.4),
        oy - Math.sin(ang) * R * 0.95, {
          size: as, color: near && hl > 0.2 ? C.verm : C.light,
          alpha: a * grow, weight: 700, maxWidth: W * 0.12
        });
    }

    /* あなたの好み（藍） */
    ang = taste * VCS_DEG;
    vcsArrow(ox, oy, ox + Math.cos(ang) * R * grow, oy - Math.sin(ang) * R * grow,
      C.indigo, vcsAW() * 1.2, a);
    text(narrow ? 'あなた' : 'あなたの好み', ox + Math.cos(ang) * R + as * 0.8,
      oy - Math.sin(ang) * R - as * 0.8, {
        size: ns, align: 'left', color: C.indigo, alpha: a, weight: 700, maxWidth: W * 0.3
      });
    vcsDot(ox, oy, Math.max(2.4, 3 * f), C.ink, a);

    if (hl > 0.01 && !narrow) {
      text('向きが近い作品ほど、おすすめに出る', W * 0.62, H * 0.90, {
        size: ns, color: C.verm, alpha: a * hl, weight: 700, maxWidth: W * 0.34
      });
    }

    vcsHeading('好みも作品も、数字の並び＝矢印になる', a * 0.95, H * 0.055);
    vcsTopStrip([
      'あなた (0.87, 0.50) ／ 作品A〜D も同じ平面の矢印',
      '向きが近いほど、あなたの好みに似ている'
    ], a * vcsCue(p, 0.35, 0.75), Math.max(vcsTS() * 2.4, H * 0.155));
  }

  function vcs4WordDraw(a, p) {
    var narrow = W < 620;
    var as = vcsAs(), ns = vcsNs(), f = fx();
    var r1 = vcsCue(p, 0.06, 0.40);
    var r2 = vcsCue(p, 0.34, 0.70);
    var r3 = vcsCue(p, 0.66, 0.94);
    var M, Wm, K, Q;
    if (narrow) {
      M = [W * 0.10, H * 0.78];
      Wm = [W * 0.44, H * 0.80];
      K = [W * 0.32, H * 0.58];
      Q = [W * 0.66, H * 0.62];
    } else {
      M = [W * 0.24, H * 0.78];
      Wm = [W * 0.56, H * 0.80];
      K = [W * 0.40, H * 0.56];
      Q = [W * 0.72, H * 0.58];
    }

    /* 同じ向き・同じ長さの「変化の矢印」 */
    inkPts([[M[0], M[1]], [K[0], K[1]]], {
      color: C.light, width: 1, jitter: 0.12, seed: 920, alpha: a * 0.42, dash: [3, 4]
    });
    inkPts([[Wm[0], Wm[1]], [Q[0], Q[1]]], {
      color: C.light, width: 1, jitter: 0.12, seed: 921, alpha: a * 0.42, dash: [3, 4]
    });
    /* 平行四辺形の残りの2辺（男→女、王様→女王） */
    inkPts([[M[0], M[1]], [Wm[0], Wm[1]]], {
      color: C.light, width: 1, jitter: 0.12, seed: 922, alpha: a * 0.32, dash: [3, 4]
    });
    inkPts([[K[0], K[1]], [Q[0], Q[1]]], {
      color: C.light, width: 1, jitter: 0.12, seed: 923, alpha: a * 0.32, dash: [3, 4]
    });

    vcsArrow(M[0], M[1], lerp(M[0], K[0], r1), lerp(M[1], K[1], r1), C.indigo, vcsAW(), a * r1);
    vcsArrow(Wm[0], Wm[1], lerp(Wm[0], Q[0], r2), lerp(Wm[1], Q[1], r2), C.verm, vcsAW(), a * r2);

    if (r1 > 0.55 && !narrow) {
      text('王族にする矢印', (M[0] + K[0]) / 2 + as * 1.2, (M[1] + K[1]) / 2 + as * 1.2, {
        size: as, align: 'left', color: C.indigo, alpha: a * r1, weight: 700, maxWidth: W * 0.28
      });
    }
    if (r2 > 0.55 && !narrow) {
      text('同じ矢印を足す', (Wm[0] + Q[0]) / 2 + as * 1.2, (Wm[1] + Q[1]) / 2 - as * 1.0, {
        size: as, align: 'left', color: C.verm, alpha: a * r2, weight: 700, maxWidth: W * 0.26
      });
    }

    var labels = [
      { pt: M, name: '男', color: C.ink },
      { pt: Wm, name: '女', color: C.ink },
      { pt: K, name: '王様', color: C.indigo },
      { pt: Q, name: '女王', color: C.verm }
    ];
    for (var i = 0; i < labels.length; i++) {
      vcsDot(labels[i].pt[0], labels[i].pt[1], Math.max(2.6, 3.2 * f), labels[i].color, a);
      text(labels[i].name, labels[i].pt[0], labels[i].pt[1] - as * 1.7, {
        size: ns, color: labels[i].color, alpha: a, weight: 700, maxWidth: W * 0.2
      });
    }

    if (r3 > 0.01) {
      text(narrow ? '「男→王様」の矢印を「女」に足すと「女王」' : '「王様」−「男」＋「女」＝「女王」',
        W / 2, H * (narrow ? 0.90 : 0.89), {
          size: ns, color: C.verm, alpha: a * r3, weight: 700, maxWidth: W * 0.94
        });
    }

    vcsHeading('言葉の意味も、矢印の足し算で動かせる', a * 0.95, H * 0.055);
    if (!narrow) {
      vcsCaption(['同じ向き・同じ長さの矢印だから、意味の足し算ができる'], a * 0.9);
    }
  }

  function vcs4Draw(a) {
    if (a <= 0.01) return;
    var step = S.vcs4Step | 0;
    var p = S.vcs4P || 0;
    if (step === 0) vcs4RecDraw(a, p);
    else vcs4WordDraw(a, p);
  }

  /* ================================================================== */
  /* Scene 5：まとめ                                                      */
  /* ================================================================== */
  function vcs5Enter(step) {
    vcsEnter(5);
    vcs5Reset();
    S.vcs5Step = step;
    S.vcs5P = 0;
  }
  function vcs5Tick(step, ms) {
    S.vcs5Step = step;
    S.vcs5P = clamp(ms / (T5_DUR[step] || 9000), 0, 1);
  }

  /* まとめカードの小さな線画 */
  function vcsCardGlyph(kind, x, y, s, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = Math.max(1.1, 1.3 * fx());
    ctx.lineCap = 'round';
    var i, px, py, t;
    if (kind === 0) {
      /* 進路：矢印＋横・縦の成分 */
      ctx.beginPath();
      ctx.moveTo(x - s * 0.82, y + s * 0.50);
      ctx.lineTo(x + s * 0.30, y - s * 0.52);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - s * 0.82, y + s * 0.50);
      ctx.lineTo(x + s * 0.30, y + s * 0.50);
      ctx.lineTo(x + s * 0.30, y - s * 0.52);
      ctx.stroke();
    } else if (kind === 1) {
      /* 光：太陽と面の向き */
      ctx.beginPath();
      ctx.arc(x - s * 0.30, y - s * 0.56, s * 0.24, 0, VCS_TAU);
      ctx.stroke();
      for (i = 0; i < 5; i++) {
        t = -Math.PI * 0.9 + i * 0.45;
        ctx.beginPath();
        ctx.moveTo(x - s * 0.30 + Math.cos(t) * s * 0.36, y - s * 0.56 + Math.sin(t) * s * 0.36);
        ctx.lineTo(x - s * 0.30 + Math.cos(t) * s * 0.54, y - s * 0.56 + Math.sin(t) * s * 0.54);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(x - s * 0.86, y + s * 0.56);
      ctx.lineTo(x + s * 0.86, y + s * 0.56);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + s * 0.12, y + s * 0.56);
      ctx.lineTo(x + s * 0.12, y + s * 0.06);
      ctx.stroke();
    } else {
      /* 好みと言葉：同じ向きに並ぶ2本の矢印 */
      for (i = 0; i < 2; i++) {
        ctx.beginPath();
        ctx.moveTo(x - s * 0.86, y + (i - 0.5) * s * 0.56);
        ctx.lineTo(x + s * 0.42, y + (i - 0.5) * s * 0.56);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(x + s * 0.42, y - s * 0.28);
      ctx.lineTo(x + s * 0.06, y - s * 0.50);
      ctx.moveTo(x + s * 0.42, y - s * 0.28);
      ctx.lineTo(x + s * 0.06, y - s * 0.06);
      ctx.moveTo(x + s * 0.42, y + s * 0.28);
      ctx.lineTo(x + s * 0.06, y + s * 0.06);
      ctx.moveTo(x + s * 0.42, y + s * 0.28);
      ctx.lineTo(x + s * 0.06, y + s * 0.50);
      ctx.stroke();
    }
    ctx.restore();
  }

  function vcsCard(x, y, w, h, title, sub, kind, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = 'rgba(34,34,34,0.24)';
    ctx.lineWidth = Math.max(1, 1.1 * fx());
    roundRectPath(x, y, w, h, Math.min(10, w * 0.06));
    ctx.stroke();
    ctx.restore();
    var gs = Math.min(w, h) * 0.20;
    vcsCardGlyph(kind, x + w * 0.18, y + h * 0.46, gs, alpha);
    var tsz = Math.max(13, Math.min(vcsTS(), w * 0.16));
    text(title, x + w * 0.33, y + h * 0.36, {
      size: tsz, weight: 700, align: 'left', alpha: alpha, maxWidth: w * 0.62
    });
    text(sub, x + w * 0.33, y + h * 0.68, {
      size: vcsAs(), align: 'left', alpha: alpha * 0.9, color: C.light, maxWidth: w * 0.62
    });
  }

  function vcs5RecapDraw(a, p) {
    var narrow = W < 620;
    var hb = vcsHeading('3つの場面、1つの道具', a * 0.95, H * 0.055);
    var i;
    var titles = ['進路を合わせる', '向きで光を描く', '好みと言葉を比べる'];
    var subs = ['船・飛行機・ドローン', '3Dゲーム・CG', 'おすすめ・生成AI'];
    if (narrow) {
      var cw = W * 0.88, chh = H * 0.145, gap = H * 0.022;
      var y0 = Math.max(hb + H * 0.03, H * 0.27);
      for (i = 0; i < 3; i++) {
        vcsCard(W * 0.06, y0 + i * (chh + gap), cw, chh, titles[i], subs[i], i,
          a * vcsCue(p, 0.10 + i * 0.18, 0.34 + i * 0.18));
      }
    } else {
      var gapX = W * 0.018;
      var cardW = (W * 0.88 - gapX * 2) / 3;
      var cardH = H * 0.34;
      var cy0 = Math.max(hb + H * 0.04, H * 0.30);
      for (i = 0; i < 3; i++) {
        vcsCard(W * 0.06 + i * (cardW + gapX), cy0, cardW, cardH, titles[i], subs[i], i,
          a * vcsCue(p, 0.10 + i * 0.18, 0.34 + i * 0.18));
      }
    }
    if (!narrow) {
      vcsCaption(['風・光・好みも、矢印の足し算と向き比べで計算できる'],
        a * vcsCue(p, 0.5, 0.88) * 0.92);
    }
  }

  function vcs5CloseDraw(a, p) {
    var narrow = W < 620;
    var as = vcsAs(), ns = vcsNs(), f = fx();
    var hb = vcsHeading('矢印が、動きと意味の世界をつなぐ', a * 0.95, H * 0.08);
    var y = H * (narrow ? 0.46 : 0.48);
    var x0 = W * 0.10, x1 = W * 0.90;
    var prog = easeInOutCubic(vcsCue(p, 0.04, 0.72));
    var xe = lerp(x0, x1, prog);
    var nodes = [
      { at: 0.24, name: '動き', color: C.indigo },
      { at: 0.50, name: '光', color: C.verm },
      { at: 0.76, name: '言葉', color: C.ink }
    ];
    var i;

    /* 大きな矢印 */
    vcsArrow(x0, y, xe, y, C.ink, Math.max(2.2, 2.8 * f), a, Math.max(8, 10 * f));
    for (i = 0; i < nodes.length; i++) {
      var nx = lerp(x0, x1, nodes[i].at);
      var na = a * vcsCue(prog, nodes[i].at - 0.10, nodes[i].at + 0.04);
      vcsDot(nx, y, Math.max(3.2, 4 * f), nodes[i].color, na);
      text(nodes[i].name, nx, y + as * 2.4, {
        size: ns, color: nodes[i].color, alpha: na, weight: 700, maxWidth: W * 0.2
      });
    }

    if (prog > 0.9) {
      text('足す → 動き・光 ／ 比べる → 好み・言葉', W / 2, H * (narrow ? 0.64 : 0.66), {
        size: ns, alpha: a * 0.95, weight: 700, maxWidth: W * 0.92
      });
    }
    text('ベクトル ＝ 向きと特徴を計算する道具', W / 2, H * (narrow ? 0.76 : 0.78), {
      size: vcsTS(), alpha: a * 0.95, weight: 700, maxWidth: W * 0.92
    });
    vcsCaption(['詳しい計算は、これから学べば大丈夫'], a * 0.9);
    if (hb < 0) return;
  }

  function vcs5Draw(a) {
    if (a <= 0.01) return;
    var step = S.vcs5Step | 0;
    var p = S.vcs5P || 0;
    if (step === 0) vcs5RecapDraw(a, p);
    else vcs5CloseDraw(a, p);
  }

  /* ================================================================== */
  /* 体験（vcs_boat / vcs_sun）の状態とプロンプト                         */
  /* ================================================================== */
  function vcsBoatPrompt() {
    var th = vcsBoatAngle();
    var vx = vcsBoatVx(th);
    return '船の向き ' + th + '°（＋で上流） ／ 横ズレ ' +
      (vx >= 0 ? '+' : '−') + vcsFmt(Math.abs(vx), 1) +
      (Math.abs(vx) <= 0.3 ? ' ／ まっすぐ到着' : '');
  }
  function vcsSunPrompt() {
    var d = vcsSunAngle();
    return '太陽 ' + d + '° ／ 明るさ ' + Math.round(vcsBright(d) * 100) + '%';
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
      hint: 'スライダー（または ← → キー）で船の向きを動かします。＋で上流、−で下流。合成の矢印が真向かいの桟橋をまっすぐ指す角度を探しましょう。',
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
      hint: 'スライダー（または ← → キー）で太陽の位置を動かします。面の向きと太陽の向きがそろうほど、内積（そろい具合）が大きくなって面が明るくなります。',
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
  /* 13ステップ                                                          */
  /* ================================================================== */
  var STEPS_VEC_STD = [
    /* ---- Scene 1：ベクトルってざっくり何？ ---- */
    {
      id: 'vcs1-def', unit: 'vec_std', scene: 1, dur: 10000, voiceAt: 0.25,
      speech: 'ベクトルは、ざっくり言うと『大きさと向き』の二つをセットにした矢印で、力や動き、さらには特徴の近さまでまとめて計算するための道具です。',
      enter: function () { vcs1Enter(0); },
      tick: function (p, ms) { vcs1Tick(0, ms); }
    },
    {
      id: 'vcs1-add', unit: 'vec_std', scene: 1, dur: 9500, voiceAt: 0.25,
      speech: '川をまっすぐ渡ろうとしても横から流れが押すので、船は二つの矢印を足し合わせた斜めの向きへ進みます。矢印をつなげるだけで、合わさった動きが一発で分かるんです。',
      enter: function () { vcs1Enter(1); },
      tick: function (p, ms) { vcs1Tick(1, ms); }
    },
    {
      id: 'vcs1-bridge', unit: 'vec_std', scene: 1, dur: 7500, voiceAt: 0.25,
      speech: '難しい成分の公式は今は覚えなくて大丈夫。『矢印をつなぐと動きが合体し、向きを比べると近さが分かる』と知っていれば、ベクトルの活躍が見えてきます。',
      enter: function () { vcs1Enter(2); },
      tick: function (p, ms) { vcs1Tick(2, ms); }
    },
    /* ---- Scene 2：風に負けずまっすぐ進む ---- */
    {
      id: 'vcs2-boat', unit: 'vec_std', scene: 2, dur: 9500, voiceAt: 0.25,
      speech: '川に流されず真向かいの桟橋へまっすぐ渡るには、川の流れを打ち消すように船の矢印を少し上流へ向ければいいんです。',
      enter: function () { vcs2Enter(0); },
      tick: function (p, ms) { vcs2Tick(0, ms); }
    },
    {
      id: 'vcs2-play', unit: 'vec_std', scene: 2, dur: 7500, voiceAt: 0.25,
      interactive: true, interactiveKind: 'vcs_boat',
      speech: '船の向きを左右に動かして、川の流れと合わさった矢印が真向かいの桟橋をまっすぐ指す角度を探してみましょう。',
      enter: function () { vcs2Enter(1); },
      tick: function (p, ms) { vcs2Tick(1, ms); }
    },
    {
      id: 'vcs2-fly', unit: 'vec_std', scene: 2, dur: 9000, voiceAt: 0.25,
      speech: '飛行機が横風を受けながら目的地へまっすぐ飛ぶときも、ドローンが風の中で空中にピタッと止まるときも、自動操縦が風の矢印を打ち消す向きを毎秒計算し続けているんです。',
      enter: function () { vcs2Enter(2); },
      tick: function (p, ms) { vcs2Tick(2, ms); }
    },
    /* ---- Scene 3：向きのそろい具合で、3Dゲームの光を描く ---- */
    {
      id: 'vcs3-dot', unit: 'vec_std', scene: 3, dur: 9500, voiceAt: 0.25,
      speech: '二つの矢印がどれくらい同じ向きを向いているかを、一つの数字にする計算が内積です。同じ向きなら一、直角ならゼロになります。',
      enter: function () { vcs3Enter(0); },
      tick: function (p, ms) { vcs3Tick(0, ms); }
    },
    {
      id: 'vcs3-cg', unit: 'vec_std', scene: 3, dur: 10000, voiceAt: 0.25,
      speech: '3DゲームやCGで物の表面の明るさを決めるとき、地面や壁の正面を向く矢印と、太陽へ向かう矢印の向きを比べます。正面から当たれば一番明るく、斜めになるほど暗く描かれるんです。',
      enter: function () { vcs3Enter(1); },
      tick: function (p, ms) { vcs3Tick(1, ms); }
    },
    {
      id: 'vcs3-play', unit: 'vec_std', scene: 3, dur: 7500, voiceAt: 0.25,
      interactive: true, interactiveKind: 'vcs_sun',
      speech: '太陽の位置を左右に動かして、二つの矢印の向きがそろうほど面が明るくなる様子を確かめてみましょう。',
      enter: function () { vcs3Enter(2); },
      tick: function (p, ms) { vcs3Tick(2, ms); }
    },
    /* ---- Scene 4：おすすめ機能とAIは「好みや言葉も矢印にする」 ---- */
    {
      id: 'vcs4-rec', unit: 'vec_std', scene: 4, dur: 9500, voiceAt: 0.25,
      speech: '映画の『アクション度』を横、『感動度』を縦の数字にすれば、あなたの好みも各作品も一本の矢印になります。動画配信のおすすめ機能は、矢印の向きが近い作品を探して提案しているんです。',
      enter: function () { vcs4Enter(0); },
      tick: function (p, ms) { vcs4Tick(0, ms); }
    },
    {
      id: 'vcs4-word', unit: 'vec_std', scene: 4, dur: 11500, voiceAt: 0.25,
      speech: '最新の生成AIは言葉の意味まで矢印にしています。「男」から「王様」へ向かう矢印が「王族にする」という意味の変化を表すため、同じ変化の矢印を「女」に足すと「女王」にたどり着く。矢印の足し算と向き比べで言葉の意味を理解しているんです。',
      enter: function () { vcs4Enter(1); },
      tick: function (p, ms) { vcs4Tick(1, ms); }
    },
    /* ---- Scene 5：まとめ ---- */
    {
      id: 'vcs5-recap', unit: 'vec_std', scene: 5, dur: 9500, voiceAt: 0.25,
      speech: '風を打ち消す飛行機やドローンも、3Dゲームのリアルな光も、映画のおすすめや生成AIの言葉理解も。すべて矢印を操るベクトルの力でした。',
      enter: function () { vcs5Enter(0); },
      tick: function (p, ms) { vcs5Tick(0, ms); }
    },
    {
      id: 'vcs5-close', unit: 'vec_std', scene: 5, dur: 7000, voiceAt: 0.25,
      speech: '詳しい計算の仕方はこれから学べば大丈夫。ベクトルは、向きと特徴の世界をシンプルに計算するための道具です。',
      enter: function () { vcs5Enter(1); },
      tick: function (p, ms) { vcs5Tick(1, ms); }
    }
  ];

  /* ================================================================== */
  /* 高校数学メモ（シーンごとに平易なひとこと）                            */
  /* ================================================================== */
  var VCS_MATH_NOTES = {
    1: {
      title: '大きさと向きを持つ量',
      eqs: 'ベクトル v ＝（大きさ, 向き）\n船 (0, 4.0) ＋ 川 (+3.0, 0) ＝ (3.0, 4.0)',
      body: '温度・重さは数字1つで表せますが、風・力・動きは「どっちへ」が必要です。大きさと向きをセットにしたものがベクトルです。'
    },
    2: {
      title: '矢印の足し算と成分',
      eqs: 'v ＝ (x, y) ／ |v| ＝ √(x² + y²)\n船 (0, 4.0) ＋ 川 (3.0, 0) ＝ (3.0, 4.0)、速さ 5.0',
      body: '矢印の足し算は、横どうし・縦どうしを足すだけ。川を打ち消すには、横の成分がちょうど 0 になる向きにすればいいんです。'
    },
    3: {
      title: '内積と向きの近さ',
      eqs: 'u · v ＝ |u||v| cos θ\n長さ1どうしなら u · v ＝ cos θ（同じ向き 1、直角 0）',
      body: '向きがそろうほど大きく、直角で0になるのが内積です。CGの明るさは、面の向きと光の向きの内積で決まります。'
    },
    4: {
      title: '好みと言葉のベクトル',
      eqs: '似ている度合い ＝ cos θ（コサイン類似度）\n「王様」−「男」＋「女」≒「女王」',
      body: '特徴を数字の並びにすれば、好みも作品も言葉も矢印になります。向きの近さでおすすめし、矢印の足し算で意味を動かせます。'
    },
    5: {
      title: '足す・比べる、2つの使い方',
      eqs: '足す：動きや力の合成\n比べる：向きの近さ（内積・類似度）',
      body: '進路の補正も、光の明るさも、好みや言葉も。矢印の足し算と向き比べが、共通の道具として働いています。'
    }
  };

  /* ================================================================== */
  /* ミッション（体験のお題）                                             */
  /* ================================================================== */
  var VCS_MISSION_GOALS = {
    vcs_boat: {
      goal: 'お題：船の向きを動かして、合成の矢印が真向かいの桟橋を指す角度を探そう',
      clearText: 'クリア！川の流れと打ち消し合って、まっすぐ桟橋へ向かった！',
      check: function () {
        return Math.abs(vcsBoatVx(vcsBoatAngle())) <= 0.3;
      }
    },
    vcs_sun: {
      goal: 'お題：太陽の位置を動かして、面がいちばん明るくなる向きを探そう',
      clearText: 'クリア！太陽が真上（向きがそろう）で、明るさ 100%！',
      check: function () {
        return Math.abs(vcsSunAngle()) <= 6;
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
      1: 'ベクトルってざっくり何？',
      2: '風に負けずまっすぐ進む：船・飛行機・ドローン',
      3: '向きのそろい具合で、3Dゲームの光を描く',
      4: 'おすすめ機能とAIは「好みや言葉も矢印にする」',
      5: 'まとめ：矢印が動きと意味の世界をつなぐ'
    },
    total: 5,
    endTitle: '矢印が、動きと意味の世界をつなぐ',
    endText: '川を渡る船も、風を打ち消す飛行機やドローンも、3Dゲームの光も、映画のおすすめや生成AIの言葉理解も。すべて矢印を操るベクトルの力でした。',
    canvasLabel: '紙に描いた手描き風のアニメーション。大きさと向きを持つ矢印、数字ひとつで表せる量との比較、川と船の矢印の合成、向きの比べ方、川の流れを打ち消して桟橋へ向かう船、風を打ち消すドローン、向きのそろい具合と内積、面の明るさ、好みの2軸マップ、言葉の足し算、まとめの3枚のカードを5つのシーンで表示します。',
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
