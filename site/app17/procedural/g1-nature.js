/* ============================================================================
 * 漢字の成り立ち（app17）小 1 プロシージャル造形：自然（g1-nature.js）
 * ----------------------------------------------------------------------------
 * 登録担当（自然 20 字）:
 *   山・雨・火・花・空・月・森・水・生・石・川・草・竹・田・土・天・日・木・夕・林
 * - 形声 composite 3 字（花・空・草）は semantic / phonetic の 2 部品 phonoParts 登録
 * - それ以外の 17 字は単一シーン登録（木・火は先行移植済の品質を維持）
 * - ブラウザ（window.App17Procedural）および Node（require('./rig-core.js')）両対応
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
  var leafPolygon = geom.leafPolygon;
  var teardropPolygon = geom.teardropPolygon;
  var sparkleStarPolygon = geom.sparkleStarPolygon;
  var transformScene = geom.transformScene;
  var computeSceneInkBBox = geom.computeSceneInkBBox;

  /* ==========================================================================
   * 共通ローカルリグ群（他ファイルと衝突しないよう IIFE 内に閉じて定義）
   * ========================================================================== */

  /* 任意シーンの inkBBox を目標矩形 [x0, y0, x1, y1] へ精密に写像する */
  function fitSceneToRect(sceneDoc, rect, opts) {
    opts = opts || {};
    var src = sceneDoc.inkBBox || computeSceneInkBBox(sceneDoc);
    var srcW = Math.max(1, src.w);
    var srcH = Math.max(1, src.h);
    var tx0 = rect[0];
    var ty0 = rect[1];
    var tw = rect[2] - rect[0];
    var th = rect[3] - rect[1];
    var sx = tw / srcW;
    var sy = th / srcH;
    var box = {
      x: tx0 - src.x * sx,
      y: ty0 - src.y * sy,
      w: (sceneDoc.width || 200) * sx,
      h: (sceneDoc.height || 200) * sy
    };
    return transformScene(sceneDoc, box, opts);
  }

  /* 林・森向けの引き締まった立木シーン生成（rigs.treeRig を中〜小サイズ向けに最適化） */
  function buildCompactTreeScene(seed, variant) {
    var b = createBuilder('ct_');
    var v = variant || 0;
    var crownOffset = v === 1 ? -1.8 : (v === 2 ? 1.8 : 0);
    rigs.treeRig(b, {
      seed: seed || 711,
      compact: true,
      foliageClusters: [
        { cx: 69.5 + crownOffset, cy: 38.0, rx: 14.2, ry: 10.6, rot: -20, tone: 'deep' },
        { cx: 83.0 + crownOffset, cy: 32.5, rx: 13.0, ry: 9.8, rot: -10, tone: 'mid' },
        { cx: 95.0 + crownOffset, cy: 26.5, rx: 14.8, ry: 10.2, rot: 0, tone: 'deep' },
        { cx: 109.0 + crownOffset, cy: 33.0, rx: 13.2, ry: 9.6, rot: 12, tone: 'mid' },
        { cx: 129.0 + crownOffset, cy: 38.5, rx: 14.5, ry: 10.8, rot: 20, tone: 'deep' },
        { cx: 68.5 + crownOffset, cy: 52.5, rx: 11.4, ry: 8.6, rot: -14, tone: 'mid' },
        { cx: 130.5 + crownOffset, cy: 53.5, rx: 11.6, ry: 8.8, rot: 14, tone: 'mid' }
      ],
      twigs: [
        [[82.0, 56.0, 2.0], [72.5, 53.2, 1.35], [64.8, 54.4, 0.85]],
        [[94.0, 48.0, 2.0], [87.2, 39.2, 1.3], [83.2, 32.5, 0.85]],
        [[94.4, 44.0, 1.9], [102.5, 37.0, 1.3], [108.5, 32.0, 0.85]],
        [[121.5, 52.0, 1.9], [129.0, 54.5, 1.3], [134.8, 57.0, 0.85]]
      ],
      leaves: [
        { x: 70.0 + crownOffset, y: 38.5, len: 13.0, width: 7.2, angleDeg: -142, bend: -1.1, tone: 'fresh' },
        { x: 78.5 + crownOffset, y: 35.5, len: 12.2, width: 6.8, angleDeg: -108, bend: -0.9, tone: 'mid' },
        { x: 94.5 + crownOffset, y: 28.0, len: 12.6, width: 7.0, angleDeg: -92, bend: 0.7, tone: 'fresh' },
        { x: 105.5 + crownOffset, y: 34.0, len: 12.2, width: 6.8, angleDeg: -52, bend: 1.0, tone: 'fresh' },
        { x: 129.5 + crownOffset, y: 38.5, len: 13.2, width: 7.2, angleDeg: -38, bend: 1.1, tone: 'fresh' },
        { x: 128.0 + crownOffset, y: 45.0, len: 12.0, width: 6.6, angleDeg: 18, bend: 0.9, tone: 'mid' },
        { x: 70.0 + crownOffset, y: 53.0, len: 11.4, width: 6.4, angleDeg: 158, bend: 0.9, tone: 'fresh' },
        { x: 126.5 + crownOffset, y: 55.0, len: 11.4, width: 6.4, angleDeg: 28, bend: 0.9, tone: 'mid' }
      ]
    });
    return {
      key: 'compact_tree',
      width: 200,
      height: 200,
      inkBBox: computeSceneInkBBox(b.shapes),
      shapes: b.shapes
    };
  }

  /* 共通リグ：若草二株「艸」（花・草の意符で共用） */
  function grassPairRig(b, opts) {
    opts = opts || {};
    var leftCx = opts.leftCx !== undefined ? opts.leftCx : 84.0;
    var rightCx = opts.rightCx !== undefined ? opts.rightCx : 116.0;
    var topY = opts.topY !== undefined ? opts.topY : 24.0;
    var baseY = opts.baseY !== undefined ? opts.baseY : 82.0;
    var span = opts.span !== undefined ? opts.span : 13.0;
    var withFlowers = Boolean(opts.withFlowers);
    var seed = opts.seed || 410;
    var h = baseY - topY;
    var s = h / 58.0;

    /* 根元の柔らかな草影（glow） */
    b.addPolygon({
      id: 'soil_glow',
      z: 0.04,
      points: ellipsePolygon((leftCx + rightCx) * 0.5, baseY - 2 * s, (rightCx - leftCx) * 0.65 + span, 5.5 * s, 0, 24),
      fill: PAL.leafDeep,
      fill2: PAL.earthShadow,
      opacity: 0.22,
      stroke: null,
      strokeWidth: 0,
      material: 'foliage',
      inflate: 0.14,
      maxRadius: 8,
      textureAngle: 0,
      inkRole: 'glow'
    });

    /* 二株をつなぐ低い土の縁ライン */
    var groundRib = ribbonFromSpine([
      [leftCx - span * 0.85, baseY - 2.2 * s, 2.0 * s],
      [(leftCx + rightCx) * 0.5, baseY - 1.4 * s, 2.2 * s],
      [rightCx + span * 0.85, baseY - 2.2 * s, 2.0 * s]
    ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
    b.addPolygon({
      id: 'grass_ground',
      z: 0.10,
      points: groundRib.points,
      spine: groundRib.spine,
      fill: PAL.earthMid,
      fill2: PAL.earthDark,
      stroke: PAL.ink,
      strokeWidth: 1.4 * s,
      material: 'wood',
      inflate: 0.34,
      maxRadius: 6,
      textureAngle: 0,
      inkRole: 'detail'
    });

    /* 左右 2 株の若草を構築 */
    var tufts = [
      { key: 'l', cx: leftCx, lean: -1.2 * s, topOff: 0.5 * s },
      { key: 'r', cx: rightCx, lean: 1.2 * s, topOff: 0.0 }
    ];
    for (var ti = 0; ti < tufts.length; ti++) {
      var tf = tufts[ti];
      var tTop = topY + tf.topOff;
      var midY = lerp(tTop, baseY, 0.54);
      var stemZ = 0.28 + ti * 0.06;

      /* 奥の添え葉（左右） */
      b.addPolygon({
        id: 'tuft_' + tf.key + '_leaf_back_l',
        z: 0.18 + ti * 0.02,
        points: leafPolygon({
          x: tf.cx - 1.0 * s,
          y: baseY - 6.0 * s,
          len: h * 0.58,
          width: 9.2 * s,
          angleDeg: -124,
          bend: -2.0 * s
        }),
        fill: PAL.leafDeep,
        fill2: PAL.leafDeep2,
        stroke: PAL.inkSoft,
        strokeWidth: 1.3 * s,
        material: 'foliage',
        inflate: 0.36,
        maxRadius: 6,
        textureAngle: -2.1,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'tuft_' + tf.key + '_leaf_back_r',
        z: 0.20 + ti * 0.02,
        points: leafPolygon({
          x: tf.cx + 1.0 * s,
          y: baseY - 6.0 * s,
          len: h * 0.58,
          width: 9.2 * s,
          angleDeg: -56,
          bend: 2.0 * s
        }),
        fill: PAL.leafDeep,
        fill2: PAL.leafDeep2,
        stroke: PAL.inkSoft,
        strokeWidth: 1.3 * s,
        material: 'foliage',
        inflate: 0.36,
        maxRadius: 6,
        textureAngle: -1.0,
        inkRole: 'detail'
      });

      /* 主茎（下から上へしなやかに伸びる） */
      var stemRib = ribbonFromSpine([
        [tf.cx, baseY - 2.0 * s, 2.5 * s],
        [tf.cx + tf.lean * 0.5, midY, 2.1 * s],
        [tf.cx + tf.lean, tTop + (withFlowers ? 11.5 * s : 3.0 * s), 1.45 * s]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.0 * s });
      b.addPolygon({
        id: 'tuft_' + tf.key + '_stem',
        z: stemZ,
        points: stemRib.points,
        spine: stemRib.spine,
        fill: PAL.leafMid,
        fill2: PAL.leafDeep,
        stroke: PAL.ink,
        strokeWidth: 1.75 * s,
        material: 'foliage',
        inflate: 0.44,
        maxRadius: 6,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 手前の瑞々しい双葉（左右外へ開く） */
      var leafLenL = Math.min(span * 1.28, h * 0.52);
      b.addPolygon({
        id: 'tuft_' + tf.key + '_leaf_l',
        z: 0.42 + ti * 0.04,
        points: leafPolygon({
          x: tf.cx - 0.5 * s,
          y: lerp(tTop, baseY, 0.68),
          len: leafLenL,
          width: 9.0 * s,
          angleDeg: -144,
          bend: -1.8 * s
        }),
        fill: PAL.leafFresh,
        fill2: PAL.leafMid2,
        stroke: PAL.ink,
        strokeWidth: 1.55 * s,
        material: 'foliage',
        inflate: 0.42,
        maxRadius: 6,
        textureAngle: -2.45,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'tuft_' + tf.key + '_leaf_r',
        z: 0.44 + ti * 0.04,
        points: leafPolygon({
          x: tf.cx + 0.5 * s,
          y: lerp(tTop, baseY, 0.68),
          len: leafLenL,
          width: 9.0 * s,
          angleDeg: -36,
          bend: 1.8 * s
        }),
        fill: PAL.leafFresh,
        fill2: PAL.leafMid2,
        stroke: PAL.ink,
        strokeWidth: 1.55 * s,
        material: 'foliage',
        inflate: 0.42,
        maxRadius: 6,
        textureAngle: -0.65,
        inkRole: 'main'
      });

      /* 葉脈ポリライン */
      b.addPolyline({
        id: 'tuft_' + tf.key + '_vein_l',
        z: 0.54 + ti * 0.02,
        points: [
          [tf.cx - 1.5 * s, lerp(tTop, baseY, 0.67)],
          [tf.cx - leafLenL * 0.62, lerp(tTop, baseY, 0.67) - leafLenL * 0.42]
        ],
        taper: [0.85, 0.25],
        stroke: PAL.leafVein,
        strokeWidth: clamp(0.85 * s, 0.65, 1.3),
        opacity: 0.72,
        material: 'foliage',
        carve: -0.32,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'tuft_' + tf.key + '_vein_r',
        z: 0.55 + ti * 0.02,
        points: [
          [tf.cx + 1.5 * s, lerp(tTop, baseY, 0.67)],
          [tf.cx + leafLenL * 0.62, lerp(tTop, baseY, 0.67) - leafLenL * 0.42]
        ],
        taper: [0.85, 0.25],
        stroke: PAL.leafVein,
        strokeWidth: clamp(0.85 * s, 0.65, 1.3),
        opacity: 0.72,
        material: 'foliage',
        carve: -0.32,
        inkRole: 'detail'
      });

      if (withFlowers) {
        /* 花の五弁小花・つぼみを茎頂に鮮やかに咲かせる */
        var fcx = tf.cx + tf.lean;
        var fcy = tTop + 10.0 * s;
        var petalDist = 6.0 * s;
        for (var pi = 0; pi < 5; pi++) {
          var pang = -Math.PI * 0.5 + (Math.PI * 2 * pi) / 5;
          b.addPolygon({
            id: 'tuft_' + tf.key + '_petal_' + pi,
            z: 0.64 + ti * 0.08 + pi * 0.01,
            points: ellipsePolygon(
              fcx + Math.cos(pang) * petalDist,
              fcy + Math.sin(pang) * petalDist,
              5.0 * s,
              4.0 * s,
              pang,
              18
            ),
            fill: pi % 2 === 0 ? PAL.petalPink : PAL.petalRed,
            fill2: PAL.petalPink2,
            stroke: PAL.ink,
            strokeWidth: 1.3 * s,
            material: 'feather',
            inflate: 0.46,
            maxRadius: 5,
            textureAngle: pang,
            inkRole: 'main'
          });
        }
        b.addPolygon({
          id: 'tuft_' + tf.key + '_flower_core',
          z: 0.82 + ti * 0.04,
          points: circlePolygon(fcx, fcy, 3.8 * s, 18),
          fill: PAL.gold,
          fill2: PAL.sunCoral,
          stroke: PAL.ink,
          strokeWidth: 1.2 * s,
          material: 'gold',
          inflate: 0.50,
          maxRadius: 4,
          textureAngle: 0,
          inkRole: 'detail'
        });
      } else {
        /* 草の中央若芽（頂点へすっと伸びる新芽の葉） */
        b.addPolygon({
          id: 'tuft_' + tf.key + '_bud',
          z: 0.64 + ti * 0.04,
          points: leafPolygon({
            x: tf.cx + tf.lean * 0.6,
            y: lerp(tTop, baseY, 0.48),
            len: h * 0.48,
            width: 8.6 * s,
            angleDeg: -90 + (ti === 0 ? -5 : 5),
            bend: (ti === 0 ? -1.0 : 1.0) * s
          }),
          fill: PAL.leafFresh,
          fill2: PAL.leafMid,
          stroke: PAL.ink,
          strokeWidth: 1.55 * s,
          material: 'foliage',
          inflate: 0.44,
          maxRadius: 6,
          textureAngle: -1.57,
          inkRole: 'main'
        });
        b.addPolyline({
          id: 'tuft_' + tf.key + '_bud_vein',
          z: 0.76 + ti * 0.02,
          points: [
            [tf.cx + tf.lean * 0.6, lerp(tTop, baseY, 0.44)],
            [tf.cx + tf.lean, tTop + 5.0 * s]
          ],
          taper: [0.85, 0.25],
          stroke: PAL.leafVein,
          strokeWidth: clamp(0.8 * s, 0.65, 1.2),
          opacity: 0.68,
          material: 'foliage',
          carve: -0.30,
          inkRole: 'detail'
        });
      }
    }

    /* そよぐ小草のアクセント */
    var rng = geom.makeRng(seed);
    var decoX = (leftCx + rightCx) * 0.5 + (rng() - 0.5) * 2;
    b.addPolyline({
      id: 'grass_center_blade',
      z: 0.88,
      points: [
        [decoX, baseY - 2.0 * s],
        [decoX - 1.5 * s, baseY - 12.0 * s],
        [decoX + 1.0 * s, baseY - 20.0 * s]
      ],
      taper: [0.95, 0.22],
      stroke: PAL.leafMid2,
      strokeWidth: clamp(1.2 * s, 0.8, 1.6),
      opacity: 0.82,
      material: 'foliage',
      carve: -0.25,
      inkRole: 'detail'
    });
  }

  /* 共通リグ：気品ある三日月（月・夕で共用、擬人化顔は一切描かない） */
  function crescentMoonRig(b, opts) {
    opts = opts || {};
    var topTip = opts.topTip || [72.0, 26.0];
    var botTip = opts.botTip || [74.0, 174.0];
    var outerMid = opts.outerMid || [129.0, 100.0];
    var innerMid = opts.innerMid || [99.0, 100.0];
    var outerUpper = opts.outerUpper || [115.0, 52.0];
    var outerLower = opts.outerLower || [116.0, 148.0];
    var innerUpper = opts.innerUpper || [96.0, 62.0];
    var innerLower = opts.innerLower || [97.0, 138.0];
    var evening = Boolean(opts.evening);
    var seed = opts.seed || 601;

    var mainFill = evening ? PAL.moonMid : PAL.moonLight;
    var mainFill2 = evening ? PAL.sunCoral : PAL.moonMid;
    var innerFill = evening ? PAL.sunPeach : PAL.goldHi;
    var innerFill2 = evening ? PAL.sunCoral2 : PAL.moonDark;
    var glowFill = evening ? PAL.sunPeach : PAL.moonLight;
    var glowFill2 = evening ? PAL.sunCoral : PAL.moonMid;

    /* 1) 月光・夕焼けの暈（glow） */
    var glowCx = (outerMid[0] + innerMid[0]) * 0.5 - 6;
    var glowCy = (topTip[1] + botTip[1]) * 0.5;
    b.addPolygon({
      id: 'moon_aura_outer',
      z: 0.04,
      points: organicBlob({
        cx: glowCx,
        cy: glowCy,
        rx: evening ? 54 : 44,
        ry: 78,
        rotDeg: evening ? 6 : 0,
        points: 32,
        seed: seed + 1,
        harmonics: [{ freq: 3, amp: 0.05, phase: 0.4 }]
      }),
      fill: glowFill,
      fill2: glowFill2,
      opacity: evening ? 0.22 : 0.18,
      stroke: null,
      strokeWidth: 0,
      material: 'gold',
      inflate: 0.14,
      maxRadius: 24,
      textureAngle: 0,
      inkRole: 'glow'
    });

    if (evening) {
      /* 夕暮れの淡い茜雲（glow なので inkBBox を広げない） */
      b.addPolygon({
        id: 'evening_cloud_glow',
        z: 0.08,
        points: organicBlob({
          cx: glowCx - 8,
          cy: glowCy + 34,
          rx: 56,
          ry: 16,
          points: 26,
          seed: seed + 4,
          harmonics: [{ freq: 4, amp: 0.08, phase: 1.1 }]
        }),
        fill: PAL.sunCoral,
        fill2: PAL.petalPink2,
        opacity: 0.18,
        stroke: null,
        strokeWidth: 0,
        material: 'flame',
        inflate: 0.12,
        maxRadius: 14,
        textureAngle: 0,
        inkRole: 'glow'
      });
    }

    /* 2) 三日月本体ポリゴン（外弧上から下→内弧下から上、自己交差なし） */
    var outerArc = sampleOpenSpline([
      topTip,
      outerUpper,
      outerMid,
      outerLower,
      botTip
    ], 6);
    var innerArc = sampleOpenSpline([
      botTip,
      innerLower,
      innerMid,
      innerUpper,
      topTip
    ], 6);
    var bodyPts = outerArc.concat(innerArc.slice(1, innerArc.length - 1));
    b.addPolygon({
      id: 'moon_body',
      z: 0.22,
      points: bodyPts,
      spine: [
        [lerp(topTip[0], outerUpper[0], 0.6), lerp(topTip[1], outerUpper[1], 0.6), 4.0],
        [lerp(innerMid[0], outerMid[0], 0.5), outerMid[1], 11.0],
        [lerp(botTip[0], outerLower[0], 0.6), lerp(botTip[1], outerLower[1], 0.6), 4.0]
      ],
      fill: mainFill,
      fill2: mainFill2,
      stroke: PAL.ink,
      strokeWidth: 2.35,
      material: 'gold',
      inflate: 0.64,
      maxRadius: 16,
      textureAngle: 1.48,
      inkRole: 'main'
    });

    /* 3) 内側の立体的な陰影帯（弦側に沿った落ち着いた陰影） */
    var shadeOuter = sampleOpenSpline([
      [lerp(topTip[0], outerUpper[0], 0.34), lerp(topTip[1], outerUpper[1], 0.42)],
      [lerp(innerUpper[0], outerUpper[0], 0.56), lerp(innerUpper[1], outerUpper[1], 0.50)],
      [lerp(innerMid[0], outerMid[0], 0.52), outerMid[1]],
      [lerp(innerLower[0], outerLower[0], 0.56), lerp(innerLower[1], outerLower[1], 0.50)],
      [lerp(botTip[0], outerLower[0], 0.34), lerp(botTip[1], outerLower[1], 0.42)]
    ], 5);
    var shadeInner = sampleOpenSpline([
      [lerp(botTip[0], innerLower[0], 0.46), lerp(botTip[1], innerLower[1], 0.46)],
      [lerp(innerLower[0], outerLower[0], 0.14), innerLower[1]],
      [lerp(innerMid[0], outerMid[0], 0.12), innerMid[1]],
      [lerp(innerUpper[0], outerUpper[0], 0.14), innerUpper[1]],
      [lerp(topTip[0], innerUpper[0], 0.46), lerp(topTip[1], innerUpper[1], 0.46)]
    ], 5);
    b.addPolygon({
      id: 'moon_inner_shade',
      z: 0.34,
      points: shadeOuter.concat(shadeInner),
      fill: innerFill,
      fill2: innerFill2,
      opacity: 0.66,
      stroke: null,
      strokeWidth: 0,
      material: 'gold',
      inflate: 0.34,
      maxRadius: 10,
      textureAngle: 1.5,
      inkRole: 'detail'
    });

    /* 4) 外弧寄りの月光ハイライト帯 */
    var hiOuter = sampleOpenSpline([
      [lerp(topTip[0], outerUpper[0], 0.68), lerp(topTip[1], outerUpper[1], 0.64)],
      [lerp(innerUpper[0], outerUpper[0], 0.88), outerUpper[1] + 4],
      [lerp(innerMid[0], outerMid[0], 0.88), outerMid[1]],
      [lerp(innerLower[0], outerLower[0], 0.88), outerLower[1] - 4],
      [lerp(botTip[0], outerLower[0], 0.68), lerp(botTip[1], outerLower[1], 0.64)]
    ], 4);
    var hiInner = sampleOpenSpline([
      [lerp(botTip[0], outerLower[0], 0.62), lerp(botTip[1], outerLower[1], 0.62)],
      [lerp(innerLower[0], outerLower[0], 0.66), outerLower[1] - 5],
      [lerp(innerMid[0], outerMid[0], 0.64), outerMid[1]],
      [lerp(innerUpper[0], outerUpper[0], 0.66), outerUpper[1] + 5],
      [lerp(topTip[0], outerUpper[0], 0.62), lerp(topTip[1], outerUpper[1], 0.62)]
    ], 4);
    b.addPolygon({
      id: 'moon_highlight_band',
      z: 0.44,
      points: hiOuter.concat(hiInner),
      fill: PAL.goldCore,
      fill2: PAL.moonLight,
      opacity: 0.72,
      stroke: null,
      strokeWidth: 0,
      material: 'gold',
      inflate: 0.28,
      maxRadius: 8,
      textureAngle: 1.5,
      inkRole: 'detail'
    });

    /* 5) 静かな天体クレーターの淡い陰影（自然な模様のみ・擬人化なし） */
    var midX = lerp(innerMid[0], outerMid[0], 0.56);
    var craters = [
      { cx: midX - 2.0, cy: outerUpper[1] + 22, rx: 4.2, ry: 5.8, rot: 0.22 },
      { cx: midX + 2.6, cy: outerMid[1] + 6, rx: 5.0, ry: 6.8, rot: -0.12 },
      { cx: midX - 3.2, cy: outerLower[1] - 20, rx: 3.4, ry: 4.6, rot: -0.28 }
    ];
    for (var ci = 0; ci < craters.length; ci++) {
      var cr = craters[ci];
      b.addPolygon({
        id: 'moon_crater_' + ci,
        z: 0.54 + ci * 0.03,
        points: ellipsePolygon(cr.cx, cr.cy, cr.rx, cr.ry, cr.rot, 20),
        fill: evening ? PAL.sunCoral : PAL.moonDark,
        fill2: PAL.moonDark,
        opacity: 0.28,
        stroke: null,
        strokeWidth: 0,
        material: 'gold',
        inflate: 0.16,
        maxRadius: 5,
        textureAngle: cr.rot,
        inkRole: 'detail'
      });
    }

    /* 6) 外縁の光の筋・内弧の繊細な輪郭ライン */
    b.addPolyline({
      id: 'moon_rim_gloss',
      z: 0.72,
      points: sampleOpenSpline([
        [lerp(topTip[0], outerUpper[0], 0.74), lerp(topTip[1], outerUpper[1], 0.74)],
        [outerUpper[0] - 2.2, outerUpper[1] + 2],
        [outerMid[0] - 3.0, outerMid[1]],
        [outerLower[0] - 2.2, outerLower[1] - 2]
      ], 5),
      taper: [0.35, 0.35],
      stroke: PAL.white,
      strokeWidth: 1.55,
      opacity: 0.85,
      material: 'gold',
      carve: 0.38,
      inkRole: 'detail'
    });
    b.addPolyline({
      id: 'moon_inner_ridge',
      z: 0.76,
      points: sampleOpenSpline([
        [innerUpper[0] + 2.5, innerUpper[1] + 2],
        [innerMid[0] + 3.0, innerMid[1]],
        [innerLower[0] + 2.5, innerLower[1] - 2]
      ], 4),
      taper: [0.35, 0.35],
      stroke: evening ? PAL.sunCoral2 : PAL.moonDark,
      strokeWidth: 1.15,
      opacity: 0.56,
      material: 'gold',
      carve: -0.32,
      inkRole: 'detail'
    });

    /* 7) 周囲の小さな星・きらめき（glow のみで BBox に干渉しない） */
    var stars = evening
      ? [
          { x: innerMid[0] - 18, y: outerMid[1] - 6, r: 5.0 },
          { x: topTip[0] - 6, y: topTip[1] + 32, r: 3.2 }
        ]
      : [
          { x: innerMid[0] - 16, y: outerUpper[1] + 18, r: 4.2 },
          { x: innerMid[0] - 22, y: outerLower[1] - 16, r: 3.4 }
        ];
    for (var sti = 0; sti < stars.length; sti++) {
      var st = stars[sti];
      b.addPolygon({
        id: 'moon_star_' + sti,
        z: 0.86 + sti * 0.03,
        points: sparkleStarPolygon(st.x, st.y, st.r, st.r * 0.32),
        fill: PAL.goldCore,
        fill2: PAL.moonLight,
        opacity: 0.88,
        stroke: null,
        strokeWidth: 0,
        material: 'gold',
        inflate: 0.24,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'glow'
      });
    }
  }

  /* 共通リグ：太陽円盤と光芒（日・草の音符「早」で共用） */
  function sunOvalRig(b, opts) {
    opts = opts || {};
    var cx = opts.cx !== undefined ? opts.cx : 100.0;
    var cy = opts.cy !== undefined ? opts.cy : 100.0;
    var rx = opts.rx !== undefined ? opts.rx : 46.0;
    var ry = opts.ry !== undefined ? opts.ry : 40.0;
    var rayRx = opts.rayRx !== undefined ? opts.rayRx : 66.0;
    var rayRy = opts.rayRy !== undefined ? opts.rayRy : 55.0;
    var rayCount = opts.rayCount || 12;
    var barCore = opts.barCore !== false;
    var z0 = opts.zBase !== undefined ? opts.zBase : 0.04;
    var zSpan = opts.zSpan !== undefined ? opts.zSpan : 0.90;
    var pfx = opts.idPrefix || 'sun_';
    function zAt(f) { return round2(clamp(z0 + zSpan * f, 0, 1)); }
    var sc = Math.min(rx, ry) / 40.0;

    /* 光輪オーラ（glow） */
    b.addPolygon({
      id: pfx + 'corona_out',
      z: zAt(0.02),
      points: ellipsePolygon(cx, cy, rayRx * 1.08, rayRy * 1.08, 0, 34),
      fill: PAL.goldHi,
      fill2: PAL.flameGlow,
      opacity: 0.22,
      stroke: null,
      strokeWidth: 0,
      material: 'gold',
      inflate: 0.14,
      maxRadius: 22,
      textureAngle: 0,
      inkRole: 'glow'
    });
    b.addPolygon({
      id: pfx + 'corona_in',
      z: zAt(0.06),
      points: ellipsePolygon(cx, cy, rx * 1.24, ry * 1.24, 0, 30),
      fill: PAL.goldCore,
      fill2: PAL.goldHi,
      opacity: 0.28,
      stroke: null,
      strokeWidth: 0,
      material: 'gold',
      inflate: 0.16,
      maxRadius: 16,
      textureAngle: 0,
      inkRole: 'glow'
    });

    /* 放射状光芒 */
    for (var i = 0; i < rayCount; i++) {
      var ang = (Math.PI * 2 * i) / rayCount;
      var cosA = Math.cos(ang);
      var sinA = Math.sin(ang);
      var isLong = i % 2 === 0;
      var discR = (rx * ry) / Math.hypot(ry * cosA, rx * sinA);
      var envR = (rayRx * rayRy) / Math.hypot(rayRy * cosA, rayRx * sinA);
      var baseR = discR * 0.88;
      var tipR = lerp(discR, envR, isLong ? 0.98 : 0.72);
      var midR = lerp(baseR, tipR, 0.50);
      var halfBase = (isLong ? 4.4 : 3.2) * clamp(sc, 0.6, 1.15);
      var nx = -sinA;
      var ny = cosA;
      var bend = (isLong ? 1.1 : -0.8) * clamp(sc, 0.6, 1.15);

      var rayRib = ribbonFromSpine([
        [cx + cosA * baseR, cy + sinA * baseR, halfBase],
        [cx + cosA * midR + nx * bend, cy + sinA * midR + ny * bend, halfBase * 0.58],
        [cx + cosA * Math.max(baseR + 2, tipR - 2.0), cy + sinA * Math.max(baseR + 2, tipR - 2.0), Math.max(0.85, halfBase * 0.24)]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.2 * clamp(sc, 0.65, 1.1) });

      b.addPolygon({
        id: pfx + 'ray_' + i,
        z: zAt(0.14 + (i / rayCount) * 0.26),
        points: rayRib.points,
        spine: isLong ? rayRib.spine : null,
        fill: isLong ? PAL.gold : PAL.sunCoral,
        fill2: isLong ? PAL.sunCoral : PAL.sunCoral2,
        stroke: PAL.ink,
        strokeWidth: clamp((isLong ? 1.65 : 1.3) * sc, 1.0, 2.0),
        material: isLong ? 'gold' : 'flame',
        inflate: isLong ? 0.44 : 0.34,
        maxRadius: 7,
        textureAngle: ang,
        inkRole: isLong ? 'main' : 'detail'
      });
    }

    /* 外輪円盤 */
    b.addPolygon({
      id: pfx + 'disc_outer',
      z: zAt(0.48),
      points: ellipsePolygon(cx, cy, rx, ry, 0, 42),
      fill: PAL.gold,
      fill2: PAL.sunCoral,
      stroke: PAL.ink,
      strokeWidth: clamp(2.45 * sc, 1.7, 2.8),
      material: 'gold',
      inflate: 0.72,
      maxRadius: clamp(Math.min(rx, ry) * 0.46, 8, 20),
      textureAngle: -0.5,
      inkRole: 'main'
    });

    /* 中間の紅珊瑚リング */
    b.addPolygon({
      id: pfx + 'disc_mid',
      z: zAt(0.58),
      points: ellipsePolygon(cx, cy, rx * 0.80, ry * 0.80, 0, 36),
      fill: PAL.sunCoral,
      fill2: PAL.sunCoral2,
      stroke: PAL.goldHi,
      strokeWidth: clamp(1.25 * sc, 0.8, 1.6),
      material: 'flame',
      inflate: 0.56,
      maxRadius: clamp(Math.min(rx, ry) * 0.38, 7, 16),
      textureAngle: 0.4,
      inkRole: 'detail'
    });

    /* 内側の温かい光球 */
    b.addPolygon({
      id: pfx + 'disc_inner',
      z: zAt(0.68),
      points: ellipsePolygon(cx, cy, rx * 0.58, ry * 0.58, 0, 28),
      fill: PAL.sunPeach,
      fill2: PAL.goldHi,
      stroke: null,
      strokeWidth: 0,
      material: 'gold',
      inflate: 0.44,
      maxRadius: clamp(Math.min(rx, ry) * 0.30, 6, 12),
      textureAngle: 0,
      inkRole: 'detail'
    });

    /* 太陽の中心核（金文「日」の中点／横画を象る光核） */
    if (barCore) {
      var coreW = rx * 0.66;
      var coreH = Math.max(7.0, ry * 0.28);
      b.addPolygon({
        id: pfx + 'core_bar',
        z: zAt(0.78),
        points: roundedRectPolygon(cx - coreW * 0.5, cy - coreH * 0.5, coreW, coreH, coreH * 0.46, 26),
        fill: PAL.goldCore,
        fill2: PAL.goldHi,
        stroke: PAL.sunCoral2,
        strokeWidth: clamp(1.55 * sc, 1.1, 1.9),
        material: 'gold',
        inflate: 0.52,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'main'
      });
    } else {
      b.addPolygon({
        id: pfx + 'core_dot',
        z: zAt(0.78),
        points: ellipsePolygon(cx, cy, rx * 0.28, ry * 0.26, 0, 22),
        fill: PAL.goldCore,
        fill2: PAL.goldHi,
        stroke: PAL.sunCoral2,
        strokeWidth: clamp(1.35 * sc, 1.0, 1.7),
        material: 'gold',
        inflate: 0.50,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'main'
      });
    }

    /* 上縁の艶ハイライト弧 */
    var arcPts = [];
    for (var ai = 0; ai <= 6; ai++) {
      var ath = lerp(-2.45, -1.05, ai / 6);
      arcPts.push([cx + Math.cos(ath) * rx * 0.68, cy + Math.sin(ath) * ry * 0.68]);
    }
    b.addPolyline({
      id: pfx + 'gloss_arc',
      z: zAt(0.88),
      points: arcPts,
      taper: [0.35, 0.35],
      stroke: PAL.white,
      strokeWidth: clamp(1.55 * sc, 0.9, 1.9),
      opacity: 0.84,
      material: 'gold',
      carve: 0.38,
      inkRole: 'detail'
    });
  }

  /* 共通リグ：田んぼ 4 区画俯瞰リグ（田） */
  function riceFieldRig(b, opts) {
    opts = opts || {};
    var x0 = opts.x0 !== undefined ? opts.x0 : 22.0;
    var y0 = opts.y0 !== undefined ? opts.y0 : 29.5;
    var x1 = opts.x1 !== undefined ? opts.x1 : 178.0;
    var y1 = opts.y1 !== undefined ? opts.y1 : 170.5;
    var cx = (x0 + x1) * 0.5;
    var cy = (y0 + y1) * 0.5;
    var w = x1 - x0;
    var h = y1 - y0;
    var border = opts.border !== undefined ? opts.border : 12.5;
    var crossW = opts.crossW !== undefined ? opts.crossW : 12.0;

    /* 1) 周囲の大地影（glow） */
    b.addPolygon({
      id: 'ta_shadow',
      z: 0.04,
      points: roundedRectPolygon(x0 - 3, y0 - 2, w + 6, h + 6, 18, 36),
      fill: PAL.earthShadow,
      fill2: PAL.earthDark,
      opacity: 0.22,
      stroke: null,
      strokeWidth: 0,
      material: 'wood',
      inflate: 0.14,
      maxRadius: 16,
      textureAngle: 0,
      inkRole: 'glow'
    });

    /* 2) 外枠の土のあぜ道ベース */
    b.addPolygon({
      id: 'ta_outer_bank',
      z: 0.12,
      points: roundedRectPolygon(x0, y0, w, h, 14, 40),
      fill: PAL.earthMid,
      fill2: PAL.earthDark,
      stroke: PAL.ink,
      strokeWidth: 2.5,
      material: 'wood',
      inflate: 0.58,
      maxRadius: 18,
      textureAngle: 0.12,
      inkRole: 'main'
    });

    /* あぜ道の上面ハイライト帯 */
    b.addPolygon({
      id: 'ta_outer_ridge',
      z: 0.18,
      points: roundedRectPolygon(x0 + 3.2, y0 + 3.0, w - 6.4, h - 6.0, 11, 36),
      fill: PAL.earthLight,
      fill2: PAL.earthMid,
      opacity: 0.82,
      stroke: null,
      strokeWidth: 0,
      material: 'wood',
      inflate: 0.34,
      maxRadius: 12,
      textureAngle: 0,
      inkRole: 'detail'
    });

    /* 3) 4 区画の水田（水面＋光反射＋規則正しく植わる稲苗） */
    var cellW = (w - border * 2 - crossW) * 0.5;
    var cellH = (h - border * 2 - crossW) * 0.5;
    var cells = [
      { id: 'tl', x: x0 + border, y: y0 + border },
      { id: 'tr', x: cx + crossW * 0.5, y: y0 + border },
      { id: 'bl', x: x0 + border, y: cy + crossW * 0.5 },
      { id: 'br', x: cx + crossW * 0.5, y: cy + crossW * 0.5 }
    ];

    for (var ci = 0; ci < cells.length; ci++) {
      var c = cells[ci];
      /* 水面ベース */
      b.addPolygon({
        id: 'ta_water_' + c.id,
        z: 0.28 + ci * 0.02,
        points: roundedRectPolygon(c.x, c.y, cellW, cellH, 6.5, 28),
        fill: PAL.waterMid,
        fill2: PAL.waterDeep,
        stroke: PAL.ink,
        strokeWidth: 1.75,
        material: 'cloth',
        inflate: 0.36,
        maxRadius: 11,
        textureAngle: 0.2,
        inkRole: 'main'
      });
      /* 空を映す明るい水面層 */
      b.addPolygon({
        id: 'ta_water_hi_' + c.id,
        z: 0.38 + ci * 0.02,
        points: roundedRectPolygon(c.x + 3.5, c.y + 3.5, cellW * 0.72, cellH * 0.56, 5, 22),
        fill: PAL.waterLight,
        fill2: PAL.waterMid,
        opacity: 0.68,
        stroke: null,
        strokeWidth: 0,
        material: 'cloth',
        inflate: 0.22,
        maxRadius: 8,
        textureAngle: -0.25,
        inkRole: 'detail'
      });

      /* 水面のきらめき波紋ライン */
      b.addPolyline({
        id: 'ta_ripple_' + c.id,
        z: 0.48 + ci * 0.015,
        points: [
          [c.x + cellW * 0.16, c.y + cellH * 0.80],
          [c.x + cellW * 0.45, c.y + cellH * 0.77],
          [c.x + cellW * 0.76, c.y + cellH * 0.81]
        ],
        taper: [0.4, 0.4],
        stroke: PAL.waterFoam,
        strokeWidth: 1.05,
        opacity: 0.78,
        material: 'cloth',
        carve: 0.30,
        inkRole: 'detail'
      });

      /* 各区画の稲苗（2列×2株の瑞々しい若苗） */
      var sproutCoords = [
        [c.x + cellW * 0.30, c.y + cellH * 0.44],
        [c.x + cellW * 0.70, c.y + cellH * 0.42],
        [c.x + cellW * 0.34, c.y + cellH * 0.74],
        [c.x + cellW * 0.72, c.y + cellH * 0.72]
      ];
      for (var mi = 0; mi < sproutCoords.length; mi++) {
        var mx = sproutCoords[mi][0];
        var my = sproutCoords[mi][1];
        b.addPolygon({
          id: 'ta_sprout_' + c.id + '_' + mi + 'a',
          z: 0.56 + ci * 0.03 + mi * 0.005,
          points: leafPolygon({
            x: mx,
            y: my,
            len: 13.5,
            width: 4.4,
            angleDeg: -116,
            bend: -1.1
          }),
          fill: mi % 2 === 0 ? PAL.leafFresh : PAL.leafMid,
          fill2: PAL.leafDeep,
          stroke: PAL.inkSoft,
          strokeWidth: 0.95,
          material: 'foliage',
          inflate: 0.28,
          maxRadius: 4,
          textureAngle: -2.0,
          inkRole: 'detail'
        });
        b.addPolygon({
          id: 'ta_sprout_' + c.id + '_' + mi + 'b',
          z: 0.57 + ci * 0.03 + mi * 0.005,
          points: leafPolygon({
            x: mx,
            y: my,
            len: 13.0,
            width: 4.2,
            angleDeg: -66,
            bend: 1.1
          }),
          fill: PAL.leafFresh,
          fill2: PAL.leafMid2,
          stroke: PAL.inkSoft,
          strokeWidth: 0.95,
          material: 'foliage',
          inflate: 0.28,
          maxRadius: 4,
          textureAngle: -1.1,
          inkRole: 'detail'
        });
      }
    }

    /* 4) 中央の十字あぜ道ハイライト＆土の質感ライン */
    b.addPolyline({
      id: 'ta_cross_h_line',
      z: 0.82,
      points: [
        [x0 + 8, cy],
        [cx, cy - 0.8],
        [x1 - 8, cy]
      ],
      taper: [0.65, 0.65],
      stroke: PAL.woodHi,
      strokeWidth: 1.6,
      opacity: 0.68,
      material: 'wood',
      carve: 0.30,
      inkRole: 'detail'
    });
    b.addPolyline({
      id: 'ta_cross_v_line',
      z: 0.84,
      points: [
        [cx, y0 + 8],
        [cx + 0.6, cy],
        [cx, y1 - 8]
      ],
      taper: [0.65, 0.65],
      stroke: PAL.woodHi,
      strokeWidth: 1.6,
      opacity: 0.68,
      material: 'wood',
      carve: 0.30,
      inkRole: 'detail'
    });

    /* あぜ角の小さな草アクセント */
    var grassSpots = [
      [x0 + 7, y0 + 8, -110],
      [x1 - 7, y0 + 8, -70],
      [cx, cy - 1, -90],
      [x0 + 8, y1 - 8, -125],
      [x1 - 8, y1 - 8, -55]
    ];
    for (var gi = 0; gi < grassSpots.length; gi++) {
      var gs = grassSpots[gi];
      b.addPolygon({
        id: 'ta_edge_grass_' + gi,
        z: 0.88 + gi * 0.015,
        points: leafPolygon({ x: gs[0], y: gs[1], len: 8.5, width: 4.0, angleDeg: gs[2], bend: 0.7 }),
        fill: PAL.leafMid,
        fill2: PAL.leafDeep,
        stroke: PAL.inkSoft,
        strokeWidth: 0.9,
        material: 'foliage',
        inflate: 0.25,
        maxRadius: 4,
        textureAngle: gs[2] * Math.PI / 180,
        inkRole: 'detail'
      });
    }
  }

  /* 共通リグ：正面に両手両足を広げ立つ人物（天の下部「大」に使用） */
  function frontStandingPersonRig(b, opts) {
    opts = opts || {};
    var cx = opts.cx !== undefined ? opts.cx : 100.0;
    var headTopY = opts.headTopY !== undefined ? opts.headTopY : 44.0;
    var footY = opts.footY !== undefined ? opts.footY : 174.0;
    var armSpan = opts.armSpan !== undefined ? opts.armSpan : 35.0;
    var legSpan = opts.legSpan !== undefined ? opts.legSpan : 26.0;
    var z0 = opts.zBase !== undefined ? opts.zBase : 0.14;
    var zSpan = opts.zSpan !== undefined ? opts.zSpan : 0.74;
    function zAt(f) { return round2(clamp(z0 + zSpan * f, 0, 1)); }

    var h = footY - headTopY;
    var sc = h / 130.0;
    var headR = 11.8 * sc;
    var headCy = headTopY + headR + 1.5 * sc;
    var shoulderY = headCy + headR + 6.5 * sc;
    var waistY = headTopY + h * 0.56;
    var hemY = headTopY + h * 0.66;

    /* 接地影（glow） */
    b.addPolygon({
      id: 'person_shadow',
      z: zAt(0.02),
      points: ellipsePolygon(cx, footY - 1.5, legSpan * 1.15, 5.2 * sc, 0, 26),
      fill: PAL.earthShadow,
      fill2: PAL.woodDark,
      opacity: 0.22,
      stroke: null,
      strokeWidth: 0,
      material: 'wood',
      inflate: 0.12,
      maxRadius: 9,
      textureAngle: 0,
      inkRole: 'glow'
    });

    /* 左右の脚（大の字にしっかり踏ん張る） */
    var leftLeg = ribbonFromSpine([
      [cx - 6.5 * sc, waistY + 4 * sc, 5.6 * sc],
      [cx - legSpan * 0.58, lerp(waistY, footY, 0.52), 4.7 * sc],
      [cx - legSpan, footY - 4.0 * sc, 3.8 * sc]
    ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
    b.addPolygon({
      id: 'person_leg_l',
      z: zAt(0.16),
      points: leftLeg.points,
      spine: leftLeg.spine,
      fill: PAL.cloth2,
      fill2: PAL.clothDark,
      stroke: PAL.ink,
      strokeWidth: 2.1 * sc,
      material: 'cloth',
      inflate: 0.52,
      maxRadius: 8,
      textureAngle: 1.9,
      inkRole: 'main'
    });

    var rightLeg = ribbonFromSpine([
      [cx + 6.5 * sc, waistY + 4 * sc, 5.6 * sc],
      [cx + legSpan * 0.58, lerp(waistY, footY, 0.52), 4.7 * sc],
      [cx + legSpan, footY - 4.0 * sc, 3.8 * sc]
    ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
    b.addPolygon({
      id: 'person_leg_r',
      z: zAt(0.18),
      points: rightLeg.points,
      spine: rightLeg.spine,
      fill: PAL.cloth2,
      fill2: PAL.clothDark,
      stroke: PAL.ink,
      strokeWidth: 2.1 * sc,
      material: 'cloth',
      inflate: 0.52,
      maxRadius: 8,
      textureAngle: 1.24,
      inkRole: 'main'
    });

    /* 両足（履物） */
    b.addPolygon({
      id: 'person_foot_l',
      z: zAt(0.22),
      points: ellipsePolygon(cx - legSpan - 3.0 * sc, footY - 2.6 * sc, 6.2 * sc, 3.3 * sc, -0.1, 18),
      fill: PAL.woodDark,
      fill2: PAL.hair2,
      stroke: PAL.ink,
      strokeWidth: 1.65 * sc,
      material: 'wood',
      inflate: 0.36,
      maxRadius: 5,
      textureAngle: 0,
      inkRole: 'detail'
    });
    b.addPolygon({
      id: 'person_foot_r',
      z: zAt(0.24),
      points: ellipsePolygon(cx + legSpan + 3.0 * sc, footY - 2.6 * sc, 6.2 * sc, 3.3 * sc, 0.1, 18),
      fill: PAL.woodDark,
      fill2: PAL.hair2,
      stroke: PAL.ink,
      strokeWidth: 1.65 * sc,
      material: 'wood',
      inflate: 0.36,
      maxRadius: 5,
      textureAngle: 0,
      inkRole: 'detail'
    });

    /* 左右に大きく広げた両腕と手 */
    var leftArm = ribbonFromSpine([
      [cx - 8.5 * sc, shoulderY + 3.0 * sc, 5.4 * sc],
      [cx - armSpan * 0.56, shoulderY + 5.5 * sc, 4.7 * sc],
      [cx - armSpan + 4.5 * sc, shoulderY + 9.5 * sc, 3.8 * sc]
    ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
    b.addPolygon({
      id: 'person_arm_l',
      z: zAt(0.32),
      points: leftArm.points,
      spine: leftArm.spine,
      fill: PAL.clothLight,
      fill2: PAL.cloth,
      stroke: PAL.ink,
      strokeWidth: 2.0 * sc,
      material: 'cloth',
      inflate: 0.52,
      maxRadius: 8,
      textureAngle: 2.9,
      inkRole: 'main'
    });
    b.addPolygon({
      id: 'person_hand_l',
      z: zAt(0.36),
      points: ellipsePolygon(cx - armSpan + 0.5 * sc, shoulderY + 10.6 * sc, 4.2 * sc, 3.5 * sc, -0.2, 18),
      fill: PAL.skin,
      fill2: PAL.skin2,
      stroke: PAL.ink,
      strokeWidth: 1.55 * sc,
      material: 'skin',
      inflate: 0.44,
      maxRadius: 5,
      textureAngle: 0,
      inkRole: 'main'
    });

    var rightArm = ribbonFromSpine([
      [cx + 8.5 * sc, shoulderY + 3.0 * sc, 5.4 * sc],
      [cx + armSpan * 0.56, shoulderY + 5.5 * sc, 4.7 * sc],
      [cx + armSpan - 4.5 * sc, shoulderY + 9.5 * sc, 3.8 * sc]
    ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
    b.addPolygon({
      id: 'person_arm_r',
      z: zAt(0.34),
      points: rightArm.points,
      spine: rightArm.spine,
      fill: PAL.clothLight,
      fill2: PAL.cloth,
      stroke: PAL.ink,
      strokeWidth: 2.0 * sc,
      material: 'cloth',
      inflate: 0.52,
      maxRadius: 8,
      textureAngle: 0.24,
      inkRole: 'main'
    });
    b.addPolygon({
      id: 'person_hand_r',
      z: zAt(0.38),
      points: ellipsePolygon(cx + armSpan - 0.5 * sc, shoulderY + 10.6 * sc, 4.2 * sc, 3.5 * sc, 0.2, 18),
      fill: PAL.skin,
      fill2: PAL.skin2,
      stroke: PAL.ink,
      strokeWidth: 1.55 * sc,
      material: 'skin',
      inflate: 0.44,
      maxRadius: 5,
      textureAngle: 0,
      inkRole: 'main'
    });

    /* 胴体（古代の貫頭衣・着物） */
    var torsoPts = sampleClosedSpline([
      [cx - 10.5 * sc, shoulderY - 1.0 * sc],
      [cx + 10.5 * sc, shoulderY - 1.0 * sc],
      [cx + 13.5 * sc, waistY],
      [cx + 15.0 * sc, hemY],
      [cx, hemY + 3.5 * sc],
      [cx - 15.0 * sc, hemY],
      [cx - 13.5 * sc, waistY]
    ], 5);
    b.addPolygon({
      id: 'person_torso',
      z: zAt(0.48),
      points: torsoPts,
      spine: [
        [cx, shoulderY + 2 * sc, 9.5 * sc],
        [cx, waistY, 11.5 * sc],
        [cx, hemY - 2 * sc, 12.0 * sc]
      ],
      fill: PAL.cloth,
      fill2: PAL.cloth2,
      stroke: PAL.ink,
      strokeWidth: 2.2 * sc,
      material: 'cloth',
      inflate: 0.64,
      maxRadius: 12,
      textureAngle: 1.57,
      inkRole: 'main'
    });

    /* 襟と帯 */
    b.addPolygon({
      id: 'person_collar',
      z: zAt(0.54),
      points: sampleClosedSpline([
        [cx - 5.5 * sc, shoulderY - 1.5 * sc],
        [cx + 5.5 * sc, shoulderY - 1.5 * sc],
        [cx + 6.5 * sc, shoulderY + 5.0 * sc],
        [cx, shoulderY + 11.5 * sc],
        [cx - 6.5 * sc, shoulderY + 5.0 * sc]
      ], 4),
      fill: PAL.clothTrim,
      fill2: PAL.clothTrim2,
      stroke: PAL.ink,
      strokeWidth: 1.35 * sc,
      material: 'cloth',
      inflate: 0.34,
      maxRadius: 6,
      textureAngle: 1.57,
      inkRole: 'detail'
    });
    b.addPolygon({
      id: 'person_sash',
      z: zAt(0.58),
      points: roundedRectPolygon(cx - 13.5 * sc, waistY - 2.8 * sc, 27.0 * sc, 5.6 * sc, 2.4 * sc, 22),
      fill: PAL.gold,
      fill2: PAL.gold2,
      stroke: PAL.ink,
      strokeWidth: 1.35 * sc,
      material: 'gold',
      inflate: 0.40,
      maxRadius: 6,
      textureAngle: 0,
      inkRole: 'detail'
    });

    /* 着物のひだライン */
    b.addPolyline({
      id: 'person_fold_l',
      z: zAt(0.62),
      points: [
        [cx - 6.2 * sc, waistY + 4.5 * sc],
        [cx - 7.8 * sc, hemY - 2.5 * sc]
      ],
      taper: [0.85, 0.3],
      stroke: PAL.clothDark,
      strokeWidth: 1.15 * sc,
      opacity: 0.72,
      material: 'cloth',
      carve: -0.34,
      inkRole: 'detail'
    });
    b.addPolyline({
      id: 'person_fold_r',
      z: zAt(0.63),
      points: [
        [cx + 6.2 * sc, waistY + 4.5 * sc],
        [cx + 7.8 * sc, hemY - 2.5 * sc]
      ],
      taper: [0.85, 0.3],
      stroke: PAL.clothDark,
      strokeWidth: 1.15 * sc,
      opacity: 0.72,
      material: 'cloth',
      carve: -0.34,
      inkRole: 'detail'
    });

    /* 首・頭・髪・穏やかな表情 */
    b.addPolygon({
      id: 'person_neck',
      z: zAt(0.68),
      points: roundedRectPolygon(cx - 3.6 * sc, headCy + headR * 0.65, 7.2 * sc, 7.0 * sc, 2.5 * sc, 18),
      fill: PAL.skin,
      fill2: PAL.skin2,
      stroke: PAL.ink,
      strokeWidth: 1.5 * sc,
      material: 'skin',
      inflate: 0.42,
      maxRadius: 5,
      textureAngle: 1.57,
      inkRole: 'detail'
    });
    b.addPolygon({
      id: 'person_head',
      z: zAt(0.74),
      points: ellipsePolygon(cx, headCy, headR * 0.96, headR, 0, 28),
      fill: PAL.skin,
      fill2: PAL.skin2,
      stroke: PAL.ink,
      strokeWidth: 2.0 * sc,
      material: 'skin',
      inflate: 0.68,
      maxRadius: 11,
      textureAngle: 1.57,
      inkRole: 'main'
    });
    b.addPolygon({
      id: 'person_hair',
      z: zAt(0.80),
      points: sampleClosedSpline([
        [cx - headR * 0.95, headCy - headR * 0.08],
        [cx - headR * 0.85, headCy - headR * 0.78],
        [cx, headCy - headR * 1.08],
        [cx + headR * 0.85, headCy - headR * 0.78],
        [cx + headR * 0.95, headCy - headR * 0.08],
        [cx + headR * 0.54, headCy - headR * 0.34],
        [cx, headCy - headR * 0.48],
        [cx - headR * 0.54, headCy - headR * 0.34]
      ], 4),
      fill: PAL.hair,
      fill2: PAL.hair2,
      stroke: PAL.ink,
      strokeWidth: 1.75 * sc,
      material: 'hair',
      inflate: 0.52,
      maxRadius: 9,
      textureAngle: 0,
      inkRole: 'detail'
    });
    b.addPolyline({
      id: 'person_eye_l',
      z: zAt(0.88),
      points: [
        [cx - headR * 0.44, headCy + headR * 0.02],
        [cx - headR * 0.24, headCy - headR * 0.03]
      ],
      taper: [0.85, 0.85],
      stroke: PAL.ink,
      strokeWidth: 1.25 * sc,
      opacity: 0.92,
      material: 'hair',
      carve: -0.35,
      inkRole: 'detail'
    });
    b.addPolyline({
      id: 'person_eye_r',
      z: zAt(0.89),
      points: [
        [cx + headR * 0.24, headCy - headR * 0.03],
        [cx + headR * 0.44, headCy + headR * 0.02]
      ],
      taper: [0.85, 0.85],
      stroke: PAL.ink,
      strokeWidth: 1.25 * sc,
      opacity: 0.92,
      material: 'hair',
      carve: -0.35,
      inkRole: 'detail'
    });
    b.addPolyline({
      id: 'person_smile',
      z: zAt(0.92),
      points: [
        [cx - headR * 0.22, headCy + headR * 0.40],
        [cx, headCy + headR * 0.48],
        [cx + headR * 0.22, headCy + headR * 0.40]
      ],
      taper: [0.65, 0.65],
      stroke: PAL.inkSoft,
      strokeWidth: 1.0 * sc,
      opacity: 0.82,
      material: 'skin',
      carve: -0.25,
      inkRole: 'detail'
    });
  }

  /* 共通リグ：上下さかさま・姿勢を変える人物（花の音符「化」の右半身「匕」用） */
  function invertedFigureRig(b, opts) {
    opts = opts || {};
    var cx = opts.cx !== undefined ? opts.cx : 130.0;
    var topY = opts.topY !== undefined ? opts.topY : 78.0;
    var botY = opts.botY !== undefined ? opts.botY : 176.0;
    var z0 = opts.zBase !== undefined ? opts.zBase : 0.42;
    var zSpan = opts.zSpan !== undefined ? opts.zSpan : 0.48;
    function zAt(f) { return round2(clamp(z0 + zSpan * f, 0, 1)); }

    var h = botY - topY;
    var sc = h / 98.0;
    var headR = 10.5 * sc;
    var headCx = cx + 8.0 * sc;
    var headCy = botY - headR - 4.0 * sc;
    var shoulderCx = cx + 2.0 * sc;
    var shoulderCy = headCy - headR - 6.0 * sc;
    var waistCx = cx - 4.0 * sc;
    var waistCy = topY + h * 0.44;

    /* 上へ伸びる脚（さかさまの足） */
    var legBack = ribbonFromSpine([
      [waistCx + 2.0 * sc, waistCy + 4.0 * sc, 4.4 * sc],
      [cx + 6.0 * sc, topY + h * 0.22, 3.8 * sc],
      [cx + 18.0 * sc, topY + 6.5 * sc, 3.1 * sc]
    ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
    b.addPolygon({
      id: 'inv_leg_back',
      z: zAt(0.10),
      points: legBack.points,
      spine: legBack.spine,
      fill: PAL.clothWarm2,
      fill2: PAL.woodDark,
      stroke: PAL.ink,
      strokeWidth: 1.75 * sc,
      material: 'cloth',
      inflate: 0.46,
      maxRadius: 7,
      textureAngle: -1.1,
      inkRole: 'main'
    });

    var legFront = ribbonFromSpine([
      [waistCx - 1.5 * sc, waistCy + 5.0 * sc, 4.8 * sc],
      [cx - 3.5 * sc, topY + h * 0.20, 4.0 * sc],
      [cx + 4.5 * sc, topY + 4.0 * sc, 3.2 * sc]
    ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
    b.addPolygon({
      id: 'inv_leg_front',
      z: zAt(0.18),
      points: legFront.points,
      spine: legFront.spine,
      fill: PAL.clothWarm,
      fill2: PAL.clothWarm2,
      stroke: PAL.ink,
      strokeWidth: 1.9 * sc,
      material: 'cloth',
      inflate: 0.50,
      maxRadius: 7,
      textureAngle: -1.45,
      inkRole: 'main'
    });

    /* 上向きの足先 */
    b.addPolygon({
      id: 'inv_shoe_1',
      z: zAt(0.24),
      points: ellipsePolygon(cx + 8.5 * sc, topY + 3.2 * sc, 5.2 * sc, 2.8 * sc, -0.25, 18),
      fill: PAL.woodDark,
      fill2: PAL.hair2,
      stroke: PAL.ink,
      strokeWidth: 1.45 * sc,
      material: 'wood',
      inflate: 0.34,
      maxRadius: 5,
      textureAngle: 0,
      inkRole: 'detail'
    });
    b.addPolygon({
      id: 'inv_shoe_2',
      z: zAt(0.26),
      points: ellipsePolygon(cx + 21.5 * sc, topY + 7.2 * sc, 4.8 * sc, 2.6 * sc, 0.2, 18),
      fill: PAL.woodDark,
      fill2: PAL.hair2,
      stroke: PAL.ink,
      strokeWidth: 1.4 * sc,
      material: 'wood',
      inflate: 0.34,
      maxRadius: 5,
      textureAngle: 0,
      inkRole: 'detail'
    });

    /* 逆さに反った胴体（暖色の着物で左の人物と美しく対比） */
    var bodyPts = sampleClosedSpline([
      [waistCx - 10.0 * sc, waistCy - 5.0 * sc],
      [waistCx + 9.0 * sc, waistCy - 2.0 * sc],
      [shoulderCx + 12.5 * sc, lerp(waistCy, shoulderCy, 0.58)],
      [shoulderCx + 8.0 * sc, shoulderCy + 4.0 * sc],
      [shoulderCx - 8.5 * sc, shoulderCy + 2.5 * sc],
      [waistCx - 12.0 * sc, lerp(waistCy, shoulderCy, 0.48)]
    ], 5);
    b.addPolygon({
      id: 'inv_robe',
      z: zAt(0.38),
      points: bodyPts,
      spine: [
        [waistCx, waistCy, 8.2 * sc],
        [shoulderCx, shoulderCy, 7.6 * sc]
      ],
      fill: PAL.clothWarm,
      fill2: PAL.clothWarm2,
      stroke: PAL.ink,
      strokeWidth: 2.0 * sc,
      material: 'cloth',
      inflate: 0.60,
      maxRadius: 11,
      textureAngle: 1.35,
      inkRole: 'main'
    });

    /* 金帯 */
    var sash = ribbonFromSpine([
      [waistCx - 10.5 * sc, waistCy + 3.5 * sc, 2.4 * sc],
      [waistCx + 0.5 * sc, waistCy + 5.0 * sc, 2.6 * sc],
      [waistCx + 10.0 * sc, waistCy + 2.5 * sc, 2.4 * sc]
    ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
    b.addPolygon({
      id: 'inv_sash',
      z: zAt(0.46),
      points: sash.points,
      fill: PAL.gold,
      fill2: PAL.gold2,
      stroke: PAL.ink,
      strokeWidth: 1.3 * sc,
      material: 'gold',
      inflate: 0.36,
      maxRadius: 5,
      textureAngle: 0,
      inkRole: 'detail'
    });

    /* 下へ伸ばし姿勢を支える腕と手 */
    var arm = ribbonFromSpine([
      [shoulderCx - 6.0 * sc, shoulderCy - 2.0 * sc, 4.4 * sc],
      [cx - 12.0 * sc, lerp(shoulderCy, botY, 0.48), 3.9 * sc],
      [cx - 15.5 * sc, botY - 8.5 * sc, 3.2 * sc]
    ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
    b.addPolygon({
      id: 'inv_arm',
      z: zAt(0.56),
      points: arm.points,
      spine: arm.spine,
      fill: PAL.clothTrim,
      fill2: PAL.clothTrim2,
      stroke: PAL.ink,
      strokeWidth: 1.8 * sc,
      material: 'cloth',
      inflate: 0.48,
      maxRadius: 7,
      textureAngle: 1.9,
      inkRole: 'main'
    });
    b.addPolygon({
      id: 'inv_hand',
      z: zAt(0.62),
      points: ellipsePolygon(cx - 17.0 * sc, botY - 5.2 * sc, 3.8 * sc, 3.0 * sc, -0.3, 18),
      fill: PAL.skin,
      fill2: PAL.skin2,
      stroke: PAL.ink,
      strokeWidth: 1.45 * sc,
      material: 'skin',
      inflate: 0.40,
      maxRadius: 5,
      textureAngle: 0,
      inkRole: 'main'
    });

    /* 下側にある頭と髪（さかさま表現） */
    b.addPolygon({
      id: 'inv_head',
      z: zAt(0.72),
      points: ellipsePolygon(headCx, headCy, headR * 0.96, headR, 0.15, 24),
      fill: PAL.skin,
      fill2: PAL.skin2,
      stroke: PAL.ink,
      strokeWidth: 1.9 * sc,
      material: 'skin',
      inflate: 0.62,
      maxRadius: 10,
      textureAngle: 1.57,
      inkRole: 'main'
    });
    b.addPolygon({
      id: 'inv_hair',
      z: zAt(0.80),
      points: sampleClosedSpline([
        [headCx - headR * 0.65, headCy + headR * 0.30],
        [headCx + headR * 0.15, headCy + headR * 1.05],
        [headCx + headR * 0.98, headCy + headR * 0.56],
        [headCx + headR * 0.95, headCy - headR * 0.34],
        [headCx + headR * 0.30, headCy - headR * 0.25],
        [headCx + headR * 0.24, headCy + headR * 0.38]
      ], 4),
      fill: PAL.hair,
      fill2: PAL.hair2,
      stroke: PAL.ink,
      strokeWidth: 1.65 * sc,
      material: 'hair',
      inflate: 0.48,
      maxRadius: 8,
      textureAngle: 0.6,
      inkRole: 'detail'
    });
    b.addPolyline({
      id: 'inv_eye',
      z: zAt(0.88),
      points: [
        [headCx - headR * 0.48, headCy + headR * 0.02],
        [headCx - headR * 0.20, headCy - headR * 0.06]
      ],
      taper: [0.85, 0.85],
      stroke: PAL.ink,
      strokeWidth: 1.15 * sc,
      opacity: 0.90,
      material: 'hair',
      carve: -0.35,
      inkRole: 'detail'
    });
  }

  /* ==========================================================================
   * 自然 20 字の登録
   * ========================================================================== */

  /* --------------------------------------------------------------------------
   * 1. 山（象形・甲骨文原典）
   * 公式解説: 三つの高い峰がならぶ山の形
   * Stage 1 BBox: [24.4..175.6, 38.4..161.6] (151.2x123.1)
   * -------------------------------------------------------------------------- */
  P.registerChar('山', {
    meta: {
      grade: 1,
      group: 'nature',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '三つの高い峰がならぶ山の形'
    },
    build: function (opts) {
      var seed = (opts && opts.seed) || 101;
      var b = createBuilder('yama_');

      /* 1) 山麓と遠霞の淡いグロー */
      b.addPolygon({
        id: 'mist_glow',
        z: 0.03,
        points: organicBlob({
          cx: 100, cy: 146, rx: 78, ry: 22, points: 32, seed: seed + 1,
          harmonics: [{ freq: 3, amp: 0.06, phase: 0.5 }]
        }),
        fill: PAL.skyLight,
        fill2: PAL.mountainLight,
        opacity: 0.22,
        stroke: null,
        strokeWidth: 0,
        material: 'cloth',
        inflate: 0.14,
        maxRadius: 20,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 2) 左峰（奥行きある岩山） */
      var leftPeak = sampleClosedSpline([
        [25.5, 158.0],
        [32.0, 120.0],
        [42.0, 86.0],
        [52.0, 68.0],
        [63.5, 86.0],
        [78.0, 122.0],
        [86.0, 158.0]
      ], 4);
      b.addPolygon({
        id: 'peak_left',
        z: 0.16,
        points: leftPeak,
        fill: PAL.mountainMid,
        fill2: PAL.mountainDark,
        stroke: PAL.ink,
        strokeWidth: 2.35,
        material: 'wood',
        inflate: 0.58,
        maxRadius: 16,
        textureAngle: 1.25,
        inkRole: 'main'
      });
      /* 左峰の陽向面ハイライト */
      b.addPolygon({
        id: 'peak_left_lit',
        z: 0.22,
        points: sampleClosedSpline([
          [30.5, 152.0],
          [37.0, 118.0],
          [45.5, 88.0],
          [51.5, 73.0],
          [54.0, 108.0],
          [52.5, 152.0]
        ], 4),
        fill: PAL.mountainLight,
        fill2: PAL.leafMid,
        opacity: 0.68,
        stroke: null,
        strokeWidth: 0,
        material: 'foliage',
        inflate: 0.30,
        maxRadius: 10,
        textureAngle: 1.15,
        inkRole: 'detail'
      });

      /* 3) 右峰 */
      var rightPeak = sampleClosedSpline([
        [114.0, 158.0],
        [124.0, 120.0],
        [137.0, 84.0],
        [149.0, 66.0],
        [160.0, 88.0],
        [168.5, 122.0],
        [174.5, 158.0]
      ], 4);
      b.addPolygon({
        id: 'peak_right',
        z: 0.26,
        points: rightPeak,
        fill: PAL.mountainMid,
        fill2: PAL.mountainDark,
        stroke: PAL.ink,
        strokeWidth: 2.35,
        material: 'wood',
        inflate: 0.58,
        maxRadius: 16,
        textureAngle: 1.9,
        inkRole: 'main'
      });
      /* 右峰の陽向面ハイライト */
      b.addPolygon({
        id: 'peak_right_lit',
        z: 0.32,
        points: sampleClosedSpline([
          [120.0, 152.0],
          [130.5, 116.0],
          [140.5, 86.0],
          [148.0, 71.0],
          [148.5, 112.0],
          [146.0, 152.0]
        ], 4),
        fill: PAL.mountainLight,
        fill2: PAL.leafMid,
        opacity: 0.64,
        stroke: null,
        strokeWidth: 0,
        material: 'foliage',
        inflate: 0.28,
        maxRadius: 10,
        textureAngle: 1.25,
        inkRole: 'detail'
      });

      /* 4) 中央主峰（最も高く堂々とそびえる） */
      var centerPeak = sampleClosedSpline([
        [56.0, 158.0],
        [72.0, 116.0],
        [88.0, 72.0],
        [103.0, 39.5],
        [118.0, 74.0],
        [132.0, 116.0],
        [146.0, 158.0]
      ], 4);
      b.addPolygon({
        id: 'peak_center',
        z: 0.42,
        points: centerPeak,
        fill: PAL.mountainMid,
        fill2: PAL.mountainDark,
        stroke: PAL.ink,
        strokeWidth: 2.5,
        material: 'wood',
        inflate: 0.68,
        maxRadius: 20,
        textureAngle: 1.55,
        inkRole: 'main'
      });
      /* 中央峰の陽向斜面 */
      b.addPolygon({
        id: 'peak_center_lit',
        z: 0.48,
        points: sampleClosedSpline([
          [63.5, 151.0],
          [76.5, 114.0],
          [90.5, 74.0],
          [102.0, 44.5],
          [103.5, 96.0],
          [99.5, 151.0]
        ], 4),
        fill: PAL.leafMid,
        fill2: PAL.mountainLight,
        opacity: 0.72,
        stroke: null,
        strokeWidth: 0,
        material: 'foliage',
        inflate: 0.36,
        maxRadius: 13,
        textureAngle: 1.25,
        inkRole: 'detail'
      });
      /* 中央峰の右側岩陰 */
      b.addPolygon({
        id: 'peak_center_shade',
        z: 0.52,
        points: sampleClosedSpline([
          [104.5, 50.0],
          [116.5, 78.0],
          [129.0, 116.0],
          [139.0, 151.0],
          [105.0, 151.0]
        ], 4),
        fill: PAL.mountainDark,
        fill2: PAL.stoneDark,
        opacity: 0.52,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.28,
        maxRadius: 12,
        textureAngle: 1.85,
        inkRole: 'detail'
      });
      /* 山頂の淡い雪・岩光 */
      b.addPolygon({
        id: 'peak_center_cap',
        z: 0.58,
        points: sampleClosedSpline([
          [96.0, 56.5],
          [103.0, 42.0],
          [110.5, 57.0],
          [105.5, 62.5],
          [101.0, 58.0],
          [97.5, 62.0]
        ], 4),
        fill: PAL.paper,
        fill2: PAL.stoneLight,
        opacity: 0.84,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.24,
        maxRadius: 6,
        textureAngle: 1.57,
        inkRole: 'detail'
      });

      /* 5) 裾野をつなぐ大地ベース */
      var foothills = sampleClosedSpline([
        [25.0, 154.0],
        [62.0, 145.0],
        [100.0, 143.0],
        [138.0, 145.0],
        [175.0, 154.0],
        [174.0, 160.8],
        [100.0, 161.2],
        [26.0, 160.8]
      ], 4);
      b.addPolygon({
        id: 'foothills_base',
        z: 0.66,
        points: foothills,
        fill: PAL.earthMid,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'wood',
        inflate: 0.48,
        maxRadius: 11,
        textureAngle: 0,
        inkRole: 'main'
      });
      /* 裾野の緑の草帯 */
      b.addPolygon({
        id: 'foothills_grass',
        z: 0.72,
        points: sampleClosedSpline([
          [32.0, 153.5],
          [72.0, 146.5],
          [100.0, 145.5],
          [128.0, 146.5],
          [168.0, 153.5],
          [162.0, 157.5],
          [100.0, 156.0],
          [38.0, 157.5]
        ], 4),
        fill: PAL.leafDeep,
        fill2: PAL.leafMid2,
        opacity: 0.76,
        stroke: null,
        strokeWidth: 0,
        material: 'foliage',
        inflate: 0.24,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 6) 稜線・岩ひだの墨ポリライン */
      var ridges = [
        [[103.0, 44.0], [104.5, 92.0], [101.0, 142.0]],
        [[52.0, 72.0], [54.5, 108.0], [52.0, 145.0]],
        [[149.0, 70.0], [148.0, 108.0], [145.5, 145.0]],
        [[82.0, 102.0], [92.0, 118.0], [98.0, 134.0]],
        [[118.0, 96.0], [112.0, 116.0], [110.0, 138.0]]
      ];
      for (var ri = 0; ri < ridges.length; ri++) {
        b.addPolyline({
          id: 'ridge_' + ri,
          z: 0.80 + ri * 0.025,
          points: sampleOpenSpline(ridges[ri], 4),
          taper: [0.85, 0.25],
          stroke: ri < 3 ? PAL.inkSoft : PAL.mountainDark,
          strokeWidth: ri === 0 ? 1.55 : 1.15,
          opacity: 0.76,
          material: 'wood',
          carve: -0.38,
          inkRole: 'detail'
        });
      }

      /* 7) 山腹を横切る淡い霞ライン */
      b.addPolyline({
        id: 'cloud_wisp',
        z: 0.94,
        points: sampleOpenSpline([[56.0, 126.0], [88.0, 122.0], [122.0, 125.0], [148.0, 121.0]], 4),
        taper: [0.35, 0.35],
        stroke: PAL.paper,
        strokeWidth: 1.65,
        opacity: 0.72,
        material: 'cloth',
        carve: 0.30,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* --------------------------------------------------------------------------
   * 2. 雨（象形・小篆原典）
   * 公式解説: 空から雨のしずくが落ちてくる様子をえがいた字
   * Stage 1 BBox: [51.4..148.6, 26.6..173.4] (97.1x146.8)
   * -------------------------------------------------------------------------- */
  P.registerChar('雨', {
    meta: {
      grade: 1,
      group: 'nature',
      kind: 'pictograph',
      stage1Label: '小篆',
      officialMemo: '空から雨のしずくが落ちてくる様子をえがいた字'
    },
    build: function (opts) {
      var seed = (opts && opts.seed) || 102;
      var b = createBuilder('ame_');

      /* 1) 雨空の淡い空気層（glow） */
      b.addPolygon({
        id: 'sky_mist',
        z: 0.03,
        points: organicBlob({
          cx: 100, cy: 96, rx: 56, ry: 76, points: 32, seed: seed + 1,
          harmonics: [{ freq: 3, amp: 0.05, phase: 0.6 }]
        }),
        fill: PAL.skyLight,
        fill2: PAL.waterLight,
        opacity: 0.18,
        stroke: null,
        strokeWidth: 0,
        material: 'cloth',
        inflate: 0.14,
        maxRadius: 22,
        textureAngle: 1.57,
        inkRole: 'glow'
      });

      /* 2) 最上部の天の横帯（小篆「雨」の天の一画に対応） */
      var skyBar = ribbonFromSpine([
        [56.0, 32.0, 4.4],
        [100.0, 30.8, 4.8],
        [144.0, 32.0, 4.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'heaven_bar',
        z: 0.14,
        points: skyBar.points,
        spine: skyBar.spine,
        fill: PAL.skyMid,
        fill2: PAL.skyDeep,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'cloth',
        inflate: 0.50,
        maxRadius: 9,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 3) 厚い雨雲の層（アーチ状に空を覆う多層雲） */
      var cloudBack = sampleClosedSpline([
        [52.5, 62.0],
        [56.0, 46.0],
        [72.0, 39.0],
        [100.0, 36.5],
        [128.0, 39.0],
        [144.0, 46.0],
        [147.5, 62.0],
        [136.0, 72.0],
        [100.0, 70.0],
        [64.0, 72.0]
      ], 4);
      b.addPolygon({
        id: 'cloud_base',
        z: 0.22,
        points: cloudBack,
        fill: PAL.skyDeep,
        fill2: PAL.stoneDark,
        stroke: PAL.ink,
        strokeWidth: 2.35,
        material: 'cloth',
        inflate: 0.62,
        maxRadius: 16,
        textureAngle: 0,
        inkRole: 'main'
      });

      var puffs = [
        { cx: 74.0, cy: 52.0, rx: 19.0, ry: 12.5, fill: PAL.skyLight, fill2: PAL.skyMid },
        { cx: 126.0, cy: 52.0, rx: 19.0, ry: 12.5, fill: PAL.skyLight, fill2: PAL.skyMid },
        { cx: 100.0, cy: 49.0, rx: 24.0, ry: 14.0, fill: PAL.waterFoam, fill2: PAL.skyLight }
      ];
      for (var pi = 0; pi < puffs.length; pi++) {
        var pf = puffs[pi];
        b.addPolygon({
          id: 'cloud_puff_' + pi,
          z: 0.28 + pi * 0.04,
          points: organicBlob({
            cx: pf.cx, cy: pf.cy, rx: pf.rx, ry: pf.ry, points: 26, seed: seed + 10 + pi * 5,
            harmonics: [{ freq: 4, amp: 0.07, phase: 0.3 + pi }]
          }),
          fill: pf.fill,
          fill2: pf.fill2,
          opacity: 0.92,
          stroke: PAL.inkSoft,
          strokeWidth: 1.35,
          material: 'cloth',
          inflate: 0.48,
          maxRadius: 11,
          textureAngle: 0,
          inkRole: 'detail'
        });
      }

      /* 4) 左右端と中央に降り注ぐ雨の幕・雨柱（小篆「冂＋｜」骨格と完全一致） */
      var curtains = [
        { id: 'curtain_l', pts: [[56.0, 66.0, 3.0], [54.5, 118.0, 2.6], [54.0, 169.0, 1.8]], role: 'main' },
        { id: 'curtain_r', pts: [[144.0, 66.0, 3.0], [145.5, 118.0, 2.6], [146.0, 169.0, 1.8]], role: 'main' },
        { id: 'curtain_c', pts: [[100.0, 64.0, 3.2], [100.0, 118.0, 2.8], [100.0, 170.5, 2.0]], role: 'main' }
      ];
      for (var ci = 0; ci < curtains.length; ci++) {
        var ct = curtains[ci];
        var rib = ribbonFromSpine(ct.pts, { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.2 });
        b.addPolygon({
          id: ct.id,
          z: 0.44 + ci * 0.03,
          points: rib.points,
          spine: rib.spine,
          fill: PAL.waterMid,
          fill2: PAL.skyDeep,
          opacity: 0.88,
          stroke: PAL.ink,
          strokeWidth: 1.75,
          material: 'cloth',
          inflate: 0.42,
          maxRadius: 7,
          textureAngle: 1.57,
          inkRole: ct.role
        });
      }

      /* 5) 左右 2 列 × 上下 2 段の大粒の雨しずく（計 4 主滴＋小さな追従滴 2） */
      var drops = [
        { cx: 77.0, cy: 96.0, rx: 6.4, ry: 12.2, rot: -4, main: true },
        { cx: 123.0, cy: 96.0, rx: 6.4, ry: 12.2, rot: 4, main: true },
        { cx: 77.0, cy: 146.0, rx: 6.8, ry: 13.0, rot: -3, main: true },
        { cx: 123.0, cy: 146.0, rx: 6.8, ry: 13.0, rot: 3, main: true },
        { cx: 66.5, cy: 120.0, rx: 3.4, ry: 6.8, rot: -2, main: false },
        { cx: 133.5, cy: 120.0, rx: 3.4, ry: 6.8, rot: 2, main: false }
      ];
      for (var di = 0; di < drops.length; di++) {
        var dp = drops[di];
        b.addPolygon({
          id: 'drop_' + di,
          z: 0.58 + di * 0.03,
          points: teardropPolygon({ cx: dp.cx, cy: dp.cy, rx: dp.rx, ry: dp.ry, rotDeg: dp.rot, points: 22 }),
          fill: dp.main ? PAL.waterLight : PAL.waterMid,
          fill2: PAL.waterDeep,
          stroke: PAL.ink,
          strokeWidth: dp.main ? 1.85 : 1.35,
          material: 'cloth',
          inflate: 0.56,
          maxRadius: 8,
          textureAngle: 1.57,
          inkRole: dp.main ? 'main' : 'detail'
        });

        /* しずく内の白い艶ハイライト */
        if (dp.main) {
          b.addPolyline({
            id: 'drop_glint_' + di,
            z: 0.80 + di * 0.02,
            points: [
              [dp.cx - dp.rx * 0.34, dp.cy - dp.ry * 0.22],
              [dp.cx - dp.rx * 0.42, dp.cy + dp.ry * 0.28]
            ],
            taper: [0.65, 0.35],
            stroke: PAL.waterFoam,
            strokeWidth: 1.35,
            opacity: 0.90,
            material: 'cloth',
            carve: 0.35,
            inkRole: 'detail'
          });
        }
      }

      /* 6) 雲の縁ハイライトと細い雨筋 */
      b.addPolyline({
        id: 'cloud_top_gloss',
        z: 0.90,
        points: sampleOpenSpline([[66.0, 44.5], [100.0, 39.5], [134.0, 44.5]], 4),
        taper: [0.35, 0.35],
        stroke: PAL.white,
        strokeWidth: 1.55,
        opacity: 0.82,
        material: 'cloth',
        carve: 0.34,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'rain_streak_c',
        z: 0.93,
        points: [[99.0, 74.0], [99.0, 158.0]],
        taper: [0.8, 0.25],
        stroke: PAL.waterFoam,
        strokeWidth: 1.0,
        opacity: 0.72,
        material: 'cloth',
        carve: 0.25,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* --------------------------------------------------------------------------
   * 3. 火（象形・甲骨文原典・先行移植済を維持）
   * 公式解説: もえあがる炎と、ちる火の粉の形から生まれた字
   * -------------------------------------------------------------------------- */
  P.registerChar('火', {
    meta: {
      grade: 1,
      group: 'nature',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: 'もえあがる炎と、ちる火の粉の形から生まれた字'
    },
    build: function (opts) {
      var b = createBuilder('hi_');
      rigs.flameRig(b, { seed: (opts && opts.seed) || 202 });
      return b.shapes;
    }
  });

  /* --------------------------------------------------------------------------
   * 4. 花（形声 composite・phonoParts 必須）
   * 公式解説: 草（艹）の意味と、音を表す「カ（化）」を合わせた字
   * Stage 1 部品 BBox:
   *   semantic(艸): [70.2..129.8, 23.1..82.0] center (100.0, 52.55)
   *   phonetic(化): [32.6..160.3, 76.2..177.7] center (96.45, 126.95)
   * -------------------------------------------------------------------------- */
  P.registerChar('花', {
    meta: {
      grade: 1,
      group: 'nature',
      kind: 'phono-semantic',
      stage1Label: '小篆',
      officialMemo: '草（艹）の意味と、音を表す「カ（化）」を合わせた字'
    },
    phonoParts: function (opts) {
      var seed = (opts && opts.seed) || 104;

      /* 意符：艸（つぼみ・小花を咲かせた二株の若草） */
      var semB = createBuilder('hana_sem_');
      grassPairRig(semB, {
        leftCx: 84.0,
        rightCx: 116.0,
        topY: 23.5,
        baseY: 81.5,
        span: 13.0,
        withFlowers: true,
        seed: seed + 1
      });

      /* 音符：化（左に立つ人＋右に上下さかさまに姿を変える人） */
      var phoB = createBuilder('hana_pho_');
      /* 変身を示す柔らかな光の輪（glow） */
      phoB.addPolygon({
        id: 'change_aura',
        z: 0.04,
        points: ellipsePolygon(96.0, 128.0, 62.0, 44.0, 0, 30),
        fill: PAL.goldHi,
        fill2: PAL.petalHi,
        opacity: 0.16,
        stroke: null,
        strokeWidth: 0,
        material: 'gold',
        inflate: 0.12,
        maxRadius: 18,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 左の立つ人（rig-core の humanSideRig を左領域 [35..92, 79..176] へ配置） */
      var leftPersonB = createBuilder('lp_');
      rigs.humanSideRig(leftPersonB, {
        cx: 102,
        topY: 24,
        footY: 178,
        slim: 1.0,
        resting: false,
        zBase: 0.08,
        zSpan: 0.84
      });
      var leftPersonScene = fitSceneToRect(
        { width: 200, height: 200, shapes: leftPersonB.shapes, inkBBox: computeSceneInkBBox(leftPersonB.shapes) },
        [35.0, 79.0, 91.0, 175.5],
        { idPrefix: 'hana_pho_l_', zRange: [0.10, 0.44] }
      );
      phoB.addShapes(leftPersonScene.shapes);

      /* 右のさかさま・姿を変える人（[96..158, 77..176]） */
      invertedFigureRig(phoB, {
        cx: 127.0,
        topY: 77.5,
        botY: 176.0,
        zBase: 0.48,
        zSpan: 0.42
      });

      /* 姿の変化を示す金色の弧ライン（二人の間をくるりと結ぶ） */
      phoB.addPolyline({
        id: 'change_arc_top',
        z: 0.92,
        points: sampleOpenSpline([[84.0, 96.0], [96.5, 90.0], [108.0, 97.0]], 4),
        taper: [0.45, 0.85],
        stroke: PAL.gold2,
        strokeWidth: 1.35,
        opacity: 0.78,
        material: 'gold',
        carve: 0.35,
        inkRole: 'detail'
      });
      phoB.addPolyline({
        id: 'change_arc_bot',
        z: 0.94,
        points: sampleOpenSpline([[107.0, 158.0], [95.0, 164.0], [83.0, 157.0]], 4),
        taper: [0.45, 0.85],
        stroke: PAL.gold2,
        strokeWidth: 1.35,
        opacity: 0.78,
        material: 'gold',
        carve: 0.35,
        inkRole: 'detail'
      });

      return [
        { role: 'semantic', part: '艸', scene: semB.shapes },
        { role: 'phonetic', part: '化', scene: phoB.shapes }
      ];
    }
  });

  /* --------------------------------------------------------------------------
   * 5. 空（形声 composite・phonoParts 必須）
   * 公式解説: 岩穴（穴）の意味と、音を表す「クウ（工）」を合わせた字
   * Stage 1 部品 BBox:
   *   semantic(穴): [45.5..153.1, 19.0..115.4] center (99.3, 67.2)
   *   phonetic(工): [50.3..155.2, 118.5..174.6] center (102.75, 146.55)
   * -------------------------------------------------------------------------- */
  P.registerChar('空', {
    meta: {
      grade: 1,
      group: 'nature',
      kind: 'phono-semantic',
      stage1Label: '小篆',
      officialMemo: '岩穴（穴）の意味と、音を表す「クウ（工）」を合わせた字'
    },
    phonoParts: function (opts) {
      var seed = (opts && opts.seed) || 105;

      /* 意符：穴（奥に澄んだ空間が広がる岩窟アーチ） */
      var semB = createBuilder('sora_sem_');
      /* 岩穴の奥に抜ける澄んだ空の光（開口部内側） */
      semB.addPolygon({
        id: 'cave_sky_opening',
        z: 0.08,
        points: sampleClosedSpline([
          [71.0, 111.0],
          [72.0, 74.0],
          [84.0, 56.0],
          [100.0, 51.0],
          [116.0, 56.0],
          [128.0, 74.0],
          [129.0, 111.0],
          [100.0, 108.0]
        ], 4),
        fill: PAL.skyLight,
        fill2: PAL.skyMid,
        opacity: 0.72,
        stroke: null,
        strokeWidth: 0,
        material: 'cloth',
        inflate: 0.24,
        maxRadius: 14,
        textureAngle: 1.57,
        inkRole: 'detail'
      });
      /* 穴の奥の淡い雲帯 */
      semB.addPolygon({
        id: 'cave_sky_cloud',
        z: 0.14,
        points: organicBlob({
          cx: 100.0, cy: 76.0, rx: 18.0, ry: 7.5, points: 22, seed: seed + 2,
          harmonics: [{ freq: 3, amp: 0.08, phase: 0.5 }]
        }),
        fill: PAL.paper,
        fill2: PAL.skyLight,
        opacity: 0.78,
        stroke: null,
        strokeWidth: 0,
        material: 'cloth',
        inflate: 0.18,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 頂点の岩こぶ（小篆「穴」の頂点突起に対応） */
      semB.addPolygon({
        id: 'cave_crown_rock',
        z: 0.22,
        points: sampleClosedSpline([
          [92.0, 38.0],
          [94.5, 22.0],
          [100.0, 19.5],
          [105.5, 22.0],
          [108.0, 38.0]
        ], 4),
        fill: PAL.stoneMid,
        fill2: PAL.stoneDark,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'wood',
        inflate: 0.52,
        maxRadius: 8,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 左から天井を経て右へアーチ状に覆いかぶさる岩窟本体（コの字アーチ） */
      var archOuter = sampleOpenSpline([
        [47.0, 114.0],
        [46.5, 76.0],
        [54.0, 46.0],
        [74.0, 34.0],
        [100.0, 30.5],
        [126.0, 34.0],
        [146.0, 46.0],
        [152.5, 76.0],
        [152.0, 114.0]
      ], 4);
      var archInner = sampleOpenSpline([
        [130.0, 114.0],
        [128.0, 82.0],
        [121.0, 62.0],
        [100.0, 54.0],
        [79.0, 62.0],
        [72.0, 82.0],
        [70.0, 114.0]
      ], 4);
      semB.addPolygon({
        id: 'cave_arch',
        z: 0.34,
        points: archOuter.concat(archInner),
        fill: PAL.stoneMid,
        fill2: PAL.stoneDark,
        stroke: PAL.ink,
        strokeWidth: 2.4,
        material: 'wood',
        inflate: 0.64,
        maxRadius: 16,
        textureAngle: 0.25,
        inkRole: 'main'
      });

      /* 岩窟の明るい上面岩肌（左・天井・右） */
      semB.addPolygon({
        id: 'cave_lit_top',
        z: 0.44,
        points: sampleClosedSpline([
          [56.0, 52.0],
          [74.0, 37.5],
          [100.0, 34.0],
          [126.0, 37.5],
          [141.0, 50.0],
          [124.0, 47.0],
          [100.0, 44.5],
          [74.0, 48.0]
        ], 4),
        fill: PAL.stoneLight,
        fill2: PAL.stoneMid,
        opacity: 0.80,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.32,
        maxRadius: 9,
        textureAngle: 0,
        inkRole: 'detail'
      });
      /* 岩穴の上の苔アクセント */
      semB.addPolygon({
        id: 'cave_moss_l',
        z: 0.52,
        points: organicBlob({ cx: 70.0, cy: 38.0, rx: 11.0, ry: 4.8, rotDeg: -18, points: 20, seed: seed + 5 }),
        fill: PAL.leafDeep,
        fill2: PAL.leafMid2,
        opacity: 0.84,
        stroke: PAL.inkSoft,
        strokeWidth: 1.0,
        material: 'foliage',
        inflate: 0.30,
        maxRadius: 5,
        textureAngle: -0.3,
        inkRole: 'detail'
      });
      semB.addPolygon({
        id: 'cave_moss_r',
        z: 0.54,
        points: organicBlob({ cx: 130.0, cy: 39.0, rx: 10.5, ry: 4.6, rotDeg: 18, points: 20, seed: seed + 6 }),
        fill: PAL.leafDeep,
        fill2: PAL.leafMid2,
        opacity: 0.84,
        stroke: PAL.inkSoft,
        strokeWidth: 1.0,
        material: 'foliage',
        inflate: 0.30,
        maxRadius: 5,
        textureAngle: 0.3,
        inkRole: 'detail'
      });

      /* 岩窟の層理・亀裂ライン */
      var rockCracks = [
        [[53.0, 68.0], [64.0, 72.0], [69.0, 79.0]],
        [[52.0, 94.0], [62.0, 92.0], [68.0, 98.0]],
        [[146.0, 68.0], [136.0, 73.0], [131.0, 80.0]],
        [[146.0, 95.0], [136.0, 93.0], [132.0, 99.0]]
      ];
      for (var rci = 0; rci < rockCracks.length; rci++) {
        semB.addPolyline({
          id: 'cave_crack_' + rci,
          z: 0.66 + rci * 0.03,
          points: rockCracks[rci],
          taper: [0.85, 0.25],
          stroke: PAL.stoneDark,
          strokeWidth: 1.15,
          opacity: 0.78,
          material: 'wood',
          carve: -0.40,
          inkRole: 'detail'
        });
      }
      /* 岩穴内縁の奥行き影アーチ */
      semB.addPolyline({
        id: 'cave_inner_rim',
        z: 0.82,
        points: sampleOpenSpline([[72.0, 108.0], [74.0, 74.0], [100.0, 56.5], [126.0, 74.0], [128.0, 108.0]], 4),
        taper: [0.55, 0.55],
        stroke: PAL.ink,
        strokeWidth: 1.5,
        opacity: 0.72,
        material: 'wood',
        carve: -0.42,
        inkRole: 'detail'
      });

      /* 音符：工（上下の水平バーと中央の縦柱からなる古代の工具・突き鑿） */
      var phoB = createBuilder('sora_pho_');
      /* 工具の接地影（glow） */
      phoB.addPolygon({
        id: 'tool_shadow',
        z: 0.04,
        points: ellipsePolygon(102.5, 173.5, 52.0, 5.0, 0, 24),
        fill: PAL.earthShadow,
        fill2: PAL.woodDark,
        opacity: 0.22,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.12,
        maxRadius: 9,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 中央の縦柱（くびれのある丈夫な木軸） */
      var shaftPts = sampleClosedSpline([
        [93.0, 129.0],
        [111.5, 129.0],
        [108.5, 146.5],
        [112.0, 162.5],
        [92.5, 162.5],
        [96.0, 146.5]
      ], 4);
      phoB.addPolygon({
        id: 'tool_shaft',
        z: 0.24,
        points: shaftPts,
        spine: [[102.2, 130.0, 7.5], [102.2, 146.5, 6.0], [102.2, 162.0, 7.5]],
        fill: PAL.woodMid,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'wood',
        inflate: 0.58,
        maxRadius: 9,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 上の横木ハンドル（水平バー） */
      phoB.addPolygon({
        id: 'tool_top_bar',
        z: 0.38,
        points: roundedRectPolygon(58.0, 119.0, 88.5, 12.8, 4.5, 28),
        fill: PAL.woodLight,
        fill2: PAL.woodMid,
        stroke: PAL.ink,
        strokeWidth: 2.25,
        material: 'wood',
        inflate: 0.56,
        maxRadius: 9,
        textureAngle: 0,
        inkRole: 'main'
      });
      phoB.addPolygon({
        id: 'tool_top_bevel',
        z: 0.44,
        points: roundedRectPolygon(62.0, 120.6, 80.5, 4.4, 2.0, 20),
        fill: PAL.woodHi,
        fill2: PAL.woodLight,
        opacity: 0.78,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.24,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 下の平刃・定規台座（青銅／鍛造鉄の広い水平刃） */
      phoB.addPolygon({
        id: 'tool_bottom_blade',
        z: 0.52,
        points: roundedRectPolygon(51.5, 160.0, 102.5, 14.2, 4.0, 30),
        fill: PAL.stoneLight,
        fill2: PAL.stoneMid,
        stroke: PAL.ink,
        strokeWidth: 2.35,
        material: 'gold',
        inflate: 0.58,
        maxRadius: 10,
        textureAngle: 0,
        inkRole: 'main'
      });
      /* 刃先の鍛造エッジ（下縁の光る刃） */
      phoB.addPolygon({
        id: 'tool_blade_edge',
        z: 0.58,
        points: roundedRectPolygon(54.5, 168.5, 96.5, 4.5, 2.0, 22),
        fill: PAL.silver,
        fill2: PAL.white,
        opacity: 0.84,
        stroke: null,
        strokeWidth: 0,
        material: 'gold',
        inflate: 0.22,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 軸を締める金色の補強金具（上下 2 帯） */
      phoB.addPolygon({
        id: 'tool_collar_top',
        z: 0.68,
        points: roundedRectPolygon(93.5, 132.5, 17.5, 4.6, 1.8, 18),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.35,
        material: 'gold',
        inflate: 0.42,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });
      phoB.addPolygon({
        id: 'tool_collar_bot',
        z: 0.72,
        points: roundedRectPolygon(93.5, 154.5, 17.5, 4.6, 1.8, 18),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.35,
        material: 'gold',
        inflate: 0.42,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 木目と刃先の金属光沢ポリライン */
      phoB.addPolyline({
        id: 'tool_grain_v',
        z: 0.82,
        points: [[99.5, 138.0], [99.5, 153.5]],
        taper: [0.75, 0.55],
        stroke: PAL.woodHi,
        strokeWidth: 1.15,
        opacity: 0.72,
        material: 'wood',
        carve: 0.30,
        inkRole: 'detail'
      });
      phoB.addPolyline({
        id: 'tool_blade_glint',
        z: 0.88,
        points: [[58.0, 171.2], [102.5, 171.2], [147.0, 171.2]],
        taper: [0.35, 0.35],
        stroke: PAL.white,
        strokeWidth: 1.25,
        opacity: 0.88,
        material: 'gold',
        carve: 0.36,
        inkRole: 'detail'
      });

      return [
        { role: 'semantic', part: '穴', scene: semB.shapes },
        { role: 'phonetic', part: '工', scene: phoB.shapes }
      ];
    }
  });

  /* --------------------------------------------------------------------------
   * 6. 月（象形・甲骨文原典）
   * 公式解説: 三日月のように細い月の形をかたどった字
   * Stage 1 BBox: [70.2..129.8, 24.4..175.6] (59.5x151.2)
   * -------------------------------------------------------------------------- */
  P.registerChar('月', {
    meta: {
      grade: 1,
      group: 'nature',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '三日月のように細い月の形をかたどった字'
    },
    build: function (opts) {
      var b = createBuilder('tsuki_');
      crescentMoonRig(b, {
        seed: (opts && opts.seed) || 106,
        evening: false,
        topTip: [71.5, 25.0],
        botTip: [72.5, 175.0],
        outerUpper: [114.0, 52.0],
        outerMid: [129.0, 100.0],
        outerLower: [114.5, 148.0],
        innerUpper: [94.5, 62.0],
        innerMid: [99.5, 100.0],
        innerLower: [95.0, 138.0]
      });
      return b.shapes;
    }
  });

  /* --------------------------------------------------------------------------
   * 7. 森（会意・甲骨文原典）
   * 公式解説: 三つの木を組み合わせて、木がたくさん茂る森を表す字
   * Stage 1 BBox: [58.4..141.6, 18.8..181.2] (83.2x162.4)
   * -------------------------------------------------------------------------- */
  P.registerChar('森', {
    meta: {
      grade: 1,
      group: 'nature',
      kind: 'compound',
      stage1Label: '甲骨文',
      officialMemo: '三つの木を組み合わせて、木がたくさん茂る森を表す字'
    },
    build: function (opts) {
      var seed = (opts && opts.seed) || 107;
      var b = createBuilder('mori_');

      /* 森の林床グロー */
      b.addPolygon({
        id: 'forest_floor_glow',
        z: 0.02,
        points: organicBlob({ cx: 100.0, cy: 174.0, rx: 46.0, ry: 10.0, points: 26, seed: seed + 1 }),
        fill: PAL.leafDeep,
        fill2: PAL.earthShadow,
        opacity: 0.24,
        stroke: null,
        strokeWidth: 0,
        material: 'foliage',
        inflate: 0.14,
        maxRadius: 12,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 上の木（奥: [70..108, 19..96]） */
      var topTree = fitSceneToRect(
        buildCompactTreeScene(seed + 11, 0),
        [70.0, 19.5, 109.0, 96.0],
        { idPrefix: 'mori_t_', zRange: [0.06, 0.36] }
      );
      /* 左下の木（中: [59..94, 86..180]） */
      var leftTree = fitSceneToRect(
        buildCompactTreeScene(seed + 23, 1),
        [59.0, 86.0, 94.0, 180.5],
        { idPrefix: 'mori_l_', zRange: [0.38, 0.67] }
      );
      /* 右の木（手前: [92..141, 51..177]） */
      var rightTree = fitSceneToRect(
        buildCompactTreeScene(seed + 37, 2),
        [92.0, 51.0, 141.0, 177.5],
        { idPrefix: 'mori_r_', zRange: [0.69, 0.98] }
      );

      b.addShapes(topTree.shapes);
      b.addShapes(leftTree.shapes);
      b.addShapes(rightTree.shapes);
      return b.shapes;
    }
  });

  /* --------------------------------------------------------------------------
   * 8. 水（象形・甲骨文原典）
   * 公式解説: 川の流れと、はねる水しぶきの形をかたどった字
   * Stage 1 BBox: [58.6..141.4, 24.4..175.6] (82.8x151.2)
   * -------------------------------------------------------------------------- */
  P.registerChar('水', {
    meta: {
      grade: 1,
      group: 'nature',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '川の流れと、はねる水しぶきの形をかたどった字'
    },
    build: function (opts) {
      var seed = (opts && opts.seed) || 108;
      var b = createBuilder('mizu_');

      /* 1) 清流の水霧グロー */
      b.addPolygon({
        id: 'water_mist',
        z: 0.03,
        points: organicBlob({ cx: 100.0, cy: 104.0, rx: 46.0, ry: 74.0, points: 32, seed: seed + 1 }),
        fill: PAL.waterLight,
        fill2: PAL.skyLight,
        opacity: 0.20,
        stroke: null,
        strokeWidth: 0,
        material: 'cloth',
        inflate: 0.14,
        maxRadius: 20,
        textureAngle: 1.57,
        inkRole: 'glow'
      });

      /* 2) 中央を縦にうねる澄んだ主本流 */
      var mainStream = ribbonFromSpine([
        [98.0, 26.5, 4.4],
        [93.0, 56.0, 8.8],
        [103.5, 92.0, 10.6],
        [96.0, 130.0, 9.6],
        [101.0, 169.5, 5.2]
      ], { samplesPerSeg: 6, capStart: 'pointed', capEnd: 'pointed', tipStartLen: 2.8, tipEndLen: 4.5 });
      b.addPolygon({
        id: 'stream_main',
        z: 0.22,
        points: mainStream.points,
        spine: mainStream.spine,
        fill: PAL.waterMid,
        fill2: PAL.waterDeep,
        stroke: PAL.ink,
        strokeWidth: 2.35,
        material: 'cloth',
        inflate: 0.66,
        maxRadius: 14,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 主本流の明るい流水層 */
      var innerStream = ribbonFromSpine([
        [97.2, 34.0, 2.2],
        [92.8, 60.0, 4.8],
        [101.5, 94.0, 5.6],
        [95.2, 132.0, 4.8],
        [99.5, 162.0, 2.2]
      ], { samplesPerSeg: 5, capStart: 'pointed', capEnd: 'pointed', tipStartLen: 2.0, tipEndLen: 2.5 });
      b.addPolygon({
        id: 'stream_light',
        z: 0.34,
        points: innerStream.points,
        fill: PAL.waterLight,
        fill2: PAL.waterMid,
        opacity: 0.84,
        stroke: null,
        strokeWidth: 0,
        material: 'cloth',
        inflate: 0.38,
        maxRadius: 8,
        textureAngle: 1.57,
        inkRole: 'detail'
      });

      /* 3) 左右にはねる 4 つの水しぶき（甲骨文の 4 点に完全整合） */
      var splashes = [
        { id: 'tl', cx: 65.5, cy: 66.0, rx: 6.2, ry: 15.5, rot: -20 },
        { id: 'tr', cx: 127.5, cy: 76.0, rx: 6.0, ry: 15.0, rot: 22 },
        { id: 'bl', cx: 74.5, cy: 146.0, rx: 6.8, ry: 18.0, rot: 18 },
        { id: 'br', cx: 134.5, cy: 148.0, rx: 6.8, ry: 18.5, rot: -18 }
      ];
      for (var si = 0; si < splashes.length; si++) {
        var sp = splashes[si];
        b.addPolygon({
          id: 'splash_' + sp.id,
          z: 0.48 + si * 0.04,
          points: teardropPolygon({ cx: sp.cx, cy: sp.cy, rx: sp.rx, ry: sp.ry, rotDeg: sp.rot, points: 22 }),
          fill: PAL.waterLight,
          fill2: PAL.waterDeep,
          stroke: PAL.ink,
          strokeWidth: 1.95,
          material: 'cloth',
          inflate: 0.54,
          maxRadius: 8,
          textureAngle: (sp.rot + 90) * Math.PI / 180,
          inkRole: 'main'
        });

        /* しぶきの白い光点ハイライト */
        b.addPolyline({
          id: 'splash_glint_' + sp.id,
          z: 0.68 + si * 0.02,
          points: [
            [sp.cx - 1.8, sp.cy - sp.ry * 0.28],
            [sp.cx - 2.2, sp.cy + sp.ry * 0.26]
          ],
          taper: [0.75, 0.3],
          stroke: PAL.waterFoam,
          strokeWidth: 1.25,
          opacity: 0.90,
          material: 'cloth',
          carve: 0.35,
          inkRole: 'detail'
        });
      }

      /* 飛び散る小さな水玉飛沫 2 粒 */
      var tinyDrops = [
        { cx: 77.5, cy: 102.0, rx: 2.8, ry: 4.8, rot: -12 },
        { cx: 121.0, cy: 110.0, rx: 2.8, ry: 4.8, rot: 14 }
      ];
      for (var ti = 0; ti < tinyDrops.length; ti++) {
        var td = tinyDrops[ti];
        b.addPolygon({
          id: 'mist_drop_' + ti,
          z: 0.76 + ti * 0.02,
          points: teardropPolygon({ cx: td.cx, cy: td.cy, rx: td.rx, ry: td.ry, rotDeg: td.rot, points: 16 }),
          fill: PAL.waterFoam,
          fill2: PAL.waterLight,
          stroke: PAL.inkSoft,
          strokeWidth: 1.05,
          material: 'cloth',
          inflate: 0.38,
          maxRadius: 4,
          textureAngle: 1.57,
          inkRole: 'detail'
        });
      }

      /* 4) 本流の白波・流れ筋ポリライン */
      b.addPolyline({
        id: 'foam_line_1',
        z: 0.84,
        points: sampleOpenSpline([[96.0, 36.0], [91.5, 64.0], [100.5, 96.0], [94.5, 134.0], [98.5, 162.0]], 5),
        taper: [0.35, 0.25],
        stroke: PAL.waterFoam,
        strokeWidth: 1.45,
        opacity: 0.88,
        material: 'cloth',
        carve: 0.38,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'foam_line_2',
        z: 0.88,
        points: sampleOpenSpline([[102.0, 56.0], [108.0, 92.0], [102.0, 128.0], [104.5, 154.0]], 4),
        taper: [0.65, 0.25],
        stroke: PAL.waterDeep,
        strokeWidth: 1.15,
        opacity: 0.64,
        material: 'cloth',
        carve: -0.34,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* --------------------------------------------------------------------------
   * 9. 生（象形・甲骨文原典）
   * 公式解説: 土の上に芽がのび出す形から、生命が生まれることを表す字
   * Stage 1 BBox: [37.5..162.5, 24.4..175.6] (124.9x151.2)
   * -------------------------------------------------------------------------- */
  P.registerChar('生', {
    meta: {
      grade: 1,
      group: 'nature',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '土の上に芽がのび出す形から、生命が生まれることを表す字'
    },
    build: function (opts) {
      var seed = (opts && opts.seed) || 109;
      var b = createBuilder('sei_');

      /* 1) 芽吹きの淡い生命光グロー */
      b.addPolygon({
        id: 'life_aura',
        z: 0.03,
        points: organicBlob({ cx: 100.0, cy: 86.0, rx: 56.0, ry: 68.0, points: 30, seed: seed + 1 }),
        fill: PAL.leafFresh,
        fill2: PAL.goldHi,
        opacity: 0.16,
        stroke: null,
        strokeWidth: 0,
        material: 'foliage',
        inflate: 0.14,
        maxRadius: 22,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 2) 下段の豊かな大地・土台（x=38..162, y=148..175） */
      var earthPoly = sampleClosedSpline([
        [38.5, 168.0],
        [48.0, 155.0],
        [76.0, 148.5],
        [100.0, 146.0],
        [124.0, 148.5],
        [152.0, 155.0],
        [161.5, 168.0],
        [156.0, 174.5],
        [100.0, 175.0],
        [44.0, 174.5]
      ], 4);
      b.addPolygon({
        id: 'earth_mound',
        z: 0.16,
        points: earthPoly,
        fill: PAL.earthMid,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 2.4,
        material: 'wood',
        inflate: 0.56,
        maxRadius: 15,
        textureAngle: 0,
        inkRole: 'main'
      });
      /* 土の明るい表層 */
      b.addPolygon({
        id: 'earth_top_layer',
        z: 0.22,
        points: sampleClosedSpline([
          [49.0, 160.0],
          [76.0, 151.0],
          [100.0, 149.0],
          [124.0, 151.0],
          [151.0, 160.0],
          [134.0, 163.5],
          [100.0, 161.5],
          [66.0, 163.5]
        ], 4),
        fill: PAL.earthLight,
        fill2: PAL.earthMid,
        opacity: 0.78,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.28,
        maxRadius: 10,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 3) 力強く真っ直ぐ伸びる中央主茎（y=154 → y=25） */
      var stem = ribbonFromSpine([
        [100.0, 156.0, 6.2],
        [99.6, 122.0, 5.2],
        [100.4, 82.0, 4.2],
        [100.0, 46.0, 3.0],
        [100.0, 27.5, 1.6]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.8 });
      b.addPolygon({
        id: 'sprout_stem',
        z: 0.34,
        points: stem.points,
        spine: stem.spine,
        fill: PAL.leafMid,
        fill2: PAL.leafDeep,
        stroke: PAL.ink,
        strokeWidth: 2.25,
        material: 'foliage',
        inflate: 0.56,
        maxRadius: 9,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 4) 下段の大きな双葉（x=50..150, y=82..126） */
      var leafLowerL = leafPolygon({ x: 98.0, y: 118.0, len: 52.0, width: 20.5, angleDeg: -145, bend: -5.2 });
      b.addPolygon({
        id: 'leaf_lower_l',
        z: 0.46,
        points: leafLowerL,
        fill: PAL.leafMid,
        fill2: PAL.leafDeep,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'foliage',
        inflate: 0.50,
        maxRadius: 10,
        textureAngle: -2.5,
        inkRole: 'main'
      });
      var leafLowerR = leafPolygon({ x: 102.0, y: 118.0, len: 52.0, width: 20.5, angleDeg: -35, bend: 5.2 });
      b.addPolygon({
        id: 'leaf_lower_r',
        z: 0.48,
        points: leafLowerR,
        fill: PAL.leafMid,
        fill2: PAL.leafDeep,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'foliage',
        inflate: 0.50,
        maxRadius: 10,
        textureAngle: -0.6,
        inkRole: 'main'
      });

      /* 5) 上段の瑞々しい若葉（x=60..140, y=42..86） */
      b.addPolygon({
        id: 'leaf_upper_l',
        z: 0.58,
        points: leafPolygon({ x: 98.5, y: 78.0, len: 43.0, width: 17.5, angleDeg: -136, bend: -4.2 }),
        fill: PAL.leafFresh,
        fill2: PAL.leafMid2,
        stroke: PAL.ink,
        strokeWidth: 1.95,
        material: 'foliage',
        inflate: 0.46,
        maxRadius: 9,
        textureAngle: -2.35,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'leaf_upper_r',
        z: 0.60,
        points: leafPolygon({ x: 101.5, y: 78.0, len: 43.0, width: 17.5, angleDeg: -44, bend: 4.2 }),
        fill: PAL.leafFresh,
        fill2: PAL.leafMid2,
        stroke: PAL.ink,
        strokeWidth: 1.95,
        material: 'foliage',
        inflate: 0.46,
        maxRadius: 9,
        textureAngle: -0.78,
        inkRole: 'main'
      });

      /* 6) 頂上の新芽つぼみ（y=25..50） */
      b.addPolygon({
        id: 'bud_top',
        z: 0.68,
        points: leafPolygon({ x: 100.0, y: 50.0, len: 25.0, width: 12.2, angleDeg: -90, bend: 0.8 }),
        fill: PAL.leafFresh,
        fill2: PAL.leafMid,
        stroke: PAL.ink,
        strokeWidth: 1.85,
        material: 'foliage',
        inflate: 0.46,
        maxRadius: 7,
        textureAngle: -1.57,
        inkRole: 'main'
      });

      /* 7) 葉脈・茎ハイライト・土の質感ライン */
      var veins = [
        [[96.0, 116.0], [78.0, 102.0], [62.0, 92.0]],
        [[104.0, 116.0], [122.0, 102.0], [138.0, 92.0]],
        [[97.0, 76.0], [82.0, 62.0], [72.0, 52.0]],
        [[103.0, 76.0], [118.0, 62.0], [128.0, 52.0]]
      ];
      for (var vi = 0; vi < veins.length; vi++) {
        b.addPolyline({
          id: 'vein_' + vi,
          z: 0.78 + vi * 0.02,
          points: sampleOpenSpline(veins[vi], 3),
          taper: [0.85, 0.22],
          stroke: PAL.leafVein,
          strokeWidth: 1.1,
          opacity: 0.72,
          material: 'foliage',
          carve: -0.32,
          inkRole: 'detail'
        });
      }
      b.addPolyline({
        id: 'stem_hi',
        z: 0.88,
        points: [[98.0, 146.0], [97.8, 100.0], [98.6, 54.0]],
        taper: [0.65, 0.28],
        stroke: PAL.leafFresh,
        strokeWidth: 1.25,
        opacity: 0.78,
        material: 'foliage',
        carve: 0.30,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'earth_strata',
        z: 0.92,
        points: sampleOpenSpline([[54.0, 166.5], [100.0, 164.0], [146.0, 166.5]], 4),
        taper: [0.55, 0.55],
        stroke: PAL.earthDark,
        strokeWidth: 1.2,
        opacity: 0.72,
        material: 'wood',
        carve: -0.34,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* --------------------------------------------------------------------------
   * 10. 石（象形・甲骨文原典）
   * 公式解説: がけの下に大きな岩が転がっている形からできた字
   * Stage 1 BBox: [35.5..164.5, 29.1..170.9] (129.1x141.8)
   * -------------------------------------------------------------------------- */
  P.registerChar('石', {
    meta: {
      grade: 1,
      group: 'nature',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: 'がけの下に大きな岩が転がっている形からできた字'
    },
    build: function (opts) {
      var seed = (opts && opts.seed) || 110;
      var b = createBuilder('ishi_');

      /* 1) 崖下の接地影（glow） */
      b.addPolygon({
        id: 'rock_ground_shadow',
        z: 0.04,
        points: ellipsePolygon(130.0, 146.0, 38.0, 10.0, 0, 26),
        fill: PAL.earthShadow,
        fill2: PAL.stoneDark,
        opacity: 0.24,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.14,
        maxRadius: 12,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 2) 左から上へ大きく張り出す断崖「厂」（x=36..140, y=29..170） */
      var cliffPts = sampleClosedSpline([
        [36.5, 169.5],
        [37.0, 118.0],
        [43.0, 64.0],
        [54.0, 36.0],
        [86.0, 29.8],
        [134.0, 31.5],
        [138.0, 44.0],
        [116.0, 52.0],
        [82.0, 58.0],
        [72.0, 88.0],
        [66.0, 132.0],
        [56.0, 168.0]
      ], 4);
      b.addPolygon({
        id: 'cliff_body',
        z: 0.18,
        points: cliffPts,
        fill: PAL.stoneMid,
        fill2: PAL.stoneDark,
        stroke: PAL.ink,
        strokeWidth: 2.45,
        material: 'wood',
        inflate: 0.62,
        maxRadius: 18,
        textureAngle: 1.35,
        inkRole: 'main'
      });

      /* 崖の明るい上面庇と左縁 */
      b.addPolygon({
        id: 'cliff_top_lit',
        z: 0.26,
        points: sampleClosedSpline([
          [53.0, 42.0],
          [86.0, 32.5],
          [131.0, 34.0],
          [124.0, 43.0],
          [78.0, 45.5],
          [56.0, 56.0]
        ], 4),
        fill: PAL.stoneLight,
        fill2: PAL.stoneMid,
        opacity: 0.82,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.30,
        maxRadius: 9,
        textureAngle: 0,
        inkRole: 'detail'
      });
      /* 崖の上のわずかな苔緑 */
      b.addPolygon({
        id: 'cliff_moss',
        z: 0.32,
        points: organicBlob({ cx: 92.0, cy: 33.5, rx: 22.0, ry: 4.6, rotDeg: -2, points: 24, seed: seed + 3 }),
        fill: PAL.leafDeep,
        fill2: PAL.leafMid2,
        opacity: 0.84,
        stroke: PAL.inkSoft,
        strokeWidth: 1.0,
        material: 'foliage',
        inflate: 0.28,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 崖の岩層・亀裂ポリライン */
      var cliffLines = [
        [[46.0, 74.0], [58.0, 71.0], [69.0, 76.0]],
        [[43.0, 108.0], [56.0, 104.0], [65.0, 110.0]],
        [[41.0, 140.0], [53.0, 138.0], [60.0, 144.0]],
        [[64.0, 49.0], [92.0, 46.0], [118.0, 43.0]]
      ];
      for (var cli = 0; cli < cliffLines.length; cli++) {
        b.addPolyline({
          id: 'cliff_line_' + cli,
          z: 0.38 + cli * 0.02,
          points: cliffLines[cli],
          taper: [0.85, 0.25],
          stroke: PAL.stoneDark,
          strokeWidth: 1.2,
          opacity: 0.78,
          material: 'wood',
          carve: -0.42,
          inkRole: 'detail'
        });
      }

      /* 3) 崖の懐（右下 [98..164, 74..144]）にどっしり転がる角張った大岩 */
      var boulderPts = sampleClosedSpline([
        [100.0, 116.0],
        [105.0, 88.0],
        [124.0, 75.0],
        [149.0, 79.0],
        [163.5, 102.0],
        [160.5, 130.0],
        [140.0, 143.0],
        [112.0, 141.0]
      ], 4);
      b.addPolygon({
        id: 'boulder_main',
        z: 0.54,
        points: boulderPts,
        fill: PAL.stoneLight,
        fill2: PAL.stoneMid,
        stroke: PAL.ink,
        strokeWidth: 2.45,
        material: 'wood',
        inflate: 0.70,
        maxRadius: 19,
        textureAngle: 0.45,
        inkRole: 'main'
      });

      /* 大岩の上面明るい面（多面体カット） */
      b.addPolygon({
        id: 'boulder_facet_lit',
        z: 0.62,
        points: sampleClosedSpline([
          [107.0, 96.0],
          [124.0, 79.5],
          [145.0, 83.0],
          [140.0, 102.0],
          [116.0, 106.0]
        ], 4),
        fill: PAL.paper,
        fill2: PAL.stoneLight,
        opacity: 0.66,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.34,
        maxRadius: 10,
        textureAngle: -0.3,
        inkRole: 'detail'
      });

      /* 大岩の右下濃い陰影面 */
      b.addPolygon({
        id: 'boulder_facet_shade',
        z: 0.68,
        points: sampleClosedSpline([
          [142.0, 103.0],
          [160.0, 104.0],
          [157.5, 127.0],
          [139.0, 139.5],
          [115.0, 137.5],
          [122.0, 118.0]
        ], 4),
        fill: PAL.stoneDark,
        fill2: PAL.inkSoft,
        opacity: 0.56,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.30,
        maxRadius: 11,
        textureAngle: 0.7,
        inkRole: 'detail'
      });

      /* 大岩の稜線・割れ目ポリライン */
      b.addPolyline({
        id: 'boulder_edge_1',
        z: 0.78,
        points: [[110.0, 109.0], [134.0, 105.0], [154.0, 98.0]],
        taper: [0.8, 0.3],
        stroke: PAL.inkSoft,
        strokeWidth: 1.35,
        opacity: 0.76,
        material: 'wood',
        carve: -0.38,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'boulder_edge_2',
        z: 0.82,
        points: [[134.0, 105.0], [138.0, 124.0], [132.0, 136.0]],
        taper: [0.8, 0.25],
        stroke: PAL.stoneDark,
        strokeWidth: 1.2,
        opacity: 0.74,
        material: 'wood',
        carve: -0.36,
        inkRole: 'detail'
      });

      /* 崖下に転がる小石 1 粒 */
      b.addPolygon({
        id: 'pebble_small',
        z: 0.88,
        points: organicBlob({ cx: 92.0, cy: 138.0, rx: 7.5, ry: 5.4, rotDeg: -10, points: 20, seed: seed + 9 }),
        fill: PAL.stoneMid,
        fill2: PAL.stoneDark,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'wood',
        inflate: 0.48,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* --------------------------------------------------------------------------
   * 11. 川（象形・甲骨文原典）
   * 公式解説: 大地をくねりながら流れる川の流れをえがいた字
   * Stage 1 BBox: [68.1..131.9, 24.4..175.6] (63.9x151.2)
   * -------------------------------------------------------------------------- */
  P.registerChar('川', {
    meta: {
      grade: 1,
      group: 'nature',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '大地をくねりながら流れる川の流れをえがいた字'
    },
    build: function (opts) {
      var seed = (opts && opts.seed) || 111;
      var b = createBuilder('kawa_');

      /* 1) 川面の淡い水気グロー */
      b.addPolygon({
        id: 'river_glow',
        z: 0.03,
        points: organicBlob({ cx: 100.0, cy: 100.0, rx: 38.0, ry: 76.0, points: 30, seed: seed + 1 }),
        fill: PAL.waterLight,
        fill2: PAL.skyLight,
        opacity: 0.20,
        stroke: null,
        strokeWidth: 0,
        material: 'cloth',
        inflate: 0.14,
        maxRadius: 18,
        textureAngle: 1.57,
        inkRole: 'glow'
      });

      /* 2) S 字蛇行する川本流（背景帯・上下端は Stage 1 の y=24..175 に厳密整合） */
      var riverBody = ribbonFromSpine([
        [98.0, 27.5, 16.5],
        [93.0, 62.0, 18.8],
        [105.0, 102.0, 19.5],
        [96.0, 140.0, 18.8],
        [102.0, 172.5, 16.5]
      ], { samplesPerSeg: 5, capStart: 'flat', capEnd: 'flat' });
      b.addPolygon({
        id: 'river_water_base',
        z: 0.14,
        points: riverBody.points,
        spine: riverBody.spine,
        fill: PAL.waterMid,
        fill2: PAL.waterDeep,
        stroke: PAL.inkSoft,
        strokeWidth: 1.6,
        material: 'cloth',
        inflate: 0.50,
        maxRadius: 14,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 川中央の澄んだ明るい流れ帯 */
      var riverLight = ribbonFromSpine([
        [98.5, 31.0, 8.6],
        [93.5, 64.0, 10.0],
        [104.5, 102.0, 10.6],
        [96.5, 140.0, 9.8],
        [101.5, 169.0, 8.2]
      ], { samplesPerSeg: 5, capStart: 'flat', capEnd: 'flat' });
      b.addPolygon({
        id: 'river_water_light',
        z: 0.24,
        points: riverLight.points,
        fill: PAL.waterLight,
        fill2: PAL.waterMid,
        opacity: 0.78,
        stroke: null,
        strokeWidth: 0,
        material: 'cloth',
        inflate: 0.34,
        maxRadius: 9,
        textureAngle: 1.57,
        inkRole: 'detail'
      });

      /* 3) 左岸の土手・川岸リボン（x=68..84, y=26..174） */
      var bankL = ribbonFromSpine([
        [77.0, 27.5, 5.2],
        [73.5, 64.0, 5.8],
        [83.5, 102.0, 5.6],
        [74.5, 140.0, 5.8],
        [78.5, 172.5, 5.0]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'bank_left',
        z: 0.38,
        points: bankL.points,
        spine: bankL.spine,
        fill: PAL.earthMid,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 2.15,
        material: 'wood',
        inflate: 0.52,
        maxRadius: 9,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 4) 右岸の土手・川岸リボン（x=116..132, y=26..174） */
      var bankR = ribbonFromSpine([
        [120.5, 27.5, 5.0],
        [115.5, 62.0, 5.6],
        [126.5, 102.0, 5.8],
        [117.5, 140.0, 5.6],
        [123.5, 172.5, 5.2]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'bank_right',
        z: 0.42,
        points: bankR.points,
        spine: bankR.spine,
        fill: PAL.earthMid,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 2.15,
        material: 'wood',
        inflate: 0.52,
        maxRadius: 9,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 岸辺の草の縁取り（左右） */
      var grassBankL = ribbonFromSpine([
        [74.5, 34.0, 2.2],
        [71.0, 68.0, 2.6],
        [80.5, 104.0, 2.4],
        [72.5, 142.0, 2.5],
        [75.5, 166.0, 2.0]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'bank_grass_l',
        z: 0.52,
        points: grassBankL.points,
        fill: PAL.leafMid,
        fill2: PAL.leafDeep,
        opacity: 0.88,
        stroke: null,
        strokeWidth: 0,
        material: 'foliage',
        inflate: 0.28,
        maxRadius: 5,
        textureAngle: 1.57,
        inkRole: 'detail'
      });
      var grassBankR = ribbonFromSpine([
        [123.0, 34.0, 2.2],
        [118.0, 66.0, 2.5],
        [128.8, 104.0, 2.5],
        [120.0, 142.0, 2.4],
        [125.5, 166.0, 2.0]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'bank_grass_r',
        z: 0.54,
        points: grassBankR.points,
        fill: PAL.leafMid,
        fill2: PAL.leafDeep,
        opacity: 0.88,
        stroke: null,
        strokeWidth: 0,
        material: 'foliage',
        inflate: 0.28,
        maxRadius: 5,
        textureAngle: 1.57,
        inkRole: 'detail'
      });

      /* 5) 甲骨文「川」の 3 本のうねる流水線に対応する波紋・白波ポリライン */
      var currents = [
        {
          id: 'current_center',
          pts: [[99.0, 30.0], [94.0, 64.0], [105.0, 102.0], [96.0, 140.0], [101.5, 170.0]],
          stroke: PAL.waterFoam,
          w: 1.85
        },
        {
          id: 'current_left',
          pts: [[89.0, 42.0], [85.0, 74.0], [94.0, 108.0], [87.0, 144.0]],
          stroke: PAL.waterDeep,
          w: 1.35
        },
        {
          id: 'current_right',
          pts: [[109.0, 40.0], [104.0, 72.0], [114.0, 108.0], [106.0, 146.0]],
          stroke: PAL.waterDeep,
          w: 1.35
        }
      ];
      for (var cui = 0; cui < currents.length; cui++) {
        var cu = currents[cui];
        b.addPolyline({
          id: cu.id,
          z: 0.68 + cui * 0.04,
          points: sampleOpenSpline(cu.pts, 5),
          taper: [0.55, 0.35],
          stroke: cu.stroke,
          strokeWidth: cu.w,
          opacity: cui === 0 ? 0.92 : 0.72,
          material: 'cloth',
          carve: cui === 0 ? 0.38 : -0.30,
          inkRole: cui === 0 ? 'main' : 'detail'
        });
      }

      /* 流れの小さな白波アクセント */
      var ripples = [
        [[92.0, 52.0], [97.0, 56.0], [101.0, 53.0]],
        [[100.0, 96.0], [106.0, 100.0], [110.0, 97.0]],
        [[91.0, 134.0], [96.0, 138.0], [101.0, 135.0]]
      ];
      for (var rpi = 0; rpi < ripples.length; rpi++) {
        b.addPolyline({
          id: 'wave_crest_' + rpi,
          z: 0.84 + rpi * 0.03,
          points: ripples[rpi],
          taper: [0.4, 0.4],
          stroke: PAL.waterFoam,
          strokeWidth: 1.15,
          opacity: 0.82,
          material: 'cloth',
          carve: 0.30,
          inkRole: 'detail'
        });
      }

      return b.shapes;
    }
  });

  /* --------------------------------------------------------------------------
   * 12. 草（形声 composite・phonoParts 必須）
   * 公式解説: 草（艹）の意味と、音を表す「ソウ（早）」を合わせた字
   * Stage 1 部品 BBox:
   *   semantic(艸): [67.4..132.6, 20.8..85.2] center (100.0, 53.0)
   *   phonetic(早): [48.4..151.4, 81.0..181.0] center (99.9, 131.0)
   * -------------------------------------------------------------------------- */
  P.registerChar('草', {
    meta: {
      grade: 1,
      group: 'nature',
      kind: 'phono-semantic',
      stage1Label: '小篆',
      officialMemo: '草（艹）の意味と、音を表す「ソウ（早）」を合わせた字'
    },
    phonoParts: function (opts) {
      var seed = (opts && opts.seed) || 112;

      /* 意符：艸（二株の青々とした若草） */
      var semB = createBuilder('kusa_sem_');
      grassPairRig(semB, {
        leftCx: 83.0,
        rightCx: 117.0,
        topY: 21.5,
        baseY: 84.5,
        span: 14.5,
        withFlowers: false,
        seed: seed + 1
      });

      /* 音符：早（昇る朝日＋その下で芽吹く十字の若芽と大地） */
      var phoB = createBuilder('kusa_pho_');
      /* 昇る朝日（[50..150, 86..142]：上の若草との間に心地よい余白を確保） */
      sunOvalRig(phoB, {
        cx: 100.0,
        cy: 114.5,
        rx: 33.0,
        ry: 20.0,
        rayRx: 49.5,
        rayRy: 27.5,
        rayCount: 10,
        barCore: true,
        zBase: 0.04,
        zSpan: 0.54,
        idPrefix: 'sao_sun_'
      });

      /* 朝日の下の横たわる草地・水平若葉の帯（甲骨文・小篆「早」の下部「十」横画） */
      var horizonRib = ribbonFromSpine([
        [71.0, 152.5, 4.4],
        [100.0, 150.5, 5.2],
        [129.0, 152.5, 4.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'sao_horizon',
        z: 0.64,
        points: horizonRib.points,
        spine: horizonRib.spine,
        fill: PAL.earthMid,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'wood',
        inflate: 0.48,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 中央を縦に貫く若芽の茎（下部「十」の縦画：y=133..180） */
      var stemRib = ribbonFromSpine([
        [100.0, 179.0, 4.0],
        [100.0, 154.0, 4.2],
        [100.0, 134.5, 2.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.4 });
      phoB.addPolygon({
        id: 'sao_stem',
        z: 0.72,
        points: stemRib.points,
        spine: stemRib.spine,
        fill: PAL.leafMid,
        fill2: PAL.leafDeep,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'foliage',
        inflate: 0.50,
        maxRadius: 7,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 十字の左右に開く朝露の双葉 */
      phoB.addPolygon({
        id: 'sao_leaf_l',
        z: 0.80,
        points: leafPolygon({ x: 98.0, y: 150.5, len: 26.0, width: 10.5, angleDeg: -168, bend: -2.0 }),
        fill: PAL.leafFresh,
        fill2: PAL.leafMid2,
        stroke: PAL.ink,
        strokeWidth: 1.65,
        material: 'foliage',
        inflate: 0.42,
        maxRadius: 6,
        textureAngle: -2.9,
        inkRole: 'main'
      });
      phoB.addPolygon({
        id: 'sao_leaf_r',
        z: 0.82,
        points: leafPolygon({ x: 102.0, y: 150.5, len: 26.0, width: 10.5, angleDeg: -12, bend: 2.0 }),
        fill: PAL.leafFresh,
        fill2: PAL.leafMid2,
        stroke: PAL.ink,
        strokeWidth: 1.65,
        material: 'foliage',
        inflate: 0.42,
        maxRadius: 6,
        textureAngle: -0.2,
        inkRole: 'main'
      });

      /* 茎ハイライトと地平線光ライン */
      phoB.addPolyline({
        id: 'sao_stem_hi',
        z: 0.90,
        points: [[98.8, 174.0], [98.8, 140.0]],
        taper: [0.7, 0.3],
        stroke: PAL.leafFresh,
        strokeWidth: 1.05,
        opacity: 0.82,
        material: 'foliage',
        carve: 0.30,
        inkRole: 'detail'
      });

      return [
        { role: 'semantic', part: '艸', scene: semB.shapes },
        { role: 'phonetic', part: '早', scene: phoB.shapes }
      ];
    }
  });

  /* --------------------------------------------------------------------------
   * 13. 竹（象形・甲骨文原典）
   * 公式解説: 節のある竹の幹と、たれさがる笹の葉の形をかたどった字
   * Stage 1 BBox: [22.5..177.5, 24.4..175.6] (155.0x151.2)
   * -------------------------------------------------------------------------- */
  P.registerChar('竹', {
    meta: {
      grade: 1,
      group: 'nature',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '節のある竹の幹と、たれさがる笹の葉の形をかたどった字'
    },
    build: function (opts) {
      var seed = (opts && opts.seed) || 113;
      var b = createBuilder('take_');

      /* 1) 竹林の涼やかな背景グロー */
      b.addPolygon({
        id: 'bamboo_glow',
        z: 0.02,
        points: organicBlob({ cx: 100.0, cy: 112.0, rx: 74.0, ry: 60.0, points: 32, seed: seed + 1 }),
        fill: PAL.bambooLight,
        fill2: PAL.leafFresh,
        opacity: 0.14,
        stroke: null,
        strokeWidth: 0,
        material: 'foliage',
        inflate: 0.12,
        maxRadius: 24,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 2) 左右 2 株のしなやかな節付き青竹（頂点付近から末広がりにハの字へ垂れる甲骨文骨格） */
      var stalks = [
        {
          key: 'l',
          spine: [[81.0, 27.5, 4.0], [74.5, 68.0, 4.6], [65.0, 118.0, 4.8], [55.0, 169.0, 4.4]],
          nodes: [[77.8, 49.0], [71.5, 86.0], [63.5, 128.0]]
        },
        {
          key: 'r',
          spine: [[119.0, 27.5, 4.0], [125.5, 68.0, 4.6], [135.0, 118.0, 4.8], [145.0, 169.0, 4.4]],
          nodes: [[122.2, 49.0], [128.5, 86.0], [136.5, 128.0]]
        }
      ];

      /* 奥側の垂れ下がる笹の葉（濃い緑で立体感・左右下方へ大きく末広がり） */
      var backLeaves = [
        { x: 77.0, y: 44.0, len: 52.0, width: 12.2, angleDeg: 126, bend: -3.4 },
        { x: 71.0, y: 84.0, len: 66.0, width: 13.8, angleDeg: 132, bend: -3.8 },
        { x: 74.0, y: 66.0, len: 54.0, width: 11.8, angleDeg: 70, bend: 2.8 },
        { x: 123.0, y: 44.0, len: 52.0, width: 12.2, angleDeg: 54, bend: 3.4 },
        { x: 129.0, y: 84.0, len: 66.0, width: 13.8, angleDeg: 48, bend: 3.8 },
        { x: 126.0, y: 66.0, len: 54.0, width: 11.8, angleDeg: 110, bend: -2.8 }
      ];
      for (var bli = 0; bli < backLeaves.length; bli++) {
        var bl = backLeaves[bli];
        b.addPolygon({
          id: 'bamboo_leaf_back_' + bli,
          z: 0.14 + bli * 0.02,
          points: leafPolygon(bl),
          fill: PAL.bambooDark,
          fill2: PAL.leafDeep2,
          stroke: PAL.ink,
          strokeWidth: 1.65,
          material: 'foliage',
          inflate: 0.38,
          maxRadius: 7,
          textureAngle: bl.angleDeg * Math.PI / 180,
          inkRole: 'detail'
        });
      }

      /* 竹幹本体＋節リング＋縦光沢 */
      for (var si = 0; si < stalks.length; si++) {
        var st = stalks[si];
        var stalkRib = ribbonFromSpine(st.spine, { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
        b.addPolygon({
          id: 'stalk_' + st.key,
          z: 0.32 + si * 0.04,
          points: stalkRib.points,
          spine: stalkRib.spine,
          fill: PAL.bambooLight,
          fill2: PAL.bambooMid,
          stroke: PAL.ink,
          strokeWidth: 2.15,
          material: 'foliage',
          inflate: 0.58,
          maxRadius: 8,
          textureAngle: 1.57,
          inkRole: 'main'
        });

        /* 幹の明るいハイライト筋 */
        b.addPolyline({
          id: 'stalk_hi_' + st.key,
          z: 0.42 + si * 0.02,
          points: [
            [st.spine[0][0] - 1.6, 35.0],
            [st.spine[1][0] - 1.8, 72.0],
            [st.spine[2][0] - 1.8, 120.0],
            [st.spine[3][0] - 1.6, 160.0]
          ],
          taper: [0.6, 0.35],
          stroke: PAL.leafFresh,
          strokeWidth: 1.25,
          opacity: 0.78,
          material: 'foliage',
          carve: 0.30,
          inkRole: 'detail'
        });

        /* 竹の節リング */
        for (var ni = 0; ni < st.nodes.length; ni++) {
          var nd = st.nodes[ni];
          b.addPolygon({
            id: 'node_' + st.key + '_' + ni,
            z: 0.48 + si * 0.03 + ni * 0.01,
            points: roundedRectPolygon(nd[0] - 5.8, nd[1] - 1.8, 11.6, 3.6, 1.6, 18),
            fill: PAL.bambooDark,
            fill2: PAL.inkSoft,
            stroke: PAL.ink,
            strokeWidth: 1.1,
            material: 'foliage',
            inflate: 0.44,
            maxRadius: 5,
            textureAngle: 0,
            inkRole: 'detail'
          });
        }
      }

      /* 3) 手前の末広がりに垂れ下がる笹の葉群（上幅狭く下へハの字に大きく垂れる甲骨文シルエット） */
      var frontLeaves = [
        /* 左株から左右下方へハの字に垂れる主笹 */
        { x: 79.0, y: 34.0, len: 50.0, width: 11.5, angleDeg: 118, bend: -2.8, tone: 'fresh' },
        { x: 73.5, y: 66.0, len: 64.0, width: 13.5, angleDeg: 128, bend: -3.5, tone: 'mid' },
        { x: 65.5, y: 114.0, len: 62.0, width: 13.8, angleDeg: 136, bend: -3.6, tone: 'fresh' },
        { x: 78.0, y: 48.0, len: 52.0, width: 11.5, angleDeg: 74, bend: 2.5, tone: 'fresh' },
        { x: 69.5, y: 98.0, len: 48.0, width: 11.5, angleDeg: 66, bend: 2.4, tone: 'mid' },
        /* 右株から左右下方へハの字に垂れる主笹 */
        { x: 121.0, y: 34.0, len: 50.0, width: 11.5, angleDeg: 62, bend: 2.8, tone: 'fresh' },
        { x: 126.5, y: 66.0, len: 64.0, width: 13.5, angleDeg: 52, bend: 3.5, tone: 'mid' },
        { x: 134.5, y: 114.0, len: 62.0, width: 13.8, angleDeg: 44, bend: 3.6, tone: 'fresh' },
        { x: 122.0, y: 48.0, len: 52.0, width: 11.5, angleDeg: 106, bend: -2.5, tone: 'fresh' },
        { x: 130.5, y: 98.0, len: 48.0, width: 11.5, angleDeg: 114, bend: -2.4, tone: 'mid' }
      ];
      for (var fli = 0; fli < frontLeaves.length; fli++) {
        var fl = frontLeaves[fli];
        var isFresh = fl.tone === 'fresh';
        b.addPolygon({
          id: 'sasa_front_' + fli,
          z: 0.62 + fli * 0.025,
          points: leafPolygon(fl),
          fill: isFresh ? PAL.leafFresh : PAL.leafMid,
          fill2: isFresh ? PAL.bambooMid : PAL.leafDeep,
          stroke: PAL.ink,
          strokeWidth: 1.75,
          material: 'foliage',
          inflate: 0.42,
          maxRadius: 7,
          textureAngle: fl.angleDeg * Math.PI / 180,
          inkRole: 'main'
        });
        /* 笹葉の中央葉脈 */
        var rad = fl.angleDeg * Math.PI / 180;
        b.addPolyline({
          id: 'sasa_vein_' + fli,
          z: 0.84 + fli * 0.015,
          points: [
            [fl.x + Math.cos(rad) * 3.0, fl.y + Math.sin(rad) * 3.0],
            [fl.x + Math.cos(rad) * fl.len * 0.76, fl.y + Math.sin(rad) * fl.len * 0.76]
          ],
          taper: [0.85, 0.22],
          stroke: PAL.leafVein,
          strokeWidth: 0.9,
          opacity: 0.68,
          material: 'foliage',
          carve: -0.30,
          inkRole: 'detail'
        });
      }

      return b.shapes;
    }
  });

  /* --------------------------------------------------------------------------
   * 14. 田（象形・甲骨文原典）
   * 公式解説: あぜ道で四角く区切られた田んぼの形をそのままえがいた字
   * Stage 1 BBox: [20.9..179.1, 28.8..171.2] (158.2x142.4)
   * -------------------------------------------------------------------------- */
  P.registerChar('田', {
    meta: {
      grade: 1,
      group: 'nature',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: 'あぜ道で四角く区切られた田んぼの形をそのままえがいた字'
    },
    build: function () {
      var b = createBuilder('ta_');
      riceFieldRig(b, {
        x0: 21.5,
        y0: 29.5,
        x1: 178.5,
        y1: 170.5,
        border: 12.5,
        crossW: 12.0
      });
      return b.shapes;
    }
  });

  /* --------------------------------------------------------------------------
   * 15. 土（象形・甲骨文原典）
   * 公式解説: 地面の上に土をこんもりと盛り上げた形をかたどった字
   * Stage 1 BBox: [63.4..136.6, 24.4..175.6] (73.2x151.2)
   * -------------------------------------------------------------------------- */
  P.registerChar('土', {
    meta: {
      grade: 1,
      group: 'nature',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '地面の上に土をこんもりと盛り上げた形をかたどった字'
    },
    build: function (opts) {
      var seed = (opts && opts.seed) || 115;
      var b = createBuilder('tsuchi_');

      /* 1) 大地の接地影（glow） */
      b.addPolygon({
        id: 'soil_shadow',
        z: 0.03,
        points: ellipsePolygon(100.0, 173.0, 42.0, 8.0, 0, 26),
        fill: PAL.earthShadow,
        fill2: PAL.earthDark,
        opacity: 0.24,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.14,
        maxRadius: 12,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 2) 神聖な盛り土（甲骨文「土」の中腹ふっくらこんもりした土塊：x=72..129, y=25..160） */
      var moundPts = sampleClosedSpline([
        [79.0, 158.0],
        [73.5, 114.0],
        [76.0, 68.0],
        [87.5, 36.0],
        [100.5, 25.0],
        [113.5, 36.0],
        [125.0, 68.0],
        [127.5, 114.0],
        [122.0, 158.0],
        [100.5, 162.0]
      ], 4);
      b.addPolygon({
        id: 'sacred_mound',
        z: 0.18,
        points: moundPts,
        spine: [
          [100.5, 32.0, 10.5],
          [100.5, 76.0, 18.5],
          [100.5, 124.0, 20.0],
          [100.5, 154.0, 22.0]
        ],
        fill: PAL.earthMid,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 2.45,
        material: 'wood',
        inflate: 0.70,
        maxRadius: 20,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 盛り土の陽向斜面（左側ハイライト） */
      b.addPolygon({
        id: 'mound_lit',
        z: 0.28,
        points: sampleClosedSpline([
          [82.5, 150.0],
          [84.0, 108.0],
          [85.5, 66.0],
          [92.0, 37.5],
          [100.0, 30.5],
          [98.0, 86.0],
          [96.0, 150.0]
        ], 4),
        fill: PAL.earthLight,
        fill2: PAL.earthMid,
        opacity: 0.78,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.34,
        maxRadius: 11,
        textureAngle: 1.57,
        inkRole: 'detail'
      });

      /* 盛り土の右側濃い陰影 */
      b.addPolygon({
        id: 'mound_shade',
        z: 0.34,
        points: sampleClosedSpline([
          [105.0, 38.0],
          [114.0, 56.0],
          [118.0, 102.0],
          [120.5, 152.0],
          [103.0, 154.0],
          [104.5, 92.0]
        ], 4),
        fill: PAL.earthDark,
        fill2: PAL.woodDark,
        opacity: 0.48,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.26,
        maxRadius: 10,
        textureAngle: 1.57,
        inkRole: 'detail'
      });

      /* 3) 下辺のどっしりした地面の土台（x=64..136, y=152..175） */
      var basePts = sampleClosedSpline([
        [64.0, 166.0],
        [72.0, 154.0],
        [100.0, 151.5],
        [128.0, 154.0],
        [136.0, 166.0],
        [131.0, 174.8],
        [100.0, 175.0],
        [69.0, 174.8]
      ], 4);
      b.addPolygon({
        id: 'ground_base',
        z: 0.46,
        points: basePts,
        fill: PAL.earthDark,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.35,
        material: 'wood',
        inflate: 0.56,
        maxRadius: 12,
        textureAngle: 0,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'ground_top_strip',
        z: 0.52,
        points: sampleClosedSpline([
          [71.0, 160.0],
          [100.0, 155.0],
          [129.0, 160.0],
          [120.0, 164.0],
          [100.0, 162.0],
          [80.0, 164.0]
        ], 4),
        fill: PAL.earthLight,
        fill2: PAL.earthMid,
        opacity: 0.72,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.24,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 4) 地層の陰影カーブ・土塊・小石アクセント */
      var strata = [
        [[84.0, 68.0], [100.5, 64.0], [116.5, 68.0]],
        [[82.0, 102.0], [100.5, 98.5], [118.0, 102.5]],
        [[80.5, 134.0], [100.5, 131.0], [119.5, 134.5]]
      ];
      for (var sti = 0; sti < strata.length; sti++) {
        b.addPolyline({
          id: 'strata_' + sti,
          z: 0.62 + sti * 0.04,
          points: sampleOpenSpline(strata[sti], 4),
          taper: [0.45, 0.45],
          stroke: PAL.woodDark,
          strokeWidth: 1.25,
          opacity: 0.68,
          material: 'wood',
          carve: -0.35,
          inkRole: 'detail'
        });
      }

      /* 土中の小さな石粒 */
      var clods = [
        { cx: 92.0, cy: 84.0, rx: 4.0, ry: 3.0 },
        { cx: 109.0, cy: 118.0, rx: 4.6, ry: 3.2 },
        { cx: 88.0, cy: 146.0, rx: 3.8, ry: 2.6 },
        { cx: 114.0, cy: 164.0, rx: 4.2, ry: 2.6 }
      ];
      for (var cli = 0; cli < clods.length; cli++) {
        var cl = clods[cli];
        b.addPolygon({
          id: 'soil_clod_' + cli,
          z: 0.76 + cli * 0.025,
          points: organicBlob({ cx: cl.cx, cy: cl.cy, rx: cl.rx, ry: cl.ry, points: 18, seed: seed + 12 + cli }),
          fill: cli % 2 === 0 ? PAL.stoneMid : PAL.earthLight,
          fill2: PAL.earthDark,
          stroke: PAL.inkSoft,
          strokeWidth: 0.95,
          material: 'wood',
          inflate: 0.36,
          maxRadius: 4,
          textureAngle: 0,
          inkRole: 'detail'
        });
      }

      /* 根元の小さな草芽 2 枚（大地らしさの添え） */
      b.addPolygon({
        id: 'base_sprout_l',
        z: 0.90,
        points: leafPolygon({ x: 74.0, y: 156.0, len: 10.5, width: 4.6, angleDeg: -124, bend: -1.0 }),
        fill: PAL.leafMid,
        fill2: PAL.leafDeep,
        stroke: PAL.inkSoft,
        strokeWidth: 0.95,
        material: 'foliage',
        inflate: 0.28,
        maxRadius: 4,
        textureAngle: -2.1,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'base_sprout_r',
        z: 0.92,
        points: leafPolygon({ x: 126.0, y: 156.0, len: 10.5, width: 4.6, angleDeg: -56, bend: 1.0 }),
        fill: PAL.leafFresh,
        fill2: PAL.leafMid2,
        stroke: PAL.inkSoft,
        strokeWidth: 0.95,
        material: 'foliage',
        inflate: 0.28,
        maxRadius: 4,
        textureAngle: -1.0,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* --------------------------------------------------------------------------
   * 16. 天（指事・甲骨文原典）
   * 公式解説: 正面に立つ人の頭のてっぺんを示し、そこから頭上の広い空を表した字
   * Stage 1 BBox: [61.9..138.1, 24.5..175.6] (76.2x151.1)
   * -------------------------------------------------------------------------- */
  P.registerChar('天', {
    meta: {
      grade: 1,
      group: 'nature',
      kind: 'ideograph',
      stage1Label: '甲骨文',
      officialMemo: '正面に立つ人の頭のてっぺんを示し、そこから頭上の広い空を表した字'
    },
    build: function (opts) {
      var seed = (opts && opts.seed) || 116;
      var b = createBuilder('ten_');

      /* 1) 頭上の天空グロー（glow） */
      b.addPolygon({
        id: 'sky_canopy_glow',
        z: 0.03,
        points: organicBlob({ cx: 100.0, cy: 33.0, rx: 46.0, ry: 16.0, points: 28, seed: seed + 1 }),
        fill: PAL.skyLight,
        fill2: PAL.goldHi,
        opacity: 0.28,
        stroke: null,
        strokeWidth: 0,
        material: 'cloth',
        inflate: 0.14,
        maxRadius: 14,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 2) 下部の正面に立つ人物「大」（[63..137, 45..175]） */
      frontStandingPersonRig(b, {
        cx: 100.0,
        headTopY: 45.0,
        footY: 175.0,
        armSpan: 36.5,
        legSpan: 25.0,
        zBase: 0.10,
        zSpan: 0.62
      });

      /* 3) 頭上に輝く天空の天蓋バー（[64..136, 25..39]、指事の強調印） */
      var canopyRib = ribbonFromSpine([
        [67.5, 33.5, 5.2],
        [84.0, 30.8, 5.8],
        [100.0, 29.8, 6.2],
        [116.0, 30.8, 5.8],
        [132.5, 33.5, 5.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'sky_bar_main',
        z: 0.76,
        points: canopyRib.points,
        spine: canopyRib.spine,
        fill: PAL.skyLight,
        fill2: PAL.skyMid,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'cloth',
        inflate: 0.54,
        maxRadius: 10,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 天蓋バーの上を彩る光の雲縁 */
      b.addPolyline({
        id: 'sky_bar_glint',
        z: 0.84,
        points: sampleOpenSpline([[72.0, 29.5], [100.0, 26.8], [128.0, 29.5]], 4),
        taper: [0.35, 0.35],
        stroke: PAL.white,
        strokeWidth: 1.5,
        opacity: 0.88,
        material: 'gold',
        carve: 0.36,
        inkRole: 'detail'
      });

      /* 頭のてっぺん・天頂を示す金色の太陽印（指事ポイント） */
      b.addPolygon({
        id: 'sky_crown_gem',
        z: 0.90,
        points: circlePolygon(100.0, 31.5, 5.2, 22),
        fill: PAL.gold,
        fill2: PAL.sunCoral,
        stroke: PAL.ink,
        strokeWidth: 1.45,
        material: 'gold',
        inflate: 0.56,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'sky_crown_core',
        z: 0.94,
        points: circlePolygon(99.2, 30.6, 2.2, 16),
        fill: PAL.goldCore,
        fill2: PAL.white,
        stroke: null,
        strokeWidth: 0,
        material: 'gold',
        inflate: 0.24,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* --------------------------------------------------------------------------
   * 17. 日（象形・金文原典）
   * 公式解説: 空にかがやく太陽を、丸い輪と中の線でえがいた字
   * Stage 1 BBox: [34.5..166.9, 44.9..156.1] (132.4x111.1)
   * -------------------------------------------------------------------------- */
  P.registerChar('日', {
    meta: {
      grade: 1,
      group: 'nature',
      kind: 'pictograph',
      stage1Label: '金文',
      officialMemo: '空にかがやく太陽を、丸い輪と中の線でえがいた字'
    },
    build: function () {
      var b = createBuilder('nichi_');
      sunOvalRig(b, {
        cx: 100.5,
        cy: 100.5,
        rx: 46.5,
        ry: 40.0,
        rayRx: 66.0,
        rayRy: 55.0,
        rayCount: 12,
        barCore: true,
        zBase: 0.04,
        zSpan: 0.90,
        idPrefix: 'sun_'
      });
      return b.shapes;
    }
  });

  /* --------------------------------------------------------------------------
   * 18. 木（象形・甲骨文原典・先行移植済を維持）
   * 公式解説: 大地に根をはり、枝を左右に広げて立つ木の形をかたどった字
   * -------------------------------------------------------------------------- */
  P.registerChar('木', {
    meta: {
      grade: 1,
      group: 'nature',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '大地に根をはり、枝を左右に広げて立つ木の形をかたどった字'
    },
    build: function (opts) {
      var b = createBuilder('ki_');
      rigs.treeRig(b, { seed: (opts && opts.seed) || 701 });
      return b.shapes;
    }
  });

  /* --------------------------------------------------------------------------
   * 19. 夕（象形・甲骨文原典）
   * 公式解説: 夕暮れの空にかかる、細い三日月の形をかたどった字
   * Stage 1 BBox: [59.0..141.0, 26.8..173.2] (81.9x146.4)
   * -------------------------------------------------------------------------- */
  P.registerChar('夕', {
    meta: {
      grade: 1,
      group: 'nature',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '夕暮れの空にかかる、細い三日月の形をかたどった字'
    },
    build: function (opts) {
      var b = createBuilder('yuu_');
      crescentMoonRig(b, {
        seed: (opts && opts.seed) || 119,
        evening: true,
        topTip: [60.5, 28.0],
        botTip: [69.0, 172.5],
        outerUpper: [119.0, 48.0],
        outerMid: [140.0, 96.0],
        outerLower: [122.0, 146.0],
        innerUpper: [95.0, 62.0],
        innerMid: [106.5, 98.0],
        innerLower: [96.0, 136.0]
      });
      return b.shapes;
    }
  });

  /* --------------------------------------------------------------------------
   * 20. 林（会意・甲骨文原典）
   * 公式解説: 二つの木を左右に並べて、木がたくさん集まる林を表す字
   * Stage 1 BBox: [28.7..171.3, 23.1..177.0] (142.7x153.9)
   * -------------------------------------------------------------------------- */
  P.registerChar('林', {
    meta: {
      grade: 1,
      group: 'nature',
      kind: 'compound',
      stage1Label: '甲骨文',
      officialMemo: '二つの木を左右に並べて、木がたくさん集まる林を表す字'
    },
    build: function (opts) {
      var seed = (opts && opts.seed) || 120;
      var b = createBuilder('hayashi_');

      /* 二本の木を結ぶ木立の下草グロー */
      b.addPolygon({
        id: 'grove_floor_glow',
        z: 0.02,
        points: organicBlob({ cx: 100.0, cy: 171.0, rx: 74.0, ry: 11.0, points: 30, seed: seed + 1 }),
        fill: PAL.leafDeep,
        fill2: PAL.earthShadow,
        opacity: 0.22,
        stroke: null,
        strokeWidth: 0,
        material: 'foliage',
        inflate: 0.14,
        maxRadius: 14,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 左の木（[29..94, 24..175]） */
      var leftTree = fitSceneToRect(
        buildCompactTreeScene(seed + 13, 1),
        [29.5, 24.0, 94.0, 175.5],
        { idPrefix: 'hayashi_l_', zRange: [0.08, 0.50] }
      );
      /* 右の木（[96..171, 26..176]） */
      var rightTree = fitSceneToRect(
        buildCompactTreeScene(seed + 29, 2),
        [96.0, 26.5, 170.5, 176.5],
        { idPrefix: 'hayashi_r_', zRange: [0.52, 0.96] }
      );

      b.addShapes(leftTree.shapes);
      b.addShapes(rightTree.shapes);
      return b.shapes;
    }
  });
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
