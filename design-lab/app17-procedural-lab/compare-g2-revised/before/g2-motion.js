/* ============================================================================
 * 漢字の成り立ち（app17）小 2 プロシージャル造形：うごき・つくる（g2-motion.js）
 * ----------------------------------------------------------------------------
 * 担当（うごき・つくる 26 字）:
 *   行・走・歩・止・道・通・遠・近・週・来・帰・後・前・引・切・分・作・用・売・買・
 *   合・会・交・回・活・当
 * - Stage 1 古文字の実際の骨格・傾き・向き・配置と公式成り立ち解説から一から造形
 * - 形声赤青 2 部品分離対象 6 字（道・通・近・切・活・当）は
 *   phonoParts（semantic / phonetic）で登録
 * - 単色古文字 20 字（遠・週・作を含む）は単一シーン build で登録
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
  var leafPolygon = geom.leafPolygon;
  var teardropPolygon = geom.teardropPolygon;

  /* 古代図鑑トーンの補助パレット（全 8 画風で映える #rrggbb 定義） */
  var EXTRA = {
    roadSand: '#d9c099',
    roadSand2: '#ad8d62',
    roadEdge: '#8a7a68',
    roadEdge2: '#5c5043',
    bronzeLight: '#8ca69e',
    bronzeMid: '#55726b',
    bronzeDark: '#304540',
    bronzeHi: '#cde0da',
    clayLight: '#c88057',
    clayMid: '#945435',
    clayDark: '#5e331e',
    clayHi: '#e6b292',
    wheatGold: '#e7bd54',
    wheatGold2: '#b68426',
    wheatHi: '#f9e39d',
    strawLight: '#d9bb7c',
    strawDark: '#94743c',
    silkCream: '#f6ead6',
    silkCream2: '#cfb896',
    silkRose: '#d27c68',
    silkRose2: '#944a3b',
    indigo: '#456f94',
    indigo2: '#274766',
    indigoLight: '#7fa7c7',
    steelHi: '#eef4f8',
    woodCut: '#ecd3ab',
    woodCut2: '#cfa875',
    steamGlow: '#eef7fc',
    ropeLight: '#cfa772',
    ropeDark: '#876036'
  };

  /* 共通部品: 小篆「辵（辶）」左列縦型（上＝道筋彳、下＝足あと止）を任意枠へ描く補助 */
  function drawZhiColumn(b, idPfx, xL, xR, yT, yB, zBase) {
    var w = xR - xL;
    var h = yB - yT;
    var cx = (xL + xR) * 0.5;
    function X(f) { return xL + w * f; }
    function Y(f) { return yT + h * f; }
    var zb = zBase !== undefined ? zBase : 0.16;

    /* 上半分の縦くねり道筋（彳の3段分岐） */
    var roadSpine = ribbonFromSpine([
      [X(0.46), Y(0.03), Math.max(3.6, w * 0.13)],
      [X(0.76), Y(0.16), Math.max(4.0, w * 0.15)],
      [X(0.48), Y(0.32), Math.max(4.2, w * 0.15)],
      [X(0.72), Y(0.46), Math.max(4.2, w * 0.15)],
      [X(0.44), Y(0.60), Math.max(4.4, w * 0.16)]
    ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
    b.addPolygon({
      id: idPfx + 'road_main',
      z: zb + 0.02,
      points: roadSpine.points,
      spine: roadSpine.spine,
      fill: EXTRA.roadSand,
      fill2: PAL.earthMid,
      stroke: PAL.ink,
      strokeWidth: 2.0,
      material: 'wood',
      inflate: 0.44,
      maxRadius: 9,
      textureAngle: 1.57,
      inkRole: 'main'
    });

    /* 左外へ開く分岐小道 2 本 */
    var br1 = ribbonFromSpine([
      [X(0.14), Y(0.24), Math.max(2.6, w * 0.09)],
      [X(0.42), Y(0.18), Math.max(3.0, w * 0.11)],
      [X(0.70), Y(0.15), Math.max(2.8, w * 0.10)]
    ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
    b.addPolygon({
      id: idPfx + 'road_br1',
      z: zb + 0.04,
      points: br1.points,
      spine: br1.spine,
      fill: PAL.earthLight,
      fill2: PAL.earthMid,
      stroke: PAL.ink,
      strokeWidth: 1.65,
      material: 'wood',
      inflate: 0.36,
      maxRadius: 6,
      textureAngle: -0.25,
      inkRole: 'main'
    });

    var br2 = ribbonFromSpine([
      [X(0.12), Y(0.50), Math.max(2.8, w * 0.10)],
      [X(0.44), Y(0.42), Math.max(3.2, w * 0.11)],
      [X(0.76), Y(0.39), Math.max(2.8, w * 0.10)]
    ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
    b.addPolygon({
      id: idPfx + 'road_br2',
      z: zb + 0.06,
      points: br2.points,
      spine: br2.spine,
      fill: PAL.earthLight,
      fill2: PAL.earthMid,
      stroke: PAL.ink,
      strokeWidth: 1.65,
      material: 'wood',
      inflate: 0.36,
      maxRadius: 6,
      textureAngle: -0.22,
      inkRole: 'main'
    });

    /* 下半分の大地・足元の接地路帯 */
    var footBase = ribbonFromSpine([
      [X(0.12), Y(0.95), Math.max(3.4, w * 0.12)],
      [X(0.52), Y(0.96), Math.max(3.8, w * 0.13)],
      [X(0.92), Y(0.95), Math.max(3.4, w * 0.12)]
    ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
    b.addPolygon({
      id: idPfx + 'foot_ground',
      z: zb + 0.08,
      points: footBase.points,
      spine: footBase.spine,
      fill: PAL.earthMid,
      fill2: PAL.earthDark,
      stroke: PAL.ink,
      strokeWidth: 1.75,
      material: 'wood',
      inflate: 0.38,
      maxRadius: 7,
      textureAngle: 0,
      inkRole: 'main'
    });

    /* 下半分の歩く足あと「止」（3 本指と甲・かかと） */
    var sole = sampleClosedSpline([
      [X(0.24), Y(0.68)],
      [X(0.56), Y(0.64)],
      [X(0.84), Y(0.72)],
      [X(0.80), Y(0.90)],
      [X(0.52), Y(0.95)],
      [X(0.22), Y(0.90)]
    ], 4);
    b.addPolygon({
      id: idPfx + 'foot_sole',
      z: zb + 0.12,
      points: sole,
      fill: PAL.skin,
      fill2: PAL.skin2,
      stroke: PAL.ink,
      strokeWidth: 1.9,
      material: 'skin',
      inflate: 0.54,
      maxRadius: 9,
      textureAngle: 1.57,
      inkRole: 'main'
    });

    var toes = [
      { id: 't1', sx: 0.24, sy: 0.72, ex: 0.20, ey: 0.57, r: Math.max(2.6, w * 0.09) },
      { id: 't2', sx: 0.52, sy: 0.68, ex: 0.54, ey: 0.52, r: Math.max(2.8, w * 0.10) },
      { id: 't3', sx: 0.78, sy: 0.73, ex: 0.84, ey: 0.61, r: Math.max(2.4, w * 0.085) }
    ];
    for (var ti = 0; ti < toes.length; ti++) {
      var tt = toes[ti];
      var tr = ribbonFromSpine([
        [X(tt.sx), Y(tt.sy), tt.r],
        [X(tt.ex), Y(tt.ey), tt.r * 0.82]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: idPfx + tt.id,
        z: zb + 0.14 + ti * 0.015,
        points: tr.points,
        spine: tr.spine,
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 1.55,
        material: 'skin',
        inflate: 0.46,
        maxRadius: 5,
        textureAngle: 1.57,
        inkRole: 'main'
      });
    }

    /* 踏み跡ハイライト・敷石 */
    b.addPolyline({
      id: idPfx + 'track_hi',
      z: zb + 0.22,
      points: sampleOpenSpline([[X(0.48), Y(0.08)], [X(0.72), Y(0.18)], [X(0.50), Y(0.34)], [X(0.66), Y(0.48)]], 3),
      taper: [0.6, 0.3],
      stroke: PAL.woodHi,
      strokeWidth: 1.15,
      opacity: 0.72,
      material: 'wood',
      carve: 0.22,
      inkRole: 'detail'
    });
    b.addPolygon({
      id: idPfx + 'stone_dot',
      z: zb + 0.24,
      points: ellipsePolygon(cx, Y(0.84), Math.max(3.6, w * 0.11), 3.0, -0.1, 16),
      fill: PAL.skinHi,
      fill2: PAL.skin,
      opacity: 0.65,
      stroke: null,
      strokeWidth: 0,
      material: 'skin',
      inflate: 0.24,
      maxRadius: 4,
      textureAngle: 0,
      inkRole: 'detail'
    });
  }

  /* ==========================================================================
   * 1. 行（象形・甲骨文：四方に交わる十字路・交差点を上から見た形）
   * Stage 1 BBox: [48.3, 23.3, 151.8, 176.7] (103.5×153.4) 中心 (100.1, 100.0)
   * ========================================================================== */
  P.registerChar('行', {
    meta: {
      grade: 2,
      group: 'motion',
      kind: 'picto',
      stage1Label: '甲骨文',
      officialMemo: '道が四方に交わる十字路（交差点）を上から見た形。人々が行き交う道'
    },
    build: function () {
      var b = createBuilder('iko_');

      /* 交差点中央の淡い土ぼこり影（glow） */
      b.addPolygon({
        id: 'cross_glow',
        z: 0.04,
        points: ellipsePolygon(100.0, 100.0, 44.0, 62.0, 0, 24),
        fill: PAL.earthShadow,
        fill2: PAL.earthDark,
        opacity: 0.16,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.14,
        maxRadius: 16,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 十字に交差する踏み固められた土道（縦道＋横道） */
      b.addPolygon({
        id: 'road_ns',
        z: 0.12,
        points: roundedRectPolygon(81.0, 25.0, 38.0, 150.0, 10.0, 32),
        fill: EXTRA.roadSand,
        fill2: PAL.earthLight,
        stroke: PAL.inkSoft,
        strokeWidth: 1.4,
        material: 'wood',
        inflate: 0.26,
        maxRadius: 14,
        textureAngle: 1.57,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'road_ew',
        z: 0.16,
        points: roundedRectPolygon(49.5, 84.0, 101.0, 34.0, 9.0, 30),
        fill: EXTRA.roadSand,
        fill2: PAL.earthLight,
        stroke: PAL.inkSoft,
        strokeWidth: 1.4,
        material: 'wood',
        inflate: 0.26,
        maxRadius: 14,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 交差点中央の丸い踏み固め広場と轍 */
      b.addPolygon({
        id: 'cross_hub',
        z: 0.22,
        points: ellipsePolygon(100.0, 101.0, 24.0, 20.0, 0, 24),
        fill: PAL.woodHi,
        fill2: EXTRA.roadSand,
        opacity: 0.85,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.22,
        maxRadius: 12,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 甲骨文「行」の 4 つの角カーブ（左上・右上・左下・右下）を石縁・路肩土手で造形 */
      var cornerTL = ribbonFromSpine([
        [81.0, 26.0, 6.2],
        [78.0, 52.0, 6.8],
        [67.0, 72.0, 7.2],
        [51.5, 84.0, 6.2]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'curb_tl',
        z: 0.42,
        points: cornerTL.points,
        spine: cornerTL.spine,
        fill: PAL.stoneLight,
        fill2: PAL.stoneDark,
        stroke: PAL.ink,
        strokeWidth: 2.3,
        material: 'wood',
        inflate: 0.56,
        maxRadius: 10,
        textureAngle: 0.9,
        inkRole: 'main'
      });

      var cornerTR = ribbonFromSpine([
        [119.0, 26.0, 6.2],
        [122.0, 52.0, 6.8],
        [133.0, 72.0, 7.2],
        [148.5, 84.0, 6.2]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'curb_tr',
        z: 0.44,
        points: cornerTR.points,
        spine: cornerTR.spine,
        fill: PAL.stoneLight,
        fill2: PAL.stoneDark,
        stroke: PAL.ink,
        strokeWidth: 2.3,
        material: 'wood',
        inflate: 0.56,
        maxRadius: 10,
        textureAngle: 2.2,
        inkRole: 'main'
      });

      var cornerBL = ribbonFromSpine([
        [51.5, 118.0, 6.2],
        [72.0, 121.0, 7.2],
        [79.0, 146.0, 6.8],
        [78.0, 174.0, 6.0]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'curb_bl',
        z: 0.46,
        points: cornerBL.points,
        spine: cornerBL.spine,
        fill: PAL.stoneLight,
        fill2: PAL.stoneDark,
        stroke: PAL.ink,
        strokeWidth: 2.3,
        material: 'wood',
        inflate: 0.56,
        maxRadius: 10,
        textureAngle: 1.5,
        inkRole: 'main'
      });

      var cornerBR = ribbonFromSpine([
        [148.5, 118.0, 6.2],
        [128.0, 121.0, 7.2],
        [121.0, 146.0, 6.8],
        [122.0, 174.0, 6.0]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'curb_br',
        z: 0.48,
        points: cornerBR.points,
        spine: cornerBR.spine,
        fill: PAL.stoneLight,
        fill2: PAL.stoneDark,
        stroke: PAL.ink,
        strokeWidth: 2.3,
        material: 'wood',
        inflate: 0.56,
        maxRadius: 10,
        textureAngle: 1.6,
        inkRole: 'main'
      });

      /* 四隅の路肩脇に添える草むら・道標石 */
      var bushes = [
        { id: 'bush_tl', cx: 60.0, cy: 56.0, rx: 8.5, ry: 6.5, rot: -25 },
        { id: 'bush_tr', cx: 140.0, cy: 56.0, rx: 8.5, ry: 6.5, rot: 25 },
        { id: 'bush_bl', cx: 61.0, cy: 144.0, rx: 8.0, ry: 6.5, rot: 20 },
        { id: 'bush_br', cx: 139.0, cy: 144.0, rx: 8.0, ry: 6.5, rot: -20 }
      ];
      for (var bi = 0; bi < bushes.length; bi++) {
        var bs = bushes[bi];
        b.addPolygon({
          id: bs.id,
          z: 0.56 + bi * 0.015,
          points: organicBlob({ cx: bs.cx, cy: bs.cy, rx: bs.rx, ry: bs.ry, rotDeg: bs.rot, points: 20, seed: 11 + bi }),
          fill: PAL.leafMid,
          fill2: PAL.leafDeep2,
          stroke: PAL.ink,
          strokeWidth: 1.45,
          material: 'foliage',
          inflate: 0.44,
          maxRadius: 7,
          textureAngle: 0,
          inkRole: 'detail'
        });
      }

      /* 路上の敷石と行き交う車輪の轍・足跡線 */
      var pavers = [
        { cx: 100.0, cy: 48.0, rx: 6.2, ry: 3.4 },
        { cx: 99.5, cy: 152.0, rx: 6.2, ry: 3.4 },
        { cx: 66.0, cy: 101.0, rx: 4.5, ry: 5.5 },
        { cx: 134.0, cy: 101.0, rx: 4.5, ry: 5.5 }
      ];
      for (var pi = 0; pi < pavers.length; pi++) {
        var pv = pavers[pi];
        b.addPolygon({
          id: 'paver_' + pi,
          z: 0.64 + pi * 0.01,
          points: ellipsePolygon(pv.cx, pv.cy, pv.rx, pv.ry, 0, 18),
          fill: PAL.earthLight,
          fill2: PAL.earthMid,
          stroke: PAL.inkSoft,
          strokeWidth: 1.15,
          material: 'wood',
          inflate: 0.30,
          maxRadius: 5,
          textureAngle: 0,
          inkRole: 'detail'
        });
      }

      var ruts = [
        [[94.0, 32.0], [94.0, 96.0], [94.0, 168.0]],
        [[106.0, 32.0], [106.0, 96.0], [106.0, 168.0]],
        [[56.0, 95.0], [100.0, 95.0], [144.0, 95.0]],
        [[56.0, 107.0], [100.0, 107.0], [144.0, 107.0]]
      ];
      for (var ri = 0; ri < ruts.length; ri++) {
        b.addPolyline({
          id: 'rut_' + ri,
          z: 0.74 + ri * 0.015,
          points: sampleOpenSpline(ruts[ri], 4),
          taper: [0.55, 0.55],
          stroke: PAL.earthMid,
          strokeWidth: 1.1,
          opacity: 0.62,
          material: 'wood',
          carve: -0.25,
          inkRole: 'detail'
        });
      }

      /* 石縁の頂部ハイライト */
      b.addPolyline({
        id: 'curb_hi_tl',
        z: 0.84,
        points: sampleOpenSpline([[79.0, 34.0], [74.0, 56.0], [58.0, 79.0]], 4),
        taper: [0.55, 0.35],
        stroke: PAL.white,
        strokeWidth: 1.15,
        opacity: 0.72,
        material: 'wood',
        carve: 0.24,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'curb_hi_tr',
        z: 0.86,
        points: sampleOpenSpline([[121.0, 34.0], [126.0, 56.0], [142.0, 79.0]], 4),
        taper: [0.55, 0.35],
        stroke: PAL.white,
        strokeWidth: 1.15,
        opacity: 0.72,
        material: 'wood',
        carve: 0.24,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 2. 走（会意・小篆：両腕を大きく振って駆ける人「夭」＋大地を蹴る足「止」）
   * Stage 1 BBox: [48.0, 24.4, 152.0, 175.6] (104.0×151.2) 中心 (100.0, 100.0)
   * ========================================================================== */
  P.registerChar('走', {
    meta: {
      grade: 2,
      group: 'motion',
      kind: 'compound',
      stage1Label: '小篆',
      officialMemo: '両腕を大きく振って駆ける人（夭）と、足（止）を合わせた形。力強く走る姿'
    },
    build: function () {
      var b = createBuilder('has_');

      /* 蹴り出す足元の土煙影（glow） */
      b.addPolygon({
        id: 'run_dust_glow',
        z: 0.04,
        points: ellipsePolygon(102.0, 171.0, 44.0, 7.0, 0.06, 24),
        fill: PAL.earthShadow,
        fill2: PAL.earthDark,
        opacity: 0.22,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.14,
        maxRadius: 12,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 下段：小篆「止」の右下へ力強く蹴り抜ける大地ライン */
      var kickGround = ribbonFromSpine([
        [72.0, 155.0, 5.4],
        [108.0, 158.0, 5.8],
        [149.0, 171.0, 4.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 4.0 });
      b.addPolygon({
        id: 'kick_ground',
        z: 0.18,
        points: kickGround.points,
        spine: kickGround.spine,
        fill: PAL.earthMid,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'wood',
        inflate: 0.44,
        maxRadius: 9,
        textureAngle: 0.2,
        inkRole: 'main'
      });

      /* 下段：大地を踏み蹴る素足「止」（左から斜めに上がる甲＋3本指＋かかと） */
      var footSole = sampleClosedSpline([
        [74.0, 118.0],
        [100.0, 108.0],
        [124.0, 120.0],
        [122.0, 148.0],
        [98.0, 156.0],
        [72.0, 150.0]
      ], 4);
      b.addPolygon({
        id: 'run_foot_sole',
        z: 0.30,
        points: footSole,
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'skin',
        inflate: 0.60,
        maxRadius: 12,
        textureAngle: 1.4,
        inkRole: 'main'
      });

      var toeL = ribbonFromSpine([
        [76.0, 126.0, 5.6],
        [63.0, 122.0, 5.0],
        [52.0, 125.0, 4.2]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'run_foot_toe_l',
        z: 0.34,
        points: toeL.points,
        spine: toeL.spine,
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 1.85,
        material: 'skin',
        inflate: 0.50,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'main'
      });

      var toeM = ribbonFromSpine([
        [96.0, 118.0, 6.2],
        [96.0, 102.0, 5.6],
        [97.0, 94.0, 4.8]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'run_foot_toe_m',
        z: 0.36,
        points: toeM.points,
        spine: toeM.spine,
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 1.85,
        material: 'skin',
        inflate: 0.50,
        maxRadius: 7,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      var toeR = ribbonFromSpine([
        [114.0, 120.0, 5.6],
        [124.0, 122.0, 5.2],
        [128.0, 134.0, 4.4]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'run_foot_toe_r',
        z: 0.38,
        points: toeR.points,
        spine: toeR.spine,
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 1.85,
        material: 'skin',
        inflate: 0.50,
        maxRadius: 7,
        textureAngle: 1.2,
        inkRole: 'main'
      });

      /* 上段：大きく前後に振り広げた両腕アーチ（小篆「夭」の大きな左右腕） */
      var armsRibbon = ribbonFromSpine([
        [50.5, 92.0, 5.2],
        [72.0, 74.0, 6.4],
        [98.0, 68.0, 7.2],
        [126.0, 74.0, 6.4],
        [148.5, 94.0, 5.0]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'runner_arms',
        z: 0.48,
        points: armsRibbon.points,
        spine: armsRibbon.spine,
        fill: PAL.cloth,
        fill2: PAL.cloth2,
        stroke: PAL.ink,
        strokeWidth: 2.15,
        material: 'cloth',
        inflate: 0.54,
        maxRadius: 10,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 左右の手先（握りこぶし） */
      b.addPolygon({
        id: 'hand_l',
        z: 0.52,
        points: circlePolygon(51.0, 93.0, 5.6, 18),
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 1.65,
        material: 'skin',
        inflate: 0.48,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'hand_r',
        z: 0.53,
        points: circlePolygon(147.5, 95.0, 5.6, 18),
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 1.65,
        material: 'skin',
        inflate: 0.48,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 駆ける人の上半身・古代の上衣と腰帯 */
      var torsoPts = sampleClosedSpline([
        [88.0, 56.0],
        [108.0, 56.0],
        [114.0, 82.0],
        [108.0, 102.0],
        [88.0, 102.0],
        [83.0, 82.0]
      ], 4);
      b.addPolygon({
        id: 'runner_torso',
        z: 0.58,
        points: torsoPts,
        fill: PAL.clothWarm,
        fill2: PAL.clothWarm2,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'cloth',
        inflate: 0.60,
        maxRadius: 12,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 後ろへなびく帯と裾 */
      var sash = ribbonFromSpine([
        [84.0, 92.0, 4.0],
        [98.0, 94.0, 4.4],
        [114.0, 91.0, 3.8]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'runner_sash',
        z: 0.63,
        points: sash.points,
        spine: sash.spine,
        fill: PAL.clothTrim,
        fill2: PAL.clothTrim2,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'cloth',
        inflate: 0.40,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 小篆「夭」の前傾して駆ける人物の頭部・結い髪と後ろへなびく鉢巻 */
      var headHair = sampleClosedSpline([
        [98.0, 26.0],
        [114.0, 26.5],
        [122.0, 38.0],
        [116.0, 50.0],
        [102.0, 46.0],
        [94.0, 36.0]
      ], 4);
      b.addPolygon({
        id: 'runner_hair',
        z: 0.68,
        points: headHair,
        fill: PAL.hair,
        fill2: PAL.hair2,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'hair',
        inflate: 0.56,
        maxRadius: 10,
        textureAngle: 0.5,
        inkRole: 'main'
      });

      b.addPolygon({
        id: 'runner_head',
        z: 0.72,
        points: ellipsePolygon(98.5, 45.5, 11.2, 11.2, -0.15, 22),
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'skin',
        inflate: 0.62,
        maxRadius: 10,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 後ろへなびく髪束と額の鉢巻（小篆「夭」の上端左への反りに一致） */
      var headband = ribbonFromSpine([
        [102.0, 35.0, 3.2],
        [84.0, 44.0, 3.0],
        [68.0, 55.0, 2.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.8 });
      b.addPolygon({
        id: 'runner_ribbon',
        z: 0.76,
        points: headband.points,
        spine: headband.spine,
        fill: PAL.cloth,
        fill2: PAL.cloth2,
        stroke: PAL.ink,
        strokeWidth: 1.45,
        material: 'cloth',
        inflate: 0.38,
        maxRadius: 5,
        textureAngle: -0.5,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'runner_headband_wrap',
        z: 0.78,
        points: roundedRectPolygon(89.0, 35.0, 21.0, 5.2, 2.4, 16),
        fill: PAL.vermilion,
        fill2: PAL.vermilion2,
        stroke: PAL.ink,
        strokeWidth: 1.3,
        material: 'cloth',
        inflate: 0.36,
        maxRadius: 4,
        textureAngle: -0.15,
        inkRole: 'detail'
      });

      /* 疾走の衣しわ・足裏アーチ・風切り線 */
      b.addPolyline({
        id: 'sleeve_fold_l',
        z: 0.82,
        points: sampleOpenSpline([[60.0, 84.0], [74.0, 74.0], [88.0, 71.0]], 3),
        taper: [0.6, 0.3],
        stroke: PAL.clothLight,
        strokeWidth: 1.25,
        opacity: 0.75,
        material: 'cloth',
        carve: 0.25,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'sleeve_fold_r',
        z: 0.84,
        points: sampleOpenSpline([[110.0, 71.0], [126.0, 76.0], [140.0, 88.0]], 3),
        taper: [0.6, 0.3],
        stroke: PAL.clothLight,
        strokeWidth: 1.25,
        opacity: 0.75,
        material: 'cloth',
        carve: 0.25,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'foot_arch',
        z: 0.86,
        points: sampleOpenSpline([[84.0, 128.0], [98.0, 136.0], [112.0, 146.0]], 3),
        taper: [0.65, 0.3],
        stroke: PAL.earthMid,
        strokeWidth: 1.25,
        opacity: 0.68,
        material: 'skin',
        carve: -0.28,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 3. 歩（会意・金文「步」：左右の足あと「止」を前後に交互に並べる）
   * Stage 1 BBox: [61.5, 24.4, 138.5, 175.6] (77.0×151.2) 中心 (100.0, 100.0)
   * ========================================================================== */
  P.registerChar('歩', {
    meta: {
      grade: 2,
      group: 'motion',
      kind: 'compound',
      stage1Label: '金文',
      officialMemo: '旧字は「步」。左右の足あと（止）を前後に交互に並べ、歩いて進む姿を表した字'
    },
    build: function () {
      var b = createBuilder('aru_');

      /* 歩み進む土の道影（glow） */
      b.addPolygon({
        id: 'step_path_glow',
        z: 0.04,
        points: ellipsePolygon(100.0, 102.0, 36.0, 72.0, 0, 24),
        fill: PAL.earthShadow,
        fill2: PAL.earthDark,
        opacity: 0.16,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.14,
        maxRadius: 14,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 1) 上段・前へ踏み出した左足あと（金文「步」上段：x=62..134, y=25..92） */
      var upperTrack = ribbonFromSpine([
        [68.0, 82.0, 5.2],
        [98.0, 87.0, 5.6],
        [130.0, 86.0, 4.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'upper_heel_arc',
        z: 0.20,
        points: upperTrack.points,
        spine: upperTrack.spine,
        fill: PAL.earthMid,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 1.75,
        material: 'wood',
        inflate: 0.36,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'main'
      });

      var upperSole = sampleClosedSpline([
        [65.0, 54.0],
        [88.0, 46.0],
        [114.0, 52.0],
        [118.0, 78.0],
        [94.0, 86.0],
        [68.0, 76.0]
      ], 4);
      b.addPolygon({
        id: 'upper_sole',
        z: 0.34,
        points: upperSole,
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'skin',
        inflate: 0.60,
        maxRadius: 12,
        textureAngle: 1.5,
        inkRole: 'main'
      });

      var upToes = [
        { id: 'u_toe_1', pts: [[68.0, 58.0, 5.0], [64.0, 42.0, 4.6], [64.0, 34.0, 4.0]], z: 0.42 },
        { id: 'u_toe_2', pts: [[86.0, 50.0, 5.4], [85.0, 36.0, 4.8], [86.0, 27.0, 4.2]], z: 0.44 },
        { id: 'u_toe_3', pts: [[104.0, 52.0, 5.0], [105.0, 36.0, 4.5], [106.0, 26.5, 4.0]], z: 0.46 }
      ];
      for (var ui = 0; ui < upToes.length; ui++) {
        var ur = ribbonFromSpine(upToes[ui].pts, { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
        b.addPolygon({
          id: upToes[ui].id,
          z: upToes[ui].z,
          points: ur.points,
          spine: ur.spine,
          fill: PAL.skin,
          fill2: PAL.skin2,
          stroke: PAL.ink,
          strokeWidth: 1.85,
          material: 'skin',
          inflate: 0.50,
          maxRadius: 6,
          textureAngle: 1.57,
          inkRole: 'main'
        });
      }

      /* 2) 下段・後ろから続く右足あと（金文「步」下段：x=68..136, y=100..175、かかとが左下へ弧を描く） */
      var lowerHeelArc = ribbonFromSpine([
        [72.0, 173.0, 4.8],
        [102.0, 166.0, 5.6],
        [124.0, 150.0, 5.4],
        [135.0, 126.0, 4.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'lower_heel_arc',
        z: 0.24,
        points: lowerHeelArc.points,
        spine: lowerHeelArc.spine,
        fill: PAL.earthMid,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 1.75,
        material: 'wood',
        inflate: 0.38,
        maxRadius: 7,
        textureAngle: -0.5,
        inkRole: 'main'
      });

      var lowerSole = sampleClosedSpline([
        [76.0, 126.0],
        [102.0, 118.0],
        [128.0, 126.0],
        [122.0, 154.0],
        [96.0, 168.0],
        [76.0, 156.0]
      ], 4);
      b.addPolygon({
        id: 'lower_sole',
        z: 0.38,
        points: lowerSole,
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'skin',
        inflate: 0.60,
        maxRadius: 12,
        textureAngle: 1.5,
        inkRole: 'main'
      });

      var loToes = [
        { id: 'l_toe_1', pts: [[82.0, 132.0, 4.8], [78.0, 118.0, 4.4], [78.0, 110.0, 3.8]], z: 0.50 },
        { id: 'l_toe_2', pts: [[102.0, 124.0, 5.4], [103.0, 110.0, 4.8], [105.0, 101.0, 4.2]], z: 0.52 },
        { id: 'l_toe_3', pts: [[124.0, 128.0, 5.0], [130.0, 116.0, 4.6], [134.0, 106.0, 4.0]], z: 0.54 }
      ];
      for (var li = 0; li < loToes.length; li++) {
        var lr = ribbonFromSpine(loToes[li].pts, { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
        b.addPolygon({
          id: loToes[li].id,
          z: loToes[li].z,
          points: lr.points,
          spine: lr.spine,
          fill: PAL.skin,
          fill2: PAL.skin2,
          stroke: PAL.ink,
          strokeWidth: 1.85,
          material: 'skin',
          inflate: 0.50,
          maxRadius: 6,
          textureAngle: 1.5,
          inkRole: 'main'
        });
      }

      /* 足裏の土踏まず陰影・ハイライトと歩幅の砂粒 */
      b.addPolyline({
        id: 'upper_arch',
        z: 0.68,
        points: sampleOpenSpline([[78.0, 62.0], [92.0, 68.0], [108.0, 74.0]], 3),
        taper: [0.65, 0.35],
        stroke: PAL.earthMid,
        strokeWidth: 1.25,
        opacity: 0.70,
        material: 'skin',
        carve: -0.30,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'upper_hi',
        z: 0.70,
        points: sampleOpenSpline([[74.0, 56.0], [92.0, 52.0], [108.0, 56.0]], 3),
        taper: [0.5, 0.5],
        stroke: PAL.skinHi,
        strokeWidth: 1.2,
        opacity: 0.72,
        material: 'skin',
        carve: 0.24,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'lower_arch',
        z: 0.74,
        points: sampleOpenSpline([[88.0, 134.0], [104.0, 142.0], [96.0, 158.0]], 3),
        taper: [0.65, 0.35],
        stroke: PAL.earthMid,
        strokeWidth: 1.25,
        opacity: 0.70,
        material: 'skin',
        carve: -0.30,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'lower_hi',
        z: 0.76,
        points: sampleOpenSpline([[88.0, 128.0], [106.0, 124.0], [120.0, 130.0]], 3),
        taper: [0.5, 0.5],
        stroke: PAL.skinHi,
        strokeWidth: 1.2,
        opacity: 0.72,
        material: 'skin',
        carve: 0.24,
        inkRole: 'detail'
      });

      /* 踏み出した地面の小石 2 粒 */
      b.addPolygon({
        id: 'pebble_mid',
        z: 0.80,
        points: ellipsePolygon(72.0, 96.0, 4.6, 2.8, -0.2, 16),
        fill: PAL.stoneLight,
        fill2: PAL.stoneMid,
        stroke: PAL.inkSoft,
        strokeWidth: 1.1,
        material: 'wood',
        inflate: 0.32,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'pebble_bot',
        z: 0.82,
        points: ellipsePolygon(124.0, 164.0, 4.8, 3.0, 0.15, 16),
        fill: PAL.stoneLight,
        fill2: PAL.stoneMid,
        stroke: PAL.inkSoft,
        strokeWidth: 1.1,
        material: 'wood',
        inflate: 0.32,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 4. 止（象形・甲骨文：右上がりの3本指と細長いかかとを持つ素足の足あと）
   * Stage 1 BBox: [67.0, 24.4, 132.9, 175.6] (65.9×151.2) 中心 (100.0, 100.0)
   * ========================================================================== */
  P.registerChar('止', {
    meta: {
      grade: 2,
      group: 'motion',
      kind: 'picto',
      stage1Label: '甲骨文',
      officialMemo: '人の足の裏と指先をかたどった象形。足がそこに留まることから「とまる」'
    },
    build: function () {
      var b = createBuilder('tom_');

      /* 接地した足元の土影（glow） */
      b.addPolygon({
        id: 'foot_shadow',
        z: 0.04,
        points: ellipsePolygon(96.0, 172.0, 28.0, 6.0, 0, 22),
        fill: PAL.earthShadow,
        fill2: PAL.earthDark,
        opacity: 0.22,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.14,
        maxRadius: 10,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 地面のわずかな土踏み跡 */
      var groundPad = ribbonFromSpine([
        [72.0, 171.0, 4.4],
        [94.0, 174.0, 4.8],
        [116.0, 170.0, 4.0]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'ground_pad',
        z: 0.14,
        points: groundPad.points,
        spine: groundPad.spine,
        fill: PAL.earthMid,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 1.65,
        material: 'wood',
        inflate: 0.34,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 甲骨文「止」のシルエット: 左親指(72,72)〜右外指(126,26)の段差と細長いかかと(86,174) */
      var solePts = sampleClosedSpline([
        [73.0, 78.0],
        [98.0, 64.0],
        [124.0, 56.0],
        [122.0, 96.0],
        [108.0, 136.0],
        [93.0, 174.0],
        [78.0, 168.0],
        [74.0, 124.0]
      ], 5);
      b.addPolygon({
        id: 'foot_sole',
        z: 0.32,
        points: solePts,
        spine: [
          [100.0, 68.0, 18.0],
          [96.0, 114.0, 15.0],
          [86.0, 162.0, 9.0]
        ],
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 2.3,
        material: 'skin',
        inflate: 0.66,
        maxRadius: 15,
        textureAngle: 1.48,
        inkRole: 'main'
      });

      /* 上へ段差をつけて伸びる 3 本指（右が一番高く x=126,y=26） */
      var toeRight = ribbonFromSpine([
        [118.0, 76.0, 7.2],
        [126.0, 50.0, 6.8],
        [125.0, 27.5, 5.8]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'toe_high_r',
        z: 0.44,
        points: toeRight.points,
        spine: toeRight.spine,
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'skin',
        inflate: 0.56,
        maxRadius: 9,
        textureAngle: 1.5,
        inkRole: 'main'
      });

      var toeMid = ribbonFromSpine([
        [99.0, 86.0, 6.8],
        [102.0, 66.0, 6.2],
        [104.0, 52.0, 5.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'toe_mid',
        z: 0.48,
        points: toeMid.points,
        spine: toeMid.spine,
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'skin',
        inflate: 0.56,
        maxRadius: 8,
        textureAngle: 1.5,
        inkRole: 'main'
      });

      var toeLeft = ribbonFromSpine([
        [78.0, 102.0, 6.8],
        [74.0, 84.0, 6.2],
        [73.0, 69.0, 5.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'toe_left',
        z: 0.46,
        points: toeLeft.points,
        spine: toeLeft.spine,
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'skin',
        inflate: 0.56,
        maxRadius: 8,
        textureAngle: 1.5,
        inkRole: 'main'
      });

      /* 甲骨文「止」の特徴的な斜めの足甲アーチ帯（左下→右上） */
      var instepBand = ribbonFromSpine([
        [75.0, 118.0, 5.0],
        [98.0, 100.0, 5.4],
        [123.0, 76.0, 4.8]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'instep_band',
        z: 0.56,
        points: instepBand.points,
        spine: instepBand.spine,
        fill: PAL.skinHi,
        fill2: PAL.skin,
        opacity: 0.78,
        stroke: PAL.inkSoft,
        strokeWidth: 1.4,
        material: 'skin',
        inflate: 0.44,
        maxRadius: 7,
        textureAngle: -0.7,
        inkRole: 'detail'
      });

      /* 3 本の指の爪・節ディテール */
      var nails = [
        { cx: 125.0, cy: 28.0, rx: 3.4, ry: 4.0 },
        { cx: 103.5, cy: 52.5, rx: 3.2, ry: 3.6 },
        { cx: 73.5, cy: 70.0, rx: 3.4, ry: 3.8 }
      ];
      for (var ni = 0; ni < nails.length; ni++) {
        b.addPolygon({
          id: 'nail_' + ni,
          z: 0.62 + ni * 0.015,
          points: ellipsePolygon(nails[ni].cx, nails[ni].cy, nails[ni].rx, nails[ni].ry, 0, 16),
          fill: PAL.skinHi,
          fill2: PAL.shellLight,
          stroke: PAL.inkSoft,
          strokeWidth: 1.1,
          material: 'skin',
          inflate: 0.28,
          maxRadius: 4,
          textureAngle: 0,
          inkRole: 'detail'
        });
      }

      /* 土踏まずのしわ・かかと立体陰影線 */
      b.addPolyline({
        id: 'sole_crease_1',
        z: 0.74,
        points: sampleOpenSpline([[80.0, 128.0], [92.0, 122.0], [108.0, 108.0]], 4),
        taper: [0.65, 0.35],
        stroke: PAL.earthMid,
        strokeWidth: 1.3,
        opacity: 0.72,
        material: 'skin',
        carve: -0.30,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'sole_crease_2',
        z: 0.78,
        points: sampleOpenSpline([[84.0, 134.0], [88.0, 152.0], [87.0, 166.0]], 4),
        taper: [0.65, 0.30],
        stroke: PAL.earthMid,
        strokeWidth: 1.3,
        opacity: 0.70,
        material: 'skin',
        carve: -0.30,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'sole_hi',
        z: 0.82,
        points: sampleOpenSpline([[84.0, 104.0], [102.0, 90.0], [116.0, 74.0]], 4),
        taper: [0.55, 0.35],
        stroke: PAL.white,
        strokeWidth: 1.25,
        opacity: 0.70,
        material: 'skin',
        carve: 0.25,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'ground_stone_l',
        z: 0.84,
        points: ellipsePolygon(72.0, 168.0, 4.4, 2.8, -0.2, 16),
        fill: PAL.stoneLight,
        fill2: PAL.stoneMid,
        stroke: PAL.inkSoft,
        strokeWidth: 1.1,
        material: 'wood',
        inflate: 0.32,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'ground_stone_r',
        z: 0.86,
        points: ellipsePolygon(114.0, 167.0, 4.6, 2.8, 0.2, 16),
        fill: PAL.stoneLight,
        fill2: PAL.stoneMid,
        stroke: PAL.inkSoft,
        strokeWidth: 1.1,
        material: 'wood',
        inflate: 0.32,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'heel_curve',
        z: 0.88,
        points: sampleOpenSpline([[79.0, 158.0], [87.0, 168.0], [95.0, 160.0]], 3),
        taper: [0.5, 0.5],
        stroke: PAL.earthMid,
        strokeWidth: 1.15,
        opacity: 0.65,
        material: 'skin',
        carve: -0.25,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 5. 道（形声 2 部品・金文：辶[semantic:左右の十字路] ＋ 首[phonetic:中央の先導者の頭]）
   * Stage 1 全体: [43.7, 24.4, 156.3, 175.6]
   * semantic[辶]: [43.7, 24.4, 156.3, 129.8] 中心 (100.0, 77.1)
   * phonetic[首]: [71.4, 28.1, 125.3, 175.6] 中心 (98.4, 101.9)
   * ========================================================================== */
  P.registerChar('道', {
    meta: {
      grade: 2,
      group: 'motion',
      kind: 'phono',
      stage1Label: '金文',
      officialMemo: '道を歩く足（辶）の意味と、音を表す先導者の頭「シュ（首）」を合わせた字'
    },
    phonoParts: function () {
      /* 意符 semantic[辶]: 金文の左右両脇を挟む十字路「行」の分岐道・路肩 */
      var semB = createBuilder('mic_s_');

      var leftUpper = ribbonFromSpine([
        [67.0, 26.0, 5.0],
        [58.0, 48.0, 5.5],
        [46.0, 68.0, 5.0]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      semB.addPolygon({
        id: 'road_l_top',
        z: 0.16,
        points: leftUpper.points,
        spine: leftUpper.spine,
        fill: EXTRA.roadSand,
        fill2: PAL.earthMid,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'wood',
        inflate: 0.46,
        maxRadius: 8,
        textureAngle: 1.1,
        inkRole: 'main'
      });

      var leftMid = ribbonFromSpine([
        [67.0, 78.0, 4.8],
        [55.0, 88.0, 5.0],
        [45.5, 97.0, 4.6]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      semB.addPolygon({
        id: 'road_l_mid',
        z: 0.20,
        points: leftMid.points,
        spine: leftMid.spine,
        fill: PAL.stoneLight,
        fill2: PAL.stoneDark,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'wood',
        inflate: 0.44,
        maxRadius: 7,
        textureAngle: 0.7,
        inkRole: 'main'
      });

      var leftBot = ribbonFromSpine([
        [67.0, 104.0, 5.0],
        [56.0, 117.0, 5.2],
        [46.5, 128.0, 4.6]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      semB.addPolygon({
        id: 'road_l_bot',
        z: 0.24,
        points: leftBot.points,
        spine: leftBot.spine,
        fill: EXTRA.roadSand,
        fill2: PAL.earthMid,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'wood',
        inflate: 0.46,
        maxRadius: 8,
        textureAngle: 0.8,
        inkRole: 'main'
      });

      var rightUpper = ribbonFromSpine([
        [133.0, 26.0, 5.0],
        [142.0, 48.0, 5.5],
        [154.0, 68.0, 5.0]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      semB.addPolygon({
        id: 'road_r_top',
        z: 0.18,
        points: rightUpper.points,
        spine: rightUpper.spine,
        fill: EXTRA.roadSand,
        fill2: PAL.earthMid,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'wood',
        inflate: 0.46,
        maxRadius: 8,
        textureAngle: 2.0,
        inkRole: 'main'
      });

      var rightMid = ribbonFromSpine([
        [133.0, 78.0, 4.8],
        [145.0, 88.0, 5.0],
        [154.5, 97.0, 4.6]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      semB.addPolygon({
        id: 'road_r_mid',
        z: 0.22,
        points: rightMid.points,
        spine: rightMid.spine,
        fill: PAL.stoneLight,
        fill2: PAL.stoneDark,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'wood',
        inflate: 0.44,
        maxRadius: 7,
        textureAngle: 2.4,
        inkRole: 'main'
      });

      var rightBot = ribbonFromSpine([
        [133.0, 104.0, 5.0],
        [144.0, 117.0, 5.2],
        [153.5, 128.0, 4.6]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      semB.addPolygon({
        id: 'road_r_bot',
        z: 0.26,
        points: rightBot.points,
        spine: rightBot.spine,
        fill: EXTRA.roadSand,
        fill2: PAL.earthMid,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'wood',
        inflate: 0.46,
        maxRadius: 8,
        textureAngle: 2.3,
        inkRole: 'main'
      });

      /* 左右の道端の敷石とハイライト */
      semB.addPolygon({
        id: 'stone_l',
        z: 0.30,
        points: ellipsePolygon(57.0, 68.0, 5.2, 3.4, -0.3, 16),
        fill: PAL.stoneLight,
        fill2: PAL.stoneMid,
        stroke: PAL.inkSoft,
        strokeWidth: 1.15,
        material: 'wood',
        inflate: 0.34,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });
      semB.addPolygon({
        id: 'stone_r',
        z: 0.32,
        points: ellipsePolygon(143.0, 68.0, 5.2, 3.4, 0.3, 16),
        fill: PAL.stoneLight,
        fill2: PAL.stoneMid,
        stroke: PAL.inkSoft,
        strokeWidth: 1.15,
        material: 'wood',
        inflate: 0.34,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });
      semB.addPolyline({
        id: 'road_hi_l',
        z: 0.34,
        points: sampleOpenSpline([[65.0, 32.0], [57.0, 50.0], [49.0, 64.0]], 3),
        taper: [0.6, 0.3],
        stroke: PAL.woodHi,
        strokeWidth: 1.15,
        opacity: 0.72,
        material: 'wood',
        carve: 0.22,
        inkRole: 'detail'
      });
      semB.addPolyline({
        id: 'road_hi_r',
        z: 0.35,
        points: sampleOpenSpline([[135.0, 32.0], [143.0, 50.0], [151.0, 64.0]], 3),
        taper: [0.6, 0.3],
        stroke: PAL.woodHi,
        strokeWidth: 1.15,
        opacity: 0.72,
        material: 'wood',
        carve: 0.22,
        inkRole: 'detail'
      });

      /* 音符 phonetic[首]: 中央縦列の先導者の頭（髪飾り＋大きな目と顔＋導きの垂れ軸） */
      var phoB = createBuilder('mic_p_');

      /* 下部：先導者の首元からまっすぐ下へ伸びる導きの足・軸（金文「道」中央下 y=114..175） */
      var guideAxis = ribbonFromSpine([
        [99.0, 114.0, 5.4],
        [99.0, 146.0, 5.0],
        [99.0, 173.0, 4.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'guide_axis',
        z: 0.44,
        points: guideAxis.points,
        spine: guideAxis.spine,
        fill: PAL.cloth,
        fill2: PAL.cloth2,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'cloth',
        inflate: 0.48,
        maxRadius: 8,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 導きの足・横張り帯（金文の首下の十字足筋） */
      var guideStep = ribbonFromSpine([
        [78.0, 134.0, 4.4],
        [99.0, 138.0, 5.0],
        [120.0, 134.0, 4.4]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'guide_step',
        z: 0.48,
        points: guideStep.points,
        spine: guideStep.spine,
        fill: PAL.clothTrim,
        fill2: PAL.clothTrim2,
        stroke: PAL.ink,
        strokeWidth: 1.65,
        material: 'cloth',
        inflate: 0.40,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 上部：3 本の立ち上がる髪束と金の髪飾り（先導者の目印） */
      var hairSpines = [
        [[84.0, 62.0, 4.0], [82.0, 44.0, 3.8], [84.0, 30.5, 3.0]],
        [[99.0, 60.0, 4.4], [99.0, 42.0, 4.0], [99.0, 29.0, 3.2]],
        [[114.0, 62.0, 4.0], [116.0, 44.0, 3.8], [114.0, 30.5, 3.0]]
      ];
      for (var hi = 0; hi < hairSpines.length; hi++) {
        var hr = ribbonFromSpine(hairSpines[hi], { samplesPerSeg: 3, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.5 });
        phoB.addPolygon({
          id: 'hair_plume_' + hi,
          z: 0.54 + hi * 0.015,
          points: hr.points,
          spine: hr.spine,
          fill: PAL.hair,
          fill2: PAL.hair2,
          stroke: PAL.ink,
          strokeWidth: 1.75,
          material: 'hair',
          inflate: 0.46,
          maxRadius: 6,
          textureAngle: 1.57,
          inkRole: 'main'
        });
      }

      /* 髪を結ぶ金のかんざし・額帯 */
      phoB.addPolygon({
        id: 'crown_band',
        z: 0.62,
        points: roundedRectPolygon(75.0, 58.0, 48.0, 9.0, 4.0, 22),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.75,
        material: 'gold',
        inflate: 0.48,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 先導者の頭（威厳ある顔輪郭・大きな目・鼻筋） */
      var facePts = sampleClosedSpline([
        [75.0, 68.0],
        [99.0, 64.0],
        [123.0, 68.0],
        [122.0, 98.0],
        [99.0, 118.0],
        [76.0, 98.0]
      ], 4);
      phoB.addPolygon({
        id: 'leader_head',
        z: 0.68,
        points: facePts,
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 2.15,
        material: 'skin',
        inflate: 0.64,
        maxRadius: 14,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 威厳ある先導者の双眉・静かな両目・中央のくっきりした鼻「自」 */
      phoB.addPolyline({
        id: 'leader_brows',
        z: 0.73,
        points: sampleOpenSpline([[82.0, 78.0], [92.0, 75.0], [99.0, 77.5], [106.0, 75.0], [116.0, 78.0]], 4),
        taper: [0.6, 0.6],
        stroke: PAL.hair,
        strokeWidth: 1.7,
        opacity: 0.90,
        material: 'hair',
        carve: -0.25,
        inkRole: 'detail'
      });
      phoB.addPolygon({
        id: 'leader_eye_l',
        z: 0.76,
        points: ellipsePolygon(89.5, 84.0, 4.4, 2.8, 0, 16),
        fill: PAL.hair2,
        fill2: PAL.inkDeep,
        stroke: PAL.ink,
        strokeWidth: 0.9,
        material: 'hair',
        inflate: 0.32,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'main'
      });
      phoB.addPolygon({
        id: 'leader_eye_r',
        z: 0.77,
        points: ellipsePolygon(108.5, 84.0, 4.4, 2.8, 0, 16),
        fill: PAL.hair2,
        fill2: PAL.inkDeep,
        stroke: PAL.ink,
        strokeWidth: 0.9,
        material: 'hair',
        inflate: 0.32,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 鼻「自」の立体鼻梁・鼻筋と額飾りハイライト */
      phoB.addPolygon({
        id: 'nose_bridge',
        z: 0.80,
        points: roundedRectPolygon(95.5, 82.0, 7.0, 22.0, 3.0, 18),
        fill: PAL.skinHi,
        fill2: PAL.skin2,
        stroke: PAL.inkSoft,
        strokeWidth: 1.25,
        material: 'skin',
        inflate: 0.42,
        maxRadius: 5,
        textureAngle: 1.57,
        inkRole: 'detail'
      });
      phoB.addPolyline({
        id: 'nose_ridge',
        z: 0.84,
        points: sampleOpenSpline([[93.0, 104.0], [99.0, 106.5], [105.0, 104.0]], 3),
        taper: [0.6, 0.6],
        stroke: PAL.earthMid,
        strokeWidth: 1.35,
        opacity: 0.82,
        material: 'skin',
        carve: -0.28,
        inkRole: 'detail'
      });
      phoB.addPolyline({
        id: 'crown_hi',
        z: 0.88,
        points: [[80.0, 61.5], [118.0, 61.5]],
        taper: [0.55, 0.55],
        stroke: PAL.goldCore,
        strokeWidth: 1.2,
        opacity: 0.82,
        material: 'gold',
        carve: 0.25,
        inkRole: 'detail'
      });

      return [
        { role: 'semantic', part: '辶', scene: semB.shapes },
        { role: 'phonetic', part: '首', scene: phoB.shapes }
      ];
    }
  });

  /* ==========================================================================
   * 6. 通（形声 2 部品：辶[semantic:広く巡る道] ＋ 甬[phonetic:取っ手付き中空青銅鐘]）
   * Stage 1 全体: [6.1, 14.0, 194.0, 192.0]
   * semantic[辶]: [6.1, 24.0, 194.0, 192.0] 中心 (100.1, 108.0)
   * phonetic[甬]: [58.1, 14.0, 147.9, 141.8] 中心 (103.0, 77.9)
   * ========================================================================== */
  P.registerChar('通', {
    meta: {
      grade: 2,
      group: 'motion',
      kind: 'phono',
      stage1Label: '部品古文字',
      officialMemo: '道を進む「辶」の意味と、中が空洞の鐘・筒を表す音符「甬（ヨウ→ツウ）」を合わせた字'
    },
    phonoParts: function () {
      /* 意符 semantic[辶]: 左〜下〜右端へダイナミックに通り抜ける大街道と足あと */
      var semB = createBuilder('too_s_');

      /* 広く通り抜ける下段の街道帯（左端 8 → 右下端 192, 188） */
      var mainRoad = ribbonFromSpine([
        [32.0, 32.0, 7.2],
        [24.0, 78.0, 7.8],
        [28.0, 134.0, 8.2],
        [44.0, 170.0, 8.8],
        [104.0, 173.0, 9.2],
        [164.0, 178.0, 8.4],
        [190.0, 188.0, 5.2]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 4.5 });
      semB.addPolygon({
        id: 'road_highway',
        z: 0.14,
        points: mainRoad.points,
        spine: mainRoad.spine,
        fill: EXTRA.roadSand,
        fill2: PAL.earthMid,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'wood',
        inflate: 0.46,
        maxRadius: 12,
        textureAngle: 0.15,
        inkRole: 'main'
      });

      /* 左側から横へ貫く分岐道（Stage 1 部品の左分岐に対応） */
      var leftBranch = ribbonFromSpine([
        [10.0, 118.0, 5.8],
        [36.0, 112.0, 6.2],
        [56.0, 108.0, 5.4]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      semB.addPolygon({
        id: 'road_branch_l',
        z: 0.18,
        points: leftBranch.points,
        spine: leftBranch.spine,
        fill: PAL.earthLight,
        fill2: PAL.earthMid,
        stroke: PAL.ink,
        strokeWidth: 1.85,
        material: 'wood',
        inflate: 0.40,
        maxRadius: 8,
        textureAngle: -0.15,
        inkRole: 'main'
      });

      /* 右側へ通り抜ける対向の道筋（x=148..178, y=28..148） */
      var rightRoad = ribbonFromSpine([
        [162.0, 30.0, 5.8],
        [174.0, 74.0, 6.2],
        [168.0, 128.0, 6.4],
        [156.0, 166.0, 5.8]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      semB.addPolygon({
        id: 'road_side_r',
        z: 0.20,
        points: rightRoad.points,
        spine: rightRoad.spine,
        fill: EXTRA.roadSand,
        fill2: PAL.earthMid,
        stroke: PAL.ink,
        strokeWidth: 1.95,
        material: 'wood',
        inflate: 0.44,
        maxRadius: 9,
        textureAngle: 1.5,
        inkRole: 'main'
      });

      /* 街道上を進む足あと（止：左下・下中央に 2 つ） */
      semB.addShapes(R.buildWithBox(
        R.footStopRig,
        'too_ft_',
        [14.0, 114.0, 54.0, 164.0],
        {},
        { keepAspect: true, zRange: [0.26, 0.36] }
      ));

      /* 街道の敷石と轍ライン */
      var roadStones = [
        { cx: 82.0, cy: 173.0, rx: 8.5, ry: 4.2 },
        { cx: 126.0, cy: 175.0, rx: 9.0, ry: 4.4 }
      ];
      for (var si = 0; si < roadStones.length; si++) {
        semB.addPolygon({
          id: 'paver_' + si,
          z: 0.38 + si * 0.015,
          points: ellipsePolygon(roadStones[si].cx, roadStones[si].cy, roadStones[si].rx, roadStones[si].ry, 0.05, 18),
          fill: PAL.stoneLight,
          fill2: PAL.stoneMid,
          stroke: PAL.inkSoft,
          strokeWidth: 1.2,
          material: 'wood',
          inflate: 0.34,
          maxRadius: 5,
          textureAngle: 0,
          inkRole: 'detail'
        });
      }
      semB.addPolyline({
        id: 'highway_hi',
        z: 0.42,
        points: sampleOpenSpline([[30.0, 44.0], [26.0, 96.0], [42.0, 168.0], [108.0, 173.0], [178.0, 183.0]], 4),
        taper: [0.6, 0.35],
        stroke: PAL.woodHi,
        strokeWidth: 1.35,
        opacity: 0.72,
        material: 'wood',
        carve: 0.22,
        inkRole: 'detail'
      });

      /* 音符 phonetic[甬]: 取っ手のついた中空の青銅の鐘・円筒器（x=59..147, y=15..141） */
      var phoB = createBuilder('too_p_');

      /* 鐘の内部の中空空洞（後ろ側の暗い奥行き） */
      phoB.addPolygon({
        id: 'bell_hollow',
        z: 0.50,
        points: roundedRectPolygon(72.0, 56.0, 62.0, 82.0, 8.0, 26),
        fill: EXTRA.bronzeDark,
        fill2: PAL.inkDeep,
        stroke: PAL.ink,
        strokeWidth: 1.7,
        material: 'gold',
        inflate: 0.20,
        maxRadius: 10,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 上部の吊り取っ手（環・甬の頂部アーチ） */
      var handleLoop = ribbonFromSpine([
        [82.0, 46.0, 5.4],
        [80.0, 24.0, 5.8],
        [103.0, 17.5, 6.2],
        [126.0, 24.0, 5.8],
        [124.0, 46.0, 5.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'bell_handle',
        z: 0.56,
        points: handleLoop.points,
        spine: handleLoop.spine,
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'gold',
        inflate: 0.56,
        maxRadius: 9,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 青銅の鐘・筒の左右胴壁（上が少し窄まり下へ開く重厚な青銅器） */
      var bellWallL = ribbonFromSpine([
        [72.0, 48.0, 8.4],
        [68.0, 92.0, 9.0],
        [64.0, 134.0, 8.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'bell_wall_l',
        z: 0.62,
        points: bellWallL.points,
        spine: bellWallL.spine,
        fill: EXTRA.bronzeLight,
        fill2: EXTRA.bronzeDark,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'gold',
        inflate: 0.58,
        maxRadius: 12,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      var bellWallR = ribbonFromSpine([
        [134.0, 48.0, 8.4],
        [138.0, 92.0, 9.0],
        [142.0, 134.0, 8.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'bell_wall_r',
        z: 0.64,
        points: bellWallR.points,
        spine: bellWallR.spine,
        fill: EXTRA.bronzeLight,
        fill2: EXTRA.bronzeDark,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'gold',
        inflate: 0.58,
        maxRadius: 12,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 中空を貫く中央の芯棒（音の共鳴軸） */
      var coreRod = ribbonFromSpine([
        [103.0, 38.0, 5.2],
        [103.0, 88.0, 5.6],
        [103.0, 136.0, 5.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'bell_core_rod',
        z: 0.68,
        points: coreRod.points,
        spine: coreRod.spine,
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'gold',
        inflate: 0.54,
        maxRadius: 8,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 鐘の肩冠帯と 2 段の横帯（青銅器の文様帯） */
      var bands = [
        { id: 'band_top', x: 64.0, y: 45.0, w: 78.0, h: 12.0, c1: PAL.gold, c2: PAL.gold2, z: 0.74 },
        { id: 'band_mid', x: 62.0, y: 76.0, w: 82.0, h: 11.0, c1: EXTRA.bronzeLight, c2: EXTRA.bronzeMid, z: 0.76 },
        { id: 'band_bot', x: 60.0, y: 108.0, w: 86.0, h: 11.0, c1: EXTRA.bronzeLight, c2: EXTRA.bronzeMid, z: 0.78 }
      ];
      for (var bi = 0; bi < bands.length; bi++) {
        var bd = bands[bi];
        phoB.addPolygon({
          id: bd.id,
          z: bd.z,
          points: roundedRectPolygon(bd.x, bd.y, bd.w, bd.h, 4.0, 24),
          fill: bd.c1,
          fill2: bd.c2,
          stroke: PAL.ink,
          strokeWidth: 1.85,
          material: 'gold',
          inflate: 0.48,
          maxRadius: 8,
          textureAngle: 0,
          inkRole: 'main'
        });
      }

      /* 青銅鐘の金属光沢ハイライト */
      phoB.addPolyline({
        id: 'bell_hi_l',
        z: 0.86,
        points: [[70.0, 56.0], [66.0, 128.0]],
        taper: [0.7, 0.35],
        stroke: EXTRA.bronzeHi,
        strokeWidth: 1.45,
        opacity: 0.82,
        material: 'gold',
        carve: 0.28,
        inkRole: 'detail'
      });
      phoB.addPolyline({
        id: 'bell_hi_top',
        z: 0.88,
        points: sampleOpenSpline([[84.0, 24.0], [103.0, 18.0], [122.0, 24.0]], 3),
        taper: [0.55, 0.55],
        stroke: PAL.goldCore,
        strokeWidth: 1.35,
        opacity: 0.84,
        material: 'gold',
        carve: 0.28,
        inkRole: 'detail'
      });

      return [
        { role: 'semantic', part: '辶', scene: semB.shapes },
        { role: 'phonetic', part: '甬', scene: phoB.shapes }
      ];
    }
  });

  /* ==========================================================================
   * 7. 遠（形声・小篆・単色 Stage 1：左に道「辶」、右に長く垂れる旅衣「袁」）
   * Stage 1 BBox: [51.5, 24.9, 148.5, 175.1] (97.0×150.2) 中心 (100.0, 100.0)
   * ※ 単色 Stage 1 のため build 単一シーン必須
   * ========================================================================== */
  P.registerChar('遠', {
    meta: {
      grade: 2,
      group: 'motion',
      kind: 'phono',
      stage1Label: '小篆',
      officialMemo: '道を行く「辶」の意味と、音を表す「エン（袁）」を合わせた字'
    },
    build: function () {
      var b = createBuilder('too_');

      /* 足元の柔らかな土影（glow） */
      b.addPolygon({
        id: 'far_glow',
        z: 0.04,
        points: ellipsePolygon(100.0, 174.0, 42.0, 6.0, 0, 22),
        fill: PAL.earthShadow,
        fill2: PAL.earthDark,
        opacity: 0.20,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.14,
        maxRadius: 10,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 左列：小篆「辵（辶）」道筋と進む足あと（x=52..86, y=26..170） */
      drawZhiColumn(b, 'zhi_', 52.0, 86.0, 26.0, 169.0, 0.14);

      /* 右列：長く垂れた古代の旅衣「袁」（x=89..148, y=26..174） */
      /* 上段の襟元・肩飾り（小篆「袁」上部の「土」状襟頭） */
      var collarTop = ribbonFromSpine([
        [118.0, 27.0, 5.4],
        [118.0, 46.0, 5.8],
        [118.0, 64.0, 6.2]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'robe_neck_post',
        z: 0.44,
        points: collarTop.points,
        spine: collarTop.spine,
        fill: EXTRA.indigo,
        fill2: EXTRA.indigo2,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'cloth',
        inflate: 0.48,
        maxRadius: 8,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      var shoulderBar = ribbonFromSpine([
        [95.0, 45.0, 4.6],
        [118.0, 44.0, 5.2],
        [142.0, 45.0, 4.6]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'robe_shoulder_top',
        z: 0.48,
        points: shoulderBar.points,
        spine: shoulderBar.spine,
        fill: PAL.clothTrim,
        fill2: PAL.clothTrim2,
        stroke: PAL.ink,
        strokeWidth: 1.75,
        material: 'cloth',
        inflate: 0.44,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'main'
      });

      var yokeBar = ribbonFromSpine([
        [91.0, 64.0, 5.0],
        [118.0, 62.0, 5.6],
        [145.0, 64.0, 5.0]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'robe_yoke',
        z: 0.52,
        points: yokeBar.points,
        spine: yokeBar.spine,
        fill: EXTRA.indigo,
        fill2: EXTRA.indigo2,
        stroke: PAL.ink,
        strokeWidth: 1.95,
        material: 'cloth',
        inflate: 0.48,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 中段の丸い襟口「口」（袁の中央丸襟） */
      b.addPolygon({
        id: 'robe_collar_outer',
        z: 0.58,
        points: ellipsePolygon(118.0, 88.0, 22.0, 14.0, 0, 24),
        fill: PAL.clothTrim,
        fill2: PAL.clothTrim2,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'cloth',
        inflate: 0.52,
        maxRadius: 11,
        textureAngle: 0,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'robe_collar_hole',
        z: 0.62,
        points: ellipsePolygon(118.0, 88.0, 11.5, 6.8, 0, 20),
        fill: EXTRA.indigo2,
        fill2: PAL.inkDeep,
        stroke: PAL.ink,
        strokeWidth: 1.45,
        material: 'cloth',
        inflate: 0.22,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 下段：ゆったり長く垂れ広がる旅衣の裾ひだ（右下 x=147, y=174 へ広がる小篆骨格） */
      var robeSkirt = sampleClosedSpline([
        [98.0, 102.0],
        [136.0, 102.0],
        [142.0, 134.0],
        [147.0, 172.0],
        [124.0, 170.0],
        [106.0, 162.0],
        [90.0, 168.0],
        [92.0, 132.0]
      ], 5);
      b.addPolygon({
        id: 'robe_skirt',
        z: 0.54,
        points: robeSkirt,
        fill: EXTRA.indigo,
        fill2: EXTRA.indigo2,
        stroke: PAL.ink,
        strokeWidth: 2.15,
        material: 'cloth',
        inflate: 0.56,
        maxRadius: 14,
        textureAngle: 1.45,
        inkRole: 'main'
      });

      /* 右下へ長く流れる旅衣の前合わせ縁（小篆の右下流れ曲線に一致） */
      var lapelTrail = ribbonFromSpine([
        [114.0, 104.0, 4.4],
        [122.0, 136.0, 5.0],
        [138.0, 162.0, 4.8],
        [147.0, 173.0, 3.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.6 });
      b.addPolygon({
        id: 'robe_lapel',
        z: 0.68,
        points: lapelTrail.points,
        spine: lapelTrail.spine,
        fill: PAL.clothWarm,
        fill2: PAL.clothWarm2,
        stroke: PAL.ink,
        strokeWidth: 1.65,
        material: 'cloth',
        inflate: 0.44,
        maxRadius: 7,
        textureAngle: 1.2,
        inkRole: 'main'
      });

      /* 裾の縦ひだ陰影ライン 3 本 */
      var folds = [
        [[102.0, 110.0], [99.0, 138.0], [96.0, 162.0]],
        [[114.0, 112.0], [113.0, 138.0], [115.0, 160.0]],
        [[130.0, 110.0], [134.0, 136.0], [140.0, 160.0]]
      ];
      for (var fi = 0; fi < folds.length; fi++) {
        b.addPolyline({
          id: 'skirt_fold_' + fi,
          z: 0.76 + fi * 0.02,
          points: sampleOpenSpline(folds[fi], 4),
          taper: [0.7, 0.3],
          stroke: fi === 1 ? EXTRA.indigoLight : PAL.clothDark,
          strokeWidth: 1.2,
          opacity: 0.75,
          material: 'cloth',
          carve: fi === 1 ? 0.25 : -0.28,
          inkRole: 'detail'
        });
      }

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 8. 近（形声 2 部品・小篆：辶[semantic:左の道と足] ＋ 斤[phonetic:右の手斧]）
   * Stage 1 全体: [49.1, 24.2, 150.9, 175.8]
   * semantic[辶]: [49.1, 24.2, 96.4, 168.4] 中心 (72.8, 96.3)
   * phonetic[斤]: [101.3, 33.3, 150.9, 175.8] 中心 (126.1, 104.6)
   * ========================================================================== */
  P.registerChar('近', {
    meta: {
      grade: 2,
      group: 'motion',
      kind: 'phono',
      stage1Label: '小篆',
      officialMemo: '道を進む「辶」の意味と、音を表す「キン（斤）」を合わせた字'
    },
    phonoParts: function () {
      /* 意符 semantic[辶]: 左列の道筋と足あと（x=50..96, y=25..168） */
      var semB = createBuilder('chi_s_');
      drawZhiColumn(semB, 'zhi_', 50.0, 96.0, 25.0, 168.0, 0.16);

      /* 音符 phonetic[斤]: 右列（x=102..150, y=34..175）の小篆「斤」骨格に沿う手斧 */
      var phoB = createBuilder('chi_p_');

      /* 左寄りを真っ直ぐ下り上端で右へ反る曲がり木柄（小篆「斤」の縦柄と上反り） */
      var axeHandle = ribbonFromSpine([
        [108.0, 172.0, 5.4],
        [109.0, 128.0, 5.8],
        [110.0, 82.0, 6.2],
        [120.0, 54.0, 5.8],
        [145.0, 44.0, 5.0]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'axe_handle',
        z: 0.48,
        points: axeHandle.points,
        spine: axeHandle.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'wood',
        inflate: 0.54,
        maxRadius: 10,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 小篆「斤」右下へ弧を描いて伸びる添え木・柄の曲がり支え */
      var subHandle = ribbonFromSpine([
        [145.0, 80.0, 5.2],
        [130.0, 100.0, 5.4],
        [132.0, 136.0, 5.2],
        [146.0, 173.0, 4.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'axe_sub_grip',
        z: 0.44,
        points: subHandle.points,
        spine: subHandle.spine,
        fill: PAL.woodMid,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'wood',
        inflate: 0.50,
        maxRadius: 9,
        textureAngle: 1.5,
        inkRole: 'main'
      });

      /* 上部水平に構えた石・青銅の手斧刃（x=103..149, y=35..80） */
      var axeHead = sampleClosedSpline([
        [104.0, 38.0],
        [136.0, 35.0],
        [149.0, 48.0],
        [148.0, 74.0],
        [124.0, 82.0],
        [105.0, 72.0]
      ], 4);
      phoB.addPolygon({
        id: 'axe_blade',
        z: 0.60,
        points: axeHead,
        fill: PAL.silver,
        fill2: PAL.stoneMid,
        stroke: PAL.ink,
        strokeWidth: 2.15,
        material: 'gold',
        inflate: 0.56,
        maxRadius: 12,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 柄と斧刃をしっかり結ぶ革紐巻き */
      phoB.addPolygon({
        id: 'axe_lashing',
        z: 0.70,
        points: roundedRectPolygon(103.0, 66.0, 36.0, 18.0, 5.0, 22),
        fill: PAL.clothWarm,
        fill2: PAL.clothWarm2,
        stroke: PAL.ink,
        strokeWidth: 1.75,
        material: 'cloth',
        inflate: 0.46,
        maxRadius: 7,
        textureAngle: 0.15,
        inkRole: 'main'
      });

      /* 刃先光沢・革紐の交差・木目筋 */
      phoB.addPolyline({
        id: 'blade_hi',
        z: 0.80,
        points: sampleOpenSpline([[110.0, 42.0], [134.0, 40.0], [144.0, 52.0]], 3),
        taper: [0.65, 0.35],
        stroke: PAL.white,
        strokeWidth: 1.4,
        opacity: 0.86,
        material: 'gold',
        carve: 0.28,
        inkRole: 'detail'
      });
      phoB.addPolyline({
        id: 'lash_x1',
        z: 0.82,
        points: [[107.0, 69.0], [134.0, 81.0]],
        taper: [0.8, 0.8],
        stroke: PAL.woodDark,
        strokeWidth: 1.25,
        opacity: 0.78,
        material: 'cloth',
        carve: -0.28,
        inkRole: 'detail'
      });
      phoB.addPolyline({
        id: 'lash_x2',
        z: 0.84,
        points: [[134.0, 69.0], [107.0, 81.0]],
        taper: [0.8, 0.8],
        stroke: PAL.woodDark,
        strokeWidth: 1.25,
        opacity: 0.78,
        material: 'cloth',
        carve: -0.28,
        inkRole: 'detail'
      });
      phoB.addPolyline({
        id: 'handle_grain',
        z: 0.86,
        points: [[109.0, 92.0], [108.5, 162.0]],
        taper: [0.65, 0.35],
        stroke: PAL.woodHi,
        strokeWidth: 1.2,
        opacity: 0.72,
        material: 'wood',
        carve: 0.22,
        inkRole: 'detail'
      });

      return [
        { role: 'semantic', part: '辶', scene: semB.shapes },
        { role: 'phonetic', part: '斤', scene: phoB.shapes }
      ];
    }
  });

  /* ==========================================================================
   * 9. 週（形声・大篆・単色 Stage 1：左〜下をめぐる道「辶」＋内側の田畑区画「周」）
   * Stage 1 BBox: [34.9, 31.0, 165.1, 169.0] (130.2×138.0) 中心 (100.0, 100.0)
   * ※ 単色 Stage 1 のため build 単一シーン必須
   * ========================================================================== */
  P.registerChar('週', {
    meta: {
      grade: 2,
      group: 'motion',
      kind: 'phono',
      stage1Label: '大篆',
      officialMemo: '道を進む「辶」の意味と、区画された田畑がめぐる音符「周（シュウ）」を合わせた字'
    },
    build: function () {
      var b = createBuilder('syu_');

      /* 周囲の土影（glow） */
      b.addPolygon({
        id: 'week_glow',
        z: 0.04,
        points: ellipsePolygon(100.0, 166.0, 62.0, 7.0, 0, 24),
        fill: PAL.earthShadow,
        fill2: PAL.earthDark,
        opacity: 0.20,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.14,
        maxRadius: 12,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 左上から左を下り、下端をぐるりと右へ巡る道「辶」（大篆骨格に一致） */
      var roadL = ribbonFromSpine([
        [44.0, 38.0, 6.2],
        [42.0, 68.0, 6.6],
        [44.0, 114.0, 7.0],
        [52.0, 156.0, 7.8],
        [104.0, 161.0, 8.2],
        [158.0, 160.0, 7.0]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'road_loop',
        z: 0.18,
        points: roadL.points,
        spine: roadL.spine,
        fill: EXTRA.roadSand,
        fill2: PAL.earthMid,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'wood',
        inflate: 0.48,
        maxRadius: 11,
        textureAngle: 0.1,
        inkRole: 'main'
      });

      /* 左上の道しるべ・歩く足あと（止） */
      b.addShapes(R.buildWithBox(
        R.footStopRig,
        'syu_ft_',
        [36.0, 96.0, 62.0, 142.0],
        {},
        { keepAspect: true, zRange: [0.28, 0.38] }
      ));

      /* 右上内側：区画された田畑がめぐる「周」（x=72..162, y=32..142） */
      /* 外枠でぐるりと取り囲む区画土手（大篆「周」の外囲い） */
      var frameOuter = ribbonFromSpine([
        [78.0, 138.0, 6.0],
        [77.0, 74.0, 6.4],
        [82.0, 40.0, 6.4],
        [118.0, 37.0, 6.8],
        [154.0, 42.0, 6.4],
        [157.0, 88.0, 6.4],
        [155.0, 138.0, 6.0]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'shu_enclosure',
        z: 0.42,
        points: frameOuter.points,
        spine: frameOuter.spine,
        fill: PAL.earthMid,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 2.15,
        material: 'wood',
        inflate: 0.50,
        maxRadius: 10,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 内側上段：十字に仕切られた 4 区画の田畑 */
      b.addShapes(R.buildWithBox(
        R.riceFieldRig,
        'syu_fd_',
        [83.0, 43.0, 151.0, 94.0],
        {},
        { keepAspect: false, maxStretch: 1.4, zRange: [0.48, 0.64] }
      ));

      /* 内側下段：周の下部区画口「口」（集落・水門の口） */
      b.addShapes(R.buildWithBox(
        R.mouthVesselRig,
        'syu_mt_',
        [92.0, 98.0, 142.0, 136.0],
        {},
        { keepAspect: false, maxStretch: 1.35, zRange: [0.66, 0.78] }
      ));

      /* 道端の敷石・踏み跡ハイライト */
      b.addPolygon({
        id: 'road_pebble_1',
        z: 0.82,
        points: ellipsePolygon(86.0, 161.0, 7.2, 3.8, 0, 16),
        fill: PAL.stoneLight,
        fill2: PAL.stoneMid,
        stroke: PAL.inkSoft,
        strokeWidth: 1.15,
        material: 'wood',
        inflate: 0.32,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'road_pebble_2',
        z: 0.84,
        points: ellipsePolygon(132.0, 161.0, 7.6, 3.8, 0.05, 16),
        fill: PAL.stoneLight,
        fill2: PAL.stoneMid,
        stroke: PAL.inkSoft,
        strokeWidth: 1.15,
        material: 'wood',
        inflate: 0.32,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'road_hi',
        z: 0.88,
        points: sampleOpenSpline([[44.0, 48.0], [44.0, 148.0], [102.0, 160.0], [150.0, 160.0]], 4),
        taper: [0.55, 0.4],
        stroke: PAL.woodHi,
        strokeWidth: 1.25,
        opacity: 0.72,
        material: 'wood',
        carve: 0.22,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 10. 来（象形・甲骨文「來」：実った麦の株・穂と左右へ垂れる葉・張り根）
   * Stage 1 BBox: [58.4, 20.1, 142.0, 179.1] (83.6×159.0) 中心 (100.2, 99.6)
   * ========================================================================== */
  P.registerChar('来', {
    meta: {
      grade: 2,
      group: 'motion',
      kind: 'picto',
      stage1Label: '甲骨文',
      officialMemo: '旧字は「來」。実った麦の株の象形。中国の上古音で「来る」と同じ音だったため仮借された'
    },
    build: function () {
      var b = createBuilder('kur_');

      /* 株元の柔らかい土影（glow） */
      b.addPolygon({
        id: 'wheat_glow',
        z: 0.04,
        points: ellipsePolygon(100.0, 174.0, 34.0, 6.0, 0, 22),
        fill: PAL.earthShadow,
        fill2: PAL.earthDark,
        opacity: 0.22,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.14,
        maxRadius: 10,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 下段の左右に張る根・下葉（甲骨文「來」の下部左右分岐 x=76..128, y=126..168） */
      var rootL = ribbonFromSpine([
        [99.0, 128.0, 4.4],
        [88.0, 146.0, 3.8],
        [76.0, 164.0, 2.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 3.0 });
      b.addPolygon({
        id: 'root_l',
        z: 0.22,
        points: rootL.points,
        spine: rootL.spine,
        fill: PAL.earthMid,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 1.85,
        material: 'wood',
        inflate: 0.42,
        maxRadius: 6,
        textureAngle: 2.1,
        inkRole: 'main'
      });

      var rootR = ribbonFromSpine([
        [101.0, 128.0, 4.4],
        [114.0, 146.0, 3.8],
        [128.0, 163.0, 2.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 3.0 });
      b.addPolygon({
        id: 'root_r',
        z: 0.24,
        points: rootR.points,
        spine: rootR.spine,
        fill: PAL.earthMid,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 1.85,
        material: 'wood',
        inflate: 0.42,
        maxRadius: 6,
        textureAngle: 1.0,
        inkRole: 'main'
      });

      /* 中央を真っ直ぐ縦に貫く麦の茎（y=22..177） */
      var stalk = ribbonFromSpine([
        [100.0, 26.0, 4.4],
        [100.0, 78.0, 5.2],
        [100.0, 134.0, 5.6],
        [100.0, 176.0, 4.6]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'wheat_stalk',
        z: 0.34,
        points: stalk.points,
        spine: stalk.spine,
        fill: EXTRA.strawLight,
        fill2: EXTRA.strawDark,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'foliage',
        inflate: 0.52,
        maxRadius: 9,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 中段から上向きに大きく弧を描いて左右へ垂れる 2 枚の長い麦の葉（甲骨文「來」の象徴） */
      var leafL = ribbonFromSpine([
        [98.0, 96.0, 5.2],
        [84.0, 66.0, 5.8],
        [72.0, 66.0, 5.2],
        [60.0, 94.0, 3.0]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 4.0 });
      b.addPolygon({
        id: 'wheat_leaf_l',
        z: 0.44,
        points: leafL.points,
        spine: leafL.spine,
        fill: PAL.leafMid,
        fill2: PAL.leafDeep2,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'foliage',
        inflate: 0.48,
        maxRadius: 9,
        textureAngle: -0.9,
        inkRole: 'main'
      });

      var leafR = ribbonFromSpine([
        [102.0, 96.0, 5.2],
        [116.0, 66.0, 5.8],
        [128.0, 66.0, 5.2],
        [140.0, 94.0, 3.0]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 4.0 });
      b.addPolygon({
        id: 'wheat_leaf_r',
        z: 0.46,
        points: leafR.points,
        spine: leafR.spine,
        fill: PAL.leafMid,
        fill2: PAL.leafDeep2,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'foliage',
        inflate: 0.48,
        maxRadius: 9,
        textureAngle: 0.9,
        inkRole: 'main'
      });

      /* 頂部の黄金色に実った麦穂（左右に互い違いに並んだふっくら麦粒） */
      var grains = [
        { cx: 95.5, cy: 36.0, rot: -0.35, z: 0.60 },
        { cx: 104.5, cy: 38.0, rot: 0.35, z: 0.61 },
        { cx: 94.5, cy: 49.0, rot: -0.40, z: 0.62 },
        { cx: 105.5, cy: 51.0, rot: 0.40, z: 0.63 },
        { cx: 95.0, cy: 62.0, rot: -0.38, z: 0.64 },
        { cx: 105.0, cy: 64.0, rot: 0.38, z: 0.65 },
        { cx: 100.0, cy: 27.5, rot: 0.0, z: 0.68 }
      ];
      for (var gi = 0; gi < grains.length; gi++) {
        var gr = grains[gi];
        b.addPolygon({
          id: 'grain_' + gi,
          z: gr.z,
          points: ellipsePolygon(gr.cx, gr.cy, 5.4, 8.2, gr.rot, 18),
          fill: EXTRA.wheatGold,
          fill2: EXTRA.wheatGold2,
          stroke: PAL.ink,
          strokeWidth: 1.65,
          material: 'gold',
          inflate: 0.54,
          maxRadius: 7,
          textureAngle: gr.rot,
          inkRole: 'main'
        });
      }

      /* 麦穂からすっと伸びる芒（のぎ・細いひげ）と葉脈・茎節 */
      var awns = [
        [[95.0, 32.0], [90.0, 21.0]],
        [[100.0, 25.0], [100.0, 19.5]],
        [[105.0, 32.0], [110.0, 21.0]]
      ];
      for (var ai = 0; ai < awns.length; ai++) {
        b.addPolyline({
          id: 'awn_' + ai,
          z: 0.74 + ai * 0.01,
          points: awns[ai],
          taper: [0.8, 0.2],
          stroke: EXTRA.wheatGold2,
          strokeWidth: 1.15,
          opacity: 0.86,
          material: 'gold',
          carve: 0.2,
          inkRole: 'detail'
        });
      }

      b.addPolyline({
        id: 'leaf_vein_l',
        z: 0.80,
        points: sampleOpenSpline([[94.0, 88.0], [82.0, 66.0], [66.0, 82.0]], 4),
        taper: [0.65, 0.25],
        stroke: PAL.leafFresh,
        strokeWidth: 1.2,
        opacity: 0.76,
        material: 'foliage',
        carve: 0.25,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'leaf_vein_r',
        z: 0.82,
        points: sampleOpenSpline([[106.0, 88.0], [118.0, 66.0], [134.0, 82.0]], 4),
        taper: [0.65, 0.25],
        stroke: PAL.leafFresh,
        strokeWidth: 1.2,
        opacity: 0.76,
        material: 'foliage',
        carve: 0.25,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'stalk_node_1',
        z: 0.84,
        points: [[94.5, 108.0], [105.5, 108.0]],
        taper: [0.85, 0.85],
        stroke: EXTRA.strawDark,
        strokeWidth: 1.45,
        opacity: 0.82,
        material: 'wood',
        carve: -0.30,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'stalk_node_2',
        z: 0.86,
        points: [[94.5, 146.0], [105.5, 146.0]],
        taper: [0.85, 0.85],
        stroke: EXTRA.strawDark,
        strokeWidth: 1.45,
        opacity: 0.82,
        material: 'wood',
        carve: -0.30,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 11. 帰（会意・小篆「歸」：左上＝土盛り岡「𠂤」、左下＝足「止」、右＝ほうき「帚」）
   * Stage 1 BBox: [52.4, 18.8, 149.5, 181.2] (97.1×162.4) 中心 (101.0, 100.0)
   * ========================================================================== */
  P.registerChar('帰', {
    meta: {
      grade: 2,
      group: 'motion',
      kind: 'compound',
      stage1Label: '小篆',
      officialMemo: '旧字は「歸」。音符「𠂤（土盛り・岡）」と足「止」、ほうき「帚」を合わせた字（新字体で「帰」に省略）'
    },
    build: function () {
      var b = createBuilder('kae_');

      /* 足元の接地影（glow） */
      b.addPolygon({
        id: 'return_glow',
        z: 0.04,
        points: ellipsePolygon(101.0, 179.0, 44.0, 6.0, 0, 22),
        fill: PAL.earthShadow,
        fill2: PAL.earthDark,
        opacity: 0.20,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.14,
        maxRadius: 10,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 1) 左上：二段の土盛り・岡「𠂤」（x=53..89, y=20..108） */
      var hillSpine = ribbonFromSpine([
        [59.0, 22.0, 5.2],
        [58.0, 64.0, 5.6],
        [58.0, 105.0, 5.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'hill_cliff',
        z: 0.22,
        points: hillSpine.points,
        spine: hillSpine.spine,
        fill: PAL.earthMid,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'wood',
        inflate: 0.48,
        maxRadius: 8,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      var moundTop = sampleClosedSpline([
        [60.0, 26.0],
        [80.0, 28.0],
        [88.0, 44.0],
        [80.0, 60.0],
        [60.0, 62.0]
      ], 4);
      b.addPolygon({
        id: 'hill_mound_top',
        z: 0.28,
        points: moundTop,
        fill: PAL.earthLight,
        fill2: PAL.earthMid,
        stroke: PAL.ink,
        strokeWidth: 1.95,
        material: 'wood',
        inflate: 0.56,
        maxRadius: 10,
        textureAngle: 0,
        inkRole: 'main'
      });

      var moundBot = sampleClosedSpline([
        [60.0, 64.0],
        [82.0, 66.0],
        [90.0, 84.0],
        [82.0, 102.0],
        [60.0, 104.0]
      ], 4);
      b.addPolygon({
        id: 'hill_mound_bot',
        z: 0.30,
        points: moundBot,
        fill: PAL.earthLight,
        fill2: PAL.earthMid,
        stroke: PAL.ink,
        strokeWidth: 1.95,
        material: 'wood',
        inflate: 0.56,
        maxRadius: 10,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 岡の緑の草むらアクセント */
      b.addPolygon({
        id: 'hill_grass',
        z: 0.34,
        points: leafPolygon({ x: 75.0, y: 27.0, len: 14.0, width: 6.5, angleDeg: -12, bend: -1.2 }),
        fill: PAL.leafMid,
        fill2: PAL.leafDeep,
        stroke: PAL.ink,
        strokeWidth: 1.35,
        material: 'foliage',
        inflate: 0.38,
        maxRadius: 5,
        textureAngle: -0.2,
        inkRole: 'detail'
      });

      /* 2) 左下：歩く足あと「止」（x=53..94, y=112..179） */
      b.addShapes(R.buildWithBox(
        R.footStopRig,
        'kae_ft_',
        [53.0, 112.0, 94.0, 179.0],
        {},
        { keepAspect: false, maxStretch: 1.35, zRange: [0.36, 0.50] }
      ));

      /* 3) 右列全体：竹ほうき「帚」（x=96..149, y=22..180） */
      /* ほうきの竹柄（中央縦軸） */
      var broomShaft = ribbonFromSpine([
        [123.0, 26.0, 4.4],
        [123.0, 88.0, 4.8],
        [123.0, 178.0, 4.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'broom_shaft',
        z: 0.54,
        points: broomShaft.points,
        spine: broomShaft.spine,
        fill: PAL.bambooLight,
        fill2: PAL.bambooDark,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'wood',
        inflate: 0.50,
        maxRadius: 8,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 上部：ほうきを手で握る柄頭・横結び飾り（小篆「帚」上段の「ヨ」状構造） */
      var topBars = [
        { id: 'grip_top', y: 27.0, w: 40.0 },
        { id: 'grip_mid', y: 42.0, w: 38.0 },
        { id: 'grip_bot', y: 57.0, w: 44.0 }
      ];
      for (var gi = 0; gi < topBars.length; gi++) {
        var gb = topBars[gi];
        b.addPolygon({
          id: gb.id,
          z: 0.60 + gi * 0.02,
          points: roundedRectPolygon(123.0 - gb.w * 0.5, gb.y, gb.w, 8.2, 3.5, 20),
          fill: PAL.woodLight,
          fill2: PAL.woodMid,
          stroke: PAL.ink,
          strokeWidth: 1.65,
          material: 'wood',
          inflate: 0.44,
          maxRadius: 6,
          textureAngle: 0,
          inkRole: 'main'
        });
      }

      /* 中段：布掛け枠・穂先を束ねる横帯（小篆「帚」中段の「冖」枠） */
      var collarFrame = ribbonFromSpine([
        [99.0, 102.0, 4.6],
        [99.0, 82.0, 5.2],
        [123.0, 78.0, 5.8],
        [147.0, 82.0, 5.2],
        [147.0, 102.0, 4.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'broom_collar_frame',
        z: 0.68,
        points: collarFrame.points,
        spine: collarFrame.spine,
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

      /* 下段：豊かに束ねたほうきの穂先束（左右に広がり中央が長く垂れる小篆シルエット） */
      var bristleBundle = sampleClosedSpline([
        [105.0, 96.0],
        [141.0, 96.0],
        [147.0, 134.0],
        [143.0, 174.0],
        [123.0, 179.0],
        [103.0, 174.0],
        [99.0, 134.0]
      ], 5);
      b.addPolygon({
        id: 'broom_bristles',
        z: 0.58,
        points: bristleBundle,
        fill: EXTRA.strawLight,
        fill2: EXTRA.strawDark,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'foliage',
        inflate: 0.54,
        maxRadius: 13,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 穂先を縛る麻縄と竹穂の縦筋 */
      b.addPolygon({
        id: 'broom_bind',
        z: 0.74,
        points: roundedRectPolygon(103.0, 104.0, 40.0, 9.0, 3.5, 20),
        fill: EXTRA.ropeLight,
        fill2: EXTRA.ropeDark,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'cloth',
        inflate: 0.42,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });

      var bristleLines = [
        [[110.0, 114.0], [107.0, 168.0]],
        [[117.0, 114.0], [116.0, 172.0]],
        [[129.0, 114.0], [130.0, 172.0]],
        [[136.0, 114.0], [139.0, 168.0]]
      ];
      for (var bi = 0; bi < bristleLines.length; bi++) {
        b.addPolyline({
          id: 'bristle_line_' + bi,
          z: 0.80 + bi * 0.015,
          points: bristleLines[bi],
          taper: [0.75, 0.35],
          stroke: EXTRA.strawDark,
          strokeWidth: 1.15,
          opacity: 0.76,
          material: 'wood',
          carve: -0.25,
          inkRole: 'detail'
        });
      }

      /* 岡の土層ライン */
      b.addPolyline({
        id: 'hill_layer_1',
        z: 0.88,
        points: sampleOpenSpline([[64.0, 44.0], [74.0, 46.0], [82.0, 44.0]], 3),
        taper: [0.6, 0.35],
        stroke: PAL.woodHi,
        strokeWidth: 1.1,
        opacity: 0.72,
        material: 'wood',
        carve: 0.22,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'hill_layer_2',
        z: 0.90,
        points: sampleOpenSpline([[64.0, 84.0], [75.0, 86.0], [84.0, 84.0]], 3),
        taper: [0.6, 0.35],
        stroke: PAL.woodHi,
        strokeWidth: 1.1,
        opacity: 0.72,
        material: 'wood',
        carve: 0.22,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 12. 後（会意・甲骨文：糸束「幺」＋引きずる下向き足「夂」 ※「彳」なし！）
   * Stage 1 BBox: [76.1, 24.4, 123.9, 175.6] (47.8×151.2) 中心 (100.0, 100.0)
   * ※ BDD 個別アサーション: inkBBox.w <= 80 && inkBBox.h >= 110
   * ========================================================================== */
  P.registerChar('後', {
    meta: {
      grade: 2,
      group: 'motion',
      kind: 'compound',
      stage1Label: '甲骨文',
      officialMemo: '甲骨文は糸「幺」と引きずる足「夂」を合わせ、足に糸が絡まって遅れる姿。小篆で道「彳」が加わった'
    },
    build: function () {
      var b = createBuilder('ato_');

      /* 引きずる足元の小さな影（glow） */
      b.addPolygon({
        id: 'lag_glow',
        z: 0.04,
        points: ellipsePolygon(100.0, 173.0, 24.0, 5.5, 0, 20),
        fill: PAL.earthShadow,
        fill2: PAL.earthDark,
        opacity: 0.20,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.14,
        maxRadius: 9,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 上〜中段：2 連に撚り合わせた絹糸束「幺」（x=84..116, y=25..106） */
      var loopTop = sampleClosedSpline([
        [98.0, 25.5],
        [111.0, 38.0],
        [111.0, 55.0],
        [100.0, 68.0],
        [89.0, 55.0],
        [88.0, 38.0]
      ], 4);
      b.addPolygon({
        id: 'silk_loop_top',
        z: 0.34,
        points: loopTop,
        fill: EXTRA.silkCream,
        fill2: EXTRA.silkCream2,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'cloth',
        inflate: 0.60,
        maxRadius: 11,
        textureAngle: 1.57,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'silk_hole_top',
        z: 0.38,
        points: ellipsePolygon(99.5, 47.0, 4.4, 9.5, 0.05, 16),
        fill: PAL.earthDark,
        fill2: PAL.inkDeep,
        stroke: PAL.ink,
        strokeWidth: 1.25,
        material: 'cloth',
        inflate: 0.18,
        maxRadius: 4,
        textureAngle: 1.57,
        inkRole: 'detail'
      });

      var loopBot = sampleClosedSpline([
        [100.0, 66.0],
        [114.0, 80.0],
        [114.0, 96.0],
        [102.0, 108.0],
        [88.0, 96.0],
        [86.0, 80.0]
      ], 4);
      b.addPolygon({
        id: 'silk_loop_bot',
        z: 0.36,
        points: loopBot,
        fill: EXTRA.silkCream,
        fill2: EXTRA.silkCream2,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'cloth',
        inflate: 0.60,
        maxRadius: 11,
        textureAngle: 1.57,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'silk_hole_bot',
        z: 0.40,
        points: ellipsePolygon(100.5, 87.0, 4.8, 9.5, -0.05, 16),
        fill: PAL.earthDark,
        fill2: PAL.inkDeep,
        stroke: PAL.ink,
        strokeWidth: 1.25,
        material: 'cloth',
        inflate: 0.18,
        maxRadius: 4,
        textureAngle: 1.57,
        inkRole: 'detail'
      });

      /* 糸束のくびれ結び帯（朱紐） */
      b.addPolygon({
        id: 'silk_knot_mid',
        z: 0.48,
        points: roundedRectPolygon(91.0, 63.0, 19.0, 7.5, 3.2, 18),
        fill: PAL.clothWarm,
        fill2: PAL.clothWarm2,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'cloth',
        inflate: 0.44,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 下段：糸が絡まって後ろへ引きずる下向きの足「夂」（x=76..124, y=108..175） */
      /* 足首から右下へ長く引きずるかかと・足軸 */
      var dragSole = sampleClosedSpline([
        [98.0, 108.0],
        [111.0, 114.0],
        [114.0, 138.0],
        [123.0, 172.0],
        [112.0, 174.0],
        [98.0, 152.0],
        [86.0, 134.0]
      ], 4);
      b.addPolygon({
        id: 'drag_foot_body',
        z: 0.56,
        points: dragSole,
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'skin',
        inflate: 0.58,
        maxRadius: 11,
        textureAngle: 1.2,
        inkRole: 'main'
      });

      /* 左下へ引きずる 2 本の足指（甲骨文「夂」の左下2本の分岐） */
      var dragToe1 = ribbonFromSpine([
        [95.0, 122.0, 4.8],
        [84.0, 134.0, 4.4],
        [77.0, 144.0, 3.6]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'drag_toe_1',
        z: 0.62,
        points: dragToe1.points,
        spine: dragToe1.spine,
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 1.85,
        material: 'skin',
        inflate: 0.48,
        maxRadius: 6,
        textureAngle: 2.3,
        inkRole: 'main'
      });

      var dragToe2 = ribbonFromSpine([
        [102.0, 138.0, 5.0],
        [94.0, 154.0, 4.4],
        [89.0, 166.0, 3.6]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'drag_toe_2',
        z: 0.64,
        points: dragToe2.points,
        spine: dragToe2.spine,
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 1.85,
        material: 'skin',
        inflate: 0.48,
        maxRadius: 6,
        textureAngle: 2.0,
        inkRole: 'main'
      });

      /* 足首に巻きついて遅れさせる絡まり糸端 */
      var tangleCord = ribbonFromSpine([
        [100.0, 104.0, 3.2],
        [111.0, 118.0, 3.0],
        [94.0, 130.0, 2.8],
        [113.0, 144.0, 2.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'tangle_cord',
        z: 0.72,
        points: tangleCord.points,
        spine: tangleCord.spine,
        fill: EXTRA.silkRose,
        fill2: EXTRA.silkRose2,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'cloth',
        inflate: 0.40,
        maxRadius: 5,
        textureAngle: 0.5,
        inkRole: 'main'
      });

      /* 絹糸の撚り筋とハイライト */
      b.addPolyline({
        id: 'silk_sheen_1',
        z: 0.80,
        points: sampleOpenSpline([[92.0, 36.0], [90.0, 48.0], [94.0, 60.0]], 3),
        taper: [0.55, 0.3],
        stroke: PAL.white,
        strokeWidth: 1.2,
        opacity: 0.78,
        material: 'cloth',
        carve: 0.25,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'silk_sheen_2',
        z: 0.82,
        points: sampleOpenSpline([[91.0, 76.0], [90.0, 88.0], [95.0, 100.0]], 3),
        taper: [0.55, 0.3],
        stroke: PAL.white,
        strokeWidth: 1.2,
        opacity: 0.78,
        material: 'cloth',
        carve: 0.25,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'foot_shade',
        z: 0.86,
        points: sampleOpenSpline([[106.0, 124.0], [112.0, 146.0], [117.0, 166.0]], 3),
        taper: [0.65, 0.3],
        stroke: PAL.earthMid,
        strokeWidth: 1.2,
        opacity: 0.68,
        material: 'skin',
        carve: -0.28,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'silk_twist_1',
        z: 0.88,
        points: sampleOpenSpline([[93.0, 34.0], [106.0, 44.0], [95.0, 58.0]], 3),
        taper: [0.6, 0.3],
        stroke: EXTRA.silkCream2,
        strokeWidth: 1.1,
        opacity: 0.72,
        material: 'cloth',
        carve: -0.22,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'silk_twist_2',
        z: 0.90,
        points: sampleOpenSpline([[92.0, 76.0], [108.0, 86.0], [96.0, 100.0]], 3),
        taper: [0.6, 0.3],
        stroke: EXTRA.silkCream2,
        strokeWidth: 1.1,
        opacity: 0.72,
        material: 'cloth',
        carve: -0.22,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'silk_knot_bot',
        z: 0.92,
        points: roundedRectPolygon(92.0, 102.0, 17.0, 6.4, 2.8, 16),
        fill: PAL.clothWarm,
        fill2: PAL.clothWarm2,
        stroke: PAL.ink,
        strokeWidth: 1.4,
        material: 'cloth',
        inflate: 0.40,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 13. 前（会意・金文「歬」：上＝前向きの足「止」、下＝縦向きの小舟「舟」 ※「刂」なし！）
   * Stage 1 BBox: [69.1, 24.4, 130.9, 175.6] (61.8×151.2) 中心 (100.0, 100.0)
   * ※ BDD 個別アサーション: inkBBox.w <= 90 && inkBBox.h >= 110
   * ========================================================================== */
  P.registerChar('前', {
    meta: {
      grade: 2,
      group: 'motion',
      kind: 'compound',
      stage1Label: '金文',
      officialMemo: '原字は「歬」。足「止」と「舟」を合わせ、舟に乗って前へ進む姿。のちに「刂（刀）」が添えられた'
    },
    build: function () {
      var b = createBuilder('mae_');

      /* 小舟を包む淡い水面光（glow） */
      b.addPolygon({
        id: 'water_glow',
        z: 0.04,
        points: ellipsePolygon(100.0, 136.0, 36.0, 44.0, 0, 22),
        fill: PAL.waterLight,
        fill2: PAL.waterMid,
        opacity: 0.22,
        stroke: null,
        strokeWidth: 0,
        material: 'cloth',
        inflate: 0.14,
        maxRadius: 12,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 上段：前へ踏み出す足あと「止」（x=72..126, y=25..88） */
      b.addShapes(R.buildWithBox(
        R.footStopRig,
        'mae_ft_',
        [72.0, 25.0, 126.0, 88.0],
        {},
        { keepAspect: false, maxStretch: 1.35, zRange: [0.20, 0.42] }
      ));

      /* 下段：金文「歬」下部の縦向き木造小舟「舟」（x=70..130, y=90..175） */
      /* 舟の縦長外殻（舳先が上・艫がやや左下へ流れる金文シルエット） */
      var hullOuter = sampleClosedSpline([
        [102.0, 91.0],
        [124.0, 98.0],
        [128.0, 126.0],
        [123.0, 158.0],
        [106.0, 174.5],
        [82.0, 172.0],
        [72.0, 148.0],
        [74.0, 114.0],
        [82.0, 96.0]
      ], 5);
      b.addPolygon({
        id: 'boat_hull',
        z: 0.48,
        points: hullOuter,
        fill: PAL.woodLight,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.25,
        material: 'wood',
        inflate: 0.62,
        maxRadius: 14,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 舟の内側くぼみ（船底デッキ） */
      var hullInner = sampleClosedSpline([
        [101.0, 102.0],
        [116.0, 108.0],
        [118.0, 132.0],
        [114.0, 156.0],
        [100.0, 164.0],
        [86.0, 156.0],
        [82.0, 132.0],
        [85.0, 108.0]
      ], 4);
      b.addPolygon({
        id: 'boat_deck',
        z: 0.56,
        points: hullInner,
        fill: PAL.woodDark,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 1.55,
        material: 'wood',
        inflate: 0.22,
        maxRadius: 9,
        textureAngle: 1.57,
        inkRole: 'detail'
      });

      /* 船体を渡す 3 本の横梁（座板・金文「舟」の横筋） */
      var thwarts = [
        { id: 'thwart_1', x: 78.0, y: 112.0, w: 46.0, h: 9.0 },
        { id: 'thwart_2', x: 76.0, y: 132.0, w: 50.0, h: 9.5 },
        { id: 'thwart_3', x: 79.0, y: 152.0, w: 44.0, h: 9.0 }
      ];
      for (var tw = 0; tw < thwarts.length; tw++) {
        var t = thwarts[tw];
        b.addPolygon({
          id: t.id,
          z: 0.64 + tw * 0.03,
          points: roundedRectPolygon(t.x, t.y, t.w, t.h, 3.5, 20),
          fill: PAL.woodLight,
          fill2: PAL.woodMid,
          stroke: PAL.ink,
          strokeWidth: 1.7,
          material: 'wood',
          inflate: 0.44,
          maxRadius: 6,
          textureAngle: 0,
          inkRole: 'main'
        });
      }

      /* 舷側の木目ハイライトと進行するさざ波（幅を広げないよう船体脇に収める） */
      b.addPolyline({
        id: 'gunwale_hi_l',
        z: 0.80,
        points: sampleOpenSpline([[80.0, 102.0], [75.0, 128.0], [78.0, 158.0]], 4),
        taper: [0.6, 0.35],
        stroke: PAL.woodHi,
        strokeWidth: 1.25,
        opacity: 0.78,
        material: 'wood',
        carve: 0.25,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'wake_wave_1',
        z: 0.84,
        points: sampleOpenSpline([[82.0, 175.0], [100.0, 172.0], [118.0, 175.0]], 3),
        taper: [0.45, 0.45],
        stroke: PAL.waterMid,
        strokeWidth: 1.25,
        opacity: 0.75,
        material: 'cloth',
        carve: 0.2,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 14. 引（会意・金文：二重湾曲の木弓「弓」と右脇でピンと張る縦の弓弦「丨」）
   * Stage 1 BBox: [60.8, 26.7, 139.2, 173.3] (78.4×146.6) 中心 (100.0, 100.0)
   * ========================================================================== */
  P.registerChar('引', {
    meta: {
      grade: 2,
      group: 'motion',
      kind: 'compound',
      stage1Label: '金文',
      officialMemo: '弓と、弦を張る縦線を合わせ、弓を引きしぼる形'
    },
    build: function () {
      var b = createBuilder('hik_');

      /* 張り詰めた弓まわりの柔らかな影（glow） */
      b.addPolygon({
        id: 'bow_glow',
        z: 0.04,
        points: ellipsePolygon(100.0, 100.0, 38.0, 68.0, 0, 22),
        fill: PAL.earthShadow,
        fill2: PAL.earthDark,
        opacity: 0.16,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.14,
        maxRadius: 12,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 弓の上下弭（はず）と右の引き弦を結ぶ張り糸（緊張感の斜め弦） */
      b.addPolyline({
        id: 'tension_upper',
        z: 0.22,
        points: sampleOpenSpline([[68.0, 30.0], [104.0, 56.0], [134.0, 86.0]], 4),
        taper: [0.85, 0.85],
        stroke: PAL.inkSoft,
        strokeWidth: 1.5,
        opacity: 0.84,
        material: 'cloth',
        carve: 0.15,
        inkRole: 'main'
      });
      b.addPolyline({
        id: 'tension_lower',
        z: 0.24,
        points: sampleOpenSpline([[134.0, 86.0], [104.0, 134.0], [72.0, 171.0]], 4),
        taper: [0.85, 0.85],
        stroke: PAL.inkSoft,
        strokeWidth: 1.5,
        opacity: 0.84,
        material: 'cloth',
        carve: 0.15,
        inkRole: 'main'
      });

      /* 左〜中央：金文「引」の二重湾曲する複合木弓（上湾曲→中央くびれ→下湾曲→下軸） */
      var bowLimb = ribbonFromSpine([
        [67.0, 29.0, 4.4],
        [104.0, 42.0, 5.6],
        [104.0, 62.0, 5.8],
        [72.0, 84.0, 6.4],
        [114.0, 108.0, 6.0],
        [98.0, 136.0, 5.6],
        [72.0, 171.0, 4.6]
      ], { samplesPerSeg: 5, capStart: 'pointed', capEnd: 'pointed', tipStartLen: 3.0, tipEndLen: 3.0 });
      b.addPolygon({
        id: 'bow_limb',
        z: 0.42,
        points: bowLimb.points,
        spine: bowLimb.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.3,
        material: 'wood',
        inflate: 0.58,
        maxRadius: 10,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 右側：弓を引き絞ってピンと縦に張る太い弦の縦線「丨」（x=124..139, y=42..152） */
      var pullCord = ribbonFromSpine([
        [134.0, 44.0, 3.8],
        [135.0, 88.0, 4.6],
        [126.0, 114.0, 4.2],
        [124.0, 154.0, 3.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'pull_string_bar',
        z: 0.50,
        points: pullCord.points,
        spine: pullCord.spine,
        fill: EXTRA.ropeLight,
        fill2: EXTRA.ropeDark,
        stroke: PAL.ink,
        strokeWidth: 1.95,
        material: 'cloth',
        inflate: 0.48,
        maxRadius: 7,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 中央くびれの握り革（朱革巻き） */
      b.addPolygon({
        id: 'bow_grip',
        z: 0.60,
        points: roundedRectPolygon(64.0, 74.0, 18.0, 22.0, 5.0, 20),
        fill: PAL.clothWarm,
        fill2: PAL.clothWarm2,
        stroke: PAL.ink,
        strokeWidth: 1.75,
        material: 'cloth',
        inflate: 0.48,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 右の弦を引く矢つがえ点（金環・引き結び） */
      b.addPolygon({
        id: 'draw_knot',
        z: 0.66,
        points: circlePolygon(134.0, 86.0, 5.4, 18),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'gold',
        inflate: 0.50,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 上下端の弭（はず）金輪と籐巻き */
      b.addPolygon({
        id: 'nock_top',
        z: 0.68,
        points: circlePolygon(68.0, 29.5, 4.6, 18),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'gold',
        inflate: 0.44,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'nock_bot',
        z: 0.70,
        points: circlePolygon(72.0, 170.5, 4.6, 18),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'gold',
        inflate: 0.44,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 木弓の艶・握り巻き線・引き張り筋 */
      b.addPolyline({
        id: 'bow_wood_hi',
        z: 0.78,
        points: sampleOpenSpline([[82.0, 36.0], [104.0, 50.0], [82.0, 80.0], [112.0, 108.0], [84.0, 152.0]], 4),
        taper: [0.55, 0.35],
        stroke: PAL.woodHi,
        strokeWidth: 1.25,
        opacity: 0.78,
        material: 'wood',
        carve: 0.25,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'grip_wrap_1',
        z: 0.82,
        points: [[66.0, 81.0], [80.0, 81.0]],
        taper: [0.85, 0.85],
        stroke: PAL.woodDark,
        strokeWidth: 1.2,
        opacity: 0.78,
        material: 'cloth',
        carve: -0.25,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'grip_wrap_2',
        z: 0.84,
        points: [[66.0, 89.0], [80.0, 89.0]],
        taper: [0.85, 0.85],
        stroke: PAL.woodDark,
        strokeWidth: 1.2,
        opacity: 0.78,
        material: 'cloth',
        carve: -0.25,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'cord_hi',
        z: 0.86,
        points: sampleOpenSpline([[134.0, 52.0], [134.0, 88.0], [125.0, 142.0]], 3),
        taper: [0.6, 0.3],
        stroke: PAL.woodHi,
        strokeWidth: 1.1,
        opacity: 0.72,
        material: 'cloth',
        carve: 0.22,
        inkRole: 'detail'
      });
      /* 上下湾曲部の籐巻き補強帯 2 箇所 */
      b.addPolygon({
        id: 'rattan_top',
        z: 0.88,
        points: roundedRectPolygon(96.0, 44.0, 14.0, 7.5, 3.0, 16),
        fill: PAL.clothTrim,
        fill2: PAL.clothTrim2,
        stroke: PAL.ink,
        strokeWidth: 1.35,
        material: 'cloth',
        inflate: 0.38,
        maxRadius: 5,
        textureAngle: 0.3,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'rattan_bot',
        z: 0.90,
        points: roundedRectPolygon(101.0, 114.0, 14.0, 7.5, 3.0, 16),
        fill: PAL.clothTrim,
        fill2: PAL.clothTrim2,
        stroke: PAL.ink,
        strokeWidth: 1.35,
        material: 'cloth',
        inflate: 0.38,
        maxRadius: 5,
        textureAngle: -0.3,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 15. 切（形声 2 部品・小篆：七[phonetic:左上の断ち切り十字] ＋ 刀[semantic:右〜下の湾曲片刃刀]）
   * Stage 1 全体: [50.5, 24.4, 149.6, 175.5]
   * semantic[刀]: [87.3, 24.4, 149.6, 175.5] 中心 (118.5, 100.0)
   * phonetic[七]: [50.5, 27.9, 99.4, 86.7] 中心 (75.0, 57.3)
   * ========================================================================== */
  P.registerChar('切', {
    meta: {
      grade: 2,
      group: 'motion',
      kind: 'phono',
      stage1Label: '小篆',
      officialMemo: '刃物「刀」の意味と、音を表す「セツ（七）」を合わせた字'
    },
    phonoParts: function () {
      /* 音符 phonetic[七]: 左上（x=51..99, y=28..86）に縦の丸太を横線でピタリと断ち切る形 */
      var phoB = createBuilder('kir_p_');

      /* 縦に立って下端が右へ曲がる竹・木棒（小篆「七」の縦曲棒） */
      var cutStick = ribbonFromSpine([
        [72.0, 30.0, 5.4],
        [72.0, 56.0, 5.8],
        [74.0, 79.0, 5.6],
        [94.0, 84.0, 4.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'seven_stick',
        z: 0.24,
        points: cutStick.points,
        spine: cutStick.spine,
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

      /* 縦棒を真ん中でスパッと水平に断ち切る横の切れ込み線（七の横画） */
      var cutLine = ribbonFromSpine([
        [52.0, 57.0, 4.4],
        [74.0, 56.0, 4.8],
        [97.0, 57.0, 4.2]
      ], { samplesPerSeg: 4, capStart: 'pointed', capEnd: 'pointed', tipStartLen: 2.8, tipEndLen: 2.8 });
      phoB.addPolygon({
        id: 'seven_slash',
        z: 0.36,
        points: cutLine.points,
        spine: cutLine.spine,
        fill: PAL.vermilion,
        fill2: PAL.vermilion2,
        stroke: PAL.ink,
        strokeWidth: 1.75,
        material: 'flame',
        inflate: 0.44,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 切断面の新鮮な木口と竹節ライン */
      phoB.addPolygon({
        id: 'cut_seam_face',
        z: 0.42,
        points: ellipsePolygon(72.5, 56.5, 7.2, 3.2, 0, 18),
        fill: EXTRA.woodCut,
        fill2: EXTRA.woodCut2,
        stroke: PAL.ink,
        strokeWidth: 1.25,
        material: 'wood',
        inflate: 0.28,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });
      phoB.addPolyline({
        id: 'stick_hi',
        z: 0.46,
        points: [[69.5, 34.0], [69.5, 74.0]],
        taper: [0.65, 0.35],
        stroke: PAL.woodHi,
        strokeWidth: 1.15,
        opacity: 0.78,
        material: 'wood',
        carve: 0.24,
        inkRole: 'detail'
      });
      phoB.addPolyline({
        id: 'stick_node_1',
        z: 0.47,
        points: [[66.5, 42.0], [77.5, 42.0]],
        taper: [0.85, 0.85],
        stroke: PAL.bambooDark,
        strokeWidth: 1.35,
        opacity: 0.82,
        material: 'wood',
        carve: -0.25,
        inkRole: 'detail'
      });
      phoB.addPolyline({
        id: 'stick_node_2',
        z: 0.48,
        points: [[68.0, 71.0], [78.5, 71.0]],
        taper: [0.85, 0.85],
        stroke: PAL.bambooDark,
        strokeWidth: 1.35,
        opacity: 0.82,
        material: 'wood',
        carve: -0.25,
        inkRole: 'detail'
      });
      phoB.addPolygon({
        id: 'cut_chip',
        z: 0.49,
        points: leafPolygon({ x: 84.0, y: 48.0, len: 9.0, width: 4.0, angleDeg: -22, bend: 1.0 }),
        fill: EXTRA.woodCut,
        fill2: PAL.woodLight,
        stroke: PAL.inkSoft,
        strokeWidth: 1.1,
        material: 'wood',
        inflate: 0.34,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 意符 semantic[刀]: 右〜下全体（x=88..149, y=25..175）の小篆「刀」の大きな湾曲片刃刀 */
      var semB = createBuilder('kir_s_');

      /* 上端の環頭柄（小篆「刀」上部の丸反り x=106..142, y=25..62） */
      var knifeGrip = ribbonFromSpine([
        [136.0, 27.5, 5.2],
        [116.0, 38.0, 5.8],
        [108.0, 50.0, 6.2],
        [134.0, 62.0, 6.0]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      semB.addPolygon({
        id: 'blade_handle',
        z: 0.52,
        points: knifeGrip.points,
        spine: knifeGrip.spine,
        fill: PAL.woodMid,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'wood',
        inflate: 0.54,
        maxRadius: 9,
        textureAngle: 0.4,
        inkRole: 'main'
      });

      /* 環頭・鍔の青銅金輪 */
      semB.addPolygon({
        id: 'blade_pommel',
        z: 0.58,
        points: circlePolygon(136.0, 29.0, 5.8, 18),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.65,
        material: 'gold',
        inflate: 0.48,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 右外へ大きく弧を描き左下へ鋭く切っ先を下ろす片刃刀身（x=89..149, y=58..174） */
      var bladePts = sampleClosedSpline([
        [120.0, 58.0],
        [146.0, 72.0],
        [146.0, 114.0],
        [130.0, 152.0],
        [113.0, 174.5],
        [104.0, 166.0],
        [91.0, 156.0],
        [102.0, 122.0],
        [114.0, 86.0]
      ], 5);
      semB.addPolygon({
        id: 'blade_body',
        z: 0.64,
        points: bladePts,
        spine: [
          [130.0, 68.0, 11.0],
          [128.0, 112.0, 13.0],
          [108.0, 160.0, 7.0]
        ],
        fill: PAL.silver,
        fill2: PAL.stoneMid,
        stroke: PAL.ink,
        strokeWidth: 2.25,
        material: 'gold',
        inflate: 0.56,
        maxRadius: 14,
        textureAngle: 1.35,
        inkRole: 'main'
      });

      /* 厚みある背（峰）の帯 */
      var spineBand = ribbonFromSpine([
        [141.0, 69.0, 3.8],
        [143.0, 110.0, 4.0],
        [128.0, 148.0, 3.6],
        [114.0, 171.0, 2.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.0 });
      semB.addPolygon({
        id: 'blade_spine_rim',
        z: 0.70,
        points: spineBand.points,
        spine: spineBand.spine,
        fill: EXTRA.bronzeMid,
        fill2: EXTRA.bronzeDark,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'gold',
        inflate: 0.42,
        maxRadius: 6,
        textureAngle: 1.4,
        inkRole: 'detail'
      });

      /* 鍔金具・刃先の研ぎ光沢・鎬筋 */
      semB.addPolygon({
        id: 'blade_guard',
        z: 0.74,
        points: roundedRectPolygon(112.0, 54.0, 28.0, 10.0, 4.0, 20),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.65,
        material: 'gold',
        inflate: 0.48,
        maxRadius: 6,
        textureAngle: 0.3,
        inkRole: 'main'
      });

      semB.addPolyline({
        id: 'blade_edge_hi',
        z: 0.82,
        points: sampleOpenSpline([[116.0, 86.0], [104.0, 124.0], [95.0, 152.0]], 4),
        taper: [0.75, 0.25],
        stroke: EXTRA.steelHi,
        strokeWidth: 1.5,
        opacity: 0.90,
        material: 'gold',
        carve: 0.30,
        inkRole: 'detail'
      });
      semB.addPolyline({
        id: 'blade_ridge',
        z: 0.86,
        points: sampleOpenSpline([[130.0, 74.0], [128.0, 114.0], [114.0, 158.0]], 4),
        taper: [0.8, 0.3],
        stroke: PAL.stoneDark,
        strokeWidth: 1.25,
        opacity: 0.74,
        material: 'gold',
        carve: -0.28,
        inkRole: 'detail'
      });
      semB.addPolyline({
        id: 'handle_wrap_1',
        z: 0.88,
        points: [[113.0, 42.0], [121.0, 50.0]],
        taper: [0.8, 0.8],
        stroke: PAL.woodHi,
        strokeWidth: 1.25,
        opacity: 0.76,
        material: 'wood',
        carve: 0.2,
        inkRole: 'detail'
      });
      semB.addPolyline({
        id: 'blade_hamon',
        z: 0.90,
        points: sampleOpenSpline([[121.0, 82.0], [112.0, 120.0], [102.0, 156.0]], 4),
        taper: [0.55, 0.25],
        stroke: PAL.white,
        strokeWidth: 1.1,
        opacity: 0.65,
        material: 'gold',
        carve: 0.22,
        inkRole: 'detail'
      });

      return [
        { role: 'semantic', part: '刀', scene: semB.shapes },
        { role: 'phonetic', part: '七', scene: phoB.shapes }
      ];
    }
  });

  /* ==========================================================================
   * 16. 分（会意・小篆：左右へ八の字に割れて開く木片「八」＋中央〜下を切り分ける「刀」）
   * Stage 1 BBox: [54.7, 16.6, 151.2, 181.5] (96.5×164.9) 中心 (103.0, 99.1)
   * ========================================================================== */
  P.registerChar('分', {
    meta: {
      grade: 2,
      group: 'motion',
      kind: 'compound',
      stage1Label: '小篆',
      officialMemo: '八の字に開いた上と、刀で二つに切り分ける形'
    },
    build: function () {
      var b = createBuilder('wak_');

      /* 足元の柔らかな影（glow） */
      b.addPolygon({
        id: 'split_glow',
        z: 0.04,
        points: ellipsePolygon(102.0, 176.0, 44.0, 6.5, 0, 22),
        fill: PAL.earthShadow,
        fill2: PAL.earthDark,
        opacity: 0.18,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.14,
        maxRadius: 12,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 1) 左右へ八の字にパッと切り分けられて開く 2 本の割木（小篆「八」の左右弧） */
      var splitLeft = ribbonFromSpine([
        [75.0, 22.0, 6.2],
        [76.0, 62.0, 7.0],
        [71.0, 104.0, 6.8],
        [58.0, 140.0, 5.4]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'wood_piece_l',
        z: 0.28,
        points: splitLeft.points,
        spine: splitLeft.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodMid,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'wood',
        inflate: 0.54,
        maxRadius: 11,
        textureAngle: 1.68,
        inkRole: 'main'
      });

      var splitRight = ribbonFromSpine([
        [134.0, 22.0, 6.2],
        [132.0, 62.0, 7.0],
        [137.0, 104.0, 6.8],
        [148.0, 140.0, 5.4]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'wood_piece_r',
        z: 0.30,
        points: splitRight.points,
        spine: splitRight.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodMid,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'wood',
        inflate: 0.54,
        maxRadius: 11,
        textureAngle: 1.46,
        inkRole: 'main'
      });

      /* 割れた内側面の明るい木肌（切断面） */
      var cutFaceL = ribbonFromSpine([
        [79.0, 28.0, 2.8],
        [80.0, 66.0, 3.2],
        [75.0, 104.0, 3.0],
        [64.0, 134.0, 2.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'cut_face_l',
        z: 0.36,
        points: cutFaceL.points,
        spine: cutFaceL.spine,
        fill: EXTRA.woodCut,
        fill2: EXTRA.woodCut2,
        stroke: PAL.inkSoft,
        strokeWidth: 1.2,
        material: 'wood',
        inflate: 0.30,
        maxRadius: 5,
        textureAngle: 1.65,
        inkRole: 'detail'
      });

      var cutFaceR = ribbonFromSpine([
        [130.0, 28.0, 2.8],
        [128.0, 66.0, 3.2],
        [133.0, 104.0, 3.0],
        [142.0, 134.0, 2.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'cut_face_r',
        z: 0.38,
        points: cutFaceR.points,
        spine: cutFaceR.spine,
        fill: EXTRA.woodCut,
        fill2: EXTRA.woodCut2,
        stroke: PAL.inkSoft,
        strokeWidth: 1.2,
        material: 'wood',
        inflate: 0.30,
        maxRadius: 5,
        textureAngle: 1.48,
        inkRole: 'detail'
      });

      /* 2) 中央〜下をスパッと切り下ろす古代の片刃刀「刀」（x=66..126, y=18..180） */
      /* 上部の木柄（中央縦に握る柄） */
      var knifeHandle = ribbonFromSpine([
        [105.0, 21.0, 5.4],
        [103.0, 52.0, 5.8],
        [104.0, 78.0, 6.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'knife_handle',
        z: 0.50,
        points: knifeHandle.points,
        spine: knifeHandle.spine,
        fill: PAL.woodMid,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'wood',
        inflate: 0.52,
        maxRadius: 9,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 環頭・鍔の青銅金具 */
      b.addPolygon({
        id: 'knife_pommel',
        z: 0.56,
        points: circlePolygon(105.0, 21.0, 5.6, 18),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'gold',
        inflate: 0.46,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'knife_guard',
        z: 0.64,
        points: roundedRectPolygon(92.0, 74.0, 26.0, 9.5, 4.0, 20),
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

      /* 中央から左下へ大きく反って切り抜く片刃の刀身（小篆「分」の下部湾曲に一致） */
      var bladePts = sampleClosedSpline([
        [98.0, 82.0],
        [116.0, 86.0],
        [124.0, 118.0],
        [110.0, 154.0],
        [86.0, 180.5],
        [77.0, 172.0],
        [67.0, 156.0],
        [84.0, 122.0]
      ], 5);
      b.addPolygon({
        id: 'knife_blade',
        z: 0.58,
        points: bladePts,
        spine: [
          [106.0, 88.0, 10.0],
          [104.0, 126.0, 13.0],
          [84.0, 168.0, 7.0]
        ],
        fill: PAL.silver,
        fill2: PAL.stoneMid,
        stroke: PAL.ink,
        strokeWidth: 2.25,
        material: 'gold',
        inflate: 0.56,
        maxRadius: 14,
        textureAngle: 1.25,
        inkRole: 'main'
      });

      /* 切り分けの木屑 2 片・刃先の光沢・木目筋 */
      b.addPolygon({
        id: 'chip_l',
        z: 0.72,
        points: leafPolygon({ x: 86.0, y: 100.0, len: 10.0, width: 4.5, angleDeg: 145, bend: -1.0 }),
        fill: EXTRA.woodCut,
        fill2: PAL.woodLight,
        stroke: PAL.inkSoft,
        strokeWidth: 1.15,
        material: 'wood',
        inflate: 0.34,
        maxRadius: 4,
        textureAngle: 2.4,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'chip_r',
        z: 0.74,
        points: leafPolygon({ x: 120.0, y: 98.0, len: 10.0, width: 4.5, angleDeg: 35, bend: 1.0 }),
        fill: EXTRA.woodCut,
        fill2: PAL.woodLight,
        stroke: PAL.inkSoft,
        strokeWidth: 1.15,
        material: 'wood',
        inflate: 0.34,
        maxRadius: 4,
        textureAngle: 0.6,
        inkRole: 'detail'
      });

      b.addPolyline({
        id: 'blade_edge_hi',
        z: 0.80,
        points: sampleOpenSpline([[94.0, 96.0], [84.0, 128.0], [72.0, 154.0]], 4),
        taper: [0.75, 0.25],
        stroke: EXTRA.steelHi,
        strokeWidth: 1.45,
        opacity: 0.88,
        material: 'gold',
        carve: 0.30,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'blade_ridge',
        z: 0.82,
        points: sampleOpenSpline([[112.0, 92.0], [114.0, 124.0], [92.0, 168.0]], 4),
        taper: [0.8, 0.3],
        stroke: PAL.stoneDark,
        strokeWidth: 1.25,
        opacity: 0.72,
        material: 'gold',
        carve: -0.28,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'wood_grain_l',
        z: 0.84,
        points: sampleOpenSpline([[72.0, 34.0], [71.0, 74.0], [63.0, 124.0]], 4),
        taper: [0.6, 0.3],
        stroke: PAL.woodDark,
        strokeWidth: 1.15,
        opacity: 0.68,
        material: 'wood',
        carve: -0.24,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'wood_grain_r',
        z: 0.86,
        points: sampleOpenSpline([[137.0, 34.0], [137.0, 74.0], [144.0, 124.0]], 4),
        taper: [0.6, 0.3],
        stroke: PAL.woodDark,
        strokeWidth: 1.15,
        opacity: 0.68,
        material: 'wood',
        carve: -0.24,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 17. 作（形声・甲骨文「乍」・単色 Stage 1：木の枝を斜めに削って刻み目を入れる ※「亻」なし！）
   * Stage 1 BBox: [50.0, 23.8, 150.9, 175.6] (100.9×151.8) 中心 (100.5, 99.7)
   * ※ 単色 Stage 1 のため build 単一シーン必須
   * ========================================================================== */
  P.registerChar('作', {
    meta: {
      grade: 2,
      group: 'motion',
      kind: 'phono',
      stage1Label: '甲骨文',
      officialMemo: '甲骨文は木の枝を削る「乍（サク）」の象形。のちに人の「亻」が加わり「作」になった'
    },
    build: function () {
      var b = createBuilder('tuk_');

      /* 削り作業場の柔らかな影（glow） */
      b.addPolygon({
        id: 'carve_glow',
        z: 0.04,
        points: ellipsePolygon(98.0, 174.0, 44.0, 6.5, 0, 22),
        fill: PAL.earthShadow,
        fill2: PAL.earthDark,
        opacity: 0.20,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.14,
        maxRadius: 12,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 左寄りを斜めに貫く太い原木・幹枝（甲骨文「乍」の左太軸 x=54..88, y=25..174） */
      var mainTrunk = ribbonFromSpine([
        [59.0, 27.0, 8.2],
        [66.0, 78.0, 9.2],
        [72.0, 128.0, 10.2],
        [78.0, 170.0, 9.4]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'timber_trunk',
        z: 0.30,
        points: mainTrunk.points,
        spine: mainTrunk.spine,
        fill: PAL.woodMid,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.35,
        material: 'wood',
        inflate: 0.60,
        maxRadius: 13,
        textureAngle: 1.46,
        inkRole: 'main'
      });

      /* 右側へ斜め上向きに刻み出された 3 段の削り枝・ほぞ刻み（甲骨文「乍」の象徴骨格） */
      /* 1段目（最下段の大きく長い斜め削り枝） */
      var notchBot = ribbonFromSpine([
        [76.0, 168.0, 8.8],
        [110.0, 145.0, 8.0],
        [146.0, 121.0, 6.0]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 4.0 });
      b.addPolygon({
        id: 'notch_branch_bot',
        z: 0.40,
        points: notchBot.points,
        spine: notchBot.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodMid,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'wood',
        inflate: 0.54,
        maxRadius: 11,
        textureAngle: -0.58,
        inkRole: 'main'
      });

      /* 2段目（中段の斜め削り刻み） */
      var notchMid = ribbonFromSpine([
        [72.0, 134.0, 8.0],
        [110.0, 114.0, 7.4],
        [147.0, 93.0, 5.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 3.8 });
      b.addPolygon({
        id: 'notch_branch_mid',
        z: 0.46,
        points: notchMid.points,
        spine: notchMid.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodMid,
        stroke: PAL.ink,
        strokeWidth: 2.15,
        material: 'wood',
        inflate: 0.54,
        maxRadius: 10,
        textureAngle: -0.54,
        inkRole: 'main'
      });

      /* 3段目（上部の立ち上がり枝と斜め刻み） */
      var upperStub = ribbonFromSpine([
        [96.0, 42.0, 7.0],
        [98.0, 66.0, 7.4],
        [102.0, 82.0, 7.6],
        [146.0, 56.0, 5.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 3.6 });
      b.addPolygon({
        id: 'notch_branch_top',
        z: 0.52,
        points: upperStub.points,
        spine: upperStub.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodMid,
        stroke: PAL.ink,
        strokeWidth: 2.15,
        material: 'wood',
        inflate: 0.54,
        maxRadius: 10,
        textureAngle: -0.5,
        inkRole: 'main'
      });

      /* 削り出された新鮮な明るい木肌面（3 箇所の切り口・ほぞ面） */
      var cutFaces = [
        { id: 'cut_face_1', pts: [[102.0, 80.0], [138.0, 58.0], [141.0, 64.0], [106.0, 86.0]] },
        { id: 'cut_face_2', pts: [[82.0, 128.0], [138.0, 95.0], [141.0, 102.0], [86.0, 134.0]] },
        { id: 'cut_face_3', pts: [[86.0, 160.0], [138.0, 124.0], [142.0, 130.0], [90.0, 166.0]] }
      ];
      for (var ci = 0; ci < cutFaces.length; ci++) {
        b.addPolygon({
          id: cutFaces[ci].id,
          z: 0.62 + ci * 0.02,
          points: sampleClosedSpline(cutFaces[ci].pts, 4),
          fill: EXTRA.woodCut,
          fill2: EXTRA.woodCut2,
          stroke: PAL.inkSoft,
          strokeWidth: 1.25,
          material: 'wood',
          inflate: 0.34,
          maxRadius: 6,
          textureAngle: -0.55,
          inkRole: 'detail'
        });
      }

      /* 削り落とされたくるんと巻く木屑・鉋くず 3 片 */
      var shavings = [
        { id: 'shav_1', x: 120.0, y: 42.0, len: 13.0, w: 5.0, ang: -28 },
        { id: 'shav_2', x: 136.0, y: 78.0, len: 12.0, w: 4.8, ang: 16 },
        { id: 'shav_3', x: 122.0, y: 156.0, len: 13.0, w: 5.0, ang: 24 }
      ];
      for (var si = 0; si < shavings.length; si++) {
        var sh = shavings[si];
        b.addPolygon({
          id: sh.id,
          z: 0.72 + si * 0.015,
          points: leafPolygon({ x: sh.x, y: sh.y, len: sh.len, width: sh.w, angleDeg: sh.ang, bend: 1.4 }),
          fill: EXTRA.woodCut,
          fill2: PAL.woodLight,
          stroke: PAL.inkSoft,
          strokeWidth: 1.2,
          material: 'wood',
          inflate: 0.36,
          maxRadius: 5,
          textureAngle: 0,
          inkRole: 'detail'
        });
      }

      /* 樹皮の木目と年輪切り口ライン */
      b.addPolyline({
        id: 'bark_grain_1',
        z: 0.80,
        points: sampleOpenSpline([[58.0, 38.0], [64.0, 88.0], [72.0, 152.0]], 4),
        taper: [0.7, 0.35],
        stroke: PAL.woodDark,
        strokeWidth: 1.3,
        opacity: 0.76,
        material: 'wood',
        carve: -0.30,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'bark_grain_2',
        z: 0.82,
        points: sampleOpenSpline([[65.0, 46.0], [70.0, 94.0], [76.0, 144.0]], 4),
        taper: [0.6, 0.3],
        stroke: PAL.woodHi,
        strokeWidth: 1.2,
        opacity: 0.72,
        material: 'wood',
        carve: 0.25,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'trunk_top_ring',
        z: 0.84,
        points: ellipsePolygon(59.0, 27.0, 6.2, 3.6, -0.15, 16),
        fill: EXTRA.woodCut,
        fill2: PAL.woodLight,
        stroke: PAL.ink,
        strokeWidth: 1.2,
        material: 'wood',
        inflate: 0.26,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 18. 用（象形・甲骨文：格子状に組んだ木枠・木桶の道具）
   * Stage 1 BBox: [56.4, 18.9, 143.6, 181.2] (87.2×162.3) 中心 (100.0, 100.1)
   * ========================================================================== */
  P.registerChar('用', {
    meta: {
      grade: 2,
      group: 'motion',
      kind: 'picto',
      stage1Label: '甲骨文',
      officialMemo: '格子状に組んだ木枠や桶の形。日常に使う道具から「もちいる」'
    },
    build: function () {
      var b = createBuilder('you_');

      /* 足元の接地影（glow） */
      b.addPolygon({
        id: 'frame_glow',
        z: 0.04,
        points: ellipsePolygon(100.0, 178.0, 42.0, 6.0, 0, 22),
        fill: PAL.earthShadow,
        fill2: PAL.earthDark,
        opacity: 0.20,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.14,
        maxRadius: 10,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 桶・木枠の奥側の板張り（淡く奥行を見せる） */
      b.addPolygon({
        id: 'tub_backboard',
        z: 0.14,
        points: roundedRectPolygon(64.0, 74.0, 72.0, 88.0, 6.0, 24),
        fill: PAL.earthLight,
        fill2: PAL.woodMid,
        opacity: 0.55,
        stroke: PAL.inkSoft,
        strokeWidth: 1.3,
        material: 'wood',
        inflate: 0.24,
        maxRadius: 12,
        textureAngle: 1.57,
        inkRole: 'detail'
      });

      /* 3 本の縦木柱（甲骨文「用」の左・中・右の長い縦軸 y=20..180） */
      var posts = [
        { id: 'post_l', x0: 66.0, x1: 61.0, y0: 25.0, y1: 178.0, z: 0.30 },
        { id: 'post_m', x0: 102.0, x1: 99.0, y0: 21.0, y1: 180.0, z: 0.34 },
        { id: 'post_r', x0: 138.0, x1: 135.0, y0: 24.0, y1: 178.0, z: 0.32 }
      ];
      for (var pi = 0; pi < posts.length; pi++) {
        var ps = posts[pi];
        var pr = ribbonFromSpine([
          [ps.x0, ps.y0, 5.6],
          [(ps.x0 + ps.x1) * 0.5, 100.0, 6.2],
          [ps.x1, ps.y1, 5.6]
        ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
        b.addPolygon({
          id: ps.id,
          z: ps.z,
          points: pr.points,
          spine: pr.spine,
          fill: PAL.woodLight,
          fill2: PAL.woodDark,
          stroke: PAL.ink,
          strokeWidth: 2.2,
          material: 'wood',
          inflate: 0.54,
          maxRadius: 10,
          textureAngle: 1.57,
          inkRole: 'main'
        });
      }

      /* 甲骨文「用」の特徴的な中段右上がりの斜め補強貫（(100,104)→(138,66)） */
      var diagBrace = ribbonFromSpine([
        [98.0, 104.0, 5.2],
        [118.0, 86.0, 5.4],
        [139.0, 66.0, 5.0]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'brace_diag',
        z: 0.44,
        points: diagBrace.points,
        spine: diagBrace.spine,
        fill: PAL.woodMid,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'wood',
        inflate: 0.48,
        maxRadius: 8,
        textureAngle: -0.75,
        inkRole: 'main'
      });

      /* 下段の 2 本の横桟・補強タガ（y=130, y=156） */
      var rails = [
        { id: 'rail_upper', y: 129.0, c1: PAL.bambooLight, c2: PAL.bambooDark, z: 0.52 },
        { id: 'rail_lower', y: 155.0, c1: PAL.bambooLight, c2: PAL.bambooDark, z: 0.56 }
      ];
      for (var ri = 0; ri < rails.length; ri++) {
        var rl = rails[ri];
        var rr = ribbonFromSpine([
          [58.5, rl.y + 2.0, 5.2],
          [100.0, rl.y, 5.6],
          [141.5, rl.y + 2.0, 5.2]
        ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
        b.addPolygon({
          id: rl.id,
          z: rl.z,
          points: rr.points,
          spine: rr.spine,
          fill: rl.c1,
          fill2: rl.c2,
          stroke: PAL.ink,
          strokeWidth: 2.0,
          material: 'wood',
          inflate: 0.48,
          maxRadius: 8,
          textureAngle: 0,
          inkRole: 'main'
        });
      }

      /* 接合部を留める木栓（ほぞ釘）6 箇所 */
      var pegs = [
        [62.5, 130.0], [100.0, 129.0], [136.5, 130.0],
        [62.0, 156.0], [99.5, 155.0], [136.0, 156.0]
      ];
      for (var gi = 0; gi < pegs.length; gi++) {
        b.addPolygon({
          id: 'peg_' + gi,
          z: 0.66 + gi * 0.01,
          points: circlePolygon(pegs[gi][0], pegs[gi][1], 2.7, 16),
          fill: PAL.gold,
          fill2: PAL.gold2,
          stroke: PAL.ink,
          strokeWidth: 1.15,
          material: 'gold',
          inflate: 0.38,
          maxRadius: 4,
          textureAngle: 0,
          inkRole: 'detail'
        });
      }

      /* 木柱の縦木目ハイライト */
      b.addPolyline({
        id: 'grain_l',
        z: 0.80,
        points: [[64.0, 32.0], [60.0, 168.0]],
        taper: [0.65, 0.35],
        stroke: PAL.woodHi,
        strokeWidth: 1.15,
        opacity: 0.72,
        material: 'wood',
        carve: 0.22,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'grain_m',
        z: 0.82,
        points: [[101.0, 28.0], [98.5, 170.0]],
        taper: [0.65, 0.35],
        stroke: PAL.woodHi,
        strokeWidth: 1.15,
        opacity: 0.72,
        material: 'wood',
        carve: 0.22,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'grain_r',
        z: 0.84,
        points: [[137.0, 32.0], [134.5, 168.0]],
        taper: [0.65, 0.35],
        stroke: PAL.woodHi,
        strokeWidth: 1.15,
        opacity: 0.72,
        material: 'wood',
        carve: 0.22,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 19. 売（会意・小篆「賣」：上＝品物を出す「出」、中＝網かご「网」、下＝タカラガイ「貝」）
   * Stage 1 BBox: [54.5, 24.5, 145.5, 175.6] (91.0×151.1) 中心 (100.0, 100.1)
   * ========================================================================== */
  P.registerChar('売', {
    meta: {
      grade: 2,
      group: 'motion',
      kind: 'compound',
      stage1Label: '小篆',
      officialMemo: '旧字は「賣」。品物を出す「出」と貝をやり取りする「買」を合わせた字（新字体で「売」に省略）'
    },
    build: function () {
      var b = createBuilder('uru_');

      /* 足元の接地影（glow） */
      b.addPolygon({
        id: 'sell_glow',
        z: 0.04,
        points: ellipsePolygon(100.0, 174.0, 40.0, 6.0, 0, 22),
        fill: PAL.earthShadow,
        fill2: PAL.earthDark,
        opacity: 0.18,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.14,
        maxRadius: 10,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 1) 上段：外へ元気よく伸び出す若芽・品出し「出」（x=66..134, y=25..72） */
      var sproutBase = ribbonFromSpine([
        [68.0, 64.0, 4.4],
        [100.0, 66.0, 5.0],
        [132.0, 64.0, 4.4]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'out_base',
        z: 0.22,
        points: sproutBase.points,
        spine: sproutBase.spine,
        fill: PAL.earthMid,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 1.85,
        material: 'wood',
        inflate: 0.42,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'main'
      });

      var sproutStem = ribbonFromSpine([
        [100.0, 64.0, 4.6],
        [100.0, 44.0, 4.2],
        [100.0, 27.0, 3.4]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.5 });
      b.addPolygon({
        id: 'out_stem',
        z: 0.26,
        points: sproutStem.points,
        spine: sproutStem.spine,
        fill: PAL.leafMid,
        fill2: PAL.leafDeep2,
        stroke: PAL.ink,
        strokeWidth: 1.85,
        material: 'foliage',
        inflate: 0.46,
        maxRadius: 6,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      var sproutL = ribbonFromSpine([
        [98.0, 56.0, 4.0],
        [80.0, 52.0, 4.0],
        [69.0, 37.0, 3.2]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.6 });
      b.addPolygon({
        id: 'out_leaf_l',
        z: 0.28,
        points: sproutL.points,
        spine: sproutL.spine,
        fill: PAL.leafFresh,
        fill2: PAL.leafMid2,
        stroke: PAL.ink,
        strokeWidth: 1.75,
        material: 'foliage',
        inflate: 0.44,
        maxRadius: 6,
        textureAngle: -0.9,
        inkRole: 'main'
      });

      var sproutR = ribbonFromSpine([
        [102.0, 56.0, 4.0],
        [120.0, 52.0, 4.0],
        [131.0, 37.0, 3.2]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.6 });
      b.addPolygon({
        id: 'out_leaf_r',
        z: 0.30,
        points: sproutR.points,
        spine: sproutR.spine,
        fill: PAL.leafFresh,
        fill2: PAL.leafMid2,
        stroke: PAL.ink,
        strokeWidth: 1.75,
        material: 'foliage',
        inflate: 0.44,
        maxRadius: 6,
        textureAngle: 0.9,
        inkRole: 'main'
      });

      /* 2) 中段：横長の編み網かご「网」（x=60..140, y=73..98） */
      b.addPolygon({
        id: 'net_frame',
        z: 0.38,
        points: roundedRectPolygon(61.0, 74.0, 78.0, 23.0, 6.0, 26),
        fill: EXTRA.ropeLight,
        fill2: EXTRA.ropeDark,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'cloth',
        inflate: 0.46,
        maxRadius: 9,
        textureAngle: 0,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'net_inner',
        z: 0.42,
        points: roundedRectPolygon(68.0, 79.0, 64.0, 13.0, 3.5, 20),
        fill: PAL.earthDark,
        fill2: PAL.inkDeep,
        opacity: 0.42,
        stroke: null,
        strokeWidth: 0,
        material: 'cloth',
        inflate: 0.18,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 網かごの斜め格子編み目 */
      var meshes = [
        [[74.0, 78.0], [88.0, 93.0]],
        [[88.0, 78.0], [74.0, 93.0]],
        [[96.0, 78.0], [110.0, 93.0]],
        [[110.0, 78.0], [96.0, 93.0]],
        [[116.0, 78.0], [128.0, 93.0]]
      ];
      for (var mi = 0; mi < meshes.length; mi++) {
        b.addPolyline({
          id: 'net_mesh_' + mi,
          z: 0.46 + mi * 0.01,
          points: meshes[mi],
          taper: [0.85, 0.85],
          stroke: PAL.woodHi,
          strokeWidth: 1.25,
          opacity: 0.84,
          material: 'cloth',
          carve: 0.2,
          inkRole: 'detail'
        });
      }

      /* 3) 下段：品物入れの左右覆いアーチ（小篆「賣」の外囲い）と中央タカラガイ「貝」（y=102..175） */
      var stallArch = ribbonFromSpine([
        [57.5, 160.0, 4.8],
        [58.5, 114.0, 5.2],
        [100.0, 104.0, 5.6],
        [141.5, 114.0, 5.2],
        [142.5, 160.0, 4.8]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'goods_arch',
        z: 0.54,
        points: stallArch.points,
        spine: stallArch.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'wood',
        inflate: 0.48,
        maxRadius: 9,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 中央に輝く古代貨幣のタカラガイ「貝」 */
      b.addShapes(R.buildWithBox(
        R.shellCowrieRig,
        'uru_sh_',
        [72.0, 111.0, 128.0, 175.0],
        {},
        { keepAspect: false, maxStretch: 1.3, zRange: [0.60, 0.88] }
      ));

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 20. 買（会意・金文：上＝菱形網目のすくい網「网」、下＝タカラガイ「貝」）
   * Stage 1 BBox: [57.3, 18.8, 142.7, 181.2] (85.4×162.4) 中心 (100.0, 100.0)
   * ========================================================================== */
  P.registerChar('買', {
    meta: {
      grade: 2,
      group: 'motion',
      kind: 'compound',
      stage1Label: '金文',
      officialMemo: '網を表す「网」と、古代の貨幣の貝「貝」を合わせ、貝を集めて手に入れる形'
    },
    build: function () {
      var b = createBuilder('kau_');

      /* 足元の接地影（glow） */
      b.addPolygon({
        id: 'buy_glow',
        z: 0.04,
        points: ellipsePolygon(100.0, 178.0, 38.0, 6.0, 0, 22),
        fill: PAL.earthShadow,
        fill2: PAL.earthDark,
        opacity: 0.20,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.14,
        maxRadius: 10,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 1) 上段：金文「网」の大きな X 字菱形網目を持つすくい網（x=58..142, y=20..112） */
      /* 網袋の淡い透け背景 */
      var netBg = sampleClosedSpline([
        [66.0, 30.0],
        [100.0, 42.0],
        [134.0, 30.0],
        [138.0, 96.0],
        [100.0, 90.0],
        [62.0, 96.0]
      ], 4);
      b.addPolygon({
        id: 'net_bag_bg',
        z: 0.18,
        points: netBg,
        fill: EXTRA.silkCream,
        fill2: EXTRA.ropeLight,
        opacity: 0.55,
        stroke: PAL.inkSoft,
        strokeWidth: 1.3,
        material: 'cloth',
        inflate: 0.22,
        maxRadius: 12,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 外枠の頑丈な縄枠（金文の上凹みアーチ＋左右の網柱） */
      var netTop = ribbonFromSpine([
        [62.0, 24.0, 5.2],
        [100.0, 42.0, 5.8],
        [138.0, 24.0, 5.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'net_rim_top',
        z: 0.30,
        points: netTop.points,
        spine: netTop.spine,
        fill: EXTRA.ropeLight,
        fill2: EXTRA.ropeDark,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'cloth',
        inflate: 0.48,
        maxRadius: 9,
        textureAngle: 0,
        inkRole: 'main'
      });

      var netSideL = ribbonFromSpine([
        [64.0, 26.0, 5.2],
        [68.0, 64.0, 5.4],
        [62.0, 108.0, 5.0]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'net_post_l',
        z: 0.32,
        points: netSideL.points,
        spine: netSideL.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'wood',
        inflate: 0.50,
        maxRadius: 8,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      var netSideR = ribbonFromSpine([
        [136.0, 26.0, 5.2],
        [132.0, 64.0, 5.4],
        [138.0, 108.0, 5.0]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'net_post_r',
        z: 0.34,
        points: netSideR.points,
        spine: netSideR.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'wood',
        inflate: 0.50,
        maxRadius: 8,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      var netBotArch = ribbonFromSpine([
        [64.0, 98.0, 4.8],
        [100.0, 86.0, 5.4],
        [136.0, 98.0, 4.8]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'net_rim_bot',
        z: 0.36,
        points: netBotArch.points,
        spine: netBotArch.spine,
        fill: EXTRA.ropeLight,
        fill2: EXTRA.ropeDark,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'cloth',
        inflate: 0.46,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 網の中央を大きく交差する X 字の縄網（金文「网」の象徴） */
      var netX1 = ribbonFromSpine([
        [68.0, 32.0, 3.8],
        [100.0, 62.0, 4.2],
        [132.0, 92.0, 3.8]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'net_cross_1',
        z: 0.42,
        points: netX1.points,
        spine: netX1.spine,
        fill: EXTRA.ropeLight,
        fill2: EXTRA.ropeDark,
        stroke: PAL.ink,
        strokeWidth: 1.7,
        material: 'cloth',
        inflate: 0.42,
        maxRadius: 6,
        textureAngle: 0.72,
        inkRole: 'main'
      });

      var netX2 = ribbonFromSpine([
        [132.0, 32.0, 3.8],
        [100.0, 62.0, 4.2],
        [68.0, 92.0, 3.8]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'net_cross_2',
        z: 0.44,
        points: netX2.points,
        spine: netX2.spine,
        fill: EXTRA.ropeLight,
        fill2: EXTRA.ropeDark,
        stroke: PAL.ink,
        strokeWidth: 1.7,
        material: 'cloth',
        inflate: 0.42,
        maxRadius: 6,
        textureAngle: -0.72,
        inkRole: 'main'
      });

      /* 中央結び目と細かな網目線 */
      b.addPolygon({
        id: 'net_knot',
        z: 0.48,
        points: circlePolygon(100.0, 62.0, 5.2, 16),
        fill: PAL.clothWarm,
        fill2: PAL.clothWarm2,
        stroke: PAL.ink,
        strokeWidth: 1.45,
        material: 'cloth',
        inflate: 0.44,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'net_sub_1',
        z: 0.50,
        points: [[68.0, 62.0], [132.0, 62.0]],
        taper: [0.8, 0.8],
        stroke: EXTRA.ropeDark,
        strokeWidth: 1.35,
        opacity: 0.76,
        material: 'cloth',
        carve: -0.22,
        inkRole: 'detail'
      });

      /* 2) 下段：すくい集めた古代貨幣タカラガイ「貝」（x=70..136, y=110..180） */
      b.addShapes(R.buildWithBox(
        R.shellCowrieRig,
        'kau_sh_',
        [70.0, 110.0, 136.0, 180.0],
        {},
        { keepAspect: false, maxStretch: 1.3, zRange: [0.56, 0.90] }
      ));

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 21. 合（会意・甲骨文：上＝三角形の覆いぶた「亼」、下＝ぴったり合う器口「口」）
   * Stage 1 BBox: [53.9, 24.3, 146.1, 175.7] (92.2×151.4) 中心 (100.0, 100.0)
   * ========================================================================== */
  P.registerChar('合', {
    meta: {
      grade: 2,
      group: 'motion',
      kind: 'compound',
      stage1Label: '甲骨文',
      officialMemo: 'ふたの形「亼」と、入れ物の口「口」を合わせ、ぴったり合わさる形'
    },
    build: function () {
      var b = createBuilder('awa_');

      /* 器の接地影（glow） */
      b.addPolygon({
        id: 'vessel_glow',
        z: 0.04,
        points: ellipsePolygon(100.0, 174.0, 34.0, 6.0, 0, 22),
        fill: PAL.earthShadow,
        fill2: PAL.earthDark,
        opacity: 0.22,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.14,
        maxRadius: 10,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 1) 上段：甲骨文「亼」の鋭く大きく開く三角形の覆いぶた（x=55..145, y=25..114） */
      /* 頂部の青銅つまみ */
      b.addPolygon({
        id: 'lid_knob',
        z: 0.26,
        points: ellipsePolygon(100.0, 30.0, 7.5, 6.2, 0, 20),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.85,
        material: 'gold',
        inflate: 0.56,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 蓋の内側（暗い陰影ドーム） */
      var lidInside = sampleClosedSpline([
        [100.0, 42.0],
        [136.0, 96.0],
        [100.0, 102.0],
        [64.0, 96.0]
      ], 4);
      b.addPolygon({
        id: 'lid_cavity',
        z: 0.22,
        points: lidInside,
        fill: EXTRA.clayDark,
        fill2: PAL.inkDeep,
        opacity: 0.65,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.18,
        maxRadius: 10,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 左右に長く開く三角形の蓋斜面（甲骨文「亼」の鋭角屋根シルエット） */
      var lidSlopeL = ribbonFromSpine([
        [100.0, 33.0, 6.4],
        [78.0, 70.0, 6.8],
        [57.0, 111.0, 5.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'lid_slope_l',
        z: 0.38,
        points: lidSlopeL.points,
        spine: lidSlopeL.spine,
        fill: EXTRA.clayLight,
        fill2: EXTRA.clayMid,
        stroke: PAL.ink,
        strokeWidth: 2.25,
        material: 'wood',
        inflate: 0.56,
        maxRadius: 10,
        textureAngle: -1.0,
        inkRole: 'main'
      });

      var lidSlopeR = ribbonFromSpine([
        [100.0, 33.0, 6.4],
        [122.0, 70.0, 6.8],
        [143.0, 109.0, 5.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'lid_slope_r',
        z: 0.40,
        points: lidSlopeR.points,
        spine: lidSlopeR.spine,
        fill: EXTRA.clayMid,
        fill2: EXTRA.clayDark,
        stroke: PAL.ink,
        strokeWidth: 2.25,
        material: 'wood',
        inflate: 0.56,
        maxRadius: 10,
        textureAngle: 1.0,
        inkRole: 'main'
      });

      /* 蓋の内側を繋ぐ横の合わせ口縁（甲骨文「亼」中段の横棒 y=65） */
      var lidRimBar = ribbonFromSpine([
        [76.0, 65.0, 5.0],
        [100.0, 64.0, 5.4],
        [124.0, 65.0, 5.0]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'lid_rim_bar',
        z: 0.48,
        points: lidRimBar.points,
        spine: lidRimBar.spine,
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.85,
        material: 'gold',
        inflate: 0.46,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 2) 下段：蓋とぴったり噛み合う入れ物の本体・器口「口」（x=74..126, y=114..175） */
      var vesselOuter = sampleClosedSpline([
        [76.0, 118.0],
        [100.0, 114.0],
        [124.0, 118.0],
        [122.0, 162.0],
        [100.0, 175.0],
        [78.0, 162.0]
      ], 5);
      b.addPolygon({
        id: 'vessel_body',
        z: 0.56,
        points: vesselOuter,
        fill: EXTRA.clayLight,
        fill2: EXTRA.clayMid,
        stroke: PAL.ink,
        strokeWidth: 2.3,
        material: 'wood',
        inflate: 0.62,
        maxRadius: 14,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 器の深い口（内腔） */
      var vesselCavity = sampleClosedSpline([
        [85.0, 126.0],
        [100.0, 123.0],
        [115.0, 126.0],
        [112.0, 152.0],
        [100.0, 158.0],
        [88.0, 152.0]
      ], 4);
      b.addPolygon({
        id: 'vessel_cavity',
        z: 0.64,
        points: vesselCavity,
        fill: EXTRA.clayDark,
        fill2: PAL.inkDeep,
        stroke: PAL.ink,
        strokeWidth: 1.75,
        material: 'wood',
        inflate: 0.22,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 器の口縁・受け縁（蓋とぴったり噛み合う段差リム） */
      var vesselLip = ribbonFromSpine([
        [77.0, 146.0, 4.4],
        [100.0, 145.0, 4.8],
        [123.0, 146.0, 4.4]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'vessel_lip_band',
        z: 0.72,
        points: vesselLip.points,
        spine: vesselLip.spine,
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'gold',
        inflate: 0.44,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 陶肌の光沢・合わせ矢印ではなく素朴な陰影ハイライト */
      b.addPolyline({
        id: 'lid_hi',
        z: 0.80,
        points: sampleOpenSpline([[96.0, 40.0], [78.0, 70.0], [62.0, 102.0]], 4),
        taper: [0.6, 0.3],
        stroke: EXTRA.clayHi,
        strokeWidth: 1.35,
        opacity: 0.80,
        material: 'wood',
        carve: 0.26,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'vessel_hi',
        z: 0.84,
        points: sampleOpenSpline([[81.0, 126.0], [80.5, 146.0], [84.0, 164.0]], 3),
        taper: [0.6, 0.3],
        stroke: EXTRA.clayHi,
        strokeWidth: 1.25,
        opacity: 0.76,
        material: 'wood',
        carve: 0.24,
        inkRole: 'detail'
      });
      /* 蓋斜面の陰影線・土器の底縁飾りと陶紋ライン */
      b.addPolyline({
        id: 'lid_sh_r',
        z: 0.86,
        points: sampleOpenSpline([[104.0, 42.0], [122.0, 72.0], [138.0, 102.0]], 4),
        taper: [0.6, 0.3],
        stroke: EXTRA.clayDark,
        strokeWidth: 1.3,
        opacity: 0.74,
        material: 'wood',
        carve: -0.28,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'vessel_foot_ring',
        z: 0.88,
        points: roundedRectPolygon(83.0, 165.0, 34.0, 9.0, 4.0, 18),
        fill: EXTRA.clayMid,
        fill2: EXTRA.clayDark,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'wood',
        inflate: 0.40,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'vessel_motif',
        z: 0.90,
        points: sampleOpenSpline([[84.0, 158.0], [100.0, 161.0], [116.0, 158.0]], 3),
        taper: [0.55, 0.55],
        stroke: PAL.goldHi,
        strokeWidth: 1.25,
        opacity: 0.78,
        material: 'gold',
        carve: 0.22,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'lid_rim_hi',
        z: 0.92,
        points: [[80.0, 63.5], [120.0, 63.5]],
        taper: [0.55, 0.55],
        stroke: PAL.goldCore,
        strokeWidth: 1.15,
        opacity: 0.80,
        material: 'gold',
        carve: 0.24,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 22. 会（会意・甲骨文「會」：上＝三角ぶた「亼」、中＝穀物蒸し籠、下＝湯釜の 3 段蒸し器）
   * Stage 1 BBox: [54.5, 24.4, 145.5, 175.6] (91.0×151.2) 中心 (100.0, 100.0)
   * ========================================================================== */
  P.registerChar('会', {
    meta: {
      grade: 2,
      group: 'motion',
      kind: 'compound',
      stage1Label: '甲骨文',
      officialMemo: '旧字は「會」。ふた「亼」と穀物を入れる蒸し器・釜が合わさる形から「あわせる・集まる」（新字体で「会」に省略）'
    },
    build: function () {
      var b = createBuilder('kai_');

      /* 湯釜の足元影と立ち昇る淡い湯気（glow） */
      b.addPolygon({
        id: 'pot_glow',
        z: 0.04,
        points: ellipsePolygon(98.0, 174.0, 40.0, 6.0, 0, 22),
        fill: PAL.earthShadow,
        fill2: PAL.earthDark,
        opacity: 0.22,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.14,
        maxRadius: 10,
        textureAngle: 0,
        inkRole: 'glow'
      });
      b.addPolygon({
        id: 'steam_glow',
        z: 0.06,
        points: ellipsePolygon(100.0, 96.0, 44.0, 40.0, 0, 22),
        fill: EXTRA.steamGlow,
        fill2: PAL.waterLight,
        opacity: 0.22,
        stroke: null,
        strokeWidth: 0,
        material: 'cloth',
        inflate: 0.16,
        maxRadius: 16,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 1) 下段：湯を沸かす平底の青銅／土器の湯釜（x=56..136, y=132..175） */
      var cauldronBody = sampleClosedSpline([
        [62.0, 134.0],
        [130.0, 134.0],
        [134.0, 158.0],
        [124.0, 174.5],
        [68.0, 174.5],
        [58.0, 158.0]
      ], 5);
      b.addPolygon({
        id: 'cauldron_body',
        z: 0.24,
        points: cauldronBody,
        fill: EXTRA.bronzeMid,
        fill2: EXTRA.bronzeDark,
        stroke: PAL.ink,
        strokeWidth: 2.25,
        material: 'gold',
        inflate: 0.60,
        maxRadius: 14,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 湯釜の口縁リム */
      b.addPolygon({
        id: 'cauldron_rim',
        z: 0.30,
        points: roundedRectPolygon(56.0, 132.0, 80.0, 10.5, 4.5, 22),
        fill: EXTRA.bronzeLight,
        fill2: EXTRA.bronzeMid,
        stroke: PAL.ink,
        strokeWidth: 1.85,
        material: 'gold',
        inflate: 0.46,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 2) 中段：穀物を入れて蒸す丸みのある蒸し籠・せいろ（x=66..134, y=72..134） */
      var steamerBody = sampleClosedSpline([
        [72.0, 82.0],
        [100.0, 72.0],
        [128.0, 82.0],
        [132.0, 114.0],
        [122.0, 133.0],
        [78.0, 133.0],
        [68.0, 114.0]
      ], 5);
      b.addPolygon({
        id: 'steamer_body',
        z: 0.38,
        points: steamerBody,
        fill: PAL.woodLight,
        fill2: PAL.woodMid,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'wood',
        inflate: 0.58,
        maxRadius: 14,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 蒸し籠の縦すのこ格子（甲骨文「會」中段の縦筋） */
      var slats = [82.0, 94.0, 106.0, 118.0];
      for (var si = 0; si < slats.length; si++) {
        b.addPolyline({
          id: 'steamer_slat_' + si,
          z: 0.46 + si * 0.015,
          points: [[slats[si], 82.0], [slats[si], 128.0]],
          taper: [0.85, 0.85],
          stroke: PAL.woodDark,
          strokeWidth: 1.6,
          opacity: 0.80,
          material: 'wood',
          carve: -0.32,
          inkRole: 'detail'
        });
      }

      /* 蒸し籠の竹タガと覗く黄金の穀物粒 */
      b.addPolygon({
        id: 'steamer_hoop',
        z: 0.54,
        points: roundedRectPolygon(68.0, 104.0, 64.0, 8.5, 3.5, 22),
        fill: PAL.bambooLight,
        fill2: PAL.bambooDark,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'wood',
        inflate: 0.42,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'main'
      });

      var grains = [[88.0, 90.0], [100.0, 88.0], [112.0, 90.0]];
      for (var gi = 0; gi < grains.length; gi++) {
        b.addPolygon({
          id: 'steam_grain_' + gi,
          z: 0.58 + gi * 0.01,
          points: ellipsePolygon(grains[gi][0], grains[gi][1], 4.2, 3.0, 0, 16),
          fill: EXTRA.wheatGold,
          fill2: EXTRA.wheatGold2,
          stroke: PAL.inkSoft,
          strokeWidth: 1.1,
          material: 'gold',
          inflate: 0.36,
          maxRadius: 4,
          textureAngle: 0,
          inkRole: 'detail'
        });
      }

      /* 3) 上段：ぴったり重なる三角形の覆いぶた「亼」（x=62..145, y=25..72） */
      b.addPolygon({
        id: 'lid_knob',
        z: 0.64,
        points: ellipsePolygon(104.0, 29.0, 7.2, 5.4, 0, 18),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.75,
        material: 'gold',
        inflate: 0.54,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'main'
      });

      var lidPts = sampleClosedSpline([
        [104.0, 31.0],
        [128.0, 48.0],
        [144.0, 68.0],
        [102.0, 64.0],
        [63.0, 66.0],
        [82.0, 48.0]
      ], 4);
      b.addPolygon({
        id: 'steamer_lid',
        z: 0.70,
        points: lidPts,
        fill: EXTRA.clayLight,
        fill2: EXTRA.clayMid,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'wood',
        inflate: 0.56,
        maxRadius: 13,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 蓋の合わせ縁ラインと釜の光沢 */
      b.addPolyline({
        id: 'lid_eave_hi',
        z: 0.80,
        points: sampleOpenSpline([[72.0, 56.0], [104.0, 38.0], [132.0, 58.0]], 4),
        taper: [0.55, 0.35],
        stroke: EXTRA.clayHi,
        strokeWidth: 1.35,
        opacity: 0.80,
        material: 'wood',
        carve: 0.25,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'cauldron_hi',
        z: 0.84,
        points: sampleOpenSpline([[66.0, 148.0], [66.0, 162.0], [82.0, 170.0]], 3),
        taper: [0.6, 0.35],
        stroke: EXTRA.bronzeHi,
        strokeWidth: 1.3,
        opacity: 0.78,
        material: 'gold',
        carve: 0.25,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 23. 交（象形・金文：両腕を広げ、両脚を大きく X 字に交差させた人の姿）
   * Stage 1 BBox: [43.0, 29.3, 161.5, 172.9] (118.5×143.6) 中心 (102.3, 101.1)
   * ========================================================================== */
  P.registerChar('交', {
    meta: {
      grade: 2,
      group: 'motion',
      kind: 'picto',
      stage1Label: '金文',
      officialMemo: '両脚を大きく交差させた人の形。まじわり合うことを表す'
    },
    build: function () {
      var b = createBuilder('maj_');

      /* 交差する両足元の柔らかな影（glow） */
      b.addPolygon({
        id: 'cross_feet_glow',
        z: 0.04,
        points: ellipsePolygon(104.0, 170.0, 52.0, 6.5, 0, 24),
        fill: PAL.earthShadow,
        fill2: PAL.earthDark,
        opacity: 0.20,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.14,
        maxRadius: 12,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 1) 奥側の交差脚（右腰から丸く膨らみ中央で交差して左下足先(65,168)へ） */
      var legBack = ribbonFromSpine([
        [104.0, 96.0, 7.6],
        [124.0, 114.0, 7.8],
        [104.0, 144.0, 7.4],
        [66.0, 168.0, 5.4]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'leg_back_cross',
        z: 0.24,
        points: legBack.points,
        spine: legBack.spine,
        fill: PAL.cloth2,
        fill2: PAL.clothDark,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'cloth',
        inflate: 0.56,
        maxRadius: 11,
        textureAngle: 2.1,
        inkRole: 'main'
      });

      /* 2) 手前側の交差脚（左腰から丸く膨らみ中央で交差して右下足先(156,170)へ） */
      var legFront = ribbonFromSpine([
        [98.0, 96.0, 7.8],
        [82.0, 116.0, 8.0],
        [108.0, 144.0, 7.6],
        [156.0, 169.0, 5.6]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'leg_front_cross',
        z: 0.42,
        points: legFront.points,
        spine: legFront.spine,
        fill: PAL.cloth,
        fill2: PAL.cloth2,
        stroke: PAL.ink,
        strokeWidth: 2.25,
        material: 'cloth',
        inflate: 0.58,
        maxRadius: 11,
        textureAngle: 0.9,
        inkRole: 'main'
      });

      /* 左右の足先（草履・素足） */
      b.addPolygon({
        id: 'foot_l',
        z: 0.30,
        points: ellipsePolygon(63.0, 169.0, 8.5, 4.6, -0.35, 18),
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 1.7,
        material: 'skin',
        inflate: 0.46,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'foot_r',
        z: 0.46,
        points: ellipsePolygon(156.0, 170.0, 8.8, 4.8, 0.35, 18),
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 1.7,
        material: 'skin',
        inflate: 0.46,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 3) 肩から左右へ大きく斜め下に広げた両腕（金文「交」の x=44..158 の広い腕） */
      var armsSpread = ribbonFromSpine([
        [46.0, 102.0, 5.4],
        [72.0, 84.0, 6.8],
        [101.0, 74.0, 7.6],
        [132.0, 82.0, 6.8],
        [158.0, 96.0, 5.4]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'arms_spread',
        z: 0.54,
        points: armsSpread.points,
        spine: armsSpread.spine,
        fill: PAL.clothWarm,
        fill2: PAL.clothWarm2,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'cloth',
        inflate: 0.56,
        maxRadius: 11,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 左右の手先 */
      b.addPolygon({
        id: 'hand_l',
        z: 0.58,
        points: circlePolygon(46.0, 103.0, 5.6, 18),
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 1.65,
        material: 'skin',
        inflate: 0.48,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'hand_r',
        z: 0.60,
        points: circlePolygon(158.0, 97.0, 5.6, 18),
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 1.65,
        material: 'skin',
        inflate: 0.48,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 4) 上半身・襟と腰帯 */
      var upperTorso = sampleClosedSpline([
        [91.0, 64.0],
        [111.0, 64.0],
        [115.0, 94.0],
        [101.0, 104.0],
        [87.0, 94.0]
      ], 4);
      b.addPolygon({
        id: 'torso_upper',
        z: 0.66,
        points: upperTorso,
        fill: PAL.clothWarm,
        fill2: PAL.clothWarm2,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'cloth',
        inflate: 0.58,
        maxRadius: 12,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      b.addPolygon({
        id: 'waist_belt',
        z: 0.72,
        points: roundedRectPolygon(86.0, 88.0, 30.0, 9.0, 4.0, 20),
        fill: PAL.clothTrim,
        fill2: PAL.clothTrim2,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'cloth',
        inflate: 0.42,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 5) 上部：まっすぐ立つ頭と古代の結い髪・冠（金文「交」の頂部 x=101, y=30..64） */
      b.addPolygon({
        id: 'head_topknot',
        z: 0.76,
        points: ellipsePolygon(101.0, 35.0, 8.2, 6.4, 0, 18),
        fill: PAL.hair,
        fill2: PAL.hair2,
        stroke: PAL.ink,
        strokeWidth: 1.8,
        material: 'hair',
        inflate: 0.54,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'main'
      });

      b.addPolygon({
        id: 'person_head',
        z: 0.80,
        points: ellipsePolygon(101.0, 52.0, 11.2, 12.2, 0, 22),
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 2.05,
        material: 'skin',
        inflate: 0.62,
        maxRadius: 11,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 冠留め紐と交差脚の立体ハイライト */
      b.addPolygon({
        id: 'hair_pin',
        z: 0.84,
        points: roundedRectPolygon(91.0, 38.0, 20.0, 4.6, 2.0, 16),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.3,
        material: 'gold',
        inflate: 0.36,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });

      b.addPolyline({
        id: 'front_leg_hi',
        z: 0.88,
        points: sampleOpenSpline([[85.0, 116.0], [108.0, 142.0], [146.0, 165.0]], 4),
        taper: [0.65, 0.3],
        stroke: PAL.clothLight,
        strokeWidth: 1.35,
        opacity: 0.78,
        material: 'cloth',
        carve: 0.25,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'arm_fold_hi',
        z: 0.90,
        points: sampleOpenSpline([[56.0, 96.0], [82.0, 80.0], [122.0, 80.0], [148.0, 92.0]], 4),
        taper: [0.55, 0.55],
        stroke: PAL.clothTrim,
        strokeWidth: 1.25,
        opacity: 0.72,
        material: 'cloth',
        carve: 0.24,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 24. 回（象形・金文：横長に反時計回りへぐるりと巻き込む水の渦）
   * Stage 1 BBox: [18.6, 37.4, 181.5, 162.7] (162.9×125.3) 中心 (100.1, 100.1)
   * ※ BDD 個別アサーション: inkBBox.w > inkBBox.h
   * ========================================================================== */
  P.registerChar('回', {
    meta: {
      grade: 2,
      group: 'motion',
      kind: 'picto',
      stage1Label: '金文',
      officialMemo: '水が渦を巻くように、ぐるりと回る様子を描いた形'
    },
    build: function () {
      var b = createBuilder('maw_');

      /* 渦の広がりを包む淡い水面光（glow） */
      b.addPolygon({
        id: 'vortex_glow',
        z: 0.04,
        points: ellipsePolygon(100.0, 100.0, 80.0, 62.0, 0, 28),
        fill: PAL.waterLight,
        fill2: PAL.waterMid,
        opacity: 0.22,
        stroke: null,
        strokeWidth: 0,
        material: 'cloth',
        inflate: 0.14,
        maxRadius: 20,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 渦底の深い水たまり（内側の深み陰影） */
      b.addPolygon({
        id: 'vortex_basin',
        z: 0.14,
        points: ellipsePolygon(96.0, 102.0, 56.0, 42.0, 0, 28),
        fill: PAL.waterLight,
        fill2: PAL.waterMid,
        opacity: 0.42,
        stroke: null,
        strokeWidth: 0,
        material: 'cloth',
        inflate: 0.22,
        maxRadius: 18,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 渦の主幹：金文「回」と完全一致する反時計回り渦巻き（右上178,56→上→左22,104→底100,156→右146,118→中心92,94） */
      var outerSpiral = ribbonFromSpine([
        [178.0, 56.0, 6.0],
        [124.0, 47.0, 7.6],
        [56.0, 47.0, 8.6],
        [27.0, 76.0, 9.6],
        [28.0, 122.0, 10.2],
        [62.0, 151.0, 10.6],
        [114.0, 153.0, 10.2],
        [146.0, 130.0, 9.2]
      ], { samplesPerSeg: 5, capStart: 'pointed', capEnd: 'round', tipStartLen: 4.0 });
      b.addPolygon({
        id: 'whirl_outer',
        z: 0.34,
        points: outerSpiral.points,
        spine: outerSpiral.spine,
        fill: PAL.waterMid,
        fill2: PAL.waterDeep,
        stroke: PAL.ink,
        strokeWidth: 2.35,
        material: 'cloth',
        inflate: 0.56,
        maxRadius: 14,
        textureAngle: 0.2,
        inkRole: 'main'
      });

      /* 内側へさらに巻き込む渦心リボン（右146,130→上内122,86→左内78,92→中心96,116） */
      var innerSpiral = ribbonFromSpine([
        [146.0, 128.0, 9.0],
        [146.0, 98.0, 8.4],
        [114.0, 80.0, 7.6],
        [78.0, 90.0, 6.8],
        [76.0, 114.0, 5.6],
        [98.0, 118.0, 4.2]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 3.0 });
      b.addPolygon({
        id: 'whirl_inner',
        z: 0.48,
        points: innerSpiral.points,
        spine: innerSpiral.spine,
        fill: PAL.waterLight,
        fill2: PAL.waterMid,
        stroke: PAL.ink,
        strokeWidth: 2.15,
        material: 'cloth',
        inflate: 0.54,
        maxRadius: 12,
        textureAngle: -0.4,
        inkRole: 'main'
      });

      /* 渦の中心に沈む深い吸い込み目 */
      b.addPolygon({
        id: 'vortex_eye',
        z: 0.56,
        points: ellipsePolygon(104.0, 108.0, 10.5, 7.6, -0.1, 20),
        fill: PAL.waterDeep,
        fill2: EXTRA.indigo2,
        stroke: PAL.ink,
        strokeWidth: 1.55,
        material: 'cloth',
        inflate: 0.26,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 渦の縁に弾ける水しぶき粒 4 滴 */
      var droplets = [
        { id: 'drop_1', cx: 162.0, cy: 76.0, r: 4.4 },
        { id: 'drop_2', cx: 168.0, cy: 138.0, r: 4.0 },
        { id: 'drop_3', cx: 38.0, cy: 150.0, r: 3.8 },
        { id: 'drop_4', cx: 40.0, cy: 40.0, r: 3.6 }
      ];
      for (var di = 0; di < droplets.length; di++) {
        var dp = droplets[di];
        b.addPolygon({
          id: dp.id,
          z: 0.62 + di * 0.015,
          points: circlePolygon(dp.cx, dp.cy, dp.r, 16),
          fill: PAL.waterLight,
          fill2: PAL.waterMid,
          stroke: PAL.ink,
          strokeWidth: 1.35,
          material: 'cloth',
          inflate: 0.44,
          maxRadius: 5,
          textureAngle: 0,
          inkRole: 'detail'
        });
      }

      /* 渦流に沿う白波ハイライトと深い水流筋 */
      b.addPolyline({
        id: 'foam_outer_top',
        z: 0.74,
        points: sampleOpenSpline([[166.0, 54.0], [110.0, 45.0], [50.0, 48.0], [27.0, 82.0]], 5),
        taper: [0.6, 0.3],
        stroke: PAL.waterFoam,
        strokeWidth: 1.75,
        opacity: 0.90,
        material: 'cloth',
        carve: 0.30,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'foam_outer_bot',
        z: 0.78,
        points: sampleOpenSpline([[32.0, 120.0], [64.0, 148.0], [116.0, 150.0], [146.0, 122.0]], 5),
        taper: [0.6, 0.3],
        stroke: PAL.waterFoam,
        strokeWidth: 1.7,
        opacity: 0.88,
        material: 'cloth',
        carve: 0.30,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'foam_inner',
        z: 0.82,
        points: sampleOpenSpline([[142.0, 98.0], [112.0, 81.0], [78.0, 92.0], [82.0, 114.0]], 4),
        taper: [0.65, 0.25],
        stroke: PAL.waterFoam,
        strokeWidth: 1.45,
        opacity: 0.88,
        material: 'cloth',
        carve: 0.28,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'deep_stream_1',
        z: 0.86,
        points: sampleOpenSpline([[56.0, 54.0], [32.0, 88.0], [44.0, 134.0], [92.0, 156.0]], 5),
        taper: [0.65, 0.35],
        stroke: PAL.waterDeep,
        strokeWidth: 1.35,
        opacity: 0.76,
        material: 'cloth',
        carve: -0.28,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'deep_stream_2',
        z: 0.88,
        points: sampleOpenSpline([[136.0, 132.0], [148.0, 108.0], [126.0, 82.0]], 4),
        taper: [0.6, 0.3],
        stroke: PAL.waterDeep,
        strokeWidth: 1.25,
        opacity: 0.72,
        material: 'cloth',
        carve: -0.26,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'outer_ripple_r',
        z: 0.90,
        points: sampleOpenSpline([[156.0, 118.0], [160.0, 98.0], [150.0, 78.0]], 3),
        taper: [0.45, 0.45],
        stroke: PAL.waterMid,
        strokeWidth: 1.2,
        opacity: 0.72,
        material: 'cloth',
        carve: 0.2,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'inner_vortex_swirl',
        z: 0.92,
        points: sampleOpenSpline([[94.0, 102.0], [106.0, 98.0], [112.0, 108.0], [102.0, 114.0]], 4),
        taper: [0.6, 0.25],
        stroke: PAL.waterFoam,
        strokeWidth: 1.2,
        opacity: 0.84,
        material: 'cloth',
        carve: 0.26,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 25. 活（形声 2 部品・小篆：氵[semantic:左の水流] ＋ 舌/𠯑[phonetic:右のさすまた杵と器口]）
   * Stage 1 全体: [53.4, 23.7, 146.6, 176.3]
   * semantic[氵]: [53.4, 23.7, 91.7, 172.5] 中心 (72.6, 98.1)
   * phonetic[舌]: [97.9, 35.5, 146.6, 176.3] 中心 (122.3, 105.9)
   * ※ 音符「舌」は口の中のベロではなく、器「口」の上に二股のさすまた・杵の軸を立てた本来の音符「𠯑」
   * ========================================================================== */
  P.registerChar('活', {
    meta: {
      grade: 2,
      group: 'motion',
      kind: 'phono',
      stage1Label: '小篆',
      officialMemo: '水「氵」の意味と、音を表す「カツ（舌）」を合わせた字'
    },
    phonoParts: function () {
      /* 意符 semantic[氵]: 左列（x=54..91, y=25..172）の勢いよくうねり流れる 3 条の川流としぶき */
      var semB = createBuilder('kat_s_');

      /* 中央の長い S 字主流 */
      var streamMid = ribbonFromSpine([
        [72.0, 26.0, 4.4],
        [78.0, 62.0, 5.0],
        [68.0, 104.0, 5.2],
        [76.0, 144.0, 4.8],
        [72.0, 170.0, 3.6]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 3.0 });
      semB.addPolygon({
        id: 'stream_mid',
        z: 0.24,
        points: streamMid.points,
        spine: streamMid.spine,
        fill: PAL.waterMid,
        fill2: PAL.waterDeep,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'cloth',
        inflate: 0.50,
        maxRadius: 9,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 左脇・右脇の勢いある水流としぶき粒（小篆「水」の左右流れ） */
      var streamL1 = ribbonFromSpine([
        [58.0, 30.0, 3.4],
        [63.0, 56.0, 3.8],
        [57.0, 82.0, 3.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.5 });
      semB.addPolygon({
        id: 'stream_l_top',
        z: 0.28,
        points: streamL1.points,
        spine: streamL1.spine,
        fill: PAL.waterLight,
        fill2: PAL.waterMid,
        stroke: PAL.ink,
        strokeWidth: 1.75,
        material: 'cloth',
        inflate: 0.44,
        maxRadius: 6,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      var streamL2 = ribbonFromSpine([
        [59.0, 104.0, 3.6],
        [56.0, 136.0, 3.8],
        [61.0, 166.0, 3.0]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.5 });
      semB.addPolygon({
        id: 'stream_l_bot',
        z: 0.30,
        points: streamL2.points,
        spine: streamL2.spine,
        fill: PAL.waterLight,
        fill2: PAL.waterMid,
        stroke: PAL.ink,
        strokeWidth: 1.75,
        material: 'cloth',
        inflate: 0.44,
        maxRadius: 6,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      var streamR1 = ribbonFromSpine([
        [86.0, 44.0, 3.4],
        [89.0, 74.0, 3.8],
        [84.0, 98.0, 3.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.5 });
      semB.addPolygon({
        id: 'stream_r_top',
        z: 0.32,
        points: streamR1.points,
        spine: streamR1.spine,
        fill: PAL.waterLight,
        fill2: PAL.waterMid,
        stroke: PAL.ink,
        strokeWidth: 1.75,
        material: 'cloth',
        inflate: 0.44,
        maxRadius: 6,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      var streamR2 = ribbonFromSpine([
        [85.0, 118.0, 3.6],
        [88.0, 144.0, 3.8],
        [83.0, 168.0, 3.0]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.5 });
      semB.addPolygon({
        id: 'stream_r_bot',
        z: 0.34,
        points: streamR2.points,
        spine: streamR2.spine,
        fill: PAL.waterLight,
        fill2: PAL.waterMid,
        stroke: PAL.ink,
        strokeWidth: 1.75,
        material: 'cloth',
        inflate: 0.44,
        maxRadius: 6,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 生き生きと跳ねる水しぶき粒・白波光沢 */
      semB.addPolygon({
        id: 'splash_top',
        z: 0.38,
        points: teardropPolygon({ cx: 86.0, cy: 29.0, rx: 3.4, ry: 5.5, rotDeg: 10, points: 18 }),
        fill: PAL.waterFoam,
        fill2: PAL.waterLight,
        stroke: PAL.ink,
        strokeWidth: 1.25,
        material: 'cloth',
        inflate: 0.38,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });
      semB.addPolyline({
        id: 'water_hi',
        z: 0.42,
        points: sampleOpenSpline([[71.0, 34.0], [76.0, 68.0], [67.0, 108.0], [74.0, 152.0]], 4),
        taper: [0.65, 0.25],
        stroke: PAL.waterFoam,
        strokeWidth: 1.35,
        opacity: 0.88,
        material: 'cloth',
        carve: 0.28,
        inkRole: 'detail'
      });

      /* 音符 phonetic[舌 = 本来の音符 𠯑]: 右列（x=99..146, y=36..175）のさすまた・杵と器口「口」 */
      var phoB = createBuilder('kat_p_');

      /* 上段：二股に開く木・青銅のさすまた／杵の頭と軸（小篆「𠯑」上部の湾曲二股＋横留め木） */
      var forkLeft = ribbonFromSpine([
        [136.0, 38.0, 4.6],
        [114.0, 42.0, 5.2],
        [103.0, 58.0, 5.2],
        [103.0, 90.0, 5.4],
        [118.0, 108.0, 5.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'pestle_fork_l',
        z: 0.52,
        points: forkLeft.points,
        spine: forkLeft.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.05,
        material: 'wood',
        inflate: 0.52,
        maxRadius: 9,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      var forkRight = ribbonFromSpine([
        [142.0, 62.0, 4.8],
        [118.0, 66.0, 5.2],
        [116.0, 88.0, 5.4],
        [142.0, 94.0, 5.0],
        [143.0, 114.0, 4.8]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'pestle_fork_r',
        z: 0.56,
        points: forkRight.points,
        spine: forkRight.spine,
        fill: EXTRA.bronzeLight,
        fill2: EXTRA.bronzeDark,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'gold',
        inflate: 0.50,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* さすまた軸と横留め木を結ぶ青銅の金具バンド */
      phoB.addPolygon({
        id: 'pestle_collar',
        z: 0.62,
        points: roundedRectPolygon(101.0, 74.0, 43.0, 11.0, 4.0, 20),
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

      /* 軸から器「口」へ差し込まれる杵先 */
      var pestleTip = ribbonFromSpine([
        [122.0, 84.0, 5.2],
        [122.0, 108.0, 5.4],
        [122.0, 128.0, 4.8]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'pestle_shaft',
        z: 0.58,
        points: pestleTip.points,
        spine: pestleTip.spine,
        fill: PAL.woodMid,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'wood',
        inflate: 0.48,
        maxRadius: 7,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 下段：杵・さすまたを受ける器口「口」（x=100..145, y=126..175） */
      phoB.addShapes(R.buildWithBox(
        R.mouthVesselRig,
        'kat_mt_',
        [100.0, 125.0, 145.0, 175.0],
        {},
        { keepAspect: false, maxStretch: 1.35, zRange: [0.68, 0.86] }
      ));

      /* さすまた金具の光沢筋 */
      phoB.addPolyline({
        id: 'pestle_hi',
        z: 0.90,
        points: [[106.0, 78.5], [139.0, 78.5]],
        taper: [0.6, 0.6],
        stroke: PAL.goldCore,
        strokeWidth: 1.2,
        opacity: 0.82,
        material: 'gold',
        carve: 0.25,
        inkRole: 'detail'
      });

      return [
        { role: 'semantic', part: '氵', scene: semB.shapes },
        { role: 'phonetic', part: '舌', scene: phoB.shapes }
      ];
    }
  });

  /* ==========================================================================
   * 26. 当（形声 2 部品・小篆「當」：上＝高堂の屋根「尚」[phonetic]、下＝田畑「田」[semantic]）
   * Stage 1 全体: [42.0, 23.3, 150.0, 175.5]
   * phonetic[尚]: [42.0, 23.3, 150.0, 124.2] 中心 (96.0, 73.8)
   * semantic[田]: [64.1, 116.8, 135.9, 175.5] 中心 (100.0, 146.2)
   * ========================================================================== */
  P.registerChar('当', {
    meta: {
      grade: 2,
      group: 'motion',
      kind: 'phono',
      stage1Label: '小篆',
      officialMemo: '旧字は「當」。田畑「田」の意味と、高い屋根の建物を表す音符「尚（ショウ→トウ）」を合わせた字（新字体で「当」に省略）'
    },
    phonoParts: function () {
      /* 音符 phonetic[尚]: 上段（x=43..149, y=24..123）の 3 本棟飾り＋高堂の大屋根＋明かり窓「口」 */
      var phoB = createBuilder('ata_p_');

      /* 頂部の 3 本の棟飾り・煙抜き飾り（小篆「尚」上部の「⺌」） */
      var ridgeCenter = ribbonFromSpine([
        [96.0, 25.0, 4.8],
        [96.0, 42.0, 5.2],
        [96.0, 58.0, 5.4]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'ridge_finial_c',
        z: 0.20,
        points: ridgeCenter.points,
        spine: ridgeCenter.spine,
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

      var ridgeLeft = ribbonFromSpine([
        [72.0, 31.0, 4.2],
        [68.0, 48.0, 4.6],
        [45.0, 61.0, 3.8]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.5 });
      phoB.addPolygon({
        id: 'ridge_finial_l',
        z: 0.22,
        points: ridgeLeft.points,
        spine: ridgeLeft.spine,
        fill: EXTRA.clayLight,
        fill2: EXTRA.clayDark,
        stroke: PAL.ink,
        strokeWidth: 1.85,
        material: 'wood',
        inflate: 0.46,
        maxRadius: 6,
        textureAngle: -0.6,
        inkRole: 'main'
      });

      var ridgeRight = ribbonFromSpine([
        [118.0, 28.0, 4.2],
        [122.0, 45.0, 4.6],
        [146.0, 52.0, 3.8]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.5 });
      phoB.addPolygon({
        id: 'ridge_finial_r',
        z: 0.24,
        points: ridgeRight.points,
        spine: ridgeRight.spine,
        fill: EXTRA.clayLight,
        fill2: EXTRA.clayDark,
        stroke: PAL.ink,
        strokeWidth: 1.85,
        material: 'wood',
        inflate: 0.46,
        maxRadius: 6,
        textureAngle: 0.5,
        inkRole: 'main'
      });

      /* 高堂の大きな切妻屋根と両端の垂れ壁柱（小篆「尚」の「冂」大屋根アーチ） */
      var roofArch = ribbonFromSpine([
        [52.0, 121.0, 5.4],
        [54.0, 78.0, 6.2],
        [66.0, 62.0, 6.8],
        [98.0, 58.0, 7.2],
        [134.0, 63.0, 6.8],
        [144.0, 82.0, 6.2],
        [146.0, 120.0, 5.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'hall_roof_arch',
        z: 0.34,
        points: roofArch.points,
        spine: roofArch.spine,
        fill: EXTRA.clayLight,
        fill2: EXTRA.clayDark,
        stroke: PAL.ink,
        strokeWidth: 2.25,
        material: 'wood',
        inflate: 0.56,
        maxRadius: 11,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 軒下の木梁 */
      phoB.addPolygon({
        id: 'hall_beam',
        z: 0.40,
        points: roundedRectPolygon(58.0, 68.0, 82.0, 9.0, 3.5, 22),
        fill: PAL.woodMid,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 1.65,
        material: 'wood',
        inflate: 0.42,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 屋根の中央下に開いた高堂の明かり窓「口」（x=74..122, y=80..112） */
      phoB.addPolygon({
        id: 'hall_window_frame',
        z: 0.46,
        points: roundedRectPolygon(75.0, 81.0, 46.0, 31.0, 7.0, 24),
        fill: PAL.woodLight,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'wood',
        inflate: 0.50,
        maxRadius: 10,
        textureAngle: 0,
        inkRole: 'main'
      });
      phoB.addPolygon({
        id: 'hall_window_open',
        z: 0.50,
        points: roundedRectPolygon(83.0, 88.0, 30.0, 17.0, 4.0, 20),
        fill: PAL.moonLight,
        fill2: PAL.goldHi,
        stroke: PAL.ink,
        strokeWidth: 1.45,
        material: 'gold',
        inflate: 0.24,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 屋根の瓦筋と明かり窓の格子 */
      phoB.addPolyline({
        id: 'roof_ridge_hi',
        z: 0.56,
        points: sampleOpenSpline([[64.0, 62.0], [98.0, 56.0], [134.0, 62.0]], 4),
        taper: [0.55, 0.55],
        stroke: EXTRA.clayHi,
        strokeWidth: 1.35,
        opacity: 0.80,
        material: 'wood',
        carve: 0.26,
        inkRole: 'detail'
      });
      phoB.addPolyline({
        id: 'window_mullion',
        z: 0.58,
        points: [[98.0, 88.5], [98.0, 104.5]],
        taper: [0.85, 0.85],
        stroke: PAL.woodDark,
        strokeWidth: 1.3,
        opacity: 0.82,
        material: 'wood',
        carve: -0.24,
        inkRole: 'detail'
      });

      /* 意符 semantic[田]: 下段（x=64..136, y=117..175）の十字畦道で区画された田畑 */
      var semB = createBuilder('ata_s_');
      semB.addShapes(R.buildWithBox(
        R.riceFieldRig,
        'ata_fd_',
        [64.5, 117.5, 135.5, 175.0],
        {},
        { keepAspect: false, maxStretch: 1.35, zRange: [0.64, 0.94] }
      ));

      return [
        { role: 'semantic', part: '田', scene: semB.shapes },
        { role: 'phonetic', part: '尚', scene: phoB.shapes }
      ];
    }
  });

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      chars: [
        '行', '走', '歩', '止', '道', '通', '遠', '近', '週', '来', '帰', '後', '前',
        '引', '切', '分', '作', '用', '売', '買', '合', '会', '交', '回', '活', '当'
      ]
    };
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
