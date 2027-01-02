/* ============================================================================
 * 漢字の成り立ち（app17）小 2 プロシージャル造形：うごき・つくる（g2-motion.js）
 * ----------------------------------------------------------------------------
 * 担当（うごき・つくる 26 字）:
 *   行・走・歩・止・道・通・遠・近・週・来・帰・後・前・引・切・分・作・用・売・買・
 *   合・会・交・回・活・当
 * - すべて公式解説と Stage 1 古文字の実測 BBox・空間配置から一から造形
 * - 形声赤青 2 部品分離 6 字（道・通・近・切・活・当）は phonoParts 登録
 * - 単色古文字 20 字（行・走・歩・止・遠・週・来・帰・後・前・引・分・作・用・売・買・
 *   合・会・交・回）は単一シーン build 登録（遠・週・作 も Stage 1 単色墨のため単一シーン）
 * - ブラウザ（window.App17Procedural / window.App17G2Radicals）および Node 両対応
 * ============================================================================ */
(function (root) {
  'use strict';

  var P = (typeof module !== 'undefined' && module.exports)
    ? require('./rig-core.js')
    : (root && root.App17Procedural);
  var R = (typeof module !== 'undefined' && module.exports)
    ? require('./g2-radicals.js')
    : (root && (root.App17G2Radicals || (P && P.g2Radicals)));
  if (!P || !R) return;

  var PAL = P.PALETTE;
  var geom = P.geom;
  var createBuilder = P.createBuilder;

  var clamp = geom.clamp;
  var lerp = geom.lerp;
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
  var teardropPolygon = geom.teardropPolygon;

  /* 古代和紙図鑑トーンの補助パレット */
  var EXTRA = {
    roadLight: '#c9b08a',
    roadMid: '#a68a63',
    roadDark: '#7a6142',
    roadHi: '#e6d2b0',
    stoneTile: '#bdb6a6',
    stoneTile2: '#8a8376',
    stoneHi: '#e3ded1',
    bronzeLight: '#a8b8b0',
    bronzeMid: '#63776f',
    bronzeDark: '#3c4d47',
    bronzeHi: '#d6e4dd',
    ironLight: '#aeb8bd',
    ironMid: '#7c878e',
    ironDark: '#4a545b',
    ironHi: '#e0e8eb',
    wheatGold: '#e2b54e',
    wheatGold2: '#a97b24',
    wheatHi: '#f7e1a0',
    stalkGreen: '#9a9a4e',
    stalkGreen2: '#666a2c',
    hairBrown: '#3a2f27',
    hairBrownHi: '#6c5a49',
    skinWarm: '#e8c49c',
    skinWarm2: '#b98d66',
    robeBlue: '#6f8aa6',
    robeBlue2: '#3f5872',
    robeHi: '#b2c7da',
    robeTrim: '#e5d6b8',
    robeTrim2: '#b9a37c',
    dustLight: '#e2d4b8',
    dustMid: '#b8a480',
    waterLight2: '#cbe8f5',
    waterMid2: '#5fa8cc',
    waterDeep2: '#2c6382',
    foam: '#f4fbff',
    bambooLight: '#b7c98a',
    bambooMid: '#84994f',
    bambooDark: '#57642f',
    hearthGlow: '#f6a25c',
    emberRed: '#d9542c',
    soilLight: '#c8a97c',
    soilMid: '#997750',
    soilDark: '#6a5036',
    brickLight: '#c98058',
    brickMid: '#9a5735',
    brickDark: '#63341d',
    straw: '#dcc084'
  };

  /* --------------------------------------------------------------------------
   * 共通補助：リボンポリゴン（有機的な帯）を追加
   * -------------------------------------------------------------------------- */
  function addRibbon(b, id, z, ctrl, fill, fill2, material, opts) {
    opts = opts || {};
    var rb = ribbonFromSpine(ctrl, {
      samplesPerSeg: opts.samplesPerSeg || 4,
      capStart: opts.capStart || 'round',
      capEnd: opts.capEnd || 'round',
      tipEndLen: opts.tipEndLen,
      tipStartLen: opts.tipStartLen
    });
    b.addPolygon({
      id: id,
      z: z,
      points: rb.points,
      spine: rb.spine,
      fill: fill,
      fill2: fill2 || fill,
      stroke: opts.stroke === undefined ? PAL.ink : opts.stroke,
      strokeWidth: opts.strokeWidth !== undefined ? opts.strokeWidth : 1.8,
      material: material,
      inflate: opts.inflate !== undefined ? opts.inflate : 0.52,
      maxRadius: opts.maxRadius !== undefined ? opts.maxRadius : 9,
      textureAngle: opts.textureAngle || 0,
      inkRole: opts.inkRole || 'main'
    });
  }

  /* --------------------------------------------------------------------------
   * 共通補助：任意形状のポリゴンを追加
   * -------------------------------------------------------------------------- */
  function addPoly(b, id, z, points, fill, fill2, material, opts) {
    opts = opts || {};
    b.addPolygon({
      id: id,
      z: z,
      points: points,
      fill: fill,
      fill2: fill2 || fill,
      stroke: opts.stroke === undefined ? PAL.ink : opts.stroke,
      strokeWidth: opts.strokeWidth !== undefined ? opts.strokeWidth : 1.8,
      material: material,
      inflate: opts.inflate !== undefined ? opts.inflate : 0.5,
      maxRadius: opts.maxRadius !== undefined ? opts.maxRadius : 9,
      textureAngle: opts.textureAngle || 0,
      inkRole: opts.inkRole || 'main'
    });
  }

  /* --------------------------------------------------------------------------
   * 共通補助：陰影・輪郭のポリラインを追加
   * -------------------------------------------------------------------------- */
  function addLine(b, id, z, points, stroke, width, opts) {
    opts = opts || {};
    b.addPolyline({
      id: id,
      z: z,
      points: points,
      taper: opts.taper || [0.75, 0.4],
      stroke: stroke,
      strokeWidth: width,
      opacity: opts.opacity !== undefined ? opts.opacity : 0.82,
      material: opts.material || 'wood',
      carve: opts.carve !== undefined ? opts.carve : -0.3,
      inkRole: opts.inkRole || 'detail'
    });
  }

  /* --------------------------------------------------------------------------
   * 共通補助：淡い地面影・光（inkBBox 計算から除外される glow）
   * -------------------------------------------------------------------------- */
  function addGlow(b, id, cx, cy, rx, ry, fill, opacity) {
    b.addPolygon({
      id: id,
      z: 0.02,
      points: ellipsePolygon(cx, cy, rx, ry, 0, 24),
      fill: fill,
      fill2: fill,
      opacity: opacity !== undefined ? opacity : 0.2,
      stroke: null,
      strokeWidth: 0,
      material: 'wood',
      inflate: 0.14,
      maxRadius: 10,
      textureAngle: 0,
      inkRole: 'glow'
    });
  }

  /* --------------------------------------------------------------------------
   * 共通補助：共通部首リグを指定ボックスへ収めてビルダーへ追加
   * -------------------------------------------------------------------------- */
  function addFittedRig(b, rigFn, idPrefix, box, rigOpts, fitOpts) {
    var shapes = R.buildWithBox(
      rigFn,
      idPrefix,
      box,
      rigOpts || {},
      Object.assign({ keepAspect: false, maxStretch: 1.55 }, fitOpts || {})
    );
    /* 共通リグは既定プレフィクスを内包するため、呼び出し側 prefix を付与して一意化する */
    var pfx = idPrefix || '';
    for (var i = 0; i < shapes.length; i++) {
      shapes[i].id = pfx + shapes[i].id;
    }
    b.addShapes(shapes);
  }

  /* --------------------------------------------------------------------------
   * 共通補助：シーン全体を Stage 1 実測 BBox へ最終フィットして返す
   * -------------------------------------------------------------------------- */
  function finalizeFitted(b, box, fitOpts) {
    return R.fitShapesToBox(b.shapes, box, Object.assign({
      keepAspect: false,
      maxStretch: 2.4
    }, fitOpts || {}));
  }

  /* ==========================================================================
   * 1. 行（象形・甲骨文：四つ角に枝道ののびる十字路「行」）
   * Stage 1 BBox: [48.3, 23.3, 151.8, 176.7] (103.5×153.4) 中心 (100.1, 100.0)
   * ========================================================================== */
  P.registerChar('行', {
    meta: {
      grade: 2,
      group: 'motion',
      kind: 'picto',
      stage1Label: '甲骨文',
      officialMemo: '四つ角の道が交わり、左右に枝道ののびる交差点を真上から見たかたち'
    },
    build: function () {
      var b = createBuilder('iko_');

      addGlow(b, 'ground_glow', 100, 168, 52, 12, PAL.earthShadow, 0.22);

      /* 左の道「彳」：縦にのびる主路と左へ開く 2 本の枝道 */
      addRibbon(b, 'l_road_main', 0.14, [
        [70, 26, 8.4], [69, 70, 9.0], [70, 122, 8.8], [71, 174, 7.8]
      ], EXTRA.roadMid, EXTRA.roadDark, 'wood', {
        strokeWidth: 2.0, inflate: 0.46, maxRadius: 12, textureAngle: 1.57
      });
      addRibbon(b, 'l_branch_top', 0.18, [
        [69, 64, 6.8], [58, 54, 6.2], [48, 46, 4.8]
      ], EXTRA.roadMid, EXTRA.roadDark, 'wood', { strokeWidth: 1.8, textureAngle: 0.8 });
      addRibbon(b, 'l_branch_mid', 0.18, [
        [70, 104, 6.6], [58, 94, 6.0], [48, 86, 4.8]
      ], EXTRA.roadMid, EXTRA.roadDark, 'wood', { strokeWidth: 1.8, textureAngle: 0.8 });

      /* 右の道「亍」：上端の横道と縦にのびる主路・右へ開く枝道 */
      addRibbon(b, 'r_road_top', 0.15, [
        [112, 38, 6.6], [131, 36, 7.0], [150, 38, 6.0]
      ], EXTRA.roadMid, EXTRA.roadDark, 'wood', { strokeWidth: 1.9, textureAngle: 0.05 });
      addRibbon(b, 'r_road_main', 0.16, [
        [128, 38, 8.2], [128, 92, 8.8], [129, 142, 8.4], [129, 174, 7.6]
      ], EXTRA.roadMid, EXTRA.roadDark, 'wood', {
        strokeWidth: 2.0, inflate: 0.46, maxRadius: 12, textureAngle: 1.57
      });
      addRibbon(b, 'r_branch_mid', 0.19, [
        [128, 96, 6.4], [140, 86, 6.0], [150, 78, 4.8]
      ], EXTRA.roadMid, EXTRA.roadDark, 'wood', { strokeWidth: 1.8, textureAngle: -0.7 });

      /* 中央の交差点：踏み固められた土の広がり */
      addPoly(b, 'junction', 0.24, ellipsePolygon(99, 118, 12, 7.5, 0.05, 22),
        EXTRA.roadLight, EXTRA.roadMid, 'wood', {
          strokeWidth: 1.5, inflate: 0.34, maxRadius: 8, inkRole: 'detail'
        });

      /* 石畳の敷石：左路・右路に点在する角石 */
      var stonesL = [
        [69, 46, 4.2, 4.6], [71, 86, 4.4, 4.8], [70, 136, 4.2, 5.0], [70, 160, 3.8, 4.0]
      ];
      for (var i = 0; i < stonesL.length; i++) {
        var sl = stonesL[i];
        addPoly(b, 'stone_l_' + i, 0.30 + i * 0.02,
          ellipsePolygon(sl[0], sl[1], sl[2], sl[3], 0.12, 16),
          EXTRA.stoneTile, EXTRA.stoneTile2, 'wood', {
            strokeWidth: 1.3, inflate: 0.4, maxRadius: 5, inkRole: 'detail'
          });
      }
      var stonesR = [
        [128, 56, 4.2, 4.6], [128, 106, 4.4, 4.8], [129, 152, 4.0, 4.6]
      ];
      for (var j = 0; j < stonesR.length; j++) {
        var sr = stonesR[j];
        addPoly(b, 'stone_r_' + j, 0.34 + j * 0.02,
          ellipsePolygon(sr[0], sr[1], sr[2], sr[3], -0.12, 16),
          EXTRA.stoneTile, EXTRA.stoneTile2, 'wood', {
            strokeWidth: 1.3, inflate: 0.4, maxRadius: 5, inkRole: 'detail'
          });
      }

      /* 道の縁取りと土の踏み跡（陰影ライン） */
      addLine(b, 'l_edge_hi', 0.56, sampleOpenSpline(
        [[64, 34], [63, 100], [65, 168]], 4), EXTRA.roadHi, 1.2, { opacity: 0.7, carve: 0.24 });
      addLine(b, 'r_edge_hi', 0.57, sampleOpenSpline(
        [[122, 46], [122, 100], [123, 168]], 4), EXTRA.roadHi, 1.2, { opacity: 0.7, carve: 0.24 });
      addLine(b, 'l_edge_shadow', 0.58, sampleOpenSpline(
        [[76, 38], [75, 100], [76, 166]], 4), EXTRA.roadDark, 1.4, { opacity: 0.62 });
      addLine(b, 'r_edge_shadow', 0.59, sampleOpenSpline(
        [[134, 48], [135, 100], [134, 166]], 4), EXTRA.roadDark, 1.4, { opacity: 0.62 });

      return finalizeFitted(b, [48.3, 23.3, 151.8, 176.7], { padding: 0 });
    }
  });

  /* ==========================================================================
   * 2. 走（会意・甲骨文：両腕を振って駆ける人「夭」＋大地を蹴る足「止」）
   * Stage 1 BBox: [48.0, 24.4, 152.0, 175.6] (104.0×151.2) 中心 (100.0, 100.0)
   * ========================================================================== */
  P.registerChar('走', {
    meta: {
      grade: 2,
      group: 'motion',
      kind: 'compound',
      stage1Label: '甲骨文',
      officialMemo: '前かがみで両腕を大きく振り、大地を蹴って走る人と足あとのかたち'
    },
    build: function () {
      var b = createBuilder('so_');

      addGlow(b, 'ground_glow', 100, 170, 54, 11, PAL.earthShadow, 0.22);

      /* 上段「夭」：左へ前傾して駆ける人の上体 */
      /* 髪の結い目 */
      addPoly(b, 'hair_bun', 0.14, ellipsePolygon(113, 34, 6.2, 5.2, 0.1, 18),
        EXTRA.hairBrown, PAL.hair2, 'hair', { strokeWidth: 1.5, inflate: 0.4, maxRadius: 5 });
      /* 頭 */
      addPoly(b, 'head', 0.18, ellipsePolygon(112, 46, 9.6, 10.2, -0.08, 22),
        PAL.skin, EXTRA.skinWarm2, 'skin', { strokeWidth: 1.9, inflate: 0.46, maxRadius: 7 });
      /* 髪の生え際 */
      addLine(b, 'hair_line', 0.62,
        sampleOpenSpline([[102, 42], [112, 36], [122, 42]], 3),
        EXTRA.hairBrownHi, 1.2, { opacity: 0.8, material: 'hair', carve: 0.2 });

      /* 胴（左脚を蹴り出して前傾した布の胴衣） */
      addRibbon(b, 'torso', 0.22, [
        [112, 56, 10.4], [105, 72, 10.0], [97, 88, 8.4], [92, 98, 6.6]
      ], EXTRA.robeBlue, EXTRA.robeBlue2, 'cloth', {
        strokeWidth: 2.0, inflate: 0.48, maxRadius: 11, textureAngle: 1.2
      });

      /* 右腕を大きく前へ振り上げる */
      addRibbon(b, 'arm_front', 0.26, [
        [110, 62, 6.0], [124, 54, 5.6], [140, 42, 4.4], [150, 32, 3.2]
      ], EXTRA.robeBlue, EXTRA.robeBlue2, 'cloth', { strokeWidth: 1.8, textureAngle: 0.9 });
      /* 左腕を後ろへ振り下げる */
      addRibbon(b, 'arm_back', 0.24, [
        [104, 64, 6.0], [88, 62, 5.6], [70, 68, 4.4], [56, 78, 3.2]
      ], EXTRA.robeBlue, EXTRA.robeBlue2, 'cloth', { strokeWidth: 1.8, textureAngle: -0.3 });

      /* 両手 */
      addPoly(b, 'hand_front', 0.30, ellipsePolygon(152, 30, 4.4, 4.2, 0.4, 16),
        PAL.skin, EXTRA.skinWarm2, 'skin', { strokeWidth: 1.4, inflate: 0.4, maxRadius: 4 });
      addPoly(b, 'hand_back', 0.30, ellipsePolygon(54, 80, 4.4, 4.2, -0.4, 16),
        PAL.skin, EXTRA.skinWarm2, 'skin', { strokeWidth: 1.4, inflate: 0.4, maxRadius: 4 });

      /* 腰の紐の陰影 */
      addLine(b, 'waist_sash', 0.60,
        sampleOpenSpline([[86, 96], [98, 100], [110, 94]], 3),
        EXTRA.robeTrim, 1.6, { opacity: 0.85, material: 'cloth', carve: 0.25 });

      /* 下段「止」：大地を蹴って進む足あと */
      addFittedRig(b, R.footStopRig, 'so_foot_', [64, 98, 136, 172], {}, {
        zRange: [0.42, 0.84]
      });

      /* 蹴り上げた土煙（2 粒） */
      addPoly(b, 'dust_1', 0.88, circlePolygon(60, 158, 5.0, 18),
        EXTRA.dustLight, EXTRA.dustMid, 'wood', {
          stroke: null, strokeWidth: 0, opacity: 0.7, inflate: 0.3, maxRadius: 5, inkRole: 'detail'
        });
      addPoly(b, 'dust_2', 0.89, circlePolygon(52, 146, 3.6, 16),
        EXTRA.dustLight, EXTRA.dustMid, 'wood', {
          stroke: null, strokeWidth: 0, opacity: 0.6, inflate: 0.3, maxRadius: 4, inkRole: 'detail'
        });

      /* 走りの勢いを示す風の線 */
      addLine(b, 'speed_1', 0.92,
        sampleOpenSpline([[74, 44], [58, 40], [48, 42]], 3),
        PAL.inkSoft, 1.3, { opacity: 0.55, taper: [0.6, 0.2] });
      addLine(b, 'speed_2', 0.93,
        sampleOpenSpline([[76, 126], [60, 128], [50, 134]], 3),
        PAL.inkSoft, 1.3, { opacity: 0.55, taper: [0.6, 0.2] });

      return finalizeFitted(b, [48.0, 24.4, 152.0, 175.6], { padding: 0 });
    }
  });

  /* ==========================================================================
   * 3. 歩（会意・甲骨文：前後に並ぶ 2 つの足あと「止」で一歩ずつ進む姿）
   * Stage 1 BBox: [61.5, 24.4, 138.5, 175.6] (77.0×151.2) 中心 (100.0, 100.0)
   * ========================================================================== */
  P.registerChar('歩', {
    meta: {
      grade: 2,
      group: 'motion',
      kind: 'compound',
      stage1Label: '甲骨文',
      officialMemo: '左右交互に踏み出した足あとを 2 つ並べ、一歩ずつ進む様子を表したかたち'
    },
    build: function () {
      var b = createBuilder('aho_');

      addGlow(b, 'ground_glow', 100, 168, 42, 11, PAL.earthShadow, 0.2);

      /* 1 つ目の足あと（やや左上）：踏み出した前足 */
      addFittedRig(b, R.footStopRig, 'aho_foot1_', [63, 26, 120, 96], {}, {
        zRange: [0.14, 0.52]
      });
      /* 2 つ目の足あと（やや右下）：追いかける後ろ足 */
      addFittedRig(b, R.footStopRig, 'aho_foot2_', [80, 102, 137, 174], {}, {
        zRange: [0.56, 0.88]
      });

      /* 足あとの接地影 */
      addPoly(b, 'shadow_1', 0.10, ellipsePolygon(92, 93, 24, 5.0, -0.05, 20),
        PAL.earthShadow, PAL.earthDark, 'wood', {
          stroke: null, strokeWidth: 0, opacity: 0.24, inflate: 0.2, maxRadius: 6, inkRole: 'detail'
        });
      addPoly(b, 'shadow_2', 0.50, ellipsePolygon(109, 171, 24, 5.0, 0.05, 20),
        PAL.earthShadow, PAL.earthDark, 'wood', {
          stroke: null, strokeWidth: 0, opacity: 0.24, inflate: 0.2, maxRadius: 6, inkRole: 'detail'
        });

      /* 足あとをつなぐ歩みの地面跡 */
      addPoly(b, 'tread_path', 0.54, ellipsePolygon(101, 98, 12, 4.6, -0.55, 18),
        EXTRA.dustLight, EXTRA.dustMid, 'wood', {
          stroke: null, strokeWidth: 0, opacity: 0.55, inflate: 0.24, maxRadius: 5, inkRole: 'detail'
        });

      /* 歩みの弾む動きを示す弧線 */
      addLine(b, 'step_arc_1', 0.90,
        sampleOpenSpline([[120, 78], [130, 86], [132, 98]], 3),
        PAL.inkSoft, 1.3, { opacity: 0.5, taper: [0.55, 0.25] });
      addLine(b, 'step_arc_2', 0.92,
        sampleOpenSpline([[66, 108], [64, 120], [68, 132]], 3),
        PAL.inkSoft, 1.3, { opacity: 0.5, taper: [0.55, 0.25] });
      /* 踏みしめた土の粒 */
      addPoly(b, 'dust_grain', 0.91, circlePolygon(74, 84, 2.6, 16),
        EXTRA.dustLight, EXTRA.dustMid, 'wood', {
          stroke: null, strokeWidth: 0, opacity: 0.6, inflate: 0.28, maxRadius: 4, inkRole: 'detail'
        });

      return finalizeFitted(b, [61.5, 24.4, 138.5, 175.6], { padding: 0 });
    }
  });

  /* ==========================================================================
   * 4. 止（象形・甲骨文：上向きの足指・土踏まず・かかとを備えた足あと）
   * Stage 1 BBox: [67.0, 24.4, 132.9, 175.6] (65.9×151.2) 中心 (100.0, 100.0)
   * ========================================================================== */
  P.registerChar('止', {
    meta: {
      grade: 2,
      group: 'motion',
      kind: 'picto',
      stage1Label: '甲骨文',
      officialMemo: '足指を上に向けて立つ、人の足の裏をかたどった足あとのかたち'
    },
    build: function () {
      var b = createBuilder('toma_');

      addGlow(b, 'ground_glow', 100, 168, 34, 10, PAL.earthShadow, 0.2);

      /* 足の輪郭リグをフルサイズで配置 */
      addFittedRig(b, R.footStopRig, 'toma_foot_', [67, 26, 133, 174], {}, {
        zRange: [0.12, 0.72]
      });

      /* 足指の 3 本の境目（親指〜小指） */
      addLine(b, 'toe_split_1', 0.76, sampleOpenSpline(
        [[84, 46], [86, 58], [88, 66]], 3), PAL.inkSoft, 1.3, { opacity: 0.72, material: 'skin' });
      addLine(b, 'toe_split_2', 0.77, sampleOpenSpline(
        [[101, 42], [102, 54], [102, 62]], 3), PAL.inkSoft, 1.3, { opacity: 0.72, material: 'skin' });
      addLine(b, 'toe_split_3', 0.78, sampleOpenSpline(
        [[116, 50], [115, 60], [113, 68]], 3), PAL.inkSoft, 1.3, { opacity: 0.72, material: 'skin' });

      /* 土踏まずのくぼみ（内側の影） */
      addLine(b, 'arch_shadow', 0.80, sampleOpenSpline(
        [[84, 96], [96, 108], [88, 128]], 3), PAL.earthShadow, 1.4, { opacity: 0.62 });
      /* かかとの丸みの光沢 */
      addLine(b, 'heel_hi', 0.84, sampleOpenSpline(
        [[108, 150], [114, 160], [110, 170]], 3), PAL.white, 1.1, {
          opacity: 0.55, material: 'skin', carve: 0.25
        });
      /* 足の甲の筋 */
      addLine(b, 'instep_line', 0.82, sampleOpenSpline(
        [[110, 74], [108, 100], [102, 122]], 3), EXTRA.skinWarm2, 1.2, {
          opacity: 0.55, material: 'skin', carve: 0.2
        });

      return finalizeFitted(b, [67.0, 24.4, 132.9, 175.6], { padding: 0 });
    }
  });

  /* ==========================================================================
   * 5. 道（形声・金文：辶＋首。意符「行」＝左右の道筋、音符「首」＝先導者の頭部）
   * Stage 1 BBox: [43.7, 24.4, 156.3, 175.6]
   *   semantic [43.7, 24.4, 156.3, 129.8] / phonetic [71.4, 28.1, 125.3, 175.6]
   * ========================================================================== */
  P.registerChar('道', {
    meta: {
      grade: 2,
      group: 'motion',
      kind: 'phono',
      stage1Label: '金文',
      officialMemo: '道筋「行」の中に、髪と大きな目を持つ先導者の頭「首」を置き、人が進む道を表したかたち'
    },
    phonoParts: function () {
      /* 意符「行」：左右の脇にのびる十字路の道筋 */
      var semB = createBuilder('michi_sem_');
      addGlow(semB, 'sem_glow', 100, 118, 52, 9, PAL.earthShadow, 0.16);

      addRibbon(semB, 'road_left', 0.14, [
        [57, 28, 8.6], [56, 76, 9.0], [57, 126, 7.4]
      ], EXTRA.roadMid, EXTRA.roadDark, 'wood', {
        strokeWidth: 2.0, inflate: 0.46, maxRadius: 12, textureAngle: 1.57
      });
      addRibbon(semB, 'road_left_branch', 0.18, [
        [56, 56, 6.2], [50, 48, 5.4], [44, 42, 4.2]
      ], EXTRA.roadMid, EXTRA.roadDark, 'wood', { strokeWidth: 1.8, textureAngle: 0.8 });
      addRibbon(semB, 'road_right', 0.14, [
        [143, 28, 8.6], [144, 76, 9.0], [143, 126, 7.4]
      ], EXTRA.roadMid, EXTRA.roadDark, 'wood', {
        strokeWidth: 2.0, inflate: 0.46, maxRadius: 12, textureAngle: 1.57
      });
      addRibbon(semB, 'road_right_branch', 0.18, [
        [144, 56, 6.2], [150, 48, 5.4], [156, 42, 4.2]
      ], EXTRA.roadMid, EXTRA.roadDark, 'wood', { strokeWidth: 1.8, textureAngle: -0.8 });

      /* 道に敷かれた角石（4 つ） */
      var stones = [
        [57, 44, 4.0, 4.4], [57, 98, 4.2, 4.6], [143, 46, 4.0, 4.4], [143, 100, 4.2, 4.6]
      ];
      for (var i = 0; i < stones.length; i++) {
        var st = stones[i];
        addPoly(semB, 'sem_stone_' + i, 0.28 + i * 0.02,
          ellipsePolygon(st[0], st[1], st[2], st[3], 0.1, 16),
          EXTRA.stoneTile, EXTRA.stoneTile2, 'wood', {
            strokeWidth: 1.3, inflate: 0.4, maxRadius: 5, inkRole: 'detail'
          });
      }
      /* 道の縁取り陰影 */
      addLine(semB, 'left_edge', 0.50, sampleOpenSpline(
        [[64, 34], [63, 80], [64, 122]], 4), EXTRA.roadDark, 1.4, { opacity: 0.62 });
      addLine(semB, 'right_edge', 0.52, sampleOpenSpline(
        [[136, 34], [137, 80], [136, 122]], 4), EXTRA.roadDark, 1.4, { opacity: 0.62 });
      addLine(semB, 'left_hi', 0.54, sampleOpenSpline(
        [[51, 36], [50, 80], [51, 120]], 4), EXTRA.roadHi, 1.1, {
          opacity: 0.7, carve: 0.24
        });

      /* 音符「首」：髪と大きな目を持つ先導者の頭部＋下へ続く首と足筋 */
      var phoB = createBuilder('michi_pho_');
      /* 豊かな髪（上部の房） */
      addPoly(phoB, 'hair_crown', 0.16, organicBlob({
        cx: 98, cy: 46, rx: 21, ry: 14, points: 30, seed: 17,
        harmonics: [{ freq: 3, amp: 0.05, phase: 0.5 }, { freq: 5, amp: 0.03, phase: 1.2 }]
      }), EXTRA.hairBrown, PAL.hair2, 'hair', {
        strokeWidth: 2.1, inflate: 0.5, maxRadius: 10, textureAngle: 0
      });
      /* 髪の毛束（3 房） */
      addRibbon(phoB, 'hair_strand_1', 0.20, [
        [98, 44, 6.4], [92, 34, 5.4], [86, 26, 3.2]
      ], EXTRA.hairBrown, PAL.hair2, 'hair', {
        capEnd: 'pointed', tipEndLen: 3.0, strokeWidth: 1.6, textureAngle: 1.9
      });
      addRibbon(phoB, 'hair_strand_2', 0.22, [
        [99, 42, 6.6], [99, 32, 5.6], [99, 24, 3.4]
      ], EXTRA.hairBrown, PAL.hair2, 'hair', {
        capEnd: 'pointed', tipEndLen: 3.0, strokeWidth: 1.6, textureAngle: 1.57
      });
      addRibbon(phoB, 'hair_strand_3', 0.24, [
        [100, 44, 6.4], [106, 34, 5.4], [112, 26, 3.2]
      ], EXTRA.hairBrown, PAL.hair2, 'hair', {
        capEnd: 'pointed', tipEndLen: 3.0, strokeWidth: 1.6, textureAngle: 1.2
      });
      /* 顔の輪郭 */
      addPoly(phoB, 'face', 0.30, organicBlob({
        cx: 98, cy: 86, rx: 22, ry: 27, points: 34, seed: 23,
        harmonics: [{ freq: 3, amp: 0.035, phase: 0.3 }, { freq: 4, amp: 0.02, phase: 2.1 }]
      }), PAL.skin, EXTRA.skinWarm2, 'skin', {
        strokeWidth: 2.2, inflate: 0.5, maxRadius: 12, textureAngle: 0
      });
      /* 大きな目（白目＋黒目） */
      addPoly(phoB, 'eye_white', 0.42, ellipsePolygon(98, 86, 13, 9.6, 0, 24),
        PAL.white, EXTRA.stoneHi, 'skin', { strokeWidth: 1.8, inflate: 0.4, maxRadius: 7 });
      addPoly(phoB, 'eye_iris', 0.48, circlePolygon(98, 86, 5.4, 20),
        PAL.inkDeep, PAL.hair2, 'skin', { strokeWidth: 1.4, inflate: 0.36, maxRadius: 5 });
      addLine(phoB, 'brow', 0.56, sampleOpenSpline(
        [[82, 68], [98, 62], [114, 68]], 3), PAL.inkDeep, 1.8, {
          opacity: 0.85, material: 'hair', carve: -0.35, taper: [0.7, 0.4]
        });
      /* 鼻・口の簡潔な線 */
      addLine(phoB, 'nose', 0.58, sampleOpenSpline(
        [[98, 92], [101, 102], [97, 108]], 3), EXTRA.skinWarm2, 1.3, {
          opacity: 0.7, material: 'skin', carve: 0.2
        });
      addLine(phoB, 'mouth', 0.60, sampleOpenSpline(
        [[88, 118], [98, 122], [108, 118]], 3), PAL.inkSoft, 1.6, {
          opacity: 0.8, material: 'skin', carve: -0.3
        });
      /* 下へ続く首 */
      addRibbon(phoB, 'neck', 0.64, [
        [98, 112, 10.4], [98, 136, 9.4], [98, 158, 8.2]
      ], PAL.skin, EXTRA.skinWarm2, 'skin', {
        strokeWidth: 2.0, inflate: 0.44, maxRadius: 10, textureAngle: 1.57
      });
      /* 首の下へ続く 2 本の足筋 */
      addRibbon(phoB, 'leg_left', 0.72, [
        [91, 150, 6.0], [89, 164, 5.4], [87, 176, 3.4]
      ], PAL.skin, EXTRA.skinWarm2, 'skin', {
        capEnd: 'round', strokeWidth: 1.7, textureAngle: 1.57
      });
      addRibbon(phoB, 'leg_right', 0.74, [
        [105, 150, 6.0], [107, 164, 5.4], [109, 176, 3.4]
      ], PAL.skin, EXTRA.skinWarm2, 'skin', {
        capEnd: 'round', strokeWidth: 1.7, textureAngle: 1.57
      });
      /* 首の陰影 */
      addLine(phoB, 'neck_shadow', 0.80, sampleOpenSpline(
        [[93, 124], [93, 146], [92, 164]], 3), EXTRA.skinWarm2, 1.3, {
          opacity: 0.66, material: 'skin', carve: 0.2
        });

      return [
        { role: 'semantic', part: '行', scene: R.fitShapesToBox(semB.shapes, [43.7, 24.4, 156.3, 129.8], { keepAspect: false, maxStretch: 2.4 }) },
        { role: 'phonetic', part: '首', scene: R.fitShapesToBox(phoB.shapes, [71.4, 28.1, 125.3, 175.6], { keepAspect: false, maxStretch: 2.4 }) }
      ];
    }
  });

  /* ==========================================================================
   * 6. 通（形声・金文：辶＋甬。意符「辵」＝進む道と足あと、音符「甬」＝吊り取っ手付きの青銅の鐘）
   * Stage 1 BBox: [6.1, 14.0, 194.0, 192.0]
   *   semantic [6.1, 24.0, 194.0, 192.0] / phonetic [58.1, 14.0, 147.9, 141.8]
   * ========================================================================== */
  P.registerChar('通', {
    meta: {
      grade: 2,
      group: 'motion',
      kind: 'phono',
      stage1Label: '金文',
      officialMemo: '道と足あと「辵」が大きく包み込み、中に吊り取っ手付きの青銅の鐘「甬」を置いたかたち'
    },
    phonoParts: function () {
      /* 意符「辵」：外周の道筋と進む足あと */
      var semB = createBuilder('tooru_sem_');
      addFittedRig(semB, R.walkRoadRig, 'tooru_road_', [8, 26, 192, 190], {}, {
        zRange: [0.10, 0.70]
      });
      /* 道に落ちた石と土煙で外周の表情を豊かに */
      addPoly(semB, 'sem_stone_1', 0.74, ellipsePolygon(28, 162, 4.6, 4.8, 0.1, 16),
        EXTRA.stoneTile, EXTRA.stoneTile2, 'wood', {
          strokeWidth: 1.3, inflate: 0.4, maxRadius: 5, inkRole: 'detail'
        });
      addPoly(semB, 'sem_stone_2', 0.76, ellipsePolygon(170, 160, 4.4, 4.8, -0.1, 16),
        EXTRA.stoneTile, EXTRA.stoneTile2, 'wood', {
          strokeWidth: 1.3, inflate: 0.4, maxRadius: 5, inkRole: 'detail'
        });
      addLine(semB, 'sem_edge_hi', 0.80, sampleOpenSpline(
        [[14, 60], [16, 120], [40, 178]], 4), EXTRA.roadHi, 1.2, {
          opacity: 0.68, carve: 0.24
        });
      addLine(semB, 'sem_edge_shadow', 0.82, sampleOpenSpline(
        [[30, 50], [26, 120], [56, 178]], 4), EXTRA.roadDark, 1.4, { opacity: 0.6 });

      /* 音符「甬」：吊り取っ手付きの中空の青銅の鐘・筒 */
      var phoB = createBuilder('tooru_pho_');
      addGlow(phoB, 'pho_glow', 103, 132, 30, 8, PAL.earthShadow, 0.16);

      /* 上部の吊り取っ手（輪） */
      addPoly(phoB, 'handle_outer', 0.14, ellipsePolygon(103, 28, 13, 10, 0, 24),
        EXTRA.bronzeLight, EXTRA.bronzeMid, 'gold', {
          strokeWidth: 2.0, inflate: 0.44, maxRadius: 7
        });
      addPoly(phoB, 'handle_hole', 0.18, ellipsePolygon(103, 28, 6.2, 4.4, 0, 20),
        EXTRA.bronzeDark, PAL.inkDeep, 'gold', {
          strokeWidth: 1.2, inflate: 0.26, maxRadius: 4, inkRole: 'detail'
        });
      /* 鐘の胴（中空の筒） */
      addPoly(phoB, 'bell_body', 0.24, roundedRectPolygon(70, 42, 66, 92, 12, 34),
        EXTRA.bronzeLight, EXTRA.bronzeDark, 'gold', {
          strokeWidth: 2.3, inflate: 0.54, maxRadius: 13, textureAngle: 1.57
        });
      addPoly(phoB, 'bell_hollow', 0.32, roundedRectPolygon(80, 54, 46, 68, 8, 28),
        EXTRA.bronzeDark, PAL.inkDeep, 'gold', {
          strokeWidth: 1.5, inflate: 0.3, maxRadius: 8, inkRole: 'detail'
        });
      /* 上部の口縁と下部の口縁（帯） */
      addRibbon(phoB, 'rim_top', 0.38, [
        [72, 50, 4.4], [103, 48, 4.8], [134, 50, 4.4]
      ], EXTRA.bronzeMid, EXTRA.bronzeDark, 'gold', {
        strokeWidth: 1.7, inflate: 0.4, maxRadius: 6, textureAngle: 0.03
      });
      addRibbon(phoB, 'rim_bottom', 0.42, [
        [72, 128, 4.4], [103, 130, 4.8], [134, 128, 4.4]
      ], EXTRA.bronzeMid, EXTRA.bronzeDark, 'gold', {
        strokeWidth: 1.7, inflate: 0.4, maxRadius: 6, textureAngle: 0.03
      });
      /* 胴の鋳造文様と艶 */
      addLine(phoB, 'bell_hi', 0.52, sampleOpenSpline(
        [[78, 60], [77, 90], [80, 120]], 4), EXTRA.bronzeHi, 1.3, {
          opacity: 0.72, carve: 0.25
        });
      addLine(phoB, 'bell_pat_1', 0.54, sampleOpenSpline(
        [[90, 66], [103, 76], [116, 66]], 3), EXTRA.bronzeMid, 1.4, {
          opacity: 0.8, taper: [0.7, 0.4]
        });
      addLine(phoB, 'bell_pat_2', 0.56, sampleOpenSpline(
        [[90, 112], [103, 122], [116, 112]], 3), EXTRA.bronzeMid, 1.4, {
          opacity: 0.8, taper: [0.7, 0.4]
        });
      addLine(phoB, 'bell_inner_shadow', 0.58, sampleOpenSpline(
        [[86, 60], [85, 88], [88, 116]], 3), PAL.inkDeep, 1.4, { opacity: 0.6 });

      return [
        { role: 'semantic', part: '辵', scene: R.fitShapesToBox(semB.shapes, [6.1, 24.0, 194.0, 192.0], { keepAspect: false, maxStretch: 2.4 }) },
        { role: 'phonetic', part: '甬', scene: R.fitShapesToBox(phoB.shapes, [58.1, 14.0, 147.9, 141.8], { keepAspect: false, maxStretch: 2.4 }) }
      ];
    }
  });

  /* ==========================================================================
   * 7. 遠（形声・単色墨：辶＋袁。道と足あと「辶」＋裾の長い旅衣「袁」の L 字構成）
   * Stage 1 BBox: [51.5, 24.9, 148.5, 175.1] (97.0×150.2) 中心 (100.0, 100.0)
   * ========================================================================== */
  P.registerChar('遠', {
    meta: {
      grade: 2,
      group: 'motion',
      kind: 'phono',
      stage1Label: '金文',
      officialMemo: '道と足あと「辶」に、裾の長い旅衣「袁」を添えて遠くへ行くことを表したかたち'
    },
    build: function () {
      var b = createBuilder('too_');

      addGlow(b, 'ground_glow', 100, 168, 48, 11, PAL.earthShadow, 0.2);

      /* 左〜下「辶」：めぐる道と足あと */
      addFittedRig(b, R.walkRoadRig, 'too_road_', [52, 28, 108, 174], {}, {
        zRange: [0.10, 0.56]
      });

      /* 右「袁」：裾の長い旅衣 */
      /* 襟の合わせ（上部の交差する衿） */
      addRibbon(b, 'robe_collar_l', 0.56, [
        [142, 42, 6.0], [130, 54, 6.4], [114, 66, 5.0]
      ], EXTRA.robeTrim, EXTRA.robeTrim2, 'cloth', {
        strokeWidth: 1.9, textureAngle: -0.7
      });
      addRibbon(b, 'robe_collar_r', 0.58, [
        [104, 40, 5.6], [116, 54, 6.6], [130, 62, 5.8]
      ], EXTRA.robeTrim, EXTRA.robeTrim2, 'cloth', {
        strokeWidth: 1.9, textureAngle: 0.6
      });
      /* 旅衣の胴（肩から裾へ長く流れる） */
      var robeBody = sampleClosedSpline([
        [110, 50], [140, 48], [148, 74], [144, 104], [148, 140],
        [142, 168], [116, 172], [106, 140], [112, 104], [104, 74]
      ], 5);
      addPoly(b, 'robe_body', 0.62, robeBody, EXTRA.robeBlue, EXTRA.robeBlue2, 'cloth', {
        strokeWidth: 2.2, inflate: 0.56, maxRadius: 14, textureAngle: 1.57
      });
      /* 帯（腰のしめ縄） */
      addRibbon(b, 'robe_sash', 0.70, [
        [109, 100, 4.2], [128, 104, 4.6], [147, 100, 4.2]
      ], EXTRA.robeTrim, EXTRA.robeTrim2, 'cloth', {
        strokeWidth: 1.6, textureAngle: 0.02
      });
      /* 裾の縁取り */
      addRibbon(b, 'robe_hem', 0.72, [
        [112, 166, 4.0], [128, 172, 4.4], [144, 166, 4.0]
      ], EXTRA.robeTrim, EXTRA.robeTrim2, 'cloth', { strokeWidth: 1.6 });
      /* 袖のひだ（左袖） */
      addRibbon(b, 'sleeve_l', 0.66, [
        [108, 62, 6.2], [98, 82, 6.0], [92, 100, 4.2]
      ], EXTRA.robeBlue, EXTRA.robeBlue2, 'cloth', { strokeWidth: 1.8, textureAngle: 1.2 });
      /* 衣の縦じわ 3 本 */
      addLine(b, 'robe_fold_1', 0.80, sampleOpenSpline(
        [[118, 62], [116, 110], [120, 162]], 4), EXTRA.robeBlue2, 1.4, { opacity: 0.66, material: 'cloth' });
      addLine(b, 'robe_fold_2', 0.82, sampleOpenSpline(
        [[130, 66], [132, 116], [130, 164]], 4), EXTRA.robeBlue2, 1.4, { opacity: 0.66, material: 'cloth' });
      addLine(b, 'robe_fold_3', 0.84, sampleOpenSpline(
        [[140, 74], [141, 120], [139, 162]], 4), EXTRA.robeBlue2, 1.3, { opacity: 0.6, material: 'cloth' });
      /* 衣の光沢 */
      addLine(b, 'robe_hi', 0.86, sampleOpenSpline(
        [[114, 58], [111, 100], [113, 150]], 4), EXTRA.robeHi, 1.2, {
          opacity: 0.66, material: 'cloth', carve: 0.25
        });

      return finalizeFitted(b, [51.5, 24.9, 148.5, 175.1], { padding: 0 });
    }
  });

  /* ==========================================================================
   * 8. 近（形声・金文：辶＋斤。意符「辶」＝道と足あと、音符「斤」＝左向きの刃の手斧）
   * Stage 1 BBox: [49.1, 24.2, 150.9, 175.8]
   *   semantic [49.1, 24.2, 96.4, 168.4] / phonetic [101.3, 33.3, 150.9, 175.8]
   * ========================================================================== */
  P.registerChar('近', {
    meta: {
      grade: 2,
      group: 'motion',
      kind: 'phono',
      stage1Label: '金文',
      officialMemo: '道と足あと「辶」に、手斧「斤」を添えて、身近に迫ることを表したかたち'
    },
    phonoParts: function () {
      /* 意符「辶」：細い左列にのびる道と、その下を進む足あと */
      var semB = createBuilder('chika_sem_');
      addGlow(semB, 'sem_glow', 72, 160, 24, 7, PAL.earthShadow, 0.16);
      addRibbon(semB, 'road_main', 0.14, [
        [72, 28, 7.2], [70, 74, 7.8], [68, 118, 7.2], [71, 152, 5.6]
      ], EXTRA.roadMid, EXTRA.roadDark, 'wood', {
        strokeWidth: 1.9, inflate: 0.44, maxRadius: 10, textureAngle: 1.57
      });
      addRibbon(semB, 'road_branch', 0.18, [
        [70, 60, 5.6], [60, 50, 5.0], [50, 42, 3.8]
      ], EXTRA.roadMid, EXTRA.roadDark, 'wood', { strokeWidth: 1.7, textureAngle: 0.85 });
      /* 道を進む足あと */
      addFittedRig(semB, R.footStopRig, 'chika_ft_', [52, 106, 94, 168], {}, {
        zRange: [0.30, 0.70]
      });
      /* 道の縁と敷き石 */
      addPoly(semB, 'sem_stone', 0.74, ellipsePolygon(70, 92, 4.0, 4.4, 0.1, 16),
        EXTRA.stoneTile, EXTRA.stoneTile2, 'wood', {
          strokeWidth: 1.3, inflate: 0.4, maxRadius: 5, inkRole: 'detail'
        });
      addLine(semB, 'sem_edge_hi', 0.78, sampleOpenSpline(
        [[65, 34], [63, 80], [66, 124]], 4), EXTRA.roadHi, 1.2, { opacity: 0.68, carve: 0.24 });
      addLine(semB, 'sem_edge_shadow', 0.80, sampleOpenSpline(
        [[78, 34], [76, 82], [78, 130]], 4), EXTRA.roadDark, 1.4, { opacity: 0.62 });

      /* 音符「斤」：左向きの刃と縦の木柄を備えた手斧 */
      var phoB = createBuilder('chika_pho_');
      addGlow(phoB, 'pho_glow', 124, 170, 24, 7, PAL.earthShadow, 0.16);
      addFittedRig(phoB, R.axeKinRig, 'chika_axe_', [102, 34, 151, 174], {}, {
        maxStretch: 2.6, zRange: [0.14, 0.70]
      });
      /* 刃の艶と柄の巻き縄 */
      addLine(phoB, 'blade_hi', 0.76, sampleOpenSpline(
        [[106, 62], [112, 94], [110, 126]], 4), EXTRA.ironHi, 1.3, {
          opacity: 0.74, carve: 0.25
        });
      addLine(phoB, 'blade_edge_shadow', 0.78, sampleOpenSpline(
        [[114, 66], [120, 96], [118, 124]], 4), EXTRA.ironDark, 1.4, { opacity: 0.62 });
      addLine(phoB, 'haft_wrap_1', 0.80, [[132, 96], [144, 92]], EXTRA.robeTrim, 1.2, {
        opacity: 0.8, material: 'cloth', carve: 0.2
      });
      addLine(phoB, 'haft_wrap_2', 0.82, [[132, 118], [144, 114]], EXTRA.robeTrim, 1.2, {
        opacity: 0.8, material: 'cloth', carve: 0.2
      });
      addLine(phoB, 'haft_wrap_3', 0.84, [[132, 140], [144, 136]], EXTRA.robeTrim, 1.2, {
        opacity: 0.8, material: 'cloth', carve: 0.2
      });

      return [
        { role: 'semantic', part: '辶', scene: R.fitShapesToBox(semB.shapes, [49.1, 24.2, 96.4, 168.4], { keepAspect: false, maxStretch: 2.4 }) },
        { role: 'phonetic', part: '斤', scene: R.fitShapesToBox(phoB.shapes, [101.3, 33.3, 150.9, 175.8], { keepAspect: false, maxStretch: 2.4 }) }
      ];
    }
  });

  /* ==========================================================================
   * 9. 週（形声・単色墨：辶＋周。めぐる道「辶」＋整然と区画された田畑と器口「周」）
   * Stage 1 BBox: [34.9, 31.0, 165.1, 169.0] (130.2×138.0) 中心 (100.0, 100.0)
   * ========================================================================== */
  P.registerChar('週', {
    meta: {
      grade: 2,
      group: 'motion',
      kind: 'phono',
      stage1Label: '金文',
      officialMemo: '道と足あと「辶」がめぐり、区画された田畑と器「周」を包み込んだかたち'
    },
    build: function () {
      var b = createBuilder('shuu_');

      addGlow(b, 'ground_glow', 100, 164, 56, 10, PAL.earthShadow, 0.18);

      /* 左〜下「辶」：めぐる道と足あと */
      addFittedRig(b, R.walkRoadRig, 'shuu_road_', [36, 34, 112, 168], {}, {
        zRange: [0.10, 0.54]
      });

      /* 右上「周」：外周を囲う枠（冂） */
      addRibbon(b, 'frame_top', 0.56, [
        [100, 40, 5.0], [131, 36, 5.2], [162, 40, 5.0]
      ], EXTRA.bambooMid, EXTRA.bambooDark, 'wood', { strokeWidth: 1.9, textureAngle: 0.03 });
      addRibbon(b, 'frame_left', 0.58, [
        [102, 40, 5.0], [102, 76, 5.0], [102, 112, 4.6]
      ], EXTRA.bambooMid, EXTRA.bambooDark, 'wood', { strokeWidth: 1.9, textureAngle: 1.57 });
      addRibbon(b, 'frame_right', 0.58, [
        [160, 40, 5.0], [160, 76, 5.0], [160, 112, 4.6]
      ], EXTRA.bambooMid, EXTRA.bambooDark, 'wood', { strokeWidth: 1.9, textureAngle: 1.57 });

      /* 内部の区画された田畑（2×2 の小区画） */
      var plots = [
        [108, 50, 24, 24], [134, 50, 22, 24], [108, 82, 24, 22], [134, 82, 22, 22]
      ];
      for (var i = 0; i < plots.length; i++) {
        var pl = plots[i];
        addPoly(b, 'field_plot_' + i, 0.62 + i * 0.02,
          roundedRectPolygon(pl[0], pl[1], pl[2], pl[3], 3.0, 20),
          i % 2 === 0 ? EXTRA.soilLight : EXTRA.soilMid,
          EXTRA.soilDark, 'wood', {
            strokeWidth: 1.5, inflate: 0.36, maxRadius: 6, inkRole: 'main'
          });
        /* 耕した畝の筋 */
        addLine(b, 'field_furrow_' + i, 0.70 + i * 0.02, [
          [pl[0] + 3, pl[1] + pl[3] * 0.5], [pl[0] + pl[2] - 3, pl[1] + pl[3] * 0.5]
        ], EXTRA.soilDark, 1.2, { opacity: 0.66 });
      }
      /* 中央の器口（小さい口） */
      addPoly(b, 'vessel_mouth', 0.70, roundedRectPolygon(118, 66, 28, 26, 5.0, 24),
        EXTRA.brickLight, EXTRA.brickMid, 'wood', {
          strokeWidth: 1.9, inflate: 0.44, maxRadius: 8, inkRole: 'main'
        });
      addPoly(b, 'vessel_hollow', 0.74, roundedRectPolygon(124, 72, 16, 14, 3.0, 18),
        EXTRA.brickDark, PAL.inkDeep, 'wood', {
          strokeWidth: 1.2, inflate: 0.24, maxRadius: 4, inkRole: 'detail'
        });

      /* 枠の陰影とめぐる気配の弧線 */
      addLine(b, 'frame_shadow', 0.84, sampleOpenSpline(
        [[108, 42], [108, 76], [108, 108]], 4), EXTRA.bambooDark, 1.4, { opacity: 0.64 });
      addLine(b, 'frame_hi', 0.86, sampleOpenSpline(
        [[154, 44], [154, 76], [154, 108]], 4), PAL.bambooLight, 1.2, {
          opacity: 0.7, carve: 0.24
        });
      addLine(b, 'round_arc', 0.88, sampleOpenSpline(
        [[52, 60], [46, 100], [58, 140]], 4), PAL.inkSoft, 1.3, { opacity: 0.5 });

      return finalizeFitted(b, [34.9, 31.0, 165.1, 169.0], { padding: 0 });
    }
  });

  /* ==========================================================================
   * 10. 来（象形・甲骨文：実った麦の株「來」。茎・穂・左右に垂れる葉と根）
   * Stage 1 BBox: [58.4, 20.1, 142.0, 179.1] (83.6×159.0) 中心 (100.2, 99.6)
   * ========================================================================== */
  P.registerChar('来', {
    meta: {
      grade: 2,
      group: 'motion',
      kind: 'picto',
      stage1Label: '甲骨文',
      officialMemo: 'まっすぐに伸びた 1 本の麦の茎と、実った穂・左右に垂れる葉と根をかたどった麦の株のかたち'
    },
    build: function () {
      var b = createBuilder('rai_');

      addGlow(b, 'ground_glow', 100, 174, 40, 9, PAL.earthShadow, 0.2);

      /* まっすぐ立つ麦の茎 */
      addRibbon(b, 'stalk', 0.16, [
        [100, 176, 4.2], [100, 130, 4.8], [99, 84, 5.0], [100, 42, 4.4]
      ], EXTRA.stalkGreen, EXTRA.stalkGreen2, 'foliage', {
        strokeWidth: 1.9, inflate: 0.46, maxRadius: 8, textureAngle: 1.57
      });

      /* 上部の穂（麦の実） */
      var grains = [
        { id: 'grain_top', cx: 100, cy: 30, rx: 5.0, ry: 9.6, rot: 0 },
        { id: 'grain_ul', cx: 92, cy: 36, rx: 4.6, ry: 8.4, rot: -0.45 },
        { id: 'grain_ur', cx: 108, cy: 36, rx: 4.6, ry: 8.4, rot: 0.45 },
        { id: 'grain_ll', cx: 89, cy: 48, rx: 4.4, ry: 8.0, rot: -0.7 },
        { id: 'grain_lr', cx: 111, cy: 48, rx: 4.4, ry: 8.0, rot: 0.7 },
        { id: 'grain_bl', cx: 93, cy: 22, rx: 3.6, ry: 6.4, rot: -0.3 },
        { id: 'grain_br', cx: 107, cy: 22, rx: 3.6, ry: 6.4, rot: 0.3 }
      ];
      for (var i = 0; i < grains.length; i++) {
        var g = grains[i];
        addPoly(b, g.id, 0.30 + i * 0.04, teardropPolygon({
          cx: g.cx, cy: g.cy, rx: g.rx, ry: g.ry, rotDeg: g.rot * 180 / Math.PI, points: 20
        }), EXTRA.wheatGold, EXTRA.wheatGold2, 'foliage', {
          strokeWidth: 1.7, inflate: 0.44, maxRadius: 6, textureAngle: g.rot
        });
      }
      /* 穂の芒の筋 */
      addLine(b, 'grain_vein_1', 0.66, [[100, 22], [100, 38]], EXTRA.wheatGold2, 1.2, { opacity: 0.7 });
      addLine(b, 'grain_vein_2', 0.68, [[93, 30], [91, 44]], EXTRA.wheatGold2, 1.2, { opacity: 0.7 });
      addLine(b, 'grain_vein_3', 0.70, [[107, 30], [109, 44]], EXTRA.wheatGold2, 1.2, { opacity: 0.7 });

      /* 上部で左右に広がる麦の葉 */
      addRibbon(b, 'leaf_ul', 0.22, [
        [100, 52, 4.8], [86, 38, 4.4], [70, 26, 2.6]
      ], EXTRA.stalkGreen, EXTRA.stalkGreen2, 'foliage', {
        capEnd: 'pointed', tipEndLen: 3.4, strokeWidth: 1.8, textureAngle: 2.4
      });
      addRibbon(b, 'leaf_ur', 0.22, [
        [100, 52, 4.8], [114, 38, 4.4], [130, 26, 2.6]
      ], EXTRA.stalkGreen, EXTRA.stalkGreen2, 'foliage', {
        capEnd: 'pointed', tipEndLen: 3.4, strokeWidth: 1.8, textureAngle: 0.74
      });
      addRibbon(b, 'leaf_ml', 0.26, [
        [100, 76, 4.6], [80, 76, 4.2], [61, 70, 2.4]
      ], EXTRA.stalkGreen, EXTRA.stalkGreen2, 'foliage', {
        capEnd: 'pointed', tipEndLen: 3.2, strokeWidth: 1.8, textureAngle: 3.0
      });
      addRibbon(b, 'leaf_mr', 0.26, [
        [100, 76, 4.6], [120, 76, 4.2], [139, 70, 2.4]
      ], EXTRA.stalkGreen, EXTRA.stalkGreen2, 'foliage', {
        capEnd: 'pointed', tipEndLen: 3.2, strokeWidth: 1.8, textureAngle: 0.14
      });

      /* 下部で垂れる葉と根 */
      addRibbon(b, 'leaf_bl', 0.34, [
        [100, 112, 4.8], [84, 136, 4.2], [66, 166, 2.6]
      ], EXTRA.stalkGreen, EXTRA.stalkGreen2, 'foliage', {
        capEnd: 'pointed', tipEndLen: 3.4, strokeWidth: 1.8, textureAngle: 2.1
      });
      addRibbon(b, 'leaf_br', 0.34, [
        [100, 112, 4.8], [116, 136, 4.2], [134, 166, 2.6]
      ], EXTRA.stalkGreen, EXTRA.stalkGreen2, 'foliage', {
        capEnd: 'pointed', tipEndLen: 3.4, strokeWidth: 1.8, textureAngle: 1.04
      });
      addRibbon(b, 'root_l', 0.30, [
        [100, 142, 3.8], [88, 160, 3.2], [78, 176, 2.0]
      ], EXTRA.soilMid, EXTRA.soilDark, 'foliage', {
        capEnd: 'pointed', tipEndLen: 2.6, strokeWidth: 1.6, textureAngle: 2.0
      });
      addRibbon(b, 'root_r', 0.30, [
        [100, 142, 3.8], [112, 160, 3.2], [122, 176, 2.0]
      ], EXTRA.soilMid, EXTRA.soilDark, 'foliage', {
        capEnd: 'pointed', tipEndLen: 2.6, strokeWidth: 1.6, textureAngle: 1.14
      });

      /* 葉の葉脈（陰影） */
      addLine(b, 'vein_l', 0.78, sampleOpenSpline([[98, 110], [86, 136], [70, 162]], 4),
        EXTRA.stalkGreen2, 1.2, { opacity: 0.62 });
      addLine(b, 'vein_r', 0.80, sampleOpenSpline([[102, 110], [114, 136], [130, 162]], 4),
        EXTRA.stalkGreen2, 1.2, { opacity: 0.62 });
      addLine(b, 'stalk_hi', 0.82, sampleOpenSpline([[96, 60], [95, 100], [96, 140]], 4),
        PAL.leafFresh, 1.1, { opacity: 0.6, carve: 0.24 });

      return finalizeFitted(b, [58.4, 20.1, 142.0, 179.1], { padding: 0 });
    }
  });

  /* ==========================================================================
   * 11. 帰（会意・金文：段状の土盛りと足「止」、塵を払う竹ぼうき「帚」）
   * Stage 1 BBox: [52.4, 18.8, 149.5, 181.2] (97.1×162.4) 中心 (101.0, 100.0)
   * ========================================================================== */
  P.registerChar('帰', {
    meta: {
      grade: 2,
      group: 'motion',
      kind: 'compound',
      stage1Label: '金文',
      officialMemo: '段状に積まれた陣地と帰り着く足「止」、塵を払う竹ぼうきと布「帚」を並べたかたち'
    },
    build: function () {
      var b = createBuilder('kae_');

      addGlow(b, 'ground_glow', 100, 174, 50, 10, PAL.earthShadow, 0.2);

      /* 左上「𠂤」：段状に積み上がった土盛り・陣地 */
      var terraces = [
        { id: 'terrace_top', x: 58, y: 22, w: 30, h: 14 },
        { id: 'terrace_mid', x: 55, y: 39, w: 36, h: 14 },
        { id: 'terrace_low', x: 52, y: 56, w: 42, h: 15 }
      ];
      for (var i = 0; i < terraces.length; i++) {
        var tr = terraces[i];
        addPoly(b, tr.id, 0.14 + i * 0.06, roundedRectPolygon(tr.x, tr.y, tr.w, tr.h, 4.0, 22),
          EXTRA.soilLight, EXTRA.soilDark, 'wood', {
            strokeWidth: 1.9, inflate: 0.48, maxRadius: 10, textureAngle: 0.02
          });
      }
      addLine(b, 'terrace_line_1', 0.40, [[62, 28], [84, 27]], EXTRA.soilDark, 1.2, { opacity: 0.66 });
      addLine(b, 'terrace_line_2', 0.42, [[59, 45], [87, 44]], EXTRA.soilDark, 1.2, { opacity: 0.66 });
      addLine(b, 'terrace_line_3', 0.44, [[56, 62], [90, 61]], EXTRA.soilDark, 1.2, { opacity: 0.66 });

      /* 左下「止」：帰り着く足あと */
      addFittedRig(b, R.footStopRig, 'kae_ft_', [54, 96, 90, 178], {}, {
        maxStretch: 1.9, zRange: [0.30, 0.68]
      });

      /* 右「帚」：塵を払う竹ぼうき */
      addRibbon(b, 'broom_handle', 0.48, [
        [112, 24, 4.2], [116, 56, 4.6], [121, 86, 4.8]
      ], EXTRA.bambooMid, EXTRA.bambooDark, 'wood', {
        strokeWidth: 1.8, inflate: 0.44, maxRadius: 8, textureAngle: 1.4
      });
      /* 束ねる紐 */
      addPoly(b, 'broom_band', 0.54, roundedRectPolygon(110, 82, 24, 9, 3.0, 20),
        EXTRA.straw, EXTRA.soilMid, 'cloth', {
          strokeWidth: 1.6, inflate: 0.38, maxRadius: 6, textureAngle: 0.02, inkRole: 'detail'
        });
      /* 箒の穂先（5 本の竹ひご） */
      var bristles = [
        { id: 'bristle_1', pts: [[120, 92, 3.6], [112, 122, 3.4], [102, 152, 2.2]] },
        { id: 'bristle_2', pts: [[121, 92, 3.6], [117, 124, 3.4], [111, 156, 2.2]] },
        { id: 'bristle_3', pts: [[122, 92, 3.6], [122, 126, 3.4], [122, 158, 2.2]] },
        { id: 'bristle_4', pts: [[123, 92, 3.6], [128, 124, 3.4], [133, 156, 2.2]] },
        { id: 'bristle_5', pts: [[124, 92, 3.6], [134, 122, 3.4], [144, 150, 2.2]] }
      ];
      for (var j = 0; j < bristles.length; j++) {
        addRibbon(b, bristles[j].id, 0.58 + j * 0.02, bristles[j].pts,
          EXTRA.bambooMid, EXTRA.bambooDark, 'wood', {
            capEnd: 'pointed', tipEndLen: 3.0, strokeWidth: 1.6, textureAngle: 1.5
          });
      }
      /* 箒の払う布帯（2 本） */
      addRibbon(b, 'cloth_tail_1', 0.74, [
        [110, 158, 7.0], [126, 166, 8.0], [144, 178, 4.4]
      ], PAL.clothWarm, PAL.clothWarm2, 'cloth', {
        capEnd: 'pointed', tipEndLen: 3.6, strokeWidth: 1.9, textureAngle: 0.5
      });
      addRibbon(b, 'cloth_tail_2', 0.76, [
        [136, 150, 5.6], [146, 162, 5.8], [142, 178, 3.0]
      ], PAL.clothWarm, PAL.clothWarm2, 'cloth', {
        capEnd: 'pointed', tipEndLen: 3.2, strokeWidth: 1.8, textureAngle: 1.2
      });

      /* 竹ひごの筋と束の陰影 */
      addLine(b, 'bristle_line_1', 0.84, [[118, 96], [110, 148]], EXTRA.bambooDark, 1.2, { opacity: 0.64 });
      addLine(b, 'bristle_line_2', 0.86, [[126, 96], [134, 144]], EXTRA.bambooDark, 1.2, { opacity: 0.64 });
      addLine(b, 'band_hi', 0.88, [[114, 84], [130, 84]], PAL.white, 1.0, {
        opacity: 0.5, material: 'cloth', carve: 0.24
      });

      return finalizeFitted(b, [52.4, 18.8, 149.5, 181.2], { padding: 0 });
    }
  });

  /* ==========================================================================
   * 12. 後（会意・甲骨文：幺＋夂。左の彳なしの極スリム縦長骨格）
   * Stage 1 BBox: [76.1, 24.4, 123.9, 175.6] (47.8×151.2) ※ w<=80 && h>=110 必須
   * ========================================================================== */
  P.registerChar('後', {
    meta: {
      grade: 2,
      group: 'motion',
      kind: 'compound',
      stage1Label: '甲骨文',
      officialMemo: '先へ進む人を後ろから追いかける足「夂」に、細い撚り糸「幺」を添えたかたち'
    },
    build: function () {
      var b = createBuilder('noho_');

      addGlow(b, 'ground_glow', 100, 172, 22, 8, PAL.earthShadow, 0.18);

      /* 上段「幺」：細い撚り糸の束をスリムに配置 */
      addFittedRig(b, R.silkSkeinRig, 'noho_silk_', [82, 26, 118, 96], {}, {
        zRange: [0.10, 0.40]
      });

      /* 下段「夂」：後ろへ引きずる下向きの足 */
      addRibbon(b, 'leg_main', 0.48, [
        [102, 100, 6.6], [98, 124, 6.8], [90, 146, 6.2], [80, 164, 4.2]
      ], EXTRA.robeBlue, EXTRA.robeBlue2, 'cloth', {
        strokeWidth: 2.0, inflate: 0.48, maxRadius: 9, textureAngle: 1.3
      });
      addRibbon(b, 'leg_spur', 0.52, [
        [99, 136, 5.4], [110, 150, 5.2], [118, 164, 4.6], [121, 174, 2.8]
      ], EXTRA.robeBlue, EXTRA.robeBlue2, 'cloth', {
        capEnd: 'pointed', tipEndLen: 3.0, strokeWidth: 1.9, textureAngle: 0.9
      });
      /* 引きずる足先 */
      addRibbon(b, 'foot_tip', 0.56, [
        [84, 160, 4.8], [79, 170, 4.2], [76, 176, 2.4]
      ], EXTRA.robeTrim, EXTRA.robeTrim2, 'cloth', {
        capEnd: 'pointed', tipEndLen: 2.8, strokeWidth: 1.8, textureAngle: 1.1
      });

      /* 足の陰影とひだ */
      addLine(b, 'leg_shadow', 0.74, sampleOpenSpline([[108, 106], [104, 130], [96, 150]], 4),
        EXTRA.robeBlue2, 1.4, { opacity: 0.68, material: 'cloth' });
      addLine(b, 'leg_fold', 0.76, sampleOpenSpline([[94, 112], [90, 136], [82, 158]], 4),
        EXTRA.robeBlue2, 1.2, { opacity: 0.6, material: 'cloth' });
      addLine(b, 'ankle_line', 0.80, [[104, 146], [114, 154]], EXTRA.robeTrim, 1.3, {
        opacity: 0.78, material: 'cloth', carve: 0.22
      });
      addLine(b, 'leg_hi', 0.82, sampleOpenSpline([[100, 104], [95, 128], [86, 148]], 4),
        EXTRA.robeHi, 1.1, { opacity: 0.6, material: 'cloth', carve: 0.24 });

      return finalizeFitted(b, [76.1, 24.4, 123.9, 175.6], { padding: 0 });
    }
  });

  /* ==========================================================================
   * 13. 前（会意・金文：止＋舟。右の刂なしのスリム縦長骨格）
   * Stage 1 BBox: [69.1, 24.4, 130.9, 175.6] (61.8×151.2) ※ w<=90 && h>=110 必須
   * ========================================================================== */
  P.registerChar('前', {
    meta: {
      grade: 2,
      group: 'motion',
      kind: 'compound',
      stage1Label: '金文',
      officialMemo: '進む足「止」が小舟「舟」に乗って前へ進む様子を表したかたち'
    },
    build: function () {
      var b = createBuilder('zen_');

      addGlow(b, 'ground_glow', 100, 170, 28, 8, PAL.earthShadow, 0.18);

      /* 上段「止」：前へ進む足あと */
      addFittedRig(b, R.footStopRig, 'zen_ft_', [72, 26, 128, 88], {}, {
        zRange: [0.10, 0.40]
      });

      /* 下段「舟」：縦向きの木の小舟 */
      addFittedRig(b, R.boatRig, 'zen_boat_', [70, 92, 130, 174], {}, {
        zRange: [0.44, 0.80]
      });

      /* 舟を囲む水のさざ波（陰影ライン） */
      addLine(b, 'ripple_l', 0.84, sampleOpenSpline([[72, 160], [82, 168], [96, 170]], 3),
        EXTRA.waterMid2, 1.3, { opacity: 0.66 });
      addLine(b, 'ripple_r', 0.85, sampleOpenSpline([[104, 170], [118, 168], [128, 160]], 3),
        EXTRA.waterMid2, 1.3, { opacity: 0.66 });
      /* 舟の舷（ふなべり）の筋 */
      addLine(b, 'gunwale_line', 0.86, sampleOpenSpline([[84, 100], [100, 96], [116, 100]], 3),
        PAL.woodHi, 1.2, { opacity: 0.7, carve: 0.24 });
      addLine(b, 'keel_shadow', 0.88, sampleOpenSpline([[94, 112], [96, 144], [100, 172]], 3),
        PAL.woodDark, 1.3, { opacity: 0.62 });

      return finalizeFitted(b, [69.1, 24.4, 130.9, 175.6], { padding: 0 });
    }
  });

  /* ==========================================================================
   * 14. 引（会意・金文：しなる弓「弓」＋ぴんと引き絞られた弓弦の縦線「丨」）
   * Stage 1 BBox: [60.8, 26.7, 139.2, 173.3] (78.4×146.6) ※ minShapes 6
   * ========================================================================== */
  P.registerChar('引', {
    meta: {
      grade: 2,
      group: 'motion',
      kind: 'compound',
      stage1Label: '金文',
      officialMemo: '力強くしなる弓と、ぴんと引き絞られた弓弦の線を並べたかたち'
    },
    build: function () {
      var b = createBuilder('in_');

      addGlow(b, 'ground_glow', 100, 168, 34, 8, PAL.earthShadow, 0.2);

      /* 左〜中央「弓」：しなる弓身 */
      addFittedRig(b, R.bowRig, 'in_bow_', [62, 30, 106, 172], {}, {
        maxStretch: 1.7, zRange: [0.12, 0.62]
      });

      /* 右「丨」：ぴんと真っ直ぐ引き絞られた弓弦 */
      addRibbon(b, 'string_straight', 0.70, [
        [130, 30, 3.0], [131, 100, 3.2], [130, 170, 3.0]
      ], EXTRA.robeTrim, EXTRA.robeTrim2, 'cloth', {
        strokeWidth: 1.5, inflate: 0.3, maxRadius: 5, textureAngle: 1.57
      });
      /* 弦を引き絞る 2 本のたわみ（上・下の弦） */
      addRibbon(b, 'string_pull_top', 0.66, [
        [96, 40, 2.6], [114, 68, 2.8], [130, 98, 3.0]
      ], EXTRA.robeTrim, EXTRA.robeTrim2, 'cloth', {
        strokeWidth: 1.4, inflate: 0.26, maxRadius: 4, textureAngle: 0.9
      });
      addRibbon(b, 'string_pull_bot', 0.68, [
        [96, 160, 2.6], [114, 132, 2.8], [130, 102, 3.0]
      ], EXTRA.robeTrim, EXTRA.robeTrim2, 'cloth', {
        strokeWidth: 1.4, inflate: 0.26, maxRadius: 4, textureAngle: 2.2
      });
      /* 弦を留める鳴り口（小片） */
      addPoly(b, 'nock', 0.74, ellipsePolygon(131, 100, 5.0, 6.2, 0, 18),
        PAL.gold, PAL.gold2, 'gold', {
          strokeWidth: 1.5, inflate: 0.4, maxRadius: 5, inkRole: 'detail'
        });

      /* 弓の握り革の巻き筋 */
      addLine(b, 'grip_wrap_1', 0.82, [[72, 92], [92, 90]], PAL.goldHi, 1.2, {
        opacity: 0.82, material: 'cloth', carve: 0.22
      });
      addLine(b, 'grip_wrap_2', 0.84, [[72, 100], [92, 98]], PAL.goldHi, 1.2, {
        opacity: 0.82, material: 'cloth', carve: 0.22
      });
      /* 弦の張りの陰影 */
      addLine(b, 'string_shadow', 0.86, [[126, 40], [127, 100], [126, 162]], EXTRA.robeTrim2, 1.2, {
        opacity: 0.7, material: 'cloth'
      });

      return finalizeFitted(b, [60.8, 26.7, 139.2, 173.3], { padding: 0 });
    }
  });

  /* ==========================================================================
   * 15. 切（形声・金文：刀＋七。意符「刀」＝左向きの刃物、音符「七」＝縦木を横刃で断つ十字）
   * Stage 1 BBox: [50.5, 24.4, 149.6, 175.5]
   *   semantic [87.3, 24.4, 149.6, 175.5] / phonetic [50.5, 27.9, 99.4, 86.7]
   * ========================================================================== */
  P.registerChar('切', {
    meta: {
      grade: 2,
      group: 'motion',
      kind: 'phono',
      stage1Label: '金文',
      officialMemo: '縦の木を横の刃で断ち切る印「七」に、刃物「刀」を添えて切ることを表したかたち'
    },
    phonoParts: function () {
      /* 意符「刀」：左向きの鋭い刃と曲がる峰の刃物 */
      var semB = createBuilder('kiru_sem_');
      addGlow(semB, 'sem_glow', 118, 170, 26, 7, PAL.earthShadow, 0.16);
      addFittedRig(semB, R.bladeKnifeRig, 'kiru_knife_', [88, 26, 149, 174], {}, {
        maxStretch: 2.6, zRange: [0.12, 0.66]
      });
      /* 刃の艶・峰の陰影・柄の巻き */
      addLine(semB, 'blade_hi', 0.74, sampleOpenSpline([[96, 60], [102, 96], [100, 132]], 4),
        EXTRA.ironHi, 1.3, { opacity: 0.74, carve: 0.25 });
      addLine(semB, 'blade_back_shadow', 0.76, sampleOpenSpline([[112, 56], [118, 96], [114, 136]], 4),
        EXTRA.ironDark, 1.4, { opacity: 0.62 });
      addLine(semB, 'hilt_wrap_1', 0.80, [[124, 140], [140, 136]], EXTRA.robeTrim, 1.2, {
        opacity: 0.8, material: 'cloth', carve: 0.2
      });
      addLine(semB, 'hilt_wrap_2', 0.82, [[124, 156], [140, 152]], EXTRA.robeTrim, 1.2, {
        opacity: 0.8, material: 'cloth', carve: 0.2
      });
      addLine(semB, 'blade_tip', 0.84, [[92, 44], [104, 34]], EXTRA.ironMid, 1.2, { opacity: 0.7 });

      /* 音符「七」：縦木を横刃でスパッと断ち切る十字印 */
      var phoB = createBuilder('kiru_pho_');
      addGlow(phoB, 'pho_glow', 74, 82, 22, 6, PAL.earthShadow, 0.14);
      /* 縦の木杭 */
      addRibbon(phoB, 'stake', 0.20, [
        [76, 30, 5.6], [76, 56, 5.8], [77, 78, 5.8], [78, 86, 4.2]
      ], PAL.woodMid, PAL.woodDark, 'wood', {
        strokeWidth: 1.9, inflate: 0.46, maxRadius: 8, textureAngle: 1.57
      });
      /* 横に振り抜く刃 */
      addRibbon(phoB, 'cross_blade', 0.40, [
        [54, 56, 5.6], [76, 53, 6.2], [96, 52, 4.4]
      ], EXTRA.ironLight, EXTRA.ironDark, 'gold', {
        capStart: 'pointed', tipStartLen: 3.4, capEnd: 'pointed', tipEndLen: 3.2,
        strokeWidth: 1.9, inflate: 0.44, maxRadius: 7, textureAngle: 0.05
      });
      /* 断ち切った切れ込み */
      addLine(phoB, 'cut_notch_1', 0.56, [[68, 50], [70, 60]], PAL.inkDeep, 1.4, { opacity: 0.7 });
      addLine(phoB, 'cut_notch_2', 0.58, [[84, 49], [86, 59]], PAL.inkDeep, 1.4, { opacity: 0.7 });
      addLine(phoB, 'blade_hi', 0.62, [[62, 54], [92, 50]], EXTRA.ironHi, 1.2, {
        opacity: 0.74, carve: 0.24
      });
      addLine(phoB, 'stake_grain', 0.64, [[74, 66], [77, 84]], PAL.woodDark, 1.2, { opacity: 0.66 });

      return [
        { role: 'semantic', part: '刀', scene: R.fitShapesToBox(semB.shapes, [87.3, 24.4, 149.6, 175.5], { keepAspect: false, maxStretch: 2.4 }) },
        { role: 'phonetic', part: '七', scene: R.fitShapesToBox(phoB.shapes, [50.5, 27.9, 99.4, 86.7], { keepAspect: false, maxStretch: 2.4 }) }
      ];
    }
  });

  /* ==========================================================================
   * 16. 分（会意・甲骨文：八の字に分かれ開く 2 片＋それを切り分ける刃物「刀」）
   * Stage 1 BBox: [54.7, 16.6, 151.2, 181.5] (96.5×164.9) 中心 (103.0, 99.1)
   * ========================================================================== */
  P.registerChar('分', {
    meta: {
      grade: 2,
      group: 'motion',
      kind: 'compound',
      stage1Label: '甲骨文',
      officialMemo: '二つに分かれ開く木片と、それを切り分ける刃物「刀」を上下に重ねたかたち'
    },
    build: function () {
      var b = createBuilder('bun_');

      addGlow(b, 'ground_glow', 103, 174, 46, 10, PAL.earthShadow, 0.2);

      /* 上段「八」：左右へ八の字にパッと分かれ開く 2 片 */
      addRibbon(b, 'split_l', 0.16, [
        [100, 24, 6.0], [86, 40, 6.4], [70, 56, 5.2], [58, 68, 3.4]
      ], EXTRA.robeBlue, EXTRA.robeBlue2, 'cloth', {
        capEnd: 'pointed', tipEndLen: 3.6, strokeWidth: 2.0, inflate: 0.48, maxRadius: 9, textureAngle: 2.2
      });
      addRibbon(b, 'split_r', 0.16, [
        [100, 24, 6.0], [116, 40, 6.4], [132, 56, 5.2], [144, 68, 3.4]
      ], EXTRA.robeBlue, EXTRA.robeBlue2, 'cloth', {
        capEnd: 'pointed', tipEndLen: 3.6, strokeWidth: 2.0, inflate: 0.48, maxRadius: 9, textureAngle: 0.94
      });
      /* 割れた木片（断面の小片 2 つ）を八の字の先へ飛ばす */
      addPoly(b, 'shard_l', 0.28, leafPolygon({
        x: 56, y: 76, len: 20, width: 10, angleDeg: 142, bend: 2.0, steps: 10
      }), PAL.woodLight, PAL.woodDark, 'wood', {
        strokeWidth: 1.7, inflate: 0.42, maxRadius: 6, textureAngle: 2.3
      });
      addPoly(b, 'shard_r', 0.28, leafPolygon({
        x: 144, y: 76, len: 20, width: 10, angleDeg: 38, bend: -2.0, steps: 10
      }), PAL.woodLight, PAL.woodDark, 'wood', {
        strokeWidth: 1.7, inflate: 0.42, maxRadius: 6, textureAngle: 0.84
      });
      /* 割れ目の動きを示す 2 本の筋 */
      addLine(b, 'split_line_l', 0.44, sampleOpenSpline([[100, 28], [88, 42], [76, 54]], 3),
        EXTRA.robeHi, 1.2, { opacity: 0.66, material: 'cloth', carve: 0.24 });
      addLine(b, 'split_line_r', 0.45, sampleOpenSpline([[100, 28], [112, 42], [124, 54]], 3),
        EXTRA.robeHi, 1.2, { opacity: 0.66, material: 'cloth', carve: 0.24 });

      /* 下段「刀」：切り分ける刃物 */
      addFittedRig(b, R.bladeKnifeRig, 'bun_knife_', [66, 84, 138, 172], {}, {
        maxStretch: 1.7, zRange: [0.50, 0.86]
      });
      /* 刃物の進む切り線と木っ端 */
      addLine(b, 'cut_trail', 0.90, sampleOpenSpline([[64, 92], [96, 88], [140, 90]], 4),
        PAL.inkSoft, 1.3, { opacity: 0.55, taper: [0.5, 0.25] });
      addPoly(b, 'chip_1', 0.92, circlePolygon(72, 112, 3.2, 16),
        EXTRA.soilLight, EXTRA.soilMid, 'wood', {
          stroke: null, strokeWidth: 0, opacity: 0.7, inflate: 0.3, maxRadius: 4, inkRole: 'detail'
        });
      addPoly(b, 'chip_2', 0.93, circlePolygon(134, 108, 2.8, 16),
        EXTRA.soilLight, EXTRA.soilMid, 'wood', {
          stroke: null, strokeWidth: 0, opacity: 0.7, inflate: 0.3, maxRadius: 4, inkRole: 'detail'
        });

      return finalizeFitted(b, [54.7, 16.6, 151.2, 181.5], { padding: 0 });
    }
  });

  /* ==========================================================================
   * 17. 作（象形・単色墨：甲骨文「乍」単独骨格。左の亻なし。木材に刃で斜めに刻み目を入れる）
   * Stage 1 BBox: [50.0, 23.8, 150.9, 175.6] (100.9×151.8) 中心 (100.5, 99.7)
   * ========================================================================== */
  P.registerChar('作', {
    meta: {
      grade: 2,
      group: 'motion',
      kind: 'picto',
      stage1Label: '甲骨文',
      officialMemo: '木の枝や丸太に刃を斜めに打ち込んで、刻み目やほぞを作り出す工作のかたち'
    },
    build: function () {
      var b = createBuilder('tsuku_');

      addGlow(b, 'ground_glow', 100, 170, 46, 10, PAL.earthShadow, 0.2);

      /* 中央に立つ木材（丸太・木の枝） */
      addRibbon(b, 'timber', 0.14, [
        [88, 26, 10.0], [88, 78, 10.6], [88, 136, 10.0], [88, 172, 8.0]
      ], PAL.woodMid, PAL.woodDark, 'wood', {
        strokeWidth: 2.0, inflate: 0.48, maxRadius: 12, textureAngle: 1.57
      });

      /* 刃を斜めに打ち込んでできる 3 つの刻み目（ほぞ） */
      addRibbon(b, 'adze_cut_1', 0.30, [
        [94, 56, 5.6], [118, 44, 6.0], [146, 30, 4.0]
      ], EXTRA.ironLight, EXTRA.ironDark, 'gold', {
        capEnd: 'pointed', tipEndLen: 3.6, strokeWidth: 1.9, inflate: 0.44, maxRadius: 8, textureAngle: 2.6
      });
      addRibbon(b, 'adze_cut_2', 0.34, [
        [94, 100, 5.6], [120, 88, 6.0], [148, 74, 4.0]
      ], EXTRA.ironLight, EXTRA.ironDark, 'gold', {
        capEnd: 'pointed', tipEndLen: 3.6, strokeWidth: 1.9, inflate: 0.44, maxRadius: 8, textureAngle: 2.6
      });
      addRibbon(b, 'adze_cut_3', 0.38, [
        [94, 144, 5.6], [116, 134, 6.0], [138, 124, 4.0]
      ], EXTRA.ironLight, EXTRA.ironDark, 'gold', {
        capEnd: 'pointed', tipEndLen: 3.6, strokeWidth: 1.9, inflate: 0.44, maxRadius: 8, textureAngle: 2.6
      });

      /* 打ち込んだ溝の V 字（木の割れ目） */
      addLine(b, 'notch_1', 0.52, [[92, 50], [104, 62]], PAL.inkDeep, 1.5, { opacity: 0.68 });
      addLine(b, 'notch_2', 0.54, [[92, 94], [104, 106]], PAL.inkDeep, 1.5, { opacity: 0.68 });
      addLine(b, 'notch_3', 0.56, [[92, 138], [104, 150]], PAL.inkDeep, 1.5, { opacity: 0.68 });

      /* 削り出された木っ端 */
      addPoly(b, 'chip_1', 0.60, teardropPolygon({ cx: 64, cy: 74, rx: 4.6, ry: 8.4, rotDeg: -30, points: 18 }),
        PAL.woodLight, PAL.woodDark, 'wood', {
          strokeWidth: 1.4, inflate: 0.4, maxRadius: 5, inkRole: 'detail'
        });
      addPoly(b, 'chip_2', 0.62, teardropPolygon({ cx: 58, cy: 118, rx: 4.2, ry: 7.6, rotDeg: 18, points: 18 }),
        PAL.woodLight, PAL.woodDark, 'wood', {
          strokeWidth: 1.4, inflate: 0.4, maxRadius: 5, inkRole: 'detail'
        });

      /* 木目と刃の艶 */
      addLine(b, 'grain_1', 0.70, sampleOpenSpline([[82, 42], [80, 100], [83, 158]], 4),
        PAL.woodDark, 1.3, { opacity: 0.64 });
      addLine(b, 'grain_2', 0.72, sampleOpenSpline([[92, 64], [90, 110], [93, 162]], 4),
        PAL.woodDark, 1.2, { opacity: 0.58 });
      addLine(b, 'timber_hi', 0.74, sampleOpenSpline([[80, 36], [78, 100], [81, 156]], 4),
        PAL.woodHi, 1.2, { opacity: 0.66, carve: 0.24 });
      addLine(b, 'adze_hi', 0.76, sampleOpenSpline([[100, 50], [122, 38], [142, 28]], 3),
        EXTRA.ironHi, 1.2, { opacity: 0.7, carve: 0.24 });

      return finalizeFitted(b, [50.0, 23.8, 150.9, 175.6], { padding: 0 });
    }
  });

  /* ==========================================================================
   * 18. 用（象形・甲骨文：縦 3 本の柱木と横複数段の桟を組んだ格子状の木枠・木桶）
   * Stage 1 BBox: [56.4, 18.9, 143.6, 181.2] (87.2×162.3) 中心 (100.0, 100.1)
   * ========================================================================== */
  P.registerChar('用', {
    meta: {
      grade: 2,
      group: 'motion',
      kind: 'picto',
      stage1Label: '甲骨文',
      officialMemo: '木の柱と横桟をきっちり組んだ格子状の木枠・木桶の形で、日々用いる道具を表したかたち'
    },
    build: function () {
      var b = createBuilder('you_');

      addGlow(b, 'ground_glow', 100, 174, 46, 10, PAL.earthShadow, 0.2);

      /* 内側の奥まった影（中空の格子） */
      addPoly(b, 'hollow_back', 0.12, roundedRectPolygon(67, 28, 66, 144, 10, 32),
        PAL.woodDark, PAL.inkDeep, 'wood', {
          strokeWidth: 1.8, inflate: 0.3, maxRadius: 10, inkRole: 'detail'
        });

      /* 外枠 4 辺（上・下・左・右） */
      addRibbon(b, 'frame_top', 0.24, [
        [70, 24, 5.4], [100, 22, 5.6], [130, 24, 5.4]
      ], PAL.woodLight, PAL.woodDark, 'wood', {
        strokeWidth: 2.0, inflate: 0.46, maxRadius: 9, textureAngle: 0.03
      });
      addRibbon(b, 'frame_bottom', 0.24, [
        [70, 176, 5.4], [100, 178, 5.6], [130, 176, 5.4]
      ], PAL.woodLight, PAL.woodDark, 'wood', {
        strokeWidth: 2.0, inflate: 0.46, maxRadius: 9, textureAngle: 0.03
      });
      addRibbon(b, 'frame_left', 0.26, [
        [68, 28, 5.4], [66, 100, 5.6], [68, 172, 5.4]
      ], PAL.woodLight, PAL.woodDark, 'wood', {
        strokeWidth: 2.0, inflate: 0.46, maxRadius: 9, textureAngle: 1.57
      });
      addRibbon(b, 'frame_right', 0.26, [
        [132, 28, 5.4], [134, 100, 5.6], [132, 172, 5.4]
      ], PAL.woodLight, PAL.woodDark, 'wood', {
        strokeWidth: 2.0, inflate: 0.46, maxRadius: 9, textureAngle: 1.57
      });

      /* 内部の縦柱 2 本 */
      addRibbon(b, 'post_l', 0.36, [
        [89, 28, 4.4], [89, 100, 4.6], [89, 174, 4.4]
      ], PAL.woodMid, PAL.woodDark, 'wood', {
        strokeWidth: 1.8, inflate: 0.42, maxRadius: 7, textureAngle: 1.57
      });
      addRibbon(b, 'post_r', 0.36, [
        [111, 28, 4.4], [111, 100, 4.6], [111, 174, 4.4]
      ], PAL.woodMid, PAL.woodDark, 'wood', {
        strokeWidth: 1.8, inflate: 0.42, maxRadius: 7, textureAngle: 1.57
      });

      /* 横桟 3 段 */
      var bars = [58, 100, 142];
      for (var i = 0; i < bars.length; i++) {
        addRibbon(b, 'bar_' + i, 0.44 + i * 0.03, [
          [70, bars[i], 4.2], [100, bars[i] + (i === 1 ? 1.0 : 0), 4.4], [130, bars[i], 4.2]
        ], PAL.woodMid, PAL.woodDark, 'wood', {
          strokeWidth: 1.8, inflate: 0.42, maxRadius: 7, textureAngle: 0.02
        });
      }

      /* 組み手の木の楔（4 つ） */
      var pegs = [[89, 58], [111, 58], [89, 142], [111, 142]];
      for (var j = 0; j < pegs.length; j++) {
        addPoly(b, 'peg_' + j, 0.62 + j * 0.02, circlePolygon(pegs[j][0], pegs[j][1], 3.2, 16),
          PAL.gold, PAL.gold2, 'gold', {
            strokeWidth: 1.3, inflate: 0.38, maxRadius: 4, inkRole: 'detail'
          });
      }

      /* 枠の艶と内側の陰影 */
      addLine(b, 'frame_hi_l', 0.78, sampleOpenSpline([[64, 36], [62, 100], [64, 164]], 4),
        PAL.woodHi, 1.2, { opacity: 0.66, carve: 0.24 });
      addLine(b, 'frame_hi_r', 0.80, sampleOpenSpline([[136, 36], [138, 100], [136, 164]], 4),
        PAL.woodHi, 1.2, { opacity: 0.66, carve: 0.24 });
      addLine(b, 'inner_shadow', 0.82, sampleOpenSpline([[96, 40], [94, 100], [96, 160]], 4),
        PAL.inkDeep, 1.2, { opacity: 0.5 });

      return finalizeFitted(b, [56.4, 18.9, 143.6, 181.2], { padding: 0 });
    }
  });

  /* ==========================================================================
   * 19. 売（会意・旧字「賣」：芽・足「出」＋網「网」＋宝貝「貝」の縦 3 段）
   * Stage 1 BBox: [54.5, 24.5, 145.5, 175.6] (91.0×151.1) 中心 (100.0, 100.1)
   * ========================================================================== */
  P.registerChar('売', {
    meta: {
      grade: 2,
      group: 'motion',
      kind: 'compound',
      stage1Label: '金文',
      officialMemo: '芽を出して送り出す「出」の下に、網と宝貝「貝」を重ねて、品物を売り出すことを表したかたち'
    },
    build: function () {
      var b = createBuilder('uru_');

      addGlow(b, 'ground_glow', 100, 170, 44, 10, PAL.earthShadow, 0.2);

      /* 上段「出」：土から外へ送り出す 3 本の芽 */
      addPoly(b, 'sprout_base', 0.14, ellipsePolygon(100, 58, 14, 5.4, 0, 22),
        EXTRA.soilLight, EXTRA.soilMid, 'wood', {
          strokeWidth: 1.6, inflate: 0.4, maxRadius: 7, inkRole: 'detail'
        });
      addRibbon(b, 'sprout_c', 0.20, [
        [100, 56, 4.6], [100, 40, 4.4], [100, 26, 3.4]
      ], PAL.leafMid, PAL.leafMid2, 'foliage', {
        capEnd: 'pointed', tipEndLen: 3.2, strokeWidth: 1.8, textureAngle: 1.57
      });
      addRibbon(b, 'sprout_l', 0.18, [
        [88, 56, 4.2], [84, 42, 4.0], [80, 32, 2.8]
      ], PAL.leafMid, PAL.leafMid2, 'foliage', {
        capEnd: 'pointed', tipEndLen: 3.0, strokeWidth: 1.7, textureAngle: 2.2
      });
      addRibbon(b, 'sprout_r', 0.18, [
        [112, 56, 4.2], [116, 42, 4.0], [120, 32, 2.8]
      ], PAL.leafMid, PAL.leafMid2, 'foliage', {
        capEnd: 'pointed', tipEndLen: 3.0, strokeWidth: 1.7, textureAngle: 0.94
      });

      /* 中段「网」：編み目の網 */
      addRibbon(b, 'net_top', 0.32, [
        [66, 68, 3.6], [100, 66, 3.8], [134, 68, 3.6]
      ], EXTRA.straw, EXTRA.soilMid, 'cloth', {
        strokeWidth: 1.7, inflate: 0.4, maxRadius: 6, textureAngle: 0.02
      });
      addRibbon(b, 'net_bottom', 0.32, [
        [68, 102, 3.6], [100, 104, 3.8], [132, 102, 3.6]
      ], EXTRA.straw, EXTRA.soilMid, 'cloth', {
        strokeWidth: 1.7, inflate: 0.4, maxRadius: 6, textureAngle: 0.02
      });
      var netXs = [84, 100, 116];
      for (var i = 0; i < netXs.length; i++) {
        addRibbon(b, 'net_v_' + i, 0.36 + i * 0.02, [
          [netXs[i], 68, 2.6], [netXs[i], 86, 2.8], [netXs[i], 102, 2.6]
        ], EXTRA.straw, EXTRA.soilMid, 'cloth', {
          strokeWidth: 1.5, inflate: 0.34, maxRadius: 5, textureAngle: 1.57
        });
      }
      addLine(b, 'net_mesh_1', 0.46, [[68, 78], [100, 88], [132, 78]], EXTRA.soilMid, 1.4, {
        opacity: 0.8, material: 'cloth', taper: [0.7, 0.5]
      });
      addLine(b, 'net_mesh_2', 0.47, [[68, 94], [100, 84], [132, 94]], EXTRA.soilMid, 1.4, {
        opacity: 0.8, material: 'cloth', taper: [0.7, 0.5]
      });
      addLine(b, 'net_hi', 0.49, [[72, 66], [100, 64], [128, 66]], PAL.woodHi, 1.1, {
        opacity: 0.6, material: 'cloth', carve: 0.24
      });

      /* 下段「貝」：古代貨幣の宝貝 */
      addFittedRig(b, R.shellCowrieRig, 'uru_shell_', [66, 106, 134, 174], {}, {
        maxStretch: 1.7, zRange: [0.52, 0.86]
      });

      /* 網と貝をつなぐ陰影、芽の地面の影 */
      addLine(b, 'sprout_line', 0.90, sampleOpenSpline([[92, 52], [100, 48], [108, 52]], 3),
        EXTRA.soilDark, 1.2, { opacity: 0.6 });
      addLine(b, 'sell_arc', 0.91, sampleOpenSpline([[58, 118], [54, 140], [60, 160]], 4),
        PAL.inkSoft, 1.3, { opacity: 0.48, taper: [0.55, 0.25] });

      return finalizeFitted(b, [54.5, 24.5, 145.5, 175.6], { padding: 0 });
    }
  });

  /* ==========================================================================
   * 20. 買（会意・金文：網「网」で品物をすくい集め、下に宝貝「貝」を置く上下 2 段）
   * Stage 1 BBox: [57.3, 18.8, 142.7, 181.2] (85.4×162.4) 中心 (100.0, 100.0)
   * ========================================================================== */
  P.registerChar('買', {
    meta: {
      grade: 2,
      group: 'motion',
      kind: 'compound',
      stage1Label: '金文',
      officialMemo: '網をかぶせて品物をすくい集め、下に古代の貨幣である宝貝を置いたかたち'
    },
    build: function () {
      var b = createBuilder('ka_');

      addGlow(b, 'ground_glow', 100, 174, 42, 10, PAL.earthShadow, 0.2);

      /* 上段「网」：品物をすくい集める網目のかご */
      addPoly(b, 'net_frame', 0.14, roundedRectPolygon(64, 22, 72, 11, 5.0, 24),
        PAL.woodMid, PAL.woodDark, 'wood', {
          strokeWidth: 1.9, inflate: 0.44, maxRadius: 8, textureAngle: 0.02
        });
      var netBody = sampleClosedSpline([
        [68, 34], [132, 34], [124, 66], [120, 92], [80, 92], [76, 66]
      ], 5);
      addPoly(b, 'net_body', 0.20, netBody, EXTRA.straw, EXTRA.soilMid, 'cloth', {
        strokeWidth: 1.9, inflate: 0.46, maxRadius: 11, textureAngle: 1.57
      });
      /* 網の目の縦糸 4 本 */
      var meshXs = [80, 93, 107, 120];
      for (var i = 0; i < meshXs.length; i++) {
        addLine(b, 'mesh_v_' + i, 0.30 + i * 0.02, sampleOpenSpline([
          [meshXs[i], 35], [meshXs[i] + (meshXs[i] < 100 ? 1.5 : -1.5), 62], [meshXs[i], 90]
        ], 4), EXTRA.soilDark, 1.4, { opacity: 0.74, material: 'cloth', taper: [0.8, 0.6] });
      }
      /* 網の目の横糸 2 本 */
      addLine(b, 'mesh_h_1', 0.42, sampleOpenSpline([[74, 54], [100, 58], [126, 54]], 4),
        EXTRA.soilDark, 1.4, { opacity: 0.74, material: 'cloth', taper: [0.8, 0.6] });
      addLine(b, 'mesh_h_2', 0.44, sampleOpenSpline([[76, 74], [100, 78], [124, 74]], 4),
        EXTRA.soilDark, 1.4, { opacity: 0.74, material: 'cloth', taper: [0.8, 0.6] });
      /* 網の両端の吊り紐 */
      addLine(b, 'net_string_l', 0.46, [[70, 38], [64, 58]], EXTRA.straw, 1.8, {
        opacity: 0.85, material: 'cloth', taper: [0.9, 0.5]
      });
      addLine(b, 'net_string_r', 0.47, [[130, 38], [136, 58]], EXTRA.straw, 1.8, {
        opacity: 0.85, material: 'cloth', taper: [0.9, 0.5]
      });

      /* 下段「貝」：宝貝 */
      addFittedRig(b, R.shellCowrieRig, 'ka_shell_', [64, 102, 136, 178], {}, {
        maxStretch: 1.7, zRange: [0.52, 0.88]
      });

      /* 網のふちの艶とすくう動きの弧 */
      addLine(b, 'net_hi', 0.92, sampleOpenSpline([[70, 24], [100, 22], [130, 24]], 3),
        PAL.woodHi, 1.1, { opacity: 0.62, carve: 0.24 });
      addLine(b, 'scoop_arc', 0.93, sampleOpenSpline([[60, 66], [56, 84], [62, 100]], 3),
        PAL.inkSoft, 1.3, { opacity: 0.46, taper: [0.55, 0.25] });

      return finalizeFitted(b, [57.3, 18.8, 142.7, 181.2], { padding: 0 });
    }
  });

  /* ==========================================================================
   * 21. 合（会意・甲骨文：下向き三角の器のふた「亼」＋噛み合う器の口「口」）
   * Stage 1 BBox: [53.9, 24.3, 146.1, 175.7] (92.2×151.4) 中心 (100.0, 100.0)
   * ========================================================================== */
  P.registerChar('合', {
    meta: {
      grade: 2,
      group: 'motion',
      kind: 'compound',
      stage1Label: '甲骨文',
      officialMemo: 'ふた「亼」と器の口がぴったりと噛み合わさった、ものが合わさるかたち'
    },
    build: function () {
      var b = createBuilder('goo_');

      addGlow(b, 'ground_glow', 100, 172, 40, 9, PAL.earthShadow, 0.2);

      /* 上段「亼」：下向き三角のふた */
      addFittedRig(b, R.lidTriangleRig, 'goo_lid_', [58, 26, 142, 104], {}, {
        zRange: [0.10, 0.46]
      });
      addLine(b, 'lid_ridge', 0.54, sampleOpenSpline([[100, 38], [88, 62], [72, 92]], 4),
        PAL.woodHi, 1.2, { opacity: 0.66, carve: 0.24 });
      addLine(b, 'lid_shadow', 0.56, sampleOpenSpline([[100, 40], [112, 64], [128, 92]], 4),
        PAL.woodDark, 1.3, { opacity: 0.6 });

      /* 下段「口」：噛み合う器の口・本体 */
      addFittedRig(b, R.mouthVesselRig, 'goo_mouth_', [66, 102, 134, 174], {}, {
        zRange: [0.50, 0.84]
      });
      addLine(b, 'mouth_rim', 0.88, sampleOpenSpline([[70, 112], [100, 108], [130, 112]], 4),
        PAL.woodHi, 1.2, { opacity: 0.68, carve: 0.24 });
      addLine(b, 'mouth_shadow', 0.90, sampleOpenSpline([[100, 120], [100, 146], [100, 168]], 4),
        PAL.woodDark, 1.3, { opacity: 0.56 });

      /* 噛み合わせ目の陰影 */
      addLine(b, 'seam_line', 0.92, sampleOpenSpline([[72, 104], [100, 100], [128, 104]], 4),
        PAL.inkSoft, 1.5, { opacity: 0.72, taper: [0.7, 0.7] });

      return finalizeFitted(b, [53.9, 24.3, 146.1, 175.7], { padding: 0 });
    }
  });

  /* ==========================================================================
   * 22. 会（会意・旧字「會」：ふた「亼」＋格子穴付きの蒸し籠＋湯を沸かす釜器の縦 3 段）
   * Stage 1 BBox: [54.5, 24.4, 145.5, 175.6] (91.0×151.2) 中心 (100.0, 100.0)
   * ========================================================================== */
  P.registerChar('会', {
    meta: {
      grade: 2,
      group: 'motion',
      kind: 'compound',
      stage1Label: '金文',
      officialMemo: 'ふた・格子穴のある蒸し籠・湯を沸かす釜器が上下に重なり合ったかたち'
    },
    build: function () {
      var b = createBuilder('kai_');

      addGlow(b, 'ground_glow', 100, 172, 44, 10, PAL.earthShadow, 0.2);
      addGlow(b, 'hearth_glow', 100, 168, 30, 8, EXTRA.hearthGlow, 0.32);

      /* 上段「亼」：三角形のふた */
      addFittedRig(b, R.lidTriangleRig, 'kai_lid_', [58, 26, 142, 86], {}, {
        zRange: [0.08, 0.32]
      });
      addLine(b, 'lid_hi', 0.38, sampleOpenSpline([[100, 34], [86, 54], [72, 76]], 4),
        PAL.woodHi, 1.2, { opacity: 0.66, carve: 0.24 });

      /* 中段：穀物を入れて蒸す格子穴付きの蒸し籠（せいろ） */
      addPoly(b, 'steamer_rim', 0.40, ellipsePolygon(100, 90, 38, 8.4, 0, 28),
        EXTRA.bambooLight, EXTRA.bambooDark, 'wood', {
          strokeWidth: 1.9, inflate: 0.44, maxRadius: 9, textureAngle: 0
        });
      addPoly(b, 'steamer_body', 0.44, roundedRectPolygon(62, 88, 76, 30, 9.0, 32),
        EXTRA.bambooLight, EXTRA.bambooDark, 'wood', {
          strokeWidth: 2.0, inflate: 0.48, maxRadius: 11, textureAngle: 1.57
        });
      /* 格子穴（4 つ） */
      var holes = [[82, 104], [94, 105], [106, 105], [118, 104]];
      for (var i = 0; i < holes.length; i++) {
        addPoly(b, 'hole_' + i, 0.52 + i * 0.02, circlePolygon(holes[i][0], holes[i][1], 3.4, 16),
          EXTRA.bambooDark, PAL.inkDeep, 'wood', {
            strokeWidth: 1.2, inflate: 0.28, maxRadius: 4, inkRole: 'detail'
          });
      }
      addLine(b, 'steamer_band', 0.62, sampleOpenSpline([[66, 110], [100, 114], [134, 110]], 4),
        EXTRA.bambooDark, 1.4, { opacity: 0.7 });
      addLine(b, 'steamer_hi', 0.64, sampleOpenSpline([[70, 94], [100, 92], [130, 94]], 4),
        PAL.woodHi, 1.1, { opacity: 0.62, carve: 0.24 });

      /* 下段：湯を沸かす釜器 */
      addPoly(b, 'cauldron_body', 0.66, roundedRectPolygon(60, 122, 80, 46, 18, 36),
        EXTRA.bronzeLight, EXTRA.bronzeDark, 'gold', {
          strokeWidth: 2.2, inflate: 0.52, maxRadius: 14, textureAngle: 1.57
        });
      addRibbon(b, 'cauldron_rim', 0.72, [
        [62, 128, 4.4], [100, 124, 4.8], [138, 128, 4.4]
      ], EXTRA.bronzeMid, EXTRA.bronzeDark, 'gold', {
        strokeWidth: 1.8, inflate: 0.42, maxRadius: 7, textureAngle: 0.02
      });
      /* 取っ手（左右の耳） */
      addPoly(b, 'handle_l', 0.68, ellipsePolygon(58, 138, 5.2, 8.4, 0.1, 18),
        EXTRA.bronzeMid, EXTRA.bronzeDark, 'gold', {
          strokeWidth: 1.6, inflate: 0.4, maxRadius: 5, inkRole: 'detail'
        });
      addPoly(b, 'handle_r', 0.68, ellipsePolygon(142, 138, 5.2, 8.4, -0.1, 18),
        EXTRA.bronzeMid, EXTRA.bronzeDark, 'gold', {
          strokeWidth: 1.6, inflate: 0.4, maxRadius: 5, inkRole: 'detail'
        });
      /* 釜の足（2 本） */
      addPoly(b, 'foot_l', 0.74, roundedRectPolygon(78, 164, 14, 9, 3.0, 18),
        EXTRA.bronzeMid, EXTRA.bronzeDark, 'gold', {
          strokeWidth: 1.6, inflate: 0.38, maxRadius: 5, inkRole: 'detail'
        });
      addPoly(b, 'foot_r', 0.74, roundedRectPolygon(108, 164, 14, 9, 3.0, 18),
        EXTRA.bronzeMid, EXTRA.bronzeDark, 'gold', {
          strokeWidth: 1.6, inflate: 0.38, maxRadius: 5, inkRole: 'detail'
        });
      /* 釜の艶と湯気の筋 */
      addLine(b, 'cauldron_hi', 0.86, sampleOpenSpline([[74, 132], [72, 148], [78, 160]], 4),
        EXTRA.bronzeHi, 1.2, { opacity: 0.72, carve: 0.25 });
      addLine(b, 'steam_1', 0.88, sampleOpenSpline([[88, 116], [84, 108], [90, 100]], 3),
        PAL.white, 1.2, { opacity: 0.5, material: 'cloth', carve: 0.3 });
      addLine(b, 'steam_2', 0.90, sampleOpenSpline([[112, 116], [116, 108], [110, 100]], 3),
        PAL.white, 1.2, { opacity: 0.5, material: 'cloth', carve: 0.3 });

      return finalizeFitted(b, [54.5, 24.4, 145.5, 175.6], { padding: 0 });
    }
  });

  /* ==========================================================================
   * 23. 交（象形・甲骨文：正面を向いて立ち、腰から下で両脚を X 字に交差させた人）
   * Stage 1 BBox: [43.0, 29.3, 161.5, 172.9] (118.5×143.6) 中心 (102.3, 101.1)
   * ========================================================================== */
  P.registerChar('交', {
    meta: {
      grade: 2,
      group: 'motion',
      kind: 'picto',
      stage1Label: '甲骨文',
      officialMemo: '正面を向いて立ち、両脚を大きく交差させてすわり込む人の姿をかたどったかたち'
    },
    build: function () {
      var b = createBuilder('maji_');

      addGlow(b, 'ground_glow', 102, 168, 52, 10, PAL.earthShadow, 0.22);

      /* 頭と髪 */
      addPoly(b, 'hair', 0.14, organicBlob({
        cx: 100, cy: 40, rx: 15, ry: 9.6, points: 28, seed: 11,
        harmonics: [{ freq: 3, amp: 0.05, phase: 0.4 }, { freq: 4, amp: 0.03, phase: 1.6 }]
      }), EXTRA.hairBrown, PAL.hair2, 'hair', {
        strokeWidth: 2.0, inflate: 0.46, maxRadius: 8, textureAngle: 0
      });
      addPoly(b, 'head', 0.20, ellipsePolygon(100, 52, 13, 15, 0, 24),
        PAL.skin, EXTRA.skinWarm2, 'skin', {
          strokeWidth: 2.0, inflate: 0.46, maxRadius: 8, textureAngle: 1.57
        });
      addLine(b, 'hair_line', 0.52, sampleOpenSpline([[88, 44], [100, 38], [112, 44]], 3),
        EXTRA.hairBrownHi, 1.2, { opacity: 0.78, material: 'hair', carve: 0.2 });

      /* 首と胴（正面を向いた布の胴衣） */
      addRibbon(b, 'neck', 0.24, [
        [100, 62, 5.0], [100, 70, 5.4], [100, 78, 6.0]
      ], PAL.skin, EXTRA.skinWarm2, 'skin', { strokeWidth: 1.7, textureAngle: 1.57 });
      var torso = sampleClosedSpline([
        [80, 72], [120, 72], [124, 84], [116, 108], [84, 108], [76, 84]
      ], 5);
      addPoly(b, 'torso', 0.30, torso, EXTRA.robeBlue, EXTRA.robeBlue2, 'cloth', {
        strokeWidth: 2.1, inflate: 0.5, maxRadius: 12, textureAngle: 1.57
      });

      /* 左右に大きく振り広げた腕 */
      addRibbon(b, 'arm_l', 0.34, [
        [82, 78, 6.2], [64, 94, 5.4], [50, 114, 3.8]
      ], EXTRA.robeBlue, EXTRA.robeBlue2, 'cloth', {
        strokeWidth: 1.9, textureAngle: 1.0
      });
      addRibbon(b, 'arm_r', 0.34, [
        [118, 78, 6.2], [136, 94, 5.4], [150, 114, 3.8]
      ], EXTRA.robeBlue, EXTRA.robeBlue2, 'cloth', {
        strokeWidth: 1.9, textureAngle: 2.1
      });
      addPoly(b, 'hand_l', 0.40, ellipsePolygon(46, 118, 4.4, 4.4, 0, 16),
        PAL.skin, EXTRA.skinWarm2, 'skin', { strokeWidth: 1.4, inflate: 0.4, maxRadius: 4 });
      addPoly(b, 'hand_r', 0.40, ellipsePolygon(154, 118, 4.4, 4.4, 0, 16),
        PAL.skin, EXTRA.skinWarm2, 'skin', { strokeWidth: 1.4, inflate: 0.4, maxRadius: 4 });

      /* 腰から下で大きく X 字に交差する両脚 */
      addRibbon(b, 'leg_a', 0.46, [
        [88, 106, 6.6], [100, 132, 6.2], [118, 150, 5.4], [130, 162, 4.2]
      ], PAL.clothWarm, PAL.clothWarm2, 'cloth', {
        strokeWidth: 2.0, inflate: 0.48, maxRadius: 10, textureAngle: 1.5
      });
      addRibbon(b, 'leg_b', 0.48, [
        [112, 106, 6.6], [100, 132, 6.2], [82, 150, 5.4], [70, 162, 4.2]
      ], PAL.clothWarm, PAL.clothWarm2, 'cloth', {
        strokeWidth: 2.0, inflate: 0.48, maxRadius: 10, textureAngle: 1.6
      });
      /* 交差した足先 */
      addPoly(b, 'foot_a', 0.54, ellipsePolygon(134, 166, 7.4, 4.6, -0.35, 20),
        PAL.skin, EXTRA.skinWarm2, 'skin', { strokeWidth: 1.6, inflate: 0.4, maxRadius: 5 });
      addPoly(b, 'foot_b', 0.54, ellipsePolygon(66, 166, 7.4, 4.6, 0.35, 20),
        PAL.skin, EXTRA.skinWarm2, 'skin', { strokeWidth: 1.6, inflate: 0.4, maxRadius: 5 });

      /* 帯・衣のひだ・交差部の陰影 */
      addLine(b, 'sash', 0.62, sampleOpenSpline([[80, 104], [100, 108], [120, 104]], 4),
        EXTRA.robeTrim, 1.6, { opacity: 0.84, material: 'cloth', carve: 0.24 });
      addLine(b, 'fold_l', 0.64, sampleOpenSpline([[84, 80], [80, 94], [84, 102]], 3),
        EXTRA.robeBlue2, 1.3, { opacity: 0.62, material: 'cloth' });
      addLine(b, 'fold_r', 0.65, sampleOpenSpline([[116, 80], [120, 94], [116, 102]], 3),
        EXTRA.robeBlue2, 1.3, { opacity: 0.62, material: 'cloth' });
      addLine(b, 'cross_shadow', 0.70, sampleOpenSpline([[94, 126], [100, 132], [106, 138]], 3),
        PAL.clothWarm2, 1.3, { opacity: 0.66, material: 'cloth' });

      return finalizeFitted(b, [43.0, 29.3, 161.5, 172.9], { padding: 0 });
    }
  });

  /* ==========================================================================
   * 24. 回（象形・金文：外側から中心へ渦を巻いて回転する水流の渦巻き。横長楕円 w > h 必須）
   * Stage 1 BBox: [18.6, 37.4, 181.5, 162.7] (162.9×125.3) 中心 (100.1, 100.1)
   * ========================================================================== */
  P.registerChar('回', {
    meta: {
      grade: 2,
      group: 'motion',
      kind: 'picto',
      stage1Label: '金文',
      officialMemo: '水が外側から中心へぐるりと渦を巻いて回転する、渦巻きのかたち'
    },
    build: function () {
      var b = createBuilder('kai_');

      addGlow(b, 'water_glow', 100, 100, 84, 54, EXTRA.waterDeep2, 0.16);

      /* 渦巻きのスパイン生成補助（横長楕円にねじれた水流） */
      function makeSpiral(turns, r0, r1, phase, yScale, w0, w1, steps) {
        var pts = [];
        for (var k = 0; k <= steps; k++) {
          var f = k / steps;
          var ang = phase + f * Math.PI * 2 * turns;
          var rr = r0 + (r1 - r0) * f;
          pts.push([
            100 + Math.cos(ang) * rr,
            100 + Math.sin(ang) * rr * yScale,
            w0 + (w1 - w0) * f
          ]);
        }
        return pts;
      }

      /* 外へ広がる主渦（濃い水流） */
      addRibbon(b, 'spiral_main', 0.20,
        makeSpiral(1.5, 15, 75, -0.9, 0.66, 3.6, 5.4, 22),
        EXTRA.waterMid2, EXTRA.waterDeep2, 'cloth', {
          capEnd: 'pointed', tipEndLen: 4.4, strokeWidth: 2.0, inflate: 0.46, maxRadius: 11
        });
      /* 並んで巻く第 2 の渦（明るい水流） */
      addRibbon(b, 'spiral_second', 0.26,
        makeSpiral(1.25, 11, 63, 1.3, 0.66, 3.0, 4.4, 20),
        EXTRA.waterLight2, EXTRA.waterMid2, 'cloth', {
          capEnd: 'pointed', tipEndLen: 4.0, strokeWidth: 1.8, inflate: 0.44, maxRadius: 10
        });
      /* さらに内側の渦（深い水の芯） */
      addRibbon(b, 'spiral_inner', 0.32,
        makeSpiral(1.0, 8, 47, 2.7, 0.66, 2.6, 3.6, 16),
        EXTRA.waterDeep2, PAL.waterDeep, 'cloth', {
          capEnd: 'pointed', tipEndLen: 3.4, strokeWidth: 1.7, inflate: 0.42, maxRadius: 9
        });
      /* 渦の中心の吸い込み */
      addPoly(b, 'eye_center', 0.40, ellipsePolygon(100, 100, 10.5, 7.2, 0, 22),
        PAL.waterDeep, PAL.inkDeep, 'cloth', {
          strokeWidth: 1.8, inflate: 0.4, maxRadius: 7, textureAngle: 0
        });

      /* 水面の白い泡の筋（渦に沿う陰影ライン） */
      function spiralArc(turns, r0, r1, phase, yScale, steps, f0, f1) {
        var pts = [];
        for (var k = 0; k <= steps; k++) {
          var f = f0 + (f1 - f0) * (k / steps);
          var ang = phase + f * Math.PI * 2 * turns;
          var rr = r0 + (r1 - r0) * f;
          pts.push([100 + Math.cos(ang) * rr, 100 + Math.sin(ang) * rr * yScale]);
        }
        return pts;
      }
      addLine(b, 'foam_1', 0.58,
        spiralArc(1.5, 15, 75, -0.9, 0.66, 14, 0.18, 0.72),
        EXTRA.foam, 1.6, { opacity: 0.78, material: 'cloth', carve: 0.28, taper: [0.7, 0.3] });
      addLine(b, 'foam_2', 0.60,
        spiralArc(1.5, 15, 75, -0.9, 0.66, 12, 0.34, 0.9),
        EXTRA.foam, 1.4, { opacity: 0.7, material: 'cloth', carve: 0.28, taper: [0.6, 0.25] });
      addLine(b, 'foam_3', 0.62,
        spiralArc(1.25, 11, 63, 1.3, 0.66, 12, 0.2, 0.8),
        PAL.waterLight, 1.4, { opacity: 0.72, material: 'cloth', carve: 0.25, taper: [0.65, 0.3] });
      /* 渦の内側の暗い陰影 */
      addLine(b, 'depth_1', 0.64,
        spiralArc(1.5, 15, 75, -0.9, 0.66, 12, 0.1, 0.62),
        PAL.waterDeep, 1.6, { opacity: 0.62, material: 'cloth', taper: [0.6, 0.25] });
      addLine(b, 'depth_2', 0.66,
        spiralArc(1.0, 8, 47, 2.7, 0.66, 10, 0.15, 0.85),
        PAL.waterDeep, 1.4, { opacity: 0.58, material: 'cloth', taper: [0.6, 0.25] });
      /* 外縁の飛沫（小さい水しぶき） */
      addPoly(b, 'spray_1', 0.72, teardropPolygon({ cx: 32, cy: 70, rx: 3.4, ry: 6.4, rotDeg: -40, points: 18 }),
        EXTRA.waterLight2, EXTRA.waterMid2, 'cloth', {
          strokeWidth: 1.3, inflate: 0.38, maxRadius: 4, inkRole: 'detail'
        });
      addPoly(b, 'spray_2', 0.74, teardropPolygon({ cx: 170, cy: 136, rx: 3.4, ry: 6.4, rotDeg: 140, points: 18 }),
        EXTRA.waterLight2, EXTRA.waterMid2, 'cloth', {
          strokeWidth: 1.3, inflate: 0.38, maxRadius: 4, inkRole: 'detail'
        });

      return finalizeFitted(b, [18.6, 37.4, 181.5, 162.7], { padding: 0 });
    }
  });

  /* ==========================================================================
   * 25. 活（形声・金文：氵＋舌。意符「氵」＝うねる水流、音符「舌」＝二股の杵と器「口」）
   * Stage 1 BBox: [53.4, 23.7, 146.6, 176.3]
   *   semantic [53.4, 23.7, 91.7, 172.5] / phonetic [97.9, 35.5, 146.6, 176.3]
   * ========================================================================== */
  P.registerChar('活', {
    meta: {
      grade: 2,
      group: 'motion',
      kind: 'phono',
      stage1Label: '金文',
      officialMemo: 'うねる水流「氵」に、二股の杵と器の口「舌（𠯑）」を添えて、いきいきと活動することを表したかたち'
    },
    phonoParts: function () {
      /* 意符「氵」：生き生きとうねる水流としぶき */
      var semB = createBuilder('katsu_sem_');
      addGlow(semB, 'sem_glow', 72, 160, 22, 7, EXTRA.waterDeep2, 0.16);
      addFittedRig(semB, R.waterDropsRig, 'katsu_water_', [54, 25, 91, 172], {}, {
        maxStretch: 2.0, zRange: [0.10, 0.70]
      });
      addLine(semB, 'flow_hi', 0.78, sampleOpenSpline([[68, 36], [62, 86], [72, 136]], 4),
        EXTRA.foam, 1.3, { opacity: 0.68, material: 'cloth', carve: 0.26 });
      addLine(semB, 'flow_shadow', 0.80, sampleOpenSpline([[80, 44], [86, 96], [78, 150]], 4),
        PAL.waterDeep, 1.4, { opacity: 0.6, material: 'cloth' });
      addPoly(semB, 'splash_drop', 0.84, teardropPolygon({ cx: 86, cy: 158, rx: 3.4, ry: 6.2, rotDeg: 150, points: 18 }),
        EXTRA.waterLight2, PAL.waterMid, 'cloth', {
          strokeWidth: 1.3, inflate: 0.38, maxRadius: 4, inkRole: 'detail'
        });

      /* 音符「舌（本来の音符𠯑）」：上部の二股の杵と下部の器「口」 */
      var phoB = createBuilder('katsu_pho_');
      addGlow(phoB, 'pho_glow', 122, 168, 22, 7, PAL.earthShadow, 0.16);
      /* 縦の杵の柄 */
      addRibbon(phoB, 'pestle_shaft', 0.18, [
        [122, 40, 5.0], [122, 72, 5.2], [122, 102, 4.6]
      ], PAL.woodMid, PAL.woodDark, 'wood', {
        strokeWidth: 1.9, inflate: 0.46, maxRadius: 8, textureAngle: 1.57
      });
      /* 二股に分かれる上端の叉 */
      addRibbon(phoB, 'fork_l', 0.24, [
        [122, 62, 4.2], [112, 50, 3.8], [104, 38, 2.8]
      ], PAL.woodMid, PAL.woodDark, 'wood', {
        capEnd: 'pointed', tipEndLen: 3.0, strokeWidth: 1.8, textureAngle: 2.2
      });
      addRibbon(phoB, 'fork_r', 0.24, [
        [122, 62, 4.2], [132, 50, 3.8], [140, 38, 2.8]
      ], PAL.woodMid, PAL.woodDark, 'wood', {
        capEnd: 'pointed', tipEndLen: 3.0, strokeWidth: 1.8, textureAngle: 0.94
      });
      /* 横に渡した押さえの棒 */
      addRibbon(phoB, 'cross_bar', 0.30, [
        [104, 62, 4.4], [122, 60, 4.8], [140, 62, 4.4]
      ], PAL.woodMid, PAL.woodDark, 'wood', {
        strokeWidth: 1.8, inflate: 0.44, maxRadius: 7, textureAngle: 0.02
      });
      /* 下部の器「口」 */
      addFittedRig(phoB, R.mouthVesselRig, 'katsu_mouth_', [102, 108, 142, 170], {}, {
        maxStretch: 1.6, zRange: [0.48, 0.82]
      });
      /* 杵の艶と器の口の陰影 */
      addLine(phoB, 'shaft_hi', 0.86, [[118, 44], [118, 72], [118, 98]], PAL.woodHi, 1.2, {
        opacity: 0.66, carve: 0.24
      });
      addLine(phoB, 'mouth_rim', 0.88, sampleOpenSpline([[106, 118], [122, 114], [138, 118]], 4),
        PAL.woodHi, 1.2, { opacity: 0.66, carve: 0.24 });
      addLine(phoB, 'bar_shadow', 0.90, [[106, 66], [138, 66]], PAL.woodDark, 1.3, { opacity: 0.6 });

      return [
        { role: 'semantic', part: '氵', scene: R.fitShapesToBox(semB.shapes, [53.4, 23.7, 91.7, 172.5], { keepAspect: false, maxStretch: 2.4 }) },
        { role: 'phonetic', part: '舌', scene: R.fitShapesToBox(phoB.shapes, [97.9, 35.5, 146.6, 176.3], { keepAspect: false, maxStretch: 2.4 }) }
      ];
    }
  });

  /* ==========================================================================
   * 26. 当（形声・旧字「當」：田＋尚。下段が意符の田畑、上段が音符の高い屋根の建物）
   * Stage 1 BBox: [42.0, 23.3, 150.0, 175.5]
   *   semantic（下段・田）[64.1, 116.8, 135.9, 175.5]
   *   phonetic（上段・尚）[42.0, 23.3, 150.0, 124.2]
   * ※意符が下・音符が上（逆転厳禁）
   * ========================================================================== */
  P.registerChar('当', {
    meta: {
      grade: 2,
      group: 'motion',
      kind: 'phono',
      stage1Label: '金文',
      officialMemo: '下の田畑「田」に、棟飾りと窓を備えた高い屋根の建物「尚」を重ねて、その方角・的を表したかたち'
    },
    phonoParts: function () {
      /* 意符「田」：下段に整然と区画された田畑 */
      var semB = createBuilder('ataru_sem_');
      addGlow(semB, 'sem_glow', 100, 172, 32, 7, PAL.earthShadow, 0.16);
      addFittedRig(semB, R.riceFieldRig, 'ataru_field_', [66, 118, 134, 174], {}, {
        zRange: [0.10, 0.70]
      });
      addLine(semB, 'field_hi', 0.80, sampleOpenSpline([[68, 124], [100, 120], [132, 124]], 4),
        EXTRA.soilMid, 1.2, { opacity: 0.66 });

      /* 音符「尚」：棟飾りと窓を備えた高い屋根の建物 */
      var phoB = createBuilder('ataru_pho_');
      addGlow(phoB, 'pho_glow', 100, 116, 46, 7, PAL.earthShadow, 0.14);
      /* 棟の飾り（頂の宝珠と立飾り） */
      addPoly(phoB, 'ridge_knob', 0.14, ellipsePolygon(100, 27, 6.0, 5.0, 0, 20),
        PAL.gold, PAL.gold2, 'gold', {
          strokeWidth: 1.7, inflate: 0.42, maxRadius: 5
        });
      addRibbon(phoB, 'ridge_post', 0.18, [
        [100, 32, 3.8], [100, 42, 4.4], [100, 52, 5.0]
      ], PAL.gold, PAL.gold2, 'gold', {
        strokeWidth: 1.7, inflate: 0.4, maxRadius: 6, textureAngle: 1.57
      });
      /* 屋根の左右にのびる棟と軒 */
      addRibbon(phoB, 'roof_l', 0.24, [
        [100, 44, 6.0], [78, 68, 7.0], [54, 98, 5.0]
      ], EXTRA.brickLight, EXTRA.brickDark, 'wood', {
        capEnd: 'pointed', tipEndLen: 4.0, strokeWidth: 2.0, inflate: 0.5, maxRadius: 11, textureAngle: 2.2
      });
      addRibbon(phoB, 'roof_r', 0.24, [
        [100, 44, 6.0], [122, 68, 7.0], [146, 98, 5.0]
      ], EXTRA.brickLight, EXTRA.brickDark, 'wood', {
        capEnd: 'pointed', tipEndLen: 4.0, strokeWidth: 2.0, inflate: 0.5, maxRadius: 11, textureAngle: 0.94
      });
      addRibbon(phoB, 'ridge_cap', 0.30, [
        [86, 48, 4.2], [100, 44, 4.8], [114, 48, 4.2]
      ], EXTRA.bronzeMid, EXTRA.bronzeDark, 'gold', {
        strokeWidth: 1.7, inflate: 0.42, maxRadius: 6, textureAngle: 0.05
      });
      /* 高い屋根の下の壁 */
      addPoly(phoB, 'wall', 0.36, roundedRectPolygon(66, 92, 68, 30, 5.0, 28),
        PAL.earthLight, PAL.earthMid, 'wood', {
          strokeWidth: 2.0, inflate: 0.48, maxRadius: 10, textureAngle: 1.57
        });
      /* 正面の窓と格子 */
      addPoly(phoB, 'window', 0.44, roundedRectPolygon(82, 60, 36, 30, 5.0, 24),
        EXTRA.brickDark, PAL.inkDeep, 'wood', {
          strokeWidth: 1.9, inflate: 0.36, maxRadius: 8
        });
      addLine(phoB, 'lattice_v', 0.54, [[100, 62], [100, 88]], PAL.woodHi, 1.6, {
        opacity: 0.82, taper: [0.8, 0.8]
      });
      addLine(phoB, 'lattice_h', 0.55, [[84, 75], [116, 75]], PAL.woodHi, 1.6, {
        opacity: 0.82, taper: [0.8, 0.8]
      });
      /* 左右の柱 */
      addRibbon(phoB, 'pillar_l', 0.58, [
        [70, 96, 5.0], [70, 108, 4.8], [70, 120, 4.2]
      ], PAL.woodMid, PAL.woodDark, 'wood', {
        strokeWidth: 1.8, inflate: 0.42, maxRadius: 7, textureAngle: 1.57
      });
      addRibbon(phoB, 'pillar_r', 0.58, [
        [130, 96, 5.0], [130, 108, 4.8], [130, 120, 4.2]
      ], PAL.woodMid, PAL.woodDark, 'wood', {
        strokeWidth: 1.8, inflate: 0.42, maxRadius: 7, textureAngle: 1.57
      });
      /* 屋根の艶と棟飾りの影 */
      addLine(phoB, 'roof_hi_l', 0.68, sampleOpenSpline([[94, 54], [76, 72], [60, 92]], 4),
        PAL.white, 1.1, { opacity: 0.5, carve: 0.24 });
      addLine(phoB, 'roof_hi_r', 0.70, sampleOpenSpline([[106, 54], [124, 72], [140, 92]], 4),
        PAL.white, 1.1, { opacity: 0.5, carve: 0.24 });
      addLine(phoB, 'wall_shadow', 0.72, sampleOpenSpline([[70, 100], [100, 104], [130, 100]], 4),
        PAL.earthDark, 1.3, { opacity: 0.56 });

      return [
        { role: 'semantic', part: '田', scene: R.fitShapesToBox(semB.shapes, [64.1, 116.8, 135.9, 175.5], { keepAspect: false, maxStretch: 2.4 }) },
        { role: 'phonetic', part: '尚', scene: R.fitShapesToBox(phoB.shapes, [42.0, 23.3, 150.0, 124.2], { keepAspect: false, maxStretch: 2.4 }) }
      ];
    }
  });

  /* __MOTION_APPEND__ */

})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
