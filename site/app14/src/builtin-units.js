/* ================================================================== */
/* app14 内蔵3単元（diff / quad / integ）と 24事例プロンプト              */
/*   旧 template.html から単元実装をそのまま移設。DOM エイリアスは        */
/*   math-draw-helpers.js が提供する。                                  */
/* ================================================================== */
  var KMH = 3.6;                  // 1 m/s = 3.6 km/h
  var DRIVE_END = 44;             // 記録する走行の長さ（秒）
  var P_TIME = 33;                // 始点P：再発進の途中33秒（この瞬間の速さはちょうど20km/h）
  var Q_START = 42;               // 終点Q：最初に置く位置（秒）
  var SPEED_MAX = 80;             // メーターの目盛りの最大（km/h）

  /* 速度は km/h で設計し、内部では m/s に直して同じ式で積分する。
     前半（0〜30秒）は発進・減速・停車の区間モデル。
     33秒（再発進の途中）でちょうど 20km/h になるようにしてある。 */
  var SEG = (function () {
    var defs = [                 // [開始秒, 終了秒, 開始km/h, 終了km/h]
      [0, 6, 0, 17],             // ゆっくり発進
      [6, 16, 17, 33],           // なだらかに加速
      [16, 23, 33, 0],           // 赤信号へ減速
      [23, 30, 0, 0]             // 停車
    ];
    var out = [], d = 0;
    for (var i = 0; i < defs.length; i++) {
      var f = defs[i];
      var v0 = f[2] / KMH, v1 = f[3] / KMH;
      out.push({ t0: f[0], t1: f[1], v0: v0, v1: v1, d0: d });
      d += (v0 + v1) / 2 * (f[1] - f[0]);
    }
    return out;
  }());

  /* 再発進（30〜44秒）は一続きの式で持つ：
       v(u) = V * (1 - e^(-b u))^2   （u = t - 30、km/h）
     発進直後は加速度0から自然に立ち上がり、そのまま増え続ける（途中で失速しない）。
     30秒の時点で速さも加速度も0なので、停車からの継ぎ目が跳ねない。
     33秒で 20km/h、44秒で約55km/h。距離は同じ式の解析積分で、速度と整合する。 */
  var LAUNCH_T0 = 30;
  var LAUNCH_B = 0.30;
  var LAUNCH_V = 20 / Math.pow(1 - Math.exp(-LAUNCH_B * (P_TIME - LAUNCH_T0)), 2);

  function launchSpeed(u) {                   // m/s
    var k = 1 - Math.exp(-LAUNCH_B * u);
    return (LAUNCH_V / KMH) * k * k;
  }
  function launchDist(u) {                    // m（launchSpeed の解析積分）
    var b = LAUNCH_B;
    return (LAUNCH_V / KMH) * (u - 2 * (1 - Math.exp(-b * u)) / b +
      (1 - Math.exp(-2 * b * u)) / (2 * b));
  }

  function smoothstep(u) { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }

  function segAt(t) {
    t = clamp(t, 0, LAUNCH_T0);
    for (var i = 0; i < SEG.length; i++) {
      if (t <= SEG[i].t1 || i === SEG.length - 1) return SEG[i];
    }
    return SEG[SEG.length - 1];
  }

  function speedAt(t) {                       // m/s
    t = clamp(t, 0, DRIVE_END);
    if (t >= LAUNCH_T0) return launchSpeed(t - LAUNCH_T0);
    var g = segAt(t);
    var T = g.t1 - g.t0 || 1;
    var u = clamp((t - g.t0) / T, 0, 1);
    return g.v0 + (g.v1 - g.v0) * smoothstep(u);
  }

  function distanceAt(t) {                    // m
    t = clamp(t, 0, DRIVE_END);
    if (t >= LAUNCH_T0) {
      var gl = SEG[SEG.length - 1];
      return gl.d0 + launchDist(t - LAUNCH_T0);
    }
    var g = segAt(t);
    var T = g.t1 - g.t0 || 1;
    var u = clamp((t - g.t0) / T, 0, 1);
    return g.d0 + g.v0 * (t - g.t0) + (g.v1 - g.v0) * T * (u * u * u - u * u * u * u / 2);
  }

  function speedKmh(t) { return speedAt(t) * KMH; }

  /* ------------------------------------------------------------------ */
  /* 車（car.svg）とスピードメーター                                      */
  /* ------------------------------------------------------------------ */
  var CAR_W = 200, CAR_H = 84, CAR_WHEEL_Y = 64, CAR_WHEEL_R = 16;
  var CAR_PATH_D = 'M196 62 L170.5 62 A18.5 18.5 0 0 0 133.5 62 L70.5 62 A18.5 18.5 0 0 0 33.5 62 L7 62 C4.5 62 3.5 59 4.5 55 L6.5 50.5 C9 47.6 14 46.2 20 45.4 L33 43.8 C41 42.8 44 40.2 47 35.6 L60.5 20.5 C64.5 18.1 70 17 78 16.8 L108 16.8 C117 16.8 123 17.8 127.5 20.8 L143 36.2 C146.5 39.8 153 41.6 160 42.8 L178 44.4 C187 45.4 192.5 47.2 194.5 50.8 C196.2 53.8 196.5 58 196 62 Z';
  var CAR_PATH = (typeof Path2D === 'function') ? new Path2D(CAR_PATH_D) : null;

  function carGeom() {
    var groundY = H * 0.735;
    var w = Math.min(W * 0.44, H * 0.80);
    var h = w * CAR_H / CAR_W;
    var x = W * 0.055;
    var y = groundY - h * 80 / CAR_H;
    return { groundY: groundY, x: x, y: y, w: w, h: h, s: w / CAR_W };
  }

  function drawWheel(cx, cy, R, angle, a) {
    if (R < 2) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = C.paper;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = Math.max(2, R * 0.26);
    ctx.beginPath();
    ctx.arc(cx, cy, R * 0.86, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = Math.max(1, R * 0.06);
    ctx.beginPath();
    ctx.arc(cx, cy, R * 0.62, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = Math.max(1, R * 0.05);
    for (var k = 0; k < 5; k++) {
      var an = angle + k * Math.PI * 2 / 5;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(an) * R * 0.18, cy + Math.sin(an) * R * 0.18);
      ctx.lineTo(cx + Math.cos(an) * R * 0.58, cy + Math.sin(an) * R * 0.58);
      ctx.stroke();
    }
    ctx.fillStyle = C.ink;
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(1.4, R * 0.11), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawCar(a) {
    var g = carGeom();
    var dist = distanceAt(S.driveT);
    var ang = dist / 0.75;
    var cx = g.x + g.w / 2;

    /* 影 */
    ctx.save();
    ctx.globalAlpha = a * 0.5;
    ctx.fillStyle = 'rgba(34,34,34,0.08)';
    ctx.beginPath();
    ctx.ellipse(cx, g.groundY + g.h * 0.02, g.w * 0.46, g.h * 0.055, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    /* 車輪（車体の下に描く） */
    var sH = g.h / CAR_H;
    drawWheel(g.x + 52 * g.s, g.y + CAR_WHEEL_Y * sH, CAR_WHEEL_R * g.s, ang, a);
    drawWheel(g.x + 152 * g.s, g.y + CAR_WHEEL_Y * sH, CAR_WHEEL_R * g.s, ang, a);

    /* 車体 */
    ctx.save();
    ctx.globalAlpha = a;
    if (carReady) {
      ctx.drawImage(carImg, g.x, g.y, g.w, g.h);
    } else if (CAR_PATH) {
      ctx.translate(g.x, g.y);
      ctx.scale(g.s, g.s);
      ctx.fillStyle = '#F3EFE3';
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 1.8;
      ctx.fill(CAR_PATH);
      ctx.stroke(CAR_PATH);
    }
    ctx.restore();
  }

  function drawSignal(a) {
    var groundY = H * 0.735;
    var x = W * 0.585;
    var headW = clamp(H * 0.07, 12, 34);
    var headH = headW * 2.7;
    var headY = groundY - H * 0.30 - headH;
    var poleTop = headY + headH;

    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = Math.max(1.6, headW * 0.08);
    ctx.beginPath();
    ctx.moveTo(x, groundY);
    ctx.lineTo(x, poleTop);
    ctx.stroke();
    ctx.restore();

    roundRectPath(x - headW / 2, headY, headW, headH, headW * 0.28);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = C.paper;
    ctx.fill();
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = Math.max(1.2, headW * 0.07);
    ctx.stroke();
    ctx.restore();

    var redOn = (S.driveT >= 15.2 && S.driveT < 30.1);
    var lampR = headW * 0.24;
    var top = headY + headH * 0.30;
    var bot = headY + headH * 0.70;

    ctx.save();
    ctx.globalAlpha = a;
    ctx.beginPath();
    ctx.arc(x, top, lampR, 0, Math.PI * 2);
    ctx.fillStyle = redOn ? C.verm : 'rgba(34,34,34,0.06)';
    ctx.fill();
    ctx.strokeStyle = redOn ? C.verm : 'rgba(34,34,34,0.22)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    if (redOn) {
      ctx.globalAlpha = a * 0.18;
      ctx.fillStyle = C.verm;
      ctx.beginPath();
      ctx.arc(x, top, lampR * 1.9, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = a;
    ctx.beginPath();
    ctx.arc(x, bot, lampR, 0, Math.PI * 2);
    ctx.fillStyle = redOn ? 'rgba(34,34,34,0.06)' : C.indigo;
    ctx.fill();
    ctx.strokeStyle = redOn ? 'rgba(34,34,34,0.22)' : C.indigo;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    if (!redOn) {
      ctx.globalAlpha = a * 0.16;
      ctx.fillStyle = C.indigo;
      ctx.beginPath();
      ctx.arc(x, bot, lampR * 1.9, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawCarScene(a) {
    if (a <= 0.01) return;
    var g = carGeom();
    var dist = distanceAt(S.driveT);
    var f = fx();

    /* 路面 */
    ctx.save();
    ctx.globalAlpha = a * 0.5;
    ctx.strokeStyle = C.light;
    ctx.lineWidth = 1.6;
    ctx.setLineDash([26, 26]);
    ctx.lineDashOffset = -(dist * 3.2) % 52;
    ctx.beginPath();
    ctx.moveTo(W * 0.03, g.groundY);
    ctx.lineTo(W * 0.97, g.groundY);
    ctx.stroke();
    ctx.restore();

    drawSignal(a);
    drawCar(a);

    text('走った距離', W * 0.075, H * 0.135, { size: fsNote(), color: C.light, align: 'left', alpha: a });
    var dsz = Math.max(18, 23 * f);
    text(Math.round(dist) + ' m', W * 0.075, H * 0.135 + fsNote() * 1.9,
      { size: dsz, weight: 700, align: 'left', alpha: a });
  }

  function drawSpeedometer(cx, cy, r, a, compact) {
    if (a <= 0.01 || r < 10) return;
    /* グラフと同じ時刻の速さを直接描く（補間で遅らせない = シーク/再生で一致） */
    var val = clamp(speedKmh(S.driveT), 0, SPEED_MAX);
    function angOf(v) { return (135 + 270 * clamp(v, 0, SPEED_MAX) / SPEED_MAX) * Math.PI / 180; }

    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = Math.max(1.5, r * 0.03);
    ctx.beginPath();
    ctx.arc(cx, cy, r, 135 * Math.PI / 180, 405 * Math.PI / 180);
    ctx.stroke();
    ctx.restore();

    /* 目盛り */
    for (var v = 0; v <= SPEED_MAX; v += 20) {
      var aa = angOf(v);
      var major = (v % 40 === 0);
      inkPts([
        [cx + Math.cos(aa) * r * (major ? 0.82 : 0.88), cy + Math.sin(aa) * r * (major ? 0.82 : 0.88)],
        [cx + Math.cos(aa) * r * 0.95, cy + Math.sin(aa) * r * 0.95]
      ], { color: C.ink, width: major ? 1.6 : 1.1, jitter: 0.15, seed: 120 + v, alpha: a });
      if (major) {
        text(String(v), cx + Math.cos(aa) * r * 0.66, cy + Math.sin(aa) * r * 0.66,
          { size: Math.max(9.5, r * 0.115), color: C.light, alpha: a });
      }
    }

    /* 針（答えを伏せている間は薄く） */
    var an = angOf(val);
    inkPts([
      [cx - Math.cos(an) * r * 0.07, cy - Math.sin(an) * r * 0.07],
      [cx + Math.cos(an) * r * 0.82, cy + Math.sin(an) * r * 0.82]
    ], { color: C.verm, width: Math.max(1.8, r * 0.022), jitter: 0.2, seed: 133, alpha: a * (1 - S.meterQ) });

    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = C.ink;
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(2.4, r * 0.028), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    text(S.meterQ > 0.5 ? '?' : String(Math.round(val)), cx, cy + r * 0.32, {
      size: Math.max(15, r * 0.21), weight: 700, alpha: a
    });
    text('km/h', cx, cy + r * 0.56, { size: Math.max(9.5, r * 0.095), color: C.light, alpha: a });
    text(S.meterQ > 0.5 ? 'この瞬間の速さは？' : '今の速さ', cx, cy - r * 1.12, {
      size: Math.max(10, r * 0.095), weight: 700, color: C.verm, alpha: a * 0.9,
      maxWidth: r * 3.4
    });
  }

  /* ------------------------------------------------------------------ */
  /* Scene 1：時間と距離のグラフ（同じ走行を記録したもの）                 */
  /* ------------------------------------------------------------------ */
  function gRect() { return { x0: W * 0.105, x1: W * 0.68, yT: H * 0.16, yB: H * 0.80 }; }
  var G_TMAX = 44, G_DMAX = 280;
  function gx(t) { var r = gRect(); return r.x0 + clamp(t, 0, G_TMAX) / G_TMAX * (r.x1 - r.x0); }
  function gy(d) { var r = gRect(); return r.yB - clamp(d, 0, G_DMAX) / G_DMAX * (r.yB - r.yT); }

  /* 直角三角形の端に付ける増加方向の矢印 */
  function triArrow(x, y, ang, color, alpha, size) {
    if (alpha <= 0.02) return;
    inkPts([[x, y], [x - Math.cos(ang - 0.42) * size, y - Math.sin(ang - 0.42) * size]],
      { color: color, width: 1.5, jitter: 0.15, seed: 91, alpha: alpha });
    inkPts([[x, y], [x - Math.cos(ang + 0.42) * size, y - Math.sin(ang + 0.42) * size]],
      { color: color, width: 1.5, jitter: 0.15, seed: 92, alpha: alpha });
  }

  /* 平均の速さの理由を、直角三角形と分数の式カードで示す。
     三角形の頂点は P と Q（藍の割線の両端）にそのまま沿う。
     表示の進行（底辺・高さ・ラベルの reveal、カードの段階表示）は
     すべてステップ内の時刻から決まるので、途中シークでも同じ絵になる。 */
  function drawSecantTriangle(a, px, py, qx, qy, dP, dQ, tq, gap, r, f) {
    var tri = a * S.triA;
    var leg = S.triLeg;
    if (tri > 0.02 && leg > 0.02) {
      var col = 'rgba(43,91,132,0.55)';
      var w = 1.6;
      var colA = tri * leg;

      /* 底辺：P →（Qの時刻, Pの距離） */
      var bpts = partial([[px, py], [qx, py]], S.triBase);
      if (bpts.length > 1) inkPts(bpts, { color: col, width: w, jitter: 0.25, seed: 93, alpha: colA });
      /* 高さ：（Qの時刻, Pの距離）→ Q */
      var hpts = partial([[qx, py], [qx, qy]], S.triHeight);
      if (hpts.length > 1) inkPts(hpts, { color: col, width: w, jitter: 0.25, seed: 94, alpha: colA });

      /* 増加方向の矢印（底辺は右へ、高さは上へ） */
      var asz = Math.max(6, 8 * f);
      if (S.triBase > 0.9) triArrow(qx, py, 0, col, colA, asz);
      if (S.triHeight > 0.9) triArrow(qx, qy, qy < py ? -Math.PI / 2 : Math.PI / 2, col, colA, asz);

      /* 直角マーク（高さが出たあとに出す） */
      var ra = colA * clamp((S.triHeight - 0.9) / 0.1, 0, 1);
      if (ra > 0.02) {
        var s = Math.max(5, 9 * f);
        var dir = qy < py ? -1 : 1;
        inkPts([[qx - s, py], [qx - s, py + dir * s], [qx, py + dir * s]],
          { color: col, width: 1.3, jitter: 0.2, seed: 95, alpha: ra });
      }

      /* ラベル：底辺は下、高さは縦線の左（Qラベルと重ならない側） */
      var bl = tri * S.triLeg * S.baseLab;
      if (bl > 0.02) {
        pill(['Xの増加量＝経過時間'], (px + qx) / 2, py + (20 + 6 * f), {
          color: C.indigo, alpha: bl, size: 10, padX: 5, padY: 3,
          border: 'rgba(43,91,132,.3)', maxW: Math.max(96, W * 0.5)
        });
      }
      var hl = tri * leg * S.heightLab;
      if (hl > 0.02) {
        pill(['Yの増加量＝走行距離'], qx - (8 + 3 * f), (py + qy) / 2, {
          color: C.indigo, alpha: hl, size: 10, padX: 5, padY: 3, align: 'right',
          border: 'rgba(43,91,132,.3)', maxW: Math.max(96, W * 0.5)
        });
      }
    }

    drawSlopeCard(a, r, f, dP, dQ, tq, gap);
  }

  /* 式カード（分数＋結果）。グラフ左上の空きに置き、pill と同じ余白・角丸・枠。
     数値はすべて Q（qT）と distanceAt から計算するので、縮小中も追従する。 */
  function drawSlopeCard(a, r, f, dP, dQ, tq, gap) {
    if (S.cardA <= 0.02) return;
    var ms = S.cardMs || 0;
    var c1 = clamp((ms - CARD_SKEL) / 420, 0, 1);   /* 分数の骨格 */
    var c2 = clamp((ms - CARD_NUM) / 420, 0, 1);    /* 数値への置き換え */
    var c3 = clamp((ms - CARD_RES) / 420, 0, 1);    /* 結果と平均の速さ */
    if (c1 <= 0.01) return;

    var u = pillScale();
    var fsN = Math.max(11, 11.6 * u);
    var fsR = Math.max(14, fsN * 1.15);
    /* 最終行（時速と平均の速さ）も上の計算式と同じ大きさで、朱色にする */
    var fsS = fsR;

    var dtS = Math.max(0, tq - P_TIME);
    var dd = Math.max(0, dQ - dP);
    var v = dtS > 0.0001 ? dd / dtS : speedAt(P_TIME);
    var kmh = v * KMH;

    var numSk = 'Yの増加量', denSk = 'Xの増加量';
    var numVal = '走行距離 ' + dd.toFixed(1) + 'm';
    var denVal = '経過時間 ' + dtS.toFixed(1) + '秒';
    var resStr = '＝' + v.toFixed(1) + 'm/s';
    /* 狭い画面では最終行を2行に分け、カード内（左右4px以上）に必ず収める */
    var smallLines = (W < 560)
      ? ['（時速' + kmh.toFixed(1) + 'km）', '＝平均の速さ']
      : ['（時速' + kmh.toFixed(1) + 'km）＝平均の速さ'];

    function meas(str, size, weight) {
      ctx.save();
      ctx.font = (weight || 600) + ' ' + size.toFixed(2) + 'px ' + FONT;
      var wpx = ctx.measureText(str).width;
      ctx.restore();
      return wpx;
    }

    var fracW = Math.max(meas(numSk, fsN), meas(numVal, fsN),
      meas(denSk, fsN), meas(denVal, fsN)) + 6;
    var resW = meas(resStr, fsR, 700);
    var smallW = 0;
    for (var li = 0; li < smallLines.length; li++) {
      smallW = Math.max(smallW, meas(smallLines[li], fsS, 600));
    }
    var gapX = Math.max(6, 8 * u);
    var padX = Math.max(6, 9 * u);
    var padY = Math.max(5, 7 * u);
    var barGap = Math.max(3, 4 * u);
    var smallGap = Math.max(3, 4 * u);
    /* 狭い画面はカードを上へ逃がすぶん、余白を詰めてPラベルと重ねない */
    if (W < 560) { padY = 3; barGap = 2.5; smallGap = 2; }
    var rowW = fracW + gapX + resW;
    var contentW = Math.max(rowW, smallW);
    var maxW = Math.min(W - 12, r.x1 - r.x0 - 8);
    var cw = Math.min(contentW + padX * 2, Math.max(60, maxW));
    cw = Math.min(cw, W - 8);

    var lineN = fsN * 1.28;
    var fracH = lineN * 2 + barGap * 2 + 1.5;
    /* 狭い画面では最終行を大きめのまま2行に収めるため、行間だけ詰める */
    var smallLineH = fsS * (W < 560 ? 1.2 : 1.34);
    var smallH = smallLineH * smallLines.length;
    var ch = padY * 2 + fracH + smallGap + smallH;

    /* グラフ左上の空き。狭い画面ではPラベルと重なるため、グラフの上へ逃がす */
    var cx0 = r.x0 + 8;
    var cy0 = r.yT + 8 * f;
    if (W < 560) cy0 = Math.max(3, r.yT - ch - 2);
    cx0 = clamp(cx0, 4, Math.max(4, W - cw - 4));
    cy0 = clamp(cy0, 3, Math.max(3, H - ch - 3));

    var baseA = a * S.cardA;
    ctx.save();
    ctx.globalAlpha = baseA * c1 * 0.96;
    roundRectPath(cx0, cy0, cw, ch, Math.min(9 * clamp(u, 0.9, 1.3), ch / 2));
    ctx.fillStyle = C.cream;
    ctx.fill();
    ctx.globalAlpha = baseA * c1;
    ctx.strokeStyle = 'rgba(34,34,34,.22)';
    ctx.lineWidth = Math.max(1, 0.9 * u);
    ctx.stroke();
    ctx.restore();

    var fx0 = cx0 + padX;
    var barW = Math.max(16, Math.min(fracW - 6, cw - padX * 2 - gapX));
    var barY = cy0 + padY + lineN + barGap;
    var numY = cy0 + padY + lineN / 2;
    var denY = barY + barGap + lineN / 2;
    var mid = fx0 + barW / 2;

    /* 1行目＝上（Yの増加量）、下段＝下（Xの増加量）。c2 で数値に置き換わる */
    var skelA = baseA * c1 * (1 - c2);
    var numA = baseA * c1 * c2;
    if (skelA > 0.02) {
      text(numSk, mid, numY, { size: fsN, alpha: skelA, maxWidth: barW });
      text(denSk, mid, denY, { size: fsN, alpha: skelA, maxWidth: barW });
    }
    if (numA > 0.02) {
      text(numVal, mid, numY, { size: fsN, weight: 700, color: C.indigo, alpha: numA, maxWidth: barW });
      text(denVal, mid, denY, { size: fsN, weight: 700, color: C.indigo, alpha: numA, maxWidth: barW });
    }

    inkPts([[fx0, barY], [fx0 + barW, barY]],
      { color: C.ink, width: 1.4, jitter: 0.2, seed: 96, alpha: baseA * c1 });

    var rx = fx0 + barW + gapX;
    var rowCy = cy0 + padY + fracH / 2;
    var rw = Math.max(20, cx0 + cw - padX - rx);
    if (c3 > 0.02) {
      text(resStr, rx, rowCy - fsS * 0.12, {
        size: fsR, weight: 700, color: C.indigo, align: 'left',
        alpha: baseA * c3, maxWidth: rw
      });
      var smallMaxW = cw - padX * 2;
      var smallTop = cy0 + padY + fracH + smallGap;
      /* 計算式と同じ左端にそろえる（中央寄せだと狭い画面でグラフのPラベルに重なる） */
      var smallX = fx0;
      var smallAlign = 'left';
      for (var li2 = 0; li2 < smallLines.length; li2++) {
        text(smallLines[li2], smallX, smallTop + smallLineH * (li2 + 0.5), {
          size: fsS, color: C.verm, align: smallAlign,
          alpha: baseA * c3, maxWidth: smallMaxW
        });
      }
    }
  }

  function drawGraph1(a) {
    if (a <= 0.01) return;
    var r = gRect();
    var f = fx();
    var tNow = clamp(S.revealT, 0, DRIVE_END);
    var dNow = distanceAt(tNow);
    var dP = distanceAt(P_TIME);
    var px = gx(P_TIME), py = gy(dP);

    ctx.save();
    ctx.globalAlpha = a;

    /* 目盛りの補助線 */
    [100, 200].forEach(function (dv) {
      ctx.save();
      ctx.globalAlpha = a * 0.32;
      ctx.strokeStyle = C.light;
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 7]);
      ctx.beginPath();
      ctx.moveTo(r.x0, gy(dv));
      ctx.lineTo(r.x1, gy(dv));
      ctx.stroke();
      ctx.restore();
      text(String(dv), r.x0 - 8, gy(dv), { size: fsAxis(), color: C.light, align: 'right', alpha: a });
    });
    [10, 20, 30, 40].forEach(function (tv) {
      ctx.save();
      ctx.globalAlpha = a * 0.25;
      ctx.strokeStyle = C.light;
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 7]);
      ctx.beginPath();
      ctx.moveTo(gx(tv), r.yB);
      ctx.lineTo(gx(tv), r.yT);
      ctx.stroke();
      ctx.restore();
    });

    /* 軸 */
    lineWithArrow(r.x0 - 10, r.yB, r.x1 + 18, r.yB, C.ink, 1.8, a);
    lineWithArrow(gx(0), r.yB + 12, gx(0), r.yT - 14, C.ink, 1.8, a);
    text('距離（m）', gx(0) + 7, r.yT - 8, { size: fsAxis(), color: C.light, align: 'left', alpha: a });
    text('時間（秒）', r.x1 + 18, r.yB - 13, { size: fsAxis(), color: C.light, align: 'right', alpha: a });

    [0, 10, 20, 30, 40].forEach(function (tv) {
      var x = gx(tv);
      inkPts([[x, r.yB], [x, r.yB + 5]], { color: C.ink, width: 1.3, jitter: 0.15, seed: 40, alpha: a });
      text(String(tv), x, r.yB + 15, { size: fsAxis(), color: C.light, alpha: a });
    });

    /* 走行の曲線（記録の先端まで） */
    if (tNow > 0.02) {
      var n = Math.max(2, Math.ceil(tNow / 0.08));
      var pts = [];
      for (var i = 0; i <= n; i++) {
        var tt = tNow * i / n;
        pts.push([gx(tt), gy(distanceAt(tt))]);
      }
      inkPts(pts, { color: C.ink, width: 2.4, jitter: 0.3, seed: 41, alpha: a });
    }

    /* 停車中の注記（水平部分の距離は走行モデルから求める） */
    if (S.pA < 0.5 && tNow > 27.6 && tNow < 31.4) {
      var fa = a * clamp((tNow - 27.6) / 2.2, 0, 1) * clamp((31.4 - tNow) / 1.0, 0, 1) * (1 - clamp(S.secA * 2, 0, 1));
      if (fa > 0.02) {
        var dStop = distanceAt(23);
        pill(['停車中', '距離は増えない'], (gx(23) + gx(30)) / 2, gy(dStop) + 27 * f, {
          size: 10, color: C.light, alpha: fa, padX: 7, padY: 4,
          border: 'rgba(140,137,128,.35)'
        });
      }
    }

    /* 記録の先端（いま） */
    if (tNow > 0.15 && S.pA < 0.5) {
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = C.cream;
      ctx.beginPath();
      ctx.arc(gx(tNow), gy(dNow), Math.max(5, 5.5 * f), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = C.ink;
      ctx.beginPath();
      ctx.arc(gx(tNow), gy(dNow), Math.max(2.6, 3 * f), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    /* 区間の平均（藍の割線）：始点Pは固定、終点Qだけが動く */
    var tq = clamp(S.qT, P_TIME, DRIVE_END);
    var gap = tq - P_TIME;
    var dQ = distanceAt(tq);
    var avg = gap > 0.0001 ? (dQ - dP) / gap : speedAt(P_TIME);
    var qx = gx(tq), qy = gy(dQ);

    /* 線を伸ばすときの枠（軸や目盛りラベルの外へは出さない）と最小長 */
    var lineBox = { x0: r.x0 - 10, x1: r.x1 + 12, yT: r.yT - 12, yB: r.yB + 4 };
    var minLen = (r.x1 - r.x0) * 0.4;

    if (S.secA > 0.02) {
      var x1 = px, y1 = py, x2 = qx, y2 = qy;
      var dx = x2 - x1, dy = y2 - y1;
      var len = Math.sqrt(dx * dx + dy * dy) || 1;
      var ux = dx / len, uy = dy / len;
      /* Q が P に重なっても向きと見える長さを保つ：グラフ幅の約0.4を最小長にして
         両側へ伸ばす（P/Q を通る直線のまま）。長すぎる分は枠で切る */
      var ext = Math.max(8, 14 * f, (minLen - len) / 2);
      if (gap > 0.12) {
        ctx.save();
        ctx.globalAlpha = a * S.secA * 0.85;
        ctx.strokeStyle = C.indigo;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(x1, r.yB - 4);
        ctx.lineTo(x1, r.yB - 11);
        ctx.moveTo(x2, r.yB - 4);
        ctx.lineTo(x2, r.yB - 11);
        ctx.moveTo(x1, r.yB - 8);
        ctx.lineTo(x2, r.yB - 8);
        ctx.stroke();
        ctx.restore();
      }

      /* s1-limit では朱の接線が出るのに合わせて交差フェード（急に消さない） */
      var secSeg = clipSegment(x1 - ux * ext, y1 - uy * ext,
        x2 + ux * ext, y2 + uy * ext, lineBox);
      if (secSeg) {
        inkPts(secSeg, {
          color: C.indigo, width: 2.1, jitter: 0.3, seed: 43,
          alpha: a * S.secA * (1 - S.limitA)
        });
      }

      /* ラベルはグラフ左上の空き（曲線より上）に固定し、点や線を覆わない */
      var bx = r.x0 + 70 * f;
      var by = r.yT + 42 * f;
      if (S.limitA < 0.5 && S.cardA < 0.05) {
        pill(['区間の平均', (avg * KMH).toFixed(1) + ' km/h'],
          bx, by, {
            color: C.indigo, alpha: a * S.secA, size: 10.5,
            padX: 7, padY: 4, border: 'rgba(43,91,132,.3)', maxW: Math.max(90, r.x1 - r.x0 - 20)
          });
      }
    }

    /* 平均の速さの理由：直角三角形と式カード（P/Q の点より下に描く） */
    if (S.triA > 0.02 || S.cardA > 0.02) {
      drawSecantTriangle(a, px, py, qx, qy, dP, dQ, tq, gap, r, f);
    }

    /* 終点Q（藍・ひし形・動く） */
    if (S.qA > 0.02) {
      var qa = a * S.qA;
      ctx.save();
      ctx.globalAlpha = qa * 0.75;
      ctx.strokeStyle = C.indigo;
      ctx.lineWidth = 1.2;
      ctx.setLineDash([3, 4]);
      ctx.beginPath();
      ctx.arc(qx, qy, Math.max(8, 9 * f), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      ctx.save();
      ctx.globalAlpha = qa;
      ctx.translate(qx, qy);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = C.indigo;
      var qr = Math.max(3.2, 3.6 * f);
      ctx.fillRect(-qr, -qr, qr * 2, qr * 2);
      ctx.restore();
      if (S.limitA < 0.5) {
        /* Q ラベルは P ラベルと重ならない側へ（上→下→さらに上、の3段で逃がす） */
        var hh = 10.7 * pillScale();
        var pOff = 16 + 6 * f;
        var qUp = 14 + 6 * f;
        var qDn = 16 + 8 * f;
        var qLabY;
        if (qy < py - pOff - 2 * hh + qUp) qLabY = qy - qUp;
        else if (qy > py - pOff - qDn + 2 * hh) qLabY = qy + qDn;
        else qLabY = qy - qUp - 2 * hh - 6;
        var qSec = Math.abs(tq - Math.round(tq)) < 0.05 ? String(Math.round(tq)) : tq.toFixed(1);
        pill([W >= 760 ? ('Q（' + qSec + '秒・動く）') : ('Q（' + qSec + '秒）')],
          qx + (14 + 4 * f), qLabY, {
            color: C.indigo, alpha: qa, size: 10,
            padX: 5, padY: 3, border: 'rgba(43,91,132,.35)', maxW: Math.max(96, W * 0.4)
          });
      }
    }

    /* 注目する瞬間 P（朱・固定） */
    if (S.pA > 0.02) {
      var pulse = REDUCED ? 1 : (0.92 + 0.08 * Math.sin(S.now * 0.005));
      ctx.save();
      ctx.globalAlpha = a * S.pA;
      ctx.fillStyle = C.cream;
      ctx.beginPath();
      ctx.arc(px, py, Math.max(7, 8 * f) * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = C.verm;
      ctx.beginPath();
      ctx.arc(px, py, Math.max(4, 4.6 * f), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      /* 接線のステップでは P ラベルを点の下に置き、傾きラベルと重ねない。
         式カードが出ている狭い画面では、点の右上（カードの外）へ逃がす */
      var pAside = (W < 560 && S.cardA > 0.05);
      var pLabY = pAside ? (py + 2)
        : (S.limitA < 0.5 ? (py - (16 + 6 * f)) : (py + (16 + 6 * f)));
      var pLabX = pAside ? (px + (20 + 10 * f)) : (px - (14 + 4 * f));
      pill([W >= 760 ? 'P（33秒・固定）' : 'P（33秒）'],
        pLabX, pLabY, {
          color: C.verm, alpha: a * S.pA, size: 10,
          padX: 5, padY: 3, border: 'rgba(217,78,65,.35)', maxW: Math.max(96, W * 0.4)
        });

      /* 「何キロ？」は問いのステップだけ（縮小中は平均ラベルに譲る） */
      if (S.qA > 0.02 && S.secA < 0.05 && S.limitA < 0.5) {
        pill(['この瞬間、何キロ？'], (r.x0 + r.x1) / 2, r.yT + 6 * f, {
          color: C.ink, alpha: a * S.qA, size: 10.5,
          padX: 8, padY: 5, border: 'rgba(34,34,34,.25)', maxW: Math.max(90, r.x1 - r.x0)
        });
      }
    }

    /* 瞬間の傾き（朱の接線）。藍の割線と同程度の見える長さで重ね、
       同じ枠で切って交差フェードする（急に消さない） */
    if (S.limitA > 0.03) {
      var m = speedAt(P_TIME);
      var tl = P_TIME - 1.35, tr = P_TIME + 1.35;
      var tax = gx(tl), tay = gy(dP + m * (tl - P_TIME));
      var tbx = gx(tr), tby = gy(dP + m * (tr - P_TIME));
      var tdx = tbx - tax, tdy = tby - tay;
      var tlen = Math.sqrt(tdx * tdx + tdy * tdy) || 1;
      var tux = tdx / tlen, tuy = tdy / tlen;
      var thalf = Math.max(tlen / 2, minLen / 2);
      var tanSeg = clipSegment(px - tux * thalf, py - tuy * thalf,
        px + tux * thalf, py + tuy * thalf, lineBox);
      if (tanSeg) {
        inkPts(tanSeg, { color: C.verm, width: 2.3, jitter: 0.3, seed: 47, alpha: a * S.limitA });
      }

      pill(['この瞬間の傾き  ' + m.toFixed(1) + ' m/s', '＝ 時速' + Math.round(m * KMH) + 'km'],
        r.x0 + 66, r.yT + 26 * f, {
          color: C.verm, alpha: a * S.limitA, size: 10.5,
          padX: 7, padY: 4, border: 'rgba(217,78,65,.3)', maxW: r.x1 - r.x0
        });
    }

    ctx.restore();
  }

  /* ------------------------------------------------------------------ */
  /* Scene 2：放物線・ズーム・接線                                         */
  /* ------------------------------------------------------------------ */
  function pBase() { return Math.min(W / 6.4, H / 4.6); }

  function pickStep(ppm) {
    var cands = [0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10];
    for (var i = 0; i < cands.length; i++) {
      if (cands[i] * ppm >= 52) return cands[i];
    }
    return 20;
  }
  function fmtNum(v, step) {
    if (Math.abs(v) < step * 0.001) return '0';
    if (step < 0.1) return v.toFixed(2);
    if (step < 1) return v.toFixed(1);
    return String(Math.round(v));
  }

  function drawScene2(a) {
    if (a <= 0.01) return;
    var ppm = pBase() * S.zoom;
    var f = fx();
    function X(x) { return W / 2 + (x - S.cx) * ppm; }
    function Y(y) { return H / 2 - (y - S.cy) * ppm; }

    ctx.save();
    ctx.globalAlpha = a;

    var step = pickStep(ppm);
    var halfW = (W / 2) / ppm;
    var halfH = (H / 2) / ppm;

    /* 薄いグリッド */
    ctx.save();
    ctx.strokeStyle = C.light;
    ctx.lineWidth = 1;
    ctx.setLineDash([2, 7]);
    ctx.globalAlpha = a * 0.4;
    var x0g = Math.ceil((S.cx - halfW) / step) * step;
    for (var gx1 = x0g; gx1 <= S.cx + halfW; gx1 += step) {
      ctx.beginPath();
      ctx.moveTo(X(gx1), 0);
      ctx.lineTo(X(gx1), H);
      ctx.stroke();
    }
    var y0g = Math.ceil((S.cy - halfH) / step) * step;
    for (var gy1 = y0g; gy1 <= S.cy + halfH; gy1 += step) {
      ctx.beginPath();
      ctx.moveTo(0, Y(gy1));
      ctx.lineTo(W, Y(gy1));
      ctx.stroke();
    }
    ctx.restore();

    /* 軸 */
    var yAxisY = Y(0), xAxisX = X(0);
    var xVisible = (yAxisY > -2 && yAxisY < H + 2);
    var yVisible = (xAxisX > -2 && xAxisX < W + 2);
    ctx.save();
    ctx.globalAlpha = a * 0.9;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 1.5;
    if (xVisible) {
      ctx.beginPath();
      ctx.moveTo(0, yAxisY);
      ctx.lineTo(W, yAxisY);
      ctx.stroke();
    }
    if (yVisible) {
      ctx.beginPath();
      ctx.moveTo(xAxisX, 0);
      ctx.lineTo(xAxisX, H);
      ctx.stroke();
    }
    ctx.restore();

    if (xVisible) {
      for (var tx = x0g; tx <= S.cx + halfW; tx += step) {
        var sx = X(tx);
        inkPts([[sx, yAxisY], [sx, yAxisY + 4]], { color: C.ink, width: 1.2, jitter: 0.15, seed: 60, alpha: a * 0.9 });
        text(fmtNum(tx, step), sx, Math.min(H - fsAxis() * 0.72, yAxisY + 15), {
          size: fsAxis(), color: C.light, alpha: a,
          align: tx > S.cx + halfW * 0.5 ? 'right' : 'center'
        });
      }
      text('x', W - 8, yAxisY - 14, { size: fsValue(), color: C.ink, align: 'right', alpha: a });
    }
    if (yVisible) {
      for (var ty = y0g; ty <= S.cy + halfH; ty += step) {
        var sy = Y(ty);
        inkPts([[xAxisX, sy], [xAxisX - 4, sy]], { color: C.ink, width: 1.2, jitter: 0.15, seed: 70, alpha: a * 0.9 });
        if (Math.abs(ty) > step * 0.001) {
          text(fmtNum(ty, step), xAxisX - 9, sy, { size: fsAxis(), color: C.light, align: 'right', alpha: a });
        }
      }
      text('y', xAxisX + 14, 16, { size: fsValue(), color: C.ink, alpha: a });
    }

    /* タイトル */
    text('y = x²', 16, 24, { size: fsValue(), family: MATH_FONT, color: C.light, align: 'left', alpha: a });

    /* 放物線 */
    var xa = S.cx - halfW * 1.2, xb = S.cx + halfW * 1.2;
    xa = clamp(xa, -12, 12);
    xb = clamp(xb, -12, 12);
    var pts = [];
    var N = 180;
    for (var i = 0; i <= N; i++) {
      var xv = lerp(xa, xb, i / N);
      pts.push([X(xv), Y(xv * xv)]);
    }
    inkPts(partial(pts, S.parReveal), { color: C.ink, width: 2.4, jitter: 0.3, seed: 81, alpha: a });

    /* 接線 */
    var m = 2 * S.x;
    var py0 = S.x * S.x;
    if (S.tanA > 0.03) {
      var lenW = Math.min(2.4, halfW * 1.35) * S.tanA;
      var x1 = S.x - lenW, x2 = S.x + lenW;
      inkPts([
        [X(x1), Y(py0 + m * (x1 - S.x))],
        [X(x2), Y(py0 + m * (x2 - S.x))]
      ], { color: C.verm, width: 2.3, jitter: 0.3, seed: 83, alpha: a });
    }

    /* 点 */
    var px = X(S.x), py = Y(py0);
    if (mode === 'waiting' && S.parA > 0.5) {
      var pulse = REDUCED ? 1 : (0.9 + 0.1 * Math.sin(S.now * 0.004));
      ctx.save();
      ctx.globalAlpha = a * 0.3;
      ctx.strokeStyle = C.verm;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(px, py, 12 * pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = C.cream;
    ctx.beginPath();
    ctx.arc(px, py, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = C.verm;
    ctx.beginPath();
    ctx.arc(px, py, 5.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    /* ズーム時の傾き根拠：小さな直角三角形（右へ +0.01、上へ +0.02 → 0.02÷0.01＝2） */
    if (S.slopeA > 0.03 && S.zoom > 25 && Math.abs(m) > 0.05) {
      var triA = clamp((S.zoom - 25) / 35, 0, 1) * S.slopeA;
      var triDx = 0.01;
      var triDy = m * triDx;
      var qx = X(S.x + triDx), qy = Y(py0 + triDy);
      /* 狭い画面で上端や右端へはみ出す場合は半分の幅に収める */
      if (qy < H * 0.14 || qx > W * 0.84) {
        triDx = 0.005;
        triDy = m * triDx;
        qx = X(S.x + triDx);
        qy = Y(py0 + triDy);
      }
      var dec = triDx === 0.01 ? 2 : 3;
      /* 底辺（横）と高さ（縦）を点線・実線で結ぶ */
      inkPts([[px, py], [qx, py]],
        { color: C.indigo, width: 1.8, jitter: 0.15, seed: 86, alpha: a * triA * 0.9 });
      inkPts([[qx, py], [qx, qy]],
        { color: C.verm, width: 1.8, jitter: 0.15, seed: 87, alpha: a * triA * 0.9 });
      /* 直角マーク */
      var rsz = Math.max(6, 8 * f);
      var sgnY = qy < py ? -1 : 1;
      inkPts([[qx - rsz, py], [qx - rsz, py + sgnY * rsz], [qx, py + sgnY * rsz]],
        { color: C.light, width: 1.1, jitter: 0, seed: 88, alpha: a * triA * 0.75 });
      /* 横・縦の増分と割り算の根拠 */
      var fsTri = fsAxis();
      text('右へ +' + triDx.toFixed(dec), (px + qx) / 2, py + fsTri * 1.35,
        { size: fsTri, color: C.indigo, weight: 700, alpha: a * triA });
      var dyStr = (triDy >= 0 ? '上へ +' : '下へ ') + Math.abs(triDy).toFixed(dec);
      var rtX = Math.min(qx + fsTri * 0.7, W - fsTri * 8.5);
      text(dyStr, rtX, (py + qy) / 2 - fsTri * 0.75,
        { size: fsTri, color: C.verm, weight: 700, align: 'left', alpha: a * triA });
      text(Math.abs(triDy).toFixed(dec) + ' ÷ ' + triDx.toFixed(dec) + ' = ' + Math.abs(m).toFixed(0),
        rtX, (py + qy) / 2 + fsTri * 0.85,
        { size: fsValue(), color: C.verm, weight: 700, align: 'left', alpha: a * triA, maxWidth: W - rtX - 8 });
    }

    /* 接線の傾きラベルは、接線が上る側とは逆の上隅へ（接線と点を覆わない） */
    if (S.slopeA > 0.03) {
      var lx1 = m >= 0 ? W * 0.22 : W * 0.78;
      var ly1 = H * 0.28;
      pill(['接線の傾き', m.toFixed(1)], lx1, ly1, {
        color: C.verm, alpha: a * S.slopeA, size: 11.5, padX: 9, padY: 5,
        border: 'rgba(217,78,65,.3)', maxW: W * 0.42
      });
      var coordY = (S.zoom > 25 && m > 0) ? py + 38 : py + 22;
      var coordX = (S.zoom > 25 && m > 0) ? px - 14 : px + 14;
      var coordAlign = (S.zoom > 25 && m > 0) ? 'right' : 'left';
      text('(' + S.x.toFixed(1) + ', ' + py0.toFixed(1) + ')', coordX, coordY,
        { size: fsValue(), color: C.light, align: coordAlign, alpha: a * S.slopeA });
    }

    ctx.restore();
  }

  /* ------------------------------------------------------------------ */
  /* Scene 3：ジャンプと速さ（重力で弧の高さと滞空時間が変わる）            */
  /* ------------------------------------------------------------------ */
  var S3_V0 = 3.0;                    /* 初速 v0（m/s） */
  var S3_G_MIN = 6.0, S3_G_MAX = 12.0, S3_G_DEF = 8.0;
  /* 固定軸（自動スケールしない） */
  var S3_TMAX = 1.2, S3_HMAX = 0.85, S3_VMAX = 4;

  function s3Air(g) { return 2 * S3_V0 / g; }                  /* 滞空時間 T */
  function s3Height(t, g) { return S3_V0 * t - g * t * t / 2; } /* 高さ h(t) */
  function s3Speed(t, g) { return S3_V0 - g * t; }              /* 速さ v(t) */
  function s3Peak(g) { return S3_V0 * S3_V0 / (2 * g); }        /* 最高点の高さ */

  function s3RectH() { return { x0: W * 0.40, x1: W * 0.965, yT: H * 0.145, yB: H * 0.455 }; }
  function s3RectV() { return { x0: W * 0.40, x1: W * 0.965, yT: H * 0.60, yB: H * 0.90 }; }
  function s3X(r, t) { return r.x0 + clamp(t, 0, S3_TMAX) / S3_TMAX * (r.x1 - r.x0); }
  function s3YH(r, h) { return r.yB - clamp(h, 0, S3_HMAX) / S3_HMAX * (r.yB - r.yT); }
  function s3YV(r, v) {
    return r.yB - (clamp(v, -S3_VMAX, S3_VMAX) + S3_VMAX) / (2 * S3_VMAX) * (r.yB - r.yT);
  }

  /* 簡素な人型（墨線のみ） */
  function drawS3Character(cx, feetY, a, f) {
    var h = Math.max(16, H * 0.24);
    var headR = h * 0.17;
    var topY = feetY - h;
    var neckY = topY + headR * 2;
    var hipY = neckY + h * 0.36;
    var lw = Math.max(1.6, 2.2 * f);
    inkPts([[cx, hipY], [cx - h * 0.12, feetY]],
      { color: C.ink, width: lw, jitter: 0.3, seed: 221, alpha: a });
    inkPts([[cx, hipY], [cx + h * 0.12, feetY]],
      { color: C.ink, width: lw, jitter: 0.3, seed: 222, alpha: a });
    inkPts([[cx, neckY + h * 0.05], [cx - h * 0.21, neckY - h * 0.10]],
      { color: C.ink, width: lw, jitter: 0.3, seed: 223, alpha: a });
    inkPts([[cx, neckY + h * 0.05], [cx + h * 0.21, neckY - h * 0.10]],
      { color: C.ink, width: lw, jitter: 0.3, seed: 224, alpha: a });
    inkPts([[cx, neckY], [cx, hipY]],
      { color: C.ink, width: lw * 1.2, jitter: 0.25, seed: 225, alpha: a });
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = C.paper;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = Math.max(1.4, 1.8 * f);
    ctx.beginPath();
    ctx.arc(cx, topY + headR, headR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawScene3(a) {
    if (a <= 0.01) return;
    var g = S.s3G || S3_G_DEF;
    var T = s3Air(g);
    var f = fx();
    var fs = fsNote();
    var hr = s3RectH(), vr = s3RectV();
    var tNow = clamp(S.s3Ph, 0, 1) * T;
    var hNow = Math.max(0, s3Height(tNow, g));

    ctx.save();
    ctx.globalAlpha = a;

    /* ---- 左：キャラクター（地面・影・現在の高さ） ---- */
    var groundY = H * 0.90;
    var charX = W * 0.19;
    var rise = clamp(hNow, 0, S3_HMAX) / S3_HMAX * (H * 0.40);

    inkPts([[W * 0.03, groundY], [W * 0.365, groundY]],
      { color: C.ink, width: 1.6, jitter: 0.25, seed: 201, alpha: a * 0.7 });

    var shK = clamp(1 - rise / (H * 0.5), 0.3, 1);
    ctx.save();
    ctx.globalAlpha = a * 0.15 * shK;
    ctx.fillStyle = C.ink;
    ctx.beginPath();
    ctx.ellipse(charX, groundY + 1, Math.max(6, W * 0.05 * (0.6 + 0.4 * shK)),
      Math.max(1.5, H * 0.012), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    drawS3Character(charX, groundY - rise, a, f);

    text('いまの高さ', W * 0.035, H * 0.085, { size: fs, color: C.light, align: 'left', alpha: a });
    text(hNow.toFixed(2) + ' m', W * 0.035, H * 0.085 + fs * 1.9,
      { size: Math.max(12, 16 * f), weight: 700, align: 'left', alpha: a });

    /* ---- 右上：高さのグラフ（放物線） ---- */
    text('高さのグラフ', hr.x0, hr.yT - fs * 0.95, { size: fs, color: C.light, align: 'left', alpha: a });
    inkPts([[hr.x0, hr.yT], [hr.x0, hr.yB + 3]],
      { color: C.ink, width: 1.4, jitter: 0.15, seed: 202, alpha: a * 0.85 });
    inkPts([[hr.x0 - 2, hr.yB], [hr.x1 + 5, hr.yB]],
      { color: C.ink, width: 1.4, jitter: 0.15, seed: 203, alpha: a * 0.85 });

    [[0, '0'], [0.4, '0.4'], [0.8, '0.8']].forEach(function (tk) {
      var y = s3YH(hr, tk[0]);
      inkPts([[hr.x0 - 3, y], [hr.x0, y]], { color: C.ink, width: 1.1, jitter: 0.1, seed: 204, alpha: a * 0.8 });
      text(tk[1], hr.x0 - 5, y, { size: fs, color: C.light, align: 'right', alpha: a });
    });
    [0, 0.6, 1.2].forEach(function (tv) {
      var x = s3X(hr, tv);
      inkPts([[x, hr.yB], [x, hr.yB + 3]], { color: C.ink, width: 1.1, jitter: 0.1, seed: 205, alpha: a * 0.8 });
      text(String(tv), x, hr.yB + fs * 1.15, { size: fs, color: C.light, alpha: a });
    });

    var pts = [], N = 96;
    var hMaxT = Math.min(T, S3_TMAX);
    for (var i = 0; i <= N; i++) {
      var tt = hMaxT * i / N;
      pts.push([s3X(hr, tt), s3YH(hr, s3Height(tt, g))]);
    }
    var vis = partial(pts, S.s3Par);
    if (vis.length > 1) inkPts(vis, { color: C.ink, width: 2.2, jitter: 0.25, seed: 206, alpha: a });

    /* 頂点の水平接線（朱） */
    var apT = Math.min(T / 2, S3_TMAX);
    var apX = s3X(hr, apT);
    var apY = s3YH(hr, s3Peak(g));
    if (S.s3Apex > 0.02) {
      var ax0 = s3X(hr, clamp(apT - 0.24, 0, S3_TMAX));
      var ax1 = s3X(hr, clamp(apT + 0.24, 0, S3_TMAX));
      inkPts([[ax0, apY], [ax1, apY]],
        { color: C.verm, width: 1.9, jitter: 0.2, seed: 207, alpha: a * S.s3Apex });
      ctx.save();
      ctx.globalAlpha = a * S.s3Apex;
      ctx.fillStyle = C.verm;
      ctx.beginPath();
      ctx.arc(apX, apY, Math.max(2.4, 3 * f), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    /* 高さグラフの現在点 */
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = C.cream;
    ctx.beginPath();
    ctx.arc(s3X(hr, tNow), s3YH(hr, hNow), Math.max(5, 5.2 * f), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = C.verm;
    ctx.beginPath();
    ctx.arc(s3X(hr, tNow), s3YH(hr, hNow), Math.max(2.6, 3 * f), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    /* ---- 右下：速さのグラフ（直線） ---- */
    text('速さのグラフ', vr.x0, vr.yT - fs * 0.95, { size: fs, color: C.light, align: 'left', alpha: a });
    var zy0 = s3YV(vr, 0);
    ctx.save();
    ctx.globalAlpha = a * 0.5;
    ctx.strokeStyle = C.light;
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 4]);
    ctx.beginPath();
    ctx.moveTo(vr.x0, zy0);
    ctx.lineTo(vr.x1 + 4, zy0);
    ctx.stroke();
    ctx.restore();
    inkPts([[vr.x0, vr.yT], [vr.x0, vr.yB + 3]],
      { color: C.ink, width: 1.4, jitter: 0.15, seed: 209, alpha: a * 0.85 });
    inkPts([[vr.x0 - 2, vr.yB], [vr.x1 + 5, vr.yB]],
      { color: C.ink, width: 1.4, jitter: 0.15, seed: 211, alpha: a * 0.85 });
    [[4, '4'], [0, '0'], [-4, '-4']].forEach(function (tk) {
      var y = s3YV(vr, tk[0]);
      inkPts([[vr.x0 - 3, y], [vr.x0, y]], { color: C.ink, width: 1.1, jitter: 0.1, seed: 212, alpha: a * 0.8 });
      text(tk[1], vr.x0 - 5, y, { size: fs, color: C.light, align: 'right', alpha: a });
    });

    var tEndV = Math.min(S3_TMAX, (S3_V0 + S3_VMAX) / g);
    var spts = [];
    for (var j = 0; j <= N; j++) {
      var tv = tEndV * j / N;
      spts.push([s3X(vr, tv), s3YV(vr, s3Speed(tv, g))]);
    }
    var svis = partial(spts, S.s3Spd);
    if (svis.length > 1) inkPts(svis, { color: C.ink, width: 2.2, jitter: 0.25, seed: 208, alpha: a });

    /* 一定の間隔の点＝「まっすぐ変わる」 */
    if (S.s3Dots > 0.02) {
      var nd = 8;
      for (var d = 0; d <= nd; d++) {
        var frac = d / nd;
        var da = clamp((S.s3Dots - frac) * 3, 0, 1);
        if (da <= 0.02) continue;
        var dt = tEndV * frac;
        ctx.save();
        ctx.globalAlpha = a * da;
        ctx.fillStyle = C.ink;
        ctx.beginPath();
        ctx.arc(s3X(vr, dt), s3YV(vr, s3Speed(dt, g)), Math.max(1.8, 2.1 * f), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    /* 頂点時刻で速さ0（朱） */
    if (S.s3Apex > 0.02) {
      ctx.save();
      ctx.globalAlpha = a * S.s3Apex;
      ctx.fillStyle = C.verm;
      ctx.beginPath();
      ctx.arc(s3X(vr, apT), zy0, Math.max(2.8, 3.4 * f), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      text('頂点で 0', s3X(vr, apT), zy0 - fs * 1.3, {
        size: fs, color: C.verm, alpha: a * S.s3Apex, maxWidth: Math.max(60, W * 0.3)
      });
    }

    /* 速さグラフの現在点（軸の範囲内のみ） */
    if (tNow <= tEndV + 1e-6) {
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = C.cream;
      ctx.beginPath();
      ctx.arc(s3X(vr, tNow), s3YV(vr, s3Speed(tNow, g)), Math.max(5, 5.2 * f), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = C.verm;
      ctx.beginPath();
      ctx.arc(s3X(vr, tNow), s3YV(vr, s3Speed(tNow, g)), Math.max(2.6, 3 * f), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  /* シーン3の解説ステップを開くときの初期化（重力は既定に戻す）。
     シークの再現でも同じ絵になるよう、他シーンの絵の目標値もここで落とす */
  function enterScene3() {
    S.carAT = 0; S.graphAT = 0; S.meterAT = 0; S.parAT = 0;
    S.secAT = 0; S.limitAT = 0; S.pAT = 0; S.qAT = 0;
    S.s3AT = 1;
    S.s3Par = 0; S.s3Spd = 0; S.s3Apex = 0; S.s3Dots = 0;
    S.s3Ph = 0;
    S.s3G = S3_G_DEF;
  }

  /* シーン3以外へ移るとき、絵と状態をすべて消す */
  function resetScene3() {
    S.s3A = 0; S.s3AT = 0;
    S.s3Par = 0; S.s3Spd = 0; S.s3Apex = 0; S.s3Dots = 0;
    S.s3Ph = 0; S.s3G = S3_G_DEF;
  }

  /* ------------------------------------------------------------------ */
  /* Scene 4：値段と利益（山の頂点＝いちばん良い答え）                     */
  /* ------------------------------------------------------------------ */
  /* 数値モデル（単一ソース）
     売れる個数 q(x) = 200 - 2x ／ 利益 P(x) = q(x) * (x - 30)
     頂点は x = 65（P = 2450）、傾き dP/dx = 260 - 4x */
  var S4_X_MIN = 30, S4_X_MAX = 100, S4_TOP_X = 65;
  var S4_AX_XMIN = 20, S4_AX_XMAX = 110, S4_P_MAX = 2600;
  var S4_QTY0 = 200, S4_UNIT = 30;

  function s4Qty(x) { return S4_QTY0 - 2 * x; }
  function s4Profit(x) {
    var q = s4Qty(x);
    if (q <= 0 || x <= S4_UNIT) return 0;
    return q * (x - S4_UNIT);
  }
  function s4Slope(x) { return (S4_QTY0 + 2 * S4_UNIT) - 4 * x; }  /* dP/dx = 260 - 4x */
  function fmtPrice(x) {
    var r = Math.round(x);
    return Math.abs(x - r) < 0.01 ? String(r) : x.toFixed(1);
  }

  function s4Rect() { return { x0: W * 0.30, x1: W * 0.965, yT: H * 0.20, yB: H * 0.80 }; }
  function s4X(r, x) {
    return r.x0 + (clamp(x, S4_AX_XMIN, S4_AX_XMAX) - S4_AX_XMIN) /
      (S4_AX_XMAX - S4_AX_XMIN) * (r.x1 - r.x0);
  }
  function s4Y(r, p) {
    return r.yB - clamp(p, 0, S4_P_MAX) / S4_P_MAX * (r.yB - r.yT);
  }
  /* 接線の端点用：軸の外へはみ出す値を切らずに画面座標へ（あとで切り取る） */
  function s4YRaw(r, p) { return r.yB - (p / S4_P_MAX) * (r.yB - r.yT); }

  function drawScene4(a) {
    if (a <= 0.01) return;
    var f = fx();
    var fs = fsNote();
    var vs = Math.max(11, 13 * f);
    var r = s4Rect();
    var xNow = clamp(S.s4X, S4_X_MIN, S4_X_MAX);
    var pNow = s4Profit(xNow);
    var mNow = s4Slope(xNow);
    var apX = s4X(r, S4_TOP_X);
    var apY = s4YRaw(r, s4Profit(S4_TOP_X));

    ctx.save();
    ctx.globalAlpha = a;

    /* 見出し（左上に小さく） */
    text('値段と利益', W * 0.035, H * 0.085,
      { size: fs, color: C.light, align: 'left', alpha: a });

    /* 軸（薄墨）と目盛 */
    inkPts([[r.x0, r.yT - H * 0.02], [r.x0, r.yB + 3]],
      { color: C.light, width: 1.3, jitter: 0.1, seed: 241, alpha: a });
    inkPts([[r.x0 - 3, r.yB], [r.x1 + 4, r.yB]],
      { color: C.light, width: 1.3, jitter: 0.1, seed: 242, alpha: a });
    [[0, '0'], [1000, '1000'], [2000, '2000']].forEach(function (tk) {
      var ty = s4Y(r, tk[0]);
      inkPts([[r.x0 - 3, ty], [r.x0, ty]],
        { color: C.light, width: 1.1, jitter: 0.08, seed: 243, alpha: a });
      text(tk[1], r.x0 - Math.max(4, 5 * f), ty,
        { size: fs, color: C.light, align: 'right', alpha: a });
    });
    [20, 40, 60, 80, 100].forEach(function (tv, ti) {
      var tx = s4X(r, tv);
      inkPts([[tx, r.yB], [tx, r.yB + 3]],
        { color: C.light, width: 1.1, jitter: 0.08, seed: 244 + ti, alpha: a });
      text(String(tv), tx, r.yB + fs * 1.2, { size: fs, color: C.light, alpha: a });
    });
    /* 軸ラベル（横＝値段、縦＝利益） */
    text('値段（円）', (r.x0 + r.x1) / 2, r.yB + fs * 2.5,
      { size: fsAxis(), color: C.light, alpha: a });
    text('利益（円）', r.x0, r.yT - fs * 1.45,
      { size: fsAxis(), color: C.light, align: 'center', alpha: a });

    /* 山の曲線（墨）を左から描く */
    var pts = [], N = 90;
    for (var i = 0; i <= N; i++) {
      var xv = lerp(S4_X_MIN, S4_X_MAX, i / N);
      pts.push([s4X(r, xv), s4YRaw(r, s4Profit(xv))]);
    }
    var vis = partial(pts, S.s4Curve);
    if (vis.length > 1) {
      inkPts(vis, { color: C.ink, width: 2.2, jitter: 0.22, seed: 245, alpha: a });
    }

    /* 両端（30円・100円）は利益が低い、を小さな点で示す */
    if (S.s4Ends > 0.02) {
      [S4_X_MIN, S4_X_MAX].forEach(function (ev) {
        ctx.save();
        ctx.globalAlpha = a * S.s4Ends;
        ctx.fillStyle = C.ink;
        ctx.beginPath();
        ctx.arc(s4X(r, ev), s4Y(r, s4Profit(ev)), Math.max(2.2, 2.6 * f), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        text('0円', s4X(r, ev), s4Y(r, 0) - fs * 1.25,
          { size: fs, color: C.light, alpha: a * S.s4Ends * 0.9, maxWidth: W * 0.16 });
      });
    }

    /* 頂点：価格軸への破線・水平の接線（朱）・点・ラベル */
    if (S.s4Apex > 0.02) {
      ctx.save();
      ctx.globalAlpha = a * S.s4Apex * 0.75;
      ctx.strokeStyle = C.light;
      ctx.lineWidth = 1.1;
      ctx.setLineDash([3, 4]);
      ctx.beginPath();
      ctx.moveTo(apX, apY);
      ctx.lineTo(apX, r.yB);
      ctx.stroke();
      ctx.restore();

      var halfW = Math.max(9, W * 0.055);
      inkPts([[apX - halfW, apY], [apX + halfW, apY]],
        { color: C.verm, width: 1.9, jitter: 0.2, seed: 246, alpha: a * S.s4Apex });

      ctx.save();
      ctx.globalAlpha = a * S.s4Apex;
      ctx.fillStyle = C.verm;
      ctx.beginPath();
      ctx.arc(apX, apY, Math.max(2.6, 3.2 * f), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      text('最高 ' + Math.round(s4Profit(S4_TOP_X)) + '円', apX, apY - fs * 1.6,
        { size: fs, color: C.verm, alpha: a * S.s4Apex, maxWidth: W * 0.4 });
    }

    /* 現在の値段：縦の破線と点（藍）、接線（朱） */
    if (S.s4Info > 0.02) {
      var cxp = s4X(r, xNow), cyp = s4YRaw(r, pNow);

      ctx.save();
      ctx.globalAlpha = a * S.s4Info * 0.8;
      ctx.strokeStyle = C.indigo;
      ctx.lineWidth = 1.3;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(cxp, cyp);
      ctx.lineTo(cxp, r.yB);
      ctx.stroke();
      ctx.restore();

      if (S.s4Tan > 0.02) {
        var dxp = 14;
        var seg = clipSegment(
          s4X(r, xNow - dxp), s4YRaw(r, pNow - mNow * dxp),
          s4X(r, xNow + dxp), s4YRaw(r, pNow + mNow * dxp),
          { x0: r.x0, x1: r.x1, yT: r.yT - H * 0.01, yB: r.yB });
        if (seg) {
          inkPts(seg, { color: C.verm, width: 1.9, jitter: 0.22, seed: 247, alpha: a * S.s4Tan });
        }
      }

      ctx.save();
      ctx.globalAlpha = a * S.s4Info;
      ctx.fillStyle = C.cream;
      ctx.beginPath();
      ctx.arc(cxp, cyp, Math.max(5, 5.2 * f), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = C.indigo;
      ctx.beginPath();
      ctx.arc(cxp, cyp, Math.max(2.6, 3 * f), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    /* 頂点の控えめな光（パルス）と「ここだ！」の注記。
       値段を動かすステップでは、いまの値段が頂点（±1）にある間だけ出す。
       離れると既存のクランプで 0 へ戻る（固定値にしない） */
    var hereA = S.s4Here;
    var stHere = STEPS[idx];
    if (stHere && stHere.interactiveKind === 'p') {
      var dTop = Math.abs(xNow - S4_TOP_X);
      hereA = clamp((1.35 - dTop) / 0.35, 0, 1);
    }
    if (hereA > 0.02) {
      var pulse = REDUCED ? 0.5 : 0.5 + 0.5 * Math.sin(S.now / 420);
      var gr = Math.max(10, 13 * f) * (1 + 0.12 * pulse);
      var glow = ctx.createRadialGradient(apX, apY, 0, apX, apY, gr);
      glow.addColorStop(0, 'rgba(217,78,65,' + (0.20 * hereA * (0.55 + 0.45 * pulse)).toFixed(3) + ')');
      glow.addColorStop(1, 'rgba(217,78,65,0)');
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(apX, apY, gr, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      pill(['ここだ！'], apX + W * 0.115, apY + H * 0.10,
        { size: 11.5, color: C.verm, border: 'rgba(217,78,65,.45)', alpha: a * hereA, maxW: W * 0.4 });
    }

    /* 左：現在の値段・利益・傾き（+1円あたりの利益変化） */
    if (S.s4Info > 0.02) {
      var lx = W * 0.035;
      var mRound = Math.round(mNow);
      var mStr = (mRound > 0 ? '+' : '') + mRound + ' 円/円';
      var rows = [
        ['値段', fmtPrice(xNow) + ' 円'],
        ['利益', Math.round(pNow) + ' 円'],
        ['傾き（+1円あたり）', mStr]
      ];
      for (var k = 0; k < rows.length; k++) {
        var ry = H * (0.28 + k * 0.21);
        text(rows[k][0], lx, ry - fs * 0.95,
          { size: fs * 0.95, color: C.light, align: 'left', alpha: a * S.s4Info, maxWidth: W * 0.255 });
        text(rows[k][1], lx, ry + fs * 0.18,
          { size: vs, weight: 700, align: 'left', alpha: a * S.s4Info, maxWidth: W * 0.255 });
      }
    }

    ctx.restore();
  }

  /* シーン4の解説ステップを開くときの初期化 */
  function enterScene4() {
    S.carAT = 0; S.graphAT = 0; S.meterAT = 0; S.parAT = 0;
    S.secAT = 0; S.limitAT = 0; S.pAT = 0; S.qAT = 0;
    S.s3AT = 0;
    S.s4AT = 1;
    S.s5AT = 0; S.s5VT = 0; S.s5RT = 0;
    S.s6AT = 0;
    S.s4Curve = 0; S.s4Ends = 0; S.s4Apex = 0; S.s4Here = 0;
    S.s4Tan = 0; S.s4Info = 0; S.s4X = 40;
  }

  /* シーン4以外へ移るとき、絵と状態をすべて消す */
  function resetScene4() {
    S.s4A = 0; S.s4AT = 0;
    S.s4Curve = 0; S.s4Ends = 0; S.s4Apex = 0; S.s4Here = 0;
    S.s4Tan = 0; S.s4Info = 0; S.s4X = 40;
  }

  /* ------------------------------------------------------------------ */
  /* Scene 5：AIの学習（霧の谷を傾きで下る）とロケットの姿勢               */
  /* ------------------------------------------------------------------ */
  /* 誤差 E(x) = (x - 0.2)^2、傾き E'(x) = 2(x - 0.2)。
     x ← x - 0.14 * E'(x) は x - 0.2 を 0.72 倍にする（0.2 へ収束、14歩） */
  var S5_XMIN = -0.2, S5_XMAX = 1.2, S5_EMAX = 1.3;
  var S5_X0 = 1.0, S5_TARGET = 0.2, S5_RATE = 0.72, S5_WALKS = 14;

  function s5Err(x) { var d = x - S5_TARGET; return d * d; }
  function s5Slope(x) { return 2 * (x - S5_TARGET); }
  function s5XAt(k) { return S5_TARGET + (S5_X0 - S5_TARGET) * Math.pow(S5_RATE, k); }
  function s5Rect() { return { x0: W * 0.11, x1: W * 0.63, yT: H * 0.33, yB: H * 0.84 }; }
  function s5X(r, x) {
    return r.x0 + (clamp(x, S5_XMIN, S5_XMAX) - S5_XMIN) / (S5_XMAX - S5_XMIN) * (r.x1 - r.x0);
  }
  function s5Y(r, e) {
    return r.yB - clamp(e, 0, S5_EMAX) / S5_EMAX * (r.yB - r.yT);
  }
  /* ロケットの角度（ラジアン）と倒れる勢い（角速度＝時間微分）。揺れながら減衰して直立へ */
  function s5Theta(tSec) { return 0.32 * Math.exp(-tSec / 2.0) * Math.cos(2.6 * tSec - 0.4); }
  function s5Omega(tSec) {
    var e = 0.32 * Math.exp(-tSec / 2.0);
    var ph = 2.6 * tSec - 0.4;
    return e * (-0.5 * Math.cos(ph) - 2.6 * Math.sin(ph));
  }

  function drawS5Valley(a, f, fs, r) {
    var xNow = s5XAt(S.s5Walk);
    var eNow = s5Err(xNow);
    var mNow = s5Slope(xNow);
    var i, k;

    /* 見出しと数値は左上（14px以上） */
    var vs = fsValue();
    text('AIの学習', W * 0.035, H * 0.065,
      { size: fs, color: C.light, align: 'left', alpha: a });
    text('設定値 ' + xNow.toFixed(2), W * 0.035, H * 0.065 + fs * 1.75,
      { size: vs, weight: 700, align: 'left', alpha: a, maxWidth: W * 0.26 });
    text('誤差 ' + eNow.toFixed(2), W * 0.035, H * 0.065 + fs * 3.3,
      { size: vs, weight: 700, align: 'left', alpha: a, maxWidth: W * 0.26 });

    /* 固定した軸（薄墨） */
    inkPts([[r.x0, r.yT - H * 0.02], [r.x0, r.yB + 3]],
      { color: C.light, width: 1.2, jitter: 0.1, seed: 261, alpha: a * 0.9 });
    inkPts([[r.x0, r.yB], [r.x1 + 4, r.yB]],
      { color: C.light, width: 1.2, jitter: 0.1, seed: 262, alpha: a * 0.9 });
    /* 軸ラベル（横＝AIの設定値、縦＝誤差） */
    text('AIの設定値', (r.x0 + r.x1) / 2, r.yB + fs * 2.0,
      { size: fsAxis(), color: C.light, alpha: a, maxWidth: (r.x1 - r.x0) * 0.8 });
    text('誤差', r.x0 - fs * 0.5, r.yT - H * 0.055,
      { size: fsAxis(), color: C.light, align: 'right', alpha: a, maxWidth: W * 0.2 });

    /* 谷の曲線（墨） */
    var pts = [], N = 84;
    for (i = 0; i <= N; i++) {
      var xv = lerp(S5_XMIN, S5_XMAX, i / N);
      pts.push([s5X(r, xv), s5Y(r, s5Err(xv))]);
    }
    inkPts(pts, { color: C.ink, width: Math.max(1.8, 2.2 * f), jitter: 0.2, seed: 263, alpha: a });

    /* 霧：薄い乳白の横帯を数本 */
    for (k = 0; k < 3; k++) {
      var fy = lerp(r.yT, r.yB, 0.26 + k * 0.23);
      ctx.save();
      ctx.globalAlpha = a * 0.56;
      ctx.fillStyle = 'rgba(255,253,247,.88)';
      ctx.beginPath();
      ctx.ellipse((r.x0 + r.x1) / 2, fy, (r.x1 - r.x0) * 0.5, Math.max(4, H * 0.034),
        0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    /* 霧の前提注記（右側の空きスペースへ配置） */
    pill(['全体は霧で見えない', '（足元だけ見える）'], W * 0.805, H * 0.46, {
      size: 12, color: C.indigo, border: 'rgba(43,91,132,.38)',
      alpha: a * 0.95, maxW: W * 0.34
    });

    /* 歩いた跡：曲線の上でも見えるよう、乳白で抜いた小さな点 */
    var walked = Math.floor(S.s5Walk + 1e-6);
    for (k = 1; k <= walked; k++) {
      var tk = s5XAt(k);
      ctx.save();
      ctx.globalAlpha = a * 0.85;
      ctx.fillStyle = C.cream;
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(s5X(r, tk), s5Y(r, s5Err(tk)), Math.max(2, 2.4 * f), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    /* 足もとの接線（朱の矢印、長さは |傾き| に比例して谷の低いほうへ） */
    var bx = s5X(r, xNow), by = s5Y(r, eNow);
    var mPx = -mNow * ((r.yB - r.yT) / S5_EMAX) / ((r.x1 - r.x0) / (S5_XMAX - S5_XMIN));
    if (Math.abs(mNow) > 0.03) {
      var dirX = mNow >= 0 ? -1 : 1;
      var vx = dirX, vy = mPx * dirX;
      var vl = Math.sqrt(vx * vx + vy * vy) || 1;
      var L = clamp(Math.abs(mNow) * W * 0.075, Math.max(10, W * 0.025), H * 0.30);
      lineWithArrow(bx, by, bx + vx / vl * L, by + vy / vl * L, C.verm,
        Math.max(1.6, 1.8 * f), a);
    }

    /* 現在のボール（藍の点） */
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = C.cream;
    ctx.beginPath();
    ctx.arc(bx, by, Math.max(5, 5.2 * f), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = C.indigo;
    ctx.beginPath();
    ctx.arc(bx, by, Math.max(2.6, 3 * f), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    /* 谷底の注記（14歩目のあと） */
    if (S.s5Note > 0.02) {
      var bxx = s5X(r, S5_TARGET), byy = s5Y(r, 0);
      ctx.save();
      ctx.globalAlpha = a * S.s5Note;
      ctx.strokeStyle = C.verm;
      ctx.lineWidth = Math.max(1.2, 1.4 * f);
      ctx.beginPath();
      ctx.arc(bxx, byy, Math.max(4.5, 5.4 * f), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      text('谷底', bxx, byy - fs * 1.8,
        { size: fsValue(), color: C.verm, alpha: a * S.s5Note, maxWidth: W * 0.4 });
    }
  }

  function drawS5Rocket(a, f, fs) {
    var cx = W * 0.745, cy = H * 0.50;
    var rl = Math.max(30, H * 0.19);
    var rw = rl * 0.30;
    var th = S.s5Th;
    var om = S.s5Om || 0;
    var deg = th * 180 / Math.PI;
    var omDeg = om * 180 / Math.PI;
    var i;

    /* ---- 左：姿勢制御の2指標（今の角度／倒れる勢い＝微分） ---- */
    var lx = W * 0.055;
    var barW = Math.max(80, W * 0.40);
    var barH = Math.max(8, 10 * f);
    var vs = fsValue();
    var as = fsAxis();
    text('姿勢を立て直す2つのセンサー', lx, H * 0.13,
      { size: fsTitle(), weight: 700, color: C.ink, align: 'left', alpha: a, maxWidth: W * 0.52 });

    /* 指標1：今の角度 */
    var y1 = H * 0.31;
    var degStr = (deg >= 0.05 ? '+' : '') + deg.toFixed(1) + '°';
    text('① 今の角度', lx, y1 - vs * 1.15,
      { size: as, weight: 700, color: C.indigo, align: 'left', alpha: a, maxWidth: barW * 0.62 });
    text(degStr, lx + barW, y1 - vs * 1.15,
      { size: vs, weight: 700, color: C.indigo, align: 'right', alpha: a });
    ctx.save();
    ctx.globalAlpha = a * 0.25;
    ctx.fillStyle = C.light;
    roundRectPath(lx, y1 - barH / 2, barW, barH, barH / 2);
    ctx.fill();
    /* 中央ゼロ線 */
    ctx.globalAlpha = a * 0.65;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(lx + barW / 2, y1 - barH * 0.9);
    ctx.lineTo(lx + barW / 2, y1 + barH * 0.9);
    ctx.stroke();
    /* 角度バー */
    var r1 = clamp(th / 0.35, -1, 1);
    ctx.globalAlpha = a * 0.85;
    ctx.fillStyle = C.indigo;
    var b1x = r1 >= 0 ? lx + barW / 2 : lx + barW / 2 + r1 * (barW / 2);
    roundRectPath(b1x, y1 - barH / 2, Math.max(2, Math.abs(r1) * (barW / 2)), barH, barH / 2);
    ctx.fill();
    ctx.restore();

    /* 指標2：倒れる勢い（微分） */
    var y2 = H * 0.56;
    var omStr = (omDeg >= 0.5 ? '+' : '') + omDeg.toFixed(0) + ' °/秒';
    text('② 倒れる勢い（微分）', lx, y2 - vs * 1.15,
      { size: as, weight: 700, color: C.verm, align: 'left', alpha: a, maxWidth: barW * 0.66 });
    text(omStr, lx + barW, y2 - vs * 1.15,
      { size: vs, weight: 700, color: C.verm, align: 'right', alpha: a });
    ctx.save();
    ctx.globalAlpha = a * 0.25;
    ctx.fillStyle = C.light;
    roundRectPath(lx, y2 - barH / 2, barW, barH, barH / 2);
    ctx.fill();
    ctx.globalAlpha = a * 0.65;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(lx + barW / 2, y2 - barH * 0.9);
    ctx.lineTo(lx + barW / 2, y2 + barH * 0.9);
    ctx.stroke();
    var r2 = clamp(om / 0.85, -1, 1);
    ctx.globalAlpha = a * 0.9;
    ctx.fillStyle = C.verm;
    var b2x = r2 >= 0 ? lx + barW / 2 : lx + barW / 2 + r2 * (barW / 2);
    roundRectPath(b2x, y2 - barH / 2, Math.max(2, Math.abs(r2) * (barW / 2)), barH, barH / 2);
    ctx.fill();
    ctx.restore();

    /* 噴射の注記（左パネルの下段に重ならないよう配置） */
    if (S.s5Jet > 0.02) {
      text('→ 戻す向きへ噴射してピタッと直立', lx, H * 0.77,
        { size: vs, weight: 700, color: C.verm, alpha: a * S.s5Jet, align: 'left', maxWidth: W * 0.50 });
    }

    /* ---- 右：ロケット本体と角度・勢いの可視化 ---- */
    /* 基準の鉛直破線 */
    ctx.save();
    ctx.globalAlpha = a * 0.55;
    ctx.strokeStyle = C.light;
    ctx.lineWidth = 1.1;
    ctx.setLineDash([3, 4]);
    ctx.beginPath();
    ctx.moveTo(cx, cy - rl * 1.45);
    ctx.lineTo(cx, cy + rl * 1.4);
    ctx.stroke();
    ctx.restore();

    /* 今の角度の弧（藍） */
    if (Math.abs(th) > 0.015) {
      ctx.save();
      ctx.globalAlpha = a * 0.85;
      ctx.strokeStyle = C.indigo;
      ctx.lineWidth = Math.max(1.5, 1.8 * f);
      ctx.beginPath();
      ctx.arc(cx, cy, rl * 1.08, -Math.PI / 2, -Math.PI / 2 + th, th < 0);
      ctx.stroke();
      ctx.restore();
    }

    /* 倒れる勢い（微分）の矢印（朱）：先端のすぐ外側に回転方向の接線矢印を描く */
    if (Math.abs(om) > 0.04) {
      var tipX = cx + Math.sin(th) * (rl * 1.24);
      var tipY = cy - Math.cos(th) * (rl * 1.24);
      var tanX = Math.cos(th), tanY = Math.sin(th);
      var vLen = clamp(Math.abs(om) * rl * 0.58, 12, rl * 0.65);
      var dir = om >= 0 ? 1 : -1;
      lineWithArrow(tipX, tipY, tipX + tanX * dir * vLen, tipY + tanY * dir * vLen,
        C.verm, Math.max(1.8, 2.2 * f), a * 0.95);
      text('倒れる勢い', clamp(tipX + tanX * dir * (vLen * 0.5), W * 0.55, W * 0.92),
        Math.max(as * 1.2, tipY - as * 1.25),
        { size: as, weight: 700, color: C.verm, alpha: a * 0.9 });
    }

    /* 戻す向きへの噴射（角度・勢いに応じた側へ小さな丸を5個） */
    var jetSide = (th + 0.35 * om) >= 0 ? 1 : -1;
    var axX = Math.sin(th), axY = -Math.cos(th);
    var nx = -jetSide * Math.cos(th), ny = -jetSide * Math.sin(th);
    var jbx = cx + axX * (-rl * 0.28) + nx * (rw * 0.85);
    var jby = cy + axY * (-rl * 0.28) + ny * (rw * 0.85);
    if (S.s5Jet > 0.02) {
      for (i = 0; i < 5; i++) {
        var d = rw * (0.55 + i * 0.62);
        ctx.save();
        ctx.globalAlpha = a * S.s5Jet * (1 - i * 0.17);
        ctx.fillStyle = C.verm;
        ctx.beginPath();
        ctx.arc(jbx + nx * d, jby + ny * d, Math.max(1.5, (2.6 - i * 0.34) * f), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    /* ロケットの線画（機体・フィン・窓） */
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(cx, cy);
    ctx.rotate(th);
    ctx.strokeStyle = C.ink;
    ctx.fillStyle = C.paper;
    ctx.lineWidth = Math.max(1.6, 2 * f);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -rl);
    ctx.quadraticCurveTo(rw * 1.0, -rl * 0.50, rw * 0.72, rl * 0.44);
    ctx.quadraticCurveTo(0, rl * 0.6, -rw * 0.72, rl * 0.44);
    ctx.quadraticCurveTo(-rw * 1.0, -rl * 0.50, 0, -rl);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -rl * 0.30, rw * 0.36, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-rw * 0.60, rl * 0.10);
    ctx.lineTo(-rw * 1.55, rl * 0.68);
    ctx.lineTo(-rw * 0.62, rl * 0.50);
    ctx.moveTo(rw * 0.60, rl * 0.10);
    ctx.lineTo(rw * 1.55, rl * 0.68);
    ctx.lineTo(rw * 0.62, rl * 0.50);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-rw * 0.30, rl * 0.56);
    ctx.lineTo(-rw * 0.36, rl * 0.78);
    ctx.moveTo(rw * 0.30, rl * 0.56);
    ctx.lineTo(rw * 0.36, rl * 0.78);
    ctx.stroke();
    ctx.restore();
  }

  function drawScene5(a) {
    if (a <= 0.01) return;
    var f = fx();
    var fs = fsNote();
    var r = s5Rect();
    if (S.s5V > 0.01) drawS5Valley(a * S.s5V, f, fs, r);
    if (S.s5R > 0.01) drawS5Rocket(a * S.s5R, f, fs);
  }

  /* シーン5の解説ステップを開くときの初期化 */
  function enterScene5(rocket) {
    S.carAT = 0; S.graphAT = 0; S.meterAT = 0; S.parAT = 0;
    S.secAT = 0; S.limitAT = 0; S.pAT = 0; S.qAT = 0;
    S.s3AT = 0; S.s4AT = 0;
    S.s6AT = 0;
    S.s5AT = 1;
    S.s5VT = rocket ? 0 : 1;
    S.s5RT = rocket ? 1 : 0;
    S.s5Walk = 0; S.s5Th = 0; S.s5Om = 0; S.s5Jet = 0; S.s5Note = 0;
  }

  /* シーン5以外へ移るとき、絵と状態をすべて消す */
  function resetScene5() {
    S.s5A = 0; S.s5AT = 0; S.s5V = 0; S.s5VT = 0; S.s5R = 0; S.s5RT = 0;
    S.s5Walk = 0; S.s5Th = 0; S.s5Om = 0; S.s5Jet = 0; S.s5Note = 0;
  }

  /* ------------------------------------------------------------------ */
  /* Scene 6：変化から未来を読む（6つの場面と接線）                        */
  /* ------------------------------------------------------------------ */
  var S6_TIMES = [600, 1900, 3300, 4700, 6100, 7400];

  /* 5つの型（カード）と24の事例（グリッド） */
  var S6_TYPE_TITLE = ['変化の勢い', '最大・最小', '少し先を予測', '直線で近似', '積み上げの逆'];
  var S6_TYPE_EX = ['速さ・成長', '山の頂点', 'ロケット・動き', 'ズームで見る', '次の単元・積分'];
  var S6_EX_LABELS = [
    '速さ', '加速度', '電流', '充電', '薬', '感染症', '人口', '気温',
    '海面', '為替', '金利', '利益', '在庫', '需要', '輪郭', '音',
    '熱', 'ロボット', 'ドローン', '自動運転', '地震', '水位', '植物', 'スクロール'
  ];
  /* 24項目の出現時刻（音声ローカルms） */
  var S6_EX_T = [
    5770, 7000, 8290, 9490, 10770, 12500, 14720, 15980, 17180, 18400, 19650, 20840,
    22100, 23270, 24480, 26340, 27490, 28660, 29980, 31240, 32880, 34070, 35370, 37390
  ];

  /* 型カードの点灯（since = その型の合図からの経過ms） */
  function s6TypeSet(k, since) {
    S.s6TypeOn[k] = clamp(since / 240, 0, 1);
    S.s6TypeLit[k] = 1 - clamp((since - 280) / 700, 0, 1);
  }
  function s6TypeOff(k) { S.s6TypeOn[k] = 0; S.s6TypeLit[k] = 1; }
  function s6TypeDone(k) { S.s6TypeOn[k] = 1; S.s6TypeLit[k] = 0; }
  function s6ManyClear() {
    for (var i = 0; i < 24; i++) { S.s6Ex[i] = 0; S.s6ExLit[i] = 1; }
  }
  function s6ManyAt(t) {
    for (var i = 0; i < 24; i++) {
      var since = t - S6_EX_T[i];
      S.s6Ex[i] = clamp(since / 220, 0, 1);
      S.s6ExLit[i] = 1 - clamp((since - 260) / 620, 0, 1);
    }
  }

  /* 型（5つ）のアイコン：ゲージ／山と水平線／矢印と点線／曲線と接線／面積 */
  function s6TypeGlyph(k, x, y, s, color, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = Math.max(1, s * 0.11);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (k === 0) {
      /* ゲージ：半円の目盛りと針 */
      ctx.beginPath();
      ctx.arc(x, y + s * 0.18, s * 0.42, Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x, y + s * 0.18);
      ctx.lineTo(x + s * 0.26, y - s * 0.14);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y + s * 0.18, Math.max(0.9, s * 0.06), 0, Math.PI * 2);
      ctx.fill();
    } else if (k === 1) {
      /* 山と水平線（頂点） */
      ctx.beginPath();
      ctx.moveTo(x - s * 0.44, y + s * 0.34);
      ctx.lineTo(x - s * 0.04, y - s * 0.38);
      ctx.lineTo(x + s * 0.18, y + s * 0.02);
      ctx.lineTo(x + s * 0.44, y + s * 0.34);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - s * 0.50, y + s * 0.34);
      ctx.lineTo(x + s * 0.50, y + s * 0.34);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x - s * 0.04, y - s * 0.38, Math.max(1, s * 0.08), 0, Math.PI * 2);
      ctx.fill();
    } else if (k === 2) {
      /* 矢印と点線（この先） */
      ctx.setLineDash([s * 0.10, s * 0.11]);
      ctx.beginPath();
      ctx.moveTo(x - s * 0.44, y + s * 0.38);
      ctx.lineTo(x - s * 0.08, y + s * 0.08);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(x - s * 0.02, y + s * 0.02);
      ctx.lineTo(x + s * 0.42, y - s * 0.38);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + s * 0.24, y - s * 0.34);
      ctx.lineTo(x + s * 0.42, y - s * 0.38);
      ctx.lineTo(x + s * 0.38, y - s * 0.18);
      ctx.stroke();
    } else if (k === 3) {
      /* 曲線と接線（せまい範囲で直線） */
      ctx.beginPath();
      ctx.moveTo(x - s * 0.44, y + s * 0.04);
      ctx.quadraticCurveTo(x, y + s * 0.56, x + s * 0.44, y + s * 0.04);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - s * 0.38, y + s * 0.32);
      ctx.lineTo(x + s * 0.38, y + s * 0.32);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y + s * 0.32, Math.max(1, s * 0.07), 0, Math.PI * 2);
      ctx.fill();
    } else {
      /* 面積（積み上げ） */
      ctx.save();
      ctx.globalAlpha = alpha * 0.18;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x - s * 0.38, y + s * 0.28);
      ctx.quadraticCurveTo(x - s * 0.02, y - s * 0.42, x + s * 0.40, y + s * 0.10);
      ctx.lineTo(x + s * 0.40, y + s * 0.36);
      ctx.lineTo(x - s * 0.38, y + s * 0.36);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      ctx.beginPath();
      ctx.moveTo(x - s * 0.38, y - s * 0.38);
      ctx.lineTo(x - s * 0.38, y + s * 0.36);
      ctx.lineTo(x + s * 0.44, y + s * 0.36);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - s * 0.38, y + s * 0.28);
      ctx.quadraticCurveTo(x - s * 0.02, y - s * 0.42, x + s * 0.40, y + s * 0.10);
      ctx.stroke();
    }
    ctx.restore();
  }

  /* 事例24のアイコン（墨の線画・1つ6〜10本程度） */
  function s6ExGlyph(k, x, y, s, color, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = Math.max(1, s * 0.12);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    if (k === 0) {
      /* 車輪 */
      ctx.arc(x, y, s * 0.42, 0, Math.PI * 2);
      ctx.moveTo(x + s * 0.13, y);
      ctx.arc(x, y, s * 0.13, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      for (var a0 = 0; a0 < 3; a0++) {
        var aa = a0 * Math.PI / 3;
        ctx.moveTo(x + Math.cos(aa) * s * 0.13, y + Math.sin(aa) * s * 0.13);
        ctx.lineTo(x + Math.cos(aa) * s * 0.40, y + Math.sin(aa) * s * 0.40);
      }
      ctx.stroke();
    } else if (k === 1) {
      /* 右上矢印 */
      ctx.moveTo(x - s * 0.40, y + s * 0.36);
      ctx.lineTo(x + s * 0.34, y - s * 0.32);
      ctx.moveTo(x + s * 0.10, y - s * 0.34);
      ctx.lineTo(x + s * 0.34, y - s * 0.32);
      ctx.lineTo(x + s * 0.32, y - s * 0.08);
      ctx.moveTo(x - s * 0.44, y + s * 0.42);
      ctx.lineTo(x - s * 0.14, y + s * 0.42);
      ctx.stroke();
    } else if (k === 2) {
      /* 稲妻 */
      ctx.moveTo(x + s * 0.04, y - s * 0.44);
      ctx.lineTo(x - s * 0.26, y + s * 0.04);
      ctx.lineTo(x + s * 0.02, y + s * 0.04);
      ctx.lineTo(x - s * 0.06, y + s * 0.44);
      ctx.lineTo(x + s * 0.28, y - s * 0.06);
      ctx.lineTo(x - s * 0.00, y - s * 0.06);
      ctx.closePath();
      ctx.stroke();
    } else if (k === 3) {
      /* 電池 */
      roundRectPath(x - s * 0.44, y - s * 0.20, s * 0.72, s * 0.40, s * 0.08);
      ctx.stroke();
      ctx.beginPath();
      roundRectPath(x + s * 0.32, y - s * 0.08, s * 0.10, s * 0.16, s * 0.04);
      ctx.stroke();
      ctx.beginPath();
      ctx.globalAlpha = alpha * 0.55;
      roundRectPath(x - s * 0.36, y - s * 0.12, s * 0.30, s * 0.24, s * 0.03);
      ctx.fill();
      ctx.globalAlpha = alpha;
    } else if (k === 4) {
      /* カプセル（薬） */
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(-Math.PI / 4);
      roundRectPath(-s * 0.44, -s * 0.18, s * 0.88, s * 0.36, s * 0.18);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.18);
      ctx.lineTo(0, s * 0.18);
      ctx.stroke();
      ctx.restore();
    } else if (k === 5) {
      /* 人と点（感染症） */
      ctx.moveTo(x + s * 0.12, y);
      ctx.arc(x, y, s * 0.12, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y - s * 0.26, s * 0.10, 0, Math.PI * 2);
      ctx.moveTo(x - s * 0.22, y + s * 0.40);
      ctx.quadraticCurveTo(x - s * 0.22, y + s * 0.06, x, y + s * 0.06);
      ctx.quadraticCurveTo(x + s * 0.22, y + s * 0.06, x + s * 0.22, y + s * 0.40);
      ctx.moveTo(x + s * 0.30, y - s * 0.30);
      ctx.lineTo(x + s * 0.44, y - s * 0.22);
      ctx.moveTo(x + s * 0.30, y - s * 0.30);
      ctx.lineTo(x + s * 0.24, y - s * 0.44);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x - s * 0.02, y - s * 0.24, s * 0.035, 0, Math.PI * 2);
      ctx.fill();
    } else if (k === 6) {
      /* 人3つ（人口） */
      var px3 = [-s * 0.28, 0, s * 0.28];
      for (var q = 0; q < 3; q++) {
        var hx = x + px3[q];
        ctx.moveTo(hx + s * 0.075, y - s * 0.14);
        ctx.arc(hx, y - s * 0.14, s * 0.075, 0, Math.PI * 2);
      }
      ctx.stroke();
      ctx.beginPath();
      for (var q2 = 0; q2 < 3; q2++) {
        var hx2 = x + px3[q2];
        ctx.moveTo(hx2 - s * 0.14, y + s * 0.40);
        ctx.quadraticCurveTo(hx2 - s * 0.14, y + s * 0.12, hx2, y + s * 0.12);
        ctx.quadraticCurveTo(hx2 + s * 0.14, y + s * 0.12, hx2 + s * 0.14, y + s * 0.40);
      }
      ctx.stroke();
    } else if (k === 7) {
      /* 温度計 */
      roundRectPath(x - s * 0.09, y - s * 0.44, s * 0.18, s * 0.64, s * 0.09);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y + s * 0.30, s * 0.15, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + s * 0.14, y - s * 0.28);
      ctx.lineTo(x + s * 0.28, y - s * 0.28);
      ctx.moveTo(x + s * 0.14, y - s * 0.10);
      ctx.lineTo(x + s * 0.26, y - s * 0.10);
      ctx.moveTo(x + s * 0.14, y + s * 0.08);
      ctx.lineTo(x + s * 0.28, y + s * 0.08);
      ctx.stroke();
    } else if (k === 8) {
      /* 波（海面） */
      ctx.moveTo(x - s * 0.46, y - s * 0.10);
      ctx.bezierCurveTo(x - s * 0.24, y - s * 0.32, x - s * 0.06, y + s * 0.12, x + s * 0.10, y - s * 0.10);
      ctx.bezierCurveTo(x + s * 0.26, y - s * 0.32, x + s * 0.38, y + s * 0.10, x + s * 0.46, y - s * 0.02);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - s * 0.46, y + s * 0.30);
      ctx.bezierCurveTo(x - s * 0.24, y + s * 0.08, x - s * 0.06, y + s * 0.48, x + s * 0.10, y + s * 0.30);
      ctx.bezierCurveTo(x + s * 0.26, y + s * 0.08, x + s * 0.38, y + s * 0.44, x + s * 0.46, y + s * 0.34);
      ctx.stroke();
    } else if (k === 9 || k === 10) {
      /* 円と $ / % */
      ctx.arc(x, y, s * 0.40, 0, Math.PI * 2);
      ctx.stroke();
      text(k === 9 ? '$' : '%', x, y + s * 0.02, {
        size: Math.max(8, s * 0.56), color: color, alpha: alpha,
        weight: 700, family: MATH_FONT
      });
    } else if (k === 11) {
      /* 円と上矢印（利益） */
      ctx.arc(x, y, s * 0.40, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x, y + s * 0.20);
      ctx.lineTo(x, y - s * 0.18);
      ctx.moveTo(x - s * 0.12, y - s * 0.06);
      ctx.lineTo(x, y - s * 0.20);
      ctx.lineTo(x + s * 0.12, y - s * 0.06);
      ctx.stroke();
    } else if (k === 12) {
      /* 箱（在庫） */
      roundRectPath(x - s * 0.38, y - s * 0.14, s * 0.62, s * 0.46, s * 0.04);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - s * 0.38, y - s * 0.14);
      ctx.lineTo(x - s * 0.22, y - s * 0.34);
      ctx.lineTo(x + s * 0.42, y - s * 0.34);
      ctx.lineTo(x + s * 0.24, y - s * 0.14);
      ctx.moveTo(x + s * 0.24, y - s * 0.14);
      ctx.lineTo(x + s * 0.24, y + s * 0.32);
      ctx.stroke();
    } else if (k === 13) {
      /* かご（需要） */
      ctx.moveTo(x - s * 0.38, y - s * 0.06);
      ctx.lineTo(x - s * 0.26, y + s * 0.38);
      ctx.lineTo(x + s * 0.26, y + s * 0.38);
      ctx.lineTo(x + s * 0.38, y - s * 0.06);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y - s * 0.06, s * 0.18, Math.PI, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - s * 0.16, y + s * 0.08);
      ctx.lineTo(x - s * 0.12, y + s * 0.30);
      ctx.moveTo(x + s * 0.02, y + s * 0.08);
      ctx.lineTo(x + s * 0.02, y + s * 0.30);
      ctx.stroke();
    } else if (k === 14) {
      /* 額縁と曲線（輪郭） */
      roundRectPath(x - s * 0.42, y - s * 0.34, s * 0.84, s * 0.68, s * 0.04);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - s * 0.28, y + s * 0.16);
      ctx.bezierCurveTo(x - s * 0.10, y - s * 0.30, x + s * 0.08, y + s * 0.24, x + s * 0.28, y - s * 0.18);
      ctx.stroke();
    } else if (k === 15) {
      /* スピーカー（音） */
      ctx.moveTo(x - s * 0.40, y - s * 0.12);
      ctx.lineTo(x - s * 0.18, y - s * 0.12);
      ctx.lineTo(x + s * 0.02, y - s * 0.38);
      ctx.lineTo(x + s * 0.02, y + s * 0.38);
      ctx.lineTo(x - s * 0.18, y + s * 0.12);
      ctx.lineTo(x - s * 0.40, y + s * 0.12);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x + s * 0.02, y, s * 0.16, -Math.PI / 3, Math.PI / 3);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x + s * 0.02, y, s * 0.30, -Math.PI / 3, Math.PI / 3);
      ctx.stroke();
    } else if (k === 16) {
      /* 炎（熱） */
      ctx.moveTo(x, y - s * 0.44);
      ctx.bezierCurveTo(x + s * 0.30, y - s * 0.16, x + s * 0.30, y + s * 0.10, x + s * 0.20, y + s * 0.26);
      ctx.bezierCurveTo(x + s * 0.12, y + s * 0.40, x - s * 0.12, y + s * 0.40, x - s * 0.20, y + s * 0.26);
      ctx.bezierCurveTo(x - s * 0.32, y + s * 0.06, x - s * 0.14, y - s * 0.12, x - s * 0.06, y - s * 0.26);
      ctx.bezierCurveTo(x - s * 0.06, y - s * 0.06, x + s * 0.04, y + s * 0.02, x + s * 0.06, y - s * 0.14);
      ctx.bezierCurveTo(x + s * 0.10, y - s * 0.28, x + s * 0.02, y - s * 0.34, x, y - s * 0.44);
      ctx.closePath();
      ctx.stroke();
    } else if (k === 17) {
      /* アーム（ロボット） */
      ctx.moveTo(x - s * 0.42, y + s * 0.36);
      ctx.lineTo(x + s * 0.10, y + s * 0.36);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - s * 0.14, y + s * 0.36);
      ctx.lineTo(x - s * 0.02, y - s * 0.04);
      ctx.lineTo(x + s * 0.24, y - s * 0.28);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + s * 0.24, y - s * 0.28);
      ctx.lineTo(x + s * 0.42, y - s * 0.20);
      ctx.moveTo(x + s * 0.24, y - s * 0.28);
      ctx.lineTo(x + s * 0.38, y - s * 0.42);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x - s * 0.02, y - s * 0.04, s * 0.05, 0, Math.PI * 2);
      ctx.fill();
    } else if (k === 18) {
      /* プロペラ（ドローン） */
      ctx.moveTo(x - s * 0.40, y - s * 0.20);
      ctx.lineTo(x + s * 0.40, y - s * 0.20);
      ctx.moveTo(x - s * 0.40, y + s * 0.06);
      ctx.lineTo(x + s * 0.40, y + s * 0.06);
      ctx.moveTo(x, y + s * 0.30);
      ctx.lineTo(x, y - s * 0.20);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y + s * 0.30, s * 0.07, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - s * 0.30, y - s * 0.20);
      ctx.lineTo(x - s * 0.30, y - s * 0.34);
      ctx.moveTo(x + s * 0.30, y - s * 0.20);
      ctx.lineTo(x + s * 0.30, y - s * 0.34);
      ctx.stroke();
    } else if (k === 19) {
      /* 車と波（自動運転） */
      roundRectPath(x - s * 0.40, y - s * 0.10, s * 0.80, s * 0.28, s * 0.09);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - s * 0.24, y - s * 0.10);
      ctx.lineTo(x - s * 0.12, y - s * 0.28);
      ctx.lineTo(x + s * 0.14, y - s * 0.28);
      ctx.lineTo(x + s * 0.24, y - s * 0.10);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x - s * 0.20, y + s * 0.22, s * 0.08, 0, Math.PI * 2);
      ctx.moveTo(x + s * 0.28, y + s * 0.22);
      ctx.arc(x + s * 0.20, y + s * 0.22, s * 0.08, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - s * 0.46, y + s * 0.42);
      ctx.bezierCurveTo(x - s * 0.28, y + s * 0.28, x - s * 0.10, y + s * 0.52, x + s * 0.08, y + s * 0.40);
      ctx.bezierCurveTo(x + s * 0.22, y + s * 0.30, x + s * 0.34, y + s * 0.46, x + s * 0.46, y + s * 0.42);
      ctx.stroke();
    } else if (k === 20) {
      /* 地震計 */
      ctx.moveTo(x - s * 0.46, y + s * 0.22);
      ctx.lineTo(x + s * 0.46, y + s * 0.22);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - s * 0.46, y + s * 0.22);
      ctx.lineTo(x - s * 0.28, y + s * 0.22);
      ctx.lineTo(x - s * 0.18, y - s * 0.24);
      ctx.lineTo(x - s * 0.06, y + s * 0.36);
      ctx.lineTo(x + s * 0.06, y - s * 0.34);
      ctx.lineTo(x + s * 0.18, y + s * 0.22);
      ctx.lineTo(x + s * 0.46, y + s * 0.22);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x + s * 0.06, y - s * 0.34, s * 0.05, 0, Math.PI * 2);
      ctx.fill();
    } else if (k === 21) {
      /* しずく（水位） */
      ctx.moveTo(x, y - s * 0.44);
      ctx.bezierCurveTo(x + s * 0.30, y - s * 0.04, x + s * 0.26, y + s * 0.20, x, y + s * 0.20);
      ctx.bezierCurveTo(x - s * 0.26, y + s * 0.20, x - s * 0.30, y - s * 0.04, x, y - s * 0.44);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - s * 0.42, y + s * 0.38);
      ctx.bezierCurveTo(x - s * 0.24, y + s * 0.26, x - s * 0.10, y + s * 0.46, x + s * 0.06, y + s * 0.36);
      ctx.bezierCurveTo(x + s * 0.22, y + s * 0.26, x + s * 0.32, y + s * 0.42, x + s * 0.42, y + s * 0.38);
      ctx.stroke();
    } else if (k === 22) {
      /* 芽（植物） */
      ctx.moveTo(x - s * 0.42, y + s * 0.40);
      ctx.lineTo(x + s * 0.42, y + s * 0.40);
      ctx.moveTo(x, y + s * 0.40);
      ctx.lineTo(x, y - s * 0.14);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x, y - s * 0.06);
      ctx.bezierCurveTo(x - s * 0.34, y - s * 0.06, x - s * 0.34, y - s * 0.40, x - s * 0.04, y - s * 0.26);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x, y - s * 0.14);
      ctx.bezierCurveTo(x + s * 0.30, y - s * 0.20, x + s * 0.34, y - s * 0.44, x + s * 0.04, y - s * 0.32);
      ctx.stroke();
    } else {
      /* 画面と指（スクロール） */
      roundRectPath(x - s * 0.38, y - s * 0.42, s * 0.76, s * 0.84, s * 0.07);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - s * 0.26, y - s * 0.22);
      ctx.lineTo(x + s * 0.26, y - s * 0.22);
      ctx.moveTo(x - s * 0.26, y - s * 0.06);
      ctx.lineTo(x + s * 0.10, y - s * 0.06);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + s * 0.12, y + s * 0.42);
      ctx.lineTo(x + s * 0.12, y + s * 0.06);
      ctx.moveTo(x + s * 0.02, y + s * 0.16);
      ctx.lineTo(x + s * 0.12, y + s * 0.04);
      ctx.lineTo(x + s * 0.22, y + s * 0.16);
      ctx.stroke();
    }
    ctx.restore();
  }

  /* 型カード1枚の中身（色を変えて2回描き、朱→墨をクロスフェードさせる） */
  function s6CardBody(i, x, y, w, h, color, alpha) {
    if (alpha <= 0.01) return;
    var f = fx();
    var mobile = W < 560;
    if (mobile) {
      var si = Math.min(h * 0.56, w * 0.26);
      s6TypeGlyph(i, x + w * 0.06 + si / 2, y + h / 2, si, color, alpha);
      var tx = x + w * 0.06 + si + w * 0.05;
      var tw = Math.max(20, w - (tx - x) - w * 0.03);
      text(S6_TYPE_TITLE[i], tx, y + h * 0.37, {
        size: Math.max(10, 10 * f), align: 'left', color: color, alpha: alpha, maxWidth: tw
      });
      text(S6_TYPE_EX[i], tx, y + h * 0.72, {
        size: Math.max(10, 9.4 * f), align: 'left', color: color, alpha: alpha * 0.88, maxWidth: tw
      });
    } else {
      var si2 = Math.min(w * 0.32, h * 0.30);
      s6TypeGlyph(i, x + w / 2, y + h * 0.29, si2, color, alpha);
      text(S6_TYPE_TITLE[i], x + w / 2, y + h * 0.62, {
        size: Math.max(11, 12.2 * f), color: color, alpha: alpha, maxWidth: w * 0.92
      });
      text(S6_TYPE_EX[i], x + w / 2, y + h * 0.83, {
        size: Math.max(10, 10.4 * f), color: color, alpha: alpha * 0.86, maxWidth: w * 0.92
      });
    }
  }

  /* 5つの型カード（デスクトップは横1列、W<560 は2列3行） */
  function drawS6Cards(a) {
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
    var x0 = (W - areaW) / 2;
    var y0 = H * (mobile ? 0.12 : 0.22);
    var i;

    if (!mobile) {
      text('微分の使い方 5つ', W / 2, H * 0.10, {
        size: Math.max(11, 12 * f), color: C.ink, alpha: a * 0.62, weight: 700
      });
    }

    for (i = 0; i < 5; i++) {
      var cx = x0 + (i % cols) * (cardW + gapX);
      var cy = y0 + Math.floor(i / cols) * (cardH + gapY);
      var on = S.s6TypeOn[i] || 0;
      var lit = (on > 0) ? (S.s6TypeLit[i] == null ? 0 : S.s6TypeLit[i]) : 0;

      /* 乳白の座布団 */
      ctx.save();
      ctx.globalAlpha = a * (0.34 + 0.66 * on);
      ctx.fillStyle = '#FBF9F2';
      roundRectPath(cx, cy, cardW, cardH, Math.min(8, cardH * 0.16));
      ctx.fill();
      ctx.strokeStyle = (on > 0 && lit > 0.25) ? 'rgba(217,78,65,.5)' : 'rgba(34,34,34,.13)';
      ctx.lineWidth = Math.max(1, 1.05 * f);
      ctx.stroke();
      ctx.restore();

      if (on < 0.999) s6CardBody(i, cx, cy, cardW, cardH, C.light, a * 0.40 * (1 - on));
      if (on > 0.001) {
        if (lit > 0.02) s6CardBody(i, cx, cy, cardW, cardH, C.verm, a * on * lit);
        if (lit < 0.98) s6CardBody(i, cx, cy, cardW, cardH, C.ink, a * on * (1 - lit));
      }
    }
  }

  /* 24の事例グリッド（デスクトップ6列4行、W<560 は4列6行）
     グリッドの上に「何でも」の見出しを置き、そのぶん下げて縮める */
  function drawS6Grid(a) {
    if (a <= 0.01) return;
    var f = fx();
    var mobile = W < 560;
    var cols = mobile ? 4 : 6, rows = mobile ? 6 : 4;

    /* 見出し：墨色・10px以上。320px では2行に折り返す */
    var hfs = fsTitle();
    var hLines = (W < 350)
      ? ['数が連続的に、滑らかに', '変化するものなら、何でも。']
      : ['数が連続的に、滑らかに変化するものなら、何でも。'];
    var hLH = hfs * 1.45;
    var headTop = H * 0.045;
    for (var hv = 0; hv < hLines.length; hv++) {
      text(hLines[hv], W / 2, headTop + hLH * (hv + 0.5), {
        size: hfs, weight: 700, color: C.ink, alpha: a, maxWidth: W * 0.92
      });
    }
    var headH = hLH * hLines.length;

    var gx0 = W * 0.05;
    var gy0 = headTop + headH + Math.max(2, H * 0.014);
    var cw = (W * 0.90) / cols;
    var ch = Math.max(1, (H * 0.94 - gy0) / rows);
    for (var i = 0; i < 24; i++) {
      var ap = S.s6Ex[i] || 0;
      if (ap <= 0.01) continue;
      var lit = S.s6ExLit[i] == null ? 0 : S.s6ExLit[i];
      var cx = gx0 + (i % cols) * cw;
      var cy = gy0 + Math.floor(i / cols) * ch;
      var alpha = a * ap;
      if (mobile) {
        var lsz = 10;
        ctx.save();
        ctx.font = '600 ' + lsz + 'px ' + FONT;
        var lw = Math.min(ctx.measureText(S6_EX_LABELS[i]).width, cw - ch * 0.66 - 10);
        ctx.restore();
        var iconS = Math.min(ch * 0.66, 15);
        var gw = iconS + 5 + lw;
        var sx = cx + (cw - gw) / 2;
        var icy = cy + ch / 2;
        var tx = sx + iconS + 5;
        if (lit > 0.02) s6ExGlyph(i, sx + iconS / 2, icy, iconS, C.verm, alpha * lit);
        if (lit < 0.98) s6ExGlyph(i, sx + iconS / 2, icy, iconS, C.ink, alpha * (1 - lit));
        if (lit > 0.02) text(S6_EX_LABELS[i], tx, icy + 0.5, { size: lsz, align: 'left', color: C.verm, alpha: alpha * lit, maxWidth: lw });
        if (lit < 0.98) text(S6_EX_LABELS[i], tx, icy + 0.5, { size: lsz, align: 'left', color: C.ink, alpha: alpha * (1 - lit), maxWidth: lw });
      } else {
        var iconS2 = Math.min(cw * 0.30, ch * 0.32);
        var icy2 = cy + ch * 0.36;
        var lsz2 = Math.max(11, 11.6 * f);
        if (lit > 0.02) s6ExGlyph(i, cx + cw / 2, icy2, iconS2, C.verm, alpha * lit);
        if (lit < 0.98) s6ExGlyph(i, cx + cw / 2, icy2, iconS2, C.ink, alpha * (1 - lit));
        if (lit > 0.02) text(S6_EX_LABELS[i], cx + cw / 2, cy + ch * 0.72, { size: lsz2, color: C.verm, alpha: alpha * lit, maxWidth: cw * 0.9 });
        if (lit < 0.98) text(S6_EX_LABELS[i], cx + cw / 2, cy + ch * 0.72, { size: lsz2, color: C.ink, alpha: alpha * (1 - lit), maxWidth: cw * 0.9 });
      }
    }
  }

  /* 画面を横切る緩やかな曲線（u = 0..1）。右端の接線はここから伸ばす */
  function s6Pt(u) {
    return [lerp(W * 0.07, W * 0.82, u), H * 0.655 - H * 0.10 * u - H * 0.12 * u * u];
  }
  function s6SlopePx() {
    var dx = W * 0.75;
    var dy = -H * 0.22;
    return dy / (dx || 1);
  }

  /* 6つの小さな線画アイコン（0:車 1:接線 2:ジャンプ 3:山 4:谷 5:ロケット） */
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

  function drawScene6(a) {
    if (a <= 0.01) return;
    var baseA = (S.s6BaseA == null ? 1 : S.s6BaseA);
    if (baseA > 0.01) drawScene6Base(a * baseA);
    if (S.s6KindsA > 0.01) drawS6Cards(a * S.s6KindsA);
    if (S.s6GridA > 0.01) drawS6Grid(a * S.s6GridA);
  }

  /* 既存の絵：曲線・6つの点・未来へ伸びる接線 */
  function drawScene6Base(a) {
    var f = fx();
    var fs = fsNote();
    var i;

    /* 曲線 */
    var pts = [], N = 80;
    for (i = 0; i <= N; i++) pts.push(s6Pt(i / N));
    inkPts(pts, { color: C.ink, width: Math.max(1.8, 2.2 * f), jitter: 0.16, seed: 271, alpha: a });

    /* 6つの点：乳白の座布団に線画。順に朱へ点灯し、点いた後は墨で残す */
    var rad = clamp(H * 0.062, 9.5, 22);
    for (i = 0; i < 6; i++) {
      var u = 0.14 + i * 0.148;
      var p = s6Pt(u);
      var lit = S.s6Dot[i] || 0;
      var cur = (S.s6Cur === i);
      var col = cur ? C.verm : (lit > 0.02 ? C.ink : C.light);
      var ia = cur ? 1 : (lit > 0.02 ? 1 : 0.55);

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
      s6Icon(i, p[0], p[1], rad * 0.70, col, a * ia);
    }

    /* 右端から接線（朱）を伸ばし、先端に矢印と注記 */
    if (S.s6Tan > 0.01) {
      var e = s6Pt(1);
      var m = s6SlopePx();
      var vl = Math.sqrt(1 + m * m) || 1;
      var L = S.s6Tan * W * 0.13;
      var tx = e[0] + L / vl, ty = e[1] + m * L / vl;
      lineWithArrow(e[0], e[1], tx, ty, C.verm, Math.max(1.6, 1.9 * f), a);
      text('この先を読む', clamp(tx, W * 0.55, W * 0.98), clamp(ty - fs * 1.6, H * 0.10, H * 0.92),
        { size: fsValue(), color: C.verm, alpha: a * S.s6Tan, align: 'right', maxWidth: W * 0.4 });
    }
  }

  /* シーン6の解説ステップを開くときの初期化 */
  function enterScene6() {
    S.carAT = 0; S.graphAT = 0; S.meterAT = 0; S.parAT = 0;
    S.secAT = 0; S.limitAT = 0; S.pAT = 0; S.qAT = 0;
    S.s3AT = 0; S.s4AT = 0;
    S.s5AT = 0; S.s5VT = 0; S.s5RT = 0;
    S.s6AT = 1;
    for (var i = 0; i < 6; i++) S.s6Dot[i] = 0;
    S.s6Cur = -1; S.s6Tan = 0;
    /* 曲線＋点の絵から始め、型カード・事例グリッドは消しておく */
    S.s6BaseA = 1; S.s6KindsA = 0; S.s6GridA = 0;
    for (var k = 0; k < 5; k++) { S.s6TypeOn[k] = 0; S.s6TypeLit[k] = 1; }
    s6ManyClear();
  }

  /* シーン6以外へ移るとき、絵と状態をすべて消す */
  function resetScene6() {
    S.s6A = 0; S.s6AT = 0;
    for (var i = 0; i < 6; i++) S.s6Dot[i] = 0;
    S.s6Cur = -1; S.s6Tan = 0;
    S.s6BaseA = 1; S.s6KindsA = 0; S.s6GridA = 0;
    for (var k = 0; k < 5; k++) { S.s6TypeOn[k] = 0; S.s6TypeLit[k] = 1; }
    s6ManyClear();
  }

  function drawDiffFrame() {
    if (S.carA > 0.01) drawCarScene(S.carA);
    if (S.graphA > 0.01) drawGraph1(S.graphA);
    if (S.parA > 0.01) drawScene2(S.parA);
    if (S.s3A > 0.01) drawScene3(S.s3A);
    if (S.s4A > 0.01) drawScene4(S.s4A);
    if (S.s5A > 0.01) drawScene5(S.s5A);
    if (S.s6A > 0.01) drawScene6(S.s6A);

    /* メーターは車の場面とグラフの場面で同じ位置に置き、同じ走行としてつなぐ */
    var meterA = Math.max(S.carA, S.meterA);
    if (meterA > 0.01) {
      drawSpeedometer(W * 0.83, H * 0.42, Math.min(W * 0.13, H * 0.25), meterA, S.meterA > 0.5);
    }
  }

  function drawIntegFrame() {
    /* シーン1〜6はすべて本描画 */
    if (S.iScene === 1) i1DrawScene(S.i1A);
    else if (S.iScene === 2) i2DrawScene(S.i2A);
    else if (S.iScene === 3) i3DrawScene(S.i3A);
    else if (S.iScene === 4) i4DrawScene(S.i4A);
    else if (S.iScene === 5) i5DrawScene(S.i5A);
    else if (S.iScene === 6) i6DrawScene(S.i6A);
  }

  function enterInteg(n) {
    S.iScene = n;
    S.iPh = 0;
    S.i1AT = (n === 1) ? 1 : 0;
    S.i2AT = (n === 2) ? 1 : 0;
    S.i3AT = (n === 3) ? 1 : 0;
    S.i4AT = (n === 4) ? 1 : 0;
    S.i5AT = (n === 5) ? 1 : 0;
    S.i6AT = (n === 6) ? 1 : 0;
  }

  function tickInteg(n, p) {
    enterInteg(n);
    S.iPh = p;
  }

  /* ================================================================== */
  /* 二次関数（単元3）                                                     */
  /*   Scene 1・2 は本描画。Scene 3〜6 は「準備中」の仮描画               */
  /*   （次ラウンドで本描画に差し替える）。数値は下の定数だけを単一ソース  */
  /*   にして、描画側はそこから計算する。                                 */
  /* ================================================================== */
  /* Scene 1：水平投射 x=10t, y=H0-4.9t²（t∈[0,3]）と制動距離 d=0.01v² */
  var Q1_VX = 10, Q1_G = 9.8, Q1_T = 3;
  var Q1_H0 = 0.5 * Q1_G * Q1_T * Q1_T;      /* 44.1m（t=3 で y=0） */
  var Q1_XMAX = Q1_VX * Q1_T;                /* 30m */
  var Q1_D0 = 0.01;                          /* 乾燥路面の係数 */
  var Q1_DRY30 = Q1_D0 * 30 * 30;            /* 9m */
  var Q1_DRY60 = Q1_D0 * 60 * 60;            /* 36m */
  var Q1_WET = 0.015;                        /* 雨の日は係数が大きい */
  var Q1_WET60 = Q1_WET * 60 * 60;           /* 54m */

  function q1Y(t) { return Q1_H0 - 0.5 * Q1_G * t * t; }
  function q1X(t) { return Q1_VX * t; }
  function q1Brake(v, k) { return (k == null ? Q1_D0 : k) * v * v; }

  /* Scene 2：y=a(x-3)²+q、q=1.5-9a、リング(5,3.0) */
  var Q2_P = 3, Q2_RING_X = 5, Q2_RING_Y = 3.0, Q2_START_Y = 1.5;
  var Q2_A_MIN = -0.50, Q2_A_MAX = -0.10, Q2_A_START = -0.18;
  var Q2_TOL = 0.12;

  function q2Q(a) { return Q2_START_Y - a * Q2_P * Q2_P; }   /* q = 1.5 - 9a */
  function q2Y5(a) { return Q2_START_Y - 5 * a; }           /* y(5) = 1.5 - 5a */
  function q2Goal(a) { return Math.abs(q2Y5(a) - Q2_RING_Y) <= Q2_TOL; }

  /* ================================================================== */
  /* 二次関数（単元3）Scene 3〜5 の数値モデル（3_ai.md §2.3〜2.5）        */
  /*   描画・体験・読み上げは、すべてこの定数と関数から値を出す           */
  /* ================================================================== */
  /* Scene 3：壁ぎわに長さ20mの柵。縦 x（2本）・横 w=20-2x、
     S(x)=x(20-2x)=-2(x-5)²+50（x∈[1,9]、頂点 (5,50)） */
  var Q3_L = 20, Q3_XMIN = 1, Q3_XMAX = 9, Q3_VX = 5, Q3_TOP = 50;
  var Q3_WMAX = 18, Q3_HMAX = 9;         /* 作図で確保する最大の横・縦（w と x） */
  function q3S(x) { return x * (Q3_L - 2 * x); }
  function q3W(x) { return Q3_L - 2 * x; }

  /* Scene 4：鏡面 y=x²/4（焦点距離1）、焦点 F=(0,1)、x0∈[-2.2,2.2] */
  var Q4_RIM = 2.4, Q4_X0MIN = -2.2, Q4_X0MAX = 2.2, Q4_FY = 1;
  function q4Mirror(x) { return x * x / 4; }
  function q4Slope(x) { return x / 2; }

  /* Scene 5：初速 v0=20m/s・g=9.8 の3本の弾道と、最小二乗の5点＋外れ値 */
  var Q5_V0 = 20, Q5_G = 9.8;
  var Q5_ANG = [30, 45, 60];
  var Q5_PTS = [[1, 2], [2, 3], [3, 5], [4, 4], [5, 6]];
  var Q5_OUT = [6, 10];
  function q5Y(th, x) {
    var r = th * Math.PI / 180, c = Math.cos(r);
    return x * Math.tan(r) - Q5_G * x * x / (2 * Q5_V0 * Q5_V0 * c * c);
  }
  function q5Range(th) { return Q5_V0 * Q5_V0 * Math.sin(2 * th * Math.PI / 180) / Q5_G; }
  function q5KBest(pts) {
    var sx2 = 0, sxy = 0, i;
    for (i = 0; i < pts.length; i++) { sx2 += pts[i][0] * pts[i][0]; sxy += pts[i][0] * pts[i][1]; }
    return sx2 > 0 ? sxy / sx2 : 0;
  }
  function q5E(pts, k) {
    var e = 0, i, d;
    for (i = 0; i < pts.length; i++) { d = pts[i][1] - k * pts[i][0]; e += d * d; }
    return e;
  }
  /* n>5 のときだけ外れ値を足した点列（最小二乗の比較用） */
  function q5Pts(n) { return n > 5 ? Q5_PTS.concat([Q5_OUT]) : Q5_PTS; }

  /* --- 状態のリセット ------------------------------------------------- */
  function resetQ3State() {
    S.q3Step = 0; S.q3Ms = 0; S.q3FenceX = Q3_VX;
    S.q3PlanA = 0; S.q3DimA = 0; S.q3AreaA = 0;
    S.q3Curve = 0; S.q3ApexA = 0; S.q3MaxA = 0;
    S.q3ArchA = 0; S.q3BridgeA = 0; S.q3LoadA = 0;
    S.q3HatchA = 1; S.q3UserX = Q3_VX;
    /* q3-expand（頂点がわかる形への3行変形）の1行ずつの表示 */
    S.q3EqA = [0, 0, 0];
  }
  function resetQ4State() {
    S.q4Step = 0; S.q4Ms = 0; S.q4DishA = 1; S.q4ParA = 0; S.q4FocusA = 0;
    S.q4RayA = 0; S.q4GuideA = 0; S.q4NoteA = 0; S.q4BulbA = 0; S.q4BeamA = 0;
    S.q4UserX = 1.2;
    for (var i4 = 0; i4 < 5; i4++) S.q4RayP[i4] = 0;
  }
  function resetQ5State() {
    S.q5Step = 0; S.q5Ms = 0; S.q5LblA = 0; S.q5ScatterA = 0;
    S.q5LineK = 1; S.q5SqA = 0; S.q5ECurveA = 0; S.q5BestA = 0; S.q5KNow = 1.25;
    S.q5OutA = 0; S.q5PullA = 0; S.q5NoteA = 0;
    for (var i5 = 0; i5 < 3; i5++) S.q5R[i5] = 0;
  }
  /* Scene 6 は汎用エンジン（s6gReset）で初期の見え方に戻す */
  function resetQ6Scene() {
    s6gReset(S.q6);
  }

  /* --- 状態のリセット ------------------------------------------------- */
  function resetQ1State() {
    S.q1Step = 0; S.q1Ms = 0; S.q1T = 0; S.q1Reveal = 0;
    S.q1Arrows = 0; S.q1Axis = 0; S.q1Apex = 0;
    S.q1Bar1 = 0; S.q1Bar2 = 0; S.q1Note = 0;
  }
  function resetQ2State() {
    S.q2Step = 0; S.q2Ms = 0; S.q2Reveal = 0;
    S.q2Coef = 2; S.q2VertP = 0; S.q2VertQ = 0;
    S.q2UserA = Q2_A_START;
  }
  /* 他単元へ移るとき・シークの作り直しで、二次関数の絵と状態を残さない */
  function resetQuadScenes() {
    S.q1A = 0; S.q1AT = 0; S.q2A = 0; S.q2AT = 0;
    S.q3A = 0; S.q3AT = 0; S.q4A = 0; S.q4AT = 0;
    S.q5A = 0; S.q5AT = 0; S.q6A = 0; S.q6AT = 0;
    resetQ1State();
    resetQ2State();
    resetQ3State();
    resetQ4State();
    resetQ5State();
    resetQ6Scene();
  }

  /* 該当シーンのアルファだけを立てる */
  function qEnter(n) {
    S.q1AT = (n === 1) ? 1 : 0;
    S.q2AT = (n === 2) ? 1 : 0;
    S.q3AT = (n === 3) ? 1 : 0;
    S.q4AT = (n === 4) ? 1 : 0;
    S.q5AT = (n === 5) ? 1 : 0;
    S.q6AT = (n === 6) ? 1 : 0;
  }

  /* --- Scene 1 の enter / tick（ステップ内msから決定論的に決める） ---- */
  function q1Enter(step) {
    qEnter(1);
    resetQ1State();
    resetQ2State();
    S.q1Step = step;
  }
  function q1Tick(step, ms) {
    ms = ms == null ? 0 : ms;
    S.q1Step = step;
    S.q1Ms = ms;
    if (step === 0) {
      /* 投げ出し → 着地 */
      S.q1T = Q1_T * easeOutCubic(clamp((ms - 500) / 3800, 0, 1));
      S.q1Reveal = clamp((ms - 500) / 3800, 0, 1);
    } else if (step === 1) {
      /* 1:4:9 の縦矢印 */
      S.q1T = Q1_T;
      S.q1Reveal = 1;
      S.q1Arrows = clamp((ms - 900) / 2700, 0, 1);
    } else if (step === 2) {
      /* 放物線・対称軸・頂点 */
      S.q1T = Q1_T;
      S.q1Reveal = 1;
      S.q1Axis = clamp((ms - 900) / 1100, 0, 1);
      S.q1Apex = clamp((ms - 2200) / 900, 0, 1);
    } else if (step === 3) {
      S.q1Bar1 = clamp((ms - 800) / 1300, 0, 1);
      S.q1Bar2 = clamp((ms - 2500) / 1600, 0, 1);
      S.q1Note = clamp((ms - 4700) / 900, 0, 1);
    } else {
      S.q1Bar1 = clamp((ms - 700) / 1300, 0, 1);
      S.q1Bar2 = clamp((ms - 2100) / 1600, 0, 1);
      S.q1Note = clamp((ms - 4300) / 1000, 0, 1);
    }
  }

  /* --- Scene 2 の enter / tick --------------------------------------- */
  function q2CoeffAt(ms) {
    /* 2 →（1.2〜3.4秒）0.5 →（3.4〜5.4秒）-0.5 */
    var a = 2;
    var segs = [[1200, 3400, 2, 0.5], [3400, 5400, 0.5, -0.5]];
    for (var i = 0; i < segs.length; i++) {
      var s = segs[i];
      if (ms >= s[0]) {
        a = lerp(s[2], s[3], easeInOutCubic(clamp((ms - s[0]) / (s[1] - s[0]), 0, 1)));
      }
    }
    return a;
  }

  function q2Enter(step) {
    qEnter(2);
    resetQ1State();
    resetQ2State();
    S.q2Step = step;
  }
  function q2Tick(step, ms) {
    ms = ms == null ? 0 : ms;
    S.q2Step = step;
    S.q2Ms = ms;
    if (step === 0) {
      S.q2Reveal = clamp((ms - 500) / 3000, 0, 1);
    } else if (step === 1) {
      S.q2Reveal = 1;
      S.q2Coef = q2CoeffAt(ms);
    } else if (step === 2) {
      S.q2Reveal = 1;
      S.q2Coef = 1;
      var u = easeInOutCubic(clamp((ms - 1800) / 4800, 0, 1));
      S.q2VertP = 2 * u;
      S.q2VertQ = 3 * u;
    } else {
      /* 体験中も、待機に入るまで確定値で描く（待機中は tick が止まる） */
      S.q2Reveal = 1;
      S.q2Coef = Q2_A_START;
      S.q2VertP = Q2_P;
      S.q2VertQ = q2Q(S.q2UserA);
    }
  }

  /* --- Scene 3 の enter / tick --------------------------------------- */
  function q3Enter(step) {
    qEnter(3);
    resetQ1State();
    resetQ2State();
    resetQ3State();
    S.q3Step = step;
    if (step === 0) {
      S.q3FenceX = 1.4; S.q3PlanA = 1; S.q3DimA = 1; S.q3AreaA = 1;
    } else if (step === 1) {
      /* 式変形（頂点がわかる形へ3行で整理）：柵の図は出さず、式と放物線の概形を見せる */
      S.q3EqA = [0, 0, 0];
      S.q3FenceX = Q3_VX; S.q3PlanA = 0; S.q3DimA = 0; S.q3AreaA = 0;
      S.q3Curve = 1; S.q3ApexA = 1;
    } else if (step === 2) {
      S.q3FenceX = Q3_VX; S.q3PlanA = 1; S.q3DimA = 1; S.q3AreaA = 1;
      S.q3Curve = 0;
    } else if (step === 3) {
      S.q3FenceX = S.q3UserX; S.q3PlanA = 1; S.q3DimA = 1; S.q3AreaA = 1;
      S.q3Curve = 1; S.q3HatchA = 1; S.q3ApexA = 1;
    } else {
      S.q3FenceX = Q3_VX; S.q3PlanA = 1; S.q3Curve = 1; S.q3ApexA = 1;
      S.q3AreaA = 1; S.q3ArchA = 0; S.q3BridgeA = 0; S.q3LoadA = 0;
    }
  }
  function q3Tick(step, ms) {
    ms = ms == null ? 0 : ms;
    S.q3Step = step;
    S.q3Ms = ms;
    if (!S.q3EqA) S.q3EqA = [0, 0, 0];
    S.q3PlanA = clamp(ms / 500, 0, 1);
    S.q3DimA = clamp((ms - 300) / 600, 0, 1);
    if (step === 0) {
      /* 縦が極端に短い形と長い形を交互に見せる（2往復） */
      var u = clamp((ms - 500) / 7800, 0, 1);
      S.q3FenceX = lerp(1.4, 8.6, 0.5 - 0.5 * Math.cos(u * Math.PI * 4));
      S.q3AreaA = clamp((ms - 700) / 700, 0, 1);
    } else if (step === 1) {
      /* 平方完成の1行ずつ（音声に合わせた時刻で出す） */
      S.q3FenceX = Q3_VX;
      S.q3PlanA = 0; S.q3DimA = 0; S.q3AreaA = 0;
      S.q3Curve = 1; S.q3ApexA = 1;
      for (var ei = 0; ei < Q3_EQ_T.length; ei++) {
        S.q3EqA[ei] = clamp((ms - Q3_EQ_T[ei]) / 420, 0, 1);
      }
    } else if (step === 2) {
      S.q3FenceX = Q3_VX;
      S.q3Curve = clamp((ms - 700) / 2600, 0, 1);
      S.q3ApexA = clamp((ms - 3900) / 700, 0, 1);
      S.q3MaxA = clamp((ms - 4700) / 700, 0, 1);
    } else if (step === 3) {
      S.q3FenceX = S.q3UserX;
      S.q3Curve = 1; S.q3HatchA = 1; S.q3AreaA = 1; S.q3ApexA = 1;
      S.q3MaxA = Math.abs(S.q3UserX - Q3_VX) <= 0.25 ? 1 : 0;
    } else {
      S.q3FenceX = Q3_VX;
      S.q3Curve = 1; S.q3ApexA = 1; S.q3AreaA = 1;
      S.q3ArchA = clamp((ms - 500) / 1500, 0, 1);
      S.q3BridgeA = clamp((ms - 2200) / 1500, 0, 1);
      S.q3LoadA = clamp((ms - 4200) / 1400, 0, 1);
    }
  }

  /* --- Scene 4 の enter / tick --------------------------------------- */
  function q4Enter(step) {
    qEnter(4);
    resetQ1State();
    resetQ2State();
    resetQ3State();
    resetQ4State();
    S.q4Step = step;
    if (step === 0) {
      S.q4DishA = 1; S.q4ParA = 0; S.q4FocusA = 0;
    } else if (step === 1) {
      S.q4DishA = 0; S.q4ParA = 1; S.q4FocusA = 1;
      S.q4NoteA = 0; S.q4GuideA = 0;
    } else if (step === 2) {
      S.q4DishA = 0; S.q4ParA = 1; S.q4FocusA = 1; S.q4GuideA = 1;
    } else {
      S.q4DishA = 0; S.q4ParA = 1; S.q4FocusA = 1;
      S.q4BulbA = 1; S.q4BeamA = 0; S.q4NoteA = 1;
    }
  }
  function q4Tick(step, ms) {
    ms = ms == null ? 0 : ms;
    S.q4Step = step;
    S.q4Ms = ms;
    var i;
    if (step === 0) {
      var u = easeInOutCubic(clamp((ms - 2200) / 2400, 0, 1));
      S.q4DishA = 1 - u;
      S.q4ParA = clamp((ms - 3800) / 1600, 0, 1);
      S.q4FocusA = clamp((ms - 5000) / 800, 0, 1);
      S.q4NoteA = clamp((ms - 5400) / 800, 0, 1);
    } else if (step === 1) {
      S.q4ParA = 1; S.q4FocusA = 1;
      S.q4RayA = clamp((ms - 700) / 500, 0, 1);
      for (i = 0; i < 5; i++) S.q4RayP[i] = clamp((ms - 700 - i * 800) / 1100, 0, 1);
      S.q4NoteA = 1;
      S.q4GuideA = clamp((ms - 4600) / 900, 0, 1);
    } else if (step === 2) {
      S.q4ParA = 1; S.q4FocusA = 1; S.q4GuideA = 1; S.q4NoteA = 1;
      S.q4DishA = 0;
      for (i = 0; i < 5; i++) S.q4RayP[i] = 1;
    } else {
      S.q4ParA = 1; S.q4FocusA = 1;
      S.q4BulbA = clamp(ms / 700, 0, 1);
      for (i = 0; i < 5; i++) S.q4RayP[i] = clamp((ms - 900 - i * 600) / 1400, 0, 1);
      S.q4BeamA = clamp((ms - 2400) / 1800, 0, 1);
      S.q4NoteA = 1;
    }
  }

  /* --- Scene 5 の enter / tick --------------------------------------- */
  function q5Enter(step) {
    qEnter(5);
    resetQ1State();
    resetQ2State();
    resetQ3State();
    resetQ4State();
    resetQ5State();
    S.q5Step = step;
    if (step === 0) {
      S.q5LblA = 0;
    } else if (step === 1) {
      S.q5LineK = 1.18; S.q5ScatterA = 1; S.q5ECurveA = 0;
    } else if (step === 2) {
      S.q5LineK = 0.80; S.q5ScatterA = 1; S.q5ECurveA = 0;
    } else {
      S.q5LineK = q5KBest(q5Pts(5)); S.q5ScatterA = 1; S.q5ECurveA = 1;
    }
  }
  function q5Tick(step, ms) {
    ms = ms == null ? 0 : ms;
    S.q5Step = step;
    S.q5Ms = ms;
    var i;
    if (step === 0) {
      for (i = 0; i < 3; i++) S.q5R[i] = clamp((ms - 600 - i * 2200) / 2400, 0, 1);
      S.q5LblA = clamp((ms - 6600) / 900, 0, 1);
    } else if (step === 1) {
      /* 前半は＋ズレ／−ズレの両方を直線の上下に示し、後半でズレの2乗の正方形と右の誤差1点を重ねる */
      var u1 = easeInOutCubic(clamp((ms - 800) / 6200, 0, 1));
      S.q5LineK = lerp(1.18, 1.25, u1);
      S.q5SqA = clamp((ms - 7800) / 2400, 0, 1);
      S.q5ECurveA = 0;
      S.q5KNow = S.q5LineK;
    } else if (step === 2) {
      /* 前半：傾きを 0.80→1.65 へ動かしながら右グラフの放物線を軌跡として描く
         後半：一番低い谷底の傾きへ戻って最良直線を確定させる */
      var kStart = 0.80, kEnd = 1.65, kBest = q5KBest(q5Pts(5));
      if (ms < 7400) {
        var uSw = easeInOutCubic(clamp((ms - 500) / 6500, 0, 1));
        S.q5LineK = lerp(kStart, kEnd, uSw);
        S.q5ECurveA = clamp((S.q5LineK - 0.75) / (1.75 - 0.75), 0, 1);
      } else {
        var uBk = easeInOutCubic(clamp((ms - 7400) / 2600, 0, 1));
        S.q5LineK = lerp(kEnd, kBest, uBk);
        S.q5ECurveA = 1;
      }
      S.q5SqA = 1; S.q5KNow = S.q5LineK;
      S.q5BestA = clamp((ms - 9400) / 900, 0, 1);
    } else {
      S.q5OutA = clamp((ms - 1800) / 900, 0, 1);
      var u3 = easeInOutCubic(clamp((ms - 3800) / 4400, 0, 1));
      S.q5LineK = lerp(q5KBest(q5Pts(5)), q5KBest(q5Pts(6)), u3);
      S.q5PullA = clamp((ms - 3400) / 1200, 0, 1);
      S.q5SqA = 1; S.q5ECurveA = 1; S.q5KNow = S.q5LineK;
      S.q5BestA = 1;
      S.q5NoteA = clamp((ms - 8600) / 1000, 0, 1);
    }
  }

  /* --- 共通の下ごしらえ ----------------------------------------------- */
  function qAxisSize() { return fsAxis(); }  function qNumSize() { return fsValue(); }

  /* 右下の再生ボタン（.stage-play は右下 8px・40〜46px 角）に図を重ねないよう、
     狭い画面では図の右端をボタンの手前まで寄せる */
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

  /* 曲線を枠の内側だけで「切れ目の無い区間」に分ける */
  function qCurveRuns(fn, xa, xb, X, Y, yMin, yMax, n) {
    var runs = [], cur = [];
    n = n || 80;
    for (var i = 0; i <= n; i++) {
      var x = xa + (xb - xa) * i / n;
      var y = fn(x);
      if (y >= yMin && y <= yMax) cur.push([X(x), Y(y)]);
      else {
        if (cur.length > 1) runs.push(cur);
        cur = [];
      }
    }
    if (cur.length > 1) runs.push(cur);
    return runs;
  }

  /* --- Scene 1：投射の枠（x:-6〜30m、y:0〜46m） ----------------------- */
  function q1Box() {
    var narrow = W < 620;
    if (narrow) return { narrow: true, x0: W * 0.155, x1: qSafeRight(W * 0.90), yT: H * 0.29, yB: H * 0.775 };
    return { narrow: false, x0: W * 0.135, x1: W * 0.86, yT: H * 0.255, yB: H * 0.80 };
  }
  var Q1_XMIN = -6, Q1_YTOP = 46;

  function q1Map(box) {
    return {
      X: function (x) { return box.x0 + (box.x1 - box.x0) * ((x - Q1_XMIN) / (Q1_XMAX - Q1_XMIN)); },
      Y: function (y) { return box.yB - (box.yB - box.yT) * clamp(y / Q1_YTOP, 0, 1.15); }
    };
  }

  function q1TrajectoryPts(m, n) {
    var pts = [], i, t;
    for (i = 0; i <= (n || 60); i++) {
      t = Q1_T * i / (n || 60);
      pts.push([m.X(q1X(t)), m.Y(q1Y(t))]);
    }
    return pts;
  }

  function q1Ground(box, a) {
    var f = fx();
    inkPts([[box.x0, box.yB], [box.x1, box.yB]],
      { color: C.ink, width: Math.max(1.3, 1.45 * f), jitter: 0.3, seed: 611, alpha: a });
    /* 地面の細かい刻み（3か所だけ・薄く） */
    for (var i = 1; i <= 3; i++) {
      var gx = box.x0 + (box.x1 - box.x0) * i / 4;
      inkPts([[gx, box.yB], [gx - 4, box.yB + 5]],
        { color: C.light, width: 1, jitter: 0.1, seed: 612 + i, alpha: a * 0.5 });
    }
  }

  /* q1-throw：ボールが左から投げ出され、点線の放物線軌跡を描く */
  function q1DrawThrow(a) {
    var box = q1Box(), m = q1Map(box);
    var as = qAxisSize(), num = qNumSize(), f = fx();
    q1Ground(box, a);

    var pts = q1TrajectoryPts(m, 60);
    /* 着地点までの薄い点線（これから通る道） */
    inkPts(pts, { color: C.light, width: 1.2, jitter: 0.2, seed: 613, alpha: a * 0.5, dash: [3, 5] });
    /* 通った所までを墨の破線で描く */
    var trail = partial(pts, S.q1Reveal);
    inkPts(trail, { color: C.ink, width: Math.max(1.5, 1.8 * f), jitter: 0.25, seed: 614, alpha: a, dash: [5, 4] });

    /* 投げ出しの台（発射点） */
    var sx = m.X(0), sy = m.Y(Q1_H0);
    inkPts([[sx - as * 1.6, sy], [sx + as * 0.9, sy]],
      { color: C.ink, width: Math.max(1.4, 1.6 * f), jitter: 0.2, seed: 615, alpha: a });
    text('発射点', sx + as * 0.9, sy - as * 1.0,
      { size: as, color: C.light, align: 'left', alpha: a });

    /* 高さ（44.1m）の目安線 */
    inkPts([[sx, sy], [sx, sy]],
      { color: C.light, width: 1, jitter: 0, seed: 616, alpha: a * 0.4 });
    text('高さ ' + Q1_H0.toFixed(1) + 'm', box.x0 + as * 0.2, box.yT + as * 0.4,
      { size: num, color: C.ink, align: 'left', alpha: a });

    /* ボール */
    var bx = m.X(q1X(S.q1T)), by = m.Y(q1Y(S.q1T));
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = '#FBF9F2';
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = Math.max(1.4, 1.7 * f);
    ctx.beginPath();
    ctx.arc(bx, by, Math.max(3.2, 4.6 * f), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    /* 地面の距離 */
    text('0', m.X(0), box.yB + as * 1.0, { size: as, color: C.light, alpha: a });
    text(Q1_XMAX + 'm', box.x1, box.yB + as * 1.0,
      { size: as, color: C.light, align: 'right', alpha: a });
  }

  /* q1-gravity：t=1,2,3 の縦矢印（1:4:9）と等間隔の横位置 */
  function q1DrawGravity(a) {
    var box = q1Box(), m = q1Map(box);
    var as = qAxisSize(), num = qNumSize(), f = fx();
    q1Ground(box, a);

    var pts = q1TrajectoryPts(m, 60);
    inkPts(pts, { color: C.light, width: 1.2, jitter: 0.2, seed: 613, alpha: a * 0.55, dash: [3, 5] });

    /* 投げ出した高さ（横の点線） */
    var sy = m.Y(Q1_H0);
    inkPts([[m.X(0), sy], [box.x1, sy]],
      { color: C.light, width: 1, jitter: 0.15, seed: 617, alpha: a * 0.55, dash: [4, 5] });

    var ratios = [1, 4, 9];
    for (var i = 0; i < 3; i++) {
      var t = i + 1;
      var fr = clamp(S.q1Arrows * 3 - i, 0, 1);
      var px = m.X(q1X(t));
      var dropY = m.Y(q1Y(t));
      /* 縦の矢印（上から下へ） */
      if (fr > 0.02) {
        var ey = sy + (dropY - sy) * fr;
        lineWithArrow(px, sy, px, ey, C.indigo, Math.max(1.4, 1.7 * f), a * 0.9);
        /* 先端の横線（落ちた高さの目印） */
        inkPts([[px - as * 0.5, ey], [px + as * 0.5, ey]],
          { color: C.indigo, width: 1, jitter: 0.1, seed: 620 + i, alpha: a * 0.7 });
      }
      /* 等間隔の横位置：地面の目盛りと時刻 */
      inkPts([[px, box.yB], [px, box.yB + as * 0.45]],
        { color: C.ink, width: 1.1, jitter: 0.1, seed: 623 + i, alpha: a * 0.7 });
      text(t + '秒', px, box.yB + as * 1.05, { size: as, color: C.light, alpha: a });
      /* 落下量の比 */
      text(String(ratios[i]), px + as * 0.85, (sy + dropY) / 2,
        { size: num, color: C.indigo, align: 'left', alpha: a * fr });
    }

    /* 1:4:9 の注記 */
    var na = clamp(S.q1Arrows * 3 - 2, 0, 1);
    if (na > 0.02) {
      text('落下は 1 : 4 : 9', box.x0 + as * 0.2, box.yB - as * 1.3,
        { size: num, color: C.ink, align: 'left', alpha: a * na, weight: 700 });
    }
    text('横は等間隔', box.x1, box.yT + as * 0.4,
      { size: as, color: C.light, align: 'right', alpha: a * clamp(S.q1Arrows * 2, 0, 1) });
  }

  /* q1-parabola：座標上の放物線・対称軸（破線）・頂点（朱） */
  function q1DrawParabola(a) {
    var box = q1Box(), m = q1Map(box);
    var as = qAxisSize(), num = qNumSize(), f = fx();
    q1Ground(box, a);

    /* 左端の縦軸（x = -6 の位置） */
    inkPts([[box.x0, box.yB], [box.x0, box.yT - as * 0.4]],
      { color: C.ink, width: Math.max(1.3, 1.45 * f), jitter: 0.25, seed: 618, alpha: a });
    text('y', box.x0 - as * 0.42, box.yT - as * 0.9,
      { size: as, color: C.light, align: 'right', alpha: a });
    /* 高さの数値は、狭い画面では頂点・対称軸と重なるので出さない（q1-throw で示す） */
    if (!box.narrow) {
      text('44.1m', box.x0 + as * 0.25, box.yT + as * 0.9,
        { size: as, color: C.light, align: 'left', alpha: a });
    }

    /* 放物線（左右対称の全体） */
    var pts = [], i, x;
    for (i = 0; i <= 60; i++) {
      x = Q1_XMIN + (Q1_XMAX - Q1_XMIN) * i / 60;
      pts.push([m.X(x), m.Y(Q1_H0 - (Q1_G / (2 * Q1_VX * Q1_VX)) * x * x)]);
    }
    inkPts(pts, { color: C.ink, width: Math.max(1.8, 2.1 * f), jitter: 0.3, seed: 619, alpha: a });

    /* 対称軸（頂点を通る縦の破線） */
    if (S.q1Axis > 0.02) {
      var ax = m.X(0);
      var top = box.yT - as * 0.6;
      inkPts([[ax, box.yB], [ax, top]],
        { color: C.ink, width: 1.2, jitter: 0.15, seed: 624, alpha: a * 0.6 * S.q1Axis, dash: [5, 5] });
      text('対称軸', ax + as * 0.6, top + as * 0.6,
        { size: as, color: C.light, align: 'left', alpha: a * S.q1Axis });
    }

    /* 頂点（朱） */
    if (S.q1Apex > 0.02) {
      var vx = m.X(0), vy = m.Y(Q1_H0);
      ctx.save();
      ctx.globalAlpha = a * S.q1Apex;
      ctx.fillStyle = C.verm;
      ctx.beginPath();
      ctx.arc(vx, vy, Math.max(3, 4 * f), 0, Math.PI * 2);
      ctx.fill();
      /* 頂点のハロー */
      ctx.globalAlpha = a * S.q1Apex * 0.2;
      ctx.beginPath();
      ctx.arc(vx, vy, Math.max(7, 10 * f), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      text('頂点', clamp(vx + as * 0.8, box.x0 + as, box.x1 - as),
        clamp(vy + num * 1.3, box.yT + num, box.yB - num),
        { size: num, color: C.verm, align: 'left', alpha: a * S.q1Apex, weight: 700 });
    }

    text('0', m.X(0), box.yB + as * 1.0, { size: as, color: C.light, alpha: a });
    text(Q1_XMAX + 'm', box.x1, box.yB + as * 1.0,
      { size: as, color: C.light, align: 'right', alpha: a });
  }

  /* 制動距離のバー1本（車つき） */
  function q1BrakeRow(cy, carW, barX0, maxBarW, meters, maxMeters, label, color, alpha, a, showCar) {
    var as = qAxisSize(), num = qNumSize(), f = fx();
    if (alpha <= 0.02) return;
    var carH = carW * CAR_H / CAR_W;
    if (showCar) {
      i1Car(carW / 2 + W * 0.055, cy, carW, a, 0);
    }
    var barH = Math.max(8, 12 * f);
    var bw = Math.max(3, maxBarW * clamp(meters / maxMeters, 0, 1) * alpha);
    /* バー（薄く塗って輪郭） */
    ctx.save();
    ctx.globalAlpha = a * alpha * 0.9;
    roundRectPath(barX0, cy - barH / 2, bw, barH, Math.min(4, barH / 2));
    ctx.fillStyle = color === C.verm ? 'rgba(217,78,65,0.16)' : 'rgba(43,91,132,0.13)';
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(1, 1.2 * f);
    ctx.stroke();
    ctx.restore();
    /* ラベル（バーの上）と数値（バーの右） */
    text(label, barX0, cy - Math.max(as * 1.9, carH / 2 + as * 1.1),
      { size: as, color: C.ink, align: 'left', alpha: a * alpha, maxWidth: W - barX0 - 12 });
    text(meters.toFixed(0) + 'm', Math.min(barX0 + bw + as * 0.6, W * 0.955), cy,
      { size: num, color: color, align: 'left', alpha: a * alpha, weight: 700 });
  }

  /* q1-brake：2台の車と 9m / 36m のバー */
  function q1DrawBrake(a) {
    var narrow = W < 620, f = fx();
    var num = qNumSize();
    var carW = Math.min(W * 0.26, H * 0.30);
    var barX0 = W * 0.055 + carW + W * 0.03;
    /* 右端は「バー＋数値ラベル」が右下の再生ボタンに掛からない幅まで */
    var maxBarW = Math.max(24, qSafeRight(W * 0.86) - barX0 - 26);
    var y1 = narrow ? H * 0.36 : H * 0.38;
    var y2 = narrow ? H * 0.60 : H * 0.68;

    q1BrakeRow(y1, carW, barX0, maxBarW, Q1_DRY30, Q1_DRY60, '時速30km', C.indigo, S.q1Bar1, a, true);
    q1BrakeRow(y2, carW, barX0, maxBarW, Q1_DRY60, Q1_DRY60, '時速60km', C.verm, S.q1Bar2, a, true);

    if (S.q1Note > 0.02) {
      text('速さが2倍で、止まる距離は4倍', W * 0.06, narrow ? H * 0.85 : H * 0.93,
        { size: num, color: C.ink, align: 'left', alpha: a * S.q1Note, weight: 700, maxWidth: W * 0.66 });
    }
  }

  /* q1-rain：乾いた道と雨の道の2本のバー（係数が大きくなる） */
  function q1DrawRain(a) {
    var narrow = W < 620;
    var num = qNumSize();
    var barX0 = W * 0.20;
    var maxBarW = Math.max(24, qSafeRight(W * 0.84) - barX0 - 26);
    var y1 = narrow ? H * 0.36 : H * 0.34;
    var y2 = narrow ? H * 0.60 : H * 0.60;

    /* 同じ速さ（60km/h）の2本。雨は係数が大きい */
    q1BrakeRow(y1, 0, barX0, maxBarW, Q1_DRY60, Q1_WET60,
      '0.01 × (速さ)²（乾いた道）', C.indigo, S.q1Bar1, a, false);
    q1BrakeRow(y2, 0, barX0, maxBarW, Q1_WET60, Q1_WET60,
      '0.015 × (速さ)²（雨の道）', C.verm, S.q1Bar2, a, false);

    text('同じ 時速60km', barX0, narrow ? H * 0.145 : H * 0.16,
      { size: num, color: C.ink, align: 'left', alpha: a, weight: 700 });
    if (S.q1Note > 0.02) {
      text('同じ速さでも、止まる距離は路面しだい', W * 0.06, narrow ? H * 0.86 : H * 0.85,
        { size: num, color: C.ink, align: 'left', alpha: a * S.q1Note, maxWidth: W * 0.84 });
    }
  }

  /* --- Scene 2 の枠 --------------------------------------------------- */
  function q2BoxBase() {
    var narrow = W < 620;
    if (narrow) return { narrow: true, x0: W * 0.17, x1: qSafeRight(W * 0.90), yT: H * 0.24, yB: H * 0.78 };
    return { narrow: false, x0: W * 0.22, x1: W * 0.78, yT: H * 0.20, yB: H * 0.84 };
  }
  function q2BoxVertex() {
    var narrow = W < 620;
    if (narrow) return { narrow: true, x0: W * 0.14, x1: qSafeRight(W * 0.90), yT: H * 0.28, yB: H * 0.80 };
    return { narrow: false, x0: W * 0.17, x1: W * 0.84, yT: H * 0.22, yB: H * 0.84 };
  }
  function q2BoxPlay() {
    var narrow = W < 620;
    var b = narrow
      ? { narrow: true, x0: W * 0.14, x1: qSafeRight(W * 0.90), yT: H * 0.235, yB: H * 0.80 }
      : { narrow: false, x0: W * 0.17, x1: W * 0.87, yT: H * 0.20, yB: H * 0.84 };
    /* 待機中は左下のスライダーのぶんを空ける（図と重ねない） */
    var rs = sliderReserve();
    if (rs > 0.5) {
      var as = qAxisSize();
      var yBmax = H - rs - as * 1.5;
      if (yBmax < b.yB) {
        var d = b.yB - yBmax;
        b.yB = yBmax;
        b.yT = Math.max(b.yT - d * 0.45, H * 0.14);
      }
    }
    return b;
  }

  /* 軸を描き、写像を返す（原点が枠内にあるときだけ 0 のラベルを添える） */
  function q2Frame(box, xMin, xMax, yMin, yMax, a) {
    var f = fx(), as = qAxisSize();
    var X = function (x) { return box.x0 + (box.x1 - box.x0) * ((x - xMin) / (xMax - xMin)); };
    var Y = function (y) { return box.yB - (box.yB - box.yT) * ((y - yMin) / (yMax - yMin)); };
    var xAt0 = X(clamp(0, xMin, xMax));
    var yAt0 = Y(clamp(0, yMin, yMax));
    inkPts([[box.x0, yAt0], [box.x1, yAt0]],
      { color: C.ink, width: Math.max(1.3, 1.45 * f), jitter: 0.25, seed: 621, alpha: a });
    inkPts([[xAt0, box.yB], [xAt0, box.yT - as * 0.4]],
      { color: C.ink, width: Math.max(1.3, 1.45 * f), jitter: 0.25, seed: 622, alpha: a });
    text('x', Math.min(box.x1 + as * 0.35, W - as * 0.6), yAt0 + as * 0.1,
      { size: as, color: C.light, align: 'left', alpha: a });
    text('y', xAt0 - as * 0.42, box.yT - as * 0.95,
      { size: as, color: C.light, align: 'right', alpha: a });
    text('0', xAt0 - as * 0.35, yAt0 + as * 0.95,
      { size: as, color: C.light, align: 'right', alpha: a });
    return { X: X, Y: Y, fs: as, xAt0: xAt0, yAt0: yAt0 };
  }

  /* q2-base：基本の放物線 y = x² を左から描く */
  function q2DrawBase(a) {
    var box = q2BoxBase(), f = fx(), num = qNumSize();
    var xMin = -2.2, xMax = 2.2, yMin = -1.6, yMax = 4.6;
    var g = q2Frame(box, xMin, xMax, yMin, yMax, a);
    var runs = qCurveRuns(function (x) { return x * x; }, xMin, xMax, g.X, g.Y, yMin, yMax, 80);
    for (var i = 0; i < runs.length; i++) {
      inkPts(partial(runs[i], S.q2Reveal),
        { color: C.ink, width: Math.max(1.8, 2.1 * f), jitter: 0.3, seed: 631 + i, alpha: a });
    }
    text('y = x²', box.x1, box.yT + num * 0.7,
      { size: num, color: C.indigo, align: 'right', alpha: a, family: MATH_FONT });
  }

  /* q2-coeff：a を 2 → 0.5 → -0.5 と変える */
  function q2DrawCoeff(a) {
    var box = q2BoxBase(), f = fx(), num = qNumSize();
    var xMin = -2.2, xMax = 2.2, yMin = -3.0, yMax = 8.4;
    var g = q2Frame(box, xMin, xMax, yMin, yMax, a);
    /* 基準の y=x² は薄い破線で残す */
    var base = qCurveRuns(function (x) { return x * x; }, xMin, xMax, g.X, g.Y, yMin, yMax, 80);
    for (var i = 0; i < base.length; i++) {
      inkPts(base[i], { color: C.light, width: 1.2, jitter: 0.2, seed: 636 + i, alpha: a * 0.5, dash: [4, 5] });
    }
    var av = S.q2Coef;
    var runs = qCurveRuns(function (x) { return av * x * x; }, xMin, xMax, g.X, g.Y, yMin, yMax, 100);
    for (i = 0; i < runs.length; i++) {
      inkPts(runs[i], { color: C.ink, width: Math.max(1.8, 2.1 * f), jitter: 0.3, seed: 641 + i, alpha: a });
    }
    text('y = a x²', box.x1, box.yT + num * 0.7,
      { size: num, color: C.indigo, align: 'right', alpha: a, family: MATH_FONT });
    text('a = ' + av.toFixed(2),
      box.x1, box.yT + num * 2.0,
      { size: num, color: av < 0 ? C.verm : C.ink, align: 'right', alpha: a, family: MATH_FONT, weight: 700 });
  }

  /* q2-vertex：y = x² から y = (x − 2)² + 3 へ頂点 (2, 3) が移動する */
  function q2DrawVertex(a) {
    var box = q2BoxVertex(), f = fx(), as = qAxisSize(), num = qNumSize();
    var xMin = -2.2, xMax = 5.2, yMin = -0.8, yMax = 7.0;
    var g = q2Frame(box, xMin, xMax, yMin, yMax, a);
    var p = S.q2VertP, qv = S.q2VertQ;
    /* 元の放物線 y = x² を薄い破線で残し、形が変わらないことを示す */
    var base = qCurveRuns(function (x) { return x * x; }, xMin, xMax, g.X, g.Y, yMin, yMax, 80);
    for (var b = 0; b < base.length; b++) {
      inkPts(base[b], { color: C.light, width: 1.2, jitter: 0.2, seed: 647 + b, alpha: a * 0.55, dash: [4, 5] });
    }
    var fn = function (x) { return (x - p) * (x - p) + qv; };
    var runs = qCurveRuns(fn, xMin, xMax, g.X, g.Y, yMin, yMax, 100);
    for (var i = 0; i < runs.length; i++) {
      inkPts(runs[i], { color: C.ink, width: Math.max(1.8, 2.1 * f), jitter: 0.3, seed: 651 + i, alpha: a });
    }
    var ox = g.X(0), oy = g.Y(0);
    var vx = g.X(p), vy = g.Y(qv);
    /* 原点から頂点への移動ガイド（右へ +2、上へ +3） */
    if (p > 0.15) {
      inkPts([[ox, oy], [vx, oy]],
        { color: C.indigo, width: 1.5, jitter: 0.12, seed: 654, alpha: a * 0.85, dash: [4, 4] });
      text('右へ +' + (Math.abs(p - 2) < 0.05 ? '2' : p.toFixed(1)), (ox + vx) / 2, oy + as * 1.15,
        { size: as, color: C.indigo, weight: 700, alpha: a * 0.9 });
    }
    if (qv > 0.15) {
      inkPts([[vx, oy], [vx, vy]],
        { color: C.verm, width: 1.5, jitter: 0.12, seed: 655, alpha: a * 0.85, dash: [4, 4] });
      text('上へ +' + (Math.abs(qv - 3) < 0.05 ? '3' : qv.toFixed(1)), vx + as * 0.65, (oy + vy) / 2,
        { size: as, color: C.verm, weight: 700, align: 'left', alpha: a * 0.9 });
    }
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = C.verm;
    ctx.beginPath();
    ctx.arc(vx, vy, Math.max(3, 4 * f), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    var done = (Math.abs(p - 2) < 0.05 && Math.abs(qv - 3) < 0.05);
    var pStr = done ? '2' : p.toFixed(1);
    var qStr = done ? '3' : qv.toFixed(1);
    text('頂点 (' + pStr + ', ' + qStr + ')',
      clamp(vx + num * 0.7, box.x0 + num * 0.5, box.x1 - num * 0.5),
      clamp(vy - num * 1.0, box.yT + num * 0.6, box.yB - num * 0.6),
      { size: num, color: C.verm, align: 'left', alpha: a, weight: 700 });
    /* 具体例をわかりやすく上部へ表示 */
    text('y = (x − ' + pStr + ')² + ' + qStr + '  →  頂点 (' + pStr + ', ' + qStr + ')',
      (box.x0 + box.x1) / 2, Math.max(num * 1.2, box.yT - num * 1.45),
      { size: num, color: C.indigo, align: 'center', weight: 700, alpha: a, family: MATH_FONT, maxWidth: W * 0.92 });
  }

  /* q2-play：a を操作してリングを通す（待機中はスライダーのぶんを空ける） */
  function q2DrawPlay(a) {
    var box = q2BoxPlay(), f = fx();
    var as = qAxisSize(), num = qNumSize();
    var xMin = -0.8, xMax = 6.4, yMin = 0, yMax = 6.4;
    var g = q2Frame(box, xMin, xMax, yMin, yMax, a);
    var av = S.q2UserA, qv = q2Q(av);
    var y5 = q2Y5(av);
    var goal = q2Goal(av);

    /* 放物線（発射点から地面まで） */
    var fn = function (x) { return av * (x - Q2_P) * (x - Q2_P) + qv; };
    var runs = qCurveRuns(fn, 0, xMax, g.X, g.Y, yMin, yMax, 110);
    for (var i = 0; i < runs.length; i++) {
      inkPts(runs[i], {
        color: goal ? C.verm : C.ink,
        width: Math.max(1.8, 2.1 * f), jitter: 0.3, seed: 661 + i, alpha: a
      });
    }

    /* リング（ゴール）：支柱・ボード・リング */
    var rx = g.X(Q2_RING_X), ry = g.Y(Q2_RING_Y);
    var floorY = g.Y(0);
    inkPts([[rx + as * 1.0, floorY], [rx + as * 1.0, ry - as * 0.4]],
      { color: C.ink, width: Math.max(1.2, 1.4 * f), jitter: 0.2, seed: 666, alpha: a * 0.75 });
    inkPts([[rx + as * 0.7, ry - as * 1.6], [rx + as * 1.0, ry - as * 1.6],
      [rx + as * 1.0, ry - as * 0.6]],
      { color: C.ink, width: Math.max(1.2, 1.4 * f), jitter: 0.2, seed: 667, alpha: a * 0.75 });
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = goal ? C.verm : C.ink;
    ctx.lineWidth = Math.max(1.6, 1.9 * f);
    ctx.beginPath();
    ctx.ellipse(rx, ry, as * 0.9, Math.max(2, as * 0.30), 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    /* リングの真下まで薄い点線を落とし、床に x の位置を添える（高さの数値は
       体験パネルの読み上げに任せ、図の上では重ねない） */
    inkPts([[rx, ry + as * 0.35], [rx, floorY - as * 0.1]],
      { color: C.light, width: 1, jitter: 0.15, seed: 668, alpha: a * 0.5, dash: [4, 5] });
    text(Q2_RING_X + 'm', rx, floorY + as * 1.05,
      { size: as, color: C.light, alpha: a });

    /* 発射点 */
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = C.ink;
    ctx.beginPath();
    ctx.arc(g.X(0), g.Y(Q2_START_Y), Math.max(2.4, 3.2 * f), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    text('発射点 1.5m', g.X(0) + as * 0.8, g.Y(Q2_START_Y) + as * 1.4,
      { size: as, color: C.light, align: 'left', alpha: a });

    /* ボール（リングの位置での高さ） */
    var by = g.Y(clamp(y5, yMin, yMax));
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = '#FBF9F2';
    ctx.strokeStyle = goal ? C.verm : C.ink;
    ctx.lineWidth = Math.max(1.4, 1.6 * f);
    ctx.beginPath();
    ctx.arc(rx, by, Math.max(3, 4.2 * f), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    text(y5.toFixed(1) + 'm', rx - as * 0.9, by,
      { size: num, color: goal ? C.verm : C.ink, align: 'right', alpha: a, weight: 700 });

    /* ゴール判定 */
    if (goal) {
      var pulse = REDUCED ? 1 : 0.72 + 0.28 * Math.sin(S.now / 260);
      text('ゴール！', rx, ry - as * 3.1,
        { size: Math.max(11, 13 * f), color: C.verm, align: 'center', alpha: a * pulse, weight: 700 });
      ctx.save();
      ctx.globalAlpha = a * (REDUCED ? 0.2 : 0.14 + 0.1 * Math.sin(S.now / 260));
      ctx.fillStyle = C.verm;
      ctx.beginPath();
      ctx.arc(rx, ry, Math.max(9, 13 * f), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    text('x', Math.min(box.x1 + as * 0.35, W - as * 0.6), g.yAt0 + as * 0.1,
      { size: as, color: C.light, align: 'left', alpha: a });
  }

  /* ================================================================== */
  /* 二次関数 Scene 3「限られた材料で最大をつくる」の本描画              */
  /*   左：壁ぎわの花壇（縦 x・横 20-2x）／右：面積 S(x) の放物線        */
  /* ================================================================== */
  function q3Measure(str, size, family) {
    ctx.save();
    ctx.font = '700 ' + size + 'px ' + (family || FONT);
    var wd = ctx.measureText(str).width;
    ctx.restore();
    return wd;
  }

  function q3Boxes() {
    var narrow = W < 620;
    var rs = qDragReserve();
    if (narrow) {
      return {
        narrow: true,
        plan: { x0: W * 0.01, x1: W * 0.40, yT: H * 0.13, yB: H * 0.90 },
        info: { x0: W * 0.45, x1: qSafeRight(W * 0.975), yT: H * 0.10, yB: H * 0.90 },
        graph: { x0: W * 0.47, x1: qSafeRight(W * 0.975), yT: H * 0.16, yB: H * 0.80 - rs },
        graphFull: { x0: W * 0.14, x1: qSafeRight(W * 0.96), yT: H * 0.20, yB: H * 0.78 - rs }
      };
    }
    return {
      narrow: false,
      plan: { x0: W * 0.03, x1: W * 0.43, yT: H * 0.13, yB: H * 0.90 },
      info: { x0: W * 0.44, x1: W * 0.96, yT: H * 0.13, yB: H * 0.90 },
      graph: { x0: W * 0.58, x1: qSafeRight(W * 0.965), yT: H * 0.18, yB: H * 0.86 - rs },
      graphFull: { x0: W * 0.49, x1: qSafeRight(W * 0.965), yT: H * 0.18, yB: H * 0.86 - rs }
    };
  }

  /* 壁と花壇の平面図。柵は壁と反対側の3辺だけ */
  function q3PlanView(box, x, a, opt) {
    opt = opt || {};
    var f = fx(), as = qAxisSize(), num = qNumSize();
    if (a <= 0.01) return;
    var compact = (box.x1 - box.x0) < 210;
    var headY = box.yT + num * 0.9;
    var top = box.yT + (compact ? as * 1.1 : num * 2.7);
    var padL = as * (compact ? 1.4 : 2.3);
    var padR = as * (compact ? 2.6 : 3.4);
    var padB = as * (compact ? 2.6 : 3.1);
    var availW = Math.max(20, (box.x1 - box.x0) - padL - padR);
    var availH = Math.max(18, (box.yB - padB) - top);
    var sc = Math.min(availW / Q3_WMAX, availH / Q3_HMAX);
    if (!(sc > 0.05)) return;
    var bw = q3W(x) * sc, bh = x * sc;
    /* 扁平な花壇のときも図が枠の左下に偏らないよう、左右・上下とも中央へ寄せる */
    var ay = box.yB - padB;
    var wantH = bh + as * (compact ? 2.0 : 3.0);
    var haveH = ay - top;
    if (haveH - wantH > as * 1.5) ay -= (haveH - wantH) * 0.5;
    var wallH = Math.max(as * 2.4, Math.min(wantH, ay - top));
    var ax = box.x0 + padL + Math.max(0, (availW - bw) / 2);
    var hit = Math.abs(x - Q3_VX) <= 0.25;
    var verm = hit && !opt.plain;
    var i;

    /* 地面 */
    inkPts([[box.x0, ay + as * 0.5], [box.x1 - as * 0.2, ay + as * 0.5]],
      { color: C.light, width: 1, jitter: 0.15, seed: 701, alpha: a * 0.4 });
    /* 花壇（面積のハッチ） */
    hatchPoly([[ax, ay], [ax + bw, ay], [ax + bw, ay - bh], [ax, ay - bh]],
      { alpha: a * (opt.hatchA == null ? 1 : opt.hatchA), verm: verm, seed: 702 });
    /* 柵（左 x・手前 20−2x・右 x の3辺：合計 20m） */
    inkPts([[ax, ay - bh], [ax, ay], [ax + bw, ay], [ax + bw, ay - bh]],
      { color: verm ? C.verm : C.ink, width: Math.max(1.4, 1.7 * f), jitter: 0.3, seed: 703, alpha: a });
    /* 壁（上辺・少し太く、れんがの刻み） */
    var wL = ax - as * 0.55, wR = ax + bw + as * 0.55, wY = ay - bh;
    inkPts([[wL, wY], [wR, wY]],
      { color: C.ink, width: Math.max(2.2, 2.6 * f), jitter: 0.25, seed: 704, alpha: a });
    var nBrick = Math.max(3, Math.round((wR - wL) / (as * 1.5)));
    for (i = 0; i < nBrick; i++) {
      var wx = wL + (wR - wL) * (i + 0.5) / nBrick;
      inkPts([[wx, wY], [wx + as * 0.32, wY - as * 0.52]],
        { color: C.light, width: 1, jitter: 0.08, seed: 705 + i, alpha: a * 0.55 });
    }
    if (!compact) {
      text('壁', ax + bw * 0.5, wY - as * 1.15,
        { size: as, color: C.light, align: 'center', alpha: a * 0.85 });
    }
    /* 縦 x の寸法線（花壇の右） */
    var dx = ax + bw + as * 1.3;
    inkPts([[dx, ay], [dx, ay - bh]],
      { color: C.light, width: 1, jitter: 0.12, seed: 710, alpha: a * 0.85 });
    inkPts([[dx - as * 0.32, ay], [dx + as * 0.32, ay]],
      { color: C.light, width: 1, jitter: 0.1, seed: 711, alpha: a * 0.85 });
    inkPts([[dx - as * 0.32, ay - bh], [dx + as * 0.32, ay - bh]],
      { color: C.light, width: 1, jitter: 0.1, seed: 712, alpha: a * 0.85 });
    text('x ' + x.toFixed(1), dx + as * 0.3, ay - Math.max(bh * 0.5, as * 1.1),
      { size: as, color: C.light, align: 'left', alpha: a });
    /* 横 20-2x の寸法線（花壇の下） */
    var dy = ay + as * 1.5;
    inkPts([[ax, dy], [ax + bw, dy]],
      { color: C.light, width: 1, jitter: 0.12, seed: 713, alpha: a * 0.85 });
    inkPts([[ax, dy - as * 0.3], [ax, dy + as * 0.3]],
      { color: C.light, width: 1, jitter: 0.1, seed: 714, alpha: a * 0.85 });
    inkPts([[ax + bw, dy - as * 0.3], [ax + bw, dy + as * 0.3]],
      { color: C.light, width: 1, jitter: 0.1, seed: 715, alpha: a * 0.85 });
    var wLab = '20−2x = ' + q3W(x).toFixed(1);
    var wW = q3Measure(wLab, as, FONT);
    text(wLab, clamp(ax + bw * 0.5, box.x0 + wW * 0.5, box.x1 - wW * 0.5), dy + as * 0.95,
      { size: as, color: C.light, alpha: a });

    if (!compact) {
      text('面積 ' + q3S(x).toFixed(1) + ' m²', box.x0, headY, {
        size: num, color: verm ? C.verm : C.ink, align: 'left', weight: 700, alpha: a
      });
      text('x = ' + x.toFixed(1) + 'm ／ 横 ' + q3W(x).toFixed(1) + 'm',
        box.x0, headY + num * 1.35, { size: as, color: C.light, align: 'left', alpha: a });
    } else if (hit) {
      var pulse = REDUCED ? 1 : 0.72 + 0.28 * Math.sin(S.now / 380);
      text('最大', ax + bw * 0.5, clamp(ay - bh - as * 1.1, top + as * 0.4, ay - as * 0.9),
        { size: as, color: C.verm, weight: 700, alpha: a * pulse });
    }
    /* ドラッグの手がかり（花壇の縦辺の中央） */
    if (opt.handle) {
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = verm ? C.verm : C.ink;
      ctx.beginPath();
      ctx.arc(ax + bw, ay - bh * 0.5, Math.max(2.6, 3.4 * f), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  /* 面積 S(x) のグラフ（x:0〜10、面積:0〜60） */
  function q3GraphDraw(box, xNow, a, opt) {
    opt = opt || {};
    var f = fx(), as = qAxisSize(), num = qNumSize();
    var xMax = 10, yMax = 60, i;
    var X = function (v) { return box.x0 + (box.x1 - box.x0) * (v / xMax); };
    var Y = function (v) { return box.yB - (box.yB - box.yT) * (v / yMax); };
    /* 軸 */
    inkPts([[box.x0, box.yB], [box.x1, box.yB]],
      { color: C.ink, width: Math.max(1.3, 1.5 * f), jitter: 0.2, seed: 720, alpha: a });
    inkPts([[box.x0, box.yB + as * 0.3], [box.x0, box.yT - as * 0.2]],
      { color: C.ink, width: Math.max(1.3, 1.5 * f), jitter: 0.2, seed: 721, alpha: a });
    text('x (m)', box.x1, box.yB + as * 2.95,
      { size: as, color: C.light, align: 'right', alpha: a });
    text('面積 (m²)', box.x0 - as * 0.15, box.yT - as * 1.25,
      { size: as, color: C.light, align: 'left', alpha: a });
    /* 目盛り（0・5・10 と 0・25・50） */
    var xv = [0, 5, 10];
    for (i = 0; i < xv.length; i++) {
      var tx = X(xv[i]);
      inkPts([[tx, box.yB], [tx, box.yB + as * 0.4]],
        { color: C.ink, width: 1, jitter: 0.08, seed: 722 + i, alpha: a * 0.8 });
      text(String(xv[i]), tx, box.yB + as * 1.05,
        { size: as, color: C.light, alpha: a, align: i === 2 ? 'right' : 'center' });
    }
    var yv = [0, 25, 50];
    for (i = 0; i < yv.length; i++) {
      var ty = Y(yv[i]);
      inkPts([[box.x0, ty], [box.x0 - as * 0.35, ty]],
        { color: C.ink, width: 1, jitter: 0.08, seed: 726 + i, alpha: a * 0.8 });
      text(String(yv[i]), box.x0 - as * 0.55, ty,
        { size: as, color: C.light, align: 'right', alpha: a });
    }
    /* 曲線：全体は薄い破線、定義域 x∈[1,9] は墨で描く */
    var all = [], dom = [];
    for (i = 0; i <= 100; i++) {
      var v = xMax * i / 100;
      all.push([X(v), Y(q3S(v))]);
    }
    for (i = 0; i <= 80; i++) {
      var v2 = Q3_XMIN + (Q3_XMAX - Q3_XMIN) * i / 80;
      dom.push([X(v2), Y(q3S(v2))]);
    }
    inkPts(all, { color: C.light, width: 1.2, jitter: 0.2, seed: 724, alpha: a * 0.45, dash: [4, 5] });
    inkPts(partial(dom, S.q3Curve),
      { color: C.ink, width: Math.max(1.8, 2.1 * f), jitter: 0.3, seed: 725, alpha: a });

    if (opt.vertex) {
      var vx = X(Q3_VX), vy = Y(Q3_TOP);
      inkPts([[vx, box.yB], [vx, vy]],
        { color: C.light, width: 1, jitter: 0.1, seed: 728, alpha: a * 0.45 * S.q3ApexA, dash: [3, 4] });
      ctx.save();
      ctx.globalAlpha = a * S.q3ApexA;
      ctx.fillStyle = C.verm;
      ctx.beginPath();
      ctx.arc(vx, vy, Math.max(3, 4.2 * f), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      var vp = REDUCED ? 1 : 0.78 + 0.22 * Math.sin(S.now / 340);
      text('頂点 (5, 50)', vx, clamp(vy - num * 1.6, box.yT + num * 0.7, box.yB - num),
        { size: num, color: C.verm, weight: 700, alpha: a * S.q3ApexA * vp });
    }
    if (opt.maxNote) {
      var mx = X(Q3_VX), my = Y(Q3_TOP);
      var mp = REDUCED ? 1 : 0.72 + 0.28 * Math.sin(S.now / 360);
      text('最大 50m²', mx, clamp(my - num * 2.6, box.yT + num * 0.7, box.yB - num),
        { size: num, color: C.verm, weight: 700, alpha: a * mp });
      ctx.save();
      ctx.globalAlpha = a * (REDUCED ? 0.14 : 0.10 + 0.06 * Math.sin(S.now / 360));
      ctx.fillStyle = C.verm;
      ctx.beginPath();
      ctx.arc(mx, my, Math.max(8, 11 * f), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    if (opt.point) {
      var px = X(clamp(xNow, 0, xMax)), sy = q3S(clamp(xNow, 0, xMax)), py = Y(sy);
      inkPts([[px, box.yB], [px, py]],
        { color: C.light, width: 1, jitter: 0.1, seed: 729, alpha: a * 0.55, dash: [3, 4] });
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = '#FBF9F2';
      ctx.strokeStyle = opt.hot ? C.verm : C.ink;
      ctx.lineWidth = Math.max(1.5, 1.8 * f);
      ctx.beginPath();
      ctx.arc(px, py, Math.max(3.2, 4.4 * f), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      if (!opt.hot) {
        var lab = 'S = ' + sy.toFixed(1);
        var labW = q3Measure(lab, num, FONT);
        text(lab, clamp(px + as * 0.8, box.x0 + as * 0.4, box.x1 - labW - as * 0.3),
          clamp(py - as * 1.4, box.yT + as * 0.9, box.yB - as * 0.9),
          { size: num, color: C.ink, weight: 700, align: 'left', alpha: a });
      }
    }
  }

  /* 右側の数値パネル（面積と 0〜50 の帯） */
  function q3InfoPanel(box, x, a) {
    if (a <= 0.01) return;
    var f = fx(), as = qAxisSize(), num = qNumSize();
    var s = q3S(x);
    var hit = Math.abs(x - Q3_VX) <= 0.25;
    var big = Math.max(17, 24 * f);
    var topY = box.yT + (box.yB - box.yT) * 0.16;
    text('面積', box.x0, topY,
      { size: as, color: C.light, align: 'left', alpha: a });
    var sTxt = s.toFixed(1);
    var by = topY + big * 1.05;
    text(sTxt, box.x0, by,
      { size: big, color: hit ? C.verm : C.ink, align: 'left', weight: 700, alpha: a, family: MATH_FONT });
    text('m²', box.x0 + q3Measure(sTxt, big, MATH_FONT) + as * 0.3, by,
      { size: as, color: C.light, align: 'left', alpha: a });
    /* 0〜50 の帯（面積の大きさを比べる） */
    var barW = Math.max(30, Math.min(box.x1 - box.x0 - as * 2.4, 260 * f));
    var barY = by + big * 0.95;
    var barH = Math.max(8, 10 * f);
    inkPts([[box.x0, barY + barH], [box.x0 + barW, barY + barH]],
      { color: C.light, width: 1, jitter: 0.1, seed: 730, alpha: a * 0.5, dash: [3, 4] });
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = hit ? 'rgba(217,78,65,0.20)' : 'rgba(43,91,132,0.14)';
    ctx.fillRect(box.x0, barY, barW * clamp(s / Q3_TOP, 0, 1), barH);
    ctx.strokeStyle = hit ? C.verm : C.ink;
    ctx.lineWidth = 1.2;
    ctx.strokeRect(box.x0, barY, barW, barH);
    ctx.restore();
    text('50', box.x0 + barW + as * 0.25, barY + barH * 0.5,
      { size: as, color: C.light, align: 'left', alpha: a * 0.8 });
    var ry = barY + barH + as * 2.3;
    text('x = ' + x.toFixed(1) + ' m', box.x0, ry,
      { size: num, color: C.ink, align: 'left', alpha: a });
    text('w = 20−2x = ' + q3W(x).toFixed(1), box.x0, ry + num * 1.8,
      { size: num, color: C.light, align: 'left', alpha: a, maxWidth: box.x1 - box.x0 });
    /* 面積の式（柵の式から面積の式をつくる） */
    text('S = x(20 − 2x)', box.x0, ry + num * 3.6,
      { size: num, color: C.indigo, align: 'left', alpha: a * 0.95, family: MATH_FONT,
        maxWidth: box.x1 - box.x0 });
  }

  /* 花壇問題の前提条件を画面上部に常設表示（q3-fence / q3-expand / q3-graph / q3-play） */
  function q3DrawCondBar(a) {
    if (a <= 0.01) return;
    var narrow = W < 620;
    var msg = narrow
      ? '条件：フェンス合計20m（壁除く3辺）'
      : '条件：長さ20mのフェンスで壁ぎわの3辺（縦x・横20−2x）を囲む';
    var fs = narrow ? Math.max(9.5, qAxisSize()) : fsNote();
    var y = narrow ? Math.max(10, H * 0.048) : H * 0.046;
    var maxW = W * 0.94;
    var tw = Math.min(maxW - 18, q3Measure(msg, fs, FONT));
    var bw = tw + (narrow ? 14 : 22);
    var bh = fs * 1.65;
    ctx.save();
    ctx.globalAlpha = a * 0.08;
    ctx.fillStyle = C.indigo;
    roundRectPath(W * 0.5 - bw / 2, y - bh / 2, bw, bh, Math.min(8, bh / 2));
    ctx.fill();
    ctx.globalAlpha = a * 0.30;
    ctx.strokeStyle = C.indigo;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
    text(msg, W * 0.5, y + 0.5, {
      size: fs, color: C.indigo, weight: 700, align: 'center',
      alpha: a, maxWidth: maxW - 14
    });
  }

  /* q3-fence：細長い形と平たい形を交互に見せ、面積が変わることを示す */
  function q3DrawFence(a) {
    var b = q3Boxes();
    q3DrawCondBar(a);
    q3PlanView(b.plan, S.q3FenceX, a * S.q3PlanA, { hatchA: S.q3AreaA });
    q3InfoPanel(b.info, S.q3FenceX, a * S.q3AreaA);
  }

  /* q3-graph：右に S(x) の放物線、頂点 (5,50) を朱で点灯 */
  function q3DrawGraph(a) {
    var b = q3Boxes(), as = qAxisSize();
    q3DrawCondBar(a);
    if (!b.narrow) q3PlanView(b.plan, Q3_VX, a, { plain: true });
    q3GraphDraw(b.graphFull, Q3_VX, a, { vertex: true });
    if (!b.narrow) {
      text('S(x) = −2(x−5)² + 50', b.graphFull.x0, b.graphFull.yT - as * 2.6 - qNumSize() * 0.6,
        { size: qNumSize(), color: C.indigo, align: 'left', alpha: a, family: MATH_FONT });
    }
  }

  /* q3-play：グラフ上の点（または花壇の縦辺）をドラッグして面積を探す */
  function q3DrawPlay(a) {
    var b = q3Boxes();
    var x = S.q3UserX;
    var hit = Math.abs(x - Q3_VX) <= 0.25;
    q3DrawCondBar(a);
    q3PlanView(b.plan, x, a, { hatchA: 1, handle: true });
    q3GraphDraw(b.graph, x, a, { point: true, hot: hit, maxNote: hit });
  }

  /* q3-expand：面積の式を「立式 → 展開 → 頂点がわかる形」の3行でスッキリ段階表示 */
  var Q3_EQ_ROLES = [
    '① 立式（縦 × 横）',
    '② 展開する',
    '③ 頂点がわかる形に書き換える'
  ];
  var Q3_EQ_LINES = [
    '面積 = x(20 − 2x)',
    '     = 20x − 2x²',
    '     = −2(x − 5)² + 50'
  ];
  /* 各行を出す時刻（ms）：立式 → 展開 → 頂点の形（音声の展開に合わせて段階表示） */
  var Q3_EQ_T = [400, 2600, 5200];

  function q3ExpandBoxes() {
    if (W < 620) {
      return {
        narrow: true,
        lines: { x0: W * 0.055, x1: W * 0.945, yT: H * 0.11, yB: H * 0.61 },
        prev: { x0: W * 0.08, x1: qSafeRight(W * 0.92), yT: H * 0.675, yB: H * 0.96 }
      };
    }
    return {
      narrow: false,
      lines: { x0: W * 0.065, x1: W * 0.56, yT: H * 0.13, yB: H * 0.90 },
      prev: { x0: W * 0.585, x1: qSafeRight(W * 0.96), yT: H * 0.20, yB: H * 0.88 }
    };
  }

  /* 完成形の概形：頂点 (5,50)・軸 x=5 の小さな放物線 */
  function q3DrawMiniParabola(box, a) {
    if (a <= 0.01) return;
    var f = fx(), as = qAxisSize(), num = qNumSize();
    var xMin = Q3_XMIN, xMax = Q3_XMAX, vMax = 57, i;
    var X = function (v) { return box.x0 + (box.x1 - box.x0) * (v - xMin) / (xMax - xMin); };
    var Y = function (s) { return box.yB - (box.yB - box.yT) * s / vMax; };
    var vx = X(Q3_VX), vy = Y(Q3_TOP);

    /* x 軸と、軸 x=5（破線） */
    inkPts([[box.x0, box.yB], [box.x1, box.yB]],
      { color: C.light, width: 1.1, jitter: 0.15, seed: 760, alpha: a * 0.6 });
    inkPts([[vx, box.yB], [vx, vy]],
      { color: C.light, width: 1, jitter: 0.1, seed: 761, alpha: a * 0.55, dash: [3, 4] });

    /* 放物線（x∈[1,9]） */
    var pts = [];
    for (i = 0; i <= 80; i++) {
      var v = xMin + (xMax - xMin) * i / 80;
      pts.push([X(v), Y(q3S(v))]);
    }
    inkPts(pts, { color: C.ink, width: Math.max(1.6, 1.9 * f), jitter: 0.25, seed: 762, alpha: a });

    /* 頂点（朱の点）とラベル */
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = C.verm;
    ctx.beginPath();
    ctx.arc(vx, vy, Math.max(2.8, 3.6 * f), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    text('頂点 (5, 50)', vx + as * 0.8, vy,
      { size: num, color: C.verm, weight: 700, align: 'left', alpha: a });
    text('x = 5', vx + as * 0.6, box.yB - as * 1.2,
      { size: as, color: C.light, align: 'left', alpha: a * 0.9 });
  }

  function q3DrawExpand(a) {
    var b = q3ExpandBoxes();
    var as = qAxisSize();
    q3DrawCondBar(a);
    /* 1280で約16.6px、狭幅でも13px。3行構成なので役割ラベル＋式でゆったり配置 */
    var eqFs = Math.max(13, 14.8 * fx());
    var blockH = eqFs * (b.narrow ? 2.35 : 2.95);
    var bh = b.lines.yB - b.lines.yT;
    var need = blockH * Q3_EQ_LINES.length;
    var y0 = b.lines.yT + Math.max(0, (bh - need) / 2) + eqFs * 1.05;
    var maxLineW = Math.max(120, b.lines.x1 - b.lines.x0);
    var i;

    for (i = 0; i < Q3_EQ_LINES.length; i++) {
      var av = S.q3EqA[i] || 0;
      if (av <= 0.01) continue;
      var y = y0 + blockH * i;
      var last = (i === Q3_EQ_LINES.length - 1);
      /* 各行の役割ラベル（日本語で目的が一目でわかるように） */
      text(Q3_EQ_ROLES[i], b.lines.x0, y - eqFs * 1.05, {
        size: as, align: 'left', alpha: a * av * 0.92,
        weight: last ? 700 : 600,
        color: last ? C.verm : C.light,
        maxWidth: maxLineW
      });
      var wpx = Math.min(maxLineW, q3Measure(Q3_EQ_LINES[i], eqFs, MATH_FONT));
      if (last) {
        /* 最後の行（頂点の形）は朱の下地で強調する */
        ctx.save();
        ctx.globalAlpha = a * av * 0.10;
        ctx.fillStyle = C.verm;
        roundRectPath(b.lines.x0 - eqFs * 0.3, y - eqFs * 0.65,
          wpx + eqFs * 0.6, eqFs * 1.45, eqFs * 0.3);
        ctx.fill();
        ctx.restore();
      }
      text(Q3_EQ_LINES[i], b.lines.x0, y + eqFs * 0.08, {
        size: eqFs, align: 'left', alpha: a * av,
        weight: last ? 700 : 600,
        color: last ? C.verm : C.ink,
        family: MATH_FONT,
        maxWidth: maxLineW
      });
    }

    /* 3行目（頂点の形）が出たら、右（狭幅は下）に概形と「x=5mで最大50m²」の結論を添える */
    var lastA = S.q3EqA[2] || 0;
    q3DrawMiniParabola(b.prev, a * lastA);
    if (lastA > 0.02) {
      text('x = 5m のとき 最大 50m²', (b.prev.x0 + b.prev.x1) / 2, b.prev.yT - eqFs * 0.75, {
        size: qNumSize(), color: C.verm, weight: 700, align: 'center', alpha: a * lastA,
        maxWidth: b.prev.x1 - b.prev.x0 + 24
      });
    }
  }

  /* q3-arch：放物線がアーチ橋の線画へ重なり、荷重が両端へ伝わる */
  function q3ArchBox() {
    var narrow = W < 620;
    return narrow
      ? { x0: W * 0.10, x1: qSafeRight(W * 0.94), yT: H * 0.26, yB: H * 0.87 }
      : { x0: W * 0.12, x1: qSafeRight(W * 0.92), yT: H * 0.22, yB: H * 0.85 };
  }
  function q3DrawArch(a) {
    var box = q3ArchBox(), f = fx(), as = qAxisSize(), num = qNumSize();
    var xMax = 10, yMax = 57, i;
    var X = function (v) { return box.x0 + (box.x1 - box.x0) * (v / xMax); };
    var Y = function (v) { return box.yB - (box.yB - box.yT) * (v / yMax); };
    /* 地面 */
    inkPts([[box.x0, box.yB], [box.x1, box.yB]],
      { color: C.light, width: 1.2, jitter: 0.2, seed: 740, alpha: a * 0.5 });
    /* 放物線（＝アーチ） */
    var pts = [];
    for (i = 0; i <= 80; i++) {
      var v = Q3_XMIN + (Q3_XMAX - Q3_XMIN) * i / 80;
      pts.push([X(v), Y(q3S(v))]);
    }
    inkPts(partial(pts, S.q3ArchA),
      { color: C.ink, width: Math.max(2, 2.4 * f), jitter: 0.3, seed: 741, alpha: a });
    /* 橋（橋面・橋脚・つり材） */
    var bA = a * S.q3BridgeA;
    if (bA > 0.01) {
      inkPts([[X(0.3), Y(50)], [X(9.7), Y(50)]],
        { color: C.ink, width: Math.max(2.6, 3.2 * f), jitter: 0.2, seed: 742, alpha: bA });
      inkPts([[X(0.3), Y(52.4)], [X(9.7), Y(52.4)]],
        { color: C.ink, width: Math.max(1.2, 1.5 * f), jitter: 0.2, seed: 743, alpha: bA * 0.8 });
      inkPts([[X(1), Y(18)], [X(1), Y(0)]],
        { color: C.ink, width: Math.max(1.6, 2 * f), jitter: 0.2, seed: 744, alpha: bA });
      inkPts([[X(9), Y(18)], [X(9), Y(0)]],
        { color: C.ink, width: Math.max(1.6, 2 * f), jitter: 0.2, seed: 745, alpha: bA });
      var hx = [2, 3, 4, 6, 7, 8];
      for (i = 0; i < hx.length; i++) {
        inkPts([[X(hx[i]), Y(q3S(hx[i]))], [X(hx[i]), Y(50)]],
          { color: C.light, width: 1, jitter: 0.1, seed: 746 + i, alpha: bA * 0.75 });
      }
      /* 橋面の上の均等荷重矢印と重ならないよう、アーチ内側の空きスペースへ配置 */
      text('アーチ橋', X(5), Y(31), { size: num, color: C.ink, weight: 700, alpha: bA });
    }
    /* 橋面全体にかかる均等な重さ（下向き矢印）＋カーブに沿って両端の柱へ伝わる矢印 */
    var lA = a * S.q3LoadA;
    if (lA > 0.01) {
      var loadTopY = Y(52.4) - Math.max(16, H * 0.065);
      var loadBotY = Y(52.4) - 3;
      var lxPts = [2.0, 3.5, 5.0, 6.5, 8.0];
      for (i = 0; i < lxPts.length; i++) {
        lineWithArrow(X(lxPts[i]), loadTopY, X(lxPts[i]), loadBotY, C.indigo,
          Math.max(1.3, 1.5 * f), lA * 0.88);
      }
      text('均等な重さ（橋面全体）', X(5), Math.max(as * 1.1, loadTopY - as * 1.1),
        { size: as, color: C.indigo, weight: 700, alpha: lA, maxWidth: (box.x1 - box.x0) * 0.9 });
      var off = qAxisSize() * 0.8;
      var pairs = [[4.3, 2.2], [5.7, 7.8]];
      for (i = 0; i < 2; i++) {
        var xa = pairs[i][0], xb = pairs[i][1];
        lineWithArrow(X(xa), Y(q3S(xa)) + off, X(xb), Y(q3S(xb)) + off, C.verm,
          Math.max(1.6, 1.9 * f), lA);
      }
      text('カーブに沿って両端の柱へ伝わる', X(5), Y(16),
        { size: as, color: C.verm, weight: 700, alpha: lA, maxWidth: (box.x1 - box.x0) * 0.72 });
    }
  }

  /* ================================================================== */
  /* 二次関数 Scene 4「光と電波を一点に集める」の本描画                  */
  /*   鏡面 y=x²/4（焦点距離1）。x・y を同じ縮尺にして角度を正しく見せる */
  /* ================================================================== */
  function q4Geo(opt) {
    opt = opt || {};
    var narrow = W < 620;
    var rs = qDragReserve();
    /* 既定は入射光まで含めた余白（横5.2・縦2.55単位）。断面図だけの場面は詰める */
    var xSpan = opt.xSpan || 5.2, vSpan = opt.vSpan || 2.55;
    var vMid = opt.vCenter == null ? 1.08 : opt.vCenter;
    var yT = H * (opt.yT == null ? (narrow ? 0.22 : 0.18) : opt.yT);
    var yB = (narrow ? H * 0.84 : H * 0.85) - rs;
    var ml = opt.padX == null ? (narrow ? 0.07 : 0.10) : opt.padX;
    var box = { x0: W * ml, x1: qSafeRight(W * (1 - ml)), yT: yT, yB: yB };
    var s = Math.min((box.x1 - box.x0) / xSpan, (box.yB - box.yT) / vSpan);
    var cx = (box.x0 + box.x1) / 2, cy = (box.yT + box.yB) / 2;
    return {
      box: box, s: s, cx: cx, cy: cy,
      X: function (x) { return cx + x * s; },
      Y: function (y) { return cy - (y - vMid) * s; },
      xInv: function (px) { return (px - cx) / s; }
    };
  }

  function q4DrawMirror(g, a, frac) {
    if (a <= 0.01) return;
    var pts = [], i;
    for (i = 0; i <= 100; i++) {
      var x = -Q4_RIM + 2 * Q4_RIM * i / 100;
      pts.push([g.X(x), g.Y(q4Mirror(x))]);
    }
    inkPts(partial(pts, frac == null ? 1 : frac),
      { color: C.ink, width: Math.max(2, 2.3 * fx()), jitter: 0.3, seed: 751, alpha: a });
  }

  function q4DrawFocus(g, a, opt) {
    if (a <= 0.01) return;
    opt = opt || {};
    var f = fx(), as = qAxisSize();
    var px = g.X(0), py = g.Y(Q4_FY);
    if (opt.glow) {
      ctx.save();
      ctx.globalAlpha = a * (REDUCED ? 0.12 : 0.10 + 0.07 * Math.sin(S.now / 300));
      ctx.fillStyle = C.verm;
      ctx.beginPath();
      ctx.arc(px, py, Math.max(7, 10 * f), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = C.verm;
    ctx.beginPath();
    ctx.arc(px, py, Math.max(2.6, 3.4 * f), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    /* ラベルは反射光に重ねない（q4-play は光が来る側と反対へ逃がす） */
    var lx = px + as * 1.0, ly = py + as * 2.3, la = 'left';
    if (opt.side === 'left') { lx = px - as * 1.2; ly = py + as * 0.7; la = 'right'; }
    else if (opt.side === 'right') { lx = px + as * 1.2; ly = py + as * 0.7; la = 'left'; }
    text('焦点 F', lx, ly,
      { size: as, color: C.verm, align: la, alpha: a, weight: 700 });
  }

  /* 入射光（上から）と、鏡面で反射して必ず F を通る光 */
  function q4DrawWorkingRay(g, x0, a, prog, opt) {
    opt = opt || {};
    var f = fx();
    var px = g.X(x0), py = g.Y(q4Mirror(x0));
    var topY = g.Y(2.42);
    var fx0 = g.X(0), fy0 = g.Y(Q4_FY);
    var inc = partial([[px, topY], [px, py]], clamp(prog * 1.5, 0, 1));
    inkPts(inc, { color: C.ink, width: Math.max(1.5, 1.8 * f), jitter: 0.2, seed: 752, alpha: a });
    var ref = partial([[px, py], [fx0, fy0]], clamp((prog - 0.45) / 0.55, 0, 1));
    inkPts(ref, {
      color: opt.hot ? C.verm : C.ink,
      width: Math.max(1.6, 1.9 * f), jitter: 0.25, seed: 753, alpha: a
    });
    if (opt.arrow && prog > 0.5) {
      lineWithArrow(px, py + (topY - py) * 0.22, px, py, C.ink,
        Math.max(1.2, 1.4 * f), a * 0.9);
    }
  }

  function q4Arc(cx, cy, r, a0, a1, color, alpha) {
    var d = a1 - a0, i;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    for (i = 0; i <= 10; i++) {
      var t = a0 + d * i / 10;
      var x = cx + Math.cos(t) * r, y = cy + Math.sin(t) * r;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  }

  /* 接線・法線と「入射角＝反射角」の印（1本だけ補助表示） */
  function q4DrawGuides(g, x0, a) {
    if (a <= 0.01) return;
    var as = qAxisSize();
    var px = g.X(x0), py = g.Y(q4Mirror(x0));
    var m = q4Slope(x0);
    var L = Math.sqrt(1 + m * m);
    var dx = 0.55 / L, dy = m * dx;
    /* 接線 */
    inkPts([[g.X(x0 - dx), g.Y(q4Mirror(x0) - dy)], [g.X(x0 + dx), g.Y(q4Mirror(x0) + dy)]],
      { color: C.light, width: 1.2, jitter: 0.15, seed: 754, alpha: a * 0.9, dash: [4, 4] });
    /* 法線（接線 (1, m) に直交する方向 (-m, 1)） */
    var nx = -m * 0.34 / L, ny = 0.34 / L;
    inkPts([[g.X(x0 - nx), g.Y(q4Mirror(x0) - ny)], [g.X(x0 + nx), g.Y(q4Mirror(x0) + ny)]],
      { color: C.light, width: 1.2, jitter: 0.15, seed: 755, alpha: a * 0.9, dash: [4, 4] });
    /* 入射角＝反射角（法線をはさんで同じ大きさの弧） */
    var angUp = -Math.PI / 2;
    var angN = Math.atan2(-1, -m);
    var angR = Math.atan2(-(Q4_FY - q4Mirror(x0)), 0 - x0);
    var r = as * 1.9;
    q4Arc(px, py, r, angUp, angN, C.verm, a * 0.85);
    q4Arc(px, py, r, angN, angR, C.verm, a * 0.85);
  }

  /* 衛星アンテナの線画（断面図へ変化する前の姿） */
  function q4Antenna(g, a) {
    if (a <= 0.01) return;
    var f = fx(), as = qAxisSize();
    var cx = g.cx, cy = g.cy;
    var w = Math.min(W * 0.38, H * 0.7);
    var rimY = cy - w * 0.06;
    var pts = [], i;
    for (i = 0; i <= 30; i++) {
      var t = -1 + 2 * i / 30;
      pts.push([cx + t * w / 2, rimY + (1 - t * t) * w * 0.16]);
    }
    inkPts(pts, { color: C.ink, width: Math.max(2, 2.3 * f), jitter: 0.3, seed: 760, alpha: a });
    ctx.save();
    ctx.globalAlpha = a * 0.7;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = Math.max(1.1, 1.3 * f);
    ctx.beginPath();
    ctx.ellipse(cx, rimY, w / 2, Math.max(3, w * 0.075), 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    /* 受信部の腕 */
    var feedY = rimY - w * 0.2;
    inkPts([[cx + w * 0.36, rimY + w * 0.03], [cx, feedY]],
      { color: C.ink, width: Math.max(1.2, 1.4 * f), jitter: 0.2, seed: 761, alpha: a * 0.85 });
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = C.cream;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(cx, feedY, Math.max(2.6, 3.4 * f), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    /* 支柱 */
    inkPts([[cx, rimY + w * 0.16], [cx, cy + H * 0.26]],
      { color: C.ink, width: Math.max(1.6, 1.9 * f), jitter: 0.2, seed: 762, alpha: a * 0.85 });
    text('衛星アンテナ', cx, Math.min(cy + H * 0.30, H * 0.95),
      { size: qNumSize(), color: C.light, alpha: a });
  }

  /* q4-dish：アンテナの線画が断面図（上に開く放物線）へ変わる */
  function q4DrawDishStep(a) {
    /* 断面図だけの場面なので、縦の余白を詰めて図をステージ中央へ寄せる */
    var g = q4Geo({ xSpan: 4.5, vSpan: 1.75, vCenter: 0.5, yT: 0.13 });
    var as = qAxisSize(), num = qNumSize();
    if (S.q4DishA > 0.01) q4Antenna(g, a * S.q4DishA);
    if (S.q4ParA > 0.01) {
      q4DrawMirror(g, a * S.q4ParA, 1);
      q4DrawFocus(g, a * S.q4FocusA, {});
      /* ラベルは図のすぐ外側（8〜20px）に置く */
      var rimY = g.Y(q4Mirror(Q4_RIM));
      var lab = '放物線', labW = q3Measure(lab, num, FONT);
      text(lab, Math.min(g.X(Q4_RIM) + as * 0.9, g.box.x1 - labW),
        rimY + as * 0.5,
        { size: num, color: C.indigo, align: 'left', alpha: a * S.q4ParA, weight: 700 });
      text('断面', g.X(-Q4_RIM) - as * 0.9, rimY + as * 0.4,
        { size: as, color: C.light, align: 'right', alpha: a * S.q4NoteA });
    }
  }

  /* q4-reflect：5本の平行光線がすべて F に集まる */
  function q4DrawReflect(a) {
    var g = q4Geo(), as = qAxisSize(), num = qNumSize();
    q4DrawMirror(g, a, 1);
    var xs = [-2.0, -1.0, 0, 1.0, 2.0], i;
    for (i = 0; i < xs.length; i++) {
      q4DrawWorkingRay(g, xs[i], a, S.q4RayP[i], { arrow: true });
    }
    if (S.q4GuideA > 0.01) q4DrawGuides(g, 1.5, a * S.q4GuideA);
    q4DrawFocus(g, a * S.q4FocusA, { glow: S.q4GuideA > 0.5 });
    text('放物線のカーブ', g.box.x1, g.box.yB - as * 0.7,
      { size: as, color: C.indigo, align: 'right', alpha: a, weight: 700 });
    text('入射角＝反射角', g.box.x0, g.box.yB - as * 0.7,
      { size: as, color: C.light, align: 'left', alpha: a * S.q4GuideA });
  }

  /* q4-play：ドラッグしても反射光はいつも F を通る */
  function q4DrawPlay(a) {
    var g = q4Geo(), f = fx(), as = qAxisSize(), num = qNumSize();
    var x0 = S.q4UserX;
    q4DrawMirror(g, a, 1);
    q4DrawWorkingRay(g, x0, a, 1, { hot: true, arrow: true });
    q4DrawGuides(g, x0, a);
    q4DrawFocus(g, a, { glow: true, side: x0 >= 0 ? 'left' : 'right' });
    text('放物線の鏡', g.box.x1, g.box.yB - as * 0.7,
      { size: as, color: C.indigo, align: 'right', alpha: a, weight: 700 });
    text('入射角＝反射角', g.box.x0, g.box.yB - as * 0.7,
      { size: as, color: C.light, align: 'left', alpha: a });
    /* ドラッグの手がかり（入射光の上端） */
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = C.ink;
    ctx.beginPath();
    ctx.arc(g.X(x0), g.Y(2.42), Math.max(2.6, 3.4 * f), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    text('ここをドラッグ', g.X(x0) + as * 0.6, g.Y(2.42) + as * 1.4,
      { size: as, color: C.light, align: 'left', alpha: a * 0.9 });
  }

  /* q4-light：放物面を横向き（左が鏡・右が前方）に置いた車のライト。
     焦点の電球から出た光が鏡で反射し、右へ平行ビームになる */
  function q4DrawLight(a) {
    var narrow = W < 620, f = fx(), as = qAxisSize(), num = qNumSize();
    var rs = qDragReserve();
    var box = {
      x0: W * (narrow ? 0.05 : 0.09), x1: qSafeRight(W * (1 - (narrow ? 0.05 : 0.09))),
      yT: H * (narrow ? 0.13 : 0.14), yB: (narrow ? H * 0.84 : H * 0.88) - rs
    };
    /* u：鏡の軸方向（右が前方）／v：上下。鏡は u = v²/4、焦点は u=1 */
    var A = 1.5;                       /* 鏡の口径の半分（v） */
    var beamLen = narrow ? 1.3 : 1.7;
    var uEnd = 1 + beamLen;
    var s = Math.min((box.x1 - box.x0) / (uEnd + 0.3), (box.yB - box.yT) / (2 * A + 0.4));
    var ox = (box.x0 + box.x1) / 2 - (uEnd / 2) * s;
    var oy = (box.yT + box.yB) / 2;
    var X = function (u) { return ox + u * s; }, Y = function (v) { return oy - v * s; };
    var mirU = function (v) { return v * v / 4; };
    var i, v;
    /* 鏡（右に開く放物線） */
    var pts = [];
    for (i = 0; i <= 70; i++) {
      v = -A + 2 * A * i / 70;
      pts.push([X(mirU(v)), Y(v)]);
    }
    inkPts(pts, { color: C.ink, width: Math.max(2, 2.3 * f), jitter: 0.3, seed: 790, alpha: a });
    /* 3本のビーム（焦点 → 鏡 → 前方へ平行） */
    var vs = [-1.15, 0, 1.15], bEnd = X(uEnd);
    for (i = 0; i < vs.length; i++) {
      var vv = vs[i], mu = mirU(vv);
      var p = clamp(S.q4BeamA * 1.6 - i * 0.08, 0, 1);
      inkPts(partial([[X(1), Y(0)], [X(mu), Y(vv)]], clamp(p * 1.5, 0, 1)),
        { color: C.light, width: Math.max(1.3, 1.5 * f), jitter: 0.2, seed: 770 + i, alpha: a });
      var bp = clamp((p - 0.4) / 0.6, 0, 1);
      if (bp > 0.02) {
        inkPts(partial([[X(mu), Y(vv)], [bEnd, Y(vv)]], bp),
          { color: C.ink, width: Math.max(1.4, 1.7 * f), jitter: 0.2, seed: 780 + i, alpha: a });
        if (bp > 0.85) {
          lineWithArrow(bEnd - as * 1.1, Y(vv), bEnd, Y(vv), C.ink,
            Math.max(1.2, 1.4 * f), a * 0.85);
        }
      }
    }
    /* 電球（焦点） */
    if (S.q4BulbA > 0.01) {
      var bx = X(1), by = Y(0);
      ctx.save();
      ctx.globalAlpha = a * S.q4BulbA * (REDUCED ? 0.9 : 0.8 + 0.2 * Math.sin(S.now / 240));
      ctx.fillStyle = C.verm;
      ctx.beginPath();
      ctx.arc(bx, by, Math.max(4, 5.4 * f), 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = a * S.q4BulbA * 0.16;
      ctx.beginPath();
      ctx.arc(bx, by, Math.max(10, 14 * f), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      text('電球は焦点に', bx + as * 0.9, by + as * 1.8,
        { size: as, color: C.verm, align: 'left', alpha: a * S.q4BulbA });
    }
    /* 注記・ビームの名前は図の近くに置く（横向き鏡なので y=x²/4 は出さない） */
    text('放物線の鏡', X(mirU(-A)), Y(-A) + as * 1.4,
      { size: as, color: C.indigo, align: 'center', weight: 700, alpha: a });
    text('平行ビーム', X(uEnd * 0.82), Y(1.15) - as * 1.4,
      { size: as, color: C.ink, align: 'center', alpha: a * S.q4BeamA, weight: 700 });
    text('車のライト・懐中電灯', box.x0, box.yB - as * 0.9,
      { size: as, color: C.light, align: 'left', alpha: a * S.q4NoteA });
  }

  /* ================================================================== */
  /* 二次関数 Scene 5「軌道の予測と、データの当てはめ」の本描画          */
  /* ================================================================== */
  function q5SportBox() {
    var narrow = W < 620;
    return narrow
      ? { x0: W * 0.13, x1: qSafeRight(W * 0.95), yT: H * 0.22, yB: H * 0.80 }
      : { x0: W * 0.10, x1: qSafeRight(W * 0.93), yT: H * 0.16, yB: H * 0.82 };
  }

  /* q5-sport：30°・45°・60° の弾道が順に描かれ、45° が最長 */
  function q5DrawSport(a) {
    var box = q5SportBox(), f = fx(), as = qAxisSize(), num = qNumSize();
    var xMax = 44, yMax = 17, i, d;
    var X = function (v) { return box.x0 + (box.x1 - box.x0) * (v / xMax); };
    var Y = function (v) { return box.yB - (box.yB - box.yT) * (v / yMax); };
    inkPts([[box.x0, box.yB], [box.x1, box.yB]],
      { color: C.ink, width: Math.max(1.4, 1.6 * f), jitter: 0.2, seed: 801, alpha: a });
    for (d = 0; d <= 40; d += 10) {
      inkPts([[X(d), box.yB], [X(d), box.yB + as * 0.4]],
        { color: C.light, width: 1, jitter: 0.08, seed: 802 + d, alpha: a * 0.8 });
      text(d === 40 ? '40m' : String(d), X(d), box.yB + as * 1.05,
        { size: as, color: C.light, alpha: a, align: d === 0 ? 'left' : 'center' });
    }
    var colors = [C.light, C.verm, C.light];
    var widths = [1.5, 2.4, 1.5];
    for (i = 0; i < 3; i++) {
      var th = Q5_ANG[i], R = q5Range(th), pts = [], k;
      for (k = 0; k <= 60; k++) {
        var xv = R * k / 60;
        pts.push([X(xv), Y(Math.max(0, q5Y(th, xv)))]);
      }
      inkPts(partial(pts, S.q5R[i]), {
        color: colors[i], width: Math.max(widths[i], widths[i] * f),
        jitter: 0.25, seed: 810 + i, alpha: a * (i === 1 ? 1 : 0.85)
      });
      if (S.q5R[i] > 0.98) {
        ctx.save();
        ctx.globalAlpha = a;
        ctx.fillStyle = colors[i];
        ctx.beginPath();
        ctx.arc(X(R), Y(0), Math.max(2, 2.6 * f), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    /* 飛距離の数値（右上にまとめて、着地点の重なりを避ける） */
    if (S.q5LblA > 0.01) {
      var lx = box.x1, ly = box.yT + as * 0.7;
      for (i = 0; i < 3; i++) {
        var lab = Q5_ANG[i] + '°  ' + q5Range(Q5_ANG[i]).toFixed(1) + 'm';
        text(lab, lx, ly + i * as * 1.55, {
          size: as, color: i === 1 ? C.verm : C.light, align: 'right',
          weight: i === 1 ? 700 : 600, alpha: a * S.q5LblA
        });
      }
      text('45° がいちばん遠い', lx, ly + 3 * as * 1.55,
        { size: as, color: C.verm, align: 'right', weight: 700, alpha: a * S.q5LblA });
    }
    if (box.yT > num * 3) {
      text('初速 20m/s', box.x0 + as * 0.2, box.yT - as * 0.9,
        { size: as, color: C.light, align: 'left', alpha: a * 0.8 });
    }
  }

  function q5FitBoxes() {
    var narrow = W < 620;
    if (narrow) {
      return {
        narrow: true,
        scatter: { x0: W * 0.14, x1: qSafeRight(W * 0.94), yT: H * 0.13, yB: H * 0.41 },
        ek: { x0: W * 0.14, x1: qSafeRight(W * 0.94), yT: H * 0.61, yB: H * 0.86 }
      };
    }
    return {
      narrow: false,
      scatter: { x0: W * 0.075, x1: W * 0.43, yT: H * 0.22, yB: H * 0.78 },
      ek: { x0: W * 0.57, x1: qSafeRight(W * 0.945), yT: H * 0.22, yB: H * 0.78 }
    };
  }

  /* 散布図＋直線＋ズレの2乗（左）／試した直線の傾き vs ズレの2乗の合計（右） */
  function q5DrawFit(a) {
    var b = q5FitBoxes(), f = fx(), as = qAxisSize(), num = qNumSize();
    var step = S.q5Step | 0;
    var nPts = (step === 3 && S.q5OutA > 0.5) ? 6 : 5;
    var pts = q5Pts(nPts);
    var k = S.q5LineK, i;
    var sb = b.scatter, yTop = nPts > 5 ? 11 : 7;
    var SX = function (v) { return sb.x0 + (sb.x1 - sb.x0) * (v / 6.6); };
    var SY = function (v) { return sb.yB - (sb.yB - sb.yT) * (v / yTop); };

    /* ---- 左（上）：データの点と直線 ---- */
    text('① データと直線', (sb.x0 + sb.x1) / 2, b.narrow ? H * 0.055 : H * 0.075,
      { size: b.narrow ? num : fsTitle(), weight: 700, color: C.ink, align: 'center', alpha: a, maxWidth: sb.x1 - sb.x0 + 20 });

    inkPts([[sb.x0, sb.yB], [sb.x1, sb.yB]],
      { color: C.ink, width: Math.max(1.3, 1.5 * f), jitter: 0.2, seed: 820, alpha: a });
    inkPts([[sb.x0, sb.yB], [sb.x0, sb.yT]],
      { color: C.ink, width: Math.max(1.3, 1.5 * f), jitter: 0.2, seed: 821, alpha: a });
    text('例：売上（y）', sb.x0, sb.yT - as * 0.95,
      { size: as, color: C.light, align: 'left', alpha: a, maxWidth: sb.x1 - sb.x0 });
    text('例：気温（x）', (sb.x0 + sb.x1) / 2, sb.yB + as * 2.25,
      { size: as, color: C.light, align: 'center', alpha: a, maxWidth: sb.x1 - sb.x0 });
    var xt = [0, 2, 4, 6];
    for (i = 0; i < xt.length; i++) {
      inkPts([[SX(xt[i]), sb.yB], [SX(xt[i]), sb.yB + as * 0.35]],
        { color: C.ink, width: 1, jitter: 0.08, seed: 822 + i, alpha: a * 0.75 });
      text(String(xt[i]), SX(xt[i]), sb.yB + as * 1.0,
        { size: as, color: C.light, alpha: a, align: i === 0 ? 'left' : 'center' });
    }
    var yt = nPts > 5 ? [0, 5, 10] : [0, 5];
    for (i = 0; i < yt.length; i++) {
      inkPts([[sb.x0 - as * 0.3, SY(yt[i])], [sb.x0, SY(yt[i])]],
        { color: C.ink, width: 1, jitter: 0.08, seed: 826 + i, alpha: a * 0.75 });
      text(String(yt[i]), sb.x0 - as * 0.5, SY(yt[i]),
        { size: as, color: C.light, align: 'right', alpha: a });
    }

    /* 初期段階（step 1）：点と直線の縦のズレ（＋ズレ／−ズレ）を可視化 */
    if (step === 1) {
      var devA = clamp(1 - S.q5SqA * 0.85, 0.15, 1);
      for (i = 0; i < nPts; i++) {
        var dpx = pts[i][0], dpy = pts[i][1], dv = dpy - k * dpx;
        if (Math.abs(dv) < 0.05) continue;
        inkPts([[SX(dpx), SY(dpy)], [SX(dpx), SY(k * dpx)]], {
          color: dv >= 0 ? C.verm : C.indigo,
          width: Math.max(1.5, 1.8 * f), jitter: 0.12, seed: 870 + i,
          alpha: a * devA * 0.9, dash: [3, 3]
        });
      }
      if (S.q5SqA < 0.85) {
        var lblA = a * clamp(1 - S.q5SqA / 0.85, 0, 1);
        text('＋ズレ', SX(3) - as * 0.45, SY((5 + 3 * k) / 2),
          { size: as, color: C.verm, weight: 700, align: 'right', alpha: lblA });
        text('−ズレ', SX(4) + as * 0.45, SY((4 + 4 * k) / 2),
          { size: as, color: C.indigo, weight: 700, align: 'left', alpha: lblA });
      }
    }

    /* ズレの2乗（正方形）。右にはみ出す点は左へ張る */
    if (S.q5SqA > 0.01) {
      for (i = 0; i < nPts; i++) {
        var pxi = pts[i][0], pyi = pts[i][1], dev = pyi - k * pxi;
        var side = (pxi + Math.abs(dev) > 6.5) ? -Math.abs(dev) : Math.abs(dev);
        var x1 = SX(pxi), y1 = SY(pyi), y2 = SY(k * pxi), x2 = SX(pxi + side);
        ctx.save();
        ctx.globalAlpha = a * S.q5SqA * (i === 5 ? 1 : 0.9);
        ctx.fillStyle = i === 5 ? 'rgba(217,78,65,0.16)' : 'rgba(43,91,132,0.13)';
        ctx.strokeStyle = i === 5 ? 'rgba(217,78,65,0.5)' : 'rgba(43,91,132,0.48)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y1);
        ctx.lineTo(x2, y2);
        ctx.lineTo(x1, y2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      if (!b.narrow && step <= 2) {
        text('□＝ズレの2乗', sb.x1, sb.yB - as * 0.8,
          { size: as, color: C.indigo, align: 'right', alpha: a * S.q5SqA * 0.9 });
      }
    }
    /* 直線（枠の上端で切る） */
    var kEnd = Math.min(6.6, yTop / Math.max(k, 0.05));
    inkPts([[SX(0), SY(0)], [SX(kEnd), SY(k * kEnd)]],
      { color: C.verm, width: Math.max(1.8, 2.1 * f), jitter: 0.25, seed: 830, alpha: a });
    /* 直線の傾きを日本語で表示 */
    text('直線の傾き ' + k.toFixed(2), sb.x0 + as * 0.6, sb.yT + as * 0.9,
      { size: num, color: C.verm, weight: 700, align: 'left', alpha: a, maxWidth: sb.x1 - sb.x0 - as });

    /* 点（外れ値は朱） */
    for (i = 0; i < nPts; i++) {
      var isOut = (i === 5);
      ctx.save();
      ctx.globalAlpha = a * (isOut ? S.q5OutA : 1);
      ctx.fillStyle = isOut ? C.verm : C.ink;
      ctx.beginPath();
      ctx.arc(SX(pts[i][0]), SY(pts[i][1]), Math.max(2.4, 3.1 * f), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    if (step === 3) {
      var outAlpha = a * S.q5OutA;
      if (!b.narrow) {
        text('外れ値', SX(6) - as * 0.7, SY(10) - as * 1.1,
          { size: as, color: C.verm, weight: 700, align: 'right', alpha: outAlpha });
      }
      text('外れ値に引っ張られる', sb.x0 + as * 0.6, sb.yT + as * 2.45,
        { size: as, color: C.verm, weight: 700, align: 'left', alpha: a * S.q5NoteA, maxWidth: sb.x1 - sb.x0 - as });
    }

    /* ---- 左右の橋渡し（PC時：左の傾きと誤差 → 右グラフの1点へ） ---- */
    if (!b.narrow) {
      var mx = (sb.x1 + b.ek.x0) / 2;
      var my = (sb.yT + sb.yB) / 2;
      lineWithArrow(sb.x1 + W * 0.025, my, b.ek.x0 - W * 0.032, my, C.indigo, Math.max(1.5, 1.8 * f), a * 0.75);
      text('傾きごとの', mx, my - as * 1.8, { size: as, color: C.indigo, align: 'center', alpha: a * 0.85 });
      text('誤差を記録', mx, my - as * 0.65, { size: as, color: C.indigo, align: 'center', alpha: a * 0.85 });
    }

    /* ---- 右（下）：横軸＝試した直線の傾き、縦軸＝ズレの2乗の合計 ---- */
    var eb = b.ek, kMin = 0.75, kMax = 1.75, eMax = 12;
    var EX = function (v) { return eb.x0 + (eb.x1 - eb.x0) * ((v - kMin) / (kMax - kMin)); };
    var EY = function (v) { return eb.yB - (eb.yB - eb.yT) * (v / eMax); };

    text('② 傾きごとの誤差の合計', (eb.x0 + eb.x1) / 2, b.narrow ? H * 0.505 : H * 0.075,
      { size: b.narrow ? num : fsTitle(), weight: 700, color: C.ink, align: 'center', alpha: a, maxWidth: eb.x1 - eb.x0 + 24 });

    inkPts([[eb.x0, eb.yB], [eb.x1, eb.yB]],
      { color: C.ink, width: Math.max(1.3, 1.5 * f), jitter: 0.2, seed: 840, alpha: a });
    inkPts([[eb.x0, eb.yB], [eb.x0, eb.yT - as * 0.2]],
      { color: C.ink, width: Math.max(1.3, 1.5 * f), jitter: 0.2, seed: 841, alpha: a });
    /* 日本語の軸ラベルを明確に表示 */
    text('ズレの2乗の合計', eb.x0, eb.yT - as * 0.95,
      { size: as, color: C.indigo, weight: 700, align: 'left', alpha: a, maxWidth: eb.x1 - eb.x0 });
    text('試した直線の傾き', (eb.x0 + eb.x1) / 2, eb.yB + as * 2.25,
      { size: as, color: C.ink, weight: 700, align: 'center', alpha: a, maxWidth: eb.x1 - eb.x0 });

    var kt = [0.8, 1.0, 1.2, 1.4, 1.6];
    for (i = 0; i < kt.length; i++) {
      inkPts([[EX(kt[i]), eb.yB], [EX(kt[i]), eb.yB + as * 0.35]],
        { color: C.ink, width: 1, jitter: 0.08, seed: 842 + i, alpha: a * 0.75 });
      text(kt[i].toFixed(1), EX(kt[i]), eb.yB + as * 1.05,
        { size: as, color: C.light, alpha: a });
    }
    var et = [0, 5, 10];
    for (i = 0; i < et.length; i++) {
      inkPts([[eb.x0 - as * 0.3, EY(et[i])], [eb.x0, EY(et[i])]],
        { color: C.ink, width: 1, jitter: 0.08, seed: 848 + i, alpha: a * 0.75 });
      text(String(et[i]), eb.x0 - as * 0.5, EY(et[i]),
        { size: as, color: C.light, align: 'right', alpha: a });
    }

    /* 外れ値を足す前の谷（薄い破線） */
    var kOld = 0, eOld = 0;
    if (step === 3) {
      var oldPts = q5Pts(5);
      var oldRuns = qCurveRuns(function (v) { return q5E(oldPts, v); },
        kMin, kMax, EX, EY, 0, eMax, 120);
      for (i = 0; i < oldRuns.length; i++) {
        inkPts(oldRuns[i], { color: C.light, width: 1.2, jitter: 0.15, seed: 850 + i, alpha: a * 0.85, dash: [4, 4] });
      }
      kOld = q5KBest(oldPts); eOld = q5E(oldPts, kOld);
      if (eOld <= eMax) {
        ctx.save();
        ctx.globalAlpha = a * 0.9;
        ctx.strokeStyle = C.light;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(EX(kOld), EY(eOld), Math.max(2.6, 3.2 * f), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    /* 誤差の放物線（掃引進捗 S.q5ECurveA に合わせて kMin → kLim まで正確に描く） */
    if (S.q5ECurveA > 0.01) {
      var kLim = kMin + (kMax - kMin) * clamp(S.q5ECurveA, 0, 1);
      var runs = qCurveRuns(function (v) { return q5E(pts, v); },
        kMin, kLim, EX, EY, 0, eMax, 120);
      for (i = 0; i < runs.length; i++) {
        inkPts(runs[i],
          { color: C.ink, width: Math.max(1.8, 2.1 * f), jitter: 0.25, seed: 856 + i, alpha: a });
      }
    }

    /* いま試している直線の傾きに対応する点（藍） */
    if (S.q5SqA > 0.2) {
      var eNow = q5E(pts, k);
      if (eNow <= eMax) {
        inkPts([[EX(k), EY(eNow)], [EX(k), eb.yB]],
          { color: C.indigo, width: 1, jitter: 0.1, seed: 862, alpha: a * 0.55, dash: [3, 4] });
        ctx.save();
        ctx.globalAlpha = a;
        ctx.fillStyle = C.indigo;
        ctx.beginPath();
        ctx.arc(EX(k), EY(eNow), Math.max(3.2, 4.0 * f), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        if (step === 1) {
          text('今の誤差 ' + eNow.toFixed(1),
            clamp(EX(k) + as * 0.8, eb.x0 + as * 3, eb.x1 - as * 5),
            clamp(EY(eNow) - as * 0.9, eb.yT + as, eb.yB - as),
            { size: as, color: C.indigo, weight: 700, align: 'left', alpha: a * S.q5SqA });
        }
      }
    }

    /* 谷底（誤差が最小になる最良の傾き）を朱で点灯 */
    if (S.q5BestA > 0.01) {
      var kb = q5KBest(pts), ebv = q5E(pts, kb);
      if (ebv <= eMax) {
        inkPts([[EX(kb), EY(ebv)], [EX(kb), eb.yB]],
          { color: C.verm, width: 1.1, jitter: 0.1, seed: 864, alpha: a * 0.55, dash: [3, 4] });
        ctx.save();
        ctx.globalAlpha = a * S.q5BestA;
        ctx.fillStyle = C.verm;
        ctx.beginPath();
        ctx.arc(EX(kb), EY(ebv), Math.max(3.4, 4.2 * f), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        /* 外れ値ありのときは旧谷底→新谷底への移動矢印も描く */
        if (step === 3 && S.q5OutA > 0.5 && Math.abs(EX(kb) - EX(kOld)) > 8) {
          lineWithArrow(EX(kOld), EY(eOld) - as * 0.5, EX(kb) - 4, EY(ebv) + as * 0.3,
            C.verm, Math.max(1.4, 1.7 * f), a * S.q5OutA * 0.85);
        }
        var vp = REDUCED ? 1 : 0.82 + 0.18 * Math.sin(S.now / 340);
        var blab = b.narrow
          ? '谷底：傾き ' + kb.toFixed(2)
          : '谷底：傾き ' + kb.toFixed(2) + '（最小 ' + ebv.toFixed(1) + '）';
        var blw = q3Measure(blab, as, FONT) / 2 + 8;
        var blx = clamp(EX(kb), eb.x0 + blw, eb.x1 - blw);
        var bly = eb.yT + as * 1.45;
        text(blab, blx, bly,
          { size: as, color: C.verm, align: 'center', weight: 700, alpha: a * S.q5BestA * vp, maxWidth: eb.x1 - eb.x0 });
      }
    }
    /* 外れ値の影響注記（横軸ラベルと重ならないよう右グラフ内の上寄りに配置） */
    if (step === 3 && S.q5OutA > 0.01) {
      text('谷底も右へ移動', (eb.x0 + eb.x1) / 2, eb.yT + as * 3.0,
        { size: as, color: C.verm, weight: 700, align: 'center', alpha: a * S.q5OutA * 0.95,
          maxWidth: eb.x1 - eb.x0 });
    }
  }

  /* 二次関数の本描画（Scene 1〜6 すべて本描画） */
  function drawQuadFrame() {
    if (S.q1A > 0.01) {
      var s1 = S.q1Step | 0;
      if (s1 === 0) q1DrawThrow(S.q1A);
      else if (s1 === 1) q1DrawGravity(S.q1A);
      else if (s1 === 2) q1DrawParabola(S.q1A);
      else if (s1 === 3) q1DrawBrake(S.q1A);
      else q1DrawRain(S.q1A);
    }
    if (S.q2A > 0.01) {
      var s2 = S.q2Step | 0;
      if (s2 === 0) q2DrawBase(S.q2A);
      else if (s2 === 1) q2DrawCoeff(S.q2A);
      else if (s2 === 2) q2DrawVertex(S.q2A);
      else q2DrawPlay(S.q2A);
    }
    if (S.q3A > 0.01) {
      var s3 = S.q3Step | 0;
      if (s3 === 0) q3DrawFence(S.q3A);
      else if (s3 === 1) q3DrawExpand(S.q3A);
      else if (s3 === 2) q3DrawGraph(S.q3A);
      else if (s3 === 3) q3DrawPlay(S.q3A);
      else q3DrawArch(S.q3A);
    }
    if (S.q4A > 0.01) {
      var s4 = S.q4Step | 0;
      if (s4 === 0) q4DrawDishStep(S.q4A);
      else if (s4 === 1) q4DrawReflect(S.q4A);
      else if (s4 === 2) q4DrawPlay(S.q4A);
      else q4DrawLight(S.q4A);
    }
    if (S.q5A > 0.01) {
      var s5 = S.q5Step | 0;
      if (s5 === 0) q5DrawSport(S.q5A);
      else q5DrawFit(S.q5A);
    }
    if (S.q6A > 0.01) drawScene6Generic(QUAD6, S.q6, S.q6A);
  }

  var I1_T1 = 16;                        /* 加速区間の終わり（秒） */

  /* 走行モデルから [t0,t1] を N 分割した左端の短冊の合計（m） */
  function i1StripsSum(n, t0, t1) {
    var dt = (t1 - t0) / n, s = 0;
    for (var k = 0; k < n; k++) s += dt * speedAt(t0 + k * dt);
    return s;
  }

  function i1Layout() {
    var narrow = W < 620;
    if (narrow) {
      return {
        narrow: true,
        graph: { x0: W * 0.115, x1: W * 0.82, yT: H * 0.355, yB: H * 0.80 },
        car: { cx0: W * 0.17, cx1: W * 0.57, cy: H * 0.115, w: Math.min(W * 0.46, H * 0.52) },
        meter: { cx: W * 0.80, cy: H * 0.115, r: Math.min(W * 0.075, H * 0.115) }
      };
    }
    return {
      narrow: false,
      graph: { x0: W * 0.55, x1: W * 0.93, yT: H * 0.16, yB: H * 0.82 },
      car: { cx0: W * 0.15, cx1: W * 0.29, cy: H * 0.46, w: Math.min(W * 0.25, H * 0.38) },
      meter: { cx: W * 0.47, cy: H * 0.40, r: Math.min(W * 0.065, H * 0.16) }
    };
  }

  /* 短冊・曲線用の広いグラフ枠（ステップ2〜4で共用） */
  function i1GraphBox(wide) {
    if (wide) return { x0: W * 0.10, x1: W * 0.93, yT: H * 0.21, yB: H * 0.80 };
    return { x0: W * 0.115, x1: W * 0.82, yT: H * 0.30, yB: H * 0.78 };
  }

  /* 軸を描き、t→x / v→y の写像を返す。
     opt.xEnd を渡すと x 軸線をその位置で止める（軸線を長方形の右端より先へ伸ばさない）。
     opt.endA は右端の目盛りと「10秒」ラベルの不透明度（軸線が右端に届いた頃に出す） */
  function i1Axes(g, tMax, vMax, a, opt) {
    opt = opt || {};
    var f = clamp(W / 1000, 0.8, 1.4);
    var as = fsAxis();
    var xEnd = opt.xEnd == null ? g.x1 : clamp(opt.xEnd, g.x0, g.x1);
    var endA = opt.endA == null ? 1 : clamp(opt.endA, 0, 1);
    var X = function (t) { return g.x0 + (g.x1 - g.x0) * clamp(t / tMax, 0, 1); };
    var Y = function (v) { return g.yB - (g.yB - g.yT) * clamp(v / vMax, 0, 1); };
    if (xEnd > g.x0 + 1.5) {
      inkPts([[g.x0, g.yB], [xEnd, g.yB]],
        { color: C.ink, width: Math.max(1.4, 1.5 * f), jitter: 0.25, seed: 401, alpha: a });
    }
    inkPts([[g.x0, g.yB], [g.x0, g.yT - 4 * f]],
      { color: C.ink, width: Math.max(1.4, 1.5 * f), jitter: 0.25, seed: 402, alpha: a });
    /* t 軸の目盛り（0 と右端）と単位は右端に添える */
    if (endA > 0.02) {
      inkPts([[g.x1, g.yB], [g.x1, g.yB + as * 0.32]],
        { color: C.ink, width: 1.1, jitter: 0.15, seed: 403, alpha: a * 0.7 * endA });
    }
    inkPts([[g.x0 - as * 0.32, g.yT], [g.x0, g.yT]],
      { color: C.ink, width: 1.1, jitter: 0.15, seed: 404, alpha: a * 0.7 });
    text('0', g.x0, g.yB + as * 1.02, { size: as, color: C.light, alpha: a });
    if (endA > 0.02) {
      text(String(tMax) + '秒', g.x1, g.yB + as * 1.02,
        { size: as, color: C.light, align: 'right', alpha: a * endA });
    }
    text(String(vMax), g.x0 - as * 0.42, g.yT + as * 0.25,
      { size: as, color: C.light, align: 'right', alpha: a });
    text('m/s', g.x0 - as * 0.42, g.yT - as * 1.45,
      { size: as, color: C.light, align: 'right', alpha: a });
    return { X: X, Y: Y, fs: as };
  }

  /* 小型の車（描画位置を引数で受ける。微分の drawCar には触れない） */
  function i1Car(cx, cy, w, a, dist) {
    if (a <= 0.01 || w < 12) return;
    var h = w * CAR_H / CAR_W, s = w / CAR_W;
    var x = cx - w / 2, y = cy - h / 2;
    ctx.save();
    ctx.globalAlpha = a * 0.45;
    ctx.fillStyle = 'rgba(34,34,34,0.09)';
    ctx.beginPath();
    ctx.ellipse(cx, y + h * 0.97, w * 0.45, Math.max(1.4, h * 0.06), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    var ang = (dist || 0) / 0.75;
    drawWheel(x + 52 * s, y + CAR_WHEEL_Y * s, CAR_WHEEL_R * s, ang, a);
    drawWheel(x + 152 * s, y + CAR_WHEEL_Y * s, CAR_WHEEL_R * s, ang, a);
    ctx.save();
    ctx.globalAlpha = a;
    if (carReady) {
      ctx.drawImage(carImg, x, y, w, h);
    } else if (CAR_PATH) {
      ctx.translate(x, y);
      ctx.scale(s, s);
      ctx.fillStyle = '#F3EFE3';
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 1.8;
      ctx.fill(CAR_PATH);
      ctx.stroke(CAR_PATH);
    }
    ctx.restore();
  }

  /* 小型のスピードメーター（m/s 表示。微分の drawSpeedometer とは独立） */
  function i1Speedo(cx, cy, r, val, maxVal, a) {
    if (a <= 0.01 || r < 8) return;
    var ang = function (v) { return (135 + 270 * clamp(v, 0, maxVal) / maxVal) * Math.PI / 180; };
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = Math.max(1.1, r * 0.05);
    ctx.beginPath();
    ctx.arc(cx, cy, r, 135 * Math.PI / 180, 405 * Math.PI / 180);
    ctx.stroke();
    ctx.restore();
    for (var v = 0; v <= maxVal + 1e-6; v += maxVal / 4) {
      var aa = ang(v);
      inkPts([
        [cx + Math.cos(aa) * r * 0.84, cy + Math.sin(aa) * r * 0.84],
        [cx + Math.cos(aa) * r * 0.97, cy + Math.sin(aa) * r * 0.97]
      ], { color: C.ink, width: Math.max(1, r * 0.04), jitter: 0.1, seed: 301 + v, alpha: a });
    }
    var an = ang(val);
    inkPts([
      [cx - Math.cos(an) * r * 0.08, cy - Math.sin(an) * r * 0.08],
      [cx + Math.cos(an) * r * 0.80, cy + Math.sin(an) * r * 0.80]
    ], { color: C.verm, width: Math.max(1.4, r * 0.065), jitter: 0.15, seed: 333, alpha: a });
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = C.ink;
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(1.2, r * 0.06), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    text(String(Math.round(val)), cx, cy + r * 0.48,
      { size: Math.max(13, r * 0.42), weight: 700, alpha: a });
    text('m/s', cx, cy + r * 0.88, { size: Math.max(9.5, r * 0.26), color: C.light, alpha: a });
  }

  /* 車＋メーターを、いまの時刻の速さで描く（車は t=0→10 秒で右へ進む）。
     v を渡すとメーターの値だけを固定する（一定の速さのステップ用） */
  function i1CarMeter(a, t, v) {
    var lay = i1Layout();
    var cx = lerp(lay.car.cx0, lay.car.cx1, clamp(t / 10, 0, 1));
    i1Car(cx, lay.car.cy, lay.car.w, a, distanceAt(t));
    i1Speedo(lay.meter.cx, lay.meter.cy, lay.meter.r,
      v == null ? speedAt(t) : v, 12, a);
  }

  /* 短冊を N 分割で描く（左端の高さ＝左リーマン和） */
  function i1DrawStripsAt(m, n, alpha, accentLast) {
    if (alpha <= 0.02 || n < 1) return;
    var dt = I1_T1 / n;
    for (var k = 0; k < n; k++) {
      var xA = m.X(k * dt), xB = m.X((k + 1) * dt);
      var h = speedAt(k * dt);
      var yTop = m.Y(h), yb = m.Y(0);
      if (yTop < yb - 0.6) {
        var isLast = accentLast && (k === n - 1);
        hatchPoly(
          [[xA, yb], [xB, yb], [xB, yTop], [xA, yTop]],
          { alpha: alpha, verm: isLast, seed: 451 + (k % 7) }
        );
      }
    }
  }

  /* ステップ1：一定の速さ 10 m/s で 10 秒 */
  function i1DrawConst(a) {
    var lay = i1Layout();
    var f = clamp(W / 1000, 0.8, 1.4);
    var t = clamp(S.i1T, 0, 10);
    /* このステップは「一定の速さ 10 m/s」。メーターも時刻によらず 10 を指す */
    i1CarMeter(a, t, 10);
    var g = lay.graph;
    /* x 軸線は長方形の右端（t=10 で 10秒 の目盛り位置）より先へ伸ばさない。
       縦軸の上端＝v=10 なので、長方形の上端は必ず目盛りに一致する */
    var xEnd = g.x0 + (g.x1 - g.x0) * clamp(t / 10, 0, 1);
    var endA = clamp((t - 8.4) / 1.2, 0, 1);
    var m = i1Axes(g, 10, 10, a, { xEnd: xEnd, endA: endA });
    if (t > 0.03) {
      hatchPoly([
        [m.X(0), m.Y(0)], [m.X(t), m.Y(0)], [m.X(t), m.Y(10)], [m.X(0), m.Y(10)]
      ], { alpha: a, stroke: C.indigo, seed: 911 });
    }
    /* 高さ 10 m/s の目安線 */
    inkPts([[g.x0, m.Y(10)], [m.X(t), m.Y(10)]],
      { color: C.indigo, width: 1.2, jitter: 0.2, seed: 912, alpha: a * 0.55, dash: [4, 4] });
    var pa = clamp((t - 5.5) / 1.5, 0, 1);
    if (pa > 0.02) {
      /* 「面積 100」と「進んだ距離 100m」は長方形の中央にまとめる */
      pill(['面積 100', '＝ 進んだ距離 100m'], (m.X(0) + m.X(10)) / 2, m.Y(5),
        { alpha: a * pa, size: lay.narrow ? 10.5 : 11, weight: 700, color: C.indigo,
          border: 'rgba(43,91,132,.35)', maxW: W * (lay.narrow ? 0.74 : 0.42) });
    }
    /* 「一定の速さ 10 m/s」は車のすぐ下 */
    var carH = lay.car.w * CAR_H / CAR_W;
    var labelY = lay.narrow
      ? Math.min(lay.car.cy + carH / 2 + Math.max(10, H * 0.075), m.Y(10) - Math.max(9, H * 0.075))
      : lay.car.cy + carH / 2 + carH * 0.55;
    text('一定の速さ 10 m/s', (lay.car.cx0 + lay.car.cx1) / 2, labelY,
      { size: fsAxis(), color: C.light, alpha: a * 0.95, maxWidth: W * 0.6 });
  }

  /* ステップ2：速さはどんどん変わる（曲線を左から描く） */
  function i1DrawAccel(a) {
    var wide = W >= 620;
    var g = i1GraphBox(wide);
    /* 縦軸は 0〜10（速さの最大は約 9.2 m/s）。短冊のステップと同じスケールに揃える */
    var m = i1Axes(g, 44, 10, a);
    var f = clamp(W / 1000, 0.8, 1.4);
    var rev = clamp(S.i1Reveal, 0, 1);
    var pts = [], i, t;
    for (i = 0; i <= 72; i++) {
      t = 44 * i / 72;
      pts.push([m.X(t), m.Y(speedAt(t))]);
    }
    var cur = partial(pts, rev);
    if (cur.length > 1) {
      inkPts(cur, { color: C.indigo, width: Math.max(2, 2.2 * f), jitter: 0.35, seed: 421, alpha: a });
    }
    if (rev > 0.005 && rev < 0.999 && cur.length) {
      var tip = cur[cur.length - 1];
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = C.indigo;
      ctx.beginPath();
      ctx.arc(tip[0], tip[1], Math.max(2, 2.6 * f), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    var na = clamp((rev - 0.4) / 0.3, 0, 1);
    if (na > 0.02) {
      /* 縦軸を 10 にしたぶん曲線が高い位置を通るので、吹き出しは左上の空きへ */
      var nx = wide ? m.X(6) : W * 0.55;
      var ny = wide ? g.yT + (g.yB - g.yT) * 0.10 : H * 0.135;
      pill(['速さはどんどん変わる'], nx, ny,
        { alpha: a * na, size: 11, color: C.indigo, border: 'rgba(43,91,132,.35)',
          maxW: W * (wide ? 0.34 : 0.55) });
    }
  }

  /* ステップ3：区間 [0,16] を 8 本の短冊に */
  function i1DrawStrips(a) {
    var wide = W >= 620;
    var g = i1GraphBox(wide);
    var m = i1Axes(g, 16, 10, a);
    var f = clamp(W / 1000, 0.8, 1.4);
    var i, t;
    var cpts = [];
    for (i = 0; i <= 48; i++) {
      t = I1_T1 * i / 48;
      cpts.push([m.X(t), m.Y(speedAt(t))]);
    }
    inkPts(cpts, { color: C.ink, width: Math.max(1.4, 1.6 * f), jitter: 0.3, seed: 441, alpha: a * 0.5 });

    var N = 8, dt = I1_T1 / N;
    var cnt = clamp(S.i1Strips, 0, N);
    var sum = 0;
    for (var k = 0; k < N; k++) {
      var fr = clamp(cnt - k, 0, 1);
      if (fr <= 0) break;
      var xA = m.X(k * dt), xB = m.X(k * dt + dt * fr);
      var yb = m.Y(0), yTop = m.Y(speedAt(k * dt));
      sum += fr * dt * speedAt(k * dt);
      if (yTop < yb - 0.6) {
        hatchPoly([[xA, yb], [xB, yb], [xB, yTop], [xA, yTop]],
          { alpha: a, verm: fr < 1, stroke: fr < 1 ? C.verm : C.indigo, seed: 451 + k });
      }
    }
    S.i1Sum = sum;
    pill(['短冊の合計 ' + sum.toFixed(1) + 'm'], W * 0.5, wide ? H * 0.085 : H * 0.10,
      { alpha: a, size: 11.5, weight: 700, color: C.indigo, maxW: W * 0.7 });
    text('区切り 8本 ／ 1本 = 2秒', W * 0.5, wide ? H * 0.155 : H * 0.225,
      { size: fsAxis(), color: C.light, alpha: a * 0.95, maxWidth: W * 0.9 });
  }

  /* ステップ4：分割を細かくする（4→8→16→48、段階＋短いフェード） */
  function i1DrawFine(a) {
    var wide = W >= 620;
    var g = i1GraphBox(wide);
    var m = i1Axes(g, 16, 10, a);
    var f = clamp(W / 1000, 0.8, 1.4);
    var i, t;
    var cpts = [];
    for (i = 0; i <= 48; i++) {
      t = I1_T1 * i / 48;
      cpts.push([m.X(t), m.Y(speedAt(t))]);
    }
    inkPts(cpts, { color: C.ink, width: Math.max(1.4, 1.6 * f), jitter: 0.3, seed: 442, alpha: a * 0.5 });

    var n = S.i1N || 4, nPrev = S.i1NPrev || n, fa = clamp(S.i1FineA, 0, 1);
    if (nPrev !== n && fa < 0.995) i1DrawStripsAt(m, nPrev, a * (1 - fa) * 0.9, false);
    i1DrawStripsAt(m, n, a * (nPrev !== n ? fa : 1), false);

    var sum = i1StripsSum(n, 0, I1_T1);
    S.i1Sum = sum;
    pill(['短冊の合計 ' + sum.toFixed(1) + 'm'], W * 0.5, wide ? H * 0.085 : H * 0.10,
      { alpha: a, size: 11.5, weight: 700, color: C.indigo, maxW: W * 0.7 });
    text('区切り ' + n + '本', W * 0.5, wide ? H * 0.155 : H * 0.225,
      { size: fsAxis(), color: C.light, alpha: a * 0.95 });

    var faEnd = clamp((S.i1Ms - 8300) / 500, 0, 1);
    if (faEnd > 0.02) {
      var real = distanceAt(I1_T1) - distanceAt(0);
      pill(['曲線の下の面積＝進んだ距離（' + real.toFixed(1) + 'm）'],
        W * 0.5, wide ? H * 0.90 : H * 0.93,
        { alpha: a * faEnd, size: 10.5, weight: 700, maxW: W * 0.86 });
    }
  }

  /* ステップ5：微分と積分は逆の関係 */
  function i1DrawReverse(a) {
    var narrow = W < 620;
    var f = clamp(W / 1000, 0.8, 1.4);
    var fs = fsNote();
    var rev = clamp(S.i1Rev, 0, 1);
    var left, right, i, t;
    if (narrow) {
      /* 狭幅は左右2パネル＋中央に縦向きの矢印列（要素が接触しない構成） */
      left = { x0: W * 0.075, x1: W * 0.40, yT: H * 0.30, yB: H * 0.66 };
      right = { x0: W * 0.60, x1: W * 0.925, yT: H * 0.30, yB: H * 0.66 };
    } else {
      left = { x0: W * 0.07, x1: W * 0.43, yT: H * 0.24, yB: H * 0.76 };
      right = { x0: W * 0.57, x1: W * 0.93, yT: H * 0.24, yB: H * 0.76 };
    }
    var dMax = distanceAt(44) || 1;
    var vMax = 16;

    /* --- 左：距離グラフ＋朱の接線（微分） --- */
    inkPts([[left.x0, left.yB], [left.x1, left.yB]],
      { color: C.ink, width: 1.3, jitter: 0.2, seed: 461, alpha: a });
    inkPts([[left.x0, left.yB], [left.x0, left.yT]],
      { color: C.ink, width: 1.3, jitter: 0.2, seed: 462, alpha: a });
    var LX = function (tt) { return left.x0 + (left.x1 - left.x0) * clamp(tt / 44, 0, 1); };
    var LY = function (d) { return left.yB - (left.yB - left.yT) * clamp(d / dMax, 0, 1); };
    var dpts = [];
    for (i = 0; i <= 72; i++) {
      t = 44 * i / 72;
      dpts.push([LX(t), LY(distanceAt(t))]);
    }
    var dcur = dpts;
    if (dcur.length > 1) {
      inkPts(dcur, { color: C.ink, width: Math.max(1.6, 1.8 * f), jitter: 0.3, seed: 463, alpha: a });
    }
    /* 33秒の接線（朱）。曲線がその時刻まで描けてから出す */
    var tq = P_TIME;
    var dxd = (left.x1 - left.x0) / 44;
    var dyd = -(left.yB - left.yT) / dMax * speedAt(tq);
    var px = LX(tq), py = LY(distanceAt(tq));
    var Lp = 0.22 * (left.x1 - left.x0);
    var tanA = a * clamp((rev - 0.15) / 0.25, 0, 1);
    inkPts([[px - Lp, py + dyd / dxd * (-Lp)], [px + Lp, py + dyd / dxd * Lp]],
      { color: C.verm, width: Math.max(1.6, 1.9 * f), jitter: 0.25, seed: 464, alpha: tanA });
    ctx.save();
    ctx.globalAlpha = tanA;
    ctx.fillStyle = C.verm;
    ctx.beginPath();
    ctx.arc(px, py, Math.max(2, 2.6 * f), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    /* --- 右：速さグラフ＋藍の面積（積分） --- */
    inkPts([[right.x0, right.yB], [right.x1, right.yB]],
      { color: C.ink, width: 1.3, jitter: 0.2, seed: 465, alpha: a });
    inkPts([[right.x0, right.yB], [right.x0, right.yT]],
      { color: C.ink, width: 1.3, jitter: 0.2, seed: 466, alpha: a });
    var RX = function (tt) { return right.x0 + (right.x1 - right.x0) * clamp(tt / 44, 0, 1); };
    var RY = function (v) { return right.yB - (right.yB - right.yT) * clamp(v / vMax, 0, 1); };
    /* 曲線下の面積は 0〜44 秒の全域を塗る（停止区間は高さ0なので塗りなし） */
    var area = [[RX(0), RY(0)]];
    for (i = 0; i <= 72; i++) {
      t = 44 * i / 72;
      area.push([RX(t), RY(speedAt(t))]);
    }
    area.push([RX(44), RY(0)]);
    hatchPoly(area, { alpha: a, stroke: C.indigo, seed: 467 });
    var vpts = [];
    for (i = 0; i <= 72; i++) {
      t = 44 * i / 72;
      vpts.push([RX(t), RY(speedAt(t))]);
    }
    var vcur = vpts;
    if (vcur.length > 1) {
      inkPts(vcur, { color: C.indigo, width: Math.max(1.6, 1.8 * f), jitter: 0.3, seed: 468, alpha: a });
    }

    /* --- 見出しと中央の矢印 --- */
    var ttlY = narrow ? left.yT - fs * 1.2 : left.yT - fs * 1.5;
    text('距離', left.x0, ttlY,
      { size: fsTitle(), weight: 700, align: 'left', alpha: a });
    text('速さ', right.x0, (narrow ? right.yT - fs * 1.2 : right.yT - fs * 1.5),
      { size: fsTitle(), weight: 700, align: 'left', alpha: a });

    var aw = clamp(rev * 1.3, 0, 1);
    if (aw > 0.02) {
      if (narrow) {
        /* 中央の隙間に「微分 →」「← 積分」の横矢印を2段（意味の向きどおり）。
           微分＝距離→速さ（右向き）、積分＝速さ→距離（左向き） */
        var xl0 = left.x1, xr0 = right.x0;
        var ls = fsNote();
        var cxm = (xl0 + xr0) / 2;
        var midY = (left.yT + left.yB) / 2;
        var rowGap = Math.max(ls * 1.6, ls + 4);      /* 2段の間隔を2px以上に */
        var alen = Math.max(16, Math.min(28, (xr0 - xl0) * 0.42));
        ctx.save();
        ctx.font = '700 ' + ls.toFixed(1) + 'px ' + FONT;
        var lwD = ctx.measureText('微分').width;
        var lwI = ctx.measureText('積分').width;
        ctx.restore();
        var rowW = Math.min(Math.max(lwD, lwI) + 6 + alen, Math.max(24, xr0 - xl0 - 6));
        var xs = cxm - rowW / 2;
        var yU = midY - rowGap / 2, yD = midY + rowGap / 2;
        /* 上段：微分 →（右向き） */
        text('微分', xs, yU,
          { size: ls, weight: 700, color: C.indigo, align: 'left', alpha: a * aw });
        lineWithArrow(xs + lwD + 6, yU, xs + rowW, yU, C.indigo, Math.max(1.4, 1.6 * f), a * aw);
        /* 下段：← 積分（左向き） */
        lineWithArrow(xs + rowW - lwI - 6, yD, xs, yD, C.verm, Math.max(1.4, 1.6 * f), a * aw);
        text('積分', xs + rowW - lwI, yD,
          { size: ls, weight: 700, color: C.verm, align: 'left', alpha: a * aw });
      } else {
        var ax = W * 0.50, aw2 = W * 0.055;
        lineWithArrow(ax - aw2, H * 0.50, ax - W * 0.018, H * 0.50, C.indigo, Math.max(1.4, 1.7 * f), a * aw);
        lineWithArrow(ax + aw2, H * 0.50, ax + W * 0.018, H * 0.50, C.verm, Math.max(1.4, 1.7 * f), a * aw);
        text('微分', ax - (aw2 + W * 0.018) / 2, H * 0.44, { size: fsTitle(), weight: 700, color: C.indigo, alpha: a * aw });
        text('積分', ax + (aw2 + W * 0.018) / 2, H * 0.56, { size: fsTitle(), weight: 700, color: C.verm, alpha: a * aw });
      }
    }
  }

  function i1DrawScene(a) {
    if (a <= 0.01) return;
    var step = S.i1Step | 0;
    if (step === 0) i1DrawConst(a);
    else if (step === 1) i1DrawAccel(a);
    else if (step === 2) i1DrawStrips(a);
    else if (step === 3) i1DrawFine(a);
    else i1DrawReverse(a);
  }

  /* 各ステップの enter：開始時点の見え方を即時確定する */
  function i1Enter(step) {
    enterInteg(1);
    S.i1Step = step;
    S.i1T = 0; S.i1Reveal = 0; S.i1Strips = 0; S.i1Sum = 0;
    S.i1N = 4; S.i1NPrev = 4; S.i1FineA = 1; S.i1FineAT = 1;
    S.i1Rev = 0; S.i1Ms = 0;
    if (step === 0) { S.i1T = 0; }
    else if (step === 3) { S.i1N = 4; S.i1NPrev = 4; }
  }

  /* tick：ms（ステップ内ミリ秒）から決定論的に決める */
  function i1Tick(step, ms) {
    ms = ms == null ? 0 : ms;
    S.i1Step = step;
    S.i1Ms = ms;
    if (step === 0) {
      S.i1T = 10 * clamp(ms / 5200, 0, 1);
    } else if (step === 1) {
      S.i1Reveal = clamp(ms / 7000, 0, 1);
    } else if (step === 2) {
      S.i1Strips = clamp((ms - 1700) / 950, 0, 8);
      var dt = I1_T1 / 8, sum = 0;
      for (var k = 0; k < 8; k++) {
        var fr = clamp(S.i1Strips - k, 0, 1);
        if (fr <= 0) break;
        sum += fr * dt * speedAt(k * dt);
      }
      S.i1Sum = sum;
    } else if (step === 3) {
      var seg = [[0, 4], [2200, 8], [4800, 16], [7400, 48]];
      var n = 4, prev = 4, fa = 1;
      for (var i = 0; i < seg.length; i++) {
        if (ms >= seg[i][0]) {
          prev = n; n = seg[i][1];
          fa = clamp((ms - seg[i][0]) / 280, 0, 1);
        }
      }
      S.i1N = n; S.i1NPrev = prev; S.i1FineAT = fa; S.i1FineA = fa;
      S.i1Sum = i1StripsSum(n, 0, I1_T1);
    } else {
      S.i1Rev = clamp(ms / 7000, 0, 1);
    }
  }

  /* ================================================================== */
  /* 積分 Scene 2「細かく切るほど、形が見える」の本描画                   */
  /*   f(x)=x^2、区間 [0,2]、真の面積 8/3。左端の短冊で近似する           */
  /*   数値はすべて i2LeftSum（単一ソース）と I2_TRUE から出す             */
  /* ================================================================== */
  var I2_XMAX = 2, I2_YMAX = 4, I2_TRUE = 8 / 3, I2_PLAY_N = 8;

  function i2F(x) { return x * x; }

  /* 左端の短冊 n 本の合計（n=4→1.75、8→2.1875、16→2.42、40→2.5675） */
  function i2LeftSum(n) {
    n = Math.max(1, Math.round(n));
    var dx = I2_XMAX / n, s = 0;
    for (var k = 0; k < n; k++) s += i2F(k * dx) * dx;
    return s;
  }

  /* 体験（積分の i2-play / i3-play）の待機中だけステージ左下にスライダーが出る。
     そのときは軸・短冊（花瓶）がスライダーに触れないよう、下側を空ける。
     スライダーの上端＋6px を確保する計算は両シーンで共通 */
  function sliderReserve() {
    if (mode !== 'waiting' || !stageSlider || stageSlider.hidden) return 0;
    var cr = canvas.getBoundingClientRect();
    var sr = stageSlider.getBoundingClientRect();
    if (cr.height < 1 || sr.height < 1) return 0;
    /* 表示ピクセルでの余白を論理座標へ変換してから上限で抑える */
    return Math.min(H * 0.28, (Math.max(0, cr.bottom - sr.top) + 6) * (H / Math.max(1, cr.height)));
  }
  function i2SliderReserve() { return sliderReserve(); }

  /* 直接ドラッグの体験（qf/qp）はステージ内スライダーを出さないが、待機中は
     ステージ下の読み上げパネルと図が詰まらないよう、下端に小さな余白を空ける */
  function qDragReserve() {
    if (mode !== 'waiting' || !promptEl || promptEl.hidden) return 0;
    return Math.max(0, Math.min(H * 0.055, 26));
  }

  function i2Box() {
    var narrow = W < 620;
    var b = narrow
      ? {
        narrow: true, numY: H * 0.105,
        x0: W * 0.125, x1: W * 0.80, yT: H * 0.29, yB: H * 0.755
      }
      : {
        narrow: false, numY: H * 0.085,
        x0: W * 0.15, x1: W * 0.90, yT: H * 0.22, yB: H * 0.83
      };
    var rs = i2SliderReserve();
    if (rs > 0.5) {
      var as = Math.max(9.5, 9.2 * clamp(W / 1000, 0.8, 1.4));
      var yBmax = H - rs - as * 1.55;          /* x軸の「0」ラベルの下端まで収める */
      if (yBmax < b.yB) {
        var yB = yBmax;
        var yT = Math.max(b.yT - (b.yB - yB) * 0.5, b.numY + as * 3.2);
        if (yT > yB - as * 2.4) yT = Math.max(b.numY + as * 2.2, yB - as * 2.4);
        b.yB = yB;
        b.yT = yT;
      }
    }
    return b;
  }

  /* 軸を描き、x→px / y→py の写像を返す（x:0〜2、y:0〜4） */
  function i2Axes(g, a) {
    var f = clamp(W / 1000, 0.8, 1.4);
    var as = fsAxis();
    var X = function (x) { return g.x0 + (g.x1 - g.x0) * clamp(x / I2_XMAX, 0, 1); };
    var Y = function (y) { return g.yB - (g.yB - g.yT) * clamp(y / I2_YMAX, 0, 1); };
    inkPts([[g.x0, g.yB], [g.x1, g.yB]],
      { color: C.ink, width: Math.max(1.3, 1.45 * f), jitter: 0.25, seed: 501, alpha: a });
    inkPts([[g.x0, g.yB], [g.x0, g.yT - as * 0.4]],
      { color: C.ink, width: Math.max(1.3, 1.45 * f), jitter: 0.25, seed: 502, alpha: a });
    inkPts([[g.x1, g.yB], [g.x1, g.yB + as * 0.3]],
      { color: C.ink, width: 1.1, jitter: 0.15, seed: 503, alpha: a * 0.7 });
    inkPts([[g.x0 - as * 0.3, g.yT], [g.x0, g.yT]],
      { color: C.ink, width: 1.1, jitter: 0.15, seed: 504, alpha: a * 0.7 });
    text('0', g.x0 - as * 0.42, g.yB + as * 0.95,
      { size: as, color: C.light, align: 'right', alpha: a });
    text(String(I2_XMAX), g.x1, g.yB + as * 1.0,
      { size: as, color: C.light, align: 'right', alpha: a });
    text(String(I2_YMAX), g.x0 - as * 0.42, g.yT + as * 0.22,
      { size: as, color: C.light, align: 'right', alpha: a });
    /* 単位は軸の端に添える（右下の再生ボタンに掛からない位置） */
    text('x', g.x1 + as * 0.35, g.yB + as * 1.0, { size: as, color: C.light, align: 'left', alpha: a });
    text('y', g.x0 - as * 0.42, g.yT - as * 1.7,
      { size: as, color: C.light, align: 'right', alpha: a });
    return { X: X, Y: Y, fs: as };
  }

  function i2CurvePts(m) {
    var pts = [], N = 64;
    for (var i = 0; i <= N; i++) {
      var x = I2_XMAX * i / N;
      pts.push([m.X(x), m.Y(i2F(x))]);
    }
    return pts;
  }

  /* 曲線下の領域の多角形（x=0→2 の曲線＋底辺で閉じる） */
  function i2AreaPoly(m) {
    var poly = [[m.X(0), m.Y(0)]], N = 64;
    for (var i = 0; i <= N; i++) {
      var x = I2_XMAX * i / N;
      poly.push([m.X(x), m.Y(i2F(x))]);
    }
    poly.push([m.X(I2_XMAX), m.Y(0)]);
    return poly;
  }

  /* 短冊（左端の高さ）。reveal で左から立ち上がり、隙間は朱のハッチ */
  function i2Strips(m, n, a, opt) {
    opt = opt || {};
    n = Math.max(1, Math.round(n));
    if (a <= 0.02) return;
    var dx = I2_XMAX / n;
    var reveal = opt.reveal == null ? 1 : clamp(opt.reveal, 0, 1);
    var gapA = opt.gapA == null ? 0 : opt.gapA;
    var outline = opt.outline == null ? (n <= 16) : opt.outline;
    var w = Math.max(0.9, 1.05 * clamp(W / 1000, 0.8, 1.4));
    for (var k = 0; k < n; k++) {
      var fr = clamp(reveal * n - k, 0, 1);
      if (fr <= 0) break;
      var xa = k * dx, xb = xa + dx * fr;
      var y0 = m.Y(0), yTop = m.Y(i2F(xa));
      if (yTop < y0 - 0.4) {
        hatchPoly([[m.X(xa), y0], [m.X(xb), y0], [m.X(xb), yTop], [m.X(xa), yTop]],
          { alpha: a, stroke: outline ? C.indigo : null, width: w, seed: 611 + (k % 5) });
      }
      /* 曲線との隙間（短冊の上端と曲線の間）を朱で強調 */
      if (gapA > 0.02 && fr >= 0.999) {
        var yCa = m.Y(i2F(xa)), yCb = m.Y(i2F(xb));
        if (yTop - yCa > 0.4 || yTop - yCb > 0.4) {
          hatchPoly([[m.X(xa), yTop], [m.X(xb), yTop], [m.X(xb), yCb], [m.X(xa), yCa]],
            { alpha: a * clamp(gapA, 0, 1), verm: true, seed: 631 + (k % 5) });
        }
      }
    }
  }

  /* ステージ上部の数値（短冊の合計／真の面積／差。小数2桁） */
  function i2Numbers(n, a, only) {
    if (a <= 0.02) return;
    var g = i2Box();
    var f = clamp(W / 1000, 0.8, 1.4);
    var s = fsValue();
    if (only === 'true') {
      text('真の面積 ' + I2_TRUE.toFixed(2), W * 0.5, g.numY,
        { size: s, weight: 700, alpha: a, maxWidth: W * 0.96 });
      return;
    }
    var sum = i2LeftSum(n), d = I2_TRUE - sum;
    if (g.narrow) {
      text('短冊の合計 ' + sum.toFixed(2) + ' ／ 真の面積 ' + I2_TRUE.toFixed(2),
        W * 0.5, g.numY, { size: s, weight: 700, alpha: a, maxWidth: W * 0.96 });
      text('差 ' + d.toFixed(2), W * 0.5, g.numY + s * 1.55,
        { size: s, weight: 700, color: C.verm, alpha: a, maxWidth: W * 0.96 });
    } else {
      text('短冊の合計 ' + sum.toFixed(2) + ' ／ 真の面積 ' + I2_TRUE.toFixed(2) +
        ' ／ 差 ' + d.toFixed(2),
        W * 0.5, g.numY, { size: s, weight: 700, alpha: a, maxWidth: W * 0.96 });
    }
  }

  /* 0から2までの曲線の下の面積を日本語で分かりやすく示す（積分記号は公式メモ側へ） */
  function i2Formula(a) {
    if (a <= 0.02) return;
    var g = i2Box();
    text('0から2の面積 ＝ 8/3（約 2.67）', W * 0.5, g.numY,
      { size: fsValue(), weight: 700, color: C.indigo, alpha: a, maxWidth: W * 0.94 });
  }

  function i2DrawScene(a) {
    if (a <= 0.01) return;
    var step = S.i2Step | 0;
    var g = i2Box();
    var m = i2Axes(g, a);
    var f = clamp(W / 1000, 0.8, 1.4);
    var curveW = Math.max(1.8, 2.1 * f);
    var n;

    /* 関数と区間の前提をグラフ左上の空きスペースに常設表示（全5ステップ） */
    text('関数：y = x² ／ 区間：0 〜 2 の面積',
      g.x0 + Math.max(10, 16 * f), g.yT + Math.max(10, 14 * f), {
        size: fsValue(), color: C.indigo, weight: 700, align: 'left',
        alpha: a * 0.92, maxWidth: (g.x1 - g.x0) * 0.72
      });

    if (step === 0) {
      /* 曲線を左から描き、[0,2] の下の領域を薄い朱の枠で示す（∫ はまだ出さない） */
      if (S.i2FrameA > 0.02) {
        inkPts(i2AreaPoly(m).concat([[m.X(0), m.Y(0)]]),
          { color: C.verm, width: Math.max(1.1, 1.4 * f), jitter: 0.25, seed: 521,
            alpha: a * S.i2FrameA * 0.7 });
      }
      var cur = partial(i2CurvePts(m), clamp(S.i2Reveal, 0, 1));
      if (cur.length > 1) {
        inkPts(cur, { color: C.ink, width: curveW, jitter: 0.3, seed: 511, alpha: a });
      }
      i2Numbers(4, a * S.i2NumA, 'true');
      return;
    }

    if (step === 4) {
      /* 仕上げ：短冊の境界線が消えて、滑らかな面積になる */
      var closeA = clamp(S.i2CloseA, 0, 1);
      var leftA = 1 - closeA;
      n = S.i2N || 40;
      if (leftA > 0.02) i2Strips(m, n, a * leftA, { outline: true, gapA: leftA });
      if (closeA > 0.02) {
        hatchPoly(i2AreaPoly(m), { alpha: a * closeA, stroke: C.indigo, seed: 651 });
      }
      inkPts(i2CurvePts(m), { color: C.indigo, width: curveW, jitter: 0.3, seed: 514, alpha: a });
      i2Numbers(n, a * (1 - closeA));
      i2Formula(a * S.i2FormA);
      return;
    }

    if (step === 2) {
      /* 4 → 8 → 16 → 40（段階ごとにホールド、切替は短いフェード） */
      n = S.i2N || 4;
      var nPrev = S.i2NPrev || n, fa = clamp(S.i2NFade, 0, 1);
      if (nPrev !== n && fa < 0.995) i2Strips(m, nPrev, a * (1 - fa) * 0.9, { outline: true });
      i2Strips(m, n, a * (nPrev !== n ? fa : 1), { outline: n <= 16 });
    } else if (step === 3) {
      n = S.i2N || I2_PLAY_N;
      i2Strips(m, n, a, { outline: n <= 16 });
    } else {
      /* n=4。短冊が左から立ち上がり、隙間が朱で残る */
      n = 4;
      i2Strips(m, 4, a, { reveal: S.i2StripA, gapA: S.i2GapA, outline: true });
    }
    inkPts(i2CurvePts(m), { color: C.ink, width: curveW, jitter: 0.3, seed: 512, alpha: a });
    i2Numbers(n, a * S.i2NumA);
  }

  /* 各ステップの enter：開始時点の見え方を即時確定する */
  function i2Enter(step) {
    enterInteg(2);
    S.i2Step = step;
    S.i2Ms = 0;
    S.i2Reveal = 1; S.i2StripA = 1; S.i2GapA = 1;
    S.i2N = 4; S.i2NPrev = 4; S.i2NFade = 1;
    S.i2FrameA = 1; S.i2CloseA = 0; S.i2FormA = 0; S.i2NumA = 1;
    S.i2UserN = I2_PLAY_N;
    if (step === 0) {
      S.i2Reveal = 0; S.i2FrameA = 0; S.i2NumA = 0;
    } else if (step === 1) {
      /* 曲線は前のステップから続く。短冊と隙間はまだ出さない */
      S.i2StripA = 0; S.i2GapA = 0; S.i2NumA = 0;
    } else if (step === 2) {
      S.i2N = 4; S.i2NPrev = 4; S.i2NFade = 1; S.i2NumA = 1;
    } else if (step === 3) {
      S.i2N = I2_PLAY_N; S.i2NPrev = I2_PLAY_N; S.i2NumA = 1;
    } else {
      S.i2N = 40; S.i2NPrev = 40; S.i2CloseA = 0; S.i2FormA = 0; S.i2NumA = 1;
    }
  }

  /* tick：ms（ステップ内ミリ秒）から決定論的に決める */
  function i2Tick(step, ms) {
    ms = ms == null ? 0 : ms;
    S.i2Step = step;
    S.i2Ms = ms;
    if (step === 0) {
      S.i2Reveal = clamp((ms - 250) / 2500, 0, 1);
      S.i2FrameA = clamp((ms - 2900) / 900, 0, 1);
      S.i2NumA = clamp((ms - 3800) / 700, 0, 1);
    } else if (step === 1) {
      S.i2StripA = clamp((ms - 350) / 1500, 0, 1);
      S.i2GapA = clamp((ms - 2400) / 900, 0, 1);
      S.i2NumA = clamp((ms - 2600) / 800, 0, 1);
    } else if (step === 2) {
      var seg = [[900, 8], [3600, 16], [6300, 40]];
      var n = 4, prev = 4, fa = 1;
      for (var i = 0; i < seg.length; i++) {
        if (ms >= seg[i][0]) {
          prev = n; n = seg[i][1];
          fa = clamp((ms - seg[i][0]) / 300, 0, 1);
        }
      }
      S.i2N = n; S.i2NPrev = prev; S.i2NFade = fa; S.i2NumA = 1;
    } else if (step === 3) {
      S.i2N = S.i2UserN; S.i2NPrev = S.i2UserN; S.i2NFade = 1; S.i2NumA = 1;
    } else {
      S.i2CloseA = clamp((ms - 350) / 1500, 0, 1);
      S.i2FormA = clamp((ms - 2000) / 900, 0, 1);
      S.i2NumA = 1 - clamp((ms - 700) / 900, 0, 1);
    }
  }

  /* ================================================================== */
  /* 積分 Scene 3「輪切りを積んで、立体をつくる」の本描画                 */
  /*   r(z) が唯一の数値モデル。体積は中点則の円板の合計で出す             */
  /* ================================================================== */
  var I3_ZMAX = 10;                          /* 高さ（cm） */
  var I3_N_MIN = 4, I3_N_MAX = 40, I3_PLAY_N = 8;
  var I3_PRINT_N = 40;                       /* 3Dプリンターの見た目の層数 */

  function i3R(z) {
    return 2.2 + 0.9 * Math.sin(Math.PI * z / 5 - 0.6) - 0.05 * (z - 5) * (z - 5);
  }

  /* 中点則：n 枚の円板の体積合計（cm³）。prog は積み上げ中の枚数（小数可） */
  function i3VolPartial(n, prog) {
    n = Math.max(1, Math.round(n));
    var dz = I3_ZMAX / n;
    var full = Math.min(n, Math.floor(prog + 1e-6));
    var frac = clamp(prog - full, 0, 1);
    var s = 0, k, z, r;
    for (k = 0; k < full; k++) {
      z = (k + 0.5) * dz; r = i3R(z);
      s += Math.PI * r * r * dz;
    }
    if (full < n && frac > 0) {
      z = (full + 0.5) * dz; r = i3R(z);
      s += Math.PI * r * r * dz * frac;
    }
    return s;
  }
  function i3Vol(n) { return i3VolPartial(n, Math.max(1, Math.round(n))); }
  /* 真の体積は初期化時に n=1000 の中点則で1回だけ計算して保持する */
  var I3_TRUE = i3Vol(1000);

  /* i3-play の待機中も同じスライダーのぶんを空ける（計算は sliderReserve に共通化） */
  function i3SliderReserve() { return sliderReserve(); }

  /* 花瓶の置き場所。狭幅でも位置がステップ間で跳ばないよう、ほぼ同じ x に置く */
  function i3Geo(step) {
    var narrow = W < 620;
    var as = fsAxis();
    var top = narrow ? H * 0.245 : H * 0.20;
    var bot = narrow ? H * 0.875 : H * 0.885;
    /* 3Dプリンター（step2）の狭幅は、上部の数値2行と門型フレームの上辺が
       重ならないよう造形物の上端を下げ、下はラベルのぶんを空ける */
    if (narrow && step === 2) {
      top = Math.max(top, H * 0.315);
      bot = Math.min(bot, H * 0.855);
    }
    /* i3-play（step3）の狭幅も、上部の数値2行と花瓶の上端（上端の楕円の
       てっぺん）が4px以上あくよう、花瓶を少し下げる */
    if (narrow && step === 3) {
      top = Math.max(top, H * 0.275);
    }
    var cx = narrow ? W * 0.56 : W * 0.275;
    if (!narrow && step === 2) cx = W * 0.63;
    var rs = i3SliderReserve();
    if (rs > 0.5) {
      var bmax = H - rs - as * 0.5;
      bot = Math.min(bot, Math.max(top + H * 0.26, bmax));
    }
    var sc = (bot - top) / I3_ZMAX;
    /* 横だけ少し広げる。狭幅では主要オブジェクト（花瓶・積み上げ）の横幅が
       ステージ幅の 40〜50% になるよう、横幅から逆算する（縦はそのまま収める） */
    var hsx = narrow ? 1.12 : 1.18;
    if (narrow) {
      var targetHalf = W * (step === 2 ? 0.205 : 0.235);
      hsx = targetHalf / (3.0 * sc);
    }
    return {
      narrow: narrow, cx: cx, top: top, bot: bot, sc: sc, as: as,
      y: function (z) { return bot - z * sc; },
      hw: function (z) { return i3R(z) * sc * hsx; }
    };
  }

  /* 楕円の弧（t=π で左、t=π/2 で上、t=0 で右）。ry に負を渡すと下側の弧 */
  function i3EllipsePts(cx, cy, rx, ry, t0, t1, N) {
    var out = [];
    N = N || 24;
    for (var i = 0; i <= N; i++) {
      var t = t0 + (t1 - t0) * (i / N);
      out.push([cx + rx * Math.cos(t), cy - ry * Math.sin(t)]);
    }
    return out;
  }

  function i3VaseSides(geo, side) {
    var pts = [], N = 48;
    for (var i = 0; i <= N; i++) {
      var z = I3_ZMAX * i / N;
      pts.push([geo.cx + side * geo.hw(z), geo.y(z)]);
    }
    return pts;
  }

  /* なめらかな花瓶の輪郭（reveal で左→上→右の順に描き進める） */
  function i3DrawSilhouette(geo, a, reveal, opt) {
    if (a <= 0.02) return;
    opt = opt || {};
    var f = fx();
    var w = Math.max(1.3, 1.5 * f);
    var hw0 = geo.hw(0), hwT = geo.hw(I3_ZMAX);
    var ry0 = hw0 * 0.30, ryT = hwT * 0.30;
    var rev = clamp(reveal == null ? 1 : reveal, 0, 1);
    var r1 = clamp(rev / 0.44, 0, 1);
    var r2 = clamp((rev - 0.42) / 0.20, 0, 1);
    var r3 = clamp((rev - 0.60) / 0.40, 0, 1);
    var left = i3VaseSides(geo, -1);
    var right = i3VaseSides(geo, 1).reverse();
    if (rev >= 0.995 && opt.fill !== false) {
      var poly = left
        .concat(i3EllipsePts(geo.cx, geo.y(I3_ZMAX), hwT, ryT, Math.PI, 0, 20))
        .concat(right)
        .concat(i3EllipsePts(geo.cx, geo.y(0), hw0, -ry0, 0, Math.PI, 20));
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = 'rgba(43,91,132,0.055)';
      ctx.beginPath();
      ctx.moveTo(poly[0][0], poly[0][1]);
      for (var pi = 1; pi < poly.length; pi++) ctx.lineTo(poly[pi][0], poly[pi][1]);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    if (rev > 0.02) {
      inkPts(i3EllipsePts(geo.cx, geo.y(0), hw0, -ry0, 0, Math.PI, 24),
        { color: C.ink, width: w * 0.8, jitter: 0.25, seed: 704, alpha: a * 0.45 * clamp(rev * 2.5, 0, 1) });
    }
    if (r1 > 0.002) {
      var lp = partial(left, r1);
      if (lp.length > 1) inkPts(lp, { color: C.ink, width: w, jitter: 0.3, seed: 701, alpha: a });
    }
    if (r2 > 0.002) {
      var tp = partial(i3EllipsePts(geo.cx, geo.y(I3_ZMAX), hwT, ryT, Math.PI, 0, 24), r2);
      if (tp.length > 1) inkPts(tp, { color: C.ink, width: w * 0.9, jitter: 0.25, seed: 702, alpha: a * 0.85 });
    }
    if (r3 > 0.002) {
      var rp = partial(right, r3);
      if (rp.length > 1) inkPts(rp, { color: C.ink, width: w, jitter: 0.3, seed: 703, alpha: a });
    }
  }

  /* 円板を下から積み上げた立体。prog=0〜n（小数可） */
  function i3DrawStack(geo, n, prog, a) {
    if (a <= 0.02) return;
    n = Math.max(1, Math.round(n));
    var dz = I3_ZMAX / n;
    var full = Math.min(n, Math.floor(prog + 1e-6));
    var frac = clamp(prog - full, 0, 1);
    var partialTop = (full < n && frac > 0.004);
    if (full <= 0 && !partialTop) return;
    var f = fx();
    var w = Math.max(1.1, 1.3 * f);
    var L = [], R = [], k, hw;
    for (k = 0; k < full; k++) {
      hw = geo.hw((k + 0.5) * dz);
      L.push([geo.cx - hw, geo.y(k * dz)]);
      L.push([geo.cx - hw, geo.y((k + 1) * dz)]);
      R.push([geo.cx + hw, geo.y(k * dz)]);
      R.push([geo.cx + hw, geo.y((k + 1) * dz)]);
    }
    var topZ = full * dz, topHw = full > 0 ? geo.hw((full - 0.5) * dz) : 0;
    if (partialTop) {
      topZ = full * dz + frac * dz;
      topHw = geo.hw((full + 0.5) * dz);
      L.push([geo.cx - topHw, geo.y(full * dz)]);
      L.push([geo.cx - topHw, geo.y(topZ)]);
      R.push([geo.cx + topHw, geo.y(full * dz)]);
      R.push([geo.cx + topHw, geo.y(topZ)]);
    }
    var ry0 = geo.hw(0) * 0.30, ryT = topHw * 0.30;
    var poly = L.concat(i3EllipsePts(geo.cx, geo.y(topZ), topHw, ryT, Math.PI, 0, 18))
      .concat(R.slice().reverse())
      .concat(i3EllipsePts(geo.cx, geo.y(0), geo.hw(0), -ry0, 0, Math.PI, 18));
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(43,91,132,0.10)';
    ctx.beginPath();
    ctx.moveTo(poly[0][0], poly[0][1]);
    for (var pi = 1; pi < poly.length; pi++) ctx.lineTo(poly[pi][0], poly[pi][1]);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    /* 輪郭は藍 */
    inkPts(poly.concat([poly[0]]),
      { color: C.indigo, width: w, jitter: 0.22, seed: 712, alpha: a * 0.8 });
    /* 各層の上端楕円（層が読める間隔のときだけ） */
    var layerH = dz * geo.sc;
    var every = layerH >= 3.2 ? 1 : Math.ceil(3.6 / Math.max(0.6, layerH));
    for (k = 1; k <= full; k++) {
      if (k % every !== 0) continue;
      var zk = k * dz;
      if (zk >= I3_ZMAX - 0.001) continue;
      var hk = geo.hw((k - 0.5) * dz);
      inkPts(i3EllipsePts(geo.cx, geo.y(zk), hk, hk * 0.22, 0, Math.PI * 2, 26),
        { color: C.indigo, width: Math.max(0.9, 1.0 * f), jitter: 0.2,
          seed: 713 + (k % 5), alpha: a * 0.32 });
    }
  }

  /* 1枚の円板（朱）。cy は上端の中心 */
  function i3DrawDisc(cx, cy, rx, th, a) {
    if (a <= 0.02 || rx <= 1) return;
    var f = fx();
    var w = Math.max(1.3, 1.5 * f);
    var ry = rx * 0.30;
    var arc = i3EllipsePts(cx, cy + th, rx, -ry, Math.PI, 0, 20);
    var i;
    var top = i3EllipsePts(cx, cy, rx, ry, 0, Math.PI * 2, 30);
    /* 花瓶の上に重なるときも読めるよう、紙色の下地を敷いてから描く */
    ctx.save();
    ctx.globalAlpha = a * 0.94;
    ctx.fillStyle = C.cream;
    ctx.beginPath();
    ctx.moveTo(cx - rx, cy);
    ctx.lineTo(cx - rx, cy + th);
    for (i = 0; i < arc.length; i++) ctx.lineTo(arc[i][0], arc[i][1]);
    ctx.lineTo(cx + rx, cy);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(top[0][0], top[0][1]);
    for (i = 1; i < top.length; i++) ctx.lineTo(top[i][0], top[i][1]);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    /* 側面 */
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(217,78,65,0.14)';
    ctx.beginPath();
    ctx.moveTo(cx - rx, cy);
    ctx.lineTo(cx - rx, cy + th);
    for (i = 0; i < arc.length; i++) ctx.lineTo(arc[i][0], arc[i][1]);
    ctx.lineTo(cx + rx, cy);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    /* 上端の面 */
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(217,78,65,0.16)';
    ctx.beginPath();
    ctx.moveTo(top[0][0], top[0][1]);
    for (i = 1; i < top.length; i++) ctx.lineTo(top[i][0], top[i][1]);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    inkPts(top, { color: C.verm, width: w, jitter: 0.25, seed: 761, alpha: a });
    inkPts([[cx - rx, cy], [cx - rx, cy + th]], { color: C.verm, width: w, jitter: 0.2, seed: 762, alpha: a });
    inkPts([[cx + rx, cy], [cx + rx, cy + th]], { color: C.verm, width: w, jitter: 0.2, seed: 763, alpha: a });
    inkPts(arc, { color: C.verm, width: w * 0.9, jitter: 0.2, seed: 764, alpha: a * 0.9 });
  }

  /* 高さの寸法線（狭幅は花瓶の左、広い画面は右に置く） */
  function i3DimX(geo) {
    if (geo.narrow) return geo.cx - geo.hw(5) * 1.42 - 8;
    return geo.cx + geo.hw(5) * 1.42 + (geo.narrow ? 8 : 16);
  }

  function i3DrawDim(geo, a, size) {
    if (a <= 0.02) return;
    var f = fx();
    var w = Math.max(1.1, 1.2 * f);
    var dx = i3DimX(geo);
    var left = !!geo.narrow;
    var y0 = geo.y(0), y1 = geo.y(I3_ZMAX);
    var inner = left ? -1 : 1;
    inkPts([[geo.cx + inner * geo.hw(0) * 0.75, y0], [dx - inner * 5, y0]],
      { color: C.light, width: w * 0.9, jitter: 0.15, seed: 751, alpha: a * 0.7 });
    inkPts([[geo.cx + inner * geo.hw(I3_ZMAX) * 0.75, y1], [dx - inner * 5, y1]],
      { color: C.light, width: w * 0.9, jitter: 0.15, seed: 752, alpha: a * 0.7 });
    lineWithArrow(dx, y1, dx, y0, C.indigo, w, a);
    lineWithArrow(dx, y0, dx, y1, C.indigo, w, a);
    text('高さ 10cm', dx + inner * 5, (y0 + y1) / 2,
      { size: size || geo.as, color: C.indigo, align: left ? 'right' : 'left',
        weight: 700, alpha: a, maxWidth: left ? Math.max(34, dx - 12) : W - dx - 8 });
  }

  /* ステージ上部の数値（体積・真の体積・差） */
  function i3Numbers(n, vol, a) {
    if (a <= 0.02) return;
    var narrow = W < 620;
    var f = fx();
    var s = fsValue();
    var y = narrow ? H * 0.095 : H * 0.085;
    var d = vol - I3_TRUE;
    var dS = '差 ' + (d < -0.05 ? '\u2212' : (d > 0.05 ? '+' : '')) + Math.abs(d).toFixed(1);
    var volS = '体積 ' + vol.toFixed(1) + 'cm\u00B3（' + n + '枚）';
    var trueS = '真の体積 ' + I3_TRUE.toFixed(1) + 'cm\u00B3';
    if (narrow) {
      text(volS, W * 0.5, y, { size: s, weight: 700, alpha: a, maxWidth: W * 0.96 });
      text(trueS + ' ／ ' + dS, W * 0.5, y + s * 1.5,
        { size: s, weight: 700, color: C.verm, alpha: a, maxWidth: W * 0.96 });
    } else {
      text(volS + ' ／ ' + trueS + ' ／ ' + dS,
        W * 0.5, y, { size: s, weight: 700, alpha: a, maxWidth: W * 0.96 });
    }
  }

  function i3DrawScene(a) {
    if (a <= 0.01) return;
    var step = S.i3Step | 0;
    var geo = i3Geo(step);
    var f = fx();
    var as = geo.as;
    var bs = Math.max(11, as);            /* 注記・寸法ラベルは狭幅でも 11px 以上 */
    var k, zk, hk;

    if (step === 0) {
      i3DrawSilhouette(geo, a, S.i3Reveal);
      /* 回転体であることを示す薄い水平の楕円（上下）。
         横半径は口 r(0)・底 r(10) のスケールに合わせ、縦半径は横×0.30 */
      var revA = a * clamp((S.i3Reveal - 0.85) / 0.15, 0, 1);
      if (revA > 0.02) {
        [0, I3_ZMAX].forEach(function (z) {
          var wrx = geo.hw(z) * 1.18;
          inkPts(i3EllipsePts(geo.cx, geo.y(z), wrx, wrx * 0.30, 0, Math.PI * 2, 34),
            { color: C.indigo, width: 1.0, jitter: 0.2, seed: 721 + z, alpha: revA * 0.38 });
        });
      }
      i3DrawDim(geo, a * S.i3DimA, bs);
      if (S.i3NoteA > 0.02) {
        var na0 = a * S.i3NoteA;
        var nColor = '#5b5850';             /* 薄墨より濃く、最終状態で読める色 */
        if (geo.narrow) {
          /* 狭幅は花瓶の上（数値のない場所）に2行で置く */
          text('曲がっていて、', 6, H * 0.095,
            { size: Math.max(10.5, bs), color: nColor, align: 'left', alpha: na0, maxWidth: W - 12 });
          text('公式では測れない', 6, H * 0.095 + Math.max(10.5, bs) * 1.7,
            { size: Math.max(10.5, bs), color: nColor, align: 'left', alpha: na0, maxWidth: W - 12 });
        } else {
          var nx = i3DimX(geo) + 5;
          var nMaxW = Math.max(bs * 6, W - nx - 4);
          text('曲がっていて、公式では測れない', nx, geo.y(5) + bs * 2.4,
            { size: bs, color: nColor, align: 'left', alpha: na0, maxWidth: nMaxW });
        }
      }
      return;
    }

    if (step === 1) {
      var n1 = I3_PLAY_N;
      var dz1 = I3_ZMAX / n1;
      var stackP = clamp(S.i3Stack, 0, 1) * n1;
      /* 上から下へ入るスライス線 */
      var sliceA = a * clamp(1 - stackP * 1.6, 0, 1);
      if (sliceA > 0.02) {
        var frontZ = I3_ZMAX * (1 - clamp(S.i3Sweep, 0, 1));
        for (k = 1; k < n1; k++) {
          zk = k * dz1;
          if (zk > frontZ + 0.001) continue;
          hk = geo.hw(zk);
          inkPts([[geo.cx - hk - 5, geo.y(zk)], [geo.cx + hk + 5, geo.y(zk)]],
            { color: C.indigo, width: 1.0, jitter: 0.2, seed: 731 + k,
              alpha: sliceA * 0.45, dash: [4, 4] });
        }
        if (S.i3Sweep > 0.001 && S.i3Sweep < 0.999) {
          hk = geo.hw(frontZ);
          inkPts([[geo.cx - hk - 7, geo.y(frontZ)], [geo.cx + hk + 7, geo.y(frontZ)]],
            { color: C.verm, width: 1.6, jitter: 0.2, seed: 749, alpha: sliceA * 0.85 });
        }
      }
      /* 花瓶：積み上げが始まるまでは滑らかな輪郭 */
      var silA = a * clamp(1 - stackP / 0.15, 0, 1);
      if (silA > 0.02) i3DrawSilhouette(geo, silA, 1);
      if (stackP > 0.004) i3DrawStack(geo, n1, stackP, a);
      /* 右へ引き出した1枚（注目している円板だけ朱） */
      var fk = 4;
      var fz = (fk + 0.5) * dz1;
      var fr = geo.hw(fz);
      var pull = clamp(S.i3Pull, 0, 1);
      if (pull > 0.01) {
        var fromX = geo.cx + fr * 1.05;
        var toX = geo.narrow ? W * 0.765 : geo.cx + geo.hw(5) * 1.5 + W * 0.14;
        var dX = lerp(fromX, toX, easeInOutCubic(pull));
        var dY = geo.y(fz);
        var th = clamp(dz1 * geo.sc, 4, H * 0.06);
        i3DrawDisc(dX, dY, fr, th, a * clamp(pull * 2.2, 0, 1));
        if (S.i3NoteA > 0.02) {
          var la = a * S.i3NoteA;
          if (geo.narrow) {
            text('円の面積', dX, dY - fr * 0.3 - bs * 2.6, { size: bs, weight: 700, color: C.verm, alpha: la, maxWidth: W * 0.9 });
            text('× 厚さ', dX, dY - fr * 0.3 - bs * 1.1, { size: bs, weight: 700, color: C.verm, alpha: la, maxWidth: W * 0.9 });
          } else {
            text('円の面積 × 厚さ', dX, dY - fr * 0.3 - bs * 1.5,
              { size: bs, weight: 700, color: C.verm, alpha: la, maxWidth: W * 0.34 });
          }
        }
      }
      i3Numbers(n1, i3VolPartial(n1, stackP), a * S.i3NumA);
      return;
    }

    if (step === 2) {
      var prog = clamp(S.i3Print, 0, 1) * I3_PRINT_N;
      /* 目標の形（薄い線） */
      i3DrawSilhouette(geo, a * 0.20, 1, { fill: false });
      i3DrawStack(geo, I3_PRINT_N, prog, a);
      /* 門型フレーム＋ノズル（フレームはオブジェクト幅に合わせる） */
      var hwMax = geo.hw(5);
      var postDx = hwMax * 1.30 + Math.max(5, W * (geo.narrow ? 0.012 : 0.014));
      var beamY = geo.y(I3_ZMAX) - Math.max(4, H * (geo.narrow ? 0.026 : 0.05));
      var floorY = geo.y(0) + Math.max(3, H * 0.018);
      var fw = Math.max(1.3, 1.5 * f);
      inkPts([[geo.cx - postDx, beamY], [geo.cx - postDx, floorY]],
        { color: C.ink, width: fw, jitter: 0.25, seed: 741, alpha: a });
      inkPts([[geo.cx + postDx, beamY], [geo.cx + postDx, floorY]],
        { color: C.ink, width: fw, jitter: 0.25, seed: 742, alpha: a });
      inkPts([[geo.cx - postDx - 6, beamY], [geo.cx + postDx + 6, beamY]],
        { color: C.ink, width: fw * 1.15, jitter: 0.25, seed: 743, alpha: a });
      /* ノズル：いま積んでいる層の幅の中で左右に往復し、その層の直上に降りる */
      var curZ = (prog / I3_PRINT_N) * I3_ZMAX;
      var travelHw = Math.max(geo.hw(clamp(curZ, 0.6, I3_ZMAX - 0.6)), hwMax * 0.45);
      var nz = geo.cx + clamp(S.i3Nozz, -1, 1) * travelHw * 0.9;
      var nzW = Math.max(3.2, as * 0.6);
      var nzH = nzW * 1.2;
      var tipY = clamp(geo.y(curZ) - Math.max(3, H * 0.022), beamY + nzH, floorY - 2);
      inkPts([[nz, beamY], [nz, tipY - nzH]],
        { color: C.ink, width: fw * 0.9, jitter: 0.15, seed: 744, alpha: a });
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = C.ink;
      ctx.beginPath();
      ctx.moveTo(nz - nzW, tipY - nzH);
      ctx.lineTo(nz + nzW, tipY - nzH);
      ctx.lineTo(nz + nzW * 0.42, tipY);
      ctx.lineTo(nz - nzW * 0.42, tipY);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      if (S.i3NoteA > 0.02) {
        var nx2 = geo.narrow ? 6 : W * 0.055;
        var ny2 = geo.narrow ? H * 0.40 : H * 0.44;
        var maxW2 = Math.max(bs * 6, (geo.cx - postDx) - nx2 - 4);
        var na = a * S.i3NoteA;
        if (geo.narrow) {
          text('薄い層を重ねる', nx2, ny2,
            { size: bs, weight: 700, color: C.indigo, align: 'left', alpha: na, maxWidth: maxW2 });
          text('＝輪切りを積む', nx2, ny2 + bs * 1.8,
            { size: bs, weight: 700, color: C.indigo, align: 'left', alpha: na, maxWidth: maxW2 });
        } else {
          /* 広い画面ではフレームのすぐ左に寄せる */
          var nRight = geo.cx - postDx - 14;
          text('薄い層を重ねる', nRight, ny2,
            { size: bs, weight: 700, color: C.indigo, align: 'right', alpha: na, maxWidth: nRight - 4 });
          text('＝輪切りの積み上げ', nRight, ny2 + bs * 1.8,
            { size: bs, weight: 700, color: C.indigo, align: 'right', alpha: na, maxWidth: nRight - 4 });
        }
      }
      text('40層', geo.cx, floorY + 8 + bs * 0.5,
        { size: bs, color: C.light, alpha: a * S.i3NumA });
      i3Numbers(I3_PRINT_N, i3VolPartial(I3_PRINT_N, prog), a * S.i3NumA);
      return;
    }

    /* i3-play：枚数 n をそのまま層数にする（ギザギザ→なめらか） */
    var n3 = clamp(S.i3UserN | 0, I3_N_MIN, I3_N_MAX);
    i3DrawSilhouette(geo, a * 0.22, 1, { fill: false });
    i3DrawStack(geo, n3, n3, a);
    i3Numbers(n3, i3Vol(n3), a);
  }

  /* 各ステップの enter：開始時点の見え方を即時確定する */
  function i3Enter(step) {
    enterInteg(3);
    S.i3Step = step;
    S.i3Ms = 0;
    S.i3Reveal = 1; S.i3DimA = 1; S.i3Sweep = 1; S.i3Pull = 1;
    S.i3NoteA = 1; S.i3Stack = 1; S.i3Print = 1; S.i3Nozz = 0; S.i3NumA = 1;
    S.i3N = I3_PLAY_N; S.i3Sum = i3Vol(I3_PLAY_N);
    S.i3UserN = I3_PLAY_N;
    if (step === 0) {
      S.i3Reveal = 0; S.i3DimA = 0; S.i3NoteA = 0; S.i3NumA = 0;
      S.i3Sweep = 0; S.i3Pull = 0; S.i3Stack = 0;
      S.i3N = 0; S.i3Sum = 0;
    } else if (step === 1) {
      S.i3Reveal = 1; S.i3DimA = 1; S.i3NoteA = 0; S.i3NumA = 0;
      S.i3Sweep = 0; S.i3Pull = 0; S.i3Stack = 0;
      S.i3N = 0; S.i3Sum = 0;
    } else if (step === 2) {
      S.i3Print = 0; S.i3NoteA = 0; S.i3NumA = 0; S.i3Nozz = 1;
      S.i3N = 0; S.i3Sum = 0;
    } else {
      S.i3Stack = 1; S.i3NumA = 1; S.i3NoteA = 1;
      S.i3N = S.i3UserN; S.i3Sum = i3Vol(S.i3UserN);
    }
  }

  /* tick：ms（ステップ内ミリ秒）から決定論的に決める */
  function i3Tick(step, ms) {
    ms = ms == null ? 0 : ms;
    S.i3Step = step;
    S.i3Ms = ms;
    if (step === 0) {
      S.i3Reveal = clamp((ms - 250) / 2600, 0, 1);
      S.i3DimA = clamp((ms - 2800) / 700, 0, 1);
      S.i3NoteA = clamp((ms - 3900) / 800, 0, 1);
      S.i3NumA = 0; S.i3Sweep = 0; S.i3Pull = 0; S.i3Stack = 0;
      S.i3N = 0; S.i3Sum = 0;
    } else if (step === 1) {
      S.i3Reveal = 1; S.i3DimA = 1;
      S.i3Sweep = clamp((ms - 250) / 2200, 0, 1);
      S.i3Pull = easeInOutCubic(clamp((ms - 3000) / 1000, 0, 1));
      S.i3NoteA = clamp((ms - 3500) / 700, 0, 1);
      S.i3Stack = clamp((ms - 5200) / 3600, 0, 1);
      S.i3NumA = clamp((ms - 4700) / 700, 0, 1);
      S.i3N = Math.round(S.i3Stack * I3_PLAY_N);
      S.i3Sum = i3VolPartial(I3_PLAY_N, S.i3Stack * I3_PLAY_N);
    } else if (step === 2) {
      S.i3Print = clamp((ms - 900) / 6200, 0, 1);
      S.i3Nozz = REDUCED ? 0 : Math.sin(ms / 520);
      S.i3NumA = clamp((ms - 1200) / 700, 0, 1);
      S.i3NoteA = clamp((ms - 2400) / 800, 0, 1);
      S.i3N = I3_PRINT_N;
      S.i3Sum = i3VolPartial(I3_PRINT_N, S.i3Print * I3_PRINT_N);
    } else {
      S.i3UserN = clamp(S.i3UserN | 0, I3_N_MIN, I3_N_MAX);
      S.i3N = S.i3UserN; S.i3Sum = i3Vol(S.i3UserN);
      S.i3Reveal = 1; S.i3Stack = 1; S.i3NumA = 1; S.i3NoteA = 1;
    }
  }

  /* ================================================================== */
  /* 積分 Scene 4「データから『上位何％』を測る」の本描画                 */
  /*   正規分布 μ=50, σ=10。右側の面積を「上位の割合」として読む          */
  /* ================================================================== */
  var I4_MU = 50, I4_SIG = 10;
  var I4_XMIN = 15, I4_XMAX = 85;            /* 表示範囲 */
  var I4_OPMIN = 20, I4_OPMAX = 80;          /* 操作範囲（1点刻み） */
  var I4_PDF_PEAK = 1 / (I4_SIG * Math.sqrt(2 * Math.PI));

  /* Abramowitz & Stegun 7.1.26（最大誤差 1.5e-7） */
  function erf(x) {
    var s = x < 0 ? -1 : 1, ax = Math.abs(x);
    var t = 1 / (1 + 0.3275911 * ax);
    var y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t -
      0.284496736) * t + 0.254829592) * t * Math.exp(-ax * ax);
    return s * y;
  }
  /* 正規分布（積分編 Scene 4）から使う別名 */
  function i4Erf(x) { return erf(x); }
  function i4Pdf(x) {
    var d = (x - I4_MU) / I4_SIG;
    return Math.exp(-d * d / 2) / (I4_SIG * Math.sqrt(2 * Math.PI));
  }
  function i4Right(x) {
    return 0.5 * (1 - i4Erf((x - I4_MU) / (I4_SIG * Math.SQRT2)));
  }
  function i4PctStr(x) { return (i4Right(clamp(x, I4_XMIN, I4_XMAX)) * 100).toFixed(1); }
  function i4People(x) { return Math.round(i4Right(clamp(x, I4_XMIN, I4_XMAX)) * 100); }

  function i4Geo() {
    var narrow = W < 620;
    var as = Math.max(9.5, 9.6 * fx());
    if (narrow) {
      return {
        narrow: true, as: as, condY: H * 0.050, numY: H * 0.125,
        /* 右下の再生ボタン（8px + 最大46px角 + 余白）に「80」が掛からないよう、
           プロットの右端をボタン領域より左へ寄せる */
        g: { x0: W * 0.075, x1: Math.min(W * 0.795, W - 69), yT: H * 0.32, yB: H * 0.735 }
      };
    }
    return {
      narrow: false, as: as, condY: H * 0.044, numY: H * 0.102,
      g: { x0: W * 0.075, x1: W * 0.955, yT: H * 0.22, yB: H * 0.80 }
    };
  }
  function i4X(g, x) {
    return g.x0 + (clamp(x, I4_XMIN, I4_XMAX) - I4_XMIN) /
      (I4_XMAX - I4_XMIN) * (g.x1 - g.x0);
  }
  function i4Y(g, p) {
    return g.yB - clamp(p, 0, I4_PDF_PEAK) / I4_PDF_PEAK * (g.yB - g.yT);
  }
  /* [xa,xb] の曲線の下（x軸まで）の多角形 */
  function i4AreaPoly(g, xa, xb) {
    var pts = [[i4X(g, xa), g.yB]];
    var N = 48;
    for (var i = 0; i <= N; i++) {
      var x = xa + (xb - xa) * i / N;
      if (x > I4_XMAX) x = I4_XMAX;
      pts.push([i4X(g, x), i4Y(g, i4Pdf(x))]);
    }
    pts.push([i4X(g, xb), g.yB]);
    return pts;
  }

  /* 多角形を薄く塗るだけ（全体の面積用。斜線は右側だけに使う） */
  function i4FillPoly(pts, color, alpha) {
    if (!pts || pts.length < 3 || alpha <= 0.02) return;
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

  function i4Axes(geo, a) {
    var g = geo.g, as = geo.as;
    var f = fx();
    inkPts([[g.x0, g.yB], [g.x1, g.yB]],
      { color: C.ink, width: Math.max(1.4, 1.5 * f), jitter: 0.25, seed: 801, alpha: a });
    inkPts([[g.x0, g.yB], [g.x0, g.yT - 4]],
      { color: C.ink, width: Math.max(1.4, 1.5 * f), jitter: 0.25, seed: 802, alpha: a });
    for (var x = 20; x <= 80; x += 10) {
      var px = i4X(g, x);
      inkPts([[px, g.yB], [px, g.yB + as * 0.32]],
        { color: C.ink, width: 1.1, jitter: 0.12, seed: 803 + x, alpha: a * 0.65 });
      text(String(x), px, g.yB + as * 1.05,
        { size: as, color: C.light, alpha: a, maxWidth: (g.x1 - g.x0) / 6 });
    }
    text('データの多さ（割合）', g.x0, g.yT - as * 1.05,
      { size: as, color: C.light, align: 'left', alpha: a, maxWidth: W * 0.42 });
  }

  /* ヒストグラム（20〜80点を10点刻み）。reveal 0→1 で左から立つ */
  function i4Bars(geo, reveal, a) {
    var g = geo.g;
    for (var i = 0; i < 6; i++) {
      var xa = 20 + i * 10, xb = xa + 10;
      var ba = clamp((reveal - i * 0.09) / 0.38, 0, 1);
      if (ba <= 0.02) continue;
      var yTop = i4Y(g, i4Pdf((xa + xb) / 2));
      var px0 = i4X(g, xa) + 1.6, px1 = i4X(g, xb) - 1.6;
      var yt = lerp(g.yB, yTop, easeOutCubic(ba));
      ctx.save();
      ctx.globalAlpha = a * 0.85;
      ctx.fillStyle = 'rgba(43,91,132,0.10)';
      ctx.fillRect(px0, yt, Math.max(1, px1 - px0), g.yB - yt);
      ctx.restore();
      inkPts([[px0, yt], [px1, yt], [px1, g.yB], [px0, g.yB]],
        { color: C.indigo, width: 1.1, jitter: 0.2, seed: 820 + i, alpha: a * 0.5 });
    }
  }

  function i4Numbers(geo, a) {
    if (a <= 0.02) return;
    var as = geo.as;
    var st = S.i4Step | 0;
    if (st === 0) return;
    var x = Math.round(clamp(S.i4X, I4_OPMIN, I4_OPMAX));
    var l1 = '点数 ' + x + '点以上';
    var l2 = '上位 ' + i4PctStr(x) + '% ／ 100人中 およそ ' + i4People(x) + '人';
    if (geo.narrow) {
      text(l1, W * 0.5, geo.numY,
        { size: as, weight: 700, alpha: a, maxWidth: W * 0.94 });
      text(l2, W * 0.5, geo.numY + as * 1.45,
        { size: as, weight: 700, color: C.verm, alpha: a, maxWidth: W * 0.94 });
    } else {
      text(l1 + ' ／ ' + l2, W * 0.5, geo.numY,
        { size: as, weight: 700, alpha: a, maxWidth: W * 0.94 });
    }
  }

  function i4DrawScene(a) {
    if (a <= 0.01) return;
    var geo = i4Geo(), g = geo.g, as = geo.as;
    var f = fx();
    var i, x, pts;

    i4Axes(geo, a);

    /* 全体の面積（薄い藍）。ステップ2で一瞬強く光らせて「全体＝100%」 */
    if (S.i4WholeA > 0.02) {
      var wholePts = i4AreaPoly(g, I4_XMIN, I4_XMAX);
      i4FillPoly(wholePts, 'rgba(43,91,132,0.085)',
        a * S.i4WholeA * (0.55 + 0.45 * S.i4WholePulse));
      if (S.i4WholePulse > 0.02) {
        i4FillPoly(wholePts, 'rgba(43,91,132,0.22)', a * S.i4WholePulse * 0.8);
      }
    }

    if (S.i4Bars > 0.02) i4Bars(geo, S.i4Bars, a);

    /* 分布の曲線（墨） */
    pts = [];
    for (i = 0; i <= 110; i++) {
      x = I4_XMIN + (I4_XMAX - I4_XMIN) * i / 110;
      pts.push([i4X(g, x), i4Y(g, i4Pdf(x))]);
    }
    var vis = partial(pts, S.i4CurveA);
    if (vis.length > 1) {
      inkPts(vis, { color: C.ink, width: Math.max(1.8, 2.1 * f), jitter: 0.2, seed: 832, alpha: a });
    }

    /* 境界より右を朱のハッチで塗る */
    var bx = clamp(S.i4X, I4_OPMIN, I4_OPMAX);
    if (S.i4HatchA > 0.02) {
      hatchPoly(i4AreaPoly(g, bx, I4_XMAX),
        { verm: true, alpha: a * S.i4HatchA * 0.95, stroke: C.verm, seed: 833 });
    }

    /* 境界線（朱の縦線）と、上部のドラッグ用ハンドル */
    if (S.i4LineA > 0.02) {
      var hx = i4X(g, bx);
      var yCurve = i4Y(g, i4Pdf(bx));
      var yEnd = lerp(g.yB, yCurve, easeOutCubic(S.i4LineA));
      inkPts([[hx, g.yB], [hx, yEnd]],
        { color: C.verm, width: Math.max(1.9, 2.1 * f), jitter: 0.2, seed: 834, alpha: a });
      var hA = clamp((S.i4LineA - 0.55) / 0.45, 0, 1);
      if (hA > 0.02) {
        var hr = Math.max(5, 5.2 * f);
        var hpulse = (mode === 'waiting' && !REDUCED) ? 0.5 + 0.5 * Math.sin(S.now * 0.005) : 0;
        if (hpulse > 0.02) {
          ctx.save();
          ctx.globalAlpha = a * hA * 0.22 * hpulse;
          ctx.fillStyle = C.verm;
          ctx.beginPath();
          ctx.arc(hx, yCurve, hr * 2.0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        ctx.save();
        ctx.globalAlpha = a * hA;
        ctx.fillStyle = C.cream;
        ctx.strokeStyle = C.verm;
        ctx.lineWidth = Math.max(1.6, 1.8 * f);
        ctx.beginPath();
        ctx.arc(hx, yCurve, hr, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = C.verm;
        ctx.beginPath();
        ctx.arc(hx, yCurve, Math.max(1.8, 2.2 * f), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    /* 前提条件を画面上部に常設表示（全4ステップ・時間経過で消さない） */
    text('平均 50点・ばらつき 10点 ／ 全体の面積 ＝ 100%', W * 0.5, geo.condY, {
      size: geo.narrow ? Math.max(9.5, as) : fsNote(),
      color: C.indigo, weight: 700, alpha: a, maxWidth: W * 0.94
    });
    /* i4-use（応用例）：テスト点数以外の身近な応用（部品の不良率・保険料）を添える */
    if ((S.i4Step | 0) === 2) {
      var useA = clamp((S.i4Ms - 300) / 700, 0, 1);
      if (useA > 0.02) {
        pill(['同じ端の面積で計算：', '部品の不良率・保険料'], i4X(g, 29), g.yT + (g.yB - g.yT) * 0.22, {
          size: 11, color: C.indigo, border: 'rgba(43,91,132,.4)',
          alpha: a * useA, maxW: W * 0.44
        });
      }
    }

    i4Numbers(geo, a * S.i4NumA);
  }

  /* 各ステップの enter：開始時点の見え方を即時確定する */
  function i4Enter(step) {
    enterInteg(4);
    S.i4Step = step;
    S.i4Ms = 0;
    S.i4Bars = 0; S.i4CurveA = 0; S.i4WholeA = 0; S.i4WholePulse = 0;
    S.i4LineA = 0; S.i4HatchA = 0; S.i4NumA = 0;
    S.i4X = 60; S.i4UserX = 60;
    if (step >= 1) {
      S.i4Bars = 0; S.i4CurveA = 1; S.i4WholeA = 1;
    }
    if (step === 2 || step === 3) {
      S.i4Bars = 0;
      S.i4LineA = 1; S.i4HatchA = 1; S.i4NumA = 1;
    }
  }

  /* tick：ms（ステップ内ミリ秒）から決定論的に決める */
  function i4Tick(step, ms) {
    ms = ms == null ? 0 : ms;
    S.i4Step = step;
    S.i4Ms = ms;
    if (step === 0) {
      S.i4Bars = clamp((ms - 400) / 2600, 0, 1);
      S.i4CurveA = clamp((ms - 3300) / 2200, 0, 1);
      S.i4WholeA = 0; S.i4WholePulse = 0;
      S.i4LineA = 0; S.i4HatchA = 0;
      S.i4NumA = clamp((ms - 6200) / 900, 0, 1);
      S.i4X = 60;
    } else if (step === 1) {
      S.i4Bars = 0; S.i4CurveA = 1; S.i4WholeA = 1;
      S.i4WholePulse = clamp(1 - Math.abs(ms - 1400) / 1300, 0, 1);
      S.i4LineA = clamp((ms - 1900) / 600, 0, 1);
      S.i4HatchA = clamp((ms - 2500) / 900, 0, 1);
      S.i4NumA = clamp((ms - 3000) / 800, 0, 1);
      S.i4X = 60;
    } else if (step === 2) {
      S.i4Bars = 0; S.i4CurveA = 1; S.i4WholeA = 1; S.i4WholePulse = 0;
      S.i4LineA = 1; S.i4HatchA = 1; S.i4NumA = 1;
      if (ms < 1500) S.i4X = 60;
      else if (ms < 3500) S.i4X = lerp(60, 45, easeInOutCubic((ms - 1500) / 2000));
      else if (ms < 5400) S.i4X = 45;
      else if (ms < 7000) S.i4X = lerp(45, 75, easeInOutCubic((ms - 5400) / 1600));
      else if (ms < 7800) S.i4X = 75;
      else S.i4X = lerp(75, 60, easeInOutCubic(clamp((ms - 7800) / 1200, 0, 1)));
    } else {
      S.i4Bars = 0; S.i4CurveA = 1; S.i4WholeA = 1; S.i4WholePulse = 0;
      S.i4LineA = 1; S.i4HatchA = 1; S.i4NumA = 1;
      S.i4X = clamp(S.i4UserX, I4_OPMIN, I4_OPMAX);
    }
  }

  /* ================================================================== */
  /* 積分 Scene 5「CGのリアルな光と、宇宙船の位置」の本描画               */
  /*   光：12方向の寄与 L·cosθ の積み上げ／宇宙船：a → v → x の2段階積分   */
  /* ================================================================== */

  /* 12方向の光源。真上を0°、左（窓）を負、右（壁）を正とする。
     窓の方向（-68°）がいちばん強い */
  var I5_LIGHT = [
    { a: -78, L: 0.95 },
    { a: -68, L: 1.55 },
    { a: -56, L: 0.90 },
    { a: -44, L: 0.70 },
    { a: -30, L: 1.05 },
    { a: -14, L: 0.75 },
    { a: 2, L: 0.85 },
    { a: 16, L: 1.00 },
    { a: 30, L: 0.65 },
    { a: 44, L: 0.80 },
    { a: 58, L: 0.55 },
    { a: 72, L: 0.45 }
  ];
  var I5_N = I5_LIGHT.length;
  var I5_FLY = 900;                         /* 1本が P に届くまでの時間（ms） */
  var I5_AMBER = '#C08A2E';
  /* 正規化前の合計（Σ L·cosθ）。明るさ0〜1はこれを分母にする */
  var I5_SUM_L = (function () {
    var s = 0;
    for (var i = 0; i < I5_N; i++) {
      s += I5_LIGHT[i].L * Math.cos(I5_LIGHT[i].a * Math.PI / 180);
    }
    return s;
  })();

  /* 後半：宇宙船の2段階積分（数値モデルの単一ソース） */
  function i5Acc(t) { var s = Math.sin(Math.PI * t / 10); return 2 * s * s; }
  function i5Vel(t) { return t - (5 / Math.PI) * Math.sin(Math.PI * t / 5); }
  function i5Pos(t) { return t * t / 2 - (25 / (Math.PI * Math.PI)) * (1 - Math.cos(Math.PI * t / 5)); }
  var I5_VMAX = [2, 10, 50];
  function i5Val(kind, t) { return kind === 0 ? i5Acc(t) : (kind === 1 ? i5Vel(t) : i5Pos(t)); }

  /* 矢印の到着時刻（ステップ内 ms）。窓から6本 → 天井・壁の6本 */
  function i5ArriveMs(i) {
    return 1000 + (i < 6 ? i * 1000 : (i - 6) * 1250);
  }
  /* 1本ごとの飛来の進み（0=出発前、1=P に到着） */
  function i5ArrowP(step, i, ms) {
    if (step === 0 && i >= 6) return 0;
    if (step >= 1 && i < 6) return 1;
    var tArr = i5ArriveMs(i);
    return clamp((ms - (tArr - I5_FLY)) / I5_FLY, 0, 1);
  }

  /* 部屋の断面（左に窓、上に天井、右に壁、下に机）。P は机の上 */
  function i5RoomGeo() {
    return {
      x0: W * 0.085, x1: W * 0.84,
      yT: H * 0.235, yB: H * 0.875,
      deskY: H * 0.70, desk0: W * 0.26, desk1: W * 0.64,
      px: W * 0.45, py: H * 0.70
    };
  }
  /* P から角度 deg の向きに伸ばした光線が、部屋の輪郭に当たる点 */
  function i5RaySrc(g, deg) {
    var th = deg * Math.PI / 180;
    var dx = Math.sin(th), dy = -Math.cos(th);
    var s = Infinity, t;
    if (dx < -1e-6) { t = (g.x0 - g.px) / dx; if (t > 0 && t < s) s = t; }
    if (dx > 1e-6) { t = (g.x1 - g.px) / dx; if (t > 0 && t < s) s = t; }
    if (dy < -1e-6) { t = (g.yT - g.py) / dy; if (t > 0 && t < s) s = t; }
    if (!isFinite(s)) s = 1;
    return [g.px + dx * s, g.py + dy * s];
  }

  function i5Tick(step, ms) {
    ms = ms == null ? 0 : ms;
    S.i5Step = step;
    S.i5Ms = ms;

    /* 光：12方向の寄与を順に足す（到着した分だけ明るくなる） */
    var i, p, sum = 0, cnt = 0, w;
    for (i = 0; i < I5_N; i++) {
      p = (step <= 1) ? i5ArrowP(step, i, ms) : 1;
      S.i5ArrowP[i] = p;
      if (p >= 0.999) cnt++;
      w = clamp((p - 0.75) / 0.25, 0, 1);
      sum += w * I5_LIGHT[i].L * Math.cos(I5_LIGHT[i].a * Math.PI / 180);
    }
    S.i5Arrows = cnt;
    S.i5SumL = sum;
    S.i5Light = clamp(sum / I5_SUM_L, 0, 1);

    if (step === 0) {
      S.i5RoomA = 1;
      S.i5NoteA = clamp((ms - 300) / 900, 0, 1);
      S.i5BarA = clamp((ms - 700) / 800, 0, 1);
      S.i5CGa = 1; S.i5SpaceA = 0;
      S.i5T = 0; S.i5T1 = 0; S.i5T2 = 0; S.i5Acc = 0; S.i5ShipA = 0;
    } else if (step === 1) {
      S.i5RoomA = 1; S.i5NoteA = 1; S.i5BarA = 1;
      S.i5CGa = 1; S.i5SpaceA = 0;
      S.i5T = 0; S.i5T1 = 0; S.i5T2 = 0; S.i5Acc = 0; S.i5ShipA = 0;
    } else if (step === 2) {
      /* 宇宙船へフェードで切り替え、1段目（加速度）のグラフを左から描く */
      S.i5CGa = 1 - easeInOutCubic(clamp(ms / 700, 0, 1));
      S.i5SpaceA = easeInOutCubic(clamp((ms - 120) / 700, 0, 1));
      S.i5RoomA = 1; S.i5NoteA = 1; S.i5BarA = 1;
      S.i5T1 = 10 * clamp((ms - 900) / 8600, 0, 1);
      S.i5T2 = 0;
      S.i5T = S.i5T1;
      S.i5Acc = S.i5T1 / 10;
      S.i5ShipA = S.i5SpaceA;
    } else {
      /* 2段階の積分を順番にゆっくり可視化：
         前半（0.4〜5.8秒）：1段目（加速度）の面積 → 2段目（速さ）
         後半（5.6〜11.8秒）：2段目（速さ）の面積 → 3段目（現在地）＆宇宙船 */
      S.i5CGa = 0; S.i5SpaceA = 1;
      S.i5T1 = 10 * clamp((ms - 400) / 5400, 0, 1);
      S.i5T2 = 10 * clamp((ms - 5600) / 6200, 0, 1);
      S.i5T = S.i5T2 > 0.01 ? S.i5T2 : S.i5T1;
      S.i5Acc = S.i5T1 / 10;
      S.i5ShipA = 1;
    }
  }

  /* enter は tick(step, 0) と同じ見え方を即時に作る（前ステップの残像なし） */
  function i5Enter(step) {
    enterInteg(5);
    S.i5Step = step;
    S.i5Ms = 0;
    for (var i = 0; i < I5_N; i++) S.i5ArrowP[i] = 0;
    S.i5Arrows = 0; S.i5Light = 0; S.i5SumL = 0;
    S.i5RoomA = 0; S.i5NoteA = 0; S.i5BarA = 0;
    S.i5CGa = 0; S.i5SpaceA = 0; S.i5Acc = 0; S.i5T = 0; S.i5T1 = 0; S.i5T2 = 0; S.i5ShipA = 0;
    i5Tick(step, 0);
  }

  /* ---- 前半：CGの光（部屋の断面・12本の矢印・P の明るさ） ---- */
  function i5Glow(a, g) {
    var light = clamp(S.i5Light, 0, 1);
    if (light <= 0.01) return;
    var rBase = Math.min(W * 0.42, H * 0.85);
    var R = rBase * (0.18 + 0.46 * light);
    var nat = light;                     /* 0＝ぎこちない段階、1＝自然な柔らかい光 */
    var awk = 1 - nat;
    ctx.save();
    ctx.beginPath();
    ctx.rect(g.x0, g.yT, g.x1 - g.x0, g.yB - g.yT);
    ctx.clip();
    /* ぎこちない：硬い縁の同心円（段が見える） */
    if (awk > 0.02) {
      var bR = rBase * 0.30;
      for (var k = 0; k < 4; k++) {
        ctx.globalAlpha = a * awk * 0.11 * (1 - k * 0.16);
        ctx.fillStyle = '#E8B44E';
        ctx.beginPath();
        ctx.arc(g.px, g.py, bR * (0.6 + k * 0.48) * (0.6 + 0.4 * light), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    /* 自然：暖色の放射グラデーション */
    var gr = ctx.createRadialGradient(g.px, g.py, 0, g.px, g.py, R);
    gr.addColorStop(0, 'rgba(250,214,130,' + (0.55 * nat).toFixed(3) + ')');
    gr.addColorStop(0.30, 'rgba(248,206,120,' + (0.30 * nat).toFixed(3) + ')');
    gr.addColorStop(0.65, 'rgba(244,198,110,' + (0.12 * nat).toFixed(3) + ')');
    gr.addColorStop(1, 'rgba(244,198,110,0)');
    ctx.globalAlpha = a;
    ctx.fillStyle = gr;
    ctx.beginPath();
    ctx.arc(g.px, g.py, R, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function i5Arrows(a, g) {
    var step = S.i5Step | 0;
    var maxI = (step === 0) ? 6 : I5_N;
    var f = fx();
    for (var i = 0; i < maxI; i++) {
      var p = clamp(S.i5ArrowP[i] || 0, 0, 1);
      if (p <= 0.001) continue;
      var src = i5RaySrc(g, I5_LIGHT[i].a);
      var dx = g.px - src[0], dy = g.py - src[1];
      var d = Math.sqrt(dx * dx + dy * dy) || 1;
      var rem = Math.max(3, 5 * f);        /* 矢じりは P の手前で止め、点を隠さない */
      var run = Math.max(0, d * p - rem);
      var ex = src[0] + dx / d * run;
      var ey = src[1] + dy / d * run;
      var al = a * (0.28 + 0.52 * p);
      lineWithArrow(src[0], src[1], ex, ey, I5_AMBER, Math.max(1.1, 1.4 * f), al);
    }
  }

  function i5DrawCG(a) {
    if (a <= 0.01) return;
    var g = i5RoomGeo();
    var f = fx();
    var roomA = a * clamp(S.i5RoomA, 0, 1);
    var lw = Math.max(1.2, 1.4 * f);

    /* 部屋の線画 */
    inkPts([[g.x0, g.yB], [g.x0, g.yT]], { color: C.ink, width: lw, jitter: 0.3, seed: 601, alpha: roomA });
    inkPts([[g.x0, g.yT], [g.x1, g.yT]], { color: C.ink, width: lw, jitter: 0.3, seed: 602, alpha: roomA });
    inkPts([[g.x1, g.yT], [g.x1, g.yB]], { color: C.ink, width: lw, jitter: 0.3, seed: 603, alpha: roomA });
    inkPts([[g.x0, g.yB], [g.x1, g.yB]], { color: C.ink, width: lw, jitter: 0.3, seed: 604, alpha: roomA });

    /* 窓（左の壁の開口）。外の明るみと桟 */
    var wIn = g.x0 + Math.max(7, W * 0.030);
    var wy0 = H * 0.30, wy1 = H * 0.575;
    ctx.save();
    ctx.globalAlpha = roomA * 0.55;
    ctx.fillStyle = 'rgba(250,236,196,0.9)';
    ctx.fillRect(g.x0 + 1, wy0 + 1, wIn - g.x0 - 1, wy1 - wy0 - 2);
    ctx.restore();
    inkPts([[wIn, wy0], [wIn, wy1]], { color: C.ink, width: 1.1, jitter: 0.2, seed: 605, alpha: roomA * 0.85 });
    inkPts([[g.x0, wy0], [wIn, wy0]], { color: C.ink, width: 1.1, jitter: 0.2, seed: 606, alpha: roomA * 0.85 });
    inkPts([[g.x0, wy1], [wIn, wy1]], { color: C.ink, width: 1.1, jitter: 0.2, seed: 607, alpha: roomA * 0.85 });
    inkPts([[g.x0, (wy0 + wy1) / 2], [wIn, (wy0 + wy1) / 2]],
      { color: C.light, width: 1, jitter: 0.2, seed: 608, alpha: roomA * 0.6 });

    /* 机と脚 */
    inkPts([[g.desk0, g.deskY], [g.desk1, g.deskY]],
      { color: C.ink, width: Math.max(1.6, 1.9 * f), jitter: 0.3, seed: 609, alpha: roomA });
    inkPts([[g.desk0 + 6, g.deskY], [g.desk0 + 6, g.yB - 2]],
      { color: C.ink, width: 1.1, jitter: 0.25, seed: 610, alpha: roomA * 0.75 });
    inkPts([[g.desk1 - 6, g.deskY], [g.desk1 - 6, g.yB - 2]],
      { color: C.ink, width: 1.1, jitter: 0.25, seed: 611, alpha: roomA * 0.75 });

    /* P のまわりの明暗（矢印が増えるほど自然な柔らかい光へ） */
    i5Glow(a, g);
    i5Arrows(a, g);

    /* 点 P（朱） */
    var pr = Math.max(2.4, 3.2 * f);
    ctx.save();
    ctx.globalAlpha = a * 0.9;
    ctx.fillStyle = C.cream;
    ctx.beginPath();
    ctx.arc(g.px, g.py, pr * 1.85, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    if (!REDUCED && S.i5Light > 0.03) {
      var ph = 0.5 + 0.5 * Math.sin(S.i5Ms * 0.005);
      ctx.save();
      ctx.globalAlpha = a * 0.16 * S.i5Light * (0.6 + 0.4 * ph);
      ctx.strokeStyle = I5_AMBER;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(g.px, g.py, pr * (2.4 + 0.8 * ph), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = C.verm;
    ctx.beginPath();
    ctx.arc(g.px, g.py, pr, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    text('P', g.px + pr * 4.2, g.py + pr * 3.2,
      { size: fsValue(), weight: 700, color: C.verm, align: 'left', alpha: a });

    /* 注記（あらゆる向きから光が届く） */
    var noteA = a * clamp(S.i5NoteA, 0, 1);
    if (noteA > 0.02) {
      text('物の表面の一点には、あらゆる向きから光が届く', W * 0.5, H * 0.072,
        { size: fsTitle(), weight: 700, alpha: noteA, maxWidth: W * 0.94 });
    }

    /* 明るさ（合計 L·cosθ の積み上げと、正規化した割合） */
    var barA = a * clamp(S.i5BarA, 0, 1);
    if (barA > 0.02) {
      var pct = Math.round(S.i5Light * 100);
      var barFs = fsValue();
      var barTextY = H * 0.144;
      text('集めた光 ' + (S.i5Arrows | 0) + '方向 ／ 明るさ ' + pct + '%',
        g.x0, barTextY,
        { size: barFs, weight: 700, align: 'left', alpha: barA, maxWidth: W * 0.84 });
      var bh = clamp(H * 0.022, 5, 9);
      /* 数値の文字とバーが接しないよう、文字の下端から 4px あける */
      var by = Math.max(H * 0.196, barTextY + barFs * 0.5 + 4 + bh / 2);
      var bx0 = g.x0, bx1 = g.x1;
      ctx.save();
      ctx.globalAlpha = barA * 0.9;
      ctx.fillStyle = 'rgba(34,34,34,.07)';
      roundRectPath(bx0, by - bh / 2, bx1 - bx0, bh, bh / 2);
      ctx.fill();
      if (S.i5Light > 0.004) {
        ctx.fillStyle = '#E0A63C';
        roundRectPath(bx0, by - bh / 2, Math.max(bh, (bx1 - bx0) * S.i5Light), bh, bh / 2);
        ctx.fill();
      }
      ctx.globalAlpha = barA;
      ctx.strokeStyle = 'rgba(34,34,34,.22)';
      ctx.lineWidth = 1;
      roundRectPath(bx0, by - bh / 2, bx1 - bx0, bh, bh / 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  /* ---- 後半：宇宙船（3段のミニグラフと、軌道を進む船） ---- */
  function i5SpaceGeo() {
    var nw = W < 620;
    var top = H * 0.245, bot = H * (nw ? 0.815 : 0.885);
    var rh = (bot - top) / 3;
    var labDy = Math.max(8, 9.4 * fx());
    var rows = [];
    for (var i = 0; i < 3; i++) {
      var bT = top + i * rh;
      rows.push({
        bandT: bT,
        yT: bT + Math.max(rh * 0.28, labDy + 8),
        yB: bT + rh * 0.92
      });
    }
    return {
      nw: nw,
      gx0: W * 0.09,
      gx1: W * (nw ? 0.585 : 0.555),
      rows: rows,
      labDy: labDy,
      labSize: fsAxis(),
      numSize: fsValue()
    };
  }
  function i5Proj(g, r, vm) {
    return {
      X: function (tt) { return g.gx0 + (g.gx1 - g.gx0) * clamp(tt / 10, 0, 1); },
      Y: function (v) { return r.yB - (r.yB - r.yT) * clamp(v / vm, 0, 1); }
    };
  }

  /* 手描き風の宇宙船（外部画像なし）。cx,cy を中心に ang だけ傾ける */
  function i5Ship(cx, cy, ang, L, a) {
    var f = fx();
    var lw = Math.max(1.3, 1.5 * f);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(ang);

    /* 噴射（進行と逆向きの短い線） */
    var flick = REDUCED ? 0.5 : (0.5 + 0.5 * Math.sin(S.i5T * 3.1));
    var fl = L * (0.12 + 0.10 * flick);
    inkPts([[-0.34 * L, 0], [-0.34 * L - fl, 0]],
      { color: I5_AMBER, width: Math.max(1.2, 1.4 * f), jitter: 0.2, seed: 940, alpha: a * 0.9 });
    inkPts([[-0.34 * L, -0.10 * L], [-0.34 * L - fl * 0.6, -0.14 * L]],
      { color: I5_AMBER, width: 1, jitter: 0.2, seed: 941, alpha: a * 0.55 });
    inkPts([[-0.34 * L, 0.10 * L], [-0.34 * L - fl * 0.6, 0.14 * L]],
      { color: I5_AMBER, width: 1, jitter: 0.2, seed: 945, alpha: a * 0.55 });

    /* 尾翼（上下、船体の外側の三角） */
    inkPts([[-0.14 * L, -0.16 * L], [-0.35 * L, -0.33 * L], [-0.30 * L, -0.15 * L]],
      { color: C.ink, width: lw, jitter: 0.2, seed: 943, alpha: a });
    inkPts([[-0.14 * L, 0.16 * L], [-0.35 * L, 0.33 * L], [-0.30 * L, 0.15 * L]],
      { color: C.ink, width: lw, jitter: 0.2, seed: 944, alpha: a });

    /* 船体（右に尖り、後端は平らな太めの胴） */
    inkPts([
      [0.46 * L, 0], [0.30 * L, -0.16 * L], [-0.20 * L, -0.19 * L],
      [-0.32 * L, -0.22 * L], [-0.32 * L, 0.22 * L], [-0.20 * L, 0.19 * L],
      [0.30 * L, 0.16 * L], [0.46 * L, 0]
    ], { color: C.ink, width: lw, jitter: 0.2, seed: 942, alpha: a });

    /* 船体の継ぎ目と、窓（藍の丸を塗る） */
    inkPts([[-0.02 * L, -0.185 * L], [-0.02 * L, 0.185 * L]],
      { color: C.ink, width: 1, jitter: 0.15, seed: 946, alpha: a * 0.5 });
    ctx.globalAlpha = a * 0.85;
    ctx.fillStyle = C.indigo;
    ctx.beginPath();
    ctx.arc(0.16 * L, -0.01 * L, Math.max(1.6, 0.075 * L), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function i5ArcPt(g2, u) {
    var v = 1 - u;
    return [
      v * v * g2.x0 + 2 * v * u * g2.cx + u * u * g2.x1,
      v * v * g2.y0 + 2 * v * u * g2.cy + u * u * g2.y1
    ];
  }

  function i5DrawSpace(a) {
    if (a <= 0.01) return;
    var g = i5SpaceGeo();
    var f = fx();
    var step = S.i5Step | 0;
    var allRows = (step === 3);
    var t1 = clamp(S.i5T1, 0, 10);
    var t2 = clamp(S.i5T2, 0, 10);
    var tDisp = allRows ? (t2 > 0.01 ? t2 : t1) : t1;
    var tShip = allRows ? t2 : 0;

    /* 見出し */
    text('GPSが届かない宇宙では、加速度センサーが頼り', W * 0.5, H * 0.072,
      { size: fsTitle(), weight: 700, alpha: a, maxWidth: W * 0.94 });

    /* 経過時間と現在地（未定義記号 t, x を日本語主役に） */
    var tSize = fsValue();
    text('経過 ' + tDisp.toFixed(1) + ' 秒', g.gx0, H * 0.152,
      { size: tSize, weight: 700, color: C.ink, align: 'left', alpha: a });
    var xDone = (tShip >= 9.95);
    text('現在地 ' + i5Pos(tShip).toFixed(1) + ' m', W * 0.955, H * 0.152,
      { size: fsValue(), weight: 700, color: xDone ? C.verm : C.ink, align: 'right', alpha: a });

    /* 3段のミニグラフ（1秒ごとの速さの増え方（加速度） → 速さ → 現在地） */
    var labels = [
      g.nw ? '速さの増え方（加速度）' : '1秒ごとの速さの増え方（加速度）',
      '速さ',
      '現在地'
    ];
    var units = [' m/s²', ' m/s', ' m'];
    var i, k;
    for (i = 0; i < 3; i++) {
      var r = g.rows[i];
      var P = i5Proj(g, r, I5_VMAX[i]);
      var rowActive = (i === 0) || (allRows && (i === 1 ? t1 > 0.01 : t2 > 0.01));
      var tRow = (i === 0) ? t1 : (i === 1 ? t1 : t2);
      var axisA = a * (rowActive ? 0.65 : 0.24);
      inkPts([[g.gx0, r.yB], [g.gx1, r.yB]],
        { color: C.ink, width: 1.1, jitter: 0.15, seed: 901 + i * 7, alpha: axisA });
      inkPts([[g.gx0, r.yB], [g.gx0, r.yT]],
        { color: C.ink, width: 1.1, jitter: 0.15, seed: 902 + i * 7, alpha: axisA });

      /* 行の見出し（まだ描かない段は淡く置いて、位置を先に見せる） */
      text(labels[i], g.gx0, r.yT - g.labDy,
        { size: g.labSize, weight: 700, color: C.ink, align: 'left',
          alpha: a * (rowActive ? 0.95 : 0.34), maxWidth: (g.gx1 - g.gx0) * 0.72 });
      if (!rowActive) continue;

      /* 1段目は「全体の面積」を淡く敷いておく（i5-space2 のみ） */
      if (i === 0 && allRows) {
        var fullPoly = [[P.X(0), r.yB]];
        for (k = 0; k <= 40; k++) {
          var tf = 10 * k / 40;
          fullPoly.push([P.X(tf), P.Y(i5Val(0, tf))]);
        }
        fullPoly.push([P.X(10), r.yB]);
        i4FillPoly(fullPoly, 'rgba(43,91,132,0.08)', a);
      }

      if (tRow > 0.02) {
        var pts = [], poly;
        for (k = 0; k <= 64; k++) {
          var tt = tRow * k / 64;
          pts.push([P.X(tt), P.Y(i5Val(i, tt))]);
        }
        /* 斜線ハッチ（面積の積み上げ）は 1段目（加速度）と 2段目（速さ）のみ！
           3段目（現在地）の下は積分しないので絶対に塗らない */
        if (i === 0 && allRows) {
          poly = [[P.X(0), r.yB]].concat(pts, [[P.X(tRow), r.yB]]);
          hatchPoly(poly, { alpha: a * 0.72, stroke: C.indigo, seed: 910 });
        } else if (i === 1 && allRows && t2 > 0.02) {
          var hPts = [];
          for (k = 0; k <= 64; k++) {
            var th = t2 * k / 64;
            hPts.push([P.X(th), P.Y(i5Val(1, th))]);
          }
          poly = [[P.X(0), r.yB]].concat(hPts, [[P.X(t2), r.yB]]);
          hatchPoly(poly, { alpha: a * 0.65, stroke: C.verm, verm: true, seed: 911 });
        }
        inkPts(pts, { color: i === 2 ? C.verm : C.indigo, width: Math.max(1.5, 1.8 * f), jitter: 0.2, seed: 920 + i, alpha: a });

        /* いまの点（朱） */
        var cx = P.X(tRow), cy = P.Y(i5Val(i, tRow));
        ctx.save();
        ctx.globalAlpha = a;
        ctx.fillStyle = C.verm;
        ctx.beginPath();
        ctx.arc(cx, cy, Math.max(2.2, 2.6 * f), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      /* いまの数値 */
      text(i5Val(i, tRow).toFixed(1) + (g.nw ? '' : units[i]), g.gx1, r.yT - g.labDy,
        { size: g.numSize, weight: 700, color: i === 2 ? C.verm : C.ink, align: 'right', alpha: a });
    }

    /* 段と段の対応を明確にする下向き矢印ラベル（1段目面積→2段目速さ／2段目面積→3段目現在地） */
    if (allRows) {
      var midX = g.gx0 + (g.gx1 - g.gx0) * 0.50;
      if (t1 > 0.05) {
        var r1Top = g.rows[1].yT - g.labDy;
        text('↓ 面積 → 速さ', midX, r1Top,
          { size: fsAxis(), weight: 700, color: C.indigo, align: 'center', alpha: a * clamp(t1 / 0.8, 0, 1) });
      }
      if (t2 > 0.05) {
        var r2Top = g.rows[2].yT - g.labDy;
        text('↓ 面積 → 現在地', midX, r2Top,
          { size: fsAxis(), weight: 700, color: C.verm, align: 'center', alpha: a * clamp(t2 / 0.8, 0, 1) });
      }
    }

    /* 時間軸の目盛り（3段目の下） */
    var r2 = g.rows[2];
    text('0秒', g.gx0, r2.yB + g.labDy,
      { size: fsAxis(), color: C.light, align: 'center', alpha: a * 0.9 });
    text('10秒', g.gx1, r2.yB + g.labDy,
      { size: fsAxis(), color: C.light, align: 'center', alpha: a * 0.9 });

    /* 積み上げの縦ガイドと下向き矢印（上の面積が下の曲線を押し上げる） */
    if (allRows) {
      if (t1 > 0.02 && t1 < 9.95 && t2 <= 0.01) {
        var Xg1 = g.gx0 + (g.gx1 - g.gx0) * clamp(t1 / 10, 0, 1);
        inkPts([[Xg1, g.rows[0].yT], [Xg1, g.rows[1].yB]],
          { color: C.indigo, width: 1, jitter: 0, dash: [2, 5], alpha: a * 0.55 });
        var m1y = (g.rows[0].yB + g.rows[1].yT) / 2;
        if (g.rows[1].yT - g.rows[0].yB > 6) {
          lineWithArrow(Xg1, m1y - 4, Xg1, m1y + 4, C.indigo, 1.2, a * 0.85);
        }
      }
      if (t2 > 0.02 && t2 < 9.95) {
        var Xg2 = g.gx0 + (g.gx1 - g.gx0) * clamp(t2 / 10, 0, 1);
        inkPts([[Xg2, g.rows[1].yT], [Xg2, g.rows[2].yB]],
          { color: C.verm, width: 1, jitter: 0, dash: [2, 5], alpha: a * 0.55 });
        var m2y = (g.rows[1].yB + g.rows[2].yT) / 2;
        if (g.rows[2].yT - g.rows[1].yB > 6) {
          lineWithArrow(Xg2, m2y - 4, Xg2, m2y + 4, C.verm, 1.2, a * 0.85);
        }
      }
    }

    /* 軌道と宇宙船 */
    var nw = g.nw;
    var arc = {
      x0: W * (nw ? 0.625 : 0.615), y0: H * 0.565,
      cx: W * (nw ? 0.775 : 0.775), cy: H * 0.445,
      x1: W * 0.915, y1: H * 0.335
    };
    var arcPts = [], NARC = 26;
    for (k = 0; k <= NARC; k++) arcPts.push(i5ArcPt(arc, k / NARC));
    inkPts(arcPts, { color: C.light, width: 1.1, jitter: 0, dash: [2, 6], alpha: a * 0.7 });

    var u = clamp(tShip / 10, 0, 1);
    var shipA = a * clamp(S.i5ShipA, 0, 1);
    if (shipA > 0.02) {
      /* 進んだ道のり（朱の点線） */
      if (u > 0.005) {
        var trail = [];
        for (k = 0; k <= Math.max(2, Math.round(NARC * u)); k++) {
          trail.push(i5ArcPt(arc, u * k / Math.max(2, Math.round(NARC * u))));
        }
        inkPts(trail, { color: C.verm, width: 1.4, jitter: 0, dash: [3, 5], alpha: a * 0.55 });
      }
      var sp = i5ArcPt(arc, u);
      var sp2 = i5ArcPt(arc, Math.min(1, u + 0.02));
      var ang = Math.atan2(sp2[1] - sp[1], sp2[0] - sp[0]);
      var L = Math.min(W * 0.10, H * 0.19);
      i5Ship(sp[0], sp[1], ang, L, shipA);

      /* 軌道上の現在位置（小さな朱の点） */
      ctx.save();
      ctx.globalAlpha = shipA * 0.9;
      ctx.fillStyle = C.verm;
      ctx.beginPath();
      ctx.arc(sp[0], sp[1], Math.max(1.8, 2.2 * f), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function i5DrawScene(a) {
    if (a <= 0.01) return;
    if (S.i5CGa > 0.005) i5DrawCG(a * clamp(S.i5CGa, 0, 1));
    if (S.i5SpaceA > 0.005) i5DrawSpace(a * clamp(S.i5SpaceA, 0, 1));
  }

  /* ================================================================== */
  /* 積分 Scene 6「積み上げて、全体をつくる」の本描画                     */
  /*   i6-recap：6つの場面／i6-kinds：5つの型カード                        */
  /*   i6-many：24の事例グリッド／i6-close：微分と積分の2つのレンズ        */
  /*   レイアウト・点灯の作法は微分シーン6（drawS6Cards/drawS6Grid）に倣う */
  /* ================================================================== */
  var I6_TYPE_TITLE = ['変化の積み上げ', '面積と体積', '割合と確率', '平均と重心', '微分の逆'];
  var I6_TYPE_SUB = ['距離・電気代', '曲線・輪切り', 'データ分析', 'ならす・つり合い', '動きや位置を復元'];
  var I6_EX_LABELS = [
    '走行距離', '電気代', '水道量', 'バッテリー', '降水量', 'ダム貯水',
    '土地の面積', '器の体積', '3D造形', '橋の重心', 'ダムの水圧', 'CGの光',
    '偏差値', '品質管理', '保険料', '総売上', '総コスト', 'カロリー',
    'CTスキャン', '薬の吸収', '音の波形', '地震の力', '宇宙軌道', 'CO2排出'
  ];
  /* 24事例の出現時刻（i6-many ステップ内ms。MP3の無音区間を実測して同期（voiceAt 0.3s を加算））。
     最初の点灯 4980ms（「走行距離」）→ 最後 40580ms（「CO2排出」）。音声長 41.74s。 */
  var I6_EX_T = [
    5660, 7280, 8610, 10260, 11750, 13380, 15030, 16760, 18690, 20810, 22610, 24330,
    26170, 27460, 29140, 30660, 32250, 33770, 35500, 37270, 39410, 41020, 42860, 44580
  ];
  /* 二次関数 Scene 6 の24事例（3_ai.md §4.2）。Scene 6 は次ラウンドで本描画にする。
     今は点検スクリプト（scripts/app14/check-units.cjs）の検証対象として登録する */
  var Q6_EX_LABELS = [
    'ボール投げ', '噴水', '花火', '制動距離', 'アーチ橋', '吊り橋',
    '衛星皿', '望遠鏡', '車ライト', '太陽調理', '花壇設計', '利益計算',
    '風の抵抗', '集音器', 'データ近似', 'AI誤差', '建築強度', '跳躍軌道',
    'ジャンプ', '排水の勢い', '商品価格', '電力損失', 'レンズ', 'ゲーム物理'
  ];
  /* ナレーションの区切り（MP3の無音区間を実測して同期（voiceAt 0.3s を加算）） */
  var I6_RECAP_T = [300, 1900, 4080, 5680, 7300, 8980];
  var I6_K1_T = [4500, 8700, 13080];
  var I6_K2_T = [300, 7800];
  var I6_CAP_LABELS = ['車の距離', '曲線の面積', '輪切りの器', 'データの割合', 'CGの光', '宇宙船'];
  /* 狭幅ではラベルが隣と重ならないよう2行に分ける（文字は8px以上を保つ） */
  var I6_CAP_LINES = [['車の距離'], ['曲線の', '面積'], ['輪切りの', '器'], ['データの', '割合'], ['CGの光'], ['宇宙船']];

  function i6TypeSet(k, since) {
    S.i6TypeOn[k] = clamp(since / 240, 0, 1);
    S.i6TypeLit[k] = 1 - clamp((since - 280) / 700, 0, 1);
  }
  function i6TypeOff(k) { S.i6TypeOn[k] = 0; S.i6TypeLit[k] = 1; }
  function i6TypeDone(k) { S.i6TypeOn[k] = 1; S.i6TypeLit[k] = 0; }
  function i6ManyClear() {
    for (var i = 0; i < 24; i++) { S.i6Ex[i] = 0; S.i6ExLit[i] = 1; }
  }
  function i6ManyAt(t) {
    for (var i = 0; i < 24; i++) {
      var since = t - I6_EX_T[i];
      S.i6Ex[i] = clamp(since / 220, 0, 1);
      S.i6ExLit[i] = 1 - clamp((since - 260) / 620, 0, 1);
    }
  }
  function resetI6Scene() {
    S.i6Step = 0; S.i6Ms = 0;
    S.i6BaseA = 1; S.i6KindsA = 0; S.i6GridA = 0; S.i6CloseA = 0;
    for (var k = 0; k < 5; k++) { S.i6TypeOn[k] = 0; S.i6TypeLit[k] = 1; }
    i6ManyClear();
    for (var d = 0; d < 6; d++) S.i6Dot[d] = 0;
    S.i6Cur = -1; S.i6TanA = 0; S.i6AreaA = 0; S.i6Pulse = 0;
  }

  /* 輪郭の楕円（回転つき）。rx/ry を直接指定する簡易版 */
  function i6EllipseStroke(cx, cy, rx, ry) {
    ctx.beginPath();
    for (var i = 0; i <= 26; i++) {
      var t = i / 26 * Math.PI * 2;
      var px = cx + Math.cos(t) * rx, py = cy + Math.sin(t) * ry;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }

  /* recap の6つの円形アイコン（車・短冊・花瓶・釣鐘・光・宇宙船） */
  function i6CapIcon(kind, x, y, s, color, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = Math.min(2.8, Math.max(1.1, s * 0.13));
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    var i, th;
    if (kind === 0) {
      /* 車 */
      roundRectPath(x - s * 0.60, y - s * 0.14, s * 1.20, s * 0.34, s * 0.10);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - s * 0.30, y - s * 0.14);
      ctx.lineTo(x - s * 0.12, y - s * 0.42);
      ctx.lineTo(x + s * 0.16, y - s * 0.42);
      ctx.lineTo(x + s * 0.32, y - s * 0.14);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x - s * 0.30, y + s * 0.32, s * 0.13, 0, Math.PI * 2);
      ctx.moveTo(x + s * 0.43, y + s * 0.32);
      ctx.arc(x + s * 0.30, y + s * 0.32, s * 0.13, 0, Math.PI * 2);
      ctx.stroke();
    } else if (kind === 1) {
      /* 短冊（細かく切って足す） */
      ctx.beginPath();
      ctx.rect(x - s * 0.56, y - s * 0.34, s * 1.12, s * 0.68);
      ctx.stroke();
      for (i = 1; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(x - s * 0.56 + s * 0.28 * i, y - s * 0.34);
        ctx.lineTo(x - s * 0.56 + s * 0.28 * i, y + s * 0.34);
        ctx.stroke();
      }
    } else if (kind === 2) {
      /* 花瓶（輪切りの器） */
      ctx.beginPath();
      ctx.moveTo(x - s * 0.32, y - s * 0.44);
      ctx.bezierCurveTo(x - s * 0.62, y - s * 0.08, x - s * 0.48, y + s * 0.30, x - s * 0.28, y + s * 0.44);
      ctx.lineTo(x + s * 0.28, y + s * 0.44);
      ctx.bezierCurveTo(x + s * 0.48, y + s * 0.30, x + s * 0.62, y - s * 0.08, x + s * 0.32, y - s * 0.44);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - s * 0.44, y - s * 0.14);
      ctx.lineTo(x + s * 0.44, y - s * 0.14);
      ctx.moveTo(x - s * 0.47, y + s * 0.16);
      ctx.lineTo(x + s * 0.47, y + s * 0.16);
      ctx.stroke();
    } else if (kind === 3) {
      /* 釣鐘（正規分布のシルエット）：裾が広がる山。底の直線は引かない
         （直線があると三角形に見えるため） */
      ctx.beginPath();
      ctx.moveTo(x - s * 0.66, y + s * 0.36);
      ctx.bezierCurveTo(x - s * 0.42, y + s * 0.34, x - s * 0.36, y + s * 0.12, x - s * 0.28, y - s * 0.08);
      ctx.bezierCurveTo(x - s * 0.18, y - s * 0.36, x - s * 0.09, y - s * 0.48, x, y - s * 0.48);
      ctx.bezierCurveTo(x + s * 0.09, y - s * 0.48, x + s * 0.18, y - s * 0.36, x + s * 0.28, y - s * 0.08);
      ctx.bezierCurveTo(x + s * 0.36, y + s * 0.12, x + s * 0.42, y + s * 0.34, x + s * 0.66, y + s * 0.36);
      ctx.stroke();
    } else if (kind === 4) {
      /* 光（点から放射） */
      ctx.beginPath();
      ctx.arc(x, y, Math.max(1.4, s * 0.15), 0, Math.PI * 2);
      ctx.stroke();
      for (i = 0; i < 8; i++) {
        th = i * Math.PI / 4;
        ctx.beginPath();
        ctx.moveTo(x + Math.cos(th) * s * 0.30, y + Math.sin(th) * s * 0.30);
        ctx.lineTo(x + Math.cos(th) * s * 0.56, y + Math.sin(th) * s * 0.56);
        ctx.stroke();
      }
    } else {
      /* 宇宙船 */
      ctx.beginPath();
      ctx.moveTo(x, y - s * 0.50);
      ctx.lineTo(x + s * 0.19, y - s * 0.16);
      ctx.lineTo(x + s * 0.19, y + s * 0.22);
      ctx.lineTo(x - s * 0.19, y + s * 0.22);
      ctx.lineTo(x - s * 0.19, y - s * 0.16);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - s * 0.19, y + s * 0.02);
      ctx.lineTo(x - s * 0.42, y + s * 0.34);
      ctx.moveTo(x + s * 0.19, y + s * 0.02);
      ctx.lineTo(x + s * 0.42, y + s * 0.34);
      ctx.moveTo(x - s * 0.07, y + s * 0.26);
      ctx.lineTo(x - s * 0.04, y + s * 0.44);
      ctx.moveTo(x + s * 0.07, y + s * 0.26);
      ctx.lineTo(x + s * 0.04, y + s * 0.44);
      ctx.stroke();
    }
    ctx.restore();
  }

  /* 5つの型のアイコン（積み上げ棒／面積と輪切り／分布の割合／釣り合い／逆） */
  function i6TypeGlyph(k, x, y, s, color, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = Math.min(3, Math.max(1, s * 0.10));
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    var i, bx;
    if (k === 0) {
      /* 棒を積み上げ、右肩上がりの折れ線で合計を示す */
      var hs = [0.22, 0.42, 0.60, 0.80];
      for (i = 0; i < 4; i++) {
        bx = x - s * 0.44 + i * s * 0.23;
        ctx.beginPath();
        ctx.rect(bx, y + s * 0.34 - s * hs[i], s * 0.13, s * hs[i]);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(x - s * 0.50, y + s * 0.34);
      ctx.lineTo(x + s * 0.48, y + s * 0.34);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - s * 0.36, y + s * 0.04);
      ctx.lineTo(x - s * 0.13, y - s * 0.14);
      ctx.lineTo(x + s * 0.10, y - s * 0.26);
      ctx.lineTo(x + s * 0.33, y - s * 0.42);
      ctx.stroke();
    } else if (k === 1) {
      /* 左に曲線下の面積、右に輪切りの円柱（体積） */
      var cxa = x - s * 0.14;
      ctx.save();
      ctx.globalAlpha = alpha * 0.16;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(cxa - s * 0.32, y + s * 0.32);
      ctx.quadraticCurveTo(cxa - s * 0.02, y - s * 0.26, cxa + s * 0.32, y + s * 0.06);
      ctx.lineTo(cxa + s * 0.32, y + s * 0.32);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      ctx.beginPath();
      ctx.moveTo(cxa - s * 0.32, y - s * 0.34);
      ctx.lineTo(cxa - s * 0.32, y + s * 0.32);
      ctx.lineTo(cxa + s * 0.34, y + s * 0.32);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cxa - s * 0.32, y + s * 0.32);
      ctx.quadraticCurveTo(cxa - s * 0.02, y - s * 0.26, cxa + s * 0.32, y + s * 0.06);
      ctx.stroke();
      /* 円柱（上端の楕円と側面） */
      var cyx = x + s * 0.32, cyT = y - s * 0.30, cyB = y + s * 0.22;
      i6EllipseStroke(cyx, cyT, s * 0.15, s * 0.055);
      ctx.beginPath();
      ctx.moveTo(cyx - s * 0.15, cyT);
      ctx.lineTo(cyx - s * 0.15, cyB);
      ctx.moveTo(cyx + s * 0.15, cyT);
      ctx.lineTo(cyx + s * 0.15, cyB);
      ctx.stroke();
      i6EllipseStroke(cyx, cyB, s * 0.15, s * 0.055);
    } else if (k === 2) {
      /* 釣鐘と、右側（上位）の割合 */
      var bell = function (u) { return Math.exp(-((u - 0.5) * (u - 0.5)) / 0.045); };
      ctx.save();
      ctx.globalAlpha = alpha * 0.18;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x - s * 0.46 + s * 0.92 * 0.58, y + s * 0.32);
      for (i = 0; i <= 20; i++) {
        var uu = 0.58 + (0.42 * i / 20);
        ctx.lineTo(x - s * 0.46 + s * 0.92 * uu, y + s * 0.32 - s * 0.62 * bell(uu));
      }
      ctx.lineTo(x + s * 0.46, y + s * 0.32);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      ctx.beginPath();
      ctx.moveTo(x - s * 0.46, y + s * 0.32);
      for (i = 0; i <= 24; i++) {
        var u2 = i / 24;
        ctx.lineTo(x - s * 0.46 + s * 0.92 * u2, y + s * 0.32 - s * 0.62 * bell(u2));
      }
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - s * 0.50, y + s * 0.32);
      ctx.lineTo(x + s * 0.50, y + s * 0.32);
      ctx.moveTo(x - s * 0.46 + s * 0.92 * 0.58, y + s * 0.32);
      ctx.lineTo(x - s * 0.46 + s * 0.92 * 0.58, y + s * 0.02);
      ctx.stroke();
    } else if (k === 3) {
      /* 平均と重心：水平な梁と支点 */
      ctx.beginPath();
      ctx.moveTo(x - s * 0.46, y - s * 0.10);
      ctx.lineTo(x + s * 0.46, y - s * 0.10);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x, y - s * 0.10);
      ctx.lineTo(x + s * 0.17, y + s * 0.36);
      ctx.lineTo(x - s * 0.17, y + s * 0.36);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x - s * 0.30, y - s * 0.10, Math.max(1.3, s * 0.07), 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x + s * 0.30, y - s * 0.10, Math.max(1.3, s * 0.07), 0, Math.PI * 2);
      ctx.fill();
    } else {
      /* 微分の逆：逆向きの2つの矢印が循環する */
      ctx.beginPath();
      ctx.arc(x, y, s * 0.34, Math.PI * 0.12, Math.PI * 0.88);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, s * 0.34, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + s * 0.34 * Math.cos(Math.PI * 0.88), y + s * 0.34 * Math.sin(Math.PI * 0.88));
      ctx.lineTo(x + s * 0.16, y + s * 0.34 * Math.sin(Math.PI * 0.88));
      ctx.lineTo(x + s * 0.30, y + s * 0.16);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x + s * 0.34 * Math.cos(Math.PI * 1.88), y + s * 0.34 * Math.sin(Math.PI * 1.88));
      ctx.lineTo(x - s * 0.16, y + s * 0.34 * Math.sin(Math.PI * 1.88));
      ctx.lineTo(x - s * 0.30, y - s * 0.16);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  /* 24事例の線画（1つ3〜6本程度の簡略な図） */
  function i6ExGlyph(k, x, y, s, color, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = Math.min(3, Math.max(1, s * 0.11));
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    var i, bx;
    if (k === 0) {
      /* 走行距離：道の上を走る車 */
      ctx.beginPath();
      ctx.moveTo(x - s * 0.34, y - s * 0.02);
      ctx.lineTo(x - s * 0.26, y - s * 0.28);
      ctx.lineTo(x + s * 0.10, y - s * 0.28);
      ctx.lineTo(x + s * 0.24, y - s * 0.02);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x - s * 0.18, y + s * 0.08, Math.max(1.2, s * 0.09), 0, Math.PI * 2);
      ctx.moveTo(x + s * 0.24, y + s * 0.08);
      ctx.arc(x + s * 0.10, y + s * 0.08, Math.max(1.2, s * 0.09), 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([s * 0.14, s * 0.12]);
      ctx.beginPath();
      ctx.moveTo(x - s * 0.48, y + s * 0.32);
      ctx.lineTo(x + s * 0.48, y + s * 0.32);
      ctx.stroke();
      ctx.setLineDash([]);
    } else if (k === 1) {
      /* 電気代：コンセントとコード */
      roundRectPath(x - s * 0.34, y - s * 0.30, s * 0.68, s * 0.44, s * 0.10);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - s * 0.12, y - s * 0.30);
      ctx.lineTo(x - s * 0.12, y - s * 0.44);
      ctx.moveTo(x + s * 0.12, y - s * 0.30);
      ctx.lineTo(x + s * 0.12, y - s * 0.44);
      ctx.moveTo(x, y + s * 0.14);
      ctx.bezierCurveTo(x + s * 0.02, y + s * 0.40, x + s * 0.34, y + s * 0.34, x + s * 0.36, y + s * 0.46);
      ctx.stroke();
    } else if (k === 2) {
      /* 水道量：蛇口から落ちる水 */
      ctx.beginPath();
      ctx.moveTo(x - s * 0.46, y - s * 0.28);
      ctx.lineTo(x - s * 0.22, y - s * 0.28);
      ctx.lineTo(x - s * 0.22, y - s * 0.10);
      ctx.lineTo(x + s * 0.02, y - s * 0.10);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - s * 0.36, y - s * 0.28);
      ctx.lineTo(x - s * 0.36, y - s * 0.42);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + s * 0.02, y + s * 0.02);
      ctx.bezierCurveTo(x + s * 0.16, y + s * 0.18, x + s * 0.12, y + s * 0.34, x, y + s * 0.34);
      ctx.bezierCurveTo(x - s * 0.12, y + s * 0.34, x - s * 0.14, y + s * 0.18, x + s * 0.02, y + s * 0.02);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - s * 0.36, y + s * 0.42);
      ctx.lineTo(x + s * 0.36, y + s * 0.42);
      ctx.stroke();
    } else if (k === 3) {
      /* バッテリー */
      roundRectPath(x - s * 0.40, y - s * 0.26, s * 0.72, s * 0.52, s * 0.07);
      ctx.stroke();
      ctx.beginPath();
      ctx.rect(x + s * 0.34, y - s * 0.10, s * 0.10, s * 0.20);
      ctx.stroke();
      for (i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(x - s * 0.26 + s * 0.18 * i, y - s * 0.12);
        ctx.lineTo(x - s * 0.26 + s * 0.18 * i, y + s * 0.12);
        ctx.stroke();
      }
    } else if (k === 4) {
      /* 降水量：雲と雨 */
      ctx.beginPath();
      ctx.arc(x - s * 0.18, y - s * 0.12, s * 0.18, Math.PI * 0.9, Math.PI * 2.1);
      ctx.arc(x + s * 0.10, y - s * 0.16, s * 0.14, Math.PI * 1.0, Math.PI * 2.2);
      ctx.stroke();
      for (i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(x - s * 0.24 + s * 0.18 * i, y + s * 0.14);
        ctx.lineTo(x - s * 0.30 + s * 0.18 * i, y + s * 0.34);
        ctx.stroke();
      }
    } else if (k === 5) {
      /* ダム貯水：壁と貯まった水 */
      ctx.beginPath();
      ctx.moveTo(x + s * 0.08, y - s * 0.38);
      ctx.lineTo(x + s * 0.02, y + s * 0.36);
      ctx.lineTo(x + s * 0.34, y + s * 0.36);
      ctx.lineTo(x + s * 0.42, y - s * 0.38);
      ctx.stroke();
      for (i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(x - s * 0.44, y - s * 0.04 + s * 0.16 * i);
        ctx.bezierCurveTo(x - s * 0.30, y - s * 0.12 + s * 0.16 * i, x - s * 0.18, y + s * 0.04 + s * 0.16 * i, x - s * 0.06, y - s * 0.04 + s * 0.16 * i);
        ctx.stroke();
      }
    } else if (k === 6) {
      /* 土地の面積：区画 */
      ctx.beginPath();
      ctx.rect(x - s * 0.40, y - s * 0.30, s * 0.80, s * 0.60);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - s * 0.06, y - s * 0.30);
      ctx.lineTo(x - s * 0.06, y + s * 0.30);
      ctx.moveTo(x - s * 0.40, y + s * 0.02);
      ctx.lineTo(x + s * 0.40, y + s * 0.02);
      ctx.stroke();
    } else if (k === 7) {
      /* 器の体積：輪切りのある器 */
      ctx.beginPath();
      ctx.moveTo(x - s * 0.28, y - s * 0.38);
      ctx.lineTo(x - s * 0.14, y + s * 0.38);
      ctx.lineTo(x + s * 0.14, y + s * 0.38);
      ctx.lineTo(x + s * 0.28, y - s * 0.38);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - s * 0.24, y - s * 0.10);
      ctx.lineTo(x + s * 0.24, y - s * 0.10);
      ctx.moveTo(x - s * 0.20, y + s * 0.14);
      ctx.lineTo(x + s * 0.20, y + s * 0.14);
      ctx.stroke();
    } else if (k === 8) {
      /* 3D造形：薄い層の積み上げ */
      for (i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(x - s * 0.34 + s * 0.06 * (2 - i), y + s * 0.10 + s * 0.14 * i);
        ctx.lineTo(x + s * 0.34 - s * 0.06 * (2 - i), y + s * 0.10 + s * 0.14 * i);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(x - s * 0.20, y - s * 0.06);
      ctx.lineTo(x + s * 0.20, y - s * 0.06);
      ctx.moveTo(x - s * 0.12, y - s * 0.24);
      ctx.lineTo(x + s * 0.12, y - s * 0.24);
      ctx.stroke();
    } else if (k === 9) {
      /* 橋の重心：吊り橋と支点 */
      ctx.beginPath();
      ctx.moveTo(x - s * 0.46, y + s * 0.04);
      ctx.lineTo(x + s * 0.46, y + s * 0.04);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - s * 0.34, y - s * 0.30);
      ctx.lineTo(x - s * 0.34, y + s * 0.04);
      ctx.moveTo(x + s * 0.34, y - s * 0.30);
      ctx.lineTo(x + s * 0.34, y + s * 0.04);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - s * 0.34, y - s * 0.28);
      ctx.quadraticCurveTo(x, y + s * 0.02, x + s * 0.34, y - s * 0.28);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x, y + s * 0.04);
      ctx.lineTo(x + s * 0.11, y + s * 0.36);
      ctx.lineTo(x - s * 0.11, y + s * 0.36);
      ctx.closePath();
      ctx.stroke();
    } else if (k === 10) {
      /* ダムの水圧：壁に強まる矢印 */
      ctx.beginPath();
      ctx.moveTo(x + s * 0.24, y - s * 0.42);
      ctx.lineTo(x + s * 0.24, y + s * 0.42);
      ctx.stroke();
      for (i = 0; i < 3; i++) {
        var ay = y - s * 0.22 + s * 0.22 * i;
        var alen = s * (0.20 + 0.10 * i);
        ctx.beginPath();
        ctx.moveTo(x + s * 0.24 - alen, ay);
        ctx.lineTo(x + s * 0.14, ay);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x + s * 0.10, ay - s * 0.07);
        ctx.lineTo(x + s * 0.21, ay);
        ctx.lineTo(x + s * 0.10, ay + s * 0.07);
        ctx.closePath();
        ctx.fill();
      }
    } else if (k === 11) {
      /* CGの光：電球と光線 */
      ctx.beginPath();
      ctx.arc(x - s * 0.04, y - s * 0.10, s * 0.20, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - s * 0.10, y + s * 0.08);
      ctx.lineTo(x - s * 0.08, y + s * 0.22);
      ctx.lineTo(x + s * 0.02, y + s * 0.22);
      ctx.lineTo(x + s * 0.04, y + s * 0.08);
      ctx.stroke();
      for (i = 0; i < 3; i++) {
        var th = -Math.PI * 0.9 + Math.PI * 0.3 * i;
        ctx.beginPath();
        ctx.moveTo(x - s * 0.04 + Math.cos(th) * s * 0.28, y - s * 0.10 + Math.sin(th) * s * 0.28);
        ctx.lineTo(x - s * 0.04 + Math.cos(th) * s * 0.44, y - s * 0.10 + Math.sin(th) * s * 0.44);
        ctx.stroke();
      }
    } else if (k === 12) {
      /* 偏差値：釣鐘 */
      ctx.beginPath();
      ctx.moveTo(x - s * 0.44, y + s * 0.28);
      ctx.bezierCurveTo(x - s * 0.22, y + s * 0.28, x - s * 0.18, y - s * 0.36, x, y - s * 0.36);
      ctx.bezierCurveTo(x + s * 0.18, y - s * 0.36, x + s * 0.22, y + s * 0.28, x + s * 0.44, y + s * 0.28);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - s * 0.48, y + s * 0.28);
      ctx.lineTo(x + s * 0.48, y + s * 0.28);
      ctx.stroke();
    } else if (k === 13) {
      /* 品質管理：分布と規格の内側（破線2本） */
      var bg = function (u) { return Math.exp(-((u - 0.5) * (u - 0.5)) / 0.06); };
      ctx.beginPath();
      for (i = 0; i <= 24; i++) {
        var u3 = i / 24;
        var px3 = x - s * 0.44 + s * 0.88 * u3;
        var py3 = y + s * 0.28 - s * 0.56 * bg(u3);
        if (i === 0) ctx.moveTo(px3, py3); else ctx.lineTo(px3, py3);
      }
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - s * 0.48, y + s * 0.28);
      ctx.lineTo(x + s * 0.48, y + s * 0.28);
      ctx.stroke();
      ctx.setLineDash([s * 0.09, s * 0.07]);
      ctx.beginPath();
      ctx.moveTo(x - s * 0.24, y - s * 0.14);
      ctx.lineTo(x - s * 0.24, y + s * 0.42);
      ctx.moveTo(x + s * 0.24, y - s * 0.14);
      ctx.lineTo(x + s * 0.24, y + s * 0.42);
      ctx.stroke();
      ctx.setLineDash([]);
    } else if (k === 14) {
      /* 保険料：硬貨の積み上げ */
      for (i = 0; i < 3; i++) {
        i6EllipseStroke(x, y + s * 0.24 - s * 0.16 * i, s * 0.30, s * 0.10);
      }
      ctx.beginPath();
      ctx.moveTo(x - s * 0.30, y - s * 0.08);
      ctx.lineTo(x - s * 0.30, y + s * 0.24);
      ctx.moveTo(x + s * 0.30, y - s * 0.08);
      ctx.lineTo(x + s * 0.30, y + s * 0.24);
      ctx.stroke();
    } else if (k === 15) {
      /* 総売上：伸びる棒 */
      for (i = 0; i < 3; i++) {
        bx = x - s * 0.38 + s * 0.26 * i;
        ctx.beginPath();
        ctx.rect(bx, y + s * 0.28 - s * (0.20 + 0.14 * i), s * 0.16, s * (0.20 + 0.14 * i));
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(x - s * 0.44, y + s * 0.28);
      ctx.lineTo(x + s * 0.44, y + s * 0.28);
      ctx.stroke();
    } else if (k === 16) {
      /* 総コスト：下がる棒（費用） */
      for (i = 0; i < 3; i++) {
        bx = x - s * 0.38 + s * 0.26 * i;
        ctx.beginPath();
        ctx.moveTo(bx, y + s * 0.28);
        ctx.lineTo(bx, y + s * 0.28 - s * (0.42 - 0.12 * i));
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(x - s * 0.44, y + s * 0.28);
      ctx.lineTo(x + s * 0.44, y + s * 0.28);
      ctx.stroke();
    } else if (k === 17) {
      /* カロリー：炎 */
      ctx.beginPath();
      ctx.moveTo(x, y - s * 0.40);
      ctx.bezierCurveTo(x + s * 0.24, y - s * 0.12, x + s * 0.26, y + s * 0.16, x, y + s * 0.34);
      ctx.bezierCurveTo(x - s * 0.26, y + s * 0.16, x - s * 0.24, y - s * 0.12, x, y - s * 0.40);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x, y + s * 0.02);
      ctx.bezierCurveTo(x + s * 0.10, y + s * 0.14, x + s * 0.08, y + s * 0.26, x, y + s * 0.28);
      ctx.stroke();
    } else if (k === 18) {
      /* CTスキャン：輪と断層 */
      i6EllipseStroke(x, y, s * 0.42, s * 0.30);
      ctx.beginPath();
      ctx.moveTo(x - s * 0.42, y + s * 0.02);
      ctx.quadraticCurveTo(x, y + s * 0.12, x + s * 0.42, y + s * 0.02);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - s * 0.28, y + s * 0.40);
      ctx.lineTo(x + s * 0.28, y + s * 0.40);
      ctx.stroke();
    } else if (k === 19) {
      /* 薬の吸収：カプセルと血中濃度 */
      ctx.save();
      ctx.translate(x - s * 0.22, y - s * 0.18);
      ctx.rotate(-0.6);
      roundRectPath(-s * 0.20, -s * 0.10, s * 0.40, s * 0.20, s * 0.10);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.10);
      ctx.lineTo(0, s * 0.10);
      ctx.stroke();
      ctx.restore();
      ctx.beginPath();
      ctx.moveTo(x - s * 0.44, y + s * 0.38);
      ctx.quadraticCurveTo(x + s * 0.02, y - s * 0.12, x + s * 0.44, y + s * 0.38);
      ctx.stroke();
    } else if (k === 20) {
      /* 音の波形 */
      ctx.beginPath();
      for (i = 0; i <= 28; i++) {
        var wx = x - s * 0.44 + s * 0.88 * i / 28;
        var wy = y + Math.sin(i / 28 * Math.PI * 4) * s * 0.26 * Math.sin(i / 28 * Math.PI);
        if (i === 0) ctx.moveTo(wx, wy); else ctx.lineTo(wx, wy);
      }
      ctx.stroke();
    } else if (k === 21) {
      /* 地震の力：震動の折れ線 */
      ctx.beginPath();
      ctx.moveTo(x - s * 0.48, y + s * 0.02);
      ctx.lineTo(x - s * 0.28, y + s * 0.02);
      ctx.lineTo(x - s * 0.18, y - s * 0.32);
      ctx.lineTo(x - s * 0.06, y + s * 0.34);
      ctx.lineTo(x + s * 0.04, y - s * 0.22);
      ctx.lineTo(x + s * 0.16, y + s * 0.16);
      ctx.lineTo(x + s * 0.26, y + s * 0.02);
      ctx.lineTo(x + s * 0.48, y + s * 0.02);
      ctx.stroke();
    } else if (k === 22) {
      /* 宇宙軌道：楕円軌道と船 */
      i6EllipseStroke(x, y, s * 0.46, s * 0.24);
      ctx.beginPath();
      ctx.arc(x, y, Math.max(1.6, s * 0.10), 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x + s * 0.30, y + s * 0.15, Math.max(1.2, s * 0.06), 0, Math.PI * 2);
      ctx.stroke();
    } else {
      /* CO2排出：雲と下向き矢印 */
      ctx.beginPath();
      ctx.arc(x - s * 0.12, y - s * 0.22, s * 0.16, Math.PI * 0.9, Math.PI * 2.1);
      ctx.arc(x + s * 0.12, y - s * 0.26, s * 0.13, Math.PI * 1.0, Math.PI * 2.2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x, y - s * 0.02);
      ctx.lineTo(x, y + s * 0.30);
      ctx.moveTo(x - s * 0.10, y + s * 0.20);
      ctx.lineTo(x, y + s * 0.32);
      ctx.lineTo(x + s * 0.10, y + s * 0.20);
      ctx.stroke();
    }
    ctx.restore();
  }

  /* 型カード1枚の中身（朱→墨のクロスフェード用に色を変えて呼ぶ） */
  function i6CardBody(i, x, y, w, h, color, alpha) {
    if (alpha <= 0.01) return;
    var f = fx();
    var mobile = W < 560;
    if (mobile) {
      var si = Math.min(h * 0.56, w * 0.24);
      i6TypeGlyph(i, x + w * 0.06 + si / 2, y + h / 2, si, color, alpha);
      var tx = x + w * 0.06 + si + w * 0.05;
      var tw = Math.max(20, w - (tx - x) - w * 0.03);
      text(I6_TYPE_TITLE[i], tx, y + h * 0.37, {
        size: 10.5, align: 'left', color: color, alpha: alpha, maxWidth: tw
      });
      text(I6_TYPE_SUB[i], tx, y + h * 0.72, {
        size: 9.8, align: 'left', color: color, alpha: alpha * 0.88, maxWidth: tw
      });
    } else {
      var si2 = Math.min(w * 0.32, h * 0.30);
      i6TypeGlyph(i, x + w / 2, y + h * 0.29, si2, color, alpha);
      text(I6_TYPE_TITLE[i], x + w / 2, y + h * 0.62, {
        size: Math.max(11, 12.2 * f), color: color, alpha: alpha, maxWidth: w * 0.92
      });
      text(I6_TYPE_SUB[i], x + w / 2, y + h * 0.83, {
        size: Math.max(10, 10.4 * f), color: color, alpha: alpha * 0.86, maxWidth: w * 0.92
      });
    }
  }

  /* 5つの型カード（PCは横1列、W<560 は2列3行。最終行は中央に寄せる） */
  function i6DrawCards(a) {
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
    var y0 = H * (mobile ? 0.12 : 0.22);
    var i;

    if (!mobile) {
      text('積分の使い方 5つ', W / 2, H * 0.10, {
        size: fsTitle(), color: C.ink, alpha: a * 0.62, weight: 700
      });
    }

    for (i = 0; i < 5; i++) {
      var row = Math.floor(i / cols);
      var inRow = Math.min(cols, 5 - row * cols);
      var rowW = cardW * inRow + gapX * (inRow - 1);
      var cx = (W - rowW) / 2 + (i % cols) * (cardW + gapX);
      var cy = y0 + row * (cardH + gapY);
      var on = S.i6TypeOn[i] || 0;
      var lit = (on > 0) ? (S.i6TypeLit[i] == null ? 0 : S.i6TypeLit[i]) : 0;

      ctx.save();
      ctx.globalAlpha = a * (0.34 + 0.66 * on);
      ctx.fillStyle = '#FBF9F2';
      roundRectPath(cx, cy, cardW, cardH, Math.min(8, cardH * 0.16));
      ctx.fill();
      ctx.strokeStyle = (on > 0 && lit > 0.25) ? 'rgba(217,78,65,.5)' : 'rgba(34,34,34,.13)';
      ctx.lineWidth = Math.max(1, 1.05 * f);
      ctx.stroke();
      ctx.restore();

      if (on < 0.999) i6CardBody(i, cx, cy, cardW, cardH, C.light, a * 0.40 * (1 - on));
      if (on > 0.001) {
        if (lit > 0.02) i6CardBody(i, cx, cy, cardW, cardH, C.verm, a * on * lit);
        if (lit < 0.98) i6CardBody(i, cx, cy, cardW, cardH, C.ink, a * on * (1 - lit));
      }
    }
  }

  /* 24の事例グリッド（PCは6列4行、W<560 は4列6行） */
  function i6GridGeo() {
    var f = fx();
    var mobile = W < 560;
    var cols = mobile ? 4 : 6, rows = mobile ? 6 : 4;
    var hfs = fsTitle();
    var lines = (W < 350)
      ? ['小さなものを集めて、', '全体にするものなら、何でも。']
      : ['小さなものを集めて、全体にするものなら、何でも。'];
    var hLH = hfs * 1.45;
    var headTop = H * 0.045;
    var headH = hLH * lines.length;
    var gy0 = headTop + headH + Math.max(2, H * 0.014);
    /* 狭幅は右下の再生ボタン（8px + 最大46px角）に掛からないよう、
       グリッドの横幅をボタンの左までに収める */
    var gx0 = mobile ? Math.max(4, W * 0.02) : W * 0.05;
    var gAreaW = mobile
      ? Math.max(W * 0.55, W - gx0 - 58)
      : W * 0.90;
    return {
      mobile: mobile, cols: cols, rows: rows, lines: lines,
      hfs: hfs, hLH: hLH, headTop: headTop,
      hcx: mobile ? (gx0 + gAreaW / 2) : W / 2,
      gx0: gx0, gy0: gy0,
      cw: gAreaW / cols,
      ch: Math.max(1, (H * 0.94 - gy0) / rows)
    };
  }

  function i6DrawGrid(a) {
    if (a <= 0.01) return;
    var f = fx();
    var L = i6GridGeo();
    var hv;
    for (hv = 0; hv < L.lines.length; hv++) {
      text(L.lines[hv], L.hcx, L.headTop + L.hLH * (hv + 0.5), {
        size: L.hfs, weight: 700, color: C.ink, alpha: a, maxWidth: W * 0.92
      });
    }
    for (var i = 0; i < 24; i++) {
      var ap = S.i6Ex[i] || 0;
      if (ap <= 0.01) continue;
      var lit = S.i6ExLit[i] == null ? 0 : S.i6ExLit[i];
      var cx = L.gx0 + (i % L.cols) * L.cw;
      var cy = L.gy0 + Math.floor(i / L.cols) * L.ch;
      var alpha = a * ap;
      if (L.mobile) {
        var lsz = (W < 350) ? 9 : 10;
        var li;
        ctx.save();
        ctx.font = '600 ' + lsz + 'px ' + FONT;
        var lw = Math.min(ctx.measureText(I6_EX_LABELS[i]).width, L.cw - 14);
        ctx.restore();
        var iconS = Math.min(L.ch * 0.52, 10.5);
        var gw = iconS + 3.5 + lw;
        var sx = cx + Math.max(0, (L.cw - gw) / 2);
        var icy = cy + L.ch / 2;
        var tx = sx + iconS + 3.5;
        if (lit > 0.02) i6ExGlyph(i, sx + iconS / 2, icy, iconS, C.verm, alpha * lit);
        if (lit < 0.98) i6ExGlyph(i, sx + iconS / 2, icy, iconS, C.ink, alpha * (1 - lit));
        if (lit > 0.02) text(I6_EX_LABELS[i], tx, icy + 0.5, { size: lsz, align: 'left', color: C.verm, alpha: alpha * lit, maxWidth: lw + 1 });
        if (lit < 0.98) text(I6_EX_LABELS[i], tx, icy + 0.5, { size: lsz, align: 'left', color: C.ink, alpha: alpha * (1 - lit), maxWidth: lw + 1 });
      } else {
        var iconS2 = Math.min(L.cw * 0.28, L.ch * 0.32);
        var icy2 = cy + L.ch * 0.36;
        var lsz2 = Math.max(11, 11.6 * f);
        if (lit > 0.02) i6ExGlyph(i, cx + L.cw / 2, icy2, iconS2, C.verm, alpha * lit);
        if (lit < 0.98) i6ExGlyph(i, cx + L.cw / 2, icy2, iconS2, C.ink, alpha * (1 - lit));
        if (lit > 0.02) text(I6_EX_LABELS[i], cx + L.cw / 2, cy + L.ch * 0.72, { size: lsz2, color: C.verm, alpha: alpha * lit, maxWidth: L.cw * 0.9 });
        if (lit < 0.98) text(I6_EX_LABELS[i], cx + L.cw / 2, cy + L.ch * 0.72, { size: lsz2, color: C.ink, alpha: alpha * (1 - lit), maxWidth: L.cw * 0.9 });
      }
    }
  }

  /* recap：緩やかな曲線上に6つの場面を並べる */
  function i6RecapGeo() {
    var narrow = W < 620;
    return {
      narrow: narrow,
      x0: W * (narrow ? 0.06 : 0.08),
      x1: W * (narrow ? 0.94 : 0.92),
      yb: H * (narrow ? 0.64 : 0.70),
      amp: H * (narrow ? 0.30 : 0.40)
    };
  }
  function i6RecapPt(u) {
    var g = i6RecapGeo();
    return [lerp(g.x0, g.x1, u), g.yb - g.amp * (0.30 * u + 0.70 * u * u)];
  }

  function i6DrawRecap(a) {
    if (a <= 0.01) return;
    var g = i6RecapGeo();
    var f = fx();
    var pts = [], i;
    for (i = 0; i <= 72; i++) pts.push(i6RecapPt(i / 72));
    inkPts(pts, { color: C.ink, width: Math.max(1.7, 2.0 * f), jitter: 0.16, seed: 901, alpha: a });

    var rad = clamp(H * (g.narrow ? 0.058 : 0.052), 8.5, 30);
    var fs = Math.max(9.5, Math.min(12.5, 10.6 * f));
    var span = (g.x1 - g.x0) * 0.158;
    for (i = 0; i < 6; i++) {
      var p = i6RecapPt(0.10 + i * 0.158);
      var on = clamp(S.i6Dot[i] || 0, 0, 1);
      var cur = (S.i6Cur === i);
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
      i6CapIcon(i, p[0], p[1], rad * 0.70, col, a * ia);
      var labLines = g.narrow ? I6_CAP_LINES[i] : [I6_CAP_LABELS[i]];
      var lfs = g.narrow ? fs : Math.max(9.5, Math.min(13.5, 11 * f));
      var lgap = lfs * 1.18;
      for (var li = 0; li < labLines.length; li++) {
        text(labLines[li], p[0], p[1] + rad + lfs * 0.95 + lgap * li, {
          size: lfs, color: col, alpha: a * (on > 0.02 ? 0.95 : 0.55), maxWidth: span * 1.35
        });
      }
    }
  }

  /* close：1本の曲線に、微分（接線）と積分（面積）の2つのレンズを重ねる */
  function i6Lens(cx, cy, r, a) {
    ctx.save();
    ctx.globalAlpha = a * 0.94;
    ctx.fillStyle = 'rgba(251,249,242,.86)';
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(217,78,65,.5)';
    ctx.lineWidth = Math.max(1.2, 1.4 * fx());
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function i6DrawClose(a) {
    if (a <= 0.01) return;
    var f = fx();
    var fs = fsTitle();
    var narrow = W < 620;
    var g = {
      x0: W * 0.09, x1: W * 0.91,
      yb: H * (narrow ? 0.72 : 0.66), amp: H * 0.34
    };
    var pt = function (u) {
      return [lerp(g.x0, g.x1, u), g.yb - g.amp * (0.30 * u + 0.70 * u * u)];
    };
    var pts = [], i;
    for (i = 0; i <= 80; i++) pts.push(pt(i / 80));
    inkPts(pts, { color: C.ink, width: Math.max(1.7, 2.0 * f), jitter: 0.16, seed: 911, alpha: a });

    text('同じ曲線を、2つのレンズで見る', W / 2, H * 0.105,
      { size: fs, weight: 700, alpha: a * 0.78, maxWidth: W * 0.92 });

    var u1 = narrow ? 0.32 : 0.30, u2 = narrow ? 0.68 : 0.70;
    var rad = clamp(Math.min(W * 0.095, H * 0.24), 15, 110);
    var p1 = pt(u1), p2 = pt(u2);

    /* レンズの乳白の下地に隠れた曲線を、レンズの中だけ描き直す */
    var lensCurve = function (c) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(c[0], c[1], rad * 0.97, 0, Math.PI * 2);
      ctx.clip();
      inkPts(pts, { color: C.ink, width: Math.max(1.6, 1.9 * f), jitter: 0.12, seed: 913, alpha: a });
      ctx.restore();
    };

    /* レンズ1：微分（接線） */
    i6Lens(p1[0], p1[1], rad, a);
    lensCurve(p1);
    if (S.i6TanA > 0.02) {
      var m = -g.amp * (0.30 + 1.40 * u1) / (g.x1 - g.x0);
      var vn = Math.sqrt(1 + m * m) || 1;
      var tl = rad * 1.15 * S.i6TanA;
      ctx.save();
      ctx.beginPath();
      ctx.arc(p1[0], p1[1], rad * 0.97, 0, Math.PI * 2);
      ctx.clip();
      inkPts([[p1[0] - tl / vn, p1[1] - m * tl / vn], [p1[0] + tl / vn, p1[1] + m * tl / vn]],
        { color: C.verm, width: Math.max(1.4, 1.6 * f), jitter: 0.15, seed: 912, alpha: a });
      ctx.restore();
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = C.verm;
      ctx.beginPath();
      ctx.arc(p1[0], p1[1], Math.max(2, 2.4 * f), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    /* レンズ2：積分（曲線下の面積） */
    i6Lens(p2[0], p2[1], rad, a);
    if (S.i6AreaA > 0.02) {
      /* レンズ内の x1〜x2 で、曲線・x軸・2本の縦線に囲まれた領域を塗る。
         浮いた帯ではなく「曲線下の面積」として読めるようにする */
      var ua = u2 - 0.055, ub = u2 + 0.055;
      var pa = pt(ua), pb = pt(ub);
      var axisY = p2[1] + rad * 0.62;
      var poly = [[pa[0], axisY]];
      for (i = 0; i <= 16; i++) poly.push(pt(ua + (ub - ua) * i / 16));
      poly.push([pb[0], axisY]);
      var arA = a * clamp(S.i6AreaA, 0, 1);
      ctx.save();
      ctx.beginPath();
      ctx.arc(p2[0], p2[1], rad * 0.97, 0, Math.PI * 2);
      ctx.clip();
      hatchPoly(poly, { verm: false, alpha: arA * 0.92 });
      /* x軸（レンズ内だけの短い軸） */
      inkPts([[p2[0] - rad * 0.92, axisY], [p2[0] + rad * 0.92, axisY]],
        { color: C.ink, width: Math.max(1, 1.1 * f), jitter: 0.15, seed: 916, alpha: arA * 0.5 });
      /* 区間の両端の縦線（曲線 → x軸） */
      inkPts([[pa[0], pa[1]], [pa[0], axisY]],
        { color: C.indigo, width: Math.max(1.2, 1.4 * f), jitter: 0.18, seed: 917, alpha: arA * 0.9 });
      inkPts([[pb[0], pb[1]], [pb[0], axisY]],
        { color: C.indigo, width: Math.max(1.2, 1.4 * f), jitter: 0.18, seed: 918, alpha: arA * 0.9 });
      ctx.restore();
    }
    lensCurve(p2);

    /* 2つのレンズが響き合う（点線と、交互に広がる輪） */
    if (!REDUCED) {
      ctx.save();
      ctx.globalAlpha = a * 0.26;
      ctx.strokeStyle = C.verm;
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 5]);
      ctx.beginPath();
      ctx.moveTo(p1[0] + rad, p1[1]);
      ctx.lineTo(p2[0] - rad, p2[1]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
      for (i = 0; i < 2; i++) {
        var pp = 0.5 + 0.5 * Math.sin(S.i6Ms / 520 + i * Math.PI);
        var c = i === 0 ? p1 : p2;
        ctx.save();
        ctx.globalAlpha = a * 0.16 * pp;
        ctx.strokeStyle = C.verm;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(c[0], c[1], rad * (1.04 + 0.13 * pp), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    /* ラベル */
    var labFs = narrow ? Math.max(9.5, 10.2 * f) : Math.max(11, 12.6 * f);
    text('微分（接線）', p1[0], p1[1] + rad + labFs * 1.35, {
      size: labFs, weight: 700, color: C.ink, alpha: a * 0.92, maxWidth: W * 0.4
    });
    text('積分（面積）', p2[0], p2[1] + rad + labFs * 1.35, {
      size: labFs, weight: 700, color: C.ink, alpha: a * 0.92, maxWidth: W * 0.4
    });
  }

  function i6DrawScene(a) {
    if (a <= 0.01) return;
    if (S.i6BaseA > 0.01) i6DrawRecap(a * S.i6BaseA);
    if (S.i6KindsA > 0.01) i6DrawCards(a * S.i6KindsA);
    if (S.i6GridA > 0.01) i6DrawGrid(a * S.i6GridA);
    if (S.i6CloseA > 0.01) i6DrawClose(a * S.i6CloseA);
  }

  /* 各ステップの enter：開始時点の見え方を即時確定する */
  function i6Enter(step) {
    enterInteg(6);
    resetI6Scene();
    S.i6Step = step; S.i6Ms = 0;
    if (step === 0) {
      S.i6BaseA = 1;
    } else if (step === 1) {
      S.i6BaseA = 0; S.i6KindsA = 1;
    } else if (step === 2) {
      S.i6BaseA = 0; S.i6KindsA = 1;
      for (var k = 0; k < 3; k++) { S.i6TypeOn[k] = 1; S.i6TypeLit[k] = 0; }
    } else if (step === 3) {
      S.i6BaseA = 0; S.i6KindsA = 1;
      for (var k3 = 0; k3 < 5; k3++) { S.i6TypeOn[k3] = 1; S.i6TypeLit[k3] = 0; }
    } else {
      /* close：tick(0) と同じ「グリッドが満ちた」見え方から始める */
      S.i6BaseA = 0; S.i6GridA = 1; S.i6CloseA = 0;
      for (var e = 0; e < 24; e++) { S.i6Ex[e] = 1; S.i6ExLit[e] = 0; }
    }
  }

  /* tick：ms（ステップ内ミリ秒）から決定論的に決める */
  function i6Tick(step, ms) {
    ms = ms == null ? 0 : ms;
    S.i6Step = step;
    S.i6Ms = ms;
    var t = ms, i;
    if (step === 0) {
      S.i6BaseA = 1; S.i6KindsA = 0; S.i6GridA = 0; S.i6CloseA = 0;
      S.i6Cur = -1;
      for (i = 0; i < 6; i++) {
        var since = t - I6_RECAP_T[i];
        S.i6Dot[i] = clamp(since / 300, 0, 1);
        if (since >= 0) S.i6Cur = i;
      }
    } else if (step === 1) {
      S.i6BaseA = 0; S.i6KindsA = 1; S.i6GridA = 0; S.i6CloseA = 0;
      i6ManyClear();
      i6TypeOff(0); i6TypeOff(1); i6TypeOff(2); i6TypeOff(3); i6TypeOff(4);
      for (i = 0; i < 3; i++) i6TypeSet(i, t - I6_K1_T[i]);
    } else if (step === 2) {
      S.i6BaseA = 0; S.i6KindsA = 1; S.i6GridA = 0; S.i6CloseA = 0;
      i6ManyClear();
      i6TypeDone(0); i6TypeDone(1); i6TypeDone(2);
      for (i = 3; i < 5; i++) i6TypeSet(i, t - I6_K2_T[i - 3]);
    } else if (step === 3) {
      S.i6BaseA = 0; S.i6CloseA = 0;
      var i6Cf3 = easeInOutCubic(clamp((t - 3050) / 650, 0, 1));
      S.i6KindsA = 1 - i6Cf3;
      S.i6GridA = i6Cf3;
      i6TypeDone(0); i6TypeDone(1); i6TypeDone(2); i6TypeDone(3); i6TypeDone(4);
      i6ManyAt(t);
    } else {
      S.i6BaseA = 0; S.i6KindsA = 0;
      var i6Cf4 = easeInOutCubic(clamp(t / 650, 0, 1));
      S.i6GridA = 1 - i6Cf4;
      S.i6CloseA = i6Cf4;
      if (S.i6GridA > 0.001) {
        for (i = 0; i < 24; i++) { S.i6Ex[i] = 1; S.i6ExLit[i] = 0; }
      }
      S.i6TanA = clamp((t - 1500) / 900, 0, 1);
      S.i6AreaA = clamp((t - 3400) / 1000, 0, 1);
      S.i6Pulse = REDUCED ? 0 : 0.5 + 0.5 * Math.sin(t / 640);
    }
  }

  /* ================================================================== */
  /* 二次関数 Scene 6 のデータ（3_ai.md §4）                              */
  /*   点灯時刻は MP3 の無音区間を実測して同期（voiceAt 0.3s 加算済み）    */
  /* ================================================================== */
  /* 6つの場面 */
  var Q6_RECAP_T = [300, 1820, 3480, 5300, 7060, 8800];
  /* 型カード 1〜3枚目 */
  var Q6_K1_T = [4700, 8580, 13060];
  /* 型カード 4〜5枚目 */
  var Q6_K2_T = [300, 5740];
  /* 24事例の点灯（発話の列挙に合わせた実測値） */
  var Q6_EX_T = [
    4270, 5670, 7120, 8380, 9980, 11620, 13260, 15060, 16780, 18380, 20220, 22080,
    24310, 26140, 27770, 29410, 30960, 32910, 34800, 36560, 38410, 40300, 42220, 43820
  ];

  /* --- recap の線画（ボールの弧 / リング / 花壇 / アンテナ / 打球 / 散布図） */
  function q6RecapIcon(kind, c, x, y, s) {
    var i, t, px, py;
    if (kind === 0) {
      /* ボールの弧 */
      c.setLineDash([s * 0.22, s * 0.16]);
      c.beginPath();
      c.moveTo(x - s * 0.95, y + s * 0.60);
      c.quadraticCurveTo(x, y - s * 1.10, x + s * 0.95, y + s * 0.60);
      c.stroke();
      c.setLineDash([]);
      c.beginPath();
      c.arc(x, y - s * 0.26, Math.max(1.2, s * 0.16), 0, Math.PI * 2);
      c.fill();
    } else if (kind === 1) {
      /* リング（ボード・フープ・ネット） */
      c.beginPath();
      c.moveTo(x + s * 0.80, y - s * 0.62);
      c.lineTo(x + s * 0.80, y + s * 0.06);
      c.moveTo(x + s * 0.58, y - s * 0.06);
      c.lineTo(x + s * 0.80, y - s * 0.06);
      c.stroke();
      c.beginPath();
      for (i = 0; i <= 22; i++) {
        t = i / 22 * Math.PI * 2;
        px = x + Math.cos(t) * s * 0.60;
        py = y + Math.sin(t) * s * 0.20 - s * 0.02;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke();
      c.beginPath();
      for (i = -1; i <= 1; i++) {
        c.moveTo(x + i * s * 0.46, y + s * 0.02);
        c.lineTo(x + i * s * 0.24, y + s * 0.50);
      }
      c.moveTo(x - s * 0.46, y + s * 0.02);
      c.lineTo(x + s * 0.24, y + s * 0.50);
      c.moveTo(x + s * 0.46, y + s * 0.02);
      c.lineTo(x - s * 0.24, y + s * 0.50);
      c.stroke();
    } else if (kind === 2) {
      /* 花壇（土の帯と3本の花） */
      roundRectPath(x - s * 0.88, y + s * 0.30, s * 1.76, s * 0.36, s * 0.08);
      c.stroke();
      for (i = -1; i <= 1; i++) {
        px = x + i * s * 0.46;
        c.beginPath();
        c.moveTo(px, y + s * 0.34);
        c.lineTo(px, y - s * 0.10);
        c.stroke();
        c.beginPath();
        c.arc(px, y - s * 0.28, Math.max(1.4, s * 0.18), 0, Math.PI * 2);
        c.stroke();
        c.beginPath();
        c.arc(px, y - s * 0.28, Math.max(0.9, s * 0.06), 0, Math.PI * 2);
        c.fill();
      }
    } else if (kind === 3) {
      /* アンテナ（お皿と焦点） */
      c.beginPath();
      c.moveTo(x - s * 0.80, y - s * 0.30);
      c.quadraticCurveTo(x, y + s * 0.92, x + s * 0.80, y - s * 0.30);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.54, y - s * 0.86);
      c.lineTo(x - s * 0.54, y - s * 0.18);
      c.moveTo(x + s * 0.54, y - s * 0.86);
      c.lineTo(x + s * 0.54, y - s * 0.18);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.54, y - s * 0.16);
      c.lineTo(x - s * 0.09, y + s * 0.04);
      c.moveTo(x + s * 0.54, y - s * 0.16);
      c.lineTo(x + s * 0.09, y + s * 0.04);
      c.stroke();
      c.beginPath();
      c.arc(x, y + s * 0.04, Math.max(1.2, s * 0.13), 0, Math.PI * 2);
      c.fill();
    } else if (kind === 4) {
      /* 打球（バットと、これからの弧） */
      c.beginPath();
      c.moveTo(x - s * 0.62, y + s * 0.66);
      c.lineTo(x + s * 0.08, y + s * 0.04);
      c.stroke();
      c.setLineDash([s * 0.22, s * 0.16]);
      c.beginPath();
      c.moveTo(x + s * 0.10, y + s * 0.02);
      c.quadraticCurveTo(x + s * 0.66, y - s * 0.92, x + s * 0.96, y + s * 0.12);
      c.stroke();
      c.setLineDash([]);
      c.beginPath();
      c.arc(x + s * 0.10, y + s * 0.02, Math.max(1.2, s * 0.14), 0, Math.PI * 2);
      c.fill();
    } else {
      /* 散布図（軸・点・当てはめ） */
      c.beginPath();
      c.moveTo(x - s * 0.80, y - s * 0.72);
      c.lineTo(x - s * 0.80, y + s * 0.70);
      c.lineTo(x + s * 0.86, y + s * 0.70);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.52, y + s * 0.52);
      c.lineTo(x - s * 0.18, y + s * 0.30);
      c.lineTo(x + s * 0.16, y - s * 0.02);
      c.lineTo(x + s * 0.50, y - s * 0.40);
      c.stroke();
      var dotX = [-0.34, -0.04, 0.26, 0.54];
      var dotY = [0.34, 0.20, -0.14, -0.30];
      for (i = 0; i < 4; i++) {
        c.beginPath();
        c.arc(x + dotX[i] * s, y + dotY[i] * s, Math.max(1.1, s * 0.11), 0, Math.PI * 2);
        c.fill();
      }
    }
  }

  /* --- 5つの型の線画（3_ai.md §4.1） --------------------------------- */
  function q6TypeGlyph(kind, c, x, y, s) {
    var i, u, px, py;
    if (kind === 0) {
      /* 落ちる軌道：地面と、弧を描いて飛ぶボール */
      c.beginPath();
      c.moveTo(x - s * 0.95, y + s * 0.66);
      c.lineTo(x + s * 0.95, y + s * 0.66);
      c.stroke();
      c.setLineDash([s * 0.20, s * 0.14]);
      c.beginPath();
      c.moveTo(x - s * 0.86, y + s * 0.58);
      c.quadraticCurveTo(x, y - s * 1.02, x + s * 0.86, y + s * 0.58);
      c.stroke();
      c.setLineDash([]);
      c.beginPath();
      c.arc(x - s * 0.16, y - s * 0.42, Math.max(1.4, s * 0.15), 0, Math.PI * 2);
      c.fill();
    } else if (kind === 1) {
      /* 2乗の増え方：軸と、急に立ち上がる曲線 */
      c.beginPath();
      c.moveTo(x - s * 0.82, y + s * 0.66);
      c.lineTo(x + s * 0.88, y + s * 0.66);
      c.moveTo(x - s * 0.82, y + s * 0.66);
      c.lineTo(x - s * 0.82, y - s * 0.72);
      c.stroke();
      c.beginPath();
      for (i = 0; i <= 14; i++) {
        u = i / 14;
        px = x - s * 0.74 + u * s * 1.52;
        py = y + s * 0.60 - u * u * s * 1.24;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.24, y + s * 0.62);
      c.lineTo(x - s * 0.24, y + s * 0.44);
      c.moveTo(x + s * 0.28, y + s * 0.62);
      c.lineTo(x + s * 0.28, y + s * 0.08);
      c.stroke();
    } else if (kind === 2) {
      /* 最大と最小：山の頂点 */
      c.beginPath();
      c.moveTo(x - s * 0.92, y + s * 0.56);
      c.quadraticCurveTo(x, y - s * 1.12, x + s * 0.92, y + s * 0.56);
      c.stroke();
      c.beginPath();
      c.arc(x, y - s * 0.28, Math.max(1.6, s * 0.16), 0, Math.PI * 2);
      c.fill();
      c.setLineDash([s * 0.18, s * 0.14]);
      c.beginPath();
      c.moveTo(x, y - s * 0.14);
      c.lineTo(x, y + s * 0.56);
      c.stroke();
      c.setLineDash([]);
    } else if (kind === 3) {
      /* 一点に集める：お皿と焦点へ集まる線 */
      c.beginPath();
      c.moveTo(x - s * 0.92, y - s * 0.52);
      c.quadraticCurveTo(x, y + s * 0.78, x + s * 0.92, y - s * 0.52);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.62, y - s * 0.78);
      c.lineTo(x - s * 0.08, y - s * 0.10);
      c.moveTo(x, y - s * 0.86);
      c.lineTo(x, y - s * 0.10);
      c.moveTo(x + s * 0.62, y - s * 0.78);
      c.lineTo(x + s * 0.08, y - s * 0.10);
      c.stroke();
      c.beginPath();
      c.arc(x, y - s * 0.08, Math.max(1.5, s * 0.15), 0, Math.PI * 2);
      c.fill();
    } else {
      /* 誤差を最小に：谷と、谷底の点 */
      c.beginPath();
      c.moveTo(x - s * 0.92, y - s * 0.56);
      c.quadraticCurveTo(x, y + s * 1.02, x + s * 0.92, y - s * 0.56);
      c.stroke();
      c.beginPath();
      c.arc(x, y + s * 0.23, Math.max(1.6, s * 0.16), 0, Math.PI * 2);
      c.fill();
      var dxs = [-0.50, 0.50], dys = [-0.30, -0.30];
      for (i = 0; i < 2; i++) {
        px = x + dxs[i] * s;
        py = y + dys[i] * s;
        c.setLineDash([s * 0.14, s * 0.12]);
        c.beginPath();
        c.moveTo(px, py);
        c.lineTo(px, y + s * 0.23);
        c.stroke();
        c.setLineDash([]);
        c.beginPath();
        c.arc(px, py, Math.max(1.1, s * 0.10), 0, Math.PI * 2);
        c.fill();
      }
    }
  }

  /* --- 24事例の線画（1つ3〜6本程度の簡略な図。抽象化してよい） ------- */
  function q6ExGlyph(k, c, x, y, s) {
    var i, t, px, py;
    if (k === 0) {
      /* ボール投げ */
      c.beginPath();
      c.moveTo(x - s * 0.92, y + s * 0.66);
      c.lineTo(x + s * 0.92, y + s * 0.66);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.84, y + s * 0.58);
      c.quadraticCurveTo(x - s * 0.10, y - s * 0.96, x + s * 0.84, y + s * 0.58);
      c.stroke();
      c.beginPath();
      c.arc(x - s * 0.10, y - s * 0.22, Math.max(1.2, s * 0.15), 0, Math.PI * 2);
      c.fill();
    } else if (k === 1) {
      /* 噴水 */
      c.beginPath();
      c.moveTo(x - s * 0.58, y + s * 0.58);
      c.lineTo(x + s * 0.58, y + s * 0.58);
      c.lineTo(x + s * 0.42, y + s * 0.26);
      c.lineTo(x - s * 0.42, y + s * 0.26);
      c.closePath();
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.30, y + s * 0.24);
      c.quadraticCurveTo(x, y - s * 1.02, x + s * 0.30, y + s * 0.24);
      c.moveTo(x - s * 0.13, y + s * 0.22);
      c.quadraticCurveTo(x, y - s * 0.60, x + s * 0.13, y + s * 0.22);
      c.stroke();
    } else if (k === 2) {
      /* 花火 */
      for (i = 0; i < 8; i++) {
        t = i * Math.PI / 4;
        px = x + Math.cos(t) * s * 0.70;
        py = y + Math.sin(t) * s * 0.70;
        c.beginPath();
        c.moveTo(x + Math.cos(t) * s * 0.26, y + Math.sin(t) * s * 0.26);
        c.lineTo(px, py);
        c.stroke();
        c.beginPath();
        c.arc(px, py, Math.max(1, s * 0.08), 0, Math.PI * 2);
        c.fill();
      }
    } else if (k === 3) {
      /* 制動距離（車と、止まるまでの距離） */
      roundRectPath(x - s * 0.86, y - s * 0.06, s * 0.86, s * 0.34, s * 0.08);
      c.stroke();
      c.beginPath();
      c.arc(x - s * 0.62, y + s * 0.34, Math.max(1.1, s * 0.10), 0, Math.PI * 2);
      c.moveTo(x - s * 0.14, y + s * 0.34);
      c.arc(x - s * 0.24, y + s * 0.34, Math.max(1.1, s * 0.10), 0, Math.PI * 2);
      c.stroke();
      c.setLineDash([s * 0.14, s * 0.10]);
      c.beginPath();
      c.moveTo(x + s * 0.06, y + s * 0.12);
      c.lineTo(x + s * 0.92, y + s * 0.12);
      c.stroke();
      c.setLineDash([]);
    } else if (k === 4) {
      /* アーチ橋 */
      c.beginPath();
      c.moveTo(x - s * 0.92, y + s * 0.40);
      c.quadraticCurveTo(x, y - s * 0.90, x + s * 0.92, y + s * 0.40);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.92, y + s * 0.40);
      c.lineTo(x + s * 0.92, y + s * 0.40);
      c.moveTo(x - s * 0.60, y + s * 0.40);
      c.lineTo(x - s * 0.60, y + s * 0.66);
      c.moveTo(x + s * 0.60, y + s * 0.40);
      c.lineTo(x + s * 0.60, y + s * 0.66);
      c.stroke();
    } else if (k === 5) {
      /* 吊り橋 */
      c.beginPath();
      c.moveTo(x - s * 0.78, y - s * 0.48);
      c.lineTo(x - s * 0.78, y + s * 0.44);
      c.moveTo(x + s * 0.78, y - s * 0.48);
      c.lineTo(x + s * 0.78, y + s * 0.44);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.92, y - s * 0.44);
      c.quadraticCurveTo(x, y + s * 0.52, x + s * 0.92, y - s * 0.44);
      c.moveTo(x - s * 0.92, y + s * 0.44);
      c.lineTo(x + s * 0.92, y + s * 0.44);
      c.stroke();
    } else if (k === 6) {
      /* 衛星皿 */
      c.beginPath();
      c.moveTo(x - s * 0.82, y - s * 0.34);
      c.quadraticCurveTo(x - s * 0.10, y + s * 0.96, x + s * 0.82, y - s * 0.34);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.20, y + s * 0.14);
      c.lineTo(x + s * 0.30, y - s * 0.44);
      c.stroke();
      c.beginPath();
      c.arc(x + s * 0.34, y - s * 0.50, Math.max(1.2, s * 0.13), 0, Math.PI * 2);
      c.fill();
    } else if (k === 7) {
      /* 望遠鏡 */
      c.save();
      c.translate(x, y - s * 0.10);
      c.rotate(-0.5);
      c.beginPath();
      c.moveTo(-s * 0.62, -s * 0.16);
      c.lineTo(s * 0.42, -s * 0.30);
      c.lineTo(s * 0.42, s * 0.30);
      c.lineTo(-s * 0.62, s * 0.16);
      c.closePath();
      c.stroke();
      c.restore();
      c.beginPath();
      c.moveTo(x - s * 0.12, y + s * 0.22);
      c.lineTo(x - s * 0.40, y + s * 0.70);
      c.moveTo(x - s * 0.12, y + s * 0.22);
      c.lineTo(x + s * 0.22, y + s * 0.70);
      c.stroke();
    } else if (k === 8) {
      /* 車ライト（ランプと光） */
      roundRectPath(x - s * 0.86, y - s * 0.34, s * 0.46, s * 0.68, s * 0.12);
      c.stroke();
      c.beginPath();
      for (i = -1; i <= 1; i++) {
        c.moveTo(x - s * 0.34, y + i * s * 0.04);
        c.lineTo(x + s * 0.86, y + i * s * 0.34);
      }
      c.stroke();
    } else if (k === 9) {
      /* 太陽調理（お皿と太陽の光） */
      c.beginPath();
      c.moveTo(x - s * 0.86, y - s * 0.42);
      c.quadraticCurveTo(x, y + s * 0.92, x + s * 0.86, y - s * 0.42);
      c.stroke();
      c.beginPath();
      c.arc(x + s * 0.10, y + s * 0.06, Math.max(1.4, s * 0.16), 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      for (i = 0; i < 5; i++) {
        t = -Math.PI * 0.9 + i * Math.PI * 0.20;
        c.moveTo(x + Math.cos(t) * s * 0.68, y - s * 0.46 + Math.sin(t) * s * 0.20);
        c.lineTo(x + Math.cos(t) * s * 0.92, y - s * 0.46 + Math.sin(t) * s * 0.30);
      }
      c.stroke();
    } else if (k === 10) {
      /* 花壇設計 */
      roundRectPath(x - s * 0.86, y + s * 0.28, s * 1.72, s * 0.38, s * 0.06);
      c.stroke();
      for (i = -1; i <= 1; i++) {
        px = x + i * s * 0.44;
        c.beginPath();
        c.moveTo(px, y + s * 0.32);
        c.lineTo(px, y - s * 0.06);
        c.stroke();
        c.beginPath();
        c.arc(px, y - s * 0.26, Math.max(1.3, s * 0.17), 0, Math.PI * 2);
        c.stroke();
        c.beginPath();
        c.arc(px, y - s * 0.26, Math.max(0.8, s * 0.05), 0, Math.PI * 2);
        c.fill();
      }
    } else if (k === 11) {
      /* 利益計算（円と上がる矢印） */
      c.beginPath();
      c.arc(x - s * 0.16, y + s * 0.10, s * 0.46, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.34, y - s * 0.10);
      c.lineTo(x - s * 0.16, y + s * 0.14);
      c.lineTo(x + s * 0.02, y - s * 0.10);
      c.moveTo(x - s * 0.16, y + s * 0.14);
      c.lineTo(x - s * 0.16, y + s * 0.40);
      c.stroke();
      c.beginPath();
      c.moveTo(x + s * 0.52, y + s * 0.52);
      c.lineTo(x + s * 0.52, y - s * 0.56);
      c.moveTo(x + s * 0.34, y - s * 0.34);
      c.lineTo(x + s * 0.52, y - s * 0.58);
      c.lineTo(x + s * 0.70, y - s * 0.34);
      c.stroke();
    } else if (k === 12) {
      /* 風の抵抗（風と、押される板） */
      roundRectPath(x + s * 0.18, y - s * 0.34, s * 0.42, s * 0.68, s * 0.06);
      c.stroke();
      c.beginPath();
      for (i = -1; i <= 1; i++) {
        py = y + i * s * 0.34;
        c.moveTo(x - s * 0.88, py);
        c.bezierCurveTo(x - s * 0.56, py - s * 0.16, x - s * 0.40, py + s * 0.16, x - s * 0.10, py);
      }
      c.stroke();
    } else if (k === 13) {
      /* 集音器（横を向いたお皿と、集まる音） */
      c.beginPath();
      c.moveTo(x - s * 0.12, y - s * 0.74);
      c.quadraticCurveTo(x + s * 0.68, y, x - s * 0.12, y + s * 0.74);
      c.stroke();
      c.beginPath();
      c.arc(x + s * 0.26, y, Math.max(1.2, s * 0.12), 0, Math.PI * 2);
      c.fill();
      c.beginPath();
      c.arc(x + s * 0.34, y, s * 0.40, -Math.PI * 0.42, Math.PI * 0.42);
      c.moveTo(x + s * 0.34 + s * 0.62 * Math.cos(-Math.PI * 0.40), y + s * 0.62 * Math.sin(-Math.PI * 0.40));
      c.arc(x + s * 0.34, y, s * 0.62, -Math.PI * 0.40, Math.PI * 0.40);
      c.stroke();
    } else if (k === 14) {
      /* データ近似（軸・点・直線） */
      c.beginPath();
      c.moveTo(x - s * 0.84, y - s * 0.70);
      c.lineTo(x - s * 0.84, y + s * 0.68);
      c.lineTo(x + s * 0.88, y + s * 0.68);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.62, y + s * 0.50);
      c.lineTo(x + s * 0.70, y - s * 0.50);
      c.stroke();
      var ax = [-0.46, -0.12, 0.22, 0.52];
      var ay = [0.40, 0.26, -0.12, -0.34];
      for (i = 0; i < 4; i++) {
        c.beginPath();
        c.arc(x + ax[i] * s, y + ay[i] * s, Math.max(1.1, s * 0.10), 0, Math.PI * 2);
        c.fill();
      }
    } else if (k === 15) {
      /* AI誤差（点と曲線と、縦のズレ） */
      c.beginPath();
      c.moveTo(x - s * 0.84, y - s * 0.70);
      c.lineTo(x - s * 0.84, y + s * 0.68);
      c.lineTo(x + s * 0.88, y + s * 0.68);
      c.stroke();
      c.beginPath();
      for (i = 0; i <= 16; i++) {
        t = i / 16;
        px = x - s * 0.66 + t * s * 1.40;
        py = y + s * 0.42 - t * t * s * 0.94;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke();
      for (i = 0; i < 3; i++) {
        px = x + (-0.42 + i * 0.42) * s;
        py = y + (0.46 - i * 0.30) * s;
        c.setLineDash([s * 0.12, s * 0.10]);
        c.beginPath();
        c.moveTo(px, py);
        c.lineTo(px, y + s * 0.30 - (i * 0.24) * s);
        c.stroke();
        c.setLineDash([]);
        c.beginPath();
        c.arc(px, py, Math.max(1.1, s * 0.09), 0, Math.PI * 2);
        c.fill();
      }
    } else if (k === 16) {
      /* 建築強度（梁と荷重） */
      c.beginPath();
      c.moveTo(x - s * 0.86, y - s * 0.16);
      c.lineTo(x + s * 0.86, y - s * 0.16);
      c.moveTo(x - s * 0.52, y - s * 0.16);
      c.lineTo(x - s * 0.72, y + s * 0.66);
      c.moveTo(x + s * 0.52, y - s * 0.16);
      c.lineTo(x + s * 0.72, y + s * 0.66);
      c.stroke();
      c.beginPath();
      for (i = -1; i <= 1; i++) {
        px = x + i * s * 0.46;
        c.moveTo(px, y - s * 0.62);
        c.lineTo(px, y - s * 0.26);
        c.moveTo(px - s * 0.10, y - s * 0.38);
        c.lineTo(px, y - s * 0.24);
        c.lineTo(px + s * 0.10, y - s * 0.38);
      }
      c.stroke();
    } else if (k === 17) {
      /* 跳躍軌道 */
      c.beginPath();
      c.moveTo(x - s * 0.92, y + s * 0.62);
      c.lineTo(x + s * 0.92, y + s * 0.62);
      c.stroke();
      c.setLineDash([s * 0.16, s * 0.12]);
      c.beginPath();
      c.moveTo(x - s * 0.80, y + s * 0.54);
      c.quadraticCurveTo(x, y - s * 0.96, x + s * 0.80, y + s * 0.54);
      c.stroke();
      c.setLineDash([]);
      c.beginPath();
      c.arc(x, y - s * 0.22, Math.max(1.3, s * 0.14), 0, Math.PI * 2);
      c.fill();
    } else if (k === 18) {
      /* ジャンプ（斜面と踏み切り） */
      c.beginPath();
      c.moveTo(x - s * 0.90, y - s * 0.30);
      c.quadraticCurveTo(x + s * 0.10, y + s * 0.20, x + s * 0.90, y + s * 0.66);
      c.stroke();
      c.setLineDash([s * 0.16, s * 0.12]);
      c.beginPath();
      c.moveTo(x + s * 0.30, y + s * 0.06);
      c.quadraticCurveTo(x + s * 0.70, y - s * 0.60, x + s * 0.92, y - s * 0.10);
      c.stroke();
      c.setLineDash([]);
      c.beginPath();
      c.arc(x + s * 0.42, y - s * 0.24, Math.max(1.2, s * 0.12), 0, Math.PI * 2);
      c.fill();
    } else if (k === 19) {
      /* 排水の勢い（管と水） */
      roundRectPath(x - s * 0.86, y - s * 0.50, s * 0.72, s * 0.34, s * 0.06);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.14, y - s * 0.34);
      c.quadraticCurveTo(x + s * 0.34, y - s * 0.10, x + s * 0.86, y + s * 0.62);
      c.moveTo(x - s * 0.14, y - s * 0.30);
      c.quadraticCurveTo(x + s * 0.26, y - s * 0.16, x + s * 0.70, y + s * 0.62);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.60, y + s * 0.66);
      c.lineTo(x + s * 0.86, y + s * 0.66);
      c.stroke();
    } else if (k === 20) {
      /* 商品価格（値札） */
      c.beginPath();
      c.moveTo(x - s * 0.74, y - s * 0.30);
      c.lineTo(x + s * 0.10, y - s * 0.30);
      c.lineTo(x + s * 0.68, y + s * 0.16);
      c.lineTo(x + s * 0.10, y + s * 0.62);
      c.lineTo(x - s * 0.74, y + s * 0.62);
      c.closePath();
      c.stroke();
      c.beginPath();
      c.arc(x - s * 0.50, y + s * 0.16, Math.max(1.2, s * 0.10), 0, Math.PI * 2);
      c.stroke();
    } else if (k === 21) {
      /* 電力損失（雷と線） */
      c.beginPath();
      c.moveTo(x - s * 0.86, y + s * 0.20);
      c.lineTo(x + s * 0.86, y + s * 0.20);
      c.stroke();
      c.beginPath();
      c.moveTo(x + s * 0.08, y - s * 0.72);
      c.lineTo(x - s * 0.24, y - s * 0.06);
      c.lineTo(x + s * 0.08, y - s * 0.06);
      c.lineTo(x - s * 0.20, y + s * 0.62);
      c.stroke();
    } else if (k === 22) {
      /* レンズ（集まる光） */
      c.beginPath();
      c.moveTo(x - s * 0.20, y - s * 0.70);
      c.quadraticCurveTo(x + s * 0.34, y, x - s * 0.20, y + s * 0.70);
      c.quadraticCurveTo(x - s * 0.60, y, x - s * 0.20, y - s * 0.70);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.92, y - s * 0.42);
      c.lineTo(x - s * 0.20, y - s * 0.42);
      c.lineTo(x + s * 0.60, y);
      c.moveTo(x - s * 0.92, y + s * 0.42);
      c.lineTo(x - s * 0.20, y + s * 0.42);
      c.lineTo(x + s * 0.60, y);
      c.stroke();
      c.beginPath();
      c.arc(x + s * 0.64, y, Math.max(1.2, s * 0.12), 0, Math.PI * 2);
      c.fill();
    } else {
      /* ゲーム物理（画面の中の放物線） */
      roundRectPath(x - s * 0.86, y - s * 0.62, s * 1.72, s * 1.24, s * 0.10);
      c.stroke();
      c.beginPath();
      c.moveTo(x - s * 0.56, y + s * 0.34);
      c.quadraticCurveTo(x, y - s * 0.86, x + s * 0.56, y + s * 0.34);
      c.stroke();
      c.beginPath();
      c.arc(x + s * 0.16, y - s * 0.44, Math.max(1.1, s * 0.10), 0, Math.PI * 2);
      c.fill();
    }
  }

  /* --- 結び：1本の放物線に「軌道」「頂点」「焦点」の3つの印 ----------- */
  function q6DrawClose(c, w, h, a, st) {
    if (a <= 0.01) return;
    var f = fx();
    var narrow = w < 620;
    var fs = narrow ? Math.max(9.5, 10.4 * f) : Math.max(11, 12.4 * f);
    var g = {
      x0: w * (narrow ? 0.07 : 0.09), x1: w * (narrow ? 0.79 : 0.91),
      yb: h * (narrow ? 0.80 : 0.76), amp: h * (narrow ? 0.40 : 0.46)
    };
    var pt = function (u) {
      var t2 = 2 * u - 1;
      return [lerp(g.x0, g.x1, u), g.yb - g.amp * (1 - t2 * t2)];
    };
    var pts = [], i;
    for (i = 0; i <= 96; i++) pts.push(pt(i / 96));
    inkPts(pts, { color: C.ink, width: Math.max(1.7, 2.0 * f), jitter: 0.16, seed: 921, alpha: a });

    text('一本の曲線に、3つの印', w / 2, h * 0.105,
      { size: fs, weight: 700, alpha: a * 0.78, maxWidth: w * 0.92 });

    /* 3つの印は tan（0..1）で順に静かに灯る */
    var tan = clamp(st ? (st.tan || 0) : 0, 0, 1);
    var mk = [
      clamp((tan - 0.02) / 0.32, 0, 1),
      clamp((tan - 0.34) / 0.32, 0, 1),
      clamp((tan - 0.66) / 0.32, 0, 1)
    ];
    var pulse = REDUCED ? 0 : 0.5 + 0.5 * Math.sin((st && st.ms ? st.ms : 0) / 700);

    var apex = pt(0.5);
    var focus = [apex[0], apex[1] + g.amp * 0.30];
    var track = pt(0.20);

    /* 対称軸（頂点 → 焦点） */
    if (mk[0] > 0.02 || mk[2] > 0.02) {
      ctx.save();
      ctx.globalAlpha = a * 0.30 * Math.max(mk[0], mk[2]);
      ctx.strokeStyle = C.verm;
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 5]);
      ctx.beginPath();
      ctx.moveTo(apex[0], apex[1]);
      ctx.lineTo(focus[0], focus[1]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    var mark = function (p, k, lab, dy) {
      if (mk[k] <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = a * mk[k];
      ctx.fillStyle = C.verm;
      ctx.beginPath();
      ctx.arc(p[0], p[1], Math.max(2.2, 2.8 * f), 0, Math.PI * 2);
      ctx.fill();
      if (!REDUCED) {
        ctx.globalAlpha = a * 0.16 * mk[k] * (0.4 + 0.6 * pulse);
        ctx.strokeStyle = C.verm;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(p[0], p[1], Math.max(6, 8 * f) * (1 + 0.16 * pulse), 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
      text(lab, p[0], p[1] + dy, {
        size: fs, weight: 700, color: C.verm, alpha: a * mk[k] * 0.95, maxWidth: w * 0.32
      });
    };

    mark(apex, 0, '頂点', labOffset(fs, narrow, -1));
    mark(track, 1, '軌道', fs * 1.9);
    mark(focus, 2, '焦点', fs * 1.9);

    /* 焦点へ寄る3本の線（一点に集まる、の名残） */
    if (mk[2] > 0.02) {
      ctx.save();
      ctx.globalAlpha = a * 0.45 * mk[2];
      ctx.strokeStyle = C.verm;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      var us = [0.36, 0.5, 0.64];
      for (i = 0; i < 3; i++) {
        var q = pt(us[i]);
        ctx.moveTo(q[0], q[1] + fs * 0.3);
        ctx.lineTo(focus[0], focus[1] - fs * 0.3);
      }
      ctx.stroke();
      ctx.restore();
    }
  }
  /* 頂点ラベルの上下オフセット（上に置く） */
  function labOffset(fs, narrow, dir) { return dir * fs * (narrow ? 2.0 : 2.2); }

  var QUAD6 = {
    heading: '2乗やカーブが関わる場面なら、何でも。',
    headingLines: ['2乗やカーブが関わる', '場面なら、何でも。'],
    kindsTitle: '二次関数の使い方 5つ',
    recap: [
      { label: 'ボールの弧', lines: ['ボール', 'の弧'], draw: function (c, x, y, s) { q6RecapIcon(0, c, x, y, s); } },
      { label: 'リング', draw: function (c, x, y, s) { q6RecapIcon(1, c, x, y, s); } },
      { label: '花壇', draw: function (c, x, y, s) { q6RecapIcon(2, c, x, y, s); } },
      { label: 'アンテナ', draw: function (c, x, y, s) { q6RecapIcon(3, c, x, y, s); } },
      { label: '打球', draw: function (c, x, y, s) { q6RecapIcon(4, c, x, y, s); } },
      { label: 'データ当てはめ', lines: ['データ', '当てはめ'], draw: function (c, x, y, s) { q6RecapIcon(5, c, x, y, s); } }
    ],
    types: [
      { title: '落ちる軌道', sub: 'ボール・雨', draw: function (c, x, y, s) { q6TypeGlyph(0, c, x, y, s); } },
      { title: '2乗の増え方', sub: '制動距離・風', draw: function (c, x, y, s) { q6TypeGlyph(1, c, x, y, s); } },
      { title: '最大と最小', sub: '頂点を探す', draw: function (c, x, y, s) { q6TypeGlyph(2, c, x, y, s); } },
      { title: '一点に集める', sub: '焦点・アンテナ', draw: function (c, x, y, s) { q6TypeGlyph(3, c, x, y, s); } },
      { title: '誤差を最小に', sub: 'データ当てはめ', draw: function (c, x, y, s) { q6TypeGlyph(4, c, x, y, s); } }
    ],
    examples: [],
    close: q6DrawClose,
    t: { recap: Q6_RECAP_T, k1: Q6_K1_T, k2: Q6_K2_T, ex: Q6_EX_T }
  };
  for (var q6ei = 0; q6ei < 24; q6ei++) {
    (function (idx) {
      QUAD6.examples.push({
        label: Q6_EX_LABELS[idx],
        draw: function (c, x, y, s) { q6ExGlyph(idx, c, x, y, s); }
      });
    }(q6ei));
  }

  /* 二次関数 Scene 6 の各ステップ（汎用エンジンへデータを渡すだけ） */
  function q6Enter(step) {
    qEnter(6);
    resetQ1State();
    resetQ2State();
    resetQ3State();
    resetQ4State();
    resetQ5State();
    resetQ6Scene();
    s6gEnter(QUAD6, S.q6, step);
  }
  function q6Tick(step, ms) {
    s6gTick(QUAD6, S.q6, step, ms);
  }


  function smoothAll(dt) {
    var k = 1 - Math.exp(-dt / FADE_MS);
    S.carA += (S.carAT - S.carA) * k;
    S.graphA += (S.graphAT - S.graphA) * k;
    S.parA += (S.parAT - S.parA) * k;
    S.needleV += (speedKmh(S.driveT) - S.needleV) * k;
    S.secA += (S.secAT - S.secA) * k;
    S.limitA += (S.limitAT - S.limitA) * k;
    S.pA += (S.pAT - S.pA) * k;
    S.qA += (S.qAT - S.qA) * k;
    S.meterA += (S.meterAT - S.meterA) * k;
    S.meterQ += (S.meterQT - S.meterQ) * k;
    S.tanA += (S.tanAT - S.tanA) * k;
    S.slopeA += (S.slopeAT - S.slopeA) * k;
    S.triA += (S.triAT - S.triA) * k;
    S.cardA += (S.cardAT - S.cardA) * k;
    S.cx += (S.cxT - S.cx) * k;
    S.cy += (S.cyT - S.cy) * k;
    S.s3A += (S.s3AT - S.s3A) * k;
    S.s4A += (S.s4AT - S.s4A) * k;
    S.s5A += (S.s5AT - S.s5A) * k;
    S.s5V += (S.s5VT - S.s5V) * k;
    S.s5R += (S.s5RT - S.s5R) * k;
    S.s6A += (S.s6AT - S.s6A) * k;
    S.i1A += (S.i1AT - S.i1A) * k;
    S.i1FineA += (S.i1FineAT - S.i1FineA) * k;
    S.i2A += (S.i2AT - S.i2A) * k;
    S.i3A += (S.i3AT - S.i3A) * k;
    S.i4A += (S.i4AT - S.i4A) * k;
    S.i5A += (S.i5AT - S.i5A) * k;
    S.i6A += (S.i6AT - S.i6A) * k;
    S.q1A += (S.q1AT - S.q1A) * k;
    S.q2A += (S.q2AT - S.q2A) * k;
    S.q3A += (S.q3AT - S.q3A) * k;
    S.q4A += (S.q4AT - S.q4A) * k;
    S.q5A += (S.q5AT - S.q5A) * k;
    S.q6A += (S.q6AT - S.q6A) * k;
    /* 二次関数 Scene 6（S.q6）の派生値は tick が時刻から確定する。
       ここで追従させると再生とシークで見え方がずれるため、触らない */
    var kz = 1 - Math.exp(-dt / 650);
    S.zoom = Math.exp(Math.log(S.zoom) + (Math.log(S.zoomT) - Math.log(S.zoom)) * kz);
    /* 外部単元のクロスフェード対象も同じ指数補間で追従させる */
    for (var xe = 0; xe < EXT_UNITS.length; xe++) {
      var xal = EXT_UNITS[xe].alphas;
      for (var xi2 = 0; xi2 < xal.length; xi2++) {
        S[xal[xi2][0]] += (S[xal[xi2][1]] - S[xal[xi2][0]]) * k;
      }
    }
  }

  var DIFF_SCENE_TITLES = {
    1: '同じ走行から、今の速さ',
    2: '拡大すると直線になる',
    3: 'ゲームの動きと速さ',
    4: 'いちばん良い答えを探す',
    5: 'AIとロケット',
    6: '変化から未来を読む'
  };
  /* Scene 2：赤点（x=1）を画面の同じ位置に残したままズームするためのカメラ補正。
     zooom 倍率 z に対し、元の全体表示での画面位置を保つ中心を返す。 */
  var S2_PX = 1, S2_PY = 1;            /* 赤点（y = x² 上の x=1） */
  var S2_CX0 = 0.2, S2_CY0 = 2.0;      /* 全体表示のカメラ中心 */
  function s2CamFor(z) {
    return {
      cx: S2_PX - (S2_PX - S2_CX0) / z,
      cy: S2_PY + (S2_CY0 - S2_PY) / z
    };
  }

  var STEPS_DIFF = [
    {
      id: 's1-drive', scene: 1, dur: 5900,
      speech: '車が走り出しました。メーターの針が、すっと上がります。',
      enter: function () {
        S.carAT = 1; S.graphAT = 0; S.meterAT = 0;
        S.driveT = 0; S.revealT = 0; S.needleV = 0;
        S.secA = 0; S.secAT = 0; S.limitA = 0; S.limitAT = 0;
        S.pA = 0; S.pAT = 0; S.qA = 0; S.qAT = 0; S.qT = Q_START;
        S.meterQ = 0; S.meterQT = 0;
      },
      tick: function (p) { S.driveT = 16 * clamp(p * 1.04, 0, 1); }
    },
    {
      id: 's1-stop', scene: 1, dur: 6600,
      speech: '赤信号です。車はゆっくり減速して、止まりました。',
      enter: function () {
        S.carAT = 1; S.graphAT = 0; S.meterAT = 0;
        S.driveT = 16; S.revealT = 0;
        S.secA = 0; S.secAT = 0; S.limitA = 0; S.limitAT = 0;
        S.pA = 0; S.pAT = 0; S.qA = 0; S.qAT = 0; S.qT = Q_START;
        S.meterQ = 0; S.meterQT = 0;
      },
      tick: function (p) { S.driveT = lerp(16, 30, clamp(p * 1.06, 0, 1)); }
    },
    {
      id: 's1-go', scene: 1, dur: 6100,
      speech: '青信号です。車は再び走り出します。',
      enter: function () {
        S.carAT = 1; S.graphAT = 0; S.meterAT = 1;
        S.driveT = 30; S.revealT = 0;
        S.secA = 0; S.secAT = 0; S.limitA = 0; S.limitAT = 0;
        S.pA = 0; S.pAT = 0; S.qA = 0; S.qAT = 0; S.qT = Q_START;
        S.meterQ = 0; S.meterQT = 0;
      },
      tick: function (p) { S.driveT = lerp(30, DRIVE_END, clamp(p * 1.06, 0, 1)); }
    },
    {
      id: 's1-record', scene: 1, dur: 10900, voiceAt: 0.9, cut: true,
      speech: '同じ走行を、時間と距離のグラフにしてみます。止まっていた間は、距離が増えないので、線は水平になります。',
      /* 車からグラフへ切り替わった直後は、原点とメーター0のまま約1秒静止してから描く */
      enter: function () {
        S.carAT = 0; S.graphAT = 1; S.meterAT = 1;
        S.driveT = 0; S.revealT = 0;
        S.secA = 0; S.secAT = 0; S.limitA = 0; S.limitAT = 0;
        S.pA = 0; S.pAT = 0; S.qA = 0; S.qAT = 0; S.qT = Q_START;
        S.meterQ = 0; S.meterQT = 0;
      },
      tick: function (p, ms) {
        var t = ms == null ? 0 : ms;
        var rt;
        if (t < 1000) rt = 0;                              /* 無音で静止（一拍） */
        else if (t < 6500) rt = lerp(0, 23, (t - 1000) / 5500);
        else if (t < 9800) rt = lerp(23, 30, (t - 6500) / 3300);  /* 水平部分をスロー */
        else rt = 30;                                      /* 停止フレームで一拍 */
        S.driveT = rt; S.revealT = rt;
      }
    },
    {
      id: 's1-graph-go', scene: 1, dur: 8200, voiceAt: 0.5,
      speech: '青信号です。発進すると、グラフはだんだん急になり、メーターの針も上がっていきます。',
      enter: function () {
        S.carAT = 0; S.graphAT = 1; S.meterAT = 1;
        S.driveT = 30; S.revealT = 30;
        S.secA = 0; S.secAT = 0; S.limitA = 0; S.limitAT = 0;
        S.pA = 0; S.pAT = 0; S.qA = 0; S.qAT = 0; S.qT = Q_START;
        S.meterQ = 0; S.meterQT = 0;
      },
      tick: function (p, ms) {
        /* 先頭の「青信号です。」（約0.08〜1.0秒）を聞き、一拍おいて「発進」（1.38秒）から動かす。
           voiceAt 0.5秒 + 1.4秒 = 1.9秒までは、水平な線を t=30 のまま見せる */
        var t = ms == null ? 0 : ms;
        var rt;
        if (t < 1900) rt = 30;
        else if (t < 7600) rt = lerp(30, DRIVE_END, easeInOutCubic((t - 1900) / 5700));
        else rt = DRIVE_END;
        S.driveT = rt; S.revealT = rt;
      }
    },
    {
      id: 's1-point', scene: 1, dur: 9000, voiceAt: 0.3, meterSnap: true,
      speech: '走行記録の途中、三十三秒に注目しましょう。この瞬間、車はどれくらいの速さだったのでしょう。メーターと同じ速さを、グラフの傾きから読めるでしょうか。',
      enter: function () {
        S.carAT = 0; S.graphAT = 1; S.meterAT = 1;
        S.driveT = P_TIME; S.revealT = DRIVE_END;
        S.pAT = 1; S.qAT = 0;
        S.secA = 0; S.secAT = 0; S.limitA = 0; S.limitAT = 0;
        S.qT = Q_START;
        S.meterQT = 1;
      },
      tick: function (p, ms) {
        /* 「右の42秒を終点Q」に合わせて Q を出す（絵でも順を追う） */
        if ((ms == null ? 0 : ms) >= 4200) S.qAT = 1;
      }
    },
    {
      id: 's1-secant', scene: 1, dur: 11500, voiceAt: 0.3,
      speech: '一瞬だけでは経過時間がゼロで割り算できないので、まず少し先の四十二秒に点Qを置いてみます。二つの点を結ぶ線の傾きは、その間の平均の速さです。',
      enter: function () {
        S.carAT = 0; S.graphAT = 1; S.meterAT = 1;
        S.driveT = P_TIME; S.revealT = DRIVE_END;
        S.pAT = 1; S.qAT = 1;
        S.secAT = 1; S.limitAT = 0;
        S.qT = Q_START;
        S.meterQT = 1;
        S.triAT = 0; S.cardAT = 0;
        S.triBase = 0; S.triHeight = 0; S.baseLab = 0; S.heightLab = 0;
        S.triLeg = 0; S.cardMs = 0;
      },
      tick: function () {}
    },
    {
      id: 's1-triangle-1', scene: 1, dur: 13500, voiceAt: 0.3,
      speech: 'まず、横の増加量を見てみましょう。これは、この区間の経過時間です。次に、縦の増加量。これは、この区間の走行距離です。',
      enter: function () {
        S.carAT = 0; S.graphAT = 1; S.meterAT = 1;
        S.driveT = P_TIME; S.revealT = DRIVE_END;
        S.pAT = 1; S.qAT = 1;
        S.secAT = 1; S.limitAT = 0;
        S.qT = Q_START;
        S.meterQT = 1;
        S.triAT = 1; S.cardAT = 0;
        S.triBase = 0; S.triHeight = 0; S.baseLab = 0; S.heightLab = 0;
        S.triLeg = 1; S.cardMs = 0;
      },
      tick: function (p, ms) {
        /* 底辺 → 底辺ラベル → 高さ → 高さラベル の順（音声ローカルms） */
        var t = ms == null ? 0 : ms;
        S.triBase = clamp((t - TRI_BASE_FROM) / (TRI_BASE_TO - TRI_BASE_FROM), 0, 1);
        S.baseLab = clamp((t - TRI_BASE_LAB) / 400, 0, 1);
        S.triHeight = clamp((t - TRI_H_FROM) / (TRI_H_TO - TRI_H_FROM), 0, 1);
        S.heightLab = clamp((t - TRI_H_LAB) / 400, 0, 1);
        S.triLeg = 1;
      }
    },
    {
      id: 's1-triangle-2', scene: 1, dur: 12100, voiceAt: 0.3,
      speech: '傾きは、Xの増加量分のYの増加量。つまり、経過時間分の走行距離なので、この区間の平均の速さになるんです。',
      enter: function () {
        S.carAT = 0; S.graphAT = 1; S.meterAT = 1;
        S.driveT = P_TIME; S.revealT = DRIVE_END;
        S.pAT = 1; S.qAT = 1;
        S.secAT = 1; S.limitAT = 0;
        S.qT = Q_START;
        S.meterQT = 1;
        S.triAT = 1; S.cardAT = 1;
        S.triBase = 1; S.triHeight = 1; S.baseLab = 1; S.heightLab = 1;
        S.triLeg = 1; S.cardMs = 0;
      },
      tick: function (p, ms) {
        /* 式カードは 1600 骨格 → 5900 数値 → 8800 結果（式の reveal は時刻から算出） */
        S.cardMs = ms == null ? 0 : ms;
      }
    },
    {
      id: 's1-shrink', scene: 1, dur: 11200, voiceAt: 0.3,
      speech: '始点はそのまま、右の終点だけを近づけてみましょう。終点を近づけると、平均の速さはその瞬間の速さに近づきます。',
      enter: function () {
        S.carAT = 0; S.graphAT = 1; S.meterAT = 1;
        S.driveT = P_TIME; S.revealT = DRIVE_END;
        S.pAT = 1; S.qAT = 1;
        S.secAT = 1; S.limitAT = 0;
        S.qT = Q_START;
        S.meterQT = 1;
        S.triAT = 1; S.cardAT = 1;
        S.triBase = 1; S.triHeight = 1; S.baseLab = 1; S.heightLab = 1;
        S.triLeg = 1; S.cardMs = CARD_RES + 1000;
      },
      tick: function (p, ms) {
        /* 約3.2秒から縮め始め、約9.0秒で P+0.06 に到達。残りは保持。
           三角形と式の数値は Q に追従し、Δt が 0.5 秒未満で脚とラベルをフェード */
        var t = (ms == null) ? 0 : ms;
        var u = easeInOutCubic(clamp((t - SHRINK_FROM) / (SHRINK_TO - SHRINK_FROM), 0, 1));
        S.qT = lerp(Q_START, P_TIME + 0.06, u);
        var dt = S.qT - P_TIME;
        S.triLeg = clamp((dt - 0.2) / 0.3, 0, 1);
      }
    },
    {
      id: 's1-limit', scene: 1, dur: 10600, voiceAt: 0.6, secSnap: true,
      speech: '区間をせまくすると、平均の速さはその瞬間の速さ、時速二十キロに近づきます。メーターも同じ速さです。',
      /* 途中で切り替わる値の時刻（シークでも実再生と同じ途中の見え方にする） */
      fadeAt: { meterQ: METER_CUE, limitA: LIMIT_CUE },
      /* 前ステップの一時表示（三角形・式カード）はこのステップでは残さない */
      clearA: ['triA', 'cardA'],
      enter: function () {
        S.carAT = 0; S.graphAT = 1; S.meterAT = 1;
        S.driveT = P_TIME; S.revealT = DRIVE_END;
        S.pAT = 1; S.qAT = 0;
        S.secAT = 1; S.limitAT = 0;
        S.qT = P_TIME + 0.06;
        S.meterQT = 1;
        S.triAT = 0; S.cardAT = 0;
        /* 前ステップの三角形・式カードは残さない（答えの図に重ねない） */
        S.triA = 0; S.cardA = 0;
      },
      tick: function (p, ms) {
        /* 「時速二十キロ」に合わせてメーターで答えを出し、最後の無音で接線を引く */
        var t = ms == null ? 0 : ms;
        if (t >= METER_CUE) S.meterQT = 0;
        if (t >= LIMIT_CUE) S.limitAT = 1;
      }
    },
    {
      id: 's1-meaning', scene: 1, dur: 11800, voiceAt: 0.9,
      speech: '区間を限りなくゼロに近づけたとき、グラフに一点でそっと触れる線、接線の傾きが、その瞬間の速さ。これが微分の考え方です。',
      /* 接線の絵は s1-limit の最後からそのまま。一拍おいて定義を話す */
      clearA: ['secA'],
      enter: function () {
        S.carAT = 0; S.graphAT = 1; S.meterAT = 1;
        S.driveT = P_TIME; S.revealT = DRIVE_END;
        S.pAT = 1; S.qAT = 0;
        S.secAT = 0; S.limitAT = 1;
        S.qT = P_TIME + 0.06;
        S.meterQT = 0;
        S.triAT = 0; S.cardAT = 0;
        S.triA = 0; S.cardA = 0;
        /* 前ステップの割線（平均の速さ）は残さない */
        S.secA = 0;
      },
      tick: function () {}
    },
    {
      id: 's2-intro', scene: 2, dur: 7200, voiceAt: 0.6,
      speech: '車のグラフで見た、一点の傾き。今度は、数学のグラフ、yイコールxの二乗で確かめてみましょう。',
      enter: function () {
        S.carAT = 0; S.graphAT = 0; S.limitAT = 0; S.secAT = 0;
        S.meterAT = 0;
        S.pAT = 0; S.qAT = 0;
        S.parAT = 1; S.parReveal = 0;
        S.tanAT = 0; S.tanA = 0; S.slopeAT = 0; S.slopeA = 0;
        S.triAT = 0; S.cardAT = 0; S.triLeg = 0; S.cardMs = 0;
        S.x = 1;
        S.zoomT = 1; S.cxT = 0.2; S.cyT = 2.0;
        S.zoom = 1; S.cx = 0.2; S.cy = 2.0;
      },
      tick: function (p) { S.parReveal = easeInOutCubic(clamp(p * 1.5, 0, 1)); }
    },
    {
      id: 's2-zoom', scene: 2, dur: 6400, voiceAt: 0.3, directCam: true,
      speech: 'この点の近くだけを見ると、曲がった線が、ほとんどまっすぐに見えます。',
      enter: function () {
        S.parAT = 1; S.parReveal = 1;
        var c = s2CamFor(90);
        S.zoomT = 90; S.cxT = c.cx; S.cyT = c.cy;
      },
      tick: function (p) {
        /* 途中シークでも同じ絵になるよう、ズームは経過時間から直接決める。
           赤点が元の全体表示と同じ画面位置に残るよう、カメラ中心を倍率の逆数で補正する */
        var u = easeInOutCubic(clamp(p * 1.25, 0, 1));
        var z = Math.exp(lerp(0, Math.log(90), u));
        S.zoom = z;
        var c = s2CamFor(z);
        S.cx = c.cx; S.cy = c.cy;
      }
    },
    {
      id: 's2-tangent', scene: 2, dur: 6100, voiceAt: 0.4,
      speech: '曲線にそっと触れる直線。これを、接線と呼びます。',
      enter: function () { S.tanAT = 1; S.slopeAT = 0; },
      tick: function () {}
    },
    {
      id: 's2-slope', scene: 2, dur: 8500,
      speech: '接線の傾きが、その瞬間の変化の勢い。右へ少し進むと、上にその二倍上がるので、この点では傾きは2です。',
      enter: function () { S.tanAT = 1; S.slopeAT = 1; },
      tick: function () {}
    },
    {
      id: 's2-pull', scene: 2, dur: 5700, directCam: true, minSlot: 5700,
      speech: '少し引いて、点を動かしてみましょう。',
      enter: function () {
        S.zoomT = 1; S.cxT = S2_CX0; S.cyT = S2_CY0;
        S.slopeAT = 0.4; S.tanAT = 1;
      },
      tick: function (p, ms) {
        /* ズームアウトでも赤点を画面の同じ位置に残す */
        var u = easeInOutCubic(clamp((ms == null ? 0 : ms) / 3200, 0, 1));
        var z = Math.exp(lerp(Math.log(90), 0, u));
        S.zoom = z;
        var c = s2CamFor(z);
        S.cx = c.cx; S.cy = c.cy;
      }
    },
    {
      id: 's2-drag', scene: 2, dur: 8200, interactive: true,
      speech: '赤い点を左右に動かすと、接線と傾きが同時に変わります。確かめてみましょう。',
      enter: function () {
        S.zoomT = 1; S.cxT = S2_CX0; S.cyT = S2_CY0;
        S.slopeAT = 1; S.tanAT = 1; S.parReveal = 1;
      },
      tick: function () {}
    },
    {
      id: 's2-close', scene: 2, dur: 6800,
      speech: '一点の傾きから、一瞬の勢いが読める。これが微分の入り口です。',
      enter: function () { S.slopeAT = 1; S.tanAT = 1; S.zoomT = 1; S.cxT = S2_CX0; S.cyT = S2_CY0; },
      tick: function () {}
    },
    {
      id: 's3-intro', scene: 3, dur: 7000, voiceAt: 0.3,
      speech: 'ゲームのキャラクターがジャンプするときの、高さの変化をグラフにすると、放物線になります。',
      enter: function () { enterScene3(); },
      tick: function (p, ms) {
        /* 放物線を左から描き、キャラクターはその先端を跳ぶ */
        var t = ms == null ? 0 : ms;
        S.s3Par = easeInOutCubic(clamp((t - 700) / 5000, 0, 1));
        S.s3Spd = 0; S.s3Apex = 0; S.s3Dots = 0;
        S.s3Ph = S.s3Par;
      }
    },
    {
      id: 's3-velocity', scene: 3, dur: 12000, voiceAt: 0.3,
      speech: 'グラフの傾きが、その瞬間の速さ。上向きをプラス、落ちる向きをマイナスと決めると、上りの間はプラス、頂点ではゼロ、下りではマイナスになります。',
      enter: function () { enterScene3(); },
      tick: function (p, ms) {
        /* 頂点まで上がって止まり、頂点の水平接線 → 速さの直線 の順に描く */
        var t = ms == null ? 0 : ms;
        S.s3Par = 1;
        S.s3Ph = 0.5 * easeInOutCubic(clamp((t - 400) / 2200, 0, 1));
        S.s3Apex = clamp((t - 3200) / 500, 0, 1);
        S.s3Spd = easeInOutCubic(clamp((t - 3600) / 3400, 0, 1));
        S.s3Dots = 0;
      }
    },
    {
      id: 's3-compare', scene: 3, dur: 13200, voiceAt: 0.3,
      speech: 'ゲームのプログラムでは、一瞬ごとの速さを重力で一定ずつ減らしながら、次の高さを計算し続けています。だから速さのグラフはまっすぐ斜めに変わり、自然な動きに見えるんです。',
      enter: function () { enterScene3(); },
      tick: function (p, ms) {
        /* 速さの直線の上に、一定の間隔の点を順に置く */
        var t = ms == null ? 0 : ms;
        S.s3Par = 1; S.s3Spd = 1; S.s3Apex = 1;
        S.s3Ph = 0.5;
        S.s3Dots = clamp((t - 1500) / 3200, 0, 1);
      }
    },
    {
      id: 's3-play', scene: 3, dur: 6800, voiceAt: 0.3, interactive: true, interactiveKind: 'g',
      speech: '重力を変えて、ジャンプの形と、速さのグラフを見比べてみましょう。',
      enter: function () { enterScene3(); },
      tick: function (p, ms) {
        /* 頂点まで上がって止まる（重力を変えると高さと滞空時間が変わる） */
        var t = ms == null ? 0 : ms;
        S.s3Par = 1; S.s3Spd = 1; S.s3Apex = 1; S.s3Dots = 1;
        S.s3Ph = 0.5 * easeInOutCubic(clamp((t - 500) / 1800, 0, 1));
      }
    },
    {
      id: 's4-intro', scene: 4, dur: 10500, voiceAt: 0.3,
      speech: '商品の値段を決めるとき。安すぎると一個の儲けが少なく、高すぎると売れなくなるので、どちらでも利益は減ってしまいます。',
      enter: function () { enterScene4(); },
      tick: function (p, ms) {
        /* 山の曲線を左から描き、両端の利益が低いことを点で示す */
        var t = ms == null ? 0 : ms;
        S.s4Curve = easeInOutCubic(clamp((t - 600) / 4800, 0, 1));
        S.s4Ends = clamp((t - 5000) / 700, 0, 1);
        S.s4Apex = 0; S.s4Here = 0; S.s4Tan = 0; S.s4Info = 0;
        S.s4X = 40;
      }
    },
    {
      id: 's4-hill', scene: 4, dur: 9700, voiceAt: 0.3,
      speech: '値段と利益の関係をグラフにすると、山のような形になります。利益がいちばん高いのは、山の頂上です。',
      enter: function () { enterScene4(); },
      tick: function (p, ms) {
        /* 頂点の水平接線・価格軸への破線・頂点ラベルを出す */
        var t = ms == null ? 0 : ms;
        S.s4Curve = 1; S.s4Ends = 1;
        S.s4Apex = easeOutCubic(clamp((t - 600) / 1200, 0, 1));
        S.s4Here = clamp((t - 2400) / 900, 0, 1);
        S.s4Tan = 0; S.s4Info = 0;
        S.s4X = S4_TOP_X;
      }
    },
    {
      id: 's4-slope', scene: 4, dur: 8400, voiceAt: 0.3,
      speech: '頂上では、接線が水平になります。傾きがゼロになる場所が、いちばん良い答えなんです。',
      enter: function () { enterScene4(); },
      tick: function (p, ms) {
        /* 接線を左から頂点へスライド（傾きが正 → 0 に変わる）。
           「ここだ！」は掃引が頂点に近づいた区間だけ出す（固定では出さない） */
        var t = ms == null ? 0 : ms;
        S.s4Curve = 1; S.s4Ends = 1; S.s4Apex = 1;
        S.s4Tan = 1; S.s4Info = 1;
        var u = easeInOutCubic(clamp((t - 900) / 6000, 0, 1));
        S.s4X = lerp(35, S4_TOP_X, u);
        S.s4Here = clamp((6 - Math.abs(S.s4X - S4_TOP_X)) / 5, 0, 1);
      }
    },
    {
      id: 's4-play', scene: 4, dur: 5900, voiceAt: 0.3, interactive: true, interactiveKind: 'p',
      speech: '値段を動かして、利益がいちばん高くなる場所を探してみましょう。',
      enter: function () { enterScene4(); },
      tick: function (p, ms) {
        /* 自動停止。値段はスライダーが動かす（待機中は tick が来ない）。
           「ここだ！」は頂点の近く（±1）にいるときだけ（離れたら 0） */
        S.s4Curve = 1; S.s4Ends = 1; S.s4Apex = 1;
        S.s4Tan = 1; S.s4Info = 1;
        S.s4Here = Math.abs(S.s4X - S4_TOP_X) <= 1 ? 1 : 0;
      }
    },
    {
      id: 's5-ai', scene: 5, dur: 12000, voiceAt: 0.3,
      speech: '画像を見分けるようなAIには、判断を決める何億もの設定のツマミがあります。学習ではまず、答えの間違いの大きさを数字にします。これを誤差と呼びます。',
      enter: function () { enterScene5(false); },
      tick: function (p, ms) {
        /* 1〜5歩目：誤差を数字にして、足もとの傾きを確かめる */
        var t = ms == null ? 0 : ms;
        S.s5Walk = 5 * clamp((t - 700) / 6000, 0, 1);
        S.s5Note = 0; S.s5Jet = 0;
      }
    },
    {
      id: 's5-ai2', scene: 5, dur: 13200, voiceAt: 0.3,
      speech: '実際のAIは設定が多すぎて、全体像が霧で見えません。だから霧の中で山を下るように、足元の傾きだけを頼りに、誤差が小さくなる向きへ少しずつ下るしかないんです。',
      enter: function () { enterScene5(false); },
      tick: function (p, ms) {
        /* 6〜10歩目：傾きが教える「低くなる向き」へ少しずつ進む */
        var t = ms == null ? 0 : ms;
        S.s5Walk = lerp(5, 10, clamp((t - 700) / 8800, 0, 1));
        S.s5Note = 0; S.s5Jet = 0;
      }
    },
    {
      id: 's5-ai3', scene: 5, dur: 9900, voiceAt: 0.3,
      speech: 'これを何度も繰り返すと、誤差がいちばん小さい谷底に近づきます。傾きを読むことが、学習の一歩なんです。',
      enter: function () { enterScene5(false); },
      tick: function (p, ms) {
        /* 11〜14歩目：谷底（x = 0.2）へ。着いたら「谷底」の注記 */
        var t = ms == null ? 0 : ms;
        S.s5Walk = lerp(10, S5_WALKS, clamp((t - 700) / 6500, 0, 1));
        S.s5Note = clamp((t - 7800) / 800, 0, 1);
        S.s5Jet = 0;
      }
    },
    {
      id: 's5-rocket', scene: 5, dur: 18500, voiceAt: 0.3,
      speech: '別の場面も見てみましょう。風で斜めになったロケットは、今の角度だけを見て噴射すると、勢いが余って反対側へ倒れすぎてしまいます。そこで、どれくらい勢いよく倒れつつあるか、変化の速さも測って噴射するから、ピタッと立て直せるんです。',
      enter: function () { enterScene5(true); },
      tick: function (p, ms) {
        /* 谷はフェードアウト。角度 θ と倒れる勢い（微分）ω は localMs から決める */
        var t = ms == null ? 0 : ms;
        var tr = t / 1000;
        S.s5Walk = S5_WALKS;
        S.s5Note = 1;
        S.s5Th = s5Theta(tr);
        S.s5Om = s5Omega(tr);
        S.s5Jet = clamp((tr - 0.3) / 0.25, 0, 1) * clamp((4.8 - tr) / 0.6, 0, 1);
      }
    },
    {
      id: 's6-recap', scene: 6, dur: 13400, voiceAt: 0.3,
      speech: '車の速さ、曲線の接線、ジャンプの速さ、山の頂上、AIの谷、ロケットの姿勢。どれも、その瞬間の傾きを読み取っていました。',
      enter: function () { enterScene6(); },
      tick: function (p, ms) {
        /* ナレーションの順に6つの点を朱へ点灯（点いた後は墨で残す） */
        var t = ms == null ? 0 : ms;
        var i;
        S.s6Cur = -1;
        for (i = 0; i < 6; i++) {
          S.s6Dot[i] = clamp((t - S6_TIMES[i]) / 300, 0, 1);
          if (t >= S6_TIMES[i]) S.s6Cur = i;
        }
        S.s6Tan = 0;
      }
    },
    {
      id: 's6-kinds-1', scene: 6, dur: 18800, voiceAt: 0.3,
      speech: '微分の使い方は、大きく五つあります。一つ目は、変化の勢いを測ること。二つ目は、いちばん良い点、つまり最大や最小を探すこと。三つ目は、ロケットや動きの少し先を予測すること。',
      enter: function () {
        enterScene6();
        /* tick前の1フレームで前の絵（曲線＋6点）を出さない */
        S.s6BaseA = 0; S.s6KindsA = 1; S.s6GridA = 0;
      },
      tick: function (p, ms) {
        /* 3つの型を、ナレーションの順に朱で点灯→墨で残す */
        var t = ms == null ? 0 : ms;
        S.s6BaseA = 0; S.s6KindsA = 1; S.s6GridA = 0;
        s6ManyClear();
        s6TypeSet(0, t - 4080);
        s6TypeSet(1, t - 7840);
        s6TypeSet(2, t - 13710);
        s6TypeOff(3);
        s6TypeOff(4);
      }
    },
    {
      id: 's6-kinds-2', scene: 6, dur: 16500, voiceAt: 0.3,
      speech: '四つ目は、ズームして見たように、せまい範囲なら複雑な曲線を簡単な直線で代用して計算すること。五つ目は、小さな変化を足し合わせる「積み上げ」の逆の関係。微分の逆が、次の単元で学ぶ積分です。',
      enter: function () {
        enterScene6();
        /* tick前の1フレームで前の絵を出さない。既出の型は即表示 */
        S.s6BaseA = 0; S.s6KindsA = 1; S.s6GridA = 0;
        s6TypeDone(0); s6TypeDone(1); s6TypeDone(2);
      },
      tick: function (p, ms) {
        var t = ms == null ? 0 : ms;
        S.s6BaseA = 0; S.s6KindsA = 1; S.s6GridA = 0;
        s6ManyClear();
        s6TypeDone(0); s6TypeDone(1); s6TypeDone(2);
        s6TypeSet(3, t);
        s6TypeSet(4, t - 8400);
      }
    },
    {
      /* 音声再生成待ち */
      id: 's6-many', scene: 6, dur: 26800, voiceAt: 0.3,
      speech: '数が連続的に、滑らかに変化するものなら、なんでも。速さ、加速度、電流、充電、薬の濃度、感染症の広がり、人口、気温、海面、為替、金利、利益。在庫、需要、画像の輪郭、音、熱、ロボット、ドローン、自動運転、地震、水位、植物の成長、画面のスクロール。',
      enter: function () {
        enterScene6();
        /* tick前の1フレームで前の絵を出さない。5つの型は即表示 */
        S.s6BaseA = 0; S.s6KindsA = 1; S.s6GridA = 0;
        for (var k = 0; k < 5; k++) s6TypeDone(k);
      },
      tick: function (p, ms) {
        /* 型カードと24事例グリッドを同時にクロスフェードする */
        var t = ms == null ? 0 : ms;
        var cf = easeInOutCubic(clamp((t - 3350) / 650, 0, 1));
        S.s6BaseA = 0;
        S.s6KindsA = 1 - cf;
        S.s6GridA = cf;
        for (var k = 0; k < 5; k++) s6TypeDone(k);
        s6ManyAt(t);
        S.s6Tan = 0;
      }
    },
    {
      id: 's6-close', scene: 6, dur: 15500, voiceAt: 0.6,
      speech: 'どの場面でも、やっていることは同じ。今の変化を読み取ることです。今の変化が分かれば、ほんの少し先の未来が見えてきます。微分は、世界を読み解くレンズなんです。',
      enter: function () {
        enterScene6();
        /* 前ステップ(s6-many)からの境界で1フレームだけ「曲線＋6点」が見えないよう、
           tick直後の初期状態（base無し・グリッドと24項目・6点）に合わせる */
        S.s6BaseA = 0; S.s6KindsA = 0; S.s6GridA = 1;
        for (var e = 0; e < 24; e++) { S.s6Ex[e] = 1; S.s6ExLit[e] = 0; }
        for (var i = 0; i < 6; i++) S.s6Dot[i] = 1;
      },
      tick: function (p, ms) {
        /* 事例グリッドと曲線＋6つの点を同時にクロスフェードする */
        var t = ms == null ? 0 : ms;
        var cf = easeInOutCubic(clamp(t / 620, 0, 1));
        S.s6BaseA = cf;
        S.s6KindsA = 0;
        S.s6GridA = 1 - cf;
        /* グリッドが残っている間は、24項目すべてを墨で残したまま引く */
        if (S.s6GridA > 0.001) {
          for (var e = 0; e < 24; e++) { S.s6Ex[e] = 1; S.s6ExLit[e] = 0; }
        }
        for (var i = 0; i < 6; i++) S.s6Dot[i] = 1;
        S.s6Cur = -1;
        S.s6Tan = easeInOutCubic(clamp((t - 8390) / 3600, 0, 1));
      }
    }
  ];

  /* 微分の36ステップに unit を機械的に付与する */
  for (var du = 0; du < STEPS_DIFF.length; du++) STEPS_DIFF[du].unit = 'diff';

  /* ------------------------------------------------------------------ */
  /* 積分（全27ステップ・6シーン）                                        */
  /* ナレーション・尺は「積分編」設計書の詳細ステップ仕様に準拠。          */
  /* 音声未生成のため subCues は空。描画は仮（次フェーズで差し替え）。     */
  /* ------------------------------------------------------------------ */

  var STEPS_INTEG = [
    /* ---- Scene 1：同じ走行から、進んだ距離を読む ---- */
    {
      id: 'i1-const', unit: 'integ', scene: 1, dur: 13000, voiceAt: 0.3,
      speech: '一定の速さで走る車を考えてみましょう。速さと時間のグラフでは、縦の速さかける横の時間、つまり長方形の面積が、そのまま進んだ距離になります。秒速十メートルで十秒走れば、百メートルです。',
      enter: function () { i1Enter(0); },
      tick: function (p, ms) { i1Tick(0, ms); }
    },
    {
      id: 'i1-accel', unit: 'integ', scene: 1, dur: 8900, voiceAt: 0.3,
      speech: 'でも、実際の車は、速さがどんどん変わります。グラフはまっすぐではなく、曲がった線になります。',
      enter: function () { i1Enter(1); },
      tick: function (p, ms) { i1Tick(1, ms); }
    },
    {
      id: 'i1-strips', unit: 'integ', scene: 1, dur: 11000, voiceAt: 0.3,
      speech: 'そこで、時間を細かく区切って、短い間だけは同じ速さとみなします。細い長方形を並べて、面積を全部足すんです。',
      enter: function () { i1Enter(2); },
      tick: function (p, ms) { i1Tick(2, ms); }
    },
    {
      id: 'i1-fine', unit: 'integ', scene: 1, dur: 10500, voiceAt: 0.3,
      speech: '区切りをもっと細かくすると、長方形の合計は、曲線の下の面積にぴったり近づきます。これが、進んだ距離です。',
      enter: function () { i1Enter(3); },
      tick: function (p, ms) { i1Tick(3, ms); }
    },
    {
      id: 'i1-reverse', unit: 'integ', scene: 1, dur: 10000, voiceAt: 0.5,
      speech: '距離から今の速さを求めるのが微分。速さを積み上げて距離に戻すのが積分。二つは、ちょうど逆の関係なんです。',
      enter: function () { i1Enter(4); },
      tick: function (p, ms) { i1Tick(4, ms); }
    },
    /* ---- Scene 2：細かく切るほど、形が見える ---- */
    {
      id: 'i2-intro', unit: 'integ', scene: 2, dur: 8000, voiceAt: 0.4,
      speech: '今度は、数学のグラフ、yイコールxの二乗で確かめてみましょう。ゼロから二までの、曲線の下の面積を求めます。',
      enter: function () { i2Enter(0); },
      tick: function (p, ms) { i2Tick(0, ms); }
    },
    {
      id: 'i2-rough', unit: 'integ', scene: 2, dur: 8800, voiceAt: 0.3,
      speech: '四本の長方形で埋めると、まだ大きなスキマが残ります。曲線とは、少しズレてしまいますね。',
      enter: function () { i2Enter(1); },
      tick: function (p, ms) { i2Tick(1, ms); }
    },
    {
      id: 'i2-refine', unit: 'integ', scene: 2, dur: 10000, voiceAt: 0.3,
      speech: 'でも、幅を半分、さらに半分と細かくしていくと、スキマはどんどん小さくなり、本当の面積に近づいていきます。',
      enter: function () { i2Enter(2); },
      tick: function (p, ms) { i2Tick(2, ms); }
    },
    {
      id: 'i2-play', unit: 'integ', scene: 2, dur: 7000, voiceAt: 0.3,
      interactive: true, interactiveKind: 'n',
      speech: '分割の数を変えて、長方形の合計が本当の面積に近づく様子を、確かめてみましょう。',
      enter: function () { i2Enter(3); },
      tick: function (p, ms) { i2Tick(3, ms); }
    },
    {
      id: 'i2-close', unit: 'integ', scene: 2, dur: 7600, voiceAt: 0.3,
      speech: '細かく分けて、すべてを足し合わせる。この考え方が、積分の土台です。',
      enter: function () { i2Enter(4); },
      tick: function (p, ms) { i2Tick(4, ms); }
    },
    /* ---- Scene 3：輪切りを積んで、立体をつくる ---- */
    {
      id: 'i3-intro', unit: 'integ', scene: 3, dur: 8500, voiceAt: 0.3,
      speech: '積分が測れるのは、平らな面積だけではありません。曲がった花瓶のような、立体の体積も求められます。',
      enter: function () { i3Enter(0); },
      tick: function (p, ms) { i3Tick(0, ms); }
    },
    {
      id: 'i3-slice', unit: 'integ', scene: 3, dur: 10000, voiceAt: 0.3,
      speech: '立体を、薄い円盤に輪切りにします。一枚なら、円の面積かける厚さで計算できます。それらを下から全部、積み上げるんです。',
      enter: function () { i3Enter(1); },
      tick: function (p, ms) { i3Tick(1, ms); }
    },
    {
      id: 'i3-3dp', unit: 'integ', scene: 3, dur: 9500, voiceAt: 0.3,
      speech: '3Dプリンターが、薄い層を何百枚も重ねて形をつくるのも、この輪切りの積み上げと、同じ考え方です。',
      enter: function () { i3Enter(2); },
      tick: function (p, ms) { i3Tick(2, ms); }
    },
    {
      id: 'i3-play', unit: 'integ', scene: 3, dur: 7000, voiceAt: 0.3,
      interactive: true, interactiveKind: 's',
      speech: '輪切りの枚数を変えて、ギザギザの形が滑らかな器に変わる様子と、体積を比べてみましょう。',
      enter: function () { i3Enter(3); },
      tick: function (p, ms) { i3Tick(3, ms); }
    },
    /* ---- Scene 4：データから「上位何％」を測る ---- */
    {
      id: 'i4-intro', unit: 'integ', scene: 4, dur: 9000, voiceAt: 0.3,
      speech: 'テストの点数や身長のデータを集めると、真ん中が多くて端が少ない、釣鐘のようなカーブになります。',
      enter: function () { i4Enter(0); },
      tick: function (p, ms) { i4Tick(0, ms); }
    },
    {
      id: 'i4-area', unit: 'integ', scene: 4, dur: 17500, voiceAt: 0.3,
      speech: '六十点以上の人数を知るには、六十点より右の棒を全部足し合わせます。棒を細かくして滑らかな曲線にすると、その合計が「右側の面積」になります。全体が百パーセントなので、右側の面積がそのまま上位何パーセントかになるんです。',
      enter: function () { i4Enter(1); },
      tick: function (p, ms) { i4Tick(1, ms); }
    },
    {
      id: 'i4-use', unit: 'integ', scene: 4, dur: 15500, voiceAt: 0.3,
      speech: '工場の部品も大きさにわずかなばらつきがあるため、基準を超える「端の面積」から不良品が出る確率を見積もります。保険料も、事故や病気が起きる確率をデータの面積から計算して決めているんです。',
      enter: function () { i4Enter(2); },
      tick: function (p, ms) { i4Tick(2, ms); }
    },
    {
      id: 'i4-play', unit: 'integ', scene: 4, dur: 6800, voiceAt: 0.3,
      interactive: true, interactiveKind: 'd',
      speech: '赤い線を左右に動かして、点数と上位の割合がどう変わるか、試してみましょう。',
      enter: function () { i4Enter(3); },
      tick: function (p, ms) { i4Tick(3, ms); }
    },
    /* ---- Scene 5：CGのリアルな光と、宇宙船の位置 ---- */
    {
      id: 'i5-cg1', unit: 'integ', scene: 5, dur: 15500, voiceAt: 0.3,
      speech: '映画やゲームのリアルな映像にも、積分が欠かせません。CGでは物の表面の一点ごとに「どれくらい明るいか」を計算して色を塗ります。現実の部屋では、窓や天井、壁のあらゆる向きから光が届いています。',
      enter: function () { i5Enter(0); },
      tick: function (p, ms) { i5Tick(0, ms); }
    },
    {
      id: 'i5-cg2', unit: 'integ', scene: 5, dur: 10000, voiceAt: 0.3,
      speech: 'すべての方向から来る光の強さを、細かく分けて足し合わせる。この積み上げの計算が、自然な明るさと影を生み出すんです。',
      enter: function () { i5Enter(1); },
      tick: function (p, ms) { i5Tick(1, ms); }
    },
    {
      id: 'i5-space1', unit: 'integ', scene: 5, dur: 17500, voiceAt: 0.3,
      speech: '次は宇宙の場面です。GPSが届かない宇宙空間で、宇宙船はどうやって自分の位置を知るのでしょうか。頼りにするのは、加速したときに体や部品が押される力から内部で測れる「加速度」。一秒ごとに速さがどれくらい増えるかのことです。',
      enter: function () { i5Enter(2); },
      tick: function (p, ms) { i5Tick(2, ms); }
    },
    {
      id: 'i5-space2', unit: 'integ', scene: 5, dur: 14000, voiceAt: 0.3,
      speech: '加速度を積み上げて、今の速さを出す。さらに、その速さを積み上げて、現在地を出す。二段階の積分が、宇宙船の道しるべになっています。',
      enter: function () { i5Enter(3); },
      tick: function (p, ms) { i5Tick(3, ms); }
    },
    /* ---- Scene 6：積み上げて、全体をつくる ---- */
    {
      id: 'i6-recap', unit: 'integ', scene: 6, dur: 14500, voiceAt: 0.3,
      speech: '車の距離、曲線の下の面積、輪切りの器、データの割合、CGの光、宇宙船の現在地。どれも、小さなかけらを積み上げていました。',
      enter: function () { i6Enter(0); },
      tick: function (p, ms) { i6Tick(0, ms); }
    },
    {
      id: 'i6-kinds-1', unit: 'integ', scene: 6, dur: 16500, voiceAt: 0.3,
      speech: '積分の使い方は、大きく五つあります。一つ目は、変化を積み上げて合計を出すこと。二つ目は、曲がった面積や体積を測ること。三つ目は、データから割合や確率を読むこと。',
      enter: function () { i6Enter(1); },
      tick: function (p, ms) { i6Tick(1, ms); }
    },
    {
      id: 'i6-kinds-2', unit: 'integ', scene: 6, dur: 16800, voiceAt: 0.3,
      speech: '四つ目は、バラバラの重さや数を足し合わせて、全体の平均や、つり合いの中心である重心を見つけること。五つ目は、宇宙船のように微分の逆として、一秒ごとの変化のしかたから元の動きや位置を復元することです。',
      enter: function () { i6Enter(2); },
      tick: function (p, ms) { i6Tick(2, ms); }
    },
    {
      /* 音声再生成待ち */
      id: 'i6-many', unit: 'integ', scene: 6, dur: 26500, voiceAt: 0.3,
      speech: '小さなものを集めて全体にする場面なら、なんでも。走行距離、電気代、水道量、バッテリー、降水量、ダムの貯水、土地の面積、器の体積、3Dプリンター、橋の重心、ダムの水圧、CGの光。偏差値、品質管理、保険料、総売上、総コスト、消費カロリー、CTスキャン、薬の吸収量、音の波形、地震エネルギー、ロケット軌道、CO2排出量。',
      enter: function () { i6Enter(3); },
      tick: function (p, ms) { i6Tick(3, ms); }
    },
    {
      id: 'i6-close', unit: 'integ', scene: 6, dur: 12300, voiceAt: 0.5,
      speech: '一瞬の変化を切り取る微分と、小さな変化を積み上げる積分。二つのレンズを合わせれば、動く世界の仕組みが、ぐっと深く見えてきます。',
      enter: function () { i6Enter(4); },
      tick: function (p, ms) { i6Tick(4, ms); }
    }
  ];

  /* ------------------------------------------------------------------ */
  /* 二次関数（単元3）：27ステップ                                        */
  /*   speech / dur / voiceAt は設計書（3_ai.md §3）の記載をそのまま使う。  */
  /*   Scene 1〜5 は本描画、Scene 6 は「Scene 6 準備中」の仮描画。          */
  /* ------------------------------------------------------------------ */

  var STEPS_QUAD = [
    /* ---- Scene 1：落ちるモノが描くカーブ ---- */
    {
      id: 'q1-throw', unit: 'quad', scene: 1, dur: 7200, voiceAt: 0.3,
      speech: 'ボールを横向きに投げると、まっすぐ飛ばず、きれいな弧を描いて落ちていきます。',
      enter: function () { q1Enter(0); },
      tick: function (p, ms) { q1Tick(0, ms); }
    },
    {
      id: 'q1-gravity', unit: 'quad', scene: 1, dur: 10000, voiceAt: 0.3,
      speech: '横には同じ速さで進みますが、縦に落ちる距離は、時間の二乗に比例して、一、四、九と増えていくんです。',
      enter: function () { q1Enter(1); },
      tick: function (p, ms) { q1Tick(1, ms); }
    },
    {
      id: 'q1-parabola', unit: 'quad', scene: 1, dur: 8500, voiceAt: 0.3,
      speech: 'この二乗が生み出すカーブが、放物線。左右対称で、てっぺんに一つの頂点があります。',
      enter: function () { q1Enter(2); },
      tick: function (p, ms) { q1Tick(2, ms); }
    },
    {
      id: 'q1-brake', unit: 'quad', scene: 1, dur: 15500, voiceAt: 0.3,
      speech: '同じ二乗の世界は、ボールだけでなく車のブレーキにも現れます。速さが二倍になると止まるまでの時間も二倍になり、その間に進む勢いも二倍なので、止まる距離は二かける二の四倍にも伸びてしまうんです。',
      enter: function () { q1Enter(3); },
      tick: function (p, ms) { q1Tick(3, ms); }
    },
    {
      id: 'q1-rain', unit: 'quad', scene: 1, dur: 14000, voiceAt: 0.3,
      speech: '雨の日はタイヤが滑りやすくなって、二乗の前につく数字が大きくなるので、同じ速さでも止まる距離がさらに伸びます。つまり、止まるまでに進む距離は路面しだいなんです。',
      enter: function () { q1Enter(4); },
      tick: function (p, ms) { q1Tick(4, ms); }
    },
    /* ---- Scene 2：式を動かして、形をつかむ ---- */
    {
      id: 'q2-base', unit: 'quad', scene: 2, dur: 7500, voiceAt: 0.4,
      speech: '数学では、このカーブを yイコールaかけるxの二乗 のような式で表します。',
      enter: function () { q2Enter(0); },
      tick: function (p, ms) { q2Tick(0, ms); }
    },
    {
      id: 'q2-coeff', unit: 'quad', scene: 2, dur: 9500, voiceAt: 0.3,
      speech: '前の数字aを変えると、カーブの開き方が変わります。マイナスにすると、山のように逆さまになります。',
      enter: function () { q2Enter(1); },
      tick: function (p, ms) { q2Tick(1, ms); }
    },
    {
      id: 'q2-vertex', unit: 'quad', scene: 2, dur: 10800, voiceAt: 0.3,
      speech: '式を、xひく二の二乗、たす三のように少しずらすと、形はそのまま、頂点を右に二、上に三へ動かせるんです。',
      enter: function () { q2Enter(2); },
      tick: function (p, ms) { q2Tick(2, ms); }
    },
    {
      id: 'q2-play', unit: 'quad', scene: 2, dur: 7500, voiceAt: 0.3,
      interactive: true, interactiveKind: 'qa',
      speech: '開き具合aを動かして、ボールがリングを通る放物線を作ってみましょう。',
      enter: function () { q2Enter(3); },
      tick: function (p, ms) { q2Tick(3, ms); }
    },
    /* ---- Scene 3：限られた材料で最大をつくる ---- */
    {
      id: 'q3-fence', unit: 'quad', scene: 3, dur: 14500, voiceAt: 0.3,
      speech: '長さ二十メートルのフェンスを使って、壁ぎわになるべく広い花壇を作ります。壁側はいらないので、残りの三つのへんを合わせて二十メートル。縦をxとすると、横は二十ひく二xになります。',
      enter: function () { q3Enter(0); },
      tick: function (p, ms) { q3Tick(0, ms); }
    },
    {
      id: 'q3-expand', unit: 'quad', scene: 3, dur: 18500, voiceAt: 0.3,
      speech: '面積の式を、さっき見た「頂点がわかる形」に書き換えると、マイナス二かける、xひく五の二乗、たす五十。前がマイナスなので山のように上にふくらみ、てっぺんの頂点、つまり縦五メートルのとき最大五十平方メートルと一発で分かるんです。',
      enter: function () { q3Enter(1); },
      tick: function (p, ms) { q3Tick(1, ms); }
    },
    {
      id: 'q3-graph', unit: 'quad', scene: 3, dur: 9500, voiceAt: 0.3,
      speech: '縦の長さと面積の関係をグラフにすると、上にふくらんだ放物線になります。いちばん広いのは、山の頂点です。',
      enter: function () { q3Enter(2); },
      tick: function (p, ms) { q3Tick(2, ms); }
    },
    {
      id: 'q3-play', unit: 'quad', scene: 3, dur: 7000, voiceAt: 0.3,
      interactive: true, interactiveKind: 'qf',
      speech: '縦の長さを動かして、花壇の面積がいちばん大きくなる形を探してみましょう。',
      enter: function () { q3Enter(3); },
      tick: function (p, ms) { q3Tick(3, ms); }
    },
    {
      id: 'q3-arch', unit: 'quad', scene: 3, dur: 17500, voiceAt: 0.3,
      speech: 'もう一つ、身近な建築の例を見てみましょう。平らな橋は真ん中が重みで折れやすいのですが、均等な重さを受ける橋を放物線のアーチにすると、重さがカーブに沿って両端の柱へ素直に伝わり、少ない材料で丈夫な橋になるんです。',
      enter: function () { q3Enter(4); },
      tick: function (p, ms) { q3Tick(4, ms); }
    },
    /* ---- Scene 4：光と電波を一点に集める ---- */
    {
      id: 'q4-dish', unit: 'quad', scene: 4, dur: 8000, voiceAt: 0.3,
      speech: '屋根の上にある衛星アンテナ。あの丸いお皿の断面も、実は放物線なんです。',
      enter: function () { q4Enter(0); },
      tick: function (p, ms) { q4Tick(0, ms); }
    },
    {
      id: 'q4-reflect', unit: 'quad', scene: 4, dur: 13200, voiceAt: 0.3,
      speech: 'まっすぐ届いた電波は、放物線のカーブで跳ね返ると、どこに当たっても必ず一つの点に集まります。丸い円だと少しズレますが、放物線だけは完璧に一点に集まるんです。これが焦点です。',
      enter: function () { q4Enter(1); },
      tick: function (p, ms) { q4Tick(1, ms); }
    },
    {
      id: 'q4-play', unit: 'quad', scene: 4, dur: 7000, voiceAt: 0.3,
      interactive: true, interactiveKind: 'qp',
      speech: '光の当たる位置を左右に動かして、跳ね返った先がいつも焦点に集まるか確かめてみましょう。',
      enter: function () { q4Enter(2); },
      tick: function (p, ms) { q4Tick(2, ms); }
    },
    {
      id: 'q4-light', unit: 'quad', scene: 4, dur: 9000, voiceAt: 0.3,
      speech: '逆に焦点に電球を置くと、光はすべてまっすぐ前へ飛び出します。車のライトや懐中電灯は、この仕組みを使っているんです。',
      enter: function () { q4Enter(3); },
      tick: function (p, ms) { q4Tick(3, ms); }
    },
    /* ---- Scene 5：軌道の予測と、データの当てはめ ---- */
    {
      id: 'q5-sport', unit: 'quad', scene: 5, dur: 9100, voiceAt: 0.3,
      speech: '野球の打球や花火の打ち上げでは、角度と速さから放物線を計算して、どこに落ちるかを予測します。',
      enter: function () { q5Enter(0); },
      tick: function (p, ms) { q5Tick(0, ms); }
    },
    {
      id: 'q5-fit1', unit: 'quad', scene: 5, dur: 19000, voiceAt: 0.3,
      speech: '次はデータ分析の場面です。気温と売上のようにバラついた点から、全体の傾向を表す一本の直線を引くとき、点と線のズレをそのまま足すと、プラスとマイナスで打ち消し合ってしまいます。そこでズレを二乗して全部足し、間違いの大きさ「誤差」にします。',
      enter: function () { q5Enter(1); },
      tick: function (p, ms) { q5Tick(1, ms); }
    },
    {
      id: 'q5-fit2', unit: 'quad', scene: 5, dur: 14000, voiceAt: 0.3,
      speech: '直線の傾きを少しずつ変えながら、そのときの誤差の合計を右のグラフに並べていくと、下にへこんだ放物線になります。一番低い谷底の傾きを選べば、データに最も合う直線が決まるんです。',
      enter: function () { q5Enter(2); },
      tick: function (p, ms) { q5Tick(2, ms); }
    },
    {
      id: 'q5-residual', unit: 'quad', scene: 5, dur: 14500, voiceAt: 0.3,
      speech: 'ズレを二乗して足す仕組みだから、大きく外れた点が一つあると誤差がぐんと大きくなり、谷底の位置もそちらへ引っ張られます。外れ値に気づくためにも、グラフで確かめることが大切なんです。',
      enter: function () { q5Enter(3); },
      tick: function (p, ms) { q5Tick(3, ms); }
    },
    /* ---- Scene 6：放物線がつなぐ世界（汎用エンジン） ---- */
    {
      id: 'q6-recap', unit: 'quad', scene: 6, dur: 13300, voiceAt: 0.3,
      speech: 'ボールの弧、シュートの軌道、最大の面積、アンテナの焦点、打球の予測、データの当てはめ。どれも二次関数が支えていました。',
      enter: function () { q6Enter(0); },
      tick: function (p, ms) { q6Tick(0, ms); }
    },
    {
      id: 'q6-kinds-1', unit: 'quad', scene: 6, dur: 16000, voiceAt: 0.3,
      speech: '二次関数の使い方は、大きく五つあります。一つ目は、落ちるモノの軌道を描くこと。二つ目は、二乗で急激に増える変化を読むこと。三つ目は、頂点で最大や最小を見つけること。',
      enter: function () { q6Enter(1); },
      tick: function (p, ms) { q6Tick(1, ms); }
    },
    {
      id: 'q6-kinds-2', unit: 'quad', scene: 6, dur: 11500, voiceAt: 0.3,
      speech: '四つ目は、放物線のカーブで光や電波を一点に集めること。五つ目は、誤差の二乗を小さくしてデータに当てはめることです。',
      enter: function () { q6Enter(2); },
      tick: function (p, ms) { q6Tick(2, ms); }
    },
    {
      id: 'q6-many', unit: 'quad', scene: 6, dur: 26500, voiceAt: 0.3,
      /* 音声再生成待ち */
      speech: '二乗やカーブが関わる場面なら、なんでも。ボール投げ、噴水、花火、制動距離、橋のアーチ、吊り橋、衛星アンテナ、望遠鏡、車のライト、ソーラー調理、花壇の設計、利益の計算。風の抵抗、音の集音、データ近似、AI誤差、建築の強度、跳躍の軌道、スキーのジャンプ、排水の勢い、商品の価格、電力の損失、レンズ設計、ゲーム物理。',
      enter: function () { q6Enter(3); },
      tick: function (p, ms) { q6Tick(3, ms); }
    },
    {
      id: 'q6-close', unit: 'quad', scene: 6, dur: 10700, voiceAt: 0.5,
      speech: 'まっすぐな直線では表せない、曲がった変化と一番いい場所。二次関数は、現実のカーブを読み解く最初のカギなんです。',
      enter: function () { q6Enter(4); },
      tick: function (p, ms) { q6Tick(4, ms); }
    }
  ];

  /* ------------------------------------------------------------------ */
  /* 単元レジストリ                                                       */
  /* 既存の STEPS / SCENE_TITLES / SCENE_TOTAL は切替時にここから再代入する */
  /* ------------------------------------------------------------------ */

  var PROMPTS = {
    x: {
      title: '自分で動かしてみよう',
      hint: '赤い点を左右にドラッグすると、接線と傾きが同時に変わります。',
      drag: {
        min: -1.6, max: 1.6, step: 0.05,
        label: '赤い点。左右の矢印キーで点の位置を0.05ずつ動かせます。',
        get: function () { return S.x; },
        set: function (v) { setX(v); },
        valueNow: function () { return S.x.toFixed(2); },
        valueText: function () { return 'x = ' + S.x.toFixed(2) + '、接線の傾き ' + (2 * S.x).toFixed(1); }
      },
      onShow: function () { xRange.value = S.x.toFixed(2); },
      readout: function () { updateXReadout(); }
    },
    p: {
      title: '値段を動かしてみよう',
      hint: '山の上の点を左右にドラッグして、利益がいちばん高い場所を探してみましょう。',
      drag: {
        min: S4_X_MIN, max: S4_X_MAX, step: 1,
        label: '山の上の点。左右の矢印キーで値段を1円ずつ動かせます。',
        get: function () { return S.s4X; },
        set: function (v) { setPrice(v); },
        valueNow: function () { return String(Math.round(S.s4X)); },
        valueText: function () {
          return '値段 ' + fmtPrice(S.s4X) + '円、利益 ' + Math.round(s4Profit(S.s4X)) + '円';
        }
      },
      readout: function () { updateS4Readout(); }
    },
    d: {
      title: '境界を動かしてみよう',
      hint: '赤い線を左右に動かすと、上位の割合が変わります。矢印キーでも動かせます。',
      drag: {
        min: I4_OPMIN, max: I4_OPMAX, step: 1,
        label: '点数と上位の割合の境界線。左右の矢印キーで1点ずつ動かせます。',
        get: function () { return S.i4X; },
        set: function (v) { setBoundary(v); },
        valueNow: function () { return String(Math.round(clamp(S.i4X, I4_OPMIN, I4_OPMAX))); },
        valueText: function () {
          var b = Math.round(clamp(S.i4X, I4_OPMIN, I4_OPMAX));
          return '点数 ' + b + '点以上、上位 ' + i4PctStr(b) + 'パーセント';
        }
      },
      readout: function () { updateD4Readout(); }
    },
    g: {
      title: '重力を変えてみよう',
      hint: '重力を小さくすると高く長く、大きくすると低く短く跳びます。3つの絵が同時に変わります。',
      slider: {
        box: stageGravity, range: gRange, labelEl: gLabel, labelText: '重力（下向き）',
        min: S3_G_MIN, max: S3_G_MAX, step: 0.1,
        get: function () { return S.s3G; },
        set: function (v) { S.s3G = clamp(v, S3_G_MIN, S3_G_MAX); },
        format: function (v) { return v.toFixed(1); },
        valueText: function () {
          return '重力 ' + S.s3G.toFixed(1) + '、最高 ' + s3Peak(S.s3G).toFixed(1) +
            'メートル、滞空 ' + s3Air(S.s3G).toFixed(1) + '秒';
        }
      },
      readout: function () { updateS3Readout(); }
    },
    n: {
      title: '分割の数を変えてみよう',
      hint: 'スライダー（または左右の矢印キー）で分割数を変えると、短冊の合計が本当の面積に近づきます。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: '分割数',
        min: 2, max: 60, step: 1,
        get: function () { return S.i2UserN; },
        set: function (v) {
          var n = clamp(Math.round(v), 2, 60);
          S.i2UserN = n;
          S.i2N = n;
          S.i2NPrev = n;
          S.i2NFade = 1;
        },
        format: function (v) { return String(v); },
        valueText: function () { return '分割数 ' + (S.i2UserN | 0); }
      },
      readout: function () { updateNiReadout(); }
    },
    s: {
      title: '輪切りの枚数を変えてみよう',
      hint: 'スライダー（または左右の矢印キー）で円板の枚数を変えると、段差が細かくなり、体積が本当の値に近づきます。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: '輪切りの枚数',
        min: I3_N_MIN, max: I3_N_MAX, step: 1,
        get: function () { return S.i3UserN; },
        set: function (v) {
          S.i3UserN = clamp(Math.round(v), I3_N_MIN, I3_N_MAX);
          S.i3N = S.i3UserN;
          S.i3Sum = i3Vol(S.i3UserN);
        },
        format: function (v) { return String(v); },
        valueText: function () { return '輪切りの枚数 ' + (S.i3UserN | 0) + '枚'; }
      },
      readout: function () { updateSiReadout(); }
    },
    qa: {
      title: '開き具合を変えてみよう',
      hint: 'スライダーで a を動かして、ボールがリングを通る放物線を作ってみましょう。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: '開き具合 a',
        min: Q2_A_MIN, max: Q2_A_MAX, step: 0.01,
        get: function () { return S.q2UserA; },
        set: function (v) {
          S.q2UserA = clamp(Math.round(v * 100) / 100, Q2_A_MIN, Q2_A_MAX);
        },
        format: function (v) { return v.toFixed(2); },
        valueText: function () { return qaValueText(); }
      },
      readout: function () { updateQaReadout(); }
    },
    qf: {
      title: '縦の長さを動かしてみよう',
      hint: 'グラフ上の点（または花壇の縦辺）を左右にドラッグすると、花壇の形と面積が変わります。面積がいちばん広いのはどこでしょう。',
      drag: {
        min: Q3_XMIN, max: Q3_XMAX, step: 0.1,
        label: '花壇の縦の長さ。左右の矢印キーで0.1メートルずつ動かせます。',
        get: function () { return S.q3UserX; },
        set: function (v) { setQ3X(v); },
        valueNow: function () { return S.q3UserX.toFixed(1); },
        valueText: function () {
          return 'x = ' + S.q3UserX.toFixed(1) + 'メートル、面積 ' + q3S(S.q3UserX).toFixed(1) + '平方メートル';
        }
      },
      readout: function () { updateQfReadout(); }
    },
    qp: {
      title: '光の位置を動かしてみよう',
      hint: '入射光の位置を左右にドラッグすると、接線・法線・反射光が連動します。反射した光はいつも焦点を通ります。',
      drag: {
        min: Q4_X0MIN, max: Q4_X0MAX, step: 0.05,
        label: '入射光の位置。左右の矢印キーで0.05ずつ動かせます。',
        get: function () { return S.q4UserX; },
        set: function (v) { setQ4X(v); },
        valueNow: function () { return S.q4UserX.toFixed(2); },
        valueText: function () {
          return '光の位置 ' + S.q4UserX.toFixed(2) + '、反射後は焦点 (0, 1) を通る';
        }
      },
      readout: function () { updateQpReadout(); }
    }
  };

  function updateS3Readout() {
    var g = S.s3G;
    var val = '重力 ' + g.toFixed(1) + ' ／ 最高 ' + s3Peak(g).toFixed(1) + 'm・滞空 ' + s3Air(g).toFixed(1) + '秒';
    if (readoutEl.textContent !== val) readoutEl.textContent = val;
    if (gValue && gValue.textContent !== g.toFixed(1)) gValue.textContent = g.toFixed(1);
  }

  function updateXReadout() {
    var val = 'x = ' + S.x.toFixed(2) + ' ／ 傾き ' + (2 * S.x).toFixed(1);
    if (readoutEl.textContent !== val) readoutEl.textContent = val;
  }

  function updateS4Readout() {
    var x = S.s4X;
    var val = '値段 ' + fmtPrice(x) + '円 ／ 利益 ' + Math.round(s4Profit(x)) + '円';
    if (readoutEl.textContent !== val) readoutEl.textContent = val;
  }

  function updateNiReadout() {
    var n = S.i2UserN | 0;
    var sum = i2LeftSum(n);
    var val = '分割数 ' + n + ' ／ 短冊の合計 ' + sum.toFixed(2) +
      ' ／ 差 ' + (I2_TRUE - sum).toFixed(2);
    if (readoutEl.textContent !== val) readoutEl.textContent = val;
    if (nValue && nValue.textContent !== String(n)) nValue.textContent = String(n);
  }

  function updateSiReadout() {    var n = S.i3UserN | 0;
    var vol = i3Vol(n);
    var d = vol - I3_TRUE;
    var val = '輪切り ' + n + '枚 ／ 体積 ' + vol.toFixed(1) + 'cm\u00B3 ／ 差 ' +
      (d < -0.05 ? '\u2212' : (d > 0.05 ? '+' : '')) + Math.abs(d).toFixed(1);
    if (readoutEl.textContent !== val) readoutEl.textContent = val;
    if (nValue && nValue.textContent !== String(n)) nValue.textContent = String(n);
  }

  function updateD4Readout() {
    var x = Math.round(clamp(S.i4X, I4_OPMIN, I4_OPMAX));
    var val = '点数 ' + x + '点以上 ／ 上位 ' + i4PctStr(x) + '% ／ 100人中 およそ ' +
      i4People(x) + '人';
    if (readoutEl.textContent !== val) readoutEl.textContent = val;
  }

  function qaValueText() {
    var a = S.q2UserA, y5 = q2Y5(a);
    var tail = q2Goal(a) ? 'ゴール！' : 'あと ' + Math.abs(y5 - Q2_RING_Y).toFixed(1) + 'm';
    return 'a = ' + a.toFixed(2) + ' ／ リング高 ' + Q2_RING_Y.toFixed(1) + 'm ／ ' + tail;
  }

  function updateQaReadout() {
    var val = qaValueText();
    if (readoutEl.textContent !== val) readoutEl.textContent = val;
    var goal = q2Goal(S.q2UserA);
    if (readoutEl.style) readoutEl.style.color = goal ? C.verm : '';
    var shown = S.q2UserA.toFixed(2);
    if (nValue && nValue.textContent !== shown) nValue.textContent = shown;
  }

  function updateQfReadout() {
    var x = S.q3UserX, s = q3S(x);
    var best = Math.abs(x - Q3_VX) <= 0.25;
    var val = 'x = ' + x.toFixed(1) + 'm ／ 面積 ' + s.toFixed(1) + 'm² ／ ' +
      (best ? '最大！' : 'あと ' + (Q3_TOP - s).toFixed(1) + 'm²');
    if (readoutEl.textContent !== val) readoutEl.textContent = val;
    if (readoutEl.style) readoutEl.style.color = best ? C.verm : '';
  }

  function updateQpReadout() {
    var val = '光の位置 x0 = ' + S.q4UserX.toFixed(2) + ' ／ 反射後は焦点 (0,1) を通る';
    if (readoutEl.textContent !== val) readoutEl.textContent = val;
    if (readoutEl.style) readoutEl.style.color = '';
  }

  function setPrice(v) {
    S.s4X = clamp(Math.round(v), S4_X_MIN, S4_X_MAX);
    S.s4Here = Math.abs(S.s4X - S4_TOP_X) <= 1 ? 1 : 0;
    pRange.value = S.s4X.toFixed(1);
    updateS4Readout();
    syncCanvasA11y();
  }

  function setBoundary(v) {
    S.i4X = clamp(Math.round(v), I4_OPMIN, I4_OPMAX);
    S.i4UserX = S.i4X;
    updateD4Readout();
    syncCanvasA11y();
  }

  function setQ3X(v) {
    S.q3UserX = clamp(Math.round(v * 10) / 10, Q3_XMIN, Q3_XMAX);
    updateQfReadout();
    syncCanvasA11y();
  }

  function setQ4X(v) {
    S.q4UserX = clamp(Math.round(v * 20) / 20, Q4_X0MIN, Q4_X0MAX);
    updateQpReadout();
    syncCanvasA11y();
  }

  function setX(v) {
    S.x = clamp(Math.round(v / 0.05) * 0.05, -1.6, 1.6);
    xRange.value = S.x.toFixed(2);
    updateXReadout();
    syncCanvasA11y();
  }

  function promptKind() {
    var st = STEPS[idx];
    return (st && st.interactiveKind) ? st.interactiveKind : 'x';
  }
