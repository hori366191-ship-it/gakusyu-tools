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

      /* 外側：頂部棟突起＋左右の深い縦壁が下まで包み込むドーム家屋屋根「宀」 */
      b.addShapes(R.buildWithBox(
        R.roofUkanmuriRig,
        'ie_rf_',
        [51.0, 25.0, 144.0, 165.0],
        {},
        { keepAspect: false, maxStretch: 1.55, zRange: [0.12, 0.38] }
      ));

      /* 内部：甲骨文「豕」（頭を斜め左上に向け、丸い背と腹・4本脚・下端の短い尾が縦に収まる横向き側面シルエットの豚） */
      /* 奥側の2脚（前脚・後脚） */
      var backLegFront = ribbonFromSpine([
        [93.0, 114.0, 4.0],
        [79.0, 120.0, 3.5],
        [68.0, 127.0, 2.5]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'pig_leg_back_1',
        z: 0.44,
        points: backLegFront.points,
        spine: backLegFront.spine,
        fill: EXTRA.boarDark,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 1.65,
        material: 'wood',
        inflate: 0.40,
        maxRadius: 6,
        textureAngle: 2.75,
        inkRole: 'main'
      });

      var backLegRear = ribbonFromSpine([
        [96.0, 146.0, 4.2],
        [82.0, 155.0, 3.6],
        [70.0, 164.0, 2.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'pig_leg_back_2',
        z: 0.45,
        points: backLegRear.points,
        spine: backLegRear.spine,
        fill: EXTRA.boarDark,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 1.65,
        material: 'wood',
        inflate: 0.40,
        maxRadius: 6,
        textureAngle: 2.55,
        inkRole: 'main'
      });

      /* 下端の短い豚の尻尾（甲骨文「豕」の尾） */
      var pigTail = ribbonFromSpine([
        [106.0, 158.0, 3.5],
        [113.0, 169.0, 2.7],
        [108.0, 179.0, 1.9]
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

      /* 横向き側面の丸みある背弧と腹（縦長に収まる胴体） */
      var pigBody = sampleClosedSpline([
        [89.0, 92.0],
        [108.0, 94.0],
        [121.0, 114.0],
        [122.0, 142.0],
        [109.0, 162.0],
        [91.0, 156.0],
        [83.0, 134.0],
        [84.0, 108.0]
      ], 5);
      b.addPolygon({
        id: 'pig_body',
        z: 0.56,
        points: pigBody,
        spine: [
          [97.0, 96.0, 12.0],
          [104.0, 126.0, 17.0],
          [103.0, 154.0, 11.5]
        ],
        fill: EXTRA.boarLight,
        fill2: EXTRA.boarMid,
        stroke: PAL.ink,
        strokeWidth: 2.15,
        material: 'wood',
        inflate: 0.66,
        maxRadius: 15,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 背中の剛毛たてがみ帯（右背弧を強調） */
      var bristle = ribbonFromSpine([
        [106.0, 91.0, 3.4],
        [120.0, 110.0, 4.0],
        [124.0, 134.0, 3.6],
        [118.0, 152.0, 2.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.4 });
      b.addPolygon({
        id: 'pig_bristle',
        z: 0.60,
        points: bristle.points,
        spine: bristle.spine,
        fill: EXTRA.boarDark,
        fill2: PAL.hair2,
        stroke: PAL.ink,
        strokeWidth: 1.45,
        material: 'hair',
        inflate: 0.40,
        maxRadius: 6,
        textureAngle: 1.5,
        inkRole: 'detail'
      });

      /* 手前側の前脚・後脚（左斜め下へ踏ん張る2本） */
      var frontLeg1 = ribbonFromSpine([
        [91.0, 121.0, 4.5],
        [76.0, 129.0, 3.9],
        [64.5, 137.0, 2.8]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'pig_leg_front_1',
        z: 0.66,
        points: frontLeg1.points,
        spine: frontLeg1.spine,
        fill: EXTRA.boarLight,
        fill2: EXTRA.boarDark,
        stroke: PAL.ink,
        strokeWidth: 1.8,
        material: 'wood',
        inflate: 0.46,
        maxRadius: 7,
        textureAngle: 2.68,
        inkRole: 'main'
      });

      var frontLeg2 = ribbonFromSpine([
        [95.0, 150.0, 4.6],
        [83.0, 163.0, 4.0],
        [74.0, 176.5, 2.8]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'pig_leg_front_2',
        z: 0.68,
        points: frontLeg2.points,
        spine: frontLeg2.spine,
        fill: EXTRA.boarLight,
        fill2: EXTRA.boarDark,
        stroke: PAL.ink,
        strokeWidth: 1.8,
        material: 'wood',
        inflate: 0.46,
        maxRadius: 7,
        textureAngle: 2.38,
        inkRole: 'main'
      });

      /* 斜め左上へ伸びる横向き側面の豚の頭・平たい鼻先・尖った耳 */
      var pigHead = sampleClosedSpline([
        [70.0, 84.0],
        [82.0, 74.0],
        [99.0, 76.0],
        [106.0, 92.0],
        [94.0, 104.0],
        [76.0, 98.0]
      ], 4);
      b.addPolygon({
        id: 'pig_head',
        z: 0.74,
        points: pigHead,
        fill: EXTRA.boarLight,
        fill2: EXTRA.boarMid,
        stroke: PAL.ink,
        strokeWidth: 1.95,
        material: 'wood',
        inflate: 0.60,
        maxRadius: 10,
        textureAngle: -0.45,
        inkRole: 'main'
      });

      /* 斜め上を向く平たい鼻先（側面シルエット） */
      b.addPolygon({
        id: 'pig_snout',
        z: 0.79,
        points: ellipsePolygon(70.5, 89.5, 4.8, 6.8, -0.52, 18),
        fill: EXTRA.boarSnout,
        fill2: EXTRA.boarLight,
        stroke: PAL.ink,
        strokeWidth: 1.55,
        material: 'skin',
        inflate: 0.44,
        maxRadius: 5,
        textureAngle: -0.5,
        inkRole: 'main'
      });

      /* 後ろへ倒れた尖り耳 */
      b.addPolygon({
        id: 'pig_ear',
        z: 0.82,
        points: leafPolygon({ x: 95.0, y: 80.0, len: 14.5, width: 7.8, angleDeg: -38, bend: -1.5 }),
        fill: EXTRA.boarMid,
        fill2: EXTRA.boarDark,
        stroke: PAL.ink,
        strokeWidth: 1.45,
        material: 'wood',
        inflate: 0.38,
        maxRadius: 5,
        textureAngle: -0.7,
        inkRole: 'detail'
      });

      /* 側面の小さな眼 */
      b.addPolygon({
        id: 'pig_eye',
        z: 0.86,
        points: circlePolygon(83.5, 85.0, 2.0, 16),
        fill: PAL.hair2,
        fill2: PAL.inkDeep,
        stroke: null,
        strokeWidth: 0,
        material: 'hair',
        inflate: 0.22,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 毛並みと腹側のハイライト線 */
      b.addPolyline({
        id: 'pig_coat_1',
        z: 0.90,
        points: sampleOpenSpline([[98.0, 110.0], [108.0, 124.0], [110.0, 144.0]], 4),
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
        points: sampleOpenSpline([[89.0, 114.0], [87.0, 134.0], [93.0, 150.0]], 4),
        taper: [0.55, 0.35],
        stroke: PAL.woodHi,
        strokeWidth: 1.15,
        opacity: 0.68,
        material: 'wood',
        carve: 0.24,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 2. 戸（象形・旧字「戶」：左端の長い回転軸柱＋右側へ張り出す片開き格子木戸）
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

      /* 左端を貫く太い回転軸柱（扉枠の上端 y≈20 と下端 y≈180 へ大きく突き出す枢柱） */
      b.addPolygon({
        id: 'pivot_post',
        z: 0.24,
        points: roundedRectPolygon(78.0, 19.8, 13.8, 161.2, 5.5, 32),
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

      /* 上端の回転軸先（上ほぞ）と下端の石軸受け（戸尻） */
      b.addPolygon({
        id: 'pivot_cap_top',
        z: 0.30,
        points: roundedRectPolygon(77.2, 19.4, 15.4, 11.5, 4.2, 20),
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
        points: roundedRectPolygon(77.0, 169.0, 16.4, 12.0, 4.0, 20),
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

      /* 右側（x≈92..141, y≈48..148）の片開き格子木戸（軸柱の上下が明確に突き出す） */
      b.addPolygon({
        id: 'door_leaf',
        z: 0.38,
        points: roundedRectPolygon(91.5, 48.0, 50.2, 100.0, 4.5, 32),
        fill: PAL.woodLight,
        fill2: PAL.woodMid,
        stroke: PAL.ink,
        strokeWidth: 2.25,
        material: 'wood',
        inflate: 0.48,
        maxRadius: 13,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 格子木戸の上下框と中段横桟（計4本の横桟） */
      var rails = [
        { id: 'rail_top', y: 48.0, h: 10.5 },
        { id: 'rail_mid1', y: 78.0, h: 9.5 },
        { id: 'rail_mid2', y: 108.0, h: 9.5 },
        { id: 'rail_bot', y: 137.5, h: 10.5 }
      ];
      for (var ri = 0; ri < rails.length; ri++) {
        b.addPolygon({
          id: rails[ri].id,
          z: 0.50 + ri * 0.025,
          points: roundedRectPolygon(90.2, rails[ri].y, 52.0, rails[ri].h, 3.2, 22),
          fill: PAL.woodMid,
          fill2: PAL.woodDark,
          stroke: PAL.ink,
          strokeWidth: 1.65,
          material: 'wood',
          inflate: 0.40,
          maxRadius: 6,
          textureAngle: 0,
          inkRole: 'main'
        });
      }

      /* 軸柱と扉枠を結ぶ青銅の蝶番金具2箇所 */
      b.addPolygon({
        id: 'hinge_top',
        z: 0.62,
        points: roundedRectPolygon(81.0, 50.0, 21.5, 7.0, 2.5, 18),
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
        points: roundedRectPolygon(81.0, 139.5, 21.5, 7.0, 2.5, 18),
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
        points: circlePolygon(131.5, 97.5, 4.8, 20),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.35,
        material: 'gold',
        inflate: 0.44,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'door_ring_handle',
        z: 0.74,
        points: arcBandPolygon(131.5, 101.2, 5.4, 2.8, -0.2, Math.PI + 0.2, 18),
        fill: PAL.goldHi,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.2,
        material: 'gold',
        inflate: 0.34,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 格子木戸の縦桟線と軸柱の木目ハイライト */
      b.addPolyline({
        id: 'lattice_v_1',
        z: 0.80,
        points: [[107.0, 52.0], [107.0, 144.0]],
        taper: [0.8, 0.8],
        stroke: PAL.woodDark,
        strokeWidth: 1.4,
        opacity: 0.76,
        material: 'wood',
        carve: -0.32,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'lattice_v_2',
        z: 0.82,
        points: [[123.0, 52.0], [123.0, 144.0]],
        taper: [0.8, 0.8],
        stroke: PAL.woodDark,
        strokeWidth: 1.4,
        opacity: 0.76,
        material: 'wood',
        carve: -0.32,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'post_hi',
        z: 0.86,
        points: [[82.5, 32.0], [82.5, 166.0]],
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
   * 4. 室（形声だが Stage 1 単色墨のため単一シーン build：深い屋根「宀」＋逆さまの矢が地面に刺さる「至」）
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

      /* 外側：頂部棟突起＋左右の深い縦壁が下まで包み込むドーム家屋屋根「宀」 */
      b.addShapes(R.buildWithBox(
        R.roofUkanmuriRig,
        'sit_rf_',
        [54.0, 22.0, 146.0, 155.0],
        {},
        { keepAspect: false, maxStretch: 1.55, zRange: [0.12, 0.36] }
      ));

      /* 下段の地面台座「土」（至の到達点：2段の地面横線・盛り土台） */
      var earthBase = ribbonFromSpine([
        [62.0, 171.0, 6.2],
        [100.0, 169.5, 6.8],
        [138.0, 171.0, 6.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'earth_floor_bot',
        z: 0.42,
        points: earthBase.points,
        spine: earthBase.spine,
        fill: PAL.earthMid,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'wood',
        inflate: 0.44,
        maxRadius: 9,
        textureAngle: 0,
        inkRole: 'main'
      });

      var earthUpper = ribbonFromSpine([
        [74.0, 154.0, 4.8],
        [100.0, 152.5, 5.4],
        [126.0, 154.0, 4.8]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'earth_floor_top',
        z: 0.46,
        points: earthUpper.points,
        spine: earthUpper.spine,
        fill: PAL.earthLight,
        fill2: PAL.earthMid,
        stroke: PAL.ink,
        strokeWidth: 1.8,
        material: 'wood',
        inflate: 0.40,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 鏃が突き刺さった中央の小さな土盛り */
      b.addPolygon({
        id: 'impact_mound',
        z: 0.50,
        points: ellipsePolygon(100.0, 162.0, 11.5, 5.2, 0, 20),
        fill: PAL.earthLight,
        fill2: PAL.earthMid,
        stroke: PAL.inkSoft,
        strokeWidth: 1.3,
        material: 'wood',
        inflate: 0.34,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 上から飛来し上下逆さまで突き刺さる矢「至」 */
      /* 1) 上端の二股矢筈（やはず）と左右に開く矢羽根 */
      var nockL = ribbonFromSpine([
        [100.0, 74.0, 3.0],
        [93.0, 66.0, 2.8],
        [89.5, 61.5, 2.0]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.0 });
      b.addPolygon({
        id: 'arrow_nock_l',
        z: 0.56,
        points: nockL.points,
        spine: nockL.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'wood',
        inflate: 0.36,
        maxRadius: 5,
        textureAngle: -2.2,
        inkRole: 'main'
      });
      var nockR = ribbonFromSpine([
        [100.0, 74.0, 3.0],
        [107.0, 66.0, 2.8],
        [110.5, 61.5, 2.0]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.0 });
      b.addPolygon({
        id: 'arrow_nock_r',
        z: 0.57,
        points: nockR.points,
        spine: nockR.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'wood',
        inflate: 0.36,
        maxRadius: 5,
        textureAngle: -0.9,
        inkRole: 'main'
      });

      var featherL = sampleClosedSpline([
        [98.0, 75.0],
        [82.0, 82.0],
        [84.0, 99.0],
        [98.0, 94.0]
      ], 4);
      b.addPolygon({
        id: 'arrow_fletch_l',
        z: 0.60,
        points: featherL,
        fill: PAL.featherCream,
        fill2: PAL.clothTrim2,
        stroke: PAL.ink,
        strokeWidth: 1.65,
        material: 'feather',
        inflate: 0.38,
        maxRadius: 6,
        textureAngle: -0.4,
        inkRole: 'main'
      });
      var featherR = sampleClosedSpline([
        [102.0, 75.0],
        [118.0, 82.0],
        [116.0, 99.0],
        [102.0, 94.0]
      ], 4);
      b.addPolygon({
        id: 'arrow_fletch_r',
        z: 0.61,
        points: featherR,
        fill: PAL.featherCream,
        fill2: PAL.clothTrim2,
        stroke: PAL.ink,
        strokeWidth: 1.65,
        material: 'feather',
        inflate: 0.38,
        maxRadius: 6,
        textureAngle: 0.4,
        inkRole: 'main'
      });

      /* 2) 中央をまっすぐ降りる竹の矢軸 */
      var arrowShaft = ribbonFromSpine([
        [100.0, 72.0, 3.4],
        [100.0, 105.0, 3.8],
        [100.0, 136.0, 3.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'arrow_shaft',
        z: 0.68,
        points: arrowShaft.points,
        spine: arrowShaft.spine,
        fill: PAL.bambooLight,
        fill2: PAL.bambooDark,
        stroke: PAL.ink,
        strokeWidth: 1.85,
        material: 'wood',
        inflate: 0.46,
        maxRadius: 6,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 3) 下端の鋭い下向き三角形の青銅鏃（地面台座にピタッと突き刺さる） */
      var headPts = sampleClosedSpline([
        [100.0, 126.0],
        [115.0, 121.0],
        [110.0, 141.0],
        [100.0, 161.0],
        [90.0, 141.0],
        [85.0, 121.0]
      ], 4);
      b.addPolygon({
        id: 'arrow_head_down',
        z: 0.76,
        points: headPts,
        fill: PAL.silver,
        fill2: EXTRA.bronzeMid,
        stroke: PAL.ink,
        strokeWidth: 1.95,
        material: 'gold',
        inflate: 0.54,
        maxRadius: 9,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 矢じりの稜線ハイライト・地面台座の筋 */
      b.addPolyline({
        id: 'arrow_ridge_hi',
        z: 0.84,
        points: [[98.5, 128.0], [99.4, 155.0]],
        taper: [0.85, 0.3],
        stroke: PAL.white,
        strokeWidth: 1.25,
        opacity: 0.86,
        material: 'gold',
        carve: 0.3,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'earth_seam',
        z: 0.88,
        points: [[70.0, 170.5], [100.0, 169.0], [130.0, 170.5]],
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
      /* 外枠：左縦壁が長く垂れる片流れ屋根「广」 */
      semB.addShapes(R.buildWithBox(
        R.cliffRoofMadareRig,
        'ten_md_',
        [10.0, 13.0, 190.0, 187.0],
        {},
        { keepAspect: false, maxStretch: 1.35, zRange: [0.12, 0.44] }
      ));
      /* 崖壁下端の石礎石 */
      semB.addPolygon({
        id: 'pillar_foot_stone',
        z: 0.47,
        points: roundedRectPolygon(11.0, 174.0, 27.0, 13.0, 4.0, 20),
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

      /* 内部（音符 phonetic）：小篆「占（卜＋口）」 */
      var phoB = createBuilder('ten_p_');

      /* 上段（y≈56..114）：縦軸と右横枝が交わる卜占の亀裂・占木「卜」 */
      var bokuStem = ribbonFromSpine([
        [102.0, 57.5, 6.2],
        [102.0, 86.0, 6.8],
        [102.0, 113.5, 6.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'boku_stem',
        z: 0.56,
        points: bokuStem.points,
        spine: bokuStem.spine,
        fill: EXTRA.boneLight,
        fill2: EXTRA.boneMid,
        stroke: PAL.ink,
        strokeWidth: 2.15,
        material: 'beak',
        inflate: 0.54,
        maxRadius: 9,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      var bokuBranch = ribbonFromSpine([
        [104.0, 85.0, 5.6],
        [123.0, 81.5, 5.2],
        [142.0, 77.0, 3.8]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 3.0 });
      phoB.addPolygon({
        id: 'boku_branch',
        z: 0.60,
        points: bokuBranch.points,
        spine: bokuBranch.spine,
        fill: EXTRA.boneLight,
        fill2: EXTRA.boneMid,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'beak',
        inflate: 0.50,
        maxRadius: 8,
        textureAngle: -0.2,
        inkRole: 'main'
      });

      /* 卜占の焼きひび中央筋と灼点 */
      phoB.addPolyline({
        id: 'boku_crack_v',
        z: 0.65,
        points: [[102.0, 61.0], [102.0, 110.0]],
        taper: [0.65, 0.65],
        stroke: PAL.earthDark,
        strokeWidth: 1.8,
        opacity: 0.88,
        material: 'wood',
        carve: -0.35,
        inkRole: 'detail'
      });
      phoB.addPolyline({
        id: 'boku_crack_r',
        z: 0.67,
        points: [[103.0, 85.0], [137.0, 78.0]],
        taper: [0.85, 0.35],
        stroke: PAL.earthDark,
        strokeWidth: 1.65,
        opacity: 0.88,
        material: 'wood',
        carve: -0.35,
        inkRole: 'detail'
      });
      phoB.addPolygon({
        id: 'boku_scorch',
        z: 0.70,
        points: circlePolygon(102.5, 85.0, 4.4, 16),
        fill: PAL.flameDeep,
        fill2: PAL.inkDeep,
        stroke: PAL.ink,
        strokeWidth: 1.15,
        material: 'ember',
        inflate: 0.26,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 下段（y≈116..171）：整った四角みのある器口「口」 */
      phoB.addPolygon({
        id: 'kuchi_outer',
        z: 0.76,
        points: roundedRectPolygon(65.0, 116.0, 78.0, 55.0, 11.0, 32),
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
      phoB.addPolygon({
        id: 'kuchi_inner',
        z: 0.84,
        points: roundedRectPolygon(79.0, 129.0, 50.0, 29.0, 6.0, 24),
        fill: PAL.earthDark,
        fill2: PAL.inkDeep,
        stroke: PAL.ink,
        strokeWidth: 1.75,
        material: 'wood',
        inflate: 0.20,
        maxRadius: 9,
        textureAngle: 0,
        inkRole: 'main'
      });
      phoB.addPolyline({
        id: 'kuchi_rim_hi',
        z: 0.90,
        points: [[74.0, 121.0], [134.0, 121.0]],
        taper: [0.65, 0.65],
        stroke: PAL.woodHi,
        strokeWidth: 1.4,
        opacity: 0.78,
        material: 'wood',
        carve: 0.25,
        inkRole: 'detail'
      });

      return [
        { role: 'semantic', part: '广', scene: semB.shapes },
        { role: 'phonetic', part: '占', scene: phoB.shapes }
      ];
    }
  });

  /* ==========================================================================
   * 6. 市（会意・金文原典：上半の足あと「止」＋広場横線、下半の前垂れ布・標識布「巾」）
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

      /* 下半（y≈100..165）：市の目印として垂らした前垂れ布・標識布「巾」 */
      /* 1) 中央を縦に貫く標識布の縦軸（標柱） */
      var postRib = ribbonFromSpine([
        [102.0, 88.0, 6.0],
        [102.0, 128.0, 6.4],
        [102.0, 164.5, 5.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'kin_center_axis',
        z: 0.26,
        points: postRib.points,
        spine: postRib.spine,
        fill: PAL.woodMid,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.15,
        material: 'wood',
        inflate: 0.54,
        maxRadius: 9,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 2) 左右へ垂れ下がる標識布の枠（巾のアーチ垂れ布） */
      var clothLeft = sampleClosedSpline([
        [64.0, 102.0],
        [82.0, 100.0],
        [81.0, 146.0],
        [64.0, 148.0],
        [61.0, 124.0]
      ], 4);
      b.addPolygon({
        id: 'kin_cloth_l',
        z: 0.34,
        points: clothLeft,
        fill: PAL.clothWarm,
        fill2: PAL.clothWarm2,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'cloth',
        inflate: 0.48,
        maxRadius: 10,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      var clothRight = sampleClosedSpline([
        [122.0, 100.0],
        [140.0, 102.0],
        [143.0, 124.0],
        [140.0, 148.0],
        [123.0, 146.0]
      ], 4);
      b.addPolygon({
        id: 'kin_cloth_r',
        z: 0.36,
        points: clothRight,
        fill: PAL.clothWarm,
        fill2: PAL.clothWarm2,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'cloth',
        inflate: 0.48,
        maxRadius: 10,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 左右の垂れ布を上端でつなぐ帯留め横布（巾の上辺） */
      b.addPolygon({
        id: 'kin_cloth_top',
        z: 0.42,
        points: roundedRectPolygon(62.0, 99.0, 80.0, 12.0, 4.5, 26),
        fill: PAL.clothTrim,
        fill2: PAL.clothTrim2,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'cloth',
        inflate: 0.46,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 上半（y≈35..98）：左右に長く伸びる広場の境界横線＋中央の足あと「止」 */
      var plazaBar = ribbonFromSpine([
        [46.5, 89.5, 5.6],
        [102.0, 87.5, 6.4],
        [157.5, 89.5, 5.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'plaza_beam',
        z: 0.50,
        points: plazaBar.points,
        spine: plazaBar.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodMid,
        stroke: PAL.ink,
        strokeWidth: 2.15,
        material: 'wood',
        inflate: 0.50,
        maxRadius: 9,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 人が集まって立ち止まる足あと「止」 */
      b.addShapes(R.buildWithBox(
        R.footStopRig,
        'ich_ft_',
        [75.0, 34.5, 129.0, 86.0],
        {},
        { keepAspect: true, zRange: [0.58, 0.84] }
      ));

      /* 垂れ布の折り目と標柱・横線のハイライト */
      b.addPolyline({
        id: 'kin_fold_l',
        z: 0.86,
        points: [[72.0, 114.0], [72.0, 142.0]],
        taper: [0.7, 0.35],
        stroke: PAL.clothWarm2,
        strokeWidth: 1.25,
        opacity: 0.72,
        material: 'cloth',
        carve: -0.28,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'kin_fold_r',
        z: 0.87,
        points: [[132.0, 114.0], [132.0, 142.0]],
        taper: [0.7, 0.35],
        stroke: PAL.clothWarm2,
        strokeWidth: 1.25,
        opacity: 0.72,
        material: 'cloth',
        carve: -0.28,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'pillar_hi',
        z: 0.90,
        points: [[99.0, 96.0], [99.0, 158.0]],
        taper: [0.65, 0.4],
        stroke: PAL.woodHi,
        strokeWidth: 1.25,
        opacity: 0.72,
        material: 'wood',
        carve: 0.25,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'beam_hi',
        z: 0.92,
        points: [[54.0, 86.5], [102.0, 84.8], [150.0, 86.5]],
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
      /* 左（意符 semantic）：小篆「示」（上部の短い神聖横印＋広い天板横木＋下へ真っ直ぐ降りる3本脚） */
      var semB = createBuilder('sha_s_');

      /* 1) 上部の短い神聖横印（上横画） */
      semB.addPolygon({
        id: 'altar_top_slab',
        z: 0.22,
        points: roundedRectPolygon(55.5, 32.0, 39.5, 11.5, 4.2, 22),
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

      /* 2) 下へ真っ直ぐ降りる計3本脚（中央主支柱＋左右の垂れ柱脚） */
      semB.addPolygon({
        id: 'altar_pillar_mid',
        z: 0.26,
        points: roundedRectPolygon(69.0, 66.0, 12.6, 109.0, 4.2, 28),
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

      var legL = ribbonFromSpine([
        [57.5, 70.0, 4.8],
        [55.5, 112.0, 4.6],
        [53.5, 150.0, 3.8]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      semB.addPolygon({
        id: 'altar_pillar_l',
        z: 0.28,
        points: legL.points,
        spine: legL.spine,
        fill: PAL.woodMid,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'wood',
        inflate: 0.48,
        maxRadius: 7,
        textureAngle: 1.60,
        inkRole: 'main'
      });

      var legR = ribbonFromSpine([
        [93.0, 70.0, 4.8],
        [95.0, 112.0, 4.6],
        [97.0, 150.0, 3.8]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      semB.addPolygon({
        id: 'altar_pillar_r',
        z: 0.30,
        points: legR.points,
        spine: legR.spine,
        fill: PAL.woodMid,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'wood',
        inflate: 0.48,
        maxRadius: 7,
        textureAngle: 1.54,
        inkRole: 'main'
      });

      /* 3) 広い祭壇の天板横木（主横画） */
      semB.addPolygon({
        id: 'altar_table',
        z: 0.38,
        points: roundedRectPolygon(47.0, 55.0, 56.5, 15.5, 5.0, 26),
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

      /* 石卓と3本脚のハイライト・彫り線 */
      semB.addPolyline({
        id: 'altar_hi',
        z: 0.44,
        points: [[52.0, 59.5], [98.0, 59.5]],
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

      /* 右（音符 phonetic）：刷新済みの雫型盛り土塊＋底横棒「土」 [97..153, 25..137] */
      var phoB = createBuilder('sha_p_');
      phoB.addShapes(R.buildWithBox(
        R.earthMoundRig,
        'sha_er_',
        [97.0, 25.0, 153.0, 137.0],
        {},
        { keepAspect: false, maxStretch: 1.55, zRange: [0.54, 0.94] }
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
        R.earthMoundClassicRig,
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
      /* 外枠上〜左（意符 semantic）：左縦壁が長く垂れる片流れ屋根「广」 */
      var semB = createBuilder('hir_s_');
      semB.addShapes(R.buildWithBox(
        R.cliffRoofMadareRig,
        'hir_md_',
        [53.5, 24.5, 142.0, 171.0],
        {},
        { keepAspect: false, maxStretch: 1.55, zRange: [0.12, 0.44] }
      ));

      /* 内側右下（音符 phonetic）：旧字「廣」の音符「黄」の小篆骨格
       * 上部の飾り結び（廿）＋中央の丸く輝く黄色い玉飾り環（佩玉）＋下へハの字に垂れる飾り紐脚（八） */
      var phoB = createBuilder('hir_p_');
      var cx = 110.2;

      /* 1) 下部（y≈130..168）：佩玉から下へハの字に垂れる飾り紐脚2本 */
      var cordL = ribbonFromSpine([
        [cx - 12.0, 130.0, 5.2],
        [cx - 19.0, 149.0, 4.6],
        [cx - 26.0, 166.5, 3.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.8 });
      phoB.addPolygon({
        id: 'huang_tassel_l',
        z: 0.52,
        points: cordL.points,
        spine: cordL.spine,
        fill: PAL.clothWarm,
        fill2: PAL.clothWarm2,
        stroke: PAL.ink,
        strokeWidth: 1.85,
        material: 'cloth',
        inflate: 0.46,
        maxRadius: 7,
        textureAngle: 1.9,
        inkRole: 'main'
      });

      var cordR = ribbonFromSpine([
        [cx + 12.0, 130.0, 5.2],
        [cx + 19.0, 149.0, 4.6],
        [cx + 26.0, 166.5, 3.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.8 });
      phoB.addPolygon({
        id: 'huang_tassel_r',
        z: 0.54,
        points: cordR.points,
        spine: cordR.spine,
        fill: PAL.clothWarm,
        fill2: PAL.clothWarm2,
        stroke: PAL.ink,
        strokeWidth: 1.85,
        material: 'cloth',
        inflate: 0.46,
        maxRadius: 7,
        textureAngle: 1.24,
        inkRole: 'main'
      });

      /* 2) 上部（y≈46..84）：小篆「黄」の上部飾り結び（左右の立て飾り2本＋水平飾り横棒） */
      var crestL = ribbonFromSpine([
        [cx - 14.5, 47.5, 4.4],
        [cx - 14.0, 64.0, 4.8],
        [cx - 12.0, 82.0, 4.4]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'huang_crest_l',
        z: 0.58,
        points: crestL.points,
        spine: crestL.spine,
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.8,
        material: 'gold',
        inflate: 0.46,
        maxRadius: 6,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      var crestR = ribbonFromSpine([
        [cx + 14.5, 47.5, 4.4],
        [cx + 14.0, 64.0, 4.8],
        [cx + 12.0, 82.0, 4.4]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'huang_crest_r',
        z: 0.60,
        points: crestR.points,
        spine: crestR.spine,
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.8,
        material: 'gold',
        inflate: 0.46,
        maxRadius: 6,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 上部飾り結びの横貫（x≈73..148） */
      var topBar = ribbonFromSpine([
        [74.0, 67.5, 5.2],
        [cx, 65.5, 5.8],
        [146.5, 67.5, 5.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'huang_knot_bar',
        z: 0.66,
        points: topBar.points,
        spine: topBar.spine,
        fill: PAL.clothWarm,
        fill2: PAL.clothWarm2,
        stroke: PAL.ink,
        strokeWidth: 1.95,
        material: 'cloth',
        inflate: 0.48,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 佩玉を吊る中央の金結び玉 */
      phoB.addPolygon({
        id: 'huang_knot_bead',
        z: 0.70,
        points: ellipsePolygon(cx, 79.0, 7.2, 5.2, 0, 18),
        fill: PAL.goldHi,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.45,
        material: 'gold',
        inflate: 0.46,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 3) 中央（y≈84..134）：丸く輝く黄色い玉飾り環（佩玉・璧） */
      phoB.addPolygon({
        id: 'waist_jade_ring',
        z: 0.78,
        points: circlePolygon(cx, 108.5, 24.5, 30),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'gold',
        inflate: 0.68,
        maxRadius: 15,
        textureAngle: 0,
        inkRole: 'main'
      });
      phoB.addPolygon({
        id: 'waist_jade_inner',
        z: 0.82,
        points: circlePolygon(cx, 108.5, 16.5, 24),
        fill: PAL.goldHi,
        fill2: PAL.gold,
        opacity: 0.78,
        stroke: PAL.inkSoft,
        strokeWidth: 1.25,
        material: 'gold',
        inflate: 0.40,
        maxRadius: 9,
        textureAngle: 0,
        inkRole: 'detail'
      });
      phoB.addPolygon({
        id: 'waist_jade_hole',
        z: 0.86,
        points: circlePolygon(cx, 108.5, 6.2, 20),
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

      /* 佩玉の十字彫り格子線（小篆「黄」中央の田状紋）と艶ハイライト */
      phoB.addPolyline({
        id: 'jade_cross_h',
        z: 0.90,
        points: [[cx - 21.0, 108.5], [cx + 21.0, 108.5]],
        taper: [0.75, 0.75],
        stroke: PAL.woodDark,
        strokeWidth: 1.35,
        opacity: 0.76,
        material: 'gold',
        carve: -0.30,
        inkRole: 'detail'
      });
      phoB.addPolyline({
        id: 'jade_cross_v',
        z: 0.91,
        points: [[cx, 87.5], [cx, 129.5]],
        taper: [0.75, 0.75],
        stroke: PAL.woodDark,
        strokeWidth: 1.35,
        opacity: 0.76,
        material: 'gold',
        carve: -0.30,
        inkRole: 'detail'
      });
      phoB.addPolyline({
        id: 'jade_rim_hi',
        z: 0.93,
        points: sampleOpenSpline([[cx - 17.0, 96.0], [cx - 12.0, 90.0], [cx - 4.0, 88.0]], 3),
        taper: [0.6, 0.3],
        stroke: PAL.white,
        strokeWidth: 1.35,
        opacity: 0.85,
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
   * 16. 弓（象形・甲骨文原典：左に二重弯曲の木製弓身、右に上下の弓弭を結ぶピンと張った弦）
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

      /* 右側（x≈116..123）：上下の弓弭を結んでピンと張られた弦 */
      b.addPolyline({
        id: 'bow_string',
        z: 0.20,
        points: [[119.5, 27.0], [122.0, 100.0], [119.5, 173.0]],
        taper: [0.9, 0.9],
        stroke: PAL.inkSoft,
        strokeWidth: 1.85,
        opacity: 0.90,
        material: 'cloth',
        carve: 0.15,
        inkRole: 'main'
      });

      /* 左側（x≈76..106）：中央握り部がくびれて上下がしなやかに反り返る二重弯曲の木製弓身 */
      var bowLimb = ribbonFromSpine([
        [119.5, 26.0, 3.4],
        [93.0, 38.0, 5.2],
        [81.5, 62.0, 5.8],
        [100.5, 100.0, 6.2],
        [81.5, 138.0, 5.8],
        [93.0, 162.0, 5.2],
        [119.5, 174.0, 3.4]
      ], { samplesPerSeg: 5, capStart: 'pointed', capEnd: 'pointed', tipStartLen: 2.8, tipEndLen: 2.8 });
      b.addPolygon({
        id: 'bow_body',
        z: 0.42,
        points: bowLimb.points,
        spine: bowLimb.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.25,
        material: 'wood',
        inflate: 0.58,
        maxRadius: 10,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 中央くびれ部の握り革（握り革巻き） */
      b.addPolygon({
        id: 'bow_grip',
        z: 0.58,
        points: roundedRectPolygon(92.5, 87.5, 15.0, 25.0, 4.8, 24),
        fill: PAL.clothWarm,
        fill2: PAL.clothWarm2,
        stroke: PAL.ink,
        strokeWidth: 1.75,
        material: 'cloth',
        inflate: 0.48,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 上下の弓弭（ゆはず）金輪 */
      b.addPolygon({
        id: 'nock_top',
        z: 0.64,
        points: circlePolygon(118.8, 27.0, 4.0, 18),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.4,
        material: 'gold',
        inflate: 0.42,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'nock_bot',
        z: 0.66,
        points: circlePolygon(118.8, 173.0, 4.0, 18),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.4,
        material: 'gold',
        inflate: 0.42,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 握り革の巻き筋と木弓のハイライト・弦の艶 */
      var wrapYs = [93.0, 100.0, 107.0];
      for (var wi = 0; wi < wrapYs.length; wi++) {
        b.addPolyline({
          id: 'grip_wrap_' + wi,
          z: 0.76 + wi * 0.02,
          points: [[93.5, wrapYs[wi]], [106.5, wrapYs[wi] - 1.5]],
          taper: [0.8, 0.8],
          stroke: PAL.goldHi,
          strokeWidth: 1.15,
          opacity: 0.84,
          material: 'cloth',
          carve: 0.22,
          inkRole: 'detail'
        });
      }
      b.addPolyline({
        id: 'bow_wood_hi',
        z: 0.84,
        points: sampleOpenSpline([[96.0, 39.0], [83.5, 62.0], [97.0, 86.0]], 4),
        taper: [0.6, 0.35],
        stroke: PAL.woodHi,
        strokeWidth: 1.25,
        opacity: 0.76,
        material: 'wood',
        carve: 0.25,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'string_hi',
        z: 0.88,
        points: [[120.2, 34.0], [122.6, 100.0], [120.2, 166.0]],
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
   * 18. 刀（象形・甲骨文原典：柄頭・斜めの背峰から切っ先へ「く」の字に反った古式の片刃小刀）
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

      /* 上端の環頭（古式青銅小刀の柄頭丸環） */
      b.addPolygon({
        id: 'ring_pommel',
        z: 0.24,
        points: ellipsePolygon(95.5, 25.0, 6.8, 6.0, -0.25, 22),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.85,
        material: 'gold',
        inflate: 0.48,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'ring_pommel_hole',
        z: 0.28,
        points: circlePolygon(95.5, 25.0, 2.5, 16),
        fill: PAL.paper,
        fill2: PAL.earthLight,
        stroke: PAL.ink,
        strokeWidth: 1.15,
        material: 'wood',
        inflate: 0.16,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 上部から斜め右下へ傾く古式小刀の柄（茎） */
      var hilt = ribbonFromSpine([
        [97.0, 30.0, 4.8],
        [103.5, 45.0, 5.2],
        [108.5, 60.0, 5.6]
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
        textureAngle: 1.25,
        inkRole: 'main'
      });

      /* 「く」の字（弓なり）にしなやかに反った古式の青銅／鋼の片刃刀身
       * 右外縁：斜めに張り出す背峰（[115, 64]→[117.5, 102]→[109, 144]→[86.5, 180.5]）
       * 左内縁：弓なりに切れ込む片刃（[98, 62]→[99, 98]→[90, 142]→[86.5, 180.5]） */
      var bladePts = sampleClosedSpline([
        [101.0, 58.0],
        [114.5, 62.0],
        [117.5, 100.0],
        [110.5, 142.0],
        [87.5, 180.5],
        [84.5, 162.0],
        [93.0, 128.0],
        [98.0, 94.0]
      ], 5);
      b.addPolygon({
        id: 'knife_blade',
        z: 0.44,
        points: bladePts,
        spine: [
          [108.0, 66.0, 6.2],
          [108.5, 102.0, 8.8],
          [100.5, 142.0, 6.6],
          [88.5, 174.0, 2.8]
        ],
        fill: PAL.silver,
        fill2: EXTRA.bronzeMid,
        stroke: PAL.ink,
        strokeWidth: 2.15,
        material: 'gold',
        inflate: 0.54,
        maxRadius: 10,
        textureAngle: 1.65,
        inkRole: 'main'
      });

      /* 右外縁の厚みある背峰（むね）の青銅帯 */
      var backRidge = ribbonFromSpine([
        [112.5, 62.0, 2.8],
        [115.5, 100.0, 3.0],
        [108.5, 142.0, 2.4],
        [89.0, 176.0, 1.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.4 });
      b.addPolygon({
        id: 'blade_spine_band',
        z: 0.52,
        points: backRidge.points,
        spine: backRidge.spine,
        fill: EXTRA.bronzeMid,
        fill2: EXTRA.bronzeDark,
        stroke: PAL.ink,
        strokeWidth: 1.3,
        material: 'gold',
        inflate: 0.40,
        maxRadius: 5,
        textureAngle: 1.65,
        inkRole: 'detail'
      });

      /* 柄元の青銅鍔金具（ハバキ） */
      b.addPolygon({
        id: 'knife_collar',
        z: 0.58,
        points: sampleClosedSpline([
          [98.0, 56.0],
          [116.5, 59.5],
          [115.0, 67.0],
          [96.5, 63.5]
        ], 4),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.65,
        material: 'gold',
        inflate: 0.46,
        maxRadius: 5,
        textureAngle: 0.18,
        inkRole: 'main'
      });

      /* 刃側の研ぎ面（ベベル帯） */
      var bevelPts = sampleClosedSpline([
        [101.0, 74.0],
        [106.5, 100.0],
        [100.0, 138.0],
        [87.5, 175.0],
        [86.5, 158.0],
        [94.5, 126.0],
        [99.0, 94.0]
      ], 4);
      b.addPolygon({
        id: 'blade_bevel',
        z: 0.62,
        points: bevelPts,
        fill: EXTRA.stoneHi,
        fill2: PAL.silver,
        opacity: 0.80,
        stroke: null,
        strokeWidth: 0,
        material: 'gold',
        inflate: 0.28,
        maxRadius: 6,
        textureAngle: 1.65,
        inkRole: 'detail'
      });

      /* 刃紋（波線）・刃先光沢・柄巻き紐 */
      b.addPolyline({
        id: 'blade_hamon',
        z: 0.70,
        points: sampleOpenSpline([
          [104.5, 76.0],
          [103.0, 96.0],
          [106.0, 114.0],
          [100.0, 134.0],
          [96.5, 152.0],
          [89.5, 170.0]
        ], 4),
        taper: [0.8, 0.3],
        stroke: PAL.stoneDark,
        strokeWidth: 1.2,
        opacity: 0.76,
        material: 'gold',
        carve: -0.28,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'blade_edge_hi',
        z: 0.74,
        points: sampleOpenSpline([[98.5, 92.0], [94.5, 126.0], [87.5, 166.0]], 4),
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
        z: 0.78,
        points: [[97.5, 39.0], [107.0, 41.5], [100.5, 48.0], [110.0, 50.5]],
        taper: [0.7, 0.7],
        stroke: PAL.clothWarm,
        strokeWidth: 1.25,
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
      stage1Label: '金文',
      officialMemo: '木の小舟（舟）の意味と、山あいのくぼ地と水たまり（㕣）の音を合わせた字'
    },
    phonoParts: function () {
      /* 左（意符 semantic）：縦立ちの丸木舟・木舟「舟」 */
      var semB = createBuilder('fun_s_');
      semB.addShapes(R.buildWithBox(
        R.boatRig,
        'fun_bt_',
        [25.0, 25.4, 73.0, 142.8],
        {},
        { keepAspect: false, maxStretch: 1.45, zRange: [0.16, 0.48] }
      ));

      /* 右（音符 phonetic）：金文「㕣」（上段に左右ハの字に分かれて流れる水筋・渓谷の開き「八」＋下段に四角みある器口・窪み「口」） */
      var phoB = createBuilder('fun_p_');

      /* 上段（y≈40..102）：左右へハの字（/ \）に開く渓谷岸と分かれ流れる水筋「八」 */
      var canyonL = ribbonFromSpine([
        [121.0, 41.0, 6.2],
        [105.0, 71.0, 7.6],
        [86.0, 99.0, 6.0]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 3.4 });
      phoB.addPolygon({
        id: 'valley_open_l',
        z: 0.54,
        points: canyonL.points,
        spine: canyonL.spine,
        fill: PAL.mountainLight,
        fill2: PAL.mountainDark,
        stroke: PAL.ink,
        strokeWidth: 2.15,
        material: 'foliage',
        inflate: 0.54,
        maxRadius: 11,
        textureAngle: 2.15,
        inkRole: 'main'
      });

      var canyonR = ribbonFromSpine([
        [138.0, 41.0, 6.2],
        [154.0, 71.0, 7.6],
        [173.0, 99.0, 6.0]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 3.4 });
      phoB.addPolygon({
        id: 'valley_open_r',
        z: 0.56,
        points: canyonR.points,
        spine: canyonR.spine,
        fill: PAL.mountainLight,
        fill2: PAL.mountainDark,
        stroke: PAL.ink,
        strokeWidth: 2.15,
        material: 'foliage',
        inflate: 0.54,
        maxRadius: 11,
        textureAngle: 0.99,
        inkRole: 'main'
      });

      /* 渓谷の斜岸に沿ってハの字に分かれて流れる澄んだ水筋2本 */
      var streamL = ribbonFromSpine([
        [123.5, 48.0, 3.2],
        [111.5, 74.0, 3.8],
        [98.0, 100.0, 3.4]
      ], { samplesPerSeg: 4, capStart: 'pointed', capEnd: 'round', tipStartLen: 2.4 });
      phoB.addPolygon({
        id: 'valley_water_l',
        z: 0.62,
        points: streamL.points,
        spine: streamL.spine,
        fill: PAL.waterLight,
        fill2: PAL.waterMid,
        stroke: PAL.inkSoft,
        strokeWidth: 1.35,
        material: 'cloth',
        inflate: 0.40,
        maxRadius: 6,
        textureAngle: 2.1,
        inkRole: 'main'
      });

      var streamR = ribbonFromSpine([
        [135.5, 48.0, 3.2],
        [147.5, 74.0, 3.8],
        [161.0, 100.0, 3.4]
      ], { samplesPerSeg: 4, capStart: 'pointed', capEnd: 'round', tipStartLen: 2.4 });
      phoB.addPolygon({
        id: 'valley_water_r',
        z: 0.64,
        points: streamR.points,
        spine: streamR.spine,
        fill: PAL.waterLight,
        fill2: PAL.waterMid,
        stroke: PAL.inkSoft,
        strokeWidth: 1.35,
        material: 'cloth',
        inflate: 0.40,
        maxRadius: 6,
        textureAngle: 1.04,
        inkRole: 'main'
      });

      /* 下段（y≈108..173）：水を受ける四角みのある器口・窪み「口」 */
      phoB.addPolygon({
        id: 'basin_mouth_outer',
        z: 0.70,
        points: roundedRectPolygon(94.0, 108.0, 71.0, 65.0, 12.0, 32),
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

      phoB.addPolygon({
        id: 'basin_mouth_water',
        z: 0.78,
        points: roundedRectPolygon(106.5, 120.5, 46.0, 40.0, 7.0, 26),
        fill: PAL.waterMid,
        fill2: PAL.waterDeep,
        stroke: PAL.ink,
        strokeWidth: 1.65,
        material: 'cloth',
        inflate: 0.34,
        maxRadius: 11,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 水面の波紋と渓谷ハイライト */
      phoB.addPolyline({
        id: 'water_ripple_1',
        z: 0.86,
        points: sampleOpenSpline([[112.0, 134.0], [129.5, 137.5], [147.0, 134.0]], 4),
        taper: [0.55, 0.55],
        stroke: PAL.waterFoam,
        strokeWidth: 1.35,
        opacity: 0.86,
        material: 'cloth',
        carve: 0.25,
        inkRole: 'detail'
      });
      phoB.addPolyline({
        id: 'water_ripple_2',
        z: 0.88,
        points: sampleOpenSpline([[117.0, 148.5], [129.5, 151.0], [142.0, 148.5]], 3),
        taper: [0.5, 0.5],
        stroke: PAL.waterFoam,
        strokeWidth: 1.15,
        opacity: 0.78,
        material: 'cloth',
        carve: 0.22,
        inkRole: 'detail'
      });
      phoB.addPolyline({
        id: 'basin_rim_hi',
        z: 0.90,
        points: [[103.0, 113.0], [156.0, 113.0]],
        taper: [0.6, 0.6],
        stroke: PAL.woodHi,
        strokeWidth: 1.3,
        opacity: 0.76,
        material: 'wood',
        carve: 0.24,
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
      /* 左（意符 semantic）：小 1「糸」直系の刷新済み絹糸の束「糸」 */
      var semB = createBuilder('kam_s_');
      semB.addShapes(R.buildWithBox(
        R.silkSkeinRig,
        'kam_sl_',
        [53.6, 23.8, 96.0, 173.2],
        {},
        { keepAspect: false, maxStretch: 1.4, zRange: [0.14, 0.48] }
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
      /* 左（意符 semantic）：刷新済み絹糸の束「糸」（透過ループが綺麗に出る比率） */
      var semB = createBuilder('hos_s_');
      semB.addShapes(R.buildWithBox(
        R.silkSkeinRig,
        'hos_sl_',
        [53.6, 25.2, 92.8, 174.8],
        {},
        { keepAspect: false, maxStretch: 1.4, zRange: [0.14, 0.48] }
      ));

      /* 右（音符 phonetic）：小篆「囟（しん：赤子の頭蓋の泉門）」
       * 上部にわずかな突起を持つ丸みある頭蓋枠の内部に、斜め十字「×」と菱形の繊細な網目格子 */
      var phoB = createBuilder('hos_p_');
      var cx = 121.5;

      /* 1) 上部のわずかな突起（小篆「囟」の頂部ノ画 y≈33..54） */
      var crownTip = ribbonFromSpine([
        [cx - 3.5, 55.0, 4.0],
        [cx + 1.5, 43.5, 3.6],
        [cx + 7.5, 34.0, 2.2]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.2 });
      phoB.addPolygon({
        id: 'xin_top_tuft',
        z: 0.54,
        points: crownTip.points,
        spine: crownTip.spine,
        fill: EXTRA.boneMid,
        fill2: EXTRA.boneDark,
        stroke: PAL.ink,
        strokeWidth: 1.8,
        material: 'beak',
        inflate: 0.44,
        maxRadius: 6,
        textureAngle: 1.2,
        inkRole: 'main'
      });

      /* 2) 丸みのある頭蓋外枠（y≈52..147.5, x≈96.5..146.5） */
      var skullOuter = sampleClosedSpline([
        [cx, 52.5],
        [141.5, 65.0],
        [146.3, 100.0],
        [139.5, 136.0],
        [cx, 147.5],
        [103.5, 136.0],
        [96.7, 100.0],
        [101.5, 65.0]
      ], 5);
      phoB.addPolygon({
        id: 'xin_cranium',
        z: 0.60,
        points: skullOuter,
        fill: EXTRA.boneLight,
        fill2: EXTRA.boneMid,
        stroke: PAL.ink,
        strokeWidth: 2.25,
        material: 'beak',
        inflate: 0.66,
        maxRadius: 16,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 頭蓋枠のやや窪んだ内面 */
      var skullInner = sampleClosedSpline([
        [cx, 60.5],
        [135.5, 71.0],
        [139.5, 100.0],
        [133.5, 129.0],
        [cx, 139.0],
        [109.5, 129.0],
        [103.5, 100.0],
        [107.5, 71.0]
      ], 4);
      phoB.addPolygon({
        id: 'xin_inner_plate',
        z: 0.64,
        points: skullInner,
        fill: PAL.paper,
        fill2: EXTRA.boneLight,
        stroke: PAL.inkSoft,
        strokeWidth: 1.3,
        material: 'beak',
        inflate: 0.24,
        maxRadius: 10,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 3) 内部をはっきり貫く斜め十字「×」（2本の交差縫合リボン） */
      var diagA = ribbonFromSpine([
        [104.5, 69.0, 2.4],
        [cx, 100.0, 2.6],
        [138.5, 131.0, 2.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'xin_cross_a',
        z: 0.70,
        points: diagA.points,
        spine: diagA.spine,
        fill: EXTRA.boneDark,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 1.25,
        material: 'beak',
        inflate: 0.30,
        maxRadius: 5,
        textureAngle: 0.78,
        inkRole: 'main'
      });

      var diagB = ribbonFromSpine([
        [138.5, 69.0, 2.4],
        [cx, 100.0, 2.6],
        [104.5, 131.0, 2.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'xin_cross_b',
        z: 0.72,
        points: diagB.points,
        spine: diagB.spine,
        fill: EXTRA.boneDark,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 1.25,
        material: 'beak',
        inflate: 0.30,
        maxRadius: 5,
        textureAngle: 2.35,
        inkRole: 'main'
      });

      /* 4) 中央の菱形泉門（ひよめき） */
      var fontanelle = sampleClosedSpline([
        [cx, 83.0],
        [cx + 12.0, 100.0],
        [cx, 117.0],
        [cx - 12.0, 100.0]
      ], 4);
      phoB.addPolygon({
        id: 'xin_fontanelle',
        z: 0.78,
        points: fontanelle,
        fill: PAL.skin2,
        fill2: EXTRA.boneMid,
        stroke: PAL.ink,
        strokeWidth: 1.55,
        material: 'beak',
        inflate: 0.30,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 5) 菱形の繊細な網目格子線（小篆「囟」の格子縫合紋） */
      var latticeEdges = [
        { id: 'mesh_tl', pts: [[cx, 62.5], [104.5, 100.0]] },
        { id: 'mesh_tr', pts: [[cx, 62.5], [138.5, 100.0]] },
        { id: 'mesh_bl', pts: [[104.5, 100.0], [cx, 137.5]] },
        { id: 'mesh_br', pts: [[138.5, 100.0], [cx, 137.5]] },
        { id: 'mesh_mid_v', pts: [[cx, 85.0], [cx, 115.0]] },
        { id: 'mesh_mid_h', pts: [[cx - 10.0, 100.0], [cx + 10.0, 100.0]] }
      ];
      for (var li = 0; li < latticeEdges.length; li++) {
        phoB.addPolyline({
          id: latticeEdges[li].id,
          z: 0.82 + li * 0.015,
          points: latticeEdges[li].pts,
          taper: [0.8, 0.8],
          stroke: PAL.inkSoft,
          strokeWidth: 1.25,
          opacity: 0.84,
          material: 'beak',
          carve: -0.32,
          inkRole: 'detail'
        });
      }

      /* 頭蓋外枠の光沢ハイライト */
      phoB.addPolyline({
        id: 'xin_hi',
        z: 0.93,
        points: sampleOpenSpline([[110.0, 58.0], [100.0, 82.0], [100.5, 112.0]], 4),
        taper: [0.55, 0.3],
        stroke: PAL.white,
        strokeWidth: 1.3,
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
      /* 左（意符 semantic）：刷新済み絹糸の束「糸」（引き伸ばしを抑えて透過ループと下3本房を美しく見せる） */
      var semB = createBuilder('sen_s_');
      semB.addShapes(R.buildWithBox(
        R.silkSkeinRig,
        'sen_sl_',
        [54.0, 20.4, 83.5, 179.6],
        {},
        { keepAspect: false, maxStretch: 1.55, zRange: [0.12, 0.44] }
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
      stage1Label: '金文',
      officialMemo: '糸を組み合わせる（糸）意味と、供物を重ね積む祭卓（且）の音を合わせた字'
    },
    phonoParts: function () {
      /* 左（意符 semantic）：刷新済み絹糸の束「糸」 */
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
      /* 左（意符 semantic）：3箇所の括り紐を藍・朱・金に染め分けた刷新済み絹糸の束「糸」 */
      var semB = createBuilder('e_s_');
      semB.addShapes(R.buildWithBox(
        R.silkSkeinRig,
        'e_sl_',
        [51.6, 25.6, 88.5, 174.4],
        { tieColors: [['#3b6ea5', '#1f426b'], [PAL.vermilion, PAL.vermilion2], [PAL.gold, PAL.gold2]] },
        { keepAspect: false, maxStretch: 1.45, zRange: [0.14, 0.46] }
      ));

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
   * 26. 画（会意・旧字「畫」：上半に筆を握る右手「聿」＋下半に境界枠付きの田畑「田」）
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

      /* 下半外周（y≈104..174）：筆で引きめぐらせた外周境界枠線（左・右・下・上区切り線） */
      var borderTop = ribbonFromSpine([
        [54.0, 106.5, 3.8],
        [100.0, 106.5, 4.2],
        [146.0, 106.5, 3.8]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'boundary_top',
        z: 0.15,
        points: borderTop.points,
        spine: borderTop.spine,
        fill: PAL.inkSoft,
        fill2: PAL.inkDeep,
        stroke: PAL.ink,
        strokeWidth: 1.4,
        material: 'wood',
        inflate: 0.34,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'main'
      });

      var borderL = ribbonFromSpine([
        [54.0, 106.5, 4.2],
        [54.0, 140.0, 4.4],
        [55.0, 170.5, 4.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'boundary_left',
        z: 0.17,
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
        [146.0, 106.5, 4.2],
        [146.0, 140.0, 4.4],
        [145.0, 170.5, 4.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'boundary_right',
        z: 0.18,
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
        [54.0, 170.5, 4.4],
        [100.0, 170.5, 4.6],
        [146.0, 170.5, 4.4]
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

      /* 下半内側：外周境界枠に囲まれて十字に区画された田畑「田」 */
      b.addShapes(R.buildWithBox(
        R.riceFieldRig,
        'ga_fd_',
        [63.0, 111.0, 137.0, 163.0],
        {},
        { keepAspect: false, maxStretch: 1.45, zRange: [0.26, 0.54] }
      ));

      /* 上半（y≈25..104）：新設の古文字忠実版「聿」（縦の筆をしっかり握る横向き右手） */
      b.addShapes(R.buildWithBox(
        R.brushHandAncientRig,
        'ga_br_',
        [54.0, 25.2, 146.0, 105.0],
        {},
        { keepAspect: true, zRange: [0.58, 0.94] }
      ));

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 27. 図（会意・金文「圖」：四隅が大きく丸い領地の外囲いリボン＋上下対称感のある穀倉「啚」）
   * Stage 1 BBox: [32.2, 26.4, 165.9, 174.8] (133.7×148.4) 中心 (99.1, 100.6)
   * ========================================================================== */
  P.registerChar('図', {
    meta: {
      grade: 2,
      group: 'life',
      kind: 'compound',
      stage1Label: '金文',
      officialMemo: '領地の囲い（囗）の中に、屋根と壁を備えた穀物倉（啚）を描き収めた地図の字'
    },
    build: function () {
      var b = createBuilder('zu_');
      var cx = 99.1;

      /* 四隅が大きく丸みを帯びた領地の外囲いリボン（金文「圖」の柔らかな環状囲い） */
      var rimTop = ribbonFromSpine([
        [43.0, 56.0, 6.4],
        [60.0, 34.0, 7.0],
        [cx, 31.0, 7.2],
        [138.0, 34.0, 7.0],
        [155.0, 56.0, 6.4]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'domain_rim_top',
        z: 0.16,
        points: rimTop.points,
        spine: rimTop.spine,
        fill: PAL.stoneMid,
        fill2: PAL.stoneDark,
        stroke: PAL.ink,
        strokeWidth: 2.15,
        material: 'wood',
        inflate: 0.50,
        maxRadius: 10,
        textureAngle: 0,
        inkRole: 'main'
      });

      var rimBot = ribbonFromSpine([
        [43.0, 145.0, 6.4],
        [60.0, 167.0, 7.0],
        [cx, 170.0, 7.2],
        [138.0, 167.0, 7.0],
        [155.0, 145.0, 6.4]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'domain_rim_bot',
        z: 0.18,
        points: rimBot.points,
        spine: rimBot.spine,
        fill: PAL.stoneMid,
        fill2: PAL.stoneDark,
        stroke: PAL.ink,
        strokeWidth: 2.15,
        material: 'wood',
        inflate: 0.50,
        maxRadius: 10,
        textureAngle: 0,
        inkRole: 'main'
      });

      var rimLeft = ribbonFromSpine([
        [49.0, 44.0, 6.4],
        [37.5, 72.0, 6.8],
        [36.8, 100.6, 7.0],
        [37.5, 129.0, 6.8],
        [49.0, 157.0, 6.4]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'domain_rim_left',
        z: 0.22,
        points: rimLeft.points,
        spine: rimLeft.spine,
        fill: PAL.stoneMid,
        fill2: PAL.stoneDark,
        stroke: PAL.ink,
        strokeWidth: 2.15,
        material: 'wood',
        inflate: 0.50,
        maxRadius: 10,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      var rimRight = ribbonFromSpine([
        [149.2, 44.0, 6.4],
        [160.7, 72.0, 6.8],
        [161.4, 100.6, 7.0],
        [160.7, 129.0, 6.8],
        [149.2, 157.0, 6.4]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'domain_rim_right',
        z: 0.24,
        points: rimRight.points,
        spine: rimRight.spine,
        fill: PAL.stoneMid,
        fill2: PAL.stoneDark,
        stroke: PAL.ink,
        strokeWidth: 2.15,
        material: 'wood',
        inflate: 0.50,
        maxRadius: 10,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 領地内の淡い区画地（detail） */
      b.addPolygon({
        id: 'map_ground',
        z: 0.30,
        points: roundedRectPolygon(48.0, 42.0, 102.0, 117.0, 26.0, 32),
        fill: PAL.paper,
        fill2: PAL.earthLight,
        opacity: 0.34,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.14,
        maxRadius: 12,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 内側「啚」下段（y≈101..155）：二重囲いの堅固な穀物倉（回状：外倉壁＋内倉室） */
      b.addPolygon({
        id: 'granary_base_outer',
        z: 0.44,
        points: roundedRectPolygon(63.0, 102.0, 72.2, 52.0, 11.0, 28),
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
        z: 0.50,
        points: roundedRectPolygon(77.5, 114.0, 43.2, 28.0, 6.0, 22),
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
        z: 0.54,
        points: sampleClosedSpline([
          [82.5, 139.0],
          [92.0, 124.0],
          [cx, 121.0],
          [106.2, 124.0],
          [115.7, 139.0]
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

      /* 内側「啚」中段（y≈86..98）：上下を繋ぐ仕切り横梁と中央繋ぎ柱 */
      b.addPolygon({
        id: 'granary_divider_post',
        z: 0.60,
        points: roundedRectPolygon(cx - 5.5, 78.0, 11.0, 26.0, 3.0, 18),
        fill: PAL.woodMid,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'wood',
        inflate: 0.40,
        maxRadius: 6,
        textureAngle: 1.57,
        inkRole: 'main'
      });
      var dividerBar = ribbonFromSpine([
        [59.0, 91.5, 4.4],
        [cx, 90.0, 4.8],
        [139.2, 91.5, 4.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'granary_divider',
        z: 0.64,
        points: dividerBar.points,
        spine: dividerBar.spine,
        fill: EXTRA.roofClay,
        fill2: EXTRA.roofClay2,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'wood',
        inflate: 0.46,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 内側「啚」上段（y≈44..82）：三角屋根と器口（上部の小倉・換気口） */
      b.addPolygon({
        id: 'granary_loft',
        z: 0.72,
        points: roundedRectPolygon(cx - 21.0, 58.0, 42.0, 25.0, 6.0, 24),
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
        z: 0.76,
        points: roundedRectPolygon(cx - 11.5, 64.5, 23.0, 12.5, 3.0, 18),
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

      var topRoof = sampleClosedSpline([
        [cx, 42.0],
        [128.0, 58.0],
        [123.0, 64.5],
        [cx, 60.5],
        [75.2, 64.5],
        [70.2, 58.0]
      ], 4);
      b.addPolygon({
        id: 'granary_roof',
        z: 0.82,
        points: topRoof,
        fill: EXTRA.roofClay,
        fill2: EXTRA.roofClay2,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'wood',
        inflate: 0.54,
        maxRadius: 11,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 外囲いリボンと屋根の光沢ハイライト */
      b.addPolyline({
        id: 'rim_top_hi',
        z: 0.88,
        points: sampleOpenSpline([[56.0, 35.0], [cx, 29.0], [142.0, 35.0]], 4),
        taper: [0.55, 0.55],
        stroke: EXTRA.stoneHi,
        strokeWidth: 1.35,
        opacity: 0.76,
        material: 'wood',
        carve: 0.24,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'granary_roof_hi',
        z: 0.90,
        points: sampleOpenSpline([[77.0, 58.0], [cx, 47.0], [121.0, 58.0]], 4),
        taper: [0.55, 0.55],
        stroke: EXTRA.roofClayHi,
        strokeWidth: 1.3,
        opacity: 0.78,
        material: 'wood',
        carve: 0.25,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
