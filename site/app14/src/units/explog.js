/*
 * 単元5「指数・対数 — 爆発する変化をものさしに収める」
 *   設計書: docs/数学は世の中でどのように使われるか 残り単元/5_ai.md
 *   このファイルは registerExternalUnit({...}) を1回呼ぶだけの独立した断片。
 *   状態は S.el* / S.el.*（接頭辞 el）。数値は下の定数だけを単一ソースにする。
 *   文字は「軸ラベル9.5px以上／主要な数値11px以上／見出し16px以上」を下限にする。
 */
(function () {
  /* ================================================================== */
  /* 数値モデル（単一ソース）                                            */
  /* ================================================================== */
  var EL_D0MM = 0.1;            /* 紙の初期厚さ 0.1mm（=10^-4 m） */
  var EL_A0 = 100;              /* 複利の元本（万円） */
  var EL_C14 = 5730;            /* 炭素14の半減期（年） */
  var EL_S3V = [1, 10, 100, 1000, 10000];
  var EL_S3NAME = ['ビー玉', 'ノート', '人', 'バス', '鉄塔'];
  var EL_S3VAL = ['1cm', '10cm', '1m', '10m', '100m'];
  var EL_M_MIN = 3.0, EL_M_MAX = 9.0, EL_M_REF = 5.0;
  var EL_SEARCH_N = 1000000;
  var EL_I0 = 10, EL_I_RATE = 1.4;   /* 感染者数 I(t)=10*1.4^t */

  /* ================================================================== */
  /* 文字サイズと小さな道具                                              */
  /* ================================================================== */
  function elNarrow() { return W < 620; }

  /* 画面幅のスケール。狭幅でも下限を割らない（文字を縮めて逃げない） */
  function elS() { return clamp(W / 1000, 0.86, 1.06); }

  function elAxFs() { return Math.max(9.5, 11.2 * elS()); }    /* 軸・注記 */
  function elLabFs() { return Math.max(10.6, 12.8 * elS()); }  /* ラベル */
  function elNumFs() { return Math.max(11.6, 14.4 * elS()); }  /* 主要な数値 */
  function elTtlFs() { return Math.max(16, 16.4 * elS()); }    /* 見出し */
  function elBigFs() { return Math.max(15, 20 * elS()); }      /* 大きな数値 */

  /* 右下の再生ボタンに図を重ねない右端 */
  function elSafeRight(x1) {
    if (stagePlay && canvas && !stagePlay.hidden) {
      var cr = canvas.getBoundingClientRect();
      var br = stagePlay.getBoundingClientRect();
      if (cr.width > 1 && br.width > 1) {
        var lim = (br.left - cr.left) * (W / cr.width) - 28;
        if (lim > 40 && lim < x1) return lim;
      }
    }
    if (W >= 620) return x1;
    return Math.min(x1, W - 56);
  }

  function elTitle(str, a) {
    text(str, W / 2, H * (elNarrow() ? 0.085 : 0.075), {
      size: elTtlFs(), weight: 700, alpha: a * 0.85, maxWidth: W * 0.94
    });
  }

  /* 目盛り線（tick）。dir: 1=下向き, -1=上向き */
  function elTickLine(x, y, dir, len, a, w) {
    inkPts([[x, y], [x, y + dir * len]], {
      color: C.ink, width: w || 1.1, jitter: 0.12, seed: Math.round(x + y), alpha: a * 0.55
    });
  }

  function elAxisL(box, a) {
    inkPts([[box.x0, box.yB], [box.x1, box.yB]], {
      color: C.ink, width: 1.5, jitter: 0.18, seed: 31, alpha: a * 0.78
    });
    inkPts([[box.x0, box.yB], [box.x0, box.yT]], {
      color: C.ink, width: 1.5, jitter: 0.18, seed: 32, alpha: a * 0.78
    });
  }

  function elGroup(n) {
    var s = String(Math.round(n)), out = '', c = 0, i;
    for (i = s.length - 1; i >= 0; i--) {
      out = s.charAt(i) + out;
      c++;
      if (c % 3 === 0 && i > 0) out = ',' + out;
    }
    return out;
  }

  /* 大きな数を指数表記へ（1.15×10^18） */
  function elSci(n) {
    if (n < 10000) return elGroup(n);
    var e = Math.floor(Math.log(n) / Math.LN10);
    var m = n / Math.pow(10, e);
    return m.toFixed(2) + '×10^' + e;
  }

  /* 折った回数 n → 厚さの文字列 */
  function elThickStr(n) {
    var mm = EL_D0MM * Math.pow(2, n);
    var m = mm / 1000;
    if (m < 1) return (mm < 10 ? mm.toFixed(1) : mm.toFixed(0)) + 'mm';
    if (m < 1000) return (m < 10 ? m.toFixed(2) : m.toFixed(0)) + 'm';
    var km = m / 1000;
    if (km < 10000) return (km < 10 ? km.toFixed(1) : Math.round(km)) + 'km';
    return Math.round(km / 10000) + '万km';
  }

  /* 複利・単利（30年後・万円） */
  function elComp(r) { return EL_A0 * Math.pow(1 + r / 100, 30); }
  function elSimple(r) { return EL_A0 * (1 + r / 100 * 30); }

  /* マグニチュード M のエネルギー（M=5 を1とした相対値） */
  function elERatio(M) { return Math.pow(10, 1.5 * (M - EL_M_REF)); }
  function elERatioStr(M) {
    var v = elERatio(M);
    if (v >= 10000) return elSci(v) + '倍';
    if (v >= 100) return elGroup(v) + '倍';
    if (v >= 10) return v.toFixed(0) + '倍';
    return v.toFixed(2) + '倍';
  }

  /* 対数目盛りの位置（0..1） */
  function elPLin(v) { return (v - 1) / (EL_S3V[4] - 1); }
  function elPLog(v) { return Math.log(v) / Math.LN10 / 4; }
  function elPU(v, u) { return (1 - u) * elPLin(v) + u * elPLog(v); }

  /* ================================================================== */
  /* 状態                                                                */
  /* ================================================================== */
  function elResetState() {
    S.el1A = 0; S.el1AT = 0; S.el2A = 0; S.el2AT = 0;
    S.el3A = 0; S.el3AT = 0; S.el4A = 0; S.el4AT = 0;
    S.el5A = 0; S.el5AT = 0; S.el6A = 0; S.el6AT = 0;
    S.el = {
      scene: 0,
      stepOf: [0, 0, 0, 0, 0, 0, 0],
      msOf: [0, 0, 0, 0, 0, 0, 0],
      /* 体験の操作値（単元を移るまで保持） */
      s2R: 5, s3U: 0, s4M: EL_M_REF,
      s6: {
        step: 0, ms: 0,
        dot: [0, 0, 0, 0, 0, 0], cur: -1,
        typeOn: [0, 0, 0, 0, 0], typeLit: [1, 1, 1, 1, 1],
        ex: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        exLit: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        baseA: 1, kindsA: 0, gridA: 0, closeA: 0, tan: 0
      }
    };
  }

  /* enter：シーン別アルファの目標値を即時確定し、そのシーンの初期見え方を作る */
  function elEnter(n, k) {
    if (!S.el) elResetState();
    S.el1AT = (n === 1) ? 1 : 0;
    S.el2AT = (n === 2) ? 1 : 0;
    S.el3AT = (n === 3) ? 1 : 0;
    S.el4AT = (n === 4) ? 1 : 0;
    S.el5AT = (n === 5) ? 1 : 0;
    S.el6AT = (n === 6) ? 1 : 0;
    S.el.scene = n;
    S.el.stepOf[n] = k;
    S.el.msOf[n] = 0;
    if (n === 6) elS6Enter(k);
  }

  /* tick：ms だけから決める（シーク再現の要） */
  function elTick(n, k, ms) {
    if (!S.el) elResetState();
    ms = ms == null ? 0 : ms;
    S.el.scene = n;
    S.el.stepOf[n] = k;
    S.el.msOf[n] = ms;
    if (n === 6) elS6Tick(k, ms);
  }

  /* ================================================================== */
  /* Scene 1：紙折りと指数の爆発                                         */
  /* ================================================================== */
  function elS1Draw(a) {
    var k = S.el.stepOf[1];
    if (k === 0) elS1Fold(a);
    else if (k === 1) elS1Curve(a);
    else if (k === 2) elS1Moon(a);
    else if (k === 3) elS1Rice(a);
    else elS1Linear(a);
  }

  /* --- el1-fold：折るたびに層が倍になる ------------------------------ */
  function elS1Fold(a) {
    var ms = S.el.msOf[1];
    var ax = elAxFs(), lab = elLabFs();
    var narrowTbl = elNarrow();
    var folds = 0, cues = [700, 2200, 3700, 5200], i;
    for (i = 0; i < 4; i++) folds += clamp((ms - cues[i]) / 520, 0, 1);
    var kk = Math.max(0, Math.min(4, Math.floor(folds + 1e-6)));
    var frac = clamp(folds - kk, 0, 1);
    var nL = Math.pow(2, kk);

    var sx = W * (elNarrow() ? 0.07 : 0.12);
    var sw = W * (elNarrow() ? 0.20 : 0.19);
    var baseY = H * 0.84;
    var lh = Math.min(H * 0.020, (H * 0.34) / 16);
    var i2;

    elTitle('半分に折るたびに、厚さは2倍', a);

    /* 折る動作の弧（折った瞬間だけ） */
    if (frac > 0.02 && frac < 0.98) {
      ctx.save();
      ctx.globalAlpha = a * 0.6 * Math.sin(frac * Math.PI);
      ctx.strokeStyle = C.verm;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(sx + sw / 2, baseY - nL * lh / 2, sw * 0.62, -Math.PI * 0.95, -Math.PI * 0.15);
      ctx.stroke();
      ctx.restore();
    }

    /* 層の積み重ね */
    for (i2 = 0; i2 < 16; i2++) {
      if (i2 >= nL) break;
      var ly = baseY - (i2 + 1) * lh;
      ctx.save();
      ctx.globalAlpha = a * (i2 % 2 ? 0.10 : 0.04);
      ctx.fillStyle = C.ink;
      ctx.fillRect(sx, ly, sw, Math.max(1, lh - 0.7));
      ctx.restore();
      inkPts([[sx, ly + lh / 2], [sx + sw, ly + lh / 2]], {
        color: C.ink, width: 1, jitter: 0.1, seed: 400 + i2, alpha: a * 0.7
      });
    }

    /* 層の高さを示す寸法線 */
    var dimX = sx + sw + W * 0.035;
    inkPts([[dimX, baseY], [dimX, baseY - nL * lh]], {
      color: C.verm, width: 1.2, jitter: 0.1, seed: 411, alpha: a * 0.75
    });
    text(elThickStr(kk), dimX + 5, Math.max(H * 0.30, baseY - nL * lh / 2), {
      size: lab, align: 'left', color: C.verm, alpha: a * 0.95, maxWidth: W * 0.16
    });

    /* 表：回数／枚数／厚さ（狭幅は2列にまとめて重なりを避ける） */
    var tx = W * (narrowTbl ? 0.50 : 0.52);
    var c2 = elSafeRight(W * 0.95);
    var c1 = tx + (narrowTbl ? W * 0.20 : W * 0.11);
    var hy = H * (narrowTbl ? 0.27 : 0.25);
    var dy = H * (narrowTbl ? 0.105 : 0.108);
    text('回', tx, hy, { size: ax, align: 'left', alpha: a * 0.55 });
    text(narrowTbl ? '枚数・厚さ' : '枚数', narrowTbl ? c2 : c1, hy, {
      size: ax, align: narrowTbl ? 'right' : 'center', alpha: a * 0.55
    });
    if (!narrowTbl) text('厚さ', c2, hy, { size: ax, align: 'right', alpha: a * 0.55 });
    inkPts([[tx - 2, hy + 11], [c2, hy + 11]], {
      color: C.ink, width: 0.9, jitter: 0.1, seed: 421, alpha: a * 0.28
    });
    for (i = 0; i <= 4; i++) {
      var on = (i <= kk) ? 1 : 0.22;
      var yet = (i === kk + 1 && frac > 0.05) ? frac * 0.5 : 0;
      var al = a * Math.max(on, yet);
      var vy = hy + 11 + dy * (i + 0.62);
      var col = (i === kk) ? C.verm : C.ink;
      text(i + '回', tx, vy, { size: lab, align: 'left', color: col, alpha: al });
      if (narrowTbl) {
        text(Math.pow(2, i) + '枚 ' + elThickStr(i), c2, vy, {
          size: lab, align: 'right', color: col, alpha: al, maxWidth: c2 - tx - 22
        });
      } else {
        text(Math.pow(2, i) + '枚', c1, vy, { size: lab, color: col, alpha: al });
        text(elThickStr(i), c2, vy, { size: lab, align: 'right', color: col, alpha: al });
      }
    }

    var foldNoteX = elNarrow() ? sx : sx + sw / 2 + W * 0.02;
    text('1回ごとに 枚数×2・厚さ×2', foldNoteX, H * 0.94, {
      size: ax, align: elNarrow() ? 'left' : 'center', alpha: a * 0.65, maxWidth: W * 0.46
    });
  }

  /* --- el1-curve：y = 2^x が後半で跳ね上がる -------------------------- */
  function elS1Curve(a) {
    var ms = S.el.msOf[1], ax = elAxFs(), lab = elLabFs();
    var narrow = elNarrow();
    var box = {
      x0: W * (narrow ? 0.18 : 0.11),
      x1: elSafeRight(W * 0.93),
      yT: H * 0.30, yB: H * 0.83
    };
    var yMax = 280;
    var X = function (x) { return lerp(box.x0, box.x1, x / 8); };
    var Y = function (v) { return box.yB - clamp(v / yMax, 0, 1) * (box.yB - box.yT); };

    elTitle('何度もかける増え方 = 指数関数', a);
    elAxisL(box, a);

    var i;
    for (i = 0; i <= 8; i += 2) {
      elTickLine(X(i), box.yB, 1, 5, a);
      text(String(i), X(i), box.yB + 14, { size: ax, alpha: a * 0.75 });
    }
    var yv = [0, 100, 200];
    for (i = 0; i < yv.length; i++) {
      elTickLine(box.x0, Y(yv[i]), -1, 5, a);
      text(String(yv[i]), box.x0 - 6, Y(yv[i]), { size: ax, align: 'right', alpha: a * 0.75 });
    }
    text('x（回）', box.x1, box.yB + 30, { size: ax, align: 'right', alpha: a * 0.65 });
    text('2^x', box.x0 - 6, box.yT - 8, { size: ax, align: 'right', alpha: a * 0.7, family: MATH_FONT });

    var rev = easeInOutCubic(clamp((ms - 500) / 5200, 0, 1));
    var pts = [], x;
    for (i = 0; i <= 96; i++) {
      x = (i / 96) * 8 * rev;
      pts.push([X(x), Y(Math.pow(2, x))]);
    }
    if (pts.length > 1) {
      inkPts(pts, { color: C.verm, width: Math.max(2, 2.5 * fx()), jitter: 0.2, seed: 501, alpha: a });
    }

    var marks = [[1, 2], [4, 16], [8, 256]];
    for (i = 0; i < marks.length; i++) {
      var mk = marks[i];
      var ma = clamp((rev * 8 - mk[0] + 0.4) / 0.6, 0, 1);
      if (ma <= 0.01) continue;
      ctx.save();
      ctx.globalAlpha = a * ma;
      ctx.fillStyle = i === 2 ? C.verm : C.ink;
      ctx.beginPath();
      ctx.arc(X(mk[0]), Y(mk[1]), Math.max(2, 2.8 * fx()), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      /* 狭幅では最後の点のラベルを省き、右上の注記と重ねない */
      if (narrow && i === 2) continue;
      text('(' + mk[0] + ', ' + mk[1] + ')', X(mk[0]) + (i === 2 ? -10 : 8), Y(mk[1]) - (i === 2 ? 20 : 16), {
        size: lab, align: i === 2 ? 'right' : 'left', color: i === 2 ? C.verm : C.ink,
        alpha: a * ma * 0.95
      });
    }

    var na = clamp((ms - 4200) / 900, 0, 1);
    if (na > 0.01) {
      pill(['xが1増えると', '2倍になる'], X(2.2), Y(130), {
        size: lab, alpha: a * na * 0.95, maxW: W * 0.36, border: 'rgba(34,34,34,.18)'
      });
    }
    var sa = clamp((ms - 5600) / 900, 0, 1);
    if (sa > 0.01) {
      text('後半で一気に跳ね上がる', narrow ? X(8) : X(6.2), box.yT - 16, {
        size: narrow ? ax : lab, align: narrow ? 'right' : 'center',
        color: C.verm, alpha: a * sa * 0.95, maxWidth: W * 0.52
      });
    }
  }

  /* --- el1-moon：42回で月を超える（縦は対数目盛り） -------------------- */
  function elS1Moon(a) {
    var ms = S.el.msOf[1], ax = elAxFs(), lab = elLabFs();
    var narrow = elNarrow();
    var lx = W * (narrow ? 0.26 : 0.29);
    var yT = H * (narrow ? 0.32 : 0.28), yB = H * 0.85;
    var rows = [
      { n: 10, v: '10cm', note: '手のひら' },
      { n: 20, v: '105m', note: 'ビル' },
      { n: 30, v: '107km', note: '宇宙の入り口' },
      { n: 42, v: '44万km', note: '月まで 38万km' }
    ];
    var i, y;

    elTitle('42回折ると、月まで届く', a);
    /* 前提常設：初期厚さ 0.1 mm と毎回2倍のルール */
    text('条件：厚さ 0.1 mm の紙を毎回2倍に折り続ける', W / 2, H * (narrow ? 0.165 : 0.155), {
      size: ax, color: C.indigo, weight: 700, alpha: a * 0.95, maxWidth: W * 0.96
    });
    inkPts([[lx, yT - 14], [lx, yB + 8]], {
      color: C.ink, width: 1.5, jitter: 0.18, seed: 601, alpha: a * 0.7
    });

    var nNow = lerp(8, 42, easeInOutCubic(clamp((ms - 500) / 6400, 0, 1)));
    for (i = 0; i < rows.length; i++) {
      y = yB - (yB - yT) * (i / 3) * 0.94;
      var on = clamp((nNow - rows[i].n + 6) / 8, 0, 1);
      elTickLine(lx, y, 1, 8, a, 1.4);
      text(rows[i].n + '回', lx - 10, y, { size: lab, align: 'right', alpha: a * 0.9 });
      text(rows[i].v, lx + 14, y - 9, {
        size: lab, align: 'left', color: on > 0.4 ? C.verm : C.ink, alpha: a * Math.max(0.35, on)
      });
      /* 狭幅では行間が詰まるので注記は省き、月の距離は月の絵の下に置く */
      if (!narrow) {
        text(rows[i].note, lx + 14, y + 10, {
          size: ax, align: 'left', alpha: a * Math.max(0.25, on * 0.85), maxWidth: W * 0.42
        });
      }
      if (on > 0.02) {
        ctx.save();
        ctx.globalAlpha = a * on * 0.7;
        ctx.fillStyle = C.verm;
        ctx.beginPath();
        ctx.arc(lx, y, Math.max(2, 2.8 * fx()), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    /* 月（右上）と、そこへ届くことを示す点線 */
    var mx = W * (narrow ? 0.82 : 0.79), my = H * 0.30, mr = Math.min(H * 0.10, W * 0.09);
    var topY = yB - (yB - yT) * 0.94;
    var reach = clamp((nNow - 34) / 8, 0, 1);
    ctx.save();
    ctx.globalAlpha = a * (0.12 + 0.30 * reach);
    ctx.strokeStyle = C.verm;
    ctx.lineWidth = 1.1;
    ctx.setLineDash([4, 5]);
    ctx.beginPath();
    ctx.moveTo(lx + 66, topY);
    ctx.quadraticCurveTo((lx + mx) / 2, topY - H * 0.03, mx - mr * 0.9, my + mr * 0.5);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = a * clamp((nNow - 28) / 10, 0.3, 1);
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(mx, my, mr, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha *= 0.10;
    ctx.fillStyle = C.verm;
    ctx.beginPath();
    ctx.arc(mx, my, mr, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    text('月', mx, my, { size: lab, alpha: a * 0.8 });
    if (narrow) {
      text('38万km', mx, my + mr + 12, { size: ax, alpha: a * 0.7, maxWidth: W * 0.24 });
    }

    /* 現在のカウンター（狭幅は条件の直下に1行でまとめる） */
    var cn = Math.round(nNow);
    if (narrow) {
      text('折った回数 ' + cn + '回 ／ 厚さ ' + elThickStr(cn), W / 2, H * 0.235, {
        size: ax, alpha: a * 0.9, maxWidth: W * 0.94
      });
    } else {
      text(cn + ' 回目', W * 0.07, H * 0.30, {
        size: elNumFs(), align: 'left', alpha: a * 0.92
      });
      text('厚さ ' + elThickStr(cn), W * 0.07, H * 0.44, {
        size: lab, align: 'left', color: C.verm, alpha: a * 0.95, maxWidth: W * 0.30
      });
      text('10回ごとに約1,000倍！', W * 0.07, H * 0.55, {
        size: ax, align: 'left', color: C.indigo, alpha: a * 0.85, maxWidth: W * 0.30
      });
    }
  }

  /* --- el1-rice：チェス盤 8×8 で1マスごとに倍々 ----------------------- */
  function elS1Rice(a) {
    var ms = S.el.msOf[1], ax = elAxFs(), lab = elLabFs();
    var narrow = elNarrow();
    var N = 8;
    var gx0 = W * (narrow ? 0.05 : 0.07);
    var gy0 = H * 0.28;
    var cell = Math.min(W * (narrow ? 0.36 : 0.36) / N, H * 0.58 / N);
    var nNow = clamp((ms - 400) / 6400, 0, 1) * 60;
    var stepInt = Math.floor(nNow);
    var i, j, d;

    elTitle('チェス盤の1マスごとに、米粒が倍々に増える', a);

    for (i = 0; i < N; i++) {
      for (j = 0; j < N; j++) {
        var cx = gx0 + j * cell, cy = gy0 + i * cell;
        var idx = i * N + j;
        var filled = idx <= stepInt;
        var isCur = idx === stepInt;
        /* チェス盤の市松模様ベース */
        ctx.save();
        ctx.globalAlpha = a * ((i + j) % 2 === 0 ? 0.04 : 0.09);
        ctx.fillStyle = C.ink;
        ctx.fillRect(cx, cy, cell - 1, cell - 1);
        ctx.globalAlpha = a * 0.22;
        ctx.strokeStyle = C.ink;
        ctx.lineWidth = 0.8;
        ctx.strokeRect(cx, cy, cell - 1, cell - 1);
        ctx.restore();
        if (filled) {
          var intens = clamp(0.14 + (idx / 60) * 0.55, 0.14, 0.72);
          ctx.save();
          ctx.globalAlpha = a * intens;
          ctx.fillStyle = isCur ? C.verm : C.indigo;
          ctx.fillRect(cx + 0.5, cy + 0.5, cell - 2, cell - 2);
          ctx.restore();
          if (idx < 4 && cell >= 18) {
            /* 最初の4マスは 1, 2, 4, 8 を数字で直接見せる */
            text(String(Math.pow(2, idx)), cx + cell / 2, cy + cell / 2, {
              size: Math.max(9.5, Math.min(ax, cell * 0.45)), color: C.ink, weight: 700,
              alpha: a * 0.95, maxWidth: cell - 2
            });
          } else {
            var dots = Math.min(6, Math.max(1, Math.min(6, idx + 1)));
            var spots = [[0.5, 0.5], [0.28, 0.28], [0.72, 0.28], [0.28, 0.72], [0.72, 0.72], [0.5, 0.5]];
            ctx.save();
            ctx.globalAlpha = a * 0.85;
            ctx.fillStyle = isCur ? '#FFFFFF' : C.ink;
            for (d = 0; d < dots; d++) {
              ctx.beginPath();
              ctx.arc(cx + cell * spots[d][0], cy + cell * spots[d][1], Math.max(0.8, cell * 0.08), 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.restore();
          }
        }
      }
    }
    text('1マスごとに 2倍（1→2→4→8…）', gx0 + (cell * N) / 2, gy0 + cell * N + 16, {
      size: ax, alpha: a * 0.8, maxWidth: W * 0.44
    });

    /* 右：カウンター */
    var rx = W * (narrow ? 0.48 : 0.50);
    var rw = elSafeRight(W * 0.95) - rx;
    var grains = Math.pow(2, stepInt);
    text((stepInt + 1) + ' マス目（2^' + stepInt + '）', rx, H * 0.30, {
      size: elNumFs(), align: 'left', alpha: a * 0.92, maxWidth: rw
    });
    text(elSci(grains) + ' 粒', rx, H * 0.46, {
      size: lab, align: 'left', color: C.verm, weight: 700, alpha: a * 0.95, maxWidth: rw
    });
    text('1粒 → 2粒 → 4粒 → 8粒 …', rx, H * 0.60, {
      size: ax, align: 'left', alpha: a * 0.78, maxWidth: rw
    });
    var fa = clamp((ms - 5600) / 1200, 0, 1);
    if (fa > 0.01) {
      text('60回で約115京粒（1.15×10^18）', rx, H * 0.76, {
        size: ax, align: 'left', color: C.ink, weight: 700, alpha: a * fa * 0.92, maxWidth: rw
      });
      text('地球上の米を超える！', rx, H * 0.88, {
        size: lab, align: 'left', color: C.verm, weight: 700, alpha: a * fa, maxWidth: rw
      });
    }
  }

  /* --- el1-linear：足し算の直線と、かけ算の指数 ----------------------- */
  function elS1Linear(a) {
    var ms = S.el.msOf[1], ax = elAxFs(), lab = elLabFs();
    var narrow = elNarrow();
    var box = {
      x0: W * (narrow ? 0.18 : 0.11),
      x1: elSafeRight(W * 0.90),
      yT: H * (narrow ? 0.34 : 0.31), yB: H * (narrow ? 0.78 : 0.83)
    };
    var yMax = 280;
    var X = function (x) { return lerp(box.x0, box.x1, x / 8); };
    var Y = function (v) { return box.yB - clamp(v / yMax, 0, 1) * (box.yB - box.yT); };
    var i;

    elTitle('足し算の直線と、かけ算の指数', a);
    elAxisL(box, a);
    for (i = 0; i <= 8; i += 2) {
      elTickLine(X(i), box.yB, 1, 5, a);
      text(String(i), X(i), box.yB + 14, { size: ax, alpha: a * 0.75 });
    }
    text('x', box.x1, box.yB + 30, { size: ax, align: 'right', alpha: a * 0.65 });

    var ra = clamp((ms - 300) / 900, 0, 1);
    inkPts(partial([[X(0), Y(0)], [X(8), Y(32)]], ra), {
      color: C.indigo, width: Math.max(1.8, 2.2 * fx()), jitter: 0.3, seed: 701, alpha: a
    });

    var ea = clamp((ms - 1100) / 2400, 0, 1);
    var pts = [];
    for (i = 0; i <= 96; i++) {
      var x = (i / 96) * 8 * ea;
      pts.push([X(x), Y(Math.pow(2, x))]);
    }
    if (pts.length > 1) {
      inkPts(pts, { color: C.verm, width: Math.max(2, 2.5 * fx()), jitter: 0.2, seed: 702, alpha: a });
    }

    /* 凡例（狭幅は1行にまとめる） */
    var lx = box.x0 + 12, ly = box.yT + 12;
    if (narrow) {
      ly = H * 0.31;
      inkPts([[lx, ly], [lx + 16, ly]], { color: C.indigo, width: 2.2, jitter: 0, seed: 711, alpha: a * 0.9 });
      text('y=4x（足す）', lx + 21, ly, { size: ax, align: 'left', alpha: a * 0.9 });
      var lx2 = lx + 21 + 9.5 * 8.5;
      inkPts([[lx2, ly], [lx2 + 16, ly]], { color: C.verm, width: 2.2, jitter: 0, seed: 712, alpha: a * 0.9 });
      text('y=2^x（かける）', lx2 + 21, ly, { size: ax, align: 'left', alpha: a * 0.9 });
    } else {
      inkPts([[lx, ly], [lx + 20, ly]], { color: C.indigo, width: 2.2, jitter: 0, seed: 711, alpha: a * 0.9 });
      text('y = 4x（足す）', lx + 26, ly, { size: lab, align: 'left', alpha: a * 0.9 });
      inkPts([[lx, ly + 22], [lx + 20, ly + 22]], { color: C.verm, width: 2.2, jitter: 0, seed: 712, alpha: a * 0.9 });
      text('y = 2^x（かける）', lx + 26, ly + 22, { size: lab, align: 'left', alpha: a * 0.9 });
    }

    /* 追い越す瞬間（線に重ならない位置に置く） */
    var ca = clamp((ms - 3600) / 900, 0, 1);
    if (ca > 0.01) {
      ctx.save();
      ctx.globalAlpha = a * ca * 0.8;
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 4]);
      ctx.beginPath();
      ctx.moveTo(X(4), box.yB);
      ctx.lineTo(X(4), Y(16));
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = C.verm;
      ctx.beginPath();
      ctx.arc(X(4), Y(16), Math.max(2.6, 3.2 * fx()), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      var lby = box.yB - (box.yB - box.yT) * 0.42;
      inkPts([[X(4), Y(16) + 6], [X(4), lby - 12]], {
        color: C.verm, width: 0.9, jitter: 0.1, seed: 721, alpha: a * ca * 0.5
      });
      text(narrow ? '' : 'x=4 で追い越す', X(4) + 10, lby - 4, {
        size: lab, align: 'left', color: C.verm, alpha: a * ca, maxWidth: W * 0.42
      });
    }

    var da = clamp((ms - 4600) / 900, 0, 1);
    if (da > 0.01) {
      if (narrow) {
        pill(['x=8 では 8倍の差', '2^8=256 対 4×8=32'], W / 2, H * 0.56, {
          size: ax + 1.1, alpha: a * da, maxW: W * 0.78, border: 'rgba(217,78,65,.35)', color: C.ink
        });
      } else {
        pill(['x=8 では', '2^8=256 対 4×8=32', 'なんと 8倍の差'], X(7.0), Y(46), {
          size: ax + 1.1, alpha: a * da, maxW: W * 0.48, border: 'rgba(217,78,65,.35)', color: C.ink
        });
      }
    }
  }

  /* ================================================================== */
  /* Scene 2：複利と半減期                                               */
  /* ================================================================== */
  function elS2Box() {
    var narrow = elNarrow();
    var rs = sliderReserve();
    return {
      narrow: narrow,
      x0: W * (narrow ? 0.18 : 0.11),
      x1: elSafeRight(W * 0.94),
      yT: H * (narrow ? 0.32 : 0.30),
      yB: H * 0.85 - Math.min(rs, H * 0.28)
    };
  }

  function elS2Draw(a) {
    var k = S.el.stepOf[2];
    if (k === 0 || k === 1) elS2Compound(a, k);
    else if (k === 2) elS2Decay(a);
    else elS2Carbon(a);
  }

  function elS2Compound(a, k) {
    var ms = S.el.msOf[2], ax = elAxFs(), lab = elLabFs();
    var box = elS2Box();
    var narrow = box.narrow;
    var r = (k === 1) ? S.el.s2R : 5;
    var yMax = 520;
    var X = function (t) { return lerp(box.x0, box.x1, t / 30); };
    var Y = function (v) { return box.yB - clamp(v / yMax, 0, 1) * (box.yB - box.yT); };
    var i;

    elTitle('利息にも利息がつく = 複利', a);
    elAxisL(box, a);
    for (i = 0; i <= 30; i += 10) {
      elTickLine(X(i), box.yB, 1, 5, a);
      text(String(i), X(i), box.yB + 14, { size: ax, alpha: a * 0.75 });
    }
    for (i = 0; i <= 500; i += 250) {
      elTickLine(box.x0, Y(i), -1, 5, a);
      text(String(i), box.x0 - 6, Y(i), { size: ax, align: 'right', alpha: a * 0.75 });
    }
    text('年', box.x1, box.yB + 30, { size: ax, align: 'right', alpha: a * 0.65 });
    text('万円', box.x0 - 6, box.yT - 10, { size: ax, align: 'right', alpha: a * 0.65 });

    var rev = (k === 1) ? 1 : easeInOutCubic(clamp((ms - 600) / 3200, 0, 1));

    var spts = [], t;
    for (i = 0; i <= 30; i++) {
      t = i * rev;
      spts.push([X(t), Y(EL_A0 * (1 + r / 100 * t))]);
    }
    inkPts(spts, { color: C.indigo, width: Math.max(1.8, 2.1 * fx()), jitter: 0.25, seed: 801, alpha: a });

    var cpts = [];
    for (i = 0; i <= 120; i++) {
      t = (i / 120) * 30 * rev;
      cpts.push([X(t), Y(EL_A0 * Math.pow(1 + r / 100, t))]);
    }
    inkPts(cpts, { color: C.verm, width: Math.max(2, 2.5 * fx()), jitter: 0.2, seed: 802, alpha: a });

    var cs = elComp(r), ss = elSimple(r);
    var la = clamp((ms - (k === 1 ? 0 : 3900)) / 800, 0, 1);
    if (la > 0.01) {
      ctx.save();
      ctx.globalAlpha = a * la;
      ctx.fillStyle = C.verm;
      ctx.beginPath();
      ctx.arc(X(30), Y(cs), Math.max(2.4, 3 * fx()), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = C.indigo;
      ctx.beginPath();
      ctx.arc(X(30), Y(ss), Math.max(2.2, 2.6 * fx()), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      text('複利 ' + Math.round(cs) + '万円', X(30) - 8, Y(cs) - 14, {
        size: lab, align: 'right', color: C.verm, alpha: a * la, maxWidth: W * 0.44
      });
      text('単利 ' + Math.round(ss) + '万円', X(30) - 8, Y(ss) + 18, {
        size: lab, align: 'right', color: C.indigo, alpha: a * la, maxWidth: W * 0.44
      });
    }

    var da = clamp((ms - (k === 1 ? 200 : 4600)) / 800, 0, 1);
    if (da > 0.01) {
      if (narrow) {
        text('差 ' + Math.round(cs - ss) + '万円', box.x0 + 4, box.yT + 14, {
          size: elNumFs(), align: 'left', color: C.verm, alpha: a * da, maxWidth: W * 0.5
        });
      } else {
        text('差 ' + Math.round(cs - ss) + '万円', W / 2, box.yT - 14, {
          size: elNumFs(), color: C.verm, alpha: a * da, maxWidth: W * 0.6
        });
      }
    }

    if (narrow) {
      text('年利 ' + r.toFixed(1) + '% ／ 100万円 ／ 30年', W / 2, H * 0.175, {
        size: ax, alpha: a * 0.85, maxWidth: W * 0.96
      });
    } else {
      text('年利 ' + r.toFixed(1) + '% ／ 元本 100万円 ／ 30年後', W / 2, H * 0.20, {
        size: lab, alpha: a * 0.8, maxWidth: W * 0.94
      });
    }
  }

  function elS2Decay(a) {
    var ms = S.el.msOf[2], ax = elAxFs(), lab = elLabFs();
    var narrow = elNarrow();
    var box = {
      x0: W * (narrow ? 0.18 : 0.11),
      x1: elSafeRight(W * 0.92),
      yT: H * 0.36, yB: H * (narrow ? 0.80 : 0.82)
    };
    var X = function (t) { return lerp(box.x0, box.x1, t / 5); };
    var Y = function (v) { return box.yB - (v / 100) * (box.yB - box.yT); };
    var i;

    elTitle('半分ずつ減っていく = 半減期', a);
    elAxisL(box, a);
    for (i = 0; i <= 5; i++) {
      elTickLine(X(i), box.yB, 1, 5, a);
      text(String(i), X(i), box.yB + 14, { size: ax, alpha: a * 0.75 });
    }
    for (i = 0; i <= 100; i += 25) {
      elTickLine(box.x0, Y(i), -1, 5, a);
      text(String(i) + '%', box.x0 - 6, Y(i), { size: ax, align: 'right', alpha: a * 0.75 });
    }
    text('半減期の回数', box.x1, box.yB + 26, { size: ax, align: 'right', alpha: a * 0.65 });

    var pts = [];
    for (i = 0; i <= 100; i++) {
      var t = (i / 100) * 5;
      pts.push([X(t), Y(100 * Math.pow(0.5, t))]);
    }
    inkPts(pts, { color: C.verm, width: Math.max(1.8, 2.3 * fx()), jitter: 0.2, seed: 811, alpha: a });

    /* 階段状の半減：0回で100%、1回で50%… */
    var cues = [600, 1700, 2800, 3900, 5000];
    var vals = [100, 50, 25, 12.5, 6.25];
    for (i = 0; i < 5; i++) {
      var on = clamp((ms - cues[i]) / 500, 0, 1);
      if (on <= 0.01) continue;
      ctx.save();
      ctx.globalAlpha = a * on * 0.5;
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 4]);
      ctx.beginPath();
      ctx.moveTo(X(0), Y(vals[i]));
      ctx.lineTo(X(i), Y(vals[i]));
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
      ctx.save();
      ctx.globalAlpha = a * on;
      ctx.fillStyle = i === 0 ? C.ink : C.verm;
      ctx.beginPath();
      ctx.arc(X(i), Y(vals[i]), Math.max(2, 2.8 * fx()), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      inkPts([[box.x0, Y(vals[i])], [X(i), Y(vals[i])]], {
        color: C.ink, width: 1, jitter: 0.12, seed: 905 + i, alpha: a * on * 0.5
      });
      if (narrow && i === 0) continue;   /* 100% は縦軸ラベルで足りる */
      text(vals[i] + '%', X(i) + 7, Y(vals[i]) - 13, {
        size: lab, align: 'left', color: i === 0 ? C.ink : C.verm, alpha: a * on, maxWidth: W * 0.22
      });
    }

    /* 粒の絵：半分ずつ消えていく */
    var dn = 16;
    var dotY = H * (narrow ? 0.305 : 0.265), dx0 = W * 0.18;
    var alive = Math.max(1, Math.round(dn * Math.pow(0.5, clamp((ms - 600) / 2000, 0, 4))));
    for (i = 0; i < dn; i++) {
      ctx.save();
      ctx.globalAlpha = a * (i < alive ? 0.9 : 0.16);
      ctx.fillStyle = i < alive ? C.verm : C.ink;
      ctx.beginPath();
      ctx.arc(dx0 + i * (W * 0.042), dotY, Math.max(1.5, 2.4 * fx()), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    text(narrow ? '薬・放射性物質のこり' : '薬・放射性物質のこり', W / 2, H * (narrow ? 0.245 : 0.215), {
      size: ax, alpha: a * 0.62, maxWidth: W * 0.6
    });
  }

  function elS2Carbon(a) {
    var ms = S.el.msOf[2], ax = elAxFs(), lab = elLabFs();
    var narrow = elNarrow();
    var box = {
      x0: W * (narrow ? 0.19 : 0.11),
      x1: elSafeRight(W * 0.92),
      yT: H * 0.35, yB: H * 0.82
    };
    var yMax = 20000;
    var X = function (y) { return lerp(box.x0, box.x1, y / yMax); };
    var Y = function (v) { return box.yB - (v / 100) * (box.yB - box.yT); };
    var i;

    elTitle('残った割合から、年代がわかる', a);
    elAxisL(box, a);
    for (i = 0; i <= 20000; i += 5000) {
      elTickLine(X(i), box.yB, 1, 5, a);
      text(i === 0 ? '0' : (i / 10000) + '万年', X(i), box.yB + 14, {
        size: ax, alpha: a * 0.75, maxWidth: W * 0.24
      });
    }
    for (i = 0; i <= 100; i += 25) {
      elTickLine(box.x0, Y(i), -1, 5, a);
      text(String(i) + '%', box.x0 - 6, Y(i), { size: ax, align: 'right', alpha: a * 0.75 });
    }

    var rev = easeInOutCubic(clamp((ms - 600) / 2400, 0, 1));
    var pts = [];
    for (i = 0; i <= 80; i++) {
      var yr = (i / 80) * yMax * rev;
      pts.push([X(yr), Y(100 * Math.pow(0.5, yr / EL_C14))]);
    }
    if (pts.length > 1) {
      inkPts(pts, { color: C.verm, width: Math.max(1.8, 2.3 * fx()), jitter: 0.2, seed: 821, alpha: a });
    }

    var reads = [[50, EL_C14, '5730年'], [25, EL_C14 * 2, '1万1460年']];
    for (i = 0; i < reads.length; i++) {
      var ra = clamp((ms - (2600 + i * 1400)) / 700, 0, 1);
      if (ra <= 0.01) continue;
      var ry = Y(reads[i][0]), rx = X(reads[i][1]);
      ctx.save();
      ctx.globalAlpha = a * ra * 0.8;
      ctx.strokeStyle = C.indigo;
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(box.x0, ry);
      ctx.lineTo(rx, ry);
      ctx.lineTo(rx, box.yB);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = C.indigo;
      ctx.beginPath();
      ctx.arc(rx, ry, Math.max(2, 2.8 * fx()), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      text(reads[i][2], narrow ? (i === 0 ? rx - 4 : rx + 4) : rx, box.yB - 14, {
        size: lab, align: narrow ? (i === 0 ? 'right' : 'left') : 'center',
        color: C.indigo, alpha: a * ra, maxWidth: W * 0.34
      });
    }

    var na = clamp((ms - 5600) / 900, 0, 1);
    if (na > 0.01) {
      pill(['半分残っていれば', '5730年前'], W * 0.64, box.yT + 16, {
        size: ax + 1, alpha: a * na, maxW: W * 0.36, border: 'rgba(43,91,132,.32)'
      });
    }
    text('炭素14の半減期 5730年', W / 2, H * 0.245, {
      size: ax, alpha: a * 0.68, maxWidth: W * 0.92
    });
  }

  /* ================================================================== */
  /* Scene 3：対数のものさし                                             */
  /* ================================================================== */
  function elS3Box() {
    var narrow = elNarrow();
    var rs = sliderReserve();
    return {
      narrow: narrow,
      x0: W * (narrow ? 0.09 : 0.10),
      x1: elSafeRight(W * 0.94),
      y: H * 0.46 - Math.min(rs * 0.32, H * 0.09)
    };
  }

  function elS3Draw(a) {
    var k = S.el.stepOf[3];
    if (k === 0) elS3Ruler(a, 0, 0);
    else if (k === 1) elS3Ruler(a, easeInOutCubic(clamp((S.el.msOf[3] - 2400) / 2600, 0, 1)), 1);
    else if (k === 2) elS3Ruler(a, S.el.s3U, 2);
    else elS3Human(a);
  }

  /* u=0 で通常目盛り、u=1 で対数目盛り */
  function elS3Ruler(a, u, mode) {
    var box = elS3Box();
    var ax = elAxFs(), lab = elLabFs();
    var y = box.y, i;
    var nameFs = lab, valFs = ax;
    var minGap = nameFs * 3.2;

    elTitle('桁違いを、ものさしに収める', a);

    /* ものさしの線 */
    inkPts([[box.x0, y], [box.x1, y]], {
      color: C.ink, width: 1.8, jitter: 0.2, seed: 901, alpha: a * 0.82
    });
    elTickLine(box.x0, y, 1, 9, a, 1.4);
    elTickLine(box.x1, y, 1, 9, a, 1.4);

    /* 通常目盛りの副目盛り（u が小さいときだけ） */
    var linA = (mode === 0) ? 1 : clamp((0.55 - u) / 0.35, 0, 1);
    if (linA > 0.02) {
      for (i = 0; i <= 4; i++) {
        var lv = [0, 2500, 5000, 7500, 10000][i];
        var lx2 = lerp(box.x0, box.x1, lv / 10000);
        elTickLine(lx2, y, 1, 5, a * linA, 0.9);
        text(elGroup(lv), lx2, y + 34, {
          size: valFs, alpha: a * linA * 0.62, maxWidth: W * 0.26
        });
      }
      text('通常の目盛り（cm）', box.x0, y + 54, {
        size: ax, align: 'left', alpha: a * linA * 0.7, maxWidth: W * 0.6
      });
    }

    /* 5つの対象 */
    var xs = [];
    for (i = 0; i < 5; i++) xs.push(lerp(box.x0, box.x1, elPU(EL_S3V[i], u)));

    if (u > 0.02) {
      for (i = 0; i <= 40; i++) elTickLine(lerp(box.x0, box.x1, i / 40), y, 1, 3, a * u * 0.7, 0.8);
    }

    for (i = 0; i < 5; i++) {
      var gap = (i === 0) ? 999 : xs[i] - xs[i - 1];
      var la = clamp((gap - minGap * 0.55) / (minGap * 0.45), 0, 1);
      elTickLine(xs[i], y, -1, 11, a, 1.6);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = (la > 0.9) ? C.verm : C.ink;
      ctx.beginPath();
      ctx.arc(xs[i], y, Math.max(2.4, 3 * fx()), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      if (la > 0.02) {
        text(EL_S3NAME[i], xs[i], y - 34, {
          size: nameFs, alpha: a * la * 0.95, maxWidth: W * 0.24
        });
        text(EL_S3VAL[i], xs[i], y - 18, {
          size: valFs, alpha: a * la * 0.8, maxWidth: W * 0.24
        });
      }
      /* 対数の目盛り（10の何乗か） */
      var ua = (mode === 2) ? u : clamp((u - 0.25) / 0.5, 0, 1);
      if (ua > 0.02) {
        text('10^' + i, xs[i], y + 20, {
          size: valFs, color: C.indigo, alpha: a * ua * 0.85, maxWidth: W * 0.22
        });
        text(String(i), xs[i], y + 38, {
          size: nameFs, color: C.indigo, alpha: a * ua, maxWidth: W * 0.2
        });
      }
    }

    /* 潰れて見えない説明（狭幅は目盛りの下へ） */
    if (u < 0.5) {
      var pa = clamp((0.5 - u) / 0.5, 0, 1) * ((mode === 1) ? clamp((S.el.msOf[3] - 300) / 600, 0, 1) : 1);
      var noteY = (mode === 2 && box.narrow) ? null : (box.narrow ? y + 76 : y - 62);
      if (pa > 0.02 && noteY !== null) {
        text('1・10・100 が左端に重なる', box.narrow ? box.x0 : box.x0 + 4, noteY, {
          size: ax, align: 'left', color: C.verm, alpha: a * pa, maxWidth: W * 0.7
        });
        ctx.save();
        ctx.globalAlpha = a * pa * 0.45;
        ctx.strokeStyle = C.verm;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(xs[0], y, Math.max(7, 11 * fx()), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    /* 等間隔の帯（×10 ずつ） */
    if (u > 0.5) {
      var ba = clamp((u - 0.5) / 0.3, 0, 1);
      var by = y + 62;
      for (i = 0; i < 4; i++) {
        var xa = xs[i], xb = xs[i + 1];
        inkPts([[xa, by], [xb, by]], {
          color: C.verm, width: 1.1, jitter: 0.15, seed: 930 + i, alpha: a * ba * 0.55
        });
        inkPts([[xa, by - 4], [xa, by + 4]], {
          color: C.verm, width: 1.1, jitter: 0.1, seed: 940 + i, alpha: a * ba * 0.55
        });
        inkPts([[xb, by - 4], [xb, by + 4]], {
          color: C.verm, width: 1.1, jitter: 0.1, seed: 950 + i, alpha: a * ba * 0.55
        });
        text('×10', (xa + xb) / 2, by - 12, {
          size: ax, color: C.verm, alpha: a * ba * 0.9, maxWidth: Math.max(20, xb - xa - 4)
        });
      }
      text('どの間も同じ幅 = 10倍ずつ', W / 2, by + 20, {
        size: ax, alpha: a * ba * 0.7, maxWidth: W * 0.9
      });
    } else if (mode === 2) {
      text('通常の目盛り', box.x0, y + 62, { size: ax, align: 'left', alpha: a * (1 - u) * 0.7 });
    }

    if (mode === 2 && !box.narrow) {
      text('10の何乗か = 桁の数', W / 2, H * 0.28, {
        size: lab, alpha: a * 0.78, maxWidth: W * 0.9
      });
    }
  }

  function elS3Human(a) {
    var ms = S.el.msOf[3], ax = elAxFs(), lab = elLabFs();
    var narrow = elNarrow();
    var i;

    elTitle('人の耳も、対数で感じている', a);

    var top = H * 0.34, bot = H * 0.76;
    var w = narrow ? W * 0.42 : W * 0.40;
    var lx = W * 0.07;
    var rx = W * 0.55;

    /* 音のエネルギー：1 → 10 → 100 → 1000 の桁違いの差を視覚化 */
    var levels = ['×1', '×10', '×100', '×1000'];
    var ratios = [0.018, 0.045, 0.16, 1.0];
    inkPts([[lx - 4, bot], [lx + w, bot]], {
      color: C.ink, width: 1.2, jitter: 0.15, seed: 949, alpha: a * 0.7
    });
    for (i = 0; i < 4; i++) {
      var on = clamp((ms - (600 + i * 700)) / 600, 0, 1);
      var bw = w / 5;
      var bx = lx + i * (bw + 5);
      var hgt = Math.max(2.5, (bot - top) * ratios[i] * easeOutCubic(on));
      if (on > 0.02) {
        ctx.save();
        ctx.globalAlpha = a * on * (i === 3 ? 0.24 : 0.14);
        ctx.fillStyle = i === 3 ? C.verm : C.ink;
        ctx.fillRect(bx, bot - hgt, bw, hgt);
        ctx.restore();
      }
      inkPts([[bx, bot], [bx, bot - hgt], [bx + bw, bot - hgt], [bx + bw, bot]], {
        color: i === 3 ? C.verm : C.ink, width: i === 3 ? 1.7 : 1.2, jitter: 0.15, seed: 950 + i,
        alpha: a * Math.max(0.25, on)
      });
      text(levels[i], bx + bw / 2, bot + 16, {
        size: ax, color: i === 3 ? C.verm : C.ink, weight: i === 3 ? 700 : 600,
        alpha: a * Math.max(0.3, on) * 0.9, maxWidth: bw + 14
      });
    }
    text('実際の音のエネルギー', lx + w / 2, top - 16, {
      size: narrow ? ax : lab, alpha: a * 0.85, maxWidth: w + 20
    });
    text('10倍 → 100倍 → 1000倍（桁違い）', lx + w / 2, bot + 36, {
      size: ax, color: C.verm, alpha: a * 0.8, maxWidth: w + 36
    });

    /* 耳の感覚：10倍ごとに等間隔の +1 段階 */
    var steps = ['0', '+1', '+2', '+3'];
    for (i = 0; i < 4; i++) {
      var on2 = clamp((ms - (600 + i * 700)) / 600, 0, 1);
      var sy = bot - (i + 1) * ((bot - top) / 4.4);
      inkPts([[rx, sy], [rx + w * 0.66, sy]], {
        color: C.indigo, width: 1.9, jitter: 0.2, seed: 970 + i,
        alpha: a * Math.max(0.2, on2)
      });
      text(steps[i], rx + w * 0.72, sy, {
        size: lab, align: 'left', color: C.indigo, weight: 700,
        alpha: a * Math.max(0.25, on2), maxWidth: w * 0.3
      });
    }
    text('耳に感じる段階', rx + w * 0.33, top - 16, {
      size: narrow ? ax : lab, alpha: a * 0.85, maxWidth: w
    });
    text('10倍ごとに、等間隔で +1段階', rx + w * 0.33, bot + 36, {
      size: ax, color: C.indigo, alpha: a * 0.85, maxWidth: w + 36
    });

    var na = clamp((ms - 5200) / 1200, 0, 1);
    if (na > 0.01) {
      if (narrow) {
        text('1000倍の音も、耳には +3段階', W / 2, H * 0.19, {
          size: ax, color: C.verm, weight: 700, alpha: a * na, maxWidth: W * 0.94
        });
      } else {
        pill(['1000倍のエネルギーも', '耳には 等間隔の +3段階'], W / 2, H * 0.19, {
          size: ax + 1.4, alpha: a * na, maxW: W * 0.68, border: 'rgba(34,34,34,.18)'
        });
      }
    }
  }

  /* ================================================================== */
  /* Scene 4：地震と音と星の明るさ                                       */
  /* ================================================================== */
  function elS4Draw(a) {
    var k = S.el.stepOf[4];
    if (k === 0) elS4Quake(a);
    else if (k === 1) elS4Play(a);
    else if (k === 2) elS4Db(a);
    else elS4Star(a);
  }

  function elS4Quake(a) {
    var ms = S.el.msOf[4], ax = elAxFs(), lab = elLabFs();
    var narrowQ = elNarrow();
    var i;
    var bot = H * 0.76, top = H * 0.34;
    var barW = Math.min(W * 0.13, H * 0.19);
    var xs = [0.22, 0.48, 0.74];

    elTitle('マグニチュードは、対数のものさし', a);

    /* 桁違いが視覚的に伝わる比率（×1, ×32, ×1,000） */
    var labs = ['×1', '×約32', '×1,000'];
    var mags = [5, 6, 7];
    var ratios = [0.025, 0.14, 1.0];
    inkPts([[W * 0.10, bot], [W * 0.88, bot]], {
      color: C.ink, width: 1.2, jitter: 0.15, seed: 1000, alpha: a * 0.65
    });
    for (i = 0; i < 3; i++) {
      var on = clamp((ms - (800 + i * 900)) / 700, 0, 1);
      var bx = W * xs[i] - barW / 2;
      var hgt = Math.max(3, (bot - top) * ratios[i] * easeOutCubic(on));
      if (on > 0.02) {
        ctx.save();
        ctx.globalAlpha = a * on * (i === 2 ? 0.24 : 0.14);
        ctx.fillStyle = i === 2 ? C.verm : C.ink;
        ctx.fillRect(bx, bot - hgt, barW, hgt);
        ctx.restore();
      }
      inkPts([[bx, bot], [bx, bot - hgt], [bx + barW, bot - hgt], [bx + barW, bot]], {
        color: i === 2 ? C.verm : C.ink, width: i === 2 ? 1.8 : 1.4, jitter: 0.18, seed: 1001 + i, alpha: a * on
      });
      text('M' + mags[i], W * xs[i], bot + 18, {
        size: lab, weight: 700, alpha: a * Math.max(0.35, on), maxWidth: barW + 30
      });
      text(labs[i], W * xs[i], bot - hgt - 16, {
        size: lab, weight: 700, color: i === 2 ? C.verm : C.ink, alpha: a * Math.max(0.25, on), maxWidth: W * 0.3
      });
    }
    text('地震エネルギーの比べ方（M5 を 1 として）', W * 0.48, narrowQ ? H * 0.24 : top - 24, {
      size: ax, alpha: a * 0.72, maxWidth: W * 0.88
    });

    var na = clamp((ms - 4000) / 900, 0, 1);
    if (na > 0.01) {
      if (narrowQ) {
        text('+2で1,000倍（10倍×3回） ／ +1で約32倍', W / 2, H * 0.94, {
          size: ax, color: C.verm, weight: 700, alpha: a * na * 0.95, maxWidth: W * 0.96
        });
      } else {
        pill(['+2 で 1,000倍（10倍が3回）', '+1 で その平方根の 約32倍（32×32 ≒ 1,000）'], W * 0.5, H * 0.88, {
          size: ax + 1.2, alpha: a * na, maxW: W * 0.88, border: 'rgba(217,78,65,.35)'
        });
      }
    }
  }

  function elS4PlayGeo() {
    return {
      x0: W * 0.10,
      x1: elSafeRight(W * 0.90),
      y: H * 0.57
    };
  }

  function elS4Play(a) {
    var ax = elAxFs(), lab = elLabFs();
    var g = elS4PlayGeo();
    var M = clamp(S.el.s4M, EL_M_MIN, EL_M_MAX);
    var i;

    elTitle('マグニチュードを動かしてみよう', a);
    /* 前提常設：Mとエネルギー倍率のルール */
    text('ルール：Mが +2 でエネルギー1,000倍 ／ +1 で約32倍', W / 2, H * (elNarrow() ? 0.165 : 0.155), {
      size: ax, color: C.indigo, weight: 700, alpha: a * 0.95, maxWidth: W * 0.96
    });

    inkPts([[g.x0, g.y], [g.x1, g.y]], { color: C.ink, width: 1.6, jitter: 0.2, seed: 1101, alpha: a * 0.8 });
    for (i = 3; i <= 9; i++) {
      var px = lerp(g.x0, g.x1, (i - EL_M_MIN) / (EL_M_MAX - EL_M_MIN));
      elTickLine(px, g.y, 1, 6, a, 1.2);
      text('M' + i, px, g.y + 20, { size: ax, alpha: a * 0.7, maxWidth: W * 0.16 });
      if (i === 5) {
        inkPts([[px, g.y - 30], [px, g.y + 10]], {
          color: C.indigo, width: 1.1, jitter: 0.1, seed: 1102, alpha: a * 0.5, dash: [3, 4]
        });
      }
    }

    var knob = lerp(g.x0, g.x1, (M - EL_M_MIN) / (EL_M_MAX - EL_M_MIN));
    inkPts([[knob, g.y], [knob, H * 0.38]], {
      color: C.verm, width: 1.5, jitter: 0.15, seed: 1103, alpha: a * 0.75
    });
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = C.verm;
    ctx.beginPath();
    ctx.arc(knob, g.y, Math.max(4.5, 6 * fx()), 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = a * 0.18;
    ctx.beginPath();
    ctx.arc(knob, g.y, Math.max(10, 13 * fx()), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    text('M ' + M.toFixed(1), knob, H * 0.28, {
      size: elBigFs(), color: C.verm, alpha: a, maxWidth: W * 0.36
    });
    text('M5 の ' + elERatioStr(M), W / 2, H * 0.795, {
      size: elNumFs(), alpha: a * 0.95, maxWidth: W * 0.92
    });
    var msg = '＋1 で 約32倍';
    if (M >= 6.95 && M <= 7.05) msg = 'M7 = M5 の 1,000倍';
    else if (M >= 8.95) msg = 'M9 = M5 の 100万倍';
    else if (M < 4) msg = 'M4 = M5 の 1/32';
    text(msg, W / 2, H * 0.895, { size: ax, alpha: a * 0.75, maxWidth: W * 0.92 });

    /* 対数バー（軸の目盛りと幅を揃える） */
    var bx = g.x0, bw = g.x1 - g.x0;
    var by = H * 0.46;
    var frac = (M - EL_M_MIN) / (EL_M_MAX - EL_M_MIN);
    ctx.save();
    ctx.globalAlpha = a * 0.10;
    ctx.fillStyle = C.ink;
    ctx.fillRect(bx, by, bw, 8);
    ctx.globalAlpha = a * 0.55;
    ctx.fillStyle = C.verm;
    ctx.fillRect(bx, by, bw * frac, 8);
    ctx.restore();
    text('小', bx - 8, by + 4, { size: ax, align: 'right', alpha: a * 0.55 });
    text('大', bx + bw + 8, by + 4, { size: ax, align: 'left', alpha: a * 0.55 });
    text('（棒の長さは桁＝対数）', W / 2, by - 15, {
      size: ax, alpha: a * 0.6, maxWidth: W * 0.92
    });
    text('← → キーでも動かせます', W / 2, H * 0.955, {
      size: ax, alpha: a * 0.5, maxWidth: W * 0.92
    });
  }

  function elS4Db(a) {
    var ms = S.el.msOf[4], ax = elAxFs(), lab = elLabFs();
    var narrow = elNarrow();
    var rows = [
      { t: '音の大きさ（dB）', a: '会話 60dB ／ 電車 110dB', b: '音の強さの桁を数字に' },
      { t: '酸性・アルカリ性（pH）', a: 'レモン pH2 ／ 水 pH7 ／ 石鹸 pH10', b: '酸っぱさの元になる濃度の桁' },
      { t: '星の明るさ（等級）', a: '1等星 ／ 6等星', b: '星の明るさの桁（5差で100倍）' }
    ];
    var i;

    elTitle('dB・pH・等級も、対数の目盛り', a);

    for (i = 0; i < 3; i++) {
      var on = clamp((ms - (700 + i * 1400)) / 700, 0, 1);
      var al = a * Math.max(0.3, on);
      var cy, cx, iw;
      if (narrow) {
        cy = H * (0.285 + i * 0.245);
        cx = W * 0.12;
        iw = W * 0.12;
        text(rows[i].t, W * 0.24, cy - 12, {
          size: lab, align: 'left', weight: 700, alpha: al, maxWidth: W * 0.74
        });
        text(rows[i].a, W * 0.24, cy + 4, {
          size: ax, align: 'left', alpha: al * 0.85, maxWidth: W * 0.74
        });
        text(rows[i].b, W * 0.24, cy + 19, {
          size: ax, align: 'left', color: C.verm, weight: 700, alpha: al, maxWidth: W * 0.74
        });
      } else {
        cx = W * (0.20 + i * 0.30);
        cy = H * 0.42;
        iw = Math.min(W * 0.10, H * 0.17);
        text(rows[i].t, cx, H * 0.68, {
          size: lab, weight: 700, alpha: al, maxWidth: W * 0.29
        });
        text(rows[i].a, cx, H * 0.76, {
          size: ax, alpha: al * 0.85, maxWidth: W * 0.29
        });
        text(rows[i].b, cx, H * 0.835, {
          size: ax, color: C.verm, weight: 700, alpha: al, maxWidth: W * 0.29
        });
      }
      elS4Glyph(i, cx, cy, iw * 0.5, a * Math.max(0.25, on));
    }

    var na = clamp((ms - 5000) / 1200, 0, 1);
    if (na > 0.01) {
      text('桁違いの倍率を、扱いやすい 1〜2桁の数字に収めている', W / 2, H * 0.945, {
        size: ax, color: C.ink, weight: 700, alpha: a * na * 0.85, maxWidth: W * 0.94
      });
    }
  }

  function elS4Glyph(k, x, y, s, al) {
    ctx.save();
    ctx.globalAlpha = al;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = Math.max(1.1, s * 0.12);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (k === 0) {
      ctx.beginPath();
      ctx.moveTo(x - s * 0.8, y - s * 0.35);
      ctx.lineTo(x - s * 0.4, y - s * 0.35);
      ctx.lineTo(x + s * 0.05, y - s * 0.85);
      ctx.lineTo(x + s * 0.05, y + s * 0.85);
      ctx.lineTo(x - s * 0.4, y + s * 0.35);
      ctx.lineTo(x - s * 0.8, y + s * 0.35);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x + s * 0.05, y, s * 0.55, -0.9, 0.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x + s * 0.05, y, s * 0.9, -0.8, 0.8);
      ctx.stroke();
    } else if (k === 1) {
      ctx.beginPath();
      ctx.moveTo(x - s * 0.6, y - s * 0.85);
      ctx.lineTo(x - s * 0.6, y + s * 0.55);
      ctx.quadraticCurveTo(x, y + s * 1.05, x + s * 0.6, y + s * 0.55);
      ctx.lineTo(x + s * 0.6, y - s * 0.85);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - s * 0.6, y + s * 0.10);
      ctx.lineTo(x + s * 0.6, y + s * 0.10);
      ctx.stroke();
    } else {
      var i, a0;
      ctx.beginPath();
      for (i = 0; i < 10; i++) {
        a0 = -Math.PI / 2 + i * Math.PI / 5;
        var rr = (i % 2 === 0) ? s * 0.95 : s * 0.4;
        var px = x + Math.cos(a0) * rr, py = y + Math.sin(a0) * rr;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
    }
    ctx.restore();
  }

  function elS4Star(a) {
    var ms = S.el.msOf[4], ax = elAxFs(), lab = elLabFs();
    var narrow = elNarrow();
    var i;
    var bright = [100, 39.8, 15.8, 6.31, 2.51, 1];
    var bLabels = ['100倍', '約40倍', '約16倍', '約6倍', '約2.5倍', '1倍'];

    elTitle('星の明るさも、対数目盛り', a);

    var bot = H * 0.74, top = H * 0.36;
    var bw = (narrow ? W * 0.74 : W * 0.58) / 6;
    var bx0 = (W - bw * 6) / 2;

    inkPts([[bx0 - 6, bot], [bx0 + bw * 6 + 6, bot]], {
      color: C.ink, width: 1.2, jitter: 0.15, seed: 1200, alpha: a * 0.65
    });
    for (i = 0; i < 6; i++) {
      var on = clamp((ms - (700 + i * 380)) / 600, 0, 1);
      var hgt = Math.max(3, (bot - top) * (bright[i] / 100) * 0.94 * easeOutCubic(on));
      var bx = bx0 + i * bw;
      ctx.save();
      ctx.globalAlpha = a * Math.max(0.14, on) * (i === 0 ? 0.24 : 0.13);
      ctx.fillStyle = i === 0 ? C.verm : C.ink;
      ctx.fillRect(bx + bw * 0.16, bot - hgt, bw * 0.68, hgt);
      ctx.restore();
      inkPts([[bx + bw * 0.16, bot], [bx + bw * 0.16, bot - hgt], [bx + bw * 0.84, bot - hgt], [bx + bw * 0.84, bot]], {
        color: i === 0 ? C.verm : C.ink, width: i === 0 ? 1.6 : 1.1, jitter: 0.12, seed: 1201 + i,
        alpha: a * Math.max(0.25, on)
      });
      text((i + 1) + '等', bx + bw / 2, bot + 17, {
        size: ax, weight: i === 0 || i === 5 ? 700 : 600,
        color: i === 0 ? C.verm : C.ink, alpha: a * Math.max(0.4, on) * 0.9, maxWidth: bw + 8
      });
      /* 1等星と6等星を強調し、間は分かりやすい丸め表記に */
      if (!narrow || i === 0 || i === 4 || i === 5) {
        text(bLabels[i], bx + bw / 2, bot - hgt - 13, {
          size: ax, weight: i === 0 || i === 5 ? 700 : 600,
          color: i === 0 ? C.verm : C.ink, alpha: a * Math.max(0.18, on) * 0.9, maxWidth: bw + 14
        });
      }
    }
    text('明るさ（6等星を 1 として）', W / 2, top - (narrow ? 14 : 20), {
      size: ax, alpha: a * 0.72, maxWidth: W * 0.86
    });

    var na = clamp((ms - 2800) / 900, 0, 1);
    if (na > 0.01) {
      text('1等級上がるごとに 約2.5倍', W / 2, H * (narrow ? 0.185 : 0.195), {
        size: narrow ? lab : elNumFs(), color: C.verm, weight: 700, alpha: a * na, maxWidth: W * 0.94
      });
    }
    var na2 = clamp((ms - 4400) / 1000, 0, 1);
    if (na2 > 0.01) {
      if (narrow) {
        text('5等級で 100倍 ／ 10等級で 1万倍', W / 2, H * 0.94, {
          size: ax, weight: 700, alpha: a * na2 * 0.95, maxWidth: W * 0.96
        });
      } else {
        pill(['5等級ちがいで ちょうど100倍', '10等級ちがいで 1万倍（100×100）'], W / 2, H * 0.885, {
          size: ax + 1.2, alpha: a * na2, maxW: W * 0.88, border: 'rgba(217,78,65,.30)'
        });
      }
    }
  }

  /* ================================================================== */
  /* Scene 5：変化を見抜き、検索を速くする                               */
  /* ================================================================== */
  function elS5Draw(a) {
    var k = S.el.stepOf[5];
    if (k === 0) elS5Spread(a);
    else if (k === 1) elS5Search(a);
    else elS5Binary(a);
  }

  function elS5Spread(a) {
    var ms = S.el.msOf[5], ax = elAxFs(), lab = elLabFs();
    var narrow = elNarrow();
    var i;
    var top = H * 0.36, bot = H * 0.77;
    var half = W * (narrow ? 0.38 : 0.40);
    var boxes = [
      { x0: W * (narrow ? 0.11 : 0.09), x1: W * (narrow ? 0.11 : 0.09) + half, log: false },
      { x0: W * 0.56, x1: elSafeRight(W * 0.94), log: true }
    ];
    /* 急な増え方（1日1.4倍・朱）とゆるやかな増え方（1日1.2倍・藍）の2本を比べる */
    var curves = [
      { rate: 1.40, col: C.verm, name: '急な増え方', seed: 1300 },
      { rate: 1.20, col: C.indigo, name: 'ゆるやか', seed: 1310 }
    ];

    elTitle('対数グラフなら、勢いが傾きで一目で分かる', a);

    for (var b = 0; b < 2; b++) {
      var bx = boxes[b];
      var yMax = bx.log ? 3.3 : 1600;
      var X = function (t) { return lerp(bx.x0, bx.x1, t / 14); };
      var Y = (function (mx) {
        return function (v) { return bot - clamp(v / mx, 0, 1) * (bot - top); };
      }(yMax));
      elAxisL({ x0: bx.x0, x1: bx.x1, yT: top, yB: bot }, a);
      for (i = 0; i <= 14; i += 7) {
        elTickLine(X(i), bot, 1, 4, a);
        text(i + '日', X(i), bot + 14, { size: ax, alpha: a * 0.72, maxWidth: W * 0.14 });
      }
      if (!bx.log) {
        for (i = 0; i <= 1600; i += 800) {
          elTickLine(bx.x0, Y(i), -1, 4, a);
          text(String(i), bx.x0 - 5, Y(i), { size: ax, align: 'right', alpha: a * 0.72, maxWidth: W * 0.16 });
        }
      } else {
        for (i = 1; i <= 3; i++) {
          elTickLine(bx.x0, Y(i), -1, 4, a);
          text(String(Math.pow(10, i)), bx.x0 - 5, Y(i), {
            size: ax, align: 'right', alpha: a * 0.78, maxWidth: W * 0.16
          });
        }
      }
      text(bx.log ? '縦を対数（10倍が等間隔）' : 'ふつうのグラフ',
        (bx.x0 + bx.x1) / 2, top - (narrow ? 14 : 18), {
          size: ax, weight: 700, alpha: a * 0.85, maxWidth: bx.x1 - bx.x0 + 24
        });

      var rev = b === 0
        ? easeInOutCubic(clamp((ms - 500) / 2600, 0, 1))
        : easeInOutCubic(clamp((ms - 3200) / 2600, 0, 1));
      for (var c = 0; c < 2; c++) {
        var cv = curves[c];
        var pts = [];
        for (i = 0; i <= 84; i++) {
          var t = (i / 84) * 14 * rev;
          var v = EL_I0 * Math.pow(cv.rate, t);
          var yVal = bx.log ? Math.log(v) / Math.LN10 : v;
          if (!bx.log && v > yMax) { pts.push([X(t), Y(yMax)]); break; }
          pts.push([X(t), Y(yVal)]);
        }
        if (pts.length > 1) {
          inkPts(pts, {
            color: cv.col, width: Math.max(1.8, 2.2 * fx()),
            jitter: 0.18, seed: cv.seed + b, alpha: a
          });
          if (b === 1 && rev > 0.85) {
            var lastP = pts[pts.length - 1];
            text(cv.name, lastP[0] - 4, lastP[1] + (c === 0 ? -12 : 13), {
              size: ax, align: 'right', color: cv.col, weight: 700,
              alpha: a * clamp((rev - 0.85) / 0.15, 0, 1), maxWidth: bx.x1 - bx.x0
            });
          }
        }
      }
    }

    var na = clamp((ms - 6000) / 1200, 0, 1);
    if (na > 0.01) {
      text(narrow ? '同じ倍率＝同じ幅ずつ上がるから直線' : '毎回同じ倍率 ＝ 同じ幅ずつ上がるので直線になり、傾きで勢いを比べられる',
        W / 2, H * 0.91, {
          size: narrow ? ax : lab, color: C.verm, weight: 700, alpha: a * na, maxWidth: W * 0.96
        });
    }
  }

  function elS5Search(a) {
    var ms = S.el.msOf[5], ax = elAxFs(), lab = elLabFs();
    var narrow = elNarrow();
    var k = clamp(Math.floor((ms - 800) / 520), 0, 20);
    var x0 = W * 0.10, x1 = elSafeRight(W * 0.90);
    var bw = (x1 - x0), y = H * 0.49;
    var remain = Math.pow(0.5, k);
    var i;

    elTitle('半分ずつ絞る「二分探索」なら最大20回', a);

    /* 端から探す場合との対比 */
    text(k + ' 回目', x0, H * 0.21, {
      size: elNumFs(), align: 'left', color: C.verm, weight: 700, alpha: a
    });
    text(narrow ? '端から探すと最悪100万回' : '端から順に探すと最悪 100万回 vs 二分探索は最大 20回',
      x1, H * 0.21, {
        size: ax, align: 'right', color: C.light, weight: 700, alpha: a * 0.9, maxWidth: bw * 0.78
      });

    /* 大前提：番号順に並んだ100万のデータ */
    ctx.save();
    ctx.globalAlpha = a * 0.08;
    ctx.fillStyle = C.ink;
    ctx.fillRect(x0, y - 12, bw, 24);
    ctx.restore();
    inkPts([[x0, y - 12], [x1, y - 12], [x1, y + 12], [x0, y + 12], [x0, y - 12]], {
      color: C.ink, width: 1.2, jitter: 0.15, seed: 1401, alpha: a * 0.5
    });
    text('番号順に並んだ 100万のデータ（1番 → 100万番）', x0 + 4, y - 24, {
      size: ax, align: 'left', color: C.indigo, weight: 700, alpha: a * 0.85, maxWidth: bw
    });

    /* 1回目：左半分を捨て、以降は左右交互に半分ずつ絞り込む */
    var lo = 0, hi = 1, pLo = 0, pHi = 1;
    for (i = 1; i <= k; i++) {
      pLo = lo; pHi = hi;
      var mid = (lo + hi) / 2;
      if (i % 2 === 1) lo = mid; else hi = mid;
    }
    var cx = (x0 + x1) / 2;
    /* 1回目以降の「50万番と大小比較 → 左半分を捨てる」吹き出し＆×印 */
    if (k >= 1) {
      /* 50万番の中央仕切り線 */
      inkPts([[cx, y - 18], [cx, y + 16]], {
        color: C.verm, width: 1.5, jitter: 0.1, seed: 1405, alpha: a * 0.85, dash: [3, 3]
      });
      /* 捨てられた左半分に赤い×印 */
      var lxMid = (x0 + cx) / 2;
      var xsz = Math.min(11, H * 0.032);
      inkPts([[lxMid - xsz, y - xsz], [lxMid + xsz, y + xsz]], {
        color: C.verm, width: 2.0, jitter: 0.12, seed: 1406, alpha: a * 0.78
      });
      inkPts([[lxMid + xsz, y - xsz], [lxMid - xsz, y + xsz]], {
        color: C.verm, width: 2.0, jitter: 0.12, seed: 1407, alpha: a * 0.78
      });
      /* 吹き出し（pill） */
      pill(narrow ? ['50万番と比較', '→ 左半分を捨てる ×'] : ['50万番と大小比較 → 左半分を捨てる ×'],
        cx, H * 0.315, {
          size: ax, alpha: a * 0.96, maxW: bw * 0.96, border: 'rgba(217,78,65,.42)', color: C.verm
        });
    }

    /* 残っている範囲（1つでも見える最小幅を確保） */
    var rxL = lerp(x0, x1, lo), rxR = lerp(x0, x1, hi);
    var rMid = (rxL + rxR) / 2;
    var wNow = Math.max(10, rxR - rxL);
    if (k > 0) {
      var pxL = lerp(x0, x1, pLo), pxR = lerp(x0, x1, pHi);
      if (pxR - pxL > 12) {
        inkPts([[pxL, y - 12], [pxR, y - 12], [pxR, y + 12], [pxL, y + 12], [pxL, y - 12]], {
          color: C.ink, width: 1, jitter: 0.1, seed: 1402, alpha: a * 0.25, dash: [3, 4]
        });
      }
    }
    ctx.save();
    ctx.globalAlpha = a * 0.85;
    ctx.fillStyle = C.verm;
    ctx.fillRect(rMid - wNow / 2, y - 12, wNow, 24);
    ctx.restore();

    text('残り ' + (k >= 20 ? 1 : elGroup(EL_SEARCH_N * remain)) + ' 個', cx, y + 29, {
      size: lab, weight: 700, alpha: a * 0.92, maxWidth: bw * 0.9
    });

    /* 進行の目盛り（k = 0..20） */
    var ty = H * 0.70;
    for (i = 0; i <= 20; i++) {
      var tx = lerp(x0, x1, i / 20);
      var on = i <= k;
      ctx.save();
      ctx.globalAlpha = a * (on ? 0.85 : 0.22);
      ctx.fillStyle = on && i === k ? C.verm : C.ink;
      ctx.fillRect(tx - Math.max(1, bw / 220), ty, Math.max(2, bw / 110), on ? 14 : 8);
      ctx.restore();
      if (i % 5 === 0) {
        text(String(i), tx, ty + 27, { size: ax, alpha: a * 0.7, maxWidth: W * 0.14 });
      }
    }
    if (!narrow) text('真ん中と大小比較して半分捨てる回数', cx, ty + 45, { size: ax, alpha: a * 0.65, maxWidth: bw * 0.9 });

    var fa = clamp((ms - 9500) / 1200, 0, 1);
    if (fa > 0.01) {
      text(narrow ? '2を20回かけると100万超 → 最大20回' : '2を20回かけると約105万（100万を超える） → 最大20回で必ず見つかる',
        W / 2, narrow ? H * 0.955 : H * 0.945, {
          size: ax, color: C.verm, weight: 700, alpha: a * fa, maxWidth: W * 0.96
        });
    }
  }

  function elS5Binary(a) {
    var ms = S.el.msOf[5], ax = elAxFs(), lab = elLabFs();
    var narrowB = elNarrow();
    var xL = W * (narrowB ? 0.05 : 0.07);
    var xR = W * (narrowB ? 0.66 : 0.68);
    var top = H * 0.30, bot = H * 0.70;
    var depth = 5;   /* 0段(1) → 1段(2) → 2段(4) → 3段(8) → 4段(16) */
    var lv, j;

    elTitle('2択を枝分かれさせた図＝二分木', a);

    /* 根元から1つの末端データへたどる探索ルート（左→右→左→右）を強調 */
    var chosen = [0, 0, 1, 2, 5];

    /* ノード座標を計算 */
    var pos = [];
    for (lv = 0; lv < depth; lv++) {
      var cnt = Math.pow(2, lv);
      var row = [];
      var yy = lerp(top, bot, lv / (depth - 1));
      var span = xR - xL;
      for (j = 0; j < cnt; j++) {
        row.push([xL + span * ((j + 0.5) / cnt), yy]);
      }
      pos.push(row);
    }

    /* 枝（親→子）を上から順に描く */
    for (lv = 1; lv < depth; lv++) {
      var onE = clamp((ms - (500 + lv * 650)) / 550, 0, 1);
      if (onE <= 0.01) continue;
      var cnt2 = Math.pow(2, lv);
      for (j = 0; j < cnt2; j++) {
        var pIdx = Math.floor(j / 2);
        var pPt = pos[lv - 1][pIdx];
        var cPt = pos[lv][j];
        var isPath = (pIdx === chosen[lv - 1] && j === chosen[lv]);
        var mx = lerp(pPt[0], cPt[0], easeOutCubic(onE));
        var my = lerp(pPt[1], cPt[1], easeOutCubic(onE));
        inkPts([pPt, [mx, my]], {
          color: isPath ? C.verm : C.ink,
          width: isPath ? Math.max(2.0, 2.4 * fx()) : 1.05,
          jitter: 0.12, seed: 1500 + lv * 20 + j,
          alpha: a * onE * (isPath ? 0.95 : 0.42)
        });
      }
    }

    /* 分岐ルール「小さい← ／ →大きい」を根元（0段→1段）に明記 */
    var brA = clamp((ms - 600) / 600, 0, 1);
    if (brA > 0.01) {
      var rootPt = pos[0][0];
      text('小さい←', (rootPt[0] + pos[1][0][0]) / 2 - 12, (rootPt[1] + pos[1][0][1]) / 2 - 4, {
        size: ax, align: 'right', color: C.verm, weight: 700, alpha: a * brA, maxWidth: W * 0.24
      });
      text('→大きい', (rootPt[0] + pos[1][1][0]) / 2 + 12, (rootPt[1] + pos[1][1][1]) / 2 - 4, {
        size: ax, align: 'left', color: C.indigo, weight: 700, alpha: a * brA, maxWidth: W * 0.24
      });
    }

    /* ノード（点）と右側の「段数・枝先」ラベル */
    var labX = elSafeRight(W * 0.96);
    for (lv = 0; lv < depth; lv++) {
      var onN = clamp((ms - (350 + lv * 650)) / 500, 0, 1);
      if (onN <= 0.01) continue;
      var cnt3 = Math.pow(2, lv);
      var rDot = lv <= 2 ? Math.max(3.2, 4.2 * fx()) : (lv === 3 ? Math.max(2.5, 3.2 * fx()) : Math.max(1.8, 2.4 * fx()));
      for (j = 0; j < cnt3; j++) {
        var pt = pos[lv][j];
        var onPath = (j === chosen[lv]);
        ctx.save();
        ctx.globalAlpha = a * onN * (onPath ? 1 : 0.72);
        ctx.fillStyle = onPath ? C.verm : C.indigo;
        ctx.beginPath();
        ctx.arc(pt[0], pt[1], onPath ? rDot * 1.18 : rDot, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      var yy2 = pos[lv][0][1];
      text(lv + '段目：' + cnt3 + (lv === 4 ? '個' : '本'), labX, yy2, {
        size: ax, align: 'right', color: lv === 0 ? C.verm : C.ink,
        weight: lv === 0 || lv === 4 ? 700 : 600,
        alpha: a * onN * 0.9, maxWidth: W * 0.30
      });
    }
    /* 末端に「データ」ラベルを明記 */
    var endLabA = clamp((ms - 2900) / 600, 0, 1);
    if (endLabA > 0.01) {
      text('末端＝データ', (xL + xR) / 2, bot + 16, {
        size: ax, color: C.indigo, weight: 700, alpha: a * endLabA * 0.9, maxWidth: xR - xL
      });
    }

    /* 20段目への省略と結論 */
    var ja = clamp((ms - 4000) / 1000, 0, 1);
    if (ja > 0.01) {
      var leafPt = pos[depth - 1][chosen[depth - 1]];
      var jy = H * 0.84;
      inkPts([[leafPt[0], leafPt[1] + 5], [leafPt[0], jy - 8]], {
        color: C.verm, width: 1.4, jitter: 0.15, seed: 1590, alpha: a * ja * 0.85, dash: [3, 4]
      });
      ctx.save();
      ctx.globalAlpha = a * ja;
      ctx.fillStyle = C.verm;
      ctx.beginPath();
      ctx.arc(leafPt[0], jy, Math.max(3.4, 4.4 * fx()), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      text('データ', leafPt[0] + 10, jy, {
        size: ax, align: 'left', color: C.verm, weight: 700, alpha: a * ja, maxWidth: W * 0.22
      });
      text(narrowB ? '20段目：データ約100万' : '20段目の末端：約100万のデータ（2^20）', labX, jy, {
        size: narrowB ? ax : lab, align: 'right', color: C.verm, weight: 700,
        alpha: a * ja, maxWidth: W * 0.54
      });
      text(narrowB ? '根元からたった20歩で届く' : 'データベースもこの木の形 → 根元からたった20歩で目的のデータに届く',
        W / 2, H * 0.94, {
          size: narrowB ? ax : lab, color: C.ink, weight: 700, alpha: a * ja * 0.95, maxWidth: W * 0.96
        });
    }
    text('「小さい← ／ →大きい」の2択で1段ごとに枝先が2倍', W / 2, H * 0.19, {
      size: ax, color: C.indigo, weight: 700, alpha: a * 0.85, maxWidth: W * 0.94
    });
  }

  /* ================================================================== */
  /* Scene 6：桁を超えて世界を測る（汎用エンジン＋独自データ）            */
  /* ================================================================== */
  /* 点灯時刻は MP3 の無音区間を実測して同期（voiceAt 0.3s 加算済み） */
  var EL6_RECAP_T = [300, 2340, 4160, 6000, 7940, 9580];
  var EL6_K1_T = [4900, 9920, 14760];
  var EL6_K2_T = [300, 5420];
  var EL6_EX_T = [
    4630, 5950, 7150, 8680, 10110, 11800, 12970, 14410, 15730, 17290, 18600, 19850,
    21440, 22980, 24410, 25750, 27090, 28300, 29820, 31170, 32710, 34030, 35260, 36860
  ];

  /* --- recap の線画（折紙 / コイン / 定規 / 地震波 / 直線 / 虫眼鏡） --- */
  function el6RecapIcon(kind, c, x, y, s) {
    var i, px;
    if (kind === 0) {
      c.beginPath();
      c.moveTo(x - s * 0.85, y + s * 0.7);
      c.lineTo(x + s * 0.05, y - s * 0.8);
      c.lineTo(x + s * 0.85, y + s * 0.7);
      c.closePath();
      c.stroke();
      c.beginPath();
      c.moveTo(x + s * 0.05, y - s * 0.8);
      c.lineTo(x + s * 0.05, y + s * 0.7);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.85, y + s * 0.7);
      c.lineTo(x + s * 0.05, y + s * 0.05);
      c.stroke();
    } else if (kind === 1) {
      for (i = 0; i < 3; i++) {
        var cy = y + s * 0.4 - i * s * 0.34;
        c.beginPath();
        c.ellipse ? c.ellipse(x, cy, s * 0.72, s * 0.26, 0, 0, Math.PI * 2)
          : c.arc(x, cy, s * 0.5, 0, Math.PI * 2);
        c.stroke();
      }
    } else if (kind === 2) {
      c.beginPath();
      c.rect(x - s * 0.9, y - s * 0.35, s * 1.8, s * 0.7);
      c.stroke();
      for (i = 0; i < 4; i++) {
        px = x - s * 0.9 + s * 0.36 * (i + 0.5);
        c.beginPath();
        c.moveTo(px, y - s * 0.35);
        c.lineTo(px, y + (i % 2 ? s * 0.02 : s * 0.2));
        c.stroke();
      }
    } else if (kind === 3) {
      c.beginPath();
      c.moveTo(x - s * 0.95, y + s * 0.2);
      c.lineTo(x - s * 0.55, y + s * 0.2);
      c.lineTo(x - s * 0.35, y - s * 0.75);
      c.lineTo(x - s * 0.1, y + s * 0.8);
      c.lineTo(x + s * 0.15, y - s * 0.45);
      c.lineTo(x + s * 0.4, y + s * 0.2);
      c.lineTo(x + s * 0.95, y + s * 0.2);
      c.stroke();
    } else if (kind === 4) {
      c.beginPath();
      c.moveTo(x - s * 0.8, y + s * 0.8);
      c.lineTo(x - s * 0.8, y - s * 0.8);
      c.moveTo(x - s * 0.8, y + s * 0.8);
      c.lineTo(x + s * 0.8, y + s * 0.8);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.7, y + s * 0.6);
      c.lineTo(x + s * 0.7, y - s * 0.6);
      c.stroke();
      for (i = 0; i < 3; i++) {
        c.beginPath();
        c.arc(x - s * 0.45 + i * s * 0.45, y + s * 0.6 - i * s * 0.4, Math.max(0.9, s * 0.08), 0, Math.PI * 2);
        c.fill();
      }
    } else {
      c.beginPath();
      c.arc(x - s * 0.15, y - s * 0.15, s * 0.55, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.moveTo(x + s * 0.28, y + s * 0.28);
      c.lineTo(x + s * 0.8, y + s * 0.8);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.15, y - s * 0.55);
      c.lineTo(x - s * 0.15, y + s * 0.25);
      c.stroke();
    }
  }

  /* --- 5つの型の線画 ------------------------------------------------- */
  function el6TypeGlyph(kind, c, x, y, s) {
    var i;
    if (kind === 0) {
      c.beginPath();
      c.moveTo(x - s * 0.85, y + s * 0.8);
      c.lineTo(x - s * 0.85, y - s * 0.8);
      c.moveTo(x - s * 0.85, y + s * 0.8);
      c.lineTo(x + s * 0.8, y + s * 0.8);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.8, y + s * 0.75);
      c.quadraticCurveTo(x + s * 0.2, y + s * 0.6, x + s * 0.75, y - s * 0.7);
      c.stroke();
      c.beginPath();
      c.moveTo(x + s * 0.75, y - s * 0.7);
      c.lineTo(x + s * 0.4, y - s * 0.6);
      c.moveTo(x + s * 0.75, y - s * 0.7);
      c.lineTo(x + s * 0.7, y - s * 0.32);
      c.stroke();
    } else if (kind === 1) {
      c.beginPath();
      c.moveTo(x - s * 0.85, y - s * 0.6);
      c.lineTo(x - s * 0.4, y - s * 0.6);
      c.lineTo(x - s * 0.4, y - s * 0.1);
      c.lineTo(x + s * 0.05, y - s * 0.1);
      c.lineTo(x + s * 0.05, y + s * 0.3);
      c.lineTo(x + s * 0.5, y + s * 0.3);
      c.lineTo(x + s * 0.5, y + s * 0.62);
      c.lineTo(x + s * 0.85, y + s * 0.62);
      c.stroke();
    } else if (kind === 2) {
      c.beginPath();
      c.moveTo(x - s * 0.9, y + s * 0.25);
      c.lineTo(x + s * 0.9, y + s * 0.25);
      c.stroke();
      for (i = 0; i < 4; i++) {
        var px = x - s * 0.75 + i * s * 0.5;
        c.beginPath();
        c.moveTo(px, y + s * 0.25);
        c.lineTo(px, y - s * 0.35);
        c.stroke();
        c.beginPath();
        c.arc(px, y - s * 0.55, Math.max(0.9, s * 0.075), 0, Math.PI * 2);
        c.fill();
      }
    } else if (kind === 3) {
      c.beginPath();
      c.moveTo(x - s * 0.9, y + s * 0.7);
      c.quadraticCurveTo(x - s * 0.4, y + s * 0.6, x - s * 0.25, y - s * 0.7);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.15, y);
      c.lineTo(x + s * 0.25, y);
      c.stroke();
      c.beginPath();
      c.moveTo(x + s * 0.25, y);
      c.lineTo(x + s * 0.38, y - s * 0.14);
      c.moveTo(x + s * 0.25, y);
      c.lineTo(x + s * 0.38, y + s * 0.14);
      c.stroke();
      c.beginPath();
      c.moveTo(x + s * 0.45, y + s * 0.55);
      c.lineTo(x + s * 0.9, y - s * 0.55);
      c.stroke();
    } else {
      for (i = 0; i < 4; i++) {
        var w = s * 1.6 * Math.pow(0.55, i);
        var yy = y - s * 0.6 + i * s * 0.42;
        c.beginPath();
        c.rect(x - w / 2, yy, w, s * 0.2);
        c.stroke();
      }
    }
  }

  /* --- 24事例の線画 -------------------------------------------------- */
  function el6ExGlyph(k, c, x, y, s) {
    var i, a0;
    if (k === 0) {
      for (i = 0; i < 3; i++) {
        c.beginPath();
        c.arc(x - s * 0.4, y + s * 0.5 - i * s * 0.28, s * 0.26, 0, Math.PI * 2);
        c.stroke();
      }
      c.beginPath();
      c.moveTo(x + s * 0.1, y + s * 0.6);
      c.quadraticCurveTo(x + s * 0.5, y + s * 0.4, x + s * 0.8, y - s * 0.6);
      c.stroke();
    } else if (k === 1) {
      c.beginPath();
      c.arc(x - s * 0.4, y - s * 0.4, s * 0.24, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.arc(x + s * 0.4, y + s * 0.4, s * 0.24, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.moveTo(x + s * 0.6, y - s * 0.65);
      c.lineTo(x - s * 0.6, y + s * 0.65);
      c.stroke();
    } else if (k === 2) {
      for (i = 0; i < 5; i++) {
        var hx = x - s * 0.7 + i * s * 0.35;
        var hh = s * 0.3 + i * s * 0.1;
        c.beginPath();
        c.arc(hx, y + s * 0.7 - hh, Math.max(0.9, s * 0.09), 0, Math.PI * 2);
        c.fill();
        c.beginPath();
        c.moveTo(hx, y + s * 0.7 - hh + s * 0.1);
        c.lineTo(hx, y + s * 0.72);
        c.stroke();
      }
    } else if (k === 3) {
      c.beginPath();
      c.arc(x - s * 0.45, y - s * 0.35, s * 0.28, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.arc(x + s * 0.35, y - s * 0.2, s * 0.24, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.arc(x - s * 0.1, y + s * 0.45, s * 0.22, 0, Math.PI * 2);
      c.stroke();
    } else if (k === 4) {
      c.beginPath();
      c.arc(x, y, s * 0.22, 0, Math.PI * 2);
      c.stroke();
      for (i = 0; i < 5; i++) {
        a0 = -Math.PI / 2 + i * (Math.PI * 2 / 5);
        var nx = x + Math.cos(a0) * s * 0.72, ny = y + Math.sin(a0) * s * 0.72;
        c.beginPath();
        c.moveTo(x + Math.cos(a0) * s * 0.22, y + Math.sin(a0) * s * 0.22);
        c.lineTo(nx, ny);
        c.stroke();
        c.beginPath();
        c.arc(nx, ny, Math.max(0.9, s * 0.09), 0, Math.PI * 2);
        c.fill();
      }
    } else if (k === 5) {
      c.beginPath();
      c.arc(x, y, s * 0.42, 0, Math.PI * 2);
      c.stroke();
      for (i = 0; i < 8; i++) {
        a0 = i * Math.PI / 4;
        c.beginPath();
        c.moveTo(x + Math.cos(a0) * s * 0.42, y + Math.sin(a0) * s * 0.42);
        c.lineTo(x + Math.cos(a0) * s * 0.68, y + Math.sin(a0) * s * 0.68);
        c.stroke();
      }
    } else if (k === 6) {
      c.beginPath();
      c.rect(x - s * 0.75, y - s * 0.62, s * 0.7, s * 0.28);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.7, y + s * 0.1);
      c.quadraticCurveTo(x - s * 0.2, y + s * 0.1, x + s * 0.75, y + s * 0.66);
      c.stroke();
    } else if (k === 7) {
      c.beginPath();
      c.moveTo(x - s * 0.5, y - s * 0.7);
      c.quadraticCurveTo(x - s * 0.9, y + s * 0.7, x + s * 0.5, y + s * 0.7);
      c.quadraticCurveTo(x + s * 0.85, y - s * 0.1, x + s * 0.5, y - s * 0.7);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.5, y - s * 0.7);
      c.lineTo(x + s * 0.5, y - s * 0.7);
      c.stroke();
    } else if (k === 8) {
      c.beginPath();
      c.moveTo(x - s * 0.6, y - s * 0.1);
      c.lineTo(x + s * 0.0, y - s * 0.1);
      c.lineTo(x + s * 0.0, y + s * 0.6);
      c.lineTo(x + s * 0.6, y + s * 0.6);
      c.stroke();
      for (i = 0; i < 2; i++) {
        c.beginPath();
        c.moveTo(x - s * 0.45 + i * s * 0.45, y - s * 0.2);
        c.quadraticCurveTo(x - s * 0.2 + i * s * 0.45, y - s * 0.6, x - s * 0.45 + i * s * 0.45, y - s * 0.85);
        c.stroke();
      }
    } else if (k === 9) {
      c.beginPath();
      c.rect(x - s * 0.8, y - s * 0.42, s * 1.4, s * 0.84);
      c.stroke();
      c.beginPath();
      c.rect(x + s * 0.6, y - s * 0.16, s * 0.16, s * 0.32);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.6, y + s * 0.3);
      c.lineTo(x - s * 0.6, y + s * 0.05);
      c.lineTo(x - s * 0.3, y - s * 0.3);
      c.lineTo(x - s * 0.3, y + s * 0.3);
      c.stroke();
    } else if (k === 10) {
      c.beginPath();
      c.moveTo(x - s * 0.9, y);
      c.lineTo(x - s * 0.5, y);
      c.lineTo(x - s * 0.28, y - s * 0.7);
      c.lineTo(x - s * 0.02, y + s * 0.7);
      c.lineTo(x + s * 0.25, y - s * 0.4);
      c.lineTo(x + s * 0.5, y);
      c.lineTo(x + s * 0.9, y);
      c.stroke();
    } else if (k === 11) {
      c.beginPath();
      c.moveTo(x - s * 0.7, y - s * 0.3);
      c.lineTo(x - s * 0.35, y - s * 0.3);
      c.lineTo(x + s * 0.05, y - s * 0.75);
      c.lineTo(x + s * 0.05, y + s * 0.75);
      c.lineTo(x - s * 0.35, y + s * 0.3);
      c.lineTo(x - s * 0.7, y + s * 0.3);
      c.closePath();
      c.stroke();
      c.beginPath();
      c.arc(x + s * 0.05, y, s * 0.5, -0.9, 0.9);
      c.stroke();
    } else if (k === 12) {
      c.beginPath();
      c.moveTo(x - s * 0.25, y - s * 0.8);
      c.lineTo(x - s * 0.25, y - s * 0.1);
      c.lineTo(x - s * 0.7, y + s * 0.7);
      c.lineTo(x + s * 0.7, y + s * 0.7);
      c.lineTo(x + s * 0.25, y - s * 0.1);
      c.lineTo(x + s * 0.25, y - s * 0.8);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.5, y + s * 0.4);
      c.lineTo(x + s * 0.5, y + s * 0.4);
      c.stroke();
    } else if (k === 13) {
      c.beginPath();
      for (i = 0; i < 10; i++) {
        a0 = -Math.PI / 2 + i * Math.PI / 5;
        var rr = (i % 2 === 0) ? s * 0.85 : s * 0.36;
        var px2 = x + Math.cos(a0) * rr, py2 = y + Math.sin(a0) * rr;
        if (i === 0) c.moveTo(px2, py2); else c.lineTo(px2, py2);
      }
      c.closePath();
      c.stroke();
    } else if (k === 14) {
      c.beginPath();
      c.rect(x - s * 0.6, y - s * 0.7, s * 1.2, s * 1.4);
      c.stroke();
      c.beginPath();
      c.arc(x - s * 0.2, y - s * 0.3, s * 0.12, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.moveTo(x + s * 0.25, y - s * 0.45);
      c.lineTo(x + s * 0.25, y - s * 0.15);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.35, y + s * 0.45);
      c.lineTo(x + s * 0.35, y + s * 0.45);
      c.stroke();
    } else if (k === 15) {
      for (i = 0; i < 3; i++) {
        c.beginPath();
        c.moveTo(x - s * 0.85, y - s * 0.5 + i * s * 0.45);
        c.lineTo(x - s * 0.1, y - s * 0.5 + i * s * 0.45);
        c.stroke();
      }
      c.beginPath();
      c.arc(x + s * 0.45, y + s * 0.1, s * 0.38, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.moveTo(x + s * 0.72, y + s * 0.38);
      c.lineTo(x + s * 0.95, y + s * 0.62);
      c.stroke();
    } else if (k === 16) {
      c.beginPath();
      c.arc(x - s * 0.5, y, s * 0.32, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.18, y);
      c.lineTo(x + s * 0.8, y);
      c.stroke();
      c.beginPath();
      c.moveTo(x + s * 0.45, y);
      c.lineTo(x + s * 0.45, y + s * 0.3);
      c.moveTo(x + s * 0.68, y);
      c.lineTo(x + s * 0.68, y + s * 0.22);
      c.stroke();
    } else if (k === 17) {
      c.beginPath();
      c.moveTo(x - s * 0.9, y - s * 0.5);
      c.quadraticCurveTo(x, y + s * 0.9, x + s * 0.9, y - s * 0.5);
      c.stroke();
      c.beginPath();
      c.arc(x, y + s * 0.28, Math.max(1, s * 0.11), 0, Math.PI * 2);
      c.fill();
    } else if (k === 18) {
      c.beginPath();
      c.arc(x, y, s * 0.75, 0, Math.PI * 2);
      c.stroke();
      for (i = 0; i < 6; i++) {
        a0 = i * Math.PI / 3;
        c.beginPath();
        c.moveTo(x + Math.cos(a0) * s * 0.75, y + Math.sin(a0) * s * 0.75);
        c.lineTo(x + Math.cos(a0 + 0.9) * s * 0.32, y + Math.sin(a0 + 0.9) * s * 0.32);
        c.stroke();
      }
    } else if (k === 19) {
      c.beginPath();
      c.arc(x - s * 0.35, y + s * 0.45, s * 0.22, 0, Math.PI * 2);
      c.fill();
      c.beginPath();
      c.moveTo(x - s * 0.15, y + s * 0.45);
      c.lineTo(x - s * 0.15, y - s * 0.6);
      c.lineTo(x + s * 0.55, y - s * 0.75);
      c.stroke();
    } else if (k === 20) {
      for (i = 0; i < 3; i++) {
        var bh = s * (0.3 + i * 0.28);
        c.beginPath();
        c.rect(x - s * 0.7 + i * s * 0.5, y + s * 0.7 - bh, s * 0.3, bh);
        c.stroke();
      }
    } else if (k === 21) {
      c.beginPath();
      c.rect(x - s * 0.8, y - s * 0.7, s * 0.9, s * 1.4);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.8, y - s * 0.2);
      c.lineTo(x + s * 0.1, y - s * 0.2);
      c.moveTo(x - s * 0.8, y + s * 0.35);
      c.lineTo(x + s * 0.1, y + s * 0.35);
      c.stroke();
      c.beginPath();
      c.moveTo(x + s * 0.3, y + s * 0.5);
      c.lineTo(x + s * 0.6, y);
      c.lineTo(x + s * 0.95, y - s * 0.5);
      c.stroke();
    } else if (k === 22) {
      for (i = 0; i < 7; i++) {
        var bx2 = x + Math.cos(i * 1.9) * s * 0.45;
        var by2 = y + Math.sin(i * 1.9) * s * 0.45;
        c.beginPath();
        c.ellipse ? c.ellipse(bx2, by2, s * 0.16, s * 0.1, i, 0, Math.PI * 2)
          : c.arc(bx2, by2, s * 0.12, 0, Math.PI * 2);
        c.stroke();
      }
    } else {
      c.beginPath();
      c.arc(x, y, s * 0.13, 0, Math.PI * 2);
      c.fill();
      for (i = 0; i < 3; i++) {
        a0 = -Math.PI / 2 + i * (Math.PI * 2 / 3);
        c.beginPath();
        c.arc(x + Math.cos(a0) * s * 0.4, y + Math.sin(a0) * s * 0.4, s * 0.3, a0 - 0.6, a0 + 0.6);
        c.stroke();
      }
    }
  }

  /* --- 結び：y=x を挟んで指数と対数が向かい合う ---------------------- */
  function el6DrawClose(c, w, h, a, st) {
    if (a <= 0.01) return;
    var f = fx();
    var narrow = w < 620;
    var hfs = Math.max(16, 16.4 * elS());
    var fs = Math.max(10.6, 12.8 * elS());
    var box = {
      x0: w * (narrow ? 0.12 : 0.11),
      x1: w * (narrow ? 0.86 : 0.89),
      yT: h * (narrow ? 0.36 : 0.32),
      yB: h * (narrow ? 0.84 : 0.84)
    };
    var i, t, X, Y;

    text('指数と対数は、鏡うつし', w / 2, h * 0.085, {
      size: hfs, weight: 700, alpha: a * 0.85, maxWidth: w * 0.94
    });

    inkPts([[box.x0, box.yB], [box.x1, box.yT]], {
      color: C.light, width: 1.2, jitter: 0.3, seed: 1701, alpha: a * 0.7, dash: [5, 5]
    });
    text('y = x', lerp(box.x0, box.x1, 0.6), lerp(box.yB, box.yT, 0.6) - 14, {
      size: fs, align: 'left', color: C.light, alpha: a * 0.95, family: MATH_FONT
    });

    var expPts = [], logPts = [];
    for (i = 0; i <= 80; i++) {
      t = i / 80;
      X = lerp(box.x0, box.x1, t);
      Y = box.yB - (box.yB - box.yT) * ((Math.pow(2, 3 * t) - 1) / 7);
      expPts.push([X, Y]);
      Y = box.yB - (box.yB - box.yT) * (Math.log(1 + 7 * t) / Math.LN2 / 3);
      logPts.push([X, Y]);
    }
    inkPts(expPts, { color: C.verm, width: Math.max(2, 2.4 * f), jitter: 0.2, seed: 1702, alpha: a });
    inkPts(logPts, { color: C.indigo, width: Math.max(2, 2.4 * f), jitter: 0.2, seed: 1703, alpha: a });

    inkPts([[box.x0, box.yB], [box.x1, box.yB]], {
      color: C.ink, width: 1.2, jitter: 0.15, seed: 1704, alpha: a * 0.5
    });
    inkPts([[box.x0, box.yB], [box.x0, box.yT]], {
      color: C.ink, width: 1.2, jitter: 0.15, seed: 1705, alpha: a * 0.5
    });

    text('2^x', box.x1 - 10, box.yT - 16, {
      size: fs, align: 'right', color: C.verm, alpha: a * 0.95, family: MATH_FONT
    });
    text('log2 x', box.x0 + 10, box.yT + 18, {
      size: fs, align: 'left', color: C.indigo, alpha: a * 0.95, family: MATH_FONT
    });

    var tan = clamp(st ? (st.tan || 0) : 0, 0, 1);
    var pulse = REDUCED ? 0 : 0.5 + 0.5 * Math.sin((st && st.ms ? st.ms : 0) / 700);
    if (tan > 0.01) {
      var u = 0.12 + 0.72 * tan;
      var px = lerp(box.x0, box.x1, u);
      var pe = box.yB - (box.yB - box.yT) * ((Math.pow(2, 3 * u) - 1) / 7);
      var pl = box.yB - (box.yB - box.yT) * (Math.log(1 + 7 * u) / Math.LN2 / 3);
      ctx.save();
      ctx.globalAlpha = a * 0.5 * tan;
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 4]);
      ctx.beginPath();
      ctx.moveTo(px, pe);
      ctx.lineTo(px, pl);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
      ctx.save();
      ctx.globalAlpha = a * tan;
      ctx.fillStyle = C.verm;
      ctx.beginPath();
      ctx.arc(px, pe, Math.max(2.4, 3 * f), 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = a * 0.18 * tan * (0.4 + 0.6 * pulse);
      ctx.beginPath();
      ctx.arc(px, pe, Math.max(8, 10 * f), 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = a * tan;
      ctx.fillStyle = C.indigo;
      ctx.beginPath();
      ctx.arc(px, pl, Math.max(2.4, 3 * f), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    text('桁違いを、自分のものさしで', w / 2, h * (narrow ? 0.955 : 0.94), {
      size: fs, alpha: a * 0.75, maxWidth: w * 0.94
    });
  }

  var EL6 = {
    heading: '桁が変わるほどの変化がある場面なら、何でも。',
    headingLines: ['桁が変わるほどの', '変化がある場面なら、何でも。'],
    kindsTitle: '指数・対数の使い方 5つ',
    recap: [
      { label: '紙折り', draw: function (c, x, y, s) { el6RecapIcon(0, c, x, y, s); } },
      { label: '複利', draw: function (c, x, y, s) { el6RecapIcon(1, c, x, y, s); } },
      { label: 'ものさし', draw: function (c, x, y, s) { el6RecapIcon(2, c, x, y, s); } },
      { label: '地震', draw: function (c, x, y, s) { el6RecapIcon(3, c, x, y, s); } },
      { label: '対数グラフ', draw: function (c, x, y, s) { el6RecapIcon(4, c, x, y, s); } },
      { label: '検索', draw: function (c, x, y, s) { el6RecapIcon(5, c, x, y, s); } }
    ],
    types: [
      { title: '倍々の成長', sub: '複利・拡散', draw: function (c, x, y, s) { el6TypeGlyph(0, c, x, y, s); } },
      { title: '半減と減衰', sub: '薬・年代測定', draw: function (c, x, y, s) { el6TypeGlyph(1, c, x, y, s); } },
      { title: '桁のものさし', sub: '地震・dB・pH', draw: function (c, x, y, s) { el6TypeGlyph(2, c, x, y, s); } },
      { title: '勢いを直線に', sub: '対数グラフ', draw: function (c, x, y, s) { el6TypeGlyph(3, c, x, y, s); } },
      { title: '情報と検索', sub: 'ビット・二分探索', draw: function (c, x, y, s) { el6TypeGlyph(4, c, x, y, s); } }
    ],
    examples: [],
    close: el6DrawClose,
    t: { recap: EL6_RECAP_T, k1: EL6_K1_T, k2: EL6_K2_T, ex: EL6_EX_T }
  };

  var EL6_EX_LABELS = [
    '複利計算', '金利', '人口爆発', '細胞分裂', 'SNS拡散', '感染症',
    '薬の代謝', '年代測定', '冷却速度', '充電曲線', '地震規模', '音のdB',
    '酸性pH', '星の等級', '情報量', '高速検索', '暗号強度', 'AI損失',
    'カメラ絞り', '音階比', '経済成長', '負荷予測', '細菌増殖', '放射線'
  ];
  (function () {
    for (var i = 0; i < 24; i++) {
      (function (idx) {
        EL6.examples.push({
          label: EL6_EX_LABELS[idx],
          draw: function (c, x, y, s) { el6ExGlyph(idx, c, x, y, s); }
        });
      }(i));
    }
  }());

  function elS6Enter(k) {
    if (!S.el.s6) elResetState();
    S.el.s6 = {
      step: 0, ms: 0,
      dot: [0, 0, 0, 0, 0, 0], cur: -1,
      typeOn: [0, 0, 0, 0, 0], typeLit: [1, 1, 1, 1, 1],
      ex: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      exLit: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      baseA: 1, kindsA: 0, gridA: 0, closeA: 0, tan: 0
    };
    s6gEnter(EL6, S.el.s6, k);
  }

  function elS6Tick(k, ms) {
    if (!S.el.s6) elS6Enter(k);
    s6gTick(EL6, S.el.s6, k, ms);
  }

  /* ================================================================== */
  /* 本描画                                                              */
  /* ================================================================== */
  function elDrawFrame() {
    if (!S.el) return;
    if (S.el1A > 0.01) elS1Draw(S.el1A);
    if (S.el2A > 0.01) elS2Draw(S.el2A);
    if (S.el3A > 0.01) elS3Draw(S.el3A);
    if (S.el4A > 0.01) elS4Draw(S.el4A);
    if (S.el5A > 0.01) elS5Draw(S.el5A);
    if (S.el6A > 0.01) drawScene6Generic(EL6, S.el.s6, S.el6A);
  }

  /* ================================================================== */
  /* 体験（スライダー2つ・キャンバス直接ドラッグ1つ）                    */
  /* ================================================================== */
  function elUpdateReadout() {
    if (!S.el) return;
    var k = promptKind(), v = '';
    if (k === 'er') {
      var c = Math.round(elComp(S.el.s2R)), s = Math.round(elSimple(S.el.s2R));
      v = '年利 ' + S.el.s2R.toFixed(1) + '% ／ 複利 ' + c + '万円・単利 ' + s + '万円（差 ' + (c - s) + '万円）';
      if (nValue && nValue.textContent !== S.el.s2R.toFixed(1)) nValue.textContent = S.el.s2R.toFixed(1);
    } else if (k === 'eu') {
      v = '目盛り ' + Math.round(S.el.s3U * 100) + '% 対数 ／ ' +
        (S.el.s3U > 0.85 ? 'ほぼ等間隔' : (S.el.s3U < 0.15 ? '左端に潰れる' : '切り替え中'));
      if (nValue && nValue.textContent !== Math.round(S.el.s3U * 100) + '%') {
        nValue.textContent = Math.round(S.el.s3U * 100) + '%';
      }
    } else if (k === 'em') {
      v = 'M ' + S.el.s4M.toFixed(1) + ' ／ M5 の ' + elERatioStr(S.el.s4M);
    }
    if (readoutEl && readoutEl.textContent !== v) readoutEl.textContent = v;
  }

  function elSetM(v) {
    S.el.s4M = clamp(Math.round(v * 10) / 10, EL_M_MIN, EL_M_MAX);
    elUpdateReadout();
    syncCanvasA11y();
  }

  function elMFromPointer(ev) {
    var rect = canvas.getBoundingClientRect();
    var px = (ev.clientX - rect.left) * (W / Math.max(1, rect.width));
    var g = elS4PlayGeo();
    var v = EL_M_MIN + clamp((px - g.x0) / Math.max(1, g.x1 - g.x0), 0, 1) * (EL_M_MAX - EL_M_MIN);
    return v;
  }

  /* キャンバス直接ドラッグ（em）だけ、テンプレートの movePoint を横取りする。
     x/p/d/qf/qp など他の単元の挙動はそのまま委譲する */
  var elPrevMovePoint = movePoint;
  movePoint = function (ev) {
    if (promptKind() === 'em') { elSetM(elMFromPointer(ev)); return; }
    elPrevMovePoint(ev);
  };

  /* 待機中の readout は draw() が「x = …」へ戻してしまうため、
     指数・対数の体験のときだけ描画のあとに上書きする */
  var elPrevDraw = draw;
  draw = function () {
    elPrevDraw();
    if (mode !== 'waiting' || !promptEl || promptEl.hidden) return;
    var k = promptKind();
    if (k === 'er' || k === 'eu' || k === 'em') elUpdateReadout();
  };

  /* ================================================================== */
  /* ステップ定義（25ステップ / 音声込み 約5分8秒）                       */
  /* ================================================================== */
  var STEPS_EXPLOG = [
    /* ---- Scene 1：紙を折ると月まで届く？ ---- */
    {
      id: 'el1-fold', scene: 1, dur: 8500, voiceAt: 0.3,
      speech: '厚さ0.1ミリの紙を半分に折ると、厚さは2倍。もう一度折ると4倍、3回で8倍になります。',
      enter: function () { elEnter(1, 0); },
      tick: function (p, ms) { elTick(1, 0, ms); }
    },
    {
      id: 'el1-curve', scene: 1, dur: 9500, voiceAt: 0.3,
      speech: '同じ数を何度もかけ続ける増え方を、指数関数と呼びます。最初はゆっくりでも、途中から一気に跳ね上がるんです。',
      enter: function () { elEnter(1, 1); },
      tick: function (p, ms) { elTick(1, 1, ms); }
    },
    {
      id: 'el1-moon', scene: 1, dur: 8444, voiceAt: 0.3,
      speech: 'もしこの紙を42回折れたら、厚さはなんと月までの距離、38万キロメートルを超えてしまいます。',
      enter: function () { elEnter(1, 2); },
      tick: function (p, ms) { elTick(1, 2, ms); }
    },
    {
      id: 'el1-rice', scene: 1, dur: 10988, voiceAt: 0.3,
      speech: 'チェス盤の1マス目に米を1粒、2マス目に2粒、3マス目に4粒と倍々で置いていく昔話も同じです。60マス目まで続ければ、地球上の米を超えてしまいます。',
      enter: function () { elEnter(1, 3); },
      tick: function (p, ms) { elTick(1, 3, ms); }
    },
    {
      id: 'el1-linear', scene: 1, dur: 8500, voiceAt: 0.3,
      speech: '毎回同じ数を足す直線とは違い、かけ算で増える指数は、私たちの予想をはるかに超えるスピードで大きくなります。',
      enter: function () { elEnter(1, 4); },
      tick: function (p, ms) { elTick(1, 4, ms); }
    },
    /* ---- Scene 2：複利と半減期 ---- */
    {
      id: 'el2-compound', scene: 2, dur: 9500, voiceAt: 0.3,
      speech: '貯金や投資で、増えた利息にもさらに利息がつくのが複利です。元本だけに利息がつく単利と比べて、時間が経つほど指数のカーブで雪だるま式に増えていきます。',
      enter: function () { elEnter(2, 0); },
      tick: function (p, ms) { elTick(2, 0, ms); }
    },
    {
      id: 'el2-play', scene: 2, dur: 7100, voiceAt: 0.3,
      interactive: true, interactiveKind: 'er',
      speech: '年利のスライダーを動かして、30年後にどれくらい差が開くか、確かめてみましょう。',
      enter: function () { elEnter(2, 1); },
      tick: function (p, ms) { elTick(2, 1, ms); }
    },
    {
      id: 'el2-decay', scene: 2, dur: 9500, voiceAt: 0.3,
      speech: '逆に、一定の時間が経つごとに半分へ減っていくのも指数関数。量がちょうど半分になるまでにかかる時間を『半減期』と呼び、薬が体から抜ける速さや、放射性物質の減り方がこれにあたります。',
      enter: function () { elEnter(2, 2); },
      tick: function (p, ms) { elTick(2, 2, ms); }
    },
    {
      id: 'el2-carbon', scene: 2, dur: 8300, voiceAt: 0.3,
      speech: '生きている間は一定の割合で入っている炭素14が、死ぬと約5730年ごとに半分へ減り始めるので、残った割合から何千年も前の遺跡や化石の年代を逆算できるんです。',
      enter: function () { elEnter(2, 3); },
      tick: function (p, ms) { elTick(2, 3, ms); }
    },
    /* ---- Scene 3：桁違いを収める「対数」のものさし ---- */
    {
      id: 'el3-problem', scene: 3, dur: 9000, voiceAt: 0.3,
      speech: '1センチのビー玉から100メートルの鉄塔まで、桁が違うものを普通の定規に並べると、小さいものは左端に潰れて見えなくなります。',
      enter: function () { elEnter(3, 0); },
      tick: function (p, ms) { elTick(3, 0, ms); }
    },
    {
      id: 'el3-log', scene: 3, dur: 10000, voiceAt: 0.3,
      speech: 'そこで、10を何回かけたか、つまり桁の数を目盛りにします。10は1、100は2、1000は3。これが対数、ログの考え方です。',
      enter: function () { elEnter(3, 1); },
      tick: function (p, ms) { elTick(3, 1, ms); }
    },
    {
      id: 'el3-play', scene: 3, dur: 7244, voiceAt: 0.3,
      interactive: true, interactiveKind: 'eu',
      speech: 'スライダーを動かして、普通の目盛りから対数の目盛りへ切り替わる様子を、見てみましょう。',
      enter: function () { elEnter(3, 2); },
      tick: function (p, ms) { elTick(3, 2, ms); }
    },
    {
      id: 'el3-human', scene: 3, dur: 8500, voiceAt: 0.3,
      speech: '実は、人の耳や目も対数のように感じています。音の強さが10倍になっても、耳には少し大きくなったくらいに感じるんです。',
      enter: function () { elEnter(3, 3); },
      tick: function (p, ms) { elTick(3, 3, ms); }
    },
    /* ---- Scene 4：地震と音と星の明るさ ---- */
    {
      id: 'el4-quake', scene: 4, dur: 10000, voiceAt: 0.3,
      speech: '地震の大きさを表すマグニチュードも、対数のものさしです。数字が2増えるとエネルギーが1000倍になるように決められているため、1増えるだけでもそのルート、約32倍になるんです。',
      enter: function () { elEnter(4, 0); },
      tick: function (p, ms) { elTick(4, 0, ms); }
    },
    {
      id: 'el4-play', scene: 4, dur: 7000, voiceAt: 0.3,
      interactive: true, interactiveKind: 'em',
      speech: 'マグニチュードを左右に動かして、数字のわずかな差が、どれほど大きなエネルギーの差になるか確かめてみましょう。',
      enter: function () { elEnter(4, 1); },
      tick: function (p, ms) { elTick(4, 1, ms); }
    },
    {
      id: 'el4-db', scene: 4, dur: 9000, voiceAt: 0.3,
      speech: '音の大きさを表すデシベル、酸性やアルカリ性のpH、星の一等星や二等星も、みんな対数のおかげで扱いやすい数字になっているんです。',
      enter: function () { elEnter(4, 2); },
      tick: function (p, ms) { elTick(4, 2, ms); }
    },
    {
      id: 'el4-star', scene: 4, dur: 10532, voiceAt: 0.3,
      speech: '星の等級は数字が小さいほど明るく、5等級ちがうとちょうど100倍になる対数の目盛りです。一等星は六等星の100倍、10等級ちがうと1万倍もの明るさの差になります。',
      enter: function () { elEnter(4, 3); },
      tick: function (p, ms) { elTick(4, 3, ms); }
    },
    /* ---- Scene 5：変化を見抜き、検索を速くする ---- */
    {
      id: 'el5-spread', scene: 5, dur: 10500, voiceAt: 0.3,
      speech: '感染症やニュースが毎回同じ倍率で広がるとき、ふつうのグラフでは最初がつぶれて勢いの違いが読めません。そこで縦軸を対数にすると、同じ幅ずつ上がって直線になり、傾きからゆるやかな増え方と急な増え方を一目で比べられるんです。',
      enter: function () { elEnter(5, 0); },
      tick: function (p, ms) { elTick(5, 0, ms); }
    },
    {
      id: 'el5-search', scene: 5, dur: 11000, voiceAt: 0.3,
      speech: '対数は、大量のデータから素早く探し出す『二分探索』にも使われます。100万のデータを端から探すと最悪100万回かかりますが、番号順に並べておけば、真ん中と比べて大きいほうか小さいほうかを見分けるだけで毎回半分を捨てられます。2を20回かけると100万を超えるので、対数の20回以内で必ず見つかるんです。',
      enter: function () { elEnter(5, 1); },
      tick: function (p, ms) { elTick(5, 1, ms); }
    },
    {
      id: 'el5-binary', scene: 5, dur: 10364, voiceAt: 0.3,
      speech: 'さっきの『右か左か』の2択を図にすると、枝分かれする木、二分木になります。1段おりるたびに枝先が2倍になり、20段目の末端にはおよそ100万のデータが並びます。だからデータベースもこの木の形に整理しておけば、根元からたった20歩で目的のデータにたどり着けるんです。',
      enter: function () { elEnter(5, 2); },
      tick: function (p, ms) { elTick(5, 2, ms); }
    },
    /* ---- Scene 6：桁を超えて世界を測る ---- */
    {
      id: 'el6-recap', scene: 6, dur: 14000, voiceAt: 0.3,
      speech: '紙折りの爆発、複利と半減期、対数のものさし、地震のマグニチュード、感染のグラフ、高速な検索。どれも指数と対数が働いていました。',
      enter: function () { elEnter(6, 0); },
      tick: function (p, ms) { elTick(6, 0, ms); }
    },
    {
      id: 'el6-kinds-1', scene: 6, dur: 16000, voiceAt: 0.3,
      speech: '指数と対数の使い方は、大きく五つあります。一つ目は、倍々で増える爆発的な成長を表すこと。二つ目は、半分ずつ減る変化から年代などを測ること。三つ目は、桁違いの大きさを対数で扱いやすくすること。',
      enter: function () { elEnter(6, 1); },
      tick: function (p, ms) { elTick(6, 1, ms); }
    },
    {
      id: 'el6-kinds-2', scene: 6, dur: 11300, voiceAt: 0.3,
      speech: '四つ目は、対数グラフで変化の勢いをまっすぐ見抜くこと。五つ目は、半分ずつ絞る計算で情報量や検索の速さを測ることです。',
      enter: function () { elEnter(6, 2); },
      tick: function (p, ms) { elTick(6, 2, ms); }
    },
    {
      id: 'el6-many', scene: 6, dur: 26500, voiceAt: 0.3,
      speech: '桁が変わるほどの変化がある場面なら、なんでも。複利計算、ローン金利、人口爆発、細胞分裂、SNS拡散、感染症、薬の代謝、年代測定、冷却の速さ、充電カーブ、地震規模、音のデシベル。酸性のpH、星の等級、情報ビット、データ検索、暗号強度、AIの損失、カメラ絞り、音階の周波数、経済成長、サーバー負荷、細菌の増殖、放射線量。',
      enter: function () { elEnter(6, 3); },
      tick: function (p, ms) { elTick(6, 3, ms); }
    },
    {
      id: 'el6-close', scene: 6, dur: 11212, voiceAt: 0.5,
      speech: 'どこまでも広がる指数の世界と、それを手のひらに収める対数のものさし。二つがあれば、桁違いの現実も落ち着いて読み解けます。',
      enter: function () { elEnter(6, 4); },
      tick: function (p, ms) { elTick(6, 4, ms); }
    }
  ];

  /* ================================================================== */
  /* 登録                                                                */
  /* ================================================================== */
  registerExternalUnit({
    key: 'explog',
    exGlyph: el6ExGlyph,
    order: 5,
    title: '指数・対数 — 爆発する変化をものさしに収める',
    short: '指数・対数',
    sub: '爆発する変化を測る',
    sceneTitles: {
      1: '紙を折ると月まで届く？',
      2: '複利と半減期',
      3: '桁違いを収める「対数」のものさし',
      4: '地震と音と星の明るさ',
      5: '変化を見抜き、検索を速くする',
      6: '桁を超えて世界を測る'
    },
    total: 6,
    endTitle: '桁を超える変化を、自分のものさしで読む',
    endText: '紙を折る爆発も、複利と半減期も、対数の目盛りも、地震や音の大きさも、高速な検索も。指数と対数は、桁違いの世界を扱うための強力な道具です。',
    canvasLabel: '紙に描いた手描き風のアニメーション。紙を折って厚さが倍々に増える図、指数関数のグラフ、月までの高さ、米粒の倍々、複利と半減期のグラフ、対数のものさし、地震のエネルギー、デシベルとpHと星の等級、対数グラフと二分探索を6つのシーンで表示します。',
    cardMeta: '全6シーン・約5分',
    cardSvg:
      '<svg viewBox="0 0 120 72" fill="none" stroke="currentColor" stroke-width="2.2" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M58 64 L114 6" stroke-width="1.2" stroke-dasharray="3 4" opacity=".45"/>' +
      '<path d="M12 62 C 34 61, 46 57, 52 44 C 57 30, 59 18, 61 8"/>' +
      '<path d="M62 64 C 70 46, 82 30, 112 20"/>' +
      '<circle cx="16" cy="62" r="1.8" fill="currentColor" stroke="none"/>' +
      '<circle cx="110" cy="20" r="1.8" fill="currentColor" stroke="none"/>' +
      '</svg>',
    steps: STEPS_EXPLOG,
    audioMs: {
      'el1-fold': 9192, 'el1-curve': 8808, 'el1-moon': 8328, 'el1-rice': 13728,
      'el1-linear': 9096,
      'el2-compound': 13008, 'el2-play': 6096, 'el2-decay': 16848, 'el2-carbon': 15336,
      'el3-problem': 10272, 'el3-log': 12480, 'el3-play': 6864, 'el3-human': 10560,
      'el4-quake': 14088, 'el4-play': 8328, 'el4-db': 11592, 'el4-star': 14832,
      'el5-spread': 20208, 'el5-search': 26352, 'el5-binary': 23760,
      'el6-recap': 13152, 'el6-kinds-1': 18720, 'el6-kinds-2': 10608,
      'el6-many': 37632, 'el6-close': 10776
    },
    prompts: {
      er: {
        title: '年利を動かしてみよう',
        hint: 'スライダー（または左右の矢印キー）で年利を変えると、30年後の複利と単利の差がどう開くかが分かります。',
        slider: {
          box: stageSlider, range: nRange, labelEl: nLabel, labelText: '年利',
          min: 0, max: 15, step: 0.5,
          get: function () { return S.el.s2R; },
          set: function (v) { S.el.s2R = clamp(Math.round(v * 2) / 2, 0, 15); },
          format: function (v) { return v.toFixed(1); },
          valueText: function () {
            return '年利 ' + S.el.s2R.toFixed(1) + 'パーセント、30年後に複利 ' +
              Math.round(elComp(S.el.s2R)) + '万円、単利 ' + Math.round(elSimple(S.el.s2R)) + '万円';
          }
        },
        readout: function () { elUpdateReadout(); }
      },
      eu: {
        title: '目盛りを切り替えてみよう',
        hint: 'スライダーを右へ動かすと、普通の目盛りが対数の目盛りに変わり、5つの対象が等間隔に並びます。',
        slider: {
          box: stageSlider, range: nRange, labelEl: nLabel, labelText: '目盛り',
          min: 0, max: 1, step: 0.02,
          get: function () { return S.el.s3U; },
          set: function (v) { S.el.s3U = clamp(Math.round(v * 50) / 50, 0, 1); },
          format: function (v) { return v.toFixed(2); },
          valueText: function () {
            return '対数の目盛りへ ' + Math.round(S.el.s3U * 100) + 'パーセント';
          }
        },
        readout: function () { elUpdateReadout(); }
      },
      em: {
        title: 'マグニチュードを動かしてみよう',
        hint: 'キャンバスのつまみを左右にドラッグすると、M5 を基準にしたエネルギーの倍率が変わります。矢印キーでも動かせます。',
        drag: {
          min: EL_M_MIN, max: EL_M_MAX, step: 0.1,
          label: 'マグニチュードのつまみ。左右の矢印キーで0.1ずつ動かせます。',
          get: function () { return S.el.s4M; },
          set: function (v) { elSetM(v); },
          valueNow: function () { return S.el.s4M.toFixed(1); },
          valueText: function () {
            return 'マグニチュード ' + S.el.s4M.toFixed(1) + '、M5 の ' + elERatioStr(S.el.s4M);
          }
        },
        readout: function () { elUpdateReadout(); }
      }
    },
    draw: function () { elDrawFrame(); },
    resetState: function () { elResetState(); },
    resetStep: function (st) {
      var n = st.scene, i;
      if (!S.el) elResetState();
      S.el1AT = (n === 1) ? 1 : 0;
      S.el2AT = (n === 2) ? 1 : 0;
      S.el3AT = (n === 3) ? 1 : 0;
      S.el4AT = (n === 4) ? 1 : 0;
      S.el5AT = (n === 5) ? 1 : 0;
      S.el6AT = (n === 6) ? 1 : 0;
      S.el.scene = n;
      S.el.stepOf[n] = -1;
      S.el.msOf[n] = 0;
      if (n === 6) {
        for (i = 0; i < 6; i++) S.el.s6.dot[i] = 0;
        S.el.s6.cur = -1;
        S.el.s6.tan = 0;
      }
    },
    alphas: [
      ['el1A', 'el1AT'], ['el2A', 'el2AT'], ['el3A', 'el3AT'],
      ['el4A', 'el4AT'], ['el5A', 'el5AT'], ['el6A', 'el6AT']
    ]
  });
}());
