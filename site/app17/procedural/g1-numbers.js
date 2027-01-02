/* ============================================================================
 * 漢字の成り立ち（app17）小 1 プロシージャル造形：数・位置（g1-numbers.js）
 * ----------------------------------------------------------------------------
 * 登録担当（数・位置 20 字）:
 *   一, 二, 三, 四, 五, 六, 七, 八, 九, 十,
 *   百, 千, 円, 年, 上, 下, 中, 左, 右, 先
 * ブラウザ（window.App17Procedural）および Node（require('./rig-core.js')）両対応
 * ============================================================================ */
(function (root) {
  'use strict';

  var P = (typeof module !== 'undefined' && module.exports)
    ? require('./rig-core.js')
    : (root && root.App17Procedural);
  if (!P) return;

  var PAL = P.PALETTE;
  var geom = P.geom;
  var rigs = P.rigs;
  var createBuilder = P.createBuilder;

  var lerp = geom.lerp;
  var clamp = geom.clamp;
  var round2 = geom.round2;
  var sampleOpenSpline = geom.sampleOpenSpline;
  var sampleClosedSpline = geom.sampleClosedSpline;
  var ribbonFromSpine = geom.ribbonFromSpine;
  var organicBlob = geom.organicBlob;
  var circlePolygon = geom.circlePolygon;
  var ellipsePolygon = geom.ellipsePolygon;
  var roundedRectPolygon = geom.roundedRectPolygon;
  var arcBandPolygon = geom.arcBandPolygon;
  var leafPolygon = geom.leafPolygon;

  /* ==========================================================================
   * 共通ローカルリグ群（IIFE 内閉じ・registerPart 不使用）
   * ========================================================================== */

  /**
   * 削り出し木製・竹製・朱塗り算木リグ（水平・垂直・斜め・わずかな弧に対応）
   * 本体木肌＋下面陰影＋上面ハイライト＋木目筋＋両端の面取り線を多層構築する。
   */
  function addCountingRod(b, opts) {
    opts = opts || {};
    var pfx = opts.idPrefix || 'rod_';
    var x0 = opts.x0;
    var y0 = opts.y0;
    var x1 = opts.x1;
    var y1 = opts.y1;
    var r = opts.radius !== undefined ? opts.radius : 8.2;
    var bow = opts.bow !== undefined ? opts.bow : 0;
    var z0 = opts.zBase !== undefined ? opts.zBase : 0.20;
    var zSpan = opts.zSpan !== undefined ? opts.zSpan : 0.65;
    var seed = opts.seed || 101;
    var tone = opts.tone || 'wood';
    var strokeW = opts.strokeWidth !== undefined ? opts.strokeWidth : 2.2;
    var cap = opts.cap || 'round';
    var showShadowGlow = opts.shadowGlow !== false;
    function zAt(f) { return round2(clamp(z0 + zSpan * f, 0, 1)); }

    var dx = x1 - x0;
    var dy = y1 - y0;
    var len = Math.hypot(dx, dy) || 1;
    var tx = dx / len;
    var ty = dy / len;
    var ang = Math.atan2(dy, dx);
    /* 光源（左上）に対して「上/左」側をハイライト方向、「下/右」側を陰影方向にする */
    var nx = -ty;
    var ny = tx;
    if (nx + ny > 0) {
      nx = -nx;
      ny = -ny;
    }

    var palette = {
      wood: {
        fill: PAL.woodLight,
        fill2: PAL.woodDark,
        hi: PAL.woodHi,
        shade: PAL.woodDark,
        grain: PAL.woodDark,
        edge: PAL.woodHi,
        material: 'wood'
      },
      darkWood: {
        fill: PAL.woodMid,
        fill2: PAL.woodDark,
        hi: PAL.woodLight,
        shade: PAL.earthDark,
        grain: PAL.earthDark,
        edge: PAL.woodHi,
        material: 'wood'
      },
      bamboo: {
        fill: PAL.bambooLight,
        fill2: PAL.bambooDark,
        hi: PAL.leafFresh,
        shade: PAL.bambooDark,
        grain: PAL.bambooDark,
        edge: PAL.leafFresh,
        material: 'foliage'
      },
      vermilion: {
        fill: PAL.vermilion,
        fill2: PAL.vermilion2,
        hi: PAL.sunPeach,
        shade: PAL.vermilion2,
        grain: PAL.vermilion2,
        edge: PAL.goldHi,
        material: 'wood'
      },
      bronze: {
        fill: PAL.gold,
        fill2: PAL.gold2,
        hi: PAL.goldHi,
        shade: PAL.woodDark,
        grain: PAL.woodDark,
        edge: PAL.goldCore,
        material: 'gold'
      }
    }[tone] || {
      fill: PAL.woodLight,
      fill2: PAL.woodDark,
      hi: PAL.woodHi,
      shade: PAL.woodDark,
      grain: PAL.woodDark,
      edge: PAL.woodHi,
      material: 'wood'
    };

    /* 5 点の有機的骨格（両端をほんの少し引き締め、中央にわずかなたわみ） */
    function ptAt(t, offN) {
      var bx = lerp(x0, x1, t);
      var by = lerp(y0, y1, t);
      var bOff = Math.sin(Math.PI * t) * bow + (offN || 0);
      return [bx + nx * bOff, by + ny * bOff];
    }

    var spine = [];
    var fracs = [0.0, 0.22, 0.50, 0.78, 1.0];
    var radii = [r * 0.90, r * 1.01, r * 1.04, r * 1.00, r * 0.90];
    for (var i = 0; i < fracs.length; i++) {
      var p = ptAt(fracs[i], 0);
      spine.push([p[0], p[1], radii[i]]);
    }

    /* 1) 下地の淡い影（glow・BBox 除外） */
    if (showShadowGlow) {
      var shSpine = spine.map(function (sp) {
        return [sp[0] - nx * r * 0.42, sp[1] - ny * r * 0.42, sp[2] * 0.96];
      });
      var shRib = ribbonFromSpine(shSpine, { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: pfx + 'shadow',
        z: zAt(0.02),
        points: shRib.points,
        spine: null,
        fill: PAL.earthShadow,
        fill2: PAL.woodDark,
        opacity: 0.20,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.14,
        maxRadius: clamp(r * 1.1, 4, 18),
        textureAngle: ang,
        inkRole: 'glow'
      });
    }

    /* 2) 本体メイン木肌 */
    var mainRib = ribbonFromSpine(spine, {
      samplesPerSeg: 5,
      capStart: cap,
      capEnd: cap,
      capSteps: 5,
      noiseAmp: 0.028,
      seed: seed
    });
    b.addPolygon({
      id: pfx + 'body',
      z: zAt(0.18),
      points: mainRib.points,
      spine: mainRib.spine,
      fill: palette.fill,
      fill2: palette.fill2,
      stroke: PAL.ink,
      strokeWidth: strokeW,
      material: palette.material,
      inflate: 0.64,
      maxRadius: clamp(r * 1.45, 5, 22),
      textureAngle: ang,
      inkRole: 'main'
    });

    /* 3) 下面（右下側）立体陰影帯 */
    var shadeSpine = [];
    for (var s = 0; s < fracs.length; s++) {
      var tS = lerp(0.08, 0.92, fracs[s]);
      var ps = ptAt(tS, -r * 0.44);
      shadeSpine.push([ps[0], ps[1], Math.max(1.2, r * 0.34)]);
    }
    var shadeRib = ribbonFromSpine(shadeSpine, { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
    b.addPolygon({
      id: pfx + 'shade',
      z: zAt(0.38),
      points: shadeRib.points,
      spine: null,
      fill: palette.shade,
      fill2: palette.shade,
      opacity: 0.38,
      stroke: null,
      strokeWidth: 0,
      material: palette.material,
      inflate: 0.28,
      maxRadius: clamp(r * 0.7, 4, 12),
      textureAngle: ang,
      inkRole: 'detail'
    });

    /* 4) 上面（左上側）ハイライト帯 */
    var hiSpine = [];
    for (var h = 0; h < fracs.length; h++) {
      var tH = lerp(0.07, 0.93, fracs[h]);
      var ph = ptAt(tH, r * 0.38);
      hiSpine.push([ph[0], ph[1], Math.max(1.1, r * 0.28)]);
    }
    var hiRib = ribbonFromSpine(hiSpine, { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
    b.addPolygon({
      id: pfx + 'hi',
      z: zAt(0.52),
      points: hiRib.points,
      spine: null,
      fill: palette.hi,
      fill2: palette.fill,
      opacity: 0.56,
      stroke: null,
      strokeWidth: 0,
      material: palette.material,
      inflate: 0.26,
      maxRadius: clamp(r * 0.65, 4, 11),
      textureAngle: ang,
      inkRole: 'detail'
    });

    /* 5) 木目筋 2 本 */
    var g1 = [
      ptAt(0.10, r * 0.14),
      ptAt(0.46, r * 0.04),
      ptAt(0.86, r * 0.12)
    ];
    b.addPolyline({
      id: pfx + 'grain1',
      z: zAt(0.68),
      points: sampleOpenSpline(g1, 4),
      taper: [0.55, 0.35],
      stroke: palette.grain,
      strokeWidth: clamp(r * 0.15, 0.85, 1.45),
      opacity: 0.62,
      material: palette.material,
      carve: -0.42,
      inkRole: 'detail'
    });

    var g2 = [
      ptAt(0.18, -r * 0.24),
      ptAt(0.56, -r * 0.16),
      ptAt(0.90, -r * 0.26)
    ];
    b.addPolyline({
      id: pfx + 'grain2',
      z: zAt(0.76),
      points: sampleOpenSpline(g2, 4),
      taper: [0.40, 0.65],
      stroke: palette.edge,
      strokeWidth: clamp(r * 0.13, 0.78, 1.25),
      opacity: 0.58,
      material: palette.material,
      carve: 0.30,
      inkRole: 'detail'
    });

    /* 6) 両端の面取り切り口線 */
    var cStart = ptAt(0.055, 0);
    var cEnd = ptAt(0.945, 0);
    var bevelW = r * 0.52;
    b.addPolyline({
      id: pfx + 'bevel_s',
      z: zAt(0.86),
      points: [
        [cStart[0] + nx * bevelW, cStart[1] + ny * bevelW],
        [cStart[0] - nx * bevelW, cStart[1] - ny * bevelW]
      ],
      taper: [0.75, 0.75],
      stroke: PAL.inkSoft,
      strokeWidth: clamp(r * 0.14, 0.85, 1.35),
      opacity: 0.62,
      material: palette.material,
      carve: -0.35,
      inkRole: 'detail'
    });
    b.addPolyline({
      id: pfx + 'bevel_e',
      z: zAt(0.92),
      points: [
        [cEnd[0] + nx * bevelW, cEnd[1] + ny * bevelW],
        [cEnd[0] - nx * bevelW, cEnd[1] - ny * bevelW]
      ],
      taper: [0.75, 0.75],
      stroke: PAL.inkSoft,
      strokeWidth: clamp(r * 0.14, 0.85, 1.35),
      opacity: 0.62,
      material: palette.material,
      carve: -0.35,
      inkRole: 'detail'
    });
  }

  /**
   * 3 本指の手（鏡像対応）リグ（左: 𠂇 / 右: 又 用）
   * 甲骨文の三叉の手骨格に合わせ、前腕・袖口・掌・3 本の指・爪先・掌線を多層描写する。
   */
  function addThreeFingerHand(b, opts) {
    opts = opts || {};
    var mirror = Boolean(opts.mirror);
    var cx = opts.cx !== undefined ? opts.cx : 100;
    var yTop = opts.yTop !== undefined ? opts.yTop : 24;
    var yBot = opts.yBot !== undefined ? opts.yBot : 175;
    var pfx = opts.idPrefix || (mirror ? 'rhand_' : 'lhand_');

    /* 基準空間（x: 72..126, y: 24..175）を左右鏡像・上下フィット変換する */
    function mx(x) {
      var rel = x - 100;
      return cx + (mirror ? -rel : rel);
    }
    function my(y) {
      return lerp(yTop, yBot, (y - 24) / (175 - 24));
    }
    function mapSpine(arr) {
      return arr.map(function (pt) {
        return [mx(pt[0]), my(pt[1]), pt[2]];
      });
    }
    function mapPts(arr) {
      return arr.map(function (pt) {
        return [mx(pt[0]), my(pt[1])];
      });
    }

    /* 1) 下地のやわらかな影（glow） */
    b.addPolygon({
      id: pfx + 'shadow',
      z: 0.04,
      points: ellipsePolygon(mx(96), my(168), 16, 6.5, 0, 24),
      fill: PAL.earthShadow,
      fill2: PAL.woodDark,
      opacity: 0.18,
      stroke: null,
      strokeWidth: 0,
      material: 'wood',
      inflate: 0.12,
      maxRadius: 8,
      textureAngle: 0,
      inkRole: 'glow'
    });

    /* 2) 左下（鏡像時は右下）から手首へ伸びる前腕 */
    var armRib = ribbonFromSpine(mapSpine([
      [81.5, 169.5, 6.6],
      [85.5, 146.0, 6.1],
      [90.5, 120.0, 5.7],
      [94.5, 96.5, 6.2]
    ]), { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
    b.addPolygon({
      id: pfx + 'forearm',
      z: 0.18,
      points: armRib.points,
      spine: armRib.spine,
      fill: PAL.skin,
      fill2: PAL.skin2,
      stroke: PAL.ink,
      strokeWidth: 2.15,
      material: 'skin',
      inflate: 0.60,
      maxRadius: 11,
      textureAngle: mirror ? -1.85 : -1.28,
      inkRole: 'main'
    });

    /* 前腕の立体陰影とハイライト */
    var armShade = ribbonFromSpine(mapSpine([
      [85.5, 162.0, 2.3],
      [89.0, 140.0, 2.2],
      [94.0, 114.0, 2.1]
    ]), { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
    b.addPolygon({
      id: pfx + 'arm_shade',
      z: 0.24,
      points: armShade.points,
      spine: null,
      fill: PAL.skin2,
      fill2: PAL.skinCheek,
      opacity: 0.45,
      stroke: null,
      strokeWidth: 0,
      material: 'skin',
      inflate: 0.28,
      maxRadius: 6,
      textureAngle: mirror ? -1.85 : -1.28,
      inkRole: 'detail'
    });

    /* 3) 手首下端を包む古代衣の袖口（下端の引き締め・絵画的実在感） */
    var cuffPts = sampleClosedSpline(mapPts([
      [74.2, 160.5],
      [86.8, 156.5],
      [90.2, 166.5],
      [88.6, 174.2],
      [75.6, 173.8],
      [73.4, 166.5]
    ]), 4);
    b.addPolygon({
      id: pfx + 'cuff',
      z: 0.30,
      points: cuffPts,
      spine: null,
      fill: PAL.cloth,
      fill2: PAL.cloth2,
      stroke: PAL.ink,
      strokeWidth: 1.9,
      material: 'cloth',
      inflate: 0.50,
      maxRadius: 9,
      textureAngle: mirror ? -0.3 : 0.3,
      inkRole: 'detail'
    });
    b.addPolyline({
      id: pfx + 'cuff_trim',
      z: 0.35,
      points: sampleOpenSpline(mapPts([
        [75.2, 161.4],
        [81.4, 159.4],
        [86.8, 158.0]
      ]), 3),
      taper: [0.9, 0.9],
      stroke: PAL.gold,
      strokeWidth: 1.8,
      opacity: 0.92,
      material: 'gold',
      carve: 0.36,
      inkRole: 'detail'
    });

    /* 4) 上部へ開く 3 本の指（自然で温かみのある人間の手：中指・人差し指・やや短くふっくらした親指） */
    /* 指 1（最も高く伸びる中指・骨格の上頂点） */
    var fTop = ribbonFromSpine(mapSpine([
      [93.2, 84.0, 5.4],
      [94.4, 62.0, 4.7],
      [96.6, 42.5, 4.1],
      [98.8, 29.0, 3.6]
    ]), { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
    b.addPolygon({
      id: pfx + 'finger_top',
      z: 0.42,
      points: fTop.points,
      spine: fTop.spine,
      fill: PAL.skin,
      fill2: PAL.skin2,
      stroke: PAL.ink,
      strokeWidth: 2.05,
      material: 'skin',
      inflate: 0.58,
      maxRadius: 9,
      textureAngle: -1.48,
      inkRole: 'main'
    });

    /* 指 2（右斜め上へ開く人差し指） */
    var fMid = ribbonFromSpine(mapSpine([
      [98.2, 87.5, 5.3],
      [105.5, 72.5, 4.5],
      [113.0, 58.0, 3.9],
      [118.4, 48.0, 3.4]
    ]), { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
    b.addPolygon({
      id: pfx + 'finger_mid',
      z: 0.48,
      points: fMid.points,
      spine: fMid.spine,
      fill: PAL.skin,
      fill2: PAL.skin2,
      stroke: PAL.ink,
      strokeWidth: 2.05,
      material: 'skin',
      inflate: 0.58,
      maxRadius: 9,
      textureAngle: mirror ? -2.25 : -0.92,
      inkRole: 'main'
    });

    /* 指 3（付け根がふっくらしてやや短めに横へ開く親指） */
    var fLow = ribbonFromSpine(mapSpine([
      [100.5, 99.0, 6.2],
      [109.5, 92.0, 5.2],
      [117.0, 86.2, 4.4],
      [121.6, 82.0, 3.8]
    ]), { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
    b.addPolygon({
      id: pfx + 'finger_low',
      z: 0.54,
      points: fLow.points,
      spine: fLow.spine,
      fill: PAL.skin,
      fill2: PAL.skin2,
      stroke: PAL.ink,
      strokeWidth: 2.05,
      material: 'skin',
      inflate: 0.60,
      maxRadius: 9,
      textureAngle: mirror ? -2.50 : -0.62,
      inkRole: 'main'
    });

    /* 5) 掌（手のひら・ふっくらした親指球と指の付け根をつなぐ自然な丸み） */
    var palmPts = sampleClosedSpline(mapPts([
      [85.0, 91.0],
      [92.0, 77.5],
      [105.0, 82.0],
      [109.5, 95.5],
      [102.5, 111.5],
      [90.5, 111.0],
      [84.5, 101.5]
    ]), 4);
    b.addPolygon({
      id: pfx + 'palm',
      z: 0.62,
      points: palmPts,
      spine: mapSpine([
        [95.5, 83.0, 8.8],
        [96.0, 101.5, 9.4]
      ]),
      fill: PAL.skin,
      fill2: PAL.skin2,
      stroke: PAL.ink,
      strokeWidth: 2.05,
      material: 'skin',
      inflate: 0.70,
      maxRadius: 13,
      textureAngle: 0.2,
      inkRole: 'main'
    });

    /* 掌のやわらかなハイライトと血色 */
    b.addPolygon({
      id: pfx + 'palm_hi',
      z: 0.68,
      points: ellipsePolygon(mx(93.5), my(93.5), 5.2, 8.4, mirror ? 0.25 : -0.25, 20),
      fill: PAL.skinHi,
      fill2: PAL.skin,
      opacity: 0.52,
      stroke: null,
      strokeWidth: 0,
      material: 'skin',
      inflate: 0.22,
      maxRadius: 6,
      textureAngle: 0,
      inkRole: 'detail'
    });
    b.addPolygon({
      id: pfx + 'palm_cheek',
      z: 0.72,
      points: ellipsePolygon(mx(99.5), my(99.0), 4.8, 5.8, 0, 18),
      fill: PAL.skinCheek,
      fill2: PAL.skin,
      opacity: 0.34,
      stroke: null,
      strokeWidth: 0,
      material: 'skin',
      inflate: 0.18,
      maxRadius: 5,
      textureAngle: 0,
      inkRole: 'detail'
    });

    /* 6) 爪先ハイライト 3 つ */
    var nails = [
      [98.8, 28.6],
      [118.4, 47.8],
      [121.5, 81.8]
    ];
    for (var ni = 0; ni < nails.length; ni++) {
      b.addPolygon({
        id: pfx + 'nail_' + ni,
        z: 0.78 + ni * 0.02,
        points: ellipsePolygon(mx(nails[ni][0]), my(nails[ni][1]), 1.8, 2.3, mirror ? 0.35 : -0.35, 16),
        fill: PAL.skinHi,
        fill2: PAL.paper,
        opacity: 0.78,
        stroke: PAL.inkSoft,
        strokeWidth: 0.75,
        material: 'skin',
        inflate: 0.20,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });
    }

    /* 7) 掌線・手首しわ線・関節線 */
    b.addPolyline({
      id: pfx + 'palm_line',
      z: 0.88,
      points: sampleOpenSpline(mapPts([
        [91.0, 91.5],
        [96.5, 93.2],
        [102.0, 90.0]
      ]), 3),
      taper: [0.65, 0.45],
      stroke: PAL.woodMid,
      strokeWidth: 1.05,
      opacity: 0.56,
      material: 'skin',
      carve: -0.32,
      inkRole: 'detail'
    });
    b.addPolyline({
      id: pfx + 'wrist_line',
      z: 0.92,
      points: sampleOpenSpline(mapPts([
        [89.5, 108.5],
        [94.2, 109.8],
        [98.6, 107.8]
      ]), 3),
      taper: [0.7, 0.5],
      stroke: PAL.woodMid,
      strokeWidth: 1.0,
      opacity: 0.52,
      material: 'skin',
      carve: -0.30,
      inkRole: 'detail'
    });
  }

  /**
   * 卵形の白いどんぐりの実リグ（百 の下半分「白」用）
   */
  function addWhiteAcorn(b, opts) {
    opts = opts || {};
    var cx = opts.cx !== undefined ? opts.cx : 100;
    var topY = opts.topY !== undefined ? opts.topY : 48;
    var botY = opts.botY !== undefined ? opts.botY : 174;
    var rx = opts.rx !== undefined ? opts.rx : 37;
    var pfx = opts.idPrefix || 'acorn_';
    var h = botY - topY;
    var cy = (topY + botY) * 0.5;

    /* 1) 下地影（glow） */
    b.addPolygon({
      id: pfx + 'shadow',
      z: 0.04,
      points: ellipsePolygon(cx, botY - 2, rx * 0.78, 7.5, 0, 24),
      fill: PAL.earthShadow,
      fill2: PAL.woodDark,
      opacity: 0.22,
      stroke: null,
      strokeWidth: 0,
      material: 'wood',
      inflate: 0.14,
      maxRadius: 10,
      textureAngle: 0,
      inkRole: 'glow'
    });

    /* 2) 上端の小さな尖り・へた */
    var tipRib = ribbonFromSpine([
      [cx, topY + 6.5, 3.8],
      [cx, topY + 1.8, 1.9]
    ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.2 });
    b.addPolygon({
      id: pfx + 'tip',
      z: 0.24,
      points: tipRib.points,
      spine: tipRib.spine,
      fill: PAL.woodMid,
      fill2: PAL.woodDark,
      stroke: PAL.ink,
      strokeWidth: 1.7,
      material: 'wood',
      inflate: 0.42,
      maxRadius: 6,
      textureAngle: -1.57,
      inkRole: 'detail'
    });

    /* 3) 白いどんぐりの卵形本体（上がわずかに尖り下がふっくら） */
    var bodyPts = sampleClosedSpline([
      [cx, topY + 3.5],
      [cx + rx * 0.52, topY + h * 0.16],
      [cx + rx * 0.94, topY + h * 0.44],
      [cx + rx * 0.98, topY + h * 0.70],
      [cx + rx * 0.66, topY + h * 0.92],
      [cx, botY],
      [cx - rx * 0.66, topY + h * 0.92],
      [cx - rx * 0.98, topY + h * 0.70],
      [cx - rx * 0.94, topY + h * 0.44],
      [cx - rx * 0.52, topY + h * 0.16]
    ], 5);
    b.addPolygon({
      id: pfx + 'body',
      z: 0.34,
      points: bodyPts,
      spine: [
        [cx, topY + h * 0.18, rx * 0.42],
        [cx, cy + h * 0.08, rx * 0.85],
        [cx, botY - h * 0.14, rx * 0.60]
      ],
      fill: PAL.paper,
      fill2: PAL.shellMid,
      stroke: PAL.ink,
      strokeWidth: 2.35,
      material: 'feather',
      inflate: 0.76,
      maxRadius: 22,
      textureAngle: 1.57,
      inkRole: 'main'
    });

    /* 4) 右下の立体陰影三日月 */
    var shadePts = sampleClosedSpline([
      [cx + rx * 0.54, topY + h * 0.25],
      [cx + rx * 0.89, topY + h * 0.50],
      [cx + rx * 0.88, topY + h * 0.75],
      [cx + rx * 0.46, topY + h * 0.93],
      [cx - rx * 0.18, topY + h * 0.96],
      [cx + rx * 0.26, topY + h * 0.84],
      [cx + rx * 0.58, topY + h * 0.64],
      [cx + rx * 0.62, topY + h * 0.42]
    ], 4);
    b.addPolygon({
      id: pfx + 'shade',
      z: 0.44,
      points: shadePts,
      spine: null,
      fill: PAL.shellMid,
      fill2: PAL.shellDark,
      opacity: 0.42,
      stroke: null,
      strokeWidth: 0,
      material: 'feather',
      inflate: 0.28,
      maxRadius: 12,
      textureAngle: 1.2,
      inkRole: 'detail'
    });

    /* 5) 左上のやわらかな光沢ハイライト */
    b.addPolygon({
      id: pfx + 'gloss',
      z: 0.52,
      points: ellipsePolygon(cx - rx * 0.34, topY + h * 0.36, rx * 0.24, h * 0.18, 0.26, 22),
      fill: PAL.white,
      fill2: PAL.paper,
      opacity: 0.72,
      stroke: null,
      strokeWidth: 0,
      material: 'feather',
      inflate: 0.22,
      maxRadius: 9,
      textureAngle: 0.26,
      inkRole: 'detail'
    });

    /* 6) どんぐり殻の境目横帯（古文字「白」の中横線に呼応） */
    var bandY = topY + h * 0.56;
    var bandRib = ribbonFromSpine([
      [cx - rx * 0.88, bandY - 2.0, 2.8],
      [cx, bandY + 4.0, 3.2],
      [cx + rx * 0.88, bandY - 2.0, 2.8]
    ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
    b.addPolygon({
      id: pfx + 'mid_band',
      z: 0.60,
      points: bandRib.points,
      spine: bandRib.spine,
      fill: PAL.clothTrim,
      fill2: PAL.shellMid,
      opacity: 0.85,
      stroke: PAL.inkSoft,
      strokeWidth: 1.35,
      material: 'wood',
      inflate: 0.36,
      maxRadius: 7,
      textureAngle: 0.05,
      inkRole: 'main'
    });

    /* 7) 殻の繊細な縦筋 2 本 */
    b.addPolyline({
      id: pfx + 'rib_l',
      z: 0.68,
      points: sampleOpenSpline([
        [cx - rx * 0.24, topY + h * 0.20],
        [cx - rx * 0.42, topY + h * 0.50],
        [cx - rx * 0.32, topY + h * 0.82]
      ], 4),
      taper: [0.45, 0.35],
      stroke: PAL.shellDark,
      strokeWidth: 0.95,
      opacity: 0.46,
      material: 'wood',
      carve: -0.28,
      inkRole: 'detail'
    });
    b.addPolyline({
      id: pfx + 'rib_r',
      z: 0.72,
      points: sampleOpenSpline([
        [cx + rx * 0.22, topY + h * 0.22],
        [cx + rx * 0.36, topY + h * 0.52],
        [cx + rx * 0.26, topY + h * 0.82]
      ], 4),
      taper: [0.45, 0.35],
      stroke: PAL.shellDark,
      strokeWidth: 0.95,
      opacity: 0.44,
      material: 'wood',
      carve: -0.28,
      inkRole: 'detail'
    });
  }

  /**
   * 歩み出す・担ぐコンパクト側面人物リグ（年・先 用）
   * スリムな縦長枠（幅 36〜48px）に収めつつ、頭・髷・衣・帯・腕・両脚を丁寧に描写する。
   */
  function addCompactPerson(b, opts) {
    opts = opts || {};
    var pfx = opts.idPrefix || 'per_';
    var cx = opts.cx !== undefined ? opts.cx : 100;
    var topY = opts.topY !== undefined ? opts.topY : 96;
    var footY = opts.footY !== undefined ? opts.footY : 175;
    var h = footY - topY;
    var sc = h / 82;
    var pose = opts.pose || 'walk'; /* 'carry' | 'walk' */
    var z0 = opts.zBase !== undefined ? opts.zBase : 0.30;
    var zSpan = opts.zSpan !== undefined ? opts.zSpan : 0.65;
    function zAt(f) { return round2(clamp(z0 + zSpan * f, 0, 1)); }

    var headR = 8.4 * sc;
    var headCx = cx - 0.5 * sc;
    var headCy = topY + headR + 1.0 * sc;
    var shoulderY = headCy + headR + 3.2 * sc;
    var waistY = topY + h * 0.56;
    var hemY = topY + h * 0.76;

    /* 足元影（glow） */
    b.addPolygon({
      id: pfx + 'shadow',
      z: zAt(0.02),
      points: ellipsePolygon(cx, footY - 1.2, 13 * sc, 3.6 * sc, 0, 20),
      fill: PAL.earthShadow,
      fill2: PAL.woodDark,
      opacity: 0.22,
      stroke: null,
      strokeWidth: 0,
      material: 'wood',
      inflate: 0.12,
      maxRadius: 6,
      textureAngle: 0,
      inkRole: 'glow'
    });

    /* 奥の脚 */
    var backFootX = pose === 'walk' ? cx + 8.5 * sc : cx + 4.8 * sc;
    var backLeg = ribbonFromSpine([
      [cx + 1.8 * sc, hemY - 5 * sc, 3.4 * sc],
      [lerp(cx + 2.0 * sc, backFootX, 0.55), lerp(hemY, footY, 0.52), 2.9 * sc],
      [backFootX, footY - 2.6 * sc, 2.5 * sc]
    ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
    b.addPolygon({
      id: pfx + 'leg_back',
      z: zAt(0.14),
      points: backLeg.points,
      spine: backLeg.spine,
      fill: PAL.clothDark,
      fill2: PAL.hair2,
      stroke: PAL.ink,
      strokeWidth: clamp(1.7 * sc, 1.3, 2.1),
      material: 'cloth',
      inflate: 0.44,
      maxRadius: 6,
      textureAngle: 1.45,
      inkRole: 'main'
    });

    /* 手前の脚 */
    var frontFootX = pose === 'walk' ? cx - 9.2 * sc : cx - 4.2 * sc;
    var frontLeg = ribbonFromSpine([
      [cx - 1.2 * sc, hemY - 6 * sc, 3.7 * sc],
      [lerp(cx - 1.6 * sc, frontFootX, 0.52), lerp(hemY, footY, 0.50), 3.1 * sc],
      [frontFootX, footY - 2.6 * sc, 2.6 * sc]
    ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
    b.addPolygon({
      id: pfx + 'leg_front',
      z: zAt(0.22),
      points: frontLeg.points,
      spine: frontLeg.spine,
      fill: PAL.cloth2,
      fill2: PAL.clothDark,
      stroke: PAL.ink,
      strokeWidth: clamp(1.85 * sc, 1.4, 2.2),
      material: 'cloth',
      inflate: 0.48,
      maxRadius: 7,
      textureAngle: 1.68,
      inkRole: 'main'
    });

    /* 胴体の衣 */
    var robePts = sampleClosedSpline([
      [cx - 5.2 * sc, shoulderY - 1.2 * sc],
      [cx + 6.2 * sc, shoulderY + 0.8 * sc],
      [cx + 11.0 * sc, lerp(shoulderY, waistY, 0.62)],
      [cx + 9.2 * sc, waistY + 6.5 * sc],
      [cx + 6.8 * sc, hemY + 1.5 * sc],
      [cx - 7.8 * sc, hemY + 1.2 * sc],
      [cx - 7.4 * sc, waistY + 3.5 * sc],
      [cx - 6.8 * sc, lerp(shoulderY, waistY, 0.42)]
    ], 4);
    b.addPolygon({
      id: pfx + 'robe',
      z: zAt(0.36),
      points: robePts,
      spine: [
        [cx + 1.0 * sc, shoulderY + 2 * sc, 5.2 * sc],
        [cx + 1.2 * sc, waistY + 3 * sc, 6.2 * sc],
        [cx - 0.5 * sc, hemY - 2 * sc, 5.4 * sc]
      ],
      fill: opts.clothFill || PAL.cloth,
      fill2: opts.clothFill2 || PAL.cloth2,
      stroke: PAL.ink,
      strokeWidth: clamp(1.95 * sc, 1.5, 2.3),
      material: 'cloth',
      inflate: 0.62,
      maxRadius: 10,
      textureAngle: 1.55,
      inkRole: 'main'
    });

    /* 帯 */
    var sash = ribbonFromSpine([
      [cx - 7.4 * sc, waistY + 1.2 * sc, 2.1 * sc],
      [cx + 1.4 * sc, waistY + 2.4 * sc, 2.2 * sc],
      [cx + 9.2 * sc, waistY + 0.6 * sc, 2.0 * sc]
    ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
    b.addPolygon({
      id: pfx + 'sash',
      z: zAt(0.46),
      points: sash.points,
      spine: null,
      fill: PAL.gold,
      fill2: PAL.gold2,
      stroke: PAL.ink,
      strokeWidth: clamp(1.25 * sc, 1.0, 1.6),
      material: 'gold',
      inflate: 0.36,
      maxRadius: 5,
      textureAngle: 0.05,
      inkRole: 'detail'
    });

    /* 結い髪（髷） */
    b.addPolygon({
      id: pfx + 'bun',
      z: zAt(0.54),
      points: ellipsePolygon(headCx + headR * 0.78, headCy - headR * 0.45, headR * 0.42, headR * 0.38, -0.3, 18),
      fill: PAL.hair,
      fill2: PAL.hair2,
      stroke: PAL.ink,
      strokeWidth: clamp(1.5 * sc, 1.2, 1.9),
      material: 'hair',
      inflate: 0.50,
      maxRadius: 6,
      textureAngle: -0.4,
      inkRole: 'detail'
    });

    /* 横顔 */
    b.addPolygon({
      id: pfx + 'head',
      z: zAt(0.62),
      points: circlePolygon(headCx, headCy, headR, 24),
      spine: [
        [headCx, headCy - headR * 0.4, headR * 0.55],
        [headCx, headCy + headR * 0.4, headR * 0.52]
      ],
      fill: PAL.skin,
      fill2: PAL.skin2,
      stroke: PAL.ink,
      strokeWidth: clamp(1.8 * sc, 1.4, 2.2),
      material: 'skin',
      inflate: 0.66,
      maxRadius: 9,
      textureAngle: 1.57,
      inkRole: 'main'
    });

    /* 髪冠 */
    var capPts = sampleClosedSpline([
      [headCx - headR * 0.58, headCy - headR * 0.42],
      [headCx - headR * 0.12, headCy - headR * 1.04],
      [headCx + headR * 0.74, headCy - headR * 0.80],
      [headCx + headR * 1.00, headCy + headR * 0.08],
      [headCx + headR * 0.56, headCy + headR * 0.64],
      [headCx + headR * 0.14, headCy + headR * 0.02]
    ], 4);
    b.addPolygon({
      id: pfx + 'hair',
      z: zAt(0.70),
      points: capPts,
      spine: null,
      fill: PAL.hair,
      fill2: PAL.hair2,
      stroke: PAL.ink,
      strokeWidth: clamp(1.5 * sc, 1.2, 1.9),
      material: 'hair',
      inflate: 0.50,
      maxRadius: 7,
      textureAngle: -0.5,
      inkRole: 'detail'
    });

    /* 目元 */
    b.addPolyline({
      id: pfx + 'eye',
      z: zAt(0.75),
      points: [
        [headCx - headR * 0.52, headCy - headR * 0.08],
        [headCx - headR * 0.22, headCy - headR * 0.06]
      ],
      taper: [0.7, 0.7],
      stroke: PAL.ink,
      strokeWidth: clamp(1.1 * sc, 0.85, 1.4),
      opacity: 0.9,
      material: 'hair',
      carve: -0.35,
      inkRole: 'detail'
    });

    /* 腕（carry: 上へ掲げて稲束を支える / walk: 前へ勢いよく振る） */
    var armPts = pose === 'carry'
      ? [
          [cx + 1.8 * sc, shoulderY + 4.0 * sc, 3.5 * sc],
          [cx - 8.5 * sc, shoulderY - 1.5 * sc, 3.1 * sc],
          [cx - 4.5 * sc, topY - 4.0 * sc, 2.6 * sc]
        ]
      : [
          [cx + 1.5 * sc, shoulderY + 4.5 * sc, 3.6 * sc],
          [cx - 7.5 * sc, lerp(shoulderY, waistY, 0.55), 3.1 * sc],
          [cx - 14.5 * sc, waistY + 1.0 * sc, 2.5 * sc]
        ];
    var armRib = ribbonFromSpine(armPts, { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
    b.addPolygon({
      id: pfx + 'arm',
      z: zAt(0.84),
      points: armRib.points,
      spine: armRib.spine,
      fill: opts.sleeveFill || PAL.clothLight,
      fill2: opts.clothFill || PAL.cloth,
      stroke: PAL.ink,
      strokeWidth: clamp(1.7 * sc, 1.35, 2.0),
      material: 'cloth',
      inflate: 0.52,
      maxRadius: 7,
      textureAngle: 2.3,
      inkRole: 'main'
    });

    var handEnd = armPts[armPts.length - 1];
    b.addPolygon({
      id: pfx + 'hand',
      z: zAt(0.92),
      points: circlePolygon(handEnd[0], handEnd[1], 2.7 * sc, 16),
      fill: PAL.skin,
      fill2: PAL.skin2,
      stroke: PAL.ink,
      strokeWidth: clamp(1.3 * sc, 1.0, 1.6),
      material: 'skin',
      inflate: 0.44,
      maxRadius: 5,
      textureAngle: 0,
      inkRole: 'detail'
    });
  }

  /* ==========================================================================
   * 1. 一（指事・甲骨文原典）
   * Stage 1 BBox: [20.7..179.2, 91.0..109.0] (158.5x18.0) / 重心 (99.5, 99.5)
   * ========================================================================== */
  P.registerChar('一', {
    meta: {
      grade: 1,
      group: 'numbers',
      kind: 'ideograph',
      stage1Label: '甲骨文',
      officialMemo: '数を数える木の棒（算木）を一本置いた形から「ひとつ」を表す指事文字'
    },
    build: function (opts) {
      var b = createBuilder('ichi_');
      var seed = (opts && opts.seed) || 1101;
      addCountingRod(b, {
        idPrefix: 'rod1_',
        x0: 29,
        y0: 100.2,
        x1: 171,
        y1: 99.8,
        radius: 9.2,
        bow: 1.6,
        tone: 'wood',
        zBase: 0.14,
        zSpan: 0.78,
        seed: seed,
        strokeWidth: 2.3
      });
      /* 木の小さな節のアクセント（手削り算木の温もり） */
      b.addPolygon({
        id: 'knot_mark',
        z: 0.94,
        points: ellipsePolygon(74, 100.4, 5.0, 2.2, 0.08, 18),
        fill: PAL.woodDark,
        fill2: PAL.earthDark,
        opacity: 0.50,
        stroke: PAL.inkSoft,
        strokeWidth: 0.85,
        material: 'wood',
        inflate: 0.24,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });
      return b.shapes;
    }
  });

  /* ==========================================================================
   * 2. 二（指事・甲骨文原典）
   * Stage 1 BBox: [20.0..180.0, 60.2..139.8] (160.0x79.6) / 重心 (97.0, 100.1)
   * ========================================================================== */
  P.registerChar('二', {
    meta: {
      grade: 1,
      group: 'numbers',
      kind: 'ideograph',
      stage1Label: '甲骨文',
      officialMemo: '算木の棒を二本並べた形から「ふたつ」を表す指事文字'
    },
    build: function (opts) {
      var b = createBuilder('ni_');
      var seed = (opts && opts.seed) || 1102;
      /* 上段の算木（やや短めで端正に） */
      addCountingRod(b, {
        idPrefix: 'top_',
        x0: 33,
        y0: 70.0,
        x1: 161,
        y1: 69.5,
        radius: 8.8,
        bow: 1.5,
        tone: 'wood',
        zBase: 0.10,
        zSpan: 0.40,
        seed: seed + 1
      });
      /* 下段の算木（どっしり長め） */
      addCountingRod(b, {
        idPrefix: 'bot_',
        x0: 29,
        y0: 129.8,
        x1: 171,
        y1: 129.2,
        radius: 9.2,
        bow: -1.4,
        tone: 'darkWood',
        zBase: 0.52,
        zSpan: 0.42,
        seed: seed + 13
      });
      return b.shapes;
    }
  });

  /* ==========================================================================
   * 3. 三（指事・甲骨文原典）
   * Stage 1 BBox: [22.0..178.0, 38.3..161.7] (156.0x123.4) / 重心 (97.8, 100.5)
   * ========================================================================== */
  P.registerChar('三', {
    meta: {
      grade: 1,
      group: 'numbers',
      kind: 'ideograph',
      stage1Label: '甲骨文',
      officialMemo: '算木の棒を三本重ねた形から「みっつ」を表す指事文字'
    },
    build: function (opts) {
      var b = createBuilder('san_');
      var seed = (opts && opts.seed) || 1103;
      addCountingRod(b, {
        idPrefix: 'top_',
        x0: 34,
        y0: 48.0,
        x1: 164,
        y1: 47.6,
        radius: 8.4,
        bow: 1.4,
        tone: 'wood',
        zBase: 0.08,
        zSpan: 0.28,
        seed: seed + 1
      });
      addCountingRod(b, {
        idPrefix: 'mid_',
        x0: 36,
        y0: 100.0,
        x1: 162,
        y1: 99.8,
        radius: 8.2,
        bow: -1.0,
        tone: 'darkWood',
        zBase: 0.38,
        zSpan: 0.28,
        seed: seed + 7
      });
      addCountingRod(b, {
        idPrefix: 'bot_',
        x0: 30,
        y0: 151.8,
        x1: 170,
        y1: 151.2,
        radius: 8.8,
        bow: -1.6,
        tone: 'wood',
        zBase: 0.68,
        zSpan: 0.28,
        seed: seed + 19
      });
      return b.shapes;
    }
  });

  /* ==========================================================================
   * 4. 四（甲骨文「亖」＝ 4 本の平行算木）
   * Stage 1 BBox: [41.3..161.7, 45.2..165.7] (120.4x120.5) / 重心 (101.3, 107.8)
   * ========================================================================== */
  P.registerChar('四', {
    meta: {
      grade: 1,
      group: 'numbers',
      kind: 'ideograph',
      stage1Label: '甲骨文',
      officialMemo: 'もとは4本の横線（亖）で数4を表したが、のちに同じ音の別字「四」に置き換わった字'
    },
    build: function (opts) {
      var b = createBuilder('yon_');
      var seed = (opts && opts.seed) || 1104;
      var rows = [
        { x0: 50, x1: 152, y: 53.0, bow: 1.2, tone: 'wood' },
        { x0: 53, x1: 150, y: 88.0, bow: -0.8, tone: 'darkWood' },
        { x0: 52, x1: 151, y: 123.5, bow: 0.9, tone: 'wood' },
        { x0: 49, x1: 154, y: 158.0, bow: -1.3, tone: 'darkWood' }
      ];
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i];
        addCountingRod(b, {
          idPrefix: 'bar' + i + '_',
          x0: r.x0,
          y0: r.y,
          x1: r.x1,
          y1: r.y - 0.3,
          radius: 7.2,
          bow: r.bow,
          tone: r.tone,
          zBase: 0.08 + i * 0.22,
          zSpan: 0.20,
          seed: seed + i * 11,
          strokeWidth: 2.05
        });
      }
      return b.shapes;
    }
  });

  /* ==========================================================================
   * 5. 五（上下の横木と「×」の交差組木・古代糸巻き枠）
   * Stage 1 BBox: [48.0..152.0, 24.4..175.6] (104.0x151.2) / 重心 (101.3, 102.4)
   * ========================================================================== */
  P.registerChar('五', {
    meta: {
      grade: 1,
      group: 'numbers',
      kind: 'ideograph',
      stage1Label: '甲骨文',
      officialMemo: '上下の横線の間に「×」の交差を描き、ものが交差することから「いつつ」を表す字'
    },
    build: function (opts) {
      var b = createBuilder('go_');
      var seed = (opts && opts.seed) || 1105;

      /* 奥の斜め組木（右上→左下） */
      addCountingRod(b, {
        idPrefix: 'diag_back_',
        x0: 135,
        y0: 36,
        x1: 64,
        y1: 164,
        radius: 6.8,
        bow: -2.4,
        tone: 'darkWood',
        zBase: 0.08,
        zSpan: 0.18,
        seed: seed + 3,
        strokeWidth: 2.0,
        shadowGlow: false
      });

      /* 手前の斜め組木（左上→右下） */
      addCountingRod(b, {
        idPrefix: 'diag_front_',
        x0: 66,
        y0: 36,
        x1: 137,
        y1: 164,
        radius: 7.0,
        bow: 2.4,
        tone: 'wood',
        zBase: 0.28,
        zSpan: 0.18,
        seed: seed + 9,
        strokeWidth: 2.05,
        shadowGlow: false
      });

      /* 上の横木枠 */
      addCountingRod(b, {
        idPrefix: 'top_',
        x0: 57,
        y0: 32.5,
        x1: 145,
        y1: 32.2,
        radius: 7.4,
        bow: 1.2,
        tone: 'wood',
        zBase: 0.48,
        zSpan: 0.16,
        seed: seed + 17,
        strokeWidth: 2.15
      });

      /* 下の横木枠 */
      addCountingRod(b, {
        idPrefix: 'bot_',
        x0: 55,
        y0: 167.6,
        x1: 146,
        y1: 167.2,
        radius: 7.6,
        bow: -1.2,
        tone: 'wood',
        zBase: 0.66,
        zSpan: 0.16,
        seed: seed + 23,
        strokeWidth: 2.15
      });

      /* 中央の交差部を結わえる麻紐・朱紐の結び目（糸巻き枠の要） */
      var cord1 = ribbonFromSpine([
        [91.0, 91.5, 3.2],
        [100.5, 100.0, 3.6],
        [110.0, 108.5, 3.1]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'knot_wrap_1',
        z: 0.85,
        points: cord1.points,
        spine: cord1.spine,
        fill: PAL.vermilion,
        fill2: PAL.vermilion2,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'cloth',
        inflate: 0.48,
        maxRadius: 7,
        textureAngle: 0.78,
        inkRole: 'main'
      });

      var cord2 = ribbonFromSpine([
        [109.5, 91.2, 3.2],
        [100.2, 100.0, 3.6],
        [90.8, 108.8, 3.1]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'knot_wrap_2',
        z: 0.89,
        points: cord2.points,
        spine: cord2.spine,
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'gold',
        inflate: 0.46,
        maxRadius: 7,
        textureAngle: -0.78,
        inkRole: 'detail'
      });

      /* 結び目コア */
      b.addPolygon({
        id: 'knot_center',
        z: 0.94,
        points: circlePolygon(100.5, 100.0, 5.2, 20),
        fill: PAL.vermilion,
        fill2: PAL.vermilion2,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'cloth',
        inflate: 0.56,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 6. 六（切妻屋根と 2 本の柱脚でできた古代の小屋・幕舎）
   * Stage 1 BBox: [50.4..149.6, 24.4..175.6] (99.2x151.2) / 重心 (100.5, 100.7)
   * ========================================================================== */
  P.registerChar('六', {
    meta: {
      grade: 1,
      group: 'numbers',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '屋根と柱でできた小屋（幕舎）の形をかたどった字'
    },
    build: function (opts) {
      var b = createBuilder('roku_');
      var seed = (opts && opts.seed) || 1106;

      /* 足元の地面影（glow） */
      b.addPolygon({
        id: 'ground_shadow',
        z: 0.03,
        points: ellipsePolygon(100, 173, 48, 7.2, 0, 26),
        fill: PAL.earthShadow,
        fill2: PAL.woodDark,
        opacity: 0.22,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.14,
        maxRadius: 10,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 軒下の影梁（奥の桁木） */
      addCountingRod(b, {
        idPrefix: 'beam_',
        x0: 66,
        y0: 96,
        x1: 134,
        y1: 96,
        radius: 6.2,
        bow: 0,
        tone: 'darkWood',
        zBase: 0.12,
        zSpan: 0.12,
        seed: seed + 1,
        strokeWidth: 1.9,
        shadowGlow: false
      });

      /* 左右の太い木柱脚（中央は開放して甲骨文骨格に一致） */
      addCountingRod(b, {
        idPrefix: 'pillar_l_',
        x0: 67.5,
        y0: 94,
        x1: 63.0,
        y1: 168,
        radius: 7.4,
        bow: 0.8,
        tone: 'wood',
        zBase: 0.26,
        zSpan: 0.16,
        seed: seed + 5,
        strokeWidth: 2.15,
        shadowGlow: false
      });
      addCountingRod(b, {
        idPrefix: 'pillar_r_',
        x0: 132.5,
        y0: 94,
        x1: 137.0,
        y1: 168,
        radius: 7.4,
        bow: -0.8,
        tone: 'wood',
        zBase: 0.30,
        zSpan: 0.16,
        seed: seed + 9,
        strokeWidth: 2.15,
        shadowGlow: false
      });

      /* 左右の礎石（柱を支える素朴な丸石） */
      b.addPolygon({
        id: 'stone_l',
        z: 0.48,
        points: ellipsePolygon(63.0, 171.2, 10.5, 4.4, 0, 20),
        fill: PAL.stoneMid,
        fill2: PAL.stoneDark,
        stroke: PAL.ink,
        strokeWidth: 1.65,
        material: 'wood',
        inflate: 0.46,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'stone_r',
        z: 0.50,
        points: ellipsePolygon(137.0, 171.2, 10.5, 4.4, 0, 20),
        fill: PAL.stoneMid,
        fill2: PAL.stoneDark,
        stroke: PAL.ink,
        strokeWidth: 1.65,
        material: 'wood',
        inflate: 0.46,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 頂点の棟飾り（千木） */
      var finial = ribbonFromSpine([
        [100.2, 41.0, 4.4],
        [100.2, 27.6, 2.4]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.4 });
      b.addPolygon({
        id: 'ridge_finial',
        z: 0.56,
        points: finial.points,
        spine: finial.spine,
        fill: PAL.woodDark,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'wood',
        inflate: 0.48,
        maxRadius: 6,
        textureAngle: -1.57,
        inkRole: 'main'
      });

      /* 切妻茅葺き・板葺き屋根本体 */
      var roofPts = sampleClosedSpline([
        [100.0, 35.0],
        [118.0, 52.0],
        [136.0, 71.0],
        [149.2, 91.5],
        [142.0, 99.5],
        [118.0, 94.5],
        [100.0, 93.0],
        [82.0, 94.5],
        [58.0, 99.5],
        [50.8, 91.5],
        [64.0, 71.0],
        [82.0, 52.0]
      ], 4);
      b.addPolygon({
        id: 'roof_main',
        z: 0.64,
        points: roofPts,
        spine: [
          [100.0, 42.0, 12.0],
          [100.0, 68.0, 26.0],
          [100.0, 88.0, 36.0]
        ],
        fill: PAL.earthLight,
        fill2: PAL.earthMid,
        stroke: PAL.ink,
        strokeWidth: 2.35,
        material: 'wood',
        inflate: 0.66,
        maxRadius: 18,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 屋根右斜面の立体陰影 */
      var roofShade = sampleClosedSpline([
        [101.0, 39.0],
        [119.0, 55.0],
        [138.0, 76.0],
        [145.5, 91.0],
        [138.0, 95.5],
        [102.0, 90.0]
      ], 4);
      b.addPolygon({
        id: 'roof_shade',
        z: 0.72,
        points: roofShade,
        spine: null,
        fill: PAL.earthShadow,
        fill2: PAL.woodDark,
        opacity: 0.36,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.28,
        maxRadius: 12,
        textureAngle: 0.78,
        inkRole: 'detail'
      });

      /* 屋根左斜面のやわらかな光沢 */
      var roofHi = sampleClosedSpline([
        [98.0, 42.0],
        [82.0, 58.0],
        [63.0, 79.0],
        [57.5, 90.0],
        [67.0, 89.5],
        [95.0, 58.0]
      ], 4);
      b.addPolygon({
        id: 'roof_hi',
        z: 0.78,
        points: roofHi,
        spine: null,
        fill: PAL.woodHi,
        fill2: PAL.earthLight,
        opacity: 0.48,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.24,
        maxRadius: 10,
        textureAngle: -0.78,
        inkRole: 'detail'
      });

      /* 茅葺き・葺き段の筋線 */
      var thatchLines = [
        [[78, 63], [100, 61], [122, 63]],
        [[64, 79], [100, 77], [136, 79]],
        [[92, 49], [77, 87]],
        [[108, 49], [123, 87]]
      ];
      for (var tl = 0; tl < thatchLines.length; tl++) {
        b.addPolyline({
          id: 'thatch_' + tl,
          z: 0.84 + tl * 0.03,
          points: sampleOpenSpline(thatchLines[tl], 3),
          taper: [0.65, 0.45],
          stroke: PAL.woodDark,
          strokeWidth: tl < 2 ? 1.3 : 1.05,
          opacity: 0.62,
          material: 'wood',
          carve: -0.35,
          inkRole: 'detail'
        });
      }

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 7. 七（物を縦横に切る十字の切断印・切の初文）
   * Stage 1 BBox: [26.9..173.1, 24.4..175.6] (146.2x151.2) / 重心 (105.3, 102.6)
   * ========================================================================== */
  P.registerChar('七', {
    meta: {
      grade: 1,
      group: 'numbers',
      kind: 'ideograph',
      stage1Label: '甲骨文',
      officialMemo: '物を縦横に切る印の形から生まれた字（切の初文・十字の切断印）'
    },
    build: function (opts) {
      var b = createBuilder('nana_');
      var seed = (opts && opts.seed) || 1107;

      /* 横の切断竹木バー */
      addCountingRod(b, {
        idPrefix: 'h_bar_',
        x0: 34,
        y0: 102.5,
        x1: 166,
        y1: 101.8,
        radius: 6.4,
        bow: 1.0,
        tone: 'bamboo',
        zBase: 0.14,
        zSpan: 0.34,
        seed: seed + 1,
        strokeWidth: 2.05
      });

      /* 縦の切断木・刃軸（わずかに右寄り x=104 で甲骨文重心に一致） */
      addCountingRod(b, {
        idPrefix: 'v_bar_',
        x0: 104.0,
        y0: 31,
        x1: 104.0,
        y1: 169,
        radius: 6.6,
        bow: 0.8,
        tone: 'wood',
        zBase: 0.50,
        zSpan: 0.34,
        seed: seed + 13,
        strokeWidth: 2.1
      });

      /* 交差部の朱色の切り込み印・相欠きマーク */
      b.addPolygon({
        id: 'cut_notch',
        z: 0.88,
        points: roundedRectPolygon(96.5, 94.8, 15.0, 14.8, 4.2, 24),
        fill: PAL.vermilion,
        fill2: PAL.vermilion2,
        stroke: PAL.ink,
        strokeWidth: 1.65,
        material: 'wood',
        inflate: 0.48,
        maxRadius: 7,
        textureAngle: 0.78,
        inkRole: 'main'
      });
      b.addPolyline({
        id: 'cut_slash',
        z: 0.94,
        points: [
          [98.8, 107.2],
          [104.0, 102.2],
          [109.2, 97.2]
        ],
        taper: [0.55, 0.55],
        stroke: PAL.goldCore,
        strokeWidth: 1.5,
        opacity: 0.86,
        material: 'gold',
        carve: 0.36,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 8. 八（左右にパカッと割り分けられて開く 2 本の割り竹片）
   * Stage 1 BBox: [49.4..150.6, 24.4..175.6] (101.2x151.2) / 重心 (98.3, 102.0)
   * ========================================================================== */
  P.registerChar('八', {
    meta: {
      grade: 1,
      group: 'numbers',
      kind: 'ideograph',
      stage1Label: '甲骨文',
      officialMemo: '二本の線が左右に分かれて開いていく形をかたどった字で、「わける」や数「やつ」を表す'
    },
    build: function (opts) {
      var b = createBuilder('hachi_');
      var seed = (opts && opts.seed) || 1108;

      /* 左へ外反して開く割り竹片（外皮＋内側の明るい割断面） */
      var leftOuter = ribbonFromSpine([
        [79.5, 34.0, 6.2],
        [74.5, 76.0, 7.4],
        [66.8, 124.0, 7.8],
        [57.2, 167.5, 6.6]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round', noiseAmp: 0.025, seed: seed + 1 });
      b.addPolygon({
        id: 'split_l_body',
        z: 0.20,
        points: leftOuter.points,
        spine: leftOuter.spine,
        fill: PAL.bambooMid,
        fill2: PAL.bambooDark,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'foliage',
        inflate: 0.62,
        maxRadius: 12,
        textureAngle: 1.72,
        inkRole: 'main'
      });

      var leftInner = ribbonFromSpine([
        [81.8, 39.0, 2.7],
        [77.2, 78.0, 3.0],
        [69.8, 124.0, 3.0],
        [60.6, 163.0, 2.5]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'split_l_cut',
        z: 0.30,
        points: leftInner.points,
        spine: null,
        fill: PAL.clothTrim,
        fill2: PAL.woodHi,
        opacity: 0.88,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.30,
        maxRadius: 6,
        textureAngle: 1.72,
        inkRole: 'detail'
      });

      /* 右へ外反して開く割り竹片 */
      var rightOuter = ribbonFromSpine([
        [119.5, 31.5, 6.2],
        [124.5, 74.0, 7.4],
        [132.8, 123.0, 7.8],
        [142.8, 167.0, 6.6]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round', noiseAmp: 0.025, seed: seed + 9 });
      b.addPolygon({
        id: 'split_r_body',
        z: 0.42,
        points: rightOuter.points,
        spine: rightOuter.spine,
        fill: PAL.bambooLight,
        fill2: PAL.bambooDark,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'foliage',
        inflate: 0.62,
        maxRadius: 12,
        textureAngle: 1.40,
        inkRole: 'main'
      });

      var rightInner = ribbonFromSpine([
        [117.2, 37.0, 2.7],
        [121.8, 76.0, 3.0],
        [129.8, 123.0, 3.0],
        [139.4, 162.5, 2.5]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'split_r_cut',
        z: 0.52,
        points: rightInner.points,
        spine: null,
        fill: PAL.clothTrim,
        fill2: PAL.woodHi,
        opacity: 0.88,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.30,
        maxRadius: 6,
        textureAngle: 1.40,
        inkRole: 'detail'
      });

      /* 竹の節（左右各 2 本） */
      var nodes = [
        [[69.0, 74.5], [81.0, 77.5]],
        [[60.5, 122.0], [73.2, 125.2]],
        [[118.2, 75.5], [130.5, 72.5]],
        [[126.5, 124.5], [139.0, 121.2]]
      ];
      for (var ni = 0; ni < nodes.length; ni++) {
        b.addPolyline({
          id: 'node_' + ni,
          z: 0.64 + ni * 0.04,
          points: nodes[ni],
          taper: [0.85, 0.85],
          stroke: PAL.bambooDark,
          strokeWidth: 1.7,
          opacity: 0.82,
          material: 'foliage',
          carve: -0.45,
          inkRole: 'detail'
        });
      }

      /* 割り裂けの繊維ハイライト筋 */
      b.addPolyline({
        id: 'fiber_l',
        z: 0.84,
        points: sampleOpenSpline([[74.0, 44], [69.0, 96], [59.5, 152]], 4),
        taper: [0.5, 0.3],
        stroke: PAL.leafFresh,
        strokeWidth: 1.1,
        opacity: 0.62,
        material: 'foliage',
        carve: 0.28,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'fiber_r',
        z: 0.88,
        points: sampleOpenSpline([[124.5, 42], [129.8, 95], [140.2, 152]], 4),
        taper: [0.5, 0.3],
        stroke: PAL.leafFresh,
        strokeWidth: 1.1,
        opacity: 0.62,
        material: 'foliage',
        carve: 0.28,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 9. 九（ひじをぐっと曲げた腕の形）
   * Stage 1 BBox: [34.1..166.0, 24.4..175.6] (131.9x151.2) / 重心 (107.1, 106.5)
   * ========================================================================== */
  P.registerChar('九', {
    meta: {
      grade: 1,
      group: 'numbers',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: 'ひじを曲げた腕の形をかたどった字'
    },
    build: function () {
      var b = createBuilder('kyu_');

      /* 1) 上腕の付け根（左下の袖）から中央でぐっと肘を曲げ、右上〜右下へ力強く伸ばす腕
       *    甲骨文「九」の骨格（上部から降りて左下へ払う縦弧＋中段から右へ折れて下へ跳ねる曲弧）に呼応
       *    上腕と前腕を自然な 2 セグメントで構成し、肘の重なりを立体的に描く */
      var upperArm = ribbonFromSpine([
        [52.0, 148.0, 7.6],
        [68.0, 114.0, 10.2],
        [98.0, 98.0, 11.0],
        [122.0, 104.0, 10.6],
        [134.0, 144.0, 9.8],
        [154.0, 152.0, 8.4]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'upper_arm',
        z: 0.22,
        points: upperArm.points,
        spine: upperArm.spine,
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 2.3,
        material: 'skin',
        inflate: 0.70,
        maxRadius: 15,
        textureAngle: 0.35,
        inkRole: 'main'
      });

      /* 2) 左下へ踏ん張る衣の袖口（肘を支える付け根）と右端の袖・手首仕上げ */
      var forearm = ribbonFromSpine([
        [72.0, 112.0, 9.6],
        [78.0, 84.0, 8.4],
        [83.0, 56.0, 7.0]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'forearm',
        z: 0.32,
        points: forearm.points,
        spine: forearm.spine,
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 2.25,
        material: 'skin',
        inflate: 0.66,
        maxRadius: 13,
        textureAngle: -1.45,
        inkRole: 'main'
      });

      /* 3) 肘〜上腕の筋肉の立体陰影と光沢 */
      var armShade = ribbonFromSpine([
        [74.0, 116.0, 3.8],
        [102.0, 106.0, 3.8],
        [124.0, 116.0, 3.6],
        [136.0, 148.0, 3.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'arm_shade',
        z: 0.38,
        points: armShade.points,
        spine: null,
        fill: PAL.skin2,
        fill2: PAL.skinCheek,
        opacity: 0.48,
        stroke: null,
        strokeWidth: 0,
        material: 'skin',
        inflate: 0.28,
        maxRadius: 7,
        textureAngle: 0.3,
        inkRole: 'detail'
      });

      var armHi = ribbonFromSpine([
        [80.0, 66.0, 2.5],
        [74.0, 94.0, 2.6],
        [96.0, 93.0, 2.8],
        [120.0, 99.0, 2.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'arm_hi',
        z: 0.44,
        points: armHi.points,
        spine: null,
        fill: PAL.skinHi,
        fill2: PAL.skin,
        opacity: 0.56,
        stroke: null,
        strokeWidth: 0,
        material: 'skin',
        inflate: 0.24,
        maxRadius: 6,
        textureAngle: -0.4,
        inkRole: 'detail'
      });

      /* 4) 上部の開いた手先（3 本の指と掌） */
      var finger1 = ribbonFromSpine([
        [82.0, 50.0, 4.4],
        [82.5, 37.5, 3.6],
        [84.0, 28.2, 3.0]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'finger_1',
        z: 0.50,
        points: finger1.points,
        spine: finger1.spine,
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'skin',
        inflate: 0.52,
        maxRadius: 7,
        textureAngle: -1.5,
        inkRole: 'main'
      });

      var finger2 = ribbonFromSpine([
        [86.5, 52.0, 4.3],
        [95.0, 42.5, 3.5],
        [102.0, 36.0, 2.9]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'finger_2',
        z: 0.54,
        points: finger2.points,
        spine: finger2.spine,
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'skin',
        inflate: 0.52,
        maxRadius: 7,
        textureAngle: -0.82,
        inkRole: 'main'
      });

      var finger3 = ribbonFromSpine([
        [88.5, 56.5, 4.5],
        [98.0, 53.5, 3.6],
        [105.5, 51.0, 3.0]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'finger_3',
        z: 0.58,
        points: finger3.points,
        spine: finger3.spine,
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'skin',
        inflate: 0.52,
        maxRadius: 7,
        textureAngle: -0.25,
        inkRole: 'main'
      });

      b.addPolygon({
        id: 'hand_palm',
        z: 0.64,
        points: ellipsePolygon(84.5, 54.5, 8.6, 7.6, -0.35, 22),
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'skin',
        inflate: 0.60,
        maxRadius: 9,
        textureAngle: -0.35,
        inkRole: 'main'
      });

      /* 5) 手首の金の腕輪 */
      var bangle = ribbonFromSpine([
        [74.5, 65.5, 2.3],
        [82.0, 66.5, 2.4],
        [89.5, 65.5, 2.2]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'wrist_bangle',
        z: 0.72,
        points: bangle.points,
        spine: null,
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.45,
        material: 'gold',
        inflate: 0.46,
        maxRadius: 5,
        textureAngle: 0.1,
        inkRole: 'detail'
      });

      /* 6) 左下端（肘下）の衣の袖折り返しと右下先の引き締め */
      var sleevePts = sampleClosedSpline([
        [45.0, 134.0],
        [63.0, 138.0],
        [64.0, 160.0],
        [52.0, 170.0],
        [39.0, 158.0]
      ], 4);
      b.addPolygon({
        id: 'lower_sleeve',
        z: 0.78,
        points: sleevePts,
        spine: null,
        fill: PAL.cloth,
        fill2: PAL.cloth2,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'cloth',
        inflate: 0.56,
        maxRadius: 11,
        textureAngle: 0.8,
        inkRole: 'detail'
      });

      /* 7) 肘の屈曲しわ線 */
      b.addPolyline({
        id: 'elbow_crease',
        z: 0.86,
        points: sampleOpenSpline([
          [74.0, 102.0],
          [81.0, 107.0],
          [89.5, 105.5]
        ], 3),
        taper: [0.7, 0.4],
        stroke: PAL.woodMid,
        strokeWidth: 1.35,
        opacity: 0.68,
        material: 'skin',
        carve: -0.35,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'elbow_crease_r',
        z: 0.90,
        points: sampleOpenSpline([
          [116.0, 110.0],
          [123.0, 116.0],
          [126.0, 126.0]
        ], 3),
        taper: [0.7, 0.4],
        stroke: PAL.woodMid,
        strokeWidth: 1.25,
        opacity: 0.62,
        material: 'skin',
        carve: -0.35,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 10. 十（甲骨文「｜」縦の算木 1 本・横線厳禁！）
   * Stage 1 BBox: [95.7..104.3, 24.4..175.6] (8.6x151.2) / 重心 (100.1, 99.8)
   * テスト条件: inkBBox.w <= 36 && inkBBox.h >= 115
   * ========================================================================== */
  P.registerChar('十', {
    meta: {
      grade: 1,
      group: 'numbers',
      kind: 'ideograph',
      stage1Label: '甲骨文',
      officialMemo: '横棒で表す一〜四に対し、縦の棒1本で10のまとまりを表した指事文字（甲骨文は縦棒1本「｜」）'
    },
    build: function (opts) {
      var b = createBuilder('ju_');
      var seed = (opts && opts.seed) || 1110;

      /* 中央に垂直に立つ 1 本の縦算木（横棒は一切なし） */
      addCountingRod(b, {
        idPrefix: 'vrod_',
        x0: 100.0,
        y0: 32.0,
        x1: 100.0,
        y1: 168.0,
        radius: 7.4,
        bow: 0.9,
        tone: 'wood',
        zBase: 0.14,
        zSpan: 0.66,
        seed: seed,
        strokeWidth: 2.15
      });

      /* 10 のまとまりを示す中央の小さな朱紐結び輪（全幅 20px <= 36px・横線ではない） */
      b.addPolygon({
        id: 'center_bind',
        z: 0.86,
        points: roundedRectPolygon(90.5, 94.2, 19.0, 11.6, 5.2, 24),
        fill: PAL.vermilion,
        fill2: PAL.vermilion2,
        stroke: PAL.ink,
        strokeWidth: 1.65,
        material: 'cloth',
        inflate: 0.54,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'main'
      });
      b.addPolyline({
        id: 'bind_hi',
        z: 0.93,
        points: [
          [93.2, 97.4],
          [100.0, 96.8],
          [106.8, 97.4]
        ],
        taper: [0.6, 0.6],
        stroke: PAL.goldHi,
        strokeWidth: 1.15,
        opacity: 0.78,
        material: 'gold',
        carve: 0.34,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 11. 百（「白」白いどんぐりの実 ＋ 上に横線「一」）
   * Stage 1 BBox: [49.6..150.4, 24.4..175.6] (100.8x151.2) / 重心 (103.2, 95.6)
   * ========================================================================== */
  P.registerChar('百', {
    meta: {
      grade: 1,
      group: 'numbers',
      kind: 'ideograph',
      stage1Label: '甲骨文',
      officialMemo: '「白」（白いどんぐりの実）の上に横線「一」を加え、音を借りて数「ひゃく」を示した字'
    },
    build: function (opts) {
      var b = createBuilder('hyaku_');
      var seed = (opts && opts.seed) || 1111;

      /* 下の白いどんぐりの実（白） */
      addWhiteAcorn(b, {
        idPrefix: 'acorn_',
        cx: 101.0,
        topY: 48.0,
        botY: 174.0,
        rx: 38.5
      });

      /* 上端に冠する横算木バー（一） */
      addCountingRod(b, {
        idPrefix: 'top_one_',
        x0: 57,
        y0: 32.5,
        x1: 143,
        y1: 32.2,
        radius: 7.4,
        bow: 1.2,
        tone: 'vermilion',
        zBase: 0.76,
        zSpan: 0.22,
        seed: seed + 5,
        strokeWidth: 2.15
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 12. 千（横向きに立つ「人」＋ 脚〜腰を横切る横線「一」）
   * Stage 1 BBox: [68.4..131.6, 24.4..175.6] (63.2x151.2) / 重心 (98.9, 97.4)
   * ========================================================================== */
  P.registerChar('千', {
    meta: {
      grade: 1,
      group: 'numbers',
      kind: 'ideograph',
      stage1Label: '甲骨文',
      officialMemo: '横向きに立つ「人」に横線「一」を加え、音を借りて大きな数「せん」を示した字'
    },
    build: function (opts) {
      var b = createBuilder('sen_');
      var seed = (opts && opts.seed) || 1112;

      /* 中央に左向きでスリムに立つ人物 */
      rigs.humanSideRig(b, {
        cx: 100.5,
        topY: 25.0,
        footY: 175.0,
        scale: 0.96,
        slim: 0.62,
        backBulgeX: 112.5,
        handX: 83.5,
        handY: 96.0,
        footX: 98.0,
        zBase: 0.06,
        zSpan: 0.68
      });

      /* 脚〜腰を水平に横切る朱塗りの指事算木バー「一」 */
      addCountingRod(b, {
        idPrefix: 'bar_one_',
        x0: 74.5,
        y0: 116.8,
        x1: 125.5,
        y1: 116.4,
        radius: 6.2,
        bow: 0.8,
        tone: 'vermilion',
        zBase: 0.76,
        zSpan: 0.22,
        seed: seed + 7,
        strokeWidth: 2.0
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 13. 円（旧字「圓」：丸い囲み「囗」＋ 丸い青銅器・鼎「員」）
   * Stage 1 BBox（小篆 圓）: [43.7..156.3, 25.4..174.6] (112.6x149.2) / 重心 (99.7, 99.5)
   * ========================================================================== */
  P.registerChar('円', {
    meta: {
      grade: 1,
      group: 'numbers',
      kind: 'compound',
      stage1Label: '小篆',
      officialMemo: 'もとは「圓」と書き、丸い囲み（囗）と丸い器（員）を合わせて「まるい」を表した字'
    },
    build: function () {
      var b = createBuilder('en_');

      /* 1) 外側の丸い囲み枠「囗」（左右 2 つの半円弧帯で構成し内側を透過抜きにする） */
      /* 左半分の木枠・城壁囲み */
      var frameLeft = ribbonFromSpine([
        [100.0, 31.8, 6.0],
        [64.5, 36.5, 6.2],
        [50.2, 66.0, 6.2],
        [50.2, 134.0, 6.2],
        [64.5, 163.5, 6.2],
        [100.0, 168.2, 6.0]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'enclosure_l',
        z: 0.14,
        points: frameLeft.points,
        spine: frameLeft.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'wood',
        inflate: 0.60,
        maxRadius: 11,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 右半分の木枠・城壁囲み */
      var frameRight = ribbonFromSpine([
        [100.0, 31.8, 6.0],
        [135.5, 36.5, 6.2],
        [149.8, 66.0, 6.2],
        [149.8, 134.0, 6.2],
        [135.5, 163.5, 6.2],
        [100.0, 168.2, 6.0]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'enclosure_r',
        z: 0.18,
        points: frameRight.points,
        spine: frameRight.spine,
        fill: PAL.woodMid,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'wood',
        inflate: 0.60,
        maxRadius: 11,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 囲み枠の上左ハイライト筋 */
      b.addPolyline({
        id: 'enclosure_hi',
        z: 0.24,
        points: sampleOpenSpline([
          [94.0, 31.0],
          [64.5, 36.5],
          [50.2, 66.0],
          [50.2, 128.0]
        ], 4),
        taper: [0.5, 0.35],
        stroke: PAL.woodHi,
        strokeWidth: 1.4,
        opacity: 0.68,
        material: 'wood',
        carve: 0.32,
        inkRole: 'detail'
      });

      /* 2) 内側の丸い青銅器（鼎「員」）：3 本の鼎脚 */
      var legs = [
        { x0: 82, x1: 74, z: 0.34 },
        { x0: 100, x1: 100, z: 0.32 },
        { x0: 118, x1: 126, z: 0.36 }
      ];
      for (var li = 0; li < legs.length; li++) {
        var lg = legs[li];
        var legRib = ribbonFromSpine([
          [lg.x0, 128.0, 4.6],
          [lerp(lg.x0, lg.x1, 0.55), 142.0, 3.8],
          [lg.x1, 152.5, 3.0]
        ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
        b.addPolygon({
          id: 'vessel_leg_' + li,
          z: lg.z,
          points: legRib.points,
          spine: legRib.spine,
          fill: PAL.jade2,
          fill2: PAL.mountainDark,
          stroke: PAL.ink,
          strokeWidth: 1.85,
          material: 'gold',
          inflate: 0.50,
          maxRadius: 7,
          textureAngle: 1.57,
          inkRole: 'main'
        });
      }

      /* 3) 青銅器の両耳（持ち手環） */
      b.addPolygon({
        id: 'vessel_ear_l',
        z: 0.42,
        points: arcBandPolygon(73, 76, 11.0, 5.5, Math.PI * 0.52, Math.PI * 1.48, 16),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'gold',
        inflate: 0.44,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'vessel_ear_r',
        z: 0.44,
        points: arcBandPolygon(127, 76, 11.0, 5.5, -Math.PI * 0.48, Math.PI * 0.48, 16),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'gold',
        inflate: 0.44,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 4) 丸い青銅器の胴体（鼎の腹部） */
      var bodyPts = sampleClosedSpline([
        [75.0, 80.0],
        [100.0, 76.5],
        [125.0, 80.0],
        [132.5, 102.0],
        [126.5, 125.0],
        [100.0, 136.0],
        [73.5, 125.0],
        [67.5, 102.0]
      ], 5);
      b.addPolygon({
        id: 'vessel_body',
        z: 0.52,
        points: bodyPts,
        spine: [
          [100.0, 84.0, 22.0],
          [100.0, 106.0, 28.0],
          [100.0, 126.0, 20.0]
        ],
        fill: PAL.jade,
        fill2: PAL.jade2,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'gold',
        inflate: 0.72,
        maxRadius: 18,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 胴体の装飾帯（青銅器の金象嵌文様帯） */
      var bandRib = ribbonFromSpine([
        [70.0, 100.5, 4.4],
        [100.0, 104.5, 4.8],
        [130.0, 100.5, 4.4]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'vessel_band',
        z: 0.60,
        points: bandRib.points,
        spine: null,
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.inkSoft,
        strokeWidth: 1.25,
        material: 'gold',
        inflate: 0.42,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 胴体左側の金属ハイライト */
      b.addPolygon({
        id: 'vessel_hi',
        z: 0.66,
        points: ellipsePolygon(83.5, 111.0, 6.2, 11.5, 0.2, 18),
        fill: PAL.goldHi,
        fill2: PAL.jade,
        opacity: 0.45,
        stroke: null,
        strokeWidth: 0,
        material: 'gold',
        inflate: 0.22,
        maxRadius: 7,
        textureAngle: 0.2,
        inkRole: 'detail'
      });

      /* 5) 上部の丸い口輪（「員」の上の「口」） */
      b.addPolygon({
        id: 'vessel_rim_outer',
        z: 0.74,
        points: ellipsePolygon(100.0, 62.5, 25.5, 14.5, 0, 30),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'gold',
        inflate: 0.62,
        maxRadius: 12,
        textureAngle: 0,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'vessel_rim_inner',
        z: 0.80,
        points: ellipsePolygon(100.0, 62.0, 17.5, 8.8, 0, 26),
        fill: PAL.mountainDark,
        fill2: PAL.inkDeep,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'wood',
        inflate: 0.28,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'vessel_rim_glint',
        z: 0.88,
        points: sampleOpenSpline([
          [82.0, 54.0],
          [94.0, 50.8],
          [108.0, 51.4]
        ], 4),
        taper: [0.5, 0.4],
        stroke: PAL.goldCore,
        strokeWidth: 1.45,
        opacity: 0.85,
        material: 'gold',
        carve: 0.36,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 14. 年（実った稲「禾」を人「人」が担ぐ収穫の縦長スリム骨格）
   * Stage 1 BBox: [86.9..113.1, 24.4..175.6] (26.2x151.2) / 重心 (99.9, 92.9)
   * テスト条件: inkBBox.w <= 64 && inkBBox.h >= 115
   * ========================================================================== */
  P.registerChar('年', {
    meta: {
      grade: 1,
      group: 'numbers',
      kind: 'compound',
      stage1Label: '甲骨文',
      officialMemo: '実った稲（禾）を人（人）が背負って収穫する形から、一年の「とし」を表した字'
    },
    build: function () {
      var b = createBuilder('nen_');

      /* 1) 上半分の実った稲束（禾）：幅 x=78..122（約 44px）に収める */
      /* 稲の主茎 */
      var stalk = ribbonFromSpine([
        [101.0, 104.0, 3.0],
        [100.5, 76.0, 2.7],
        [99.5, 50.0, 2.3],
        [97.0, 32.0, 1.7]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'rice_stalk',
        z: 0.16,
        points: stalk.points,
        spine: stalk.spine,
        fill: PAL.bambooMid,
        fill2: PAL.bambooDark,
        stroke: PAL.ink,
        strokeWidth: 1.7,
        material: 'foliage',
        inflate: 0.48,
        maxRadius: 6,
        textureAngle: -1.57,
        inkRole: 'main'
      });

      /* 左右にすっと開く稲葉 2 枚 */
      b.addPolygon({
        id: 'rice_leaf_l',
        z: 0.22,
        points: leafPolygon({ x: 99.5, y: 76.0, len: 23.0, width: 7.4, angleDeg: -140, bend: -2.0 }),
        fill: PAL.leafMid,
        fill2: PAL.leafDeep,
        stroke: PAL.ink,
        strokeWidth: 1.4,
        material: 'foliage',
        inflate: 0.36,
        maxRadius: 6,
        textureAngle: -2.4,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'rice_leaf_r',
        z: 0.24,
        points: leafPolygon({ x: 100.5, y: 73.0, len: 23.5, width: 7.6, angleDeg: -38, bend: 2.2 }),
        fill: PAL.leafFresh,
        fill2: PAL.leafMid2,
        stroke: PAL.ink,
        strokeWidth: 1.4,
        material: 'foliage',
        inflate: 0.36,
        maxRadius: 6,
        textureAngle: -0.65,
        inkRole: 'detail'
      });

      /* 頭を垂れる黄金色の稲穂（左へ重く実って垂れる 2 房＋右の小穂） */
      var earMain = ribbonFromSpine([
        [98.0, 31.0, 4.0],
        [90.0, 34.0, 5.4],
        [83.5, 44.5, 5.2],
        [80.8, 57.5, 4.0],
        [80.2, 66.5, 2.2]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.5 });
      b.addPolygon({
        id: 'rice_ear_main',
        z: 0.32,
        points: earMain.points,
        spine: earMain.spine,
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.85,
        material: 'gold',
        inflate: 0.62,
        maxRadius: 9,
        textureAngle: 1.85,
        inkRole: 'main'
      });

      var earSub = ribbonFromSpine([
        [99.5, 36.0, 3.6],
        [108.0, 40.0, 4.6],
        [114.5, 50.5, 4.4],
        [116.8, 61.0, 2.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.2 });
      b.addPolygon({
        id: 'rice_ear_sub',
        z: 0.28,
        points: earSub.points,
        spine: earSub.spine,
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.75,
        material: 'gold',
        inflate: 0.56,
        maxRadius: 8,
        textureAngle: 1.25,
        inkRole: 'main'
      });

      /* 稲穂の黄金粒ハイライト（実りの質感） */
      var grains = [
        [90.5, 34.5, 2.8, 1.8, -0.4],
        [85.0, 43.0, 2.8, 1.8, -0.9],
        [82.0, 52.5, 2.6, 1.7, -1.2],
        [108.0, 41.5, 2.6, 1.7, 0.5],
        [113.5, 50.5, 2.5, 1.6, 1.0]
      ];
      for (var gi = 0; gi < grains.length; gi++) {
        var gr = grains[gi];
        b.addPolygon({
          id: 'grain_hi_' + gi,
          z: 0.36 + gi * 0.012,
          points: ellipsePolygon(gr[0], gr[1], gr[2], gr[3], gr[4], 16),
          fill: PAL.goldHi,
          fill2: PAL.goldCore,
          opacity: 0.84,
          stroke: PAL.gold2,
          strokeWidth: 0.75,
          material: 'gold',
          inflate: 0.30,
          maxRadius: 4,
          textureAngle: gr[4],
          inkRole: 'detail'
        });
      }

      /* 稲束を束ねる結び紐 */
      b.addPolygon({
        id: 'sheaf_tie',
        z: 0.44,
        points: roundedRectPolygon(94.5, 86.0, 12.0, 5.2, 2.4, 18),
        fill: PAL.vermilion,
        fill2: PAL.vermilion2,
        stroke: PAL.ink,
        strokeWidth: 1.2,
        material: 'cloth',
        inflate: 0.38,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 2) 下半分の稲束を担いで立つ人（人） */
      addCompactPerson(b, {
        idPrefix: 'farmer_',
        cx: 100.0,
        topY: 96.0,
        footY: 175.0,
        pose: 'carry',
        clothFill: PAL.cloth,
        clothFill2: PAL.cloth2,
        sleeveFill: PAL.clothLight,
        zBase: 0.48,
        zSpan: 0.50
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 15. 上（地面・基準板の上に朱塗りの目印を置いた指事文字）
   * Stage 1 BBox: [20.9..179.1, 62.7..137.3] (158.2x74.6) / 重心 (99.1, 104.2)
   * ========================================================================== */
  P.registerChar('上', {
    meta: {
      grade: 1,
      group: 'numbers',
      kind: 'ideograph',
      stage1Label: '甲骨文',
      officialMemo: '地面の上に目印を置いた形で、上にあることを示す指事文字'
    },
    build: function (opts) {
      var b = createBuilder('ue_');
      var seed = (opts && opts.seed) || 1115;

      /* 下段：ゆるやかに下に凸のお椀型弧を描く長い基準大地木板（甲骨文「上」の弧に呼応） */
      addCountingRod(b, {
        idPrefix: 'base_',
        x0: 29,
        y0: 118.5,
        x1: 171,
        y1: 118.5,
        radius: 9.0,
        bow: -9.5,
        tone: 'wood',
        zBase: 0.14,
        zSpan: 0.42,
        seed: seed + 1,
        strokeWidth: 2.3
      });

      /* 上段：「上」を示す鮮やかな朱塗りの短い指事目印棒 */
      addCountingRod(b, {
        idPrefix: 'mark_',
        x0: 68,
        y0: 73.0,
        x1: 132,
        y1: 73.0,
        radius: 8.0,
        bow: 2.0,
        tone: 'vermilion',
        zBase: 0.58,
        zSpan: 0.36,
        seed: seed + 11,
        strokeWidth: 2.2
      });

      /* 上向きを示す控えめな光気配（glow） */
      b.addPolygon({
        id: 'up_aura',
        z: 0.05,
        points: ellipsePolygon(100, 74, 42, 16, 0, 24),
        fill: PAL.sunPeach,
        fill2: PAL.goldHi,
        opacity: 0.22,
        stroke: null,
        strokeWidth: 0,
        material: 'flame',
        inflate: 0.16,
        maxRadius: 14,
        textureAngle: 0,
        inkRole: 'glow'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 16. 下（天井・基準梁の下に朱塗りの目印を置いた指事文字）
   * Stage 1 BBox: [20.7..179.3, 74.6..125.4] (158.6x50.8) / 重心 (98.9, 98.3)
   * ========================================================================== */
  P.registerChar('下', {
    meta: {
      grade: 1,
      group: 'numbers',
      kind: 'ideograph',
      stage1Label: '甲骨文',
      officialMemo: '天井の下に目印を置いた形で、下にあることを示す指事文字'
    },
    build: function (opts) {
      var b = createBuilder('shita_');
      var seed = (opts && opts.seed) || 1116;

      /* 上段：ゆるやかに上に凸のアーチ弧を描く長い基準天井梁（甲骨文「下」の弧に呼応） */
      addCountingRod(b, {
        idPrefix: 'ceil_',
        x0: 29,
        y0: 89.5,
        x1: 171,
        y1: 89.5,
        radius: 8.4,
        bow: 8.5,
        tone: 'wood',
        zBase: 0.14,
        zSpan: 0.42,
        seed: seed + 1,
        strokeWidth: 2.3
      });

      /* 下段：「下」を示す鮮やかな朱塗りの短い指事目印棒 */
      addCountingRod(b, {
        idPrefix: 'mark_',
        x0: 70,
        y0: 117.5,
        x1: 130,
        y1: 117.5,
        radius: 7.4,
        bow: -1.8,
        tone: 'vermilion',
        zBase: 0.58,
        zSpan: 0.36,
        seed: seed + 13,
        strokeWidth: 2.15
      });

      /* 下向きを示す控えめな光気配（glow） */
      b.addPolygon({
        id: 'down_aura',
        z: 0.05,
        points: ellipsePolygon(100, 117, 40, 14, 0, 24),
        fill: PAL.sunPeach,
        fill2: PAL.goldHi,
        opacity: 0.22,
        stroke: null,
        strokeWidth: 0,
        material: 'flame',
        inflate: 0.16,
        maxRadius: 12,
        textureAngle: 0,
        inkRole: 'glow'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 17. 中（陣営の中央に立てた吹き流し付きの旗ざお）
   * Stage 1 BBox: [57.3..142.8, 24.3..175.6] (85.5x151.3) / 重心 (99.6, 101.6)
   * ========================================================================== */
  P.registerChar('中', {
    meta: {
      grade: 1,
      group: 'numbers',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '旗竿が真ん中をまっすぐ貫く形から、まんなかを表した字（陣営の中央に立てた吹き流し付きの旗ざお）'
    },
    build: function (opts) {
      var b = createBuilder('naka_');
      var seed = (opts && opts.seed) || 1117;

      /* 1) 上部・下部の風になびく吹き流しリボン（甲骨文「中」の上下吹き流しに呼応・右風へ勢いよく靡く） */
      var streamers = [
        {
          id: 'st_ul',
          pts: [[99.0, 40.0, 4.4], [116.0, 34.0, 4.8], [130.5, 42.0, 3.6], [140.5, 51.0, 1.8]],
          fill: PAL.vermilion, fill2: PAL.vermilion2, z: 0.16
        },
        {
          id: 'st_ur',
          pts: [[99.0, 54.0, 4.2], [114.5, 50.5, 4.4], [128.5, 57.5, 3.4], [138.0, 65.5, 1.7]],
          fill: PAL.gold, fill2: PAL.gold2, z: 0.19
        },
        {
          id: 'st_ll',
          pts: [[99.0, 134.0, 4.2], [115.0, 130.0, 4.4], [129.0, 137.5, 3.4], [138.5, 146.5, 1.7]],
          fill: PAL.gold, fill2: PAL.gold2, z: 0.22
        },
        {
          id: 'st_lr',
          pts: [[99.0, 150.0, 4.4], [116.0, 146.5, 4.6], [130.5, 154.0, 3.4], [140.0, 163.0, 1.8]],
          fill: PAL.vermilion, fill2: PAL.vermilion2, z: 0.25
        }
      ];
      for (var si = 0; si < streamers.length; si++) {
        var st = streamers[si];
        var stRib = ribbonFromSpine(st.pts, { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.8 });
        b.addPolygon({
          id: st.id,
          z: st.z,
          points: stRib.points,
          spine: stRib.spine,
          fill: st.fill,
          fill2: st.fill2,
          stroke: PAL.ink,
          strokeWidth: 1.75,
          material: 'cloth',
          inflate: 0.44,
          maxRadius: 8,
          textureAngle: 0.15,
          inkRole: 'main'
        });
      }

      /* 2) 中央の陣標識枠・陣太鼓の円環枠（竿がど真ん中を貫く横長角丸リング） */
      /* 左半分の枠（内側が空くように C 字リボンで構成） */
      var ringL = ribbonFromSpine([
        [100.0, 77.5, 5.2],
        [72.0, 78.5, 5.4],
        [63.5, 95.0, 5.6],
        [72.0, 111.5, 5.4],
        [100.0, 112.5, 5.2]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'emblem_ring_l',
        z: 0.36,
        points: ringL.points,
        spine: ringL.spine,
        fill: PAL.vermilion,
        fill2: PAL.vermilion2,
        stroke: PAL.ink,
        strokeWidth: 2.15,
        material: 'wood',
        inflate: 0.58,
        maxRadius: 10,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 右半分の枠 */
      var ringR = ribbonFromSpine([
        [100.0, 77.5, 5.2],
        [128.0, 78.5, 5.4],
        [136.5, 95.0, 5.6],
        [128.0, 111.5, 5.4],
        [100.0, 112.5, 5.2]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'emblem_ring_r',
        z: 0.40,
        points: ringR.points,
        spine: ringR.spine,
        fill: PAL.vermilion,
        fill2: PAL.vermilion2,
        stroke: PAL.ink,
        strokeWidth: 2.15,
        material: 'wood',
        inflate: 0.58,
        maxRadius: 10,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 枠内側の金縁ハイライト線 */
      b.addPolyline({
        id: 'ring_gold_l',
        z: 0.46,
        points: sampleOpenSpline([[94, 77.5], [72, 79.0], [64.2, 95.0], [72, 111.0]], 4),
        taper: [0.6, 0.5],
        stroke: PAL.goldHi,
        strokeWidth: 1.25,
        opacity: 0.78,
        material: 'gold',
        carve: 0.34,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'ring_gold_r',
        z: 0.48,
        points: sampleOpenSpline([[106, 77.5], [128, 79.0], [135.8, 95.0], [128, 111.0]], 4),
        taper: [0.6, 0.5],
        stroke: PAL.goldHi,
        strokeWidth: 1.25,
        opacity: 0.78,
        material: 'gold',
        carve: 0.34,
        inkRole: 'detail'
      });

      /* 3) 中央をまっすぐ貫く立派な木製旗竿 */
      addCountingRod(b, {
        idPrefix: 'pole_',
        x0: 100.0,
        y0: 34.0,
        x1: 100.0,
        y1: 170.0,
        radius: 5.0,
        bow: 0.4,
        tone: 'wood',
        zBase: 0.56,
        zSpan: 0.28,
        seed: seed + 17,
        strokeWidth: 2.05,
        shadowGlow: false
      });

      /* 4) 旗竿頂点の金の擬宝珠飾り */
      b.addPolygon({
        id: 'finial_orb',
        z: 0.88,
        points: circlePolygon(100.0, 30.8, 6.2, 22),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.85,
        material: 'gold',
        inflate: 0.68,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'finial_glint',
        z: 0.94,
        points: circlePolygon(98.2, 28.8, 2.0, 16),
        fill: PAL.goldCore,
        fill2: PAL.white,
        opacity: 0.88,
        stroke: null,
        strokeWidth: 0,
        material: 'gold',
        inflate: 0.22,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 18. 左（甲骨文「𠂇」＝ 左手単体、「工」は絶対に入れない）
   * Stage 1 BBox: [75.5..124.5, 24.4..175.6] (49.0x151.2) / 重心 (100.4, 101.8)
   * テスト条件: inkBBox.w <= 85 && inkBBox.h >= 115
   * ========================================================================== */
  P.registerChar('左', {
    meta: {
      grade: 1,
      group: 'numbers',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: 'もとは左手だけの形。のちに区別のため道具を表す「工」が加わった字'
    },
    build: function () {
      var b = createBuilder('hidari_');
      addThreeFingerHand(b, {
        idPrefix: 'lh_',
        mirror: false,
        cx: 100.0,
        yTop: 25.0,
        yBot: 175.0
      });
      return b.shapes;
    }
  });

  /* ==========================================================================
   * 19. 右（甲骨文「又」＝ 右手単体、「口」は絶対に入れない）
   * Stage 1 BBox: [72.0..128.0, 21.6..178.4] (56.0x156.8) / 重心 (101.2, 98.2)
   * テスト条件: inkBBox.w <= 85 && inkBBox.h >= 115
   * ========================================================================== */
  P.registerChar('右', {
    meta: {
      grade: 1,
      group: 'numbers',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: 'もとは右手だけの形。のちに区別のため「口」が加わった字'
    },
    build: function () {
      var b = createBuilder('migi_');
      addThreeFingerHand(b, {
        idPrefix: 'rh_',
        mirror: true,
        cx: 100.0,
        yTop: 22.5,
        yBot: 177.5
      });
      return b.shapes;
    }
  });

  /* ==========================================================================
   * 20. 先（前へ進む足あと「止」＋ あとから歩み出す人「人」）
   * Stage 1 BBox: [78.6..121.4, 26.4..173.6] (42.8x147.2) / 重心 (103.9, 93.8)
   * ========================================================================== */
  P.registerChar('先', {
    meta: {
      grade: 1,
      group: 'numbers',
      kind: 'compound',
      stage1Label: '甲骨文',
      officialMemo: '先へ進む足あとと、人の形を合わせて、人の先を行くことを表した字（上の「止」＋下の「人」）'
    },
    build: function () {
      var b = createBuilder('saki_');

      /* 1) 上部：前へ踏み出す足・足あと（止） [x=78..122, y=26..84] */
      /* 足裏（上側母趾球が広く、内側土踏まずがくびれ、下が丸い踵になる明確な足形） */
      var solePts = sampleClosedSpline([
        [83.5, 48.0],
        [98.0, 43.0],
        [114.5, 48.5],
        [116.5, 60.5],
        [110.5, 76.0],
        [100.0, 83.2],
        [91.0, 77.5],
        [92.5, 65.0],
        [85.0, 57.5]
      ], 4);
      b.addPolygon({
        id: 'foot_sole',
        z: 0.20,
        points: solePts,
        spine: [
          [99.0, 49.0, 12.0],
          [102.5, 63.0, 9.6],
          [100.5, 77.0, 8.6]
        ],
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 2.05,
        material: 'skin',
        inflate: 0.64,
        maxRadius: 12,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 3 本の足指（左の親指＝母趾を大きくふっくら、右の小趾へ段階的に小さくし、足だと一目で伝える） */
      var toeL = ribbonFromSpine([
        [87.5, 47.5, 6.2],
        [85.2, 37.5, 5.6],
        [84.5, 31.5, 5.0]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'toe_left',
        z: 0.26,
        points: toeL.points,
        spine: toeL.spine,
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'skin',
        inflate: 0.58,
        maxRadius: 7,
        textureAngle: -1.68,
        inkRole: 'main'
      });

      var toeC = ribbonFromSpine([
        [101.0, 45.5, 4.4],
        [101.2, 36.5, 3.8],
        [101.4, 31.2, 3.3]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'toe_center',
        z: 0.28,
        points: toeC.points,
        spine: toeC.spine,
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 1.85,
        material: 'skin',
        inflate: 0.54,
        maxRadius: 6,
        textureAngle: -1.57,
        inkRole: 'main'
      });

      var toeR = ribbonFromSpine([
        [111.8, 49.0, 3.6],
        [114.8, 42.5, 3.1],
        [116.5, 38.2, 2.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'toe_right',
        z: 0.30,
        points: toeR.points,
        spine: toeR.spine,
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 1.8,
        material: 'skin',
        inflate: 0.50,
        maxRadius: 6,
        textureAngle: -1.25,
        inkRole: 'main'
      });

      /* 土踏まずの陰影・甲のハイライト */
      b.addPolygon({
        id: 'foot_hi',
        z: 0.34,
        points: ellipsePolygon(97.5, 57.0, 5.2, 9.2, 0.1, 18),
        fill: PAL.skinHi,
        fill2: PAL.skin,
        opacity: 0.52,
        stroke: null,
        strokeWidth: 0,
        material: 'skin',
        inflate: 0.22,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'foot_arch',
        z: 0.38,
        points: sampleOpenSpline([
          [92.0, 52.0],
          [100.5, 54.0],
          [109.5, 51.5]
        ], 3),
        taper: [0.6, 0.5],
        stroke: PAL.woodMid,
        strokeWidth: 1.1,
        opacity: 0.56,
        material: 'skin',
        carve: -0.32,
        inkRole: 'detail'
      });

      /* 2) 下部：足あとを追って歩み出す人物（人） [y=90..174] */
      addCompactPerson(b, {
        idPrefix: 'walker_',
        cx: 101.0,
        topY: 91.0,
        footY: 173.5,
        pose: 'walk',
        clothFill: PAL.cloth,
        clothFill2: PAL.cloth2,
        sleeveFill: PAL.clothLight,
        zBase: 0.44,
        zSpan: 0.54
      });

      return b.shapes;
    }
  });
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
