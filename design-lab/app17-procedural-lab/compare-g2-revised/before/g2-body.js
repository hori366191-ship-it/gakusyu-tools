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

  /* ローカル共通部品：両手を広げる小さな子ども「子」（教で使用） */
  function drawChildInBox(b, pfx, box, zRange) {
    var tb = createBuilder(pfx);
    var cx = 100;

    /* 広げた左右の腕 */
    var armL = ribbonFromSpine([
      [cx - 10, 82, 7.2],
      [cx - 32, 76, 6.2],
      [cx - 52, 64, 4.8]
    ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
    tb.addPolygon({
      id: 'arm_l', z: 0.20, points: armL.points, spine: armL.spine,
      fill: PAL.clothWarm, fill2: PAL.clothWarm2, stroke: PAL.ink, strokeWidth: 2.1,
      material: 'cloth', inflate: 0.54, maxRadius: 9, textureAngle: 2.8, inkRole: 'main'
    });
    var armR = ribbonFromSpine([
      [cx + 10, 82, 7.2],
      [cx + 32, 76, 6.2],
      [cx + 52, 64, 4.8]
    ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
    tb.addPolygon({
      id: 'arm_r', z: 0.22, points: armR.points, spine: armR.spine,
      fill: PAL.clothWarm, fill2: PAL.clothWarm2, stroke: PAL.ink, strokeWidth: 2.1,
      material: 'cloth', inflate: 0.54, maxRadius: 9, textureAngle: 0.34, inkRole: 'main'
    });

    /* 両手 */
    tb.addPolygon({
      id: 'hand_l', z: 0.28, points: circlePolygon(cx - 56, 62, 6.2, 18),
      fill: PAL.skin, fill2: PAL.skin2, stroke: PAL.ink, strokeWidth: 1.7,
      material: 'skin', inflate: 0.48, maxRadius: 6, textureAngle: 0, inkRole: 'main'
    });
    tb.addPolygon({
      id: 'hand_r', z: 0.30, points: circlePolygon(cx + 56, 62, 6.2, 18),
      fill: PAL.skin, fill2: PAL.skin2, stroke: PAL.ink, strokeWidth: 1.7,
      material: 'skin', inflate: 0.48, maxRadius: 6, textureAngle: 0, inkRole: 'main'
    });

    /* おくるみ・古代着物の胴体 */
    var bodyPts = sampleClosedSpline([
      [cx - 17, 74], [cx + 17, 74],
      [cx + 22, 112], [cx + 14, 158],
      [cx, 174], [cx - 14, 158], [cx - 22, 112]
    ], 4);
    tb.addPolygon({
      id: 'body', z: 0.40, points: bodyPts,
      spine: [[cx, 80, 14], [cx, 122, 17], [cx, 162, 9]],
      fill: PAL.cloth, fill2: PAL.cloth2, stroke: PAL.ink, strokeWidth: 2.3,
      material: 'cloth', inflate: 0.66, maxRadius: 15, textureAngle: 1.57, inkRole: 'main'
    });

    /* 腰帯と襟線 */
    var sash = ribbonFromSpine([
      [cx - 20, 116, 4.0], [cx, 119, 4.4], [cx + 20, 116, 4.0]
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
      keepAspect: false, maxStretch: 1.45, zRange: zRange || [0.30, 0.70]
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
   * 2. 首（象形 / 単一シーン）
   * Stage 1 BBox: [52.8, 23.8, 147.3, 176.3]
   * ========================================================================== */
  P.registerChar('首', {
    meta: {
      grade: 2,
      group: 'body',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '上に豊かな髪の毛、下に大きな目と顔の輪郭を描いた人の頭部のかたち'
    },
    build: function () {
      var b = createBuilder('kubi_');

      /* 首元の襟と頸柱 */
      var neckPts = sampleClosedSpline([
        [83.0, 146.0], [117.0, 146.0], [122.0, 173.0],
        [100.0, 176.0], [78.0, 173.0]
      ], 4);
      b.addPolygon({
        id: 'neck', z: 0.16, points: neckPts,
        fill: PAL.skin2, fill2: PAL.earthMid, stroke: PAL.ink, strokeWidth: 2.1,
        material: 'skin', inflate: 0.52, maxRadius: 12, textureAngle: 1.57, inkRole: 'main'
      });
      var collar = ribbonFromSpine([
        [72.0, 169.0, 5.2], [100.0, 173.0, 5.8], [128.0, 169.0, 5.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'collar', z: 0.22, points: collar.points, spine: collar.spine,
        fill: PAL.cloth, fill2: PAL.cloth2, stroke: PAL.ink, strokeWidth: 2.0,
        material: 'cloth', inflate: 0.48, maxRadius: 8, textureAngle: 0, inkRole: 'main'
      });

      /* 左右の耳（正面頭部の両脇） */
      b.addPolygon({
        id: 'ear_l', z: 0.24, points: ellipsePolygon(58.5, 112.0, 7.5, 14.5, -0.1, 20),
        fill: PAL.skin, fill2: PAL.skin2, stroke: PAL.ink, strokeWidth: 1.9,
        material: 'skin', inflate: 0.50, maxRadius: 7, textureAngle: 1.57, inkRole: 'main'
      });
      b.addPolygon({
        id: 'ear_r', z: 0.25, points: ellipsePolygon(141.5, 112.0, 7.5, 14.5, 0.1, 20),
        fill: PAL.skin, fill2: PAL.skin2, stroke: PAL.ink, strokeWidth: 1.9,
        material: 'skin', inflate: 0.50, maxRadius: 7, textureAngle: 1.57, inkRole: 'main'
      });

      /* 端正な顔の輪郭（正面縦長の頭部） */
      var facePts = sampleClosedSpline([
        [66.0, 76.0], [100.0, 68.0], [134.0, 76.0],
        [140.0, 114.0], [129.0, 146.0], [100.0, 162.0],
        [71.0, 146.0], [60.0, 114.0]
      ], 5);
      b.addPolygon({
        id: 'face', z: 0.34, points: facePts,
        spine: [[100.0, 78.0, 26.0], [100.0, 116.0, 32.0], [100.0, 152.0, 18.0]],
        fill: PAL.skin, fill2: PAL.skin2, stroke: PAL.ink, strokeWidth: 2.4,
        material: 'skin', inflate: 0.70, maxRadius: 22, textureAngle: 1.57, inkRole: 'main'
      });

      /* 頭頂から豊かに立ちなびく髪の毛の束（甲骨文「首」上部の三房の髪） */
      var hairTufts = [
        { id: 'hair_l', pts: [[82.0, 72.0, 7.5], [70.0, 50.0, 7.2], [58.0, 30.0, 4.2]], z: 0.44 },
        { id: 'hair_c', pts: [[100.0, 70.0, 8.8], [98.0, 46.0, 8.2], [102.0, 25.0, 4.6]], z: 0.48 },
        { id: 'hair_r', pts: [[118.0, 72.0, 7.5], [130.0, 50.0, 7.2], [142.0, 30.0, 4.2]], z: 0.46 }
      ];
      for (var hi = 0; hi < hairTufts.length; hi++) {
        var ht = hairTufts[hi];
        var hrb = ribbonFromSpine(ht.pts, { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 4.5 });
        b.addPolygon({
          id: ht.id, z: ht.z, points: hrb.points, spine: hrb.spine,
          fill: PAL.hair, fill2: PAL.hair2, stroke: PAL.ink, strokeWidth: 2.1,
          material: 'hair', inflate: 0.56, maxRadius: 10, textureAngle: 1.57, inkRole: 'main'
        });
      }

      /* 生え際の髪帯と髪結び紐 */
      var hairline = sampleClosedSpline([
        [62.0, 82.0], [74.0, 62.0], [100.0, 58.0],
        [126.0, 62.0], [138.0, 82.0], [122.0, 75.0],
        [100.0, 73.0], [78.0, 75.0]
      ], 4);
      b.addPolygon({
        id: 'hair_crown', z: 0.52, points: hairline,
        fill: PAL.hair, fill2: PAL.hair2, stroke: PAL.ink, strokeWidth: 2.0,
        material: 'hair', inflate: 0.56, maxRadius: 11, textureAngle: 0, inkRole: 'main'
      });
      var hairBand = ribbonFromSpine([
        [68.0, 69.0, 3.0], [100.0, 65.5, 3.4], [132.0, 69.0, 3.0]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'hair_band', z: 0.56, points: hairBand.points, spine: hairBand.spine,
        fill: PAL.vermilion, fill2: PAL.vermilion2, stroke: PAL.ink, strokeWidth: 1.5,
        material: 'cloth', inflate: 0.42, maxRadius: 6, textureAngle: 0, inkRole: 'detail'
      });

      /* 顔中央の大きく印象的な「目」（甲骨文「首」の象徴的目玉・厳粛な古代図鑑調） */
      var eyeOuter = sampleClosedSpline([
        [72.0, 111.0], [86.0, 99.0], [100.0, 96.0], [114.0, 99.0],
        [128.0, 111.0], [114.0, 123.0], [100.0, 126.0], [86.0, 123.0]
      ], 4);
      b.addPolygon({
        id: 'eye_sclera', z: 0.64, points: eyeOuter,
        fill: PAL.paper, fill2: PAL.birdBelly2, stroke: PAL.ink, strokeWidth: 2.1,
        material: 'feather', inflate: 0.50, maxRadius: 12, textureAngle: 0, inkRole: 'main'
      });
      b.addPolygon({
        id: 'eye_iris', z: 0.70, points: circlePolygon(100.0, 111.0, 10.2, 24),
        fill: PAL.woodDark, fill2: PAL.hair2, stroke: PAL.inkDeep, strokeWidth: 1.6,
        material: 'hair', inflate: 0.58, maxRadius: 9, textureAngle: 0, inkRole: 'main'
      });
      b.addPolygon({
        id: 'eye_pupil', z: 0.75, points: circlePolygon(100.0, 111.0, 5.2, 20),
        fill: PAL.hair2, fill2: PAL.inkDeep, stroke: null, strokeWidth: 0,
        material: 'hair', inflate: 0.44, maxRadius: 5, textureAngle: 0, inkRole: 'main'
      });
      b.addPolygon({
        id: 'eye_glint', z: 0.79, points: circlePolygon(96.8, 107.6, 2.0, 16),
        fill: PAL.white, fill2: PAL.paper, stroke: null, strokeWidth: 0,
        material: 'feather', inflate: 0.16, maxRadius: 4, textureAngle: 0, inkRole: 'detail'
      });

      /* 端正な眉・鼻筋・顎の立体ライン・髪の艶筋 */
      b.addPolyline({
        id: 'brow_line', z: 0.84,
        points: sampleOpenSpline([[74.0, 91.0], [100.0, 86.5], [126.0, 91.0]], 4),
        taper: [0.7, 0.7], stroke: PAL.hair2, strokeWidth: 2.0,
        opacity: 0.90, material: 'hair', carve: -0.30, inkRole: 'detail'
      });
      b.addPolyline({
        id: 'nose_bridge', z: 0.86,
        points: sampleOpenSpline([[100.0, 128.0], [99.0, 139.0], [102.0, 143.0]], 3),
        taper: [0.6, 0.45], stroke: PAL.inkSoft, strokeWidth: 1.3,
        opacity: 0.72, material: 'skin', carve: -0.25, inkRole: 'detail'
      });
      b.addPolyline({
        id: 'hair_hi_1', z: 0.88,
        points: sampleOpenSpline([[98.0, 32.0], [96.5, 48.0], [98.0, 62.0]], 3),
        taper: [0.4, 0.7], stroke: PAL.hairHi, strokeWidth: 1.3,
        opacity: 0.75, material: 'hair', carve: 0.25, inkRole: 'detail'
      });
      b.addPolyline({
        id: 'hair_hi_2', z: 0.90,
        points: sampleOpenSpline([[66.0, 36.0], [72.0, 50.0], [79.0, 63.0]], 3),
        taper: [0.4, 0.7], stroke: PAL.hairHi, strokeWidth: 1.15,
        opacity: 0.68, material: 'hair', carve: 0.25, inkRole: 'detail'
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
   * 7. 声（旧字「聲」：左上 磬[石の打楽器] ＋ 右上 殳[バチを持つ手] ＋ 下 耳）
   * Stage 1 BBox: [48.6, 24.4, 146.7, 175.6]
   * ========================================================================== */
  P.registerChar('声', {
    meta: {
      grade: 2,
      group: 'body',
      kind: 'compound',
      stage1Label: '甲骨文',
      officialMemo: '吊るした石の打楽器『磬』をバチで打ち、その澄んだ響きを『耳』で聞くすがた'
    },
    build: function () {
      var b = createBuilder('koe_');

      /* --- 左上（x≈49..102, y≈25..102）：吊り紐と「へ」の字形の石製打楽器「磬（けい）」 --- */
      /* 吊り木と組紐 */
      var hangerBar = ribbonFromSpine([
        [54.0, 29.0, 3.2], [77.0, 27.5, 3.6], [96.0, 29.0, 3.2]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'hanger_bar', z: 0.16, points: hangerBar.points, spine: hangerBar.spine,
        fill: PAL.woodMid, fill2: PAL.woodDark, stroke: PAL.ink, strokeWidth: 1.8,
        material: 'wood', inflate: 0.42, maxRadius: 6, textureAngle: 0, inkRole: 'main'
      });
      var cord = ribbonFromSpine([
        [77.0, 29.0, 2.2], [77.0, 44.0, 2.2], [77.0, 56.0, 2.4]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'hanger_cord', z: 0.22, points: cord.points, spine: cord.spine,
        fill: PAL.vermilion, fill2: PAL.vermilion2, stroke: PAL.ink, strokeWidth: 1.4,
        material: 'cloth', inflate: 0.36, maxRadius: 4, textureAngle: 1.57, inkRole: 'main'
      });

      /* 「へ」の字形に折れた玉石の磬（けい）本体 */
      var keiStone = sampleClosedSpline([
        [77.0, 51.0], [92.0, 62.0], [102.0, 82.0],
        [93.0, 96.0], [77.0, 78.0], [60.0, 96.0],
        [50.0, 83.0], [61.0, 62.0]
      ], 4);
      b.addPolygon({
        id: 'kei_stone', z: 0.34, points: keiStone,
        fill: EXTRA.stoneSound, fill2: EXTRA.stoneSound2, stroke: PAL.ink, strokeWidth: 2.2,
        material: 'gold', inflate: 0.58, maxRadius: 13, textureAngle: -0.35, inkRole: 'main'
      });
      b.addPolygon({
        id: 'kei_hole', z: 0.40, points: circlePolygon(77.0, 60.0, 3.2, 16),
        fill: PAL.paper, fill2: PAL.clothTrim, stroke: PAL.ink, strokeWidth: 1.2,
        material: 'wood', inflate: 0.16, maxRadius: 4, textureAngle: 0, inkRole: 'detail'
      });
      b.addPolyline({
        id: 'kei_hi', z: 0.44,
        points: sampleOpenSpline([[56.0, 82.0], [77.0, 58.0], [96.0, 81.0]], 4),
        taper: [0.55, 0.55], stroke: EXTRA.stoneSoundHi, strokeWidth: 1.4,
        opacity: 0.80, material: 'gold', carve: 0.28, inkRole: 'detail'
      });

      /* --- 右上（x≈98..146, y≈26..104）：バチ（槌）を持って打つ手「殳」 --- */
      /* バチの柄と丸い打槌 */
      var malletShaft = ribbonFromSpine([
        [105.0, 44.0, 3.4], [116.0, 64.0, 3.8], [128.0, 86.0, 3.6]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'mallet_shaft', z: 0.38, points: malletShaft.points, spine: malletShaft.spine,
        fill: PAL.woodLight, fill2: PAL.woodDark, stroke: PAL.ink, strokeWidth: 1.85,
        material: 'wood', inflate: 0.48, maxRadius: 6, textureAngle: 1.05, inkRole: 'main'
      });
      b.addPolygon({
        id: 'mallet_head', z: 0.46,
        points: ellipsePolygon(104.0, 41.0, 9.5, 6.2, -0.55, 20),
        fill: PAL.gold, fill2: PAL.gold2, stroke: PAL.ink, strokeWidth: 1.8,
        material: 'gold', inflate: 0.56, maxRadius: 7, textureAngle: -0.5, inkRole: 'main'
      });
      /* バチを握る右手（前腕＋3 指） */
      var handArm = ribbonFromSpine([
        [144.0, 98.0, 7.6], [131.0, 86.0, 7.8], [120.0, 76.0, 7.0]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'hand_arm', z: 0.52, points: handArm.points, spine: handArm.spine,
        fill: PAL.skin, fill2: PAL.skin2, stroke: PAL.ink, strokeWidth: 1.9,
        material: 'skin', inflate: 0.58, maxRadius: 9, textureAngle: 2.3, inkRole: 'main'
      });
      var f1 = ribbonFromSpine([[122.0, 68.0, 3.8], [110.0, 68.0, 3.4]], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'hand_f1', z: 0.58, points: f1.points, spine: f1.spine,
        fill: PAL.skin, fill2: PAL.skin2, stroke: PAL.ink, strokeWidth: 1.5,
        material: 'skin', inflate: 0.44, maxRadius: 5, textureAngle: 0, inkRole: 'main'
      });
      var f2 = ribbonFromSpine([[126.0, 78.0, 3.8], [114.0, 80.0, 3.4]], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'hand_f2', z: 0.60, points: f2.points, spine: f2.spine,
        fill: PAL.skin, fill2: PAL.skin2, stroke: PAL.ink, strokeWidth: 1.5,
        material: 'skin', inflate: 0.44, maxRadius: 5, textureAngle: 0, inkRole: 'main'
      });

      /* 澄んだ音色の響き弧（石磬から耳へ届く音波） */
      b.addPolyline({
        id: 'wave_1', z: 0.64,
        points: sampleOpenSpline([[80.0, 91.0], [88.0, 97.0], [98.0, 94.0]], 3),
        taper: [0.45, 0.45], stroke: PAL.gold2, strokeWidth: 1.35,
        opacity: 0.78, material: 'gold', carve: 0.25, inkRole: 'detail'
      });
      b.addPolyline({
        id: 'wave_2', z: 0.66,
        points: sampleOpenSpline([[74.0, 98.0], [88.0, 105.0], [104.0, 100.0]], 3),
        taper: [0.45, 0.45], stroke: PAL.gold2, strokeWidth: 1.2,
        opacity: 0.68, material: 'gold', carve: 0.25, inkRole: 'detail'
      });

      /* --- 下中央（x≈70..126, y≈104..175）：音を聞く「耳」 --- */
      addFittedRig(b, R.earRig, 'ear_', [70.0, 104.0, 126.0, 175.0], {}, {
        keepAspect: false, maxStretch: 1.35, zRange: [0.70, 0.96]
      });

      return finalizeFitted(b, [48.6, 24.4, 146.7, 175.6], { maxStretch: 1.25 });
    }
  });

  /* ==========================================================================
   * 8. 長（象形 / 極細縦長：左向きに腰を曲げて杖をつき長い髪をなびかせる老人）
   * Stage 1 BBox: [76.7, 24.5, 123.3, 175.6]（個別要件: w <= 80 && h >= 110）
   * ========================================================================== */
  P.registerChar('長', {
    meta: {
      grade: 2,
      group: 'body',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '頭から背中へ長い白髪をなびかせ、左向きに杖をついて立つ長老のすがた'
    },
    build: function () {
      var b = createBuilder('nagai_');

      /* 接地影（glow） */
      b.addPolygon({
        id: 'shadow', z: 0.04,
        points: ellipsePolygon(100.0, 174.0, 24.0, 4.5, 0, 20),
        fill: PAL.earthShadow, fill2: PAL.woodDark, opacity: 0.22,
        stroke: null, strokeWidth: 0, material: 'wood', inflate: 0.12, maxRadius: 8, textureAngle: 0, inkRole: 'glow'
      });

      /* 左前に真っすぐ立てた長い木杖（x≈78..85, y≈56..175） */
      var staff = ribbonFromSpine([
        [81.5, 56.0, 3.0], [80.8, 114.0, 3.2], [79.8, 173.0, 2.8]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'staff', z: 0.20, points: staff.points, spine: staff.spine,
        fill: PAL.woodLight, fill2: PAL.woodDark, stroke: PAL.ink, strokeWidth: 1.9,
        material: 'wood', inflate: 0.50, maxRadius: 6, textureAngle: 1.57, inkRole: 'main'
      });
      b.addPolyline({
        id: 'staff_hi', z: 0.24, points: [[80.4, 62.0], [79.2, 166.0]],
        taper: [0.6, 0.3], stroke: PAL.woodHi, strokeWidth: 1.0,
        opacity: 0.72, material: 'wood', carve: 0.25, inkRole: 'detail'
      });

      /* 細身の立ち脚と履物 */
      var legBack = ribbonFromSpine([
        [105.0, 126.0, 4.4], [107.0, 150.0, 4.0], [108.5, 170.0, 3.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'leg_back', z: 0.26, points: legBack.points, spine: legBack.spine,
        fill: PAL.cloth2, fill2: PAL.clothDark, stroke: PAL.ink, strokeWidth: 1.8,
        material: 'cloth', inflate: 0.44, maxRadius: 6, textureAngle: 1.57, inkRole: 'main'
      });
      var legFront = ribbonFromSpine([
        [98.0, 126.0, 4.6], [96.0, 150.0, 4.2], [93.5, 170.0, 3.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'leg_front', z: 0.30, points: legFront.points, spine: legFront.spine,
        fill: PAL.cloth, fill2: PAL.cloth2, stroke: PAL.ink, strokeWidth: 1.9,
        material: 'cloth', inflate: 0.48, maxRadius: 6, textureAngle: 1.57, inkRole: 'main'
      });
      b.addPolygon({
        id: 'shoe_front', z: 0.34, points: ellipsePolygon(91.5, 172.5, 6.0, 3.0, 0, 16),
        fill: PAL.woodDark, fill2: PAL.hair2, stroke: PAL.ink, strokeWidth: 1.4,
        material: 'wood', inflate: 0.34, maxRadius: 4, textureAngle: 0, inkRole: 'detail'
      });
      b.addPolygon({
        id: 'shoe_back', z: 0.32, points: ellipsePolygon(107.0, 172.5, 5.5, 2.8, 0, 16),
        fill: PAL.woodDark, fill2: PAL.hair2, stroke: PAL.ink, strokeWidth: 1.4,
        material: 'wood', inflate: 0.34, maxRadius: 4, textureAngle: 0, inkRole: 'detail'
      });

      /* 左向きにやや前屈みになった細長い古代長衣 */
      var robePts = sampleClosedSpline([
        [92.0, 68.0], [108.0, 70.0], [114.0, 102.0],
        [113.0, 142.0], [92.0, 144.0], [88.0, 106.0]
      ], 4);
      b.addPolygon({
        id: 'robe', z: 0.42, points: robePts,
        spine: [[100.0, 74.0, 9.0], [101.0, 108.0, 11.0], [102.0, 138.0, 9.5]],
        fill: PAL.cloth, fill2: PAL.cloth2, stroke: PAL.ink, strokeWidth: 2.1,
        material: 'cloth', inflate: 0.60, maxRadius: 11, textureAngle: 1.57, inkRole: 'main'
      });
      var sash = ribbonFromSpine([
        [89.5, 106.0, 2.8], [101.5, 108.0, 3.0], [113.0, 106.0, 2.8]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'sash', z: 0.48, points: sash.points, spine: sash.spine,
        fill: PAL.gold, fill2: PAL.gold2, stroke: PAL.ink, strokeWidth: 1.4,
        material: 'gold', inflate: 0.40, maxRadius: 5, textureAngle: 0, inkRole: 'detail'
      });

      /* 左前の杖へ伸ばして握る腕と手 */
      var arm = ribbonFromSpine([
        [97.0, 79.0, 4.4], [89.0, 88.0, 4.0], [82.0, 92.0, 3.5]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'arm', z: 0.54, points: arm.points, spine: arm.spine,
        fill: PAL.clothLight, fill2: PAL.cloth, stroke: PAL.ink, strokeWidth: 1.8,
        material: 'cloth', inflate: 0.48, maxRadius: 6, textureAngle: 2.6, inkRole: 'main'
      });
      b.addPolygon({
        id: 'hand', z: 0.58, points: circlePolygon(81.5, 92.5, 4.2, 18),
        fill: PAL.skin, fill2: PAL.skin2, stroke: PAL.ink, strokeWidth: 1.5,
        material: 'skin', inflate: 0.44, maxRadius: 5, textureAngle: 0, inkRole: 'main'
      });

      /* 左向きの老人の頭部（簡潔な古代図鑑横顔） */
      b.addPolygon({
        id: 'head', z: 0.64, points: ellipsePolygon(95.5, 53.0, 11.2, 12.2, -0.15, 22),
        fill: PAL.skin, fill2: PAL.skin2, stroke: PAL.ink, strokeWidth: 2.0,
        material: 'skin', inflate: 0.64, maxRadius: 10, textureAngle: 0, inkRole: 'main'
      });

      /* 頭上から背中・腰まで長く垂れなびく白髪・長髪（甲骨文「長」の象徴） */
      var longHairMain = ribbonFromSpine([
        [91.0, 38.0, 6.2], [105.0, 34.0, 7.6], [116.5, 52.0, 7.2],
        [119.5, 86.0, 6.0], [120.5, 118.0, 4.4], [118.0, 144.0, 2.2]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 4.0 });
      b.addPolygon({
        id: 'long_hair_main', z: 0.72, points: longHairMain.points, spine: longHairMain.spine,
        fill: EXTRA.silverHair, fill2: EXTRA.silverHair2, stroke: PAL.ink, strokeWidth: 2.0,
        material: 'feather', inflate: 0.56, maxRadius: 9, textureAngle: 1.57, inkRole: 'main'
      });
      /* 頭頂から上へふわりと舞う白髪の頂房 */
      var topCrest = ribbonFromSpine([
        [94.0, 39.0, 4.2], [102.0, 29.0, 3.8], [114.0, 26.5, 2.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 3.0 });
      b.addPolygon({
        id: 'long_hair_top', z: 0.76, points: topCrest.points, spine: topCrest.spine,
        fill: EXTRA.silverHairHi, fill2: EXTRA.silverHair2, stroke: PAL.ink, strokeWidth: 1.7,
        material: 'feather', inflate: 0.46, maxRadius: 6, textureAngle: -0.2, inkRole: 'main'
      });
      /* 髪を束ねるかんざし・紐 */
      b.addPolygon({
        id: 'hair_pin', z: 0.80, points: roundedRectPolygon(98.0, 36.0, 14.0, 4.6, 2.0, 18),
        fill: PAL.vermilion, fill2: PAL.vermilion2, stroke: PAL.ink, strokeWidth: 1.2,
        material: 'cloth', inflate: 0.36, maxRadius: 4, textureAngle: 0.1, inkRole: 'detail'
      });
      /* 長髪の流れる毛筋ハイライト */
      b.addPolyline({
        id: 'hair_strand_1', z: 0.86,
        points: sampleOpenSpline([[107.0, 39.0], [116.5, 68.0], [118.5, 110.0], [117.5, 134.0]], 4),
        taper: [0.7, 0.25], stroke: PAL.white, strokeWidth: 1.15,
        opacity: 0.82, material: 'feather', carve: 0.25, inkRole: 'detail'
      });
      b.addPolyline({
        id: 'hair_strand_2', z: 0.88,
        points: sampleOpenSpline([[103.0, 46.0], [112.5, 76.0], [114.5, 112.0]], 4),
        taper: [0.6, 0.25], stroke: PAL.stoneMid, strokeWidth: 1.0,
        opacity: 0.65, material: 'feather', carve: -0.25, inkRole: 'detail'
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
   * 11. 丸（象形 / 左向きに背中を丸めて前傾しころりと転がる人）
   * Stage 1 BBox: [45.3, 40.3, 161.4, 172.1]
   * ========================================================================== */
  P.registerChar('丸', {
    meta: {
      grade: 2,
      group: 'body',
      kind: 'pictograph',
      stage1Label: '小篆',
      officialMemo: '左向きに背中を丸めて前傾し、ころりと転がる人のすがた'
    },
    build: function () {
      var b = createBuilder('maru_');

      /* 地面の影（glow） */
      b.addPolygon({
        id: 'ground_shadow', z: 0.04,
        points: ellipsePolygon(104.0, 170.0, 52.0, 6.5, 0, 24),
        fill: PAL.earthShadow, fill2: PAL.woodDark, opacity: 0.22,
        stroke: null, strokeWidth: 0, material: 'wood', inflate: 0.12, maxRadius: 12, textureAngle: 0, inkRole: 'glow'
      });

      /* 転がる勢いを示す穏やかな回転軌道線 */
      b.addPolyline({
        id: 'roll_arc_1', z: 0.14,
        points: sampleOpenSpline([[56.0, 66.0], [74.0, 44.0], [108.0, 40.0]], 4),
        taper: [0.3, 0.75], stroke: PAL.earthMid, strokeWidth: 1.4,
        opacity: 0.62, material: 'wood', carve: 0.2, inkRole: 'detail'
      });
      b.addPolyline({
        id: 'roll_arc_2', z: 0.16,
        points: sampleOpenSpline([[152.0, 82.0], [160.0, 114.0], [150.0, 146.0]], 4),
        taper: [0.7, 0.3], stroke: PAL.earthMid, strokeWidth: 1.4,
        opacity: 0.62, material: 'wood', carve: 0.2, inkRole: 'detail'
      });

      /* 折りたたんで右下から後ろへ丸める脚と足 */
      var backLeg = ribbonFromSpine([
        [124.0, 128.0, 11.0], [140.0, 152.0, 10.2], [116.0, 166.0, 8.8], [86.0, 164.0, 6.8]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'leg_folded', z: 0.26, points: backLeg.points, spine: backLeg.spine,
        fill: PAL.cloth2, fill2: PAL.clothDark, stroke: PAL.ink, strokeWidth: 2.3,
        material: 'cloth', inflate: 0.60, maxRadius: 13, textureAngle: 0.2, inkRole: 'main'
      });
      b.addPolygon({
        id: 'foot', z: 0.30, points: ellipsePolygon(80.0, 163.0, 9.0, 5.2, -0.2, 18),
        fill: PAL.woodDark, fill2: PAL.hair2, stroke: PAL.ink, strokeWidth: 1.7,
        material: 'wood', inflate: 0.40, maxRadius: 6, textureAngle: 0, inkRole: 'detail'
      });

      /* 大きく丸まった背中と古代上衣 */
      var curledTorso = sampleClosedSpline([
        [78.0, 66.0], [114.0, 52.0], [146.0, 72.0],
        [152.0, 112.0], [134.0, 146.0], [102.0, 138.0],
        [92.0, 104.0], [74.0, 88.0]
      ], 5);
      b.addPolygon({
        id: 'torso_curled', z: 0.42, points: curledTorso,
        spine: [[94.0, 68.0, 18.0], [128.0, 84.0, 22.0], [132.0, 126.0, 18.0]],
        fill: PAL.clothWarm, fill2: PAL.clothWarm2, stroke: PAL.ink, strokeWidth: 2.4,
        material: 'cloth', inflate: 0.68, maxRadius: 20, textureAngle: 0.8, inkRole: 'main'
      });

      /* 腰帯の曲線 */
      var belt = ribbonFromSpine([
        [102.0, 114.0, 4.4], [122.0, 110.0, 4.6], [144.0, 114.0, 4.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'belt', z: 0.50, points: belt.points, spine: belt.spine,
        fill: PAL.gold, fill2: PAL.gold2, stroke: PAL.ink, strokeWidth: 1.6,
        material: 'gold', inflate: 0.44, maxRadius: 6, textureAngle: 0, inkRole: 'detail'
      });

      /* 左前方へ丸く突き出す腕と手 */
      var arm = ribbonFromSpine([
        [96.0, 96.0, 7.6], [70.0, 114.0, 6.8], [52.0, 136.0, 5.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'arm_front', z: 0.58, points: arm.points, spine: arm.spine,
        fill: PAL.clothWarm, fill2: PAL.clothWarm2, stroke: PAL.ink, strokeWidth: 2.1,
        material: 'cloth', inflate: 0.54, maxRadius: 9, textureAngle: 2.3, inkRole: 'main'
      });
      b.addPolygon({
        id: 'hand_front', z: 0.62, points: ellipsePolygon(50.0, 141.0, 6.5, 5.5, 0.4, 18),
        fill: PAL.skin, fill2: PAL.skin2, stroke: PAL.ink, strokeWidth: 1.7,
        material: 'skin', inflate: 0.46, maxRadius: 6, textureAngle: 0, inkRole: 'main'
      });

      /* 左下へうなずく頭部と結い髪（古代図鑑横顔） */
      b.addPolygon({
        id: 'head', z: 0.70, points: ellipsePolygon(72.0, 82.0, 17.5, 18.5, -0.35, 26),
        fill: PAL.skin, fill2: PAL.skin2, stroke: PAL.ink, strokeWidth: 2.2,
        material: 'skin', inflate: 0.68, maxRadius: 14, textureAngle: 0, inkRole: 'main'
      });
      var hair = sampleClosedSpline([
        [64.0, 62.0], [88.0, 62.0], [94.0, 82.0], [84.0, 96.0], [78.0, 78.0]
      ], 4);
      b.addPolygon({
        id: 'hair', z: 0.76, points: hair,
        fill: PAL.hair, fill2: PAL.hair2, stroke: PAL.ink, strokeWidth: 1.9,
        material: 'hair', inflate: 0.54, maxRadius: 10, textureAngle: 0.4, inkRole: 'main'
      });
      b.addPolygon({
        id: 'hair_bun', z: 0.80, points: ellipsePolygon(92.0, 62.0, 7.8, 6.2, 0.3, 18),
        fill: PAL.hair, fill2: PAL.hair2, stroke: PAL.ink, strokeWidth: 1.6,
        material: 'hair', inflate: 0.48, maxRadius: 6, textureAngle: 0, inkRole: 'main'
      });

      /* 背中の丸みドレープ線 */
      b.addPolyline({
        id: 'back_curve_hi', z: 0.86,
        points: sampleOpenSpline([[102.0, 62.0], [132.0, 72.0], [144.0, 102.0]], 4),
        taper: [0.65, 0.35], stroke: PAL.clothTrim, strokeWidth: 1.4,
        opacity: 0.72, material: 'cloth', carve: 0.25, inkRole: 'detail'
      });

      return finalizeFitted(b, [45.3, 40.3, 161.4, 172.1], { maxStretch: 1.25 });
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
   * 13. 多（会意 / 霜降り筋目のある切り身の肉を上下に 2 枚重ねた形）
   * Stage 1 BBox: [43.7, 22.9, 150.5, 178.3]
   * ========================================================================== */
  P.registerChar('多', {
    meta: {
      grade: 2,
      group: 'body',
      kind: 'compound',
      stage1Label: '甲骨文',
      officialMemo: '霜降り筋目のある切り身の肉（夕／肉）を上下に二枚重ねて『おおい』を表す字'
    },
    build: function () {
      var b = createBuilder('ooi_');

      /* 切り身の肉 1 枚を描くローカル補助（上段と下段の間に明確な余白を確保） */
      function drawMeatCut(pfx, cx, cy, zBase, tiltDeg) {
        var rad = tiltDeg * Math.PI / 180;
        var cR = Math.cos(rad);
        var sR = Math.sin(rad);
        function mp(lx, ly) {
          return [round2(cx + lx * cR - ly * sR), round2(cy + lx * sR + ly * cR)];
        }

        /* 肉の外側脂身・皮帯（緩やかな三日月切り身シルエット） */
        var outerPts = sampleClosedSpline([
          mp(-48, -10), mp(-14, -30), mp(28, -28), mp(50, -6),
          mp(42, 22), mp(6, 30), mp(-34, 24), mp(-50, 8)
        ], 5);
        b.addPolygon({
          id: pfx + 'rind', z: zBase, points: outerPts,
          fill: EXTRA.meatFat, fill2: PAL.shellMid, stroke: PAL.ink, strokeWidth: 2.3,
          material: 'skin', inflate: 0.60, maxRadius: 16, textureAngle: rad, inkRole: 'main'
        });

        /* 赤身の切り身本体 */
        var redPts = sampleClosedSpline([
          mp(-42, -6), mp(-12, -23), mp(24, -21), mp(43, -3),
          mp(35, 16), mp(4, 23), mp(-29, 17), mp(-43, 6)
        ], 5);
        b.addPolygon({
          id: pfx + 'red', z: zBase + 0.06, points: redPts,
          fill: EXTRA.meatRed, fill2: EXTRA.meatDeep, stroke: PAL.inkSoft, strokeWidth: 1.5,
          material: 'flame', inflate: 0.66, maxRadius: 15, textureAngle: rad, inkRole: 'main'
        });

        /* 霜降り脂の筋帯 2 本（古文字「肉」の内側二本筋に対応） */
        var marb1 = ribbonFromSpine([
          [mp(-28, -4)[0], mp(-28, -4)[1], 2.6],
          [mp(-4, -10)[0], mp(-4, -10)[1], 3.0],
          [mp(24, -6)[0], mp(24, -6)[1], 2.4]
        ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
        b.addPolygon({
          id: pfx + 'marb1', z: zBase + 0.12, points: marb1.points, spine: marb1.spine,
          fill: EXTRA.meatMarb, fill2: EXTRA.meatFat, stroke: null, strokeWidth: 0,
          opacity: 0.88, material: 'feather', inflate: 0.34, maxRadius: 6, textureAngle: rad, inkRole: 'detail'
        });

        var marb2 = ribbonFromSpine([
          [mp(-24, 10)[0], mp(-24, 10)[1], 2.4],
          [mp(4, 11)[0], mp(4, 11)[1], 2.8],
          [mp(28, 6)[0], mp(28, 6)[1], 2.2]
        ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
        b.addPolygon({
          id: pfx + 'marb2', z: zBase + 0.15, points: marb2.points, spine: marb2.spine,
          fill: EXTRA.meatMarb, fill2: EXTRA.meatFat, stroke: null, strokeWidth: 0,
          opacity: 0.84, material: 'feather', inflate: 0.32, maxRadius: 6, textureAngle: rad, inkRole: 'detail'
        });

        /* 肉の繊維・つやハイライト */
        b.addPolyline({
          id: pfx + 'grain', z: zBase + 0.20,
          points: sampleOpenSpline([mp(-34, 2), mp(-2, -1), mp(30, 1)], 4),
          taper: [0.65, 0.35], stroke: EXTRA.meatDeep, strokeWidth: 1.3,
          opacity: 0.72, material: 'flame', carve: -0.32, inkRole: 'detail'
        });
        b.addPolyline({
          id: pfx + 'hi', z: zBase + 0.23,
          points: sampleOpenSpline([mp(-24, -17), mp(4, -18), mp(26, -13)], 3),
          taper: [0.55, 0.35], stroke: PAL.white, strokeWidth: 1.25,
          opacity: 0.68, material: 'skin', carve: 0.25, inkRole: 'detail'
        });
      }

      /* 上段の肉（y≈24..88）と下段の肉（y≈110..176）：間に明確な余白（約 22px） */
      drawMeatCut('top_', 96.0, 56.0, 0.16, -7);
      drawMeatCut('bot_', 98.0, 144.0, 0.56, 6);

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
   * 15. 考（象形 / 長い髪をなびかせ腰を曲げて長い杖をついて立つ老人）
   * Stage 1 BBox: [44.1, 18.2, 154.0, 179.2]
   * ========================================================================== */
  P.registerChar('考', {
    meta: {
      grade: 2,
      group: 'body',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '長い白髪をなびかせ、腰を曲げて長い杖をついて立つ長老（老と同源）のすがた'
    },
    build: function () {
      var b = createBuilder('kangaeru_');

      /* 接地影（glow） */
      b.addPolygon({
        id: 'shadow', z: 0.04,
        points: ellipsePolygon(100.0, 176.0, 48.0, 6.0, 0, 24),
        fill: PAL.earthShadow, fill2: PAL.woodDark, opacity: 0.22,
        stroke: null, strokeWidth: 0, material: 'wood', inflate: 0.12, maxRadius: 12, textureAngle: 0, inkRole: 'glow'
      });

      /* 下端が少し曲がった長い木杖（右前から中央下へ支える「丂」の曲がり杖） */
      var cane = ribbonFromSpine([
        [144.0, 74.0, 4.4], [136.0, 110.0, 4.6], [126.0, 146.0, 4.4],
        [120.0, 171.0, 4.0], [105.0, 175.0, 3.2]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'cane', z: 0.22, points: cane.points, spine: cane.spine,
        fill: PAL.woodLight, fill2: PAL.woodDark, stroke: PAL.ink, strokeWidth: 2.2,
        material: 'wood', inflate: 0.56, maxRadius: 8, textureAngle: 1.75, inkRole: 'main'
      });
      /* 杖の上端曲がり握り */
      var caneHook = ribbonFromSpine([
        [134.0, 64.0, 3.6], [144.0, 66.0, 4.2], [150.0, 76.0, 3.8]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'cane_hook', z: 0.25, points: caneHook.points, spine: caneHook.spine,
        fill: PAL.woodMid, fill2: PAL.woodDark, stroke: PAL.ink, strokeWidth: 1.8,
        material: 'wood', inflate: 0.44, maxRadius: 6, textureAngle: 0.5, inkRole: 'main'
      });

      /* 腰を曲げて踏ん張る老人の両脚 */
      var legL = ribbonFromSpine([
        [72.0, 122.0, 6.4], [64.0, 148.0, 5.4], [58.0, 171.0, 4.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'leg_l', z: 0.28, points: legL.points, spine: legL.spine,
        fill: PAL.cloth2, fill2: PAL.clothDark, stroke: PAL.ink, strokeWidth: 2.0,
        material: 'cloth', inflate: 0.50, maxRadius: 8, textureAngle: 1.7, inkRole: 'main'
      });
      var legR = ribbonFromSpine([
        [86.0, 122.0, 6.4], [86.0, 148.0, 5.6], [82.0, 171.0, 4.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'leg_r', z: 0.30, points: legR.points, spine: legR.spine,
        fill: PAL.cloth, fill2: PAL.cloth2, stroke: PAL.ink, strokeWidth: 2.0,
        material: 'cloth', inflate: 0.50, maxRadius: 8, textureAngle: 1.6, inkRole: 'main'
      });
      b.addPolygon({
        id: 'shoe_l', z: 0.33, points: ellipsePolygon(62.0, 174.0, 8.2, 3.8, 0, 18),
        fill: PAL.woodDark, fill2: PAL.hair2, stroke: PAL.ink, strokeWidth: 1.5,
        material: 'wood', inflate: 0.36, maxRadius: 5, textureAngle: 0, inkRole: 'detail'
      });
      b.addPolygon({
        id: 'shoe_r', z: 0.34, points: ellipsePolygon(86.0, 174.0, 8.2, 3.8, 0, 18),
        fill: PAL.woodDark, fill2: PAL.hair2, stroke: PAL.ink, strokeWidth: 1.5,
        material: 'wood', inflate: 0.36, maxRadius: 5, textureAngle: 0, inkRole: 'detail'
      });

      /* 深く前傾した背中と古代の落ち着いた長衣 */
      var robePts = sampleClosedSpline([
        [66.0, 64.0], [104.0, 56.0], [122.0, 74.0],
        [106.0, 120.0], [88.0, 142.0], [60.0, 136.0], [58.0, 96.0]
      ], 5);
      b.addPolygon({
        id: 'robe', z: 0.42, points: robePts,
        spine: [[86.0, 68.0, 16.0], [84.0, 100.0, 18.0], [74.0, 130.0, 14.0]],
        fill: PAL.cloth, fill2: PAL.cloth2, stroke: PAL.ink, strokeWidth: 2.3,
        material: 'cloth', inflate: 0.64, maxRadius: 17, textureAngle: 1.2, inkRole: 'main'
      });
      var sash = ribbonFromSpine([
        [60.0, 106.0, 3.8], [82.0, 108.0, 4.2], [104.0, 102.0, 3.8]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'sash', z: 0.48, points: sash.points, spine: sash.spine,
        fill: PAL.gold, fill2: PAL.gold2, stroke: PAL.ink, strokeWidth: 1.5,
        material: 'gold', inflate: 0.42, maxRadius: 6, textureAngle: 0, inkRole: 'detail'
      });

      /* 杖をしっかりと握る右腕と手 */
      var arm = ribbonFromSpine([
        [104.0, 76.0, 6.2], [122.0, 82.0, 5.8], [136.0, 84.0, 5.0]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'arm', z: 0.56, points: arm.points, spine: arm.spine,
        fill: PAL.clothLight, fill2: PAL.cloth, stroke: PAL.ink, strokeWidth: 2.0,
        material: 'cloth', inflate: 0.52, maxRadius: 8, textureAngle: 0.2, inkRole: 'main'
      });
      b.addPolygon({
        id: 'hand', z: 0.60, points: circlePolygon(139.0, 84.5, 5.6, 18),
        fill: PAL.skin, fill2: PAL.skin2, stroke: PAL.ink, strokeWidth: 1.6,
        material: 'skin', inflate: 0.48, maxRadius: 6, textureAngle: 0, inkRole: 'main'
      });

      /* 前傾した老人の頭部と顎ひげ・長く後ろへなびく白髪 */
      b.addPolygon({
        id: 'head', z: 0.66, points: ellipsePolygon(112.0, 48.0, 15.0, 16.0, 0.2, 24),
        fill: PAL.skin, fill2: PAL.skin2, stroke: PAL.ink, strokeWidth: 2.1,
        material: 'skin', inflate: 0.66, maxRadius: 13, textureAngle: 0, inkRole: 'main'
      });
      var beard = ribbonFromSpine([
        [120.0, 58.0, 4.4], [124.0, 69.0, 3.6], [122.0, 78.0, 1.8]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.5 });
      b.addPolygon({
        id: 'beard', z: 0.70, points: beard.points, spine: beard.spine,
        fill: EXTRA.silverHair, fill2: EXTRA.silverHair2, stroke: PAL.ink, strokeWidth: 1.5,
        material: 'feather', inflate: 0.44, maxRadius: 5, textureAngle: 1.57, inkRole: 'detail'
      });
      /* 頭上から左後方へ豊かになびく長い白髪 2 房 */
      var hairFlow1 = ribbonFromSpine([
        [114.0, 32.0, 7.6], [92.0, 23.0, 8.2], [66.0, 32.0, 7.2], [47.0, 54.0, 3.6]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 4.5 });
      b.addPolygon({
        id: 'hair_flow_1', z: 0.76, points: hairFlow1.points, spine: hairFlow1.spine,
        fill: EXTRA.silverHair, fill2: EXTRA.silverHair2, stroke: PAL.ink, strokeWidth: 2.1,
        material: 'feather', inflate: 0.58, maxRadius: 10, textureAngle: 2.6, inkRole: 'main'
      });
      var hairFlow2 = ribbonFromSpine([
        [102.0, 40.0, 6.4], [78.0, 46.0, 5.8], [52.0, 68.0, 3.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 3.8 });
      b.addPolygon({
        id: 'hair_flow_2', z: 0.80, points: hairFlow2.points, spine: hairFlow2.spine,
        fill: EXTRA.silverHairHi, fill2: EXTRA.silverHair2, stroke: PAL.ink, strokeWidth: 1.8,
        material: 'feather', inflate: 0.48, maxRadius: 8, textureAngle: 2.5, inkRole: 'main'
      });

      /* 白髪の毛筋と杖の木目ハイライト */
      b.addPolyline({
        id: 'hair_hi', z: 0.86,
        points: sampleOpenSpline([[106.0, 28.0], [84.0, 27.0], [58.0, 44.0]], 4),
        taper: [0.65, 0.25], stroke: PAL.white, strokeWidth: 1.3,
        opacity: 0.84, material: 'feather', carve: 0.25, inkRole: 'detail'
      });
      b.addPolyline({
        id: 'cane_hi', z: 0.88,
        points: sampleOpenSpline([[142.0, 82.0], [133.0, 120.0], [122.0, 162.0]], 4),
        taper: [0.6, 0.3], stroke: PAL.woodHi, strokeWidth: 1.15,
        opacity: 0.72, material: 'wood', carve: 0.25, inkRole: 'detail'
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
      officialMemo: '両開きの大きな木の門『門』の間で、外の音に聞き入る『耳』を合わせた字'
    },
    phonoParts: function () {
      /* 音符「門」：外枠全体 [10.0, 6.0, 190.0, 192.0] に両開きの大きな木の門 */
      var phoB = createBuilder('kiku_pho_');
      addFittedRig(phoB, R.gateDoubleRig, 'gat_', [10.5, 14.0, 189.5, 191.5], {}, {
        keepAspect: false, maxStretch: 1.35, zRange: [0.10, 0.46]
      });
      /* 上端の冠木（まぐさ）と軒庇（y=6.5..24） */
      phoB.addPolygon({
        id: 'lintel_roof', z: 0.50,
        points: roundedRectPolygon(10.5, 6.5, 179.0, 16.5, 5.5, 32),
        fill: PAL.woodMid, fill2: PAL.woodDark, stroke: PAL.ink, strokeWidth: 2.3,
        material: 'wood', inflate: 0.52, maxRadius: 11, textureAngle: 0, inkRole: 'main'
      });
      phoB.addPolyline({
        id: 'lintel_hi', z: 0.54, points: [[20.0, 11.5], [180.0, 11.5]],
        taper: [0.65, 0.65], stroke: PAL.woodHi, strokeWidth: 1.4,
        opacity: 0.74, material: 'wood', carve: 0.25, inkRole: 'detail'
      });

      /* 意符「耳」：中央下部 [64.0, 88.0, 136.0, 188.0] で門越しに音へ耳を澄ます */
      var semB = createBuilder('kiku_sem_');
      addFittedRig(semB, R.earRig, 'ear_', [64.5, 88.5, 135.5, 187.5], {}, {
        keepAspect: false, maxStretch: 1.35, zRange: [0.62, 0.92]
      });
      /* 門の向こうから届く微かな音の波弧 */
      semB.addPolyline({
        id: 'listen_wave_1', z: 0.95,
        points: sampleOpenSpline([[66.0, 126.0], [63.5, 138.0], [66.5, 150.0]], 3),
        taper: [0.4, 0.4], stroke: PAL.gold2, strokeWidth: 1.3,
        opacity: 0.76, material: 'gold', carve: 0.25, inkRole: 'detail'
      });

      return [
        { role: 'semantic', part: '耳', scene: semB.shapes },
        { role: 'phonetic', part: '門', scene: phoB.shapes }
      ];
    }
  });

  /* ==========================================================================
   * 25. 教（会意 / 左上：交差算木「爻」 ＋ 左下：子ども「子」 ＋ 右：棒を握る手「攵」）
   * Stage 1 BBox: [58.8, 24.4, 141.2, 175.6]
   * ========================================================================== */
  P.registerChar('教', {
    meta: {
      grade: 2,
      group: 'body',
      kind: 'compound',
      stage1Label: '甲骨文',
      officialMemo: '交差する算木『爻』を学ぶ子ども『子』を、棒を持つ手『攵』で教え導くすがた'
    },
    build: function () {
      var b = createBuilder('oshieru_');

      /* --- 左上（x≈59..101, y≈25..88）：交差する算木「爻」（上下 2 段の X 字算木） --- */
      var kouPairs = [
        { id: 'kou_top', cy: 42.0, z: 0.18 },
        { id: 'kou_bot', cy: 73.0, z: 0.28 }
      ];
      for (var ki = 0; ki < kouPairs.length; ki++) {
        var kp = kouPairs[ki];
        var s1 = ribbonFromSpine([
          [63.0, kp.cy - 13.0, 3.6], [80.0, kp.cy, 3.8], [97.0, kp.cy + 13.0, 3.6]
        ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
        b.addPolygon({
          id: kp.id + '_a', z: kp.z, points: s1.points, spine: s1.spine,
          fill: PAL.bambooLight, fill2: PAL.bambooDark, stroke: PAL.ink, strokeWidth: 1.85,
          material: 'wood', inflate: 0.46, maxRadius: 6, textureAngle: 0.65, inkRole: 'main'
        });
        var s2 = ribbonFromSpine([
          [97.0, kp.cy - 13.0, 3.6], [80.0, kp.cy, 3.8], [63.0, kp.cy + 13.0, 3.6]
        ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
        b.addPolygon({
          id: kp.id + '_b', z: kp.z + 0.04, points: s2.points, spine: s2.spine,
          fill: PAL.woodLight, fill2: PAL.woodDark, stroke: PAL.ink, strokeWidth: 1.85,
          material: 'wood', inflate: 0.46, maxRadius: 6, textureAngle: 2.48, inkRole: 'main'
        });
        b.addPolygon({
          id: kp.id + '_tie', z: kp.z + 0.07, points: circlePolygon(80.0, kp.cy, 3.4, 16),
          fill: PAL.gold, fill2: PAL.gold2, stroke: PAL.ink, strokeWidth: 1.15,
          material: 'gold', inflate: 0.42, maxRadius: 4, textureAngle: 0, inkRole: 'detail'
        });
      }

      /* --- 左下（x≈60..101, y≈92..175）：両手を広げて学ぶ子ども「子」 --- */
      drawChildInBox(b, 'chd_', [60.0, 92.0, 101.0, 175.0], [0.40, 0.68]);

      /* --- 右側（x≈101..141, y≈30..174）：教え導く棒（むち）を握る手「攵」 --- */
      addFittedRig(b, R.strikeHandRig, 'stk_', [101.0, 30.0, 141.0, 174.0], {}, {
        keepAspect: false, maxStretch: 1.65, zRange: [0.72, 0.96]
      });

      return finalizeFitted(b, [58.8, 24.4, 141.2, 175.6], { maxStretch: 1.25 });
    }
  });

  /* ==========================================================================
   * 26. 算（会意 / 上段：一対の竹「竹」 ＋ 下段：目盛り計算枠盤「目」を支える両手「廾」）
   * Stage 1 BBox: [60.8, 18.8, 147.7, 181.2]
   * ========================================================================== */
  P.registerChar('算', {
    meta: {
      grade: 2,
      group: 'body',
      kind: 'compound',
      stage1Label: '小篆',
      officialMemo: '竹製の算木・竹葉『竹』と、計算盤『目』を両手『廾』で支え持って数えるすがた'
    },
    build: function () {
      var b = createBuilder('san_');

      /* --- 上段（x≈62..147, y≈19..76）：左右一対の竹・竹葉「竹」 --- */
      var bambooXs = [82.0, 126.0];
      for (var bi = 0; bi < bambooXs.length; bi++) {
        var bx = bambooXs[bi];
        /* 青竹の茎 */
        var stem = ribbonFromSpine([
          [bx, 20.5, 3.8], [bx, 46.0, 4.0], [bx, 72.0, 3.8]
        ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
        b.addPolygon({
          id: 'bamboo_stem_' + bi, z: 0.18 + bi * 0.02, points: stem.points, spine: stem.spine,
          fill: PAL.bambooLight, fill2: PAL.bambooDark, stroke: PAL.ink, strokeWidth: 1.9,
          material: 'wood', inflate: 0.50, maxRadius: 6, textureAngle: 1.57, inkRole: 'main'
        });
        /* 竹の節 */
        b.addPolyline({
          id: 'bamboo_node_' + bi, z: 0.23 + bi * 0.02,
          points: [[bx - 4.2, 46.0], [bx + 4.2, 46.0]],
          taper: [0.85, 0.85], stroke: PAL.bambooDark, strokeWidth: 1.4,
          opacity: 0.88, material: 'wood', carve: -0.30, inkRole: 'detail'
        });
        /* 左右に垂れ下がる細長い竹葉 2 枚ずつ */
        b.addPolygon({
          id: 'bamboo_leaf_l_' + bi, z: 0.28 + bi * 0.02,
          points: leafPolygon({ x: bx - 1.5, y: 34.0, len: 24.0, width: 9.0, angleDeg: 142, bend: 2.2 }),
          fill: PAL.leafMid, fill2: PAL.leafDeep, stroke: PAL.ink, strokeWidth: 1.5,
          material: 'foliage', inflate: 0.40, maxRadius: 6, textureAngle: 2.4, inkRole: 'main'
        });
        b.addPolygon({
          id: 'bamboo_leaf_r_' + bi, z: 0.30 + bi * 0.02,
          points: leafPolygon({ x: bx + 1.5, y: 34.0, len: 24.0, width: 9.0, angleDeg: 38, bend: -2.2 }),
          fill: PAL.leafFresh, fill2: PAL.leafMid, stroke: PAL.ink, strokeWidth: 1.5,
          material: 'foliage', inflate: 0.40, maxRadius: 6, textureAngle: 0.7, inkRole: 'main'
        });
        /* 上部の横枝葉 */
        b.addPolygon({
          id: 'bamboo_top_leaf_' + bi, z: 0.34 + bi * 0.02,
          points: leafPolygon({ x: bx, y: 24.0, len: 18.0, width: 7.5, angleDeg: bi === 0 ? 18 : 162, bend: 0 }),
          fill: PAL.leafFresh, fill2: PAL.leafMid, stroke: PAL.ink, strokeWidth: 1.4,
          material: 'foliage', inflate: 0.38, maxRadius: 5, textureAngle: 0, inkRole: 'detail'
        });
      }

      /* --- 中段（x≈76..132, y≈78..134）：目盛りのある計算枠盤「目」 --- */
      b.addPolygon({
        id: 'abacus_frame', z: 0.46,
        points: roundedRectPolygon(77.0, 78.0, 54.0, 56.0, 7.0, 28),
        fill: PAL.woodLight, fill2: PAL.woodMid, stroke: PAL.ink, strokeWidth: 2.2,
        material: 'wood', inflate: 0.54, maxRadius: 12, textureAngle: 0, inkRole: 'main'
      });
      b.addPolygon({
        id: 'abacus_board', z: 0.50,
        points: roundedRectPolygon(84.0, 85.0, 40.0, 42.0, 4.0, 22),
        fill: PAL.paper, fill2: PAL.clothTrim, stroke: PAL.inkSoft, strokeWidth: 1.35,
        material: 'wood', inflate: 0.22, maxRadius: 8, textureAngle: 0, inkRole: 'detail'
      });
      /* 枠盤内の横桟（目盛り区画 3 段） */
      var barYs = [99.0, 113.0];
      for (var by = 0; by < barYs.length; by++) {
        b.addPolygon({
          id: 'abacus_bar_' + by, z: 0.56 + by * 0.02,
          points: roundedRectPolygon(83.0, barYs[by] - 2.6, 42.0, 5.2, 2.0, 18),
          fill: PAL.woodMid, fill2: PAL.woodDark, stroke: PAL.ink, strokeWidth: 1.25,
          material: 'wood', inflate: 0.36, maxRadius: 4, textureAngle: 0, inkRole: 'main'
        });
      }
      /* 盤上に並んだ小さな竹算木ビーズ */
      var rods = [
        [93.0, 91.5], [103.0, 91.5], [113.0, 91.5],
        [96.0, 106.0], [108.0, 106.0],
        [93.0, 120.5], [104.0, 120.5], [115.0, 120.5]
      ];
      for (var rdi = 0; rdi < rods.length; rdi++) {
        b.addPolygon({
          id: 'rod_bead_' + rdi, z: 0.62 + rdi * 0.008,
          points: ellipsePolygon(rods[rdi][0], rods[rdi][1], 3.2, 2.5, 0, 16),
          fill: rdi % 2 === 0 ? PAL.bambooMid : PAL.gold,
          fill2: rdi % 2 === 0 ? PAL.bambooDark : PAL.gold2,
          stroke: PAL.ink, strokeWidth: 1.0,
          material: rdi % 2 === 0 ? 'wood' : 'gold', inflate: 0.42, maxRadius: 4, textureAngle: 0, inkRole: 'detail'
        });
      }

      /* --- 下段（x≈61..147, y≈124..181）：計算盤を下から支え持つ両手「廾」 --- */
      /* 左から支える腕と左手 */
      var armL = ribbonFromSpine([
        [70.0, 179.0, 6.4], [74.0, 156.0, 6.8], [76.0, 138.0, 6.2]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'hand_l_arm', z: 0.74, points: armL.points, spine: armL.spine,
        fill: PAL.skin, fill2: PAL.skin2, stroke: PAL.ink, strokeWidth: 2.0,
        material: 'skin', inflate: 0.56, maxRadius: 8, textureAngle: 1.4, inkRole: 'main'
      });
      var lFingers = [
        [[72.0, 136.0, 3.4], [64.0, 122.0, 2.8]],
        [[78.0, 135.0, 3.4], [76.0, 120.0, 2.8]],
        [[84.0, 138.0, 3.2], [90.0, 128.0, 2.6]]
      ];
      for (var lfi = 0; lfi < lFingers.length; lfi++) {
        var lfr = ribbonFromSpine(lFingers[lfi], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
        b.addPolygon({
          id: 'hand_lf_' + lfi, z: 0.80 + lfi * 0.015, points: lfr.points, spine: lfr.spine,
          fill: PAL.skin, fill2: PAL.skin2, stroke: PAL.ink, strokeWidth: 1.5,
          material: 'skin', inflate: 0.44, maxRadius: 5, textureAngle: 1.4, inkRole: 'main'
        });
      }

      /* 右から支える腕と右手 */
      var armR = ribbonFromSpine([
        [138.0, 179.0, 6.4], [134.0, 156.0, 6.8], [132.0, 138.0, 6.2]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'hand_r_arm', z: 0.75, points: armR.points, spine: armR.spine,
        fill: PAL.skin, fill2: PAL.skin2, stroke: PAL.ink, strokeWidth: 2.0,
        material: 'skin', inflate: 0.56, maxRadius: 8, textureAngle: 1.7, inkRole: 'main'
      });
      var rFingers = [
        [[136.0, 136.0, 3.4], [144.0, 122.0, 2.8]],
        [[130.0, 135.0, 3.4], [132.0, 120.0, 2.8]],
        [[124.0, 138.0, 3.2], [118.0, 128.0, 2.6]]
      ];
      for (var rfi = 0; rfi < rFingers.length; rfi++) {
        var rfr = ribbonFromSpine(rFingers[rfi], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
        b.addPolygon({
          id: 'hand_rf_' + rfi, z: 0.81 + rfi * 0.015, points: rfr.points, spine: rfr.spine,
          fill: PAL.skin, fill2: PAL.skin2, stroke: PAL.ink, strokeWidth: 1.5,
          material: 'skin', inflate: 0.44, maxRadius: 5, textureAngle: 1.7, inkRole: 'main'
        });
      }

      /* 両手を結ぶ計算盤下縁の支え桟 */
      b.addPolygon({
        id: 'support_bar', z: 0.88,
        points: roundedRectPolygon(70.0, 146.0, 68.0, 8.5, 3.5, 22),
        fill: PAL.woodMid, fill2: PAL.woodDark, stroke: PAL.ink, strokeWidth: 1.6,
        material: 'wood', inflate: 0.42, maxRadius: 6, textureAngle: 0, inkRole: 'detail'
      });

      return finalizeFitted(b, [60.8, 18.8, 147.7, 181.2], { maxStretch: 1.25 });
    }
  });
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
