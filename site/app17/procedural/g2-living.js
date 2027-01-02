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
   * 1. 羽（象形・小篆原典：左右に並んで広がる 2 枚の鳥の羽根）
   * Stage 1 BBox=[51.3, 28.8, 145.8, 182.5]
   * ========================================================================== */
  P.registerChar('羽', {
    meta: {
      grade: 2,
      group: 'living',
      kind: 'pictograph',
      stage1Label: '小篆',
      officialMemo: '左右に広げた鳥の羽（つばさ）の形'
    },
    build: function () {
      var b = createBuilder('hane_');

      /* 右側の翼羽（象牙〜淡黄金の豊かな片側羽弁、小篆の右羽 x≈98..146 に呼応） */
      R.featherPlumeFullRig(b, {
        idPrefix: 'r',
        zBase: 0.10,
        zSpan: 0.40,
        shaftCtrl: [
          [120.5, 30.5, 1.8],
          [140.5, 58.0, 2.7],
          [140.5, 114.0, 2.7],
          [134.0, 179.5, 1.9]
        ],
        widthL: 34.5,
        widthR: 4.0,
        notchesL: [0.30, 0.56, 0.78],
        vaneEndT: 0.89,
        barbCount: 8,
        scale: 1.0,
        fill: PAL.featherCream,
        fill2: PAL.featherCream2,
        shadeFill: PAL.goldHi,
        barbStroke: PAL.gold2,
        strokeWidth: 1.95
      });

      /* 左側の翼羽（空色〜和紙白の豊かな片側羽弁、小篆の左羽 x≈52..96 に呼応） */
      R.featherPlumeFullRig(b, {
        idPrefix: 'l',
        zBase: 0.54,
        zSpan: 0.42,
        shaftCtrl: [
          [68.0, 30.5, 1.8],
          [88.0, 58.0, 2.7],
          [88.0, 114.0, 2.7],
          [81.5, 179.5, 1.9]
        ],
        widthL: 35.0,
        widthR: 4.0,
        notchesL: [0.30, 0.56, 0.78],
        vaneEndT: 0.89,
        barbCount: 8,
        scale: 1.0,
        fill: PAL.featherSky,
        fill2: PAL.featherSky2,
        shadeFill: PAL.birdHi,
        barbStroke: PAL.birdBlue2,
        strokeWidth: 1.95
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
   * 6. 肉（象形・甲骨文原典：「く」の字に折れ曲がる縦長切り身肉＋斜め平行の霜降り筋）
   * Stage 1 BBox=[75.9, 24.4, 124.1, 175.6]  ※ w <= 80 && h >= 110 必須
   * ========================================================================== */
  P.registerChar('肉', {
    meta: {
      grade: 2,
      group: 'living',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '肉の切り身と、その筋目を描いた形'
    },
    build: function () {
      var b = createBuilder('niku_');

      /* 1) 甲骨文「肉」どおり「く」の字（弓なり角張り）に縦長に折れ曲がる切り身本体
       *    x≈76..124（w≈48）, y≈25..175（h≈150） */
      var meatOuter = sampleClosedSpline([
        [105.0, 25.0],
        [114.0, 52.0],
        [123.0, 88.0],
        [121.0, 116.0],
        [106.0, 142.0],
        [84.0, 174.5],
        [78.0, 172.0],
        [92.0, 138.0],
        [84.0, 108.0],
        [77.5, 92.0],
        [93.0, 74.0],
        [100.5, 48.0]
      ], 5);
      b.addPolygon({
        id: 'meat_outer',
        z: 0.22,
        points: meatOuter,
        spine: [
          [106.0, 36.0, 7.0],
          [105.0, 92.0, 17.0],
          [101.0, 130.0, 12.0],
          [82.0, 168.0, 4.5]
        ],
        fill: PAL.vermilion,
        fill2: PAL.vermilion2,
        stroke: PAL.ink,
        strokeWidth: 2.25,
        material: 'flame',
        inflate: 0.64,
        maxRadius: 15,
        textureAngle: 1.45,
        inkRole: 'main'
      });

      /* 2) 右外側の弓なり外縁に沿う淡いクリーム色の皮脂縁（脂身層） */
      var fatRind = sampleClosedSpline([
        [105.5, 27.0],
        [114.0, 54.0],
        [122.0, 89.0],
        [119.5, 116.0],
        [104.5, 142.0],
        [86.0, 169.0],
        [84.0, 165.0],
        [99.5, 136.0],
        [112.0, 112.0],
        [114.0, 88.0],
        [107.0, 56.0]
      ], 4);
      b.addPolygon({
        id: 'fat_rind',
        z: 0.34,
        points: fatRind,
        fill: PAL.featherCream,
        fill2: PAL.shellLight,
        stroke: PAL.inkSoft,
        strokeWidth: 1.15,
        material: 'skin',
        inflate: 0.36,
        maxRadius: 7,
        textureAngle: 1.45,
        inkRole: 'detail'
      });

      /* 3) 「く」の字断面の艶やかな赤身層 */
      var leanCore = sampleClosedSpline([
        [103.5, 48.0],
        [112.5, 86.0],
        [110.5, 112.0],
        [96.5, 138.0],
        [88.0, 112.0],
        [83.5, 92.0],
        [96.5, 76.0]
      ], 4);
      b.addPolygon({
        id: 'lean_core',
        z: 0.42,
        points: leanCore,
        fill: PAL.clothWarm,
        fill2: PAL.vermilion,
        opacity: 0.80,
        stroke: null,
        strokeWidth: 0,
        material: 'skin',
        inflate: 0.34,
        maxRadius: 9,
        textureAngle: 1.4,
        inkRole: 'detail'
      });

      /* 4) 内部に斜め平行に走る 3 本の霜降り筋・あばら筋（甲骨文「肉」の象徴的な斜め筋） */
      var marbleSpecs = [
        { id: 'marble_band_1', pts: [[94.0, 74.0, 1.9], [104.5, 67.0, 2.2], [113.0, 60.0, 1.5]], z: 0.56 },
        { id: 'marble_band_2', pts: [[82.5, 96.0, 2.2], [99.0, 88.0, 2.5], [116.5, 80.5, 1.8]], z: 0.60 },
        { id: 'marble_band_3', pts: [[89.0, 118.0, 2.0], [102.5, 110.5, 2.3], [114.5, 103.0, 1.6]], z: 0.64 }
      ];
      for (var mi = 0; mi < marbleSpecs.length; mi++) {
        var mb = ribbonFromSpine(marbleSpecs[mi].pts, { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
        b.addPolygon({
          id: marbleSpecs[mi].id,
          z: marbleSpecs[mi].z,
          points: mb.points,
          spine: mb.spine,
          fill: PAL.featherCream,
          fill2: PAL.skinHi,
          stroke: PAL.vermilion2,
          strokeWidth: 1.05,
          material: 'skin',
          inflate: 0.34,
          maxRadius: 5,
          textureAngle: -0.45,
          inkRole: 'main'
        });
      }

      /* 5) 下端の鋭い切り口筋と赤身の繊維ライン */
      var fibers = [
        [[98.0, 56.0], [106.0, 50.0], [110.5, 46.0]],
        [[87.5, 106.0], [101.0, 99.0], [114.5, 92.5]],
        [[91.0, 134.0], [101.0, 127.0], [109.0, 121.0]]
      ];
      for (var fi = 0; fi < fibers.length; fi++) {
        b.addPolyline({
          id: 'meat_fiber_' + fi,
          z: 0.74 + fi * 0.04,
          points: sampleOpenSpline(fibers[fi], 3),
          taper: [0.65, 0.35],
          stroke: PAL.paper,
          strokeWidth: 1.05,
          opacity: 0.76,
          material: 'skin',
          carve: 0.22,
          inkRole: 'detail'
        });
      }

      /* 左くびれ縁の陰影ライン */
      b.addPolyline({
        id: 'meat_shade_line',
        z: 0.88,
        points: sampleOpenSpline([[102.0, 44.0], [95.0, 74.0], [80.0, 92.0], [93.5, 134.0], [81.0, 168.0]], 4),
        taper: [0.55, 0.35],
        stroke: PAL.vermilion2,
        strokeWidth: 1.25,
        opacity: 0.72,
        material: 'flame',
        carve: -0.30,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 7. 毛（象形・金文原典：毛根軸から扇状・Ψ字にふんわり開く一房の獣毛・羽毛）
   * Stage 1 BBox=[50.4, 27.3, 147.9, 176.9]
   * ========================================================================== */
  P.registerChar('毛', {
    meta: {
      grade: 2,
      group: 'living',
      kind: 'pictograph',
      stage1Label: '金文',
      officialMemo: '細い毛がふさふさと生えた毛の形'
    },
    build: function () {
      var b = createBuilder('ke_');

      /* 1) 下端から中央へゆるやかに湾曲して立ち上がる毛根軸（金文「毛」の縦主幹） */
      var rootStem = ribbonFromSpine([
        [102.0, 175.5, 2.2],
        [101.5, 146.0, 5.2],
        [99.5, 106.0, 5.8],
        [97.5, 62.0, 4.6],
        [90.5, 31.0, 2.4]
      ], { samplesPerSeg: 5, capStart: 'pointed', capEnd: 'pointed', tipStartLen: 3.0, tipEndLen: 2.8 });
      b.addPolygon({
        id: 'hair_root_shaft',
        z: 0.56,
        points: rootStem.points,
        spine: rootStem.spine,
        fill: PAL.featherShaft,
        fill2: PAL.shellMid,
        stroke: PAL.ink,
        strokeWidth: 2.05,
        material: 'feather',
        inflate: 0.50,
        maxRadius: 9,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 2) 下段〜中段から左右へふんわり反り上がる 2 本の柔らかな毛房（金文下側の張り出し） */
      var plumeLowL = ribbonFromSpine([
        [99.0, 120.0, 5.2],
        [78.0, 114.0, 7.6],
        [60.0, 99.0, 5.8],
        [51.5, 92.0, 2.2]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 3.4 });
      b.addPolygon({
        id: 'plume_low_l',
        z: 0.24,
        points: plumeLowL.points,
        spine: plumeLowL.spine,
        fill: PAL.furLight,
        fill2: PAL.furMid,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'hair',
        inflate: 0.52,
        maxRadius: 10,
        textureAngle: 2.6,
        inkRole: 'main'
      });

      var plumeLowR = ribbonFromSpine([
        [101.0, 120.0, 5.2],
        [122.0, 114.0, 7.6],
        [139.0, 99.0, 5.8],
        [147.0, 92.0, 2.2]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 3.4 });
      b.addPolygon({
        id: 'plume_low_r',
        z: 0.26,
        points: plumeLowR.points,
        spine: plumeLowR.spine,
        fill: PAL.furLight,
        fill2: PAL.furMid,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'hair',
        inflate: 0.52,
        maxRadius: 10,
        textureAngle: 0.5,
        inkRole: 'main'
      });

      /* 3) 上段で Ψ 字・扇状に上〜左上・右上へ揺れ開く 3 本の柔らかな毛房 */
      var plumeTopL = ribbonFromSpine([
        [98.0, 88.0, 5.8],
        [81.0, 74.0, 8.6],
        [67.0, 52.0, 6.8],
        [54.5, 42.0, 2.4]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 3.5 });
      b.addPolygon({
        id: 'plume_top_l',
        z: 0.34,
        points: plumeTopL.points,
        spine: plumeTopL.spine,
        fill: PAL.featherCream,
        fill2: PAL.furLight,
        stroke: PAL.ink,
        strokeWidth: 1.95,
        material: 'hair',
        inflate: 0.56,
        maxRadius: 11,
        textureAngle: -2.2,
        inkRole: 'main'
      });

      var plumeTopC = ribbonFromSpine([
        [98.5, 86.0, 6.4],
        [97.0, 58.0, 9.2],
        [88.0, 36.0, 6.4],
        [74.0, 28.5, 2.4]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 3.2 });
      b.addPolygon({
        id: 'plume_top_c',
        z: 0.42,
        points: plumeTopC.points,
        spine: plumeTopC.spine,
        fill: PAL.featherCream,
        fill2: PAL.shellMid,
        stroke: PAL.ink,
        strokeWidth: 1.95,
        material: 'hair',
        inflate: 0.58,
        maxRadius: 12,
        textureAngle: -1.7,
        inkRole: 'main'
      });

      var plumeTopR = ribbonFromSpine([
        [100.5, 88.0, 5.8],
        [118.0, 74.0, 8.6],
        [130.0, 52.0, 6.6],
        [143.5, 42.0, 2.4]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 3.5 });
      b.addPolygon({
        id: 'plume_top_r',
        z: 0.36,
        points: plumeTopR.points,
        spine: plumeTopR.spine,
        fill: PAL.featherCream,
        fill2: PAL.furLight,
        stroke: PAL.ink,
        strokeWidth: 1.95,
        material: 'hair',
        inflate: 0.56,
        maxRadius: 11,
        textureAngle: -0.9,
        inkRole: 'main'
      });

      /* 4) 各毛房の繊細な毛流れ筋（5 本）と主軸の艶線 */
      var strands = [
        [[96.0, 118.0], [76.0, 111.0], [56.0, 96.0]],
        [[103.0, 118.0], [123.0, 111.0], [142.0, 96.0]],
        [[95.0, 84.0], [79.0, 68.0], [60.0, 46.0]],
        [[98.0, 82.0], [95.0, 54.0], [80.0, 32.0]],
        [[103.0, 84.0], [120.0, 68.0], [138.0, 46.0]]
      ];
      for (var si = 0; si < strands.length; si++) {
        b.addPolyline({
          id: 'fur_strand_' + si,
          z: 0.68 + si * 0.035,
          points: sampleOpenSpline(strands[si], 4),
          taper: [0.85, 0.22],
          stroke: PAL.furDark,
          strokeWidth: 1.15,
          opacity: 0.72,
          material: 'hair',
          carve: -0.26,
          inkRole: 'detail'
        });
      }

      b.addPolyline({
        id: 'shaft_hi',
        z: 0.90,
        points: sampleOpenSpline([[101.0, 166.0], [99.5, 116.0], [96.5, 68.0], [90.0, 38.0]], 4),
        taper: [0.55, 0.28],
        stroke: PAL.white,
        strokeWidth: 1.3,
        opacity: 0.80,
        material: 'feather',
        carve: 0.28,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 8. 鳴（会意・部品古文字原典：左中段に程よい開いた「口」＋右側に左向き全身立ち姿の「鳥」）
   * Stage 1 BBox=[8.0, 10.0, 192.0, 190.0]
   * ========================================================================== */
  P.registerChar('鳴', {
    meta: {
      grade: 2,
      group: 'living',
      kind: 'ideograph',
      stage1Label: '部品古文字',
      officialMemo: '口と、くちばしを開いて鳴く鳥の形を合わせた字'
    },
    build: function () {
      var b = createBuilder('naku_');

      /* 左中段：甲骨文「口」の U 字に開いた口（x=10..74, y=58..126） */
      var mouthOuter = sampleClosedSpline([
        [13.0, 60.0],
        [21.0, 61.0],
        [24.5, 76.0],
        [42.0, 78.0],
        [59.5, 76.0],
        [63.0, 61.0],
        [71.0, 60.0],
        [69.0, 108.0],
        [42.0, 125.0],
        [15.0, 108.0]
      ], 5);
      b.addPolygon({
        id: 'mouth_outer',
        z: 0.14,
        points: mouthOuter,
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'skin',
        inflate: 0.56,
        maxRadius: 14,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 下唇のやわらかな血色縁弧 */
      var lipLower = ribbonFromSpine([
        [21.0, 108.0, 3.6],
        [42.0, 118.0, 4.4],
        [63.0, 108.0, 3.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'mouth_lip_bot',
        z: 0.22,
        points: lipLower.points,
        spine: lipLower.spine,
        fill: PAL.clothWarm,
        fill2: PAL.clothWarm2,
        stroke: PAL.ink,
        strokeWidth: 1.45,
        material: 'skin',
        inflate: 0.40,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 開いた口腔の深い陰影 */
      var mouthCavity = sampleClosedSpline([
        [24.0, 78.0],
        [42.0, 76.0],
        [60.0, 78.0],
        [57.0, 104.0],
        [42.0, 111.0],
        [27.0, 104.0]
      ], 4);
      b.addPolygon({
        id: 'mouth_cavity',
        z: 0.28,
        points: mouthCavity,
        fill: PAL.earthDark,
        fill2: PAL.inkDeep,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'wood',
        inflate: 0.20,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 鳴き声の響き弧（鳥のくちばしから口へ広がる 3 重の音波弧） */
      var chirpArcs = [
        { pts: [[85.0, 56.0], [78.5, 67.0], [83.5, 78.0]], col: PAL.vermilion, w: 1.55, z: 0.34 },
        { pts: [[78.0, 50.0], [70.0, 66.0], [77.0, 82.0]], col: PAL.gold2, w: 1.4, z: 0.36 },
        { pts: [[70.0, 45.0], [60.5, 65.0], [69.0, 86.0]], col: PAL.gold, w: 1.2, z: 0.38 }
      ];
      for (var ci = 0; ci < chirpArcs.length; ci++) {
        b.addPolyline({
          id: 'chirp_arc_' + ci,
          z: chirpArcs[ci].z,
          points: sampleOpenSpline(chirpArcs[ci].pts, 3),
          taper: [0.45, 0.45],
          stroke: chirpArcs[ci].col,
          strokeWidth: chirpArcs[ci].w,
          opacity: 0.84,
          material: 'gold',
          carve: 0.22,
          inkRole: 'detail'
        });
      }

      /* 右側全面：左向き横向きの全身立ち姿の「鳥」（甲骨文「鳥」の比率で堂々と配置） */
      var birdShapes = R.buildWithBox(
        R.birdSideFullRig,
        'brd_',
        [78.0, 12.0, 190.0, 188.0],
        {},
        { keepAspect: false, maxStretch: 1.18, zRange: [0.42, 0.90] }
      );
      b.addShapes(birdShapes);

      /* 甲骨文「鳥」の頭頂に映える凛々しい飾り冠羽 */
      var crest = ribbonFromSpine([
        [146.0, 22.0, 3.2],
        [156.0, 15.0, 3.6],
        [168.0, 14.5, 2.0]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.6 });
      b.addPolygon({
        id: 'bird_crest',
        z: 0.94,
        points: crest.points,
        spine: crest.spine,
        fill: PAL.birdCrown,
        fill2: PAL.birdCrown2,
        stroke: PAL.ink,
        strokeWidth: 1.65,
        material: 'feather',
        inflate: 0.44,
        maxRadius: 6,
        textureAngle: -0.25,
        inkRole: 'main'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 9. 科（会意・小篆原典：左に穂を垂らす稲株「禾」＋右に上端が開いた深いますの柄杓「斗」）
   * Stage 1 BBox=[58.7, 25.2, 141.3, 174.8]
   * ========================================================================== */
  P.registerChar('科', {
    meta: {
      grade: 2,
      group: 'living',
      kind: 'ideograph',
      stage1Label: '小篆',
      officialMemo: '稲の株（禾）を、ます（斗）ではかり分ける字'
    },
    build: function () {
      var b = createBuilder('ka_');

      /* === 左側：穂を垂らし葉が豊かに下がる稲株「禾」（x=59..100, y=26..174） === */
      var stem = ribbonFromSpine([
        [78.5, 173.0, 3.0],
        [78.5, 118.0, 3.3],
        [79.0, 72.0, 3.0],
        [79.0, 44.0, 2.3]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'grain_stem',
        z: 0.18,
        points: stem.points,
        spine: stem.spine,
        fill: PAL.bambooMid,
        fill2: PAL.bambooDark,
        stroke: PAL.ink,
        strokeWidth: 1.85,
        material: 'foliage',
        inflate: 0.44,
        maxRadius: 6,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 左へ重く垂れる黄金の稲穂アーチ（小篆「禾」上部の垂れ穂） */
      var earArch = ribbonFromSpine([
        [81.0, 45.0, 3.4],
        [75.5, 29.5, 5.4],
        [66.0, 33.5, 5.2],
        [60.5, 52.0, 3.2]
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

      /* 稲穂のふっくらした籾粒 4 粒 */
      var grains = [
        [74.5, 29.5, -0.35],
        [67.5, 34.0, -0.75],
        [63.0, 43.0, -1.1],
        [61.5, 53.0, -1.35]
      ];
      for (var gi = 0; gi < grains.length; gi++) {
        b.addPolygon({
          id: 'grain_seed_' + gi,
          z: 0.36 + gi * 0.02,
          points: ellipsePolygon(grains[gi][0], grains[gi][1], 4.2, 2.4, grains[gi][2], 16),
          fill: PAL.goldHi,
          fill2: PAL.gold,
          stroke: PAL.ink,
          strokeWidth: 1.05,
          material: 'gold',
          inflate: 0.38,
          maxRadius: 4,
          textureAngle: 0,
          inkRole: 'detail'
        });
      }

      /* 小篆「禾」の特徴である左右へ長くしなやかに垂れ下がる稲葉 */
      var leafDroopL = ribbonFromSpine([
        [78.0, 82.0, 3.6],
        [66.0, 92.0, 4.0],
        [61.5, 128.0, 3.4],
        [60.5, 169.0, 1.8]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.8 });
      b.addPolygon({
        id: 'grain_leaf_l',
        z: 0.24,
        points: leafDroopL.points,
        spine: leafDroopL.spine,
        fill: PAL.leafMid,
        fill2: PAL.leafDeep,
        stroke: PAL.ink,
        strokeWidth: 1.7,
        material: 'foliage',
        inflate: 0.42,
        maxRadius: 7,
        textureAngle: 1.65,
        inkRole: 'main'
      });

      var leafDroopR = ribbonFromSpine([
        [79.5, 82.0, 3.6],
        [91.5, 92.0, 4.0],
        [94.5, 128.0, 3.4],
        [93.0, 169.0, 1.8]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.8 });
      b.addPolygon({
        id: 'grain_leaf_r',
        z: 0.26,
        points: leafDroopR.points,
        spine: leafDroopR.spine,
        fill: PAL.leafFresh,
        fill2: PAL.leafMid,
        stroke: PAL.ink,
        strokeWidth: 1.7,
        material: 'foliage',
        inflate: 0.42,
        maxRadius: 7,
        textureAngle: 1.5,
        inkRole: 'main'
      });

      /* === 右側：小篆「斗」どおり上部が開いた深います・杯状の杓子頭＋下の長い縦柄・途中の横桟 === */
      /* 下へまっすぐ伸びる柄杓の長い縦柄（器の下から y=174 へ伸び、器の上へ貫通しない） */
      var ladleHandle = ribbonFromSpine([
        [124.0, 74.0, 3.8],
        [122.0, 102.0, 4.2],
        [130.5, 126.0, 4.0],
        [131.5, 172.5, 3.4]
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

      /* 途中の横桟・柄掛け突起（小篆「斗」中段の横桟に呼応） */
      var measureBar = ribbonFromSpine([
        [102.0, 105.0, 3.3],
        [122.0, 101.0, 3.6],
        [137.5, 96.0, 3.0]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'ladle_bar',
        z: 0.56,
        points: measureBar.points,
        spine: measureBar.spine,
        fill: PAL.woodMid,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 1.75,
        material: 'wood',
        inflate: 0.42,
        maxRadius: 6,
        textureAngle: -0.24,
        inkRole: 'main'
      });

      /* 上部に口が上向きに開いた深い升・杯状の杓子頭（ひしゃくの器部: x=101..141, y=26..80） */
      var scoopCup = sampleClosedSpline([
        [102.0, 34.0],
        [110.0, 29.0],
        [121.0, 31.0],
        [132.0, 28.0],
        [140.5, 34.0],
        [138.0, 68.0],
        [124.0, 81.0],
        [116.0, 81.0],
        [104.5, 68.0]
      ], 5);
      b.addPolygon({
        id: 'ladle_bowl',
        z: 0.64,
        points: scoopCup,
        fill: PAL.woodLight,
        fill2: PAL.woodMid,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'wood',
        inflate: 0.60,
        maxRadius: 12,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 上部に開いた深い口縁の内腔と、計量された黄金の穀粒 */
      b.addPolygon({
        id: 'ladle_cavity',
        z: 0.68,
        points: ellipsePolygon(121.0, 35.5, 16.5, 6.2, 0, 24),
        fill: PAL.woodDark,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 1.55,
        material: 'wood',
        inflate: 0.24,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'ladle_grain',
        z: 0.72,
        points: ellipsePolygon(121.0, 33.5, 12.0, 4.8, 0, 22),
        fill: PAL.goldHi,
        fill2: PAL.gold,
        stroke: PAL.ink,
        strokeWidth: 1.25,
        material: 'gold',
        inflate: 0.44,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 器の箍（たが）線と柄の木目ハイライト */
      b.addPolyline({
        id: 'bowl_band',
        z: 0.80,
        points: sampleOpenSpline([[105.0, 56.0], [121.0, 61.0], [137.0, 56.0]], 3),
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
        points: sampleOpenSpline([[122.0, 86.0], [121.0, 104.0], [129.0, 128.0], [129.5, 164.0]], 4),
        taper: [0.6, 0.35],
        stroke: PAL.woodHi,
        strokeWidth: 1.15,
        opacity: 0.74,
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
   * 12. 米（象形・甲骨文原典：中央の水平穂軸 1 本のみ＋上段 3 粒・下段 3 粒の計 6 粒）
   * Stage 1 BBox=[47.7, 24.4, 151.7, 175.6]
   * ========================================================================== */
  P.registerChar('米', {
    meta: {
      grade: 2,
      group: 'living',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '穂から離れて散らばる、小さな米粒を描いた形'
    },
    build: function () {
      var b = createBuilder('kome_');

      /* 1) 中央を水平〜わずかに右上がりに走る 1 本の穂軸（縦貫通棒・斜め十字なし） */
      var axisH = ribbonFromSpine([
        [50.0, 110.0, 4.0],
        [100.0, 99.0, 5.2],
        [149.5, 86.5, 3.8]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.5 });
      b.addPolygon({
        id: 'rachis_h',
        z: 0.28,
        points: axisH.points,
        spine: axisH.spine,
        fill: PAL.gold,
        fill2: PAL.woodMid,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'wood',
        inflate: 0.50,
        maxRadius: 9,
        textureAngle: -0.24,
        inkRole: 'main'
      });

      /* 穂軸の光沢筋 */
      b.addPolyline({
        id: 'rachis_hi',
        z: 0.36,
        points: sampleOpenSpline([[58.0, 107.0], [100.0, 97.5], [140.0, 88.0]], 4),
        taper: [0.5, 0.35],
        stroke: PAL.goldCore,
        strokeWidth: 1.25,
        opacity: 0.78,
        material: 'wood',
        carve: 0.24,
        inkRole: 'detail'
      });

      /* 2) 甲骨文「米」どおり、上段に縦長ふっくら米粒 3 粒・下段に 3 粒の計 6 粒 */
      var riceSpecs = [
        /* 上段 3 粒（左・中・右） */
        { cx: 69.0, cy: 56.0, rx: 9.2, ry: 21.5, rot: 0.14, c1: PAL.paper, c2: PAL.featherCream2 },
        { cx: 99.0, cy: 50.0, rx: 9.5, ry: 23.0, rot: 0.16, c1: PAL.goldCore, c2: PAL.goldHi },
        { cx: 129.0, cy: 46.5, rx: 9.2, ry: 21.5, rot: 0.18, c1: PAL.paper, c2: PAL.featherCream2 },
        /* 下段 3 粒（左・中・右） */
        { cx: 64.5, cy: 151.0, rx: 9.2, ry: 22.5, rot: 0.18, c1: PAL.goldCore, c2: PAL.goldHi },
        { cx: 97.0, cy: 147.0, rx: 9.5, ry: 22.5, rot: 0.16, c1: PAL.paper, c2: PAL.featherCream2 },
        { cx: 129.0, cy: 140.0, rx: 9.2, ry: 21.5, rot: 0.16, c1: PAL.featherCream, c2: PAL.goldHi }
      ];
      for (var ri = 0; ri < riceSpecs.length; ri++) {
        var r = riceSpecs[ri];
        b.addPolygon({
          id: 'rice_grain_' + ri,
          z: 0.46 + ri * 0.04,
          points: ellipsePolygon(r.cx, r.cy, r.rx, r.ry, r.rot, 24),
          fill: r.c1,
          fill2: r.c2,
          stroke: PAL.ink,
          strokeWidth: 2.0,
          material: 'beak',
          inflate: 0.64,
          maxRadius: 10,
          textureAngle: r.rot + Math.PI * 0.5,
          inkRole: 'main'
        });

        /* 各米粒の中央の縦胚芽筋 */
        var dx = -Math.sin(r.rot) * r.ry * 0.58;
        var dy = Math.cos(r.rot) * r.ry * 0.58;
        b.addPolyline({
          id: 'rice_crease_' + ri,
          z: 0.74 + ri * 0.03,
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
        R.earthMoundClassicRig,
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
        R.earthMoundClassicRig,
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
   * 17. 兄（会意・甲骨文原典：上段に祝詞を唱える大きな「口」＋下段に左向き横向きにひざまずく細身側面人物）
   * Stage 1 BBox=[51.7, 24.6, 140.0, 179.2]
   * ========================================================================== */
  P.registerChar('兄', {
    meta: {
      grade: 2,
      group: 'living',
      kind: 'ideograph',
      stage1Label: '甲骨文',
      officialMemo: '大きな口（口）と、ひざまずく人（儿）を合わせ、神に祈りを唱える長男を表した字'
    },
    build: function () {
      var b = createBuilder('ani_');

      /* === 下段：左向き横向きに腰をかがめ・ひざまずいて手を添える細身 1 本ラインの側面人物 === */
      /* 1) 甲骨文「兄」下部の乙の字・くの字に屈曲する細身の背中〜腰〜膝〜折り返し脚 */
      var spineBody = ribbonFromSpine([
        [100.0, 82.0, 8.2],
        [109.0, 104.0, 8.8],
        [120.0, 126.0, 8.4],
        [98.0, 142.0, 8.0],
        [68.0, 152.0, 7.2],
        [100.0, 150.0, 6.8],
        [128.0, 150.0, 6.2],
        [114.0, 177.0, 4.4]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'kneel_profile_body',
        z: 0.24,
        points: spineBody.points,
        spine: spineBody.spine,
        fill: PAL.cloth,
        fill2: PAL.cloth2,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'cloth',
        inflate: 0.56,
        maxRadius: 12,
        textureAngle: 1.45,
        inkRole: 'main'
      });

      /* 膝を折って着地する左膝〜前脛のやわらかな衣の重なり */
      var kneeFold = sampleClosedSpline([
        [72.0, 136.0],
        [102.0, 132.0],
        [122.0, 142.0],
        [118.0, 156.0],
        [82.0, 160.0],
        [60.0, 152.0]
      ], 4);
      b.addPolygon({
        id: 'kneel_lap',
        z: 0.32,
        points: kneeFold,
        fill: PAL.cloth2,
        fill2: PAL.clothDark,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'cloth',
        inflate: 0.48,
        maxRadius: 11,
        textureAngle: 0.15,
        inkRole: 'main'
      });

      /* 後ろへ折った足先・履物（右下へ流れる甲骨文下端） */
      b.addPolygon({
        id: 'kneel_foot_tip',
        z: 0.36,
        points: ellipsePolygon(114.0, 175.0, 7.5, 4.2, -0.85, 18),
        fill: PAL.woodDark,
        fill2: PAL.hair2,
        stroke: PAL.ink,
        strokeWidth: 1.55,
        material: 'wood',
        inflate: 0.38,
        maxRadius: 5,
        textureAngle: -0.85,
        inkRole: 'detail'
      });

      /* 礼装の腰帯（黄金帯） */
      var sash = ribbonFromSpine([
        [94.0, 118.0, 3.6],
        [108.0, 122.0, 4.0],
        [120.0, 119.0, 3.4]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'kneel_sash',
        z: 0.42,
        points: sash.points,
        spine: sash.spine,
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.45,
        material: 'gold',
        inflate: 0.42,
        maxRadius: 6,
        textureAngle: 0.1,
        inkRole: 'detail'
      });

      /* 左前方へ静かに手を添えて祈る袖と両手 */
      var prayArm = ribbonFromSpine([
        [100.0, 96.0, 5.6],
        [82.0, 108.0, 5.0],
        [67.0, 116.0, 4.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'pray_sleeve',
        z: 0.48,
        points: prayArm.points,
        spine: prayArm.spine,
        fill: PAL.clothLight,
        fill2: PAL.cloth,
        stroke: PAL.ink,
        strokeWidth: 1.85,
        material: 'cloth',
        inflate: 0.48,
        maxRadius: 8,
        textureAngle: 2.55,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'pray_hand',
        z: 0.52,
        points: ellipsePolygon(63.5, 118.0, 5.5, 4.4, -0.3, 18),
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 1.45,
        material: 'skin',
        inflate: 0.44,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 衣のドレープ陰影線 */
      b.addPolyline({
        id: 'robe_fold',
        z: 0.56,
        points: sampleOpenSpline([[112.0, 98.0], [116.0, 124.0], [92.0, 144.0], [72.0, 150.0]], 4),
        taper: [0.6, 0.3],
        stroke: PAL.clothDark,
        strokeWidth: 1.25,
        opacity: 0.72,
        material: 'cloth',
        carve: -0.3,
        inkRole: 'detail'
      });

      /* === 上段：神へ祝詞を唱える大きな頭部・上向きに開いた「口」（x=66..134, y=25..82） === */
      /* 甲骨文「兄」上端の大きく上へ開いた U 字形の口・頭部器 */
      var mouthOuter = sampleClosedSpline([
        [72.0, 26.5],
        [81.0, 28.0],
        [86.0, 44.0],
        [102.0, 46.0],
        [118.0, 44.0],
        [123.0, 27.5],
        [132.0, 27.0],
        [131.0, 62.0],
        [116.0, 81.5],
        [86.0, 81.5],
        [70.0, 62.0]
      ], 5);
      b.addPolygon({
        id: 'chant_mouth_outer',
        z: 0.64,
        points: mouthOuter,
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 2.25,
        material: 'skin',
        inflate: 0.60,
        maxRadius: 15,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 大きく開いた口腔の深い陰影 */
      var mouthInner = sampleClosedSpline([
        [83.0, 46.0],
        [101.0, 43.5],
        [119.0, 46.0],
        [116.0, 67.0],
        [101.0, 72.0],
        [86.0, 67.0]
      ], 4);
      b.addPolygon({
        id: 'chant_mouth_cavity',
        z: 0.72,
        points: mouthInner,
        fill: PAL.earthDark,
        fill2: PAL.inkDeep,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'wood',
        inflate: 0.22,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 上へ昇る祝詞・祈りの響き線（2 本の繊細な金弧） */
      b.addPolyline({
        id: 'chant_voice_1',
        z: 0.84,
        points: sampleOpenSpline([[89.0, 34.0], [101.0, 29.0], [113.0, 34.0]], 3),
        taper: [0.45, 0.45],
        stroke: PAL.gold2,
        strokeWidth: 1.4,
        opacity: 0.84,
        material: 'gold',
        carve: 0.25,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'chant_voice_2',
        z: 0.88,
        points: sampleOpenSpline([[93.0, 26.5], [101.0, 24.8], [109.0, 26.5]], 3),
        taper: [0.45, 0.45],
        stroke: PAL.gold,
        strokeWidth: 1.25,
        opacity: 0.76,
        material: 'gold',
        carve: 0.25,
        inkRole: 'detail'
      });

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
      stage1Label: '金文',
      officialMemo: '女性（女）と、音を表す𠂔（し・のち市）を合わせた形声文字。本字は「姊」で、年上のあねを表す'
    },
    phonoParts: function () {
      /* 意符：左側に刷新済みの左向きひざまずき女性「女」（[5..72, 30..185]） */
      var semB = createBuilder('ane_sem_');
      var wmnShapes = R.buildWithBox(
        R.womanKneelRig,
        'wmn_',
        [5.0, 30.0, 71.5, 185.5],
        {},
        { keepAspect: false, maxStretch: 1.40, zRange: [0.08, 0.48] }
      );
      semB.addShapes(wmnShapes);

      /* 音符：右側に金文「姊」右半分（本字音符「𠂔」、[118..172, 41..153]）
       * 中央縦軸＋上端の二股＋左右下向きへ整然と対称に張り出す枝条・束ね紐（※かんざし・花飾り禁止） */
      var phoB = createBuilder('ane_pho_');
      var cx = 145.0;

      /* 1) 中央をまっすぐ貫く主軸（y=44..152） */
      var mainAxis = ribbonFromSpine([
        [cx, 45.0, 3.6],
        [cx, 96.0, 4.4],
        [cx, 151.0, 3.4]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.5 });
      phoB.addPolygon({
        id: 'shi_axis',
        z: 0.54,
        points: mainAxis.points,
        spine: mainAxis.spine,
        fill: PAL.woodMid,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'wood',
        inflate: 0.52,
        maxRadius: 8,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 2) 上端の二股の枝先（金文「𠂔」上端の立ち上がり二股: y=42..68） */
      var forkL = ribbonFromSpine([
        [cx - 1.5, 68.0, 3.2],
        [cx - 9.0, 56.0, 3.0],
        [cx - 13.0, 43.0, 2.0]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.4 });
      phoB.addPolygon({
        id: 'shi_fork_l',
        z: 0.60,
        points: forkL.points,
        spine: forkL.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodMid,
        stroke: PAL.ink,
        strokeWidth: 1.75,
        material: 'wood',
        inflate: 0.44,
        maxRadius: 6,
        textureAngle: -1.9,
        inkRole: 'main'
      });

      var forkR = ribbonFromSpine([
        [cx + 1.5, 68.0, 3.2],
        [cx + 9.0, 56.0, 3.0],
        [cx + 13.0, 43.0, 2.0]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.4 });
      phoB.addPolygon({
        id: 'shi_fork_r',
        z: 0.62,
        points: forkR.points,
        spine: forkR.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodMid,
        stroke: PAL.ink,
        strokeWidth: 1.75,
        material: 'wood',
        inflate: 0.44,
        maxRadius: 6,
        textureAngle: -1.2,
        inkRole: 'main'
      });

      /* 3) 左右下向きへ整然と対称に張り出して垂れる外側の枝条・束ね紐アーチ */
      var outerArchL = ribbonFromSpine([
        [cx - 1.0, 78.0, 3.6],
        [cx - 17.5, 86.0, 3.8],
        [cx - 24.5, 114.0, 3.4],
        [cx - 25.0, 145.0, 2.2]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.6 });
      phoB.addPolygon({
        id: 'shi_outer_l',
        z: 0.66,
        points: outerArchL.points,
        spine: outerArchL.spine,
        fill: PAL.clothTrim,
        fill2: PAL.earthMid,
        stroke: PAL.ink,
        strokeWidth: 1.85,
        material: 'cloth',
        inflate: 0.46,
        maxRadius: 7,
        textureAngle: 1.65,
        inkRole: 'main'
      });

      var outerArchR = ribbonFromSpine([
        [cx + 1.0, 78.0, 3.6],
        [cx + 17.5, 86.0, 3.8],
        [cx + 24.5, 114.0, 3.4],
        [cx + 25.0, 145.0, 2.2]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.6 });
      phoB.addPolygon({
        id: 'shi_outer_r',
        z: 0.68,
        points: outerArchR.points,
        spine: outerArchR.spine,
        fill: PAL.clothTrim,
        fill2: PAL.earthMid,
        stroke: PAL.ink,
        strokeWidth: 1.85,
        material: 'cloth',
        inflate: 0.46,
        maxRadius: 7,
        textureAngle: 1.50,
        inkRole: 'main'
      });

      /* 4) 内側に整然と連なる左右下向きの枝条 2 本 */
      var innerArchL = ribbonFromSpine([
        [cx - 1.0, 96.0, 3.2],
        [cx - 11.5, 108.0, 3.0],
        [cx - 13.5, 138.0, 2.0]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.2 });
      phoB.addPolygon({
        id: 'shi_inner_l',
        z: 0.72,
        points: innerArchL.points,
        spine: innerArchL.spine,
        fill: PAL.earthLight,
        fill2: PAL.woodMid,
        stroke: PAL.ink,
        strokeWidth: 1.65,
        material: 'wood',
        inflate: 0.42,
        maxRadius: 6,
        textureAngle: 1.65,
        inkRole: 'main'
      });

      var innerArchR = ribbonFromSpine([
        [cx + 1.0, 96.0, 3.2],
        [cx + 11.5, 108.0, 3.0],
        [cx + 13.5, 138.0, 2.0]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.2 });
      phoB.addPolygon({
        id: 'shi_inner_r',
        z: 0.74,
        points: innerArchR.points,
        spine: innerArchR.spine,
        fill: PAL.earthLight,
        fill2: PAL.woodMid,
        stroke: PAL.ink,
        strokeWidth: 1.65,
        material: 'wood',
        inflate: 0.42,
        maxRadius: 6,
        textureAngle: 1.50,
        inkRole: 'main'
      });

      /* 5) 中段の束ね横帯（枝条をまとめる素朴な麻の括り紐） */
      var bindBand = ribbonFromSpine([
        [cx - 21.0, 88.0, 3.2],
        [cx, 85.0, 3.8],
        [cx + 21.0, 88.0, 3.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'shi_bind_band',
        z: 0.80,
        points: bindBand.points,
        spine: bindBand.spine,
        fill: PAL.earthLight,
        fill2: PAL.earthMid,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'cloth',
        inflate: 0.42,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 軸のハイライトと束ね条の細線 */
      phoB.addPolyline({
        id: 'shi_axis_hi',
        z: 0.90,
        points: [[cx - 1.2, 54.0], [cx - 1.2, 144.0]],
        taper: [0.6, 0.35],
        stroke: PAL.woodHi,
        strokeWidth: 1.15,
        opacity: 0.74,
        material: 'wood',
        carve: 0.24,
        inkRole: 'detail'
      });
      phoB.addPolyline({
        id: 'shi_bind_seam',
        z: 0.92,
        points: sampleOpenSpline([[cx - 17.0, 87.5], [cx, 85.0], [cx + 17.0, 87.5]], 3),
        taper: [0.5, 0.5],
        stroke: PAL.earthDark,
        strokeWidth: 1.05,
        opacity: 0.72,
        material: 'cloth',
        carve: -0.22,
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
      stage1Label: '甲骨文',
      officialMemo: '女性（女）と、音を表す未（み→まい・若い木）を合わせた形声文字。まだ若い年下のいもうとを表す'
    },
    phonoParts: function () {
      /* 意符：左側に刷新済み R.womanKneelRig（[42..112, 25..175]） */
      var semB = createBuilder('imo_sem_');
      var wmnShapes = R.buildWithBox(
        R.womanKneelRig,
        'wmn_',
        [42.0, 25.0, 112.0, 175.2],
        {},
        { keepAspect: false, maxStretch: 1.32, zRange: [0.08, 0.48] }
      );
      semB.addShapes(wmnShapes);

      /* 音符：右側に甲骨文・小篆「未」どおり、上向き若枝が上下 2 段に重なり茂り下に根脚が開く若い木 */
      var phoB = createBuilder('imo_pho_');
      var tx = 133.5;

      /* 1) 下部で左右へしっかりハの字に開く若い木の根脚（y=114..156） */
      var rootL = ribbonFromSpine([
        [tx - 1.0, 116.0, 3.8],
        [tx - 11.5, 136.0, 3.0],
        [tx - 21.0, 155.0, 1.7]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.2 });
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
        textureAngle: 2.15,
        inkRole: 'main'
      });

      var rootR = ribbonFromSpine([
        [tx + 1.0, 116.0, 3.8],
        [tx + 11.5, 136.0, 3.0],
        [tx + 21.0, 155.0, 1.7]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.2 });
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
        textureAngle: 1.0,
        inkRole: 'main'
      });

      /* 2) 中央をまっすぐ伸びる若い木の幹（y=26..154） */
      var trunk = ribbonFromSpine([
        [tx, 27.0, 2.6],
        [tx, 84.0, 4.2],
        [tx, 153.0, 3.4]
      ], { samplesPerSeg: 5, capStart: 'pointed', capEnd: 'round', tipStartLen: 2.2 });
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

      /* 3) 上段の上向き V 字若枝（幹の上部から斜め上へ元気に伸びる 1 段目） */
      var branchTopL = ribbonFromSpine([
        [tx - 1.0, 58.0, 3.0],
        [tx - 11.0, 46.0, 2.6],
        [tx - 17.5, 33.0, 1.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.0 });
      phoB.addPolygon({
        id: 'mi_branch_tl',
        z: 0.64,
        points: branchTopL.points,
        spine: branchTopL.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodMid,
        stroke: PAL.ink,
        strokeWidth: 1.65,
        material: 'wood',
        inflate: 0.42,
        maxRadius: 6,
        textureAngle: -2.2,
        inkRole: 'main'
      });

      var branchTopR = ribbonFromSpine([
        [tx + 1.0, 58.0, 3.0],
        [tx + 11.0, 46.0, 2.6],
        [tx + 17.5, 33.0, 1.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.0 });
      phoB.addPolygon({
        id: 'mi_branch_tr',
        z: 0.65,
        points: branchTopR.points,
        spine: branchTopR.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodMid,
        stroke: PAL.ink,
        strokeWidth: 1.65,
        material: 'wood',
        inflate: 0.42,
        maxRadius: 6,
        textureAngle: -0.95,
        inkRole: 'main'
      });

      /* 4) 中段の上向き V 字若枝（上段の下に重なり、より大きく左右斜め上へ開く 2 段目） */
      var branchMidL = ribbonFromSpine([
        [tx - 1.0, 88.0, 3.4],
        [tx - 14.5, 76.0, 3.0],
        [tx - 23.0, 62.0, 1.8]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.2 });
      phoB.addPolygon({
        id: 'mi_branch_ml',
        z: 0.68,
        points: branchMidL.points,
        spine: branchMidL.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodMid,
        stroke: PAL.ink,
        strokeWidth: 1.7,
        material: 'wood',
        inflate: 0.44,
        maxRadius: 6,
        textureAngle: -2.3,
        inkRole: 'main'
      });

      var branchMidR = ribbonFromSpine([
        [tx + 1.0, 88.0, 3.4],
        [tx + 14.5, 76.0, 3.0],
        [tx + 23.0, 62.0, 1.8]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.2 });
      phoB.addPolygon({
        id: 'mi_branch_mr',
        z: 0.69,
        points: branchMidR.points,
        spine: branchMidR.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodMid,
        stroke: PAL.ink,
        strokeWidth: 1.7,
        material: 'wood',
        inflate: 0.44,
        maxRadius: 6,
        textureAngle: -0.85,
        inkRole: 'main'
      });

      /* 5) 上下 2 段の上向き若枝にみずみずしく茂る若葉（5 枚） */
      var youngLeaves = [
        { id: 'mi_lf_tl', x: tx - 14.0, y: 40.0, len: 16.0, width: 8.0, deg: -128, bend: -1.8, c1: PAL.leafFresh, c2: PAL.leafMid },
        { id: 'mi_lf_tr', x: tx + 14.0, y: 40.0, len: 16.0, width: 8.0, deg: -52, bend: 1.8, c1: PAL.leafFresh, c2: PAL.leafMid },
        { id: 'mi_lf_ml', x: tx - 18.0, y: 70.0, len: 18.0, width: 9.0, deg: -136, bend: -2.0, c1: PAL.leafMid, c2: PAL.leafDeep },
        { id: 'mi_lf_mr', x: tx + 18.0, y: 70.0, len: 18.0, width: 9.0, deg: -44, bend: 2.0, c1: PAL.leafMid, c2: PAL.leafDeep },
        { id: 'mi_lf_c', x: tx, y: 39.0, len: 15.0, width: 7.5, deg: -90, bend: 0, c1: PAL.leafFresh, c2: PAL.leafFresh2 }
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
          strokeWidth: 1.4,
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
        points: [[tx - 1.4, 58.0], [tx - 1.4, 140.0]],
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
   * 22. 母（象形・甲骨文原典：左向きにひざまずいて腕を交差し胸に乳の 2 点が入る側面女性姿）
   * Stage 1 BBox=[71.1, 24.4, 128.9, 175.6]
   * ========================================================================== */
  P.registerChar('母', {
    meta: {
      grade: 2,
      group: 'living',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: 'ひざまずいた女性の胸に、授乳の2点を加えた形'
    },
    build: function () {
      var b = createBuilder('haha_');

      /* 刷新済みの左向き跪座女性リグ（breasts: true で胸元の 2 点を明示） */
      var wmnShapes = R.buildWithBox(
        R.womanKneelRig,
        'wmn_',
        [71.5, 24.8, 128.5, 175.2],
        { breasts: true },
        { keepAspect: false, maxStretch: 1.45, zRange: [0.08, 0.86] }
      );
      b.addShapes(wmnShapes);

      /* 胸元の 2 点が小さなサムネイルでも明瞭に識別できるよう胸印を重ねて際立たせる */
      b.addPolygon({
        id: 'breast_hi_0',
        z: 0.90,
        points: circlePolygon(89.5, 92.5, 3.1, 18),
        fill: PAL.vermilion,
        fill2: PAL.vermilion2,
        stroke: PAL.ink,
        strokeWidth: 1.25,
        material: 'gold',
        inflate: 0.42,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'breast_hi_1',
        z: 0.92,
        points: circlePolygon(98.5, 99.0, 3.1, 18),
        fill: PAL.vermilion,
        fill2: PAL.vermilion2,
        stroke: PAL.ink,
        strokeWidth: 1.25,
        material: 'gold',
        inflate: 0.42,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'main'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 23. 毎（象形・甲骨文「每」原典：ひざまずく母の頭上から二股・三股へ立ち上がる立派な冠・玉簪）
   * Stage 1 BBox=[47.0, 28.0, 153.0, 178.5]
   * ========================================================================== */
  P.registerChar('毎', {
    meta: {
      grade: 2,
      group: 'living',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '旧字は「每」。頭上に髪飾りをつけた女性（母）の姿を描いた象形文字'
    },
    build: function () {
      var b = createBuilder('mai_');

      /* 1) 下段〜中段：刷新済み左向き跪座女性リグ（breasts: true で母性を明示） */
      var wmnShapes = R.buildWithBox(
        R.womanKneelRig,
        'wmn_',
        [64.0, 74.0, 136.0, 178.0],
        { breasts: true },
        { keepAspect: false, maxStretch: 1.32, zRange: [0.08, 0.56] }
      );
      b.addShapes(wmnShapes);

      /* 2) 頭上から一体で大きく優美に二股・三股へ立ち上がる立派な古代の礼冠・玉簪（x=50..150, y=28..84） */
      /* 頭頂の髷をしっかり抱える金色の冠帯（ベース弧） */
      var crownBase = ribbonFromSpine([
        [68.0, 72.0, 4.2],
        [100.0, 66.0, 5.0],
        [132.0, 72.0, 4.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'crown_base',
        z: 0.62,
        points: crownBase.points,
        spine: crownBase.spine,
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'gold',
        inflate: 0.54,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 中央から気高く真上へ伸びる主玉簪（たまかんざし） */
      var pinCenter = ribbonFromSpine([
        [100.0, 67.0, 4.4],
        [100.0, 45.0, 4.6],
        [100.0, 29.0, 2.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.8 });
      b.addPolygon({
        id: 'pin_center',
        z: 0.68,
        points: pinCenter.points,
        spine: pinCenter.spine,
        fill: PAL.goldHi,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.85,
        material: 'gold',
        inflate: 0.52,
        maxRadius: 7,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 左右へ大きく優美に立ち上がる一対の玉簪・礼冠翼（甲骨文「每」上部の広がり） */
      var prongL = ribbonFromSpine([
        [95.0, 67.0, 4.4],
        [77.0, 54.0, 4.8],
        [58.0, 41.0, 3.6],
        [51.0, 33.0, 2.0]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 3.0 });
      b.addPolygon({
        id: 'pin_prong_l',
        z: 0.72,
        points: prongL.points,
        spine: prongL.spine,
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.85,
        material: 'gold',
        inflate: 0.52,
        maxRadius: 8,
        textureAngle: -2.4,
        inkRole: 'main'
      });

      var prongR = ribbonFromSpine([
        [105.0, 67.0, 4.4],
        [123.0, 54.0, 4.8],
        [142.0, 41.0, 3.6],
        [149.0, 33.0, 2.0]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 3.0 });
      b.addPolygon({
        id: 'pin_prong_r',
        z: 0.74,
        points: prongR.points,
        spine: prongR.spine,
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.85,
        material: 'gold',
        inflate: 0.52,
        maxRadius: 8,
        textureAngle: -0.7,
        inkRole: 'main'
      });

      /* 冠の左右に添える繊細な翡翠と朱の飾り房（気品あるまとまり） */
      var ornamentL = sampleClosedSpline([
        [88.0, 62.0],
        [68.0, 56.0],
        [56.0, 66.0],
        [72.0, 72.0]
      ], 4);
      b.addPolygon({
        id: 'crown_wing_l',
        z: 0.65,
        points: ornamentL,
        fill: PAL.jade,
        fill2: PAL.jade2,
        stroke: PAL.ink,
        strokeWidth: 1.65,
        material: 'gold',
        inflate: 0.46,
        maxRadius: 7,
        textureAngle: 2.8,
        inkRole: 'main'
      });

      var ornamentR = sampleClosedSpline([
        [112.0, 62.0],
        [132.0, 56.0],
        [144.0, 66.0],
        [128.0, 72.0]
      ], 4);
      b.addPolygon({
        id: 'crown_wing_r',
        z: 0.66,
        points: ornamentR,
        fill: PAL.jade,
        fill2: PAL.jade2,
        stroke: PAL.ink,
        strokeWidth: 1.65,
        material: 'gold',
        inflate: 0.46,
        maxRadius: 7,
        textureAngle: 0.3,
        inkRole: 'main'
      });

      /* 冠中央と三股先端の翡翠玉・朱玉の飾り */
      b.addPolygon({
        id: 'orn_jewel_c',
        z: 0.88,
        points: circlePolygon(100.0, 63.5, 6.0, 20),
        fill: PAL.vermilion,
        fill2: PAL.vermilion2,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'gold',
        inflate: 0.58,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'orn_bead_top',
        z: 0.90,
        points: circlePolygon(100.0, 34.0, 4.5, 18),
        fill: PAL.jade,
        fill2: PAL.jade2,
        stroke: PAL.ink,
        strokeWidth: 1.35,
        material: 'gold',
        inflate: 0.50,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'orn_bead_l',
        z: 0.92,
        points: circlePolygon(61.0, 43.0, 4.2, 18),
        fill: PAL.goldCore,
        fill2: PAL.gold,
        stroke: PAL.ink,
        strokeWidth: 1.3,
        material: 'gold',
        inflate: 0.48,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'orn_bead_r',
        z: 0.94,
        points: circlePolygon(139.0, 43.0, 4.2, 18),
        fill: PAL.goldCore,
        fill2: PAL.gold,
        stroke: PAL.ink,
        strokeWidth: 1.3,
        material: 'gold',
        inflate: 0.48,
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
   * 25. 何（甲骨/金文原典・単一シーン：左側に横向きに歩む細身人物＋肩上から大きく湾曲する荷担ぎ棒＋下懐の荷袋）
   * Stage 1 BBox=[53.4, 18.8, 146.8, 180.9]  ※必ず単一シーン build 登録
   * ========================================================================== */
  P.registerChar('何', {
    meta: {
      grade: 2,
      group: 'living',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '肩に戈（ほこ）や荷を担ぐ人（亻）の姿。のちに音を表す可（か）との形声字になり、疑問詞「なに」に借りられた'
    },
    build: function () {
      var b = createBuilder('nani_');

      /* === 1) 肩上から右上・右下へ大きく湾曲して伸びる長い荷担ぎ棒（戈／荷木） === */
      /* 左前方から肩を通り右上へ大きく反り上がり、右へ垂れ下がる湾曲担ぎ棒（x=55..146, y=20..124） */
      var carryPole = ribbonFromSpine([
        [56.0, 74.0, 3.8],
        [84.0, 62.0, 4.6],
        [114.0, 44.0, 4.8],
        [136.0, 23.0, 4.2],
        [144.5, 44.0, 4.0],
        [141.0, 88.0, 3.6],
        [132.0, 122.0, 2.8]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'carry_pole',
        z: 0.24,
        points: carryPole.points,
        spine: carryPole.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.05,
        material: 'wood',
        inflate: 0.54,
        maxRadius: 9,
        textureAngle: -0.5,
        inkRole: 'main'
      });

      /* 棒の上端の荷止め結び紐（麻紐） */
      var poleTie = ribbonFromSpine([
        [120.0, 36.0, 3.0],
        [128.0, 44.0, 3.4],
        [136.0, 38.0, 2.8]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'pole_tie',
        z: 0.30,
        points: poleTie.points,
        spine: poleTie.spine,
        fill: PAL.clothWarm,
        fill2: PAL.clothWarm2,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'cloth',
        inflate: 0.42,
        maxRadius: 5,
        textureAngle: 0.3,
        inkRole: 'detail'
      });

      /* === 2) 担ぎ棒の下懐に麻紐で吊り下がる荷袋（「口」に呼応する丸い旅荷） === */
      b.addPolyline({
        id: 'pack_cord',
        z: 0.32,
        points: sampleOpenSpline([[124.0, 46.0], [118.0, 62.0], [116.0, 72.0]], 3),
        taper: [0.85, 0.75],
        stroke: PAL.earthDark,
        strokeWidth: 2.0,
        opacity: 0.90,
        material: 'cloth',
        carve: -0.2,
        inkRole: 'main'
      });

      var packBag = sampleClosedSpline([
        [116.0, 68.0],
        [129.0, 76.0],
        [131.0, 96.0],
        [116.0, 105.0],
        [102.0, 96.0],
        [104.0, 76.0]
      ], 5);
      b.addPolygon({
        id: 'pack_bag',
        z: 0.38,
        points: packBag,
        fill: PAL.earthLight,
        fill2: PAL.earthMid,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'cloth',
        inflate: 0.62,
        maxRadius: 12,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 荷袋の口縛り紐と布ひだ */
      b.addPolygon({
        id: 'pack_neck_tie',
        z: 0.44,
        points: roundedRectPolygon(110.0, 68.0, 12.0, 5.5, 2.5, 18),
        fill: PAL.clothWarm,
        fill2: PAL.clothWarm2,
        stroke: PAL.ink,
        strokeWidth: 1.35,
        material: 'cloth',
        inflate: 0.40,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'pack_fold',
        z: 0.46,
        points: sampleOpenSpline([[110.0, 80.0], [116.0, 86.0], [123.0, 80.0]], 3),
        taper: [0.55, 0.55],
        stroke: PAL.earthDark,
        strokeWidth: 1.2,
        opacity: 0.72,
        material: 'cloth',
        carve: -0.25,
        inkRole: 'detail'
      });

      /* === 3) 左側に横向きに歩む細身の人物（亻: x=66..110, y=42..180） === */
      /* 後ろへ蹴り出す歩み脚と前へ踏み出す歩み脚（細身側面シルエット） */
      var legBack = ribbonFromSpine([
        [92.0, 126.0, 6.2],
        [96.0, 152.0, 5.0],
        [94.0, 177.0, 3.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'person_leg_back',
        z: 0.50,
        points: legBack.points,
        spine: legBack.spine,
        fill: PAL.cloth2,
        fill2: PAL.clothDark,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'cloth',
        inflate: 0.48,
        maxRadius: 8,
        textureAngle: 1.55,
        inkRole: 'main'
      });

      var legFront = ribbonFromSpine([
        [86.0, 124.0, 6.6],
        [80.0, 152.0, 5.4],
        [75.0, 178.0, 3.8]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'person_leg_front',
        z: 0.54,
        points: legFront.points,
        spine: legFront.spine,
        fill: PAL.cloth,
        fill2: PAL.cloth2,
        stroke: PAL.ink,
        strokeWidth: 1.95,
        material: 'cloth',
        inflate: 0.50,
        maxRadius: 9,
        textureAngle: 1.7,
        inkRole: 'main'
      });

      /* 細身の横向き胴体（わずかに前傾して荷を担ぐ旅人姿） */
      var torso = sampleClosedSpline([
        [82.0, 66.0],
        [98.0, 68.0],
        [103.0, 98.0],
        [99.0, 132.0],
        [81.0, 132.0],
        [77.0, 98.0]
      ], 5);
      b.addPolygon({
        id: 'person_tunic',
        z: 0.60,
        points: torso,
        fill: PAL.cloth,
        fill2: PAL.cloth2,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'cloth',
        inflate: 0.58,
        maxRadius: 13,
        textureAngle: 1.55,
        inkRole: 'main'
      });

      /* 腰帯 */
      var belt = ribbonFromSpine([
        [78.0, 114.0, 3.4],
        [90.0, 116.0, 3.8],
        [101.0, 114.0, 3.4]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'person_belt',
        z: 0.64,
        points: belt.points,
        spine: belt.spine,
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

      /* 左向きの細身横顔と結髪 */
      b.addPolygon({
        id: 'person_head',
        z: 0.70,
        points: ellipsePolygon(86.0, 50.0, 11.5, 13.0, -0.1, 22),
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 1.95,
        material: 'skin',
        inflate: 0.58,
        maxRadius: 11,
        textureAngle: 0,
        inkRole: 'main'
      });
      var hair = sampleClosedSpline([
        [80.0, 37.5],
        [96.0, 38.0],
        [101.0, 50.0],
        [96.0, 62.0],
        [88.0, 58.0],
        [89.0, 46.0]
      ], 4);
      b.addPolygon({
        id: 'person_hair',
        z: 0.74,
        points: hair,
        fill: PAL.hair,
        fill2: PAL.hair2,
        stroke: PAL.ink,
        strokeWidth: 1.65,
        material: 'hair',
        inflate: 0.48,
        maxRadius: 8,
        textureAngle: 0.4,
        inkRole: 'main'
      });

      /* 肩の荷担ぎ棒をしっかり押さえて支える前腕と手 */
      var arm = ribbonFromSpine([
        [88.0, 78.0, 4.8],
        [75.0, 84.0, 4.4],
        [68.0, 72.0, 4.0]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'person_arm',
        z: 0.80,
        points: arm.points,
        spine: arm.spine,
        fill: PAL.clothLight,
        fill2: PAL.cloth,
        stroke: PAL.ink,
        strokeWidth: 1.8,
        material: 'cloth',
        inflate: 0.48,
        maxRadius: 7,
        textureAngle: 2.3,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'person_hand',
        z: 0.84,
        points: circlePolygon(68.0, 69.5, 4.4, 18),
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 1.45,
        material: 'skin',
        inflate: 0.46,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 担ぎ棒の木目ハイライトと衣のひだ */
      b.addPolyline({
        id: 'pole_hi',
        z: 0.90,
        points: sampleOpenSpline([[64.0, 69.0], [104.0, 49.0], [134.0, 26.0]], 4),
        taper: [0.55, 0.3],
        stroke: PAL.woodHi,
        strokeWidth: 1.25,
        opacity: 0.78,
        material: 'wood',
        carve: 0.26,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'tunic_fold',
        z: 0.92,
        points: sampleOpenSpline([[89.0, 84.0], [87.0, 108.0], [84.0, 128.0]], 3),
        taper: [0.6, 0.35],
        stroke: PAL.clothDark,
        strokeWidth: 1.2,
        opacity: 0.72,
        material: 'cloth',
        carve: -0.26,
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
   * 27. 馬（象形・甲骨文原典：左向きに四つ足で堂々と立つ馬の横姿を時計回り 90 度右回転）
   * Stage 1 BBox=[62.2, 24.2, 142.2, 176.9]  ※ h > w 必須
   * ========================================================================== */
  P.registerChar('馬', {
    meta: {
      grade: 2,
      group: 'living',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: 'たてがみをなびかせて立つ馬を横から見た形'
    },
    build: function () {
      var b = createBuilder('uma_');

      /* ----------------------------------------------------------------------
       * ローカル座標（普通に左を向いて四つ足で地面に立つ馬の横姿）を
       * 時計回りに厳密 90 度右回転させる変換ヘルパ
       * - ローカル X（左=頭 26 .. 右=尾 175）→ 画面 Y（上=頭 26 .. 下=尾 175）
       * - ローカル Y（上=耳/たてがみ 56 .. 下=蹄/地面 144）→ 画面 X（右 146 .. 左 58）
       * ---------------------------------------------------------------------- */
      var CX = 100.0;
      var CY = 100.0;
      var OX = 2.0;
      var OY = 0.0;

      function rotPt(pt) {
        return [
          round2(CX - (pt[1] - CY) + OX),
          round2(CY + (pt[0] - CX) + OY)
        ];
      }
      function rotPts(pts) {
        var out = [];
        for (var i = 0; i < pts.length; i++) out.push(rotPt(pts[i]));
        return out;
      }
      function rotSpine(sp) {
        var out = [];
        for (var i = 0; i < sp.length; i++) {
          var rp = rotPt(sp[i]);
          out.push([rp[0], rp[1], sp[i][2]]);
        }
        return out;
      }
      function rotAng(rad) {
        return round2(rad + Math.PI * 0.5);
      }

      /* 仮想地面ライン（4 本の蹄底が水平に揃う高さ） */
      var GROUND_Y = 142.0;

      /* 1) お尻の後ろからふっくら後ろ斜め下へ流れる馬の尾（2 房） */
      var tailMain = ribbonFromSpine([
        [146.0, 86.0, 4.6],
        [159.0, 86.0, 6.2],
        [170.0, 91.5, 5.2],
        [176.0, 100.5, 2.2]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 3.4 });
      b.addPolygon({
        id: 'horse_tail_main',
        z: 0.14,
        points: rotPts(tailMain.points),
        spine: rotSpine(tailMain.spine),
        fill: PAL.hair,
        fill2: PAL.hair2,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'hair',
        inflate: 0.54,
        maxRadius: 9,
        textureAngle: rotAng(0.32),
        inkRole: 'main'
      });

      var tailSub = ribbonFromSpine([
        [147.0, 91.0, 3.6],
        [159.0, 94.0, 4.6],
        [167.5, 101.5, 3.6],
        [172.0, 110.0, 1.8]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.8 });
      b.addPolygon({
        id: 'horse_tail_sub',
        z: 0.12,
        points: rotPts(tailSub.points),
        spine: rotSpine(tailSub.spine),
        fill: PAL.hair2,
        fill2: PAL.inkDeep,
        stroke: PAL.ink,
        strokeWidth: 1.55,
        material: 'hair',
        inflate: 0.44,
        maxRadius: 7,
        textureAngle: rotAng(0.55),
        inkRole: 'detail'
      });

      /* 2) 首の後ろ〜き甲（背中上部）に沿ってなびく豊かなたてがみ（5 房） */
      var maneLocks = [
        { id: 'mane_1', pts: [[58.0, 72.0, 3.8], [62.5, 62.5, 3.2], [71.0, 60.5, 1.6]], z: 0.18 },
        { id: 'mane_2', pts: [[66.5, 75.5, 4.2], [72.5, 64.5, 3.5], [82.0, 62.0, 1.7]], z: 0.19 },
        { id: 'mane_3', pts: [[75.5, 78.0, 4.4], [83.0, 66.5, 3.6], [93.5, 64.0, 1.7]], z: 0.20 },
        { id: 'mane_4', pts: [[85.0, 79.5, 4.4], [94.0, 68.5, 3.6], [105.0, 66.0, 1.7]], z: 0.21 },
        { id: 'mane_5', pts: [[95.0, 80.5, 4.0], [105.0, 71.5, 3.2], [115.5, 70.0, 1.6]], z: 0.22 }
      ];
      for (var mi = 0; mi < maneLocks.length; mi++) {
        var mr = ribbonFromSpine(maneLocks[mi].pts, {
          samplesPerSeg: 4,
          capStart: 'round',
          capEnd: 'pointed',
          tipEndLen: 2.6
        });
        b.addPolygon({
          id: maneLocks[mi].id,
          z: maneLocks[mi].z,
          points: rotPts(mr.points),
          spine: rotSpine(mr.spine),
          fill: PAL.hair,
          fill2: PAL.hair2,
          stroke: PAL.ink,
          strokeWidth: 1.65,
          material: 'hair',
          inflate: 0.48,
          maxRadius: 7,
          textureAngle: rotAng(-0.42),
          inkRole: 'main'
        });
      }

      /* 3) 奥側の 2 本脚（奥の前脚・奥の後ろ脚：暗色・わずかに前後へずらし四つ足を明瞭化） */
      var legFrontBack = ribbonFromSpine([
        [85.5, 102.0, 4.4],
        [86.5, 118.5, 3.2],
        [86.5, 132.5, 2.5],
        [83.5, GROUND_Y - 1.5, 2.3]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'leg_fl_back',
        z: 0.25,
        points: rotPts(legFrontBack.points),
        spine: rotSpine(legFrontBack.spine),
        fill: PAL.furDark,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 1.7,
        material: 'hair',
        inflate: 0.44,
        maxRadius: 6,
        textureAngle: rotAng(1.57),
        inkRole: 'main'
      });

      var legRearBack = ribbonFromSpine([
        [124.5, 100.0, 5.2],
        [130.0, 118.0, 3.4],
        [127.5, 132.5, 2.6],
        [124.5, GROUND_Y - 1.5, 2.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'leg_rl_back',
        z: 0.26,
        points: rotPts(legRearBack.points),
        spine: rotSpine(legRearBack.spine),
        fill: PAL.furDark,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 1.7,
        material: 'hair',
        inflate: 0.44,
        maxRadius: 6,
        textureAngle: rotAng(1.57),
        inkRole: 'main'
      });

      /* 奥側 2 脚の黒い台形蹄（底面を GROUND_Y に水平接地） */
      var backHoofXs = [82.8, 123.8];
      for (var bhi = 0; bhi < backHoofXs.length; bhi++) {
        var bhx = backHoofXs[bhi];
        var backHoof = sampleClosedSpline([
          [bhx - 2.6, GROUND_Y - 3.4],
          [bhx + 2.6, GROUND_Y - 3.2],
          [bhx + 3.0, GROUND_Y + 0.6],
          [bhx - 3.6, GROUND_Y + 0.6]
        ], 3);
        b.addPolygon({
          id: 'hoof_back_' + bhi,
          z: 0.28 + bhi * 0.01,
          points: rotPts(backHoof),
          fill: PAL.hair2,
          fill2: PAL.inkDeep,
          stroke: PAL.ink,
          strokeWidth: 1.15,
          material: 'beak',
          inflate: 0.30,
          maxRadius: 4,
          textureAngle: rotAng(0),
          inkRole: 'detail'
        });
      }

      /* 4) 水平に堂々と伸びる馬の胴体・首・胸・丸いお尻（一体シルエット） */
      var bodyNeckPts = sampleClosedSpline([
        [56.0, 72.0],
        [72.0, 77.5],
        [86.0, 80.5],
        [108.0, 82.0],
        [130.0, 79.5],
        [145.0, 84.5],
        [150.0, 96.0],
        [145.0, 108.5],
        [132.0, 111.0],
        [114.0, 108.0],
        [92.0, 110.5],
        [73.0, 110.0],
        [66.0, 102.0],
        [60.0, 94.0],
        [52.5, 90.0]
      ], 5);
      b.addPolygon({
        id: 'horse_body',
        z: 0.40,
        points: rotPts(bodyNeckPts),
        spine: rotSpine([
          [62.0, 85.0, 10.5],
          [82.0, 95.0, 15.0],
          [112.0, 95.5, 14.5],
          [137.0, 95.0, 15.0]
        ]),
        fill: PAL.furLight,
        fill2: PAL.furMid,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'hair',
        inflate: 0.68,
        maxRadius: 17,
        textureAngle: rotAng(0.04),
        inkRole: 'main'
      });

      /* 背中・肩・臀部の毛艶ハイライト */
      var bodyHiPts = sampleClosedSpline([
        [82.0, 83.5],
        [108.0, 85.0],
        [134.0, 83.5],
        [141.0, 91.0],
        [124.0, 95.0],
        [96.0, 96.0],
        [77.0, 92.0]
      ], 4);
      b.addPolygon({
        id: 'horse_body_hi',
        z: 0.45,
        points: rotPts(bodyHiPts),
        fill: PAL.shellMid,
        fill2: PAL.furLight,
        opacity: 0.50,
        stroke: null,
        strokeWidth: 0,
        material: 'hair',
        inflate: 0.26,
        maxRadius: 11,
        textureAngle: rotAng(0),
        inkRole: 'detail'
      });

      /* 5) 手前側の 2 本脚（前脚：肩上腕＋前膝→細い管→つなぎ→蹄、後ろ脚：大腿＋飛節→管→つなぎ→蹄） */
      var legFrontNear = ribbonFromSpine([
        [74.5, 98.5, 6.2],
        [74.5, 118.5, 3.7],
        [74.5, 132.5, 2.7],
        [71.5, GROUND_Y - 1.5, 2.5]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'leg_fl_front',
        z: 0.50,
        points: rotPts(legFrontNear.points),
        spine: rotSpine(legFrontNear.spine),
        fill: PAL.furLight,
        fill2: PAL.furMid,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'hair',
        inflate: 0.50,
        maxRadius: 7,
        textureAngle: rotAng(1.57),
        inkRole: 'main'
      });

      /* 後ろ脚のたくましい大腿〜飛節（馬特有の後ろへ張るかかと関節） */
      var legRearThigh = sampleClosedSpline([
        [128.0, 94.0],
        [144.5, 95.0],
        [146.5, 108.5],
        [143.0, 118.5],
        [135.5, 116.5],
        [127.0, 106.5]
      ], 4);
      b.addPolygon({
        id: 'leg_rl_thigh',
        z: 0.49,
        points: rotPts(legRearThigh),
        fill: PAL.furLight,
        fill2: PAL.furMid,
        stroke: PAL.ink,
        strokeWidth: 1.8,
        material: 'hair',
        inflate: 0.54,
        maxRadius: 9,
        textureAngle: rotAng(1.35),
        inkRole: 'main'
      });

      var legRearNear = ribbonFromSpine([
        [138.0, 104.0, 4.8],
        [142.0, 118.5, 3.6],
        [139.0, 132.5, 2.7],
        [136.0, GROUND_Y - 1.5, 2.5]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'leg_rl_front',
        z: 0.52,
        points: rotPts(legRearNear.points),
        spine: rotSpine(legRearNear.spine),
        fill: PAL.furLight,
        fill2: PAL.furMid,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'hair',
        inflate: 0.50,
        maxRadius: 7,
        textureAngle: rotAng(1.57),
        inkRole: 'main'
      });

      /* 手前側 2 脚の黒い台形蹄（底面を GROUND_Y に水平接地） */
      var frontHoofXs = [70.8, 135.3];
      for (var fhi = 0; fhi < frontHoofXs.length; fhi++) {
        var fhx = frontHoofXs[fhi];
        var frontHoof = sampleClosedSpline([
          [fhx - 2.8, GROUND_Y - 3.6],
          [fhx + 2.8, GROUND_Y - 3.4],
          [fhx + 3.2, GROUND_Y + 0.8],
          [fhx - 3.8, GROUND_Y + 0.8]
        ], 3);
        b.addPolygon({
          id: 'hoof_front_' + fhi,
          z: 0.55 + fhi * 0.01,
          points: rotPts(frontHoof),
          fill: PAL.hair2,
          fill2: PAL.inkDeep,
          stroke: PAL.ink,
          strokeWidth: 1.2,
          material: 'beak',
          inflate: 0.34,
          maxRadius: 4,
          textureAngle: rotAng(0),
          inkRole: 'detail'
        });
      }

      /* 6) 頭頂にピンと立つ両耳（奥耳・手前耳） */
      var earFar = sampleClosedSpline([
        [52.5, 72.5],
        [50.0, 62.0],
        [58.0, 70.5]
      ], 4);
      b.addPolygon({
        id: 'horse_ear_far',
        z: 0.58,
        points: rotPts(earFar),
        fill: PAL.furDark,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 1.65,
        material: 'hair',
        inflate: 0.38,
        maxRadius: 5,
        textureAngle: rotAng(1.4),
        inkRole: 'main'
      });

      var earNear = sampleClosedSpline([
        [56.5, 73.5],
        [60.5, 61.5],
        [64.5, 74.5]
      ], 4);
      b.addPolygon({
        id: 'horse_ear_near',
        z: 0.62,
        points: rotPts(earNear),
        fill: PAL.furLight,
        fill2: PAL.furMid,
        stroke: PAL.ink,
        strokeWidth: 1.75,
        material: 'hair',
        inflate: 0.44,
        maxRadius: 6,
        textureAngle: rotAng(1.57),
        inkRole: 'main'
      });

      /* 7) 左向きの精悍な馬の頭部（まっすぐ締まった鼻筋・丸い頬顎・引き締まった鼻口） */
      var headPts = sampleClosedSpline([
        [57.0, 71.5],
        [43.0, 74.0],
        [28.0, 85.5],
        [25.5, 93.5],
        [31.5, 100.5],
        [42.5, 98.5],
        [54.5, 96.5],
        [62.0, 88.5],
        [61.5, 77.5]
      ], 5);
      b.addPolygon({
        id: 'horse_head',
        z: 0.68,
        points: rotPts(headPts),
        spine: rotSpine([
          [54.0, 83.0, 11.5],
          [40.0, 87.0, 9.2],
          [29.5, 92.5, 6.2]
        ]),
        fill: PAL.furLight,
        fill2: PAL.furMid,
        stroke: PAL.ink,
        strokeWidth: 2.15,
        material: 'hair',
        inflate: 0.64,
        maxRadius: 14,
        textureAngle: rotAng(-0.42),
        inkRole: 'main'
      });

      /* 額に垂れる短い前髪（たてがみの先端） */
      var forelock = ribbonFromSpine([
        [54.0, 71.5, 3.2],
        [46.5, 70.0, 2.5],
        [40.0, 72.5, 1.4]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.2 });
      b.addPolygon({
        id: 'horse_forelock',
        z: 0.72,
        points: rotPts(forelock.points),
        spine: rotSpine(forelock.spine),
        fill: PAL.hair,
        fill2: PAL.hair2,
        stroke: PAL.ink,
        strokeWidth: 1.45,
        material: 'hair',
        inflate: 0.36,
        maxRadius: 5,
        textureAngle: rotAng(-0.2),
        inkRole: 'detail'
      });

      /* 濃い毛色の鼻先・鼻孔・引き締まった口元ライン */
      var muzzlePts = ellipsePolygon(30.0, 93.5, 5.4, 5.0, -0.35, 18);
      b.addPolygon({
        id: 'horse_muzzle',
        z: 0.74,
        points: rotPts(muzzlePts),
        fill: PAL.furDark,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 1.35,
        material: 'hair',
        inflate: 0.38,
        maxRadius: 5,
        textureAngle: rotAng(-0.35),
        inkRole: 'detail'
      });
      var nostrilPts = ellipsePolygon(29.0, 90.5, 1.9, 1.3, -0.35, 14);
      b.addPolygon({
        id: 'horse_nostril',
        z: 0.76,
        points: rotPts(nostrilPts),
        fill: PAL.inkDeep,
        fill2: PAL.inkDeep,
        stroke: null,
        strokeWidth: 0,
        material: 'hair',
        inflate: 0.16,
        maxRadius: 4,
        textureAngle: rotAng(0),
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'horse_mouth_line',
        z: 0.77,
        points: rotPts(sampleOpenSpline([[28.2, 96.5], [33.5, 96.8], [38.5, 95.2]], 3)),
        taper: [0.6, 0.4],
        stroke: PAL.ink,
        strokeWidth: 1.2,
        opacity: 0.84,
        material: 'hair',
        carve: -0.3,
        inkRole: 'detail'
      });

      /* 8) 甲骨文「馬」を象徴する大きく印象的な瞳 */
      var eyeCenter = rotPt([46.5, 82.0]);
      b.addPolygon({
        id: 'horse_eye_ring',
        z: 0.80,
        points: rotPts(ellipsePolygon(46.5, 82.0, 6.2, 5.2, -0.22, 22)),
        fill: PAL.paper,
        fill2: PAL.featherCream2,
        stroke: PAL.ink,
        strokeWidth: 1.55,
        material: 'feather',
        inflate: 0.30,
        maxRadius: 5,
        textureAngle: rotAng(0),
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'horse_eye_pupil',
        z: 0.83,
        points: circlePolygon(eyeCenter[0], eyeCenter[1] - 0.5, 3.4, 18),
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
        z: 0.86,
        points: circlePolygon(eyeCenter[0] + 1.2, eyeCenter[1] - 1.6, 1.25, 16),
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

      /* 9) たてがみ・尾の毛流れハイライト */
      b.addPolyline({
        id: 'mane_flow',
        z: 0.90,
        points: rotPts(sampleOpenSpline([[65.0, 68.5], [82.0, 70.0], [102.0, 71.5]], 3)),
        taper: [0.7, 0.3],
        stroke: PAL.hairHi,
        strokeWidth: 1.2,
        opacity: 0.72,
        material: 'hair',
        carve: 0.24,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'tail_flow',
        z: 0.92,
        points: rotPts(sampleOpenSpline([[152.0, 86.5], [163.5, 89.5], [172.0, 96.5]], 3)),
        taper: [0.7, 0.3],
        stroke: PAL.hairHi,
        strokeWidth: 1.2,
        opacity: 0.72,
        material: 'hair',
        carve: 0.24,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
