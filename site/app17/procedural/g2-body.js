/* ============================================================================
 * 漢字の成り立ち（app17）小 2 プロシージャル造形：からだ・ことば（g2-body.js）
 * ----------------------------------------------------------------------------
 * 担当（からだ・ことば 26 字）:
 *   顔・首・心・体・色・形・声・長・高・太・丸・少・多・思・考・知・言・語・計・記・
 *   読・話・答・聞・教・算
 * - すべて公式解説と Stage 1 古文字の実測 BBox・空間配置から一から造形
 * - 形声赤青 2 部品分離 8 字（顔・形・語・記・読・話・答・聞）は phonoParts 登録
 * - 単色古文字 18 字（体 を含む）は単一シーン build 登録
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

  /* 補助パレット（全 8 画風で映える古代和紙図鑑トーン） */
  var EXTRA = {
    boneLight: '#f6eedc',
    boneMid: '#dccdb0',
    boneDark: '#a59272',
    meatRed: '#c84b3e',
    meatDeep: '#8e2b22',
    meatMarb: '#f7e6d6',
    meatFat: '#ebd2bc',
    tileLight: '#6e7e86',
    tileMid: '#4c5b63',
    tileDark: '#303b42',
    jadeLight: '#a6dcc1',
    jadeDeep: '#2e6a52',
    silverHair: '#e8e5dc',
    silverHair2: '#b6b2a6',
    silverHairHi: '#fbfaf5',
    stoneSound: '#7b929d',
    stoneSound2: '#4b5f6a',
    stoneSoundHi: '#b6c9d1',
    bloodHi: '#f49a7c',
    arteryBlue: '#4f7aa0',
    arteryBlue2: '#2d4e6d',
    sandLight: '#e0c69a',
    sandMid: '#b59262',
    sandDark: '#7c5d37',
    sandHi: '#f7ebd2',
    bronzeHi: '#d3dfe4',
    bronzeMid: '#687980',
    bronzeDark: '#3d494f',
    vermilionHi: '#e6785c'
  };

  /* 共通小補助：指定ボックスへ既存リグを収めてビルダーへ追加する */
  function addFittedRig(b, rigFn, idPrefix, box, rigOpts, fitOpts) {
    var shapes = R.buildWithBox(rigFn, idPrefix, box, rigOpts || {}, Object.assign({
      keepAspect: false,
      maxStretch: 1.48
    }, fitOpts || {}));
    b.addShapes(shapes);
  }

  /* 共通小補助：ビルダー内シェイプ全体を目標 BBox に微調整フィットして返す */
  function finalizeFitted(b, box, fitOpts) {
    return R.fitShapesToBox(b.shapes, box, Object.assign({
      keepAspect: false,
      maxStretch: 1.28
    }, fitOpts || {}));
  }

  /* ローカル共通部品：両手を挙げて学ぶ小さな子ども「子」（教で使用） */
  function drawChildInBox(b, pfx, box, zRange) {
    var tb = createBuilder(pfx);
    var cx = 100;

    /* 学びに応えて上へ高く挙げた左右の腕 */
    var armL = ribbonFromSpine([
      [cx - 12, 84, 7.6],
      [cx - 32, 72, 6.6],
      [cx - 48, 48, 5.2]
    ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
    tb.addPolygon({
      id: 'arm_l', z: 0.20, points: armL.points, spine: armL.spine,
      fill: PAL.clothWarm, fill2: PAL.clothWarm2, stroke: PAL.ink, strokeWidth: 2.2,
      material: 'cloth', inflate: 0.54, maxRadius: 9, textureAngle: 2.4, inkRole: 'main'
    });
    var armR = ribbonFromSpine([
      [cx + 12, 84, 7.6],
      [cx + 32, 72, 6.6],
      [cx + 48, 48, 5.2]
    ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
    tb.addPolygon({
      id: 'arm_r', z: 0.22, points: armR.points, spine: armR.spine,
      fill: PAL.clothWarm, fill2: PAL.clothWarm2, stroke: PAL.ink, strokeWidth: 2.2,
      material: 'cloth', inflate: 0.54, maxRadius: 9, textureAngle: 0.74, inkRole: 'main'
    });

    /* 高く挙げた両手 */
    tb.addPolygon({
      id: 'hand_l', z: 0.28, points: circlePolygon(cx - 50, 44, 6.8, 18),
      fill: PAL.skin, fill2: PAL.skin2, stroke: PAL.ink, strokeWidth: 1.8,
      material: 'skin', inflate: 0.50, maxRadius: 6, textureAngle: 0, inkRole: 'main'
    });
    tb.addPolygon({
      id: 'hand_r', z: 0.30, points: circlePolygon(cx + 50, 44, 6.8, 18),
      fill: PAL.skin, fill2: PAL.skin2, stroke: PAL.ink, strokeWidth: 1.8,
      material: 'skin', inflate: 0.50, maxRadius: 6, textureAngle: 0, inkRole: 'main'
    });

    /* おくるみ・古代着物の胴体 */
    var bodyPts = sampleClosedSpline([
      [cx - 17, 74], [cx + 17, 74],
      [cx + 22, 114], [cx + 14, 158],
      [cx, 174], [cx - 14, 158], [cx - 22, 114]
    ], 4);
    tb.addPolygon({
      id: 'body', z: 0.40, points: bodyPts,
      spine: [[cx, 80, 14], [cx, 122, 17], [cx, 162, 9]],
      fill: PAL.cloth, fill2: PAL.cloth2, stroke: PAL.ink, strokeWidth: 2.3,
      material: 'cloth', inflate: 0.66, maxRadius: 15, textureAngle: 1.57, inkRole: 'main'
    });

    /* 腰帯と襟線 */
    var sash = ribbonFromSpine([
      [cx - 20, 116, 4.2], [cx, 119, 4.6], [cx + 20, 116, 4.2]
    ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
    tb.addPolygon({
      id: 'sash', z: 0.50, points: sash.points,
      fill: PAL.gold, fill2: PAL.gold2, stroke: PAL.ink, strokeWidth: 1.5,
      material: 'gold', inflate: 0.42, maxRadius: 6, textureAngle: 0, inkRole: 'detail'
    });
    tb.addPolyline({
      id: 'collar', z: 0.54, points: [[cx - 10, 77], [cx, 91], [cx + 10, 77]],
      taper: [0.85, 0.85], stroke: PAL.clothTrim, strokeWidth: 2.0,
      opacity: 0.92, material: 'cloth', carve: 0.28, inkRole: 'detail'
    });

    /* 大きな丸頭と結い髪（図鑑調・キャラ顔なし） */
    tb.addPolygon({
      id: 'head', z: 0.64, points: ellipsePolygon(cx, 48, 22, 21, 0, 26),
      fill: PAL.skin, fill2: PAL.skin2, stroke: PAL.ink, strokeWidth: 2.2,
      material: 'skin', inflate: 0.72, maxRadius: 16, textureAngle: 0, inkRole: 'main'
    });
    var hairPts = sampleClosedSpline([
      [cx - 22, 46], [cx - 18, 29], [cx, 24],
      [cx + 18, 29], [cx + 22, 46], [cx + 14, 38],
      [cx, 35], [cx - 14, 38]
    ], 4);
    tb.addPolygon({
      id: 'hair', z: 0.74, points: hairPts,
      fill: PAL.hair, fill2: PAL.hair2, stroke: PAL.ink, strokeWidth: 1.9,
      material: 'hair', inflate: 0.54, maxRadius: 10, textureAngle: 0, inkRole: 'main'
    });
    tb.addPolygon({
      id: 'hair_tuft', z: 0.80, points: ellipsePolygon(cx, 23, 8.5, 5.5, 0, 18),
      fill: PAL.hair, fill2: PAL.hair2, stroke: PAL.ink, strokeWidth: 1.6,
      material: 'hair', inflate: 0.48, maxRadius: 6, textureAngle: 0, inkRole: 'detail'
    });

    b.addShapes(R.fitShapesToBox(tb.shapes, box, {
      keepAspect: false, maxStretch: 1.48, zRange: zRange || [0.30, 0.70]
    }));
  }

  /* ==========================================================================
   * 1. 顔（形声：頁[semantic] ＋ 彦[phonetic]）
   * Stage 1 全体: [56.9, 25.7, 143.0, 174.4]
   * semantic[頁]: [93.5, 35.6, 143.0, 174.4]
   * phonetic[彦]: [56.9, 25.7, 98.0, 167.9]
   * ========================================================================== */
  P.registerChar('顔', {
    meta: {
      grade: 2,
      group: 'body',
      kind: 'phono',
      stage1Label: '小篆',
      officialMemo: '頭と顔を表す『頁』と、美しい文様で飾った『彦』を合わせた字'
    },
    phonoParts: function () {
      /* 意符「頁」：頭と顔を強調したひざまずく人 */
      var semB = createBuilder('kao_sem_');
      addFittedRig(semB, R.headPageRig, 'pg_', [93.5, 35.6, 143.0, 174.4], {}, {
        keepAspect: false, maxStretch: 1.68, zRange: [0.16, 0.86]
      });
      /* 額の冠飾り・帯の引き締めディテール */
      semB.addPolygon({
        id: 'brow_ornament', z: 0.90,
        points: ellipsePolygon(109.0, 56.0, 4.2, 2.8, -0.15, 18),
        fill: PAL.gold, fill2: PAL.gold2, stroke: PAL.ink, strokeWidth: 1.2,
        material: 'gold', inflate: 0.42, maxRadius: 4, textureAngle: 0, inkRole: 'detail'
      });
      semB.addPolyline({
        id: 'cheek_line', z: 0.94,
        points: sampleOpenSpline([[102.0, 96.0], [111.0, 102.0], [122.0, 99.0]], 3),
        taper: [0.65, 0.35], stroke: PAL.earthMid, strokeWidth: 1.0,
        opacity: 0.65, material: 'skin', carve: -0.25, inkRole: 'detail'
      });

      /* 音符「彦」：冠飾り・崖枠（厂）と美しい三筋の文様（彡） */
      var phoB = createBuilder('kao_pho_');
      /* 上部：美しい冠飾り（文の額飾り） */
      phoB.addPolygon({
        id: 'crest_top', z: 0.22,
        points: teardropPolygon({ cx: 79.0, cy: 33.0, rx: 4.5, ry: 7.0, rotDeg: 0, points: 18 }),
        fill: PAL.gold, fill2: PAL.gold2, stroke: PAL.ink, strokeWidth: 1.6,
        material: 'gold', inflate: 0.50, maxRadius: 5, textureAngle: 1.57, inkRole: 'main'
      });
      var crestBar = ribbonFromSpine([
        [61.0, 44.0, 3.4], [79.0, 42.0, 3.8], [96.0, 44.0, 3.4]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'crest_bar', z: 0.28, points: crestBar.points, spine: crestBar.spine,
        fill: PAL.gold, fill2: PAL.gold2, stroke: PAL.ink, strokeWidth: 1.7,
        material: 'gold', inflate: 0.44, maxRadius: 6, textureAngle: 0, inkRole: 'main'
      });
      var crestCrossL = ribbonFromSpine([
        [67.0, 48.0, 2.8], [78.0, 60.0, 3.0], [89.0, 72.0, 2.6]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'crest_x_l', z: 0.34, points: crestCrossL.points, spine: crestCrossL.spine,
        fill: PAL.vermilion, fill2: PAL.vermilion2, stroke: PAL.ink, strokeWidth: 1.5,
        material: 'cloth', inflate: 0.40, maxRadius: 5, textureAngle: 0.8, inkRole: 'main'
      });
      var crestCrossR = ribbonFromSpine([
        [91.0, 48.0, 2.8], [80.0, 60.0, 3.0], [69.0, 72.0, 2.6]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'crest_x_r', z: 0.36, points: crestCrossR.points, spine: crestCrossR.spine,
        fill: PAL.vermilion, fill2: PAL.vermilion2, stroke: PAL.ink, strokeWidth: 1.5,
        material: 'cloth', inflate: 0.40, maxRadius: 5, textureAngle: 2.3, inkRole: 'main'
      });

      /* 中段〜左下：崖枠（厂） */
      var cliffTop = ribbonFromSpine([
        [62.0, 79.0, 4.0], [79.0, 77.5, 4.4], [96.0, 79.0, 3.8]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'cliff_top', z: 0.44, points: cliffTop.points, spine: cliffTop.spine,
        fill: PAL.stoneLight, fill2: PAL.stoneMid, stroke: PAL.ink, strokeWidth: 1.8,
        material: 'wood', inflate: 0.42, maxRadius: 6, textureAngle: 0, inkRole: 'main'
      });
      var cliffSide = ribbonFromSpine([
        [64.5, 80.0, 4.2], [63.5, 114.0, 4.0], [61.0, 146.0, 3.4], [58.5, 165.0, 2.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.8 });
      phoB.addPolygon({
        id: 'cliff_side', z: 0.48, points: cliffSide.points, spine: cliffSide.spine,
        fill: PAL.stoneLight, fill2: PAL.stoneDark, stroke: PAL.ink, strokeWidth: 1.9,
        material: 'wood', inflate: 0.44, maxRadius: 7, textureAngle: 1.62, inkRole: 'main'
      });

      /* 下段：美しい三筋の文様（彡） */
      var strokes = [
        { id: 'pat_1', pts: [[93.5, 92.0, 3.4], [83.5, 102.0, 3.0], [72.0, 112.0, 1.8]], c1: PAL.vermilion, c2: PAL.vermilion2, z: 0.58 },
        { id: 'pat_2', pts: [[95.0, 114.0, 3.6], [84.0, 126.0, 3.2], [71.5, 138.0, 1.9]], c1: PAL.gold, c2: PAL.gold2, z: 0.64 },
        { id: 'pat_3', pts: [[96.5, 137.0, 3.8], [84.5, 151.0, 3.2], [70.5, 164.0, 1.9]], c1: PAL.cloth, c2: PAL.cloth2, z: 0.70 }
      ];
      for (var i = 0; i < strokes.length; i++) {
        var st = strokes[i];
        var rb = ribbonFromSpine(st.pts, { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 3.0 });
        phoB.addPolygon({
          id: st.id, z: st.z, points: rb.points, spine: rb.spine,
          fill: st.c1, fill2: st.c2, stroke: PAL.ink, strokeWidth: 1.75,
          material: i === 1 ? 'gold' : 'cloth', inflate: 0.48, maxRadius: 6, textureAngle: 2.35, inkRole: 'main'
        });
        phoB.addPolyline({
          id: st.id + '_hi', z: st.z + 0.03,
          points: [[st.pts[0][0] - 1.5, st.pts[0][1] + 1.0], [st.pts[1][0], st.pts[1][1] - 0.5]],
          taper: [0.7, 0.25], stroke: PAL.white, strokeWidth: 0.9,
          opacity: 0.72, material: 'feather', carve: 0.25, inkRole: 'detail'
        });
      }

      return [
        { role: 'semantic', part: '頁', scene: semB.shapes },
        { role: 'phonetic', part: '彦', scene: phoB.shapes }
      ];
    }
  });

  /* ==========================================================================
   * 2. 首（象形 / 単一シーン：頭頂の 3 本髪束＋大きく強調された横長の目玉をもつ正面頭部）
   * Stage 1 BBox: [52.8, 23.8, 147.3, 176.3]
   * ========================================================================== */
  P.registerChar('首', {
    meta: {
      grade: 2,
      group: 'body',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '頭頂から立ち上がる三本の髪束と、大きく強調された目を描いた人の頭部のかたち'
    },
    build: function () {
      var b = createBuilder('kubi_');

      /* 顎下の最小限の首元影（甲骨文「首」下端の絞り込みを支える） */
      var neckBase = sampleClosedSpline([
        [84.0, 156.0], [116.0, 156.0], [114.0, 174.5],
        [100.0, 176.0], [86.0, 174.5]
      ], 4);
      b.addPolygon({
        id: 'neck_base', z: 0.14, points: neckBase,
        fill: PAL.skin2, fill2: PAL.earthMid, stroke: PAL.ink, strokeWidth: 1.9,
        material: 'skin', inflate: 0.44, maxRadius: 10, textureAngle: 1.57, inkRole: 'detail'
      });

      /* 頭頂から上へ 3 本力強く立ち上がる髪束（甲骨文「首」上部の三房の髪） */
      var hairTufts = [
        { id: 'hair_l', pts: [[80.0, 74.0, 8.6], [68.0, 50.0, 8.2], [58.0, 29.0, 4.4]], z: 0.24 },
        { id: 'hair_c', pts: [[100.0, 70.0, 9.8], [99.0, 46.0, 9.2], [101.0, 24.5, 4.8]], z: 0.28 },
        { id: 'hair_r', pts: [[120.0, 74.0, 8.6], [132.0, 50.0, 8.2], [142.0, 29.0, 4.4]], z: 0.26 }
      ];
      for (var hi = 0; hi < hairTufts.length; hi++) {
        var ht = hairTufts[hi];
        var hrb = ribbonFromSpine(ht.pts, { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 4.8 });
        b.addPolygon({
          id: ht.id, z: ht.z, points: hrb.points, spine: hrb.spine,
          fill: PAL.hair, fill2: PAL.hair2, stroke: PAL.ink, strokeWidth: 2.2,
          material: 'hair', inflate: 0.60, maxRadius: 11, textureAngle: 1.57, inkRole: 'main'
        });
      }

      /* 正面頭部の両脇に控えめに添える左右の耳 */
      b.addPolygon({
        id: 'ear_l', z: 0.30, points: ellipsePolygon(57.5, 118.0, 6.2, 13.0, -0.08, 18),
        fill: PAL.skin, fill2: PAL.skin2, stroke: PAL.ink, strokeWidth: 1.85,
        material: 'skin', inflate: 0.48, maxRadius: 6, textureAngle: 1.57, inkRole: 'detail'
      });
      b.addPolygon({
        id: 'ear_r', z: 0.31, points: ellipsePolygon(142.5, 118.0, 6.2, 13.0, 0.08, 18),
        fill: PAL.skin, fill2: PAL.skin2, stroke: PAL.ink, strokeWidth: 1.85,
        material: 'skin', inflate: 0.48, maxRadius: 6, textureAngle: 1.57, inkRole: 'detail'
      });

      /* 象徴的な正面頭部輪郭（上が広く顎先へ端正に収束する甲骨文「首」の頭形） */
      var headPts = sampleClosedSpline([
        [63.0, 78.0], [100.0, 68.0], [137.0, 78.0],
        [143.0, 116.0], [132.0, 148.0], [100.0, 169.0],
        [68.0, 148.0], [57.0, 116.0]
      ], 5);
      b.addPolygon({
        id: 'head_contour', z: 0.38, points: headPts,
        spine: [[100.0, 78.0, 29.0], [100.0, 118.0, 35.0], [100.0, 156.0, 18.0]],
        fill: PAL.skin, fill2: PAL.skin2, stroke: PAL.ink, strokeWidth: 2.45,
        material: 'skin', inflate: 0.72, maxRadius: 24, textureAngle: 1.57, inkRole: 'main'
      });

      /* 生え際の髪冠と横一文字の額帯・髪飾り（甲骨文の額の横画に対応） */
      var hairCrown = sampleClosedSpline([
        [59.0, 84.0], [72.0, 63.0], [100.0, 58.0],
        [128.0, 63.0], [141.0, 84.0], [122.0, 77.0],
        [100.0, 74.5], [78.0, 77.0]
      ], 4);
      b.addPolygon({
        id: 'hair_crown', z: 0.46, points: hairCrown,
        fill: PAL.hair, fill2: PAL.hair2, stroke: PAL.ink, strokeWidth: 2.1,
        material: 'hair', inflate: 0.56, maxRadius: 11, textureAngle: 0, inkRole: 'main'
      });
      var hairBand = ribbonFromSpine([
        [63.0, 72.0, 3.6], [100.0, 68.5, 4.0], [137.0, 72.0, 3.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'hair_band', z: 0.52, points: hairBand.points, spine: hairBand.spine,
        fill: PAL.vermilion, fill2: PAL.vermilion2, stroke: PAL.ink, strokeWidth: 1.6,
        material: 'cloth', inflate: 0.44, maxRadius: 6, textureAngle: 0, inkRole: 'main'
      });
      b.addPolygon({
        id: 'hair_ornament', z: 0.56, points: ellipsePolygon(100.0, 68.5, 7.2, 4.6, 0, 18),
        fill: PAL.gold, fill2: PAL.gold2, stroke: PAL.ink, strokeWidth: 1.4,
        material: 'gold', inflate: 0.52, maxRadius: 5, textureAngle: 0, inkRole: 'detail'
      });

      /* 顔中央いっぱいに大きく強調された横長の目玉（甲骨文「首」の象徴的目玉） */
      var eyeOuter = sampleClosedSpline([
        [63.5, 118.0], [80.0, 99.0], [100.0, 94.5], [120.0, 99.0],
        [136.5, 118.0], [120.0, 136.0], [100.0, 141.0], [80.0, 136.0]
      ], 5);
      b.addPolygon({
        id: 'eye_sclera', z: 0.62, points: eyeOuter,
        fill: PAL.paper, fill2: PAL.birdBelly2, stroke: PAL.ink, strokeWidth: 2.35,
        material: 'feather', inflate: 0.54, maxRadius: 15, textureAngle: 0, inkRole: 'main'
      });

      /* 明確な上下まぶた帯（象徴的な目輪郭をくっきり縁取る） */
      var lidTop = ribbonFromSpine([
        [63.5, 117.0, 2.2], [82.0, 99.5, 3.4], [100.0, 95.0, 3.8], [118.0, 99.5, 3.4], [136.5, 117.0, 2.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'eyelid_top', z: 0.66, points: lidTop.points, spine: lidTop.spine,
        fill: PAL.hair, fill2: PAL.inkDeep, stroke: PAL.ink, strokeWidth: 1.35,
        material: 'hair', inflate: 0.40, maxRadius: 6, textureAngle: 0, inkRole: 'main'
      });
      var lidBot = ribbonFromSpine([
        [66.0, 120.0, 1.8], [84.0, 135.5, 2.5], [100.0, 140.5, 2.8], [116.0, 135.5, 2.5], [134.0, 120.0, 1.8]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'eyelid_bot', z: 0.68, points: lidBot.points, spine: lidBot.spine,
        fill: PAL.earthMid, fill2: PAL.woodDark, stroke: PAL.ink, strokeWidth: 1.25,
        material: 'skin', inflate: 0.34, maxRadius: 5, textureAngle: 0, inkRole: 'detail'
      });

      /* 大きな丸い虹彩・黒目・瞳光 */
      b.addPolygon({
        id: 'eye_iris', z: 0.72, points: circlePolygon(100.0, 118.0, 15.2, 26),
        fill: PAL.woodDark, fill2: PAL.hair2, stroke: PAL.inkDeep, strokeWidth: 1.8,
        material: 'hair', inflate: 0.62, maxRadius: 12, textureAngle: 0, inkRole: 'main'
      });
      b.addPolygon({
        id: 'eye_pupil', z: 0.77, points: circlePolygon(100.0, 118.0, 8.0, 22),
        fill: PAL.hair2, fill2: PAL.inkDeep, stroke: null, strokeWidth: 0,
        material: 'hair', inflate: 0.46, maxRadius: 7, textureAngle: 0, inkRole: 'main'
      });
      b.addPolygon({
        id: 'eye_glint_main', z: 0.82, points: circlePolygon(95.0, 112.5, 3.2, 16),
        fill: PAL.white, fill2: PAL.paper, stroke: null, strokeWidth: 0,
        material: 'feather', inflate: 0.16, maxRadius: 4, textureAngle: 0, inkRole: 'detail'
      });
      b.addPolygon({
        id: 'eye_glint_sub', z: 0.84, points: circlePolygon(105.5, 123.5, 1.5, 16),
        fill: PAL.white, fill2: PAL.paper, opacity: 0.82, stroke: null, strokeWidth: 0,
        material: 'feather', inflate: 0.14, maxRadius: 4, textureAngle: 0, inkRole: 'detail'
      });

      /* 凛とした眉弧・顎の立体影・3 本髪束の艶筋 */
      b.addPolyline({
        id: 'brow_line', z: 0.88,
        points: sampleOpenSpline([[68.0, 89.0], [100.0, 83.5], [132.0, 89.0]], 4),
        taper: [0.7, 0.7], stroke: PAL.hair2, strokeWidth: 2.1,
        opacity: 0.90, material: 'hair', carve: -0.32, inkRole: 'detail'
      });
      b.addPolyline({
        id: 'chin_shade', z: 0.90,
        points: sampleOpenSpline([[80.0, 152.0], [100.0, 160.0], [120.0, 152.0]], 3),
        taper: [0.45, 0.45], stroke: PAL.earthMid, strokeWidth: 1.35,
        opacity: 0.65, material: 'skin', carve: -0.25, inkRole: 'detail'
      });
      b.addPolyline({
        id: 'hair_hi_c', z: 0.92,
        points: sampleOpenSpline([[99.0, 31.0], [97.5, 48.0], [99.0, 62.0]], 3),
        taper: [0.4, 0.7], stroke: PAL.hairHi, strokeWidth: 1.4,
        opacity: 0.78, material: 'hair', carve: 0.25, inkRole: 'detail'
      });
      b.addPolyline({
        id: 'hair_hi_l', z: 0.93,
        points: sampleOpenSpline([[64.0, 36.0], [70.0, 50.0], [77.0, 64.0]], 3),
        taper: [0.4, 0.7], stroke: PAL.hairHi, strokeWidth: 1.2,
        opacity: 0.70, material: 'hair', carve: 0.25, inkRole: 'detail'
      });
      b.addPolyline({
        id: 'hair_hi_r', z: 0.94,
        points: sampleOpenSpline([[136.0, 36.0], [130.0, 50.0], [123.0, 64.0]], 3),
        taper: [0.4, 0.7], stroke: PAL.hairHi, strokeWidth: 1.2,
        opacity: 0.70, material: 'hair', carve: 0.25, inkRole: 'detail'
      });

      return finalizeFitted(b, [52.8, 23.8, 147.3, 176.3], { maxStretch: 1.25 });
    }
  });

  /* ==========================================================================
   * 3. 心（象形 / 解剖図鑑風の心臓・ハート記号絶対禁止）
   * Stage 1 BBox: [50.8, 24.4, 149.4, 175.6]
   * ========================================================================== */
  P.registerChar('心', {
    meta: {
      grade: 2,
      group: 'body',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '大動脈や血管の分かれ目と丸い心室をもつ心臓のかたち'
    },
    build: function () {
      var b = createBuilder('kokoro_');

      /* 生命の温かな鼓動ハロー（glow：inkBBox 除外） */
      b.addPolygon({
        id: 'pulse_glow', z: 0.04,
        points: organicBlob({ cx: 100.0, cy: 112.0, rx: 58.0, ry: 66.0, points: 30, seed: 203 }),
        fill: EXTRA.bloodHi, fill2: PAL.flameGlow, opacity: 0.18,
        stroke: null, strokeWidth: 0, material: 'flame', inflate: 0.14, maxRadius: 24, textureAngle: 0, inkRole: 'glow'
      });

      /* 共通解剖学的心臓リグを骨格に合わせて配置 */
      addFittedRig(b, R.heartOrganRig, 'org_', [51.5, 25.0, 148.5, 175.0], {}, {
        keepAspect: false, maxStretch: 1.30, zRange: [0.14, 0.72]
      });

      /* 上大静脈・大動脈弓の血管切り口（古代解剖図鑑の立体ディテール） */
      b.addPolygon({
        id: 'aorta_opening', z: 0.76,
        points: ellipsePolygon(114.5, 29.0, 6.4, 3.6, -0.35, 18),
        fill: PAL.vermilion2, fill2: PAL.inkDeep, stroke: PAL.ink, strokeWidth: 1.4,
        material: 'flame', inflate: 0.24, maxRadius: 4, textureAngle: 0, inkRole: 'detail'
      });
      b.addPolygon({
        id: 'vena_opening', z: 0.78,
        points: ellipsePolygon(62.5, 34.0, 4.8, 3.0, 0.45, 18),
        fill: EXTRA.arteryBlue2, fill2: PAL.inkDeep, stroke: PAL.ink, strokeWidth: 1.3,
        material: 'cloth', inflate: 0.22, maxRadius: 4, textureAngle: 0, inkRole: 'detail'
      });
      b.addPolygon({
        id: 'pulm_opening', z: 0.80,
        points: ellipsePolygon(144.5, 45.5, 4.6, 2.8, -0.6, 18),
        fill: PAL.vermilion2, fill2: PAL.inkDeep, stroke: PAL.ink, strokeWidth: 1.3,
        material: 'flame', inflate: 0.22, maxRadius: 4, textureAngle: 0, inkRole: 'detail'
      });

      /* 心房耳（右心耳の膨らみ）と冠動脈細枝 */
      var auricle = sampleClosedSpline([
        [63.0, 74.0], [79.0, 68.0], [87.0, 82.0], [74.0, 96.0], [60.0, 90.0]
      ], 4);
      b.addPolygon({
        id: 'right_auricle', z: 0.82, points: auricle,
        fill: PAL.vermilion, fill2: PAL.vermilion2, stroke: PAL.ink, strokeWidth: 1.7,
        material: 'flame', inflate: 0.56, maxRadius: 10, textureAngle: 0.6, inkRole: 'detail'
      });
      b.addPolyline({
        id: 'muscle_fiber_1', z: 0.86,
        points: sampleOpenSpline([[74.0, 114.0], [84.0, 138.0], [94.0, 158.0]], 4),
        taper: [0.7, 0.25], stroke: EXTRA.bloodHi, strokeWidth: 1.3,
        opacity: 0.68, material: 'flame', carve: 0.25, inkRole: 'detail'
      });
      b.addPolyline({
        id: 'coronary_sub', z: 0.90,
        points: sampleOpenSpline([[102.0, 96.0], [90.0, 114.0], [84.0, 128.0]], 3),
        taper: [0.7, 0.25], stroke: PAL.vermilion2, strokeWidth: 1.15,
        opacity: 0.78, material: 'flame', carve: -0.30, inkRole: 'detail'
      });
      b.addPolyline({
        id: 'aorta_hi', z: 0.92,
        points: sampleOpenSpline([[97.5, 64.0], [99.5, 44.0], [107.0, 32.0]], 3),
        taper: [0.6, 0.3], stroke: EXTRA.bloodHi, strokeWidth: 1.2,
        opacity: 0.74, material: 'flame', carve: 0.25, inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 4. 体（旧字「體」：骨＋豊 / Stage 1 金文が単色のため必ず単一シーン build）
   * Stage 1 BBox: [57.4, 18.0, 142.6, 182.1]
   * ========================================================================== */
  P.registerChar('体', {
    meta: {
      grade: 2,
      group: 'body',
      kind: 'phono',
      stage1Label: '金文',
      officialMemo: '旧字『體』は関節のある『骨』と、高坏に玉や穂を豊かに盛った『豊』の組み合わせ'
    },
    build: function () {
      var b = createBuilder('karada_');

      /* --- 左側（x≈58..96, y≈22..180）：関節を備えた骨格「骨」 --- */
      /* 上部の骨関節（肩・関節頭） */
      b.addPolygon({
        id: 'bone_joint_top', z: 0.20,
        points: organicBlob({ cx: 77.5, cy: 36.0, rx: 14.5, ry: 12.0, points: 24, seed: 204, harmonics: [{ freq: 2, amp: 0.12, phase: 0.2 }] }),
        fill: EXTRA.boneLight, fill2: EXTRA.boneMid, stroke: PAL.ink, strokeWidth: 2.0,
        material: 'beak', inflate: 0.62, maxRadius: 11, textureAngle: 0, inkRole: 'main'
      });
      var boneFrame = ribbonFromSpine([
        [64.0, 46.0, 4.4], [63.5, 70.0, 4.8], [91.5, 70.0, 4.8], [91.0, 46.0, 4.4]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'bone_collar', z: 0.26, points: boneFrame.points, spine: boneFrame.spine,
        fill: EXTRA.boneLight, fill2: EXTRA.boneMid, stroke: PAL.ink, strokeWidth: 1.9,
        material: 'beak', inflate: 0.46, maxRadius: 7, textureAngle: 0, inkRole: 'main'
      });
      /* 縦に伸びる柱骨・胴骨（肉付き・節付き） */
      var boneShaft = ribbonFromSpine([
        [77.5, 68.0, 9.2], [77.5, 118.0, 8.6], [77.5, 166.0, 9.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'bone_shaft', z: 0.32, points: boneShaft.points, spine: boneShaft.spine,
        fill: EXTRA.boneLight, fill2: EXTRA.boneMid, stroke: PAL.ink, strokeWidth: 2.1,
        material: 'beak', inflate: 0.62, maxRadius: 11, textureAngle: 1.57, inkRole: 'main'
      });
      /* 下端の関節膨らみ（左右の顆） */
      b.addPolygon({
        id: 'bone_knob_l', z: 0.36, points: ellipsePolygon(70.5, 173.0, 8.5, 7.2, -0.2, 18),
        fill: EXTRA.boneLight, fill2: EXTRA.boneMid, stroke: PAL.ink, strokeWidth: 1.8,
        material: 'beak', inflate: 0.54, maxRadius: 7, textureAngle: 0, inkRole: 'main'
      });
      b.addPolygon({
        id: 'bone_knob_r', z: 0.38, points: ellipsePolygon(84.5, 173.0, 8.5, 7.2, 0.2, 18),
        fill: EXTRA.boneLight, fill2: EXTRA.boneMid, stroke: PAL.ink, strokeWidth: 1.8,
        material: 'beak', inflate: 0.54, maxRadius: 7, textureAngle: 0, inkRole: 'main'
      });
      /* 骨の節筋・肋骨溝 */
      b.addPolyline({
        id: 'bone_rib_1', z: 0.44, points: [[69.5, 102.0], [85.5, 102.0]],
        taper: [0.8, 0.8], stroke: EXTRA.boneDark, strokeWidth: 1.4,
        opacity: 0.80, material: 'beak', carve: -0.30, inkRole: 'detail'
      });
      b.addPolyline({
        id: 'bone_rib_2', z: 0.46, points: [[69.5, 128.0], [85.5, 128.0]],
        taper: [0.8, 0.8], stroke: EXTRA.boneDark, strokeWidth: 1.4,
        opacity: 0.80, material: 'beak', carve: -0.30, inkRole: 'detail'
      });
      b.addPolyline({
        id: 'bone_hi', z: 0.48, points: [[72.5, 78.0], [72.5, 154.0]],
        taper: [0.6, 0.35], stroke: PAL.white, strokeWidth: 1.2,
        opacity: 0.72, material: 'beak', carve: 0.25, inkRole: 'detail'
      });

      /* --- 右側（x≈98..142, y≈19..181）：高坏の礼器「豆」＋豊かな玉・穂「豊」 --- */
      /* 高坏の台座・脚 */
      b.addPolygon({
        id: 'dou_foot', z: 0.28,
        points: roundedRectPolygon(103.0, 166.0, 36.0, 13.0, 4.5, 22),
        fill: PAL.woodMid, fill2: PAL.woodDark, stroke: PAL.ink, strokeWidth: 1.9,
        material: 'wood', inflate: 0.46, maxRadius: 7, textureAngle: 0, inkRole: 'main'
      });
      var douStem = ribbonFromSpine([
        [121.0, 130.0, 6.2], [121.0, 150.0, 5.2], [121.0, 168.0, 7.0]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'dou_stem', z: 0.32, points: douStem.points, spine: douStem.spine,
        fill: PAL.woodLight, fill2: PAL.woodDark, stroke: PAL.ink, strokeWidth: 1.9,
        material: 'wood', inflate: 0.50, maxRadius: 8, textureAngle: 1.57, inkRole: 'main'
      });
      /* 高坏の器鉢（豆の口） */
      var douBowl = sampleClosedSpline([
        [100.0, 102.0], [121.0, 99.0], [142.0, 102.0],
        [137.0, 128.0], [121.0, 134.0], [105.0, 128.0]
      ], 4);
      b.addPolygon({
        id: 'dou_bowl', z: 0.42, points: douBowl,
        fill: PAL.woodLight, fill2: PAL.woodMid, stroke: PAL.ink, strokeWidth: 2.1,
        material: 'wood', inflate: 0.58, maxRadius: 12, textureAngle: 0, inkRole: 'main'
      });
      b.addPolygon({
        id: 'dou_band', z: 0.48,
        points: roundedRectPolygon(104.0, 110.0, 34.0, 8.0, 3.0, 20),
        fill: PAL.gold, fill2: PAL.gold2, stroke: PAL.ink, strokeWidth: 1.3,
        material: 'gold', inflate: 0.40, maxRadius: 5, textureAngle: 0, inkRole: 'detail'
      });

      /* 高坏の上に豊かに盛った玉と供物の穂（曲・玉の連なり） */
      var offerTray = roundedRectPolygon(100.0, 62.0, 42.0, 36.0, 6.0, 24);
      b.addPolygon({
        id: 'offer_frame', z: 0.52, points: offerTray,
        fill: PAL.earthLight, fill2: PAL.earthMid, stroke: PAL.ink, strokeWidth: 1.9,
        material: 'wood', inflate: 0.44, maxRadius: 10, textureAngle: 0, inkRole: 'main'
      });
      /* 立ち上がる 2 本の玉串・穂 */
      var stalkXs = [112.0, 130.0];
      for (var si = 0; si < stalkXs.length; si++) {
        var sx = stalkXs[si];
        var stRib = ribbonFromSpine([
          [sx, 96.0, 3.4], [sx, 58.0, 3.2], [sx + (si === 0 ? -3.0 : 3.0), 21.0, 2.2]
        ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.8 });
        b.addPolygon({
          id: 'stalk_' + si, z: 0.58 + si * 0.02, points: stRib.points, spine: stRib.spine,
          fill: PAL.leafMid, fill2: PAL.leafDeep, stroke: PAL.ink, strokeWidth: 1.7,
          material: 'foliage', inflate: 0.44, maxRadius: 6, textureAngle: 1.57, inkRole: 'main'
        });
        b.addPolygon({
          id: 'jade_bead_top_' + si, z: 0.66 + si * 0.02,
          points: ellipsePolygon(sx + (si === 0 ? -2.0 : 2.0), 34.0, 7.2, 5.2, si === 0 ? -0.2 : 0.2, 18),
          fill: PAL.jade, fill2: EXTRA.jadeDeep, stroke: PAL.ink, strokeWidth: 1.5,
          material: 'gold', inflate: 0.56, maxRadius: 6, textureAngle: 0, inkRole: 'main'
        });
        b.addPolygon({
          id: 'jade_bead_mid_' + si, z: 0.72 + si * 0.02,
          points: ellipsePolygon(sx, 52.0, 6.8, 4.8, 0, 18),
          fill: PAL.gold, fill2: PAL.gold2, stroke: PAL.ink, strokeWidth: 1.4,
          material: 'gold', inflate: 0.54, maxRadius: 5, textureAngle: 0, inkRole: 'main'
        });
      }
      /* 供物の枠内仕切りと光沢 */
      b.addPolyline({
        id: 'offer_div', z: 0.80, points: [[103.0, 79.0], [139.0, 79.0]],
        taper: [0.8, 0.8], stroke: PAL.woodDark, strokeWidth: 1.3,
        opacity: 0.78, material: 'wood', carve: -0.30, inkRole: 'detail'
      });
      b.addPolyline({
        id: 'dou_hi', z: 0.84, points: [[107.0, 105.0], [134.0, 105.0]],
        taper: [0.6, 0.6], stroke: PAL.woodHi, strokeWidth: 1.25,
        opacity: 0.75, material: 'wood', carve: 0.25, inkRole: 'detail'
      });

      return finalizeFitted(b, [57.4, 18.0, 142.6, 182.1], { maxStretch: 1.25 });
    }
  });

  /* ==========================================================================
   * 5. 色（会意 / 上下 2 段：覆いかぶさる人＋ひざまずく人「卩」）
   * Stage 1 BBox: [56.3, 24.4, 143.7, 175.6]
   * ========================================================================== */
  P.registerChar('色', {
    meta: {
      grade: 2,
      group: 'body',
      kind: 'compound',
      stage1Label: '小篆',
      officialMemo: '上で前傾して寄り添う人と、下でひざまずく人（卩）が重なり合うすがた'
    },
    build: function () {
      var b = createBuilder('iro_');

      /* 接地影（glow） */
      b.addPolygon({
        id: 'ground_shadow', z: 0.04,
        points: ellipsePolygon(102.0, 174.0, 40.0, 6.0, 0, 22),
        fill: PAL.earthShadow, fill2: PAL.woodDark, opacity: 0.22,
        stroke: null, strokeWidth: 0, material: 'wood', inflate: 0.12, maxRadius: 10, textureAngle: 0, inkRole: 'glow'
      });

      /* --- 下段（x≈57..143, y≈88..175）：ひざまずく人「卩」（右下へ脚が伸びる） --- */
      /* 右下へ長く伸びる膝下の脚と裾 */
      var lowerLeg = ribbonFromSpine([
        [78.0, 152.0, 10.5], [104.0, 163.0, 10.0], [134.0, 164.0, 8.2], [140.0, 150.0, 5.2]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'low_leg', z: 0.20, points: lowerLeg.points, spine: lowerLeg.spine,
        fill: PAL.cloth, fill2: PAL.cloth2, stroke: PAL.ink, strokeWidth: 2.2,
        material: 'cloth', inflate: 0.58, maxRadius: 12, textureAngle: 0.1, inkRole: 'main'
      });

      /* ひざまずく胴体（左向き） */
      var lowTorso = sampleClosedSpline([
        [68.0, 108.0], [98.0, 104.0], [116.0, 128.0],
        [110.0, 160.0], [74.0, 162.0], [60.0, 138.0]
      ], 4);
      b.addPolygon({
        id: 'low_torso', z: 0.28, points: lowTorso,
        fill: PAL.clothLight, fill2: PAL.cloth, stroke: PAL.ink, strokeWidth: 2.2,
        material: 'cloth', inflate: 0.62, maxRadius: 15, textureAngle: 1.4, inkRole: 'main'
      });

      /* 前に重ねた袖 */
      var lowSleeve = ribbonFromSpine([
        [92.0, 118.0, 6.8], [72.0, 128.0, 6.2], [60.0, 126.0, 5.0]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'low_sleeve', z: 0.34, points: lowSleeve.points, spine: lowSleeve.spine,
        fill: PAL.clothTrim, fill2: PAL.clothTrim2, stroke: PAL.ink, strokeWidth: 1.7,
        material: 'cloth', inflate: 0.44, maxRadius: 7, textureAngle: 0.2, inkRole: 'detail'
      });

      /* 下段の人の頭部・結い髪（横顔シルエット） */
      b.addPolygon({
        id: 'low_head', z: 0.40, points: ellipsePolygon(80.0, 96.0, 14.0, 14.5, -0.1, 24),
        fill: PAL.skin, fill2: PAL.skin2, stroke: PAL.ink, strokeWidth: 2.0,
        material: 'skin', inflate: 0.64, maxRadius: 12, textureAngle: 0, inkRole: 'main'
      });
      var lowHair = sampleClosedSpline([
        [72.0, 82.0], [92.0, 82.0], [98.0, 98.0], [90.0, 110.0], [84.0, 94.0]
      ], 4);
      b.addPolygon({
        id: 'low_hair', z: 0.44, points: lowHair,
        fill: PAL.hair, fill2: PAL.hair2, stroke: PAL.ink, strokeWidth: 1.7,
        material: 'hair', inflate: 0.48, maxRadius: 8, textureAngle: 0.5, inkRole: 'main'
      });

      /* --- 上段（x≈58..134, y≈25..106）：前傾して覆いかぶさる人 --- */
      /* 背中から腰へ前傾する朱色の古代上衣 */
      var upBack = sampleClosedSpline([
        [74.0, 48.0], [108.0, 44.0], [131.0, 66.0],
        [128.0, 102.0], [104.0, 104.0], [90.0, 82.0], [68.0, 74.0]
      ], 5);
      b.addPolygon({
        id: 'up_torso', z: 0.54, points: upBack,
        fill: PAL.clothWarm, fill2: PAL.clothWarm2, stroke: PAL.ink, strokeWidth: 2.2,
        material: 'cloth', inflate: 0.64, maxRadius: 16, textureAngle: 0.6, inkRole: 'main'
      });

      /* 前へ差し伸べる腕と手 */
      var upArm = ribbonFromSpine([
        [92.0, 64.0, 6.4], [74.0, 76.0, 5.6], [62.0, 86.0, 4.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'up_arm', z: 0.60, points: upArm.points, spine: upArm.spine,
        fill: PAL.clothWarm, fill2: PAL.clothWarm2, stroke: PAL.ink, strokeWidth: 1.85,
        material: 'cloth', inflate: 0.48, maxRadius: 7, textureAngle: 2.4, inkRole: 'main'
      });
      b.addPolygon({
        id: 'up_hand', z: 0.64, points: circlePolygon(61.0, 88.0, 4.4, 18),
        fill: PAL.skin, fill2: PAL.skin2, stroke: PAL.ink, strokeWidth: 1.4,
        material: 'skin', inflate: 0.42, maxRadius: 5, textureAngle: 0, inkRole: 'detail'
      });

      /* 上段の人の頭・髪・冠留め */
      b.addPolygon({
        id: 'up_head', z: 0.70, points: ellipsePolygon(80.0, 44.0, 14.5, 15.0, -0.25, 24),
        fill: PAL.skin, fill2: PAL.skin2, stroke: PAL.ink, strokeWidth: 2.1,
        material: 'skin', inflate: 0.66, maxRadius: 12, textureAngle: 0, inkRole: 'main'
      });
      var upHair = sampleClosedSpline([
        [72.0, 29.0], [92.0, 27.0], [98.0, 42.0], [92.0, 56.0], [84.0, 42.0]
      ], 4);
      b.addPolygon({
        id: 'up_hair', z: 0.75, points: upHair,
        fill: PAL.hair, fill2: PAL.hair2, stroke: PAL.ink, strokeWidth: 1.8,
        material: 'hair', inflate: 0.50, maxRadius: 8, textureAngle: 0.4, inkRole: 'main'
      });
      b.addPolygon({
        id: 'up_bun', z: 0.78, points: ellipsePolygon(95.0, 30.0, 6.2, 5.2, 0.3, 18),
        fill: PAL.hair, fill2: PAL.hair2, stroke: PAL.ink, strokeWidth: 1.5,
        material: 'hair', inflate: 0.46, maxRadius: 5, textureAngle: 0, inkRole: 'main'
      });

      /* 衣のドレープ陰影ライン */
      b.addPolyline({
        id: 'up_drape', z: 0.84,
        points: sampleOpenSpline([[112.0, 54.0], [118.0, 74.0], [114.0, 96.0]], 4),
        taper: [0.7, 0.35], stroke: PAL.clothWarm2, strokeWidth: 1.35,
        opacity: 0.75, material: 'cloth', carve: -0.30, inkRole: 'detail'
      });
      b.addPolyline({
        id: 'low_drape', z: 0.88,
        points: sampleOpenSpline([[96.0, 124.0], [102.0, 146.0], [126.0, 160.0]], 4),
        taper: [0.7, 0.35], stroke: PAL.cloth2, strokeWidth: 1.35,
        opacity: 0.75, material: 'cloth', carve: -0.30, inkRole: 'detail'
      });

      return finalizeFitted(b, [56.3, 24.4, 143.7, 175.6], { maxStretch: 1.25 });
    }
  });

  /* ==========================================================================
   * 6. 形（形声：彡[semantic] ＋ 开[phonetic]）
   * Stage 1 全体: [42.6, 18.8, 152.1, 181.2]
   * semantic[彡]: [110.3, 18.8, 152.1, 181.2]
   * phonetic[开]: [42.6, 27.4, 113.2, 169.2]
   * ========================================================================== */
  P.registerChar('形', {
    meta: {
      grade: 2,
      group: 'body',
      kind: 'phono',
      stage1Label: '小篆',
      officialMemo: '美しい三すじの文様飾り『彡』と、二本の柱と横木を水平に組んだ枠台『开』の字'
    },
    phonoParts: function () {
      /* 意符「彡」：右側に斜めに走る美しい三すじの線飾り・彩り毛飾り */
      var semB = createBuilder('kata_sem_');
      var plumes = [
        { id: 'stroke_1', pts: [[148.0, 21.0, 5.2], [134.0, 44.0, 4.8], [116.0, 68.0, 2.2]], c1: PAL.vermilion, c2: PAL.vermilion2, mat: 'feather', z: 0.24 },
        { id: 'stroke_2', pts: [[149.5, 70.0, 5.6], [134.0, 96.0, 5.0], [114.5, 122.0, 2.3]], c1: PAL.gold, c2: PAL.gold2, mat: 'gold', z: 0.44 },
        { id: 'stroke_3', pts: [[150.5, 122.0, 5.8], [133.5, 152.0, 5.2], [112.5, 179.0, 2.4]], c1: PAL.cloth, c2: PAL.cloth2, mat: 'feather', z: 0.64 }
      ];
      for (var pi = 0; pi < plumes.length; pi++) {
        var pl = plumes[pi];
        var rb = ribbonFromSpine(pl.pts, { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 4.0 });
        semB.addPolygon({
          id: pl.id, z: pl.z, points: rb.points, spine: rb.spine,
          fill: pl.c1, fill2: pl.c2, stroke: PAL.ink, strokeWidth: 2.0,
          material: pl.mat, inflate: 0.56, maxRadius: 8, textureAngle: 2.25, inkRole: 'main'
        });
        /* 副毛・光沢筋で工芸品のような細やかさを添える */
        semB.addPolyline({
          id: pl.id + '_hi', z: pl.z + 0.06,
          points: sampleOpenSpline([
            [pl.pts[0][0] - 2.5, pl.pts[0][1] + 2.0],
            [pl.pts[1][0] - 1.5, pl.pts[1][1] - 1.0],
            [pl.pts[2][0] + 4.0, pl.pts[2][1] - 5.0]
          ], 3),
          taper: [0.8, 0.25], stroke: PAL.white, strokeWidth: 1.15,
          opacity: 0.78, material: 'feather', carve: 0.28, inkRole: 'detail'
        });
        semB.addPolyline({
          id: pl.id + '_sh', z: pl.z + 0.09,
          points: sampleOpenSpline([
            [pl.pts[0][0] + 1.5, pl.pts[0][1] + 5.0],
            [pl.pts[1][0] + 2.0, pl.pts[1][1] + 3.0],
            [pl.pts[2][0] + 8.0, pl.pts[2][1] - 3.0]
          ], 3),
          taper: [0.7, 0.25], stroke: PAL.inkSoft, strokeWidth: 0.95,
          opacity: 0.58, material: pl.mat, carve: -0.28, inkRole: 'detail'
        });
      }

      /* 音符「开」：二本の柱と二本の横木を水平に組んだ美しい枠台 */
      var phoB = createBuilder('kata_pho_');
      /* 左の柱（下端が緩やかに左へ払う古文字の柱） */
      var postL = ribbonFromSpine([
        [63.5, 42.0, 5.4], [63.0, 96.0, 5.6], [60.0, 140.0, 5.2], [50.0, 166.0, 3.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'post_l', z: 0.26, points: postL.points, spine: postL.spine,
        fill: PAL.woodLight, fill2: PAL.woodDark, stroke: PAL.ink, strokeWidth: 2.1,
        material: 'wood', inflate: 0.56, maxRadius: 9, textureAngle: 1.57, inkRole: 'main'
      });
      /* 右の直立柱 */
      var postR = ribbonFromSpine([
        [93.0, 42.0, 5.6], [93.0, 102.0, 5.8], [93.0, 166.0, 5.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'post_r', z: 0.28, points: postR.points, spine: postR.spine,
        fill: PAL.woodLight, fill2: PAL.woodDark, stroke: PAL.ink, strokeWidth: 2.1,
        material: 'wood', inflate: 0.56, maxRadius: 9, textureAngle: 1.57, inkRole: 'main'
      });
      /* 上の横木（貫） */
      phoB.addPolygon({
        id: 'beam_top', z: 0.44,
        points: roundedRectPolygon(45.5, 31.0, 64.5, 13.5, 4.5, 26),
        fill: PAL.woodLight, fill2: PAL.woodMid, stroke: PAL.ink, strokeWidth: 2.1,
        material: 'wood', inflate: 0.54, maxRadius: 8, textureAngle: 0, inkRole: 'main'
      });
      /* 中段の横木（貫） */
      phoB.addPolygon({
        id: 'beam_mid', z: 0.48,
        points: roundedRectPolygon(43.5, 84.0, 68.5, 14.0, 4.5, 26),
        fill: PAL.woodLight, fill2: PAL.woodMid, stroke: PAL.ink, strokeWidth: 2.1,
        material: 'wood', inflate: 0.54, maxRadius: 8, textureAngle: 0, inkRole: 'main'
      });
      /* 組木接合部の真鍮鋲 4 箇所 */
      var rivets = [[63.5, 37.8], [93.0, 37.8], [63.2, 91.0], [93.0, 91.0]];
      for (var ri = 0; ri < rivets.length; ri++) {
        phoB.addPolygon({
          id: 'rivet_' + ri, z: 0.62 + ri * 0.02,
          points: circlePolygon(rivets[ri][0], rivets[ri][1], 3.4, 16),
          fill: PAL.gold, fill2: PAL.gold2, stroke: PAL.ink, strokeWidth: 1.2,
          material: 'gold', inflate: 0.44, maxRadius: 4, textureAngle: 0, inkRole: 'detail'
        });
      }
      /* 木目ハイライト */
      phoB.addPolyline({
        id: 'beam_hi_1', z: 0.74, points: [[50.0, 34.5], [105.0, 34.5]],
        taper: [0.6, 0.6], stroke: PAL.woodHi, strokeWidth: 1.15,
        opacity: 0.75, material: 'wood', carve: 0.25, inkRole: 'detail'
      });
      phoB.addPolyline({
        id: 'beam_hi_2', z: 0.76, points: [[48.0, 87.5], [107.0, 87.5]],
        taper: [0.6, 0.6], stroke: PAL.woodHi, strokeWidth: 1.15,
        opacity: 0.75, material: 'wood', carve: 0.25, inkRole: 'detail'
      });
      phoB.addPolyline({
        id: 'post_grain_r', z: 0.80, points: [[91.0, 50.0], [91.0, 158.0]],
        taper: [0.7, 0.4], stroke: PAL.woodDark, strokeWidth: 1.1,
        opacity: 0.68, material: 'wood', carve: -0.28, inkRole: 'detail'
      });

      return [
        { role: 'semantic', part: '彡', scene: semB.shapes },
        { role: 'phonetic', part: '开', scene: phoB.shapes }
      ];
    }
  });

  /* ==========================================================================
   * 7. 声（旧字「聲」：左上 磬[横木枠に吊るした石の打楽器] ＋ 右上 殳[バチを握る右手] ＋ 下 耳）
   * Stage 1 BBox: [48.6, 24.4, 146.7, 175.6]
   * ========================================================================== */
  P.registerChar('声', {
    meta: {
      grade: 2,
      group: 'body',
      kind: 'compound',
      stage1Label: '小篆',
      officialMemo: '横木枠に吊るした石の打楽器『磬』をバチを握る右手『殳』で打ち、その響きを『耳』で聞くすがた'
    },
    build: function () {
      var b = createBuilder('koe_');

      /* --- 左上（x≈49..102, y≈25..105）：横木枠（声架）から吊るした大きな「へ」の字形の石製打楽器「磬（けい）」 --- */
      /* 声架の左支柱と上部横木枠 */
      b.addPolygon({
        id: 'rack_post', z: 0.14,
        points: roundedRectPolygon(49.5, 27.0, 8.2, 74.0, 3.0, 22),
        fill: PAL.woodMid, fill2: PAL.woodDark, stroke: PAL.ink, strokeWidth: 1.85,
        material: 'wood', inflate: 0.44, maxRadius: 6, textureAngle: 1.57, inkRole: 'main'
      });
      b.addPolygon({
        id: 'rack_beam', z: 0.18,
        points: roundedRectPolygon(49.0, 25.0, 52.0, 9.2, 3.5, 24),
        fill: PAL.woodLight, fill2: PAL.woodDark, stroke: PAL.ink, strokeWidth: 1.9,
        material: 'wood', inflate: 0.46, maxRadius: 6, textureAngle: 0, inkRole: 'main'
      });
      b.addPolygon({
        id: 'rack_joint', z: 0.21, points: circlePolygon(77.0, 30.0, 3.6, 16),
        fill: PAL.gold, fill2: PAL.gold2, stroke: PAL.ink, strokeWidth: 1.2,
        material: 'gold', inflate: 0.44, maxRadius: 4, textureAngle: 0, inkRole: 'detail'
      });

      /* 吊り組紐 */
      var cord = ribbonFromSpine([
        [77.0, 31.0, 2.4], [77.0, 44.0, 2.4], [77.0, 55.0, 2.6]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'hanger_cord', z: 0.24, points: cord.points, spine: cord.spine,
        fill: PAL.vermilion, fill2: PAL.vermilion2, stroke: PAL.ink, strokeWidth: 1.45,
        material: 'cloth', inflate: 0.38, maxRadius: 4, textureAngle: 1.57, inkRole: 'main'
      });

      /* 大きな「へ」の字形（山型屈曲）の玉石打楽器「磬（けい）」 */
      var keiStone = sampleClosedSpline([
        [77.5, 48.0], [93.0, 61.0], [102.5, 84.0],
        [93.5, 100.5], [77.5, 79.0], [62.5, 99.5],
        [54.5, 86.0], [64.0, 61.0]
      ], 4);
      b.addPolygon({
        id: 'kei_stone', z: 0.32, points: keiStone,
        spine: [[60.0, 88.0, 8.0], [77.5, 62.0, 12.0], [96.0, 88.0, 8.5]],
        fill: EXTRA.stoneSound, fill2: EXTRA.stoneSound2, stroke: PAL.ink, strokeWidth: 2.25,
        material: 'gold', inflate: 0.60, maxRadius: 14, textureAngle: -0.35, inkRole: 'main'
      });
      b.addPolygon({
        id: 'kei_hole', z: 0.37, points: circlePolygon(77.5, 58.0, 3.3, 16),
        fill: PAL.paper, fill2: PAL.clothTrim, stroke: PAL.ink, strokeWidth: 1.25,
        material: 'wood', inflate: 0.16, maxRadius: 4, textureAngle: 0, inkRole: 'detail'
      });
      b.addPolyline({
        id: 'kei_hi', z: 0.40,
        points: sampleOpenSpline([[59.5, 85.0], [77.5, 56.0], [96.5, 84.0]], 4),
        taper: [0.55, 0.55], stroke: EXTRA.stoneSoundHi, strokeWidth: 1.45,
        opacity: 0.84, material: 'gold', carve: 0.28, inkRole: 'detail'
      });

      /* --- 右上（x≈104..146, y≈28..106）：磬へ向かってバチ（槌）を握り打ち鳴らす右手「殳」 --- */
      /* バチの柄と打槌の頭（磬の右肩へ向かって斜めに打ち下ろす） */
      var malletShaft = ribbonFromSpine([
        [105.0, 44.0, 3.4], [116.0, 62.0, 3.8], [128.0, 88.0, 3.6]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'mallet_shaft', z: 0.44, points: malletShaft.points, spine: malletShaft.spine,
        fill: PAL.woodLight, fill2: PAL.woodDark, stroke: PAL.ink, strokeWidth: 1.9,
        material: 'wood', inflate: 0.50, maxRadius: 7, textureAngle: 1.05, inkRole: 'main'
      });
      b.addPolygon({
        id: 'mallet_head', z: 0.48,
        points: ellipsePolygon(104.5, 38.5, 10.2, 6.8, -0.58, 20),
        fill: PAL.gold, fill2: PAL.gold2, stroke: PAL.ink, strokeWidth: 1.85,
        material: 'gold', inflate: 0.58, maxRadius: 8, textureAngle: -0.55, inkRole: 'main'
      });

      /* バチをしっかり握り込む右手「又」（前腕・手の甲・親指＋3 本指） */
      var handArm = ribbonFromSpine([
        [145.5, 102.0, 7.6], [136.0, 89.0, 8.0], [128.0, 78.0, 7.6]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'hand_arm', z: 0.52, points: handArm.points, spine: handArm.spine,
        fill: PAL.skin, fill2: PAL.skin2, stroke: PAL.ink, strokeWidth: 1.95,
        material: 'skin', inflate: 0.60, maxRadius: 9, textureAngle: 2.25, inkRole: 'main'
      });
      var handPalm = sampleClosedSpline([
        [116.0, 64.0], [133.0, 64.0], [140.0, 78.0],
        [134.0, 92.0], [116.0, 91.0], [111.0, 76.0]
      ], 4);
      b.addPolygon({
        id: 'hand_palm', z: 0.55, points: handPalm,
        fill: PAL.skin, fill2: PAL.skin2, stroke: PAL.ink, strokeWidth: 1.85,
        material: 'skin', inflate: 0.58, maxRadius: 9, textureAngle: 0.3, inkRole: 'main'
      });
      var thumb = ribbonFromSpine([
        [124.0, 66.0, 3.6], [115.0, 56.0, 3.2], [107.0, 57.0, 2.8]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'hand_thumb', z: 0.58, points: thumb.points, spine: thumb.spine,
        fill: PAL.skin, fill2: PAL.skin2, stroke: PAL.ink, strokeWidth: 1.5,
        material: 'skin', inflate: 0.44, maxRadius: 5, textureAngle: -0.5, inkRole: 'main'
      });
      var gripFingers = [
        { id: 'hand_f1', pts: [[124.0, 68.0, 3.4], [110.0, 68.5, 3.1]], z: 0.60 },
        { id: 'hand_f2', pts: [[125.0, 77.0, 3.5], [109.5, 78.5, 3.1]], z: 0.62 },
        { id: 'hand_f3', pts: [[124.0, 86.0, 3.3], [112.0, 88.0, 2.9]], z: 0.61 }
      ];
      for (var gf = 0; gf < gripFingers.length; gf++) {
        var gfr = ribbonFromSpine(gripFingers[gf].pts, { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
        b.addPolygon({
          id: gripFingers[gf].id, z: gripFingers[gf].z, points: gfr.points, spine: gfr.spine,
          fill: PAL.skin, fill2: PAL.skin2, stroke: PAL.ink, strokeWidth: 1.5,
          material: 'skin', inflate: 0.46, maxRadius: 5, textureAngle: 0, inkRole: 'main'
        });
      }

      /* 打ち鳴らされた磬から耳へ届く澄んだ響きの波線 */
      b.addPolyline({
        id: 'wave_hit', z: 0.64,
        points: sampleOpenSpline([[96.0, 50.0], [102.0, 56.0], [100.0, 64.0]], 3),
        taper: [0.4, 0.4], stroke: PAL.gold, strokeWidth: 1.45,
        opacity: 0.85, material: 'gold', carve: 0.28, inkRole: 'detail'
      });
      b.addPolyline({
        id: 'wave_1', z: 0.66,
        points: sampleOpenSpline([[79.0, 92.0], [92.0, 99.0], [106.0, 94.0]], 3),
        taper: [0.45, 0.45], stroke: PAL.gold2, strokeWidth: 1.4,
        opacity: 0.82, material: 'gold', carve: 0.25, inkRole: 'detail'
      });
      b.addPolyline({
        id: 'wave_2', z: 0.68,
        points: sampleOpenSpline([[72.0, 100.0], [94.0, 108.0], [114.0, 101.0]], 3),
        taper: [0.45, 0.45], stroke: PAL.gold2, strokeWidth: 1.25,
        opacity: 0.72, material: 'gold', carve: 0.25, inkRole: 'detail'
      });

      /* --- 下中央（x≈64..132, y≈104..175）：音色を受け止める大きな「耳」（刷新済み R.earRig） --- */
      addFittedRig(b, R.earRig, 'ear_', [64.0, 104.0, 132.0, 175.0], {}, {
        keepAspect: false, maxStretch: 1.38, zRange: [0.72, 0.96]
      });

      return finalizeFitted(b, [48.6, 24.4, 146.7, 175.6], { maxStretch: 1.25 });
    }
  });

  /* ==========================================================================
   * 8. 長（象形 / 極細縦長：高い頭頂から背中へ幾筋もの長い白髪・黒髪が垂れ下がり、
   *    細身の体をかがめて杖をつく横向きスリムな長老姿）
   * Stage 1 BBox: [76.7, 24.5, 123.3, 175.6]（個別要件: w <= 80 && h >= 110）
   * ========================================================================== */
  P.registerChar('長', {
    meta: {
      grade: 2,
      group: 'body',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '高い頭頂から背中へ幾筋もの長い髪を流麗に垂らし、細身の体をかがめて杖をつく長老のすがた'
    },
    build: function () {
      var b = createBuilder('nagai_');

      /* 接地影（glow） */
      b.addPolygon({
        id: 'shadow', z: 0.04,
        points: ellipsePolygon(100.0, 174.0, 22.0, 4.2, 0, 20),
        fill: PAL.earthShadow, fill2: PAL.woodDark, opacity: 0.22,
        stroke: null, strokeWidth: 0, material: 'wood', inflate: 0.12, maxRadius: 8, textureAngle: 0, inkRole: 'glow'
      });

      /* 左前に真っすぐ立てた細長い木杖（x≈77..83, y≈62..174） */
      var staff = ribbonFromSpine([
        [80.0, 62.0, 2.7], [79.5, 118.0, 2.9], [78.8, 173.5, 2.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'staff', z: 0.18, points: staff.points, spine: staff.spine,
        fill: PAL.woodLight, fill2: PAL.woodDark, stroke: PAL.ink, strokeWidth: 1.85,
        material: 'wood', inflate: 0.48, maxRadius: 6, textureAngle: 1.57, inkRole: 'main'
      });
      b.addPolyline({
        id: 'staff_hi', z: 0.21, points: [[79.0, 68.0], [78.2, 166.0]],
        taper: [0.6, 0.3], stroke: PAL.woodHi, strokeWidth: 0.95,
        opacity: 0.72, material: 'wood', carve: 0.25, inkRole: 'detail'
      });

      /* かがんだ姿勢を支える細身の二本脚と履物 */
      var legBack = ribbonFromSpine([
        [105.0, 128.0, 4.0], [107.5, 150.0, 3.6], [109.5, 170.5, 3.1]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'leg_back', z: 0.24, points: legBack.points, spine: legBack.spine,
        fill: PAL.earthDark, fill2: PAL.woodDark, stroke: PAL.ink, strokeWidth: 1.75,
        material: 'cloth', inflate: 0.42, maxRadius: 6, textureAngle: 1.57, inkRole: 'main'
      });
      var legFront = ribbonFromSpine([
        [97.0, 126.0, 4.2], [93.5, 149.0, 3.8], [91.5, 170.5, 3.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'leg_front', z: 0.28, points: legFront.points, spine: legFront.spine,
        fill: PAL.earthMid, fill2: PAL.earthDark, stroke: PAL.ink, strokeWidth: 1.8,
        material: 'cloth', inflate: 0.46, maxRadius: 6, textureAngle: 1.57, inkRole: 'main'
      });
      b.addPolygon({
        id: 'shoe_front', z: 0.31, points: ellipsePolygon(89.5, 173.0, 5.4, 2.7, 0, 16),
        fill: PAL.woodDark, fill2: PAL.hair2, stroke: PAL.ink, strokeWidth: 1.35,
        material: 'wood', inflate: 0.34, maxRadius: 4, textureAngle: 0, inkRole: 'detail'
      });
      b.addPolygon({
        id: 'shoe_back', z: 0.30, points: ellipsePolygon(108.0, 173.0, 5.0, 2.6, 0, 16),
        fill: PAL.woodDark, fill2: PAL.hair2, stroke: PAL.ink, strokeWidth: 1.35,
        material: 'wood', inflate: 0.34, maxRadius: 4, textureAngle: 0, inkRole: 'detail'
      });

      /* 細身の体をくの字にかがめた古風な麻衣（青い直立服ではなく落ち着いた和紙図鑑の麻色） */
      var robePts = sampleClosedSpline([
        [89.5, 74.0], [104.5, 72.0], [111.0, 96.0],
        [110.5, 134.0], [93.5, 136.0], [91.5, 108.0], [86.5, 88.0]
      ], 4);
      b.addPolygon({
        id: 'robe', z: 0.38, points: robePts,
        spine: [[96.0, 78.0, 8.0], [101.0, 104.0, 9.5], [102.0, 130.0, 8.5]],
        fill: PAL.clothTrim, fill2: PAL.earthMid, stroke: PAL.ink, strokeWidth: 2.0,
        material: 'cloth', inflate: 0.56, maxRadius: 10, textureAngle: 1.45, inkRole: 'main'
      });
      var sash = ribbonFromSpine([
        [91.0, 108.0, 2.6], [101.0, 109.5, 2.8], [110.5, 107.0, 2.6]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'sash', z: 0.44, points: sash.points, spine: sash.spine,
        fill: PAL.vermilion, fill2: PAL.vermilion2, stroke: PAL.ink, strokeWidth: 1.35,
        material: 'cloth', inflate: 0.38, maxRadius: 4, textureAngle: 0, inkRole: 'detail'
      });

      /* かがんだ上体から前の杖へ伸ばす腕と手 */
      var arm = ribbonFromSpine([
        [94.0, 82.0, 4.0], [87.0, 90.0, 3.6], [80.5, 93.0, 3.2]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'arm', z: 0.50, points: arm.points, spine: arm.spine,
        fill: PAL.clothTrim, fill2: PAL.clothTrim2, stroke: PAL.ink, strokeWidth: 1.75,
        material: 'cloth', inflate: 0.46, maxRadius: 5, textureAngle: 2.5, inkRole: 'main'
      });
      b.addPolygon({
        id: 'hand', z: 0.54, points: circlePolygon(80.0, 93.5, 3.8, 16),
        fill: PAL.skin, fill2: PAL.skin2, stroke: PAL.ink, strokeWidth: 1.45,
        material: 'skin', inflate: 0.44, maxRadius: 5, textureAngle: 0, inkRole: 'main'
      });

      /* 左向きにややうつむく老人の頭部 */
      b.addPolygon({
        id: 'head', z: 0.60, points: ellipsePolygon(91.5, 58.0, 10.2, 11.4, -0.22, 22),
        fill: PAL.skin, fill2: PAL.skin2, stroke: PAL.ink, strokeWidth: 1.95,
        material: 'skin', inflate: 0.62, maxRadius: 9, textureAngle: 0, inkRole: 'main'
      });

      /* 高い頭頂から背中側へ幾筋も長く流麗に垂れ下がる白髪・銀黒髪（甲骨文「長」の主役） */
      /* 1) 内側の濃い銀黒髪束（頭頂から腰下まで長く垂れる） */
      var hairDarkFlow = ribbonFromSpine([
        [90.0, 44.0, 4.8], [104.0, 40.0, 5.4], [114.0, 66.0, 5.2],
        [116.5, 104.0, 4.4], [115.0, 138.0, 2.2]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 3.8 });
      b.addPolygon({
        id: 'long_hair_dark', z: 0.66, points: hairDarkFlow.points, spine: hairDarkFlow.spine,
        fill: PAL.hairHi, fill2: PAL.hair2, stroke: PAL.ink, strokeWidth: 1.8,
        material: 'hair', inflate: 0.50, maxRadius: 8, textureAngle: 1.57, inkRole: 'main'
      });
      /* 2) 外側の豊かな長い白髪本束（高い頭頂弧から背中を越え膝近くまで流麗に垂れる） */
      var hairWhiteMain = ribbonFromSpine([
        [86.0, 42.0, 5.8], [98.0, 28.0, 6.8], [114.5, 36.0, 6.8],
        [120.5, 70.0, 6.0], [121.5, 114.0, 4.8], [119.5, 152.0, 2.2]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 4.5 });
      b.addPolygon({
        id: 'long_hair_main', z: 0.72, points: hairWhiteMain.points, spine: hairWhiteMain.spine,
        fill: EXTRA.silverHair, fill2: EXTRA.silverHair2, stroke: PAL.ink, strokeWidth: 1.95,
        material: 'feather', inflate: 0.56, maxRadius: 9, textureAngle: 1.57, inkRole: 'main'
      });
      /* 3) 頭頂から上後ろへふわりと躍る白髪の頂房 */
      var hairTopCrest = ribbonFromSpine([
        [92.0, 34.0, 4.0], [104.0, 25.5, 3.8], [118.0, 28.0, 2.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 3.0 });
      b.addPolygon({
        id: 'long_hair_top', z: 0.76, points: hairTopCrest.points, spine: hairTopCrest.spine,
        fill: EXTRA.silverHairHi, fill2: EXTRA.silverHair2, stroke: PAL.ink, strokeWidth: 1.65,
        material: 'feather', inflate: 0.46, maxRadius: 6, textureAngle: -0.15, inkRole: 'main'
      });
      /* 頭頂を留めるかんざし・髪紐 */
      b.addPolygon({
        id: 'hair_pin', z: 0.80, points: roundedRectPolygon(94.0, 37.5, 15.0, 4.4, 2.0, 18),
        fill: PAL.gold, fill2: PAL.gold2, stroke: PAL.ink, strokeWidth: 1.25,
        material: 'gold', inflate: 0.38, maxRadius: 4, textureAngle: 0.12, inkRole: 'detail'
      });
      /* 幾筋もの長い髪の毛筋ライン */
      b.addPolyline({
        id: 'hair_strand_1', z: 0.86,
        points: sampleOpenSpline([[96.0, 30.0], [114.0, 42.0], [119.5, 86.0], [119.5, 140.0]], 4),
        taper: [0.7, 0.25], stroke: PAL.white, strokeWidth: 1.2,
        opacity: 0.86, material: 'feather', carve: 0.25, inkRole: 'detail'
      });
      b.addPolyline({
        id: 'hair_strand_2', z: 0.88,
        points: sampleOpenSpline([[98.0, 36.0], [111.5, 58.0], [116.0, 102.0], [115.0, 134.0]], 4),
        taper: [0.65, 0.25], stroke: PAL.stoneDark, strokeWidth: 1.05,
        opacity: 0.72, material: 'hair', carve: -0.25, inkRole: 'detail'
      });
      b.addPolyline({
        id: 'hair_strand_3', z: 0.90,
        points: sampleOpenSpline([[104.0, 48.0], [114.5, 78.0], [118.0, 120.0]], 4),
        taper: [0.6, 0.25], stroke: PAL.white, strokeWidth: 1.0,
        opacity: 0.76, material: 'feather', carve: 0.25, inkRole: 'detail'
      });

      return finalizeFitted(b, [76.7, 24.5, 123.3, 175.6], { maxStretch: 1.15 });
    }
  });

  /* ==========================================================================
   * 9. 高（象形 / 正面左右対称・縦長の高楼・楼閣：h > w 必須）
   * Stage 1 BBox: [62.5, 24.5, 137.5, 175.7]
   * ========================================================================== */
  P.registerChar('高', {
    meta: {
      grade: 2,
      group: 'body',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '三角屋根・窓のある楼閣・高い石積み基壇と入口を備えた高殿のかたち'
    },
    build: function () {
      var b = createBuilder('takai_');

      /* 接地影（glow） */
      b.addPolygon({
        id: 'base_shadow', z: 0.04,
        points: ellipsePolygon(100.0, 175.0, 42.0, 5.5, 0, 22),
        fill: PAL.earthShadow, fill2: PAL.woodDark, opacity: 0.22,
        stroke: null, strokeWidth: 0, material: 'wood', inflate: 0.12, maxRadius: 10, textureAngle: 0, inkRole: 'glow'
      });

      /* 下段（y≈108..175）：高い石積み基壇とアーチ状入口開口部 */
      var baseWall = sampleClosedSpline([
        [68.0, 108.0], [132.0, 108.0], [136.5, 174.5],
        [63.5, 174.5]
      ], 4);
      b.addPolygon({
        id: 'base_wall', z: 0.22, points: baseWall,
        fill: PAL.earthLight, fill2: PAL.earthMid, stroke: PAL.ink, strokeWidth: 2.3,
        material: 'wood', inflate: 0.56, maxRadius: 16, textureAngle: 0, inkRole: 'main'
      });
      /* 入口の暗いアーチ開口部 */
      var gateArch = sampleClosedSpline([
        [83.0, 174.0], [83.0, 136.0], [90.0, 125.0],
        [100.0, 122.0], [110.0, 125.0], [117.0, 136.0], [117.0, 174.0]
      ], 4);
      b.addPolygon({
        id: 'gate_opening', z: 0.30, points: gateArch,
        fill: PAL.earthDark, fill2: PAL.inkDeep, stroke: PAL.ink, strokeWidth: 1.9,
        material: 'wood', inflate: 0.22, maxRadius: 10, textureAngle: 1.57, inkRole: 'main'
      });
      /* 石積み目地ライン */
      b.addPolyline({
        id: 'stone_line_1', z: 0.34, points: [[67.0, 128.0], [82.0, 128.0]],
        taper: [0.8, 0.8], stroke: PAL.earthDark, strokeWidth: 1.2, opacity: 0.68, material: 'wood', carve: -0.28, inkRole: 'detail'
      });
      b.addPolyline({
        id: 'stone_line_2', z: 0.35, points: [[118.0, 128.0], [133.0, 128.0]],
        taper: [0.8, 0.8], stroke: PAL.earthDark, strokeWidth: 1.2, opacity: 0.68, material: 'wood', carve: -0.28, inkRole: 'detail'
      });
      b.addPolyline({
        id: 'stone_line_3', z: 0.36, points: [[65.5, 152.0], [82.0, 152.0]],
        taper: [0.8, 0.8], stroke: PAL.earthDark, strokeWidth: 1.2, opacity: 0.68, material: 'wood', carve: -0.28, inkRole: 'detail'
      });
      b.addPolyline({
        id: 'stone_line_4', z: 0.37, points: [[118.0, 152.0], [134.5, 152.0]],
        taper: [0.8, 0.8], stroke: PAL.earthDark, strokeWidth: 1.2, opacity: 0.68, material: 'wood', carve: -0.28, inkRole: 'detail'
      });

      /* 基壇上端の横梁・高欄 */
      b.addPolygon({
        id: 'balcony_beam', z: 0.42,
        points: roundedRectPolygon(64.0, 102.0, 72.0, 10.5, 3.5, 24),
        fill: PAL.woodMid, fill2: PAL.woodDark, stroke: PAL.ink, strokeWidth: 1.9,
        material: 'wood', inflate: 0.46, maxRadius: 7, textureAngle: 0, inkRole: 'main'
      });

      /* 中段（y≈66..103）：楼閣の胴と中央の格子窓 */
      b.addPolygon({
        id: 'tower_body', z: 0.46,
        points: roundedRectPolygon(73.0, 66.0, 54.0, 38.0, 4.0, 26),
        fill: PAL.paper, fill2: PAL.clothTrim, stroke: PAL.ink, strokeWidth: 2.1,
        material: 'wood', inflate: 0.46, maxRadius: 12, textureAngle: 0, inkRole: 'main'
      });
      /* 左右の朱柱 */
      b.addPolygon({
        id: 'pillar_l', z: 0.52,
        points: roundedRectPolygon(72.0, 65.0, 8.5, 39.0, 2.5, 18),
        fill: PAL.vermilion, fill2: PAL.vermilion2, stroke: PAL.ink, strokeWidth: 1.6,
        material: 'wood', inflate: 0.44, maxRadius: 5, textureAngle: 1.57, inkRole: 'main'
      });
      b.addPolygon({
        id: 'pillar_r', z: 0.53,
        points: roundedRectPolygon(119.5, 65.0, 8.5, 39.0, 2.5, 18),
        fill: PAL.vermilion, fill2: PAL.vermilion2, stroke: PAL.ink, strokeWidth: 1.6,
        material: 'wood', inflate: 0.44, maxRadius: 5, textureAngle: 1.57, inkRole: 'main'
      });
      /* 中央の窓枠（「高」中央の口） */
      b.addPolygon({
        id: 'window_frame', z: 0.58,
        points: roundedRectPolygon(87.0, 74.0, 26.0, 22.0, 3.0, 22),
        fill: PAL.earthDark, fill2: PAL.inkDeep, stroke: PAL.ink, strokeWidth: 1.7,
        material: 'wood', inflate: 0.24, maxRadius: 7, textureAngle: 0, inkRole: 'main'
      });
      b.addPolyline({
        id: 'window_bar_v', z: 0.62, points: [[100.0, 75.0], [100.0, 95.0]],
        taper: [0.85, 0.85], stroke: PAL.woodLight, strokeWidth: 1.4, opacity: 0.86, material: 'wood', carve: 0.2, inkRole: 'detail'
      });
      b.addPolyline({
        id: 'window_bar_h', z: 0.63, points: [[88.0, 85.0], [112.0, 85.0]],
        taper: [0.85, 0.85], stroke: PAL.woodLight, strokeWidth: 1.4, opacity: 0.86, material: 'wood', carve: 0.2, inkRole: 'detail'
      });

      /* 上段（y≈25..70）：反りのある三角切妻屋根と棟飾り */
      b.addPolygon({
        id: 'roof_finial', z: 0.68,
        points: teardropPolygon({ cx: 100.0, cy: 31.0, rx: 4.5, ry: 6.5, rotDeg: 0, points: 18 }),
        fill: PAL.gold, fill2: PAL.gold2, stroke: PAL.ink, strokeWidth: 1.6,
        material: 'gold', inflate: 0.52, maxRadius: 5, textureAngle: 1.57, inkRole: 'main'
      });
      var roofPts = sampleClosedSpline([
        [100.0, 35.0], [117.0, 50.0], [137.0, 65.0],
        [128.0, 70.0], [100.0, 67.5], [72.0, 70.0],
        [63.0, 65.0], [83.0, 50.0]
      ], 4);
      b.addPolygon({
        id: 'roof_main', z: 0.74, points: roofPts,
        fill: EXTRA.tileLight, fill2: EXTRA.tileDark, stroke: PAL.ink, strokeWidth: 2.3,
        material: 'wood', inflate: 0.58, maxRadius: 15, textureAngle: 0, inkRole: 'main'
      });
      /* 屋根瓦の稜線と軒反りハイライト */
      b.addPolyline({
        id: 'roof_ridge_l', z: 0.80,
        points: sampleOpenSpline([[98.0, 39.0], [84.0, 52.0], [68.0, 64.0]], 3),
        taper: [0.65, 0.35], stroke: PAL.stoneLight, strokeWidth: 1.35,
        opacity: 0.78, material: 'wood', carve: 0.25, inkRole: 'detail'
      });
      b.addPolyline({
        id: 'roof_ridge_r', z: 0.82,
        points: sampleOpenSpline([[102.0, 39.0], [116.0, 52.0], [132.0, 64.0]], 3),
        taper: [0.65, 0.35], stroke: EXTRA.tileDark, strokeWidth: 1.35,
        opacity: 0.72, material: 'wood', carve: -0.30, inkRole: 'detail'
      });
      b.addPolyline({
        id: 'roof_eave', z: 0.84,
        points: sampleOpenSpline([[72.0, 66.5], [100.0, 64.5], [128.0, 66.5]], 4),
        taper: [0.6, 0.6], stroke: PAL.gold, strokeWidth: 1.3,
        opacity: 0.76, material: 'gold', carve: 0.25, inkRole: 'detail'
      });

      return finalizeFitted(b, [62.5, 24.5, 137.5, 175.7], { maxStretch: 1.20 });
    }
  });

  /* ==========================================================================
   * 10. 太（本字「泰」：上段 大[両手足を広げる人] ＋ 中段 廾[両手] ＋ 下段 氺[水流]）
   * Stage 1 BBox: [41.1, 26.8, 157.7, 177.0]
   * ========================================================================== */
  P.registerChar('太', {
    meta: {
      grade: 2,
      group: 'body',
      kind: 'compound',
      stage1Label: '小篆',
      officialMemo: '本字『泰』は両手足を広げる人『大』に、両手『廾』と豊かに流れる水『氺』を合わせた字'
    },
    build: function () {
      var b = createBuilder('futoi_');

      /* --- 下段（x≈56..144, y≈116..177）：豊かに流れる水「氺」 --- */
      var streamMid = ribbonFromSpine([
        [100.0, 118.0, 6.2], [99.0, 146.0, 7.2], [100.0, 174.0, 4.8]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'water_mid', z: 0.20, points: streamMid.points, spine: streamMid.spine,
        fill: PAL.waterMid, fill2: PAL.waterDeep, stroke: PAL.ink, strokeWidth: 2.0,
        material: 'cloth', inflate: 0.56, maxRadius: 10, textureAngle: 1.57, inkRole: 'main'
      });
      var drops = [
        { id: 'drop_lt', cx: 76.0, cy: 134.0, rx: 6.2, ry: 9.5, rot: 26, z: 0.26 },
        { id: 'drop_lb', cx: 70.0, cy: 160.0, rx: 6.8, ry: 10.5, rot: 32, z: 0.28 },
        { id: 'drop_rt', cx: 124.0, cy: 134.0, rx: 6.2, ry: 9.5, rot: -26, z: 0.27 },
        { id: 'drop_rb', cx: 130.0, cy: 160.0, rx: 6.8, ry: 10.5, rot: -32, z: 0.29 }
      ];
      for (var di = 0; di < drops.length; di++) {
        var dp = drops[di];
        b.addPolygon({
          id: dp.id, z: dp.z,
          points: teardropPolygon({ cx: dp.cx, cy: dp.cy, rx: dp.rx, ry: dp.ry, rotDeg: dp.rot, points: 20 }),
          fill: PAL.waterLight, fill2: PAL.waterMid, stroke: PAL.ink, strokeWidth: 1.75,
          material: 'cloth', inflate: 0.54, maxRadius: 8, textureAngle: 1.57, inkRole: 'main'
        });
      }
      b.addPolyline({
        id: 'water_hi', z: 0.34,
        points: sampleOpenSpline([[97.5, 126.0], [97.0, 148.0], [98.0, 166.0]], 3),
        taper: [0.6, 0.3], stroke: PAL.waterFoam, strokeWidth: 1.35,
        opacity: 0.85, material: 'cloth', carve: 0.25, inkRole: 'detail'
      });

      /* --- 中段（x≈42..157, y≈82..130）：左右から添える両手「廾」 --- */
      var leftHandArm = ribbonFromSpine([
        [44.0, 122.0, 6.2], [58.0, 112.0, 6.8], [72.0, 102.0, 6.4]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'hand_l_arm', z: 0.40, points: leftHandArm.points, spine: leftHandArm.spine,
        fill: PAL.skin, fill2: PAL.skin2, stroke: PAL.ink, strokeWidth: 1.9,
        material: 'skin', inflate: 0.54, maxRadius: 8, textureAngle: -0.6, inkRole: 'main'
      });
      var leftFingers = [
        [[68.0, 99.0, 3.2], [75.0, 86.0, 2.6]],
        [[73.0, 103.0, 3.2], [84.0, 94.0, 2.6]],
        [[74.0, 109.0, 3.0], [85.0, 106.0, 2.4]]
      ];
      for (var lf = 0; lf < leftFingers.length; lf++) {
        var lfr = ribbonFromSpine(leftFingers[lf], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
        b.addPolygon({
          id: 'hand_lf_' + lf, z: 0.44 + lf * 0.01, points: lfr.points, spine: lfr.spine,
          fill: PAL.skin, fill2: PAL.skin2, stroke: PAL.ink, strokeWidth: 1.45,
          material: 'skin', inflate: 0.42, maxRadius: 5, textureAngle: -0.4, inkRole: 'main'
        });
      }

      var rightHandArm = ribbonFromSpine([
        [156.0, 122.0, 6.2], [142.0, 112.0, 6.8], [128.0, 102.0, 6.4]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'hand_r_arm', z: 0.41, points: rightHandArm.points, spine: rightHandArm.spine,
        fill: PAL.skin, fill2: PAL.skin2, stroke: PAL.ink, strokeWidth: 1.9,
        material: 'skin', inflate: 0.54, maxRadius: 8, textureAngle: 0.6, inkRole: 'main'
      });
      var rightFingers = [
        [[132.0, 99.0, 3.2], [125.0, 86.0, 2.6]],
        [[127.0, 103.0, 3.2], [116.0, 94.0, 2.6]],
        [[126.0, 109.0, 3.0], [115.0, 106.0, 2.4]]
      ];
      for (var rf = 0; rf < rightFingers.length; rf++) {
        var rfr = ribbonFromSpine(rightFingers[rf], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
        b.addPolygon({
          id: 'hand_rf_' + rf, z: 0.45 + rf * 0.01, points: rfr.points, spine: rfr.spine,
          fill: PAL.skin, fill2: PAL.skin2, stroke: PAL.ink, strokeWidth: 1.45,
          material: 'skin', inflate: 0.42, maxRadius: 5, textureAngle: 0.4, inkRole: 'main'
        });
      }

      /* --- 上段（x≈52..148, y≈27..104）：両手足を広げる大きな人「大」 --- */
      /* 広げた両脚 */
      var bigLegL = ribbonFromSpine([
        [93.0, 80.0, 5.2], [80.0, 92.0, 4.4], [64.0, 102.0, 3.4]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'big_leg_l', z: 0.54, points: bigLegL.points, spine: bigLegL.spine,
        fill: PAL.cloth2, fill2: PAL.clothDark, stroke: PAL.ink, strokeWidth: 1.85,
        material: 'cloth', inflate: 0.48, maxRadius: 7, textureAngle: 2.3, inkRole: 'main'
      });
      var bigLegR = ribbonFromSpine([
        [107.0, 80.0, 5.2], [120.0, 92.0, 4.4], [136.0, 102.0, 3.4]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'big_leg_r', z: 0.55, points: bigLegR.points, spine: bigLegR.spine,
        fill: PAL.cloth2, fill2: PAL.clothDark, stroke: PAL.ink, strokeWidth: 1.85,
        material: 'cloth', inflate: 0.48, maxRadius: 7, textureAngle: 0.8, inkRole: 'main'
      });
      /* 広げた両腕 */
      var bigArmL = ribbonFromSpine([
        [89.0, 56.0, 5.2], [72.0, 58.0, 4.6], [56.0, 64.0, 3.6]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'big_arm_l', z: 0.60, points: bigArmL.points, spine: bigArmL.spine,
        fill: PAL.clothLight, fill2: PAL.cloth, stroke: PAL.ink, strokeWidth: 1.9,
        material: 'cloth', inflate: 0.50, maxRadius: 7, textureAngle: 2.9, inkRole: 'main'
      });
      var bigArmR = ribbonFromSpine([
        [111.0, 56.0, 5.2], [128.0, 58.0, 4.6], [144.0, 64.0, 3.6]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'big_arm_r', z: 0.61, points: bigArmR.points, spine: bigArmR.spine,
        fill: PAL.clothLight, fill2: PAL.cloth, stroke: PAL.ink, strokeWidth: 1.9,
        material: 'cloth', inflate: 0.50, maxRadius: 7, textureAngle: 0.2, inkRole: 'main'
      });
      /* 上衣胴体と腰帯 */
      var bigTorso = sampleClosedSpline([
        [87.0, 52.0], [113.0, 52.0], [115.0, 82.0], [100.0, 86.0], [85.0, 82.0]
      ], 4);
      b.addPolygon({
        id: 'big_torso', z: 0.68, points: bigTorso,
        fill: PAL.cloth, fill2: PAL.cloth2, stroke: PAL.ink, strokeWidth: 2.1,
        material: 'cloth', inflate: 0.62, maxRadius: 12, textureAngle: 1.57, inkRole: 'main'
      });
      b.addPolygon({
        id: 'big_belt', z: 0.72, points: roundedRectPolygon(86.0, 74.0, 28.0, 6.2, 2.5, 18),
        fill: PAL.gold, fill2: PAL.gold2, stroke: PAL.ink, strokeWidth: 1.3,
        material: 'gold', inflate: 0.38, maxRadius: 5, textureAngle: 0, inkRole: 'detail'
      });
      /* 頭部と結髪 */
      b.addPolygon({
        id: 'big_head', z: 0.78, points: ellipsePolygon(100.0, 39.5, 11.2, 11.5, 0, 22),
        fill: PAL.skin, fill2: PAL.skin2, stroke: PAL.ink, strokeWidth: 2.0,
        material: 'skin', inflate: 0.66, maxRadius: 10, textureAngle: 0, inkRole: 'main'
      });
      b.addPolygon({
        id: 'big_hair', z: 0.84, points: ellipsePolygon(100.0, 31.0, 10.5, 5.2, 0, 20),
        fill: PAL.hair, fill2: PAL.hair2, stroke: PAL.ink, strokeWidth: 1.6,
        material: 'hair', inflate: 0.46, maxRadius: 6, textureAngle: 0, inkRole: 'main'
      });

      return finalizeFitted(b, [41.1, 26.8, 157.7, 177.0], { maxStretch: 1.25 });
    }
  });

  /* ==========================================================================
   * 11. 丸（象形 / 左向きに大きく前屈し、両手（左 2 本）を地面について右の足（右 1 本）で踏ん張り背中を大きく丸める人）
   * Stage 1 BBox: [45.3, 40.3, 161.4, 172.1]
   *   上アーチ（背中〜俯いた頭）: x≈49..147, y≈41..84
   *   左端縦線（前の腕と手）: x≈46..56, y≈72..170
   *   中央縦線（もう片方の腕と手）: x≈86..108, y≈62..168
   *   右端縦線＋右下跳ね（腰〜脚と踏ん張る足）: x≈129..161, y≈62..171
   * ========================================================================== */
  P.registerChar('丸', {
    meta: {
      grade: 2,
      group: 'body',
      kind: 'pictograph',
      stage1Label: '小篆',
      officialMemo: '両手を地面につき、足で踏ん張りながら背中を大きく丸めて前屈する人の横姿'
    },
    build: function () {
      var b = createBuilder('maru_');

      /* 地面に手足をついた接地影（glow：inkBBox 除外） */
      b.addPolygon({
        id: 'ground_shadow', z: 0.04,
        points: ellipsePolygon(103.0, 171.0, 56.0, 5.4, 0, 26),
        fill: PAL.earthShadow, fill2: PAL.woodDark, opacity: 0.22,
        stroke: null, strokeWidth: 0, material: 'wood', inflate: 0.12, maxRadius: 12, textureAngle: 0, inkRole: 'glow'
      });

      /* === 1. 左端の縦線：奥側の腕（前の腕）と地面にしっかりついた左手 === */
      /* 胸の向こう側の肩口から左前方へ出て真下へ伸びる袖（手前側の腕よりやや深めのトーンで前後差を明示） */
      var farArmSleeve = ribbonFromSpine([
        [87.0, 67.0, 6.2],
        [66.0, 72.5, 5.9],
        [52.5, 83.5, 5.8],
        [50.0, 102.0, 5.6],
        [49.8, 118.0, 5.4]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'arm_far_sleeve', z: 0.16, points: farArmSleeve.points, spine: farArmSleeve.spine,
        fill: PAL.clothWarm2, fill2: PAL.vermilion2, stroke: PAL.ink, strokeWidth: 2.0,
        material: 'cloth', inflate: 0.54, maxRadius: 9, textureAngle: 1.57, inkRole: 'main'
      });
      /* 奥側の袖口 */
      b.addPolygon({
        id: 'arm_far_cuff', z: 0.19,
        points: roundedRectPolygon(43.8, 115.0, 12.2, 5.2, 2.2, 16),
        fill: PAL.clothTrim2, fill2: PAL.earthMid, stroke: PAL.ink, strokeWidth: 1.35,
        material: 'cloth', inflate: 0.36, maxRadius: 5, textureAngle: 0, inkRole: 'detail'
      });
      /* 奥側の前腕（手首へ向けてわずかに締まる自然な腕ライン） */
      var farForearm = ribbonFromSpine([
        [50.0, 119.5, 4.7],
        [49.6, 138.0, 4.3],
        [51.4, 159.0, 3.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'arm_far_forearm', z: 0.21, points: farForearm.points, spine: farForearm.spine,
        fill: PAL.skin2, fill2: PAL.earthMid, stroke: PAL.ink, strokeWidth: 1.8,
        material: 'skin', inflate: 0.48, maxRadius: 7, textureAngle: 1.57, inkRole: 'main'
      });
      /* 地面にぺたっと手をついた左手（手首から前＝左へ指先を伸ばして床を広く支える横向き手形） */
      var farHandPts = sampleClosedSpline([
        [55.6, 158.0], [57.2, 165.5], [55.2, 170.5],
        [43.8, 170.6], [41.5, 168.0], [45.0, 164.2], [48.6, 160.0]
      ], 4);
      b.addPolygon({
        id: 'hand_far', z: 0.24, points: farHandPts,
        fill: PAL.skin2, fill2: PAL.earthMid, stroke: PAL.ink, strokeWidth: 1.75,
        material: 'skin', inflate: 0.46, maxRadius: 6, textureAngle: 0, inkRole: 'main'
      });
      b.addPolyline({
        id: 'hand_far_fingers_1', z: 0.26,
        points: [[43.5, 168.2], [49.8, 167.8]],
        taper: [0.55, 0.4], stroke: PAL.inkSoft, strokeWidth: 1.05,
        opacity: 0.74, material: 'skin', carve: -0.25, inkRole: 'detail'
      });
      b.addPolyline({
        id: 'hand_far_fingers_2', z: 0.27,
        points: [[45.5, 165.6], [50.4, 165.8]],
        taper: [0.5, 0.35], stroke: PAL.inkSoft, strokeWidth: 0.95,
        opacity: 0.64, material: 'skin', carve: -0.2, inkRole: 'detail'
      });

      /* === 2. 右端の縦線＋右下の跳ね：腰から降りて地面を踏ん張る脚と足 === */
      /* 古代の袴をまとった太もも〜膝〜すね（藍系で上衣と明瞭に色分け） */
      var legPants = ribbonFromSpine([
        [136.5, 68.0, 11.8],
        [136.0, 92.0, 10.2],
        [132.8, 116.0, 8.6],
        [138.2, 136.0, 7.6],
        [146.5, 151.0, 6.4]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'leg_pants', z: 0.30, points: legPants.points, spine: legPants.spine,
        fill: PAL.cloth, fill2: PAL.cloth2, stroke: PAL.ink, strokeWidth: 2.25,
        material: 'cloth', inflate: 0.62, maxRadius: 13, textureAngle: 1.48, inkRole: 'main'
      });
      /* 袴の裾口 */
      var legCuff = ribbonFromSpine([
        [141.0, 152.5, 3.0], [147.0, 150.5, 3.2], [152.5, 148.0, 2.8]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'leg_cuff', z: 0.34, points: legCuff.points, spine: legCuff.spine,
        fill: PAL.clothTrim, fill2: PAL.clothTrim2, stroke: PAL.ink, strokeWidth: 1.45,
        material: 'cloth', inflate: 0.38, maxRadius: 5, textureAngle: -0.35, inkRole: 'detail'
      });
      /* 足首（肌色） */
      var ankleRib = ribbonFromSpine([
        [147.5, 151.5, 4.5], [151.8, 158.8, 4.1], [154.8, 163.8, 3.8]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'leg_ankle', z: 0.36, points: ankleRib.points, spine: ankleRib.spine,
        fill: PAL.skin, fill2: PAL.skin2, stroke: PAL.ink, strokeWidth: 1.75,
        material: 'skin', inflate: 0.46, maxRadius: 6, textureAngle: 1.0, inkRole: 'main'
      });
      /* 地面を踏ん張る足・履物（つま先が左向きに地面を捉え、かかと側が右下へ跳ねる） */
      var footPts = sampleClosedSpline([
        [156.8, 159.2], [161.6, 164.6], [160.6, 170.2],
        [150.5, 171.2], [142.2, 169.6], [143.8, 165.4], [151.0, 162.4]
      ], 4);
      b.addPolygon({
        id: 'foot_planted', z: 0.40, points: footPts,
        fill: PAL.woodDark, fill2: PAL.hair2, stroke: PAL.ink, strokeWidth: 1.85,
        material: 'wood', inflate: 0.48, maxRadius: 7, textureAngle: 0.1, inkRole: 'main'
      });
      b.addPolyline({
        id: 'leg_fold_hi', z: 0.43,
        points: sampleOpenSpline([[137.5, 86.0], [134.5, 114.0], [142.0, 140.0]], 4),
        taper: [0.55, 0.3], stroke: PAL.clothLight, strokeWidth: 1.35,
        opacity: 0.72, material: 'cloth', carve: 0.22, inkRole: 'detail'
      });

      /* === 3. 上部の大きな丸いアーチ：大きく丸めた背中（衣をまとった胴体） === */
      var torsoBack = sampleClosedSpline([
        [78.0, 56.0],
        [93.0, 42.8],
        [117.0, 39.8],
        [139.0, 47.0],
        [146.8, 65.0],
        [141.2, 82.0],
        [123.5, 84.0],
        [102.0, 78.5],
        [84.5, 71.0]
      ], 5);
      b.addPolygon({
        id: 'back_torso', z: 0.48, points: torsoBack,
        spine: [[86.0, 61.0, 13.0], [116.0, 57.5, 18.5], [138.0, 66.5, 14.0]],
        fill: PAL.clothWarm, fill2: PAL.clothWarm2, stroke: PAL.ink, strokeWidth: 2.35,
        material: 'cloth', inflate: 0.68, maxRadius: 17, textureAngle: 0.25, inkRole: 'main'
      });
      /* 腰を締める金帯（上衣の背中と袴の脚の境界をひと目で示す） */
      var waistBelt = ribbonFromSpine([
        [125.5, 82.2, 3.8], [136.5, 75.8, 4.2], [145.5, 66.8, 3.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'waist_belt', z: 0.54, points: waistBelt.points, spine: waistBelt.spine,
        fill: PAL.gold, fill2: PAL.gold2, stroke: PAL.ink, strokeWidth: 1.55,
        material: 'gold', inflate: 0.44, maxRadius: 6, textureAngle: -0.65, inkRole: 'detail'
      });
      /* 丸く盛り上がった背中の曲線ハイライト */
      b.addPolyline({
        id: 'back_arch_hi', z: 0.57,
        points: sampleOpenSpline([[92.5, 46.2], [117.0, 43.2], [136.5, 50.8], [142.5, 64.0]], 4),
        taper: [0.55, 0.35], stroke: PAL.clothTrim, strokeWidth: 1.5,
        opacity: 0.78, material: 'cloth', carve: 0.25, inkRole: 'detail'
      });

      /* === 4. 左上〜内側：大きく俯いて顎を引いた頭（背中アーチの下側ラインへ滑らかに連なり飛び出さない） === */
      /* 首元（背中〜肩から頭へ自然につなぐ） */
      b.addPolygon({
        id: 'neck', z: 0.60,
        points: ellipsePolygon(80.5, 58.0, 8.2, 6.8, -0.30, 18),
        fill: PAL.skin2, fill2: PAL.earthMid, stroke: PAL.ink, strokeWidth: 1.65,
        material: 'skin', inflate: 0.44, maxRadius: 7, textureAngle: 0, inkRole: 'detail'
      });
      /* 顎を引いて下（両手の間）を見つめる左向き横顔の頭部 */
      var headFace = sampleClosedSpline([
        [56.5, 53.5], [64.0, 45.2], [76.5, 45.8],
        [81.8, 54.5], [77.0, 65.2], [66.2, 67.6],
        [57.2, 63.0], [54.4, 58.4]
      ], 4);
      b.addPolygon({
        id: 'head', z: 0.64, points: headFace,
        fill: PAL.skin, fill2: PAL.skin2, stroke: PAL.ink, strokeWidth: 2.1,
        material: 'skin', inflate: 0.66, maxRadius: 12, textureAngle: -0.35, inkRole: 'main'
      });
      /* 頭頂〜後頭部を覆う黒髪（背中の丸い上縁より低く滑らかに収める） */
      var hairCap = sampleClosedSpline([
        [54.8, 52.8], [60.8, 44.2], [74.5, 43.4],
        [83.5, 49.5], [81.8, 57.2], [73.8, 51.8], [63.2, 51.6]
      ], 4);
      b.addPolygon({
        id: 'hair', z: 0.69, points: hairCap,
        fill: PAL.hair, fill2: PAL.hair2, stroke: PAL.ink, strokeWidth: 1.85,
        material: 'hair', inflate: 0.52, maxRadius: 9, textureAngle: -0.1, inkRole: 'main'
      });
      /* 後頭部の控えめな結び目（背中の弧から飛び出さない） */
      b.addPolygon({
        id: 'hair_bun', z: 0.72,
        points: ellipsePolygon(79.2, 46.8, 4.6, 3.6, 0.30, 18),
        fill: PAL.hair, fill2: PAL.hair2, stroke: PAL.ink, strokeWidth: 1.4,
        material: 'hair', inflate: 0.42, maxRadius: 4, textureAngle: 0, inkRole: 'detail'
      });
      b.addPolygon({
        id: 'hair_tie', z: 0.74,
        points: ellipsePolygon(76.2, 47.6, 2.0, 3.6, -0.30, 14),
        fill: PAL.vermilion, fill2: PAL.vermilion2, stroke: PAL.ink, strokeWidth: 1.05,
        material: 'cloth', inflate: 0.32, maxRadius: 4, textureAngle: 0, inkRole: 'detail'
      });
      /* 横顔の耳（左斜め下を見ている顔の向きを自然に伝える） */
      b.addPolygon({
        id: 'ear', z: 0.75,
        points: ellipsePolygon(73.2, 56.2, 3.0, 3.9, -0.25, 16),
        fill: PAL.skin, fill2: PAL.skin2, stroke: PAL.ink, strokeWidth: 1.25,
        material: 'skin', inflate: 0.38, maxRadius: 4, textureAngle: 0, inkRole: 'detail'
      });

      /* === 5. 中央の縦線：手前側の腕（もう片方の腕）と地面にしっかりついた右手 === */
      /* 肩口から真下へすっと伸びる手前側の袖（明るい朱衣で奥側の腕と明暗差をつける） */
      var nearArmSleeve = ribbonFromSpine([
        [95.5, 61.5, 7.2],
        [91.5, 82.0, 6.4],
        [91.5, 102.0, 5.9],
        [93.2, 118.0, 5.6]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'arm_near_sleeve', z: 0.78, points: nearArmSleeve.points, spine: nearArmSleeve.spine,
        fill: PAL.clothWarm, fill2: PAL.clothWarm2, stroke: PAL.ink, strokeWidth: 2.2,
        material: 'cloth', inflate: 0.60, maxRadius: 10, textureAngle: 1.55, inkRole: 'main'
      });
      /* 手前側の袖口 */
      b.addPolygon({
        id: 'arm_near_cuff', z: 0.81,
        points: roundedRectPolygon(87.0, 115.0, 12.6, 5.4, 2.2, 16),
        fill: PAL.clothTrim, fill2: PAL.clothTrim2, stroke: PAL.ink, strokeWidth: 1.4,
        material: 'cloth', inflate: 0.38, maxRadius: 5, textureAngle: 0, inkRole: 'detail'
      });
      /* 手前側の前腕（明るい肌色・手首へ向けて自然にくびれる） */
      var nearForearm = ribbonFromSpine([
        [93.6, 119.5, 5.0],
        [96.6, 138.0, 4.5],
        [101.2, 158.5, 3.8]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'arm_near_forearm', z: 0.84, points: nearForearm.points, spine: nearForearm.spine,
        fill: PAL.skin, fill2: PAL.skin2, stroke: PAL.ink, strokeWidth: 1.9,
        material: 'skin', inflate: 0.52, maxRadius: 7, textureAngle: 1.40, inkRole: 'main'
      });
      /* 地面にぺたっと手をついた右手（手首から左前へ指先を伸ばして床を広く支える横向き手形） */
      var nearHandPts = sampleClosedSpline([
        [105.4, 157.4], [107.6, 165.0], [105.6, 169.8],
        [92.4, 169.9], [90.2, 167.2], [93.8, 163.2], [98.0, 159.0]
      ], 4);
      b.addPolygon({
        id: 'hand_near', z: 0.88, points: nearHandPts,
        fill: PAL.skin, fill2: PAL.skin2, stroke: PAL.ink, strokeWidth: 1.85,
        material: 'skin', inflate: 0.50, maxRadius: 6, textureAngle: 0, inkRole: 'main'
      });
      b.addPolyline({
        id: 'hand_near_fingers_1', z: 0.91,
        points: [[92.4, 167.5], [99.6, 167.1]],
        taper: [0.6, 0.4], stroke: PAL.inkSoft, strokeWidth: 1.1,
        opacity: 0.76, material: 'skin', carve: -0.25, inkRole: 'detail'
      });
      b.addPolyline({
        id: 'hand_near_fingers_2', z: 0.92,
        points: [[94.6, 164.8], [100.2, 165.0]],
        taper: [0.5, 0.35], stroke: PAL.inkSoft, strokeWidth: 0.95,
        opacity: 0.66, material: 'skin', carve: -0.2, inkRole: 'detail'
      });
      /* 手前側の袖の立体光筋 */
      b.addPolyline({
        id: 'arm_near_hi', z: 0.93,
        points: sampleOpenSpline([[92.5, 70.0], [89.5, 94.0], [91.2, 113.0]], 4),
        taper: [0.55, 0.3], stroke: PAL.clothTrim, strokeWidth: 1.25,
        opacity: 0.74, material: 'cloth', carve: 0.24, inkRole: 'detail'
      });

      return finalizeFitted(b, [45.3, 40.3, 161.4, 172.1], { maxStretch: 1.18 });
    }
  });

  /* ==========================================================================
   * 12. 少（指事 / 4 つの小さな砂粒・小石を縦長軸周囲にバランスよく点在）
   * Stage 1 BBox: [58.5, 24.4, 141.5, 175.6]（minShapes: 6）
   * ========================================================================== */
  P.registerChar('少', {
    meta: {
      grade: 2,
      group: 'body',
      kind: 'ideograph',
      stage1Label: '甲骨文',
      officialMemo: '四つの小さな砂粒や小石を点在させて『すくない』ことを表した指事文字'
    },
    build: function () {
      var b = createBuilder('sukunai_');

      /* 4 つの小さな砂粒・川原の小石（甲骨文「少」の 4 点骨格に忠実配置） */
      var grains = [
        { id: 'grain_top', cx: 100.0, cy: 40.0, rx: 12.5, ry: 15.5, rot: -8, seed: 301, c1: EXTRA.sandLight, c2: EXTRA.sandMid, z: 0.26 },
        { id: 'grain_left', cx: 72.0, cy: 96.0, rx: 13.0, ry: 15.0, rot: 14, seed: 307, c1: PAL.stoneLight, c2: PAL.stoneMid, z: 0.42 },
        { id: 'grain_right', cx: 128.0, cy: 98.0, rx: 13.0, ry: 15.0, rot: -14, seed: 313, c1: EXTRA.sandLight, c2: EXTRA.sandMid, z: 0.56 },
        { id: 'grain_bot', cx: 99.0, cy: 159.0, rx: 13.5, ry: 16.5, rot: 6, seed: 319, c1: PAL.earthLight, c2: EXTRA.sandDark, z: 0.72 }
      ];

      for (var i = 0; i < grains.length; i++) {
        var g = grains[i];
        /* 足元のかすかな砂影（glow） */
        b.addPolygon({
          id: g.id + '_shadow', z: g.z - 0.08,
          points: ellipsePolygon(g.cx + 2.0, g.cy + g.ry * 0.86, g.rx * 1.1, 4.6, 0, 18),
          fill: PAL.earthShadow, fill2: PAL.woodDark, opacity: 0.24,
          stroke: null, strokeWidth: 0, material: 'wood', inflate: 0.12, maxRadius: 7, textureAngle: 0, inkRole: 'glow'
        });

        /* 小石・砂粒本体 */
        b.addPolygon({
          id: g.id + '_body', z: g.z,
          points: organicBlob({
            cx: g.cx, cy: g.cy, rx: g.rx, ry: g.ry, rotDeg: g.rot, points: 24, seed: g.seed,
            harmonics: [{ freq: 3, amp: 0.08, phase: 0.5 }, { freq: 5, amp: 0.04, phase: 1.3 }]
          }),
          fill: g.c1, fill2: g.c2, stroke: PAL.ink, strokeWidth: 2.2,
          material: 'wood', inflate: 0.68, maxRadius: 12, textureAngle: g.rot * Math.PI / 180, inkRole: 'main'
        });

        /* 上面の柔らかなハイライト面 */
        b.addPolygon({
          id: g.id + '_hi', z: g.z + 0.04,
          points: ellipsePolygon(g.cx - g.rx * 0.26, g.cy - g.ry * 0.28, g.rx * 0.42, g.ry * 0.34, -0.35, 18),
          fill: EXTRA.sandHi, fill2: g.c1, opacity: 0.72,
          stroke: null, strokeWidth: 0, material: 'wood', inflate: 0.28, maxRadius: 6, textureAngle: 0, inkRole: 'detail'
        });

        /* 粒の立体陰影弧 */
        b.addPolyline({
          id: g.id + '_shade', z: g.z + 0.08,
          points: sampleOpenSpline([
            [g.cx - g.rx * 0.35, g.cy + g.ry * 0.48],
            [g.cx + g.rx * 0.12, g.cy + g.ry * 0.58],
            [g.cx + g.rx * 0.50, g.cy + g.ry * 0.25]
          ], 3),
          taper: [0.55, 0.35], stroke: EXTRA.sandDark, strokeWidth: 1.2,
          opacity: 0.68, material: 'wood', carve: -0.30, inkRole: 'detail'
        });
      }

      return finalizeFitted(b, [58.5, 24.4, 141.5, 175.6], { maxStretch: 1.20 });
    }
  });

  /* ==========================================================================
   * 13. 多（会意 / 甲骨文「夕＋夕」どおり「く」の字・三日月状に角張った赤身切り身肉×2）
   * Stage 1 BBox: [43.7, 22.9, 150.5, 178.3]
   * ========================================================================== */
  P.registerChar('多', {
    meta: {
      grade: 2,
      group: 'body',
      kind: 'compound',
      stage1Label: '甲骨文',
      officialMemo: '切り身の肉（夕）を上下に二つ重ねて、量が多いことを表した会意字'
    },
    build: function () {
      var b = createBuilder('ooi_');

      /* 「く」の字・三日月状に角張って折れ曲がった切り身肉（夕）を 1 枚描くローカル補助 */
      function drawCrescentMeat(pfx, cx, cy, zBase) {
        function mp(lx, ly) {
          return [round2(cx + lx), round2(cy + ly)];
        }

        /* 外側の脂皮縁：右上へ張り出して左下へ角張って折れ曲がる「夕」シルエット */
        var outerPts = sampleClosedSpline([
          mp(-32, -26), mp(6, -33), mp(44, -22), mp(50, -4),
          mp(36, 18), mp(0, 29), mp(-44, 31), mp(-32, 16),
          mp(-6, 10), mp(10, -4), mp(-10, -14)
        ], 4);
        b.addPolygon({
          id: pfx + 'rind', z: zBase, points: outerPts,
          fill: EXTRA.meatFat, fill2: PAL.shellMid, stroke: PAL.ink, strokeWidth: 2.35,
          material: 'skin', inflate: 0.60, maxRadius: 15, textureAngle: -0.3, inkRole: 'main'
        });

        /* 内側の赤身切り身本体（脂皮縁の内側に沿う三日月・くの字赤身） */
        var redPts = sampleClosedSpline([
          mp(-24, -21), mp(6, -26), mp(38, -17), mp(42, -3),
          mp(30, 14), mp(-2, 23), mp(-34, 24), mp(-23, 14),
          mp(0, 8), mp(16, -4), mp(-4, -13)
        ], 4);
        b.addPolygon({
          id: pfx + 'red', z: zBase + 0.06, points: redPts,
          fill: EXTRA.meatRed, fill2: EXTRA.meatDeep, stroke: PAL.inkSoft, strokeWidth: 1.5,
          material: 'flame', inflate: 0.68, maxRadius: 14, textureAngle: -0.35, inkRole: 'main'
        });

        /* 内部に斜めに入る肉筋 2 本（甲骨文「夕／肉」の内側斜め筋に対応） */
        var vein1 = ribbonFromSpine([
          [mp(4, -21)[0], mp(4, -21)[1], 2.5],
          [mp(20, -10)[0], mp(20, -10)[1], 2.9],
          [mp(31, 4)[0], mp(31, 4)[1], 2.3]
        ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
        b.addPolygon({
          id: pfx + 'vein1', z: zBase + 0.13, points: vein1.points, spine: vein1.spine,
          fill: EXTRA.meatMarb, fill2: EXTRA.meatFat, stroke: null, strokeWidth: 0,
          opacity: 0.90, material: 'feather', inflate: 0.34, maxRadius: 5, textureAngle: 0.75, inkRole: 'detail'
        });

        var vein2 = ribbonFromSpine([
          [mp(22, 6)[0], mp(22, 6)[1], 2.4],
          [mp(6, 15)[0], mp(6, 15)[1], 2.7],
          [mp(-14, 19)[0], mp(-14, 19)[1], 2.1]
        ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
        b.addPolygon({
          id: pfx + 'vein2', z: zBase + 0.16, points: vein2.points, spine: vein2.spine,
          fill: EXTRA.meatMarb, fill2: EXTRA.meatFat, stroke: null, strokeWidth: 0,
          opacity: 0.86, material: 'feather', inflate: 0.32, maxRadius: 5, textureAngle: -0.45, inkRole: 'detail'
        });

        /* 赤身の繊維線と艶ハイライト */
        b.addPolyline({
          id: pfx + 'fiber', z: zBase + 0.21,
          points: sampleOpenSpline([mp(-8, -19), mp(16, -15), mp(35, -3), mp(16, 16)], 4),
          taper: [0.65, 0.35], stroke: EXTRA.meatDeep, strokeWidth: 1.35,
          opacity: 0.76, material: 'flame', carve: -0.32, inkRole: 'detail'
        });
        b.addPolyline({
          id: pfx + 'hi', z: zBase + 0.24,
          points: sampleOpenSpline([mp(-14, -24), mp(10, -28), mp(36, -19)], 3),
          taper: [0.55, 0.35], stroke: PAL.white, strokeWidth: 1.25,
          opacity: 0.70, material: 'skin', carve: 0.25, inkRole: 'detail'
        });
      }

      /* 上段の切り身肉（y≈24..88）と下段の切り身肉（y≈112..176）：2 枚を重ねた「多」の骨格 */
      drawCrescentMeat('top_', 98.0, 56.0, 0.16);
      drawCrescentMeat('bot_', 96.0, 144.0, 0.56);

      return finalizeFitted(b, [43.7, 22.9, 150.5, 178.3], { maxStretch: 1.25 });
    }
  });

  /* ==========================================================================
   * 14. 思（会意 / 上段：網目状縫合線のある頭蓋骨「囟」 ＋ 下段：心臓「心」）
   * Stage 1 BBox: [55.1, 24.4, 144.9, 175.6]
   * ========================================================================== */
  P.registerChar('思', {
    meta: {
      grade: 2,
      group: 'body',
      kind: 'compound',
      stage1Label: '小篆',
      officialMemo: '頭蓋骨（ひよめき『囟』）と、感情や思考をつかさどる心臓『心』を合わせた字'
    },
    build: function () {
      var b = createBuilder('omou_');

      /* --- 上段（x≈62..138, y≈25..98）：縫合線（ひよめき）のある丸い頭蓋骨「囟」 --- */
      /* 頭頂・額の骨の立体ドーム（田んぼではなく有機的な丸い頭蓋骨） */
      var craniumPts = sampleClosedSpline([
        [100.0, 25.0], [126.0, 34.0], [137.0, 58.0],
        [130.0, 86.0], [100.0, 96.0], [70.0, 86.0],
        [63.0, 58.0], [74.0, 34.0]
      ], 5);
      b.addPolygon({
        id: 'cranium_outer', z: 0.20, points: craniumPts,
        spine: [[100.0, 34.0, 24.0], [100.0, 62.0, 32.0], [100.0, 88.0, 20.0]],
        fill: EXTRA.boneLight, fill2: EXTRA.boneMid, stroke: PAL.ink, strokeWidth: 2.3,
        material: 'beak', inflate: 0.72, maxRadius: 20, textureAngle: 1.57, inkRole: 'main'
      });

      /* 頭頂の柔らかな泉門（大泉門：ひよめきの菱形くぼみ） */
      var fontanelle = sampleClosedSpline([
        [100.0, 48.0], [111.0, 59.0], [100.0, 72.0], [89.0, 59.0]
      ], 4);
      b.addPolygon({
        id: 'fontanelle', z: 0.28, points: fontanelle,
        fill: EXTRA.boneMid, fill2: EXTRA.boneDark, opacity: 0.72,
        stroke: PAL.inkSoft, strokeWidth: 1.25,
        material: 'beak', inflate: 0.22, maxRadius: 7, textureAngle: 0, inkRole: 'detail'
      });

      /* 頭蓋骨の自然な光沢ハイライト */
      b.addPolygon({
        id: 'cranium_hi', z: 0.30,
        points: ellipsePolygon(84.0, 44.0, 11.5, 6.5, -0.45, 18),
        fill: PAL.white, fill2: EXTRA.boneLight, opacity: 0.64,
        stroke: null, strokeWidth: 0, material: 'beak', inflate: 0.24, maxRadius: 6, textureAngle: 0, inkRole: 'detail'
      });

      /* 頭蓋骨特有の波打つ十字・網目状の骨縫合線（矢状縫合・冠状縫合） */
      b.addPolyline({
        id: 'suture_sagittal', z: 0.36,
        points: sampleOpenSpline([
          [100.0, 28.0], [98.0, 40.0], [101.5, 52.0],
          [98.5, 66.0], [101.0, 79.0], [100.0, 92.0]
        ], 4),
        taper: [0.7, 0.7], stroke: EXTRA.boneDark, strokeWidth: 1.65,
        opacity: 0.88, material: 'beak', carve: -0.38, inkRole: 'main'
      });
      b.addPolyline({
        id: 'suture_coronal', z: 0.38,
        points: sampleOpenSpline([
          [67.0, 61.0], [80.0, 58.0], [93.0, 61.0],
          [107.0, 58.0], [120.0, 61.0], [133.0, 59.0]
        ], 4),
        taper: [0.65, 0.65], stroke: EXTRA.boneDark, strokeWidth: 1.65,
        opacity: 0.88, material: 'beak', carve: -0.38, inkRole: 'main'
      });
      b.addPolyline({
        id: 'suture_diag_1', z: 0.40,
        points: sampleOpenSpline([[77.0, 41.0], [88.0, 49.0], [96.0, 56.0]], 3),
        taper: [0.5, 0.6], stroke: EXTRA.boneDark, strokeWidth: 1.1,
        opacity: 0.68, material: 'beak', carve: -0.30, inkRole: 'detail'
      });
      b.addPolyline({
        id: 'suture_diag_2', z: 0.41,
        points: sampleOpenSpline([[123.0, 41.0], [112.0, 49.0], [104.0, 56.0]], 3),
        taper: [0.5, 0.6], stroke: EXTRA.boneDark, strokeWidth: 1.1,
        opacity: 0.68, material: 'beak', carve: -0.30, inkRole: 'detail'
      });

      /* 頭と思考を心臓へ結ぶ静かな気の流れ（glow） */
      b.addPolygon({
        id: 'thought_glow', z: 0.12,
        points: ellipsePolygon(100.0, 102.0, 32.0, 18.0, 0, 22),
        fill: PAL.goldHi, fill2: EXTRA.bloodHi, opacity: 0.22,
        stroke: null, strokeWidth: 0, material: 'gold', inflate: 0.14, maxRadius: 12, textureAngle: 0, inkRole: 'glow'
      });

      /* --- 下段（x≈56..144, y≈101..175）：解剖学的な心臓「心」（ハート記号厳禁） --- */
      addFittedRig(b, R.heartOrganRig, 'hrt_', [56.0, 101.0, 144.0, 175.0], {}, {
        keepAspect: false, maxStretch: 1.38, zRange: [0.50, 0.96]
      });

      return finalizeFitted(b, [55.1, 24.4, 144.9, 175.6], { maxStretch: 1.20 });
    }
  });

  /* ==========================================================================
   * 15. 考（象形 / 甲骨文どおり頭上から右上〜右へ豊かな白い長髪をなびかせ、
   *     腰を深く曲げて左向きにかがみ、左手前〜下の曲がり杖「丂」に手を添える長老）
   * Stage 1 BBox: [44.1, 18.2, 154.0, 179.2]
   * ========================================================================== */
  P.registerChar('考', {
    meta: {
      grade: 2,
      group: 'body',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '長い白い髪を背中側へ大きく弧を描いてなびかせ、腰を曲げて手前の曲がり杖をついて立つ長老のすがた'
    },
    build: function () {
      var b = createBuilder('kangaeru_');

      /* 接地影（glow） */
      b.addPolygon({
        id: 'shadow', z: 0.04,
        points: ellipsePolygon(98.0, 176.0, 48.0, 5.8, 0, 24),
        fill: PAL.earthShadow, fill2: PAL.woodDark, opacity: 0.22,
        stroke: null, strokeWidth: 0, material: 'wood', inflate: 0.12, maxRadius: 12, textureAngle: 0, inkRole: 'glow'
      });

      /* 手前（左〜下）の曲がり杖「丂」（甲骨文「考」の左〜下部で支える曲がり杖） */
      var cane = ribbonFromSpine([
        [52.0, 74.0, 4.3], [58.0, 110.0, 4.5], [66.0, 146.0, 4.3],
        [75.0, 170.0, 4.0], [96.0, 175.0, 3.2]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'cane', z: 0.22, points: cane.points, spine: cane.spine,
        fill: PAL.woodLight, fill2: PAL.woodDark, stroke: PAL.ink, strokeWidth: 2.2,
        material: 'wood', inflate: 0.56, maxRadius: 8, textureAngle: 1.4, inkRole: 'main'
      });
      var caneHook = ribbonFromSpine([
        [63.0, 64.0, 3.6], [52.0, 66.0, 4.2], [46.5, 77.0, 3.8]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'cane_hook', z: 0.25, points: caneHook.points, spine: caneHook.spine,
        fill: PAL.woodMid, fill2: PAL.woodDark, stroke: PAL.ink, strokeWidth: 1.8,
        material: 'wood', inflate: 0.44, maxRadius: 6, textureAngle: -0.5, inkRole: 'main'
      });

      /* 左向きに腰を深く曲げて踏ん張る長老の両脚 */
      var legBack = ribbonFromSpine([
        [124.0, 122.0, 6.4], [132.0, 148.0, 5.5], [138.0, 171.0, 4.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'leg_back', z: 0.28, points: legBack.points, spine: legBack.spine,
        fill: PAL.earthDark, fill2: PAL.woodDark, stroke: PAL.ink, strokeWidth: 2.0,
        material: 'cloth', inflate: 0.50, maxRadius: 8, textureAngle: 1.45, inkRole: 'main'
      });
      var legFront = ribbonFromSpine([
        [108.0, 122.0, 6.4], [108.0, 148.0, 5.6], [112.0, 171.0, 4.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'leg_front', z: 0.30, points: legFront.points, spine: legFront.spine,
        fill: PAL.earthMid, fill2: PAL.earthDark, stroke: PAL.ink, strokeWidth: 2.0,
        material: 'cloth', inflate: 0.50, maxRadius: 8, textureAngle: 1.55, inkRole: 'main'
      });
      b.addPolygon({
        id: 'shoe_back', z: 0.33, points: ellipsePolygon(134.0, 174.0, 8.2, 3.8, 0, 18),
        fill: PAL.woodDark, fill2: PAL.hair2, stroke: PAL.ink, strokeWidth: 1.5,
        material: 'wood', inflate: 0.36, maxRadius: 5, textureAngle: 0, inkRole: 'detail'
      });
      b.addPolygon({
        id: 'shoe_front', z: 0.34, points: ellipsePolygon(108.0, 174.0, 8.2, 3.8, 0, 18),
        fill: PAL.woodDark, fill2: PAL.hair2, stroke: PAL.ink, strokeWidth: 1.5,
        material: 'wood', inflate: 0.36, maxRadius: 5, textureAngle: 0, inkRole: 'detail'
      });

      /* 腰を深く曲げて左向きにかがむ背中と古風な長衣 */
      var robePts = sampleClosedSpline([
        [128.0, 66.0], [92.0, 58.0], [74.0, 76.0],
        [90.0, 122.0], [108.0, 142.0], [136.0, 134.0], [138.0, 96.0]
      ], 5);
      b.addPolygon({
        id: 'robe', z: 0.42, points: robePts,
        spine: [[108.0, 70.0, 16.0], [112.0, 102.0, 18.0], [122.0, 130.0, 14.0]],
        fill: PAL.cloth, fill2: PAL.cloth2, stroke: PAL.ink, strokeWidth: 2.3,
        material: 'cloth', inflate: 0.64, maxRadius: 17, textureAngle: 1.9, inkRole: 'main'
      });
      var sash = ribbonFromSpine([
        [92.0, 104.0, 3.8], [114.0, 108.0, 4.2], [136.0, 104.0, 3.8]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'sash', z: 0.48, points: sash.points, spine: sash.spine,
        fill: PAL.gold, fill2: PAL.gold2, stroke: PAL.ink, strokeWidth: 1.5,
        material: 'gold', inflate: 0.42, maxRadius: 6, textureAngle: 0, inkRole: 'detail'
      });

      /* 手前の曲がり杖に手を添えて体を支える腕と手 */
      var arm = ribbonFromSpine([
        [92.0, 78.0, 6.2], [74.0, 84.0, 5.8], [60.0, 86.0, 5.0]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'arm', z: 0.56, points: arm.points, spine: arm.spine,
        fill: PAL.clothLight, fill2: PAL.cloth, stroke: PAL.ink, strokeWidth: 2.0,
        material: 'cloth', inflate: 0.52, maxRadius: 8, textureAngle: 2.9, inkRole: 'main'
      });
      b.addPolygon({
        id: 'hand', z: 0.60, points: circlePolygon(57.0, 86.0, 5.6, 18),
        fill: PAL.skin, fill2: PAL.skin2, stroke: PAL.ink, strokeWidth: 1.6,
        material: 'skin', inflate: 0.48, maxRadius: 6, textureAngle: 0, inkRole: 'main'
      });

      /* 左向きにうつむく老人の横顔と白ひげ */
      b.addPolygon({
        id: 'head', z: 0.66, points: ellipsePolygon(84.0, 50.0, 14.5, 15.5, -0.22, 24),
        fill: PAL.skin, fill2: PAL.skin2, stroke: PAL.ink, strokeWidth: 2.1,
        material: 'skin', inflate: 0.66, maxRadius: 13, textureAngle: 0, inkRole: 'main'
      });
      var beard = ribbonFromSpine([
        [75.0, 60.0, 4.2], [71.0, 70.0, 3.4], [73.0, 79.0, 1.8]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.5 });
      b.addPolygon({
        id: 'beard', z: 0.70, points: beard.points, spine: beard.spine,
        fill: EXTRA.silverHair, fill2: EXTRA.silverHair2, stroke: PAL.ink, strokeWidth: 1.5,
        material: 'feather', inflate: 0.44, maxRadius: 5, textureAngle: 1.57, inkRole: 'detail'
      });

      /* 頭上から背中側（右上〜右）へ大きく弧を描いてなびく豊かな白い長髪 3 房 */
      var hairFlow1 = ribbonFromSpine([
        [82.0, 34.0, 7.8], [108.0, 21.0, 8.8], [136.0, 32.0, 7.6], [152.0, 58.0, 3.6]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 4.5 });
      b.addPolygon({
        id: 'hair_flow_1', z: 0.76, points: hairFlow1.points, spine: hairFlow1.spine,
        fill: EXTRA.silverHair, fill2: EXTRA.silverHair2, stroke: PAL.ink, strokeWidth: 2.1,
        material: 'feather', inflate: 0.58, maxRadius: 10, textureAngle: 0.5, inkRole: 'main'
      });
      var hairFlow2 = ribbonFromSpine([
        [94.0, 42.0, 6.8], [122.0, 45.0, 6.2], [148.0, 72.0, 3.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 3.8 });
      b.addPolygon({
        id: 'hair_flow_2', z: 0.80, points: hairFlow2.points, spine: hairFlow2.spine,
        fill: EXTRA.silverHairHi, fill2: EXTRA.silverHair2, stroke: PAL.ink, strokeWidth: 1.8,
        material: 'feather', inflate: 0.48, maxRadius: 8, textureAngle: 0.6, inkRole: 'main'
      });
      var hairFlow3 = ribbonFromSpine([
        [100.0, 52.0, 5.2], [124.0, 62.0, 4.6], [143.0, 88.0, 2.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 3.2 });
      b.addPolygon({
        id: 'hair_flow_3', z: 0.82, points: hairFlow3.points, spine: hairFlow3.spine,
        fill: EXTRA.silverHair, fill2: EXTRA.silverHair2, stroke: PAL.ink, strokeWidth: 1.6,
        material: 'feather', inflate: 0.44, maxRadius: 6, textureAngle: 0.8, inkRole: 'detail'
      });

      /* 白髪の毛筋ハイライトと杖の木目ハイライト */
      b.addPolyline({
        id: 'hair_hi', z: 0.86,
        points: sampleOpenSpline([[92.0, 28.0], [116.0, 26.0], [140.0, 44.0]], 4),
        taper: [0.65, 0.25], stroke: PAL.white, strokeWidth: 1.35,
        opacity: 0.86, material: 'feather', carve: 0.25, inkRole: 'detail'
      });
      b.addPolyline({
        id: 'cane_hi', z: 0.88,
        points: sampleOpenSpline([[54.0, 82.0], [62.0, 120.0], [72.0, 162.0]], 4),
        taper: [0.6, 0.3], stroke: PAL.woodHi, strokeWidth: 1.15,
        opacity: 0.74, material: 'wood', carve: 0.25, inkRole: 'detail'
      });

      return finalizeFitted(b, [44.1, 18.2, 154.0, 179.2], { maxStretch: 1.25 });
    }
  });

  /* ==========================================================================
   * 16. 知（会意 / 左：真上を向いた鋭い「矢」 ＋ 右中〜上段：言葉を語る「口」）
   * Stage 1 BBox: [46.9, 26.7, 150.9, 173.5]
   * ========================================================================== */
  P.registerChar('知', {
    meta: {
      grade: 2,
      group: 'body',
      kind: 'compound',
      stage1Label: '甲骨文',
      officialMemo: 'まっすぐ的を射る『矢』と、言葉を語る『口』を合わせて物事をはっきり知る意味を表す字'
    },
    build: function () {
      var b = createBuilder('shiru_');

      /* --- 左側（x≈47..98, y≈27..173）：真上を向いた鋭い「矢」 --- */
      /* 下端の左右の矢羽根（鷹羽風） */
      var featherL = sampleClosedSpline([
        [72.0, 124.0], [58.0, 138.0], [50.0, 164.0], [60.0, 172.0], [72.0, 154.0]
      ], 4);
      b.addPolygon({
        id: 'arrow_fletch_l', z: 0.20, points: featherL,
        fill: PAL.featherCream, fill2: PAL.featherCream2, stroke: PAL.ink, strokeWidth: 1.9,
        material: 'feather', inflate: 0.44, maxRadius: 9, textureAngle: 1.85, inkRole: 'main'
      });
      var featherR = sampleClosedSpline([
        [76.0, 124.0], [90.0, 138.0], [98.0, 164.0], [88.0, 172.0], [76.0, 154.0]
      ], 4);
      b.addPolygon({
        id: 'arrow_fletch_r', z: 0.22, points: featherR,
        fill: PAL.featherCream, fill2: PAL.featherCream2, stroke: PAL.ink, strokeWidth: 1.9,
        material: 'feather', inflate: 0.44, maxRadius: 9, textureAngle: 1.28, inkRole: 'main'
      });

      /* 真っすぐ伸びる竹・木の矢柄（軸） */
      var shaft = ribbonFromSpine([
        [74.0, 62.0, 4.4], [74.0, 114.0, 4.6], [74.0, 168.0, 4.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'arrow_shaft', z: 0.34, points: shaft.points, spine: shaft.spine,
        fill: PAL.woodLight, fill2: PAL.woodDark, stroke: PAL.ink, strokeWidth: 2.1,
        material: 'wood', inflate: 0.56, maxRadius: 8, textureAngle: 1.57, inkRole: 'main'
      });
      /* 筈（はず）と羽根の巻き糸 */
      b.addPolygon({
        id: 'arrow_wrap', z: 0.40, points: roundedRectPolygon(68.0, 122.0, 12.0, 9.5, 3.0, 18),
        fill: PAL.vermilion, fill2: PAL.vermilion2, stroke: PAL.ink, strokeWidth: 1.4,
        material: 'cloth', inflate: 0.42, maxRadius: 5, textureAngle: 0, inkRole: 'detail'
      });
      b.addPolygon({
        id: 'arrow_nock', z: 0.42, points: roundedRectPolygon(68.5, 163.0, 11.0, 9.0, 3.0, 18),
        fill: PAL.gold, fill2: PAL.gold2, stroke: PAL.ink, strokeWidth: 1.4,
        material: 'gold', inflate: 0.42, maxRadius: 5, textureAngle: 0, inkRole: 'detail'
      });

      /* 上端の鋭い青銅三角形鏃（やじり） */
      var headPts = sampleClosedSpline([
        [74.0, 27.0], [87.0, 52.0], [96.0, 74.0],
        [74.0, 64.0], [52.0, 74.0], [61.0, 52.0]
      ], 4);
      b.addPolygon({
        id: 'arrow_head', z: 0.50, points: headPts,
        spine: [[74.0, 30.0, 3.0], [74.0, 52.0, 12.0], [74.0, 64.0, 16.0]],
        fill: PAL.silver, fill2: EXTRA.bronzeMid, stroke: PAL.ink, strokeWidth: 2.3,
        material: 'gold', inflate: 0.58, maxRadius: 12, textureAngle: 1.57, inkRole: 'main'
      });
      b.addPolyline({
        id: 'arrow_ridge', z: 0.56, points: [[74.0, 33.0], [74.0, 62.0]],
        taper: [0.6, 0.8], stroke: PAL.white, strokeWidth: 1.4,
        opacity: 0.86, material: 'gold', carve: 0.30, inkRole: 'detail'
      });
      b.addPolyline({
        id: 'fletch_barb_l', z: 0.58, points: [[69.0, 138.0], [56.0, 152.0]],
        taper: [0.7, 0.3], stroke: PAL.earthMid, strokeWidth: 1.05,
        opacity: 0.72, material: 'feather', carve: -0.25, inkRole: 'detail'
      });
      b.addPolyline({
        id: 'fletch_barb_r', z: 0.59, points: [[79.0, 138.0], [92.0, 152.0]],
        taper: [0.7, 0.3], stroke: PAL.earthMid, strokeWidth: 1.05,
        opacity: 0.72, material: 'feather', carve: -0.25, inkRole: 'detail'
      });

      /* --- 右中〜上段（x≈98..150, y≈56..136）：言葉を語る「口」 --- */
      addFittedRig(b, R.mouthVesselRig, 'mth_', [99.0, 60.0, 150.0, 134.0], { tone: 'skin' }, {
        keepAspect: false, maxStretch: 1.35, zRange: [0.64, 0.88]
      });
      /* 口から放たれる明晰な言葉の響き弧 */
      b.addPolyline({
        id: 'speech_arc_1', z: 0.92,
        points: sampleOpenSpline([[114.0, 48.0], [126.0, 43.0], [139.0, 48.0]], 3),
        taper: [0.4, 0.4], stroke: PAL.gold2, strokeWidth: 1.3,
        opacity: 0.76, material: 'gold', carve: 0.25, inkRole: 'detail'
      });

      return finalizeFitted(b, [46.9, 26.7, 150.9, 173.5], { maxStretch: 1.25 });
    }
  });

  /* ==========================================================================
   * 17. 言（会意 / 上段：青銅の大きな針・刃器「辛」 ＋ 下段：口）
   * Stage 1 BBox: [61.1, 22.5, 146.8, 179.9]
   * ========================================================================== */
  P.registerChar('言', {
    meta: {
      grade: 2,
      group: 'body',
      kind: 'compound',
      stage1Label: '甲骨文',
      officialMemo: '誓いの大きな針・刃器『辛』と『口』を合わせ、厳かに述べることばを表す字'
    },
    build: function () {
      var b = createBuilder('koto_');

      /* 共通「言」リグをフルサイズで骨格にフィット */
      addFittedRig(b, R.speechRig, 'spc_', [61.5, 23.0, 146.5, 179.5], {}, {
        keepAspect: false, maxStretch: 1.35, zRange: [0.14, 0.78]
      });

      /* 単字としての工芸的ディテール強化（刃器の真鍮鋲・柄飾り・口の陰影） */
      b.addPolygon({
        id: 'hilt_stud_l', z: 0.82, points: circlePolygon(83.0, 81.5, 3.2, 16),
        fill: PAL.goldHi, fill2: PAL.gold2, stroke: PAL.ink, strokeWidth: 1.15,
        material: 'gold', inflate: 0.44, maxRadius: 4, textureAngle: 0, inkRole: 'detail'
      });
      b.addPolygon({
        id: 'hilt_stud_r', z: 0.83, points: circlePolygon(124.5, 81.5, 3.2, 16),
        fill: PAL.goldHi, fill2: PAL.gold2, stroke: PAL.ink, strokeWidth: 1.15,
        material: 'gold', inflate: 0.44, maxRadius: 4, textureAngle: 0, inkRole: 'detail'
      });
      b.addPolygon({
        id: 'crest_gem', z: 0.86, points: ellipsePolygon(104.0, 62.0, 4.5, 5.2, 0, 18),
        fill: PAL.vermilion, fill2: PAL.vermilion2, stroke: PAL.ink, strokeWidth: 1.2,
        material: 'gold', inflate: 0.50, maxRadius: 5, textureAngle: 0, inkRole: 'detail'
      });
      b.addPolyline({
        id: 'mouth_base_shade', z: 0.90,
        points: sampleOpenSpline([[79.0, 170.0], [104.0, 175.0], [129.0, 170.0]], 4),
        taper: [0.55, 0.55], stroke: PAL.woodDark, strokeWidth: 1.35,
        opacity: 0.72, material: 'wood', carve: -0.30, inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 18. 語（形声：言[semantic] ＋ 吾[phonetic]）
   * Stage 1 全体: [40.5, 28.0, 159.5, 172.0]
   * semantic[言]: [40.5, 28.0, 95.4, 171.7]
   * phonetic[吾]: [92.9, 43.1, 159.5, 172.0]
   * ========================================================================== */
  P.registerChar('語', {
    meta: {
      grade: 2,
      group: 'body',
      kind: 'phono',
      stage1Label: '小篆',
      officialMemo: 'ことばを表す『言』と、交差する木枠『五』＋『口』の音符『吾』を合わせた字'
    },
    phonoParts: function () {
      /* 意符「言」：左領域 */
      var semB = createBuilder('kataru_sem_');
      addFittedRig(semB, R.speechRig, 'spc_', [40.8, 28.2, 95.0, 171.5], {}, {
        keepAspect: false, maxStretch: 1.55, zRange: [0.14, 0.90]
      });

      /* 音符「吾」：上段「五（交差する木枠）」＋下段「口」 */
      var phoB = createBuilder('kataru_pho_');
      /* 上段（x≈94..159, y≈43..114）：上下の横木と中央で X 字に交差する木枠「五」 */
      var cross1 = ribbonFromSpine([
        [108.0, 50.0, 4.4], [126.0, 78.0, 4.6], [144.0, 106.0, 4.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'wu_cross_1', z: 0.22, points: cross1.points, spine: cross1.spine,
        fill: PAL.woodLight, fill2: PAL.woodDark, stroke: PAL.ink, strokeWidth: 2.0,
        material: 'wood', inflate: 0.50, maxRadius: 8, textureAngle: 1.0, inkRole: 'main'
      });
      var cross2 = ribbonFromSpine([
        [144.0, 50.0, 4.4], [126.0, 78.0, 4.6], [108.0, 106.0, 4.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'wu_cross_2', z: 0.28, points: cross2.points, spine: cross2.spine,
        fill: PAL.woodLight, fill2: PAL.woodMid, stroke: PAL.ink, strokeWidth: 2.0,
        material: 'wood', inflate: 0.50, maxRadius: 8, textureAngle: 2.1, inkRole: 'main'
      });
      /* 上下の横枠木 */
      phoB.addPolygon({
        id: 'wu_bar_top', z: 0.36,
        points: roundedRectPolygon(94.5, 43.5, 64.0, 11.5, 4.0, 24),
        fill: PAL.woodLight, fill2: PAL.woodMid, stroke: PAL.ink, strokeWidth: 2.0,
        material: 'wood', inflate: 0.48, maxRadius: 7, textureAngle: 0, inkRole: 'main'
      });
      phoB.addPolygon({
        id: 'wu_bar_bot', z: 0.38,
        points: roundedRectPolygon(94.5, 101.0, 64.0, 11.5, 4.0, 24),
        fill: PAL.woodLight, fill2: PAL.woodMid, stroke: PAL.ink, strokeWidth: 2.0,
        material: 'wood', inflate: 0.48, maxRadius: 7, textureAngle: 0, inkRole: 'main'
      });
      /* 中央交差の結び留め */
      phoB.addPolygon({
        id: 'wu_knot', z: 0.44, points: circlePolygon(126.0, 78.0, 5.2, 18),
        fill: PAL.gold, fill2: PAL.gold2, stroke: PAL.ink, strokeWidth: 1.4,
        material: 'gold', inflate: 0.46, maxRadius: 5, textureAngle: 0, inkRole: 'detail'
      });
      phoB.addPolyline({
        id: 'wu_hi', z: 0.48, points: [[100.0, 47.0], [152.0, 47.0]],
        taper: [0.6, 0.6], stroke: PAL.woodHi, strokeWidth: 1.15,
        opacity: 0.74, material: 'wood', carve: 0.25, inkRole: 'detail'
      });

      /* 下段（x≈98..155, y≈116..171.5）：口 */
      addFittedRig(phoB, R.mouthVesselRig, 'mth_', [98.0, 116.0, 155.0, 171.5], {}, {
        keepAspect: false, maxStretch: 1.38, zRange: [0.56, 0.92]
      });

      return [
        { role: 'semantic', part: '言', scene: semB.shapes },
        { role: 'phonetic', part: '吾', scene: phoB.shapes }
      ];
    }
  });

  /* ==========================================================================
   * 19. 計（会意 / 左：言 ＋ 右：縦棒と横棒が直角に交わる算木・基準棒「十」）
   * Stage 1 BBox: [52.2, 26.3, 147.8, 173.7]
   * ========================================================================== */
  P.registerChar('計', {
    meta: {
      grade: 2,
      group: 'body',
      kind: 'compound',
      stage1Label: '小篆',
      officialMemo: 'ことばを表す『言』と、数をまとめる基準の算木『十』を合わせた字'
    },
    build: function () {
      var b = createBuilder('hakaru_');

      /* 左側（x≈52.5..100, y≈26.5..173.5）：言 */
      addFittedRig(b, R.speechRig, 'spc_', [52.5, 26.5, 100.0, 173.5], {}, {
        keepAspect: false, maxStretch: 1.55, zRange: [0.14, 0.56]
      });

      /* 右側（x≈103..147.5, y≈36..166）：縦横直角に交わる算木・基準棒「十」 */
      /* 縦の竹算木棒 */
      b.addPolygon({
        id: 'ten_v', z: 0.62,
        points: roundedRectPolygon(119.5, 36.0, 12.0, 130.0, 4.5, 28),
        fill: PAL.bambooLight, fill2: PAL.bambooDark, stroke: PAL.ink, strokeWidth: 2.1,
        material: 'wood', inflate: 0.54, maxRadius: 8, textureAngle: 1.57, inkRole: 'main'
      });
      /* 横の基準木棒 */
      b.addPolygon({
        id: 'ten_h', z: 0.68,
        points: roundedRectPolygon(103.5, 92.0, 44.0, 12.0, 4.5, 24),
        fill: PAL.woodLight, fill2: PAL.woodDark, stroke: PAL.ink, strokeWidth: 2.1,
        material: 'wood', inflate: 0.54, maxRadius: 8, textureAngle: 0, inkRole: 'main'
      });
      /* 中央交差部の結び紐金具 */
      b.addPolygon({
        id: 'ten_knot', z: 0.76,
        points: roundedRectPolygon(117.5, 90.0, 16.0, 16.0, 4.5, 20),
        fill: PAL.vermilion, fill2: PAL.vermilion2, stroke: PAL.ink, strokeWidth: 1.6,
        material: 'cloth', inflate: 0.48, maxRadius: 6, textureAngle: 0, inkRole: 'main'
      });
      b.addPolygon({
        id: 'ten_pin', z: 0.80, points: circlePolygon(125.5, 98.0, 3.2, 16),
        fill: PAL.gold, fill2: PAL.gold2, stroke: PAL.ink, strokeWidth: 1.1,
        material: 'gold', inflate: 0.42, maxRadius: 4, textureAngle: 0, inkRole: 'detail'
      });
      /* 算木の目盛り刻み（上 2 本・下 2 本） */
      var ticks = [54.0, 72.0, 124.0, 144.0];
      for (var ti = 0; ti < ticks.length; ti++) {
        b.addPolyline({
          id: 'ten_tick_' + ti, z: 0.84 + ti * 0.015,
          points: [[121.0, ticks[ti]], [129.5, ticks[ti]]],
          taper: [0.85, 0.85], stroke: PAL.bambooDark, strokeWidth: 1.2,
          opacity: 0.78, material: 'wood', carve: -0.30, inkRole: 'detail'
        });
      }
      b.addPolyline({
        id: 'ten_hi_v', z: 0.92, points: [[122.5, 42.0], [122.5, 86.0]],
        taper: [0.6, 0.3], stroke: PAL.woodHi, strokeWidth: 1.1,
        opacity: 0.74, material: 'wood', carve: 0.25, inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 20. 記（形声：言[semantic] ＋ 己[phonetic]）
   * Stage 1 全体: [47.8, 26.3, 152.3, 173.8]
   * semantic[言]: [47.8, 26.3, 99.7, 173.8]
   * phonetic[己]: [104.5, 47.6, 152.3, 170.3]
   * ========================================================================== */
  P.registerChar('記', {
    meta: {
      grade: 2,
      group: 'body',
      kind: 'phono',
      stage1Label: '小篆',
      officialMemo: 'ことばを表す『言』と、糸筋をほどき分ける曲がり糸印『己』を合わせた字'
    },
    phonoParts: function () {
      /* 意符「言」：左領域 */
      var semB = createBuilder('shirusu_sem_');
      addFittedRig(semB, R.speechRig, 'spc_', [48.0, 26.5, 99.5, 173.5], {}, {
        keepAspect: false, maxStretch: 1.55, zRange: [0.14, 0.90]
      });

      /* 音符「己」：S 字・コ字状に曲がった糸印・巻き糸具（x≈105..152, y≈48..170） */
      var phoB = createBuilder('shirusu_pho_');

      /* 上段コ字の曲がり糸枠（左→右→下へ折り返す） */
      var topHook = ribbonFromSpine([
        [108.0, 52.0, 4.8], [130.0, 51.0, 5.0], [146.5, 56.0, 4.8],
        [146.5, 84.0, 4.8], [130.0, 94.0, 5.0], [112.0, 95.0, 4.8]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'ji_top_bend', z: 0.28, points: topHook.points, spine: topHook.spine,
        fill: PAL.clothWarm, fill2: PAL.clothWarm2, stroke: PAL.ink, strokeWidth: 2.1,
        material: 'cloth', inflate: 0.56, maxRadius: 8, textureAngle: 0.2, inkRole: 'main'
      });

      /* 下段へ降りて右へ大きく反り上がる巻き糸・糸筋 */
      var botCurve = ribbonFromSpine([
        [111.5, 95.0, 4.8], [108.5, 128.0, 5.0], [110.5, 158.0, 5.2],
        [128.0, 165.0, 5.0], [147.0, 163.0, 4.6], [148.5, 146.0, 3.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 3.0 });
      phoB.addPolygon({
        id: 'ji_bot_bend', z: 0.38, points: botCurve.points, spine: botCurve.spine,
        fill: PAL.clothTrim, fill2: PAL.clothTrim2, stroke: PAL.ink, strokeWidth: 2.1,
        material: 'cloth', inflate: 0.56, maxRadius: 8, textureAngle: 1.57, inkRole: 'main'
      });

      /* 糸を留める木製の糸巻き芯と紅の結び印 */
      phoB.addPolygon({
        id: 'ji_spool_top', z: 0.50, points: ellipsePolygon(128.0, 72.5, 9.5, 6.2, 0, 20),
        fill: PAL.woodLight, fill2: PAL.woodDark, stroke: PAL.ink, strokeWidth: 1.5,
        material: 'wood', inflate: 0.46, maxRadius: 6, textureAngle: 0, inkRole: 'detail'
      });
      phoB.addPolygon({
        id: 'ji_tie_mid', z: 0.56, points: roundedRectPolygon(104.5, 89.0, 16.0, 12.0, 4.0, 20),
        fill: PAL.gold, fill2: PAL.gold2, stroke: PAL.ink, strokeWidth: 1.5,
        material: 'gold', inflate: 0.46, maxRadius: 6, textureAngle: 0, inkRole: 'main'
      });
      phoB.addPolygon({
        id: 'ji_end_knot', z: 0.62, points: circlePolygon(108.5, 52.0, 4.6, 18),
        fill: PAL.vermilion, fill2: PAL.vermilion2, stroke: PAL.ink, strokeWidth: 1.4,
        material: 'cloth', inflate: 0.46, maxRadius: 5, textureAngle: 0, inkRole: 'detail'
      });

      /* 糸筋の撚り・光沢ハイライト */
      phoB.addPolyline({
        id: 'ji_twist_1', z: 0.72,
        points: sampleOpenSpline([[114.0, 51.0], [134.0, 51.5], [146.0, 62.0], [145.5, 82.0]], 4),
        taper: [0.6, 0.3], stroke: PAL.clothTrim, strokeWidth: 1.15,
        opacity: 0.76, material: 'cloth', carve: 0.25, inkRole: 'detail'
      });
      phoB.addPolyline({
        id: 'ji_twist_2', z: 0.76,
        points: sampleOpenSpline([[109.0, 106.0], [108.5, 138.0], [116.0, 162.0], [138.0, 163.0]], 4),
        taper: [0.6, 0.3], stroke: PAL.white, strokeWidth: 1.2,
        opacity: 0.78, material: 'cloth', carve: 0.25, inkRole: 'detail'
      });

      return [
        { role: 'semantic', part: '言', scene: semB.shapes },
        { role: 'phonetic', part: '己', scene: phoB.shapes }
      ];
    }
  });

  /* ==========================================================================
   * 21. 読（形声：言[semantic] ＋ 賣[phonetic]）
   * Stage 1 全体: [49.7, 20.0, 156.3, 180.1]
   * semantic[言]: [49.7, 27.7, 94.6, 163.6]
   * phonetic[賣]: [93.7, 20.0, 156.3, 180.1]（上：出 ＋ 中：网 ＋ 下：貝）
   * ========================================================================== */
  P.registerChar('読', {
    meta: {
      grade: 2,
      group: 'body',
      kind: 'phono',
      stage1Label: '小篆',
      officialMemo: 'ことばを表す『言』と、旧字『讀』の音符『賣（出＋网＋貝）』を合わせた字'
    },
    phonoParts: function () {
      /* 意符「言」：左領域 */
      var semB = createBuilder('yomu_sem_');
      addFittedRig(semB, R.speechRig, 'spc_', [50.0, 28.0, 94.5, 163.5], {}, {
        keepAspect: false, maxStretch: 1.55, zRange: [0.14, 0.90]
      });

      /* 音符「賣」：上段「出」＋中段「网」＋下段「貝」 */
      var phoB = createBuilder('yomu_pho_');
      var cx = 125.0;

      /* 上段（y≈20..62）：芽が伸び出る「出」 */
      var sproutBase = ribbonFromSpine([
        [cx - 21.0, 56.0, 3.6], [cx, 58.0, 4.0], [cx + 21.0, 56.0, 3.6]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'shutsu_soil', z: 0.20, points: sproutBase.points, spine: sproutBase.spine,
        fill: PAL.earthLight, fill2: PAL.earthMid, stroke: PAL.ink, strokeWidth: 1.7,
        material: 'wood', inflate: 0.40, maxRadius: 6, textureAngle: 0, inkRole: 'main'
      });
      var sproutStem = ribbonFromSpine([
        [cx, 57.0, 3.2], [cx, 38.0, 2.8], [cx, 21.5, 1.8]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.5 });
      phoB.addPolygon({
        id: 'shutsu_stem', z: 0.26, points: sproutStem.points, spine: sproutStem.spine,
        fill: PAL.leafDeep, fill2: PAL.leafDeep2, stroke: PAL.ink, strokeWidth: 1.6,
        material: 'foliage', inflate: 0.44, maxRadius: 5, textureAngle: 1.57, inkRole: 'main'
      });
      phoB.addPolygon({
        id: 'shutsu_leaf_l', z: 0.30,
        points: leafPolygon({ x: cx - 1.5, y: 46.0, len: 22.0, width: 10.5, angleDeg: -140, bend: -2.0 }),
        fill: PAL.leafMid, fill2: PAL.leafDeep, stroke: PAL.ink, strokeWidth: 1.5,
        material: 'foliage', inflate: 0.42, maxRadius: 6, textureAngle: -2.4, inkRole: 'main'
      });
      phoB.addPolygon({
        id: 'shutsu_leaf_r', z: 0.32,
        points: leafPolygon({ x: cx + 1.5, y: 46.0, len: 22.0, width: 10.5, angleDeg: -40, bend: 2.0 }),
        fill: PAL.leafFresh, fill2: PAL.leafMid, stroke: PAL.ink, strokeWidth: 1.5,
        material: 'foliage', inflate: 0.42, maxRadius: 6, textureAngle: -0.7, inkRole: 'main'
      });

      /* 中段（y≈64..100）：縄網「网（あみがしら）」 */
      phoB.addPolygon({
        id: 'net_frame', z: 0.40,
        points: roundedRectPolygon(96.0, 66.0, 58.0, 32.0, 7.0, 26),
        fill: PAL.clothTrim, fill2: PAL.clothTrim2, stroke: PAL.ink, strokeWidth: 2.0,
        material: 'cloth', inflate: 0.44, maxRadius: 10, textureAngle: 0, inkRole: 'main'
      });
      phoB.addPolygon({
        id: 'net_inner', z: 0.44,
        points: roundedRectPolygon(102.0, 72.0, 46.0, 20.0, 4.0, 22),
        fill: PAL.earthLight, fill2: PAL.earthMid, opacity: 0.55,
        stroke: PAL.inkSoft, strokeWidth: 1.2,
        material: 'cloth', inflate: 0.20, maxRadius: 6, textureAngle: 0, inkRole: 'detail'
      });
      /* 網の格子目縄ライン */
      var netLines = [
        [[115.0, 71.0], [115.0, 93.0]],
        [[135.0, 71.0], [135.0, 93.0]],
        [[102.0, 82.0], [148.0, 82.0]]
      ];
      for (var nl = 0; nl < netLines.length; nl++) {
        phoB.addPolyline({
          id: 'net_cord_' + nl, z: 0.48 + nl * 0.015, points: netLines[nl],
          taper: [0.85, 0.85], stroke: PAL.woodDark, strokeWidth: 1.45,
          opacity: 0.85, material: 'cloth', carve: -0.25, inkRole: 'detail'
        });
      }

      /* 下段（y≈103..179.5）：宝貝「貝」 */
      addFittedRig(phoB, R.shellCowrieRig, 'shl_', [97.5, 103.0, 153.5, 179.5], {}, {
        keepAspect: false, maxStretch: 1.38, zRange: [0.56, 0.94]
      });

      return [
        { role: 'semantic', part: '言', scene: semB.shapes },
        { role: 'phonetic', part: '賣', scene: phoB.shapes }
      ];
    }
  });

  /* ==========================================================================
   * 22. 話（形声：言[semantic] ＋ 舌[phonetic]）
   * Stage 1 全体: [48.9, 24.3, 151.2, 175.7]
   * semantic[言]: [48.9, 24.3, 94.5, 174.8]
   * phonetic[舌]: [97.2, 28.0, 151.2, 175.7]（本来の音符「𠯑」：二股さすまた・杵＋口）
   * ========================================================================== */
  P.registerChar('話', {
    meta: {
      grade: 2,
      group: 'body',
      kind: 'phono',
      stage1Label: '小篆',
      officialMemo: 'ことばを表す『言』と、二股のさすまた・杵と器『口』を合わせた音符『舌（𠯑）』の字'
    },
    phonoParts: function () {
      /* 意符「言」：左領域 */
      var semB = createBuilder('hanasu_sem_');
      addFittedRig(semB, R.speechRig, 'spc_', [49.0, 24.5, 94.5, 174.5], {}, {
        keepAspect: false, maxStretch: 1.58, zRange: [0.14, 0.90]
      });

      /* 音符「舌（𠯑）」：上部の二股さすまた・杵＋下部の器「口」 */
      var phoB = createBuilder('hanasu_pho_');
      var cx = 124.5;

      /* 中央の真っすぐな木柄 */
      var shaft = ribbonFromSpine([
        [cx, 54.0, 4.4], [cx, 84.0, 4.8], [cx, 112.0, 4.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      phoB.addPolygon({
        id: 'fork_shaft', z: 0.24, points: shaft.points, spine: shaft.spine,
        fill: PAL.woodLight, fill2: PAL.woodDark, stroke: PAL.ink, strokeWidth: 2.0,
        material: 'wood', inflate: 0.52, maxRadius: 7, textureAngle: 1.57, inkRole: 'main'
      });

      /* 上部の二股に開いたさすまたの角（左枝・右枝） */
      var prongL = ribbonFromSpine([
        [cx - 1.5, 58.0, 4.2], [cx - 15.0, 48.0, 4.0], [cx - 21.0, 31.0, 2.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 3.0 });
      phoB.addPolygon({
        id: 'fork_prong_l', z: 0.30, points: prongL.points, spine: prongL.spine,
        fill: PAL.silver, fill2: EXTRA.bronzeMid, stroke: PAL.ink, strokeWidth: 1.9,
        material: 'gold', inflate: 0.48, maxRadius: 7, textureAngle: 2.0, inkRole: 'main'
      });
      var prongR = ribbonFromSpine([
        [cx + 1.5, 58.0, 4.2], [cx + 15.0, 48.0, 4.0], [cx + 21.0, 31.0, 2.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 3.0 });
      phoB.addPolygon({
        id: 'fork_prong_r', z: 0.32, points: prongR.points, spine: prongR.spine,
        fill: PAL.silver, fill2: EXTRA.bronzeMid, stroke: PAL.ink, strokeWidth: 1.9,
        material: 'gold', inflate: 0.48, maxRadius: 7, textureAngle: 1.1, inkRole: 'main'
      });

      /* 中段の横貫（さすまたの横止め木） */
      phoB.addPolygon({
        id: 'fork_crossbar', z: 0.40,
        points: roundedRectPolygon(98.5, 76.0, 51.5, 11.0, 4.0, 24),
        fill: PAL.woodLight, fill2: PAL.woodMid, stroke: PAL.ink, strokeWidth: 1.9,
        material: 'wood', inflate: 0.46, maxRadius: 7, textureAngle: 0, inkRole: 'main'
      });
      phoB.addPolygon({
        id: 'fork_collar', z: 0.46,
        points: roundedRectPolygon(cx - 7.5, 54.0, 15.0, 9.0, 3.0, 18),
        fill: PAL.gold, fill2: PAL.gold2, stroke: PAL.ink, strokeWidth: 1.4,
        material: 'gold', inflate: 0.44, maxRadius: 5, textureAngle: 0, inkRole: 'detail'
      });
      phoB.addPolyline({
        id: 'fork_hi', z: 0.50, points: [[104.0, 79.5], [144.0, 79.5]],
        taper: [0.6, 0.6], stroke: PAL.woodHi, strokeWidth: 1.1,
        opacity: 0.74, material: 'wood', carve: 0.25, inkRole: 'detail'
      });

      /* 下段（y≈114..175）：器「口」 */
      addFittedRig(phoB, R.mouthVesselRig, 'mth_', [99.5, 114.0, 149.5, 175.0], {}, {
        keepAspect: false, maxStretch: 1.38, zRange: [0.58, 0.94]
      });

      return [
        { role: 'semantic', part: '言', scene: semB.shapes },
        { role: 'phonetic', part: '舌', scene: phoB.shapes }
      ];
    }
  });

  /* ==========================================================================
   * 23. 答（形声・本字「荅」：艹[semantic] ＋ 合[phonetic]）
   * Stage 1 全体: [47.6, 24.4, 152.3, 175.6]
   * semantic[艹]: [58.0, 24.4, 143.4, 83.0]
   * phonetic[合]: [47.6, 72.0, 152.3, 175.6]（上：亼 ＋ 下：口）
   * ========================================================================== */
  P.registerChar('答', {
    meta: {
      grade: 2,
      group: 'body',
      kind: 'phono',
      stage1Label: '小篆',
      officialMemo: '本字『荅』は二株の若草『艹』と、三角のふた『亼』と器『口』が合う『合』を合わせた字'
    },
    phonoParts: function () {
      /* 意符「艹」：上段に 2 株並ぶ若草 */
      var semB = createBuilder('kotaeru_sem_');
      addFittedRig(semB, R.grassPairRig, 'grs_', [58.0, 24.5, 143.4, 83.0], {}, {
        keepAspect: false, maxStretch: 1.48, zRange: [0.16, 0.90]
      });

      /* 音符「合」：下段に三角のふた「亼」と器「口」がぴったり合わさる姿 */
      var phoB = createBuilder('kotaeru_pho_');
      addFittedRig(phoB, R.lidTriangleRig, 'lid_', [48.0, 72.5, 152.0, 128.0], {}, {
        keepAspect: false, maxStretch: 1.48, zRange: [0.22, 0.56]
      });
      addFittedRig(phoB, R.mouthVesselRig, 'mth_', [60.0, 122.0, 140.0, 175.5], {}, {
        keepAspect: false, maxStretch: 1.42, zRange: [0.58, 0.92]
      });
      /* 蓋と器がぴったり合う合わせ目の光筋 */
      phoB.addPolyline({
        id: 'fit_seam', z: 0.95,
        points: sampleOpenSpline([[66.0, 124.0], [100.0, 121.5], [134.0, 124.0]], 4),
        taper: [0.55, 0.55], stroke: PAL.goldHi, strokeWidth: 1.35,
        opacity: 0.78, material: 'gold', carve: 0.28, inkRole: 'detail'
      });

      return [
        { role: 'semantic', part: '艹', scene: semB.shapes },
        { role: 'phonetic', part: '合', scene: phoB.shapes }
      ];
    }
  });

  /* ==========================================================================
   * 24. 聞（形声：耳[semantic] ＋ 門[phonetic]）
   * Stage 1 全体: [10.0, 6.0, 190.0, 192.0]
   * semantic[耳]: [64.0, 88.0, 136.0, 188.0]
   * phonetic[門]: [10.0, 6.0, 190.0, 192.0]
   * ========================================================================== */
  P.registerChar('聞', {
    meta: {
      grade: 2,
      group: 'body',
      kind: 'phono',
      stage1Label: '小篆',
      officialMemo: '上半分に両開き格子扉があり下が広く開いた門『門』の中央下で、外の声に聞き入る『耳』の字'
    },
    phonoParts: function () {
      /* 音符「門」：新設の R.gateHalfDoorRig を [12, 8, 188, 190] に配置（上半分両開き格子扉＋下半分開口通路） */
      var phoB = createBuilder('kiku_pho_');
      addFittedRig(phoB, R.gateHalfDoorRig, 'ghd_', [12.0, 8.0, 188.0, 190.0], {}, {
        keepAspect: false, maxStretch: 1.35, zRange: [0.10, 0.54]
      });

      /* 意符「耳」：開いた下半分の通路中央 [65, 88, 135, 186] いっぱいに刷新済みの大きな R.earRig */
      var semB = createBuilder('kiku_sem_');
      addFittedRig(semB, R.earRig, 'ear_', [65.0, 88.0, 135.0, 186.0], {}, {
        keepAspect: false, maxStretch: 1.35, zRange: [0.62, 0.90]
      });
      /* 門越しに届く微かな声の波弧 */
      semB.addPolyline({
        id: 'listen_wave_1', z: 0.94,
        points: sampleOpenSpline([[68.0, 124.0], [65.0, 138.0], [68.5, 152.0]], 3),
        taper: [0.4, 0.4], stroke: PAL.gold2, strokeWidth: 1.35,
        opacity: 0.78, material: 'gold', carve: 0.25, inkRole: 'detail'
      });
      semB.addPolyline({
        id: 'listen_wave_2', z: 0.96,
        points: sampleOpenSpline([[132.0, 122.0], [135.0, 136.0], [132.0, 150.0]], 3),
        taper: [0.4, 0.4], stroke: PAL.gold2, strokeWidth: 1.2,
        opacity: 0.65, material: 'gold', carve: 0.25, inkRole: 'detail'
      });

      return [
        { role: 'semantic', part: '耳', scene: semB.shapes },
        { role: 'phonetic', part: '門', scene: phoB.shapes }
      ];
    }
  });

  /* ==========================================================================
   * 25. 教（会意 / 左上：交差算木「爻」 ＋ 左下：手を挙げて学ぶ子ども「子」 ＋ 右：教鞭を握る右手「攴」）
   * Stage 1 BBox: [58.8, 24.4, 141.2, 175.6]
   * ========================================================================== */
  P.registerChar('教', {
    meta: {
      grade: 2,
      group: 'body',
      kind: 'compound',
      stage1Label: '甲骨文',
      officialMemo: '交差する算木『爻』を学ぶ子ども『子』を、教鞭の棒を握る右手『攴』で教え導くすがた'
    },
    build: function () {
      var b = createBuilder('oshieru_');

      /* --- 左上（x≈60..98, y≈25..88）：明確な × 印が上下に 2 組重なる交差算木「爻」 --- */
      var kouPairs = [
        { id: 'kou_top', cy: 41.5, z: 0.16 },
        { id: 'kou_bot', cy: 72.5, z: 0.26 }
      ];
      for (var ki = 0; ki < kouPairs.length; ki++) {
        var kp = kouPairs[ki];
        var s1 = ribbonFromSpine([
          [61.5, kp.cy - 14.0, 4.0], [79.0, kp.cy, 4.2], [96.5, kp.cy + 14.0, 4.0]
        ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
        b.addPolygon({
          id: kp.id + '_a', z: kp.z, points: s1.points, spine: s1.spine,
          fill: PAL.bambooLight, fill2: PAL.bambooDark, stroke: PAL.ink, strokeWidth: 1.95,
          material: 'wood', inflate: 0.48, maxRadius: 6, textureAngle: 0.68, inkRole: 'main'
        });
        var s2 = ribbonFromSpine([
          [96.5, kp.cy - 14.0, 4.0], [79.0, kp.cy, 4.2], [61.5, kp.cy + 14.0, 4.0]
        ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
        b.addPolygon({
          id: kp.id + '_b', z: kp.z + 0.04, points: s2.points, spine: s2.spine,
          fill: PAL.woodLight, fill2: PAL.woodDark, stroke: PAL.ink, strokeWidth: 1.95,
          material: 'wood', inflate: 0.48, maxRadius: 6, textureAngle: 2.46, inkRole: 'main'
        });
        b.addPolygon({
          id: kp.id + '_tie', z: kp.z + 0.07, points: circlePolygon(79.0, kp.cy, 3.6, 16),
          fill: PAL.gold, fill2: PAL.gold2, stroke: PAL.ink, strokeWidth: 1.2,
          material: 'gold', inflate: 0.44, maxRadius: 4, textureAngle: 0, inkRole: 'detail'
        });
        b.addPolyline({
          id: kp.id + '_hi', z: kp.z + 0.09,
          points: [[65.5, kp.cy - 11.0], [74.5, kp.cy - 3.5]],
          taper: [0.6, 0.3], stroke: PAL.woodHi, strokeWidth: 1.0,
          opacity: 0.72, material: 'wood', carve: 0.25, inkRole: 'detail'
        });
      }

      /* --- 左下（x≈60..98, y≈92..174）：手を挙げて学ぶ子ども「子」 --- */
      drawChildInBox(b, 'chd_', [60.0, 92.0, 98.0, 174.0], [0.40, 0.68]);

      /* --- 右側（x≈98..141, y≈32..174）：教鞭の棒を握る横向き右手「攴」（刷新済み R.strikeHandRig） --- */
      addFittedRig(b, R.strikeHandRig, 'stk_', [98.0, 32.0, 141.0, 174.0], {}, {
        keepAspect: false, maxStretch: 1.65, zRange: [0.72, 0.96]
      });

      return finalizeFitted(b, [58.8, 24.4, 141.2, 175.6], { maxStretch: 1.25 });
    }
  });

  /* ==========================================================================
   * 26. 算（会意 / 上段：左右 2 株の竹 ＋ 中段：算木横桟が並ぶ数え盤枠「目」 ＋ 下段：支え持つ両手「廾」）
   * Stage 1 BBox: [60.8, 18.8, 147.7, 181.2]
   * ========================================================================== */
  P.registerChar('算', {
    meta: {
      grade: 2,
      group: 'body',
      kind: 'compound',
      stage1Label: '小篆',
      officialMemo: '左右二株の竹『竹』と、算木を並べた縦長の計算枠盤『目』を、下から両手『廾』で恭しく支え持つすがた'
    },
    build: function () {
      var b = createBuilder('san_');

      /* --- 上段（x≈64..144, y≈19..60）：左右 2 株の竹（竹の節と細葉） --- */
      var bambooXs = [84.0, 124.0];
      for (var bi = 0; bi < bambooXs.length; bi++) {
        var bx = bambooXs[bi];
        var stem = ribbonFromSpine([
          [bx, 20.0, 3.6], [bx, 39.0, 3.8], [bx, 58.0, 3.6]
        ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
        b.addPolygon({
          id: 'bamboo_stem_' + bi, z: 0.16 + bi * 0.02, points: stem.points, spine: stem.spine,
          fill: PAL.bambooLight, fill2: PAL.bambooDark, stroke: PAL.ink, strokeWidth: 1.85,
          material: 'wood', inflate: 0.48, maxRadius: 6, textureAngle: 1.57, inkRole: 'main'
        });
        /* 竹の節 2 段 */
        b.addPolyline({
          id: 'bamboo_node_t_' + bi, z: 0.21 + bi * 0.02,
          points: [[bx - 4.0, 32.0], [bx + 4.0, 32.0]],
          taper: [0.85, 0.85], stroke: PAL.bambooDark, strokeWidth: 1.35,
          opacity: 0.88, material: 'wood', carve: -0.30, inkRole: 'detail'
        });
        b.addPolyline({
          id: 'bamboo_node_b_' + bi, z: 0.22 + bi * 0.02,
          points: [[bx - 4.0, 47.0], [bx + 4.0, 47.0]],
          taper: [0.85, 0.85], stroke: PAL.bambooDark, strokeWidth: 1.35,
          opacity: 0.88, material: 'wood', carve: -0.30, inkRole: 'detail'
        });
        /* 細長い竹葉（左右にすっと伸びる） */
        b.addPolygon({
          id: 'bamboo_leaf_l_' + bi, z: 0.26 + bi * 0.02,
          points: leafPolygon({ x: bx - 1.5, y: 31.0, len: 22.0, width: 8.0, angleDeg: 146, bend: 2.0 }),
          fill: PAL.leafMid, fill2: PAL.leafDeep, stroke: PAL.ink, strokeWidth: 1.45,
          material: 'foliage', inflate: 0.40, maxRadius: 5, textureAngle: 2.4, inkRole: 'main'
        });
        b.addPolygon({
          id: 'bamboo_leaf_r_' + bi, z: 0.28 + bi * 0.02,
          points: leafPolygon({ x: bx + 1.5, y: 31.0, len: 22.0, width: 8.0, angleDeg: 34, bend: -2.0 }),
          fill: PAL.leafFresh, fill2: PAL.leafMid, stroke: PAL.ink, strokeWidth: 1.45,
          material: 'foliage', inflate: 0.40, maxRadius: 5, textureAngle: 0.7, inkRole: 'main'
        });
        b.addPolygon({
          id: 'bamboo_top_leaf_' + bi, z: 0.32 + bi * 0.02,
          points: leafPolygon({ x: bx, y: 23.0, len: 17.0, width: 6.8, angleDeg: bi === 0 ? 15 : 165, bend: 0 }),
          fill: PAL.leafFresh, fill2: PAL.leafMid, stroke: PAL.ink, strokeWidth: 1.35,
          material: 'foliage', inflate: 0.38, maxRadius: 5, textureAngle: 0, inkRole: 'detail'
        });
      }

      /* --- 中段（x≈74..134, y≈58..130）：縦長のしっかりした木枠に算木横桟が並ぶ数え盤・算器枠（目） --- */
      b.addPolygon({
        id: 'abacus_frame', z: 0.42,
        points: roundedRectPolygon(74.0, 58.0, 60.0, 72.0, 7.5, 30),
        fill: PAL.woodLight, fill2: PAL.woodMid, stroke: PAL.ink, strokeWidth: 2.3,
        material: 'wood', inflate: 0.56, maxRadius: 13, textureAngle: 0, inkRole: 'main'
      });
      b.addPolygon({
        id: 'abacus_board', z: 0.46,
        points: roundedRectPolygon(81.5, 65.5, 45.0, 57.0, 4.0, 24),
        fill: PAL.paper, fill2: PAL.clothTrim, stroke: PAL.inkSoft, strokeWidth: 1.35,
        material: 'wood', inflate: 0.22, maxRadius: 9, textureAngle: 0, inkRole: 'detail'
      });

      /* 算木の横桟 3 段（小篆「目」の横画群に対応） */
      var barYs = [79.5, 94.0, 108.5];
      for (var by = 0; by < barYs.length; by++) {
        b.addPolygon({
          id: 'abacus_bar_' + by, z: 0.52 + by * 0.02,
          points: roundedRectPolygon(80.5, barYs[by] - 2.6, 47.0, 5.2, 2.0, 18),
          fill: PAL.woodMid, fill2: PAL.woodDark, stroke: PAL.ink, strokeWidth: 1.3,
          material: 'wood', inflate: 0.38, maxRadius: 4, textureAngle: 0, inkRole: 'main'
        });
      }
      /* 各段に整然と並ぶ竹算木（細長い算木棒を並べて数える様子） */
      var rodRows = [
        { y: 72.0, xs: [88.0, 99.0, 110.0] },
        { y: 86.5, xs: [91.0, 104.0, 116.0] },
        { y: 101.0, xs: [88.0, 100.0, 112.0] },
        { y: 115.5, xs: [92.0, 108.0] }
      ];
      var rodIdx = 0;
      for (var rr = 0; rr < rodRows.length; rr++) {
        var row = rodRows[rr];
        for (var rx = 0; rx < row.xs.length; rx++) {
          b.addPolygon({
            id: 'rod_stick_' + (rodIdx++), z: 0.60 + rodIdx * 0.005,
            points: roundedRectPolygon(row.xs[rx] - 4.0, row.y - 2.2, 8.0, 4.4, 1.8, 16),
            fill: (rr + rx) % 2 === 0 ? PAL.bambooLight : PAL.gold,
            fill2: (rr + rx) % 2 === 0 ? PAL.bambooDark : PAL.gold2,
            stroke: PAL.ink, strokeWidth: 1.0,
            material: (rr + rx) % 2 === 0 ? 'wood' : 'gold', inflate: 0.42, maxRadius: 4, textureAngle: 0, inkRole: 'detail'
          });
        }
      }

      /* --- 下段（x≈64..144, y≈126..180）：算器を下から左右で恭しく支え持つ両手「廾（掌・指・手首）」 --- */
      /* 左手首・掌・支える 3 本指 */
      var armL = ribbonFromSpine([
        [75.0, 179.5, 7.0], [77.0, 160.0, 7.4], [78.0, 144.0, 7.2]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'hand_l_wrist', z: 0.72, points: armL.points, spine: armL.spine,
        fill: PAL.skin, fill2: PAL.skin2, stroke: PAL.ink, strokeWidth: 2.05,
        material: 'skin', inflate: 0.58, maxRadius: 9, textureAngle: 1.5, inkRole: 'main'
      });
      var palmL = sampleClosedSpline([
        [67.0, 138.0], [88.0, 136.0], [92.0, 149.0], [79.0, 156.0], [66.0, 149.0]
      ], 4);
      b.addPolygon({
        id: 'hand_l_palm', z: 0.76, points: palmL,
        fill: PAL.skin, fill2: PAL.skin2, stroke: PAL.ink, strokeWidth: 1.9,
        material: 'skin', inflate: 0.58, maxRadius: 8, textureAngle: 0.2, inkRole: 'main'
      });
      var lFingers = [
        [[70.0, 141.0, 3.6], [64.5, 126.0, 3.0]],
        [[77.5, 139.0, 3.6], [76.5, 124.0, 3.0]],
        [[86.0, 140.0, 3.5], [92.5, 128.0, 2.9]]
      ];
      for (var lfi = 0; lfi < lFingers.length; lfi++) {
        var lfr = ribbonFromSpine(lFingers[lfi], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
        b.addPolygon({
          id: 'hand_lf_' + lfi, z: 0.80 + lfi * 0.015, points: lfr.points, spine: lfr.spine,
          fill: PAL.skin, fill2: PAL.skin2, stroke: PAL.ink, strokeWidth: 1.55,
          material: 'skin', inflate: 0.46, maxRadius: 5, textureAngle: 1.4, inkRole: 'main'
        });
      }

      /* 右手首・掌・支える 3 本指 */
      var armR = ribbonFromSpine([
        [133.0, 179.5, 7.0], [131.0, 160.0, 7.4], [130.0, 144.0, 7.2]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'hand_r_wrist', z: 0.73, points: armR.points, spine: armR.spine,
        fill: PAL.skin, fill2: PAL.skin2, stroke: PAL.ink, strokeWidth: 2.05,
        material: 'skin', inflate: 0.58, maxRadius: 9, textureAngle: 1.64, inkRole: 'main'
      });
      var palmR = sampleClosedSpline([
        [141.0, 138.0], [120.0, 136.0], [116.0, 149.0], [129.0, 156.0], [142.0, 149.0]
      ], 4);
      b.addPolygon({
        id: 'hand_r_palm', z: 0.77, points: palmR,
        fill: PAL.skin, fill2: PAL.skin2, stroke: PAL.ink, strokeWidth: 1.9,
        material: 'skin', inflate: 0.58, maxRadius: 8, textureAngle: -0.2, inkRole: 'main'
      });
      var rFingers = [
        [[138.0, 141.0, 3.6], [143.5, 126.0, 3.0]],
        [[130.5, 139.0, 3.6], [131.5, 124.0, 3.0]],
        [[122.0, 140.0, 3.5], [115.5, 128.0, 2.9]]
      ];
      for (var rfi = 0; rfi < rFingers.length; rfi++) {
        var rfr = ribbonFromSpine(rFingers[rfi], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
        b.addPolygon({
          id: 'hand_rf_' + rfi, z: 0.81 + rfi * 0.015, points: rfr.points, spine: rfr.spine,
          fill: PAL.skin, fill2: PAL.skin2, stroke: PAL.ink, strokeWidth: 1.55,
          material: 'skin', inflate: 0.46, maxRadius: 5, textureAngle: 1.7, inkRole: 'main'
        });
      }

      /* 手首の袖口線と枠の木目ハイライト */
      b.addPolyline({
        id: 'wrist_cuff_l', z: 0.90, points: [[69.5, 172.0], [80.5, 172.0]],
        taper: [0.75, 0.75], stroke: PAL.cloth2, strokeWidth: 1.5,
        opacity: 0.82, material: 'cloth', carve: -0.25, inkRole: 'detail'
      });
      b.addPolyline({
        id: 'wrist_cuff_r', z: 0.91, points: [[127.5, 172.0], [138.5, 172.0]],
        taper: [0.75, 0.75], stroke: PAL.cloth2, strokeWidth: 1.5,
        opacity: 0.82, material: 'cloth', carve: -0.25, inkRole: 'detail'
      });
      b.addPolyline({
        id: 'frame_hi', z: 0.93, points: [[80.0, 61.5], [128.0, 61.5]],
        taper: [0.6, 0.6], stroke: PAL.woodHi, strokeWidth: 1.25,
        opacity: 0.75, material: 'wood', carve: 0.25, inkRole: 'detail'
      });

      return finalizeFitted(b, [60.8, 18.8, 147.7, 181.2], { maxStretch: 1.25 });
    }
  });
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
