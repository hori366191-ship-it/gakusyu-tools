/* ============================================================================
 * 漢字の成り立ち（app17）小 2 共通部首リグ基盤（g2-radicals.js）
 * ----------------------------------------------------------------------------
 * - 小 2 全 6 グループ（160 字）で横断的に再利用する配置ヘルパー・フル版鳥/キジ/羽リグ・
 *   頻出部首リグ（29 種）を提供する。
 * - 古文字の造形と公式の意味説明のみから和紙図鑑トーンで設計（現行 SVG 非参照）。
 * - 文字登録（P.registerChar）は一切行わない。
 * - ブラウザ（window.App17G2Radicals / P.g2Radicals）および Node（module.exports）両対応。
 * ============================================================================ */
(function (root) {
  'use strict';

  var P = (typeof module !== 'undefined' && module.exports)
    ? require('./rig-core.js')
    : (root && root.App17Procedural);
  if (!P) return;

  var PAL = P.PALETTE;
  var geom = P.geom;
  var createBuilder = P.createBuilder;

  var lerp = geom.lerp;
  var clamp = geom.clamp;
  var round2 = geom.round2;
  var sampleOpenSpline = geom.sampleOpenSpline;
  var sampleClosedSpline = geom.sampleClosedSpline;
  var normalizeClosedPolygon = geom.normalizeClosedPolygon;
  var normalizeOpenPolyline = geom.normalizeOpenPolyline;
  var sortShapesByZ = geom.sortShapesByZ;
  var ribbonFromSpine = geom.ribbonFromSpine;
  var organicBlob = geom.organicBlob;
  var circlePolygon = geom.circlePolygon;
  var ellipsePolygon = geom.ellipsePolygon;
  var roundedRectPolygon = geom.roundedRectPolygon;
  var arcBandPolygon = geom.arcBandPolygon;
  var leafPolygon = geom.leafPolygon;
  var teardropPolygon = geom.teardropPolygon;
  var computeSceneInkBBox = geom.computeSceneInkBBox;

  /* 絹糸専用パレット（小 1「糸」g1-life.js 準拠の自然な生絹色） */
  var SILK_LIGHT = '#fbf5e6';
  var SILK_MID = '#dfd2b8';
  var SILK_SHADOW = '#b7a689';

  /* ==========================================================================
   * 1. 配置・変換ヘルパー（fitShapesToBox / buildWithBox）
   * ========================================================================== */

  /* ターゲット矩形の正規化（{x, y, w, h} または [x0, y0, x1, y1] を受け入れる） */
  function normalizeTargetBox(targetBox) {
    if (Array.isArray(targetBox) && targetBox.length >= 4) {
      return {
        x: Number(targetBox[0]) || 0,
        y: Number(targetBox[1]) || 0,
        w: Math.max(4, (Number(targetBox[2]) || 0) - (Number(targetBox[0]) || 0)),
        h: Math.max(4, (Number(targetBox[3]) || 0) - (Number(targetBox[1]) || 0))
      };
    }
    var tb = targetBox || { x: 20, y: 20, w: 160, h: 160 };
    return {
      x: Number(tb.x) || 0,
      y: Number(tb.y) || 0,
      w: Math.max(4, Number(tb.w) || 160),
      h: Math.max(4, Number(tb.h) || 160)
    };
  }

  /* シェイプ配列（または SceneDoc）を inkBBox 基準で targetBox 内へフィット変換する */
  function fitShapesToBox(shapesOrDoc, targetBox, opts) {
    opts = opts || {};
    var rawShapes = Array.isArray(shapesOrDoc)
      ? shapesOrDoc
      : (shapesOrDoc && Array.isArray(shapesOrDoc.shapes) ? shapesOrDoc.shapes : []);
    if (rawShapes.length === 0) return [];

    var tb = normalizeTargetBox(targetBox);
    var keepAspect = opts.keepAspect !== undefined ? Boolean(opts.keepAspect) : true;
    var maxStretch = opts.maxStretch !== undefined ? Math.max(1.0, Number(opts.maxStretch) || 1.45) : 1.45;
    var pad = Math.max(0, Number(opts.padding) || 0);
    var flipX = Boolean(opts.flipX);
    var flipY = Boolean(opts.flipY);
    var idPrefix = opts.idPrefix || '';
    var zRange = Array.isArray(opts.zRange) && opts.zRange.length >= 2 ? opts.zRange : null;

    var src = computeSceneInkBBox(rawShapes);
    if (!isFinite(src.w) || !isFinite(src.h) || src.w < 0.5 || src.h < 0.5) {
      src = { x: 0, y: 0, w: 200, h: 200 };
    }

    var effPadX = Math.min(pad, (tb.w - 4) * 0.45);
    var effPadY = Math.min(pad, (tb.h - 4) * 0.45);
    var innerX = tb.x + effPadX;
    var innerY = tb.y + effPadY;
    var availW = Math.max(4, tb.w - effPadX * 2);
    var availH = Math.max(4, tb.h - effPadY * 2);

    var rawSx = availW / src.w;
    var rawSy = availH / src.h;
    var sx;
    var sy;
    if (keepAspect) {
      var uScale = Math.min(rawSx, rawSy);
      sx = uScale;
      sy = uScale;
    } else {
      if (rawSx >= rawSy) {
        sy = rawSy;
        sx = Math.min(rawSx, rawSy * maxStretch);
      } else {
        sx = rawSx;
        sy = Math.min(rawSy, rawSx * maxStretch);
      }
    }

    var fittedW = src.w * sx;
    var fittedH = src.h * sy;
    var dstX = innerX + (availW - fittedW) * 0.5;
    var dstY = innerY + (availH - fittedH) * 0.5;
    var scaleAvg = Math.sqrt(Math.abs(sx * sy));

    function mapPt(p) {
      var nx = flipX ? (src.x + src.w - p[0]) / src.w : (p[0] - src.x) / src.w;
      var ny = flipY ? (src.y + src.h - p[1]) / src.h : (p[1] - src.y) / src.h;
      return [dstX + nx * fittedW, dstY + ny * fittedH];
    }

    var mapped = [];
    for (var i = 0; i < rawShapes.length; i++) {
      var s = rawShapes[i];
      if (!s) continue;
      var nextZ = zRange
        ? round2(lerp(zRange[0], zRange[1], clamp(s.z, 0, 1)))
        : round2(clamp(s.z, 0, 1));
      nextZ = clamp(nextZ, 0, 1);

      if (s.kind === 'polygon') {
        var angX = Math.cos(s.textureAngle || 0) * (flipX ? -sx : sx);
        var angY = Math.sin(s.textureAngle || 0) * (flipY ? -sy : sy);
        var nextPolyStrokeW = (s.stroke === null || s.strokeWidth === 0)
          ? 0
          : round2(clamp(s.strokeWidth * scaleAvg, 0.35, 4.0));
        mapped.push({
          id: idPrefix + s.id,
          kind: 'polygon',
          z: nextZ,
          points: normalizeClosedPolygon(s.points.map(mapPt), 16, 96),
          spine: s.spine
            ? s.spine.map(function (sp) {
                var np = mapPt(sp);
                return [round2(np[0]), round2(np[1]), round2(Math.max(0.4, sp[2] * scaleAvg))];
              })
            : null,
          fill: s.fill,
          fill2: s.fill2,
          opacity: s.opacity,
          stroke: s.stroke,
          strokeWidth: nextPolyStrokeW,
          material: s.material,
          inflate: round2(clamp(s.inflate, 0.08, 1.15)),
          maxRadius: round2(clamp(s.maxRadius * scaleAvg, 4, 32)),
          textureAngle: round2(Math.atan2(angY, angX)),
          inkRole: s.inkRole
        });
      } else if (s.kind === 'polyline') {
        mapped.push({
          id: idPrefix + s.id,
          kind: 'polyline',
          z: nextZ,
          points: normalizeOpenPolyline(s.points.map(mapPt), 64),
          taper: [s.taper[0], s.taper[1]],
          stroke: s.stroke,
          strokeWidth: round2(clamp(s.strokeWidth * scaleAvg, 0.6, 3.5)),
          opacity: s.opacity,
          material: s.material,
          carve: round2(clamp(s.carve, -1, 1)),
          inkRole: s.inkRole
        });
      }
    }

    return sortShapesByZ(mapped);
  }

  /* 一時ビルダーでリグ関数を実行し、targetBox 指定時はフィット変換した shapes を返す */
  function buildWithBox(rigFn, idPrefix, targetBox, rigOpts, fitOpts) {
    var localOpts = Object.assign({}, rigOpts || {});
    delete localOpts.box;
    var pfx = idPrefix || '';
    var tmpB = createBuilder(pfx);
    rigFn(tmpB, localOpts);
    if (!targetBox) {
      return sortShapesByZ(tmpB.shapes);
    }
    var fOpts = Object.assign({}, fitOpts || {});
    if (fOpts.idPrefix === undefined) fOpts.idPrefix = '';
    return fitShapesToBox(tmpB.shapes, targetBox, fOpts);
  }

  /* 共通リグ出力ラッパー: opts.box / flipX / flipY / zRange を透過的に適用して b へ追加する */
  function emitRig(b, opts, defaultPrefix, drawLocalFn) {
    opts = opts || {};
    var pfx = opts.idPrefix !== undefined ? opts.idPrefix : (defaultPrefix || '');
    var zRange = Array.isArray(opts.zRange) && opts.zRange.length >= 2
      ? opts.zRange
      : (opts.zBase !== undefined
          ? [clamp(opts.zBase, 0, 0.96), clamp(opts.zBase + (opts.zSpan !== undefined ? opts.zSpan : 0.85), 0.02, 1)]
          : null);
    var needsFit = Boolean(opts.box || opts.flipX || opts.flipY || zRange);

    if (!needsFit) {
      if (pfx) {
        var directB = createBuilder(pfx);
        drawLocalFn(directB, opts);
        b.addShapes(sortShapesByZ(directB.shapes));
      } else {
        drawLocalFn(b, opts);
      }
      return;
    }

    var tmpB = createBuilder(pfx);
    drawLocalFn(tmpB, opts);
    var target = opts.box || computeSceneInkBBox(tmpB.shapes);
    var fitted = fitShapesToBox(tmpB.shapes, target, {
      keepAspect: opts.keepAspect !== undefined ? opts.keepAspect : true,
      maxStretch: opts.maxStretch !== undefined ? opts.maxStretch : 1.45,
      padding: opts.padding || 0,
      flipX: Boolean(opts.flipX),
      flipY: Boolean(opts.flipY),
      zRange: zRange,
      idPrefix: ''
    });
    b.addShapes(fitted);
  }

  /* ポリライン線幅をスキーマ範囲 [0.6, 3.5] に収める補助 */
  function lineW(v) {
    return round2(clamp(v, 0.6, 3.5));
  }

  /* ポリゴン線幅をスキーマ範囲 [0, 4.0] に収める補助 */
  function polyW(v) {
    return round2(clamp(v, 0, 4.0));
  }

  /* ==========================================================================
   * 2. design-lab/app17-procedural-lab/rig-dsl.js フル版移植（4 関数）
   *    ※ circlePolygon / ellipsePolygon は rig-core.js シグネチャへ変換済み
   * ========================================================================== */

  /* 2.1 左向き小鳥フル版リグ（birdSideFullRig）: 脚 2 本・胸羽弧・翼羽筋・上下嘴・冠羽艶 */
  function birdSideFullRig(b, opts) {
    emitRig(b, opts, '', function (tb) {
      /* 1) 下方へすらりと伸びる尾羽 */
      var tailMain = ribbonFromSpine([
        [104.5, 114.0, 5.2],
        [100.5, 138.0, 5.8],
        [101.2, 156.0, 4.8],
        [106.8, 173.0, 2.2]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 3.0 });
      tb.addPolygon({
        id: 'tail_main',
        z: 0.12,
        points: tailMain.points,
        spine: tailMain.spine,
        fill: PAL.birdWing,
        fill2: PAL.birdWing2,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'feather',
        inflate: 0.44,
        maxRadius: 9,
        textureAngle: 1.52,
        inkRole: 'main'
      });

      var tailSub = ribbonFromSpine([
        [108.5, 116.0, 4.2],
        [106.0, 140.0, 4.2],
        [110.2, 162.0, 2.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.4 });
      tb.addPolygon({
        id: 'tail_sub',
        z: 0.15,
        points: tailSub.points,
        spine: null,
        fill: PAL.birdBlue,
        fill2: PAL.birdWing,
        stroke: PAL.ink,
        strokeWidth: 1.7,
        material: 'feather',
        inflate: 0.36,
        maxRadius: 7,
        textureAngle: 1.55,
        inkRole: 'detail'
      });

      /* 2) とまる足 2 本＋前後に開く趾と爪 */
      var legBack = ribbonFromSpine([
        [108.0, 118.0, 2.1],
        [109.5, 134.0, 1.8],
        [111.0, 144.0, 1.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      tb.addPolygon({
        id: 'leg_back',
        z: 0.20,
        points: legBack.points,
        spine: null,
        fill: PAL.beak2,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 1.4,
        material: 'beak',
        inflate: 0.36,
        maxRadius: 5,
        textureAngle: 1.57,
        inkRole: 'detail'
      });

      var legFront = ribbonFromSpine([
        [102.0, 116.0, 2.4],
        [103.5, 132.0, 2.1],
        [105.4, 144.4, 1.9]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      tb.addPolygon({
        id: 'leg_front',
        z: 0.24,
        points: legFront.points,
        spine: legFront.spine,
        fill: PAL.beak,
        fill2: PAL.beak2,
        stroke: PAL.ink,
        strokeWidth: 1.8,
        material: 'beak',
        inflate: 0.42,
        maxRadius: 6,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      var toeRight = ribbonFromSpine([
        [105.4, 144.4, 1.8],
        [113.8, 148.6, 1.4],
        [119.6, 154.6, 1.0]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.0 });
      tb.addPolygon({
        id: 'toe_right',
        z: 0.26,
        points: toeRight.points,
        spine: toeRight.spine,
        fill: PAL.beak,
        fill2: PAL.beak2,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'beak',
        inflate: 0.34,
        maxRadius: 5,
        textureAngle: 0.52,
        inkRole: 'main'
      });

      var toeMid = ribbonFromSpine([
        [105.4, 144.4, 1.5],
        [111.0, 151.0, 1.2],
        [114.6, 156.8, 0.9]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'pointed', tipEndLen: 1.5 });
      tb.addPolygon({
        id: 'toe_mid',
        z: 0.27,
        points: toeMid.points,
        spine: null,
        fill: PAL.beak,
        fill2: PAL.beak2,
        stroke: PAL.ink,
        strokeWidth: 1.4,
        material: 'beak',
        inflate: 0.30,
        maxRadius: 4,
        textureAngle: 0.85,
        inkRole: 'detail'
      });

      var toeLeft = ribbonFromSpine([
        [104.8, 144.4, 1.6],
        [97.8, 146.4, 1.3],
        [92.0, 148.6, 0.9]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'pointed', tipEndLen: 1.8 });
      tb.addPolygon({
        id: 'toe_left',
        z: 0.28,
        points: toeLeft.points,
        spine: toeLeft.spine,
        fill: PAL.beak,
        fill2: PAL.beak2,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'beak',
        inflate: 0.32,
        maxRadius: 4,
        textureAngle: 2.55,
        inkRole: 'main'
      });

      /* 3) ふっくらした胸〜首〜胴体 */
      var bodyPts = sampleClosedSpline([
        [93.2, 57.5],
        [121.5, 58.0],
        [131.0, 82.0],
        [129.0, 112.0],
        [113.0, 123.0],
        [96.5, 116.5],
        [86.2, 94.0],
        [88.2, 73.0]
      ], 5);
      tb.addPolygon({
        id: 'bird_body',
        z: 0.38,
        points: bodyPts,
        spine: [
          [105.0, 62.0, 9.5],
          [104.0, 88.0, 13.0],
          [108.0, 114.0, 9.0]
        ],
        fill: PAL.birdBlue,
        fill2: PAL.birdBlue2,
        stroke: PAL.ink,
        strokeWidth: 2.4,
        material: 'feather',
        inflate: 0.74,
        maxRadius: 18,
        textureAngle: 1.25,
        inkRole: 'main'
      });

      var bellyPts = sampleClosedSpline([
        [93.0, 69.0],
        [104.5, 75.0],
        [109.0, 96.0],
        [106.5, 114.5],
        [97.0, 114.0],
        [88.0, 94.0]
      ], 4);
      tb.addPolygon({
        id: 'bird_belly',
        z: 0.42,
        points: bellyPts,
        spine: null,
        fill: PAL.birdBelly,
        fill2: PAL.birdBelly2,
        opacity: 0.94,
        stroke: null,
        strokeWidth: 0,
        material: 'feather',
        inflate: 0.42,
        maxRadius: 12,
        textureAngle: 1.45,
        inkRole: 'detail'
      });

      /* 胸の柔らかい羽毛弧線 */
      var chestArcs = [
        [[90.5, 83.0], [96.5, 85.5], [102.0, 83.5]],
        [[90.0, 95.0], [97.0, 98.0], [103.5, 96.0]],
        [[93.5, 106.5], [99.5, 108.5], [104.5, 106.8]]
      ];
      for (var ca = 0; ca < chestArcs.length; ca++) {
        tb.addPolyline({
          id: 'chest_arc_' + ca,
          z: 0.44 + ca * 0.01,
          points: sampleOpenSpline(chestArcs[ca], 3),
          taper: [0.4, 0.4],
          stroke: PAL.birdBlue2,
          strokeWidth: 0.95,
          opacity: 0.46,
          material: 'feather',
          carve: -0.25,
          inkRole: 'detail'
        });
      }

      /* 4) 頭・滑らかな丸い頭冠アーチと光沢艶 */
      var headPts = sampleClosedSpline([
        [96.2, 24.6],
        [113.5, 30.8],
        [123.6, 48.0],
        [121.5, 62.0],
        [105.0, 64.5],
        [92.0, 58.0],
        [81.8, 49.0],
        [79.2, 39.2],
        [85.2, 29.0]
      ], 5);
      tb.addPolygon({
        id: 'bird_head',
        z: 0.50,
        points: headPts,
        spine: [
          [96.5, 29.5, 8.5],
          [103.5, 44.5, 11.5],
          [109.0, 58.0, 8.5]
        ],
        fill: PAL.birdCrown,
        fill2: PAL.birdCrown2,
        stroke: PAL.ink,
        strokeWidth: 2.3,
        material: 'feather',
        inflate: 0.72,
        maxRadius: 15,
        textureAngle: 0.52,
        inkRole: 'main'
      });

      tb.addPolyline({
        id: 'crown_sheen',
        z: 0.53,
        points: sampleOpenSpline([
          [86.5, 31.5],
          [96.5, 27.6],
          [108.5, 32.0],
          [116.5, 42.0]
        ], 4),
        taper: [0.35, 0.3],
        stroke: PAL.birdHi,
        strokeWidth: 1.5,
        opacity: 0.75,
        material: 'feather',
        carve: 0.30,
        inkRole: 'detail'
      });

      /* 5) 上下くちばし */
      var beakLower = sampleClosedSpline([
        [63.2, 44.8],
        [81.5, 44.5],
        [83.5, 49.4],
        [75.5, 49.2]
      ], 4);
      tb.addPolygon({
        id: 'beak_lower',
        z: 0.56,
        points: beakLower,
        spine: null,
        fill: PAL.beak2,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 1.7,
        material: 'beak',
        inflate: 0.34,
        maxRadius: 5,
        textureAngle: 0.05,
        inkRole: 'detail'
      });

      var beakUpper = sampleClosedSpline([
        [60.2, 44.1],
        [70.0, 39.8],
        [81.5, 38.6],
        [82.8, 44.8],
        [70.5, 45.2]
      ], 4);
      tb.addPolygon({
        id: 'beak_upper',
        z: 0.59,
        points: beakUpper,
        spine: [
          [61.2, 44.1, 1.5],
          [72.5, 42.4, 2.8],
          [81.5, 42.0, 3.2]
        ],
        fill: PAL.beak,
        fill2: PAL.beak2,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'beak',
        inflate: 0.46,
        maxRadius: 6,
        textureAngle: -0.1,
        inkRole: 'main'
      });

      /* 6) 顔中央の大きな瞳（rx !== ry は ellipsePolygon、正円は circlePolygon） */
      tb.addPolygon({
        id: 'eye_ring',
        z: 0.64,
        points: ellipsePolygon(96.0, 44.0, 6.4, 6.0, 0, 24),
        spine: null,
        fill: PAL.white,
        fill2: PAL.birdBelly2,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'feather',
        inflate: 0.28,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });
      tb.addPolygon({
        id: 'eye_pupil',
        z: 0.67,
        points: circlePolygon(95.4, 43.8, 3.8, 20),
        spine: null,
        fill: PAL.hair2,
        fill2: PAL.ink,
        stroke: null,
        strokeWidth: 0,
        material: 'hair',
        inflate: 0.42,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'main'
      });
      tb.addPolygon({
        id: 'eye_glint',
        z: 0.70,
        points: circlePolygon(94.1, 42.3, 1.35, 16),
        spine: null,
        fill: PAL.white,
        fill2: PAL.white,
        stroke: null,
        strokeWidth: 0,
        material: 'feather',
        inflate: 0.12,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 7) 背中から右斜め下へ張る重なり翼と風切羽筋 */
      var wingPrimary = ribbonFromSpine([
        [118.0, 72.0, 8.6],
        [130.5, 96.0, 9.2],
        [134.8, 121.0, 7.6],
        [133.2, 139.0, 4.4],
        [131.6, 150.2, 1.8]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.5 });
      tb.addPolygon({
        id: 'wing_primary',
        z: 0.74,
        points: wingPrimary.points,
        spine: wingPrimary.spine,
        fill: PAL.birdWing,
        fill2: PAL.birdWing2,
        stroke: PAL.ink,
        strokeWidth: 2.3,
        material: 'feather',
        inflate: 0.62,
        maxRadius: 13,
        textureAngle: 1.32,
        inkRole: 'main'
      });

      var wingSecondary = sampleClosedSpline([
        [112.0, 68.5],
        [126.5, 76.0],
        [137.5, 102.0],
        [138.2, 121.5],
        [126.5, 127.0],
        [116.5, 104.0],
        [110.5, 84.0]
      ], 4);
      tb.addPolygon({
        id: 'wing_secondary',
        z: 0.78,
        points: wingSecondary,
        spine: null,
        fill: PAL.birdBlue,
        fill2: PAL.birdWing,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'feather',
        inflate: 0.56,
        maxRadius: 11,
        textureAngle: 1.24,
        inkRole: 'detail'
      });

      var wingCovert = sampleClosedSpline([
        [111.5, 66.5],
        [123.5, 69.5],
        [132.0, 86.0],
        [128.5, 100.5],
        [116.5, 95.5],
        [109.5, 80.0]
      ], 4);
      tb.addPolygon({
        id: 'wing_covert',
        z: 0.82,
        points: wingCovert,
        spine: null,
        fill: PAL.birdCrown,
        fill2: PAL.birdBlue2,
        stroke: PAL.ink,
        strokeWidth: 1.7,
        material: 'feather',
        inflate: 0.50,
        maxRadius: 9,
        textureAngle: 1.18,
        inkRole: 'detail'
      });

      var wingLines = [
        [[119.5, 84.0], [128.5, 104.0], [134.0, 123.5]],
        [[115.5, 90.0], [124.0, 111.0], [131.0, 138.0]],
        [[115.0, 74.5], [124.0, 83.0], [129.0, 94.0]]
      ];
      for (var wl = 0; wl < wingLines.length; wl++) {
        tb.addPolyline({
          id: 'wing_feather_line_' + wl,
          z: 0.86 + wl * 0.02,
          points: sampleOpenSpline(wingLines[wl], 4),
          taper: [0.85, 0.25],
          stroke: wl === 2 ? PAL.birdHi : PAL.birdWing2,
          strokeWidth: wl === 2 ? 1.25 : 1.15,
          opacity: wl === 2 ? 0.72 : 0.78,
          material: 'feather',
          carve: wl === 2 ? 0.25 : -0.35,
          inkRole: 'detail'
        });
      }
    });
  }

  /* 2.2 曲線羽根フル版リグ（featherPlumeFullRig）: 甲骨文「羽」の弓なり羽軸＋片側へ豊かに張り出す翼羽 */
  function drawFeatherPlumeLocal(tb, opts) {
    opts = opts || {};
    var idPfx = opts.plumePrefix || opts.idPrefix || 'plume';
    var z0 = opts.localZBase !== undefined ? opts.localZBase : 0.14;
    var zSpan = opts.localZSpan !== undefined ? opts.localZSpan : 0.24;
    function zAt(f) { return round2(clamp(z0 + zSpan * f, 0, 1)); }

    /* デフォルトは甲骨文「羽」に忠実な、ゆるやかに弓なりに反る翼羽の羽軸 */
    var shaftCtrl = opts.shaftCtrl || [
      [88.0, 14.0, 1.5],
      [114.0, 32.0, 2.2],
      [124.5, 62.0, 2.5],
      [123.0, 96.0, 2.3],
      [118.0, 122.0, 1.7]
    ];
    var widthL = opts.widthL !== undefined ? opts.widthL : 27.5;
    var widthR = opts.widthR !== undefined ? opts.widthR : 5.2;
    var notchesL = opts.notchesL || [0.30, 0.56, 0.78];
    var notchesR = opts.notchesR || [];
    var vaneEndT = opts.vaneEndT !== undefined ? opts.vaneEndT : 0.85;
    var barbCount = opts.barbCount || 7;
    var sc = opts.scale !== undefined ? opts.scale : 1.0;

    var fill = opts.fill || PAL.featherSky;
    var fill2 = opts.fill2 || PAL.featherSky2;
    var shadeFill = opts.shadeFill || PAL.birdHi;
    var barbStroke = opts.barbStroke || PAL.birdBlue2;
    var strokeW = opts.strokeWidth !== undefined ? opts.strokeWidth : 1.85;

    var sampled = sampleOpenSpline(shaftCtrl, 6);
    var n = sampled.length;
    var tangents = [];
    var screenLeftNormals = [];
    for (var i = 0; i < n; i++) {
      var prev = sampled[Math.max(0, i - 1)];
      var next = sampled[Math.min(n - 1, i + 1)];
      var tx = next[0] - prev[0];
      var ty = next[1] - prev[1];
      var len = Math.hypot(tx, ty) || 1;
      tx /= len;
      ty /= len;
      tangents.push([tx, ty]);
      screenLeftNormals.push([-ty, tx]);
    }

    /* 甲骨文「羽」の羽弁の切れ込み（やや深めに刻み、翼羽の房感を際立たせる） */
    function notchMod(u, notches) {
      var m = 1;
      for (var k = 0; k < notches.length; k++) {
        var d = (u - notches[k]) / 0.042;
        m *= 1 - 0.34 * Math.exp(-d * d);
      }
      return Math.max(0.42, m);
    }

    var leftEdge = [];
    var rightEdge = [];
    var vaneSamples = Math.max(14, Math.floor(n * vaneEndT));
    for (var j = 0; j <= vaneSamples; j++) {
      var idx = Math.min(n - 1, Math.round((j / vaneSamples) * (n - 1) * vaneEndT));
      var u = j / vaneSamples;
      var p = sampled[idx];
      var nL = screenLeftNormals[idx];
      var tV = tangents[idx];
      /* 上半〜中段にかけて豊かに膨らみ、下端へ向けてすっと収まる翼羽プロファイル */
      var env = Math.sin(Math.pow(clamp(u, 0, 1), 0.66) * Math.PI);
      if (j === 0 || j === vaneSamples) env = 0.04;

      var wL = widthL * 1.12 * env * notchMod(u, notchesL);
      var wR = widthR * env * notchMod(u, notchesR);
      /* 片側羽弁をわずかに斜め下へ流して風切羽の張りを表現 */
      var sweep = widthL * 0.14 * env;
      leftEdge.push([p[0] + nL[0] * wL + tV[0] * sweep, p[1] + nL[1] * wL + tV[1] * sweep]);
      rightEdge.push([p[0] - nL[0] * wR, p[1] - nL[1] * wR]);
    }
    rightEdge.reverse();
    var vanePts = leftEdge.concat(rightEdge);

    /* 1) 羽弁本体ポリゴン */
    tb.addPolygon({
      id: idPfx + '_vane',
      z: zAt(0.10),
      points: vanePts,
      spine: null,
      fill: fill,
      fill2: fill2,
      stroke: PAL.ink,
      strokeWidth: polyW(strokeW),
      material: 'feather',
      inflate: 0.50,
      maxRadius: clamp(widthL * 0.60, 6, 17),
      textureAngle: -1.10,
      inkRole: 'main'
    });

    /* 2) 羽弁内側の柔らかな光沢・陰影帯 */
    var innerL = [];
    var innerR = [];
    for (var sIdx = 2; sIdx <= vaneSamples - 2; sIdx++) {
      var i2 = Math.min(n - 1, Math.round((sIdx / vaneSamples) * (n - 1) * vaneEndT));
      var u2 = sIdx / vaneSamples;
      var p2 = sampled[i2];
      var nl2 = screenLeftNormals[i2];
      var tv2 = tangents[i2];
      var env2 = Math.sin(Math.pow(clamp(u2, 0, 1), 0.70) * Math.PI);
      var sw2 = widthL * 0.10 * env2;
      innerL.push([p2[0] + nl2[0] * widthL * 0.66 * env2 + tv2[0] * sw2, p2[1] + nl2[1] * widthL * 0.66 * env2 + tv2[1] * sw2]);
      innerR.push([p2[0] + nl2[0] * widthL * 0.10 * env2, p2[1] + nl2[1] * widthL * 0.10 * env2]);
    }
    innerR.reverse();
    if (innerL.length >= 4) {
      tb.addPolygon({
        id: idPfx + '_shade',
        z: zAt(0.24),
        points: innerL.concat(innerR),
        spine: null,
        fill: shadeFill,
        fill2: fill,
        opacity: 0.48,
        stroke: null,
        strokeWidth: 0,
        material: 'feather',
        inflate: 0.24,
        maxRadius: 9,
        textureAngle: -1.10,
        inkRole: 'detail'
      });
    }

    /* 3) 羽軸から片側斜めへ張り出す羽枝ライン（甲骨文「羽」の斜め羽筋を明瞭に） */
    for (var bi = 0; bi < barbCount; bi++) {
      var ub = lerp(0.16, 0.82, bi / Math.max(1, barbCount - 1));
      var bIdx = Math.min(n - 1, Math.round(ub * (n - 1) * vaneEndT));
      var bp = sampled[bIdx];
      var bt = tangents[bIdx];
      var bn = screenLeftNormals[bIdx];
      var bEnv = Math.sin(Math.pow(ub, 0.66) * Math.PI);
      var bLen = widthL * 1.02 * bEnv * 0.86;
      var dirX = bn[0] * 0.86 + bt[0] * 0.42;
      var dirY = bn[1] * 0.86 + bt[1] * 0.42;
      var dLen = Math.hypot(dirX, dirY) || 1;
      dirX /= dLen;
      dirY /= dLen;
      var isMajorBarb = (bi === 1 || bi === Math.floor(barbCount / 2) || bi === barbCount - 2);
      tb.addPolyline({
        id: idPfx + '_barb_' + bi,
        z: zAt(0.36 + (bi / Math.max(1, barbCount)) * 0.24),
        points: [
          [bp[0] + bn[0] * 1.0, bp[1] + bn[1] * 1.0],
          [bp[0] + dirX * bLen * 0.56 - bt[0] * 1.4, bp[1] + dirY * bLen * 0.56 - bt[1] * 1.4],
          [bp[0] + dirX * bLen, bp[1] + dirY * bLen]
        ],
        taper: [0.92, 0.22],
        stroke: barbStroke,
        strokeWidth: lineW((isMajorBarb ? 1.55 : 1.02) * sc),
        opacity: isMajorBarb ? 0.90 : 0.68,
        material: 'feather',
        carve: -0.35,
        inkRole: isMajorBarb ? 'main' : 'detail'
      });
    }

    /* 4) 弓なりに反る曲線羽軸＋羽柄＋根元綿羽（fluff_l / fluff_r） */
    var shaftRib = ribbonFromSpine(shaftCtrl, {
      samplesPerSeg: 5,
      capStart: 'pointed',
      capEnd: 'round',
      tipStartLen: 2.2 * sc
    });
    tb.addPolygon({
      id: idPfx + '_shaft',
      z: zAt(0.76),
      points: shaftRib.points,
      spine: shaftRib.spine,
      fill: PAL.featherShaft,
      fill2: fill2,
      stroke: PAL.ink,
      strokeWidth: polyW(clamp(1.6 * sc, 1.15, 2.05)),
      material: 'feather',
      inflate: 0.44,
      maxRadius: 6,
      textureAngle: 1.4,
      inkRole: 'main'
    });

    var qIdx = Math.min(n - 1, Math.round((n - 1) * (vaneEndT + 0.04)));
    var qp = sampled[qIdx];
    var qn = screenLeftNormals[qIdx];
    var qt = tangents[qIdx];
    tb.addPolyline({
      id: idPfx + '_fluff_l',
      z: zAt(0.84),
      points: [
        [qp[0], qp[1]],
        [qp[0] + (qn[0] * 0.85 - qt[0] * 0.35) * 8.2 * sc, qp[1] + (qn[1] * 0.85 - qt[1] * 0.35) * 8.2 * sc]
      ],
      taper: [0.82, 0.25],
      stroke: barbStroke,
      strokeWidth: lineW(clamp(0.9 * sc, 0.65, 1.25)),
      opacity: 0.62,
      material: 'feather',
      carve: 0.2,
      inkRole: 'detail'
    });
    tb.addPolyline({
      id: idPfx + '_fluff_r',
      z: zAt(0.86),
      points: [
        [qp[0], qp[1]],
        [qp[0] + (-qn[0] * 0.8 - qt[0] * 0.4) * 5.6 * sc, qp[1] + (-qn[1] * 0.8 - qt[1] * 0.4) * 5.6 * sc]
      ],
      taper: [0.8, 0.25],
      stroke: barbStroke,
      strokeWidth: lineW(clamp(0.82 * sc, 0.65, 1.15)),
      opacity: 0.54,
      material: 'feather',
      carve: 0.2,
      inkRole: 'detail'
    });
  }

  function featherPlumeFullRig(b, opts) {
    opts = opts || {};
    var emitOpts = Object.assign({}, opts, { idPrefix: '' });
    emitRig(b, emitOpts, '', function (tb) {
      drawFeatherPlumeLocal(tb, {
        plumePrefix: opts.idPrefix || 'plume',
        localZBase: opts.zBase !== undefined && !opts.box ? opts.zBase : 0.14,
        localZSpan: opts.zSpan !== undefined && !opts.box ? opts.zSpan : 0.72,
        shaftCtrl: opts.shaftCtrl,
        widthL: opts.widthL,
        widthR: opts.widthR,
        notchesL: opts.notchesL,
        notchesR: opts.notchesR,
        vaneEndT: opts.vaneEndT,
        barbCount: opts.barbCount,
        scale: opts.scale,
        fill: opts.fill,
        fill2: opts.fill2,
        shadeFill: opts.shadeFill,
        barbStroke: opts.barbStroke,
        strokeWidth: opts.strokeWidth
      });
    });
  }

  /* 2.3 左向きキジ全身フル版リグ（pheasantRig） */
  function drawPheasantLocal(tb, opts) {
    opts = opts || {};
    var ox = opts.ox || 0;
    var oy = opts.oy || 0;
    var sc = opts.scale !== undefined ? opts.scale : 1.0;
    var z0 = opts.localZBase !== undefined ? opts.localZBase : 0.06;
    var zSpan = opts.localZSpan !== undefined ? opts.localZSpan : 0.88;
    function zAt(f) { return round2(clamp(z0 + zSpan * f, 0, 1)); }
    function PT(x, y) { return [ox + x * sc, oy + y * sc]; }
    function PS(x, y, r) { return [ox + x * sc, oy + y * sc, r * sc]; }

    /* 1) 後方へ伸びるキジの長い縞尾羽束 */
    var tailSub = ribbonFromSpine([
      PS(136.5, 131.0, 3.5),
      PS(150.5, 143.0, 3.1),
      PS(163.0, 155.0, 1.9),
      PS(172.5, 165.0, 0.7)
    ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.8 * sc });
    tb.addPolygon({
      id: 'pheasant_tail_sub',
      z: zAt(0.05),
      points: tailSub.points,
      spine: tailSub.spine,
      fill: PAL.pheasantTail,
      fill2: PAL.pheasantWing2,
      stroke: PAL.ink,
      strokeWidth: polyW(1.55 * sc),
      material: 'feather',
      inflate: 0.40,
      maxRadius: 7,
      textureAngle: 0.78,
      inkRole: 'main'
    });

    var tailAccent = ribbonFromSpine([
      PS(138.5, 129.0, 2.7),
      PS(154.0, 140.5, 2.4),
      PS(168.0, 152.5, 1.45),
      PS(179.0, 161.5, 0.65)
    ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.6 * sc });
    tb.addPolygon({
      id: 'pheasant_tail_accent',
      z: zAt(0.08),
      points: tailAccent.points,
      spine: null,
      fill: PAL.goldHi,
      fill2: PAL.pheasantTail2,
      stroke: PAL.ink,
      strokeWidth: polyW(1.25 * sc),
      material: 'feather',
      inflate: 0.34,
      maxRadius: 6,
      textureAngle: 0.68,
      inkRole: 'detail'
    });

    var tailMain = ribbonFromSpine([
      PS(139.5, 126.5, 4.3),
      PS(156.5, 137.8, 3.8),
      PS(173.5, 150.8, 2.4),
      PS(186.2, 161.2, 0.75)
    ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 3.4 * sc });
    tb.addPolygon({
      id: 'pheasant_tail_main',
      z: zAt(0.11),
      points: tailMain.points,
      spine: tailMain.spine,
      fill: PAL.pheasantTail,
      fill2: PAL.pheasantTail2,
      stroke: PAL.ink,
      strokeWidth: polyW(1.75 * sc),
      material: 'feather',
      inflate: 0.44,
      maxRadius: 8,
      textureAngle: 0.64,
      inkRole: 'main'
    });

    tb.addPolyline({
      id: 'pheasant_tail_shaft_main',
      z: zAt(0.13),
      points: sampleOpenSpline([PT(144.0, 129.5), PT(158.0, 139.0), PT(173.0, 150.4), PT(185.0, 160.2)], 4),
      taper: [0.85, 0.22],
      stroke: PAL.featherShaft,
      strokeWidth: lineW(0.9 * sc),
      opacity: 0.76,
      material: 'feather',
      carve: 0.25,
      inkRole: 'detail'
    });
    tb.addPolyline({
      id: 'pheasant_tail_shaft_sub',
      z: zAt(0.14),
      points: sampleOpenSpline([PT(142.0, 135.5), PT(153.5, 145.5), PT(164.5, 156.5), PT(172.0, 164.2)], 4),
      taper: [0.78, 0.22],
      stroke: PAL.featherShaft,
      strokeWidth: lineW(0.8 * sc),
      opacity: 0.68,
      material: 'feather',
      carve: 0.22,
      inkRole: 'detail'
    });

    var tailBars = [
      [PT(150.5, 131.5), PT(147.2, 136.5)],
      [PT(158.5, 136.8), PT(155.0, 141.8)],
      [PT(166.5, 142.6), PT(163.2, 147.4)],
      [PT(174.2, 148.8), PT(171.2, 153.2)],
      [PT(181.2, 155.0), PT(178.8, 158.4)],
      [PT(153.5, 143.5), PT(149.8, 147.4)],
      [PT(161.2, 150.8), PT(157.8, 154.2)]
    ];
    for (var tbIdx = 0; tbIdx < tailBars.length; tbIdx++) {
      tb.addPolyline({
        id: 'pheasant_tail_bar_' + tbIdx,
        z: zAt(0.15 + tbIdx * 0.006),
        points: tailBars[tbIdx],
        taper: [0.8, 0.8],
        stroke: PAL.woodDark,
        strokeWidth: lineW(1.0 * sc),
        opacity: 0.82,
        material: 'feather',
        carve: -0.35,
        inkRole: 'detail'
      });
    }

    var tailCovert = sampleClosedSpline([
      PT(133.5, 121.0),
      PT(148.5, 123.5),
      PT(154.0, 132.5),
      PT(144.0, 137.0),
      PT(132.0, 133.0)
    ], 4);
    tb.addPolygon({
      id: 'pheasant_tail_covert',
      z: zAt(0.20),
      points: tailCovert,
      spine: null,
      fill: PAL.pheasantBody2,
      fill2: PAL.pheasantHead2,
      stroke: PAL.ink,
      strokeWidth: polyW(1.35 * sc),
      material: 'feather',
      inflate: 0.40,
      maxRadius: 6,
      textureAngle: 0.62,
      inkRole: 'detail'
    });

    /* 2) 立ち脚 2 本＋前後の趾と爪 */
    var legBack = ribbonFromSpine([
      PS(112.0, 141.0, 2.0),
      PS(114.2, 156.5, 1.55),
      PS(111.4, 174.5, 1.35)
    ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
    tb.addPolygon({
      id: 'pheasant_leg_back',
      z: zAt(0.22),
      points: legBack.points,
      spine: null,
      fill: PAL.beak2,
      fill2: PAL.woodDark,
      stroke: PAL.ink,
      strokeWidth: polyW(1.35 * sc),
      material: 'beak',
      inflate: 0.34,
      maxRadius: 4,
      textureAngle: 1.62,
      inkRole: 'detail'
    });

    var clawBackFront = ribbonFromSpine([
      PS(111.4, 174.5, 1.15),
      PS(105.2, 182.8, 0.75)
    ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'pointed', tipEndLen: 1.4 * sc });
    tb.addPolygon({
      id: 'pheasant_claw_back_front',
      z: zAt(0.23),
      points: clawBackFront.points,
      spine: null,
      fill: PAL.beak2,
      fill2: PAL.woodDark,
      stroke: PAL.ink,
      strokeWidth: polyW(1.1 * sc),
      material: 'beak',
      inflate: 0.26,
      maxRadius: 4,
      textureAngle: 2.25,
      inkRole: 'detail'
    });

    var legMain = ribbonFromSpine([
      PS(105.2, 140.5, 2.35),
      PS(107.6, 156.5, 1.85),
      PS(104.2, 175.0, 1.6)
    ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
    tb.addPolygon({
      id: 'pheasant_leg',
      z: zAt(0.26),
      points: legMain.points,
      spine: legMain.spine,
      fill: PAL.beak,
      fill2: PAL.beak2,
      stroke: PAL.ink,
      strokeWidth: polyW(1.6 * sc),
      material: 'beak',
      inflate: 0.42,
      maxRadius: 5,
      textureAngle: 1.62,
      inkRole: 'main'
    });

    var clawFront = ribbonFromSpine([
      PS(104.2, 175.0, 1.5),
      PS(98.8, 182.0, 1.2),
      PS(94.8, 187.8, 0.8)
    ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.0 * sc });
    tb.addPolygon({
      id: 'pheasant_claw_front',
      z: zAt(0.28),
      points: clawFront.points,
      spine: clawFront.spine,
      fill: PAL.beak,
      fill2: PAL.beak2,
      stroke: PAL.ink,
      strokeWidth: polyW(1.35 * sc),
      material: 'beak',
      inflate: 0.32,
      maxRadius: 4,
      textureAngle: 2.22,
      inkRole: 'main'
    });

    var clawMid = ribbonFromSpine([
      PS(104.4, 175.2, 1.25),
      PS(103.5, 183.8, 0.8)
    ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'pointed', tipEndLen: 1.4 * sc });
    tb.addPolygon({
      id: 'pheasant_claw_mid',
      z: zAt(0.29),
      points: clawMid.points,
      spine: null,
      fill: PAL.beak,
      fill2: PAL.beak2,
      stroke: PAL.ink,
      strokeWidth: polyW(1.15 * sc),
      material: 'beak',
      inflate: 0.28,
      maxRadius: 4,
      textureAngle: 1.66,
      inkRole: 'detail'
    });

    var clawRear = ribbonFromSpine([
      PS(104.8, 174.8, 1.4),
      PS(114.2, 179.0, 1.15),
      PS(122.4, 182.4, 0.8)
    ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'pointed', tipEndLen: 1.8 * sc });
    tb.addPolygon({
      id: 'pheasant_claw_rear',
      z: zAt(0.30),
      points: clawRear.points,
      spine: clawRear.spine,
      fill: PAL.beak,
      fill2: PAL.beak2,
      stroke: PAL.ink,
      strokeWidth: polyW(1.3 * sc),
      material: 'beak',
      inflate: 0.30,
      maxRadius: 4,
      textureAngle: 0.40,
      inkRole: 'main'
    });

    var thighPts = sampleClosedSpline([
      PT(101.8, 136.5),
      PT(115.2, 137.0),
      PT(114.5, 144.8),
      PT(103.5, 145.2)
    ], 4);
    tb.addPolygon({
      id: 'pheasant_thigh',
      z: zAt(0.31),
      points: thighPts,
      spine: null,
      fill: PAL.pheasantBody2,
      fill2: PAL.pheasantHead2,
      stroke: PAL.ink,
      strokeWidth: polyW(1.3 * sc),
      material: 'feather',
      inflate: 0.36,
      maxRadius: 5,
      textureAngle: 1.57,
      inkRole: 'detail'
    });

    /* 3) 後頭部の飾り冠羽 */
    var crestTop = ribbonFromSpine([
      PS(128.0, 98.5, 1.6),
      PS(142.5, 96.4, 1.3),
      PS(156.0, 99.6, 0.8)
    ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.2 * sc });
    tb.addPolygon({
      id: 'pheasant_crest_top',
      z: zAt(0.33),
      points: crestTop.points,
      spine: crestTop.spine,
      fill: PAL.pheasantHead,
      fill2: PAL.pheasantHead2,
      stroke: PAL.ink,
      strokeWidth: polyW(1.3 * sc),
      material: 'feather',
      inflate: 0.34,
      maxRadius: 4,
      textureAngle: 0.04,
      inkRole: 'main'
    });
    var crestBot = ribbonFromSpine([
      PS(129.5, 102.5, 1.35),
      PS(143.5, 104.2, 1.1),
      PS(153.2, 104.0, 0.75)
    ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 1.8 * sc });
    tb.addPolygon({
      id: 'pheasant_crest_bot',
      z: zAt(0.35),
      points: crestBot.points,
      spine: crestBot.spine,
      fill: PAL.pheasantBody,
      fill2: PAL.pheasantHead2,
      stroke: PAL.ink,
      strokeWidth: polyW(1.2 * sc),
      material: 'feather',
      inflate: 0.30,
      maxRadius: 4,
      textureAngle: 0.08,
      inkRole: 'detail'
    });

    /* 4) 流線型の胴体 */
    var torsoPts = sampleClosedSpline([
      PT(119.5, 111.8),
      PT(138.0, 116.5),
      PT(148.5, 126.2),
      PT(140.5, 135.5),
      PT(124.5, 140.5),
      PT(106.5, 141.0),
      PT(96.5, 132.5),
      PT(97.5, 121.5),
      PT(107.5, 114.5)
    ], 4);
    tb.addPolygon({
      id: 'pheasant_torso',
      z: zAt(0.42),
      points: torsoPts,
      spine: [
        PS(103.5, 128.0, 7.6),
        PS(121.5, 127.5, 9.0),
        PS(139.0, 127.5, 6.4)
      ],
      fill: PAL.pheasantBody,
      fill2: PAL.pheasantBody2,
      stroke: PAL.ink,
      strokeWidth: polyW(2.0 * sc),
      material: 'feather',
      inflate: 0.64,
      maxRadius: 13,
      textureAngle: 0.14,
      inkRole: 'main'
    });

    /* 5) たたんだ茶褐色の翼 */
    var wingMain = ribbonFromSpine([
      PS(119.0, 121.5, 6.0),
      PS(128.5, 134.5, 6.4),
      PS(137.2, 148.5, 4.4),
      PS(143.8, 159.4, 1.45)
    ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.2 * sc });
    tb.addPolygon({
      id: 'pheasant_wing_main',
      z: zAt(0.50),
      points: wingMain.points,
      spine: wingMain.spine,
      fill: PAL.pheasantWing,
      fill2: PAL.pheasantWing2,
      stroke: PAL.ink,
      strokeWidth: polyW(1.95 * sc),
      material: 'feather',
      inflate: 0.56,
      maxRadius: 10,
      textureAngle: 1.02,
      inkRole: 'main'
    });

    var wingCovert = sampleClosedSpline([
      PT(115.5, 118.5),
      PT(131.0, 121.0),
      PT(139.5, 134.0),
      PT(133.5, 142.5),
      PT(120.0, 134.5)
    ], 4);
    tb.addPolygon({
      id: 'pheasant_wing_covert',
      z: zAt(0.56),
      points: wingCovert,
      spine: null,
      fill: PAL.pheasantTail,
      fill2: PAL.pheasantWing,
      stroke: PAL.ink,
      strokeWidth: polyW(1.45 * sc),
      material: 'feather',
      inflate: 0.44,
      maxRadius: 7,
      textureAngle: 0.96,
      inkRole: 'detail'
    });

    tb.addPolyline({
      id: 'pheasant_wing_line_1',
      z: zAt(0.60),
      points: sampleOpenSpline([PT(123.5, 126.5), PT(131.8, 139.0), PT(140.2, 153.5)], 3),
      taper: [0.85, 0.25],
      stroke: PAL.pheasantWing2,
      strokeWidth: lineW(1.1 * sc),
      opacity: 0.78,
      material: 'feather',
      carve: -0.35,
      inkRole: 'detail'
    });
    tb.addPolyline({
      id: 'pheasant_wing_line_2',
      z: zAt(0.62),
      points: sampleOpenSpline([PT(120.5, 130.5), PT(128.0, 142.5), PT(135.5, 152.5)], 3),
      taper: [0.8, 0.25],
      stroke: PAL.woodHi,
      strokeWidth: lineW(1.0 * sc),
      opacity: 0.65,
      material: 'feather',
      carve: 0.25,
      inkRole: 'detail'
    });

    /* 6) 首・白い頸輪・深緑の頭・赤い顔斑・左向きくちばし・瞳 */
    var neckRing = ribbonFromSpine([
      PS(117.5, 113.5, 2.3),
      PS(127.5, 114.8, 2.4),
      PS(137.5, 113.2, 2.1)
    ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
    tb.addPolygon({
      id: 'pheasant_neck_ring',
      z: zAt(0.68),
      points: neckRing.points,
      spine: null,
      fill: PAL.white,
      fill2: PAL.featherCream2,
      stroke: PAL.ink,
      strokeWidth: polyW(1.25 * sc),
      material: 'feather',
      inflate: 0.36,
      maxRadius: 5,
      textureAngle: 0.05,
      inkRole: 'detail'
    });

    var headPts = sampleClosedSpline([
      PT(122.0, 93.8),
      PT(133.5, 97.5),
      PT(136.0, 108.5),
      PT(126.5, 114.2),
      PT(115.0, 112.0),
      PT(110.8, 104.2),
      PT(113.2, 96.8)
    ], 4);
    tb.addPolygon({
      id: 'pheasant_head',
      z: zAt(0.74),
      points: headPts,
      spine: [
        PS(116.5, 103.5, 6.2),
        PS(129.0, 104.5, 6.6)
      ],
      fill: PAL.pheasantHead,
      fill2: PAL.pheasantHead2,
      stroke: PAL.ink,
      strokeWidth: polyW(1.9 * sc),
      material: 'feather',
      inflate: 0.64,
      maxRadius: 10,
      textureAngle: 0.2,
      inkRole: 'main'
    });

    var beakPts = sampleClosedSpline([
      PT(94.5, 102.4),
      PT(103.5, 99.0),
      PT(113.2, 98.4),
      PT(113.8, 105.0),
      PT(103.8, 104.6)
    ], 4);
    tb.addPolygon({
      id: 'pheasant_beak',
      z: zAt(0.79),
      points: beakPts,
      spine: [PS(95.4, 102.4, 1.3), PS(112.0, 101.8, 2.5)],
      fill: PAL.beak,
      fill2: PAL.beak2,
      stroke: PAL.ink,
      strokeWidth: polyW(1.7 * sc),
      material: 'beak',
      inflate: 0.44,
      maxRadius: 5,
      textureAngle: 0,
      inkRole: 'main'
    });

    var redPatch = sampleClosedSpline([
      PT(113.2, 99.8),
      PT(121.8, 98.2),
      PT(125.5, 103.8),
      PT(120.5, 108.5),
      PT(113.0, 105.8)
    ], 4);
    tb.addPolygon({
      id: 'pheasant_red_patch',
      z: zAt(0.84),
      points: redPatch,
      spine: null,
      fill: PAL.pheasantRed,
      fill2: PAL.pheasantRed2,
      stroke: PAL.ink,
      strokeWidth: polyW(1.15 * sc),
      material: 'skin',
      inflate: 0.34,
      maxRadius: 5,
      textureAngle: 0,
      inkRole: 'detail'
    });

    tb.addPolygon({
      id: 'pheasant_eye',
      z: zAt(0.89),
      points: circlePolygon(ox + 118.2 * sc, oy + 102.2 * sc, 2.4 * sc, 18),
      spine: null,
      fill: PAL.hair2,
      fill2: PAL.ink,
      stroke: PAL.white,
      strokeWidth: polyW(0.85 * sc),
      material: 'hair',
      inflate: 0.36,
      maxRadius: 4,
      textureAngle: 0,
      inkRole: 'detail'
    });
    tb.addPolygon({
      id: 'pheasant_eye_glint',
      z: zAt(0.93),
      points: circlePolygon(ox + 117.4 * sc, oy + 101.4 * sc, 0.85 * sc, 16),
      spine: null,
      fill: PAL.white,
      fill2: PAL.white,
      stroke: null,
      strokeWidth: 0,
      material: 'feather',
      inflate: 0.12,
      maxRadius: 4,
      textureAngle: 0,
      inkRole: 'detail'
    });
  }

  function pheasantRig(b, opts) {
    opts = opts || {};
    emitRig(b, opts, '', function (tb) {
      drawPheasantLocal(tb, {
        ox: opts.ox || 0,
        oy: opts.oy || 0,
        scale: opts.scale !== undefined ? opts.scale : 1.0,
        localZBase: opts.zBase !== undefined && !opts.box ? opts.zBase : 0.06,
        localZSpan: opts.zSpan !== undefined && !opts.box ? opts.zSpan : 0.88
      });
    });
  }

  /* 2.4 「翟」フル版リグ（tekiRig）: 上段 2 枚羽根 ＋ 下段左向きキジ */
  function tekiRig(b, opts) {
    opts = opts || {};
    emitRig(b, opts, '', function (tb) {
      var ox = opts.ox || 0;
      var oy = opts.oy || 0;
      var sc = opts.scale !== undefined ? opts.scale : 1.0;
      var z0 = 0.04;
      var zSpan = 0.92;
      function mapCtrl(pts) {
        return pts.map(function (sp) { return [ox + sp[0] * sc, oy + sp[1] * sc, sp[2] * sc]; });
      }

      /* 下段: 左向きキジ */
      drawPheasantLocal(tb, {
        ox: ox,
        oy: oy,
        scale: sc,
        localZBase: z0,
        localZSpan: zSpan * 0.48
      });

      /* 上段右の羽 */
      drawFeatherPlumeLocal(tb, {
        plumePrefix: 'plume_r',
        localZBase: z0 + zSpan * 0.50,
        localZSpan: zSpan * 0.23,
        shaftCtrl: mapCtrl([
          [163.0, 12.2, 1.35],
          [185.5, 32.5, 2.15],
          [182.2, 51.5, 2.25],
          [176.5, 68.5, 1.95],
          [173.8, 82.0, 1.45]
        ]),
        widthL: 22.0 * sc,
        widthR: 7.4 * sc,
        notchesL: [0.34, 0.68],
        barbCount: 6,
        scale: sc,
        fill: PAL.featherCream,
        fill2: PAL.featherCream2,
        shadeFill: PAL.goldHi,
        barbStroke: PAL.gold2,
        strokeWidth: 1.75 * sc
      });

      /* 上段左の羽 */
      drawFeatherPlumeLocal(tb, {
        plumePrefix: 'plume_l',
        localZBase: z0 + zSpan * 0.74,
        localZSpan: zSpan * 0.24,
        shaftCtrl: mapCtrl([
          [84.6, 11.4, 1.35],
          [109.5, 24.5, 2.05],
          [118.4, 46.5, 2.25],
          [119.5, 66.5, 1.95],
          [119.5, 81.2, 1.45]
        ]),
        widthL: 23.0 * sc,
        widthR: 7.2 * sc,
        notchesL: [0.33, 0.67],
        barbCount: 6,
        scale: sc,
        fill: PAL.featherSky,
        fill2: PAL.featherSky2,
        shadeFill: PAL.birdHi,
        barbStroke: PAL.birdBlue2,
        strokeWidth: 1.75 * sc
      });
    });
  }

  /* ==========================================================================
   * 3. 小 2 横断頻出部首リグ関数群（29 種）
   * ========================================================================== */

  /* 3.1 さんずい（氵）: 縦にうねる水流筋と 3 つの水滴しぶき */
  function waterDropsRig(b, opts) {
    emitRig(b, opts, 'wat_', function (tb) {
      /* 縦にうねる中心水流リボン */
      var stream = ribbonFromSpine([
        [104.0, 26.0, 4.4],
        [95.5, 58.0, 6.2],
        [106.5, 96.0, 6.6],
        [94.5, 134.0, 6.0],
        [102.5, 172.0, 3.6]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 4.0 });
      tb.addPolygon({
        id: 'stream_main',
        z: 0.22,
        points: stream.points,
        spine: stream.spine,
        fill: PAL.waterMid,
        fill2: PAL.waterDeep,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'cloth',
        inflate: 0.54,
        maxRadius: 10,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 水流内の明るい光筋 */
      tb.addPolyline({
        id: 'stream_sheen',
        z: 0.34,
        points: sampleOpenSpline([
          [102.5, 34.0],
          [94.5, 62.0],
          [104.5, 96.0],
          [94.0, 132.0],
          [100.5, 162.0]
        ], 4),
        taper: [0.85, 0.3],
        stroke: PAL.waterFoam,
        strokeWidth: 1.55,
        opacity: 0.85,
        material: 'cloth',
        carve: 0.3,
        inkRole: 'detail'
      });

      /* 左右に弾ける 3 つの水滴しぶき（上左・中右・下左） */
      var drops = [
        { id: 'drop_top', cx: 74.0, cy: 52.0, rx: 8.5, ry: 13.5, rot: -18, z: 0.48 },
        { id: 'drop_mid', cx: 126.0, cy: 98.0, rx: 9.2, ry: 14.5, rot: 16, z: 0.56 },
        { id: 'drop_bot', cx: 74.5, cy: 146.0, rx: 8.8, ry: 14.0, rot: -14, z: 0.64 }
      ];
      for (var i = 0; i < drops.length; i++) {
        var d = drops[i];
        tb.addPolygon({
          id: d.id,
          z: d.z,
          points: teardropPolygon({ cx: d.cx, cy: d.cy, rx: d.rx, ry: d.ry, rotDeg: d.rot, points: 24 }),
          fill: PAL.waterLight,
          fill2: PAL.waterMid,
          stroke: PAL.ink,
          strokeWidth: 1.9,
          material: 'cloth',
          inflate: 0.62,
          maxRadius: 9,
          textureAngle: (d.rot * Math.PI) / 180,
          inkRole: 'main'
        });
        tb.addPolyline({
          id: d.id + '_hi',
          z: d.z + 0.04,
          points: sampleOpenSpline([
            [d.cx - 2.6, d.cy - 2.0],
            [d.cx - 3.2, d.cy + 3.5],
            [d.cx - 1.2, d.cy + 6.5]
          ], 3),
          taper: [0.8, 0.35],
          stroke: PAL.waterFoam,
          strokeWidth: 1.25,
          opacity: 0.88,
          material: 'cloth',
          carve: 0.28,
          inkRole: 'detail'
        });
      }
    });
  }

  /* 3.2 ごんべん（言）: 下の重厚な口（器口）＋上に突き立つ青銅の大きな針・刃器（辛） */
  function speechRig(b, opts) {
    emitRig(b, opts, 'spc_', function (tb) {
      /* 下部: 重厚な祭器の口（口） */
      var mouthOuter = sampleClosedSpline([
        [62.0, 124.0],
        [100.0, 121.0],
        [138.0, 124.0],
        [132.0, 162.0],
        [100.0, 173.0],
        [68.0, 162.0]
      ], 5);
      tb.addPolygon({
        id: 'mouth_outer',
        z: 0.20,
        points: mouthOuter,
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

      var mouthInner = sampleClosedSpline([
        [75.0, 134.0],
        [100.0, 132.0],
        [125.0, 134.0],
        [120.0, 155.0],
        [100.0, 160.0],
        [80.0, 155.0]
      ], 4);
      tb.addPolygon({
        id: 'mouth_inner',
        z: 0.28,
        points: mouthInner,
        fill: PAL.earthDark,
        fill2: PAL.inkDeep,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'wood',
        inflate: 0.20,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 上部: 青銅の針・刃器（辛）の縦軸と尖端 */
      var needleShaft = ribbonFromSpine([
        [100.0, 26.0, 3.4],
        [100.0, 62.0, 6.2],
        [100.0, 96.0, 4.6],
        [100.0, 118.0, 2.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 4.5 });
      tb.addPolygon({
        id: 'needle_shaft',
        z: 0.42,
        points: needleShaft.points,
        spine: needleShaft.spine,
        fill: PAL.silver,
        fill2: PAL.stoneMid,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'gold',
        inflate: 0.58,
        maxRadius: 10,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 辛の上部 U 字型刃・柄冠（左右に開く青銅の角） */
      var crownLeft = ribbonFromSpine([
        [72.0, 30.0, 3.6],
        [74.0, 52.0, 4.4],
        [96.0, 60.0, 4.6]
      ], { samplesPerSeg: 4, capStart: 'pointed', capEnd: 'round', tipStartLen: 3.0 });
      tb.addPolygon({
        id: 'needle_crown_l',
        z: 0.50,
        points: crownLeft.points,
        spine: crownLeft.spine,
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'gold',
        inflate: 0.48,
        maxRadius: 8,
        textureAngle: 1.2,
        inkRole: 'main'
      });

      var crownRight = ribbonFromSpine([
        [128.0, 30.0, 3.6],
        [126.0, 52.0, 4.4],
        [104.0, 60.0, 4.6]
      ], { samplesPerSeg: 4, capStart: 'pointed', capEnd: 'round', tipStartLen: 3.0 });
      tb.addPolygon({
        id: 'needle_crown_r',
        z: 0.52,
        points: crownRight.points,
        spine: crownRight.spine,
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'gold',
        inflate: 0.48,
        maxRadius: 8,
        textureAngle: 1.9,
        inkRole: 'main'
      });

      /* 中央の横鍔（2 本の横棒で辛と誓いの厳格さを表す） */
      tb.addPolygon({
        id: 'collar_top',
        z: 0.62,
        points: roundedRectPolygon(66.0, 74.0, 68.0, 10.5, 4.5, 28),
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
      tb.addPolygon({
        id: 'collar_bot',
        z: 0.68,
        points: roundedRectPolygon(74.0, 96.0, 52.0, 9.0, 4.0, 26),
        fill: PAL.woodLight,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 1.8,
        material: 'wood',
        inflate: 0.44,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 刃器の金属光沢筋 */
      tb.addPolyline({
        id: 'needle_glint',
        z: 0.76,
        points: [[97.5, 36.0], [97.5, 68.0], [98.0, 112.0]],
        taper: [0.85, 0.3],
        stroke: PAL.white,
        strokeWidth: 1.35,
        opacity: 0.82,
        material: 'gold',
        carve: 0.3,
        inkRole: 'detail'
      });
      tb.addPolyline({
        id: 'mouth_rim_hi',
        z: 0.80,
        points: sampleOpenSpline([[70.0, 126.5], [100.0, 124.2], [130.0, 126.5]], 4),
        taper: [0.6, 0.6],
        stroke: PAL.woodHi,
        strokeWidth: 1.3,
        opacity: 0.75,
        material: 'wood',
        carve: 0.25,
        inkRole: 'detail'
      });
    });
  }

  /* 3.3 いとへん（糸 / 糹 / 幺）: 小 1「糸」完全移植の 2 本 S 字リボン立体交差（透過アーモンド穴 2 つ）
   * opts.variant === 'oracle': 甲骨文「幺」モード（上下とも小さな 2 房先、長い 3 本垂れ房なし：`楽・後` 用）
   * 既定（小篆・金文「糹」モード）：上端に小さな 2 房先＋下端にふわっと開く 3 本絹房（`紙・細・線・組・絵` 用）
   * opts.tieColors: 3 箇所の括り紐色配列（例: [[fill, fill2], ...] で染め分け可。未指定時は朱赤） */
  function silkSkeinRig(b, opts) {
    emitRig(b, opts, 'slk_', function (tb, localOpts) {
      var isOracle = Boolean(localOpts && localOpts.variant === 'oracle');
      var customTies = (localOpts && Array.isArray(localOpts.tieColors)) ? localOpts.tieColors : null;

      /* ループの縦配置（oracle モードは 8 の字ループを大きく取り、既定モードは下 3 房の余白を確保） */
      var yTop = isOracle ? 38.0 : 34.0;
      var yMid = isOracle ? 100.0 : 86.0;
      var yBot = isOracle ? 162.0 : 138.0;
      var loopHalfW = isOracle ? 15.5 : 15.0;

      /* 1) 上端の小さな 2 房先（小 1「糸」の繊細な結び頭） */
      var topTuftL = ribbonFromSpine([
        [98.0, yTop + 1.0, 3.0],
        [92.0, yTop - 9.0, 1.8]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'pointed', tipEndLen: 1.8 });
      tb.addPolygon({
        id: 'top_tuft_l',
        z: 0.14,
        points: topTuftL.points,
        fill: SILK_LIGHT,
        fill2: SILK_MID,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'cloth',
        inflate: 0.36,
        maxRadius: 5,
        textureAngle: -2.1,
        inkRole: 'detail'
      });
      var topTuftR = ribbonFromSpine([
        [102.0, yTop + 1.0, 3.0],
        [108.0, yTop - 9.0, 1.8]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'pointed', tipEndLen: 1.8 });
      tb.addPolygon({
        id: 'top_tuft_r',
        z: 0.16,
        points: topTuftR.points,
        fill: SILK_LIGHT,
        fill2: SILK_MID,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'cloth',
        inflate: 0.36,
        maxRadius: 5,
        textureAngle: -1.0,
        inkRole: 'detail'
      });

      /* 2) 下端の房先（既定モード: 下へふわっと開く 3 本絹房、oracle モード: 小さな 2 房先） */
      if (isOracle) {
        var botTuftL = ribbonFromSpine([
          [98.0, yBot - 1.0, 3.0],
          [92.0, yBot + 9.0, 1.8]
        ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'pointed', tipEndLen: 1.8 });
        tb.addPolygon({
          id: 'bot_tuft_l',
          z: 0.18,
          points: botTuftL.points,
          fill: SILK_LIGHT,
          fill2: SILK_MID,
          stroke: PAL.ink,
          strokeWidth: 1.5,
          material: 'cloth',
          inflate: 0.36,
          maxRadius: 5,
          textureAngle: 2.1,
          inkRole: 'detail'
        });
        var botTuftR = ribbonFromSpine([
          [102.0, yBot - 1.0, 3.0],
          [108.0, yBot + 9.0, 1.8]
        ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'pointed', tipEndLen: 1.8 });
        tb.addPolygon({
          id: 'bot_tuft_r',
          z: 0.20,
          points: botTuftR.points,
          fill: SILK_LIGHT,
          fill2: SILK_MID,
          stroke: PAL.ink,
          strokeWidth: 1.5,
          material: 'cloth',
          inflate: 0.36,
          maxRadius: 5,
          textureAngle: 1.0,
          inkRole: 'detail'
        });
      } else {
        /* 小 1「糸」の上 3 房を上下反転した下向きの 3 本絹房 */
        var tuftL = ribbonFromSpine([
          [98.0, yBot, 4.0],
          [86.5, yBot + 18.0, 4.8],
          [75.5, yBot + 36.0, 2.8]
        ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.6 });
        tb.addPolygon({
          id: 'tuft_left',
          z: 0.18,
          points: tuftL.points,
          spine: tuftL.spine,
          fill: SILK_LIGHT,
          fill2: SILK_MID,
          stroke: PAL.ink,
          strokeWidth: 1.9,
          material: 'cloth',
          inflate: 0.48,
          maxRadius: 8,
          textureAngle: 2.1,
          inkRole: 'main'
        });
        var tuftR = ribbonFromSpine([
          [102.0, yBot, 4.0],
          [113.5, yBot + 18.0, 4.8],
          [124.5, yBot + 36.0, 2.8]
        ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.6 });
        tb.addPolygon({
          id: 'tuft_right',
          z: 0.20,
          points: tuftR.points,
          spine: tuftR.spine,
          fill: SILK_LIGHT,
          fill2: SILK_MID,
          stroke: PAL.ink,
          strokeWidth: 1.9,
          material: 'cloth',
          inflate: 0.48,
          maxRadius: 8,
          textureAngle: 1.0,
          inkRole: 'main'
        });
        var tuftC = ribbonFromSpine([
          [100.0, yBot - 1.0, 4.4],
          [100.0, yBot + 20.0, 5.2],
          [100.0, yBot + 37.5, 3.0]
        ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.4 });
        tb.addPolygon({
          id: 'tuft_center',
          z: 0.24,
          points: tuftC.points,
          spine: tuftC.spine,
          fill: PAL.white,
          fill2: SILK_MID,
          stroke: PAL.ink,
          strokeWidth: 1.9,
          material: 'cloth',
          inflate: 0.54,
          maxRadius: 8,
          textureAngle: 1.57,
          inkRole: 'main'
        });
      }

      /* 3) 8 の字 2 連ループ: S 字リボン（後ろ）と逆 S 字リボン（手前）の立体交差で透過アーモンド穴 2 つを生成 */
      var yU1 = lerp(yTop, yMid, 0.30);
      var yU2 = lerp(yTop, yMid, 0.70);
      var yL1 = lerp(yMid, yBot, 0.30);
      var yL2 = lerp(yMid, yBot, 0.70);

      var strandBack = ribbonFromSpine([
        [100.0, yTop, 4.6],
        [100.0 + loopHalfW, yU1, 5.5],
        [100.0 + loopHalfW + 0.5, yU2, 5.3],
        [100.0, yMid, 4.5],
        [100.0 - loopHalfW, yL1, 5.3],
        [100.0 - loopHalfW + 0.5, yL2, 5.1],
        [100.0, yBot, 4.2]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      tb.addPolygon({
        id: 'twist_back',
        z: 0.34,
        points: strandBack.points,
        spine: strandBack.spine,
        fill: SILK_MID,
        fill2: SILK_SHADOW,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'cloth',
        inflate: 0.58,
        maxRadius: 9,
        textureAngle: 1.5,
        inkRole: 'main'
      });

      var strandFront = ribbonFromSpine([
        [100.0, yTop, 4.6],
        [100.0 - loopHalfW, yU1, 5.5],
        [100.0 - loopHalfW - 0.5, yU2, 5.3],
        [100.0, yMid, 4.7],
        [100.0 + loopHalfW, yL1, 5.3],
        [100.0 + loopHalfW - 0.5, yL2, 5.1],
        [100.0, yBot, 4.2]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      tb.addPolygon({
        id: 'twist_front',
        z: 0.48,
        points: strandFront.points,
        spine: strandFront.spine,
        fill: SILK_LIGHT,
        fill2: SILK_MID,
        stroke: PAL.ink,
        strokeWidth: 2.15,
        material: 'cloth',
        inflate: 0.64,
        maxRadius: 10,
        textureAngle: 1.62,
        inkRole: 'main'
      });

      /* 4) 3 箇所の括り紐（上・中・下の交差部。opts.tieColors 未指定時は朱赤） */
      var ties = [
        { y: yTop, w: 8.6, z: 0.62 },
        { y: yMid, w: 8.4, z: 0.66 },
        { y: yBot, w: 7.8, z: 0.70 }
      ];
      for (var ti = 0; ti < ties.length; ti++) {
        var t = ties[ti];
        var tFill = PAL.vermilion;
        var tFill2 = PAL.vermilion2;
        if (customTies && customTies[ti]) {
          if (Array.isArray(customTies[ti])) {
            tFill = customTies[ti][0] || PAL.vermilion;
            tFill2 = customTies[ti][1] || tFill;
          } else if (typeof customTies[ti] === 'string') {
            tFill = customTies[ti];
            tFill2 = customTies[ti];
          }
        }
        tb.addPolygon({
          id: 'silk_tie_' + ti,
          z: t.z,
          points: roundedRectPolygon(100.0 - t.w, t.y - 3.5, t.w * 2, 7.0, 3.1, 20),
          fill: tFill,
          fill2: tFill2,
          stroke: PAL.ink,
          strokeWidth: 1.6,
          material: 'cloth',
          inflate: 0.50,
          maxRadius: 6,
          textureAngle: 0,
          inkRole: 'detail'
        });
      }

      /* 5) 絹糸の繊細な縒り筋・光沢ハイライトポリライン（7 本） */
      var silkLines = isOracle
        ? [
            [[95.0, yTop + 6.0], [83.5, lerp(yTop, yMid, 0.42)], [88.5, lerp(yTop, yMid, 0.78)], [98.0, yMid - 4.0]],
            [[105.0, yTop + 6.0], [116.5, lerp(yTop, yMid, 0.44)], [111.5, lerp(yTop, yMid, 0.78)]],
            [[103.0, yMid + 5.0], [115.5, lerp(yMid, yBot, 0.42)], [111.0, lerp(yMid, yBot, 0.78)], [102.0, yBot - 5.0]],
            [[96.0, yMid + 6.0], [84.5, lerp(yMid, yBot, 0.45)], [89.0, lerp(yMid, yBot, 0.78)]],
            [[88.0, lerp(yTop, yMid, 0.25)], [85.0, lerp(yTop, yMid, 0.55)], [91.0, lerp(yTop, yMid, 0.85)]],
            [[112.0, lerp(yMid, yBot, 0.25)], [115.0, lerp(yMid, yBot, 0.55)], [109.0, lerp(yMid, yBot, 0.85)]],
            [[97.0, yTop - 2.0], [93.0, yTop - 7.5]]
          ]
        : [
            [[97.0, yBot + 6.0], [87.0, yBot + 20.0], [78.0, yBot + 33.0]],
            [[103.0, yBot + 6.0], [113.0, yBot + 20.0], [122.0, yBot + 33.0]],
            [[100.0, yBot + 7.0], [100.0, yBot + 33.0]],
            [[95.0, yTop + 6.0], [83.5, lerp(yTop, yMid, 0.44)], [88.5, lerp(yTop, yMid, 0.78)], [98.0, yMid - 4.0]],
            [[105.0, yTop + 6.0], [116.5, lerp(yTop, yMid, 0.44)], [111.5, lerp(yTop, yMid, 0.78)]],
            [[103.0, yMid + 5.0], [115.5, lerp(yMid, yBot, 0.42)], [111.0, lerp(yMid, yBot, 0.78)], [102.0, yBot - 5.0]],
            [[96.0, yMid + 6.0], [84.5, lerp(yMid, yBot, 0.45)], [89.0, lerp(yMid, yBot, 0.78)]]
          ];
      for (var sl = 0; sl < silkLines.length; sl++) {
        tb.addPolyline({
          id: 'silk_sheen_' + sl,
          z: 0.78 + sl * 0.025,
          points: sampleOpenSpline(silkLines[sl], 4),
          taper: [0.55, 0.35],
          stroke: sl % 2 === 0 ? PAL.white : SILK_SHADOW,
          strokeWidth: 1.05,
          opacity: sl % 2 === 0 ? 0.85 : 0.65,
          material: 'cloth',
          carve: sl % 2 === 0 ? 0.28 : -0.24,
          inkRole: 'detail'
        });
      }
    });
  }

  /* 3.4 しんにょう（辶 / 辵）: 左上の道筋と下を巡る道・進む足あと */
  function walkRoadRig(b, opts) {
    emitRig(b, opts, 'wlk_', function (tb) {
      /* 左上から左脇を下り、下端を右へ巡る小篆「辵」の道帯 */
      var roadMain = ribbonFromSpine([
        [44.0, 34.0, 7.5],
        [40.0, 74.0, 8.2],
        [42.0, 124.0, 8.8],
        [56.0, 156.0, 9.2],
        [102.0, 162.0, 9.6],
        [152.0, 160.0, 8.4],
        [174.0, 156.0, 5.2]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 4.5 });
      tb.addPolygon({
        id: 'road_band',
        z: 0.18,
        points: roadMain.points,
        spine: roadMain.spine,
        fill: PAL.earthLight,
        fill2: PAL.earthMid,
        stroke: PAL.ink,
        strokeWidth: 2.3,
        material: 'wood',
        inflate: 0.48,
        maxRadius: 12,
        textureAngle: 0.2,
        inkRole: 'main'
      });

      /* 左上の十字路分岐の道標（彳の道筋） */
      var branchTop = ribbonFromSpine([
        [24.0, 58.0, 4.5],
        [42.0, 52.0, 5.2],
        [62.0, 46.0, 4.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      tb.addPolygon({
        id: 'road_branch',
        z: 0.26,
        points: branchTop.points,
        spine: branchTop.spine,
        fill: PAL.earthLight,
        fill2: PAL.earthShadow,
        stroke: PAL.ink,
        strokeWidth: 1.8,
        material: 'wood',
        inflate: 0.36,
        maxRadius: 7,
        textureAngle: -0.25,
        inkRole: 'main'
      });

      /* 道の中央を案内する踏み跡・轍ライン */
      tb.addPolyline({
        id: 'road_center_line',
        z: 0.34,
        points: sampleOpenSpline([
          [43.0, 42.0],
          [40.0, 88.0],
          [44.0, 134.0],
          [66.0, 157.0],
          [116.0, 162.0],
          [162.0, 158.0]
        ], 4),
        taper: [0.7, 0.4],
        stroke: PAL.woodHi,
        strokeWidth: 1.35,
        opacity: 0.72,
        material: 'wood',
        carve: 0.2,
        inkRole: 'detail'
      });

      /* 左下屈曲部に刻む進む足あと（止: かかと＋3 本指） */
      tb.addPolygon({
        id: 'step_heel',
        z: 0.50,
        points: organicBlob({
          cx: 43.0,
          cy: 112.0,
          rx: 9.0,
          ry: 12.0,
          rotDeg: -8,
          points: 22,
          harmonics: [{ freq: 3, amp: 0.05, phase: 0.5 }]
        }),
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 1.8,
        material: 'skin',
        inflate: 0.50,
        maxRadius: 8,
        textureAngle: 1.4,
        inkRole: 'main'
      });
      var stepToes = [
        { cx: 34.5, cy: 96.0, rx: 3.4, ry: 5.5, rot: -18 },
        { cx: 43.5, cy: 93.0, rx: 3.5, ry: 6.2, rot: -4 },
        { cx: 52.0, cy: 97.5, rx: 3.2, ry: 5.2, rot: 14 }
      ];
      for (var st = 0; st < stepToes.length; st++) {
        var t = stepToes[st];
        tb.addPolygon({
          id: 'step_toe_' + st,
          z: 0.56 + st * 0.02,
          points: ellipsePolygon(t.cx, t.cy, t.rx, t.ry, (t.rot * Math.PI) / 180, 18),
          fill: PAL.skin,
          fill2: PAL.skin2,
          stroke: PAL.ink,
          strokeWidth: 1.45,
          material: 'skin',
          inflate: 0.42,
          maxRadius: 5,
          textureAngle: 0,
          inkRole: 'main'
        });
      }

      /* 道端に添える小さな敷石 2 粒 */
      tb.addPolygon({
        id: 'pebble_1',
        z: 0.68,
        points: ellipsePolygon(92.0, 161.0, 7.5, 4.2, -0.08, 18),
        fill: PAL.stoneLight,
        fill2: PAL.stoneMid,
        stroke: PAL.inkSoft,
        strokeWidth: 1.25,
        material: 'wood',
        inflate: 0.34,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });
      tb.addPolygon({
        id: 'pebble_2',
        z: 0.72,
        points: ellipsePolygon(134.0, 160.0, 8.2, 4.4, 0.08, 18),
        fill: PAL.stoneLight,
        fill2: PAL.stoneMid,
        stroke: PAL.inkSoft,
        strokeWidth: 1.25,
        material: 'wood',
        inflate: 0.34,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });
    });
  }

  /* 3.5 口（くち・祭器の口）: 厚みと内腔のある口／器口 */
  function mouthVesselRig(b, opts) {
    emitRig(b, opts, 'mth_', function (tb) {
      var fillMain = (opts && opts.tone === 'skin') ? PAL.skin : PAL.earthLight;
      var fillSub = (opts && opts.tone === 'skin') ? PAL.skin2 : PAL.earthMid;
      var mat = (opts && opts.tone === 'skin') ? 'skin' : 'wood';

      /* 外側の厚みある U 字〜台形器口 */
      var outer = sampleClosedSpline([
        [44.0, 56.0],
        [100.0, 48.0],
        [156.0, 56.0],
        [146.0, 136.0],
        [100.0, 154.0],
        [54.0, 136.0]
      ], 5);
      tb.addPolygon({
        id: 'vessel_outer',
        z: 0.24,
        points: outer,
        fill: fillMain,
        fill2: fillSub,
        stroke: PAL.ink,
        strokeWidth: 2.4,
        material: mat,
        inflate: 0.60,
        maxRadius: 16,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 口縁のリム帯 */
      var rim = ribbonFromSpine([
        [48.0, 62.0, 6.0],
        [100.0, 55.0, 6.6],
        [152.0, 62.0, 6.0]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      tb.addPolygon({
        id: 'vessel_rim',
        z: 0.38,
        points: rim.points,
        spine: rim.spine,
        fill: PAL.woodHi,
        fill2: fillMain,
        stroke: PAL.ink,
        strokeWidth: 1.7,
        material: mat,
        inflate: 0.44,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 深い内腔の陰影 */
      var cavity = sampleClosedSpline([
        [66.0, 74.0],
        [100.0, 70.0],
        [134.0, 74.0],
        [126.0, 122.0],
        [100.0, 130.0],
        [74.0, 122.0]
      ], 4);
      tb.addPolygon({
        id: 'vessel_cavity',
        z: 0.50,
        points: cavity,
        fill: PAL.earthDark,
        fill2: PAL.inkDeep,
        stroke: PAL.ink,
        strokeWidth: 1.8,
        material: 'wood',
        inflate: 0.22,
        maxRadius: 10,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 底縁の陰影線と口縁の光筋 */
      tb.addPolyline({
        id: 'rim_hi',
        z: 0.64,
        points: sampleOpenSpline([[58.0, 58.0], [100.0, 53.0], [142.0, 58.0]], 4),
        taper: [0.5, 0.5],
        stroke: PAL.white,
        strokeWidth: 1.4,
        opacity: 0.65,
        material: mat,
        carve: 0.25,
        inkRole: 'detail'
      });
      tb.addPolyline({
        id: 'base_ridge',
        z: 0.72,
        points: sampleOpenSpline([[64.0, 138.0], [100.0, 146.0], [136.0, 138.0]], 4),
        taper: [0.5, 0.5],
        stroke: PAL.woodDark,
        strokeWidth: 1.35,
        opacity: 0.72,
        material: mat,
        carve: -0.3,
        inkRole: 'detail'
      });
    });
  }

  /* 3.6 止（あしあと）: 上向き 3 本指とかかとの足裏象形（flipX / flipY 対応） */
  function footStopRig(b, opts) {
    emitRig(b, opts, 'fot_', function (tb) {
      /* 足裏本体（甲・土踏まず・かかと） */
      var sole = sampleClosedSpline([
        [72.0, 80.0],
        [102.0, 72.0],
        [128.0, 84.0],
        [124.0, 126.0],
        [114.0, 166.0],
        [92.0, 174.0],
        [74.0, 160.0],
        [78.0, 120.0]
      ], 5);
      tb.addPolygon({
        id: 'sole_main',
        z: 0.28,
        points: sole,
        spine: [
          [100.0, 82.0, 18.0],
          [100.0, 124.0, 15.0],
          [96.0, 162.0, 13.0]
        ],
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 2.3,
        material: 'skin',
        inflate: 0.64,
        maxRadius: 16,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 上向き 3 本指（左親指・中央長指・右小指） */
      var toes = [
        { id: 'toe_big', spine: [[76.0, 86.0, 7.6], [68.0, 62.0, 7.2], [66.0, 44.0, 6.2]], z: 0.42 },
        { id: 'toe_mid', spine: [[100.0, 78.0, 6.8], [100.0, 52.0, 6.2], [101.0, 32.0, 5.2]], z: 0.46 },
        { id: 'toe_out', spine: [[122.0, 88.0, 6.0], [130.0, 66.0, 5.5], [133.0, 50.0, 4.6]], z: 0.44 }
      ];
      for (var i = 0; i < toes.length; i++) {
        var tr = ribbonFromSpine(toes[i].spine, { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
        tb.addPolygon({
          id: toes[i].id,
          z: toes[i].z,
          points: tr.points,
          spine: tr.spine,
          fill: PAL.skin,
          fill2: PAL.skin2,
          stroke: PAL.ink,
          strokeWidth: 2.0,
          material: 'skin',
          inflate: 0.56,
          maxRadius: 9,
          textureAngle: 1.57,
          inkRole: 'main'
        });
      }

      /* かかとの横接地バー（甲骨文「止」下部の安定線） */
      var heelBase = ribbonFromSpine([
        [68.0, 166.0, 4.5],
        [98.0, 170.0, 5.0],
        [130.0, 166.0, 4.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      tb.addPolygon({
        id: 'heel_ground',
        z: 0.20,
        points: heelBase.points,
        spine: heelBase.spine,
        fill: PAL.earthMid,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 1.7,
        material: 'wood',
        inflate: 0.36,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 足裏のアーチ陰影と筋 */
      tb.addPolyline({
        id: 'arch_crease',
        z: 0.62,
        points: sampleOpenSpline([[84.0, 102.0], [98.0, 118.0], [94.0, 148.0]], 4),
        taper: [0.7, 0.35],
        stroke: PAL.earthMid,
        strokeWidth: 1.35,
        opacity: 0.68,
        material: 'skin',
        carve: -0.32,
        inkRole: 'detail'
      });
      tb.addPolyline({
        id: 'ball_hi',
        z: 0.66,
        points: sampleOpenSpline([[80.0, 86.0], [100.0, 82.0], [118.0, 88.0]], 4),
        taper: [0.55, 0.55],
        stroke: PAL.skinHi,
        strokeWidth: 1.35,
        opacity: 0.72,
        material: 'skin',
        carve: 0.25,
        inkRole: 'detail'
      });
    });
  }

  /* 3.7 土（つち）: 甲骨文・金文「土」の下すぼまり雫型（紡錘形）盛り土塊＋底の地面横棒 */
  function earthMoundRig(b, opts) {
    emitRig(b, opts, 'ert_', function (tb) {
      /* 1) 底の地面横棒（大地線） */
      var ground = ribbonFromSpine([
        [26.0, 156.0, 8.8],
        [100.0, 153.0, 10.2],
        [174.0, 156.0, 8.8]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      tb.addPolygon({
        id: 'ground_bar',
        z: 0.22,
        points: ground.points,
        spine: ground.spine,
        fill: PAL.earthMid,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 2.3,
        material: 'wood',
        inflate: 0.48,
        maxRadius: 12,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 2) 甲骨文・金文「土」の下すぼまり雫型（紡錘形）盛り土塊（中腹が膨らみ根元へくびれる） */
      var mound = sampleClosedSpline([
        [100.0, 34.0],
        [118.0, 52.0],
        [130.0, 84.0],
        [124.0, 116.0],
        [111.0, 146.0],
        [100.0, 152.0],
        [89.0, 146.0],
        [76.0, 116.0],
        [70.0, 84.0],
        [82.0, 52.0]
      ], 5);
      tb.addPolygon({
        id: 'mound_main',
        z: 0.36,
        points: mound,
        spine: [
          [100.0, 40.0, 8.0],
          [100.0, 86.0, 26.0],
          [100.0, 144.0, 11.0]
        ],
        fill: PAL.earthLight,
        fill2: PAL.earthMid,
        stroke: PAL.ink,
        strokeWidth: 2.4,
        material: 'wood',
        inflate: 0.70,
        maxRadius: 18,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 3) 紡錘形土塊の右側陰影帯 */
      var shade = sampleClosedSpline([
        [104.0, 48.0],
        [122.0, 82.0],
        [118.0, 118.0],
        [107.0, 144.0],
        [99.0, 144.0],
        [104.0, 96.0]
      ], 4);
      tb.addPolygon({
        id: 'mound_shade',
        z: 0.46,
        points: shade,
        fill: PAL.earthMid,
        fill2: PAL.earthShadow,
        opacity: 0.56,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.28,
        maxRadius: 10,
        textureAngle: 1.5,
        inkRole: 'detail'
      });

      /* 4) 根元脇の小さな土くれ 2 粒 */
      tb.addPolygon({
        id: 'clod_l',
        z: 0.54,
        points: ellipsePolygon(72.0, 146.0, 9.5, 5.4, -0.14, 18),
        fill: PAL.earthLight,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 1.45,
        material: 'wood',
        inflate: 0.42,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });
      tb.addPolygon({
        id: 'clod_r',
        z: 0.56,
        points: ellipsePolygon(128.0, 146.0, 9.2, 5.2, 0.14, 18),
        fill: PAL.earthMid,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 1.45,
        material: 'wood',
        inflate: 0.42,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 5) 土塊の丸みハイライトと地面の筋 */
      tb.addPolyline({
        id: 'mound_hi',
        z: 0.66,
        points: sampleOpenSpline([[93.0, 48.0], [80.0, 82.0], [85.0, 118.0], [93.0, 140.0]], 4),
        taper: [0.6, 0.3],
        stroke: PAL.woodHi,
        strokeWidth: 1.5,
        opacity: 0.74,
        material: 'wood',
        carve: 0.25,
        inkRole: 'detail'
      });
      tb.addPolyline({
        id: 'ground_seam',
        z: 0.70,
        points: sampleOpenSpline([[42.0, 155.0], [100.0, 152.0], [158.0, 155.0]], 4),
        taper: [0.65, 0.65],
        stroke: PAL.woodDark,
        strokeWidth: 1.35,
        opacity: 0.74,
        material: 'wood',
        carve: -0.3,
        inkRole: 'detail'
      });
    });
  }

  /* 3.7b 土（つち・旧版）: 大地線の上にこんもり盛られた土塊 */
  function earthMoundClassicRig(b, opts) {
    emitRig(b, opts, 'ert_', function (tb) {
      /* 大地の横帯 */
      var ground = ribbonFromSpine([
        [28.0, 156.0, 9.5],
        [100.0, 152.0, 11.0],
        [172.0, 156.0, 9.5]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      tb.addPolygon({
        id: 'ground_bar',
        z: 0.22,
        points: ground.points,
        spine: ground.spine,
        fill: PAL.earthMid,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 2.3,
        material: 'wood',
        inflate: 0.48,
        maxRadius: 13,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 中央にこんもり盛られた聖土の塊（甲骨文の縦長土盛り） */
      var mound = sampleClosedSpline([
        [100.0, 34.0],
        [124.0, 58.0],
        [136.0, 106.0],
        [144.0, 148.0],
        [100.0, 152.0],
        [56.0, 148.0],
        [64.0, 106.0],
        [76.0, 58.0]
      ], 5);
      tb.addPolygon({
        id: 'mound_main',
        z: 0.36,
        points: mound,
        spine: [
          [100.0, 44.0, 11.0],
          [100.0, 96.0, 22.0],
          [100.0, 144.0, 26.0]
        ],
        fill: PAL.earthLight,
        fill2: PAL.earthMid,
        stroke: PAL.ink,
        strokeWidth: 2.4,
        material: 'wood',
        inflate: 0.68,
        maxRadius: 18,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 土塊の陰影層と粒感 */
      var shade = sampleClosedSpline([
        [106.0, 52.0],
        [126.0, 88.0],
        [134.0, 142.0],
        [106.0, 145.0],
        [102.0, 98.0]
      ], 4);
      tb.addPolygon({
        id: 'mound_shade',
        z: 0.46,
        points: shade,
        fill: PAL.earthMid,
        fill2: PAL.earthShadow,
        opacity: 0.55,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.28,
        maxRadius: 10,
        textureAngle: 1.5,
        inkRole: 'detail'
      });

      /* 脇の小石・土くれ 2 粒 */
      tb.addPolygon({
        id: 'clod_l',
        z: 0.54,
        points: ellipsePolygon(58.0, 144.0, 11.0, 6.5, -0.15, 18),
        fill: PAL.earthLight,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'wood',
        inflate: 0.44,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });
      tb.addPolygon({
        id: 'clod_r',
        z: 0.56,
        points: ellipsePolygon(142.0, 145.0, 10.5, 6.2, 0.14, 18),
        fill: PAL.earthMid,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'wood',
        inflate: 0.44,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 土層の段筋・ハイライト */
      tb.addPolyline({
        id: 'mound_hi',
        z: 0.66,
        points: sampleOpenSpline([[92.0, 50.0], [80.0, 86.0], [72.0, 132.0]], 4),
        taper: [0.6, 0.3],
        stroke: PAL.woodHi,
        strokeWidth: 1.5,
        opacity: 0.72,
        material: 'wood',
        carve: 0.25,
        inkRole: 'detail'
      });
      tb.addPolyline({
        id: 'ground_seam',
        z: 0.70,
        points: sampleOpenSpline([[44.0, 155.0], [100.0, 151.0], [156.0, 155.0]], 4),
        taper: [0.65, 0.65],
        stroke: PAL.woodDark,
        strokeWidth: 1.35,
        opacity: 0.72,
        material: 'wood',
        carve: -0.3,
        inkRole: 'detail'
      });
    });
  }

  /* 3.8 田（た）: 丸みのある田畑外枠と十字の畦道・水面陰影 */
  function riceFieldRig(b, opts) {
    emitRig(b, opts, 'fld_', function (tb) {
      /* 外枠の土手 */
      tb.addPolygon({
        id: 'field_frame',
        z: 0.18,
        points: roundedRectPolygon(30.0, 32.0, 140.0, 136.0, 22.0, 40),
        fill: PAL.earthMid,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 2.4,
        material: 'wood',
        inflate: 0.50,
        maxRadius: 16,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 4 区画の田面（水と若苗の淡い色合い） */
      var quads = [
        { id: 'quad_tl', x: 42.0, y: 44.0, w: 51.0, h: 49.0, c1: PAL.leafFresh, c2: PAL.leafMid },
        { id: 'quad_tr', x: 107.0, y: 44.0, w: 51.0, h: 49.0, c1: PAL.waterLight, c2: PAL.waterMid },
        { id: 'quad_bl', x: 42.0, y: 107.0, w: 51.0, h: 49.0, c1: PAL.waterLight, c2: PAL.waterMid },
        { id: 'quad_br', x: 107.0, y: 107.0, w: 51.0, h: 49.0, c1: PAL.leafFresh, c2: PAL.leafMid }
      ];
      for (var q = 0; q < quads.length; q++) {
        var qd = quads[q];
        tb.addPolygon({
          id: qd.id,
          z: 0.30 + q * 0.02,
          points: roundedRectPolygon(qd.x, qd.y, qd.w, qd.h, 8.0, 24),
          fill: qd.c1,
          fill2: qd.c2,
          stroke: PAL.inkSoft,
          strokeWidth: 1.4,
          material: q % 3 === 0 ? 'foliage' : 'cloth',
          inflate: 0.24,
          maxRadius: 10,
          textureAngle: 0,
          inkRole: 'detail'
        });
      }

      /* 十字の盛り上がった畦道（縦・横） */
      tb.addPolygon({
        id: 'levee_v',
        z: 0.50,
        points: roundedRectPolygon(92.0, 34.0, 16.0, 132.0, 5.0, 28),
        fill: PAL.earthLight,
        fill2: PAL.earthMid,
        stroke: PAL.ink,
        strokeWidth: 1.85,
        material: 'wood',
        inflate: 0.44,
        maxRadius: 8,
        textureAngle: 1.57,
        inkRole: 'main'
      });
      tb.addPolygon({
        id: 'levee_h',
        z: 0.54,
        points: roundedRectPolygon(32.0, 92.0, 136.0, 16.0, 5.0, 28),
        fill: PAL.earthLight,
        fill2: PAL.earthMid,
        stroke: PAL.ink,
        strokeWidth: 1.85,
        material: 'wood',
        inflate: 0.44,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 田面の水紋・畝ライン */
      var ripples = [
        [[50.0, 62.0], [84.0, 62.0]],
        [[115.0, 74.0], [150.0, 74.0]],
        [[50.0, 128.0], [84.0, 128.0]],
        [[115.0, 138.0], [150.0, 138.0]]
      ];
      for (var rp = 0; rp < ripples.length; rp++) {
        tb.addPolyline({
          id: 'ripple_' + rp,
          z: 0.68 + rp * 0.02,
          points: ripples[rp],
          taper: [0.6, 0.6],
          stroke: PAL.waterFoam,
          strokeWidth: 1.15,
          opacity: 0.72,
          material: 'cloth',
          carve: 0.2,
          inkRole: 'detail'
        });
      }
    });
  }

  /* 3.9 亼（あつめぶた）: 三角形の集め蓋・棟飾り */
  function lidTriangleRig(b, opts) {
    emitRig(b, opts, 'lid_', function (tb) {
      /* 頂部のつまみ・棟飾り */
      tb.addPolygon({
        id: 'lid_knob',
        z: 0.24,
        points: ellipsePolygon(100.0, 48.0, 10.0, 9.0, 0, 20),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'gold',
        inflate: 0.58,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 下辺の合わせ口・内縁 */
      var underRim = ribbonFromSpine([
        [34.0, 136.0, 7.5],
        [100.0, 132.0, 8.5],
        [166.0, 136.0, 7.5]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      tb.addPolygon({
        id: 'lid_rim',
        z: 0.34,
        points: underRim.points,
        spine: underRim.spine,
        fill: PAL.woodMid,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'wood',
        inflate: 0.42,
        maxRadius: 9,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 三角形の蓋本体 */
      var capPts = sampleClosedSpline([
        [100.0, 52.0],
        [136.0, 88.0],
        [172.0, 132.0],
        [100.0, 136.0],
        [28.0, 132.0],
        [64.0, 88.0]
      ], 5);
      tb.addPolygon({
        id: 'lid_cap',
        z: 0.48,
        points: capPts,
        fill: PAL.woodLight,
        fill2: PAL.woodMid,
        stroke: PAL.ink,
        strokeWidth: 2.4,
        material: 'wood',
        inflate: 0.58,
        maxRadius: 16,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 斜面の陰影と光沢線 */
      tb.addPolyline({
        id: 'lid_slope_hi',
        z: 0.64,
        points: sampleOpenSpline([[96.0, 62.0], [72.0, 92.0], [44.0, 124.0]], 4),
        taper: [0.6, 0.35],
        stroke: PAL.woodHi,
        strokeWidth: 1.5,
        opacity: 0.78,
        material: 'wood',
        carve: 0.28,
        inkRole: 'detail'
      });
      tb.addPolyline({
        id: 'lid_slope_sh',
        z: 0.68,
        points: sampleOpenSpline([[104.0, 62.0], [128.0, 92.0], [156.0, 124.0]], 4),
        taper: [0.6, 0.35],
        stroke: PAL.woodDark,
        strokeWidth: 1.4,
        opacity: 0.68,
        material: 'wood',
        carve: -0.3,
        inkRole: 'detail'
      });
    });
  }

  /* 3.10 聿（ふで）: 竹筆の軸と墨を含んだ穂先、それを横から握る右手 */
  function brushHandRig(b, opts) {
    emitRig(b, opts, 'brs_', function (tb) {
      /* 墨を含んだ柔らかな穂先（下向き） */
      var brushTip = sampleClosedSpline([
        [94.0, 134.0],
        [106.0, 134.0],
        [109.0, 152.0],
        [100.0, 178.0],
        [91.0, 152.0]
      ], 4);
      tb.addPolygon({
        id: 'brush_tip',
        z: 0.22,
        points: brushTip,
        fill: PAL.hair,
        fill2: PAL.hair2,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'hair',
        inflate: 0.56,
        maxRadius: 9,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 縦に真っすぐ伸びる竹の筆軸 */
      var shaft = ribbonFromSpine([
        [100.0, 22.0, 5.2],
        [100.0, 74.0, 5.6],
        [100.0, 134.0, 6.0]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      tb.addPolygon({
        id: 'bamboo_shaft',
        z: 0.34,
        points: shaft.points,
        spine: shaft.spine,
        fill: PAL.bambooLight,
        fill2: PAL.bambooDark,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'wood',
        inflate: 0.54,
        maxRadius: 9,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 竹の節 2 箇所 */
      tb.addPolyline({
        id: 'bamboo_node_1',
        z: 0.42,
        points: [[93.5, 48.0], [106.5, 48.0]],
        taper: [0.85, 0.85],
        stroke: PAL.bambooDark,
        strokeWidth: 1.6,
        opacity: 0.85,
        material: 'wood',
        carve: -0.35,
        inkRole: 'detail'
      });
      tb.addPolyline({
        id: 'bamboo_node_2',
        z: 0.44,
        points: [[93.5, 118.0], [106.5, 118.0]],
        taper: [0.85, 0.85],
        stroke: PAL.bambooDark,
        strokeWidth: 1.6,
        opacity: 0.85,
        material: 'wood',
        carve: -0.35,
        inkRole: 'detail'
      });

      /* 横から筆軸を握る右手（手の甲・手首＋3 本の指） */
      var wrist = ribbonFromSpine([
        [164.0, 86.0, 10.5],
        [136.0, 86.0, 11.2],
        [114.0, 86.0, 9.5]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      tb.addPolygon({
        id: 'hand_palm',
        z: 0.54,
        points: wrist.points,
        spine: wrist.spine,
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'skin',
        inflate: 0.62,
        maxRadius: 12,
        textureAngle: 0,
        inkRole: 'main'
      });

      var fingers = [
        { id: 'finger_1', pts: [[124.0, 68.0, 5.2], [96.0, 66.0, 4.8], [72.0, 70.0, 4.2]], z: 0.64 },
        { id: 'finger_2', pts: [[124.0, 86.0, 5.4], [94.0, 85.0, 5.0], [68.0, 87.0, 4.2]], z: 0.68 },
        { id: 'finger_3', pts: [[122.0, 104.0, 5.0], [96.0, 104.0, 4.6], [74.0, 102.0, 4.0]], z: 0.66 }
      ];
      for (var f = 0; f < fingers.length; f++) {
        var fr = ribbonFromSpine(fingers[f].pts, { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
        tb.addPolygon({
          id: fingers[f].id,
          z: fingers[f].z,
          points: fr.points,
          spine: fr.spine,
          fill: PAL.skin,
          fill2: PAL.skin2,
          stroke: PAL.ink,
          strokeWidth: 1.9,
          material: 'skin',
          inflate: 0.54,
          maxRadius: 7,
          textureAngle: 0,
          inkRole: 'main'
        });
      }

      /* 墨の艶ハイライト */
      tb.addPolyline({
        id: 'ink_glint',
        z: 0.78,
        points: sampleOpenSpline([[96.5, 140.0], [96.0, 154.0], [98.5, 168.0]], 3),
        taper: [0.7, 0.25],
        stroke: PAL.hairHi,
        strokeWidth: 1.25,
        opacity: 0.76,
        material: 'hair',
        carve: 0.25,
        inkRole: 'detail'
      });
    });
  }

  /* 3.10b 聿（ふで・古文字忠実版 / 昼・画用）:
   * 甲骨文・小篆「聿」の縦に立つ筆軸・穂先と、それを横からしっかり握る右手（又）の指・手甲・手首 */
  function brushHandAncientRig(b, opts) {
    emitRig(b, opts, 'bra_', function (tb) {
      /* 1) 下端の墨を含んだふっくら尖る穂先 */
      var brushTip = sampleClosedSpline([
        [91.0, 134.0],
        [105.0, 134.0],
        [108.0, 152.0],
        [98.0, 180.0],
        [88.0, 152.0]
      ], 4);
      tb.addPolygon({
        id: 'brush_tip',
        z: 0.20,
        points: brushTip,
        fill: PAL.hair,
        fill2: PAL.hair2,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'hair',
        inflate: 0.56,
        maxRadius: 9,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 2) 縦に真っすぐ立つ竹の筆軸＋上端の軸飾り */
      var shaft = ribbonFromSpine([
        [98.0, 20.0, 5.0],
        [98.0, 74.0, 5.6],
        [98.0, 134.0, 6.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      tb.addPolygon({
        id: 'bamboo_shaft',
        z: 0.32,
        points: shaft.points,
        spine: shaft.spine,
        fill: PAL.bambooLight,
        fill2: PAL.bambooDark,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'wood',
        inflate: 0.54,
        maxRadius: 9,
        textureAngle: 1.57,
        inkRole: 'main'
      });
      tb.addPolygon({
        id: 'shaft_cap',
        z: 0.36,
        points: roundedRectPolygon(92.0, 16.0, 12.0, 10.0, 3.5, 18),
        fill: PAL.woodMid,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'wood',
        inflate: 0.42,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });
      tb.addPolyline({
        id: 'bamboo_node_1',
        z: 0.38,
        points: [[92.0, 44.0], [104.0, 44.0]],
        taper: [0.85, 0.85],
        stroke: PAL.bambooDark,
        strokeWidth: 1.6,
        opacity: 0.85,
        material: 'wood',
        carve: -0.35,
        inkRole: 'detail'
      });
      tb.addPolyline({
        id: 'bamboo_node_2',
        z: 0.40,
        points: [[91.5, 122.0], [104.5, 122.0]],
        taper: [0.85, 0.85],
        stroke: PAL.bambooDark,
        strokeWidth: 1.6,
        opacity: 0.85,
        material: 'wood',
        carve: -0.35,
        inkRole: 'detail'
      });

      /* 3) 右側から伸びる手首・前腕としっかりした手の甲（右手「又」） */
      var wrist = ribbonFromSpine([
        [174.0, 94.0, 11.2],
        [152.0, 90.0, 11.8],
        [132.0, 88.0, 12.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      tb.addPolygon({
        id: 'hand_wrist',
        z: 0.48,
        points: wrist.points,
        spine: wrist.spine,
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'skin',
        inflate: 0.62,
        maxRadius: 13,
        textureAngle: 0.1,
        inkRole: 'main'
      });
      var palmPts = sampleClosedSpline([
        [114.0, 62.0],
        [138.0, 64.0],
        [146.0, 88.0],
        [138.0, 112.0],
        [114.0, 114.0],
        [104.0, 88.0]
      ], 4);
      tb.addPolygon({
        id: 'hand_palm',
        z: 0.54,
        points: palmPts,
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 2.15,
        material: 'skin',
        inflate: 0.64,
        maxRadius: 13,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 4) 上から斜めに軸を押さえる親指＋筆軸を横から握る 3 本の指（甲骨文「聿」のヨ骨格） */
      var thumb = ribbonFromSpine([
        [124.0, 66.0, 5.4],
        [104.0, 54.0, 4.8],
        [82.0, 58.0, 4.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      tb.addPolygon({
        id: 'hand_thumb',
        z: 0.62,
        points: thumb.points,
        spine: thumb.spine,
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'skin',
        inflate: 0.52,
        maxRadius: 7,
        textureAngle: -0.35,
        inkRole: 'main'
      });

      var fingers = [
        { id: 'finger_1', pts: [[124.0, 72.0, 5.2], [94.0, 70.0, 4.9], [66.0, 73.0, 4.2]], z: 0.68 },
        { id: 'finger_2', pts: [[125.0, 88.0, 5.5], [92.0, 87.0, 5.1], [62.0, 89.0, 4.3]], z: 0.72 },
        { id: 'finger_3', pts: [[122.0, 104.0, 5.0], [94.0, 105.0, 4.7], [70.0, 104.0, 4.0]], z: 0.70 }
      ];
      for (var fi = 0; fi < fingers.length; fi++) {
        var fr = ribbonFromSpine(fingers[fi].pts, { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
        tb.addPolygon({
          id: fingers[fi].id,
          z: fingers[fi].z,
          points: fr.points,
          spine: fr.spine,
          fill: PAL.skin,
          fill2: PAL.skin2,
          stroke: PAL.ink,
          strokeWidth: 1.95,
          material: 'skin',
          inflate: 0.54,
          maxRadius: 7,
          textureAngle: 0,
          inkRole: 'main'
        });
      }

      /* 5) 手の甲の関節線と穂先の墨艶ハイライト */
      tb.addPolyline({
        id: 'knuckle_line',
        z: 0.78,
        points: sampleOpenSpline([[126.0, 70.0], [129.0, 88.0], [125.0, 104.0]], 3),
        taper: [0.55, 0.55],
        stroke: PAL.earthMid,
        strokeWidth: 1.25,
        opacity: 0.68,
        material: 'skin',
        carve: -0.28,
        inkRole: 'detail'
      });
      tb.addPolyline({
        id: 'ink_glint',
        z: 0.82,
        points: sampleOpenSpline([[94.5, 140.0], [94.0, 154.0], [96.5, 170.0]], 3),
        taper: [0.7, 0.25],
        stroke: PAL.hairHi,
        strokeWidth: 1.25,
        opacity: 0.78,
        material: 'hair',
        carve: 0.25,
        inkRole: 'detail'
      });
    });
  }

  /* 3.11 弓（ゆみ）: 縦にしなる木弓本体・握り革・ピンと張る弦 */
  function bowRig(b, opts) {
    emitRig(b, opts, 'bow_', function (tb) {
      /* ピンと張る弓弦（左側を縦に貫く） */
      tb.addPolyline({
        id: 'bow_string',
        z: 0.20,
        points: [[78.0, 26.0], [74.0, 100.0], [78.0, 174.0]],
        taper: [0.85, 0.85],
        stroke: PAL.inkSoft,
        strokeWidth: 1.55,
        opacity: 0.86,
        material: 'cloth',
        carve: 0.15,
        inkRole: 'main'
      });

      /* 縦にしなる複合木弓（古文字の二重湾曲シルエット） */
      var bowLimb = ribbonFromSpine([
        [78.0, 25.0, 3.8],
        [106.0, 38.0, 5.4],
        [118.0, 62.0, 6.0],
        [98.0, 98.0, 6.6],
        [120.0, 134.0, 6.0],
        [106.0, 162.0, 5.2],
        [78.0, 175.0, 3.8]
      ], { samplesPerSeg: 5, capStart: 'pointed', capEnd: 'pointed', tipStartLen: 3.0, tipEndLen: 3.0 });
      tb.addPolygon({
        id: 'bow_body',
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

      /* 中央の握り革 */
      tb.addPolygon({
        id: 'bow_grip',
        z: 0.58,
        points: roundedRectPolygon(90.0, 86.0, 16.5, 24.0, 5.0, 24),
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

      /* 上下の弭（はず）金輪 */
      tb.addPolygon({
        id: 'nock_top',
        z: 0.64,
        points: circlePolygon(79.0, 26.5, 4.2, 18),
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
      tb.addPolygon({
        id: 'nock_bot',
        z: 0.66,
        points: circlePolygon(79.0, 173.5, 4.2, 18),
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

      /* 木弓の木目・艶ライン */
      tb.addPolyline({
        id: 'bow_hi',
        z: 0.76,
        points: sampleOpenSpline([[96.0, 38.0], [114.0, 62.0], [100.0, 96.0], [116.0, 134.0], [98.0, 160.0]], 4),
        taper: [0.55, 0.55],
        stroke: PAL.woodHi,
        strokeWidth: 1.25,
        opacity: 0.74,
        material: 'wood',
        carve: 0.25,
        inkRole: 'detail'
      });
    });
  }

  /* 3.12 刀／刂（かたな）: 柄と反りのある古代の片刃刀 */
  function bladeKnifeRig(b, opts) {
    emitRig(b, opts, 'knf_', function (tb) {
      /* 上部の柄（木柄＋環頭） */
      var handle = ribbonFromSpine([
        [102.0, 24.0, 5.5],
        [104.0, 44.0, 5.8],
        [104.0, 62.0, 6.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      tb.addPolygon({
        id: 'knife_handle',
        z: 0.30,
        points: handle.points,
        spine: handle.spine,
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

      /* 古代刀の環頭（丸環） */
      tb.addPolygon({
        id: 'knife_pommel',
        z: 0.38,
        points: circlePolygon(101.0, 23.0, 7.2, 20),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.8,
        material: 'gold',
        inflate: 0.46,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 鍔（つば）の金具 */
      tb.addPolygon({
        id: 'knife_guard',
        z: 0.52,
        points: roundedRectPolygon(88.0, 59.0, 29.0, 9.5, 4.0, 22),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.8,
        material: 'gold',
        inflate: 0.46,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 反りのある片刃の刀身（右が厚い棟、左が鋭い刃先） */
      var bladePts = sampleClosedSpline([
        [94.0, 66.0],
        [112.0, 66.0],
        [116.0, 108.0],
        [110.0, 148.0],
        [92.0, 178.0],
        [85.0, 152.0],
        [88.0, 108.0]
      ], 5);
      tb.addPolygon({
        id: 'knife_blade',
        z: 0.44,
        points: bladePts,
        spine: [
          [103.0, 70.0, 8.0],
          [102.0, 114.0, 10.5],
          [94.0, 166.0, 4.0]
        ],
        fill: PAL.silver,
        fill2: PAL.stoneMid,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'gold',
        inflate: 0.52,
        maxRadius: 11,
        textureAngle: 1.52,
        inkRole: 'main'
      });

      /* 鎬（しのぎ）と刃文の光沢ライン */
      tb.addPolyline({
        id: 'blade_ridge',
        z: 0.64,
        points: sampleOpenSpline([[105.0, 72.0], [107.0, 114.0], [99.0, 156.0]], 4),
        taper: [0.85, 0.3],
        stroke: PAL.stoneDark,
        strokeWidth: 1.25,
        opacity: 0.72,
        material: 'gold',
        carve: -0.3,
        inkRole: 'detail'
      });
      tb.addPolyline({
        id: 'blade_edge_hi',
        z: 0.70,
        points: sampleOpenSpline([[92.0, 74.0], [90.5, 116.0], [91.5, 168.0]], 4),
        taper: [0.75, 0.25],
        stroke: PAL.white,
        strokeWidth: 1.4,
        opacity: 0.88,
        material: 'gold',
        carve: 0.3,
        inkRole: 'detail'
      });
    });
  }

  /* 3.13 頁（おおがい）: 大きな頭部・眉目鼻とひざまずく身体の横〜斜め姿 */
  function headPageRig(b, opts) {
    emitRig(b, opts, 'hed_', function (tb) {
      /* ひざまずく身体（衣をまとった胴と屈めた脚） */
      var robePts = sampleClosedSpline([
        [88.0, 100.0],
        [118.0, 102.0],
        [130.0, 132.0],
        [124.0, 164.0],
        [98.0, 170.0],
        [74.0, 164.0],
        [80.0, 134.0]
      ], 5);
      tb.addPolygon({
        id: 'body_robe',
        z: 0.24,
        points: robePts,
        fill: PAL.cloth,
        fill2: PAL.cloth2,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'cloth',
        inflate: 0.60,
        maxRadius: 15,
        textureAngle: 1.4,
        inkRole: 'main'
      });

      /* 前に重ねた袖と膝の折り目 */
      var sleeve = ribbonFromSpine([
        [106.0, 112.0, 7.2],
        [86.0, 124.0, 6.8],
        [72.0, 122.0, 5.5]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      tb.addPolygon({
        id: 'body_sleeve',
        z: 0.34,
        points: sleeve.points,
        spine: sleeve.spine,
        fill: PAL.clothLight,
        fill2: PAL.cloth,
        stroke: PAL.ink,
        strokeWidth: 1.8,
        material: 'cloth',
        inflate: 0.48,
        maxRadius: 8,
        textureAngle: 0.3,
        inkRole: 'detail'
      });

      /* 大きな頭部（左向きの端正な横顔シルエット） */
      var headPts = sampleClosedSpline([
        [96.0, 26.0],
        [126.0, 34.0],
        [134.0, 64.0],
        [122.0, 96.0],
        [92.0, 102.0],
        [72.0, 90.0],
        [66.0, 72.0],
        [70.0, 48.0]
      ], 5);
      tb.addPolygon({
        id: 'head_main',
        z: 0.46,
        points: headPts,
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 2.3,
        material: 'skin',
        inflate: 0.68,
        maxRadius: 18,
        textureAngle: 0.4,
        inkRole: 'main'
      });

      /* 髪と頭頂の髷（古代の結髪） */
      var hairPts = sampleClosedSpline([
        [84.0, 32.0],
        [110.0, 22.0],
        [132.0, 38.0],
        [136.0, 68.0],
        [124.0, 82.0],
        [116.0, 56.0],
        [96.0, 44.0]
      ], 5);
      tb.addPolygon({
        id: 'head_hair',
        z: 0.56,
        points: hairPts,
        fill: PAL.hair,
        fill2: PAL.hair2,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'hair',
        inflate: 0.56,
        maxRadius: 12,
        textureAngle: 0.6,
        inkRole: 'main'
      });
      tb.addPolygon({
        id: 'hair_bun',
        z: 0.60,
        points: ellipsePolygon(114.0, 24.0, 10.5, 7.5, -0.25, 20),
        fill: PAL.hair,
        fill2: PAL.hair2,
        stroke: PAL.ink,
        strokeWidth: 1.7,
        material: 'hair',
        inflate: 0.52,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 強調された目（甲骨文「頁」の大きな目）と眉・鼻筋 */
      tb.addPolygon({
        id: 'head_eye',
        z: 0.68,
        points: ellipsePolygon(84.0, 62.0, 8.5, 5.2, -0.06, 22),
        fill: PAL.white,
        fill2: PAL.featherCream2,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'feather',
        inflate: 0.30,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'main'
      });
      tb.addPolygon({
        id: 'head_pupil',
        z: 0.72,
        points: circlePolygon(82.5, 62.0, 3.0, 18),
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
      tb.addPolyline({
        id: 'head_brow',
        z: 0.76,
        points: sampleOpenSpline([[74.0, 52.0], [84.0, 49.5], [95.0, 52.5]], 3),
        taper: [0.75, 0.45],
        stroke: PAL.hair,
        strokeWidth: 1.6,
        opacity: 0.88,
        material: 'hair',
        carve: -0.25,
        inkRole: 'detail'
      });
      tb.addPolyline({
        id: 'robe_fold',
        z: 0.80,
        points: sampleOpenSpline([[116.0, 114.0], [114.0, 140.0], [98.0, 162.0]], 4),
        taper: [0.7, 0.35],
        stroke: PAL.clothDark,
        strokeWidth: 1.35,
        opacity: 0.74,
        material: 'cloth',
        carve: -0.3,
        inkRole: 'detail'
      });
    });
  }

  /* 3.14 攵（ぼくづくり / 攴）: 甲骨文・小篆「攴」の斜め棒を下からしっかり握る横向き右手（又） */
  function strikeHandRig(b, opts) {
    emitRig(b, opts, 'stk_', function (tb) {
      /* 1) 上半：斜めに掲げる数え棒・鞭棒（古文字「攴」上部のト状骨格） */
      var rod = ribbonFromSpine([
        [70.0, 22.0, 4.0],
        [86.0, 56.0, 4.8],
        [102.0, 92.0, 5.2],
        [114.0, 128.0, 4.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      tb.addPolygon({
        id: 'rod_main',
        z: 0.24,
        points: rod.points,
        spine: rod.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'wood',
        inflate: 0.56,
        maxRadius: 9,
        textureAngle: 1.12,
        inkRole: 'main'
      });

      /* 杖の途中の小枝・節（甲骨文「攴」の横枝） */
      var twig = ribbonFromSpine([
        [84.0, 50.0, 3.2],
        [110.0, 40.0, 2.8],
        [130.0, 34.0, 1.8]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.5 });
      tb.addPolygon({
        id: 'rod_twig',
        z: 0.30,
        points: twig.points,
        spine: twig.spine,
        fill: PAL.woodMid,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 1.85,
        material: 'wood',
        inflate: 0.42,
        maxRadius: 6,
        textureAngle: -0.35,
        inkRole: 'main'
      });

      /* 2) 下半：右下から伸びる手首・前腕と明瞭な手の甲（横向き右手「又」） */
      var arm = ribbonFromSpine([
        [148.0, 174.0, 10.6],
        [134.0, 150.0, 11.4],
        [124.0, 126.0, 11.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      tb.addPolygon({
        id: 'hand_arm',
        z: 0.44,
        points: arm.points,
        spine: arm.spine,
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 2.25,
        material: 'skin',
        inflate: 0.64,
        maxRadius: 13,
        textureAngle: 2.05,
        inkRole: 'main'
      });
      var palmPts = sampleClosedSpline([
        [102.0, 104.0],
        [128.0, 100.0],
        [140.0, 122.0],
        [132.0, 148.0],
        [104.0, 148.0],
        [94.0, 126.0]
      ], 4);
      tb.addPolygon({
        id: 'hand_palm',
        z: 0.50,
        points: palmPts,
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 2.15,
        material: 'skin',
        inflate: 0.62,
        maxRadius: 13,
        textureAngle: 0.2,
        inkRole: 'main'
      });

      /* 3) 棒を反対側からしっかり挟み込む親指＋横向き 3 本指（手首と指の輪郭をくっきり見せる） */
      var thumb = ribbonFromSpine([
        [122.0, 108.0, 5.2],
        [108.0, 88.0, 4.7],
        [90.0, 84.0, 4.0]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      tb.addPolygon({
        id: 'grip_thumb',
        z: 0.58,
        points: thumb.points,
        spine: thumb.spine,
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'skin',
        inflate: 0.50,
        maxRadius: 7,
        textureAngle: -0.7,
        inkRole: 'main'
      });

      var gripFingers = [
        { id: 'grip_f1', pts: [[118.0, 104.0, 5.0], [92.0, 103.0, 4.7], [68.0, 110.0, 4.0]], z: 0.64 },
        { id: 'grip_f2', pts: [[120.0, 120.0, 5.2], [92.0, 121.0, 4.8], [66.0, 128.0, 4.0]], z: 0.68 },
        { id: 'grip_f3', pts: [[116.0, 136.0, 4.9], [92.0, 138.0, 4.5], [72.0, 144.0, 3.8]], z: 0.66 }
      ];
      for (var gf = 0; gf < gripFingers.length; gf++) {
        var gfr = ribbonFromSpine(gripFingers[gf].pts, { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
        tb.addPolygon({
          id: gripFingers[gf].id,
          z: gripFingers[gf].z,
          points: gfr.points,
          spine: gfr.spine,
          fill: PAL.skin,
          fill2: PAL.skin2,
          stroke: PAL.ink,
          strokeWidth: 1.95,
          material: 'skin',
          inflate: 0.52,
          maxRadius: 7,
          textureAngle: 0,
          inkRole: 'main'
        });
      }

      /* 4) 木杖の木目筋・手の甲の関節線 */
      tb.addPolyline({
        id: 'rod_grain',
        z: 0.74,
        points: sampleOpenSpline([[74.0, 30.0], [87.0, 56.0], [98.0, 82.0]], 3),
        taper: [0.65, 0.3],
        stroke: PAL.woodHi,
        strokeWidth: 1.25,
        opacity: 0.76,
        material: 'wood',
        carve: 0.25,
        inkRole: 'detail'
      });
      tb.addPolyline({
        id: 'hand_knuckle',
        z: 0.78,
        points: sampleOpenSpline([[122.0, 106.0], [126.0, 124.0], [122.0, 140.0]], 3),
        taper: [0.55, 0.55],
        stroke: PAL.earthMid,
        strokeWidth: 1.25,
        opacity: 0.68,
        material: 'skin',
        carve: -0.28,
        inkRole: 'detail'
      });
    });
  }

  /* 3.15 艹（くさかんむり）: 2 株並んで芽吹く双葉の若草 */
  function grassPairRig(b, opts) {
    emitRig(b, opts, 'grs_', function (tb) {
      /* 左右 2 株を結ぶ淡い土台線 */
      var soil = ribbonFromSpine([
        [28.0, 138.0, 5.2],
        [100.0, 135.0, 6.0],
        [172.0, 138.0, 5.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      tb.addPolygon({
        id: 'soil_base',
        z: 0.16,
        points: soil.points,
        spine: soil.spine,
        fill: PAL.earthLight,
        fill2: PAL.earthMid,
        stroke: PAL.ink,
        strokeWidth: 1.8,
        material: 'wood',
        inflate: 0.38,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 2 株の茎と左右に開く若葉・中央新芽 */
      var centers = [64.0, 136.0];
      for (var c = 0; c < centers.length; c++) {
        var cx = centers[c];
        var stem = ribbonFromSpine([
          [cx, 138.0, 4.2],
          [cx, 102.0, 3.6],
          [cx, 66.0, 2.4]
        ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 3.0 });
        tb.addPolygon({
          id: 'stem_' + c,
          z: 0.28 + c * 0.02,
          points: stem.points,
          spine: stem.spine,
          fill: PAL.leafDeep,
          fill2: PAL.leafDeep2,
          stroke: PAL.ink,
          strokeWidth: 1.9,
          material: 'foliage',
          inflate: 0.44,
          maxRadius: 7,
          textureAngle: 1.57,
          inkRole: 'main'
        });

        /* 左若葉 */
        tb.addPolygon({
          id: 'leaf_l_' + c,
          z: 0.44 + c * 0.02,
          points: leafPolygon({ x: cx - 1.5, y: 112.0, len: 42.0, width: 20.0, angleDeg: -136, bend: -4.2 }),
          fill: PAL.leafMid,
          fill2: PAL.leafDeep,
          stroke: PAL.ink,
          strokeWidth: 1.85,
          material: 'foliage',
          inflate: 0.46,
          maxRadius: 9,
          textureAngle: -2.3,
          inkRole: 'main'
        });
        /* 右若葉 */
        tb.addPolygon({
          id: 'leaf_r_' + c,
          z: 0.48 + c * 0.02,
          points: leafPolygon({ x: cx + 1.5, y: 112.0, len: 42.0, width: 20.0, angleDeg: -44, bend: 4.2 }),
          fill: PAL.leafFresh,
          fill2: PAL.leafMid,
          stroke: PAL.ink,
          strokeWidth: 1.85,
          material: 'foliage',
          inflate: 0.46,
          maxRadius: 9,
          textureAngle: -0.8,
          inkRole: 'main'
        });
        /* 中央の若い芽葉 */
        tb.addPolygon({
          id: 'leaf_c_' + c,
          z: 0.56 + c * 0.02,
          points: leafPolygon({ x: cx, y: 102.0, len: 38.0, width: 15.0, angleDeg: -90 + (c === 0 ? -4 : 4), bend: c === 0 ? -2.0 : 2.0 }),
          fill: PAL.leafFresh,
          fill2: PAL.leafFresh2,
          stroke: PAL.ink,
          strokeWidth: 1.75,
          material: 'foliage',
          inflate: 0.42,
          maxRadius: 8,
          textureAngle: -1.57,
          inkRole: 'main'
        });

        /* 葉脈ライン */
        tb.addPolyline({
          id: 'vein_l_' + c,
          z: 0.72 + c * 0.02,
          points: [[cx - 2.0, 110.0], [cx - 22.0, 88.0]],
          taper: [0.8, 0.25],
          stroke: PAL.leafVein,
          strokeWidth: 1.05,
          opacity: 0.72,
          material: 'foliage',
          carve: -0.28,
          inkRole: 'detail'
        });
        tb.addPolyline({
          id: 'vein_r_' + c,
          z: 0.74 + c * 0.02,
          points: [[cx + 2.0, 110.0], [cx + 22.0, 88.0]],
          taper: [0.8, 0.25],
          stroke: PAL.leafVein,
          strokeWidth: 1.05,
          opacity: 0.72,
          material: 'foliage',
          carve: -0.28,
          inkRole: 'detail'
        });
      }
    });
  }

  /* 3.16 雨（あめかんむり）: 甲骨文・小篆「雨」の天の横棒＋左右から垂れる雨枠（冂形）＋4 列の雨粒・水滴筋 */
  function rainCloudRig(b, opts) {
    emitRig(b, opts, 'ran_', function (tb) {
      /* 1) 最上部の天の横棒 */
      var skyBar = ribbonFromSpine([
        [34.0, 38.0, 5.6],
        [100.0, 36.0, 6.2],
        [166.0, 38.0, 5.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      tb.addPolygon({
        id: 'sky_bar',
        z: 0.22,
        points: skyBar.points,
        spine: skyBar.spine,
        fill: PAL.skyDeep,
        fill2: PAL.cloth2,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'cloth',
        inflate: 0.44,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 2) 天から左右へ垂れ下がる雨枠（冂形：小篆「雨」の天蓋枠） */
      var canopyArch = ribbonFromSpine([
        [34.0, 122.0, 5.0],
        [34.0, 68.0, 5.6],
        [54.0, 58.0, 5.8],
        [100.0, 56.0, 6.0],
        [146.0, 58.0, 5.8],
        [166.0, 68.0, 5.6],
        [166.0, 122.0, 5.0]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      tb.addPolygon({
        id: 'rain_frame',
        z: 0.34,
        points: canopyArch.points,
        spine: canopyArch.spine,
        fill: PAL.skyMid,
        fill2: PAL.skyDeep,
        stroke: PAL.ink,
        strokeWidth: 2.15,
        material: 'cloth',
        inflate: 0.46,
        maxRadius: 9,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 天と雨枠の中央をつなぐ縦軸（小篆「雨」の中央垂れ軸） */
      var centerAxis = ribbonFromSpine([
        [100.0, 38.0, 4.4],
        [100.0, 96.0, 4.6],
        [100.0, 154.0, 3.8]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      tb.addPolygon({
        id: 'rain_center_axis',
        z: 0.42,
        points: centerAxis.points,
        spine: centerAxis.spine,
        fill: PAL.waterMid,
        fill2: PAL.skyDeep,
        stroke: PAL.ink,
        strokeWidth: 1.7,
        material: 'cloth',
        inflate: 0.38,
        maxRadius: 6,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 3) 枠内から縦に落ちる 4 列の雨粒（各列 2 粒ずつ計 8 粒）と水滴筋 */
      var colXs = [58.0, 82.0, 118.0, 142.0];
      for (var ci = 0; ci < colXs.length; ci++) {
        var cx = colXs[ci];
        tb.addPolyline({
          id: 'rain_streak_' + ci,
          z: 0.48 + ci * 0.01,
          points: [[cx, 72.0], [cx, 156.0]],
          taper: [0.45, 0.75],
          stroke: PAL.waterMid,
          strokeWidth: 1.15,
          opacity: 0.62,
          material: 'cloth',
          carve: -0.2,
          inkRole: 'detail'
        });
        tb.addPolygon({
          id: 'rain_drop_top_' + ci,
          z: 0.56 + ci * 0.02,
          points: teardropPolygon({ cx: cx, cy: 96.0, rx: 5.4, ry: 10.6, rotDeg: 0, points: 20 }),
          fill: PAL.waterLight,
          fill2: PAL.waterMid,
          stroke: PAL.ink,
          strokeWidth: 1.6,
          material: 'cloth',
          inflate: 0.54,
          maxRadius: 7,
          textureAngle: 1.57,
          inkRole: 'main'
        });
        tb.addPolygon({
          id: 'rain_drop_bot_' + ci,
          z: 0.66 + ci * 0.02,
          points: teardropPolygon({ cx: cx, cy: 138.0, rx: 5.6, ry: 11.2, rotDeg: 0, points: 20 }),
          fill: PAL.waterLight,
          fill2: PAL.waterMid,
          stroke: PAL.ink,
          strokeWidth: 1.6,
          material: 'cloth',
          inflate: 0.54,
          maxRadius: 7,
          textureAngle: 1.57,
          inkRole: 'main'
        });
      }

      /* 4) 天の横棒と雨枠の上縁ハイライト */
      tb.addPolyline({
        id: 'sky_bar_hi',
        z: 0.82,
        points: sampleOpenSpline([[44.0, 35.0], [100.0, 33.5], [156.0, 35.0]], 4),
        taper: [0.5, 0.5],
        stroke: PAL.waterFoam,
        strokeWidth: 1.35,
        opacity: 0.78,
        material: 'cloth',
        carve: 0.25,
        inkRole: 'detail'
      });
    });
  }

  /* 3.17 宀（うかんむり）: 甲骨文・金文「宀」の頂部棟突起＋左右の深い縦壁が下まで包み込むドーム家屋屋根枠 */
  function roofUkanmuriRig(b, opts) {
    emitRig(b, opts, 'rof_', function (tb) {
      /* 1) 頂部の棟突起 */
      var finial = ribbonFromSpine([
        [100.0, 22.0, 5.4],
        [100.0, 48.0, 6.4]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      tb.addPolygon({
        id: 'roof_finial',
        z: 0.26,
        points: finial.points,
        spine: finial.spine,
        fill: PAL.earthLight,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'wood',
        inflate: 0.50,
        maxRadius: 8,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 2) 左右の深い縦壁（屋根肩から下端まで深く空間を包み込む柱壁） */
      var wallL = ribbonFromSpine([
        [36.0, 82.0, 7.6],
        [31.0, 126.0, 7.8],
        [29.0, 168.0, 7.0]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      tb.addPolygon({
        id: 'wall_left',
        z: 0.34,
        points: wallL.points,
        spine: wallL.spine,
        fill: PAL.woodMid,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.25,
        material: 'wood',
        inflate: 0.54,
        maxRadius: 10,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      var wallR = ribbonFromSpine([
        [164.0, 82.0, 7.6],
        [169.0, 126.0, 7.8],
        [171.0, 168.0, 7.0]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      tb.addPolygon({
        id: 'wall_right',
        z: 0.36,
        points: wallR.points,
        spine: wallR.spine,
        fill: PAL.woodMid,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.25,
        material: 'wood',
        inflate: 0.54,
        maxRadius: 10,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 3) 頂部から左右縦壁へ滑らかに連なる深いドーム家屋屋根アーチ */
      var domeArch = ribbonFromSpine([
        [29.0, 102.0, 7.6],
        [42.0, 70.0, 9.2],
        [72.0, 50.0, 10.2],
        [100.0, 44.0, 10.8],
        [128.0, 50.0, 10.2],
        [158.0, 70.0, 9.2],
        [171.0, 102.0, 7.6]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      tb.addPolygon({
        id: 'roof_dome_arch',
        z: 0.50,
        points: domeArch.points,
        spine: domeArch.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.4,
        material: 'wood',
        inflate: 0.58,
        maxRadius: 14,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 4) ドーム屋根の棟筋と左右縦壁の木目・陰影線 */
      tb.addPolyline({
        id: 'roof_ridge_l',
        z: 0.68,
        points: sampleOpenSpline([[98.0, 42.0], [66.0, 52.0], [38.0, 78.0]], 4),
        taper: [0.7, 0.4],
        stroke: PAL.woodHi,
        strokeWidth: 1.45,
        opacity: 0.78,
        material: 'wood',
        carve: 0.25,
        inkRole: 'detail'
      });
      tb.addPolyline({
        id: 'roof_ridge_r',
        z: 0.72,
        points: sampleOpenSpline([[102.0, 42.0], [134.0, 52.0], [162.0, 78.0]], 4),
        taper: [0.7, 0.4],
        stroke: PAL.woodDark,
        strokeWidth: 1.4,
        opacity: 0.72,
        material: 'wood',
        carve: -0.3,
        inkRole: 'detail'
      });
      tb.addPolyline({
        id: 'wall_grain_l',
        z: 0.76,
        points: [[32.0, 108.0], [29.5, 160.0]],
        taper: [0.6, 0.4],
        stroke: PAL.woodHi,
        strokeWidth: 1.2,
        opacity: 0.62,
        material: 'wood',
        carve: 0.2,
        inkRole: 'detail'
      });
      tb.addPolyline({
        id: 'wall_grain_r',
        z: 0.78,
        points: [[168.0, 108.0], [170.5, 160.0]],
        taper: [0.6, 0.4],
        stroke: PAL.woodDark,
        strokeWidth: 1.2,
        opacity: 0.62,
        material: 'wood',
        carve: -0.25,
        inkRole: 'detail'
      });
    });
  }

  /* 3.18 广（まだれ）: 小篆「广」の上端棟突起＋屋根から左端へ長く下まで垂れ下がる片流れ崖壁 */
  function cliffRoofMadareRig(b, opts) {
    emitRig(b, opts, 'mdr_', function (tb) {
      /* 1) 上端の棟突起 */
      var finial = ribbonFromSpine([
        [98.0, 20.0, 5.2],
        [98.0, 46.0, 6.2]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      tb.addPolygon({
        id: 'madare_finial',
        z: 0.26,
        points: finial.points,
        spine: finial.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'wood',
        inflate: 0.48,
        maxRadius: 8,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 2) 左肩から下端まで長く垂れ下がりわずかに左へ払う片流れの崖壁（右側には壁なし） */
      var cliffWall = ribbonFromSpine([
        [46.0, 54.0, 9.0],
        [42.0, 94.0, 9.6],
        [36.0, 138.0, 9.0],
        [27.0, 174.0, 6.8]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 4.0 });
      tb.addPolygon({
        id: 'madare_cliff_wall',
        z: 0.36,
        points: cliffWall.points,
        spine: cliffWall.spine,
        fill: PAL.stoneMid,
        fill2: PAL.stoneDark,
        stroke: PAL.ink,
        strokeWidth: 2.35,
        material: 'wood',
        inflate: 0.56,
        maxRadius: 12,
        textureAngle: 1.66,
        inkRole: 'main'
      });

      /* 3) 左肩から右端へ片流れに張り出す大屋根梁 */
      var roofBeam = ribbonFromSpine([
        [40.0, 56.0, 9.8],
        [104.0, 50.0, 10.6],
        [172.0, 54.0, 8.8]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 4.5 });
      tb.addPolygon({
        id: 'madare_roof',
        z: 0.50,
        points: roofBeam.points,
        spine: roofBeam.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.4,
        material: 'wood',
        inflate: 0.58,
        maxRadius: 13,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 4) 軒と崖壁をつなぐ控え梁と石肌・木目の細線 */
      tb.addPolygon({
        id: 'madare_brace',
        z: 0.42,
        points: sampleClosedSpline([
          [50.0, 60.0],
          [80.0, 58.0],
          [48.0, 92.0]
        ], 4),
        fill: PAL.woodDark,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'wood',
        inflate: 0.34,
        maxRadius: 7,
        textureAngle: 0.78,
        inkRole: 'detail'
      });
      tb.addPolyline({
        id: 'madare_roof_hi',
        z: 0.66,
        points: sampleOpenSpline([[48.0, 51.0], [104.0, 46.0], [162.0, 50.0]], 4),
        taper: [0.65, 0.4],
        stroke: PAL.woodHi,
        strokeWidth: 1.45,
        opacity: 0.78,
        material: 'wood',
        carve: 0.25,
        inkRole: 'detail'
      });
      tb.addPolyline({
        id: 'madare_wall_grain',
        z: 0.70,
        points: sampleOpenSpline([[41.0, 74.0], [37.0, 122.0], [29.0, 164.0]], 4),
        taper: [0.6, 0.35],
        stroke: PAL.stoneLight,
        strokeWidth: 1.35,
        opacity: 0.74,
        material: 'wood',
        carve: 0.22,
        inkRole: 'detail'
      });
    });
  }

  /* 3.19 囗／冂（くにがまえ・けいがまえ）: 木枠・土壁の囲い（opts.openBottom で下開き 冂 対応） */
  function enclosureBoxRig(b, opts) {
    emitRig(b, opts, 'enc_', function (tb, localOpts) {
      var openBottom = Boolean(localOpts && localOpts.openBottom);
      var wallFill = (localOpts && localOpts.stone) ? PAL.stoneMid : PAL.earthLight;
      var wallFill2 = (localOpts && localOpts.stone) ? PAL.stoneDark : PAL.earthMid;

      /* 左壁 */
      tb.addPolygon({
        id: 'wall_left',
        z: 0.28,
        points: roundedRectPolygon(28.0, 30.0, 18.0, 140.0, 6.0, 28),
        fill: wallFill,
        fill2: wallFill2,
        stroke: PAL.ink,
        strokeWidth: 2.3,
        material: 'wood',
        inflate: 0.50,
        maxRadius: 10,
        textureAngle: 1.57,
        inkRole: 'main'
      });
      /* 右壁 */
      tb.addPolygon({
        id: 'wall_right',
        z: 0.30,
        points: roundedRectPolygon(154.0, 30.0, 18.0, 140.0, 6.0, 28),
        fill: wallFill,
        fill2: wallFill2,
        stroke: PAL.ink,
        strokeWidth: 2.3,
        material: 'wood',
        inflate: 0.50,
        maxRadius: 10,
        textureAngle: 1.57,
        inkRole: 'main'
      });
      /* 上壁（梁） */
      tb.addPolygon({
        id: 'wall_top',
        z: 0.42,
        points: roundedRectPolygon(28.0, 28.0, 144.0, 18.0, 6.0, 28),
        fill: wallFill,
        fill2: wallFill2,
        stroke: PAL.ink,
        strokeWidth: 2.3,
        material: 'wood',
        inflate: 0.52,
        maxRadius: 10,
        textureAngle: 0,
        inkRole: 'main'
      });
      /* 下壁（openBottom でなければ閉じる） */
      if (!openBottom) {
        tb.addPolygon({
          id: 'wall_bottom',
          z: 0.44,
          points: roundedRectPolygon(28.0, 154.0, 144.0, 18.0, 6.0, 28),
          fill: wallFill,
          fill2: wallFill2,
          stroke: PAL.ink,
          strokeWidth: 2.3,
          material: 'wood',
          inflate: 0.52,
          maxRadius: 10,
          textureAngle: 0,
          inkRole: 'main'
        });
      }

      /* 四隅の組木・石積み目地ライン */
      tb.addPolyline({
        id: 'top_hi',
        z: 0.60,
        points: [[40.0, 33.0], [160.0, 33.0]],
        taper: [0.7, 0.7],
        stroke: PAL.woodHi,
        strokeWidth: 1.35,
        opacity: 0.75,
        material: 'wood',
        carve: 0.25,
        inkRole: 'detail'
      });
      tb.addPolyline({
        id: 'left_joint',
        z: 0.64,
        points: [[32.0, 98.0], [43.0, 98.0]],
        taper: [0.8, 0.8],
        stroke: PAL.earthDark,
        strokeWidth: 1.25,
        opacity: 0.72,
        material: 'wood',
        carve: -0.3,
        inkRole: 'detail'
      });
      tb.addPolyline({
        id: 'right_joint',
        z: 0.66,
        points: [[157.0, 98.0], [168.0, 98.0]],
        taper: [0.8, 0.8],
        stroke: PAL.earthDark,
        strokeWidth: 1.25,
        opacity: 0.72,
        material: 'wood',
        carve: -0.3,
        inkRole: 'detail'
      });
    });
  }

  /* 3.20 門（もんがまえ）: 左右対称の両開き木扉 2 枚と軸木・横貫 */
  function gateDoubleRig(b, opts) {
    emitRig(b, opts, 'gat_', function (tb) {
      /* 左右外側の太い軸木柱 */
      tb.addPolygon({
        id: 'post_l',
        z: 0.22,
        points: roundedRectPolygon(30.0, 26.0, 15.0, 148.0, 5.0, 28),
        fill: PAL.woodMid,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'wood',
        inflate: 0.54,
        maxRadius: 9,
        textureAngle: 1.57,
        inkRole: 'main'
      });
      tb.addPolygon({
        id: 'post_r',
        z: 0.24,
        points: roundedRectPolygon(155.0, 26.0, 15.0, 148.0, 5.0, 28),
        fill: PAL.woodMid,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'wood',
        inflate: 0.54,
        maxRadius: 9,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 左右対称の両開き木扉板 */
      tb.addPolygon({
        id: 'door_l',
        z: 0.36,
        points: roundedRectPolygon(45.0, 38.0, 48.0, 118.0, 5.0, 30),
        fill: PAL.woodLight,
        fill2: PAL.woodMid,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'wood',
        inflate: 0.48,
        maxRadius: 12,
        textureAngle: 1.57,
        inkRole: 'main'
      });
      tb.addPolygon({
        id: 'door_r',
        z: 0.38,
        points: roundedRectPolygon(107.0, 38.0, 48.0, 118.0, 5.0, 30),
        fill: PAL.woodLight,
        fill2: PAL.woodMid,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'wood',
        inflate: 0.48,
        maxRadius: 12,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 左右の横貫（上・中段） */
      var bars = [
        { id: 'bar_lt', x: 43.0, y: 54.0, w: 50.0, h: 11.0 },
        { id: 'bar_lb', x: 43.0, y: 92.0, w: 50.0, h: 11.0 },
        { id: 'bar_rt', x: 107.0, y: 54.0, w: 50.0, h: 11.0 },
        { id: 'bar_rb', x: 107.0, y: 92.0, w: 50.0, h: 11.0 }
      ];
      for (var bi = 0; bi < bars.length; bi++) {
        var br = bars[bi];
        tb.addPolygon({
          id: br.id,
          z: 0.52 + bi * 0.02,
          points: roundedRectPolygon(br.x, br.y, br.w, br.h, 3.5, 22),
          fill: PAL.woodMid,
          fill2: PAL.woodDark,
          stroke: PAL.ink,
          strokeWidth: 1.65,
          material: 'wood',
          inflate: 0.40,
          maxRadius: 6,
          textureAngle: 0,
          inkRole: 'detail'
        });
      }

      /* 扉の金具鋲と木目線 */
      tb.addPolygon({
        id: 'stud_l',
        z: 0.68,
        points: circlePolygon(83.0, 97.5, 4.0, 18),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.2,
        material: 'gold',
        inflate: 0.46,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });
      tb.addPolygon({
        id: 'stud_r',
        z: 0.70,
        points: circlePolygon(117.0, 97.5, 4.0, 18),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.2,
        material: 'gold',
        inflate: 0.46,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });
      tb.addPolyline({
        id: 'door_grain_l',
        z: 0.76,
        points: [[64.0, 44.0], [64.0, 148.0]],
        taper: [0.7, 0.5],
        stroke: PAL.woodDark,
        strokeWidth: 1.15,
        opacity: 0.55,
        material: 'wood',
        carve: -0.25,
        inkRole: 'detail'
      });
      tb.addPolyline({
        id: 'door_grain_r',
        z: 0.78,
        points: [[136.0, 44.0], [136.0, 148.0]],
        taper: [0.7, 0.5],
        stroke: PAL.woodDark,
        strokeWidth: 1.15,
        opacity: 0.55,
        material: 'wood',
        carve: -0.25,
        inkRole: 'detail'
      });
    });
  }

  /* 3.20b 門（上半分格子扉・古文字忠実版 / 門・聞用）:
   * 甲骨文・小篆「門」の左右の長い門柱の上半分にだけ両開き格子扉板があり、下半分は大きく開いた通路空間 */
  function gateHalfDoorRig(b, opts) {
    emitRig(b, opts, 'ghd_', function (tb) {
      /* 1) 左右外側の長く力強い門柱（上端から下端まで通る） */
      tb.addPolygon({
        id: 'post_l',
        z: 0.22,
        points: roundedRectPolygon(28.0, 24.0, 16.0, 152.0, 5.0, 28),
        fill: PAL.woodMid,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.25,
        material: 'wood',
        inflate: 0.54,
        maxRadius: 10,
        textureAngle: 1.57,
        inkRole: 'main'
      });
      tb.addPolygon({
        id: 'post_r',
        z: 0.24,
        points: roundedRectPolygon(156.0, 24.0, 16.0, 152.0, 5.0, 28),
        fill: PAL.woodMid,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.25,
        material: 'wood',
        inflate: 0.54,
        maxRadius: 10,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 門柱の柱頭飾り・礎石 */
      tb.addPolygon({
        id: 'cap_l',
        z: 0.28,
        points: roundedRectPolygon(24.0, 20.0, 24.0, 9.0, 3.2, 20),
        fill: PAL.woodDark,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'wood',
        inflate: 0.40,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });
      tb.addPolygon({
        id: 'cap_r',
        z: 0.30,
        points: roundedRectPolygon(152.0, 20.0, 24.0, 9.0, 3.2, 20),
        fill: PAL.woodDark,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'wood',
        inflate: 0.40,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 2) 上半分（y=30..102）にのみ配置された両開き格子扉板（下半分 y=102..176 は開いた通路空間） */
      tb.addPolygon({
        id: 'door_l',
        z: 0.38,
        points: roundedRectPolygon(44.0, 30.0, 48.0, 72.0, 4.5, 28),
        fill: PAL.woodLight,
        fill2: PAL.woodMid,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'wood',
        inflate: 0.46,
        maxRadius: 11,
        textureAngle: 1.57,
        inkRole: 'main'
      });
      tb.addPolygon({
        id: 'door_r',
        z: 0.40,
        points: roundedRectPolygon(108.0, 30.0, 48.0, 72.0, 4.5, 28),
        fill: PAL.woodLight,
        fill2: PAL.woodMid,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'wood',
        inflate: 0.46,
        maxRadius: 11,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 3) 扉の上・中・下の横桟（小篆「門」の横格子の骨格を明瞭に） */
      var bars = [
        { id: 'bar_lt', x: 43.0, y: 34.0, w: 50.0, h: 9.0 },
        { id: 'bar_lm', x: 43.0, y: 61.0, w: 50.0, h: 9.0 },
        { id: 'bar_lb', x: 43.0, y: 89.0, w: 50.0, h: 9.5 },
        { id: 'bar_rt', x: 107.0, y: 34.0, w: 50.0, h: 9.0 },
        { id: 'bar_rm', x: 107.0, y: 61.0, w: 50.0, h: 9.0 },
        { id: 'bar_rb', x: 107.0, y: 89.0, w: 50.0, h: 9.5 }
      ];
      for (var bi = 0; bi < bars.length; bi++) {
        var br = bars[bi];
        tb.addPolygon({
          id: br.id,
          z: 0.50 + bi * 0.02,
          points: roundedRectPolygon(br.x, br.y, br.w, br.h, 3.0, 20),
          fill: PAL.woodMid,
          fill2: PAL.woodDark,
          stroke: PAL.ink,
          strokeWidth: 1.6,
          material: 'wood',
          inflate: 0.38,
          maxRadius: 6,
          textureAngle: 0,
          inkRole: 'detail'
        });
      }

      /* 4) 扉の縦格子線・金具鋲・下半分門柱の木目 */
      var latticeLines = [
        { id: 'lattice_l_0', pts: [[60.0, 36.0], [60.0, 96.0]] },
        { id: 'lattice_l_1', pts: [[76.0, 36.0], [76.0, 96.0]] },
        { id: 'lattice_r_0', pts: [[124.0, 36.0], [124.0, 96.0]] },
        { id: 'lattice_r_1', pts: [[140.0, 36.0], [140.0, 96.0]] }
      ];
      for (var li = 0; li < latticeLines.length; li++) {
        tb.addPolyline({
          id: latticeLines[li].id,
          z: 0.68 + li * 0.01,
          points: latticeLines[li].pts,
          taper: [0.85, 0.85],
          stroke: PAL.woodDark,
          strokeWidth: 1.35,
          opacity: 0.72,
          material: 'wood',
          carve: -0.28,
          inkRole: 'detail'
        });
      }

      tb.addPolygon({
        id: 'stud_l',
        z: 0.76,
        points: circlePolygon(84.0, 65.5, 3.8, 18),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.2,
        material: 'gold',
        inflate: 0.46,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });
      tb.addPolygon({
        id: 'stud_r',
        z: 0.78,
        points: circlePolygon(116.0, 65.5, 3.8, 18),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.2,
        material: 'gold',
        inflate: 0.46,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });
      tb.addPolyline({
        id: 'post_grain_l',
        z: 0.82,
        points: [[36.0, 36.0], [36.0, 168.0]],
        taper: [0.6, 0.45],
        stroke: PAL.woodHi,
        strokeWidth: 1.15,
        opacity: 0.56,
        material: 'wood',
        carve: 0.2,
        inkRole: 'detail'
      });
      tb.addPolyline({
        id: 'post_grain_r',
        z: 0.84,
        points: [[164.0, 36.0], [164.0, 168.0]],
        taper: [0.6, 0.45],
        stroke: PAL.woodHi,
        strokeWidth: 1.15,
        opacity: 0.56,
        material: 'wood',
        carve: 0.2,
        inkRole: 'detail'
      });
    });
  }

  /* 3.21 女（おんな）: 甲骨文「女・母」と同じ横向き（左向き）にひざまずき胸前で細身の腕を交差させた側面女性姿
   * opts.breasts === true: 胸の 2 点（母・毎・海用）
   * opts.hairPin === true: 頭上に高く立つ大きな髪飾り（毎・海用） */
  function womanKneelRig(b, opts) {
    emitRig(b, opts, 'wmn_', function (tb, localOpts) {
      var showBreasts = Boolean(localOpts && localOpts.breasts);
      var showHairPin = Boolean(localOpts && localOpts.hairPin);

      /* 1) 左向きにひざまずいた細身の胴〜腰〜膝〜すね（くの字に屈曲する側面跪座シルエット） */
      var bodyPts = sampleClosedSpline([
        [98.0, 74.0],
        [114.0, 78.0],
        [120.0, 108.0],
        [132.0, 136.0],
        [134.0, 164.0],
        [114.0, 172.0],
        [82.0, 168.0],
        [64.0, 152.0],
        [72.0, 134.0],
        [92.0, 126.0],
        [86.0, 102.0]
      ], 5);
      tb.addPolygon({
        id: 'robe_body',
        z: 0.24,
        points: bodyPts,
        fill: PAL.clothWarm,
        fill2: PAL.clothWarm2,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'cloth',
        inflate: 0.56,
        maxRadius: 15,
        textureAngle: 1.45,
        inkRole: 'main'
      });

      /* 後ろへ折り畳んだ足先・踵の陰影 */
      var heel = ribbonFromSpine([
        [102.0, 164.0, 5.2],
        [126.0, 166.0, 4.6],
        [136.0, 158.0, 3.6]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      tb.addPolygon({
        id: 'kneel_foot',
        z: 0.28,
        points: heel.points,
        spine: heel.spine,
        fill: PAL.clothTrim2,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'cloth',
        inflate: 0.36,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 2) 襟元の合わせ布と帯 */
      var collar = ribbonFromSpine([
        [98.0, 74.0, 3.6],
        [92.0, 92.0, 3.8],
        [98.0, 112.0, 3.4]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      tb.addPolygon({
        id: 'robe_collar',
        z: 0.36,
        points: collar.points,
        spine: collar.spine,
        fill: PAL.clothTrim,
        fill2: PAL.clothTrim2,
        stroke: PAL.ink,
        strokeWidth: 1.45,
        material: 'cloth',
        inflate: 0.34,
        maxRadius: 5,
        textureAngle: 1.2,
        inkRole: 'detail'
      });

      /* 3) 胸の前で細身の腕を X 字交差させる造形（甲骨文「女」の象徴的な側面交差腕） */
      var armBack = ribbonFromSpine([
        [102.0, 82.0, 4.6],
        [80.0, 88.0, 4.4],
        [60.0, 102.0, 3.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      tb.addPolygon({
        id: 'arm_back',
        z: 0.44,
        points: armBack.points,
        spine: armBack.spine,
        fill: PAL.clothWarm2,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 1.85,
        material: 'cloth',
        inflate: 0.46,
        maxRadius: 7,
        textureAngle: 2.6,
        inkRole: 'main'
      });

      var armFront = ribbonFromSpine([
        [108.0, 86.0, 5.0],
        [86.0, 104.0, 4.8],
        [62.0, 94.0, 3.8]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      tb.addPolygon({
        id: 'arm_front',
        z: 0.50,
        points: armFront.points,
        spine: armFront.spine,
        fill: PAL.clothWarm,
        fill2: PAL.clothWarm2,
        stroke: PAL.ink,
        strokeWidth: 1.95,
        material: 'cloth',
        inflate: 0.50,
        maxRadius: 7,
        textureAngle: 0.3,
        inkRole: 'main'
      });

      tb.addPolygon({
        id: 'hands_crossed',
        z: 0.54,
        points: ellipsePolygon(61.0, 97.0, 6.0, 4.8, -0.25, 18),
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

      /* 4) オプション: 胸の 2 点（甲骨文「母」の 2 点を図鑑調に表現） */
      if (showBreasts) {
        tb.addPolygon({
          id: 'breast_dot_0',
          z: 0.58,
          points: circlePolygon(84.0, 94.0, 3.0, 16),
          fill: PAL.vermilion,
          fill2: PAL.vermilion2,
          stroke: PAL.ink,
          strokeWidth: 1.1,
          material: 'cloth',
          inflate: 0.36,
          maxRadius: 4,
          textureAngle: 0,
          inkRole: 'detail'
        });
        tb.addPolygon({
          id: 'breast_dot_1',
          z: 0.59,
          points: circlePolygon(94.0, 102.0, 3.0, 16),
          fill: PAL.vermilion,
          fill2: PAL.vermilion2,
          stroke: PAL.ink,
          strokeWidth: 1.1,
          material: 'cloth',
          inflate: 0.36,
          maxRadius: 4,
          textureAngle: 0,
          inkRole: 'detail'
        });
      }

      /* 5) 左向きの細身横顔と結い髷 */
      tb.addPolygon({
        id: 'head_face',
        z: 0.62,
        points: ellipsePolygon(98.0, 56.0, 15.5, 17.5, -0.14, 24),
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 2.05,
        material: 'skin',
        inflate: 0.60,
        maxRadius: 12,
        textureAngle: 0,
        inkRole: 'main'
      });
      var hairBack = sampleClosedSpline([
        [90.0, 38.0],
        [112.0, 38.0],
        [120.0, 56.0],
        [115.0, 76.0],
        [103.0, 72.0],
        [104.0, 54.0]
      ], 4);
      tb.addPolygon({
        id: 'hair_main',
        z: 0.68,
        points: hairBack,
        fill: PAL.hair,
        fill2: PAL.hair2,
        stroke: PAL.ink,
        strokeWidth: 1.85,
        material: 'hair',
        inflate: 0.52,
        maxRadius: 10,
        textureAngle: 0.5,
        inkRole: 'main'
      });
      tb.addPolygon({
        id: 'hair_chignon',
        z: 0.72,
        points: ellipsePolygon(122.0, 52.0, 8.5, 9.8, 0.2, 20),
        fill: PAL.hair,
        fill2: PAL.hair2,
        stroke: PAL.ink,
        strokeWidth: 1.75,
        material: 'hair',
        inflate: 0.52,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 6) オプション: 頭上に高く立つ大きな髪飾り（甲骨文「毎」の頭上飾り） */
      if (showHairPin) {
        var pinStem = ribbonFromSpine([
          [102.0, 42.0, 2.8],
          [100.0, 24.0, 3.0],
          [99.0, 14.0, 2.2]
        ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.0 });
        tb.addPolygon({
          id: 'hairpin_stem',
          z: 0.75,
          points: pinStem.points,
          spine: pinStem.spine,
          fill: PAL.gold,
          fill2: PAL.gold2,
          stroke: PAL.ink,
          strokeWidth: 1.6,
          material: 'gold',
          inflate: 0.44,
          maxRadius: 6,
          textureAngle: 1.57,
          inkRole: 'main'
        });
        var pinL = ribbonFromSpine([
          [100.0, 28.0, 3.2],
          [86.0, 20.0, 3.6],
          [76.0, 16.0, 2.0]
        ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.2 });
        tb.addPolygon({
          id: 'hairpin_plume_l',
          z: 0.76,
          points: pinL.points,
          spine: pinL.spine,
          fill: PAL.jade,
          fill2: PAL.jade2,
          stroke: PAL.ink,
          strokeWidth: 1.5,
          material: 'gold',
          inflate: 0.44,
          maxRadius: 6,
          textureAngle: -2.4,
          inkRole: 'main'
        });
        var pinR = ribbonFromSpine([
          [101.0, 28.0, 3.2],
          [116.0, 20.0, 3.6],
          [126.0, 16.0, 2.0]
        ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.2 });
        tb.addPolygon({
          id: 'hairpin_plume_r',
          z: 0.77,
          points: pinR.points,
          spine: pinR.spine,
          fill: PAL.jade,
          fill2: PAL.jade2,
          stroke: PAL.ink,
          strokeWidth: 1.5,
          material: 'gold',
          inflate: 0.44,
          maxRadius: 6,
          textureAngle: -0.7,
          inkRole: 'main'
        });
      }

      /* 7) 跪座の膝折れと着物のドレープ線 */
      tb.addPolyline({
        id: 'kneel_crease',
        z: 0.80,
        points: sampleOpenSpline([[74.0, 144.0], [98.0, 142.0], [122.0, 154.0]], 4),
        taper: [0.65, 0.35],
        stroke: PAL.clothWarm2,
        strokeWidth: 1.35,
        opacity: 0.76,
        material: 'cloth',
        carve: -0.3,
        inkRole: 'detail'
      });
      tb.addPolyline({
        id: 'robe_drape',
        z: 0.82,
        points: sampleOpenSpline([[112.0, 108.0], [116.0, 134.0], [94.0, 162.0]], 4),
        taper: [0.65, 0.35],
        stroke: PAL.clothWarm2,
        strokeWidth: 1.3,
        opacity: 0.72,
        material: 'cloth',
        carve: -0.28,
        inkRole: 'detail'
      });
    });
  }

  /* 3.22 心（しんぞう）: 丸みのある心室と上部の大動脈分岐を持つ解剖学的心臓象形 */
  function heartOrganRig(b, opts) {
    emitRig(b, opts, 'hrt_', function (tb) {
      /* 上部から伸びる 3 本の大血管（大動脈弓・肺動脈・上大静脈） */
      var vesselL = ribbonFromSpine([
        [80.0, 74.0, 6.4],
        [68.0, 48.0, 5.6],
        [60.0, 32.0, 4.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      tb.addPolygon({
        id: 'vessel_left',
        z: 0.22,
        points: vesselL.points,
        spine: vesselL.spine,
        fill: PAL.cloth,
        fill2: PAL.cloth2,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'skin',
        inflate: 0.48,
        maxRadius: 8,
        textureAngle: 1.2,
        inkRole: 'main'
      });

      var vesselMid = ribbonFromSpine([
        [102.0, 72.0, 8.0],
        [102.0, 44.0, 7.6],
        [114.0, 28.0, 6.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      tb.addPolygon({
        id: 'vessel_aorta',
        z: 0.28,
        points: vesselMid.points,
        spine: vesselMid.spine,
        fill: PAL.vermilion,
        fill2: PAL.vermilion2,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'flame',
        inflate: 0.56,
        maxRadius: 10,
        textureAngle: 1.4,
        inkRole: 'main'
      });

      var vesselR = ribbonFromSpine([
        [124.0, 80.0, 6.2],
        [138.0, 58.0, 5.4],
        [148.0, 44.0, 4.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      tb.addPolygon({
        id: 'vessel_right',
        z: 0.24,
        points: vesselR.points,
        spine: vesselR.spine,
        fill: PAL.vermilion,
        fill2: PAL.vermilion2,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'flame',
        inflate: 0.48,
        maxRadius: 8,
        textureAngle: 0.9,
        inkRole: 'main'
      });

      /* 解剖学的な心室本体（やや斜めに傾いた非対称の丸い袋状） */
      var chamber = sampleClosedSpline([
        [72.0, 70.0],
        [108.0, 64.0],
        [140.0, 84.0],
        [144.0, 122.0],
        [120.0, 158.0],
        [92.0, 172.0],
        [68.0, 148.0],
        [58.0, 108.0]
      ], 5);
      tb.addPolygon({
        id: 'heart_chamber',
        z: 0.46,
        points: chamber,
        spine: [
          [102.0, 78.0, 26.0],
          [100.0, 118.0, 30.0],
          [94.0, 156.0, 16.0]
        ],
        fill: PAL.vermilion,
        fill2: PAL.vermilion2,
        stroke: PAL.ink,
        strokeWidth: 2.4,
        material: 'flame',
        inflate: 0.72,
        maxRadius: 22,
        textureAngle: 1.3,
        inkRole: 'main'
      });

      /* 心房・心室の柔らかな立体光沢帯 */
      var muscleHi = sampleClosedSpline([
        [76.0, 84.0],
        [96.0, 80.0],
        [98.0, 118.0],
        [82.0, 134.0],
        [70.0, 108.0]
      ], 4);
      tb.addPolygon({
        id: 'heart_highlight',
        z: 0.58,
        points: muscleHi,
        fill: PAL.sunPeach,
        fill2: PAL.vermilion,
        opacity: 0.48,
        stroke: null,
        strokeWidth: 0,
        material: 'flame',
        inflate: 0.28,
        maxRadius: 10,
        textureAngle: 1.3,
        inkRole: 'detail'
      });

      /* 心室間溝と冠動脈の繊細な筋 */
      tb.addPolyline({
        id: 'coronary_1',
        z: 0.70,
        points: sampleOpenSpline([[106.0, 76.0], [108.0, 110.0], [98.0, 152.0]], 4),
        taper: [0.85, 0.3],
        stroke: PAL.vermilion2,
        strokeWidth: 1.5,
        opacity: 0.82,
        material: 'flame',
        carve: -0.32,
        inkRole: 'detail'
      });
      tb.addPolyline({
        id: 'coronary_2',
        z: 0.74,
        points: sampleOpenSpline([[108.0, 104.0], [124.0, 118.0], [130.0, 136.0]], 3),
        taper: [0.7, 0.25],
        stroke: PAL.vermilion2,
        strokeWidth: 1.15,
        opacity: 0.72,
        material: 'flame',
        carve: -0.28,
        inkRole: 'detail'
      });
    });
  }

  /* 3.23 耳（みみ）: 小篆「耳」の縦長外耳輪郭＋下へ伸びる耳たぶ＋内耳の横ひだ・耳穴曲線 */
  function earRig(b, opts) {
    emitRig(b, opts, 'ear_', function (tb) {
      /* 1) 小篆「耳」に沿う縦長の外耳輪郭（上縁の張り出し＋下へすっと伸びる耳たぶ） */
      var auricle = sampleClosedSpline([
        [62.0, 32.0],
        [98.0, 24.0],
        [136.0, 38.0],
        [140.0, 74.0],
        [130.0, 114.0],
        [118.0, 152.0],
        [104.0, 176.0],
        [84.0, 172.0],
        [78.0, 144.0],
        [66.0, 116.0],
        [64.0, 72.0]
      ], 5);
      tb.addPolygon({
        id: 'ear_outer',
        z: 0.24,
        points: auricle,
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 2.35,
        material: 'skin',
        inflate: 0.64,
        maxRadius: 17,
        textureAngle: 1.54,
        inkRole: 'main'
      });

      /* 2) 内耳の縦長なくぼみ（耳甲介） */
      var concha = sampleClosedSpline([
        [76.0, 48.0],
        [114.0, 46.0],
        [124.0, 74.0],
        [116.0, 114.0],
        [100.0, 144.0],
        [84.0, 136.0],
        [76.0, 92.0]
      ], 4);
      tb.addPolygon({
        id: 'ear_concha',
        z: 0.36,
        points: concha,
        fill: PAL.skin2,
        fill2: PAL.earthMid,
        opacity: 0.72,
        stroke: PAL.inkSoft,
        strokeWidth: 1.45,
        material: 'skin',
        inflate: 0.22,
        maxRadius: 10,
        textureAngle: 1.54,
        inkRole: 'detail'
      });

      /* 3) 耳穴の入口（縦長にくぼむ耳道口） */
      tb.addPolygon({
        id: 'ear_canal',
        z: 0.48,
        points: ellipsePolygon(86.0, 110.0, 8.5, 13.5, 0.12, 22),
        fill: PAL.earthDark,
        fill2: PAL.inkDeep,
        opacity: 0.78,
        stroke: PAL.ink,
        strokeWidth: 1.35,
        material: 'skin',
        inflate: 0.16,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 4) 小篆「耳」の内耳横ひだ 2 本＋外耳輪のカーブ線＋ハイライト */
      tb.addPolyline({
        id: 'ear_fold_top',
        z: 0.60,
        points: sampleOpenSpline([[78.0, 68.0], [98.0, 64.0], [118.0, 70.0]], 4),
        taper: [0.75, 0.55],
        stroke: PAL.ink,
        strokeWidth: 1.75,
        opacity: 0.86,
        material: 'skin',
        carve: -0.35,
        inkRole: 'main'
      });
      tb.addPolyline({
        id: 'ear_fold_mid',
        z: 0.64,
        points: sampleOpenSpline([[78.0, 96.0], [98.0, 92.0], [116.0, 98.0]], 4),
        taper: [0.75, 0.55],
        stroke: PAL.ink,
        strokeWidth: 1.7,
        opacity: 0.84,
        material: 'skin',
        carve: -0.35,
        inkRole: 'main'
      });
      tb.addPolyline({
        id: 'ear_helix_ridge',
        z: 0.68,
        points: sampleOpenSpline([
          [74.0, 48.0],
          [104.0, 38.0],
          [128.0, 58.0],
          [122.0, 104.0],
          [104.0, 140.0]
        ], 4),
        taper: [0.8, 0.4],
        stroke: PAL.ink,
        strokeWidth: 1.7,
        opacity: 0.82,
        material: 'skin',
        carve: -0.32,
        inkRole: 'main'
      });
      tb.addPolyline({
        id: 'ear_rim_hi',
        z: 0.76,
        points: sampleOpenSpline([[78.0, 32.0], [110.0, 30.0], [134.0, 54.0], [126.0, 112.0]], 4),
        taper: [0.55, 0.35],
        stroke: PAL.skinHi,
        strokeWidth: 1.4,
        opacity: 0.76,
        material: 'skin',
        carve: 0.25,
        inkRole: 'detail'
      });
    });
  }

  /* 3.24 貝（たからがい）: 中央縦溝と歯刻みのあるタカラガイ */
  function shellCowrieRig(b, opts) {
    emitRig(b, opts, 'shl_', function (tb) {
      /* 下端の小さな 2 本の張り出し脚（甲骨文「貝」の底部二股） */
      var footL = ribbonFromSpine([
        [84.0, 148.0, 5.5],
        [74.0, 166.0, 4.4],
        [66.0, 176.0, 2.8]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.5 });
      tb.addPolygon({
        id: 'shell_foot_l',
        z: 0.18,
        points: footL.points,
        spine: footL.spine,
        fill: PAL.shellMid,
        fill2: PAL.shellDark,
        stroke: PAL.ink,
        strokeWidth: 1.85,
        material: 'beak',
        inflate: 0.42,
        maxRadius: 6,
        textureAngle: 2.1,
        inkRole: 'main'
      });

      var footR = ribbonFromSpine([
        [116.0, 148.0, 5.5],
        [126.0, 166.0, 4.4],
        [134.0, 176.0, 2.8]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.5 });
      tb.addPolygon({
        id: 'shell_foot_r',
        z: 0.20,
        points: footR.points,
        spine: footR.spine,
        fill: PAL.shellMid,
        fill2: PAL.shellDark,
        stroke: PAL.ink,
        strokeWidth: 1.85,
        material: 'beak',
        inflate: 0.42,
        maxRadius: 6,
        textureAngle: 1.0,
        inkRole: 'main'
      });

      /* 楕円ドーム状のタカラガイ殻本体 */
      var shellBody = sampleClosedSpline([
        [100.0, 26.0],
        [134.0, 46.0],
        [146.0, 94.0],
        [134.0, 142.0],
        [100.0, 158.0],
        [66.0, 142.0],
        [54.0, 94.0],
        [66.0, 46.0]
      ], 5);
      tb.addPolygon({
        id: 'shell_body',
        z: 0.36,
        points: shellBody,
        fill: PAL.shellLight,
        fill2: PAL.shellMid,
        stroke: PAL.ink,
        strokeWidth: 2.4,
        material: 'beak',
        inflate: 0.72,
        maxRadius: 20,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 中央の縦溝（殻口スリット） */
      var slit = ribbonFromSpine([
        [100.0, 38.0, 2.8],
        [100.0, 92.0, 4.6],
        [100.0, 144.0, 2.8]
      ], { samplesPerSeg: 4, capStart: 'pointed', capEnd: 'pointed', tipStartLen: 3.0, tipEndLen: 3.0 });
      tb.addPolygon({
        id: 'shell_slit',
        z: 0.50,
        points: slit.points,
        spine: slit.spine,
        fill: PAL.earthDark,
        fill2: PAL.inkDeep,
        stroke: PAL.ink,
        strokeWidth: 1.4,
        material: 'beak',
        inflate: 0.18,
        maxRadius: 5,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 殻口両脇に並ぶ横の歯刻み（5 段） */
      var ys = [56.0, 74.0, 92.0, 110.0, 128.0];
      for (var k = 0; k < ys.length; k++) {
        var yy = ys[k];
        var span = k === 2 ? 26.0 : (k === 1 || k === 3 ? 23.0 : 17.0);
        tb.addPolyline({
          id: 'tooth_l_' + k,
          z: 0.62 + k * 0.015,
          points: [[95.0, yy], [95.0 - span, yy - 1.5]],
          taper: [0.9, 0.3],
          stroke: PAL.shellDark,
          strokeWidth: 1.45,
          opacity: 0.85,
          material: 'beak',
          carve: -0.35,
          inkRole: 'detail'
        });
        tb.addPolyline({
          id: 'tooth_r_' + k,
          z: 0.63 + k * 0.015,
          points: [[105.0, yy], [105.0 + span, yy - 1.5]],
          taper: [0.9, 0.3],
          stroke: PAL.shellDark,
          strokeWidth: 1.45,
          opacity: 0.85,
          material: 'beak',
          carve: -0.35,
          inkRole: 'detail'
        });
      }

      /* 貝殻の磁器光沢 */
      tb.addPolyline({
        id: 'shell_glint',
        z: 0.82,
        points: sampleOpenSpline([[74.0, 56.0], [66.0, 92.0], [74.0, 128.0]], 4),
        taper: [0.55, 0.35],
        stroke: PAL.white,
        strokeWidth: 1.5,
        opacity: 0.78,
        material: 'beak',
        carve: 0.25,
        inkRole: 'detail'
      });
    });
  }

  /* 3.25 月／夕（みかづき）: 立体陰影のある三日月 */
  function crescentMoonRig(b, opts) {
    emitRig(b, opts, 'mon_', function (tb, localOpts) {
      var isEvening = Boolean(localOpts && localOpts.evening);
      var fill1 = isEvening ? PAL.gold : PAL.moonLight;
      var fill2 = isEvening ? PAL.gold2 : PAL.moonMid;

      /* 背後の淡い月光ハロー（glow: inkBBox 除外） */
      tb.addPolygon({
        id: 'moon_glow',
        z: 0.08,
        points: circlePolygon(100.0, 100.0, 74.0, 32),
        fill: PAL.moonLight,
        fill2: PAL.goldHi,
        opacity: 0.22,
        stroke: null,
        strokeWidth: 0,
        material: 'gold',
        inflate: 0.14,
        maxRadius: 24,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 優雅な三日月本体（外弧＋内弧、自己交差ゼロ） */
      var crescentPts = sampleClosedSpline([
        [124.0, 26.0],
        [78.0, 40.0],
        [54.0, 82.0],
        [56.0, 124.0],
        [82.0, 162.0],
        [126.0, 174.0],
        [102.0, 146.0],
        [92.0, 100.0],
        [102.0, 54.0]
      ], 5);
      tb.addPolygon({
        id: 'moon_body',
        z: 0.42,
        points: crescentPts,
        fill: fill1,
        fill2: fill2,
        stroke: PAL.ink,
        strokeWidth: 2.3,
        material: 'gold',
        inflate: 0.62,
        maxRadius: 16,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 内側の立体陰影三日月帯 */
      var innerShade = sampleClosedSpline([
        [114.0, 40.0],
        [84.0, 56.0],
        [74.0, 100.0],
        [86.0, 144.0],
        [114.0, 160.0],
        [98.0, 138.0],
        [88.0, 100.0],
        [98.0, 62.0]
      ], 4);
      tb.addPolygon({
        id: 'moon_shade',
        z: 0.54,
        points: innerShade,
        fill: PAL.moonDark,
        fill2: fill2,
        opacity: 0.42,
        stroke: null,
        strokeWidth: 0,
        material: 'gold',
        inflate: 0.24,
        maxRadius: 8,
        textureAngle: 1.57,
        inkRole: 'detail'
      });

      /* 月面の静かな光沢弧と陰影点 */
      tb.addPolyline({
        id: 'moon_rim_hi',
        z: 0.68,
        points: sampleOpenSpline([[104.0, 38.0], [72.0, 64.0], [64.0, 102.0], [76.0, 142.0]], 4),
        taper: [0.5, 0.35],
        stroke: PAL.goldCore,
        strokeWidth: 1.55,
        opacity: 0.84,
        material: 'gold',
        carve: 0.28,
        inkRole: 'detail'
      });
      tb.addPolygon({
        id: 'moon_crater_1',
        z: 0.72,
        points: ellipsePolygon(76.0, 96.0, 5.2, 7.0, -0.15, 18),
        fill: PAL.moonDark,
        fill2: PAL.moonMid,
        opacity: 0.35,
        stroke: null,
        strokeWidth: 0,
        material: 'gold',
        inflate: 0.16,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });
    });
  }

  /* 3.26 又／寸（みぎて）: 横から伸ばす 3 本指の右手（opts.pulseMark で手首印の 寸 対応） */
  function handRightRig(b, opts) {
    emitRig(b, opts, 'hnd_', function (tb, localOpts) {
      var pulseMark = Boolean(localOpts && localOpts.pulseMark);

      /* 前腕から手のひらへ伸びる幹 */
      var forearm = ribbonFromSpine([
        [46.0, 166.0, 11.5],
        [78.0, 134.0, 12.8],
        [104.0, 106.0, 14.0]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      tb.addPolygon({
        id: 'hand_forearm',
        z: 0.30,
        points: forearm.points,
        spine: forearm.spine,
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 2.3,
        material: 'skin',
        inflate: 0.64,
        maxRadius: 15,
        textureAngle: -0.78,
        inkRole: 'main'
      });

      /* 3 本の指（甲骨文「又」の象徴的な 3 指） */
      var fingers = [
        { id: 'finger_top', pts: [[94.0, 98.0, 6.8], [94.0, 64.0, 6.2], [100.0, 36.0, 5.0]], z: 0.44 },
        { id: 'finger_mid', pts: [[108.0, 98.0, 6.8], [130.0, 74.0, 6.0], [152.0, 52.0, 4.8]], z: 0.48 },
        { id: 'finger_low', pts: [[112.0, 112.0, 6.4], [140.0, 104.0, 5.6], [164.0, 98.0, 4.6]], z: 0.46 }
      ];
      for (var fi = 0; fi < fingers.length; fi++) {
        var fr = ribbonFromSpine(fingers[fi].pts, { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
        tb.addPolygon({
          id: fingers[fi].id,
          z: fingers[fi].z,
          points: fr.points,
          spine: fr.spine,
          fill: PAL.skin,
          fill2: PAL.skin2,
          stroke: PAL.ink,
          strokeWidth: 2.0,
          material: 'skin',
          inflate: 0.54,
          maxRadius: 9,
          textureAngle: -0.6,
          inkRole: 'main'
        });
      }

      /* 掌のしわ筋 */
      tb.addPolyline({
        id: 'palm_line',
        z: 0.62,
        points: sampleOpenSpline([[86.0, 114.0], [102.0, 108.0], [116.0, 112.0]], 3),
        taper: [0.7, 0.35],
        stroke: PAL.earthMid,
        strokeWidth: 1.35,
        opacity: 0.68,
        material: 'skin',
        carve: -0.3,
        inkRole: 'detail'
      });

      /* 寸（pulseMark）: 手首の脈どころを示す朱印バー */
      if (pulseMark) {
        var mark = ribbonFromSpine([
          [48.0, 124.0, 4.8],
          [66.0, 142.0, 5.2],
          [84.0, 158.0, 4.8]
        ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
        tb.addPolygon({
          id: 'pulse_mark',
          z: 0.76,
          points: mark.points,
          spine: mark.spine,
          fill: PAL.vermilion,
          fill2: PAL.vermilion2,
          stroke: PAL.ink,
          strokeWidth: 1.85,
          material: 'flame',
          inflate: 0.52,
          maxRadius: 7,
          textureAngle: 0.78,
          inkRole: 'main'
        });
      }
    });
  }

  /* 3.27 斤（おの）: L 字曲がり木柄に縛り付けた青銅手斧 */
  function axeKinRig(b, opts) {
    emitRig(b, opts, 'axe_', function (tb) {
      /* L 字に曲がる木柄（下から伸びて上端で右へ曲がる古文字「斤」の骨格） */
      var handle = ribbonFromSpine([
        [114.0, 174.0, 7.2],
        [112.0, 126.0, 7.6],
        [108.0, 76.0, 7.8],
        [116.0, 46.0, 7.4],
        [146.0, 36.0, 6.0]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      tb.addPolygon({
        id: 'axe_handle',
        z: 0.28,
        points: handle.points,
        spine: handle.spine,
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

      /* 左側へ張り出す青銅の手斧刃（弧を描く刃先） */
      var headPts = sampleClosedSpline([
        [106.0, 42.0],
        [108.0, 78.0],
        [72.0, 96.0],
        [52.0, 76.0],
        [54.0, 48.0],
        [76.0, 36.0]
      ], 5);
      tb.addPolygon({
        id: 'axe_head',
        z: 0.44,
        points: headPts,
        fill: PAL.silver,
        fill2: PAL.stoneMid,
        stroke: PAL.ink,
        strokeWidth: 2.3,
        material: 'gold',
        inflate: 0.58,
        maxRadius: 14,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 柄と刃を固く縛る革紐 */
      tb.addPolygon({
        id: 'axe_lashing',
        z: 0.60,
        points: roundedRectPolygon(96.0, 42.0, 26.0, 34.0, 6.0, 24),
        fill: PAL.clothWarm,
        fill2: PAL.clothWarm2,
        stroke: PAL.ink,
        strokeWidth: 1.85,
        material: 'cloth',
        inflate: 0.48,
        maxRadius: 8,
        textureAngle: 0.4,
        inkRole: 'main'
      });

      /* 刃先の研ぎ光沢と革紐クロス線 */
      tb.addPolyline({
        id: 'axe_edge_hi',
        z: 0.72,
        points: sampleOpenSpline([[62.0, 46.0], [56.0, 64.0], [64.0, 86.0]], 4),
        taper: [0.65, 0.35],
        stroke: PAL.white,
        strokeWidth: 1.6,
        opacity: 0.88,
        material: 'gold',
        carve: 0.3,
        inkRole: 'detail'
      });
      tb.addPolyline({
        id: 'lash_cross_1',
        z: 0.76,
        points: [[98.0, 48.0], [119.0, 70.0]],
        taper: [0.8, 0.8],
        stroke: PAL.woodDark,
        strokeWidth: 1.3,
        opacity: 0.78,
        material: 'cloth',
        carve: -0.3,
        inkRole: 'detail'
      });
      tb.addPolyline({
        id: 'lash_cross_2',
        z: 0.78,
        points: [[119.0, 48.0], [98.0, 70.0]],
        taper: [0.8, 0.8],
        stroke: PAL.woodDark,
        strokeWidth: 1.3,
        opacity: 0.78,
        material: 'cloth',
        carve: -0.3,
        inkRole: 'detail'
      });
    });
  }

  /* 3.28 舟（ふね）: 舳先と艫が反り上がった木造小舟と横梁 */
  function boatRig(b, opts) {
    emitRig(b, opts, 'bot_', function (tb) {
      /* 縦長木造小舟の外殻（甲骨文・金文の縦長船体：上が尖った舳先、下が丸みのある艫） */
      var hullOuter = sampleClosedSpline([
        [100.0, 22.0],
        [124.0, 48.0],
        [132.0, 100.0],
        [124.0, 154.0],
        [100.0, 178.0],
        [76.0, 154.0],
        [68.0, 100.0],
        [76.0, 48.0]
      ], 5);
      tb.addPolygon({
        id: 'boat_hull',
        z: 0.24,
        points: hullOuter,
        fill: PAL.woodLight,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.4,
        material: 'wood',
        inflate: 0.64,
        maxRadius: 18,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 舟の内側くぼみ（船底デッキ） */
      var hullInner = sampleClosedSpline([
        [100.0, 38.0],
        [114.0, 58.0],
        [118.0, 100.0],
        [113.0, 144.0],
        [100.0, 162.0],
        [87.0, 144.0],
        [82.0, 100.0],
        [86.0, 58.0]
      ], 4);
      tb.addPolygon({
        id: 'boat_deck',
        z: 0.36,
        points: hullInner,
        fill: PAL.woodDark,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'wood',
        inflate: 0.22,
        maxRadius: 10,
        textureAngle: 1.57,
        inkRole: 'detail'
      });

      /* 船体を渡す 3 本の横梁（座板） */
      var thwarts = [
        { id: 'thwart_top', x: 74.0, y: 66.0, w: 52.0, h: 10.5 },
        { id: 'thwart_mid', x: 68.0, y: 96.0, w: 64.0, h: 11.5 },
        { id: 'thwart_bot', x: 74.0, y: 128.0, w: 52.0, h: 10.5 }
      ];
      for (var tw = 0; tw < thwarts.length; tw++) {
        var t = thwarts[tw];
        tb.addPolygon({
          id: t.id,
          z: 0.52 + tw * 0.03,
          points: roundedRectPolygon(t.x, t.y, t.w, t.h, 4.0, 22),
          fill: PAL.woodLight,
          fill2: PAL.woodMid,
          stroke: PAL.ink,
          strokeWidth: 1.75,
          material: 'wood',
          inflate: 0.44,
          maxRadius: 7,
          textureAngle: 0,
          inkRole: 'main'
        });
      }

      /* 舷側の木目ハイライト */
      tb.addPolyline({
        id: 'gunwale_hi',
        z: 0.72,
        points: sampleOpenSpline([[94.0, 32.0], [76.0, 72.0], [75.0, 118.0], [88.0, 160.0]], 4),
        taper: [0.6, 0.35],
        stroke: PAL.woodHi,
        strokeWidth: 1.35,
        opacity: 0.76,
        material: 'wood',
        carve: 0.25,
        inkRole: 'detail'
      });
    });
  }

  /* 3.29 卜／占（うらない）: 亀甲・獣骨の縦と斜めの卜占ひび（opts.withMouth で下に 口 を添えた 占 対応） */
  function divineOracleRig(b, opts) {
    emitRig(b, opts, 'div_', function (tb, localOpts) {
      var withMouth = Boolean(localOpts && localOpts.withMouth);
      var yScale = withMouth ? 0.58 : 1.0;
      var yOff = withMouth ? 8.0 : 0.0;
      function Y(v) { return yOff + v * yScale; }

      /* 背景の亀甲・獣骨片 */
      var bonePts = sampleClosedSpline([
        [72.0, Y(28.0)],
        [114.0, Y(26.0)],
        [136.0, Y(58.0)],
        [132.0, Y(136.0)],
        [112.0, Y(172.0)],
        [74.0, Y(168.0)],
        [62.0, Y(112.0)],
        [64.0, Y(54.0)]
      ], 5);
      tb.addPolygon({
        id: 'oracle_bone',
        z: 0.20,
        points: bonePts,
        fill: PAL.shellLight,
        fill2: PAL.shellMid,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'beak',
        inflate: 0.50,
        maxRadius: 15,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 縦の焼きひび（主裂け目） */
      var crackV = ribbonFromSpine([
        [94.0, Y(32.0), 4.2],
        [94.0, Y(96.0), 5.2],
        [94.0, Y(164.0), 3.6]
      ], { samplesPerSeg: 4, capStart: 'pointed', capEnd: 'pointed', tipStartLen: 3.0, tipEndLen: 3.0 });
      tb.addPolygon({
        id: 'crack_vertical',
        z: 0.40,
        points: crackV.points,
        spine: crackV.spine,
        fill: PAL.earthDark,
        fill2: PAL.inkDeep,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'wood',
        inflate: 0.24,
        maxRadius: 6,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 右斜めへ走る卜占ひびの枝 */
      var crackB = ribbonFromSpine([
        [95.0, Y(82.0), 4.4],
        [114.0, Y(72.0), 3.6],
        [132.0, Y(64.0), 2.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 3.2 });
      tb.addPolygon({
        id: 'crack_branch',
        z: 0.46,
        points: crackB.points,
        spine: crackB.spine,
        fill: PAL.earthDark,
        fill2: PAL.inkDeep,
        stroke: PAL.ink,
        strokeWidth: 1.4,
        material: 'wood',
        inflate: 0.22,
        maxRadius: 5,
        textureAngle: -0.4,
        inkRole: 'main'
      });

      /* 火を当てた灼（しゃく）の焦げくぼみ */
      tb.addPolygon({
        id: 'scorch_pit',
        z: 0.54,
        points: circlePolygon(95.0, Y(83.0), 6.2, 18),
        fill: PAL.flameDeep,
        fill2: PAL.inkDeep,
        opacity: 0.85,
        stroke: PAL.ink,
        strokeWidth: 1.2,
        material: 'ember',
        inflate: 0.26,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 骨片の微細ひびライン */
      tb.addPolyline({
        id: 'bone_line',
        z: 0.62,
        points: sampleOpenSpline([[74.0, Y(52.0)], [78.0, Y(98.0)], [76.0, Y(144.0)]], 3),
        taper: [0.6, 0.3],
        stroke: PAL.shellDark,
        strokeWidth: 1.1,
        opacity: 0.65,
        material: 'beak',
        carve: -0.25,
        inkRole: 'detail'
      });

      /* 占（withMouth）: 下に 口（器口）を添える */
      if (withMouth) {
        var mouthShapes = buildWithBox(
          mouthVesselRig,
          'occ_mth_',
          { x: 56.0, y: 112.0, w: 88.0, h: 66.0 },
          {},
          { keepAspect: false, maxStretch: 1.35, zRange: [0.66, 0.92] }
        );
        tb.addShapes(mouthShapes);
      }
    });
  }

  /* ==========================================================================
   * 4. 公開オブジェクト（registerChar は一切呼ばない）
   * ========================================================================== */
  var R = {
    /* 配置・変換ヘルパー */
    fitShapesToBox: fitShapesToBox,
    buildWithBox: buildWithBox,
    /* rig-dsl.js フル版移植（4 関数） */
    birdSideFullRig: birdSideFullRig,
    featherPlumeFullRig: featherPlumeFullRig,
    pheasantRig: pheasantRig,
    tekiRig: tekiRig,
    /* 小 2 横断頻出部首リグ（29 関数） */
    waterDropsRig: waterDropsRig,
    speechRig: speechRig,
    silkSkeinRig: silkSkeinRig,
    walkRoadRig: walkRoadRig,
    mouthVesselRig: mouthVesselRig,
    footStopRig: footStopRig,
    earthMoundRig: earthMoundRig,
    earthMoundClassicRig: earthMoundClassicRig,
    riceFieldRig: riceFieldRig,
    lidTriangleRig: lidTriangleRig,
    brushHandRig: brushHandRig,
    brushHandAncientRig: brushHandAncientRig,
    bowRig: bowRig,
    bladeKnifeRig: bladeKnifeRig,
    headPageRig: headPageRig,
    strikeHandRig: strikeHandRig,
    grassPairRig: grassPairRig,
    rainCloudRig: rainCloudRig,
    roofUkanmuriRig: roofUkanmuriRig,
    cliffRoofMadareRig: cliffRoofMadareRig,
    enclosureBoxRig: enclosureBoxRig,
    gateDoubleRig: gateDoubleRig,
    gateHalfDoorRig: gateHalfDoorRig,
    womanKneelRig: womanKneelRig,
    heartOrganRig: heartOrganRig,
    earRig: earRig,
    shellCowrieRig: shellCowrieRig,
    crescentMoonRig: crescentMoonRig,
    handRightRig: handRightRig,
    axeKinRig: axeKinRig,
    boatRig: boatRig,
    divineOracleRig: divineOracleRig
  };

  P.g2Radicals = R;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = R;
  }
  if (root && typeof root === 'object') {
    root.App17G2Radicals = R;
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
