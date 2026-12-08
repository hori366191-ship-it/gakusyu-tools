/* ================================================================== */
/* 単元01「微分 — その瞬間の「変化の勢い」を知る道具」（標準版）        */
/*   src/units/01-diff-std.js                                          */
/*   DESIGN.md §4 パイロット①。全5シーン・14ステップ・音声なしで、       */
/*   字幕と dur だけで進行する。                                       */
/*   build.mjs が template.html の IIFE 内（registerExternalUnit の位置）*/
/*   へ結合する独立した断片。外側とは registerExternalUnit だけでつながる。*/
/*   既存部品（drawScene3 / drawScene4 / drawS5Rocket / drawS5Valley /  */
/*   drawGraph1 / drawSpeedometer / drawCarScene）をそのまま再利用する。 */
/* ================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------ */
  /* 音声の実測長（ビルド後に自動更新される。手で書き換えない）           */
  /* ------------------------------------------------------------------ */
  var STD_AUDIO_MS = {
    /*__AUTO_AUDIO_MS__*/
    'ds1-def': 12012,
    'ds1-speed': 13980,
    'ds1-bridge': 11076,
    'ds2-jump': 11988,
    'ds2-gravity': 10620,
    'ds2-play': 5628,
    'ds2-rocket': 20081,
    'ds3-hill': 10476,
    'ds3-zero': 13212,
    'ds3-play': 6564,
    'ds4-fog': 18170,
    'ds4-down': 14052,
    'ds5-recap': 13068,
    'ds5-close': 8484,
  };

  /* ------------------------------------------------------------------ */
  /* 各ステップの設計尺（tick の進み具合を ms から決めるための定数）       */
  /* ------------------------------------------------------------------ */
  var DS1_DUR = [9500, 9500, 7500];
  var DS2_DUR = [8500, 8500, 6000, 11500];
  var DS3_DUR = [9000, 8500, 6000];
  var DS4_DUR = [10500, 10000];
  var DS5_DUR = [9500, 8000];

  /* ------------------------------------------------------------------ */
  /* 小道具（文字サイズはテンプレート共通の fsAxis / fsNote /            */
  /*   fsValue / fsTitle だけを使い、品質ルールを単元側でも守る）          */
  /* ------------------------------------------------------------------ */
  function dsNarrow() { return W < 560; }
  function dsCue(p, a, b) { return clamp((p - a) / ((b - a) || 1), 0, 1); }
  function dsDot(x, y, r, color, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = C.cream;
    ctx.beginPath();
    ctx.arc(x, y, Math.max(4.5, r * 1.75), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, Math.max(2.2, r), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  /* ------------------------------------------------------------------ */
  /* 状態（S に ds* を足す。resetState / resetStep で漏れなく初期化）      */
  /* ------------------------------------------------------------------ */
  function dsResetAll() {
    var i;
    for (i = 1; i <= 5; i++) {
      S['ds' + i + 'Step'] = 0;
      S['ds' + i + 'P'] = 0;
    }
    /* 独自アルファ（Scene 1 と Scene 5 だけが持つ） */
    S.ds1A = 0; S.ds1AT = 0;
    S.ds1HeadA = 0; S.ds1HeadAT = 0;
    S.ds1BrA = 0; S.ds1BrAT = 0;
    S.ds5A = 0; S.ds5AT = 0;
    S.ds5Rev = 0;
  }

  /* シーン別アルファを全シーン分まとめて決め直す（他単元の残像も落とす）
     Scene 2〜4 は既存部品をそのまま使うので、テンプレートの s3A / s4A / s5A を
     マスターのアルファにする（Scene 1・5 だけ独自の ds1A / ds5A を持つ） */
  function dsSceneAlphas(n) {
    S.ds1AT = (n === 1) ? 1 : 0;
    S.ds5AT = (n === 5) ? 1 : 0;
    /* 再利用する既存シーンのアルファ（微分・積分・二次関数の絵を止める） */
    S.carAT = 0; S.graphAT = 0; S.parAT = 0; S.meterAT = 0;
    S.secAT = 0; S.limitAT = 0; S.pAT = 0; S.qAT = 0;
    S.s3AT = (n === 2) ? 1 : 0;
    S.s4AT = (n === 3) ? 1 : 0;
    S.s5AT = (n === 4) ? 1 : 0;
    S.s5VT = (n === 4) ? 1 : 0;
    S.s5RT = 0;
    S.s6AT = 0;
    S.iScene = 0;
    S.i1AT = 0; S.i2AT = 0; S.i3AT = 0; S.i4AT = 0; S.i5AT = 0; S.i6AT = 0;
    S.q1AT = 0; S.q2AT = 0; S.q3AT = 0; S.q4AT = 0; S.q5AT = 0; S.q6AT = 0;
  }

  /* ステップ移動時：他単元の絵を落とし、該当シーンだけを立てる */
  function dsResetStep(st) {
    var n = st ? st.scene : 0;
    resetScene3();
    resetScene4();
    resetScene5();
    resetScene6();
    dsSceneAlphas(n);
    S.ds1HeadAT = 0;
    S.ds1BrAT = 0;
    S.ds5Rev = 0;
  }

  /* ================================================================== */
  /* Scene 1：微分ってざっくり何？                                        */
  /* ================================================================== */
  function ds1Enter(step) {
    dsSceneAlphas(1);
    S.ds1Step = step;
    S.ds1P = 0;
    S.ds1HeadAT = (step === 0) ? 1 : 0;
    S.ds1BrAT = (step === 2) ? 1 : 0;
    /* 割線・三角形・式カードは一切出さない（p/q/sec/tri/card は 0 固定） */
    S.carAT = 0; S.graphAT = 0; S.meterAT = 0;
    S.carA = 0; S.graphA = 0; S.meterA = 0;
    S.secAT = 0; S.secA = 0; S.triAT = 0; S.triA = 0;
    S.qAT = 0; S.qA = 0; S.cardAT = 0; S.cardA = 0;
    /* 点Pのラベルは drawGraph1 側の配置が曲線と重なるため、この単元では
       pA を 0 にして自前の点＋ラベル（ds1PointMark）で描く */
    S.limitAT = 1; S.limitA = 1; S.pAT = 0; S.pA = 0;
    S.meterQT = 0; S.meterQ = 0;
    S.driveT = P_TIME;
    S.revealT = P_TIME;
    S.qT = P_TIME;
  }

  function ds1Tick(step, ms) {
    var dur = DS1_DUR[step] || 9500;
    var p = clamp(ms / dur, 0, 1);
    S.ds1Step = step;
    S.ds1P = p;
    S.ds1HeadAT = (step === 0) ? 1 : 0;
    S.ds1BrAT = (step === 2) ? 1 : 0;
    S.pAT = 0; S.pA = 0;
    S.limitAT = 1; S.limitA = 1;
    S.secAT = 0; S.secA = 0;
    S.triAT = 0; S.triA = 0;
    S.qAT = 0; S.qA = 0;
    S.cardAT = 0; S.cardA = 0;
    S.revealT = P_TIME;
    if (step === 0) {
      /* 車の発進（30→33秒）を見せてから、同じ走行の記録グラフへ */
      S.driveT = lerp(LAUNCH_T0, P_TIME, easeOutCubic(clamp(p / 0.42, 0, 1)));
      S.meterAT = 0; S.meterA = 0;
    } else if (step === 1) {
      S.driveT = P_TIME;
      S.meterAT = 1; S.meterA = 1;
      S.meterQT = 0; S.meterQ = 0;
    } else {
      S.driveT = P_TIME;
      S.meterAT = 0; S.meterA = 0;
    }
  }

  /* Scene 1 の見出し帯（ds1-def だけ重ねる） */
  function ds1HeaderBand(a) {
    if (a <= 0.02) return;
    var narrow = W < 620;
    var txt = narrow ? '微分 ＝ 変化の勢い（傾き）'
      : '微分 ＝ その瞬間の変化の勢い（接線の傾き）';
    pill([txt], narrow ? W * 0.56 : W * 0.635, H * 0.078, {
      size: narrow ? 12 : 13.6, weight: 700, color: C.ink,
      bg: 'rgba(247,244,236,.94)', border: 'rgba(34,34,34,.22)',
      alpha: a, maxW: W * (narrow ? 0.80 : 0.66)
    });
  }

  /* 山谷カーブ上の3点（上り＋／頂上0／下り−）と接線を順に出す */
  function ds1BridgeDraw(a, p) {
    var narrow = dsNarrow();
    var ns = fsNote();
    var ts = fsTitle();
    var x0 = W * 0.10, x1 = W * 0.93;
    var yBase = narrow ? H * 0.84 : H * 0.80;
    var amp = narrow ? H * 0.46 : H * 0.44;
    var i, u;

    function X(uu) { return x0 + uu * (x1 - x0); }
    function fv(uu) { return Math.sin(Math.PI * uu); }
    function Y(v) { return yBase - v * amp; }

    text(narrow ? 'グラフの傾き ＝ 変化の勢い' : 'グラフの傾きが、その瞬間の変化の勢い',
      W * 0.5, H * 0.10, { size: ts, weight: 700, alpha: a, maxWidth: W * 0.92 });

    inkPts([[W * 0.05, yBase + 3], [W * 0.96, yBase + 3]],
      { color: C.light, width: 1.2, jitter: 0.2, seed: 301, alpha: a * 0.55 });

    var pts = [], N = 64;
    for (i = 0; i <= N; i++) { u = i / N; pts.push([X(u), Y(fv(u))]); }
    var rev = easeOutCubic(dsCue(p, 0.02, 0.30));
    var vis = partial(pts, rev);
    if (vis.length > 1) {
      inkPts(vis, { color: C.ink, width: Math.max(1.8, 2.2 * fx()), jitter: 0.25, seed: 302, alpha: a });
    }

    var marks = [
      { u: 0.22, lab: '上り坂（勢い＋）', col: C.verm, up: false, at: 0.30 },
      { u: 0.50, lab: 'てっぺん（勢い 0）', col: C.indigo, up: true, at: 0.50 },
      { u: 0.78, lab: '下り坂（勢い −）', col: C.verm, up: false, at: 0.66 }
    ];
    var box = { x0: W * 0.03, x1: W * 0.97, yT: H * 0.06, yB: H * 0.96 };
    for (i = 0; i < marks.length; i++) {
      var mk = marks[i];
      var ma = easeOutCubic(dsCue(p, mk.at, mk.at + 0.12));
      if (ma <= 0.02) continue;
      var px = X(mk.u), py = Y(fv(mk.u));
      /* 画面座標での接線の傾き（y は下向きなので符号が反転する） */
      var slope = -amp * Math.PI * Math.cos(Math.PI * mk.u) / (x1 - x0);
      var L = (x1 - x0) * 0.15;
      var seg = clipSegment(px - L, py - slope * L, px + L, py + slope * L, box);
      if (seg) {
        inkPts(seg, {
          color: mk.col, width: Math.max(1.6, 1.9 * fx()), jitter: 0.25,
          seed: 310 + i, alpha: a * ma
        });
      }
      dsDot(px, py, Math.max(2.6, 3 * fx()), mk.col, a * ma);
      var ly = mk.up ? (py - ns * 2.4 - 6) : (py + ns * 2.4 + 6);
      pill([mk.lab], px, ly, {
        size: 11.5, weight: 700, color: mk.col, alpha: a * ma,
        bg: 'rgba(247,244,236,.94)', border: 'rgba(34,34,34,.18)', maxW: W * 0.44
      });
    }
  }

  /* 33秒の点P（自前）。drawGraph1 の点ラベルは曲線と重なるため使わない */
  function ds1PointMark(a) {
    var f = fx();
    var px = gx(P_TIME), py = gy(distanceAt(P_TIME));
    dsDot(px, py, Math.max(3, 3.4 * f), C.verm, a);
    if (dsNarrow()) {
      /* 狭幅は接線とラベルが交差しやすいので、点の右下に「P」だけ添える */
      text('P', px + W * 0.045, py + H * 0.07,
        { size: Math.max(11, 11 * f), weight: 700, color: C.verm, alpha: a });
      return;
    }
    var lx = px - Math.max(46, W * 0.055);
    var ly = py - Math.max(20, H * 0.055);
    pill(['P（33秒・固定）'], lx, ly, {
      size: 11, weight: 700, color: C.verm, alpha: a,
      bg: 'rgba(247,244,236,.94)', border: 'rgba(217,78,65,.35)', maxW: W * 0.36
    });
    inkPts([[lx + Math.max(12, W * 0.02), ly + fsNote() * 1.1], [px, py - 3]],
      { color: C.verm, width: 1, jitter: 0.2, seed: 351, alpha: a * 0.55 });
  }

  function ds1Draw(a) {
    var step = S.ds1Step | 0;
    var p = S.ds1P || 0;
    if (step === 0) {
      /* 車の走行 → 時間距離グラフ（33秒の点Pと接線）へクロスフェード */
      var mix = dsCue(p, 0.34, 0.50);
      var carA = a * (1 - mix);
      var graphA = a * mix;
      if (carA > 0.01) drawCarScene(carA);
      if (graphA > 0.01) { drawGraph1(graphA); ds1PointMark(graphA); }
      if (S.ds1HeadA > 0.02) ds1HeaderBand(a * S.ds1HeadA);
    } else if (step === 1) {
      drawGraph1(a);
      ds1PointMark(a);
      drawSpeedometer(W * 0.845, H * 0.44, Math.min(W * 0.115, H * 0.24), a, false);
      if (!dsNarrow()) {
        text('坂が急 → 速い', W * 0.845, H * 0.855,
          { size: fsValue(), weight: 700, color: C.verm, alpha: a, maxWidth: W * 0.27 });
        text('平ら → 止まる', W * 0.845, H * 0.925,
          { size: fsValue(), weight: 700, color: C.ink, alpha: a, maxWidth: W * 0.27 });
      }
    } else {
      ds1BridgeDraw(a * (S.ds1BrA == null ? 1 : S.ds1BrA), p);
    }
  }

  /* ================================================================== */
  /* Scene 2：ゲームとロケットの「動き」を操る                            */
  /* ================================================================== */
  function ds2Enter(step) {
    dsSceneAlphas(2);
    S.ds2Step = step;
    S.ds2P = 0;
    S.s3A = 1;
    S.s3G = S3_G_DEF;
    S.s3Par = 0; S.s3Spd = 0; S.s3Apex = 0; S.s3Dots = 0; S.s3Ph = 0;
    S.s5Th = 0; S.s5Om = 0; S.s5Jet = 0;
    S.s5Note = 0;
    if (step === 3) {
      /* ロケットは Scene 5 系の部品（縦＝姿勢）へ切り替える */
      S.s3AT = 0;
      S.s5AT = 1; S.s5RT = 1; S.s5VT = 0;
      S.s5A = 1; S.s5R = 1; S.s5V = 0;
    }
  }

  function ds2Tick(step, ms) {
    var dur = DS2_DUR[step] || 8500;
    var p = clamp(ms / dur, 0, 1);
    S.ds2Step = step;
    S.ds2P = p;
    if (step === 3) {
      /* ロケット：今の角度と「倒れる勢い（微分）」を決定的に描く */
      S.s3AT = 0;
      S.s5AT = 1; S.s5RT = 1; S.s5VT = 0;
      S.s5Th = dsRocketTheta(ms);
      S.s5Om = dsRocketOmega(ms);
      S.s5Jet = clamp(Math.abs(S.s5Om) / 0.55, 0, 1);
      return;
    }
    S.s3Par = 1;
    S.s3Spd = 1;
    S.s3Apex = 1;
    if (step === 0) {
      S.s3Dots = 0;
      S.s3Ph = clamp(0.02 + p * 1.02, 0, 1);
    } else if (step === 1) {
      /* 重力で傾きが一定の割合で変わる＝速さのグラフが直線、を強調 */
      S.s3Dots = dsCue(p, 0.15, 0.50);
      S.s3Ph = clamp(0.18 + p * 0.72, 0, 1);
    } else {
      /* 体験中は形が動かないよう、位相を固定（スライダーは S.s3G を見る） */
      S.s3Dots = 0;
      S.s3Ph = 0.34;
    }
  }

  /* ロケットの傾き（ラジアン）と角速度。ms から決定的に求める */
  function dsRocketTheta(ms) {
    var t = Math.max(0, ms - 600) / 1000;
    var th = 0.30 * Math.exp(-t / 2.0) * Math.cos(2.6 * t - 0.4);
    var u = (ms - 6200) / 1000;
    if (u > 0) th += 0.16 * Math.exp(-u / 1.5) * Math.cos(3.2 * u);
    return th;
  }
  function dsRocketOmega(ms) {
    var d = 30;
    return (dsRocketTheta(ms + d) - dsRocketTheta(Math.max(0, ms - d))) / (2 * d / 1000);
  }

  function ds2Draw(a3, a5) {
    var step = S.ds2Step | 0;
    /* ジャンプの絵（クロスフェードで薄くなる間も描く） */
    if (a3 > 0.01) drawScene3(a3);
    if (step !== 3 || a5 <= 0.01) return;
    drawS5Rocket(a5, fx(), fsNote());
    var om = S.s5Om || 0;
    var tail = Math.abs(om) > 0.18 ? '倒れる勢いを読んで、戻す向きへ噴射' : 'ピタッと直立';
    text(tail, W * 0.5, H * 0.93, {
      size: fsValue(), weight: 700, alpha: a5,
      color: Math.abs(om) > 0.18 ? C.verm : C.indigo, maxWidth: W * 0.92
    });
  }

  /* ================================================================== */
  /* Scene 3：いちばん得する「てっぺん」を探す                            */
  /* ================================================================== */
  function ds3Enter(step) {
    dsSceneAlphas(3);
    S.ds3Step = step;
    S.ds3P = 0;
    S.s4A = 1;
    S.s4Curve = 0; S.s4Ends = 0; S.s4Apex = 0; S.s4Here = 0;
    S.s4Tan = 0; S.s4Info = 0;
    S.s4X = (step === 2) ? 40 : (step === 1 ? S4_TOP_X : 40);
  }

  function ds3Tick(step, ms) {
    var dur = DS3_DUR[step] || 9000;
    var p = clamp(ms / dur, 0, 1);
    S.ds3Step = step;
    S.ds3P = p;
    if (step === 0) {
      S.s4Curve = easeOutCubic(dsCue(p, 0.05, 0.62));
      S.s4Ends = dsCue(p, 0.38, 0.58);
      S.s4Apex = 0; S.s4Here = 0; S.s4Tan = 0; S.s4Info = 0;
      S.s4X = 40;
    } else if (step === 1) {
      /* 65円の頂上で接線が水平（傾き0）になることを見せる */
      S.s4Curve = 1; S.s4Ends = 1;
      S.s4Apex = dsCue(p, 0.05, 0.30);
      S.s4Here = 1;
      S.s4Tan = dsCue(p, 0.18, 0.40);
      S.s4Info = dsCue(p, 0.10, 0.30);
      S.s4X = S4_TOP_X;
    } else {
      /* 体験中は値段（S.s4X）をスライダーが動かす。ここでは触らない */
      S.s4Curve = 1; S.s4Ends = 1;
      S.s4Apex = 1; S.s4Info = 1; S.s4Tan = 1;
    }
  }

  function ds3Draw(a) {
    drawScene4(a);
  }

  /* ================================================================== */
  /* Scene 4：AIが間違いを減らして賢くなる                                */
  /* ================================================================== */
  function ds4Enter(step) {
    dsSceneAlphas(4);
    S.ds4Step = step;
    S.ds4P = 0;
    S.s5A = 1; S.s5V = 1; S.s5R = 0;
    S.s5AT = 1; S.s5VT = 1; S.s5RT = 0;
    S.s5Walk = 0; S.s5Note = 0;
  }

  function ds4Tick(step, ms) {
    var dur = DS4_DUR[step] || 9500;
    var p = clamp(ms / dur, 0, 1);
    S.ds4Step = step;
    S.ds4P = p;
    S.s5VT = 1; S.s5RT = 0; S.s5V = 1; S.s5R = 0;
    if (step === 0) {
      S.s5Walk = 0;
      S.s5Note = 0;
    } else {
      /* 足元の傾きだけを頼りに14歩で谷底へ */
      S.s5Walk = S5_WALKS * easeInOutCubic(dsCue(p, 0.10, 0.82));
      S.s5Note = dsCue(p, 0.84, 0.96);
    }
  }

  function ds4Draw(a) {
    var step = S.ds4Step | 0;
    drawS5Valley(a, fx(), fsNote(), s5Rect());
    /* 狭幅は霧の注記（描画側）と全画面ボタンに重なるため、広い画面だけ添える */
    if (dsNarrow()) return;
    var label = (step === 0) ? '足元の接線だけが見える' : '足元の傾きの逆向きへ、一歩ずつ';
    pill([label], W * 0.795, H * 0.10, {
      size: 12, weight: 700, color: C.indigo, alpha: a * 0.95,
      bg: 'rgba(247,244,236,.92)', border: 'rgba(43,91,132,.34)', maxW: W * 0.34
    });
  }

  /* ================================================================== */
  /* Scene 5：まとめ                                                      */
  /* ================================================================== */
  function ds5Enter(step) {
    dsSceneAlphas(5);
    S.ds5Step = step;
    S.ds5P = 0;
    S.ds5Rev = 0;
  }

  function ds5Tick(step, ms) {
    var dur = DS5_DUR[step] || 9500;
    var p = clamp(ms / dur, 0, 1);
    S.ds5Step = step;
    S.ds5P = p;
    S.ds5Rev = (step === 0) ? dsCue(p, 0.02, 0.24) : dsCue(p, 0.05, 0.32);
  }

  /* 3枚のカードのアイコン（墨の線画） */
  function ds5Glyph(k, cx, cy, s, color, alpha) {
    if (alpha <= 0.01) return;
    var w = Math.max(1.3, s * 0.085);
    var i, u, pts;
    if (k === 0) {
      /* 動きを操る：地面から跳ぶ軌跡と矢印 */
      inkPts([[cx - s * 0.56, cy + s * 0.30], [cx + s * 0.56, cy + s * 0.30]],
        { color: color, width: Math.max(1, w * 0.7), jitter: 0.1, seed: 400, alpha: alpha * 0.4 });
      pts = [];
      for (i = 0; i <= 16; i++) {
        u = i / 16;
        pts.push([cx - s * 0.46 + u * s * 0.92, cy + s * 0.28 - Math.sin(u * Math.PI) * s * 0.54]);
      }
      inkPts(pts, { color: color, width: w, jitter: 0.15, seed: 401, alpha: alpha });
      lineWithArrow(pts[14][0], pts[14][1], pts[16][0], pts[16][1], color, w, alpha);
    } else if (k === 1) {
      /* 一番得する場所：山の頂点と水平の接線 */
      pts = [[cx - s * 0.52, cy + s * 0.30], [cx, cy - s * 0.26], [cx + s * 0.52, cy + s * 0.30]];
      inkPts(pts, { color: color, width: w, jitter: 0.15, seed: 402, alpha: alpha });
      inkPts([[cx - s * 0.26, cy - s * 0.26], [cx + s * 0.26, cy - s * 0.26]],
        { color: C.verm, width: w, jitter: 0.1, seed: 403, alpha: alpha });
      dsDot(cx, cy - s * 0.26, Math.max(1.8, s * 0.075), C.verm, alpha);
    } else {
      /* AIが賢くなる：誤差が減って谷底へ下る道と3つの点 */
      pts = [
        [cx - s * 0.54, cy - s * 0.30], [cx - s * 0.20, cy + s * 0.14],
        [cx + s * 0.14, cy + s * 0.28], [cx + s * 0.54, cy + s * 0.22]
      ];
      inkPts(pts, { color: color, width: w, jitter: 0.15, seed: 404, alpha: alpha });
      dsDot(cx - s * 0.40, cy - s * 0.12, Math.max(1.6, s * 0.065), C.indigo, alpha);
      dsDot(cx - s * 0.12, cy + s * 0.20, Math.max(1.6, s * 0.065), C.indigo, alpha);
      dsDot(cx + s * 0.24, cy + s * 0.28, Math.max(1.6, s * 0.065), C.indigo, alpha);
    }
  }

  function ds5RecapDraw(a, p) {
    var narrow = dsNarrow();
    var ts = fsTitle();
    var vs = narrow ? 11 : fsValue();
    var x0 = W * 0.09, x1 = W * 0.91;
    var yBase = narrow ? H * 0.55 : H * 0.54;
    var amp = narrow ? H * 0.14 : H * 0.13;
    var i, u;

    function X(uu) { return x0 + uu * (x1 - x0); }
    function Y(v) { return yBase - v * amp; }

    text('ぜんぶ「傾き」で説明できる', W * 0.5, H * 0.095,
      { size: ts, weight: 700, alpha: a, maxWidth: W * 0.92 });

    /* 1本の曲線と接線 */
    var pts = [];
    for (i = 0; i <= 56; i++) { u = i / 56; pts.push([X(u), Y(Math.sin(Math.PI * u))]); }
    var vis = partial(pts, easeOutCubic(S.ds5Rev || 0));
    if (vis.length > 1) {
      inkPts(vis, { color: C.ink, width: Math.max(1.8, 2.2 * fx()), jitter: 0.22, seed: 421, alpha: a });
    }
    var uu = 0.36;
    var px = X(uu), py = Y(Math.sin(Math.PI * uu));
    var slope = -amp * Math.PI * Math.cos(Math.PI * uu) / (x1 - x0);
    var L = (x1 - x0) * 0.14;
    var seg = clipSegment(px - L, py - slope * L, px + L, py + slope * L,
      { x0: W * 0.03, x1: W * 0.97, yT: H * 0.16, yB: yBase + 4 });
    if (seg && (S.ds5Rev || 0) > 0.4) {
      inkPts(seg, { color: C.verm, width: Math.max(1.6, 1.9 * fx()), jitter: 0.2, seed: 422, alpha: a });
    }
    dsDot(px, py, Math.max(2.6, 3 * fx()), C.verm, a);
    if (!narrow && (S.ds5Rev || 0) > 0.55) {
      pill(['傾き＝変化の勢い'], px - W * 0.055, py - H * 0.10, {
        size: 11.5, weight: 700, color: C.verm, alpha: a,
        bg: 'rgba(247,244,236,.94)', border: 'rgba(217,78,65,.30)', maxW: W * 0.28
      });
    }

    /* 3枚のカード（動き・最大最小・AI） */
    var labels = ['動きを操る', '一番得する場所', 'AIが賢くなる'];
    var gap = W * 0.02;
    var xa = W * 0.05, xb = W * 0.95;
    var cw = (xb - xa - 2 * gap) / 3;
    var yTop = H * 0.655, chh = H * 0.285;
    for (i = 0; i < 3; i++) {
      var ca = easeOutCubic(dsCue(p, 0.34 + i * 0.10, 0.46 + i * 0.10));
      if (ca <= 0.02) continue;
      var cx = xa + i * (cw + gap);
      ctx.save();
      ctx.globalAlpha = a * ca * 0.55;
      roundRectPath(cx, yTop, cw, chh, Math.min(10, chh * 0.16));
      ctx.fillStyle = C.paper;
      ctx.fill();
      ctx.globalAlpha = a * ca;
      ctx.strokeStyle = 'rgba(34,34,34,.18)';
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.restore();
      var midX = cx + cw / 2;
      var gs = Math.min(cw * 0.34, chh * 0.46);
      ds5Glyph(i, midX, yTop + chh * 0.38, gs, C.ink, a * ca);
      text(labels[i], midX, yTop + chh * 0.74, {
        size: vs, weight: 700, alpha: a * ca,
        color: i === 2 ? C.indigo : C.ink, maxWidth: cw - 6
      });
    }
  }

  function ds5CloseDraw(a, p) {
    var narrow = dsNarrow();
    var x0 = W * 0.10, x1 = W * 0.90;
    var yBase = narrow ? H * 0.74 : H * 0.72;
    var amp = narrow ? H * 0.16 : H * 0.15;
    var i, u;

    function X(uu) { return x0 + uu * (x1 - x0); }
    function Y(v) { return yBase - v * amp; }

    var phr = easeOutCubic(dsCue(p, 0.10, 0.34));
    if (phr > 0.02) {
      text('微分 ＝ その瞬間の変化の勢い', W * 0.5, H * 0.30, {
        size: Math.max(16, 15 * fx()), weight: 700, alpha: a * phr, maxWidth: W * 0.92
      });
    }

    var rev = easeOutCubic(S.ds5Rev || 0);
    var pts = [];
    for (i = 0; i <= 56; i++) { u = i / 56; pts.push([X(u), Y(Math.sin(Math.PI * u))]); }
    var vis = partial(pts, rev);
    if (vis.length > 1) {
      inkPts(vis, { color: C.ink, width: Math.max(1.8, 2.2 * fx()), jitter: 0.2, seed: 431, alpha: a });
    }
    var uu = 0.60;
    var px = X(uu), py = Y(Math.sin(Math.PI * uu));
    var slope = -amp * Math.PI * Math.cos(Math.PI * uu) / (x1 - x0);
    var L = (x1 - x0) * 0.15;
    var seg = clipSegment(px - L, py - slope * L, px + L, py + slope * L,
      { x0: W * 0.04, x1: W * 0.96, yT: H * 0.40, yB: H * 0.96 });
    if (seg && rev > 0.4) {
      inkPts(seg, { color: C.verm, width: Math.max(1.6, 1.9 * fx()), jitter: 0.2, seed: 432, alpha: a });
    }
    dsDot(px, py, Math.max(2.6, 3 * fx()), C.verm, a);
  }

  function ds5Draw(a) {
    var step = S.ds5Step | 0;
    if (step === 0) ds5RecapDraw(a, S.ds5P || 0);
    else ds5CloseDraw(a, S.ds5P || 0);
  }

  /* ================================================================== */
  /* 本描画（単元キー diff_std のフレーム）                                */
  /* ================================================================== */
  function dsDrawFrame() {
    /* 描くのは「いま表示しているステップのシーン」だけ。
       シーン切替はテンプレート側のクロスフェードが受け持つ */
    var st = STEPS[idx];
    var sc = st ? st.scene : 0;
    if (sc === 1) {
      if (S.ds1A > 0.01) ds1Draw(S.ds1A);
    } else if (sc === 2) {
      ds2Draw(S.s3A, S.s5A);
    } else if (sc === 3) {
      if (S.s4A > 0.01) ds3Draw(S.s4A);
    } else if (sc === 4) {
      if (S.s5A > 0.01) ds4Draw(S.s5A);
    } else if (sc === 5) {
      if (S.ds5A > 0.01) ds5Draw(S.ds5A);
    }
  }

  /* ================================================================== */
  /* 体験（スライダー）                                                   */
  /* ================================================================== */
  function dsReadoutG() {
    var g = S.s3G;
    var txt = '重力 ' + g.toFixed(1) + ' ／ 最高 ' + s3Peak(g).toFixed(2) +
      ' m ／ 滞空 ' + s3Air(g).toFixed(2) + ' 秒';
    if (readoutEl && readoutEl.textContent !== txt) readoutEl.textContent = txt;
    if (gValue && gValue.textContent !== g.toFixed(1)) gValue.textContent = g.toFixed(1);
    if (readoutEl && readoutEl.style) readoutEl.style.color = '';
  }

  function dsReadoutP() {
    var x = S.s4X;
    var m = Math.round(s4Slope(x));
    var txt = '値段 ' + Math.round(x) + ' 円 ／ 利益 ' + Math.round(s4Profit(x)) +
      ' 円 ／ 傾き ' + (m > 0 ? '+' : '') + m;
    if (readoutEl && readoutEl.textContent !== txt) readoutEl.textContent = txt;
    if (nValue && nValue.textContent !== String(Math.round(x))) {
      nValue.textContent = String(Math.round(x));
    }
    if (readoutEl && readoutEl.style) {
      readoutEl.style.color = (Math.abs(x - S4_TOP_X) <= 1) ? C.verm : '';
    }
  }

  var DS_PROMPTS = {
    ds_g: {
      title: '重力を変えてみよう',
      hint: '重力を小さくすると高く長く、大きくすると低く短く跳びます。高さのグラフと速さのグラフが同時に変わるのを見てみましょう。',
      slider: {
        box: stageGravity, range: gRange, labelEl: gLabel, labelText: '重力（下向き）',
        min: S3_G_MIN, max: S3_G_MAX, step: 0.1,
        get: function () { return S.s3G; },
        set: function (v) { S.s3G = clamp(v, S3_G_MIN, S3_G_MAX); },
        format: function (v) { return v.toFixed(1); },
        valueText: function () {
          return '重力 ' + S.s3G.toFixed(1) + '、最高 ' + s3Peak(S.s3G).toFixed(2) +
            'メートル、滞空 ' + s3Air(S.s3G).toFixed(2) + '秒';
        }
      },
      onShow: function () { if (gValue) gValue.textContent = S.s3G.toFixed(1); },
      readout: function () { dsReadoutG(); }
    },
    ds_p: {
      title: '値段を動かしてみよう',
      hint: 'スライダー（または ← → キー）で値段を動かすと、山の上の点と接線が動きます。接線が水平（傾き 0）になる場所が、一番もうかる値段です。',
      slider: {
        box: stageSlider, range: nRange, labelEl: nLabel, labelText: '値段（円）',
        min: S4_X_MIN, max: S4_X_MAX, step: 1,
        get: function () { return S.s4X; },
        set: function (v) {
          S.s4X = clamp(Math.round(v), S4_X_MIN, S4_X_MAX);
          S.s4Here = (Math.abs(S.s4X - S4_TOP_X) <= 1) ? 1 : 0;
          S.s4Tan = 1; S.s4Info = 1; S.s4Apex = 1; S.s4Curve = 1; S.s4Ends = 1;
        },
        format: function (v) { return String(Math.round(v)); },
        valueText: function () {
          return '値段 ' + Math.round(S.s4X) + '円、利益 ' + Math.round(s4Profit(S.s4X)) +
            '円、傾き ' + Math.round(s4Slope(S.s4X));
        }
      },
      onShow: function () { if (nValue) nValue.textContent = String(Math.round(S.s4X)); },
      readout: function () { dsReadoutP(); }
    }
  };

  /* ================================================================== */
  /* 14ステップ（DESIGN.md §4 の id / scene / dur / speech をそのまま）    */
  /* ================================================================== */
  var STEPS_DIFF_STD = [
    /* ---- Scene 1：微分ってざっくり何？ ---- */
    {
      id: 'ds1-def', unit: 'diff_std', scene: 1, dur: 9500, voiceAt: 0.25,
      speech: '微分は、ざっくり言うと「その瞬間の変化の勢い」を知るための道具です。グラフで見ると、曲線にそっと触れる線、接線の傾きを表しています。',
      enter: function () { ds1Enter(0); },
      tick: function (p, ms) { ds1Tick(0, ms); }
    },
    {
      id: 'ds1-speed', unit: 'diff_std', scene: 1, dur: 9500, voiceAt: 0.25,
      speech: 'たとえば時間と距離のグラフなら、その瞬間の距離の変化の勢い、つまり「今のスピード」になります。坂が急なら速く、平らなら止まっていることが一目で分かります。',
      enter: function () { ds1Enter(1); },
      tick: function (p, ms) { ds1Tick(1, ms); }
    },
    {
      id: 'ds1-bridge', unit: 'diff_std', scene: 1, dur: 7500, voiceAt: 0.25,
      speech: '計算の仕方を詳しく知らなくても大丈夫。「グラフの傾きイコール今の変化の勢い」とだけ知っていれば、微分が世の中でどう役立つかが見えてきます。',
      enter: function () { ds1Enter(2); },
      tick: function (p, ms) { ds1Tick(2, ms); }
    },
    /* ---- Scene 2：ゲームとロケットの「動き」を操る ---- */
    {
      id: 'ds2-jump', unit: 'diff_std', scene: 2, dur: 8500, voiceAt: 0.25,
      speech: 'ゲームのキャラがジャンプするとき、高さのグラフの傾きが「上下のスピード」です。上るときはプラス、てっぺんでゼロ、落ちるときはマイナスに変わります。',
      enter: function () { ds2Enter(0); },
      tick: function (p, ms) { ds2Tick(0, ms); }
    },
    {
      id: 'ds2-gravity', unit: 'diff_std', scene: 2, dur: 8500, voiceAt: 0.25,
      speech: 'プログラムは、この「変化の勢い」を重力で少しずつ減らしながら次の高さを計算しています。だから自然な放物線に見えるんです。',
      enter: function () { ds2Enter(1); },
      tick: function (p, ms) { ds2Tick(1, ms); }
    },
    {
      id: 'ds2-play', unit: 'diff_std', scene: 2, dur: 6000, voiceAt: 0.25,
      interactive: true, interactiveKind: 'ds_g',
      speech: '重力を変えて、ジャンプの形とスピードの変化がどう連動するか試してみましょう。',
      enter: function () { ds2Enter(2); },
      tick: function (p, ms) { ds2Tick(2, ms); }
    },
    {
      id: 'ds2-rocket', unit: 'diff_std', scene: 2, dur: 11500, voiceAt: 0.25,
      speech: 'ロケットの姿勢制御も同じです。風で傾いたとき、今の角度だけを見て噴射すると、勢いが余って反対側へ倒れすぎてしまいます。そこで「どれくらい勢いよく倒れつつあるか」という変化の勢いも読んで早めにブレーキをかけるから、ピタッと立て直せるんです。',
      enter: function () { ds2Enter(3); },
      tick: function (p, ms) { ds2Tick(3, ms); }
    },
    /* ---- Scene 3：いちばん得する「てっぺん」を探す ---- */
    {
      id: 'ds3-hill', unit: 'diff_std', scene: 3, dur: 9000, voiceAt: 0.25,
      speech: '商品の値段を決めるとき、安すぎると儲けが少なく、高すぎると売れません。値段と利益をグラフにすると、山のような形になります。',
      enter: function () { ds3Enter(0); },
      tick: function (p, ms) { ds3Tick(0, ms); }
    },
    {
      id: 'ds3-zero', unit: 'diff_std', scene: 3, dur: 8500, voiceAt: 0.25,
      speech: '利益が一番高い山のてっぺんでは、接線がぴったり水平、つまり傾きがゼロになります。「変化の勢いがゼロの場所」を探せば、一番得する答えが見つかるんです。',
      enter: function () { ds3Enter(1); },
      tick: function (p, ms) { ds3Tick(1, ms); }
    },
    {
      id: 'ds3-play', unit: 'diff_std', scene: 3, dur: 6000, voiceAt: 0.25,
      interactive: true, interactiveKind: 'ds_p',
      speech: '値段を動かして、接線が水平になり利益が最大になる場所を探してみましょう。',
      enter: function () { ds3Enter(2); },
      tick: function (p, ms) { ds3Tick(2, ms); }
    },
    /* ---- Scene 4：AIが間違いを減らして賢くなる ---- */
    {
      id: 'ds4-fog', unit: 'diff_std', scene: 4, dur: 10500, voiceAt: 0.25,
      speech: '画像を見分けるようなAIには何億もの設定ツマミがあり、ツマミを動かすと「答えの間違いの大きさ」が変わります。本当は間違いが一番小さい谷底を探したいのですが、ツマミが多すぎて全体の地形が霧で見えません。',
      enter: function () { ds4Enter(0); },
      tick: function (p, ms) { ds4Tick(0, ms); }
    },
    {
      id: 'ds4-down', unit: 'diff_std', scene: 4, dur: 10000, voiceAt: 0.25,
      speech: 'そこでAIは、霧の中で山を下るように「足元の傾き」だけを頼りに、間違いが減る向きへ一歩ずつ下りていきます。傾きを読むことが、AIが賢くなる仕組みそのものなんです。',
      enter: function () { ds4Enter(1); },
      tick: function (p, ms) { ds4Tick(1, ms); }
    },
    /* ---- Scene 5：まとめ：変化の勢いを読むレンズ ---- */
    {
      id: 'ds5-recap', unit: 'diff_std', scene: 5, dur: 9500, voiceAt: 0.25,
      speech: '動きを操ることも、一番得する場所を探すことも、AIが賢くなることも。すべて「その瞬間の変化の勢い、つまり傾き」を知る微分の力でした。',
      enter: function () { ds5Enter(0); },
      tick: function (p, ms) { ds5Tick(0, ms); }
    },
    {
      id: 'ds5-close', unit: 'diff_std', scene: 5, dur: 8000, voiceAt: 0.25,
      speech: '詳しい計算の仕方はこれから学べば大丈夫。微分は、変わり続ける世界を読み解くための強力なレンズです。',
      enter: function () { ds5Enter(1); },
      tick: function (p, ms) { ds5Tick(1, ms); }
    }
  ];

  /* ================================================================== */
  /* 登録                                                                */
  /* ================================================================== */
  registerExternalUnit({
    key: 'diff_std',
    order: 1,
    hiddenCard: true,
    title: '微分 — その瞬間の「変化の勢い」を知る道具',
    short: '微分',
    total: 5,
    sceneTitles: {
      1: '微分ってざっくり何？',
      2: 'ゲームとロケットの「動き」を操る',
      3: 'いちばん得する「てっぺん」を探す',
      4: 'AIが間違いを減らして賢くなる',
      5: 'まとめ：変化の勢いを読むレンズ'
    },
    endTitle: 'グラフの傾きから、変化の勢いが読める',
    endText: '動きを操ることも、一番得する場所を探すことも、AIが賢くなることも。すべて「その瞬間の変化の勢い＝傾き」を知る微分の力でした。',
    canvasLabel: '紙に描いた手描き風のアニメーション。車と時間距離のグラフ、33秒の点Pと接線、スピードメーター、山谷の3つの傾き、ジャンプと速さのグラフ、ロケットの姿勢、値段と利益の山、霧の谷を下るAI、まとめの曲線と3枚のカードを5つのシーンで表示します。',
    exGlyph: s6ExGlyph,
    steps: STEPS_DIFF_STD,
    audioMs: STD_AUDIO_MS,
    prompts: DS_PROMPTS,
    draw: function () { dsDrawFrame(); },
    resetState: function () { dsResetAll(); },
    resetStep: function (st) { dsResetStep(st); },
    alphas: [
      ['ds1A', 'ds1AT'], ['ds1HeadA', 'ds1HeadAT'], ['ds1BrA', 'ds1BrAT'],
      ['ds5A', 'ds5AT']
    ]
  });
}());
