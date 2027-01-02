/* ============================================================================
 * 漢字の成り立ち（app17）小 2 プロシージャル造形：ようす・こと（g2-state.js）
 * ----------------------------------------------------------------------------
 * 担当（ようす・こと 26 字）:
 *   歌・外・楽・汽・強・元・古・午・公・黄・黒・今・才・弱・書・新・親・数・直・点・
 *   頭・同・内・半・万・理
 * - 直前古文字（Stage 1）の実測骨格・向き・配置と公式成り立ち解説から一から造形
 * - 形声赤青 2 部品分離対象 10 字（歌・汽・強・書・新・親・数・点・頭・理）は
 *   phonoParts（semantic / phonetic）で登録
 * - 単色古文字 16 字（外・楽・元・古・午・公・黄・黒・今・才・弱・直・同・内・半・万）は
 *   単一シーン build で登録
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

  /* 古代博物図鑑トーンの補助パレット（全 8 画風で映える #rrggbb 定義） */
  var EXTRA = {
    bronzeLight: '#8ea89f',
    bronzeMid: '#56746c',
    bronzeDark: '#304741',
    bronzeHi: '#cde0d9',
    copperLight: '#c48358',
    copperMid: '#915432',
    copperDark: '#5b311b',
    sootDark: '#2b2725',
    sootMid: '#49423e',
    sootLight: '#706862',
    smokePale: '#9c958e',
    steamLight: '#eef7fc',
    steamMid: '#cde4f0',
    steamEdge: '#89b4cb',
    jadeHi: '#b7e6cf',
    jadeMid: '#6ab393',
    jadeDeep: '#2c664e',
    lacquerRed: '#b83c28',
    lacquerDark: '#752114',
    lacquerHi: '#e3775d',
    beetleShell: '#546b4b',
    beetleDark: '#2d3f28',
    beetleHi: '#93b083',
    scorpionLight: '#b36b3d',
    scorpionMid: '#854622',
    scorpionDark: '#4f2611',
    scorpionHi: '#dea073',
    boneLight: '#f5ecd9',
    boneMid: '#d7c5a3',
    boneDark: '#9c8865',
    irisBrown: '#5a3d28',
    irisDeep: '#2c1c12',
    sclera: '#fbf7ee',
    scleraShade: '#e3d9c6',
    hornLight: '#efe5ce',
    hornMid: '#c8b694',
    hornDark: '#877556',
    oxCoat: '#8c6241',
    oxDark: '#593b24',
    oxSnout: '#cba287',
    silkCream: '#f6ebd4',
    silkShade: '#d5c09c',
    amberJade: '#f1c754',
    amberJade2: '#c28a1d',
    amberHi: '#fff0b3'
  };

  /* 共通小補助：指定ボックスへ既存部首リグをフィット配置する */
  function addFittedRig(b, rigFn, idPrefix, box, rigOpts, fitOpts) {
    var effRigOpts = Object.assign({ idPrefix: idPrefix }, rigOpts || {});
    var shapes = R.buildWithBox(rigFn, '', box, effRigOpts, Object.assign({
      keepAspect: false,
      maxStretch: 1.5
    }, fitOpts || {}));
    b.addShapes(shapes);
  }

  /* 共通小補助：ビルダーのシェイプ全体を目標 BBox へ微調整フィットして返す */
  function finalizeFitted(b, box, fitOpts) {
    return R.fitShapesToBox(b.shapes, box, Object.assign({
      keepAspect: false,
      maxStretch: 1.24
    }, fitOpts || {}));
  }

  /* ==========================================================================
   * 共通ローカル部品 A: 小篆「黑」（煙出し格子窓「囱」＋かまど炎「炎」＋煤煙）
   * 黒・点（意符）の両方で共有し、公式解説と小篆骨格を厳密に再現する
   * ========================================================================== */
  function drawBlackSootHearth(b, pfx, box, zRange) {
    var tb = createBuilder(pfx);

    /* 背後に立ち上る淡い黒煤の気配（glow: inkBBox 除外） */
    tb.addPolygon({
      id: 'soot_glow',
      z: 0.04,
      points: organicBlob({ cx: 100.0, cy: 78.0, rx: 46.0, ry: 58.0, seed: 71 }),
      fill: EXTRA.sootLight,
      fill2: EXTRA.sootDark,
      opacity: 0.22,
      stroke: null,
      strokeWidth: 0,
      material: 'ember',
      inflate: 0.16,
      maxRadius: 16,
      textureAngle: 1.57,
      inkRole: 'glow'
    });

    /* 上段：煙出し窓「囱」の煤けた土壁・石枠 */
    tb.addPolygon({
      id: 'chimney_frame',
      z: 0.18,
      points: roundedRectPolygon(56.0, 24.0, 88.0, 44.0, 12.0, 34),
      fill: EXTRA.sootMid,
      fill2: EXTRA.sootDark,
      stroke: PAL.inkDeep,
      strokeWidth: 2.3,
      material: 'wood',
      inflate: 0.56,
      maxRadius: 14,
      textureAngle: 0,
      inkRole: 'main'
    });

    /* 煙出し窓の内腔（煤で真っ黒になった開口） */
    tb.addPolygon({
      id: 'chimney_cavity',
      z: 0.24,
      points: roundedRectPolygon(66.0, 32.0, 68.0, 28.0, 7.0, 28),
      fill: EXTRA.sootDark,
      fill2: PAL.inkDeep,
      stroke: PAL.ink,
      strokeWidth: 1.3,
      material: 'ember',
      inflate: 0.26,
      maxRadius: 8,
      textureAngle: 0,
      inkRole: 'detail'
    });

    /* 窓の格子桟（小篆「囱」の十字・斜め木格子） */
    var barV = ribbonFromSpine([
      [100.0, 30.0, 3.4], [100.0, 46.0, 3.6], [100.0, 62.0, 3.4]
    ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
    tb.addPolygon({
      id: 'grate_v',
      z: 0.30,
      points: barV.points,
      spine: barV.spine,
      fill: EXTRA.sootLight,
      fill2: EXTRA.sootDark,
      stroke: PAL.inkDeep,
      strokeWidth: 1.4,
      material: 'wood',
      inflate: 0.36,
      maxRadius: 5,
      textureAngle: 1.57,
      inkRole: 'detail'
    });
    var barH = ribbonFromSpine([
      [64.0, 46.0, 3.0], [100.0, 45.0, 3.2], [136.0, 46.0, 3.0]
    ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
    tb.addPolygon({
      id: 'grate_h',
      z: 0.32,
      points: barH.points,
      spine: barH.spine,
      fill: EXTRA.sootLight,
      fill2: EXTRA.sootDark,
      stroke: PAL.inkDeep,
      strokeWidth: 1.4,
      material: 'wood',
      inflate: 0.36,
      maxRadius: 5,
      textureAngle: 0,
      inkRole: 'detail'
    });

    /* 窓下の煤けたかまど煙道と炉棚（小篆「黑」中段の土くびれ＋横縁） */
    var neck = sampleClosedSpline([
      [74.0, 66.0], [126.0, 66.0], [132.0, 86.0], [142.0, 96.0],
      [100.0, 102.0], [58.0, 96.0], [68.0, 86.0]
    ], 4);
    tb.addPolygon({
      id: 'flue_neck',
      z: 0.38,
      points: neck,
      fill: EXTRA.sootMid,
      fill2: EXTRA.sootDark,
      stroke: PAL.inkDeep,
      strokeWidth: 2.1,
      material: 'wood',
      inflate: 0.52,
      maxRadius: 12,
      textureAngle: 0,
      inkRole: 'main'
    });
    tb.addPolyline({
      id: 'flue_soot_rim',
      z: 0.42,
      points: sampleOpenSpline([[64.0, 92.0], [100.0, 96.0], [136.0, 92.0]], 4),
      taper: [0.6, 0.6],
      stroke: EXTRA.smokePale,
      strokeWidth: 1.4,
      opacity: 0.72,
      material: 'wood',
      carve: 0.22,
      inkRole: 'detail'
    });

    /* 立ち上る黒い煤煙のゆらぎ筋（2本） */
    var smokeL = ribbonFromSpine([
      [82.0, 108.0, 4.8], [76.0, 88.0, 4.2], [84.0, 68.0, 3.2]
    ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.6 });
    tb.addPolygon({
      id: 'smoke_l',
      z: 0.46,
      points: smokeL.points,
      fill: EXTRA.sootDark,
      fill2: EXTRA.sootLight,
      opacity: 0.72,
      stroke: PAL.inkDeep,
      strokeWidth: 1.1,
      material: 'ember',
      inflate: 0.32,
      maxRadius: 6,
      textureAngle: 1.5,
      inkRole: 'detail'
    });
    var smokeR = ribbonFromSpine([
      [118.0, 108.0, 4.8], [124.0, 88.0, 4.2], [116.0, 68.0, 3.2]
    ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.6 });
    tb.addPolygon({
      id: 'smoke_r',
      z: 0.47,
      points: smokeR.points,
      fill: EXTRA.sootDark,
      fill2: EXTRA.sootLight,
      opacity: 0.72,
      stroke: PAL.inkDeep,
      strokeWidth: 1.1,
      material: 'ember',
      inflate: 0.32,
      maxRadius: 6,
      textureAngle: 1.6,
      inkRole: 'detail'
    });

    /* 下段：かまどで燃える二段炎「炎（火）」 */
    var hearthBase = ribbonFromSpine([
      [56.0, 168.0, 6.2], [100.0, 171.0, 7.0], [144.0, 168.0, 6.2]
    ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
    tb.addPolygon({
      id: 'hearth_charcoal',
      z: 0.52,
      points: hearthBase.points,
      spine: hearthBase.spine,
      fill: EXTRA.sootDark,
      fill2: PAL.woodDark,
      stroke: PAL.inkDeep,
      strokeWidth: 2.0,
      material: 'wood',
      inflate: 0.48,
      maxRadius: 8,
      textureAngle: 0,
      inkRole: 'main'
    });

    /* 外炎（小篆「炎」の左右へ広がる火舌と中央主炎） */
    var flameMain = sampleClosedSpline([
      [100.0, 98.0], [116.0, 120.0], [136.0, 114.0], [146.0, 146.0],
      [136.0, 168.0], [100.0, 166.0], [64.0, 168.0], [54.0, 146.0],
      [64.0, 114.0], [84.0, 120.0]
    ], 4);
    tb.addPolygon({
      id: 'flame_outer',
      z: 0.62,
      points: flameMain,
      fill: PAL.flameOut,
      fill2: PAL.flameDeep,
      stroke: PAL.ink,
      strokeWidth: 2.1,
      material: 'flame',
      inflate: 0.62,
      maxRadius: 14,
      textureAngle: 1.57,
      inkRole: 'main'
    });

    /* 中炎 */
    var flameMid = sampleClosedSpline([
      [100.0, 112.0], [114.0, 134.0], [128.0, 136.0], [124.0, 162.0],
      [100.0, 164.0], [76.0, 162.0], [72.0, 136.0], [86.0, 134.0]
    ], 4);
    tb.addPolygon({
      id: 'flame_mid',
      z: 0.72,
      points: flameMid,
      fill: PAL.flameMid,
      fill2: PAL.flameOut,
      stroke: null,
      strokeWidth: 0,
      material: 'flame',
      inflate: 0.48,
      maxRadius: 11,
      textureAngle: 1.57,
      inkRole: 'detail'
    });

    /* 明るい炎芯 */
    var flameCore = sampleClosedSpline([
      [100.0, 130.0], [112.0, 146.0], [108.0, 161.0],
      [92.0, 161.0], [88.0, 146.0]
    ], 4);
    tb.addPolygon({
      id: 'flame_core',
      z: 0.80,
      points: flameCore,
      fill: PAL.flameCore,
      fill2: PAL.flameIn,
      stroke: null,
      strokeWidth: 0,
      material: 'flame',
      inflate: 0.36,
      maxRadius: 8,
      textureAngle: 1.57,
      inkRole: 'detail'
    });

    /* 炉口に赤く熾る火の粉と煤筋 */
    tb.addPolygon({
      id: 'ember_l',
      z: 0.86,
      points: circlePolygon(72.0, 172.0, 3.6, 16),
      fill: PAL.ember,
      fill2: PAL.ember2,
      stroke: PAL.inkDeep,
      strokeWidth: 1.0,
      material: 'ember',
      inflate: 0.34,
      maxRadius: 4,
      textureAngle: 0,
      inkRole: 'detail'
    });
    tb.addPolygon({
      id: 'ember_r',
      z: 0.87,
      points: circlePolygon(128.0, 172.0, 3.6, 16),
      fill: PAL.ember,
      fill2: PAL.ember2,
      stroke: PAL.inkDeep,
      strokeWidth: 1.0,
      material: 'ember',
      inflate: 0.34,
      maxRadius: 4,
      textureAngle: 0,
      inkRole: 'detail'
    });
    tb.addPolyline({
      id: 'soot_streak_top',
      z: 0.90,
      points: sampleOpenSpline([[74.0, 27.0], [100.0, 25.5], [126.0, 27.0]], 3),
      taper: [0.5, 0.5],
      stroke: EXTRA.smokePale,
      strokeWidth: 1.2,
      opacity: 0.65,
      material: 'wood',
      carve: 0.2,
      inkRole: 'detail'
    });

    b.addShapes(R.fitShapesToBox(tb.shapes, box, {
      keepAspect: false,
      maxStretch: 1.48,
      zRange: zRange || [0.10, 0.92]
    }));
  }

  /* ==========================================================================
   * 共通ローカル部品 B: 音符「亲」（上段：古代刃器「辛」＋下段：切りたての「木」）
   * 新・親の音符で共有（立＋木ではなく、公式解説通り「刃物『辛』＋『木』」）
   * ========================================================================== */
  function drawShinWoodPart(b, pfx, box, zRange) {
    var tb = createBuilder(pfx);

    /* 上段：古代の針・彫刻刃器「辛」（Y字状の柄・横鍔・鋭い先刃） */
    var bladeHead = sampleClosedSpline([
      [100.0, 22.0], [126.0, 34.0], [116.0, 56.0], [100.0, 62.0],
      [84.0, 56.0], [74.0, 34.0]
    ], 4);
    tb.addPolygon({
      id: 'shin_blade',
      z: 0.24,
      points: bladeHead,
      fill: EXTRA.bronzeLight,
      fill2: EXTRA.bronzeDark,
      stroke: PAL.ink,
      strokeWidth: 2.1,
      material: 'gold',
      inflate: 0.56,
      maxRadius: 11,
      textureAngle: 1.57,
      inkRole: 'main'
    });

    /* 刃器の横鍔（2段の横帯） */
    var guardTop = ribbonFromSpine([
      [62.0, 58.0, 4.4], [100.0, 55.0, 4.8], [138.0, 58.0, 4.4]
    ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
    tb.addPolygon({
      id: 'shin_guard_top',
      z: 0.34,
      points: guardTop.points,
      spine: guardTop.spine,
      fill: PAL.gold,
      fill2: PAL.gold2,
      stroke: PAL.ink,
      strokeWidth: 1.9,
      material: 'gold',
      inflate: 0.46,
      maxRadius: 7,
      textureAngle: 0,
      inkRole: 'main'
    });

    var guardLow = ribbonFromSpine([
      [56.0, 82.0, 4.4], [100.0, 79.0, 5.0], [144.0, 82.0, 4.4]
    ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
    tb.addPolygon({
      id: 'shin_guard_low',
      z: 0.38,
      points: guardLow.points,
      spine: guardLow.spine,
      fill: EXTRA.bronzeMid,
      fill2: EXTRA.bronzeDark,
      stroke: PAL.ink,
      strokeWidth: 1.9,
      material: 'gold',
      inflate: 0.46,
      maxRadius: 7,
      textureAngle: 0,
      inkRole: 'main'
    });

    /* 刃器の中央軸と左右装飾飾り（辛の縦軸・小枝） */
    var shinShaft = ribbonFromSpine([
      [100.0, 32.0, 4.0], [100.0, 68.0, 4.6], [100.0, 94.0, 4.2]
    ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
    tb.addPolygon({
      id: 'shin_shaft',
      z: 0.42,
      points: shinShaft.points,
      spine: shinShaft.spine,
      fill: PAL.woodMid,
      fill2: PAL.woodDark,
      stroke: PAL.ink,
      strokeWidth: 1.7,
      material: 'wood',
      inflate: 0.42,
      maxRadius: 6,
      textureAngle: 1.57,
      inkRole: 'main'
    });

    tb.addPolyline({
      id: 'shin_edge_hi',
      z: 0.46,
      points: [[96.0, 27.0], [88.0, 44.0], [93.0, 54.0]],
      taper: [0.4, 0.4],
      stroke: EXTRA.bronzeHi,
      strokeWidth: 1.4,
      opacity: 0.85,
      material: 'gold',
      carve: 0.35,
      inkRole: 'detail'
    });

    /* 下段：切りたてのみずみずしい木「木」（枝・幹・左右に張る根） */
    var branchBar = ribbonFromSpine([
      [54.0, 114.0, 4.8], [100.0, 110.0, 5.6], [146.0, 114.0, 4.8]
    ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
    tb.addPolygon({
      id: 'tree_branch',
      z: 0.54,
      points: branchBar.points,
      spine: branchBar.spine,
      fill: PAL.woodLight,
      fill2: PAL.woodDark,
      stroke: PAL.ink,
      strokeWidth: 2.0,
      material: 'wood',
      inflate: 0.48,
      maxRadius: 7,
      textureAngle: 0,
      inkRole: 'main'
    });

    /* 枝先のみずみずしい新葉（左右2枚） */
    tb.addPolygon({
      id: 'leaf_l',
      z: 0.58,
      points: leafPolygon({ x: 74.0, y: 110.0, len: 24.0, width: 10.5, angleDeg: -145, bend: -2.0 }),
      fill: PAL.leafFresh,
      fill2: PAL.leafMid2,
      stroke: PAL.ink,
      strokeWidth: 1.4,
      material: 'foliage',
      inflate: 0.42,
      maxRadius: 6,
      textureAngle: -2.4,
      inkRole: 'detail'
    });
    tb.addPolygon({
      id: 'leaf_r',
      z: 0.59,
      points: leafPolygon({ x: 126.0, y: 110.0, len: 24.0, width: 10.5, angleDeg: -35, bend: 2.0 }),
      fill: PAL.leafFresh,
      fill2: PAL.leafMid2,
      stroke: PAL.ink,
      strokeWidth: 1.4,
      material: 'foliage',
      inflate: 0.42,
      maxRadius: 6,
      textureAngle: -0.6,
      inkRole: 'detail'
    });

    /* 幹と左右へ張る根（小篆「木」の3股根脚） */
    var rootL = ribbonFromSpine([
      [96.0, 122.0, 5.2], [78.0, 146.0, 4.4], [58.0, 170.0, 2.8]
    ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.8 });
    tb.addPolygon({
      id: 'root_l',
      z: 0.64,
      points: rootL.points,
      spine: rootL.spine,
      fill: PAL.woodMid,
      fill2: PAL.woodDark,
      stroke: PAL.ink,
      strokeWidth: 1.9,
      material: 'wood',
      inflate: 0.46,
      maxRadius: 7,
      textureAngle: 2.3,
      inkRole: 'main'
    });
    var rootR = ribbonFromSpine([
      [104.0, 122.0, 5.2], [122.0, 146.0, 4.4], [142.0, 170.0, 2.8]
    ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.8 });
    tb.addPolygon({
      id: 'root_r',
      z: 0.66,
      points: rootR.points,
      spine: rootR.spine,
      fill: PAL.woodMid,
      fill2: PAL.woodDark,
      stroke: PAL.ink,
      strokeWidth: 1.9,
      material: 'wood',
      inflate: 0.46,
      maxRadius: 7,
      textureAngle: 0.85,
      inkRole: 'main'
    });

    var trunk = ribbonFromSpine([
      [100.0, 92.0, 5.6], [100.0, 134.0, 6.4], [100.0, 174.0, 4.6]
    ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
    tb.addPolygon({
      id: 'tree_trunk',
      z: 0.74,
      points: trunk.points,
      spine: trunk.spine,
      fill: PAL.woodLight,
      fill2: PAL.woodDark,
      stroke: PAL.ink,
      strokeWidth: 2.2,
      material: 'wood',
      inflate: 0.56,
      maxRadius: 9,
      textureAngle: 1.57,
      inkRole: 'main'
    });

    /* 木目ライン */
    tb.addPolyline({
      id: 'trunk_grain',
      z: 0.82,
      points: sampleOpenSpline([[98.0, 102.0], [101.0, 134.0], [99.0, 166.0]], 4),
      taper: [0.5, 0.5],
      stroke: PAL.woodHi,
      strokeWidth: 1.25,
      opacity: 0.74,
      material: 'wood',
      carve: 0.25,
      inkRole: 'detail'
    });

    b.addShapes(R.fitShapesToBox(tb.shapes, box, {
      keepAspect: false,
      maxStretch: 1.52,
      zRange: zRange || [0.12, 0.88]
    }));
  }

  /* ==========================================================================
   * 1. 歌（形声・小篆：欠[semantic] ＋ 哥[phonetic]）
   * Stage 1 全体: [49.0, 25.3, 150.9, 174.8]
   * semantic[欠]: [98.8, 25.3, 150.9, 174.8]（中心 124.9, 100.1）
   * phonetic[哥]: [49.0, 30.3, 104.1, 170.7]（中心 76.6, 100.5）
   * ========================================================================== */
  P.registerChar('歌', {
    meta: {
      grade: 2,
      group: 'state',
      kind: 'phono',
      stage1Label: '小篆',
      officialMemo: '口を大きく開けて声を出す「欠」の意味と、音を表す「カ（哥）」を合わせた字'
    },
    phonoParts: function () {
      /* 意符「欠」：口を大きく開けて上へ息・歌声を吐き出す横向きの人 */
      var semB = createBuilder('uta_sem_');

      /* 歌声の響きの淡い気流（glow） */
      semB.addPolygon({
        id: 'voice_glow',
        z: 0.05,
        points: ellipsePolygon(120.0, 56.0, 24.0, 26.0, -0.2, 24),
        fill: PAL.goldHi,
        fill2: EXTRA.steamMid,
        opacity: 0.24,
        stroke: null,
        strokeWidth: 0,
        material: 'feather',
        inflate: 0.14,
        maxRadius: 12,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 上部：大きく口を開けて上方へ吐き出す息・歌声の曲線（小篆「欠」の上部） */
      var breathMain = ribbonFromSpine([
        [104.0, 74.0, 4.4],
        [114.0, 50.0, 5.0],
        [130.0, 36.0, 4.2],
        [142.0, 28.0, 2.4]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.8 });
      semB.addPolygon({
        id: 'breath_main',
        z: 0.24,
        points: breathMain.points,
        spine: breathMain.spine,
        fill: EXTRA.steamLight,
        fill2: EXTRA.steamEdge,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'feather',
        inflate: 0.44,
        maxRadius: 7,
        textureAngle: -0.7,
        inkRole: 'main'
      });

      var breathSub = ribbonFromSpine([
        [118.0, 76.0, 3.6],
        [134.0, 62.0, 4.0],
        [146.0, 54.0, 2.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.4 });
      semB.addPolygon({
        id: 'breath_sub',
        z: 0.28,
        points: breathSub.points,
        spine: breathSub.spine,
        fill: PAL.goldHi,
        fill2: PAL.gold,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'gold',
        inflate: 0.36,
        maxRadius: 5,
        textureAngle: -0.6,
        inkRole: 'detail'
      });

      /* 下段：左向きに口を開けて歌い上げる人物（頭・背中・踏ん張る脚） */
      var legFront = ribbonFromSpine([
        [119.0, 122.0, 5.8],
        [114.0, 148.0, 4.8],
        [105.0, 172.0, 3.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      semB.addPolygon({
        id: 'singer_leg_l',
        z: 0.38,
        points: legFront.points,
        spine: legFront.spine,
        fill: PAL.cloth2,
        fill2: PAL.clothDark,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'cloth',
        inflate: 0.50,
        maxRadius: 8,
        textureAngle: 1.75,
        inkRole: 'main'
      });

      var legBack = ribbonFromSpine([
        [124.0, 120.0, 6.0],
        [136.0, 148.0, 5.4],
        [147.0, 172.0, 3.8]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      semB.addPolygon({
        id: 'singer_leg_r',
        z: 0.42,
        points: legBack.points,
        spine: legBack.spine,
        fill: PAL.cloth,
        fill2: PAL.cloth2,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'cloth',
        inflate: 0.54,
        maxRadius: 8,
        textureAngle: 1.2,
        inkRole: 'main'
      });

      /* 人物の胴体と衣 */
      var torso = sampleClosedSpline([
        [112.0, 88.0], [132.0, 88.0], [138.0, 114.0],
        [130.0, 134.0], [112.0, 130.0], [108.0, 108.0]
      ], 4);
      semB.addPolygon({
        id: 'singer_torso',
        z: 0.52,
        points: torso,
        fill: PAL.clothWarm,
        fill2: PAL.clothWarm2,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'cloth',
        inflate: 0.62,
        maxRadius: 12,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 大きく開いた口と横顔の頭（左斜め上を見上げて声を出す姿） */
      var headPts = sampleClosedSpline([
        [106.0, 74.0], [116.0, 64.0], [134.0, 68.0], [138.0, 84.0],
        [124.0, 94.0], [108.0, 88.0], [116.0, 81.0]
      ], 4);
      semB.addPolygon({
        id: 'singer_head',
        z: 0.64,
        points: headPts,
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'skin',
        inflate: 0.60,
        maxRadius: 11,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 後頭部の結い髪 */
      var hairPts = sampleClosedSpline([
        [119.0, 64.0], [136.0, 66.0], [142.0, 80.0],
        [134.0, 89.0], [127.0, 78.0]
      ], 4);
      semB.addPolygon({
        id: 'singer_hair',
        z: 0.72,
        points: hairPts,
        fill: PAL.hair,
        fill2: PAL.hair2,
        stroke: PAL.ink,
        strokeWidth: 1.7,
        material: 'hair',
        inflate: 0.46,
        maxRadius: 7,
        textureAngle: 0.4,
        inkRole: 'detail'
      });

      /* 大きく開いた口の奥 */
      semB.addPolygon({
        id: 'open_mouth',
        z: 0.76,
        points: ellipsePolygon(110.5, 80.5, 5.2, 4.4, -0.3, 18),
        fill: EXTRA.lacquerDark,
        fill2: PAL.inkDeep,
        stroke: PAL.ink,
        strokeWidth: 1.2,
        material: 'skin',
        inflate: 0.24,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 衣の襟と息の波線 */
      semB.addPolyline({
        id: 'robe_trim',
        z: 0.80,
        points: [[113.0, 94.0], [124.0, 108.0], [131.0, 126.0]],
        taper: [0.7, 0.4],
        stroke: PAL.clothTrim,
        strokeWidth: 1.6,
        opacity: 0.9,
        material: 'cloth',
        carve: 0.25,
        inkRole: 'detail'
      });
      semB.addPolyline({
        id: 'breath_wave',
        z: 0.84,
        points: sampleOpenSpline([[110.0, 62.0], [120.0, 48.0], [134.0, 38.0]], 4),
        taper: [0.5, 0.25],
        stroke: PAL.white,
        strokeWidth: 1.2,
        opacity: 0.8,
        material: 'feather',
        carve: 0.3,
        inkRole: 'detail'
      });

      /* 音符「哥」：曲がり木柄＋器口「口」からなる「可」を上下 2 段に重ねた形 */
      var phoB = createBuilder('uta_pho_');

      /* 上段「可」の曲がる木枠柄（横梁から右端を縦に下る小篆「可」） */
      var topHook = ribbonFromSpine([
        [52.0, 36.0, 4.6], [76.0, 34.0, 5.0], [97.0, 37.0, 4.8],
        [98.0, 62.0, 4.6], [96.0, 88.0, 4.0]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'ka_hook_top',
        z: 0.22,
        points: topHook.points,
        spine: topHook.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'wood',
        inflate: 0.50,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 上段「可」の器口「口」（idPrefix を上下で分離） */
      addFittedRig(phoB, R.mouthVesselRig, 'ka_mth_top_', [54.0, 46.0, 88.0, 82.0], {}, {
        keepAspect: false, maxStretch: 1.35, zRange: [0.30, 0.46]
      });

      /* 下段「可」の曲がる木枠柄（下端が左へ軽く返る長い柄） */
      var botHook = ribbonFromSpine([
        [51.0, 102.0, 4.6], [76.0, 100.0, 5.0], [97.0, 103.0, 4.8],
        [98.0, 136.0, 4.6], [93.0, 166.0, 4.0], [83.0, 168.0, 3.0]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'ka_hook_bot',
        z: 0.54,
        points: botHook.points,
        spine: botHook.spine,
        fill: PAL.woodMid,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'wood',
        inflate: 0.50,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 下段「可」の器口「口」 */
      addFittedRig(phoB, R.mouthVesselRig, 'ka_mth_bot_', [54.0, 114.0, 88.0, 152.0], {}, {
        keepAspect: false, maxStretch: 1.35, zRange: [0.62, 0.80]
      });

      /* 上下「可」の木目・金具ハイライト */
      phoB.addPolyline({
        id: 'ka_grain_top',
        z: 0.84,
        points: [[56.0, 35.0], [78.0, 33.5], [94.0, 36.5]],
        taper: [0.5, 0.5],
        stroke: PAL.woodHi,
        strokeWidth: 1.15,
        opacity: 0.72,
        material: 'wood',
        carve: 0.25,
        inkRole: 'detail'
      });
      phoB.addPolyline({
        id: 'ka_grain_bot',
        z: 0.86,
        points: [[56.0, 101.0], [78.0, 99.5], [94.0, 102.5]],
        taper: [0.5, 0.5],
        stroke: PAL.woodHi,
        strokeWidth: 1.15,
        opacity: 0.72,
        material: 'wood',
        carve: 0.25,
        inkRole: 'detail'
      });

      return [
        { role: 'semantic', part: '欠', scene: finalizeFitted(semB, [98.8, 25.3, 150.9, 174.8]) },
        { role: 'phonetic', part: '哥', scene: finalizeFitted(phoB, [49.0, 30.3, 104.1, 170.7]) }
      ];
    }
  });

  /* ==========================================================================
   * 2. 外（会意・小篆：夜の月「夕」＋亀甲の占いひび「卜」）
   * Stage 1 BBox: [48.7, 26.2, 157.5, 175.1]
   * ========================================================================== */
  P.registerChar('外', {
    meta: {
      grade: 2,
      group: 'state',
      kind: 'compound',
      stage1Label: '小篆',
      officialMemo: '夜の月「夕」と、うらなう「卜」を合わせ、昼の決まりのそとを表す字'
    },
    build: function () {
      var b = createBuilder('soto_');

      /* 夜空の淡い月明かり気配（glow） */
      b.addPolygon({
        id: 'night_glow',
        z: 0.04,
        points: ellipsePolygon(76.0, 96.0, 34.0, 56.0, -0.1, 24),
        fill: PAL.skyLight,
        fill2: PAL.moonLight,
        opacity: 0.22,
        stroke: null,
        strokeWidth: 0,
        material: 'gold',
        inflate: 0.14,
        maxRadius: 14,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 左列：夜の三日月「夕」（小篆の縦長弧に合わせて配置） */
      addFittedRig(b, R.crescentMoonRig, 'soto_mn_', [49.0, 34.0, 100.0, 166.0], {}, {
        keepAspect: false, maxStretch: 1.55, zRange: [0.16, 0.44]
      });

      /* 月に寄り添う夜雲の小帯 */
      var cloudBand = ribbonFromSpine([
        [52.0, 118.0, 3.6], [70.0, 114.0, 4.2], [88.0, 119.0, 3.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'night_cloud',
        z: 0.48,
        points: cloudBand.points,
        fill: PAL.skyMid,
        fill2: PAL.skyDeep,
        opacity: 0.78,
        stroke: PAL.ink,
        strokeWidth: 1.3,
        material: 'cloth',
        inflate: 0.36,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 右列：亀甲・獣骨に入った鋭い占いひび「卜」（小篆の縦線＋右枝割れ） */
      addFittedRig(b, R.divineOracleRig, 'soto_bk_', [104.0, 26.2, 157.5, 175.1], { withMouth: false }, {
        keepAspect: false, maxStretch: 1.55, zRange: [0.52, 0.86]
      });

      /* 灼熱で亀甲に走った焦げ・微細ひびの強調 */
      b.addPolyline({
        id: 'crack_glow_line',
        z: 0.90,
        points: [[124.0, 44.0], [125.0, 96.0], [124.0, 160.0]],
        taper: [0.4, 0.4],
        stroke: PAL.ember,
        strokeWidth: 1.25,
        opacity: 0.78,
        material: 'ember',
        carve: -0.35,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'crack_branch_hi',
        z: 0.92,
        points: [[126.0, 88.0], [139.0, 80.0], [150.0, 74.0]],
        taper: [0.7, 0.25],
        stroke: PAL.ember,
        strokeWidth: 1.25,
        opacity: 0.78,
        material: 'ember',
        carve: -0.35,
        inkRole: 'detail'
      });

      return finalizeFitted(b, [48.7, 26.2, 157.5, 175.1]);
    }
  });

  /* ==========================================================================
   * 3. 楽（象形・甲骨文「樂」：木の台に左右の絹糸を張った弦楽器）
   * Stage 1 BBox: [69.0, 24.4, 131.0, 175.6]（スリム縦長 62×151）
   * ========================================================================== */
  P.registerChar('楽', {
    meta: {
      grade: 2,
      group: 'state',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '木の台に絹糸を張った楽器の形（旧字「樂」）から、音楽・たのしいを表す字'
    },
    build: function () {
      var b = createBuilder('raku_');

      /* 音色の響きを包む淡い気配（glow） */
      b.addPolygon({
        id: 'sound_glow',
        z: 0.04,
        points: ellipsePolygon(100.0, 74.0, 34.0, 44.0, 0, 24),
        fill: PAL.goldHi,
        fill2: PAL.moonLight,
        opacity: 0.22,
        stroke: null,
        strokeWidth: 0,
        material: 'gold',
        inflate: 0.14,
        maxRadius: 12,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 上半：左右一対の撚り合わせた絹糸束「幺＋幺」（甲骨文「樂」モード・下 3 本脚なし） */
      addFittedRig(b, R.silkSkeinRig, 'raku_slk_l_', [70.0, 24.4, 99.5, 96.0], { variant: 'oracle' }, {
        keepAspect: false, maxStretch: 1.4, zRange: [0.16, 0.36]
      });
      addFittedRig(b, R.silkSkeinRig, 'raku_slk_r_', [100.5, 24.4, 130.0, 96.0], { variant: 'oracle' }, {
        keepAspect: false, maxStretch: 1.4, zRange: [0.38, 0.56]
      });

      /* 左右の糸束を中央で束ねて張る金色の弦留め・共鳴駒 */
      b.addPolygon({
        id: 'bridge_knot',
        z: 0.60,
        points: roundedRectPolygon(86.0, 88.0, 28.0, 12.0, 5.0, 22),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.8,
        material: 'gold',
        inflate: 0.50,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 下半：木の楽器台「木」（横腕＋中央支柱＋左右に踏ん張る脚） */
      var crossArm = ribbonFromSpine([
        [72.0, 108.0, 4.4], [100.0, 104.0, 5.2], [128.0, 108.0, 4.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'stand_arm',
        z: 0.66,
        points: crossArm.points,
        spine: crossArm.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'wood',
        inflate: 0.48,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'main'
      });

      var legL = ribbonFromSpine([
        [98.0, 140.0, 5.0], [84.0, 158.0, 4.2], [72.0, 173.0, 3.0]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'stand_leg_l',
        z: 0.70,
        points: legL.points,
        spine: legL.spine,
        fill: PAL.woodMid,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'wood',
        inflate: 0.46,
        maxRadius: 7,
        textureAngle: 2.3,
        inkRole: 'main'
      });

      var legR = ribbonFromSpine([
        [102.0, 140.0, 5.0], [116.0, 158.0, 4.2], [128.0, 173.0, 3.0]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'stand_leg_r',
        z: 0.72,
        points: legR.points,
        spine: legR.spine,
        fill: PAL.woodMid,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'wood',
        inflate: 0.46,
        maxRadius: 7,
        textureAngle: 0.8,
        inkRole: 'main'
      });

      var centerPost = ribbonFromSpine([
        [100.0, 98.0, 5.6], [100.0, 136.0, 6.0], [100.0, 173.0, 4.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'stand_post',
        z: 0.78,
        points: centerPost.points,
        spine: centerPost.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'wood',
        inflate: 0.56,
        maxRadius: 9,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 木台の横桟・木目ディテール */
      b.addPolyline({
        id: 'stand_grain',
        z: 0.86,
        points: [[98.5, 108.0], [100.5, 138.0], [99.0, 166.0]],
        taper: [0.5, 0.5],
        stroke: PAL.woodHi,
        strokeWidth: 1.25,
        opacity: 0.78,
        material: 'wood',
        carve: 0.25,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'bridge_hi',
        z: 0.88,
        points: [[89.0, 91.0], [100.0, 90.0], [111.0, 91.0]],
        taper: [0.5, 0.5],
        stroke: PAL.goldCore,
        strokeWidth: 1.2,
        opacity: 0.85,
        material: 'gold',
        carve: 0.3,
        inkRole: 'detail'
      });

      return finalizeFitted(b, [69.0, 24.4, 131.0, 175.6]);
    }
  });

  /* ==========================================================================
   * 4. 汽（形声・小篆：氵[semantic] ＋ 气[phonetic]）
   * Stage 1 全体: [47.8, 22.9, 152.2, 177.1]
   * semantic[氵]: [47.8, 22.9, 98.6, 171.4]（中心 73.2, 97.2）
   * phonetic[气]: [97.4, 26.3, 152.2, 177.1]（中心 124.8, 101.7）
   * ========================================================================== */
  P.registerChar('汽', {
    meta: {
      grade: 2,
      group: 'state',
      kind: 'phono',
      stage1Label: '小篆',
      officialMemo: '水（氵）の意味と、音を表す「キ（气）」を合わせた字'
    },
    phonoParts: function () {
      /* 意符「氵」：流れる水としぶき */
      var semB = createBuilder('ki_sem_');
      addFittedRig(semB, R.waterDropsRig, 'ki_wat_', [47.8, 22.9, 98.6, 171.4], {}, {
        keepAspect: false, maxStretch: 1.55, zRange: [0.16, 0.84]
      });
      semB.addPolygon({
        id: 'splash_extra',
        z: 0.88,
        points: teardropPolygon({ cx: 56.0, cy: 88.0, rx: 4.0, ry: 6.5, rotDeg: -16, points: 18 }),
        fill: PAL.waterLight,
        fill2: PAL.waterMid,
        stroke: PAL.ink,
        strokeWidth: 1.3,
        material: 'cloth',
        inflate: 0.44,
        maxRadius: 5,
        textureAngle: 1.4,
        inkRole: 'detail'
      });

      /* 音符「气」：小篆「气」の通り、上 3 層の雲気帯と右端を長く垂れ下がる蒸気筋 */
      var phoB = createBuilder('ki_pho_');

      /* 立ち上る湯気の淡い気配（glow） */
      phoB.addPolygon({
        id: 'steam_glow',
        z: 0.05,
        points: ellipsePolygon(124.0, 92.0, 26.0, 62.0, 0, 24),
        fill: EXTRA.steamLight,
        fill2: EXTRA.steamMid,
        opacity: 0.30,
        stroke: null,
        strokeWidth: 0,
        material: 'feather',
        inflate: 0.14,
        maxRadius: 14,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 第 1 層：一番上にたなびく雲気（左上から右へ弧を描く） */
      var layer1 = ribbonFromSpine([
        [102.0, 48.0, 4.4],
        [114.0, 34.0, 5.6],
        [134.0, 34.0, 5.4],
        [149.0, 42.0, 3.8]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.8 });
      phoB.addPolygon({
        id: 'vapor_layer_1',
        z: 0.24,
        points: layer1.points,
        spine: layer1.spine,
        fill: EXTRA.steamLight,
        fill2: EXTRA.steamMid,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'feather',
        inflate: 0.46,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 第 2 層：中段にたなびく湯気帯 */
      var layer2 = ribbonFromSpine([
        [100.0, 74.0, 4.8],
        [118.0, 66.0, 5.8],
        [136.0, 67.0, 5.2],
        [149.0, 74.0, 3.6]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.6 });
      phoB.addPolygon({
        id: 'vapor_layer_2',
        z: 0.38,
        points: layer2.points,
        spine: layer2.spine,
        fill: EXTRA.steamLight,
        fill2: EXTRA.steamEdge,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'feather',
        inflate: 0.48,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 第 3 層：横へたなびいてから右端を大きく下へ垂れ、末端で跳ねる小篆「气」の主筋 */
      var layer3 = ribbonFromSpine([
        [99.0, 101.0, 5.0],
        [118.0, 96.0, 5.8],
        [138.0, 102.0, 6.0],
        [141.0, 128.0, 5.8],
        [142.0, 156.0, 5.2],
        [148.0, 174.0, 3.4]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 3.0 });
      phoB.addPolygon({
        id: 'vapor_layer_3',
        z: 0.54,
        points: layer3.points,
        spine: layer3.spine,
        fill: EXTRA.steamLight,
        fill2: EXTRA.steamEdge,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'feather',
        inflate: 0.54,
        maxRadius: 9,
        textureAngle: 1.4,
        inkRole: 'main'
      });

      /* 湯気のふっくら雲玉（立体的な蒸気塊） */
      phoB.addPolygon({
        id: 'vapor_puff_top',
        z: 0.62,
        points: organicBlob({ cx: 122.0, cy: 36.0, rx: 11.0, ry: 6.5, seed: 11 }),
        fill: PAL.waterFoam,
        fill2: EXTRA.steamMid,
        stroke: PAL.inkSoft,
        strokeWidth: 1.1,
        material: 'feather',
        inflate: 0.40,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'detail'
      });
      phoB.addPolygon({
        id: 'vapor_puff_mid',
        z: 0.66,
        points: organicBlob({ cx: 116.0, cy: 126.0, rx: 8.5, ry: 6.0, seed: 23 }),
        fill: PAL.waterFoam,
        fill2: EXTRA.steamMid,
        stroke: PAL.inkSoft,
        strokeWidth: 1.1,
        material: 'feather',
        inflate: 0.36,
        maxRadius: 6,
        textureAngle: 0.2,
        inkRole: 'detail'
      });
      phoB.addPolygon({
        id: 'vapor_puff_low',
        z: 0.70,
        points: organicBlob({ cx: 112.0, cy: 152.0, rx: 7.0, ry: 5.5, seed: 37 }),
        fill: EXTRA.steamLight,
        fill2: EXTRA.steamMid,
        stroke: PAL.inkSoft,
        strokeWidth: 1.0,
        material: 'feather',
        inflate: 0.34,
        maxRadius: 5,
        textureAngle: -0.2,
        inkRole: 'detail'
      });

      /* 湯気の気流ハイライト線（3本） */
      phoB.addPolyline({
        id: 'vapor_hi_1',
        z: 0.78,
        points: sampleOpenSpline([[107.0, 39.0], [122.0, 33.0], [140.0, 36.0]], 3),
        taper: [0.4, 0.3],
        stroke: PAL.white,
        strokeWidth: 1.3,
        opacity: 0.85,
        material: 'feather',
        carve: 0.3,
        inkRole: 'detail'
      });
      phoB.addPolyline({
        id: 'vapor_hi_2',
        z: 0.80,
        points: sampleOpenSpline([[105.0, 71.0], [123.0, 65.5], [140.0, 68.5]], 3),
        taper: [0.4, 0.3],
        stroke: PAL.white,
        strokeWidth: 1.25,
        opacity: 0.82,
        material: 'feather',
        carve: 0.3,
        inkRole: 'detail'
      });
      phoB.addPolyline({
        id: 'vapor_hi_3',
        z: 0.82,
        points: sampleOpenSpline([[107.0, 99.0], [134.0, 102.0], [140.0, 134.0], [143.0, 164.0]], 4),
        taper: [0.5, 0.25],
        stroke: PAL.white,
        strokeWidth: 1.35,
        opacity: 0.85,
        material: 'feather',
        carve: 0.3,
        inkRole: 'detail'
      });

      return [
        { role: 'semantic', part: '氵', scene: finalizeFitted(semB, [47.8, 22.9, 98.6, 171.4]) },
        { role: 'phonetic', part: '气', scene: finalizeFitted(phoB, [97.4, 26.3, 152.2, 177.1]) }
      ];
    }
  });

  /* ==========================================================================
   * 5. 強（形声・小篆：左に音符「弘（弓＋厶）」・右に意符「虫（甲虫）」）
   * Stage 1 全体: [52.4, 23.6, 147.6, 176.4]
   * semantic[虫]: [91.0, 23.6, 147.6, 174.9]（中心 119.3, 99.3）
   * phonetic[弘]: [52.4, 24.9, 90.0, 176.4]（中心 71.2, 100.7）
   * ========================================================================== */
  P.registerChar('強', {
    meta: {
      grade: 2,
      group: 'state',
      kind: 'phono',
      stage1Label: '小篆',
      officialMemo: '殻の硬い甲虫「虫」の意味と、音を表す「キョウ（弘）」を合わせた字'
    },
    phonoParts: function () {
      /* 意符「虫」：右列に縦向きの硬い殻の甲虫（ゾウムシ類：頭・触角・甲殻・節足） */
      var semB = createBuilder('kyo_sem_');

      /* 左右の 6 本の節足 */
      var legs = [
        { id: 'leg_l1', pts: [[110.0, 74.0, 2.8], [98.0, 66.0, 2.2], [93.0, 56.0, 1.4]] },
        { id: 'leg_r1', pts: [[129.0, 74.0, 2.8], [140.0, 66.0, 2.2], [145.0, 56.0, 1.4]] },
        { id: 'leg_l2', pts: [[108.0, 100.0, 3.0], [96.0, 102.0, 2.2], [92.0, 112.0, 1.4]] },
        { id: 'leg_r2', pts: [[131.0, 100.0, 3.0], [142.0, 102.0, 2.2], [146.0, 112.0, 1.4]] },
        { id: 'leg_l3', pts: [[110.0, 128.0, 3.0], [98.0, 140.0, 2.2], [95.0, 154.0, 1.5]] },
        { id: 'leg_r3', pts: [[129.0, 128.0, 3.0], [140.0, 140.0, 2.2], [144.0, 154.0, 1.5]] }
      ];
      for (var li = 0; li < legs.length; li++) {
        var lg = ribbonFromSpine(legs[li].pts, { samplesPerSeg: 3, capStart: 'round', capEnd: 'pointed', tipEndLen: 1.8 });
        semB.addPolygon({
          id: legs[li].id,
          z: 0.16 + li * 0.02,
          points: lg.points,
          spine: lg.spine,
          fill: EXTRA.beetleDark,
          fill2: PAL.inkDeep,
          stroke: PAL.ink,
          strokeWidth: 1.4,
          material: 'wood',
          inflate: 0.34,
          maxRadius: 4,
          textureAngle: 0,
          inkRole: 'main'
        });
      }

      /* ゾウムシの長い口吻と一対の触角（小篆「虫」の上端突起） */
      var snout = ribbonFromSpine([
        [119.0, 56.0, 4.2], [119.0, 38.0, 3.2], [119.0, 26.0, 2.2]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      semB.addPolygon({
        id: 'beetle_snout',
        z: 0.34,
        points: snout.points,
        spine: snout.spine,
        fill: EXTRA.beetleDark,
        fill2: EXTRA.beetleShell,
        stroke: PAL.ink,
        strokeWidth: 1.7,
        material: 'wood',
        inflate: 0.42,
        maxRadius: 5,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      var antL = ribbonFromSpine([
        [116.0, 44.0, 1.8], [106.0, 36.0, 1.5], [100.0, 30.0, 1.2]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      semB.addPolygon({
        id: 'ant_l',
        z: 0.36,
        points: antL.points,
        fill: EXTRA.beetleDark,
        fill2: PAL.inkDeep,
        stroke: PAL.ink,
        strokeWidth: 1.1,
        material: 'wood',
        inflate: 0.28,
        maxRadius: 4,
        textureAngle: 2.3,
        inkRole: 'detail'
      });
      var antR = ribbonFromSpine([
        [122.0, 44.0, 1.8], [132.0, 36.0, 1.5], [138.0, 30.0, 1.2]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      semB.addPolygon({
        id: 'ant_r',
        z: 0.37,
        points: antR.points,
        fill: EXTRA.beetleDark,
        fill2: PAL.inkDeep,
        stroke: PAL.ink,
        strokeWidth: 1.1,
        material: 'wood',
        inflate: 0.28,
        maxRadius: 4,
        textureAngle: 0.8,
        inkRole: 'detail'
      });

      /* 胸部（前胸背板） */
      semB.addPolygon({
        id: 'beetle_thorax',
        z: 0.46,
        points: ellipsePolygon(119.5, 66.0, 14.5, 13.0, 0, 24),
        fill: EXTRA.beetleShell,
        fill2: EXTRA.beetleDark,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'wood',
        inflate: 0.62,
        maxRadius: 11,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 硬い甲殻の腹部・鞘翅（縦長楕円） */
      var elytra = sampleClosedSpline([
        [119.5, 76.0], [136.0, 90.0], [138.0, 128.0], [130.0, 158.0],
        [119.5, 173.0], [109.0, 158.0], [101.0, 128.0], [103.0, 90.0]
      ], 4);
      semB.addPolygon({
        id: 'beetle_elytra',
        z: 0.56,
        points: elytra,
        spine: [[119.5, 84.0, 14.0], [119.5, 122.0, 17.5], [119.5, 162.0, 9.0]],
        fill: EXTRA.beetleShell,
        fill2: EXTRA.beetleDark,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'wood',
        inflate: 0.72,
        maxRadius: 15,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 甲殻の中央合わせ目と硬質な艶ハイライト */
      semB.addPolyline({
        id: 'elytra_seam',
        z: 0.66,
        points: [[119.5, 78.0], [119.5, 124.0], [119.5, 169.0]],
        taper: [0.6, 0.4],
        stroke: PAL.inkDeep,
        strokeWidth: 1.6,
        opacity: 0.85,
        material: 'wood',
        carve: -0.4,
        inkRole: 'detail'
      });
      semB.addPolyline({
        id: 'elytra_hi_l',
        z: 0.70,
        points: sampleOpenSpline([[111.0, 92.0], [108.0, 120.0], [112.0, 150.0]], 4),
        taper: [0.4, 0.3],
        stroke: EXTRA.beetleHi,
        strokeWidth: 1.6,
        opacity: 0.78,
        material: 'gold',
        carve: 0.35,
        inkRole: 'detail'
      });
      semB.addPolyline({
        id: 'elytra_hi_r',
        z: 0.72,
        points: sampleOpenSpline([[128.0, 92.0], [131.0, 120.0], [127.0, 150.0]], 4),
        taper: [0.4, 0.3],
        stroke: EXTRA.beetleHi,
        strokeWidth: 1.4,
        opacity: 0.68,
        material: 'gold',
        carve: 0.3,
        inkRole: 'detail'
      });

      /* 音符「弘」：左列に力強くしなる弓「弓」＋弦結び「厶」 */
      var phoB = createBuilder('kyo_pho_');
      addFittedRig(phoB, R.bowRig, 'kyo_bow_', [52.4, 24.9, 84.0, 176.4], {}, {
        keepAspect: false, maxStretch: 1.75, zRange: [0.18, 0.66]
      });

      /* 弓の右脇に結び留められた響き弦結び「厶」 */
      var knotLoop = sampleClosedSpline([
        [78.0, 96.0], [87.0, 102.0], [89.0, 118.0], [79.0, 124.0], [71.0, 114.0]
      ], 4);
      phoB.addPolygon({
        id: 'hiro_mu_knot',
        z: 0.74,
        points: knotLoop,
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.8,
        material: 'gold',
        inflate: 0.48,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'main'
      });
      phoB.addPolygon({
        id: 'hiro_mu_hole',
        z: 0.78,
        points: circlePolygon(80.0, 111.0, 3.6, 16),
        fill: PAL.paper,
        fill2: PAL.clothTrim,
        stroke: PAL.ink,
        strokeWidth: 1.2,
        material: 'cloth',
        inflate: 0.22,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });
      phoB.addPolyline({
        id: 'hiro_twang',
        z: 0.84,
        points: sampleOpenSpline([[66.0, 62.0], [63.0, 100.0], [66.0, 138.0]], 4),
        taper: [0.3, 0.3],
        stroke: PAL.goldHi,
        strokeWidth: 1.2,
        opacity: 0.78,
        material: 'gold',
        carve: 0.3,
        inkRole: 'detail'
      });

      return [
        { role: 'semantic', part: '虫', scene: finalizeFitted(semB, [91.0, 23.6, 147.6, 174.9]) },
        { role: 'phonetic', part: '弘', scene: finalizeFitted(phoB, [52.4, 24.9, 90.0, 176.4]) }
      ];
    }
  });

  /* ==========================================================================
   * 6. 元（指事・甲骨文：横向きの人「儿」の頭頂を横線「二」で強調）
   * Stage 1 BBox: [48.4, 27.9, 148.9, 170.5]
   * ========================================================================== */
  P.registerChar('元', {
    meta: {
      grade: 2,
      group: 'state',
      kind: 'ideograph',
      stage1Label: '甲骨文',
      officialMemo: '横向きの人「儿」の頭部を横線「二」で強調し、あたま・はじめを示した字'
    },
    build: function () {
      var b = createBuilder('gen_');

      /* 頭頂を強調する指事の淡い光暈（glow） */
      b.addPolygon({
        id: 'crown_glow',
        z: 0.04,
        points: ellipsePolygon(98.0, 44.0, 44.0, 22.0, 0, 24),
        fill: PAL.goldHi,
        fill2: PAL.moonLight,
        opacity: 0.28,
        stroke: null,
        strokeWidth: 0,
        material: 'gold',
        inflate: 0.14,
        maxRadius: 12,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 上段：頭頂を指し示す 2 本の水平な指事線・冠標「二」 */
      var barTop = ribbonFromSpine([
        [68.0, 32.0, 4.4], [100.0, 30.0, 4.8], [132.0, 32.0, 4.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'mark_top',
        z: 0.22,
        points: barTop.points,
        spine: barTop.spine,
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'gold',
        inflate: 0.48,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'main'
      });

      var barMid = ribbonFromSpine([
        [52.0, 48.0, 4.8], [98.0, 46.0, 5.4], [146.0, 48.0, 4.8]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'mark_mid',
        z: 0.28,
        points: barMid.points,
        spine: barMid.spine,
        fill: PAL.vermilion,
        fill2: PAL.vermilion2,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'gold',
        inflate: 0.50,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 下段：甲骨文シルエット通り、左向きに立つ横向きの人物「儿」 */
      /* 前に差し出す腕（左向き） */
      var arm = ribbonFromSpine([
        [96.0, 92.0, 6.0], [74.0, 92.0, 5.0], [56.0, 82.0, 4.0]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'person_arm',
        z: 0.38,
        points: arm.points,
        spine: arm.spine,
        fill: PAL.cloth,
        fill2: PAL.cloth2,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'cloth',
        inflate: 0.52,
        maxRadius: 8,
        textureAngle: 2.9,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'person_hand',
        z: 0.42,
        points: circlePolygon(54.0, 80.0, 5.0, 18),
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'skin',
        inflate: 0.44,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 奥の脚・手前の脚（すっと伸びる甲骨文「儿」の縦脚） */
      var legBack = ribbonFromSpine([
        [96.0, 124.0, 6.2], [93.0, 146.0, 5.4], [88.0, 168.0, 4.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'person_leg_back',
        z: 0.44,
        points: legBack.points,
        spine: legBack.spine,
        fill: PAL.cloth2,
        fill2: PAL.clothDark,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'cloth',
        inflate: 0.50,
        maxRadius: 8,
        textureAngle: 1.68,
        inkRole: 'main'
      });

      var legFront = ribbonFromSpine([
        [106.0, 124.0, 6.8], [108.0, 148.0, 5.8], [112.0, 168.0, 4.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'person_leg_front',
        z: 0.48,
        points: legFront.points,
        spine: legFront.spine,
        fill: PAL.cloth,
        fill2: PAL.cloth2,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'cloth',
        inflate: 0.56,
        maxRadius: 9,
        textureAngle: 1.48,
        inkRole: 'main'
      });

      /* 胴体（古代の衣） */
      var torso = sampleClosedSpline([
        [86.0, 82.0], [110.0, 80.0], [116.0, 110.0],
        [112.0, 134.0], [88.0, 132.0], [84.0, 106.0]
      ], 4);
      b.addPolygon({
        id: 'person_torso',
        z: 0.58,
        points: torso,
        fill: PAL.cloth,
        fill2: PAL.cloth2,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'cloth',
        inflate: 0.64,
        maxRadius: 13,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 腰帯 */
      var sash = ribbonFromSpine([
        [85.0, 118.0, 3.8], [100.0, 120.0, 4.2], [115.0, 118.0, 3.8]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'person_sash',
        z: 0.64,
        points: sash.points,
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'gold',
        inflate: 0.42,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 強調された大きな横顔の頭部（左向き、すぐ上に「二」の横線） */
      var headPts = sampleClosedSpline([
        [72.0, 62.0], [86.0, 52.0], [108.0, 54.0], [116.0, 68.0],
        [108.0, 82.0], [86.0, 84.0], [74.0, 76.0]
      ], 4);
      b.addPolygon({
        id: 'person_head',
        z: 0.74,
        points: headPts,
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'skin',
        inflate: 0.68,
        maxRadius: 13,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 頭頂の結い髪と額の冠帯 */
      var hairPts = sampleClosedSpline([
        [84.0, 53.0], [106.0, 52.0], [118.0, 66.0],
        [112.0, 80.0], [102.0, 72.0], [94.0, 62.0]
      ], 4);
      b.addPolygon({
        id: 'person_hair',
        z: 0.80,
        points: hairPts,
        fill: PAL.hair,
        fill2: PAL.hair2,
        stroke: PAL.ink,
        strokeWidth: 1.8,
        material: 'hair',
        inflate: 0.50,
        maxRadius: 9,
        textureAngle: 0.3,
        inkRole: 'main'
      });

      /* 標線の光沢ハイライトと衣の襟線 */
      b.addPolyline({
        id: 'mark_top_hi',
        z: 0.86,
        points: [[74.0, 30.5], [100.0, 29.0], [126.0, 30.5]],
        taper: [0.4, 0.4],
        stroke: PAL.goldCore,
        strokeWidth: 1.2,
        opacity: 0.85,
        material: 'gold',
        carve: 0.3,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'robe_fold',
        z: 0.88,
        points: [[90.0, 88.0], [98.0, 102.0], [106.0, 116.0]],
        taper: [0.7, 0.4],
        stroke: PAL.clothTrim,
        strokeWidth: 1.5,
        opacity: 0.88,
        material: 'cloth',
        carve: 0.25,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'mark_mid_hi',
        z: 0.90,
        points: [[62.0, 46.5], [98.0, 45.0], [136.0, 46.5]],
        taper: [0.4, 0.4],
        stroke: EXTRA.lacquerHi,
        strokeWidth: 1.25,
        opacity: 0.84,
        material: 'gold',
        carve: 0.3,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'brow_eye_dot',
        z: 0.92,
        points: circlePolygon(82.0, 66.0, 2.2, 16),
        fill: PAL.inkDeep,
        fill2: PAL.hair2,
        stroke: null,
        strokeWidth: 0,
        material: 'hair',
        inflate: 0.26,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });

      return finalizeFitted(b, [48.4, 27.9, 148.9, 170.5]);
    }
  });

  /* ==========================================================================
   * 7. 古（会意・甲骨文：堅い盾・枠「十」＋古びた器口「口」）
   * Stage 1 BBox: [62.2, 24.4, 137.8, 175.6]
   * ========================================================================== */
  P.registerChar('古', {
    meta: {
      grade: 2,
      group: 'state',
      kind: 'compound',
      stage1Label: '甲骨文',
      officialMemo: '堅い盾・枠「十」と器・口「口」を合わせ、古くて堅固なものを表す字'
    },
    build: function () {
      var b = createBuilder('ko_');

      /* 上段：堅固な盾・標枠「十」（中央を貫く縦柱＋中段の堅牢な枠盾） */
      var centerPost = ribbonFromSpine([
        [100.0, 25.0, 5.2], [100.0, 68.0, 6.0], [100.0, 116.0, 5.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'shield_post',
        z: 0.20,
        points: centerPost.points,
        spine: centerPost.spine,
        fill: PAL.woodMid,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'wood',
        inflate: 0.52,
        maxRadius: 8,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 甲骨文「古」上部の方形盾枠（中段にどっしり構える青銅・堅木の枠） */
      b.addPolygon({
        id: 'shield_frame',
        z: 0.30,
        points: roundedRectPolygon(66.0, 44.0, 68.0, 46.0, 9.0, 36),
        fill: EXTRA.bronzeMid,
        fill2: EXTRA.bronzeDark,
        stroke: PAL.ink,
        strokeWidth: 2.3,
        material: 'gold',
        inflate: 0.62,
        maxRadius: 14,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 盾枠の内板（古びた青銅と木彫りの十字補強） */
      b.addPolygon({
        id: 'shield_inner',
        z: 0.36,
        points: roundedRectPolygon(75.0, 52.0, 50.0, 30.0, 5.0, 28),
        fill: EXTRA.bronzeLight,
        fill2: EXTRA.bronzeMid,
        stroke: PAL.ink,
        strokeWidth: 1.4,
        material: 'gold',
        inflate: 0.36,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 盾中央の十字梁と四隅の鋲（堅固さの象徴） */
      var crossH = ribbonFromSpine([
        [67.0, 67.0, 3.8], [100.0, 67.0, 4.2], [133.0, 67.0, 3.8]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'shield_bar_h',
        z: 0.42,
        points: crossH.points,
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
      var crossV = ribbonFromSpine([
        [100.0, 45.0, 3.8], [100.0, 67.0, 4.2], [100.0, 89.0, 3.8]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'shield_bar_v',
        z: 0.44,
        points: crossV.points,
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'gold',
        inflate: 0.44,
        maxRadius: 6,
        textureAngle: 1.57,
        inkRole: 'detail'
      });

      var rivets = [[73.0, 50.0], [127.0, 50.0], [73.0, 84.0], [127.0, 84.0]];
      for (var ri = 0; ri < rivets.length; ri++) {
        b.addPolygon({
          id: 'rivet_' + ri,
          z: 0.48 + ri * 0.01,
          points: circlePolygon(rivets[ri][0], rivets[ri][1], 2.8, 16),
          fill: PAL.goldHi,
          fill2: PAL.gold2,
          stroke: PAL.ink,
          strokeWidth: 1.0,
          material: 'gold',
          inflate: 0.34,
          maxRadius: 4,
          textureAngle: 0,
          inkRole: 'detail'
        });
      }

      /* 下段：どっしりした古青銅・土器の器口「口」 */
      addFittedRig(b, R.mouthVesselRig, 'ko_mth_', [62.2, 108.0, 137.8, 175.6], {}, {
        keepAspect: false, maxStretch: 1.38, zRange: [0.56, 0.86]
      });

      /* 盾の上縁ハイライトと古びた刻み線 */
      b.addPolyline({
        id: 'shield_hi',
        z: 0.90,
        points: [[72.0, 47.0], [100.0, 46.0], [128.0, 47.0]],
        taper: [0.5, 0.5],
        stroke: EXTRA.bronzeHi,
        strokeWidth: 1.3,
        opacity: 0.8,
        material: 'gold',
        carve: 0.3,
        inkRole: 'detail'
      });

      return finalizeFitted(b, [62.2, 24.4, 137.8, 175.6]);
    }
  });

  /* ==========================================================================
   * 8. 午（象形・甲骨文：穀物をつく中央がくびれた木の杵）
   * Stage 1 BBox: [86.1, 25.0, 113.9, 175.0]（w <= 66 && h >= 110 必須）
   * ========================================================================== */
  P.registerChar('午', {
    meta: {
      grade: 2,
      group: 'state',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '穀物をつく中央がくびれた木の杵（きね）の形から生まれ、十二支・正午に借りられた字'
    },
    build: function () {
      var b = createBuilder('go_');

      /* 杵の背後のごく淡い影（glow） */
      b.addPolygon({
        id: 'pestle_glow',
        z: 0.04,
        points: ellipsePolygon(100.0, 172.0, 18.0, 5.0, 0, 20),
        fill: PAL.earthShadow,
        fill2: PAL.woodDark,
        opacity: 0.24,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.14,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 杵本体：上下端がふっくら膨らみ、中央が細くくびれる甲骨文「午」の骨格 */
      var pestleBody = sampleClosedSpline([
        [100.0, 25.0], [111.0, 31.0], [113.0, 48.0], [107.0, 68.0],
        [111.0, 86.0], [110.0, 102.0], [106.5, 126.0], [113.5, 152.0],
        [111.0, 170.0], [100.0, 175.0], [89.0, 170.0], [86.5, 152.0],
        [93.5, 126.0], [90.0, 102.0], [89.0, 86.0], [93.0, 68.0],
        [87.0, 48.0], [89.0, 31.0]
      ], 4);
      b.addPolygon({
        id: 'pestle_body',
        z: 0.24,
        points: pestleBody,
        spine: [
          [100.0, 34.0, 11.0], [100.0, 68.0, 6.5], [100.0, 92.0, 9.5],
          [100.0, 126.0, 6.5], [100.0, 162.0, 11.5]
        ],
        fill: PAL.woodLight,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'wood',
        inflate: 0.72,
        maxRadius: 12,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 上の搗き頭の丸い木口キャップ */
      b.addPolygon({
        id: 'head_top_cap',
        z: 0.34,
        points: ellipsePolygon(100.0, 34.0, 9.8, 5.2, 0, 20),
        fill: PAL.woodHi,
        fill2: PAL.woodLight,
        stroke: PAL.inkSoft,
        strokeWidth: 1.2,
        material: 'wood',
        inflate: 0.42,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 下の搗き頭の摩耗した木底 */
      b.addPolygon({
        id: 'head_bot_cap',
        z: 0.36,
        points: ellipsePolygon(100.0, 166.0, 10.2, 5.6, 0, 20),
        fill: PAL.woodMid,
        fill2: PAL.woodDark,
        stroke: PAL.inkSoft,
        strokeWidth: 1.2,
        material: 'wood',
        inflate: 0.42,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 中央握り部の節・革巻き帯（甲骨文「午」の中段ふくらみに合致） */
      b.addPolygon({
        id: 'grip_band',
        z: 0.48,
        points: roundedRectPolygon(88.5, 81.0, 23.0, 22.0, 5.5, 24),
        fill: EXTRA.copperMid,
        fill2: EXTRA.copperDark,
        stroke: PAL.ink,
        strokeWidth: 1.7,
        material: 'cloth',
        inflate: 0.50,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 握り帯の上下縁リングと中央紐 */
      b.addPolyline({
        id: 'grip_ring_top',
        z: 0.56,
        points: [[89.5, 85.0], [100.0, 86.5], [110.5, 85.0]],
        taper: [0.7, 0.7],
        stroke: PAL.gold,
        strokeWidth: 1.4,
        opacity: 0.88,
        material: 'gold',
        carve: 0.25,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'grip_ring_mid',
        z: 0.58,
        points: [[89.5, 92.0], [100.0, 93.5], [110.5, 92.0]],
        taper: [0.7, 0.7],
        stroke: PAL.clothTrim,
        strokeWidth: 1.3,
        opacity: 0.84,
        material: 'cloth',
        carve: 0.2,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'grip_ring_bot',
        z: 0.60,
        points: [[89.5, 99.0], [100.0, 100.5], [110.5, 99.0]],
        taper: [0.7, 0.7],
        stroke: PAL.gold,
        strokeWidth: 1.4,
        opacity: 0.88,
        material: 'gold',
        carve: 0.25,
        inkRole: 'detail'
      });

      /* 上下胴の美しい縦木目と立体ハイライト・陰影（6本） */
      b.addPolyline({
        id: 'grain_top_l',
        z: 0.66,
        points: sampleOpenSpline([[94.5, 42.0], [96.0, 58.0], [96.5, 76.0]], 3),
        taper: [0.5, 0.5],
        stroke: PAL.woodHi,
        strokeWidth: 1.4,
        opacity: 0.78,
        material: 'wood',
        carve: 0.3,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'grain_top_r',
        z: 0.68,
        points: sampleOpenSpline([[106.5, 44.0], [104.5, 60.0], [103.5, 76.0]], 3),
        taper: [0.5, 0.5],
        stroke: PAL.woodDark,
        strokeWidth: 1.3,
        opacity: 0.72,
        material: 'wood',
        carve: -0.3,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'grain_bot_l',
        z: 0.70,
        points: sampleOpenSpline([[96.5, 108.0], [96.0, 132.0], [94.0, 158.0]], 4),
        taper: [0.5, 0.5],
        stroke: PAL.woodHi,
        strokeWidth: 1.45,
        opacity: 0.80,
        material: 'wood',
        carve: 0.32,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'grain_bot_r',
        z: 0.72,
        points: sampleOpenSpline([[103.5, 108.0], [104.5, 132.0], [106.5, 158.0]], 4),
        taper: [0.5, 0.5],
        stroke: PAL.woodDark,
        strokeWidth: 1.3,
        opacity: 0.72,
        material: 'wood',
        carve: -0.3,
        inkRole: 'detail'
      });

      /* 木の節模様と上下年輪ライン */
      b.addPolygon({
        id: 'wood_knot',
        z: 0.76,
        points: ellipsePolygon(101.0, 144.0, 2.6, 5.2, 0.1, 16),
        fill: PAL.woodDark,
        fill2: PAL.earthDark,
        opacity: 0.65,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.24,
        maxRadius: 4,
        textureAngle: 1.57,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'top_ring_arc',
        z: 0.80,
        points: [[92.5, 42.0], [100.0, 44.0], [107.5, 42.0]],
        taper: [0.5, 0.5],
        stroke: PAL.woodDark,
        strokeWidth: 1.15,
        opacity: 0.68,
        material: 'wood',
        carve: -0.25,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'bot_ring_arc',
        z: 0.82,
        points: [[92.0, 158.0], [100.0, 160.0], [108.0, 158.0]],
        taper: [0.5, 0.5],
        stroke: PAL.woodDark,
        strokeWidth: 1.15,
        opacity: 0.68,
        material: 'wood',
        carve: -0.25,
        inkRole: 'detail'
      });

      return finalizeFitted(b, [86.1, 25.0, 113.9, 175.0]);
    }
  });

  /* ==========================================================================
   * 9. 公（会意・甲骨文：左右に大きく開く「八」＋共有の器・広場「口」）
   * Stage 1 BBox: [58.2, 24.2, 141.8, 175.8]
   * ========================================================================== */
  P.registerChar('公', {
    meta: {
      grade: 2,
      group: 'state',
      kind: 'compound',
      stage1Label: '甲骨文',
      officialMemo: '左右に開く「八」と共有の囲い・器「口」を合わせ、皆に開かれたおおやけを表す字'
    },
    build: function () {
      var b = createBuilder('ko_pub_');

      /* 皆へ開かれる空間の柔らかな光（glow） */
      b.addPolygon({
        id: 'open_glow',
        z: 0.04,
        points: ellipsePolygon(100.0, 96.0, 42.0, 56.0, 0, 24),
        fill: PAL.goldHi,
        fill2: PAL.moonLight,
        opacity: 0.22,
        stroke: null,
        strokeWidth: 0,
        material: 'gold',
        inflate: 0.14,
        maxRadius: 14,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 上段：左右へ大きく八の字に開く 2 本の門袖・分け木「八」（甲骨文シルエット通り y=24..128） */
      var wingL = ribbonFromSpine([
        [86.0, 30.0, 6.2],
        [79.0, 64.0, 7.2],
        [71.0, 98.0, 7.0],
        [63.0, 128.0, 5.0]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'hachi_wing_l',
        z: 0.24,
        points: wingL.points,
        spine: wingL.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'wood',
        inflate: 0.60,
        maxRadius: 10,
        textureAngle: 1.75,
        inkRole: 'main'
      });

      var wingR = ribbonFromSpine([
        [114.0, 26.0, 6.2],
        [121.0, 62.0, 7.2],
        [129.0, 96.0, 7.0],
        [137.0, 126.0, 5.0]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'hachi_wing_r',
        z: 0.28,
        points: wingR.points,
        spine: wingR.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'wood',
        inflate: 0.60,
        maxRadius: 10,
        textureAngle: 1.38,
        inkRole: 'main'
      });

      /* 門袖の飾り金具（上下4箇所） */
      var bands = [
        { id: 'cap_l_top', pts: [[80.0, 44.0], [88.0, 45.5]] },
        { id: 'cap_l_bot', pts: [[65.0, 112.0], [74.0, 113.5]] },
        { id: 'cap_r_top', pts: [[112.0, 42.0], [120.0, 40.5]] },
        { id: 'cap_r_bot', pts: [[126.0, 110.0], [135.0, 108.5]] }
      ];
      for (var bi = 0; bi < bands.length; bi++) {
        b.addPolyline({
          id: bands[bi].id,
          z: 0.36 + bi * 0.01,
          points: bands[bi].pts,
          taper: [0.8, 0.8],
          stroke: PAL.gold,
          strokeWidth: 2.6,
          opacity: 0.92,
          material: 'gold',
          carve: 0.3,
          inkRole: 'detail'
        });
      }

      /* 門袖の木目ハイライト */
      b.addPolyline({
        id: 'wing_l_hi',
        z: 0.42,
        points: sampleOpenSpline([[84.0, 38.0], [76.0, 76.0], [66.0, 118.0]], 4),
        taper: [0.5, 0.4],
        stroke: PAL.woodHi,
        strokeWidth: 1.35,
        opacity: 0.78,
        material: 'wood',
        carve: 0.28,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'wing_r_hi',
        z: 0.44,
        points: sampleOpenSpline([[116.0, 34.0], [124.0, 74.0], [134.0, 116.0]], 4),
        taper: [0.5, 0.4],
        stroke: PAL.woodHi,
        strokeWidth: 1.35,
        opacity: 0.78,
        material: 'wood',
        carve: 0.28,
        inkRole: 'detail'
      });

      /* 下段：皆に開かれた共有の器・広場囲い「口（囗）」（甲骨文の丸角口形） */
      addFittedRig(b, R.mouthVesselRig, 'ko_pub_mth_', [68.0, 126.0, 132.0, 175.8], {}, {
        keepAspect: false, maxStretch: 1.35, zRange: [0.54, 0.88]
      });

      /* 中央に開かれた通路の気配（左右への広がり線） */
      b.addPolyline({
        id: 'open_arc',
        z: 0.90,
        points: sampleOpenSpline([[84.0, 112.0], [100.0, 106.0], [116.0, 112.0]], 3),
        taper: [0.4, 0.4],
        stroke: PAL.gold,
        strokeWidth: 1.25,
        opacity: 0.72,
        material: 'gold',
        carve: 0.25,
        inkRole: 'detail'
      });

      return finalizeFitted(b, [58.2, 24.2, 141.8, 175.8]);
    }
  });

  /* ==========================================================================
   * 10. 黄（象形・甲骨文「黃」：腰に大きな丸い玉飾りをつけた正面の人）
   * Stage 1 BBox: [43.0, 27.5, 163.9, 173.7]
   * ========================================================================== */
  P.registerChar('黄', {
    meta: {
      grade: 2,
      group: 'state',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '腰に大きな丸い玉飾りをつけた人の姿（旧字「黃」）から、玉の輝き・きいろを表す字'
    },
    build: function () {
      var b = createBuilder('ki_yel_');

      /* 佩玉（腰玉）の黄金の輝き（glow） */
      b.addPolygon({
        id: 'jade_glow',
        z: 0.04,
        points: circlePolygon(102.0, 92.0, 44.0, 28),
        fill: EXTRA.amberHi,
        fill2: EXTRA.amberJade,
        opacity: 0.30,
        stroke: null,
        strokeWidth: 0,
        material: 'gold',
        inflate: 0.14,
        maxRadius: 16,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 両脚：腰下から左右へ踏ん張って開く古代人物の脚 */
      var legL = ribbonFromSpine([
        [92.0, 116.0, 7.2], [84.0, 144.0, 6.2], [75.0, 170.0, 4.8]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'leg_l',
        z: 0.18,
        points: legL.points,
        spine: legL.spine,
        fill: PAL.cloth,
        fill2: PAL.cloth2,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'cloth',
        inflate: 0.56,
        maxRadius: 9,
        textureAngle: 1.85,
        inkRole: 'main'
      });

      var legR = ribbonFromSpine([
        [112.0, 116.0, 7.2], [122.0, 144.0, 6.2], [134.0, 170.0, 4.8]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'leg_r',
        z: 0.20,
        points: legR.points,
        spine: legR.spine,
        fill: PAL.cloth,
        fill2: PAL.cloth2,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'cloth',
        inflate: 0.56,
        maxRadius: 9,
        textureAngle: 1.25,
        inkRole: 'main'
      });

      /* 両腕：左右へ大きく広げた腕と手（甲骨文「黃」の肩腕シルエット） */
      var armL = ribbonFromSpine([
        [88.0, 56.0, 6.8], [66.0, 54.0, 6.0], [49.0, 64.0, 4.8]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'arm_l',
        z: 0.26,
        points: armL.points,
        spine: armL.spine,
        fill: PAL.clothWarm,
        fill2: PAL.clothWarm2,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'cloth',
        inflate: 0.54,
        maxRadius: 9,
        textureAngle: 2.8,
        inkRole: 'main'
      });

      var armR = ribbonFromSpine([
        [116.0, 56.0, 6.8], [138.0, 54.0, 6.0], [156.0, 64.0, 4.8]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'arm_r',
        z: 0.28,
        points: armR.points,
        spine: armR.spine,
        fill: PAL.clothWarm,
        fill2: PAL.clothWarm2,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'cloth',
        inflate: 0.54,
        maxRadius: 9,
        textureAngle: 0.3,
        inkRole: 'main'
      });

      b.addPolygon({
        id: 'hand_l',
        z: 0.32,
        points: circlePolygon(47.0, 66.0, 5.2, 18),
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'skin',
        inflate: 0.44,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'hand_r',
        z: 0.33,
        points: circlePolygon(158.0, 66.0, 5.2, 18),
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'skin',
        inflate: 0.44,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 正面を向く人物の胴体と首・頭 */
      var torso = sampleClosedSpline([
        [86.0, 52.0], [118.0, 52.0], [122.0, 92.0],
        [118.0, 124.0], [86.0, 124.0], [82.0, 92.0]
      ], 4);
      b.addPolygon({
        id: 'torso',
        z: 0.40,
        points: torso,
        fill: PAL.clothWarm,
        fill2: PAL.clothWarm2,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'cloth',
        inflate: 0.60,
        maxRadius: 13,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      b.addPolygon({
        id: 'head',
        z: 0.48,
        points: ellipsePolygon(102.0, 41.0, 13.5, 13.0, 0, 24),
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'skin',
        inflate: 0.66,
        maxRadius: 11,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 古代の結い髪・冠飾り */
      var hair = sampleClosedSpline([
        [88.0, 40.0], [92.0, 29.0], [102.0, 27.5], [112.0, 29.0],
        [116.0, 40.0], [108.0, 35.0], [96.0, 35.0]
      ], 4);
      b.addPolygon({
        id: 'hair_crown',
        z: 0.54,
        points: hair,
        fill: PAL.hair,
        fill2: PAL.hair2,
        stroke: PAL.ink,
        strokeWidth: 1.7,
        material: 'hair',
        inflate: 0.48,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 腰に結んだ組紐帯 */
      var waistBelt = ribbonFromSpine([
        [70.0, 88.0, 4.2], [102.0, 91.0, 4.8], [134.0, 88.0, 4.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'waist_belt',
        z: 0.62,
        points: waistBelt.points,
        fill: PAL.vermilion,
        fill2: PAL.vermilion2,
        stroke: PAL.ink,
        strokeWidth: 1.7,
        material: 'cloth',
        inflate: 0.44,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 主役：腰の中央に堂々と輝く大きな黄玉の佩玉（玉璧・玉飾り） */
      b.addPolygon({
        id: 'jade_outer',
        z: 0.72,
        points: roundedRectPolygon(70.0, 66.0, 64.0, 52.0, 24.0, 40),
        fill: EXTRA.amberJade,
        fill2: EXTRA.amberJade2,
        stroke: PAL.ink,
        strokeWidth: 2.4,
        material: 'gold',
        inflate: 0.78,
        maxRadius: 18,
        textureAngle: 0.4,
        inkRole: 'main'
      });

      /* 佩玉の内環・光沢面 */
      b.addPolygon({
        id: 'jade_sheen',
        z: 0.78,
        points: ellipsePolygon(102.0, 92.0, 24.0, 19.0, 0, 28),
        fill: EXTRA.amberHi,
        fill2: EXTRA.amberJade,
        opacity: 0.84,
        stroke: PAL.gold2,
        strokeWidth: 1.3,
        material: 'gold',
        inflate: 0.46,
        maxRadius: 10,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 佩玉の中央貫通孔と縦通し組紐（甲骨文「黃」の中央縦軸） */
      b.addPolygon({
        id: 'jade_hole',
        z: 0.82,
        points: circlePolygon(102.0, 92.0, 7.2, 20),
        fill: PAL.clothWarm2,
        fill2: PAL.ink,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'cloth',
        inflate: 0.24,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'jade_cord_v',
        z: 0.86,
        points: [[102.0, 62.0], [102.0, 84.0], [102.0, 100.0], [102.0, 134.0]],
        taper: [0.8, 0.5],
        stroke: PAL.vermilion,
        strokeWidth: 2.2,
        opacity: 0.92,
        material: 'cloth',
        carve: 0.25,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'jade_hi_arc',
        z: 0.90,
        points: sampleOpenSpline([[80.0, 78.0], [92.0, 71.0], [112.0, 71.0]], 4),
        taper: [0.4, 0.3],
        stroke: PAL.goldCore,
        strokeWidth: 1.6,
        opacity: 0.90,
        material: 'gold',
        carve: 0.35,
        inkRole: 'detail'
      });

      return finalizeFitted(b, [43.0, 27.5, 163.9, 173.7]);
    }
  });

  /* ==========================================================================
   * 11. 黒（会意・小篆「黑」：煙出し窓「囱」の下で火「炎」をたき煤で黒くなる）
   * Stage 1 BBox: [52.3, 24.4, 147.7, 175.6]
   * ========================================================================== */
  P.registerChar('黒', {
    meta: {
      grade: 2,
      group: 'state',
      kind: 'compound',
      stage1Label: '小篆',
      officialMemo: '煙出しの窓「囱」の下で「火」をたき、すすで黒くなる様子（旧字「黑」）を表す字'
    },
    build: function () {
      var b = createBuilder('kuro_');
      drawBlackSootHearth(b, 'kuro_ht_', [52.3, 24.4, 147.7, 175.6], [0.10, 0.92]);
      return finalizeFitted(b, [52.3, 24.4, 147.7, 175.6]);
    }
  });

  /* ==========================================================================
   * 12. 今（指事・甲骨文：口を伏せた金属の鈴と中に含む舌の印）
   * Stage 1 BBox: [20.1, 42.6, 179.9, 157.5]（横長 w > h 必須）
   * ========================================================================== */
  P.registerChar('今', {
    meta: {
      grade: 2,
      group: 'state',
      kind: 'ideograph',
      stage1Label: '甲骨文',
      officialMemo: '口を伏せた金属の鈴（口に物を含む印）の形から生まれ、音借で「いま」を表す字'
    },
    build: function () {
      var b = createBuilder('ima_');

      /* 鈴の響きの淡い金属光暈（glow） */
      b.addPolygon({
        id: 'bell_glow',
        z: 0.04,
        points: ellipsePolygon(100.0, 114.0, 74.0, 44.0, 0, 28),
        fill: EXTRA.bronzeHi,
        fill2: PAL.goldHi,
        opacity: 0.22,
        stroke: null,
        strokeWidth: 0,
        material: 'gold',
        inflate: 0.14,
        maxRadius: 16,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 伏せた青銅の鈴の暗い内腔（下に大きく開く逆V字内部） */
      var innerCavity = sampleClosedSpline([
        [100.0, 60.0], [142.0, 108.0], [168.0, 146.0],
        [100.0, 142.0], [32.0, 146.0], [58.0, 108.0]
      ], 4);
      b.addPolygon({
        id: 'bell_cavity',
        z: 0.16,
        points: innerCavity,
        fill: EXTRA.bronzeDark,
        fill2: PAL.inkDeep,
        opacity: 0.88,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'gold',
        inflate: 0.30,
        maxRadius: 14,
        textureAngle: 1.57,
        inkRole: 'detail'
      });

      /* 頂部の吊り鈕（ちゅう：鈴のつまみ環） */
      b.addPolygon({
        id: 'bell_knob',
        z: 0.24,
        points: ellipsePolygon(100.0, 50.0, 13.0, 8.5, 0, 22),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'gold',
        inflate: 0.56,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 伏せた青銅鈴の左右の肉厚な逆 V 字傘（甲骨文「今」のワイド骨格 x=20..180） */
      var slopeL = ribbonFromSpine([
        [100.0, 54.0, 9.0],
        [72.0, 88.0, 9.5],
        [44.0, 122.0, 9.2],
        [24.0, 150.0, 7.6]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'bell_slope_l',
        z: 0.36,
        points: slopeL.points,
        spine: slopeL.spine,
        fill: EXTRA.bronzeLight,
        fill2: EXTRA.bronzeDark,
        stroke: PAL.ink,
        strokeWidth: 2.3,
        material: 'gold',
        inflate: 0.64,
        maxRadius: 13,
        textureAngle: -0.85,
        inkRole: 'main'
      });

      var slopeR = ribbonFromSpine([
        [100.0, 54.0, 9.0],
        [128.0, 88.0, 9.5],
        [156.0, 122.0, 9.2],
        [176.0, 150.0, 7.6]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'bell_slope_r',
        z: 0.38,
        points: slopeR.points,
        spine: slopeR.spine,
        fill: EXTRA.bronzeMid,
        fill2: EXTRA.bronzeDark,
        stroke: PAL.ink,
        strokeWidth: 2.3,
        material: 'gold',
        inflate: 0.64,
        maxRadius: 13,
        textureAngle: 0.85,
        inkRole: 'main'
      });

      /* 頂部の合わせ冠飾りと青銅の飾り帯 */
      b.addPolygon({
        id: 'bell_crown_cap',
        z: 0.46,
        points: sampleClosedSpline([
          [100.0, 46.0], [118.0, 62.0], [100.0, 70.0], [82.0, 62.0]
        ], 4),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'gold',
        inflate: 0.52,
        maxRadius: 9,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 内側中段の反響枠帯（甲骨文シルエット y=105..125 の内側横筋） */
      var innerRim = ribbonFromSpine([
        [66.0, 114.0, 4.4], [100.0, 110.0, 5.0], [134.0, 114.0, 4.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'bell_inner_rim',
        z: 0.54,
        points: innerRim.points,
        spine: innerRim.spine,
        fill: EXTRA.bronzeLight,
        fill2: EXTRA.bronzeMid,
        stroke: PAL.ink,
        strokeWidth: 1.8,
        material: 'gold',
        inflate: 0.44,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 内側下部中央に収まる金属の舌・含む印「一」（甲骨文シルエット y=145..155） */
      var clapper = ribbonFromSpine([
        [62.0, 149.0, 6.0], [100.0, 151.0, 7.2], [138.0, 149.0, 6.0]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'bell_clapper',
        z: 0.66,
        points: clapper.points,
        spine: clapper.spine,
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'gold',
        inflate: 0.60,
        maxRadius: 9,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 舌の中央玉 */
      b.addPolygon({
        id: 'clapper_bead',
        z: 0.72,
        points: ellipsePolygon(100.0, 150.0, 9.5, 6.8, 0, 20),
        fill: PAL.goldHi,
        fill2: PAL.gold,
        stroke: PAL.ink,
        strokeWidth: 1.4,
        material: 'gold',
        inflate: 0.48,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 青銅の光沢ハイライト線（左右斜辺・舌） */
      b.addPolyline({
        id: 'slope_l_hi',
        z: 0.80,
        points: [[93.0, 60.0], [64.0, 96.0], [34.0, 134.0]],
        taper: [0.4, 0.3],
        stroke: EXTRA.bronzeHi,
        strokeWidth: 1.7,
        opacity: 0.85,
        material: 'gold',
        carve: 0.35,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'slope_r_hi',
        z: 0.82,
        points: [[108.0, 62.0], [136.0, 98.0], [164.0, 134.0]],
        taper: [0.4, 0.3],
        stroke: EXTRA.bronzeHi,
        strokeWidth: 1.4,
        opacity: 0.68,
        material: 'gold',
        carve: 0.25,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'clapper_hi',
        z: 0.86,
        points: [[72.0, 147.0], [100.0, 148.0], [128.0, 147.0]],
        taper: [0.4, 0.4],
        stroke: PAL.goldCore,
        strokeWidth: 1.35,
        opacity: 0.88,
        material: 'gold',
        carve: 0.3,
        inkRole: 'detail'
      });
      /* 青銅鈴の飾り鋲（左右の裾）と内縁響き線 */
      b.addPolygon({
        id: 'bell_stud_l',
        z: 0.88,
        points: circlePolygon(34.0, 138.0, 3.4, 16),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.1,
        material: 'gold',
        inflate: 0.38,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'bell_stud_r',
        z: 0.89,
        points: circlePolygon(166.0, 138.0, 3.4, 16),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.1,
        material: 'gold',
        inflate: 0.38,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'inner_rim_hi',
        z: 0.90,
        points: [[74.0, 112.0], [100.0, 108.5], [126.0, 112.0]],
        taper: [0.4, 0.4],
        stroke: EXTRA.bronzeHi,
        strokeWidth: 1.2,
        opacity: 0.80,
        material: 'gold',
        carve: 0.25,
        inkRole: 'detail'
      });

      return finalizeFitted(b, [20.1, 42.6, 179.9, 157.5]);
    }
  });

  /* ==========================================================================
   * 13. 才（象形・甲骨文：地面を突き破ってまっすぐ芽生える若い草木）
   * Stage 1 BBox: [62.1, 22.6, 137.9, 177.4]
   * ========================================================================== */
  P.registerChar('才', {
    meta: {
      grade: 2,
      group: 'state',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '地面を突き破って芽生えた若い草木（または標木）の形から生まれ、音借で才覚を表す字'
    },
    build: function () {
      var b = createBuilder('sai_');

      /* 芽吹きの淡い気配（glow） */
      b.addPolygon({
        id: 'sprout_glow',
        z: 0.04,
        points: ellipsePolygon(100.0, 62.0, 32.0, 26.0, 0, 24),
        fill: PAL.leafFresh,
        fill2: PAL.goldHi,
        opacity: 0.22,
        stroke: null,
        strokeWidth: 0,
        material: 'foliage',
        inflate: 0.14,
        maxRadius: 12,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 地中へまっすぐ伸びる直根と細い側根（甲骨文の下縦軸 y=80..177） */
      var mainRoot = ribbonFromSpine([
        [100.0, 74.0, 6.2], [100.0, 118.0, 5.4], [101.0, 156.0, 3.8], [102.0, 175.0, 2.4]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.8 });
      b.addPolygon({
        id: 'main_root',
        z: 0.20,
        points: mainRoot.points,
        spine: mainRoot.spine,
        fill: PAL.earthLight,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'wood',
        inflate: 0.54,
        maxRadius: 9,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      var rootHairL = ribbonFromSpine([
        [98.0, 116.0, 2.2], [86.0, 128.0, 1.5], [78.0, 136.0, 1.0]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'pointed', tipEndLen: 1.8 });
      b.addPolygon({
        id: 'root_hair_l',
        z: 0.24,
        points: rootHairL.points,
        fill: PAL.earthMid,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 1.2,
        material: 'wood',
        inflate: 0.30,
        maxRadius: 4,
        textureAngle: 2.4,
        inkRole: 'detail'
      });
      var rootHairR = ribbonFromSpine([
        [102.0, 132.0, 2.2], [114.0, 144.0, 1.5], [122.0, 152.0, 1.0]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'pointed', tipEndLen: 1.8 });
      b.addPolygon({
        id: 'root_hair_r',
        z: 0.25,
        points: rootHairR.points,
        fill: PAL.earthMid,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 1.2,
        material: 'wood',
        inflate: 0.30,
        maxRadius: 4,
        textureAngle: 0.7,
        inkRole: 'detail'
      });

      /* 地面の境目を表す水平な大地・土層ライン（甲骨文シルエット y=66..90, x=62..138） */
      var soilBar = ribbonFromSpine([
        [64.0, 78.0, 7.6], [84.0, 74.0, 9.2], [100.0, 72.0, 10.2],
        [116.0, 74.0, 9.2], [136.0, 78.0, 7.6]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'ground_layer',
        z: 0.36,
        points: soilBar.points,
        spine: soilBar.spine,
        fill: PAL.earthMid,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'wood',
        inflate: 0.56,
        maxRadius: 11,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 芽が地面を突き破って盛り上がった左右の土塊 */
      b.addPolygon({
        id: 'clod_l',
        z: 0.42,
        points: organicBlob({ cx: 85.0, cy: 76.0, rx: 10.0, ry: 6.0, seed: 13 }),
        fill: PAL.earthLight,
        fill2: PAL.earthMid,
        stroke: PAL.ink,
        strokeWidth: 1.4,
        material: 'wood',
        inflate: 0.44,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'clod_r',
        z: 0.43,
        points: organicBlob({ cx: 115.0, cy: 76.0, rx: 10.0, ry: 6.0, seed: 29 }),
        fill: PAL.earthLight,
        fill2: PAL.earthMid,
        stroke: PAL.ink,
        strokeWidth: 1.4,
        material: 'wood',
        inflate: 0.44,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 地面を突き破ってまっすぐ天へ伸びる若い茎と双葉・新芽（y=22.6..78） */
      var stem = ribbonFromSpine([
        [100.0, 78.0, 5.4], [100.0, 52.0, 4.6], [100.0, 26.0, 3.0]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 3.6 });
      b.addPolygon({
        id: 'young_stem',
        z: 0.56,
        points: stem.points,
        spine: stem.spine,
        fill: PAL.bambooLight,
        fill2: PAL.bambooDark,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'foliage',
        inflate: 0.54,
        maxRadius: 8,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 先端のみずみずしい若芽と左右の小葉 */
      b.addPolygon({
        id: 'bud_tip',
        z: 0.64,
        points: teardropPolygon({ cx: 100.0, cy: 33.0, rx: 6.2, ry: 11.5, rotDeg: 0, points: 20 }),
        fill: PAL.leafFresh,
        fill2: PAL.leafMid,
        stroke: PAL.ink,
        strokeWidth: 1.7,
        material: 'foliage',
        inflate: 0.52,
        maxRadius: 7,
        textureAngle: 1.57,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'sprout_leaf_l',
        z: 0.68,
        points: leafPolygon({ x: 96.0, y: 69.0, len: 26.0, width: 11.5, angleDeg: -152, bend: -2.2 }),
        fill: PAL.leafFresh,
        fill2: PAL.leafMid2,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'foliage',
        inflate: 0.48,
        maxRadius: 7,
        textureAngle: -2.6,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'sprout_leaf_r',
        z: 0.70,
        points: leafPolygon({ x: 104.0, y: 69.0, len: 26.0, width: 11.5, angleDeg: -28, bend: 2.2 }),
        fill: PAL.leafMid,
        fill2: PAL.leafDeep2,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'foliage',
        inflate: 0.48,
        maxRadius: 7,
        textureAngle: -0.5,
        inkRole: 'main'
      });

      /* 茎・葉脈・土層の立体陰影ライン */
      b.addPolyline({
        id: 'stem_hi',
        z: 0.78,
        points: [[98.5, 32.0], [98.5, 56.0], [98.5, 74.0]],
        taper: [0.4, 0.4],
        stroke: PAL.paper,
        strokeWidth: 1.2,
        opacity: 0.75,
        material: 'foliage',
        carve: 0.3,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'soil_ridge',
        z: 0.80,
        points: sampleOpenSpline([[68.0, 82.0], [100.0, 80.0], [132.0, 82.0]], 4),
        taper: [0.5, 0.5],
        stroke: PAL.earthDark,
        strokeWidth: 1.3,
        opacity: 0.74,
        material: 'wood',
        carve: -0.25,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'root_grain',
        z: 0.82,
        points: sampleOpenSpline([[99.0, 92.0], [100.5, 130.0], [101.0, 164.0]], 4),
        taper: [0.5, 0.3],
        stroke: PAL.woodHi,
        strokeWidth: 1.15,
        opacity: 0.7,
        material: 'wood',
        carve: 0.2,
        inkRole: 'detail'
      });

      return finalizeFitted(b, [62.1, 22.6, 137.9, 177.4]);
    }
  });

  /* ==========================================================================
   * 14. 弱（会意・小篆：しなやかな 2 つの「弓」＋柔らかい羽根飾り「彡」）
   * Stage 1 BBox: [53.3, 24.4, 146.7, 175.6]
   * ========================================================================== */
  P.registerChar('弱', {
    meta: {
      grade: 2,
      group: 'state',
      kind: 'compound',
      stage1Label: '小篆',
      officialMemo: 'しなやかな二つの「弓」に柔らかい羽根飾り「彡」を添え、たわみやすくよわいさまを表す字'
    },
    build: function () {
      var b = createBuilder('jaku_');

      /* 柔らかな羽根飾りの淡い気配（glow） */
      b.addPolygon({
        id: 'soft_glow',
        z: 0.04,
        points: ellipsePolygon(100.0, 102.0, 48.0, 62.0, 0, 24),
        fill: PAL.featherCream,
        fill2: PAL.featherSky,
        opacity: 0.24,
        stroke: null,
        strokeWidth: 0,
        material: 'feather',
        inflate: 0.14,
        maxRadius: 14,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 左列・右列に並ぶしなやかな 2 本の飾り弓（idPrefix を左右で分離） */
      addFittedRig(b, R.bowRig, 'jaku_bow_l_', [53.3, 24.4, 94.0, 175.6], {}, {
        keepAspect: false, maxStretch: 1.72, zRange: [0.16, 0.44]
      });
      addFittedRig(b, R.bowRig, 'jaku_bow_r_', [102.0, 24.4, 143.0, 175.6], {}, {
        keepAspect: false, maxStretch: 1.72, zRange: [0.46, 0.72]
      });

      /* 各弓の内側・下部に柔らかく垂れる 3 すじの羽根飾り「彡」（左 3 枚＋右 3 枚） */
      var featherSpecs = [
        { id: 'plume_l1', pts: [[86.0, 74.0, 3.0], [79.0, 88.0, 2.4], [73.0, 100.0, 1.3]] },
        { id: 'plume_l2', pts: [[92.0, 96.0, 3.2], [85.0, 112.0, 2.6], [78.0, 126.0, 1.4]] },
        { id: 'plume_l3', pts: [[97.0, 120.0, 3.2], [89.0, 138.0, 2.6], [82.0, 152.0, 1.4]] },
        { id: 'plume_r1', pts: [[135.0, 74.0, 3.0], [128.0, 88.0, 2.4], [122.0, 100.0, 1.3]] },
        { id: 'plume_r2', pts: [[141.0, 96.0, 3.2], [134.0, 112.0, 2.6], [127.0, 126.0, 1.4]] },
        { id: 'plume_r3', pts: [[146.0, 120.0, 3.2], [138.0, 138.0, 2.6], [131.0, 152.0, 1.4]] }
      ];
      for (var fi = 0; fi < featherSpecs.length; fi++) {
        var fp = ribbonFromSpine(featherSpecs[fi].pts, {
          samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.6
        });
        b.addPolygon({
          id: featherSpecs[fi].id,
          z: 0.76 + fi * 0.02,
          points: fp.points,
          spine: fp.spine,
          fill: PAL.featherCream,
          fill2: PAL.featherCream2,
          stroke: PAL.ink,
          strokeWidth: 1.45,
          material: 'feather',
          inflate: 0.40,
          maxRadius: 6,
          textureAngle: 2.0,
          inkRole: 'main'
        });
      }

      /* 羽根飾りの柔らかな羽軸ハイライト（2本） */
      b.addPolyline({
        id: 'plume_hi_l',
        z: 0.90,
        points: [[91.0, 99.0], [85.0, 112.0], [80.0, 122.0]],
        taper: [0.5, 0.25],
        stroke: PAL.featherShaft,
        strokeWidth: 1.1,
        opacity: 0.85,
        material: 'feather',
        carve: 0.25,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'plume_hi_r',
        z: 0.92,
        points: [[140.0, 99.0], [134.0, 112.0], [129.0, 122.0]],
        taper: [0.5, 0.25],
        stroke: PAL.featherShaft,
        strokeWidth: 1.1,
        opacity: 0.85,
        material: 'feather',
        carve: 0.25,
        inkRole: 'detail'
      });

      return finalizeFitted(b, [53.3, 24.4, 146.7, 175.6]);
    }
  });

  /* ==========================================================================
   * 15. 書（形声・金文：筆を持つ手「聿」[semantic] ＋ 音符「者」[phonetic]）
   * Stage 1 全体: [67.8, 21.7, 134.5, 183.0]
   * semantic[聿]: [67.8, 21.7, 134.5, 151.1]（中心 101.2, 86.4）
   * phonetic[者]: [74.1, 149.4, 113.1, 183.0]（中心 93.6, 166.2）
   * ========================================================================== */
  P.registerChar('書', {
    meta: {
      grade: 2,
      group: 'state',
      kind: 'phono',
      stage1Label: '金文',
      officialMemo: '筆を持つ手「聿」の意味と、音を表す「ショ（者）」を合わせた字'
    },
    phonoParts: function () {
      /* 意符「聿」：竹筆をまっすぐ握り立てる右手 */
      var semB = createBuilder('sho_sem_');
      addFittedRig(semB, R.brushHandRig, 'sho_br_', [67.8, 21.7, 134.5, 151.1], {}, {
        keepAspect: false, maxStretch: 1.55, zRange: [0.16, 0.82]
      });
      /* 竹筆の節飾り・墨先の艶ディテール */
      semB.addPolyline({
        id: 'bamboo_node',
        z: 0.86,
        points: [[95.0, 44.0], [101.0, 45.0], [107.0, 44.0]],
        taper: [0.7, 0.7],
        stroke: PAL.bambooDark,
        strokeWidth: 1.5,
        opacity: 0.85,
        material: 'wood',
        carve: -0.25,
        inkRole: 'detail'
      });
      semB.addPolygon({
        id: 'ink_drop',
        z: 0.90,
        points: teardropPolygon({ cx: 99.0, cy: 144.0, rx: 3.4, ry: 5.5, rotDeg: 180, points: 16 }),
        fill: EXTRA.sootDark,
        fill2: PAL.inkDeep,
        stroke: PAL.inkDeep,
        strokeWidth: 0.9,
        material: 'hair',
        inflate: 0.36,
        maxRadius: 4,
        textureAngle: 1.57,
        inkRole: 'detail'
      });

      /* 音符「者」：金文で簡略化された小さな炉口・器口と薪の小枝（中心 93.6, 166.2） */
      var phoB = createBuilder('sho_pho_');
      /* 器の土台・炉口（丸みのある土器鉢） */
      var vessel = sampleClosedSpline([
        [75.5, 156.0], [93.6, 152.0], [111.5, 156.0],
        [109.0, 176.0], [93.6, 182.5], [78.0, 176.0]
      ], 4);
      phoB.addPolygon({
        id: 'sha_hearth',
        z: 0.24,
        points: vessel,
        fill: EXTRA.copperLight,
        fill2: EXTRA.copperDark,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'wood',
        inflate: 0.56,
        maxRadius: 10,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 炉口の内腔 */
      phoB.addPolygon({
        id: 'sha_cavity',
        z: 0.36,
        points: ellipsePolygon(93.6, 168.0, 11.5, 7.8, 0, 22),
        fill: EXTRA.sootDark,
        fill2: PAL.inkDeep,
        stroke: PAL.ink,
        strokeWidth: 1.3,
        material: 'ember',
        inflate: 0.28,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* かまど口に組まれた小さな薪の小枝（2本）と熾火 */
      var twig1 = ribbonFromSpine([
        [80.0, 153.0, 2.4], [93.6, 151.0, 2.6], [107.0, 153.0, 2.4]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'sha_twig',
        z: 0.48,
        points: twig1.points,
        fill: PAL.woodLight,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 1.3,
        material: 'wood',
        inflate: 0.36,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'main'
      });

      phoB.addPolygon({
        id: 'sha_ember',
        z: 0.58,
        points: ellipsePolygon(93.6, 168.5, 5.2, 3.6, 0, 16),
        fill: PAL.flameMid,
        fill2: PAL.ember,
        stroke: null,
        strokeWidth: 0,
        material: 'flame',
        inflate: 0.32,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });

      phoB.addPolyline({
        id: 'sha_rim_hi',
        z: 0.68,
        points: [[80.0, 177.0], [93.6, 180.0], [107.0, 177.0]],
        taper: [0.4, 0.4],
        stroke: PAL.woodHi,
        strokeWidth: 1.2,
        opacity: 0.78,
        material: 'wood',
        carve: 0.25,
        inkRole: 'detail'
      });

      return [
        { role: 'semantic', part: '聿', scene: finalizeFitted(semB, [67.8, 21.7, 134.5, 151.1]) },
        { role: 'phonetic', part: '者', scene: finalizeFitted(phoB, [74.1, 149.4, 113.1, 183.0]) }
      ];
    }
  });

  /* ==========================================================================
   * 16. 新（形声・小篆：斧「斤」[semantic] ＋ 音符「亲（辛＋木）」[phonetic]）
   * Stage 1 全体: [49.5, 24.4, 150.5, 175.6]
   * semantic[斤]: [106.0, 32.0, 150.5, 175.4]（中心 128.3, 103.7）
   * phonetic[亲]: [49.5, 24.4, 106.0, 175.6]（中心 77.8, 100.0）
   * ========================================================================== */
  P.registerChar('新', {
    meta: {
      grade: 2,
      group: 'state',
      kind: 'phono',
      stage1Label: '小篆',
      officialMemo: '斧「斤」の意味と、音を表す「シン（亲）」を合わせた字'
    },
    phonoParts: function () {
      /* 意符「斤」：右列に柄のついた石・青銅の手斧 */
      var semB = createBuilder('shin_sem_');
      addFittedRig(semB, R.axeKinRig, 'shin_axe_', [106.0, 32.0, 150.5, 175.4], {}, {
        keepAspect: false, maxStretch: 1.68, zRange: [0.16, 0.84]
      });
      /* 斧刃の鋭い切れ味ハイライトと柄の木目 */
      semB.addPolyline({
        id: 'axe_edge_hi',
        z: 0.88,
        points: [[112.0, 56.0], [110.0, 74.0], [113.0, 90.0]],
        taper: [0.4, 0.4],
        stroke: EXTRA.bronzeHi,
        strokeWidth: 1.35,
        opacity: 0.86,
        material: 'gold',
        carve: 0.35,
        inkRole: 'detail'
      });

      /* 音符「亲」：左列に古代刃器「辛」＋切りたての「木」 */
      var phoB = createBuilder('shin_pho_');
      drawShinWoodPart(phoB, 'shin_ky_', [49.5, 24.4, 106.0, 175.6], [0.14, 0.88]);

      return [
        { role: 'semantic', part: '斤', scene: finalizeFitted(semB, [106.0, 32.0, 150.5, 175.4]) },
        { role: 'phonetic', part: '亲', scene: finalizeFitted(phoB, [49.5, 24.4, 106.0, 175.6]) }
      ];
    }
  });

  /* ==========================================================================
   * 17. 親（形声・金文：見つめる「見」[semantic] ＋ 音符「亲」[phonetic]）
   * Stage 1 全体: [27.8, 24.4, 172.2, 175.6]
   * semantic[見]: [105.5, 29.5, 172.2, 175.6]（中心 138.9, 102.6）
   * phonetic[亲]: [27.8, 24.4, 101.3, 173.6]（中心 64.6, 99.0）
   * ========================================================================== */
  P.registerChar('親', {
    meta: {
      grade: 2,
      group: 'state',
      kind: 'phono',
      stage1Label: '金文',
      officialMemo: '見つめる「見」の意味と、音を表す「シン（亲）」を合わせた字'
    },
    phonoParts: function () {
      /* 意符「見」：上段に大きく見開いて左を見つめる「目」＋下段に左向きにひざまずく人物「儿」 */
      var semB = createBuilder('oya_sem_');

      /* 下段：左向き（左の「亲」を見守る向き！）にひざまずく人物「儿」 */
      var legBack = ribbonFromSpine([
        [142.0, 114.0, 6.2], [156.0, 144.0, 5.4], [160.0, 172.0, 4.0]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      semB.addPolygon({
        id: 'knee_leg_r',
        z: 0.24,
        points: legBack.points,
        spine: legBack.spine,
        fill: PAL.cloth2,
        fill2: PAL.clothDark,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'cloth',
        inflate: 0.52,
        maxRadius: 8,
        textureAngle: 1.4,
        inkRole: 'main'
      });

      var legFront = ribbonFromSpine([
        [136.0, 112.0, 6.6], [122.0, 134.0, 5.8], [111.0, 148.0, 4.6], [126.0, 152.0, 4.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      semB.addPolygon({
        id: 'knee_leg_l',
        z: 0.30,
        points: legFront.points,
        spine: legFront.spine,
        fill: PAL.cloth,
        fill2: PAL.cloth2,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'cloth',
        inflate: 0.54,
        maxRadius: 8,
        textureAngle: 2.2,
        inkRole: 'main'
      });

      /* ひざまずく胴体と左へ添える袖 */
      var torso = sampleClosedSpline([
        [124.0, 82.0], [150.0, 82.0], [158.0, 112.0],
        [148.0, 132.0], [122.0, 128.0], [116.0, 102.0]
      ], 4);
      semB.addPolygon({
        id: 'watcher_torso',
        z: 0.40,
        points: torso,
        fill: PAL.clothWarm,
        fill2: PAL.clothWarm2,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'cloth',
        inflate: 0.62,
        maxRadius: 12,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 帯と襟飾り */
      var belt = ribbonFromSpine([
        [120.0, 114.0, 3.6], [138.0, 116.0, 4.0], [154.0, 114.0, 3.6]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      semB.addPolygon({
        id: 'watcher_belt',
        z: 0.46,
        points: belt.points,
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.4,
        material: 'gold',
        inflate: 0.40,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 上段：大きく見開いて左を見守る「目」（金文「見」の強調された大きな目） */
      var eyeOuter = sampleClosedSpline([
        [108.0, 56.0], [124.0, 34.0], [148.0, 32.0], [170.0, 54.0],
        [152.0, 76.0], [126.0, 78.0]
      ], 5);
      semB.addPolygon({
        id: 'eye_lid',
        z: 0.56,
        points: eyeOuter,
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 2.3,
        material: 'skin',
        inflate: 0.64,
        maxRadius: 14,
        textureAngle: 0,
        inkRole: 'main'
      });

      var sclera = sampleClosedSpline([
        [113.0, 56.0], [126.0, 40.0], [147.0, 39.0], [164.0, 55.0],
        [148.0, 71.0], [126.0, 71.0]
      ], 4);
      semB.addPolygon({
        id: 'eye_sclera',
        z: 0.64,
        points: sclera,
        fill: EXTRA.sclera,
        fill2: EXTRA.scleraShade,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'feather',
        inflate: 0.36,
        maxRadius: 10,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 左をじっと見守る虹彩・瞳孔・光点 */
      semB.addPolygon({
        id: 'eye_iris',
        z: 0.72,
        points: circlePolygon(134.0, 55.5, 11.5, 22),
        fill: EXTRA.irisBrown,
        fill2: EXTRA.irisDeep,
        stroke: PAL.inkDeep,
        strokeWidth: 1.5,
        material: 'hair',
        inflate: 0.48,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'main'
      });
      semB.addPolygon({
        id: 'eye_pupil',
        z: 0.78,
        points: circlePolygon(132.5, 55.5, 5.6, 18),
        fill: PAL.inkDeep,
        fill2: PAL.hair2,
        stroke: null,
        strokeWidth: 0,
        material: 'hair',
        inflate: 0.36,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });
      semB.addPolygon({
        id: 'eye_glint',
        z: 0.82,
        points: circlePolygon(129.5, 51.5, 2.2, 16),
        fill: PAL.white,
        fill2: PAL.white,
        stroke: null,
        strokeWidth: 0,
        material: 'feather',
        inflate: 0.14,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });
      semB.addPolyline({
        id: 'eye_brow',
        z: 0.88,
        points: sampleOpenSpline([[114.0, 34.0], [138.0, 29.5], [164.0, 37.0]], 4),
        taper: [0.4, 0.3],
        stroke: PAL.hair,
        strokeWidth: 2.2,
        opacity: 0.9,
        material: 'hair',
        carve: -0.25,
        inkRole: 'detail'
      });

      /* 音符「亲」：左列に古代刃器「辛」＋「木」 */
      var phoB = createBuilder('oya_pho_');
      drawShinWoodPart(phoB, 'oya_ky_', [27.8, 24.4, 101.3, 173.6], [0.14, 0.88]);

      return [
        { role: 'semantic', part: '見', scene: finalizeFitted(semB, [105.5, 29.5, 172.2, 175.6]) },
        { role: 'phonetic', part: '亲', scene: finalizeFitted(phoB, [27.8, 24.4, 101.3, 173.6]) }
      ];
    }
  });

  /* ==========================================================================
   * 18. 数（形声・部品古文字「數」：棒を持つ手「攵」[semantic] ＋「婁」[phonetic]）
   * Stage 1 全体: [16.0, 14.0, 190.0, 183.9]
   * semantic[攵]: [100.0, 18.5, 190.0, 182.0]（中心 145.0, 100.3）
   * phonetic[婁]: [16.0, 14.0, 93.8, 183.9]（中心 54.9, 99.0）
   * ========================================================================== */
  P.registerChar('数', {
    meta: {
      grade: 2,
      group: 'state',
      kind: 'phono',
      stage1Label: '部品古文字',
      officialMemo: '棒を持つ手「攵」の意味と、音「スウ（婁）」を合わせた旧字「數」を新字体で略した字'
    },
    phonoParts: function () {
      /* 意符「攵（攴）」：右半に斜めの数え棒を下からしっかり握る横向き右手 */
      var semB = createBuilder('kazu_sem_');
      addFittedRig(semB, R.strikeHandRig, 'kazu_st_', [100.0, 19.0, 189.0, 181.0], {}, {
        keepAspect: false, maxStretch: 1.5, zRange: [0.16, 0.82]
      });
      /* 算え棒の刻み目（数を数える節印） */
      semB.addPolyline({
        id: 'tally_notch_1',
        z: 0.86,
        points: [[122.0, 46.0], [130.0, 42.0]],
        taper: [0.7, 0.7],
        stroke: PAL.gold,
        strokeWidth: 1.75,
        opacity: 0.9,
        material: 'gold',
        carve: 0.3,
        inkRole: 'detail'
      });
      semB.addPolyline({
        id: 'tally_notch_2',
        z: 0.88,
        points: [[129.0, 60.0], [137.0, 56.0]],
        taper: [0.7, 0.7],
        stroke: PAL.gold,
        strokeWidth: 1.75,
        opacity: 0.9,
        material: 'gold',
        carve: 0.3,
        inkRole: 'detail'
      });

      /* 音符「婁」：左半＝上段に小篆「中」骨格の編み籠枠＋縦串、下段に左向き跪座の女性「女」 */
      var phoB = createBuilder('kazu_pho_');

      /* 上段（[22..88, 14..84]）：小篆「中」そのままの四角みのある編み籠枠（中空 2 室・塗り穴なし） */
      var basketTop = ribbonFromSpine([
        [26.0, 35.0, 3.6], [55.0, 34.0, 4.0], [84.0, 35.0, 3.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'basket_top_bar',
        z: 0.24,
        points: basketTop.points,
        spine: basketTop.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 1.85,
        material: 'wood',
        inflate: 0.46,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'main'
      });

      var basketBot = ribbonFromSpine([
        [28.0, 54.0, 3.8], [55.0, 55.5, 4.2], [82.0, 54.0, 3.8]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'basket_bot_bar',
        z: 0.26,
        points: basketBot.points,
        spine: basketBot.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 1.85,
        material: 'wood',
        inflate: 0.46,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 小篆「中」の左右立ち上がり側縁（籠の枠端） */
      var basketSideL = ribbonFromSpine([
        [25.5, 22.0, 3.3], [24.5, 39.0, 3.8], [28.0, 54.0, 3.6]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'basket_side_l',
        z: 0.28,
        points: basketSideL.points,
        spine: basketSideL.spine,
        fill: PAL.woodMid,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 1.8,
        material: 'wood',
        inflate: 0.44,
        maxRadius: 6,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      var basketSideR = ribbonFromSpine([
        [84.5, 22.0, 3.3], [85.5, 39.0, 3.8], [82.0, 54.0, 3.6]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'basket_side_r',
        z: 0.30,
        points: basketSideR.points,
        spine: basketSideR.spine,
        fill: PAL.woodMid,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 1.8,
        material: 'wood',
        inflate: 0.44,
        maxRadius: 6,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 編み籠枠の中央を上下に突き抜けて貫く 1 本の長い縦串（小篆「中」の主軸） */
      var basketPole = ribbonFromSpine([
        [55.0, 15.0, 3.8], [55.0, 45.0, 4.4], [55.0, 83.5, 3.8]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'basket_pole',
        z: 0.38,
        points: basketPole.points,
        spine: basketPole.spine,
        fill: EXTRA.lacquerRed,
        fill2: EXTRA.lacquerDark,
        stroke: PAL.ink,
        strokeWidth: 1.85,
        material: 'wood',
        inflate: 0.48,
        maxRadius: 6,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 縦串の結び玉・編み籠の木目ハイライト */
      phoB.addPolygon({
        id: 'basket_pole_cap',
        z: 0.42,
        points: circlePolygon(55.0, 18.0, 4.0, 16),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.25,
        material: 'gold',
        inflate: 0.44,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });
      phoB.addPolyline({
        id: 'basket_weave_top',
        z: 0.44,
        points: [[30.0, 34.5], [55.0, 33.8], [80.0, 34.5]],
        taper: [0.45, 0.45],
        stroke: PAL.woodHi,
        strokeWidth: 1.15,
        opacity: 0.78,
        material: 'wood',
        carve: 0.24,
        inkRole: 'detail'
      });
      phoB.addPolyline({
        id: 'basket_weave_bot',
        z: 0.45,
        points: [[32.0, 54.5], [55.0, 55.2], [78.0, 54.5]],
        taper: [0.45, 0.45],
        stroke: PAL.woodHi,
        strokeWidth: 1.15,
        opacity: 0.78,
        material: 'wood',
        carve: 0.24,
        inkRole: 'detail'
      });

      /* 下段（[16..93, 88..183]）：編み籠を頭上に戴いて左向きにひざまずく女性「女」 */
      addFittedRig(phoB, R.womanKneelRig, 'kazu_wm_', [16.0, 88.0, 93.0, 183.0], {}, {
        keepAspect: false, maxStretch: 1.48, zRange: [0.54, 0.90]
      });

      return [
        { role: 'semantic', part: '攵', scene: finalizeFitted(semB, [100.0, 18.5, 190.0, 182.0]) },
        { role: 'phonetic', part: '婁', scene: finalizeFitted(phoB, [16.0, 14.0, 93.8, 183.9]) }
      ];
    }
  });

  /* ==========================================================================
   * 19. 直（会意・甲骨文：「目」の上にまっすぐな縦線「丨」だけ・下の L 字なし）
   * Stage 1 BBox: [43.4, 27.6, 161.2, 176.2]
   * ========================================================================== */
  P.registerChar('直', {
    meta: {
      grade: 2,
      group: 'state',
      kind: 'compound',
      stage1Label: '甲骨文',
      officialMemo: '「目」の上にまっすぐな縦線「丨」を置き見通す姿（のちに下の曲がり線が添えられた）を表す字'
    },
    build: function () {
      var b = createBuilder('choku_');

      /* まっすぐ見通す視線の淡い光帯（glow） */
      b.addPolygon({
        id: 'sight_glow',
        z: 0.04,
        points: ellipsePolygon(95.0, 74.0, 22.0, 52.0, 0, 24),
        fill: PAL.goldHi,
        fill2: EXTRA.steamLight,
        opacity: 0.24,
        stroke: null,
        strokeWidth: 0,
        material: 'gold',
        inflate: 0.14,
        maxRadius: 12,
        textureAngle: 1.57,
        inkRole: 'glow'
      });

      /* 上段：目の上中央から真上へゆがみなく真っ直ぐ垂直に伸びる基準視線棒「丨」 */
      var plumbRod = ribbonFromSpine([
        [92.0, 28.0, 4.6], [92.0, 60.0, 5.2], [92.0, 94.0, 5.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'sight_rod',
        z: 0.26,
        points: plumbRod.points,
        spine: plumbRod.spine,
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'gold',
        inflate: 0.56,
        maxRadius: 8,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 基準棒の頂部標玉と目盛りリング */
      b.addPolygon({
        id: 'rod_finial',
        z: 0.34,
        points: ellipsePolygon(92.0, 31.0, 7.6, 5.0, 0, 18),
        fill: PAL.goldHi,
        fill2: PAL.gold,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'gold',
        inflate: 0.48,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'rod_hi',
        z: 0.38,
        points: [[90.0, 36.0], [90.0, 64.0], [90.0, 88.0]],
        taper: [0.4, 0.4],
        stroke: PAL.goldCore,
        strokeWidth: 1.3,
        opacity: 0.88,
        material: 'gold',
        carve: 0.35,
        inkRole: 'detail'
      });

      /* 中〜下段：甲骨文「直」のシルエット通りの左下がり〜右上がりの大きく見開いた人間の「目」
       * （※下の L 字曲がり線は小篆以降の付加なので一切描かない！） */
      var eyeOuter = sampleClosedSpline([
        [45.0, 166.0], [56.0, 124.0], [90.0, 92.0], [134.0, 84.0],
        [159.0, 94.0], [140.0, 132.0], [104.0, 160.0], [66.0, 174.0]
      ], 5);
      b.addPolygon({
        id: 'eye_outer',
        z: 0.48,
        points: eyeOuter,
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 2.4,
        material: 'skin',
        inflate: 0.66,
        maxRadius: 16,
        textureAngle: -0.52,
        inkRole: 'main'
      });

      /* 白目（アーモンド内腔） */
      var sclera = sampleClosedSpline([
        [54.0, 159.0], [66.0, 126.0], [94.0, 100.0], [132.0, 93.0],
        [149.0, 100.0], [132.0, 129.0], [102.0, 152.0], [72.0, 163.0]
      ], 5);
      b.addPolygon({
        id: 'eye_sclera',
        z: 0.56,
        points: sclera,
        fill: EXTRA.sclera,
        fill2: EXTRA.scleraShade,
        stroke: PAL.ink,
        strokeWidth: 1.8,
        material: 'feather',
        inflate: 0.42,
        maxRadius: 12,
        textureAngle: -0.52,
        inkRole: 'main'
      });

      /* 虹彩・瞳孔・まっすぐ見通す視線の光点 */
      b.addPolygon({
        id: 'eye_iris',
        z: 0.66,
        points: circlePolygon(100.0, 126.0, 19.0, 26),
        fill: EXTRA.irisBrown,
        fill2: EXTRA.irisDeep,
        stroke: PAL.inkDeep,
        strokeWidth: 1.8,
        material: 'hair',
        inflate: 0.56,
        maxRadius: 12,
        textureAngle: 0,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'eye_pupil',
        z: 0.72,
        points: circlePolygon(98.5, 124.5, 9.5, 22),
        fill: PAL.inkDeep,
        fill2: PAL.hair2,
        stroke: null,
        strokeWidth: 0,
        material: 'hair',
        inflate: 0.42,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'eye_glint_main',
        z: 0.78,
        points: circlePolygon(94.0, 118.5, 3.6, 16),
        fill: PAL.white,
        fill2: PAL.white,
        stroke: null,
        strokeWidth: 0,
        material: 'feather',
        inflate: 0.14,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'eye_glint_sub',
        z: 0.80,
        points: circlePolygon(104.5, 130.5, 1.8, 16),
        fill: PAL.goldCore,
        fill2: PAL.white,
        stroke: null,
        strokeWidth: 0,
        material: 'feather',
        inflate: 0.12,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 上下まぶたの立体線と瞳孔から基準棒へ抜ける視線筋 */
      b.addPolyline({
        id: 'lid_upper_crease',
        z: 0.84,
        points: sampleOpenSpline([[54.0, 132.0], [88.0, 96.0], [136.0, 86.0]], 4),
        taper: [0.4, 0.3],
        stroke: PAL.earthDark,
        strokeWidth: 1.8,
        opacity: 0.82,
        material: 'skin',
        carve: -0.3,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'lid_lower_crease',
        z: 0.86,
        points: sampleOpenSpline([[74.0, 168.0], [108.0, 154.0], [142.0, 124.0]], 4),
        taper: [0.4, 0.3],
        stroke: PAL.earthMid,
        strokeWidth: 1.4,
        opacity: 0.72,
        material: 'skin',
        carve: -0.25,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'sight_axis_line',
        z: 0.90,
        points: [[92.0, 92.0], [95.0, 108.0], [97.5, 118.0]],
        taper: [0.6, 0.3],
        stroke: PAL.goldHi,
        strokeWidth: 1.3,
        opacity: 0.78,
        material: 'gold',
        carve: 0.3,
        inkRole: 'detail'
      });
      /* 基準視線棒の目盛り刻み（まっすぐさを測る印） */
      b.addPolyline({
        id: 'rod_tick_1',
        z: 0.92,
        points: [[87.5, 50.0], [96.5, 50.0]],
        taper: [0.7, 0.7],
        stroke: PAL.ink,
        strokeWidth: 1.3,
        opacity: 0.85,
        material: 'gold',
        carve: -0.25,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'rod_tick_2',
        z: 0.93,
        points: [[87.5, 70.0], [96.5, 70.0]],
        taper: [0.7, 0.7],
        stroke: PAL.ink,
        strokeWidth: 1.3,
        opacity: 0.85,
        material: 'gold',
        carve: -0.25,
        inkRole: 'detail'
      });

      return finalizeFitted(b, [43.4, 27.6, 161.2, 176.2]);
    }
  });

  /* ==========================================================================
   * 20. 点（形声・小篆「點」：くろい墨のしみ「黑」[semantic] ＋ 占[phonetic]）
   * Stage 1 全体: [46.9, 18.9, 158.0, 181.2]
   * semantic[黑]: [46.9, 23.5, 107.5, 181.2]（中心 77.2, 102.4）
   * phonetic[占]: [114.0, 18.9, 158.0, 165.5]（中心 136.0, 92.2）
   * ========================================================================== */
  P.registerChar('点', {
    meta: {
      grade: 2,
      group: 'state',
      kind: 'phono',
      stage1Label: '小篆',
      officialMemo: 'くろい墨のしみ「黑」の意味と、音「テン（占）」を合わせた旧字「點」を新字体で略した字'
    },
    phonoParts: function () {
      /* 意符「黑」：左列に旧字「黑」（煙出し格子窓「囱」＋かまど炎「炎」＋煤煙） */
      var semB = createBuilder('ten_sem_');
      drawBlackSootHearth(semB, 'ten_blk_', [46.9, 23.5, 107.5, 181.2], [0.14, 0.88]);

      /* 音符「占」：右列に亀甲の占いひび「卜」＋器口「口」 */
      var phoB = createBuilder('ten_pho_');
      addFittedRig(phoB, R.divineOracleRig, 'ten_ura_', [114.0, 18.9, 158.0, 165.5], { withMouth: true }, {
        keepAspect: false, maxStretch: 1.72, zRange: [0.18, 0.86]
      });
      /* 占いの灼熱ひびハイライト */
      phoB.addPolyline({
        id: 'ura_crack_hi',
        z: 0.90,
        points: [[134.0, 32.0], [134.0, 62.0], [148.0, 56.0]],
        taper: [0.5, 0.3],
        stroke: PAL.ember,
        strokeWidth: 1.25,
        opacity: 0.82,
        material: 'ember',
        carve: -0.3,
        inkRole: 'detail'
      });

      return [
        { role: 'semantic', part: '黑', scene: finalizeFitted(semB, [46.9, 23.5, 107.5, 181.2]) },
        { role: 'phonetic', part: '占', scene: finalizeFitted(phoB, [114.0, 18.9, 158.0, 165.5]) }
      ];
    }
  });

  /* ==========================================================================
   * 21. 頭（形声・小篆：頭「頁」[semantic] ＋ 高脚の祭器「豆」[phonetic]）
   * Stage 1 全体: [49.1, 24.4, 150.9, 175.6]
   * semantic[頁]: [95.4, 24.4, 150.9, 175.6]（中心 123.2, 100.0）
   * phonetic[豆]: [49.1, 26.1, 96.2, 126.2]（中心 72.7, 76.2 ※上寄り！）
   * ========================================================================== */
  P.registerChar('頭', {
    meta: {
      grade: 2,
      group: 'state',
      kind: 'phono',
      stage1Label: '小篆',
      officialMemo: '頭「頁」の意味と、音を表す「トウ（豆）」を合わせた字'
    },
    phonoParts: function () {
      /* 意符「頁」：右列全体に大きな頭とひざまずく身体 */
      var semB = createBuilder('atama_sem_');
      addFittedRig(semB, R.headPageRig, 'atama_pg_', [95.4, 24.4, 150.9, 175.6], {}, {
        keepAspect: false, maxStretch: 1.68, zRange: [0.16, 0.86]
      });
      semB.addPolygon({
        id: 'head_pin',
        z: 0.90,
        points: ellipsePolygon(126.0, 42.0, 5.2, 3.4, -0.2, 18),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.2,
        material: 'gold',
        inflate: 0.42,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 音符「豆」：左上〜中段に脚の高い古代祭器（高坏・たかつき） */
      var phoB = createBuilder('atama_pho_');

      /* 最下部：末広がりの安定した台座 */
      var baseFoot = sampleClosedSpline([
        [51.0, 118.0], [72.7, 114.0], [94.4, 118.0],
        [95.5, 125.5], [72.7, 126.0], [50.0, 125.5]
      ], 4);
      phoB.addPolygon({
        id: 'vessel_foot',
        z: 0.22,
        points: baseFoot,
        fill: EXTRA.bronzeMid,
        fill2: EXTRA.bronzeDark,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'gold',
        inflate: 0.48,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* すらりと高い中央柱脚（高坏の特徴） */
      var stem = ribbonFromSpine([
        [72.7, 78.0, 6.4], [72.7, 98.0, 5.4], [72.7, 116.0, 6.8]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'vessel_stem',
        z: 0.30,
        points: stem.points,
        spine: stem.spine,
        fill: EXTRA.bronzeLight,
        fill2: EXTRA.bronzeDark,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'gold',
        inflate: 0.50,
        maxRadius: 8,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 中段の丸くふっくらした鉢身（高坏の器体） */
      var bowl = sampleClosedSpline([
        [52.0, 48.0], [72.7, 45.0], [93.4, 48.0],
        [91.5, 72.0], [72.7, 81.0], [54.0, 72.0]
      ], 4);
      phoB.addPolygon({
        id: 'vessel_bowl',
        z: 0.44,
        points: bowl,
        fill: EXTRA.lacquerRed,
        fill2: EXTRA.lacquerDark,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'wood',
        inflate: 0.64,
        maxRadius: 12,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 鉢身の金色文様帯（雷文・祭器帯） */
      var band = ribbonFromSpine([
        [54.5, 60.0, 3.0], [72.7, 62.5, 3.4], [91.0, 60.0, 3.0]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'vessel_band',
        z: 0.54,
        points: band.points,
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.3,
        material: 'gold',
        inflate: 0.36,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 上部の平蓋と頂部のつまみ（小篆「豆」の一番上の横蓋） */
      var lid = ribbonFromSpine([
        [50.5, 34.0, 4.2], [72.7, 32.0, 4.8], [94.8, 34.0, 4.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'vessel_lid',
        z: 0.62,
        points: lid.points,
        spine: lid.spine,
        fill: EXTRA.bronzeLight,
        fill2: EXTRA.bronzeDark,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'gold',
        inflate: 0.48,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'main'
      });
      phoB.addPolygon({
        id: 'vessel_knob',
        z: 0.70,
        points: ellipsePolygon(72.7, 29.0, 7.2, 3.6, 0, 18),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.4,
        material: 'gold',
        inflate: 0.44,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 漆と青銅の立体ハイライト */
      phoB.addPolyline({
        id: 'bowl_hi',
        z: 0.78,
        points: sampleOpenSpline([[58.0, 51.0], [72.7, 49.0], [87.0, 51.0]], 3),
        taper: [0.4, 0.4],
        stroke: EXTRA.lacquerHi,
        strokeWidth: 1.3,
        opacity: 0.82,
        material: 'wood',
        carve: 0.3,
        inkRole: 'detail'
      });
      phoB.addPolyline({
        id: 'stem_hi',
        z: 0.82,
        points: [[70.5, 84.0], [70.5, 110.0]],
        taper: [0.5, 0.5],
        stroke: EXTRA.bronzeHi,
        strokeWidth: 1.2,
        opacity: 0.82,
        material: 'gold',
        carve: 0.3,
        inkRole: 'detail'
      });

      return [
        { role: 'semantic', part: '頁', scene: finalizeFitted(semB, [95.4, 24.4, 150.9, 175.6]) },
        { role: 'phonetic', part: '豆', scene: finalizeFitted(phoB, [49.1, 26.1, 96.2, 126.2]) }
      ];
    }
  });

  /* ==========================================================================
   * 22. 同（会意・甲骨文：覆い・板「凡」の下に器口「口」を合わせる）
   * Stage 1 BBox: [60.2, 31.3, 153.0, 156.7]
   * ========================================================================== */
  P.registerChar('同', {
    meta: {
      grade: 2,
      group: 'state',
      kind: 'compound',
      stage1Label: '甲骨文',
      officialMemo: '覆い・板「凡」と「口」を合わせ、みんなで口をそろえて合わせる様子を表す字'
    },
    build: function () {
      var b = createBuilder('onaji_');

      /* 覆いの内側の穏やかな空間気配（glow） */
      b.addPolygon({
        id: 'cover_glow',
        z: 0.04,
        points: ellipsePolygon(106.0, 98.0, 38.0, 44.0, 0, 24),
        fill: PAL.goldHi,
        fill2: PAL.paper,
        opacity: 0.22,
        stroke: null,
        strokeWidth: 0,
        material: 'gold',
        inflate: 0.14,
        maxRadius: 12,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 外枠：甲骨文「同」の上が開いた凹字／H 字上部形の木枠・押し板「凡」 */
      /* 左右の太い縦柱は横木（y=54）より上（y=32）まで真っ直ぐ突き出す */
      var sideL = ribbonFromSpine([
        [66.0, 35.0, 6.2], [65.0, 92.0, 6.6], [63.5, 151.0, 5.8]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'frame_pillar_l',
        z: 0.22,
        points: sideL.points,
        spine: sideL.spine,
        fill: PAL.woodMid,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.15,
        material: 'wood',
        inflate: 0.56,
        maxRadius: 9,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      var sideR = ribbonFromSpine([
        [146.5, 32.5, 6.2], [147.5, 92.0, 6.6], [149.0, 151.0, 5.8]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'frame_pillar_r',
        z: 0.24,
        points: sideR.points,
        spine: sideR.spine,
        fill: PAL.woodMid,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.15,
        material: 'wood',
        inflate: 0.56,
        maxRadius: 9,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* やや下がった位置（y≈54）に渡る水平の押し板・主横木（上が開いた H 字上部形） */
      var topBeam = ribbonFromSpine([
        [65.5, 55.0, 6.0], [106.0, 53.5, 6.4], [147.0, 54.0, 6.0]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'frame_beam_top',
        z: 0.34,
        points: topBeam.points,
        spine: topBeam.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'wood',
        inflate: 0.56,
        maxRadius: 9,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 中段（y≈86）に渡る水平の合わせ桟（押し板の補強横桟） */
      var midBeam = ribbonFromSpine([
        [67.0, 86.0, 4.4], [106.0, 85.0, 4.8], [145.5, 86.0, 4.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'frame_beam_mid',
        z: 0.42,
        points: midBeam.points,
        spine: midBeam.spine,
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.7,
        material: 'gold',
        inflate: 0.44,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 上へ突き出た左右柱頭のほぞ飾り金具（上が開いた造形を明瞭にする） */
      b.addPolygon({
        id: 'pillar_cap_l',
        z: 0.46,
        points: roundedRectPolygon(60.0, 32.0, 12.0, 6.5, 2.8, 18),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.35,
        material: 'gold',
        inflate: 0.40,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'pillar_cap_r',
        z: 0.47,
        points: roundedRectPolygon(140.5, 31.5, 12.0, 6.5, 2.8, 18),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.35,
        material: 'gold',
        inflate: 0.40,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 下中央（x=82..130, y=104..155）：木枠の下にぴったり収まる四角みのある器口「口」 */
      addFittedRig(b, R.mouthVesselRig, 'onaji_mth_', [82.0, 104.0, 130.0, 155.0], {}, {
        keepAspect: false, maxStretch: 1.32, zRange: [0.54, 0.84]
      });

      /* 横木接合部の鋲金具・木目ハイライト */
      b.addPolygon({
        id: 'joint_bolt_l',
        z: 0.86,
        points: circlePolygon(66.0, 55.0, 3.2, 16),
        fill: PAL.goldHi,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.1,
        material: 'gold',
        inflate: 0.36,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'joint_bolt_r',
        z: 0.87,
        points: circlePolygon(146.5, 54.0, 3.2, 16),
        fill: PAL.goldHi,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.1,
        material: 'gold',
        inflate: 0.36,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'beam_wood_hi',
        z: 0.90,
        points: [[74.0, 52.5], [106.0, 51.5], [139.0, 52.0]],
        taper: [0.4, 0.4],
        stroke: PAL.woodHi,
        strokeWidth: 1.35,
        opacity: 0.82,
        material: 'wood',
        carve: 0.28,
        inkRole: 'detail'
      });

      return finalizeFitted(b, [60.2, 31.3, 153.0, 156.7]);
    }
  });

  /* ==========================================================================
   * 23. 内（会意・甲骨文：建物の門枠・囲い「冂」の中へ入り込む「入」）
   * Stage 1 BBox: [26.7, 29.8, 168.5, 177.2]
   * ========================================================================== */
  P.registerChar('内', {
    meta: {
      grade: 2,
      group: 'state',
      kind: 'compound',
      stage1Label: '甲骨文',
      officialMemo: '建物・囲いの枠「冂」の中へ「入」を合わせ、中がわ・うちを表す字'
    },
    build: function () {
      var b = createBuilder('uchi_');

      /* 建物内部の穏やかな空間の気配（glow） */
      b.addPolygon({
        id: 'interior_glow',
        z: 0.04,
        points: roundedRectPolygon(46.0, 56.0, 104.0, 114.0, 14.0, 28),
        fill: PAL.goldHi,
        fill2: PAL.paper,
        opacity: 0.22,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.14,
        maxRadius: 16,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 外枠：建物の門枠・柱梁囲い「冂」（左右の太い木柱＋礎石＋上部貫梁） */
      var pillarL = ribbonFromSpine([
        [36.0, 44.0, 7.6], [35.0, 108.0, 8.2], [35.0, 170.0, 7.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'frame_pillar_l',
        z: 0.22,
        points: pillarL.points,
        spine: pillarL.spine,
        fill: PAL.woodMid,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.3,
        material: 'wood',
        inflate: 0.60,
        maxRadius: 11,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      var pillarR = ribbonFromSpine([
        [160.0, 44.0, 7.6], [161.0, 108.0, 8.2], [161.0, 170.0, 7.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'frame_pillar_r',
        z: 0.24,
        points: pillarR.points,
        spine: pillarR.spine,
        fill: PAL.woodMid,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.3,
        material: 'wood',
        inflate: 0.60,
        maxRadius: 11,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 左右柱の礎石 */
      b.addPolygon({
        id: 'base_stone_l',
        z: 0.28,
        points: roundedRectPolygon(27.0, 165.0, 18.0, 11.5, 4.0, 20),
        fill: PAL.stoneMid,
        fill2: PAL.stoneDark,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'wood',
        inflate: 0.42,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'base_stone_r',
        z: 0.29,
        points: roundedRectPolygon(151.0, 165.0, 18.0, 11.5, 4.0, 20),
        fill: PAL.stoneMid,
        fill2: PAL.stoneDark,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'wood',
        inflate: 0.42,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 上部貫梁（門枠の上辺・左右に張り出す軒木） */
      var topBeam = ribbonFromSpine([
        [30.0, 42.0, 7.8], [98.0, 38.0, 8.6], [166.0, 42.0, 7.8]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'frame_top_beam',
        z: 0.36,
        points: topBeam.points,
        spine: topBeam.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.3,
        material: 'wood',
        inflate: 0.62,
        maxRadius: 11,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 柱と梁の継ぎ手金具 */
      b.addPolygon({
        id: 'joint_l',
        z: 0.42,
        points: roundedRectPolygon(30.0, 36.0, 12.0, 12.0, 3.0, 18),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'gold',
        inflate: 0.42,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'joint_r',
        z: 0.43,
        points: roundedRectPolygon(154.0, 36.0, 12.0, 12.0, 3.0, 18),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'gold',
        inflate: 0.42,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 内側中央：建物の内へすっと入り込む三角矢筈・楔形の「入」（甲骨文シルエット通り頂点 y=32 付近から中へ開く） */
      var enterApex = ribbonFromSpine([
        [98.0, 31.0, 4.4], [98.0, 62.0, 5.4], [98.0, 92.0, 5.8]
      ], { samplesPerSeg: 4, capStart: 'pointed', capEnd: 'round', tipStartLen: 3.0 });
      b.addPolygon({
        id: 'enter_stem',
        z: 0.56,
        points: enterApex.points,
        spine: enterApex.spine,
        fill: EXTRA.copperLight,
        fill2: EXTRA.copperDark,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'gold',
        inflate: 0.52,
        maxRadius: 8,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      var enterLegL = ribbonFromSpine([
        [98.0, 88.0, 6.2], [78.0, 112.0, 6.0], [56.0, 134.0, 4.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 3.2 });
      b.addPolygon({
        id: 'enter_leg_l',
        z: 0.62,
        points: enterLegL.points,
        spine: enterLegL.spine,
        fill: EXTRA.lacquerRed,
        fill2: EXTRA.lacquerDark,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'cloth',
        inflate: 0.56,
        maxRadius: 9,
        textureAngle: 2.35,
        inkRole: 'main'
      });

      var enterLegR = ribbonFromSpine([
        [98.0, 88.0, 6.2], [118.0, 112.0, 6.0], [140.0, 134.0, 4.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 3.2 });
      b.addPolygon({
        id: 'enter_leg_r',
        z: 0.64,
        points: enterLegR.points,
        spine: enterLegR.spine,
        fill: EXTRA.lacquerRed,
        fill2: EXTRA.lacquerDark,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'cloth',
        inflate: 0.56,
        maxRadius: 9,
        textureAngle: 0.78,
        inkRole: 'main'
      });

      /* 入り込む頂点の金色くさび玉と木目ライン */
      b.addPolygon({
        id: 'enter_cap',
        z: 0.72,
        points: circlePolygon(98.0, 88.0, 6.4, 18),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'gold',
        inflate: 0.48,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'pillar_l_hi',
        z: 0.80,
        points: [[33.0, 56.0], [33.0, 110.0], [33.0, 158.0]],
        taper: [0.4, 0.4],
        stroke: PAL.woodHi,
        strokeWidth: 1.3,
        opacity: 0.78,
        material: 'wood',
        carve: 0.28,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'pillar_r_hi',
        z: 0.82,
        points: [[158.5, 56.0], [158.5, 110.0], [158.5, 158.0]],
        taper: [0.4, 0.4],
        stroke: PAL.woodHi,
        strokeWidth: 1.3,
        opacity: 0.78,
        material: 'wood',
        carve: 0.28,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'beam_hi',
        z: 0.84,
        points: [[44.0, 39.5], [98.0, 36.0], [152.0, 39.5]],
        taper: [0.4, 0.4],
        stroke: PAL.woodHi,
        strokeWidth: 1.4,
        opacity: 0.80,
        material: 'wood',
        carve: 0.3,
        inkRole: 'detail'
      });

      return finalizeFitted(b, [26.7, 29.8, 168.5, 177.2]);
    }
  });

  /* ==========================================================================
   * 24. 半（会意・金文：大きな「牛」を左右に分ける「八」で真っ二つに二分）
   * Stage 1 BBox: [46.8, 16.9, 162.9, 183.7]
   * ========================================================================== */
  P.registerChar('半', {
    meta: {
      grade: 2,
      group: 'state',
      kind: 'compound',
      stage1Label: '金文',
      officialMemo: '大きな「牛」を左右に分ける「八」で真っ二つに分け、半分を表す字'
    },
    build: function () {
      var b = createBuilder('han_');

      /* 上段（y≈18..76）：金文「半」どおり中央上側が狭く左右外側・斜め下へ「ハ」の字（/ \）に開く分割の「八」 */
      var splitL = ribbonFromSpine([
        [91.0, 22.0, 4.8], [71.0, 45.0, 5.8], [50.0, 69.0, 5.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'split_mark_l',
        z: 0.22,
        points: splitL.points,
        spine: splitL.spine,
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 2.05,
        material: 'gold',
        inflate: 0.50,
        maxRadius: 8,
        textureAngle: 2.28,
        inkRole: 'main'
      });

      var splitR = ribbonFromSpine([
        [119.0, 22.0, 4.8], [139.0, 45.0, 5.8], [160.0, 69.0, 5.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'split_mark_r',
        z: 0.24,
        points: splitR.points,
        spine: splitR.spine,
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 2.05,
        material: 'gold',
        inflate: 0.50,
        maxRadius: 8,
        textureAngle: 0.86,
        inkRole: 'main'
      });

      /* 金文「半」の中央を上から貫く分割の楔軸（y=18..96） */
      var splitAxis = ribbonFromSpine([
        [105.0, 18.0, 4.8], [105.0, 54.0, 5.4], [105.0, 96.0, 4.8]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'split_axis',
        z: 0.28,
        points: splitAxis.points,
        spine: splitAxis.spine,
        fill: EXTRA.bronzeLight,
        fill2: EXTRA.bronzeDark,
        stroke: PAL.ink,
        strokeWidth: 2.05,
        material: 'gold',
        inflate: 0.52,
        maxRadius: 8,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 下段（y≈68..182）：左右対称に角を突き上げた「牛」の正面頭部 */
      /* 左右の大きな牛の角（U 字に張り出して力強く反り上がる） */
      var hornL = ribbonFromSpine([
        [94.0, 106.0, 6.4], [70.0, 98.0, 5.6], [56.0, 84.0, 4.2], [53.0, 71.0, 2.2]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 3.0 });
      b.addPolygon({
        id: 'ox_horn_l',
        z: 0.36,
        points: hornL.points,
        spine: hornL.spine,
        fill: EXTRA.hornLight,
        fill2: EXTRA.hornDark,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'beak',
        inflate: 0.56,
        maxRadius: 9,
        textureAngle: -2.2,
        inkRole: 'main'
      });

      var hornR = ribbonFromSpine([
        [116.0, 106.0, 6.4], [140.0, 98.0, 5.6], [154.0, 84.0, 4.2], [157.0, 71.0, 2.2]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 3.0 });
      b.addPolygon({
        id: 'ox_horn_r',
        z: 0.38,
        points: hornR.points,
        spine: hornR.spine,
        fill: EXTRA.hornLight,
        fill2: EXTRA.hornDark,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'beak',
        inflate: 0.56,
        maxRadius: 9,
        textureAngle: -0.9,
        inkRole: 'main'
      });

      /* 左右に張る牛の両耳（金文シルエット y=122..140 の左右突起） */
      var earL = ribbonFromSpine([
        [92.0, 126.0, 5.8], [72.0, 128.0, 5.4], [54.0, 134.0, 3.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.6 });
      b.addPolygon({
        id: 'ox_ear_l',
        z: 0.44,
        points: earL.points,
        spine: earL.spine,
        fill: EXTRA.oxCoat,
        fill2: EXTRA.oxDark,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'wood',
        inflate: 0.52,
        maxRadius: 8,
        textureAngle: 2.9,
        inkRole: 'main'
      });

      var earR = ribbonFromSpine([
        [118.0, 126.0, 5.8], [138.0, 128.0, 5.4], [156.0, 134.0, 3.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.6 });
      b.addPolygon({
        id: 'ox_ear_r',
        z: 0.46,
        points: earR.points,
        spine: earR.spine,
        fill: EXTRA.oxCoat,
        fill2: EXTRA.oxDark,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'wood',
        inflate: 0.52,
        maxRadius: 8,
        textureAngle: 0.2,
        inkRole: 'main'
      });

      /* 正面の牛の頭（左半身と右半身に真っ二つに分けるニュアンスを保ちつつ力強く造形） */
      var oxHeadL = sampleClosedSpline([
        [102.0, 96.0], [82.0, 102.0], [80.0, 134.0],
        [86.0, 168.0], [102.0, 181.0], [102.0, 140.0]
      ], 4);
      b.addPolygon({
        id: 'ox_head_l',
        z: 0.56,
        points: oxHeadL,
        fill: EXTRA.oxCoat,
        fill2: EXTRA.oxDark,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'wood',
        inflate: 0.64,
        maxRadius: 13,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      var oxHeadR = sampleClosedSpline([
        [108.0, 96.0], [128.0, 102.0], [130.0, 134.0],
        [124.0, 168.0], [108.0, 181.0], [108.0, 140.0]
      ], 4);
      b.addPolygon({
        id: 'ox_head_r',
        z: 0.58,
        points: oxHeadR,
        fill: EXTRA.oxCoat,
        fill2: EXTRA.oxDark,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'wood',
        inflate: 0.64,
        maxRadius: 13,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 牛の鼻づら（左右半分ずつ）と鼻孔 */
      b.addPolygon({
        id: 'ox_snout_l',
        z: 0.66,
        points: ellipsePolygon(95.0, 166.0, 8.2, 11.0, -0.08, 20),
        fill: EXTRA.oxSnout,
        fill2: EXTRA.oxCoat,
        stroke: PAL.ink,
        strokeWidth: 1.4,
        material: 'skin',
        inflate: 0.44,
        maxRadius: 7,
        textureAngle: 1.57,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'ox_snout_r',
        z: 0.67,
        points: ellipsePolygon(115.0, 166.0, 8.2, 11.0, 0.08, 20),
        fill: EXTRA.oxSnout,
        fill2: EXTRA.oxCoat,
        stroke: PAL.ink,
        strokeWidth: 1.4,
        material: 'skin',
        inflate: 0.44,
        maxRadius: 7,
        textureAngle: 1.57,
        inkRole: 'detail'
      });

      /* 牛の目（図鑑調の左右の側面目） */
      b.addPolygon({
        id: 'ox_eye_l',
        z: 0.72,
        points: circlePolygon(89.0, 134.0, 3.4, 16),
        fill: PAL.inkDeep,
        fill2: PAL.hair2,
        stroke: PAL.ink,
        strokeWidth: 1.0,
        material: 'hair',
        inflate: 0.34,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'ox_eye_r',
        z: 0.73,
        points: circlePolygon(121.0, 134.0, 3.4, 16),
        fill: PAL.inkDeep,
        fill2: PAL.hair2,
        stroke: PAL.ink,
        strokeWidth: 1.0,
        material: 'hair',
        inflate: 0.34,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 中央を真っ二つに貫く鮮やかな分割の切れ目ライン */
      b.addPolyline({
        id: 'center_split_line',
        z: 0.84,
        points: [[105.0, 26.0], [105.0, 102.0], [105.0, 182.0]],
        taper: [0.6, 0.5],
        stroke: PAL.goldCore,
        strokeWidth: 1.8,
        opacity: 0.90,
        material: 'gold',
        carve: 0.35,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'horn_l_hi',
        z: 0.86,
        points: sampleOpenSpline([[86.0, 97.0], [66.0, 88.0], [54.0, 72.0]], 3),
        taper: [0.4, 0.25],
        stroke: PAL.white,
        strokeWidth: 1.25,
        opacity: 0.78,
        material: 'beak',
        carve: 0.3,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'horn_r_hi',
        z: 0.88,
        points: sampleOpenSpline([[124.0, 97.0], [144.0, 88.0], [156.0, 72.0]], 3),
        taper: [0.4, 0.25],
        stroke: PAL.white,
        strokeWidth: 1.25,
        opacity: 0.78,
        material: 'beak',
        carve: 0.3,
        inkRole: 'detail'
      });

      return finalizeFitted(b, [46.8, 16.9, 162.9, 183.7]);
    }
  });

  /* ==========================================================================
   * 25. 万（象形・甲骨文「萬」：大きなハサミと左へ曲がる尾を持つサソリ）
   * Stage 1 BBox: [68.6, 24.4, 131.4, 175.5]（w <= 95 && h >= 110 必須）
   * ========================================================================== */
  P.registerChar('万', {
    meta: {
      grade: 2,
      group: 'state',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '大きなはさみと曲がった尾を持つサソリの姿（旧字「萬」）から、音借で数の「一万」を表す字'
    },
    build: function () {
      var b = createBuilder('man_');

      /* サソリの左右の 3 対の歩脚（スリム縦長シルエットに収める） */
      var scLegs = [
        { id: 'sc_leg_l1', pts: [[90.0, 86.0, 2.2], [79.0, 84.0, 1.8], [73.0, 92.0, 1.2]] },
        { id: 'sc_leg_r1', pts: [[110.0, 86.0, 2.2], [121.0, 84.0, 1.8], [127.0, 92.0, 1.2]] },
        { id: 'sc_leg_l2', pts: [[90.0, 102.0, 2.2], [78.0, 104.0, 1.8], [73.0, 114.0, 1.2]] },
        { id: 'sc_leg_r2', pts: [[110.0, 102.0, 2.2], [122.0, 104.0, 1.8], [127.0, 114.0, 1.2]] },
        { id: 'sc_leg_l3', pts: [[92.0, 118.0, 2.2], [82.0, 124.0, 1.8], [78.0, 134.0, 1.2]] },
        { id: 'sc_leg_r3', pts: [[108.0, 118.0, 2.2], [118.0, 124.0, 1.8], [122.0, 134.0, 1.2]] }
      ];
      for (var si = 0; si < scLegs.length; si++) {
        var sl = ribbonFromSpine(scLegs[si].pts, {
          samplesPerSeg: 3, capStart: 'round', capEnd: 'pointed', tipEndLen: 1.6
        });
        b.addPolygon({
          id: scLegs[si].id,
          z: 0.14 + si * 0.015,
          points: sl.points,
          spine: sl.spine,
          fill: EXTRA.scorpionDark,
          fill2: PAL.inkDeep,
          stroke: PAL.ink,
          strokeWidth: 1.3,
          material: 'wood',
          inflate: 0.34,
          maxRadius: 4,
          textureAngle: 0,
          inkRole: 'main'
        });
      }

      /* 上端：左右に大きく構える一対の重厚なハサミ（鋏脚・甲骨文「萬」の上部二股） */
      var armL = ribbonFromSpine([
        [92.0, 74.0, 4.4], [78.0, 68.0, 4.6], [73.0, 50.0, 5.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'claw_arm_l',
        z: 0.30,
        points: armL.points,
        spine: armL.spine,
        fill: EXTRA.scorpionMid,
        fill2: EXTRA.scorpionDark,
        stroke: PAL.ink,
        strokeWidth: 1.8,
        material: 'wood',
        inflate: 0.48,
        maxRadius: 7,
        textureAngle: 1.9,
        inkRole: 'main'
      });
      var pincerLOut = ribbonFromSpine([
        [72.0, 50.0, 4.2], [69.5, 36.0, 3.0], [74.0, 26.5, 1.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.2 });
      b.addPolygon({
        id: 'pincer_l_out',
        z: 0.34,
        points: pincerLOut.points,
        fill: EXTRA.scorpionLight,
        fill2: EXTRA.scorpionDark,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'wood',
        inflate: 0.42,
        maxRadius: 5,
        textureAngle: 1.5,
        inkRole: 'main'
      });
      var pincerLIn = ribbonFromSpine([
        [76.0, 50.0, 3.6], [83.0, 38.0, 2.6], [82.0, 28.0, 1.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.0 });
      b.addPolygon({
        id: 'pincer_l_in',
        z: 0.35,
        points: pincerLIn.points,
        fill: EXTRA.scorpionLight,
        fill2: EXTRA.scorpionDark,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'wood',
        inflate: 0.38,
        maxRadius: 5,
        textureAngle: 1.4,
        inkRole: 'main'
      });

      var armR = ribbonFromSpine([
        [108.0, 74.0, 4.4], [122.0, 68.0, 4.6], [127.0, 50.0, 5.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'claw_arm_r',
        z: 0.32,
        points: armR.points,
        spine: armR.spine,
        fill: EXTRA.scorpionMid,
        fill2: EXTRA.scorpionDark,
        stroke: PAL.ink,
        strokeWidth: 1.8,
        material: 'wood',
        inflate: 0.48,
        maxRadius: 7,
        textureAngle: 1.2,
        inkRole: 'main'
      });
      var pincerROut = ribbonFromSpine([
        [128.0, 50.0, 4.2], [130.5, 36.0, 3.0], [126.0, 26.5, 1.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.2 });
      b.addPolygon({
        id: 'pincer_r_out',
        z: 0.36,
        points: pincerROut.points,
        fill: EXTRA.scorpionLight,
        fill2: EXTRA.scorpionDark,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'wood',
        inflate: 0.42,
        maxRadius: 5,
        textureAngle: 1.6,
        inkRole: 'main'
      });
      var pincerRIn = ribbonFromSpine([
        [124.0, 50.0, 3.6], [117.0, 38.0, 2.6], [118.0, 28.0, 1.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.0 });
      b.addPolygon({
        id: 'pincer_r_in',
        z: 0.37,
        points: pincerRIn.points,
        fill: EXTRA.scorpionLight,
        fill2: EXTRA.scorpionDark,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'wood',
        inflate: 0.38,
        maxRadius: 5,
        textureAngle: 1.7,
        inkRole: 'main'
      });

      /* 下端：甲骨文「萬」シルエット通りに下から左へくるりと湾曲して巻き上がる節のある尾と毒針 */
      var tailCurve = ribbonFromSpine([
        [102.0, 126.0, 6.0],
        [107.0, 144.0, 5.4],
        [106.0, 162.0, 5.0],
        [93.0, 173.0, 4.6],
        [79.0, 168.0, 4.2],
        [78.0, 155.0, 3.0]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 3.4 });
      b.addPolygon({
        id: 'scorpion_tail',
        z: 0.48,
        points: tailCurve.points,
        spine: tailCurve.spine,
        fill: EXTRA.scorpionMid,
        fill2: EXTRA.scorpionDark,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'wood',
        inflate: 0.54,
        maxRadius: 8,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 尾端の毒嚢と鋭い針 */
      b.addPolygon({
        id: 'tail_stinger',
        z: 0.54,
        points: teardropPolygon({ cx: 80.5, cy: 156.0, rx: 4.0, ry: 6.2, rotDeg: -22, points: 18 }),
        fill: EXTRA.lacquerRed,
        fill2: EXTRA.scorpionDark,
        stroke: PAL.ink,
        strokeWidth: 1.4,
        material: 'beak',
        inflate: 0.44,
        maxRadius: 5,
        textureAngle: -0.4,
        inkRole: 'main'
      });

      /* 中段：甲殻の体節が重なる縦長の胴体と頭胸部 */
      var bodyPts = sampleClosedSpline([
        [100.0, 64.0], [113.0, 74.0], [116.0, 96.0], [113.0, 118.0],
        [102.0, 134.0], [90.0, 118.0], [86.0, 96.0], [88.0, 74.0]
      ], 4);
      b.addPolygon({
        id: 'scorpion_body',
        z: 0.62,
        points: bodyPts,
        spine: [[100.0, 70.0, 11.0], [100.0, 98.0, 14.5], [101.0, 124.0, 9.5]],
        fill: EXTRA.scorpionLight,
        fill2: EXTRA.scorpionDark,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'wood',
        inflate: 0.68,
        maxRadius: 13,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 胴体の甲殻節線（4本）と一対の複眼 */
      var segYs = [82.0, 94.0, 106.0, 118.0];
      for (var sg = 0; sg < segYs.length; sg++) {
        var sw = sg === 3 ? 9.0 : 12.5;
        b.addPolyline({
          id: 'body_seg_' + sg,
          z: 0.70 + sg * 0.02,
          points: [[100.0 - sw, segYs[sg]], [100.0, segYs[sg] + 2.2], [100.0 + sw, segYs[sg]]],
          taper: [0.5, 0.5],
          stroke: EXTRA.scorpionDark,
          strokeWidth: 1.4,
          opacity: 0.84,
          material: 'wood',
          carve: -0.35,
          inkRole: 'detail'
        });
      }

      b.addPolygon({
        id: 'sc_eye_l',
        z: 0.80,
        points: circlePolygon(95.5, 72.0, 2.1, 16),
        fill: PAL.inkDeep,
        fill2: PAL.hair2,
        stroke: null,
        strokeWidth: 0,
        material: 'hair',
        inflate: 0.28,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'sc_eye_r',
        z: 0.81,
        points: circlePolygon(104.5, 72.0, 2.1, 16),
        fill: PAL.inkDeep,
        fill2: PAL.hair2,
        stroke: null,
        strokeWidth: 0,
        material: 'hair',
        inflate: 0.28,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 背甲の光沢ハイライトと尾節線 */
      b.addPolyline({
        id: 'carapace_hi',
        z: 0.86,
        points: sampleOpenSpline([[96.0, 76.0], [95.0, 98.0], [97.0, 120.0]], 3),
        taper: [0.4, 0.3],
        stroke: EXTRA.scorpionHi,
        strokeWidth: 1.35,
        opacity: 0.80,
        material: 'wood',
        carve: 0.3,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'tail_seg_1',
        z: 0.88,
        points: [[102.0, 146.0], [111.0, 146.0]],
        taper: [0.6, 0.6],
        stroke: EXTRA.scorpionDark,
        strokeWidth: 1.25,
        opacity: 0.82,
        material: 'wood',
        carve: -0.3,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'tail_seg_2',
        z: 0.90,
        points: [[95.0, 168.0], [97.0, 176.0]],
        taper: [0.6, 0.6],
        stroke: EXTRA.scorpionDark,
        strokeWidth: 1.25,
        opacity: 0.82,
        material: 'wood',
        carve: -0.3,
        inkRole: 'detail'
      });

      return finalizeFitted(b, [68.6, 24.4, 131.4, 175.5]);
    }
  });

  /* ==========================================================================
   * 26. 理（形声・部品古文字：3連の玉「王（玉）」[semantic] ＋ 田＋土「里」[phonetic]）
   * Stage 1 全体: [8.0, 16.0, 189.6, 183.9]
   * semantic[王]: [8.0, 30.0, 84.0, 170.0]（中心 46.0, 100.0）
   * phonetic[里]: [86.0, 16.0, 189.6, 183.9]（中心 137.8, 100.0）
   * ========================================================================== */
  P.registerChar('理', {
    meta: {
      grade: 2,
      group: 'state',
      kind: 'phono',
      stage1Label: '部品古文字',
      officialMemo: '玉「王（玉）」の意味と、音を表す「リ（里）」を合わせた字'
    },
    phonoParts: function () {
      /* 意符「玉」：小 1「玉」の甲骨文（[12..80, 30..170]）に忠実な三連翡翠玉＋中央の朱赤組紐 */
      var semB = createBuilder('ri_sem_');

      /* 翡翠の清らかな淡い光輪（glow） */
      semB.addPolygon({
        id: 'jade_glow',
        z: 0.04,
        points: ellipsePolygon(46.0, 100.0, 36.0, 64.0, 0, 24),
        fill: EXTRA.jadeHi,
        fill2: EXTRA.jadeMid,
        opacity: 0.22,
        stroke: null,
        strokeWidth: 0,
        material: 'gold',
        inflate: 0.14,
        maxRadius: 14,
        textureAngle: 1.57,
        inkRole: 'glow'
      });

      /* 上端の結び輪・結び玉と中央（x=46）を縦に貫く朱赤の組紐 */
      semB.addPolygon({
        id: 'cord_top_loop',
        z: 0.16,
        points: circlePolygon(46.0, 35.0, 5.2, 18),
        fill: PAL.vermilion,
        fill2: PAL.vermilion2,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'cloth',
        inflate: 0.48,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'main'
      });
      semB.addPolygon({
        id: 'cord_top_hole',
        z: 0.18,
        points: circlePolygon(46.0, 35.0, 2.0, 14),
        fill: PAL.paper,
        fill2: PAL.clothTrim,
        stroke: PAL.inkSoft,
        strokeWidth: 0.85,
        material: 'cloth',
        inflate: 0.12,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });

      var cord = ribbonFromSpine([
        [46.0, 38.0, 3.6], [46.0, 100.0, 4.0], [46.0, 161.0, 3.6]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      semB.addPolygon({
        id: 'jade_cord',
        z: 0.22,
        points: cord.points,
        spine: cord.spine,
        fill: PAL.vermilion,
        fill2: PAL.vermilion2,
        stroke: PAL.ink,
        strokeWidth: 1.85,
        material: 'cloth',
        inflate: 0.50,
        maxRadius: 6,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 下端の結び玉と小さな紅房先 */
      semB.addPolygon({
        id: 'cord_tassel',
        z: 0.26,
        points: teardropPolygon({ cx: 46.0, cy: 164.5, rx: 5.0, ry: 5.6, rotDeg: 180, points: 18 }),
        fill: PAL.vermilion,
        fill2: PAL.vermilion2,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'cloth',
        inflate: 0.44,
        maxRadius: 5,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 上・中・下に水平・等間隔で貫かれた等幅の美しい翡翠玉 3 枚（小 1「玉」直系造形） */
      var jadeYs = [53.0, 99.0, 145.0];
      for (var ji = 0; ji < jadeYs.length; ji++) {
        var jy = jadeYs[ji];
        var jz = 0.34 + ji * 0.16;

        /* 外側の角丸面取り翡翠プレート（3 枚とも等幅・水平） */
        semB.addPolygon({
          id: 'jade_plate_' + ji,
          z: jz,
          points: roundedRectPolygon(12.0, jy - 10.5, 68.0, 21.0, 8.0, 32),
          fill: EXTRA.jadeMid,
          fill2: EXTRA.jadeDeep,
          stroke: PAL.ink,
          strokeWidth: 2.1,
          material: 'gold',
          inflate: 0.68,
          maxRadius: 11,
          textureAngle: -0.2,
          inkRole: 'main'
        });

        /* 内側の透き通る明翡翠ベベル面 */
        semB.addPolygon({
          id: 'jade_inner_' + ji,
          z: jz + 0.03,
          points: roundedRectPolygon(17.5, jy - 6.8, 57.0, 13.6, 5.2, 26),
          fill: EXTRA.jadeHi,
          fill2: EXTRA.jadeMid,
          opacity: 0.78,
          stroke: null,
          strokeWidth: 0,
          material: 'gold',
          inflate: 0.44,
          maxRadius: 8,
          textureAngle: -0.18,
          inkRole: 'detail'
        });

        /* 翡翠の美しい筋目（理の由来）とガラス光沢ハイライト */
        semB.addPolyline({
          id: 'jade_vein_' + ji,
          z: jz + 0.06,
          points: sampleOpenSpline([[19.0, jy - 3.6], [34.0, jy - 4.8], [73.0, jy - 3.2]], 4),
          taper: [0.45, 0.3],
          stroke: PAL.white,
          strokeWidth: 1.35,
          opacity: 0.85,
          material: 'gold',
          carve: 0.36,
          inkRole: 'detail'
        });
        semB.addPolyline({
          id: 'jade_grain_' + ji,
          z: jz + 0.08,
          points: sampleOpenSpline([[21.0, jy + 4.4], [46.0, jy + 2.8], [71.0, jy + 4.6]], 4),
          taper: [0.4, 0.4],
          stroke: EXTRA.jadeDeep,
          strokeWidth: 1.15,
          opacity: 0.70,
          material: 'gold',
          carve: -0.24,
          inkRole: 'detail'
        });

        /* 中央の金金具留め（組紐が玉を貫く留め具） */
        semB.addPolygon({
          id: 'jade_clasp_' + ji,
          z: jz + 0.11,
          points: roundedRectPolygon(41.5, jy - 11.2, 9.0, 22.4, 3.0, 18),
          fill: PAL.gold,
          fill2: PAL.gold2,
          stroke: PAL.ink,
          strokeWidth: 1.45,
          material: 'gold',
          inflate: 0.46,
          maxRadius: 5,
          textureAngle: 1.57,
          inkRole: 'detail'
        });
      }

      /* 上下端の金飾り結び玉 */
      semB.addPolygon({
        id: 'cord_bead_top',
        z: 0.86,
        points: circlePolygon(46.0, 39.5, 3.6, 14),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.2,
        material: 'gold',
        inflate: 0.44,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });
      semB.addPolygon({
        id: 'cord_bead_bot',
        z: 0.88,
        points: circlePolygon(46.0, 159.0, 3.6, 14),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.2,
        material: 'gold',
        inflate: 0.44,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 音符「里」：金文「里」どおり上段に整然とした「田」、下段に雫型盛り土塊＋底横線の「土」 */
      var phoB = createBuilder('ri_pho_');
      addFittedRig(phoB, R.riceFieldRig, 'ri_ta_', [88.0, 18.0, 188.0, 102.0], {}, {
        keepAspect: false, maxStretch: 1.38, zRange: [0.18, 0.54]
      });
      addFittedRig(phoB, R.earthMoundRig, 'ri_tsuchi_', [90.0, 104.0, 188.0, 182.0], {}, {
        keepAspect: false, maxStretch: 1.38, zRange: [0.58, 0.90]
      });

      return [
        { role: 'semantic', part: '玉', scene: finalizeFitted(semB, [8.0, 30.0, 84.0, 170.0]) },
        { role: 'phonetic', part: '里', scene: finalizeFitted(phoB, [86.0, 16.0, 189.6, 183.9]) }
      ];
    }
  });

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      chars: [
        '歌', '外', '楽', '汽', '強', '元', '古', '午', '公', '黄', '黒', '今', '才',
        '弱', '書', '新', '親', '数', '直', '点', '頭', '同', '内', '半', '万', '理'
      ]
    };
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
