/* ================================================================== */
/* 単元11（標準版）「論理 — 「はい・いいえ」の条件で正しく判断する道具」 */
/*   src/units/std-12-logic.js                                        */
/*   厳密版 logic.js とは完全に分離したキー・状態・プロンプトを使う。    */
/*   （key: logic_std / S.lgs* / ステップID lgs1-* / プロンプト         */
/*     lgs_venn・lgs_gate / アルファ S.lgs1A〜S.lgs5A）                  */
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
    'lgs1-def': 12204,
    'lgs1-search': 13044,
    'lgs1-bridge': 12540,
    'lgs2-venn': 12444,
    'lgs2-play': 7476,
    'lgs2-range': 17460,
    'lgs3-counter': 13860,
    'lgs3-check': 12828,
    'lgs4-cpu': 13060,
    'lgs4-adder': 22860,
    'lgs4-play': 8180,
    'lgs4-auto': 12870,
    'lgs5-recap': 11870,
    'lgs5-close': 8300,
  };

  /* 各ステップの設計尺（tick の進み具合を ms から決める） */
  var S1_DUR = [10000, 10500, 7500];
  var S2_DUR = [10000, 7000, 10500];
  var S3_DUR = [10000, 9500];
  var S4_DUR = [10000, 11500, 7000, 9500];
  var S5_DUR = [9500, 7500];

  /* ------------------------------------------------------------------ */
  /* 小道具（文字サイズは 1280 で 軸11px・数値14px・見出し16px を下限に）  */
  /* ------------------------------------------------------------------ */
  function lgsAs() { return fsAxis(); }
  function lgsNote() { return fsNote(); }
  function lgsVal() { return fsValue(); }
  function lgsTitle() { return fsTitle(); }
  function lgsLW() { return Math.max(1.3, 1.45 * fx()); }
  function lgsCue(p, a, b) { return clamp((p - a) / ((b - a) || 1), 0, 1); }
  function lgsRight() { return W - (W < 620 ? 54 : 58); }
  function lgsFmt(v, n) { return Number(v).toFixed(n == null ? 1 : n); }

  /* 見出し（狭幅では「＝」の位置で2行に分ける） */
  function lgsHeading(txt, alpha, yTop) {
    var str = String(txt);
    var s = lgsTitle();
    var y = yTop == null ? H * 0.06 : yTop;
    if (alpha <= 0.01) return y;
    var lines = [str], i;
    if (W < 620 && str.length > 15) {
      var ix = str.indexOf('＝');
      if (ix > 0 && ix < str.length - 1) {
        lines = [str.slice(0, ix + 1).trim(), str.slice(ix + 1).trim()];
      } else {
        var cut = Math.ceil(str.length / 2);
        lines = [str.slice(0, cut), str.slice(cut)];
      }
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
    ctx.arc(cx, cy, r, 0, LGS_TAU);
    ctx.clip();
  }
  function lgsClipNotCircle(cx, cy, r, box) {
    ctx.beginPath();
    ctx.rect(box.x0, box.y0, box.w, box.h);
    /* arc は前のサブパスに連結されるので moveTo で切り離す（evenodd で外側だけ） */
    ctx.moveTo(cx + r, cy);
    ctx.arc(cx, cy, r, 0, LGS_TAU);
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
  function lgs1Reset() { S.lgs1Step = 0; S.lgs1P = 0; }
  function lgs2Reset() { S.lgs2Step = 0; S.lgs2P = 0; }
  function lgs3Reset() { S.lgs3Step = 0; S.lgs3P = 0; }
  function lgs4Reset() { S.lgs4Step = 0; S.lgs4P = 0; }
  function lgs5Reset() { S.lgs5Step = 0; S.lgs5P = 0; }

  function lgsResetAll() {
    var i;
    for (i = 1; i <= 5; i++) { S['lgs' + i + 'A'] = 0; S['lgs' + i + 'AT'] = 0; }
    S.lgsVenn = 0;
    S.lgsGate = 0;
    lgs1Reset();
    lgs2Reset();
    lgs3Reset();
    lgs4Reset();
    lgs5Reset();
  }

  /* 厳密版（logic.js）のシーン別アルファを落とす（切替時の残像防止） */
  function lgsKillStrict() {
    var i;
    for (i = 1; i <= 6; i++) { S['lg' + i + 'AT'] = 0; S['lg' + i + 'A'] = 0; }
  }

  /* ステップ移動時：自単元のシーンだけを立て、厳密版の残像を落とす */
  function lgsResetStep(st) {
    var n = st ? st.scene : 0, i;
    for (i = 1; i <= 5; i++) S['lgs' + i + 'AT'] = (n === i) ? 1 : 0;
    lgs1Reset();
    lgs2Reset();
    lgs3Reset();
    lgs4Reset();
    lgs5Reset();
    lgsKillStrict();
  }

  function lgsEnter(n) {
    var i;
    for (i = 1; i <= 5; i++) S['lgs' + i + 'AT'] = (n === i) ? 1 : 0;
  }

  /* ================================================================== */
  /* Scene 1：論理ってざっくり何？                                        */
  /* ================================================================== */
  function lgs1Enter(step) {
    lgsEnter(1);
    lgs1Reset();
    S.lgs1Step = step;
    S.lgs1P = 0;
  }
  function lgs1Tick(step, ms) {
    S.lgs1Step = step;
    S.lgs1P = clamp(ms / (S1_DUR[step] || 10000), 0, 1);
  }

  /* 検索条件のチェックパネル（step0/step1 共通） */
  function lgs1Panel(x, y, w, h, a, c1, c2) {
    var as = lgsAs();
    lgsFrame(x, y, w, h, a, 'rgba(34,34,34,.24)', 11);
    text('検索の条件', x + w * 0.5, y + h * 0.17, {
      size: Math.max(11, as), weight: 700, alpha: a, maxWidth: w * 0.9
    });
    var bx = x + w * (W < 620 ? 0.12 : 0.16);
    var lx = x + w * (W < 620 ? 0.22 : 0.26);
    var y1 = y + h * 0.46, y2 = y + h * 0.74;
    lgsCheckbox(bx, y1, Math.max(12, as * 1.15), c1 > 0.5, a * lgsCue(c1, 0.05, 0.6));
    lgsCheckbox(bx, y2, Math.max(12, as * 1.15), c2 > 0.5, a * lgsCue(c2, 0.05, 0.6));
    text('送料無料', lx, y1, {
      size: as, align: 'left', alpha: a, weight: 600, maxWidth: w * 0.74
    });
    text('評価 4 以上', lx, y2, {
      size: as, align: 'left', alpha: a, weight: 600, maxWidth: w * 0.74
    });
  }

  /* step0：条件は「はい／いいえ」のスイッチ */
  function lgs1DefDraw(a, p) {
    var narrow = W < 620;
    var as = lgsAs(), ns = lgsVal(), f = fx();
    var hb = lgsHeading('論理 ＝ はい・いいえの条件で正しく判断する道具', a * 0.95, H * 0.05);
    var c1 = lgsCue(p, 0.20, 0.44);
    var c2 = lgsCue(p, 0.34, 0.58);
    var flow = lgsCue(p, 0.52, 0.78);
    var res = lgsCue(p, 0.68, 0.90);

    if (narrow) {
      var py = hb + H * 0.02;
      var ph = H * 0.22;
      lgs1Panel(W * 0.06, py, W * 0.88, ph, a, c1, c2);
      /* 「かつ」でつながる流れ */
      text('二つとも「はい」', W * 0.5, py + ph + H * 0.055, {
        size: as, color: C.verm, weight: 700, alpha: a * flow, maxWidth: W * 0.9
      });
      lineWithArrow(W * 0.5, py + ph + H * 0.075, W * 0.5, py + ph + H * 0.115,
        C.verm, Math.max(1.3, 1.7 * f), a * flow);
      if (res > 0.01) {
        lgsFrame(W * 0.24, py + ph + H * 0.13, W * 0.52, H * 0.085, a * res,
          'rgba(217,78,65,.5)', 13);
        text('3 件 残る', W * 0.5, py + ph + H * 0.1725, {
          size: ns, weight: 700, color: C.verm, alpha: a * res, maxWidth: W * 0.46
        });
      }
      lgsCaption(['どちらも「はい」の商品だけが残る'], a * lgsCue(p, 0.76, 0.96));
      return;
    }

    /* 左：チェックパネル */
    var px = W * 0.07, pw = W * 0.32, ph2 = H * 0.40;
    var py2 = Math.max(hb + H * 0.03, H * 0.24);
    lgs1Panel(px, py2, pw, ph2, a, c1, c2);
    text('チェック ＝ はい', px + pw * 0.5, py2 + ph2 + H * 0.055, {
      size: as, color: C.light, alpha: a * flow, maxWidth: pw * 1.1
    });

    /* 右：条件1 → 条件2 → 残る商品 */
    var cx = W * 0.63, rr = Math.min(W * 0.034, H * 0.055);
    var y1 = H * 0.29, y2 = H * 0.45;
    lgsCircle(cx, y1, rr, a * flow, 21, C.indigo, Math.max(1.4, 1.7 * f));
    lgsCircle(cx, y2, rr, a * flow, 31, C.indigo, Math.max(1.4, 1.7 * f));
    text('1', cx, y1, { size: as + 1, weight: 700, color: C.indigo, alpha: a * flow, maxWidth: rr * 2 });
    text('2', cx, y2, { size: as + 1, weight: 700, color: C.indigo, alpha: a * flow, maxWidth: rr * 2 });
    text('送料無料？', cx + rr + as * 0.6, y1, {
      size: ns, align: 'left', weight: 700, alpha: a * flow, maxWidth: W * 0.26
    });
    text('評価4以上？', cx + rr + as * 0.6, y2, {
      size: ns, align: 'left', weight: 700, alpha: a * flow, maxWidth: W * 0.26
    });
    lineWithArrow(cx, y1 + rr * 1.1, cx, y2 - rr * 1.1, C.verm, Math.max(1.3, 1.7 * f), a * flow);
    text('はい', cx + as * 1.1, (y1 + y2) * 0.5, {
      size: as, align: 'left', color: C.verm, alpha: a * flow, maxWidth: W * 0.1
    });

    if (res > 0.01) {
      var rw = W * 0.30, rh = H * 0.11;
      var rx = W * 0.60, ry = H * 0.58;
      lgsFrame(rx, ry, rw, rh, a * res, 'rgba(217,78,65,.5)', 41);
      text('3 件 残る', rx + rw * 0.5, ry + rh * 0.5, {
        size: ns, weight: 700, color: C.verm, alpha: a * res, maxWidth: rw * 0.9
      });
    }

    lgsCaption(['どちらも「はい」の商品だけが残る'], a * lgsCue(p, 0.76, 0.96));
  }

  /* step1：条件を増やすほど候補がしぼられる */
  function lgs1Bar(label, v, color, y, rev, a) {
    if (rev <= 0.01) return;
    var narrow = W < 620;
    var as = lgsAs(), ns = lgsVal();
    var x0 = narrow ? W * 0.08 : W * 0.32;
    var x1 = Math.min(narrow ? W * 0.92 : W * 0.86, lgsRight());
    var bw = x1 - x0;
    if (narrow) {
      text(label, x0, y - as * 0.95, {
        size: as, align: 'left', alpha: a * rev, maxWidth: bw * 0.72
      });
      text(v + ' 件', x1, y - as * 0.95, {
        size: ns, align: 'right', color: color, weight: 700, alpha: a * rev, maxWidth: bw * 0.3
      });
    } else {
      text(label, x0 - as * 0.5, y, {
        size: as, align: 'right', alpha: a * rev, maxWidth: W * 0.24
      });
    }
    var len = Math.max(1, bw * rev * (v / 100));
    if (!narrow) {
      var barMax = bw - W * 0.09;
      len = Math.max(1, barMax * rev * (v / 100));
    }
    inkPts([[x0, y], [x0 + len, y]], {
      color: color, width: Math.max(9, H * 0.030), jitter: 0.2,
      seed: 51 + Math.round(v), alpha: a * rev
    });
    if (!narrow) {
      text(v + ' 件', x1, y, {
        size: ns, align: 'right', color: color, weight: 700, alpha: a * rev, maxWidth: W * 0.08
      });
    }
  }

  function lgs1SearchDraw(a, p) {
    var narrow = W < 620;
    var hb = lgsHeading('チェックを増やすほど、候補は一気に減る', a * 0.95, H * 0.05);
    var rows = [
      { label: 'すべての商品', v: 100, color: C.light },
      { label: '送料無料', v: 52, color: C.indigo },
      { label: narrow ? '無料 かつ 評価4以上' : '送料無料 かつ 評価4以上', v: 24, color: C.verm }
    ];
    var y0 = Math.max(hb + H * 0.03, narrow ? H * 0.26 : H * 0.32);
    var step = narrow ? H * 0.17 : H * 0.17;
    for (var i = 0; i < rows.length; i++) {
      lgs1Bar(rows[i].label, rows[i].v, rows[i].color, y0 + i * step,
        lgsCue(p, 0.05 + i * 0.20, 0.26 + i * 0.20), a);
    }
    lgsTopStrip(['全 100 件 → 52 件 → 24 件'], a * 0.92,
      Math.max(hb, narrow ? H * 0.135 : H * 0.145));
    lgsCaption(['条件を足すたび、欲しいものだけが残っていく'], a * lgsCue(p, 0.72, 0.94));
  }

  /* step2：記号より先に、使い道をつかむ */
  function lgs1BridgeDraw(a, p) {
    var narrow = W < 620;
    var as = lgsAs(), ns = lgsVal(), f = fx();
    var hb = lgsHeading('条件の重なりを整理する道具', a * 0.95, H * 0.06);
    var titles = [['はい・いいえの', '条件がある'], ['かつ・またはで', '組み合わせる'], ['迷わず正しい', '判断に進む']];
    var i, x, y, w, hh;

    function glyph(kind, gx, gy, s, al) {
      if (al <= 0.01) return;
      if (kind === 0) {
        lgsCircle(gx, gy, s * 0.72, al, 91, C.ink, Math.max(1.3, 1.6 * f));
        inkPts([[gx - s * 0.30, gy + s * 0.04], [gx - s * 0.04, gy + s * 0.30],
          [gx + s * 0.36, gy - s * 0.30]], {
          color: C.verm, width: Math.max(1.7, 2.3 * f), jitter: 0.15, seed: 92, alpha: al
        });
      } else if (kind === 1) {
        lgsCircle(gx - s * 0.30, gy, s * 0.56, al, 93, C.indigo, Math.max(1.3, 1.6 * f));
        lgsCircle(gx + s * 0.30, gy, s * 0.56, al, 94, C.indigo, Math.max(1.3, 1.6 * f));
      } else {
        lgsCircle(gx, gy, s * 0.74, al, 95, C.verm, Math.max(1.5, 1.9 * f));
        inkPts([[gx - s * 0.34, gy + s * 0.02], [gx - s * 0.06, gy + s * 0.30],
          [gx + s * 0.40, gy - s * 0.32]], {
          color: C.verm, width: Math.max(1.9, 2.6 * f), jitter: 0.15, seed: 96, alpha: al
        });
      }
    }

    if (narrow) {
      w = W * 0.84;
      x = W * 0.08;
      hh = H * 0.145;
      var gap = H * 0.055;
      y = hb + H * 0.015;
      for (i = 0; i < 3; i++) {
        var on = a * lgsCue(p, 0.05 + i * 0.22, 0.22 + i * 0.22);
        if (on > 0.01) {
          lgsFrame(x, y, w, hh, on, 'rgba(34,34,34,.2)', 101 + i);
          glyph(i, x + w * 0.14, y + hh * 0.5, hh * 0.30, on);
          text(titles[i][0], x + w * 0.27, y + hh * 0.36, {
            size: as + 1, align: 'left', weight: 700, alpha: on, maxWidth: w * 0.66
          });
          text(titles[i][1], x + w * 0.27, y + hh * 0.66, {
            size: as + 1, align: 'left', weight: 700, alpha: on, maxWidth: w * 0.66
          });
        }
        if (i < 2) {
          lineWithArrow(W * 0.5, y + hh + H * 0.008, W * 0.5, y + hh + gap - H * 0.008,
            C.verm, Math.max(1.3, 1.7 * f), a * lgsCue(p, 0.12 + i * 0.22, 0.28 + i * 0.22));
        }
        y += hh + gap;
      }
      return;
    }

    w = W * 0.245;
    hh = H * 0.27;
    var gapX = W * 0.035;
    var totalW = w * 3 + gapX * 2;
    x = (W - totalW) * 0.5;
    y = Math.max(hb + H * 0.03, H * 0.30);
    for (i = 0; i < 3; i++) {
      var on2 = a * lgsCue(p, 0.05 + i * 0.22, 0.22 + i * 0.22);
      var bx = x + i * (w + gapX);
      if (on2 > 0.01) {
        lgsFrame(bx, y, w, hh, on2, 'rgba(34,34,34,.2)', 101 + i);
        glyph(i, bx + w * 0.5, y + hh * 0.30, w * 0.16, on2);
        text(titles[i][0], bx + w * 0.5, y + hh * 0.62, {
          size: Math.max(12, as + 0.5), weight: 700, alpha: on2, maxWidth: w * 0.9
        });
        text(titles[i][1], bx + w * 0.5, y + hh * 0.80, {
          size: Math.max(12, as + 0.5), weight: 700, alpha: on2, maxWidth: w * 0.9
        });
      }
      if (i < 2) {
        lineWithArrow(bx + w + gapX * 0.15, y + hh * 0.5, bx + w + gapX * 0.85, y + hh * 0.5,
          C.verm, Math.max(1.3, 1.7 * f), a * lgsCue(p, 0.12 + i * 0.22, 0.28 + i * 0.22));
      }
    }
    lgsCaption(['記号の暗記より、まず「条件を重ねる」感覚から'], a * lgsCue(p, 0.72, 0.95));
  }

  /* ================================================================== */
  /* Scene 2：条件を組み合わせて欲しい答えを絞り込む                      */
  /* ================================================================== */
  function lgs2Enter(step) {
    lgsEnter(2);
    lgs2Reset();
    S.lgs2Step = step;
    S.lgs2P = 0;
  }
  function lgs2Tick(step, ms) {
    S.lgs2Step = step;
    S.lgs2P = clamp(ms / (S2_DUR[step] || 9500), 0, 1);
  }

  /* 100件の内訳：|A|=52（送料無料）, |B|=46, |A∩B|=24 */
  var LGS_VENN_MODES = [
    { name: 'かつ', key: 'AB', hit: 24, note: '両方を満たす' },
    { name: 'または', key: 'AUB', hit: 74, note: 'どちらかを満たす' },
    { name: 'A でない', key: 'notA', hit: 48, note: '送料無料でない' },
    { name: 'A のみ', key: 'A', hit: 28, note: '無料だけ（評価は問わない）' }
  ];
  function lgs2Mode() {
    var k = clamp(Math.round(S.lgsVenn || 0), 0, 3);
    return { k: k, mode: LGS_VENN_MODES[k] };
  }

  function lgs2Geo() {
    var narrow = W < 620;
    var isPlay = (S.lgs2Step | 0) === 1;
    var rs = isPlay ? Math.max(0, sliderReserve()) : 0;
    var bot = H - rs;
    var r = Math.min(W * (narrow ? 0.185 : 0.130),
      bot * (narrow ? 0.19 : (isPlay ? 0.225 : 0.25)));
    var sep = r * 0.95;
    var cxA = W * 0.5 - sep / 2;
    var cy = bot * (narrow ? 0.50 : (isPlay ? 0.50 : 0.53));
    return {
      narrow: narrow, rs: rs, bot: bot, r: r, sep: sep,
      cxA: cxA, cxB: cxA + sep, cy: cy,
      box: {
        x0: cxA - r * 1.14, y0: cy - r * 1.16,
        w: sep + r * 2.28, h: r * 2.32
      }
    };
  }

  function lgs2Fill(key, g, alpha) {
    if (alpha <= 0.02) return;
    var box = g.box;
    ctx.save();
    if (key === 'A') {
      lgsClipCircle(g.cxA, g.cy, g.r);
    } else if (key === 'B') {
      lgsClipCircle(g.cxB, g.cy, g.r);
    } else if (key === 'AB') {
      lgsClipCircle(g.cxA, g.cy, g.r);
      lgsClipCircle(g.cxB, g.cy, g.r);
    } else if (key === 'notA') {
      lgsClipNotCircle(g.cxA, g.cy, g.r, box);
    }
    lgsHatchBox(box, alpha, true);
    ctx.restore();
  }
  function lgs2FillUnion(g, alpha) {
    if (alpha <= 0.02) return;
    ctx.save();
    lgsClipCircle(g.cxA, g.cy, g.r);
    lgsHatchBox(g.box, alpha, true);
    ctx.restore();
    ctx.save();
    lgsClipCircle(g.cxB, g.cy, g.r);
    lgsClipNotCircle(g.cxA, g.cy, g.r, g.box);
    lgsHatchBox(g.box, alpha, true);
    ctx.restore();
  }

  /* ベン図の共通描画（mode に合わせて塗る） */
  function lgs2Venn(g, key, a, showCounts) {
    var as = lgsAs(), ns = lgsVal();
    if (key === 'AUB') lgs2FillUnion(g, a);
    else if (key) lgs2Fill(key, g, a);
    lgsCircle(g.cxA, g.cy, g.r, a, 21);
    lgsCircle(g.cxB, g.cy, g.r, a, 31);
    text('A：送料無料', g.cxA - g.r * 0.26, g.cy - g.r - as * 0.95, {
      size: g.narrow ? as : ns, weight: 700, color: C.indigo, alpha: a,
      maxWidth: g.r * 2.1
    });
    text('B：評価4以上', g.cxB + g.r * 0.26, g.cy - g.r - as * 0.95, {
      size: g.narrow ? as : ns, weight: 700, color: C.indigo, alpha: a,
      maxWidth: g.r * 2.1
    });
    if (showCounts) {
      text('28', g.cxA - g.sep * 0.52, g.cy, {
        size: ns, weight: 700, alpha: a, maxWidth: g.r * 1.0
      });
      text('24', (g.cxA + g.cxB) * 0.5, g.cy, {
        size: ns, weight: 700, color: C.verm, alpha: a, maxWidth: g.r * 0.85
      });
      text('22', g.cxB + g.sep * 0.52, g.cy, {
        size: ns, weight: 700, alpha: a, maxWidth: g.r * 1.0
      });
      text('26', (g.cxA + g.cxB) * 0.5, g.cy + g.r * 1.14, {
        size: as, color: C.light, alpha: a, maxWidth: g.r * 0.8
      });
    }
  }

  /* step0：かつ・または・ではない を順に見る */
  function lgs2VennDraw(a, p) {
    var g = lgs2Geo();
    var narrow = g.narrow;
    var as = lgsAs(), ns = lgsVal();
    var phases = [
      { key: 'AB', label: 'かつ ＝ 重なった場所だけ', note: '両方の条件を満たす 24 件' },
      { key: 'AUB', label: 'または ＝ どちらかに入ればよい', note: 'どちらかを満たす 74 件' },
      { key: 'notA', label: 'ではない ＝ 丸の外側', note: 'A でない 48 件' }
    ];
    var ph = p < 0.36 ? 0 : (p < 0.70 ? 1 : 2);
    var rv = lgsCue(p, 0.02, 0.16) * (0.55 + 0.45 * Math.abs(Math.sin(p * Math.PI)));
    var it = phases[ph];

    lgs2Venn(g, it.key, a * Math.max(0.35, rv), true);

    var stripY = narrow ? H * 0.045 : H * 0.075;
    lgsTopStrip([it.label, it.note], a * 0.95, stripY);

    /* 3つの用語チップ（現在のものだけ朱） */
    var labels = ['かつ', 'または', 'ではない'];
    var chips = narrow
      ? [{ x: W * 0.5, y: g.bot * 0.80 }, { x: W * 0.5, y: g.bot * 0.875 }, { x: W * 0.5, y: g.bot * 0.95 }]
      : [{ x: W * 0.20, y: H * 0.86 }, { x: W * 0.50, y: H * 0.86 }, { x: W * 0.80, y: H * 0.86 }];
    for (var i = 0; i < 3; i++) {
      pill([labels[i]], chips[i].x, chips[i].y, {
        size: narrow ? as : Math.max(11, as + 0.5),
        alpha: a * (0.55 + 0.45 * (i === ph ? 1 : 0)),
        color: i === ph ? C.verm : C.light,
        border: i === ph ? 'rgba(217,78,65,.5)' : 'rgba(34,34,34,.18)',
        maxW: narrow ? W * 0.5 : W * 0.28
      });
    }
  }

  /* step1：スライダーで条件を切り替える */
  function lgs2PlayDraw(a) {
    var g = lgs2Geo();
    var as = lgsAs(), ns = lgsVal();
    var m = lgs2Mode();
    lgs2Venn(g, m.mode.key, a, false);

    /* 塗った領域の件数を大きく */
    var cyBox = g.bot * (g.narrow ? 0.815 : 0.80);
    pill([m.mode.hit + ' 件ヒット'], W * 0.5, cyBox, {
      size: ns + 1, alpha: a, maxW: W * 0.6, border: 'rgba(217,78,65,.42)', color: C.verm
    });
    lgsTopStrip(['条件「' + m.mode.name + '」：' + m.mode.note], a * 0.95,
      g.narrow ? H * 0.045 : H * 0.075);
    if (!g.narrow) {
      text('A のみ 28 ／ 両方 24 ／ B のみ 22 ／ 外 26', W * 0.5, g.bot * 0.905, {
        size: as, color: C.light, alpha: a * 0.9, maxWidth: W * 0.9
      });
    }
  }

  /* step2：数直線で2条件の重なりを見る */
  function lgs2RangeDraw(a, p) {
    var narrow = W < 620;
    var as = lgsAs(), ns = lgsVal(), f = fx();
    var hb = lgsHeading('二つの条件が重なる範囲だけが答え', a * 0.95, H * 0.05);
    var y = Math.max(hb + H * 0.14, narrow ? H * 0.50 : H * 0.56);
    var x0 = W * (narrow ? 0.10 : 0.12);
    var x1 = Math.min(W * (narrow ? 0.90 : 0.88), lgsRight());
    var N = 8;
    var xOf = function (v) { return lerp(x0, x1, clamp(v, 0, N) / N); };
    var i;

    /* 軸と目盛り */
    inkPts([[x0, y], [x1 + W * 0.012, y]], {
      color: C.ink, width: Math.max(1.2, 1.4 * f), jitter: 0.2, seed: 601, alpha: a
    });
    inkPts([[x1 + W * 0.012, y], [x1 + W * 0.012 - 7, y - 5],
      [x1 + W * 0.012 - 7, y + 5], [x1 + W * 0.012, y]], {
      color: C.ink, width: Math.max(1.2, 1.5 * f), jitter: 0.1, seed: 602, alpha: a
    });
    for (i = 0; i <= N; i++) {
      var tx = xOf(i);
      inkPts([[tx, y - H * 0.008], [tx, y + H * 0.008]], {
        color: C.ink, width: 1.1, jitter: 0.1, seed: 610 + i, alpha: a * 0.6
      });
      text(String(i), tx, y + ns * 1.5, {
        size: as, color: C.light, alpha: a, maxWidth: W * 0.06
      });
    }
    text('冊数', x1, y + ns * 2.9, {
      size: as, align: 'right', color: C.light, alpha: a, maxWidth: W * 0.2
    });

    /* 条件1：x ≥ 3（最低3冊） */
    var r1 = lgsCue(p, 0.05, 0.30);
    var y1 = y - H * 0.115;
    if (r1 > 0.01) {
      lgsBarArrow(xOf(3), lerp(xOf(3), xOf(8), r1), y1, 'right', C.indigo, a * r1, 620);
      text('最低 3 冊（x ≥ 3）', xOf(3) + ns * 0.6, y1 - ns * 0.95, {
        size: as, align: 'left', color: C.indigo, weight: 700,
        alpha: a * r1, maxWidth: W * 0.5
      });
    }

    /* 条件2：x ≤ 5（1冊180円・予算950円） */
    var r2 = lgsCue(p, 0.28, 0.56);
    var y2 = y - H * 0.215;
    if (r2 > 0.01) {
      lgsBarArrow(xOf(5), lerp(xOf(5), xOf(0), r2), y2, 'left', C.verm, a * r2, 630);
      text('1冊 180 円・予算 950 円（x ≤ 5）', xOf(0) + ns * 0.6, y2 - ns * 0.95, {
        size: as, align: 'left', color: C.verm, weight: 700,
        alpha: a * r2, maxWidth: W * 0.66
      });
    }

    /* 重なり 3〜5 を塗る */
    var r3 = lgsCue(p, 0.52, 0.76);
    if (r3 > 0.02) {
      var poly = [
        [xOf(3), y2 - ns * 0.5], [xOf(5), y2 - ns * 0.5],
        [xOf(5), y + ns * 0.4], [xOf(3), y + ns * 0.4]
      ];
      hatchPoly(poly, { verm: true, alpha: a * r3 * 0.92, stroke: C.verm, width: 1, seed: 640 });
    }

    /* 整数解 3・4・5 */
    var r4 = lgsCue(p, 0.68, 0.92);
    if (r4 > 0.05) {
      var sol = [3, 4, 5];
      var by = y + ns * (narrow ? 3.6 : 3.8);
      for (i = 0; i < sol.length; i++) {
        var bx = xOf(sol[i]);
        ctx.save();
        ctx.globalAlpha = a * r4;
        ctx.beginPath();
        ctx.arc(bx, by, Math.max(9, ns * 0.9), 0, LGS_TAU);
        ctx.fillStyle = '#FBF9F2';
        ctx.fill();
        ctx.strokeStyle = C.verm;
        ctx.lineWidth = Math.max(1.2, 1.6 * f);
        ctx.stroke();
        ctx.restore();
        text(String(sol[i]), bx, by, {
          size: ns, weight: 700, color: C.verm, alpha: a * r4, maxWidth: ns * 1.6
        });
      }
      text('3〜5 冊なら、両方の条件を満たす', W * 0.5, by + ns * 1.9, {
        size: ns, weight: 700, alpha: a * r4, maxWidth: W * 0.92
      });
    }

    lgsTopStrip(['ノート1冊 180 円 ／ 予算 950 円 → 5 冊まで',
      '5 冊 = 900 円・6 冊 = 1080 円で予算オーバー'], a * 0.95,
      Math.max(hb, narrow ? H * 0.135 : H * 0.145));
    lgsCaption(['重なった範囲だけを見れば、迷わず候補が絞れる'], a * lgsCue(p, 0.80, 0.98),
      C.ink, H * (narrow ? 0.94 : 0.918));
  }

  /* ================================================================== */
  /* Scene 3：思い込みやウソを「たった一つの反例」で見抜く                */
  /* ================================================================== */
  function lgs3Enter(step) {
    lgsEnter(3);
    lgs3Reset();
    S.lgs3Step = step;
    S.lgs3P = 0;
  }
  function lgs3Tick(step, ms) {
    S.lgs3Step = step;
    S.lgs3P = clamp(ms / (S3_DUR[step] || 9500), 0, 1);
  }

  /* step0：偶数の中の 6 が反例 */
  function lgs3CounterDraw(a, p) {
    var narrow = W < 620;
    var as = lgsAs(), ns = lgsVal(), f = fx();
    var hb = lgsHeading('「偶数ならば4の倍数」は正しい？', a * 0.95, H * 0.05);
    var cx = W * 0.5;
    var cy = narrow ? H * 0.52 : H * 0.55;
    var R = Math.min(W * (narrow ? 0.235 : 0.165), H * (narrow ? 0.235 : 0.30));
    var r = R * 0.48;
    var icx = cx - R * 0.16, icy = cy + R * 0.12;
    var rv = lgsCue(p, 0.02, 0.24);
    var px = cx - R * 0.55, py = cy - R * 0.42;
    var pa = lgsCue(p, 0.34, 0.56);
    var pulse = 0.5 + 0.5 * Math.sin(lgsCue(p, 0.34, 1) * Math.PI * 3);

    lgsCircle(cx, cy, R, a * rv, 701);
    lgsCircle(icx, icy, r, a * rv, 711);
    text('偶数', cx + R * 0.18, cy - R * 0.66, {
      size: narrow ? ns : ns + 1, weight: 700, alpha: a * rv, maxWidth: R * 1.4
    });
    text('4の倍数', icx, icy, {
      size: as + 1, weight: 700, color: C.indigo, alpha: a * rv, maxWidth: r * 1.9
    });

    if (pa > 0.01) {
      lgsDot(px, py, Math.max(3.4, 4.8 * f), C.verm, a * pa);
      lgsCircle(px, py, Math.max(8, 10 * f) * (0.9 + 0.25 * pulse), a * pa * (0.55 + 0.45 * pulse),
        720, C.verm, Math.max(1.1, 1.4 * f));
      text('6', px - as * 0.2, py - as * 1.25, {
        size: ns, color: C.verm, weight: 700, alpha: a * pa, maxWidth: W * 0.2
      });
      if (!narrow) {
        text('反例', px - R * 0.30, py + as * 1.4, {
          size: as, color: C.verm, alpha: a * pa, maxWidth: R * 0.4
        });
      }
    }

    var badge = lgsCue(p, 0.56, 0.84);
    if (badge > 0.01) {
      pill(['反例が1つでもあれば → 「間違い」'], W * 0.5, narrow ? H * 0.865 : H * 0.88, {
        size: narrow ? as : ns, alpha: a * badge, maxW: W * 0.92,
        border: 'rgba(217,78,65,.5)', color: C.verm
      });
    }
    lgsTopStrip(['6 は偶数。でも 4 の倍数ではない'], a * 0.95,
      Math.max(hb - H * 0.005, narrow ? H * 0.135 : H * 0.145));
    if (hb < 0) return;
  }

  /* step1：正方形 ⊂ 長方形 の包含 */
  function lgs3CheckDraw(a, p) {
    var narrow = W < 620;
    var as = lgsAs(), ns = lgsVal(), f = fx();
    var hb = lgsHeading('内側がすっぽり入るなら、必ず正しい', a * 0.95, H * 0.05);
    var cx = W * 0.5, cy = narrow ? H * 0.54 : H * 0.55;
    var rw = Math.min(W * (narrow ? 0.80 : 0.60), H * (narrow ? 0.46 : 0.56));
    var rh = rw * 0.60;
    var rx = cx - rw * 0.5, ry = cy - rh * 0.5;
    var s = Math.min(rw * 0.36, rh * 0.56);
    var sx = rx + rw * 0.10, sy = ry + rh - s - rh * 0.10;
    var rv = lgsCue(p, 0.02, 0.24);
    var sq = lgsCue(p, 0.22, 0.46);
    var badge = lgsCue(p, 0.62, 0.88);

    /* 長方形 */
    if (rv > 0.01) {
      var box = [[rx, ry], [rx + rw, ry], [rx + rw, ry + rh], [rx, ry + rh], [rx, ry]];
      inkPts(box, { color: C.indigo, width: Math.max(1.6, 2.0 * f), jitter: 0.25, seed: 731, alpha: a * rv });
    }
    text('長方形', rx + rw * 0.72, ry + rh * 0.24, {
      size: narrow ? as + 1 : ns, weight: 700, color: C.indigo, alpha: a * rv, maxWidth: rw * 0.4
    });

    /* 正方形 */
    if (sq > 0.01) {
      ctx.save();
      ctx.globalAlpha = a * sq * 0.9;
      ctx.fillStyle = 'rgba(217,78,65,0.13)';
      ctx.fillRect(sx, sy, s, s);
      ctx.restore();
      var sqPts = [[sx, sy], [sx + s, sy], [sx + s, sy + s], [sx, sy + s], [sx, sy]];
      inkPts(sqPts, {
        color: C.verm, width: Math.max(1.6, 2.0 * f), jitter: 0.2, seed: 741, alpha: a * sq
      });
      text('正方形', sx + s * 0.5, sy + s + as * 1.25, {
        size: as + 1, weight: 700, color: C.verm, alpha: a * sq, maxWidth: rw * 0.5
      });
    }

    if (badge > 0.01) {
      pill(['正方形ならば長方形 → 正しい'], W * 0.5, narrow ? H * 0.865 : H * 0.88, {
        size: narrow ? as : ns, alpha: a * badge, maxW: W * 0.92,
        border: 'rgba(43,91,132,.42)', color: C.indigo
      });
    }
    lgsTopStrip(['内側（正方形）が外側（長方形）にすっぽり収まる'], a * 0.95,
      Math.max(hb - H * 0.005, narrow ? H * 0.135 : H * 0.145));
    if (hb < 0) return;
  }

  /* ================================================================== */
  /* Scene 4：スマホの頭脳も「はい・いいえ」のスイッチ                    */
  /* ================================================================== */
  function lgs4Enter(step) {
    lgsEnter(4);
    lgs4Reset();
    S.lgs4Step = step;
    S.lgs4P = 0;
  }
  function lgs4Tick(step, ms) {
    S.lgs4Step = step;
    S.lgs4P = clamp(ms / (S4_DUR[step] || 9500), 0, 1);
  }

  /* step0：AND と XOR の2つの基本スイッチ */
  function lgs4CpuDraw(a, p) {
    var narrow = W < 620;
    var as = lgsAs(), ns = lgsVal(), f = fx();
    var hb = lgsHeading('CPUの中は、単純なスイッチの集まり', a * 0.95, H * 0.05);
    var x0 = W * (narrow ? 0.07 : 0.11);
    var x1 = Math.min(W * (narrow ? 0.90 : 0.86), lgsRight());
    var bw = x1 - x0;
    var rows = [
      { kind: 'and', name: 'AND（両方オン）', desc: '1と1のときだけ光る' },
      { kind: 'xor', name: 'XOR（片方だけ）', desc: '0と1／1と0で光る' }
    ];
    var gw = Math.min(bw * (narrow ? 0.16 : 0.13), H * 0.105);
    var gh = gw * 0.95;
    var gx = x0 + bw * (narrow ? 0.34 : 0.36);
    var nodeX = x0 + bw * (narrow ? 0.10 : 0.10);
    var lampX = x0 + bw * (narrow ? 0.60 : 0.64);
    var seq = [[0, 0], [0, 1], [1, 0], [1, 1]];
    var sel = Math.floor(lgsCue(p, 0.02, 0.96) * 4.4) % 4;
    var A = seq[sel][0], B = seq[sel][1];
    var ycs = [H * 0.34, H * 0.66];

    for (var i = 0; i < 2; i++) {
      var r = rows[i];
      var yc = ycs[i];
      var yA = yc - gh * 0.30, yB = yc + gh * 0.30;
      var out = (r.kind === 'and') ? (A & B) : (A ^ B);
      text(r.name, x0 + bw * 0.5, yc - gh * 1.05, {
        size: Math.max(12, as + 1), weight: 700,
        color: r.kind === 'and' ? C.indigo : C.verm, alpha: a, maxWidth: bw
      });
      lgsDot(nodeX, yA, Math.max(4.5, 5.8 * f), A ? C.verm : C.light, a);
      lgsDot(nodeX, yB, Math.max(4.5, 5.8 * f), B ? C.verm : C.light, a);
      text('A=' + A, nodeX - as * 0.4, yA, {
        size: as, align: 'right', weight: 700, color: A ? C.verm : C.light,
        alpha: a, maxWidth: bw * 0.16
      });
      text('B=' + B, nodeX - as * 0.4, yB, {
        size: as, align: 'right', weight: 700, color: B ? C.verm : C.light,
        alpha: a, maxWidth: bw * 0.16
      });
      lgsWire([[nodeX, yA], [gx, yA]], A, a, 870 + i * 10);
      lgsWire([[nodeX, yB], [gx, yB]], B, a, 871 + i * 10);
      lgsGate(gx, yc, gw, gh, r.kind, a, C.ink);
      lgsWire([[gx + gw * 0.92, yc], [lampX - gh * 0.36, yc]], out, a, 872 + i * 10);
      lgsLamp(lampX, yc, Math.max(8, gh * 0.34), out, a);
      text(out ? 'ON' : 'OFF', lampX + Math.max(10, gh * 0.44) + as * 0.3, yc, {
        size: as, align: 'left', weight: 700, color: out ? C.verm : C.light,
        alpha: a, maxWidth: Math.max(30, x1 - lampX - gh * 0.5)
      });
      text(r.desc, x0 + bw * 0.5, yc + gh * 1.05, {
        size: as, color: C.light, alpha: a * 0.95, maxWidth: bw
      });
    }

    lgsTopStrip(['入力 A = ' + A + ' ／ B = ' + B + ' の組み合わせを順番に表示'], a * 0.95,
      Math.max(hb, narrow ? H * 0.135 : H * 0.145));
    lgsCaption(['「両方オン」「片方だけオン」だけの組み合わせ'], a * lgsCue(p, 0.70, 0.95));
  }

  /* step1：なぜ2つのスイッチで足し算ができるのか（1＋1＝10 の橋渡し） */
  function lgs4AdderDraw(a, p) {
    var narrow = W < 620;
    var as = lgsAs(), ns = lgsVal(), f = fx();
    var hb = lgsHeading('1＋1 が 10 になる理由', a * 0.95, H * 0.05);
    var caP = lgsCue(p, 0.03, 0.30);
    var caA = lgsCue(p, 0.24, 0.55);
    var caX = lgsCue(p, 0.48, 0.78);
    var caF = lgsCue(p, 0.72, 0.95);
    var i;

    /* --- 二進法の筆算（1＋1＝10） --- */
    var bx0 = W * 0.06;
    var bw = W * (narrow ? 0.88 : 0.34);
    var by0 = narrow ? Math.max(hb + H * 0.02, H * 0.15) : H * 0.205;
    var bh = H * (narrow ? 0.20 : 0.40);
    var cx1 = bx0 + bw * (narrow ? 0.64 : 0.62);
    var cx2 = cx1 - bw * (narrow ? 0.22 : 0.26);
    var ry0 = by0 + bh * 0.20;
    var ry1 = by0 + bh * 0.41;
    var ry2 = by0 + bh * 0.60;
    var lineY = by0 + bh * 0.72;
    var ry3 = by0 + bh * 0.87;

    if (caP > 0.01) {
      lgsFrame(bx0, by0, bw, bh, a * caP, 'rgba(34,34,34,.22)', 881);
      text('二進法の筆算', bx0 + bw * 0.5, by0 - as * 1.35, {
        size: Math.max(12, as + 1), weight: 700, alpha: a * caP, maxWidth: bw
      });
      text('くり上がり', bx0 + bw * 0.04, ry0, {
        size: as, align: 'left', color: C.verm, weight: 700,
        alpha: a * caP * 0.95, maxWidth: bw * 0.36
      });
      text('1', cx2, ry0, {
        size: ns, weight: 700, color: C.verm, alpha: a * caP, maxWidth: bw * 0.14
      });
      text('1', cx1, ry1, {
        size: ns, weight: 700, alpha: a * caP, maxWidth: bw * 0.14
      });
      text('+', cx1 - bw * 0.18, ry2, {
        size: ns, weight: 700, alpha: a * caP, maxWidth: bw * 0.10
      });
      text('1', cx1, ry2, {
        size: ns, weight: 700, alpha: a * caP, maxWidth: bw * 0.14
      });
      inkPts([[cx2 - bw * 0.10, lineY], [cx1 + bw * 0.10, lineY]], {
        color: C.ink, width: Math.max(1.2, 1.5 * f), jitter: 0.15, seed: 882, alpha: a * caP
      });
      text('1', cx2, ry3, {
        size: ns, weight: 700, color: C.verm, alpha: a * caP, maxWidth: bw * 0.14
      });
      text('0', cx1, ry3, {
        size: ns, weight: 700, color: C.verm, alpha: a * caP, maxWidth: bw * 0.14
      });
    }

    /* --- 2つの条件スイッチと、それぞれが受け持つ電球 --- */
    var x0 = W * (narrow ? 0.06 : 0.46);
    var x1 = Math.min(W * 0.94, lgsRight());
    var bw2 = x1 - x0;
    var gw = Math.min(bw2 * (narrow ? 0.20 : 0.15), H * (narrow ? 0.085 : 0.095));
    var gh = gw * 0.95;
    var nodeX = x0 + bw2 * (narrow ? 0.10 : 0.09);
    var gx = x0 + bw2 * (narrow ? 0.36 : 0.38);
    var lampX = x0 + bw2 * (narrow ? 0.68 : 0.70);
    var lr = Math.max(8, gh * 0.36);
    var rows = [
      { kind: 'and', on: true, name: '両方オン（AND）', cap: 'くり上がり 1', col: C.indigo },
      { kind: 'xor', on: false, name: '片方だけオン（XOR）', cap: '一の位 0', col: C.verm }
    ];
    var ycs = narrow ? [H * 0.50, H * 0.645] : [H * 0.285, H * 0.545];

    for (i = 0; i < 2; i++) {
      var r = rows[i];
      var al = a * (i === 0 ? caA : caX);
      if (al <= 0.01) continue;
      var yc = ycs[i];
      var yA = yc - gh * 0.30, yB = yc + gh * 0.30;
      text(r.name, x0, yc - gh * 1.28, {
        size: narrow ? as : Math.max(12, as + 0.5), align: 'left', weight: 700,
        color: r.col, alpha: al, maxWidth: bw2 * 0.94
      });
      lgsDot(nodeX, yA, Math.max(4.5, 5.8 * f), C.verm, al);
      lgsDot(nodeX, yB, Math.max(4.5, 5.8 * f), C.verm, al);
      if (narrow) {
        text('1', nodeX - as * 0.55, yA, {
          size: as, align: 'right', weight: 700, color: C.verm, alpha: al, maxWidth: W * 0.06
        });
        text('1', nodeX - as * 0.55, yB, {
          size: as, align: 'right', weight: 700, color: C.verm, alpha: al, maxWidth: W * 0.06
        });
      } else {
        text('A=1', nodeX - as * 0.5, yA, {
          size: as, align: 'right', weight: 700, color: C.verm, alpha: al, maxWidth: bw2 * 0.18
        });
        text('B=1', nodeX - as * 0.5, yB, {
          size: as, align: 'right', weight: 700, color: C.verm, alpha: al, maxWidth: bw2 * 0.18
        });
      }
      lgsWire([[nodeX, yA], [gx, yA]], true, al, 883 + i * 10);
      lgsWire([[nodeX, yB], [gx, yB]], true, al, 884 + i * 10);
      lgsGate(gx, yc, gw, gh, r.kind, al, C.ink);
      text(r.kind === 'and' ? 'AND' : 'XOR', gx - as * 0.55, yc, {
        size: as, align: 'right', color: C.light, weight: 700, alpha: al, maxWidth: as * 4
      });
      lgsWire([[gx + gw * 0.92, yc], [lampX - lr, yc]], r.on, al, 885 + i * 10);
      lgsLamp(lampX, yc, lr, r.on, al);
      text(r.cap, lampX + lr + as * 0.5, yc, {
        size: narrow ? as : Math.max(12, as + 0.5), align: 'left', weight: 700,
        color: r.col, alpha: al,
        maxWidth: Math.max(24, x1 - (lampX + lr + as * 0.5))
      });
    }

    if (caF > 0.01) {
      text('入力はどちらも 1 → 一の位 0・くり上がり 1', W * 0.5, H * 0.725, {
        size: narrow ? as : Math.max(12, as + 0.5), color: C.light,
        alpha: a * caF * 0.95, maxWidth: W * 0.92
      });
      if (narrow) {
        pill(['1＋1 ＝ 10（二進法）＝ 2'], W * 0.5, H * 0.795, {
          size: ns, alpha: a * caF, maxW: W * 0.86,
          border: 'rgba(217,78,65,.45)', color: C.verm
        });
      } else {
        text('1＋1 ＝ 10（二進法）＝ 2', W * 0.5, H * 0.79, {
          size: ns + 1, weight: 700, color: C.verm, alpha: a * caF, maxWidth: W * 0.8
        });
      }
    }
    lgsCaption(['「両方オン」がくり上がり、「片方だけオン」が一の位を分担する'],
      a * caF, C.ink, H * (narrow ? 0.925 : 0.918));
  }

  /* step2：半加算器。2つの電球が足し算になる */
  function lgs4PlayDraw(a) {
    var narrow = W < 620;
    var as = lgsAs(), ns = lgsVal(), f = fx();
    var rs = Math.max(0, sliderReserve());
    var bot = H - rs;
    var k = clamp(Math.round(S.lgsGate || 0), 0, 3);
    var seq = [[0, 0], [0, 1], [1, 0], [1, 1]];
    var A = seq[k][0], B = seq[k][1];
    var sum = A ^ B, carry = A & B;

    var x0 = W * (narrow ? 0.06 : 0.06);
    var x1 = narrow ? W * 0.94 : W * 0.54;
    var y0 = H * 0.24;
    var y1 = narrow ? bot * 0.70 : H * 0.70;
    var bw = x1 - x0, bh = y1 - y0;
    var cy = (y0 + y1) * 0.5;
    var yX = cy - bh * 0.22, yAnd = cy + bh * 0.22;
    var gw = Math.min(bw * (narrow ? 0.20 : 0.24), bh * 0.28);
    var gh = gw * 0.95;
    var gx = x0 + bw * (narrow ? 0.34 : 0.36);
    var nodeX = x0 + bw * 0.04;
    var lampX = x0 + bw * (narrow ? 0.72 : 0.78);
    var i;

    /* 入力 */
    var inputs = [['A', yX, A], ['B', yAnd, B]];
    for (i = 0; i < 2; i++) {
      lgsDot(nodeX, inputs[i][1], Math.max(5, 6.4 * f), inputs[i][2] ? C.verm : C.light, a);
      text(inputs[i][0], nodeX - ns * 0.55, inputs[i][1], {
        size: ns, weight: 700, align: 'right', alpha: a, maxWidth: W * 0.1
      });
      text(String(inputs[i][2]), nodeX, inputs[i][1] + as * 1.4, {
        size: as, color: inputs[i][2] ? C.verm : C.light, alpha: a, maxWidth: W * 0.1
      });
    }

    /* 分岐して2つのゲートへ */
    var xSplitA = x0 + bw * 0.14;
    var xSplitB = x0 + bw * 0.20;
    lgsWire([[nodeX, yX], [xSplitA, yX]], A, a, 831);
    lgsWire([[nodeX, yAnd], [xSplitB, yAnd]], B, a, 832);
    lgsWire([[xSplitA, yX], [xSplitA, yX - gh * 0.25], [gx, yX - gh * 0.25]], A, a, 833);
    lgsWire([[xSplitA, yX], [xSplitA, yAnd - gh * 0.25], [gx, yAnd - gh * 0.25]], A, a, 834);
    lgsWire([[xSplitB, yAnd], [xSplitB, yX + gh * 0.25], [gx, yX + gh * 0.25]], B, a, 835);
    lgsWire([[xSplitB, yAnd], [xSplitB, yAnd + gh * 0.25], [gx, yAnd + gh * 0.25]], B, a, 836);

    /* ゲート（上：XOR＝1の位、下：AND＝くり上がり） */
    lgsGate(gx, yX, gw, gh, 'xor', a, C.ink);
    lgsGate(gx, yAnd, gw, gh, 'and', a, C.ink);
    text('XOR', gx - ns * 0.45, yX, {
      size: Math.max(9.5, gh * 0.44), align: 'right', color: C.light, alpha: a, maxWidth: gw
    });
    text('AND', gx - ns * 0.45, yAnd, {
      size: Math.max(9.5, gh * 0.44), align: 'right', color: C.light, alpha: a, maxWidth: gw
    });

    /* 電球 */
    var lr = Math.max(8, gh * 0.34);
    lgsWire([[gx + gw * 0.94, yX], [lampX - lr, yX]], sum, a, 841);
    lgsWire([[gx + gw * 0.94, yAnd], [lampX - lr, yAnd]], carry, a, 842);
    lgsLamp(lampX, yX, lr, sum, a);
    lgsLamp(lampX, yAnd, lr, carry, a);
    text(narrow ? '1の位 S' : 'S（1の位）', lampX + lr + as * 0.5, yX, {
      size: as, align: 'left', alpha: a, maxWidth: W * 0.2
    });
    text(narrow ? 'くり上がり C' : 'C（くり上がり）', lampX + lr + as * 0.5, yAnd, {
      size: as, align: 'left', alpha: a, maxWidth: W * 0.24
    });

    /* 式 */
    var eq = A + ' + ' + B + ' = (' + carry + '' + sum + ')₂ = ' + (A + B);
    if (narrow) {
      pill([eq], W * 0.5, bot * 0.82, {
        size: ns, alpha: a, maxW: W * 0.86, border: 'rgba(217,78,65,.4)', color: C.verm
      });
    } else {
      text(eq, (x0 + x1) * 0.5, bot * 0.79, {
        size: ns + 1, weight: 700, color: C.verm, alpha: a, maxWidth: bw
      });
    }

    /* 真理値表（PCのみ） */
    if (!narrow) {
      var tx0 = W * 0.60, tx1 = Math.min(W * 0.94, lgsRight());
      var ty0 = H * 0.26, ty1 = H * 0.72;
      var tw = tx1 - tx0;
      var rowH = Math.min((ty1 - ty0) / 5, H * 0.085);
      var headH = rowH * 0.85;
      var tsz = Math.min(ns, rowH * 0.45);
      var head = ['A', 'B', 'S', 'C'];
      var rows = [[0, 0, 0, 0], [0, 1, 1, 0], [1, 0, 1, 0], [1, 1, 0, 1]];
      text('真理値表', tx0 + tw * 0.5, ty0 - rowH * 0.30, {
        size: Math.max(12, as + 1), weight: 700, alpha: a, maxWidth: tw
      });
      for (i = 0; i < 4; i++) {
        text(head[i], tx0 + tw * (0.16 + i * 0.23), ty0 + headH * 0.5, {
          size: Math.max(9.5, tsz * 0.9), color: C.light, weight: 700, alpha: a, maxWidth: tw * 0.2
        });
      }
      for (i = 0; i < 4; i++) {
        var ry = ty0 + headH + rowH * i;
        if (i === k) {
          ctx.save();
          ctx.globalAlpha = a * 0.13;
          ctx.fillStyle = C.verm;
          ctx.fillRect(tx0, ry, tw, rowH);
          ctx.restore();
        }
        inkPts([[tx0, ry], [tx0 + tw, ry]], {
          color: C.ink, width: 1, jitter: 0.1, seed: 860 + i, alpha: a * 0.22
        });
        for (var j = 0; j < 4; j++) {
          var outv = rows[i][j];
          text(String(outv), tx0 + tw * (0.16 + j * 0.23), ry + rowH * 0.5, {
            size: tsz, weight: j >= 2 ? 700 : 600,
            color: j >= 2 ? (outv ? C.verm : C.light) : C.ink,
            alpha: a * (i === k ? 1 : 0.86), maxWidth: tw * 0.2
          });
        }
      }
      text('S ＝ 片方だけ ／ C ＝ 両方', tx0 + tw * 0.5, ty0 + headH + rowH * 4 + tsz * 1.4, {
        size: as, alpha: a * 0.9, color: C.light, maxWidth: tw
      });
    }

    lgsTopStrip(['入力 A = ' + A + '・B = ' + B + ' ／ 和 ' + sum + '・くり上がり ' + carry],
      a * 0.95, narrow ? H * 0.045 : H * 0.075);
  }

  /* step3：自動ブレーキの条件フロー */
  function lgs4AutoDraw(a, p) {
    var narrow = W < 620;
    var as = lgsAs(), ns = lgsVal(), f = fx();
    var hb = lgsHeading('3つの条件がそろえば、車は自動で止まる', a * 0.95, H * 0.05);
    var conds = ['障害物あり？', '速度 10km/h 以上？', 'ブレーキ未操作？'];
    var bot = H * (narrow ? 0.90 : 0.86);
    var top = Math.max(hb + H * 0.02, H * 0.22);
    var bh = narrow ? H * 0.100 : Math.min(H * 0.105, (bot - top) / 5.6);
    var bw = Math.min(W * (narrow ? 0.82 : 0.56), 360);
    var cx = W * 0.5;
    var i;

    for (i = 0; i < 3; i++) {
      var on = lgsCue(p, 0.05 + i * 0.20, 0.16 + i * 0.20);
      if (on <= 0.01) continue;
      var y = top + i * (bh * 1.42);
      lgsFrame(cx - bw / 2, y, bw, bh, a * on, 'rgba(34,34,34,.2)', 801 + i);
      text(conds[i], cx, y + bh * 0.5, {
        size: Math.min(ns, bh * 0.42), weight: 700, alpha: a * on, maxWidth: bw * 0.9
      });
      var ay0 = y + bh, ay1 = y + bh * 1.40;
      lineWithArrow(cx, ay0, cx, ay1, C.verm, Math.max(1.2, 1.6 * f), a * on);
      if (bh > 40) {
        text('はい', cx + as * 1.5, (ay0 + ay1) * 0.5, {
          size: as, color: C.verm, alpha: a * on, maxWidth: W * 0.2
        });
      }
    }

    var fin = lgsCue(p, 0.70, 0.90);
    if (fin > 0.01) {
      var fy = top + 3 * (bh * 1.42);
      var fy2 = Math.min(fy + bh * 1.0, bot);
      ctx.save();
      ctx.globalAlpha = a * fin;
      ctx.fillStyle = 'rgba(217,78,65,.14)';
      roundRectPath(cx - bw / 2, fy, bw, fy2 - fy, Math.min(10, bh * 0.3));
      ctx.fill();
      ctx.strokeStyle = 'rgba(217,78,65,.55)';
      ctx.lineWidth = Math.max(1.2, 1.6 * f);
      ctx.stroke();
      ctx.restore();
      text('自動ブレーキ 作動', cx, (fy + fy2) * 0.5, {
        size: Math.min(ns + 1, bh * 0.44), weight: 700, color: C.verm,
        alpha: a * fin, maxWidth: bw * 0.94
      });
    }

    lgsTopStrip(['3つの条件が順にすべて「はい」なら作動'], a * 0.95,
      Math.max(hb, narrow ? H * 0.135 : H * 0.145));
    lgsCaption(['条件の組み合わせが、安全な自動判断を支える'], a * lgsCue(p, 0.86, 0.99),
      C.ink, H * (narrow ? 0.945 : 0.918));
  }

  /* ================================================================== */
  /* Scene 5：まとめ                                                      */
  /* ================================================================== */
  function lgs5Enter(step) {
    lgsEnter(5);
    lgs5Reset();
    S.lgs5Step = step;
    S.lgs5P = 0;
  }
  function lgs5Tick(step, ms) {
    S.lgs5Step = step;
    S.lgs5P = clamp(ms / (S5_DUR[step] || 9500), 0, 1);
  }

  /* まとめカードの小さな線画 */
  function lgsCardGlyph(kind, x, y, s, alpha) {
    if (alpha <= 0.01) return;
    var f = fx();
    if (kind === 0) {
      /* 2つの円（絞り込み） */
      lgsCircle(x - s * 0.34, y, s * 0.62, alpha, 901, C.indigo, Math.max(1.2, 1.4 * f));
      lgsCircle(x + s * 0.34, y, s * 0.62, alpha, 911, C.indigo, Math.max(1.2, 1.4 * f));
    } else if (kind === 1) {
      /* 内側に小さな円（反例） */
      lgsCircle(x, y, s * 0.80, alpha, 921, C.indigo, Math.max(1.2, 1.4 * f));
      lgsCircle(x - s * 0.18, y + s * 0.10, s * 0.36, alpha, 931, C.verm, Math.max(1.2, 1.4 * f));
      lgsDot(x + s * 0.40, y - s * 0.40, Math.max(2.2, 3.0 * f), C.verm, alpha);
    } else {
      /* 論理ゲート（スイッチ） */
      lgsGate(x - s * 0.30, y, s * 1.10, s * 1.00, 'and', alpha, C.ink);
      inkPts([[x - s * 0.95, y - s * 0.26], [x - s * 0.55, y - s * 0.26]], {
        color: C.verm, width: Math.max(1.2, 1.5 * f), jitter: 0.1, seed: 941, alpha: alpha
      });
      inkPts([[x - s * 0.95, y + s * 0.26], [x - s * 0.55, y + s * 0.26]], {
        color: C.verm, width: Math.max(1.2, 1.5 * f), jitter: 0.1, seed: 942, alpha: alpha
      });
    }
  }

  function lgsCard(x, y, w, h, title, sub, kind, alpha) {
    if (alpha <= 0.01) return;
    lgsFrame(x, y, w, h, alpha, 'rgba(34,34,34,.22)', 0);
    var gs = Math.min(w, h) * 0.20;
    var narrow = W < 620;
    if (narrow) {
      lgsCardGlyph(kind, x + w * 0.16, y + h * 0.50, gs, alpha);
      text(title, x + w * 0.30, y + h * 0.34, {
        size: Math.max(12, lgsTitle() * 0.82), weight: 700, align: 'left',
        alpha: alpha, maxWidth: w * 0.66
      });
      text(sub, x + w * 0.30, y + h * 0.68, {
        size: lgsNote(), align: 'left', alpha: alpha * 0.9, color: C.light, maxWidth: w * 0.66
      });
    } else {
      lgsCardGlyph(kind, x + w * 0.20, y + h * 0.34, gs, alpha);
      text(title, x + w * 0.50, y + h * 0.62, {
        size: Math.max(12, lgsTitle() * 0.88), weight: 700, alpha: alpha, maxWidth: w * 0.90
      });
      text(sub, x + w * 0.50, y + h * 0.82, {
        size: lgsNote(), alpha: alpha * 0.9, color: C.light, maxWidth: w * 0.90
      });
    }
  }

  function lgs5RecapDraw(a, p) {
    var narrow = W < 620;
    var hb = lgsHeading('3つの場面、1つの道具', a * 0.95, H * 0.06);
    var i;
    var titles = ['検索の絞り込み', '反例で見抜く', 'スイッチで判断'];
    var subs = ['かつ・または・でない', 'たった1つの例外', 'CPU・自動ブレーキ'];
    if (narrow) {
      var cw = W * 0.86, chh = H * 0.145, gap = H * 0.026;
      var y0 = Math.max(hb + H * 0.02, H * 0.24);
      for (i = 0; i < 3; i++) {
        lgsCard(W * 0.07, y0 + i * (chh + gap), cw, chh, titles[i], subs[i], i,
          a * lgsCue(p, 0.10 + i * 0.20, 0.34 + i * 0.20));
      }
    } else {
      var gapX = W * 0.018;
      var cardW = (W * 0.88 - gapX * 2) / 3;
      var cardH = H * 0.34;
      var cy0 = Math.max(hb + H * 0.03, H * 0.28);
      for (i = 0; i < 3; i++) {
        lgsCard(W * 0.06 + i * (cardW + gapX), cy0, cardW, cardH, titles[i], subs[i], i,
          a * lgsCue(p, 0.10 + i * 0.20, 0.34 + i * 0.20));
      }
    }
    lgsCaption(['検索も、反例も、スマホの頭脳も、車のブレーキも'], a * lgsCue(p, 0.58, 0.88) * 0.95);
  }

  function lgs5CloseDraw(a, p) {
    var narrow = W < 620;
    var as = lgsAs(), ns = lgsVal(), f = fx();
    var hb = lgsHeading('正確な条件が、安全な判断を支える', a * 0.95, H * 0.07);
    var steps = ['はい・いいえ', '組み合わせ', '正しい判断'];
    var i;
    var cy = narrow ? H * 0.38 : H * 0.40;

    if (narrow) {
      for (i = 0; i < 3; i++) {
        var on = a * lgsCue(p, 0.06 + i * 0.18, 0.26 + i * 0.18);
        pill([steps[i]], W * 0.5, cy + i * H * 0.105, {
          size: ns, alpha: on, maxW: W * 0.62,
          color: i === 1 ? C.verm : C.indigo,
          border: i === 1 ? 'rgba(217,78,65,.45)' : 'rgba(43,91,132,.35)'
        });
        if (i < 2) {
          lineWithArrow(W * 0.5, cy + i * H * 0.105 + ns * 1.2, W * 0.5,
            cy + (i + 1) * H * 0.105 - ns * 1.2, C.verm, Math.max(1.2, 1.6 * f),
            a * lgsCue(p, 0.12 + i * 0.18, 0.30 + i * 0.18));
        }
      }
      text('論理 ＝ はい・いいえを組み合わせる土台', W * 0.5, H * 0.735, {
        size: Math.max(16, 13.5 * f), weight: 700, alpha: a * 0.95, maxWidth: W * 0.94
      });
      lgsCaption(['詳しい証明の仕方は、これから学べば大丈夫'], a * 0.9, C.ink, H * 0.90);
      return;
    }

    var gapX = W * 0.06;
    var pw = W * 0.20;
    var total = pw * 3 + gapX * 2;
    var px = (W - total) * 0.5;
    for (i = 0; i < 3; i++) {
      var on2 = a * lgsCue(p, 0.06 + i * 0.18, 0.26 + i * 0.18);
      var bx = px + i * (pw + gapX);
      lgsFrame(bx, cy - H * 0.06, pw, H * 0.12, on2,
        i === 1 ? 'rgba(217,78,65,.42)' : 'rgba(43,91,132,.35)', 0);
      text(steps[i], bx + pw * 0.5, cy, {
        size: ns, weight: 700, alpha: on2,
        color: i === 1 ? C.verm : C.indigo, maxWidth: pw * 0.9
      });
      if (i < 2) {
        lineWithArrow(bx + pw + gapX * 0.15, cy, bx + pw + gapX * 0.85, cy,
          C.verm, Math.max(1.3, 1.7 * f), a * lgsCue(p, 0.14 + i * 0.18, 0.32 + i * 0.18));
      }
    }

    text('論理 ＝ はい・いいえの条件で正しく判断する道具', W * 0.5, H * 0.635, {
      size: Math.max(16, 14.5 * f), weight: 700, alpha: a * lgsCue(p, 0.48, 0.78),
      maxWidth: W * 0.92
    });
    lgsCaption(['詳しい証明の仕方は、これから学べば大丈夫',
      '論理は、曖昧さをなくして正確な判断を支える土台です'],
      a * lgsCue(p, 0.62, 0.95), C.ink, H * 0.865);
    if (hb < 0) return;
  }

  function lgsDrawScene(n, a) {
    var step = S['lgs' + n + 'Step'] | 0;
    var p = S['lgs' + n + 'P'] || 0;
    if (n === 1) {
      if (step === 0) lgs1DefDraw(a, p);
      else if (step === 1) lgs1SearchDraw(a, p);
      else lgs1BridgeDraw(a, p);
    } else if (n === 2) {
      if (step === 0) lgs2VennDraw(a, p);
      else if (step === 1) lgs2PlayDraw(a);
      else lgs2RangeDraw(a, p);
    } else if (n === 3) {
      if (step === 0) lgs3CounterDraw(a, p);
      else lgs3CheckDraw(a, p);
    } else if (n === 4) {
      if (step === 0) lgs4CpuDraw(a, p);
      else if (step === 1) lgs4AdderDraw(a, p);
      else if (step === 2) lgs4PlayDraw(a);
      else lgs4AutoDraw(a, p);
    } else if (n === 5) {
      if (step === 0) lgs5RecapDraw(a, p);
      else lgs5CloseDraw(a, p);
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
    var m = lgs2Mode();
    return '条件「' + m.mode.name + '」 ／ ' + m.mode.hit + ' 件';
  }
  function lgsGateText() {
    var s = clamp(Math.round(S.lgsGate || 0), 0, 3);
    var seq = [[0, 0], [0, 1], [1, 0], [1, 1]];
    var A = seq[s][0], B = seq[s][1];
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
      hint: 'スライダー（または ← → キー）で「かつ／または／Aでない／Aのみ」を切り替えると、ベン図の塗られる場所とヒット件数が同時に変わります。',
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
  /* 14ステップ                                                          */
  /* ================================================================== */
  var STEPS_LOGIC_STD = [
    /* ---- Scene 1：論理ってざっくり何？ ---- */
    {
      id: 'lgs1-def', unit: 'logic_std', scene: 1, dur: 10000, voiceAt: 0.25,
      speech: '論理は、ざっくり言うと「はい、つまり正しいか、いいえ、つまり間違いか」の条件を正確に組み合わせて、迷わず正しい判断を導くための道具です。',
      enter: function () { lgs1Enter(0); },
      tick: function (p, ms) { lgs1Tick(0, ms); }
    },
    {
      id: 'lgs1-search', unit: 'logic_std', scene: 1, dur: 10500, voiceAt: 0.25,
      speech: 'ネット通販で「送料無料、かつ、評価四以上」とチェックを入れると、欲しい商品だけが一瞬で残ります。コンピュータに間違いなく考えてもらうための言葉、それが論理なんです。',
      enter: function () { lgs1Enter(1); },
      tick: function (p, ms) { lgs1Tick(1, ms); }
    },
    {
      id: 'lgs1-bridge', unit: 'logic_std', scene: 1, dur: 7500, voiceAt: 0.25,
      speech: '難しい記号や専門用語の暗記は今は不要です。「条件の重なりを正しく整理する道具」とだけ知っていれば、世の中の使い道が見えてきます。',
      enter: function () { lgs1Enter(2); },
      tick: function (p, ms) { lgs1Tick(2, ms); }
    },
    /* ---- Scene 2：条件を組み合わせて欲しい答えを絞り込む ---- */
    {
      id: 'lgs2-venn', unit: 'logic_std', scene: 2, dur: 10000, voiceAt: 0.25,
      speech: '二つの丸が重なる場所が「かつ」、どちらかに入ればよいのが「または」、丸の外側が「ではない」。図にすると条件の重なりが一目で見えます。',
      enter: function () { lgs2Enter(0); },
      tick: function (p, ms) { lgs2Tick(0, ms); }
    },
    {
      id: 'lgs2-play', unit: 'logic_std', scene: 2, dur: 7000, voiceAt: 0.25,
      interactive: true, interactiveKind: 'lgs_venn',
      speech: '条件の組み合わせをスライダーで切り替えて、ベン図の塗られる場所とヒット件数がどう変わるか確かめてみましょう。',
      enter: function () { lgs2Enter(1); },
      tick: function (p, ms) { lgs2Tick(1, ms); }
    },
    {
      id: 'lgs2-range', unit: 'logic_std', scene: 2, dur: 10500, voiceAt: 0.25,
      speech: '一冊百八十円のノートを買うとき、予算が九百五十円以内なら買えるのは五冊まで。さらに最低三冊は必要という条件を重ねると、数直線の上で重なった三冊から五冊の範囲に迷わず絞り込めるんです。',
      enter: function () { lgs2Enter(2); },
      tick: function (p, ms) { lgs2Tick(2, ms); }
    },
    /* ---- Scene 3：思い込みやウソを反例で見抜く ---- */
    {
      id: 'lgs3-counter', unit: 'logic_std', scene: 3, dur: 10000, voiceAt: 0.25,
      speech: '「偶数ならば必ず四の倍数である」という主張は正しいでしょうか。六のように、当てはまらない例、反例がたった一つ見つかれば、その主張は間違いとハッキリ決まります。',
      enter: function () { lgs3Enter(0); },
      tick: function (p, ms) { lgs3Tick(0, ms); }
    },
    {
      id: 'lgs3-check', unit: 'logic_std', scene: 3, dur: 9500, voiceAt: 0.25,
      speech: '逆に、内側の丸が外側にすっぽり入るときは必ず正しい。条件の包含関係を絵で見抜ければ、日常の思い込みや議論のすり替えにもだまされなくなります。',
      enter: function () { lgs3Enter(1); },
      tick: function (p, ms) { lgs3Tick(1, ms); }
    },
    /* ---- Scene 4：スマホの頭脳も「はい・いいえ」のスイッチ ---- */
    {
      id: 'lgs4-cpu', unit: 'logic_std', scene: 4, dur: 10000, voiceAt: 0.25,
      speech: 'スマホやパソコンの頭脳であるCPUの中にあるのは、実は「両方オンなら光るスイッチ」や「片方だけオンなら光るスイッチ」といった、単純な条件スイッチの集まりだけなんです。',
      enter: function () { lgs4Enter(0); },
      tick: function (p, ms) { lgs4Tick(0, ms); }
    },
    {
      id: 'lgs4-adder', unit: 'logic_std', scene: 4, dur: 11500, voiceAt: 0.25,
      speech: 'ゼロと一だけで数を表す二進法では、一たす一は一の位がゼロになり、次の位へ一がくり上がります。つまり「両方オンなら光るスイッチ」がくり上がり、「片方だけオンなら光るスイッチ」が一の位。たった二つの条件スイッチを組み合わせるだけで、足し算回路ができてしまうんです。',
      enter: function () { lgs4Enter(1); },
      tick: function (p, ms) { lgs4Tick(1, ms); }
    },
    {
      id: 'lgs4-play', unit: 'logic_std', scene: 4, dur: 7000, voiceAt: 0.25,
      interactive: true, interactiveKind: 'lgs_gate',
      speech: '二つの入力スイッチの組み合わせをスライダーで切り替えて、くり上がりと一の位の電球がどう光るか試してみましょう。',
      enter: function () { lgs4Enter(2); },
      tick: function (p, ms) { lgs4Tick(2, ms); }
    },
    {
      id: 'lgs4-auto', unit: 'logic_std', scene: 4, dur: 9500, voiceAt: 0.25,
      speech: 'この単純な条件スイッチを何億個も組み合わせるだけで、複雑な計算も、ゲームの映像も、車の自動ブレーキや医療の診断支援まで全部安全に動いているんです。',
      enter: function () { lgs4Enter(3); },
      tick: function (p, ms) { lgs4Tick(3, ms); }
    },
    /* ---- Scene 5：まとめ ---- */
    {
      id: 'lgs5-recap', unit: 'logic_std', scene: 5, dur: 9500, voiceAt: 0.25,
      speech: 'ネット検索の絞り込みも、思い込みを見抜く反例も、スマホの頭脳や車の自動ブレーキも。すべて「はい・いいえ」を組み合わせる論理の力でした。',
      enter: function () { lgs5Enter(0); },
      tick: function (p, ms) { lgs5Tick(0, ms); }
    },
    {
      id: 'lgs5-close', unit: 'logic_std', scene: 5, dur: 7500, voiceAt: 0.25,
      speech: '詳しい証明の仕方はこれから学べば大丈夫。論理は、曖昧さをなくして正確な判断を支えるための土台です。',
      enter: function () { lgs5Enter(1); },
      tick: function (p, ms) { lgs5Tick(1, ms); }
    }
  ];

  /* ================================================================== */
  /* 高校数学メモ（シーンごとに平易なひとこと）                            */
  /* ================================================================== */
  var LGS_MATH_NOTES = {
    1: {
      title: '条件は「はい・いいえ」で表せる',
      eqs: '条件 A を満たす → はい（真）\n満たさない → いいえ（偽）',
      body: '論理は、あいまいな言葉を「正しい／間違い」の2通りに置き換え、組み合わせて判断する道具です。'
    },
    2: {
      title: 'かつ・または・でない',
      eqs: 'A かつ B：両方に入る部分\nA または B：どちらかに入る部分\nA でない：A の外側',
      body: '条件を重ねた図（ベン図）や数直線で、重なった範囲だけを答えとして選び出します。'
    },
    3: {
      title: '反例と包含関係',
      eqs: '「A ならば B」が偽 ⇔ 反例が1つ以上ある\nすべての A が B の中にあれば真',
      body: '1つでも当てはまらない例が見つかれば偽。逆に、A が B にすっぽり収まれば必ず真です。'
    },
    4: {
      title: '論理ゲートと足し算',
      eqs: '1の位 S ＝ A XOR B（片方だけ1）\nくり上がり C ＝ A AND B（両方1）\n1 + 1 = 10（二進法）',
      body: '「はい・いいえ」のスイッチを組み合わせるだけで、コンピュータの計算回路が作れます。'
    },
    5: {
      title: '論理のまとめ',
      eqs: '条件を整理 → 組み合わせ → 正しい判断',
      body: '検索も、議論のチェックも、安全な自動判断も、すべて正確な条件の組み合わせが土台になっています。'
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
    title: '論理 — 「はい・いいえ」の条件で正しく判断する道具',
    short: '論理',
    sub: '— 条件を組み合わせて迷わず答えを絞る',
    sceneTitles: {
      1: '論理ってざっくり何？',
      2: '条件を組み合わせて欲しい答えを絞り込む',
      3: '思い込みやウソを「たった一つの反例」で見抜く',
      4: 'スマホの頭脳も「はい・いいえ」のスイッチ',
      5: 'まとめ：正確な条件が安全な判断を支える'
    },
    total: 5,
    endTitle: 'はい・いいえの条件で、迷わず正しく判断する',
    endText: 'ネット検索の絞り込みも、思い込みを見抜く反例も、スマホの頭脳や車の自動ブレーキも。すべて「はい・いいえ」を組み合わせる論理の力でした。',
    canvasLabel: '紙に描いた手描き風のアニメーション。検索のチェック条件と残る商品、条件を増やすほど減る候補の棒グラフ、2つの円のベン図と件数、数直線上の2条件の重なり、偶数と4の倍数の包含と反例6、正方形と長方形の包含、AND・XORのスイッチと電球、入力で変わる足し算回路と真理値表、自動ブレーキの条件フロー、まとめの3枚のカードを5つのシーンで表示します。',
    /* 厳密版（logic）の事例図鑑アイコンを遅延参照する（未登録なら null） */
    exGlyph: function (a, b, c, d, e) {
      return UNITS.logic && UNITS.logic.exGlyph ? UNITS.logic.exGlyph(a, b, c, d, e) : null;
    },
    steps: STEPS_LOGIC_STD,
    audioMs: STD_AUDIO_MS,
    prompts: LGS_PROMPTS,
    mathNotes: LGS_MATH_NOTES,
    missionGoals: LGS_MISSION_GOALS,
    draw: function () {
      var i;
      for (i = 1; i <= 5; i++) {
        if (S['lgs' + i + 'A'] > 0.01) lgsDrawScene(i, S['lgs' + i + 'A']);
      }
    },
    resetState: function () { lgsResetAll(); },
    resetStep: function (st) { lgsResetStep(st); },
    alphas: [
      ['lgs1A', 'lgs1AT'], ['lgs2A', 'lgs2AT'], ['lgs3A', 'lgs3AT'],
      ['lgs4A', 'lgs4AT'], ['lgs5A', 'lgs5AT']
    ]
  });
}());
