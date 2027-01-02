/* ============================================================================
 * 漢字の成り立ち（app17）小 2 プロシージャル造形：自然（g2-nature.js）
 * ----------------------------------------------------------------------------
 * 登録担当（自然 28 字）:
 *   雲・雪・電・岩・原・谷・池・地・星・風・光・春・夏・秋・冬・朝・昼・夜・時・曜・
 *   明・東・西・南・北・方・海・晴
 * - 形声赤青 2 部品分離の 7 字（雲・電・池・地・曜・海・晴）は phonoParts 登録
 * - 単色古文字の 21 字（星・夜・時を含む）は単一 build シーン登録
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
  var leafPolygon = geom.leafPolygon;
  var teardropPolygon = geom.teardropPolygon;

  /* ==========================================================================
   * 共通ローカル補助・再利用リグ群（自然 28 字専用）
   * ========================================================================== */

  /* ローカル描画関数をターゲット矩形 [x0, y0, x1, y1] へフィット変換してビルダーへ追加 */
  function addFittedLocal(b, idPrefix, targetRect, drawFn, fitOpts) {
    var tmpB = createBuilder(idPrefix || '');
    drawFn(tmpB);
    var opts = Object.assign({
      keepAspect: false,
      maxStretch: 1.45,
      padding: 0,
      idPrefix: ''
    }, fitOpts || {});
    b.addShapes(R.fitShapesToBox(tmpB.shapes, targetRect, opts));
  }

  /* ローカルリグ 1: 古代の曲線水差し器・匜（い）「也」（池＝大篆・地＝小篆の音符で共用）
   * - variant === 'bigseal'（池用）: 大篆「池」右半分の大きく開いた注ぎ口アーチ＋縦軸＋下から右へ優雅に反り返る曲線器／蛇状シルエット
   * - variant === 'seal'（地用）: 小篆「地」右半分の三枝状の開いた器口・横桟と丸みから、下へ長く伸びて右下へ大きく湾曲して跳ね上がる造形 */
  function drawVesselYi(tb, optsOrSeed) {
    var opts = (typeof optsOrSeed === 'object' && optsOrSeed) ? optsOrSeed : { seed: optsOrSeed || 2101 };
    var variant = opts.variant || 'bigseal';

    if (variant === 'seal') {
      /* --- 小篆「地」右半分の「也」骨格 --- */
      /* 1) 淡い大地・青銅の接地影（glow） */
      tb.addPolygon({
        id: 'yi_seal_glow',
        z: 0.04,
        points: ellipsePolygon(102.0, 108.0, 56.0, 72.0, 0, 26),
        fill: PAL.jade,
        fill2: PAL.earthLight,
        opacity: 0.16,
        stroke: null,
        strokeWidth: 0,
        material: 'gold',
        inflate: 0.14,
        maxRadius: 18,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 2) 左側から大きく下へ降りて中央へ収束する器胴の左曲線壁 */
      var leftWall = ribbonFromSpine([
        [44.0, 78.0, 7.2],
        [48.0, 108.0, 8.6],
        [72.0, 134.0, 8.8],
        [102.0, 138.0, 8.0]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      tb.addPolygon({
        id: 'yi_seal_left_wall',
        z: 0.22,
        points: leftWall.points,
        spine: leftWall.spine,
        fill: PAL.jade,
        fill2: PAL.mountainDark,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'gold',
        inflate: 0.58,
        maxRadius: 11,
        textureAngle: 1.2,
        inkRole: 'main'
      });

      /* 3) 右上部へ大きく開き膨らむ器の注ぎ口・右曲線壁 */
      var rightArc = ribbonFromSpine([
        [154.0, 32.0, 6.4],
        [124.0, 42.0, 8.2],
        [146.0, 66.0, 8.6],
        [150.0, 100.0, 8.6],
        [130.0, 128.0, 8.0],
        [102.0, 136.0, 7.6]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      tb.addPolygon({
        id: 'yi_seal_right_arc',
        z: 0.30,
        points: rightArc.points,
        spine: rightArc.spine,
        fill: PAL.jade,
        fill2: PAL.mountainMid,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'gold',
        inflate: 0.60,
        maxRadius: 12,
        textureAngle: 1.4,
        inkRole: 'main'
      });

      /* 4) 上部の開いた器口・横桟（古代青銅器の口縁帯） */
      var upperRim = ribbonFromSpine([
        [36.0, 80.0, 6.0],
        [82.0, 66.0, 6.8],
        [136.0, 56.0, 6.4],
        [160.0, 36.0, 5.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      tb.addPolygon({
        id: 'yi_seal_rim',
        z: 0.40,
        points: upperRim.points,
        spine: upperRim.spine,
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'gold',
        inflate: 0.50,
        maxRadius: 9,
        textureAngle: -0.25,
        inkRole: 'main'
      });

      /* 5) 中央から下へ長く伸び、右下へ大きく湾曲して跳ね上がる主軸・流麗な器尾（也の象徴的うねり） */
      var mainTail = ribbonFromSpine([
        [98.0, 26.0, 6.8],
        [96.0, 72.0, 8.2],
        [98.0, 118.0, 8.6],
        [114.0, 152.0, 8.0],
        [140.0, 170.0, 6.8],
        [164.0, 176.0, 4.4]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 4.0 });
      tb.addPolygon({
        id: 'yi_seal_main_tail',
        z: 0.54,
        points: mainTail.points,
        spine: mainTail.spine,
        fill: PAL.jade,
        fill2: PAL.mountainDark,
        stroke: PAL.ink,
        strokeWidth: 2.35,
        material: 'gold',
        inflate: 0.66,
        maxRadius: 12,
        textureAngle: 1.35,
        inkRole: 'main'
      });

      /* 6) 器口の注ぎ口水光（縦軸の奥に収まる水面）と金彩帯装飾 */
      tb.addPolygon({
        id: 'yi_seal_mouth_inner',
        z: 0.34,
        points: ellipsePolygon(98.0, 94.0, 26.0, 24.0, 0.08, 22),
        fill: PAL.waterLight,
        fill2: PAL.waterMid,
        opacity: 0.56,
        stroke: null,
        strokeWidth: 0,
        material: 'cloth',
        inflate: 0.24,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'detail'
      });
      tb.addPolygon({
        id: 'yi_seal_collar',
        z: 0.68,
        points: roundedRectPolygon(84.0, 126.0, 30.0, 11.0, 4.5, 20),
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

      /* 7) 雷文・光沢ハイライトポリライン */
      tb.addPolyline({
        id: 'yi_seal_tail_hi',
        z: 0.82,
        points: sampleOpenSpline([[95.0, 36.0], [94.0, 96.0], [108.0, 146.0], [142.0, 168.0]], 4),
        taper: [0.7, 0.28],
        stroke: PAL.goldHi,
        strokeWidth: 1.45,
        opacity: 0.84,
        material: 'gold',
        carve: 0.30,
        inkRole: 'detail'
      });
      tb.addPolyline({
        id: 'yi_seal_rim_hi',
        z: 0.88,
        points: sampleOpenSpline([[50.0, 76.0], [94.0, 62.0], [144.0, 48.0]], 4),
        taper: [0.6, 0.4],
        stroke: PAL.waterFoam,
        strokeWidth: 1.3,
        opacity: 0.78,
        material: 'gold',
        carve: 0.25,
        inkRole: 'detail'
      });
      return;
    }

    /* --- 大篆「池」右半分の「也」骨格（上部の大きく開いた注ぎ口アーチ＋中央縦軸＋下から右へ優雅に反り返る曲線器／蛇状シルエット） --- */
    /* 1) 淡い青銅器グロー（glow） */
    tb.addPolygon({
      id: 'yi_big_glow',
      z: 0.04,
      points: ellipsePolygon(102.0, 102.0, 64.0, 78.0, 0, 26),
      fill: PAL.waterLight,
      fill2: PAL.jade,
      opacity: 0.16,
      stroke: null,
      strokeWidth: 0,
      material: 'gold',
      inflate: 0.14,
      maxRadius: 18,
      textureAngle: 0,
      inkRole: 'glow'
    });

    /* 2) 右上部へ大きく開いて丸く張り出す注ぎ口アーチ・外曲線壁（大篆「也」の右外弧） */
    var bigOuterArc = ribbonFromSpine([
      [112.0, 22.0, 6.8],
      [148.0, 34.0, 8.2],
      [164.0, 68.0, 9.0],
      [162.0, 114.0, 8.8],
      [142.0, 144.0, 8.0],
      [116.0, 146.0, 7.0]
    ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
    tb.addPolygon({
      id: 'yi_big_outer_arc',
      z: 0.24,
      points: bigOuterArc.points,
      spine: bigOuterArc.spine,
      fill: PAL.jade,
      fill2: PAL.mountainDark,
      stroke: PAL.ink,
      strokeWidth: 2.3,
      material: 'gold',
      inflate: 0.62,
      maxRadius: 12,
      textureAngle: 1.45,
      inkRole: 'main'
    });

    /* 3) 注ぎ口の内側を彩る水面・樋溝 */
    tb.addPolygon({
      id: 'yi_big_basin',
      z: 0.30,
      points: sampleClosedSpline([
        [66.0, 44.0],
        [124.0, 36.0],
        [154.0, 66.0],
        [150.0, 118.0],
        [118.0, 144.0],
        [72.0, 136.0],
        [56.0, 94.0]
      ], 4),
      fill: PAL.waterLight,
      fill2: PAL.waterMid,
      opacity: 0.48,
      stroke: null,
      strokeWidth: 0,
      material: 'cloth',
      inflate: 0.24,
      maxRadius: 14,
      textureAngle: 0.3,
      inkRole: 'detail'
    });

    /* 4) 上部から中央を貫く縦の注水芯軸（大篆「也」の中央縦棒） */
    var bigCenterAxis = ribbonFromSpine([
      [108.0, 42.0, 6.8],
      [106.0, 88.0, 7.8],
      [108.0, 136.0, 7.2]
    ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
    tb.addPolygon({
      id: 'yi_big_center_axis',
      z: 0.42,
      points: bigCenterAxis.points,
      spine: bigCenterAxis.spine,
      fill: PAL.gold,
      fill2: PAL.gold2,
      stroke: PAL.ink,
      strokeWidth: 2.1,
      material: 'gold',
      inflate: 0.56,
      maxRadius: 10,
      textureAngle: 1.57,
      inkRole: 'main'
    });

    /* 5) 左側から下へ大きく降りて底部を右へ長く優雅に反り返る主曲線器身（大篆「也」の長い底尾） */
    var bigMainCurve = ribbonFromSpine([
      [96.0, 36.0, 6.8],
      [62.0, 56.0, 8.2],
      [48.0, 102.0, 8.8],
      [54.0, 150.0, 9.2],
      [92.0, 174.0, 9.4],
      [142.0, 176.0, 8.2],
      [168.0, 168.0, 5.2]
    ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 4.5 });
    tb.addPolygon({
      id: 'yi_big_main_curve',
      z: 0.54,
      points: bigMainCurve.points,
      spine: bigMainCurve.spine,
      fill: PAL.jade,
      fill2: PAL.mountainDark,
      stroke: PAL.ink,
      strokeWidth: 2.4,
      material: 'gold',
      inflate: 0.68,
      maxRadius: 13,
      textureAngle: 0.25,
      inkRole: 'main'
    });

    /* 6) 上部注ぎ口の金彩縁飾り */
    var bigSpoutCrown = ribbonFromSpine([
      [88.0, 34.0, 5.2],
      [114.0, 26.0, 5.8],
      [144.0, 36.0, 5.0]
    ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
    tb.addPolygon({
      id: 'yi_big_crown',
      z: 0.66,
      points: bigSpoutCrown.points,
      spine: bigSpoutCrown.spine,
      fill: PAL.gold,
      fill2: PAL.gold2,
      stroke: PAL.ink,
      strokeWidth: 1.85,
      material: 'gold',
      inflate: 0.48,
      maxRadius: 8,
      textureAngle: 0,
      inkRole: 'main'
    });

    /* 7) 器腹のハイライトと青銅文様ポリライン */
    tb.addPolyline({
      id: 'yi_big_curve_hi',
      z: 0.78,
      points: sampleOpenSpline([[56.0, 66.0], [49.0, 114.0], [64.0, 156.0], [110.0, 173.0], [156.0, 171.0]], 4),
      taper: [0.65, 0.3],
      stroke: PAL.goldHi,
      strokeWidth: 1.5,
      opacity: 0.84,
      material: 'gold',
      carve: 0.30,
      inkRole: 'detail'
    });
    tb.addPolyline({
      id: 'yi_big_arc_hi',
      z: 0.84,
      points: sampleOpenSpline([[134.0, 36.0], [158.0, 68.0], [156.0, 114.0], [134.0, 140.0]], 4),
      taper: [0.6, 0.3],
      stroke: PAL.waterFoam,
      strokeWidth: 1.35,
      opacity: 0.80,
      material: 'gold',
      carve: 0.28,
      inkRole: 'detail'
    });
  }

  /* ローカルリグ 1a: 古代の水差し器・匜（い）「也」旧版（「地」の退避版復元専用） */
  function drawVesselYiClassic(tb, seed) {
    var s = seed || 2101;
    /* 1) 底部の接地影（glow） */
    tb.addPolygon({
      id: 'yi_shadow',
      z: 0.04,
      points: ellipsePolygon(102.0, 174.0, 38.0, 7.0, 0, 24),
      fill: PAL.earthShadow,
      fill2: PAL.woodDark,
      opacity: 0.22,
      stroke: null,
      strokeWidth: 0,
      material: 'wood',
      inflate: 0.12,
      maxRadius: 10,
      textureAngle: 0,
      inkRole: 'glow'
    });

    /* 2) 高台・器脚（底部を支える安定した青銅脚台） */
    var footPts = sampleClosedSpline([
      [78.0, 152.0],
      [124.0, 152.0],
      [136.0, 173.0],
      [101.0, 177.0],
      [66.0, 173.0]
    ], 4);
    tb.addPolygon({
      id: 'yi_foot',
      z: 0.18,
      points: footPts,
      fill: PAL.mountainDark,
      fill2: PAL.stoneDark,
      stroke: PAL.ink,
      strokeWidth: 2.2,
      material: 'gold',
      inflate: 0.48,
      maxRadius: 10,
      textureAngle: 0,
      inkRole: 'main'
    });

    /* 3) 右側に張り出す優雅な把手（弓なりの龍耳把手） */
    var handleRib = ribbonFromSpine([
      [130.0, 82.0, 6.2],
      [158.0, 96.0, 6.8],
      [162.0, 126.0, 6.4],
      [146.0, 146.0, 5.4],
      [126.0, 148.0, 4.8]
    ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
    tb.addPolygon({
      id: 'yi_handle',
      z: 0.24,
      points: handleRib.points,
      spine: handleRib.spine,
      fill: PAL.gold,
      fill2: PAL.gold2,
      stroke: PAL.ink,
      strokeWidth: 2.1,
      material: 'gold',
      inflate: 0.56,
      maxRadius: 9,
      textureAngle: 1.57,
      inkRole: 'main'
    });

    /* 4) 上へ反り上がる長い樋状の注ぎ口（匜の最大の特徴） */
    var spoutPts = sampleClosedSpline([
      [58.0, 22.0],
      [82.0, 24.0],
      [96.0, 56.0],
      [112.0, 80.0],
      [76.0, 94.0],
      [62.0, 68.0],
      [48.0, 38.0]
    ], 5);
    tb.addPolygon({
      id: 'yi_spout',
      z: 0.34,
      points: spoutPts,
      spine: [
        [66.0, 28.0, 10.0],
        [78.0, 56.0, 14.0],
        [92.0, 84.0, 15.0]
      ],
      fill: PAL.jade,
      fill2: PAL.mountainMid,
      stroke: PAL.ink,
      strokeWidth: 2.3,
      material: 'gold',
      inflate: 0.58,
      maxRadius: 13,
      textureAngle: 1.25,
      inkRole: 'main'
    });

    /* 注ぎ口の内側くぼみ（水が流れる樋溝） */
    var spoutGroove = sampleClosedSpline([
      [60.0, 28.0],
      [75.0, 32.0],
      [86.0, 64.0],
      [74.0, 74.0],
      [62.0, 48.0]
    ], 4);
    tb.addPolygon({
      id: 'yi_spout_inner',
      z: 0.40,
      points: spoutGroove,
      fill: PAL.waterDeep,
      fill2: PAL.mountainDark,
      stroke: PAL.inkSoft,
      strokeWidth: 1.35,
      material: 'cloth',
      inflate: 0.24,
      maxRadius: 7,
      textureAngle: 1.2,
      inkRole: 'detail'
    });

    /* 5) ふっくらとした器胴体（青銅の緑青と金彩を帯びた水差し腹） */
    var bodyPts = sampleClosedSpline([
      [64.0, 82.0],
      [104.0, 74.0],
      [138.0, 86.0],
      [144.0, 120.0],
      [132.0, 152.0],
      [102.0, 162.0],
      [70.0, 152.0],
      [56.0, 118.0]
    ], 5);
    tb.addPolygon({
      id: 'yi_body',
      z: 0.48,
      points: bodyPts,
      spine: [
        [100.0, 82.0, 26.0],
        [100.0, 118.0, 36.0],
        [100.0, 152.0, 25.0]
      ],
      fill: PAL.jade,
      fill2: PAL.mountainDark,
      stroke: PAL.ink,
      strokeWidth: 2.4,
      material: 'gold',
      inflate: 0.72,
      maxRadius: 20,
      textureAngle: 0.2,
      inkRole: 'main'
    });

    /* 器の上縁口リムと水面の光 */
    tb.addPolygon({
      id: 'yi_rim',
      z: 0.56,
      points: ellipsePolygon(104.0, 82.0, 34.0, 10.5, 0.05, 28),
      fill: PAL.gold,
      fill2: PAL.gold2,
      stroke: PAL.ink,
      strokeWidth: 1.9,
      material: 'gold',
      inflate: 0.44,
      maxRadius: 9,
      textureAngle: 0,
      inkRole: 'main'
    });
    tb.addPolygon({
      id: 'yi_water_top',
      z: 0.62,
      points: ellipsePolygon(104.0, 82.5, 24.5, 6.4, 0.05, 24),
      fill: PAL.waterLight,
      fill2: PAL.waterMid,
      stroke: PAL.waterDeep,
      strokeWidth: 1.15,
      material: 'cloth',
      inflate: 0.26,
      maxRadius: 6,
      textureAngle: 0,
      inkRole: 'detail'
    });

    /* 胴体の金彩装飾帯（古代青銅器の文様帯） */
    var bandRib = ribbonFromSpine([
      [60.0, 114.0, 5.2],
      [100.0, 121.0, 6.0],
      [140.0, 114.0, 5.2]
    ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
    tb.addPolygon({
      id: 'yi_ornament_band',
      z: 0.68,
      points: bandRib.points,
      spine: bandRib.spine,
      fill: PAL.gold,
      fill2: PAL.gold2,
      stroke: PAL.ink,
      strokeWidth: 1.5,
      material: 'gold',
      inflate: 0.36,
      maxRadius: 7,
      textureAngle: 0,
      inkRole: 'detail'
    });

    /* 腹部の立体ハイライトと雷文ポリライン */
    tb.addPolyline({
      id: 'yi_body_hi',
      z: 0.78,
      points: sampleOpenSpline([[72.0, 96.0], [67.0, 122.0], [76.0, 146.0]], 4),
      taper: [0.65, 0.30],
      stroke: PAL.waterFoam,
      strokeWidth: 1.55,
      opacity: 0.74,
      material: 'gold',
      carve: 0.30,
      inkRole: 'detail'
    });
    tb.addPolyline({
      id: 'yi_band_motif',
      z: 0.84,
      points: [
        [72.0, 116.0], [82.0, 112.0], [92.0, 119.0], [102.0, 114.0],
        [112.0, 120.0], [122.0, 114.0], [130.0, 116.0]
      ],
      taper: [0.75, 0.75],
      stroke: PAL.mountainDark,
      strokeWidth: 1.15,
      opacity: 0.76,
      material: 'gold',
      carve: -0.32,
      inkRole: 'detail'
    });
    tb.addPolyline({
      id: 'yi_spout_hi',
      z: 0.88,
      points: sampleOpenSpline([[56.0, 34.0], [66.0, 56.0], [78.0, 78.0]], 3),
      taper: [0.7, 0.3],
      stroke: PAL.goldHi,
      strokeWidth: 1.25,
      opacity: 0.78,
      material: 'gold',
      carve: 0.25,
      inkRole: 'detail'
    });
    void s;
  }

  /* ローカル補助: 端正な五芒星ポリゴン（「星」の星粒造形専用） */
  function fivePointStarPolygon(cx, cy, rOuter, rInner, rotDeg) {
    var baseRad = ((rotDeg !== undefined ? rotDeg : -90) * Math.PI) / 180;
    var corners = [];
    for (var i = 0; i < 10; i++) {
      var ang = baseRad + (Math.PI * i) / 5;
      var rad = i % 2 === 0 ? rOuter : rInner;
      corners.push([cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad]);
    }
    var pts = [];
    for (var j = 0; j < corners.length; j++) {
      var a = corners[j];
      var b = corners[(j + 1) % corners.length];
      pts.push(a);
      pts.push([(a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5]);
    }
    return geom.normalizeClosedPolygon(pts, 16, 40);
  }

  /* ローカルリグ 1b: 縦に長くうねり流れる 3 条の川筋・海流リボン「氵」（池・海の意符用） */
  function drawThreeStreamRivers(tb, opts) {
    opts = opts || {};
    var isSea = Boolean(opts.sea);
    var cMain1 = isSea ? PAL.waterDeep : PAL.waterMid;
    var cMain2 = isSea ? PAL.cloth2 : PAL.waterDeep;
    var cSub1 = isSea ? PAL.waterMid : PAL.waterLight;
    var cSub2 = isSea ? PAL.waterDeep : PAL.waterMid;

    /* 1) 淡い水面の照り返し（glow） */
    tb.addPolygon({
      id: 'riv_glow',
      z: 0.04,
      points: ellipsePolygon(100.0, 100.0, 60.0, 82.0, 0, 26),
      fill: PAL.waterLight,
      fill2: PAL.skyLight,
      opacity: 0.20,
      stroke: null,
      strokeWidth: 0,
      material: 'cloth',
      inflate: 0.14,
      maxRadius: 18,
      textureAngle: 0,
      inkRole: 'glow'
    });

    /* 2) 左条：上から中段・下段へうねり落ちる水流リボン（大篆・金文の左水筋） */
    var leftUpper = ribbonFromSpine([
      [58.0, 26.0, 7.0],
      [48.0, 56.0, 8.5],
      [62.0, 84.0, 7.6],
      [50.0, 102.0, 5.2]
    ], { samplesPerSeg: 5, capStart: 'pointed', capEnd: 'round', tipStartLen: 3.5 });
    tb.addPolygon({
      id: 'riv_left_upper',
      z: 0.24,
      points: leftUpper.points,
      spine: leftUpper.spine,
      fill: cSub1,
      fill2: cSub2,
      stroke: PAL.ink,
      strokeWidth: 2.1,
      material: 'cloth',
      inflate: 0.56,
      maxRadius: 10,
      textureAngle: 1.57,
      inkRole: 'main'
    });

    var leftLower = ribbonFromSpine([
      [56.0, 114.0, 6.6],
      [44.0, 144.0, 8.6],
      [56.0, 174.0, 6.4]
    ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 4.0 });
    tb.addPolygon({
      id: 'riv_left_lower',
      z: 0.28,
      points: leftLower.points,
      spine: leftLower.spine,
      fill: cSub1,
      fill2: cSub2,
      stroke: PAL.ink,
      strokeWidth: 2.1,
      material: 'cloth',
      inflate: 0.56,
      maxRadius: 10,
      textureAngle: 1.57,
      inkRole: 'main'
    });

    /* 3) 中央本流：上から下まで貫く豊かな S 字うねり川筋・海流リボン */
    var centerStream = ribbonFromSpine([
      [106.0, 18.0, 8.2],
      [92.0, 58.0, 10.6],
      [112.0, 100.0, 11.4],
      [90.0, 142.0, 10.8],
      [108.0, 182.0, 7.2]
    ], { samplesPerSeg: 5, capStart: 'pointed', capEnd: 'pointed', tipStartLen: 4.0, tipEndLen: 4.5 });
    tb.addPolygon({
      id: 'riv_center_main',
      z: 0.44,
      points: centerStream.points,
      spine: centerStream.spine,
      fill: cMain1,
      fill2: cMain2,
      stroke: PAL.ink,
      strokeWidth: 2.35,
      material: 'cloth',
      inflate: 0.64,
      maxRadius: 13,
      textureAngle: 1.57,
      inkRole: 'main'
    });

    /* 4) 右条：本流に寄り添いうねり下る水流リボン（上・下の 2 連帯） */
    var rightUpper = ribbonFromSpine([
      [148.0, 32.0, 6.8],
      [138.0, 64.0, 8.4],
      [152.0, 96.0, 7.4]
    ], { samplesPerSeg: 5, capStart: 'pointed', capEnd: 'round', tipStartLen: 3.5 });
    tb.addPolygon({
      id: 'riv_right_upper',
      z: 0.34,
      points: rightUpper.points,
      spine: rightUpper.spine,
      fill: cSub1,
      fill2: cSub2,
      stroke: PAL.ink,
      strokeWidth: 2.05,
      material: 'cloth',
      inflate: 0.54,
      maxRadius: 10,
      textureAngle: 1.57,
      inkRole: 'main'
    });

    var rightLower = ribbonFromSpine([
      [144.0, 114.0, 7.0],
      [156.0, 144.0, 8.4],
      [142.0, 174.0, 6.0]
    ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 4.0 });
    tb.addPolygon({
      id: 'riv_right_lower',
      z: 0.38,
      points: rightLower.points,
      spine: rightLower.spine,
      fill: cSub1,
      fill2: cSub2,
      stroke: PAL.ink,
      strokeWidth: 2.05,
      material: 'cloth',
      inflate: 0.54,
      maxRadius: 10,
      textureAngle: 1.57,
      inkRole: 'main'
    });

    /* 5) 水面の煌めき・白波筋ポリライン */
    tb.addPolyline({
      id: 'riv_foam_c',
      z: 0.72,
      points: sampleOpenSpline([[104.0, 28.0], [92.0, 60.0], [110.0, 100.0], [90.0, 142.0], [104.0, 172.0]], 5),
      taper: [0.65, 0.35],
      stroke: PAL.waterFoam,
      strokeWidth: 1.8,
      opacity: 0.88,
      material: 'cloth',
      carve: 0.32,
      inkRole: 'detail'
    });
    tb.addPolyline({
      id: 'riv_foam_l',
      z: 0.76,
      points: sampleOpenSpline([[54.0, 38.0], [49.0, 60.0], [58.0, 84.0]], 4),
      taper: [0.6, 0.3],
      stroke: PAL.waterFoam,
      strokeWidth: 1.35,
      opacity: 0.80,
      material: 'cloth',
      carve: 0.25,
      inkRole: 'detail'
    });
    tb.addPolyline({
      id: 'riv_foam_r',
      z: 0.80,
      points: sampleOpenSpline([[146.0, 122.0], [154.0, 144.0], [144.0, 166.0]], 4),
      taper: [0.6, 0.3],
      stroke: PAL.waterFoam,
      strokeWidth: 1.35,
      opacity: 0.80,
      material: 'cloth',
      carve: 0.25,
      inkRole: 'detail'
    });
  }

  /* ローカルリグ 2: 大地から芽吹く若草「生」（星の下段・晴の音符「青」上段で共用） */
  function drawSproutSheng(tb, seed) {
    var s = seed || 2201;
    /* 1) 大地の土台横棒 */
    var groundRib = ribbonFromSpine([
      [36.0, 162.0, 7.2],
      [100.0, 158.0, 8.2],
      [164.0, 162.0, 7.2]
    ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
    tb.addPolygon({
      id: 'sheng_ground',
      z: 0.16,
      points: groundRib.points,
      spine: groundRib.spine,
      fill: PAL.earthMid,
      fill2: PAL.earthDark,
      stroke: PAL.ink,
      strokeWidth: 2.2,
      material: 'wood',
      inflate: 0.46,
      maxRadius: 10,
      textureAngle: 0,
      inkRole: 'main'
    });

    /* 土の盛り上がり小山 */
    tb.addPolygon({
      id: 'sheng_mound',
      z: 0.24,
      points: organicBlob({
        cx: 100.0, cy: 152.0, rx: 38.0, ry: 14.0, flatBottom: 0.45, points: 26, seed: s + 2,
        harmonics: [{ freq: 3, amp: 0.06, phase: 0.5 }]
      }),
      fill: PAL.earthLight,
      fill2: PAL.earthMid,
      stroke: PAL.ink,
      strokeWidth: 1.8,
      material: 'wood',
      inflate: 0.48,
      maxRadius: 9,
      textureAngle: 0,
      inkRole: 'detail'
    });

    /* 2) まっすぐ伸び上がる主茎 */
    var stemRib = ribbonFromSpine([
      [100.0, 154.0, 6.2],
      [100.0, 102.0, 5.4],
      [100.0, 44.0, 3.6]
    ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 4.0 });
    tb.addPolygon({
      id: 'sheng_stem',
      z: 0.36,
      points: stemRib.points,
      spine: stemRib.spine,
      fill: PAL.leafDeep,
      fill2: PAL.leafDeep2,
      stroke: PAL.ink,
      strokeWidth: 2.2,
      material: 'foliage',
      inflate: 0.52,
      maxRadius: 8,
      textureAngle: 1.57,
      inkRole: 'main'
    });

    /* 3) 下段の力強い対生双葉（左右へ開く） */
    tb.addPolygon({
      id: 'sheng_leaf_bl',
      z: 0.46,
      points: leafPolygon({ x: 96.0, y: 120.0, len: 58.0, width: 24.0, angleDeg: -146, bend: -5.2 }),
      fill: PAL.leafMid,
      fill2: PAL.leafDeep,
      stroke: PAL.ink,
      strokeWidth: 2.0,
      material: 'foliage',
      inflate: 0.48,
      maxRadius: 10,
      textureAngle: -2.4,
      inkRole: 'main'
    });
    tb.addPolygon({
      id: 'sheng_leaf_br',
      z: 0.48,
      points: leafPolygon({ x: 104.0, y: 120.0, len: 58.0, width: 24.0, angleDeg: -34, bend: 5.2 }),
      fill: PAL.leafMid,
      fill2: PAL.leafDeep,
      stroke: PAL.ink,
      strokeWidth: 2.0,
      material: 'foliage',
      inflate: 0.48,
      maxRadius: 10,
      textureAngle: -0.7,
      inkRole: 'main'
    });

    /* 4) 上段の瑞々しい若葉（左右＋頂芽） */
    tb.addPolygon({
      id: 'sheng_leaf_tl',
      z: 0.58,
      points: leafPolygon({ x: 96.5, y: 82.0, len: 50.0, width: 20.0, angleDeg: -130, bend: -4.0 }),
      fill: PAL.leafFresh,
      fill2: PAL.leafMid,
      stroke: PAL.ink,
      strokeWidth: 1.9,
      material: 'foliage',
      inflate: 0.46,
      maxRadius: 9,
      textureAngle: -2.2,
      inkRole: 'main'
    });
    tb.addPolygon({
      id: 'sheng_leaf_tr',
      z: 0.60,
      points: leafPolygon({ x: 103.5, y: 82.0, len: 50.0, width: 20.0, angleDeg: -50, bend: 4.0 }),
      fill: PAL.leafFresh,
      fill2: PAL.leafMid,
      stroke: PAL.ink,
      strokeWidth: 1.9,
      material: 'foliage',
      inflate: 0.46,
      maxRadius: 9,
      textureAngle: -0.9,
      inkRole: 'main'
    });
    tb.addPolygon({
      id: 'sheng_bud_top',
      z: 0.68,
      points: leafPolygon({ x: 100.0, y: 74.0, len: 48.0, width: 18.0, angleDeg: -90, bend: 1.6 }),
      fill: PAL.leafFresh,
      fill2: PAL.leafFresh2,
      stroke: PAL.ink,
      strokeWidth: 1.85,
      material: 'foliage',
      inflate: 0.48,
      maxRadius: 8,
      textureAngle: -1.57,
      inkRole: 'main'
    });

    /* 5) 葉脈ポリライン */
    var veins = [
      [[94.0, 118.0], [58.0, 96.0]],
      [[106.0, 118.0], [142.0, 96.0]],
      [[95.0, 80.0], [72.0, 52.0]],
      [[105.0, 80.0], [128.0, 52.0]]
    ];
    for (var vi = 0; vi < veins.length; vi++) {
      tb.addPolyline({
        id: 'sheng_vein_' + vi,
        z: 0.78 + vi * 0.02,
        points: veins[vi],
        taper: [0.85, 0.25],
        stroke: PAL.leafVein,
        strokeWidth: 1.15,
        opacity: 0.74,
        material: 'foliage',
        carve: -0.30,
        inkRole: 'detail'
      });
    }
  }

  /* ローカルリグ 3: 井戸枠と朱紅の丹砂「丹」（晴の音符「青」下段用） */
  function drawCinnabarWellDan(tb) {
    /* 1) 木組みの井戸枠（左右の縦材＋上下の横桁） */
    tb.addPolygon({
      id: 'dan_post_l',
      z: 0.18,
      points: roundedRectPolygon(36.0, 26.0, 20.0, 148.0, 5.5, 26),
      fill: PAL.woodMid,
      fill2: PAL.woodDark,
      stroke: PAL.ink,
      strokeWidth: 2.2,
      material: 'wood',
      inflate: 0.50,
      maxRadius: 10,
      textureAngle: 1.57,
      inkRole: 'main'
    });
    tb.addPolygon({
      id: 'dan_post_r',
      z: 0.20,
      points: roundedRectPolygon(144.0, 26.0, 20.0, 148.0, 5.5, 26),
      fill: PAL.woodMid,
      fill2: PAL.woodDark,
      stroke: PAL.ink,
      strokeWidth: 2.2,
      material: 'wood',
      inflate: 0.50,
      maxRadius: 10,
      textureAngle: 1.57,
      inkRole: 'main'
    });
    tb.addPolygon({
      id: 'dan_beam_t',
      z: 0.30,
      points: roundedRectPolygon(24.0, 38.0, 152.0, 18.0, 5.0, 26),
      fill: PAL.woodLight,
      fill2: PAL.woodMid,
      stroke: PAL.ink,
      strokeWidth: 2.1,
      material: 'wood',
      inflate: 0.50,
      maxRadius: 9,
      textureAngle: 0,
      inkRole: 'main'
    });
    tb.addPolygon({
      id: 'dan_beam_b',
      z: 0.32,
      points: roundedRectPolygon(24.0, 144.0, 152.0, 18.0, 5.0, 26),
      fill: PAL.woodLight,
      fill2: PAL.woodMid,
      stroke: PAL.ink,
      strokeWidth: 2.1,
      material: 'wood',
      inflate: 0.50,
      maxRadius: 9,
      textureAngle: 0,
      inkRole: 'main'
    });

    /* 2) 坑内（井戸の奥）の深い石陰影 */
    tb.addPolygon({
      id: 'dan_well_pit',
      z: 0.40,
      points: roundedRectPolygon(56.0, 56.0, 88.0, 88.0, 8.0, 24),
      fill: PAL.stoneDark,
      fill2: PAL.inkDeep,
      stroke: PAL.ink,
      strokeWidth: 1.6,
      material: 'wood',
      inflate: 0.20,
      maxRadius: 12,
      textureAngle: 0,
      inkRole: 'detail'
    });

    /* 3) 中央に納められた朱紅色の丹砂（辰砂鉱石）の結晶塊 */
    var orePts = sampleClosedSpline([
      [100.0, 72.0],
      [122.0, 84.0],
      [126.0, 108.0],
      [108.0, 128.0],
      [84.0, 124.0],
      [74.0, 102.0],
      [82.0, 80.0]
    ], 4);
    tb.addPolygon({
      id: 'dan_cinnabar_ore',
      z: 0.56,
      points: orePts,
      fill: PAL.vermilion,
      fill2: PAL.vermilion2,
      stroke: PAL.ink,
      strokeWidth: 2.1,
      material: 'flame',
      inflate: 0.68,
      maxRadius: 14,
      textureAngle: -0.4,
      inkRole: 'main'
    });
    /* 結晶のきらめく面ハイライト */
    tb.addPolygon({
      id: 'dan_ore_facet',
      z: 0.66,
      points: sampleClosedSpline([
        [98.0, 80.0],
        [112.0, 88.0],
        [106.0, 104.0],
        [90.0, 98.0]
      ], 4),
      fill: PAL.sunPeach,
      fill2: PAL.vermilion,
      opacity: 0.85,
      stroke: null,
      strokeWidth: 0,
      material: 'flame',
      inflate: 0.34,
      maxRadius: 6,
      textureAngle: -0.5,
      inkRole: 'detail'
    });

    /* 木組みの木目・井戸内縁線 */
    tb.addPolyline({
      id: 'dan_grain_t',
      z: 0.76,
      points: [[34.0, 44.0], [164.0, 44.0]],
      taper: [0.7, 0.7],
      stroke: PAL.woodHi,
      strokeWidth: 1.25,
      opacity: 0.72,
      material: 'wood',
      carve: 0.25,
      inkRole: 'detail'
    });
    tb.addPolyline({
      id: 'dan_ore_glint',
      z: 0.84,
      points: [[92.0, 86.0], [100.0, 96.0], [112.0, 92.0]],
      taper: [0.6, 0.4],
      stroke: PAL.goldCore,
      strokeWidth: 1.2,
      opacity: 0.82,
      material: 'gold',
      carve: 0.32,
      inkRole: 'detail'
    });
  }

  /* ローカルリグ 4: コンパクト太陽「日」（春・朝・昼・時などで再利用） */
  function drawCompactSun(tb, opts) {
    opts = opts || {};
    var cx = opts.cx !== undefined ? opts.cx : 100.0;
    var cy = opts.cy !== undefined ? opts.cy : 100.0;
    var rx = opts.rx !== undefined ? opts.rx : 24.0;
    var ry = opts.ry !== undefined ? opts.ry : 24.0;
    var rayRx = opts.rayRx !== undefined ? opts.rayRx : rx * 1.42;
    var rayRy = opts.rayRy !== undefined ? opts.rayRy : ry * 1.42;
    var rayCount = opts.rayCount || 10;
    var z0 = opts.zBase !== undefined ? opts.zBase : 0.12;
    var zSpan = opts.zSpan !== undefined ? opts.zSpan : 0.78;
    var pfx = opts.idPrefix || 'csun_';
    function zAt(f) { return round2(clamp(z0 + zSpan * f, 0, 1)); }
    var sc = Math.min(rx, ry) / 28.0;

    /* 淡い光輪（glow） */
    tb.addPolygon({
      id: pfx + 'glow',
      z: zAt(0.02),
      points: ellipsePolygon(cx, cy, rayRx * 1.12, rayRy * 1.12, 0, 28),
      fill: PAL.goldHi,
      fill2: PAL.flameGlow,
      opacity: 0.22,
      stroke: null,
      strokeWidth: 0,
      material: 'gold',
      inflate: 0.14,
      maxRadius: 16,
      textureAngle: 0,
      inkRole: 'glow'
    });

    /* 放射状光芒 */
    for (var i = 0; i < rayCount; i++) {
      var ang = (Math.PI * 2 * i) / rayCount - Math.PI * 0.5;
      var cosA = Math.cos(ang);
      var sinA = Math.sin(ang);
      var isLong = i % 2 === 0;
      var discR = (rx * ry) / Math.hypot(ry * cosA, rx * sinA);
      var envR = (rayRx * rayRy) / Math.hypot(rayRy * cosA, rayRx * sinA);
      var baseR = discR * 0.86;
      var tipR = lerp(discR, envR, isLong ? 0.98 : 0.72);
      var midR = lerp(baseR, tipR, 0.52);
      var halfB = clamp((isLong ? 3.2 : 2.3) * sc, 1.4, 4.2);

      var rib = ribbonFromSpine([
        [cx + cosA * baseR, cy + sinA * baseR, halfB],
        [cx + cosA * midR, cy + sinA * midR, halfB * 0.58],
        [cx + cosA * Math.max(baseR + 1.5, tipR - 1.5), cy + sinA * Math.max(baseR + 1.5, tipR - 1.5), Math.max(0.8, halfB * 0.22)]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'pointed', tipEndLen: clamp(1.8 * sc, 1.2, 2.8) });
      tb.addPolygon({
        id: pfx + 'ray_' + i,
        z: zAt(0.12 + (i / rayCount) * 0.28),
        points: rib.points,
        spine: null,
        fill: isLong ? PAL.gold : PAL.sunCoral,
        fill2: isLong ? PAL.sunCoral : PAL.sunCoral2,
        stroke: PAL.ink,
        strokeWidth: clamp((isLong ? 1.45 : 1.15) * sc, 0.95, 1.9),
        material: isLong ? 'gold' : 'flame',
        inflate: 0.40,
        maxRadius: 6,
        textureAngle: ang,
        inkRole: isLong ? 'main' : 'detail'
      });
    }

    /* 外輪円盤 */
    tb.addPolygon({
      id: pfx + 'disc_out',
      z: zAt(0.50),
      points: ellipsePolygon(cx, cy, rx, ry, 0, 32),
      fill: PAL.gold,
      fill2: PAL.sunCoral,
      stroke: PAL.ink,
      strokeWidth: clamp(2.2 * sc, 1.55, 2.5),
      material: 'gold',
      inflate: 0.68,
      maxRadius: clamp(Math.min(rx, ry) * 0.5, 6, 16),
      textureAngle: -0.4,
      inkRole: 'main'
    });
    /* 紅珊瑚の中層 */
    tb.addPolygon({
      id: pfx + 'disc_mid',
      z: zAt(0.62),
      points: ellipsePolygon(cx, cy, rx * 0.74, ry * 0.74, 0, 26),
      fill: PAL.sunCoral,
      fill2: PAL.sunCoral2,
      stroke: PAL.goldHi,
      strokeWidth: clamp(1.0 * sc, 0.75, 1.4),
      material: 'flame',
      inflate: 0.48,
      maxRadius: clamp(Math.min(rx, ry) * 0.38, 5, 12),
      textureAngle: 0.3,
      inkRole: 'detail'
    });
    /* 中央核（甲骨文「日」の中の一点・横棒を象徴する白熱核） */
    tb.addPolygon({
      id: pfx + 'disc_core',
      z: zAt(0.76),
      points: ellipsePolygon(cx, cy, rx * 0.42, ry * 0.24, 0, 20),
      fill: PAL.goldCore,
      fill2: PAL.goldHi,
      stroke: PAL.inkSoft,
      strokeWidth: clamp(0.9 * sc, 0.65, 1.25),
      material: 'gold',
      inflate: 0.38,
      maxRadius: 5,
      textureAngle: 0,
      inkRole: 'detail'
    });
  }

  /* ローカルリグ 5: 立ち上る三峰の炎「火」（光・秋で共用） */
  function drawTripleFlame(tb, idPrefix) {
    var pfx = idPrefix || 'flm_';
    /* 炎の温かなグロー（glow） */
    tb.addPolygon({
      id: pfx + 'glow',
      z: 0.04,
      points: ellipsePolygon(100.0, 104.0, 66.0, 72.0, 0, 30),
      fill: PAL.flameGlow,
      fill2: PAL.flameMid,
      opacity: 0.20,
      stroke: null,
      strokeWidth: 0,
      material: 'flame',
      inflate: 0.14,
      maxRadius: 20,
      textureAngle: 0,
      inkRole: 'glow'
    });

    /* 外炎の三峰シルエット */
    var outerPts = sampleClosedSpline([
      [100.0, 24.0],
      [118.0, 68.0],
      [148.0, 56.0],
      [154.0, 104.0],
      [144.0, 148.0],
      [100.0, 172.0],
      [56.0, 148.0],
      [46.0, 104.0],
      [52.0, 56.0],
      [82.0, 68.0]
    ], 5);
    tb.addPolygon({
      id: pfx + 'outer',
      z: 0.24,
      points: outerPts,
      fill: PAL.flameOut,
      fill2: PAL.flameDeep2,
      stroke: PAL.ink,
      strokeWidth: 2.3,
      material: 'flame',
      inflate: 0.66,
      maxRadius: 18,
      textureAngle: -1.57,
      inkRole: 'main'
    });

    /* 中炎 */
    var midPts = sampleClosedSpline([
      [100.0, 48.0],
      [116.0, 88.0],
      [138.0, 80.0],
      [136.0, 134.0],
      [100.0, 160.0],
      [64.0, 134.0],
      [62.0, 80.0],
      [84.0, 88.0]
    ], 4);
    tb.addPolygon({
      id: pfx + 'mid',
      z: 0.42,
      points: midPts,
      fill: PAL.flameMid,
      fill2: PAL.flameMid2,
      stroke: null,
      strokeWidth: 0,
      material: 'flame',
      inflate: 0.54,
      maxRadius: 14,
      textureAngle: -1.57,
      inkRole: 'detail'
    });

    /* 内炎の白熱核 */
    var corePts = sampleClosedSpline([
      [100.0, 84.0],
      [118.0, 118.0],
      [116.0, 144.0],
      [100.0, 154.0],
      [84.0, 144.0],
      [82.0, 118.0]
    ], 4);
    tb.addPolygon({
      id: pfx + 'core',
      z: 0.58,
      points: corePts,
      fill: PAL.flameCore,
      fill2: PAL.flameIn,
      stroke: null,
      strokeWidth: 0,
      material: 'flame',
      inflate: 0.44,
      maxRadius: 10,
      textureAngle: -1.57,
      inkRole: 'detail'
    });

    /* 舞い上がる火の粉 2 粒 */
    tb.addPolygon({
      id: pfx + 'spark_l',
      z: 0.72,
      points: teardropPolygon({ cx: 70.0, cy: 38.0, rx: 4.2, ry: 8.0, rotDeg: -14, points: 18 }),
      fill: PAL.ember,
      fill2: PAL.flameDeep,
      stroke: PAL.ink,
      strokeWidth: 1.25,
      material: 'ember',
      inflate: 0.44,
      maxRadius: 5,
      textureAngle: -0.25,
      inkRole: 'detail'
    });
    tb.addPolygon({
      id: pfx + 'spark_r',
      z: 0.74,
      points: teardropPolygon({ cx: 130.0, cy: 38.0, rx: 4.2, ry: 8.0, rotDeg: 14, points: 18 }),
      fill: PAL.flameMid,
      fill2: PAL.ember,
      stroke: PAL.ink,
      strokeWidth: 1.25,
      material: 'ember',
      inflate: 0.44,
      maxRadius: 5,
      textureAngle: 0.25,
      inkRole: 'detail'
    });

    /* 炎の揺らぎライン */
    tb.addPolyline({
      id: pfx + 'flow_c',
      z: 0.84,
      points: sampleOpenSpline([[100.0, 146.0], [97.0, 114.0], [100.0, 74.0]], 4),
      taper: [0.85, 0.25],
      stroke: PAL.flameCore,
      strokeWidth: 1.45,
      opacity: 0.82,
      material: 'flame',
      carve: 0.35,
      inkRole: 'detail'
    });
  }

  /* ==========================================================================
   * 自然 28 字の登録
   * ========================================================================== */

  /* --------------------------------------------------------------------------
   * 1. 雲（形声・赤青2部品: 意符「雨」＋音符「云」）
   * Stage 1 BBox: [50.3, 28.3, 149.7, 171.7]
   *   semantic: [50.3, 28.3, 146.1, 106.3], phonetic: [50.7, 117.6, 149.7, 171.7]
   * -------------------------------------------------------------------------- */
  P.registerChar('雲', {
    meta: {
      grade: 2,
      group: 'nature',
      kind: 'phono-semantic',
      stage1Label: '小篆',
      officialMemo: '雨雲を表す「雨」と、渦を巻いて立ちのぼる雲気「云」を合わせた字'
    },
    phonoParts: function () {
      var semB = createBuilder('kumo_sem_');
      /* 意符：雨（刷新済み小篆忠実リグ：天の横棒＋冂形雨枠＋4 列雨粒） */
      R.rainCloudRig(semB, {
        box: [50.5, 28.5, 146.0, 106.0],
        keepAspect: false,
        maxStretch: 1.45,
        zRange: [0.10, 0.88]
      });

      /* 音符：云（小篆「云」：上部の横雲層 2 本＋中央から下へ大きくくるりと渦巻く立体的雲気） */
      var phoB = createBuilder('kumo_pho_');
      phoB.addPolygon({
        id: 'mist_glow',
        z: 0.04,
        points: ellipsePolygon(100.0, 146.0, 52.0, 29.0, 0, 28),
        fill: PAL.skyLight,
        fill2: PAL.waterLight,
        opacity: 0.22,
        stroke: null,
        strokeWidth: 0,
        material: 'cloth',
        inflate: 0.14,
        maxRadius: 16,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 1 段目の短い横雲層（小篆「云」の上横画） */
      var cloudBar1 = ribbonFromSpine([
        [68.0, 121.0, 3.8],
        [100.0, 119.5, 4.2],
        [132.0, 121.0, 3.8]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'cloud_bar_top',
        z: 0.20,
        points: cloudBar1.points,
        spine: cloudBar1.spine,
        fill: PAL.waterFoam,
        fill2: PAL.skyLight,
        stroke: PAL.ink,
        strokeWidth: 1.85,
        material: 'cloth',
        inflate: 0.46,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 2 段目の長い横雲層（小篆「云」の中横画） */
      var cloudBar2 = ribbonFromSpine([
        [52.5, 134.5, 4.2],
        [100.0, 132.5, 4.8],
        [147.5, 134.5, 4.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'cloud_bar_mid',
        z: 0.28,
        points: cloudBar2.points,
        spine: cloudBar2.spine,
        fill: PAL.skyLight,
        fill2: PAL.skyMid,
        stroke: PAL.ink,
        strokeWidth: 1.95,
        material: 'cloth',
        inflate: 0.50,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 中央から下へ降りてくるりと 1 回転強渦を巻く立体的な雲気リボン（外巻き＋内巻き） */
      var swirlOuter = ribbonFromSpine([
        [98.0, 135.0, 4.6],
        [76.0, 147.0, 5.2],
        [72.0, 163.0, 5.6],
        [102.0, 170.5, 5.8],
        [130.0, 163.0, 5.2],
        [130.0, 147.5, 4.5],
        [110.0, 144.0, 3.8]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'swirl_outer',
        z: 0.44,
        points: swirlOuter.points,
        spine: swirlOuter.spine,
        fill: PAL.waterFoam,
        fill2: PAL.skyMid,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'cloth',
        inflate: 0.60,
        maxRadius: 10,
        textureAngle: 0.2,
        inkRole: 'main'
      });

      /* 渦の中心へ巻き込む内側の雲気核 */
      var swirlInner = ribbonFromSpine([
        [114.0, 145.0, 3.6],
        [94.0, 150.0, 3.8],
        [92.0, 159.0, 3.6],
        [108.0, 159.5, 3.2],
        [114.0, 153.5, 2.5]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'swirl_inner',
        z: 0.58,
        points: swirlInner.points,
        spine: swirlInner.spine,
        fill: PAL.skyLight,
        fill2: PAL.skyDeep,
        stroke: PAL.ink,
        strokeWidth: 1.65,
        material: 'cloth',
        inflate: 0.52,
        maxRadius: 7,
        textureAngle: -0.3,
        inkRole: 'main'
      });

      /* 渦巻きの立体陰影と気流ハイライト */
      phoB.addPolyline({
        id: 'cloud_bar_hi',
        z: 0.72,
        points: sampleOpenSpline([[74.0, 119.5], [100.0, 118.2], [126.0, 119.5]], 3),
        taper: [0.55, 0.55],
        stroke: PAL.white,
        strokeWidth: 1.25,
        opacity: 0.86,
        material: 'cloth',
        carve: 0.28,
        inkRole: 'detail'
      });
      phoB.addPolyline({
        id: 'swirl_flow_hi',
        z: 0.78,
        points: sampleOpenSpline([[80.0, 148.0], [77.0, 162.0], [102.0, 168.5], [125.0, 161.0], [124.0, 149.0]], 4),
        taper: [0.75, 0.30],
        stroke: PAL.white,
        strokeWidth: 1.35,
        opacity: 0.84,
        material: 'cloth',
        carve: 0.30,
        inkRole: 'detail'
      });
      phoB.addPolyline({
        id: 'swirl_shadow_line',
        z: 0.84,
        points: sampleOpenSpline([[94.0, 150.0], [95.0, 158.0], [110.0, 158.5]], 3),
        taper: [0.7, 0.35],
        stroke: PAL.skyDeep,
        strokeWidth: 1.15,
        opacity: 0.74,
        material: 'cloth',
        carve: -0.30,
        inkRole: 'detail'
      });

      return [
        { role: 'semantic', part: '雨', scene: semB.shapes },
        { role: 'phonetic', part: '云', scene: phoB.shapes }
      ];
    }
  });

  /* --------------------------------------------------------------------------
   * 2. 雪（会意・単一シーン: 上段「雨・雪枠と舞う雪粒」＋下段「2 束の笹箒の穂と握る右手・彗」）
   * Stage 1 BBox: [50.1, 26.9, 142.8, 177.2]
   * -------------------------------------------------------------------------- */
  P.registerChar('雪', {
    meta: {
      grade: 2,
      group: 'nature',
      kind: 'compound',
      stage1Label: '小篆',
      officialMemo: '空から降る「雨」と、雪を掃き払うほうき「彗」と握る手を合わせた字'
    },
    build: function (opts) {
      var seed = (opts && opts.seed) || 2002;
      var b = createBuilder('yuki_');

      /* 1) 冷たい雪空の淡い空気層（glow） */
      b.addPolygon({
        id: 'snow_glow',
        z: 0.03,
        points: ellipsePolygon(96.5, 102.0, 52.0, 76.0, 0, 28),
        fill: PAL.skyLight,
        fill2: PAL.waterFoam,
        opacity: 0.20,
        stroke: null,
        strokeWidth: 0,
        material: 'cloth',
        inflate: 0.14,
        maxRadius: 20,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 2) 上半（y≈27..92）：小篆「雨」の天横帯＋ふっくら冬の雪雲＋舞い落ちる白い雪結晶 6 粒 */
      var skyBar = ribbonFromSpine([
        [53.0, 30.8, 3.5],
        [96.5, 29.0, 4.1],
        [140.0, 30.8, 3.5]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'sky_bar',
        z: 0.10,
        points: skyBar.points,
        spine: skyBar.spine,
        fill: PAL.skyDeep,
        fill2: PAL.cloth2,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'cloth',
        inflate: 0.44,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'main'
      });

      var snowClouds = [
        { id: 'scloud_l', cx: 69.5, cy: 52.0, rx: 19.5, ry: 12.2, c1: PAL.skyLight, c2: PAL.skyMid },
        { id: 'scloud_r', cx: 123.5, cy: 52.0, rx: 19.5, ry: 12.2, c1: PAL.skyLight, c2: PAL.skyMid },
        { id: 'scloud_c', cx: 96.5, cy: 48.0, rx: 26.5, ry: 14.5, c1: PAL.waterFoam, c2: PAL.skyLight }
      ];
      for (var ci = 0; ci < snowClouds.length; ci++) {
        var sc = snowClouds[ci];
        b.addPolygon({
          id: sc.id,
          z: 0.15 + ci * 0.025,
          points: organicBlob({
            cx: sc.cx, cy: sc.cy, rx: sc.rx, ry: sc.ry, flatBottom: 0.30, points: 24, seed: seed + ci * 7
          }),
          fill: sc.c1,
          fill2: sc.c2,
          stroke: PAL.ink,
          strokeWidth: 1.85,
          material: 'cloth',
          inflate: 0.52,
          maxRadius: 11,
          textureAngle: 0,
          inkRole: 'main'
        });
      }

      /* 舞い落ちる白い六角風の雪結晶 6 粒 */
      var snowFlakes = [
        { x: 64.0, y: 74.0, r: 5.0 },
        { x: 86.0, y: 72.5, r: 5.3 },
        { x: 107.0, y: 72.5, r: 5.3 },
        { x: 129.0, y: 74.0, r: 5.0 },
        { x: 74.0, y: 89.0, r: 4.5 },
        { x: 119.0, y: 89.0, r: 4.5 }
      ];
      for (var fi = 0; fi < snowFlakes.length; fi++) {
        var fl = snowFlakes[fi];
        b.addPolygon({
          id: 'snow_flake_' + fi,
          z: 0.25 + fi * 0.012,
          points: organicBlob({
            cx: fl.x, cy: fl.y, rx: fl.r, ry: fl.r, points: 18, seed: seed + 30 + fi,
            harmonics: [{ freq: 6, amp: 0.20, phase: 0 }]
          }),
          fill: PAL.white,
          fill2: PAL.waterFoam,
          stroke: PAL.skyDeep,
          strokeWidth: 1.15,
          material: 'cloth',
          inflate: 0.44,
          maxRadius: 5,
          textureAngle: 0,
          inkRole: 'main'
        });
      }

      /* 3) 下半（y≈94..177）：一目で「竹ぼうき／穂ぼうき＋横からしっかり握る手」とわかる一体感のある束ね穂 */
      /* 3a) まっすぐ下に伸びる竹の柄（ハンドル） */
      var broomHandle = ribbonFromSpine([
        [96.5, 95.0, 4.4],
        [96.5, 112.0, 4.8],
        [96.5, 128.0, 5.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'broom_handle',
        z: 0.38,
        points: broomHandle.points,
        spine: broomHandle.spine,
        fill: PAL.bambooLight,
        fill2: PAL.bambooDark,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'wood',
        inflate: 0.52,
        maxRadius: 8,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 竹の節ポリライン */
      b.addPolyline({
        id: 'broom_handle_node',
        z: 0.40,
        points: [[92.2, 102.5], [100.8, 102.5]],
        taper: [0.8, 0.8],
        stroke: PAL.bambooDark,
        strokeWidth: 1.35,
        opacity: 0.85,
        material: 'wood',
        carve: -0.35,
        inkRole: 'detail'
      });

      /* 3b) 一体感ある豊かな扇状の穂（ベース塊シルエット：隙間だらけにならず下へ末広がりに揃う穂先） */
      var fanPoints = geom.normalizeClosedPolygon([
        [81.0, 124.0],
        [96.5, 122.0],
        [112.0, 124.0],
        [118.5, 134.0],
        [127.0, 150.0],
        [136.5, 166.0],
        [139.0, 173.5],
        [130.0, 174.5],
        [124.5, 171.5],
        [117.5, 176.0],
        [109.0, 173.0],
        [102.5, 176.5],
        [96.5, 173.5],
        [90.5, 176.5],
        [84.0, 173.0],
        [75.5, 176.0],
        [68.5, 171.5],
        [63.0, 174.5],
        [54.0, 173.5],
        [56.5, 166.0],
        [66.0, 150.0],
        [74.5, 134.0]
      ], 16, 48);
      b.addPolygon({
        id: 'broom_fan_base',
        z: 0.44,
        points: fanPoints,
        fill: PAL.earthLight,
        fill2: PAL.earthMid,
        stroke: PAL.ink,
        strokeWidth: 2.15,
        material: 'wood',
        inflate: 0.56,
        maxRadius: 14,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 左右と中央に密に重なる 3 束の穂ボリューム層（一体感のまま束ねた立体感を強調） */
      var leftSheaf = geom.normalizeClosedPolygon([
        [82.0, 126.0], [92.0, 126.0], [90.0, 146.0], [83.0, 173.0],
        [75.5, 175.0], [68.5, 171.5], [63.0, 174.0], [56.0, 172.0],
        [65.5, 151.0], [74.5, 135.0]
      ], 16, 36);
      b.addPolygon({
        id: 'broom_sheaf_l',
        z: 0.48,
        points: leftSheaf,
        fill: PAL.earthMid,
        fill2: PAL.woodDark,
        opacity: 0.72,
        stroke: PAL.inkSoft,
        strokeWidth: 1.15,
        material: 'wood',
        inflate: 0.42,
        maxRadius: 10,
        textureAngle: 1.82,
        inkRole: 'detail'
      });

      var rightSheaf = geom.normalizeClosedPolygon([
        [101.0, 126.0], [111.0, 126.0], [118.5, 135.0], [127.5, 151.0],
        [137.0, 172.0], [130.0, 174.0], [124.5, 171.5], [117.5, 175.0],
        [110.0, 173.0], [103.0, 146.0]
      ], 16, 36);
      b.addPolygon({
        id: 'broom_sheaf_r',
        z: 0.50,
        points: rightSheaf,
        fill: PAL.earthMid,
        fill2: PAL.woodDark,
        opacity: 0.72,
        stroke: PAL.inkSoft,
        strokeWidth: 1.15,
        material: 'wood',
        inflate: 0.42,
        maxRadius: 10,
        textureAngle: 1.32,
        inkRole: 'detail'
      });

      var centerSheaf = geom.normalizeClosedPolygon([
        [89.0, 126.5], [104.0, 126.5], [108.5, 146.0], [113.5, 173.0],
        [102.5, 176.0], [96.5, 173.5], [90.5, 176.0], [79.5, 173.0],
        [84.5, 146.0]
      ], 16, 36);
      b.addPolygon({
        id: 'broom_sheaf_c',
        z: 0.54,
        points: centerSheaf,
        fill: PAL.woodLight,
        fill2: PAL.earthLight,
        opacity: 0.88,
        stroke: PAL.inkSoft,
        strokeWidth: 1.15,
        material: 'wood',
        inflate: 0.48,
        maxRadius: 10,
        textureAngle: 1.57,
        inkRole: 'detail'
      });

      /* 穂先へ放射状に走る繊細な藁・竹穂の繊維ライン 7 本 */
      var fiberSpecs = [
        { p0: [80.5, 138.0], p1: [63.0, 170.5], hi: false },
        { p0: [86.0, 139.0], p1: [74.5, 172.0], hi: true },
        { p0: [91.5, 139.5], p1: [86.5, 172.5], hi: false },
        { p0: [96.5, 139.5], p1: [96.5, 172.0], hi: true },
        { p0: [101.5, 139.5], p1: [106.5, 172.5], hi: false },
        { p0: [107.0, 139.0], p1: [118.5, 172.0], hi: true },
        { p0: [112.5, 138.0], p1: [130.0, 170.5], hi: false }
      ];
      for (var sfi = 0; sfi < fiberSpecs.length; sfi++) {
        var fs = fiberSpecs[sfi];
        b.addPolyline({
          id: 'broom_fiber_' + sfi,
          z: 0.58 + sfi * 0.008,
          points: [fs.p0, fs.p1],
          taper: [0.85, 0.30],
          stroke: fs.hi ? PAL.woodHi : PAL.woodDark,
          strokeWidth: fs.hi ? 1.15 : 1.25,
          opacity: fs.hi ? 0.78 : 0.72,
          material: 'wood',
          carve: fs.hi ? 0.25 : -0.32,
          inkRole: 'detail'
        });
      }

      /* 3c) ほうきの穂をぎゅっと束ねる二段の結束帯（上: 朱茶の留め帯、下: 金茶の編み紐） */
      b.addPolygon({
        id: 'broom_bind_top',
        z: 0.68,
        points: roundedRectPolygon(77.5, 121.0, 38.0, 8.8, 3.8, 22),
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
      b.addPolygon({
        id: 'broom_bind_bot',
        z: 0.72,
        points: roundedRectPolygon(72.5, 131.5, 48.0, 8.2, 3.6, 22),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.65,
        material: 'gold',
        inflate: 0.46,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'main'
      });
      /* 結束紐の編み目クロスディテール */
      b.addPolyline({
        id: 'broom_bind_stitch',
        z: 0.75,
        points: [[78.0, 135.6], [87.0, 133.2], [96.5, 137.4], [106.0, 133.2], [115.0, 135.6]],
        taper: [0.75, 0.75],
        stroke: PAL.woodDark,
        strokeWidth: 1.1,
        opacity: 0.76,
        material: 'gold',
        carve: -0.30,
        inkRole: 'detail'
      });

      /* 3d) 右横から竹柄をしっかり握り込む手（手首・袖口＋手の甲＋柄を包む親指と 3 本指） */
      /* 腕・手の甲 */
      var handWrist = ribbonFromSpine([
        [139.0, 111.5, 6.2],
        [124.0, 110.5, 6.6],
        [108.5, 110.0, 6.0]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'sweep_wrist',
        z: 0.78,
        points: handWrist.points,
        spine: handWrist.spine,
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 1.8,
        material: 'skin',
        inflate: 0.54,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 右端の藍色の袖口（人の腕・手であることを一目で明示） */
      b.addPolygon({
        id: 'sweep_sleeve',
        z: 0.81,
        points: roundedRectPolygon(130.5, 103.5, 11.5, 16.0, 3.6, 20),
        fill: PAL.cloth,
        fill2: PAL.cloth2,
        stroke: PAL.ink,
        strokeWidth: 1.75,
        material: 'cloth',
        inflate: 0.48,
        maxRadius: 7,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 柄の上側に掛かる親指 */
      b.addPolygon({
        id: 'sweep_thumb',
        z: 0.83,
        points: ellipsePolygon(101.5, 101.8, 7.2, 3.3, -0.18, 18),
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 1.45,
        material: 'skin',
        inflate: 0.48,
        maxRadius: 5,
        textureAngle: -0.18,
        inkRole: 'main'
      });

      /* 柄の前面をしっかり包み込む 3 本の握り指 */
      var gripFingers = [
        { id: 'sweep_finger_1', y: 105.6, rx: 8.6, ry: 3.1, z: 0.86 },
        { id: 'sweep_finger_2', y: 111.0, rx: 9.0, ry: 3.2, z: 0.88 },
        { id: 'sweep_finger_3', y: 116.2, rx: 8.2, ry: 3.0, z: 0.90 }
      ];
      for (var gf = 0; gf < gripFingers.length; gf++) {
        var f = gripFingers[gf];
        b.addPolygon({
          id: f.id,
          z: f.z,
          points: ellipsePolygon(98.5, f.y, f.rx, f.ry, 0.04, 18),
          fill: PAL.skin,
          fill2: PAL.skin2,
          stroke: PAL.ink,
          strokeWidth: 1.45,
          material: 'skin',
          inflate: 0.50,
          maxRadius: 5,
          textureAngle: 0,
          inkRole: 'main'
        });
      }

      /* 袖口の縁飾りハイライト */
      b.addPolyline({
        id: 'sweep_sleeve_trim',
        z: 0.93,
        points: [[132.5, 105.5], [132.5, 117.5]],
        taper: [0.7, 0.7],
        stroke: PAL.clothTrim,
        strokeWidth: 1.35,
        opacity: 0.85,
        material: 'cloth',
        carve: 0.25,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* --------------------------------------------------------------------------
   * 3. 電（形声・赤青2部品: 意符「雨」＋音符「申（金文の屈曲渦巻き稲妻）」）
   * Stage 1 BBox: [43.7, 24.4, 156.3, 175.6]
   *   semantic: [43.7, 24.4, 156.3, 97.5], phonetic: [80.8, 105.1, 147.4, 175.6]
   * -------------------------------------------------------------------------- */
  P.registerChar('電', {
    meta: {
      grade: 2,
      group: 'nature',
      kind: 'phono-semantic',
      stage1Label: '金文',
      officialMemo: '雨雲を表す「雨」と、左右に屈曲して渦巻き走る古代の稲妻「申」を合わせた字'
    },
    phonoParts: function () {
      var semB = createBuilder('den_sem_');
      /* 意符：雨（刷新済み小篆・金文忠実リグ） */
      R.rainCloudRig(semB, {
        box: [44.0, 24.5, 156.0, 97.5],
        keepAspect: false,
        maxStretch: 1.55,
        zRange: [0.10, 0.88]
      });

      /* 音符：申（金文「申」：斜めに貫く稲妻の主幹の左右に、角張った渦巻き電光枝が絡み合う古代の稲妻骨格） */
      var phoB = createBuilder('den_pho_');
      phoB.addPolygon({
        id: 'bolt_glow',
        z: 0.06,
        points: ellipsePolygon(114.0, 140.5, 38.0, 41.0, -0.25, 26),
        fill: PAL.goldHi,
        fill2: PAL.flameGlow,
        opacity: 0.28,
        stroke: null,
        strokeWidth: 0,
        material: 'gold',
        inflate: 0.16,
        maxRadius: 16,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 1) 左上側へ角張って巻き込む渦巻き電光枝（金文「申」の左屈曲枠） */
      var swirlLeft = ribbonFromSpine([
        [108.0, 111.0, 4.4],
        [86.0, 110.5, 4.6],
        [82.0, 129.0, 4.8],
        [94.0, 143.0, 4.4],
        [106.5, 134.0, 3.6]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'shen_swirl_left',
        z: 0.28,
        points: swirlLeft.points,
        spine: swirlLeft.spine,
        fill: PAL.gold,
        fill2: PAL.flameMid,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'gold',
        inflate: 0.52,
        maxRadius: 8,
        textureAngle: 0.6,
        inkRole: 'main'
      });

      /* 2) 右下側へ角張って張り出し巻き込む渦巻き電光枝（金文「申」の右屈曲枠） */
      var swirlRight = ribbonFromSpine([
        [114.0, 141.0, 4.4],
        [139.0, 137.0, 4.6],
        [146.0, 154.0, 4.8],
        [135.0, 169.0, 4.4],
        [120.0, 162.0, 3.6]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'shen_swirl_right',
        z: 0.34,
        points: swirlRight.points,
        spine: swirlRight.spine,
        fill: PAL.gold,
        fill2: PAL.flameMid,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'gold',
        inflate: 0.52,
        maxRadius: 8,
        textureAngle: 0.6,
        inkRole: 'main'
      });

      /* 3) 斜めに貫き屈曲する稲妻の主幹（上端→中央屈曲→右下先鋭） */
      var mainShaft = ribbonFromSpine([
        [112.0, 106.0, 4.4],
        [104.0, 126.0, 5.2],
        [116.0, 144.0, 5.4],
        [118.0, 162.0, 4.6],
        [132.0, 174.0, 2.8]
      ], { samplesPerSeg: 4, capStart: 'pointed', capEnd: 'pointed', tipStartLen: 2.5, tipEndLen: 3.5 });
      phoB.addPolygon({
        id: 'shen_main_shaft',
        z: 0.52,
        points: mainShaft.points,
        spine: mainShaft.spine,
        fill: PAL.goldHi,
        fill2: PAL.gold,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'gold',
        inflate: 0.60,
        maxRadius: 9,
        textureAngle: 1.25,
        inkRole: 'main'
      });

      /* 4) 白熱電光コアと左右の閃光ポリライン */
      phoB.addPolyline({
        id: 'shen_core_main',
        z: 0.72,
        points: [[111.0, 109.0], [104.5, 126.0], [116.0, 144.0], [119.0, 161.0], [130.0, 172.0]],
        taper: [0.85, 0.35],
        stroke: PAL.white,
        strokeWidth: 1.6,
        opacity: 0.94,
        material: 'gold',
        carve: 0.42,
        inkRole: 'detail'
      });
      phoB.addPolyline({
        id: 'shen_core_left',
        z: 0.78,
        points: [[102.0, 114.5], [87.5, 115.0], [83.5, 130.0], [94.0, 140.5]],
        taper: [0.75, 0.30],
        stroke: PAL.goldCore,
        strokeWidth: 1.25,
        opacity: 0.88,
        material: 'gold',
        carve: 0.32,
        inkRole: 'detail'
      });
      phoB.addPolyline({
        id: 'shen_core_right',
        z: 0.82,
        points: [[118.0, 141.5], [135.5, 139.0], [144.0, 152.0], [135.0, 164.5]],
        taper: [0.75, 0.30],
        stroke: PAL.goldCore,
        strokeWidth: 1.25,
        opacity: 0.88,
        material: 'gold',
        carve: 0.32,
        inkRole: 'detail'
      });

      /* 放電の青い微火花 2 粒 */
      phoB.addPolygon({
        id: 'shen_spark_1',
        z: 0.88,
        points: circlePolygon(95.0, 126.5, 3.0, 16),
        fill: PAL.waterFoam,
        fill2: PAL.skyLight,
        stroke: PAL.skyDeep,
        strokeWidth: 0.9,
        material: 'gold',
        inflate: 0.40,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });
      phoB.addPolygon({
        id: 'shen_spark_2',
        z: 0.90,
        points: circlePolygon(131.0, 152.5, 3.0, 16),
        fill: PAL.waterFoam,
        fill2: PAL.skyLight,
        stroke: PAL.skyDeep,
        strokeWidth: 0.9,
        material: 'gold',
        inflate: 0.40,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });

      return [
        { role: 'semantic', part: '雨', scene: semB.shapes },
        { role: 'phonetic', part: '申', scene: phoB.shapes }
      ];
    }
  });

  /* --------------------------------------------------------------------------
   * 4. 岩（会意・単一シーン: 上段の明瞭な 3 峰「山」＋下段の斜め断崖「厂」と角張った大岩「石」）
   * Stage 1 BBox: [38.1, 14.0, 162.0, 186.0]
   * -------------------------------------------------------------------------- */
  P.registerChar('岩', {
    meta: {
      grade: 2,
      group: 'nature',
      kind: 'compound',
      stage1Label: '部品古文字',
      officialMemo: '3 峰の「山」の下に、切り立った崖と角張った大岩「石」を合わせた字'
    },
    build: function (opts) {
      var seed = (opts && opts.seed) || 2004;
      var b = createBuilder('iwa_');

      /* 1) 上段（y≈15..83）：中央峰が高く左右峰がくっきり並ぶ 3 峰の「山」 */
      /* 左峰 */
      b.addPolygon({
        id: 'yama_peak_l',
        z: 0.14,
        points: sampleClosedSpline([
          [44.0, 81.0],
          [56.0, 44.0],
          [66.0, 27.0],
          [76.0, 46.0],
          [86.0, 81.0]
        ], 4),
        fill: PAL.mountainMid,
        fill2: PAL.mountainDark,
        stroke: PAL.ink,
        strokeWidth: 2.15,
        material: 'wood',
        inflate: 0.56,
        maxRadius: 13,
        textureAngle: 1.45,
        inkRole: 'main'
      });
      /* 右峰 */
      b.addPolygon({
        id: 'yama_peak_r',
        z: 0.16,
        points: sampleClosedSpline([
          [114.0, 81.0],
          [124.0, 46.0],
          [134.0, 27.0],
          [144.0, 44.0],
          [156.0, 81.0]
        ], 4),
        fill: PAL.mountainMid,
        fill2: PAL.mountainDark,
        stroke: PAL.ink,
        strokeWidth: 2.15,
        material: 'wood',
        inflate: 0.56,
        maxRadius: 13,
        textureAngle: 1.65,
        inkRole: 'main'
      });
      /* 中央の最高峰 */
      b.addPolygon({
        id: 'yama_peak_c',
        z: 0.24,
        points: sampleClosedSpline([
          [72.0, 81.5],
          [86.0, 38.0],
          [100.0, 15.5],
          [114.0, 38.0],
          [128.0, 81.5]
        ], 4),
        fill: PAL.mountainLight,
        fill2: PAL.mountainMid,
        stroke: PAL.ink,
        strokeWidth: 2.35,
        material: 'wood',
        inflate: 0.64,
        maxRadius: 15,
        textureAngle: 1.57,
        inkRole: 'main'
      });
      /* 山麓を繋ぐ横底帯（古文字「山」の底横線） */
      var yamaBase = ribbonFromSpine([
        [44.0, 78.5, 4.4],
        [100.0, 79.5, 5.0],
        [156.0, 78.5, 4.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'yama_base_bar',
        z: 0.30,
        points: yamaBase.points,
        spine: yamaBase.spine,
        fill: PAL.mountainDark,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'wood',
        inflate: 0.42,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'main'
      });
      /* 中央峰の稜線ハイライト */
      b.addPolyline({
        id: 'yama_ridge_c',
        z: 0.36,
        points: [[100.0, 19.0], [97.0, 48.0], [95.0, 74.0]],
        taper: [0.65, 0.30],
        stroke: PAL.paper,
        strokeWidth: 1.25,
        opacity: 0.66,
        material: 'wood',
        carve: 0.25,
        inkRole: 'detail'
      });

      /* 2) 下段（y≈88..185）：上部横岩棚から左端へ長く斜めに垂れ下がる崖「厂」 */
      var cliffOne = ribbonFromSpine([
        [156.0, 96.0, 6.8],
        [108.0, 93.0, 7.6],
        [62.0, 95.0, 8.2],
        [52.0, 128.0, 8.0],
        [45.0, 158.0, 7.2],
        [40.0, 183.0, 5.4]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 3.5 });
      b.addPolygon({
        id: 'stone_cliff_arc',
        z: 0.50,
        points: cliffOne.points,
        spine: cliffOne.spine,
        fill: PAL.stoneMid,
        fill2: PAL.stoneDark,
        stroke: PAL.ink,
        strokeWidth: 2.35,
        material: 'wood',
        inflate: 0.58,
        maxRadius: 12,
        textureAngle: 0.35,
        inkRole: 'main'
      });

      /* 3) 崖の右下懐に収まる角張った大岩「石」（古文字「石」の角張り岩塊） */
      var angularBoulder = sampleClosedSpline([
        [80.0, 124.0],
        [118.0, 118.0],
        [154.0, 126.0],
        [158.0, 156.0],
        [146.0, 182.0],
        [92.0, 184.0],
        [74.0, 166.0],
        [74.0, 138.0]
      ], 3);
      b.addPolygon({
        id: 'boulder_main',
        z: 0.64,
        points: angularBoulder,
        fill: PAL.stoneLight,
        fill2: PAL.stoneMid,
        stroke: PAL.ink,
        strokeWidth: 2.4,
        material: 'wood',
        inflate: 0.64,
        maxRadius: 16,
        textureAngle: 0.15,
        inkRole: 'main'
      });

      /* 角張った大岩の割り面・陰影面と苔 */
      b.addPolygon({
        id: 'boulder_facet_shade',
        z: 0.72,
        points: sampleClosedSpline([
          [116.0, 126.0], [152.0, 130.0], [154.0, 158.0],
          [142.0, 179.0], [104.0, 180.0], [112.0, 150.0]
        ], 3),
        fill: PAL.stoneDark,
        fill2: PAL.mountainDark,
        opacity: 0.54,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.28,
        maxRadius: 12,
        textureAngle: 0.5,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'boulder_moss',
        z: 0.78,
        points: organicBlob({ cx: 102.0, cy: 121.0, rx: 16.0, ry: 5.8, rotDeg: -6, points: 20, seed: seed + 11 }),
        fill: PAL.leafDeep,
        fill2: PAL.leafMid2,
        opacity: 0.86,
        stroke: PAL.inkSoft,
        strokeWidth: 1.1,
        material: 'foliage',
        inflate: 0.34,
        maxRadius: 6,
        textureAngle: -0.1,
        inkRole: 'detail'
      });

      /* 崖と角岩の亀裂・稜線ハイライト */
      b.addPolyline({
        id: 'cliff_hi',
        z: 0.84,
        points: sampleOpenSpline([[66.0, 92.0], [108.0, 90.0], [150.0, 93.0]], 4),
        taper: [0.6, 0.4],
        stroke: PAL.paper,
        strokeWidth: 1.35,
        opacity: 0.74,
        material: 'wood',
        carve: 0.28,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'boulder_crack_1',
        z: 0.88,
        points: [[82.0, 144.0], [110.0, 146.0], [128.0, 174.0]],
        taper: [0.85, 0.25],
        stroke: PAL.stoneDark,
        strokeWidth: 1.45,
        opacity: 0.82,
        material: 'wood',
        carve: -0.40,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'boulder_edge_hi',
        z: 0.92,
        points: [[80.0, 132.0], [114.0, 124.0], [146.0, 128.0]],
        taper: [0.6, 0.35],
        stroke: PAL.paper,
        strokeWidth: 1.3,
        opacity: 0.78,
        material: 'wood',
        carve: 0.28,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* --------------------------------------------------------------------------
   * 5. 原（会意・単一シーン: 切り立った岩崖「厂」＋内側から湧き出る「泉」）
   * Stage 1 BBox: [42.9, 26.9, 159.0, 176.5]
   * -------------------------------------------------------------------------- */
  P.registerChar('原', {
    meta: {
      grade: 2,
      group: 'nature',
      kind: 'compound',
      stage1Label: '金文',
      officialMemo: '切り立った岩崖（厂）の下から、澄んだ泉の水が湧き出る姿'
    },
    build: function (opts) {
      var seed = (opts && opts.seed) || 2005;
      var b = createBuilder('hara_');

      /* 1) 岩崖の奥の清涼グロー（glow） */
      b.addPolygon({
        id: 'spring_glow',
        z: 0.04,
        points: ellipsePolygon(108.0, 120.0, 52.0, 58.0, 0, 26),
        fill: PAL.waterLight,
        fill2: PAL.skyLight,
        opacity: 0.22,
        stroke: null,
        strokeWidth: 0,
        material: 'cloth',
        inflate: 0.14,
        maxRadius: 18,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 2) 左上〜上を覆う切り立った岩崖「厂」 */
      var cliffBody = sampleClosedSpline([
        [44.0, 175.0],
        [44.5, 96.0],
        [48.0, 34.0],
        [104.0, 27.5],
        [158.0, 32.0],
        [155.0, 54.0],
        [98.0, 54.0],
        [72.0, 62.0],
        [66.0, 114.0],
        [60.0, 174.0]
      ], 5);
      b.addPolygon({
        id: 'cliff_gan',
        z: 0.20,
        points: cliffBody,
        fill: PAL.stoneMid,
        fill2: PAL.stoneDark,
        stroke: PAL.ink,
        strokeWidth: 2.4,
        material: 'wood',
        inflate: 0.62,
        maxRadius: 16,
        textureAngle: 0.2,
        inkRole: 'main'
      });

      /* 崖上の苔むした岩縁 */
      b.addPolygon({
        id: 'cliff_moss',
        z: 0.30,
        points: organicBlob({ cx: 102.0, cy: 33.0, rx: 38.0, ry: 7.5, points: 24, seed: seed + 3 }),
        fill: PAL.leafDeep,
        fill2: PAL.mountainMid,
        opacity: 0.86,
        stroke: PAL.inkSoft,
        strokeWidth: 1.15,
        material: 'foliage',
        inflate: 0.34,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 3) 岩崖の内側下から湧き出す澄んだ泉「泉」 */
      /* 湧き水口（石の泉口・白く泡立つ水源） */
      b.addPolygon({
        id: 'spring_well_rim',
        z: 0.40,
        points: ellipsePolygon(114.0, 86.0, 28.0, 20.0, 0, 28),
        fill: PAL.stoneLight,
        fill2: PAL.stoneMid,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'wood',
        inflate: 0.56,
        maxRadius: 12,
        textureAngle: 0,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'spring_eye',
        z: 0.48,
        points: ellipsePolygon(114.0, 86.0, 19.0, 13.0, 0, 24),
        fill: PAL.waterFoam,
        fill2: PAL.waterLight,
        stroke: PAL.waterDeep,
        strokeWidth: 1.5,
        material: 'cloth',
        inflate: 0.44,
        maxRadius: 9,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 泉口から下方へ三筋に分かれて流れ落ちる清流 */
      var streams = [
        { id: 'stream_c', pts: [[114.0, 96.0, 6.4], [113.0, 134.0, 7.2], [114.0, 173.0, 5.2]], fill: PAL.waterMid, fill2: PAL.waterDeep },
        { id: 'stream_l', pts: [[102.0, 98.0, 4.6], [88.0, 132.0, 5.0], [78.0, 168.0, 3.6]], fill: PAL.waterLight, fill2: PAL.waterMid },
        { id: 'stream_r', pts: [[126.0, 98.0, 4.6], [140.0, 132.0, 5.0], [150.0, 168.0, 3.6]], fill: PAL.waterLight, fill2: PAL.waterMid }
      ];
      for (var si = 0; si < streams.length; si++) {
        var st = streams[si];
        var sRib = ribbonFromSpine(st.pts, { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
        b.addPolygon({
          id: st.id,
          z: 0.56 + si * 0.04,
          points: sRib.points,
          spine: sRib.spine,
          fill: st.fill,
          fill2: st.fill2,
          stroke: PAL.ink,
          strokeWidth: 1.85,
          material: 'cloth',
          inflate: 0.50,
          maxRadius: 9,
          textureAngle: 1.57,
          inkRole: 'main'
        });
      }

      /* 湧き水口と清流の光沢しぶきライン・水滴粒 */
      b.addPolygon({
        id: 'spring_splash_l',
        z: 0.72,
        points: teardropPolygon({ cx: 92.0, cy: 112.0, rx: 3.2, ry: 5.8, rotDeg: -16, points: 18 }),
        fill: PAL.waterFoam,
        fill2: PAL.waterLight,
        stroke: PAL.inkSoft,
        strokeWidth: 1.0,
        material: 'cloth',
        inflate: 0.44,
        maxRadius: 4,
        textureAngle: -0.25,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'spring_splash_r',
        z: 0.74,
        points: teardropPolygon({ cx: 136.0, cy: 114.0, rx: 3.2, ry: 5.8, rotDeg: 16, points: 18 }),
        fill: PAL.waterFoam,
        fill2: PAL.waterLight,
        stroke: PAL.inkSoft,
        strokeWidth: 1.0,
        material: 'cloth',
        inflate: 0.44,
        maxRadius: 4,
        textureAngle: 0.25,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'spring_sheen_c',
        z: 0.78,
        points: sampleOpenSpline([[114.0, 102.0], [112.0, 134.0], [114.0, 164.0]], 4),
        taper: [0.85, 0.30],
        stroke: PAL.waterFoam,
        strokeWidth: 1.5,
        opacity: 0.88,
        material: 'cloth',
        carve: 0.30,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'spring_sheen_l',
        z: 0.80,
        points: sampleOpenSpline([[100.0, 104.0], [88.0, 132.0], [80.0, 160.0]], 4),
        taper: [0.75, 0.28],
        stroke: PAL.waterFoam,
        strokeWidth: 1.2,
        opacity: 0.78,
        material: 'cloth',
        carve: 0.25,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'cliff_crack_1',
        z: 0.84,
        points: [[50.0, 74.0], [60.0, 82.0], [54.0, 98.0]],
        taper: [0.8, 0.3],
        stroke: PAL.stoneDark,
        strokeWidth: 1.3,
        opacity: 0.78,
        material: 'wood',
        carve: -0.38,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'cliff_crack_2',
        z: 0.86,
        points: [[49.0, 126.0], [58.0, 132.0], [52.0, 148.0]],
        taper: [0.8, 0.3],
        stroke: PAL.stoneDark,
        strokeWidth: 1.25,
        opacity: 0.75,
        material: 'wood',
        carve: -0.35,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'cliff_hi',
        z: 0.88,
        points: sampleOpenSpline([[54.0, 42.0], [102.0, 38.0], [148.0, 42.0]], 4),
        taper: [0.6, 0.4],
        stroke: PAL.stoneLight,
        strokeWidth: 1.3,
        opacity: 0.72,
        material: 'wood',
        carve: 0.25,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* --------------------------------------------------------------------------
   * 6. 谷（象形・単一シーン: 山あいの八字状2段水筋＋下の谷口と湧き水）
   * Stage 1 BBox: [65.8, 53.7, 162.1, 171.9] (center ≈ 114.0, 112.8)
   * -------------------------------------------------------------------------- */
  P.registerChar('谷', {
    meta: {
      grade: 2,
      group: 'nature',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '山あいから湧き出る水筋と、ぽっかり開いた谷口の形'
    },
    build: function () {
      var b = createBuilder('tani_');

      /* 1) 谷あいの涼やかな霧グロー（glow） */
      b.addPolygon({
        id: 'valley_mist',
        z: 0.04,
        points: ellipsePolygon(114.0, 114.0, 50.0, 60.0, 0, 26),
        fill: PAL.waterLight,
        fill2: PAL.mountainLight,
        opacity: 0.20,
        stroke: null,
        strokeWidth: 0,
        material: 'cloth',
        inflate: 0.14,
        maxRadius: 18,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 2) 上段：左右へ開く山あいの斜面・水筋（八字状 1 段目） */
      var topL = ribbonFromSpine([
        [102.0, 57.0, 4.6],
        [87.0, 70.0, 5.2],
        [72.0, 82.0, 4.0]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'valley_upper_l',
        z: 0.22,
        points: topL.points,
        spine: topL.spine,
        fill: PAL.mountainMid,
        fill2: PAL.mountainDark,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'wood',
        inflate: 0.50,
        maxRadius: 8,
        textureAngle: -0.7,
        inkRole: 'main'
      });

      var topR = ribbonFromSpine([
        [126.0, 57.0, 4.6],
        [141.0, 70.0, 5.2],
        [156.0, 82.0, 4.0]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'valley_upper_r',
        z: 0.24,
        points: topR.points,
        spine: topR.spine,
        fill: PAL.mountainMid,
        fill2: PAL.mountainDark,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'wood',
        inflate: 0.50,
        maxRadius: 8,
        textureAngle: 0.7,
        inkRole: 'main'
      });

      /* 3) 中段：左右の山腹から流れ込む八字状の水筋（2 段目） */
      var midL = ribbonFromSpine([
        [106.0, 82.0, 5.2],
        [88.0, 100.0, 6.2],
        [70.0, 118.0, 4.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'valley_water_l',
        z: 0.36,
        points: midL.points,
        spine: midL.spine,
        fill: PAL.waterMid,
        fill2: PAL.waterDeep,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'cloth',
        inflate: 0.52,
        maxRadius: 9,
        textureAngle: -0.8,
        inkRole: 'main'
      });

      var midR = ribbonFromSpine([
        [122.0, 82.0, 5.2],
        [140.0, 100.0, 6.2],
        [158.0, 118.0, 4.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'valley_water_r',
        z: 0.38,
        points: midR.points,
        spine: midR.spine,
        fill: PAL.waterMid,
        fill2: PAL.waterDeep,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'cloth',
        inflate: 0.52,
        maxRadius: 9,
        textureAngle: 0.8,
        inkRole: 'main'
      });

      /* 中央の湧き水筋（谷口へ合流） */
      var centerFlow = ribbonFromSpine([
        [114.0, 64.0, 3.8],
        [114.0, 96.0, 4.8],
        [114.0, 128.0, 5.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'valley_center_flow',
        z: 0.44,
        points: centerFlow.points,
        spine: centerFlow.spine,
        fill: PAL.waterLight,
        fill2: PAL.waterMid,
        stroke: PAL.ink,
        strokeWidth: 1.75,
        material: 'cloth',
        inflate: 0.46,
        maxRadius: 8,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 4) 下部：ぽっかり開いた谷口（岩と緑に囲まれた丸みのある谷の出口） */
      var mouthOuter = sampleClosedSpline([
        [82.0, 124.0],
        [114.0, 118.0],
        [146.0, 124.0],
        [144.0, 162.0],
        [114.0, 171.0],
        [84.0, 162.0]
      ], 5);
      b.addPolygon({
        id: 'valley_mouth_rim',
        z: 0.56,
        points: mouthOuter,
        fill: PAL.stoneMid,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 2.3,
        material: 'wood',
        inflate: 0.60,
        maxRadius: 14,
        textureAngle: 0,
        inkRole: 'main'
      });

      var mouthPool = sampleClosedSpline([
        [92.0, 132.0],
        [114.0, 128.0],
        [136.0, 132.0],
        [134.0, 155.0],
        [114.0, 161.0],
        [94.0, 155.0]
      ], 4);
      b.addPolygon({
        id: 'valley_pool',
        z: 0.66,
        points: mouthPool,
        fill: PAL.waterLight,
        fill2: PAL.waterDeep,
        stroke: PAL.inkSoft,
        strokeWidth: 1.4,
        material: 'cloth',
        inflate: 0.34,
        maxRadius: 10,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 谷口脇の苔・草の添え塊と水面の波紋・流れの光沢ライン */
      b.addPolygon({
        id: 'valley_moss_l',
        z: 0.70,
        points: organicBlob({ cx: 88.0, cy: 126.0, rx: 10.0, ry: 5.0, rotDeg: -14, points: 18, seed: 2061 }),
        fill: PAL.leafDeep,
        fill2: PAL.leafMid2,
        opacity: 0.86,
        stroke: PAL.inkSoft,
        strokeWidth: 1.0,
        material: 'foliage',
        inflate: 0.32,
        maxRadius: 5,
        textureAngle: -0.2,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'valley_moss_r',
        z: 0.72,
        points: organicBlob({ cx: 140.0, cy: 126.0, rx: 10.0, ry: 5.0, rotDeg: 14, points: 18, seed: 2067 }),
        fill: PAL.leafDeep,
        fill2: PAL.leafMid2,
        opacity: 0.86,
        stroke: PAL.inkSoft,
        strokeWidth: 1.0,
        material: 'foliage',
        inflate: 0.32,
        maxRadius: 5,
        textureAngle: 0.2,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'valley_ripple_1',
        z: 0.78,
        points: sampleOpenSpline([[98.0, 142.0], [114.0, 145.0], [130.0, 142.0]], 3),
        taper: [0.55, 0.55],
        stroke: PAL.waterFoam,
        strokeWidth: 1.35,
        opacity: 0.86,
        material: 'cloth',
        carve: 0.28,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'valley_ripple_2',
        z: 0.84,
        points: sampleOpenSpline([[102.0, 152.0], [114.0, 154.0], [126.0, 152.0]], 3),
        taper: [0.5, 0.5],
        stroke: PAL.waterFoam,
        strokeWidth: 1.2,
        opacity: 0.80,
        material: 'cloth',
        carve: 0.25,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'valley_flow_hi_l',
        z: 0.88,
        points: sampleOpenSpline([[103.0, 86.0], [88.0, 100.0], [74.0, 114.0]], 3),
        taper: [0.75, 0.3],
        stroke: PAL.waterFoam,
        strokeWidth: 1.2,
        opacity: 0.80,
        material: 'cloth',
        carve: 0.28,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'valley_flow_hi_r',
        z: 0.90,
        points: sampleOpenSpline([[125.0, 86.0], [140.0, 100.0], [154.0, 114.0]], 3),
        taper: [0.75, 0.3],
        stroke: PAL.waterFoam,
        strokeWidth: 1.2,
        opacity: 0.80,
        material: 'cloth',
        carve: 0.28,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* --------------------------------------------------------------------------
   * 7. 池（形声・赤青2部品: 意符「氵」＋音符「也（古代水差し器・匜）」）
   * Stage 1 BBox: [35.6, 18.8, 169.4, 181.1]
   *   semantic: [35.6, 27.2, 82.9, 181.1], phonetic: [84.0, 18.8, 169.4, 180.9]
   * -------------------------------------------------------------------------- */
  P.registerChar('池', {
    meta: {
      grade: 2,
      group: 'nature',
      kind: 'phono-semantic',
      stage1Label: '大篆',
      officialMemo: '水を表す「氵」と、音を表す古代の曲線器「也」を合わせた字'
    },
    phonoParts: function (opts) {
      var seed = (opts && opts.seed) || 2007;
      /* 意符：氵（大篆左半分の上から下まで縦に長くうねり流れる 3 本の川筋・水流リボン） */
      var semB = createBuilder('ike_sem_');
      addFittedLocal(semB, 'ike_riv_', [36.0, 27.5, 82.5, 180.5], function (tb) {
        drawThreeStreamRivers(tb, { sea: false });
      }, { keepAspect: false, maxStretch: 1.85, zRange: [0.10, 0.88] });

      /* 音符：也（大篆右半分の大きく開いた注ぎ口アーチ＋縦軸＋下から右へ優雅に反り返る曲線器／蛇状シルエット） */
      var phoB = createBuilder('ike_pho_');
      addFittedLocal(phoB, 'ike_yi_', [84.5, 19.5, 169.0, 180.5], function (tb) {
        drawVesselYi(tb, { seed: seed, variant: 'bigseal' });
      }, { keepAspect: false, maxStretch: 1.75, zRange: [0.10, 0.88] });

      return [
        { role: 'semantic', part: '氵', scene: semB.shapes },
        { role: 'phonetic', part: '也', scene: phoB.shapes }
      ];
    }
  });

  /* --------------------------------------------------------------------------
   * 8. 地（形声・赤青2部品: 意符「土」＋音符「也（古代水差し器・匜）」）
   * Stage 1 BBox: [44.0, 24.4, 156.0, 175.6]
   *   semantic: [44.0, 24.4, 89.8, 112.5], phonetic: [82.1, 29.9, 156.0, 175.6]
   * -------------------------------------------------------------------------- */
  P.registerChar('地', {
    meta: {
      grade: 2,
      group: 'nature',
      kind: 'phono-semantic',
      stage1Label: '小篆',
      officialMemo: '土を表す「土」と、音を表す水差し器（匜）「也」を合わせた字'
    },
    phonoParts: function (opts) {
      var seed = (opts && opts.seed) || 2008;
      var semB = createBuilder('chi_sem_');
      R.earthMoundClassicRig(semB, {
        box: [44.0, 25.0, 89.5, 112.0],
        keepAspect: false,
        maxStretch: 1.75,
        zRange: [0.10, 0.88]
      });

      var phoB = createBuilder('chi_pho_');
      addFittedLocal(phoB, 'chi_yi_', [83.0, 30.5, 156.0, 175.0], function (tb) {
        drawVesselYiClassic(tb, seed + 13);
      }, { keepAspect: false, maxStretch: 1.75 });

      return [
        { role: 'semantic', part: '土', scene: semB.shapes },
        { role: 'phonetic', part: '也', scene: phoB.shapes }
      ];
    }
  });

  /* --------------------------------------------------------------------------
   * 9. 星（単一シーン: 甲骨文「曐」— 中央に立つ若草「生」＋その周囲〜地面近くに輝く 5 つの五芒星）
   * Stage 1 BBox: [56.7, 25.4, 156.6, 172.3]
   *   若草「生」実測: [57.9, 25.4, 121.2, 128.8]
   *   5 星粒実測中心: (73.5,103.0), (127.7,103.9), (69.0,139.2), (109.3,159.6), (145.8,130.5)
   * ※ 形声字だが Stage 1 が単色墨のため単一 build 登録
   * -------------------------------------------------------------------------- */
  P.registerChar('星', {
    meta: {
      grade: 2,
      group: 'nature',
      kind: 'phono-semantic',
      stage1Label: '甲骨文',
      officialMemo: '中央に伸びる若草「生」の周囲から地面のあたりにかけて 5 つの星がきらめく甲骨文の姿'
    },
    build: function () {
      var b = createBuilder('hoshi_');

      /* 1) 中央やや上（x≈58..121, y≈25..128）に立つ若草「生」（甲骨文 sub[6] の骨格を忠実再現） */
      /* 地面の横棒（土台） */
      var groundBar = ribbonFromSpine([
        [81.5, 125.0, 3.8],
        [98.0, 123.5, 4.4],
        [115.5, 124.8, 3.8]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'sheng_ground_bar',
        z: 0.14,
        points: groundBar.points,
        spine: groundBar.spine,
        fill: PAL.earthMid,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 1.85,
        material: 'wood',
        inflate: 0.44,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 根元の小さな土盛り */
      b.addPolygon({
        id: 'sheng_mound',
        z: 0.18,
        points: organicBlob({
          cx: 97.5, cy: 121.0, rx: 14.5, ry: 5.8, flatBottom: 0.48, points: 22, seed: 2009,
          harmonics: [{ freq: 3, amp: 0.05, phase: 0.4 }]
        }),
        fill: PAL.earthLight,
        fill2: PAL.earthMid,
        stroke: PAL.ink,
        strokeWidth: 1.4,
        material: 'wood',
        inflate: 0.42,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 地面から上端へすらりと伸びる主茎（甲骨文に合わせてわずかに左傾き） */
      var stem = ribbonFromSpine([
        [97.5, 123.5, 4.5],
        [94.0, 82.0, 3.9],
        [88.5, 31.0, 2.5]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 3.5 });
      b.addPolygon({
        id: 'sheng_stem',
        z: 0.24,
        points: stem.points,
        spine: stem.spine,
        fill: PAL.leafDeep,
        fill2: PAL.leafDeep2,
        stroke: PAL.ink,
        strokeWidth: 1.95,
        material: 'foliage',
        inflate: 0.50,
        maxRadius: 7,
        textureAngle: 1.65,
        inkRole: 'main'
      });

      /* 左右に V 字に開く若葉と頂芽（甲骨文の枝分かれ位置・角度に整合） */
      var sproutLeaves = [
        { id: 'leaf_l', x: 94.0, y: 85.5, len: 39.0, width: 14.5, angleDeg: -146, bend: -3.0, fresh: false },
        { id: 'leaf_r', x: 94.5, y: 81.5, len: 36.5, width: 14.5, angleDeg: -42, bend: 3.0, fresh: false },
        { id: 'leaf_top', x: 90.0, y: 58.0, len: 33.5, width: 11.5, angleDeg: -96, bend: 1.2, fresh: true }
      ];
      for (var li = 0; li < sproutLeaves.length; li++) {
        var lf = sproutLeaves[li];
        b.addPolygon({
          id: lf.id,
          z: 0.29 + li * 0.025,
          points: leafPolygon(lf),
          fill: lf.fresh ? PAL.leafFresh : PAL.leafMid,
          fill2: lf.fresh ? PAL.leafMid : PAL.leafDeep,
          stroke: PAL.ink,
          strokeWidth: 1.75,
          material: 'foliage',
          inflate: 0.48,
          maxRadius: 8,
          textureAngle: (lf.angleDeg * Math.PI) / 180,
          inkRole: 'main'
        });
      }

      /* 葉脈ディテール */
      b.addPolyline({
        id: 'sheng_vein_l',
        z: 0.38,
        points: [[93.0, 84.5], [68.5, 69.0]],
        taper: [0.8, 0.25],
        stroke: PAL.leafVein,
        strokeWidth: 1.05,
        opacity: 0.74,
        material: 'foliage',
        carve: -0.28,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'sheng_vein_r',
        z: 0.40,
        points: [[95.5, 80.5], [116.5, 61.5]],
        taper: [0.8, 0.25],
        stroke: PAL.leafVein,
        strokeWidth: 1.05,
        opacity: 0.74,
        material: 'foliage',
        carve: -0.28,
        inkRole: 'detail'
      });

      /* 2) 甲骨文実測の 5 箇所（中段左上・中段右上・左下地面近く・下中央地面下・右下外側地面近く）に
       *    一目で「きらめく星」とわかる端正な五芒星＋小さな夜空藍色円暈＋白金コアを配置 */
      var starNodes = [
        { id: 'ml', cx: 73.5, cy: 103.0, r: 12.8, rot: -92 },
        { id: 'mr', cx: 128.0, cy: 103.5, r: 13.4, rot: -86 },
        { id: 'll', cx: 69.2, cy: 139.2, r: 12.6, rot: -94 },
        { id: 'bc', cx: 109.5, cy: 159.0, r: 13.8, rot: -90 },
        { id: 'lr', cx: 144.8, cy: 130.5, r: 12.4, rot: -84 }
      ];
      for (var si = 0; si < starNodes.length; si++) {
        var st = starNodes[si];
        /* 背面の小さな夜空藍色の円暈ハロー（全体背景ベタ塗りなし・各星粒のみ際立たせる） */
        b.addPolygon({
          id: 'star_' + st.id + '_halo',
          z: 0.46 + si * 0.01,
          points: circlePolygon(st.cx, st.cy, st.r * 1.16, 24),
          fill: PAL.clothDark,
          fill2: PAL.skyDeep,
          opacity: 0.46,
          stroke: null,
          strokeWidth: 0,
          material: 'cloth',
          inflate: 0.14,
          maxRadius: 9,
          textureAngle: 0,
          inkRole: 'glow'
        });
        /* 端正な五芒星シルエット */
        b.addPolygon({
          id: 'star_' + st.id + '_body',
          z: 0.56 + si * 0.06,
          points: fivePointStarPolygon(st.cx, st.cy, st.r, st.r * 0.45, st.rot),
          fill: PAL.gold,
          fill2: PAL.sunCoral,
          stroke: PAL.ink,
          strokeWidth: 1.55,
          material: 'gold',
          inflate: 0.58,
          maxRadius: 8,
          textureAngle: -0.4,
          inkRole: 'main'
        });
        /* 中心の明るい白金コア（同心の小五芒星で煌めきを強調） */
        b.addPolygon({
          id: 'star_' + st.id + '_core',
          z: 0.58 + si * 0.06,
          points: fivePointStarPolygon(st.cx, st.cy, st.r * 0.48, st.r * 0.22, st.rot),
          fill: PAL.white,
          fill2: PAL.goldCore,
          stroke: PAL.goldHi,
          strokeWidth: 0.65,
          material: 'gold',
          inflate: 0.36,
          maxRadius: 5,
          textureAngle: 0,
          inkRole: 'detail'
        });
      }

      return b.shapes;
    }
  });

  /* --------------------------------------------------------------------------
   * 10. 風（仮借・単一シーン: 左向きの伝説の神鳥「鳳」・立派な冠羽・翼・飾り尾羽）
   * Stage 1 BBox: [33.3, 24.4, 166.7, 175.6]
   * -------------------------------------------------------------------------- */
  P.registerChar('風', {
    meta: {
      grade: 2,
      group: 'nature',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '立派な冠羽と長い飾り尾羽をもつ伝説の神鳥「鳳」の姿'
    },
    build: function () {
      var b = createBuilder('kaze_');

      /* 1) 風をまとう淡い気流グロー（glow） */
      b.addPolygon({
        id: 'wind_aura',
        z: 0.03,
        points: ellipsePolygon(102.0, 100.0, 68.0, 74.0, -0.1, 30),
        fill: PAL.skyLight,
        fill2: PAL.goldHi,
        opacity: 0.18,
        stroke: null,
        strokeWidth: 0,
        material: 'feather',
        inflate: 0.14,
        maxRadius: 22,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 2) 下へ優雅に伸びる 3 本の長い飾り尾羽（鳳凰の流麗な尾） */
      var tails = [
        {
          id: 'tail_long_1',
          spine: [[108.0, 112.0, 6.2], [128.0, 138.0, 6.4], [148.0, 164.0, 4.6], [160.0, 173.0, 2.2]],
          c1: PAL.gold, c2: PAL.sunCoral
        },
        {
          id: 'tail_long_2',
          spine: [[100.0, 118.0, 5.8], [108.0, 146.0, 6.0], [116.0, 172.0, 3.0]],
          c1: PAL.pheasantBody, c2: PAL.pheasantHead2
        },
        {
          id: 'tail_long_3',
          spine: [[92.0, 116.0, 5.4], [80.0, 146.0, 5.2], [68.0, 173.0, 2.6]],
          c1: PAL.birdBlue, c2: PAL.birdWing2
        }
      ];
      for (var ti = 0; ti < tails.length; ti++) {
        var tl = tails[ti];
        var tRib = ribbonFromSpine(tl.spine, { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 3.0 });
        b.addPolygon({
          id: tl.id,
          z: 0.12 + ti * 0.03,
          points: tRib.points,
          spine: tRib.spine,
          fill: tl.c1,
          fill2: tl.c2,
          stroke: PAL.ink,
          strokeWidth: 2.0,
          material: 'feather',
          inflate: 0.52,
          maxRadius: 9,
          textureAngle: 1.35,
          inkRole: 'main'
        });
      }

      /* 飾り尾羽の孔雀眼状紋（先端の金彩装飾） */
      b.addPolygon({
        id: 'tail_eye_1',
        z: 0.23,
        points: ellipsePolygon(148.0, 164.0, 6.0, 4.5, 0.6, 18),
        fill: PAL.pheasantRed,
        fill2: PAL.gold,
        stroke: PAL.ink,
        strokeWidth: 1.25,
        material: 'feather',
        inflate: 0.36,
        maxRadius: 5,
        textureAngle: 0.6,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'tail_eye_2',
        z: 0.25,
        points: ellipsePolygon(112.0, 162.0, 5.5, 4.2, 1.3, 18),
        fill: PAL.gold,
        fill2: PAL.pheasantRed,
        stroke: PAL.ink,
        strokeWidth: 1.25,
        material: 'gold',
        inflate: 0.36,
        maxRadius: 5,
        textureAngle: 1.3,
        inkRole: 'detail'
      });

      /* 3) 堂々たる神鳥の脚 */
      var leg = ribbonFromSpine([
        [86.0, 114.0, 3.0],
        [84.0, 136.0, 2.5],
        [78.0, 152.0, 2.2]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'phoenix_leg',
        z: 0.28,
        points: leg.points,
        spine: leg.spine,
        fill: PAL.beak,
        fill2: PAL.beak2,
        stroke: PAL.ink,
        strokeWidth: 1.7,
        material: 'beak',
        inflate: 0.42,
        maxRadius: 6,
        textureAngle: 1.57,
        inkRole: 'main'
      });
      var claw = ribbonFromSpine([
        [62.0, 154.0, 1.8],
        [78.0, 152.0, 2.2],
        [94.0, 156.0, 1.6]
      ], { samplesPerSeg: 3, capStart: 'pointed', capEnd: 'pointed', tipStartLen: 2.0, tipEndLen: 2.0 });
      b.addPolygon({
        id: 'phoenix_claw',
        z: 0.30,
        points: claw.points,
        spine: claw.spine,
        fill: PAL.beak,
        fill2: PAL.beak2,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'beak',
        inflate: 0.36,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 4) 左上にそびえる豪華な冠羽（3 本の流麗な羽飾り） */
      var crests = [
        { id: 'crest_1', pts: [[68.0, 52.0, 3.2], [82.0, 32.0, 3.8], [108.0, 26.0, 2.4]], c1: PAL.gold, c2: PAL.sunCoral },
        { id: 'crest_2', pts: [[74.0, 54.0, 3.0], [96.0, 38.0, 3.4], [124.0, 36.0, 2.2]], c1: PAL.pheasantRed, c2: PAL.sunCoral2 },
        { id: 'crest_3', pts: [[78.0, 58.0, 2.6], [102.0, 48.0, 2.8], [128.0, 50.0, 1.8]], c1: PAL.birdBlue, c2: PAL.birdCrown }
      ];
      for (var ci = 0; ci < crests.length; ci++) {
        var cr = crests[ci];
        var cRib = ribbonFromSpine(cr.pts, { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 3.0 });
        b.addPolygon({
          id: cr.id,
          z: 0.34 + ci * 0.025,
          points: cRib.points,
          spine: cRib.spine,
          fill: cr.c1,
          fill2: cr.c2,
          stroke: PAL.ink,
          strokeWidth: 1.7,
          material: 'feather',
          inflate: 0.44,
          maxRadius: 6,
          textureAngle: -0.2,
          inkRole: 'main'
        });
      }

      /* 5) ふっくらした胸〜首〜胴体（左向き） */
      var bodyPts = sampleClosedSpline([
        [62.0, 62.0],
        [86.0, 62.0],
        [114.0, 76.0],
        [124.0, 106.0],
        [104.0, 124.0],
        [74.0, 118.0],
        [56.0, 96.0],
        [54.0, 76.0]
      ], 5);
      b.addPolygon({
        id: 'phoenix_body',
        z: 0.46,
        points: bodyPts,
        fill: PAL.sunCoral,
        fill2: PAL.pheasantRed2,
        stroke: PAL.ink,
        strokeWidth: 2.35,
        material: 'feather',
        inflate: 0.68,
        maxRadius: 17,
        textureAngle: 1.2,
        inkRole: 'main'
      });

      /* 胸の黄金羽毛 */
      b.addPolygon({
        id: 'phoenix_chest',
        z: 0.52,
        points: sampleClosedSpline([
          [60.0, 76.0], [74.0, 82.0], [78.0, 108.0], [66.0, 112.0], [56.0, 94.0]
        ], 4),
        fill: PAL.gold,
        fill2: PAL.gold2,
        opacity: 0.92,
        stroke: null,
        strokeWidth: 0,
        material: 'gold',
        inflate: 0.44,
        maxRadius: 9,
        textureAngle: 1.4,
        inkRole: 'detail'
      });

      /* 6) 気高い左向きの頭・くちばし・瞳 */
      var headPts = sampleClosedSpline([
        [58.0, 44.0],
        [76.0, 48.0],
        [80.0, 66.0],
        [66.0, 74.0],
        [50.0, 68.0],
        [48.0, 52.0]
      ], 4);
      b.addPolygon({
        id: 'phoenix_head',
        z: 0.60,
        points: headPts,
        fill: PAL.pheasantRed,
        fill2: PAL.sunCoral2,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'feather',
        inflate: 0.62,
        maxRadius: 11,
        textureAngle: 0.3,
        inkRole: 'main'
      });

      var beakPts = sampleClosedSpline([
        [34.5, 59.5], [46.0, 53.5], [53.0, 56.0], [52.0, 64.0], [42.0, 63.0]
      ], 4);
      b.addPolygon({
        id: 'phoenix_beak',
        z: 0.66,
        points: beakPts,
        fill: PAL.beak,
        fill2: PAL.beak2,
        stroke: PAL.ink,
        strokeWidth: 1.85,
        material: 'beak',
        inflate: 0.48,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'main'
      });

      b.addPolygon({
        id: 'phoenix_eye',
        z: 0.72,
        points: circlePolygon(60.0, 56.5, 3.6, 18),
        fill: PAL.goldCore,
        fill2: PAL.white,
        stroke: PAL.ink,
        strokeWidth: 1.35,
        material: 'gold',
        inflate: 0.34,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'phoenix_pupil',
        z: 0.75,
        points: circlePolygon(59.4, 56.4, 1.8, 16),
        fill: PAL.hair2,
        fill2: PAL.ink,
        stroke: null,
        strokeWidth: 0,
        material: 'hair',
        inflate: 0.30,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 7) 右へ大きく羽ばたく豪華な多層翼 */
      var wingOuter = sampleClosedSpline([
        [86.0, 74.0],
        [124.0, 58.0],
        [165.0, 66.0],
        [156.0, 96.0],
        [136.0, 118.0],
        [102.0, 112.0],
        [84.0, 94.0]
      ], 5);
      b.addPolygon({
        id: 'phoenix_wing_outer',
        z: 0.78,
        points: wingOuter,
        fill: PAL.birdCrown,
        fill2: PAL.birdWing2,
        stroke: PAL.ink,
        strokeWidth: 2.3,
        material: 'feather',
        inflate: 0.62,
        maxRadius: 15,
        textureAngle: -0.25,
        inkRole: 'main'
      });

      var wingMid = sampleClosedSpline([
        [88.0, 78.0],
        [118.0, 68.0],
        [146.0, 76.0],
        [132.0, 102.0],
        [98.0, 100.0]
      ], 4);
      b.addPolygon({
        id: 'phoenix_wing_mid',
        z: 0.84,
        points: wingMid,
        fill: PAL.gold,
        fill2: PAL.sunCoral,
        stroke: PAL.ink,
        strokeWidth: 1.75,
        material: 'gold',
        inflate: 0.50,
        maxRadius: 11,
        textureAngle: -0.2,
        inkRole: 'detail'
      });

      /* 風を切る翼の羽筋ポリライン */
      b.addPolyline({
        id: 'wing_barb_1',
        z: 0.90,
        points: sampleOpenSpline([[96.0, 82.0], [126.0, 76.0], [156.0, 74.0]], 4),
        taper: [0.85, 0.25],
        stroke: PAL.goldCore,
        strokeWidth: 1.35,
        opacity: 0.82,
        material: 'feather',
        carve: 0.30,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'wing_barb_2',
        z: 0.93,
        points: sampleOpenSpline([[96.0, 94.0], [124.0, 92.0], [148.0, 94.0]], 4),
        taper: [0.85, 0.25],
        stroke: PAL.birdHi,
        strokeWidth: 1.25,
        opacity: 0.78,
        material: 'feather',
        carve: 0.25,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* --------------------------------------------------------------------------
   * 11. 光（会意・単一シーン: 頭上で燃える炎「火」＋左向きにひざまずく人「儿」）
   * Stage 1 BBox: [68.0, 24.4, 132.1, 175.6] (スリム縦長)
   * -------------------------------------------------------------------------- */
  P.registerChar('光', {
    meta: {
      grade: 2,
      group: 'nature',
      kind: 'compound',
      stage1Label: '甲骨文',
      officialMemo: 'ひざまずく人の頭上で、たいまつの火が明るく燃え上がる姿'
    },
    build: function () {
      var b = createBuilder('hikari_');

      /* 1) 上段：頭上で明るく燃え上がるたいまつの炎「火」 */
      addFittedLocal(b, 'hikari_flm_', [68.5, 24.5, 131.5, 92.0], function (tb) {
        drawTripleFlame(tb, 'f_');
      }, { keepAspect: false, maxStretch: 1.4, zRange: [0.08, 0.48] });

      /* たいまつの受け皿（頭上に掲げる火皿） */
      b.addPolygon({
        id: 'torch_bowl',
        z: 0.52,
        points: roundedRectPolygon(83.0, 86.0, 34.0, 9.0, 4.0, 22),
        fill: PAL.gold,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 1.8,
        material: 'gold',
        inflate: 0.44,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 2) 下段：左向きにひざまずく人「儿」（x≈69..131, y≈94..175） */
      /* 頭（横顔） */
      b.addPolygon({
        id: 'kneel_head',
        z: 0.58,
        points: ellipsePolygon(96.0, 108.0, 10.5, 11.5, -0.1, 22),
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'skin',
        inflate: 0.60,
        maxRadius: 9,
        textureAngle: 1.57,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'kneel_hair',
        z: 0.62,
        points: sampleClosedSpline([
          [92.0, 97.0], [105.0, 99.0], [107.0, 114.0], [99.0, 116.0], [96.0, 105.0]
        ], 4),
        fill: PAL.hair,
        fill2: PAL.hair2,
        stroke: PAL.ink,
        strokeWidth: 1.4,
        material: 'hair',
        inflate: 0.44,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* ひざまずく胴体と衣（左前に膝を折る） */
      var bodyPts = sampleClosedSpline([
        [88.0, 119.0],
        [108.0, 121.0],
        [116.0, 148.0],
        [128.0, 168.0],
        [102.0, 174.5],
        [72.0, 171.0],
        [78.0, 144.0]
      ], 5);
      b.addPolygon({
        id: 'kneel_robe',
        z: 0.68,
        points: bodyPts,
        fill: PAL.cloth,
        fill2: PAL.cloth2,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'cloth',
        inflate: 0.60,
        maxRadius: 13,
        textureAngle: 1.4,
        inkRole: 'main'
      });

      /* たいまつを支え上げる両腕 */
      var arm = ribbonFromSpine([
        [94.0, 126.0, 4.4],
        [81.0, 112.0, 4.0],
        [84.0, 94.0, 3.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'kneel_arm',
        z: 0.76,
        points: arm.points,
        spine: arm.spine,
        fill: PAL.clothLight,
        fill2: PAL.cloth,
        stroke: PAL.ink,
        strokeWidth: 1.75,
        material: 'cloth',
        inflate: 0.48,
        maxRadius: 7,
        textureAngle: 1.9,
        inkRole: 'main'
      });

      /* 金帯と衣のひだ線 */
      b.addPolyline({
        id: 'kneel_sash',
        z: 0.84,
        points: [[82.0, 148.0], [100.0, 151.0], [116.0, 148.0]],
        taper: [0.85, 0.85],
        stroke: PAL.gold,
        strokeWidth: 2.1,
        opacity: 0.92,
        material: 'gold',
        carve: 0.30,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'kneel_fold',
        z: 0.90,
        points: sampleOpenSpline([[96.0, 154.0], [92.0, 164.0], [116.0, 169.0]], 3),
        taper: [0.7, 0.35],
        stroke: PAL.clothDark,
        strokeWidth: 1.2,
        opacity: 0.74,
        material: 'cloth',
        carve: -0.32,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* --------------------------------------------------------------------------
   * 12. 春（会意・単一シーン: 甲骨文「春」— 左右両脇に枝を張って立つ 2 本の樹木（林／艸木）＋中央に縦に並ぶ太陽「日」と若芽「屯」）
   * Stage 1 BBox: [32.3, 24.4, 167.7, 175.6] (幅広)
   * -------------------------------------------------------------------------- */
  P.registerChar('春', {
    meta: {
      grade: 2,
      group: 'nature',
      kind: 'compound',
      stage1Label: '甲骨文',
      officialMemo: '左右に並ぶ木々（艸木）と、中央の太陽（日）のもとで勢いよく伸びる若芽（屯）を表す字'
    },
    build: function () {
      var b = createBuilder('haru_');

      /* 1) 春陽の淡い光暈（glow） */
      b.addPolygon({
        id: 'spring_glow',
        z: 0.03,
        points: ellipsePolygon(100.0, 68.0, 42.0, 38.0, 0, 26),
        fill: PAL.goldHi,
        fill2: PAL.flameGlow,
        opacity: 0.22,
        stroke: null,
        strokeWidth: 0,
        material: 'gold',
        inflate: 0.14,
        maxRadius: 18,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 2) 左右両脇（x≈34..72 と x≈128..166）に枝を張って立つ 2 本の樹木（甲骨文「春」の左右林骨格） */
      var treeSpecs = [
        { id: 'tree_l', tx: 52.0, dir: -1 },
        { id: 'tree_r', tx: 148.0, dir: 1 }
      ];
      for (var ti = 0; ti < treeSpecs.length; ti++) {
        var tr = treeSpecs[ti];
        var tx = tr.tx;
        /* まっすぐ縦に立つ幹（y≈27..173） */
        var trunk = ribbonFromSpine([
          [tx, 28.0, 2.8],
          [tx, 96.0, 4.4],
          [tx, 172.0, 4.8]
        ], { samplesPerSeg: 4, capStart: 'pointed', capEnd: 'round', tipStartLen: 3.0 });
        b.addPolygon({
          id: tr.id + '_trunk',
          z: 0.16 + ti * 0.02,
          points: trunk.points,
          spine: trunk.spine,
          fill: PAL.woodMid,
          fill2: PAL.woodDark,
          stroke: PAL.ink,
          strokeWidth: 2.0,
          material: 'wood',
          inflate: 0.54,
          maxRadius: 8,
          textureAngle: 1.57,
          inkRole: 'main'
        });

        /* 上へ斜めに開く左右の枝（甲骨文の木の枝） */
        var branchL = ribbonFromSpine([
          [tx, 86.0, 3.2],
          [tx - 11.0, 68.0, 2.8],
          [tx - 18.0, 48.0, 2.0]
        ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.5 });
        b.addPolygon({
          id: tr.id + '_branch_l',
          z: 0.22 + ti * 0.02,
          points: branchL.points,
          spine: branchL.spine,
          fill: PAL.woodLight,
          fill2: PAL.woodDark,
          stroke: PAL.ink,
          strokeWidth: 1.65,
          material: 'wood',
          inflate: 0.44,
          maxRadius: 6,
          textureAngle: -2.0,
          inkRole: 'main'
        });
        var branchR = ribbonFromSpine([
          [tx, 86.0, 3.2],
          [tx + 11.0, 68.0, 2.8],
          [tx + 18.0, 48.0, 2.0]
        ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.5 });
        b.addPolygon({
          id: tr.id + '_branch_r',
          z: 0.24 + ti * 0.02,
          points: branchR.points,
          spine: branchR.spine,
          fill: PAL.woodLight,
          fill2: PAL.woodDark,
          stroke: PAL.ink,
          strokeWidth: 1.65,
          material: 'wood',
          inflate: 0.44,
          maxRadius: 6,
          textureAngle: -1.1,
          inkRole: 'main'
        });

        /* 根元から左右斜め下へ張る木の根（甲骨文下部の根の広がり） */
        var rootL = ribbonFromSpine([
          [tx, 134.0, 3.2],
          [tx - 10.0, 150.0, 2.8],
          [tx - 17.5, 166.0, 2.0]
        ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.5 });
        b.addPolygon({
          id: tr.id + '_root_l',
          z: 0.26 + ti * 0.02,
          points: rootL.points,
          spine: rootL.spine,
          fill: PAL.woodMid,
          fill2: PAL.woodDark,
          stroke: PAL.ink,
          strokeWidth: 1.65,
          material: 'wood',
          inflate: 0.44,
          maxRadius: 6,
          textureAngle: 2.0,
          inkRole: 'main'
        });
        var rootR = ribbonFromSpine([
          [tx, 134.0, 3.2],
          [tx + 10.0, 150.0, 2.8],
          [tx + 17.5, 166.0, 2.0]
        ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.5 });
        b.addPolygon({
          id: tr.id + '_root_r',
          z: 0.28 + ti * 0.02,
          points: rootR.points,
          spine: rootR.spine,
          fill: PAL.woodMid,
          fill2: PAL.woodDark,
          stroke: PAL.ink,
          strokeWidth: 1.65,
          material: 'wood',
          inflate: 0.44,
          maxRadius: 6,
          textureAngle: 1.1,
          inkRole: 'main'
        });

        /* 枝先に芽吹く春の若葉 3 枚 */
        var tLeaves = [
          { x: tx - 14.0, y: 54.0, len: 22.0, width: 10.0, angleDeg: -130, bend: -2.0 },
          { x: tx + 14.0, y: 54.0, len: 22.0, width: 10.0, angleDeg: -50, bend: 2.0 },
          { x: tx, y: 42.0, len: 20.0, width: 9.5, angleDeg: -90, bend: tr.dir * 1.2 }
        ];
        for (var tl = 0; tl < tLeaves.length; tl++) {
          var tlf = tLeaves[tl];
          b.addPolygon({
            id: tr.id + '_leaf_' + tl,
            z: 0.36 + ti * 0.03 + tl * 0.01,
            points: leafPolygon(tlf),
            fill: tl === 2 ? PAL.leafFresh : PAL.leafMid,
            fill2: PAL.leafDeep,
            stroke: PAL.ink,
            strokeWidth: 1.45,
            material: 'foliage',
            inflate: 0.44,
            maxRadius: 7,
            textureAngle: (tlf.angleDeg * Math.PI) / 180,
            inkRole: 'main'
          });
        }
      }

      /* 3) 中央（x≈78..122）：縦に並ぶ太陽「日」（上〜中）と勢いよく芽吹く若芽「屯」（中〜下） */
      /* 中央上段の温かな丸い太陽「日」（古文字の丸輪郭＋中央核） */
      b.addPolygon({
        id: 'haru_sun_disc',
        z: 0.52,
        points: ellipsePolygon(100.0, 62.0, 17.5, 20.0, 0, 28),
        fill: PAL.gold,
        fill2: PAL.sunCoral,
        stroke: PAL.ink,
        strokeWidth: 2.15,
        material: 'gold',
        inflate: 0.66,
        maxRadius: 12,
        textureAngle: -0.35,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'haru_sun_mid',
        z: 0.58,
        points: ellipsePolygon(100.0, 62.0, 12.8, 14.5, 0, 24),
        fill: PAL.sunCoral,
        fill2: PAL.sunCoral2,
        stroke: PAL.goldHi,
        strokeWidth: 0.9,
        material: 'flame',
        inflate: 0.46,
        maxRadius: 8,
        textureAngle: 0.3,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'haru_sun_core',
        z: 0.64,
        points: ellipsePolygon(100.0, 62.0, 7.2, 4.4, 0, 18),
        fill: PAL.goldCore,
        fill2: PAL.goldHi,
        stroke: PAL.inkSoft,
        strokeWidth: 0.85,
        material: 'gold',
        inflate: 0.36,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 中央下段：土を押し上げて勢いよくうねり芽吹く若芽「屯」（y≈88..173） */
      var tunStem = ribbonFromSpine([
        [98.0, 173.0, 4.2],
        [96.0, 146.0, 4.8],
        [106.0, 120.0, 4.6],
        [98.0, 92.0, 3.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 3.5 });
      b.addPolygon({
        id: 'tun_sprout_stem',
        z: 0.70,
        points: tunStem.points,
        spine: tunStem.spine,
        fill: PAL.leafMid,
        fill2: PAL.leafDeep2,
        stroke: PAL.ink,
        strokeWidth: 1.95,
        material: 'foliage',
        inflate: 0.50,
        maxRadius: 7,
        textureAngle: 1.57,
        inkRole: 'main'
      });
      /* 若芽「屯」の土からほどける左右の力強い双葉 */
      b.addPolygon({
        id: 'tun_leaf_l',
        z: 0.76,
        points: leafPolygon({ x: 96.0, y: 124.0, len: 28.0, width: 12.5, angleDeg: -140, bend: -3.0 }),
        fill: PAL.leafFresh,
        fill2: PAL.leafMid,
        stroke: PAL.ink,
        strokeWidth: 1.65,
        material: 'foliage',
        inflate: 0.46,
        maxRadius: 7,
        textureAngle: -2.3,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'tun_leaf_r',
        z: 0.78,
        points: leafPolygon({ x: 104.0, y: 118.0, len: 28.0, width: 12.5, angleDeg: -42, bend: 3.0 }),
        fill: PAL.leafFresh,
        fill2: PAL.leafMid,
        stroke: PAL.ink,
        strokeWidth: 1.65,
        material: 'foliage',
        inflate: 0.46,
        maxRadius: 7,
        textureAngle: -0.7,
        inkRole: 'main'
      });
      /* 芽吹く足元の小さな土くれ・春の桜つぼみ */
      b.addPolygon({
        id: 'tun_soil_clod',
        z: 0.84,
        points: ellipsePolygon(98.0, 168.0, 14.5, 6.0, 0, 20),
        fill: PAL.earthLight,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 1.45,
        material: 'wood',
        inflate: 0.40,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'spring_blossom_l',
        z: 0.88,
        points: teardropPolygon({ cx: 52.0, cy: 29.0, rx: 4.4, ry: 6.8, rotDeg: -10, points: 18 }),
        fill: PAL.petalPink,
        fill2: PAL.petalPink2,
        stroke: PAL.ink,
        strokeWidth: 1.2,
        material: 'feather',
        inflate: 0.44,
        maxRadius: 4,
        textureAngle: -0.2,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'spring_blossom_r',
        z: 0.90,
        points: teardropPolygon({ cx: 148.0, cy: 29.0, rx: 4.4, ry: 6.8, rotDeg: 10, points: 18 }),
        fill: PAL.petalPink,
        fill2: PAL.petalPink2,
        stroke: PAL.ink,
        strokeWidth: 1.2,
        material: 'feather',
        inflate: 0.44,
        maxRadius: 4,
        textureAngle: 0.2,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* --------------------------------------------------------------------------
   * 13. 夏（象形・単一シーン: 小篆「夏（頁＋両手＋夊）」— 冠飾り付き大きな儀式頭・顔面＋左右に添えた両手＋力強く踏み出す足）
   * Stage 1 BBox: [65.1, 24.4, 135.0, 175.6] (スリム縦長・太陽なし)
   * -------------------------------------------------------------------------- */
  P.registerChar('夏', {
    meta: {
      grade: 2,
      group: 'nature',
      kind: 'pictograph',
      stage1Label: '小篆',
      officialMemo: '冠飾りをつけた大きな頭（頁）と両手（臼）・力強く踏み出す足（夊）をもつ堂々たる人の姿'
    },
    build: function () {
      var b = createBuilder('natsu_');

      /* 1) 足元の接地影（glow） */
      b.addPolygon({
        id: 'summer_shadow',
        z: 0.04,
        points: ellipsePolygon(100.0, 174.0, 30.0, 5.5, 0, 22),
        fill: PAL.earthShadow,
        fill2: PAL.woodDark,
        opacity: 0.22,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.12,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 2) 下段（y≈122..175）：力強く踏み出す足「夊」（前へ踏み込む左脚＋後ろへ蹴り出す右脚） */
      var stepLegBack = ribbonFromSpine([
        [105.0, 124.0, 5.6],
        [114.0, 148.0, 5.0],
        [120.0, 169.0, 4.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'step_leg_back',
        z: 0.18,
        points: stepLegBack.points,
        spine: stepLegBack.spine,
        fill: PAL.cloth2,
        fill2: PAL.clothDark,
        stroke: PAL.ink,
        strokeWidth: 2.05,
        material: 'cloth',
        inflate: 0.50,
        maxRadius: 8,
        textureAngle: 1.35,
        inkRole: 'main'
      });
      var stepFootBack = ribbonFromSpine([
        [118.0, 169.0, 4.2],
        [129.0, 173.5, 3.6]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'step_foot_back',
        z: 0.20,
        points: stepFootBack.points,
        spine: stepFootBack.spine,
        fill: PAL.earthDark,
        fill2: PAL.inkDeep,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'wood',
        inflate: 0.38,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });

      var stepLegFront = ribbonFromSpine([
        [93.0, 124.0, 5.8],
        [84.0, 144.0, 5.4],
        [78.0, 168.0, 4.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'step_leg_front',
        z: 0.24,
        points: stepLegFront.points,
        spine: stepLegFront.spine,
        fill: PAL.cloth,
        fill2: PAL.cloth2,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'cloth',
        inflate: 0.52,
        maxRadius: 8,
        textureAngle: 1.78,
        inkRole: 'main'
      });
      var stepFootFront = ribbonFromSpine([
        [80.0, 168.0, 4.4],
        [68.0, 173.5, 3.6]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'step_foot_front',
        z: 0.26,
        points: stepFootFront.points,
        spine: stepFootFront.spine,
        fill: PAL.earthDark,
        fill2: PAL.inkDeep,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'wood',
        inflate: 0.38,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 3) 中段（y≈82..126）：堂々たる礼服の胴体と左右に添えた両手「臼」 */
      var torso = sampleClosedSpline([
        [86.0, 82.0],
        [114.0, 82.0],
        [117.0, 116.0],
        [112.0, 128.0],
        [88.0, 128.0],
        [83.0, 116.0]
      ], 4);
      b.addPolygon({
        id: 'torso_robe',
        z: 0.34,
        points: torso,
        fill: PAL.cloth,
        fill2: PAL.cloth2,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'cloth',
        inflate: 0.62,
        maxRadius: 12,
        textureAngle: 1.57,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'waist_sash',
        z: 0.40,
        points: roundedRectPolygon(83.0, 108.0, 34.0, 8.5, 3.5, 22),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.55,
        material: 'gold',
        inflate: 0.44,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 左右に添えて構える両腕・両手（小篆「夏」中段の「臼」骨格：左右に張り出して内側へ添える両手） */
      var armL = ribbonFromSpine([
        [85.0, 88.0, 4.8],
        [68.0, 96.0, 4.6],
        [72.0, 112.0, 4.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'ritual_arm_l',
        z: 0.46,
        points: armL.points,
        spine: armL.spine,
        fill: PAL.clothWarm,
        fill2: PAL.clothWarm2,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'cloth',
        inflate: 0.50,
        maxRadius: 7,
        textureAngle: 1.9,
        inkRole: 'main'
      });
      var armR = ribbonFromSpine([
        [115.0, 88.0, 4.8],
        [132.0, 96.0, 4.6],
        [128.0, 112.0, 4.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'ritual_arm_r',
        z: 0.48,
        points: armR.points,
        spine: armR.spine,
        fill: PAL.clothWarm,
        fill2: PAL.clothWarm2,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'cloth',
        inflate: 0.50,
        maxRadius: 7,
        textureAngle: 1.2,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'ritual_hand_l',
        z: 0.52,
        points: ellipsePolygon(76.5, 113.0, 5.4, 4.2, -0.2, 18),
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
      b.addPolygon({
        id: 'ritual_hand_r',
        z: 0.54,
        points: ellipsePolygon(123.5, 113.0, 5.4, 4.2, 0.2, 18),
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

      /* 4) 上段（y≈25..84）：冠飾りをつけた大きな儀式頭・顔面「頁」（目と鼻梁が明確） */
      /* 礼冠の玉飾り（上端の冠台＋左右の冠翼） */
      var crownBase = roundedRectPolygon(81.0, 26.0, 38.0, 12.0, 3.8, 22);
      b.addPolygon({
        id: 'ritual_crown_base',
        z: 0.60,
        points: crownBase,
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'gold',
        inflate: 0.52,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'ritual_crown_jewel',
        z: 0.64,
        points: circlePolygon(100.0, 32.0, 4.2, 18),
        fill: PAL.vermilion,
        fill2: PAL.vermilion2,
        stroke: PAL.ink,
        strokeWidth: 1.25,
        material: 'gold',
        inflate: 0.52,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 大きな頭部の黒髪と両耳 */
      b.addPolygon({
        id: 'head_hair',
        z: 0.66,
        points: ellipsePolygon(100.0, 56.0, 23.0, 21.5, 0, 28),
        fill: PAL.hair,
        fill2: PAL.hair2,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'hair',
        inflate: 0.56,
        maxRadius: 12,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 大きな儀式顔面「頁」（目と鼻梁が際立つ端正な輪郭） */
      var facePts = sampleClosedSpline([
        [83.0, 44.0],
        [100.0, 40.5],
        [117.0, 44.0],
        [120.5, 60.0],
        [114.0, 77.5],
        [100.0, 82.5],
        [86.0, 77.5],
        [79.5, 60.0]
      ], 4);
      b.addPolygon({
        id: 'head_face',
        z: 0.72,
        points: facePts,
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 2.15,
        material: 'skin',
        inflate: 0.64,
        maxRadius: 13,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 頁（頭・顔面）の象徴である明確な両目・眉・すっと通る鼻梁 */
      b.addPolygon({
        id: 'page_eye_l',
        z: 0.78,
        points: ellipsePolygon(91.5, 57.5, 4.6, 2.8, 0, 18),
        fill: PAL.white,
        fill2: PAL.birdBelly2,
        stroke: PAL.ink,
        strokeWidth: 1.25,
        material: 'skin',
        inflate: 0.28,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'page_pupil_l',
        z: 0.80,
        points: circlePolygon(91.5, 57.5, 1.8, 16),
        fill: PAL.hair2,
        fill2: PAL.ink,
        stroke: null,
        strokeWidth: 0,
        material: 'hair',
        inflate: 0.30,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'page_eye_r',
        z: 0.79,
        points: ellipsePolygon(108.5, 57.5, 4.6, 2.8, 0, 18),
        fill: PAL.white,
        fill2: PAL.birdBelly2,
        stroke: PAL.ink,
        strokeWidth: 1.25,
        material: 'skin',
        inflate: 0.28,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'page_pupil_r',
        z: 0.81,
        points: circlePolygon(108.5, 57.5, 1.8, 16),
        fill: PAL.hair2,
        fill2: PAL.ink,
        stroke: null,
        strokeWidth: 0,
        material: 'hair',
        inflate: 0.30,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 眉・鼻梁・襟合わせポリライン */
      b.addPolyline({
        id: 'page_brow_l',
        z: 0.85,
        points: [[86.0, 52.0], [96.0, 52.5]],
        taper: [0.85, 0.75],
        stroke: PAL.ink,
        strokeWidth: 1.45,
        opacity: 0.92,
        material: 'hair',
        carve: -0.35,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'page_brow_r',
        z: 0.86,
        points: [[104.0, 52.5], [114.0, 52.0]],
        taper: [0.75, 0.85],
        stroke: PAL.ink,
        strokeWidth: 1.45,
        opacity: 0.92,
        material: 'hair',
        carve: -0.35,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'page_nose_bridge',
        z: 0.88,
        points: [[100.0, 53.0], [100.0, 67.0], [97.5, 68.0]],
        taper: [0.75, 0.55],
        stroke: PAL.ink,
        strokeWidth: 1.3,
        opacity: 0.84,
        material: 'skin',
        carve: -0.30,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'robe_collar_v',
        z: 0.92,
        points: [[90.0, 83.0], [100.0, 98.0], [110.0, 83.0]],
        taper: [0.8, 0.8],
        stroke: PAL.clothTrim,
        strokeWidth: 1.8,
        opacity: 0.90,
        material: 'cloth',
        carve: 0.25,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* --------------------------------------------------------------------------
   * 14. 秋（会意・単一シーン: 上部の長い触角のイナゴ・コオロギ「虫」＋下部の「火」）
   * Stage 1 BBox: [67.8, 24.4, 132.2, 175.6] (スリム縦長・甲骨文骨格)
   * -------------------------------------------------------------------------- */
  P.registerChar('秋', {
    meta: {
      grade: 2,
      group: 'nature',
      kind: 'compound',
      stage1Label: '甲骨文',
      officialMemo: '長い触角のイナゴ・コオロギ（虫）を火で炙り駆除する秋の姿'
    },
    build: function () {
      var b = createBuilder('aki_');

      /* 1) 下部：虫の下で燃え上がる炎「火」（x≈68..132, y≈104..175） */
      addFittedLocal(b, 'aki_flm_', [68.5, 105.0, 131.5, 175.0], function (tb) {
        drawTripleFlame(tb, 'af_');
      }, { keepAspect: false, maxStretch: 1.4, zRange: [0.08, 0.42] });

      /* 2) 上部：長い触角を上へ立てたイナゴ・コオロギ「虫」（x≈68..132, y≈25..112） */
      /* 長い触角 2 本（甲骨文「秋」上部の特徴的な 2 本角） */
      var antL = ribbonFromSpine([
        [95.0, 50.0, 2.0],
        [84.0, 36.0, 1.6],
        [74.0, 26.0, 1.1]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.0 });
      b.addPolygon({
        id: 'bug_ant_l',
        z: 0.48,
        points: antL.points,
        spine: antL.spine,
        fill: PAL.woodDark,
        fill2: PAL.ink,
        stroke: PAL.ink,
        strokeWidth: 1.35,
        material: 'wood',
        inflate: 0.34,
        maxRadius: 4,
        textureAngle: -2.2,
        inkRole: 'main'
      });
      var antR = ribbonFromSpine([
        [105.0, 50.0, 2.0],
        [116.0, 36.0, 1.6],
        [126.0, 26.0, 1.1]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.0 });
      b.addPolygon({
        id: 'bug_ant_r',
        z: 0.50,
        points: antR.points,
        spine: antR.spine,
        fill: PAL.woodDark,
        fill2: PAL.ink,
        stroke: PAL.ink,
        strokeWidth: 1.35,
        material: 'wood',
        inflate: 0.34,
        maxRadius: 4,
        textureAngle: -0.9,
        inkRole: 'main'
      });

      /* 左右に張る脚（前脚・中脚・跳躍用の後脚） */
      var bugLegs = [
        { id: 'leg_fl', pts: [[90.0, 68.0, 2.0], [74.0, 64.0, 1.6], [69.0, 74.0, 1.2]] },
        { id: 'leg_fr', pts: [[110.0, 68.0, 2.0], [126.0, 64.0, 1.6], [131.0, 74.0, 1.2]] },
        { id: 'leg_bl', pts: [[91.0, 82.0, 2.4], [74.0, 86.0, 2.0], [72.0, 104.0, 1.3]] },
        { id: 'leg_br', pts: [[109.0, 82.0, 2.4], [126.0, 86.0, 2.0], [128.0, 104.0, 1.3]] }
      ];
      for (var li = 0; li < bugLegs.length; li++) {
        var lr = ribbonFromSpine(bugLegs[li].pts, { samplesPerSeg: 3, capStart: 'round', capEnd: 'pointed', tipEndLen: 1.6 });
        b.addPolygon({
          id: bugLegs[li].id,
          z: 0.54 + li * 0.02,
          points: lr.points,
          spine: lr.spine,
          fill: PAL.leafDeep2,
          fill2: PAL.woodDark,
          stroke: PAL.ink,
          strokeWidth: 1.4,
          material: 'foliage',
          inflate: 0.34,
          maxRadius: 4,
          textureAngle: 1.57,
          inkRole: 'main'
        });
      }

      /* 細長い腹部と畳んだ翅 */
      var abdomen = sampleClosedSpline([
        [92.0, 68.0],
        [108.0, 68.0],
        [111.0, 92.0],
        [100.0, 114.0],
        [89.0, 92.0]
      ], 4);
      b.addPolygon({
        id: 'bug_abdomen',
        z: 0.66,
        points: abdomen,
        fill: PAL.leafMid,
        fill2: PAL.leafDeep,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'foliage',
        inflate: 0.58,
        maxRadius: 10,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 胸背と頭部・複眼 */
      b.addPolygon({
        id: 'bug_thorax',
        z: 0.74,
        points: ellipsePolygon(100.0, 65.0, 11.0, 9.0, 0, 22),
        fill: PAL.leafFresh,
        fill2: PAL.leafMid,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'foliage',
        inflate: 0.54,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'bug_head',
        z: 0.80,
        points: ellipsePolygon(100.0, 52.0, 9.2, 8.2, 0, 20),
        fill: PAL.leafMid,
        fill2: PAL.leafDeep,
        stroke: PAL.ink,
        strokeWidth: 1.85,
        material: 'foliage',
        inflate: 0.52,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'bug_eye_l',
        z: 0.84,
        points: circlePolygon(94.0, 50.5, 2.3, 16),
        fill: PAL.hair2,
        fill2: PAL.ink,
        stroke: null,
        strokeWidth: 0,
        material: 'hair',
        inflate: 0.30,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'bug_eye_r',
        z: 0.86,
        points: circlePolygon(106.0, 50.5, 2.3, 16),
        fill: PAL.hair2,
        fill2: PAL.ink,
        stroke: null,
        strokeWidth: 0,
        material: 'hair',
        inflate: 0.30,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 翅脈と腹節ライン */
      b.addPolyline({
        id: 'bug_wing_seam',
        z: 0.90,
        points: [[100.0, 72.0], [100.0, 108.0]],
        taper: [0.85, 0.30],
        stroke: PAL.leafDeep2,
        strokeWidth: 1.15,
        opacity: 0.78,
        material: 'foliage',
        carve: -0.32,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'bug_seg_1',
        z: 0.93,
        points: [[93.0, 86.0], [107.0, 86.0]],
        taper: [0.7, 0.7],
        stroke: PAL.leafVein,
        strokeWidth: 1.0,
        opacity: 0.68,
        material: 'foliage',
        carve: -0.25,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* --------------------------------------------------------------------------
   * 15. 冬（象形・単一シーン: 上から弓なりに垂れる撚り糸の束＋下端2箇所の丸い結び目）
   * Stage 1 BBox: [52.6, 24.4, 147.4, 175.6] (終わりの原字・氷「冫」は描かない)
   * -------------------------------------------------------------------------- */
  P.registerChar('冬', {
    meta: {
      grade: 2,
      group: 'nature',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '両端に結び目を作った撚り糸の束（一年の終わり）を表す字'
    },
    build: function () {
      var b = createBuilder('fuyu_');

      /* 1) 背後の淡い和紙陰影（glow） */
      b.addPolygon({
        id: 'knot_aura',
        z: 0.04,
        points: ellipsePolygon(100.0, 102.0, 48.0, 72.0, 0, 26),
        fill: PAL.clothTrim,
        fill2: PAL.earthLight,
        opacity: 0.18,
        stroke: null,
        strokeWidth: 0,
        material: 'cloth',
        inflate: 0.14,
        maxRadius: 18,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 2) 左側へ弓なりに垂れ下がる撚り糸の束 */
      var strandL = ribbonFromSpine([
        [100.0, 32.0, 6.2],
        [72.0, 62.0, 7.6],
        [60.0, 106.0, 7.2],
        [68.0, 152.0, 6.0]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'strand_left',
        z: 0.22,
        points: strandL.points,
        spine: strandL.spine,
        fill: PAL.clothWarm,
        fill2: PAL.clothWarm2,
        stroke: PAL.ink,
        strokeWidth: 2.3,
        material: 'cloth',
        inflate: 0.62,
        maxRadius: 11,
        textureAngle: 1.5,
        inkRole: 'main'
      });

      /* 3) 右側へ弓なりに垂れ下がる撚り糸の束 */
      var strandR = ribbonFromSpine([
        [100.0, 32.0, 6.2],
        [128.0, 62.0, 7.6],
        [140.0, 106.0, 7.2],
        [132.0, 152.0, 6.0]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'strand_right',
        z: 0.26,
        points: strandR.points,
        spine: strandR.spine,
        fill: PAL.clothWarm,
        fill2: PAL.clothWarm2,
        stroke: PAL.ink,
        strokeWidth: 2.3,
        material: 'cloth',
        inflate: 0.62,
        maxRadius: 11,
        textureAngle: 1.65,
        inkRole: 'main'
      });

      /* 中央の交差留め飾り（甲骨文「冬」の中央の留め） */
      var crossBind = ribbonFromSpine([
        [66.0, 96.0, 4.4],
        [100.0, 92.0, 5.2],
        [134.0, 96.0, 4.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'strand_mid_tie',
        z: 0.36,
        points: crossBind.points,
        spine: crossBind.spine,
        fill: PAL.clothTrim,
        fill2: PAL.clothTrim2,
        stroke: PAL.ink,
        strokeWidth: 1.8,
        material: 'cloth',
        inflate: 0.44,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 4) 上端の束ね輪（てっぺんの結び留め） */
      b.addPolygon({
        id: 'top_loop',
        z: 0.46,
        points: ellipsePolygon(100.0, 32.0, 13.0, 8.2, 0, 22),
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

      /* 5) 下端左右 2 箇所の丸い玉結び（終わりを示す結び目） */
      var knots = [
        { id: 'knot_l', cx: 68.0, cy: 158.0, tailX: 60.0 },
        { id: 'knot_r', cx: 132.0, cy: 158.0, tailX: 140.0 }
      ];
      for (var ki = 0; ki < knots.length; ki++) {
        var kn = knots[ki];
        /* 結び目の下から垂れる短い房先 */
        var tassel = ribbonFromSpine([
          [kn.cx, kn.cy + 8.0, 4.0],
          [kn.tailX, 173.5, 2.2]
        ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.0 });
        b.addPolygon({
          id: kn.id + '_tassel',
          z: 0.52 + ki * 0.02,
          points: tassel.points,
          spine: tassel.spine,
          fill: PAL.clothWarm2,
          fill2: PAL.vermilion2,
          stroke: PAL.ink,
          strokeWidth: 1.6,
          material: 'cloth',
          inflate: 0.40,
          maxRadius: 5,
          textureAngle: 1.57,
          inkRole: 'detail'
        });
        /* 丸い玉結び本体 */
        b.addPolygon({
          id: kn.id + '_ball',
          z: 0.62 + ki * 0.02,
          points: circlePolygon(kn.cx, kn.cy, 12.2, 24),
          fill: PAL.vermilion,
          fill2: PAL.clothWarm2,
          stroke: PAL.ink,
          strokeWidth: 2.2,
          material: 'cloth',
          inflate: 0.72,
          maxRadius: 10,
          textureAngle: 0,
          inkRole: 'main'
        });
        /* 玉結びの組みひも筋 */
        b.addPolyline({
          id: kn.id + '_weave',
          z: 0.72 + ki * 0.02,
          points: sampleOpenSpline([[kn.cx - 6.5, kn.cy - 3.5], [kn.cx, kn.cy + 1.5], [kn.cx + 6.5, kn.cy - 3.5]], 3),
          taper: [0.7, 0.7],
          stroke: PAL.goldHi,
          strokeWidth: 1.3,
          opacity: 0.82,
          material: 'gold',
          carve: 0.25,
          inkRole: 'detail'
        });
      }

      /* 撚り糸の縄目・光沢ポリライン */
      var twistLines = [
        [[82.0, 52.0], [66.0, 82.0], [62.0, 124.0]],
        [[118.0, 52.0], [134.0, 82.0], [138.0, 124.0]]
      ];
      for (var tli = 0; tli < twistLines.length; tli++) {
        b.addPolyline({
          id: 'strand_twist_' + tli,
          z: 0.84 + tli * 0.03,
          points: sampleOpenSpline(twistLines[tli], 4),
          taper: [0.75, 0.35],
          stroke: PAL.clothTrim,
          strokeWidth: 1.35,
          opacity: 0.78,
          material: 'cloth',
          carve: 0.28,
          inkRole: 'detail'
        });
      }

      return b.shapes;
    }
  });

  /* --------------------------------------------------------------------------
   * 16. 朝（会意・単一シーン: 左列上下の草むら＋中段の太陽「日」＋右脇の残月「月」）
   * Stage 1 BBox: [66.4, 24.8, 133.6, 175.6] (スリム縦長)
   * -------------------------------------------------------------------------- */
  P.registerChar('朝', {
    meta: {
      grade: 2,
      group: 'nature',
      kind: 'compound',
      stage1Label: '甲骨文',
      officialMemo: '草むらの間から太陽（日）が昇り、右の空に縦長の残月（月）が残る明け方の情景'
    },
    build: function () {
      var b = createBuilder('asa_');

      /* 1) 明け方の淡い朝焼けグロー（glow） */
      b.addPolygon({
        id: 'dawn_glow',
        z: 0.03,
        points: ellipsePolygon(98.0, 100.0, 38.0, 76.0, 0, 26),
        fill: PAL.goldHi,
        fill2: PAL.moonLight,
        opacity: 0.18,
        stroke: null,
        strokeWidth: 0,
        material: 'gold',
        inflate: 0.14,
        maxRadius: 18,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 2) 左列上段（x≈67..102, y≈25..66）：上下に芽吹く草（艸）の上株 */
      var topStem = ribbonFromSpine([
        [84.5, 65.0, 2.8],
        [84.5, 46.0, 2.6],
        [84.5, 27.0, 2.0]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.5 });
      b.addPolygon({
        id: 'top_grass_stem',
        z: 0.14,
        points: topStem.points,
        spine: topStem.spine,
        fill: PAL.leafDeep,
        fill2: PAL.leafDeep2,
        stroke: PAL.ink,
        strokeWidth: 1.7,
        material: 'foliage',
        inflate: 0.44,
        maxRadius: 6,
        textureAngle: 1.57,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'top_grass_l',
        z: 0.18,
        points: leafPolygon({ x: 83.5, y: 54.0, len: 24.0, width: 10.5, angleDeg: -136, bend: -2.4 }),
        fill: PAL.leafMid,
        fill2: PAL.leafDeep,
        stroke: PAL.ink,
        strokeWidth: 1.55,
        material: 'foliage',
        inflate: 0.44,
        maxRadius: 6,
        textureAngle: -2.3,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'top_grass_r',
        z: 0.20,
        points: leafPolygon({ x: 85.5, y: 54.0, len: 24.0, width: 10.5, angleDeg: -44, bend: 2.4 }),
        fill: PAL.leafFresh,
        fill2: PAL.leafMid,
        stroke: PAL.ink,
        strokeWidth: 1.55,
        material: 'foliage',
        inflate: 0.44,
        maxRadius: 6,
        textureAngle: -0.8,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'top_grass_c',
        z: 0.22,
        points: leafPolygon({ x: 84.5, y: 48.0, len: 22.0, width: 9.0, angleDeg: -90, bend: 0.8 }),
        fill: PAL.leafFresh,
        fill2: PAL.leafMid,
        stroke: PAL.ink,
        strokeWidth: 1.45,
        material: 'foliage',
        inflate: 0.42,
        maxRadius: 6,
        textureAngle: -1.57,
        inkRole: 'main'
      });

      /* 3) 左列中段（x≈67..102, y≈72..124）：草の間から昇る朝の太陽「日」（古文字の丸輪郭＋中央核） */
      b.addPolygon({
        id: 'dawn_sun_disc',
        z: 0.34,
        points: ellipsePolygon(84.5, 98.0, 16.5, 22.0, 0, 28),
        fill: PAL.gold,
        fill2: PAL.sunCoral,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'gold',
        inflate: 0.66,
        maxRadius: 12,
        textureAngle: -0.35,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'dawn_sun_mid',
        z: 0.40,
        points: ellipsePolygon(84.5, 98.0, 11.8, 16.0, 0, 24),
        fill: PAL.sunCoral,
        fill2: PAL.sunCoral2,
        stroke: PAL.goldHi,
        strokeWidth: 0.9,
        material: 'flame',
        inflate: 0.46,
        maxRadius: 8,
        textureAngle: 0.3,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'dawn_sun_core',
        z: 0.46,
        points: ellipsePolygon(84.5, 98.0, 6.8, 4.2, 0, 18),
        fill: PAL.goldCore,
        fill2: PAL.goldHi,
        stroke: PAL.inkSoft,
        strokeWidth: 0.85,
        material: 'gold',
        inflate: 0.36,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 4) 左列下段（x≈67..102, y≈130..175）：足元に芽吹く草（艸）の下株 */
      var botSoil = ribbonFromSpine([
        [68.0, 171.5, 3.0],
        [84.5, 170.0, 3.4],
        [101.0, 171.5, 3.0]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'bot_grass_soil',
        z: 0.52,
        points: botSoil.points,
        spine: botSoil.spine,
        fill: PAL.earthMid,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'wood',
        inflate: 0.38,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });
      var botStem = ribbonFromSpine([
        [84.5, 170.0, 2.8],
        [84.5, 150.0, 2.6],
        [84.5, 132.0, 2.0]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.5 });
      b.addPolygon({
        id: 'bot_grass_stem',
        z: 0.56,
        points: botStem.points,
        spine: botStem.spine,
        fill: PAL.leafDeep,
        fill2: PAL.leafDeep2,
        stroke: PAL.ink,
        strokeWidth: 1.7,
        material: 'foliage',
        inflate: 0.44,
        maxRadius: 6,
        textureAngle: 1.57,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'bot_grass_l',
        z: 0.60,
        points: leafPolygon({ x: 83.5, y: 158.0, len: 24.0, width: 10.5, angleDeg: -136, bend: -2.4 }),
        fill: PAL.leafMid,
        fill2: PAL.leafDeep,
        stroke: PAL.ink,
        strokeWidth: 1.55,
        material: 'foliage',
        inflate: 0.44,
        maxRadius: 6,
        textureAngle: -2.3,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'bot_grass_r',
        z: 0.62,
        points: leafPolygon({ x: 85.5, y: 158.0, len: 24.0, width: 10.5, angleDeg: -44, bend: 2.4 }),
        fill: PAL.leafFresh,
        fill2: PAL.leafMid,
        stroke: PAL.ink,
        strokeWidth: 1.55,
        material: 'foliage',
        inflate: 0.44,
        maxRadius: 6,
        textureAngle: -0.8,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'bot_grass_c',
        z: 0.64,
        points: leafPolygon({ x: 84.5, y: 152.0, len: 22.0, width: 9.0, angleDeg: -90, bend: -0.8 }),
        fill: PAL.leafFresh,
        fill2: PAL.leafMid,
        stroke: PAL.ink,
        strokeWidth: 1.45,
        material: 'foliage',
        inflate: 0.42,
        maxRadius: 6,
        textureAngle: -1.57,
        inkRole: 'main'
      });

      /* 5) 右半分（x≈104..134, y≈32..168）：甲骨文「月」どおり画面右側を縦に大きく貫く D 字形の淡い残月 */
      var dMoonPts = sampleClosedSpline([
        [106.5, 33.0],
        [120.0, 48.0],
        [130.5, 76.0],
        [133.5, 102.0],
        [129.0, 134.0],
        [118.5, 156.0],
        [105.5, 168.0],
        [110.5, 138.0],
        [112.0, 101.0],
        [110.5, 64.0]
      ], 5);
      b.addPolygon({
        id: 'dawn_moon_d_body',
        z: 0.74,
        points: dMoonPts,
        fill: PAL.moonLight,
        fill2: PAL.moonMid,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'gold',
        inflate: 0.62,
        maxRadius: 12,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* D 字残月の内側に刻まれた月の陰影帯・月の筋（甲骨文「月」の中の縦筋に対応） */
      b.addPolygon({
        id: 'dawn_moon_inner_shade',
        z: 0.80,
        points: sampleClosedSpline([
          [116.5, 64.0], [125.0, 82.0], [125.5, 120.0], [117.0, 138.0], [114.5, 101.0]
        ], 4),
        fill: PAL.moonDark,
        fill2: PAL.moonMid,
        opacity: 0.44,
        stroke: null,
        strokeWidth: 0,
        material: 'gold',
        inflate: 0.24,
        maxRadius: 7,
        textureAngle: 1.57,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'dawn_moon_inner_line',
        z: 0.86,
        points: sampleOpenSpline([[118.0, 72.0], [121.0, 101.0], [117.5, 130.0]], 4),
        taper: [0.65, 0.40],
        stroke: PAL.inkSoft,
        strokeWidth: 1.5,
        opacity: 0.78,
        material: 'gold',
        carve: -0.32,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'dawn_moon_rim_hi',
        z: 0.92,
        points: sampleOpenSpline([[114.0, 44.0], [127.0, 78.0], [129.0, 114.0], [118.0, 150.0]], 4),
        taper: [0.55, 0.35],
        stroke: PAL.goldCore,
        strokeWidth: 1.45,
        opacity: 0.86,
        material: 'gold',
        carve: 0.28,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* --------------------------------------------------------------------------
   * 17. 昼（会意・単一シーン: 旧字「晝（聿＋日＋一）」の 3 部品骨格）
   * Stage 1 BBox: [34.0, 10.0, 166.0, 188.0]
   *   上段 y≈10..92: 筆を握る右手「聿」
   *   中段 y≈96..164: 大きな丸い太陽「日」
   *   下段 y≈170..186: 昼と夜を区切る水平な長い境界横棒「一」
   * -------------------------------------------------------------------------- */
  P.registerChar('昼', {
    meta: {
      grade: 2,
      group: 'nature',
      kind: 'compound',
      stage1Label: '部品古文字',
      officialMemo: '旧字は「晝」。筆を持つ手「聿」と大きな太陽「日」の下に、昼夜の境界線「一」を引いた字'
    },
    build: function () {
      var b = createBuilder('hiru_');

      /* 1) 上段（y≈10..92）：刷新済み brushHandAncientRig で筆をしっかり握る右手「聿」 */
      R.brushHandAncientRig(b, {
        idPrefix: 'hiru_bra_',
        box: [38.0, 10.5, 162.0, 92.0],
        keepAspect: false,
        maxStretch: 1.55,
        zRange: [0.10, 0.46]
      });

      /* 2) 中段（y≈96..164）：大きな丸い太陽「日」（古文字の円輪郭＋中心核・トゲなし） */
      b.addPolygon({
        id: 'hiru_sun_glow',
        z: 0.48,
        points: ellipsePolygon(100.0, 130.0, 44.0, 38.0, 0, 28),
        fill: PAL.goldHi,
        fill2: PAL.flameGlow,
        opacity: 0.24,
        stroke: null,
        strokeWidth: 0,
        material: 'gold',
        inflate: 0.14,
        maxRadius: 16,
        textureAngle: 0,
        inkRole: 'glow'
      });
      b.addPolygon({
        id: 'hiru_sun_outer',
        z: 0.54,
        points: ellipsePolygon(100.0, 130.0, 36.5, 32.5, 0, 32),
        fill: PAL.gold,
        fill2: PAL.sunCoral,
        stroke: PAL.ink,
        strokeWidth: 2.4,
        material: 'gold',
        inflate: 0.70,
        maxRadius: 16,
        textureAngle: -0.35,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'hiru_sun_mid',
        z: 0.60,
        points: ellipsePolygon(100.0, 130.0, 26.5, 23.5, 0, 28),
        fill: PAL.sunCoral,
        fill2: PAL.sunCoral2,
        stroke: PAL.goldHi,
        strokeWidth: 1.15,
        material: 'flame',
        inflate: 0.48,
        maxRadius: 12,
        textureAngle: 0.3,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'hiru_sun_core',
        z: 0.66,
        points: ellipsePolygon(100.0, 130.0, 11.5, 8.2, 0, 20),
        fill: PAL.goldCore,
        fill2: PAL.goldHi,
        stroke: PAL.ink,
        strokeWidth: 1.35,
        material: 'gold',
        inflate: 0.44,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'main'
      });
      b.addPolyline({
        id: 'hiru_sun_rim_hi',
        z: 0.72,
        points: sampleOpenSpline([[74.0, 114.0], [92.0, 103.5], [116.0, 106.5]], 4),
        taper: [0.55, 0.35],
        stroke: PAL.goldCore,
        strokeWidth: 1.45,
        opacity: 0.84,
        material: 'gold',
        carve: 0.28,
        inkRole: 'detail'
      });

      /* 3) 下段（y≈170..186, x≈34..166）：昼と夜を区切る水平な長い境界横棒「一」 */
      var horizonBar = ribbonFromSpine([
        [34.5, 178.0, 6.2],
        [100.0, 177.2, 6.8],
        [165.5, 178.0, 6.2]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'day_horizon_bar',
        z: 0.82,
        points: horizonBar.points,
        spine: horizonBar.spine,
        fill: PAL.earthMid,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 2.25,
        material: 'wood',
        inflate: 0.50,
        maxRadius: 10,
        textureAngle: 0,
        inkRole: 'main'
      });
      b.addPolyline({
        id: 'day_horizon_hi',
        z: 0.90,
        points: sampleOpenSpline([[46.0, 174.5], [100.0, 173.8], [154.0, 174.5]], 4),
        taper: [0.55, 0.55],
        stroke: PAL.woodHi,
        strokeWidth: 1.35,
        opacity: 0.80,
        material: 'wood',
        carve: 0.26,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* --------------------------------------------------------------------------
   * 18. 夜（単一シーン: 金文「夜」— 正面で両腕を大きく広げた人物「亦」の右脇の下・右下懐に半月「夕」が抱え込まれる一体骨格）
   * Stage 1 BBox: [39.1, 24.1, 168.7, 172.0] (幅広)
   * ※ 形声字だが Stage 1 が単色墨のため単一 build 登録
   * -------------------------------------------------------------------------- */
  P.registerChar('夜', {
    meta: {
      grade: 2,
      group: 'nature',
      kind: 'phono-semantic',
      stage1Label: '金文',
      officialMemo: '正面を向き両腕を大きく広げた人「亦」の右脇の下に、半月「夕」を抱え込んだ姿'
    },
    build: function () {
      var b = createBuilder('yoru_');

      /* 1) 夜空の淡い藍・月光グロー（glow） */
      b.addPolygon({
        id: 'night_glow',
        z: 0.03,
        points: ellipsePolygon(104.0, 98.0, 68.0, 74.0, 0, 28),
        fill: PAL.skyDeep,
        fill2: PAL.cloth2,
        opacity: 0.16,
        stroke: null,
        strokeWidth: 0,
        material: 'cloth',
        inflate: 0.14,
        maxRadius: 22,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 2) 正面を向き両腕（脇）を左右へ大きく広げた人物「亦」（中心 x≈84, y≈25..171） */
      /* 大地へ左右大きく開いて踏ん張る両脚（金文「亦」の八の字脚） */
      var legL = ribbonFromSpine([
        [80.0, 118.0, 6.2],
        [68.0, 145.0, 5.4],
        [52.0, 170.0, 4.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'man_leg_l',
        z: 0.16,
        points: legL.points,
        spine: legL.spine,
        fill: PAL.cloth2,
        fill2: PAL.clothDark,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'cloth',
        inflate: 0.50,
        maxRadius: 9,
        textureAngle: 1.95,
        inkRole: 'main'
      });
      var legR = ribbonFromSpine([
        [89.0, 118.0, 6.2],
        [104.0, 144.0, 5.4],
        [124.0, 170.0, 4.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'man_leg_r',
        z: 0.18,
        points: legR.points,
        spine: legR.spine,
        fill: PAL.cloth2,
        fill2: PAL.clothDark,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'cloth',
        inflate: 0.50,
        maxRadius: 9,
        textureAngle: 1.15,
        inkRole: 'main'
      });

      /* 左右へ大きく弓なりに広げた両腕（右腕が半月「夕」の上を包み込むように張り出す） */
      var armL = ribbonFromSpine([
        [78.0, 68.0, 6.2],
        [56.0, 74.0, 5.6],
        [40.0, 90.0, 4.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'man_arm_l',
        z: 0.26,
        points: armL.points,
        spine: armL.spine,
        fill: PAL.cloth,
        fill2: PAL.cloth2,
        stroke: PAL.ink,
        strokeWidth: 2.05,
        material: 'cloth',
        inflate: 0.52,
        maxRadius: 9,
        textureAngle: 2.6,
        inkRole: 'main'
      });
      var armR = ribbonFromSpine([
        [92.0, 68.0, 6.2],
        [122.0, 64.0, 5.6],
        [150.0, 74.0, 4.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'man_arm_r',
        z: 0.28,
        points: armR.points,
        spine: armR.spine,
        fill: PAL.cloth,
        fill2: PAL.cloth2,
        stroke: PAL.ink,
        strokeWidth: 2.05,
        material: 'cloth',
        inflate: 0.52,
        maxRadius: 9,
        textureAngle: 0.15,
        inkRole: 'main'
      });

      /* 堂々たる夜衣の胴体と帯 */
      var torso = sampleClosedSpline([
        [70.0, 60.0],
        [98.0, 60.0],
        [102.0, 118.0],
        [84.0, 128.0],
        [68.0, 118.0]
      ], 4);
      b.addPolygon({
        id: 'man_torso',
        z: 0.36,
        points: torso,
        fill: PAL.cloth,
        fill2: PAL.clothDark,
        stroke: PAL.ink,
        strokeWidth: 2.25,
        material: 'cloth',
        inflate: 0.62,
        maxRadius: 13,
        textureAngle: 1.57,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'man_sash',
        z: 0.42,
        points: roundedRectPolygon(69.0, 99.0, 32.0, 8.0, 3.5, 20),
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

      /* 冠結いした頭部と顔 */
      b.addPolygon({
        id: 'man_topknot',
        z: 0.46,
        points: ellipsePolygon(84.0, 29.0, 6.2, 5.2, 0, 18),
        fill: PAL.hair,
        fill2: PAL.hair2,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'hair',
        inflate: 0.48,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'man_hair',
        z: 0.50,
        points: ellipsePolygon(84.0, 41.0, 14.5, 13.5, 0, 24),
        fill: PAL.hair,
        fill2: PAL.hair2,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'hair',
        inflate: 0.56,
        maxRadius: 9,
        textureAngle: 0,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'man_head',
        z: 0.54,
        points: ellipsePolygon(84.0, 46.0, 11.8, 12.2, 0, 24),
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 1.95,
        material: 'skin',
        inflate: 0.62,
        maxRadius: 9,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 左脇の金文脇印アクセント（斜めに払う短い脇印帯） */
      var axillaMark = ribbonFromSpine([
        [64.0, 92.0, 3.6],
        [56.0, 108.0, 3.8],
        [48.0, 122.0, 2.8]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.5 });
      b.addPolygon({
        id: 'axilla_mark_l',
        z: 0.60,
        points: axillaMark.points,
        spine: axillaMark.spine,
        fill: PAL.vermilion,
        fill2: PAL.vermilion2,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'flame',
        inflate: 0.44,
        maxRadius: 6,
        textureAngle: 2.1,
        inkRole: 'main'
      });

      /* 3) 右脇の下・右下懐（x≈114..167, y≈82..156）に抱え込まれる半月「夕」（D 字〜半月形・内部陰影筋入り） */
      b.addPolygon({
        id: 'evening_moon_glow',
        z: 0.64,
        points: ellipsePolygon(140.0, 118.0, 32.0, 38.0, 0.15, 24),
        fill: PAL.goldHi,
        fill2: PAL.moonLight,
        opacity: 0.24,
        stroke: null,
        strokeWidth: 0,
        material: 'gold',
        inflate: 0.14,
        maxRadius: 14,
        textureAngle: 0,
        inkRole: 'glow'
      });
      var yuuMoonPts = sampleClosedSpline([
        [120.0, 84.0],
        [144.0, 86.0],
        [163.0, 102.0],
        [166.5, 126.0],
        [154.0, 148.0],
        [128.0, 156.0],
        [116.0, 142.0],
        [124.0, 124.0],
        [122.0, 102.0]
      ], 5);
      b.addPolygon({
        id: 'evening_moon_body',
        z: 0.72,
        points: yuuMoonPts,
        fill: PAL.gold,
        fill2: PAL.moonMid,
        stroke: PAL.ink,
        strokeWidth: 2.25,
        material: 'gold',
        inflate: 0.64,
        maxRadius: 14,
        textureAngle: 1.4,
        inkRole: 'main'
      });
      /* 半月内部の陰影と月面の筋（金文「夕」の中の印に対応） */
      b.addPolygon({
        id: 'evening_moon_shade',
        z: 0.78,
        points: sampleClosedSpline([
          [134.0, 98.0], [152.0, 108.0], [152.0, 134.0], [134.0, 144.0], [132.0, 120.0]
        ], 4),
        fill: PAL.moonDark,
        fill2: PAL.gold2,
        opacity: 0.44,
        stroke: null,
        strokeWidth: 0,
        material: 'gold',
        inflate: 0.24,
        maxRadius: 8,
        textureAngle: 1.4,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'evening_moon_mark',
        z: 0.86,
        points: sampleOpenSpline([[136.0, 106.0], [146.0, 118.0], [138.0, 136.0]], 4),
        taper: [0.75, 0.35],
        stroke: PAL.inkSoft,
        strokeWidth: 1.65,
        opacity: 0.82,
        material: 'gold',
        carve: -0.32,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'evening_moon_hi',
        z: 0.90,
        points: sampleOpenSpline([[132.0, 90.0], [156.0, 102.0], [160.0, 130.0], [144.0, 148.0]], 4),
        taper: [0.55, 0.35],
        stroke: PAL.goldCore,
        strokeWidth: 1.45,
        opacity: 0.86,
        material: 'gold',
        carve: 0.28,
        inkRole: 'detail'
      });

      /* 衣の襟線 */
      b.addPolyline({
        id: 'man_collar',
        z: 0.94,
        points: [[75.0, 62.0], [84.0, 76.0], [93.0, 62.0]],
        taper: [0.8, 0.8],
        stroke: PAL.clothTrim,
        strokeWidth: 1.7,
        opacity: 0.88,
        material: 'cloth',
        carve: 0.25,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* --------------------------------------------------------------------------
   * 19. 時（単一シーン: 上段に進む足あと「止（之）」＋下段に太陽「日」）
   * Stage 1 BBox: [63.0, 23.6, 137.0, 176.4] (上下2段・スリム縦長)
   * ※ 個別アサーション: h > w && w <= 105、かつ単一 build 登録
   * -------------------------------------------------------------------------- */
  P.registerChar('時', {
    meta: {
      grade: 2,
      group: 'nature',
      kind: 'phono-semantic',
      stage1Label: '甲骨文',
      officialMemo: '前へ進む足あと「止（之）」と太陽「日」を上下に並べた、時の歩みの字'
    },
    build: function () {
      var b = createBuilder('toki_');

      /* 1) 上段：前へ進む足あと「止（之）」（x≈66..134, y≈24..102） */
      R.footStopRig(b, {
        idPrefix: 'toki_fot_',
        box: [66.0, 24.0, 134.0, 102.0],
        keepAspect: false,
        maxStretch: 1.4,
        zRange: [0.10, 0.50]
      });

      /* 2) 下段：空をめぐる太陽「日」（x≈64..136, y≈106..176） */
      drawCompactSun(b, {
        idPrefix: 'toki_sun_',
        cx: 100.0,
        cy: 141.0,
        rx: 23.5,
        ry: 23.5,
        rayRx: 35.0,
        rayRy: 34.5,
        rayCount: 10,
        zBase: 0.54,
        zSpan: 0.42
      });

      return b.shapes;
    }
  });

  /* --------------------------------------------------------------------------
   * 20. 曜（形声・赤青2部品: 意符「日」＋音符「翟（フル版 tekiRig）」）
   * Stage 1 BBox: [8.0, 10.0, 194.0, 190.0]
   *   semantic: [8.0, 50.2, 80.0, 149.9], phonetic: [83.3, 10.0, 194.0, 190.0]
   * -------------------------------------------------------------------------- */
  P.registerChar('曜', {
    meta: {
      grade: 2,
      group: 'nature',
      kind: 'phono-semantic',
      stage1Label: '小篆',
      officialMemo: '輝く太陽「日」と、美しい羽根とキジを表す「翟」を合わせた字'
    },
    phonoParts: function () {
      var semB = createBuilder('yo_sem_');
      rigs.sunRig(semB, {
        cx: 44.0,
        cy: 100.0,
        rOuter: 19.0,
        rInner: 14.5,
        rCore: 6.8,
        rayRx: 35.0,
        rayRy: 49.0,
        rayCount: 12,
        zBase: 0.06,
        zSpan: 0.88
      });

      var phoB = createBuilder('yo_pho_');
      R.tekiRig(phoB, {
        ox: 0,
        oy: 0,
        scale: 1.0
      });

      return [
        { role: 'semantic', part: '日', scene: semB.shapes },
        { role: 'phonetic', part: '翟', scene: phoB.shapes }
      ];
    }
  });

  /* --------------------------------------------------------------------------
   * 21. 明（会意・単一シーン: 左に三日月「月」＋右に木の格子窓「囧」）
   * Stage 1 BBox: [24.4, 29.0, 175.6, 170.9] (幅広正方形・w >= 105)
   * ※ 太陽「日」ではなく甲骨文の「窓（囧）＋月」
   * -------------------------------------------------------------------------- */
  P.registerChar('明', {
    meta: {
      grade: 2,
      group: 'nature',
      kind: 'compound',
      stage1Label: '甲骨文',
      officialMemo: '夜の木の格子窓（囧）に三日月（月）の光が差し込む明るい姿'
    },
    build: function () {
      var b = createBuilder('mei_');

      /* 1) 窓へ差し込む月光の柔らかな光帯（glow） */
      b.addPolygon({
        id: 'window_moonlight_glow',
        z: 0.04,
        points: ellipsePolygon(104.0, 100.0, 74.0, 62.0, 0, 28),
        fill: PAL.moonLight,
        fill2: PAL.goldHi,
        opacity: 0.22,
        stroke: null,
        strokeWidth: 0,
        material: 'gold',
        inflate: 0.14,
        maxRadius: 22,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 2) 左側：気品ある三日月「月」（x≈25..86, y≈30..170） */
      R.crescentMoonRig(b, {
        idPrefix: 'mei_mon_',
        box: [25.0, 30.0, 86.0, 170.0],
        keepAspect: false,
        maxStretch: 1.45,
        zRange: [0.10, 0.42]
      });

      /* 3) 右側：木の格子窓「囧」（x≈94..175, y≈36..164） */
      /* 窓の奥の淡く照らされた室内背景面 */
      b.addPolygon({
        id: 'win_pane_bg',
        z: 0.46,
        points: roundedRectPolygon(100.0, 44.0, 68.0, 112.0, 6.0, 26),
        fill: PAL.moonLight,
        fill2: PAL.skyLight,
        stroke: PAL.inkSoft,
        strokeWidth: 1.3,
        material: 'gold',
        inflate: 0.24,
        maxRadius: 14,
        textureAngle: -0.4,
        inkRole: 'detail'
      });

      /* 4 区画の障子・明かり窓パネル */
      var panes = [
        { id: 'pane_tl', x: 105.0, y: 50.0, w: 25.0, h: 46.0 },
        { id: 'pane_tr', x: 138.0, y: 50.0, w: 25.0, h: 46.0 },
        { id: 'pane_bl', x: 105.0, y: 104.0, w: 25.0, h: 46.0 },
        { id: 'pane_br', x: 138.0, y: 104.0, w: 25.0, h: 46.0 }
      ];
      for (var pi = 0; pi < panes.length; pi++) {
        var pn = panes[pi];
        b.addPolygon({
          id: pn.id,
          z: 0.50 + pi * 0.015,
          points: roundedRectPolygon(pn.x, pn.y, pn.w, pn.h, 3.0, 18),
          fill: pi % 2 === 0 ? PAL.goldCore : PAL.moonLight,
          fill2: PAL.paper,
          opacity: 0.90,
          stroke: PAL.moonMid,
          strokeWidth: 0.9,
          material: 'gold',
          inflate: 0.22,
          maxRadius: 8,
          textureAngle: 0,
          inkRole: 'detail'
        });
      }

      /* 重厚な木製の窓外枠（上下左右 4 辺） */
      b.addPolygon({
        id: 'win_frame_l',
        z: 0.62,
        points: roundedRectPolygon(94.0, 36.0, 11.5, 128.0, 4.0, 24),
        fill: PAL.woodMid,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'wood',
        inflate: 0.50,
        maxRadius: 8,
        textureAngle: 1.57,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'win_frame_r',
        z: 0.64,
        points: roundedRectPolygon(163.5, 36.0, 11.5, 128.0, 4.0, 24),
        fill: PAL.woodMid,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'wood',
        inflate: 0.50,
        maxRadius: 8,
        textureAngle: 1.57,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'win_frame_t',
        z: 0.68,
        points: roundedRectPolygon(94.0, 36.0, 81.0, 13.0, 4.0, 24),
        fill: PAL.woodLight,
        fill2: PAL.woodMid,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'wood',
        inflate: 0.52,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'win_frame_b',
        z: 0.70,
        points: roundedRectPolygon(94.0, 151.0, 81.0, 13.0, 4.0, 24),
        fill: PAL.woodLight,
        fill2: PAL.woodMid,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'wood',
        inflate: 0.52,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 窓内を十字に区切る組子桟（縦・横） */
      b.addPolygon({
        id: 'win_mullion_v',
        z: 0.78,
        points: roundedRectPolygon(130.0, 44.0, 8.5, 112.0, 2.5, 20),
        fill: PAL.woodLight,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 1.7,
        material: 'wood',
        inflate: 0.44,
        maxRadius: 6,
        textureAngle: 1.57,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'win_mullion_h',
        z: 0.80,
        points: roundedRectPolygon(100.0, 96.0, 68.0, 8.5, 2.5, 20),
        fill: PAL.woodLight,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 1.7,
        material: 'wood',
        inflate: 0.44,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 窓枠の木目ハイライトと差し込む月光筋 */
      b.addPolyline({
        id: 'win_wood_hi',
        z: 0.88,
        points: [[100.0, 40.5], [168.0, 40.5]],
        taper: [0.7, 0.7],
        stroke: PAL.woodHi,
        strokeWidth: 1.25,
        opacity: 0.78,
        material: 'wood',
        carve: 0.25,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'win_light_beam',
        z: 0.92,
        points: [[110.0, 58.0], [124.0, 74.0]],
        taper: [0.6, 0.3],
        stroke: PAL.white,
        strokeWidth: 1.45,
        opacity: 0.84,
        material: 'gold',
        carve: 0.35,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* --------------------------------------------------------------------------
   * 22. 東（象形・単一シーン: 中央を縦棒が貫き上下両端を紐で縛った膨らんだ麻袋）
   * Stage 1 BBox: [59.9, 23.6, 133.8, 178.5] (スリム縦長・木と太陽ではない)
   * -------------------------------------------------------------------------- */
  P.registerChar('東', {
    meta: {
      grade: 2,
      group: 'nature',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '棒を通し上下両端を紐できゅっと縛った膨らんだ荷物袋の形'
    },
    build: function () {
      var b = createBuilder('higashi_');

      /* 1) 中央を貫く頑丈な木の担ぎ棒（上端から下端まで貫通） */
      var pole = ribbonFromSpine([
        [97.0, 24.5, 4.6],
        [97.0, 100.0, 5.2],
        [97.0, 177.5, 4.6]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'carry_pole',
        z: 0.18,
        points: pole.points,
        spine: pole.spine,
        fill: PAL.woodMid,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'wood',
        inflate: 0.56,
        maxRadius: 9,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 2) 上下に広がる袋の口と尻のひだ端 */
      var topFrill = sampleClosedSpline([
        [78.0, 38.0], [97.0, 34.0], [116.0, 38.0], [110.0, 58.0], [84.0, 58.0]
      ], 4);
      b.addPolygon({
        id: 'sack_top_frill',
        z: 0.28,
        points: topFrill,
        fill: PAL.clothTrim,
        fill2: PAL.earthLight,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'cloth',
        inflate: 0.44,
        maxRadius: 8,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      var botFrill = sampleClosedSpline([
        [84.0, 144.0], [110.0, 144.0], [118.0, 166.0], [97.0, 168.0], [76.0, 166.0]
      ], 4);
      b.addPolygon({
        id: 'sack_bot_frill',
        z: 0.30,
        points: botFrill,
        fill: PAL.clothTrim,
        fill2: PAL.earthLight,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'cloth',
        inflate: 0.44,
        maxRadius: 8,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 3) 荷物がいっぱい詰まってふっくら膨らんだ麻袋本体（x≈60..134, y≈56..146） */
      var sackBody = sampleClosedSpline([
        [84.0, 56.0],
        [110.0, 56.0],
        [130.0, 78.0],
        [133.5, 102.0],
        [129.0, 126.0],
        [110.0, 146.0],
        [84.0, 146.0],
        [65.0, 126.0],
        [60.5, 102.0],
        [64.0, 78.0]
      ], 5);
      b.addPolygon({
        id: 'sack_body',
        z: 0.44,
        points: sackBody,
        spine: [
          [97.0, 62.0, 16.0],
          [97.0, 102.0, 34.0],
          [97.0, 140.0, 16.0]
        ],
        fill: PAL.earthLight,
        fill2: PAL.earthMid,
        stroke: PAL.ink,
        strokeWidth: 2.4,
        material: 'cloth',
        inflate: 0.74,
        maxRadius: 20,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 袋の中央陰影・織り目パネル */
      b.addPolygon({
        id: 'sack_shade_r',
        z: 0.50,
        points: sampleClosedSpline([
          [104.0, 64.0], [124.0, 82.0], [128.0, 104.0],
          [122.0, 126.0], [104.0, 140.0], [100.0, 102.0]
        ], 4),
        fill: PAL.earthMid,
        fill2: PAL.earthShadow,
        opacity: 0.46,
        stroke: null,
        strokeWidth: 0,
        material: 'cloth',
        inflate: 0.30,
        maxRadius: 12,
        textureAngle: 1.57,
        inkRole: 'detail'
      });

      /* 袋の左ハイライト帯と上下結び目の玉飾り */
      b.addPolygon({
        id: 'sack_hi_l',
        z: 0.54,
        points: sampleClosedSpline([
          [82.0, 68.0], [90.0, 74.0], [84.0, 102.0], [90.0, 130.0], [80.0, 134.0], [68.0, 102.0]
        ], 4),
        fill: PAL.clothTrim,
        fill2: PAL.earthLight,
        opacity: 0.52,
        stroke: null,
        strokeWidth: 0,
        material: 'cloth',
        inflate: 0.24,
        maxRadius: 9,
        textureAngle: 1.57,
        inkRole: 'detail'
      });

      /* 4) 上下両端をきゅっと縛る麻紐と結び目 */
      b.addPolygon({
        id: 'tie_top',
        z: 0.64,
        points: roundedRectPolygon(79.0, 52.0, 36.0, 9.5, 4.0, 22),
        fill: PAL.clothWarm,
        fill2: PAL.clothWarm2,
        stroke: PAL.ink,
        strokeWidth: 1.8,
        material: 'cloth',
        inflate: 0.48,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'tie_top_knot',
        z: 0.65,
        points: circlePolygon(97.0, 56.8, 5.2, 18),
        fill: PAL.vermilion,
        fill2: PAL.clothWarm2,
        stroke: PAL.ink,
        strokeWidth: 1.3,
        material: 'cloth',
        inflate: 0.52,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'tie_bot',
        z: 0.66,
        points: roundedRectPolygon(79.0, 140.0, 36.0, 9.5, 4.0, 22),
        fill: PAL.clothWarm,
        fill2: PAL.clothWarm2,
        stroke: PAL.ink,
        strokeWidth: 1.8,
        material: 'cloth',
        inflate: 0.48,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'tie_bot_knot',
        z: 0.67,
        points: circlePolygon(97.0, 144.8, 5.2, 18),
        fill: PAL.vermilion,
        fill2: PAL.clothWarm2,
        stroke: PAL.ink,
        strokeWidth: 1.3,
        material: 'cloth',
        inflate: 0.52,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 袋の縦しわ・中央横帯の縫い目ポリライン */
      var folds = [
        [[86.0, 66.0], [74.0, 102.0], [86.0, 136.0]],
        [[108.0, 66.0], [120.0, 102.0], [108.0, 136.0]],
        [[97.0, 64.0], [97.0, 138.0]],
        [[66.0, 102.0], [97.0, 104.0], [128.0, 102.0]]
      ];
      for (var fi = 0; fi < folds.length; fi++) {
        b.addPolyline({
          id: 'sack_fold_' + fi,
          z: 0.76 + fi * 0.04,
          points: sampleOpenSpline(folds[fi], 4),
          taper: [0.7, 0.7],
          stroke: fi === 2 ? PAL.woodDark : PAL.earthDark,
          strokeWidth: fi === 2 ? 1.7 : 1.2,
          opacity: 0.74,
          material: 'cloth',
          carve: -0.32,
          inkRole: 'detail'
        });
      }

      return b.shapes;
    }
  });

  /* --------------------------------------------------------------------------
   * 23. 西（象形・単一シーン: 上部の木の小枝＋下に小枝や蔓を網目状に編んだ鳥の巣）
   * Stage 1 BBox: [57.0, 24.4, 143.0, 175.6] (縦長)
   * -------------------------------------------------------------------------- */
  P.registerChar('西', {
    meta: {
      grade: 2,
      group: 'nature',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '小枝や蔓を丸く網目状に編み上げた鳥の巣の形'
    },
    build: function () {
      var b = createBuilder('nishi_');

      /* 1) 上部：鳥の巣を支え渡る木の小枝と小さな若葉（y≈25..66） */
      var topTwig = ribbonFromSpine([
        [60.0, 44.0, 4.4],
        [100.0, 38.0, 5.2],
        [140.0, 44.0, 4.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'nest_top_twig',
        z: 0.16,
        points: topTwig.points,
        spine: topTwig.spine,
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

      /* 上枝から斜めに伸びる小枝と若葉 2 枚 */
      var upperBranch = ribbonFromSpine([
        [98.0, 38.0, 3.6],
        [114.0, 29.0, 2.8],
        [128.0, 26.0, 1.8]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.0 });
      b.addPolygon({
        id: 'nest_upper_branch',
        z: 0.22,
        points: upperBranch.points,
        spine: upperBranch.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'wood',
        inflate: 0.42,
        maxRadius: 6,
        textureAngle: -0.4,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'nest_leaf_l',
        z: 0.26,
        points: leafPolygon({ x: 74.0, y: 40.0, len: 22.0, width: 10.5, angleDeg: -145, bend: -2.0 }),
        fill: PAL.leafMid,
        fill2: PAL.leafDeep,
        stroke: PAL.ink,
        strokeWidth: 1.4,
        material: 'foliage',
        inflate: 0.40,
        maxRadius: 6,
        textureAngle: -2.4,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'nest_leaf_r',
        z: 0.28,
        points: leafPolygon({ x: 124.0, y: 38.0, len: 20.0, width: 9.5, angleDeg: -35, bend: 1.8 }),
        fill: PAL.leafFresh,
        fill2: PAL.leafMid,
        stroke: PAL.ink,
        strokeWidth: 1.4,
        material: 'foliage',
        inflate: 0.40,
        maxRadius: 6,
        textureAngle: -0.6,
        inkRole: 'detail'
      });

      /* 2) 下部：小枝や蔓を丸く網目状に編み上げた鳥の巣本体（x≈58..142, y≈56..175） */
      var nestOuter = sampleClosedSpline([
        [62.0, 74.0],
        [100.0, 58.0],
        [138.0, 74.0],
        [142.0, 122.0],
        [130.0, 162.0],
        [100.0, 174.5],
        [70.0, 162.0],
        [58.0, 122.0]
      ], 5);
      b.addPolygon({
        id: 'nest_bowl',
        z: 0.38,
        points: nestOuter,
        fill: PAL.earthLight,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.35,
        material: 'wood',
        inflate: 0.66,
        maxRadius: 18,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 巣の内側くぼみ（柔らかい草座の暗がり） */
      b.addPolygon({
        id: 'nest_hollow',
        z: 0.48,
        points: ellipsePolygon(100.0, 82.0, 29.0, 16.0, 0, 26),
        fill: PAL.earthDark,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 1.75,
        material: 'wood',
        inflate: 0.24,
        maxRadius: 10,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 巣縁を巻く太い編み込み蔓リング */
      var rimL = ribbonFromSpine([
        [62.0, 82.0, 5.4],
        [76.0, 96.0, 5.8],
        [100.0, 102.0, 6.2],
        [124.0, 96.0, 5.8],
        [138.0, 82.0, 5.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'nest_rim_weave',
        z: 0.56,
        points: rimL.points,
        spine: rimL.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodMid,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'wood',
        inflate: 0.50,
        maxRadius: 9,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 3) 網目状に交差する小枝・蔓の編み目ポリライン群（甲骨文「西」の格子網目に対応） */
      var weaves = [
        [[64.0, 114.0], [100.0, 122.0], [136.0, 114.0]],
        [[66.0, 138.0], [100.0, 146.0], [134.0, 138.0]],
        [[76.0, 158.0], [100.0, 164.0], [124.0, 158.0]],
        [[72.0, 100.0], [92.0, 134.0], [116.0, 164.0]],
        [[128.0, 100.0], [108.0, 134.0], [84.0, 164.0]],
        [[86.0, 102.0], [118.0, 136.0], [128.0, 154.0]],
        [[114.0, 102.0], [82.0, 136.0], [72.0, 154.0]]
      ];
      for (var wi = 0; wi < weaves.length; wi++) {
        b.addPolyline({
          id: 'nest_weave_' + wi,
          z: 0.66 + wi * 0.035,
          points: sampleOpenSpline(weaves[wi], 4),
          taper: [0.85, 0.70],
          stroke: wi < 3 ? PAL.woodDark : PAL.earthDark,
          strokeWidth: wi < 3 ? 1.55 : 1.3,
          opacity: 0.82,
          material: 'wood',
          carve: -0.35,
          inkRole: 'detail'
        });
      }

      /* 巣の縁ハイライト */
      b.addPolyline({
        id: 'nest_rim_hi',
        z: 0.94,
        points: sampleOpenSpline([[72.0, 92.0], [100.0, 98.0], [128.0, 92.0]], 4),
        taper: [0.55, 0.55],
        stroke: PAL.woodHi,
        strokeWidth: 1.35,
        opacity: 0.76,
        material: 'wood',
        carve: 0.28,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* --------------------------------------------------------------------------
   * 24. 南（象形・単一シーン: 上部の吊り紐・梁から下がる装飾釣鐘型青銅打楽器）
   * Stage 1 BBox: [66.6, 24.4, 133.4, 175.6] (スリム縦長)
   * -------------------------------------------------------------------------- */
  P.registerChar('南', {
    meta: {
      grade: 2,
      group: 'nature',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '上から吊るされた、装飾文様のある釣鐘型の青銅打楽器の形'
    },
    build: function () {
      var b = createBuilder('minami_');

      /* 1) 上部の吊り梁・吊り紐・鈕（ちゅう：吊り環）（y≈24..60） */
      var beam = ribbonFromSpine([
        [76.0, 32.0, 4.2],
        [100.0, 30.0, 4.8],
        [124.0, 32.0, 4.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'bell_beam',
        z: 0.16,
        points: beam.points,
        spine: beam.spine,
        fill: PAL.woodMid,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'wood',
        inflate: 0.46,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'main'
      });

      var loop = ribbonFromSpine([
        [100.0, 26.0, 4.0],
        [100.0, 44.0, 4.6],
        [100.0, 62.0, 5.4]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'bell_shank',
        z: 0.24,
        points: loop.points,
        spine: loop.spine,
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'gold',
        inflate: 0.50,
        maxRadius: 7,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 2) 釣鐘型の青銅打楽器本体（鐘・鎛）（x≈67..133, y≈56..175） */
      var bellBody = sampleClosedSpline([
        [80.0, 58.0],
        [100.0, 54.0],
        [120.0, 58.0],
        [126.0, 108.0],
        [133.0, 162.0],
        [118.0, 174.5],
        [100.0, 166.0],
        [82.0, 174.5],
        [67.0, 162.0],
        [74.0, 108.0]
      ], 5);
      b.addPolygon({
        id: 'bell_body',
        z: 0.38,
        points: bellBody,
        spine: [
          [100.0, 60.0, 18.0],
          [100.0, 114.0, 25.0],
          [100.0, 162.0, 30.0]
        ],
        fill: PAL.jade,
        fill2: PAL.mountainDark,
        stroke: PAL.ink,
        strokeWidth: 2.35,
        material: 'gold',
        inflate: 0.68,
        maxRadius: 18,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 鐘内部の暗い共鳴口 */
      b.addPolygon({
        id: 'bell_mouth_inner',
        z: 0.44,
        points: ellipsePolygon(100.0, 166.0, 24.0, 6.2, 0, 22),
        fill: PAL.inkDeep,
        fill2: PAL.mountainDark,
        stroke: PAL.ink,
        strokeWidth: 1.3,
        material: 'wood',
        inflate: 0.20,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 3) 青銅鐘の金彩篆帯と乳釘（突起飾り） */
      b.addPolygon({
        id: 'bell_band_top',
        z: 0.54,
        points: roundedRectPolygon(76.0, 74.0, 48.0, 9.5, 3.0, 22),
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
      b.addPolygon({
        id: 'bell_band_bot',
        z: 0.56,
        points: roundedRectPolygon(71.0, 134.0, 58.0, 10.5, 3.0, 22),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'gold',
        inflate: 0.38,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 乳釘（左右 2 列 × 2 段の丸突起） */
      var studs = [
        [84.0, 98.0], [116.0, 98.0], [82.0, 118.0], [118.0, 118.0]
      ];
      for (var si = 0; si < studs.length; si++) {
        b.addPolygon({
          id: 'bell_stud_' + si,
          z: 0.64 + si * 0.02,
          points: circlePolygon(studs[si][0], studs[si][1], 4.2, 16),
          fill: PAL.goldHi,
          fill2: PAL.gold2,
          stroke: PAL.ink,
          strokeWidth: 1.2,
          material: 'gold',
          inflate: 0.52,
          maxRadius: 4,
          textureAngle: 0,
          inkRole: 'detail'
        });
      }

      /* 中央の縦区画（鉦間）と金属光沢・文様ポリライン */
      b.addPolyline({
        id: 'bell_center_ridge',
        z: 0.78,
        points: [[100.0, 62.0], [100.0, 158.0]],
        taper: [0.85, 0.85],
        stroke: PAL.gold,
        strokeWidth: 2.0,
        opacity: 0.88,
        material: 'gold',
        carve: 0.30,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'bell_shine_l',
        z: 0.84,
        points: sampleOpenSpline([[82.0, 66.0], [77.0, 112.0], [74.0, 156.0]], 4),
        taper: [0.6, 0.35],
        stroke: PAL.waterFoam,
        strokeWidth: 1.4,
        opacity: 0.72,
        material: 'gold',
        carve: 0.28,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'bell_chevron',
        z: 0.90,
        points: [[76.0, 139.0], [88.0, 136.0], [100.0, 142.0], [112.0, 136.0], [124.0, 139.0]],
        taper: [0.75, 0.75],
        stroke: PAL.mountainDark,
        strokeWidth: 1.1,
        opacity: 0.76,
        material: 'gold',
        carve: -0.32,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* --------------------------------------------------------------------------
   * 25. 北（象形・単一シーン: 左向きと右向きの 2 人が中央で背中合わせに立つ姿）
   * Stage 1 BBox: [49.6, 26.3, 152.4, 175.6] (左右対称)
   * -------------------------------------------------------------------------- */
  P.registerChar('北', {
    meta: {
      grade: 2,
      group: 'nature',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '2 人の人が中央で背中合わせに立っている姿'
    },
    build: function () {
      var b = createBuilder('kita_');

      /* 左側：左を向いて立つ人（x≈50..98, y≈27..175） */
      addFittedLocal(b, 'kita_l_', [50.0, 27.0, 98.0, 175.0], function (tb) {
        rigs.humanSideRig(tb, {
          cx: 102.0,
          topY: 24.0,
          footY: 178.0,
          slim: 0.95,
          resting: false,
          zBase: 0.08,
          zSpan: 0.86
        });
      }, { keepAspect: false, maxStretch: 1.45, zRange: [0.06, 0.50] });

      /* 右側：右を向いて立つ人（flipX: true で中央で背中合わせ、x≈104..152, y≈27..175） */
      var rightTmp = createBuilder('kita_r_');
      rigs.humanSideRig(rightTmp, {
        cx: 102.0,
        topY: 24.0,
        footY: 178.0,
        slim: 0.95,
        resting: false,
        zBase: 0.08,
        zSpan: 0.86
      });
      /* 右側の人物は暖色系の衣にして 2 人の対比を鮮やかにする */
      for (var i = 0; i < rightTmp.shapes.length; i++) {
        var sh = rightTmp.shapes[i];
        if (sh.id.indexOf('robe_body') >= 0) {
          sh.fill = PAL.clothWarm;
          sh.fill2 = PAL.clothWarm2;
        } else if (sh.id.indexOf('arm_sleeve') >= 0) {
          sh.fill = PAL.sunPeach;
          sh.fill2 = PAL.clothWarm;
        }
      }
      b.addShapes(R.fitShapesToBox(rightTmp.shapes, [104.0, 27.0, 152.0, 175.0], {
        keepAspect: false,
        maxStretch: 1.45,
        flipX: true,
        zRange: [0.52, 0.96]
      }));

      return b.shapes;
    }
  });

  /* --------------------------------------------------------------------------
   * 26. 方（象形・単一シーン: 上部横木握り＋木柄＋足かけ＋刃先の古代農具すき・耜）
   * Stage 1 BBox: [72.8, 40.7, 122.4, 180.0] (スリム縦長・w <= 82 && h >= 100)
   * -------------------------------------------------------------------------- */
  P.registerChar('方', {
    meta: {
      grade: 2,
      group: 'nature',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '柄と斜めの手掛け・足掛け横木、二股に分かれる鋭い鋤先を備えた農具のすき（耜）の形'
    },
    build: function () {
      var b = createBuilder('kata_');

      /* 1) 足元の土影（glow） */
      b.addPolygon({
        id: 'plow_shadow',
        z: 0.04,
        points: ellipsePolygon(96.0, 178.0, 24.0, 4.8, 0, 20),
        fill: PAL.earthShadow,
        fill2: PAL.woodDark,
        opacity: 0.24,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.12,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 2) 上部の非対称な手掛け横木＋左右の止め突起（甲骨文「方」上部横木骨格、x≈76..120, y≈50..92） */
      var topCrossBar = ribbonFromSpine([
        [77.0, 66.0, 4.6],
        [98.0, 63.0, 5.2],
        [118.0, 68.0, 4.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'plow_cross_bar',
        z: 0.22,
        points: topCrossBar.points,
        spine: topCrossBar.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodMid,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'wood',
        inflate: 0.50,
        maxRadius: 8,
        textureAngle: 0.08,
        inkRole: 'main'
      });
      /* 左端の上向き手掛け突起 */
      var gripPegL = ribbonFromSpine([
        [78.0, 74.0, 3.6],
        [77.5, 62.0, 3.8],
        [79.0, 51.0, 2.6]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.5 });
      b.addPolygon({
        id: 'plow_peg_l',
        z: 0.26,
        points: gripPegL.points,
        spine: gripPegL.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 1.7,
        material: 'wood',
        inflate: 0.44,
        maxRadius: 6,
        textureAngle: 1.57,
        inkRole: 'main'
      });
      /* 右端の上下へ伸びる非対称止め木（甲骨文右端の縦弧） */
      var gripPegR = ribbonFromSpine([
        [118.0, 50.0, 2.8],
        [119.0, 70.0, 4.0],
        [117.5, 92.0, 2.8]
      ], { samplesPerSeg: 4, capStart: 'pointed', capEnd: 'pointed', tipStartLen: 2.2, tipEndLen: 2.8 });
      b.addPolygon({
        id: 'plow_peg_r',
        z: 0.28,
        points: gripPegR.points,
        spine: gripPegR.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 1.75,
        material: 'wood',
        inflate: 0.46,
        maxRadius: 6,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 3) 中央を縦〜やや斜めに貫く頑丈な木柄（x≈98, y≈42 → x≈97, y≈126） */
      var shaft = ribbonFromSpine([
        [98.0, 42.0, 4.2],
        [98.5, 86.0, 5.2],
        [97.0, 128.0, 5.6]
      ], { samplesPerSeg: 4, capStart: 'pointed', capEnd: 'round', tipStartLen: 2.5 });
      b.addPolygon({
        id: 'plow_shaft',
        z: 0.36,
        points: shaft.points,
        spine: shaft.spine,
        fill: PAL.woodMid,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'wood',
        inflate: 0.56,
        maxRadius: 9,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 4) 下方で非対称に二股へ分かれる鋭い鋤先（左斜めの足掛け・補助土起こし股＋下へ鋭く湾曲する主鋤刃） */
      /* 左斜め下へ張り出す補助鋤先・土起こし股（甲骨文の左への斜め突起） */
      var sideTine = ribbonFromSpine([
        [97.0, 114.0, 4.8],
        [86.5, 128.0, 4.4],
        [77.0, 144.0, 2.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 3.5 });
      b.addPolygon({
        id: 'plow_side_tine',
        z: 0.46,
        points: sideTine.points,
        spine: sideTine.spine,
        fill: PAL.silver,
        fill2: PAL.stoneMid,
        stroke: PAL.ink,
        strokeWidth: 1.95,
        material: 'gold',
        inflate: 0.50,
        maxRadius: 7,
        textureAngle: 2.1,
        inkRole: 'main'
      });

      /* 下端へ長く鋭く湾曲して土を深く切り裂く主鋤先刃（x≈85..104, y≈120..179） */
      var mainBlade = sampleClosedSpline([
        [93.0, 120.0],
        [104.5, 124.0],
        [103.0, 148.0],
        [96.0, 168.0],
        [86.5, 179.0],
        [87.5, 160.0],
        [91.0, 138.0]
      ], 4);
      b.addPolygon({
        id: 'plow_main_blade',
        z: 0.54,
        points: mainBlade,
        fill: PAL.silver,
        fill2: PAL.stoneMid,
        stroke: PAL.ink,
        strokeWidth: 2.15,
        material: 'gold',
        inflate: 0.56,
        maxRadius: 9,
        textureAngle: 1.72,
        inkRole: 'main'
      });

      /* 5) 横木・鋤先を柄へ固く結ぶ革紐縛り（2 箇所） */
      b.addPolygon({
        id: 'plow_lash_top',
        z: 0.66,
        points: roundedRectPolygon(91.0, 57.5, 14.5, 12.0, 3.2, 18),
        fill: PAL.clothWarm,
        fill2: PAL.clothWarm2,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'cloth',
        inflate: 0.44,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'plow_lash_bot',
        z: 0.70,
        points: roundedRectPolygon(90.0, 113.0, 15.5, 13.0, 3.5, 18),
        fill: PAL.clothWarm,
        fill2: PAL.clothWarm2,
        stroke: PAL.ink,
        strokeWidth: 1.55,
        material: 'cloth',
        inflate: 0.46,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 6) 柄の木目・革紐クロス・鍛造鋤先の光沢ポリライン */
      b.addPolyline({
        id: 'plow_grain',
        z: 0.78,
        points: [[96.5, 48.0], [96.5, 110.0]],
        taper: [0.7, 0.45],
        stroke: PAL.woodHi,
        strokeWidth: 1.25,
        opacity: 0.76,
        material: 'wood',
        carve: 0.25,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'plow_lash_cross',
        z: 0.82,
        points: [[92.0, 115.0], [103.5, 124.0]],
        taper: [0.8, 0.8],
        stroke: PAL.woodDark,
        strokeWidth: 1.15,
        opacity: 0.78,
        material: 'cloth',
        carve: -0.30,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'plow_blade_hi',
        z: 0.88,
        points: sampleOpenSpline([[99.5, 130.0], [97.5, 152.0], [89.5, 173.0]], 3),
        taper: [0.7, 0.3],
        stroke: PAL.white,
        strokeWidth: 1.35,
        opacity: 0.90,
        material: 'gold',
        carve: 0.34,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* --------------------------------------------------------------------------
   * 27. 海（形声・赤青2部品: 意符「氵（3 条の豊かな海流リボン＋白波筋）」＋音符「毎（髪飾りをつけてひざまずく母）」）
   * Stage 1 BBox: [37.5, 26.7, 162.5, 173.3]
   *   semantic: [37.5, 35.7, 100.1, 162.8], phonetic: [93.4, 26.7, 162.5, 173.3]
   * -------------------------------------------------------------------------- */
  P.registerChar('海', {
    meta: {
      grade: 2,
      group: 'nature',
      kind: 'phono-semantic',
      stage1Label: '金文',
      officialMemo: '豊かな海流を表す「氵」と、頭上に立派な髪飾りをつけてひざまずく母「毎」を合わせた字'
    },
    phonoParts: function () {
      /* 意符：氵（金文左半分の縦に長くうねり流れる 3 条の豊かな海流リボン＋白波筋） */
      var semB = createBuilder('umi_sem_');
      addFittedLocal(semB, 'umi_riv_', [38.0, 36.0, 98.5, 162.5], function (tb) {
        drawThreeStreamRivers(tb, { sea: true });
      }, { keepAspect: false, maxStretch: 1.65, zRange: [0.10, 0.88] });

      /* 音符：每（刷新済み womanKneelRig：breasts + hairPin で頭上に大きな髪飾りをつけ横向きにひざまずく母） */
      var phoB = createBuilder('umi_pho_');
      R.womanKneelRig(phoB, {
        idPrefix: 'mai_wmn_',
        box: [94.0, 27.0, 162.0, 173.0],
        breasts: true,
        hairPin: true,
        keepAspect: false,
        maxStretch: 1.45,
        zRange: [0.12, 0.92]
      });

      return [
        { role: 'semantic', part: '氵', scene: semB.shapes },
        { role: 'phonetic', part: '毎', scene: phoB.shapes }
      ];
    }
  });

  /* --------------------------------------------------------------------------
   * 28. 晴（形声・赤青2部品: 意符「日」＋音符「青（上段の若草「生」＋下段の井戸枠と丹砂「丹」）」）
   * Stage 1 BBox: [10.0, 12.0, 190.0, 188.0]
   *   semantic: [10.0, 47.4, 86.0, 152.6], phonetic: [88.1, 12.0, 190.0, 188.0]
   * -------------------------------------------------------------------------- */
  P.registerChar('晴', {
    meta: {
      grade: 2,
      group: 'nature',
      kind: 'phono-semantic',
      stage1Label: '小篆',
      officialMemo: '太陽「日」と、若草「生」＋井戸の丹砂「丹」からなる「青」を合わせた字'
    },
    phonoParts: function (opts) {
      var seed = (opts && opts.seed) || 2028;
      var semB = createBuilder('hare_sem_');
      /* 意符：日（左中段の太陽） */
      rigs.sunRig(semB, {
        cx: 48.0,
        cy: 100.0,
        rOuter: 20.0,
        rInner: 15.2,
        rCore: 7.2,
        rayRx: 37.0,
        rayRy: 51.5,
        rayCount: 12,
        zBase: 0.06,
        zSpan: 0.88
      });

      /* 音符：青（上段：芽吹く若草「生」、下段：井戸枠と丹砂「丹」） */
      var phoB = createBuilder('hare_pho_');
      addFittedLocal(phoB, 'hare_sheng_', [90.0, 12.5, 188.0, 96.0], function (tb) {
        drawSproutSheng(tb, seed);
      }, { keepAspect: false, maxStretch: 1.45, zRange: [0.08, 0.50] });

      addFittedLocal(phoB, 'hare_dan_', [90.0, 100.0, 189.0, 187.5], function (tb) {
        drawCinnabarWellDan(tb);
      }, { keepAspect: false, maxStretch: 1.45, zRange: [0.54, 0.96] });

      return [
        { role: 'semantic', part: '日', scene: semB.shapes },
        { role: 'phonetic', part: '青', scene: phoB.shapes }
      ];
    }
  });
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
