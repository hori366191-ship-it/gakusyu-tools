/* ============================================================================
 * 漢字の成り立ち（app17）小 2 プロシージャル造形：生き物・人（g2-living.js）
 * ----------------------------------------------------------------------------
 * 担当（生き物・人 27 字）:
 *   単一シーン 23 字:
 *     羽・角・牛・魚・鳥・肉・毛・鳴・科・麦・米・番・食・里・兄・弟・父・母・毎・友・何・自・馬
 *   形声赤青 2 部品シーン 4 字:
 *     茶（艹＋余）・野（里＋予）・姉（女＋𠂔）・妹（女＋未）
 * - Stage 1 古文字の実測 BBox・空間骨格および公式解説のみから和紙図鑑トーンで設計。
 * - ブラウザ（window.App17Procedural / window.App17G2Radicals）および Node 両対応。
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
  var leafPolygon = geom.leafPolygon;
  var teardropPolygon = geom.teardropPolygon;

  /* ポリライン線幅をスキーマ範囲 [0.6, 3.5] へ収める補助 */
  function lineW(v) {
    return round2(clamp(v, 0.6, 3.5));
  }

  /* ポリゴン線幅をスキーマ範囲 [0, 4.0] へ収める補助 */
  function polyW(v) {
    return round2(clamp(v, 0, 4.0));
  }

  /* ==========================================================================
   * 1. 羽（象形・甲骨文原典：2 枚の鳥の羽根が並ぶ形）
   * Stage 1 BBox=[71.5, 28.9, 139.0, 170.3]
   * ========================================================================== */
  P.registerChar('羽', {
    meta: {
      grade: 2,
      group: 'living',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '鳥のつばさに並ぶ2枚の羽根の形'
    },
    build: function () {
      var b = createBuilder('hane_');

      /* 右側の羽根（象牙〜淡黄金の羽弁） */
      R.featherPlumeFullRig(b, {
        idPrefix: 'r',
        zBase: 0.10,
        zSpan: 0.38,
        shaftCtrl: [
          [116.0, 30.5, 1.5],
          [133.5, 64.0, 2.2],
          [132.5, 116.0, 2.3],
          [125.5, 168.5, 1.7]
        ],
        widthL: 20.5,
        widthR: 4.8,
        notchesL: [0.34, 0.68],
        barbCount: 7,
        scale: 0.96,
        fill: PAL.featherCream,
        fill2: PAL.featherCream2,
        shadeFill: PAL.goldHi,
        barbStroke: PAL.gold2,
        strokeWidth: 1.9
      });

      /* 左側の羽根（空色〜和紙白の羽弁、手前側へ重ねる） */
      R.featherPlumeFullRig(b, {
        idPrefix: 'l',
        zBase: 0.52,
        zSpan: 0.42,
        shaftCtrl: [
          [82.5, 31.0, 1.5],
          [99.5, 63.5, 2.2],
          [101.0, 116.5, 2.3],
          [95.0, 168.5, 1.7]
        ],
        widthL: 21.5,
        widthR: 4.8,
        notchesL: [0.33, 0.67],
        barbCount: 7,
        scale: 0.96,
        fill: PAL.featherSky,
        fill2: PAL.featherSky2,
        shadeFill: PAL.birdHi,
        barbStroke: PAL.birdBlue2,
        strokeWidth: 1.9
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 2. 角（象形・甲骨文原典：先が鋭く尖り下へ太く湾曲する 1 本の獣の角）
   * Stage 1 BBox=[62.2, 21.7, 137.6, 178.2]
   * ========================================================================== */
  P.registerChar('角', {
    meta: {
      grade: 2,
      group: 'living',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '動物の頭に生える1本の角の形'
    },
    build: function () {
      var b = createBuilder('tsuno_');

      /* 1) 角本体の大きく湾曲しながら先端へ鋭く尖る輪郭 */
      var hornBody = sampleClosedSpline([
        [118.0, 22.5],
        [126.0, 42.0],
        [126.0, 74.0],
        [128.0, 114.0],
        [135.5, 154.0],
        [124.0, 175.5],
        [92.0, 177.0],
        [65.5, 163.0],
        [66.0, 128.0],
        [74.0, 90.0],
        [88.0, 56.0],
        [104.0, 34.0]
      ], 5);
      b.addPolygon({
        id: 'horn_main',
        z: 0.24,
        points: hornBody,
        spine: [
          [116.0, 28.0, 5.0],
          [104.0, 70.0, 18.0],
          [99.0, 122.0, 26.0],
          [99.0, 164.0, 29.0]
        ],
        fill: PAL.shellLight,
        fill2: PAL.shellMid,
        stroke: PAL.ink,
        strokeWidth: 2.4,
        material: 'beak',
        inflate: 0.72,
        maxRadius: 24,
        textureAngle: 1.4,
        inkRole: 'main'
      });

      /* 2) 右側面に落ちる深い立体陰影帯 */
      var hornShade = sampleClosedSpline([
        [118.0, 30.0],
        [124.0, 62.0],
        [124.0, 112.0],
        [132.0, 152.0],
        [118.0, 168.0],
        [104.0, 166.0],
        [106.0, 118.0],
        [108.0, 68.0]
      ], 4);
      b.addPolygon({
        id: 'horn_shade',
        z: 0.34,
        points: hornShade,
        fill: PAL.shellDark,
        fill2: PAL.earthDark,
        opacity: 0.56,
        stroke: null,
        strokeWidth: 0,
        material: 'beak',
        inflate: 0.28,
        maxRadius: 12,
        textureAngle: 1.45,
        inkRole: 'detail'
      });

      /* 3) 先端の硬質で黒ずんだ角先キャップ */
      var hornTip = sampleClosedSpline([
        [118.0, 22.5],
        [124.0, 38.0],
        [122.0, 56.0],
        [104.0, 52.0],
        [96.0, 46.0],
        [106.0, 32.0]
      ], 4);
      b.addPolygon({
        id: 'horn_tip',
        z: 0.42,
        points: hornTip,
        fill: PAL.earthDark,
        fill2: PAL.hair2,
        opacity: 0.72,
        stroke: PAL.ink,
        strokeWidth: 1.4,
        material: 'beak',
        inflate: 0.42,
        maxRadius: 8,
        textureAngle: 1.1,
        inkRole: 'detail'
      });

      /* 4) 下端の角の断面縁と内腔 */
      b.addPolygon({
        id: 'horn_base_rim',
        z: 0.48,
        points: ellipsePolygon(99.5, 165.0, 33.0, 11.5, 0.14, 28),
        fill: PAL.earthMid,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'wood',
        inflate: 0.42,
        maxRadius: 12,
        textureAngle: 0.14,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'horn_base_hollow',
        z: 0.52,
        points: ellipsePolygon(99.5, 165.5, 22.5, 6.8, 0.14, 24),
        fill: PAL.earthDark,
        fill2: PAL.inkDeep,
        stroke: PAL.ink,
        strokeWidth: 1.4,
        material: 'wood',
        inflate: 0.16,
        maxRadius: 7,
        textureAngle: 0.14,
        inkRole: 'detail'
      });

      /* 5) 角の成長年輪（横方向の節目カーブ 6 本） */
      var rings = [
        [[91.0, 62.0], [107.0, 66.0], [123.0, 64.0]],
        [[82.0, 82.0], [102.0, 88.0], [124.0, 84.0]],
        [[75.0, 102.0], [99.0, 109.0], [125.0, 104.0]],
        [[70.0, 122.0], [98.0, 130.0], [127.0, 124.0]],
        [[68.0, 140.0], [98.0, 149.0], [130.0, 142.0]],
        [[72.0, 152.0], [99.0, 159.0], [129.0, 153.0]]
      ];
      for (var ri = 0; ri < rings.length; ri++) {
        b.addPolyline({
          id: 'horn_ring_' + ri,
          z: 0.60 + ri * 0.03,
          points: sampleOpenSpline(rings[ri], 4),
          taper: [0.55, 0.55],
          stroke: PAL.earthDark,
          strokeWidth: lineW(1.55 + (ri >= 2 && ri <= 4 ? 0.35 : 0)),
          opacity: 0.78,
          material: 'beak',
          carve: -0.38,
          inkRole: 'main'
        });
      }

      /* 6) 左外弧の象牙光沢ハイライトと縦の繊維筋 */
      b.addPolyline({
        id: 'horn_hi',
        z: 0.84,
        points: sampleOpenSpline([
          [109.0, 38.0],
          [92.0, 66.0],
          [79.0, 102.0],
          [74.0, 142.0]
        ], 4),
        taper: [0.55, 0.30],
        stroke: PAL.white,
        strokeWidth: 1.65,
        opacity: 0.80,
        material: 'beak',
        carve: 0.30,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'horn_grain',
        z: 0.88,
        points: sampleOpenSpline([
          [112.0, 58.0],
          [104.0, 98.0],
          [102.0, 146.0]
        ], 4),
        taper: [0.5, 0.5],
        stroke: PAL.shellDark,
        strokeWidth: 1.1,
        opacity: 0.56,
        material: 'beak',
        carve: -0.25,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 3. 牛（象形・甲骨文原典：正面から見た牛の頭と大きく反り立つ両角）
   * Stage 1 BBox=[63.1, 24.5, 136.9, 175.6]
   * ========================================================================== */
  P.registerChar('牛', {
    meta: {
      grade: 2,
      group: 'living',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '正面から見た牛の頭と2本の角の形'
    },
    build: function () {
      var b = createBuilder('ushi_');

      /* 1) 左右に大きく U 字に反り立つ一対の角 */
      var hornL = ribbonFromSpine([
        [88.0, 74.0, 7.6],
        [74.0, 64.0, 6.4],
        [67.5, 45.0, 4.6],
        [66.5, 29.0, 2.2]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 4.0 });
      b.addPolygon({
        id: 'horn_l',
        z: 0.16,
        points: hornL.points,
        spine: hornL.spine,
        fill: PAL.shellLight,
        fill2: PAL.shellMid,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'beak',
        inflate: 0.58,
        maxRadius: 10,
        textureAngle: 1.75,
        inkRole: 'main'
      });

      var hornR = ribbonFromSpine([
        [112.0, 74.0, 7.6],
        [126.0, 64.0, 6.4],
        [132.5, 45.0, 4.6],
        [133.5, 29.0, 2.2]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 4.0 });
      b.addPolygon({
        id: 'horn_r',
        z: 0.18,
        points: hornR.points,
        spine: hornR.spine,
        fill: PAL.shellLight,
        fill2: PAL.shellMid,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'beak',
        inflate: 0.58,
        maxRadius: 10,
        textureAngle: 1.38,
        inkRole: 'main'
      });

      /* 2) 中段左右に張る牛の両耳 */
      var earL = sampleClosedSpline([
        [82.0, 86.0],
        [68.0, 84.0],
        [63.5, 94.0],
        [71.0, 104.0],
        [84.0, 100.0]
      ], 4);
      b.addPolygon({
        id: 'ear_l',
        z: 0.24,
        points: earL,
        fill: PAL.furMid,
        fill2: PAL.furDark,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'hair',
        inflate: 0.46,
        maxRadius: 8,
        textureAngle: 0.1,
        inkRole: 'main'
      });
      var earR = sampleClosedSpline([
        [118.0, 86.0],
        [132.0, 84.0],
        [136.5, 94.0],
        [129.0, 104.0],
        [116.0, 100.0]
      ], 4);
      b.addPolygon({
        id: 'ear_r',
        z: 0.26,
        points: earR,
        fill: PAL.furMid,
        fill2: PAL.furDark,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'hair',
        inflate: 0.46,
        maxRadius: 8,
        textureAngle: -0.1,
        inkRole: 'main'
      });

      /* 3) 正面から見た細長い牛の顔本体 */
      var headPts = sampleClosedSpline([
        [86.0, 68.0],
        [100.0, 64.0],
        [114.0, 68.0],
        [120.0, 96.0],
        [116.0, 134.0],
        [118.0, 160.0],
        [100.0, 174.5],
        [82.0, 160.0],
        [84.0, 134.0],
        [80.0, 96.0]
      ], 5);
      b.addPolygon({
        id: 'ox_head',
        z: 0.40,
        points: headPts,
        spine: [
          [100.0, 74.0, 14.0],
          [100.0, 118.0, 15.0],
          [100.0, 156.0, 16.0]
        ],
        fill: PAL.furLight,
        fill2: PAL.furMid,
        stroke: PAL.ink,
        strokeWidth: 2.3,
        material: 'hair',
        inflate: 0.66,
        maxRadius: 16,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 額の濃い毛並みと鼻筋ハイライト */
      var browTuft = sampleClosedSpline([
        [89.0, 69.0],
        [100.0, 64.5],
        [111.0, 69.0],
        [108.0, 86.0],
        [100.0, 91.0],
        [92.0, 86.0]
      ], 4);
      b.addPolygon({
        id: 'brow_tuft',
        z: 0.50,
        points: browTuft,
        fill: PAL.furDark,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'hair',
        inflate: 0.48,
        maxRadius: 9,
        textureAngle: 1.57,
        inkRole: 'detail'
      });

      var noseBridge = sampleClosedSpline([
        [94.0, 92.0],
        [106.0, 92.0],
        [107.0, 140.0],
        [100.0, 144.0],
        [93.0, 140.0]
      ], 4);
      b.addPolygon({
        id: 'nose_bridge',
        z: 0.54,
        points: noseBridge,
        fill: PAL.shellLight,
        fill2: PAL.furLight,
        opacity: 0.52,
        stroke: null,
        strokeWidth: 0,
        material: 'hair',
        inflate: 0.24,
        maxRadius: 8,
        textureAngle: 1.57,
        inkRole: 'detail'
      });

      /* 4) 下端の大きく丸い鼻づらと 2 つの鼻孔 */
      var muzzle = sampleClosedSpline([
        [84.0, 142.0],
        [100.0, 138.0],
        [116.0, 142.0],
        [120.0, 160.0],
        [100.0, 174.0],
        [80.0, 160.0]
      ], 5);
      b.addPolygon({
        id: 'muzzle',
        z: 0.62,
        points: muzzle,
        fill: PAL.earthLight,
        fill2: PAL.earthMid,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'skin',
        inflate: 0.58,
        maxRadius: 12,
        textureAngle: 0,
        inkRole: 'main'
      });

      b.addPolygon({
        id: 'nostril_l',
        z: 0.72,
        points: ellipsePolygon(91.5, 157.5, 4.4, 3.2, 0.35, 18),
        fill: PAL.earthDark,
        fill2: PAL.inkDeep,
        stroke: PAL.ink,
        strokeWidth: 1.1,
        material: 'hair',
        inflate: 0.18,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'nostril_r',
        z: 0.74,
        points: ellipsePolygon(108.5, 157.5, 4.4, 3.2, -0.35, 18),
        fill: PAL.earthDark,
        fill2: PAL.inkDeep,
        stroke: PAL.ink,
        strokeWidth: 1.1,
        material: 'hair',
        inflate: 0.18,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 5) 静かな博物図鑑調の左右の目（顔側面） */
      b.addPolygon({
        id: 'eye_l',
        z: 0.76,
        points: ellipsePolygon(86.5, 108.0, 4.0, 2.8, 0.2, 18),
        fill: PAL.hair2,
        fill2: PAL.inkDeep,
        stroke: PAL.ink,
        strokeWidth: 1.0,
        material: 'hair',
        inflate: 0.28,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'eye_r',
        z: 0.78,
        points: ellipsePolygon(113.5, 108.0, 4.0, 2.8, -0.2, 18),
        fill: PAL.hair2,
        fill2: PAL.inkDeep,
        stroke: PAL.ink,
        strokeWidth: 1.0,
        material: 'hair',
        inflate: 0.28,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 角の節筋と額の毛流れ */
      b.addPolyline({
        id: 'horn_ring_l',
        z: 0.84,
        points: [[72.0, 56.0], [81.0, 62.0]],
        taper: [0.7, 0.7],
        stroke: PAL.shellDark,
        strokeWidth: 1.2,
        opacity: 0.75,
        material: 'beak',
        carve: -0.3,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'horn_ring_r',
        z: 0.86,
        points: [[128.0, 56.0], [119.0, 62.0]],
        taper: [0.7, 0.7],
        stroke: PAL.shellDark,
        strokeWidth: 1.2,
        opacity: 0.75,
        material: 'beak',
        carve: -0.3,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'nose_ridge_line',
        z: 0.90,
        points: sampleOpenSpline([[100.0, 94.0], [100.0, 118.0], [100.0, 138.0]], 3),
        taper: [0.55, 0.35],
        stroke: PAL.white,
        strokeWidth: 1.25,
        opacity: 0.62,
        material: 'hair',
        carve: 0.25,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 4. 魚（象形・甲骨文原典：頭を真上に向けた縦長の魚、うろこと二股尾びれ）
   * Stage 1 BBox=[42.8, 24.4, 157.2, 175.6]  ※ h > w 必須
   * ========================================================================== */
  P.registerChar('魚', {
    meta: {
      grade: 2,
      group: 'living',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '頭を上にしてうろこと尾びれのある魚の形'
    },
    build: function () {
      var b = createBuilder('sakana_');

      /* 1) 左右に大きく開く胸びれ・背腹びれ（幅を確保しつつ h > w を維持） */
      var finLeft = sampleClosedSpline([
        [74.0, 74.0],
        [52.0, 82.0],
        [45.0, 102.0],
        [58.0, 112.0],
        [74.0, 102.0]
      ], 4);
      b.addPolygon({
        id: 'fin_l',
        z: 0.16,
        points: finLeft,
        fill: PAL.waterMid,
        fill2: PAL.waterDeep,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'feather',
        inflate: 0.42,
        maxRadius: 9,
        textureAngle: 2.4,
        inkRole: 'main'
      });

      var finRight = sampleClosedSpline([
        [126.0, 74.0],
        [148.0, 82.0],
        [155.0, 102.0],
        [142.0, 112.0],
        [126.0, 102.0]
      ], 4);
      b.addPolygon({
        id: 'fin_r',
        z: 0.18,
        points: finRight,
        fill: PAL.waterMid,
        fill2: PAL.waterDeep,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'feather',
        inflate: 0.42,
        maxRadius: 9,
        textureAngle: 0.7,
        inkRole: 'main'
      });

      /* 下側の小さな腹びれ一対 */
      b.addPolygon({
        id: 'pelvic_l',
        z: 0.20,
        points: sampleClosedSpline([[79.0, 116.0], [60.0, 126.0], [66.0, 138.0], [83.0, 132.0]], 4),
        fill: PAL.birdBlue,
        fill2: PAL.birdWing,
        stroke: PAL.ink,
        strokeWidth: 1.7,
        material: 'feather',
        inflate: 0.34,
        maxRadius: 6,
        textureAngle: 2.2,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'pelvic_r',
        z: 0.22,
        points: sampleClosedSpline([[121.0, 116.0], [140.0, 126.0], [134.0, 138.0], [117.0, 132.0]], 4),
        fill: PAL.birdBlue,
        fill2: PAL.birdWing,
        stroke: PAL.ink,
        strokeWidth: 1.7,
        material: 'feather',
        inflate: 0.34,
        maxRadius: 6,
        textureAngle: 0.9,
        inkRole: 'detail'
      });

      /* 2) 下端の二股に分かれた尾びれ（甲骨文「魚」下端の燕尾形） */
      var tailFin = sampleClosedSpline([
        [91.0, 138.0],
        [109.0, 138.0],
        [124.0, 156.0],
        [136.0, 174.0],
        [114.0, 168.0],
        [100.0, 156.0],
        [86.0, 168.0],
        [64.0, 174.0],
        [76.0, 156.0]
      ], 5);
      b.addPolygon({
        id: 'tail_fin',
        z: 0.28,
        points: tailFin,
        fill: PAL.birdCrown,
        fill2: PAL.birdWing2,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'feather',
        inflate: 0.44,
        maxRadius: 10,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 3) 頭を真上に向けた流線型の魚体（y=25..144） */
      var bodyPts = sampleClosedSpline([
        [100.0, 25.5],
        [116.0, 38.0],
        [128.0, 68.0],
        [128.0, 102.0],
        [114.0, 134.0],
        [100.0, 145.0],
        [86.0, 134.0],
        [72.0, 102.0],
        [72.0, 68.0],
        [84.0, 38.0]
      ], 5);
      b.addPolygon({
        id: 'fish_body',
        z: 0.42,
        points: bodyPts,
        spine: [
          [100.0, 34.0, 12.0],
          [100.0, 84.0, 26.0],
          [100.0, 136.0, 10.0]
        ],
        fill: PAL.birdBlue,
        fill2: PAL.birdCrown,
        stroke: PAL.ink,
        strokeWidth: 2.4,
        material: 'feather',
        inflate: 0.72,
        maxRadius: 20,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 魚体中央の銀青の光沢帯 */
      var bellySheen = sampleClosedSpline([
        [100.0, 58.0],
        [114.0, 74.0],
        [114.0, 108.0],
        [100.0, 132.0],
        [86.0, 108.0],
        [86.0, 74.0]
      ], 4);
      b.addPolygon({
        id: 'body_sheen',
        z: 0.48,
        points: bellySheen,
        fill: PAL.waterLight,
        fill2: PAL.silver,
        opacity: 0.56,
        stroke: null,
        strokeWidth: 0,
        material: 'feather',
        inflate: 0.30,
        maxRadius: 12,
        textureAngle: 1.57,
        inkRole: 'detail'
      });

      /* 4) 頭部の鰓蓋（えらぶた）・口先・左右の目 */
      var headCap = sampleClosedSpline([
        [100.0, 25.8],
        [115.0, 39.0],
        [123.0, 58.0],
        [100.0, 65.0],
        [77.0, 58.0],
        [85.0, 39.0]
      ], 4);
      b.addPolygon({
        id: 'head_plate',
        z: 0.56,
        points: headCap,
        fill: PAL.birdCrown,
        fill2: PAL.birdCrown2,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'feather',
        inflate: 0.54,
        maxRadius: 12,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      b.addPolygon({
        id: 'eye_l',
        z: 0.66,
        points: circlePolygon(87.0, 46.5, 4.2, 20),
        fill: PAL.paper,
        fill2: PAL.birdBelly2,
        stroke: PAL.ink,
        strokeWidth: 1.3,
        material: 'feather',
        inflate: 0.30,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'pupil_l',
        z: 0.68,
        points: circlePolygon(86.5, 45.8, 2.2, 16),
        fill: PAL.hair2,
        fill2: PAL.inkDeep,
        stroke: null,
        strokeWidth: 0,
        material: 'hair',
        inflate: 0.36,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'eye_r',
        z: 0.67,
        points: circlePolygon(113.0, 46.5, 4.2, 20),
        fill: PAL.paper,
        fill2: PAL.birdBelly2,
        stroke: PAL.ink,
        strokeWidth: 1.3,
        material: 'feather',
        inflate: 0.30,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'pupil_r',
        z: 0.69,
        points: circlePolygon(113.5, 45.8, 2.2, 16),
        fill: PAL.hair2,
        fill2: PAL.inkDeep,
        stroke: null,
        strokeWidth: 0,
        material: 'hair',
        inflate: 0.36,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 5) 重なるうろこ弧（4 段）と尾びれ・胸びれの筋目 */
      var scaleRows = [
        [[78.0, 76.0], [89.0, 82.0], [100.0, 76.0], [111.0, 82.0], [122.0, 76.0]],
        [[76.0, 92.0], [88.0, 98.5], [100.0, 92.0], [112.0, 98.5], [124.0, 92.0]],
        [[80.0, 108.0], [90.0, 114.0], [100.0, 108.0], [110.0, 114.0], [120.0, 108.0]],
        [[86.0, 122.0], [100.0, 128.0], [114.0, 122.0]]
      ];
      for (var sr = 0; sr < scaleRows.length; sr++) {
        b.addPolyline({
          id: 'scales_' + sr,
          z: 0.74 + sr * 0.025,
          points: sampleOpenSpline(scaleRows[sr], 3),
          taper: [0.55, 0.55],
          stroke: PAL.birdWing2,
          strokeWidth: 1.25,
          opacity: 0.76,
          material: 'feather',
          carve: -0.32,
          inkRole: 'detail'
        });
      }

      /* 尾びれ・胸びれの放射条線 */
      var finRays = [
        [[94.0, 146.0], [74.0, 168.0]],
        [[106.0, 146.0], [126.0, 168.0]],
        [[70.0, 86.0], [52.0, 98.0]],
        [[130.0, 86.0], [148.0, 98.0]]
      ];
      for (var fr = 0; fr < finRays.length; fr++) {
        b.addPolyline({
          id: 'fin_ray_' + fr,
          z: 0.86 + fr * 0.02,
          points: finRays[fr],
          taper: [0.85, 0.28],
          stroke: PAL.waterFoam,
          strokeWidth: 1.1,
          opacity: 0.72,
          material: 'feather',
          carve: 0.22,
          inkRole: 'detail'
        });
      }

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 5. 鳥（象形・甲骨文原典：左向きの小鳥フル版リグ）
   * Stage 1 BBox=[59.9, 24.4, 140.1, 175.6]
   * ========================================================================== */
  P.registerChar('鳥', {
    meta: {
      grade: 2,
      group: 'living',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: 'くちばし・翼・尾羽を持つ鳥の横姿'
    },
    build: function () {
      var b = createBuilder('tori_');
      R.birdSideFullRig(b, {});
      return b.shapes;
    }
  });

  /* ==========================================================================
   * 6. 肉（象形・甲骨文原典：極細縦長の湾曲した赤身切り身＋斜め霜降り筋）
   * Stage 1 BBox=[75.9, 24.4, 124.1, 175.6]  ※ w <= 80 && h >= 110 必須
   * ========================================================================== */
  P.registerChar('肉', {
    meta: {
      grade: 2,
      group: 'living',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '切り分けた肉の塊と脂の筋の形'
    },
    build: function () {
      var b = createBuilder('niku_');

      /* 1) 緩やかに湾曲する縦長の切り身本体（x≈77..123, y≈25..175） */
      var meatOuter = sampleClosedSpline([
        [98.0, 25.0],
        [114.0, 34.0],
        [122.0, 68.0],
        [122.5, 114.0],
        [116.0, 156.0],
        [102.0, 174.5],
        [86.0, 166.0],
        [79.5, 134.0],
        [77.0, 92.0],
        [82.0, 50.0]
      ], 5);
      b.addPolygon({
        id: 'meat_outer',
        z: 0.22,
        points: meatOuter,
        spine: [
          [100.0, 36.0, 14.0],
          [100.0, 96.0, 20.0],
          [100.0, 160.0, 14.0]
        ],
        fill: PAL.vermilion,
        fill2: PAL.vermilion2,
        stroke: PAL.ink,
        strokeWidth: 2.3,
        material: 'flame',
        inflate: 0.68,
        maxRadius: 18,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 2) 左外縁に沿う淡いクリーム色の脂身層 */
      var fatRind = sampleClosedSpline([
        [95.0, 28.0],
        [103.0, 32.0],
        [90.0, 64.0],
        [88.0, 116.0],
        [96.0, 164.0],
        [87.0, 164.0],
        [79.5, 128.0],
        [79.0, 74.0],
        [85.0, 44.0]
      ], 4);
      b.addPolygon({
        id: 'fat_rind',
        z: 0.34,
        points: fatRind,
        fill: PAL.featherCream,
        fill2: PAL.shellLight,
        stroke: PAL.inkSoft,
        strokeWidth: 1.2,
        material: 'skin',
        inflate: 0.38,
        maxRadius: 8,
        textureAngle: 1.57,
        inkRole: 'detail'
      });

      /* 3) 中心の艶やかな赤身断面層 */
      var leanCore = sampleClosedSpline([
        [104.0, 40.0],
        [116.5, 66.0],
        [116.5, 120.0],
        [108.0, 158.0],
        [96.0, 154.0],
        [92.0, 112.0],
        [94.0, 64.0]
      ], 4);
      b.addPolygon({
        id: 'lean_core',
        z: 0.42,
        points: leanCore,
        fill: PAL.clothWarm,
        fill2: PAL.vermilion,
        opacity: 0.78,
        stroke: null,
        strokeWidth: 0,
        material: 'skin',
        inflate: 0.36,
        maxRadius: 10,
        textureAngle: 1.57,
        inkRole: 'detail'
      });

      /* 4) 内部を斜めに走る 2 本の太い霜降り脂筋（甲骨文「肉」の象徴的な斜め筋） */
      var marble1 = ribbonFromSpine([
        [86.0, 74.0, 2.2],
        [101.0, 66.0, 2.6],
        [116.0, 58.0, 1.8]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'marble_band_1',
        z: 0.56,
        points: marble1.points,
        spine: marble1.spine,
        fill: PAL.featherCream,
        fill2: PAL.skinHi,
        stroke: PAL.vermilion2,
        strokeWidth: 1.1,
        material: 'skin',
        inflate: 0.34,
        maxRadius: 5,
        textureAngle: -0.45,
        inkRole: 'main'
      });

      var marble2 = ribbonFromSpine([
        [85.5, 122.0, 2.4],
        [101.5, 113.0, 2.7],
        [117.0, 105.0, 1.9]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'marble_band_2',
        z: 0.60,
        points: marble2.points,
        spine: marble2.spine,
        fill: PAL.featherCream,
        fill2: PAL.skinHi,
        stroke: PAL.vermilion2,
        strokeWidth: 1.1,
        material: 'skin',
        inflate: 0.34,
        maxRadius: 5,
        textureAngle: -0.45,
        inkRole: 'main'
      });

      /* 5) 繊細な赤身繊維・脂の細脈ライン */
      var fibers = [
        [[92.0, 52.0], [104.0, 46.0], [113.0, 42.0]],
        [[90.0, 96.0], [103.0, 88.0], [116.0, 82.0]],
        [[91.0, 144.0], [104.0, 136.0], [114.0, 130.0]]
      ];
      for (var fi = 0; fi < fibers.length; fi++) {
        b.addPolyline({
          id: 'meat_fiber_' + fi,
          z: 0.72 + fi * 0.04,
          points: sampleOpenSpline(fibers[fi], 3),
          taper: [0.65, 0.35],
          stroke: PAL.paper,
          strokeWidth: 1.15,
          opacity: 0.74,
          material: 'skin',
          carve: 0.22,
          inkRole: 'detail'
        });
      }

      /* 右縁の陰影ハイライト */
      b.addPolyline({
        id: 'meat_shade_line',
        z: 0.88,
        points: sampleOpenSpline([[116.0, 44.0], [119.5, 96.0], [112.0, 152.0]], 4),
        taper: [0.6, 0.4],
        stroke: PAL.vermilion2,
        strokeWidth: 1.3,
        opacity: 0.72,
        material: 'flame',
        carve: -0.30,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 7. 毛（象形・金文原典：ふさふさ広がる獣毛・羽毛の房と下へ伸びる毛軸）
   * Stage 1 BBox=[50.4, 27.3, 147.9, 176.9]
   * ========================================================================== */
  P.registerChar('毛', {
    meta: {
      grade: 2,
      group: 'living',
      kind: 'pictograph',
      stage1Label: '金文',
      officialMemo: '柔らかく広がる獣の毛や羽毛の房の形'
    },
    build: function () {
      var b = createBuilder('ke_');

      /* 1) 上段・中段・下段へふさふさ広がる 3 段の柔らかい獣毛房 */
      var tuftTopL = sampleClosedSpline([
        [98.0, 46.0],
        [76.0, 32.0],
        [56.0, 38.0],
        [62.0, 56.0],
        [88.0, 62.0]
      ], 4);
      b.addPolygon({
        id: 'tuft_top_l',
        z: 0.18,
        points: tuftTopL,
        fill: PAL.featherCream,
        fill2: PAL.furLight,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'hair',
        inflate: 0.50,
        maxRadius: 10,
        textureAngle: 2.7,
        inkRole: 'main'
      });

      var tuftTopR = sampleClosedSpline([
        [100.0, 46.0],
        [124.0, 29.0],
        [142.0, 35.0],
        [136.0, 54.0],
        [108.0, 62.0]
      ], 4);
      b.addPolygon({
        id: 'tuft_top_r',
        z: 0.20,
        points: tuftTopR,
        fill: PAL.featherCream,
        fill2: PAL.furLight,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'hair',
        inflate: 0.50,
        maxRadius: 10,
        textureAngle: -0.45,
        inkRole: 'main'
      });

      var tuftMidL = sampleClosedSpline([
        [96.0, 82.0],
        [68.0, 74.0],
        [51.5, 86.0],
        [62.0, 102.0],
        [92.0, 98.0]
      ], 4);
      b.addPolygon({
        id: 'tuft_mid_l',
        z: 0.28,
        points: tuftMidL,
        fill: PAL.furLight,
        fill2: PAL.furMid,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'hair',
        inflate: 0.52,
        maxRadius: 11,
        textureAngle: 2.85,
        inkRole: 'main'
      });

      var tuftMidR = sampleClosedSpline([
        [99.0, 80.0],
        [128.0, 70.0],
        [145.5, 80.0],
        [136.0, 98.0],
        [104.0, 98.0]
      ], 4);
      b.addPolygon({
        id: 'tuft_mid_r',
        z: 0.30,
        points: tuftMidR,
        fill: PAL.furLight,
        fill2: PAL.furMid,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'hair',
        inflate: 0.52,
        maxRadius: 11,
        textureAngle: -0.25,
        inkRole: 'main'
      });

      var tuftLowL = sampleClosedSpline([
        [96.0, 118.0],
        [68.0, 114.0],
        [54.0, 128.0],
        [68.0, 140.0],
        [95.0, 134.0]
      ], 4);
      b.addPolygon({
        id: 'tuft_low_l',
        z: 0.38,
        points: tuftLowL,
        fill: PAL.shellMid,
        fill2: PAL.furMid,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'hair',
        inflate: 0.48,
        maxRadius: 10,
        textureAngle: 2.9,
        inkRole: 'main'
      });

      var tuftLowR = sampleClosedSpline([
        [99.0, 116.0],
        [128.0, 110.0],
        [144.0, 122.0],
        [132.0, 136.0],
        [102.0, 134.0]
      ], 4);
      b.addPolygon({
        id: 'tuft_low_r',
        z: 0.40,
        points: tuftLowR,
        fill: PAL.shellMid,
        fill2: PAL.furMid,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'hair',
        inflate: 0.48,
        maxRadius: 10,
        textureAngle: -0.2,
        inkRole: 'main'
      });

      /* 2) 中央から下へすっと伸び右へ優雅にはねる主毛軸（古文字「毛」の主幹） */
      var mainShaft = ribbonFromSpine([
        [99.0, 30.0, 3.4],
        [97.0, 68.0, 5.2],
        [96.0, 116.0, 5.4],
        [98.0, 152.0, 4.8],
        [114.0, 171.0, 4.2],
        [138.0, 172.0, 3.0],
        [146.5, 162.0, 1.8]
      ], { samplesPerSeg: 5, capStart: 'pointed', capEnd: 'pointed', tipStartLen: 3.0, tipEndLen: 2.5 });
      b.addPolygon({
        id: 'hair_shaft',
        z: 0.56,
        points: mainShaft.points,
        spine: mainShaft.spine,
        fill: PAL.featherShaft,
        fill2: PAL.shellMid,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'feather',
        inflate: 0.52,
        maxRadius: 9,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 3) 各房に繊細な毛並みの筋目（6 本）と軸の艶線 */
      var strands = [
        [[92.0, 50.0], [74.0, 42.0], [61.0, 43.0]],
        [[104.0, 50.0], [122.0, 40.0], [136.0, 40.0]],
        [[91.0, 88.0], [70.0, 84.0], [56.5, 89.0]],
        [[104.0, 86.0], [126.0, 80.0], [140.0, 84.0]],
        [[92.0, 126.0], [72.0, 124.0], [60.0, 129.0]],
        [[104.0, 124.0], [124.0, 120.0], [138.0, 124.0]]
      ];
      for (var si = 0; si < strands.length; si++) {
        b.addPolyline({
          id: 'fur_strand_' + si,
          z: 0.68 + si * 0.03,
          points: sampleOpenSpline(strands[si], 3),
          taper: [0.85, 0.25],
          stroke: PAL.furDark,
          strokeWidth: 1.15,
          opacity: 0.72,
          material: 'hair',
          carve: -0.28,
          inkRole: 'detail'
        });
      }

      b.addPolyline({
        id: 'shaft_hi',
        z: 0.90,
        points: sampleOpenSpline([[97.0, 42.0], [95.0, 96.0], [97.0, 146.0], [116.0, 169.0]], 4),
        taper: [0.65, 0.3],
        stroke: PAL.white,
        strokeWidth: 1.3,
        opacity: 0.78,
        material: 'feather',
        carve: 0.28,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 8. 鳴（会意・部品古文字原典：左に大きく開いた口＋右に左向きで鳴く鳥）
   * Stage 1 BBox=[8.0, 10.0, 192.0, 190.0]
   * ========================================================================== */
  P.registerChar('鳴', {
    meta: {
      grade: 2,
      group: 'living',
      kind: 'ideograph',
      stage1Label: '部品古文字',
      officialMemo: '鳥が口を大きく開けて鳴く様子'
    },
    build: function () {
      var b = createBuilder('naku_');

      /* 左中段：大きく開いた「口」（x=8..78, y=52..134） */
      var mouthShapes = R.buildWithBox(
        R.mouthVesselRig,
        'mth_',
        [8.0, 52.0, 78.0, 134.0],
        { tone: 'skin' },
        { keepAspect: false, maxStretch: 1.25, zRange: [0.06, 0.34] }
      );
      b.addShapes(mouthShapes);

      /* 口とくちばしの間に響くさえずりの空気波紋（細ポリライン 2 本） */
      b.addPolyline({
        id: 'chirp_arc_1',
        z: 0.36,
        points: sampleOpenSpline([[80.0, 44.0], [74.0, 55.0], [79.0, 67.0]], 3),
        taper: [0.45, 0.45],
        stroke: PAL.beak2,
        strokeWidth: 1.4,
        opacity: 0.78,
        material: 'gold',
        carve: 0.2,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'chirp_arc_2',
        z: 0.38,
        points: sampleOpenSpline([[72.0, 40.0], [64.0, 54.0], [71.0, 70.0]], 3),
        taper: [0.4, 0.4],
        stroke: PAL.gold,
        strokeWidth: 1.2,
        opacity: 0.72,
        material: 'gold',
        carve: 0.2,
        inkRole: 'detail'
      });

      /* 右全面：左向きに鳴く「鳥」（フル版リグを右領域へ配置） */
      var birdShapes = R.buildWithBox(
        R.birdSideFullRig,
        'brd_',
        [82.0, 10.0, 192.0, 190.0],
        {},
        { keepAspect: true, zRange: [0.42, 0.96] }
      );
      b.addShapes(birdShapes);

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 9. 科（会意・甲骨/小篆原典：左に実った稲株「禾」＋右に柄つき計量ます「斗」）
   * Stage 1 BBox=[58.7, 25.2, 141.3, 174.8]
   * ========================================================================== */
  P.registerChar('科', {
    meta: {
      grade: 2,
      group: 'living',
      kind: 'ideograph',
      stage1Label: '小篆',
      officialMemo: '穀物の稲（禾）をひしゃく型のます（斗）ではかり分ける形'
    },
    build: function () {
      var b = createBuilder('ka_');

      /* === 左側：実って穂を垂らす稲株「禾」（x=59..102, y=26..174） === */
      var stem = ribbonFromSpine([
        [82.0, 172.0, 3.2],
        [82.0, 122.0, 3.4],
        [83.0, 74.0, 3.0],
        [80.0, 42.0, 2.2]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'grain_stem',
        z: 0.18,
        points: stem.points,
        spine: stem.spine,
        fill: PAL.bambooMid,
        fill2: PAL.bambooDark,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'foliage',
        inflate: 0.44,
        maxRadius: 6,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 左へ重く垂れる黄金の稲穂アーチ */
      var earArch = ribbonFromSpine([
        [82.0, 44.0, 3.5],
        [74.0, 30.0, 5.2],
        [64.5, 36.0, 5.0],
        [60.5, 54.0, 3.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.8 });
      b.addPolygon({
        id: 'grain_ear',
        z: 0.30,
        points: earArch.points,
        spine: earArch.spine,
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.85,
        material: 'gold',
        inflate: 0.56,
        maxRadius: 8,
        textureAngle: 2.2,
        inkRole: 'main'
      });

      /* 稲穂の籾粒 3 粒 */
      var grains = [
        [72.0, 31.0, -0.4],
        [64.5, 39.0, -0.9],
        [62.0, 50.0, -1.2]
      ];
      for (var gi = 0; gi < grains.length; gi++) {
        b.addPolygon({
          id: 'grain_seed_' + gi,
          z: 0.36 + gi * 0.02,
          points: ellipsePolygon(grains[gi][0], grains[gi][1], 4.2, 2.5, grains[gi][2], 16),
          fill: PAL.goldHi,
          fill2: PAL.gold,
          stroke: PAL.ink,
          strokeWidth: 1.1,
          material: 'gold',
          inflate: 0.38,
          maxRadius: 4,
          textureAngle: 0,
          inkRole: 'detail'
        });
      }

      /* 稲の左右の葉と根 */
      b.addPolygon({
        id: 'grain_leaf_l',
        z: 0.24,
        points: leafPolygon({ x: 80.5, y: 88.0, len: 26.0, width: 10.0, angleDeg: 146, bend: 3.0 }),
        fill: PAL.leafMid,
        fill2: PAL.leafDeep,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'foliage',
        inflate: 0.36,
        maxRadius: 6,
        textureAngle: 2.5,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'grain_leaf_r',
        z: 0.26,
        points: leafPolygon({ x: 83.5, y: 88.0, len: 24.0, width: 9.5, angleDeg: 32, bend: -2.8 }),
        fill: PAL.leafFresh,
        fill2: PAL.leafMid,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'foliage',
        inflate: 0.36,
        maxRadius: 6,
        textureAngle: 0.55,
        inkRole: 'main'
      });
      b.addPolyline({
        id: 'grain_root_l',
        z: 0.22,
        points: sampleOpenSpline([[81.0, 158.0], [72.0, 168.0], [64.0, 173.0]], 3),
        taper: [0.85, 0.3],
        stroke: PAL.woodDark,
        strokeWidth: 1.7,
        opacity: 0.88,
        material: 'wood',
        carve: -0.2,
        inkRole: 'main'
      });
      b.addPolyline({
        id: 'grain_root_r',
        z: 0.23,
        points: sampleOpenSpline([[83.0, 158.0], [92.0, 168.0], [99.0, 173.0]], 3),
        taper: [0.85, 0.3],
        stroke: PAL.woodDark,
        strokeWidth: 1.7,
        opacity: 0.88,
        material: 'wood',
        carve: -0.2,
        inkRole: 'main'
      });

      /* === 右側：長い柄のついた木製計量ます「斗」（x=104..141, y=28..174） === */
      var ladleHandle = ribbonFromSpine([
        [127.0, 30.0, 3.8],
        [127.0, 102.0, 4.2],
        [127.0, 172.0, 3.8]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'ladle_handle',
        z: 0.48,
        points: ladleHandle.points,
        spine: ladleHandle.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'wood',
        inflate: 0.52,
        maxRadius: 8,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* ひしゃく・計量ますの横桟と柄の目盛り棒 */
      var measureBar = ribbonFromSpine([
        [104.0, 114.0, 3.4],
        [124.0, 108.0, 3.8],
        [140.0, 104.0, 3.2]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'ladle_bar',
        z: 0.56,
        points: measureBar.points,
        spine: measureBar.spine,
        fill: PAL.woodMid,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 1.7,
        material: 'wood',
        inflate: 0.42,
        maxRadius: 6,
        textureAngle: -0.28,
        inkRole: 'main'
      });

      /* 計量ますの深い木椀（上段）と盛り穀物 */
      var scoopBowl = sampleClosedSpline([
        [105.0, 44.0],
        [122.0, 40.0],
        [139.0, 44.0],
        [136.0, 74.0],
        [122.0, 82.0],
        [108.0, 74.0]
      ], 4);
      b.addPolygon({
        id: 'ladle_bowl',
        z: 0.64,
        points: scoopBowl,
        fill: PAL.woodLight,
        fill2: PAL.woodMid,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'wood',
        inflate: 0.58,
        maxRadius: 11,
        textureAngle: 0,
        inkRole: 'main'
      });

      b.addPolygon({
        id: 'ladle_grain',
        z: 0.72,
        points: ellipsePolygon(122.0, 44.0, 13.5, 5.5, 0, 22),
        fill: PAL.goldHi,
        fill2: PAL.gold,
        stroke: PAL.ink,
        strokeWidth: 1.4,
        material: 'gold',
        inflate: 0.44,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* ますの箍（たが）線と木目ハイライト */
      b.addPolyline({
        id: 'bowl_band',
        z: 0.80,
        points: sampleOpenSpline([[107.0, 62.0], [122.0, 66.0], [137.0, 62.0]], 3),
        taper: [0.7, 0.7],
        stroke: PAL.woodDark,
        strokeWidth: 1.4,
        opacity: 0.78,
        material: 'wood',
        carve: -0.32,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'handle_hi',
        z: 0.84,
        points: [[125.0, 86.0], [125.0, 162.0]],
        taper: [0.6, 0.4],
        stroke: PAL.woodHi,
        strokeWidth: 1.15,
        opacity: 0.72,
        material: 'wood',
        carve: 0.25,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 10. 茶（形声 2 部品分離：意符「艹」＋音符「余」、本字「荼」）
   * Stage 1 BBox=[49.3, 24.2, 148.4, 174.8]
   * phono: semantic=[62.0, 24.2, 139.8, 70.3], phonetic=[49.3, 60.7, 148.4, 174.8]
   * ========================================================================== */
  P.registerChar('茶', {
    meta: {
      grade: 2,
      group: 'living',
      kind: 'phono',
      stage1Label: '部品古文字',
      officialMemo: '草（艹）と、ゆったりした屋根小屋を表す音符「余」を合わせた字'
    },
    phonoParts: function () {
      /* 意符：上段に 2 株並ぶ若草「艹」 */
      var semB = createBuilder('cha_sem_');
      var grassShapes = R.buildWithBox(
        R.grassPairRig,
        'grs_',
        [62.0, 24.2, 139.8, 70.3],
        {},
        { keepAspect: false, maxStretch: 1.32, zRange: [0.56, 0.96] }
      );
      semB.addShapes(grassShapes);

      /* 音符：下段の切妻屋根と支柱・横木を組んだ小屋「余」 */
      var phoB = createBuilder('cha_pho_');

      /* 切妻屋根（左右へ大きく広がる合掌屋根） */
      var roofL = ribbonFromSpine([
        [99.0, 65.0, 6.2],
        [78.0, 82.0, 6.8],
        [54.0, 102.0, 5.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'yo_roof_l',
        z: 0.24,
        points: roofL.points,
        spine: roofL.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodMid,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'wood',
        inflate: 0.54,
        maxRadius: 10,
        textureAngle: -0.7,
        inkRole: 'main'
      });

      var roofR = ribbonFromSpine([
        [99.0, 65.0, 6.2],
        [120.0, 82.0, 6.8],
        [144.0, 102.0, 5.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'yo_roof_r',
        z: 0.26,
        points: roofR.points,
        spine: roofR.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'wood',
        inflate: 0.54,
        maxRadius: 10,
        textureAngle: 0.7,
        inkRole: 'main'
      });

      /* 棟の飾り冠木 */
      phoB.addPolygon({
        id: 'yo_ridge_cap',
        z: 0.34,
        points: ellipsePolygon(99.0, 65.5, 9.5, 5.2, 0, 20),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.7,
        material: 'gold',
        inflate: 0.48,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 中央の太い木柱（y=78..173） */
      var pillar = ribbonFromSpine([
        [99.0, 78.0, 5.6],
        [99.0, 126.0, 6.0],
        [99.0, 171.0, 5.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'yo_pillar',
        z: 0.16,
        points: pillar.points,
        spine: pillar.spine,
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

      /* 中段の横梁（貫木） */
      var beam = ribbonFromSpine([
        [66.0, 114.0, 5.0],
        [99.0, 113.0, 5.5],
        [132.0, 114.0, 5.0]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'yo_beam',
        z: 0.30,
        points: beam.points,
        spine: beam.spine,
        fill: PAL.earthLight,
        fill2: PAL.woodMid,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'wood',
        inflate: 0.48,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 左右の斜め控え柱（八の字の支え） */
      var strutL = ribbonFromSpine([
        [82.0, 126.0, 4.4],
        [72.0, 146.0, 4.2],
        [63.0, 166.0, 3.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'yo_strut_l',
        z: 0.36,
        points: strutL.points,
        spine: strutL.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'wood',
        inflate: 0.46,
        maxRadius: 7,
        textureAngle: 2.0,
        inkRole: 'main'
      });

      var strutR = ribbonFromSpine([
        [116.0, 126.0, 4.4],
        [126.0, 146.0, 4.2],
        [135.0, 166.0, 3.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'yo_strut_r',
        z: 0.38,
        points: strutR.points,
        spine: strutR.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'wood',
        inflate: 0.46,
        maxRadius: 7,
        textureAngle: 1.1,
        inkRole: 'main'
      });

      /* 木目のハイライトと屋根葺き筋 */
      phoB.addPolyline({
        id: 'yo_roof_hi',
        z: 0.44,
        points: sampleOpenSpline([[94.0, 69.0], [74.0, 84.0], [58.0, 98.0]], 3),
        taper: [0.6, 0.35],
        stroke: PAL.woodHi,
        strokeWidth: 1.35,
        opacity: 0.78,
        material: 'wood',
        carve: 0.28,
        inkRole: 'detail'
      });
      phoB.addPolyline({
        id: 'yo_pillar_grain',
        z: 0.46,
        points: [[97.0, 88.0], [97.0, 164.0]],
        taper: [0.6, 0.4],
        stroke: PAL.woodHi,
        strokeWidth: 1.2,
        opacity: 0.72,
        material: 'wood',
        carve: 0.22,
        inkRole: 'detail'
      });

      return [
        { role: 'semantic', part: '艹', scene: semB.shapes },
        { role: 'phonetic', part: '余', scene: phoB.shapes }
      ];
    }
  });

  /* ==========================================================================
   * 11. 麦（象形・甲骨文「來」原典：芒のある麦の穂・垂れ葉・直茎・根）
   * Stage 1 BBox=[48.7, 19.9, 134.9, 179.3]  ※足「夊」は描かない
   * ========================================================================== */
  P.registerChar('麦', {
    meta: {
      grade: 2,
      group: 'living',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '長いひげ（芒）のある麦の穂と葉・茎・根の形'
    },
    build: function () {
      var b = createBuilder('mugi_');
      var cx = 92.0;

      /* 1) 下部の地面へ広がる麦の根（左右 2 対） */
      var roots = [
        { id: 'root_l1', pts: [[cx - 1.0, 146.0, 3.8], [cx - 18.0, 162.0, 2.8], [cx - 32.0, 175.0, 1.4]] },
        { id: 'root_r1', pts: [[cx + 1.0, 146.0, 3.8], [cx + 18.0, 162.0, 2.8], [cx + 32.0, 175.0, 1.4]] },
        { id: 'root_l2', pts: [[cx - 2.0, 152.0, 2.6], [cx - 10.0, 167.0, 2.0], [cx - 16.0, 177.5, 1.1]] },
        { id: 'root_r2', pts: [[cx + 2.0, 152.0, 2.6], [cx + 10.0, 167.0, 2.0], [cx + 16.0, 177.5, 1.1]] }
      ];
      for (var ri = 0; ri < roots.length; ri++) {
        var rr = ribbonFromSpine(roots[ri].pts, { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.2 });
        b.addPolygon({
          id: roots[ri].id,
          z: 0.14 + ri * 0.02,
          points: rr.points,
          spine: rr.spine,
          fill: PAL.earthMid,
          fill2: PAL.earthDark,
          stroke: PAL.ink,
          strokeWidth: 1.7,
          material: 'wood',
          inflate: 0.38,
          maxRadius: 6,
          textureAngle: ri % 2 === 0 ? 2.2 : 0.9,
          inkRole: 'main'
        });
      }

      /* 2) 中央のまっすぐな麦の茎 */
      var stalk = ribbonFromSpine([
        [cx, 38.0, 3.2],
        [cx, 96.0, 4.4],
        [cx, 154.0, 4.8],
        [cx, 176.5, 2.4]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.5 });
      b.addPolygon({
        id: 'stalk',
        z: 0.28,
        points: stalk.points,
        spine: stalk.spine,
        fill: PAL.gold,
        fill2: PAL.woodMid,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'wood',
        inflate: 0.50,
        maxRadius: 8,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 3) 中段から左右へしなやかに垂れる麦の葉 */
      var leafL = ribbonFromSpine([
        [cx - 3.0, 96.0, 4.5],
        [cx - 24.0, 94.0, 5.2],
        [cx - 39.0, 114.0, 3.4],
        [cx - 42.0, 134.0, 1.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 3.0 });
      b.addPolygon({
        id: 'leaf_l',
        z: 0.36,
        points: leafL.points,
        spine: leafL.spine,
        fill: PAL.leafMid,
        fill2: PAL.leafDeep,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'foliage',
        inflate: 0.44,
        maxRadius: 8,
        textureAngle: 2.5,
        inkRole: 'main'
      });

      var leafR = ribbonFromSpine([
        [cx + 3.0, 96.0, 4.5],
        [cx + 24.0, 94.0, 5.2],
        [cx + 39.0, 114.0, 3.4],
        [cx + 42.0, 134.0, 1.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 3.0 });
      b.addPolygon({
        id: 'leaf_r',
        z: 0.38,
        points: leafR.points,
        spine: leafR.spine,
        fill: PAL.leafFresh,
        fill2: PAL.leafMid,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'foliage',
        inflate: 0.44,
        maxRadius: 8,
        textureAngle: 0.6,
        inkRole: 'main'
      });

      /* 4) 上部のふっくら実った麦の穂（左右対の粒 4 段＋頂粒） */
      var kernelYs = [82.0, 68.0, 54.0, 41.0];
      for (var ki = 0; ki < kernelYs.length; ki++) {
        var ky = kernelYs[ki];
        var kw = 9.5 - ki * 0.9;
        var kh = 5.4 - ki * 0.3;
        b.addPolygon({
          id: 'kernel_l_' + ki,
          z: 0.50 + ki * 0.04,
          points: ellipsePolygon(cx - 8.5, ky, kw, kh, 0.58, 20),
          fill: PAL.goldHi,
          fill2: PAL.gold,
          stroke: PAL.ink,
          strokeWidth: 1.55,
          material: 'gold',
          inflate: 0.50,
          maxRadius: 6,
          textureAngle: 0.58,
          inkRole: 'main'
        });
        b.addPolygon({
          id: 'kernel_r_' + ki,
          z: 0.52 + ki * 0.04,
          points: ellipsePolygon(cx + 8.5, ky, kw, kh, -0.58, 20),
          fill: PAL.gold,
          fill2: PAL.gold2,
          stroke: PAL.ink,
          strokeWidth: 1.55,
          material: 'gold',
          inflate: 0.50,
          maxRadius: 6,
          textureAngle: -0.58,
          inkRole: 'main'
        });
      }
      b.addPolygon({
        id: 'kernel_top',
        z: 0.72,
        points: ellipsePolygon(cx, 32.5, 5.2, 7.6, 0, 20),
        fill: PAL.goldHi,
        fill2: PAL.gold,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'gold',
        inflate: 0.48,
        maxRadius: 5,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 5) 上部へ鋭く伸びる麦の芒（のぎ・ひげ 5 本） */
      var awns = [
        [[cx - 12.0, 56.0], [cx - 24.0, 32.0]],
        [[cx - 8.0, 40.0], [cx - 14.0, 22.0]],
        [[cx, 28.0], [cx, 20.5]],
        [[cx + 8.0, 40.0], [cx + 14.0, 22.0]],
        [[cx + 12.0, 56.0], [cx + 24.0, 32.0]]
      ];
      for (var ai = 0; ai < awns.length; ai++) {
        b.addPolyline({
          id: 'awn_' + ai,
          z: 0.80 + ai * 0.025,
          points: awns[ai],
          taper: [0.9, 0.25],
          stroke: PAL.gold2,
          strokeWidth: 1.35,
          opacity: 0.88,
          material: 'gold',
          carve: 0.25,
          inkRole: 'main'
        });
      }

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 12. 米（象形・甲骨文原典：十字状の稲穂の軸と周囲に散らばる 6 粒の米粒）
   * Stage 1 BBox=[47.7, 24.4, 151.7, 175.6]
   * ========================================================================== */
  P.registerChar('米', {
    meta: {
      grade: 2,
      group: 'living',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '稲穂の軸と、まわりに実る米粒の形'
    },
    build: function () {
      var b = createBuilder('kome_');

      /* 1) 中央の十字状の稲穂の軸（縦軸＋横枝） */
      var axisV = ribbonFromSpine([
        [100.0, 26.5, 3.8],
        [100.0, 100.0, 5.2],
        [100.0, 173.5, 3.8]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'rachis_v',
        z: 0.24,
        points: axisV.points,
        spine: axisV.spine,
        fill: PAL.gold,
        fill2: PAL.woodMid,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'wood',
        inflate: 0.50,
        maxRadius: 9,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      var axisH = ribbonFromSpine([
        [50.0, 100.0, 3.8],
        [100.0, 100.0, 5.2],
        [150.0, 100.0, 3.8]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'rachis_h',
        z: 0.30,
        points: axisH.points,
        spine: axisH.spine,
        fill: PAL.gold,
        fill2: PAL.woodMid,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'wood',
        inflate: 0.50,
        maxRadius: 9,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 十字の中央節（結び目） */
      b.addPolygon({
        id: 'rachis_node',
        z: 0.38,
        points: circlePolygon(100.0, 100.0, 7.2, 20),
        fill: PAL.woodLight,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'wood',
        inflate: 0.52,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 2) 上下左右にぷっくり実って散らばる 6 粒の白〜黄金の米粒（甲骨文「米」の 6 粒配置） */
      var riceSpecs = [
        { cx: 70.0, cy: 52.0, rx: 14.5, ry: 9.0, rot: 0.62, c1: PAL.paper, c2: PAL.featherCream2 },
        { cx: 130.0, cy: 52.0, rx: 14.5, ry: 9.0, rot: -0.62, c1: PAL.goldCore, c2: PAL.goldHi },
        { cx: 66.0, cy: 78.0, rx: 12.5, ry: 7.8, rot: 0.25, c1: PAL.featherCream, c2: PAL.goldHi },
        { cx: 134.0, cy: 122.0, rx: 12.5, ry: 7.8, rot: 0.25, c1: PAL.featherCream, c2: PAL.goldHi },
        { cx: 70.0, cy: 148.0, rx: 14.5, ry: 9.0, rot: -0.62, c1: PAL.goldCore, c2: PAL.goldHi },
        { cx: 130.0, cy: 148.0, rx: 14.5, ry: 9.0, rot: 0.62, c1: PAL.paper, c2: PAL.featherCream2 }
      ];
      for (var ri = 0; ri < riceSpecs.length; ri++) {
        var r = riceSpecs[ri];
        b.addPolygon({
          id: 'rice_grain_' + ri,
          z: 0.50 + ri * 0.04,
          points: ellipsePolygon(r.cx, r.cy, r.rx, r.ry, r.rot, 24),
          fill: r.c1,
          fill2: r.c2,
          stroke: PAL.ink,
          strokeWidth: 2.0,
          material: 'beak',
          inflate: 0.62,
          maxRadius: 10,
          textureAngle: r.rot,
          inkRole: 'main'
        });

        /* 各米粒の中央の縦溝（胚芽線） */
        var dx = Math.cos(r.rot) * r.rx * 0.58;
        var dy = Math.sin(r.rot) * r.rx * 0.58;
        b.addPolyline({
          id: 'rice_crease_' + ri,
          z: 0.78 + ri * 0.025,
          points: [[r.cx - dx, r.cy - dy], [r.cx + dx, r.cy + dy]],
          taper: [0.45, 0.45],
          stroke: PAL.gold2,
          strokeWidth: 1.15,
          opacity: 0.72,
          material: 'beak',
          carve: -0.25,
          inkRole: 'detail'
        });
      }

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 13. 番（会意・甲骨文原典：上段に獣の足あと「釆」＋下段に田畑「田」）
   * Stage 1 BBox=[45.2, 16.0, 155.5, 184.0]
   * ========================================================================== */
  P.registerChar('番', {
    meta: {
      grade: 2,
      group: 'living',
      kind: 'ideograph',
      stage1Label: '甲骨文',
      officialMemo: '獣の足あと（釆）と田畑（田）を合わせた形'
    },
    build: function () {
      var b = createBuilder('ban_');

      /* === 上段：指球と肉球が広がる獣の足あと「釆」（x=46..154, y=16..102） === */
      /* 踏みしめた足あとの土のくぼみ輪郭（放射状の広がり） */
      var padPalm = sampleClosedSpline([
        [100.0, 56.0],
        [124.0, 66.0],
        [130.0, 86.0],
        [114.0, 98.0],
        [100.0, 92.0],
        [86.0, 98.0],
        [70.0, 86.0],
        [76.0, 66.0]
      ], 5);
      b.addPolygon({
        id: 'paw_palm',
        z: 0.24,
        points: padPalm,
        fill: PAL.furMid,
        fill2: PAL.furDark,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'wood',
        inflate: 0.62,
        maxRadius: 16,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 4 つの指球（左右に大きく広がる獣の指先跡） */
      var toePads = [
        { cx: 57.0, cy: 54.0, rx: 10.5, ry: 13.5, rot: -0.45 },
        { cx: 84.0, cy: 36.0, rx: 10.5, ry: 14.5, rot: -0.16 },
        { cx: 116.0, cy: 36.0, rx: 10.5, ry: 14.5, rot: 0.16 },
        { cx: 143.0, cy: 54.0, rx: 10.5, ry: 13.5, rot: 0.45 }
      ];
      for (var ti = 0; ti < toePads.length; ti++) {
        var tp = toePads[ti];
        b.addPolygon({
          id: 'paw_toe_' + ti,
          z: 0.30 + ti * 0.02,
          points: ellipsePolygon(tp.cx, tp.cy, tp.rx, tp.ry, tp.rot, 22),
          fill: PAL.furLight,
          fill2: PAL.furMid,
          stroke: PAL.ink,
          strokeWidth: 2.0,
          material: 'wood',
          inflate: 0.56,
          maxRadius: 9,
          textureAngle: tp.rot,
          inkRole: 'main'
        });

        /* 各指先の鋭い爪あと */
        var clawX = tp.cx + Math.sin(tp.rot) * 14.0;
        var clawY = tp.cy - Math.cos(tp.rot) * 15.5;
        b.addPolygon({
          id: 'paw_claw_' + ti,
          z: 0.40 + ti * 0.015,
          points: teardropPolygon({ cx: clawX, cy: clawY, rx: 3.4, ry: 6.2, rotDeg: (tp.rot * 180) / Math.PI, points: 18 }),
          fill: PAL.earthDark,
          fill2: PAL.inkDeep,
          stroke: PAL.ink,
          strokeWidth: 1.2,
          material: 'beak',
          inflate: 0.32,
          maxRadius: 4,
          textureAngle: tp.rot,
          inkRole: 'detail'
        });
      }

      /* 肉球の立体ハイライト弧 */
      b.addPolyline({
        id: 'paw_hi',
        z: 0.48,
        points: sampleOpenSpline([[82.0, 72.0], [100.0, 66.0], [118.0, 72.0]], 3),
        taper: [0.5, 0.5],
        stroke: PAL.woodHi,
        strokeWidth: 1.4,
        opacity: 0.72,
        material: 'wood',
        carve: 0.25,
        inkRole: 'detail'
      });

      /* === 下段：丸みのある田畑「田」（x=52..148, y=106..184） === */
      var fieldShapes = R.buildWithBox(
        R.riceFieldRig,
        'fld_',
        [52.0, 106.0, 148.0, 184.0],
        {},
        { keepAspect: false, maxStretch: 1.28, zRange: [0.52, 0.96] }
      );
      b.addShapes(fieldShapes);

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 14. 食（会意・甲骨文原典：上端に三角形のふた「亼」＋器に盛ったご飯＋高坏台脚）
   * Stage 1 BBox=[67.2, 24.4, 132.8, 175.6]
   * ========================================================================== */
  P.registerChar('食', {
    meta: {
      grade: 2,
      group: 'living',
      kind: 'ideograph',
      stage1Label: '甲骨文',
      officialMemo: '食べ物を盛った高坏（器）の上にふたをかぶせた形'
    },
    build: function () {
      var b = createBuilder('shoku_');

      /* 1) 下端：高坏（たかつき）の広がった台脚（y=120..175） */
      var pedestal = sampleClosedSpline([
        [91.0, 118.0],
        [109.0, 118.0],
        [111.0, 146.0],
        [128.0, 168.0],
        [124.0, 175.0],
        [76.0, 175.0],
        [72.0, 168.0],
        [89.0, 146.0]
      ], 5);
      b.addPolygon({
        id: 'vessel_pedestal',
        z: 0.20,
        points: pedestal,
        fill: PAL.earthMid,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'wood',
        inflate: 0.56,
        maxRadius: 12,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 台脚の飾り帯リング */
      b.addPolygon({
        id: 'pedestal_ring',
        z: 0.28,
        points: roundedRectPolygon(86.0, 134.0, 28.0, 9.0, 4.0, 22),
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

      /* 2) 中段：ふっくら盛られた白飯・穀物の山（器の上からのぞく） */
      var foodMound = sampleClosedSpline([
        [76.0, 82.0],
        [86.0, 66.0],
        [100.0, 62.0],
        [114.0, 66.0],
        [124.0, 82.0],
        [100.0, 88.0]
      ], 4);
      b.addPolygon({
        id: 'food_mound',
        z: 0.36,
        points: foodMound,
        fill: PAL.paper,
        fill2: PAL.featherCream2,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'beak',
        inflate: 0.58,
        maxRadius: 12,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 3) 中段：食べ物を入れる深い器本体「皀」（y=76..124） */
      var bowlBody = sampleClosedSpline([
        [70.0, 79.0],
        [100.0, 76.0],
        [130.0, 79.0],
        [126.0, 108.0],
        [110.0, 124.0],
        [90.0, 124.0],
        [74.0, 108.0]
      ], 5);
      b.addPolygon({
        id: 'vessel_bowl',
        z: 0.48,
        points: bowlBody,
        fill: PAL.earthLight,
        fill2: PAL.earthMid,
        stroke: PAL.ink,
        strokeWidth: 2.3,
        material: 'wood',
        inflate: 0.66,
        maxRadius: 16,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 器の口縁飾り帯と陰影線 */
      b.addPolyline({
        id: 'bowl_band',
        z: 0.58,
        points: sampleOpenSpline([[74.0, 94.0], [100.0, 98.0], [126.0, 94.0]], 4),
        taper: [0.65, 0.65],
        stroke: PAL.earthDark,
        strokeWidth: 1.5,
        opacity: 0.76,
        material: 'wood',
        carve: -0.32,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'bowl_hi',
        z: 0.60,
        points: sampleOpenSpline([[80.0, 84.0], [82.0, 104.0], [90.0, 116.0]], 3),
        taper: [0.55, 0.3],
        stroke: PAL.woodHi,
        strokeWidth: 1.35,
        opacity: 0.72,
        material: 'wood',
        carve: 0.28,
        inkRole: 'detail'
      });

      /* 4) 上端：三角形のふた「亼」（x=68..132, y=24.4..60.0） */
      var lidShapes = R.buildWithBox(
        R.lidTriangleRig,
        'lid_',
        [68.0, 24.4, 132.0, 60.0],
        {},
        { keepAspect: false, maxStretch: 1.32, zRange: [0.66, 0.96] }
      );
      b.addShapes(lidShapes);

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 15. 野（形声 2 部品分離：意符「里」＋音符「予」）
   * Stage 1 BBox=[8.0, 18.0, 192.0, 182.0]
   * phono: semantic=[8.0, 20.0, 93.6, 179.9], phonetic=[96.2, 18.0, 192.0, 182.0]
   * ========================================================================== */
  P.registerChar('野', {
    meta: {
      grade: 2,
      group: 'living',
      kind: 'phono',
      stage1Label: '部品古文字',
      officialMemo: '田と土の集落（里）と、機織りのひを表す音符「予」を合わせた字'
    },
    phonoParts: function () {
      /* 意符：左側に上「田」＋下「土」の集落「里」 */
      var semB = createBuilder('no_sem_');
      var fldShapes = R.buildWithBox(
        R.riceFieldRig,
        'fld_',
        [9.0, 20.0, 92.5, 98.0],
        {},
        { keepAspect: false, maxStretch: 1.25, zRange: [0.08, 0.28] }
      );
      semB.addShapes(fldShapes);

      var ertShapes = R.buildWithBox(
        R.earthMoundRig,
        'ert_',
        [9.0, 102.0, 92.5, 179.5],
        {},
        { keepAspect: false, maxStretch: 1.25, zRange: [0.30, 0.48] }
      );
      semB.addShapes(ertShapes);

      /* 音符：右側に機織りの糸を通す木のシャトル（梭・ひ）を上下に受け渡す道具形「予」 */
      var phoB = createBuilder('no_pho_');

      /* 縦に受け渡される木製シャトルの軸と中央の糸繰り溝（x=98..190, y=18..182） */
      var shaft = ribbonFromSpine([
        [144.0, 22.0, 5.2],
        [144.0, 98.0, 6.4],
        [144.0, 174.0, 5.2],
        [130.0, 178.0, 3.6]
      ], { samplesPerSeg: 5, capStart: 'pointed', capEnd: 'round', tipStartLen: 3.5 });
      phoB.addPolygon({
        id: 'yo_shaft',
        z: 0.54,
        points: shaft.points,
        spine: shaft.spine,
        fill: PAL.woodMid,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'wood',
        inflate: 0.54,
        maxRadius: 10,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 上段の梭（シャトル）ヘッド：舟形に尖る木製糸通し上部 */
      var shuttleTop = sampleClosedSpline([
        [144.0, 20.0],
        [176.0, 42.0],
        [188.0, 68.0],
        [144.0, 82.0],
        [100.0, 68.0],
        [112.0, 42.0]
      ], 5);
      phoB.addPolygon({
        id: 'yo_shuttle_top',
        z: 0.62,
        points: shuttleTop,
        fill: PAL.woodLight,
        fill2: PAL.woodMid,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'wood',
        inflate: 0.60,
        maxRadius: 16,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 上段シャトル中央に巻かれた朱色の織り糸管（ボビン） */
      phoB.addPolygon({
        id: 'yo_bobbin_top',
        z: 0.70,
        points: ellipsePolygon(144.0, 56.0, 22.0, 11.5, 0, 24),
        fill: PAL.clothWarm,
        fill2: PAL.clothWarm2,
        stroke: PAL.ink,
        strokeWidth: 1.7,
        material: 'cloth',
        inflate: 0.52,
        maxRadius: 10,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 下段の受け渡しシャトル横木・糸受け枠（古文字「予」の下部横張り） */
      var shuttleBot = sampleClosedSpline([
        [100.0, 102.0],
        [144.0, 96.0],
        [188.0, 102.0],
        [174.0, 128.0],
        [144.0, 134.0],
        [114.0, 128.0]
      ], 5);
      phoB.addPolygon({
        id: 'yo_shuttle_bot',
        z: 0.76,
        points: shuttleBot,
        fill: PAL.woodLight,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'wood',
        inflate: 0.56,
        maxRadius: 14,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 上下をつなぐ黄金の経糸・緯糸ループと木目ハイライト */
      phoB.addPolyline({
        id: 'yo_thread_l',
        z: 0.84,
        points: sampleOpenSpline([[126.0, 56.0], [116.0, 86.0], [126.0, 114.0]], 4),
        taper: [0.7, 0.7],
        stroke: PAL.gold,
        strokeWidth: 2.1,
        opacity: 0.90,
        material: 'cloth',
        carve: 0.25,
        inkRole: 'detail'
      });
      phoB.addPolyline({
        id: 'yo_thread_r',
        z: 0.86,
        points: sampleOpenSpline([[162.0, 56.0], [172.0, 86.0], [162.0, 114.0]], 4),
        taper: [0.7, 0.7],
        stroke: PAL.gold,
        strokeWidth: 2.1,
        opacity: 0.90,
        material: 'cloth',
        carve: 0.25,
        inkRole: 'detail'
      });
      phoB.addPolyline({
        id: 'yo_wood_hi',
        z: 0.90,
        points: sampleOpenSpline([[116.0, 46.0], [144.0, 30.0], [172.0, 46.0]], 4),
        taper: [0.5, 0.5],
        stroke: PAL.woodHi,
        strokeWidth: 1.4,
        opacity: 0.76,
        material: 'wood',
        carve: 0.25,
        inkRole: 'detail'
      });
      phoB.addPolyline({
        id: 'yo_bobbin_lines',
        z: 0.92,
        points: sampleOpenSpline([[130.0, 52.0], [144.0, 56.0], [158.0, 52.0]], 3),
        taper: [0.6, 0.6],
        stroke: PAL.clothTrim,
        strokeWidth: 1.2,
        opacity: 0.78,
        material: 'cloth',
        carve: 0.2,
        inkRole: 'detail'
      });

      return [
        { role: 'semantic', part: '里', scene: semB.shapes },
        { role: 'phonetic', part: '予', scene: phoB.shapes }
      ];
    }
  });

  /* ==========================================================================
   * 16. 里（会意・金文原典：上段に田畑「田」＋下段にこんもり盛られた大地「土」）
   * Stage 1 BBox=[39.5, 24.4, 160.5, 175.6]
   * ========================================================================== */
  P.registerChar('里', {
    meta: {
      grade: 2,
      group: 'living',
      kind: 'ideograph',
      stage1Label: '金文',
      officialMemo: '田畑（田）と大地（土）を合わせた、人の暮らすむらざとの形'
    },
    build: function () {
      var b = createBuilder('sato_');

      /* 上段：田畑「田」（x=46..154, y=24.4..102.0） */
      var fldShapes = R.buildWithBox(
        R.riceFieldRig,
        'fld_',
        [46.0, 24.4, 154.0, 102.0],
        {},
        { keepAspect: false, maxStretch: 1.32, zRange: [0.08, 0.48] }
      );
      b.addShapes(fldShapes);

      /* 下段：大地「土」（x=40..160, y=104.0..175.6） */
      var ertShapes = R.buildWithBox(
        R.earthMoundRig,
        'ert_',
        [40.0, 104.0, 160.0, 175.6],
        {},
        { keepAspect: false, maxStretch: 1.35, zRange: [0.52, 0.96] }
      );
      b.addShapes(ertShapes);

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 17. 兄（会意・甲骨文原典：上段に祈りを唱える大きな「口」＋下段に左向きにひざまずく人「儿」）
   * Stage 1 BBox=[51.7, 24.6, 140.0, 179.2]
   * ========================================================================== */
  P.registerChar('兄', {
    meta: {
      grade: 2,
      group: 'living',
      kind: 'ideograph',
      stage1Label: '甲骨文',
      officialMemo: 'ひざまずく人の上に大きな口を描き、神に祈りを唱える長男を表す形'
    },
    build: function () {
      var b = createBuilder('ani_');

      /* === 下段：左向きにひざまずく人物「儿」（x=52..139, y=82..179） === */
      /* 後ろへ伸びる右すねと足先（右下へ流れる古代「儿」の右脚） */
      var legBack = ribbonFromSpine([
        [98.0, 134.0, 8.8],
        [114.0, 156.0, 7.6],
        [130.0, 172.0, 5.6],
        [138.0, 175.0, 3.8]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'kneel_leg_r',
        z: 0.16,
        points: legBack.points,
        spine: legBack.spine,
        fill: PAL.cloth2,
        fill2: PAL.clothDark,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'cloth',
        inflate: 0.54,
        maxRadius: 11,
        textureAngle: 0.8,
        inkRole: 'main'
      });

      /* 左前に折ってひざまずく左脚（左下へ降りる「儿」の左脚） */
      var legFront = ribbonFromSpine([
        [86.0, 128.0, 9.2],
        [74.0, 150.0, 8.0],
        [59.0, 172.0, 5.8]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'kneel_leg_l',
        z: 0.22,
        points: legFront.points,
        spine: legFront.spine,
        fill: PAL.cloth,
        fill2: PAL.cloth2,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'cloth',
        inflate: 0.56,
        maxRadius: 11,
        textureAngle: 2.2,
        inkRole: 'main'
      });

      /* 儀式用の衣をまとう上半身 */
      var torso = sampleClosedSpline([
        [84.0, 84.0],
        [108.0, 84.0],
        [116.0, 114.0],
        [108.0, 144.0],
        [82.0, 142.0],
        [74.0, 112.0]
      ], 5);
      b.addPolygon({
        id: 'kneel_torso',
        z: 0.34,
        points: torso,
        fill: PAL.cloth,
        fill2: PAL.cloth2,
        stroke: PAL.ink,
        strokeWidth: 2.3,
        material: 'cloth',
        inflate: 0.64,
        maxRadius: 16,
        textureAngle: 1.5,
        inkRole: 'main'
      });

      /* 腰帯（黄金の礼帯） */
      var sash = ribbonFromSpine([
        [76.0, 124.0, 4.2],
        [95.0, 126.0, 4.5],
        [113.0, 123.0, 4.2]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'kneel_sash',
        z: 0.42,
        points: sash.points,
        spine: sash.spine,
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

      /* 前方へ差し出して祈る袖と手（左向き） */
      var arm = ribbonFromSpine([
        [84.0, 96.0, 6.4],
        [68.0, 108.0, 5.8],
        [58.0, 116.0, 4.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'pray_sleeve',
        z: 0.48,
        points: arm.points,
        spine: arm.spine,
        fill: PAL.clothLight,
        fill2: PAL.cloth,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'cloth',
        inflate: 0.50,
        maxRadius: 8,
        textureAngle: 2.5,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'pray_hand',
        z: 0.52,
        points: ellipsePolygon(55.5, 118.0, 5.0, 4.2, -0.3, 18),
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'skin',
        inflate: 0.44,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 衣のドレープ線 */
      b.addPolyline({
        id: 'robe_fold',
        z: 0.56,
        points: sampleOpenSpline([[102.0, 94.0], [104.0, 118.0], [96.0, 138.0]], 3),
        taper: [0.65, 0.35],
        stroke: PAL.clothDark,
        strokeWidth: 1.3,
        opacity: 0.72,
        material: 'cloth',
        carve: -0.3,
        inkRole: 'detail'
      });

      /* === 上段：頭部を兼ねて祈りを唱える大きな「口」（x=58..134, y=25..86） === */
      var mouthShapes = R.buildWithBox(
        R.mouthVesselRig,
        'mth_',
        [58.0, 25.0, 134.0, 86.0],
        { tone: 'skin' },
        { keepAspect: false, maxStretch: 1.25, zRange: [0.62, 0.96] }
      );
      b.addShapes(mouthShapes);

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 18. 姉（形声 2 部品分離：意符「女」＋音符「𠂔」、本字「姊」）
   * Stage 1 BBox=[4.0, 30.0, 172.0, 185.8]
   * phono: semantic=[4.0, 30.0, 71.8, 185.8], phonetic=[118.4, 41.1, 172.0, 153.4]
   * ========================================================================== */
  P.registerChar('姉', {
    meta: {
      grade: 2,
      group: 'living',
      kind: 'phono',
      stage1Label: '部品古文字',
      officialMemo: '女性（女）と、連なり伸びる草木を表す音符「𠂔（シ）」を合わせた字'
    },
    phonoParts: function () {
      /* 意符：左側に左向きでひざまずく女性「女」 */
      var semB = createBuilder('ane_sem_');
      var wmnShapes = R.buildWithBox(
        R.womanKneelRig,
        'wmn_',
        [4.5, 30.0, 71.5, 185.5],
        {},
        { keepAspect: false, maxStretch: 1.40, zRange: [0.08, 0.48] }
      );
      semB.addShapes(wmnShapes);

      /* 音符：右側に縦軸から枝・房が連なり伸びる「𠂔」（x=119..171, y=42..153） */
      var phoB = createBuilder('ane_pho_');

      /* 縦の主軸茎 */
      var mainAxis = ribbonFromSpine([
        [145.0, 43.0, 4.0],
        [145.0, 96.0, 4.6],
        [145.0, 151.0, 3.8]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'shi_axis',
        z: 0.54,
        points: mainAxis.points,
        spine: mainAxis.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'wood',
        inflate: 0.50,
        maxRadius: 8,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 上段の横枝と左右に垂れ伸びる若枝（連なる枝振り） */
      var upperBranch = ribbonFromSpine([
        [124.0, 82.0, 3.4],
        [124.0, 64.0, 3.8],
        [145.0, 62.0, 4.2],
        [166.0, 64.0, 3.8],
        [166.0, 84.0, 3.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'shi_branch_top',
        z: 0.62,
        points: upperBranch.points,
        spine: upperBranch.spine,
        fill: PAL.bambooMid,
        fill2: PAL.bambooDark,
        stroke: PAL.ink,
        strokeWidth: 1.85,
        material: 'foliage',
        inflate: 0.44,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 下段の連なる横枝アーチ */
      var lowerBranch = ribbonFromSpine([
        [122.0, 128.0, 3.4],
        [122.0, 106.0, 3.8],
        [145.0, 103.0, 4.2],
        [168.0, 106.0, 3.8],
        [168.0, 130.0, 3.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'shi_branch_bot',
        z: 0.66,
        points: lowerBranch.points,
        spine: lowerBranch.spine,
        fill: PAL.bambooLight,
        fill2: PAL.bambooMid,
        stroke: PAL.ink,
        strokeWidth: 1.85,
        material: 'foliage',
        inflate: 0.44,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 枝先に芽吹く若葉・花房（4 葉＋頂芽） */
      var buds = [
        { id: 'bud_tl', x: 124.0, y: 80.0, len: 18.0, width: 8.5, deg: 105, bend: -1.5, c1: PAL.leafFresh, c2: PAL.leafMid },
        { id: 'bud_tr', x: 166.0, y: 82.0, len: 18.0, width: 8.5, deg: 75, bend: 1.5, c1: PAL.leafFresh, c2: PAL.leafMid },
        { id: 'bud_bl', x: 122.0, y: 126.0, len: 18.0, width: 8.5, deg: 102, bend: -1.5, c1: PAL.leafMid, c2: PAL.leafDeep },
        { id: 'bud_br', x: 168.0, y: 128.0, len: 18.0, width: 8.5, deg: 78, bend: 1.5, c1: PAL.leafMid, c2: PAL.leafDeep },
        { id: 'bud_top', x: 145.0, y: 50.0, len: 16.0, width: 9.0, deg: -90, bend: 0, c1: PAL.leafFresh, c2: PAL.leafFresh2 }
      ];
      for (var bi = 0; bi < buds.length; bi++) {
        var bd = buds[bi];
        phoB.addPolygon({
          id: bd.id,
          z: 0.74 + bi * 0.03,
          points: leafPolygon({ x: bd.x, y: bd.y, len: bd.len, width: bd.width, angleDeg: bd.deg, bend: bd.bend }),
          fill: bd.c1,
          fill2: bd.c2,
          stroke: PAL.ink,
          strokeWidth: 1.45,
          material: 'foliage',
          inflate: 0.40,
          maxRadius: 6,
          textureAngle: (bd.deg * Math.PI) / 180,
          inkRole: 'main'
        });
      }

      phoB.addPolyline({
        id: 'shi_axis_hi',
        z: 0.92,
        points: [[143.5, 52.0], [143.5, 142.0]],
        taper: [0.6, 0.35],
        stroke: PAL.woodHi,
        strokeWidth: 1.15,
        opacity: 0.72,
        material: 'wood',
        carve: 0.24,
        inkRole: 'detail'
      });

      return [
        { role: 'semantic', part: '女', scene: semB.shapes },
        { role: 'phonetic', part: '𠂔', scene: phoB.shapes }
      ];
    }
  });

  /* ==========================================================================
   * 19. 弟（象形・甲骨文原典：まっすぐな縦の木柄になめし革紐が S 字に順々巻く形）
   * Stage 1 BBox=[59.3, 16.1, 141.5, 184.0]
   * ========================================================================== */
  P.registerChar('弟', {
    meta: {
      grade: 2,
      group: 'living',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: 'まっすぐな柄に革ひもを順番に巻きつけた形（順序→弟）'
    },
    build: function () {
      var b = createBuilder('otouto_');

      /* 1) 背面の革紐折り返し（奥側を通る螺旋の陰） */
      var backCoils = [
        [[126.0, 62.0, 5.4], [100.0, 74.0, 5.6], [74.0, 86.0, 5.2]],
        [[128.0, 108.0, 5.4], [100.0, 120.0, 5.6], [74.0, 132.0, 5.2]]
      ];
      for (var bc = 0; bc < backCoils.length; bc++) {
        var bcr = ribbonFromSpine(backCoils[bc], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
        b.addPolygon({
          id: 'strap_back_' + bc,
          z: 0.14 + bc * 0.04,
          points: bcr.points,
          spine: bcr.spine,
          fill: PAL.clothWarm2,
          fill2: PAL.woodDark,
          stroke: PAL.ink,
          strokeWidth: 1.9,
          material: 'cloth',
          inflate: 0.40,
          maxRadius: 8,
          textureAngle: -0.4,
          inkRole: 'main'
        });
      }

      /* 2) 中央を貫くまっすぐな縦の木柄（矢・戈の柄、y=26..183） */
      var shaft = ribbonFromSpine([
        [100.0, 26.0, 6.2],
        [100.0, 104.0, 6.8],
        [100.0, 178.0, 5.4]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 4.5 });
      b.addPolygon({
        id: 'wood_shaft',
        z: 0.30,
        points: shaft.points,
        spine: shaft.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.3,
        material: 'wood',
        inflate: 0.58,
        maxRadius: 11,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 3) 上端に左右へ開く 2 本の革紐の結び端（y=17..52） */
      var endL = ribbonFromSpine([
        [94.0, 50.0, 5.0],
        [78.0, 34.0, 4.6],
        [67.0, 20.0, 3.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 3.0 });
      b.addPolygon({
        id: 'tie_end_l',
        z: 0.42,
        points: endL.points,
        spine: endL.spine,
        fill: PAL.clothWarm,
        fill2: PAL.clothWarm2,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'cloth',
        inflate: 0.50,
        maxRadius: 8,
        textureAngle: -2.3,
        inkRole: 'main'
      });

      var endR = ribbonFromSpine([
        [106.0, 50.0, 5.0],
        [122.0, 34.0, 4.6],
        [133.0, 20.0, 3.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 3.0 });
      b.addPolygon({
        id: 'tie_end_r',
        z: 0.44,
        points: endR.points,
        spine: endR.spine,
        fill: PAL.clothWarm,
        fill2: PAL.clothWarm2,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'cloth',
        inflate: 0.50,
        maxRadius: 8,
        textureAngle: -0.8,
        inkRole: 'main'
      });

      /* 4) 手前側へ順々に巻きつく S 字状のなめし革紐（3 段＋下端の折り返し結び） */
      var frontCoils = [
        { id: 'coil_1', pts: [[64.0, 56.0, 5.6], [100.0, 52.0, 6.2], [134.0, 62.0, 5.4]], z: 0.54 },
        { id: 'coil_2', pts: [[64.0, 92.0, 5.6], [100.0, 98.0, 6.2], [136.0, 108.0, 5.4]], z: 0.60 },
        { id: 'coil_3', pts: [[63.0, 134.0, 5.6], [100.0, 140.0, 6.2], [137.0, 148.0, 5.2], [122.0, 162.0, 4.0]], z: 0.66 }
      ];
      for (var fc = 0; fc < frontCoils.length; fc++) {
        var fcr = ribbonFromSpine(frontCoils[fc].pts, { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
        b.addPolygon({
          id: frontCoils[fc].id,
          z: frontCoils[fc].z,
          points: fcr.points,
          spine: fcr.spine,
          fill: PAL.furLight,
          fill2: PAL.clothWarm,
          stroke: PAL.ink,
          strokeWidth: 2.1,
          material: 'cloth',
          inflate: 0.56,
          maxRadius: 9,
          textureAngle: 0.15,
          inkRole: 'main'
        });
      }

      /* 革紐の縁ステッチと木柄の木目筋 */
      var stitches = [
        [[72.0, 54.5], [100.0, 51.0], [126.0, 59.0]],
        [[72.0, 92.0], [100.0, 97.0], [128.0, 105.0]],
        [[72.0, 134.0], [100.0, 139.0], [128.0, 146.0]]
      ];
      for (var st = 0; st < stitches.length; st++) {
        b.addPolyline({
          id: 'strap_hi_' + st,
          z: 0.76 + st * 0.03,
          points: sampleOpenSpline(stitches[st], 3),
          taper: [0.55, 0.55],
          stroke: PAL.woodHi,
          strokeWidth: 1.25,
          opacity: 0.76,
          material: 'cloth',
          carve: 0.25,
          inkRole: 'detail'
        });
      }

      b.addPolyline({
        id: 'shaft_grain',
        z: 0.90,
        points: [[98.0, 34.0], [98.0, 168.0]],
        taper: [0.6, 0.4],
        stroke: PAL.woodHi,
        strokeWidth: 1.2,
        opacity: 0.68,
        material: 'wood',
        carve: 0.22,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 20. 妹（形声 2 部品分離：意符「女」＋音符「未」）
   * Stage 1 BBox=[41.8, 24.4, 158.3, 175.6]
   * phono: semantic=[41.8, 24.7, 113.2, 175.6], phonetic=[106.5, 24.4, 158.3, 157.3]
   * ========================================================================== */
  P.registerChar('妹', {
    meta: {
      grade: 2,
      group: 'living',
      kind: 'phono',
      stage1Label: '部品古文字',
      officialMemo: '女性（女）と、若い枝葉が重なり茂る木を表す音符「未（ミ→マイ）」を合わせた字'
    },
    phonoParts: function () {
      /* 意符：左側にひざまずく女性「女」 */
      var semB = createBuilder('imo_sem_');
      var wmnShapes = R.buildWithBox(
        R.womanKneelRig,
        'wmn_',
        [42.0, 25.0, 112.0, 175.2],
        {},
        { keepAspect: false, maxStretch: 1.32, zRange: [0.08, 0.48] }
      );
      semB.addShapes(wmnShapes);

      /* 音符：右側に上部の若い小枝と若葉が 2 段に茂る木「未」（x=108..158, y=25..157） */
      var phoB = createBuilder('imo_pho_');
      var tx = 133.0;

      /* 下部の左右の根 */
      var rootL = ribbonFromSpine([
        [tx - 1.0, 128.0, 3.6],
        [tx - 11.0, 142.0, 2.8],
        [tx - 19.0, 154.0, 1.6]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.0 });
      phoB.addPolygon({
        id: 'mi_root_l',
        z: 0.54,
        points: rootL.points,
        spine: rootL.spine,
        fill: PAL.woodMid,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 1.75,
        material: 'wood',
        inflate: 0.42,
        maxRadius: 6,
        textureAngle: 2.2,
        inkRole: 'main'
      });

      var rootR = ribbonFromSpine([
        [tx + 1.0, 128.0, 3.6],
        [tx + 11.0, 142.0, 2.8],
        [tx + 19.0, 154.0, 1.6]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.0 });
      phoB.addPolygon({
        id: 'mi_root_r',
        z: 0.55,
        points: rootR.points,
        spine: rootR.spine,
        fill: PAL.woodMid,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 1.75,
        material: 'wood',
        inflate: 0.42,
        maxRadius: 6,
        textureAngle: 0.9,
        inkRole: 'main'
      });

      /* まっすぐ伸びる若い木の幹 */
      var trunk = ribbonFromSpine([
        [tx, 28.0, 2.6],
        [tx, 84.0, 4.4],
        [tx, 154.0, 3.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'mi_trunk',
        z: 0.60,
        points: trunk.points,
        spine: trunk.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'wood',
        inflate: 0.52,
        maxRadius: 8,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 上部 2 段の若い横枝（上段は短め・下段はやや広め＝「未」の特徴） */
      var twigTop = ribbonFromSpine([
        [tx - 16.0, 48.0, 2.5],
        [tx, 54.0, 3.2],
        [tx + 16.0, 48.0, 2.5]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'mi_twig_top',
        z: 0.66,
        points: twigTop.points,
        spine: twigTop.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodMid,
        stroke: PAL.ink,
        strokeWidth: 1.7,
        material: 'wood',
        inflate: 0.42,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'main'
      });

      var twigLow = ribbonFromSpine([
        [tx - 22.0, 76.0, 2.8],
        [tx, 84.0, 3.6],
        [tx + 22.0, 76.0, 2.8]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'mi_twig_low',
        z: 0.68,
        points: twigLow.points,
        spine: twigLow.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodMid,
        stroke: PAL.ink,
        strokeWidth: 1.75,
        material: 'wood',
        inflate: 0.44,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 2 段の小枝に茂るみずみずしい若葉 5 枚 */
      var youngLeaves = [
        { id: 'mi_lf_tl', x: tx - 10.0, y: 50.0, len: 18.0, width: 9.0, deg: -145, bend: -2.0, c1: PAL.leafFresh, c2: PAL.leafMid },
        { id: 'mi_lf_tr', x: tx + 10.0, y: 50.0, len: 18.0, width: 9.0, deg: -35, bend: 2.0, c1: PAL.leafFresh, c2: PAL.leafMid },
        { id: 'mi_lf_bl', x: tx - 14.0, y: 78.0, len: 20.0, width: 10.0, deg: -152, bend: -2.2, c1: PAL.leafMid, c2: PAL.leafDeep },
        { id: 'mi_lf_br', x: tx + 14.0, y: 78.0, len: 20.0, width: 10.0, deg: -28, bend: 2.2, c1: PAL.leafMid, c2: PAL.leafDeep },
        { id: 'mi_lf_c', x: tx, y: 42.0, len: 17.0, width: 8.5, deg: -90, bend: 0, c1: PAL.leafFresh, c2: PAL.leafFresh2 }
      ];
      for (var li = 0; li < youngLeaves.length; li++) {
        var lf = youngLeaves[li];
        phoB.addPolygon({
          id: lf.id,
          z: 0.74 + li * 0.035,
          points: leafPolygon({ x: lf.x, y: lf.y, len: lf.len, width: lf.width, angleDeg: lf.deg, bend: lf.bend }),
          fill: lf.c1,
          fill2: lf.c2,
          stroke: PAL.ink,
          strokeWidth: 1.45,
          material: 'foliage',
          inflate: 0.42,
          maxRadius: 6,
          textureAngle: (lf.deg * Math.PI) / 180,
          inkRole: 'main'
        });
      }

      phoB.addPolyline({
        id: 'mi_bark_hi',
        z: 0.94,
        points: [[tx - 1.5, 62.0], [tx - 1.5, 138.0]],
        taper: [0.6, 0.35],
        stroke: PAL.woodHi,
        strokeWidth: 1.1,
        opacity: 0.72,
        material: 'wood',
        carve: 0.24,
        inkRole: 'detail'
      });

      return [
        { role: 'semantic', part: '女', scene: semB.shapes },
        { role: 'phonetic', part: '未', scene: phoB.shapes }
      ];
    }
  });

  /* ==========================================================================
   * 21. 父（会意・甲骨文原典：左上に重厚な石斧の刃＋右下に柄を握る右手「又」）
   * Stage 1 BBox=[62.0, 24.4, 138.0, 175.6]
   * ========================================================================== */
  P.registerChar('父', {
    meta: {
      grade: 2,
      group: 'living',
      kind: 'ideograph',
      stage1Label: '甲骨文',
      officialMemo: '石おのを手に握り持つおとうさんの形'
    },
    build: function () {
      var b = createBuilder('chichi_');

      /* 1) 左上から右下へ斜めに通る丈夫な木柄 */
      var handle = ribbonFromSpine([
        [78.0, 44.0, 5.8],
        [98.0, 88.0, 6.2],
        [114.0, 128.0, 6.0],
        [124.0, 152.0, 5.2]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'axe_handle',
        z: 0.22,
        points: handle.points,
        spine: handle.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'wood',
        inflate: 0.56,
        maxRadius: 10,
        textureAngle: 1.15,
        inkRole: 'main'
      });

      /* 2) 左上端に構える重厚な磨製石斧の刃（x=63..114, y=25..88） */
      var stoneBlade = sampleClosedSpline([
        [90.0, 25.5],
        [113.0, 44.0],
        [102.0, 74.0],
        [78.0, 86.0],
        [63.5, 68.0],
        [68.0, 40.0]
      ], 5);
      b.addPolygon({
        id: 'stone_axe_head',
        z: 0.36,
        points: stoneBlade,
        fill: PAL.stoneLight,
        fill2: PAL.stoneDark,
        stroke: PAL.ink,
        strokeWidth: 2.4,
        material: 'gold',
        inflate: 0.64,
        maxRadius: 16,
        textureAngle: -0.6,
        inkRole: 'main'
      });

      /* 石斧の研ぎ出した刃先の光沢面と革紐の結束 */
      var bevel = sampleClosedSpline([
        [89.0, 28.0],
        [72.0, 42.0],
        [66.5, 66.0],
        [76.0, 78.0],
        [82.0, 62.0],
        [88.0, 42.0]
      ], 4);
      b.addPolygon({
        id: 'axe_bevel',
        z: 0.42,
        points: bevel,
        fill: PAL.silver,
        fill2: PAL.stoneLight,
        opacity: 0.66,
        stroke: null,
        strokeWidth: 0,
        material: 'gold',
        inflate: 0.28,
        maxRadius: 8,
        textureAngle: -0.6,
        inkRole: 'detail'
      });

      var lashing = ribbonFromSpine([
        [79.0, 56.0, 5.2],
        [92.0, 64.0, 5.8],
        [106.0, 60.0, 5.0]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'axe_lashing',
        z: 0.50,
        points: lashing.points,
        spine: lashing.spine,
        fill: PAL.clothWarm,
        fill2: PAL.clothWarm2,
        stroke: PAL.ink,
        strokeWidth: 1.8,
        material: 'cloth',
        inflate: 0.48,
        maxRadius: 7,
        textureAngle: 0.2,
        inkRole: 'main'
      });

      /* 3) 右下から柄をしっかり握り持つ力強い右手「又」（x=78..137, y=96..175） */
      var forearm = ribbonFromSpine([
        [130.0, 173.0, 10.5],
        [124.0, 148.0, 11.2],
        [114.0, 124.0, 11.0]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'hand_arm',
        z: 0.58,
        points: forearm.points,
        spine: forearm.spine,
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'skin',
        inflate: 0.64,
        maxRadius: 13,
        textureAngle: 1.85,
        inkRole: 'main'
      });

      /* 柄へしっかり巻きつく 3 本の指と親指 */
      var fingers = [
        { id: 'grip_f1', pts: [[116.0, 106.0, 5.2], [96.0, 102.0, 4.8], [82.0, 110.0, 4.0]], z: 0.68 },
        { id: 'grip_f2', pts: [[120.0, 120.0, 5.4], [99.0, 118.0, 5.0], [85.0, 126.0, 4.0]], z: 0.72 },
        { id: 'grip_f3', pts: [[118.0, 134.0, 5.0], [99.0, 134.0, 4.6], [88.0, 140.0, 3.8]], z: 0.70 },
        { id: 'grip_thumb', pts: [[124.0, 122.0, 5.2], [116.0, 102.0, 4.8], [108.0, 92.0, 4.2]], z: 0.76 }
      ];
      for (var fi = 0; fi < fingers.length; fi++) {
        var fr = ribbonFromSpine(fingers[fi].pts, { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
        b.addPolygon({
          id: fingers[fi].id,
          z: fingers[fi].z,
          points: fr.points,
          spine: fr.spine,
          fill: PAL.skin,
          fill2: PAL.skin2,
          stroke: PAL.ink,
          strokeWidth: 1.9,
          material: 'skin',
          inflate: 0.52,
          maxRadius: 7,
          textureAngle: 0,
          inkRole: 'main'
        });
      }

      /* 刃先ハイライトと革紐の交差筋・木目 */
      b.addPolyline({
        id: 'blade_edge_hi',
        z: 0.84,
        points: sampleOpenSpline([[85.0, 31.0], [70.0, 46.0], [67.0, 66.0]], 3),
        taper: [0.6, 0.35],
        stroke: PAL.white,
        strokeWidth: 1.5,
        opacity: 0.86,
        material: 'gold',
        carve: 0.3,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'handle_grain',
        z: 0.88,
        points: sampleOpenSpline([[89.0, 74.0], [98.0, 96.0], [104.0, 112.0]], 3),
        taper: [0.6, 0.35],
        stroke: PAL.woodHi,
        strokeWidth: 1.2,
        opacity: 0.72,
        material: 'wood',
        carve: 0.25,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 22. 母（象形・甲骨文原典：左向きにひざまずく女性の胸部に授乳・母性の 2 印）
   * Stage 1 BBox=[71.1, 24.4, 128.9, 175.6]
   * ========================================================================== */
  P.registerChar('母', {
    meta: {
      grade: 2,
      group: 'living',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: 'ひざまずく女性の胸に、母性を示す2つの印を添えた形'
    },
    build: function () {
      var b = createBuilder('haha_');

      /* 細身縦長の左向きにひざまずく女性「女」（x=71.5..128.5, y=24.8..175.2） */
      var wmnShapes = R.buildWithBox(
        R.womanKneelRig,
        'wmn_',
        [71.5, 24.8, 128.5, 175.2],
        {},
        { keepAspect: false, maxStretch: 1.45, zRange: [0.08, 0.74] }
      );
      b.addShapes(wmnShapes);

      /* 胸部に添えた授乳・母性を象徴する 2 つの丸い胸印（甲骨文「母」の 2 点） */
      b.addPolygon({
        id: 'breast_mark_l',
        z: 0.82,
        points: circlePolygon(89.0, 96.0, 5.2, 20),
        fill: PAL.goldHi,
        fill2: PAL.gold,
        stroke: PAL.ink,
        strokeWidth: 1.55,
        material: 'gold',
        inflate: 0.56,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'breast_mark_r',
        z: 0.86,
        points: circlePolygon(101.5, 102.0, 5.2, 20),
        fill: PAL.goldHi,
        fill2: PAL.gold,
        stroke: PAL.ink,
        strokeWidth: 1.55,
        material: 'gold',
        inflate: 0.56,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 胸印の内側光沢点 */
      b.addPolygon({
        id: 'breast_mark_l_hi',
        z: 0.90,
        points: circlePolygon(87.8, 94.6, 1.8, 16),
        fill: PAL.white,
        fill2: PAL.goldCore,
        stroke: null,
        strokeWidth: 0,
        material: 'gold',
        inflate: 0.20,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'breast_mark_r_hi',
        z: 0.92,
        points: circlePolygon(100.3, 100.6, 1.8, 16),
        fill: PAL.white,
        fill2: PAL.goldCore,
        stroke: null,
        strokeWidth: 0,
        material: 'gold',
        inflate: 0.20,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 23. 毎（象形・甲骨文「每」原典：頭上に華やかな髪飾りをつけた左向き女性「母」）
   * Stage 1 BBox=[47.0, 28.0, 153.0, 178.5]
   * ========================================================================== */
  P.registerChar('毎', {
    meta: {
      grade: 2,
      group: 'living',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '華やかな髪飾りをつけた女性の形（草木が次々茂る意から「いつも」）'
    },
    build: function () {
      var b = createBuilder('mai_');

      /* 1) 下段〜中段：左向きにひざまずく女性「母」（x=62..138, y=64..178） */
      var wmnShapes = R.buildWithBox(
        R.womanKneelRig,
        'wmn_',
        [62.0, 64.0, 138.0, 178.0],
        {},
        { keepAspect: true, zRange: [0.08, 0.56] }
      );
      b.addShapes(wmnShapes);

      /* 母性の 2 つの丸印 */
      b.addPolygon({
        id: 'mai_mark_l',
        z: 0.60,
        points: circlePolygon(87.0, 118.0, 4.4, 18),
        fill: PAL.goldHi,
        fill2: PAL.gold,
        stroke: PAL.ink,
        strokeWidth: 1.4,
        material: 'gold',
        inflate: 0.52,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'mai_mark_r',
        z: 0.62,
        points: circlePolygon(98.5, 122.0, 4.4, 18),
        fill: PAL.goldHi,
        fill2: PAL.gold,
        stroke: PAL.ink,
        strokeWidth: 1.4,
        material: 'gold',
        inflate: 0.52,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 2) 頭上に華やかに広がる古代のかんざし・冠羽状の髪飾り（x=48..152, y=28..74） */
      var hairpinBar = ribbonFromSpine([
        [52.0, 64.0, 3.4],
        [100.0, 62.0, 4.4],
        [148.0, 64.0, 3.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'hairpin_bar',
        z: 0.68,
        points: hairpinBar.points,
        spine: hairpinBar.spine,
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'gold',
        inflate: 0.52,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 左右・中央へ扇状に広がる翡翠と羽根の髪飾り（5 房） */
      var plumes = [
        { id: 'orn_l2', x: 86.0, y: 60.0, len: 42.0, width: 15.0, deg: -158, bend: -4.0, c1: PAL.jade, c2: PAL.jade2 },
        { id: 'orn_r2', x: 114.0, y: 60.0, len: 42.0, width: 15.0, deg: -22, bend: 4.0, c1: PAL.jade, c2: PAL.jade2 },
        { id: 'orn_l1', x: 94.0, y: 58.0, len: 36.0, width: 14.0, deg: -124, bend: -3.0, c1: PAL.leafFresh, c2: PAL.jade },
        { id: 'orn_r1', x: 106.0, y: 58.0, len: 36.0, width: 14.0, deg: -56, bend: 3.0, c1: PAL.leafFresh, c2: PAL.jade },
        { id: 'orn_c', x: 100.0, y: 58.0, len: 30.0, width: 13.0, deg: -90, bend: 0, c1: PAL.goldHi, c2: PAL.gold }
      ];
      for (var pi = 0; pi < plumes.length; pi++) {
        var pl = plumes[pi];
        b.addPolygon({
          id: pl.id,
          z: 0.72 + pi * 0.035,
          points: leafPolygon({ x: pl.x, y: pl.y, len: pl.len, width: pl.width, angleDeg: pl.deg, bend: pl.bend }),
          fill: pl.c1,
          fill2: pl.c2,
          stroke: PAL.ink,
          strokeWidth: 1.75,
          material: pi === 4 ? 'gold' : 'feather',
          inflate: 0.48,
          maxRadius: 8,
          textureAngle: (pl.deg * Math.PI) / 180,
          inkRole: 'main'
        });
      }

      /* かんざし中央の翡翠玉と両端の飾り玉 */
      b.addPolygon({
        id: 'orn_jewel_c',
        z: 0.90,
        points: circlePolygon(100.0, 61.0, 6.2, 20),
        fill: PAL.jade,
        fill2: PAL.jade2,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'gold',
        inflate: 0.58,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'orn_bead_l',
        z: 0.92,
        points: circlePolygon(50.0, 64.0, 4.2, 18),
        fill: PAL.goldHi,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.3,
        material: 'gold',
        inflate: 0.46,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'orn_bead_r',
        z: 0.94,
        points: circlePolygon(150.0, 64.0, 4.2, 18),
        fill: PAL.goldHi,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.3,
        material: 'gold',
        inflate: 0.46,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 24. 友（会意・甲骨文原典：右上から左下へ同じ向きに差し伸べる 2 本の右手「又＋又」）
   * Stage 1 BBox=[54.0, 39.3, 165.9, 167.1]
   * ========================================================================== */
  P.registerChar('友', {
    meta: {
      grade: 2,
      group: 'living',
      kind: 'ideograph',
      stage1Label: '甲骨文',
      officialMemo: '2本の右手を同じ向きに並べて助け合う形'
    },
    build: function () {
      var b = createBuilder('tomo_');

      /* 上段の右手（右上から左下へ指を差し伸べる: flipX + flipY） */
      var handTop = R.buildWithBox(
        R.handRightRig,
        'ht_',
        [54.5, 40.0, 146.0, 128.0],
        { idPrefix: 'ht_' },
        { keepAspect: true, flipX: true, flipY: true, zRange: [0.12, 0.46] }
      );
      b.addShapes(handTop);

      /* 上段の手首に添える藍色の袖口 */
      var cuffTop = ribbonFromSpine([
        [124.0, 42.0, 5.2],
        [136.0, 52.0, 5.6],
        [146.0, 64.0, 5.0]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'cuff_top',
        z: 0.50,
        points: cuffTop.points,
        spine: cuffTop.spine,
        fill: PAL.cloth,
        fill2: PAL.cloth2,
        stroke: PAL.ink,
        strokeWidth: 1.8,
        material: 'cloth',
        inflate: 0.48,
        maxRadius: 8,
        textureAngle: 0.78,
        inkRole: 'main'
      });

      /* 下段の右手（同じく右上から左下へ差し伸べて寄り添い支え合う） */
      var handBot = R.buildWithBox(
        R.handRightRig,
        'hb_',
        [74.0, 78.0, 165.5, 166.5],
        { idPrefix: 'hb_' },
        { keepAspect: true, flipX: true, flipY: true, zRange: [0.56, 0.88] }
      );
      b.addShapes(handBot);

      /* 下段の手首に添える茜色の袖口（2 人の手であることを明示） */
      var cuffBot = ribbonFromSpine([
        [144.0, 80.0, 5.2],
        [156.0, 90.0, 5.6],
        [165.0, 102.0, 5.0]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'cuff_bot',
        z: 0.92,
        points: cuffBot.points,
        spine: cuffBot.spine,
        fill: PAL.clothWarm,
        fill2: PAL.clothWarm2,
        stroke: PAL.ink,
        strokeWidth: 1.8,
        material: 'cloth',
        inflate: 0.48,
        maxRadius: 8,
        textureAngle: 0.78,
        inkRole: 'main'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 25. 何（甲骨文原典・単一シーン：左向きに立つ人が肩に長い柄の戈・荷棒を担ぐ姿）
   * Stage 1 BBox=[53.4, 18.8, 146.8, 180.9]  ※必ず単一シーン build 登録
   * ========================================================================== */
  P.registerChar('何', {
    meta: {
      grade: 2,
      group: 'living',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '人が肩の上に長い柄のほこ（戈）や荷を担いで立つ姿'
    },
    build: function () {
      var b = createBuilder('nani_');

      /* === 1) 肩に担いだ長い柄の戈（ほこ）／荷棒（x=54..146, y=19..124） === */
      var pole = ribbonFromSpine([
        [102.0, 21.0, 4.4],
        [106.0, 62.0, 4.8],
        [110.0, 104.0, 4.6],
        [114.0, 134.0, 3.8]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'halberd_pole',
        z: 0.16,
        points: pole.points,
        spine: pole.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'wood',
        inflate: 0.54,
        maxRadius: 9,
        textureAngle: 1.5,
        inkRole: 'main'
      });

      /* 左前方へ伸びる青銅の戈（ほこ）の刃先（x=54..104, y=28..56） */
      var bladePts = sampleClosedSpline([
        [54.5, 44.0],
        [72.0, 32.0],
        [105.0, 32.0],
        [107.0, 48.0],
        [76.0, 50.0]
      ], 5);
      b.addPolygon({
        id: 'halberd_blade',
        z: 0.24,
        points: bladePts,
        fill: PAL.silver,
        fill2: PAL.stoneMid,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'gold',
        inflate: 0.52,
        maxRadius: 10,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 右後方へ突き出す戈の内（ない・柄留め）と房飾り（x=106..146, y=30..64） */
      var butt = ribbonFromSpine([
        [105.0, 39.0, 5.2],
        [124.0, 37.0, 5.0],
        [142.0, 38.0, 4.2]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'halberd_butt',
        z: 0.22,
        points: butt.points,
        spine: butt.spine,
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

      /* 荷紐・房飾り（右端に垂れる赤い紐） */
      var tassel = ribbonFromSpine([
        [136.0, 42.0, 3.8],
        [142.0, 56.0, 4.4],
        [145.0, 72.0, 3.2]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.8 });
      b.addPolygon({
        id: 'halberd_tassel',
        z: 0.26,
        points: tassel.points,
        spine: tassel.spine,
        fill: PAL.clothWarm,
        fill2: PAL.clothWarm2,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'cloth',
        inflate: 0.44,
        maxRadius: 6,
        textureAngle: 1.4,
        inkRole: 'detail'
      });

      /* === 2) 左向きに凛と立つ人物（x=70..130, y=56..180） === */
      /* 後ろ脚と前脚 */
      var legR = ribbonFromSpine([
        [106.0, 128.0, 7.2],
        [114.0, 152.0, 6.2],
        [120.0, 174.0, 4.8]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'person_leg_r',
        z: 0.34,
        points: legR.points,
        spine: legR.spine,
        fill: PAL.cloth2,
        fill2: PAL.clothDark,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'cloth',
        inflate: 0.50,
        maxRadius: 9,
        textureAngle: 1.35,
        inkRole: 'main'
      });

      var legL = ribbonFromSpine([
        [94.0, 128.0, 7.4],
        [86.0, 152.0, 6.4],
        [78.0, 174.0, 4.8]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'person_leg_l',
        z: 0.38,
        points: legL.points,
        spine: legL.spine,
        fill: PAL.cloth,
        fill2: PAL.cloth2,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'cloth',
        inflate: 0.52,
        maxRadius: 9,
        textureAngle: 1.8,
        inkRole: 'main'
      });

      /* 左右の履物 */
      b.addPolygon({
        id: 'shoe_l',
        z: 0.42,
        points: ellipsePolygon(74.0, 176.0, 7.5, 4.0, -0.08, 18),
        fill: PAL.woodDark,
        fill2: PAL.hair2,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'wood',
        inflate: 0.38,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'shoe_r',
        z: 0.43,
        points: ellipsePolygon(122.0, 176.0, 7.5, 4.0, 0.08, 18),
        fill: PAL.woodDark,
        fill2: PAL.hair2,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'wood',
        inflate: 0.38,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 上衣の胴体 */
      var tunic = sampleClosedSpline([
        [88.0, 86.0],
        [114.0, 86.0],
        [122.0, 118.0],
        [118.0, 142.0],
        [82.0, 142.0],
        [80.0, 114.0]
      ], 5);
      b.addPolygon({
        id: 'person_tunic',
        z: 0.50,
        points: tunic,
        fill: PAL.cloth,
        fill2: PAL.cloth2,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'cloth',
        inflate: 0.62,
        maxRadius: 15,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 腰帯 */
      var belt = ribbonFromSpine([
        [81.0, 122.0, 3.8],
        [100.0, 124.0, 4.2],
        [120.0, 122.0, 3.8]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'person_belt',
        z: 0.56,
        points: belt.points,
        spine: belt.spine,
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

      /* 左向きの頭部と古代結髪（簡潔な図鑑横顔） */
      b.addPolygon({
        id: 'person_head',
        z: 0.64,
        points: ellipsePolygon(92.0, 68.0, 14.0, 15.5, -0.08, 24),
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'skin',
        inflate: 0.62,
        maxRadius: 12,
        textureAngle: 0,
        inkRole: 'main'
      });

      var hair = sampleClosedSpline([
        [84.0, 53.0],
        [104.0, 53.0],
        [110.0, 68.0],
        [104.0, 82.0],
        [94.0, 78.0],
        [96.0, 64.0]
      ], 4);
      b.addPolygon({
        id: 'person_hair',
        z: 0.70,
        points: hair,
        fill: PAL.hair,
        fill2: PAL.hair2,
        stroke: PAL.ink,
        strokeWidth: 1.75,
        material: 'hair',
        inflate: 0.50,
        maxRadius: 9,
        textureAngle: 0.4,
        inkRole: 'main'
      });

      /* 柄をしっかり支え持つ腕と手 */
      var arm = ribbonFromSpine([
        [98.0, 96.0, 5.8],
        [104.0, 106.0, 5.4],
        [110.0, 96.0, 4.8]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'person_arm',
        z: 0.78,
        points: arm.points,
        spine: arm.spine,
        fill: PAL.clothLight,
        fill2: PAL.cloth,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'cloth',
        inflate: 0.50,
        maxRadius: 8,
        textureAngle: -0.4,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'person_hand',
        z: 0.84,
        points: circlePolygon(110.0, 94.0, 5.2, 18),
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'skin',
        inflate: 0.48,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 刃先ハイライトと衣のドレープ線 */
      b.addPolyline({
        id: 'blade_hi',
        z: 0.88,
        points: sampleOpenSpline([[62.0, 42.0], [82.0, 36.0], [100.0, 36.0]], 3),
        taper: [0.55, 0.35],
        stroke: PAL.white,
        strokeWidth: 1.4,
        opacity: 0.85,
        material: 'gold',
        carve: 0.3,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'tunic_fold',
        z: 0.92,
        points: sampleOpenSpline([[92.0, 102.0], [90.0, 122.0], [88.0, 138.0]], 3),
        taper: [0.6, 0.35],
        stroke: PAL.clothDark,
        strokeWidth: 1.25,
        opacity: 0.72,
        material: 'cloth',
        carve: -0.28,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 26. 自（象形・甲骨文原典：正面から見た人間の鼻・鼻梁・小鼻・2 鼻孔）
   * Stage 1 BBox=[50.3, 24.4, 149.7, 175.6]
   * ========================================================================== */
  P.registerChar('自', {
    meta: {
      grade: 2,
      group: 'living',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '正面から見た人の鼻の形（自分を指すとき鼻を指すことから「じぶん」）'
    },
    build: function () {
      var b = createBuilder('mizukara_');

      /* 1) 左右に丸く膨らむ小鼻（鼻翼）の外郭 */
      b.addPolygon({
        id: 'ala_l',
        z: 0.20,
        points: sampleClosedSpline([
          [78.0, 114.0],
          [56.0, 126.0],
          [51.5, 148.0],
          [62.0, 168.0],
          [84.0, 168.0],
          [88.0, 138.0]
        ], 5),
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 2.3,
        material: 'skin',
        inflate: 0.66,
        maxRadius: 16,
        textureAngle: 1.2,
        inkRole: 'main'
      });

      b.addPolygon({
        id: 'ala_r',
        z: 0.22,
        points: sampleClosedSpline([
          [122.0, 114.0],
          [144.0, 126.0],
          [148.5, 148.0],
          [138.0, 168.0],
          [116.0, 168.0],
          [112.0, 138.0]
        ], 5),
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 2.3,
        material: 'skin',
        inflate: 0.66,
        maxRadius: 16,
        textureAngle: 1.9,
        inkRole: 'main'
      });

      /* 2) 上端の眉間〜鼻梁〜丸い鼻先（鼻尖）へ連なる正面本体 */
      var noseMain = sampleClosedSpline([
        [80.0, 26.0],
        [100.0, 24.5],
        [120.0, 26.0],
        [122.0, 68.0],
        [126.0, 114.0],
        [124.0, 152.0],
        [100.0, 174.5],
        [76.0, 152.0],
        [74.0, 114.0],
        [78.0, 68.0]
      ], 5);
      b.addPolygon({
        id: 'nose_body',
        z: 0.36,
        points: noseMain,
        spine: [
          [100.0, 34.0, 18.0],
          [100.0, 96.0, 22.0],
          [100.0, 150.0, 20.0]
        ],
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 2.4,
        material: 'skin',
        inflate: 0.72,
        maxRadius: 22,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 左右側面の柔らかな立体陰影帯（鼻筋を際立たせる） */
      var sideShadeL = sampleClosedSpline([
        [82.0, 36.0],
        [92.0, 38.0],
        [90.0, 134.0],
        [78.0, 136.0],
        [77.0, 82.0]
      ], 4);
      b.addPolygon({
        id: 'side_shade_l',
        z: 0.44,
        points: sideShadeL,
        fill: PAL.skin2,
        fill2: PAL.earthLight,
        opacity: 0.56,
        stroke: null,
        strokeWidth: 0,
        material: 'skin',
        inflate: 0.24,
        maxRadius: 10,
        textureAngle: 1.57,
        inkRole: 'detail'
      });
      var sideShadeR = sampleClosedSpline([
        [118.0, 36.0],
        [108.0, 38.0],
        [110.0, 134.0],
        [122.0, 136.0],
        [123.0, 82.0]
      ], 4);
      b.addPolygon({
        id: 'side_shade_r',
        z: 0.46,
        points: sideShadeR,
        fill: PAL.skin2,
        fill2: PAL.earthLight,
        opacity: 0.62,
        stroke: null,
        strokeWidth: 0,
        material: 'skin',
        inflate: 0.24,
        maxRadius: 10,
        textureAngle: 1.57,
        inkRole: 'detail'
      });

      /* 中央の明るい鼻筋ハイライトと鼻先の丸み光沢 */
      var bridgeHi = sampleClosedSpline([
        [95.0, 34.0],
        [105.0, 34.0],
        [108.0, 128.0],
        [100.0, 144.0],
        [92.0, 128.0]
      ], 4);
      b.addPolygon({
        id: 'bridge_hi',
        z: 0.54,
        points: bridgeHi,
        fill: PAL.skinHi,
        fill2: PAL.skin,
        opacity: 0.72,
        stroke: null,
        strokeWidth: 0,
        material: 'skin',
        inflate: 0.36,
        maxRadius: 10,
        textureAngle: 1.57,
        inkRole: 'detail'
      });

      /* 3) 下端の 2 つの鼻孔（左右対称の深い陰影楕円） */
      b.addPolygon({
        id: 'nostril_l',
        z: 0.68,
        points: ellipsePolygon(76.5, 155.0, 11.5, 6.2, 0.22, 22),
        fill: PAL.earthDark,
        fill2: PAL.inkDeep,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'skin',
        inflate: 0.22,
        maxRadius: 6,
        textureAngle: 0.22,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'nostril_r',
        z: 0.70,
        points: ellipsePolygon(123.5, 155.0, 11.5, 6.2, -0.22, 22),
        fill: PAL.earthDark,
        fill2: PAL.inkDeep,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'skin',
        inflate: 0.22,
        maxRadius: 6,
        textureAngle: -0.22,
        inkRole: 'main'
      });

      /* 4) 古文字「自」の横線骨格を優しく表す鼻梁の立体陰影ライン */
      var contourLines = [
        [[84.0, 66.0], [100.0, 69.0], [116.0, 66.0]],
        [[82.0, 100.0], [100.0, 104.0], [118.0, 100.0]],
        [[84.0, 134.0], [100.0, 140.0], [116.0, 134.0]]
      ];
      for (var ci = 0; ci < contourLines.length; ci++) {
        b.addPolyline({
          id: 'nose_contour_' + ci,
          z: 0.78 + ci * 0.03,
          points: sampleOpenSpline(contourLines[ci], 3),
          taper: [0.45, 0.45],
          stroke: PAL.earthMid,
          strokeWidth: 1.35,
          opacity: 0.66,
          material: 'skin',
          carve: -0.25,
          inkRole: 'detail'
        });
      }

      /* 鼻先の明るい頂点光沢線 */
      b.addPolyline({
        id: 'tip_glint',
        z: 0.90,
        points: sampleOpenSpline([[95.0, 128.0], [100.0, 124.0], [105.0, 128.0]], 3),
        taper: [0.4, 0.4],
        stroke: PAL.white,
        strokeWidth: 1.45,
        opacity: 0.76,
        material: 'skin',
        carve: 0.3,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 27. 馬（象形・甲骨文原典：左向き縦立ち姿・大きな目・豊かなたてがみ・4 脚・尾）
   * Stage 1 BBox=[62.2, 24.2, 142.2, 176.9]  ※ h > w 必須・横走り禁止
   * ========================================================================== */
  P.registerChar('馬', {
    meta: {
      grade: 2,
      group: 'living',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '大きな目となびくたてがみ・尾を持つ馬の縦立ち姿'
    },
    build: function () {
      var b = createBuilder('uma_');

      /* 1) 右下へ豊かに垂れ流れる馬の尾（x=120..141, y=108..174） */
      var tail = ribbonFromSpine([
        [120.0, 114.0, 5.4],
        [132.0, 134.0, 6.8],
        [136.0, 156.0, 5.6],
        [132.0, 173.0, 2.8]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 3.5 });
      b.addPolygon({
        id: 'horse_tail',
        z: 0.14,
        points: tail.points,
        spine: tail.spine,
        fill: PAL.hair,
        fill2: PAL.hair2,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'hair',
        inflate: 0.54,
        maxRadius: 9,
        textureAngle: 1.45,
        inkRole: 'main'
      });

      /* 2) 右側の首筋〜背中に豊かになびく 3 房のたてがみ（甲骨文「馬」の象徴） */
      var maneLocks = [
        { id: 'mane_1', pts: [[108.0, 44.0, 5.0], [124.0, 48.0, 4.4], [137.0, 56.0, 2.2]], z: 0.18 },
        { id: 'mane_2', pts: [[112.0, 62.0, 5.4], [128.0, 68.0, 4.6], [140.0, 76.0, 2.2]], z: 0.20 },
        { id: 'mane_3', pts: [[114.0, 82.0, 5.4], [129.0, 90.0, 4.6], [140.0, 99.0, 2.2]], z: 0.22 }
      ];
      for (var mi = 0; mi < maneLocks.length; mi++) {
        var mr = ribbonFromSpine(maneLocks[mi].pts, { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.8 });
        b.addPolygon({
          id: maneLocks[mi].id,
          z: maneLocks[mi].z,
          points: mr.points,
          spine: mr.spine,
          fill: PAL.hair,
          fill2: PAL.hair2,
          stroke: PAL.ink,
          strokeWidth: 1.9,
          material: 'hair',
          inflate: 0.50,
          maxRadius: 8,
          textureAngle: 0.45,
          inkRole: 'main'
        });
      }

      /* 3) 奥側・手前側の 4 本の引き締まった脚と蹄（y=124..176） */
      var legs = [
        { id: 'leg_fl_back', pts: [[86.0, 126.0, 4.0], [84.0, 152.0, 3.2], [82.0, 173.0, 2.8]], c1: PAL.furDark, c2: PAL.woodDark, z: 0.26 },
        { id: 'leg_rl_back', pts: [[114.0, 128.0, 4.0], [116.0, 152.0, 3.2], [118.0, 173.0, 2.8]], c1: PAL.furDark, c2: PAL.woodDark, z: 0.27 },
        { id: 'leg_fl_front', pts: [[78.0, 124.0, 4.4], [75.0, 152.0, 3.6], [73.0, 173.5, 3.1]], c1: PAL.furMid, c2: PAL.furDark, z: 0.32 },
        { id: 'leg_rl_front', pts: [[104.0, 128.0, 4.4], [105.0, 152.0, 3.6], [106.0, 173.5, 3.1]], c1: PAL.furMid, c2: PAL.furDark, z: 0.34 }
      ];
      for (var li = 0; li < legs.length; li++) {
        var lg = legs[li];
        var lr = ribbonFromSpine(lg.pts, { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
        b.addPolygon({
          id: lg.id,
          z: lg.z,
          points: lr.points,
          spine: lr.spine,
          fill: lg.c1,
          fill2: lg.c2,
          stroke: PAL.ink,
          strokeWidth: 1.8,
          material: 'hair',
          inflate: 0.48,
          maxRadius: 7,
          textureAngle: 1.57,
          inkRole: 'main'
        });
      }

      /* 4) すらりと縦にそびえる首と引き締まった馬の胴体（縦立ちシルエット） */
      var bodyNeck = sampleClosedSpline([
        [94.0, 46.0],
        [114.0, 52.0],
        [120.0, 86.0],
        [124.0, 114.0],
        [116.0, 134.0],
        [96.0, 136.0],
        [74.0, 128.0],
        [76.0, 102.0],
        [86.0, 74.0]
      ], 5);
      b.addPolygon({
        id: 'horse_body',
        z: 0.44,
        points: bodyNeck,
        spine: [
          [102.0, 58.0, 13.0],
          [102.0, 96.0, 18.0],
          [98.0, 124.0, 18.0]
        ],
        fill: PAL.furLight,
        fill2: PAL.furMid,
        stroke: PAL.ink,
        strokeWidth: 2.3,
        material: 'hair',
        inflate: 0.68,
        maxRadius: 18,
        textureAngle: 1.5,
        inkRole: 'main'
      });

      /* 胸〜肩の筋肉ハイライト帯 */
      var chestHi = sampleClosedSpline([
        [89.0, 78.0],
        [100.0, 82.0],
        [96.0, 118.0],
        [82.0, 118.0],
        [80.0, 96.0]
      ], 4);
      b.addPolygon({
        id: 'horse_chest_hi',
        z: 0.50,
        points: chestHi,
        fill: PAL.shellMid,
        fill2: PAL.furLight,
        opacity: 0.52,
        stroke: null,
        strokeWidth: 0,
        material: 'hair',
        inflate: 0.28,
        maxRadius: 10,
        textureAngle: 1.57,
        inkRole: 'detail'
      });

      /* 5) 上端のピンと立った両耳 */
      var earL = sampleClosedSpline([
        [91.0, 40.0],
        [93.0, 25.5],
        [101.0, 36.0]
      ], 4);
      b.addPolygon({
        id: 'horse_ear_l',
        z: 0.54,
        points: earL,
        fill: PAL.furMid,
        fill2: PAL.furDark,
        stroke: PAL.ink,
        strokeWidth: 1.75,
        material: 'hair',
        inflate: 0.42,
        maxRadius: 6,
        textureAngle: 1.57,
        inkRole: 'main'
      });
      var earR = sampleClosedSpline([
        [102.0, 40.0],
        [109.0, 26.5],
        [113.0, 41.0]
      ], 4);
      b.addPolygon({
        id: 'horse_ear_r',
        z: 0.56,
        points: earR,
        fill: PAL.furLight,
        fill2: PAL.furMid,
        stroke: PAL.ink,
        strokeWidth: 1.75,
        material: 'hair',
        inflate: 0.42,
        maxRadius: 6,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 6) 左向きの凛々しい馬の頭部・鼻づら（x=63..112, y=35..74） */
      var horseHead = sampleClosedSpline([
        [92.0, 36.0],
        [111.0, 40.0],
        [114.0, 56.0],
        [96.0, 68.0],
        [72.0, 72.0],
        [63.0, 64.0],
        [66.0, 52.0],
        [80.0, 42.0]
      ], 5);
      b.addPolygon({
        id: 'horse_head',
        z: 0.64,
        points: horseHead,
        spine: [
          [102.0, 48.0, 12.0],
          [84.0, 56.0, 10.0],
          [69.0, 62.0, 7.0]
        ],
        fill: PAL.furLight,
        fill2: PAL.furMid,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'hair',
        inflate: 0.66,
        maxRadius: 14,
        textureAngle: -0.35,
        inkRole: 'main'
      });

      /* 鼻先の濃い毛と鼻孔 */
      b.addPolygon({
        id: 'horse_muzzle',
        z: 0.70,
        points: ellipsePolygon(68.5, 63.0, 6.2, 5.8, -0.3, 18),
        fill: PAL.furDark,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 1.4,
        material: 'hair',
        inflate: 0.42,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 7) 甲骨文「馬」の特徴である大きく凛々しい瞳 */
      b.addPolygon({
        id: 'horse_eye_ring',
        z: 0.76,
        points: ellipsePolygon(89.5, 50.0, 6.2, 5.2, -0.15, 22),
        fill: PAL.paper,
        fill2: PAL.featherCream2,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'feather',
        inflate: 0.30,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'horse_eye_pupil',
        z: 0.80,
        points: circlePolygon(88.8, 50.0, 3.3, 18),
        fill: PAL.hair2,
        fill2: PAL.inkDeep,
        stroke: null,
        strokeWidth: 0,
        material: 'hair',
        inflate: 0.40,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'horse_eye_glint',
        z: 0.84,
        points: circlePolygon(87.6, 48.8, 1.2, 16),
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

      /* たてがみ・尾の毛流れハイライト */
      b.addPolyline({
        id: 'mane_flow',
        z: 0.88,
        points: sampleOpenSpline([[114.0, 50.0], [126.0, 64.0], [134.0, 88.0]], 3),
        taper: [0.7, 0.3],
        stroke: PAL.hairHi,
        strokeWidth: 1.25,
        opacity: 0.72,
        material: 'hair',
        carve: 0.24,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'tail_flow',
        z: 0.90,
        points: sampleOpenSpline([[125.0, 124.0], [133.0, 146.0], [132.0, 166.0]], 3),
        taper: [0.7, 0.3],
        stroke: PAL.hairHi,
        strokeWidth: 1.25,
        opacity: 0.72,
        material: 'hair',
        carve: 0.24,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
