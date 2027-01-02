/* ============================================================================
 * 漢字の成り立ち（app17）小 2 プロシージャル造形：くらし・道具（g2-life.js）
 * ----------------------------------------------------------------------------
 * 担当（くらし・道具 27 字）:
 *   家・戸・門・室・店・市・京・国・社・寺・園・場・広・間・台・弓・矢・刀・工・船・
 *   紙・細・線・組・絵・画・図
 * - Stage 1 古文字の実測 BBox（200×200）と公式成り立ち解説のみから一から造形
 * - 形声赤青 2 部品分離対象 11 字（店・社・寺・場・広・船・紙・細・線・組・絵）は
 *   phonoParts（semantic / phonetic）で登録
 * - 単色古文字 16 字（室・園を含む）は単一シーン build で登録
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

  /* 古代図鑑トーンの補助パレット（全 8 画風で映える #rrggbb 定義） */
  var EXTRA = {
    boarLight: '#a67b56',
    boarMid: '#7d5538',
    boarDark: '#4f3320',
    boarSnout: '#cfa382',
    roofClay: '#b96d49',
    roofClay2: '#7e4329',
    roofClayHi: '#dba07e',
    bronzeLight: '#92a8a2',
    bronzeMid: '#5a756f',
    bronzeDark: '#354944',
    bronzeHi: '#cfe0db',
    stoneHi: '#dce2e6',
    stoneWarm: '#b8b1a4',
    stoneWarm2: '#7f786c',
    boneLight: '#f6edd9',
    boneMid: '#d9c6a3',
    boneDark: '#9e8966',
    jadeHi: '#b4e3cd',
    jadeDeep: '#2e664f',
    lacquer: '#a83c28',
    lacquer2: '#6e2216',
    terracotta: '#c47a52',
    terracotta2: '#8a4c2d',
    indigoSilk: '#3d6d96',
    indigoSilk2: '#234463',
    steamGlow: '#eef7fc'
  };

  /* ==========================================================================
   * 1. 家（会意・甲骨文原典：屋根「宀」の下で飼う豚「豕」）
   * Stage 1 BBox: [50.4, 24.6, 144.2, 180.4] (93.8×155.8) 中心 (97.3, 102.5)
   * ========================================================================== */
  P.registerChar('家', {
    meta: {
      grade: 2,
      group: 'life',
      kind: 'compound',
      stage1Label: '甲骨文',
      officialMemo: '屋根（宀）の下で家畜のぶた（豕）を飼う住まいを表した字'
    },
    build: function () {
      var b = createBuilder('ie_');

      /* 足元の柔らかな土影（glow） */
      b.addPolygon({
        id: 'ground_glow',
        z: 0.04,
        points: ellipsePolygon(97.0, 178.0, 40.0, 6.0, 0, 24),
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

      /* 上部を包む切妻屋根と軒柱「宀」 */
      b.addShapes(R.buildWithBox(
        R.roofUkanmuriRig,
        'ie_rf_',
        [50.4, 24.6, 144.2, 114.0],
        {},
        { keepAspect: false, maxStretch: 1.55, zRange: [0.12, 0.36] }
      ));

      /* 軒下の梁と家畜小屋の横桟 */
      b.addPolygon({
        id: 'eave_beam',
        z: 0.38,
        points: roundedRectPolygon(58.0, 74.0, 78.0, 7.5, 3.0, 22),
        fill: PAL.woodMid,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'wood',
        inflate: 0.36,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 甲骨文「豕」: 頭を左上・尾を下に向けた縦長の家畜の豚 */
      /* 後ろの2脚（奥側） */
      var backLegTop = ribbonFromSpine([
        [92.0, 116.0, 4.4],
        [77.0, 121.0, 3.8],
        [66.0, 126.0, 2.8]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'pig_leg_back_1',
        z: 0.44,
        points: backLegTop.points,
        spine: backLegTop.spine,
        fill: EXTRA.boarDark,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 1.7,
        material: 'fur' === 'wood' ? 'wood' : 'wood',
        inflate: 0.42,
        maxRadius: 6,
        textureAngle: 2.8,
        inkRole: 'main'
      });

      var backLegBot = ribbonFromSpine([
        [96.0, 148.0, 4.4],
        [81.0, 156.0, 3.8],
        [69.0, 164.0, 2.8]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'pig_leg_back_2',
        z: 0.45,
        points: backLegBot.points,
        spine: backLegBot.spine,
        fill: EXTRA.boarDark,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 1.7,
        material: 'wood',
        inflate: 0.42,
        maxRadius: 6,
        textureAngle: 2.6,
        inkRole: 'main'
      });

      /* 下端へ垂れて軽く巻く豚の尾 */
      var pigTail = ribbonFromSpine([
        [106.0, 162.0, 3.6],
        [114.0, 171.0, 2.8],
        [108.0, 178.5, 2.0]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.2 });
      b.addPolygon({
        id: 'pig_tail',
        z: 0.48,
        points: pigTail.points,
        spine: pigTail.spine,
        fill: EXTRA.boarMid,
        fill2: EXTRA.boarDark,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'wood',
        inflate: 0.38,
        maxRadius: 5,
        textureAngle: 1.5,
        inkRole: 'main'
      });

      /* 豚のふっくらした縦長胴体（甲骨文の背弧と丸い腹） */
      var pigBody = sampleClosedSpline([
        [90.0, 92.0],
        [112.0, 98.0],
        [124.0, 122.0],
        [122.0, 152.0],
        [106.0, 167.0],
        [88.0, 156.0],
        [82.0, 130.0],
        [84.0, 106.0]
      ], 5);
      b.addPolygon({
        id: 'pig_body',
        z: 0.56,
        points: pigBody,
        spine: [
          [98.0, 98.0, 13.0],
          [104.0, 130.0, 18.0],
          [104.0, 158.0, 12.0]
        ],
        fill: EXTRA.boarLight,
        fill2: EXTRA.boarMid,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'wood',
        inflate: 0.68,
        maxRadius: 16,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 背中の剛毛たてがみ帯 */
      var bristle = ribbonFromSpine([
        [108.0, 94.0, 3.8],
        [123.0, 114.0, 4.4],
        [126.0, 138.0, 4.0],
        [119.0, 156.0, 2.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.5 });
      b.addPolygon({
        id: 'pig_bristle',
        z: 0.60,
        points: bristle.points,
        spine: bristle.spine,
        fill: EXTRA.boarDark,
        fill2: PAL.hair2,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'hair',
        inflate: 0.42,
        maxRadius: 7,
        textureAngle: 1.5,
        inkRole: 'detail'
      });

      /* 手前の前脚・後脚（左へ踏ん張る2本） */
      var frontLeg1 = ribbonFromSpine([
        [92.0, 124.0, 4.8],
        [75.0, 130.0, 4.2],
        [63.0, 136.0, 3.0]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'pig_leg_front_1',
        z: 0.66,
        points: frontLeg1.points,
        spine: frontLeg1.spine,
        fill: EXTRA.boarLight,
        fill2: EXTRA.boarDark,
        stroke: PAL.ink,
        strokeWidth: 1.85,
        material: 'wood',
        inflate: 0.48,
        maxRadius: 7,
        textureAngle: 2.75,
        inkRole: 'main'
      });

      var frontLeg2 = ribbonFromSpine([
        [96.0, 152.0, 4.8],
        [82.0, 164.0, 4.2],
        [72.0, 176.0, 3.0]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'pig_leg_front_2',
        z: 0.68,
        points: frontLeg2.points,
        spine: frontLeg2.spine,
        fill: EXTRA.boarLight,
        fill2: EXTRA.boarDark,
        stroke: PAL.ink,
        strokeWidth: 1.85,
        material: 'wood',
        inflate: 0.48,
        maxRadius: 7,
        textureAngle: 2.4,
        inkRole: 'main'
      });

      /* 左上向きの豚の頭と平たい鼻先・耳 */
      var pigHead = sampleClosedSpline([
        [70.0, 92.0],
        [84.0, 82.0],
        [104.0, 86.0],
        [108.0, 102.0],
        [94.0, 112.0],
        [74.0, 106.0]
      ], 4);
      b.addPolygon({
        id: 'pig_head',
        z: 0.74,
        points: pigHead,
        fill: EXTRA.boarLight,
        fill2: EXTRA.boarMid,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'wood',
        inflate: 0.62,
        maxRadius: 11,
        textureAngle: -0.3,
        inkRole: 'main'
      });

      b.addPolygon({
        id: 'pig_snout',
        z: 0.79,
        points: ellipsePolygon(71.5, 99.5, 5.8, 7.4, -0.25, 18),
        fill: EXTRA.boarSnout,
        fill2: EXTRA.boarLight,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'skin',
        inflate: 0.46,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'main'
      });

      b.addPolygon({
        id: 'pig_ear',
        z: 0.82,
        points: leafPolygon({ x: 96.0, y: 88.0, len: 14.0, width: 8.5, angleDeg: -52, bend: -1.5 }),
        fill: EXTRA.boarMid,
        fill2: EXTRA.boarDark,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'wood',
        inflate: 0.40,
        maxRadius: 5,
        textureAngle: -0.9,
        inkRole: 'detail'
      });

      /* 写実的な小さな瞳（キャラ顔にしない） */
      b.addPolygon({
        id: 'pig_eye',
        z: 0.86,
        points: circlePolygon(84.0, 95.0, 2.3, 16),
        fill: PAL.hair2,
        fill2: PAL.inkDeep,
        stroke: null,
        strokeWidth: 0,
        material: 'hair',
        inflate: 0.25,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 毛並みと腹の陰影線 */
      b.addPolyline({
        id: 'pig_coat_1',
        z: 0.90,
        points: sampleOpenSpline([[98.0, 114.0], [108.0, 126.0], [110.0, 144.0]], 4),
        taper: [0.7, 0.35],
        stroke: EXTRA.boarDark,
        strokeWidth: 1.2,
        opacity: 0.68,
        material: 'wood',
        carve: -0.30,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'pig_belly_hi',
        z: 0.92,
        points: sampleOpenSpline([[90.0, 118.0], [88.0, 136.0], [94.0, 152.0]], 4),
        taper: [0.55, 0.35],
        stroke: PAL.woodHi,
        strokeWidth: 1.2,
        opacity: 0.70,
        material: 'wood',
        carve: 0.24,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 2. 戸（象形・旧字「戶」：左の軸木と右側へ張り出す片開き木扉1枚）
   * Stage 1 BBox: [77.6, 19.2, 142.3, 181.2] (64.7×162.0) 中心 (110.0, 100.2)
   * ========================================================================== */
  P.registerChar('戸', {
    meta: {
      grade: 2,
      group: 'life',
      kind: 'picto',
      stage1Label: '甲骨文',
      officialMemo: '回転軸の柱に板を取り付けた片開きの一枚扉の形'
    },
    build: function () {
      var b = createBuilder('to_');

      /* 足元の接地影（glow） */
      b.addPolygon({
        id: 'door_shadow',
        z: 0.04,
        points: ellipsePolygon(108.0, 178.0, 28.0, 5.2, 0, 22),
        fill: PAL.earthShadow,
        fill2: PAL.woodDark,
        opacity: 0.22,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.14,
        maxRadius: 9,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 左辺を上下へ貫く回転軸木（ヒンジ柱・上下のほぞ付き） */
      b.addPolygon({
        id: 'pivot_post',
        z: 0.24,
        points: roundedRectPolygon(78.0, 20.0, 13.5, 161.0, 5.5, 32),
        fill: PAL.woodMid,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.3,
        material: 'wood',
        inflate: 0.56,
        maxRadius: 10,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 上端の軸受けキャップ・下端の石軸受け（戸尻） */
      b.addPolygon({
        id: 'pivot_cap_top',
        z: 0.30,
        points: roundedRectPolygon(76.8, 19.4, 16.0, 11.0, 4.0, 20),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.7,
        material: 'gold',
        inflate: 0.44,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'pivot_socket_bot',
        z: 0.32,
        points: roundedRectPolygon(76.5, 168.5, 17.5, 12.5, 4.0, 20),
        fill: PAL.stoneMid,
        fill2: PAL.stoneDark,
        stroke: PAL.ink,
        strokeWidth: 1.7,
        material: 'wood',
        inflate: 0.44,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 右側へ張り出す一枚木扉（板張り扉本体） */
      b.addPolygon({
        id: 'door_leaf',
        z: 0.38,
        points: roundedRectPolygon(91.0, 32.0, 51.0, 114.0, 5.0, 32),
        fill: PAL.woodLight,
        fill2: PAL.woodMid,
        stroke: PAL.ink,
        strokeWidth: 2.3,
        material: 'wood',
        inflate: 0.50,
        maxRadius: 14,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 扉の上下横桟（横木・補強貫） */
      var rails = [
        { id: 'rail_top', y: 44.0 },
        { id: 'rail_mid', y: 84.0 },
        { id: 'rail_bot', y: 122.0 }
      ];
      for (var ri = 0; ri < rails.length; ri++) {
        b.addPolygon({
          id: rails[ri].id,
          z: 0.50 + ri * 0.03,
          points: roundedRectPolygon(89.5, rails[ri].y, 53.0, 11.5, 3.5, 22),
          fill: PAL.woodMid,
          fill2: PAL.woodDark,
          stroke: PAL.ink,
          strokeWidth: 1.7,
          material: 'wood',
          inflate: 0.42,
          maxRadius: 7,
          textureAngle: 0,
          inkRole: 'main'
        });
      }

      /* 軸木と扉を繋ぐ青銅の蝶番金具2箇所 */
      b.addPolygon({
        id: 'hinge_top',
        z: 0.62,
        points: roundedRectPolygon(80.5, 46.0, 22.0, 7.5, 2.5, 18),
        fill: EXTRA.bronzeMid,
        fill2: EXTRA.bronzeDark,
        stroke: PAL.ink,
        strokeWidth: 1.4,
        material: 'gold',
        inflate: 0.36,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'hinge_bot',
        z: 0.64,
        points: roundedRectPolygon(80.5, 124.0, 22.0, 7.5, 2.5, 18),
        fill: EXTRA.bronzeMid,
        fill2: EXTRA.bronzeDark,
        stroke: PAL.ink,
        strokeWidth: 1.4,
        material: 'gold',
        inflate: 0.36,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 右端の青銅引き手環 */
      b.addPolygon({
        id: 'door_ring_plate',
        z: 0.70,
        points: circlePolygon(131.0, 90.0, 5.2, 20),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.4,
        material: 'gold',
        inflate: 0.46,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'door_ring_handle',
        z: 0.74,
        points: arcBandPolygon(131.0, 94.0, 5.8, 3.0, -0.2, Math.PI + 0.2, 18),
        fill: PAL.goldHi,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.2,
        material: 'gold',
        inflate: 0.36,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 扉板の合わせ目と木目ハイライト */
      b.addPolyline({
        id: 'plank_seam_1',
        z: 0.80,
        points: [[108.0, 35.0], [108.0, 143.0]],
        taper: [0.75, 0.65],
        stroke: PAL.woodDark,
        strokeWidth: 1.2,
        opacity: 0.68,
        material: 'wood',
        carve: -0.32,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'plank_seam_2',
        z: 0.82,
        points: [[124.0, 35.0], [124.0, 143.0]],
        taper: [0.75, 0.65],
        stroke: PAL.woodDark,
        strokeWidth: 1.2,
        opacity: 0.68,
        material: 'wood',
        carve: -0.32,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'post_hi',
        z: 0.86,
        points: [[82.0, 34.0], [82.0, 164.0]],
        taper: [0.65, 0.45],
        stroke: PAL.woodHi,
        strokeWidth: 1.3,
        opacity: 0.72,
        material: 'wood',
        carve: 0.25,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 3. 門（象形・甲骨文原典：左右対称の両開き重厚な木扉2枚と枠柱）
   * Stage 1 BBox: [47.7, 24.4, 152.3, 175.6] (104.6×151.2) 中心 (100.0, 100.0)
   * ========================================================================== */
  P.registerChar('門', {
    meta: {
      grade: 2,
      group: 'life',
      kind: 'picto',
      stage1Label: '甲骨文',
      officialMemo: '左右一対の両開き扉が向き合う大きな門の形'
    },
    build: function () {
      var b = createBuilder('mon_');

      /* 門の下の石畳影（glow） */
      b.addPolygon({
        id: 'gate_shadow',
        z: 0.04,
        points: ellipsePolygon(100.0, 175.0, 52.0, 6.0, 0, 26),
        fill: PAL.earthShadow,
        fill2: PAL.woodDark,
        opacity: 0.22,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.14,
        maxRadius: 11,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 共通両開き門リグ */
      b.addShapes(R.buildWithBox(
        R.gateDoubleRig,
        'mon_g_',
        [48.0, 25.0, 152.0, 175.0],
        {},
        { keepAspect: false, maxStretch: 1.6, zRange: [0.18, 0.72] }
      ));

      /* 左右門柱の冠木キャップと石礎石（重厚さを加える） */
      b.addPolygon({
        id: 'cap_l',
        z: 0.76,
        points: roundedRectPolygon(47.2, 24.4, 14.2, 8.8, 3.0, 20),
        fill: PAL.woodDark,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'wood',
        inflate: 0.42,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'cap_r',
        z: 0.77,
        points: roundedRectPolygon(138.6, 24.4, 14.2, 8.8, 3.0, 20),
        fill: PAL.woodDark,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'wood',
        inflate: 0.42,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'base_l',
        z: 0.80,
        points: roundedRectPolygon(47.2, 165.0, 14.6, 10.6, 3.0, 20),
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
        id: 'base_r',
        z: 0.81,
        points: roundedRectPolygon(138.2, 165.0, 14.6, 10.6, 3.0, 20),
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

      /* 扉中央の門環（吊り輪）と門柱ハイライト */
      b.addPolygon({
        id: 'ring_l',
        z: 0.86,
        points: arcBandPolygon(87.2, 103.0, 4.8, 2.3, -0.2, Math.PI + 0.2, 18),
        fill: PAL.goldHi,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.15,
        material: 'gold',
        inflate: 0.34,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'ring_r',
        z: 0.87,
        points: arcBandPolygon(112.8, 103.0, 4.8, 2.3, -0.2, Math.PI + 0.2, 18),
        fill: PAL.goldHi,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.15,
        material: 'gold',
        inflate: 0.34,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'post_hi_l',
        z: 0.90,
        points: [[51.2, 36.0], [51.2, 160.0]],
        taper: [0.65, 0.45],
        stroke: PAL.woodHi,
        strokeWidth: 1.2,
        opacity: 0.70,
        material: 'wood',
        carve: 0.24,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'post_hi_r',
        z: 0.91,
        points: [[142.2, 36.0], [142.2, 160.0]],
        taper: [0.65, 0.45],
        stroke: PAL.woodHi,
        strokeWidth: 1.2,
        opacity: 0.70,
        material: 'wood',
        carve: 0.24,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 4. 室（形声だが Stage 1 単色墨のため単一シーン build：屋根「宀」＋下に刺さる矢「至」）
   * Stage 1 BBox: [53.3, 21.2, 146.8, 177.9] (93.5×156.7) 中心 (100.1, 99.6)
   * ========================================================================== */
  P.registerChar('室', {
    meta: {
      grade: 2,
      group: 'life',
      kind: 'phono',
      stage1Label: '甲骨文',
      officialMemo: '屋根（宀）の下に矢が地面に届き刺さる「至」を合わせ、奥まった部屋を表した字'
    },
    build: function () {
      var b = createBuilder('sit_');

      /* 接地影（glow） */
      b.addPolygon({
        id: 'floor_glow',
        z: 0.04,
        points: ellipsePolygon(100.0, 176.0, 44.0, 5.5, 0, 24),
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

      /* 上部の切妻屋根と壁柱「宀」 */
      b.addShapes(R.buildWithBox(
        R.roofUkanmuriRig,
        'sit_rf_',
        [53.4, 21.4, 146.6, 112.0],
        {},
        { keepAspect: false, maxStretch: 1.6, zRange: [0.12, 0.36] }
      ));

      /* 下段の地面・土床（至の下部「土」：2段の踏み固めた土床） */
      var earthBase = ribbonFromSpine([
        [60.0, 169.5, 7.2],
        [100.0, 167.5, 8.2],
        [140.0, 169.5, 7.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'earth_floor_bot',
        z: 0.42,
        points: earthBase.points,
        spine: earthBase.spine,
        fill: PAL.earthMid,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'wood',
        inflate: 0.46,
        maxRadius: 10,
        textureAngle: 0,
        inkRole: 'main'
      });

      var earthStep = ribbonFromSpine([
        [72.0, 151.0, 5.4],
        [100.0, 149.5, 6.2],
        [128.0, 151.0, 5.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'earth_floor_mid',
        z: 0.46,
        points: earthStep.points,
        spine: earthStep.spine,
        fill: PAL.earthLight,
        fill2: PAL.earthMid,
        stroke: PAL.ink,
        strokeWidth: 1.85,
        material: 'wood',
        inflate: 0.42,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 矢が刺さった箇所の小さな土盛り */
      b.addPolygon({
        id: 'impact_mound',
        z: 0.50,
        points: ellipsePolygon(100.0, 162.0, 14.0, 6.2, 0, 20),
        fill: PAL.earthLight,
        fill2: PAL.earthMid,
        stroke: PAL.inkSoft,
        strokeWidth: 1.4,
        material: 'wood',
        inflate: 0.36,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 真下を向く矢の矢羽根（上部左右） */
      var featherL = sampleClosedSpline([
        [98.0, 74.0],
        [81.0, 82.0],
        [83.0, 99.0],
        [98.0, 94.0]
      ], 4);
      b.addPolygon({
        id: 'arrow_fletch_l',
        z: 0.58,
        points: featherL,
        fill: PAL.featherCream,
        fill2: PAL.clothTrim2,
        stroke: PAL.ink,
        strokeWidth: 1.75,
        material: 'feather',
        inflate: 0.40,
        maxRadius: 7,
        textureAngle: -0.4,
        inkRole: 'main'
      });

      var featherR = sampleClosedSpline([
        [102.0, 74.0],
        [119.0, 82.0],
        [117.0, 99.0],
        [102.0, 94.0]
      ], 4);
      b.addPolygon({
        id: 'arrow_fletch_r',
        z: 0.60,
        points: featherR,
        fill: PAL.featherCream,
        fill2: PAL.clothTrim2,
        stroke: PAL.ink,
        strokeWidth: 1.75,
        material: 'feather',
        inflate: 0.40,
        maxRadius: 7,
        textureAngle: 0.4,
        inkRole: 'main'
      });

      /* 真下へ伸びる竹の矢軸 */
      var arrowShaft = ribbonFromSpine([
        [100.0, 72.0, 3.6],
        [100.0, 108.0, 4.0],
        [100.0, 144.0, 4.0]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'arrow_shaft',
        z: 0.68,
        points: arrowShaft.points,
        spine: arrowShaft.spine,
        fill: PAL.bambooLight,
        fill2: PAL.bambooDark,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'wood',
        inflate: 0.48,
        maxRadius: 7,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 下向きに地面へ突き刺さる青銅の三角矢じり */
      var headPts = sampleClosedSpline([
        [100.0, 128.0],
        [116.0, 126.0],
        [111.0, 146.0],
        [100.0, 165.0],
        [89.0, 146.0],
        [84.0, 126.0]
      ], 4);
      b.addPolygon({
        id: 'arrow_head_down',
        z: 0.76,
        points: headPts,
        fill: PAL.silver,
        fill2: EXTRA.bronzeMid,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'gold',
        inflate: 0.56,
        maxRadius: 10,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 矢じりの稜線ハイライト・土層筋 */
      b.addPolyline({
        id: 'arrow_ridge_hi',
        z: 0.84,
        points: [[98.0, 130.0], [99.2, 158.0]],
        taper: [0.85, 0.3],
        stroke: PAL.white,
        strokeWidth: 1.3,
        opacity: 0.86,
        material: 'gold',
        carve: 0.3,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'earth_seam',
        z: 0.88,
        points: [[68.0, 169.0], [100.0, 167.0], [132.0, 169.0]],
        taper: [0.65, 0.65],
        stroke: PAL.woodHi,
        strokeWidth: 1.2,
        opacity: 0.66,
        material: 'wood',
        carve: 0.22,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 5. 店（形声 2 部品：广[semantic] ＋ 占[phonetic]）
   * Stage 1 全体: [8.0, 12.0, 192.0, 188.0]
   * semantic[广]: [8.0, 12.0, 192.0, 188.0] 中心 (100.0, 100.0)
   * phonetic[占]: [62.3, 56.0, 146.0, 172.0] 中心 (104.2, 114.0)
   * ========================================================================== */
  P.registerChar('店', {
    meta: {
      grade: 2,
      group: 'life',
      kind: 'phono',
      stage1Label: '小篆',
      officialMemo: '片屋根の建物（广）の意味と、音を表す「テン（占）」を合わせた字'
    },
    phonoParts: function () {
      var semB = createBuilder('ten_s_');
      /* 上〜左を大きく覆う片屋根建物「广」 */
      semB.addShapes(R.buildWithBox(
        R.cliffRoofMadareRig,
        'ten_md_',
        [10.0, 13.0, 190.0, 186.0],
        {},
        { keepAspect: false, maxStretch: 1.35, zRange: [0.12, 0.42] }
      ));
      /* 店の軒下飾り梁・礎石（幅・高さを明快に保つ） */
      semB.addPolygon({
        id: 'shop_eave_trim',
        z: 0.45,
        points: roundedRectPolygon(36.0, 62.0, 148.0, 8.5, 3.5, 24),
        fill: EXTRA.roofClay,
        fill2: EXTRA.roofClay2,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'wood',
        inflate: 0.40,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'detail'
      });
      semB.addPolygon({
        id: 'pillar_foot_stone',
        z: 0.47,
        points: roundedRectPolygon(11.0, 173.0, 29.0, 13.5, 4.0, 20),
        fill: PAL.stoneMid,
        fill2: PAL.stoneDark,
        stroke: PAL.ink,
        strokeWidth: 1.7,
        material: 'wood',
        inflate: 0.42,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'detail'
      });

      var phoB = createBuilder('ten_p_');
      /* 内側右下の「占」（卜の焼きひび＋器の口） */
      phoB.addShapes(R.buildWithBox(
        R.divineOracleRig,
        'ten_oc_',
        [63.0, 56.0, 146.0, 172.0],
        { withMouth: true },
        { keepAspect: false, maxStretch: 1.35, zRange: [0.54, 0.94] }
      ));

      return [
        { role: 'semantic', part: '广', scene: semB.shapes },
        { role: 'phonetic', part: '占', scene: phoB.shapes }
      ];
    }
  });

  /* ==========================================================================
   * 6. 市（会意・金文原典：広場の囲い枠＋行き来する足あと「止」＋下へ伸びる標柱）
   * Stage 1 BBox: [45.3, 34.2, 159.0, 166.1] (113.7×131.9) 中心 (102.2, 100.2)
   * ========================================================================== */
  P.registerChar('市', {
    meta: {
      grade: 2,
      group: 'life',
      kind: 'compound',
      stage1Label: '金文',
      officialMemo: '人が集まる広場の囲いと行き来する足あと、中央の標柱を合わせた市場の字'
    },
    build: function () {
      var b = createBuilder('ich_');

      /* 市場の接地影（glow） */
      b.addPolygon({
        id: 'plaza_glow',
        z: 0.04,
        points: ellipsePolygon(102.0, 165.0, 38.0, 5.5, 0, 24),
        fill: PAL.earthShadow,
        fill2: PAL.woodDark,
        opacity: 0.20,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.14,
        maxRadius: 9,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 下中央へすっと伸びる市場の標柱（T字の縦軸） */
      var postRib = ribbonFromSpine([
        [102.0, 82.0, 6.4],
        [102.0, 124.0, 6.8],
        [102.0, 163.0, 6.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'market_pillar',
        z: 0.24,
        points: postRib.points,
        spine: postRib.spine,
        fill: PAL.woodMid,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'wood',
        inflate: 0.56,
        maxRadius: 10,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 標柱の礎石 */
      b.addPolygon({
        id: 'pillar_plinth',
        z: 0.28,
        points: roundedRectPolygon(86.0, 155.5, 32.0, 10.5, 3.5, 20),
        fill: PAL.stoneMid,
        fill2: PAL.stoneDark,
        stroke: PAL.ink,
        strokeWidth: 1.75,
        material: 'wood',
        inflate: 0.42,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 上部広場の区画を示す左右の垣根・門柱枠（金文の横広がり囲い） */
      var fenceTop = ribbonFromSpine([
        [46.5, 76.0, 6.0],
        [102.0, 72.0, 6.8],
        [157.5, 76.0, 6.0]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'plaza_beam',
        z: 0.36,
        points: fenceTop.points,
        spine: fenceTop.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodMid,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'wood',
        inflate: 0.50,
        maxRadius: 10,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 左右の市場囲い垣（下へ少し垂れる U/冂 状の広場区画） */
      var sideL = ribbonFromSpine([
        [52.0, 76.0, 5.4],
        [50.5, 96.0, 5.6],
        [54.0, 114.0, 5.0]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'fence_left',
        z: 0.40,
        points: sideL.points,
        spine: sideL.spine,
        fill: PAL.earthLight,
        fill2: PAL.earthMid,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'wood',
        inflate: 0.46,
        maxRadius: 8,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      var sideR = ribbonFromSpine([
        [152.0, 76.0, 5.4],
        [153.5, 96.0, 5.6],
        [150.0, 114.0, 5.0]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'fence_right',
        z: 0.42,
        points: sideR.points,
        spine: sideR.spine,
        fill: PAL.earthLight,
        fill2: PAL.earthMid,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'wood',
        inflate: 0.46,
        maxRadius: 8,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 市場の賑わいを示す暖簾・市旗（左右の布垂れ） */
      b.addPolygon({
        id: 'banner_l',
        z: 0.48,
        points: roundedRectPolygon(61.0, 79.0, 22.0, 27.0, 4.0, 22),
        fill: PAL.clothWarm,
        fill2: PAL.clothWarm2,
        stroke: PAL.ink,
        strokeWidth: 1.7,
        material: 'cloth',
        inflate: 0.42,
        maxRadius: 7,
        textureAngle: 1.57,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'banner_r',
        z: 0.50,
        points: roundedRectPolygon(121.0, 79.0, 22.0, 27.0, 4.0, 22),
        fill: PAL.cloth,
        fill2: PAL.cloth2,
        stroke: PAL.ink,
        strokeWidth: 1.7,
        material: 'cloth',
        inflate: 0.42,
        maxRadius: 7,
        textureAngle: 1.57,
        inkRole: 'detail'
      });

      /* 上部中央：広場へ行き来する足あと「止（之）」 */
      b.addShapes(R.buildWithBox(
        R.footStopRig,
        'ich_ft_',
        [75.0, 34.5, 129.0, 82.0],
        {},
        { keepAspect: true, zRange: [0.58, 0.84] }
      ));

      /* 標柱の木目と梁ハイライト */
      b.addPolyline({
        id: 'pillar_hi',
        z: 0.88,
        points: [[98.5, 88.0], [98.5, 152.0]],
        taper: [0.65, 0.4],
        stroke: PAL.woodHi,
        strokeWidth: 1.3,
        opacity: 0.72,
        material: 'wood',
        carve: 0.25,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'beam_hi',
        z: 0.90,
        points: [[54.0, 72.5], [102.0, 69.0], [150.0, 72.5]],
        taper: [0.55, 0.55],
        stroke: PAL.woodHi,
        strokeWidth: 1.25,
        opacity: 0.72,
        material: 'wood',
        carve: 0.24,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 7. 京（象形・甲骨文原典：尖った屋根と窓のある楼閣＋3本柱状の高い高床脚・高台）
   * Stage 1 BBox: [48.5, 25.3, 151.2, 176.3] (102.7×151.0) 中心 (99.9, 100.8)
   * ========================================================================== */
  P.registerChar('京', {
    meta: {
      grade: 2,
      group: 'life',
      kind: 'picto',
      stage1Label: '甲骨文',
      officialMemo: '高い高台と柱の上に建てられた立派な楼閣（都の象徴）の形'
    },
    build: function () {
      var b = createBuilder('kyo_');

      /* 足元の接地影（glow） */
      b.addPolygon({
        id: 'tower_glow',
        z: 0.04,
        points: ellipsePolygon(100.0, 175.0, 48.0, 6.0, 0, 26),
        fill: PAL.earthShadow,
        fill2: PAL.woodDark,
        opacity: 0.22,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.14,
        maxRadius: 11,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 下部：高床・高台を支える3本柱状の脚（中央主柱＋左右へ踏ん張る控え脚） */
      var legCenter = ribbonFromSpine([
        [100.0, 114.0, 6.8],
        [100.0, 146.0, 7.6],
        [100.0, 173.0, 6.8]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'stilt_center',
        z: 0.20,
        points: legCenter.points,
        spine: legCenter.spine,
        fill: PAL.woodMid,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'wood',
        inflate: 0.56,
        maxRadius: 10,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      var legLeft = ribbonFromSpine([
        [76.0, 114.0, 6.4],
        [67.0, 144.0, 7.0],
        [57.0, 172.0, 6.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'stilt_left',
        z: 0.24,
        points: legLeft.points,
        spine: legLeft.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'wood',
        inflate: 0.54,
        maxRadius: 10,
        textureAngle: 1.85,
        inkRole: 'main'
      });

      var legRight = ribbonFromSpine([
        [124.0, 114.0, 6.4],
        [133.0, 144.0, 7.0],
        [143.0, 172.0, 6.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'stilt_right',
        z: 0.26,
        points: legRight.points,
        spine: legRight.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'wood',
        inflate: 0.54,
        maxRadius: 10,
        textureAngle: 1.29,
        inkRole: 'main'
      });

      /* 高床脚を繋ぐ水平の貫木・高台土壇 */
      b.addPolygon({
        id: 'stilt_brace',
        z: 0.30,
        points: roundedRectPolygon(64.0, 134.0, 72.0, 10.0, 3.5, 22),
        fill: PAL.earthLight,
        fill2: PAL.earthMid,
        stroke: PAL.ink,
        strokeWidth: 1.75,
        material: 'wood',
        inflate: 0.42,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 中段：物見楼閣の本体壁と高欄床 */
      b.addPolygon({
        id: 'pavilion_body',
        z: 0.40,
        points: roundedRectPolygon(62.0, 72.0, 76.0, 44.0, 6.0, 28),
        fill: PAL.earthLight,
        fill2: PAL.earthMid,
        stroke: PAL.ink,
        strokeWidth: 2.3,
        material: 'wood',
        inflate: 0.56,
        maxRadius: 14,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 楼閣の床縁張り出し */
      b.addPolygon({
        id: 'pavilion_floor',
        z: 0.46,
        points: roundedRectPolygon(54.0, 108.0, 92.0, 11.5, 4.0, 24),
        fill: PAL.woodMid,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'wood',
        inflate: 0.46,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 楼閣中央の物見窓（深い陰影と窓枠） */
      b.addPolygon({
        id: 'pavilion_window',
        z: 0.54,
        points: roundedRectPolygon(83.0, 81.0, 34.0, 23.0, 4.0, 22),
        fill: PAL.earthDark,
        fill2: PAL.inkDeep,
        stroke: PAL.ink,
        strokeWidth: 1.8,
        material: 'wood',
        inflate: 0.22,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'main'
      });
      b.addPolyline({
        id: 'window_mullion',
        z: 0.58,
        points: [[100.0, 82.0], [100.0, 103.0]],
        taper: [0.85, 0.85],
        stroke: PAL.woodLight,
        strokeWidth: 1.6,
        opacity: 0.90,
        material: 'wood',
        carve: 0.22,
        inkRole: 'detail'
      });

      /* 頂部の尖った棟飾り（相輪・宝珠） */
      var finial = ribbonFromSpine([
        [100.0, 25.5, 3.8],
        [100.0, 42.0, 5.2]
      ], { samplesPerSeg: 3, capStart: 'pointed', capEnd: 'round', tipStartLen: 2.6 });
      b.addPolygon({
        id: 'roof_finial',
        z: 0.64,
        points: finial.points,
        spine: finial.spine,
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.8,
        material: 'gold',
        inflate: 0.50,
        maxRadius: 6,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 尖った大屋根（反りのある入母屋・切妻屋根） */
      var roofPts = sampleClosedSpline([
        [100.0, 38.0],
        [128.0, 55.0],
        [151.0, 71.0],
        [142.0, 79.0],
        [100.0, 75.0],
        [58.0, 79.0],
        [49.0, 71.0],
        [72.0, 55.0]
      ], 5);
      b.addPolygon({
        id: 'pavilion_roof',
        z: 0.74,
        points: roofPts,
        fill: EXTRA.roofClay,
        fill2: EXTRA.roofClay2,
        stroke: PAL.ink,
        strokeWidth: 2.4,
        material: 'wood',
        inflate: 0.60,
        maxRadius: 15,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 屋根瓦の光沢稜線 */
      b.addPolyline({
        id: 'roof_hi_l',
        z: 0.84,
        points: sampleOpenSpline([[98.0, 44.0], [76.0, 58.0], [56.0, 71.0]], 4),
        taper: [0.65, 0.35],
        stroke: EXTRA.roofClayHi,
        strokeWidth: 1.5,
        opacity: 0.82,
        material: 'wood',
        carve: 0.28,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'roof_ridge_c',
        z: 0.86,
        points: [[100.0, 42.0], [100.0, 72.0]],
        taper: [0.7, 0.5],
        stroke: PAL.woodDark,
        strokeWidth: 1.25,
        opacity: 0.65,
        material: 'wood',
        carve: -0.25,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 8. 国（会意・旧字「國」：外周の城壁「囗」＋町の区画「口」＋守る戈「戈」）
   * Stage 1 BBox: [43.8, 24.5, 156.2, 175.6] (112.4×151.1) 中心 (100.0, 100.0)
   * ========================================================================== */
  P.registerChar('国', {
    meta: {
      grade: 2,
      group: 'life',
      kind: 'compound',
      stage1Label: '小篆',
      officialMemo: '城壁の囲い（囗）の内側で、町（口）をほこ（戈）で守る「國」を表した字'
    },
    build: function () {
      var b = createBuilder('kuni_');

      /* 外周を囲む堅牢な石積み城壁「囗」 */
      b.addShapes(R.buildWithBox(
        R.enclosureBoxRig,
        'kuni_wl_',
        [44.0, 25.0, 156.0, 175.0],
        { stone: true },
        { keepAspect: false, maxStretch: 1.4, zRange: [0.14, 0.42] }
      ));

      /* 城壁内側の淡い領地舗装（detail） */
      b.addPolygon({
        id: 'inner_yard',
        z: 0.44,
        points: roundedRectPolygon(58.0, 42.0, 84.0, 116.0, 5.0, 24),
        fill: PAL.paper,
        fill2: PAL.earthLight,
        opacity: 0.35,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.16,
        maxRadius: 12,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 左下：守るべき都・町の区画「口」 */
      b.addShapes(R.buildWithBox(
        R.mouthVesselRig,
        'kuni_ct_',
        [61.0, 74.0, 101.0, 124.0],
        {},
        { keepAspect: false, maxStretch: 1.35, zRange: [0.48, 0.62] }
      ));

      /* 町の下に引く領地の境界基線「一」 */
      var baseLine = ribbonFromSpine([
        [63.0, 138.0, 4.2],
        [84.0, 136.0, 4.6],
        [104.0, 132.0, 4.0]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'territory_line',
        z: 0.64,
        points: baseLine.points,
        spine: baseLine.spine,
        fill: PAL.earthMid,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 1.65,
        material: 'wood',
        inflate: 0.40,
        maxRadius: 6,
        textureAngle: -0.1,
        inkRole: 'main'
      });

      /* 右側：町を守る長い青銅の戈（ほこ）「戈」 */
      var halberdShaft = ribbonFromSpine([
        [114.0, 48.0, 4.0],
        [119.0, 96.0, 4.4],
        [128.0, 148.0, 4.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'halberd_shaft',
        z: 0.70,
        points: halberdShaft.points,
        spine: halberdShaft.spine,
        fill: PAL.woodMid,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'wood',
        inflate: 0.48,
        maxRadius: 7,
        textureAngle: 1.45,
        inkRole: 'main'
      });

      /* 戈の横刃（左へ鋭く突き出す青銅の援） */
      var halberdBlade = sampleClosedSpline([
        [136.0, 62.0],
        [138.0, 74.0],
        [114.0, 76.0],
        [91.0, 69.0],
        [106.0, 61.0]
      ], 4);
      b.addPolygon({
        id: 'halberd_blade',
        z: 0.78,
        points: halberdBlade,
        fill: EXTRA.bronzeLight,
        fill2: EXTRA.bronzeDark,
        stroke: PAL.ink,
        strokeWidth: 1.85,
        material: 'gold',
        inflate: 0.50,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 戈の赤い飾り房（纓） */
      var tassel = ribbonFromSpine([
        [135.0, 72.0, 3.0],
        [138.0, 88.0, 3.4],
        [135.0, 102.0, 2.0]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.2 });
      b.addPolygon({
        id: 'halberd_tassel',
        z: 0.84,
        points: tassel.points,
        spine: tassel.spine,
        fill: PAL.vermilion,
        fill2: PAL.vermilion2,
        stroke: PAL.ink,
        strokeWidth: 1.4,
        material: 'cloth',
        inflate: 0.36,
        maxRadius: 5,
        textureAngle: 1.57,
        inkRole: 'detail'
      });

      /* 戈の刃先光沢 */
      b.addPolyline({
        id: 'halberd_hi',
        z: 0.90,
        points: [[96.0, 68.5], [116.0, 66.5], [132.0, 66.5]],
        taper: [0.4, 0.7],
        stroke: PAL.white,
        strokeWidth: 1.15,
        opacity: 0.84,
        material: 'gold',
        carve: 0.28,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 9. 社（形声 2 部品：礻/示[semantic] ＋ 土[phonetic]）
   * Stage 1 全体: [46.3, 24.4, 153.7, 175.6]
   * semantic[示]: [46.3, 31.2, 104.2, 175.6] 中心 (75.3, 103.4)
   * phonetic[土]: [96.4, 24.4, 153.7, 137.2] 中心 (125.1, 80.8)
   * ========================================================================== */
  P.registerChar('社', {
    meta: {
      grade: 2,
      group: 'life',
      kind: 'phono',
      stage1Label: '小篆',
      officialMemo: '神をまつる祭壇（示）の意味と、土地の神を表す「土」を合わせた字'
    },
    phonoParts: function () {
      /* 左：T字石卓に供物を載せる神の祭壇「示（礻）」 [46.3..104.2, 31.2..175.6] */
      var semB = createBuilder('sha_s_');

      /* 祭壇上段の供物盤（上横画） */
      semB.addPolygon({
        id: 'altar_top_slab',
        z: 0.20,
        points: roundedRectPolygon(54.0, 32.0, 42.0, 12.0, 4.5, 22),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'gold',
        inflate: 0.50,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 祭壇の広い石卓天板（主横画） */
      semB.addPolygon({
        id: 'altar_table',
        z: 0.30,
        points: roundedRectPolygon(47.0, 56.0, 56.5, 16.0, 5.0, 26),
        fill: EXTRA.stoneWarm,
        fill2: EXTRA.stoneWarm2,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'wood',
        inflate: 0.54,
        maxRadius: 10,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 中央の石卓支柱（下端 y=175 まで支える） */
      semB.addPolygon({
        id: 'altar_pillar',
        z: 0.24,
        points: roundedRectPolygon(68.5, 68.0, 13.5, 107.0, 4.5, 28),
        fill: EXTRA.stoneWarm,
        fill2: PAL.stoneDark,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'wood',
        inflate: 0.52,
        maxRadius: 9,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 左右に垂れる神酒のしずく／飾り布（示の左右2画） */
      var dropL = ribbonFromSpine([
        [60.0, 78.0, 4.2],
        [56.0, 102.0, 4.6],
        [52.5, 128.0, 3.0]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.8 });
      semB.addPolygon({
        id: 'altar_drape_l',
        z: 0.36,
        points: dropL.points,
        spine: dropL.spine,
        fill: PAL.clothWarm,
        fill2: PAL.clothWarm2,
        stroke: PAL.ink,
        strokeWidth: 1.75,
        material: 'cloth',
        inflate: 0.44,
        maxRadius: 6,
        textureAngle: 1.7,
        inkRole: 'main'
      });

      var dropR = ribbonFromSpine([
        [90.0, 78.0, 4.2],
        [94.0, 102.0, 4.6],
        [97.5, 128.0, 3.0]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.8 });
      semB.addPolygon({
        id: 'altar_drape_r',
        z: 0.38,
        points: dropR.points,
        spine: dropR.spine,
        fill: PAL.clothWarm,
        fill2: PAL.clothWarm2,
        stroke: PAL.ink,
        strokeWidth: 1.75,
        material: 'cloth',
        inflate: 0.44,
        maxRadius: 6,
        textureAngle: 1.45,
        inkRole: 'main'
      });

      /* 石卓の彫刻ハイライト */
      semB.addPolyline({
        id: 'altar_hi',
        z: 0.44,
        points: [[52.0, 60.5], [98.0, 60.5]],
        taper: [0.65, 0.65],
        stroke: EXTRA.stoneHi,
        strokeWidth: 1.35,
        opacity: 0.78,
        material: 'wood',
        carve: 0.25,
        inkRole: 'detail'
      });
      semB.addPolyline({
        id: 'altar_pillar_hi',
        z: 0.46,
        points: [[72.5, 76.0], [72.5, 166.0]],
        taper: [0.6, 0.4],
        stroke: EXTRA.stoneHi,
        strokeWidth: 1.2,
        opacity: 0.68,
        material: 'wood',
        carve: 0.24,
        inkRole: 'detail'
      });

      /* 右上〜中段：大地に盛り上げた聖土柱「土」 [96.4..153.7, 24.4..137.2] */
      var phoB = createBuilder('sha_p_');
      phoB.addShapes(R.buildWithBox(
        R.earthMoundRig,
        'sha_er_',
        [96.5, 25.0, 153.5, 137.0],
        {},
        { keepAspect: false, maxStretch: 2.0, zRange: [0.54, 0.94] }
      ));

      return [
        { role: 'semantic', part: '礻', scene: semB.shapes },
        { role: 'phonetic', part: '土', scene: phoB.shapes }
      ];
    }
  });

  /* ==========================================================================
   * 10. 寺（形声 2 部品：下段 寸[semantic] ＋ 上段 止[phonetic]）
   * Stage 1 全体: [67.4, 24.3, 132.7, 175.8]
   * semantic[寸]（下）: [76.9, 96.6, 132.7, 175.8] 中心 (104.8, 136.2)
   * phonetic[止]（上）: [67.4, 24.3, 132.7, 84.3]  中心 (100.1, 54.3)
   * ========================================================================== */
  P.registerChar('寺', {
    meta: {
      grade: 2,
      group: 'life',
      kind: 'phono',
      stage1Label: '金文',
      officialMemo: '下の手（寸）が意味を表し、上の進む足あと（止・之）が音を表す字'
    },
    phonoParts: function () {
      /* 下段（意符 semantic）：手首の脈に朱印のある手「寸」 */
      var semB = createBuilder('ji_s_');
      semB.addShapes(R.buildWithBox(
        R.handRightRig,
        'ji_hn_',
        [77.0, 97.0, 132.5, 175.5],
        { pulseMark: true },
        { keepAspect: false, maxStretch: 1.5, zRange: [0.16, 0.54] }
      ));

      /* 上段（音符 phonetic）：前へ進む足あと「止（之）」 */
      var phoB = createBuilder('ji_p_');
      phoB.addShapes(R.buildWithBox(
        R.footStopRig,
        'ji_ft_',
        [67.5, 24.5, 132.5, 84.0],
        {},
        { keepAspect: false, maxStretch: 1.5, zRange: [0.58, 0.94] }
      ));

      return [
        { role: 'semantic', part: '寸', scene: semB.shapes },
        { role: 'phonetic', part: '止', scene: phoB.shapes }
      ];
    }
  });

  /* ==========================================================================
   * 11. 園（形声だが Stage 1 単色墨のため単一シーン build：外囲い「囗」＋長い衣「袁」）
   * Stage 1 BBox: [53.8, 27.1, 146.3, 173.0] (92.5×145.9) 中心 (100.1, 100.1)
   * ========================================================================== */
  P.registerChar('園', {
    meta: {
      grade: 2,
      group: 'life',
      kind: 'phono',
      stage1Label: '小篆',
      officialMemo: '垣根の囲い（囗）の内側に、ゆったりと裾の長い衣（袁）を収めた庭園の字'
    },
    build: function () {
      var b = createBuilder('en_');

      /* 外周の丸みある庭園の土塀・垣根「囗」 */
      b.addShapes(R.buildWithBox(
        R.enclosureBoxRig,
        'en_wl_',
        [54.0, 27.2, 146.2, 172.8],
        {},
        { keepAspect: false, maxStretch: 1.6, zRange: [0.12, 0.36] }
      ));

      /* 垣根に添える庭園の若葉アクセント（左右上隅） */
      b.addPolygon({
        id: 'garden_leaf_l',
        z: 0.40,
        points: leafPolygon({ x: 64.0, y: 40.0, len: 15.0, width: 8.0, angleDeg: 36, bend: 1.5 }),
        fill: PAL.leafMid,
        fill2: PAL.leafDeep,
        stroke: PAL.inkSoft,
        strokeWidth: 1.15,
        material: 'foliage',
        inflate: 0.36,
        maxRadius: 5,
        textureAngle: 0.6,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'garden_leaf_r',
        z: 0.41,
        points: leafPolygon({ x: 136.0, y: 40.0, len: 15.0, width: 8.0, angleDeg: 144, bend: -1.5 }),
        fill: PAL.leafFresh,
        fill2: PAL.leafMid,
        stroke: PAL.inkSoft,
        strokeWidth: 1.15,
        material: 'foliage',
        inflate: 0.36,
        maxRadius: 5,
        textureAngle: 2.5,
        inkRole: 'detail'
      });

      /* 内側：襟元と裾がゆったり長く垂れる礼服「袁」 */
      /* 1) 上部の高い襟首・肩飾り（土状の上部） */
      var collarTop = ribbonFromSpine([
        [100.0, 44.0, 4.4],
        [100.0, 62.0, 5.0]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'robe_neck',
        z: 0.48,
        points: collarTop.points,
        spine: collarTop.spine,
        fill: PAL.clothWarm,
        fill2: PAL.clothWarm2,
        stroke: PAL.ink,
        strokeWidth: 1.7,
        material: 'cloth',
        inflate: 0.46,
        maxRadius: 6,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      var shoulderBar = ribbonFromSpine([
        [74.0, 63.0, 5.0],
        [100.0, 59.0, 5.8],
        [126.0, 63.0, 5.0]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'robe_shoulders',
        z: 0.54,
        points: shoulderBar.points,
        spine: shoulderBar.spine,
        fill: PAL.clothWarm,
        fill2: PAL.clothWarm2,
        stroke: PAL.ink,
        strokeWidth: 1.85,
        material: 'cloth',
        inflate: 0.48,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 2) ゆったりと長く垂れた衣装の長い裾（下部） */
      var skirtPts = sampleClosedSpline([
        [82.0, 94.0],
        [118.0, 94.0],
        [129.0, 128.0],
        [130.0, 152.0],
        [114.0, 154.0],
        [100.0, 142.0],
        [86.0, 154.0],
        [70.0, 152.0],
        [71.0, 128.0]
      ], 5);
      b.addPolygon({
        id: 'robe_skirt',
        z: 0.62,
        points: skirtPts,
        fill: PAL.cloth,
        fill2: PAL.cloth2,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'cloth',
        inflate: 0.60,
        maxRadius: 14,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 3) 胴中央の丸い玉帯・腰の囲み飾（袁の中央「口」） */
      b.addPolygon({
        id: 'robe_girdle',
        z: 0.72,
        points: roundedRectPolygon(83.0, 74.0, 34.0, 22.0, 7.0, 24),
        fill: PAL.clothTrim,
        fill2: PAL.clothTrim2,
        stroke: PAL.ink,
        strokeWidth: 1.8,
        material: 'cloth',
        inflate: 0.48,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'robe_girdle_inner',
        z: 0.76,
        points: ellipsePolygon(100.0, 85.0, 9.0, 5.5, 0, 18),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.inkSoft,
        strokeWidth: 1.1,
        material: 'gold',
        inflate: 0.36,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 4) 長衣の柔らかなドレープ陰影線 */
      b.addPolyline({
        id: 'robe_fold_l',
        z: 0.84,
        points: sampleOpenSpline([[88.0, 102.0], [83.0, 124.0], [79.0, 146.0]], 4),
        taper: [0.7, 0.35],
        stroke: PAL.clothLight,
        strokeWidth: 1.25,
        opacity: 0.76,
        material: 'cloth',
        carve: 0.25,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'robe_fold_r',
        z: 0.86,
        points: sampleOpenSpline([[112.0, 102.0], [117.0, 124.0], [121.0, 146.0]], 4),
        taper: [0.7, 0.35],
        stroke: PAL.clothDark,
        strokeWidth: 1.25,
        opacity: 0.76,
        material: 'cloth',
        carve: -0.3,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 12. 場（形声 2 部品：土[semantic] ＋ 昜[phonetic]）
   * Stage 1 全体: [8.0, 14.0, 191.9, 185.8]
   * semantic[土]: [8.0, 40.0, 82.0, 164.0]  中心 (45.0, 102.0)
   * phonetic[昜]: [80.1, 14.0, 191.9, 185.8] 中心 (136.0, 99.9)
   * ========================================================================== */
  P.registerChar('場', {
    meta: {
      grade: 2,
      group: 'life',
      kind: 'phono',
      stage1Label: '小篆',
      officialMemo: '平らな土地（土）の意味と、祭壇の上から日が光を放つ「昜」の音を合わせた字'
    },
    phonoParts: function () {
      /* 左（意符 semantic）：盛り上げた土塊「土」 */
      var semB = createBuilder('ba_s_');
      semB.addShapes(R.buildWithBox(
        R.earthMoundRig,
        'ba_er_',
        [8.5, 40.5, 81.5, 163.5],
        {},
        { keepAspect: false, maxStretch: 1.9, zRange: [0.14, 0.46] }
      ));

      /* 右（音符 phonetic）：祭壇台の上から太陽「日」が光を放ち下へ光線が降り注ぐ「昜」 */
      var phoB = createBuilder('ba_p_');

      /* 太陽の柔らかな輝きオーラ（glow） */
      phoB.addPolygon({
        id: 'sun_aura',
        z: 0.50,
        points: circlePolygon(136.0, 46.0, 36.0, 28),
        fill: PAL.goldHi,
        fill2: PAL.flameGlow,
        opacity: 0.24,
        stroke: null,
        strokeWidth: 0,
        material: 'gold',
        inflate: 0.14,
        maxRadius: 18,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 上部：力強く輝く太陽「日」 (x≈104..168, y≈15..78) */
      phoB.addPolygon({
        id: 'sun_outer',
        z: 0.58,
        points: organicBlob({
          cx: 136.0,
          cy: 46.5,
          rx: 31.0,
          ry: 31.0,
          points: 34,
          seed: 212,
          harmonics: [{ freq: 6, amp: 0.025, phase: 0.3 }]
        }),
        fill: PAL.sunCoral,
        fill2: PAL.sunCoral2,
        stroke: PAL.ink,
        strokeWidth: 2.3,
        material: 'flame',
        inflate: 0.70,
        maxRadius: 18,
        textureAngle: 0,
        inkRole: 'main'
      });
      phoB.addPolygon({
        id: 'sun_inner',
        z: 0.62,
        points: circlePolygon(136.0, 46.5, 21.5, 26),
        fill: PAL.gold,
        fill2: PAL.sunPeach2,
        stroke: null,
        strokeWidth: 0,
        material: 'gold',
        inflate: 0.52,
        maxRadius: 12,
        textureAngle: 0,
        inkRole: 'detail'
      });
      /* 日の中心横印（古代太陽の象徴核） */
      var sunMark = ribbonFromSpine([
        [124.0, 46.5, 3.4],
        [136.0, 46.5, 4.0],
        [148.0, 46.5, 3.4]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'sun_mark',
        z: 0.66,
        points: sunMark.points,
        spine: sunMark.spine,
        fill: PAL.goldCore,
        fill2: PAL.goldHi,
        stroke: PAL.inkSoft,
        strokeWidth: 1.2,
        material: 'gold',
        inflate: 0.42,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 中段：太陽を受ける石の祭壇天板「一」 (x≈84..188, y≈84..99) */
      phoB.addPolygon({
        id: 'altar_slab',
        z: 0.72,
        points: roundedRectPolygon(84.0, 84.0, 104.0, 14.5, 5.0, 28),
        fill: EXTRA.stoneWarm,
        fill2: EXTRA.stoneWarm2,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'wood',
        inflate: 0.50,
        maxRadius: 10,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 下段：祭壇の下へ弓なりに降り注ぐ太陽光の帯と3筋の光線「勿」 (x≈82..190, y≈96..185) */
      var rayArch = ribbonFromSpine([
        [106.0, 102.0, 6.2],
        [146.0, 106.0, 7.0],
        [182.0, 118.0, 7.4],
        [183.0, 152.0, 6.8],
        [168.0, 179.0, 4.8]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 4.0 });
      phoB.addPolygon({
        id: 'light_arc_frame',
        z: 0.76,
        points: rayArch.points,
        spine: rayArch.spine,
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'gold',
        inflate: 0.54,
        maxRadius: 11,
        textureAngle: 1.2,
        inkRole: 'main'
      });

      /* 左下へ斜めに降り注ぐ3本の黄金光線 */
      var rays = [
        { id: 'sunray_1', pts: [[116.0, 104.0, 5.2], [100.0, 128.0, 4.2], [85.0, 150.0, 2.2]], z: 0.80 },
        { id: 'sunray_2', pts: [[142.0, 108.0, 5.6], [122.0, 140.0, 4.6], [102.0, 174.0, 2.4]], z: 0.84 },
        { id: 'sunray_3', pts: [[166.0, 116.0, 5.8], [148.0, 150.0, 4.8], [130.0, 182.0, 2.4]], z: 0.88 }
      ];
      for (var ri = 0; ri < rays.length; ri++) {
        var rr = ribbonFromSpine(rays[ri].pts, { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 3.4 });
        phoB.addPolygon({
          id: rays[ri].id,
          z: rays[ri].z,
          points: rr.points,
          spine: rr.spine,
          fill: PAL.goldHi,
          fill2: PAL.flameMid,
          stroke: PAL.ink,
          strokeWidth: 1.8,
          material: 'gold',
          inflate: 0.50,
          maxRadius: 9,
          textureAngle: 2.15,
          inkRole: 'main'
        });
      }

      /* 祭壇の縁ハイライト */
      phoB.addPolyline({
        id: 'altar_hi',
        z: 0.92,
        points: [[90.0, 88.0], [182.0, 88.0]],
        taper: [0.6, 0.6],
        stroke: EXTRA.stoneHi,
        strokeWidth: 1.35,
        opacity: 0.80,
        material: 'wood',
        carve: 0.25,
        inkRole: 'detail'
      });

      return [
        { role: 'semantic', part: '土', scene: semB.shapes },
        { role: 'phonetic', part: '昜', scene: phoB.shapes }
      ];
    }
  });

  /* ==========================================================================
   * 13. 広（形声 2 部品・旧字「廣」：广[semantic] ＋ 黄[phonetic]）
   * Stage 1 全体: [53.2, 24.0, 149.2, 171.5]
   * semantic[广]: [53.2, 24.0, 142.0, 171.5] 中心 (97.6, 97.8)
   * phonetic[黄]: [71.1, 45.7, 149.2, 168.9] 中心 (110.2, 107.3)
   * ========================================================================== */
  P.registerChar('広', {
    meta: {
      grade: 2,
      group: 'life',
      kind: 'phono',
      stage1Label: '小篆',
      officialMemo: '大きな屋根の建物（广）の意味と、腰に佩玉をつけた人（黄）の音を合わせた字'
    },
    phonoParts: function () {
      /* 外枠上〜左（意符 semantic）：大きな片屋根建物「广」 */
      var semB = createBuilder('hir_s_');
      semB.addShapes(R.buildWithBox(
        R.cliffRoofMadareRig,
        'hir_md_',
        [53.4, 24.2, 142.0, 171.2],
        {},
        { keepAspect: false, maxStretch: 1.7, zRange: [0.12, 0.44] }
      ));

      /* 内側右下（音符 phonetic）：正面に立ち腰に丸い佩玉（玉飾り）をつけた人「黄」 */
      var phoB = createBuilder('hir_p_');
      var cx = 110.2;

      /* 両脚（正面にしっかり立つ2脚 y≈134..168） */
      var legL = ribbonFromSpine([
        [cx - 10.0, 132.0, 5.6],
        [cx - 14.0, 150.0, 5.0],
        [cx - 19.0, 166.0, 4.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'huang_leg_l',
        z: 0.52,
        points: legL.points,
        spine: legL.spine,
        fill: PAL.cloth,
        fill2: PAL.cloth2,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'cloth',
        inflate: 0.50,
        maxRadius: 8,
        textureAngle: 1.75,
        inkRole: 'main'
      });

      var legR = ribbonFromSpine([
        [cx + 10.0, 132.0, 5.6],
        [cx + 14.0, 150.0, 5.0],
        [cx + 19.0, 166.0, 4.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'huang_leg_r',
        z: 0.54,
        points: legR.points,
        spine: legR.spine,
        fill: PAL.cloth,
        fill2: PAL.cloth2,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'cloth',
        inflate: 0.50,
        maxRadius: 8,
        textureAngle: 1.38,
        inkRole: 'main'
      });

      /* 左右に広げた両腕（x≈73..147） */
      var armL = ribbonFromSpine([
        [cx - 10.0, 82.0, 5.0],
        [cx - 24.0, 80.0, 4.4],
        [cx - 36.0, 76.0, 3.6]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'huang_arm_l',
        z: 0.58,
        points: armL.points,
        spine: armL.spine,
        fill: PAL.clothWarm,
        fill2: PAL.clothWarm2,
        stroke: PAL.ink,
        strokeWidth: 1.85,
        material: 'cloth',
        inflate: 0.48,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'main'
      });

      var armR = ribbonFromSpine([
        [cx + 10.0, 82.0, 5.0],
        [cx + 24.0, 80.0, 4.4],
        [cx + 36.0, 76.0, 3.6]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'huang_arm_r',
        z: 0.60,
        points: armR.points,
        spine: armR.spine,
        fill: PAL.clothWarm,
        fill2: PAL.clothWarm2,
        stroke: PAL.ink,
        strokeWidth: 1.85,
        material: 'cloth',
        inflate: 0.48,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 胴体（上衣） */
      phoB.addPolygon({
        id: 'huang_torso',
        z: 0.64,
        points: roundedRectPolygon(cx - 15.0, 74.0, 30.0, 62.0, 9.0, 26),
        fill: PAL.clothWarm,
        fill2: PAL.clothWarm2,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'cloth',
        inflate: 0.58,
        maxRadius: 12,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 頭部と古代の冠（y≈46..74、キャラ顔なし） */
      phoB.addPolygon({
        id: 'huang_head',
        z: 0.70,
        points: ellipsePolygon(cx, 62.0, 11.0, 11.5, 0, 22),
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 1.85,
        material: 'skin',
        inflate: 0.60,
        maxRadius: 9,
        textureAngle: 0,
        inkRole: 'main'
      });
      phoB.addPolygon({
        id: 'huang_crown',
        z: 0.74,
        points: sampleClosedSpline([
          [cx - 12.0, 56.0],
          [cx - 8.0, 46.5],
          [cx + 8.0, 46.5],
          [cx + 12.0, 56.0]
        ], 4),
        fill: PAL.hair,
        fill2: PAL.hair2,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'hair',
        inflate: 0.46,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 腰につけた丸い黄金・翡翠の佩玉（玉飾り・璧） */
      phoB.addPolygon({
        id: 'waist_jade_ring',
        z: 0.80,
        points: circlePolygon(cx, 110.0, 18.5, 28),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'gold',
        inflate: 0.66,
        maxRadius: 13,
        textureAngle: 0,
        inkRole: 'main'
      });
      phoB.addPolygon({
        id: 'waist_jade_hole',
        z: 0.85,
        points: circlePolygon(cx, 110.0, 6.2, 20),
        fill: PAL.clothWarm2,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 1.4,
        material: 'cloth',
        inflate: 0.22,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 佩玉の十字彫り模様と艶ハイライト */
      phoB.addPolyline({
        id: 'jade_cross_h',
        z: 0.90,
        points: [[cx - 15.0, 110.0], [cx - 7.5, 110.0]],
        taper: [0.7, 0.7],
        stroke: PAL.goldHi,
        strokeWidth: 1.25,
        opacity: 0.84,
        material: 'gold',
        carve: 0.28,
        inkRole: 'detail'
      });
      phoB.addPolyline({
        id: 'jade_cross_r',
        z: 0.91,
        points: [[cx + 7.5, 110.0], [cx + 15.0, 110.0]],
        taper: [0.7, 0.7],
        stroke: PAL.goldHi,
        strokeWidth: 1.25,
        opacity: 0.84,
        material: 'gold',
        carve: 0.28,
        inkRole: 'detail'
      });

      return [
        { role: 'semantic', part: '广', scene: semB.shapes },
        { role: 'phonetic', part: '黄', scene: phoB.shapes }
      ];
    }
  });

  /* ==========================================================================
   * 14. 間（会意・本字「閒」：両開きの門「門」のすき間から覗く三日月「月」）
   * Stage 1 BBox: [55.4, 24.1, 144.6, 175.9] (89.2×151.8) 中心 (100.0, 100.0)
   * ========================================================================== */
  P.registerChar('間', {
    meta: {
      grade: 2,
      group: 'life',
      kind: 'compound',
      stage1Label: '小篆',
      officialMemo: '閉ざされた門（門）のすき間から月明かり（月）が差し込むようすを表した字'
    },
    build: function () {
      var b = createBuilder('aida_');

      /* 門のすき間から溢れる静かな月光オーラ（glow） */
      b.addPolygon({
        id: 'moonlight_spill',
        z: 0.06,
        points: ellipsePolygon(100.0, 106.0, 34.0, 48.0, 0, 26),
        fill: PAL.moonLight,
        fill2: PAL.skyLight,
        opacity: 0.26,
        stroke: null,
        strokeWidth: 0,
        material: 'gold',
        inflate: 0.14,
        maxRadius: 18,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 左右両開きの門「門」 */
      b.addShapes(R.buildWithBox(
        R.gateDoubleRig,
        'aida_g_',
        [55.6, 24.4, 144.4, 175.6],
        {},
        { keepAspect: false, maxStretch: 1.7, zRange: [0.16, 0.62] }
      ));

      /* すき間中央の夜空の奥行き帯 */
      b.addPolygon({
        id: 'night_slit',
        z: 0.66,
        points: roundedRectPolygon(89.0, 56.0, 22.0, 96.0, 6.0, 24),
        fill: PAL.clothDark,
        fill2: PAL.inkDeep,
        opacity: 0.84,
        stroke: PAL.ink,
        strokeWidth: 1.4,
        material: 'cloth',
        inflate: 0.20,
        maxRadius: 8,
        textureAngle: 1.57,
        inkRole: 'detail'
      });

      /* すき間の中央に静かに輝く三日月「月」（太陽ではない） */
      b.addShapes(R.buildWithBox(
        R.crescentMoonRig,
        'aida_mn_',
        [79.0, 74.0, 121.0, 140.0],
        {},
        { keepAspect: true, zRange: [0.74, 0.96] }
      ));

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 15. 台（会意・本字「臺」：飾り屋根の高楼＋高く築いた土台・基壇）
   * Stage 1 BBox: [38.6, 21.4, 155.9, 177.7] (117.3×156.3) 中心 (97.3, 99.6)
   * ========================================================================== */
  P.registerChar('台', {
    meta: {
      grade: 2,
      group: 'life',
      kind: 'compound',
      stage1Label: '小篆',
      officialMemo: '高く積み上げた土台の上に屋根と高楼を築いた物見台（臺）の形'
    },
    build: function () {
      var b = createBuilder('dai_');
      var cx = 97.3;

      /* 基壇下の接地影（glow） */
      b.addPolygon({
        id: 'terrace_glow',
        z: 0.04,
        points: ellipsePolygon(cx, 176.0, 56.0, 6.0, 0, 26),
        fill: PAL.earthShadow,
        fill2: PAL.woodDark,
        opacity: 0.22,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.14,
        maxRadius: 12,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 下段：高く堅固に築かれた2段の石・版築土台基壇（y≈122..177, x≈39..156） */
      var plinthBot = sampleClosedSpline([
        [46.0, 146.0],
        [148.5, 146.0],
        [155.5, 175.0],
        [39.0, 175.0]
      ], 4);
      b.addPolygon({
        id: 'terrace_base_low',
        z: 0.20,
        points: plinthBot,
        fill: EXTRA.stoneWarm2,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 2.3,
        material: 'wood',
        inflate: 0.52,
        maxRadius: 14,
        textureAngle: 0,
        inkRole: 'main'
      });

      var plinthTop = sampleClosedSpline([
        [56.0, 118.0],
        [138.5, 118.0],
        [146.5, 148.0],
        [48.0, 148.0]
      ], 4);
      b.addPolygon({
        id: 'terrace_base_mid',
        z: 0.28,
        points: plinthTop,
        fill: PAL.earthLight,
        fill2: PAL.earthMid,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'wood',
        inflate: 0.52,
        maxRadius: 14,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 基壇中央の石段・入口（下部の「至」の柱筋に対応） */
      b.addPolygon({
        id: 'terrace_stairs',
        z: 0.34,
        points: roundedRectPolygon(cx - 14.0, 124.0, 28.0, 50.0, 3.0, 22),
        fill: EXTRA.stoneWarm,
        fill2: PAL.stoneMid,
        stroke: PAL.ink,
        strokeWidth: 1.7,
        material: 'wood',
        inflate: 0.38,
        maxRadius: 8,
        textureAngle: 1.57,
        inkRole: 'detail'
      });

      /* 中段：物見高楼の柱廊・展望室（y≈74..120） */
      b.addPolygon({
        id: 'watch_hall',
        z: 0.44,
        points: roundedRectPolygon(62.0, 74.0, 70.5, 45.0, 5.0, 26),
        fill: PAL.woodLight,
        fill2: PAL.woodMid,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'wood',
        inflate: 0.54,
        maxRadius: 13,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 高楼の物見窓（中央の「口」形） */
      b.addPolygon({
        id: 'watch_window',
        z: 0.52,
        points: roundedRectPolygon(cx - 16.5, 84.0, 33.0, 24.0, 4.0, 22),
        fill: PAL.earthDark,
        fill2: PAL.inkDeep,
        stroke: PAL.ink,
        strokeWidth: 1.8,
        material: 'wood',
        inflate: 0.22,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 大きく張り出した高楼のひさし（冖） */
      var eaveWide = sampleClosedSpline([
        [cx, 54.0],
        [152.0, 74.0],
        [146.0, 84.0],
        [cx, 78.0],
        [48.5, 84.0],
        [42.5, 74.0]
      ], 5);
      b.addPolygon({
        id: 'watch_eave',
        z: 0.64,
        points: eaveWide,
        fill: EXTRA.roofClay,
        fill2: EXTRA.roofClay2,
        stroke: PAL.ink,
        strokeWidth: 2.3,
        material: 'wood',
        inflate: 0.58,
        maxRadius: 14,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 上段の飾り屋根・望楼の頂上楼蓋（吉の上冠） */
      var upperRoof = sampleClosedSpline([
        [cx, 28.0],
        [128.0, 46.0],
        [122.0, 56.0],
        [cx, 53.0],
        [72.5, 56.0],
        [66.5, 46.0]
      ], 4);
      b.addPolygon({
        id: 'upper_roof',
        z: 0.72,
        points: upperRoof,
        fill: EXTRA.roofClay,
        fill2: EXTRA.roofClay2,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'wood',
        inflate: 0.54,
        maxRadius: 12,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 頂部の黄金宝珠・棟飾り */
      var spire = ribbonFromSpine([
        [cx, 21.6, 3.6],
        [cx, 33.0, 4.8]
      ], { samplesPerSeg: 3, capStart: 'pointed', capEnd: 'round', tipStartLen: 2.4 });
      b.addPolygon({
        id: 'roof_spire',
        z: 0.78,
        points: spire.points,
        spine: spire.spine,
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.7,
        material: 'gold',
        inflate: 0.48,
        maxRadius: 6,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 石段の段線と屋根光沢 */
      var stepsY = [136.0, 148.0, 160.0];
      for (var si = 0; si < stepsY.length; si++) {
        b.addPolyline({
          id: 'stair_step_' + si,
          z: 0.84 + si * 0.01,
          points: [[cx - 11.0, stepsY[si]], [cx + 11.0, stepsY[si]]],
          taper: [0.8, 0.8],
          stroke: PAL.stoneDark,
          strokeWidth: 1.25,
          opacity: 0.78,
          material: 'wood',
          carve: -0.30,
          inkRole: 'detail'
        });
      }
      b.addPolyline({
        id: 'eave_hi',
        z: 0.90,
        points: sampleOpenSpline([[50.0, 74.0], [cx, 60.0], [144.0, 74.0]], 4),
        taper: [0.5, 0.5],
        stroke: EXTRA.roofClayHi,
        strokeWidth: 1.4,
        opacity: 0.78,
        material: 'wood',
        carve: 0.25,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 16. 弓（象形・甲骨文原典：極スリム縦長に力強くしなる木・竹弓）
   * Stage 1 BBox: [75.8, 24.4, 124.2, 175.6] (48.4×151.2) ※ w<=80 && h>=110 必須
   * ========================================================================== */
  P.registerChar('弓', {
    meta: {
      grade: 2,
      group: 'life',
      kind: 'picto',
      stage1Label: '甲骨文',
      officialMemo: '弦を張って力強くしなる縦向きの弓の形'
    },
    build: function () {
      var b = createBuilder('yum_');

      /* 共通弓リグをスリム縦長 BBox へフィット */
      b.addShapes(R.buildWithBox(
        R.bowRig,
        'yum_b_',
        [75.8, 24.6, 124.2, 175.4],
        {},
        { keepAspect: true, zRange: [0.16, 0.76] }
      ));

      /* 握り革の巻き筋・上下の藤巻き装飾（造形密度と工芸感を向上） */
      var wrapYs = [93.0, 100.0, 107.0];
      for (var wi = 0; wi < wrapYs.length; wi++) {
        b.addPolyline({
          id: 'grip_wrap_' + wi,
          z: 0.80 + wi * 0.02,
          points: [[91.0, wrapYs[wi]], [105.0, wrapYs[wi] - 1.5]],
          taper: [0.8, 0.8],
          stroke: PAL.goldHi,
          strokeWidth: 1.15,
          opacity: 0.82,
          material: 'cloth',
          carve: 0.22,
          inkRole: 'detail'
        });
      }
      b.addPolyline({
        id: 'string_hi',
        z: 0.88,
        points: [[77.5, 34.0], [75.5, 100.0], [77.5, 166.0]],
        taper: [0.5, 0.5],
        stroke: PAL.clothTrim,
        strokeWidth: 0.9,
        opacity: 0.65,
        material: 'cloth',
        carve: 0.18,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 17. 矢（象形・甲骨文原典：真上を向く鋭い矢じり・縦の矢竹軸・下端左右の矢羽根）
   * Stage 1 BBox: [74.0, 24.4, 126.0, 175.6] (52.0×151.2) ※ w<=80 && h>=110 必須
   * ========================================================================== */
  P.registerChar('矢', {
    meta: {
      grade: 2,
      group: 'life',
      kind: 'picto',
      stage1Label: '甲骨文',
      officialMemo: '鋭い矢じりとまっすぐな軸、下端に矢羽根を備えた矢の形'
    },
    build: function () {
      var b = createBuilder('ya_');

      /* 下端左右の矢羽根（左羽・右羽） */
      var fletchL = sampleClosedSpline([
        [97.5, 134.0],
        [78.0, 146.0],
        [75.5, 173.0],
        [97.0, 163.0]
      ], 4);
      b.addPolygon({
        id: 'fletch_left',
        z: 0.22,
        points: fletchL,
        fill: PAL.featherCream,
        fill2: PAL.clothTrim2,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'feather',
        inflate: 0.44,
        maxRadius: 8,
        textureAngle: 1.85,
        inkRole: 'main'
      });

      var fletchR = sampleClosedSpline([
        [102.5, 134.0],
        [122.0, 146.0],
        [124.5, 173.0],
        [103.0, 163.0]
      ], 4);
      b.addPolygon({
        id: 'fletch_right',
        z: 0.24,
        points: fletchR,
        fill: PAL.featherCream,
        fill2: PAL.clothTrim2,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'feather',
        inflate: 0.44,
        maxRadius: 8,
        textureAngle: 1.29,
        inkRole: 'main'
      });

      /* まっすぐな縦の矢竹軸 */
      var shaft = ribbonFromSpine([
        [100.0, 56.0, 4.2],
        [100.0, 114.0, 4.4],
        [100.0, 171.0, 3.8]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'arrow_shaft',
        z: 0.40,
        points: shaft.points,
        spine: shaft.spine,
        fill: PAL.bambooLight,
        fill2: PAL.bambooDark,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'wood',
        inflate: 0.54,
        maxRadius: 8,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 矢じり付け根と羽根付け根の紅糸巻き（筈巻） */
      b.addPolygon({
        id: 'binding_top',
        z: 0.52,
        points: roundedRectPolygon(93.8, 60.0, 12.4, 11.0, 3.0, 18),
        fill: PAL.clothWarm,
        fill2: PAL.clothWarm2,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'cloth',
        inflate: 0.42,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'binding_bot',
        z: 0.54,
        points: roundedRectPolygon(94.2, 130.0, 11.6, 10.0, 3.0, 18),
        fill: PAL.clothWarm,
        fill2: PAL.clothWarm2,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'cloth',
        inflate: 0.42,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 真上を向く鋭い青銅の三角矢じり（逆刺付き） */
      var headPts = sampleClosedSpline([
        [100.0, 24.5],
        [113.0, 44.0],
        [124.5, 65.5],
        [107.0, 60.0],
        [100.0, 64.0],
        [93.0, 60.0],
        [75.5, 65.5],
        [87.0, 44.0]
      ], 4);
      b.addPolygon({
        id: 'arrowhead',
        z: 0.66,
        points: headPts,
        fill: PAL.silver,
        fill2: EXTRA.bronzeMid,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'gold',
        inflate: 0.60,
        maxRadius: 11,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 矢じり中央稜線・光沢と矢羽根の羽軸筋 */
      b.addPolyline({
        id: 'head_ridge',
        z: 0.76,
        points: [[100.0, 28.0], [100.0, 61.0]],
        taper: [0.35, 0.85],
        stroke: PAL.white,
        strokeWidth: 1.45,
        opacity: 0.88,
        material: 'gold',
        carve: 0.30,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'fletch_barb_l',
        z: 0.82,
        points: [[95.0, 146.0], [80.0, 155.0]],
        taper: [0.8, 0.3],
        stroke: PAL.earthMid,
        strokeWidth: 1.1,
        opacity: 0.70,
        material: 'feather',
        carve: -0.25,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'fletch_barb_r',
        z: 0.84,
        points: [[105.0, 146.0], [120.0, 155.0]],
        taper: [0.8, 0.3],
        stroke: PAL.earthMid,
        strokeWidth: 1.1,
        opacity: 0.70,
        material: 'feather',
        carve: -0.25,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'shaft_node',
        z: 0.86,
        points: [[95.5, 98.0], [104.5, 98.0]],
        taper: [0.85, 0.85],
        stroke: PAL.bambooDark,
        strokeWidth: 1.4,
        opacity: 0.84,
        material: 'wood',
        carve: -0.30,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 18. 刀（象形・甲骨文原典：極細縦長の古代片刃青銅小刀）
   * Stage 1 BBox: [83.2, 18.8, 116.9, 181.2] (33.7×162.4) ※ w<=72 && h>=115 必須
   * ========================================================================== */
  P.registerChar('刀', {
    meta: {
      grade: 2,
      group: 'life',
      kind: 'picto',
      stage1Label: '甲骨文',
      officialMemo: '柄と反りのある片刃を備えた古代の小刀の形'
    },
    build: function () {
      var b = createBuilder('kat_');

      /* 上端の環頭（青銅小刀の丸環・内孔付き） */
      b.addPolygon({
        id: 'ring_pommel',
        z: 0.24,
        points: ellipsePolygon(101.5, 25.5, 7.6, 6.6, 0, 22),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'gold',
        inflate: 0.48,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'ring_pommel_hole',
        z: 0.28,
        points: circlePolygon(101.5, 25.5, 2.8, 16),
        fill: PAL.paper,
        fill2: PAL.earthLight,
        stroke: PAL.ink,
        strokeWidth: 1.2,
        material: 'wood',
        inflate: 0.16,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 細身の木・革巻き柄（茎） */
      var hilt = ribbonFromSpine([
        [102.0, 31.0, 5.2],
        [103.5, 48.0, 5.4],
        [104.0, 66.0, 5.8]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'knife_hilt',
        z: 0.36,
        points: hilt.points,
        spine: hilt.spine,
        fill: PAL.woodMid,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'wood',
        inflate: 0.52,
        maxRadius: 7,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 小さな青銅の鍔金具 */
      b.addPolygon({
        id: 'knife_collar',
        z: 0.50,
        points: roundedRectPolygon(91.5, 62.5, 23.0, 8.2, 3.2, 20),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.7,
        material: 'gold',
        inflate: 0.46,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 極細縦長の片刃刀身（右が厚い棟、下半分で左側に鋭い刃が緩やかに張り出す） */
      var bladePts = sampleClosedSpline([
        [96.0, 69.0],
        [111.5, 69.0],
        [115.5, 114.0],
        [111.0, 152.0],
        [95.0, 180.5],
        [84.5, 154.0],
        [86.5, 116.0],
        [93.0, 86.0]
      ], 5);
      b.addPolygon({
        id: 'knife_blade',
        z: 0.44,
        points: bladePts,
        spine: [
          [103.5, 74.0, 6.8],
          [102.0, 122.0, 10.0],
          [96.5, 168.0, 3.8]
        ],
        fill: PAL.silver,
        fill2: PAL.stoneMid,
        stroke: PAL.ink,
        strokeWidth: 2.15,
        material: 'gold',
        inflate: 0.54,
        maxRadius: 10,
        textureAngle: 1.54,
        inkRole: 'main'
      });

      /* 刃側の研ぎ面（ベベル帯） */
      var bevelPts = sampleClosedSpline([
        [95.0, 86.0],
        [100.5, 86.0],
        [97.5, 134.0],
        [95.5, 174.0],
        [86.5, 152.0],
        [88.0, 118.0]
      ], 4);
      b.addPolygon({
        id: 'blade_bevel',
        z: 0.56,
        points: bevelPts,
        fill: EXTRA.stoneHi,
        fill2: PAL.silver,
        opacity: 0.80,
        stroke: null,
        strokeWidth: 0,
        material: 'gold',
        inflate: 0.28,
        maxRadius: 6,
        textureAngle: 1.57,
        inkRole: 'detail'
      });

      /* 鎬（しのぎ）筋・刃先光沢・柄巻き筋 */
      b.addPolyline({
        id: 'blade_spine_line',
        z: 0.66,
        points: sampleOpenSpline([[106.0, 74.0], [108.0, 116.0], [101.0, 160.0]], 4),
        taper: [0.85, 0.3],
        stroke: PAL.stoneDark,
        strokeWidth: 1.25,
        opacity: 0.72,
        material: 'gold',
        carve: -0.30,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'blade_edge_hi',
        z: 0.72,
        points: sampleOpenSpline([[92.0, 96.0], [88.5, 130.0], [92.5, 170.0]], 4),
        taper: [0.75, 0.25],
        stroke: PAL.white,
        strokeWidth: 1.35,
        opacity: 0.90,
        material: 'gold',
        carve: 0.32,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'hilt_cord',
        z: 0.76,
        points: [[98.0, 42.0], [108.5, 45.0], [98.5, 52.0], [109.0, 55.0]],
        taper: [0.7, 0.7],
        stroke: PAL.clothWarm,
        strokeWidth: 1.3,
        opacity: 0.86,
        material: 'cloth',
        carve: 0.20,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 19. 工（象形・甲骨文原典：上下2本の重厚な定規梁＋中央の支柱からなる大工道具）
   * Stage 1 BBox: [29.4, 24.4, 170.7, 175.4] (141.3×151.0) 中心 (100.1, 99.9)
   * ========================================================================== */
  P.registerChar('工', {
    meta: {
      grade: 2,
      group: 'life',
      kind: 'picto',
      stage1Label: '甲骨文',
      officialMemo: '平らな面を測り整える古代の大工の定規・工作具の形'
    },
    build: function () {
      var b = createBuilder('kou_');

      /* 接地影（glow） */
      b.addPolygon({
        id: 'tool_shadow',
        z: 0.04,
        points: ellipsePolygon(100.0, 175.0, 68.0, 5.5, 0, 26),
        fill: PAL.earthShadow,
        fill2: PAL.woodDark,
        opacity: 0.22,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.14,
        maxRadius: 12,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 中央を垂直に貫く太い支柱（柄柱） */
      b.addPolygon({
        id: 'center_post',
        z: 0.26,
        points: roundedRectPolygon(86.0, 42.0, 28.0, 116.0, 6.0, 28),
        fill: PAL.woodMid,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.4,
        material: 'wood',
        inflate: 0.60,
        maxRadius: 13,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 上段の水平定規梁（幅広・重厚な木と青銅の横枠） */
      b.addPolygon({
        id: 'top_beam',
        z: 0.44,
        points: roundedRectPolygon(30.0, 25.0, 140.0, 26.0, 6.5, 32),
        fill: PAL.woodLight,
        fill2: PAL.woodMid,
        stroke: PAL.ink,
        strokeWidth: 2.4,
        material: 'wood',
        inflate: 0.56,
        maxRadius: 13,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 下段の水平基準台梁（刃・基準面付き） */
      b.addPolygon({
        id: 'bot_beam',
        z: 0.46,
        points: roundedRectPolygon(30.0, 149.0, 140.0, 26.0, 6.5, 32),
        fill: PAL.woodLight,
        fill2: PAL.woodMid,
        stroke: PAL.ink,
        strokeWidth: 2.4,
        material: 'wood',
        inflate: 0.56,
        maxRadius: 13,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 中央支柱の青銅締め金帯（ほぞ留め金具） */
      b.addPolygon({
        id: 'bronze_band_top',
        z: 0.58,
        points: roundedRectPolygon(82.0, 48.0, 36.0, 12.0, 3.5, 22),
        fill: EXTRA.bronzeLight,
        fill2: EXTRA.bronzeDark,
        stroke: PAL.ink,
        strokeWidth: 1.75,
        material: 'gold',
        inflate: 0.46,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'bronze_band_bot',
        z: 0.60,
        points: roundedRectPolygon(82.0, 140.0, 36.0, 12.0, 3.5, 22),
        fill: EXTRA.bronzeLight,
        fill2: EXTRA.bronzeDark,
        stroke: PAL.ink,
        strokeWidth: 1.75,
        material: 'gold',
        inflate: 0.46,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 上下梁の青銅端金具（左右4箇所の補強キャップ） */
      var caps = [
        { id: 'cap_tl', x: 30.0, y: 25.0 },
        { id: 'cap_tr', x: 156.0, y: 25.0 },
        { id: 'cap_bl', x: 30.0, y: 149.0 },
        { id: 'cap_br', x: 156.0, y: 149.0 }
      ];
      for (var ci = 0; ci < caps.length; ci++) {
        b.addPolygon({
          id: caps[ci].id,
          z: 0.66 + ci * 0.01,
          points: roundedRectPolygon(caps[ci].x, caps[ci].y, 14.0, 26.0, 4.0, 18),
          fill: PAL.gold,
          fill2: PAL.gold2,
          stroke: PAL.ink,
          strokeWidth: 1.6,
          material: 'gold',
          inflate: 0.42,
          maxRadius: 6,
          textureAngle: 1.57,
          inkRole: 'detail'
        });
      }

      /* 定規の目盛り刻み・木目ハイライト */
      var ticksX = [56.0, 74.0, 100.0, 126.0, 144.0];
      for (var ti = 0; ti < ticksX.length; ti++) {
        b.addPolyline({
          id: 'ruler_tick_' + ti,
          z: 0.78 + ti * 0.01,
          points: [[ticksX[ti], 26.5], [ticksX[ti], ti === 2 ? 38.0 : 34.0]],
          taper: [0.85, 0.6],
          stroke: PAL.woodDark,
          strokeWidth: 1.35,
          opacity: 0.82,
          material: 'wood',
          carve: -0.35,
          inkRole: 'detail'
        });
      }
      b.addPolyline({
        id: 'beam_hi_top',
        z: 0.88,
        points: [[48.0, 30.5], [152.0, 30.5]],
        taper: [0.6, 0.6],
        stroke: PAL.woodHi,
        strokeWidth: 1.4,
        opacity: 0.76,
        material: 'wood',
        carve: 0.25,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'beam_hi_bot',
        z: 0.90,
        points: [[48.0, 154.5], [152.0, 154.5]],
        taper: [0.6, 0.6],
        stroke: PAL.woodHi,
        strokeWidth: 1.4,
        opacity: 0.76,
        material: 'wood',
        carve: 0.25,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 20. 船（形声 2 部品：舟[semantic] ＋ 㕣[phonetic]）
   * Stage 1 全体: [24.4, 25.1, 175.6, 174.9]
   * semantic[舟]: [24.4, 25.1, 73.5, 143.1]  中心 (49.0, 84.1)
   * phonetic[㕣]: [83.7, 38.0, 175.6, 174.9] 中心 (129.7, 106.5)
   * ========================================================================== */
  P.registerChar('船', {
    meta: {
      grade: 2,
      group: 'life',
      kind: 'phono',
      stage1Label: '小篆',
      officialMemo: '木の小舟（舟）の意味と、山あいのくぼ地と水たまり（㕣）の音を合わせた字'
    },
    phonoParts: function () {
      /* 左（意符 semantic）：反り上がる木造小舟「舟」 */
      var semB = createBuilder('fun_s_');
      semB.addShapes(R.buildWithBox(
        R.boatRig,
        'fun_bt_',
        [24.6, 25.2, 73.4, 143.0],
        {},
        { keepAspect: true, zRange: [0.16, 0.48] }
      ));

      /* 右（音符 phonetic）：左右に開く山あいの斜面「八」＋下の水たまり・くぼ地「口」 */
      var phoB = createBuilder('fun_p_');

      /* 上部：左右へ開く山あいの斜面「八」 (x≈84..175, y≈38..104) */
      var slopeL = sampleClosedSpline([
        [118.0, 40.0],
        [123.0, 56.0],
        [104.0, 90.0],
        [85.0, 102.0],
        [88.0, 74.0],
        [104.0, 48.0]
      ], 4);
      phoB.addPolygon({
        id: 'valley_slope_l',
        z: 0.56,
        points: slopeL,
        fill: PAL.mountainLight,
        fill2: PAL.mountainDark,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'foliage',
        inflate: 0.58,
        maxRadius: 13,
        textureAngle: 2.2,
        inkRole: 'main'
      });

      var slopeR = sampleClosedSpline([
        [141.0, 40.0],
        [155.0, 48.0],
        [171.0, 74.0],
        [174.5, 102.0],
        [155.0, 90.0],
        [136.0, 56.0]
      ], 4);
      phoB.addPolygon({
        id: 'valley_slope_r',
        z: 0.58,
        points: slopeR,
        fill: PAL.mountainLight,
        fill2: PAL.mountainDark,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'foliage',
        inflate: 0.58,
        maxRadius: 13,
        textureAngle: 0.94,
        inkRole: 'main'
      });

      /* 谷間から水たまりへ流れ込む細い湧き水筋 */
      var trickle = ribbonFromSpine([
        [129.5, 58.0, 3.0],
        [128.0, 82.0, 4.0],
        [130.0, 110.0, 4.8]
      ], { samplesPerSeg: 4, capStart: 'pointed', capEnd: 'round', tipStartLen: 2.5 });
      phoB.addPolygon({
        id: 'valley_stream',
        z: 0.62,
        points: trickle.points,
        spine: trickle.spine,
        fill: PAL.waterLight,
        fill2: PAL.waterMid,
        stroke: PAL.inkSoft,
        strokeWidth: 1.35,
        material: 'cloth',
        inflate: 0.38,
        maxRadius: 6,
        textureAngle: 1.57,
        inkRole: 'detail'
      });

      /* 下部：岩・土手で囲まれた水たまり・くぼ地「口」 (x≈92..167, y≈106..174) */
      var basinRim = sampleClosedSpline([
        [94.0, 114.0],
        [129.5, 107.0],
        [165.0, 114.0],
        [161.0, 158.0],
        [129.5, 174.0],
        [98.0, 158.0]
      ], 5);
      phoB.addPolygon({
        id: 'marsh_basin_rim',
        z: 0.70,
        points: basinRim,
        fill: PAL.earthLight,
        fill2: PAL.earthMid,
        stroke: PAL.ink,
        strokeWidth: 2.3,
        material: 'wood',
        inflate: 0.56,
        maxRadius: 15,
        textureAngle: 0,
        inkRole: 'main'
      });

      var basinWater = sampleClosedSpline([
        [105.0, 122.0],
        [129.5, 118.0],
        [154.0, 122.0],
        [150.0, 150.0],
        [129.5, 160.0],
        [109.0, 150.0]
      ], 4);
      phoB.addPolygon({
        id: 'marsh_water',
        z: 0.78,
        points: basinWater,
        fill: PAL.waterMid,
        fill2: PAL.waterDeep,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'cloth',
        inflate: 0.34,
        maxRadius: 12,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 水面の波紋と山稜ハイライト */
      phoB.addPolyline({
        id: 'water_ripple_1',
        z: 0.86,
        points: sampleOpenSpline([[112.0, 134.0], [129.5, 138.0], [147.0, 134.0]], 4),
        taper: [0.55, 0.55],
        stroke: PAL.waterFoam,
        strokeWidth: 1.35,
        opacity: 0.84,
        material: 'cloth',
        carve: 0.25,
        inkRole: 'detail'
      });
      phoB.addPolyline({
        id: 'water_ripple_2',
        z: 0.88,
        points: sampleOpenSpline([[118.0, 147.0], [129.5, 150.0], [141.0, 147.0]], 3),
        taper: [0.5, 0.5],
        stroke: PAL.waterFoam,
        strokeWidth: 1.15,
        opacity: 0.76,
        material: 'cloth',
        carve: 0.22,
        inkRole: 'detail'
      });
      phoB.addPolyline({
        id: 'slope_hi_l',
        z: 0.90,
        points: sampleOpenSpline([[112.0, 48.0], [100.0, 68.0], [91.0, 88.0]], 3),
        taper: [0.6, 0.35],
        stroke: PAL.leafFresh,
        strokeWidth: 1.2,
        opacity: 0.65,
        material: 'foliage',
        carve: 0.22,
        inkRole: 'detail'
      });

      return [
        { role: 'semantic', part: '舟', scene: semB.shapes },
        { role: 'phonetic', part: '㕣', scene: phoB.shapes }
      ];
    }
  });

  /* ==========================================================================
   * 21. 紙（形声 2 部品：糸[semantic] ＋ 氏[phonetic]）
   * Stage 1 全体: [53.4, 23.6, 146.6, 176.3]
   * semantic[糸]: [53.4, 23.6, 96.1, 173.4]  中心 (74.8, 98.5)
   * phonetic[氏]: [96.7, 40.5, 146.6, 176.3] 中心 (121.7, 108.4)
   * ========================================================================== */
  P.registerChar('紙', {
    meta: {
      grade: 2,
      group: 'life',
      kind: 'phono',
      stage1Label: '小篆',
      officialMemo: '絹糸（糸）をすき固めた意味と、平たい刃具・へら（氏）の音を合わせた字'
    },
    phonoParts: function () {
      /* 左（意符 semantic）：より合わせた絹糸の束「糸」 */
      var semB = createBuilder('kam_s_');
      semB.addShapes(R.buildWithBox(
        R.silkSkeinRig,
        'kam_sl_',
        [53.6, 23.8, 96.0, 173.2],
        {},
        { keepAspect: false, maxStretch: 1.6, zRange: [0.14, 0.48] }
      ));

      /* 右（音符 phonetic）：斜めに傾いた平たい刃具（へら）・木の根「氏」 [96.7..146.6, 40.5..176.3] */
      var phoB = createBuilder('kam_p_');

      /* 上部から斜め左へ張るへらの肩峰（ノ） */
      var topShoulder = ribbonFromSpine([
        [142.0, 44.0, 5.2],
        [124.0, 53.0, 6.0],
        [106.0, 61.0, 5.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'shi_shoulder',
        z: 0.56,
        points: topShoulder.points,
        spine: topShoulder.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'wood',
        inflate: 0.52,
        maxRadius: 9,
        textureAngle: -0.42,
        inkRole: 'main'
      });

      /* 縦に下りて右斜め下へ反り返る平たい青銅へら刃・主幹（氏の本幹） */
      var bladeBody = sampleClosedSpline([
        [101.0, 58.0],
        [114.0, 56.0],
        [121.0, 102.0],
        [133.0, 142.0],
        [145.5, 172.0],
        [136.0, 175.5],
        [116.0, 152.0],
        [102.0, 114.0]
      ], 5);
      phoB.addPolygon({
        id: 'shi_blade_body',
        z: 0.64,
        points: bladeBody,
        spine: [
          [107.0, 64.0, 6.8],
          [112.0, 112.0, 8.6],
          [135.0, 162.0, 5.0]
        ],
        fill: PAL.silver,
        fill2: EXTRA.bronzeMid,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'gold',
        inflate: 0.56,
        maxRadius: 12,
        textureAngle: 1.35,
        inkRole: 'main'
      });

      /* 中段の横桟・柄支え（氏の横画） */
      var midBar = ribbonFromSpine([
        [104.0, 99.0, 4.6],
        [124.0, 96.0, 5.0],
        [142.0, 93.0, 4.2]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'shi_mid_bar',
        z: 0.72,
        points: midBar.points,
        spine: midBar.spine,
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.75,
        material: 'gold',
        inflate: 0.46,
        maxRadius: 7,
        textureAngle: -0.15,
        inkRole: 'main'
      });

      /* 下部左の短い受け台（平らな根・底支え） */
      var footBar = ribbonFromSpine([
        [98.5, 146.0, 4.6],
        [110.0, 145.0, 5.0],
        [120.0, 143.0, 4.2]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'shi_base_lip',
        z: 0.76,
        points: footBar.points,
        spine: footBar.spine,
        fill: PAL.woodMid,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 1.7,
        material: 'wood',
        inflate: 0.44,
        maxRadius: 6,
        textureAngle: -0.1,
        inkRole: 'main'
      });

      /* へら刃の光沢稜線と削り面筋 */
      phoB.addPolyline({
        id: 'shi_edge_hi',
        z: 0.84,
        points: sampleOpenSpline([[106.0, 66.0], [108.0, 110.0], [122.0, 148.0], [139.0, 170.0]], 4),
        taper: [0.75, 0.3],
        stroke: PAL.white,
        strokeWidth: 1.4,
        opacity: 0.86,
        material: 'gold',
        carve: 0.30,
        inkRole: 'detail'
      });
      phoB.addPolyline({
        id: 'shi_ridge',
        z: 0.88,
        points: sampleOpenSpline([[113.0, 74.0], [117.0, 110.0], [130.0, 146.0]], 4),
        taper: [0.7, 0.35],
        stroke: EXTRA.bronzeDark,
        strokeWidth: 1.15,
        opacity: 0.72,
        material: 'gold',
        carve: -0.28,
        inkRole: 'detail'
      });

      return [
        { role: 'semantic', part: '糸', scene: semB.shapes },
        { role: 'phonetic', part: '氏', scene: phoB.shapes }
      ];
    }
  });

  /* ==========================================================================
   * 22. 細（形声 2 部品：糸[semantic] ＋ 囟[phonetic]）
   * Stage 1 全体: [53.4, 25.0, 146.6, 175.0]
   * semantic[糸]: [53.4, 25.0, 92.8, 175.0]  中心 (73.1, 100.0)
   * phonetic[囟]: [96.3, 32.9, 146.6, 148.0] 中心 (121.5, 90.5)
   * ========================================================================== */
  P.registerChar('細', {
    meta: {
      grade: 2,
      group: 'life',
      kind: 'phono',
      stage1Label: '小篆',
      officialMemo: '細い絹糸（糸）の意味と、ひよめきの縫合線がある頭蓋骨（囟）の音を合わせた字'
    },
    phonoParts: function () {
      /* 左（意符 semantic）：絹糸の束「糸」 */
      var semB = createBuilder('hos_s_');
      semB.addShapes(R.buildWithBox(
        R.silkSkeinRig,
        'hos_sl_',
        [53.6, 25.2, 92.8, 174.8],
        {},
        { keepAspect: false, maxStretch: 1.7, zRange: [0.14, 0.48] }
      ));

      /* 右（音符 phonetic）：ひよめき（頭蓋骨の縫合線）がある丸い頭蓋「囟」（田んぼではない！） */
      var phoB = createBuilder('hos_p_');
      var cx = 121.5;

      /* 頭頂部の産毛・ひよめき上の小冠（囟の上端の短い跳ね画 y≈33..56） */
      var crownTuft = ribbonFromSpine([
        [cx - 4.0, 56.0, 4.4],
        [cx + 1.0, 44.0, 3.8],
        [cx + 8.0, 34.5, 2.4]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.4 });
      phoB.addPolygon({
        id: 'xin_top_tuft',
        z: 0.54,
        points: crownTuft.points,
        spine: crownTuft.spine,
        fill: EXTRA.boneMid,
        fill2: EXTRA.boneDark,
        stroke: PAL.ink,
        strokeWidth: 1.85,
        material: 'beak',
        inflate: 0.44,
        maxRadius: 6,
        textureAngle: 1.2,
        inkRole: 'main'
      });

      /* 丸みのある古代図鑑調の頭蓋骨ドーム本体（y≈52..148, x≈97..146） */
      var skullDome = sampleClosedSpline([
        [cx, 53.0],
        [141.0, 66.0],
        [146.2, 100.0],
        [139.0, 136.0],
        [cx, 147.5],
        [104.0, 136.0],
        [96.8, 100.0],
        [102.0, 66.0]
      ], 5);
      phoB.addPolygon({
        id: 'xin_cranium',
        z: 0.62,
        points: skullDome,
        fill: EXTRA.boneLight,
        fill2: EXTRA.boneMid,
        stroke: PAL.ink,
        strokeWidth: 2.25,
        material: 'beak',
        inflate: 0.68,
        maxRadius: 17,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 頭蓋骨右下の立体陰影帯 */
      var skullShade = sampleClosedSpline([
        [134.0, 72.0],
        [143.0, 102.0],
        [135.0, 132.0],
        [118.0, 143.0],
        [124.0, 122.0],
        [130.0, 96.0]
      ], 4);
      phoB.addPolygon({
        id: 'xin_shade',
        z: 0.66,
        points: skullShade,
        fill: EXTRA.boneMid,
        fill2: EXTRA.boneDark,
        opacity: 0.50,
        stroke: null,
        strokeWidth: 0,
        material: 'beak',
        inflate: 0.28,
        maxRadius: 9,
        textureAngle: 1.5,
        inkRole: 'detail'
      });

      /* 中央のひよめき（大泉門：菱形にくぼむ柔らかい部分） */
      var fontanelle = sampleClosedSpline([
        [cx, 84.0],
        [cx + 10.5, 99.0],
        [cx, 114.0],
        [cx - 10.5, 99.0]
      ], 4);
      phoB.addPolygon({
        id: 'xin_fontanelle',
        z: 0.72,
        points: fontanelle,
        fill: PAL.skin2,
        fill2: EXTRA.boneDark,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'beak',
        inflate: 0.24,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 大泉門から四方へ走る頭蓋縫合線（ギザギザの網目状縫合線） */
      var sutures = [
        { id: 'suture_tl', pts: [[cx - 5.0, 93.0], [112.0, 82.0], [108.0, 77.0], [104.0, 69.0]] },
        { id: 'suture_tr', pts: [[cx + 5.0, 93.0], [131.0, 82.0], [135.0, 77.0], [139.0, 69.0]] },
        { id: 'suture_bl', pts: [[cx - 5.0, 105.0], [111.0, 117.0], [108.0, 123.0], [104.0, 132.0]] },
        { id: 'suture_br', pts: [[cx + 5.0, 105.0], [132.0, 117.0], [135.0, 123.0], [139.0, 132.0]] }
      ];
      for (var si = 0; si < sutures.length; si++) {
        phoB.addPolyline({
          id: sutures[si].id,
          z: 0.80 + si * 0.02,
          points: sutures[si].pts,
          taper: [0.85, 0.45],
          stroke: PAL.inkSoft,
          strokeWidth: 1.45,
          opacity: 0.88,
          material: 'beak',
          carve: -0.35,
          inkRole: 'main'
        });
      }

      /* 頭蓋の骨光沢ハイライト */
      phoB.addPolyline({
        id: 'xin_hi',
        z: 0.92,
        points: sampleOpenSpline([[112.0, 62.0], [103.0, 82.0], [102.0, 108.0]], 4),
        taper: [0.55, 0.3],
        stroke: PAL.white,
        strokeWidth: 1.35,
        opacity: 0.78,
        material: 'beak',
        carve: 0.25,
        inkRole: 'detail'
      });

      return [
        { role: 'semantic', part: '糸', scene: semB.shapes },
        { role: 'phonetic', part: '囟', scene: phoB.shapes }
      ];
    }
  });

  /* ==========================================================================
   * 23. 線（形声 2 部品：糸[semantic] ＋ 泉[phonetic]）
   * Stage 1 全体: [54.0, 20.0, 146.0, 180.0]
   * semantic[糸]: [54.0, 20.0, 83.5, 180.0]  中心 (68.8, 100.0)
   * phonetic[泉]: [77.5, 28.6, 146.0, 174.4] 中心 (111.8, 101.5)
   * ========================================================================== */
  P.registerChar('線', {
    meta: {
      grade: 2,
      group: 'life',
      kind: 'phono',
      stage1Label: '小篆',
      officialMemo: '細く続く糸（糸）の意味と、岩穴から湧き流れ出る泉（泉）の音を合わせた字'
    },
    phonoParts: function () {
      /* 左（意符 semantic）：スリムな絹糸の束「糸」 */
      var semB = createBuilder('sen_s_');
      semB.addShapes(R.buildWithBox(
        R.silkSkeinRig,
        'sen_sl_',
        [54.2, 20.4, 83.4, 179.6],
        {},
        { keepAspect: false, maxStretch: 2.0, zRange: [0.12, 0.44] }
      ));

      /* 右（音符 phonetic）：岩穴から澄んだ水が湧き出し3筋に分かれて流れ落ちる「泉」 */
      var phoB = createBuilder('sen_p_');
      var cx = 114.5;

      /* 上部：湧き水口の岩穴・石囲い（x≈92..140, y≈29..88） */
      var rockArch = sampleClosedSpline([
        [cx, 29.0],
        [134.0, 38.0],
        [141.0, 62.0],
        [135.0, 86.0],
        [cx, 91.0],
        [94.0, 86.0],
        [89.0, 62.0],
        [96.0, 38.0]
      ], 5);
      phoB.addPolygon({
        id: 'spring_rock',
        z: 0.52,
        points: rockArch,
        fill: PAL.stoneLight,
        fill2: PAL.stoneDark,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'wood',
        inflate: 0.62,
        maxRadius: 15,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 岩穴の内側に湛えられた澄んだ湧き水たまり */
      phoB.addPolygon({
        id: 'spring_pool',
        z: 0.60,
        points: ellipsePolygon(cx, 62.0, 16.0, 19.0, 0, 24),
        fill: PAL.waterLight,
        fill2: PAL.waterMid,
        stroke: PAL.ink,
        strokeWidth: 1.7,
        material: 'cloth',
        inflate: 0.46,
        maxRadius: 10,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 下部：岩穴から溢れ出て3筋に分かれて流れ落ちる水流（水） */
      var streamCenter = ribbonFromSpine([
        [cx, 74.0, 5.2],
        [cx - 1.0, 118.0, 5.8],
        [cx + 1.0, 152.0, 5.2],
        [cx - 2.0, 173.5, 3.4]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 3.5 });
      phoB.addPolygon({
        id: 'stream_mid',
        z: 0.68,
        points: streamCenter.points,
        spine: streamCenter.spine,
        fill: PAL.waterMid,
        fill2: PAL.waterDeep,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'cloth',
        inflate: 0.54,
        maxRadius: 9,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      var streamLeft = ribbonFromSpine([
        [cx - 9.0, 82.0, 4.2],
        [94.0, 114.0, 4.8],
        [84.0, 144.0, 4.2],
        [80.0, 166.0, 2.4]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 3.0 });
      phoB.addPolygon({
        id: 'stream_left',
        z: 0.72,
        points: streamLeft.points,
        spine: streamLeft.spine,
        fill: PAL.waterLight,
        fill2: PAL.waterMid,
        stroke: PAL.ink,
        strokeWidth: 1.85,
        material: 'cloth',
        inflate: 0.48,
        maxRadius: 8,
        textureAngle: 1.75,
        inkRole: 'main'
      });

      var streamRight = ribbonFromSpine([
        [cx + 9.0, 82.0, 4.2],
        [133.0, 114.0, 4.8],
        [141.0, 144.0, 4.2],
        [144.5, 166.0, 2.4]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 3.0 });
      phoB.addPolygon({
        id: 'stream_right',
        z: 0.74,
        points: streamRight.points,
        spine: streamRight.spine,
        fill: PAL.waterLight,
        fill2: PAL.waterMid,
        stroke: PAL.ink,
        strokeWidth: 1.85,
        material: 'cloth',
        inflate: 0.48,
        maxRadius: 8,
        textureAngle: 1.38,
        inkRole: 'main'
      });

      /* 湧き水の水しぶきと白泡の光沢線 */
      phoB.addPolyline({
        id: 'stream_foam_c',
        z: 0.84,
        points: sampleOpenSpline([[cx, 60.0], [cx - 1.0, 108.0], [cx, 158.0]], 4),
        taper: [0.8, 0.3],
        stroke: PAL.waterFoam,
        strokeWidth: 1.4,
        opacity: 0.88,
        material: 'cloth',
        carve: 0.28,
        inkRole: 'detail'
      });
      phoB.addPolyline({
        id: 'stream_foam_l',
        z: 0.86,
        points: sampleOpenSpline([[102.0, 96.0], [92.0, 126.0], [84.0, 152.0]], 4),
        taper: [0.7, 0.25],
        stroke: PAL.waterFoam,
        strokeWidth: 1.15,
        opacity: 0.82,
        material: 'cloth',
        carve: 0.24,
        inkRole: 'detail'
      });
      phoB.addPolyline({
        id: 'stream_foam_r',
        z: 0.88,
        points: sampleOpenSpline([[126.0, 96.0], [134.0, 126.0], [140.0, 152.0]], 4),
        taper: [0.7, 0.25],
        stroke: PAL.waterFoam,
        strokeWidth: 1.15,
        opacity: 0.82,
        material: 'cloth',
        carve: 0.24,
        inkRole: 'detail'
      });

      return [
        { role: 'semantic', part: '糸', scene: semB.shapes },
        { role: 'phonetic', part: '泉', scene: phoB.shapes }
      ];
    }
  });

  /* ==========================================================================
   * 24. 組（形声 2 部品：糸[semantic] ＋ 且[phonetic]）
   * Stage 1 全体: [41.4, 34.1, 161.7, 158.7]
   * semantic[糸]: [41.4, 34.1, 91.0, 158.7]  中心 (66.2, 96.4)
   * phonetic[且]: [87.8, 64.5, 161.7, 158.0] 中心 (124.8, 111.3)
   * ========================================================================== */
  P.registerChar('組', {
    meta: {
      grade: 2,
      group: 'life',
      kind: 'phono',
      stage1Label: '小篆',
      officialMemo: '糸を組み合わせる（糸）意味と、供物を重ね積む祭卓（且）の音を合わせた字'
    },
    phonoParts: function () {
      /* 左（意符 semantic）：絹糸の束「糸」 */
      var semB = createBuilder('kum_s_');
      semB.addShapes(R.buildWithBox(
        R.silkSkeinRig,
        'kum_sl_',
        [41.6, 34.2, 90.8, 158.5],
        {},
        { keepAspect: true, zRange: [0.14, 0.48] }
      ));

      /* 右下（音符 phonetic）：何段かの棚板を重ねて供物を積む縦長の祭卓・供物台「且」 */
      var phoB = createBuilder('kum_p_');

      /* 最下段の重厚な台座（底横画 x≈88..161, y≈145..158） */
      phoB.addPolygon({
        id: 'stand_base',
        z: 0.56,
        points: roundedRectPolygon(88.5, 144.0, 72.5, 14.0, 4.5, 26),
        fill: PAL.woodDark,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'wood',
        inflate: 0.50,
        maxRadius: 9,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 祭卓の縦枠本体（棚枠 x≈101..149, y≈65..148） */
      phoB.addPolygon({
        id: 'stand_frame',
        z: 0.62,
        points: roundedRectPolygon(101.0, 65.0, 48.0, 82.0, 6.0, 28),
        fill: PAL.woodLight,
        fill2: PAL.woodMid,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'wood',
        inflate: 0.54,
        maxRadius: 13,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 棚板で仕切られた3段の供物棚（奥行き＋重ねた供物） */
      var tiers = [
        { id: 'tier_1', y: 72.0, c1: PAL.goldHi, c2: PAL.gold },
        { id: 'tier_2', y: 97.0, c1: PAL.clothWarm, c2: PAL.clothWarm2 },
        { id: 'tier_3', y: 122.0, c1: EXTRA.jadeHi, c2: PAL.jade }
      ];
      for (var ti = 0; ti < tiers.length; ti++) {
        var tr = tiers[ti];
        phoB.addPolygon({
          id: tr.id + '_niche',
          z: 0.68 + ti * 0.04,
          points: roundedRectPolygon(108.0, tr.y, 34.0, 17.5, 3.0, 20),
          fill: PAL.earthDark,
          fill2: PAL.inkDeep,
          stroke: PAL.inkSoft,
          strokeWidth: 1.2,
          material: 'wood',
          inflate: 0.20,
          maxRadius: 6,
          textureAngle: 0,
          inkRole: 'detail'
        });
        /* 各段に積まれた供物（玉・供え皿） */
        phoB.addPolygon({
          id: tr.id + '_offering',
          z: 0.70 + ti * 0.04,
          points: ellipsePolygon(125.0, tr.y + 10.0, 11.5, 5.8, 0, 20),
          fill: tr.c1,
          fill2: tr.c2,
          stroke: PAL.ink,
          strokeWidth: 1.35,
          material: ti === 0 ? 'gold' : 'cloth',
          inflate: 0.44,
          maxRadius: 6,
          textureAngle: 0,
          inkRole: 'main'
        });
      }

      /* 棚板の横木ハイライト */
      phoB.addPolyline({
        id: 'shelf_hi_1',
        z: 0.88,
        points: [[105.0, 93.0], [145.0, 93.0]],
        taper: [0.7, 0.7],
        stroke: PAL.woodHi,
        strokeWidth: 1.3,
        opacity: 0.78,
        material: 'wood',
        carve: 0.24,
        inkRole: 'detail'
      });
      phoB.addPolyline({
        id: 'shelf_hi_2',
        z: 0.90,
        points: [[105.0, 118.0], [145.0, 118.0]],
        taper: [0.7, 0.7],
        stroke: PAL.woodHi,
        strokeWidth: 1.3,
        opacity: 0.78,
        material: 'wood',
        carve: 0.24,
        inkRole: 'detail'
      });
      phoB.addPolyline({
        id: 'base_hi',
        z: 0.92,
        points: [[94.0, 148.0], [156.0, 148.0]],
        taper: [0.65, 0.65],
        stroke: PAL.woodHi,
        strokeWidth: 1.3,
        opacity: 0.74,
        material: 'wood',
        carve: 0.24,
        inkRole: 'detail'
      });

      return [
        { role: 'semantic', part: '糸', scene: semB.shapes },
        { role: 'phonetic', part: '且', scene: phoB.shapes }
      ];
    }
  });

  /* ==========================================================================
   * 25. 絵（形声 2 部品・旧字「繪」：糸[semantic] ＋ 會[phonetic]）
   * Stage 1 全体: [51.4, 25.4, 148.6, 174.7]
   * semantic[糸]: [51.4, 25.4, 88.6, 174.7]  中心 (70.0, 100.1)
   * phonetic[會]: [82.6, 27.7, 148.6, 169.1] 中心 (115.6, 98.4)
   * ========================================================================== */
  P.registerChar('絵', {
    meta: {
      grade: 2,
      group: 'life',
      kind: 'phono',
      stage1Label: '小篆',
      officialMemo: '色糸を集めて模様を表す（糸）意味と、蓋・籠・釜が重なる蒸し器（會）の音を合わせた字'
    },
    phonoParts: function () {
      /* 左（意符 semantic）：色糸の束「糸」 */
      var semB = createBuilder('e_s_');
      semB.addShapes(R.buildWithBox(
        R.silkSkeinRig,
        'e_sl_',
        [51.6, 25.6, 88.5, 174.4],
        {},
        { keepAspect: false, maxStretch: 1.6, zRange: [0.14, 0.42] }
      ));
      /* 絵の色糸らしさを添える藍・朱・金の染め帯 */
      semB.addPolygon({
        id: 'dyed_band_top',
        z: 0.45,
        points: roundedRectPolygon(58.0, 62.0, 24.0, 8.0, 3.5, 18),
        fill: EXTRA.indigoSilk,
        fill2: EXTRA.indigoSilk2,
        stroke: PAL.ink,
        strokeWidth: 1.35,
        material: 'cloth',
        inflate: 0.40,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });
      semB.addPolygon({
        id: 'dyed_band_bot',
        z: 0.47,
        points: roundedRectPolygon(57.5, 114.0, 25.0, 8.0, 3.5, 18),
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

      /* 右（音符 phonetic）：上部の三角ふた「亼」・中段の蒸し籠・下段の湯釜が重なる蒸し器「會」 */
      var phoB = createBuilder('e_p_');
      var cx = 115.6;

      /* 柔らかな湯気のオーラ（glow） */
      phoB.addPolygon({
        id: 'steam_glow',
        z: 0.50,
        points: ellipsePolygon(cx, 98.0, 32.0, 34.0, 0, 24),
        fill: EXTRA.steamGlow,
        fill2: PAL.skyLight,
        opacity: 0.24,
        stroke: null,
        strokeWidth: 0,
        material: 'cloth',
        inflate: 0.14,
        maxRadius: 16,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 下段：湯を沸かす丸底の土器・青銅釜（y≈118..169） */
      var potPts = sampleClosedSpline([
        [92.0, 120.0],
        [139.0, 120.0],
        [144.0, 146.0],
        [134.0, 166.0],
        [cx, 169.0],
        [97.0, 166.0],
        [87.0, 146.0]
      ], 5);
      phoB.addPolygon({
        id: 'steamer_pot',
        z: 0.56,
        points: potPts,
        fill: EXTRA.terracotta,
        fill2: EXTRA.terracotta2,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'wood',
        inflate: 0.64,
        maxRadius: 15,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 釜の中段帯（湯の水平線「日」形） */
      phoB.addPolygon({
        id: 'pot_band',
        z: 0.62,
        points: roundedRectPolygon(93.0, 138.0, 45.0, 9.0, 3.5, 22),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.45,
        material: 'gold',
        inflate: 0.38,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 中段：蒸気の通る竹・土製の蒸し籠（曾の格子胴 y≈72..122） */
      phoB.addPolygon({
        id: 'steamer_basket',
        z: 0.68,
        points: roundedRectPolygon(88.5, 74.0, 54.0, 48.0, 7.0, 28),
        fill: PAL.bambooLight,
        fill2: PAL.woodMid,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'wood',
        inflate: 0.54,
        maxRadius: 13,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 蒸し籠の仕切り格子（田状・蒸気孔） */
      phoB.addPolyline({
        id: 'basket_grid_h',
        z: 0.72,
        points: [[91.0, 98.0], [140.0, 98.0]],
        taper: [0.85, 0.85],
        stroke: PAL.woodDark,
        strokeWidth: 1.6,
        opacity: 0.85,
        material: 'wood',
        carve: -0.35,
        inkRole: 'detail'
      });
      phoB.addPolyline({
        id: 'basket_grid_v',
        z: 0.73,
        points: [[cx, 77.0], [cx, 119.0]],
        taper: [0.85, 0.85],
        stroke: PAL.woodDark,
        strokeWidth: 1.6,
        opacity: 0.85,
        material: 'wood',
        carve: -0.35,
        inkRole: 'detail'
      });
      phoB.addPolyline({
        id: 'steam_wisp_l',
        z: 0.75,
        points: sampleOpenSpline([[102.0, 112.0], [99.0, 98.0], [103.0, 84.0]], 3),
        taper: [0.7, 0.25],
        stroke: EXTRA.steamGlow,
        strokeWidth: 1.4,
        opacity: 0.84,
        material: 'cloth',
        carve: 0.25,
        inkRole: 'detail'
      });
      phoB.addPolyline({
        id: 'steam_wisp_r',
        z: 0.76,
        points: sampleOpenSpline([[129.0, 112.0], [132.0, 98.0], [128.0, 84.0]], 3),
        taper: [0.7, 0.25],
        stroke: EXTRA.steamGlow,
        strokeWidth: 1.4,
        opacity: 0.84,
        material: 'cloth',
        carve: 0.25,
        inkRole: 'detail'
      });

      /* 上段：三角の集め蓋「亼」 (x≈83..148, y≈28..76) */
      phoB.addShapes(R.buildWithBox(
        R.lidTriangleRig,
        'e_lid_',
        [83.0, 28.0, 148.2, 77.0],
        {},
        { keepAspect: false, maxStretch: 1.5, zRange: [0.78, 0.96] }
      ));

      return [
        { role: 'semantic', part: '糸', scene: semB.shapes },
        { role: 'phonetic', part: '會', scene: phoB.shapes }
      ];
    }
  });

  /* ==========================================================================
   * 26. 画（会意・旧字「畫」：上段に筆を握る手「聿」＋下段に境界枠付きの田畑「田」）
   * Stage 1 BBox: [50.3, 25.1, 149.8, 174.8] (99.5×149.7) 中心 (100.1, 100.0)
   * ========================================================================== */
  P.registerChar('画', {
    meta: {
      grade: 2,
      group: 'life',
      kind: 'compound',
      stage1Label: '小篆',
      officialMemo: '筆を握る手（聿）で田畑（田）の周囲に境界線を引く「畫」を表した字'
    },
    build: function () {
      var b = createBuilder('ga_');

      /* 下段外周：筆で引きめぐらせた境界枠（U字〜四辺の区画線 x≈50..150, y≈104..175） */
      var borderL = ribbonFromSpine([
        [54.5, 108.0, 4.2],
        [54.5, 140.0, 4.5],
        [55.5, 170.0, 4.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'boundary_left',
        z: 0.16,
        points: borderL.points,
        spine: borderL.spine,
        fill: PAL.inkSoft,
        fill2: PAL.inkDeep,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'wood',
        inflate: 0.34,
        maxRadius: 6,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      var borderR = ribbonFromSpine([
        [145.5, 108.0, 4.2],
        [145.5, 140.0, 4.5],
        [144.5, 170.0, 4.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'boundary_right',
        z: 0.17,
        points: borderR.points,
        spine: borderR.spine,
        fill: PAL.inkSoft,
        fill2: PAL.inkDeep,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'wood',
        inflate: 0.34,
        maxRadius: 6,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      var borderBot = ribbonFromSpine([
        [54.5, 170.5, 4.4],
        [100.0, 170.5, 4.6],
        [145.5, 170.5, 4.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'boundary_bot',
        z: 0.20,
        points: borderBot.points,
        spine: borderBot.spine,
        fill: PAL.inkSoft,
        fill2: PAL.inkDeep,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'wood',
        inflate: 0.36,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 下段内側：境界枠で区切られた田畑「田」 */
      b.addShapes(R.buildWithBox(
        R.riceFieldRig,
        'ga_fd_',
        [63.0, 104.0, 137.0, 162.0],
        {},
        { keepAspect: false, maxStretch: 1.4, zRange: [0.26, 0.54] }
      ));

      /* 上段：竹筆を横から握って境界を描く手「聿」 */
      b.addShapes(R.buildWithBox(
        R.brushHandRig,
        'ga_br_',
        [56.0, 25.2, 144.0, 108.0],
        {},
        { keepAspect: true, zRange: [0.58, 0.94] }
      ));

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 27. 図（会意・旧字「圖」：大きな外囲い枠「囗」＋内側の穀物倉・領地区画「啚」）
   * Stage 1 BBox: [32.2, 26.4, 165.9, 174.8] (133.7×148.4) 中心 (99.1, 100.6)
   * ========================================================================== */
  P.registerChar('図', {
    meta: {
      grade: 2,
      group: 'life',
      kind: 'compound',
      stage1Label: '小篆',
      officialMemo: '領地の囲い（囗）の中に、屋根と壁を備えた穀物倉（啚）を描き収めた地図の字'
    },
    build: function () {
      var b = createBuilder('zu_');
      var cx = 99.1;

      /* 外周の大きな領地・城郭の囲い枠「囗」 */
      b.addShapes(R.buildWithBox(
        R.enclosureBoxRig,
        'zu_en_',
        [32.5, 26.6, 165.8, 174.6],
        { stone: true },
        { keepAspect: false, maxStretch: 1.35, zRange: [0.14, 0.40] }
      ));

      /* 領地内の淡い区画地（detail） */
      b.addPolygon({
        id: 'map_ground',
        z: 0.42,
        points: roundedRectPolygon(50.0, 44.0, 98.0, 113.0, 5.0, 24),
        fill: PAL.paper,
        fill2: PAL.earthLight,
        opacity: 0.36,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.14,
        maxRadius: 12,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 内側「啚」下段：二重壁の堅固な穀物倉土台（回状：外倉壁＋内倉室） */
      b.addPolygon({
        id: 'granary_base_outer',
        z: 0.48,
        points: roundedRectPolygon(62.0, 102.0, 74.0, 48.0, 6.0, 28),
        fill: PAL.woodLight,
        fill2: PAL.woodMid,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'wood',
        inflate: 0.54,
        maxRadius: 13,
        textureAngle: 0,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'granary_base_inner',
        z: 0.54,
        points: roundedRectPolygon(77.0, 114.0, 44.0, 25.0, 4.0, 22),
        fill: PAL.earthDark,
        fill2: PAL.inkDeep,
        stroke: PAL.ink,
        strokeWidth: 1.65,
        material: 'wood',
        inflate: 0.22,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'main'
      });
      /* 穀物倉の中に収められた黄金の穀粒の山 */
      b.addPolygon({
        id: 'granary_grain',
        z: 0.58,
        points: sampleClosedSpline([
          [82.0, 136.0],
          [92.0, 122.0],
          [cx, 119.0],
          [106.0, 122.0],
          [116.0, 136.0]
        ], 4),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.inkSoft,
        strokeWidth: 1.15,
        material: 'gold',
        inflate: 0.42,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 内側「啚」中段：穀物倉の切妻屋根と軒（亠・人屋根） */
      var granaryRoof = sampleClosedSpline([
        [cx, 74.0],
        [140.0, 96.0],
        [134.0, 105.0],
        [cx, 99.0],
        [64.0, 105.0],
        [58.0, 96.0]
      ], 5);
      b.addPolygon({
        id: 'granary_roof',
        z: 0.68,
        points: granaryRoof,
        fill: EXTRA.roofClay,
        fill2: EXTRA.roofClay2,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'wood',
        inflate: 0.56,
        maxRadius: 13,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 内側「啚」上段：倉の換気窓・上部小楼（口） */
      b.addPolygon({
        id: 'granary_loft',
        z: 0.76,
        points: roundedRectPolygon(cx - 21.0, 49.0, 42.0, 27.0, 5.0, 24),
        fill: PAL.earthLight,
        fill2: PAL.earthMid,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'wood',
        inflate: 0.50,
        maxRadius: 10,
        textureAngle: 0,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'granary_loft_win',
        z: 0.80,
        points: roundedRectPolygon(cx - 11.0, 56.0, 22.0, 13.0, 3.0, 18),
        fill: PAL.earthDark,
        fill2: PAL.inkDeep,
        stroke: PAL.ink,
        strokeWidth: 1.4,
        material: 'wood',
        inflate: 0.20,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 屋根光沢と倉壁の縦板線 */
      b.addPolyline({
        id: 'granary_roof_hi',
        z: 0.88,
        points: sampleOpenSpline([[66.0, 96.0], [cx, 80.0], [132.0, 96.0]], 4),
        taper: [0.55, 0.55],
        stroke: EXTRA.roofClayHi,
        strokeWidth: 1.35,
        opacity: 0.78,
        material: 'wood',
        carve: 0.25,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'granary_wall_hi',
        z: 0.90,
        points: [[68.0, 108.0], [68.0, 144.0]],
        taper: [0.65, 0.45],
        stroke: PAL.woodHi,
        strokeWidth: 1.2,
        opacity: 0.70,
        material: 'wood',
        carve: 0.24,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
